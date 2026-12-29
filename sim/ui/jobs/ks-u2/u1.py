from kh import *
# 秘境真流程。python3 u1.py 场景 [参数…]
S=sys.argv[1];ARG=sys.argv[2:]
def P(*a):print(J(list(a)) if not isinstance(a[0],str) or len(a)>1 else a[0],flush=True)
SET="const w=weekKey(Date.now());CH.keystone={dg:'%s',lv:%d,wk:w};CH.qd.q11=1;saveGame();"
async def click(g,sel,n=0,w=.45):
    r=await g.pg.evaluate("([s,n])=>{const a=[...document.querySelectorAll(s)].filter(e=>e.offsetWidth&&!e.disabled);const e=a[n];if(!e)return null;const b=e.getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2,e.innerText.slice(0,40),a.length]}",[sel,n])
    if r:await g.tap(r[0],r[1]);await asyncio.sleep(w)
    return r
async def btn(g,txt,w=.6):
    r=await g.pg.evaluate("t=>{const a=[...document.querySelectorAll('#pbtns button,.ms-frame button')].filter(e=>e.offsetWidth&&!e.disabled&&e.innerText.includes(t));const e=a[0];if(!e)return null;const b=e.getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2,e.innerText.slice(0,40)]}",txt)
    if r:await g.tap(r[0],r[1]);await asyncio.sleep(w)
    return r
async def pick(g):      # 用旅人把空位填满
    for k in range(9):
        r=await click(g,'.ms-free',0)
        if not r:break
        await click(g,'[data-ms-act=kstab][data-v=visitors]',0,.35)
        for t in range(4):
            if await click(g,'.ms-recruit [data-ms-act=kssel]',0,.35):break
            await click(g,'[data-ms-act=ksrefresh]',0,.35)
        await click(g,'[data-ms-act=kspick]',0,.35)
    return await g.ev("document.querySelectorAll('.ms-free').length")
FAST="for(let i=0;i<%d&&G&&G.state!=='done'&&G.state!=='wipe';i++){tickG(G);twContext(G);metaEvents();G.ev.length=0;if(%s)break}return [G.state,Math.round(ksTime(G)),G.ks.sup/100,G.ks.deaths,G.stage.n]"
async def fast(g,secs,cond='false'):
    v=None
    for k in range(int(secs/10)+1):
        v=await g.ev(E(FAST%(300,cond)))
        if not isinstance(v,list) or v[0]!='play' or await g.ev(E("return !!G&&(%s)"%cond.replace('break',''))):break
    return v
