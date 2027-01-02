# 新玩家的手和眼：真触摸（CDP），虚拟时钟（想事情时游戏停住），截图。只截图、推时间、读报错、看等级和时间。
import asyncio,json,os,time
import re as _re
from PIL import Image
import sys
(lambda d:d and sys.path.insert(0,d))(os.environ.get('KH_PY'))
from kh import *
ND=os.environ.get('NB_DIR','.')
VC=r"""(()=>{if(window.__vc)return;
const P=performance,rn=P.now.bind(P),rst=window.setTimeout.bind(window),rct=window.clearTimeout.bind(window),rsi=window.setInterval.bind(window),rci=window.clearInterval.bind(window),rraf=window.requestAnimationFrame.bind(window),rcaf=window.cancelAnimationFrame.bind(window),rdn=Date.now.bind(Date);
const C=window.__vc={on:false,vt:0,seq:1e7,T:new Map(),R:new Map(),err:[],rn};
P.now=()=>C.on?C.vt:rn();Date.now=()=>C.on?C.d0+(C.vt-C.v0):rdn();
const mk=(f,ms,every,a)=>{const id=++C.seq;C.T.set(id,{id,at:C.vt+Math.max(1,+ms||0),f,a,every:every?Math.max(4,+ms||0):null});return id};
window.setTimeout=(f,ms,...a)=>C.on?mk(f,ms,0,a):rst(f,ms,...a);
window.setInterval=(f,ms,...a)=>C.on?mk(f,ms,1,a):rsi(f,ms,...a);
window.clearTimeout=window.clearInterval=id=>{if(id>=1e7)C.T.delete(id);else{rct(id);rci(id)}};
window.requestAnimationFrame=f=>{if(!C.on)return rraf(f);const id=++C.seq;C.R.set(id,f);return id};
window.cancelAnimationFrame=id=>{if(id>=1e7)C.R.delete(id);else rcaf(id)};
C.start=()=>{C.vt=C.v0=rn();C.d0=rdn();C.on=true;return 1};
C.go=async(ms,pe=6)=>{const end=C.vt+ms;let n=0,last=rn();
 const run=(f,a)=>{try{typeof f==='function'?f(...a):0}catch(e){C.err.push(String(e&&e.stack||e).slice(0,600))}};
 while(C.vt<end-.01){const next=Math.min(end,C.vt+1000/60);
  for(let k=0;k<400;k++){let b=null;for(const t of C.T.values())if(t.at<=next&&(!b||t.at<b.at))b=t;if(!b)break;C.vt=Math.max(C.vt,b.at);if(b.every!=null)b.at=C.vt+b.every;else C.T.delete(b.id);run(b.f,b.a)}
  C.vt=next;const fs=[...C.R.values()];C.R.clear();const paint=n%pe===0||C.vt>=end-20;if(window.__skip)window.__skip(!paint);
  for(const f of fs)run(f,[C.vt]);n++;
  if(rn()-last>24){await new Promise(r=>{const c=new MessageChannel();c.port1.onmessage=()=>r();c.port2.postMessage(0)});last=rn()}}
 if(window.__skip)window.__skip(false);return Math.round(C.vt-C.v0)};
})()"""
class NB:
    """g 是 kh.Game；t0 起点；所有动作都用真触摸"""
    def __init__(s,g):s.g=g;s.pts={};s.n=0;s.jp=ND+'/journal.jsonl';s.base=0
    async def init(s,base=0):
        s.cdp=await s.g.ctx.new_cdp_session(s.g.pg);s.base=base
        await s.g.ev("window.__skip=v=>{khPaintNext=v?1e15:0},1");await s.g.pg.evaluate("__vc.start()")
    async def rehook(s):await s.g.ev("window.__skip=v=>{khPaintNext=v?1e15:0},1")
    async def go(s,sec,pe=6):
        r=await s.g.pg.evaluate("([a,b])=>__vc.go(a,b)",[sec*1000,pe]);s.last_t=round(s.base+r/1000,1);return s.last_t
    async def t(s):return round(s.base+(await s.g.pg.evaluate("__vc.vt-__vc.v0"))/1000,1)
    # —— 手指 ——
    async def _send(s,kind):
        await s.cdp.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':[] if kind in('touchEnd','touchCancel') else [{'x':p[0],'y':p[1],'id':i,'radiusX':6,'radiusY':6,'force':1} for i,p in s.pts.items()]})
    async def down(s,i,x,y):s.pts[i]=(x,y);await s._send('touchStart');await asyncio.sleep(.02)
    async def move(s,i,x,y):s.pts[i]=(x,y);await s._send('touchMove');await asyncio.sleep(.02)
    async def up(s,i):
        s.pts.pop(i,None);await s._send('touchMove' if s.pts else 'touchEnd');await asyncio.sleep(.02)
    async def tap(s,x,y,hold=.08,after=.25,i=5):
        await s.down(i,x,y);await s.go(hold,2);await s.up(i);await asyncio.sleep(.08);await s.go(after,3)
    # —— 眼睛 ——
    async def look(s,name=None,w=1200,q=80,clip=None):
        s.n+=1;name=name or 'n%04d'%s.n;p=await s.g.shot(name,q=90,clip=clip)
        im=Image.open(p).convert('RGB');
        if w and im.width>w:im=im.resize((w,int(im.height*w/im.width)),Image.LANCZOS)
        im.save(p,quality=q);return p
    async def st(s):      # 只看等级、时间、血、在哪个画面、报错数
        r=await s.g.ev("(()=>{const p=G&&G.player;return {scr:SCREEN,lv:CH&&CH.lv,xp:CH&&CH.xp,hp:p?Math.round(p.hp/p.mhp*100):null,kind:G&&G.kind,zone:G?(G.pine?G.pine.zone:G.zone&&G.zone.id):'',gold:CH&&CH.gold,f:khFaults().length}})()")
        return [await s.t(),r,len(s.g.errors),await s.g.pg.evaluate("__vc.err.length")]
    async def log(s,what,see='',feel='',kind=''):
        r=dict(t=await s.t(),what=what,see=see,feel=feel,kind=kind,lv=await s.g.ev("CH&&CH.lv"))
        open(s.jp,'a').write(json.dumps(r,ensure_ascii=False)+'\n');return r
    async def save(s,name='last'):
        d=await s.g.pg.evaluate("JSON.stringify(Object.fromEntries(Object.entries(localStorage)))");open(ND+'/save/%s.json'%name,'w').write(json.dumps({'t':await s.t(),'ls':json.loads(d)},ensure_ascii=False));return len(d)
    # 摇杆：左下角按下，往某个方向拖住 sec 秒。deg 0=右 90=上 180=左 270=下
    async def walk(s,deg,sec,pe=6,r=50,cx=130,cy=290,keep=False):
        import math
        if 1 not in s.pts:await s.down(1,cx,cy);await s.go(.03,2)
        await s.move(1,cx+r*math.cos(math.radians(deg)),cy-r*math.sin(math.radians(deg)));await s.go(sec,pe)
        if not keep:await s.up(1);await s.go(.1,3)
    async def stop(s):
        if 1 in s.pts:await s.up(1);await s.go(.1,3)
