# 真浏览器里玩《开荒》的公用工具。本机和云端用同一份。只用临时角色，拦下所有跨站请求，不碰云存档。
# 环境变量：KH_ROOT 要测的 party05 目录；KH_OUT 图片和结果放哪；KH_LOCAL=1 表示本机（全体共用 2 个浏览器工位，自动排队）
import asyncio,json,os,re,sys,time,fcntl,glob,math,random
from playwright.async_api import async_playwright
from PIL import Image,ImageDraw,ImageFont
ROOT=os.environ['KH_ROOT'];OUT=os.environ['KH_OUT'];os.makedirs(OUT,exist_ok=True)
FONTS=[p for p in ['/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc','/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc','/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc','/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'] if os.path.exists(p)]
def font(n):return ImageFont.truetype(FONTS[0],n)
def J(x):return json.dumps(x,ensure_ascii=False)
def E(body):return "(()=>{"+body+"})()"
CT={'mp3':'audio/mpeg','m4a':'audio/mp4','ogg':'audio/ogg','html':'text/html; charset=utf-8','webp':'image/webp','png':'image/png','jpg':'image/jpeg','svg':'image/svg+xml','js':'text/javascript','css':'text/css','json':'application/json','webmanifest':'application/manifest+json','txt':'text/plain; charset=utf-8'}
SAFECSS='#probe{padding:0px 47px 21px 47px !important}'      # 刘海屏的安全边
class Slot:
    f=None
    async def get(self):
        if not os.environ.get('KH_LOCAL'):return
        while True:
            for i in ([int(os.environ['KH_SLOT'])] if os.environ.get('KH_SLOT') else (0,1)):
                f=open('/tmp/kh_slot_%d'%i,'w')
                try:fcntl.flock(f,fcntl.LOCK_EX|fcntl.LOCK_NB);self.f=f;return
                except OSError:f.close()
            await asyncio.sleep(1.5)
    def put(self):
        if self.f:self.f.close();self.f=None
