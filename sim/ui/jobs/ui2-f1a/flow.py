# 真打一场进去看：flow.py 场景 [宽 高 引擎]
from lib2 import *
A=sys.argv[1:];SCENE=A[0];W=int(A[1]) if len(A)>1 else 844;H=int(A[2]) if len(A)>2 else 390;ENG=A[3] if len(A)>3 else 'chrome'
KW=dict(w=W,h=H,engine=ENG,dpr=1.5 if W<1000 else 1.2)
T='%s%d%s_'%(SCENE,W,'k' if ENG=='webkit' else '')
P=print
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
async def f_five():
    g=await boot2('rich',days=2,**KW);dg='xiong'
    await g.ev(E("CH.keystone=null;CH.ksChest=null;return 1"))
    P('进本',await five(g,dg));await asyncio.sleep(2.5);await g.ev(T_LIB);await snap(g,T+'in','五人本进门')
    await bigmap(g,T)
    # 队友小卡
    f=await g.ev("HUD.frames.map(f=>[f.x+f.w/2,f.y+f.h/2,Math.round(f.w),Math.round(f.h)])");P('队伍框',f[:5])
    bi=await g.ev("G.party.findIndex(u=>u.kind==='bot')");await ltap(g,f[bi][0],f[bi][1],.5);P('队友卡',await g.ev("SCREEN"),await btn_list(g));await snap(g,T+'crew','队友小卡')
    if await tapsel(g,'[data-crew-gear]'):
        await snap(g,T+'gear','队友装备');await taptxt(g,'近期获装','#pbtns button');await snap(g,T+'gearlog','队友近期获装');await taptxt(g,'返回队友资料','#pbtns button')
    await taptxt(g,'换人','#pbtns button');P('招人页',await btn_list(g),(await pop(g) or '')[:200]);await snap(g,T+'recruit','招人')
    bs=await btn_list(g)
    if bs:await taptxt(g,[b for b in bs if '返回' in b or '不换' in b or '算了' in b or '取消' in b][0] if [b for b in bs if '返回' in b or '不换' in b or '算了' in b or '取消' in b] else bs[-1],'#pbtns button')
    P('关掉招人',await g.ev("[SCREEN,PAUSED]"));await g.ev("__T.quiet()")
    # 开打，打到一半开统计
    await g.ev("__T.on(false)");await g.ev("(()=>{setAuto(true);return 1})()");r=await g.ev("__T.ff(60,{god:1,stop:g=>g.units.some(u=>u.team===1&&u.combat)})");P('接战',r);r=await g.ev("__T.ff(5,{god:1})");await g.ev("__T.frames(3)");await g.ev("__T.on(true)")
    await meter(g,T)
    # 推到第一个首领倒下，切手动掷点
    await g.ev("__T.on(false)")
    for k in range(12):
        r=await g.ev("__T.ff(60,{god:1,kill:1,stop:g=>{if(PEND&&g.auto){setAuto(false);window.__pend=1}return false}})");P('推进',r)
        if r and not isinstance(r,dict) and r[0]!='play':break
        await g.ev("(()=>{if(G&&!G.auto&&!PEND)setAuto(true);return 1})()")
    await g.ev("__T.on(true)");await asyncio.sleep(.5);P('首杀后',await g.ev("[SCREEN,CH.khLoot&&CH.khLoot.length]"),(await pop(g) or '')[:300])
    await loot(g,T+'a');P('掷完',await g.ev("[SCREEN,PAUSED,G&&G.state]"))
    # 剩下全自动打到结算
    await g.ev("__T.on(false)");await g.ev("(()=>{setAuto(true);return 1})()")
    for k in range(20):
        r=await g.ev("__T.ff(60,{god:1,kill:1})");
        if k%3==0:P('推进',r)
        s=await g.ev("SCREEN")
        if s=='pop':
            t=await pop(g)
            if t and '打通了' in t:break
            P('中途弹窗',(t or '')[:200],await btn_list(g));bs=await btn_list(g)
            r2=await g.pg.evaluate("()=>{const b=[...document.querySelectorAll('#s-pop.on #pbtns button')].filter(e=>e.offsetParent&&!e.disabled);if(b[0])b[0].click();return b.length}");await g.ev("(()=>{if(G&&!G.auto)setAuto(true);return 1})()")
    await g.ev("__T.on(true)");await asyncio.sleep(.6);P('结算',(await pop(g) or '')[:700],await btn_list(g));await snap(g,T+'result','五人本结算')
    for i in range(3):
        r=await tapsel(g,'#pbody summary',i,.4)
        if r:P('点开',r[4],r[2:4]);await snap(g,T+'result_d%d'%i,'结算明细')
    r=await tapsel(g,'#pbody [data-kp-add]');P('加好友键',r);await snap(g,T+'result_pal','结算加好友后')
    r=await taptxt(g,'回主城','#pbtns button',0,3);P('回城',r,await g.ev("[SCREEN,!!G,G&&khTownField(G)]"));await snap(g,T+'home','回到主城')
    await faults(g);await bye(g)
