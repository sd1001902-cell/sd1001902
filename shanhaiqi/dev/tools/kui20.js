// 雷震带三只通用的神品怎么排：全养满，打主线炼狱的普通关（一群）和首领关各三关，看能扛多大的倍数
// node tools/kui20.js [场数]
const fs = require('fs'), vm = require('vm'), path = require('path');
const src = ['core.js', 'data.js', 'grid.js', 'kits.js', 'foes.js', 'more.js', 'game.js', 'modes.js'].map(f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8')).join('\n');
const ctx = { console, Math, localStorage: { getItem() { return null; }, setItem() { } } }; vm.createContext(ctx);
vm.runInContext(src + '\nthis.API={stdGear,makeGrid,rng,mainHellStage,BK,POOL3};', ctx);
const A = ctx.API, N = +process.argv[2] || 12, KEY = {}; for (const k of A.POOL3) KEY[A.BK[k].n] = k;
const MOB = [66, 106, 136].map(i => A.mainHellStage(i)), BOSS = [69, 109, 139].map(i => A.mainHellStage(i));
const foeOf = (st, mul) => st.team.map(s => ({ ...s, lv: st.lv, mul, hpx: (s.hpx || 1) * (st.hpx || 1) }));
function wr(T, st, mul) { let w = 0; for (let i = 0; i < N; i++) w += A.makeGrid(T, foeOf(st, mul), { rnd: A.rng(i * 13 + 5) }).run().win ? 1 : 0; return w / N; }
function needMul(T, st) { let lo = .2, hi = 120; for (let q = 0; q < 12; q++) { const m = Math.sqrt(lo * hi); if (wr(T, st, m) >= .4) lo = m; else hi = m; } return lo; }
const gm = L => Math.exp(L.reduce((a, x) => a + Math.log(x), 0) / L.length);
const mk = s => { const [f, b] = s.split('/').map(x => x.trim().split(/\s+/).map(n => KEY[n])); return f.map((k, i) => ({ k, row: 0, col: [1, 0, 2][i] })).concat(b.map((k, i) => ({ k, row: 1, col: [1, 0, 2][i] }))).map(t => ({ ...t, lv: 100, adv: 5, sl: [5, 5, 5], gear: A.stdGear(t.k, 6, 15) })); };
const L = process.env.LIST ? process.env.LIST.split(';') : [];
if (!L.length)
for (const X of ['旋龟', '朱厌', '当康']) for (const Y of ['灌灌', '酸与', '九尾狐', '文鳐鱼']) for (const fc of [0, 1]) for (const bc of [0, 1]) {
  const front = fc ? ['陆吾', '夔', X] : ['夔', '陆吾', X], back = bc ? [Y, '凤皇', '帝江'] : ['帝江', '凤皇', Y];
  L.push(front.join(' ') + ' / ' + back.join(' ')); }
const out = L.map(s => { const T = mk(s), m = gm(MOB.map(st => needMul(T, st))), b = gm(BOSS.map(st => needMul(T, st))); return [s, m, b, Math.sqrt(m * b)]; });
out.sort((p, q) => q[3] - p[3]);
for (const [s, m, b, g] of out.slice(0, 12)) console.log(s.padEnd(30, '　'), '一群', m.toFixed(2), ' 首领', b.toFixed(2), ' 合起来', g.toFixed(2));
console.log('…一共', out.length, '种');
