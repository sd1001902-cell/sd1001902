# 满级老玩家的手指（云端、本机同一份）。操作全是真触摸：页面按钮按坐标点，战斗按键、摇杆发触摸事件。内部变量只用来造号、看状态、推时间
import json,time,asyncio,os,math,sys
from kh import *
DATEJS=r"""(()=>{const R=Date;let cur=null;const k='__cur';try{const v=localStorage.getItem(k);if(v)cur=+v}catch(e){}
const now=()=>cur===null?R.now():cur;function D(...a){if(!new.target)return new R(now()).toString();return a.length?new R(...a):new R(now())}
D.prototype=R.prototype;Object.setPrototypeOf(D,R);D.now=now;D.parse=R.parse;D.UTC=R.UTC;window.Date=D;
window.__setNow=v=>{cur=v;try{localStorage.setItem(k,String(v))}catch(e){}return new R(v).toString().slice(0,24)};window.__adv=ms=>{if(cur===null)cur=R.now();cur+=ms;return cur};window.__keep=()=>{try{localStorage.setItem(k,String(cur))}catch(e){}}})()"""
CLK2=r"""(()=>{if(window.__ck)return 1;window.__ck=1;const raf=window.requestAnimationFrame.bind(window),pn=performance.now.bind(performance);let q=[];window.requestAnimationFrame=f=>{if(window.__ck===2)return raf(f);q.push(f);return q.length};window.__vt=pn()+300;window.__pn=pn;performance.now=()=>window.__ck===2?pn():window.__vt;
window.__fr=(n=1,ms=1000/60)=>{for(let i=0;i<n;i++){window.__vt+=ms;window.__adv(ms);const f=q;q=[];for(const k of f)k(window.__vt)}window.__keep();return 1};return 1})()"""
# 快进：战斗照算，画面隔 ev 帧画一次
FAST=r"""(()=>{window.__fs=(n,ev=20)=>{for(let i=0;i<n;i++){if(i%ev!==ev-1)khPaintNext=window.__vt+1e6;else khPaintNext=0;window.__fr(1)}khPaintNext=0;return 1};return 1})()"""
# 记下画布上写过的每一句话：第一次、最后一次、位置、写了多少次
TXT=r"""(()=>{if(window.__tx)return 1;window.__tx=new Map();const P=CanvasRenderingContext2D.prototype,f=P.fillText;P.fillText=function(s,x,y,...r){try{if(window.__txon&&this.canvas===CV&&/[\u4e00-\u9fa5]/.test(s)){const m=this.getTransform(),X=Math.round((m.a*x+m.c*y+m.e)*LW/CV.width),Y=Math.round((m.b*x+m.d*y+m.f)*LH/CV.height),t=window.__vt/1000;let o=window.__tx.get(s);if(!o||t-o.b>3){if(o&&o.b-o.a>=0)(window.__tl=window.__tl||[]).push([s,+o.a.toFixed(1),+o.b.toFixed(1),o.x,o.y,o.g]);o={a:t,b:t,x:X,y:Y,g:G?+G.t.toFixed(1):0};window.__tx.set(s,o)}o.b=t}}catch(e){}return f.call(this,s,x,y,...r)};window.__txon=1;return 1})()"""
HAND=r"""
window.H={n:0,log:[],press:0,dodge:0,wait:0,q:[],joy:null,think:.2,react:.35,seen:new Map(),deaths:0,hist:[]};
const P0=()=>G.player;
H.cd=id=>Math.max(0,(P0().cds&&P0().cds[id]||0));H.slot=id=>P0().sk.indexOf(id);
H.tapAt=(x,y)=>{__pt('down',7,x,y);H.q.push([window.__vt+70,()=>__pt('up',7,x,y)]);H.press++};
H.key=id=>{const i=H.slot(id);if(i<0)return 0;const b=i<HUD.btn.length?HUD.btn[i]:HUD.buff;if(!b)return 0;H.tapAt(b.x,b.y);H.log.push([+G.t.toFixed(1),id]);return 1};
H.stick=(dx,dy)=>{const j=HUD.joy,n=Math.hypot(dx,dy)||1;if(!H.joy){__pt('down',3,j.x,j.y);H.joy=1}__pt('move',3,j.x+dx/n*j.r*.95,j.y+dy/n*j.r*.95)};
H.rest=()=>{if(H.joy){__pt('up',3,HUD.joy.x,HUD.joy.y);H.joy=null}};
H.foes=()=>G.units.filter(u=>u.team===1&&u.alive&&u.combat);
H.near=(e,r)=>{const p=P0();return Math.hypot(e.x-p.x,e.y-p.y)-e.r<=r};
H.lit=id=>{try{return !!khReady(G,id)}catch(e){return false}};
H.danger=()=>{const p=P0();let w=null;for(const z of G.zones){if(z.team!==0||z.kind==='soak')continue;let s=H.seen.get(z.id);if(s===undefined){s=G.t;H.seen.set(z.id,s)}if(G.t-s<H.react)continue;if(inZone(z,p.x,p.y,8)&&(!w||z.t<w.t))w=z}return w};
// 真人的步骤：地上有圈先挪开，再管读条，再打
H.step=play=>{const p=P0();for(const q of H.q.filter(q=>q[0]<=window.__vt)){q[1]();H.q.splice(H.q.indexOf(q),1)}
 if(!p||!p.alive){H.rest();return}if(G.t<H.wait)return;H.wait=G.t+H.think;const foes=H.foes(),tg=G.byId[p.target],z=H.danger();
 if(z){let dx,dy;if(z.kind==='circle'){dx=p.x-z.x;dy=p.y-z.y;if(Math.hypot(dx,dy)<3){dx=1;dy=.3}}else{const s=angDiff(z.a,Math.atan2(p.y-z.y,p.x-z.x))>=0?1:-1;dx=-Math.sin(z.a)*s;dy=Math.cos(z.a)*s}H.stick(dx,dy);H.dodge++;H.moving=G.t+.25;return}
 if(H.moving&&G.t<H.moving)return;H.moving=0;if(play)play(p,foes,tg)};
H.kick=(id,foes)=>{const c=foes.find(e=>e.bc&&e.bc.intr&&e.bc.t/e.bc.dur>.3&&H.near(e,430));if(c&&H.slot(id)>=0&&H.cd(id)<=0){H.rest();H.key(id);return 1}return 0};
H.frost=(p,foes,tg)=>{if(!foes.length){H.rest();return}if(H.kick('m_counter',foes))return;
 const t=tg&&tg.alive&&tg.combat?tg:null,close=foes.filter(e=>H.near(e,130)).length;if(t&&!H.near(t,420)){H.stick(t.x-p.x,t.y-p.y);H.moving=G.t+.2;return}
 H.rest();if(p.cast||p.gcd>.15)return;const boss=foes.some(e=>e.kind==='boss');
 if(p.hp/p.hpMax<.35&&H.cd('m_freeze')<=0&&H.key('m_freeze'))return;if(H.cd(p.sk[7])<=0&&(boss||foes.length>=3)&&H.key(p.sk[7]))return;
 if(H.cd('m_abyss')<=0&&(foes.length>=2||boss)&&H.key('m_abyss'))return;if((H.lit('m_ice')||H.cd('m_ice')<=0)&&H.key('m_ice'))return;
 if(close>=2&&H.cd('m_ring')<=0&&H.key('m_ring'))return;H.key('m_bolt')};
// 近战：贴上去，有什么好了按什么（按技能栏从后往前），主键最后
H.melee=(p,foes,tg)=>{if(!foes.length){H.rest();return}for(const k of p.sk)if(INTR_SK[p.cls]===k&&H.kick(k,foes))return;
 const t=tg&&tg.alive&&tg.combat?tg:foes[0];if(!H.near(t,46)){H.stick(t.x-p.x,t.y-p.y);H.moving=G.t+.1;return}H.rest();if(p.cast||p.gcd>.12)return;
 const boss=foes.some(e=>e.kind==='boss');if(p.sk[7]&&H.cd(p.sk[7])<=0&&(boss||foes.length>=3)&&H.key(p.sk[7]))return;
 for(const k of p.sk.slice(0,7).filter(k=>k&&H.lit(k)))if(H.cd(k)<=0&&H.key(k))return;
 for(let i=6;i>0;i--){const k=p.sk[i],s=SK[k];if(!k||k===INTR_SK[p.cls]||H.cd(k)>0||/roll|blink|step|charge|leap/.test(k)||(H.skip||[]).includes(k))continue;const c=s.cost||0;if((p.res||0)>=c&&!(H.last===k&&window.__vt-H.lastAt<700)){H.last=k;H.lastAt=window.__vt;if(H.key(k))return}}
 H.key(p.sk[0])};
H.bg=(p,foes,tg)=>{const S=G.bg;if(!S)return H.rest();let b=null,d=1e9;BG.pts.forEach((q,i)=>{const o=S.pts?S.pts[i]:null;const mine=o&&o.own===0;const l=Math.hypot(q.x-p.x,q.y-p.y);if(!mine&&l<d){d=l;b=q}});if(!b)b=BG.pts[1];if(Math.hypot(b.x-p.x,b.y-p.y)>70)H.stick(b.x-p.x,b.y-p.y);else H.rest()};
// 一直玩：sec 秒，ev 隔几帧画一次；stop 返回真就停
H.run=(sec,play,ev=15,stop)=>{const g0=G;let n=Math.round(sec*60),i=0;while(n-->0&&G===g0&&SCREEN==='play'){H.step(play);i++;khPaintNext=i%ev?window.__vt+1e6:0;__fr(1);if(p0dead())break;if(stop&&stop())break}khPaintNext=0;__fr(1);return 1;
 function p0dead(){const p=G&&G.player;if(p&&!p.alive&&!H.wasDead){H.wasDead=1;H.deaths++;return true}if(p&&p.alive)H.wasDead=0;return false}};
return 1"""
class V:
    def __init__(s,g,tag='a'):s.g=g;s.tag=tag;s.taps=0;s.vt=0.0;s.n=0;s.t0=time.time();s.lastxt=0
    def log(s,*a):print('[%d下 %.0f秒 真%.0f秒]'%(s.taps,s.vt,time.time()-s.t0),*[x if isinstance(x,str) else J(x) for x in a],flush=True)
    async def ev(s,x):
        r=await s.g.ev(x)
        if isinstance(r,dict) and '__err' in r:print('!!报错',x[:140],r['__err'][:500],flush=True)
        return r
    async def fr(s,sec=.5):
        n=max(1,round(sec*60));s.vt+=sec
        while n>0:m=min(n,120);await s.ev('__fr(%d)'%m);n-=m
    async def tap(s,x,y,after=.35):
        await s.g.tap(x,y);s.taps+=1;await asyncio.sleep(.1)
        if after:await s.fr(after)
    async def tt(s,text,root='body',n=0,after=.35,exact=False,sel='button,[role=button],a,label,summary',quiet=False):
        r=await s.g.ev(E("""const vis=e=>{const r=e.getBoundingClientRect();if(r.width<=0||r.height<=0)return 0;const c=getComputedStyle(e);return c.visibility!=='hidden'&&c.display!=='none'&&+c.opacity>.05};
const T=%s,ex=%s,R=document.querySelector(%s);if(!R)return null;let L=[...R.querySelectorAll(%s)].filter(vis).filter(e=>{const t=(e.innerText||e.getAttribute('aria-label')||'').trim();return ex?t===T:t.includes(T)});
L=L.filter(e=>!L.some(o=>o!==e&&e.contains(o)));const e=L[%d];if(!e)return null;e.scrollIntoView&&(()=>{const r=e.getBoundingClientRect();if(r.bottom>innerHeight||r.top<0)e.scrollIntoView({block:'center'})})();const r=e.getBoundingClientRect();const x=r.x+r.width/2,y=r.y+r.height/2;const top=document.elementFromPoint(x,y);
return {x:Math.round(x),y:Math.round(y),w:Math.round(r.width),h:Math.round(r.height),ok:!!top&&(e===top||e.contains(top)||top.contains(e)),dis:!!e.disabled,top:top?(top.id||top.className||top.tagName)+'':null,t:(e.innerText||'').trim().slice(0,40),cnt:L.length}"""%(J(text),'true' if exact else 'false',J(root),J(sel),n)))
        if not r or '__err' in r:
            if not quiet:s.log('没找到「%s」'%text)
            return None
        if not r['ok']:s.log('「%s」这个点上盖着别的：%s'%(text,r['top']),r)
        if r['dis']:s.log('「%s」是灰的'%text)
        await s.tap(r['x'],r['y'],after);return r
    async def btns(s,root='#ui'):
        return await s.ev(E("""const R=document.querySelector(%s);if(!R)return [];const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden'};
return [...R.querySelectorAll('button')].filter(vis).map(b=>{const r=b.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;return [(b.innerText||b.getAttribute('aria-label')||b.title||'').replace(/\\s+/g,' ').trim().slice(0,28),Math.round(x),Math.round(y),Math.round(r.width),Math.round(r.height),b.disabled?'灰':'']})"""%J(root)))
    async def txt(s,sel='body',n=1500):
        return await s.ev(E("const e=document.querySelector(%s);return e?e.innerText.replace(/\\n+/g,' | ').slice(0,%d):null"%(J(sel),n)))
    async def screen(s):return await s.ev(E("const v=[...document.querySelectorAll('#ui>div,#ui>section,body>div')].filter(e=>{const r=e.getBoundingClientRect();return r.width>40&&r.height>40&&getComputedStyle(e).display!=='none'&&(e.innerText||'').trim()}).map(e=>(e.id||e.className)+'：'+e.innerText.replace(/\\n+/g,' | ').slice(0,260));return [SCREEN,v.slice(0,4)]"))
    async def shot(s,name=None,q=74):
        s.n+=1;name='%s%03d%s'%(s.tag,s.n,('_'+name) if name else '');p=await s.g.shot(name,q=q);return p
    async def pt(s,k,i,x,y):return await s.ev("__pt('%s',%d,%f,%f)"%(k,i,x,y))
    async def hit(s,expr,hold=.08,after=.3):
        """点画布上的一个键，expr 是给出 {x,y} 的表达式"""
        b=await s.ev("(b=>b&&[b.x,b.y])(%s)"%expr)
        if not b or isinstance(b,dict):s.log('没有这个键',expr);return None
        await s.pt('down',9,*b);await s.fr(hold);await s.pt('up',9,*b);s.taps+=1
        if after:await s.fr(after)
        return b
    async def texts(s,mn=.0,clear=True):
        """画布上出现过的话：[句子, 出现多久, 位置, 游戏时间]"""
        r=await s.ev(E("const L=(window.__tl||[]).slice();for(const [k,o] of window.__tx)L.push([k,+o.a.toFixed(1),+o.b.toFixed(1),o.x,o.y,o.g]);%sreturn L.sort((a,b)=>a[1]-b[1]).map(a=>[a[0],+(a[2]-a[1]).toFixed(1),a[3],a[4],a[5]])"%("window.__tl=[];window.__tx.clear();" if clear else '')))
        return [x for x in r if x[1]>=mn]
    async def errs(s):
        f=await s.g.ev("typeof khFaults==='function'?khFaults().map(r=>[r.where,r.n,r.at,r.boss,String(r.text).slice(0,300)]):[]")
        return {'errors':s.g.errors[-6:],'faults':f}
    async def st(s):
        return await s.ev(E("""if(!G)return {SCREEN};const o={SCREEN,k:G.kind,dg:G.dgId,t:+(G.t||0).toFixed(1),state:G.state};if(G.player){const p=G.player;o.p=[Math.round(p.x),Math.round(p.y),Math.round(p.hp/p.hpMax*100),p.alive?1:0]}o.auto=[!!G.auto,!!G.manual,!!G.khBasic];
if(G.party)o.hp=G.party.map(u=>u.alive?Math.round(u.hp/u.hpMax*100):0);if(G.ks)o.ks=[G.ks.lv,G.ks.go,+(G.t-G.ks.t0).toFixed(0),G.ks.sup,G.ks.deaths];const b=G.units&&G.units.find(u=>u.kind==='boss'&&u.combat&&u.alive);if(b)o.boss=[b.name,Math.round(b.hp/b.hpMax*100)];o.st=G.stageI;return o"""))
async def finger(g):
    for s in (CLK2,FAST,TXT,TOUCH,'(()=>{'+HAND+'})()'):
        r=await g.ev(s)
        if r!=1:print('装工具出错',r)
