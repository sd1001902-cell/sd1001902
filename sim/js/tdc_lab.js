// 造一场英雄首领战，把血量钉在交接线上，按场景干预坦克，看交接怎么结算
const RD={t:'youdu',q:'tianqing',n:'night'};
const dgOf=id=>id.startsWith('tq_')?'tianqing':id.startsWith('nt_')?'night':'youdu';
const GEAR={youdu:'T1',tianqing:'T2',night:'T3'};
function mkScene(id,o={}){
  const dg=dgOf(id);reseed(1000+(o.i||0)*37);
  team(dg,{gear:o.gear||GEAR[dg],crewGear:o.gear||GEAR[dg],cls:o.cls||'mage',ti:o.ti??2,heroic:o.heroic!==false});
  const seed=45119+(o.i||0)*1911;reseed(seed);
  const g=startRaid(dg,id,seed,{heroic:o.heroic!==false,master:o.master??12}),b=toBoss(g,id);
  pull(g,b);for(let k=0;k<60&&!b.combat;k++){tickG(g);crewEvents(g);g.ev.length=0}
  return {g,b,dg,id};
}
const jobOf=g=>g.night?.drake?g.night.drake.relay&&{k:'fang',q:g.night.drake.relay}:g.night?.court?.trial?{k:'court',q:g.night.court.trial}:g.bp?.landPlan?.sky?.job?{k:'sky',q:g.bp.landPlan.sky.job}:g.bp?.landPlan?.cadence?.job?{k:'yd',q:g.bp.landPlan.cadence.job}:g.bp?.landPlan?.rupture?{k:'rup',q:g.bp.landPlan.rupture}:null;
const statOf=g=>g.night?.drake?.stats||g.night?.court?.stats||g.bp?.landPlan?.stats||{};
const allU=g=>g.bp?.all||[g.boss];
function holdHp(g,b,f){const s=g.bp;const list=s?.all||[b];for(const u of list)if(u.alive&&u.hp<u.hpMax*f)u.hp=Math.round(u.hpMax*f)}
function setHp(g,b,f){const s=g.bp;const list=s?.all||[b];for(const u of list)if(u.alive)u.hp=Math.round(u.hpMax*f)}
