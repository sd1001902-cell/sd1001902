/* ================= 妖物走法 / 凶兽招式 / 每一波怎么出怪 ================= */
function inArenaX(x, m = 12) { return clamp(x, -ARENA.hw + m, ARENA.hw - m) }
function inArenaY(y, m = 12) { return clamp(y, -ARENA.hh + m, ARENA.hh - m) }
// 在人物身边（屏幕里看得见的地方）挑一个出怪点
function spawnPoint(minD = 100, maxD = 240) {
  for (let i = 0; i < 6; i++) { const a = rnd() * TAU, d = rr(minD, maxD), x = inArenaX(G.px + Math.cos(a) * d, 16), y = inArenaY(G.py + Math.sin(a) * d * 1.3, 16); if (dist2(x, y, G.px, G.py) > 80 * 80) return [x, y] }
  return [inArenaX(G.px > 0 ? G.px - 160 : G.px + 160), inArenaY(G.py > 0 ? G.py - 160 : G.py + 160)];
}
function spawnEnemy(id, x, y, o) {
  const T = ENEMIES[id], w = G.wave, ST = G.ST, D = G.D, af = G.aff;
  const e = { id, T, x: inArenaX(x, T.r), y: inArenaY(y, T.r), r: T.r, hp: 0, mhp: 0, spd: T.spd * SPD_K * D.sp * (1 + .008 * Math.min(w, WAVES) + .025 * endN(w)) * (af && af.spd || 1), dmg: T.dmg * ST.dm * D.dm * waveDmg(w) * (af && af.dmg || 1), xp: T.xp, ai: T.ai, t: rnd() * 10, ph: 0, pt: rr(1, 3), kx: 0, ky: 0, stun: 0, frz: 0, slowT: 0, slowF: 0, burn: 0, burnD: 0, burnS: '', psn: 0, psnT: 0, psnD: 0, psnS: '', plague: 0, vul: 0, vulF: 0, flash: 0, born: 0, hc: new Float32Array(10), face: 1, elite: false, boss: false, dead: false, vx: 0, vy: 0, w: rnd() * 6 };
  e.mhp = e.hp = T.hp * waveHp(w) * (1 + (ST.hp * D.hp - 1) * Math.min(1, .3 + w / 6)) * (af && af.hp || 1);   // 山头和难度的加成头几波慢慢加满
  if (o && o.elite) { e.elite = true; e.mhp = e.hp = e.hp * (8 + w); e.r *= 1.6; e.dmg *= 1.25; e.spd *= .92 }
  if (o && o.rush) { e.ai = 'rush'; e.vx = o.vx; e.vy = o.vy; e.pt = o.dur || 3 }
  G.enemies.push(e); return e;
}
function ebullet(x, y, vx, vy, d, kind, r = 5, life = 5.5, fb) { if (G.eb.length > 240) return; G.eb.push({ x, y, vx, vy, d, kind, r, life, fb }) }
function ezone(x, y, r, warn, d, kind, linger = 0, fb) { G.ez.push({ x: inArenaX(x, 0), y: inArenaY(y, 0), r, warn, w0: warn, d, kind, linger, fb, tt: 0, done: false }) }

