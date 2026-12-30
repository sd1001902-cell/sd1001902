{const k1=kit;kit=function(key,c,sp){const u=k1(key,c,sp);if((key==='T3'||key==='H3')&&!/^set3/.test(u.eq.weapon)){const w='set3_'+c+'_weapon';u.eq.weapon=key==='H3'&&ITEM[w].from!=='nt_dragon'?khHeroItemId(w):w}return u}}
{const k0=kit;kit=function(key,c,sp){if(key!=='H1'&&key!=='H2')return k0(key,c,sp);const u=outfit('T'+key[1],c,sp);for(const s in u.eq){const id=khHeroItemId(u.eq[s]);if(ITEM[id])u.eq[s]=id}return u}}
// 难度量法：玩家按 err 的概率整招漏做机制（真人），其余照常打。接在 raid.js 后面
// ARG={com:{},cells:[{dg,boss,gear,heroic,cls,ti,n:[a,b],core,comt,master,err,tag}]}
loadGame();const A8=JSON.parse(ARG),DISK8=[...disk.entries()];
const clean8=()=>{disk.clear();for(const [k,v] of DISK8)disk.set(k,v);reseed(4111);loadGame();G=null};
let ERR8=0,R8=()=>0,MIS8=new WeakMap(),WHO8=null;
let SKIP=null;const kd=t=>t&&(t.kind||t.k);
{const r0=ntReacts;ntReacts=function(g,u,e){const d=r0.apply(this,arguments);if(SKIP&&u===WHO8&&SKIP.includes(kd(e))){d.forgot=true;d.late=99}return d};
 const m0=mechDuty;mechDuty=function(g,u){if(SKIP&&u===WHO8&&g.night){const n=g.night,j=n.cast,e=n.court?.event,s=n.strike;
   if(j&&SKIP.includes(kd(j))||e&&SKIP.includes(e.k)||s&&!s.resolved&&SKIP.includes(s.kind)||n.drake?.bait?.by===u.id&&SKIP.includes('bait')||n.breach?.chain?.by===u.id&&SKIP.includes('chain')){WHY8[(kd(j)||e?.k||s?.kind||'')]=1;return 0}}return m0.apply(this,arguments)}}
let WHY8={};
{const m0=mechDuty;mechDuty=function(g,u){
  if(u!==WHO8||!ERR8||!g.raid)return m0.apply(this,arguments);
  if(g.night?.drake){const n=g.night,z=n.breach,c=n.cast,st=n.strike;   // 黑龙：读条、爪击、引爪、锁链都算一招
    const q=c&&!(c.kind==='bell'&&c.light?.by!==u.id)?c:n.drake.bait?.by===u.id?n.drake.bait:st&&!st.resolved&&st.zone?st:z?.chain?.by===u.id&&!z.chain.latched?z.chain:null;
    if(q){if(!MIS8.has(q))MIS8.set(q,R8()<ERR8);if(MIS8.get(q))return 0}
    return m0.apply(this,arguments)}
  const t=raidCrewTask(g,u);
  if(t&&typeof t==='object'){if(!MIS8.has(t))MIS8.set(t,R8()<ERR8*(g.bp?.id==='tq_ge'?2:1));if(MIS8.get(t))return 0}
  return m0.apply(this,arguments)};
 const r0=ntReacts;ntReacts=function(g,u,e){const d=r0.apply(this,arguments);if(u===WHO8&&ERR8&&!d.h8){d.h8=1;if(R8()<ERR8){d.forgot=true;d.late=9}}return d}}