async def vet(cls='mage',tree=1,gear='T1',fac='seal',sex='female',name='沈夜航',extra='',days=7,guild=15,friends=7,h=20.5,tag='a',**kw):
    """造一个有公会有好友、玩了一周的满级老号，停在首页，时间是今晚 20:30"""
    g=await boot(char=False,quiet=True,init=DATEJS,**kw)
    await g.ev(E("window.__T=(back,h)=>{const d=new Date(Date.parse('2026-12-30T12:00:00'));d.setDate(d.getDate()-back);d.setHours(Math.floor(h),Math.round(h%1*60),0,0);return __setNow(d.getTime())};return __T(8,20)"))
    r=await g.char(cls,tree,gear,40,fac,sex,name=name,extra="ch.qd.q11=1");print('造号',r)
    r=await g.ev(E("""__T(7,20);socWorld();socTick();const ch=CH;ch.gold=8600;ch.pot=14;ch.khEssence=75;ch.khShards=12;
if(%d){guildNew(ch,'同舟会',2,1);const W=SAVE.soc,g=ch.guild;for(const p of W.P.filter(p=>p.f===ch.fac&&p.L>=34&&!socInMyGuilds(p.i)).slice(0,%d))guildDo(g,{k:'join',i:p.i,t:socNow()});khPals();for(const p of W.P.filter(p=>p.f===ch.fac&&p.L>=38&&socOnline(W,p,socNow())&&!khPals().includes(p.i)).slice(0,%d))khPalEdit(p);}
for(let k=%d-1;k>=1;k--)for(const h of [12.5,20,20.7,21.5,22.3]){__T(k,h);try{KH_LIFE_POLL.delete(SAVE.soc)}catch(e){}socTick();for(let i=0;i<20;i++){__adv(15000);socTick()}}
__T(1,23);const wk=weekKey(Date.now());ch.keystone={dg:'xiong',lv:10,wk};ch.ksBest={ruins:{lv:9,time:702,inTime:true},xiong:{lv:9,time:688,inTime:true},tiangui:{lv:8,time:731,inTime:false}};ch.ksScore=ksScore(ch);
%s;saveGame();const t=__T(0,%f);saveGame();return [t,ch.guild&&ch.guild.mem.length,charStats(ch).il,ch.keystone]"""%(guild,guild,friends,days,extra,h)));print('老号',r)
    a=V(g,tag);await relaunch(g);return g,a
