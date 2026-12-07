# 把 node tools/cal10.js auto 量出来的表（out/auto.json）填进 src/game.js 和 src/modes.js，入口几格照下面的规矩再压一遍。python3 tools/apply10.py
import json, os, re
HERE = os.path.dirname(os.path.abspath(__file__)); D = json.load(open(os.path.join(HERE, '..', 'out', 'auto.json'), encoding='utf8'))
js = lambda v: re.sub(r'(?<![0-9])0\.', '.', json.dumps(v))   # 0.85 写成 .85；10.25 这种不能动
def setline(f, start, val):
    p = os.path.join(HERE, '..', 'src', f); s = open(p, encoding='utf8').read(); assert s.count(start) == 1, (start, s.count(start)); i = s.index(start); j = s.index(';', i); s = s[:i] + start + js(val) + s[j:]; open(p, 'w', encoding='utf8').write(s)
r2 = lambda x: round(x, 2)
# 主线：第三章手工给（量出来的数是照第一天抽了两百多抽的号，新号扛不住）
M = D['MAIN_MUL']; M[2] = [1.4, 2, 1.8]; setline('game.js', 'const MAIN_MUL = ', M)
# 不周山：头四段压低，后面照量的
T = D['TOWER_MUL']; T[1] = min(T[1], 1.8); T[2] = min(T[2], 2.3); T[3] = r2(T[3] * .8); T[4] = r2(T[4] * .92); setline('game.js', 'const TOWER_MUL = ', T)
# 归墟：量出来的忽高忽低（每段只看四重），前后拉平：每一点取自己和左右两点的中间那个，入口不超过 1.3
A = D['ABYSS_MUL']; A2 = [sorted(A[max(0, i - 1):i + 2])[len(A[max(0, i - 1):i + 2]) // 2] for i in range(len(A))]; A2[0] = min(A2[0], 1.3); setline('game.js', 'const ABYSS_MUL = ', [r2(x) for x in A2])
# 相柳之渊：头四层手工给低的（这是追进度的地方，谁都得进得去），往后八五折
S = D['SOUL_MUL']; setline('game.js', 'const SOUL_MUL = ', [.9, 2.4, 2.8, 3.6] + [r2(x * .85) for x in S[4:]])
# 秘境：头四层照量的，往后手工拉一条慢慢涨的线（顶到量出来的九成）
L = D['LAND_MUL']; top = L[9] * .93; setline('game.js', 'const LAND_MUL = ', L[:4] + [r2(L[3] + (top - L[3]) * k) for k in (.16, .34, .55, .63, .93, 1)])
# 悬赏：前五章手工给
B = D['BOUNTY_M']; B[1] = [1.3, 1.2, .75]; B[2] = [1.6, 1.3, .85]; B[3] = [2.2, 1.7, .9]; B[4] = [2.3, 2.3, 1.2]; setline('game.js', 'const BOUNTY_M = ', B)
# 山海游：前四格手工给，往后再打八折（山海游要换人，替补没有主力强）
G = D['ROGUE_M']; setline('modes.js', 'const ROGUE_M = ', [.9, 1.6, 2, 2.1] + [r2(x * .8) for x in G[4:]])
print('填好了。讨伐各进度打掉几条命：', D['raid'])
