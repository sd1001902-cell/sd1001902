# 主城入口真点：每个入口点开→看→关掉→还在原地；连点、快速切、切后台；地图
from lib2 import *
A=sys.argv[1:];SCENE=A[0];W=int(A[1]) if len(A)>1 else 844;H=int(A[2]) if len(A)>2 else 390;ENG=A[3] if len(A)>3 else 'chrome'
KW=dict(w=W,h=H,engine=ENG,dpr=1.5 if W<1000 else 1.2)
T='%s%d%s_'%(SCENE,W,'k' if ENG=='webkit' else '')
P=print
WHERE="[SCREEN,!!G,G&&G.pine?[G.pine.zone,Math.round(G.pine.p.x),Math.round(G.pine.p.y)]:null,PAUSED]"
async def gocity(g):
    await g.ev(E("G=null;enterCity();return 1"));r=await wait(g,"SCREEN==='play'&&!!G&&khTownField(G)?1:0",40);await asyncio.sleep(1.2);return r
CLOSE={'chat':'#sx','g':'#sx','kh-friends':'.kp-close','mount':('#pbtns button','返回'),'collection':'.khJ header button:last-child','stone':'#s-meet [data-ms-act="back"]'}
async def f_entry(state='rich',lv=40):
    g=await boot2(state,days=3,lv=lv,**KW);P('进城',await gocity(g));await snap(g,T+'city','主城')
    bar=await g.pg.evaluate("()=>[...document.querySelectorAll('#cbar .btn')].map(b=>{const r=b.getBoundingClientRect();return [b.dataset.k||b.id||b.className,b.innerText.trim(),Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height),b.classList.contains('dot')]})");P('底栏',J(bar))
    wk=await g.pg.evaluate("()=>[...document.querySelectorAll('#khWeek button')].map(b=>{const r=b.getBoundingClientRect();return [b.innerText.replace(/\\s+/g,' '),Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)]})");P('周进度',J(wk))
    p0=await g.ev(WHERE);P('原地',p0)
    ENT=[('聊天','#cbar .socb','#sx',None),('好友','#kh-friends','.kp-close',None),('公会','#cbar .socb2','#sx',None),('坐骑','#cbar [data-k="mount"]','#pbtns button','返回'),('收藏','#cbar [data-k="collection"]','.khJ header button:last-child',None),('集合石','#cbar [data-k="stone"]','#s-meet [data-ms-act="back"]',None),('消息条','#soc-strip','#sx',None)]
    for i in range(len(wk)):ENT.append(('周进度%d'%i,'#khWeek [data-week="%d"]'%i,['#s-meet [data-ms-act="back"]','.khJ header button:last-child'],None))
    for n,sel,cl,txt in ENT:
        t0=time.time();r=await tapsel(g,sel,0,.1)
        for k in range(40):
            s=await g.ev("SCREEN")
            if s!='play':break
            await asyncio.sleep(.05)
        dt=time.time()-t0;await asyncio.sleep(.5);s=await g.ev(WHERE);await snap(g,T+'e_'+n,n);
        ok=None
        for c in (cl if isinstance(cl,list) else [cl]):
            ok=await tapsel(g,c,0,.3,txt)
            if ok:break
        r2=await wait(g,"SCREEN==='play'&&!!G&&khTownField(G)?1:0",20);await asyncio.sleep(.6);e=await g.ev(WHERE);P('入口',n,'点',r and r[4],'开了',s,'约%.2f秒'%dt,'关',ok and ok[4],'回来',r2,e,'原地' if e and p0 and e[2]==p0[2] else '挪了')
        if not r2:P('!! 没回到主城',n,await g.ev("[SCREEN,!!G]"));await gocity(g)
    # 四个接待员：走过去点
    for kind in('arena','market','dungeon','battle'):
        q=await g.ev("(()=>{const n=Capital.locals().find(a=>a.kind==='%s');return n&&W2S(n.x*G.pine.K,(n.y-18)*G.pine.KY).concat(n.name)})()"%kind)
        if not q:continue
        await ltap(g,q[0],q[1],.9);s=await g.ev("SCREEN");await snap(g,T+'n_'+kind,q[2]);P('接待员',q[2],'→',s,(await pop(g) or '')[:160])
        for sel,t in (('#avback',None),('#bgback',None),('#nclose',None),('#s-pop.on #pbtns button','返回'),('#s-pop.on #pbtns button','知道了'),('.ssClose',None)):
            r=await tapsel(g,sel,0,.3,t)
            if r:break
        r2=await wait(g,"SCREEN==='play'&&!!G&&khTownField(G)?1:0",20);await asyncio.sleep(.6);P('  关',r and r[4],'回来',r2,await g.ev(WHERE))
        if not r2:await gocity(g)
    await faults(g);await bye(g)
