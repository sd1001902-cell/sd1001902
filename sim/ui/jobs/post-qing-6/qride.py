import sys
from kh import *
W,H=int(sys.argv[1]),int(sys.argv[2])
async def main():
    g=await boot('mage',0,'T0',15,w=W,h=H,dpr=2 if W<1000 else 1)
    async def at(js,name,run='',wait_=1.2):
        r=await g.ev(E(f"const p={js};const s=QGeo.free(p.x,p.y)?p:QGeo.snap(p.x,p.y);G.party.forEach((u,i)=>{{u.x=u.px=s.x-(i?70:0);u.y=u.py=s.y+(i?34:0);u.qfloat=undefined}});G.units.forEach(e=>{{if(e.team===1&&e.combat)mobReset(G,e)}});G.player.hp=G.player.hpMax;G.ql.chase=false;QL.cancel();G.calm=9;QL.status();{run};return [s.x|0,s.y|0,QGeo.water(s.x,s.y)]"))
        await asyncio.sleep(wait_);await g.shot(name);print(name,r,await g.ev("[khRider(G,G.player),!!G.player.qfloat,khRideSpeed(G,G.player),HUD.mount,HUD.ctxOn?.s]"),flush=True)
    try:
        await g.ev(E("khMountGrant(CH,'horse',{source:'检查'});khMountChoose(CH,'horse');CH.posts={v:1,qing:{i:1,w:0,on:1,n:{rain1:3}}};saveGame();return 1"))
        await marsh(g,'bridge');await asyncio.sleep(2)
        await at("QL.smooth('bridge',330,205)",'80-骑马-桥上')
        await at("QL.smooth('bridge',330,205)",'81-骑马-带路中',"QPosts.go()",.9)
        await at("QL.smooth('shoal',470,215)",'82-骑马-浅滩',"QL.nav(QL.smooth('shoal',560,240),'走走',9,null)",.45)
        await at("({x:700,y:1000})",'83-深水收起')
        k=await g.ev('CSSH/LH');b=await g.ev('[HUD.mount.x,HUD.mount.y]');await g.tap(b[0]*k,b[1]*k);await asyncio.sleep(.3);await g.shot('84-水里点按钮');print('水里点',await g.ev("[CH.khMounted,FX.toast?.s]"))
        await at("QL.smooth('village',250,275)",'85-骑马-找阿蘅',"CH.posts.qing={i:1,w:0,on:0,n:{}};G.ql.view=null;QL.status()")
        await g.tap(b[0]*k,b[1]*k);await asyncio.sleep(.8);await g.shot('86-点一下下马');print('下马',await g.ev("[CH.khMounted,khRider(G,G.player),FX.toast?.s]"));await g.tap(b[0]*k,b[1]*k);await asyncio.sleep(.8);print('上马',await g.ev("[CH.khMounted,khRider(G,G.player)]"))
        await at("QL.smooth('bamboo',420,200)",'87-骑马-竹林')
        await g.ev(E("QL.state.mates=true;QL.state.mateClass='priest';QL.setup('bamboo');return 1"));await asyncio.sleep(.8)
        await at("QL.smooth('bamboo',300,230)",'88-同伴一起骑',"QL.nav(QL.smooth('bamboo',470,230),'走走',9,null)",1)
        await at("QPosts.spots(QPosts.all.find(a=>a.job.id==='rain2').job)[0]",'89-马上采集',"CH.posts.qing={i:1,w:0,on:1,n:{rain1:10}};G.ql.view=null",.6)
        await marsh(g,'sub',0);await asyncio.sleep(1.2);await g.shot('8a-水下');print('水下',await g.ev("[khRider(G,G.player),HUD.mount,HUD.ctxOn?.s]"))
        await g.ev(E("QDive.rise();return 1"));await asyncio.sleep(2.5);await g.shot('8b-浮出');print('浮出',await g.ev("[khRider(G,G.player),QGeo.water(G.player.x,G.player.y)]"))
        print('报错',g.errors)
    finally:await bye(g)
asyncio.run(main())
