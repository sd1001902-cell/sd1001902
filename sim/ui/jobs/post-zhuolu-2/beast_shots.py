import asyncio
from kh import *
async def main():
    g=await boot('warrior',0,'T0',32,w=844,h=390)
    try:
        await ridge(g,'zhuolu','g02');await g.ev("localStorage.setItem('kh_party05_tut_field','1');khSetMode(0);1")
        n=[]
        async def st(i,on,lv):
            await g.ev(E("Ridge.Beast.leave();uiShow('');PAUSED=false;Ridge.Posts.halt();const p=KhPosts.book('zhuolu').posts[%d];CH.lv=%d;CH.xp=1000;CH.posts={v:1,zhuolu:{i:%d,w:p.waves.length-1,on:%d,n:{}}};syncHero();Ridge.QL.status();return 1"%(i,lv,i,on)))
        async def to(a,dx=0,dy=0):
            await g.ev(E("const q=Ridge.QL.smooth('%s',%d,%d),s=Ridge.QGeo.snap(q.x+(%d),q.y+(%d)),p=G.player;p.x=p.px=s.x;p.y=p.py=s.y;p.hp=p.hpMax;p.target=0;CAM.x=s.x;CAM.y=s.y;Ridge.QL.status();return 1"%(*a,dx,dy)))
        async def fr(k):await g.pg.evaluate("n=>window.__fr(n)",k)
        async def snap(name):n.append(await g.shot(name));print(name,await g.ev("[Ridge.Beast.form,HUD.ctxOn&&HUD.ctxOn.s,HUD.track.map(l=>l.txt),KhPosts.view('zhuolu',CH).jobs.map(j=>j.have)]"))
        async def button():
            b=await g.ev(E("const b=HUD.ctx,s=CSSH/LH;return HUD.ctxOn?[(b.x+b.w/2)*s,(b.y+b.h/2)*s,HUD.ctxOn.s]:null"));print('按键',b);await g.tap(b[0],b[1]);await asyncio.sleep(.15)
        async def field(i,lv,a,dx,dy):
            await st(i,1,lv);await to(a,dx,dy);await asyncio.sleep(3.2)
        await st(0,0,32);await to(['g02',262,171],60,40);await asyncio.sleep(1.5);await g.ev("Ridge.Posts.talk()");await asyncio.sleep(1.2);await snap('1-接任务窗');await g.ev(E("uiShow('');PAUSED=false;ACC=0;LAST=performance.now();return 1"))
        await field(0,32,['g02',694,-421],-430,10);await snap('2-大按键')
        await g.pg.evaluate(CLOCK);await fr(4);await button();await fr(9);await snap('3-变身')
        await g.ev("Ridge.Posts.halt()");await to(['g02',694,-421],-330,8);await fr(50);await g.ev("Ridge.QL.beastAction(1)");await fr(15);await snap('4-巨犀冲撞');await fr(12);await snap('4-巨犀冲撞后')
        await g.pg.evaluate("window.__clkOff()");await g.ev("window.__ck=0")
        await field(1,34,['g05',1726,432],-200,20);await button();await g.ev("Ridge.Posts.halt()");await asyncio.sleep(.6)
        await g.pg.evaluate(CLOCK);await fr(3)
        await g.ev(E("const p=G.player,e=Ridge.Posts.targets(KhPosts.view('zhuolu',CH).at).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];p.x=p.px=e.x-215;p.y=p.py=e.y+12;CAM.x=p.x+80;return 1"));await fr(6)
        await g.ev("Ridge.QL.beastAction(1)");await fr(12);await snap('5-猛虎扑');await fr(11);await snap('5-猛虎扑中')
        await g.pg.evaluate("window.__clkOff()");await g.ev("window.__ck=0")
        await field(2,36,['g14',-196,-24],-330,20);await button();await g.ev("Ridge.Posts.halt()");await to(['g14',-196,-24],-20,10)
        await asyncio.sleep(1.3);await g.pg.evaluate(CLOCK);await fr(2);await snap('6-被围住');await g.ev("Ridge.QL.beastAction(1)");await fr(20);await snap('6-巨猿跳');await fr(14);await snap('6-巨猿砸地')
        print('报错',g.errors[:5]);sheet(n,'拼图',cols=3,w=620)
    finally:await bye(g)
asyncio.run(main())