drivePlayer=function(g,b,o){
  const p=g.player;if(!p.alive||!b.combat)return;
  {const j=g.night?.cast;if((ERR8||SKIP)&&j?.kind==='king'&&!j.h9){j.h9=1;if(R8()<ERR8||SKIP?.includes('king'))Object.defineProperty(j,'mine',{get:()=>false,set(){}})}}
  if(['wolf','stone'].includes(g.night?.cast?.kind))dutyHold(p);
  botAI(g,p,TICK);if(g.tick%30===0&&g.khDuty)khRaidActive(g);const n=g.night;
  if(g.t-b.combatT>1&&!(p.cds[p.sk[SK_SLOTS]]>0)&&(b.mob!=='nt_dragon'||roleOf(p)==='tank'||n?.stage===1&&b.hp>b.hpMax*.86||n?.stage===4))g.input.press.push(SK_SLOTS);
  if(o.play==='still'){p.mx=p.my=0;const R=CLS[p.cls].auto?.melee?p.r+MELEE_R-6:CLS[p.cls].rng-20;if(dist(p,b)-b.r>R&&!p.cast)moveTo(p,b.x,b.y,b.r+R-4)}
  g.input.mx=p.mx;g.input.my=p.my;
};
function one8(o){
  clean8();const {dg,boss,gear,heroic=true,cls='mage',ti=2,i,master=6,core=1,comt=1,err=.12,up=0}=o;
  reseed(1000+i*37);team(dg,{heroic,gear,crewGear:o.crew||gear,cls,ti});CH.crewMem={};delete CH.khReview;
  const a=khOrangeId(cls,ti),c=khOrangeComId(cls);CH.khOrT={};
  if(core){const s=khEquipSlot(CH,ITEM[a]);CH.eq[s]=a;CH.khOrT[a]=core}if(comt){const s=khEquipSlot(CH,ITEM[c]);CH.eq[s]=c;CH.khOrT[c]=comt}
  // up：队友也带进阶橙（毕业队）
  if(up){const W=SAVE.soc;for(const m of CH.meetStone['10_0'])if(m&&!m.self){const p=khBotProfile(CH,m.id,m.n,m.c,m.r,40),k=p.key?CH.khCrewGear[p.key]:p.p.kit;k.path={core:up,common:up>1?up-1:1}}}
  if(o.cup&&!up)for(const m of CH.meetStone['10_0'])if(m&&!m.self){const p=khBotProfile(CH,m.id,m.n,m.c,m.r,40),k=p.key?CH.khCrewGear[p.key]:p.p.kit;k.path={core:o.cup,common:0}}
  const seed=45119+i*1911;reseed(seed);const g=startRaid(dg,boss,seed,{heroic,master}),b=toBoss(g,boss);
  if(o.pace)g.landPace=o.pace;R8=mkRng(seed*7+3);MIS8=new WeakMap();WHO8=g.player;ERR8=err;SKIP=o.skip||null;WHY8={};
  if(o.press!=null){for(const id of ['youdu','tianqing','night'])for(const row of KH_RAID_BALANCE[id])for(const q in row)if(Array.isArray(row[q]))row[q][3]=o.press}
  if(o.hp){b.hpMax=Math.round(b.hpMax*o.hp);b.hp=b.hpMax}const K=o.k;if(K)for(const u of g.units)if(u.khRaidTune){u.khRaidTune=[u.khRaidTune[0],u.khRaidTune[1]*K[1],u.khRaidTune[2]*K[2]];if(K[0]!==1&&boss!=='nt_dragon'){u.hpMax=Math.round(u.hpMax*K[0]);u.hp=u.hpMax}}
  const LH=new Map(),KB={},DT={};const D0=new Map(g.party.map(u=>[u.id,u.dmg]));pull(g,b);for(let k=0;k<60&&!b.combat;k++){tickG(g);crewEvents(g);g.ev.length=0}
  if(o.rage&&g.khDuty?.rage)g.khDuty.rage.limit*=o.rage;
  let str=[],enr=0;const DL=[];const r=battle(g,b,{play:o.play||'bot',onTick:g=>{if(o.ord){const k9=g.khTips?.duty===g.khDuty&&g.khDuty?khTacticChoices(g)[0]:null;if(g.x9k!==k9?.ticket){g.x9k=k9?.ticket;g.x9at=g.t+(o.ord>1?.43:.43+R8()*1.2)}if(g.x9k&&g.t>=g.x9at&&khTacticUse(g,k9)){g.x9k=null;g.x9n=(g.x9n||0)+1}}const L9=g.bp?.landPlan;if(L9)g.x9=L9.stats;if(o.offdie&&!g.xd&&g.t-b.combatT>o.offdie){g.xd=1;const v=g.tanks.find(u=>u.alive&&u!==g.player&&u.id!==b.target)||g.tanks.find(u=>u!==g.player);if(v)kill(g,v,b)}},onEv:e=>{if(e.k==='dmg'&&g.byId[e.t]?.team===0){const nn=e.n||g.byId[e.s]?.mob||'普攻';LH.set(e.t,nn);if(g.t-b.combatT<(o.till||999))DT[nn]=(DT[nn]||0)+e.v/g.byId[e.t].hpMax/10}if(e.k==='die'&&g.byId[e.u]?.team===0){const q=LH.get(e.u)||'?';KB[q]=(KB[q]||0)+1}if(e.k==='die'&&g.byId[e.u]?.team===0&&DL.length<4)DL.push(Math.round(g.t-b.combatT)+(e.u===g.player.id?'我':'')+roleOf(g.byId[e.u])[0]+':'+(e.n||''));if(e.k==='khShockWarning'||e.k==='bpWipe')str.push((e.reason||e.why).split(' · ')[0]+'@'+Math.round(g.t-b.combatT))}});
  return {tag:o.tag||'',b:boss,h:heroic?1:0,k:cls+ti,g:gear,i,m:master,w:r.win?1:0,t:r.t,hp:r.hp,d:r.deaths,why:r.reason==='团灭'&&g.bpWhy||r.reason,s:g.bp?.strikes||0,str:str.slice(0,4),dl:DL,sk:SKIP?Object.keys(WHY8).join():undefined,f:g.night?.faults,nm:g.night?.miss,ds:g.night?.drake?.stats,lp:g.x9||undefined,xd:g.xd,on:g.x9n,cn:g.party.filter(u=>u!==g.player&&u.flags?.khOrT>=1).length,kb:o.kb?KB:undefined,dt:o.kb?Object.fromEntries(Object.entries(DT).sort((x,y)=>y[1]-x[1]).slice(0,9).map(([k,v])=>[k,+v.toFixed(2)])):undefined,cs:g.night?.court?.stats,pd:r.pdead,left:Math.round((g.khDuty?.rage?.limit||0)-r.t),dead:r.dead.length,err:r.err||undefined,nan:r.nan||undefined,cil:+avg(g.party.filter(u=>u!==g.player).map(u=>u.il||0)).toFixed(1),dps:Math.round(g.party.reduce((s,u)=>s+u.dmg-D0.get(u.id),0)/Math.max(1,r.t)),hpM:b.hpMax,up:g.party.filter(u=>u.flags?.khOrT>=2).length};
}
for(const c0 of A8.cells){const c={...A8.com,...c0},[f,e]=c.n||[0,1];for(let i=f;i<e;i++){try{out(JSON.stringify(one8({...c,i})))}catch(x){out(JSON.stringify({tag:c.tag,b:c.boss,i,fail:String(x.stack||x).slice(0,400)}))}}}
