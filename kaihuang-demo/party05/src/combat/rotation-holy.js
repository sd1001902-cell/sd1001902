/* 打断与机制指令已在 botAct 判断。只调整 PvE 玩家走 AI 时的优先级，保留队友原来的职责。 */
// 咒焰消耗群愈的法力，单目标留给圣击、灼魂和焚魄。仅按能被同一发扫到的交战目标计算。
function khHexPack(g,u,t,foes){
  if(g.kind!=='field'&&g.kind!=='dungeon'||/^(arena|bg|pvp)$/i.test(g.mode))return true;
  if(!u.sk.includes('p_smite'))return true;
  return foes.some(e=>e!==t&&e.combat&&t2ok(u,e)&&!e.fly&&!(e.down>0)&&!e.m7down&&!e.def?.sunk&&dist(t,e)-e.r<=150);
}
function khHolyAI(G,u,tg,foes,still){
  if(u!==G.player || !u.flags.khBranch || (u.cls!=='paladin' && u.cls!=='priest') ||
     (G.kind!=='field' && G.kind!=='dungeon') || /^(arena|bg|pvp)$/i.test(G.mode))return false;
  const role=roleOf(u), solo=G.party.length===1, f=u.flags;
  const has=id=>u.sk.includes(id), ready=id=>has(id)&&!(u.cds[id]>0);
  const use=(id,t)=>{
    if(!ready(id))return false;
    const was=u.ftarget;
    if(t)u.ftarget=t.id;
    const result=castSk(G,u,id);
    u.ftarget=was;
    return result==='ok';
  };
  if(u.cls==='paladin'){
    if(u.hp<u.hpMax*.3)use('pl_shield');
    if(u.hp<u.hpMax*.5 && u.shield<=0)use('pl_ward',u);
    if(u.gcd>0 || u.cast)return false;
    // 壁垒只按有效治疗量给盾，满血时保留机会。喝令仍由坦克逻辑分配。
    if(role==='tank')return u.hp<u.hpMax*.98 && !!khReady(G,'pl_light') && use('pl_light',u);
    if(role==='heal'){
      const low=khHolyLow(G,u);
      if(!low)return false;
      const hp=low.hp/low.hpMax;
      let wounded=0;
      for(const t of G.party)if(t.alive && t.hp<t.hpMax*.8 && dist(u,t)<=HEAL_RANGE)wounded++;
      if(hp<.4 || (hp<.6 && wounded>=2))use('pl_corona');
      const sick=khLightDue(G,u);
      if(sick && still && use('pl_light',sick))return true;
      if(wounded>=2 && (khReady(G,'pl_dawn') || hp<.7) && use('pl_dawn'))return true;
      const instant=khReady(G,'pl_light') || hasBuff(u,'t_corona') || khBurstKey(G,u)==='pl_beacon'
        || (f.t_overflow && u.stk?.id==='glow' && u.stk.n>=5);
      if(!solo && hp<.95 && instant && use('pl_light',low))return true;
      if(hp<.55 && still && use('pl_light',low))return true;
      if(f.t_holyspring && hp<.8 && use('pl_ground',low))return true;
      if(!solo && hp<.8 && still && use('pl_light',low))return true;
      // 留蓝给下一轮救急。圣泉没有伤害，不能交给旧的近战填充逻辑空放。
      if(!solo && (hp<.8 || u.res<u.resMax*.6))return true;
    }else if(solo && still && u.hp<u.hpMax*.45 && use('pl_light',u))return true;
    // 陨光不消耗圣印，三印时先打陨光，再吃强化审判。
    const full=!f.seal || !has('pl_strike') || hasBuff(tg,'seal',u.id)?.n>=3;
    const judge=ready('pl_judge') ? khSkillCost(G,u,'pl_judge') : 0;
    if(full && u.res>=judge+khSkillCost(G,u,'pl_ray') && use('pl_ray'))return true;
    // 三印审判优先。烈日内保留裁决，终末宣判期间可用剑光快速补印。
    if((full || khReady(G,'pl_judge')) && judge){
      if(use('pl_judge')||u.res<judge)return true;
    }
    if(!full&&u.khSu?.sun>G.t&&khBurstKey(G,u)!=='pl_verdict'&&use('pl_strike'))return true;
    const storm=ready('pl_storm')?khStormTargets(G,u).length:0;
    if(storm>=2&&use('pl_storm'))return true;
    if(!full&&use('pl_blade'))return true;
    if(storm&&hasBuff(tg,'seal',u.id)?.t>0&&use('pl_storm'))return true;
    if(!f.t_holyspring && u.res>=judge+khSkillCost(G,u,'pl_ground') &&
        foes.some(t=>dist(u,t)-t.r<=(f.bigground?137:105)) && use('pl_ground'))return true;
    if(!use('pl_strike')&&!use('pl_blade')&&storm)use('pl_storm');
    return true;
  }

  if(u.cast || u.gcd>0)return false;
  if(role==='heal'){
    // 让常规驱散、单体治疗、坦克维持照常执行。强化群愈留给实际伤员。
    if(solo || !G.khProc)return false;
    const low=khHolyLow(G,u);
    if(!low || low.hp>=low.hpMax*.95)return false;
    if(khReady(G,'p_ward') && !low.shield && use('p_ward',low))return true;
    if(khReady(G,'p_prayer') && !f.t_hexflame){
      let wounded=0;
      for(const t of G.party)if(t.alive && t.hp<t.hpMax*.95 && dist(u,t)<=HEAL_RANGE)wounded++;
      if(wounded>=3 && use('p_prayer'))return true;
    }
    return false;
  }
  if(u.hp<u.hpMax*.4 && u.shield<=0 && use('p_ward',u))return true;
  if(solo && u.hp<u.hpMax*.5){
    if(!hasBuff(u,'hot') && use('p_hot',u))return true;
    if(still && u.hp<u.hpMax*.35 && use('p_mend',u))return true;
  }
  if(!solo){
    const low=khHolyLow(G,u);
    if(low && low.hp<low.hpMax*.35 && !hasBuff(low,'hot') && use('p_hot',low))return true;
  }
  // 普通双灼先共存三秒拿共鸣。强化灼魂一挂上就焚魄，尽量多结算剩余伤害。
  const s=hasBuff(tg,'sear',u.id), d=hasBuff(tg,'drain',u.id);
  if(s && d && (d.khShatter || !d.khOwner || d.khReady) && use('p_soulburn'))return true;
  const durable=tg.kind==='boss' || tg.hp>600*tg.pow;
  if(durable && !d && ready('p_drain')){
    if(s || !f.sear || !has('p_smite') || !still || G.proj.some(p=>p.s===u.id && p.tid===tg.id && p.khDot==='sear')){
      if(use('p_drain') || (khReady(G,'p_drain') && u.res<khSkillCost(G,u,'p_drain')))return true;
    }
  }
  if(f.t_hexflame && still && ready('p_prayer') && khHexPack(G,u,tg,foes) && use('p_prayer'))return true;
  if(still || u.t2s?.fast)use('p_smite');
  return true;
}