class Game:
    """async with Game(w=844,h=390,dpr=2) as g: await g.open(); v=await g.ev('SCREEN')
    g.ev(表达式) 在游戏私有作用域里跑，能直接用 G、CH、SAVE、uiShow 等内部变量，返回能转成 JSON 的值；报错返回 {'__err':…}
    g.errors 收集 JS 报错；g.reqs 收集请求 [路径, 字节, 状态]；net=(KB每秒, 延迟毫秒) 模拟慢网；engine='webkit' 用苹果那种内核（云端任务要写 webkit:true）"""
    def __init__(self,w=844,h=390,dpr=2,safe=None,throttle=0,net=None,engine='chrome',args=None,init=None,sw=False,missing=None,root=None,storage=None):
        self.w,self.h,self.dpr,self.throttle,self.net,self.engine,self.sw=w,h,dpr,throttle,net,engine,sw;self.safe=(w==844) if safe is None else safe
        self.args=args or [];self.init=init;self.errors=[];self.reqs=[];self.missing=missing or [];self.root=root or ROOT;self.slot=Slot();self.storage=storage;self.offline=False
    async def __aenter__(self):
        await self.slot.get();self.p=await async_playwright().start()
        if self.engine=='webkit':self.b=await self.p.webkit.launch()
        else:self.b=await self.p.chromium.launch(executable_path=os.environ.get('KH_CHROME') or next(p for p in ['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'] if os.path.exists(p)),args=['--no-sandbox','--mute-audio','--disable-dev-shm-usage']+self.args)
        kw=dict(viewport={'width':self.w,'height':self.h},device_scale_factor=self.dpr,is_mobile=True,has_touch=True,locale='zh-CN',timezone_id='Asia/Ho_Chi_Minh')
        if self.engine!='webkit':kw['service_workers']='allow' if self.sw else 'block'
        if self.storage:kw['storage_state']=self.storage
        self.ctx=await self.b.new_context(**kw)
        if self.init:await self.ctx.add_init_script(self.init)
        if self.safe:await self.ctx.add_init_script("document.addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent=%s;document.head.appendChild(s)})"%json.dumps(SAFECSS))
        self.pg=await self.ctx.new_page();src=open(self.root+'/index.html',encoding='utf8').read();assert '/* party05-end */' in src;self.lines=src.split('\n')
        self.src=src.replace('/* party05-end */','window.__ev=s=>eval(s);/* party05-end */');await self.ctx.route('**/*',self._route)
        self.pg.on('pageerror',lambda e:self.errors.append(self._loc(e.stack or str(e))))
        self.pg.on('console',lambda m:self.errors.append('console.'+m.type+' '+m.text[:400]) if m.type=='error' and 'net::ERR' not in m.text and '404' not in m.text and 'Failed to load' not in m.text else None)
        if self.throttle and self.engine!='webkit':
            cdp=await self.ctx.new_cdp_session(self.pg);await cdp.send('Emulation.setCPUThrottlingRate',{'rate':self.throttle})
        return self
    async def _route(self,r):
        u=r.request.url
        if not u.startswith('http://game.test/'):self.reqs.append(['外站 '+u[:120],0,0]);return await r.abort()
        path=u[len('http://game.test/'):].split('?')[0].split('#')[0]
        if self.offline or any(re.search(m,path) for m in self.missing):self.reqs.append([path,0,-1]);return await r.abort()
        if path in ('','index.html'):body=self.src.encode();ct=CT['html']
        else:
            try:body=open(self.root+'/'+path,'rb').read()
            except Exception:self.reqs.append([path,0,404]);return await r.fulfill(status=404,body='')
            ct=CT.get(path.rsplit('.',1)[-1],'application/octet-stream')
        self.reqs.append([path,len(body),200])
        if self.net:await asyncio.sleep(self.net[1]/1000+len(body)/1024/self.net[0])
        try:await r.fulfill(body=body,content_type=ct)
        except Exception:pass
    def _loc(self,s):      # 报错行号换成那一行的内容，拿去 src 里搜就能找到
        n=[int(x) for x in re.findall(r':(\d+):\d+\)?',s)[:4]];return s[:500]+''.join('\n   @%d %s'%(x,self.lines[x-1].strip()[:160]) for x in n if 0<x<=len(self.lines))
    async def __aexit__(self,*a):
        try:await self.b.close();await self.p.stop()
        finally:self.slot.put()
    async def open(self,query=''):
        await self.pg.goto('http://game.test/index.html'+query,timeout=120000);await self.pg.wait_for_function('!!window.__ev',timeout=120000);await asyncio.sleep(1.2)
    async def ev(self,s):
        r=await self.pg.evaluate("s=>{try{const v=window.__ev(s);return v===undefined?null:JSON.stringify(v)}catch(e){return JSON.stringify({__err:String(e&&e.stack||e).slice(0,800)})}}",s)
        return None if r is None else json.loads(r)
    async def tap(self,x,y):await self.pg.touchscreen.tap(x,y)      # 页面像素
    async def shot(self,name,q=86,clip=None):      # 存到 KH_OUT/<name>.jpg，返回路径
        p=os.path.join(OUT,name+'.jpg');os.makedirs(os.path.dirname(p),exist_ok=True);await self.pg.screenshot(path=p,type='jpeg',quality=q,**({'clip':clip} if clip else {}));return p
    async def char(self,cls='mage',tree=0,gear='T3',lv=40,fac='seal',sex='male',name='检查员',extra=''):
        """造一个点好天赋、穿好整套的角色放进临时存档，设为当前角色。gear: T0(五人本) T1 T2 T3 H3；fac: seal 西陆封星 / star 东土逐星；tree 0–2"""
        t=open(self.root+'/tests/heroic-gear-sim.cjs',encoding='utf8').read();f=t[t.index('  function outfit('):t.index('  function fight(')]
        return await self.ev("(()=>{const assert=Object.assign((v,m)=>{if(!v)throw Error(m||'assert')},{equal(a,b){if(a!==b)throw Error(a+'!='+b)}});"+f+"const ch=outfit(%s,%s,%d);ch.name=%s;ch.lv=%d;ch.fac=%s;ch.race='human';ch.sex=%s;%s;addChar(ch);CH=ch;saveGame();return [ch.name,charStats(ch).il,talSpent(ch)]})()"%(J(gear),J(cls),tree,J(name),lv,J(fac),J(sex),extra))
