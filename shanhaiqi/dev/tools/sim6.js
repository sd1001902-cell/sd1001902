// 不周山、归墟：各种队伍要几级才打得过（过了一百级打不过的记「—」）。node tools/sim6.js [场数]
const fs = require('fs'), vm = require('vm'), path = require('path');
const src = ['core.js', 'data.js', 'grid.js', 'kits.js', 'foes.js', 'more.js', 'game.js'].map(f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8')).join('\n');
const ctx = { console, Math, Date, localStorage: { getItem() { return null; }, setItem() {} } }; vm.createContext(ctx); vm.runInContext(src + '\nthis.API={makeGrid,autoPlace,rng,towerStage,abyssStage};', ctx);
const { makeGrid, autoPlace, rng, towerStage, abyssStage } = ctx.API, N = +process.argv[2] || 24;
const TEAMS = { '灵队三阶': [['xuangui', 'zheng', 'bifang', 'jiuwei', 'qinggeng', 'mengji'], 3], '仙灵五阶': [['kaiming', 'rushou', 'yinglong', 'jiuwei', 'luanniao', 'yingzhao'], 5], '一神五阶': [['kaiming', 'qiongqi', 'yinglong', 'jiuwei', 'luanniao', 'yingzhao'], 5], '全神五阶': [['luwu', 'qiongqi', 'kui', 'zhulong', 'fenghuang', 'dijiang'], 5] };
function wr(ks, adv, lv, st) { let w = 0; const team = autoPlace(ks).map(t => ({ ...t, lv, adv, sl: [adv, adv, adv] })); for (let i = 0; i < N; i++) w += makeGrid(team, st.team.map(s => ({ ...s, lv: st.lv, mul: st.mul, hpx: (s.hpx || 1) * (st.hpx || 1) })), { rnd: rng(i * 13 + 5) }).run().win ? 1 : 0; return w / N; }
function need(ks, adv, st) { if (wr(ks, adv, 100, st) < .6) return '—'; let lo = 1, hi = 100; while (lo < hi) { const m = (lo + hi) >> 1; if (wr(ks, adv, m, st) >= .6) hi = m; else lo = m + 1; } return lo; }
console.log('关'.padEnd(14), '妖物级', Object.keys(TEAMS).join(' '));
for (const st of [99, 189, 249, 299].map(towerStage).concat([49, 99, 119, 139, 159].map(abyssStage))) console.log(st.title.padEnd(14), String(st.lv).padStart(4), ' ', Object.values(TEAMS).map(([ks, a]) => String(need(ks, a, st)).padStart(8)).join(' '));
