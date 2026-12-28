// 接在 raid.js 后。同一批队友，只换玩家主修。ARG={cells:[{dg,boss,gear,specs:[..],n:[a,b],core,com,play,twin,master,err,crewGear,up}],kd:{}}
loadGame();const A8=JSON.parse(ARG),DISK8=[...disk.entries()];
for(const c in A8.kd||{})A8.kd[c].forEach((v,i)=>{if(v!=null)KH_DAMAGE[c][i]=v});
const clean8=()=>{disk.clear();for(const [k,v] of DISK8)disk.set(k,v);reseed(4111);loadGame();G=null};
const fixW=(ch)=>{const g=ch.eq.weapon;if(/khlegend/.test(g)){const h=ITEM[g].heroic,id='set3_'+ch.cls+'_weapon';ch.eq.weapon=h?khHeroItemId(id):id}return ch};
{const k0=kit;kit=function(key,c,sp){return fixW(k0(key,c,sp))}}
{const o0=outfit;outfit=function(k,c,t){const h=k==='H1'||k==='H2',ch=o0(h?'T'+k[1]:k,c,t);
  if(h)for(const s in ch.eq){const id=khHeroItemId(ch.eq[s]);if(ITEM[id])ch.eq[s]=id}
  const w=ch.eq.weapon;if(/khlegend/.test(w)){const id='set3_'+c+'_weapon';ch.eq.weapon=k==='H3'?khHeroItemId(id):id}return ch}}
let ERR8=0,R8=()=>0,MIS8=new WeakMap(),WHO8=null;
{const m0=mechDuty;mechDuty=function(g,u){
  if(u!==WHO8||!ERR8||!g.raid)return m0.apply(this,arguments);
  if(g.night?.drake)return m0.apply(this,arguments);
  const t=raidCrewTask(g,u);
  if(t&&typeof t==='object'){if(!MIS8.has(t))MIS8.set(t,R8()<ERR8);if(MIS8.get(t))return 0}
  return m0.apply(this,arguments)};
 const r0=ntReacts;ntReacts=function(g,u,e){const d=r0.apply(this,arguments);if(u===WHO8&&ERR8&&!d.h8){d.h8=1;if(R8()<ERR8){d.forgot=true;d.late=9}}return d}}
drivePlayer=function(g,b,o){
  const p=g.player;if(!p.alive||!b.combat)return;const n=g.night;
  if(g.tick%30===0&&g.khDuty)khRaidActive(g);
  if(o.play==='auto'){g.auto=true;g.input.mx=g.input.my=0;return}
  if(['wolf','stone'].includes(n?.cast?.kind))dutyHold(p);
  botAI(g,p,TICK);
  if(g.t-b.combatT>1&&!(p.cds[p.sk[SK_SLOTS]]>0)&&(b.mob!=='nt_dragon'||roleOf(p)==='tank'||n?.stage===1&&b.hp>b.hpMax*.86||n?.stage===4))g.input.press.push(SK_SLOTS);
  g.input.mx=p.mx;g.input.my=p.my;
};
const BASE={dps:['mage',2],tank:['warrior',0],heal:['paladin',1]};
function setOr(ch,cls,ti,core,com){ch.khOrT={};const a=khOrangeId(cls,ti),c=khOrangeComId(cls);
  if(core){ch.eq[khEquipSlot(ch,ITEM[a])]=a;ch.khOrT[a]=core}if(com){ch.eq[khEquipSlot(ch,ITEM[c])]=c;ch.khOrT[c]=com}}
