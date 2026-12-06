/* ================= 回合制战斗（纯逻辑，可以不画直接算完） =================
   行动条：每只按速度攒行动值，攒到1000就出手。
   一个「回合」指这只自己的一次出手：buff、冷却、状态都在它自己回合开始时减一。 */
const LV_G = 1.065;
const lvMul = L => Math.pow(LV_G, L - 1);
const AW_MUL = 1.2;
const CRIT = { rate: .1, dmg: 1.5 };

function unitStats(spec) {
  const boss = spec.boss ? BOSS[spec.boss] : null, b = boss ? null : BK[spec.k];
  const ro = ROLE[boss ? boss.role : b.role], m = boss ? {} : b.m, R0 = boss ? 1.3 : RAR[b.r].mul;
  const g = R0 * lvMul(spec.lv || 1) * (spec.aw ? AW_MUL : 1) * (spec.mul || 1);
  let hp = ro.hp * (m.hp || 1) * g, atk = ro.atk * (m.atk || 1) * g, def = ro.def * (m.def || 1) * g;
  if (boss) { hp *= boss.hp; atk *= boss.atk; def *= boss.def; }
  if (spec.king) { hp *= 5; atk *= 1.35; def *= 1.2; }
  return { hp, atk, def, spd: boss ? boss.spd : b.spd };
}
function power(st) { return Math.round(st.hp * .25 + st.atk * 4 + st.def * 2.5 + st.spd * 2); }
function specName(s) { return s.boss ? BOSS[s.boss].n : (s.king ? BK[s.k].n + '王' : BK[s.k].n); }
function specMoves(s) { return s.boss ? BOSS[s.boss].mv : BK[s.k].mv; }

