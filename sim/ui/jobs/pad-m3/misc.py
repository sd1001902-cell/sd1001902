# 杂项：misc.py 宽 高 段 [dpr] [内核]
from pcom import *
LUM=E("""const c=window.__lc||(window.__lc=document.createElement('canvas'));c.width=40;c.height=28;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(CV,0,0,40,28);const d=x.getImageData(0,0,40,28).data;let s=0,b=0;for(let i=0;i<d.length;i+=4){const v=(d[i]+d[i+1]+d[i+2])/3;s+=v;if(v<14)b++}return [Math.round(s/1120),Math.round(b/11.2)]""")
async def line(g,name,op,sec=14):      # 从点下去开始，每 0.25 秒看一眼画布亮不亮、网页部分出没出来
    t0=time.time();r=await g.ev(op);out=[];first=None;ui=None;shots=0
    while time.time()-t0<sec:
        t=time.time()-t0;l=await g.ev(LUM);s=await g.ev("[SCREEN,!!G,document.querySelector('#s-city.on')?1:0,document.querySelector('.scr.on')?.id||'',!!document.querySelector('#qloading')]")
        out.append([round(t,2),l,s]);dark=isinstance(l,list) and l[1]>88
        if s and s[0]=='play' and dark and shots<1 and t>.6:shots+=1;await g.shot('%s_黑_%s'%(g.eng,name),80)
        if first is None and isinstance(l,list) and not dark and s and s[0]=='play':first=round(t,2)
        if first and t>first+1.5:break
        await asyncio.sleep(.25)
    dk=[o for o in out if isinstance(o[1],list) and o[1][1]>88 and o[2] and o[2][0]=='play']
    print(g.eng,name,'场景界面出来到画面亮：黑着的时刻',[o[0] for o in dk][:30],'| 第一次亮',first,'| 头几条',J(out[:5])[:300],flush=True)
async def seg_black(g):
    await line(g,'主城',E("G=null;enterCity();return SCREEN"));await line(g,'再进主城',E("G=null;enterCity();return SCREEN"))
    await line(g,'荒原',E("South.enter('waste');return SCREEN"));await line(g,'五人本',E("G=null;uiShow('');enterDungeon('ruins');return SCREEN"));await line(g,'秘境',E("G=null;uiShow('');ksLaunch('xiong',12,{aff:['taotie'],own:true,pre:true},null);return SCREEN"),25)
    await line(g,'青岚泽',E("G=null;enterCity();return SCREEN"),6);await line(g,'青岚泽',E("QL.enter('bridge');return SCREEN"),25);await line(g,'幽都山',E("Ridge.QL.enter('youshan');return SCREEN"),30)
    await line(g,'战场',E("G=null;uiShow('');enterBg();return SCREEN"));await line(g,'竞技场',E("G=null;uiShow('');enterArena();return SCREEN"))
