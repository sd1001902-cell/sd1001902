# 性能、加载、内存的公用底座：在 kh.py 上加一个真的本地服务器（压缩、共用带宽、断续、坏图），能开离线缓存
from kh import *
import gzip,hashlib,traceback
GZ={}
def _gz(b):
    k=hashlib.md5(b).hexdigest()
    if k not in GZ:GZ[k]=gzip.compress(b,6)
    return GZ[k]
class Srv:
    """kb 每秒 KB（全部请求共用），lat 往返毫秒，flap=(通几秒,断几秒)，miss 正则列表，bad: err 直接断 / 404 / hang 一直不回"""
    def __init__(s,root,html,kb=0,lat=0,flap=None,miss=None,bad='err'):
        s.root,s.html,s.kb,s.lat,s.flap,s.miss,s.bad=root,html,kb,lat/1000,flap,miss or [],bad;s.log=[];s.active=0;s.vt=0;s.t0=time.time();s.off=False;s.conns=set();s.over={}
    async def start(s):
        s.sv=await asyncio.start_server(s.h,'127.0.0.1',0,limit=2**20);s.port=s.sv.sockets[0].getsockname()[1];s.base='http://127.0.0.1:%d/'%s.port
    def down(s):
        if s.off:return True
        if not s.flap:return False
        a,b=s.flap;return (time.time()-s.t0)%(a+b)>=a
    async def wait(s,n):
        if not s.kb:return
        now=time.time();s.vt=max(now,s.vt)+n/1024/s.kb;d=s.vt-now
        if d>.0015:await asyncio.sleep(d)
    async def h(s,r,w):
        first=True;s.conns.add(w)
        try:
            while True:
                head=(await r.readuntil(b'\r\n\r\n')).decode('latin1');L=head.split('\r\n');path=L[0].split(' ')[1];H={k.strip().lower():v.strip() for k,v in (x.split(':',1) for x in L[1:] if ':' in x)}
                p=path.lstrip('/').split('?')[0].split('#')[0]
                if s.down():w.transport.abort();s.log.append([time.time(),time.time(),p,0,-1]);return
                rec=[time.time(),None,p,0,0];s.log.append(rec);s.active+=1
                try:
                    if s.lat:await asyncio.sleep(s.lat*(3 if first else 1))
                    first=False
                    if any(re.search(m,p) for m in s.miss):
                        rec[4]=-2
                        if s.bad=='hang':await asyncio.sleep(600)
                        if s.bad=='404':w.write(b'HTTP/1.1 404 Not Found\r\nContent-Length: 0\r\nConnection: keep-alive\r\n\r\n');await w.drain();continue
                        w.transport.abort();return
                    if p in s.over:b=s.over[p];ct=CT.get(p.rsplit('.',1)[-1],'text/plain')
                    elif p in ('','index.html'):b=s.html;ct=CT['html']
                    else:
                        try:b=open(s.root+'/'+p,'rb').read()
                        except Exception:
                            rec[4]=404;w.write(b'HTTP/1.1 404 Not Found\r\nContent-Length: 0\r\nConnection: keep-alive\r\n\r\n');await w.drain();continue
                        ct=CT.get(p.rsplit('.',1)[-1],'application/octet-stream')
                    enc=''
                    if re.match(r'text/|application/(json|manifest)|image/svg',ct) and 'gzip' in H.get('accept-encoding',''):b=_gz(b);enc='Content-Encoding: gzip\r\n'
                    rec[4]=200;w.write(('HTTP/1.1 200 OK\r\nContent-Type: %s\r\nContent-Length: %d\r\n%sCache-Control: max-age=600\r\nConnection: keep-alive\r\n\r\n'%(ct,len(b),enc)).encode())
                    for i in range(0,len(b),16384):
                        await s.wait(min(16384,len(b)-i))
                        if s.down():rec[4]=-3;w.transport.abort();return
                        w.write(b[i:i+16384]);await w.drain();rec[3]=min(len(b),i+16384)
                finally:rec[1]=time.time();s.active-=1
        except (asyncio.IncompleteReadError,ConnectionError,BrokenPipeError):pass
        except asyncio.CancelledError:pass
        except Exception:traceback.print_exc()
        finally:
            s.conns.discard(w)
            try:w.close()
            except Exception:pass
    async def stop(s):
        for w in list(s.conns):
            try:w.transport.abort()
            except Exception:pass
        s.sv.close()
