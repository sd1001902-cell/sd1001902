/* 接在打断之后。使用共用 PvE 出手顺序，目标、走位和是否开启自动由上层决定。
   机制站位和避险期间 holdPosition 为真，即使影返能越过影步冷却也不能移位。 */
function khMeleeAI(G,u,tg,foes,still,holdPosition=!still) {
  if (!khProcActor(G,u) || (u.cls!=='warrior' && u.cls!=='rogue')) return false;
  if (!u.alive || u.cast || u.dash || u.stun>0 || u.kb || u.swal>0) return true;
  if (!khFrontEnemy(u,tg) || tg.def?.sunk || u.target!==tg.id) {
    // 野外主动寻怪、开怪沿用原来的接敌逻辑。
    return !(G.kind==='field' && !tg?.combat);
  }
  const gap=dist(u,tg)-tg.r, close=gap<=u.r+MELEE_R, big=tg.kind==='boss'||foes.length>1;
  const has=id=>u.sk.includes(id);
  const go=id=>has(id) && castSk(G,u,id)==='ok';
  const gathering=G.tw && u===G.tank && ksPullGathering(G) && !G.tw.chain.joinedAt;
  const wyrm=u.cls==='rogue'&&G.crown&&G.night?.type==='nt_dragon';
  const shift=(!holdPosition||wyrm) && !gathering && !hasBuff(u,'root');
  const anchor=G.kind==='field' && G.autoOpt;
  const safe=(x,y)=>(!anchor || len2(x-anchor.ax,y-anchor.ay)<=anchor.r) &&
    !G.zones.some(z=>z.team===u.team && inZone(z,x,y,u.r));
  if (u.cls==='warrior') {
    const tank=u===G.tank || roleOf(u)==='tank';
    if (tg.bc?.hard || u.hp<u.hpMax*.45) go('w_wall');
    if (tank) {
      // 在移动中也要能救队友。保留换坦、待命坦和失控怪的原有仇恨规则。
      if (u===G.tank && u.hp<u.hpMax*.7) go('w_reflect');
      if (big && (u===G.tank || G.party.length===1) &&
          (u.hp<u.hpMax*.6 || G.party.filter(a=>a.alive && a.hp<a.hpMax*.6).length>=2)) go('w_mount');
      if ((u===G.tank || G.party.length===1) && !(u.cds.w_taunt>0) && has('w_taunt')) {
        const loose=foes.find(e=>e.target!==u.id && !(e===G.boss && khAwaitTank(G)) &&
          !hasBuff(e,'taunt') && G.t-e.combatT>.8 && !G.tanks?.includes(G.byId[e.target]));
        if (loose) { u.target=loose.id; go('w_taunt'); u.target=tg.id }
      }
    }
    if (!tg.alive || u.gcd>0) return true;
    // 连拉途中不能把追兵晕在桥上，也不应反向冲回上一组。
    if (gathering){if(close)go('w_slash');return true}
    if (gap<=135 && khReady(G,'w_quake',u) && go('w_quake')) return true;
    if (!close) {
      if (gap>u.r+60 && shift && !G.zones.length && safe(tg.x,tg.y)) go('w_charge');
      return true;
    }
    if (big) go('w_rage');
    if(khWarSudden(G,u)&&go('w_rend'))return true;
    // 满破甲即使已被重斩引爆，也保留这次强化。不要让普通耗怒技抢走血刃。
    if (khReady(G,'w_cleave',u) && go('w_cleave')) return true;
    if (khReady(G,'w_bloodblade',u)) {
      if (!go('w_bloodblade')) go('w_slash');
      return true;
    }
    if (shift && big && !(u.cds.w_army>0) && has('w_army')) {
      const a=datan2(u.y-tg.y,u.x-tg.x), r=tg.r+u.r+8;
      if (safe(tg.x+dcos(a)*r,tg.y+dsin(a)*r) && go('w_army')) return true;
    }
    if(has('w_tear')&&!(hasBuff(tg,'w_tear',u.id)?.t>0)&&go('w_tear'))return true;
    if(khWarExecute(G,u,tg)&&u.res>=40&&u.flags.khBranch===3&&go('w_rend'))return true;
    if (has('w_quake') && ((u.flags.t_tripquake && !u.t2s?.quake) ||
        foes.some(e=>e!==tg && dist(u,e)-e.r<=135)) && go('w_quake')) return true;
    if ((!u.flags.fury || u.stk?.n>=3) && go('w_bloodblade')) return true;
    const n=hasBuff(tg,'sunder',u.id)?.n||0;
    if ((!u.flags.sunder || n>=Math.min(3,t2cap(u)) || tg.hp<tg.hpMax*.3 || hasBuff(u,'t_army')) && go('w_cleave')) return true;
    if (go('w_slash')) return true;
    const reserve=has('w_bloodblade') && !(u.cds.w_bloodblade>1.5) ? khSkillCost(G,u,'w_bloodblade') : 0;
    if (u.res>=khSkillCost(G,u,'w_rend')+reserve && go('w_rend')) return true;
    if (u.res>=78) go('w_quake');
    return true;
  }

  if (u.hp<u.hpMax*.85 && tg.target===u.id) go('r_evade');
  const d=tg.r+u.r+6, backSafe=shift && (wyrm||safe(tg.x-dcos(tg.face)*d,tg.y-dsin(tg.face)*d));
  const ret=khReady(G,'r_step',u);
  if (ret) {
    const z=khShade(G,u);
    if (shift && z && (wyrm||dist(z,tg)-tg.r<=u.r+MELEE_R && behind(z,tg) && safe(z.x,z.y)) &&
        (u.res<=u.resMax-30 || z.until-G.t<2 || hasBuff(u,'flurry') || u.flags.t_shadowloop)) go('r_step');
  } else if (backSafe && gap<300 && (u.flags.shcrit || u.flags.t_poisonstep || !behind(u,tg))) go('r_step');
  if (!tg.alive) return true;
  if (dist(u,tg)-tg.r>u.r+MELEE_R) {
    if (u.gcd<=0 && tg.hp>900*tg.pow) go('r_cloud');
    return true;
  }
  if (backSafe && (u.res<45 || (u.flags.t_windshadow && big))) go('r_flurry');
  if (u.gcd>0) return true;
  // 风影会让普通近战也强制绕背。机制站位时不要被它拖出安全点。
  if (!backSafe && u.flags.t_windshadow && hasBuff(u,'flurry') && !behind(u,tg)) return true;
  const cp=u.cp||0, proc=khReady(G,'r_poison',u), fin=khReady(G,'r_exec',u);
  if (proc && go('r_poison')) return true;
  if (tg.hp>900*tg.pow && go('r_cloud')) return true;
  // 满层时蚀心每次都额外结算 1.9 秒毒伤，至少有一星就可收割。
  // 保留五星绝影与影遁连杀，普通循环四星收尾。缺能量时等回复，避免基础技抢掉能量。
  const poison=hasBuff(tg,'poison',u.id);
  const fullPoison=poison && (poison.n||1)>=t2pcap(u);
  // 影遁带着青丘藏锋也攒到五星，花满才有飞刃。
  const finish=u.flags.t_envenom && fullPoison ? 1 : u.flags.khBranch===3 && u.flags.khOrCom || u.flags.t_chainkill && (u.flags.khBranch===3 || khProcActor(G,u)) ? 5 : 4;
  if (has('r_exec') && (cp>=finish || (cp>=4 && (fin?.until-G.t<1 || tg.hp<330*u.pow)))) {
    go('r_exec');
    return true;
  }
  if (backSafe && !wyrm && big && cp<=3 && !fin && has('r_phantom') && !(u.cds.r_phantom>0) &&
      !G.units.some(e=>e!==tg && t2ok(u,e) && dist(u,e)-e.r<=300 &&
        (!e.combat || !safe(e.x,e.y))) && go('r_phantom')) return true;
  if (tg.hp>500*tg.pow && (!fullPoison || poison.t<2) && go('r_poison')) return true;
  if (khProcActor(G,u) && behind(u,tg) && u.flags.khBranch===1 && !fin && hasBuff(u,'shcrit') && go('r_cut')) return true;
  if (cp<=3 && go('r_stab')) return true;
  go('r_cut');
  return true;
}
