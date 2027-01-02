// 单个首领反复打。ARG={com:{},cells:[{dg,boss,gear,crew,heroic,cls,ti,n:[a,b],master,core,comt,err,play,item,order,skill,tag}]}
setTimeout=(f,ms)=>{if(!ms)queueMicrotask(f);return 1};loadGame();SND_ON=false;const AA=JSON.parse(ARG),DK=[...disk.entries()];
saveGame=()=>true;
const clean=()=>{disk.clear();for(const [k,v] of DK)disk.set(k,v);reseed(4111);loadGame();G=null;clock.now=new Date('2027-01-05T20:00').getTime()};
{const t0=tickG;let nf=0;tickG=function(g){clock.now+=(nf=(nf+1)%3)?33:34;return t0.apply(this,arguments)}}
let ERR=0,RR=()=>0,MIS=new WeakMap(),SLIP=[],SLW=new WeakSet();
const ROLE=u=>u===G?.player?'我':({tank:'坦',heal:'奶',dps:'输'})[roleOf(u)];
{const m0=mechDuty;mechDuty=function(g,u){
  if(u!==g.player||!ERR||!g.raid)return m0.apply(this,arguments);
  const t=raidCrewTask(g,u);if(t&&typeof t==='object'){if(!MIS.has(t)){const bad=RR()<ERR;MIS.set(t,bad);if(bad)SLIP.push([g.t,'我'])}if(MIS.get(t))return 0}
  return m0.apply(this,arguments)};
 const r0=ntReacts;ntReacts=function(g,u,e){const d=r0.apply(this,arguments);if(d&&!SLW.has(d)){SLW.add(d);if(u===g.player&&ERR&&RR()<ERR){d.forgot=true;d.late=9}if(d.forgot||d.late>1)SLIP.push([g.t,ROLE(u)])}return d};
 const c0=raidCrewDecision;raidCrewDecision=function(g,u,d){const r=c0.apply(this,arguments);if(d.forgot||d.wrong||d.late>1)SLIP.push([g.t,ROLE(u)]);return r}}