function updEnemies(dt) {
  const es = G.enemies, px = G.px, py = G.py, kdec = Math.pow(.0025, dt), wall = G.syn.wind >= 3;
  for (let i = 0; i < es.length; i++) {
    const e = es[i]; if (e.dead) continue; e.t += dt; if (e.flash > 0) e.flash -= dt; if (e.frz > 0) e.frz -= dt;
    if (e.boss) { updBoss(e, dt); continue }
    if (e.down > 0) { e.down -= dt; if (e.down <= 0) { e.born = .4; e.pt = rr(1, 2.5); e.ph = 0; if (!G.nofx) { fxRing(e.x, e.y, 4, 26, '#6fbf4a', .3, 3); fxPart('ink', e.x, e.y, 4, '#3f6a34', 100) } } continue }      // 炼狱：躺着等诈尸
    let dx = px - e.x, dy = py - e.y; const d2 = dx * dx + dy * dy, d = Math.sqrt(d2) || 1; dx /= d; dy /= d;
    let sp = e.spd; if (e.slowT > 0) { e.slowT -= dt; sp *= 1 - e.slowF; if (e.slowT <= 0) e.slowF = 0 }
    let mx = 0, my = 0;
    if (e.stun > 0) e.stun -= dt;
    else switch (e.ai) {
      case 'chase': mx = dx * sp; my = dy * sp; break;
      case 'weave': { const w = Math.sin(e.t * 4 + e.w) * .8; mx = (dx - dy * w) * sp; my = (dy + dx * w) * sp; break }
      case 'hop': { const f = (e.t % 1) < .45 ? 1.9 : .12; mx = dx * sp * f; my = dy * sp * f; break }
      case 'charge':
        if (e.ph === 0) { if (e.T.orb) { const k = d > 115 ? 1 : d < 80 ? -.7 : 0, sd = e.w > 3 ? 1 : -1; mx = (dx * k - dy * sd) * sp; my = (dy * k + dx * sd) * sp } else { mx = dx * sp; my = dy * sp } e.pt -= dt; if (e.pt <= 0 && d < 150) { e.ph = 1; e.pt = .65; e.vx = dx; e.vy = dy } }      // orb：先绕着人转，再俯冲
        else if (e.ph === 1) { e.pt -= dt; if (e.pt <= 0) { e.ph = 2; e.pt = .55 } }
        else { mx = e.vx * sp * 3.6; my = e.vy * sp * 3.6; e.pt -= dt; if (e.pt <= 0) { e.ph = 0; e.pt = rr(2.5, 4.5) } }
        break;
      case 'shoot': { const f = d > 130 ? 1 : d < 85 ? -.8 : 0; mx = dx * sp * f; my = dy * sp * f; e.pt -= dt; if (e.pt <= 0 && d < 180) { e.pt = rr(3.2, 4.6); e.ph = .3; if (G.eb.length < 46) { const n = e.T.fan || 1, a0 = Math.atan2(dy, dx); for (let k = 0; k < n; k++) { const a = a0 + (k - (n - 1) / 2) * .34; ebullet(e.x, e.y, Math.cos(a) * 125, Math.sin(a) * 125, e.dmg * .8, 'quill', 5, 3.5) } } } if (e.ph > 0) e.ph -= dt; break }
      case 'bomb':
        if (e.ph === 0) { mx = dx * sp; my = dy * sp; if (d < 40) { e.ph = 1; e.pt = .5 } }
        else { e.pt -= dt; if (e.pt <= 0) { if (d < 58) hurtPlayer(e.dmg, e); fxRing(e.x, e.y, 6, 54, '#b3392b', .3, 4); fxPart('fire', e.x, e.y, 8, '#b3392b', 130); HOOK.sfx('boom'); e.hp = 0; kill(e, 'self'); continue } }
        break;
      case 'blink': { mx = dx * sp * .75; my = dy * sp * .75; e.pt -= dt; if (e.pt <= 0 && d > 60 && d < 240) { e.pt = rr(3, 4.6); if (!G.nofx) fxPart('ink', e.x, e.y, 5, '#1c1915', 90); const a = rnd() * TAU; e.x = inArenaX(px + Math.cos(a) * 58, e.r); e.y = inArenaY(py + Math.sin(a) * 58, e.r); e.born = .55; e.kx = e.ky = 0; if (!G.nofx) { fxPart('ink', e.x, e.y, 5, '#1c1915', 90); fxRing(e.x, e.y, 3, 18, '#1c1915', .3, 2) } } break }      // 一闪：隔几秒闪到人身边，落地半秒内不伤人
      case 'rush': mx = e.vx; my = e.vy; e.pt -= dt; if (e.pt <= 0) e.ai = e.T.ai; break;
    }
    e.x += (mx + e.kx) * dt; e.y += (my + e.ky) * dt;
    // 擂台的边
    const hw = ARENA.hw - e.r, hh = ARENA.hh - e.r; let hit = false;
    if (e.x < -hw) { e.x = -hw; hit = true } else if (e.x > hw) { e.x = hw; hit = true } if (e.y < -hh) { e.y = -hh; hit = true } else if (e.y > hh) { e.y = hh; hit = true }
    if (hit) { if (wall && Math.abs(e.kx) + Math.abs(e.ky) > 90 && G.t > (e.wallT || 0)) { e.wallT = G.t + .6; hurt(e, (10 + G.wave * 4) * G.S.dmg * G.S.el.wind, 'syn_wind', { el: 'wind' }); if (e.dead) continue; stun(e, .4); fxPart('ink', e.x, e.y, 3, '#3f9a98', 80) } if (e.ai === 'rush') e.ai = e.T.ai }
    e.kx *= kdec; e.ky *= kdec;
    if (mx > 4) e.face = 1; else if (mx < -4) e.face = -1;
    if (e.born > 0) e.born -= dt; else if (d < e.r + PR && G.inv <= 0) hurtPlayer(e.dmg, e);
  }
  // 挤在一格里的互相推开一点
  for (const a of GR.used) {
    const n = Math.min(a.length, 7);
    for (let i = 0; i < n; i++) { const A = a[i]; if (A.dead || A.boss) continue; for (let j = i + 1; j < n; j++) { const B = a[j]; if (B.dead || B.boss) continue; let dx = B.x - A.x, dy = B.y - A.y; const d2 = dx * dx + dy * dy, r2 = (A.r + B.r) * .9; if (d2 < r2 * r2 && d2 > .01) { const d = Math.sqrt(d2), p = (r2 - d) / d * .25; dx *= p; dy *= p; A.x -= dx; A.y -= dy; B.x += dx; B.y += dy } } }
  }
}
function updEnemyShots(dt) {
  const px = G.px, py = G.py; let a = G.eb;
  for (let i = a.length - 1; i >= 0; i--) { const b = a[i]; if (!b) continue; b.life -= dt; b.x += b.vx * dt; b.y += b.vy * dt; if (Math.abs(b.x) > ARENA.hw + 10 || Math.abs(b.y) > ARENA.hh + 10) b.life = 0; const rr1 = b.r + PR - 2; if (b.life > 0 && dist2(b.x, b.y, px, py) < rr1 * rr1 && G.inv <= 0 && G.ult.on <= 0) { hurtPlayer(b.d, b); b.life = 0 } if (b.life <= 0 && i < a.length) { a[i] = a[a.length - 1]; a.pop() } }
  a = G.ez;
  for (let i = a.length - 1; i >= 0; i--) {
    const z = a[i]; if (!z) continue; const inside = dist2(z.x, z.y, px, py) < (z.r + 3) * (z.r + 3);
    if (!z.done) { z.warn -= dt; if (z.warn <= 0) { z.done = true; if (inside) hurtPlayer(z.d, z); fxRing(z.x, z.y, z.r * .3, z.r, '#b3392b', .3, 5); if (!G.nofx) { fxPart('ink', z.x, z.y, 6, '#1c1915', 140); HOOK.shake(3); HOOK.sfx('slam') } if (z.linger <= 0) a.splice(i, 1) } }
    else { z.linger -= dt; z.tt -= dt; if (z.tt <= 0) { z.tt = .5; if (inside) hurtPlayer(z.d * .5, z) } if (z.linger <= 0) a.splice(i, 1) }
  }
}

