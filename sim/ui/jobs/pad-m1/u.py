# 界面体检公用：页面签名、体检、点按、截图。本机和云端同一份
from kh import *
import collections,statistics
from PIL import ImageStat
SIG=r"""()=>{const on=[...document.querySelectorAll('.scr.on')].map(e=>e.id),vis=e=>{const r=e.getBoundingClientRect();return r.width>1&&r.height>1&&getComputedStyle(e).visibility!=='hidden'};
 const root=document.querySelector('.scr.on')||document.querySelector('#ui');const t=document.querySelector('#s-pop.on #ptitle');
 const tabs=[...root.querySelectorAll('.on,[aria-pressed=true],[aria-selected=true]')].filter(vis).filter(e=>/^(BUTTON|LI|A|SPAN|DIV)$/.test(e.tagName)&&(e.innerText||'').length<14).map(e=>(e.innerText||'').replace(/\s+/g,'').replace(/[\d,.%/]+/g,'#')).slice(0,8);
 const cover=[...document.querySelectorAll('.kc-cover,#kh-tab-conflict')].map(e=>e.id);
 return {scr:on.join(','),title:t?t.innerText:(root.querySelector('h1,h2,h3,header strong,header b')||{}).innerText||'',tabs,n:root.querySelectorAll('button').length,cover,txt:(root.innerText||'').replace(/\s+/g,' ').slice(0,160)}}"""
