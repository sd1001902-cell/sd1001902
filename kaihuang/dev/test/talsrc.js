// 看一套天赋的伤害从哪来（调平衡用）：node test/talsrc.js 职业 系(0/1/2) [趟数=2]；LV=20 / LV=30 同 builds.js
// 把内核里的 dealDmg / doSkill / addProj 包一层，按「哪个技能、哪种持续伤害」记账，打印玩家自己的伤害构成。
const fs = require('fs'), path = require('path'), vm = require('vm');
const src = ['00_util', '10_data', '11_items', '12_mobs', '13_talents', '14_dg2', '14_zone2', '20_sim', '21_tal2', '25_char'].map(f => fs.readFileSync(path.join(__dirname, '../src', f + '.js'), 'utf8')).join('\n') + `
let CUR = '', ACC = {}, ME = 0;
const _dd = dealDmg, _ds = doSkill, _ap = addProj;
doSkill = function (G, u, id, tg) { const o = CUR; CUR = id; try { return _ds(G, u, id, tg) } finally { CUR = o } };
addProj = function (G, s, t, k, sp, o) { _ap(G, s, t, k, sp, Object.assign({ dsk: CUR }, o)) };
dealDmg = function (G, s, t, amt, o) { const r = _dd(G, s, t, amt, o); if (s && s.id === ME && t.team === 1) { const v = Math.abs(r) - (r < 0 ? 1 : 0); let k = CUR || (s.t2p && s.t2p.dsk ? s.t2p.dsk + '·飞' : ''); if (!k) { const st = new Error().stack.split('\\n').slice(2, 6).map(x => (x.match(/at (\\w+)/) || [])[1]).filter(Boolean); k = st[0] === 'unitUpdate' ? (o && o.melee ? '普攻' : '持续') : st[0] === 'petTick' ? '契兽' : st[0] === 'tickG' ? (o && o.raw && 'phys' in o ? '飞行物' : '地上') : st[0] } ACC[k] = (ACC[k] || 0) + v } return r };
module.exports = { K: { CLS, TREE, TAL, DUNGEON, lvK, testChar, charStats, talAdd, newDungeon, tickG, retryStage, nextStage }, acc: () => ACC, reset: id => { ACC = {}; ME = id } };`;
const ctx = { module: { exports: {} }, console, process, localStorage: { getItem: () => null, setItem: () => { } } }; vm.createContext(ctx); vm.runInContext(src, ctx);
const { K, acc, reset } = ctx.module.exports;
const cls = process.argv[2] || 'mage', ti = +(process.argv[3] || 0), N = +process.argv[4] || 2, LV = +process.env.LV || 20;
K.DUNGEON.xiong30 = Object.assign({}, K.DUNGEON.xiong, { lv: 30 }); const DG = process.env.DG || (LV >= 30 ? 'xiong30' : 'xiong');
const fill = (ch, t) => { for (const x of K.TREE[cls][t].t) for (let i = 0; i < x.max; i++) K.talAdd(ch, x.id) };
const tot = {}; let T = 0, all = 0;
for (let i = 0; i < N; i++) {
  const ch = K.testChar('seal', 'human', cls); ch.lv = LV; if (ti >= 0) { fill(ch, ti); const T = K.TREE[cls], r = T[ti].role || 'dps'; let j = (ti + 1) % 3; if ((cls === 'rogue' || cls === 'mage') && ti === 0) j = 2; else for (let k = 1; k < 3; k++) if ((T[(ti + k) % 3].role || 'dps') === r) { j = (ti + k) % 3; break } fill(ch, j) }
  const st0 = K.charStats(Object.assign({}, ch, { lv: 10 })), L = K.DUNGEON[DG].lv, k = K.lvK(L) / K.lvK(10), st = K.charStats(Object.assign({}, ch, { lv: L })); st.pow = st0.pow * k; st.hpMax = Math.round(st0.hpMax * k); st.armor = st0.armor; st.crit = st0.crit;
  const G = K.newDungeon(st, DG, 300 + i * 613, { auto: true }); reset(G.player.id);
  for (let n = 0; n < 30 * 60 * 20 && G.state !== 'done'; n++) { K.tickG(G); G.ev.length = 0; if (G.state === 'wipe') K.retryStage(G); if (G.cleared && G.state === 'play') K.nextStage(G) }
  for (const [a, v] of Object.entries(acc())) tot[a] = (tot[a] || 0) + v; T += G.t; all += G.player.dmg;
  if (i === 0) console.log('技能栏', ch.bar.map(id => K.CLS && id).join(' '));
}
console.log(K.CLS[cls].n, K.TREE[cls][ti] ? K.TREE[cls][ti].n : '不点', LV + ' 级', '每秒', Math.round(all / T));
for (const [a, v] of Object.entries(tot).sort((x, y) => y[1] - x[1])) console.log('  ', a.padEnd(12), Math.round(v / T), (v / all * 100).toFixed(1) + '%');
