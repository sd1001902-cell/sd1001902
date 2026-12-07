// 不周山三百层往上（301～500）该多强：node tools/tower19.js [场数]
// 第三百层照现在的（TOWER_MUL 最后一个点，连着走，不跳）；第五百层照「七套流派把三只通用的神品都带上、养满（全五阶、技能五级、御魂六星强满），六成胜率，第三强」——和主线炼狱第十五章同一个顶。
// 量法照 cal10.js 的不周山：取第四百八十几、九十几层的几层普通、精英层，量出来的取最小的再打九二折；首领层的 0.65 写在 towerStage 里。中间按层数照比例（几何）挪
const fs = require('fs'), vm = require('vm'), path = require('path');
const src = ['core.js', 'data.js', 'grid.js', 'kits.js', 'foes.js', 'more.js', 'game.js', 'modes.js'].map(f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8')).join('\n');
const ctx = { console, Math, localStorage: { getItem() { return null; }, setItem() { } } }; vm.createContext(ctx);
vm.runInContext(src + '\nthis.API={PRESETS,presetTeam,stdGear,makeGrid,rng,towerStage,TOWER_MUL,BK};', ctx);
const A = ctx.API, N = +process.argv[2] || 12;
function wr(team, st, mul) { let w = 0; const foe = st.team.map(s => ({ ...s, lv: st.lv, mul, hpx: (s.hpx || 1) * (st.hpx || 1) })); for (let i = 0; i < N; i++) w += A.makeGrid(team, foe, { rnd: A.rng(i * 13 + 5) }).run().win ? 1 : 0; return w / N; }
function needMul(team, st, goal) { let lo = .3, hi = 300; for (let q = 0; q < 12; q++) { const m = Math.sqrt(lo * hi); if (wr(team, st, m) >= goal) lo = m; else hi = m; } return lo; }
const inv = t => ({ ...t, lv: 100, adv: 5, sl: [5, 5, 5], gear: A.stdGear(t.k, 6, 15) }), tops = A.PRESETS.map(p => A.presetTeam(p, () => true)[0].map(inv));
const top = st => tops.map(t => needMul(t, st, .6)).sort((a, b) => b - a)[2];
const FS = [484, 487, 494, 497], v = FS.map(f => { const st = A.towerStage(f); const x = top(st) / (st.boss ? .65 : 1); console.log('层', f + 1, st.elite ? '精英' : '', '顶上的号六成胜率能扛', x.toFixed(2)); return x; });
const M300 = A.TOWER_MUL[10], M500 = Math.min(...v) * .92;
console.log('第三百层', M300, '第五百层', M500.toFixed(2));
const pts = []; for (let f = 330; f <= 510; f += 30) pts.push(+(M300 * Math.pow(M500 / M300, Math.min(1, (f - 300) / 200))).toFixed(2));
console.log('TOWER_MUL 接上的点（330、360…510 层）', JSON.stringify(pts));
