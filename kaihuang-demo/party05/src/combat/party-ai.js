/* ---------- 电脑队友（开自动时玩家的角色也走这一套） ---------- */
function moveTo(u, x, y, stop) { const dx = x - u.x, dy = y - u.y, d = len2(dx, dy); if (d <= (stop || 6)) return true; u.mx = dx / d; u.my = dy / d; u.togo = d; return false }
function escapeZone(G, u, z) {
  if (z.side !== undefined) return escapeSide(G, u, z);      /* 一排连着的圈：往线的侧面躲（16_anim.js） */
  let dx = u.x - z.x, dy = u.y - z.y; const d = len2(dx, dy);
  if (z.kind === 'circle') {
    if (d < 3) { const b = G.byId[z.s], bx = b ? u.x - b.x : 0, by = b ? u.y - b.y : 0, bd = len2(bx, by), c = len2(u.x, u.y); if (b && b.alive && bd < 170 && bd > 1) { dx = bx / bd; dy = by / bd } else if (c > 2) { dx = -u.x / c; dy = -u.y / c } else { dx = 1; dy = 0 } }
    else { dx /= d; dy /= d }
  } else { const side = angDiff(z.a, datan2(dy, dx)) >= 0 ? 1 : -1; dx = -dsin(z.a) * side; dy = dcos(z.a) * side }
  // 团本封场时正外面是墙：沿圆周找最近的场内出口绕出去。
  if (G.raid && G.seal && z.kind === 'circle') {
    const F = fightBox(G), need = z.r + u.r + 14;
    if (!inBox(F, z.x + dx * need, z.y + dy * need, u.r + 2)) {
      const a0 = datan2(dy, dx); let best = null, bd = 1e9;
      for (let k = -7; k <= 7; k++) {
        const a = a0 + k * PI / 8, x = z.x + dcos(a) * need, y = z.y + dsin(a) * need;
        if (!inBox(F, x, y, u.r + 2)) continue;
        const l = len2(x - u.x, y - u.y); if (l < bd) { bd = l; best = [x, y] }
      }
      if (best) { dx = (best[0] - u.x) / (bd || 1); dy = (best[1] - u.y) / (bd || 1) }
    }
  }
  u.mx = dx; u.my = dy;
}
// 近战躲圆圈：在圈外一圈里挑仍够得着首领、赶得及、最近的出口，选定就走到底。没有合适的返回 false，照 escapeZone 的老办法躲。
// 分散类的圈（kh 是 spread）不能带进人堆，坦克要管首领朝向，都不走这里。
function escapeNear(G, u, z) {
  const tg = G.byId[u.target], ai = u.ai;
  if (z.kind !== 'circle' || z.side !== undefined || z.kh === 'spread' || !CLS[u.cls].auto?.melee || u === G.tank || isTank(G, u) ||
      tg?.kind !== 'boss' || tg.team !== 1 || !tg.alive || tg.fly) return false;
  const old = ai.out; if (old && old.z === z.id && !old.ok) return false;
  const zs = G.zones.filter(q => q.team === 0 && q.kind !== 'soak'), bosses = G.units.filter(e => e.kind === 'boss' && e.team === 1 && e.alive && e.combat);
  const sp = u.spd * (hasBuff(u, 'slow') ? .6 : 1), body = tg.r * .8 + u.r * .6;
  const hot = (x, y) => zs.some(q => inZone(q, x, y, 16)) || NT_TERROR.danger(G.night, x, y, u.id, u.r + 8);
  const way = (x, y) => {      // 走过去要多远，不能走的算 1e9
    const dx = x - u.x, dy = y - u.y, l = len2(dx, dy), tt = l / sp;
    if (tt > z.t - .15 || len2(x - tg.x, y - tg.y) - tg.r > u.r + MELEE_R - 6) return 1e9;
    if (G.seal && !inBox(fightBox(G), x, y, u.r + 2)) return 1e9;
    const g = { x, y, r: u.r, px: u.x, py: u.y }; clampB(G, g); if (len2(g.x - x, g.y - y) > 1) return 1e9;
    if (hot(x, y)) return 1e9;
    if (bosses.some(e => len2(x - e.x, y - e.y) < 230 && Math.abs(angDiff(e.face, datan2(y - e.y, x - e.x))) < 1.05)) return 1e9;      // 首领脸前会挨顺劈
    const k = l > 1 ? clamp(((tg.x - u.x) * dx + (tg.y - u.y) * dy) / (l * l), 0, 1) : 0;
    if (k > 0 && k < 1 && len2(u.x + dx * k - tg.x, u.y + dy * k - tg.y) < body) return 1e9;      // 不从首领身上穿
    for (const q of zs) if (q !== z && q.t < tt + .1 && !inZone(q, u.x, u.y, 0)) for (let i = 1; i < 6; i++) if (inZone(q, u.x + dx * i / 6, u.y + dy * i / 6, 4)) return 1e9;      // 路上先炸的圈
    return l;
  };
  let x, y, bd = 1e9;
  // 半路上只看还安不安全、赶不赶得上。首领转个身就换边，反而会困在圈里。
  if (old && old.ok && G.t - old.t < .2 && len2(old.x - u.x, old.y - u.y) / sp < z.t && !hot(old.x, old.y)) { x = old.x; y = old.y; bd = 0 }
  else for (let i = 0; i < 32; i++) { const a = i * TAU / 32, px = z.x + dcos(a) * (z.r + 20), py = z.y + dsin(a) * (z.r + 20), l = way(px, py); if (l < bd) { bd = l; x = px; y = py } }
  ai.out = { z: z.id, t: G.t, ok: bd < 1e9, x, y };
  if (!ai.out.ok) return false;
  moveTo(u, x, y, 2); return true;
}
function wantIntr(G, u) {
  const I = G.intr, e = I && G.byId[I.eid]; if (!I || I.done || !e || !e.alive || !e.bc || !e.bc.intr) return null; const fr = e.bc.t / e.bc.dur;
  // 先让分配到的人出手。熟练者能在读条快结束时补断，手动玩家仍按自己的按键。
  if(G.landForces&&e.landKey&&!G.seal)return ntColumnInterrupt(G,u,I,e,fr);
  if(G.courtMarch&&e.courtKey&&!G.night)return ntColumnInterrupt(G,u,I,e,fr);
  if (!G.raid && khPartyAuto(G,u) && !e.bc.ks) {
    if(!ksReadyKick(u,e))return null;
    const xp=khPartyFamiliarity(G,u);
    const mine=(u===G.player)===(I.who==='player');
    if(!mine)return (xp>=10 && fr>=.82 || I.backup>0 && fr>=I.backup)?e:null;
    const ready=.32+(KH_MASTERY_CAP-xp)*.035;
    return fr>=ready?e:null;
  }
  if (u === G.player) return (I.who === 'player' ? fr >= .35 : fr >= .9) ? e : null;
  if (G.raid && I.who === 'player') return null;
  if (G.ks && e.bc.ks) return ksIntr(G, u, I, e, fr);      /* 山海秘境：九婴啼按词缀熟练定会不会漏断 */
  if (u.skill !== undefined) return skillIntr(G, u, I, e, fr);      /* 子：打断归一个人，他可能晚了、漏了（21_skill.js） */
  return (I.who === 'bots' ? fr >= I.at : (I.backup > 0 && fr >= I.backup)) ? e : null;
}
function botPos(G, u, tg, A) {
  const ai = u.ai, C = CLS[u.cls];
  // 天倾墟的守军会追出房间。接战途中有断崖时先过桥，再恢复职业站位。
  if (G.map?.cragWays && !G.seal && dist(u,tg)-tg.r>(u===G.tank||C.auto?.melee?u.r+26:380) &&
      !cragFree(G.map,u.x,u.y,tg.x,tg.y,u.r)) {
    ai.goal=null;navTo(G,u,tg.x,tg.y,8);return false
  }
  if (u === G.tank) {
    let cx = 0, cy = 0, n = 0; for (const p of G.party) if (p.alive && p !== u) { cx += p.x; cy += p.y; n++ }
    if (!n) { if (dist(u, tg) - tg.r > u.r + 26) moveTo(u, tg.x, tg.y, 8); return true }
    let dx = tg.x - cx / n, dy = tg.y - cy / n; const l = len2(dx, dy) || 1; dx /= l; dy /= l;
    const gx = tg.x + dx * (tg.r + u.r + 8), gy = tg.y + dy * (tg.r + u.r + 8);
    if (len2(gx - u.x, gy - u.y) > 30) moveTo(u, gx, gy, 8);
    return true;
  }
  if (C.auto && C.auto.melee) {
    let gx, gy;
    if (tg.kind === 'boss') { const ga = tg.face + PI + ai.slot; gx = tg.x + dcos(ga) * (tg.r + u.r + 10); gy = tg.y + dsin(ga) * (tg.r + u.r + 10) }
    else { const dx = u.x - tg.x, dy = u.y - tg.y, l = len2(dx, dy) || 1; gx = tg.x + dx / l * (tg.r + u.r + 8); gy = tg.y + dy / l * (tg.r + u.r + 8) }
    if (len2(gx - u.x, gy - u.y) > 24) moveTo(u, gx, gy, 8);
    return true;
  }
  const dxb = u.x - A.x, dyb = u.y - A.y, db = len2(dxb, dyb), front = A.kind === 'boss' && db < 310 && Math.abs(angDiff(A.face, datan2(dyb, dxb))) < 1.05;
  if(G.tw)return twRangedPos(G,u,tg,A,front);
  if (ai.goal && len2(ai.goal.x - u.x, ai.goal.y - u.y) < 14) ai.goal = null;
  if (!ai.goal) {
    if (tg !== A && dist(u, tg) - tg.r > C.rng - 30) { const dx = u.x - tg.x, dy = u.y - tg.y, l = len2(dx, dy) || 1, k = Math.min(l, 300); ai.goal = { x: tg.x + dx / l * k, y: tg.y + dy / l * k } }
    else if (A.alive && (db < 215 || db > 395 || front)) {
      const tk = G.tank, back = A.kind === 'boss' ? A.face + PI : (tk && tk.alive && tk !== u ? datan2(A.y - tk.y, A.x - tk.x) + PI : datan2(dyb, dxb)), ga = back + ai.slot + (G.rnd() - .5) * .3;
      const spot=G.rideQuest?.phase==='grave'&&A.mob==='nt_rider'?rqRangedGoal(G,u,A,ga):null;
      const g = spot||{ x: A.x + dcos(ga) * 310, y: A.y + dsin(ga) * 310, r: 20 }; clampB(G, g); const l = len2(g.x - A.x, g.y - A.y);
      if (l >= 200 && len2(g.x - u.x, g.y - u.y) > 40) ai.goal = g;
    }
  }
  if (ai.goal) {
    if(G.map?.cragWays&&!G.seal)navTo(G,u,ai.goal.x,ai.goal.y,8);
    else moveTo(u, ai.goal.x, ai.goal.y, 8);
    return false
  }
  return true;
}
// 玩家接管移动或手动按键时，队友仍使用同一套自动逻辑。
function khPartyAuto(g,u){
  return khPartyUnit(g,u) || (u===g.player && g.auto && !g.manual && khPveParty(g));
}
// 角色的熟练度只影响判断时机，不参与属性、资源与技能冷却的计算。
function khPartyFamiliarity(g,u){
  if(u===g.player)return KH_MASTERY_CAP;
  if(g.raid && (g.khDuty?.mob||g.boss?.mob))return khCrewMastery(g,u);
  if(g.ks)return ksExperience(g,u);
  return u.skill===undefined?4:Math.round(KH_MASTERY_CAP*skillOf(u).k);
}
// 聚怪期间自动输出收手。玩家亲自按键、摇杆接管、基础自动都走原先的输入路径。
function ksPullHoldDps(g,u) {
  return !!g.tw && ksPullGathering(g) && u!==g.tank && roleOf(u)==='dps' &&
    (u.kind==='bot' || u===g.player && g.auto && !g.manual);
}
// 长途连拉才边跑边打。必须是跟着坦克的已交战小怪，给普攻、瞬发和在途弹道留出仇恨余量。
function ksPullSafe(g,u,e,margin=360) {
  const t=g.tank,c=g.tw.chain;
  return g.t-c.at>1.5 && !c.joinedAt && t.alive && e?.combat && khOrFoe(e) && e.target===t.id &&
    c.ids.includes(e.twIdx) && (e.threat[t.id]||0)-(e.threat[u.id]||0)>margin*u.pow*u.thr &&
    dist(t,e)<260 && dist(t,u)<240 && twFree(g,...plane(u),...plane(e));
}
function ksPullLight(g,u,e) {
  if (!(u.mx||u.my)||u.queue||u.cast||u.gcd>0||u.kb||u.swal>0||!ksPullSafe(g,u,e,650)) return;
  // 双飞、碎冰、风刃会波及旁边的怪。冰刺不反复减速落后的怪，防止追不上坦克。
  const f=u.flags;
  let id;
  if(u.cls==='mage'&&!f.t_icesplit&&!hasBuff(e,'slow')&&dist(g.tank,e)<165)id='m_ice';
  if(u.cls==='hunter'&&!f.t_twinshot&&!f.t_beastking&&!f.venomshot)id='h_quick';
  if(u.cls==='rogue'&&!f.t_windblade&&!f.t_windshadow&&u.cp<4&&u.res>=60)id='r_cut';
  if(id && !khReady(g,id,u))castSk(g,u,id);
}
function botAct(G, u, tg, foes, still, holdPosition=false) {
  if (u.skill !== undefined && !khPveParty(G) && skillHold(G, u)) return;      /* 子：发呆的时候不出手（21_skill.js） */
  if (G.khDuty?.plan && khReviewKnows(G,u) && khReviewAct(G,u,still)) return;
  const ce = INTR_SK[u.cls] ? wantIntr(G, u) : null;
  if (ce) { const k = u.target; u.target = ce.id; castSk(G, u, INTR_SK[u.cls]); u.target = k }
  if(!ce&&G.courtMarch&&!G.night&&tg?.courtKey)ntColumnGuard(G,u,foes);
  if (ksPullHoldDps(G,u)) {
    if(!holdPosition && !ce && tg.id===u.target)ksPullLight(G,u,tg);
    return;
  }
  // 连拉时嘲讽可能直接结束本轮。紧急减伤不占用普通技能，先处理，再收回跑散的小怪。
  const pullTank=G.ks && u===G.tank && khPartyAuto(G,u);
  if(pullTank)khBotBurst(G,u,tg,still);
  if(khTankBrace(G,u,foes)||khTankCatch(G,u,foes))return;
  if(G.ks && u===G.tank && !u.cast && !u.queue && !u.kb && !u.dash &&
      tal2KsPull(G,u,tg,foes,u.flags,id=>u.sk.includes(id)&&!(u.cds[id]>0),id=>castSk(G,u,id)==='ok'))return;
  // 砺盾主动覆盖，打断职责优先。避开有预告的读条与未交战的小怪群。
  if (!ce && u.cls==='warrior' && roleOf(u)==='tank' && u.flags?.t_bastion &&
      (G.kind==='field'||G.kind==='dungeon') && !u.queue && !u.cast && !u.kb &&
      !(u.cds.w_bash>0) && !hasBuff(u,'t_bastion') && khFrontEnemy(u,tg) && tg.id===u.target &&
      dist(u,tg)-tg.r<=u.r+MELEE_R && !G.units.some(e=>t2ok(u,e) && (
        e.combat ? e.bc?.intr || e.chain || e.abil?.some(ab=>ab.t<=2 && (ab.a.intr || ['chain','m4charm'].includes(ab.a.k))) :
          u.flags.t_bashaoe && dist(e,u)-e.r<=(G.ks?KS_TANK.bashR:120)))) {
    castSk(G,u,'w_bash');
    if(!tg.alive)return;
  }
  if(G.khOrder?.guard?.id===u.id)khOrderDefend(G,u);
  if(G.khOrder?.rescue&&khRescueAct(G,u,still))return;
  if(!pullTank&&(u.kind==='bot'||khPartyAuto(G,u)))khBotBurst(G,u,tg,still);
  if(u.wl){khWlAI(G,u,tg,foes,still);return}      /* 术士自己的打法（combat/rotation-warlock.js） */
  if(khOrHas(u)&&khOrWant(G,u,tg,foes,still))return;      /* 橙装改了打法的那几招先问（combat/orange.js） */
  // 冰系套装的冰刺在站定和走位时都优先，再用寒弹填空。只走正常施法、法力与冷却。
  if((u.kind==='bot'||G.auto)&&u.cls==='mage'&&u.flags.khSu4&&khSuKey(u)==='mage1'&&
     !u.queue&&!u.cast&&!u.kb&&!u.dash&&!(u.gcd>0||u.swal>0||u.stun>0||u.cds.m_ice>0)&&
     tg?.id===u.target&&khOrFoe(tg)&&khSuOn(G,u)&&castSk(G,u,'m_ice')==='ok')return;
  if(!still&&(u.kind==='bot'||G.auto)&&u.cls==='mage'&&u.khSu?.instant>0&&
     !u.queue&&!u.cast&&!u.kb&&!u.dash&&!(u.gcd>0||u.swal>0||u.stun>0)&&
     tg?.id===u.target&&khOrFoe(tg)&&khSuOn(G,u)&&u.flags.t_frostbolt&&castSk(G,u,'m_bolt')==='ok')return;
  // 正式游戏只有野外/五人本全自动会替玩家选招。手动团本的离线验收也可显式调用 botAI。
  const shared=khProcActor(G,u);
  if(shared && u.flags.khBranch){
    if(u.queue || !u.alive || u.stun>0 || u.dash || u.swal>0 || u.kb)return;
    const target=G.byId[u.target];
    if(t2ok(u,target) && !target.fly && !(target.down>0) && !target.m7down && !target.def?.sunk){
      switch(u.cls){
        case 'mage': if(khMageAI(G,u,target,foes,still))return;break;
        case 'hunter': if(khHunterAI(G,u,target,foes,still,holdPosition))return;break;
        case 'warrior': case 'rogue': if(khMeleeAI(G,u,target,foes,still,holdPosition))return;break;
        case 'priest': case 'paladin': if(khHolyAI(G,u,target,foes,still))return;break;
      }
    }else if(roleOf(u)==='dps')return;
  }
  // 副本内按施法者自己的爆发状态选择后续技能。
  const burst=khPveParty(G) ? khBurstKey(G,u) : '';
  const near = r => { let n = 0; for (const f of foes) if (dist(u, f) - f.r <= r) n++; return n };
  { // 天赋学到的技能：条件到了就用
    const hurt = k => { let n = 0; for (const p of G.party) if (p.alive && p.hp < p.hpMax * k) n++; return n }, sd = hasBuff(tg, 'sunder', u.id), sl = hasBuff(tg, 'seal', u.id);
    const want = { w_reflect: () => u === G.tank && u.hp < u.hpMax * .7, w_cleave: () => !u.flags.sunder || (sd && sd.n >= 2) || tg.hp < tg.hpMax * .3, w_rage: () => tg.kind === 'boss' || foes.length > 1, pl_shield: () => u.hp < u.hpMax * .3,
      pl_dawn: () => hurt(.7) >= 2, pl_judge: () => !u.flags.seal || (sl && sl.n >= 3), h_pierce: () => still, h_bite: () => true, h_bomb: () => true, r_stab: () => (u.cp || 0) < 4, r_cloud: () => tg.hp > 900 * tg.pow, r_flurry: () => u.res < 45,
      p_bloom: () => hurt(.8) >= 2, p_bell: () => hurt(.45) >= 1, p_drain: () => tg.hp > 600 * tg.pow && (!shared || roleOf(u)!=='heal' || G.party.length===1 || (u.res>u.resMax*.6 && !hurt(.82))), m_pyro: () => still || u.hot, m_freeze: () => near(150) >= 2, m_chain: () => true };
    for (const id of u.sk) if (id && SK[id].tal && want[id] && want[id]() && castSk(G, u, id) === 'ok') { if (SK[id].gcd || SK[id].cast) return; break }
    if ((u.t2 || u.cls === 'priest' || u.cls === 'warrior') && tal2Bot(G, u, tg, foes, still, near, hurt)) return;      /* 天赋第二层以后学的、改了用法的技能，电脑怎么用（21_tal2.js） */
    if (u.flags.shcrit && dist(u, tg) - tg.r < 300) castSk(G, u, 'r_step');                                                  // 影袭：影步好了就用，换 4 秒暴击率加成
    if (u.flags.shatter && !hasBuff(tg, 'chill') && castSk(G, u, 'm_ice') === 'ok') return;                                   // 碎冰：先让目标挂着寒气
    const sick = (u.kind === 'bot' || khPartyAuto(G,u)) && u.cls === 'paladin' && khLightDue(G, u);
    if (sick && still) { u.ftarget = sick.id; if (castSk(G, u, 'pl_light') === 'ok') return }
    if (u.cls === 'paladin' && roleOf(u) === 'heal' && (still || burst==='pl_beacon') && hurt(.72) >= 1 && castSk(G, u, 'pl_light') === 'ok') return;
  }
  switch (u.cls) {
    case 'warrior': case 'paladin': {
      const W = u.cls === 'warrior', duel = G.kind === 'arena' || G.kind === 'bg';      // 野外和副本里玩家的主修有自己的出招表，竞技场、战场走这一段
      if (u === G.tank || G.party.length === 1) for (const f of foes) if (f.target !== u.id && !(f === G.boss && khAwaitTank(G)) && !hasBuff(f, 'taunt') && G.t - f.combatT > (khCatchOn(G,u) ? .15 : .8) && !(G.tanks && G.tanks.indexOf(G.byId[f.target]) >= 0) && !(typeof m7TauntSkip === 'function' && m7TauntSkip(G, u, f))) { const k = u.target; u.target = f.id; castSk(G, u, W ? 'w_taunt' : 'pl_taunt'); u.target = k; break }
      if (W) {
        if ((tg.bc && tg.bc.hard) || u.hp < u.hpMax * .45) castSk(G, u, 'w_wall');
        // 别冲回去找后排，也别在过桥时用震地把追兵全晕在原地。震怒、回旋盾、嘲讽和减伤照常。
        const gathering=G.tw && ksPullGathering(G);
        if (!gathering && dist(u, tg) - tg.r > u.r + 60) castSk(G, u, 'w_charge');
        if (duel && !hasBuff(tg, 'w_tear', u.id)) castSk(G, u, 'w_tear');      // 破阵专属：流血断了就补
        if ((!gathering||G.tw.chain.joinedAt) && u.res >= 40 && (near(135) > 1 || u.res >= 78)) castSk(G, u, 'w_quake');
        castSk(G, u, 'w_slash');
      } else {
        if (u.hp < u.hpMax * .5) { u.ftarget = u.id; castSk(G, u, 'pl_ward') }
        if (u.cast || u.gcd > 0) return;
        if (still && u.hp < u.hpMax * .45 && G.party.length === 1) { u.ftarget = u.id; if (castSk(G, u, 'pl_light') === 'ok') return }
        if (duel && (castSk(G, u, 'pl_storm') === 'ok' || castSk(G, u, 'pl_blade') === 'ok')) return;      // 惩戒专属
        if (near(100) > 0 && castSk(G, u, 'pl_ground') === 'ok') return;
        castSk(G, u, 'pl_strike');
      }
    } break;
    case 'mage': {
      if (u.cast || u.gcd > 0) return;
      if (burst==='m_winter'){
        if(castSk(G,u,'m_ice')==='ok')return;
        if(!still && hasBuff(tg,'chill') && castSk(G,u,'m_bolt')==='ok')return;
      }
      if (!still) { castSk(G, u, 'm_ice'); return }
      if (near(120) > 0 && castSk(G, u, 'm_ring') === 'ok') return;
      if (tg.hp > 1500 * tg.pow && castSk(G, u, 'm_meteor') === 'ok') return;
      if (castSk(G, u, 'm_bolt') !== 'ok') castSk(G, u, 'm_ice');
    } break;
    case 'priest': {
      const ai = u.ai; let low = null, lv = 9, hurt = 0, dot = null;
      for (const p of G.party) if (p.alive) { const v = p.hp / p.hpMax; if (v < .72) hurt++; if (v < lv) { lv = v; low = p } if (!dot && hasBuff(p, 'dot') && !khReserved(G, p)) dot = p }
      if (!low || u.cast || u.gcd > 0) return;
      if (dot) { if (!ai.dsp) ai.dsp = G.t + .9 + G.rnd() * 1.2; if (G.t >= ai.dsp) { u.ftarget = dot.id; if (castSk(G, u, 'p_purify') === 'ok') { ai.dsp = 0; return } } } else ai.dsp = 0;
      if (burst==='p_sanctuary' && lv<.85 && low.shield<=0 && dist(u,low)<=HEAL_RANGE){
        u.ftarget=low.id;
        if(castSk(G,u,'p_ward')==='ok')return;
      }
      if (still && hurt >= 3 && castSk(G, u, 'p_prayer') === 'ok') return;
      const tk = G.tank || u, solo = G.kind === 'field' && G.party.length === 1 && foes.length <= 1 && !tg.elite && tg.lv <= u.lv + 1;
      if (tk.alive && tk.shield <= 0 && tk.hp < tk.hpMax * (solo ? .56 : .9) && foes.length) { u.ftarget = tk.id; if (castSk(G, u, 'p_ward') === 'ok') return }
      if (tk.alive && !hasBuff(tk, 'hot') && tk.hp < tk.hpMax * (solo ? .62 : .95)) { u.ftarget = tk.id; if (castSk(G, u, 'p_hot') === 'ok') return }
      u.ftarget = low.id;
      if (G.party.length === 1) {      // 一个人练级：血掉到一半再加，其余时间打
        if (lv < .5) { if (!hasBuff(u, 'hot') && castSk(G, u, 'p_hot') === 'ok') return; if (still && castSk(G, u, 'p_mend') === 'ok') return }
        if (still) castSk(G, u, 'p_smite'); return;
      }
      if (lv < .82) { if (still && castSk(G, u, 'p_mend') === 'ok') return; if (!hasBuff(low, 'hot') && lv < .7 && castSk(G, u, 'p_hot') === 'ok') return }
      if (still && lv >= .82 && u.res > u.resMax * .6) castSk(G, u, 'p_smite');
    } break;
    case 'hunter': {
      if (u.cast || u.gcd > 0) return;
      if (!still && burst==='h_gale' && castSk(G,u,'h_aim')==='ok')return;
      if (!still) { castSk(G, u, 'h_quick'); return }
      if (tg.hp > 1200 * tg.pow && castSk(G, u, 'h_rain') === 'ok') return;
      if (castSk(G, u, 'h_aim') !== 'ok') castSk(G, u, 'h_quick');
    } break;
    case 'rogue': {
      if (u.hp < u.hpMax * .85 && tg.target === u.id) castSk(G, u, 'r_evade');
      if (dist(u, tg) - tg.r > 120) castSk(G, u, 'r_step');
      if (u.gcd > 0) return;
      if (!hasBuff(tg, 'poison', u.id) && tg.hp > 500 * tg.pow && castSk(G, u, 'r_poison') === 'ok') return;
      if ((u.cp || 0) >= 4 || tg.hp < tg.hpMax * .08) {
        const result=castSk(G,u,'r_exec');
        // 等下一跳回能，别让低消耗技能一直抢走终结技的能量。
        if(result==='ok'||(result==='res'&&u.cp>=4))return;
      }
      castSk(G, u, 'r_cut');
    } break;
  }
}
// 秘境长读条和远程弹道在残血目标上容易打空。只有已经拉稳的小怪群才让近战收尾。
// 玩家点选、可打断读条、易伤、守卫和词缀任务仍优先。只换同组、在射程和视线内的目标。
function ksRangedAim(g,u,t,foes){
  if(!g.tw||g.stage.boss||u.pick||u.queue||foes.length<2||
      t.kind==='boss'||t.sumBy||t.bc?.intr||t.twGuard||t.ksRage||t.ksSoftUntil>g.t||
      (u.cls!=='mage'&&u.cls!=='hunter')||ksPullGathering(g))return null;
  // 只维持这次转火实际起读的目标。强制任务、手动点选、避险和失去视线仍可打断它。
  if(u.cast){
    if(!u.cast.ksAimed)return null;
    const b=g.byId[u.cast.tid];
    return b?.alive&&b.combat&&!b.reset&&b.twIdx===t.twIdx&&foes.includes(b)&&
      dist(u,b)-b.r<=CLS[u.cls].rng-30&&twFree(g,...plane(u),...plane(b))&&
      !(g.ks.has.xiangliu&&ksWet(g,b))?b:null
  }
  // 炎法炎弹和精准瞄射有读条及弹道，给近战多留一点收尾时间。
  const windup=u.flags?.khBranch===1&&u.sk?.includes(u.cls==='mage'?'m_bolt':'h_aim');
  if(t.hp>t.hpMax*(windup?.24:.14)||roleOf(u)!=='dps'||ksExperience(g,u)<7)return null;
  if(!g.party.some(v=>v!==u&&v.alive&&CLS[v.cls].auto?.melee&&v.target===t.id&&dist(v,t)-t.r<=v.r+MELEE_R))return null;
  let best=null;
  for(const e of foes){
    if(e===t||e.twIdx!==t.twIdx||!e.alive||!e.combat||e.reset||e.sumBy||e.kind==='boss'||
       e.hp<e.hpMax*.28||dist(u,e)-e.r>CLS[u.cls].rng-30||!twFree(g,...plane(u),...plane(e))||
       g.ks.has.xiangliu&&ksWet(g,e))continue;
    if(!best||e.hp>best.hp)best=e
  }
  return best
}
function botAI(G, u, dt) {
  const ai = u.ai, C = CLS[u.cls]; u.mx = u.my = u.togo = 0; if (u.dash || u.stun > 0) return;
  // 副本只沿用进场寻路。遇敌后根据正在发生的机制反应，不再每秒抽停手或站错位。
  if (u.skill !== undefined && (!khPveParty(G) || ai.walkIn) && skillAI(G, u, dt)) return;
  const foes = []; let boss = null; for (const e of G.units) if (e.team === 1 && e.alive && e.combat) { foes.push(e); if (e.kind === 'boss') boss = e }
  if(!foes.length&&G.landForces&&khSloughDuty(G,u))return;
  if (G.five && !foes.length) return khFiveWalk(G, u);
  if (!G.tw && G.five && u !== G.player && u.y > G.five.regions[G.stageI].hh - u.r) {
    khFiveNav(G, u, 0, 245, 12);
    return;
  }
  if (G.big && !foes.length) { raidWalk(G, u, dt); return }      /* 团本大地图：不在打的时候跟着走、领队往前推 */
  if (!foes.length) {      // 开打前：坦克等一会儿去拉怪，其他人原地
    if (u === G.tank && !G.cleared && G.t - G.stageT > 2.2) { const e = nearestEnemy(G, u); if (e) { u.target = e.id; if (castSk(G, u, 'w_charge') !== 'ok') moveTo(u, e.x, e.y, e.r + u.r + 20) } }
    return;
  }
  // 刚过门就开怪时，仍在上一翼的队员须走门洞入场，不能隔墙朝目标直线冲刺。
  if((G.dgId==='night'||(G.khLand&&(!G.boss?.combat||G.seal)))&&u!==G.player&&!G.seal?.closed&&G.player.alive&&
     regionAt(G.map,u.x,u.y)!==regionAt(G.map,G.player.x,G.player.y)){
    ai.goal=null;navTo(G,u,G.player.x,G.player.y,10);return;
  }
  if (G.ks && ksMove(G, u, dt, foes)) return;      /* 山海秘境：跑出毒池、着火了离队友远点 */
  if (G.kind === 'dungeon') {
    const md=mechDuty(G,u);
    if (md) {
      ai.goal=null; ai.dz=0;
      if (md===1 && u.cast && !khMgDodge(G,u)) cancelCast(G,u);
      if (md===1 && G.yd && ydGuard(G,u)) return;
      // 已分到站位任务的输出不改走位，仍可在原地向一键选中的紧急目标出手。
      let t0=G.byId[u.target];
      // 流波收圈后，远程会一直执行站位任务。小鲲死亡或回流时同步更新实际施法目标，
      // 否则即使 botAct 拿到了首领，castSk 仍在尝试对上一个已消失的小鲲施法。
      if(G.tw&&G.ks?.has.kunhua&&G.m5?.ta&&boss){
        const pick=G.byId[u.pick];
        const active=pick?.alive&&pick.combat&&pick.team===1;
        t0=active?pick:(ksTarget(G,u,boss,foes)||boss);
        u.target=t0.id;
      }
      if(G.khOrder?.focus?.job){
        const next=khOrderTarget(G,u,t0,foes);
        if(next&&next!==t0){t0=next;u.target=next.id}
      }
      botAct(G,u,t0 && t0.alive && t0.team===1 ? t0 : foes[0],foes,md===2,true);
      return;
    }
  }
  let dz = null, dzT = 99; for (const z of G.zones) if (z.team === 0 && z.kind !== 'soak' && z.t < dzT && inZone(z, u.x, u.y, 16)) { dz = z; dzT = z.t }
  if (dz && !(u === G.tank && dz.kind === 'cone')) {
    if (!ai.dz && !G.raid && khPartyAuto(G,u)) {
      ai.dz=2;
      const practice=khPartyFamiliarity(G,u)/KH_MASTERY_CAP;
      ai.react=.16+.1*G.rnd()+(1-practice)*(.36+.32*G.rnd());
    }else if (!ai.dz) { ai.dz = 1; ai.react = .25 + G.rnd() * .4 + (G.rnd() < .05 ? .7 : 0) }
    if (u.skill !== undefined && ai.dz === 1) { ai.dz = 2; ai.react = skillReact(G,u,dz) }
    ai.react -= dt;
    if (ai.react <= 0) { if (!escapeNear(G, u, dz)) escapeZone(G, u, dz); ai.goal = null; if (u.cast && !khMgDodge(G,u)) cancelCast(G, u); const t0 = G.byId[u.target]; botAct(G, u, t0 && t0.alive && t0.team === 1 ? t0 : foes[0], foes, false, true); return }
  } else ai.dz = 0;
  if(G.landForces&&!G.seal&&khForceBond(G,u,foes))return;
  // 目标：会加血的怪 > 会读条的怪和召出来的小怪 > 别的 > 首领
  let tg = foes[0], bp = -1; for (const f of foes) { const p = f.prio || f.def.prio || (f.kind === 'boss' ? 0 : 1); if (p > bp) { bp = p; tg = f } }
  if (u === G.tank) tg = boss || tg;
  else if (tg.sumBy && G.t - (G.addsT || 0) < (khPartyAuto(G,u) ? .15+ai.addDelay*(1-khPartyFamiliarity(G,u)/KH_MASTERY_CAP):ai.addDelay)) tg = boss || tg;
  if (G.kind === 'dungeon') tg = mech2Target(G, u, tg, foes) || tg;      // 第二个副本：该打哪只
  if (G.raid) tg = mech3Target(G, u, tg, foes) || tg;      /* 团本：该打哪只 */
  if (G.kind === 'dungeon') tg = mech4Target(G, u, tg, foes) || tg;      /* 第三个小副本：幻身时只打真身 */
  if (G.kind === 'dungeon') tg = mech5Target(G, u, tg, foes) || tg;      /* 第四个小副本：有大泡先打泡 */
  if (G.m7) tg = mech7Target(G, u, tg, foes) || tg;
  if(G.night)tg=ntTarget(G,u,tg)||tg;      /* 天倾墟：三祝的击杀顺序、相柳先砍头（23_mech7.js） */
  if(G.bp)tg=bpTarget(G,u,tg,foes);
  if(G.landForces&&!G.seal&&!boss)tg=khForceAim(G,u,foes,tg);
  if(G.courtMarch&&!G.night&&!boss)tg=ntColumnAim(G,u,foes,tg);
  if(G.khOrder?.focus)tg=khOrderTarget(G,u,tg,foes);
  let ranged;
  if (G.ks) tg = ksTarget(G, u, tg, foes) || (ranged=ksRangedAim(G,u,tg,foes)) || tg;      /* 山海秘境：转火小鲲、饕餮周压血线 */
  tg=khCatchAim(G,u,foes,tg);
  // 原本优先打后排读条怪，跨桥时它可能落后整座桥。坦克照看身边的怪，输出只跟打已经拉稳的。
  const gathering=G.tw && ksPullGathering(G);
  if(gathering && !u.pick && (u===G.tank || ksPullHoldDps(G,u))){
    let best=u===G.tank?u.r+MELEE_R:Infinity;
    for(const e of foes){
      const d=dist(u,e)-e.r;
      if(d<best && (u===G.tank || ksPullSafe(G,u,e))){best=d;tg=e}
    }
  }
  if (u.pick) { const pk = G.byId[u.pick]; if (pk && pk.alive && pk.team === 1 && pk.combat) tg = pk; else u.pick = 0 }      // 开着自动时玩家自己点了一个怪：先打它
  u.target = tg.id; const tk = G.tank, tt = tk && tk.alive ? G.byId[tk.target] : null, A = boss || (tt && tt.alive && tt.team === 1 ? tt : tg);
  // 躲圈和词缀避险优先。连拉时从第一拍跟上坦克，不能再按上一组的目标回头找站位。
  if (!gathering && u !== G.tank && G.t - G.pullT < .9) return;
  if ((u === G.player || u.meetSpec || khPartyUnit(G,u) ? roleOf(u) : C.role) === 'heal') {
    let low=null,lv=.8;
    if(G.khOrder?.rescue&&khRescueBot(G,u))low=khRescuePatient(G,u);
    else for(const p of G.party)if(p.alive&&p.hp/p.hpMax<lv){lv=p.hp/p.hpMax;low=p}
    if(low&&dist(u,low)>HEAL_RANGE-20){
      if(gathering)twMove(G,u,...plane(low),300);
      else if(G.map?.cragWays&&!G.seal)navTo(G,u,low.x,low.y,300);
      else moveTo(u,low.x,low.y,300);
      ai.goal=null;botAct(G,u,tg,foes,false,true);return;
    }
  }
  if(!dz&&G.khOrder?.move&&khOrderMove(G,u)){botAct(G,u,tg,foes,!u.mx&&!u.my,true);return}
  const guided=gathering && ksPullMove(G,u,foes);
  let still = guided || G.ks && !dz && ksPost(G,u,foes) ? !u.mx&&!u.my : botPos(G, u, tg, A);
  if (u.skill !== undefined && !khPveParty(G)) still = skillPos(G, u, tg, A, still);      /* 子：站错地方（21_skill.js） */
  if (u.mx !== 0 || u.my !== 0) for (const z of G.zones) if (z.team === 0 && inZone(z, u.x + u.mx * 26, u.y + u.my * 26, 10)) { u.mx = u.my = 0; still = u === G.tank || !!(C.auto && C.auto.melee); break }
  botAct(G, u, tg, foes, still && u.mx === 0 && u.my === 0);
  if(ranged && u.cast?.tid===ranged.id)u.cast.ksAimed=true;
}
/* 野外的自动战斗。G.autoOpt = {ax, ay, r, mobs, hold}：只在开自动的那个地方附近找怪（不会满地图跑），优先打任务要的怪，
   不主动惹精英和高两级以上的；血少了先歇着；hold（在营地里）时不主动找怪。没有 autoOpt 是测试用的老办法：挑 G.autoMob 里的怪打。 */