function oneB(o){
  clean8();const {dg,boss,gear,heroic=true,key,i,master=10,core=1,com=1,play='bot',up=1}=o;const cls=key.slice(0,-1),ti=+key.slice(-1),role=TREE[cls][ti].role||'dps';
  const [bc,bt]=BASE[role];reseed(1000+i*37);const T=team(dg,{heroic,gear,crewGear:o.crewGear||gear,cls:bc,ti:bt});
  const CG=CH.khCrewGear,MS=CH.meetStone;let twin=null;
  const ch=outfit(gear,cls,ti);ch.name='检查员';ch.khCrewGear=CG;ch.meetStone=MS;ch.crewMem={};setOr(ch,cls,ti,core,com);
  if(o.twin){twin=T.B.find(m=>m&&!m.self&&(TREE[m.c][m.sp].role||'dps')===role&&(o.twin===true||1));twin.c=cls;twin.sp=ti;twin.r=ch.race;
    if(twin.id!==undefined)delete twin.id;twin.n='双子'}
  SAVE.chars.length=0;addChar(ch);CH=ch;
  for(const m of MS['10_0'])if(m&&!m.self){const p=khBotProfile(CH,m.id,m.n,m.c,m.r,40);let k=p.key?(CH.khCrewGear||={})[p.key]:p.p.kit;
    if(m===twin){const e=outfit(gear,cls,ti);k={eq:e.eq,lv:40,log:[],seen:[]};if(p.key)CH.khCrewGear[p.key]=k;else p.p.kit=k}
    if(k&&up)k.path={core:m===twin?core:up,common:m===twin?com:up}}
  const seed=45119+i*1911;reseed(seed);const g=startRaid(dg,boss,seed,{heroic,master}),b=toBoss(g,boss);
  R8=mkRng(seed*7+3);MIS8=new WeakMap();WHO8=g.player;ERR8=o.err||0;
  pull(g,b);for(let k=0;k<60&&!b.combat;k++){tickG(g);crewEvents(g);g.ev.length=0}
  const D0=new Map(g.party.map(u=>[u.id,[u.dmg,u.heal]])),p=g.player,tw=twin&&g.party.find(u=>u.name==='双子');
  const team20={};let d20=null,t20=0,tk=0,tkA=0,tkT=0,sk=0;const TK=new Map();
  const r=battle(g,b,{play,onEv:e=>{if(e.k==='dmg'&&g.byId[e.t]?.team===0){const v=e.v+(e.abs||0);TK.set(e.t,(TK.get(e.t)||0)+v);}if(e.k==='sk'&&e.u===p.id)sk++},
    onTick:()=>{if(d20===null&&b.hp<b.hpMax*.2){d20=new Map(g.party.map(u=>[u.id,u.dmg]));t20=g.t}}});
  const T1=Math.max(1,r.t),dp=u=>Math.round((u.dmg-D0.get(u.id)[0])/T1),lo=u=>d20&&g.t-t20>3?Math.round((u.dmg-d20.get(u.id))/(g.t-t20)):null;
  const rows=g.party.map(u=>({me:u===p?1:0,tw:u===tw?1:0,k:u.cls+(u.flags.khBranch?u.flags.khBranch-1:u.tree),d:dp(u),lo:lo(u),h:Math.round((u.heal-D0.get(u.id)[1])/T1),tk:Math.round((TK.get(u.id)||0)/T1),hp:u.hpMax,a:u.alive?1:0,il:u.il||u.gear?.il,o:(u.flags.khOrT||0)+''+(u.flags.khOrComT||0)}));
  return {tag:o.tag||'',play,dg,b:boss,h:heroic?1:0,key,g:gear,i,w:r.win?1:0,t:r.t,hp:r.hp,dn:r.deaths,pd:r.pdead,why:r.reason,loT:d20?+(g.t-t20).toFixed(0):0,rows,sk,err:r.err||undefined,nan:r.nan||undefined};
}
for(const c of A8.cells){const [f,e]=c.n||[0,1];for(const key of c.specs)for(let i=f;i<e;i++){try{out(JSON.stringify(oneB({...c,key,i})))}catch(x){out(JSON.stringify({tag:c.tag,b:c.boss,key,i,fail:String(x.stack||x).slice(0,400)}))}}}
