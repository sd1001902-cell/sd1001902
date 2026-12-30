# 流程四：真主城走集合石进本、周日 23:58 进本打过零点、退出再进、开着集合石过零点
from rh import *
INIT="(()=>{const D=Date;window.__off=0;function F(...a){return a.length?new D(...a):new D(D.now()+window.__off)};F.prototype=D.prototype;F.now=()=>D.now()+window.__off;F.UTC=D.UTC;F.parse=D.parse;window.Date=F})()"
DG,HERO=sys.argv[1],sys.argv[2]=='1';hh='true' if HERO else 'false'
async def meet(g):return await g.ev("document.querySelector('#s-meet')?.innerText.replace(/\\s+/g,' ').slice(0,60)||''")
async def rec(g):return await g.ev("[new Date().toString().slice(0,24),CH.raid&&[CH.raid.wk,CH.raid.done],CH.khHeroWeek&&[CH.khHeroWeek.wk,CH.khHeroWeek.done],raidWeek(CH,%s).done.length]"%hh)
async def town(g):
    await g.ev(E("enterCity();return 1"))
    for i in range(60):
        await fr(g,6);await asyncio.sleep(.12)
        if await g.ev("SCREEN==='play'&&!!G&&khTownField(G)?1:0"):return True
        if (await g.ev('SCREEN'))=='city':await g.ev(E("uiShow('');return 1"))
    return await g.ev("[SCREEN,!!G,G&&G.kind]")
async def stone(g):
    await fr(g,20);r=await g.ev("(()=>{const L=[...document.querySelectorAll('button,[role=button],.btn')].filter(b=>b.offsetParent&&/集合石/.test(b.innerText||b.getAttribute('aria-label')||b.title||''));if(L[0]){L[0].click();return [L.length,(L[0].innerText||L[0].title||'').slice(0,20)]}return 0})()")
    if not r:r=await g.ev("(()=>{try{Capital.service('stone');return 'service'}catch(e){return String(e)}})()")
    await asyncio.sleep(.5);return r
async def go(g):
    for a,v in (('kind','raid'),):
        await g.ev("(()=>{const b=document.querySelector('#s-meet [data-ms-act=\"kind\"][data-v=\"raid\"]')||[...document.querySelectorAll('#s-meet [data-ms-act=\"kind\"]')].find(b=>/团本/.test(b.innerText));if(b)b.click();return !!b})()")
    await asyncio.sleep(.2)
    await g.ev("(()=>{const h=(a,v)=>{const b=[...document.querySelectorAll('#s-meet [data-ms-act=\"'+a+'\"]')].find(b=>b.dataset.v===v&&!b.disabled);if(b)b.click();return !!b};h('modal','dg');h('target','%s');return h('difficulty','%s')})()"%(DG,'heroic' if HERO else 'normal'))
    await asyncio.sleep(.2);t=await meet(g)
    for k in range(5):
        r=await g.ev(MEETGO)
        if isinstance(r,list) and r[1]==0:break
    await g.shot('w_meet');ok=await g.ev(E("return __hit('go')"))
    r=None
    for i in range(60):
        await fr(g,4);await asyncio.sleep(.2)
        if await g.ev("!!G&&G.dgId==='%s'&&G.party.length>5?1:0"%DG):r=1;break
    return [t,ok,r,await g.ev('SCREEN')]
async def killb(g,b):
    r=await g.ev("__boss('%s')"%b);await g.ev("__adv(20)")
    for i in range(40):
        await g.ev("(()=>{const o=G.bossU.find(u=>u.mob==='%s');const l=[o,...(o.m7c?m7Council(G,o):[])];for(const u of l)if(u&&u.alive){u.hp=1;kill(G,u,G.player)}return 1})()"%b);await g.ev("__adv(10)")
        if not await g.ev("G&&G.bossU.find(u=>u.mob==='%s').alive"%b):break
    for i in range(30):
        await g.ev("__adv(30)");await fr(g,1);await asyncio.sleep(.05)
        if (await g.ev('SCREEN'))!='play':break
    for i in range(24):
        if (await g.ev('SCREEN'))!='pop':break
        t=(await popx(g))[2];c=next((x for x in t if any(k in x for k in ('收','下一','放弃用不上','放弃','贪婪','需求','继续','好','确定','关闭'))),t[-1] if t else None)
        if not c:break
        await g.ev("(()=>{const b=[...document.querySelectorAll('#s-pop button')].find(b=>b.offsetParent&&!b.disabled&&b.innerText.includes(%s));if(b)b.click();return !!b})()"%json.dumps(c[:5],ensure_ascii=False));await asyncio.sleep(.35);await fr(g,3)
    return r
