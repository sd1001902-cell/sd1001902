# 教学、视角、暂停、倒下、模式切换、提示条、统计、状态说明这些零碎。参数：宽 高 要测的块…
import sys
from fk import *
W,H=int(sys.argv[1]),int(sys.argv[2]);WHAT=sys.argv[3:]
async def tx(g,lab):
    T=await g.ev('__texts()')
    if not isinstance(T,list):P('   取字出错',T);return
    ov,off,small=textcheck(T,W,H);P('   〔%s〕字 %d 段，压字 %d：%s｜出屏 %s｜小字 %s'%(lab,len(T),len(ov),[f'{a}×{b}@{x},{y} {p}%' for a,b,x,y,p,n in ov if not n][:8],off[:5],[f'{a[:8]}({b})' for a,b in small][:10]))
async def main():
    g=await boot('mage',0,'T3',w=W,h=H)
    try:
        await kit(g,False)
        if 'tut' in WHAT:
            for k,s in (('field','waste'),('dg','five'),('raid','raid'),('night','night')):
                await go(g,s);await g.ev(E("PAUSED=true;showTut('%s',()=>{uiShow('');PAUSED=false});return SCREEN"%k));await asyncio.sleep(.5)
                n=await g.ev("document.querySelectorAll('#s-pop button,#s-tut button,.tut button').length");await g.shot('tut_%s_%d'%(k,W))
                P('教学',k,await g.ev("(()=>{const s=document.querySelector('#s-'+SCREEN);const b=[...s.querySelectorAll('button')].map(b=>{const r=b.getBoundingClientRect();return [b.textContent.trim().slice(0,14),Math.round(r.width),Math.round(r.height)]});return [SCREEN,b,s.innerText.length]})()"))
                for i in range(6):
                    r=await g.ev(E("const s=document.querySelector('#s-'+SCREEN),L=[...s.querySelectorAll('[data-i],.tc,.tcell,.tutc')];if(!L[%d])return 0;L[%d].click();return L.length"%(i,i)))
                    if not r or isinstance(r,dict):break
                    await asyncio.sleep(.15)
                    if i in(1,5):await g.shot('tut_%s_%d_%d'%(k,i,W))
                await g.ev(E("uiShow('');PAUSED=false;return 1"))
        if 'view' in WHAT:
            for s in ('waste','ks','raid','night'):
                await go(g,s)
                if s in('raid','night'):await g.ev(E("G.khBasic=true;const e=G.units.filter(u=>u.team===1&&u.alive&&u.kind!=='boss').sort((a,b)=>dist(a,G.player)-dist(b,G.player))[0];if(e){G.party.forEach((u,i)=>{u.x=u.px=e.x-170+(i%3)*24;u.y=u.py=e.y+60+(i/3|0)*22});engage(G,e,G.player)}return 1"));await asyncio.sleep(1)
                for k in ('standard','close','wide'):
                    await g.ev("khSampleSet('%s')"%k);await asyncio.sleep(1.6);await g.shot('view_%s_%s_%d'%(s,k,W));P('视角',s,k,'缩放',await g.ev('+VIEW.z.toFixed(3)'),'自己身高',await g.ev('Math.round(76*VIEW.z*CSSH/LH)'),'像素')
                await g.ev("khSampleSet('standard')")
        if 'pause' in WHAT:
            await go(g,'five');await g.ev(E("setAuto(true);return 1"));await asyncio.sleep(2)
            hide="Object.defineProperty(document,'hidden',{value:%s,configurable:true});document.dispatchEvent(new Event('visibilitychange'));1"
            await g.ev(hide%'true');await asyncio.sleep(1);t0=await g.ev('G.t');await g.ev(hide%'false');await asyncio.sleep(.5);P('切后台回来：页面',await g.ev('SCREEN'),'战斗时间停住',await g.ev('G.t')==t0,await g.ev("document.querySelector('#ptitle').textContent+' / '+document.querySelector('#pbody').innerText"));await g.shot('pause_%d'%W)
            await g.ev("document.querySelector('#pbtns button').click();1");await asyncio.sleep(1.2);await g.shot('pause_count_%d'%W);P('  倒数中',await g.ev("document.querySelector('#khCountdown').textContent"));await asyncio.sleep(2.6);P('  之后',await g.ev('[SCREEN,PAUSED,khMode(G)]'))
            await g.ev(E("openMenu('set');return 1"));await asyncio.sleep(.5);await g.shot('set_%d'%W);P('  设置页',await g.ev("document.querySelector('#mbody').innerText.replace(/\\n+/g,' | ')"))
            await g.ev('closeMenu();1');await go(g,'city');await g.ev(hide%'true');await asyncio.sleep(.6);await g.ev(hide%'false');await asyncio.sleep(1.2);P('主城切后台回来：',await g.ev('[SCREEN,PAUSED]'));await g.shot('pause_city_%d'%W)
        if 'die' in WHAT:
            for s in ('waste','five','raid'):
                await go(g,s);await g.ev('window.__rec.length=0;1')
                await g.ev(E("const P=G.player;const e=G.units.find(u=>u.team===1&&u.alive);if(e)engage(G,e,P);kill(G,P,e||P);return 1"));await asyncio.sleep(1.2);await g.shot('die_%s_%d'%(s,W));await tx(g,'倒下 '+s);r=await recs(g,False);P('倒下',s,[e[1:3] for e in r if e[1] in('toast','banner','feed')][:6]);await asyncio.sleep(5);await g.shot('die2_%s_%d'%(s,W));P('  6 秒后',await g.ev("[SCREEN,G.state,G.player.alive,Math.round(G.player.hp/G.player.hpMax*100)]"),[e[1:3] for e in await recs(g) if e[1] in('toast','banner')][-4:])
        if 'mode' in WHAT:
            for s in ('waste','five','raid','arena','bg'):
                await go(g,s);o=[]
                for i in range(4):
                    await g.ev("FX.toast=null;const [x,y]=[HUD.basic.x+HUD.basic.w/2,HUD.basic.y+HUD.basic.h/2];__pt('down',3,x,y);__pt('up',3,x,y);1") if False else await g.ev(E("FX.toast=null;const x=HUD.basic.x+HUD.basic.w/2,y=HUD.basic.y+HUD.basic.h/2;__pt('down',3,x,y);__pt('up',3,x,y);return 1"));await asyncio.sleep(.25);o.append(await g.ev('[KH_MODES[khMode(G)],FX.toast&&FX.toast.s]'))
                P('模式键',s,o);await g.shot('mode_%s_%d'%(s,W));await tx(g,'模式 '+s)
        if 'stat' in WHAT:
            await go(g,'ks');await g.ev(E("setAuto(true);for(let i=0;i<900&&live();i++){tickG(G);G.ev.length=0}return 1"));await asyncio.sleep(.6)
            await g.ev(E("const b=HUD.meterToggle;__pt('down',3,b.x+20,b.y+10);__pt('up',3,b.x+20,b.y+10);return 1"));await asyncio.sleep(.4);await g.shot('stat_%d'%W);await tx(g,'统计开着')
            L=await g.ev("HUD.stHit.map(h=>[h.e.n,h.x,h.y,h.r,h.mode])");P('状态图标',L)
            for i,h in enumerate((L or [])[:7]):
                await g.ev(E("__pt('down',3,%f,%f);__pt('up',3,%f,%f);return 1"%(h[1],h[2],h[1],h[2])));await asyncio.sleep(.3)
                if i in(0,3,6):await g.shot('tip_%d_%d'%(i,W));await tx(g,'状态卡 '+str(h[0]))
        P('存下的报错',await g.ev(FAULT),g.errors[:4])
    finally:await bye(g)
asyncio.run(main())