let ORD={},ORDN={},TAC={};
const STRIKES=[];
function order(g,b,o,T){
  const key=o.order;if(!key||!g.player.alive)return;const say=(k,arg)=>{const ok=khRaidOrder(g,k,arg);const m=(ok?'√':'×')+k+(ok?'':':'+(g.khOrder?.note?.msg||''));ORD[m]=(ORD[m]||0)+1;return ok};
  const every=(s)=>g.tick%Math.round(s*30)===0;
  if(key==='focus'&&every(10))say('focus',b.id);
  if(key==='add'&&every(1)){const e=g.units.filter(e=>khOrderFoe(g,e)&&e!==b).sort((x,y)=>x.hp-y.hp)[0];if(e&&g.khOrder?.focus?.id!==e.id)say('focus',e.id)}
  if(key==='gather'&&every(8))say('gather',{x:g.player.x,y:g.player.y});
  if(key==='spread'&&every(8))say('spread');
  if(key==='guard'&&every(5)&&g.party.filter(u=>u.alive&&u.hp<u.hpMax*.6).length>=3)say('guard');
  if(key==='hold'){if(T<1)say('hold');if(b.hp<b.hpMax*.35&&!ORDN.b){ORDN.b=1;say('burst')}else if(!ORDN.b&&every(28))say('hold')}
  if(key==='holdall'&&every(20))say('hold');
  if(key==='burst'&&every(6))say('burst');if(key==='rally'&&every(6)){say('burst');say('guard')}
  if(key==='tips'){const l=khTacticChoices(g);if(l.length){const q=l[0];if(!q.ticket.see)q.ticket.see=g.t;if(g.t-q.ticket.see>=.8&&!q.ticket.tried){q.ticket.tried=1;const k=q.kind+':'+q.label;const ok=khTacticUse(g,q);TAC[(ok?'√':'×')+k]=(TAC[(ok?'√':'×')+k]||0)+1}}}
}
let OO={};
drivePlayer=function(g,b,o){
  const p=g.player,T=g.t-b.combatT;if(!p.alive||!b.combat)return;order(g,b,OO,T);
  if(OO.play==='auto'){if(!g.auto){try{setAuto(true)}catch(e){g.auto=true}}return}
  if(OO.play==='basic'){ // 只开基础自动：走位照队友的脑子，技能一个不按
    if(g.tick%30===0&&g.khDuty)khRaidActive(g);const k=p.gcd,q=p.queue;p.gcd=99;const c0=p.cast;botAI(g,p,TICK);p.gcd=k;if(p.cast!==c0&&!p.cast?.khBasic)p.cast=c0;p.queue=null;
    g.khBasic=true;g.auto=false;p.target=b.id;g.input.mx=p.mx;g.input.my=p.my;return}
  if(OO.play==='idle'){g.input.mx=g.input.my=0;return}      // 基础自动挂着：手离开屏幕
  if(['wolf','stone'].includes(g.night?.cast?.kind)&&OO.play!=='still')dutyHold(p);
  botAI(g,p,TICK);if(g.tick%30===0&&g.khDuty)khRaidActive(g);const n=g.night;
  if(T>1&&!(p.cds[p.sk[SK_SLOTS]]>0)&&(b.mob!=='nt_dragon'||roleOf(p)==='tank'||n?.stage===1&&b.hp>b.hpMax*.86||n?.stage===4))g.input.press.push(SK_SLOTS);
  if(OO.play==='still'){p.mx=p.my=0;const R=CLS[p.cls].auto?.melee?p.r+MELEE_R-6:CLS[p.cls].rng-20;if(dist(p,b)-b.r>R&&!p.cast)moveTo(p,b.x,b.y,b.r+R-4)}
  g.input.mx=p.mx;g.input.my=p.my;
};
function give(ids){khEco.read(CH);const c=khEco.get('craft');const ok=khEco.tx(CH,d=>{for(const [id,n] of ids)if(!c.changeStock(d,id,n,CH))return false;return true});return ok}
function buff(id){const w=CH.khEco.gather.work,r=khEco.get('craft').recipes[id];w.buffs[r.slot]=r.charges?{id,start:khEco.now(),n:r.charges}:{id,start:khEco.now()};w.seq++}
function items(g,o){ // 开打前用掉
  const out=[];if(!o.item)return out;if(!SAVE.chars.includes(CH)){SAVE.chars.push(CH)}SAVE.cur=SAVE.chars.indexOf(CH);give([['heal1',20],['wake2',20],['drum4',1],['membrane4',5],['pot4',3],['case3',1]]);
  const c=khEco.get('craft'),act=(kind,id,x={})=>{const q=c.inspect(CH,id);const r=c.act(CH,{kind,id,seq:q.seq,replace:q.replace,...x});out.push(id+(r?'√':'×'+(q.useReason||'')));return r};
  for(const k of o.item.split('+').sort((a,b)=>['drum','pot','case','banquet','soup','self'].indexOf(a)-['drum','pot','case','banquet','soup','self'].indexOf(b))){
    if(k==='drum'){act('use','drum4');const r=c.configure(CH,CH.khEco.gather.work.seq,'beat');out.push('鼓'+(r?'√':'×'))}
    else if(k==='banquet'||k==='soup')buff(k+'4');
    else if(k==='pot')act('use','pot4');
    else if(k==='case'){act('use','case3');const w=CH.khEco.gather.work;c.configure(CH,w.seq,'hp',40);c.configure(CH,CH.khEco.gather.work.seq,'mp',25)}
    else if(k==='self'){buff(CLS[CH.cls].auto?.melee?'edge1':'sun4');buff('sashimi2')}
    else if(k==='old'){buff('feast4');buff('draught4');buff('fitting4')}}
  return out}
