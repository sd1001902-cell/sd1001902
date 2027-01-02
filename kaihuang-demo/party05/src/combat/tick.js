/* ---------- 每一拍 ---------- */
function cycleTarget(G, P) { const es = G.units.filter(e => e.team === 1 && e.alive && !e.reset && (e.combat || dist(P, e) < 520)); if (!es.length) return; es.sort((a, b) => dist(P, a) - dist(P, b)); const i = es.findIndex(e => e.id === P.target); P.target = es[(i + 1) % es.length].id }
function usePotion(G, P) { if (!P.alive || P.pot <= 0 || P.potCd > 0 || P.hp >= P.hpMax) return false; P.pot--; P.potCd = 45; healU(G, P, P, P.hpMax * .35, 1); ev(G, { k: 'pot', u: P.id }); return true }
function inputPick(G, P, I, auto) {
  if (I.target) { const t = G.byId[I.target]; if (t && t.alive && t.team === 1) { P.target = P.aimed = t.id; P.aimedT = G.t; if (auto) P.pick = t.id } I.target = 0 }
  if (I.cycle) { cycleTarget(G, P); if(G.bp)bpSelect(G,G.byId[P.target]); P.aimed = P.target; P.aimedT = G.t; if (auto) P.pick = P.target; I.cycle = 0 }
  if (I.ftarget >= 0) { P.ftarget = P.ftarget === I.ftarget ? 0 : I.ftarget; I.ftarget = -1 }
  if (I.pot) { I.pot = 0; usePotion(G, P) }
}
function applyInput(G, P, I) {
  const controlled = khPlayerControl(G), requested = I.press.length || I.pot;
  if (controlled) P.chase = null;
  let mx = I.mx, my = I.my; const l = len2(mx, my); if (l < .05) { mx = my = 0 } else { mx /= l; my /= l; P.chase = null }
  const before = P.target, ally = P.ftarget, pots = P.pot;
  if (G.khRegrouping && (mx || my || I.press.length)) G.khRegrouping = false;
  P.mx = mx; P.my = my; inputPick(G, P, I, false);
  if (G.khDuty && (mx || my || pots !== P.pot || before !== P.target || ally !== P.ftarget)) khRaidActive(G);
  // 野外手动和基础自动：锁着的那只没和我打，却有别的怪正咬着我，就换成咬我的那只。自己刚点的目标三秒内不动。
  const cur = G.byId[P.target]; if (!cur || !cur.alive || cur.reset) { const e = khFoxHide(G, P) ? null : nearestEnemy(G, P, true); P.target = e ? e.id : 0 }
  else if (G.kind === 'field' && !(P.aimed === cur.id && G.t - P.aimedT < 3) && !(cur.threat?.[P.id] > 0)) { const e = nearestEnemy(G, P, true); if (e && e !== cur && e.target === P.id) P.target = e.id }
  const ft = G.byId[P.ftarget]; if (ft && !ft.alive) P.ftarget = 0;
  for (const i of I.press) if (P.sk[i]) {
    if (G.khDuty) khRaidActive(G);
    meleeCast(G, P, P.sk[i], true);
  }
  I.press.length = 0;
  if (controlled) {
    // 只补空档。绝不向输入队列塞按键，不抢手动预按，不走按住连放和近战追击。
    if (G.khBasic === true && !requested && !P.queue && !P.cast && !(P.gcd > 0)) {
      const id = khBasicId(P);
      if (khBasicReady(G, P, id, P.target)) castSk(G, P, id, false, true);
    }
    return;
  }
  if (!G.raid) for (let i = 0; i < SK_SLOTS; i++) if (I.hold[i] && P.sk[i] && SK[P.sk[i]].gcd) meleeCast(G, P, P.sk[i], false);      // 按住不放：一好就接着放
  // 追击：按了近战技能但够不着，就自己朝目标跑过去，到了就出手；推轮盘随时打断
  const ch = P.chase; if (ch) {
    const tg = G.byId[P.target]; ch.t -= TICK;
    if (!tg || !tg.alive || tg.reset || ch.t <= 0 || P.stun > 0) P.chase = null;
    else { const d = dist(P, tg) - tg.r; if (d <= P.r + MELEE_R - 6) { P.chase = null; castSk(G, P, ch.id, false) } else { const dx = tg.x - P.x, dy = tg.y - P.y, dd = len2(dx, dy) || 1; P.mx = dx / dd; P.my = dy / dd } }
  }
}
function meleeCast(G, P, id, loud) { const r = castSk(G, P, id, loud); if (!G.raid && !khPlayerControl(G) && r === 'range' && SK[id].range === 'melee') P.chase = { id, t: 1.5 }; return r }
function unitUpdate(G, u, dt) {
  if(u===G.player&&typeof khCraftTick==='function')khCraftTick(G,u,dt);
  if (u.gcd > 0) u.gcd -= dt; for (const k in u.cds) if (u.cds[k] > 0) u.cds[k] -= dt; if (u.potCd > 0) u.potCd -= dt;
  if (u.hitT > 0) u.hitT -= dt; u.actT += dt; if (u.stun > 0) u.stun -= dt;
  if (u.stk && (u.stk.t -= dt) <= 0) {
    if (u.stk.id === 'charge' && u.t2s) u.t2s.dis = 0;
    u.stk = null;
  }
  if (u.pet && u.alive) {
    if(!G.crown||!crownPetRoute(G,u,dt))petTick(G,u,dt);
    if(G.crown){
      crownHallBound(u.pet,8);
      if(u.pet.x>=4610&&u.pet.y<0&&crownOnLedge(G)){
        ntRiderClip(G.seal?.court?.zone===17||G.crownFallen?crownWalkable(G):CROWN_LANDING,u.pet,8);
        crownColumnClip(G,u.pet,8);
      }
    }
  }
  if (u.wl && u.alive) khWlUpdate(G, u, dt);      /* 术士的异兽、号令、接回抽魂（combat/warlock.js） */
  if (u.t2 && u.alive) tal2Tick(G, u, dt);      /* 天赋第二层以后每一拍的事（21_tal2.js） */
  for (let i = u.buffs.length - 1; i >= 0; i--) {
    const bf = u.buffs[i];
    if(bf.id==='drain' && bf.khDual!==undefined && !bf.khReady && (bf.by===G.player?.id||khPartyUnit(G,G.byId[bf.by])))khHolyDual(G,u,bf,dt);
    bf.t -= dt;
    if (G.led) G.led.at(bf.by, bf.lsk);      /* 伤害统计按来源记账：这一下算谁的哪一招（24_led.js，寅） */
    if(WL_CURSE[bf.id]||bf.id==='wl_husk'){khWlTick(G,u,bf,dt);if(!u.alive)return}
    else if(bf.id==='w_tear'||bf.id==='w_deep'){khWarBleed(G,u,bf,dt);if(!u.alive)return}
    else if (bf.id==='khIgnite') { khIgniteTick(G,u,bf,dt); if(!u.alive)return }
    else if (bf.id === 'hot') { bf.acc += dt; if (bf.acc >= 1) { bf.acc -= 1; healU(G, G.byId[bf.by] || null, u, bf.hps, 1, true,false,'hot') } }
    else if (bf.id === 'dot') { bf.acc += dt; if (bf.acc >= 1) { bf.acc -= 1; dealDmg(G, null, u, u.hpMax * bf.pct, { raw: 1, khN: bf.a?.n }); if (!u.alive) return } }
    else if (bf.id === 'poison' || bf.id === 'bleed' || bf.id === 'sear' || bf.id === 'pyro' || bf.id === 'drain' || bf.id === 'khEmber') { bf.acc += dt; if (bf.acc >= 1) { bf.acc -= 1; const s = G.byId[bf.by]; if (s) { dealDmg(G, s, u, bf.dps, { raw: 1, khPoison:bf.id==='poison',khPeriodic:bf.id }); if (bf.leech && s.alive) healU(G, s, s, bf.dps * bf.leech, 1) } if (!u.alive) return } }
    if (bf.t <= 0) u.buffs.splice(i, 1);
  }
  if (u.shield > 0) { u.shieldT -= dt; if (u.shieldT <= 0) { u.khWardSource=null; u.t2ward=0; wardEnd(G, u) } }
  if (u.resRegen) u.res = Math.min(u.resMax, u.res + u.resRegen * dt * (u.team === 0 && G.pb.r_oil > 0 ? 1.1 : 1));
  if (u.team === 0 && G.calm > 4) { const recovery=typeof khCraftBonus==='function'?khCraftBonus(G,u,'regen'):0;
    u.hp = Math.min(u.hpMax, u.hp + u.hpMax * (.07+recovery) * dt); if (u.cls === 'warrior') u.res = Math.max(0, u.res - 4 * dt); else if (u.resRegen) u.res = Math.min(u.resMax, u.res + u.resMax * .06 * dt) }
  u.moving = 0;
  const rushing=G.crown&&u.team===0&&crownRushStep(G,u,dt);
  if (!rushing&&u.dash) {
    const tg = G.byId[u.dash.tid]; u.dash.t += dt;
    if (!tg || !tg.alive || u.dash.t > .8) u.dash = null;
    else { const dx = tg.x - u.x, dy = tg.y - u.y, d = len2(dx, dy), stop = tg.r + u.r + 8; if (d <= stop + 2) u.dash = null; else { const st = Math.min((G.crown&&u.team===0&&G.night?.type==='nt_dragon'?CROWN_RUSH:1500) * dt, d - stop); u.x += dx / d * st; u.y += dy / d * st; u.face = datan2(dy, dx); u.moving = 1; u.walk += st * .11 } }
  } else if (!rushing && (u.mx !== 0 || u.my !== 0) && u.stun <= 0 && !hasBuff(u, 'root')) {
    if (u.cast&&!khOrSkate(G,u,u.cast.id)) cancelCast(G, u);
    let sp = u.spd * (typeof khRideSpeed==='function'?khRideSpeed(G,u):1);
    // 幽都长廊脱战快行，坐骑、后排追赶按较快者计算。
    if(G.ydRaid&&G.landForces&&G.heroic&&G.landPace==='bold'&&u.team===0&&!G.seal&&G.calm>4&&!raidFighting(G))
      sp=Math.max(sp,u.spd*1.55);
    else if(G.ydRaid&&u.team===0&&u!==G.player&&!G.seal&&G.calm>2&&!raidFighting(G)){
      const gap=dist(u,G.player);
      if(gap>545)sp*=1+Math.min(.45,(gap-545)/345);
    }
    if(G.bp?.plan.speed)sp*=G.bp.plan.speed(G,G.bp.boss,G.bp,u)??1;
    if (hasBuff(u, 'slow')) sp *= .6;
    { const s2 = sp * (u.team === 0 && G.pb.h_horn > 0 ? 1.08 : 1); u.x += u.mx * s2 * dt; u.y += u.my * s2 * dt } u.moving = 1; u.walk += sp * len2(u.mx, u.my) * dt * .11;
    if (u.team === 0 || !u.combat) u.face = datan2(u.my, u.mx);
  }
  const tx=u.x,ty=u.y;
  clampB(G, u);
  if(rushing&&(Math.abs(tx-u.x)+Math.abs(ty-u.y)>.001))delete G.night.crownRush[u.id];
  const b = G.boss; if (b && u !== b && b.alive) { const dx = u.x - b.x, dy = u.y - b.y, d = len2(dx, dy), min = b.r * .8 + u.r * .6; if (d < min) { if (d < .01) u.y += min; else { u.x = b.x + dx / d * min; u.y = b.y + dy / d * min } } }
  // 首领的实体挤开人物后再约束一次，防止脚点跨过王座地坪的后沿。
  // 与 clampMap 的封场名单一致。其他区域仍然更新，不能把待战的黑龙和过桥守军拉进王座。
  if(G.crown&&G.seal?.closed&&G.seal.court?.zone===16&&u!==b&&
      (u.team===0?u.sealIn:u.sumBy===G.seal.b))ntRoomClip(G.seal.court,u,u.r);
  if (u.team !== 0) return;
  // 强化过期时不把原来的预按降为一次昂贵的普通读条。
  if(u.queue?.khProc && u.queue.khProc!==khReady(G,u.queue.id,khPartyUnit(G,u)?u:G.player))u.queue=null;
  if (u.queue?.khPre && !khPreValid(G,u,u.queue)) {
    ev(G,{k:'fail',why:'notarget',id:u.queue.id}); u.queue=null;
  }
  if (u.cast?.khBasic) {
    const c = u.cast, q = u.queue;
    // 两招资源不足时，把资源留给已经预按的手动技能。
    if (!khBasicReady(G, u, c.id, c.tid) || (q?.khPre && q.id !== c.id && u.res - c.cost < khSkillCost(G,u,q.id))) cancelCast(G, u);
  }
  if (u.cast) { u.cast.t += dt; if (u.cast.t >= u.cast.dur) finishCast(G, u) }
  if (u.queue) {
    const q = u.queue; q.t -= dt;
    const result = castSk(G, u, q.id, false);
    if (result === 'ok' || q.t <= 0) {
      if (q.khPre && result !== 'ok') ev(G, { k: 'fail', why: result, id: q.id });
      u.queue = null;
    }
  }
  // 普攻：只打已经开打的怪
  const A = CLS[u.cls].auto; if (!A) return;
  if (u.autoT > 0) u.autoT -= u.pet ? khPetDelta(G,u,dt) : dt;
  // 团本普攻只在手动出手后的短窗口内接续，且背身躲凝视时不能强行转回去。
  if (G.raid && u === G.player && (!(G.khSwingUntil > G.t) || (G.yd && G.yd.gaze))) return;
  if (u.cast || u.stun > 0 || u.dash || u.autoT > 0) return;
  const tg = G.byId[u.target]; if (!tg || !tg.alive || tg.team === u.team || !tg.combat) return;
  if (ksPullHoldDps(G,u) && (!u.moving || !ksPullSafe(G,u,tg))) return;
  if ((u.kind === 'bot' || khPveParty(G)&&u===G.player&&G.auto&&!G.manual) && u !== G.tank && G.t - G.pullT < .9) return;
  const d = dist(u, tg) - tg.r; if (d > (A.melee ? u.r + MELEE_R : A.range)) return;
  if (!A.melee && u.moving) return;
  // 骑着路过不挥刀。主角停下来站在怪跟前才算要打，先下马
  if (khSaddled(G,u)) { if (u !== G.player || u.moving) return; khDismount(G) }
  const weapon=u.sec?.weapon, swing=weapon?weapon.min+Math.floor(G.rnd()*(weapon.max-weapon.min+1)):A.dmg;
  u.autoT = (weapon?.iv||A.iv) * khPace(G,u) * hasteK(u) * (G.ks?ksSwift(G):1) / (khBurstKey(G,u)==='w_riot'?1.5:1) / khV2Speed(G,u); if (!u.moving) u.face = datan2(tg.y - u.y, tg.x - u.x);
  if (u.act !== 'skill' || u.actT > .3) { u.act = A.melee ? 'atk' : 'shoot'; u.actT = 0 }
  if (G.led) G.led.at(u.id, 'auto');      /* 伤害统计按来源记账：这一下算谁的哪一招（24_led.js，寅） */
  if (A.melee) { dealDmg(G, u, tg, swing, { phys: 1, melee: 1, khFrom:'auto',khAuto:1 }); if (u.cls === 'warrior') gainRes(u, 8 * (u.rageK || 1)); ev(G, { k: 'swing', u: u.id, t: tg.id }) }
  else { addProj(G, u, tg, A.proj, 840, { dmg: swing * u.pow, khFrom:'auto',khAuto:1,phys: A.proj === 'arrow' ? 1 : 0 }); ev(G, { k: 'shoot', u: u.id }) }
  if (u.cls === 'warrior' && u.res >= WAR_OVF.at && u.lv >= WAR_OVF.lv && roleOf(u) === 'dps' && tg.alive) warOverflow(G, u, tg);      /* 怒溢：输出战士怒气快满时，这一下普攻多耗怒、多砍一截（21_tal2.js） */
}
function tickG(G) {
  if(G.crownTransfer&&crownTransitTick(G))return;
  if(G.bp&&G.state!=='play')bpEnd(G,false);
  if (G.raid) { G.auto = false; G.manual = true; G.player.chase = null }
  if(G.state!=='play'){
    if(G.khProc||G.khPathState)khResetPaths(G);
    for(const u of G.party)if(khPartyUnit(G,u)&&(u.khProc||u.khPathState||u.khGlint))khResetPaths(G,u);
  }
  if (G.kind === 'arena') return arenaTick(G);                      // 竞技场：自己的一拍（22_arena.js）
  if (G.kind === 'bg') return bgTick(G);                            /* 战场：自己的一拍（23_bg.js） */
  const dt = TICK; if (G.state === 'done') return;
  G.tick++; G.t += dt;
  for (const u of G.units) { u.px = u.x; u.py = u.y }
  if (G.state !== 'play') { for (const u of G.units) u.actT += dt; if (G.state === 'ending') { G.endIn -= dt; if (G.endIn <= 0) G.state = 'done' } return }
  khGearRepair.tick(G);
  if (G.khDuty?.rage) {
    khHeroRageTick(G);
    if (G.state!=='play') return;
  }
  if(G.bp)bpTick(G,dt);
  khTickPaths(G,dt);
  if(G.player.khSoul)khLegendTick(G,G.player);
  if(typeof khCrewCare==='function')khCrewCare(G,dt);
  khOrTick(G);      /* 天赋橙装（combat/orange.js），玩家和电脑队友 */
  // 与生命回复使用同一脱战阈值。离开本场一次性清除月华、风矢及其他跨技能进度。
  if(G.calm<=4)G.khSuEngaged=true;
  else if(G.khSuEngaged&&!G.units.some(e=>e.team===1&&e.alive&&e.combat)){
    khSuReset(G);G.khSuEngaged=false
  }
  for(const u of G.party){      /* 团本套装（combat/suits.js） */
    if(u.khSuVeils?.[0]?.until<=G.t)khSuAbsorb(G,u,0);
    if(u.flags?.khSu2||u.flags?.khSu4||u.flags?.khSu6||u.khSu)khSuTick(G,u);
  }
  const P = G.player, I = G.input, manual = !G.auto || I.mx > .05 || I.mx < -.05 || I.my > .05 || I.my < -.05; G.calm += dt; G.manual = manual;      // 开着自动，摇杆一动就归手动
  if(G.khOrder||G.khWheel)khOrderTick(G);
  if(G.khDuty||G.khTips)khTacticTick(G);
  khBurstTick(G,manual);
  if (G.five) khFiveInput(G);
  if(khHasAtlas(G))ntAtlasInput(G);
  if (!P.alive) { I.press.length = 0; I.target = 0; I.cycle = 0; I.ftarget = -1; I.pot = 0 }
  else if (manual) { applyInput(G, P, I); if (G.five?.walk) khFiveRoute(G); if(G.ntRoute)ntAtlasWalk(G) }
  else { inputPick(G, P, I, true); for (const i of I.press) if (P.sk[i]) castSk(G, P, P.sk[i], true); I.press.length = 0 }
  for (let i = 0; i < G.units.length; i++) {
    const u = G.units[i]; if (!u.alive) { u.actT += dt; u.deadT += dt; continue }
    if (u.team === 1) { if (u.combat) G.calm = 0; mobAI(G, u, dt) } else if (u !== P) botAI(G, u, dt); else if (!manual) { if (G.kind === 'field') soloAI(G, u, dt); else botAI(G, u, dt) }
  }
  for (let i = 0; i < G.units.length; i++) { const u = G.units[i]; if (u.alive && G.state === 'play') {
    if(G.tw)twGuide(G,u);else if(G.stage?.fork)ksStarWaypoint(G,u);
    if(G.ydRaid&&u===P)ydStep(G);
    if(G.rideQuest&&u.team===0)rqMotion(G,u);
    unitUpdate(G, u, dt)
  } }
  // 飞行物
  for (let i = G.proj.length - 1; i >= 0; i--) {
    const p = G.proj[i]; if (G.state !== 'play') break; const src = G.byId[p.s];
    if (G.led) G.led.at(p.s, p.lsk);      /* 伤害统计按来源记账：这一下算谁的哪一招（24_led.js，寅） */
    if (p.k === 'meteor') { p.t -= dt; if (p.t <= 0) { G.proj.splice(i, 1); ev(G, { k: 'boom', x: p.x, y: p.y, r: 95, fire: 1 }); if (src) for (const e of G.units) if (e.team === 1 && e.alive && len2(e.x - p.x, e.y - p.y) - e.r <= 95) dealDmg(G, src, e, e.id === p.tid ? p.dmg : p.dmg * .5, src.cls==='hunter'?{raw:1,khSkill:'h_bomb',khV2Trap:p}:{raw:1}) } continue }
    const tg = G.byId[p.tid]; if (!tg || !tg.alive || !src || (p.khBasic && (!tg.combat || tg.reset))) { G.proj.splice(i, 1); continue }
    p.px = p.x; p.py = p.y; const dx = tg.x - p.x, dy = tg.y - p.y, d = len2(dx, dy), st = p.spd * dt;
    if (d <= st + tg.r * .6) {
      if (p.khBasic) src.khBasicAct = true;
      if (src.t2) src.t2p = p;      /* 天赋第二层以后：这一下是哪种飞行物（21_tal2.js） */
      G.proj.splice(i, 1); ev(G, { k: 'hit', p: p.k, t: tg.id }); const r = khProjectileDamage(G,src,tg,p);
      if (p.khBurst && r && khProcActor(G,src)) khArcBurst(G,src,tg,true);
      if (src.t2) tal2Proj(G, src, tg, p, r);
      if (p.khBasic) src.khBasicAct = false;
      if (p.slow && p.khLanded && tg.alive) addBuff(tg, 'chill', 5); if (p.slow && p.khLanded && tg.kind === 'mob' && tg.alive) addBuff(tg, 'slow', p.slow); if (p.hs && r < 0 && src !== G.player) khOldStreak(G,src,p);
    } else { p.x += dx / d * st; p.y += dy / d * st }
  }
  for (const k in G.pb) if (G.pb[k] > 0) G.pb[k] -= dt;
  if (G.pb.p_pray > 0) { G.pbT += dt; if (G.pbT >= 3) { G.pbT -= 3; for (const u of G.party) if (u.alive && u.hp < u.hpMax) healU(G, null, u, u.hpMax * .01, 1) } }
  if (G.kind === 'dungeon') mechTick(G, dt);
  // 地上的范围到点就炸
  for (let i = G.zones.length - 1; i >= 0; i--) {
    const z = G.zones[i]; if (!z) continue;      // 上一个圈炸完，施法的怪被反伤打死，它的圈会一起没掉
    z.t -= dt; if (z.t > 0) continue;
    if (z.kind === 'soak') { G.zones.splice(i, 1); soakHit(G, z); if (G.state !== 'play') break; continue }
    G.zones.splice(i, 1); const src = G.byId[z.s] || null; ev(G, { k: 'boom', x: z.x, y: z.y, r: z.r || z.len, kind: z.kind, a: z.a, half: z.half, len: z.len, w: z.w, star: z.star ? 1 : 0 });
    if(z.rqHonor&&G.crown&&G.bp?.id==='nt_rider'&&G.bp.boss===src){
      G.bp.triple=G.rideQuest?.checks===3&&P.alive&&!inZone(z,P.x,P.y,0);
    }
    if (G.khDuty && P.alive && z.kh && inZone(z, P.x, P.y, 0)) {
      if (z.kh === 'cloud') khCall(G, 'cloud', '没躲开疫云，净化后尽快移开', -1);
      else if (z.kh === 'spread') khCall(G, 'spread', '站在原地吃到余震，先散开', -1);
      else if (z.kh === 'lanes' && G.khDuty.lanes) { G.khDuty.lanes = 0; khCall(G, 'lanes', '没躲过' + z.n + '，下次向侧面走', -1) }
    }
    // 团伤跟随真实场地，和只面向存活玩家的点名提示分开处理。
    const waveKey=z.khWave||z.kh;
    let impact=false;
    for (const u of G.units) if (u.team === z.team && u.alive && inZone(z, u.x, u.y, 0)) {
      if (G.khDuty && u.kind==='bot' && !(u.swal>0) && !(z.kind==='cone' && skIsTank(G,u)))
        khCrewLearn(G,u,khCrewZoneKey(G,z));
      if (waveKey && !impact && src?.kind==='boss' && !(u.swal>0)) {
        impact=true;
        if (G.khDuty?.review) khReviewFault(G,waveKey);
        if (waveKey==='cloud' && src.mob==='t_fei') khAftershock(G,src,'疫云扩散',.39,3,[24,.715,1.04]);
        if (waveKey==='spread' && src.mob==='t_taowu') khAftershock(G,src,'凶顽余震',.88);
        if (waveKey==='spread' && src.mob==='t_taotie') khAftershock(G,src,'吞噬后未散开',.44);
        if (waveKey==='lanes' && src.mob==='tq_xiqu') khAftershock(G,src,'落木震地',.61);
        if (waveKey==='lanes' && src.mob==='tq_gonggong') khAftershock(G,src,'天裂余波',.44);
      }
      // 坠星：吃一个留「灼伤」30 秒，带着灼伤再吃一个伤害翻倍——失误一次能救回来，连着失误就倒
      const bn = z.star ? hasBuff(u, 'burn') : null, k = (bn ? 1 + bn.n : 1) * dgAvK(G, u, z);      /* 前四个五人本：站在范围里的人挨得更重（24_cost.js） */
      dealDmg(G, src, u, z.dmg * k, { phys: z.phys, av: 1, raw: 1, khN: z.n }); if (z.star && u.alive) addBuff(u, 'burn', 30, { n: (bn ? bn.n : 0) + 1 }); if (z.stun && u.alive) u.stun = Math.max(u.stun, z.stun);
      // 先挨这一下，再叠永夜烙印。反过来的话满血踩一次就倒，和「满血留一口气」的规矩对不上。
      if (z.ntShock && u===P && src?.id===G.night?.b) ntFaultWave(G,z.ntShock);
    }
    if (G.state !== 'play') break;
  }
  // 己方的持续区域（灼地、箭雨）：每半秒伤一次
  for (let i = G.fz.length - 1; i >= 0; i--) {
    const f = G.fz[i]; f.t -= dt; f.acc += dt; const src = G.byId[f.by];
    if (G.led) G.led.at(f.by, f.lsk);      /* 伤害统计按来源记账：这一下算谁的哪一招（24_led.js，寅） */
    if (f.acc >= .5 && src) { f.acc -= .5; for (const e of G.units) if (e.team === 1 && e.alive && !e.reset && len2(e.x - f.x, e.y - f.y) - e.r <= f.r) dealDmg(G, src, e, f.dmg, { thr: f.thr, nocrit: 1,khPeriodic:f.k }) }
    if (f.t <= 0 || !src) G.fz.splice(i, 1);
  }
  for (let i = G.traps.length - 1; i >= 0; i--) {
    const tr = G.traps[i]; tr.t -= dt; let hit = null; const src = G.byId[tr.by];
    if (G.led) G.led.at(tr.by, tr.lsk || 'h_trap');      /* 伤害统计按来源记账：这一下算谁的哪一招（24_led.js，寅） */
    for (const e of G.units) if (e.team === 1 && e.alive && !e.reset && len2(e.x - tr.x, e.y - tr.y) - e.r <= tr.r) { hit = e; break }
    if (hit && src) { G.traps.splice(i, 1); ev(G, { k: 'trap', x: tr.x, y: tr.y, boom: tr.boom ? 1 : 0 }); dealDmg(G, src, hit, tr.dmg, { raw: 1 }); if (hit.alive && hit.kind === 'mob') addBuff(hit, 'root', tr.root); if (tr.boom) for (const e of G.units) if (e.team === 1 && e.alive && e !== hit && len2(e.x - tr.x, e.y - tr.y) - e.r <= 110) dealDmg(G, src, e, tr.boom, { raw: 1 }) }
    else if (tr.t <= 0) G.traps.splice(i, 1);
  }
  if (G.kind === 'dungeon') skillTick(G, dt);      /* 子：失误统计，只数数（21_skill.js） */
  if (G.state !== 'play') return;
  if (G.kind === 'field') fieldTick(G, dt); else dungeonTick(G, dt);
  if(G.landForces){khForceTick(G);khLandSaveMarch(G)}
  if(G.crown){ntCourtSkirmish(G);ntCourtRecord(G)}
  // 尸体留 6 秒就清掉
  if (G.tick % 30 === 0) for (let i = G.units.length - 1; i >= 0; i--) { const u = G.units[i]; if (u.team === 1 && !u.alive && u.deadT > 6) { G.units.splice(i, 1); delete G.byId[u.id] } }
}
/* ---------- 野外 ---------- */
const FIELD_DMG = .85;      // 野外的怪手轻一点：练级是放松的，难的留给精英和副本
function zoneSpawns(Z) {      // 按地图数据把怪摆出来：每片区域几窝，一窝一到两只，窝和窝之间隔开，免得一拉拉一串（位置是定死的）
  const R = mkRng(4711), out = [], cs = []; let pack = 0;
  for (const A of Z.areas) {
    const kinds=[...new Set(A.mobs)];
    for (let i = 0; i < A.packs; i++) {
      let cx = 0, cy = 0;
      for (let k = 0; k < 60; k++) { const a = R() * TAU, d = Math.sqrt(R()) * A.r; cx = A.x + dcos(a) * d; cy = A.y + dsin(a) * d; const min = 250 - k * 2.5; let ok = len2(cx - Z.camp.seal[0], cy - Z.camp.seal[1]) > 430 && len2(cx - Z.camp.star[0], cy - Z.camp.star[1]) > 430; for (const c of cs) if (len2(c[0] - cx, c[1] - cy) < min) { ok = false; break } if (ok) break }
      cs.push([cx, cy]); const n = A.size[1] > A.size[0] && R() < .35 ? A.size[1] : A.size[0]; pack++;
      // 每种至少安排一窝，后续仍按原权重抽取。保留随机数调用次序，地点和等级不变。
      for (let j = 0; j < n; j++){
        const pick=A.mobs[Math.floor(R()*A.mobs.length)];
        out.push({ mob: kinds[i]||pick, lv: A.lv[0] + Math.floor(R() * (A.lv[1] - A.lv[0] + 1)), x: cx + (j ? (R() - .5) * 90 : 0), y: cy + (j ? 30 + R() * 40 : 0), pack, area: A.id });
      }
    }
  }
  for (const e of Z.elites) { pack++; out.push({ mob: e.mob, lv: e.lv, x: e.x, y: e.y, pack, elite: 1 }) }
  return out;
}
function newField(ps, fac, seed, opts) {
  if (opts && opts.zone) setZone(opts.zone);      // 去哪张图（不写就是当前这一张）
  const G = baseG('field', seed, opts), Z = ZONE; G.zone = Z; G.fac = fac; G.bounds = { t: 'r', w: Z.w, h: Z.h }; G.camp = Z.camp[fac];
  const at = (opts && opts.at) || [G.camp[0], G.camp[1] + 70]; mkHero(G, ps, at[0], at[1], true);
  G.spawns = zoneSpawns(Z); G.spawns.forEach((s, i) => mkMob(G, s.mob, s.lv, s.x, s.y, { spawnI: i, pack: s.pack, dmgK: FIELD_DMG }));
  G.pull = true; return G;
}
function fieldTick(G, dt) {
  // 怪到点重新刷出来；人正站在跟前就晚十来秒再刷，不会一直不刷
  const P = G.player;
  for (let i = G.respawn.length - 1; i >= 0; i--) { const r = G.respawn[i]; r.t -= dt; if (r.t <= 0) { const s = G.spawns[r.i]; if (len2(P.x - s.x, P.y - s.y) < 260 && (r.hold || 0) < 3) { r.t = 4; r.hold = (r.hold || 0) + 1; continue } G.respawn.splice(i, 1); mkMob(G, s.mob, s.lv, s.x, s.y, { spawnI: r.i, pack: s.pack, dmgK: FIELD_DMG }) } }
  if (!P.alive) { G.pdead -= dt; if (G.pdead <= 0) { P.alive = true; P.hp = Math.round(P.hpMax * .6); P.x = P.px = G.camp[0]; P.y = P.py = G.camp[1] + 70; P.act = ''; P.buffs.length = 0; P.res = CLS[P.cls].res.start; P.target = 0; for (const e of G.units) if (e.team === 1 && e.alive && e.combat) mobReset(G, e); G.zones.length = 0; ev(G, { k: 'respawn' }) } }
}
/* @include combat/five-map.js */
/* ---------- 副本 ---------- */
function newDungeon(ps, id, seed, opts) {
  if (DUNGEON[id].size > 5) {
    const g=newRaid(ps,id,seed,opts);
    // 王庭的主城、集合石和周进度续打共用新战场。显式关闭只用于旧路线的本地回归。
    if((id==='youdu'||id==='tianqing')&&!opts?.ks&&opts?.landRun!==false){
      g.landPace=ntCourtPace(opts?.landPace??opts?.landOwner?.khMarch?.[id]);
      khForceDeploy(g,{...opts,landPace:g.landPace});
      khLandRestore(g,opts||{});
    }
    if(id==='night'&&!opts?.ks&&opts?.crown!==false){
      crownSetup(g);
      ntCourtDeploy(g,opts);
      ntCourtResume(g,opts);
    }
    return g
  }      /* 十人团本（首领的机制（三）一段） */
  const G = baseG('dungeon', seed, opts), DG = opts?.ks ? ksDungeonDef(id) : DUNGEON[id], role = ps.role || CLS[ps.cls].role, L = DG.lv; G.dg = DG; G.dgId = id; G.stageI = -1; G.hpT = dgTalK(id); // 五人本全队同等承伤，不加载十人战的队友修正。
  if (!opts?.ks&&twRealmDefs[id]) twLevelInit(G,id);      /* 普通五人本：和秘境同一张图，另记一份进度（trails/leveling.js） */
  if (opts?.ks) ksInit(G, id, opts.ks);      /* 山海秘境：满级的本，按层数缩放（raid/keystone.js） */
  const dps = ['mage', 'hunter', 'rogue'].filter(c => c !== ps.cls), bs = c => botSheet(c, L, ps.fac);
  const order = role === 'tank' ? [ps, bs('priest'), bs('mage'), bs('hunter'), bs('rogue')] : role === 'heal' ? [bs('warrior'), ps, bs('mage'), bs('hunter'), bs('rogue')] : [bs('warrior'), bs('priest'), ps, bs(dps[0]), bs(dps[1])];
  let si = 0;
  for (const s of order) { const u = mkHero(G, s, 0, 0, s === ps), r = roleOf(u), A = CLS[u.cls].auto; if (r === 'tank' && !G.tank) G.tank = u; u.ai.slot = r === 'heal' ? 0 : A && A.melee ? .4 : [.85, -.85, .45][si++ % 3] }
  G.five = khFiveMap(DG);
  if(G.tk)twBind(G,opts?.ks?.trail);
  // 五人本和秘境使用同样的面板。换人只替换成员资料，席位保留副本类型与借装资格。
  for(const u of G.party)if(u.kind==='bot'){
    u.khFive=true;
    if(G.ks)u.ksLoan=true;
    khGuildBind(u);
  }
  nextStage(G); return G;
}
function nextStage(G) { setupStage(G, G.stageI + 1, false) }
function setupStage(G, index, travel) {
  for(const u of G.party){
    if(u===G.player||khPartyUnit(G,u))khResetPaths(G,u);
    khOwner(G,u).khBurst=null;
    // 主动撤退也会重建同一关，所有存活成员按同一规则清理。
    if(khPveParty(G)&&!travel){
      u.stk=u.khWardSource=u.khPathWall=u.queue=null;
      u.cp=u.hot=u.steady=0;
      if(u.t2s)t2EndEffects(u);
    }
  }
  if(typeof khLegendReset==='function')khLegendReset(G); if(typeof khOrReset==='function')khOrReset(G); if(typeof khSuReset==='function')khSuReset(G);
  G.stageI = index; const S = G.tk?.lite ? G.tk.stage : G.dg.stages[G.stageI]; G.stage = S; G.bounds = S.room === 'seal' ? { t: 'c', r: 500 } : { t: 'r', w: S.w || 1160, h: S.h || 800 };
  if(G.ks){
    G.ks.feast.length=0;G.ks.feastUntil=0;
    G.ks.pools.length=0;G.ks.fire=null;
    for(const u of G.party){
      u.ksRun=u.ksFeastT=u.ksHoldEnd=u.ksHoldLock=0;u.ksPost=null;
    }
  }
  if(G.ks?.star){
    const s=G.ks.star;
    s.order=null;s.pull=0;s.room=s.watch=null;
  }
  G.pillars = (S.pillars || []).map(q => ({ x: q[0], y: q[1], r: 26, t: 0 })); G.pads = (S.pads || []).map((q, i) => ({ i, x: q[0], y: q[1], r: 38, on: 0, dur: 1, p: 0, need: 2, by: 0, me: 0 })); G.beam = null;
  for (let i = G.units.length - 1; i >= 0; i--) { const u = G.units[i]; if (u.team === 1) { G.units.splice(i, 1); delete G.byId[u.id] } }
  G.zones.length = G.proj.length = G.fz.length = G.traps.length = 0; G.pull = false; G.cleared = false; G.boss = null; G.intr = null; G.state = 'play'; G.stageT = G.t; if (!travel) G.calm = 9;
  if (G.five) {
    G.cleared = index < G.five.done; G.five.order = false;
    if (!travel) { G.five.walk = false; G.five.idle = null }
  }
  if (!travel) {
    const sy = S.fork ? 480 : S.room === 'seal' ? 250 : 230, pos = G.party.length > 5 ? G.party.map((u, i) => [-240 + (i % 5) * 120, sy - 40 + Math.floor(i / 5) * 80]) : [[0, sy - 40], [-55, sy + 70], [75, sy + 80], [-150, sy + 50], [150, sy + 20]];
    G.party.forEach((u, i) => { u.alive = true; u.hp = u.hpMax; u.res = CLS[u.cls].res.start === 0 ? 0 : u.resMax; u.x = u.px = pos[i][0]; u.y = u.py = pos[i][1]; u.face = -PI / 2; u.buffs.length = 0; u.shield = 0; u.cast = null; u.act = ''; u.target = 0; u.dash = null; u.stun = 0; u.ai.goal = null; u.ai.dz = 0; u.mx = u.my = 0 });
  }
  if (G.tk?.lite) twGenerate(G);
  else if (!G.cleared && G.five?.idle) {
    for (const e of G.five.idle) { G.units.push(e); G.byId[e.id] = e; if (e.kind === 'boss') G.boss = e }
    G.five.idle = null;
  } else if (G.ks) { if (!G.cleared) ksSpawn(G, index, S); else ksOptSpawn(G, index) }      /* 山海秘境：打掉的小怪不再刷，可选小怪留着 */
  else if (!G.cleared) for (const [m, x, y] of S.mobs) { const e = mkMob(G, m, G.dg.lv, x, y, { hpK: S.hpK || 1, dmgK: S.dmgK || 1 }); if (e.kind === 'boss') G.boss = e }
  mech2Stage(G);
  if (G.raid) mech3Stage(G);
  mech4Stage(G);      /* 第三个小副本 */
  mech5Stage(G);      /* 第四个小副本 */
  mech6Stage(G);      /* 第五个小副本 */
  if (!travel) ev(G, { k: 'stage', i: G.stageI });
}
function retryStage(G) { if(G.bp)bpEnd(G,false); if(G.tw&&G.tk)return twRetryStage(G); if (G.big) return raidRespawn(G); G.stageI--; nextStage(G) }
function dungeonTick(G, dt) {
  if(G.tw){
    twClampUnits(G);
    if(G.tk)return twTick(G,dt);
  }
  if (G.big) return raidMapTick(G, dt);      /* 团本大地图 */
  if (G.ks) { ksTick(G, dt); if(G.state!=='play')return }      /* 山海秘境：毒池、点燃、狂怒、小鲲、九婴啼 */
  if (G.cleared || !G.pull) { if (G.five && !G.tw) khFiveTravel(G); return }
  for (const u of G.units) if (u.team === 1 && u.alive && !(u.ksOpt && !u.combat)) return;
  G.cleared = true; G.zones.length = 0; const last = G.stageI >= G.dg.stages.length - 1;
  for (const u of G.party) if (!u.alive) { u.alive = true; u.hp = Math.round(u.hpMax * .5); u.act = ''; u.buffs.length = 0 }
  if (G.five) khFiveClear(G);
  ev(G, { k: 'clear', i: G.stageI, boss: G.stage.boss || '', last: last ? 1 : 0 });
  if (last) { G.result = 'win'; G.state = 'ending'; G.endIn = 2.8; if (G.ks) ksFinish(G) }
}
/* 局面指纹：两边对一下就知道算得一不一样 */
function fightHash(G) { let h = G.tick | 0; const mix = v => { h = (Math.imul(h ^ (v | 0), 0x9E3779B1) + 0x7F4A7C15) | 0 }; for (const u of G.units) { mix(u.hp); mix(Math.floor(u.x * 64)); mix(Math.floor(u.y * 64)); mix(Math.floor(u.res * 16)) } return h >>> 0 }
