# 真打一场进去看（第二版）：flow2.py 场景 [宽 高 引擎]
from flib import *
A=sys.argv[1:];SCENE=A[0];W=int(A[1]) if len(A)>1 else 844;H=int(A[2]) if len(A)>2 else 390;ENG=A[3] if len(A)>3 else 'chrome'
KW=dict(w=W,h=H,engine=ENG,dpr=1.5 if W<1000 else 1.2)
T='%s%d%s_'%(SCENE.split(':')[0],W,'k' if ENG=='webkit' else '')
FILLKS=r"""(()=>{const el=()=>document.querySelector('#s-meet');const q=(s)=>[...el().querySelectorAll(s)];const act=(a,v)=>{const b=q('[data-ms-act="'+a+'"]').find(b=>(v===undefined||b.dataset.v===String(v))&&!b.disabled);if(b){b.click();return 1}return 0};
 const log=[];for(let i=0;i<8;i++){const f=el().querySelector('.ms-free');if(!f)break;f.click();act('kstab','visitors');let ok=0;for(let pg=0;pg<7&&!ok;pg++){const rows=q('[data-ms-act="kssel"]').filter(r=>!/已收/.test(r.innerText));for(const r of rows.slice(0,5)){r.click();if(act('kspick')){ok=1;log.push(r.innerText.replace(/\s+/g,' ').slice(0,30));break}}if(!ok&&!act('page',1))break}if(!ok){log.push('没人可收');break}}
 return [log,el().querySelectorAll('.ms-free').length]})()"""
async def inview(g,rx):
    return await g.pg.evaluate("""rx=>{const b=document.querySelector('#pbody'),R=new RegExp(rx);const n=[...b.querySelectorAll('*')].filter(e=>e.children.length<4&&R.test(e.innerText||'')).pop();if(!n)return '没有这行字';const r=n.getBoundingClientRect(),q=b.getBoundingClientRect();return {字:n.innerText.replace(/\\s+/g,' ').slice(0,90),整行露出:r.bottom<=q.bottom+1&&r.top>=q.top-1,离框底:Math.round(q.bottom-r.bottom),滚动高:b.scrollHeight,框高:b.clientHeight}}""",rx)
async def kill_all(g):await g.ev(E("for(const u of G.party)if(u.alive)kill(G,u,G.units.find(e=>e.team===1&&e.alive)||u);return 1"))
async def ks_finish(g,maxk=30):
    await g.ev("__T.on(false)");await g.ev("(()=>{setAuto(true);return 1})()");t=None
    for k in range(maxk):
        r=await g.ev("__T.ff(60,{god:1,kill:1,bk:.02})")
        if k%5==0:P('推进',r,await g.ev("G&&G.ks&&[G.ks.sup,G.ks.done,ksTime(G)|0,G.region&&G.region.n]"))
        if await g.ev("SCREEN")=='pop':
            t=await pop(g)
            if t and re.search('限时打通|超时打通|打通了',t):break
            P('中途弹窗',(t or '')[:160],await btn_list(g));await g.pg.evaluate("()=>{const b=[...document.querySelectorAll('#s-pop.on #pbtns button')].filter(e=>e.offsetParent&&!e.disabled);if(b[0])b[0].click()}")
        await g.ev("(()=>{if(G&&!G.auto&&G.state==='play')setAuto(true);return 1})()")
    await g.ev("__T.on(true)");await asyncio.sleep(.6);return t
async def fill_ks(g):
    log=[]
    for i in range(10):
        r=await tapsel(g,'#s-meet .ms-free',0,.3)
        if not r:break
        await tapsel(g,'#s-meet [data-ms-act="kstab"][data-v="visitors"]',0,.3);ok=None
        for pg in range(6):
            j=await g.pg.evaluate("()=>[...document.querySelectorAll('#s-meet [data-ms-act=\"kssel\"]')].findIndex(b=>!/已收|已在|本队/.test(b.innerText))")
            if j>=0:
                t=await tapsel(g,'#s-meet [data-ms-act="kssel"]',j,.3);ok=await tapsel(g,'#s-meet [data-ms-act="kspick"]',0,.35)
                if ok:log.append(t[4][:14]);break
            if not await tapsel(g,'#s-meet [data-ms-act="kspage"][data-v="1"]',0,.3):break
        if not ok:log.append('没人可收');break
    return [log,await g.pg.evaluate("()=>document.querySelectorAll('#s-meet .ms-free').length")]
