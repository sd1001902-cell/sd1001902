/* ================= 契兽二十八只（只管打，不管画） ================= */
let BEAST_K = 1.15;    // 契兽伤害的总倍率。2.3.2 起人物和契兽对半分：本命兵器占总输出一半上下
function wv(w, k) { return WEAPONS[w.id][k][w.tier] }
function wdmg(w) {
  const W = WEAPONS[w.id], S = G.S, A = G.attr; let b = W.base[w.tier];
  if (w.id === 'dangkang') b += Math.max(0, A.luck) * .36; else if (w.id === 'chenghuang') b += G.mhp * .16; else if (w.id === 'zouwu') b += Math.max(0, A.spd) * 1; else b += W.sc * A[FORMS[W.form].st];
  return Math.max(1, b) * BEAST_K * S.beast * S.dmg * S.el[W.el] * S.fm[W.form] * heroDyn();
}
function shot(o) { o.id = G.sid++; o.rot = o.rot || 0; o.v = Math.hypot(o.vx, o.vy) || 1; if (o.pierce > 1) o.hit = new Set(); G.shots.push(o); return o }
function addZone(o) { o.life *= G.S.zoneDur; o.tt = 0; o.ml = o.life; G.zones.push(o); return o }
function orbHit(slot, x, y, r, d, src, el, fn) { forNear(x, y, r, e => { if (G.t < e.hc[slot]) return; e.hc[slot] = G.t + .32 * G.S.cd; hurt(e, d, src, { el }); if (!e.dead && fn) fn(e) }) }
function focus(x, y, r, r0) { const b = G.boss; if (b && !b.dead && rnd() < .5 && dist2(b.x, b.y, x, y) < r * r) return b; return densest(x, y, r, r0) }
function away(e, f) { const dx = e.x - G.px, dy = e.y - G.py, l = Math.hypot(dx, dy) || 1; knock(e, dx / l, dy / l, f) }

function updShots(dt) {
  const a = G.shots;
  for (let i = a.length - 1; i >= 0; i--) {
    const s = a[i]; s.life -= dt;
    if (s.home) { let t = s.tg; if (!t || t.dead) t = s.tg = nearest(s.x, s.y, 150); if (t) { const a2 = Math.atan2(t.y - s.y, t.x - s.x); let da = a2 - s.a; da = Math.atan2(Math.sin(da), Math.cos(da)); s.a += clamp(da, -10 * dt, 10 * dt); s.vx = Math.cos(s.a) * s.v; s.vy = Math.sin(s.a) * s.v } }
    if (s.ret) { s.rt -= dt; if (s.rt <= 0 && !s.back) { s.back = true; if (s.hit) s.hit.clear(); if (s.turn) G.booms.push({ x: s.x, y: s.y, r: s.turn.r, d: s.turn.d, src: s.src, el: s.el, t: 0, k: 'gold', kb: 120 }) } if (s.back) { const dx = G.px - s.x, dy = G.py - s.y, d = Math.hypot(dx, dy) || 1; s.vx = dx / d * s.v * 1.2; s.vy = dy / d * s.v * 1.2; if (d < 18) s.life = 0 } }
    s.x += s.vx * dt; s.y += s.vy * dt; s.rot += dt * (s.spin || 0);
    if (s.life > 0) forNear(s.x, s.y, s.r, e => {
      if (s.pierce <= 0) return; if (s.hit) { if (s.hit.has(e)) return; s.hit.add(e) }
      hurt(e, s.d, s.src, { el: s.el, proj: 1 });
      if (!e.dead) { if (s.burn) burn(e, s.burn, s.src); if (s.psn) poison(e, s.psn, s.src, s.pmax || 5); if (s.kb) knock(e, s.vx / s.v, s.vy / s.v, s.kb); if (s.slow) slow(e, s.slow, s.slowT || 1.2); if (s.stun) stun(e, s.stun) }
      if (s.split) { const n = s.split; s.split = 0; for (let k = 0; k < n; k++) { const a = s.a + (k - (n - 1) / 2) * .7; shot({ x: s.x, y: s.y, vx: Math.cos(a) * 330, vy: Math.sin(a) * 330, a, r: 5, d: s.d * .5, src: s.src, el: s.el, pierce: 1, life: .35, kind: 'shard', slow: s.slow, slowT: 1 }) } }
      if (s.boom) G.booms.push({ x: s.x, y: s.y, r: s.boom.r, d: s.boom.d, src: s.src, el: s.el, t: 0, k: 'fire', burn: s.burn });
      if (--s.pierce <= 0) s.life = 0;
    });
    if (s.life <= 0) { a[i] = a[a.length - 1]; a.pop() }
  }
}
function updZones(dt) {
  const a = G.zones;
  for (let i = a.length - 1; i >= 0; i--) {
    const z = a[i]; z.life -= dt;
    if (z.vx) { z.x += z.vx * dt; z.y += z.vy * dt }
    if (z.pull) forNear(z.x, z.y, z.r * 1.7, (e, d2) => { if (e.boss) return; const d = Math.sqrt(d2) || 1, f = z.pull * dt / d * (e.elite ? .3 : 1); e.x += (z.x - e.x) * f; e.y += (z.y - e.y) * f });
    z.tt -= dt; if (z.tt <= 0) { z.tt = z.tick; const sl = Math.max(z.slow || 0, G.S.zoneSlow); forNear(z.x, z.y, z.r, e => { hurt(e, z.d, z.src, { el: z.el, dot: 1 }); if (e.dead) return; if (z.burn) burn(e, z.burn, z.src); if (z.psn) poison(e, z.psn, z.src); if (sl) slow(e, sl, .6) }) }
    if (z.life <= 0) { a[i] = a[a.length - 1]; a.pop() }
  }
}
function updMinions(dt) {
  const a = G.minions;
  for (let i = a.length - 1; i >= 0; i--) {
    const m = a[i]; let dead = false;
    if (m.k === 'stone' || m.k === 'dive') { m.t -= dt; if (m.t <= 0) { dead = true; boom(m.x, m.y, m.r, m.d, m.src, m.el, m.o); fxRing(m.x, m.y, 4, m.r, m.col, .25, 3); fxPart(m.k === 'stone' ? 'ink' : 'poison', m.x, m.y, 5, m.col, 100); if (m.pool) addZone(m.pool); if (m.frag) for (let k = 0; k < m.frag; k++) { const a = .785 + k * TAU / m.frag; shot({ x: m.x, y: m.y, vx: Math.cos(a) * 300, vy: Math.sin(a) * 300, a, r: 8, d: m.d * .5, src: m.src, el: m.el, pierce: 2, life: .4, kind: 'stone', stun: .3, spin: 9 }) } } }
    else if (m.k === 'dragon') {
      m.x += m.dx * m.v * dt; m.y += m.dy * m.v * dt; m.go += m.v * dt; m.tr.push(m.x, m.y); if (m.tr.length > 40) m.tr.splice(0, 2);
      forNear(m.x, m.y, 34, e => { if (m.hit.has(e)) return; m.hit.add(e); hurt(e, m.d, m.src, { el: 'thunder' }); if (!e.dead) stun(e, .25) });
      m.st -= dt; if (m.st <= 0) { m.st = .07; const e = randNear(m.x, m.y, 85); if (e) { fxBolt(m.x, m.y, e.x, e.y, '#4a6fc0', 2); hurt(e, m.d * .45, m.src, { el: 'thunder' }) } }
      if (m.go > m.range) dead = true;
    } else if (m.k === 'roc') {
      m.x += m.dx * m.v * dt; m.y += m.dy * m.v * dt; m.go += m.v * dt;
      forNear(m.x, m.y, m.w, e => { if (!e.boss) { const f = e.elite ? .2 : .75; e.x += m.dx * m.v * dt * f; e.y += m.dy * m.v * dt * f } if (m.hit.has(e)) return; m.hit.add(e); hurt(e, m.d, m.src, { el: 'wind' }); if (!e.dead) knock(e, m.dx, m.dy, 260) });
      if (m.go > m.range) { if (m.evo && !m.back) { m.back = true; m.dx = -m.dx; m.dy = -m.dy; m.go = 0; m.hit.clear() } else dead = true }
    }
    else if (m.k === 'wave') {
      m.x += m.dx * m.v * dt; m.y += m.dy * m.v * dt; m.go += m.v * dt;
      forNear(m.x, m.y, m.w, e => { if (!e.boss) { const f = e.elite ? .2 : .7; e.x += m.dx * m.v * dt * f; e.y += m.dy * m.v * dt * f } if (m.hit.has(e)) return; m.hit.add(e); hurt(e, m.d, m.src, { el: 'ice' }); if (!e.dead) slow(e, Math.max(.5, G.S.zoneSlow), 1.6) });
      if (m.go > m.range || Math.abs(m.x) > ARENA.hw + 20 || Math.abs(m.y) > ARENA.hh + 20) dead = true;
    } else if (m.k === 'beam') { m.t -= dt; if (m.t <= 0) { dead = true; boom(m.x, m.y, m.r, m.d, m.src, 'ice', { frz: m.frz }); fxRing(m.x, m.y, 6, m.r, '#dfeaf2', .35, 4); fxPart('ice', m.x, m.y, 6, '#bfe0ee', 110) } }
    if (dead) { a[i] = a[a.length - 1]; a.pop() }
  }
}

