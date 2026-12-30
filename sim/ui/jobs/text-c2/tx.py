# 收每一页真正显示出来的字：tx.py 根 宽 高 深度 [状态 rich|new] [等级] [职业] [阵营]
import sys,os
for d in ('/work/sim/ui','..','../..'):
    if os.path.exists(os.path.join(d,'kh.py')):sys.path.insert(0,os.path.abspath(d))
from kh import *
A=sys.argv[1:];ROOT_N=A[0].split(',');W=int(A[1]);H=int(A[2]);DEEP=int(A[3]);ST=A[4] if len(A)>4 else 'rich';LV=int(A[5]) if len(A)>5 else 40;CLS_=A[6] if len(A)>6 else 'mage';FAC_=A[7] if len(A)>7 else 'seal'
DATEINIT="(()=>{const D=Date;window.__off=0;function N(...a){return a.length?new D(...a):new D(D.now()+window.__off)}N.now=()=>D.now()+window.__off;N.parse=D.parse;N.UTC=D.UTC;N.prototype=D.prototype;window.Date=N})()"
RICH=r"""
CH.qd.q11=1;CH.gold=234567;CH.pot=12;
const W=socWorld();const g=guildNew(CH,'山海不夜城会馆',3,2);g.pts=4000;
let n=0;for(const p of W.P.slice().sort((a,b)=>b.L-a.L)){if(n>=26)break;if(p.f===CH.fac&&p.n!==CH.name&&khInviteAccept(CH,p.i))n++}
let k=0;for(const p of W.P){if(k>=14)break;if(p.f===CH.fac&&p.n!==CH.name&&!khPals().includes(p.i)&&khPalEdit(p))k++}
for(const id of ['horse','deer','fox','nightwolf','baize'])if(KH_MOUNTS[id])khMountGrant(CH,id,{source:KH_MOUNTS[id].source});
CH.khShards=9;return [n,k,CH.guild.mem.length]"""
DAY=r"""window.__off+=864e5/2;socEnsure();for(let i=0;i<6;i++){window.__off+=36e5;khRelTick(SAVE.soc,socNow());socTick()}window.__off+=6*36e5;let c=0;while(khAutoCatch(()=>{})&&c++<3){}return 1"""
BAG=r"""
const ids=Object.values(ITEM).filter(it=>!it.ks&&!it.heroic);const pick=(f,n)=>{const a=ids.filter(f);const out=[];for(let i=0;i<n&&a.length;i++)out.push(a.splice(Math.floor(a.length*((i*.37+.13)%1)),1)[0].id);return out};
CH.bag=[...pick(i=>canUse(CH.cls,i)&&i.q===2,6),...pick(i=>canUse(CH.cls,i)&&i.q===3,10),...pick(i=>!canUse(CH.cls,i)&&i.q===3,6),...pick(i=>i.q===1,6)].slice(0,28);
for(const i of pick(i=>i.q===3,3))khWishToggle(CH,i);khWishToggle(CH,'jukun');
const kid=khOrangeId(CH.cls,0);if(kid&&!CH.bag.includes(kid))CH.bag.push(kid);
CH.khFinds=CH.khFinds||{};for(const i of pick(i=>i.q>=2,18))CH.khFinds[i]={at:Date.now()-864e5*3,kills:3,roll:77,choice:'need',partySize:10,contestants:2,boss:'t_tuo'};
ksEnsure(CH);CH.keystone={dg:'liubo',lv:14,wk:weekKey(Date.now())};CH.ksWeekBest={lv:13,wk:weekKey(Date.now())};CH.ksChest={lv:12,wk:weekKey(Date.now()-7*864e5)};
CH.ksBest={};for(const [i,d] of KS_DG.entries())CH.ksBest[d]={lv:10+i,time:600+i*20,inTime:1,limit:720,t:Date.now()-864e5*i};
CH.khStash=[pick(i=>i.q===3,1)[0]].map(id=>({id,t:Date.now()}));saveGame();return CH.bag.length"""
LIB=r"""(()=>{const T=window.__T={};
T.base=()=>{const cov=[...document.querySelectorAll('.kc-cover,#kh-tab-conflict')];if(cov.length)return cov[cov.length-1];const p=document.querySelector('.pineAtlas:not([hidden])');if(p&&p.offsetParent)return p;const card=document.querySelector('#soc-card');if(card&&card.getBoundingClientRect().width>5)return card;const s=[...document.querySelectorAll('.scr.on')];return s.length?s[s.length-1]:document.querySelector('#s-city')};
T.vis=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>2&&r.height>2&&s.visibility!=='hidden'&&s.display!=='none'&&+s.opacity>0};
T.els=()=>[...T.base().querySelectorAll('button,summary,select,[role=button],[onclick],.tcard,.tn,.qc,.it,[data-k],[data-i],[data-id]')].filter(e=>T.vis(e)&&!(e.parentElement&&e.parentElement.closest('button')));
T.lab=e=>((e.innerText||'').replace(/\s+/g,' ').trim()||e.getAttribute('aria-label')||e.title||e.id||(e.className||'')+'').slice(0,24);
T.grp=e=>e.tagName+'.'+((e.className||'')+'').split(' ')[0]+'['+Object.keys(e.dataset).sort().join(',')+']'+(e.id?'#'+e.id:'');
T.page=()=>{const b=T.base(),out=[],bad=[];if(!b)return null;for(const d of b.querySelectorAll('details'))d.open=true;
 const w=document.createTreeWalker(b,NodeFilter.SHOW_TEXT);let n;const CL='，。、；：！？）」』”’…%';
 while(n=w.nextNode()){const s=n.data;if(!s.trim())continue;const e=n.parentElement;if(!e||/SCRIPT|STYLE/.test(e.tagName)||!T.vis(e))continue;
  const cs=getComputedStyle(e);if(/undefined|NaN|\[object|\bnull\b|Infinity/.test(s))bad.push(['坏字',s.trim().slice(0,60)]);
  if(cs.textOverflow==='ellipsis'&&e.scrollWidth>e.clientWidth+1)bad.push(['省略号截断',(e.innerText||s).trim().slice(0,50),e.clientWidth+'/'+e.scrollWidth]);
  else if(cs.overflowX==='hidden'&&e.scrollWidth>e.clientWidth+2&&cs.whiteSpace==='nowrap')bad.push(['截掉',(e.innerText||s).trim().slice(0,50),e.clientWidth+'/'+e.scrollWidth]);
  const t=s.trim();if(t.length>=9){const rg=document.createRange();const L=[];let last=null;for(let i=0;i<s.length;i++){if(/\s/.test(s[i]))continue;rg.setStart(n,i);rg.setEnd(n,i+1);const r=rg.getClientRects()[0];if(!r)continue;if(last===null||Math.abs(r.top-last)>r.height*.6){L.push('');last=r.top}L[L.length-1]+=s[i]}
   if(L.length>1){const z=L[L.length-1];const nxt=n.nextSibling;if(z.replace(/[，。、；：！？）」”…]/g,'').length<=1&&!nxt)bad.push(['末行只剩一个字',L.slice(-2).join(' / ').slice(-40)]);for(const l of L.slice(1))if(CL.includes(l[0]))bad.push(['标点跑到行首',l.slice(0,16)]);out.push('〔'+L.length+'行〕')}}
 }
 return {scr:SCREEN,id:b.id||b.className,text:(b.innerText||'').replace(/[ \t]+/g,' ').replace(/\n+/g,'¦'),bad}};
T.canvas=(()=>{const P=CanvasRenderingContext2D.prototype,f=P.fillText;const M=T.M=new Map();P.fillText=function(s,x,y,mw){try{if(this.canvas===CV&&T.on!==0){const t=String(s);if(t.trim()&&M.size<4000){const DPR=CV.width/innerWidth,m=this.getTransform(),wd=this.measureText(t).width,a=this.textAlign;const x0=a==='center'?x-wd/2:a==='right'||a==='end'?x-wd:x;const p=[m.a*x0+m.c*y+m.e,m.a*(x0+wd)+m.c*y+m.e,m.d*y+m.b*x0+m.f];const k=t.replace(/\d+(\.\d+)?/g,'#');const off=p[0]<-3||p[1]>CV.width+3;if(!M.has(k))M.set(k,{t,n:0,off:0,font:this.font,a:+this.globalAlpha.toFixed(2)});const o=M.get(k);o.n++;if(off){o.off++;o.x=[Math.round(p[0]/DPR),Math.round(p[1]/DPR),Math.round(p[2]/DPR)]}}}}catch(e){}return f.apply(this,arguments)};return M})();
return 1})()"""
ROOTS={
 'home':"khPortalHome()",'title':"SEL=0;toTitle()",'create':"SEL=99;openCreate()",'transfer':"khPortalOpen()",'city':"1",
 'char':"openMenu('char')",'bag':"openMenu('bag')",'skill':"openMenu('skill')",'tal':"openMenu('tal')",'quest':"openMenu('quest')",'set':"openMenu('set')",
 'world':"WorldAtlas.open()",'region':"Journey.localMap()",'market':"Capital.service('market')",'mount':"Capital.service('mount')",'coll':"Capital.service('collection')",
 'stone':"Capital.service('stone')",'dungeon':"Capital.service('dungeon')",'arena':"Capital.service('arena')",'battle':"Capital.service('battle')",'chat':"Capital.service('chat')",'guild':"Capital.service('guild')",'friends':"Capital.service('friends')",
 'saga':"khBondsOpen(null,'saga')",'book':"khBook(()=>uiShow(''))",'honor':"bpHonorBook(()=>uiShow(''))",'sets':"khSetsPage(()=>uiShow(''),3)",'gift':"khGiftDialog()",'dress':"khDressScreen(()=>uiShow(''))",'vanity':"khVanityPage(()=>uiShow(''))",'shop2':"khWorkshop('tidy')",
 'tutf':"showTut('field',()=>uiShow(''))",'tutd':"showTut('dg',()=>uiShow(''))",'tutr':"showTut('raid',()=>uiShow(''))",'tutn':"showTut('night',()=>uiShow(''))",'stash':"khStashOpen(()=>uiShow(''))"}
