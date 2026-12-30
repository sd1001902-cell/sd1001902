import asyncio,os,sys
from kh import *
W,H=844,390
async def main():
    g=await boot('warrior',0,'T0',10,w=W,h=H,dpr=1)
    k=await g.ev('CSSH/LH')
    async def tapL(x,y):await g.tap(x*k,y*k)
    async def say(n,js):print(n,await g.ev(js),flush=True)
    row="(()=>{const b=HUD.trackBox,r=b[%d];return [LW-SAFE.r-60,(r.y0+r.y1)/2,r.row.txt]})()"
    try:
        await marsh(g,'bridge');await asyncio.sleep(1.5)
        r=await g.ev(row%1);print('点任务栏',r);await tapL(r[0],r[1]);await asyncio.sleep(.4)
        await say('赶路中',"[!!G.ql.road,HUD.track.map(t=>t.txt)]")
        await wait(g,"SCREEN==='pop'?1:0",12);await say('自动开口',"[SCREEN,$('#ptitle').textContent]")
        await asyncio.sleep(.5);await g.pg.locator('#pbtns .big').tap();await asyncio.sleep(1);await say('接下后',"[SCREEN,KhPosts.state('qing',CH),!!G.ql.road,HUD.track.map(t=>t.txt)]")
        r=await g.ev(row%0);await tapL(r[0],r[1]);await asyncio.sleep(.4);await say('再点停下',"[!!G.ql.road,G.ql.chase]")
        # 点第三行：捡货箱
        r=await g.ev(row%2);print('点',r);await tapL(r[0],r[1]);await wait(g,"KhPosts.state('qing',CH).n.ferry2?1:0",25);await say('捡到',"[KhPosts.state('qing',CH).n,KhPosts.state('qing',CH).at]")
        await wait(g,"KhPosts.state('qing',CH).n.ferry2>=2?1:0",25);await say('自己去下一个',"KhPosts.state('qing',CH).n");
        ok=await wait(g,"G.ql.pick&&G.ql.pick.t>.3?1:0",15,.05);await g.shot('22-采集转圈');print('转圈',ok)
        # 点地上的货箱
        await g.ev(E("G.ql.chase=false;QL.cancel();const s=QPosts.spots(KhPosts.view('qing',CH).jobs[1]).find(s=>!(G.ql.taken&&G.ql.taken['ferry2:'+s.x]>G.t));const p=QGeo.snap(s.x-110,s.y-40);G.player.x=G.player.px=p.x;G.player.y=G.player.py=p.y;window.__s=s;return 1"));await asyncio.sleep(.8)
        p=await g.ev("W2S(__s.x,__s.y)");await tapL(p[0],p[1]-4);await asyncio.sleep(.3);await say('点地上的货箱',"[!!G.ql.road,G.ql.routeLabel]")
        # 点当前的 NPC
        await g.ev(E("CH.posts.qing={i:0,w:0,on:1,n:{ferry1:8,ferry2:4}};G.ql.chase=false;QL.cancel();const p=QGeo.snap(60,2800);G.player.x=G.player.px=p.x;G.player.y=G.player.py=p.y;QL.status();return 1"));await asyncio.sleep(1)
        p=await g.ev("(()=>{const n=G.npcs.find(n=>n.post==='ferry');return W2S(n.x,n.y)})()");await tapL(p[0],p[1]-30);await wait(g,"SCREEN==='pop'?1:0",10);await say('点人',"[SCREEN,$('#ptitle').textContent,$('#pbtns').textContent]")
        x=await g.ev('[CH.gold,CH.xp,CH.pot,CH.bag.length]');await asyncio.sleep(.5);await g.pg.locator('#pbtns .big').tap();await asyncio.sleep(.8);await say('交任务前后',"[%s,[CH.gold,CH.xp,CH.lv,CH.pot,G.player.pot,CH.bag.length],SCREEN,KhPosts.state('qing',CH)]"%J(x))
        await asyncio.sleep(.5);await g.pg.locator('#pbtns .big').tap();await asyncio.sleep(.5)
        # 手动走近，按下方的键
        await g.ev(E("G.ql.chase=false;QL.cancel();const n=G.npcs.find(n=>n.post==='ferry');G.player.x=G.player.px=n.x+40;G.player.y=G.player.py=n.y+24;QL.status();return 1"));await asyncio.sleep(.6)
        await say('走近按键',"HUD.ctxOn?.s");b=await g.ev("[HUD.ctx.x+(HUD.ctx.w||0)/2,HUD.ctx.y+(HUD.ctx.h||0)/2]");await g.shot('15-走近按键');await tapL(b[0],b[1]);await asyncio.sleep(.6);await say('按下',"[SCREEN,$('#ptitle').textContent]")
        await g.ev(E("uiShow('');PAUSED=false;return 1"))
        # 全自动连着打，看任务栏和飘字
        await g.ev(E("CH.posts.qing={i:0,w:1,on:1,n:{}};QL.jump('reed');return 1"));await asyncio.sleep(2.5);await g.ev(E("khSetMode(2);return 1"))
        await wait(g,"KhPosts.state('qing',CH).n.ferry3>=2?1:0",60);await asyncio.sleep(.2);await g.shot('26-全自动打怪');await say('全自动',"[KhPosts.state('qing',CH).n,G.ql.chase,G.units.filter(e=>e.combat&&e.alive).map(e=>e.name)]")
        # 从副本里出来：打通两次后回去交
        await g.ev(E("khSetMode(1);CH.lv=19;CH.xp=0;CH.posts.qing={i:4,w:0,on:1,n:{}};QL.state.visits.altar=1;window.__r=0;QL.jump('altar').then(x=>window.__r=1);return 1"))
        print('到祭坛',await wait(g,"window.__r&&G.ql.id==='altar'?1:0",40));await asyncio.sleep(1);await say('门前',"[SCREEN,HUD.ctxOn?.s,G.auto,QL.locked()]")
        r=await g.ev(row%1);print('点',r);await tapL(r[0],r[1]);await wait(g,"SCREEN==='pop'?1:0",15);await say('确认窗',"[SCREEN,$('#ptitle').textContent,$('#pbtns').textContent]")
        await asyncio.sleep(.5);await g.pg.locator('#pbtns .big').tap();ok=await wait(g,"G.dgId?1:0",30);await asyncio.sleep(2);await say('进本',"[SCREEN,G.dgId,!!G.qlFerry,$('#ptitle').textContent,!!CH.khLoot?.length]");await g.shot('52-副本里面')
        await g.ev(E("KhPosts.clear('xiong');KhPosts.clear('xiong');QFerry.leave();return 1"));await wait(g,"G.ql?1:0",20);await asyncio.sleep(1.5);await say('回来',"[SCREEN,G.ql?.id,HUD.track.map(t=>t.txt)]")
        r=await g.ev(row%1);await tapL(r[0],r[1]);await wait(g,"SCREEN==='pop'?1:0",15);await g.shot('53-交副本任务');await asyncio.sleep(.5);await g.pg.locator('#pbtns .big').tap();await asyncio.sleep(1);await g.shot('54-本章走完');await say('走完',"[SCREEN,$('#ptitle').textContent,CH.lv,CH.gold]")
        await asyncio.sleep(.5);await g.pg.locator('#pbtns .big').tap();await asyncio.sleep(.8);await say('任务栏',"HUD.track.map(t=>t.txt)");await g.shot('55-走完后的任务栏')
        print('报错',g.errors)
    finally:await bye(g)
asyncio.run(main())
