// 触发只读场上血线和已经亮出的重击。AI 出手仍过正常的机制、打断、技能和公共冷却判定。
function khRescueNear(g,u,p){
  return p?.alive&&!(p.swal>0)&&!!u.belly===!!p.belly&&ntSameBank(g,u,p);
}
function khRescueBot(g,u){
  return khOrderBot(g,u)&&!(u.stun>0||u.kb||u.dash||u.ntMuteUntil>g.t);
}
function khRescueMarked(g,p){
  return g.bp?.id==='tq_chen'&&g.bp.red?.ids.has(p.id);
}
function khRescueCan(g,u,id){
  if(!u.sk.includes(id)||id==='p_prayer'&&u.flags.t_hexflame)return false;
  const hush=g.night?.cast;
  if(hush?.kind==='hush'&&g.t>=hush.go&&g.t<hush.until&&ntCanCount(id)&&
      hush.parts[u.id]?.num>=3&&!g.night.quiet?.some(m=>m.left>0&&dist(m,u)<=m.r))return false;
  if(SK[id].burst)return !(u.cds[id]>0)&&!khBurstLeft(g,u)&&u.sk[SK_SLOTS]===id;
  return (!(u.cds[id]>0)||khReady(g,id,u)?.bypass)&&u.res>=khSkillCost(g,u,id);
}
function khRescueHeavy(g,p){
  const a=g.bp?.landPlan,q=a?.cadence?.job||a?.sky?.job,v=g.night?.court?.trial,d=g.night?.drake;
  const soon=t=>t>=g.t-.1&&t-g.t<=2.7;
  return q?.tank===p&&soon(q.strike)||v?.u===p&&soon(v.at)||
    d?.relay?.from===p.id&&soon(d.relay.cut)||d?.windup?.id===p.id&&soon(d.windup.at);
}
function khQuickRescue(g,b,id,offer){
  if(!khOrderReady(g)||!b?.combat||g.khOrder?.rescue?.end>g.t)return;
  const allies=g.party.filter(p=>khRescueNear(g,g.player,p));
  const hurt=allies.filter(p=>!isTank(g,p)&&p.hp<p.hpMax*.5);
  const tanks=allies.filter(p=>isTank(g,p)&&
    (p.hp<p.hpMax*.31||p.hp<p.hpMax*.57&&khRescueHeavy(g,p)));
  const mass=hurt.length>=3||hurt.length>=2&&allies.length<=5;
  if(!mass&&!tanks.length)return;
  const healers=g.yd?.gaze||g.yd?.scream?[]:allies.filter(p=>roleOf(p)==='heal'&&khRescueBot(g,p));
  const aid=(u,p)=>dist(u,p)<=HEAL_RANGE&&(
    ['p_tide','p_hot','p_bell','p_bloom','pl_dawn','p_prayer'].some(k=>khRescueCan(g,u,k))||
    !p.shield&&['p_ward','pl_ward'].some(k=>khRescueCan(g,u,k))||
    !khRescueMarked(g,p)&&(['p_mend','pl_light'].some(k=>khRescueCan(g,u,k))||
      u.sk.includes('pl_light')&&khRescueCan(g,u,'pl_corona')));
  const tank=tanks.sort((a,b)=>a.hp/a.hpMax-b.hp/b.hpMax).find(p=>
    healers.some(u=>aid(u,p))||khRescueBot(g,p)&&
      ['w_wall','w_fort','w_reflect','pl_shield','pl_keep','pl_ward'].some(k=>khRescueCan(g,p,k)));
  if(tank){
    const hp=tank.hp/tank.hpMax;
    offer({key:'saveTank',kind:'tank',label:'重点保T',target:tank,
      hint:(tank===g.tank?'主坦 ':'副坦 ')+Math.ceil(hp*100)+'%',priority:hp<.21?85:hp<.31?80:67});
  }
  if(mass&&healers.some(u=>hurt.some(p=>aid(u,p)))){
    offer({key:'saveRaid',kind:'heal',label:'强抬团血',hint:hurt.length+'人低血',priority:hurt.length>=5?82:74});
  }
}
// 指挥期间治疗优先照顾自己可达的目标，转岸或出腹后不追旧目标。
function khRescuePatient(g,u){
  const q=g.khOrder?.rescue;
  if(!q||q.end<=g.t||!khRescueBot(g,u))return;
  if(q.key==='tank'){
    const p=g.byId[q.id];
    if(khRescueNear(g,u,p)&&p.hp<p.hpMax*.82)return p;
  }
  let best,ratio=.8;
  for(const p of g.party){
    if(!khRescueNear(g,u,p))continue;
    const hp=p.hp/p.hpMax+(q.key==='heal'&&isTank(g,p)?.30:0);
    if(hp<ratio){best=p;ratio=hp}
  }
  return best;
}
// 只有实际的换坦窗口才准接手。保留原有的分拉、同接和玩家嘲讽职责。
function khRescueTank(g,u,q,use){
  const b=g.boss;
  if(q.key==='tank'&&q.id!==u.id){
    const a=g.r3?.swap;
    const v=g.bp?.landPlan?.sky?.job||g.night?.court?.trial;
    const swap=a?.from===q.id&&a.by===u.id&&a.at<=g.t||
      v?.mode==='swap'&&v.off===u&&(v.tank||v.u)?.id===q.id&&g.t>=(v.strike??v.at)-1;
    if(!swap||!b?.alive||!b.combat||b.target!==q.id||b.fly||g.night?.split||g.m7?.duel||khAwaitTank(g))return;
    const id=TANK_TAUNT[u.cls],old=u.target;
    if(!id||dist(u,b)-b.r>SK[id].range)return;
    u.target=b.id;
    if(use(id))ev(g,{k:'taunt3',u:u.id});
    u.target=old;
    return;
  }
  const hp=u.hp/u.hpMax;
  if(hp>=(q.key==='heal'?.67:.82)&&!khRescueHeavy(g,u))return;
  if(hasBuff(u,'immune')||hasBuff(u,'wall')||hasBuff(u,'reflect')||hasBuff(u,'bell'))return;
  if(u.cls==='warrior')use('w_wall')||use('w_reflect')||use('w_fort');
  else if(u.cls==='paladin'){
    if(hp<.36&&use('pl_shield'))return;
    if(!u.shield&&use('pl_ward',u))return;
    if(!khOrderProtected(g))use('pl_keep');
  }
}
function khRescueAct(g,u,still){
  const q=g.khOrder?.rescue;
  if(!q||q.end<=g.t||!khOrderReady(g)||!khRescueBot(g,u)||u.queue||roleOf(u)==='dps')return false;
  if(q.key==='tank'&&!khRescueNear(g,u,g.byId[q.id]))return false;
  // 保留队员的反应差异，熟手约 0.1 秒，新手约 0.5 秒。
  if(g.t<q.end-5+.1+.4*(1-khPartyFamiliarity(g,u)/KH_MASTERY_CAP))return false;
  const use=(id,p)=>{
    if(!khRescueCan(g,u,id))return false;
    const old=u.ftarget;
    if(p)u.ftarget=p.id;
    const ok=castSk(g,u,id)==='ok';
    u.ftarget=old;
    return ok;
  };
  if(isTank(g,u)){
    khRescueTank(g,u,q,use);
    return false;
  }
  if(roleOf(u)!=='heal'||g.yd?.gaze||g.yd?.scream)return false;
  const near=g.party.filter(p=>khRescueNear(g,u,p)&&dist(u,p)<=HEAL_RANGE);
  const tank=q.key==='tank'&&g.byId[q.id];
  const hurt=near.filter(p=>p.hp<p.hpMax*.83).sort((a,b)=>a.hp/a.hpMax-b.hp/b.hpMax);
  const defend=tank&&near.includes(tank)&&tank.hp<tank.hpMax*.82;
  if(!hurt.length||tank&&!defend)return false;
  // 原坦已经脱离濒死、另有治疗读条在路上时，搭档继续照顾其他伤员。
  if(defend&&tank.hp>=tank.hpMax*.4&&hurt.some(v=>v!==tank&&v.hp<v.hpMax*.5)&&
      near.some(v=>v!==u&&v.cast?.tid===tank.id&&['pl_light','p_mend'].includes(v.cast.id)))return false;
  const p=defend?tank:hurt[0];
  // 玩家负责的驱散不抢。可以解疫潮的队员仍优先按原职责行动。
  if(near.some(v=>hasBuff(v,'dot')?.fei&&!khReserved(g,v)))return false;
  const covered=g.party.some(v=>roleOf(v)==='heal'&&khRescueNear(g,v,p)&&dist(v,p)<=HEAL_RANGE&&khBurstLeft(g,v));
  if(!covered){
    const k=u.sk[SK_SLOTS];
    if(k==='p_tide'||k==='pl_beacon'||k==='p_sanctuary'&&!khOrderProtected(g))use(k);
  }
  if(defend&&p.hp<p.hpMax*.5&&!hasBuff(p,'bell')&&!hasBuff(p,'immune')&&!hasBuff(p,'wall'))use('p_bell',p);
  if(defend&&!p.shield)use('pl_ward',p);
  if(u.cast||u.gcd>0)return true;
  // 除非需要救坦，否则优先群抬。染血禁止圣疗和愈合，改用群疗、护盾或持续恢复。
  const mass=()=>use('pl_dawn')||use('p_prayer')||use('p_bloom');
  if(hurt.length>=2&&!defend&&mass())return true;
  if(!p.shield&&!hasBuff(p,'t_sprout')&&use('p_ward',p))return true;
  if(!p.shield&&!defend)use('pl_ward',p);
  if(!khRescueMarked(g,p)){
    if(still&&use('p_mend',p))return true;
    if(u.cls==='paladin'&&u.sk.includes('pl_light')){
      if(!khBurstKey(g,u)&&!hasBuff(u,'t_corona'))use('pl_corona');
      if(still||khReady(g,'pl_light',u)||hasBuff(u,'t_corona')||khBurstKey(g,u)==='pl_beacon'){
        if(use('pl_light',p))return true;
      }
    }
  }
  if(!hasBuff(p,'hot')&&use('p_hot',p))return true;
  if((defend||khRescueMarked(g,p))&&mass())return true;
  return !!khRescueMarked(g,p);
}