// 扑咬型召唤物通用：歇一下 → 找目标 → 冲过去 → onHit
function pounce(w, dt, n, speed, onHit, tick) {
  const st = w.st; if (!st.m) st.m = []; while (st.m.length < n) st.m.push({ x: G.px + rr(-20, 20), y: G.py + rr(-20, 20), tg: null, rest: rr(0, .5), f: 1, tr: 0, run: false }); st.m.length = n;
  for (const m of st.m) {
    if (tick) tick(m, dt);
    if (m.rest > 0) { m.rest -= dt; const dx = G.px - m.x, dy = G.py - m.y, l = Math.hypot(dx, dy); m.run = l > 40; if (m.run) { m.x += dx / l * 200 * dt; m.y += dy / l * 200 * dt; m.f = dx > 0 ? 1 : -1 } continue }
    if (!m.tg || m.tg.dead) { m.tg = nearest(m.x, m.y, 130) || randNear(G.px, G.py, 190); if (!m.tg) { m.rest = .2; continue } }
    const t = m.tg, dx = t.x - m.x, dy = t.y - m.y, l = Math.hypot(dx, dy) || 1; m.f = dx > 0 ? 1 : -1; m.run = true;
    if (dist2(m.x, m.y, G.px, G.py) > 280 * 280) { m.tg = null; m.rest = .5; continue }
    if (l < t.r + 14) { onHit(m, t); m.rest = wv(w, 'cd') * G.S.cd; m.tg = null }
    else { m.x += dx / l * speed * dt; m.y += dy / l * speed * dt }
  }
}

