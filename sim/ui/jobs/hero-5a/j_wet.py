# 一个人一页、一只钟：浅水、深水、上马、潜水、滑翔；真摇杆。args: 职业 性别 装备 时装(0-4) 阵营
from fl import *
async def pump(g,cond,n=60,step=6):
    for _ in range(n):
        await g.ev("__fr(%d)"%step)
        r=await g.ev(cond)
        if r and not isinstance(r,dict):return r
        await asyncio.sleep(.12)
    return None
async def m():
    cls,sex,gear,d,fac=sys.argv[1:6]
    g=await lab(w=844,h=390);await g.ev(TOUCH);await g.char(cls,0,gear,40,fac,sex);T=cls+(' 时装'+d if d!='0' else ' '+gear)
    await g.ev("CH.qd.q11=1;CH.mounts={horse:{time:1},jukun:{time:1}};CH.khSaddle='horse';1")
    if d!='0':print('穿时装',await aev(g,"SAVE.khDresses={1:1,2:1,3:1,4:1};await khPeach.load();return khDressWear(CH,%s)"%d))
    await marsh(g,'reed');await asyncio.sleep(1)
    r=await g.ev("(()=>{const o={};const P=G.player;const ok=(x,y,w,m)=>{for(let i=-m;i<=m;i+=40)for(let k=-m;k<=m;k+=40)if(QGeo.water(x+i,y+k*.7)!==w)return false;return true};for(let r=0;r<4200&&(!o.a||!o.b);r+=40)for(let k=0;k<36;k++){const a=k*Math.PI/18,x=P.x+Math.cos(a)*r,y=P.y+Math.sin(a)*r;if(!o.a&&ok(x,y,1,40))o.a=[x,y];if(!o.b&&ok(x,y,2,160))o.b=[x,y]}return o})()")
    await hud(g,False);await g.ev(CLOCK);await g.ev("__fr(3)")
    atk="(()=>{const b=HUD.btn[0];__pt('down',5,b.x,b.y);__fr(2);__pt('up',5,b.x,b.y);return 1})()"
    for key,n in (('a','浅水'),('b','深水')):
        if not r.get(key):print('没找到',n);continue
        await put(g,*r[key]);await g.ev("__fr(90)");print(n,await g.ev("[Math.round(G.player.x),Math.round(G.player.y),QGeo.water(G.player.x,G.player.y),!!khRider(G,G.player)]"))
        await film(g,T+' '+n+' 停',4,10,w=190);await joy(g,1,0);await film(g,T+' '+n+' 走',7,5,w=190);await joy(g);await g.ev("__fr(6)");await g.ev(atk);await film(g,T+' '+n+' 出招',5,6,w=190)
        await g.ev("khMountToggle(G);__fr(40)");print(n,'上马',await g.ev("[CH.khMounted,!!khRider(G,G.player)]"));await film(g,T+' '+n+' 骑马停',2,10,w=190);await joy(g,1,0);await film(g,T+' '+n+' 骑马走',6,5,w=190);await joy(g);await g.ev("if(CH.khMounted)khMountToggle(G);__fr(30)")
    await g.ev("window.__r=0;QL.jump('sub',QDeep.point(0)).then(x=>window.__r=1);1");print('到水下',await pump(g,"window.__r"));await g.ev("__fr(60)")
    await film(g,T+' 潜水停',4,10,w=190);await joy(g,1,0);await film(g,T+' 潜水右',7,5,w=190);await joy(g);await joy(g,0,-1);await film(g,T+' 潜水上',5,6,w=190);await joy(g);await g.ev("__fr(6)")
    print('水下上马',await g.ev("(()=>{khMountToggle(G);__fr(30);return [CH.khMounted,!!khRider(G,G.player)]})()"));await film(g,T+' 水下点坐骑',2,8,w=190);await g.ev("if(CH.khMounted)khMountToggle(G);__fr(10)")
    await g.ev("window.__r=0;Ridge.QL.enter('youshan').then(x=>window.__r=1);1");print('到幽都山',await pump(g,"window.__r&&!!(G&&G.ridge)",200));await g.ev("Ridge.QL.setup('s04');__fr(40);1")
    print('起飞',await g.ev("(()=>{const [x,y]=Ridge.Flight.pads.s04,q=Ridge.QXY('s04',x,y);G.player.x=G.player.px=q.x;G.player.y=G.player.py=q.y;return Ridge.Flight.start('s04')})()"))
    await film(g,T+' 滑翔',7,14,w=190,h=200,up=180);await joy(g,-1,0);await film(g,T+' 滑翔左',4,12,w=190,h=200,up=180);await joy(g);await g.ev("Ridge.Flight.cancel();__fr(60);1");await film(g,T+' 落地后',3,10,w=190)
    flush('wet_%s%s'%(cls,d),9);await faults(g);await bye(g)
asyncio.run(m())
