# 补测二：extra2.py 场景 [宽 高 引擎]
from flib import *
A=sys.argv[1:];SCENE=A[0];W=int(A[1]) if len(A)>1 else 844;H=int(A[2]) if len(A)>2 else 390;ENG=A[3] if len(A)>3 else 'chrome'
KW=dict(w=W,h=H,engine=ENG,dpr=1.5 if W<1000 else 1.2)
T='%s%d%s_'%(SCENE,W,'k' if ENG=='webkit' else '')
HITS="MET.hits.map(h=>[h.k,h.value,Math.round(h.x),Math.round(h.y),Math.round(h.w),Math.round(h.h)])"
async def hit(g,k,i=0,val=None):
    L=[h for h in (await g.ev(HITS) or []) if h[0]==k and (val is None or h[1]==val)]
    if len(L)<=i:return None
    h=L[i];await ltap(g,h[2]+h[4]/2,h[3]+h[5]/2,.35);return h
async def f_meter():
    g=await boot2('rich',days=1,**KW);await five(g,'xiong');await asyncio.sleep(2);await g.ev(T_LIB);await g.ev("__T.on(false)");await g.ev("(()=>{setAuto(true);return 1})()")
    await g.ev("window.__keep=g=>{for(const u of g.units)if(u.team===1&&u.alive)u.hp=u.hpMax};1");await g.ev("__T.ff(60,{god:1,each:window.__keep,stop:g=>g.units.some(u=>u.team===1&&u.combat)})");await g.ev("__T.ff(9,{god:1,each:window.__keep})");await g.ev("__T.frames(3)");await g.ev("__T.on(true)")
    b=await g.ev("HUD.meterToggle&&[HUD.meterToggle.x,HUD.meterToggle.y,HUD.meterToggle.w,HUD.meterToggle.h]");P('统计键',b);await ltap(g,b[0]+b[2]/2,b[1]+b[3]/2,.5);n=[]
    async def s(x,l):
        await g.ev(E("for(const u of G.units)if(u.team===1&&u.alive)u.hp=u.hpMax;for(const u of G.party)u.hp=u.hpMax;return 1"));await g.shot(T+x,86,dict(x=0,y=0,width=W*.62,height=H*.78));n.append(T+x);P(x,l,J(await g.ev(HITS))[:420])
    for i,t in enumerate(('本场','全程','治疗','失误')):
        r=await hit(g,'tab',0,i);await s('t%d'%i,t);d=await hit(g,'detail',1)
        if d:await s('t%dd'%i,t+' 单人');P('返回',await hit(g,'back'))
    P('翻到上一场',await hit(g,'tab',0,0),await hit(g,'fight',0));await s('fight','选场次');P('翻页',await hit(g,'page'));await s('page','翻页');P('清零',await hit(g,'reset'));await s('reset','清零后');P('关闭',await hit(g,'close'),await g.ev("MET.open"))
    await asyncio.sleep(.3);b=await g.ev("HUD.meterToggle&&[HUD.meterToggle.x,HUD.meterToggle.y,HUD.meterToggle.w,HUD.meterToggle.h]");P('关掉后统计键还在',b);await ltap(g,b[0]+b[2]/2,b[1]+b[3]/2,.4);P('再点开',await g.ev("MET.open"));sheet(n,'S_'+T,3,w=520,q=80)
    for x in n:os.remove(os.path.join(OUT,x+'.jpg'))
    await faults(g);await bye(g)