async def f_ks():
    g=await boot2('rich',days=2,**KW);await g.ev(E("CH.keystone={dg:'liubo',lv:12,wk:weekKey(Date.now())};CH.bag=CH.bag.slice(0,8);return 1"))
    # 从集合石正常开本
    await g.ev(E("G=null;enterCity();uiShow('');return 1"));await asyncio.sleep(1)
    await g.ev(E("G=null;openMeetKs(()=>{enterCity()});return 1"));await asyncio.sleep(.5);await snap(g,T+'meet','秘境组队')
    for i in range(8):
        r=await tapsel(g,'#s-meet .ms-free',0,.35)
        if not r:break
        r=await tapsel(g,'#s-meet .ms-list .ms-row',0,.3);r2=await tapsel(g,'#s-meet .ms-action .big',0,.35);P('收人',i,r and r[4],r2 and r2[4])
        if not r:await taptxt(g,'旅人','#s-meet button');r=await tapsel(g,'#s-meet .ms-list .ms-row',0,.3);r2=await tapsel(g,'#s-meet .ms-action .big',0,.35);P('旅人',r and r[4],r2 and r2[4])
    await snap(g,T+'meet2','收满人');r=await tapsel(g,'#s-meet .ms-foot .big',0,.5);P('开始',r)
    P('进本',await wait(g,"SCREEN==='play'&&!!G&&!!G.ks&&G.units.length>1?1:0",40));await asyncio.sleep(2.5);await g.ev(T_LIB);await snap(g,T+'in','秘境进门');await bigmap(g,T,3)
    await g.ev("__T.on(false)");await g.ev("(()=>{setAuto(true);return 1})()");r=await g.ev("__T.ff(60,{god:1,stop:g=>g.units.some(u=>u.team===1&&u.combat)})");await g.ev("__T.ff(4,{god:1})");await g.ev("__T.frames(3)");await g.ev("__T.on(true)");await snap(g,T+'fight','秘境打着')
    # 团灭（先切手动，全自动会自己重整不弹窗）
    await g.ev("__T.on(false)");await g.ev("(()=>{setAuto(false);return 1})()");await g.ev(E("for(const u of G.party)if(u.alive)kill(G,u,G.units.find(e=>e.team===1&&e.alive)||u);return 1"));r=await g.ev("__T.ff(6)");P('全倒',r);await g.ev("__T.on(true)");await asyncio.sleep(.5);P('灭团弹窗',(await pop(g) or '')[:500],await btn_list(g));await snap(g,T+'wipe','秘境团灭')
    P('原因是否在第一屏',await g.pg.evaluate("()=>{const b=document.querySelector('#pbody'),n=[...b.querySelectorAll('.note')].find(e=>/倒在了/.test(e.innerText));if(!n)return null;const r=n.getBoundingClientRect(),q=b.getBoundingClientRect();return {字:n.innerText.slice(0,60),在框里:r.bottom<=q.bottom+1&&r.top>=q.top-1,离框底:Math.round(q.bottom-r.bottom),滚动高:b.scrollHeight,框高:b.clientHeight}}"))
    await taptxt(g,'本区重来','#pbtns button');P('重来',await g.ev("[SCREEN,G.state,PAUSED]"))
    # 菜单→离开弹窗
    m=await g.ev("[HUD.menu.x,HUD.menu.y]");await ltap(g,*m);await taptxt(g,'设置','.tab');await snap(g,T+'set','秘境里设置页');r=await tapsel(g,'#sback');P('离开键',r,(await pop(g) or '')[:300],await btn_list(g));await snap(g,T+'leave','离开秘境弹窗')
    bs=await btn_list(g);await tapsel(g,'#pbtns button',0);P('留下',await g.ev("[SCREEN,PAUSED]"));await g.ev("(()=>{if(SCREEN!=='play'){PAUSED=false;uiShow('')}return 1})()")
    # 打通
    await g.ev("__T.on(false)");await g.ev("(()=>{setAuto(true);return 1})()")
    for k in range(25):
        r=await g.ev("__T.ff(60,{god:1,kill:1})")
        if k%4==0:P('推进',r,await g.ev("G&&G.ks&&[G.ks.sup,G.ks.done,ksTime(G)|0]"))
        if await g.ev("SCREEN")=='pop':
            t=await pop(g)
            if t and '打通' in t:break
            P('中途弹窗',(t or '')[:160]);await g.pg.evaluate("()=>{const b=[...document.querySelectorAll('#s-pop.on #pbtns button')].filter(e=>e.offsetParent&&!e.disabled);if(b[0])b[0].click()}")
            await g.ev("(()=>{if(G&&!G.auto&&G.state==='play')setAuto(true);return 1})()")
    await g.ev("__T.on(true)");await asyncio.sleep(.6);P('秘境结算',(await pop(g) or '')[:900],await btn_list(g));await snap(g,T+'result','秘境结算')
    await g.pg.evaluate("()=>{const b=document.querySelector('#pbody');b.scrollTop=b.scrollHeight}");await snap(g,T+'result2','秘境结算下半')
    for i in range(3):
        r=await tapsel(g,'#pbody summary',i,.4)
        if r:P('点开',r[4]);await snap(g,T+'result_d%d'%i,'秘境结算明细')
    r=await tapsel(g,'#pbtns .big',0,2);P('下一把',r,await g.ev("SCREEN"));await snap(g,T+'next','下一把')
    await faults(g);await bye(g)