# 声音：没碰过、碰一下、切后台、回来、被打断
async def seg_audio(g):
    A="[!!AC,AC&&AC.state,SND_ON,KHS.key,KHS.desired,!!KHS.voice,KHS.err,AC&&+AC.currentTime.toFixed(2)]"
    await g.ev("(()=>{SAVE.set.snd=1;SND_ON=true;return 1})()");print(g.eng,'没碰过',await g.ev(A))
    await g.tap(W/2,H*.4);await asyncio.sleep(1.5);print(g.eng,'碰一下',await g.ev(A))
    await city(g);await g.tap(W*.3,H*.3);await asyncio.sleep(5);print(g.eng,'主城 5 秒',await g.ev(A))
    H1="v=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>v});Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>v?'hidden':'visible'});document.dispatchEvent(new Event('visibilitychange'))}"
    await g.pg.evaluate(H1,True);await asyncio.sleep(1.5);print(g.eng,'切后台',await g.ev(A),await g.ev("[SCREEN,PAUSED,khSuspended]"))
    await g.pg.evaluate(H1,False);await asyncio.sleep(1.5);print(g.eng,'回来',await g.ev(A),await g.ev("[SCREEN,PAUSED,khSuspended]"))
    await g.ev("(()=>{AC.suspend();return 1})()");await asyncio.sleep(1);print(g.eng,'系统把声音停了',await g.ev(A));await g.tap(W*.4,H*.4);await asyncio.sleep(1);print(g.eng,'碰一下以后',await g.ev(A))
    # 假装是 iOS 的 interrupted：resume 先失败一次
    await g.ev("(()=>{const o=AC.resume.bind(AC);let n=0;window.__rs=0;AC.resume=()=>{window.__rs++;return n++?o():Promise.reject(new DOMException('x','InvalidStateError'))};AC.suspend();return 1})()");await asyncio.sleep(.6)
    await g.tap(W*.45,H*.4);await asyncio.sleep(.8);print(g.eng,'第一次恢复被拒',await g.ev("[AC.state,window.__rs]"));await g.tap(W*.5,H*.4);await asyncio.sleep(.8);print(g.eng,'再碰一下',await g.ev("[AC.state,window.__rs]"))
    r=await g.pg.evaluate("""()=>{const t=x=>document.createElement('audio').canPlayType(x);return {mp3:t('audio/mpeg'),m4a:t('audio/mp4; codecs="mp4a.40.2"'),ogg:t('audio/ogg; codecs="vorbis"'),opus:t('audio/ogg; codecs="opus"')}}""");print(g.eng,'能放的格式',r,'下过的声音文件',sorted({x[0].rsplit('.',1)[-1]+':'+str(x[2]) for x in g.reqs if 'audio' in x[0]}))
# 存储：本地存档、备份库、配额
async def seg_store(g):
    print(g.eng,'存一次',await g.ev("[saveGame(),Object.keys(localStorage).map(k=>[k,localStorage[k].length])]"))
    print(g.eng,'备份库',await g.pg.evaluate("""async()=>{const ev=window.__ev;try{const a=await ev("khArchivePut('manual:test',{a:1})");const L=await ev('khArchiveList()');return {put:a===undefined?'ok':a,list:(L||[]).map(x=>x.k),dbs:indexedDB.databases?(await indexedDB.databases()).map(d=>d.name):'不支持'}}catch(e){return String(e)}}"""))
    print(g.eng,'配额',await g.pg.evaluate("""async()=>{try{const e=await navigator.storage.estimate();return [e.quota,e.usage,navigator.storage.persisted?await navigator.storage.persisted():'没有',!!navigator.storage.persist]}catch(e){return '没有 '+e}}"""))
    await g.pg.reload();await g.pg.wait_for_function('!!window.__ev',timeout=60000);await asyncio.sleep(1);print(g.eng,'重开后角色',await g.ev("SAVE.chars.map(c=>c.name+c.lv)"),await g.ev("$('#khGo').textContent"))
    # 存满：localStorage 抛错
    await g.ev("(()=>{const o=Storage.prototype.setItem;Storage.prototype.setItem=function(){throw new DOMException('q','QuotaExceededError')};window.__o=o;return 1})()");print(g.eng,'存满时',await g.ev("saveGame()"));await asyncio.sleep(.6);await P(g,'存满提示');await g.ev("(()=>{Storage.prototype.setItem=window.__o;return saveGame()})()")
    print(g.eng,'离线那行写着',await g.ev("(()=>{khPortalOpen();return $('#khOffline').textContent})()"))
# 屏幕常亮：全自动打本时有没有请求别锁屏
async def seg_wake(g):
    print(g.eng,'支持常亮',await g.pg.evaluate("()=>!!navigator.wakeLock"));await g.pg.evaluate("()=>{window.__wl=0;const w={request:async()=>{window.__wl++;return {release(){},addEventListener(){}}}};try{Object.defineProperty(navigator,'wakeLock',{configurable:true,get:()=>w})}catch(e){}}")
    await g.ev("(()=>{CH.qd=CH.qd||{};CH.qd.q11=1;return 1})()");await five(g,'xiong');await asyncio.sleep(1);await g.ev("(()=>{uiShow('');PAUSED=false;setAuto(true);return 1})()");await asyncio.sleep(25);print(g.eng,'全自动打本 25 秒，请求常亮次数',await g.pg.evaluate("()=>window.__wl"),await g.ev("[G&&G.auto,G&&Math.round(G.t),SCREEN]"))