async def f_wipe5():
    g=await boot2('rich',days=1,**KW);await five(g,'xiong');await asyncio.sleep(2);await g.ev(T_LIB)
    await g.ev("__T.on(false)");await g.ev("(()=>{setAuto(true);return 1})()");await g.ev("__T.ff(60,{god:1,stop:g=>g.units.some(u=>u.team===1&&u.combat)})");await g.ev("__T.ff(5,{god:1})");await g.ev("(()=>{setAuto(false);return 1})()");await g.ev("__T.frames(2)");await g.ev("__T.on(true)");await asyncio.sleep(.2)
    b=await g.ev("HUD.retreat&&[HUD.retreat.x+HUD.retreat.w/2,HUD.retreat.y+HUD.retreat.h/2,HUD.retreat.w,HUD.retreat.h]");P('放弃键',b)
    if b:await ltap(g,b[0],b[1],.5);P('放弃弹窗',await pop(g),await btn_list(g));await snap(g,T+'giveup','放弃弹窗');await taptxt(g,'继续战斗','#pbtns button',0,.4);P('继续',await g.ev("[SCREEN,PAUSED]"))
    await g.ev("__T.on(false)");await g.ev(E("for(const u of G.party)if(u.alive)kill(G,u,G.units.find(e=>e.team===1&&e.alive)||u);return 1"));await g.ev("__T.ff(6)");await g.ev("__T.on(true)");await asyncio.sleep(.5);P('团灭',(await pop(g) or '')[:500],await btn_list(g));await snap(g,T+'wipe','五人本团灭')
    P('原因露出来了吗',J(await g.pg.evaluate("()=>{const b=document.querySelector('#pbody'),n=[...b.querySelectorAll('.note')].find(e=>/倒在了/.test(e.innerText));if(!n)return null;const r=n.getBoundingClientRect(),q=b.getBoundingClientRect();return {露出:r.bottom<=q.bottom+1,离框底:Math.round(q.bottom-r.bottom),滚动高:b.scrollHeight,框高:b.clientHeight}}")))
    await g.pg.evaluate("()=>{const b=document.querySelector('#pbody');b.scrollTop=b.scrollHeight}");await taptxt(g,'本区重试','#pbtns button',0,.6);P('重试',await g.ev("[SCREEN,G.state,G.party.filter(u=>u.alive).length]"))
    await g.ev("__T.on(false)");await g.ev("__T.ff(2)");await g.ev(E("for(const u of G.party)if(u.alive)kill(G,u,G.units.find(e=>e.team===1&&e.alive)||u);return 1"));await g.ev("__T.ff(6)");await g.ev("__T.on(true)");await asyncio.sleep(.5);P('第二次团灭一打开滑到哪',await g.pg.evaluate("()=>[document.querySelector('#pbody').scrollTop,document.querySelector('#pbody').scrollHeight]"));await snap(g,T+'wipe_b','第二次团灭')
    await taptxt(g,'离开副本','#pbtns button',0,3);P('离开',await g.ev("[SCREEN,G&&khTownField(G)]"));await snap(g,T+'home','回主城');await faults(g);await bye(g)
async def f_paldel():
    g=await boot2('rich',days=3,**KW);await city(g);await tapsel(g,'#kh-friends',0,.6)
    i=await g.ev("(()=>{const p=khPals();return [...document.querySelectorAll('.kp-row')].findIndex(r=>p.includes(+r.dataset.pal))})()");n0=await g.ev("khPals().length");await tapsel(g,'.kp-row',i,.3);await tapsel(g,'.kp-more',0,.3);await snap(g,T+'menu','好友菜单');r=await taptxt(g,'删除好友','.kp-menu button',0,.6);P('删',r,await pop(g),await btn_list(g));await snap(g,T+'del','删除好友弹窗');await taptxt(g,'取消','#pbtns button',0,.5);P('取消后',await g.ev("[SCREEN,khPals().length]"),n0)
    await tapsel(g,'.kp-more',0,.3)
    if not await g.pg.evaluate("()=>!!document.querySelector('.kp-menu')"):await tapsel(g,'.kp-more',0,.3)
    await taptxt(g,'删除好友','.kp-menu button',0,.6);await taptxt(g,'删除好友','#pbtns button',0,.6);P('确认后',await g.ev("[SCREEN,khPals().length]"),n0,await g.pg.evaluate("()=>document.querySelector('.kp-head .kp-name')?.innerText"));await snap(g,T+'after','删掉以后')
    # 新好友申请条
    await g.ev(E("const W=SAVE.soc;const p=W.P.find(p=>p.f===CH.fac&&p.n!==CH.name&&!khPals().includes(p.i));CH.khPalAsk=[{i:p.i,t:socNow()}];$('#s-bonds').remove();khBondsOpen();return 1"));await asyncio.sleep(.4);await snap(g,T+'ask','有人想加你');await taptxt(g,'忽略','.kp-prompt button',0,.4);P('忽略后',await g.ev("[CH.khPalAsk.length]"));await faults(g);await bye(g)
