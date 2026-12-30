# 幻化、染色、时装、坐骑：真点按钮，存盘后刷新网页再看还在不在
from fl import *
async def tapsel(g,sel,i=0,wait=.45):
    r=await g.pg.evaluate("([s,i])=>{const e=[...document.querySelectorAll(s)].filter(x=>x.offsetParent)[i];if(!e)return null;const b=e.getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2,e.disabled||false,(e.innerText||'').slice(0,30)]}",[sel,i])
    if not r:print('没找到',sel,i);return None
    await g.tap(r[0],r[1]);await asyncio.sleep(wait);return r
async def m():
    g=await lab(w=844,h=390);await g.char('rogue',0,'T1',40,'seal','female',name='甲');sh=[]
    await g.ev("(()=>{const o=__of('T3','rogue',0);CH.khFinds={};for(const s of KH_VANITY_SLOTS)CH.khFinds[o.eq[s]]={time:1};saveGame();return 1})()")
    print('进城',await city(g));await asyncio.sleep(1)
    H="(()=>{const d=__px(heroLook(G?.player||CH),2.6,{t:1.2});let h=0;for(let i=0;i<d.length;i+=5)h=(h*31+d[i])|0;return h})()"
    h0=await g.ev(H)
    await g.ev("openMenu('char')");await asyncio.sleep(.6)
    print('点幻化',await tapsel(g,'[data-khf="vanity"]'));sh.append(await g.shot('v1_幻化'))
    print('选头部',await tapsel(g,'[data-khvslot="head"]'));print('选别的外观',await tapsel(g,'[data-khvid]',1));print('染朱砂',await tapsel(g,'[data-khvdye="ember"]'));sh.append(await g.shot('v2_试穿'))
    print('应用',await tapsel(g,'[data-khv="apply"]',0,.8));h1=await g.ev(H);print('外观变了',h1!=h0,await g.ev("CH.vanity"))
    sh.append(await g.shot('v3_应用后'))
    print('点时装',await tapsel(g,'[data-khf="dress"]'));sh.append(await g.shot('v4_时装未解锁'))
    print('没解锁点穿上',await tapsel(g,'[data-khd="wear"]'),await g.ev("CH.khDress||0"))
    await tapsel(g,'[data-khd="back"]')
    # 满足条件：五种精英
    r=await g.ev("(()=>{const e=Object.keys(MOB).filter(k=>MOB[k].elite&&!MOB[k].boss).slice(0,5);CH.khEliteKills={};for(const k of e)CH.khEliteKills[k]=1;return [e,khDressProgress(CH,1),khDressOwned(1)]})()");print('精英五种',r)
    await g.ev("openMenu('char')");await asyncio.sleep(.5);await tapsel(g,'[data-khf="dress"]');sh.append(await g.shot('v5_解锁一套'));print('穿青篁',await tapsel(g,'[data-khd="wear"]',0,.8),await g.ev("CH.khDress"));h2=await g.ev(H);print('外观变了',h2!=h1);sh.append(await g.shot('v6_穿上'))
    await tapsel(g,'[data-khd="back"]',0,.6);await g.ev("uiShow('');1");await asyncio.sleep(.8);sh.append(await g.shot('v7_主城里'))
    # 刷新网页
    await g.ev("saveGame()");await g.pg.reload();await g.pg.wait_for_function('!!window.__ev',timeout=60000);await asyncio.sleep(1.5)
    print('刷新后',await g.ev("SAVE.chars.map(c=>[c.name,c.vanity,c.khDress,Object.keys(c.khFinds||{}).length])"),await g.ev("[SCREEN,SAVE.khDresses||null]"));sh.append(await g.shot('v8_刷新后首页'))
    # 同档另一个角色：男战士能不能穿青篁、能不能穿桃夭
    await g.ev(QUIET);t=open(g.root+'/tests/heroic-gear-sim.cjs',encoding='utf8').read();await g.char('warrior',0,'T2',40,'star','male',name='乙')
    print('另一角色',await g.ev("(()=>{SAVE.khDresses={...(SAVE.khDresses||{}),4:1};return [khDressOwned(1),khDressOwned(2),khDressWear(CH,1),CH.khDress,khDressWear(CH,4),CH.khDress]})()"))
    # 删掉达成的角色后还在吗
    print('删角色后',await g.ev("(()=>{khDressSync(SAVE);const i=SAVE.chars.findIndex(c=>c.name==='甲');return [i,SAVE.khDresses]})()"))
    sheet(sh,'ui_flow',2,900);await faults(g);await bye(g)
asyncio.run(m())