async def seq(N,name,plan,cols=3,w=560):
    """plan: 一串动作。('tap',x,y)、('go',秒)、('look',)、('walk',角度,秒)、('read',字数)。看图处自动编号，最后拼一张"""
    ps=[];k=0
    for a in plan:
        if a[0]=='tap':await N.tap(a[1],a[2]);await asyncio.sleep(.15)
        elif a[0]=='go':await N.go(a[1])
        elif a[0]=='read':await N.go(a[1]/6)
        elif a[0]=='walk':await N.walk(a[1],a[2],cx=139,cy=301)
        elif a[0]=='look':
            await asyncio.sleep(.12);ps.append(await N.look('%s_%d'%(name,k),w=0));k+=1
    out=sheet(ps,name,cols,w);print(out,await N.st());return ps
TR=(800,115);RED=(422,252)
# 眼睛二号：把画在画面上的字记下来（字、位置、出现多久、有没有互相压住），等于替我读屏幕上的字
TX=r"""(()=>{if(window.__tx)return 1;const C=window.__tx={list:[],cur:new Map(),log:[],ov:new Map()};
const P=CanvasRenderingContext2D.prototype,F=P.fillText;const cv=document.querySelector('#cv');
P.fillText=function(s,x,y,w){if(this.canvas===cv&&window.__txon){s=String(s);const m=this.getTransform(),r=cv.width/cv.clientWidth||2,tw=Math.min(w||1e9,this.measureText(s).width),q=/([\d.]+)px/.exec(this.font),sz=q?+q[1]:12,al=this.textAlign,bl=this.textBaseline;
 const x0=al==='center'?x-tw/2:(al==='right'||al==='end')?x-tw:x,y0=bl==='middle'?y-sz/2:bl==='top'||bl==='hanging'?y:bl==='bottom'?y-sz:y-sz*.82;
 C.list.push([s,(m.a*x0+m.e)/r,(m.d*y0+m.f)/r,(m.a*(x0+tw)+m.e)/r,(m.d*(y0+sz)+m.f)/r,this.globalAlpha,sz*m.a/r])}return F.apply(this,arguments)};
C.last=[];C.flush=()=>{const L=C.list;C.list=[];if(L.length)C.last=L;if(!L.length)return;const t=__vc.vt,seen=new Set();
 for(const r of L){if(r[5]<.25)continue;const k=r[0];seen.add(k);const c=C.cur.get(k);if(c){c[1]=t;c[2]=Math.round(r[1]);c[3]=Math.round(r[2])}else C.cur.set(k,[t,t,Math.round(r[1]),Math.round(r[2]),+r[6].toFixed(1)])}
 for(const [k,c] of C.cur)if(!seen.has(k)&&t-c[1]>250){C.cur.delete(k);C.log.push([c[0],c[1]-c[0],k,c[2],c[3],c[4]])}
 const A=L.filter(r=>r[5]>.4&&r[0].trim().length>1);
 for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++){const a=A[i],b=A[j];if(a[0]===b[0])continue;const w=Math.min(a[3],b[3])-Math.max(a[1],b[1]),h=Math.min(a[4],b[4])-Math.max(a[2],b[2]);if(w<4||h<4)continue;const s=Math.min((a[3]-a[1])*(a[4]-a[2]),(b[3]-b[1])*(b[4]-b[2]));if(w*h<s*.14)continue;
  const n=[a[0],b[0]].map(z=>z.replace(/[\d.,]+/g,'#')).sort().join(' ⟷ ');let o=C.ov.get(n);if(!o)C.ov.set(n,o={n:0,t:t,a:a.map(v=>typeof v==='number'?Math.round(v):v),b:b.map(v=>typeof v==='number'?Math.round(v):v),p:0});o.n++;o.p=Math.max(o.p,+(w*h/s).toFixed(2))}};
window.__txon=1;const go=__vc.go.toString().replace('for(const f of fs)run(f,[C.vt]);n++;','for(const f of fs)run(f,[C.vt]);if(paint&&window.__tx)__tx.flush();n++;');return go.includes('__tx')?1:0})()"""
VC2=VC.replace('for(const f of fs)run(f,[C.vt]);n++;','for(const f of fs)run(f,[C.vt]);if(paint&&window.__tx)try{__tx.flush()}catch(e){C.err.push(String(e))}n++;')
async def eyes(N):      # 装上读字；已经在跑的页面把 go 换成会读字的版本
    await N.g.pg.evaluate(TX)
    await N.g.pg.evaluate("""s=>{const o=window.__vc,body=s;const m=body.match(/C\\.go=async\\(ms,pe=6\\)=>\\{[\\s\\S]*?return Math\\.round\\(C\\.vt-C\\.v0\\)\\};/)[0];const f=new Function('C','rn',m.replace('C.go=','return '));o.go=f(o,o.rn);return 1}""",VC2)
