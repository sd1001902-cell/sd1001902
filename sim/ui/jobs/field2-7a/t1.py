# 小核对：秘藏按钮、没骑马的四种速度、断网点传送的提示、报错
from f2 import *
async def main():
    g=await boot('warrior',0,'T1',20)
    try:
        await g.ev(SET);await marsh(g,'bridge');await settle(g)
        # 没骑马：陆地、浅水、深水（假时钟，全程不弹页面）
        print('骑乘',await g.ev("[khRideOf(CH),G.khRide,khMountAvailable(G)]"))
        await g.ev(CLOCK);await g.ev(E("G.units=G.units.filter(u=>u.team===0);G.spawns=[];G.respawn=[];return 1"))
        for nm,x,y in (('陆地',-3300,2350),('陆地2',1300,2900),('浅水',-2000,640),('深水',-600,700)):
            await put(g,x,y);await g.ev("__fr(40)");a=await g.ev("[G.player.x,G.player.y]");await g.ev(E("KEYS.d=1;return 1"));await g.ev("__fr(120)");b=await g.ev("[G.player.x,G.player.y]");await g.ev(E("KEYS.d=0;return 1"));await g.ev("__fr(5)")
            print('没骑 两秒',nm,round(b[0]-a[0]),'水',await g.ev("QGeo.water(G.player.x,G.player.y)"))
        await g.ev("__clkOff()")
        await marsh(g,'sub',0);await settle(g)
        for main,track in ((0,''),(0,'find0'),(2,''),(20,''),(7,''),(12,'')):
            await g.ev(E("QL.state.main=%d;QL.state.part=0;QL.state.track=%s;QL.state.extras={};return 1"%(main,J(track))))
            r=await g.ev(E("const a=QStory.more().find(o=>o.key==='find0');const p=G.player;p.x=p.px=a.pt.x-20;p.y=p.py=a.pt.y+14;QL.status();const c=QStory.current();return [HUD.ctxOn&&HUD.ctxOn.s,c&&c.area,Math.round(Math.hypot(p.x-a.pt.x,p.y-a.pt.y)),a.n,a.done]"))
            print('秘藏 主线%d 追踪%s'%(main,track or '无'),r)
        await g.ev(E("QL.state.main=0;QL.state.track='';return 1"));await asyncio.sleep(.6);print(await g.shot('t1_find'))
        # 断桅客、水下见闻
        await marsh(g,'sub',2);await settle(g)
        for main in (0,20):
            r=await g.ev(E("QL.state.main=%d;QL.state.part=0;QL.state.track='';const p=G.player,q=QDeep.point(2,-158,-136);p.x=p.px=q.x-20;p.y=p.py=q.y+14;QL.status();return HUD.ctxOn&&HUD.ctxOn.s"%main));print('断桅客 主线',main,r)
        await marsh(g,'sub',1);await settle(g)
        for main in (0,20):
            r=await g.ev(E("QL.state.main=%d;QL.state.part=0;QL.state.track='';const a=QWild.list().find(a=>a.key==='w_letter');const p=G.player;p.x=p.px=a.pt.x-20;p.y=p.py=a.pt.y+14;QL.status();return [HUD.ctxOn&&HUD.ctxOn.s,a.area,a.room,a.n]"%main));print('没寄出的信 主线',main,r)
        await marsh(g,'reed');await settle(g)
        g.offline=True;await g.ev(E("QL.jump('altar');return 1"));L=[]
        for i in range(12):L.append(await g.ev(E("return [FX.toast&&FX.toast.txt||'',document.querySelector('#qloading')?.className||'',document.querySelector('#qloading')?.innerText||'']")));await asyncio.sleep(.25)
        print('断网传送 每 0.25 秒',L);print(await g.shot('t1_off'))
        print('报错',g.errors[:4],await g.ev("khFaults().map(r=>[r.where,r.n,r.text.slice(0,200)])"))
    finally:await bye(g)
asyncio.run(main())
