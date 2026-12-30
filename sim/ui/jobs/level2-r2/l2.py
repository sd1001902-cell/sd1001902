# level2 公用：真浏览器里按提示一步步玩第三、四章和五人本。画面在快进时不画，逻辑走游戏自己的主循环。
from kh import *
import kh, shutil, tempfile
REALOUT=kh.OUT
SH=tempfile.mkdtemp(prefix='l2_')
CLOCK=r"""(()=>{if(window.__ck)return 1;window.__ck=1;const raf=window.requestAnimationFrame.bind(window),caf=window.cancelAnimationFrame.bind(window),real=performance.now.bind(performance);let q=new Map(),id=1;window.requestAnimationFrame=f=>{if(window.__ck===2)return raf(f);q.set(++id,f);return id};window.cancelAnimationFrame=i=>{if(!q.delete(i))caf(i)};window.__vt=real()+300;performance.now=()=>window.__ck===1?window.__vt:real();
window.__fr=(n=1,ms=1000/60)=>{for(let i=0;i<n;i++){window.__vt+=ms;const L=[...q.values()];q.clear();for(const f of L){try{f(window.__vt)}catch(e){console.error(String(e&&e.stack||e))}}}return 1};return 1})()"""
JS=r"""(()=>{
 if(window.L2)return 1;
 const log=[];window.__log=log;
 {const f=toast;toast=function(s,k){log.push(['提示',+NOW.toFixed(1),String(s)]);return f(s,k)}}
 {const f=banner;banner=function(s,c,l){log.push(['横幅',+NOW.toFixed(1),String(s)]);return f(s,c,l)}}
 {const f=feed;feed=function(s,c){log.push(['流水',+NOW.toFixed(1),String(s)]);return f(s,c)}}
 const J=()=>Ridge.Journey,L=()=>Ridge.QL;
 const o={
  log,
  take(){return log.splice(0,log.length)},
  st(){const g=G,p=g?.player,rid=!!g?.ridge;let t=null;try{t=rid&&!g.ridge.cloud?J().target():null}catch(e){}
   return {scr:SCREEN,z:g?.ridge?.id||g?.pine?.zone||g?.dgId||'',cloud:!!g?.ridge?.cloud,x:p&&~~p.x,y:p&&~~p.y,hp:p&&+(p.hp/p.hpMax).toFixed(2),alive:!!p?.alive,lv:CH.lv,xp:CH.xp,gold:CH.gold,kills:CH.kills,
    t:g&&+g.t.toFixed(1),now:+NOW.toFixed(1),main:CH.ridgeV1?.main,key:t?.key||'',part:t?.part,kind:t?.kind||'',desc:t?.desc||'',title:t?.title||'',tid:t?.id||'',need:t?.need,form0:t?.form||'',dist:t&&p?~~Math.hypot(t.x-p.x,t.y-p.y):-1,r:t?.r,reach:t?!!J().inReach(t,g):false,
    road:g?.ridge?.road?.length||0,locked:rid?!!L().locked():false,fly:rid?!!Ridge.Flight.active:false,form:rid&&!g.ridge.cloud?(Ridge.Beast.form||''):'',mode:g?khMode(g):-1,ctx:HUD.ctxOn?.s||'',track:HUD.track.map(a=>a.txt),bag:CH.bag.length,pop:SCREEN==='pop'?(document.querySelector('#s-pop')?.innerText||'').slice(0,400):''}},
  // 逻辑快进 n 帧，不画
  ff(n){const a=render,b=drawHud,c=drawChatHud;render=()=>{};drawHud=()=>{};drawChatHud=()=>{};try{__fr(n)}finally{render=a;drawHud=b;drawChatHud=c}return o.st()},
  // 快进到条件成立或走满 n 帧；cond 是字符串，变量 s 为当前状态
  until(cond,n,step=6){const f=new Function('s','return ('+cond+')');let s=o.st(),k=0;while(k<n&&!f(s)){s=o.ff(step);k+=step}s.used=k;return s},
  bt(){const s=CSSH/LH,m=HUD.map,c=HUD.ctx,b=HUD.basic;const P=(x,y)=>[+(x*s).toFixed(1),+(y*s).toFixed(1)];
   return {track:P(LW-SAFE.r-96,m.y+m.h+24),ctx:P(c.x+c.w/2,c.y+c.h/2),mode:P(b.x+b.w/2,b.y+b.h/2),log:P(b.x+b.w/2,b.y+b.h+8+17),fly:P(b.x+b.w/2,b.y+b.h+8+34+8+17),cloud:P(b.x+b.w+7+38,b.y+b.h+8+17),map:P(m.x+m.w/2,m.y+m.h/2),menu:P(HUD.menu.x,HUD.menu.y),btn:HUD.btn.map(q=>P(q.x,q.y)),pot:P(HUD.pot.x,HUD.pot.y),cyc:P(HUD.cyc.x,HUD.cyc.y),joy:P(HUD.joy.x,HUD.joy.y),mount:P(HUD.mount.x,HUD.mount.y),buff:P(HUD.buff.x,HUD.buff.y),s,LW,LH}},
  gear(){const ti=CH.__tree??0;let ch=false;for(const j of botTrees(CH.cls,ti))for(const t of TREE[CH.cls][j].t)for(let i=0;i<t.max;i++)if(talAdd(CH,t.id))ch=true;else break;if(khMainSet(CH,ti))ch=true;if(equipBest(CH))ch=true;if(CH.bag.length>khBagCap(CH)-10)sellJunk(CH);if(ch)syncHero();return CH.lv},
  mk(cls,fac,lv,ti,sex,name){const ch=newChar(fac,fac==='seal'?'human':'zhong',cls,name||'行路人');ch.sex=sex||'male';ch.lv=lv;ch.gold=600;ch.pot=20;for(const s of SLOTS){const id=greenFor(cls,s,tierOf(lv));if(ITEM[id]&&mayEquip(ch,ITEM[id]))ch.eq[s]=id}
   eachSkillBar(ch,lvLearn);try{khMountGrant(ch,'horse')}catch(e){}addChar(ch);CH=ch;Object.defineProperty(ch,'__tree',{value:ti,writable:true,enumerable:false,configurable:true});
   for(const j of botTrees(cls,ti))for(const t of TREE[cls][j].t)for(let i=0;i<t.max;i++)if(!talAdd(ch,t.id))break;khMainSet(ch,ti);eachSkillBar(ch,lvLearn);saveGame();return [ch.name,ch.lv,charStats(ch).il,talSpent(ch),charStats(ch).hpMax]}
 };window.L2=o;return 1})()"""
