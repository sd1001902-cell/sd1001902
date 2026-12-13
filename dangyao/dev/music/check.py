"""配乐体检（听不了，只能量）：python3 check.py
对 out/music 里每首 MP3 量：峰值有没有顶到头（削波）、整体响度、循环接缝处前后的音量差和波形跳变、循环段里最长的静音；
对每首 MIDI 量：同时响着的音里「小二度相撞」占多少拍（撞得多说明和声写错了）。"""
import os, json, subprocess, re
import numpy as np, mido
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '..', 'out', 'music'); SR = 44100
LOOPS = json.load(open(os.path.join(HERE, 'loops.json'))); META = json.load(open(os.path.join(HERE, 'meta.json')))


def decode(f):
    raw = subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-i', f, '-f', 's16le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.int16).reshape(-1, 2).astype(np.float32) / 32768


def lufs(f):
    e = subprocess.run(['ffmpeg', '-hide_banner', '-i', f, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', e)[-1])


def db(x): return 20 * np.log10(max(1e-9, x))


def audio(name):
    f = os.path.join(OUT, name + '.mp3'); a = decode(f); m = a.mean(axis=1); L = LOOPS[name]; i0, i1 = int(L['ls'] * SR), min(len(m), int(L['le'] * SR))
    peak = np.abs(a).max(); clip = int((np.abs(a) >= .999).sum())
    w = int(.25 * SR); pre = np.sqrt((m[i1 - w:i1] ** 2).mean()); post = np.sqrt((m[i0:i0 + w] ** 2).mean())      # 接缝前后各 0.25 秒的音量
    jump = abs(m[i0] - m[i1 - 1]) / max(1e-6, np.sqrt((m[i0:i1] ** 2).mean()))                                   # 接缝那一个采样的跳变，按全曲音量算
    fr = int(.05 * SR); seg = m[i0:i1]; n = len(seg) // fr; r = np.sqrt((seg[:n * fr].reshape(n, fr) ** 2).mean(axis=1)); quiet = r < 10 ** (-50 / 20)
    run = best = 0
    for q in quiet: run = run + 1 if q else 0; best = max(best, run)
    return dict(len=len(m) / SR, peak=db(peak), clip=clip, lufs=lufs(f), seam=db(post) - db(pre), jump=jump, silent=best * .05)


def clash(name):
    mf = mido.MidiFile(os.path.join(HERE, name + '.mid')); tpb = mf.ticks_per_beat; on = {}; spans = []
    for tr in mf.tracks:
        t = 0
        for msg in tr:
            t += msg.time
            if msg.type in ('note_on', 'note_off') and msg.channel != 9:
                k = (msg.channel, msg.note)
                if msg.type == 'note_on' and msg.velocity > 0: on[k] = t
                elif k in on: spans.append((on.pop(k) / tpb, t / tpb, msg.note))
    if not spans: return 0, 0
    end = max(s[1] for s in spans); step = .25; bad = tot = 0
    for i in range(int(end / step)):
        t0 = i * step + .01; pcs = {s[2] % 12 for s in spans if s[0] <= t0 and s[1] - s[0] >= .45 and s[1] > t0 + .2}      # 只算拖得住的音，经过音不算
        if len(pcs) < 2: continue
        tot += 1
        if any((p + 1) % 12 in pcs for p in pcs): bad += 1
    return bad * step, tot * step


if __name__ == '__main__':
    print('曲子   时长   峰值dB 削波点 响度LUFS(目标) 接缝音量差dB 接缝跳变 最长静音s | 小二度相撞(拍/总拍)')
    for name in LOOPS:
        a = audio(name); b, t = clash(name)
        flag = [x for x, c in (('削波', a['clip'] > 20), ('响度偏了', abs(a['lufs'] - META[name]['lufs']) > 1.5), ('接缝音量差大', abs(a['seam']) > 6), ('接缝有跳变', a['jump'] > .6), ('有静音', a['silent'] > 1.2), ('和声相撞多', t and b / t > .12)) if c]
        print(f"{name:6s} {a['len']:5.1f}  {a['peak']:6.2f} {a['clip']:5d}  {a['lufs']:6.1f}({META[name]['lufs']})   {a['seam']:+6.1f}      {a['jump']:.2f}     {a['silent']:.2f}    | {b:.1f}/{t:.0f} ({(b / t * 100 if t else 0):.0f}%)  {'⚠ ' + '、'.join(flag) if flag else '没发现问题'}")