// 同一张图的地形同时约束近战追击和远程开火；只在视线被挡时求路。
function khFieldRoute(g,u,t){
  if(!g.ql&&!g.ridge)return false;
  const geo=g.ridge?Ridge.QGeo:QGeo,sub=!!g.ql?.sub;
  if(geo.clear(u.x,u.y,t.x,t.y,sub)){u.fieldRoute=null;return false}
  let a=u.fieldRoute;
  if(!a||g.t>=a.retry||a.id!==t.id||len2(a.x-t.x,a.y-t.y)>42){
    a=u.fieldRoute={id:t.id,x:t.x,y:t.y,retry:g.t+.6,road:geo.path(u.x,u.y,t.x,t.y,sub)||[]};
  }
  while(a.road.length&&dist(u,a.road[0])<5)a.road.shift();
  const n=a.road[0];
  if(n)moveTo(u,n.x,n.y,2);
  else if(!t.combat&&u.pick!==t.id){t.fieldBlocked=g.t+2;u.target=0}
  return true
}
function soloAI(G, u, dt) {
  const C = CLS[u.cls], O = G.autoOpt; u.mx = u.my = u.togo = 0; if (u.dash || u.stun > 0) return;
  const foes = []; for (const e of G.units) if (e.team === 1 && e.alive && e.combat) foes.push(e);
  if (u.hp < u.hpMax * .35 && foes.length) G.input.pot = 1;
  let dz = null; for (const z of G.zones) if (z.team === 0 && inZone(z, u.x, u.y, 16)) { dz = z; break }
  if (dz) { escapeZone(G, u, dz); if (u.cast) cancelCast(G, u); if (foes.length) botAct(G, u, foes[0], foes, false, true); return }
  let tg = null; const pk = u.pick ? G.byId[u.pick] : null; if (pk && pk.alive && pk.team === 1 && !pk.reset) tg = pk; else u.pick = 0;
  if (!tg && foes.length) { const cur = G.byId[u.target]; if (cur && cur.alive && cur.combat) tg = cur; else { let bd = 1e9; for (const e of foes) { const d = dist(u, e); if (d < bd) { bd = d; tg = e } } } }
  // 折磨术士：身上的咒够它倒下了，就先去挂下一只
  if (tg && !u.pick && u.wl?.ti === 0 && G.kind === 'field' && khWlDoomed(u, tg)) { const rest = foes.filter(e => !khWlDoomed(u, e)); tg = rest.length ? rest.reduce((a, b) => dist(u, a) <= dist(u, b) ? a : b) : null }
  if (!tg) {
    if (u.hp < u.hpMax * .85 || (u.resRegen && C.res.max > 100 && u.res < u.resMax * .4)) return;
    if (O && O.hold) return; let bs = 1e9;
    // 平时不碰高出两级以上的怪。任务点名要打的除外，不然等级落后时会站着不动。
    const hunt = O && u === G.player && typeof KhPosts === 'object' ? KhPosts.hunt() : null;
    for (const e of G.units) { if (e.team !== 1 || !e.alive || e.reset) continue;
      if (O) { if (e.fieldBlocked>G.t || e.elite || e.lv > u.lv + 2 && !hunt?.includes(e.mob) || len2(e.x - O.ax, e.y - O.ay) > O.r) continue } else if (G.autoMob && G.autoMob.indexOf(e.mob) < 0) continue;
      // 在挂机点范围内优先打任务怪，再按经验衰减降低灰色怪的优先级。
      const penalty = !O ? 0 : e.lv <= u.lv - 5 ? 700 : e.lv <= u.lv - 3 ? 220 : 0;
      const sc = dist(u, e) + penalty - (O && O.mobs && O.mobs.indexOf(e.mob) >= 0 ? 2800 : 0); if (sc < bs) { bs = sc; tg = e } }
  }
  if (!tg) return; u.target = tg.id;
  if(khFieldRoute(G,u,tg))return;
  const d = dist(u, tg) - tg.r, rg = C.auto && C.auto.melee ? u.r + 26 : C.rng - 50;
  if (d > rg) { moveTo(u, tg.x, tg.y, 4); botAct(G, u, tg, foes, false); return }
  botAct(G, u, tg, foes.length ? foes : [tg], true);
}