async def texts(N,mind=.0,minlen=2):
    r=await N.g.pg.evaluate("(()=>{const L=__tx.log;__tx.log=[];return [L.map(r=>[r[0]-__vc.v0,...r.slice(1)]),[...__tx.cur].map(([k,c])=>[c[0]-__vc.v0,c[1]-c[0],k,c[2],c[3],c[4]])]})()")
    import re
    f=lambda L:[(round(N.base+a/1000,1),round(d/1000,1),t) for a,d,t,*_ in L if len(t)>=minlen and re.search('[\u4e00-\u9fff]',t)]
    g=f(r[0]);open(ND+'/texts.jsonl','a').write(''.join(json.dumps([round(N.base+a/1000,1),round(d/1000,2),t,x,y,z],ensure_ascii=False)+'\n' for a,d,t,x,y,z in r[0] if len(t)>1))
    return g,f(r[1])
async def overlaps(N,clear=False):
    r=await N.g.pg.evaluate("[...__tx.ov].map(([k,o])=>[k,o.n,Math.round((o.t-__vc.v0)/1000),o.p,o.a,o.b])")
    if clear:await N.g.pg.evaluate("__tx.ov.clear()")
    return sorted(r,key=lambda x:-x[1])
BT={'重斩':(752,317),'s2':(678,322),'s8':(619,285),'s4':(696,261),'s10':(645,226),'s6':(756,239),'slot':(702,188),'pot':(574,325),'cyc':(625,340)}
async def see(N):
    """看一眼屏幕上的字：红按钮上有没有字、顶上有没有怪的名字和等级、底下我的血量数字。和看图一样，只是不用存图"""
    if not await N.g.pg.evaluate("!!(window.__tx&&__tx.last)"):
        await N.g.pg.evaluate("(()=>{const f=__tx.flush;__tx.last=[];__tx.flush=()=>{if(__tx.list.length)__tx.last=__tx.list.slice();f()}})()")
    r=await N.g.pg.evaluate("""(()=>{const L=__tx.last.filter(r=>r[5]>.3),at=(x0,y0,x1,y1)=>L.filter(r=>{const x=(r[1]+r[3])/2,y=(r[2]+r[4])/2;return x>x0&&x<x1&&y>y0&&y<y1}).map(r=>r[0]);
     return {red:L.filter(r=>{const x=(r[1]+r[3])/2,y=(r[2]+r[4])/2;return Math.abs(x-422)<7&&y>240&&y<266&&r[6]>=12.5}).map(r=>r[0]),foe:at(325,1,512,19),hp:at(300,325,545,345),tr:at(600,75,800,125),all:L.length}})()""")
    sc=await N.g.ev("SCREEN");hp=1
    for t in r['hp']:
        m=_re.match(r'\s*([\d,]+)\s*/\s*([\d,]+)',t)
        if m:hp=round(int(m[1].replace(',',''))/max(1,int(m[2].replace(',',''))),2)
    foe=[t for t in r['foe'] if not _re.search(r'\d+ */ *\d+|[·✦]',t)]
    fight=any(_re.fullmatch(r'\d+ 级|首领|精英.*',t) for t in foe) and len(foe)>=2 and bool(r['hp'])
    return dict(red=bool(r['red']),lab=''.join(r['red']),fight=fight,foe=foe[:3],scr=sc,hp=hp,tr=r['tr'][:3])
