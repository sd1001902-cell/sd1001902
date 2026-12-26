// 主修法师按当前栏和真实就绪状态选招。只决定下一次出手，不生成触发、不改读条和打断分工。
function khMageAI(g,u,t,foes,still) {
  const f=u.flags, branch=f.khBranch;
  if(u.cast || u.gcd>0 || dist(u,t)-t.r>(f.t_firering ? T2_FIRE_RING.range : SK.m_bolt.range))return true;
  const go=id=>castSk(g,u,id)==='ok';
  const pack=foes.length>1, big=t.kind==='boss'||t.elite||pack;
  const chill=hasBuff(t,'chill');
  const pyro=khReady(g,'m_pyro',u);
  if(pyro){
    // 暂时不够蓝时，普通技能不能抢走下一发焰心。已无法在时限内回够则继续输出。
    const need=khSkillCost(g,u,'m_pyro')-u.res;
    const regen=u.resRegen*(g.pb.r_oil>0?1.1:1);
    if(need<=0 && go('m_pyro'))return true;
    if(need>0 && need<=regen*(pyro.until-g.t-TICK))return true;
  }
  if(branch===2 && (khReady(g,'m_ice',u)||f.t_frostbolt) && go('m_ice'))return true;
  if(branch===3){
    if(big && t.combat)go('m_storm');
    // 秘境单体站桩也先用已就绪的连环电，随后满充仍能再打一次，避免被过载覆盖。
    if(((g.tw && g.ks) || khReady(g,'m_chain',u) || !still || pack) && go('m_chain'))return true;
    // 单体站定后再穿插已装备的副系炎爆，留出下一次连环电的法力。
    if(still && u.sk.includes('m_pyro') && u.res>=khSkillCost(g,u,'m_pyro')+khSkillCost(g,u,'m_chain') && go('m_pyro'))return true;
  }
  if(branch===1){
    if(big && t.combat && go('m_phoenix'))return true;
    if(f.t_firering && go('m_ring'))return true;
  }else if(branch===2){
    if(big && go('m_abyss'))return true;
    if(!chill && go('m_ice'))return true;
  }
  // 多目标才用副修连环电。雷法满充时也可接连环电放电。
  if((pack || (branch===3 && u.stk?.id==='charge' && u.stk.n>=t2charge(u))) && go('m_chain'))return true;
  if(pack && dist(u,t)-t.r<=135 && go('m_freeze'))return true;
  if(!f.t_firering && !chill && dist(u,t)-t.r<=120 && t.kind!=='boss' && go('m_ring'))return true;
  if(still){
    if(pack && u.res>u.resMax*.5 && go('m_meteor'))return true;
    if(go('m_bolt'))return true;
    // 缺蓝时不让低费用冰刺每次抢在主力读条前面。
    if(u.sk.includes('m_bolt') && u.res<khSkillCost(g,u,'m_bolt'))return true;
  }
  if(go('m_ice'))return true;
  // 自选栏可能不带炎弹。兜底交回原有流程，仍由 castSk 检查技能栏与移动。
  return u.sk.includes('m_bolt');
}
