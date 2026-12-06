// 九宫格战斗的模拟：node tools/sim3.js [场数]
const fs = require('fs'), vm = require('vm'), path = require('path');
const src = ['core.js', 'data.js', 'grid.js', 'kits.js', 'foes.js', 'more.js'].map(f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8')).join('\n');
const ctx = { console, Math }; vm.createContext(ctx);
vm.runInContext(src + '\nthis.API={makeGrid,KITS,ROSTER,DEMO_TEAM,DEMO_FOES,autoPlace,BK,rng,PRESETS};', ctx);
const { makeGrid, ROSTER, DEMO_TEAM, DEMO_FOES, autoPlace, BK, rng, PRESETS } = ctx.API, N = +process.argv[2] || 400;
function run(team, foe, n = N) { let w = 0, t = 0; const dmg = {}; for (let i = 0; i < n; i++) { const B = makeGrid(team, foe.team.map(s => ({ ...s, mul: foe.mul, hpx: (s.hpx || 1) * (foe.hpx || 1) })), { rnd: rng(i * 7 + 1) }).run(); w += B.win ? 1 : 0; t += B.turn; for (const u of B.units) if (u.side === 0) dmg[u.name] = (dmg[u.name] || 0) + u.dealt / n; } return [(w / n * 100).toFixed(0) + '%', (t / n).toFixed(0) + '手', Object.entries(dmg).map(([k, v]) => k + Math.round(v)).join(' ')]; }
for (const f of DEMO_FOES) {
  console.log('== 对', f.n, '==');
  console.log('默认阵', ...run(DEMO_TEAM, f));
  console.log('镜像（敌阵自己，不打折）', ...run(f.team, { team: f.team, mul: 1 }));
  // 把后排放到前面去（乱站）
  console.log('乱站（前后排对调）', ...run(DEMO_TEAM.map(s => ({ ...s, row: 1 - s.row })), f));
  for (const k of ROSTER) { if (DEMO_TEAM.some(s => s.k === k)) continue; for (const out of [1, 2]) { const ks = DEMO_TEAM.map(s => s.k); ks[out] = k; console.log(' 换上', BK[k].n, '替', BK[DEMO_TEAM[out].k].n, ...run(autoPlace(ks), f).slice(0, 2)); } }
}
// 三套流派各自打两个敌阵；加第二个参数时扫几档敌人强度和血量：node tools/sim3.js 200 tune
const NOCARRY = autoPlace(['xuangui', 'zheng', 'gudiao', 'jiuwei', 'fenghuang']);
const line = f => PRESETS.map(p => p.n + ' ' + run(p.team, f, N).slice(0, 2).join(' ')).join(' | ') + ' | 没有神品 ' + run(NOCARRY, f, N).slice(0, 2).join(' ');
if (!process.argv[3]) for (const f of DEMO_FOES) console.log('【流派】对', f.n, '：', line(f));
else for (const f of DEMO_FOES) for (const [m, h] of (process.argv[4] ? JSON.parse(process.argv[4]) : [[1, 2.2], [1.1, 2], [1.1, 2.4], [1.2, 2]])) console.log(f.n, '强度', m, '血', h, '：', line({ ...f, mul: m, hpx: h }));