const WFN = {
  /* —— 火 —— */
  fenghuang(w, dt) {
    w.t -= dt; if (w.t > 0) return; const tg = nearest(G.px, G.py, 230); if (!tg) { w.t = .15; return } w.t = wv(w, 'cd') * G.S.cd;
    const n = wv(w, 'num') + G.S.projAdd, a0 = Math.atan2(tg.y - G.py, tg.x - G.px), d = wdmg(w);
    for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * .15; shot({ x: G.px, y: G.py, vx: Math.cos(a) * 340, vy: Math.sin(a) * 340, a, r: 8, d, src: w.id, el: 'fire', pierce: wv(w, 'pierce') + G.S.pierceAdd, life: .8, kind: 'feather', burn: d * .5, boom: w.evo ? { r: 40, d: d * .6 } : null }) }
    HOOK.sfx('fire');
  },
  jinwu(w, dt, i) {
    const st = w.st; st.a = (st.a || 0) + dt * 3.2 * G.S.orbitSpd; const d = wdmg(w), R = wv(w, 'rad') * G.S.area * G.S.orbitArea, pos = st.pos = [];
    const rings = w.evo ? [[3, R * .58, 1], [5, R * 1.12, -1]] : [[wv(w, 'num'), R, 1]];
    for (const [n, r, dir] of rings) for (let k = 0; k < n; k++) { const a = st.a * dir + w.ph + k * TAU / n, x = G.px + Math.cos(a) * r, y = G.py + Math.sin(a) * r; pos.push(x, y); orbHit(i, x, y, 16, d, w.id, 'fire', e => burn(e, d * .8, w.id)) }
    if (w.evo) { st.p = (st.p || 3) - dt; if (st.p <= 0) { st.p = 3; boom(G.px, G.py, 120 * G.S.area, d * 1.6, w.id, 'fire', { burn: d * .5 }); fxRing(G.px, G.py, 20, 120 * G.S.area, '#e0752d', .4, 6); HOOK.sfx('fire') } }
  },
  huodou(w, dt) {
    const d = wdmg(w), n = wv(w, 'num') + G.S.summonAdd;
    pounce(w, dt, n, 310, m => { const r = (w.evo ? 54 : 30) * G.S.area; boom(m.x, m.y, r, d, w.id, 'fire', { burn: d * .3 }); fxRing(m.x, m.y, 5, r, '#e0752d', .25, 3); fxPart('fire', m.x, m.y, 4, '#e0752d', 90); HOOK.sfx('bite') },
      w.evo ? (m, dt2) => { if (m.rest > 0) return; m.tr -= dt2; if (m.tr <= 0) { m.tr = .1; addZone({ x: m.x, y: m.y, r: 15, life: 1.3, tick: .4, d: d * .22, src: w.id, el: 'fire', kind: 'ember', burn: d * .2 }) } } : null);
  },
  zhulong(w, dt) {
    w.t -= dt; if (w.t > 0) return; w.t = wv(w, 'cd') * G.S.cd; const n = wv(w, 'num'), d = wdmg(w), r = wv(w, 'rad') * G.S.area * G.S.zoneArea * (w.evo ? 1.3 : 1);
    for (let k = 0; k < n; k++) { const e = focus(G.px, G.py, 200, r); const x = e ? e.x : G.px + rr(-100, 100), y = e ? e.y : G.py + rr(-100, 100); addZone({ x: x + rr(-12, 12), y: y + rr(-12, 12), r, life: wv(w, 'dur') * (w.evo ? 1.8 : 1), tick: .4, d, src: w.id, el: 'fire', kind: 'scorch', burn: d * .5 }) }
    HOOK.sfx('fire');
  },
  /* —— 雷 —— */
  leishen(w, dt) {
    w.t -= dt; if (w.t > 0) return; const first = nearest(G.px, G.py, 210); if (!first) { w.t = .15; return } w.t = wv(w, 'cd') * G.S.cd;
    const n = wv(w, 'num') + G.S.projAdd, d = wdmg(w), bn = wv(w, 'bounce') + G.S.pierceAdd * 2;
    for (let c = 0; c < n; c++) {
      let cur = c === 0 ? first : randNear(G.px, G.py, 190); if (!cur) break; const hit = new Set(); let lx = G.px, ly = G.py;
      for (let b = 0; b <= bn && cur; b++) { hit.add(cur); fxBolt(lx, ly, cur.x, cur.y, '#4a6fc0', 2.5); lx = cur.x; ly = cur.y; hurt(cur, d * (w.evo ? 1 : Math.pow(.93, b)), w.id, { el: 'thunder' }); if (!cur.dead) stun(cur, .15); if (w.evo) { boom(lx, ly, 32, d * .3, w.id, 'thunder'); fxRing(lx, ly, 4, 32, '#4a6fc0', .2, 2) } cur = nearest(lx, ly, 90, hit) }
    }
    HOOK.sfx('thunder');
  },
  yingzhao(w, dt, i) {
    const st = w.st; st.a = (st.a || 0) + dt * 3.1 * G.S.orbitSpd; const d = wdmg(w), R = wv(w, 'rad') * G.S.area * G.S.orbitArea, n = wv(w, 'num'), pos = st.pos = [];
    for (let k = 0; k < n; k++) { const a = st.a + w.ph + k * TAU / n, x = G.px + Math.cos(a) * R, y = G.py + Math.sin(a) * R; pos.push(x, y, a); orbHit(i, x, y, 15, d, w.id, 'thunder', e => stun(e, .12)) }
    st.p = (st.p === undefined ? 2 : st.p) - dt; if (st.p <= 0) { st.p = wv(w, 'cd') * G.S.cd * (w.evo ? .6 : 1); const r = (80 + w.tier * 10) * G.S.area * (w.evo ? 1.3 : 1); boom(G.px, G.py, r, d * 2.2, w.id, 'thunder', { stun: w.evo ? .7 : .2, kb: 120 }); fxRing(G.px, G.py, 16, r, '#4a6fc0', .4, 5); HOOK.sfx('thunder') }
  },
  yinglong(w, dt, i) {
    const d = wdmg(w), st = w.st;
    if (w.evo) { st.a = (st.a || 0) + dt * 1.7; const n = wv(w, 'num') + G.S.summonAdd, pos = st.pos = []; for (let k = 0; k < n; k++) { const a = st.a + w.ph + k * TAU / n, x = G.px + Math.cos(a) * 110 * G.S.area, y = G.py + Math.sin(a) * 110 * G.S.area; pos.push(x, y, a); orbHit(i, x, y, 30, d * .8, w.id, 'thunder', e => stun(e, .2)) } st.s = (st.s || 0) - dt; if (st.s <= 0) { st.s = .22; for (let k = 0; k < n; k++) { const e = randNear(pos[k * 3], pos[k * 3 + 1], 100); if (e) { fxBolt(pos[k * 3], pos[k * 3 + 1], e.x, e.y, '#4a6fc0', 2); hurt(e, d * .5, w.id, { el: 'thunder' }) } } } return }
    w.t -= dt; if (w.t > 0) return; w.t = wv(w, 'cd') * G.S.cd; const n = wv(w, 'num') + G.S.summonAdd;
    for (let k = 0; k < n; k++) { const e = focus(G.px, G.py, 200, 70), tx = e ? e.x : G.px, ty = e ? e.y : G.py, a = rnd() * TAU, dx = Math.cos(a), dy = Math.sin(a); G.minions.push({ k: 'dragon', x: tx - dx * 300, y: ty - dy * 300, dx, dy, v: 500, go: 0, range: 600, d, src: w.id, hit: new Set(), st: 0, tr: [] }) }
    HOOK.sfx('dragon');
  },
  jimeng(w, dt) {
    const st = w.st, d = wdmg(w), R = wv(w, 'rad') * G.S.area * G.S.zoneArea * (w.evo ? 1.3 : 1); if (st.x === undefined) { st.x = G.px; st.y = G.py - 40; st.rt = 0 }
    st.rt -= dt; if (st.rt <= 0) { st.rt = 1.1; const e = focus(G.px, G.py, 190, R * .7); st.tx = e ? e.x : G.px; st.ty = e ? e.y : G.py }
    if (dist2(st.tx, st.ty, G.px, G.py) > 210 * 210) { st.tx = G.px; st.ty = G.py }
    const dx = st.tx - st.x, dy = st.ty - st.y, l = Math.hypot(dx, dy); if (l > 4) { const v = Math.min(l, (l > 300 ? 600 : 110) * dt); st.x += dx / l * v; st.y += dy / l * v } st.r = R;
    w.t -= dt; if (w.t <= 0) { w.t = wv(w, 'cd') * G.S.cd; const n = wv(w, 'num') * (w.evo ? 2 : 1); let any = false; for (let k = 0; k < n; k++) { const e = randNear(st.x, st.y, R); if (!e) break; any = true; fxBolt(st.x + rr(-20, 20), st.y - 30, e.x, e.y, '#4a6fc0', 2.5); boom(e.x, e.y, 20, d, w.id, 'thunder', { stun: .12 }); fxRing(e.x, e.y, 3, 20, '#4a6fc0', .2, 2) } if (any) HOOK.sfx('zap') }
    if (w.evo || G.S.zoneSlow) { st.sl = (st.sl || 0) - dt; if (st.sl <= 0) { st.sl = .3; const f = Math.max(w.evo ? .3 : 0, G.S.zoneSlow); forNear(st.x, st.y, R, e => slow(e, f, .5)) } }
  },
  /* —— 毒 —— */
  qinyuan(w, dt) {
    w.t -= dt; if (w.t > 0) return; if (!nearest(G.px, G.py, 210)) { w.t = .15; return } w.t = wv(w, 'cd') * G.S.cd; const n = (wv(w, 'num') + G.S.projAdd) * (w.evo ? 2 : 1), d = wdmg(w);
    for (let k = 0; k < n; k++) { const tg = randNear(G.px, G.py, 200), a = tg ? Math.atan2(tg.y - G.py, tg.x - G.px) + rr(-.5, .5) : rnd() * TAU; shot({ x: G.px, y: G.py, vx: Math.cos(a) * 360, vy: Math.sin(a) * 360, a, r: 6, d, src: w.id, el: 'poison', pierce: (w.evo ? 3 : 1) + G.S.pierceAdd, life: 1.1, kind: 'sting', home: 1, tg, psn: d * .35, pmax: w.evo ? 10 : 5 }) }
    HOOK.sfx('sting');
  },
  bashe(w, dt, i) {
    const st = w.st; st.a = (st.a || 0) + dt * 1.9 * G.S.orbitSpd; const d = wdmg(w), R = wv(w, 'rad') * G.S.area * G.S.orbitArea * (w.evo ? 1.15 : 1), n = wv(w, 'num') + (w.evo ? 4 : 0), pos = st.pos = [], step = 15 / R;
    for (let k = 0; k < n; k++) { const a = st.a + w.ph - k * step, rr1 = R + Math.sin(st.a * 3 - k * .7) * 4, x = G.px + Math.cos(a) * rr1, y = G.py + Math.sin(a) * rr1; pos.push(x, y); orbHit(i, x, y, k === 0 ? 16 : 14, d, w.id, 'poison', e => { poison(e, d * .3, w.id, 5, 2); slow(e, .5, .9); if (w.evo && !e.boss && !e.elite && e.hp < e.mhp * .3) { hurt(e, e.hp + 1, w.id); heal(.5) } }) }
  },
  zhen(w, dt) {
    const st = w.st, n = wv(w, 'num') + G.S.summonAdd, d = wdmg(w); if (!st.m) st.m = []; while (st.m.length < n) st.m.push({ t: rr(.2, 1.2), a: rnd() * TAU, dv: 0, x: G.px, y: G.py }); st.m.length = n;
    for (let k = 0; k < n; k++) {
      const m = st.m[k]; m.a += dt * 1.4; m.dv = Math.max(0, m.dv - dt * 3); const hx = G.px + Math.cos(m.a + k * TAU / n) * 34, hy = G.py - 40 + Math.sin(m.a + k * TAU / n) * 12; m.x = lerp(hx, m.tx || hx, m.dv); m.y = lerp(hy, m.ty || hy, m.dv);
      m.t -= dt; if (m.t <= 0) { const e = randNear(G.px, G.py, 190); if (!e) { m.t = .2; continue } m.t = wv(w, 'cd') * G.S.cd * (w.evo ? .5 : 1); m.tx = e.x; m.ty = e.y; m.dv = 1; const pr = (w.evo ? 46 : 30) * G.S.area; G.minions.push({ k: 'dive', x: e.x, y: e.y, t: .16, r: 34 * G.S.area, d, src: w.id, el: 'poison', col: '#4f8f4a', o: { psn: d * .25 }, pool: { x: e.x, y: e.y, r: pr, life: w.evo ? 5 : 3, tick: .5, d: d * .2, src: w.id, el: 'poison', kind: 'pool', psn: d * .2 } }) }
    }
  },
  qizhong(w, dt) {
    const st = w.st, d = wdmg(w), R = wv(w, 'rad') * G.S.area * G.S.zoneArea * (w.evo ? 1.4 : 1); st.r = R; G.plagueD = d * .85; G.plagueR = (w.evo ? 62 : 46) * G.S.area;
    st.t = (st.t || 0) - dt; if (st.t <= 0) { st.t = .5; const sl = Math.max(w.evo ? .25 : 0, G.S.zoneSlow); forNear(G.px, G.py, R, e => { hurt(e, d, w.id, { el: 'poison', dot: 1 }); if (e.dead) return; e.plague = 1.5; poison(e, d * .25, w.id, 2); if (sl) slow(e, sl, .7) }) }
  },
  /* —— 风 —— */
  feilian(w, dt) {
    w.t -= dt; if (w.t > 0) return; const tg = nearest(G.px, G.py, 220); if (!tg) { w.t = .15; return } w.t = wv(w, 'cd') * G.S.cd;
    const d = wdmg(w), a0 = Math.atan2(tg.y - G.py, tg.x - G.px), n = w.evo ? 8 + G.S.projAdd : wv(w, 'num') + G.S.projAdd;
    for (let k = 0; k < n; k++) { const a = w.evo ? a0 + k * TAU / n : a0 + (k - (n - 1) / 2) * .3; shot({ x: G.px, y: G.py, vx: Math.cos(a) * 300, vy: Math.sin(a) * 300, a, r: (w.evo ? 19 : 14) * G.S.area, d, src: w.id, el: 'wind', pierce: 999, life: 3, kind: 'blade', ret: 1, rt: w.evo ? .7 : .58, kb: 150, spin: 14 }) }
    HOOK.sfx('wind');
  },
  luan(w, dt, i) {
    const st = w.st; st.a = (st.a || 0) + dt * 3.4 * G.S.orbitSpd; const d = wdmg(w), n = wv(w, 'num'), pos = st.pos = []; let R = wv(w, 'rad') * G.S.area * G.S.orbitArea;
    const rings = w.evo ? [[n, R * (1 + Math.sin(G.t * 2) * .2), 1], [n, R * (.55 - Math.sin(G.t * 2) * .12), -1]] : [[n, R, 1]];
    for (const [nn, r, dir] of rings) for (let k = 0; k < nn; k++) { const a = st.a * dir + w.ph + k * TAU / nn, x = G.px + Math.cos(a) * r, y = G.py + Math.sin(a) * r; pos.push(x, y, a + dir * 1.57); orbHit(i, x, y, 15, d, w.id, 'wind', e => away(e, 170)) }
  },
  dafeng(w, dt) {
    w.t -= dt; if (w.t > 0) return; w.t = wv(w, 'cd') * G.S.cd; const d = wdmg(w), n = wv(w, 'num') + G.S.summonAdd;
    const e = focus(G.px, G.py, 200, 80), tx = e ? e.x : G.px, ty = e ? e.y : G.py, a = rnd() * TAU, dx = Math.cos(a), dy = Math.sin(a), wd = (w.evo ? 84 : 60) * G.S.area;
    for (let k = 0; k < n; k++) { const off = (k - (n - 1) / 2) * wd * 1.6; G.minions.push({ k: 'roc', x: tx - dx * 320 - dy * off, y: ty - dy * 320 + dx * off, dx, dy, v: 450, go: 0, range: 640, w: wd, d, src: w.id, hit: new Set(), evo: w.evo }) }
    HOOK.sfx('wind'); HOOK.shake(3);
  },
  yuqiang(w, dt) {
    const d = wdmg(w), st = w.st, R = wv(w, 'rad') * G.S.area * G.S.zoneArea;
    if (w.evo) {
      if (st.x === undefined) { st.x = G.px; st.y = G.py; st.rt = 0 } st.rt -= dt; if (st.rt <= 0) { st.rt = .9; const e = focus(G.px, G.py, 190, 80); st.tx = e ? e.x : G.px + rr(-60, 60); st.ty = e ? e.y : G.py + rr(-60, 60) }
      const dx = st.tx - st.x, dy = st.ty - st.y, l = Math.hypot(dx, dy); if (l > 3) { const v = Math.min(l, (l > 320 ? 600 : 95) * dt); st.x += dx / l * v; st.y += dy / l * v } const r = st.r = R * 1.5;
      forNear(st.x, st.y, r * 1.7, (e, d2) => { if (e.boss) return; const dd = Math.sqrt(d2) || 1, f = 130 * dt / dd * (e.elite ? .3 : 1); e.x += (st.x - e.x) * f; e.y += (st.y - e.y) * f });
      st.t = (st.t || 0) - dt; if (st.t <= 0) { st.t = .3; forNear(st.x, st.y, r, e => { hurt(e, d * 1.2, w.id, { el: 'wind', dot: 1 }); if (!e.dead && G.S.zoneSlow) slow(e, G.S.zoneSlow, .6) }) } return;
    }
    w.t -= dt; if (w.t > 0) return; w.t = wv(w, 'cd') * G.S.cd; const n = wv(w, 'num');
    for (let k = 0; k < n; k++) { const e = focus(G.px, G.py, 190, 80), x = e ? e.x : G.px + rr(-100, 100), y = e ? e.y : G.py + rr(-100, 100), a = rnd() * TAU; addZone({ x, y, r: R, life: wv(w, 'dur'), tick: .32, d, src: w.id, el: 'wind', kind: 'tornado', pull: 105, vx: Math.cos(a) * 16, vy: Math.sin(a) * 16 }) }
    HOOK.sfx('wind');
  },
  /* —— 冰 —— */
  bingyi(w, dt) {
    w.t -= dt; if (w.t > 0) return; const tg = nearest(G.px, G.py, 230); if (!tg) { w.t = .15; return } w.t = wv(w, 'cd') * G.S.cd;
    const n = wv(w, 'num') + G.S.projAdd, a0 = Math.atan2(tg.y - G.py, tg.x - G.px), d = wdmg(w);
    for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * .2; shot({ x: G.px, y: G.py, vx: Math.cos(a) * 380, vy: Math.sin(a) * 380, a, r: 7, d, src: w.id, el: 'ice', pierce: 4 + G.S.pierceAdd, life: .8, kind: 'icicle', slow: .4, slowT: 1.4, split: w.evo ? 3 : 0 }) }
    HOOK.sfx('ice');
  },
  xuanniao(w, dt, i) {
    const st = w.st; st.a = (st.a || 0) + dt * 3 * G.S.orbitSpd; const d = wdmg(w), R = wv(w, 'rad') * G.S.area * G.S.orbitArea, n = wv(w, 'num'), pos = st.pos = [];
    for (let k = 0; k < n; k++) { const a = st.a + w.ph + k * TAU / n, x = G.px + Math.cos(a) * R, y = G.py + Math.sin(a) * R; pos.push(x, y, a); orbHit(i, x, y, 15, d, w.id, 'ice', e => slow(e, .35, 1.2)) }
    if (w.evo) { st.p = (st.p === undefined ? 2 : st.p) - dt; if (st.p <= 0) { st.p = 4 * G.S.cd; const r = 90 * G.S.area; boom(G.px, G.py, r, d * 1.5, w.id, 'ice', { frz: 1.2 }); fxRing(G.px, G.py, 14, r, '#8ac4e0', .4, 5); HOOK.sfx('ice') } }
  },
  tianwu(w, dt) {
    const d = wdmg(w), n = wv(w, 'num') + G.S.summonAdd;
    pounce(w, dt, n, 290, m => { const r = (w.evo ? 56 : 34) * G.S.area; boom(m.x, m.y, r, d, w.id, 'ice', w.evo ? { frz: 1 } : { slow: .5, slowT: 1.5 }); fxRing(m.x, m.y, 5, r, '#8ac4e0', .25, 3); fxPart('ice', m.x, m.y, 4, '#8ac4e0', 90); HOOK.sfx('bite') });
  },
  xuanming(w, dt) {
    w.t -= dt; if (w.t > 0) return; w.t = wv(w, 'cd') * G.S.cd; const n = wv(w, 'num'), d = wdmg(w), r = wv(w, 'rad') * G.S.area * G.S.zoneArea;
    for (let k = 0; k < n; k++) { const e = focus(G.px, G.py, 200, r), x = e ? e.x : G.px + rr(-100, 100), y = e ? e.y : G.py + rr(-100, 100); addZone({ x, y, r, life: wv(w, 'dur'), tick: .4, d, src: w.id, el: 'ice', kind: 'frost', slow: .6 }); if (w.evo) { forNear(x, y, r, e2 => freeze(e2, 1.5)); fxRing(x, y, 6, r, '#8ac4e0', .35, 4) } }
    HOOK.sfx('ice');
  },
  /* —— 土 —— */
  zheng(w, dt) {
    w.t -= dt; if (w.t > 0) return; const tg = nearest(G.px, G.py, 220); if (!tg) { w.t = .15; return } w.t = wv(w, 'cd') * G.S.cd; const n = wv(w, 'num') + G.S.projAdd, d = wdmg(w);
    for (let k = 0; k < n; k++) { const e = k === 0 ? tg : randNear(G.px, G.py, 200) || tg; G.minions.push({ k: 'stone', x: e.x, y: e.y, t: .34, T: .34, fx: G.px, fy: G.py, r: 36 * G.S.area, d, src: w.id, el: 'earth', col: '#7a5a2c', o: { stun: .5 }, frag: w.evo ? 4 : 0 }) }
    HOOK.sfx('throw');
  },
  luwu(w, dt) {
    const st = w.st; if (st.sw > 0) st.sw -= dt; w.t -= dt; if (w.t > 0) return; const r = wv(w, 'rad') * G.S.area * G.S.orbitArea, tg = nearest(G.px, G.py, r + 6); if (!tg) { w.t = .1; return } w.t = wv(w, 'cd') * G.S.cd;
    const a0 = Math.atan2(tg.y - G.py, tg.x - G.px), half = w.evo ? Math.PI : 1.25, d = wdmg(w);
    forNear(G.px, G.py, r, e => { let da = Math.atan2(e.y - G.py, e.x - G.px) - a0; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) <= half) { hurt(e, d, w.id, { el: 'earth' }); if (!e.dead) away(e, 220) } });
    fxSlash(G.px, G.py, a0, r, half, '#9a7a3a', .22); st.sw = .22; st.sa = a0; st.sr = r; HOOK.sfx('slash');
  },
  kaiming(w, dt) {
    const d = wdmg(w), n = wv(w, 'num') + G.S.summonAdd;
    pounce(w, dt, n, 270, m => { const r = 32 * G.S.area; boom(m.x, m.y, r, d, w.id, 'earth', { stun: .6, kb: 80 }); fxRing(m.x, m.y, 5, r, '#9a7a3a', .25, 3); if (w.evo) G.booms.push({ x: m.x, y: m.y, r: 62 * G.S.area, d: d * .6, src: w.id, el: 'earth', t: .15, k: 'earth', stun: .3 }); HOOK.sfx('slam'); HOOK.shake(2) });
  },
  xuanwu(w, dt) {
    const st = w.st, R = wv(w, 'rad') * G.S.area * G.S.zoneArea; st.r = R; if (st.q > 0) st.q -= dt; w.t -= dt; if (w.t > 0) return; if (!countNear(G.px, G.py, R)) { w.t = .15; return } w.t = wv(w, 'cd') * G.S.cd;
    boom(G.px, G.py, R, wdmg(w), w.id, 'earth', { stun: .5, kb: 70, slow: G.S.zoneSlow }); fxRing(G.px, G.py, 12, R, '#9a7a3a', .4, 5); st.q = .4; HOOK.sfx('slam'); HOOK.shake(3);
  },
  /* —— 异兽 —— */
  dangkang(w, dt) {
    const d = wdmg(w), n = wv(w, 'num') + G.S.summonAdd;
    pounce(w, dt, n, 250, m => { boom(m.x, m.y, 30 * G.S.area, d, w.id, 'odd', { kb: 120 }); fxPart('ink', m.x, m.y, 3, '#8a5a9a', 80); HOOK.sfx('bite') },
      (m, dt2) => { m.gt = (m.gt || 0) - dt2; if (m.gt <= 0) { m.gt = .2; const gs = G.gems; for (let k = 0; k < gs.length; k++) { const g = gs[k]; if (!g.pull && dist2(g.x, g.y, m.x, m.y) < 3600) g.pull = true } } });
  },
  chenghuang(w, dt, i) {
    const st = w.st; st.a = (st.a || 0) + dt * 3.4 * G.S.orbitSpd; const d = wdmg(w), R = wv(w, 'rad') * G.S.area * G.S.orbitArea, n = wv(w, 'num'), pos = st.pos = [];
    for (let k = 0; k < n; k++) { const a = st.a + w.ph + k * TAU / n, x = G.px + Math.cos(a) * R, y = G.py + Math.sin(a) * R; pos.push(x, y, a); orbHit(i, x, y, 16, d, w.id, 'odd', e => away(e, 140)) }
  },
  zouwu(w, dt) {
    const st = w.st; if (st.wt > 0) st.wt -= dt; w.t -= dt; if (w.t > 0) return; const L = (w.evo ? 230 : 150) * G.S.area, hw = w.evo ? 34 : 26;
    const tg = densest(G.px, G.py, L * .8, 40) || nearest(G.px, G.py, L); if (!tg) { w.t = .15; return } const a0 = Math.atan2(tg.y - G.py, tg.x - G.px);
    const cx = Math.cos(a0), cy = Math.sin(a0), mx = G.px + cx * L / 2, my = G.py + cy * L / 2; if (!countNear(mx, my, L / 2)) { w.t = .15; return }
    w.t = wv(w, 'cd') * G.S.cd; const d = wdmg(w);
    forNear(mx, my, L / 2 + 10, e => { const ex = e.x - G.px, ey = e.y - G.py, al = ex * cx + ey * cy, pr = Math.abs(-ex * cy + ey * cx); if (al > -6 && al < L && pr < hw + e.r) hurt(e, d, w.id, { el: 'odd', proj: 1 }) });
    if (w.evo) for (let k = 1; k <= 3; k++) addZone({ x: G.px + cx * L * k / 3.4, y: G.py + cy * L * k / 3.4, r: 26 * G.S.area, life: 1.6, tick: .4, d: d * .3, src: w.id, el: 'odd', kind: 'gust', slow: .3 });
    st.wa = a0; st.wl = L; st.wt = .28; st.wx = G.px; st.wy = G.py; HOOK.sfx('dash');
  },
  baize(w, dt) {
    const st = w.st, R = wv(w, 'rad') * G.S.area * G.S.zoneArea, d = wdmg(w), v = wv(w, 'vuln'); st.r = R;
    st.t = (st.t || 0) - dt; if (st.t <= 0) { st.t = .5; const sl = Math.max(w.evo ? .3 : 0, G.S.zoneSlow); forNear(G.px, G.py, R, e => { if (v > e.vulF || e.vul <= 0) e.vulF = v; e.vul = .9; hurt(e, d, w.id, { el: 'odd', dot: 1 }); if (!e.dead && sl) slow(e, sl, .7) }) }
  },
};


