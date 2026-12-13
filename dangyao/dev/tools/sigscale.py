"""按倍数缩放本命兵器的基础伤害和系数： python3 tools/sigscale.py houyi=1.6 dayu=0.5 ..."""
import re, sys, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
p = os.path.join(ROOT, 'src/10_data.js'); d = open(p).read()
a = d.index('const SIGS = {'); b = d.index('for (const h in SIGS)')
blk = d[a:b]
for arg in sys.argv[1:]:
    h, k = arg.split('='); k = float(k)
    m = re.search(r"\n  " + h + r": \{[^\n]*", blk); line = m.group(0)
    bm = re.search(r"base: \[([^\]]*)\]", line); base = [float(x) for x in bm.group(1).split(',')]
    nb = [max(1, round(x * k)) for x in base]
    sm = re.search(r"sc: ([\d.]+)", line); sc = float(sm.group(1)); nsc = round(sc * k, 2)
    line2 = line.replace(bm.group(0), 'base: [' + ', '.join(str(x) for x in nb) + ']').replace(sm.group(0), 'sc: ' + (str(nsc).lstrip('0') if nsc < 1 else str(nsc)))
    blk = blk[:m.start()] + line2 + blk[m.end():]
    print(h, base, sc, '->', nb, nsc)
open(p, 'w').write(d[:a] + blk + d[b:])
