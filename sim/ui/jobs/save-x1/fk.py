# save 组专用：https 假域名（才有加密功能）+ 假云端 + 假中转站。所有请求都在本机拦下，绝不出网
from kh import *
import time as _t
B32='0123456789ABCDEFGHJKMNPQRSTVWXYZ'
class Cloud:
    """照旧文档写的规则：只追加，每台设备留最近 3 份，每个码总共 8 份，单份 60 万字"""
    def __init__(self,trim=True):self.rows=[];self.n=0;self.trim=trim;self.mode='';self.calls=[];self.delay=0
    def handle(self,fn,q):
        self.calls.append(fn);c=q.get('p_code')
        if self.mode in ('429','500'):return int(self.mode),{'message':'x'}
        if self.mode=='badlist' and fn=='cs_list':return 200,{'oops':1}
        if fn=='cs_list':return 200,[{'id':r['id'],'meta':r['meta']} for r in reversed(self.rows) if r['c']==c]
        if fn=='cs_get':
            r=next((r for r in self.rows if r['c']==c and r['id']==q['p_id']),None)
            if not r:return 200,None
            d=r['data'];return 200,{'data':d[:-9]+'AAAAAAAAA' if self.mode=='baddata' else d}
        if fn=='cs_put':
            if len(q['p_data'])>600000:return 400,{'message':'too big'}
            self.n+=1;i=self.n;self.rows.append({'c':c,'id':i,'dev':q['p_dev'],'data':q['p_data'],'meta':q['p_meta'],'at':_t.time()})
            if self.trim:
                mine=[r for r in self.rows if r['c']==c and r['dev']==q['p_dev']]
                for r in mine[:-3]:self.rows.remove(r)
                al=[r for r in self.rows if r['c']==c]
                for r in al[:-8]:self.rows.remove(r)
            if self.mode=='dropack':self.mode='';return None,None
            return 200,{'id':i}
        return 404,{}
class Relay:
    def __init__(self):self.box={};self.mode='';self.calls=[]
    def handle(self,q):
        self.calls.append(q['op'])
        if self.mode=='500':return 500,{'ok':False}
        if q['op']=='put':self.box[q['id']]=(q['box'],q['revoke'],_t.time());return 200,{'ok':True,'expires':int(_t.time()*1000)+1800000}
        b=self.box.get(q['id'])
        if q['op']=='get':return (200,{'ok':True,'box':b[0]}) if b else (404,{'ok':False,'error':'missing'})
        if q['op']=='remove':
            if b and b[1]==q.get('revoke'):self.box.pop(q['id'])
            return 200,{'ok':True}
        return 400,{'ok':False}
