// 整局模拟（第八版 · 扑咬）：机器人像人一样玩——看见一群小的就往群里扑，连扑连吞；
// 看见有东西蹲下发红光，反应 0.25 秒后往旁边扑开（有一成五的时候没看见）；它扑空了在喘，扑上去咬；
// 长满了去打霸主：站在它够不着的地方等它出手，躲开，趁它喘咬一口。
// 用法：node shanhai/tools/sim.js [局数=8] [起始种子=1] [--diff=0|1|2] [-v]
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const dir = path.join(__dirname, '..');
const ctx = { console, Math, JSON }; vm.createContext(ctx);
for (const f of ['sh-data.js', 'sh-game.js']) vm.runInContext(fs.readFileSync(path.join(dir, f), 'utf8').replace(/^'use strict';/m, ''), ctx, { filename: f });
const G = vm.runInContext('GAME', ctx);
const N = +process.argv[2] || 8, SEED0 = +process.argv[3] || 1, DIFF = +((process.argv.find(a => a.startsWith('--diff=')) || '--diff=0').slice(7)), V = process.argv.includes('-v');
const MISS = +((process.argv.find(a => a.startsWith('--miss=')) || '--miss=0.15').slice(7)), REACT = +((process.argv.find(a => a.startsWith('--react=')) || '--react=0.25').slice(8));
const DT = 0.05;