async def pullboss(g,m):
    for k in range(6):
        await g.ev(E("const b=__T.B('%s'),a=b.arena;for(const e of G.units.slice())if(e.team===1&&e.kind!=='boss'&&e.alive)kill(G,e,G.player);G.ev.length=0;__T.quiet();if(%d%%2===0)__T.party(a.x-Math.min(200,a.r*.5),a.y+60);G.calm=9;G.input.pull=1;G.input.ntPullId=b.id;return 1"%(m,k)));await g.ev("__T.ff(5,{god:1})")
        if await g.ev("!!(G.boss&&G.boss.combat)"):break
    P('接首领',m,await g.ev("[!!(G.boss&&G.boss.combat),G.boss&&G.boss.mob]"))
ORD={'youdu':['t_fei','t_taowu'],'tianqing':['tq_xiqu','tq_kunpeng'],'night':['nt_gargoyle','nt_wolf']}
async def f_raid(dg='youdu',heroic=False):
    g=await boot2('rich',days=2,gear='T3',**KW);P('进团本',await raid(g,dg,heroic));await asyncio.sleep(3);await g.ev(T_LIB);await snap(g,T+'in','团本进门')
    await bigmap(g,T,int(os.environ.get('GD','8')))
    f=await g.ev("HUD.frames.map(f=>[f.x+f.w/2,f.y+f.h/2,Math.round(f.w),Math.round(f.h)])");P('队伍框',f[:10]);bi=await g.ev("G.party.findLastIndex(u=>u.kind==='bot')");await ltap(g,f[bi][0],f[bi][1],.5);P('队友卡',await btn_list(g),(await pop(g) or '')[:260]);await snap(g,T+'crew','团本队友卡');await g.ev("__T.quiet()")
    # 直接到第一个首领
    m=ORD[dg][0];await g.ev("__T.on(false)")
    r=await g.ev(E("for(const e of G.units.slice())if(e.team===1&&e.kind!=='boss'&&e.alive)kill(G,e,G.player);G.ev.length=0;G.calm=9;__T.quiet();const b=__T.B('%s'),a=b.arena;__T.party(a.x-Math.min(210,a.r*.55),a.y+80);__T.cam();__T.quiet();__T.frames(5);return [b.mob,b.x|0,b.y|0]"%m));P('到首领',r)
    await asyncio.sleep(.8)
    for k in range(4):await g.ev(E("for(const e of G.units.slice())if(e.team===1&&e.kind!=='boss'&&e.alive)kill(G,e,G.player);G.ev.length=0;G.calm=9;__T.quiet();__T.frames(20);return 1"))
    await g.ev("__T.on(true)");await snap(g,T+'before','首领前')
    await g.ev("__T.on(false)");await pullboss(g,m);r=await g.ev("__T.ff(8,{god:1})");await g.ev("__T.frames(3)");await g.ev("__T.on(true)");P('开打',r,await g.ev("[!!(G.boss&&G.boss.combat),G.boss&&G.boss.mob]"));await snap(g,T+'fight','首领战')
    await meter(g,T)
    b=await g.ev("HUD.retreat&&[HUD.retreat.x+HUD.retreat.w/2,HUD.retreat.y+HUD.retreat.h/2,HUD.retreat.w,HUD.retreat.h]");P('撤退键',b)
    if b:await ltap(g,b[0],b[1],.5);P('撤退弹窗',(await pop(g) or '')[:240],await btn_list(g));await snap(g,T+'retreat','撤退弹窗');await tapsel(g,'#pbtns button',1);await g.ev("(()=>{if(SCREEN!=='play'){PAUSED=false;uiShow('')}return 1})()")
    # 灭团复盘
    await g.ev("__T.on(false)");await g.ev("__T.ff(14)");await g.ev(E("for(const u of G.party)if(u.alive)kill(G,u,G.boss||u);return 1"));r=await g.ev("__T.ff(8)");await g.ev("__T.on(true)");await asyncio.sleep(.6);P('灭团',r,(await pop(g) or '')[:900],await btn_list(g));await snap(g,T+'wipe','团本灭团复盘');await g.pg.evaluate("()=>{const b=document.querySelector('#pbody');b.scrollTop=b.scrollHeight}");await snap(g,T+'wipe2','复盘下半')
    r=await taptxt(g,'开荒册','#pbtns button',0,.6);P('开荒册',r,await btn_list(g));await snap(g,T+'book','灭团后开荒册')
    for i,t in enumerate(('战绩','上次团灭','首杀阵容')):
        r=await taptxt(g,t,'#krPanel button');await snap(g,T+'book%d'%i,'开荒册 '+t)
    r=await taptxt(g,'返回','#pbtns button',0,.6);P('回到复盘',r,(await pop(g) or '')[:80])
    r=await taptxt(g,'复活点','#pbtns button',0,.8);P('重整',r,await g.ev("[SCREEN,G.state,PAUSED,G.party.filter(u=>u.alive).length]"));await snap(g,T+'again','重整后')
    # 打死首领看掷点
    await g.ev("__T.on(false)");await pullboss(g,m)
    r=await g.ev(E("const b=__T.B('%s');if(b&&b.alive)kill(G,b,G.player);return [b&&b.alive]"%m));
    for k in range(6):
        r=await g.ev("__T.ff(6,{god:1})")
        if r and not isinstance(r,dict) and r[0]!='play':break
    await g.ev("__T.on(true)");await asyncio.sleep(.8);P('击杀后',r,(await pop(g) or '')[:200]);await loot(g,T+'a',14);P('分完',await g.ev("[SCREEN,PAUSED]"))
    # 离开团本
    m=await g.ev("[HUD.menu.x,HUD.menu.y]");await ltap(g,*m);await taptxt(g,'设置','.tab');await snap(g,T+'set','团本里设置页')
    for sel,n in (('#marchPace','推进策略'),('#courtPace','王庭策略')):
        r=await tapsel(g,sel)
        if r:P(n,(await pop(g) or '')[:300],await btn_list(g));await snap(g,T+'pace',n);await tapsel(g,'#pbtns button',-1 if False else 0);await g.ev("(()=>{openMenu('set');return 1})()");await asyncio.sleep(.3)
    r=await tapsel(g,'#sback');P('离开团本',r,(await pop(g) or '')[:300],await btn_list(g));await snap(g,T+'leave','离开团本弹窗')
    await faults(g);await bye(g)