async def f_fast():
    """连点、快速切页、点空白、切后台"""
    g=await boot2('rich',days=2,**KW);await gocity(g)
    pos={}
    for k,sel in (('聊天','#cbar .socb'),('好友','#kh-friends'),('公会','#cbar .socb2'),('坐骑','#cbar [data-k="mount"]'),('收藏','#cbar [data-k="collection"]'),('集合石','#cbar [data-k="stone"]')):
        r=await g.pg.evaluate("s=>{const e=document.querySelector(s);const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}",sel);pos[k]=r
    for k,(x,y) in pos.items():      # 同一处连点五下（底栏位置在新页面上可能正好压着别的键）
        for i in range(5):await g.tap(x,y);await asyncio.sleep(.09)
        await asyncio.sleep(.7);s=await g.ev(WHERE);await snap(g,T+'x5_'+k,'连点五下 '+k);P('连点',k,s,(await pop(g) or '')[:80]);await gocity(g)
    for a,b in (('聊天','好友'),('公会','收藏'),('坐骑','集合石'),('集合石','聊天')):
        await g.tap(*pos[a]);await asyncio.sleep(.03);await g.tap(*pos[b]);await asyncio.sleep(1);P('两个键几乎同时',a,b,await g.ev(WHERE),await g.pg.evaluate("()=>[...document.querySelectorAll('.scr.on')].map(e=>e.id)"));await gocity(g)
    # 点空白会不会误关
    for k,ex in (('聊天',''),('好友',''),('坐骑',''),('收藏',''),('集合石','')):
        await g.tap(*pos[k]);await asyncio.sleep(.8);s0=await g.ev("SCREEN");await g.tap(3,H/2);await asyncio.sleep(.4);P('点空白',k,s0,'→',await g.ev("SCREEN"));await gocity(g)
    # 切后台 2 秒 / 40 秒再回来
    HID="v=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>v});Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>v?'hidden':'visible'});document.dispatchEvent(new Event('visibilitychange'))}"
    for k in ('城里','聊天','好友','公会','坐骑','收藏','集合石'):
        if k!='城里':await g.tap(*pos[k]);await asyncio.sleep(.8)
        s0=await g.ev(WHERE)
        for off,nm in ((2,'2秒'),(45,'45秒'),(1200,'20分钟')):
            await g.pg.evaluate(HID,True);await asyncio.sleep(.5);await g.ev("window.__off+=%d;1"%(off*1000));await g.pg.evaluate(HID,False);await asyncio.sleep(1.2);s=await g.ev(WHERE);P('切后台',k,nm,s0,'→',s,(await pop(g) or '')[:120])
            if s and s[0]=='pop':await snap(g,T+'bg_'+k+nm,'切后台回来 '+k+nm);await tapsel(g,'#pbtns button',0,.8);P('   点掉以后',await g.ev(WHERE))
        await gocity(g)
    # Esc / 返回键
    for k in pos:
        await g.tap(*pos[k]);await asyncio.sleep(.7);await g.pg.keyboard.press('Escape');await asyncio.sleep(.5);P('Esc',k,await g.ev("SCREEN"));await gocity(g)
    await faults(g);await bye(g)
async def reg(g,nm):
    r=await g.ev(E("RegionAtlas.open();return SCREEN"));await asyncio.sleep(1.2);a=await snap(g,nm,'区域地图');d=await g.pg.evaluate("()=>{const q=s=>document.querySelector('#s-region '+s);const L=[...document.querySelectorAll('#s-region .ra-row')].map(e=>e.innerText.replace(/\\s+/g,' '));const c=q('canvas').getBoundingClientRect();return {title:q('h2').textContent,rows:L,canvas:[Math.round(c.width),Math.round(c.height)],tools:[...document.querySelectorAll('#s-region .ra-tools button,#s-region header button')].map(e=>{const r=e.getBoundingClientRect();return [e.innerText.trim()||e.getAttribute('aria-label'),Math.round(r.width),Math.round(r.height)]})}}")
    P('区域图',nm,J(d));return d
