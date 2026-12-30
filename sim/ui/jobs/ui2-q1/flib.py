# flow 系列共用
from lib2 import *
P=print
CLOCK=r"""(()=>{if(window.__ck)return 1;window.__ck=1;const raf=window.requestAnimationFrame.bind(window),pn=performance.now.bind(performance);let q=[];window.requestAnimationFrame=f=>{if(window.__ck===2)return raf(f);q.push(f);return q.length};window.__vt=pn()+300;performance.now=()=>window.__ck===2?pn():window.__vt;
window.__fr=(n=1,ms=1000/60)=>{for(let i=0;i<n;i++){window.__vt+=ms;const L=q;q=[];for(const f of L){try{f(window.__vt)}catch(e){console.error(String(e))}}}return 1};window.__clkOff=()=>{window.__ck=2;const L=q;q=[];for(const f of L)raf(f);LAST=pn();return 1};return 1})()"""
async def btn_list(g,sel='#s-pop.on #pbtns button'):
    return await g.pg.evaluate("s=>[...document.querySelectorAll(s)].filter(e=>e.offsetParent).map(e=>e.innerText.trim()+(e.disabled?'(灰)':''))",sel)
async def mapbox(g):return await g.ev("[HUD.map.x+HUD.map.w/2,HUD.map.y+HUD.map.h/2,Math.round(HUD.map.w),Math.round(HUD.map.h)]")
async def meter(g,pre):
    b=await g.ev("HUD.meterToggle&&[HUD.meterToggle.x+HUD.meterToggle.w/2,HUD.meterToggle.y+HUD.meterToggle.h/2,HUD.meterToggle.w,HUD.meterToggle.h]");P('统计按钮',b)
    if not b:return
    await ltap(g,b[0],b[1]);await asyncio.sleep(.3);P('开了',await g.ev("[MET.open,HUD.meterBox&&[HUD.meterBox.x,HUD.meterBox.y,HUD.meterBox.w,HUD.meterBox.h,HUD.meterBox.count,HUD.meterBox.rh].map(v=>+v.toFixed(0)),MET.hits.map(h=>[h.k,h.value,Math.round(h.w),Math.round(h.h)])]"))
    for i in range(4):
        h=await g.ev("(()=>{const h=MET.hits.find(h=>h.k==='tab'&&h.value===%d);return h&&[h.x+h.w/2,h.y+h.h/2]})()"%i)
        if h:await ltap(g,h[0],h[1]);await snap(g,pre+'m%d'%i,'统计 '+['本场','全程','治疗','失误'][i])
        if i in(1,2,3):
            d=await g.ev("(()=>{const h=MET.hits.filter(h=>h.k==='detail')[1];return h&&[h.x+h.w/2,h.y+h.h/2]})()")
            if d:await ltap(g,d[0],d[1]);await snap(g,pre+'m%dd'%i,'单人明细');q=await g.ev("(()=>{const h=MET.hits.find(h=>h.k==='back');return h&&[h.x+h.w/2,h.y+h.h/2]})()");await ltap(g,*q)
    for k in('fight','page','reset','close'):
        q=await g.ev("(()=>{const h=MET.hits.find(h=>h.k==='%s');return h&&[h.x+h.w/2,h.y+h.h/2,Math.round(h.w),Math.round(h.h)]})()"%k)
        if q:
            b0=await g.ev("[MET.open,MET.selected,MET.page,!!MET.segment]");await ltap(g,q[0],q[1]);P('统计里点',k,q,b0,'→',await g.ev("[MET.open,MET.selected,MET.page,!!MET.segment]"))
        else:P('统计里没有',k)
async def bigmap(g,pre,guides=99):
    m=await mapbox(g);await ltap(g,m[0],m[1],.6);P('大地图',await g.ev("[HUD.mapBig,SCREEN]"),m);await snap(g,pre+'map','全图')
    # 首领攻略：点大图上的首领名
    tags=await g.ev("(()=>{const o=[];const s=DUNGEON[G.dgId].stages.filter(s=>s.boss).map(s=>s.boss);return s})()");P('首领',tags)
    ok=await g.ev("khMapGuideOpen(G,'%s')"%tags[0]);await asyncio.sleep(.4)
    if ok is not True:P('攻略打不开',ok);return
    n=min(guides,len(tags))
    for i in range(n):
        for t in range(3):
            await tapsel(g,'#s-guide [data-tab]',t,.25);await snap(g,pre+'g%d%d'%(i,t),'攻略 %s %s'%(tags[i],['打法','技能','掉落'][t]))
        await tapsel(g,'#s-guide [data-turn="1"]',0,.4)
    await tapsel(g,'#s-guide [data-back]');P('返回后',await g.ev("[SCREEN,HUD.mapBig]"));m=await g.ev("[LW-SAFE.r-6,LH-6]");await ltap(g,*m);P('点空白收图',await g.ev("[SCREEN,HUD.mapBig]"))
async def loot(g,pre,maxn=9):
    """掷点页：手动逐件点。返回见过的按钮"""
    seen=[]
    for i in range(maxn):
        s=await g.ev("SCREEN");
        if s!='pop':break
        t=await pop(g);bs=await btn_list(g);seen.append(bs);P('掷点页',i,bs,'|',(t or '')[:260])
        if i<6:await snap(g,pre+'l%d'%i,'掷点 %d'%i)
        for want in('需求','贪婪','放弃用不上的','收下','稍后领取','下一件','分配结果','坐骑掷点','继续'):
            r=await g.pg.evaluate("t=>{const e=[...document.querySelectorAll('#s-pop.on #pbtns button')].find(e=>e.offsetParent&&!e.disabled&&e.innerText.includes(t));if(!e)return null;const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}",want)
            if r:
                await g.tap(*r);await asyncio.sleep(.5);break
        else:break
        if want=='继续':break
    return seen
async def pullboss(g,m):
    for k in range(6):
        await g.ev(E("const b=__T.B('%s'),a=b.arena;for(const e of G.units.slice())if(e.team===1&&e.kind!=='boss'&&e.alive)kill(G,e,G.player);G.ev.length=0;__T.quiet();if(%d%%2===0)__T.party(a.x-Math.min(200,a.r*.5),a.y+60);G.calm=9;G.input.pull=1;G.input.ntPullId=b.id;return 1"%(m,k)));await g.ev("__T.ff(5,{god:1})")
        if await g.ev("!!(G.boss&&G.boss.combat)"):break
    P('接首领',m,await g.ev("[!!(G.boss&&G.boss.combat),G.boss&&G.boss.mob]"))
