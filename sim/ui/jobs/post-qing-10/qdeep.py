import asyncio
from kh import *
async def main():
    g=await boot('mage',0,'T0',10,w=844,h=390,dpr=2)
    log=[]
    async def ev(js,n=''):
        r=await g.ev(E(js))
        if isinstance(r,dict) and '__err' in r:log.append((n,r['__err'][:300]))
        return r
    async def st(i,w,on,n,lv,mode):
        return await ev(f"CH.lv={lv};CH.xp=200;CH.posts={{v:2,qing:{{i:{i},w:{w},on:{on},n:{n}}}}};khSetMode({mode});syncHero();G.player.hp=G.player.hpMax;G.ql.view=null;G.ql.chase=G.ql.next=false;QL.cancel();QL.status();return 1",'st')
    async def goto(js,dx=0,dy=0):
        return await ev(f"const p={js};const s=QGeo.snap(p.x+{dx},p.y+{dy},!!G.ql.sub);G.party.forEach(u=>{{u.x=u.px=s.x;u.y=u.py=s.y}});QL.cancel();G.ql.view=null;QL.status();return [s.x|0,s.y|0]",'goto')
    async def until(js,t=40):
        for _ in range(int(t/.25)):
            if await ev('return !!('+js+')','until'):return True
            await asyncio.sleep(.25)
        log.append(('等不到',js));return False
    press=lambda:ev("const s=HUD.ctxOn?.s;HUD.ctxOn?.fn();return s",'press')
    big=lambda:ev("const b=document.querySelector('#pbtns .big');const t=b?.textContent;b?.click();return t",'big')
    try:
        await marsh(g,'bridge');await st(0,3,0,'{}',12,1);await asyncio.sleep(1.5)
        await goto("QPosts.place()",45,30);await asyncio.sleep(.8);print('按',await press());await asyncio.sleep(1.2);await g.shot('1-接任务窗')
        print('按',await big());await asyncio.sleep(1.5);await g.shot('1b-接完带路')
        await goto("QDive.door(0)",-34,26);await asyncio.sleep(1.6);await g.shot('2-潜口')
        print('按',await press());await until('G.ql?.sub&&SCREEN==="play"');await asyncio.sleep(.35);await g.shot('3a-刚下水');await until('G.ql.road',4);await asyncio.sleep(.5);await g.shot('3-水下带路')
        await until('/^开打/.test(HUD.ctxOn?.s||"")&&!G.ql.road');await asyncio.sleep(.6);await g.shot('4a-到首领跟前');print('按',await press());await asyncio.sleep(3.2);await g.shot('4-打首领')
        await ev("const e=QTide.target(G,'rescue');if(e)dealDmg(G,G.player,e,e.hpMax*2,{raw:1});G.player.hp=G.player.hpMax;return 1");await until("KhPosts.view('qing',CH).jobs[0].ok");await asyncio.sleep(.5)
        if not await ev("return !!G.ql.road"):await ev("KhPosts.here().go();return 1")
        await until("Math.hypot(QDive.relicAt(0).x-G.player.x,QDive.relicAt(0).y-G.player.y)<110");await g.shot('5a-快到旧物');await until("KhPosts.view('qing',CH).phase==='turnin'");await asyncio.sleep(.7);await g.shot('5-捡旧物')
        await ev("QL.panel?.('water');return 1");await asyncio.sleep(1);await ev("QL.close();return 1")
        await ev("Journey.localMap();return 1");await asyncio.sleep(1.4);await g.shot('5b-水下地图');await ev("QL.close();return 1");await asyncio.sleep(.4)
        print('按',await press());await until('G.ql&&!G.ql.sub&&SCREEN==="play"');await asyncio.sleep(1.2);await g.shot('6a-浮上来')
        print('浮出后在带路',await ev("return [!!G.ql.road,G.ql.chase,HUD.track.map(l=>l.txt)]"))
        await goto("QPosts.place()",70,40);await until("G.ql.road",3)
        if not await until("SCREEN!=='play'",6):print('按',await press())
        await asyncio.sleep(1);await g.shot('6-交差');print('按',await big());await asyncio.sleep(1);await g.shot('6b-交完')
        await ev("uiShow('');PAUSED=false;return 1")
        # 全自动，真加载：从接下到交差，只点「接下」和「交任务」
        await st(2,3,0,'{}',16,2);await ev("QL.jump('bamboo');return 1");await asyncio.sleep(3);await goto("QPosts.place()",45,30);await ev("KhPosts.here().talk();return 1");await asyncio.sleep(1);print('按',await big())
        last='';t0=asyncio.get_event_loop().time();shot=0
        while asyncio.get_event_loop().time()-t0<110:
            r=await ev("return [G?.ql?.sub?'水下':'岸上',SCREEN,QTide.active(G)||'',G?.ql?.road?G.ql.routeLabel:'',HUD.track.map(l=>l.txt).join('/'),KhPosts.view('qing',CH).phase,G.player.alive]")
            k=str(r)
            if k!=last:print(round(asyncio.get_event_loop().time()-t0,1),k);last=k
            if isinstance(r,list) and r[2] and shot<1:shot=1;await asyncio.sleep(4);await g.shot('7-全自动打守钟人')
            if isinstance(r,list) and r[1]!='play' and r[5]=='turnin':await asyncio.sleep(1);await g.shot('8-全自动走回去交');break
            await asyncio.sleep(.4)
        print('报错',g.errors,log)
    finally:await bye(g)
asyncio.run(main())