# 触摸：每个键真的点一下，看有没有反应；双击、长按、两指
async def seg_touch(g):
    await g.ev("(()=>{CH.qd=CH.qd||{};CH.qd.q11=1;return 1})()");await five(g,'xiong');await asyncio.sleep(2.5);await g.ev("(()=>{uiShow('');PAUSED=false;FX.banner=null;return 1})()");k=await g.ev("CSSH/LH")
    q=await g.ev("({btn:HUD.btn.map(b=>[b.x,b.y,b.r]),buff:[HUD.buff.x,HUD.buff.y],cyc:[HUD.cyc.x,HUD.cyc.y],pot:[HUD.pot.x,HUD.pot.y],menu:[HUD.menu.x,HUD.menu.y],map:[HUD.map.x+40,HUD.map.y+30],basic:[HUD.basic.x+20,HUD.basic.y+14],joy:[HUD.joy.x,HUD.joy.y],mount:[HUD.mount.x,HUD.mount.y],f1:[HUD.frames[1].x+40,HUD.frames[1].y+12]})")
    async def one(n,p,ex,back=None):
        a=await g.ev(ex);await g.tap(p[0]*k,p[1]*k);await asyncio.sleep(.5);b=await g.ev(ex);print(g.eng,'点',n,a,'→',b,'有反应' if a!=b else '没变')
        if back:await g.ev(back);await asyncio.sleep(.3)
    CL="(()=>{HUD.mapBig=false;PAUSED=false;uiShow('');return 1})()"
    await one('菜单',q['menu'],'SCREEN',CL);await one('小地图',q['map'],'HUD.mapBig',CL);await one('战斗模式',q['basic'],'khMode(G)');await one('队友框',q['f1'],'SCREEN+(G.player.target||"")',CL);await one('坐骑',q['mount'],'!!G.player.ride+"|"+(FX.toast?.s||"")')
    for i,b in enumerate(q['btn']):await one('技能%d'%(i+1),b,'JSON.stringify([HUD.down[%d],G.input.press.length])'%i)
    await one('爆发',q['buff'],'HUD.down[7]');await one('药水',q['pot'],'CH.pot+"|"+(FX.toast?.s||"")')
    # 摇杆：四个方向各推半秒
    for n,dx,dy in (('右',30,0),('左',-30,0),('上',0,-30),('下',0,30)):
        a=await g.ev("[G.player.x,G.player.y]");await g.ev("__pt('down',9,%f,%f)"%tuple(q['joy']));await g.ev("__pt('move',9,%f,%f)"%(q['joy'][0]+dx,q['joy'][1]+dy));await asyncio.sleep(.8);b=await g.ev("[G.player.x,G.player.y]");await g.ev("__pt('up',9,%f,%f)"%(q['joy'][0]+dx,q['joy'][1]+dy));print(g.eng,'摇杆推',n,'走了',[round(b[0]-a[0]),round(b[1]-a[1])])
    # 双击放大、长按菜单、选中文字
    s0=await g.pg.evaluate("()=>[visualViewport.scale,innerWidth,scrollX,scrollY]")
    for i in range(3):await g.tap(W/2,H/2);await asyncio.sleep(.08);await g.tap(W/2,H/2);await asyncio.sleep(.4)
    print(g.eng,'连点三次双击 缩放',s0,'→',await g.pg.evaluate("()=>[visualViewport.scale,innerWidth,scrollX,scrollY]"),'选中文字',await g.pg.evaluate("()=>String(getSelection()).length"))
    await city(g);print(g.eng,'网页部分能选中文字的元素',await g.pg.evaluate("()=>[...document.querySelectorAll('.scr.on *')].filter(e=>e.innerText&&!/INPUT/.test(e.tagName)&&getComputedStyle(e).webkitUserSelect!=='none').length"),'能双击放大的',await g.pg.evaluate("()=>[getComputedStyle(document.documentElement).touchAction,getComputedStyle(document.body).touchAction,document.querySelector('meta[name=viewport]').content]"))
    # 列表能不能滚
    for op,sel in (("openMenu('bag')",'.scroll'),("openSoc('g')",'.gmem'),("khCollectionPage()",'.scroll')):
        await g.ev(E("eval(%s);return 1"%J(op)));await asyncio.sleep(.6);print(g.eng,op,'能滚的框',await g.pg.evaluate("()=>[...document.querySelectorAll('.scr.on *')].filter(e=>/auto|scroll/.test(getComputedStyle(e).overflowY)&&e.scrollHeight>e.clientHeight+4&&e.clientHeight>20).map(e=>{e.scrollTop=60;return [(e.className||e.id).toString().slice(0,20),e.clientHeight,e.scrollHeight,e.scrollTop,getComputedStyle(e).touchAction,getComputedStyle(e).overscrollBehaviorY]})"))
