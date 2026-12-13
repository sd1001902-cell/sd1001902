"""把 compose.py 写出的 MIDI 渲染成循环 MP3：python3 render.py [曲名...]
libfluidsynth（pyfluidsynth）+ MS Basic.sf3 → 结尾混响尾巴叠到循环起点 → 按目标响度 → 96k MP3 到 ../out/music/，循环点写进 ../src/36_music.js"""
import sys, os, json, subprocess, re, wave
import numpy as np, mido, fluidsynth
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '..', 'out', 'music'); os.makedirs(OUT, exist_ok=True)
SF = os.path.join(HERE, '..', 'ext', 'MuseScore', 'share', 'sound', 'MS Basic.sf3')
if not os.path.exists(SF): SF = '/usr/share/sounds/sf3/default-GM.sf3'
META = json.load(open(os.path.join(HERE, 'meta.json'))); SR = 44100
def render(name):
    fs = fluidsynth.Synth(samplerate=float(SR), gain=0.45)
    for k, v in (('synth.reverb.room-size', .78), ('synth.reverb.damp', .3), ('synth.reverb.width', .95), ('synth.reverb.level', .8), ('synth.chorus.level', .6)): fs.setting(k, v)
    sf = fs.sfload(SF); bank = {}
    for ch in range(16): fs.program_select(ch, sf, 128 if ch == 9 else 0, 0)
    out = []; acc = 0.0
    for msg in mido.MidiFile(os.path.join(HERE, name + '.mid')):
        acc += msg.time * SR; n = int(acc)
        if n > 0: out.append(fs.get_samples(n)); acc -= n
        t = msg.type
        if t == 'note_on': fs.noteon(msg.channel, msg.note, msg.velocity) if msg.velocity else fs.noteoff(msg.channel, msg.note)
        elif t == 'note_off': fs.noteoff(msg.channel, msg.note)
        elif t == 'control_change':
            if msg.control == 0: bank[msg.channel] = msg.value
            else: fs.cc(msg.channel, msg.control, msg.value)
        elif t == 'program_change':
            if msg.channel == 9: fs.program_select(9, sf, 128, 0)
            else:
                if fs.program_select(msg.channel, sf, bank.get(msg.channel, 0), msg.program) != 0: fs.program_select(msg.channel, sf, 0, msg.program)
        elif t == 'pitchwheel': fs.pitch_bend(msg.channel, msg.pitch)
    out.append(fs.get_samples(SR * 6)); fs.delete()
    a = np.concatenate(out).reshape(-1, 2).astype(np.float32) / 32768
    M = META[name]; spb = 60 / M['bpm']; i0 = int(round(M['intro'] * M['bpb'] * spb * SR)); i1 = int(round(M['total'] * M['bpb'] * spb * SR))
    tail = a[i1:i1 + 5 * SR]; o = a[:i1].copy(); o[i0:i0 + len(tail)] += tail     # 接缝：把结尾的混响尾巴叠到循环起点
    o = o / max(1e-6, np.abs(o).max()) * .89
    w = wave.open(os.path.join(HERE, name + '_loop.wav'), 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((o * 32767).astype(np.int16).tobytes()); w.close()
    def lufs(f):
        e = subprocess.run(['ffmpeg', '-hide_banner', '-i', f, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
        return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', e)[-1])
    src = os.path.join(HERE, name + '_loop.wav'); g = M['lufs'] - lufs(src); dst = os.path.join(OUT, name + '.mp3')
    subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-i', src, '-af', f'volume={g:.2f}dB,alimiter=limit=0.89:attack=4:release=60:level=false:latency=1', '-c:a', 'libmp3lame', '-b:a', '96k', '-write_xing', '0', dst], check=True)
    os.remove(src)
    print(f'{name}: {len(o) / SR:.1f}s 循环 {i0 / SR:.3f}→{i1 / SR:.3f} 增益 {g:+.1f}dB {os.path.getsize(dst) // 1024}KB')
    return dict(ls=round(i0 / SR, 4), le=round(i1 / SR, 4))
names = sys.argv[1:] or list(META)
tbl_path = os.path.join(HERE, 'loops.json'); tbl = json.load(open(tbl_path)) if os.path.exists(tbl_path) else {}
for n in names: tbl[n] = render(n)
json.dump(tbl, open(tbl_path, 'w'))
open(os.path.join(HERE, '..', 'src', '36_music.js'), 'w', encoding='utf8').write('/* 配乐循环点（music/render.py 生成）：ls 循环起点秒，le 循环终点秒 */\nconst MUSIC = ' + json.dumps(tbl, separators=(',', ':')) + ';\n')