HOME=('home','title','create','transfer')
async def main():
    kw=dict(w=W,h=H,dpr=1.5 if W<1100 else 1.2,init=DATEINIT)
    g=await boot(CLS_,0,'T3' if LV==40 else 'T0',LV,FAC_,**kw)
    if ST=='rich' and LV==40:
        print('造号',J(await g.ev(E(RICH))))
        for i in range(8):await g.ev(E(DAY))
        print('包',J(await g.ev(E(BAG))))
    elif ST=='new':
        await g.ev(E("SAVE.chars=[];const c=newChar('%s',khBodyRace('%s'),'%s','新来的旅人');c.sex='female';c.lv=%d;addChar(c);CH=c;saveGame();return 1"%(FAC_,FAC_,CLS_,LV)))
    await g.ev(LIB);await city(g);await asyncio.sleep(.8)
    await g.ev("(()=>{window.__snap=JSON.stringify(SAVE);window.__cur=SAVE.cur;return 1})()")
    async def back(root):
        r=await g.ev(E("for(const e of document.querySelectorAll('.kc-cover,#kh-tab-conflict'))e.remove();const S=JSON.parse(__snap);S.khRev=(SAVE.khRev||0)+1;SAVE=S;CH=SAVE.chars[__cur];localStorage.setItem(SAVE_KEY,JSON.stringify(SAVE));localStorage.setItem(KH_GUARD_KEY,JSON.stringify(SAVE));khDiskRaw=JSON.stringify(SAVE);ITEM_SEL=null;TAL_SEL='';MENU_TAB='char';UI_T=-1e9;const card=$('#soc-card');if(card)card.classList.remove('on');if(%s)return 1;if(G&&khTownField(G)&&!G.pine.trip){PAUSED=false;ACC=0;syncHero();uiShow('');Capital.refresh();return 1}return 0"%('true' if root in HOME else 'false')))
        if r!=1:await city(g);await asyncio.sleep(.25)
        if root in HOME:await g.ev(E("G=null;CH=null;return 1"))
        e=await g.ev(E(ROOTS[root]+";return SCREEN"))
        if isinstance(e,dict):print('!! 打不开',root,e['__err'][:200])
        await asyncio.sleep(.13)
    seen={};shots=0;t0=time.time();LIM=float(os.environ.get('KH_LIM','540'))
    for root in ROOT_N:
        Q=[[]];cnt=0
        while Q and time.time()-t0<LIM:
            path=Q.pop(0);await back(root);ok=True
            for i,t in path:
                r=await g.ev("(()=>{UI_T=-1e9;const e=__T.els()[%d];if(!e)return null;const t=__T.lab(e);e.click();return t})()"%i);await asyncio.sleep(.13)
                if r is None:ok=False;break
            if not ok:continue
            p=await g.ev("__T.page()")
            if not p or '__err' in p:continue
            key=p['scr']+p['id']+re.sub(r'\d+','#',p['text'])
            if key in seen:continue
            seen[key]=1;cnt+=1
            print('@@'+J({'root':root,'w':W,'path':[t for _,t in path],**p}))
            if shots<int(os.environ.get('KH_SHOTS','26')) and (len(path)<=1 or p['bad']):
                shots+=1;await g.shot('%s_%d_%02d'%(root,W,shots),72)
            if len(path)>=DEEP:continue
            L=await g.ev("__T.els().map((e,i)=>[i,__T.lab(e),__T.grp(e),!!e.disabled])");gc={}
            for i,t,gr,d in L:
                gc[gr]=gc.get(gr,0)+1
                if d or gc[gr]>int(os.environ.get('KH_PER','6')) or re.search(r'换上新版|导出|下载全部|khUpdate|删除角色|选择文件|导入文件',t+gr):continue
                Q.append(path+[(i,t)])
        print('根',root,'页',cnt,'剩',len(Q),'用时',round(time.time()-t0))
    M=await g.ev("[...__T.M.values()].map(o=>[o.t,o.n,o.off,o.font,o.x||0])")
    print('%%'+J({'root':','.join(ROOT_N),'canvas':M}))
    print('报错',J(g.errors[:12]));await bye(g)
asyncio.run(main())
