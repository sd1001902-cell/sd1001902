# 野外动物和野怪实景：python3 wild.py youshan|zhuolu s01,s02,…
import sys,os
D=os.path.dirname(os.path.abspath(__file__))
if os.environ.get('KH_LOCAL'):sys.path.insert(0,os.path.join(D,'..','..'))
from kh import *
async def main():
    zone=sys.argv[1];ids=sys.argv[2].split(',');g=await boot(cls='warrior',tree=0,gear='T1',lv=40);P=[]
    for id in ids:
        try:
            r=await ridge(g,zone,id);await asyncio.sleep(2.2)
            info=await g.ev(E("const p=G.player;return {z:VIEW.z,units:G.units.filter(u=>u.team===1&&u.alive&&Math.hypot(u.x-p.x,(u.y-p.y))<520).map(u=>[u.mob,u.name,u.lv,Math.round(u.x-p.x),Math.round(u.y-p.y)])}"))
            print('REG '+J([id,r,info]),flush=True);await hud(g,False);await asyncio.sleep(.4);P.append(await g.shot('w_'+id,84));await hud(g,True)
        except Exception as e:print('ERR',id,repr(e)[:200])
    sheet(P,'W_%s_%s'%(zone,ids[0]),2,780);print('ERRORS',J(g.errors[:6]),J(await g.ev("khFaults().slice(0,5).map(r=>[r.where,r.n,r.at,r.text.slice(0,200)])")));await bye(g)
asyncio.run(main())
