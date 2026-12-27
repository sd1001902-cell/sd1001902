// 只调整本局守卫实例，招式、预警、伤害和控制仍按原生 mobAI 执行。
function ydElitesInit(g) {
  // 死亡六秒后单位会离开 units。重整时仍用进场时的守卫名单，防止跳怪被算成清场。
  const groups = g.ydElites?.groups || {};
  const group = order => groups[order] || (groups[order]=g.units.filter(e => e.team === 1 && e.pk?.o === order));
  const gate = group(1).find(e => e.mob === 't_menghuai');
  const court = group(6), chief = court.find(e => e.mob === 't_mafu');
  const state = g.ydElites = {groups,gate,court,patrol:group(2),dogs:group(8),pull:null,spent:false};
  state.tasks = [
    ['ydFreed',court,state.dogs,'囚徒获救，风穴猎犬已被引走','断枷刑场的囚徒获救'],
    ['ydWinch',group(11),group(13),'风眼逆转，黑羽驿守军被吹散','风眼已逆转'],
    ['ydMask',group(16),group(19),'戴上空面具，供膳仓守卫让路','已取得空面具']
  ];
  state.store = group(19);
  state.convoy = group(21);
  // 团灭后保留存活怪物的原实例，重复初始化不叠加倍率，不复活已杀死的守卫。
  function elite(e, name, hp, pow) {
    if (!e || e.ydTuned) return;
    e.ydTuned = true;
    e.name = name;
    e.elite = 1;
    const ratio = e.hp / e.hpMax;
    e.hpMax = Math.round(e.hpMax * hp);
    e.hp = Math.round(e.hpMax * ratio);
    e.pow *= pow;
  }
  elite(gate,'哨兵·孟槐',2.61,1.55);
  if (gate) gate.prio = 2;
  elite(chief,'狱吏·马腹',2.05,1.8);
  // 两只土蝼分时冲锋，保留抵角的瞄准、红线、躲避及伤害判定。错开第一次出招后重试沿用。
  const flanker = court.filter(e => e.mob === 't_tulou')[1];
  const charge = flanker?.abil.find(ab => ab.a.k === 'line');
  if (charge && !flanker.ydTuned) {
    flanker.ydTuned = true;
    charge.a = {...charge.a, first:5.4, pick:'far'};
    charge.t = charge.a.first;
  }
  function retime(e,k,params) {
    const ab=e?.abil.find(a=>a.a.k===k);
    if (!ab || ab.ydTimed) return;
    ab.ydTimed=true;
    ab.a={...ab.a,...params};
    ab.t=ab.a.first;
  }
  // 两次抵角一前一后，先冲远程再冲当前目标。
  const horns=group(11).filter(e=>e.mob==='t_tulou');
  elite(horns[0],'逆风卫·土蝼',2.65,1.65);
  retime(horns[0],'line',{pick:'far',first:2.8,len:345,cd:8.5});
  retime(horns[1],'line',{first:5.5});
  // 面具守卫先逼开近战，第二只随后接小范围竖毛。
  const masks=group(16).filter(e=>e.mob==='t_menghuai');
  elite(masks[0],'覆面匠·孟槐',2.35,1.65);
  retime(masks[0],'pbaoe',{first:3.6,r:150,wind:1.7,cd:9});
  retime(masks[1],'pbaoe',{first:6.6});
  // 供膳仓的那父提前扫尾。主坦可以把扇面朝外拉，或者上一层拿面具绕过整队。
  const warden=group(19).find(e=>e.mob==='t_nafu');
  elite(warden,'押粮官·那父',2.45,1.7);
  retime(warden,'cone',{first:3.2,range:215,half:1.05,wind:1.6,cd:9.5});
  // 三道关隘各有一名头领，其余巡逻兵不叠加属性。近战预警留出桥上的退路。
  const drum=group(10.5),mirror=group(14.4),kiln=group(19.6);
  elite(drum[0],'擂鼓将·马腹',1.7,1.4);
  retime(drum[0],'pbaoe',{first:2.5,wind:1.7,r:134,cd:9});
  retime(drum[2],'line',{first:5.3,len:280,wind:1.4});
  elite(mirror[0],'照影师·合窳',3.6,1.45);
  retime(mirror[0],'cast',{first:3.2,cast:2.4,cd:9});
  retime(mirror[1],'pbaoe',{first:2.7});
  retime(mirror[2],'pbaoe',{first:5.8});
  elite(kiln[0],'监火官·那父',2.5,1.55);
  retime(kiln[0],'cone',{first:1.8,wind:1.8,range:195,half:.85,cd:8.5});
  retime(kiln[1],'pbaoe',{first:4.8});
  for (const [flag,,targets] of state.tasks) if(g[flag])ydWithdraw(targets);
  if(g.ydSupply)ydWithdraw(state.convoy);
}
function ydCleared(team){
  return team.length>0&&team.every(e=>!e.alive&&!e.m7dd)
}
function ydWithdraw(team){
  // 整组撤退，不在交战中删怪。没有实际击杀和战利品。
  if(team.some(e=>e.alive&&(e.combat||e.reset)))return false;
  let moved=false;
  for(const e of team)if(e.alive){m7Gone(e);moved=true}
  return moved
}
function ydStoreReady(g){
  if(g.state!=='play'||g.ydSupply||!g.gates[3]||g.seal||!g.player.alive||g.player.swal>0)return false;
  const unit=g.ydElites.store;
  return ydCleared(unit)||(g.ydMask&&unit.every(e=>!e.alive))
}
function ydCanCut(g){
  if(!ydStoreReady(g))return false;
  const p=g.player,[x,y]=ydNodes.store;
  return (p.x-x)**2+(p.y-y)**2<=175**2&&!p.cast&&!p.dash&&!p.kb&&!(p.stun>0)&&!g.input.pull&&!raidFighting(g)
}
function ydAction(g){
  if(!ydCanCut(g))return null;
  return {label:'斩断粮索',run(){
    if(!ydCanCut(g))return false;
    g.ydSupply=true;g.ydDirty=true;
    ydNote(g,ydWithdraw(g.ydElites.convoy)?'粮索已断，运鼎长廊的巡逻队撤退':'粮索已断，供膳中止');
    return true
  }}
}
function ydElitesTick(g, dt) {
  const s = g.ydElites;
  if (!s || g.state !== 'play') return;
  for(const [flag,guards,targets,linked,finished] of s.tasks){
    if(!g[flag]&&ydCleared(guards)){
      g[flag]=true;g.ydDirty=true;
      ydNote(g,ydWithdraw(targets)?linked:finished)
    }else if(g[flag]&&targets.some(e=>e.alive)){
      if(ydWithdraw(targets))ydNote(g,linked)
    }
  }
  if(g.auto&&!g.ydSupply&&g.gates[3])ydAction(g)?.run();
  const guard = s.gate;
  if (!guard?.alive || !guard.combat || guard.reset || g.seal) {
    s.pull = null;
    return;
  }
  const aid = s.patrol.find(e => e.alive && !e.reset && !e.combat);
  if (aid && g.landForces && !khForceCanPull(g,aid)) { s.pull=guard.combatT; s.spent=true; return }
  if (s.pull !== guard.combatT) {
    s.pull = guard.combatT;
    s.spent = !aid;
    if (aid) ydNote(g,'先杀孟槐，11秒后它会鸣哨求援');
  }
  if (s.spent) return;
  if (!aid) { s.spent = true; return }
  const elapsed = g.t - s.pull;
  if (elapsed < 11 - 1e-7) return;
  // 11 秒时开始鸣哨，持续控到第 12 秒可以打断。短晕不会碰巧让巡逻整场失效。
  if (guard.stun > 0 && elapsed < 12 - 1e-7) return;
  s.spent = true;
  if (guard.stun > 0) {
    ydNote(g,'孟槐受控，鸣哨被阻止');
    return;
  }
  // 只拉现有巡逻兵，不召出分身，不把先打掉的巡逻兵刷回来。
  engage(g, aid, g.tank?.alive ? g.tank : g.party.find(u => u.alive));
  if (aid.combat) ydNote(g,'哨声响起，那父从侧翼赶来');
}
