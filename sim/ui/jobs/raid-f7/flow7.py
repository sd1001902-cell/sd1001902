# 流程七：缺人不能出发、准入门槛、真手指点「开怪」、跑远脱战回血、推进策略菜单、切后台、背包满掉落、倒下以后的指挥键
from rh import *
DG,HERO,CLS_,TI=sys.argv[1],sys.argv[2]=='1',sys.argv[3],int(sys.argv[4]);hh='true' if HERO else 'false'
async def meet(g):return await g.ev("(()=>{const e=document.querySelector('#s-meet');const b=[...document.querySelectorAll('#s-meet [data-ms-act=\"go\"]')][0];return [e.innerText.replace(/\\s+/g,' ').slice(0,90),e.innerText.replace(/\\s+/g,' ').slice(-150),b&&b.disabled]})()")
async def press(g,t):return await g.ev("(()=>{const b=[...document.querySelectorAll('#s-pop button')].find(b=>b.offsetParent&&!b.disabled&&b.innerText.includes('%s'));if(b)b.click();return !!b})()"%t)
async def main():
    g=await boot(cls=CLS_,tree=TI,gear=GEAR[DG])
    try:
        # 1 没满级装备的号看门槛
        await g.ev(E("window.__eq=JSON.stringify(CH.eq);return 1"))
        for d in ('youdu','tianqing','night'):
            say('门槛',d,await g.ev("[dgWhy('%s',false),dgWhy('%s',true),DUNGEON['%s'].need||null]"%(d,d,d)))
        # 2 队伍没满
        await g.ev(E("enterCity();uiShow('');return 1"));await asyncio.sleep(1)
        await g.ev(E("G=null;CH.qd.q11=1;MEET.open('%s',()=>enterCity(),null,%s,'');return 1"%(DG,hh)));await asyncio.sleep(.4)
        say('空队',await meet(g));await g.shot('f7_empty')
        for k in range(5):
            r=await g.ev(MEETGO)
            if isinstance(r,list) and r[1]==0:break
        say('满队',await meet(g))
        say('踢一个坦克',await g.ev("(()=>{const r=[...document.querySelectorAll('#s-meet button')].filter(b=>b.innerText.includes('移出队伍'));if(r[0])r[0].click();return r.length})()"));await asyncio.sleep(.2);say('少一人',await meet(g));await g.shot('f7_nine')
        for k in range(5):
            r=await g.ev(MEETGO)
            if isinstance(r,list) and r[1]==0:break
        await g.ev(E("return __hit('go')"));say('进本',await wait(g,"SCREEN==='play'&&!!G&&G.dgId==='%s'&&G.party.length"%DG,25));await prep(g);await fr(g,5)
        # 3 推进策略菜单
        say('策略',await g.ev("(()=>{if(G.landProgress)khMarchMenu();else ntCourtPaceMenu();return [SCREEN,document.querySelector('#s-pop')?.innerText.replace(/\\s+/g,' ').slice(0,520)]})()"));await asyncio.sleep(.3);await fr(g,2);await g.shot('f7_march')
        say('选激进',await press(g,'激进'));await asyncio.sleep(.2);say(await g.ev("[SCREEN,G.landPace||G.courtPace,CH.khMarch||CH.ntCourtPace]"));await g.ev(E("uiShow('');return 1"));await fr(g,2)
        # 4 真手指点「开怪」：把全队送到首领门口，清掉小怪
        b0=await g.ev("raidBosses('%s')[0]"%DG)
        await g.ev("(()=>{const b=G.bossU.find(u=>u.mob==='%s');for(const u of G.units)if(u.team===1&&u.kind!=='boss')u.alive=false;G.party.forEach((u,i)=>{u.x=u.px=b.x+(i%%5-2)*40;u.y=u.py=b.y+290+Math.floor(i/5)*40});G.region=G.map.regions.find(r=>r.id===b.arena.reg)||G.region;CAM.x=G.player.x;CAM.y=G.player.y;return 1})()"%b0);await fr(g,30);await g.shot('f7_pull')
        k=await g.ev("(()=>{const o={};for(const k of Object.keys(HUD)){const v=HUD[k];if(v&&typeof v==='object'&&'x' in v&&/pull|open|fight/i.test(k))o[k]=v}return o})()");say('开怪键',k,await g.ev("[G.khPull||null,typeof raidPullTarget==='function'&&raidPullTarget(G)?.mob]"))
        for q in (k or {}).values():
            await g.ev("(()=>{__pt('down',5,%f,%f);__fr(3);__pt('up',5,%f,%f);__fr(3);return 1})()"%(q['x']+(q.get('w',0)/2),q['y']+(q.get('h',0)/2),q['x']+(q.get('w',0)/2),q['y']+(q.get('h',0)/2)))
        await fr(g,40);await g.shot('f7_pulled');say('点完',await g.ev("(()=>{const b=G.bossU.find(u=>u.mob==='%s');return [b.combat,G.t,(G.khNotice||{}).s]})()"%b0))
        if not await g.ev("G.bossU.find(u=>u.mob==='%s').combat"%b0):say('改用内部开怪',await g.ev("__boss('%s')"%b0))
        # 5 切后台再回来
        await g.ev("__adv(240)");t0=await g.ev('G.t')
        await g.ev("(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>'hidden'});document.dispatchEvent(new Event('visibilitychange'));return 1})()");await fr(g,20);await asyncio.sleep(.3)
        await g.ev("(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>'visible'});document.dispatchEvent(new Event('visibilitychange'));return 1})()");await fr(g,5);await asyncio.sleep(.3);say('切回来',t0,await g.ev("[SCREEN,PAUSED,G.t,document.querySelector('#s-pop')?.innerText.replace(/\\s+/g,' ').slice(0,80)]"));await g.shot('f7_pause')
        await press(g,'继续');await asyncio.sleep(3.6);await fr(g,5);say('倒数后',await g.ev("[SCREEN,PAUSED,G.t]"))
        # 6 我倒下以后
        await g.ev("(()=>{kill(G,G.player,G.boss);return 1})()");await g.ev("__adv(60)");await fr(g,4);await g.shot('f7_dead');say('我倒下',await g.ev("[SCREEN,G.state,G.player.alive,khOrderReady(G)]"))
        # 7 全队跑远：首领归位回血
        await g.ev("(()=>{const b=G.bossU.find(u=>u.mob==='%s');window.__bot=0;b.hp=b.hpMax*.6;G.party.forEach((u,i)=>{if(!u.alive)return;u.x=u.px=b.arena.x+(b.arena.r||400)+900;u.y=u.py=b.arena.y});return 1})()"%b0);await g.ev("__adv(360)");say('跑远以后',await g.ev("(()=>{const b=G.bossU.find(u=>u.mob==='%s');return [SCREEN,G.state,b.combat,b.reset||0,+(b.hp/b.hpMax).toFixed(2),G.party.filter(u=>u.alive).length]})()"%b0));await fr(g,2);await g.shot('f7_far')
        say('报错',g.errors[:6],await g.ev("khFaults().map(r=>[r.where,r.n,r.boss,r.text.slice(0,200)])"))
    finally:await bye(g)
asyncio.run(main())
