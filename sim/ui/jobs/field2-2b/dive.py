# 潜下去、水下游、浮上来：真时间连拍。参数：职业
from f2 import *
from water import crop,strip,walk
async def burst(g,tag,n=9,gap=.12):
    L=[];t=time.time()
    for i in range(n):
        f=await g.shot('t/%s%02d'%(tag,i),80);L.append((f,'%.2f秒'%(time.time()-t)));await asyncio.sleep(gap)
    return L
async def main():
    cls=sys.argv[1];g=await boot(cls,0,'T1',20,'seal','male')
    try:
        await g.ev(SET);await marsh(g,'gate');await settle(g)
        await g.ev(E("QStory.dive?0:0;QL.jump('sub',QDeep.point(2,-210,62));return 1"));A=await burst(g,'dn',12,.1);sheet([a for a,_ in A],'%s_潜下去'%cls,4,500,[b for _,b in A],80)
        await asyncio.sleep(1);await settle(g);await g.ev(E("G.units=G.units.filter(u=>u.team===0);G.spawns=[];G.respawn=[];return 1"));await hud(g,False)
        await g.ev(CLOCK);await g.ev("__fr(30)");B=[]
        await put(g,260,-900);await g.ev("__fr(60)")
        for k in [dict(d=1),dict(d=1,s=1),dict(s=1),dict(a=1,s=1),dict(a=1),dict(a=1,w=1),dict(w=1),dict(d=1,w=1)]:B+=await walk(g,30,30,'sd%s'%''.join(k),**k)
        for i in range(4):await g.ev("__fr(24)");B.append(await crop(g,'t/sidle%d'%i))
        strip(B,'%s_水下八向和停'%cls,4)
        await g.ev("__clkOff()");await hud(g,True);await g.ev(E("QStory.rise();return 1"));A=await burst(g,'up',12,.1);sheet([a for a,_ in A],'%s_浮上来'%cls,4,500,[b for _,b in A],80)
        print('现在',await g.ev("[G.ql.id,G.ql.sub]"),'报错',g.errors[:5])
    finally:await bye(g)
if __name__=='__main__':asyncio.run(main())