# 转屏、分屏：打着的时候把窗口换成别的形状
async def seg_rot(g):
    async def sz(w,h,n):
        await g.pg.set_viewport_size({'width':w,'height':h});await asyncio.sleep(1.2);print(g.eng,n,(w,h),'→',await g.ev("[LW,LH,CSSH/LH,ROT,CV.width,CV.height,SCREEN,PAUSED]"));await g.shot('%s_%s'%(g.eng,n),84)
    print(g.eng,'首页');await sz(820,1180,'竖着_首页');await sz(507,820,'三分之一分屏_首页');await sz(678,820,'半分屏_首页')
    await g.char('mage',0,'T3',40);await sz(1180,820,'横着');await city(g);await asyncio.sleep(4)
    for w,h,n in ((820,1180,'竖着_主城'),(507,820,'窄分屏_主城'),(590,820,'对半分屏_主城'),(678,820,'宽分屏_主城'),(981,712,'台前调度窗口_主城'),(1180,712,'浏览器里带工具栏_主城')):await sz(w,h,n)
    await g.ev("openMenu('char')");await asyncio.sleep(.5)
    for w,h,n in ((507,820,'窄分屏_角色页'),(678,820,'宽分屏_角色页'),(1180,712,'带工具栏_角色页'),(1180,820,'转回来_角色页')):await sz(w,h,n)
    await g.ev("closeMenu()");await g.ev("(()=>{CH.qd=CH.qd||{};CH.qd.q11=1;return 1})()");await five(g,'xiong');await asyncio.sleep(2);await g.ev("(()=>{uiShow('');PAUSED=false;setAuto(true);return 1})()");await asyncio.sleep(3)
    for w,h,n in ((678,820,'宽分屏_五人本'),(820,1180,'竖着_五人本'),(1180,820,'转回来_五人本')):await sz(w,h,n)
# 画布总共占多少（只在 Chrome 里数，能强制回收）
async def seg_canv(g):
    async def cnt(n):
        await g.pg.evaluate("()=>{for(let i=0;i<3;i++)if(window.gc)gc()}");await asyncio.sleep(.4)
        r=await g.pg.evaluate("()=>{const L=(window.__cvs||[]).map(w=>w.deref()).filter(Boolean);let a=0,m=0;for(const c of L){const p=c.width*c.height;a+=p;m=Math.max(m,p)}return [L.length,+(a/1e6).toFixed(1),+(m/1e6).toFixed(2),+(a*4/1048576).toFixed(0)]}");print(g.eng,n,'小画布',r[0],'块，共',r[1],'百万像素，约',r[3],'MB，最大一块',r[2],'百万像素',flush=True)
    await cnt('首页');await city(g);await asyncio.sleep(6);await cnt('主城');await south(g,'waste');await asyncio.sleep(6);await cnt('荒原');await marsh(g,'bridge');await asyncio.sleep(6);await cnt('青岚泽');await ridge(g,'youshan','s05');await asyncio.sleep(6);await cnt('幽都山');await ridge(g,'zhuolu','g08');await asyncio.sleep(6);await cnt('涿鹿')
    await g.ev("(()=>{CH.qd=CH.qd||{};CH.qd.q11=1;return 1})()");await keystone(g,'xiong',12,['taotie']);await asyncio.sleep(8);await cnt('秘境凶水泽');await raid(g,'youdu');await asyncio.sleep(8);await cnt('幽都狱');await raid(g,'night');await asyncio.sleep(8);await cnt('永夜王庭');await city(g);await asyncio.sleep(6);await cnt('回主城')
    for k in ('coll','dress','mount','sets'):
        await g.ev(E("G=null;eval(%s);return 1"%J(ROOTS[k])));await asyncio.sleep(1.5);await cnt('页 '+k)
