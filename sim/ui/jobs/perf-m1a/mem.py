# 内存：python mem.py loop 圈数 [入口列表] ；python mem.py snap 场景,场景 ；python mem.py long 场景 小时
from scn import *
STAT=E("""const o={parts:FX.parts.length,texts:FX.texts.length,decals:FX.decals.length,feed:FX.feed.length,rs:RS.size,units:G?G.units.length:0,npcs:G&&G.npcs?G.npcs.length:0,ev:G?G.ev.length:0,zones:G?G.zones.length:0,proj:G&&G.proj?G.proj.length:0,byId:G&&G.byId?Object.keys(G.byId).length:0,save:JSON.stringify(SAVE).length,faults:khFaults().length,ck:CV.width+'x'+CV.height,t:G?Math.round(G.t):0,lv:CH&&CH.lv,scr:SCREEN};return o""")
TOUR=['bell','waste','pine','peach','hollow','marsh','sub','youshan','zhuolu','five_ruins','five_xiong','five_xuangong','five_liubo','five_tiangui','ks_ruins','ks_xiong','ks_xuangong','ks_liubo','ks_tiangui','raid_youdu','raid_tianqing','raid_night','arena','bg']
from ent import ENT
async def go(g,k):
    e=ENT[k]
    if k=='sub':await marsh(g,'sub',2);return True
    if k.startswith('raid_'):
        await e['prep'](g);await g.ev(e['act'])
    else:
        if k not in('bell','sun') and not await g.ev("!!(G&&khTownField(G))"):await city(g);await asyncio.sleep(.3)
        await g.ev(e['act'])
    return await wait(g,e['ok'],40,.2)
async def loop(rounds,tour):
    g=await pboot(cls='mage',gear='T3',init=MEM);print('起点',J(await mem(g)),flush=True);n=0
    for r in range(rounds):
        for k in tour:
            t=time.time();ok=await go(g,k);n+=1
            await loaded(g,6);await g.ev("khSetMode&&G?khSetMode(G.raid?1:2):0");await asyncio.sleep(1.2)
            m=await mem(g);print('MEM',J(dict(m,i=n,r=r,k=k,ok=bool(ok),sec=round(time.time()-t,1),**await g.ev(STAT))),flush=True)
            for i in range(3):      # 有弹窗就关掉
                if await g.ev("SCREEN==='pop'"):await g.ev(E("const b=document.querySelector('#pbtns .big')||document.querySelector('#pbtns button');if(b)b.click();return 1"));await asyncio.sleep(.2)
        await city(g);await asyncio.sleep(2);print('LAP',J(dict(await mem(g,True),r=r,n=n,errors=len(g.errors))),flush=True)
    print('报错',g.errors[:6]);await bye(g)
async def snap(ks):
    for k in ks:
        s=SC[k];g=await pboot(**s['char'],init=MEM,w=844,h=390,dpr=3)
        try:
            await g.ev("SAVE.set.quality=0;khApplyQuality();1");b=await mem(g)
            await s['f'](g,*s['a'],**s['kw']);await loaded(g,15);a=await mem(g)
            await tools(g)
            if k[:5] in('youdu','tianq','night') or k[:3]=='fx_' or k in('arena','bg'):await g.ev(DRIVE);await g.ev("window.__revive=1;window.__bosshp=.5;1")
            if k[:5] in('youdu','tianq','night') or k[:3]=='fx_':await pull(g)
            for i in range(60):await g.ev("__keep();__fr(15)");await asyncio.sleep(.03)
            c=await mem(g,True);print('SNAP',J(dict(k=k,cn=s['n'],home=b,enter=a,fight=c)),flush=True)
            if g.errors:print('报错',k,g.errors[:3])
        except Exception as e:print('ERR',k,repr(e)[:300],flush=True)
        await bye(g)
SKIP=E("""if(!window.__sk){window.__sk=1;const f=render,h=drawHud;let n=0;render=function(){if(window.__skip&&(++n%12))return;return f.apply(this,arguments)};drawHud=function(){if(window.__skip&&(n%12))return;return h.apply(this,arguments)}}window.__skip=1;return 1""")
async def long(k,hours):
    s=SC[k];g=await pboot(**s['char'],init=MEM);await g.ev("SAVE.set.quality=1;1")
    await s['f'](g,*s['a'],**s['kw']);await loaded(g,12);await tools(g);await g.ev(SKIP)
    if k[:5] in('youdu','tianq','night') or k[:3]=='fx_' or k in('arena','bg'):await g.ev(DRIVE);await g.ev("window.__revive=1;window.__bosshp=.5;1")
    if k[:5] in('youdu','tianq','night') or k[:3]=='fx_':await pull(g)
    await g.ev("window.__nopend=1;1");print('LONG',J(dict(await mem(g),k=k,min=0,**await g.ev(STAT))),flush=True)
    total=int(hours*36000);step=600;done=0;t0=time.time();last=0
    while done<total and time.time()-t0<1050:
        r=await g.pg.evaluate("async n=>{for(let i=0;i<n;i++){__keep();__fr(1,100);if(i%50===49)await new Promise(r=>setTimeout(r,0))}return 1}",step);done+=step
        if await g.ev("SCREEN!=='play'"):
            scr=await g.ev("SCREEN");await g.ev(E("const b=document.querySelector('#pbtns .big')||document.querySelector('#pbtns button');if(SCREEN==='pop'&&b)b.click();return 1"))
        m=done//600
        if m-last>=(15 if hours>=1 else 5):
            last=m;print('LONG',J(dict(await mem(g),k=k,min=m,real=round(time.time()-t0),**await g.ev(STAT))),flush=True)
    await g.shot('long_%s'%k,66);print('LONGEND',k,done//600,'分钟 报错',g.errors[:4],J(await mem(g,True)));await bye(g)
async def main():
    m=sys.argv[1]
    if m=='loop':await loop(int(sys.argv[2]),sys.argv[3].split(',') if len(sys.argv)>3 else TOUR)
    if m=='snap':await snap(sys.argv[2].split(','))
    if m=='long':await long(sys.argv[2],float(sys.argv[3]))
asyncio.run(main())
