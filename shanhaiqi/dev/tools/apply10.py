# 把 node tools/cal10.js auto 量出来的表（out/auto.json）填进 src/game.js 和 src/modes.js。python3 tools/apply10.py
import json, os, re
HERE = os.path.dirname(os.path.abspath(__file__)); D = json.load(open(os.path.join(HERE, '..', 'out', 'auto.json'), encoding='utf8'))
js = lambda v: re.sub(r'(?<![0-9])0\.', '.', json.dumps(v))   # 0.85 写成 .85；10.25 这种不能动
def setline(f, start, val):
    p = os.path.join(HERE, '..', 'src', f); s = open(p, encoding='utf8').read(); assert s.count(start) == 1, (start, s.count(start)); i = s.index(start); j = s.index(';', i); s = s[:i] + start + js(val) + s[j:]; open(p, 'w', encoding='utf8').write(s)
setline('game.js', 'const MAIN_MUL = ', D['MAIN_MUL']); setline('game.js', 'const TOWER_MUL = ', D['TOWER_MUL']); setline('game.js', 'const ABYSS_MUL = ', D['ABYSS_MUL'])
setline('game.js', 'const SOUL_MUL = ', D['SOUL_MUL']); setline('game.js', 'const LAND_MUL = ', D['LAND_MUL']); setline('game.js', 'const BOUNTY_M = ', D['BOUNTY_M']); setline('modes.js', 'const ROGUE_M = ', D['ROGUE_M'])
print('填好了。讨伐各进度打掉几条命：', D['raid'])