# 图标改清楚一点试试：同一页改前改后
BL=[("const cvs = (attr, w, h, cls) => '<canvas ' + attr + ' width=\"' + w * 2 + '\" height=\"' + (h || w) * 2 + '\" style=","const khIconRes = () => Math.min(4, Math.max(2, Math.ceil(CSSH / LH * (window.devicePixelRatio || 1) * 2) / 2)); const cvs = (attr, w, h, cls) => '<canvas ' + attr + ' width=\"' + Math.round(w * khIconRes()) + '\" height=\"' + Math.round((h || w) * khIconRes()) + '\" style=")]
async def pages(g,t):
    await city(g);await asyncio.sleep(1)
    for n,op in (('角色',"openMenu('char')"),('背包',"openMenu('bag')"),('技能',"openMenu('skill')"),('天赋',"openMenu('tal')"),('山海志',"khCollectionPage()"),('坐骑',"khMountPage()"),('集合石',"openMeetStone('youdu')")):
        await g.ev(E("eval(%s);return 1"%J(op)));await asyncio.sleep(1.1);await g.shot('%s_%s_%s'%(g.eng,t,n),92)
        r=await g.pg.evaluate(IMGS);print(g.eng,t,n,J([x for x in r if x[1]>0][:6])[:360])
async def seg_blur(g):
    await g.ev(E("const ch=CH;"+U.RICH+"saveGame();return ch.bag.length"));await pages(g,'改前');PGame.patch=BL
    g2=await boot('mage',0,'T3',40,w=W,h=H,engine='webkit' if g.eng=='k' else 'chrome',safe=bool(L or B),dpr=DPR,init=FONTINIT);g2.eng=g.eng;PGame.patch=[]
    await g2.ev(E("const ch=CH;"+U.RICH+"saveGame();return ch.bag.length"));await pages(g2,'改后');print('改后报错',g2.errors[:3]);await bye(g2)
    for n in ('角色','背包','技能','天赋','山海志','坐骑','集合石'):
        a,b=[Image.open(os.path.join(OUT,'%s_%s_%s.jpg'%(g.eng,t,n))) for t in('改前','改后')];x={'角色':(60,200),'背包':(60,330),'技能':(840,190),'天赋':(60,330),'山海志':(60,300),'坐骑':(60,200),'集合石':(60,300)}[n];cw,ch=900,620
        S_=Image.new('RGB',(cw*2+6,ch+30),'#111');D=ImageDraw.Draw(S_);D.text((6,2),n+'  左：现在    右：图按平板的清晰度画（只改一行）',font=font(20),fill='#ffe08a')
        for i,m in enumerate((a,b)):S_.paste(m.crop((x[0],x[1],x[0]+cw,x[1]+ch)),(i*(cw+6),30))
        S_.save(os.path.join(OUT,'BLUR_%s_%s.jpg'%(g.eng,n)),quality=88)
        for t in('改前','改后'):os.remove(os.path.join(OUT,'%s_%s_%s.jpg'%(g.eng,t,n)))