async def play(N,sec,skills=('s2',),stop=('red','pop'),pot=.35,every=.9):
    """像人一样打：有怪就按亮着的技能，血少就喝药；看到红按钮或弹窗就停手。只用触摸"""
    t0=await N.t();i=0;last=None;fought=0;idle=0;still=None
    while await N.t()-t0<sec:
        v=await see(N);last=v
        if v['fight']:fought+=1;idle=0
        else:idle+=1
        if 'calm2' in stop and fought and idle>=2:return 'calm',v
        if 'pop' in stop and v['scr']!='play':return 'pop',v
        if 'red' in stop and v['red']:return 'red',v
        if 'calm' in stop and not v['fight'] and i>2:return 'calm',v
        if v['fight'] and skills:await N.tap(*BT[skills[i%len(skills)]],hold=.06,after=.1)
        if v['fight'] and .04<v['hp']<pot:await N.tap(*BT['pot'],hold=.06,after=.1)
        await N.go(every);i+=1
    return 'time',last
async def quest(N,sec=40,**k):
    await N.tap(*TR);return await play(N,sec,**k)
def _zh(L,n=5):return [x for x in L if len(x[2])>=n and not _re.search(r'^(怒气|\d+ 级)|· AI|：|\d+ / \d+$',x[2])]
async def cyc(N,name,n=4,sec=45,skills=('s2',),read=True):
    """连做 n 步任务：点任务字→走过去（路上打架就打）→看见红按钮停一下看清→点→把气泡读完。每步留两张图，最后拼一张给我看"""
    ps=[];out=[]
    for i in range(n):
        await N.tap(*TR);a=await N.t();r,v=await play(N,sec,skills);b=await N.t()
        if r!='red':
            ps.append(await N.look('%s_%d_%s'%(name,i,r),w=0));out.append((r,round(b-a,1),v));break
        await N.go(.8);ps.append(await N.look('%s_%d_a'%(name,i),w=0));tx=[x[2] for x in (await texts(N))[1]]
        await N.tap(*RED);await asyncio.sleep(.25);await N.go(.7);ps.append(await N.look('%s_%d_b'%(name,i),w=0));s=await N.st()
        cur=_zh((await texts(N))[1]);new=[x[2] for x in cur if x[0]>b];L=sum(len(x) for x in new)
        out.append((round(b,1),'走%.0f秒'%(b-a),new,s[1]['scr'],s[1]['lv'],s[1]['xp']))
        if s[1]['scr']!='play':break
        if read:await N.go(max(1,min(8,L/6)))
    sheet(ps,name,2,700);
    for o in out:print(o)
    print(await N.st());return ps