class PG(Game):
    """和 Game 一样用，只是走真的本地服务器。wire=(KB每秒,毫秒)；flap、miss、bad 见 Srv；persist 目录用来测第二次打开"""
    def __init__(s,*a,wire=None,flap=None,miss=None,bad='err',user=None,edit=None,**k):
        super().__init__(*a,**k);s.wire=wire;s.flap=flap;s.miss=miss;s.bad=bad;s.user=user;s.edit=edit;s.ext=[]
    async def __aenter__(s):
        await s.slot.get();s.p=await async_playwright().start()
        src=open(s.root+'/index.html',encoding='utf8').read();assert '/* party05-end */' in src;s.lines=src.split('\n')
        if s.edit:src=s.edit(src)
        s.src=src.replace('/* party05-end */','window.__ev=s=>eval(s);/* party05-end */')
        s.srv=Srv(s.root,s.src.encode(),*(s.wire or (0,0)),flap=s.flap,miss=s.miss,bad=s.bad);await s.srv.start()
        kw=dict(viewport={'width':s.w,'height':s.h},device_scale_factor=s.dpr,is_mobile=True,has_touch=True,locale='zh-CN',timezone_id='Asia/Ho_Chi_Minh')
        if s.engine=='webkit':s.b=await s.p.webkit.launch()
        else:
            kw['service_workers']='allow' if s.sw else 'block'
            s.b=await s.p.chromium.launch(executable_path=os.environ.get('KH_CHROME') or next(p for p in ['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'] if os.path.exists(p)),args=['--no-sandbox','--mute-audio','--disable-dev-shm-usage','--enable-precise-memory-info','--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1','--autoplay-policy=no-user-gesture-required']+s.args)
        s.ctx=await s.b.new_context(**kw)
        if s.engine=='webkit':await s.ctx.route(lambda u:not u.startswith(s.srv.base) and not u.startswith('data:') and not u.startswith('blob:'),lambda r:r.abort())
        if s.init:await s.ctx.add_init_script(s.init)
        if s.safe:await s.ctx.add_init_script("document.addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent=%s;document.head.appendChild(s)})"%json.dumps(SAFECSS))
        await s.page();return s
    async def page(s):
        s.pg=await s.ctx.new_page()
        s.pg.on('pageerror',lambda e:s.errors.append(s._loc(e.stack or str(e))))
        s.pg.on('console',lambda m:s.errors.append('console.'+m.type+' '+m.text[:400]) if m.type=='error' and 'net::ERR' not in m.text and '404' not in m.text and 'Failed to load' not in m.text else None)
        s.pg.on('crash',lambda *a:s.errors.append('页面崩溃'))
        s.pg.on('request',lambda r:s.ext.append(r.url[:140]) if not r.url.startswith((s.srv.base,'data:','blob:')) else None)
        s.cdp=None
        if s.engine!='webkit':
            s.cdp=await s.ctx.new_cdp_session(s.pg)
            if s.throttle:await s.cdp.send('Emulation.setCPUThrottlingRate',{'rate':s.throttle})
    async def __aexit__(s,*a):
        try:
            await s.b.close();await s.p.stop();await s.srv.stop()
        finally:s.slot.put()
    async def open(s,query='',settle=1.2):
        await s.pg.goto(s.srv.base+'index.html'+query,timeout=240000);await s.pg.wait_for_function('!!window.__ev',timeout=240000);await asyncio.sleep(settle)
async def pboot(cls='mage',tree=0,gear='T3',lv=40,fac='seal',sex='male',quiet=True,char=True,**kw):
    g=PG(**kw);await g.__aenter__()
    try:
        await g.open()
        if quiet:await g.ev(QUIET)
        await g.ev(TOUCH)
        if char:
            r=await g.char(cls,tree,gear,lv,fac,sex)
            if isinstance(r,dict):print('造角色出错',r)
        return g
    except BaseException:await g.__aexit__();raise
# 量时间：做一个动作，等「能动」和「画面齐」（除音乐以外最后一个文件到手）
LIVE="(!!G&&SCREEN==='play'&&!PAUSED&&!(typeof khAtlas==='function'&&khAtlas(G)?.loading)&&!document.querySelector('#qloading')?.classList.contains('on'))"
async def timeit(g,act,ok=LIVE,cap=120,shots=(),name='',quiet=2.0,fire=None):
    s=g.srv;n0=len(s.log);t0=time.time();left=sorted(shots);mv=None;pics=[]
    if fire:await fire()
    else:
        r=await g.ev(act)
        if isinstance(r,dict) and r.get('__err'):print('动作出错',name,r)
    while time.time()-t0<cap:
        now=time.time()-t0
        if left and now>=left[0]:
            k=left.pop(0)
            try:pics.append((k,await g.shot('%s_%05.1fs'%(name,k),70)))
            except Exception as e:print('截图失败',e)
        if mv is None:
            r=await g.ev(ok)
            if r and not isinstance(r,dict):mv=time.time()-t0
        L=s.log[n0:];img=[x for x in L if not x[2].endswith('.mp3')]
        last=max([x[1] or time.time() for x in L] or [t0])
        if mv is not None and s.active==0 and time.time()-last>quiet and not left:break
        await asyncio.sleep(.05)
    L=s.log[n0:];img=[x for x in L if not x[2].endswith('.mp3')];snd=[x for x in L if x[2].endswith('.mp3')]
    e=[x[1] for x in img if x[1]]
    return dict(name=name,move=round(mv,2) if mv is not None else None,full=round(max(e)-t0,2) if e else 0,req=len(img),kb=round(sum(x[3] for x in img)/1024),snd=len(snd),sndkb=round(sum(x[3] for x in snd)/1024),sndend=round(max([x[1] or 0 for x in snd])-t0,2) if snd else 0,bad=sum(1 for x in L if x[4]!=200),files=sorted({x[2] for x in img}),timeout=time.time()-t0>=cap)