async def f_ks():
    g=await boot2('rich',days=2,**KW);await g.ev(E("CH.keystone={dg:'liubo',lv:12,wk:weekKey(Date.now())};CH.bag=CH.bag.slice(0,8);return 1"))
    await city(g);await asyncio.sleep(.6);r=await tapsel(g,'#khWeek [data-week="1"]',0,.7);P('点周进度',r,await g.ev("SCREEN"));await snap(g,T+'meet','秘境组队')
    r=await fill_ks(g);P('收人',J(r));await asyncio.sleep(.3);await snap(g,T+'meet2','收满人')
    r=await tapsel(g,'#s-meet [data-ms-act="ksgo"]',0,.5);P('开始',r)
    ok=await wait(g,"SCREEN==='play'&&!!G&&!!G.ks&&G.units.length>1?1:0",40);P('进本',ok,await g.ev("[SCREEN,!!G]"))
    if not ok:P('没进去',(await pop(g) or '')[:300],await btn_list(g));await faults(g);return await bye(g)
    await asyncio.sleep(2.5);await g.ev(T_LIB);await snap(g,T+'in','秘境进门')
    m=await mapbox(g);await ltap(g,m[0],m[1],.6);P('大地图',await g.ev("[HUD.mapBig,SCREEN]"),m);await snap(g,T+'map','全图');await g.ev(E("HUD.mapBig=false;return 1"))
    await g.ev("__T.on(false)");await g.ev("(()=>{setAuto(true);return 1})()");await g.ev("__T.ff(60,{god:1,stop:g=>g.units.some(u=>u.team===1&&u.combat)})");await g.ev("__T.ff(4,{god:1})");await g.ev("__T.frames(3)");await g.ev("__T.on(true)");await snap(g,T+'fight','秘境打着')
    # 团灭
    await g.ev("__T.on(false)");await g.ev("(()=>{setAuto(false);return 1})()");await g.ev("__T.ff(12)");await kill_all(g);r=await g.ev("__T.ff(6)");await g.ev("__T.on(true)");await asyncio.sleep(.5);P('灭团弹窗',r,(await pop(g) or '')[:500],await btn_list(g));await snap(g,T+'wipe','秘境团灭');P('原因看得到吗',J(await inview(g,'倒在了')))
    await taptxt(g,'本区重来','#pbtns button');P('重来',await g.ev("[SCREEN,G.state,PAUSED]"))
    m=await g.ev("[HUD.menu.x,HUD.menu.y]");await ltap(g,*m);await taptxt(g,'设置','.tab');await snap(g,T+'set','秘境里设置页');r=await tapsel(g,'#sback');P('离开键',r,(await pop(g) or '')[:300],await btn_list(g));await snap(g,T+'leave','离开秘境弹窗');await tapsel(g,'#pbtns button',0);P('接着打以后',await g.ev("[SCREEN,PAUSED]"));await g.ev("(()=>{if(SCREEN!=='play'){PAUSED=false;uiShow('')}return 1})()")
    t=await ks_finish(g);P('秘境结算',(t or '')[:900],await btn_list(g));await snap(g,T+'result','秘境结算');P('队友加好友键在不在第一屏',J(await inview(g,'好友')))
    await g.pg.evaluate("()=>{const b=document.querySelector('#pbody');b.scrollTop=b.scrollHeight}");await snap(g,T+'result2','秘境结算下半')
    for i in range(3):
        r=await tapsel(g,'#pbody summary',i,.4)
        if r:P('点开',r[4]);await snap(g,T+'result_d%d'%i,'秘境结算明细')
    r=await tapsel(g,'#pbtns .big',0,2.5);P('下一把',r,await g.ev("[SCREEN,!!G,G&&!!G.ks,G&&G.ks&&G.ks.lv]"),(await pop(g) or '')[:200]);await snap(g,T+'next','下一把')
    # 第二把：背包塞满，看「整理背包」真的会不会打开背包
    if await g.ev("SCREEN")=='pop':await tapsel(g,'#pbtns .big',0,2.5);P('补位后',await g.ev("[SCREEN,!!G,G&&!!G.ks]"))
    if await g.ev("!!(G&&G.ks)"):
        await g.ev(E("while(CH.bag.length<khBagCap(CH))CH.bag.push(CH.bag[CH.bag.length%5]);return CH.bag.length"));await g.ev(T_LIB)
        t=await ks_finish(g);bs=await btn_list(g);P('第二把结算（背包满）',(t or '')[:300],bs);await snap(g,T+'full','背包满的结算')
        b=[x for x in bs if '背包' in x or '待领取' in x]
        if b:r=await taptxt(g,b[0],'#pbtns button',0,3.5);P('点',b[0],'→',await g.ev("[SCREEN,!!G,G&&khTownField(G)]"),(await pop(g) or '')[:200]);await snap(g,T+'full2','点整理背包以后')
    await faults(g);await bye(g)
