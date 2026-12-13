"""只缩放本命兵器「吃属性的系数」（sc），基础伤害不动： python3 tools/sigsc.py 0.65   或者   python3 tools/sigsc.py kuafu=0.8 dayu=0.8"""
import re, sys, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
p = os.path.join(ROOT, 'src/10_data.js'); d = open(p, encoding='utf8').read()
a = d.index('const SIGS = {'); b = d.index('for (const h in SIGS)')
blk = d[a:b]
args = sys.argv[1:]
allk = float(args[0]) if args and '=' not in args[0] else None
per = dict(x.split('=') for x in args if '=' in x)
def rep(m):
    h = m.group(1); k = allk if allk is not None else float(per.get(h, 1))
    line = m.group(0)
    if k == 1: return line
    sm = re.search(r"sc: ([\d.]+)", line); sc = float(sm.group(1)); n = round(sc * k, 2)
    print(h, sc, '->', n)
    return line.replace(sm.group(0), 'sc: ' + (str(n).lstrip('0') if n < 1 else str(n)), 1)
blk = re.sub(r"\n  (\w+): \{[^\n]*", rep, blk)
open(p, 'w', encoding='utf8').write(d[:a] + blk + d[b:])
