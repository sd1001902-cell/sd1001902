# 12-08 升级放慢以后用：和 apply10.py 一样把 out/auto.json 填进源码；入口那几格原来是照老等级手工给的，
# 现在按「新量的 ÷ 老量的（out/old1207/auto.json）」同比例缩放，手工压低的意思不变。python3 tools/apply11.py
import json, os, re
HERE = os.path.dirname(os.path.abspath(__file__)); D = json.load(open(os.path.join(HERE, '..', 'out', 'auto.json'), encoding='utf8')); O = json.load(open(os.path.join(HERE, '..', 'out', 'old1207', 'auto.json'), encoding='utf8'))
js = lambda v: re.sub(r'(?<![0-9])0\.', '.', json.dumps(v))
def setline(f, start, val):
    p = os.path.join(HERE, '..', 'src', f); s = open(p, encoding='utf8').read(); assert s.count(start) == 1, (start, s.count(start)); i = s.index(start); j = s.index(';', i); s = s[:i] + start + js(val) + s[j:]; open(p, 'w', encoding='utf8').write(s)
r2 = lambda x: round(x, 2)
sc = lambda hand, new, old: r2(hand * new / old)
M = D['MAIN_MUL']; M[2] = [1.4, 2, 1.8]; setline('game.js', 'const MAIN_MUL = ', M)
T = D['TOWER_MUL']; T[1] = min(T[1], 1.8); T[2] = min(T[2], 2.3); T[3] = r2(T[3] * .8); T[4] = r2(T[4] * .92)
TOWER11 = T
A = D['ABYSS_MUL']; A2 = [sorted(A[max(0, i - 1):i + 2])[len(A[max(0, i - 1):i + 2]) // 2] for i in range(len(A))]; A2[0] = min(A2[0], 1.3); setline('game.js', 'const ABYSS_MUL = ', [r2(x) for x in A2])
S, SO = D['SOUL_MUL'], O['SOUL_MUL']; setline('game.js', 'const SOUL_MUL = ', [.9] + [sc(h, S[i + 1], SO[i + 1]) for i, h in enumerate([2.4, 2.8, 3.6])] + [r2(x * .85) for x in S[4:]])
L = D['LAND_MUL']; top = L[9] * .93; setline('game.js', 'const LAND_MUL = ', L[:4] + [r2(L[3] + (top - L[3]) * k) for k in (.16, .34, .55, .63, .93, 1)])
B, BO = D['BOUNTY_M'], O['BOUNTY_M']; hand = {1: [1.3, 1.2, .75], 2: [1.6, 1.3, .85], 3: [2.2, 1.7, .9], 4: [2.3, 2.3, 1.2]}
for r, row in hand.items(): B[r] = [sc(h, B[r][i], BO[r][i]) for i, h in enumerate(row)]
setline('game.js', 'const BOUNTY_M = ', B)
G, GO = D['ROGUE_M'], O['ROGUE_M']; setline('modes.js', 'const ROGUE_M = ', [.9] + [sc(h, G[i + 1], GO[i + 1]) for i, h in enumerate([1.6, 2, 2.1])] + [r2(x * .8) for x in G[4:]])
json.dump(TOWER11, open(os.path.join(HERE, '..', 'out', 'tower11.json'), 'w'))
print('填好了（不周山的前三百层先存在 out/tower11.json，三百层往上要接着 tools/tower19.js 一起填）。讨伐：', D['raid'])