function runOne(seed) {
  let _r = (seed * 2654435761) >>> 0; const rnd = () => { _r = (_r + 0x6D2B79F5) >>> 0; let t = _r; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  G.newRun(seed, { diff: DIFF }); let S = G.S;
  const rec = { stages: [], won: false, kill: {} };
  let cur = null; const reset = () => { cur = { t0: S.time, deaths: 0, p0: S.stats.leapN || 0, b0: S.stats.bites || 0, m0: S.stats.multi || 0, hurt: 0, starve: 0, dodged: S.stats.dodge2 || 0, sw: S.stats.swallowed || 0, xf: S.stats.xf || 0, xgulp: S.stats.xgulp || 0, xpounce: S.stats.xpounce || 0, xb: S.stats.xb || 0, bt: S.stats.bossT || 0, h0: S.stats.hitsTaken || 0 }; }; reset();
  let think = 0, inp = {}, guard = 0, seenTele = {}, wanderT = 0, wander = null, stuckT = 0, lastPos = [0, 0];
  const push = () => rec.stages.push({ minHp: cur.minHp || 1, low: cur.low || 0, hits: (S.stats.hitsTaken || 0) - (cur.h0 || 0), bt: (S.stats.bossT || 0) - (cur.bt || 0), xs: ['xf', 'xgulp', 'xpounce', 'xb'].map(k => Math.round((S.stats[k] || 0) - (cur[k] || 0))), lv: S.P.lv, sec: S.time - cur.t0, deaths: cur.deaths, pounces: (S.stats.leapN || 0) - cur.p0, bites: (S.stats.bites || 0) - cur.b0, multi: S.stats.multi || 0, dodged: (S.stats.dodge2 || 0) - cur.dodged, sw: (S.stats.swallowed || 0) - cur.sw, starve: cur.starve });
  while (!S.won && guard++ < 400000) {
    S = G.S; const P = S.P, ps = G.pstat(), hpF = P.hp / ps.hp;
    if (S.dead) { cur.deaths++; const k = String(S.dead.by).replace(/^[白青玄赤黄]/, ''); rec.kill[S.stage + k] = (rec.kill[S.stage + k] || 0) + 1; if (cur.deaths > 25) { rec.fail = S.stage; break; } G.revive(); S = G.S; S.time += 4; continue; }   // 死了看一会儿再来，算 4 秒
    if (S.offer) { G.takeOffer(0); continue; }
    if (S.partOffer) { const pp = S.P.pp, low = S.P.parts.map((id, i) => [i, pp[id] || 0]).sort((a, b) => a[1] - b[1])[0]; G.takePart(low && (pp[S.partOffer] || 0) > low[1] ? low[0] : -1); S.time += 2; continue; }
    if (S.boonQ > 0) { const l = G.boonOffer(); if (l) { G.takeBoon(Math.floor(rnd() * l.length)); S.time += 2; continue; } }
    if (S.ready && S.bossDone) { push(); G.evolve(G.evoOptions()[0]); S = G.S; S.time += 12; reset(); continue; }
    if (P.hun <= 0) cur.starve += DT;
    cur.minHp = Math.min(cur.minHp == null ? 1 : cur.minHp, hpF); if (hpF < 0.3) cur.low = (cur.low || 0) + DT;
    inp = {};
    if (P.swal) { inp.automash = 1; G.update(DT, inp); continue; }
    think -= DT;
    // 有东西在蹲着发红光：看见了（反应时间过了）就躲
    let threat = null;
    for (const m of S.mons) {
      const a = m.atk; if (!a || a.ph !== 'tele') continue;
      const key = m.id + ':' + a.T + ':' + Math.round(a.tx * 10);
      if (seenTele[key] == null) seenTele[key] = rnd() < MISS ? -1 : 0;
      if (seenTele[key] < 0) continue;
      seenTele[key] += DT; if (seenTele[key] < REACT) continue;
      const d = Math.hypot(m.x - P.x, m.y - P.y);
      let danger = false;
      if (a.k === 'slam' || a.k === 'roar') danger = d < a.r + 0.6;
      else if (a.k === 'thunder') danger = Math.hypot(a.tx - P.x, a.ty - P.y) < a.r + 0.6;
      else danger = d < 5 + G.mSize(m);
      if (danger && a.t < 0.6) { threat = { m, a }; break; }
    }
    if (threat && !P.pc) {
      const { m, a } = threat; let best = null, bv = -1e9;
      const R0 = Math.min(G.pRange(), 3);
      for (let i = 0; i < 16; i++) {
        const an = i / 16 * 6.283, x = P.x + Math.cos(an) * R0, y = P.y + Math.sin(an) * R0;
        if (!G.pCanWalk(G.tileAt(x, y))) continue;
        const ux0 = Math.cos(an), uy0 = Math.sin(an), mr0 = G.mouthR();
        if (S.mons.some(q => { if (G.isPrey(q)) return false; const px = q.x - P.x, py = q.y - P.y, al = px * ux0 + py * uy0, off = Math.abs(px * uy0 - py * ux0); return al > 0 && al < R0 + 0.3 && off < mr0 + G.mSize(q) * 0.3 + 0.1; })) continue;
        let v;
        if (a.k === 'slam' || a.k === 'roar') v = Math.hypot(x - m.x, y - m.y);
        else if (a.k === 'thunder') v = Math.hypot(x - a.tx, y - a.ty);
        else { const ux = a.tx - m.x, uy = a.ty - m.y, k = Math.hypot(ux, uy) || 1; v = Math.abs((x - m.x) * uy / k - (y - m.y) * ux / k) * 2 + Math.hypot(x - m.x, y - m.y) * 0.3; }
        for (const q of S.mons) if (q !== m && q.atk == null && !G.isPrey(q) && G.canAttack(q) && Math.hypot(q.x - x, q.y - y) < 2) v -= 3;
        if (v > bv) { bv = v; best = [x, y]; }
      }
      if (best) { inp.pounce = best; seenTele = Object.fromEntries(Object.entries(seenTele).filter(([k]) => !k.startsWith(m.id + ':'))) ; seenTele[m.id + ':' + a.T + ':' + Math.round(a.tx * 10)] = -1; }
      G.update(DT, inp); continue;
    }
    if (think > 0 || P.pc) { G.update(DT, inp); continue; }
    think = 0.18;
    stuckT += 0.18; if (stuckT > 3) { stuckT = 0; if (Math.hypot(P.x - lastPos[0], P.y - lastPos[1]) < 0.4 && !(hpF < 0.5)) { wander = null; wanderT = 0; P.goto = null; const an = rnd() * 6.28; inp.pounce = [P.x + Math.cos(an) * 3, P.y + Math.sin(an) * 3]; G.update(DT, inp); continue; } lastPos = [P.x, P.y]; }
    const R0 = G.pRange(), mr = G.mouthR(), vis = S.mons.filter(m => m.hp > 0 && G.monVis(m));
    const hostile = vis.filter(m => !G.isPrey(m) && G.canAttack(m));
    // 喘着、晕着、睡着的：扑上去咬（太大的只咬喘着、睡着的）
    let bite = null, bvv = 0;
    for (const m of vis) {
      if (G.isPrey(m)) continue;
      const d = Math.hypot(m.x - P.x, m.y - P.y), r = m.s - P.lv, soft = m.tired > 0.25 || m.sleep || m.stun > 0.3;
      if (d > R0 + G.mSize(m) * 0.3) continue;
      if (m.boss === 1 && !S.ready) continue;
      if (r >= 3 && !soft) continue;
      if (r >= 5 && !m.boss) continue;
      if (hpF < 0.35 && !m.boss) continue;
      if (r >= 1 && !soft && hpF < 0.5) continue;
      if (!soft && r >= 1 && m.boss) continue;
      const v = (soft ? 3 : 1) + (m.boss ? 2 : 0) - r * 0.2;
      if (v > bvv) { bvv = v; bite = m; }
    }
    if (bite && P.ch >= 1) { inp.pounce = [bite.x, bite.y]; G.update(DT, inp); continue; }
    // 一扑能吞几只：在 24 个方向上扫一遍
    let best = null, bv = 0;
    const reserve = hostile.some(m => Math.hypot(m.x - P.x, m.y - P.y) < 5) ? 2 : 1;
    if (P.ch >= reserve) {
      for (let i = 0; i < 24; i++) {
        const an = i / 24 * 6.283, ux = Math.cos(an), uy = Math.sin(an);
        let n = 0, L = 0, stop = false;
        for (let s = 0.3; s <= R0 && !stop; s += 0.3) { if (!G.pCanWalk(G.tileAt(P.x + ux * s, P.y + uy * s))) { stop = true; break; } L = s; }
        if (L < 0.6) continue;
        let endL = L;
        for (const m of vis) { const px = m.x - P.x, py = m.y - P.y, al = px * ux + py * uy, off = Math.abs(px * uy - py * ux); if (al > -0.3 && al < endL + 1 && off < mr + G.mSize(m) * 0.3 + 0.25 && !G.isPrey(m)) endL = Math.min(endL, al - (mr + G.mSize(m) * 0.3) - 0.25); }
        let far = 0;
        for (const q of S.fry) { if (!G.fryEd(q)) continue; const px = q.x - P.x, py = q.y - P.y, al = px * ux + py * uy, off = Math.abs(px * uy - py * ux); if (al > -0.2 && al < endL && off < mr + 0.15) { n += 1; far = Math.max(far, al); } }
        for (const m of vis) { if (!G.isPrey(m)) continue; const px = m.x - P.x, py = m.y - P.y, al = px * ux + py * uy, off = Math.abs(px * uy - py * ux); if (al > -0.2 && al < endL && off < mr + G.mSize(m) * 0.3) { n += 2.5; far = Math.max(far, al); } }
        if (!n || endL < 0.5) continue;
        const ex = P.x + ux * Math.min(endL, far + 0.4), ey = P.y + uy * Math.min(endL, far + 0.4);
        let v = n; for (const m of hostile) { const dd = Math.hypot(m.x - ex, m.y - ey); if (dd < G.atkRange(m) + 0.5) v -= (m.s - P.lv >= 3 ? 4 : 1.5); }
        if (v > bv) { bv = v; best = [ex, ey]; }
      }
    }
    if (best && bv >= (P.ch >= G.pcMax() ? 1 : 1.5)) { inp.pounce = best; G.update(DT, inp); continue; }
    // 打霸主：长满了，走到它跟前等它出手
    const boss = S.ready && !S.bossDone ? S.mons.find(m => m.boss === 1) : null;
    let goal = null;
    if (boss && hpF > 0.55) {
      const d = Math.hypot(boss.x - P.x, boss.y - P.y), ar = G.atkRange(boss);
      if (d > ar + 0.3) goal = [boss.x, boss.y];
      else if (d < ar - 0.6) goal = [P.x + (P.x - boss.x), P.y + (P.y - boss.y)];
    } else if (hpF < 0.4 && hostile.length) {
      let bx = 0, by = 0; for (const m of hostile) { const d = Math.hypot(P.x - m.x, P.y - m.y) || 0.1; if (d < 6) { bx += (P.x - m.x) / d; by += (P.y - m.y) / d; } }
      if (bx || by) goal = [P.x + bx * 3, P.y + by * 3];
    }
    if (!goal && hpF < 0.5 && P.hun > 40) { G.update(DT, inp); continue; }   // 歇一会儿回血
    if (!goal) {
      // 往最近的一群小东西走
      let bd = 1e9;
      for (const q of S.fry) { if (!G.fryEd(q)) continue; const d = Math.hypot(q.x - P.x, q.y - P.y); if (d < bd) { bd = d; goal = [q.x, q.y]; } }
      for (const m of S.mons) { if (!G.isPrey(m)) continue; const d = Math.hypot(m.x - P.x, m.y - P.y) * 0.8; if (d < bd) { bd = d; goal = [m.x, m.y]; } }
      if (bd > 14 || !goal) { wanderT -= 0.18; if (!wander || wanderT <= 0 || Math.hypot(wander[0] - P.x, wander[1] - P.y) < 1) { const n = S.n || S.W || 30; for (let k = 0; k < 20; k++) { const x = 1 + rnd() * (n - 2), y = 1 + rnd() * (n - 2); if (G.pCanWalk(G.tileAt(x, y))) { wander = [x, y]; break; } } wanderT = 8; } goal = wander; }
    }
    if (goal) {
      const dx = goal[0] - P.x, dy = goal[1] - P.y, d = Math.hypot(dx, dy) || 1;
      const L = Math.min(d, R0), ux = dx / d, uy = dy / d;
      const clear = vis.every(m => { if (G.isPrey(m)) return true; const px = m.x - P.x, py = m.y - P.y, al = px * ux + py * uy, off = Math.abs(px * uy - py * ux); return !(al > -0.3 && al < L + 0.8 && off < mr + G.mSize(m) * 0.3 + 0.3); });
      if (P.ch >= G.pcMax() && d > 2 && clear) inp.pounce = [P.x + ux * L, P.y + uy * L];
      else { P.goto = { x: goal[0], y: goal[1] }; }
    }
    G.update(DT, inp);
  }
  if (S.won) { push(); rec.won = true; }
  rec.total = S.time; rec.stats = S.stats;
  return rec;
}
const all = [];
for (let i = 0; i < N; i++) {
  const t0 = Date.now(), r = runOne(SEED0 + i); all.push(r);
  console.log(`种子${SEED0 + i}: ${r.won ? '通关' : '没通(卡在' + (r.fail || G.S.stage) + '蜕)'} 共${(r.total / 60).toFixed(1)}分 | ` + r.stages.map((s, j) => `${j + 1}蜕 ${(s.sec / 60).toFixed(1)}分(霸主${s.bt.toFixed(0)}s) 死${s.deaths} 扑${s.pounces} 咬${s.bites} 躲${s.dodged} 挨${s.hits} 最低血${Math.round(s.minHp * 100)}%${s.sw ? ' 被吞' + s.sw : ''}${s.starve > 1 ? ' 饿' + s.starve.toFixed(0) + 's' : ''}`).join(' · ') + `  (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
  if (V) console.log('  死因', JSON.stringify(r.kill), ' 最多一扑吞', r.stats.multi, ' 经验来源(小群/小兽/咬死/霸主)', r.stages.map(s => s.xs.join('/')).join(' · '));
}
const avg = k => (all.reduce((a, r) => a + k(r), 0) / all.length);
console.log(`平均 ${avg(r => r.total / 60).toFixed(1)} 分，通关 ${all.filter(r => r.won).length}/${all.length}，死 ${avg(r => r.stages.reduce((a, s) => a + s.deaths, 0)).toFixed(1)} 次`);
for (let j = 0; j < 5; j++) { const xs = all.map(r => r.stages[j]).filter(Boolean); if (xs.length) console.log(`  ${j + 1}蜕：${(xs.reduce((a, s) => a + s.sec, 0) / xs.length / 60).toFixed(1)} 分，死 ${(xs.reduce((a, s) => a + s.deaths, 0) / xs.length).toFixed(1)}，扑 ${(xs.reduce((a, s) => a + s.pounces, 0) / xs.length).toFixed(0)}，咬 ${(xs.reduce((a, s) => a + s.bites, 0) / xs.length).toFixed(0)}`); }