def brief(r):return ' | '.join('%s=%s'%(k,v) for k,v in r.items() if k!='files')
# 内存账：把建过的画布和图片都记下来（弱引用），随时能数还活着多少
MEM=r"""(()=>{if(window.__mem)return;const cv=[],im=[];let cn=0,inn=0;const mk=Document.prototype.createElement;
Document.prototype.createElement=function(n,...a){const e=mk.call(this,n,...a);if(String(n).toLowerCase()==='canvas'){cn++;cv.push(new WeakRef(e))}else if(String(n).toLowerCase()==='img'){inn++;im.push(new WeakRef(e))}return e};
const I=window.Image;window.Image=function(w,h){const e=new I(w,h);inn++;im.push(new WeakRef(e));return e};window.Image.prototype=I.prototype;
const OC=window.OffscreenCanvas;let on=0;const oc=[];if(OC){window.OffscreenCanvas=function(w,h){const e=new OC(w,h);on++;oc.push(new WeakRef(e));return e};window.OffscreenCanvas.prototype=OC.prototype}
const cib=window.createImageBitmap;const bm=[];let bn=0;if(cib)window.createImageBitmap=async(...a)=>{const b=await cib(...a);bn++;bm.push(new WeakRef(b));return b};
const live=(L)=>{let k=0;const o=[];for(let i=0;i<L.length;i++){const e=L[i].deref();if(e){L[k++]=L[i];o.push(e)}}L.length=k;return o};
window.__wipe=()=>{let n=0;for(const e of live(cv)){if(e.id==='cv')continue;try{const x=e.getContext('2d');if(!x)continue;x.save();x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';x.clearRect(0,0,e.width,e.height);x.restore();n++}catch(_){}}return n};
window.__mem=(full)=>{const c=live(cv),d=live(im),o=live(oc),b=live(bm);const all=new Set([...c,...document.querySelectorAll('canvas')]);let ca=0,cm=0,cmx='';for(const e of all){const s=e.width*e.height;ca+=s;if(s>cm){cm=s;cmx=e.width+'x'+e.height}}
let ia=0,ix=0,ixs='',load=0;for(const e of d){const s=e.naturalWidth*e.naturalHeight;if(s){load++;ia+=s;if(s>ix){ix=s;ixs=e.naturalWidth+'x'+e.naturalHeight+' '+(e.src||'').slice(0,5)}}}
let oa=0;for(const e of o)oa+=e.width*e.height;let ba=0;for(const e of b)ba+=e.width*e.height;
const r={canvas:all.size,canvasMB:+(ca*4/1048576).toFixed(1),maxCanvas:cmx,images:load,imageMB:+(ia*4/1048576).toFixed(1),maxImage:ixs,off:o.length,offMB:+(oa*4/1048576).toFixed(1),bitmaps:b.length,bitmapMB:+(ba*4/1048576).toFixed(1),madeCanvas:cn,madeImage:inn,heapMB:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):0,dom:document.querySelectorAll('*').length};
if(full){r.topCanvas=[...all].map(e=>[e.width*e.height,e.width+'x'+e.height,e.id||'']).sort((a,b)=>b[0]-a[0]).slice(0,14).map(x=>x[1]+(x[2]?'#'+x[2]:''));r.topImage=d.filter(e=>e.naturalWidth).map(e=>[e.naturalWidth*e.naturalHeight,e.naturalWidth+'x'+e.naturalHeight,(e.currentSrc||e.src).slice(0,60)]).sort((a,b)=>b[0]-a[0]).slice(0,14).map(x=>x[1]+' '+x[2])}
return r};})()"""
async def gc(g):
    if g.cdp:
        for i in range(2):await g.cdp.send('HeapProfiler.collectGarbage');await asyncio.sleep(.15)
async def mem(g,full=False):
    await gc(g);r=await g.pg.evaluate('f=>window.__mem(f)',full)
    if g.cdp:
        d=await g.cdp.send('Memory.getDOMCounters');r['nodes']=d['nodes'];r['listeners']=d['jsEventListeners']
        m=await g.cdp.send('Performance.getMetrics') if getattr(g,'_perf',0) else None
    return r
