// 正式版数值：每一关要几级才打得过（胜率到六成），和只靠主线经验能到几级对一下。node tools/sim4.js [场数]
const fs = require('fs'), vm = require('vm'), path = require('path');
const src = ['core.js', 'data.js', 'grid.js', 'kits.js', 'foes.js', 'more.js', 'game.js'].map(f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8')).join('\n');
const ctx = { console, Math }; vm.createContext(ctx);
vm.runInContext(src + '\nthis.API={makeGrid,autoPlace,rng,mainStage,towerStage,landStage,G3,MAIN_N};', ctx);
const { makeGrid, autoPlace, rng, mainStage, towerStage, landStage, G3, MAIN_N } = ctx.API, N = +process.argv[2] || 40;
const TEAMS = { '凡队': [['lili', 'tiangou', 'xingxing', 'guanguan', 'lushu', 'jufu'], 0], '灵队二阶': [['xuangui', 'zheng', 'bifang', 'jiuwei', 'qinggeng', 'mengji'], 2], '仙灵三阶': [['xuangui', 'rushou', 'yinglong', 'jiuwei', 'qinggeng', 'yingzhao'], 3], '一神三阶': [['xuangui', 'qiongqi', 'yinglong', 'jiuwei', 'qinggeng', 'yingzhao'], 3], '仙灵五阶': [['kaiming', 'rushou', 'yinglong', 'jiuwei', 'luanniao', 'yingzhao'], 5], '全神五阶': [['luwu', 'qiongqi', 'kui', 'zhulong', 'fenghuang', 'dijiang'], 5] };
function wr(ks, adv, lv, st) { let w = 0; const team = autoPlace(ks).map(t => ({ ...t, lv, adv, sl: [adv, adv, adv] })); for (let i = 0; i < N; i++) w += makeGrid(team, st.team.map(s => ({ ...s, lv: st.lv, mul: st.mul, hpx: (s.hpx || 1) * (st.hpx || 1) })), { rnd: rng(i * 13 + 5) }).run().win ? 1 : 0; return w / N; }
function need(ks, adv, st) { let lo = 1, hi = 130; while (lo < hi) { const m = (lo + hi) >> 1; if (wr(ks, adv, m, st) >= .6) hi = m; else lo = m + 1; } return lo; }
let cum = 0, lv = 1, e = 0; const lvAt = [];
for (let i = 0; i < MAIN_N; i++) { lvAt[i] = lv; e += mainStage(i).rew.exp; while (e >= G3.expNeed(lv)) { e -= G3.expNeed(lv); lv++; } }
console.log('关     妖物级 只靠主线经验的等级 | ' + Object.keys(TEAMS).join(' '));
const FROM = +process.argv[3] || 0;   // 第三个参数：从第几章开始算（0 起）
for (const i of Array.from({ length: MAIN_N }, (_, i) => i).filter(i => i >= FROM * 10 && (process.argv[4] ? [4, 9] : [0, 2, 4, 6, 9]).includes(i % 10))) { const st = mainStage(i); console.log(st.code.padEnd(6), String(st.lv).padStart(3), String(lvAt[i]).padStart(8), '        |', Object.values(TEAMS).map(([ks, a]) => String(need(ks, a, st)).padStart(6)).join(' ')); }
for (const f of [0, 9, 19, 29]) { const st = towerStage(f); console.log('塔' + (f + 1), st.lv, '|', Object.values(TEAMS).map(([ks, a]) => String(need(ks, a, st)).padStart(6)).join(' ')); }
for (const L of [0, 3, 6, 9]) { const st = landStage('fire', L); console.log('秘境' + (L + 1), st.lv, '|', Object.values(TEAMS).map(([ks, a]) => String(need(ks, a, st)).padStart(6)).join(' ')); }
