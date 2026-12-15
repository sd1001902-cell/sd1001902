// 输出系打木桩、打副本首领（玩家交给电脑打）：每秒伤害、资源顶满 / 见底的时间占比、技能栏上真正打伤害的按钮有几个。
// node test/dps.js [dummy|boss] [每套趟数=2] [职业]；LVS=10,20,30,40 选等级（默认四个都跑）
//   点法跟 builds.js 一样：主修从上往下点到底，剩下的点副系（输出挑另一个输出系；奇袭挑影遁、炎挑雷）。
//   dummy：一个不还手、血很厚的木桩（单独一关，队友照常在场），打 120 秒，只算玩家打木桩的伤害。
//   boss ：进副本一路打下去（10 级星陨遗迹、20 级凶水泽、30 级凶水泽按 30 级放大、40 级北极天柜），只算首领那几关里玩家打出的伤害 ÷ 首领关的时长。
//   资源：怒气、能量、专注按 0–100 算，顶满 = ≥95，见底 = <15；法力顶满 = ≥95%，见底 = <10%。只算在打的时候（有怪在战斗里）。
const K = require('./load.js'), mode = process.argv[2] || 'dummy', N = +process.argv[3] || 2, only = process.argv[4];
const LVS = (process.env.LVS || '10,20,30,40').split(',').map(Number);
K.DUNGEON.xiong30 = Object.assign({}, K.DUNGEON.xiong, { lv: 30 });
K.MOB.t2_dummy = Object.assign({}, K.MOB.badger, { n: '木桩', hp: 4e6, dmg: 0, abil: [], enrage: 0, boss: 1 });
const BOSS_DG = { 10: 'ruins', 20: 'xiong', 30: 'xiong30', 40: 'tiangui' };
const DMG = new Set('w_slash w_quake w_cleave w_army w_rend w_brand w_bloodblade pl_strike pl_ground pl_judge pl_ray h_aim h_quick h_pierce h_rain h_bite h_bomb h_locust r_cut r_poison r_exec r_stab r_cloud r_phantom p_smite p_drain p_soulburn m_bolt m_ice m_ring m_meteor m_pyro m_freeze m_chain m_phoenix m_abyss'.split(' '));
const SUB = { rogue: { 0: 2 }, mage: { 0: 2 } };
function sub(cls, ti) { if (SUB[cls] && SUB[cls][ti] !== undefined) return SUB[cls][ti]; const T = K.TREE[cls], r = T[ti].role || 'dps'; for (let k = 1; k < 3; k++) { const j = (ti + k) % 3; if ((T[j].role || 'dps') === r) return j } return (ti + 1) % 3 }
const fill = (ch, ti) => { for (const t of K.TREE[ch.cls][ti].t) for (let i = 0; i < t.max; i++) K.talAdd(ch, t.id) };
function mkChar(cls, ti, lv) { const ch = K.testChar('seal', 'human', cls); ch.lv = lv; fill(ch, ti); fill(ch, sub(cls, ti)); if (K.lvLearn) K.lvLearn(ch); return ch }
function stats(ch, dgId) { return K.dgStats(Object.assign({}, ch, { lv: 10 }), dgId) }      // 10 级一身绿装按副本等级放大（跟 builds.js 一样），技能按真实等级学
function resK(u) { const C = K.CLS[u.cls].res, mx = u.resMax || 100, f = u.res / mx; return C.max > 100 ? [f >= .95, f < .1] : [u.res >= 95, u.res < 15] }
function runDummy(ch, lv, seed) {
  K.DUNGEON.t2dummy = { n: '木桩', lv, stages: [{ mobs: [['t2_dummy', 0, -60]], boss: 't2_dummy' }] };
  const st = stats(ch, 't2dummy'); st.sk = K.charStats(ch).sk; const G = K.newDungeon(st, 't2dummy', seed, { auto: true }), P = G.player, D = G.units.find(u => u.mob === 't2_dummy');
  let t = 0, full = 0, empty = 0, dmg0 = 0; const hp0 = () => D.hpMax - D.hp;
  for (let n = 0; n < 30 * 140; n++) { const before = P.dmg; K.tickG(G); G.ev.length = 0; if (G.t > 20) { t += K.TICK; const r = resK(P); if (r[0]) full++; if (r[1]) empty++ } else dmg0 = P.dmg }
  return { dps: (P.dmg - dmg0) / t, full: full * K.TICK / t, empty: empty * K.TICK / t };
}
function runBoss(ch, lv, seed) {
  const dg = BOSS_DG[lv], st = stats(ch, dg); st.sk = K.charStats(ch).sk; const G = K.newDungeon(st, dg, seed, { auto: true }), P = G.player;
  let t = 0, d = 0, full = 0, empty = 0;
  for (let n = 0; n < 30 * 60 * 25 && G.state !== 'done'; n++) {
    const b = G.stage && G.stage.boss && G.units.some(u => u.kind === 'boss' && u.alive && u.combat), d0 = P.dmg; K.tickG(G); G.ev.length = 0;
    if (b) { t += K.TICK; d += P.dmg - d0; const r = resK(P); if (r[0]) full++; if (r[1]) empty++ }
    if (G.state === 'wipe') K.retryStage(G); if (G.cleared && G.state === 'play') K.nextStage(G);
  }
  return { dps: d / Math.max(1, t), full: full * K.TICK / Math.max(1, t), empty: empty * K.TICK / Math.max(1, t), win: G.state === 'done' };
}
const out = {};
for (const lv of LVS) {
  const rows = [];
  for (const cls of K.CLS_LIST) { if (only && cls !== only) continue;
    for (let ti = 0; ti < 3; ti++) {
      if ((K.TREE[cls][ti].role || 'dps') !== 'dps') continue;
      let s = { dps: 0, full: 0, empty: 0 }, ch = null;
      for (let i = 0; i < N; i++) { ch = mkChar(cls, ti, lv); const r = (mode === 'boss' ? runBoss : runDummy)(ch, lv, 500 + i * 977); for (const k in s) s[k] += r[k] / N }
      const bar = K.charStats(ch).sk.slice(0, 6), nd = bar.filter(id => DMG.has(id)).length;
      rows.push({ n: K.CLS[cls].n + K.TREE[cls][ti].n, cls, dps: s.dps, full: s.full, empty: s.empty, nd, bar: bar.map(id => id ? K.SK[id].n : '·').join(' ') });
    }
  }
  const others = rows.filter(r => r.cls === 'mage' || r.cls === 'hunter' || r.cls === 'rogue'), avg = others.reduce((a, r) => a + r.dps, 0) / Math.max(1, others.length);
  console.log('== ' + lv + ' 级 ' + (mode === 'boss' ? '打首领（' + BOSS_DG[lv] + '）' : '打木桩') + '，每套 ' + N + ' 趟；法师、猎人、刺客九系平均 ' + Math.round(avg));
  for (const r of rows) console.log('  ' + r.n.padEnd(6, '　') + ' 每秒 ' + String(Math.round(r.dps)).padStart(5) + '（' + (avg ? (r.dps / avg * 100 - 100 >= 0 ? '+' : '') + Math.round(r.dps / avg * 100 - 100) + '%' : '') + '）  顶满 ' + String(Math.round(r.full * 100)).padStart(3) + '%  见底 ' + String(Math.round(r.empty * 100)).padStart(3) + '%  打伤害的按钮 ' + r.nd + '  ｜ ' + r.bar);
  out[lv] = rows;
}
