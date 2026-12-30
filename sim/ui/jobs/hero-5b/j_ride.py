# 主城里真骑：六职业＋四套时装；再试隐藏队友坐骑、连点上下马、竞技场禁骑
from fl import *
async def m():
    g=await lab(w=844,h=390);await g.char('mage',0,'T3',40,'seal','female');await g.ev("CH.qd.q11=1;CH.mounts=Object.fromEntries(KH_MOUNT_IDS.filter(k=>k!=='starstag').map(k=>[k,{time:1}]));CH.khSaddle='horse';SAVE.khDresses={1:1,2:1,3:1,4:1};1")
    await aev(g,"return await khPeach.load()");print(await city(g));await asyncio.sleep(1);await hud(g,False);await g.ev(CLOCK);await g.ev(TOUCH);await g.ev("__fr(5)")
    for d in (4,1,2,3,0):
        await g.ev("khDressWear(CH,%d);syncHero();if(CH.khMounted)khMountToggle(G);__fr(20)"%d);await film(g,'时装%d 站'%d,2,8);await g.ev("khMountToggle(G);__fr(20)");await film(g,'时装%d 骑马站'%d,2,8);await joy(g,1,0);await film(g,'骑马跑',4,4);await joy(g);await g.ev("__fr(6)")
    for k in range(0,15,5):
        ids=await g.ev("KH_MOUNT_IDS.slice(%d,%d)"%(k,k+5))
        for q in ids:
            print(q,await g.ev("(()=>{if(CH.khMounted)khMountToggle(G);__fr(6);if(!khMountOwned(CH,'%s'))return 'no';khSaveRide(G,'%s');__fr(20);return [CH.khMounted,khRider(G,G.player)]})()"%(q,q)))
            await film(g,q,2,9);await joy(g,-1,0);await film(g,q+' 往左跑',5,4);await joy(g);await g.ev("__fr(6)")
    # 连点 12 下
    print('连点',await g.ev("(()=>{const b=HUD.mount;let a=[];for(let i=0;i<12;i++){__pt('down',7,b.x,b.y);__pt('up',7,b.x,b.y);__fr(1);a.push(CH.khMounted?1:0)}return a.join('')})()"))
    flush('ride',11);await faults(g);await bye(g)
asyncio.run(m())
