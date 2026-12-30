# 亮度锐度对照（藏界面、全屏）：python3 chk5.py
from f3 import *
async def main():
    g=await boot(cls='warrior',gear='T3',w=844,h=390,dpr=2);out=[];lab=[];box=(.12,.1,.88,.85)
    async def one(nm):
        f=await g.shot('b%d'%len(out),q=92);s=stats(f,box);print(J(dict(at=nm,**s)));out.append(f);lab.append('%s 亮%.0f 锐%.0f'%(nm,s['l'],s['sharp']))
    for zone,L in (('waste',[(500,500),(1100,800),(1700,600),(1500,1200)]),('pine',[(700,500)]),('peach',[(700,500)]),('bell',[(760,520)]),('sun',[(760,520)])):
        for x,y in L:
            print(zone,await south(g,zone,x,y));await hud(g,False);await asyncio.sleep(1.5);await one('南境 %s'%zone)
    for id in ('bridge','reed','village','pass','lake','wreck','ruin','camp'):
        r=await marsh(g,id)
        if r!=1:print('marsh',id,r);continue
        await hud(g,False);await asyncio.sleep(1.5);await one('青岚泽 '+id)
    print(await g.ev("QAll.map(p=>p.id)"))
    for zone,ids in (('youshan',['s01','s05','s09','s13']),('zhuolu',['g01','g07','g10','g15','g17'])):
        await into(g,zone,rv1(20,20,'s') if zone=='youshan' else rv1(20,40,'g'));await hud(g,False)
        for z in ids:
            q=await g.ev("[Ridge.QPts['%s'].x,Ridge.QPts['%s'].y]"%(z,z));await hero(g,*q);await cam(g,*q);await tiles(g,*q);await g.ev(CALM);await fr(g,30);await one(NAME[z])
        await g.ev("window.__clkOff()");await cam(g)
    for i in range(0,len(out),12):sheet(out[i:i+12],'BR_%02d'%(i//12),4,390,lab[i:i+12],q=86)
    for f in out:os.remove(f)
    print('报错',g.errors[:5]);await bye(g)
asyncio.run(main())