TXT="document.querySelector('#s-pop.on')?document.querySelector('#s-pop').innerText.replace(/\\s+/g,' ').slice(0,700):SCREEN"
OV="(()=>{const o=[];for(const s of ['.ms-ksinfo','.ms-ksinfo .ksa','.ms-foot','.ms-bar','.ms-list','.ms-slots','#pbody']){const e=document.querySelector(s);if(e&&e.offsetWidth)o.push([s,e.clientHeight,e.scrollHeight,e.clientWidth,e.scrollWidth])}return o})()"
async def main():
    kw={}
    if S=='page':
        W,H=int(ARG[0]),int(ARG[1]);g=await boot('mage',0,'T3',w=W,h=H)
        try:
            for lv in [2,8,15,20]:
                await g.ev(E(SET%('xiong',lv)+"CH.ksChest=%s;G=null;ksPanel();return 1"%("{lv:12,wk:20261214}" if lv==8 else "null")));await asyncio.sleep(1.3)
                await g.shot('p_%d_%d'%(W,lv));P('page',W,lv,await g.ev(OV),await g.ev("document.querySelector('.ms-ksinfo')?.innerText.replace(/\\s+/g,' ')"))
            P('空位',await pick(g));await g.shot('p_%d_full'%W);await click(g,'.ms-team [data-ms-act=kssel]',1);await g.shot('p_%d_mate'%W);P('mate',await g.ev(OV))
            await click(g,'[data-ms-act=kstab][data-v=find]');await g.shot('p_%d_find'%W);await click(g,'.ms-recruit [data-ms-act=kssel]',0);await g.shot('p_%d_car'%W);P('car',await g.ev(OV),await g.ev("document.querySelector('.ms-ksinfo')?.innerText.replace(/\\s+/g,' ')"))
            await click(g,'[data-ms-act=ksmedals]');await g.shot('p_%d_medal'%W);P('medal',await g.ev("document.querySelector('.ks-honors')?.innerText.replace(/\\s+/g,' ')"))
            P('err',g.errors[:5])
        finally:await bye(g)
    if S=='run':      # 真流程：挑人、开本、说明、小地图、打完、结算、下一把
        dg,lv=ARG[0],int(ARG[1]);g=await boot('mage',0,ARG[2] if len(ARG)>2 else 'T3')
        try:
            await g.ev(E(SET%(dg,lv)+"G=null;enterCity();return 1"));await wait(g,"SCREEN==='play'&&!!G&&khTownField(G)",20);await asyncio.sleep(.8);await g.shot('r_%s_city'%dg)
            r=await g.pg.evaluate("()=>{const a=[...document.querySelectorAll('button,.cb,[role=button]')].filter(e=>e.offsetWidth&&/集合石/.test(e.innerText))[0];if(!a)return null;const b=a.getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2,a.innerText]}");P('底栏集合石',r)
            if r:await g.tap(r[0],r[1]);await asyncio.sleep(1.2)
            P('秘境页签',await click(g,'[data-ms-act=kind][data-v=ks]',0,1))
            if not await g.ev("!!document.querySelector('.ks-frame')"):await g.ev(E("G=null;ksPanel();return 1"));await asyncio.sleep(1);P('直接打开')
            await g.shot('r_%s_page'%dg);P('空位',await pick(g));r=await click(g,'[data-ms-act=ksgo]',0,2.5);P('开始',r)
            await wait(g,"!!G&&!!G.ks&&!khAtlas(G)?.loading?1:0",40);P('进本',await g.ev("[G.ks.dg,G.ks.lv,G.ks.go,CH.keystone,khMode(G),PAUSED,localStorage.getItem(KS_RUN)]"));await asyncio.sleep(.8);await g.shot('r_%s_0'%dg)
            await asyncio.sleep(4);P('站 4 秒，表走没走',await g.ev("[ksTime(G),G.ks.go]"))
            await g.ev(E("HUD.mapBig=true;return 1"));await asyncio.sleep(.6);await g.shot('r_%s_map'%dg);await g.ev(E("khAtlasGuide();return 1"));await asyncio.sleep(.6);P('说明',await g.ev(TXT));await g.shot('r_%s_guide'%dg);await btn(g,'继续')
            await g.ev("setAuto(true)");P('半程',await fast(g,120,'G.ks.sup>=3500&&G.pull'));await asyncio.sleep(1.2);await g.shot('r_%s_mid'%dg)
            P('首王',await fast(g,700,'G.boss&&G.boss.combat&&G.boss.hp<G.boss.hpMax*.6'));await asyncio.sleep(.8);await g.shot('r_%s_boss'%dg)
            P('打完',await fast(g,1500));await wait(g,"SCREEN==='pop'?1:0",12);await asyncio.sleep(.8);P('结算',await g.ev(TXT));await g.shot('r_%s_end'%dg);P('镇石',await g.ev("[CH.keystone,CH.ksBest,CH.ksWeekBest,CH.khShards,CH.bag.slice(-1),localStorage.getItem(KS_RUN),G.ks.saved]"))
            await g.ev(E("const d=document.querySelector('.ks-report');if(d)d.open=true;d?.scrollIntoView();return 1"));await asyncio.sleep(.4);await g.shot('r_%s_report'%dg);P('复盘',await g.ev("document.querySelector('.ks-report')?.innerText.replace(/\\s+/g,' ')"))
            P('下一把',await btn(g,'下一把',3));P('第二把',await g.ev("[SCREEN,!!G&&G.ks&&[G.ks.dg,G.ks.lv],CH.keystone,G?.party.map(u=>u.name)]"));await g.shot('r_%s_next'%dg);P('err',g.errors[:5])
        finally:await bye(g)
    if S=='wipe':
        dg,lv=ARG[0],int(ARG[1]);g=await boot('mage',0,'T3',w=int(ARG[2]) if len(ARG)>2 else 844,h=int(ARG[3]) if len(ARG)>3 else 390)
        try:
            await g.ev(E(SET%(dg,lv)+"G=null;enterCity();return 1"));await asyncio.sleep(1);await g.ev(E("ksStart(null);return 1"));await wait(g,"!!G&&!!G.ks&&!khAtlas(G)?.loading?1:0",40)
            for mode in ['基础自动','全自动']:
                await g.ev("setAuto(%s)"%('true' if mode=='全自动' else 'false'));await g.ev("setAuto(true)");P(mode,await fast(g,90,'G.pull&&G.ks.sup>=800'))
                if mode=='基础自动':await g.ev("setAuto(false)")
                b=await g.ev("[G.ks.sup,G.ks.deaths,ksTime(G)]");await g.ev(E("for(const u of G.party)kill(G,u,null);return 1"));await asyncio.sleep(3.2);await g.shot('w_%s_%s_a'%(dg,'auto' if mode=='全自动' else 'basic'));P('倒地 3 秒',await g.ev(TXT),await g.ev("[G.state,G.tw.autoRetryAt,G.auto]"));await asyncio.sleep(2.5)
                P('5.7 秒',await g.ev(TXT),await g.ev("[G.state,G.party.map(u=>u.alive)]"));await g.shot('w_%s_%s_b'%(dg,'auto' if mode=='全自动' else 'basic'));r=await btn(g,'本区重',1.2);P('点重来',r,await g.ev("[G.state,G.ks.sup,G.ks.deaths,Math.round(ksTime(G)),G.stage.n,G.auto,CH.keystone.lv]"),b)
            await g.ev("setAuto(false)");await g.ev(E("for(const u of G.party)kill(G,u,null);return 1"));await wait(g,"SCREEN==='pop'?1:0",12);r=await btn(g,'放弃',2.5);P('放弃',r,await g.ev("[SCREEN,!!G,CH.keystone]"));await asyncio.sleep(1);await g.shot('w_%s_quit'%dg);P('err',g.errors[:5])
        finally:await bye(g)
    if S=='quit':      # 撤退键、切后台、关网页重进
        g=await boot('mage',0,'T3')
        try:
            await g.ev(E(SET%('xiong',9)+"G=null;enterCity();return 1"));await asyncio.sleep(1);await g.ev(E("ksStart(null);return 1"));await wait(g,"!!G&&!!G.ks&&!khAtlas(G)?.loading?1:0",40);await g.ev("setAuto(true)");P('打一会',await fast(g,60,'G.pull&&G.ks.go'))
            P('能撤吗',await g.ev("khCanRetreat(G)"));await g.ev(E("khRetreatPrompt();return 1"));await asyncio.sleep(.6);await g.shot('q_retreat');P('撤退窗',await g.ev(TXT));P(await btn(g,'继续战斗'))
            t0=await g.ev("ksTime(G)");await g.ev(E("Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'));khSuspendGame();return 1"));await asyncio.sleep(6);t1=await g.ev("ksTime(G)")
            await g.ev(E("Object.defineProperty(document,'hidden',{value:false,configurable:true});document.dispatchEvent(new Event('visibilitychange'));khResumeGame();return 1"));await asyncio.sleep(1);await g.shot('q_back');P('切后台 6 秒',t0,t1,await g.ev(TXT));P(await btn(g,'继续',4));P('回来后',await g.ev("[SCREEN,PAUSED,ksTime(G),G.state]"))
            lv0=await g.ev("CH.keystone.lv")
            for k in range(3):
                await g.ev("kcUrgent&&0||saveGame()");await g.pg.reload();await g.pg.wait_for_function('!!window.__ev');await asyncio.sleep(1.5);await g.ev(TOUCH)
                a=await g.ev(E("return [SCREEN,SAVE.chars.map(c=>[c.name,c.keystone]),localStorage.getItem(KS_RUN)]"));await g.ev(E("CH=SAVE.chars[0];SAVE.cur=0;enterCity();return 1"));await asyncio.sleep(2.2);await g.shot('q_reload%d'%k);P('第 %d 次关网页重进'%(k+1),lv0,a,await g.ev("[SCREEN,CH.keystone]"),await g.ev("document.body.innerText.match(/上一把秘境[^\\n]*/)?.[0]||''"))
                await g.ev(E("G=null;ksStart(null);return 1"));await wait(g,"!!G&&!!G.ks&&!khAtlas(G)?.loading?1:0",40);lv0=await g.ev("CH.keystone.lv")
            P('err',g.errors[:5])
        finally:await bye(g)
    if S=='art':      # 秘境地图下不来
        g=await boot('mage',0,'T3',missing=['art/atlas/%s'%ARG[0]])
        try:
            await g.ev(E(SET%(ARG[0],9)+"G=null;enterCity();return 1"));await asyncio.sleep(1);P('开本',await g.ev(E("G=null;return ksStart(null)")));await asyncio.sleep(1.2);await g.shot('a_%s_0'%ARG[0]);t=time.time();P('进本',await g.ev("[SCREEN,!!G,CH.keystone]"))
            r=await wait(g,"!!G&&khTownField(G)||SCREEN==='city'?1:0",50);P('等了',round(time.time()-t,1),r);await asyncio.sleep(1.5);await g.shot('a_%s_1'%ARG[0]);P('之后',await g.ev("[SCREEN,!!G,CH.keystone,localStorage.getItem(KS_RUN)]"),await g.ev("document.body.innerText.match(/秘境地图[^\\n]*/)?.[0]||''"));P('err',g.errors[:5])
        finally:await bye(g)
    if S=='misc':      # 未满级、没镇石、宝箱、加入别人
        g=await boot('mage',0,'T2')
        try:
            await g.ev(E("CH.lv=39;CH.keystone=null;G=null;enterCity();return 1"));await asyncio.sleep(1);await g.ev(E("G=null;openMeetKs(()=>{});return 1"));await asyncio.sleep(1);await g.shot('m_39');P('39 级',await g.ev("document.querySelector('.ms-frame')?.innerText.replace(/\\s+/g,' ')"))
            await g.ev(E("CH.lv=40;G=null;ksPanel();return 1"));await asyncio.sleep(1.3);await g.shot('m_gift');P('第一次看秘境',await g.ev("[CH.keystone,document.querySelector('.ms-foot')?.innerText]"))
            await g.ev(E("CH.ksChest={lv:16,wk:20261214,waiting:[{lv:9,wk:20261221}]};saveGame();G=null;ksPanel();return 1"));await asyncio.sleep(1.2);await g.shot('m_chest0');P(await click(g,'[data-ms-act=kschest]',0,1));await g.shot('m_chest1');P('宝箱',await g.ev(TXT));await click(g,'#pbody [data-slot=head]',0,1);await g.shot('m_chest2');P('开出',await g.ev(TXT));P(await btn(g,'好',1));P('剩',await g.ev("[CH.ksChest,CH.bag.slice(-1)]"))
            await click(g,'[data-ms-act=kstab][data-v=find]')
            n=await g.ev("document.querySelectorAll('.ms-recruit [data-ms-act=kssel]').length");P('车',n)
            for i in range(n or 0):
                await click(g,'.ms-recruit [data-ms-act=kssel]',i);r=await click(g,'[data-ms-act=ksapply]');P('申请',i,r,await g.ev("document.querySelector('.ms-foot')?.innerText"))
                if await g.ev("!!document.querySelector('[data-ms-act=ksjoin]')"):
                    await g.shot('m_join');b=await g.ev("CH.keystone");await click(g,'[data-ms-act=ksjoin]',0,2.5);P('进别人的本',b,await g.ev("[SCREEN,!!G,G?.ks&&[G.ks.dg,G.ks.lv,G.ks.own,G.ks.host],CH.keystone]"));await g.shot('m_join2');break
                await click(g,'.ms-recruit [data-ms-act=kssel]',i)
            P('err',g.errors[:5])
        finally:await bye(g)