async def main():
    g=await boot(cls='mage',tree=2,gear=GEAR[DG],init=INIT)
    try:
        await g.ev(E("CH.qd.q11=1;window.__off=new Date(2027,0,3,23,58,10).getTime()-Date.now();return 1"));say('时钟',await rec(g))
        await g.ev(E("enterCity();uiShow('');return 1"));await wait(g,"SCREEN==='play'&&!!G&&khTownField(G)?1:0",25);await asyncio.sleep(1);await g.shot('w_town');say('主城',await g.ev("[SCREEN,!!G,G&&G.kind,G&&G.pine&&G.pine.zone]"))
        r=await g.ev("(()=>{const L=[...document.querySelectorAll('button,[role=button]')].filter(b=>b.offsetParent&&/集合石/.test((b.innerText||'')+(b.getAttribute('aria-label')||'')+(b.title||'')));if(L[0]){L[0].click();return [L.length,(L[0].innerText||L[0].title||'').slice(0,20)]}return 0})()")
        await asyncio.sleep(.8);say('主城点集合石',r,await g.ev('[SCREEN,!!G]'),await meet(g));await g.shot('w_stone')
        if (await g.ev('SCREEN'))!='meet':
            say('改走服务',await g.ev("(()=>{try{Capital.service('stone');return 1}catch(e){return String(e)}})()"));await asyncio.sleep(.8);say(await g.ev('[SCREEN,!!G]'),await meet(g))
        await g.ev(CLOCK);await g.ev(TB);say('进本',await go(g),await rec(g))
        order=await g.ev("raidBosses('%s')"%DG)
        say('零点前打第一个',order[0],await killb(g,order[0]),await rec(g))
        await g.ev("window.__off+=150000,1");say('过了零点',await rec(g))
        say('零点后打第二个',order[1],await killb(g,order[1]),await rec(g))
        # 零点后团灭重整
        say('开第三个',await g.ev("__boss('%s')"%order[2]));await g.ev("__adv(200)");await g.ev("(()=>{window.__bot=0;for(const u of G.party)if(u.alive)kill(G,u,G.boss);return 1})()");await g.ev("__adv(90)");await asyncio.sleep(.5);await fr(g,10);say('零点后团灭',(await popx(g))[1][:120],await rec(g))
        await g.ev("(()=>{const b=[...document.querySelectorAll('#s-pop button')].find(b=>b.offsetParent&&b.innerText.includes('站起来'));if(b)b.click();return !!b})()");await fr(g,4);say('重整后',await g.ev("[G&&G.state,G&&G.region.n,G&&G.bossU.map(b=>[b.mob,b.alive?1:0])]"))
        await g.ev("window.__bot=1,1")
        say('回城',await town(g),await rec(g))
        await g.ev("(()=>{try{Capital.service('stone');return 1}catch(e){return String(e)}})()");await asyncio.sleep(.8);say('新一周再开集合石',await meet(g));say('再进',await go(g),await g.ev("[G&&G.region.n,G&&G.bossU.filter(b=>b.alive).length]"),await rec(g))
        # 开着集合石过零点（第二个周日）
        say('打一个',await killb(g,order[0]),await rec(g));say('回城',await town(g))
        await g.ev("window.__off+=new Date(2027,0,10,23,59,50).getTime()-Date.now(),1");await g.ev("(()=>{try{Capital.service('stone');return 1}catch(e){return String(e)}})()");await asyncio.sleep(.8);say('第二个周日 23:59:50 开集合石',await meet(g),await rec(g))
        await g.ev("window.__off+=30000,1");say('零点后直接点出发',await go(g),await g.ev("[G&&G.region.n,G&&G.bossU.filter(b=>b.alive).length]"),await rec(g))
        say('报错',g.errors[:6],await g.ev("khFaults().map(r=>[r.where,r.n,r.boss,r.text.slice(0,200)])"))
    finally:await bye(g)
asyncio.run(main())
