from kh import *
# 秘境真浏览器第二批。python3 u2.py 场景 [参数…]
S=sys.argv[1];ARG=sys.argv[2:]
def P(*a):print(J(list(a)),flush=True)
SET="const w=weekKey(Date.now());CH.keystone={dg:'%s',lv:%d,wk:w};CH.qd.q11=1;saveGame();"
async def click(g,sel,n=0,w=.45,no=''):
    r=await g.pg.evaluate("([s,n,no])=>{const a=[...document.querySelectorAll(s)].filter(e=>e.offsetWidth&&!e.disabled&&!(no&&e.innerText.includes(no)));const e=a[n];if(!e)return null;const b=e.getBoundingClientRect();return [Math.round(b.x+b.width/2),Math.round(b.y+b.height/2),e.innerText.slice(0,40),a.length,Math.round(b.width),Math.round(b.height)]}",[sel,n,no])
    if r:await g.tap(r[0],r[1]);await asyncio.sleep(w)
    return r
async def btn(g,txt,w=.6):
    r=await g.pg.evaluate("t=>{const a=[...document.querySelectorAll('#pbtns button,.ms-frame button')].filter(e=>e.offsetWidth&&!e.disabled&&e.innerText.includes(t));const e=a[0];if(!e)return null;const b=e.getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2,e.innerText.slice(0,40)]}",txt)
    if r:await g.tap(r[0],r[1]);await asyncio.sleep(w)
    return r
FREE="document.querySelectorAll('.ms-free').length"
async def pick(g):      # 逐个空位：点空位 → 旅人 → 第一个没收过的 → 收进队伍
    n=0
    for k in range(8):
        r=await click(g,'.ms-free',0)
        if not r:break
        await click(g,'[data-ms-act=kstab][data-v=visitors]',0,.35);f0=await g.ev(FREE)
        for t in range(6):
            a=await click(g,'.ms-recruit [data-ms-act=kssel]',0,.35,'已收')
            if a:break
            await click(g,'[data-ms-act=ksrefresh]',0,.35)
        await click(g,'[data-ms-act=kspick]',0,.35);n+=1
        if await g.ev(FREE)==f0:P('没收进去',a,await g.ev("document.querySelector('.ms-foot')?.innerText"))
    return [n,await g.ev(FREE)]
TICK="for(let i=0;i<%d&&G&&G.state==='play';i++){tickG(G);twContext(G);metaEvents();G.ev.length=0;if(%s)return ['到',Math.round(ksTime(G)),G.ks.sup/100,G.ks.deaths,G.stage.n]}return [G.state,Math.round(ksTime(G)),G.ks.sup/100,G.ks.deaths,G.stage.n]"
async def till(g,secs,cond='false'):      # 快进到条件成立（无画面推帧）；之后画面照常走
    v=None
    for k in range(int(secs/8)+1):
        v=await g.ev(E(TICK%(240,cond)))
        if not isinstance(v,list) or v[0]!='play':break
    return v
TXT="document.querySelector('#s-pop.on')?document.querySelector('#s-pop').innerText.replace(/\\s+/g,' ').slice(0,900):SCREEN"
FA="khFaults().map(r=>[r.where,r.n,r.at,r.boss,r.text.slice(0,300)])"
async def enter(g,dg,lv,aff,gear=None):
    await g.ev(E("G=null;uiShow('');ksLaunch('%s',%d,{aff:%s,own:true,pre:true},null);return 1"%(dg,lv,J(aff))));await wait(g,"SCREEN==='play'&&!!G&&!!G.player&&G.units.length>1&&!khAtlas(G)?.loading?1:0",50)
    await g.ev(E("localStorage.setItem('kh_party05_ksguide','1');setAuto(true);return 1"))
