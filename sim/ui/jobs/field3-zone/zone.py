# 每个地名一屏近看：python3 zone.py youshan 0|1 s01,s02… [hud]  状态 0=剧情没开始 1=全做完
from f3 import *
async def main():
    zone,st,ids=sys.argv[1],sys.argv[2],sys.argv[3].split(',');k=zone=='youshan';h=len(sys.argv)>4
    g=await boot(cls='warrior',gear='T3',w=844,h=390,dpr=2)
    rv=(rv1(0,20,'s') if st=='0' else rv1(20,20,'s',sides=SIDES_S)) if k else (rv1(20,20,'g') if st=='0' else rv1(20,40,'g',sides=SIDES_G))
    print('进图',await into(g,zone,rv))
    if not h:await hud(g,False)
    out=[];lab=[]
    for z in ids:
        q=await g.ev("[Ridge.QPts['%s'].x,Ridge.QPts['%s'].y]"%(z,z));p=await hero(g,*q)
        await cam(g,q[0],q[1]);await tiles(g,q[0],q[1]);await g.ev(CALM);await fr(g,400 if st=='1' and k else 40);await g.ev(CALM);await fr(g,30)
        nm='%s_%s%s'%(z,st,'h' if h else '');f=await g.shot(nm,q=88);print(J(dict(z=z,name=NAME[z],hero=p,**stats(f,(.12,.1,.88,.85)),npcs=await g.ev("G.npcs.filter(n=>n.home==='%s').map(n=>[n.n,Math.round(n.x),Math.round(n.y),Ridge.QGeo.free(n.x,n.y)])"%z),wild=await g.ev("G.units.filter(u=>u.zoneId==='%s').map(u=>u.name)"%z))))
        out.append(f);lab.append(z+NAME[z])
    print('报错',g.errors[:5],await g.ev("khFaults().map(r=>[r.where,r.n,r.text.slice(0,300)])"));await bye(g)
asyncio.run(main())