async def f_ksjoin():
    """上别人的车：结算以后「再找一辆」；放弃回城；新号没有镇石"""
    g=await boot2('rich',days=2,**KW);await city(g)
    await g.ev(E("G=null;uiShow('');ksLaunch('ruins',9,{aff:['taotie'],own:false,host:'毛毛喵'},null);return 1"));ok=await wait(g,"SCREEN==='play'&&!!G&&!!G.ks&&G.units.length>1?1:0",40);P('进本',ok);await asyncio.sleep(1.5);await g.ev(T_LIB)
    m=await g.ev("[HUD.menu.x,HUD.menu.y]");await ltap(g,*m);await taptxt(g,'设置','.tab');r=await tapsel(g,'#sback');P('离开弹窗',(await pop(g) or '')[:300],await btn_list(g));await snap(g,T+'leave','用别人镇石的离开弹窗');await tapsel(g,'#pbtns button',0)
    await g.ev("(()=>{if(SCREEN!=='play'){PAUSED=false;uiShow('')}return 1})()")
    t=await ks_finish(g);P('结算',(t or '')[:500],await btn_list(g));await snap(g,T+'result','坐别人车的结算');r=await tapsel(g,'#pbtns .big',0,4);P('点大按钮',r,await g.ev("[SCREEN,!!G]"));await snap(g,T+'again','再找一辆以后');await faults(g);await bye(g)
CLK2="(()=>{khSuspended=false;return 1})()"
async def ptap(g,t,sel='#pbtns button',i=0):
    await g.ev('__fr(45)');await asyncio.sleep(.1);r=await (tapsel(g,sel,i,.35) if t is None else taptxt(g,t,sel,i,.35));await g.ev('__fr(20)');return r
async def f_arena():
    g=await boot2('rich',days=1,**KW);await city(g)
    await g.ev("Capital.service('arena')");await asyncio.sleep(.8);await snap(g,T+'a0','竞技场页')
    y0=await g.pg.evaluate("()=>document.querySelector('#avgo').getBoundingClientRect().y");await tapsel(g,'#avhelp');y1=await g.pg.evaluate("()=>document.querySelector('#avgo').getBoundingClientRect().y");P('点问号以后「开打」挪了',round(y1-y0,1),'像素');await snap(g,T+'a1','竞技场说明')
    for i in range(3):
        await tapsel(g,'#s-arena .avsk button',i,.3)
    await snap(g,T+'a2','技能说明')
    for res in('win','lose','draw'):
        if await g.ev("SCREEN")=='arena':await tapsel(g,'#avgo',0,1)
        P('进场',await g.ev("[SCREEN,G&&G.kind]"));await g.ev(CLOCK);await g.ev("__fr(60*7)");await g.ev(E("arenaEnd(G,'%s','%s');return 1"%(res,'time' if res=='draw' else 'ko')));await g.ev("__fr(60*5)");await asyncio.sleep(.5)
        P(res,(await pop(g) or '没弹')[:300],await btn_list(g));await snap(g,T+'r_'+res,'竞技场结算 '+res)
        r=await ptap(g,'再来一场');P('再来',r,await g.ev("[SCREEN,G&&G.kind,G&&G.arena&&G.arena.cd]"))
    await g.ev("__clkOff()");await asyncio.sleep(.3);m=await g.ev("[HUD.menu.x,HUD.menu.y]");await ltap(g,*m,.6);P('认输弹窗',(await pop(g) or ''),await btn_list(g));await snap(g,T+'quit','认输弹窗');await taptxt(g,'回主城','#pbtns button',0,3.5);P('回城',await g.ev("[SCREEN,G&&khTownField(G)]"));await faults(g);await bye(g)
