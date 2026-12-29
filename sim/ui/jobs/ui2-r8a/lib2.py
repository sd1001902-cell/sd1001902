# ui2 的公用件：可以拨日期的浏览器、造好的号、页面体检、自动点按爬虫
import sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
for d in ('/work/sim/ui','..','../..'):
    if os.path.exists(os.path.join(d,'kh.py')):sys.path.insert(0,os.path.abspath(d))
from kh import *
DATEINIT="(()=>{const D=Date;window.__off=0;function N(...a){return a.length?new D(...a):new D(D.now()+window.__off)}N.now=()=>D.now()+window.__off;N.parse=D.parse;N.UTC=D.UTC;N.prototype=D.prototype;window.Date=N;window.__errs=[];const ce=console.error;console.error=(...a)=>{window.__errs.push('E '+a.map(x=>x&&x.stack||String(x)).join(' ').slice(0,300));ce.apply(console,a)};addEventListener('error',e=>window.__errs.push('W '+(e.error&&e.error.stack||e.message||'').slice(0,300)))})()"
# —— 满级老号：公会 26 人、好友 14 位、过了 days 天，有战报、来信、坐骑、心愿、宝箱、镇石、待领取 ——
RICH=r"""
CH.qd.q11=1;CH.gold=234567;CH.pot=20;CH.name=NAME;
const W=socWorld();
const g=guildNew(CH,'山海不夜城会馆',3,2);g.pts=4000;
let n=0;for(const p of W.P.slice().sort((a,b)=>b.L-a.L)){if(n>=26)break;if(p.f===CH.fac&&p.n!==CH.name&&khInviteAccept(CH,p.i))n++}
let k=0;for(const p of W.P){if(k>=14)break;if(p.f===CH.fac&&p.n!==CH.name&&!khPals().includes(p.i)&&khPalEdit(p))k++}
for(const id of ['horse','deer','fox','nightwolf','baize'])if(KH_MOUNTS[id])khMountGrant(CH,id,{source:KH_MOUNTS[id].source});
CH.khShards=9;
return [n,k,CH.guild.mem.length]
"""
DAY=r"""window.__off+=864e5/2;const now=socNow();socEnsure();for(let i=0;i<6;i++){window.__off+=36e5;khRelTick(SAVE.soc,socNow());socTick()}window.__off+=6*36e5;
let c=0;while(khAutoCatch(()=>{})&&c++<3){}
return [SAVE.soc.d,CH.guild?.auto?.reports?.length,(khRel(CH)?.mail||[]).length]"""
BAG=r"""
const ids=Object.values(ITEM).filter(it=>!it.ks&&!it.heroic);const pick=(f,n)=>{const a=ids.filter(f);const out=[];for(let i=0;i<n&&a.length;i++)out.push(a.splice(Math.floor(a.length*((i*.37+.13)%1)),1)[0].id);return out};
CH.bag=[...pick(i=>canUse(CH.cls,i)&&i.q===2,6),...pick(i=>canUse(CH.cls,i)&&i.q===3,10),...pick(i=>!canUse(CH.cls,i)&&i.q===3,6),...pick(i=>i.q===1,6)].slice(0,30);
for(const i of pick(i=>i.q===3,3))khWishToggle(CH,i);khWishToggle(CH,'jukun');
const kid=khOrangeId(CH.cls,0);if(kid&&!CH.bag.includes(kid))CH.bag.push(kid);
CH.khFinds=CH.khFinds||{};for(const i of pick(i=>i.q>=2,18))CH.khFinds[i]={at:Date.now()-864e5*Math.random()*9,kills:3,roll:77,choice:'need',partySize:10,contestants:2,boss:'t_tuo'};
ksEnsure(CH);CH.keystone={dg:'liubo',lv:14,wk:weekKey(Date.now())};CH.ksWeekBest={lv:13,wk:weekKey(Date.now())};CH.ksChest={lv:12,wk:weekKey(Date.now()-7*864e5)};
CH.ksBest={};for(const [i,d] of KS_DG.entries())CH.ksBest[d]={lv:10+i,time:600+i*20,inTime:1,limit:720,t:Date.now()-864e5*i};
CH.khStash=[pick(i=>i.q===3,1)[0]].map(id=>({id,t:Date.now()}));
saveGame();return [CH.bag.length,CH.khWish]
"""
async def rich(g,days=9,name='江南烟雨十三'):
    r=await g.ev(E(RICH.replace('NAME',J(name))))
    out=[r]
    for i in range(days):
        out.append(await g.ev(E(DAY)));await asyncio.sleep(.05)
    out.append(await g.ev(E(BAG)))
    return out
