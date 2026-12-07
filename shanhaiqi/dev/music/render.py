import sys, subprocess, numpy as np, wave, json
# 用法：render.py 曲名 拍速 前奏小节 总小节 [每小节拍数]。fluidsynth + MuseScore_General_Full 渲染，把结尾的混响尾巴叠到循环起点（无缝）
name, bpm, intro_bars, total_bars = sys.argv[1], float(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4])
BPB = float(sys.argv[5]) if len(sys.argv) > 5 else 4
SF = '/usr/share/sounds/sf3/MuseScore_General_Full.sf3'
subprocess.run(['fluidsynth', '-ni', '-g', '0.45', '-r', '44100', '-o', 'synth.reverb.room-size=0.78', '-o', 'synth.reverb.damp=0.3',
                '-o', 'synth.reverb.width=0.95', '-o', 'synth.reverb.level=0.8', '-o', 'synth.chorus.level=0.6',
                '-F', f'{name}_raw.wav', SF, f'{name}.mid'], check=True, capture_output=True)
w = wave.open(f'{name}_raw.wav'); sr = w.getframerate(); ch = w.getnchannels()
a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).reshape(-1, ch).astype(np.float32) / 32768
spb = 60 / bpm
i0 = int(round(intro_bars * BPB * spb * sr)); i1 = int(round(total_bars * BPB * spb * sr))
tail = a[i1:i1 + int(5 * sr)]
out = a[:i1].copy()
out[i0:i0 + len(tail)] += tail  # 循环点：把结尾的混响尾巴叠到循环起点，接缝听不出来
peak = np.abs(out).max()
print(name, 'len', round(len(out) / sr, 2), 'loop', round(i0 / sr, 4), round(i1 / sr, 4), 'peak', round(float(peak), 3), 'rawpeak', round(float(np.abs(a).max()), 3))
out = out / max(peak, 1e-6) * 0.89
wo = wave.open(f'{name}_loop.wav', 'wb'); wo.setnchannels(2); wo.setsampwidth(2); wo.setframerate(sr)
wo.writeframes((out * 32767).astype(np.int16).tobytes()); wo.close()
json.dump({'loopStart': i0 / sr, 'loopEnd': i1 / sr, 'sr': sr}, open(f'{name}.json', 'w'))