AUD=r"""(opt)=>{
 const vis=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);if(!(r.width>1&&r.height>1)||s.visibility==='hidden'||s.display==='none'||(e.offsetParent===null&&s.position!=='fixed'))return null;return r};
 const clipOf=e=>{let b={x:0,y:0,r:innerWidth,b:innerHeight};for(let p=e.parentElement;p&&p!==document.body;p=p.parentElement){const s=getComputedStyle(p);if(/auto|scroll|hidden|clip/.test(s.overflowX+s.overflowY)){const r=p.getBoundingClientRect();b={x:Math.max(b.x,r.x),y:Math.max(b.y,r.y),r:Math.min(b.r,r.right),b:Math.min(b.b,r.bottom)}}}return b};
 const shown=(e,r)=>{const c=clipOf(e),x=Math.max(r.x,c.x),y=Math.max(r.y,c.y),X=Math.min(r.right,c.r),Y=Math.min(r.bottom,c.b);return X-x>2&&Y-y>2?{x,y,r:X,b:Y,full:X-x>r.width-2&&Y-y>r.height-2}:null};
 const nm=e=>((e.innerText||'').replace(/\s+/g,' ').trim()||e.getAttribute('aria-label')||e.title||e.id||e.className||e.tagName).toString().slice(0,18);
 const opa=e=>{let o=1;for(let p=e;p&&p!==document.documentElement;p=p.parentElement)o*=+getComputedStyle(p).opacity;return o};
 const covers=[...document.querySelectorAll('.kc-cover,#kh-tab-conflict')];const base=covers.length?covers[covers.length-1]:document.body;
 const SEL='button,.btn,input,select,summary,[role=button],[onclick],[data-k],[data-khslot],[data-khbag],.tcard,.tn,.skt,.whc,canvas[data-k]';
 const B=[...base.querySelectorAll(SEL)].filter((e,i,a)=>!(e.parentElement&&e.parentElement.closest('button'))).map(e=>{const r=vis(e);return r&&{e,r,s:shown(e,r)}}).filter(o=>o&&o.s);
 const at=(x,y)=>document.elementFromPoint(Math.min(innerWidth-1,Math.max(0,x)),Math.min(innerHeight-1,Math.max(0,y)));
 const top=o=>{const t=at((o.s.x+o.s.r)/2,(o.s.y+o.s.b)/2);return t&&(t===o.e||o.e.contains(t))};
 const act=B.filter(o=>!o.e.disabled);
 const small=[],over=[],cov=[],off=[],btns=[];
 for(const o of B){const r=o.r,cs=getComputedStyle(o.e);btns.push([nm(o.e),Math.round(r.x),Math.round(r.y),+r.width.toFixed(1),+r.height.toFixed(1),o.e.disabled?1:0,o.e.id||'',(o.e.className||'').toString().slice(0,40),cs.borderRadius,cs.fontFamily.split(',')[0].replace(/"/g,''),cs.fontSize,cs.letterSpacing])}
 for(const o of act){const r=o.r;if(getComputedStyle(o.e).pointerEvents==='none')continue;
  if(Math.min(r.width,r.height)<36){let g=0;const a=getComputedStyle(o.e,'::before'),b=getComputedStyle(o.e,'::after');for(const z of [a,b])if(z.position==='absolute'&&z.content!=='none'&&parseFloat(z.top)<0)g=Math.max(g,-parseFloat(z.top));const k=r.height/(o.e.offsetHeight||r.height);small.push([nm(o.e),+r.width.toFixed(0),+r.height.toFixed(0),g?+(r.height+2*g*k).toFixed(0):0])}
  if(o.s.full&&!top(o)){const t=at((o.s.x+o.s.r)/2,(o.s.y+o.s.b)/2);if(!(t&&t.contains(o.e)))cov.push([nm(o.e),t?nm(t)+'.'+(t.id||t.className):'屏外',Math.round(r.x),Math.round(r.y)])}
  if((r.x<-1||r.y<-1||r.right>innerWidth+1||r.bottom>innerHeight+1)&&!o.e.closest('.scroll,.skr'))off.push([nm(o.e),Math.round(r.x),Math.round(r.y),Math.round(r.right),Math.round(r.bottom)])}
 for(let i=0;i<act.length;i++)for(let j=i+1;j<act.length;j++){const a=act[i],b=act[j];if(a.e.contains(b.e)||b.e.contains(a.e))continue;const w=Math.min(a.s.r,b.s.r)-Math.max(a.s.x,b.s.x),h=Math.min(a.s.b,b.s.b)-Math.max(a.s.y,b.s.y);if(w>3&&h>3&&top(a)&&top(b))over.push([nm(a.e),nm(b.e),Math.round(w),Math.round(h)])}
 // 相邻可点的缝
 let gap=[];for(let i=0;i<act.length;i++)for(let j=i+1;j<act.length;j++){const a=act[i].s,b=act[j].s;const dx=Math.max(a.x,b.x)-Math.min(a.r,b.r),dy=Math.max(a.y,b.y)-Math.min(a.b,b.b);if(dx<0&&dy>=0&&dy<4||dy<0&&dx>=0&&dx<4){const h=Math.min(a.b-a.y,b.b-b.y),w=Math.min(a.r-a.x,b.r-b.x);if(Math.min(h,w)<30)gap.push([nm(act[i].e),nm(act[j].e),+Math.max(dx,dy).toFixed(1)])}}
 const texts=[],cut=[],tiny={},notch=[];let chars=0;const W=document.createTreeWalker(base,NodeFilter.SHOW_TEXT);let n;const S=opt.safe||[0,0,0];
 while(n=W.nextNode()){const t=n.data.replace(/\s+/g,' ').trim();if(!t)continue;const e=n.parentElement;if(!e||/SCRIPT|STYLE|OPTION/.test(e.tagName))continue;const er=vis(e);if(!er)continue;
  const R=document.createRange();R.selectNodeContents(n);const r=R.getBoundingClientRect();if(r.width<1)continue;const s=shown(e,r);if(!s)continue;const x=at((s.x+s.r)/2,(s.y+s.b)/2);if(!x||!(x===e||e.contains(x)||x.contains(e)))continue;chars+=t.length;
  const cs=getComputedStyle(e),k=e.offsetWidth?er.width/e.offsetWidth:1,rot=innerHeight>innerWidth,fs=parseFloat(cs.fontSize)*(rot?(e.offsetHeight?er.width/e.offsetHeight:1):k);
  if(texts.length<260)texts.push([t.slice(0,24),Math.round(s.x),Math.round(s.y),Math.round(s.r-s.x),Math.round(s.b-s.y),cs.webkitTextFillColor&&cs.webkitTextFillColor!==cs.color?cs.webkitTextFillColor:cs.color,+opa(e).toFixed(2),+fs.toFixed(1),+cs.fontWeight]);
  if(fs<10.2)(tiny[fs.toFixed(1)]=tiny[fs.toFixed(1)]||[]).push(t.slice(0,14));
  for(let p=e,d=0;p&&d<3;p=p.parentElement,d++){const c=getComputedStyle(p);if(/hidden|clip/.test(c.overflowX)&&p.scrollWidth>p.clientWidth+2&&r.right>p.getBoundingClientRect().right+1.5){cut.push([t.slice(0,26),'横',c.textOverflow,Math.round(p.scrollWidth-p.clientWidth)]);break}
   if(/hidden|clip/.test(c.overflowY)&&r.bottom>p.getBoundingClientRect().bottom+3&&p.clientHeight>0){cut.push([t.slice(0,26),'竖','',Math.round(r.bottom-p.getBoundingClientRect().bottom)]);break}}
  if(S[0]&&(s.x<S[0]-1||s.r>innerWidth-S[1]+1||s.b>innerHeight-S[2]+1))notch.push([t.slice(0,16),Math.round(s.x),Math.round(s.y),Math.round(s.r),Math.round(s.b)])}
 for(const o of act)if(S[0]&&(o.s.x<S[0]-1||o.s.r>innerWidth-S[1]+1||o.s.b>innerHeight-S[2]+4))notch.push(['键 '+nm(o.e),Math.round(o.s.x),Math.round(o.s.y),Math.round(o.s.r),Math.round(o.s.b)]);
 for(const q in tiny)tiny[q]=[...new Set(tiny[q])].slice(0,14);
 const scr=[...base.querySelectorAll('*')].filter(e=>{const c=getComputedStyle(e);return vis(e)&&(/auto|scroll/.test(c.overflowY)&&e.scrollHeight>e.clientHeight+3||/auto|scroll/.test(c.overflowX)&&e.scrollWidth>e.clientWidth+3)}).map(e=>{const c=getComputedStyle(e),r=e.getBoundingClientRect();let ta=[];for(let p=e;p&&p!==document.body;p=p.parentElement){const t=getComputedStyle(p).touchAction;if(t!=='auto')ta.push(t)}return [e.id||(e.className||'').toString().slice(0,30)||e.tagName,e.clientWidth,e.clientHeight,e.scrollWidth,e.scrollHeight,Math.round(r.x),Math.round(r.y),getComputedStyle(e).touchAction]});
 return {btn:B.length,btns,small,over,gap:gap.slice(0,20),cov,off,tiny,cut,chars,texts,scr,notch,w:innerWidth,h:innerHeight}}"""