async def f_bg():
    g=await boot2('rich',days=1,**KW);await city(g)
    await g.ev("Capital.service('battle')");await asyncio.sleep(.8);await snap(g,T+'b0','战场页');r=await tapsel(g,'#s-bg button',2,.4,None);P('按钮',await g.pg.evaluate("()=>[...document.querySelectorAll('#s-bg button')].filter(e=>e.offsetParent).map(e=>[e.id,e.innerText.trim(),Math.round(e.getBoundingClientRect().width),Math.round(e.getBoundingClientRect().height)])"));await snap(g,T+'b1','战场说明')
    if await g.ev("SCREEN")!='bg':P('离开了战场页',await g.ev("SCREEN"));await g.ev("Capital.service('battle')");await asyncio.sleep(.8)
    r=await tapsel(g,'#s-bg .big',0,1.2);P('进战场',r,await g.ev("[SCREEN,G&&G.kind]"));await snap(g,T+'b2','战场出生');await g.ev(CLOCK);await g.ev("(()=>{setAuto(true);return 1})()")
    for i in range(6):await g.ev("__fr(60*6)")
    await snap(g,T+'b3','战场打着');q=await g.ev("BGUI.map&&[BGUI.map.x+BGUI.map.w/2,BGUI.map.y+BGUI.map.h/2,BGUI.map.w,BGUI.map.h]");P('战场小地图',q)
    if q:await ltap(g,q[0],q[1],.2);await g.ev("__fr(6)");await snap(g,T+'b4','战场大地图');await ltap(g,W/2,H-4,.2);await g.ev("__fr(4)");P('点外面收图',await g.ev("HUD.mapBig"))
    await g.ev('__fr(45)');m=await g.ev("[HUD.menu.x,HUD.menu.y]");await ltap(g,*m,.4);P('离开弹窗',(await pop(g) or ''),await btn_list(g));await snap(g,T+'b5','离开弹窗');P('接着打',await ptap(g,'接着打'),await g.ev("SCREEN"))
    for res in('win','lose'):
        await g.ev("__fr(60*2)");await g.ev(E("bgEnd(G,'%s','score');return 1"%res));await g.ev("__fr(60*5)");await asyncio.sleep(.5);P(res,(await pop(g) or '没弹')[:400],await btn_list(g));await snap(g,T+'r_'+res,'战场结算 '+res);r=await ptap(g,'再来一局');P('再来',r,await g.ev("[SCREEN,G&&G.kind]"))
    await faults(g);await bye(g)
