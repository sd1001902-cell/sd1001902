# 浅水、深水、潜水、滑翔、化身：真摇杆
from fl import *
async def m():
    what=sys.argv[1];sel=sys.argv[2].split(',');gear=sys.argv[3]
    g=await lab(w=844,h=390);await g.ev(TOUCH)
    for j,cls in enumerate(sel):
        d='';sex='female' if j%2 else 'male'
        if '+' in cls:cls,d=cls.split('+');sex='female' if d=='4' else sex
        await g.ev("window.__clkOff&&window.__clkOff();window.__ck=0;window.__jd=0;1")
        if j:await g.ev("G=null;uiShow('');1")
        await g.char(cls,0,gear,40,'seal',sex);T=cls+(' 时装'+d if d else '')
        if d:print(await g.ev("(()=>{SAVE.khDresses={1:1,2:1,3:1,4:1};khPeach.load();return khDressWear(CH,%s)})()"%d));await asyncio.sleep(1.5)
        if what=='water':
            await marsh(g,'reed');await asyncio.sleep(.8)
            r=await g.ev("(()=>{const o={};const P=G.player;const ok=(x,y,w,m)=>{for(let i=-m;i<=m;i+=40)for(let k=-m;k<=m;k+=40)if(QGeo.water(x+i,y+k*.7)!==w)return false;return true};for(let r=0;r<4200&&(!o.a||!o.b);r+=40)for(let k=0;k<36;k++){const a=k*Math.PI/18,x=P.x+Math.cos(a)*r,y=P.y+Math.sin(a)*r;if(!o.a&&ok(x,y,1,40))o.a=[x,y];if(!o.b&&ok(x,y,2,160))o.b=[x,y]}return o})()");print(cls,r)
            for key,n in (('a','浅水'),('b','深水')):
                if not r.get(key):continue
                await put(g,*r[key]);await asyncio.sleep(1.4);print(n,await g.ev("[G.player.x,G.player.y,QGeo.water(G.player.x,G.player.y)]"))
                if j==0:await g.shot('full_%s'%key)
                await hud(g,False);await g.ev(CLOCK);await g.ev("__fr(3)");await film(g,T+' '+n+' 停',7,8,w=190);await joy(g,1,0);await film(g,T+' '+n+' 走/游',7,5,w=190);await joy(g);await g.ev("__fr(4)")
                await g.ev("(()=>{const b=HUD.btn[0];__pt('down',5,b.x,b.y);__fr(2);__pt('up',5,b.x,b.y);return 1})()");await film(g,T+' '+n+' 出招',7,5,w=190);await g.ev("__clkOff();window.__ck=0;1");await hud(g,True)
        if what=='dive':
            await marsh(g,'sub',0);await asyncio.sleep(1);await hud(g,False);await g.ev(CLOCK);await g.ev("__fr(3)")
            await film(g,T+' 潜水 停',7,8,w=190);await joy(g,1,0);await film(g,T+' 往右游',7,5,w=190);await joy(g);await joy(g,-.7,-.7);await film(g,T+' 往左上',7,5,w=190);await joy(g);await g.ev("__fr(4)")
            await g.ev("(()=>{const b=HUD.btn[0];__pt('down',5,b.x,b.y);__fr(2);__pt('up',5,b.x,b.y);return 1})()");await film(g,T+' 出招',7,5,w=190);await g.ev("__clkOff();window.__ck=0;1");await hud(g,True)
        if what=='glide':
            await ridge(g,'youshan','s04');await asyncio.sleep(.8);await hud(g,False)
            print(cls,await g.ev("(()=>{const [x,y]=Ridge.Flight.pads.s04,q=Ridge.QXY('s04',x,y);G.player.x=G.player.px=q.x;G.player.y=G.player.py=q.y;return Ridge.Flight.start('s04')})()"))
            await g.ev(CLOCK);await film(g,T+' 滑翔',7,14,w=190,h=200,up=180);await joy(g,-1,0);await film(g,T+' 往左',7,10,w=190,h=200,up=180);await joy(g)
            await g.ev("Ridge.Flight.cancel();__clkOff();window.__ck=0;1");await hud(g,True)
        if what=='beast':
            await ridge(g,'zhuolu','g03');await asyncio.sleep(.8);await hud(g,False);await g.ev(CLOCK)
            await g.ev("(()=>{for(const u of G.units)if(u.team===1){u.x=u.px=G.player.x+3000}return 1})()")
            for f,n in (('rhino','巨犀'),('tiger','猛虎'),('ape','巨猿')):
                await g.ev("Ridge.Beast.leave();__fr(30);Ridge.Beast.enter('%s');__fr(30);1"%f);await film(g,n+' 站',7,9,w=190);await joy(g,1,0);await film(g,n+' 走',7,5,w=190);await joy(g);await g.ev("__fr(8)")
            await g.ev("Ridge.Beast.leave();__fr(20);__clkOff();window.__ck=0;1");await hud(g,True)
    flush(what,9);await faults(g);await bye(g)
asyncio.run(m())