# 整体放大倍数换小一点看看：平板 640 宽 → 760 宽
async def seg_scale(g):
    async def go_(g,t):
        await city(g);await asyncio.sleep(5);await g.shot('%s_%s_主城'%(g.eng,t),86)
        for n,op in (('角色',"openMenu('char')"),('技能',"openMenu('skill')"),('天赋',"openMenu('tal')")):
            await g.ev(op);await asyncio.sleep(.7);await g.shot('%s_%s_%s'%(g.eng,t,n),86)
        await g.ev("closeMenu()");await g.ev("(()=>{CH.qd=CH.qd||{};CH.qd.q11=1;return 1})()");await five(g,'xiong');await asyncio.sleep(3);await g.ev(T_LIB);await g.ev("__T.quiet()");await g.ev("__T.on(false)");await g.ev("(()=>{setAuto(true);return 1})()");await g.ev("__T.ff(60,{god:1,stop:g=>g.units.some(u=>u.team===1&&u.combat)})");await g.ev("__T.ff(4,{god:1})");await g.ev("__T.frames(4)");await g.shot('%s_%s_打怪'%(g.eng,t),86);print(g.eng,t,await g.ev("[LW,LH,CSSH/LH]"))
    await go_(g,'A现在')
    for w in (720,800):
        PGame.patch=[("const k = Math.min(CSSH / 400, CSSW / 640); LH = CSSH / k; LW = CSSW / k;","const k = Math.min(CSSH / 400, CSSW / (CSSH>=600?%d:640)); LH = CSSH / k; LW = CSSW / k;"%w)]
        g2=await boot('mage',0,'T3',40,w=W,h=H,engine='webkit' if g.eng=='k' else 'chrome',safe=bool(L or B),dpr=DPR,init=FONTINIT);g2.eng=g.eng;PGame.patch=[];await go_(g2,'B%d'%w);print('报错',g2.errors[:3]);await bye(g2)
    for n in ('主城','角色','技能','天赋','打怪'):sheet(['%s_%s_%s'%(g.eng,t,n) for t in ('A现在','B720','B800')],'SCALE_%s_%s'%(g.eng,n),3,w=700)
    for f in glob.glob(OUT+'/%s_[AB]*'%g.eng):os.remove(f)

# 主城第一次进去为什么先黑：数每一帧
async def seg_black2(g):
    for n in ('第一次','第二次'):
        await g.ev("(()=>{window.__f=[];if(!window.__wr){window.__wr=1;const o=khFrame;const r=render;let inr=0;render=function(){const t=performance.now();const x=r.apply(this,arguments);inr=performance.now()-t;return x};window.__inr=()=>{const v=inr;inr=0;return v}}return 1})()")
        await g.ev("(()=>{const L=[];window.__raf=L;let n=0;const f=t=>{L.push(Math.round(t));if(n++<400)requestAnimationFrame(f)};requestAnimationFrame(f);return 1})()")
        t0=time.time();await g.ev(E("G=null;enterCity();return SCREEN"));out=[]
        while time.time()-t0<9:
            l=await g.ev(LUM);x=await g.ev("[window.__raf.length,Math.round(__inr()),+(NOW||0).toFixed(2),!!(G&&G.pine&&G.pine.nativeArt),G&&G.pine&&PineView.ready(G.pine.zone),G&&G.pine&&DArt.preload(G.pine.zone).naturalWidth,khPaintMode,SCREEN,document.hidden]");out.append([round(time.time()-t0,2),l,x]);await asyncio.sleep(.2)
        print(g.eng,W,H,n);last=None
        for o in out:
            k=J([o[1][1]>88 if isinstance(o[1],list) else o[1],o[2][3:]])
            if k!=last:print('   ',o)
            last=k
        print('    末',out[-1]);await g.ev("(()=>{G=null;uiShow('home');return 1})()")

