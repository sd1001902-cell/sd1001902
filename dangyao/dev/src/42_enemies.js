/* ================= 妖物走法 / 凶兽招式 / 出怪节奏 ================= */
function spawnPos() {
  const hw = VIEW.w / 2 + 40, hh = VIEW.h / 2 + 40, s = ri(0, 3); let x, y;
  if (s === 0) { x = rr(-hw, hw); y = -hh } else if (s === 1) { x = rr(-hw, hw); y = hh } else if (s === 2) { x = -hw; y = rr(-hh, hh) } else { x = hw; y = rr(-hh, hh) }
  return [G.px + x, G.py + y];
}
function spawnEnemy(id, x, y, o) {
  const T = ENEMIES[id], m = Math.min(G.t, RUN_LEN + 60) / 60, ST = G.ST, D = G.D;
  const e = { id, T, x, y, r: T.r, hp: 0, mhp: 0, spd: T.spd * D.sp * (1 + .012 * m), dmg: T.dmg * ST.dm * D.dm * (1 + .05 * m), xp: T.xp + Math.floor(m / 4), ai: T.ai, t: rnd() * 10, ph: 0, pt: rr(1, 3), kx: 0, ky: 0, stun: 0, slowT: 0, slowF: 0, burn: 0, burnD: 0, burnS: '', psn: 0, psnT: 0, psnD: 0, psnS: '', plague: 0, flash: 0, hc: new Float32Array(8), face: 1, elite: false, boss: false, dead: false, vx: 0, vy: 0, w: rnd() * 6 };
  e.mhp = e.hp = T.hp * (1 + (ST.hp * D.hp - 1) * Math.min(1, .35 + G.t / 240 * .65)) * tMul(m);   // 山头和难度的加成头四分钟慢慢加满，开局不至于打不动
  if (o && o.elite) { e.elite = true; e.mhp = e.hp = e.hp * (9 + m * 1.6); e.r *= 1.6; e.dmg *= 1.25; e.xp = 18 + Math.floor(m * 3); e.spd *= .92 }
  if (o && o.rush) { e.ai = 'rush'; e.vx = o.vx; e.vy = o.vy; e.pt = o.dur || 3 }
  G.enemies.push(e); return e;
}
function ebullet(x, y, vx, vy, d, kind, r = 5, life = 5.5, fb) { if (G.eb.length > 240) return; G.eb.push({ x, y, vx, vy, d, kind, r, life, fb }) }
function ezone(x, y, r, warn, d, kind, linger = 0, fb) { G.ez.push({ x, y, r, warn, w0: warn, d, kind, linger, fb, tt: 0, done: false }) }