/* —— 凶兽 —— */
function spawnBoss(id, x, y) {
  const B = BOSSES[id], slot = bossAt(G.wave) || 0, fin = G.wave === WAVES, hp = BOSS_K[slot] * waveHp(G.wave) * BOSS_STAGE[G.stageIdx] * G.D.hp;
  const e = { id, T: B, B, x, y, r: B.r, hp, mhp: hp, spd: B.spd * 1.15 * G.D.sp, dmg: BOSS_DMG[slot] * G.ST.dm * G.D.dm * (G.wave > WAVES ? 1.5 : 1), xp: 0, ai: 'boss', t: 0, ph: 0, pt: 0, kx: 0, ky: 0, stun: 0, frz: 0, slowT: 0, slowF: 0, burn: 0, burnD: 0, burnS: '', psn: 0, psnT: 0, psnD: 0, psnS: '', plague: 0, vul: 0, vulF: 0, flash: 0, born: 0, hc: new Float32Array(10), face: 1, elite: false, boss: true, final: fin, pass: !fin, slot, dead: false, cur: null, cool: 1.2, pi: 0, ps: null, hitP: false, tele: null, beam: null, st: 'idle', fb: 1 };
  G.enemies.push(e); G.boss = e; if (HOOK.onBoss) HOOK.onBoss(e, true); HOOK.banner((e.final ? '山主 · ' : '凶兽 · ') + B.n, 3); HOOK.sfx('boss'); HOOK.shake(8); fxPart('ink', x, y, 20, '#1c1915', 170); return e;
}
function bossDown(e) {
  G.boss = null; G.eb.length = 0; G.ez.length = 0; G.run.bossKills++; if (e.pass) G.run.passKills++; if (HOOK.onBoss) HOOK.onBoss(e, false); if (!e.hitP) G.run.cleanBoss++;
  if (!e.final) G.picks.push({ k: 'chest', x: e.x, y: e.y, t: 0, n: 2 }); for (let i = 0; i < 16; i++) dropGem(e.x + rr(-40, 40), e.y + rr(-40, 40), 3 + e.slot * 3);
  HOOK.banner(e.B.n + ' 伏诛', 3); HOOK.shake(14); fxRing(e.x, e.y, 10, 220, '#c39a3a', .7, 8);
  if (e.final) { G.finalDead = true; G.endT = 0; G.picks.length = 0; G.marks.length = 0; for (const o of G.enemies) if (!o.dead && o !== e) { o.dead = true; fxPart('ink', o.x, o.y, 3, '#1c1915', 100); fxDecal(o.x, o.y, o.r * 1.3, 0) } for (const g of G.gems) g.pull = true }
}
const BSPD = { ink: 1, fire: 1.05, water: .95, poison: .9, thunder: 1.25, fox: 1.1, quill: 1 };
function aimP(b) { return Math.atan2(G.py - b.y, G.px - b.x) }
const PATS = {
  dash(b, s, a, dt, rage, dx, dy) {
    const tw = rage ? .5 : .7;
    if (s.ph === 0) { if (!s.init) { s.init = 1; s.dx = dx; s.dy = dy; s.t = 0 } b.st = 'charge'; b.face = s.dx > 0 ? 1 : -1; b.tele = { k: 'line', dx: s.dx, dy: s.dy, len: 270, u: s.t / tw }; if (s.t >= tw) { s.ph = 1; s.t = 0; b.tele = null; HOOK.sfx('dash') } }
    else { b.st = 'sw'; b.x += s.dx * 470 * dt; b.y += s.dy * 470 * dt; if (s.t >= .56) { if (++s.n >= (a.n || 1)) return true; s.ph = 0; s.init = 0 } }
  },
  clone(b, s, a, dt, rage) {
    const tw = rage ? .4 : .52;
    if (s.ph === 0) { if (!s.init) { s.init = 1; s.t = 0; const an = rnd() * TAU; fxPart('ink', b.x, b.y, 14, '#5a3a6a', 150); b.x = inArenaX(G.px + Math.cos(an) * 150, b.r); b.y = inArenaY(G.py + Math.sin(an) * 150, b.r); fxPart('ink', b.x, b.y, 14, '#5a3a6a', 150); const l = Math.hypot(G.px - b.x, G.py - b.y) || 1; s.dx = (G.px - b.x) / l; s.dy = (G.py - b.y) / l } b.st = 'charge'; b.face = s.dx > 0 ? 1 : -1; b.tele = { k: 'line', dx: s.dx, dy: s.dy, len: 290, u: s.t / tw }; if (s.t >= tw) { s.ph = 1; s.t = 0; b.tele = null; HOOK.sfx('dash') } }
    else { b.st = 'sw'; b.x += s.dx * 580 * dt; b.y += s.dy * 580 * dt; if (s.t >= .5) { if (++s.n >= 3) return true; s.ph = 0; s.init = 0 } }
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
    b.st = 'cast'; if (!s.init && s.t >= .5) { s.init = 1; for (let i = 0; i < a.n; i++) { const an = i / a.n * TAU; const e = spawnEnemy(a.type, b.x + Math.cos(an) * 60, b.y + Math.sin(an) * 60); e.born = .3; fxPart('ink', e.x, e.y, 3, '#1c1915', 80) } HOOK.sfx('summon') } return s.t >= .9;
  },
  slam(b, s, a, dt, rage) {
    b.st = 'cast'; if (!s.init) { s.init = 1; s.next = .2 } const n = a.n + (rage ? 2 : 0);
    if (s.n < n && s.t >= s.next) { s.next += .16; const first = s.n === 0, x = G.px + (first ? 0 : rr(-120, 120)), y = G.py + (first ? 0 : rr(-120, 120)); ezone(x, y, a.r * .9, rage ? .8 : 1, b.dmg * 1.2, a.kind || 'ink', a.kind === 'poison' || a.kind === 'fire' ? 2.5 : 0, 1); s.n++ } return s.n >= n && s.t >= s.next + 1.1;
  },
  leap(b, s, a, dt, rage) {
    if (s.ph === 0) { b.st = 'charge'; if (s.t >= .4) { s.ph = 1; s.t = 0; s.x0 = b.x; s.y0 = b.y; s.x1 = G.px; s.y1 = G.py; ezone(s.x1, s.y1, 64, .75, b.dmg * 1.4, 'ink', 0, 1); HOOK.sfx('dash') } }
    else if (s.ph === 1) { b.st = 'sw'; const u = Math.min(1, s.t / .75); b.x = lerp(s.x0, s.x1, u); b.y = lerp(s.y0, s.y1, u); b.air = Math.sin(u * Math.PI); b.face = s.x1 > s.x0 ? 1 : -1; if (u >= 1) { b.air = 0; s.ph = 2; s.t = 0; const n = rage ? 16 : 10, off = rnd() * TAU; for (let i = 0; i < n; i++) { const an = off + i / n * TAU; ebullet(b.x, b.y, Math.cos(an) * 130, Math.sin(an) * 130, b.dmg * .75, 'ink', 6, 5.5, 1) } } }
    else return s.t >= .5;
  },
  beam(b, s, a, dt, rage) {
    b.st = 'cast'; if (!s.init) { s.init = 1; s.a = aimP(b) + Math.PI / a.n; s.dir = chance(.5) ? 1 : -1 } const tw = .9, dur = 2.8, on = s.t >= tw; if (on) s.a += s.dir * (rage ? .95 : .72) * dt;
    b.beam = { n: a.n, a: s.a, on, len: 300, u: Math.min(1, s.t / tw) };
    if (on) { const ex = G.px - b.x, ey = G.py - b.y, dl = Math.hypot(ex, ey); if (dl < 300) for (let i = 0; i < a.n; i++) { const an = s.a + i * TAU / a.n, al = ex * Math.cos(an) + ey * Math.sin(an), pr = Math.abs(-ex * Math.sin(an) + ey * Math.cos(an)); if (al > 0 && pr < 11) hurtPlayer(b.dmg, b) } }
    if (s.t >= tw + dur) { b.beam = null; return true }
  },
  pull(b, s, a, dt, rage) {
    b.st = 'pull'; const ex = b.x - G.px, ey = b.y - G.py, d = Math.hypot(ex, ey) || 1; if (s.t < 2.2) { if (G.ult.on <= 0 && d > 30) { G.px += ex / d * (rage ? 100 : 84) * dt; G.py += ey / d * (rage ? 100 : 84) * dt } b.tele = { k: 'pull', u: s.t / 2.2 }; if (!s.init && s.t >= 1.5) { s.init = 1; ezone(b.x, b.y, 88, .7, b.dmg * 1.5, 'ink', 0, 1) } } else { b.tele = null; return s.t >= 2.6 }
  },
  trail(b, s, a, dt, rage) {
    b.st = 'cast'; if (!s.init) { s.init = 1; s.next = .3 } if (s.t >= s.next && s.t < 3.2) { s.next += rage ? .3 : .38; ezone(G.px, G.py, 30, .75, b.dmg * .9, a.kind || 'fire', 3, 1) } return s.t >= 3.6;
  },
};
function updBoss(b, dt) {
  let dx = G.px - b.x, dy = G.py - b.y; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d; const rage = b.hp < b.mhp * .5 || G.enrage > 1;
  if (b.slowT > 0) b.slowT -= dt;
  if (!b.cur) {
    b.st = 'idle'; if (d > 56) { const sp = b.spd * (d > 330 ? 3.5 : 1) * (b.slowT > 0 ? 1 - b.slowF : 1); b.x += dx * sp * dt; b.y += dy * sp * dt; b.face = dx > 0 ? 1 : -1 }
    b.cool -= dt; if (b.cool <= 0 && d < 360) { const P = b.B.pats; b.cur = P[b.pi++ % P.length]; b.ps = { t: 0, ph: 0, n: 0 } }
  } else { const s = b.ps, done = PATS[b.cur[0]](b, s, b.cur[1], dt, rage, dx, dy, d); s.t += dt; if (done) { b.cur = null; b.tele = null; b.beam = null; b.cool = rage ? .7 : 1.3 } }
  b.x = inArenaX(b.x, b.r); b.y = inArenaY(b.y, b.r);
  if (d < b.r + PR && !b.air) hurtPlayer(b.dmg, b);
}