QUIET=E("SAVE.set.snd=0;SND_ON=false;SAVE.set.quality=1;for(const [k,v] of [['raid','3'],['night',NT_HERO_GUIDE],['dg','1'],['field','1']])localStorage.setItem('kh_party05_tut_'+k,v);return 1")
# 假时钟：__fr(n) 自己推 n 帧（每帧 1/60 秒，画面和战斗一起走，不管机器快慢）；__clkOff() 还给浏览器。__pt(kind,id,x,y) 用逻辑坐标发触摸（kind: down/move/up/cancel）
CLOCK=r"""(()=>{if(window.__ck)return 1;window.__ck=1;const raf=window.requestAnimationFrame.bind(window);let cb=null;window.requestAnimationFrame=f=>{if(window.__ck===2)return raf(f);cb=f;return 1};window.__vt=performance.now()+300;
window.__fr=(n=1,ms=1000/60)=>{for(let i=0;i<n;i++){window.__vt+=ms;const f=cb;cb=null;if(f)f(window.__vt)}return 1};window.__clkOff=()=>{window.__ck=2;const f=cb;cb=null;if(f)raf(f);return 1};return 1})()"""
TOUCH=r"""(()=>{window.__pt=(k,id,x,y)=>{const s=CSSH/LH;CV.dispatchEvent(new PointerEvent('pointer'+k,{pointerId:id,pointerType:'touch',clientX:x*s,clientY:y*s,bubbles:true,cancelable:true}));return 1};return 1})()"""
async def boot(cls='mage',tree=0,gear='T3',lv=40,fac='seal',sex='male',quiet=True,char=True,**kw):
    """开浏览器、造角色（char=False 就停在首页，自己走新建角色）"""
    g=Game(**kw);await g.__aenter__()
    try:
        await g.open()
        if quiet:await g.ev(QUIET)
        await g.ev(TOUCH)
        if char:
            r=await g.char(cls,tree,gear,lv,fac,sex)
            if isinstance(r,dict):print('造角色出错',r)
        return g
    except BaseException:await g.__aexit__();raise
async def bye(g):await g.__aexit__(None,None,None)
async def wait(g,cond,sec=20,step=.3):
    t=time.time()
    while time.time()-t<sec:
        r=await g.ev(cond)
        if r and not isinstance(r,dict):return r
        await asyncio.sleep(step)
    return None
MEETGO=r"""(()=>{const el=()=>document.querySelector('#s-meet');const hit=(a,v)=>{const b=[...el().querySelectorAll('[data-ms-act="'+a+'"]')].find(b=>(v===undefined||b.dataset.v===String(v))&&!b.disabled);if(b)b.click();return !!b};
 window.__hit=hit;let n=0;for(let i=0;i<10;i++){const free=el().querySelector('.ms-free');if(!free)break;free.click();if(hit('pick',0)&&hit('invite'))n++;else hit('refresh')}return [n,el().querySelectorAll('.ms-free').length]})()"""
async def city(g):
    await g.ev(E("G=null;enterCity();uiShow('');return SCREEN"));return await wait(g,"SCREEN==='play'&&!!G&&khTownField(G)?1:0",25)
async def raid(g,dg='youdu',heroic=False):
    """从集合石的正常入口进团本：youdu 幽都狱、tianqing 天倾墟、night 永夜王庭。队伍是正常挑来的散人"""
    await g.ev(E("G=null;enterCity();uiShow('');return 1"));await asyncio.sleep(.8)
    await g.ev(E("G=null;CH.qd.q11=1;MEET.open('%s',()=>enterCity(),null,%s,'');return SCREEN"%(dg,'true' if heroic else 'false')));await asyncio.sleep(.4)
    for k in range(5):
        r=await g.ev(MEETGO)
        if isinstance(r,list) and r[1]==0:break
    await g.ev(E("return __hit('go')"));return await wait(g,"SCREEN==='play'&&!!G&&G.dgId==='%s'&&G.party.length"%dg,25)
async def keystone(g,dg='xiong',lv=8,aff=None):
    """满级秘境。dg: xiong 凶水泽、tiangui 北极天柜、ruins 星陨遗迹、palace 黑水玄宫、liubo 流波海墟（以游戏里的编号为准，见 inv）"""
    await g.ev(E("G=null;uiShow('');ksLaunch('%s',%d,{aff:%s,own:true,pre:true},null);return 1"%(dg,lv,J(aff or []))));return await wait(g,"SCREEN==='play'&&!!G&&!!G.player&&G.units.length>1?1:0",40)