async def boot2(state='rich',cls='mage',tree=0,gear='T3',lv=40,days=9,name='江南烟雨十三',**kw):
    kw.setdefault('init',DATEINIT)
    if state=='rich':
        g=await boot(cls=cls,tree=tree,gear=gear,lv=lv,**kw);r=await rich(g,days,name);print('造号',J(r)[:300],flush=True)
    else:
        g=await boot(char=False,**kw);r=await g.ev(E(NEWC%(J(cls),lv)));print('新号',r,flush=True)
    await g.ev(CRAWL);await g.ev("window.__snap=JSON.stringify(SAVE);1")
    return g
# 新号：走游戏自己的建角函数；lv>1 时按等级补（不给公会、好友、坐骑）
NEWC=r"""const ch=newChar('seal',khBodyRace('seal'),%s,'新来的旅人');ch.sex='female';ch.lv=%d;addChar(ch);CH=ch;saveGame();return [ch.name,ch.lv,ch.cls]"""
AUD2=r"""()=>{
 const vis=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);if(!(r.width>1&&r.height>1)||s.visibility==='hidden'||s.display==='none'||+s.opacity===0||e.offsetParent===null&&s.position!=='fixed')return null;return r};
 const VW=innerWidth,VH=innerHeight,inV=r=>r.right>2&&r.bottom>2&&r.x<VW-2&&r.y<VH-2;
 const nm=e=>(e.innerText||e.getAttribute('aria-label')||e.title||e.id||e.className||'').toString().replace(/\s+/g,' ').trim().slice(0,18);
 const sc=e=>{for(let p=e.parentElement;p;p=p.parentElement){const s=getComputedStyle(p);if(/auto|scroll/.test(s.overflowY+s.overflowX)&&(p.scrollHeight>p.clientHeight+2||p.scrollWidth>p.clientWidth+2))return p}return null};
 const clipR=e=>{let r=e.getBoundingClientRect(),x0=r.x,y0=r.y,x1=r.right,y1=r.bottom;for(let p=e.parentElement;p;p=p.parentElement){const s=getComputedStyle(p);if(s.overflowX!=='visible'||s.overflowY!=='visible'){const q=p.getBoundingClientRect();x0=Math.max(x0,q.x);y0=Math.max(y0,q.y);x1=Math.min(x1,q.right);y1=Math.min(y1,q.bottom)}}return [x0,y0,x1,y1]};
 const B=[...document.querySelectorAll('button,.btn,input,select,summary,[role=button],[data-k]')].map(e=>({e,r:vis(e)})).filter(o=>o.r&&inV(o.r)&&!o.e.disabled);
 const hit=o=>{const [x0,y0,x1,y1]=clipR(o.e);if(x1-x0<3||y1-y0<3)return null;const t=document.elementFromPoint(Math.min(VW-1,Math.max(0,(x0+x1)/2)),Math.min(VH-1,Math.max(0,(y0+y1)/2)));return t};
 for(const o of B){o.t=hit(o);o.top=!!o.t&&(o.t===o.e||o.e.contains(o.t))}
 const small=[],over=[],cov=[],off=[],edge=[];
 const S={l:0,r:0,b:0};if(window.__safe){S.l=47;S.r=47;S.b=21}
 for(const o of B){const r=o.r;const mn=Math.min(r.width,r.height);if(mn<36&&o.top)small.push([nm(o.e),Math.round(r.width),Math.round(r.height)]);
  if(o.t&&!o.top&&!o.t.contains(o.e)&&!o.e.contains(document.activeElement))cov.push(nm(o.e)+' ← '+nm(o.t)+'.'+String(o.t.className).slice(0,20)+' @'+Math.round(r.x)+','+Math.round(r.y));
  if((r.x<-2||r.y<-2||r.right>VW+2||r.bottom>VH+2)&&!sc(o.e))off.push(nm(o.e)+' '+[r.x,r.y,r.right,r.bottom].map(Math.round));
  if(window.__safe&&o.top&&(r.x<S.l-8||r.right>VW-S.r+8))edge.push(nm(o.e)+' '+[r.x,r.right].map(Math.round));}
 for(let i=0;i<B.length;i++)for(let j=i+1;j<B.length;j++){const a=B[i],b=B[j];if(!a.top||!b.top||a.e.contains(b.e)||b.e.contains(a.e))continue;const w=Math.min(a.r.right,b.r.right)-Math.max(a.r.x,b.r.x),h=Math.min(a.r.bottom,b.r.bottom)-Math.max(a.r.y,b.r.y);if(w>3&&h>3)over.push(nm(a.e)+' × '+nm(b.e)+' '+Math.round(w)+'×'+Math.round(h))}
 const tiny={},cut=[],clip=[],low=[];let chars=0;const seen=new Set();
 const lum=c=>{const f=v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])};
 const parse=s=>{const m=/rgba?\(([^)]+)\)/.exec(s);if(!m)return null;const a=m[1].split(/[ ,\/]+/).map(Number);return [a[0],a[1],a[2],a[3]===undefined?1:a[3]]};
 const bgOf=e=>{let acc=null;const layers=[];for(let p=e;p;p=p.parentElement){const s=getComputedStyle(p);const g=s.backgroundImage;if(g&&g!=='none'){const cs=(g.match(/rgba?\([^)]+\)/g)||[]).map(parse).filter(Boolean);if(/url\(/.test(g))return null;if(cs.length){const a=cs.reduce((t,c)=>[t[0]+c[0],t[1]+c[1],t[2]+c[2],t[3]+c[3]],[0,0,0,0]).map(v=>v/cs.length);layers.push(a);if(a[3]>.92)break}}const c=parse(s.backgroundColor);if(c&&c[3]>0){layers.push(c);if(c[3]>.92)break}}if(!layers.length||layers[layers.length-1][3]<.9)return null;let r=layers[layers.length-1].slice(0,3);for(let i=layers.length-2;i>=0;i--){const c=layers[i],a=c[3];r=r.map((v,k)=>v*(1-a)+c[k]*a)}return r};
 const W=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
 while(n=W.nextNode()){const t=n.data.replace(/\s+/g,' ').trim();if(!t)continue;const e=n.parentElement;if(!e||/SCRIPT|STYLE|OPTION/.test(e.tagName))continue;const r0=vis(e);if(!r0||!inV(r0))continue;
  const rg=document.createRange();rg.selectNodeContents(n);const r=rg.getBoundingClientRect();if(r.width<1||r.height<1)continue;
  const [cx0,cy0,cx1,cy1]=clipR(e);const mx=Math.max(1,Math.min(VW-2,(Math.max(r.x,cx0)+Math.min(r.right,cx1))/2)),my=Math.max(1,Math.min(VH-2,(Math.max(r.y,cy0)+Math.min(r.bottom,cy1))/2));
  const x=document.elementFromPoint(mx,my);if(!x||!(x===e||e.contains(x)||x.contains(e)))continue;chars+=t.length;
  const cs=getComputedStyle(e),k=e.offsetWidth?r0.width/e.offsetWidth:1,fs=parseFloat(cs.fontSize)*(k>0?k:1);
  if(fs<10.4)(tiny[fs.toFixed(1)]=tiny[fs.toFixed(1)]||[]).push(t.slice(0,12));
  if(!seen.has(e)){seen.add(e);
   if(cs.textOverflow==='ellipsis'&&cs.overflowX!=='visible'&&e.scrollWidth>e.clientWidth+1)cut.push((e.innerText||t).replace(/\s+/g,' ').slice(0,30));
   const c=parse(cs.color),b=bgOf(e);if(c&&b){let op=1;for(let p=e;p;p=p.parentElement)op*=+getComputedStyle(p).opacity;const a=c[3]*op,m=[0,1,2].map(i=>c[i]*a+b[i]*(1-a)),L1=lum(m),L2=lum(b),q=(Math.max(L1,L2)+.05)/(Math.min(L1,L2)+.05);if(q<3)low.push(t.slice(0,14)+' '+q.toFixed(1)+' '+Math.round(fs)+'px')}
  }
  // 文字被外层裁掉（没有省略号，也不能滚）
  if(!sc(e)&&(r.right>cx1+3||r.bottom>cy1+4||r.x<cx0-3||r.y<cy0-4)&&cs.textOverflow!=='ellipsis'){let el=false;for(let p=e;p;p=p.parentElement)if(getComputedStyle(p).textOverflow==='ellipsis'&&p.scrollWidth>p.clientWidth+1){el=p;break}if(el){const s=(el.innerText||'').replace(/\s+/g,' ').slice(0,30);if(!cut.includes(s))cut.push(s)}else clip.push(t.slice(0,20)+' 出框'+[r.right-cx1,r.bottom-cy1,cx0-r.x,cy0-r.y].map(v=>Math.max(0,Math.round(v))))}}
 for(const q in tiny)tiny[q]=[...new Set(tiny[q])].slice(0,10);
 const scr=[...document.querySelectorAll('*')].filter(e=>{const s=getComputedStyle(e);return e.offsetParent!==null&&e.scrollHeight>e.clientHeight+6&&e.clientHeight>30&&(/auto|scroll|hidden/.test(s.overflowY))}).map(e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return [String(e.className||e.id).slice(0,24),s.overflowY,Math.round(e.scrollHeight),Math.round(e.clientHeight),s.touchAction]}).slice(0,8);
 const u=a=>[...new Set(a)];const sm={};for(const [n0,w,h] of small)sm[n0+' '+w+'×'+h]=1;
 return {btn:B.length,chars,small:Object.keys(sm).slice(0,24),over:u(over).slice(0,12),cov:u(cov).slice(0,12),off:u(off).slice(0,10),edge:u(edge).slice(0,8),tiny,cut:u(cut).slice(0,14),clip:u(clip).slice(0,12),low:u(low).slice(0,14),scr}}"""