async def f_raid(dg,heroic):
    """进门三种地图、八个首领攻略体检、真灭一次、掷点、全通结算"""
    g=await boot2('rich',days=2,gear='H3',**KW);P('进团本',await raid(g,dg,heroic));await asyncio.sleep(3);await g.ev(T_LIB);await snap(g,T+'in','进门')
    m=await mapbox(g);await ltap(g,m[0],m[1],.7);await snap(g,T+'map','全图');P('大图里能点的',J(await g.ev("(()=>{const o=[];for(const k in HUD){const v=HUD[k];if(Array.isArray(v)&&v.length&&v[0]&&typeof v[0]==='object'&&'x' in v[0]&&/map|atlas|guide|tab/i.test(k))o.push([k,v.length,v.slice(0,12).map(h=>[h.k||h.id||h.n||h.t||'',Math.round(h.x),Math.round(h.y),Math.round(h.w||h.r||0),Math.round(h.h||h.r||0)])])}return o})()"))[:1500])
    await g.ev(E("HUD.mapBig=false;return 1"))
    B=await g.ev("DUNGEON[G.dgId].stages.filter(s=>s.boss).map(s=>s.boss)");P('首领',B)
    # 首领一：真打 25 秒再全灭
    m0=B[0];await g.ev("__T.on(false)")
    await g.ev(E("for(const e of G.units.slice())if(e.team===1&&e.kind!=='boss'&&e.alive)kill(G,e,G.player);G.ev.length=0;G.calm=9;__T.quiet();const b=__T.B('%s'),a=b.arena;__T.party(a.x-Math.min(210,a.r*.55),a.y+80);__T.cam();__T.quiet();__T.frames(5);return 1"%m0));await pullboss(g,m0)
    r=await g.ev("__T.ff(25)");await kill_all(g);r=await g.ev("__T.ff(8)");await g.ev("__T.on(true)");await asyncio.sleep(.6);t=await pop(g);P('灭团',r,(t or '没弹')[:900],await btn_list(g));await snap(g,T+'wipe','真灭团复盘')
    P('标题',await g.pg.evaluate("()=>document.querySelector('#ptitle')?.innerText"));P('关键时刻看得到吗',J(await inview(g,'关键时刻')));P('你的职责',J(await inview(g,'你的职责')));await g.pg.evaluate("()=>{const b=document.querySelector('#pbody');b.scrollTop=b.scrollHeight}");await snap(g,T+'wipe2','复盘下半')
    await tapsel(g,'#pbtns .big',0,.6)
    # 一个个打过去
    await g.ev("__T.on(false)")
    for i,m in enumerate(B):
        await pullboss(g,m);await g.ev("__T.ff(2,{god:1})");await g.ev(E("const b=__T.B('%s');if(b&&b.alive)kill(G,b,G.player);return b&&b.alive"%m));res=False
        for k in range(10):
            r=await g.ev("__T.ff(6,{god:1})");s=await g.ev("SCREEN")
            if s=='pop':
                await g.ev("__T.on(true)");await asyncio.sleep(.3);t=await pop(g) or '';bs=await btn_list(g)
                if '打通了' in t:res=True;P('全通结算',t[:900],bs);await snap(g,T+'result','团本全通');await g.pg.evaluate("()=>{const b=document.querySelector('#pbody');b.scrollTop=b.scrollHeight}");await snap(g,T+'result2','团本全通下半');break
                if i in(0,len(B)-1) and k<2:await snap(g,T+'loot%d'%i,'掷点');P('掷点',m,t[:200],bs)
                b=next((x for x in ('放弃用不上的','稍后领取','下一件','继续','放弃','收下') if any(x in y and '灰' not in y for y in bs)),None)
                for q in range(14):
                    if await g.ev("SCREEN")!='pop':break
                    bs=await btn_list(g);t=await pop(g) or ''
                    if '打通了' in t:break
                    b=next((x for x in ('放弃用不上的','下一件','继续','放弃','收下','知道了','好') if any(x in y and '灰' not in y for y in bs)),None)
                    if not b:P('不认识的弹窗',t[:200],bs);break
                    await taptxt(g,b,'#pbtns button',0,.25)
                await g.ev("__T.on(false)")
                if '打通了' in (await pop(g) or ''):continue
                break
            if not await g.ev("!!G"):break
        P(m,'倒',await g.ev("[SCREEN,!!G,G&&G.state]"),res)
        if res:break
    await g.ev("__T.on(true)");await faults(g);await bye(g)
