/* ---------- 首领的机制（五）：第四个小副本「流波海墟」 ----------
   写法照凶水泽的「首领的机制（二）」和辛的（四）：mech5Stage 进关清状态、mech5Tick 每拍结算、mech5Duty 电脑队友（和开着自动的玩家）该去哪、mech5Target 该打谁、mech5Reset 脱战清状态、
   mech5Hit 大蟹缩壳时挨打（反弹）。挂进 20_sim.js 旧流程的都是单独的一行（mechTick、mechDuty、botAI 选目标、nextStage、mobReset、dealDmg）。
   三只首领的机制写在 MOB[..].m5 里，不走 mobAbil：mech5Tick 自己倒数、自己出招。要首领站住不动的招用 e.bc（hard: 1，不能打断），首领血条下面就有读条；读完 mobCastDone 不认得这些 id，什么也不做。
   一号 夔：雷环（三圈往外扩的雷环，每圈一道缺口）、雷骨（传球：越拿越疼，碰一下没发麻的队友传出去）；
   二号 大蟹：缩壳（停手：打壳会被弹回来；出壳后软壳多挨打）、吐沫（大泡追人困人：半路打破，或者打破泡救人）；
   三号 鲲：涨潮（场地从四边往里收，一次比一次小）、潮印（金印青印：同色的站一起、别挨异色、别落单）、摆尾（身后的扇形）、归墟（三成五血以下水不退了）。
   内核的规矩照旧：随机数只用 G.rnd，三角函数只用 dsin / dcos / datan2；别的副本 G.m5 是 null，这里一个随机数都不取，原来的指纹不会变。 */
