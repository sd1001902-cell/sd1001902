// 三本通用整场跑（dg=youdu|tianqing|night）。ARG={cls,ti,gear:'T2|T3|H3|H3O',xp,skill,pace,heroic,order:'west|east',i,ride,tries,cap,tag,crew}
// 队伍穿和玩家同档的整套；队友水平默认照集合石招来的样子，xp 是对王庭首领的起始熟练度，之后按游戏规则涨。
const O=JSON.parse(ARG);
loadGame();
const DG=O.dg||'night',LAND=DG!=='night';const order0=raidBosses(DG);const PID=e=>e.pk?.life||e.pk?.forceId||'',PKD=e=>e.pk?.courtKind||e.pk?.forceKind,PEND=e=>e.pk?.forceEnd||(e.pk?.end?'nt_'+e.pk.end:'');
const H=!!O.heroic,PACE=O.pace||'standard',TRIES=O.tries||5,CAP=(O.cap||150)*60;
const rnd=(x,n=1)=>+(+x).toFixed(n);
// 旧版也换成当季武器，才好和新版比
function nw9(u,k,c){if(k[1]==='3'&&!/^set3/.test(u.eq.weapon)){const w='set3_'+c+'_weapon';u.eq.weapon=k[0]==='H'&&ITEM[w].from!=='nt_dragon'?khHeroItemId(w):w}return u}
function dress(c,sp){const k=O.gear;
  if(k==='H3O')return nw9(outfit('H3',c,sp),'H3',c);
  if(k==='T2O'||k==='T3O')return nw9(outfit(k.slice(0,2),c,sp),k,c);
  if(k==='H1'||k==='H2'){const u=outfit('T'+k[1],c,sp);for(const s in u.eq){const id=khHeroItemId(u.eq[s]);if(ITEM[id])u.eq[s]=id}return u}
  return nw9(outfit(k,c,sp),k,c)}