# 老系统（iOS 15）没有画圆角框的函数：拿掉它，看哪些地方出错
async def seg_old(g):
    F="khFaults().map(r=>[r.where,r.n,r.at,r.boss,r.text.slice(0,160)])"
    await g.pg.evaluate("()=>{delete CanvasRenderingContext2D.prototype.roundRect;return !!document.createElement('canvas').getContext('2d').roundRect}")
    print(g.eng,'进王庭',await raid(g,'night'));await asyncio.sleep(2);await g.ev(T_LIB);await g.ev("__T.quiet()")
    from scenelib import RAID
    r=await g.ev(E(RAID%('night','false',4,4)));print('跳到',r);await asyncio.sleep(2);await g.ev(T_LIB);await g.ev("__T.quiet()");await g.ev("__T.on(false)");await g.ev(E("const b=G.bossU.find(u=>u.alive);G.player.target=b.id;G.input.pull=1;window.__pullid=b.id;return 1"))
    for i in range(20):
        q=await g.ev(E("__T.ff(.3,{god:1});const b=G.byId[window.__pullid];if(!b)return 'none';if(!b.combat){G.player.target=b.id;G.input.pull=1}return !!b.combat"))
        if q is True:break
    await g.ev("(()=>{setAuto(true);return 1})()");await g.ev("__T.ff(3,{god:1})");await g.ev("__T.on(true)");await asyncio.sleep(2);await g.shot(g.eng+'_无头骑士_没有圆角函数',84);print('骑士战报错',J(await g.ev(F))[:700]);
    await g.pg.evaluate("()=>{CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h,r){this.rect(x,y,w,h)}}");await asyncio.sleep(1.5);await g.shot(g.eng+'_无头骑士_补上以后',84)
    await g.pg.evaluate("()=>{delete CanvasRenderingContext2D.prototype.roundRect}")
    await g.ev("(()=>{localStorage.removeItem('kh_party05_faults');return 1})()")
    r=await g.ev(E("try{const M=G.map.regions.map(r=>r.id);return [M,typeof crownTransitStart==='function',Object.keys(G).filter(k=>/crown/.test(k))]}catch(e){return String(e)}"));print('王庭区',J(r)[:500])
# 第一帧到底慢在哪：把画布的每种操作各花多少时间记下来
async def seg_first(g):
    await g.pg.evaluate("""()=>{const P=CanvasRenderingContext2D.prototype,T=window.__op={},C=window.__opn={},top=window.__top=[];const now=performance.now.bind(performance);
      for(const k of ['drawImage','fill','stroke','fillText','strokeText','fillRect','getImageData','putImageData','createPattern','clearRect','measureText','createRadialGradient','createLinearGradient','clip']){const o=P[k];if(!o)continue;P[k]=function(...a){const t=now();try{return o.apply(this,a)}finally{const d=now()-t;T[k]=(T[k]||0)+d;C[k]=(C[k]||0)+1;if(d>40){const i=a[0];top.push([k,Math.round(d),i&&i.src?i.src.split('/').pop().slice(0,60):i&&i.width?'canvas '+i.width+'x'+i.height:'',this.canvas.width+'x'+this.canvas.height])}}}}}""")
    for n,op in (('第一次进主城',E("G=null;enterCity();return SCREEN")),('荒原',E("South.enter('waste');return SCREEN")),('秘境凶水泽',E("G=null;uiShow('');ksLaunch('xiong',12,{aff:['taotie'],own:true,pre:true},null);return SCREEN")),('青岚泽',E("QL.enter('bridge');return SCREEN"))):
        if n=='青岚泽':await city(g);await asyncio.sleep(2)
        await g.pg.evaluate("()=>{for(const k in __op){__op[k]=0;__opn[k]=0}__top.length=0}")
        await g.ev("(()=>{if(!window.__wr2){window.__wr2=1;window.__rt=[];const r=render;render=function(){const t=performance.now();const x=r.apply(this,arguments);window.__rt.push(Math.round(performance.now()-t));return x}}window.__rt.length=0;return 1})()")
        t=time.time();await g.ev(op);await wait(g,"SCREEN==='play'&&!!G&&window.__rt.length>=3?1:0",40);await asyncio.sleep(3)
        r=await g.pg.evaluate("()=>({rt:__rt.slice(0,8),op:Object.entries(__op).filter(x=>x[1]>20).sort((a,b)=>b[1]-a[1]).map(x=>[x[0],Math.round(x[1]),__opn[x[0]]]),top:__top.slice().sort((a,b)=>b[1]-a[1]).slice(0,14)})");print(g.eng,W,n,'头几帧毫秒',r['rt'],'| 各种操作合计',J(r['op'])[:400]);
        for x in r['top'][:10]:print('      ',x)