async def relaunch(g,wait_real=1.2):
    await g.pg.reload(timeout=120000);await g.pg.wait_for_function('!!window.__ev',timeout=120000);await asyncio.sleep(wait_real);await finger(g);await g.ev("(SAVE.set.snd=0,SND_ON=false,1)")
async def login(a):
    """首页点「继续游戏」，等进主城"""
    r=await a.tt('继续游戏',after=0);t=time.time()
    for i in range(120):
        await a.fr(.2);await asyncio.sleep(.2);s=await a.st()
        if s and s.get('SCREEN')=='play' and s.get('p'):break
    await a.fr(1);a.log('进城用时(真秒)',round(time.time()-t,1),s);return s
async def loaded(a,sec=60):
    """进图以后等图载完：真的等，像玩家看着载入页"""
    t=time.time()
    for i in range(int(sec*4)):
        await asyncio.sleep(.25);await a.fr(.05);k=await a.ev("(G&&G.t>0)?1:0")
        if k==1:break
    await a.fr(.4);return round(time.time()-t,1)
# —— 组队 ——
async def pick5(a,avoid=()):
    """秘境：点空位 → 挑装等最高的 → 收进队伍。返回挑了谁、点了几下"""
    t0=a.taps;who=[]
    for k in range(6):
        r=await a.tt('选人入队',root='#s-meet',after=.3,quiet=True)
        if not r:break
        got=None
        for tab in ('来申请','旅人'):
            if tab=='旅人':await a.tt('旅人',root='#s-meet',after=.3)
            c=await a.ev(E("""const L=[...document.querySelectorAll('#s-meet button')].map(b=>{const r=b.getBoundingClientRect(),t=(b.innerText||'').replace(/\\n+/g,' ');const m=t.match(/装等 ([\\d.]+)/);return m&&r.x>320&&r.x<560&&r.width>150&&!/已收|经常犯错/.test(t)?{x:r.x+r.width/2,y:r.y+r.height/2,il:+m[1],t}:null}).filter(Boolean).sort((a,b)=>b.il-a.il);return L[0]||null"""))
            if c:got=c;break
        if not got:a.log('这个位置没人可挑');break
        await a.tap(got['x'],got['y'],.3);r=await a.tt('收进队伍',root='#s-meet',after=.3)
        who.append(got['t'][:40])
        if not r:break
        await a.tt('来申请',root='#s-meet',after=.2,quiet=True)
    return who,a.taps-t0
