import asyncio,os,sys
from kh import *
W,H=int(sys.argv[1]),int(sys.argv[2]);T='';only=set(sys.argv[3].split(',')) if len(sys.argv)>3 else None
POSTS=['ferry','rain','grove','heishui','xiong'];LV=[10,13,15,17,18]
async def main():
    g=await boot('mage',0,'T0',10,w=W,h=H,dpr=2 if W<1000 else 1)
    bad=[]
    async def ck(r,n):
        if isinstance(r,dict) and '__err' in r:bad.append((n,r['__err'][:300]))
        return r
    async def st(i,w=0,on=0,n='{}',lv=None):
        return await ck(await g.ev(E(f"CH.lv={lv or LV[i]};CH.xp=200;CH.posts={{v:1,qing:{{i:{i},w:{w},on:{on},n:{n}}}}};syncHero();G.ql.view=null;G.ql.chase=false;QL.cancel();QL.status();return 1")),'st')
    async def goto(js,dx=0,dy=0):
        return await ck(await g.ev(E(f"const p={js};const s=QGeo.snap(p.x+{dx},p.y+{dy});G.party.forEach(u=>{{u.x=u.px=s.x;u.y=u.py=s.y}});G.units.forEach(e=>{{if(e.team===1&&e.combat)mobReset(G,e)}});G.player.hp=G.player.hpMax;G.ql.chase=false;QL.cancel();G.ql.view=null;QL.status();return [s.x|0,s.y|0]")),'goto')
    async def snap(n,wait=.9):
        await asyncio.sleep(wait)
        if only is None or any(n.startswith(o) for o in only):await g.shot(T+n)
    want=lambda *k:only is None or any(any(a.startswith(o) or o.startswith(a) for o in only) for a in k)
    try:
        await marsh(g,'bridge');await st(0);await asyncio.sleep(2.5)
        if want('01'):await snap('01-到长桥')
        for i,p in enumerate(POSTS):
            if not want('1'+str(i)):continue
            await st(i);await goto(f"QPosts.place()",120,60);await snap(f'1{i}-{p}-接任务的人',2.2)
            await goto(f"QPosts.place()",45,30);await asyncio.sleep(.6)
            await ck(await g.ev(E("HUD.ctxOn?.fn();return SCREEN")),'talk');await snap(f'1{i}-{p}-接任务窗',1)
            await ck(await g.ev(E("uiShow('');PAUSED=false;return 1")),'c')
        if want('20'):
            await st(0,0,1,'{ferry1:3,ferry2:1}');await goto("QL.smooth('bridge',-477,441)");await snap('20-怪窝',2)
            await st(0,0,1,'{ferry1:3,ferry2:1}');await goto("QPosts.spots(KhPosts.view('qing',CH).jobs[1])[0]",70,40);await snap('21-货箱',1.4)
            await goto("QPosts.spots(KhPosts.view('qing',CH).jobs[1])[0]",0,0);await snap('22-采集转圈',.75)
        if want('23'):
            await st(0,2,1,'{ferry6:10}',12);await goto("QL.smooth('shoal',700,-10)",-150,60);await snap('23-精英判木',1.6)
        if want('24'):
            await st(0,2,1,'{ferry6:10,ferry7:1}',12);await goto("QPosts.place()",80,50);await snap('24-问号',1.5)
            await goto("QPosts.place()",45,30);await asyncio.sleep(.5);await ck(await g.ev(E("HUD.ctxOn?.fn();return SCREEN")),'talk');await snap('24-交任务窗',1)
            await ck(await g.ev(E("document.querySelector('#pbtns .big').click();return SCREEN")),'turn');await snap('25-去下一处',1)
            await ck(await g.ev(E("uiShow('');PAUSED=false;return 1")),'c')
        dens=[(1,0,'rain1',12),(1,1,'rain3',13),(1,2,'rain5',14),(2,0,'grove1',14),(2,1,'grove3',15),(2,2,'grove5',16),(3,0,'heishui1',17),(3,1,'heishui3',17),(3,2,'heishui5',18),(0,1,'ferry3',11),(0,2,'ferry6',12)]
        for i,w,id,lv in dens:
            if not want('3'):break
            await st(i,w,1,'{}',lv);await goto(f"QL.smooth(...QPosts.all.find(a=>a.job.id==='{id}').job.at)");await snap(f'30-{id}',1.7)
        for i,w,id,lv in [(1,2,'rain6',14),(2,2,'grove6',16),(3,2,'heishui6',18)]:
            if not want('4'):break
            await st(i,w,1,'{}',lv);await goto(f"QL.smooth(...QPosts.all.find(a=>a.job.id==='{id}').job.at)",-140,60);await snap(f'40-{id}',1.7)
        if want('50'):
            await st(4,0,1,'{}',19);await goto("QL.smooth('altar',432,190)",0,60);await snap('50-副本门口',1.6)
            await ck(await g.ev(E("QPosts.door();return SCREEN")),'door');await snap('51-进本确认',1);await ck(await g.ev(E("uiShow('');PAUSED=false;return 1")),'c')
        if want('60'):
            await st(1,1,1,'{rain3:7}');await ck(await g.ev(E("openMenu('quest');return SCREEN")),'menu');await snap('60-任务页',1.2);await ck(await g.ev(E("closeMenu();return 1")),'c')
            await ck(await g.ev(E("QL.panel('water');return SCREEN")),'water');await snap('61-潜水页',1.5);await ck(await g.ev(E("QL.panel('mates');return 1")),'mates');await snap('62-同伴页',1);await ck(await g.ev(E("QL.close();return 1")),'c')
            await ck(await g.ev(E("Journey.localMap();return SCREEN")),'map');await snap('63-区域地图',1.5);await ck(await g.ev(E("QL.close();return 1")),'c')
        if want('70'):
            await marsh(g,'sub',0);await asyncio.sleep(1.5);await ck(await g.ev(E("const p=QDeep.point(0,40,30);G.player.x=G.player.px=p.x;G.player.y=G.player.py=p.y;QL.status();return HUD.ctxOn?.s")),'sub');await snap('70-水下首领',1.2)
            await ck(await g.ev(E("HUD.ctxOn?.fn();return SCREEN")),'ch');await snap('71-挑战',1);await ck(await g.ev(E("document.querySelector('#pbtns .big').click();return SCREEN")),'fight');await snap('72-打起来',2.5)
        print('报错',g.errors,bad)
    finally:await bye(g)
asyncio.run(main())
