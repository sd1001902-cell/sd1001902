// 漆玉石庭独立试玩。移动、发招、命中都以脚点间穿过的实心格为准。
function jadeSightOn(g){return g?.dgId==='xuangong'&&g.tw?.jade}
function jadeSight(g,a,b){
  return !jadeSightOn(g)||a===b||!!(a&&b&&twFree(g,...plane(a),...plane(b)))
}
function jadeAllowed(g,u,t){
  if(!jadeSightOn(g))return true;
  if(!t?.alive||t.reset||!jadeSight(g,u,t))return false;
  return !(u.team===0&&u!==g.player&&t.team===1&&jadeCovering(g)&&!jadeSight(g,g.player,t))
}

// 已离手的箭从当前位置检查本帧行程，不能因为射手随后退到墙后而消失。
function jadeFlight(g,p,t,d,step){
  if(!jadeSightOn(g))return true;
  const k=d<=step+t.r*.6?1:step/d;
  return twFree(g,...plane(p),p.x+(t.x-p.x)*k+SX,(p.y+(t.y-p.y)*k)*KY+SY)
}
function jadeDamage(g,u,t,o){
  if(!jadeSightOn(g)||!u||!t||u.team===t.team)return true;
  // 已经命中的持续效果按原时长跳伤。地面技、弹道、宠物各自检查实际来源。
  if(o?.khPeriodic||o?.periodic||o?.khEcho||o?.ksAff||o?.jadeImpact||o?.av)return true;
  return jadeSight(g,o?.khFang&&u.pet?u.pet:u,t)
}

// 幽鴳只给这场战斗中看得见、够得着的伤员读条。起手即锁定，不能隔墙换人。
function jadePatient(g,e){
  let pick=null,lowest=.7;
  for(const u of g.units){
    if(u.team!==1||!u.combat||!u.alive||u.reset||u.hp>=lowest*u.hpMax)continue;
    if(dist(e,u)-u.r>e.def.ranged||!jadeSight(g,e,u))continue;
    pick=u;lowest=u.hp/u.hpMax
  }
  return pick
}
function jadeRead(g,e,c){
  if(!jadeSightOn(g)||c?.id!=='cast'||!c.ab)return true;
  const t=g.byId[c.tid];
  if(jadeAllowed(g,e,t)&&(!e.def.ranged||dist(e,t)-t.r<=e.def.ranged)&&
    (c.ab.eff!=='heal'||t.combat&&t.team===1))return true;
  // 丢失视线只取消本次读条，不能算作打断、清仇恨或触发回位。
  if(g.intr?.eid===e.id)g.intr=null;
  e.bc=null;e.act='';return false
}

// 黑水鼍的扑水在起手时截到第一堵墙。预警、冲刺和判定共用同一个长度。
function jadeLine(g,e,ang,len){
  const [x,y]=plane(e),dx=dcos(ang),dy=dsin(ang)*KY;
  const open=d=>twFree(g,x,y,x+dx*d,y+dy*d);
  if(open(len))return len;
  let a=0,b=len;
  for(let n=0;n<12;n++){
    const m=(a+b)/2;if(open(m))a=m;else b=m
  }
  return a
}

// 点地与摇杆后撤时先把队友带回玩家一侧。掩体等待期间仍能处理绕到眼前的敌人。
function jadeCovering(g){
  return jadeSightOn(g)&&g.pull&&g.player.alive&&
    (g.tw.cover?.until>g.t||g.tw.destination?.wasFighting||Math.hypot(g.input.mx,g.input.my)>.05)
}
function jadeGuardable(g,u,e){
  return e.team===1&&e.combat&&e.alive&&!e.reset&&dist(g.player,e)-e.r<=156&&
    jadeSight(g,g.player,e)&&jadeSight(g,u,e)
}
function jadeHolding(g,u){
  if(u.team!==0||!jadeCovering(g))return false;
  const p=g.player;
  if(g.tw.destination?.wasFighting||Math.hypot(g.input.mx,g.input.my)>.05)return true;
  if(u!==p&&(dist(u,p)>114||!jadeSight(g,u,p)))return true;
  return !g.units.some(e=>jadeGuardable(g,u,e))
}
function jadeGuide(g,u){
  if(!jadeSightOn(g)||!u.alive)return false;
  function walk(to,stop){
    u.mx=u.my=0;twMove(g,u,...plane(to),stop);return true
  }
  if(u.team===1){
    if(u.reset){
      const home={x:u.hx,y:u.hy};
      if(!jadeSight(g,u,home)){walk(home,6);u.mx*=1.7;u.my*=1.7}
      return true
    }
    if(!u.combat||u.stun>0||u.bc||u.dash||u.kb||hasBuff(u,'root'))return true;
    // 直接沿用本帧 mobAI 选中的仇恨、嘲讽或追猎目标。隔墙也不能跳过近身绕行。
    const to=g.byId[u.jadeTarget||u.target];
    if(to?.alive&&!jadeSight(g,u,to))walk(to,5);
    return true
  }
  if(!g.pull||u.stun>0||u.dash||u.kb)return false;
  if(u.cast?.tid&&!jadeAllowed(g,u,g.byId[u.cast.tid]))cancelCast(g,u);
  if(u===g.player&&(g.manual||g.tw.destination||Math.hypot(g.input.mx,g.input.my)>.05))return false;
  if(jadeHolding(g,u)){
    u.mx=u.my=0;
    if(u!==g.player&&(dist(u,g.player)>72||!jadeSight(g,u,g.player))){
      if(u.cast)cancelCast(g,u);
      walk(g.player,48)
    }
    return true
  }
  if(u.cast||u.ai?.dz)return true;
  if(roleOf(u)==='heal'){
    const low=g.party.filter(p=>p.alive&&p.hp<p.hpMax*.8)
      .sort((a,b)=>a.hp/a.hpMax-b.hp/b.hpMax)[0];
    if(low&&(!jadeSight(g,u,low)||dist(u,low)>HEAL_RANGE-20))return walk(low,HEAL_RANGE-35)
  }
  const t=g.byId[u.target];
  if(jadeCovering(g)&&t&&!jadeGuardable(g,u,t)){u.mx=u.my=0;return true}
  if(t?.alive&&t.combat&&t.team===1&&!jadeSight(g,u,t))return walk(t,5);
  return false
}