function mech5Stage(G) {
  G.m5 = null; const bs = G.units.filter(e => e.team === 1 && e.def.m5); if (!bs.length) return;
  for (const e of bs) { e.m5t = e.def.m5.filter(a => a.cd).map(a => ({ a, t: a.first })); e.m5k = 0; e.m5deep = 0 }
  const ta = bs[0].def.m5.find(a => a.k === 'tide') || null, c = G.stage.tideAt || [0, -40];
  G.m5 = { bosses: bs, ring: null, bone: null, shell: null, foam: [], tide: null, mark: null, base: 0, wacc: 0, ta, cx: c[0], cy: c[1] };
}
function mech5Reset(G, e) {      // 脱战（多半是团灭）：机制全清，首领的招从头倒数
  const M = G.m5; if (!M || M.bosses.indexOf(e) < 0) return;
  for (const f of M.foam) { const v = G.byId[f.v]; if (f.trap && v) v.stun = 0; const b = G.byId[f.id]; if (b && b.alive) m5Vanish(b) }
  M.ring = M.bone = M.shell = M.tide = M.mark = null; M.foam.length = 0; M.base = 0; e.m5k = 0; e.m5deep = 0;
  for (const s of e.m5t) s.t = s.a.first;
}
/* 被泡困住：站不住、放不了技能（内核按「晕」算），位置由这里管 */
function m5Hold(G, v, t) { v.stun = Math.max(v.stun, t); if (v.cast) cancelCast(G, v); v.queue = null; v.dash = null; v.chase = null; v.mx = v.my = 0 }
function m5Vanish(f) { f.alive = false; f.hp = 0; f.act = 'die'; f.actT = 0; f.combat = false; f.deadT = 0; f.mx = f.my = 0 }      // 不报 kill（不给金币、不算杀）
/* 现在的海水：正中能站的那一圈的半径；0 = 没涨水 */
function m5Water(G) { const M = G.m5; if (!M) return 0; const R = M.tide ? M.tide.R : M.base; return R > 0 && R < 750 ? R : 0 }
function mech5Tick(G, dt) {
  const M = G.m5; if (!M || G.state !== 'play') return;
  for (const e of M.bosses) if (e.alive && e.combat && !e.reset) {
    for (const s of e.m5t) s.t -= dt;
    const dp = e.def.m5.find(a => a.k === 'deep'); if (dp && !e.m5deep && e.hp <= e.hpMax * dp.at) { e.m5deep = 1; M.base = dp.r; if (!e.bc) { e.act = 'raise'; e.actT = 0; e.actId = 'deep' } ev(G, { k: 'm5deep', u: e.id, n: dp.n }) }
    if (e.stun > 0 || e.bc || e.swing || e.lock > 0) continue;
    for (const s of e.m5t) if (s.t <= 0 && m5Fire(G, e, s.a)) { s.t = s.a.cd + G.rnd() * 2; e.lock = 1; break }
  }
  if(G.tw&&G.ks?.lv>=15)twHighTail(G,dt);
  m5Ring(G, dt); m5Bone(G, dt); m5Shell(G, dt); m5Foam(G, dt); m5Tide(G, dt); m5Mark(G, dt);
}
/* 出招。返回 true = 出了；false = 这会儿不合适（别的机制正在走），下一拍再问 */
function m5Fire(G, e, a) {
  const M = G.m5, K = e.pow * e.dmgK, P = G.player, go = (act, id) => { e.act = act; e.actT = 0; e.actId = id || a.k; e.swing = null };
  switch (a.k) {
    case 'ring': {        // 雷环：蓄势（独足抬起）→ 顿地三下，每下一圈雷环；缺口一圈比一圈转过去
      if (M.bone) return false; const sg = G.rnd() < .5 ? 1 : -1, a0 = G.rnd() * TAU, waves = [];
      for (let i = 0; i < a.cnt; i++) waves.push({ g: a0 + sg * a.turn * i, at: a.wind + a.gap * i, R: -1, hit: {}, n: 0 });
      e.wind = a.wind; e.bc = { id: 'm5ring', n: '顿地 · ' + a.n, t: 0, dur: a.wind + a.gap * (a.cnt - 1) + .4, intr: 0, hard: 1, ab: a };
      M.ring = { e: e.id, x: e.x, y: e.y, waves, t: 0, a, hits: 0 }; go('raise', 'ring');
      ev(G, { k: 'm5ring', u: e.id, n: a.n, cnt: a.cnt }); return true;
    }
    case 'bone': {        // 雷骨：甩出一根带雷的兽骨，粘在一个人身上（不点坦克；隔一次必点玩家）
      if (M.ring || M.bone) return false; const v = pickMarks(G, e, 1, 'boneN')[0]; if (!v) return false;
      M.bone = { e: e.id, h: v.id, hold: 0, acc: 0, t: a.t, numb: {}, passes: 0, a, fly: .6 }; go('shoot', 'bone');
      ev(G, { k: 'm5bone', u: e.id, t: v.id, n: a.n }); return true;
    }
    case 'shell': {       // 缩壳：缩进壳里不动，只挨一成；打它的人挨回一半
      if (M.foam.length) return false; e.wind = a.t; e.bc = { id: 'm5shell', n: a.n, t: 0, dur: a.t, intr: 0, hard: 1, ab: a }; e.m5k = a.guard;
      M.shell = { e: e.id, t: a.t, dur: a.t, a, K, refl: 0, hits: 0, by: {}, wave: 0 }; go('raise', 'shell');
      ev(G, { k: 'm5shell', u: e.id, n: a.n, t: a.t }); return true;
    }
    case 'foam': {        // 吐沫：三个大泡各追一个人
      if (M.shell || M.foam.length) return false; const who = pickMarks(G, e, a.cnt, 'foamN'); if (!who.length) return false;
      who.forEach((p, i) => {
        const ang = datan2(p.y - e.y, p.x - e.x) + (i - (who.length - 1) / 2) * .55, b = mkMob(G, a.mob, e.lv, e.x + dcos(ang) * (e.r + 46), e.y + dsin(ang) * (e.r + 46), { sumBy: e.id });
        clampB(G, b); b.px = b.x; b.py = b.y; b.hx = e.hx; b.hy = e.hy; b.combat = true; b.combatT = G.t; b.stun = 99; b.prio = 2; b.face = ang;
        M.foam.push({ id: b.id, v: p.id, trap: 0, t: a.t, acc: 0, a, s: e.id });
      });
      G.addsT = G.t; go('shoot', 'foam'); ev(G, { k: 'm5foam', u: e.id, ids: who.map(p => p.id), n: a.n }); return true;
    }
    case 'tide': {        // 涨潮：吼一声，海水从四边往里涨
      if (M.tide) return false; e.tideN = (e.tideN || 0) + 1; const R0 = M.base || a.full;
      M.tide = { e: e.id, ph: 0, t: a.warm, R: R0, R0, R1: Math.max(a.min, Math.min(R0 - 40, a.r - a.step * (e.tideN - 1))), a };
      e.wind = 1.2; e.bc = { id: 'm5tide', n: a.n, t: 0, dur: 1.2, intr: 0, hard: 1, ab: a }; go('raise', 'tide');
      ev(G, { k: 'm5tide', u: e.id, n: a.n, r: M.tide.R1 }); return true;
    }
    case 'mark': {        // 潮印：除了坦克每人一个金印或青印，两两一样
      if (M.mark || (G.tw&&G.ks?.lv>=15&&G.zones.some(z=>z.twTail))) return false; const pool = G.party.filter(p => p.alive && p !== G.tank); if (pool.length < 2) return false;
      for (let i = 0; i < pool.length; i++) { const j = i + Math.floor(G.rnd() * (pool.length - i)), t = pool[i]; pool[i] = pool[j]; pool[j] = t }
      const col = {}; pool.forEach((p, i) => { col[p.id] = i % 2 });
      M.mark = { e: e.id, t: a.warm, dur: a.warm, col, a }; go('raise', 'mark');
      ev(G, { k: 'm5mark', u: e.id, n: a.n, me: col[P.id] === undefined ? -1 : col[P.id] }); return true;
    }
    case 'tail': {        // 摆尾：身后一大片扇形（站在它两侧）
      if(G.tw&&G.ks?.lv>=15&&M.mark)return false;
      e.wind = a.wind; e.bc = { id: 'm5tail', n: a.n, t: 0, dur: a.wind, intr: 0, hard: 1, ab: a };
      const z = addZone(G, { kind: 'cone', x: e.x, y: e.y, r: a.range, a: e.face + PI, half: a.half, t: a.wind, dmg: a.dmg * K, phys: 1, s: e.id, n: a.n }); go('spin', 'tail');
      if(G.tw&&G.ks?.lv>=15)z.twTail=1;
      ev(G, { k: 'mcast', id: 'tail', u: e.id, n: a.n, eff: '', intr: 0 }); return true;
    }
  }
  return false;
}
/* —— 雷环：每圈从首领脚下往外扩（每秒 spd 码），碰到谁看谁站没站在缺口里 —— */
function m5Ring(G, dt) {
  const M = G.m5, R = M.ring; if (!R) return; const e = G.byId[R.e];
  if (!e || !e.alive || e.reset) { M.ring = null; return }
  R.t += dt; const a = R.a; let live = 0;
  R.waves.forEach((w, i) => {
    if (R.t < w.at) { live++; return }
    if (w.R < 0) { e.act = 'spin'; e.actT = 0; e.actId = 'stomp'; ev(G, { k: 'm5stomp', u: e.id, i, x: R.x, y: R.y, g: w.g, gap: i < R.waves.length - 1 ? a.gap : 0 }) }
    w.R = e.r * .6 + (R.t - w.at) * a.spd; if (w.R > a.max) return; live++;
    for (const u of G.party) if (u.alive && !w.hit[u.id]) {
      const d = len2(u.x - R.x, u.y - R.y); if (Math.abs(d - w.R) > 15 + u.r * .6) continue; w.hit[u.id] = 1;
      if (Math.abs(angDiff(w.g, datan2(u.y - R.y, u.x - R.x))) <= a.half + u.r / Math.max(d, 40)) continue;      // 站在缺口里
      w.n++; R.hits++; ev(G, { k: 'm5ringHit', t: u.id, i });
      // 高层雷环每圈单算，不再把百分比乘上层数、队友倍率和旧破绽。
      if(G.tw&&G.ks?.lv>=15)twHighHit(G,e,u,twHighWavePct(G));
      else dealDmg(G, e, u, u.hpMax * a.pct * e.dmgK, { raw: 1, av: 1 });
      if (u.alive) { u.stun = Math.max(u.stun, a.stun); if (u.cast) cancelCast(G, u) }
    }
  });
  if (!live) { M.ring = null; ev(G, { k: 'm5ringEnd', u: e.id, hits: R.hits }) }
}
/* —— 雷骨：在谁身上谁每秒掉血（越拿越疼）；拿满 arm 秒后碰到没发麻的队友就传过去；一个人拿满 fuse 秒就炸 —— */
function m5BoneTo(G, B, h, reach) {      // 传给谁：离得最近的、没发麻的（坦克不接）
  let best = null, bd = reach || 1e9; for (const p of G.party) if (p !== h && p.alive && p !== G.tank && !(B.numb[p.id] > G.t)) { const d = dist(p, h); if (d <= bd) { bd = d; best = p } }
  return best;
}
function m5Bone(G, dt) {
  const M = G.m5, B = M.bone; if (!B) return; const e = G.byId[B.e]; if (!e || !e.alive || e.reset) { M.bone = null; return }
  if (B.fly > 0) { B.fly -= dt; if (B.fly <= 0) ev(G, { k: 'm5boneOn', t: B.h }); return }      // 还在半空飞
  let h = G.byId[B.h];
  if (!h || !h.alive) { const n = m5BoneTo(G, B, h || e); if (!n) { M.bone = null; ev(G, { k: 'm5boneEnd', passes: B.passes }); return } B.h = n.id; B.hold = 0; B.acc = 0; h = n; ev(G, { k: 'm5bonePass', from: 0, t: n.id }) }      // 拿着的人倒了：跳到最近的人身上
  B.t -= dt; B.hold += dt; B.acc += dt;
  if (B.acc >= 1) { B.acc -= 1; dealDmg(G, e, h, h.hpMax * (B.a.base + B.a.ramp * Math.floor(B.hold)) * e.dmgK, { raw: 1 }); if (!h.alive) return }
  if (B.hold >= B.a.fuse) {      // 拿太久：炸
    M.bone = null; ev(G, { k: 'm5boneBoom', u: e.id, t: h.id, x: h.x, y: h.y }); dealDmg(G, e, h, h.hpMax * B.a.boom * e.dmgK, { raw: 1 });
    for (const p of G.party) if (p.alive && p !== h) dealDmg(G, e, p, p.hpMax * B.a.splash * e.dmgK, { raw: 1 }); return;
  }
  if (B.t <= 0) { M.bone = null; ev(G, { k: 'm5boneEnd', u: e.id, t: h.id, passes: B.passes }); return }      // 时候到了，雷骨飞回去
  if (B.hold >= B.a.arm) { const n = m5BoneTo(G, B, h, B.a.reach); if (n) { B.numb[h.id] = G.t + B.a.numb; B.h = n.id; B.hold = 0; B.acc = 0; B.passes++; ev(G, { k: 'm5bonePass', from: h.id, t: n.id }) } }
}
/* —— 缩壳：挨打时只挨 m5k；打它的人挨回一半（挂在 dealDmg 里的一行） —— */
function mech5Hit(G, src, tg, amt, o) {
  const S = G.m5 && G.m5.shell; if (!S || S.e !== tg.id) return amt;
  if (src && src.team === 0 && src.alive) {
    const raw = o.raw ? amt : amt * (src.pow || 1) * (src.dmgK || 1), r = Math.min(raw * S.a.refl, src.hpMax * S.a.cap);
    if (r >= 1) { S.refl += r; S.hits++; S.by[src.id] = (S.by[src.id] || 0) + 1; ev(G, { k: 'm5thorn', u: tg.id, t: src.id }); dealDmg(G, tg, src, r, { raw: 1 }) }
  }
  return amt * tg.m5k;
}
function m5Shell(G, dt) {
  const M = G.m5, S = M.shell; if (!S) return; const e = G.byId[S.e];
  if (!e || !e.alive || e.reset) { if (e) e.m5k = 0; M.shell = null; return }
  S.t -= dt; const W = S.a.wave;
  if (!S.wave && S.t <= W.warn) { S.wave = 1; addZone(G, { kind: 'circle', x: e.x, y: e.y, r: W.r, t: W.warn, dmg: W.dmg * S.K, s: e.id, n: '潮涌' }) }      // 出壳前身边一圈潮涌
  if (S.t <= 0) {
    M.shell = null; e.m5k = 0; if (e.bc && e.bc.id === 'm5shell') e.bc = null; e.vulnT = S.a.soft; e.vulnK = S.a.vuln; e.act = 'spin'; e.actT = 0; e.actId = 'unshell';
    ev(G, { k: 'm5unshell', u: e.id, hits: S.hits, refl: Math.round(S.refl), who: Object.keys(S.by).length, t: S.a.soft });
  }
}
/* —— 吐沫：大泡朝自己盯的人慢慢飘；碰到就把他困住（跟着他、他晕着）；困住 t 秒没打破就压碎 —— */
function m5Foam(G, dt) {
  const M = G.m5;
  for (let i = M.foam.length - 1; i >= 0; i--) {
    const f = M.foam[i], b = G.byId[f.id], a = f.a, src = G.byId[f.s]; let v = G.byId[f.v];
    if (!b || !b.alive) { M.foam.splice(i, 1); if (f.trap && v && v.alive) v.stun = Math.min(v.stun, .1); ev(G, { k: 'm5pop', x: b ? b.x : 0, y: b ? b.y : 0, save: f.trap ? 1 : 0, t: f.v }); continue }      // 打破了
    b.stun = 99; b.mx = b.my = 0;
    if (f.trap) {
      if (!v || !v.alive) { m5Vanish(b); M.foam.splice(i, 1); continue }
      b.x = v.x; b.y = v.y; m5Hold(G, v, .15); f.acc += dt; if (f.acc >= 1) { f.acc -= 1; dealDmg(G, src || null, v, v.hpMax * a.drown * (src ? src.dmgK : 1), { raw: 1 }) }
      f.t -= dt; if (f.t <= 0) { M.foam.splice(i, 1); m5Vanish(b); ev(G, { k: 'm5crush', t: v.id, x: v.x, y: v.y }); if (v.alive) { v.stun = .5; dealDmg(G, src || null, v, v.hpMax * a.burst * (src ? src.dmgK : 1), { raw: 1 }) } }
      continue;
    }
    if (!v || !v.alive) { let bd = 1e9; v = null; for (const p of G.party) if (p.alive && p !== G.tank && !M.foam.some(q => q.trap && q.v === p.id)) { const d = dist(p, b); if (d < bd) { bd = d; v = p } } if (!v) { m5Vanish(b); M.foam.splice(i, 1); continue } f.v = v.id }
    const dx = v.x - b.x, dy = v.y - b.y, d = len2(dx, dy) || 1;
    if (d <= b.r + v.r + 2) { f.trap = 1; f.acc = 0; m5Hold(G, v, .2); ev(G, { k: 'm5trap', t: v.id, u: b.id }); continue }
    const st = Math.min(d, a.spd * dt); b.x += dx / d * st; b.y += dy / d * st; b.face = datan2(dy, dx); clampB(G, b);
  }
}
/* —— 涨潮：0 先亮着 → 1 往里涨 → 2 停着 → 3 退回去；水里（圈外）每 tick 秒掉一口、走得慢。归墟以后不退到底，只退到 base —— */
function m5Tide(G, dt) {
  const M = G.m5, T = M.tide;
  if (T) { const e = G.byId[T.e], a = T.a;
    if (!e || !e.alive || e.reset) { M.tide = null; if (!e || !e.alive) M.base = 0 }
    else { T.t -= dt; const ph = T.ph, d = [a.warm, a.rise, a.hold, a.ebb][ph], k = clamp(1 - T.t / d, 0, 1), back = M.base || a.full;
      T.R = ph === 0 ? T.R0 : ph === 1 ? lerp(T.R0, T.R1, k) : ph === 2 ? T.R1 : lerp(T.R1, back, k);
      if (T.t <= 0) { if (ph === 3) { M.tide = null; ev(G, { k: 'm5tideEnd', u: e.id }) } else { T.ph++; T.t = [a.warm, a.rise, a.hold, a.ebb][T.ph]; if (T.ph === 1) ev(G, { k: 'm5tideRise', u: e.id }) } } } }
  if (M.base && !M.bosses.some(e => e.alive)) M.base = 0;
  const R = m5Water(G), a = M.ta; if (!R || !a) { M.wacc = 0; return }
  M.wacc += dt; if (M.wacc < a.tick) return; M.wacc -= a.tick; const src = M.bosses.find(e => e.alive) || null;
  for (const p of G.party) if (p.alive && len2(p.x - M.cx, p.y - M.cy) > R + 2) { ev(G, { k: 'm5tideHit', t: p.id }); dealDmg(G, src, p, p.hpMax * a.pct * (src ? src.dmgK : 1), { raw: 1 }); if (p.alive) addBuff(p, 'slow', a.tick + .2) }
}
/* —— 潮印：到点结算——身边每个异色的人挨一下，没有同色的（落单）也挨一下 —— */
function m5Mark(G, dt) {
  const M = G.m5, Mk = M.mark; if (!Mk) return; const e = G.byId[Mk.e]; if (!e || !e.alive || e.reset) { M.mark = null; return }
  Mk.t -= dt; if (Mk.t > 0) return; M.mark = null; const a = Mk.a;
  const ps = G.party.filter(p => p.alive && Mk.col[p.id] !== undefined); let bad = 0, lone = 0, mix = 0;
  for (const u of ps) {
    let same = 0, opp = 0; for (const v of ps) if (v !== u && len2(v.x - u.x, v.y - u.y) <= a.r) { if (Mk.col[v.id] === Mk.col[u.id]) same++; else opp++ }
    const p = opp * a.pair + (same ? 0 : a.lone); if (opp) mix++; if (!same) lone++;
    if (p > 0) { bad++; ev(G, { k: 'm5markHit', t: u.id, opp, lone: same ? 0 : 1 }); dealDmg(G, e, u, u.hpMax * p * e.dmgK, { raw: 1 }) }
  }
  ev(G, { k: 'm5markBoom', u: e.id, bad, lone, mix, x: e.x, y: e.y });
}
/* 潮印的两个落脚点：首领两侧（离正面、背后都远），有水时拉回圈里；手动的玩家在哪，他那个颜色就去他那儿，另一个颜色去离他远的那一侧 */
function m5MarkSpots(G, Mk) {
  const M = G.m5, B = G.byId[Mk.e] || G.boss, tk = G.tank && G.tank.alive ? G.tank : null; let fx = tk ? tk.x - B.x : dcos(B.face), fy = tk ? tk.y - B.y : dsin(B.face); const l = len2(fx, fy) || 1; fx /= l; fy /= l;
  const F = B.r + 115, A = [{ x: B.x - fy * F - fx * 40, y: B.y + fx * F - fy * 40, r: 14 }, { x: B.x + fy * F - fx * 40, y: B.y - fx * F - fy * 40, r: 14 }], R = m5Water(G);
  for (const p of A) { if (R) { const dx = p.x - M.cx, dy = p.y - M.cy, d = len2(dx, dy), lim = R - 50; if (d > lim) { p.x = M.cx + dx / d * lim; p.y = M.cy + dy / d * lim } } clampB(G, p) }
  const P = G.player; if (P.alive && Mk.col[P.id] !== undefined && (!G.auto || G.manual)) { const c = Mk.col[P.id], far = len2(A[0].x - P.x, A[0].y - P.y) > len2(A[1].x - P.x, A[1].y - P.y) ? A[0] : A[1]; A[1 - c] = far; A[c] = { x: P.x, y: P.y, r: 14 } }
  return A;
}
/* 机制要人待在原地时：别往首领身上打（缩壳）——打人的技能一直差一点冷却、普攻和契兽停一停；加血、保命、全队增益照放 */
const M5_HIT = { w_quake: 1, m_ring: 1, m_freeze: 1, pl_ground: 1, h_trap: 1, w_charge: 1, r_step: 1 };
function m5NoHit(u) { for (const id of u.sk) if (id && (SK[id].tg === 'enemy' || M5_HIT[id]) && !(u.cds[id] > .2)) u.cds[id] = .2; if (u.autoT < .2) u.autoT = .2; if (u.pet && u.pet.t < .3) u.pet.t = .3 }
/* 雷环：下一圈还没扫过我的，它的缺口在哪——往那个方向、离首领不远（弧短）的地方站 */
function m5RingSpot(G, R, u) {
  const e = G.byId[R.e], d = len2(u.x - R.x, u.y - R.y);
  for (const w of R.waves) { if (w.R > d + u.r + 14) continue; const rr = clamp(d, (e ? e.r : 30) + u.r + 12, 120), g = { x: R.x + dcos(w.g) * rr, y: R.y + dsin(w.g) * rr, r: u.r }; clampB(G, g); return g }
  return null;
}
/* 往哪躲：背着 (x, y) 跑，快到墙了贴着墙切过去 */
function m5Away(G, u, x, y) {
  const dx = u.x - x, dy = u.y - y, d = len2(dx, dy) || 1, B = G.tw?.arena || G.bounds, hw = B.w / 2 - 90, hh = B.h / 2 - 90; let vx = dx / d, vy = dy / d;
  const rx = u.x - (B.x || 0), ry = u.y - (B.y || 0);
  if (Math.abs(rx) > hw && vx * rx > 0) { vx = 0; vy = vy >= 0 ? 1 : -1 } if (Math.abs(ry) > hh && vy * ry > 0) { vy = 0; vx = vx >= 0 ? 1 : -1 }
  u.mx = vx; u.my = vy;
}
/* 电脑队友（和开着自动的玩家）该干的活。返回 1 = 正在赶路；2 = 到位了站着打；0 = 没活 */
function mech5Duty(G, u) {
  const M = G.m5; if (!M) return 0; const mel = !!(CLS[u.cls].auto && CLS[u.cls].auto.melee);
  const R = M.ring; if (R) { const g = m5RingSpot(G, R, u); if (g) { dutyHold(u); if (len2(g.x - u.x, g.y - u.y) > 10) { moveTo(u, g.x, g.y, 6); return 1 } return 2 } }      // 雷环：站进下一圈的缺口
  const Bn = M.bone; if (Bn && !(Bn.fly > 0)) {
    const h = G.byId[Bn.h];
    if (h === u) { if (Bn.hold >= Bn.a.pass + .25) { const n = m5BoneTo(G, Bn, u); if (n) { dutyHold(u); moveTo(u, n.x, n.y, 16); return 1 } } }      // 我拿着：走到最近的、没发麻的队友身上
    else if (h && h.alive && u !== G.tank && !(Bn.numb[u.id] > G.t) && m5BoneTo(G, Bn, h) === u) {      // 我是下一个接的：迎上去（手动的玩家拿着，等他拿一会儿再过去接）
      const man = h === G.player && (!G.auto || G.manual); if (Bn.hold >= (man ? 1.8 : Bn.a.pass - .3)) { dutyHold(u); moveTo(u, h.x, h.y, 16); return 1 }
    }
  }
  if (M.shell) { m5NoHit(u); return dutyStand(G, u) }      // 缩壳：停手，等它出壳（潮涌的圈照样躲）
  for (const f of M.foam) if (!f.trap && f.v === u.id) { const b = G.byId[f.id]; if (b && b.alive && dist(u, b) < 150) { dutyHold(u); m5Away(G, u, b.x, b.y); return 1 } }      // 大泡追我：贴近了就躲开
  const Mk = M.mark; if (Mk && Mk.col[u.id] !== undefined) {      // 潮印：到自己颜色那一侧，挨着同色的站
    const A = m5MarkSpots(G, Mk), p = A[Mk.col[u.id]], gx = p.x + (u.id % 3 - 1) * 20, gy = p.y + (u.id % 2 ? 12 : -12); dutyHold(u);
    if (len2(gx - u.x, gy - u.y) > 18) { moveTo(u, gx, gy, 8); return 1 } return dutyStand(G, u);
  }
  const W = m5Water(G); if (W) {      // 涨潮：都站进正中那一圈；坦克把首领带到圈里
    const dc = len2(u.x - M.cx, u.y - M.cy);
    if (u === G.tank) { if (dc > W - 110) { moveTo(u, M.cx, M.cy, 30); return 1 } return 0 }
    if (mel) { if (dc > W - 30) { moveTo(u, M.cx, M.cy, 20); return 1 } return 0 }
    if (dc > W - 45) { const k = Math.max(0, W - 75) / (dc || 1); moveTo(u, M.cx + (u.x - M.cx) * k, M.cy + (u.y - M.cy) * k, 6); return 1 }
    return dutyStand(G, u);
  }
  return 0;
}
/* 该打谁：有大泡的时候远程先打泡（困着人的最先），近战只打身边的泡和困着人的泡。返回 null = 照平常的来 */
function mech5Target(G, u, tg, foes) {
  const M = G.m5; if (!M || !M.foam.length || u === G.tank) return null; const mel = !!(CLS[u.cls].auto && CLS[u.cls].auto.melee); let best = null, bs = 1e9;
  for (const f of M.foam) { const b = G.byId[f.id]; if (!b || !b.alive) continue; const d = dist(u, b); if (mel && d > (f.trap ? 320 : 150)) continue; const s = d - (f.trap ? 500 : 0); if (s < bs) { bs = s; best = b } }
  const B = G.boss; return best || (B && B.alive ? B : null);
}