# 每个键点一遍（重做：先点技能，弹窗都用自己的按钮关）
async def seg_touch2(g):
    await g.ev("(()=>{CH.qd=CH.qd||{};CH.qd.q11=1;CH.pot=5;return 1})()");await five(g,'xiong');await asyncio.sleep(3);await g.ev("(()=>{uiShow('');PAUSED=false;FX.banner=null;return 1})()");await asyncio.sleep(1);k=await g.ev("CSSH/LH")
    await g.ev("(()=>{window.__pr=[];if(!window.__wp){window.__wp=1;const p=press;press=function(i){window.__pr.push(i);return p.apply(this,arguments)}}return 1})()")
    for i in range(7):
        b=await g.ev("[HUD.btn[%d].x,HUD.btn[%d].y]"%(i,i));await g.ev("(()=>{window.__pr.length=0;return 1})()");await g.tap(b[0]*k,b[1]*k);await asyncio.sleep(.35);print(g.eng,'技能%d'%(i+1),'按到',await g.ev("window.__pr"),await g.ev("[SCREEN,PAUSED,khSuspended,G.state]"))
    for n,ex,q in (('爆发','[HUD.buff.x,HUD.buff.y]',"[HUD.down[7]>0,FX.toast?.s||'']"),('换目标','[HUD.cyc.x,HUD.cyc.y]',"[G.player.target,FX.toast?.s||'']"),('药水','[HUD.pot.x,HUD.pot.y]',"[CH.pot,FX.toast?.s||'']"),('坐骑','[HUD.mount.x,HUD.mount.y]',"[khRideSpeed(G,G.player)>1,FX.toast?.s||'']"),('开怪键','[HUD.ctx.x+HUD.ctx.w/2,HUD.ctx.y+15]',"[HUD.ctxOn&&HUD.ctxOn.s,G.input.pull,G.units.some(u=>u.team===1&&u.combat)]"),('战斗模式','[HUD.basic.x+20,HUD.basic.y+14]','khMode(G)'),('统计','HUD.meterToggle?[HUD.meterToggle.x+20,HUD.meterToggle.y+14]:[0,0]','MET.open')):
        b=await g.ev(ex);a=await g.ev(q);await g.tap(b[0]*k,b[1]*k);await asyncio.sleep(.6);c=await g.ev(q);print(g.eng,n,a,'→',c,'有反应' if a!=c else '没变')
# iPad 上的 Safari：假装成它，看首页给不给「添加到主屏幕」
async def seg_home2(g):
    for nm,ua,sa in (('iPad 的 Safari','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.3 Safari/605.1.15','undefined'),('iPad 桌面图标打开','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko)','true'),('iPhone 的 Safari','Mozilla/5.0 (iPhone; CPU iPhone OS 18_3 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.3 Mobile/15E148 Safari/604.1','undefined'),('iPad 上的 Chrome','Mozilla/5.0 (iPad; CPU OS 18_3 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/130.0 Mobile/15E148 Safari/604.1','undefined'),('微信里打开','Mozilla/5.0 (iPhone; CPU iPhone OS 18_3 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 MicroMessenger/8.0.50','undefined')):
        await g.pg.evaluate("([u,s])=>{Object.defineProperty(navigator,'userAgent',{configurable:true,get:()=>u});Object.defineProperty(navigator,'maxTouchPoints',{configurable:true,get:()=>5});Object.defineProperty(navigator,'standalone',{configurable:true,get:()=>s==='true'?true:undefined})}",[ua,sa]);await g.ev("khPortalHome()");await asyncio.sleep(.6);print(nm,'提示','没有' if await g.ev("$('#khAddHome').hidden") else '有：'+(await g.ev("$('#khAddHome').innerText")).replace('\n',' / '),await g.pg.evaluate("()=>{const a=document.querySelector('#khAddHome').getBoundingClientRect(),b=document.querySelector('.kh-edition').getBoundingClientRect();return a.width?['提示框',Math.round(a.x),Math.round(a.y),Math.round(a.right),Math.round(a.bottom),'版本字',Math.round(b.x),Math.round(b.y),Math.round(b.right),Math.round(b.bottom)]:0}"));await g.shot('%s_%s'%(g.eng,nm),84)
go(globals())
