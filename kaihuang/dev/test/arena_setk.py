import json,re,sys
# 把 node test/arena.js tune 调出来的系数写回 src/22_arena.js 的 ARENA.band。
# 用法（tune 跑完会把整条命令打出来，照抄就行）：python3 test/arena_setk.py 10|20|30|40 '<hp json>' '<tree json>' '<vs json>'
import os
p=os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', '22_arena.js'); s=open(p,encoding='utf8').read()
lv=sys.argv[1]; hp,tree,vs=[json.loads(a) for a in sys.argv[2:5]]
def num(v):
    t=('%g'%v); return t[1:] if t.startswith('0.') else t
def js(o):
    if isinstance(o,dict): return '{ '+', '.join(k+': '+js(v) for k,v in o.items())+' }'
    if isinstance(o,list): return '['+', '.join(js(v) for v in o)+']'
    return num(o)
i=s.index('\n    '+lv+': {'); j=s.index(' },\n', s.index('\n      vs: ', i))+4
s=s[:i]+'\n    '+lv+': {\n      hp: '+js(hp)+',\n      tree: '+js(tree)+',\n      vs: '+js(vs)+' },\n'+s[j:]
open(p,'w',encoding='utf8').write(s)