function updEnemies(dt) {
  const es = G.enemies, px = G.px, py = G.py, far2 = Math.pow(VIEW.h * .5 + 240, 2), kdec = Math.pow(.0025, dt);
  for (let i = 0; i < es.length; i++) {
    const e = es[i]; if (e.dead) continue; e.t += dt; if (e.flash > 0) e.flash -= dt;
    if (e.boss) { updBoss(e, dt); continue }
    let dx = px - e.x, dy = py - e.y; const d2 = dx * dx + dy * dy, d = Math.sqrt(d2) || 1; dx /= d; dy /= d;
    if (d2 > far2 && e.ai !== 'rush') { const p = spawnPos(); e.x = p[0]; e.y = p[1]; e.kx = e.ky = 0; continue }
    let sp = e.spd; if (e.slowT > 0) { e.slowT -= dt; sp *= 1 - e.slowF; if (e.slowT <= 0) e.slowF = 0 }
    let mx = 0, my = 0;
    if (e.stun > 0) e.stun -= dt;
    else switch (e.ai) {
      case 'chase': mx = dx * sp; my = dy * sp; break;
      case 'weave': { const w = Math.sin(e.t * 4 + e.w) * .8; mx = (dx - dy * w) * sp; my = (dy + dx * w) * sp; break }
      case 'hop': { const f = (e.t % 1) < .45 ? 1.9 : .12; mx = dx * sp * f; my = dy * sp * f; break }
      case 'charge':
        if (e.ph === 0) { mx = dx * sp; my = dy * sp; e.pt -= dt; if (e.pt <= 0 && d < 200) { e.ph = 1; e.pt = .7; e.vx = dx; e.vy = dy } }
        else if (e.ph === 1) { e.pt -= dt; if (e.pt <= 0) { e.ph = 2; e.pt = .65 } }
        else { mx = e.vx * sp * 3.8; my = e.vy * sp * 3.8; e.pt -= dt; if (e.pt <= 0) { e.ph = 0; e.pt = rr(3, 5) } }
        break;
      case 'shoot': { const f = d > 200 ? 1 : d < 130 ? -.8 : 0; mx = dx * sp * f; my = dy * sp * f; e.pt -= dt; if (e.pt <= 0 && d < 270) { e.pt = rr(4, 5.5); e.ph = .3; if (G.eb.length < 46) ebullet(e.x, e.y, dx * 118, dy * 118, e.dmg * .75, 'quill') } if (e.ph > 0) e.ph -= dt; break }
      case 'bomb':
        if (e.ph === 0) { mx = dx * sp; my = dy * sp; if (d < 44) { e.ph = 1; e.pt = .55 } }
        else { e.pt -= dt; if (e.pt <= 0) { if (d < 64) hurtPlayer(e.dmg, e); fxRing(e.x, e.y, 6, 60, '#b3392b', .3, 4); fxPart('fire', e.x, e.y, 8, '#b3392b', 130); HOOK.sfx('boom'); e.hp = 0; kill(e, 'self'); continue } }
        break;
      case 'rush': mx = e.vx; my = e.vy; e.pt -= dt; if (e.pt <= 0) e.ai = e.T.ai; break;
    }
    e.x += (mx + e.kx) * dt; e.y += (my + e.ky) * dt; e.kx *= kdec; e.ky *= kdec;
    if (mx > 4) e.face = 1; else if (mx < -4) e.face = -1;
    if (d < e.r + PR && G.inv <= 0) hurtPlayer(e.dmg, e);
  }
  // 挤在一格里的互相推开一点
  for (const a of GR.used) {
    const n = Math.min(a.length, 7);
    for (let i = 0; i < n; i++) { const A = a[i]; if (A.dead || A.boss) continue; for (let j = i + 1; j < n; j++) { const B = a[j]; if (B.dead || B.boss) continue; let dx = B.x - A.x, dy = B.y - A.y; const d2 = dx * dx + dy * dy, r2 = (A.r + B.r) * .9; if (d2 < r2 * r2 && d2 > .01) { const d = Math.sqrt(d2), p = (r2 - d) / d * .25; dx *= p; dy *= p; A.x -= dx; A.y -= dy; B.x += dx; B.y += dy } } }
  }
}
function updEnemyShots(dt) {
  const px = G.px, py = G.py; let a = G.eb;
  for (let i = a.length - 1; i >= 0; i--) { const b = a[i]; b.life -= dt; b.x += b.vx * dt; b.y += b.vy * dt; const rr1 = b.r + PR - 2; if (b.life > 0 && dist2(b.x, b.y, px, py) < rr1 * rr1 && G.inv <= 0 && G.ult.on <= 0) { hurtPlayer(b.d, b); b.life = 0 } if (b.life <= 0) { a[i] = a[a.length - 1]; a.pop() } }
  a = G.ez;
  for (let i = a.length - 1; i >= 0; i--) {
    const z = a[i], inside = dist2(z.x, z.y, px, py) < (z.r + 3) * (z.r + 3);
    if (!z.done) { z.warn -= dt; if (z.warn <= 0) { z.done = true; if (inside) hurtPlayer(z.d, z); fxRing(z.x, z.y, z.r * .3, z.r, '#b3392b', .3, 5); if (!G.nofx) { fxPart('ink', z.x, z.y, 6, '#1c1915', 140); HOOK.shake(3); HOOK.sfx('slam') } if (z.linger <= 0) a.splice(i, 1) } }
    else { z.linger -= dt; z.tt -= dt; if (z.tt <= 0) { z.tt = .5; if (inside) hurtPlayer(z.d * .5, z) } if (z.linger <= 0) a.splice(i, 1) }
  }
}