/* ================= 本命兵器：人物自己出手 ================= */
const STONE5 = ['#c8452d', '#d9a514', '#3f8f6b', '#eaf2f6', '#2a2620'];
function sv(k) { const v = G.H.sig[k][G.sig.tier], m = G.sig.m; return k === 'cd' ? v * m.cd : k === 'rad' ? v * m.rad : k === 'num' ? v + m.num : v }
function sf(k) { return G.sig.m.f[k] }      // 升阶时挑的开关
function sdmg(m = 1) { const Sg = G.H.sig, S = G.S; return Math.max(1, Sg.base[G.sig.tier] + Sg.sc * G.attr[FORMS[Sg.form].st]) * S.dmg * S.el[Sg.el] * S.fm[Sg.form] * heroDyn() * (1 + SIG_GROW * (G.lvl - 1)) * G.sig.m.dmg * (G.moving && G.sig.m.f.chase ? 1.35 : 1) * m }
// 出手的一瞬：人物朝那边探一下身
function sigAtk(a) { const s = G.sig; s.atk = .2; if (a !== undefined) { s.aim = a; const cx = Math.cos(a); if (Math.abs(cx) > .15) s.face = cx > 0 ? 1 : -1; else s.face = G.face } else { s.face = G.face; s.aim = 1.571 } }
function whip(a0) {
  const s = G.sig, st = s.st, L = sv('rad') * G.S.area, d = sdmg(), cx = Math.cos(a0), cy = Math.sin(a0), evo = s.tier === 3;
  forNear(G.px + cx * L / 2, G.py + cy * L / 2, L / 2 + 10, e => { const ex = e.x - G.px, ey = e.y - G.py, al = ex * cx + ey * cy, pr = Math.abs(-ex * cy + ey * cx); if (al > -6 && al < L && pr < (sf('wide') ? 40 : 28) + e.r) { hurt(e, d, 'sig', { el: 'poison', proj: 1 }); if (!e.dead) poison(e, d * (sf('venom') ? .4 : .25), 'sig', evo ? 10 : 5, 2) } });
  st.wa = a0; st.wl = L; st.wt = .22; sigAtk(a0); HOOK.sfx('whip');
}
function claw(a0, R) {
  const d = sdmg(), px = G.px, py = G.py; let n = 0;
  forNear(px, py, R, e => { let da = Math.atan2(e.y - py, e.x - px) - a0; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) <= .85) { hurt(e, d, 'sig', { el: 'phys' }); n++; if (!e.dead) away(e, 60) } });
  fxSlash(px, py, a0, R, .8, '#b3392b', .13); sigAtk(a0); HOOK.sfx('slash');
  if (n && rnd() < G.S.crit) { const x = px + Math.cos(a0) * R * .55, y = py + Math.sin(a0) * R * .55; boom(x, y, 46 * G.S.area, d * G.S.critMul * .6, 'sig', 'phys', { kb: 140 }); fxRing(x, y, 6, 46 * G.S.area, '#ffd24a', .28, 4) }
}
const SIGFN = {
  houyi(s, dt) {
    s.t -= dt; if (s.t > 0) return; const tg = nearest(G.px, G.py, 240); if (!tg) { s.t = .1; return } s.t = sv('cd') * G.S.cd; s.n++;
    const a0 = Math.atan2(tg.y - G.py, tg.x - G.px), d = sdmg();
    if (s.tier === 3 && s.n % (sf('sun2') ? 2 : 4) === 0) { shot({ x: G.px, y: G.py, vx: Math.cos(a0) * 560, vy: Math.sin(a0) * 560, a: a0, r: 13, d: d * 3, src: 'sig', el: 'fire', pierce: 999, life: .7, kind: 'sunarrow', burn: d * .6, boom: { r: 44, d: d } }); HOOK.sfx('fire') }
    else { const n = sv('num') + G.S.projAdd; for (let k = 0; k < n; k++) { const a = a0 + (k - (n - 1) / 2) * .1; shot({ x: G.px, y: G.py, vx: Math.cos(a) * 500, vy: Math.sin(a) * 500, a, r: 6, d, src: 'sig', el: 'phys', pierce: 2 + G.S.pierceAdd + G.sig.m.pierce, life: .75, kind: 'arrow' }) } }
    sigAtk(a0); HOOK.sfx('arrow');
  },
  xingtian(s, dt) {
    const st = s.st; if (st.sw > 0) st.sw -= dt; s.t -= dt; if (s.t > 0) return; const r = sv('rad') * G.S.area * G.S.orbitArea, tg = nearest(G.px, G.py, r + 8); if (!tg) { s.t = .08; return } s.t = sv('cd') * G.S.cd; s.n++;
    const a0 = Math.atan2(tg.y - G.py, tg.x - G.px), evo = s.tier === 3, half = evo ? Math.PI : [1.2, 1.35, 1.5][s.tier], d = sdmg(); let hit = 0;
    forNear(G.px, G.py, r, e => { let da = Math.atan2(e.y - G.py, e.x - G.px) - a0; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) <= half) { hurt(e, d, 'sig', { el: 'phys' }); hit++; if (!e.dead) away(e, 200) } });
    fxSlash(G.px, G.py, a0, r, half, '#1c1915', .2); st.sw = .2; sigAtk(a0); HOOK.sfx('slash'); if (hit >= 3) HOOK.shake(2.5);
    if (evo && s.n % (sf('slam2') ? 2 : 3) === 0) { boom(G.px, G.py, r * 1.15, d * (sf('slam2') ? 1.1 : .8), 'sig', 'phys', { stun: .7, kb: 120 }); fxRing(G.px, G.py, 12, r * 1.15, '#c39a3a', .35, 5); HOOK.sfx('slam') }
  },
  kuafu(s, dt) {
    const st = s.st, evo = s.tier === 3, d = sdmg(); st.ft = (st.ft || 0) - dt;
    if (st.ft <= 0) { st.ft = G.moving ? .15 : .45; addZone({ x: G.px + rr(-4, 4), y: G.py + 6, r: (evo ? 30 : 22) * G.S.area * G.S.zoneArea, life: evo ? 2.6 : 1.8, tick: .3, d: sf('foot') ? d * 1.4 : d, src: 'sig', el: 'fire', kind: 'foot', burn: d * .5 }) }
    s.t -= dt; if (s.t > 0) return; const R = sv('rad') * G.S.area * G.S.zoneArea; if (!countNear(G.px, G.py, R)) { s.t = .15; return } s.t = sv('cd') * G.S.cd;
    boom(G.px, G.py, R, d * 3.2, 'sig', 'fire', { burn: d * .8, kb: 150 }); fxRing(G.px, G.py, 10, R, '#e0752d', .35, 5); if (evo) addZone({ x: G.px, y: G.py, r: R * (sf('forest') ? 1.1 : .8), life: sf('forest') ? 4.5 : 3, tick: .4, d: d * 1.2, src: 'sig', el: 'fire', kind: 'scorch', burn: d * .6 });
    sigAtk(); st.stomp = .25; HOOK.sfx('slam'); HOOK.shake(2.5);
  },
  shennong(s, dt) {
    const st = s.st; if (st.wt > 0) st.wt -= dt; if (st.w2 > 0) { st.w2 -= dt; if (st.w2 <= 0) { whip(st.wa + (chance(.5) ? .5 : -.5)); if (st.w3) { st.w3 = 0; st.w2 = .16 } } }
    s.t -= dt; if (s.t > 0) return; const tg = nearest(G.px, G.py, sv('rad') * G.S.area); if (!tg) { s.t = .1; return } s.t = sv('cd') * G.S.cd;
    whip(Math.atan2(tg.y - G.py, tg.x - G.px)); if (s.tier === 3) { st.w2 = .16; st.w3 = sf('whip3') ? 1 : 0 }
  },
  nvba(s, dt) {
    const st = s.st, evo = s.tier === 3, d = sdmg(), R = sv('rad') * G.S.area * G.S.zoneArea; st.r = R;
    st.tk = (st.tk || 0) - dt; if (st.tk <= 0) { st.tk = .4; const sl = Math.max(G.S.zoneSlow, sf('wither') ? .3 : 0); forNear(G.px, G.py, R, e => { hurt(e, d, 'sig', { el: 'fire', dot: 1 }); if (!e.dead) { burn(e, d * .6, 'sig'); if (sl) slow(e, sl, .6) } }) }
    s.t -= dt; if (s.t > 0) return; const e = focus(G.px, G.py, 190, 50); if (!e) { s.t = .15; return } s.t = sv('cd') * G.S.cd;
    const big = sf('pool'), tgs = [e]; if (sf('fb2')) tgs.push(randNear(G.px, G.py, 190) || e);
    tgs.forEach((q, k) => { const T = .32 + k * .12; G.minions.push({ k: 'stone', x: q.x, y: q.y, t: T, T, fx: G.px, fy: G.py - 10, r: 50 * G.S.area, d: d * 4, src: 'sig', el: 'fire', col: '#e0752d', o: { burn: d * 1.2 }, spr: 'fireball', pool: evo ? { x: q.x, y: q.y, r: (big ? 64 : 46) * G.S.area, life: big ? 5.5 : 3.5, tick: .4, d: d * 1.2, src: 'sig', el: 'fire', kind: 'scorch', burn: d * .6 } : null }) });
    sigAtk(Math.atan2(e.y - G.py, e.x - G.px)); HOOK.sfx('fire');
  },
  jingwei(s, dt) {
    const st = s.st, n = sv('num') + G.S.summonAdd, d = sdmg(); if (!st.m) st.m = []; while (st.m.length < n) st.m.push({ t: rr(.2, 1), a: rnd() * TAU, x: G.px, y: G.py }); st.m.length = n;
    for (let k = 0; k < n; k++) { const m = st.m[k]; m.a += dt * 2; m.x = G.px + Math.cos(m.a + k * TAU / n) * 26; m.y = G.py - 34 + Math.sin(m.a * 1.3 + k) * 8; m.t -= dt; if (m.t <= 0) { const e = randNear(G.px, G.py, 200); if (!e) { m.t = .2; continue } m.t = sv('cd') * G.S.cd; G.minions.push({ k: 'stone', x: e.x, y: e.y, t: .28, T: .28, fx: m.x, fy: m.y, r: (sf('bigstone') ? 40 : 30) * G.S.area, d, src: 'sig', el: 'earth', col: '#5a4a3a' }); if (s.atk <= 0) sigAtk(Math.atan2(e.y - G.py, e.x - G.px)) } }
    if (s.tier === 3) { st.big = (st.big === undefined ? 3 : st.big) - dt; if (st.big <= 0) { const e = focus(G.px, G.py, 200, 80); if (e) { st.big = (sf('big2') ? 2.5 : 5) * G.S.cd; G.minions.push({ k: 'stone', x: e.x, y: e.y, t: .5, T: .5, fx: e.x, fy: e.y - 240, r: 84 * G.S.area, d: d * 5, src: 'sig', el: 'earth', col: '#5a4a3a', o: { stun: 1 }, big: 1 }); HOOK.shake(4) } else st.big = .3 } }
  },
  dayu(s, dt) {
    s.t -= dt; if (s.t > 0) return; const e = focus(G.px, G.py, 190, 60) || nearest(G.px, G.py, 200); if (!e) { s.t = .12; return } s.t = sv('cd') * G.S.cd;
    const a0 = Math.atan2(e.y - G.py, e.x - G.px), d = sdmg(), w = sv('rad') * G.S.area * G.S.zoneArea, dirs = s.tier === 3 ? (sf('wave5') ? [-.9, -.45, 0, .45, .9] : [-.5, 0, .5]) : [0];
    for (const o of dirs) { const a = a0 + o; G.minions.push({ k: 'wave', x: G.px, y: G.py, dx: Math.cos(a), dy: Math.sin(a), v: 300, go: 0, range: (sf('far') ? 270 : 200) * G.S.area, w, d, src: 'sig', hit: new Set() }) }
    sigAtk(a0); HOOK.sfx('wind');
  },
  change(s, dt) {
    const st = s.st; st.a = (st.a || 0) + dt * 3 * G.S.orbitSpd * (sf('spin') ? 1.4 : 1); const evo = s.tier === 3, d = sdmg(), R = sv('rad') * G.S.area * G.S.orbitArea, n = sv('num'), pos = st.pos = [];
    for (let k = 0; k < n; k++) { const a = st.a + k * TAU / n, x = G.px + Math.cos(a) * R, y = G.py + Math.sin(a) * R; pos.push(x, y, a); orbHit(9, x, y, 16, d, 'sig', 'ice', e => slow(e, .3, 1.2)) }
    s.t -= dt; if (s.t > 0) return; const e = focus(G.px, G.py, 190, 60); if (!e) { s.t = .15; return } s.t = sv('cd') * G.S.cd;
    G.minions.push({ k: 'beam', x: e.x, y: e.y, t: .3, T: .3, r: (evo ? 72 : 52) * G.S.area, d: d * 3, src: 'sig', frz: evo ? 1.5 : .8 }); sigAtk(Math.atan2(e.y - G.py, e.x - G.px)); HOOK.sfx('ice');
  },
  huangdi(s, dt) {
    s.t -= dt; if (s.t > 0) return; const e = focus(G.px, G.py, 200, 60) || nearest(G.px, G.py, 220); if (!e) { s.t = .12; return } s.t = sv('cd') * G.S.cd;
    const a0 = Math.atan2(e.y - G.py, e.x - G.px), d = sdmg(), n = sv('num') + G.S.projAdd;
    for (let k = 0; k < n; k++) { const a = a0 + (k - (n - 1) / 2) * .28; shot({ x: G.px, y: G.py, vx: Math.cos(a) * 420, vy: Math.sin(a) * 420, a, r: 11, d, src: 'sig', el: 'phys', pierce: 999, life: 2.4, kind: 'sword', ret: 1, rt: .42, turn: s.tier === 3 ? (sf('turn2') ? { r: 78, d: d * 3 } : { r: 54, d: d * 1.5 }) : null }) }
    sigAtk(a0); HOOK.sfx('slash');
  },
  xiwangmu(s, dt) {
    const st = s.st, R = sv('rad') * G.S.area * G.S.orbitArea; if (st.rv > 0) st.rv -= dt;
    if (st.q > 0) { st.qt -= dt; if (st.qt <= 0) { st.q--; st.qt = .11; claw(st.qa + (st.q - 1) * .35, R) } }
    if (s.tier === 3) { st.roar = (st.roar === undefined ? 3 : st.roar) - dt; if (st.roar <= 0) { const rr2 = (sf('roar2') ? 138 : 110) * G.S.area; if (countNear(G.px, G.py, rr2)) { st.roar = (sf('roar2') ? 2.5 : 5) * G.S.cd; forNear(G.px, G.py, rr2, e => { stun(e, .5); e.vul = 3; if (e.vulF < .3) e.vulF = .3 }); fxRing(G.px, G.py, 14, rr2, '#c39a3a', .45, 6); st.rv = .45; HOOK.sfx('boss'); HOOK.shake(4) } else st.roar = .3 } }
    s.t -= dt; if (s.t > 0 || st.q > 0) return; const tg = nearest(G.px, G.py, R + 6); if (!tg) { s.t = .08; return } s.t = sv('cd') * G.S.cd; st.q = 3; st.qt = 0; st.qa = Math.atan2(tg.y - G.py, tg.x - G.px);
  },
  nvwa(s, dt) {
    s.t -= dt; if (s.t > 0) return; const e = focus(G.px, G.py, 200, 50); if (!e) { s.t = .12; return } s.t = sv('cd') * G.S.cd; s.n++;
    const d = sdmg(), r = sv('rad') * G.S.area * G.S.zoneArea, all = s.tier === 3 && s.n % (sf('all2') ? 2 : 3) === 0, cols = all ? [0, 1, 2, 3, 4] : [s.n % 5];
    cols.forEach((c5, k) => { const tx = all && k ? e.x + Math.cos(k * 1.571) * r * 1.2 : e.x, ty = all && k ? e.y + Math.sin(k * 1.571) * r * 1.2 : e.y, T = .34 + k * .05; G.minions.push({ k: 'stone', x: tx, y: ty, t: T, T, fx: G.px, fy: G.py - 12, r, d, src: 'sig', el: ['fire', 'earth', 'poison', 'ice', 'phys'][c5], col: STONE5[c5], o: [{ burn: d * .8 }, { stun: .7 }, { psn: d * .3, pmax: 8 }, { frz: .8 }, { vul: .25 }][c5], spr: 's5_' + c5 }) });
    sigAtk(Math.atan2(e.y - G.py, e.x - G.px)); HOOK.sfx('throw');
  },
  rushou(s, dt) {
    s.t -= dt; if (s.t > 0) return; const tg = nearest(G.px, G.py, 220); if (!tg) { s.t = .12; return } s.t = sv('cd') * G.S.cd;
    const a0 = Math.atan2(tg.y - G.py, tg.x - G.px), d = sdmg(), n = (s.tier === 3 ? 3 + G.sig.m.num : sv('num')) + G.S.projAdd, big = sf('bigaxe');
    for (let k = 0; k < n; k++) { const a = a0 + (k - (n - 1) / 2) * .4; shot({ x: G.px, y: G.py, vx: Math.cos(a) * 320, vy: Math.sin(a) * 320, a, r: (big ? 22 : 15) * G.S.area, d, src: 'sig', el: 'phys', pierce: 999, life: big ? 3.6 : 3, kind: 'axe', ret: 1, rt: big ? .72 : .55, kb: 120, spin: 16, big }) }
    sigAtk(a0); HOOK.sfx('wind');
  },
};
function updWeapons(dt) { const s = G.sig; if (s.atk > 0) s.atk -= dt; SIGFN[G.hero](s, dt); const ws = G.weapons; for (let i = 0; i < ws.length; i++) WFN[ws[i].id](ws[i], dt, i) }