async def aud2(g):
    if g.safe:await g.pg.evaluate("()=>{window.__safe=1}")
    try:return await g.pg.evaluate(AUD2)
    except Exception as e:return {'err':str(e)[:200]}
def pa2(name,a):
    print('##',name,'按钮',a.get('btn'),'字',a.get('chars'),a.get('err',''))
    for k,t in (('small','小'),('over','重叠'),('cov','被盖'),('off','出屏'),('edge','进刘海'),('tiny','小字'),('cut','截断'),('clip','裁掉'),('low','淡'),('scr','滚动')):
        if a.get(k):print('   ',t,J(a[k])[:900])
CRAWL=r"""(()=>{
 const SKIP=/兑换码|存档与换机|复制错误|换角色|删除角色|换上新版|下载全部/;
 const vis=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>1&&r.height>1&&s.visibility!=='hidden'&&s.display!=='none'&&(e.offsetParent!==null||s.position==='fixed')};
 const txt=e=>(e.innerText||e.getAttribute('aria-label')||e.title||e.value||'').toString().replace(/\s+/g,' ').trim().slice(0,30);
 const roots=()=>{const o=[...document.querySelectorAll('#kh-invite,#soc-card.on')].filter(vis);if(o.length)return [o[0]];const s=[...document.querySelectorAll('.scr.on')].filter(vis);return s.length?s:[document.body]};
 const kind=e=>e.tagName.toLowerCase()+'.'+String(e.className||'').replace(/\b(on|dot|ms-on|ms-sel|focus|have|off|due|me|ok)\b/g,'').trim().split(/\s+/).filter(Boolean).sort().join('.')+(e.id?'#'+e.id:'')+'['+Object.keys(e.dataset||{}).sort().join(',')+']';
 function list(){
  const out=[],cnt={};
  for(const root of roots())for(const e of root.querySelectorAll('*')){
   if(!(e.matches('button,.btn,input,select,summary,[role=button],[data-k],[data-who],a[href]')||e.onclick))continue;
   if(!vis(e)||e.disabled||e.tagName==='CANVAS'&&!e.onclick)continue;
   if(e.parentElement&&e.parentElement.closest('button'))continue;
   const dv=Object.entries(e.dataset||{}).map(([k,v])=>k+'='+v).join('&').slice(0,60),k=kind(e),key=k+'|'+dv;cnt[key]=(cnt[key]||0)+1;
   out.push({e,k,key:key+'#'+cnt[key],tx:txt(e)})
  }return out}
 const hash=s=>{let h=5381;for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))|0;return h};
 const state=()=>{const L=list(),R=roots();const heads=R.map(r=>[...r.querySelectorAll('#ptitle')].map(e=>e.textContent.replace(/[\d·]+/g,'').slice(0,16)).join()).join();
  const ons=R.flatMap(r=>[...r.querySelectorAll('.tab.on,[data-jtab][aria-pressed=true],.ms-kind .ms-on,.ao-nav [aria-pressed=true],.kb-tab[aria-pressed=true]')]).filter(vis).map(txt).map(s=>s.replace(/\d+/g,'')).join();
  const kinds=[...new Set(L.map(o=>o.k))].sort();
  return {scr:SCREEN,n:L.length,heads,ons,sig:SCREEN+'|'+R.map(r=>r.id).join()+'|'+heads+'|'+ons+'|'+hash(kinds.join(' ')),dom:hash(R.map(r=>r.outerHTML).join('')),G:!!G}};
 const toastTx=()=>{const t=document.querySelector('#khToast.visible');return t?t.textContent.slice(0,40):''};
 const sleep=ms=>new Promise(r=>setTimeout(r,ms));
 function reset(op){
  const t=document.querySelector('#khToast');if(t){t.classList.remove('visible');t.textContent=''}
  document.querySelector('#kh-invite')?.remove();document.querySelector('#soc-card')?.classList.remove('on');document.querySelector('#s-bonds')?.remove();
  G=null;PAUSED=false;SAVE=JSON.parse(window.__snap);CH=SAVE.chars[SAVE.cur];if(typeof SOCU!=='undefined'){SOCU.gv='';SOCU.ao=null}
  UI_T=-1e9;eval(op);UI_T=-1e9}
 async function go(op,path,ms=40){
  reset(op);await sleep(ms);
  for(const key of path){const o=list().find(o=>o.key===key);if(!o)return null;UI_T=-1e9;press(o.e);await sleep(ms)}
  return state()}
 function press(e){if(e.tagName==='SELECT'){if(e.options.length>1){e.selectedIndex=(e.selectedIndex+1)%e.options.length;e.dispatchEvent(new Event('change',{bubbles:true}));e.onchange&&0}}else if(e.tagName==='INPUT'){e.focus()}else e.click()}
 window.__crawl={
  state,list:()=>list().map(o=>[o.key,o.k,o.tx]),
  async open(op,path,ms){const s=await go(op,path,ms||60);return s?{...s,list:list().map(o=>[o.key,o.k,o.tx])}:null},
  async probe(op,path,keys,ms){const out=[];for(const key of keys){const n0=window.__errs.length;let a;try{a=await go(op,path,ms||30)}catch(x){out.push([key,'重放报错 '+String(x).slice(0,120)]);continue}
    if(!a){out.push([key,'重放失败']);continue}
    const o=list().find(o=>o.key===key);if(!o){out.push([key,'没了']);continue}
    if(SKIP.test(o.tx)){out.push([key,'略过',null,o.tx]);continue}
    const before=toastTx();UI_T=-1e9;let er='';try{press(o.e)}catch(x){er=String(x&&x.stack||x).slice(0,200)}
    await sleep(ms||30);const b=state(),t=toastTx();
    out.push([key,er?'报错':b.dom!==a.dom||b.scr!==a.scr?'有反应':t&&t!==before?'提示':'没反应',b.sig,o.tx,b.scr,t,er||window.__errs.slice(n0).join(' ¦ ').slice(0,300)])}
   return out}};
 return 1})()"""