reseed(1000+(O.i||0)*37);
const ch=dress(O.cls,O.ti);ch.name='检查员';SAVE.chars.length=0;addChar(ch);CH=ch;socWorld();
const q={drafts:{},preferred:{},faces:new Map(),heroic:H};
MEET.roster(q,DG,0);MEET.fill(q);
if(q.B.some(m=>!m))throw Error('没组满');
const names=[];
for(const m of q.B)if(!m.self){
  if(O.skill!=null)m.x=O.skill;
  names.push(rnd(m.x??-1,2));
  if(O.crew==='own')continue;
  const p=khBotProfile(CH,m.id,m.n,m.c,m.r,40);
  const kit={eq:dress(m.c,m.sp).eq,lv:40,log:[],seen:[]};
  if(O.gear==='H3O')kit.path={core:3,common:3};else if(O.cup)kit.path={core:O.cup,common:0};
  if(p.key)(CH.khCrewGear||={})[p.key]=kit;else p.p.kit=kit;
}
if(O.done)raidWeek(CH,H).done=O.done.slice();
CH.meetStone={'10_0':q.B,pick10:0};CH.crewMem={};delete CH.khReview;
if(O.gear==='T2O'||O.gear==='T3O'){const a=khOrangeId(O.cls,O.ti),c=khOrangeComId(O.cls);CH.khOrT={};CH.eq[khEquipSlot(CH,ITEM[a])]=a;CH.khOrT[a]=2;CH.eq[khEquipSlot(CH,ITEM[c])]=c;CH.khOrT[c]=1}
if(O.gear==='H3O'){const a=khOrangeId(O.cls,O.ti),c=khOrangeComId(O.cls);CH.khOrT={};CH.eq[khEquipSlot(CH,ITEM[a])]=a;CH.khOrT[a]=3;CH.eq[khEquipSlot(CH,ITEM[c])]=c;CH.khOrT[c]=3}
if(O.ride!==0){CH.khMounted=true}
const seed=45119+(O.i||0)*1911;reseed(seed);
const g=G=newDungeon(charStats(CH),DG,seed,{heroic:H,...(LAND?{landOwner:CH,landPace:PACE}:{courtOwner:CH,courtPace:PACE}),from:raidFrom(CH,DG,H),done:O.done||[]}),p=g.player;
if(!meetApply(g))throw Error('阵容没用上');
g.khPartyAt=socNow();khRelEnter(g);
try{khMountSync(g,CH)}catch(e){}
if(O.ride!==0&&!g.khRide)g.khRide='horse';
if(O.ride===0)g.khRide='';
// 成员库里可能有更高的备用装：幽都、天倾按指定套装重新穿（王庭沿用上一轮的穿法，好对比）
if((O.bind??(LAND?1:0))&&O.crew!=='own')for(const u of g.party)if(u!==p){const v=khBotProfile(CH,u.soc,u.name,u.cls,u.race,u.lv),kit={eq:dress(u.cls,u.tree).eq,lv:40,log:[],seen:[],path:O.gear==='H3O'?{core:3,common:3}:O.cup?{core:O.cup,common:0}:undefined};khPartyBind(u,kit,u.tree,u.lv,v.key??v.p.i,v.p)}
for(const u of g.party)if(u!==p){if(!u.khCrewXP)crewRaidAttach(g,u);for(const id of order0)u.khCrewXP[id]=O.xp??4}
const myTank=roleOf(p)==='tank',myHeal=roleOf(p)==='heal';
const team=g.party.map(u=>(u===p?'*':'')+u.cls+(u.flags.khBranch?u.flags.khBranch-1:u.tree)+':'+roleOf(u)[0]+':'+rnd(u===p?charStats(CH).il:u.il)+':'+rnd(u===p?1:skillOf(u).k,2));
const order=LAND?(O.order==='alt'?[1,0,3,2,5,4,7,6].map(i=>order0[i]):order0.slice()):O.order==='east'?['nt_gargoyle','nt_wolf','nt_rider','nt_siren','nt_count','nt_witch','nt_king','nt_dragon']:order0.slice();
const PROG=LAND?g.landProgress:g.courtProgress;
const ZONE=()=>{if(!g.ydRaid)return g.district;const i=ydRooms.findIndex(h=>p.x>=h.x+h.box[0]&&p.x<=h.x+h.box[2]&&p.y>=h.y+h.box[1]&&p.y<=h.y+h.box[3]);return i+1};
const bhp=b=>{const L=g.bp?.boss===b&&g.bp.all;if(L?.length>1){const m=L.reduce((a,e)=>a+e.hpMax,0);return L.reduce((a,e)=>a+Math.max(0,e.alive&&!e.m7down?e.hp:0),0)/m}return Math.max(0,b.hp)/b.hpMax};