async def f_maps(which='1'):
    g=await boot2('rich',days=1,**KW)
    async def ops(nm):
        for i,t in enumerate(('缩小','放大','复位','纯图')):
            n=1 if t!='放大' else 2
            for _ in range(n):await tapsel(g,'#s-region .ra-tools button',i,.25)
            if t in('放大','纯图'):await snap(g,nm+'_'+t,t)
        await tapsel(g,'#s-region .ra-close');P('关图',await g.ev("[SCREEN,PAUSED]"))
    if which=='1':
        for z in('bell','sun','pine','peach','waste','hollow'):
            r=await south(g,z)
            if isinstance(r,dict):P(z,r)
            await asyncio.sleep(1);await reg(g,T+'r_'+z);await ops(T+'r_'+z)
        # 地点行点一下会走过去
        await south(g,'pine');await asyncio.sleep(1);await g.ev(E("RegionAtlas.open();return 1"));await asyncio.sleep(.8);r=await tapsel(g,'#s-region .ra-row button',1,1.2);P('点地点',r,await g.ev("[SCREEN,G.pine.trip&&1,G.pine.road&&G.pine.road.length]"));await snap(g,T+'walk','点地点以后')
        await g.ev(E("WorldAtlas.open();return 1"));await asyncio.sleep(1);await snap(g,T+'world','世界地图');P('世界图',J(await g.pg.evaluate("()=>[...document.querySelectorAll('#s-world button')].map(e=>{const r=e.getBoundingClientRect();return [e.innerText.replace(/\\s+/g,' '),Math.round(r.width),Math.round(r.height),e.className]})")))
        await tapsel(g,'.wa-local',0,1);P('当前区域键',await g.ev("SCREEN"));await tapsel(g,'#s-region .ra-world',0,.8);P('世界地图键',await g.ev("SCREEN"));r=await tapsel(g,'[data-warp="peach"]',0,3);P('点桃溪村',r,await g.ev(WHERE));await snap(g,T+'warp','传送以后')
    else:
        for z,i in (('bridge',None),('reed',None),('sub',2)):
            await marsh(g,z,i);await asyncio.sleep(1.5);await reg(g,T+'r_marsh_'+z);await ops(T+'r_marsh_'+z)
        for z in('youshan','zhuolu'):
            await ridge(g,z);await asyncio.sleep(1.5);await reg(g,T+'r_'+z);await ops(T+'r_'+z)
        await g.ev(E("WorldAtlas.open();return 1"));await asyncio.sleep(1);await snap(g,T+'world','世界地图（在涿鹿）');await tapsel(g,'.wa-close')
    await faults(g);await bye(g)
async def f_low():
    """低级新号：各等级看锁着的入口怎么说"""
    g=await boot2('new',lv=1,**KW)
    for lv in (1,8,12,25):
        await g.ev(E("CH.lv=%d;CH.xp=0;saveGame();return 1"%lv));await gocity(g);await snap(g,T+'c%d'%lv,'%d级主城'%lv)
        for n,sel in (('集合石','#cbar [data-k="stone"]'),('公会','#cbar .socb2'),('好友','#kh-friends'),('坐骑','#cbar [data-k="mount"]'),('收藏','#cbar [data-k="collection"]')):
            r=await tapsel(g,sel,0,.9);s=await g.ev(WHERE);t=await g.pg.evaluate("()=>{const e=document.querySelector('#khToast.visible');const m=document.querySelector('.pineModal:not([hidden]),.ssBox');return [e&&e.textContent,m&&m.innerText.replace(/\\n+/g,' / ').slice(0,200)]}")
            P(lv,'级',n,s,t,(await pop(g) or '')[:120]);await snap(g,T+'c%d_%s'%(lv,n),'%d级 %s'%(lv,n));await gocity(g)
        for kind in('arena','market','dungeon','battle'):
            q=await g.ev("(()=>{const n=Capital.locals().find(a=>a.kind==='%s');return n&&W2S(n.x*G.pine.K,(n.y-18)*G.pine.KY).concat(n.name)})()"%kind)
            await ltap(g,q[0],q[1],.8);t=await g.pg.evaluate("()=>{const e=document.querySelector('#khToast.visible');const m=document.querySelector('.ssBox');return [e&&e.textContent,m&&m.innerText.replace(/\\n+/g,' / ').slice(0,260)]}");P(lv,'级',q[2],await g.ev("SCREEN"),t,await g.ev("(()=>{const q=G&&G.pine&&G.pine.toastText;return FX.toast&&FX.toast.s})()"));await g.shot(T+'n%d_%s'%(lv,kind),80);await gocity(g)
    await faults(g);await bye(g)
F={'entry':f_entry,'fast':f_fast,'maps1':lambda:f_maps('1'),'maps2':lambda:f_maps('2'),'low':f_low}
asyncio.run(F[SCENE]())