class SG(Game):
    def __init__(self,cloud=None,relay=None,**kw):super().__init__(**kw);self.cloud=cloud;self.relay=relay;self.out=[]
    async def _route(self,r):
        u=r.request.url
        if u.startswith('https://game.test/'):
            path=u[len('https://game.test/'):].split('?')[0].split('#')[0]
            if self.offline or any(re.search(m,path) for m in self.missing):self.reqs.append([path,0,-1]);return await r.abort()
            if path in ('','index.html'):body=self.src.encode();ct=CT['html']
            else:
                try:body=open(self.root+'/'+path,'rb').read()
                except Exception:self.reqs.append([path,0,404]);return await r.fulfill(status=404,body='')
                ct=CT.get(path.rsplit('.',1)[-1],'application/octet-stream')
            self.reqs.append([path,len(body),200])
            try:await r.fulfill(body=body,content_type=ct)
            except Exception:pass
            return
        h={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'}
        if r.request.method=='OPTIONS' and ('rest/v1/rpc/' in u or 'v1/transfer' in u):return await r.fulfill(status=200,headers=h,body='')
        self.out.append([r.request.method,u[:160],len(r.request.post_data or ''),{k:(v[:24]+'…' if len(v)>24 else v) for k,v in r.request.headers.items() if k in ('apikey','authorization','content-type','referer','cookie')}])
        if 'rest/v1/rpc/' in u and self.cloud and not self.offline:
            if self.cloud.delay:await asyncio.sleep(self.cloud.delay)
            s,b=self.cloud.handle(u.rsplit('/',1)[-1],json.loads(r.request.post_data))
            if s is None:return await r.abort()
            return await r.fulfill(status=s,headers=h,content_type='application/json',body=json.dumps(b))
        if 'v1/transfer' in u and self.relay and not self.offline:
            s,b=self.relay.handle(json.loads(r.request.post_data));return await r.fulfill(status=s,headers=h,content_type='application/json',body=json.dumps(b))
        self.reqs.append(['外站 '+u[:120],0,0]);await r.abort()
    async def __aenter__(self):      # 导入、接档以后网页会自己重开，取值撞上重开就等它开好再取一次
        await super().__aenter__();o=self.pg.evaluate
        async def pe(x,arg=None):
            for k in range(40):
                try:return await o(x,arg)
                except Exception as e:
                    if 'context was destroyed' not in str(e) and 'navigation' not in str(e):raise
                    await asyncio.sleep(.5)
                    try:await self.pg.wait_for_function('!!window.__ev',timeout=60000)
                    except Exception:pass
            raise Exception('网页一直没开好')
        self.pg.evaluate=pe;return self
    async def ev(self,s):
        for k in range(30):
            r=await super().ev(s)
            if isinstance(r,dict) and '__ev is not a function' in str(r.get('__err','')):await asyncio.sleep(.5);continue
            return r
        return r
    async def home(self,sec=20):      # 等网页重开完、回到首页
        t=_t.time()
        while _t.time()-t<sec:
            await asyncio.sleep(.4)
            if await self.ev("(SCREEN==='home'||SCREEN==='play'||SCREEN==='title')&&!KC.leaving?1:0")==1:return True
        return False
    async def open(self,query=''):
        await self.pg.goto('https://game.test/index.html'+query,timeout=120000);await self.pg.wait_for_function('!!window.__ev',timeout=120000);await asyncio.sleep(1.2);await self.ev(TOUCH)
    async def eva(self,s):      # 能等异步的 ev
        r=await self.pg.evaluate("async s=>{try{const v=await window.__ev(s);return v===undefined?null:JSON.stringify(v)}catch(e){return JSON.stringify({__err:String(e&&e.stack||e).slice(0,600)})}}",s)
        return None if r is None else json.loads(r)
    async def click(self,sel,wait_=.5):
        r=await self.pg.evaluate("s=>{const e=document.querySelector(s);if(!e)return '没有这个按钮';if(e.hidden||!e.offsetParent)return '按钮没显示';if(e.disabled)return '按钮是灰的';e.click();return ''}",sel);await asyncio.sleep(wait_);return r
    async def tapsel(self,sel,wait_=.5):      # 真手指点
        b=await self.pg.evaluate("s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,r.width,r.height]}",sel)
        if not b or b[2]<=0:return '没有'
        await self.pg.touchscreen.tap(b[0],b[1]);await asyncio.sleep(wait_);return b
    async def text(self,sel):return await self.pg.evaluate("s=>{const e=document.querySelector(s);return e?(e.hidden?'(藏)':'')+e.textContent:null}",sel)
async def sboot(cls='mage',tree=0,gear='T3',lv=40,fac='seal',sex='male',quiet=True,char=True,cloud=None,relay=None,name='检查员',**kw):
    g=SG(cloud=cloud,relay=relay,**kw);await g.__aenter__()
    try:
        await g.open()
        if quiet:await g.ev(QUIET)
        if char:
            r=await g.char(cls,tree,gear,lv,fac,sex,name)
            if isinstance(r,dict):print('造角色出错',r)
        return g
    except BaseException:await g.__aexit__();raise
CLK="""(()=>{const D=Date;let off=Number(localStorage.getItem('__off')||0);class X extends D{constructor(...a){super(...(a.length?a:[D.now()+off]))}static now(){return D.now()+off}}
window.Date=X;window.__shift=ms=>{off+=ms;localStorage.setItem('__off',off);return new X().toString()};window.__setnow=t=>{off=t-D.now();localStorage.setItem('__off',off);return new X().toString()}})()"""
# 看一页里有没有字被切掉、按钮跑出屏幕、互相盖住、太小点不到
LAY="""(root)=>{const R=document.querySelector(root);if(!R)return ['没有 '+root];const W=innerWidth,H=innerHeight,out=[];const vis=e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return r.width>0&&r.height>0&&c.visibility!=='hidden'&&c.opacity!=='0'&&!e.hidden};
const nm=e=>(e.id?'#'+e.id:'')+'「'+(e.textContent||e.placeholder||e.value||'').trim().slice(0,16)+'」';
const sc=e=>{for(let p=e.parentElement;p&&p!==document.body;p=p.parentElement){const o=getComputedStyle(p).overflowY;if((o==='auto'||o==='scroll')&&p.scrollHeight>p.clientHeight+1)return p}return null};
const btn=[...R.querySelectorAll('button,input:not([type=file]),select')].filter(vis);
for(const e of btn){const r=e.getBoundingClientRect(),s=sc(e);if(!s&&(r.left<-1||r.top<-1||r.right>W+1||r.bottom>H+1))out.push('出屏 '+nm(e)+' '+[r.left,r.top,r.right,r.bottom].map(Math.round));
 if(e.scrollWidth>e.clientWidth+2&&e.tagName==='BUTTON')out.push('字放不下 '+nm(e)+' '+e.scrollWidth+'>'+e.clientWidth);if(Math.min(r.width,r.height)<26)out.push('太小 '+nm(e)+' '+Math.round(r.width)+'x'+Math.round(r.height))}
for(let i=0;i<btn.length;i++)for(let j=i+1;j<btn.length;j++){const a=btn[i].getBoundingClientRect(),b=btn[j].getBoundingClientRect();if(btn[i].contains(btn[j])||btn[j].contains(btn[i]))continue;const x=Math.min(a.right,b.right)-Math.max(a.left,b.left),y=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);if(x>3&&y>3)out.push('重叠 '+nm(btn[i])+' 和 '+nm(btn[j])+' '+Math.round(x)+'x'+Math.round(y))}
for(const e of R.querySelectorAll('*')){if(e.children.length||!vis(e)||!e.textContent.trim())continue;const c=getComputedStyle(e);if(e.scrollWidth>e.clientWidth+2&&c.overflow!=='visible'&&e.clientWidth)out.push('文字被切 '+nm(e));const f=parseFloat(c.fontSize)*(e.getBoundingClientRect().height/(e.offsetHeight||1));if(f<9.5)out.push('字太小 '+nm(e)+' '+f.toFixed(1)+'px')}
return out}"""
async def lay(g,root):return await g.pg.evaluate(LAY,root)
