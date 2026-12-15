#!/usr/bin/env python3
"""团本紫装样板（帮手「卯」）：python3 test/raidsheet.py [网址] [页码…] → out/raid_<页>.png
页：0 全套（蓝装比紫装）、1 每件特写（西陆、东土各穿一次 + 图标）、2 背包图标（按首领排）、3 动作、4 游戏里的大小、5 手机上一比一 844×390（幽都狱新加的三个首领的紫装）、6 手机上一比一 844×390（天倾墟）、7 天倾墟每件特写；第 3 页动作穿天倾墟那身。
要先在 out/ 下起本地服务（python3 -m http.server 端口）。"""
import os, subprocess, sys
R = os.path.dirname(os.path.abspath(__file__)); O = os.path.join(R, '..', 'out')
args = sys.argv[1:]; url = args.pop(0) if args and args[0].startswith('http') else 'http://localhost:8793/index.html'
pages = [int(a) for a in args] or list(range(8))
src = open(os.path.join(R, 'art', 'raidgear.js'), encoding='utf8').read()
for p in pages:
    tmp = os.path.join(O, '_raid_%d.js' % p); open(tmp, 'w', encoding='utf8').write('const PAGE = %d;\n' % p + src)
    # 先量这一页多大，再按那个大小截
    out = subprocess.run([sys.executable, os.path.join(R, 'art.py'), tmp, os.path.join(O, 'raid_%d.png' % p), '400', '300', url], capture_output=True, text=True).stdout
    w, h = 1600, 900
    for line in out.splitlines():
        if line.startswith('JS>'): w, h = [int(v) for v in line[3:].strip().split(',')]
        elif line.startswith(('ERR>', 'EVALERR>')): print(line)
    r = subprocess.run([sys.executable, os.path.join(R, 'art.py'), tmp, os.path.join(O, 'raid_%d.png' % p), str(w), str(h), url], capture_output=True, text=True).stdout
    print('第', p, '页', w, 'x', h, ' '.join(l for l in r.splitlines() if not l.startswith('JS>')))
    os.remove(tmp)
