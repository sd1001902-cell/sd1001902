# 新人 20 级第一次碰经济：每一步截图，记下点了几下、走了几秒
from kh import *
names=[]
async def snap(g,n,t=.5):
    await asyncio.sleep(t);await g.shot(n);names.append(n)
async def click(g,sel,t=.5):
    r=await g.ev(E("const b=[...document.querySelectorAll(%s)].find(b=>b.offsetParent&&!b.disabled);if(b){b.click();return b.textContent.trim().slice(0,30)}return null"%J(sel)));await asyncio.sleep(t);return r
async def main():
    g=await boot('mage',1,'T0',20,w=844,h=390,dpr=2)
    await g.ev(E("for(const s of SLOTS){const x=greenFor('mage',s,tierOf(20));if(x)CH.eq[s]=x}CH.gold=600;khMountGrant(CH,'horse',{});CH.khSaddle='horse';CH.khMounted=1;saveGame();return 1"))
    await city(g);await snap(g,'01主城',2)
    print('底栏',await g.ev(E("return [...document.querySelectorAll('button')].filter(b=>b.offsetParent).map(b=>b.textContent.trim().slice(0,12)+'|'+(b.dataset.k||b.dataset.act||b.className).slice(0,20))")))
    await g.ev(E("khEco.get('craft').open(()=>{uiShow('')});return 1"));await snap(g,'02工坊默认',1)
    print('工坊按钮',await g.ev(E("return [...document.querySelectorAll('.khCraft button')].map(b=>(b.disabled?'×':'')+b.dataset.k+':'+b.textContent.trim().slice(0,16)).join(' | ')")))
    print('点采集',await click(g,'.khCraft [data-k=gather]'));await snap(g,'03采集页')
    print('找导师',await click(g,'.khCraft [data-k=findTutor]'));await snap(g,'04走去找导师',1)
    t=time.time();r=await wait(g,"SCREEN==='pop'&&/导师/.test(document.querySelector('#s-pop')?.textContent||'')?1:0",60);print('走到导师用了',round(time.time()-t,1),'秒',r)
    await snap(g,'05导师')
    print('按钮',await g.ev(E("return [...document.querySelectorAll('#pbtns button')].map(b=>b.textContent.trim())")))
    await g.ev(E("const b=[...document.querySelectorAll('#pbtns button')].find(b=>/^学习/.test(b.textContent.trim()));b?.click();return 1"));await snap(g,'06学会')
    await g.ev(E("const b=[...document.querySelectorAll('#pbtns button')].find(b=>/告辞/.test(b.textContent.trim()));b?.click();return 1"))
    # 再学：采矿或采药、炼金、烹饪，直接改账（同一入口，不重复走）
    await g.ev(E("khEco.tx(CH,d=>{d.gather.skills=['mine','herb'];d.gather.trades=['alchemy','forge'];d.mats={herb1:12,herb2:12,mine1:12,mine2:9,wood1:4,wood2:3,fish2:4,fish1:4};return true});return 1"))
    await g.ev(E("khEco.get('craft').open(()=>{uiShow('')},{job:'alchemy'});return 1"));await snap(g,'07炼金',1)
    print('制作',await click(g,'.khCraft [data-k=make]'));await snap(g,'08做完')
    for k in ('orders','stock','buff'):print(k,await click(g,'.khCraft [data-k=%s]'%k));await snap(g,'09'+k)
    await g.ev(E("uiShow('');PAUSED=false;khEco.get('market').open(()=>{uiShow('')});return 1"));await snap(g,'10拍卖行',4)
    print('拍卖行文字',await g.ev(E("return (document.querySelector('#s-pop.on')||document.body).innerText.replace(/\\s+/g,' ').slice(0,900)")))
    await g.ev(E("uiShow('');PAUSED=false;return 1"))
    await marsh(g,'bridge');await g.ev(E("PAUSED=false;uiShow('');return 1"));await snap(g,'11青岚泽',2)
    print('附近采集点',await g.ev(E("const p=G.player;return khEco.nodes(G).map(n=>[n.skill+n.tier,Math.round(Math.hypot(n.x-p.x,n.y-p.y))]).sort((a,b)=>a[1]-b[1]).slice(0,6)")))
    await g.ev(E("const p=G.player,n=khEco.nodes(G).filter(n=>n.skill==='herb').sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];p.x=p.px=n.x+20;p.y=p.py=n.y+20;return [n.skill,n.tier]"));await snap(g,'12站在草药边',1.5)
    await g.ev(E("HUD.ctxOn?.fn?.();return HUD.ctxOn?.s||''"));await snap(g,'13采药读条',.6);await snap(g,'14采到了',1.3)
    await g.ev(E("const m=HUD.map;const s=CSSH/LH;CV.dispatchEvent(new PointerEvent('pointerdown',{pointerId:9,pointerType:'touch',clientX:(m.x+m.w/2)*s,clientY:(m.y+m.h/2||m.y+30)*s,bubbles:true}));CV.dispatchEvent(new PointerEvent('pointerup',{pointerId:9,pointerType:'touch',clientX:(m.x+m.w/2)*s,clientY:(m.y+m.h/2||m.y+30)*s,bubbles:true}));return JSON.stringify(HUD.map).slice(0,100)"));await snap(g,'15大地图',2)
    print('地图文字',await g.ev(E("return document.body.innerText.replace(/\\s+/g,' ').slice(0,500)")))
    # 背包制品页
    await g.ev(E("uiShow('');PAUSED=false;HUD.mapBig=false;return 1"))
    print('报错',g.errors[:5]);sheet(names,'新人_拼图',3,760);await bye(g)
asyncio.run(main())
