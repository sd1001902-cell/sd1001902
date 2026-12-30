# 预警和挨打对不对得上：python3 fz.py 副本 首领 英雄0/1 秒 五人本第几关(-1=团本) 队员职业
import sys,os
D=os.path.dirname(os.path.abspath(__file__))
if os.environ.get('KH_LOCAL'):sys.path.insert(0,os.path.join(D,'..','..'))
from kh import *
async def main():
    dg,boss,hero,secs,five=sys.argv[1],sys.argv[2],sys.argv[3]=='1',float(sys.argv[4]),int(sys.argv[5])
    g=await boot(cls='mage',tree=0,gear='T3' if hero else 'T2' if five<0 else 'T0',lv=40);await g.ev(CLOCK)
    print(await g.ev(open(D+'/fzlib.js',encoding='utf8').read()));print(J(await g.ev("__fz.start(%s,%s,%s,%d)"%(J(dg),J(boss),J(hero),five))))
    t=time.time()
    while time.time()-t<secs*4+60:
        r=await g.ev("__fz.run(60,%f)"%secs)
        if isinstance(r,dict):print('ERR',J(r));break
        if r[2]!='go':break
    print('END',J(r));o=await g.ev("__fz.report()")
    if isinstance(o,dict) and 'rows' in o:
        print('## '+o['boss']+(' 英雄' if hero else ' 普通'),o['t'],'秒 剩',o['hp'],o['err'] or '');print('炸团判定',J(o['wipes']))
        for x in o['rows']:print(' | '.join(x))
    else:print(J(o)[:900])
    print('ERR',J(g.errors[:4]),J(await g.ev("khFaults().slice(0,4).map(r=>[r.where,r.n,r.at,r.text.slice(0,200)])")));await bye(g)
asyncio.run(main())
