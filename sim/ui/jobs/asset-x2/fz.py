# 复现：从涿鹿回到幽都山冰镜湖后画面报错、走不动。参数：画质 路线
from kh import *
async def st(g,lab):
    r=[]
    for k in range(4):r.append(await g.ev("[Math.round(G.t*10)/10,Math.round(G.player.x),Math.round(G.player.y),SCREEN,PAUSED,FX.toast&&FX.toast.s]"));await asyncio.sleep(.5)
    print('态 '+J([lab,r]),flush=True);F=await g.ev("khFaults().map(r=>[r.where,r.n,r.text.slice(0,900)])")
    if F:print('错 '+J([lab,F]),flush=True)
    return bool(F)
async def step(g,lab):
    H=await g.ev("[HUD.joy.x,HUD.joy.y]");a=await g.ev("[G.player.x,G.player.y]");await g.ev(E("__pt('down',7,%f,%f);return 1"%(H[0],H[1])));await asyncio.sleep(.05);await g.ev(E("__pt('move',7,%f,%f);return 1"%(H[0]+40,H[1]+18)));await asyncio.sleep(1.2);b=await g.ev("[G.player.x,G.player.y]");await g.ev(E("__pt('up',7,%f,%f);return 1"%(H[0],H[1])));print('走 '+J([lab,'走了',round(math.hypot(b[0]-a[0],b[1]-a[1]))]),flush=True)
async def main():
    q=int(sys.argv[1]);route=sys.argv[2].split(',');g=await boot('warrior',0,'T3',quiet=False,args=['--autoplay-policy=no-user-gesture-required'])
    await g.ev(E("for(const [k,v] of [['raid','3'],['night',NT_HERO_GUIDE],['dg','1'],['field','1']])localStorage.setItem('kh_party05_tut_'+k,v);SAVE.set.snd=%d;SND_ON=%s;SAVE.set.quality=%d;CH.qd.q11=1;khApplyQuality();localStorage.removeItem('kh_party05_faults');return 1"%(int(len(sys.argv)>3),'true' if len(sys.argv)>3 else 'false',q)));await g.ev(TOUCH)
    for r in route:
        if r.startswith('m:'):p=r[2:];await marsh(g,p.split('#')[0],int(p.split('#')[1]) if '#' in p else None)
        elif r in('bell','pine','waste'):await south(g,r)
        else:
            z,_,i=r.partition(':');await ridge(g,z,i or None)
        await asyncio.sleep(1);bad=await st(g,r);await step(g,r)
        if bad:
            await g.shot('fz_%d_%s'%(q,r.replace(':','_')),q=86);await asyncio.sleep(4);await st(g,r+' 又过 6 秒');await step(g,r+' 再走');break
    print('页面报错',J(g.errors[:4]));await bye(g)
asyncio.run(main())
