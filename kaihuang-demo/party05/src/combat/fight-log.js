// 按实际接敌切分统计。长图共用一关，十人地图的 pull 常驻，二者都不能用作开战信号。
// 只跟随本局对象存活。不要把快照塞进单位、存档或整趟来源账本。
const ledRuns = new WeakMap();
function ledSnapshot(g) {
  const base = {};
  for (const u of g.party) {
    const a = g.led?.m[u.id];
    base[u.id] = { joined:u.joinT, dmg:u.dmg, heal:u.heal, ab:a?.ab||0,
      d:{...a?.d}, h:{...a?.h}, mis:{...u.mis} };
  }
  if (g.ks) base.affDamage = g.ks.affDamage || 0;
  return base;
}
function ledRunLog(g) {
  let log=ledRuns.get(g);
  if(!log)ledRuns.set(g,log={seq:0,history:[]});
  return log;
}
function ledEngaged(g,e) {
  const log=ledRunLog(g);
  if (!log.live) {
    log.live = {n:++log.seq, at:g.t, name:e.name||g.stage?.n||'小怪',
      base:log.opening||ledSnapshot(g)};
  }
  if (e.kind==='boss'||e.arena) log.live.name=e.name||g.stage?.n||'首领';
}
function ledFinish(g,reason) {
  const log=ledRuns.get(g), f=log?.live;
  if (!f) return;
  const m=ledSnapshot(g);
  // 狂暴等整队阵亡可能提前结束这一拍，尚未来得及记错。只补封存的副本，避免重复评价。
  if(g.state==='wipe')for(const e of g.ev){
    if(e.k==='die'&&!e.sk&&m[e.u])m[e.u].mis.die=(m[e.u].mis.die||0)+1;
  }
  const party=g.party.map(u=>({
    id:u.id, name:u.name, cls:u.cls, fac:u.fac, role:u.role, flags:{...u.flags},
    joinT:u.joinT, dmg:u.dmg, heal:u.heal, mis:m[u.id].mis
  }));
  const byId=Object.fromEntries(party.map(u=>[u.id,u]));
  f.end=g.t; f.reason=reason;
  f.view={t:g.t,party,byId,player:byId[g.player.id],led:{m},ks:g.ks?{affDamage:m.affDamage}:null};
  log.live=null;
  log.history.push(f);
  if(log.history.length>60)log.history.shift();
}
function ledAfterTick(g) {
  if (!ledRuns.get(g)?.live) return;
  if (g.state==='wipe') ledFinish(g,g.khRetreat?'撤退':'团灭');
  else if (g.state!=='play'||!g.units.some(e=>e.team===1&&e.alive&&e.combat&&!e.reset)) ledFinish(g,'脱战');
}
if (typeof engage==='function') {
  const original=engage;
  engage=function(g,e){
    const first=g.led&&!e.combat;
    const r=original.apply(this,arguments);
    if (first&&e.combat) ledEngaged(g,e);
    return r;
  }
}
if (typeof retryStage==='function') {
  const original=retryStage;
  retryStage=function(g) {
    ledFinish(g,g.state==='wipe'&&!g.khRetreat?'团灭':'撤退');
    return original.apply(this,arguments);
  }
}