async def leave():      # 点了放弃以后多久回到主城，中间看到什么
    kw=dict(net=(int(ARG[1]),int(ARG[2]))) if len(ARG)>1 and ARG[1]!='0' else {}
    g=await boot('mage',0,'T3',**kw)
    try:
        await g.ev(E(SET%(ARG[0],9)+"G=null;ksStart(null);return 1"));await wait(g,"!!G&&!!G.ks&&!khAtlas(G)?.loading?1:0",60);P('进本',await g.ev("[SCREEN,G.ks.lv,CH.keystone.lv]"));await asyncio.sleep(1)
        await g.ev(E("G.ks.go=true;for(const u of G.party)kill(G,u,null);return 1"));await wait(g,"SCREEN==='pop'?1:0",15);await asyncio.sleep(.5);await g.shot('l_%s_0'%ARG[0]);t=time.time();r=await btn(g,'放弃',.05);P('点放弃',r);L=[]
        for k in range(200):
            v=await g.ev("[SCREEN,!!(G&&G.ks),!!(G&&khTownField(G)),document.querySelector('#s-pop.on')?1:0,!!document.querySelector('.kh-load,.loading')]");
            if not L or L[-1][1]!=v:L.append([round(time.time()-t,1),v])
            if k in(4,14,40):await g.shot('l_%s_%d'%(ARG[0],k))
            if v[2] and not v[3]:break
            await asyncio.sleep(.25)
        P('经过',L);await asyncio.sleep(1);await g.shot('l_%s_end'%ARG[0]);P('镇石',await g.ev("CH.keystone"));P('err',g.errors[:5])
    finally:await bye(g)
asyncio.run(leave() if S=='leave' else main())
