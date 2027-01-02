from kh import *
# 切后台半小时、刷新、闪退、断网：前后对比
INIT=r"""(()=>{const R=Date;let off=0;function D(...a){if(!new.target)return new R(R.now()+off).toString();return a.length?new R(...a):new R(R.now()+off)}D.prototype=R.prototype;Object.setPrototypeOf(D,R);D.now=()=>R.now()+off;D.parse=R.parse;D.UTC=R.UTC;window.Date=D;window.__skip=ms=>{off+=ms;return off};
let hid=false;Object.defineProperty(document,'hidden',{get:()=>hid,configurable:true});Object.defineProperty(document,'visibilityState',{get:()=>hid?'hidden':'visible',configurable:true});window.__hide=v=>{hid=v;document.dispatchEvent(new Event('visibilitychange'));return hid}})()"""
STAT=E("const B=khEco.get('craft');const w=CH.khEco?.gather?.work;return {屏:SCREEN,场:G&&(G.dgId||G.kind),态:G&&G.state,停:PAUSED,战斗秒:G&&+G.t.toFixed(1),金:CH.gold,经验:CH.xp,药:CH.pot,背包:CH.bag.length,待分:CH.khLoot?.length||0,待领:CH.khStash?.length||0,周:JSON.stringify(CH.raid||{}).slice(0,120),耐久:Math.min(...khGearTrade.equipped(CH).map(p=>p.dur)),增益:G&&G.player?[khCraftBonus(G,G.player,'power'),khCraftBonus(G,G.player,'guard')]:null,机器人:khGearRepair.robot?.()?.left,首领:G&&G.boss?[G.boss.mob,Math.round(G.boss.hp/G.boss.hpMax*100)]:null,钥:CH.keystone&&[CH.keystone.dg,CH.keystone.lv],秘时:G&&G.ks?Math.round(ksTime(G)):null,khRev:SAVE.khRev}")
async def st(g,t):print(t,J(await g.ev(STAT)),flush=True)
async def main():
    g=await boot(cls='mage',tree=1,gear='T3',init=INIT);print('开头',J(await g.ev("SAVE.chars.length")))
    # 一、团本打到一半切后台半小时
    r=await raid(g,'youdu');print('进团',r);await asyncio.sleep(2)
    print(await g.ev(E("khGearTrade.ensure?.(CH);CH.khEco=JSON.parse(JSON.stringify(khEco.read(CH)));const w=CH.khEco.gather.work||(CH.khEco.gather.work={at:Date.now(),stock:{},buffs:{},learned:[]});w.stock={...(w.stock||{}),flask4:3,repairbot4:2,repairkit3:2};saveGame();const C=khEco.get('craft');const a=C.consume?String(C.consume.length):'';let r='';try{r=String(khCraftUse?.('flask4'))}catch(e){r='x '+e.message}return [a,r,Object.keys(C)]")))
    print('用合剂',J(await g.ev(E("const C=khEco.get('craft');try{return [C.act?.toString().slice(0,200)]}catch(e){return String(e)}"))))
    await g.ev(E("for(const u of G.party.slice(1))u.hp=u.hpMax;for(let i=0;i<4;i++)kill(G,G.party[3],null),G.party[3].alive=true,G.party[3].hp=G.party[3].hpMax;return khGearRepair.placeRobot()"));await st(g,'放机器人后')
    await g.ev(E("const b=G.bossU.find(u=>u.alive);for(const u of G.units)if(u.team===1&&u.kind!=='boss')u.alive=false;G.party.forEach((u,i)=>{u.x=u.px=b.x+(i%5-2)*60;u.y=u.py=b.y+120+Math.floor(i/5)*45});G.region=G.map.regions.find(r=>r.id===b.arena.reg)||G.region;G.player.target=b.id;G.input.pull=1;return 1"))
    await asyncio.sleep(8);await st(g,'开打8秒');await g.shot('a1')
    await g.pg.evaluate("window.__hide(true)");await asyncio.sleep(1);await st(g,'切后台');await g.pg.evaluate("window.__skip(30*60000)");await asyncio.sleep(1);await g.pg.evaluate("window.__hide(false)");await asyncio.sleep(1);await st(g,'半小时后回来');await g.shot('a2')
    await asyncio.sleep(6);await st(g,'回来6秒');await g.shot('a3');await sheet_(['a1','a2','a3'],'切后台')
    # 二、打死首领，掉落没分就刷新
    await g.ev(E("uiShow('');PAUSED=false;const b=G.boss||G.bossU.find(u=>u.alive);b.hp=1;dealDmg(G,G.player,b,500,{});return b.alive"));await asyncio.sleep(3.5);await st(g,'打死首领3秒');await g.shot('b1')
    await g.pg.reload(timeout=120000);await g.pg.wait_for_function('!!window.__ev',timeout=120000);await asyncio.sleep(2);await g.shot('b2')
    print('刷新后',J(await g.ev(E("return [SCREEN,SAVE.chars[0]?.gold,SAVE.chars[0]?.khLoot?.length||0,JSON.stringify(SAVE.chars[0]?.raid||{}).slice(0,120),SAVE.khRev]"))))
    await g.ev(E("pickChar(0);khReturnFromRest();return 1"));await asyncio.sleep(3);await st(g,'刷新后进城');await g.shot('b3');await sheet_(['b1','b2','b3'],'刷新')
    # 三、秘境里切后台半小时：计时走不走
    await g.ev(E("CH.khLoot=undefined;delete CH.khLoot;uiShow('');return 1"));await keystone(g,'xiong',8);await asyncio.sleep(4);await st(g,'秘境开始')
    await g.pg.evaluate("window.__hide(true)");await asyncio.sleep(.5);await g.pg.evaluate("window.__skip(30*60000)");await g.pg.evaluate("window.__hide(false)");await asyncio.sleep(1);await st(g,'秘境半小时后');await asyncio.sleep(5);await st(g,'再过5秒');await g.shot('c1')
    # 秘境里直接刷新
    await g.pg.reload(timeout=120000);await g.pg.wait_for_function('!!window.__ev',timeout=120000);await asyncio.sleep(2);await g.ev(E("pickChar(0);khReturnFromRest();return 1"));await asyncio.sleep(3);await st(g,'秘境中刷新后');await g.shot('c2')
    # 四、断网后继续玩、存盘
    g.offline=True;r=await five(g,'xiong');await asyncio.sleep(4);await st(g,'断网进五人本');await g.shot('d1');e=await g.ev(E("G=null;enterCity();uiShow('');return SCREEN"));await asyncio.sleep(3);await g.shot('d2');g.offline=False
    await sheet_(['c1','c2','d1','d2'],'秘境和断网');print('报错',J(g.errors[:10]));await bye(g)
async def sheet_(a,n):sheet(a,n,2,800)
asyncio.run(main())