async def pick10(a,worst=False):
    """团本：点空位 → 挑人 → 邀请入队。worst=True 故意挑最差的"""
    t0=a.taps;who=[]
    for k in range(14):
        s=await a.ev(E("const e=document.querySelector('#s-meet .ms-free');if(!e)return null;const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,e.innerText.replace(/\\n+/g,' ')]"))
        if not s:break
        await a.tap(s[0],s[1],.25)
        c=await a.ev(E("""const L=[...document.querySelectorAll('#s-meet [data-ms-act="pick"]')].map(b=>{const r=b.getBoundingClientRect(),t=(b.innerText||'').replace(/\\n+/g,' ');const m=t.match(/(\\d+(?:\\.\\d+)?)(?!.*\\d)/);return r.width>0&&!b.disabled?{x:r.x+r.width/2,y:r.y+r.height/2,il:m?+m[1]:0,t,bad:/经常犯错/.test(t)}:null}).filter(Boolean);L.sort((a,b)=>%s);return L[0]||null"""%('(b.bad-a.bad)||a.il-b.il' if worst else '(a.bad-b.bad)||b.il-a.il')))
        if not c:
            if not await a.tt('换一批',root='#s-meet',after=.3):break
            continue
        await a.tap(c['x'],c['y'],.25);r=await a.tt('邀请入队',root='#s-meet',after=.3)
        who.append(s[2][:6]+'←'+c['t'][:34])
        if not r:await a.tt('换一批',root='#s-meet',after=.3)
    return who,a.taps-t0
