// 新角色从出生走到 A.to 级。像玩家一样点：点任务寻路、点交互、点对话，打架开全自动。
const ZONEORDER=["wastes","marsh","youshan","zhuolu"];
// ARG={runs:[{fac,cls,ti,seed,side,to,maxh,equip,verbose}]}
//  side 0：只跟右上角任务走，要练级就去任务指的怪；1：任务提示练级或怪太强时去行记做支线；2：见到支线就先做
const A=JSON.parse(ARG);
const strip=h=>String(h).replace(/<[^>]*>/g,'').replace(/&[a-z]+;/g,' ').replace(/\s+/g,'');
const flush=async(n=40)=>{for(let i=0;i<n;i++)await Promise.resolve()};
async function life(o){
 clock.now=new Date('2026-12-28T09:00').getTime()+(o.seed||0)*977e3;reseed(9001+(o.seed||0)*7919);
 performance.now=()=>clock.now;
 disk.clear();disk.set('kh_party05_tut_field','1');
 SAVE.chars.length=0;SAVE.cur=-1;boot();SND_ON=false;FDT=TICK;G=null;CH=null;
 const R={...o,lvAt:{1:0},lvRead:{},xp:{},kills:{},deaths:[],stalls:[],talk:[],items:[],tap:{track:0,act:0,dialog:0,mode:0,pick:0,menu:0,joy:0},chars:{},clicks:{},wrong:0,qt:{},steps:[],err:[],tripBattle:0,gold:{},rest:0,mount:0,now:[0,0,0],stageT:{},grey:{}};
 let T=0,read=0,lastLv=1,seg='south';
 const segOf=()=>G?.pine?'south':G?.ql?'qing':'old';
 // 经验来源
 const srcOf=()=>{const s=new Error().stack;return /onKill/.test(s)?'打怪':/clearEvent/.test(s)?'野外事件':/qTurnIn/.test(s)?'老任务':/idleCalc/.test(s)?'离线':/khBossXp/.test(s)?'副本':/\bgrant\b/.test(s)?(/\bextra\b/.test(s)?'支线':'主线'):/\bsubmit\b/.test(s)?'支线':/\bpass\b/.test(s)?'主线':'其他'};
 const g0=gainXp;if(!life.g0)life.g0=g0;
 gainXp=(ch,v)=>{const l=ch.lv,r=life.g0(ch,v);if(ch===CH){const k=srcOf(),b=R.xp[l]||={};b[k]=(b[k]||0)+r.v;
   for(let q=l+1;q<=ch.lv;q++){R.lvAt[q]=Math.round(T);R.lvRead[q]=Math.round(read);R.gold[q]=ch.gold;(R.act||={})[q]=[...R.now];(R.il||={})[q]=charStats(ch).il;R.steps.push([q,G?.pine?'南'+G.pine.state.story.i:G?.ql?'青'+QL.state.main:'老',Math.round(T/60)])}}return r};
 if(!life.a0)life.a0=addItem2;addItem2=(ch,id,x)=>{const r=life.a0(ch,id,x);if(ch===CH)R.items.push([ch.lv,id,ITEM[id]?.q,ITEM[id]?.slot,r,segOf()]);return r};
 // 建角色，走建角页
 NEW.fac=o.fac;NEW.race=FAC[o.fac].races[(o.seed||0)%FAC[o.fac].races.length];NEW.cls=o.cls;$('#cname').value='新人';
 $('#cok').onclick();await flush();
 if(!CH)throw Error('没建成角色');
 const OLD=typeof South==='undefined';R.old=OLD;if(OLD){for(let i=0;i<9&&SCREEN==='pop';i++)popStep();enterField(null,zoneFor(CH));if(PAUSED){PAUSED=false;uiShow('')}}
if(o.start){let x=0;for(let i=1;i<o.start;i++)x+=xpNeed(i);life.g0(CH,x);CH.gold=1300;CH.pot=8;for(const s of SLOTS){const id=greenFor(CH.cls,s,tierOf(["shoulder","neck","back","ring","ring2","wrist","trinket2"].includes(s)?15:18));if(ITEM[id]&&mayEquip(CH,ITEM[id]))CH.eq[s]=id}for(const q of QUEST)if(ZONEORDER.indexOf(qZone(q))<ZONEORDER.indexOf(zoneFor(CH)))CH.qd[q.id]=1;CH.q={};saveGame();enterField(null,zoneFor(CH));for(let i=0;i<9&&SCREEN==="pop";i++)popStep();if(PAUSED){PAUSED=false;uiShow("")}T=0;read=0;R.startAt=G.zone.id}
 // 对话
 const tried={};let lastTalk='';
 function talkRecord(title,body,labels){const s=segOf(),n=strip(title).length+strip(body).length+labels.join('').length;R.chars[s]=(R.chars[s]||0)+n;R.clicks[s]=(R.clicks[s]||0)+1;read+=n/6+1;R.tap.dialog++;
   if(o.talk)R.talk.push([CH.lv,s,title,strip(body).slice(0,60),labels])}
 function choose(title,body,labels){
   const b=strip(body);let m=b.match(/灯纹(.*?)已对(\d+)\/(\d+)/);
   if(m){const ord=m[1].split('›');const i=labels.indexOf(ord[+m[2]]);if(i>=0)return i}
   if(title==='两长一短'){const n=(b.match(/长光|长/g)||[]).length;if(b.startsWith('已发出')){const k=b.replace('已发出','').split('·').length;return k===2?1:0}return 0}
   const key=title+'|'+b;let k=tried[key]===undefined?0:tried[key]+1;if(tried[key]!==undefined)R.wrong++;
   if(k>=labels.length||labels[k]==='稍后')k=0;tried[key]=k;return k}
 function popStep(){
   const L=[...$('#pbtns').children],labels=L.map(b=>b.textContent),title=$('#ptitle').textContent,body=$('#pbody').innerHTML;
   if(!L.length){R.err.push('空弹窗 '+title);uiShow('');PAUSED=false;return}
   talkRecord(title,body,labels.filter(x=>x!=='稍后'));const i=choose(title,body,labels);lastTalk=title+'→'+labels[i];L[i].onclick()}
 async function qlStep(){
   const el=$('#s-ql'),h=el.innerHTML,bt=[...h.matchAll(/data-choice="(-?\d+)"[^>]*>([^<]*)</g)].filter(m=>+m[1]>=0);
   if(!bt.length){QL.close();return}
   const title=strip((h.match(/<h2>([\s\S]*?)<\/h2>/)||[])[1]||''),body=(h.match(/<p>([\s\S]*?)<\/p>/)||[])[1]||'',labels=bt.map(m=>m[2]);
   talkRecord(title,body,labels);const i=choose(title,body,labels);lastTalk=title+'→'+labels[i];
   el.onclick({target:{closest:()=>({dataset:{choice:String(i)}})}});await flush()}
 // 战斗记录
 const fightT=new Map();let hist=[];
 function scan(g){
   const P=g.player;
   if(g.tick%3===0)for(const e of g.units)if(e.team===1&&e.alive&&e.combat&&!fightT.has(e)&&(e.target===P.id||P.target===e.id))fightT.set(e,{t:T,hp:P.hp/P.hpMax});
   for(const e of g.ev){
     if(e.k==='respawn')R.back=1;
   }
   for(const [e,b] of fightT)if(!e.alive){const k=e.mob?((e.elite?'精英 ':e.lock!==undefined&&e.pineActor?.rare?'稀有 ':'')+(e.pineActor?.story||e.qt?'剧情':'野外')):'人';const row=R.kills[CH.lv]||={};const c=row[k]||=[0,0,0];
       if(e.hp<=0&&T-b.t<240){const dl=e.lv-CH.lv,gr=R.grey[CH.lv]||=[0,0,0];gr[dl<=-3?0:dl>=3?2:1]++;if(!e.elite&&Math.abs(dl)<=1&&!e.sumBy){const s=(R.same||={})[CH.lv]||=[0,0,0];s[0]++;s[1]+=T-b.t;s[2]+=b.hp-G.player.hp/G.player.hpMax}c[0]++;c[1]+=T-b.t;c[2]=Math.max(c[2],T-b.t);if(e.elite||T-b.t>40)(R.big||=[]).push([CH.lv,e.name||e.def?.n||e.mob,e.lv,Math.round(T-b.t)])}fightT.delete(e)}
     else if(!e.combat)fightT.delete(e);
   if(g.tick%15===0){const near=g.units.filter(e=>e.team===1&&e.alive&&e.combat).map(e=>(e.name||e.def?.n||e.mob)+e.lv);if(near.length)hist=[Math.round(T),near.slice(0,5).join('、')]}
 }
 let dead=false;
 function where(){if(G?.pine)return G.pine.zone+' '+Math.round(G.pine.p.x)+','+Math.round(G.pine.p.y);if(G?.ql)return (G.ql.sub?'水下'+G.ql.room+' ':'')+G.ql.id+' '+Math.round(G.player.x)+','+Math.round(G.player.y);return (G?.zone?.id||'')+' '+Math.round(G?.player?.x)+','+Math.round(G?.player?.y)}
 function taskName(){try{if(G?.pine){const q=G.pine.story.info();return 's'+G.pine.state.story.i+' '+q.title+' / '+q.desc}if(G?.ql){const t=QStory.target();return 'q'+QL.state.main+'.'+QL.state.part+' '+(t?t.name+' / '+t.label:'—')}return HUD.track.map(t=>t.txt).join('；')}catch(e){return '?'+e.message}}
 function frame(){
   if(G?.pine?.pendingExit&&live()&&PineField.finishRoute(G.pine))return;
   NOW+=TICK;T+=TICK;clock.now+=TICK*1000;
   const g=G;tickG(g);scan(g);metaEvents();if(G!==g)return;if(G)G.ev.length=0;
   {const u=G.player,f=G.pine?G.pine.fight.info().battle:G.ql?QL.locked():(G.tick%3?R.lastF:R.lastF=G.units.some(e=>e.team===1&&e.combat&&e.alive&&!e.reset));R.now[f?0:(u.moving||u.mx||u.my)?1:2]+=TICK;}
   if(G.tick%6===0)slowTick();
   if(G.pine){const k=G.pine.state.story.i;if(R.stageT[k]===undefined)R.stageT[k]=Math.round(T)}else if(G.ql){const k='q'+QL.state.main;if(R.stageT[k]===undefined)R.stageT[k]=Math.round(T)}
   if(G.tick%600===0)saveGame();
   const al=G.player.alive;if(!al&&!dead){dead=true;R.deaths.push([CH.lv,Math.round(T),where(),taskName().slice(0,50),hist[1]||''])}if(al)dead=false;
 }
 // 换装和加点，和玩家打开背包点绿箭头一样
 let careT=0;
 function care(){
   careT=T+20;let used=0;
   for(const j of botTrees(o.cls,o.ti))for(const t of TREE[o.cls][j].t)for(let n=0;n<t.max;n++){if(!talAdd(CH,t.id))break;used=1}
   if(used&&o.main!==0){try{khMainSet(CH,o.ti)}catch(e){}}
   if(o.equip!==0)for(let i=CH.bag.length-1;i>=0;i--){const id=CH.bag[i];if(ITEM[id]&&khSingleUp(CH,id)&&equip(CH,i)){used=1;(R.wear||=[]).push([CH.lv,id])}}
   if(used){R.tap.menu++;read+=6;if(G?.pine)G.pine.fight.stats();else syncHero()}
   if(!R.ride&&CH.lv>=10){try{const l=Object.keys(KH_MOUNTS).filter(m=>khMountOwned(CH,m));R.ride=[l,CH.khMount||CH.mount||null]}catch(e){R.ride=[e.message]}}
 }
 const P=()=>G.player;let rest=false,restAt=0;
 function needRest(){const u=P();if(rest){if(u.hp>=u.hpMax*.85||T-restAt>45){R.rest+=T-restAt;rest=false;return false}return true}if(u.hp<u.hpMax*.5){rest=true;restAt=T;return true}return false}
 let valve=0,idleT=0,lastAct=0;
 const skipSide=new Set(['sentinel','raid','contest','other']);
 function pickSide(d,all){
   const S=d.state.story;const L=d.story.log().filter(q=>q.type==='side'&&!q.done&&q.at&&!skipSide.has(q.id)&&!(S._skip||{})[q.id]&&(all||true));
   const D=q=>q.zone===d.zone?dDist(d.p,dFocus(d.zone,q.at)):9999+Math.abs(DORDER.indexOf(q.zone)-DORDER.indexOf(d.zone))*2000;
   L.sort((a,b)=>D(a)-D(b));
   if(L.length)return L[0];return null}
 let sideT=0,sideId='',pickT=0;
 function southStep(){
   const g=G,d=g.pine,S=d.state.story,f=d.fight.info();
   if(f.dead)return;
   if(khMode(g)!==2){khSetMode(2);R.tap.mode++;return}
   if(f.battle){
     if(d.trip){d.stop();R.tripBattle++}
     const a=d.controls().find(a=>a.id==='wind:valve');
     if(a){if(!valve)valve=T+1.2;else if(T>=valve){a.act();R.tap.act++;valve=0}}else valve=0;
     return}
   if(T>=careT)care();
   if(needRest()){if(d.trip)d.stop();return}
   if(S.i>=21&&CH.lv>=10&&!(o.side===2&&pickSide(d))){            // 去青岚泽：先走路过北桥
     const c=d.controls().find(a=>a.id==='toMarsh');if(c&&dDist(d.p,DT.maps.waste.points.toMarsh)<22){c.act();R.tap.act++;return 'cross'}
     if(!d.trip){d.walk('waste','toMarsh');R.tap.track++}return}
   // 选支线
   if(S.track&&S.track!=='main'){if(sideId!==S.track){sideId=S.track;sideT=T}else if(T-sideT>900){(S._skip||={})[S.track]=1;R.stalls.push(['支线超过15分钟放弃',S.track,where(),taskName(),CH.lv]);d.story.track('main')}}
   else{
     const q=d.story.info(),h=q.hint||'';const want=o.side===2||o.side===1&&(q.practice||/敌人较强|8 级可组队/.test(h));
     if(want&&(q.practice||o.side!==2||d.zone!=='bell')){const n=pickSide(d);if(n&&d.story.track(n.id)){R.tap.menu+=3;read+=3+n.title.length/6+n.desc.length/6;d.track();return}
       const r=d.story.rumors?.()||[];if(r.length&&q.practice){const n=r.sort((a,b)=>dDist(d.p,a.at)-dDist(d.p,b.at))[0];if(!d.trip){d.walk(d.zone,n.at);R.tap.menu+=3;read+=4}return}}
   }
   const cs=d.controls(),q=d.story.info();
   const a=cs.find(x=>x.id==='gate8'||x.id===q.id||q.type==='main'&&x.id==='main');
   if(a){if(d.trip)d.stop();a.act();R.tap.act++;return}
   if(d.trip)return;
   const goal=dGoal(d,q.zone,q.at);if(!goal)return;
   const dd=dDist(d.p,goal),SM=g.units.filter(e=>e.team===1&&e.alive&&e.pineActor?.story&&!e.pineActor.sealed&&dDist(e.pineActor,d.p)<90);
   const key=S.i+'|'+q.title+'|'+q.desc;if(old.k!==key){old.k=key;old.t=T;old.n=0}
   if(SM.length&&q.trial!==undefined||SM.length){ // 任务怪就在旁边：先看自动会不会自己上
     if(!pickT)pickT=T+4;if(T<pickT)return;
     const e=SM.sort((a,b)=>dDist(a.pineActor,d.p)-dDist(b.pineActor,d.p))[0];
     if(!DT.clear(d.zone,e.pineActor,d.p)){R.hid=(R.hid||0)+1;(R.hidAt||=[]).push([S.i,q.title,e.name||e.def?.n,where(),Math.round(e.pineActor.x)+','+Math.round(e.pineActor.y)]);pickT=0;d.track();R.tap.track++;return}
     g.input.target=e.id;R.tap.pick++;pickT=T+5;(R.picks||=[]).push([S.i,q.title,e.name||e.mob,where()]);return}
   pickT=0;
   if(dd>4){
     if(q.practice&&dd<36){if(!old.p)old.p=T+8;if(T<old.p)return;old.p=0}
     if(T-lastAct<1)return;lastAct=T;d.track();R.tap.track++;
     if(!d.trip){R.noPath=(R.noPath||0)+1;if(R.noPath<12)R.err.push('点任务没有寻路 '+where()+' '+taskName())}}
 }
 let qFight='',qF0=0,sideQ='',sideQT=0;
 async function qingStep(){
   const g=G,st=QL.state,u=g.player;if(!u.alive)return;
   const k=QTide.active(g);
   if(k&&qFight!==k){qFight=k;qF0=T;const r=R.qt[k]||={n:0,win:0,t:0,lv:CH.lv};r.n++}
   if(!k&&qFight){const r=R.qt[qFight];r.t+=Math.round(T-qF0);qFight=''}
   if(QL.locked()){if(g.ql.road)QL.cancel();if(khMode(g)!==2){khSetMode(2);R.tap.mode++}return}
   if(T>=careT)care();
   if(needRest()){if(g.ql.road)QL.cancel();return}
   if(g.ql.road)return;
   if(CH.lv>=20&&!QStory.current())return 'north';if(o.to===20&&CH.lv>=20)return QStory.current()?undefined:'north';
   if(CH.lv>=o.to&&!QStory.current())return 'done';
   const all=()=>QStory.more().filter(q=>!q.done&&!(st._skip||{})[q.key]);
   if(st.track){if(sideQ!==st.track){sideQ=st.track;sideQT=T}else if(T-sideQT>900){(R.skipQ||=[]).push(st.track);(st._skip||={})[st.track]=1;R.stalls.push(['支线超过15分钟放弃',st.track,where(),taskName(),CH.lv]);st.track=''}}
   const cur=QStory.current(),stage=Math.min(4,Math.floor(st.main/4));
   if(!st.track&&(!cur||o.side===2&&!st.part)){
     let L=all().filter(q=>cur?q.chapter<=stage&&q.kind!=='精英'&&!(q.area==='sub'&&!st.depths[q.room]):true).filter(q=>q.kind!=='精英'||CH.lv>=16);
     const p=g.player;L.sort((a,b)=>(a.kind==='精英')-(b.kind==='精英')||Math.hypot(a.pt.x-p.x,a.pt.y-p.y)-Math.hypot(b.pt.x-p.x,b.pt.y-p.y));
     if(L.length){R.tap.menu+=3;read+=3+(L[0].n.length+L[0].desc.length)/6;QStory.track(L[0].key);await flush();return}
     if(!cur){ // 支线做完等级还不够：只能刷怪
       if(!R.grind)R.grind={lv:CH.lv,t:Math.round(T)};if(g.ql.sub){QStory.rise();await flush();return}
       if(khMode(g)!==2){khSetMode(2);R.tap.mode++}return}
   }
   if(T-lastAct<1)return;lastAct=T;R.tap.track++;
   const d0=g;QL.guide();await flush();
 }
 // 老野外：走路用摇杆，任务找人、打怪开自动
 const old={skip:new Set(),aim:null,lastQ:'',lastN:0,since:0};
 function walkTo(x,y,stop){const g=G,u=g.player,d=Math.hypot(x-u.x,y-u.y);if(d<=stop){g.input.mx=g.input.my=0;return true}if(g.auto){khSetMode(1)}g.input.mx=(x-u.x)/d;g.input.my=(y-u.y)/d;return false}
 function oldStep(){
   const g=G,u=g.player;if(!u.alive){g.input.mx=g.input.my=0;return}
   const fight=g.units.some(e=>e.team===1&&e.alive&&e.combat&&!e.reset);
   if(fight){g.input.mx=g.input.my=0;if(!g.auto){khSetMode(2);R.tap.mode++}return}
   if(T>=careT)care();
   if(needRest())return;
   const zid=ZONE.id,best=zoneFor(CH);
   if(zid!==best){if(old.z!==best){old.z=best;R.steps.push([CH.lv,'换图 '+best,Math.round(T/60)])}if(typeof Journey==='undefined'){if(!u.combat)enterField(null,best)}else Journey.warp(best);return}
   const here=QUEST.filter(q=>qZone(q)===zid&&!old.skip.has(q.id));
   const rd=here.filter(q=>['ready','avail'].includes(qState(CH,q)));
   const on=here.filter(q=>qState(CH,q)==='on');
   // 有能交能接的且手上没有正在做的，或者都做完了：回营地
   if(rd.length&&!on.length||rd.length>=3||old.camp){old.camp=rd.length>0;if(!rd.length)return;
     const q=rd[0],n=g.npcs.find(n=>n.id===q.npc);if(!n){old.skip.add(q.id);R.err.push('没有交任务的人 '+q.id);return}
     if(walkTo(n.x,n.y,60)){for(const z of rd.filter(z=>z.npc===q.npc)){const st=qState(CH,z);if(st==='avail'){qAccept(CH,z.id);read+=4;R.tap.act+=2}if(qState(CH,z)==='ready'){const r=qTurnIn(CH,z.id);if(r){R.tap.act++;read+=3;afterTurnIn(z,r)}}}hudMeta()}
     return}
   const q=on.filter(q=>q.obj.k!=='boss')[0];
   if(!q){if(on.length)on.forEach(q=>old.skip.add(q.id));
     // 没任务：开自动刷怪
     const as=ZONE.areas.slice().sort((a,b)=>Math.abs(a.lv[0]+a.lv[1]-2*CH.lv)-Math.abs(b.lv[0]+b.lv[1]-2*CH.lv))[0];R.oldGrind=(R.oldGrind||0)+.2;
     if(Math.hypot(as.x-u.x,as.y-u.y)>500){walkTo(as.x,as.y,60);return}g.input.mx=g.input.my=0;if(!g.auto){khSetMode(2);autoAnchor();R.tap.mode++}return}
   const n=CH.q[q.id].n;if(old.lastQ!==q.id||old.lastN!==n){old.lastQ=q.id;old.lastN=n;old.since=T}
   if(T-old.since>600){old.skip.add(q.id);R.stalls.push(['老任务10分钟没进展',q.id,q.n,where(),CH.lv]);return}
   if(q.obj.k==='relic'){const r=(g.relics||[]).filter(r=>!r.got).sort((a,b)=>Math.hypot(a.x-u.x,a.y-u.y)-Math.hypot(b.x-u.x,b.y-u.y))[0];if(r)walkTo(r.x,r.y,20);return}
   const w=qWhere(CH,q);
   if(q.obj.k==='reach'){walkTo(w[0],w[1],30);return}
   if(q.obj.k==='elite'){const e=g.units.find(e=>e.mob===q.obj.mob&&e.alive);const p=e?[e.x,e.y]:w;if(walkTo(p[0],p[1],e?170:90)&&e){g.input.target=e.id;if(!g.auto)khSetMode(2);u.pick=e.id;R.tap.pick++}return}
   if(Math.hypot(w[0]-u.x,w[1]-u.y)>600&&!g.auto||Math.hypot(w[0]-u.x,w[1]-u.y)>1300){walkTo(w[0],w[1],200);return}
   g.input.mx=g.input.my=0;if(!g.auto){khSetMode(2);autoAnchor();R.tap.mode++}
 }
 // 主循环
 const maxT=(o.maxh||12)*3600;let sig='',sigT=0,pos=null,posT=0,stallN=0,tick=0,crossed=0;const real0=realNow();
 let steps=0,dayAt=0,dayN=1;
 while(T<maxT&&(CH.lv<o.to||o.to===20&&G?.ql&&QStory.current())){
   if(realNow()-real0>(o.realSec||900)*1000){R.err.push('真实时间用完');break}
   steps++;if(steps>4e7)break;
   if(SCREEN==='pop'){popStep();await flush(6);continue}
   if(SCREEN==='ql'){await qlStep();continue}
   if(SCREEN!=='play'){(R.odd||={})[SCREEN]=(R.odd[SCREEN]||0)+1;if(R.odd[SCREEN]>50){R.err.push('卡在页面 '+SCREEN);break}if(SCREEN==='npc')closeNpc();else if(SCREEN==='menu')closeMenu();else if(SCREEN==='world')WorldAtlas.close();else if(SCREEN==='region')RegionAtlas.close();else {uiShow('');PAUSED=false}continue}
   if(PAUSED){R.err.push('暂停未恢复 '+lastTalk);PAUSED=false}
   if(!G){R.err.push('没有场景');break}
   if(o.day&&T+read-dayAt>o.day*60&&!(G.pine?G.pine.fight.info().battle||G.pine.fight.info().dead:G.ql?QL.locked()||!G.player.alive:G.player.combat||!G.player.alive)&&G.calm>4){
     const l0=CH.lv,at=[where(),taskName()];saveGame();toTitle();clock.now+=(o.off||12)*3600e3;loadGame();pickChar(SAVE.cur);enterCity();await flush(60);
     let n=0;while(SCREEN==='pop'&&n++<9){(R.pops||={})[$('#ptitle').textContent]=1;const L=[...$('#pbtns').children];(L.find(b=>b.className==='big')||L[0]).onclick();await flush(20)}
     dayN++;(R.days||=[]).push({day:dayN,from:l0,to:CH.lv,main:[CH.southV1?.story?.i,CH.qlV1?.main],back:typeof Journey==='undefined'?'':Journey.previous(),play:Math.round((T+read)/60)});dayAt=T+read;
     if(typeof Journey!=='undefined'){const why=Journey.canWarp('resume');if(!why){await Journey.warp('resume');await flush(60)}else R.err.push('回不去 '+why)}else enterField(null,zoneFor(CH));
     if(PAUSED){PAUSED=false;uiShow('')}sig='';continue}
   frame();tick++;
   if(KH_FAULT.open){R.err.push('运行异常 '+JSON.stringify(khFaults()[0]));break}
   if(tick%6||!G)continue;
   let r;
   try{r=G.pine?southStep():G.ql?await qingStep():oldStep()}catch(e){R.err.push(e.stack.split('\n').slice(0,4).join(' | '));if(R.err.length>30)break}
   if(r==='cross'){await flush(60);if(G?.ql&&!crossed){crossed=1;R.steps.push([CH.lv,'进青岚泽',Math.round(T/60)]);R.southT=Math.round(T);R.southRead=Math.round(read);R.sBook=JSON.parse(JSON.stringify(CH.southV1.story.book8))}}
   if(r==='done')break;
   if(r==='north'){R.qingT=Math.round(T);R.qingRead=Math.round(read);R.steps.push([CH.lv,'去幽都山',Math.round(T/60)]);await Journey.north();await flush(80);R.hand=[where(),SCREEN,taskName().slice(0,60),G?!!G.ridge:null];if(o.to<=20||G?.ridge)break}
   // 停滞：任务、经验、血量都没变，人也没挪窝
   if(tick%30===0&&G){
     const p=G.pine?G.pine.p:G.player,s=[CH.lv,CH.xp,G.pine?JSON.stringify([G.pine.state.story.i,G.pine.state.story.part,G.pine.state.story.basin8?.done,G.pine.state.story.basin8?.wins,G.pine.state.story.basin8?.dial,G.pine.state.story.gate8,G.pine.state.story.steps]):G.ql?QL.state.main+'.'+QL.state.part+JSON.stringify(QL.state.wild):JSON.stringify(CH.q)].join('|');
     if(s!==sig){sig=s;sigT=T;stallN=0}
     const moved=!pos||Math.hypot(p.x-pos.x,p.y-pos.y)>(G.pine?12:30);if(moved){pos={x:p.x,y:p.y};posT=T}
     if(T-posT>60&&T-sigT>60){R.stalls.push(['原地停60秒',where(),taskName(),'模式'+khMode(G),'血'+Math.round(G.player.hp/G.player.hpMax*100),'战斗'+(G.pine?G.pine.fight.info().battle:G.ql?QL.locked():G.player.combat),CH.lv,Math.round(T)]);posT=T;pos=null;
       // 自救：推几下摇杆
       R.tap.joy++;const a=MRND()*6.28;for(let i=0;i<45&&G&&SCREEN==='play';i++){G.input.mx=Math.cos(a);G.input.my=Math.sin(a);frame()}if(G){G.input.mx=G.input.my=0}}
     if(T-sigT>1200){R.stalls.push(['20分钟没有任何进展',where(),taskName(),CH.lv,Math.round(T)]);R.blocked=[where(),taskName(),CH.lv];break}
     if(R.stalls.length>60)break}
 }
 // 20 级交接：点任务栏 → 世界地图 → 幽都山
 if(o.to===20&&CH.lv>=20&&G?.ql&&typeof Ridge!=='undefined'){try{for(let i=0;i<900&&(QL.locked()||!G.player.alive);i++)frame();
   QL.guide();await flush();const s1=SCREEN,why=Journey.canWarp('youshan');if(SCREEN==='world')WorldAtlas.close();else if(SCREEN==='ql')QL.close();
   await Journey.warp('youshan');await flush(120);for(let i=0;i<90&&SCREEN==='play';i++)frame();
   R.hand=[s1,why,SCREEN,!!G?.ridge,G?.zone?.id,HUD.track.map(t=>t.txt),QUEST.length]}catch(e){R.hand=['出错',String(e.stack).slice(0,300)]}}
 if(CH.lv>=o.to&&!R.qingT)R.endAt=[where(),taskName()];
 R.T=Math.round(T);R.read=Math.round(read);R.lv=CH.lv;R.xpNow=CH.xp;R.main=[CH.southV1?.story?.i,CH.southV1?.story?.part,typeof QL==='undefined'?0:QL.state?.main,typeof QL==='undefined'?0:QL.state?.part];
 R.sides=Object.keys(CH.southV1?.story?.steps||{}).length;R.extras=Object.keys(CH.qlV1?.extras||{}).length;R.eq=Object.fromEntries(Object.entries(CH.eq).map(([k,v])=>[k,v&&[v,ITEM[v]?.il,ITEM[v]?.q]]));R.goldEnd=CH.gold;R.pot=CH.pot;R.sec=Math.round((realNow()-real0)/1000);R.killsN=CH.kills;
 R.faults=khFaults().slice(0,5);R.now=R.now.map(Math.round);for(const k in R.act)R.act[k]=R.act[k].map(Math.round);R.goldS=undefined;R.at=where();R.task=taskName();
 if(o.dump){saveGame();fs.writeFileSync(o.dump,disk.get('kh_party05_save_v2'))}
 return R}
(async()=>{for(const o of A.runs){try{const R=await life({to:20,side:1,seed:1,...o});out('RES '+JSON.stringify(R))}catch(e){out('ERR '+JSON.stringify({o,e:String(e.stack).slice(0,900)}))}}})();
