import sys, subprocess, re, json
# 用法：master.py 源名 游戏里的曲名 目标响度。出 128k MP3 到 shq3/music/，打印循环点
src, key, target = sys.argv[1], sys.argv[2], float(sys.argv[3])
def lufs(f):
    o = subprocess.run(['ffmpeg', '-hide_banner', '-i', f, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', o)[-1])
i = lufs(f'{src}_loop.wav'); g = target - i
subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-i', f'{src}_loop.wav', '-af',
                f'volume={g:.2f}dB,alimiter=limit=0.89:attack=4:release=60:level=false:latency=1', f'{src}_n.wav'], check=True)
subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-i', f'{src}_n.wav', '-c:a', 'libmp3lame', '-b:a', '128k',
                f'/home/claude/shq3/music/{key}.mp3'], check=True)
j = json.load(open(f'{src}.json'))
print(f"{key}:{{ls:{j['loopStart']:.4f},le:{j['loopEnd']:.4f}}}", 'in', round(i, 1), 'out', round(lufs(f'{src}_n.wav'), 1))
