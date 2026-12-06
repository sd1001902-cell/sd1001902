/* ================= 战斗（纯逻辑，可以不画直接算完） ================= */
// spec: {k, lv, star, mul, boss, elite}；side 0=我方 1=敌方；slot 0,1 前排，2,3,4 后排
function unitStats(spec, bonus) {
  const b = BK[spec.k], ro = ROLE[b.role], m = b.m, R0 = RAR[b.r].mul;
  const g = R0 * starMul(spec.star || 1) * lvMul(spec.lv || 1) * (spec.mul || 1);
  const bh = 1 + (bonus.hp || 0), ba = 1 + (bonus.atk || 0), bd = 1 + (bonus.def || 0);
  let hp = ro.hp * (m.hp || 1) * g * bh, atk = ro.atk * (m.atk || 1) * g * ba, def = ro.def * (m.def || 1) * g * bd;
  if (spec.boss) { hp *= NUM.bossHp; atk *= NUM.bossAtk; def *= NUM.bossDef; }
  return { hp, atk, def, spd: ro.spd * (m.spd || 1) };
}
// 战力：给玩家看的一个数
function power(st) { return Math.round(st.hp * .25 + st.atk * 4 + st.def * 2.5); }

function makeBattle(teamA, teamB, opt = {}) {
  const B = { t: 0, units: [], ev: [], over: false, win: null, rnd: rng(opt.seed || (Math.random() * 1e9) | 0), rev: [0, 0], limit: opt.limit || 75 };
  const add = (spec, side, slot, bonus) => {
    if (!spec) return;
    const st = unitStats(spec, bonus || {});
    B.units.push({ id: B.units.length, spec, b: BK[spec.k], side, slot, front: slot < 2, maxhp: st.hp, hp: st.hp, atk0: st.atk, def0: st.def, spd0: st.spd,
      rage: 0, shield: 0, cd: 0, buffs: [], stun: 0, taunt: 0, burns: [], alive: true, boss: !!spec.boss, elite: !!spec.elite, dealt: 0, taken: 0, healed: 0 });
  };
  teamA.forEach((s, i) => add(s, 0, i, opt.bonusA && opt.bonusA[i]));
  teamB.forEach((s, i) => add(s, 1, i, opt.bonusB && opt.bonusB[i]));
  const R = B.rnd, E = (o) => B.ev.push(o);
  const foes = u => B.units.filter(v => v.alive && v.side !== u.side);
  const allies = u => B.units.filter(v => v.alive && v.side === u.side);
  const pct = (u, k) => u.buffs.reduce((s, f) => s + (f[k] || 0), 0);
  const ATK = u => u.atk0 * Math.max(.4, 1 + pct(u, 'atk')), DEF = u => u.def0 * Math.max(.4, 1 + pct(u, 'def')), SPD = u => u.spd0 * Math.max(.4, 1 + pct(u, 'spd'));
  const lowHp = arr => arr.reduce((a, v) => !a || v.hp < a.hp ? v : a, null);
  const lowRatio = arr => arr.slice().sort((a, b) => a.hp / a.maxhp - b.hp / b.maxhp);
  function pickFront(u) {
    const f = foes(u); if (!f.length) return null;
    const ta = f.filter(v => v.taunt > 0); if (ta.length) return ta.reduce((a, v) => v.taunt > a.taunt ? v : a);
    const fr = f.filter(v => v.front); const arr = fr.length ? fr : f;
    return arr[Math.floor(R() * arr.length)];
  }
  function pickBack(u) {
    const f = foes(u); if (!f.length) return null;
    const bk = f.filter(v => !v.front); const arr = bk.length ? bk : f;
    return arr[Math.floor(R() * arr.length)];
  }
  function die(v, by) {
    v.alive = false; v.hp = 0; v.shield = 0; v.burns = []; E({ e: 'die', u: v.id });
    if (by && by.alive && by.b.k === 'gudiao') { by.rage = Math.min(100, by.rage + 50); }
  }
  function hit(a, d, mult, o = {}) {
    if (!d || !d.alive) return 0;
    const A = ATK(a);
    let dmg = 1.8 * A * mult * A / (A + DEF(d)) * (0.92 + R() * .16);
    if (d.b.k === 'lili') dmg *= .85;
    if (o.ult && d.b.k === 'tiangou') dmg *= .6;
    if (a.b.k === 'qiongqi' && d.hp / d.maxhp < .35) dmg *= 1.6;
    if (o.fixed) dmg = o.fixed;
    if (B.t > 40) dmg *= 1 + (B.t - 40) * .1; // 打太久就越打越狠，免得僵住
    dmg = Math.max(1, dmg);
    let left = dmg;
    if (d.shield > 0) { const s = Math.min(d.shield, left); d.shield -= s; left -= s; }
    d.hp -= left; a.dealt += dmg; d.taken += dmg;
    E({ e: 'hit', a: a.id, d: d.id, v: dmg, k: o.k || 'n', ult: !!o.ult });
    if (d.hp <= 0) die(d, a);
    else {
      d.rage = Math.min(100, d.rage + 8);
      if (d.b.k === 'zheng' && !o.counter && o.k !== 'burn' && R() < .35) { hit(d, a, .7, { counter: true, k: 'c' }); }
    }
    return dmg;
  }
  function heal(by, u, v) { if (!u.alive) return; const h = Math.min(u.maxhp - u.hp, v); u.hp += h; by.healed += h; if (h > 0.5) E({ e: 'heal', u: u.id, v: h }); }
  function shield(by, u, v) { if (!u.alive) return; u.shield += v; by.healed += v; E({ e: 'shield', u: u.id, v }); }
  function burn(a, d, dps, dur) { if (!d.alive) return; d.burns.push({ dps, t: dur, nx: 1, src: a.id }); E({ e: 'burn', u: d.id }); }
  function stun(d, dur) { if (!d.alive) return; d.stun = Math.max(d.stun, d.boss ? dur * .5 : dur); E({ e: 'stun', u: d.id }); }

  // ---- 开场被动 ----
  for (const u of B.units) {
    const k = u.b.k;
    if (k === 'guanguan') for (const v of foes(u)) v.buffs.push({ atk: -.08, t: 1e9 });
    if (k === 'fenghuang') for (const v of allies(u)) { v.maxhp *= 1.15; v.hp *= 1.15; v.buffs.push({ atk: .1, t: 1e9 }); }
    if (k === 'dijiang') for (const v of allies(u)) v.buffs.push({ spd: .15, t: 1e9 });
  }
  for (const u of B.units) {
    if (u.b.k === 'manman') { const t = lowRatio(allies(u)).sort((a, b) => a.maxhp - b.maxhp)[0]; if (t) shield(u, t, ATK(u) * 1.5); }
    u.cd = (1.6 / SPD(u)) * (.25 + R() * .55);
  }

  function normal(u) {
    const k = u.b.k;
    const d = k === 'jufu' ? pickBack(u) : pickFront(u); if (!d) return;
    E({ e: 'atk', a: u.id, d: d.id });
    hit(u, d, 1, { k: k === 'jufu' ? 'stone' : k === 'bifang' ? 'fire' : k === 'jiuwei' ? 'fox' : k === 'guanguan' || k === 'lushu' || k === 'manman' ? 'wave' : 'n' });
    if (k === 'jiuwei' && d.alive && R() < .25) hit(u, d, .6, { k: 'fox' });
    if (k === 'bifang' && d.alive) burn(u, d, ATK(u) * .12, 3);
    if (k === 'lushu') { const t = lowRatio(allies(u))[0]; if (t) heal(u, t, ATK(u) * .4); }
    u.rage = Math.min(100, u.rage + 20);
  }
  function ult(u) {
    const k = u.b.k, A = ATK(u);
    E({ e: 'ult', a: u.id, n: u.b.ult[0] });
    if (k === 'xingxing') { const d = pickFront(u); for (let i = 0; i < 3; i++) if (d && d.alive) hit(u, d, .8, { ult: 1, k: 'claw' }); }
    else if (k === 'lushu') { for (const v of allies(u)) heal(u, v, A * 1.1); }
    else if (k === 'guanguan') { for (const v of foes(u)) { v.buffs.push({ atk: -.25, t: 6 }); if (v.front) hit(u, v, .6, { ult: 1, k: 'wave' }); } }
    else if (k === 'lili') { shield(u, u, u.maxhp * .25); u.taunt = 3; }
    else if (k === 'jiuwei') { for (const v of foes(u)) hit(u, v, 1.2, { ult: 1, k: 'fox' }); }
    else if (k === 'xuangui') { for (const v of allies(u)) shield(u, v, u.maxhp * .12); const d = pickFront(u); if (d) stun(d, 1.5); }
    else if (k === 'fenghuang') { for (const v of allies(u)) heal(u, v, A * 3); if (!B.rev[u.side]) { const dead = B.units.filter(v => !v.alive && v.side === u.side); if (dead.length) { const v = dead[0]; v.alive = true; v.hp = v.maxhp * .6; v.rage = 0; v.stun = 0; v.cd = 1; B.rev[u.side] = 1; E({ e: 'revive', u: v.id }); } } }
    else if (k === 'gudiao') { const d = lowHp(foes(u)); if (d) hit(u, d, 3, { ult: 1, k: 'dive' }); }
    else if (k === 'jufu') { for (let i = 0; i < 3; i++) { const f = foes(u); if (!f.length) break; hit(u, f[Math.floor(R() * f.length)], 1, { ult: 1, k: 'stone' }); } }
    else if (k === 'manman') { for (const v of lowRatio(allies(u)).slice(0, 2)) shield(u, v, A * 2.5); }
    else if (k === 'tiangou') { u.taunt = 4; u.buffs.push({ def: .5, t: 4 }); }
    else if (k === 'bifang') { for (const v of foes(u)) { hit(u, v, .9, { ult: 1, k: 'fire' }); if (v.alive) burn(u, v, A * .2, 4); } }
    else if (k === 'zheng') { const d = pickFront(u); if (d) { hit(u, d, 2.4, { ult: 1, k: 'horn' }); stun(d, 2); } }
    else if (k === 'dijiang') { for (const v of foes(u)) stun(v, 3); for (const v of allies(u)) { v.buffs.push({ atk: .2, t: 6 }); if (v !== u) v.rage = Math.min(100, v.rage + 40); } }
    else if (k === 'qiongqi') { const d = lowHp(foes(u)); if (d) { hit(u, d, 3.2, { ult: 1, k: 'bite' }); if (!d.alive) { const d2 = lowHp(foes(u)); if (d2) hit(u, d2, 2, { ult: 1, k: 'bite' }); } } }
    u.rage = 0;
  }
  B.step = function (dt) {
    if (B.over) return;
    B.t += dt;
    for (const u of B.units) {
      if (!u.alive) continue;
      // 状态计时
      if (u.taunt > 0) u.taunt -= dt;
      for (const f of u.buffs) f.t -= dt; u.buffs = u.buffs.filter(f => f.t > 0);
      for (const bu of u.burns) {
        bu.t -= dt; bu.nx -= dt;
        if (bu.nx <= 0 && u.alive) { bu.nx += 1; const src = B.units[bu.src]; hit(src, u, 0, { fixed: bu.dps, k: 'burn' }); }
      }
      u.burns = u.burns.filter(bu => bu.t > 0);
      if (!u.alive) continue;
      if (u.stun > 0) { u.stun -= dt; continue; }
      u.cd -= dt;
      if (u.cd <= 0) {
        if (u.rage >= 100) ult(u); else normal(u);
        u.cd += 1.6 / SPD(u);
      }
    }
    const a = B.units.some(u => u.alive && u.side === 0), b = B.units.some(u => u.alive && u.side === 1);
    if (!a || !b || B.t >= B.limit) { B.over = true; B.win = a && !b; E({ e: 'end', win: B.win }); }
  };
  B.run = function () { while (!B.over) B.step(.05); B.ev.length = 0; return B.win; };
  return B;
}