function ab(o){
  clean();const {dg,boss,gear='T3',heroic=false,cls='mage',ti=1,i,master=6,core=0,comt=0}=o;OO=o;ORD={};ORDN={};TAC={};SLIP=[];STRIKES.length=0;
  reseed(1000+i*37);team(dg,{heroic,gear,crewGear:o.crew===''?'':o.crew||gear,cls,ti,skill:o.skill??null});CH.crewMem={};delete CH.khReview;CH.gold=9999;
  const a=khOrangeId(cls,ti),c=khOrangeComId(cls);CH.khOrT={};if(core&&a){CH.eq[khEquipSlot(CH,ITEM[a])]=a;CH.khOrT[a]=core}if(comt&&c){CH.eq[khEquipSlot(CH,ITEM[c])]=c;CH.khOrT[c]=comt}
  const seed=45119+i*1911;reseed(seed);const g=startRaid(dg,boss,seed,{heroic,master}),b=toBoss(g,boss);ERR=o.play==='still'||o.play==='idle'?0:o.err??.1;RR=mkRng(seed*7+3);MIS=new WeakMap();
  if(o.dur!==undefined){const E=khEco.get('gearTrade');for(const p of E.equipped(CH))p.dur=o.dur;refreshHero(g,charStats(CH))}
  g.khBasic=true;g.auto=false;for(let k=0;k<30;k++){tickG(g);g.ev.length=0}
  const use=items(g,o);pull(g,b);for(let k=0;k<60&&!b.combat;k++){tickG(g);crewEvents(g);g.ev.length=0}
  const p=g.player,base=new Map(g.party.map(u=>[u.id,[u.dmg,u.heal]]));let who=[],strikes={},taunts={me:0,bot:0},lost=0,says={},notice={};const mine={n:0,ok:0,bad:0};
  const mark=(why)=>{const t=g.t,c=[...new Set(SLIP.filter(s=>t-s[0]<9&&t>=s[0]).map(s=>s[1]))];who.push(why.split(' · ')[0]+'<'+(c.join('')||'无人失误')+'>')};
  const f0=new Map();
  const RG=new Map(),DT=[];const MP=[];let peak=0;
  const r=battle(g,b,{onEv:e=>{
      if(e.k==='dmg'||e.k==='heal'){const u=g.byId[e.t];if(u?.team===0){let q=RG.get(u.id);if(!q)RG.set(u.id,q=[]);q.push([g.t,e.k,e.n||'普攻',(e.v||0)/u.hpMax]);while(q.length&&g.t-q[0][0]>6)q.shift();if(e.k==='dmg'&&e.n==='普攻'&&isTank(g,u))peak=Math.max(peak,(e.v||0)/u.hpMax)}}
      if(e.k==='die'&&DT.length<2){const u=g.byId[e.u];if(u?.team===0){const A={};let h=0;for(const [t,k,n,v] of RG.get(u.id)||[])if(k==='heal')h+=v;else A[n]=(A[n]||0)+v;const top=Object.entries(A).sort((a,b)=>b[1]-a[1])[0];DT.push([ROLE(u),Math.round(g.t-b.combatT),top?top[0]+Math.round(top[1]*100):'?','奶'+Math.round(h*100),'蓝'+g.party.filter(x=>roleOf(x)==='heal').map(x=>x.alive?Math.round(x.res*100/x.resMax):'死').join('/')])}}if(e.k==='khShockWarning'||e.k==='bpWipe')mark(e.reason||e.why||'');if(e.k==='ntBrand'&&e.faults)mark('失误'+e.key);
      if(e.k==='khDuty'&&e.task)notice[e.task]=(notice[e.task]||0)+1;if(e.k==='khCall')notice[e.task||e.key||'call']=(notice[e.task||e.key||'call']||0)+1;
      if(e.k==='sk'&&/taunt/.test(e.id))taunts[e.u===p.id?'me':'bot']++},
    onTick:(g,b)=>{if(g.tick%1800===0)MP.push(g.party.filter(x=>roleOf(x)==='heal').map(x=>x.alive?Math.round(x.res*100/x.resMax):'死').join('/'));const t=g.byId[b.target];if(t&&!isTank(g,t))lost++}});
  const T=Math.max(1,r.t);
  return {tag:o.tag||'',b:boss,h:heroic?1:0,k:cls+ti,i,pl:o.play||'bot',m:master,w:r.win?1:0,t:r.t,hp:r.hp,d:r.deaths,why:r.win?undefined:(r.reason==='团灭'&&g.bpWhy||r.reason),who:who.slice(0,6),pd:r.pdead,
    team:Math.round(g.party.reduce((s,u)=>s+u.dmg-base.get(u.id)[0],0)/T),me:Math.round((p.dmg-base.get(p.id)[0])/T),meh:Math.round((p.heal-base.get(p.id)[1])/T),pres:Math.round(p.res/p.resMax*100),hps:Math.round(g.party.reduce((s,u)=>s+u.heal-base.get(u.id)[1],0)/T),ord:o.order?{...ORD,...TAC}:undefined,use:use.length?use:undefined,ta:roleOf(p)==='tank'?taunts:undefined,lost:+(lost/30).toFixed(1),nt:roleOf(p)!=='dps'?notice:undefined,
    dt:DT,mp:MP,peak:+peak.toFixed(2),hard:g.bp?.hard,il:[+(charStats(CH).il).toFixed(1),+avg(g.party.filter(u=>u!==p).map(u=>u.il||0)).toFixed(1)],err:r.err||undefined,hv:o.item?CH.khEco.gather.work.stock:undefined};
}
if(AA.npow)KH_NIGHT_POW.normal=AA.npow;
for(const c0 of AA.cells){const c={...AA.com,...c0},[f,e]=c.n||[0,1];for(let i=f;i<e;i++){try{out(JSON.stringify(ab({...c,i})))}catch(x){out(JSON.stringify({tag:c.tag,b:c.boss,i,fail:String(x.stack||x).slice(0,500)}))}}}