async def f_ksmaps():
    """五座秘境：进门、点小地图开全图、点图例、关图；顺带看有没有「按 X 键」"""
    g=await boot2('rich',days=1,**KW);n=[]
    for dg in('xiong','tiangui','ruins','xuangong','liubo'):
        r=await keystone(g,dg,12,['taotie']);await asyncio.sleep(3);nm=T+dg;await g.shot(nm+'_in',80);n.append(nm+'_in');m=await mapbox(g);await ltap(g,m[0],m[1],.8);s=await g.ev("[SCREEN,HUD.mapBig]");await g.shot(nm+'_map',80);n.append(nm+'_map')
        t=await g.pg.evaluate("()=>[...document.querySelectorAll('.scr.on,#ui > *')].filter(e=>e.offsetParent!==null||getComputedStyle(e).position==='fixed').map(e=>e.innerText||'').join(' / ').replace(/\\n+/g,' / ').slice(0,300)");P(dg,r,'小地图',m,'点后',s,t)
        await ltap(g,LWH0[0]-6,LWH0[1]-6,.5);P('  点角上收图',await g.ev("[SCREEN,HUD.mapBig]"))
        if await g.ev("SCREEN")!='play' or await g.ev("HUD.mapBig"):
            await g.pg.keyboard.press('Escape');await asyncio.sleep(.4);P('  再按返回',await g.ev("[SCREEN,HUD.mapBig]"))
        await faults(g);await g.ev(E("HUD.mapBig=false;ksAbandon&&0;G=null;enterCity();return 1"));await asyncio.sleep(1.5)
    sheet(n,'S_'+T,2,w=760,q=76)
    for x in n:os.remove(os.path.join(OUT,x+'.jpg'))
    await bye(g)
LWH0=(844,390)
async def f_guides(names):
    """所有副本攻略页逐首领逐页签体检，只存有毛病的图"""
    g=await boot2('rich',days=1,**KW)
    for dg in names.split('.'):
        big=dg in('youdu','tianqing','night');r=await (raid(g,dg,False) if big else five(g,dg));await asyncio.sleep(2);await g.ev(T_LIB);B=await g.ev("DUNGEON[G.dgId].stages.filter(s=>s.boss).map(s=>s.boss)");P('##',dg,r,B)
        await g.ev(E("HUD.mapBig=true;return 1"));await asyncio.sleep(.4);ok=await g.ev("khMapGuideOpen(G,'%s')"%B[0]);await asyncio.sleep(.5);P('攻略开了吗',ok,await g.ev("SCREEN"))
        for i,b in enumerate(B):
            for t in range(3):
                await tapsel(g,'#s-guide [data-tab]',t,.22);nm='%s%s_%d%d'%(T,dg,i,t);await g.shot(nm,78);a=await aud2(g);bad={k:a.get(k) for k in('clip','cut','over','off','cov') if a.get(k)};sc=[x for x in a.get('scr',[])]
                P(nm,b,'打法 技能 掉落'.split()[t],'字',a.get('chars'),'要滚' if sc else '',J(sc)[:160] if sc else '',J(bad)[:500] if bad else '')
            await tapsel(g,'#s-guide [data-turn="1"]',0,.35)
        await tapsel(g,'#s-guide [data-back]')
        L=['%s%s_%d%d'%(T,dg,i,t) for i in range(len(B)) for t in range(3)]
        for k in range(0,len(L),12):sheet(L[k:k+12],'S_%s%s_%d'%(T,dg,k//12),3,w=600,q=74)
        for x in L:
            try:os.remove(os.path.join(OUT,x+'.jpg'))
            except OSError:pass
        await g.ev(E("G=null;enterCity();return 1"));await asyncio.sleep(2)
    await faults(g);await bye(g)
F={'ksmaps':f_ksmaps,'ks':f_ks,'ksjoin':f_ksjoin,'arena':f_arena,'bg':f_bg,'youdu':lambda:f_raid('youdu',False),'tianqing':lambda:f_raid('tianqing',True),'night':lambda:f_raid('night',False)}
asyncio.run(f_guides(SCENE.split(':')[1]) if SCENE.startswith('guide:') else F[SCENE]())