async def f_pvp():
    g=await boot2('rich',days=1,**KW)
    await g.ev(E("G=null;enterCity();return 1"));await asyncio.sleep(3);P('城里',await g.ev("[SCREEN,khTownField(G)]"))
    await g.ev("Capital.service('arena')");await asyncio.sleep(.8);P('竞技场页',await g.ev("[SCREEN,!!G]"));await snap(g,T+'a0','竞技场页')
    for i in range(2):await tapsel(g,'#avnew',0,.3)
    await tapsel(g,'#avhelp');await snap(g,T+'a1','竞技场说明');await tapsel(g,'#s-arena .avsk button',3);await snap(g,T+'a2','点技能说明')
    await tapsel(g,'#avgo',0,1.2);await g.ev(T_LIB);P('进场',await g.ev("[SCREEN,G&&G.kind,G&&G.arena.cd]"));await snap(g,T+'a3','倒数')
    await g.ev("__T.on(false)");await g.ev("__T.ff(9)");await g.ev("__T.frames(3)");await g.ev("__T.on(true)");await snap(g,T+'a4','对战中')
    m=await g.ev("[HUD.menu.x,HUD.menu.y]");await ltap(g,*m);P('认输弹窗',(await pop(g) or ''),await btn_list(g));await snap(g,T+'a5','认输弹窗');await taptxt(g,'接着打','#pbtns button')
    await g.ev("__T.on(false)");await g.ev(E("kill(G,G.arena.b,G.player);return 1"));r=await g.ev("__T.ff(8)");P('赢',r);await g.ev("__T.on(true)");await asyncio.sleep(.5);P((await pop(g) or ''),await btn_list(g));await snap(g,T+'a6','竞技场结算赢')
    await taptxt(g,'再来一场','#pbtns button',0,1);await g.ev("__T.on(false)");await g.ev("__T.ff(4)");await g.ev(E("kill(G,G.player,G.arena.b);return 1"));r=await g.ev("__T.ff(8)");await g.ev("__T.on(true)");await asyncio.sleep(.5);P('输',(await pop(g) or ''),await btn_list(g));await snap(g,T+'a7','竞技场结算输')
    await taptxt(g,'回主城','#pbtns button',0,3.5);P('回城',await g.ev("[SCREEN,khTownField(G)]"))
    await g.ev("Capital.service('battle')");await asyncio.sleep(.8);P('战场页',await g.ev("[SCREEN,!!G]"),(await g.pg.evaluate("()=>document.querySelector('#s-bg').innerText.replace(/\\n+/g,' / ').slice(0,600)")));await snap(g,T+'b0','战场页')
    bs=await g.pg.evaluate("()=>[...document.querySelectorAll('#s-bg button')].filter(e=>e.offsetParent).map(e=>[e.id,e.innerText.trim(),Math.round(e.getBoundingClientRect().width),Math.round(e.getBoundingClientRect().height)])");P(bs)
    for b in bs[:10]:
        if b[1] and not re.search('开|进|回|离',b[1]):await taptxt(g,b[1],'#s-bg button');await snap(g,T+'b0_'+str(bs.index(b)),'战场页点'+b[1])
    r=await tapsel(g,'#s-bg .big',0,1.5);P('进战场',r,await g.ev("[SCREEN,G&&G.kind]"));await snap(g,T+'b1','战场出生');await g.ev("__T.on(false)");await g.ev("(()=>{setAuto(true);return 1})()");await g.ev("__T.ff(40)");await g.ev("__T.frames(3)");await g.ev("__T.on(true)");await snap(g,T+'b2','战场打着')
    q=await g.ev("BGUI.map&&[BGUI.map.x+BGUI.map.w/2,BGUI.map.y+BGUI.map.h/2,BGUI.map.w,BGUI.map.h]");P('战场小地图',q)
    if q:await ltap(g,q[0],q[1],.5);await snap(g,T+'b3','战场大地图');await ltap(g,LWH(g)[0]/2,LWH(g)[1]-8)
    m=await g.ev("[HUD.menu.x,HUD.menu.y]");await ltap(g,*m);P('离开弹窗',(await pop(g) or ''),await btn_list(g));await snap(g,T+'b4','战场离开弹窗');await tapsel(g,'#pbtns button',0)
    await g.ev("__T.on(false)")
    for k in range(20):
        r=await g.ev("__T.ff(60)")
        if r and not isinstance(r,dict) and r[0]!='play':break
    await g.ev("__T.on(true)");await asyncio.sleep(.6);P('战场结算',r,(await pop(g) or '')[:900],await btn_list(g));await snap(g,T+'b5','战场结算');await tapsel(g,'#pbtns button',1,3);P(await g.ev("[SCREEN,khTownField(G)]"))
    await faults(g);await bye(g)
def LWH(g):return (g.w,g.h)
F={'five':f_five,'ks':f_ks,'raid':f_raid,'tq':lambda:f_raid('tianqing',True),'night':lambda:f_raid('night',False),'pvp':f_pvp}
asyncio.run(F[SCENE]())