async def f_walk():
    """每张区域图点一个不是当前的地点：关图、开走、真的动了"""
    g=await boot2('rich',days=1,**KW)
    async def one(nm):
        await g.ev(E("RegionAtlas.open();return 1"));await asyncio.sleep(.8);p0=await g.ev("[G.player.x,G.player.y]")
        i=await g.pg.evaluate("()=>{const L=[...document.querySelectorAll('#s-region .ra-row')];const k=L.findIndex(r=>!r.classList.contains('ra-task')&&!r.classList.contains('ra-here')&&!r.querySelector('.ra-person'));return k}")
        r=await g.pg.evaluate("i=>{const b=document.querySelectorAll('#s-region .ra-row')[i].querySelector('button');b.scrollIntoView({block:'nearest'});const r=b.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,b.innerText.replace(/\\s+/g,' ')]}",i);await g.tap(r[0],r[1]);await asyncio.sleep(3.2);p1=await g.ev("[G.player.x,G.player.y]");s=await g.ev("SCREEN")
        P('走',nm,r[2],'屏',s,'挪了',round(math.hypot(p1[0]-p0[0],p1[1]-p0[1])))
        # 直接点图上一处
        await g.ev(E("RegionAtlas.open();return 1"));await asyncio.sleep(.6);q=await g.pg.evaluate("()=>{const r=document.querySelector('#s-region canvas').getBoundingClientRect();return [r.x,r.y,r.width,r.height]}");await g.tap(q[0]+q[2]*.62,q[1]+q[3]*.55);await asyncio.sleep(.5);P('  点图中间',await g.ev("SCREEN"),await g.pg.evaluate("()=>document.querySelector('.ra-hint')?.textContent"))
        if await g.ev("SCREEN")=='region':await tapsel(g,'.ra-close',0,.3)
    for z in ('bell','sun','pine','peach','waste'):await south(g,z);await asyncio.sleep(1);await one(z)
    await marsh(g,'reed');await asyncio.sleep(1);await one('青岚泽');await marsh(g,'sub',2);await asyncio.sleep(1);await one('水下')
    for z in ('youshan','zhuolu'):await ridge(g,z);await asyncio.sleep(1);await one(z)
    await faults(g);await bye(g)
async def f_shops():
    """各处能买东西的人：点开看卖什么"""
    g=await boot2('rich',days=1,**KW);await g.ev(E("CH.pot=3;return 1"))
    await city(g)
    for z in ('bell','sun'):
        if z=='sun':await south(g,'sun');await asyncio.sleep(1.2)
        r=await g.ev("Capital.service('market')");await asyncio.sleep(.8);P(z,await g.ev("SCREEN"),await g.pg.evaluate("()=>document.querySelector('.scr.on')?.innerText.replace(/\\n+/g,' / ').slice(0,300)"));await snap(g,T+z,'军需官 '+z)
        r=await tapsel(g,'[data-buy="5"]',0,.4);P('买5瓶',r,await g.ev("[CH.pot,CH.gold]"));r=await tapsel(g,'[data-sell]',0,.4);P('卖杂物',r,await g.ev("[CH.bag.length,CH.gold]"));await snap(g,T+z+'2','买卖后');await tapsel(g,'#nclose',0,1)
    await faults(g);await bye(g)