# —— 走弹窗：看一眼、记一笔、点一个 ——
PREF=['需求','换上','确认更换','收下','放弃用不上的','贪婪','下一件','分配结果','坐骑掷点','继续','领取','开启','打开宝箱','知道了','好']
async def ui_walk(a,maxn=20,pref=PREF,stop=None,read=2.0,tag='ui',greedy_if_no_need=True):
    out=[];last=''
    for k in range(maxn):
        st=await a.st();scr=st.get('SCREEN')
        if stop and stop(st):break
        if scr=='play':break
        b=await a.btns('#ui');t=await a.txt('#pbody',420) or '';ti=await a.txt('#ptitle,#s-pop h2,#s-pop h3',60) or ''
        key=scr+ti+t[:120]
        if key!=last:await a.shot(tag+'_'+scr)
        last=key;on=[x[0] for x in b if x[5]!='灰']
        a.log('页',scr,ti,'|',t[:300],'| 键',[x[0] for x in b][:14]);out.append([scr,ti,t[:200],[x[0] for x in b][:14]])
        c=next((p for p in pref if any(x.startswith(p) or x==p for x in on)),None)
        if not c:break
        await a.fr(read);await a.tt(c,root='#ui',after=.6)
    return out
async def auto_to(a,want):
    """点左侧的自动键直到变成想要的：hand 手动 basic 基础自动 full 全自动"""
    for k in range(4):
        s=await a.ev("[!!G.auto,!!G.manual,!!G.khBasic]");now='full' if s[0] and not s[1] else 'basic' if s[2] else 'hand'
        if now==want:return k
        await a.hit("(b=>({x:b.x+b.w/2,y:b.y+b.h/2}))(HUD.basic)",after=.25)
    return -1
