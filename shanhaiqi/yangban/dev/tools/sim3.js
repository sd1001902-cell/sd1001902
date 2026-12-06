// 九宫格战斗的模拟：node tools/sim3.js [场数]
const fs = require('fs'), vm = require('vm'), path = require('path');
const src = ['core.js', 'data.js', 'grid.js', 'kits.js'].map(f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8')).join('\n');
const ctx = { console, Math }; vm.createContext(ctx);
vm.runInContext(src + '\nthis.API={makeGrid,KITS,ROSTER,DEMO_TEAM,DEMO_FOES,autoPlace,BK,rng};', ctx);
const { makeGrid, ROSTER, DEMO_TEAM, DEMO_FOES, autoPlace, BK, rng } = ctx.API, N = +process.argv[2] || 400;
function run(team, foe, n = N) { let w = 0, t = 0; const dmg = {}; for (let i = 0; i < n; i++) { const B = makeGrid(team, foe.team.map(s => ({ ...s, mul: foe.mul })), { rnd: rng(i * 7 + 1) }).run(); w += B.win ? 1 : 0; t += B.turn; for (const u of B.units) if (u.side === 0) dmg[u.name] = (dmg[u.name] || 0) + u.dealt / n; } return [(w / n * 100).toFixed(0) + '%', (t / n).toFixed(0) + '手', Object.entries(dmg).map(([k, v]) => k + Math.round(v)).join(' ')]; }
for (const f of DEMO_FOES) {
  console.log('== 对', f.n, '==');
  console.log('默认阵', ...run(DEMO_TEAM, f));
  console.log('镜像（敌阵自己，不打折）', ...run(f.team, { team: f.team, mul: 1 }));
  // 把后排放到前面去（乱站）
  console.log('乱站（前后排对调）', ...run(DEMO_TEAM.map(s => ({ ...s, row: 1 - s.row })), f));
  for (const k of ROSTER) { if (DEMO_TEAM.some(s => s.k === k)) continue; for (const out of [1, 2]) { const ks = DEMO_TEAM.map(s => s.k); ks[out] = k; console.log(' 换上', BK[k].n, '替', BK[DEMO_TEAM[out].k].n, ...run(autoPlace(ks), f).slice(0, 2)); } }
}
if (process.argv[3]) for (const f of DEMO_FOES) for (const m of [.72, .76, .8]) { const ff = { ...f, mul: m }; console.log(f.n, m, '默认', ...run(DEMO_TEAM, ff, 300).slice(0, 2), '乱站', ...run(DEMO_TEAM.map(s => ({ ...s, row: 1 - s.row })), ff, 300).slice(0, 2), '全挤一列', ...run(DEMO_TEAM.map((s, i) => ({ ...s, row: i % 2, col: i < 2 ? 0 : i < 4 ? 1 : 2 })), ff, 300).slice(0, 2)); }