async def pop(N,sel=None):
    """读弹窗上的字和按钮位置（和看图一样，只是省一张图）"""
    return await N.g.pg.evaluate("""s=>{const vis=e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return r.width>4&&r.height>4&&c.visibility!=='hidden'&&c.display!=='none'&&+c.opacity>.1};
     const all=[...document.querySelectorAll(s||'body *')].filter(e=>/^(BUTTON|A|INPUT|SELECT)$/.test(e.tagName)||e.onclick||e.dataset&&Object.keys(e.dataset).length&&getComputedStyle(e).cursor==='pointer').filter(vis);
     const top=e=>{const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,q=document.elementFromPoint(x,y);return q&&(q===e||e.contains(q)||q.contains(e))};
     const B=all.filter(top).map(e=>{const r=e.getBoundingClientRect();return [(e.innerText||e.value||e.title||e.getAttribute('aria-label')||e.className||'').replace(/\\s+/g,' ').trim().slice(0,40),Math.round(r.x+r.width/2),Math.round(r.y+r.height/2),Math.round(r.width),Math.round(r.height)]});
     const scr=[...document.querySelectorAll('.scr,[id^="s-"],dialog,.pop')].filter(vis).filter(e=>e.innerText&&e.innerText.trim());const t=scr.length?scr[scr.length-1].innerText:'';return {text:t.replace(/\\n+/g,' / ').slice(0,900),btn:B}}""",sel)