async def f_misc():
    # 双指缩放、没公会的人的资料卡、会员装备页、升英雄、扩容、背包满掷点
    g=await boot2('rich',days=2,**KW);await south(g,'pine');await asyncio.sleep(1);await g.ev(E("RegionAtlas.open();return 1"));await asyncio.sleep(.8)
    r=await g.pg.evaluate('''()=>{const c=document.querySelector('#s-region canvas'),r=c.getBoundingClientRect(),cx=r.x+r.width/2,cy=r.y+r.height/2;const f=(k,id,x,y)=>c.dispatchEvent(new PointerEvent('pointer'+k,{pointerId:id,pointerType:'touch',clientX:x,clientY:y,bubbles:true,cancelable:true}));f('down',1,cx-30,cy);f('down',2,cx+30,cy);for(let i=1;i<=10;i++){f('move',1,cx-30-6*i,cy);f('move',2,cx+30+6*i,cy)}f('up',1,cx-90,cy);f('up',2,cx+90,cy);return 1}''');await asyncio.sleep(.4);await snap(g,T+'pinch','双指放大');await tapsel(g,'#s-region .ra-close',0,.4)
    await city(g);await g.ev(E("G=null;openSoc('w');return 1"));await asyncio.sleep(.4);r=await g.ev(E("const W=SAVE.soc;const p=W.P.find(p=>p.f===CH.fac&&!socGuildOf(p)&&p.n!==CH.name);if(!p)return null;socCard(p.i);return p.n"));await asyncio.sleep(.4);P('没公会的人',r,await g.pg.evaluate("()=>document.querySelector('#soc-card').innerText.replace(/\\n+/g,' / ')"));await snap(g,T+'card','没公会的资料卡');r=await taptxt(g,'邀请','#soc-card button',0,.5);P('点邀请',r,await g.pg.evaluate("()=>[document.querySelector('#kh-invite')?.innerText.replace(/\\n+/g,' / ')]"));await snap(g,T+'invite','邀请入会确认')
    await g.ev(E("document.querySelector('#kh-invite')?.remove();document.querySelector('#soc-card')?.classList.remove('on');openSoc('g');return 1"));await asyncio.sleep(.3);await tapsel(g,'.gmr[data-who]',0,.3);await taptxt(g,'看装备','#soc-card button',0,.4);await snap(g,T+'mgear','会员装备');await g.pg.evaluate("()=>{const e=[...document.querySelectorAll('#soc-card *')].find(e=>e.scrollHeight>e.clientHeight+20&&/auto|scroll/.test(getComputedStyle(e).overflowY));if(e)e.scrollTop=9999}");await snap(g,T+'mgear2','会员装备下半');await tapsel(g,'#soc-card summary',0,.3);await snap(g,T+'mgear3','橙装成长展开')
    await g.ev(E("document.querySelector('#soc-card')?.classList.remove('on');CH.khDust=500;CH.dust=500;return 1"))
    for k,l in (('hero','升英雄'),('buy','扩容与其他')):await g.ev(E("khWorkshop('%s');return 1"%k));await asyncio.sleep(.35);P(l,(await pop(g) or '')[:500],await btn_list(g));await snap(g,T+k,l)
    r=await tapsel(g,'[data-forge="tidy"]',0,.3);await tapsel(g,'#pbody input',1,.2);P('勾选后',await btn_list(g));await taptxt(g,'分解','#pbtns button',0,.4);P('分解确认',await pop(g),await btn_list(g));await snap(g,T+'conf','分解确认');await faults(g);await bye(g)
F={'misc':f_misc,'meter':f_meter,'wipe5':f_wipe5,'paldel':f_paldel,'walk':f_walk,'shops':f_shops}
asyncio.run(F[SCENE]())