def lum(c):
    v=[(x/255)/12.92 if x/255<=.03928 else ((x/255+.055)/1.055)**2.4 for x in c[:3]];return .2126*v[0]+.7152*v[1]+.0722*v[2]
def ratio(a,b):
    a,b=lum(a),lum(b);return (max(a,b)+.05)/(min(a,b)+.05)
def rgba(s):
    m=re.findall(r'[\d.]+',s or '');v=[float(x) for x in m[:4]];return (v+[1])[:4] if len(v)==3 else v if len(v)==4 else [255,255,255,1]
def contrast(path,A):      # 对比度：背景取文字框里最常见的亮度那一档，文字用计算出来的颜色
    im=Image.open(path).convert('RGB');k=im.width/A['w'];out=[]
    for t,x,y,w,h,col,op,fs,fw in A['texts']:
        c=rgba(col)
        if c[3]*op<.05 or w<3 or h<3:continue
        box=im.crop((int(x*k),int(y*k),int((x+w)*k)+1,int((y+h)*k)+1)).resize((min(80,max(4,int(w*k))),min(30,max(4,int(h*k)))));px=list(box.getdata())
        # 背景：离文字色最远的那一半像素的中位
        px.sort(key=lambda p:-sum((p[i]-c[i])**2 for i in range(3)));px=px[:max(3,len(px)//2)];bg=[statistics.median(p[i] for p in px) for i in range(3)]
        a=c[3]*op;fg=[c[i]*a+bg[i]*(1-a) for i in range(3)];r=ratio(fg,bg);big=fs>=18 or fs>=14 and fw>=700
        if r<(3 if big else 4.5):out.append([t,round(r,1),round(fs,1),x,y])
    return sorted(out,key=lambda v:v[1])
async def aud(g,name,shot=True,q=84):
    if shot:await g.shot(name,q)
    A=await g.pg.evaluate(AUD,{'safe':[47,47,21] if g.safe and g.w==844 else [59,59,21] if g.safe else None});sg=await g.pg.evaluate(SIG)
    if shot:A['low']=contrast(os.path.join(OUT,name+'.jpg'),A)
    A['sig']=sg;A['name']=name;return A
def pa(A,full=False):
    s=A['sig'];print('##',A['name'],'|',s['scr'],'|',s['title'].replace('\n',' '),'| 按钮',A['btn'],'字',A['chars'])
    for k,n in (('small','小'),('over','叠'),('gap','贴'),('cov','盖'),('off','出屏'),('tiny','小字'),('cut','截'),('scr','滚'),('notch','刘海'),('low','暗')):
        v=A.get(k)
        if v:print('  ',n,J(v if full or isinstance(v,dict) else v[:16]))
async def tapxy(g,x,y,wait=.45):await g.tap(x,y);await asyncio.sleep(wait)
async def click(g,sel=None,txt=None,i=0,wait=.45,quiet=False):
    """真触摸点一个元素：sel 选择器、txt 文字包含；返回 [x,y,名字] 或 None"""
    r=await g.pg.evaluate("""([s,t,i])=>{const L=[...document.querySelectorAll(s||'button,.btn,.tab,[data-k],summary')].filter(e=>{const r=e.getBoundingClientRect();return r.width>1&&r.height>1&&getComputedStyle(e).visibility!=='hidden'&&(!t||((e.innerText||'')+' '+(e.getAttribute('aria-label')||'')).replace(/\\s+/g,'').includes(t.replace(/\\s+/g,'')))});const e=L[i];if(!e)return null;const a=e.getBoundingClientRect();if(a.y<0||a.bottom>innerHeight||a.x<0||a.right>innerWidth||e.closest('.scroll,.skr'))e.scrollIntoView({block:'nearest',inline:'nearest'});const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,((e.innerText||'')||e.getAttribute('aria-label')||e.id||'').replace(/\\s+/g,' ').slice(0,20)]}""",[sel,txt,i])
    if not r:
        if not quiet:print('   没找到',sel,txt,i)
        return None
    await g.tap(r[0],r[1]);await asyncio.sleep(wait);return r
async def scr(g):return await g.ev("SCREEN")
async def cdp(g):
    if not hasattr(g,'_cdp'):g._cdp=await g.ctx.new_cdp_session(g.pg)
    return g._cdp
async def touch(g,kind,pts):
    c=await cdp(g);await c.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':[{'x':p[0],'y':p[1],'id':i} for i,p in enumerate(pts)]})
async def drag(g,a,b,steps=8,dt=.02,hold=0):
    await touch(g,'touchStart',[a])
    for i in range(1,steps+1):await touch(g,'touchMove',[(a[0]+(b[0]-a[0])*i/steps,a[1]+(b[1]-a[1])*i/steps)]);await asyncio.sleep(dt)
    if hold:await asyncio.sleep(hold)
    await touch(g,'touchEnd',[])
async def errs(g,tag=''):
    f=await g.ev("khFaults().map(r=>[r.where,r.n,r.text.slice(0,300)])")
    if g.errors or f:print('!! 报错',tag,J(g.errors[:6]),J(f)[:1500])
    return bool(g.errors or f)
RICH="""ch.gold=86420;ch.pot=12;const T=['T1','T2'];const pool=[];for(const k in ITEM){const it=ITEM[k];if(!it||it.khOrange||it.legend)continue;if(canUse(ch.cls,it))pool.push(k)}
let s=7;const R=()=>(s=(s*16807)%2147483647)/2147483647;ch.bag=[];for(let i=0;i<30;i++){const id=pool[Math.floor(R()*pool.length)];if(!ch.bag.includes(id))ch.bag.push(id)}"""