async def choose(N,word,after=.8):
    p=await pop(N);b=[b for b in p['btn'] if word in b[0]]
    if not b:print('没有按钮',word,[x[0] for x in p['btn']]);return None
    await N.tap(b[0][1],b[0][2]);await asyncio.sleep(.25);await N.go(after);return b[0]
async def cycp(N,name,n=4,picks=(),sec=45,skills=('s2',)):
    """cyc 加上弹窗：按 picks 里的字挑选项（按读字速度停够再点）"""
    ps=[];out=[];picks=list(picks)
    for i in range(n):
        st=await N.st()
        if st[1]['scr']=='play':
            await N.tap(*TR);a=await N.t();r,v=await play(N,sec,skills,stop=('red','pop','calm2'));b=await N.t()
            if r=='calm':
                cur=_zh((await texts(N))[1]);out.append((round(b,1),'打完 %.0f秒'%(b-a),[x[2] for x in cur if x[0]>a]));continue
            if r=='time':ps.append(await N.look('%s_%d_t'%(name,i),w=0));out.append(('时间到',v));break
            if r=='red':
                await N.go(.8);ps.append(await N.look('%s_%d_a'%(name,i),w=0));await texts(N);lab=''
                await N.tap(*RED);await asyncio.sleep(.25);await N.go(.7)
            ps.append(await N.look('%s_%d_b'%(name,i),w=0));s=await N.st();cur=_zh((await texts(N))[1]);new=[x[2] for x in cur if x[0]>b];L=sum(len(x) for x in new)
            out.append((round(b,1),'走%.0f秒'%(b-a),new,s[1]['lv'],s[1]['xp']))
            if s[1]['scr']=='play':await N.go(max(1,min(8,L/6)));continue
        p=await pop(N);await N.go(min(20,len(p['text'])/6));out.append(('弹窗',p['text'][:260],[b[0] for b in p['btn']]))
        w=next((w for w in picks if any(w in b[0] for b in p['btn'])),None)
        if not w:break
        tb=await N.t();await choose(N,w);await N.go(.3);ps.append(await N.look('%s_%d_c'%(name,i),w=0));cur=_zh((await texts(N))[1]);out.append(('选了',w,[x[2] for x in cur if x[0]>tb]));await N.go(3)
    sheet(ps[-8:],name,2,700)
    for o in out:print(o)
    print(await N.st());return ps
async def reopen(N,base=None,ls=None):
    """页面崩了或要接着玩：同一个浏览器里重开一页，存档还在；回到首页自己点进去"""
    g=N.g;t=N.last_t if hasattr(N,'last_t') else 0
    try:await g.pg.close()
    except Exception:pass
    g.pg=await g.ctx.new_page()
    g.pg.on('pageerror',lambda e:g.errors.append(g._loc(e.stack or str(e))))
    await g.open()
    if ls:await g.pg.evaluate("d=>{localStorage.clear();for(const k in d)localStorage.setItem(k,d[k])}",ls);await g.open()
    await g.ev(TOUCH);N.pts={};await N.init(base if base is not None else t);await eyes(N)
async def resume(N):
    """页面被机器杀掉后：重开→首页点继续→关休息经验→点任务字走回去"""
    await reopen(N,N.last_t);await N.go(.6);await N.tap(333/1200*844,364/1200*844);await asyncio.sleep(1);await N.go(1)
    for k in range(3):
        s=await N.st()
        if s[1]['scr']=='pop':
            p=await pop(N);b=[b for b in p['btn'] if '继续' in b[0] or '知道' in b[0] or '好' in b[0]]
            if b:await N.tap(b[0][1],b[0][2])
        await asyncio.sleep(.8);await N.go(1)
        if (await N.st())[1]['scr']=='play':break
    await N.save('last');return await N.st()