def choose(L,per):
    by={}
    for key,k,tx in L:by.setdefault(k,[]).append(key)
    out=[]
    for k,v in by.items():
        if len(v)<=per:out+=v
        else:
            idx=sorted({0,1,len(v)//2,len(v)-1,*[int(i*len(v)/per) for i in range(per)]});out+=[v[i] for i in idx[:per+1]]
    return out
async def crawl(g,root,opener,tag,maxpages=40,maxdepth=4,per=6,secs=400):
    """从 opener 打开的页面开始逐个点；每种新结构截一张图、体检一次"""
    seen={};Q=[[]];pages=[];acts=[];t0=time.time()
    while Q and len(pages)<maxpages and time.time()-t0<secs:
        path=Q.pop(0);st=await g.pg.evaluate("([o,p])=>window.__crawl.open(o,p)",[opener,path])
        if not st:continue
        if st['sig'] in seen:continue
        nm='%s_%s_%02d'%(tag,root,len(pages));seen[st['sig']]=nm;await asyncio.sleep(.12)
        await g.shot(nm,80);a=await aud2(g);pages.append(dict(name=nm,path=path,scr=st['scr'],heads=st['heads'],ons=st['ons'],n=st['n'],aud=a,G=st['G']))
        if st['scr']=='play' or st['G']:continue
        keys=choose(st['list'],per)
        for i in range(0,len(keys),12):
            if time.time()-t0>secs:break
            try:R=await g.pg.evaluate("([o,p,k])=>window.__crawl.probe(o,p,k)",[opener,path,keys[i:i+12]])
            except Exception as e:print('探按失败',nm,str(e)[:200],flush=True);break
            for r in R:
                acts.append([nm]+r)
                if len(r)>2 and r[2] and r[2] not in seen and len(path)<maxdepth and r[1]=='有反应':Q.append(path+[r[0]])
    for p in pages:
        print('==',p['name'],'|',p['scr'],p['heads'],'|',p['ons'],'| 步',J([x.split('|')[-1] for x in p['path']])[:200]);pa2(p['name'],p['aud'])
    dead=[x for x in acts if x[2]=='没反应'];bad=[x for x in acts if x[2] in('报错','重放报错 ') or (len(x)>7 and x[7])]
    print('** 点了',len(acts),'次，没反应',len(dead),'报错',len(bad),'剩余队列',len(Q),'用时',round(time.time()-t0))
    for x in dead[:60]:print('  没反应',x[0],x[1][:90],x[4] if len(x)>4 else '')
    for x in bad[:40]:print('  报错',J(x)[:600])
    if g.errors:print('页面报错',len(g.errors),J(g.errors[:6])[:1500])
    json.dump(dict(pages=pages,acts=acts,errors=g.errors[:50]),open(os.path.join(OUT,'%s_%s.json'%(tag,root)),'w'),ensure_ascii=False)
    return pages,acts
ROOTS={
 'chatw':"openSoc('w')",'guild':"openSoc('g')",'pals':"khBondsOpen()",'mount':"khMountPage()",'coll':"khCollectionPage()",'dress':"khDressScreen(()=>{uiShow('city')},true)",'vanity':"khVanityPage()",
 'five':"openMeetStone('xiong')",'raid':"openMeetStone('youdu')",'night':"openMeetStone('night',null,true)",'kskey':"openMeetKs()",'ksfind':"openMeetKs(null,true)",
 'dgpick':"openDgPick()",'diary':"khBook(()=>{uiShow('city')},'youdu')",'honor':"bpHonorBook(()=>{uiShow('city')})",'sets':"khSetsPage(()=>{uiShow('city')},1)",
 'arena':"openArena()",'bg':"openBg()",'stash':"khStashOpen(()=>{uiShow('city')})",'shop':"khWorkshop()",'kun':"khKunDialog(()=>{uiShow('city')})",'chest':"ksChestPick()"}
# —— 副本里快进、真点、开首领 ——
T_LIB=r"""(()=>{window.__T={clk:0,
 frames(n){if(!__T.clk||__T.clk<performance.now()-1e9)__T.clk=performance.now();for(let i=0;i<n;i++){__T.clk+=33.4;khSuspended=false;LAST=__T.clk-33.4;khPaintAt=-1e9;khPaintNext=0;try{khFrame(__T.clk)}finally{khSuspended=true}}return G&&G.t},
 tick(n,stop){let i=0;for(;i<n&&G&&G.state==='play';i++){NOW+=TICK;tickG(G);try{metaEvents()}catch(e){khFault('meta',e)}if(!G)break;try{drainEvents(G)}catch(e){khFault('fx',e)}G.ev.length=0;if(stop&&stop(G))break}return i},
 ff(sec,o){o=o||{};const n=Math.round(sec*30);let i=0;for(;i<n;i++){if(!G||SCREEN!=='play'||PAUSED)break;
  if(PEND){PEND.t-=TICK;NOW+=TICK;if(PEND.t<=0){const f=PEND.fn;PEND=null;f()}continue}
  if(G.state==='play'){if(i%6===0){if(o.kill)for(const u of G.units)if(u.team===1&&u.alive&&(u.combat||u.target||u.kind==='boss'&&G.boss===u&&u.combat))u.hp=Math.min(u.hp,Math.max(1,Math.round(u.hpMax*(u.kind==='boss'?o.bk||.04:.05))));
    if(o.god)for(const u of G.party)if(u.alive)u.hp=Math.max(u.hp,u.hpMax*.8);if(o.each)o.each(G)}
   __T.tick(1);if(i%6===0){try{slowTick()}catch(e){khFault('slow',e)}}}
  else if(G.state==='ending'){NOW+=TICK;tickG(G);try{metaEvents()}catch(e){khFault('meta',e)}if(G)G.ev.length=0}
  else if(G.state==='done'){PEND={t:0,fn:G.ks?ksShowResult:()=>{const b=G.stage.boss;showRoll(b,showResult)}}}
  else{NOW+=TICK;if(G.ev.length){try{metaEvents()}catch(e){khFault('meta',e)}if(G)G.ev.length=0}}
  if(o.stop&&o.stop(G))break}
  return [SCREEN,G&&G.state,G&&Math.round(G.t),i]},
 put(u,x,y){u.x=u.px=x;u.y=u.py=y;u.mx=u.my=0;u.dash=null;u.chase=null;if(u.pet){u.pet.x=u.pet.px=x;u.pet.y=u.pet.py=y}},
 B(m){return G.bossU.find(b=>b.mob===m)},
 party(x,y){G.party.forEach((u,i)=>__T.put(u,i?x-60-52*(i%5):x,i?y+(Math.floor(i/5)-.5)*70:y));const r=regionAt(G.map,x,y);if(r&&G.region!==r){G.region=r;G.stage.n=r.n}G.ntRoute=null;try{ntDistrictTick(G,0,true)}catch(e){}},
 cam(){CAM.x=G.player.x;CAM.y=G.player.y-80},
 quiet(){FX.banner=null;PEND=null;PAUSED=false;uiShow('')},
 on(v){khSuspended=!v;LAST=performance.now();return 1}};return 1})()"""
async def K1(g):return await g.ev("CSSH/LH")
async def ltap(g,x,y,wait=.35):
    k=await K1(g);await g.tap(x*k,y*k);await asyncio.sleep(wait)
async def tapsel(g,sel,i=0,wait=.45,txt=None):
    """真点网页元素。返回 [x,y,宽,高,文字]；找不到返回 None"""
    r=await g.pg.evaluate("""([s,i,t])=>{let L=[...document.querySelectorAll(s)].filter(e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return r.width>1&&r.height>1&&c.visibility!=='hidden'&&c.display!=='none'});if(t)L=L.filter(e=>(e.innerText||e.getAttribute('aria-label')||'').replace(/\\s+/g,' ').includes(t));const e=L[i];if(!e)return null;e.scrollIntoView({block:'nearest',inline:'nearest'});const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,Math.round(r.width),Math.round(r.height),(e.innerText||e.getAttribute('aria-label')||'').replace(/\\s+/g,' ').slice(0,20)]}""",[sel,i,txt])
    if r:await g.tap(r[0],r[1]);await asyncio.sleep(wait)
    return r
async def taptxt(g,t,sel='button,.btn,.tab,[data-k]',i=0,wait=.45):return await tapsel(g,sel,i,wait,t)
async def pop(g):return await g.pg.evaluate("()=>{const e=document.querySelector('#s-pop.on');return e?e.innerText.replace(/\\n+/g,' / ').slice(0,900):null}")
async def faults(g):
    try:r=await g.ev("khFaults().map(r=>[r.where,r.n,r.at,r.boss,r.text.slice(0,300)])")
    except Exception as e:r=str(e)
    if r:print('!! 游戏自己记的报错',J(r)[:1500])
    if g.errors:print('!! 页面报错',len(g.errors),J(g.errors[:5])[:1500])
    return r
NIGHT={}
async def snap(g,name,label=None,q=82):
    await g.shot(name,q);a=await aud2(g);print('--',name,label or '');pa2(name,a);NIGHT[name]=a;return a
