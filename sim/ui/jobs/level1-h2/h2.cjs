'use strict';
// 无画面从新号玩起。node h.cjs '{"fac":"seal","cls":"mage","ti":0,"mode":2,"pol":"A","sec":1500,"wall":100,"out":"x.json","load":"x.json"}'
const fs=require('node:fs');
const A=JSON.parse(process.argv[2]);
const ROOT=process.env.KH_ROOT||fs.readFileSync('/tmp/khroot','utf8');const sandbox=require(ROOT+'/tests/world-sandbox.cjs');
if(A.load)A.prev=JSON.parse(fs.readFileSync(A.load,'utf8'));
A.__save=o=>{if(A.out)fs.writeFileSync(A.out,JSON.stringify(o))};
sandbox(async function(A){
 const flush=async(n=30)=>{for(let i=0;i<n;i++)await Promise.resolve()};
 boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;localStorage.setItem('kh_party05_tut_field','1');
 const S=A.prev||{},W0=performance.now();let tk=S.tk||0;const LOG=S.log||[],B0=1798500000000;let skew=S.skew||0;
 Date.now=()=>B0+Math.round(tk*1000/30)+skew;Math.random=MRND=mkRng((A.seed||5019)+tk%9973);
 const T=()=>Math.round(tk/3)/10,strip=h=>String(h||'').replace(/<br\s*\/?>/g,'\n').replace(/<[^>]+>/g,''),rec=(k,s,x)=>LOG.push(x?[T(),k,s,x]:[T(),k,s]);
 {const f=toast;toast=function(s){rec('toast',String(s));return f.apply(this,arguments)}}
 {const f=banner;banner=function(s){rec('banner',String(s));return f.apply(this,arguments)}}
 {const f=feed;feed=function(s){rec('feed',String(s));return f.apply(this,arguments)}}
 const XPS=S.xps||{kill:0,other:0};{const k0=gainKillXp;let ink=0;gainKillXp=function(ch,v){ink++;try{const r=k0.apply(this,arguments);if(ch===CH)XPS.kill+=r.v||0;return r}finally{ink--}};const f=gainXp;gainXp=function(ch,v){const r=f.apply(this,arguments);if(!ink&&ch===CH)XPS.other+=r.v||0;return r}}
 let killer='';{const f=kill;kill=function(g,u,src){if(u===g.player)killer=(src?.name||'?')+'/'+(src?.lv||'')+(src?.pineActor?.rival?'/敌对':'')+(src?.elite?'/精英':'')+' 我'+u.hpMax;return f.apply(this,arguments)}}
 let POP=null;const pop0=popup;popup=function(title,html,btns,cls){rec('popup',String(title),{body:strip(html),btns:btns.map(b=>b.t)});POP={title,body:strip(html),btns};return pop0.apply(this,arguments)};
 const mk=()=>{const o=A.make||{},ch=newChar(A.fac,khBodyRace(A.fac),A.cls,'阿试');ch.sex=A.sex||'male';
  if(o.lv){ch.lv=o.lv;for(const j of botTrees(A.cls,A.ti))for(const t of TREE[A.cls][j].t)for(let n=0;n<t.max;n++)if(!talAdd(ch,t.id))break;if(ch.lv>=6)khMainSet(ch,A.ti);lvLearn(ch);while(ch.bar.length<SK_SLOTS)ch.bar.push('');if(ch.lv>=6)khMainBarRefresh(ch);ch.eq={...khBotStarter({c:A.cls,n:'阿试',r:'human'},o.lv).eq};ch.pot=12;ch.gold=500}
  if(o.i!=null){ch.southV1={story:{i:o.i,part:0,book8:{main:0,side:0,wild:0,events:0,fieldKills:0},pineJournal:1,southernLeads:1},mode:2,seconds:0,visits:{waste:true},pins:{},notes:[],mapVersion:7};const F={0:[1],2:[2],5:[3],8:[5],10:[4],11:[6],12:[7,8,9],14:[10],15:[11]};for(const [i,L] of Object.entries(F))if(o.i>+i)for(const k of L)ch.qd['q'+k]=1}
  if(o.ql)ch.qlV1=o.ql;return ch};
 if(S.save){const x=JSON.parse(S.save);SAVE.chars.length=0;for(const c of x.chars)SAVE.chars.push(c);SAVE.cur=0;CH=SAVE.chars[0]}else assert(addChar(mk()));
 const ch=CH;let bub=null,hn=S.hn||'',keys=S.keys||[],tried=S.tried||{},later=S.later||{},died=S.died||{},stuckN=S.stuckN||0,bad=S.bad||[];
 const enter=async()=>{if(A.scene)await eval(A.scene);else if(S.where?.ql){await QL.enter();await flush()}else if(S.where?.zone)South.enter(S.where.zone,S.where);else if(ch.southV1)Journey.south();else Journey.south();await flush();POP=null;if(SCREEN==='pop')uiShow('')};
 await enter();
 const improve=()=>{if(A.noimp)return;let n=0;for(const j of botTrees(ch.cls,A.ti))for(const t of TREE[ch.cls][j].t)for(let i=0;i<t.max;i++){if(!talAdd(ch,t.id))break;n++}
  if(ch.lv>=6&&!khSpec(ch))khMainSet(ch,A.ti);n+=equipBest(ch);if(ch.bag.length>30)sellJunk(ch);if(n){eachSkillBar(ch,lvLearn);if(G?.pine)G.pine.fight.stats();else if(G)syncHero()}};
 const key=()=>{const d=G?.pine;if(d){const s=d.state.story,q=d.story.info();return [d.zone,s.i,s.part||0,s.track||'',q.id,q.title,q.label].join('|')}if(G?.ql){const s=QL.state,t=QStory.target();return ['ql',G.ql.sub?1:0,s.main,s.part,s.track,t?t.name+'/'+t.label:''].join('|')}return G?.kind||'无'};
 const want=()=>{const d=G?.pine;if(d){const q=d.story.info(),C=d.controls();if(d.zone==='hollow')return q.action&&C.find(a=>a.id===q.action);const id=q.gate8?'gate8':['east','west'].includes(q.id)?'main':q.done&&q.id==='main'?'toMarsh':q.id;let a=C.find(a=>a.id===id);if(!a&&d.zone==='waste'&&['fishLamp','starShell'].includes(q.id)&&!Hollow.proof(d,q.id))a=C.find(a=>a.id==='descend');return a}
  if(G?.ql){const t=QStory.target();return t&&HUD.ctxOn&&HUD.ctxOn.s===t.label?{id:'ql',label:t.label,act:HUD.ctxOn.fn}:null}};
 const bat=()=>G?.pine?!!G.pine.fight.info().battle:G?.ql?QL.locked():false,trip=()=>G?.pine?!!G.pine.trip:!!G?.ql?.road;
 let push=0,fk={};
 const fight=()=>{const P=G.player;if(!P.alive)return;
  if(P.hp<P.hpMax*(A.mode===2?.32:.4)&&P.pot>0&&!(P.potCd>0))G.input.pot=1;
  if(A.mode===2){if(khMode(G)!==2)khSetMode(2);return}
  const near=G.units.filter(u=>u.team===1&&u.alive&&!u.reset&&(u.combat&&(!u.pineActor||G.pine?.fight.involved(u))||u.pineActor?.story||u.qt)&&dist(u,P)<460);
  if(near.length&&!trip()){let cur=near.find(u=>u.id===P.target);if(!cur){near.sort((a,b)=>dist(a,P)-dist(b,P));G.input.target=near[0].id;fk.sel=(fk.sel||0)+1}
   else{const R=CLS[P.cls].auto?.melee?P.r+MELEE_R-8:CLS[P.cls].rng-30,D=dist(cur,P);if(D-cur.r>R&&!P.cast){G.input.mx=(cur.x-P.x)/D;G.input.my=(cur.y-P.y)/D;push=1}else if(push){G.input.mx=G.input.my=0;push=0}
    if(A.mode===0||A.skill)for(let i=0;i<SK_SLOTS;i++){const id=G.bar[i];if(id&&P.sk[i]&&SK[id].tg==='enemy'&&!(P.cds[id]>0)&&!P.cast&&!(P.gcd>0)&&P.res>=khSkillCost(G,P,id)){G.input.press.push(i);break}}}}
  else if(push){G.input.mx=G.input.my=0;push=0}};
 const step1=()=>{const g=G;NOW+=TICK;tk++;tickG(g);
  for(const e of g.ev){if(e.k==='die'&&e.u===g.player.id)rec('死了',key(),{by:killer,p:g.pine?[Math.round(g.pine.p.x),Math.round(g.pine.p.y)]:[Math.round(g.player.x),Math.round(g.player.y)]});if(e.k==='kill'&&!e.sum)fk.kill=(fk.kill||0)+1}
  metaEvents();if(G)drainEvents(g);g.ev.length=0;if(!(g.tick%6)&&G&&SCREEN==='play')slowTick();if(G?.pine?.pendingExit&&live())PineField.finishRoute(G.pine);
  if(FX.toast&&(FX.toast.t+=TICK)>FX.toast.life)FX.toast=null;if(FX.banner&&(FX.banner.t+=TICK)>FX.banner.life)FX.banner=null;
  const d=G?.pine;if(d?.bubble&&d.bubble!==bub){bub=d.bubble;rec('bubble',d.bubble.body)}};
 const pick=(title,btns,body)=>{const m=String(body).match(/灯纹\s*([麦舟日月 ›]+)\s*已对\s*(\d+)/);const opts=btns.filter(b=>b!=='稍后');const k=title+'/'+btns.join();
  if(m){const w=m[1].replace(/[^麦舟日月]/g,'')[+m[2]];if(A.pol==='B'&&!later[k]){later[k]=1;return [...'麦舟日月'].find(x=>x!==w)}return w}
  if(!opts.length)return btns[0];const n=tried[k]||0;tried[k]=n+1;if(A.pol==='B'&&btns.includes('稍后')&&btns.length>1&&!later[k]&&Object.keys(later).length<5){later[k]=1;tried[k]=n;return '稍后'}
  const o=A.pol==='B'?opts.slice().reverse():opts;return o[n%o.length]};
 const snap=()=>[ch.lv,ch.xp,ch.gold,ch.pot,ch.bag.length,(ch.khStash||[]).length];
 const skip=S.skip||{},didSide=S.didSide||[];let sideId=S.sideId||'',sideAt=S.sideAt||tk;
 const sideNext=async()=>{if(!A.side||!G||SCREEN!=='play')return false;const d=G.pine;
  if(d){const st=d.state.story;if(d.zone==='hollow'&&!st.track)return false;
   if(st.track){if(st.track===sideId&&tk-sideAt>30*(A.sideMax||420)){const q=d.story.info();skip[sideId]=1;bad.push(['支线超时',sideId,q.title,q.desc,d.zone,Math.round(d.p.x),Math.round(d.p.y),T()]);rec('支线超时',sideId);d.story.track('main');sideId=''}return false}
   if(sideId&&!skip[sideId]){const e=d.story.log().find(a=>a.id===sideId);if(e?.done){didSide.push([sideId,Math.round((tk-sideAt)/30)]);rec('支线完',e.title);sideId=''}}
   if(d.fight.info().battle||!(A.side===2&&st.i>=7||d.story.info().practice))return false;
   const L=d.story.log().filter(a=>a.type==='side'&&!a.done&&!skip[a.id]&&!['raid','contest','sentinel','northRun'].includes(a.id));
   for(const a of L){if(d.story.track(a.id)===true){sideId=a.id;sideAt=tk;rec('接支线',a.title,{id:a.id,d:a.desc,z:a.zone});return true}skip[a.id]=1}return false}
  if(G.ql){const st=QL.state;if(st.track){if(st.track===sideId&&tk-sideAt>30*(A.sideMax||420)){const q=QStory.target();skip[sideId]=1;bad.push(['见闻超时',sideId,q?.name,q?.label,G.ql.sub?'水下'+G.ql.room:G.ql.id,Math.round(G.player.x),Math.round(G.player.y),T()]);rec('支线超时',sideId);QStory.track('');sideId=''}return false}
   if(sideId&&!skip[sideId]&&st.extras[sideId]){didSide.push([sideId,Math.round((tk-sideAt)/30)]);rec('支线完',sideId);sideId=''}
   if(QL.locked()||!QStory.target()?.level)return false;const c=Math.max(0,Math.min(4,Math.floor((st.main-1)/4)));
   const L=QStory.more().filter(a=>!a.done&&!skip[a.key]&&a.chapter<=c).sort((a,b)=>b.chapter-a.chapter||(a.kind==='精英')-(b.kind==='精英'));
   const a=L[0];if(!a)return false;sideId=a.key;sideAt=tk;rec('接支线',a.n,{id:a.key,d:a.desc});QStory.track(a.key);await flush();if(SCREEN==='play'&&!QL.state.track&&!QL.state.extras[a.key]){skip[a.key]=1;return false}return true}
  return false};
 let last='',changed=tk,prog=tk,lastAct=-99,still=0,px=0,py=0,lk=ch.kills,result='时间到',b0=snap();
 const until=A.until?eval('(()=>'+A.until+')'):()=>G?.pine&&ch.southV1.story.i>=21&&ch.lv>=10;
 const end=tk+(A.sec||6000)*30;
 while(tk<end){
  if(performance.now()-W0>(A.wall||100)*1000){result='续';break}
  if(until()){result='完成';break}
  if(KH_FAULT.open||khFaults().length){bad.push(['报错',khFaults().slice(0,2)]);result='报错';break}
  if(SCREEN==='pop'&&POP){const p=POP;POP=null;const names=p.btns.map(b=>b.t),b=pick(p.title,names,p.body);rec('选',b,{title:p.title});const x=snap();const f=p.btns.find(q=>q.t===b)||p.btns[0];f.fn();if(A.dbl){const y=snap();try{f.fn()}catch(e){bad.push(['连点报错',p.title,String(e)])}const z=snap();if(JSON.stringify(y)!==JSON.stringify(z))bad.push(['连点重复给',p.title,b,x,y,z])}await flush();continue}
  if(SCREEN==='ql'){const h=$('#s-ql').innerHTML;const title=strip((h.match(/<h2>([\s\S]*?)<\/h2>/)||[])[1]),body=strip((h.match(/<p>([\s\S]*?)<\/p>/)||[])[1]),btns=[...h.matchAll(/data-choice="(\d+)">([\s\S]*?)<\/button>/g)].map(m=>strip(m[2]));
   if(!btns.length){rec('页','行记');QL.close();continue}
   rec('ql',title,{body,btns});let i;if(title==='两长一短'){const n=(body.match(/长光|短光|长|短/g)||[]);const L=LOG.filter(r=>r[1]==='发灯').length;const seq=A.pol==='B'&&!later.lamp?[1,1,1]:[0,0,1];const c=body.startsWith('已发出')?body.split('·').length:0;i=seq[c];if(c===2)later.lamp=1}else if(A.camp&&/历练|继续前行/.test(title))i=A.camp-1;else i=btns.indexOf(pick(title,btns,body));
   rec('选',btns[i],{title});$('#s-ql').onclick({target:{closest:()=>({dataset:{choice:String(i)}})}});await flush();for(let k=0;k<20&&ChapterArt.loading;k++)await flush();continue}
  if(SCREEN!=='play'){rec('页面',SCREEN);bad.push(['停在页面',SCREEN,T()]);if(SCREEN==='menu')closeMenu();else if(SCREEN==='world')WorldAtlas.close();else if(SCREEN==='region')RegionAtlas.close();else if(!G){Journey.arrive();await flush()}else uiShow('');continue}
  if(tk%30<3&&await sideNext()){changed=prog=tk;continue}
  const k=key();
  if(k!==last){const d=G.pine,q=d?d.story.info():QStory.target();const g1=snap();if(last){const r=[];b0.forEach((v,i)=>{if(g1[i]!==v)r.push(['级','经验','金币','药水','背包','待领'][i]+(g1[i]>v?'+':'')+(g1[i]-v))});if(r.length)rec('得',r.join(' '))}b0=g1;last=k;changed=tk;still=0;
   keys.push(k);const a=d&&q.at?dFocus(q.zone,q.at):null;if(/历练至|级继续/.test((d?q.title:q?.label)||'')){const x=charStats(ch);rec('门口',(d?q.title:q.label),{il:x.il,hp:x.hpMax,lv:ch.lv,pot:ch.pot,gold:ch.gold,left:xpNeed(ch.lv)-ch.xp})}rec('任务',d?q.title:q?.name||'完',{d:d?q.desc:q?.label+(q?.where?' @'+q.where:''),z:d?d.zone:G.ql?.sub?'水下'+G.ql.room:G.ql?.id,i:d?d.state.story.i:QL.state.main,p:(d?d.state.story.part:QL.state.part)||0,lv:ch.lv,tr:d?d.state.story.track||'':QL.state.track,gap:a&&q.zone===d.zone?Math.round(dDist(d.p,a)):null,track:HUD.track.map(t=>t.txt)});
   if(trip()&&!A.keep){d?d.stop():QL.cancel()}
   if(A.rl&&!bat()&&keys.length%(A.rl)===0&&SCREEN==='play'){
    const sn=()=>JSON.stringify([snap(),ch.southV1?.story?.i,ch.southV1?.story?.steps,ch.southV1?.story?.basin8,ch.southV1?.story?.gate8,ch.qlV1&&[ch.qlV1.main,ch.qlV1.part,ch.qlV1.wild,ch.qlV1.extras]]),x=sn();saveGame();const back={...ch.khWayBack};toTitle();await flush();SEL=0;pickChar(0);khReturnFromRest();await flush();
    if(SCREEN==='pop')bad.push(['重进弹窗',POP?.title]),POP=null,uiShow('');const w=Journey.canWarp('resume');const r=await Journey.warp('resume');await flush();const y=sn(),k2=key();if(x!==y||k2!==k)bad.push(['重进后不一样',k,k2,w,x===y?'':x+' → '+y]);fk.rl=(fk.rl||0)+1;changed=prog=tk;last=k2;continue}
  }
  const d=G.pine,h=d?d.story.info().hint||'':'';if(h&&h!==hn){hn=h;rec('hint',h)}
  if(tk%15===0||tk-lastAct>=30){
   if(!bat()&&tk%90<15&&G.player.alive)improve();
   const a=G.player.alive&&!bat()|(d&&d.story.info().label?1:0)?want():null;
   const lvT=!d&&QStory.target()?.level;
   if(a&&tk-lastAct>=30&&G.player.alive&&!(lvT&&tk-(fk.campAt||-9999)<30*90)){if(lvT)fk.campAt=tk;lastAct=tk;rec('办',a.label);if(a.act)a.act();await flush();prog=tk;for(let k=0;k<20&&ChapterArt.loading;k++)await flush();continue}
   if(!trip()&&!bat()&&G.player.alive&&tk-lastAct>12){const q=d?d.story.info():QStory.target();if(d?q.at:q){const p0=d?d.p:G.player,m=Math.hypot(p0.x-px,p0.y-py);px=p0.x;py=p0.y;if(m<2&&!(!d&&q.level)){fk.tap=(fk.tap||0)+1;if(d){if(q.practice&&d.story.choose?.()){await flush();continue}d.track()}else{QL.track0=1;QStory.guide();await flush()}}}}
  }
  fight();
  if(A.die&&bat()&&!died[k]&&(G.pine?G.units.some(u=>u.pineActor?.story&&u.combat):QTide.active(G))&&tk-changed>60){died[k]=1;rec('故意死',k);kill(G,G.player,G.units.find(u=>u.team===1&&u.alive&&u.combat))}
  for(let j=0;j<3&&G&&SCREEN==='play'&&!PAUSED;j++)step1();
  if(PAUSED&&SCREEN==='play'){bad.push(['暂停没恢复',k,T()]);PAUSED=false}
  if(ch.kills!==lk){lk=ch.kills;prog=tk}
  if(tk%300<3)await flush(6);
  const q=G?.pine?G.pine.story.info():null;
  if(tk-Math.max(changed,prog)>30*120&&!(q&&q.practice)&&!(G?.ql&&QStory.target()?.level)){stuckN++;const p=G.pine?G.pine.p:G.player;bad.push(['卡住两分钟',k,T(),Math.round(p.x),Math.round(p.y),q?.at?dFocus(q.zone,q.at):QStory.target()?.pt&&[QStory.target().pt.x|0,QStory.target().pt.y|0],trip(),bat(),HUD.ctxOn?.s,G.player.target,khMode(G)]);rec('卡住',k);prog=tk;
   if(q?.at&&q.zone===G.pine.zone){const a=dFocus(q.zone,q.at),b=DT.snap(q.zone,a.x+8,a.y+7);G.player.x=G.player.px=b.x*G.pine.K;G.player.y=G.player.py=b.y*G.pine.KY;G.pine.stop()}else if(G.ql){const t=QStory.target();if(t){const b=QGeo.snap(t.pt.x+30,t.pt.y+20,G.ql.sub);G.player.x=G.player.px=b.x;G.player.y=G.player.py=b.y;QL.cancel()}}
   if(stuckN>(A.maxstuck||6)){result='卡死';break}}
 }
 saveGame();const d=G?.pine;A.__save({save:JSON.stringify(SAVE),tk,skew,log:LOG,hn,keys,tried,later,died,stuckN,bad,skip,didSide,sideId,sideAt,xps:XPS,where:G?.ql?{ql:1}:d?{zone:d.zone,x:d.p.x,y:d.p.y}:null,result});
 globalThis.console.log(JSON.stringify({result,t:T(),lv:ch.lv,i:ch.southV1?.story?.i,main:ch.qlV1?.main,kills:ch.kills,gold:ch.gold,stuckN,fk,xps:XPS,side:didSide.length,skip:Object.keys(skip),wall:Math.round((performance.now()-W0)/1000),bad:bad.slice(-6)}));
},A,ROOT+'/index.html').catch(e=>{console.error(String(e.stack).slice(0,1500));process.exitCode=1});