/* —— 出怪：先在地上冒一个记号，过一会儿妖物从那儿钻出来 —— */
function updMarks(dt) {
  const a = G.marks;
  for (let i = a.length - 1; i >= 0; i--) {
    const m = a[i]; m.t -= dt; if (m.t > 0) continue; a.splice(i, 1);
    if (m.boss) { spawnBoss(m.boss, m.x, m.y); continue }
    let x = m.x, y = m.y; const dx = x - G.px, dy = y - G.py, d = Math.hypot(dx, dy); if (d < 30 && !(m.o && m.o.rush)) { const l = d || 1; x = G.px + (d ? dx / l : 1) * 36; y = G.py + (d ? dy / l : 0) * 36 }
    const e = spawnEnemy(m.id, x, y, m.o); e.born = .3; fxPart('ink', e.x, e.y, 3, '#1c1915', 60);
  }
}
function pickType(w) { const R = G.ST.roster, ids = []; for (let i = 0; i < 6; i++) if (w >= ROST_W[i]) ids.push(i); return R[wpick(ids, i => ROST_WT[i] * (i === 0 ? Math.max(.35, 1 - w * .05) : 1))] }
function director(dt) {
  updMarks(dt); if (G.finalDead) return;
  const w = G.wave, es = G.enemies, final = w === WAVES, T = G.waveT || 60, u = Math.min(1, G.wt / T);
  G.enrage = final && G.wt > 100 ? 1 + (G.wt - 100) / 40 : 1;
  let rate = waveRate(Math.min(w, 22)) * (.7 + .6 * u), cap = waveCap(w); const af = G.aff; if (af) { rate *= af.rate || 1; cap = Math.min(250, cap * (af.cap || 1)) }
  if (G.boss) { rate *= final ? .5 : .6; cap *= .65 } else if (bossAt(w) !== undefined) rate *= .5;
  if (!final && G.wt > T - 1) rate = 0;
  G.spawnAcc += dt * rate; if (G.spawnAcc > 8) G.spawnAcc = 8;
  if (G.spawnAcc >= 3 && es.length + G.marks.length < cap) {
    const id = pickType(w), E = ENEMIES[id], n = Math.min(Math.floor(G.spawnAcc), E.xp >= 4 ? ri(1, 2) : E.ai === 'weave' ? ri(4, 6) : ri(3, 5)), p = spawnPoint();
    G.spawnAcc -= n; for (let k = 0; k < n; k++) G.marks.push({ id, x: inArenaX(p[0] + rr(-26, 26)), y: inArenaY(p[1] + rr(-26, 26)), t: .75 + k * .05, w0: .75 });
  }
  if (G.eliteQ.length && G.wt >= G.eliteQ[0]) { G.eliteQ.shift(); const R = G.ST.roster.filter((id, i) => w >= ROST_W[i] && ENEMIES[id].ai !== 'weave' && ENEMIES[id].ai !== 'bomb'), p = spawnPoint(120, 200); G.marks.push({ id: pick(R), x: p[0], y: p[1], t: 1.3, w0: 1.3, o: { elite: true }, big: 1 }); HOOK.sfx('elitecome'); HOOK.banner('精怪现身', 0) }
  if (G.evAt > 0 && G.wt >= G.evAt) { G.evAt = -1; runEvent(w) }
}
function runEvent(w) {
  const R = G.ST.roster, av = R.filter((id, i) => w >= ROST_W[i]), k = pick(['ring', 'stampede', 'flock']);
  if (k === 'ring') { const n = Math.min(24, 8 + w); for (let i = 0; i < n; i++) { const a = i / n * TAU; G.marks.push({ id: R[0], x: inArenaX(G.px + Math.cos(a) * 130), y: inArenaY(G.py + Math.sin(a) * 130), t: 1.2, w0: 1.2 }) } HOOK.banner('妖群合围', 0) }
  else if (k === 'stampede') { const id = av.find(id => ENEMIES[id].ai === 'charge') || av[av.length - 1], n = Math.min(14, 5 + w), sd = G.px > 0 ? -1 : 1, x0 = -sd * (ARENA.hw - 14), sp = 240; for (let i = 0; i < n; i++) G.marks.push({ id, x: x0, y: inArenaY(G.py + (i / (n - 1) - .5) * 300), t: 1.2 + i * .04, w0: 1.2, o: { rush: 1, vx: sd * sp, vy: 0, dur: 2.4 } }); HOOK.banner('兽群奔袭', 0) }
  else { const id = av.find(id => ENEMIES[id].ai === 'weave') || R[0], n = Math.min(20, 8 + w), p = spawnPoint(140, 220); for (let i = 0; i < n; i++) G.marks.push({ id, x: inArenaX(p[0] + rr(-44, 44)), y: inArenaY(p[1] + rr(-44, 44)), t: 1 + i * .03, w0: 1 }); HOOK.banner('妖群过境', 0) }
  HOOK.sfx('event');
}