const ROUTE=O.route||'clear',ADD=[],GK=[];const lanes={go:0,wait:0,cut:0,pack:0,elite:0,event:0,boss:0,retry:0},zones={},waves=[],bosses=[],wipes=[],deaths=[],walks=[],stuck=[],far={},casts={},jobs={},notes={},dmgBy={},hist={};
let wave=null,att=null,redo=false,walk=null,skip=[],err=null;
const lastHit=new Map();
{const f0=khForceStrike;khForceStrike=function(g,pk,e,d){f0(g,pk,e,d);const c=d.cast;if(c&&!c.cnt){c.cnt=1;const j=jobs[pk.forceId]||={n:0,hit:0};j.n++;const fn=c.fn;c.fn=()=>{j.hit++;fn()}}}}
{const f0=ntPostWarning;ntPostWarning=function(g,e,text,delay,fn){const id=e.pk.life,j=jobs[id]||={n:0,hit:0};j.n++;return f0(g,e,text,delay,()=>{j.hit++;fn()})}}
{const f0=ntLifeNotice;ntLifeNotice=function(g,text,s){const k=text.slice(0,26);notes[k]=(notes[k]||0)+1;return f0.apply(this,arguments)}}
{const f0=ntCourtStrip;}
const live=new Map();   // 读条对象
function castWatch(){
  const I=g.intr;
  for(const e of g.units){
    if(e.team!==1||!e.courtKey&&!e.landKey&&!e.sumBy||!e.alive||!e.bc?.intr)continue;
    if(!live.has(e.bc))live.set(e.bc,{e,n:e.bc.n,who:'',lead:0,k:PID(e)});
    const r=live.get(e.bc);
    if(I&&I.eid===e.id){r.who=I.who;if(I.postLead)r.lead=I.postLead}
  }
}
function castEnd(evs){
  for(const [c,r] of live){
    if(r.e.bc===c&&r.e.alive)continue;
    live.delete(c);
    const key=(r.k||'王:'+r.e.mob)+'|'+r.n,s=casts[key]||={n:0,me:0,meOk:0,bot:0,lead:0,back:0,stun:0,dead:0,miss:0};
    s.n++;if(r.who==='player')s.me++;else s.bot++;
    const by=evs.find(v=>v.k==='intr'&&v.t===r.e.id);
    if(by){if(by.by===p.id){if(r.who==='player')s.meOk++;else s.back++}else if(by.by===r.lead)s.lead++;else s.back++}
    else if(!r.e.alive)s.dead++;
    else if(c.t>=c.dur-.05)s.miss++;
    else s.stun++;
  }
}
const foesNow=()=>g.units.filter(v=>v.team===1&&v.alive&&v.combat);
let anchor={x:p.x,y:p.y,t:0,hp:0,ft:0};
function lane0(){
  const heavy=g.bossU.find(v=>v.combat&&v.alive);
  if(heavy)return ['boss',heavy];
  const f=foesNow();
  if(f.length)return [f.some(e=>PKD(e)==='event')?'event':f.some(e=>PKD(e)==='elite')?'elite':'pack',f];
  return ['idle',null];
}
function endWalk(){if(walk){walk.to=ZONE();walk.x1=Math.round(p.x);walk.y1=Math.round(p.y);for(const k of ['go','wait','cut'])walk[k]=rnd(walk[k]);walks.push(walk);walk=null}}
let lastP={x:p.x,y:p.y};
function account(dt,L,F){
  zones[ZONE()]=(zones[ZONE()]||0)+dt;
  const moved=len2(p.x-lastP.x,p.y-lastP.y);lastP={x:p.x,y:p.y};
  if(L==='idle'){
    const cut=g.crownTransfer||g.crownClimb?.phase==='climb'||g.crownKing?.phase==='walk'||['break','fall'].includes(g.rideQuest?.phase);
    const k=cut?'cut':moved>.5?'go':'wait';
    if(redo)lanes.retry+=dt;else lanes[k]+=dt;
    if(!walk)walk={from:ZONE(),go:0,wait:0,cut:0,px:0,redo:redo?1:0};
    walk[k]+=dt;walk.px+=moved<200?moved:0;
    if(att){att.noWipe=g.state==='play'?1:0;finishBoss(false)}
    if(wave)endWave(false);
    return;
  }
  endWalk();
  if(L==='boss'){
    if(wave)endWave(false);
    if(!att||att.b!==F){att={b:F,id:F.mob,s:g.t,minT:1,minA:1,n:(hist[F.mob]=(hist[F.mob]||0)+1),adds:foesNow().filter(e=>e.kind!=='boss'&&!e.sumBy&&e.pk).length,die:0,pd:null,line:[],lt:0};}
    redo=false;if(g.raidPatrol?.joined)att.pat=1;att.sec=g.t-att.s;if(att.sec>=att.lt){att.lt+=30;att.line.push([Math.round(att.sec),Math.round(bhp(F)*100),['tank','heal','dps'].map(r=>g.party.filter(u=>u.alive&&roleOf(u)===r).length).join('')+(p.alive?'':'x')])}{const c=g.bp?.landPlan?.stats||g.night?.court?.stats||g.night?.drake?.stats;if(c)att.st={...c}}att.lh=bhp(F);
    att.minA=Math.min(att.minA,g.party.reduce((a,u)=>a+Math.max(0,u.hp/u.hpMax),0)/10);
  }else{
    if(!wave){wave={s:g.t,g:[],hp0:0,minTeam:1,minTank:1,minHeal:1,loose:0,die:0,hurt:0,mates:0,k:L,redo:redo?1:0,mp0:rnd(Math.min(...g.heals.map(u=>u.res/u.resMax)),2)}}
    redo=false;
    if(L==='event'||L==='elite'&&wave.k==='pack')wave.k=L;
    for(const e of F){const id=PID(e)||e.mob;if(!wave.g.includes(id))wave.g.push(id);
      const v=g.byId[e.target];if(v?.alive&&!isTank(g,v)&&g.t-e.combatT>2)wave.loose+=dt/F.length}
    wave.minTeam=Math.min(wave.minTeam,g.party.reduce((a,u)=>a+Math.max(0,u.hp/u.hpMax),0)/10);
    wave.minTank=Math.min(wave.minTank,...g.tanks.map(u=>Math.max(0,u.hp/u.hpMax)));
    wave.minHeal=Math.min(wave.minHeal,...g.heals.map(u=>u.res/u.resMax));
    wave.e=g.t;
  }
}
function endWave(wiped){
  const w=wave;wave=null;if(!w)return;const s=(w.e||g.t)-w.s;
  if(wiped)lanes.retry+=s;else lanes[w.k]+=s;
  waves.push({g:w.g.join('+'),k:w.k,s:rnd(s),die:w.die,wipe:wiped?1:0,team:rnd(w.minTeam,2),tank:rnd(w.minTank,2),mp0:w.mp0,mp:rnd(w.minHeal,2),loose:rnd(w.loose),hurt:rnd(w.hurt,2),redo:w.redo});
}
function finishBoss(win){
  const a=att;att=null;if(!a)return;const s=g.t-a.s;
  if(win)lanes.boss+=s;else lanes.retry+=s;
  bosses.push({id:a.id,n:a.n,win:win?1:0,s:rnd(s),hp:rnd(win?0:a.lh??0,2),die:a.die,pd:a.pd,low:rnd(a.minA,2),adds:a.adds||undefined,pat:a.pat,st:a.st,rage:a.rage,line:s>300?a.line:undefined,why:win?'':String(a.why||'')+(a.noWipe?'·脱战':'')});
}
function where(){return [Math.round(g.t),g.state,'区'+ZONE(),Math.round(p.x),Math.round(p.y),g.region.id,p.alive?1:0,raidPullTarget(g)?.mob||'',g.rideQuest?.phase||'',g.night?.cast?.kind||'',LAND&&nextBoss()?khForceNext(g,nextBoss())?.landKey||'':'',foesNow().slice(0,6).map(v=>[v.mob+'/'+PID(v),Math.round(v.x),Math.round(v.y),rnd(v.hp/v.hpMax,2),v.reset?'归位':'']),g.party.map(u=>[u.cls[0]+(u.alive?'':'倒'),Math.round(u.x),Math.round(u.y)])]}
function stuckCheck(L,F){
  if(L==='idle'&&len2(p.x-anchor.x,p.y-anchor.y)>45||g.crownTransfer){anchor={x:p.x,y:p.y,t:g.t,hp:9e15,ft:g.t};return}
  if(L!=='idle'){
    const hp=foesNow().reduce((a,e)=>a+e.hp,0);
    if(hp<anchor.hp*.995||hp>anchor.hp*1.05||L==='boss'&&(g.night?.stage??g.bp?.phase)!==anchor.st){anchor={x:p.x,y:p.y,t:g.t,hp,ft:g.t,st:g.night?.stage??g.bp?.phase}}
  }
  if(g.t-anchor.t>60&&!anchor.said){anchor.said=1;stuck.push([L,...where()]);}
  if(g.t-anchor.t>90){
    // 卡死了就把人推过去继续，记一次
    stuck.push('强推@'+Math.round(g.t));
    if(L==='idle'){const b=nextBoss();const t=g.units.find(e=>e.alive&&e.team===1&&(e.courtKey||e.landKey)&&PEND(e)===b.mob);const at=t||b.arena;g.party.forEach((u,i)=>{u.x=u.px=at.x-120+(i%5-2)*30;u.y=u.py=at.y+(i>4?40:0)})}
    else for(const e of foesNow())if(e.kind!=='boss')e.hp=1;
    anchor={x:p.x,y:p.y,t:g.t,hp:9e15,ft:g.t};
  }
}
const farT=new Map();
function farCheck(L){
  const run=g.rideQuest&&g.rideQuest.phase!=='yard';
  if(g.tick%30===0&&!g.crownTransfer)for(const u of g.party)if(u.pet&&u.alive&&dist(u.pet,u)>600){const k='宠物'+L+'区'+ZONE();(far[k]||=[]).push([Math.round(g.t),Math.round(u.pet.x),Math.round(u.pet.y),Math.round(u.x),Math.round(u.y)])}
  for(const u of g.party){
    if(u===p||!u.alive||!p.alive||g.crownTransfer||run){farT.set(u.id,0);continue}
    const d=dist(u,p),bad=d>(L==='boss'?1100:850),v=(farT.get(u.id)||0);
    if(!bad){farT.set(u.id,0);continue}
    farT.set(u.id,v+TICK);
    if(v<8&&v+TICK>=8){const k=L+'区'+ZONE();(far[k]||=[]).push([Math.round(g.t),u.cls,Math.round(u.x),Math.round(u.y),Math.round(p.x),Math.round(p.y)])}
  }
}
// 站着不动又够不着目标的队友
const idleM=[],MT=new Map();
function idleCheck(L,F){
  const ph=g.rideQuest?.phase;
  if(g.tick%30)return;
  for(const u of g.party){
    if(u===p||u.belly||u.swal>0)continue;let m=MT.get(u.id);if(!m)MT.set(u.id,m={h:[],s:0});
    const end=()=>{if(m.s>=15)idleM.push([m.k,roleOf(u)[0],u.cls,Math.round(m.s),m.x,m.y,m.goal,Math.round(m.d)]);m.s=0;m.h.length=0};
    if(L==='idle'||!u.alive||['run','break','fall'].includes(ph)||u.stun>0){end();continue}
    m.h.push([u.x,u.y]);if(m.h.length>10)m.h.shift();
    const t=g.byId[u.target],r=roleOf(u),still=m.h.length>=10&&m.h.every(q=>len2(q[0]-u.x,q[1]-u.y)<45);
    const d=r==='heal'?(g.tank?.alive?dist(u,g.tank):0):(t?.alive&&t.team===1?dist(u,t)-t.r:0);
    const lim=r==='heal'?HEAL_RANGE+30:CLS[u.cls].auto?.melee?170:CLS[u.cls].rng+60;
    if(still&&d>lim){m.s+=m.s?1:10;m.k=(L==='boss'?F.mob+(ph?'·'+ph:''):[...new Set(F.map(e=>PID(e)||e.mob))].join('+'));m.x=Math.round(u.x);m.y=Math.round(u.y);m.d=d;m.goal=u.ai.goal?Math.round(u.ai.goal.x)+','+Math.round(u.ai.goal.y):''}else if(m.s)end();
  }
}
// 地形：往边上顶着走不动、泡在海里、肚子里没出来、跑出封场
const terr=[],PT={};
let cry=null;const pops=[];
function terrain(L,F){
  if(!LAND&&g.tick%15===0){const c=g.ntLife?.groups?.crypt?.filter(e=>e.alive)||[],on=c.length?c.some(e=>g.units.includes(e)):null;
    if(cry===false&&on===true){const e=c[0];pops.push([Math.round(g.t),g.bossU.some(b=>b.alive&&b.mob==='nt_rider')?'骑士还在':'骑士已死',Math.round(p.x),Math.round(p.y),Math.round(e.x),Math.round(e.y),Math.round(dist(e,p)),L])}
    cry=on}
  if(g.tick%15||L==='idle'||g.crownTransfer)return;
  for(const u of g.party){
    if(u===p)continue;const q=PT[u.id]||={push:0,sea:0,belly:0,out:0,x:0,y:0};
    const ok=u.alive&&!(u.stun>0)&&!(u.swal>0)&&!u.dash&&!u.kb;
    const say=(k,t,ex)=>terr.push([k,L==='boss'?F.mob:[...new Set(F.map(e=>PID(e)||e.mob))].join('+'),g.bp?.phase||g.night?.stage||0,roleOf(u)[0]+'.'+u.cls,rnd(t),Math.round(u.x),Math.round(u.y),ex]);
    const push=ok&&len2(u.mx||0,u.my||0)>.3&&len2(u.x-q.x,u.y-q.y)<14;
    if(push)q.push+=.5;else{if(q.push>=6)say('顶着走不动',q.push,u.ai?.goal?[Math.round(u.ai.goal.x),Math.round(u.ai.goal.y)]:0);q.push=0}
    const sea=ok&&g.m7?.sea?.length&&m7InSea(g.m7,u.x,u.y,0);
    if(sea)q.sea+=.5;else{if(q.sea>=3)say('泡在海里',q.sea,0);q.sea=0}
    const bl=u.belly&&!g.bp?.belly;if(bl)q.belly+=.5;else{if(q.belly>=1)say('肚子没出来',q.belly,0);q.belly=0}
    const S=g.seal,o=ok&&S&&!S.court&&!u.belly&&S.r&&g.rideQuest===undefined&&len2(u.x-S.x,u.y-S.y)>S.r+40;
    if(o)q.out+=.5;else{if(q.out>=3)say('在封场外',q.out,0);q.out=0}
    q.x=u.x;q.y=u.y;
  }
}
const killed=new WeakSet();
if(typeof khRaidGatekeeper==='undefined')globalThis.khRaidGatekeeper=()=>null;
const nextBoss=()=>{for(const id of order){const b=g.bossU.find(b=>b.alive&&b.mob===id);if(b)return b}return null};
let lastBoss=null,failed={};
function step(){
  const clock=g.t,[L,F]=lane0();
  account(0,L,F);   // 切换段落
  castWatch();
  tickG(g);
  const dt=g.t-clock||(g.crownTransfer?TICK:0);
  account(dt,L==='idle'?'idle':L,F);
  for(const e of g.ev){
    if(e.k==='dmg'&&e.n!==undefined){const u=g.byId[e.t];if(u&&u.team===0){const s=g.byId[e.s],n=(e.n||'其他'),v=(e.v+(e.abs||0))/u.hpMax;lastHit.set(u.id,[n,s?.mob||'',rnd(v,2)]);
      if(wave){wave.hurt+=v/10;const k=(s&&PID(s)||wave.g[0]||'')+'|'+n;dmgBy[k]=(dmgBy[k]||0)+v/10}}}
    if(e.k==='die'){const u=g.byId[e.u];if(u&&u.team===0){if(wave)wave.die++;if(att){att.die++;if(u===p&&att.pd===null)att.pd=Math.round(g.t-att.s)}
      deaths.push([Math.round(g.t),L==='boss'?F.mob:(wave?.g.join('+')||L),(u===p?'*':'')+roleOf(u)[0]+'.'+u.cls,...(lastHit.get(u.id)||[])])}}
  }
  castEnd(g.ev);
  if(att){att.why=(g.bpWhy||g.night?.reason||att.why||'');if(g.khDuty?.rage?.expired)att.rage=1}
  if(g.ev.length)crewEvents(g);
  if(!LAND)ntDistrictRecord(g,CH);else if(g.ydRaid)ydRecord(g,CH);else khLandRecord(g,CH);
  for(const e of g.ev.slice())if(e.k==='clear'){
    if(att&&att.id===e.boss)finishBoss(true);
    raidMark(CH,e.boss,H);
  }
  g.ev.length=0;
  if(g.state==='wipe'){
    const where0=lastBoss?.combat&&lastBoss.alive?lastBoss.mob:(wave?.g.join('+')||'?');
    const b=att?att.b:g.bossU.find(v=>v.combat&&v.alive);
    wipes.push([Math.round(g.t),b?b.mob:where0,b?rnd(att?.lh??bhp(b),2):foesNow().map(e=>e.mob.slice(3)+rnd(e.hp/e.hpMax,2)).join(','),g.khDuty?.rage?.expired?'狂暴':(att?.why||''),g.khRetreat||0]);
    if(att)finishBoss(false);
    if(wave)endWave(true);
    redo=true;
    const id=b?b.mob:where0;failed[id]=(failed[id]||0)+1;
    retryStage(g);
    lastP={x:p.x,y:p.y};anchor={x:p.x,y:p.y,t:g.t,hp:9e15};
    if(b&&failed[id]>=TRIES){b.alive=false;b.hp=0;b.act='die';skip.push(id);redo=false}
    else if(!b&&failed[id]>=TRIES){for(const e of g.units)if(e.team===1&&e.alive&&(e.courtKey||e.landKey)&&id.split('+').includes(PID(e)))m7Gone(e);skip.push(id);redo=false}
    return;
  }
  const [L2,F2]=lane0();
  stuckCheck(L2,F2);farCheck(L2);idleCheck(L2,F2);terrain(L2,F2);
  if(O.noint&&L2!=='idle'&&L2!=='boss')for(const e of F2)if(e.bc?.intr&&PID(e)){e.bc.intr=0;e.bc.hard=1;notes['断不掉的读条']=(notes['断不掉的读条']||0)+1}
  if(O.kill&&p.alive){const w=att||wave;if(w&&!killed.has(w)&&g.t-w.s>(att?(O.killb||60):O.kill)){killed.add(w);kill(g,p,F2.mob?F2:F2[0]);notes['让玩家倒下']=(notes['让玩家倒下']||0)+1}}
  if(g.tick%300===0)for(const u of g.party)if(!Number.isFinite(u.x+u.y+u.hp))throw Error('坏数 '+u.cls);
}
let switchAt=O.sw||null;
function instruct(b){
  const i=g.input,n=g.night,a=b.arena;
  i.mx=i.my=p.mx=p.my=0;
  if(raidFighting(g)){
    const heavy=g.bossU.find(v=>v.combat&&v.alive);lastBoss=heavy||null;
    if(!p.alive)return;
    if(ROUTE==='drag'&&!heavy){
      const t=raidPullTarget(g);
      if(t&&t.id===b.id&&foesNow().length){notes['带怪开王']=(notes['带怪开王']||0)+1;i.pull=1;i.ntPullId=t.id;return}
      const gk=khRaidGatekeeper(g,b);
      if(!(gk&&gk.combat)){const tx=gk?gk.x:a.x+(b.mob==='nt_rider'?-275:0),ty=gk?gk.y:LAND?a.y:b.mob==='nt_dragon'?-823:b.mob==='nt_rider'?905:a.y+120;botAI(g,p,TICK);if(regionAt(g.map,p.x,p.y)?.id===a.reg||g.region.id===a.reg||LAND){navTo(g,p,tx,ty,18);i.mx=p.mx;i.my=p.my;return}}
    }
    if(['wolf','stone'].includes(n?.cast?.kind))dutyHold(p);
    botAI(g,p,TICK);
    if(n?.drake&&n.cast?.kind==='bell'&&!n.cast.pick&&g.t-n.cast.t0>1.36)ntDawnPick(g,n.lights?'pierce':'ward');
    if(g.tick%30===0&&(!n?.breach||n.breach.landAt||n.cast?.kind==='wing'&&g.byId[p.target]?.ntSide&&g.byId[p.target]?.alive))i.press.push(0);
    if(heavy&&g.t-heavy.combatT>1&&!(p.cds[p.sk[SK_SLOTS]]>0)&&(heavy.mob!=='nt_dragon'||myTank||n?.stage===1&&heavy.hp>heavy.hpMax*.86||n?.stage===4))i.press.push(SK_SLOTS);
    if(!heavy&&!(p.cds[p.sk[SK_SLOTS]]>0)&&foesNow().some(e=>e.pk&&PKD(e)!=='pack'&&g.t-e.combatT>5&&e.hp>e.hpMax*.4))i.press.push(SK_SLOTS);
    if(g.khDuty&&g.tick%30===0)khRaidActive(g);
    if(g.rideQuest?.phase!=='run'){i.mx=p.mx;i.my=p.my}
    return;
  }
  if(!p.alive||g.crownTransfer||g.seal||g.calm<4.5||g.party.some(v=>!v.alive))return;
  if(LAND){
    const foe=ROUTE==='clear'?khForceNext(g,b):khRaidGatekeeper(g,b);
    if(!g.ydRaid&&g.region.id<a.reg&&g.gates[g.region.id]){const act=khLandAction(g);if(act&&act.label.includes('云渡')&&act.run()){notes['云渡']=(notes['云渡']||0)+1;return}}
    const tg=foe||a,reach=foe?130:155;
    if(dist(p,tg)<reach+34){const v=raidPullTarget(g);if(v){i.pull=1;i.ntPullId=v.id;return}notes['到跟前开不了 '+(foe?foe.landKey:b.mob)]=(notes['到跟前开不了 '+(foe?foe.landKey:b.mob)]||0)+1/30}
    navTo(g,p,tg.x,tg.y,18);i.mx=p.mx;i.my=p.my;return;
  }
  if(g.region.id!==a.reg){const r=ntShortcut(g);if(r&&(r.id===a.reg||a.reg===4)&&r.id!==g.region.id){if(ntTravel(g,r))return}}
  if(ROUTE==='clear'&&!g.crownClimb?.order){
    const left=g.units.filter(e=>e.alive&&e.courtKey&&!e.reset&&!g.xs9?.has(e.pk.life)&&(e.pk.end||'')===b.mob.slice(3)&&e.pk.reg===g.region.id&&ntLifeCanEngage(g,{...e,combat:false,pk:e.pk,alive:true,courtKey:0})).sort((u,v)=>dist(u,p)-dist(v,p))[0];
    if(left){g.xsT=(g.xsT?.k===left.pk.life?g.xsT:{k:left.pk.life,t:g.t});if(g.t-g.xsT.t>70){(g.xs9??=new Set()).add(left.pk.life);notes['守军走不到 '+left.pk.life]=1}
      else{if(dist(p,left)<150){const v=raidPullTarget(g);if(v&&v.kind!=='boss'){i.pull=1;i.ntPullId=v.id;return}}navTo(g,p,left.x,left.y,40);i.mx=p.mx;i.my=p.my;return}}
  }
  const tx=a.x+(b.mob==='nt_rider'?-275:0),ty=b.mob==='nt_dragon'?-823:b.mob==='nt_rider'?905:a.y+120;
  if(!navTo(g,p,tx,ty,12)){i.mx=p.mx;i.my=p.my;return}
  if(g.crownClimb?.phase==='climb'||g.crownKing?.phase==='walk')return;
  const tgt=raidPullTarget(g);
  if(!tgt){ // 还有守军没清
    const left=g.units.filter(e=>e.alive&&e.courtKey&&e.pk.end===b.mob.slice(3)).sort((u,v)=>dist(u,p)-dist(v,p))[0];
    notes['到王跟前开不了：还剩 '+(left?.pk.life||'无')]=(notes['到王跟前开不了：还剩 '+(left?.pk.life||'无')]||0)+1/30;
    if(left){navTo(g,p,left.x,left.y,60);i.mx=p.mx;i.my=p.my}
    return;
  }
  i.pull=1;i.ntPullId=tgt.id;
}
const T0=realNow();
try{
  while(g.state==='play'&&g.t<CAP&&!(O.stop&&!g.bossU.some(b=>b.alive&&b.mob===O.stop))){
    const b=nextBoss();
    if(b)instruct(b);
    step();
    if(g.crownTransfer===undefined)0;
  }
}catch(e){err=String(e.stack||e).split('\n').slice(0,5).join(' | ')}
if(att)finishBoss(g.bossU.every(b=>!b.alive));if(wave)endWave(false);endWalk();
for(const k in lanes)lanes[k]=rnd(lanes[k]/60,2);for(const k in zones)zones[k]=rnd(zones[k]/60,2);
for(const k in dmgBy)dmgBy[k]=rnd(dmgBy[k],2);
for(const k in far)far[k]={n:far[k].length,eg:far[k].slice(0,2)};
out(JSON.stringify({o:O,team,win:g.bossU.every(b=>!b.alive)&&!skip.length?1:0,all:g.bossU.every(b=>!b.alive)?1:0,skip,min:rnd(g.t/60),lanes,zones,bosses,waves,wipes,deaths,walks,stuck,far,idleM,terr,pops,casts,jobs,notes,dmgBy,elite:PROG.elite.size,clear:PROG.clear.size,posts:(LAND?g.landForces:g.courtMarch).post.length,rp:rnd(g.party.reduce((a,u)=>a+(u.khRaidPower||1),0)/10,3),intr:g.st.intr,err,wall:realNow()-T0}));
