# 竞技场：选对手页里的对手和场上的对手是不是同一个样子；四档都看
from fl import *
async def m():
    g=await lab(w=844,h=390);await g.char('paladin',0,'T3',40,'seal','male');await g.ev("CH.qd.q11=1;1");sh=[]
    for w in (0,3,8,20):
        await g.ev("(()=>{G=null;CH.arena={...(CH.arena||{}),w:%d,s:0,b:%d};ARENA_UI.foe=null;uiShow('');openArena();return SCREEN})()"%(w,w));await asyncio.sleep(1)
        print(w,await g.ev("[SCREEN,ARENA_UI.foe&&[ARENA_UI.foe.ch.cls,ARENA_UI.foe.ch.race,ARENA_UI.foe.ch.n||ARENA_UI.foe.ch.name,ARENA_UI.foe.ps.gear.look,ARENA_UI.foe.tier]]"));sh.append(await g.shot('a%d_1'%w))
        await g.ev("window.__pl=(()=>{const o=ARENA_UI.foe.ch,F=ARENA_UI.foe;return __px(mkLook(o.cls,o.race,o.fac,F.ps.gear.look),2.6,{t:1.2})})();enterArena();1");await wait(g,"!!G&&G.kind==='arena'?1:0",20);await asyncio.sleep(1.5)
        print('页面和场上差',await g.ev("(()=>{const u=G.units.find(x=>x!==G.player&&x.cls&&x.team===1);if(!u)return 'none';window.__u=u;return [u.cls,u.race,u.name,JSON.stringify(u.gear&&u.gear.eq||null).slice(0,160),__diff(__pl,__px(heroLook(u),2.6,{t:1.2})).chg]})()"));sh.append(await g.shot('a%d_2'%w))
    sheet(sh,'arena',2,900);await faults(g);await bye(g)
asyncio.run(m())
