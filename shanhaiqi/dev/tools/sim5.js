// 七套阵容体系在几个首领关上的胜率（同等级、同进阶）。node tools/sim5.js [场数] [进阶] [比妖物低几级]
const fs = require('fs'), vm = require('vm'), path = require('path');
const src = ['core.js', 'data.js', 'grid.js', 'kits.js', 'foes.js', 'more.js', 'game.js'].map(f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8')).join('\n');
const ctx = { console, Math }; vm.createContext(ctx); vm.runInContext(src + '\nthis.API={makeGrid,rng,mainStage,PRESETS,BK};', ctx);
const { makeGrid, rng, mainStage, PRESETS, BK } = ctx.API, N = +process.argv[2] || 40, ADV = +(process.argv[3] ?? 3), DL = +(process.argv[4] ?? 4), ST = [39, 59, 79, 99, 119, 139, 149];
console.log('阵容'.padEnd(6), ST.map(i => mainStage(i).code.padStart(7)).join(' '), '  均');
for (const p of PRESETS) { const row = ST.map(i => { const st = mainStage(i); let w = 0; const team = p.team.map(t => ({ ...t, lv: st.lv - DL, adv: ADV, sl: [ADV, ADV, ADV] })); for (let q = 0; q < N; q++) w += makeGrid(team, st.team.map(s => ({ ...s, lv: st.lv, mul: st.mul, hpx: (s.hpx || 1) * (st.hpx || 1) })), { rnd: rng(q * 13 + 5) }).run().win ? 1 : 0; return w / N; });
  console.log(p.n.padEnd(6), row.map(v => (Math.round(v * 100) + '%').padStart(8)).join(' '), ' ', Math.round(row.reduce((a, b) => a + b, 0) / row.length * 100) + '%', ' 神', p.team.filter(t => BK[t.k].r === 3).length); }
