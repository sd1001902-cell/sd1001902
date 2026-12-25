/* 接在 raid.js 后面。同一场团本，量玩家：走动时间、读条被打断、空转、够不着；free=1 时玩家原地输出、不吃伤害（上限）。
   ARG={gear,core,specs:[[cls,ti]],dgs:[[dg,[boss]]],n:[0,2],free:[0,1]} */
const M0=JSON.parse(ARG);loadGame();const DK=[...disk.entries()];
const cl=()=>{disk.clear();for(const [k,v] of DK)disk.set(k,v);reseed(4111);loadGame();G=null};
let FREE=0,ST=null,WHY='',HOLD=0;
{const c0=castSk;castSk=function(g,u){if(HOLD&&u===g.player)return 'cd';return c0.apply(this,arguments)};
 const d0=dealDmg;dealDmg=function(g,s,t){if(FREE&&t===g.player)return 0;return d0.apply(this,arguments)};
 const wrap=(f,n)=>function(g,u){const x=u===g.player&&!FREE,a=x?[u.mx,u.my]:0,r=f.apply(this,arguments);if(x&&!WHY&&(n==='机制'?r===1||(u.mx||u.my)&&r:u.mx!==a[0]||u.my!==a[1]))WHY=n;return r};
 mechDuty=wrap(mechDuty,'机制');escapeZone=wrap(escapeZone,'躲圈');botPos=wrap(botPos,'站位')}
function free(g,p,b){HOLD=1;botAI(g,p,TICK);HOLD=0;p.mx=p.my=0;g.input.mx=g.input.my=0;p.stun=0;const t=g.byId[p.target]?.alive?g.byId[p.target]:b,foes=g.units.filter(e=>e.team===1&&e.alive&&e.combat);if(!t?.alive)return;
 const near=CLS[p.cls].auto?.melee,d=dist(p,t)-t.r;if(!p.dash&&(near?d>p.r+MELEE_R*.6:d>CLS[p.cls].rng-30)){const a=Math.atan2(p.y-t.y,p.x-t.x),q=t.r+(near?p.r+8:200);p.x=p.px=t.x+Math.cos(a)*q;p.y=p.py=t.y+Math.sin(a)*q}
 botAct(g,p,t,foes,true);if(g.t-b.combatT>1&&!(p.cds[p.sk[SK_SLOTS]]>0))g.input.press.push(SK_SLOTS)}
drivePlayer=function(g,b){const p=g.player;if(!p.alive||!b.combat)return;WHY='';if(FREE){free(g,p,b);return}if(['wolf','stone'].includes(g.night?.cast?.kind))dutyHold(p);
  botAI(g,p,TICK);if(g.tick%30===0&&g.khDuty)khRaidActive(g);const n=g.night;
  if(g.t-b.combatT>1&&!(p.cds[p.sk[SK_SLOTS]]>0)&&(b.mob!=='nt_dragon'||n?.stage===1&&b.hp>b.hpMax*.86||n?.stage===4))g.input.press.push(SK_SLOTS);
g.input.mx=p.mx;g.input.my=p.my};
const cc0=cancelCast;cancelCast=function(g,u){if(HOLD&&u===g.player)return;if(ST&&u===g.player&&u.cast){ST.cut++;ST.cutT+=u.cast.t;ST.cuts[u.cast.id]=(ST.cuts[u.cast.id]||0)+1}return cc0.apply(this,arguments)};
for(const c9 of M0.cells||M0.specs.flatMap(([c,t])=>M0.dgs.flatMap(([d,bs])=>bs.map(b=>({cls:c,ti:t,dg:d,boss:b})))))for(const fr of M0.free||[0,1])for(let i=(c9.n||M0.n)[0];i<(c9.n||M0.n)[1];i++){const {cls,ti,dg,boss}=c9,gear=c9.gear||M0.gear,core=c9.core||M0.core;try{
  cl();FREE=fr;reseed(1000+i*37);team(dg,{heroic:true,gear,crewGear:gear,cls,ti});CH.crewMem={};delete CH.khReview;const a=khOrangeId(cls,ti),c=khOrangeComId(cls);CH.khOrT={};
  CH.eq[ITEM[a].slot]=a;CH.khOrT[a]=core;CH.eq[ITEM[c].slot]=c;CH.khOrT[c]=core;
  const seed=45119+i*1911;reseed(seed);const g=startRaid(dg,boss,seed,{heroic:true,master:6}),b=toBoss(g,boss);pull(g,b);for(let k=0;k<60&&!b.combat;k++){tickG(g);crewEvents(g);g.ev.length=0}
  const p=g.player,d0=p.dmg;ST={n:0,mv:0,mvD:0,stD:0,cut:0,cutT:0,cuts:{},why:{},idle:0,idleMv:0,far:0,sk:{},last:p.dmg};const s=ST,melee=!!CLS[cls].auto?.melee;let lx=p.x,ly=p.y;
  const r=battle(g,b,{onTick:g=>{if(!p.alive)return;s.n++;const mv=Math.hypot(p.x-lx,p.y-ly)>.3;lx=p.x;ly=p.y;const dd=Math.max(0,p.dmg-s.last);s.last=p.dmg;if(mv){s.mv++;const w=WHY||(p.dash?'冲刺':'其他');s.why[w]=(s.why[w]||0)+1;s.mvD+=dd}else s.stD+=dd;
    const t=g.byId[p.target],near=t?.alive&&t.team===1&&dist(p,t)-t.r<=(melee?p.r+MELEE_R:CLS[cls].rng);if(!near)s.far++;if(!p.cast&&!(p.gcd>0)){s.idle++;if(mv)s.idleMv++}
    for(const e of g.ev)if(e.k==='sk'&&e.u===p.id)s.sk[e.id]=(s.sk[e.id]||0)+1}});
  const T=s.n*TICK||1;ST=null;out(JSON.stringify({k:cls+ti,g:gear,b:boss,fr,i,w:r.win?1:0,t:r.t,pd:r.pdead,dps:Math.round((p.dmg-d0)/T),mv:+(s.mv/s.n).toFixed(3),mvd:Math.round(s.mvD/(s.mv*TICK||1)),std:Math.round(s.stD/((s.n-s.mv)*TICK||1)),far:+(s.far/s.n).toFixed(3),idle:+(s.idle/s.n).toFixed(3),cut:+(s.cut/T*60).toFixed(1),cutT:+(s.cutT/T).toFixed(3),cuts:s.cuts,why:Object.fromEntries(Object.entries(s.why).map(([k,v])=>[k,+(v/s.n*100).toFixed(1)])),sk:Object.fromEntries(Object.entries(s.sk).map(([k,v])=>[SK[k].n,+(v/T*60).toFixed(1)]))}))
}catch(x){out(JSON.stringify({k:cls+ti,b:boss,fail:String(x.stack||x).slice(0,300)}))}}