function makeBattle(teamA, teamB, opt = {}) {
  const B = { turn: 0, units: [], ev: [], over: false, win: null, rnd: rng(opt.seed || (Math.random() * 1e9) | 0), rev: [0, 0], limit: opt.limit || 120, manual: false, wait: null, cur: null };
  const R = B.rnd, E = o => B.ev.push(o);
  const add = (spec, side, slot) => {
    if (!spec) return;
    const st = unitStats(spec), boss = spec.boss ? BOSS[spec.boss] : null;
    B.units.push({ id: B.units.length, spec, k: spec.boss || spec.k, b: boss || BK[spec.k], boss: spec.boss || null, king: !!spec.king, side, slot, front: slot < 2,
      name: specName(spec), mv: specMoves(spec), maxhp: st.hp, hp: st.hp, atk0: st.atk, def0: st.def, spd0: st.spd, aw: !!spec.aw, sl: spec.sl || 1, ul: spec.ul || 1,
      av: R() * 300, rage: 0, cd: 0, shield: 0, buffs: [], burn: null, psn: null, brk: 0, frz: false, stn: false, taunt: 0, counter: 0, counterK: .6,
      alive: true, dealt: 0, taken: 0, healed: 0, turns: 0, extra: false, burrow: 0, feathers: spec.boss === 'jiufeng' ? 9 : 0, phase: 1 });
  };
  teamA.forEach((s, i) => add(s, 0, i)); teamB.forEach((s, i) => add(s, 1, i));
  const foes = u => B.units.filter(v => v.alive && v.side !== u.side);
  const allies = u => B.units.filter(v => v.alive && v.side === u.side);
  const targetable = u => foes(u).filter(v => !v.burrow);
  const pct = (u, k) => u.buffs.reduce((s, f) => s + (f[k] || 0), 0);
  const ATK = u => u.atk0 * Math.max(.4, 1 + pct(u, 'atk'));
  const DEF = u => u.def0 * Math.max(.3, 1 + pct(u, 'def') - (u.brk > 0 ? .4 : 0));
  const SPD = u => u.spd0 * Math.max(.4, 1 + pct(u, 'spd'));
  const lowHp = arr => arr.reduce((a, v) => !a || v.hp < a.hp ? v : a, null);
  const lowRatio = arr => arr.slice().sort((a, b) => a.hp / a.maxhp - b.hp / b.maxhp);
  const skMul = u => 1 + .1 * (u.sl - 1), ulMul = u => 1 + .1 * (u.ul - 1);
  B.SPD = SPD; B.ATK = ATK; B.DEF = DEF;

  // ---- 选目标：嘲讽优先；否则七成打前排 ----
  function pickFoe(u) {
    const f = targetable(u); if (!f.length) return null;
    const ta = f.filter(v => v.taunt > 0); if (ta.length) return ta.reduce((a, v) => v.taunt > a.taunt ? v : a);
    const fr = f.filter(v => v.front), bk = f.filter(v => !v.front);
    const arr = fr.length && (!bk.length || R() < .7) ? fr : bk.length ? bk : fr;
    return arr[Math.floor(R() * arr.length)];
  }
  const pickBack = u => { const f = targetable(u), bk = f.filter(v => !v.front); const a = bk.length ? bk : f; return a.length ? a[Math.floor(R() * a.length)] : null; };
  const pickLow = u => lowHp(targetable(u));
  const pickRand = u => { const f = targetable(u); return f.length ? f[Math.floor(R() * f.length)] : null; };

  // ---- 伤害、治疗、护盾 ----
  function die(v, by) {
    v.alive = false; v.hp = 0; v.shield = 0; v.burn = v.psn = null; v.frz = v.stn = false; E({ e: 'die', u: v.id });
    if (by && by.alive && by.k === 'gudiao' && by._killExtra) by.extra = true;
  }
  function hit(a, d, mult, o = {}) {
    if (!d || !d.alive) return 0;
    const A = ATK(a);
    let dmg = o.fixed != null ? o.fixed : 4 * A * mult * A / (A + DEF(d)) * (0.92 + R() * .16);
    let crit = false;
    if (o.fixed == null && (o.crit || R() < CRIT.rate)) { crit = true; dmg *= CRIT.dmg; }
    // 受伤减免
    let red = pct(d, 'taken');
    if (d.k === 'tiangou' && d.taunt > 0 && d._yuxiong) red -= .4;
    if (d.k === 'lili' && d.aw && d.taunt > 0) red -= .2;
    dmg *= Math.max(.2, 1 + red);
    if (d.boss === 'jiufeng' && d.feathers > 0 && o.k !== 'dot') { dmg *= .2; d.feathers--; E({ e: 'feather', u: d.id, n: d.feathers }); }
    if (B.turn > 60) dmg *= 1 + (B.turn - 60) * .05; // 打太久越打越狠
    dmg = Math.max(1, dmg);
    let left = dmg;
    if (d.shield > 0) { const s = Math.min(d.shield, left); d.shield -= s; left -= s; }
    d.hp -= left; a.dealt += dmg; d.taken += dmg;
    E({ e: 'hit', a: a.id, d: d.id, v: dmg, crit, k: o.k || 'n', ult: !!o.ult });
    if (d.hp <= 0) die(d, a);
    else {
      if (o.k !== 'dot') d.rage = Math.min(100, d.rage + 10);
      if (d.counter > 0 && !o.counter && o.k !== 'dot' && a.alive) hit(d, a, d.counterK, { counter: true, k: 'counter' });
      if (d.boss === 'gu' && d.phase === 1 && d.hp < d.maxhp * .5) { d.phase = 2; d.spd0 *= 1.7; d.cd = 0; E({ e: 'transform', u: d.id, n: '化为鵕鸟' }); }
      if (d.boss === 'gonggong') { const ph = d.hp < d.maxhp / 3 ? 3 : d.hp < d.maxhp * 2 / 3 ? 2 : 1; if (ph > d.phase) { d.phase = ph; d.buffs.push({ atk: .2, t: 99 }); E({ e: 'transform', u: d.id, n: ph === 2 ? '共工怒' : '天柱将折' }); } }
    }
    return dmg;
  }
  function heal(by, u, v) { if (!u.alive) return; const h = Math.min(u.maxhp - u.hp, v); u.hp += h; by.healed += h; if (h > .5) E({ e: 'heal', u: u.id, v: h }); }
  function shield(by, u, v) { if (!u.alive) return; u.shield = Math.min(u.maxhp * .6, u.shield + v); by.healed += v; E({ e: 'shield', u: u.id, v }); }
  const resist = d => d.boss || d.king ? .5 : 1;
  function burn(a, d, n = 1) { if (!d || !d.alive) return; const per = ATK(a) * .3; d.burn = { n: Math.min(3, (d.burn ? d.burn.n : 0) + n), t: 2, per: Math.max(per, d.burn ? d.burn.per : 0), src: a.id }; E({ e: 'st', u: d.id, s: 'burn' }); }
  function poison(a, d, n = 1) { if (!d || !d.alive) return; const per = ATK(a) * .2; d.psn = { n: Math.min(5, (d.psn ? d.psn.n : 0) + n), t: 3, per: Math.max(per, d.psn ? d.psn.per : 0), src: a.id }; E({ e: 'st', u: d.id, s: 'psn' }); }
  function brk(d) { if (!d || !d.alive) return; d.brk = 2; E({ e: 'st', u: d.id, s: 'brk' }); }
  function frz(d, ch) { if (!d || !d.alive || R() >= ch * resist(d)) return false; d.frz = true; E({ e: 'st', u: d.id, s: 'frz' }); return true; }
  function stn(d, ch) { if (!d || !d.alive || R() >= ch * resist(d)) return false; d.stn = true; E({ e: 'st', u: d.id, s: 'stn' }); return true; }
  function cleanse(u) { u.burn = u.psn = null; u.brk = 0; u.frz = u.stn = false; u.buffs = u.buffs.filter(f => !(f.atk < 0 || f.spd < 0)); E({ e: 'cleanse', u: u.id }); }
  function cleanseOne(u) { if (u.psn) u.psn = null; else if (u.burn) u.burn = null; else if (u.brk) u.brk = 0; else if (u.frz) u.frz = false; else if (u.stn) u.stn = false; }

  // ---- 开场 ----
  for (const u of B.units) {
    if (u.k === 'fenghuang' && u.aw) for (const v of allies(u)) { v.maxhp *= 1.1; v.hp *= 1.1; }
    if (u.boss === 'fei') for (const v of foes(u)) poison(u, v, 2);
  }

  // ---- 招式 ----
  // 返回这个招式在当前局面下「值不值得放」，给自动出招用
  function skillWorth(u) {
    const k = u.k, al = allies(u), f = targetable(u);
    if (!f.length && !['lushu', 'fenghuang', 'lili', 'tiangou', 'xuangui', 'manman', 'luwu', 'jingwei', 'dijiang'].includes(k)) return 0;
    if (k === 'lushu') return al.some(v => v.hp / v.maxhp < .8) ? 2 : 0;
    if (k === 'tiangou' || k === 'lili') return 1.5;
    if (k === 'jingwei') return al.some(v => v !== u && v.rage < 100) ? 2 : 0;
    return 1;
  }
  function ultWorth(u) {
    if (u.k === 'lushu') return allies(u).some(v => v.hp / v.maxhp < .7 || v.burn || v.psn) ? 2 : 0;
    if (u.k === 'tiangou') return allies(u).some(v => v.burn || v.psn || v.frz || v.stn || v.brk) || allies(u).some(v => v.hp / v.maxhp < .6) ? 2 : 0;
    if (u.k === 'fenghuang') return allies(u).some(v => v.hp / v.maxhp < .65) || B.units.some(v => !v.alive && v.side === u.side) ? 2 : 0;
    return 1;
  }
  // 自动出招：能收招先收招 → 绝招 → 技能 → 普攻
  function autoPick(u) {
    if (u.boss) return bossPick(u);
    const fin = u.mv[1].fin, ufin = u.mv[2].fin;
    const has = st => targetable(u).some(v => st === 'burn' ? v.burn : st === 'psn' ? v.psn : st === 'brk' ? v.brk > 0 : st === 'frz' ? v.frz : v.stn);
    if (u.rage >= 100 && ultWorth(u)) { if (!ufin || has(ufin) || (u._wait || 0) >= 1) { u._wait = 0; return 2; } u._wait = (u._wait || 0) + 1; }
    if (u.cd === 0 && skillWorth(u) && (!fin || has(fin) || R() < .55)) return 1;
    return 0;
  }
  function bossPick(u) {
    const k = u.boss;
    if (k === 'huahuai' && u.turns % 3 === 0) return 'burrow';
    if (k === 'paoxiao' && u.turns % 3 === 0) return 'swallow';
    if (k === 'gonggong' && u.turns % 3 === 0) return 'smash';
    if (k === 'gu' && u.phase === 2 && u.cd === 0) return 1;
    if (u.rage >= 100) return 2;
    if (u.cd === 0) return 1;
    return 0;
  }
  function defaultTarget(u, mi) {
    const m = u.mv[mi] || u.mv[0], t = m.t;
    if (t === 'back') return pickBack(u);
    if (t === 'low') return pickLow(u);
    if (t !== 'foe') return null;
    const fin = m.fin;
    if (fin) { const c = targetable(u).filter(v => fin === 'burn' ? v.burn : fin === 'psn' ? v.psn : fin === 'brk' ? v.brk > 0 : fin === 'frz' ? v.frz : v.stn); if (c.length) { const ta = c.filter(v => v.taunt > 0); return ta[0] || c[Math.floor(R() * c.length)]; } }
    return pickFoe(u);
  }
  B.defaultTarget = defaultTarget; B.targetable = targetable;
  function act(u, mi, tgt) {
    const k = u.k, A = ATK(u), al = allies(u);
    let d = tgt && tgt.alive && !tgt.burrow && tgt.side !== u.side ? tgt : null;
    if (typeof mi === 'string') return bossSpecial(u, mi);
    const m = u.mv[mi]; if (!d && (m.t === 'foe' || m.t === 'back' || m.t === 'low')) d = defaultTarget(u, mi);
    E({ e: 'act', a: u.id, m: mi, n: m.n, d: d ? d.id : -1 });
    if (mi === 1) u.cd = (m.cd || 3) - (u.sl >= 5 ? 1 : 0);
    const S = mi === 1 ? skMul(u) : mi === 2 ? ulMul(u) : 1, U = mi === 2;
    if (u.boss) { bossMove(u, mi, d, S); }
    else switch (k) {
      case 'xingxing':
        if (mi === 0) hit(u, d, 1);
        else if (mi === 1) { const c = d && d.brk > 0; for (let i = 0; i < (u.aw ? 3 : 2); i++) if (d && d.alive) hit(u, d, .75 * S, { crit: c, k: 'claw' }); }
        else { hit(u, d, 2.2 * S, { ult: 1, k: 'claw' }); u.buffs.push({ spd: .3, t: 2 }); }
        break;
      case 'lushu':
        if (mi === 0) { hit(u, d, .8); if (u.aw) { const t = lowRatio(al)[0]; if (t) heal(u, t, A * .5); } }
        else if (mi === 1) for (const v of al) heal(u, v, A * 1.0 * S);
        else for (const v of al) { heal(u, v, A * 1.8 * S); v.burn = v.psn = null; }
        break;
      case 'guanguan':
        if (mi === 0) hit(u, d, .9);
        else if (mi === 1) { for (const v of foes(u)) v.buffs.push({ atk: -.2 * S, t: 2 }); E({ e: 'debuff', side: 1 - u.side }); }
        else for (const v of targetable(u)) { hit(u, v, .6 * S, { ult: 1, k: 'wave' }); stn(v, u.aw ? .6 : .4); }
        break;
      case 'lili':
        if (mi === 0) { hit(u, d, .8); if (R() < .3) brk(d); }
        else if (mi === 1) { u.taunt = 2; shield(u, u, u.maxhp * .2 * S); }
        else for (const v of al) shield(u, v, u.maxhp * .12 * S);
        break;
      case 'jufu':
        if (mi === 0) hit(u, d, .95, { k: 'stone' });
        else if (mi === 1) { for (let i = 0; i < (u.aw ? 4 : 3); i++) { const t = pickRand(u); if (!t) break; hit(u, t, .6 * S * (t.stn ? 2 : 1), { k: 'stone' }); } }
        else for (const v of targetable(u)) { hit(u, v, 1.0 * S, { ult: 1, k: 'stone' }); stn(v, .3); }
        break;
      case 'manman':
        if (mi === 0) hit(u, d, .85);
        else if (mi === 1) for (const v of lowRatio(al).slice(0, u.aw ? 2 : 1)) { shield(u, v, A * 2 * S); v.buffs.push({ spd: .2, t: 2 }); }
        else for (const v of al) { v.buffs.push({ spd: .2, t: 2 }); v.rage = Math.min(100, v.rage + 20); }
        break;
      case 'tiangou':
        if (mi === 0) { hit(u, d, .9); if (R() < .3) brk(d); }
        else if (mi === 1) { u.taunt = 2; u._yuxiong = 1; if (u.aw) { u.counter = 2; u.counterK = .6; } }
        else for (const v of al) { cleanse(v); v.buffs.push({ taken: -.2 * S, t: 2 }); }
        break;
      case 'jiuwei':
        if (mi === 0) { hit(u, d, 1, { k: 'fox' }); if (d && (u.aw || R() < .5)) burn(u, d); }
        else if (mi === 1) for (const v of targetable(u)) { hit(u, v, .6 * S, { k: 'fox' }); burn(u, v); }
        else { if (d && d.burn) { const n = d.burn.n; d.burn = null; hit(u, d, 2.4 * 1.8 * S, { ult: 1, k: 'fox' }); for (const v of targetable(u)) burn(u, v, n); } else hit(u, d, 2.4 * S, { ult: 1, k: 'fox' }); }
        break;
      case 'xuangui':
        if (mi === 0) { hit(u, d, .8); frz(d, .2); }
        else if (mi === 1) { for (const v of al) shield(u, v, u.maxhp * (u.aw ? .15 : .1) * S); u.buffs.push({ def: .5, t: 2 }); }
        else for (const v of targetable(u)) { hit(u, v, .5 * S, { ult: 1, k: 'wave' }); frz(v, .4); }
        break;
      case 'gudiao':
        if (mi === 0) { hit(u, d, 1); poison(u, d, u.aw ? 2 : 1); }
        else if (mi === 1) { if (d && d.psn) { const p = d.psn; d.psn = null; hit(u, d, 1.4 * S); hit(u, d, 0, { fixed: p.n * p.per * p.t, k: 'dot' }); E({ e: 'combo', u: d.id, n: '毒发' }); } else hit(u, d, 1.4 * S); }
        else { u._killExtra = 1; hit(u, d, 2.6 * S, { ult: 1, k: 'dive' }); u._killExtra = 0; if (u.extra) E({ e: 'combo', u: u.id, n: '再动' }); }
        break;
      case 'bifang':
        if (mi === 0) { hit(u, d, .9, { k: 'fire' }); burn(u, d, u.aw ? 2 : 1); }
        else if (mi === 1) for (let i = 0; i < 3; i++) { const t = pickRand(u); if (!t) break; hit(u, t, .6 * S, { k: 'fire' }); burn(u, t, u.aw ? 2 : 1); }
        else for (const v of targetable(u)) { const n = v.burn ? v.burn.n : 0; if (n) { v.burn = null; } hit(u, v, 1.1 * S * (1 + .4 * n), { ult: 1, k: 'fire' }); }
        break;
      case 'zheng':
        if (mi === 0) { hit(u, d, 1); brk(d); }
        else if (mi === 1) { const ts = [d]; if (u.aw) { const o = targetable(u).filter(v => v !== d); if (o.length) ts.push(o[Math.floor(R() * o.length)]); } for (const t of ts) { if (!t) continue; const was = t.brk > 0; hit(u, t, 1.6 * S); if (was) { if (t.alive) { t.stn = true; E({ e: 'st', u: t.id, s: 'stn' }); } } else stn(t, .5); } }
        else { for (const v of targetable(u).filter(v => v.front).concat(targetable(u).every(v => !v.front) ? targetable(u) : [])) { hit(u, v, 2.0 * S, { ult: 1, k: 'horn' }); brk(v); } u.counter = 2; u.counterK = .6; }
        break;
      case 'jingwei':
        if (mi === 0) hit(u, d, .9, { k: 'stone' });
        else if (mi === 1) { const c = al.filter(v => v !== u && v.rage < 100).sort((a, b) => b.rage - a.rage)[0] || al.find(v => v !== u); if (c) { c.rage = Math.min(100, c.rage + 50 * S); c.buffs.push({ atk: .15, t: 2 }); if (u.aw && c.cd > 0) c.cd--; E({ e: 'rage', u: c.id }); } }
        else { for (const v of targetable(u)) hit(u, v, 1.0 * S, { ult: 1, k: 'stone' }); for (const v of al) if (v !== u) v.rage = Math.min(100, v.rage + 30); }
        break;
      case 'huashe':
        if (mi === 0) { hit(u, d, .9, { k: 'wave' }); frz(d, .2); }
        else if (mi === 1) for (const v of targetable(u)) { hit(u, v, .6 * S, { k: 'wave' }); frz(v, u.aw ? .5 : .3); }
        else { if (d && d.frz) { d.frz = false; E({ e: 'combo', u: d.id, n: '碎冰' }); hit(u, d, 2.2 * 2.5 * S, { ult: 1, k: 'ice' }); } else hit(u, d, 2.2 * S, { ult: 1, k: 'ice' }); }
        break;
      case 'fenghuang':
        if (mi === 0) hit(u, d, .9, { k: 'fire2' });
        else if (mi === 1) for (const v of al) { heal(u, v, A * 1.5 * S); v.buffs.push({ atk: .2, t: 2 }); }
        else { for (const v of al) heal(u, v, A * 3 * S); if (!B.rev[u.side]) { const dead = B.units.filter(v => !v.alive && v.side === u.side && !v.boss); if (dead.length) { const v = dead.sort((a, b) => b.dealt - a.dealt)[0]; v.alive = true; v.hp = v.maxhp * (u.aw ? .7 : .5); v.rage = 0; v.av = 0; B.rev[u.side] = 1; E({ e: 'revive', u: v.id }); } } }
        break;
      case 'dijiang':
        if (mi === 0) { hit(u, d, .8, { k: 'wave' }); stn(d, .15); }
        else if (mi === 1) for (const v of al) { v.buffs.push({ spd: .25 * S, t: 2 }); if (v !== u) v.rage = Math.min(100, v.rage + 15); }
        else { for (const v of targetable(u)) stn(v, 1); for (const v of al) { if (v !== u) v.rage = Math.min(100, v.rage + 30); if (u.aw) v.buffs.push({ atk: .2, t: 2 }); } E({ e: 'combo', u: u.id, n: '浑敦' }); }
        break;
      case 'qiongqi':
        if (mi === 0) { hit(u, d, 1, { k: 'bite' }); brk(d); }
        else if (mi === 1) { const was = d && d.brk > 0; hit(u, d, 1.6 * S * (was ? 2.2 : 1), { k: 'bite' }); if (u.aw && d && !d.alive) u.cd = 0; }
        else { const c = d && d.hp / d.maxhp < .35; hit(u, d, 3.2 * S, { ult: 1, k: 'bite', crit: c }); if (d && !d.alive) { const d2 = pickLow(u); if (d2) hit(u, d2, 2 * S, { ult: 1, k: 'bite' }); } }
        break;
      case 'luwu':
        if (mi === 0) hit(u, d, 1, { k: 'claw' });
        else if (mi === 1) { for (const v of al) { v.buffs.push({ taken: -.25 * S, t: 2 }); if (u.aw) cleanseOne(v); } u.taunt = 2; }
        else for (const v of al) { shield(u, v, u.maxhp * .15 * S); v.counter = 2; v.counterK = .5; }
        break;
    }
    if (mi === 2) { u.rage = u.ul >= 5 ? 30 : 0; } else u.rage = Math.min(100, u.rage + 25);
  }
  // ---- 首领的招 ----
  function bossMove(u, mi, d, S) {
    const k = u.boss;
    if (mi === 0) { hit(u, d, 1); if (k === 'gu' && u.phase === 2 && d) burn(u, d); }
    else if (mi === 1) {
      if (k === 'gu' && u.phase === 2) { for (const v of targetable(u)) { hit(u, v, .5, { k: 'fire' }); burn(u, v); } E({ e: 'combo', u: u.id, n: '大旱' }); }
      else if (k === 'fei') for (const v of targetable(u)) { hit(u, v, .5, { k: 'wave' }); poison(u, v, 1); }
      else for (const v of targetable(u)) hit(u, v, .7, { k: k === 'gonggong' ? 'ice' : 'wave' });
    } else {
      if (k === 'jiufeng') { for (let i = 0; i < 9; i++) { const t = pickRand(u); if (!t) break; hit(u, t, .4, { ult: 1 }); } }
      else if (k === 'fei') for (const v of targetable(u)) { hit(u, v, .9, { ult: 1, k: 'wave' }); poison(u, v, 2); }
      else for (const v of targetable(u)) hit(u, v, 1.2, { ult: 1 });
    }
  }
  function bossSpecial(u, s) {
    if (s === 'burrow') { u.burrow = 1; heal(u, u, u.maxhp * .12); E({ e: 'act', a: u.id, m: 3, n: '冬蛰', d: -1 }); E({ e: 'combo', u: u.id, n: '钻进洞里' }); }
    else if (s === 'swallow') { const d = pickLow(u); E({ e: 'act', a: u.id, m: 3, n: '吞', d: d ? d.id : -1 }); if (d) hit(u, d, 3.5, { ult: 1, k: 'bite' }); heal(u, u, u.maxhp * .15); }
    else if (s === 'smash') { E({ e: 'act', a: u.id, m: 3, n: '怒触不周山', d: -1 }); E({ e: 'quake' }); for (const v of targetable(u)) hit(u, v, [0, 1.3, 1.6, 2.0][u.phase], { ult: 1, k: 'quake' }); }
    u.rage = Math.min(100, u.rage + 25);
  }

  // ---- 回合推进 ----
  // 找下一个出手的：谁先攒满1000
  function nextActor() {
    let best = null, bt = Infinity;
    for (const u of B.units) { if (!u.alive) continue; if (u.extra) return { u, t: 0 }; const t = (1000 - u.av) / SPD(u); if (t < bt) { bt = t; best = u; } }
    return best ? { u: best, t: Math.max(0, bt) } : null;
  }
  // 预测接下来的出手顺序（给行动条用）
  B.order = function (n = 8) {
    const sim = B.units.filter(u => u.alive).map(u => ({ u, av: u.extra ? 1000 : u.av, s: SPD(u) })), out = [];
    for (let i = 0; i < n && sim.length; i++) { let b = null, bt = Infinity; for (const x of sim) { const t = (1000 - x.av) / x.s; if (t < bt) { bt = t; b = x; } } for (const x of sim) x.av += x.s * Math.max(0, bt); b.av -= 1000; out.push(b.u.id); }
    return out;
  };
  // 开始一个回合：结算持续伤害、减计时；被控就跳过。返回 'act' 要出手、'skip' 跳过、'dead'
  function beginTurn(u) {
    u.turns++; B.turn++;
    if (u.burrow) { u.burrow = 0; E({ e: 'combo', u: u.id, n: '钻出来了' }); }
    if (u.burn) { const b = u.burn; hit(B.units[b.src], u, 0, { fixed: b.per * b.n, k: 'dot', st: 'burn' }); if (u.alive && --b.t <= 0) u.burn = null; }
    if (u.alive && u.psn) { const p = u.psn; hit(B.units[p.src], u, 0, { fixed: p.per * p.n, k: 'dot', st: 'psn' }); if (u.alive && --p.t <= 0) u.psn = null; }
    if (!u.alive) return 'dead';
    for (const f of u.buffs) f.t--; u.buffs = u.buffs.filter(f => f.t > 0);
    if (u.brk > 0) u.brk--; if (u.taunt > 0) { u.taunt--; if (!u.taunt) u._yuxiong = 0; } if (u.counter > 0) u.counter--;
    if (u.cd > 0) u.cd--;
    if (u.boss === 'fei' && u.turns > 1) for (const v of foes(u)) poison(u, v, 1);
    if (u.boss === 'jiufeng' && u.turns % 3 === 0) { u.feathers = Math.min(9, u.feathers + 3); E({ e: 'feather', u: u.id, n: u.feathers, grow: 1 }); }
    if (u.frz || u.stn) { const s = u.frz ? '冰冻' : '眩晕'; u.frz = u.stn = false; E({ e: 'skip', u: u.id, n: s }); return 'skip'; }
    return 'act';
  }
  function checkEnd() {
    const a = B.units.some(u => u.alive && u.side === 0), b = B.units.some(u => u.alive && u.side === 1);
    if (!a || !b || B.turn >= B.limit) { B.over = true; B.win = a && !b; E({ e: 'end', win: B.win }); }
    return B.over;
  }
  // 推进到下一个需要处理的点：手动模式下轮到我方会停下来等 B.input()
  B.step = function () {
    if (B.over || B.wait) return;
    const n = nextActor(); if (!n) { checkEnd(); return; }
    const u = n.u;
    if (u.extra) { u.extra = false; } else { for (const v of B.units) if (v.alive) v.av += SPD(v) * n.t; u.av -= 1000; if (u.av < 0) u.av = 0; }
    B.cur = u.id; E({ e: 'turn', u: u.id });
    const r = beginTurn(u);
    if (r !== 'act') { checkEnd(); return; }
    if (B.manual && u.side === 0 && !u.boss) { B.wait = u; return; }
    act(u, autoPick(u), null); checkEnd();
  };
  // 手动出招
  B.input = function (mi, tid) {
    const u = B.wait; if (!u) return; B.wait = null;
    if (mi === 1 && u.cd > 0) mi = 0; if (mi === 2 && u.rage < 100) mi = 0;
    act(u, mi, tid != null ? B.units[tid] : null); checkEnd();
  };
  B.autoFor = u => autoPick(u);
  B.run = function () { B.manual = false; if (B.wait) { const u = B.wait; B.wait = null; act(u, autoPick(u), null); checkEnd(); } let g = 0; while (!B.over && g++ < 5000) B.step(); B.ev.length = 0; return B.win; };
  return B;
}