/* —— 凶兽 —— */
function spawnBoss(id) {
  const B = BOSSES[id], slot = G.bossIdx, hp = BOSS_HP[slot] * BOSS_STAGE[G.stageIdx] * G.D.hp;
  const e = { id, T: B, B, x: G.px + rr(-60, 60), y: G.py - VIEW.h * .5 - 70, r: B.r, hp, mhp: hp, spd: B.spd * G.D.sp, dmg: [14, 18, 22][slot] * G.ST.dm * G.D.dm, xp: 0, ai: 'boss', t: 0, ph: 0, pt: 0, kx: 0, ky: 0, stun: 0, slowT: 0, slowF: 0, burn: 0, burnD: 0, burnS: '', psn: 0, psnT: 0, psnD: 0, psnS: '', plague: 0, flash: 0, hc: new Float32Array(8), face: 1, elite: false, boss: true, final: !!B.final, slot, dead: false, cur: null, cool: 1.6, pi: 0, ps: null, hitP: false, tele: null, beam: null, st: 'idle', fb: 1 };
  G.enemies.push(e); G.boss = e; if (HOOK.onBoss) HOOK.onBoss(e, true); HOOK.banner((B.final ? '山主 · ' : '凶兽 · ') + B.n, 3); HOOK.sfx('boss'); HOOK.shake(8); return e;
}
function bossDown(e) {
  G.boss = null; G.eb.length = 0; G.ez.length = 0; G.run.bossKills++; if (HOOK.onBoss) HOOK.onBoss(e, false); if (!e.hitP) G.run.cleanBoss++;
  G.picks.push({ k: 'chest', x: e.x, y: e.y, t: 0, n: 3 }); for (let i = 0; i < 24; i++) dropGem(e.x + rr(-50, 50), e.y + rr(-50, 50), 4 + e.slot * 3);
  HOOK.banner(e.B.n + ' 伏诛', 3); HOOK.shake(14); fxRing(e.x, e.y, 10, 240, '#c39a3a', .7, 8);
  if (e.final) { G.finalDead = true; G.picks.length = 0; for (const o of G.enemies) if (!o.dead && o !== e) { o.dead = true; fxPart('ink', o.x, o.y, 3, '#1c1915', 100); fxDecal(o.x, o.y, o.r * 1.3, 0) } for (const g of G.gems) g.pull = true }
}
const BSPD = { ink: 1, fire: 1.05, water: .95, poison: .9, thunder: 1.25, fox: 1.1, quill: 1 };
function aimP(b) { return Math.atan2(G.py - b.y, G.px - b.x) }
const PATS = {
  dash(b, s, a, dt, rage, dx, dy) {
    const tw = rage ? .5 : .72;
    if (s.ph === 0) { if (!s.init) { s.init = 1; s.dx = dx; s.dy = dy; s.t = 0 } b.st = 'charge'; b.face = s.dx > 0 ? 1 : -1; b.tele = { k: 'line', dx: s.dx, dy: s.dy, len: 340, u: s.t / tw }; if (s.t >= tw) { s.ph = 1; s.t = 0; b.tele = null; HOOK.sfx('dash') } }
    else { b.st = 'sw'; b.x += s.dx * 480 * dt; b.y += s.dy * 480 * dt; if (s.t >= .68) { if (++s.n >= (a.n || 1)) return true; s.ph = 0; s.init = 0 } }
  },
  clone(b, s, a, dt, rage) {
    const tw = rage ? .38 : .5;
    if (s.ph === 0) { if (!s.init) { s.init = 1; s.t = 0; const an = rnd() * TAU; fxPart('ink', b.x, b.y, 14, '#5a3a6a', 150); b.x = G.px + Math.cos(an) * 190; b.y = G.py + Math.sin(an) * 190; fxPart('ink', b.x, b.y, 14, '#5a3a6a', 150); s.dx = -Math.cos(an); s.dy = -Math.sin(an) } b.st = 'charge'; b.face = s.dx > 0 ? 1 : -1; b.tele = { k: 'line', dx: s.dx, dy: s.dy, len: 380, u: s.t / tw }; if (s.t >= tw) { s.ph = 1; s.t = 0; b.tele = null; HOOK.sfx('dash') } }
    else { b.st = 'sw'; b.x += s.dx * 620 * dt; b.y += s.dy * 620 * dt; if (s.t >= .6) { if (++s.n >= 3) return true; s.ph = 0; s.init = 0 } }
  },
  fan(b, s, a, dt, rage) {
    b.st = 'cast'; if (!s.init) { s.init = 1; s.next = .35 } if (s.t >= s.next) { s.next += .45; const n = a.n + (rage ? 2 : 0), a0 = aimP(b), v = (rage ? 165 : 140) * (BSPD[a.kind] || 1); for (let i = 0; i < n; i++) { const an = a0 + (i / (n - 1) - .5) * a.spread; ebullet(b.x, b.y, Math.cos(an) * v, Math.sin(an) * v, b.dmg * .8, a.kind || 'ink', 6, 5.5, 1) } HOOK.sfx('eshot'); if (++s.n >= a.v) s.end = s.t + .4 } return s.end && s.t >= s.end;
  },
  ring(b, s, a, dt, rage) {
    b.st = 'cast'; if (!s.init) { s.init = 1; s.next = .4; s.off = rnd() * TAU } if (s.t >= s.next) { s.next += .5; const n = a.n + (rage ? 4 : 0), v = (rage ? 150 : 125) * (BSPD[a.kind] || 1); for (let i = 0; i < n; i++) { const an = s.off + i / n * TAU; ebullet(b.x, b.y, Math.cos(an) * v, Math.sin(an) * v, b.dmg * .8, a.kind || 'ink', 6, 5.5, 1) } s.off += Math.PI / n; HOOK.sfx('eshot'); if (++s.n >= a.v) s.end = s.t + .4 } return s.end && s.t >= s.end;
  },
  spiral(b, s, a, dt, rage) {
    b.st = 'cast'; if (!s.init) { s.init = 1; s.next = .4; s.a = rnd() * TAU } while (s.t >= s.next && s.next < a.dur + .4) { s.next += rage ? .07 : .09; s.a += .33; const v = 135 * (BSPD[a.kind] || 1); for (let k = 0; k < 2; k++) { const an = s.a + k * Math.PI; ebullet(b.x, b.y, Math.cos(an) * v, Math.sin(an) * v, b.dmg * .75, a.kind || 'ink', 6, 5.5, 1) } } return s.t >= a.dur + .7;
  },
  summon(b, s, a) {
    b.st = 'cast'; if (!s.init && s.t >= .5) { s.init = 1; for (let i = 0; i < a.n; i++) { const an = i / a.n * TAU; const e = spawnEnemy(a.type, b.x + Math.cos(an) * 64, b.y + Math.sin(an) * 64); fxPart('ink', e.x, e.y, 3, '#1c1915', 80) } HOOK.sfx('summon') } return s.t >= .9;
  },
  slam(b, s, a, dt, rage) {
    b.st = 'cast'; if (!s.init) { s.init = 1; s.next = .2 } const n = a.n + (rage ? 2 : 0);
    if (s.n < n && s.t >= s.next) { s.next += .16; const first = s.n === 0, x = G.px + (first ? 0 : rr(-150, 150)), y = G.py + (first ? 0 : rr(-150, 150)); ezone(x, y, a.r, rage ? .8 : 1, b.dmg * 1.2, a.kind || 'ink', a.kind === 'poison' || a.kind === 'fire' ? 2.5 : 0, 1); s.n++ } return s.n >= n && s.t >= s.next + 1.1;
  },
  leap(b, s, a, dt, rage) {
    if (s.ph === 0) { b.st = 'charge'; if (s.t >= .4) { s.ph = 1; s.t = 0; s.x0 = b.x; s.y0 = b.y; s.x1 = G.px; s.y1 = G.py; ezone(s.x1, s.y1, 72, .75, b.dmg * 1.4, 'ink', 0, 1); HOOK.sfx('dash') } }
    else if (s.ph === 1) { b.st = 'sw'; const u = Math.min(1, s.t / .75); b.x = lerp(s.x0, s.x1, u); b.y = lerp(s.y0, s.y1, u); b.air = Math.sin(u * Math.PI); b.face = s.x1 > s.x0 ? 1 : -1; if (u >= 1) { b.air = 0; s.ph = 2; s.t = 0; const n = rage ? 16 : 10, off = rnd() * TAU; for (let i = 0; i < n; i++) { const an = off + i / n * TAU; ebullet(b.x, b.y, Math.cos(an) * 130, Math.sin(an) * 130, b.dmg * .75, 'ink', 6, 5.5, 1) } } }
    else return s.t >= .5;
  },
  beam(b, s, a, dt, rage) {
    b.st = 'cast'; if (!s.init) { s.init = 1; s.a = aimP(b) + Math.PI / a.n; s.dir = chance(.5) ? 1 : -1 } const tw = .9, dur = 2.8, on = s.t >= tw; if (on) s.a += s.dir * (rage ? .95 : .72) * dt;
    b.beam = { n: a.n, a: s.a, on, len: 360, u: Math.min(1, s.t / tw) };
    if (on) { const ex = G.px - b.x, ey = G.py - b.y, dl = Math.hypot(ex, ey); if (dl < 360) for (let i = 0; i < a.n; i++) { const an = s.a + i * TAU / a.n, al = ex * Math.cos(an) + ey * Math.sin(an), pr = Math.abs(-ex * Math.sin(an) + ey * Math.cos(an)); if (al > 0 && pr < 11) hurtPlayer(b.dmg, b) } }
    if (s.t >= tw + dur) { b.beam = null; return true }
  },
  pull(b, s, a, dt, rage) {
    b.st = 'pull'; const ex = b.x - G.px, ey = b.y - G.py, d = Math.hypot(ex, ey) || 1; if (s.t < 2.2) { if (G.ult.on <= 0 && d > 30) { G.px += ex / d * (rage ? 95 : 78) * dt; G.py += ey / d * (rage ? 95 : 78) * dt } b.tele = { k: 'pull', u: s.t / 2.2 }; if (!s.init && s.t >= 1.5) { s.init = 1; ezone(b.x, b.y, 96, .7, b.dmg * 1.5, 'ink', 0, 1) } } else { b.tele = null; return s.t >= 2.6 }
  },
  trail(b, s, a, dt, rage) {
    b.st = 'cast'; if (!s.init) { s.init = 1; s.next = .3 } if (s.t >= s.next && s.t < 3.2) { s.next += rage ? .3 : .38; ezone(G.px, G.py, 32, .75, b.dmg * .9, a.kind || 'fire', 3, 1) } return s.t >= 3.6;
  },
};
function updBoss(b, dt) {
  let dx = G.px - b.x, dy = G.py - b.y; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d; const rage = b.hp < b.mhp * .5;
  if (b.slowT > 0) b.slowT -= dt;
  if (!b.cur) {
    b.st = 'idle'; if (d > 64) { const sp = b.spd * (d > 430 ? 3.5 : 1) * (b.slowT > 0 ? 1 - b.slowF : 1); b.x += dx * sp * dt; b.y += dy * sp * dt; b.face = dx > 0 ? 1 : -1 }
    b.cool -= dt; if (b.cool <= 0 && d < 420) { const P = b.B.pats; b.cur = P[b.pi++ % P.length]; b.ps = { t: 0, ph: 0, n: 0 } }
  } else { const s = b.ps, done = PATS[b.cur[0]](b, s, b.cur[1], dt, rage, dx, dy, d); s.t += dt; if (done) { b.cur = null; b.tele = null; b.beam = null; b.cool = rage ? .8 : 1.5 } }
  if (d < b.r + PR && !b.air) hurtPlayer(b.dmg, b);
}