def sheet(paths,out,cols=2,w=800,labels=None,q=82):
    """拼图：几张截图拼成一张，左下角写名字"""
    ims=[];names=[]
    for i,p in enumerate(paths):
        p=p if '/' in str(p) and os.path.exists(p) else os.path.join(OUT,p+'.jpg')
        if os.path.exists(p):ims.append(Image.open(p).convert('RGB'));names.append((labels or {})[i] if isinstance(labels,list) else os.path.basename(p)[:-4])
    if not ims:return None
    hh=max(int(im.height*w/im.width) for im in ims);rows=-(-len(ims)//cols);s=Image.new('RGB',(cols*(w+4),rows*(hh+4)),'#222');F=font(20)
    for i,im in enumerate(ims):
        im=im.resize((w,int(im.height*w/im.width)));d=ImageDraw.Draw(im);t=names[i];tw=d.textlength(t,font=F);d.rectangle((0,im.height-26,tw+8,im.height),fill='#000');d.text((3,im.height-27),t,font=F,fill='#ffe08a');s.paste(im,((i%cols)*(w+4),(i//cols)*(hh+4)))
    p=out if '/' in out and out.startswith('/') else os.path.join(OUT,out+'.jpg');os.makedirs(os.path.dirname(p),exist_ok=True);s.save(p,quality=q);return p
# —— 传到各处 ——
async def five(g,dg='ruins'):
    """升级用的五人本（普通）：ruins xiong xuangong liubo tiangui。队友是自动配的"""
    await g.ev(E("G=null;uiShow('');enterDungeon('%s');return 1"%dg));return await wait(g,"SCREEN==='play'&&!!G&&G.dgId==='%s'?1:0"%dg,30)
async def arena(g):
    await g.ev(E("G=null;uiShow('');enterArena();return 1"));return await wait(g,"!!G&&G.kind==='arena'?1:0",20)
async def bg(g):
    await g.ev(E("G=null;uiShow('');enterBg();return 1"));return await wait(g,"!!G&&G.kind==='bg'?1:0",20)
async def south(g,zone='waste',x=None,y=None):
    """第一章和主城：bell 钟塔城(封星主城) sun 扶桑营(逐星主城) pine 松风村 peach 桃溪村 waste 陨星荒原(2304×1536) hollow 倒悬星河(井下)；其余 1536×1024。x、y 是图集坐标"""
    if await g.ev("G&&G.pine?G.pine.zone:''")!=zone:
        await g.ev(E("South.enter('%s');return 1"%zone));await wait(g,"SCREEN==='play'&&!!G&&!!G.pine&&G.pine.zone==='%s'?1:0"%zone,40);await asyncio.sleep(1)
    if x is not None:return await g.ev(E("const d=G.pine,q=DT.snap('%s',%f,%f);G.player.x=G.player.px=q.x*d.K;G.player.y=G.player.py=q.y*d.KY;d.p.x=q.x;d.p.y=q.y;return [Math.round(q.x),Math.round(q.y)]"%(zone,x,y)))
async def marsh(g,id='bridge',i=None):
    """第二章青岚泽。id 是 QAll 里的 16 处；id='sub' 时 i=0–5 是水下六片（QDeep.names）。落点 G.player.x/y 直接改也行，用 QGeo.snap(x,y) 找能站的地方，范围 ±3400×±3900"""
    if not await g.ev("!!(G&&G.ql&&!G.ridge)"):
        await g.ev(E("window.__r=0;QL.enter('bridge').then(x=>window.__r=1);return 1"));await wait(g,"window.__r&&!!G.ql",50);await asyncio.sleep(.8)
    a="'sub',QDeep.point(%d)"%i if id=='sub' else "'%s'"%id
    await g.ev(E("window.__r=0;QL.jump(%s).then(x=>window.__r=1);return 1"%a));return await wait(g,"window.__r",40)
async def ridge(g,zone='youshan',id=None):
    """第三章 youshan 幽都山（s01–s18）、第四章 zhuolu 涿鹿之野（g01–g18）。名字和坐标在 Ridge.QPts；Ridge.QGeo.snap(x,y) 找能站的地方，范围 ±3400×±3900 左右"""
    if await g.ev("G&&G.ridge?G.zone.id:''")!=zone:
        await g.ev(E("window.__r=0;Ridge.QL.enter('%s').then(x=>window.__r=1);return 1"%zone));await wait(g,"window.__r&&!!(G&&G.ridge)",60);await asyncio.sleep(.8)
    if id:await g.ev(E("Ridge.QL.setup('%s');return 1"%id));await asyncio.sleep(.6)
    return await g.ev("[G.zone.id,Math.round(G.player.x),Math.round(G.player.y)]")
async def put(g,x,y):
    """直接把玩家和队友挪到世界坐标 (x,y)（不判断能不能站）"""
    return await g.ev(E("G.party.forEach((u,i)=>{const X=%f+(i?((i%%3)-1)*46:0),Y=%f+(i?30+20*(i/3|0):0);u.x=u.px=X;u.y=u.py=Y;u.dash=u.chase=null});G.player.x=G.player.px=%f;G.player.y=G.player.py=%f;return 1"%(x,y,x,y)))
async def hud(g,on=True):
    """on=False 把界面藏起来只看场景；再传 True 恢复"""
    return await g.ev(E("if(!window.__hud0)window.__hud0=[drawHud,drawChatHud,khDrawOrders,khObjective,ydInfo];const f=()=>{};[drawHud,drawChatHud,khDrawOrders,khObjective,ydInfo]=%s;return 1"%("window.__hud0" if on else "[f,f,f,f,f]")))