async def main():
    if S=='run':
        dg,lv=ARG[0],int(ARG[1]);g=await boot('mage',0,ARG[2] if len(ARG)>2 else 'T3')
        try:
            await g.ev(E(SET%(dg,lv)+"G=null;enterCity();return 1"));await wait(g,"SCREEN==='play'&&!!G&&khTownField(G)",20);await asyncio.sleep(.8)
            r=await g.pg.evaluate("()=>{const a=[...document.querySelectorAll('button,.cb,[role=button]')].filter(e=>e.offsetWidth&&/集合石/.test(e.innerText))[0];if(!a)return null;const b=a.getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2,a.innerText]}")
            if r:await g.tap(r[0],r[1]);await asyncio.sleep(1.2)
            P('秘境页签',await click(g,'[data-ms-act=kind][data-v=ks]',0,1));P('挑人',await pick(g));await g.shot('r_%s_full'%dg);r=await click(g,'[data-ms-act=ksgo]',0,2.5);P('开始',r)
            await wait(g,"!!G&&!!G.ks&&!khAtlas(G)?.loading?1:0",50);P('进本',await g.ev("[G.ks.dg,G.ks.lv,G.ks.go,CH.keystone,khMode(G),PAUSED,localStorage.getItem(KS_RUN)]"));await asyncio.sleep(.8);await g.shot('r_%s_0'%dg);P('进本弹窗',await g.ev(TXT))
            await asyncio.sleep(4);P('站 4 秒，表走没走',await g.ev("[ksTime(G),G.ks.go]"))
            await g.ev(E("HUD.mapBig=true;return 1"));await asyncio.sleep(.8);await g.shot('r_%s_map'%dg);await g.ev(E("HUD.mapBig=false;khAtlasGuide();return 1"));await asyncio.sleep(.6);P('说明',await g.ev(TXT));await g.shot('r_%s_guide'%dg);r=await btn(g,'继续');r=r or await btn(g,'知道');P('关说明',r,await g.ev("[SCREEN,PAUSED]"))
            await g.ev(E("if(SCREEN==='pop')uiShow('');PAUSED=false;setAuto(true);return 1"));P('半程',await till(g,140,'G.ks.sup>=3000&&G.pull'));await asyncio.sleep(1.5);await g.shot('r_%s_mid'%dg)
            for z,nm in ((1,'b1'),(2,'b2'),(3,'b3')):
                P('第%d王'%z,await till(g,800,"G.boss&&G.boss.combat&&G.boss.hp<G.boss.hpMax*.7&&G.tw.beaten.filter((b,i)=>b&&Object.values(G.tw.bossGroups).includes(i)).length===%d"%(z-1)),await g.ev("G.boss&&G.boss.name"));await asyncio.sleep(1.4);await g.shot('r_%s_%s'%(dg,nm))
            v=await till(g,1500);
            for k in range(8):
                if await g.ev("G.state")!='wipe':break
                P('团灭',await g.ev("G.stage.n"));await g.ev(E("if(SCREEN==='pop')uiShow('');PAUSED=false;khRegroup();G.auto=true;G.manual=false;return 1"));v=await till(g,1500)
            P('打完',v,await g.ev("[G.state,G.ks.res]"));await wait(g,"SCREEN==='pop'?1:0",14);await asyncio.sleep(.8);P('结算',await g.ev(TXT));await g.shot('r_%s_end'%dg);P('镇石',await g.ev("[CH.keystone,CH.ksBest,CH.ksWeekBest,CH.khShards,CH.bag.slice(-1),localStorage.getItem(KS_RUN),G.ks.saved]"))
            await g.ev(E("const d=document.querySelector('.ks-report');if(d)d.open=true;d?.scrollIntoView();return 1"));await asyncio.sleep(.4);await g.shot('r_%s_report'%dg);P('复盘',await g.ev("document.querySelector('.ks-report')?.innerText.replace(/\\s+/g,' ')"))
            P('下一把',await btn(g,'下一把',3.5));P('第二把',await g.ev("[SCREEN,!!G&&G.ks&&[G.ks.dg,G.ks.lv],CH.keystone,G?.party.map(u=>u.name)]"));await g.shot('r_%s_next'%dg);P('err',g.errors[:5],await g.ev(FA))
        finally:await bye(g)
    if S=='find':      # 上别人的车
        W,H=int(ARG[0]),int(ARG[1]);g=await boot(ARG[2] if len(ARG)>2 else 'mage',int(ARG[3]) if len(ARG)>3 else 0,'T3',w=W,h=H)
        try:
            await g.ev(E(SET%('xiong',8)+"CH.ksBest={};for(const d of KS_DG)CH.ksBest[d]={lv:10,time:600,inTime:true,limit:720};CH.ksScore=ksScore(CH);saveGame();G=null;ksPanel();return 1"));await asyncio.sleep(1.2);await click(g,'[data-ms-act=kstab][data-v=find]')
            n=await g.ev("document.querySelectorAll('.ms-recruit [data-ms-act=kssel]').length");P('几辆车',n)
            for i in range(n or 0):
                await click(g,'.ms-recruit [data-ms-act=kssel]',i);P('面板',await g.ev("(()=>{const e=document.querySelector('.ms-ksinfo'),b=document.querySelector('[data-ms-act=ksapply],[data-ms-act=ksnone]');const r=b?.getBoundingClientRect(),p=e.getBoundingClientRect();return {ih:innerHeight,box:[Math.round(p.top),Math.round(p.bottom)],内容高:e.scrollHeight,框高:e.clientHeight,按钮:b?[b.innerText,Math.round(r.top),Math.round(r.bottom)]:null,看得见:r?r.bottom<=p.bottom+1:null}})()"))
                if i==0:await g.shot('f_%d_a'%W)
                await g.ev(E("document.querySelector('.ms-ksinfo').scrollTop=9999;return 1"));await asyncio.sleep(.3)
                if i==0:await g.shot('f_%d_b'%W)
                r=await click(g,'[data-ms-act=ksapply]');P('申请',r,await g.ev("document.querySelector('.ms-foot')?.innerText"));await g.shot('f_%d_c%d'%(W,i));P('申请后滚动位置',await g.ev("[document.querySelector('.ms-ksinfo')?.scrollTop,document.querySelector('[data-ms-act=ksjoin]')?.getBoundingClientRect().bottom,document.querySelector('.ms-ksinfo')?.getBoundingClientRect().bottom]"))
                if await g.ev("!!document.querySelector('[data-ms-act=ksjoin]')"):
                    await g.ev(E("document.querySelector('.ms-ksinfo').scrollTop=9999;return 1"));await asyncio.sleep(.3);b=await g.ev("CH.keystone");P('进本键',await click(g,'[data-ms-act=ksjoin]',0,3));P('进别人的本',b,await g.ev("[SCREEN,!!G,G?.ks&&[G.ks.dg,G.ks.lv,G.ks.own,G.ks.host,G.party.map(u=>u.name)],CH.keystone]"));await asyncio.sleep(1);await g.shot('f_%d_in'%W);break
                await click(g,'.ms-recruit [data-ms-act=kssel]',i)
            P('err',g.errors[:5],await g.ev(FA))
        finally:await bye(g)
    if S=='aff':      # 每个词缀在屏幕上长什么样、写什么
        dg=ARG[0];g=await boot('mage',0,'T3')
        try:
            for a in ARG[1].split(','):
                await enter(g,dg,int(ARG[2]) if len(ARG)>2 else 12,[a]);await asyncio.sleep(.6)
                pre={'taotie':"G.pull&&G.units.some(e=>e.team===1&&e.alive&&e.combat&&e.ksKey&&e.kind!=='boss'&&e.hp<e.hpMax*.12)&&G.units.filter(e=>e.team===1&&e.alive&&e.combat&&e.hp<e.hpMax*.9).length>2",
                     'xiangliu':"G.pull&&G.units.some(e=>e.team===1&&e.alive&&e.combat&&e.ksKey&&e.kind!=='boss'&&e.hp<e.hpMax*.1)&&G.units.filter(e=>e.team===1&&e.alive&&e.combat).length>2",
                     'xingtian':"G.boss&&G.boss.alive&&G.boss.combat&&G.boss.hp<G.boss.hpMax*.33",'bifang':"G.pull&&G.ks.fireT>ksBite(G,'bifang','gap')-1.2",
                     'kunhua':"G.boss&&G.boss.alive&&G.boss.combat&&G.ks.kunT>28.6",'jiuying':"G.pull&&G.ks.castT>9.2"}[a]
                now={'taotie':"FX.texts.some(f=>/怪回血/.test(f.s))",'xiangliu':"G.ks.pools.length>0",'xingtian':"G.units.some(e=>e.ksRage&&e.alive)",'bifang':"!!G.ks.fire",'kunhua':"G.units.some(e=>e.ksKun&&e.alive)",'jiuying':"G.units.some(e=>e.bc&&e.bc.id==='ks_jy'&&!e.bc.twGuard)"}[a]
                P(a,'快进',await till(g,420,pre));r=await wait(g,now+"?1:0",25,.15);await asyncio.sleep(.35);await g.shot('a_%s_%s'%(dg,a));P(a,'出现',r,await g.ev("[...document.querySelectorAll('#toast,.toast')].map(e=>e.innerText).join('|')"),await g.ev("FX.texts.map(f=>f.s).slice(-8)"))
                await asyncio.sleep(1.4);await g.shot('a_%s_%s_2'%(dg,a))
            P('err',g.errors[:5],await g.ev(FA))
        finally:await bye(g)
    if S=='high':      # 十五层以上走位、头领怒号
        dg,lv=ARG[0],int(ARG[1]);g=await boot('mage',0,'H3')
        try:
            await enter(g,dg,lv,['taotie','jiuying'] if len(ARG)<3 else ARG[2].split(','));await asyncio.sleep(.6)
            P('怒号',await till(g,500,"G.pull&&G.units.some(e=>e.twGuard&&e.alive&&e.combat&&e.twGuard.wait<.5)"));r=await wait(g,"G.units.some(e=>e.bc?.twGuard)?1:0",15,.12);await asyncio.sleep(.5);await g.shot('h_%s_guard'%dg);P('读怒号',r,await g.ev("(()=>{const e=G.units.find(e=>e.twGuard&&e.combat&&e.alive);return e&&[e.name,e.bc?.n,e.hpMax,!!G.intr]})()"))
            for k in range(3):
                P('走位',await till(g,900,"G.boss&&G.boss.combat&&G.boss.twHigh&&G.boss.twHigh.round===0&&G.t-G.boss.combatT>.9&&G.tw.beaten.filter((b,i)=>b&&Object.values(G.tw.bossGroups).includes(i)).length===%d"%k),await g.ev("G.boss&&G.boss.name"))
                if await g.ev("G.state")!='play':P('没走到',await g.ev("G.state"));break
                r=await wait(g,"G.boss?.twHigh?.cast?1:0",20,.12);await asyncio.sleep(.5);await g.shot('h_%s_%d'%(dg,k+1));P('预警',r,await g.ev("G.boss?.twHigh?.cast&&[G.boss.twHigh.cast.key,G.boss.twHigh.cast.dur]"));await asyncio.sleep(1.2);await g.shot('h_%s_%d_b'%(dg,k+1))
                for q in range(6):
                    if await g.ev("G.state")=='play':break
                    await g.ev(E("if(SCREEN==='pop')uiShow('');PAUSED=false;khRegroup();G.auto=true;G.manual=false;return 1"))
            P('err',g.errors[:5],await g.ev(FA))
        finally:await bye(g)
asyncio.run(main())