async def start(cls,fac,lv,ti=0,sex='male',**kw):
    g=await boot(char=False,**kw)
    print('装库',await g.ev(CLOCK),await g.ev(JS))
    print('角色',await g.ev("L2.mk(%s,%s,%d,%d,%s)"%(J(cls),J(fac),lv,ti,J(sex))))
    g.n=0;g.shots=[];g.rows=[];return g
async def st(g):return await g.ev('L2.st()')
async def ff(g,n):
    r=None
    while n>0:
        k=min(n,1200);r=await g.ev('L2.ff(%d)'%k);n-=k
    return r
async def until(g,cond,n=6000,step=6):
    used=0
    while True:
        k=min(1800,n-used);r=await g.ev('L2.until(%s,%d,%d)'%(J(cond),k,step))
        if isinstance(r,dict) and '__err' in r:print('快进出错',r);return r
        used+=r['used'];r['used']=used
        if used>=n or r['used'] and await g.ev('(s=>(%s))(L2.st())'%cond) or k<=0:return r
async def draw(g,n=2):await g.ev('__fr(%d)'%n)
async def pic(g,name,label=None,n=2,wait=.25):
    """画两帧再拍；图先放临时目录，最后拼成大图"""
    if n:await g.ev('__fr(%d)'%n)
    await asyncio.sleep(wait)
    if n:await g.ev('__fr(1)')
    g.n+=1;p=os.path.join(SH,'%03d_%s.jpg'%(g.n,re.sub(r'[^\w\u4e00-\u9fff-]','_',name)));await g.pg.screenshot(path=p,type='jpeg',quality=84);g.shots.append((p,label or name));return p
def flush(g,prefix,cols=3,w=640,per=12,q=74):
    """把攒下的截图拼成几张大图存到正式目录"""
    L=g.shots;g.shots=[]
    for i in range(0,len(L),per):
        part=L[i:i+per];sheet([p for p,_ in part],os.path.join(REALOUT,'%s_%02d.jpg'%(prefix,i//per)),cols,w,[l for _,l in part],q)
async def bt(g):return await g.ev('L2.bt()')
async def tapk(g,k):
    b=await bt(g);p=b[k] if isinstance(k,str) else k;await g.tap(p[0],p[1]);return p
async def took(g):return await g.ev('L2.take()')
def say(rows):
    return '；'.join('%s「%s」'%(a,c) for a,b,c in rows if a!='流水')[:600]
async def dom(g,sel,which=0):
    """真点网页按钮"""
    await g.ev("window.__vt&&(window.__vt+=400),1")      # 过掉游戏的 0.14 秒防误触
    els=await g.pg.query_selector_all(sel);els=[e for e in els if await e.is_visible()]
    if len(els)<=which:return False
    b=await els[which].bounding_box()
    if not b:return False
    await g.tap(b['x']+b['width']/2,b['y']+b['height']/2);await asyncio.sleep(.05);return True
async def text(g,sel):return await g.pg.evaluate("s=>[...document.querySelectorAll(s)].filter(e=>e.offsetParent!==null).map(e=>e.innerText.trim())",sel)
async def fight(g,n=18000):
    """全自动打到脱战"""
    if await g.ev('khMode(G)')!=2:await g.ev('khSetMode(2)')
    s=await until(g,"!s.locked||!s.alive",n)
    if await g.ev('khMode(G)')!=1:await g.ev('khSetMode(1)')
    return s

async def domt(g,sel,word):
    """按钮上的字里有 word 的那个，真点"""
    await g.ev("window.__vt&&(window.__vt+=400),1")
    for e in await g.pg.query_selector_all(sel):
        if await e.is_visible() and word in (await e.inner_text()):
            b=await e.bounding_box();await g.tap(b['x']+b['width']/2,b['y']+b['height']/2);await asyncio.sleep(.05);return True
    return False
