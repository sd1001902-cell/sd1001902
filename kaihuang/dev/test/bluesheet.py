#!/usr/bin/env python3
"""蓝装、高档绿装样板（帮手「卯」）：python3 test/bluesheet.py [网址] [页码…] → out/blue_<页>.png
页：0 凶水泽、1 青岚泽精英、2 黑水玄宫、3 幽都山精英、4 流波海墟、5 涿鹿之野精英、6 北极天柜（每件身上 + 图标），7 绿装九到十四档，8 绿装十四到十九档，9 游戏里的大小（844×390 一比一）。
要先在 out/ 下起本地服务（python3 -m http.server 端口）。"""
import os, subprocess, sys
R = os.path.dirname(os.path.abspath(__file__)); O = os.path.join(R, '..', 'out')
args = sys.argv[1:]; url = args.pop(0) if args and args[0].startswith('http') else 'http://localhost:8793/index.html'
pages = [int(a) for a in args] or list(range(10))
src = open(os.path.join(R, 'art', 'bluegear.js'), encoding='utf8').read()
for p in pages:
    tmp = os.path.join(O, '_blue_%d.js' % p); open(tmp, 'w', encoding='utf8').write('const PAGE = %d;\n' % p + src)
    # 先量这一页多大，再按那个大小截
    out = subprocess.run([sys.executable, os.path.join(R, 'art.py'), tmp, os.path.join(O, 'blue_%d.png' % p), '400', '300', url], capture_output=True, text=True).stdout
    w, h = 1600, 900
    for line in out.splitlines():
        if line.startswith('JS>'): w, h = [int(v) for v in line[3:].strip().split(',')]
        elif line.startswith(('ERR>', 'EVALERR>')): print(line)
    r = subprocess.run([sys.executable, os.path.join(R, 'art.py'), tmp, os.path.join(O, 'blue_%d.png' % p), str(w), str(h), url], capture_output=True, text=True).stdout
    print('第', p, '页', w, 'x', h, ' '.join(l for l in r.splitlines() if not l.startswith('JS>')))
    os.remove(tmp)
