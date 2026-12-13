"""按倍数缩放契兽的基础伤害和系数： python3 tools/wscale.py qizhong=0.8 xuanniao=1.25 ..."""
import re, sys, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
p = os.path.join(ROOT, 'src/10_data.js'); d = open(p, encoding='utf8').read()
a = d.index('const WEAPONS = {'); b = d.index('const W_KEYS')
blk = d[a:b]
for arg in sys.argv[1:]:
    h, k = arg.split('='); k = float(k)
    m = re.search(r"\n  " + h + r": \{[^\n]*", blk); line = m.group(0)
    bm = re.search(r"base: \[([^\]]*)\]", line); base = [float(x) for x in bm.group(1).split(',')]
    nb = [max(1, round(x * k)) for x in base]
    sm = re.search(r"sc: ([\d.]+)", line); sc = float(sm.group(1)); nsc = round(sc * k, 2)
    fmt = lambda v: '0' if v == 0 else (str(v).lstrip('0') if v < 1 else str(v))
    line2 = line.replace(bm.group(0), 'base: [' + ', '.join(str(x) for x in nb) + ']').replace(sm.group(0), 'sc: ' + fmt(nsc))
    blk = blk[:m.start()] + line2 + blk[m.end():]
    print(h, [int(x) for x in base], sc, '->', nb, nsc)
open(p, 'w', encoding='utf8').write(d[:a] + blk + d[b:])