/* —— 出怪 —— */
const ROST_T = [0, .6, 1.8, 3.2, 5, 6.5], ROST_W = [10, 6, 6, 4, 4, 1.6];
function pickType(m) { const R = G.ST.roster, ids = []; for (let i = 0; i < 6; i++) if (m >= ROST_T[i]) ids.push(i); return R[wpick(ids, i => ROST_W[i] * (i === 0 ? Math.max(.35, 1 - m * .06) : 1))] }
function director(dt) {
  if (G.finalDead) return; const m = G.t / 60, mi = Math.min(11, Math.floor(m)), es = G.enemies;
  if (G.bossIdx < 3 && G.t >= BOSS_T[G.bossIdx] - 8 && G.warned !== G.bossIdx) { G.warned = G.bossIdx; HOOK.banner(G.bossIdx === 2 ? '山主将至' : '凶兽将至', 0); HOOK.sfx('event'); if (HOOK.onWarn) HOOK.onWarn(G.bossIdx) }
  if (G.bossIdx < 3 && G.t >= BOSS_T[G.bossIdx]) { spawnBoss(G.ST.bosses[G.bossIdx]); G.bossIdx++ }
  let cap = CAP[mi]; if (G.t > RUN_LEN) cap = 60 + (G.t - RUN_LEN) * 1.2; else if (G.boss) cap *= .62; cap = Math.min(cap, 280);
  G.spawnAcc += dt * cap / 6.5; let guard = 0;
  while (G.spawnAcc >= 1 && es.length < cap && guard++ < 14) { G.spawnAcc--; const id = pickType(m), p = spawnPos(), n = ENEMIES[id].ai === 'weave' ? ri(2, 4) : 1; for (let k = 0; k < n; k++) spawnEnemy(id, p[0] + rr(-14, 14), p[1] + rr(-14, 14)) }
  if (G.spawnAcc > 3) G.spawnAcc = 3;
  if (G.t < RUN_LEN - 12) {
    G.eliteT -= dt; if (G.eliteT <= 0) { G.eliteT = Math.max(26, 50 - m * 2.2); const R = G.ST.roster.filter((id, i) => m >= ROST_T[i] && ENEMIES[id].ai !== 'weave' && ENEMIES[id].ai !== 'bomb'); const p = spawnPos(); spawnEnemy(pick(R), p[0], p[1], { elite: true }); HOOK.sfx('elitecome') }
    G.evT -= dt; if (G.evT <= 0 && !G.boss) { G.evT = rr(34, 46); runEvent(m) }
  }
}
function runEvent(m) {
  const R = G.ST.roster, av = R.filter((id, i) => m >= ROST_T[i]), k = pick(['ring', 'stampede', 'flock']);
  if (k === 'ring') { const n = Math.min(40, 14 + Math.floor(m * 2.2)); for (let i = 0; i < n; i++) { const a = i / n * TAU; spawnEnemy(R[0], G.px + Math.cos(a) * 310, G.py + Math.sin(a) * 310) } HOOK.banner('妖群合围', 0) }
  else if (k === 'stampede') { const id = av.find(id => ENEMIES[id].ai === 'charge') || av[av.length - 1], n = Math.min(26, 10 + Math.floor(m * 1.6)), sd = chance(.5) ? 1 : -1, x0 = G.px - sd * (VIEW.w / 2 + 50); for (let i = 0; i < n; i++) spawnEnemy(id, x0 + rr(-40, 40), G.py + (i / (n - 1) - .5) * VIEW.h * .8, { rush: 1, vx: sd * 200, vy: 0, dur: 3 }); HOOK.banner('兽群奔袭', 0) }
  else { const id = av.find(id => ENEMIES[id].ai === 'weave') || R[0], n = Math.min(36, 14 + Math.floor(m * 2)), p = spawnPos(); for (let i = 0; i < n; i++) spawnEnemy(id, p[0] + rr(-50, 50), p[1] + rr(-50, 50)); HOOK.banner('妖群过境', 0) }
  HOOK.sfx('event');
}
