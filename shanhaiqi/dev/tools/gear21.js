// 雷震（带三只通用、最好的站位）每只带什么御魂：全养满，打主线炼狱的普通关（一群）和首领关各三关，看能扛多大的倍数
// node tools/gear21.js [场数]   环境变量 LIST="夔=kuigu/crit,陆吾=jinyu/hp;夔=wenyu/crit;..."（不写的照一键配默认的那一种）
const fs = require('fs'), vm = require('vm'), path = require('path');
const src = ['core.js', 'data.js', 'grid.js', 'kits.js', 'foes.js', 'more.js', 'game.js', 'modes.js'].map(f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8')).join('\n');
const ctx = { console, Math, localStorage: { getItem() { return null; }, setItem() { } } }; vm.createContext(ctx);
vm.runInContext(src + '\nthis.API={stdGear,makeGrid,rng,mainHellStage,BK,POOL3,S_MAIN,S_SUB,SOUL_LV,SUB_STEP,SOULS,roleSet};', ctx);
const A = ctx.API, N = +process.argv[2] || 12, KEY = {}; for (const k of A.POOL3) KEY[A.BK[k].n] = k;
const MOB = [66, 106, 136].map(i => A.mainHellStage(i)), BOSS = [69, 109, 139].map(i => A.mainHellStage(i));
const foeOf = (st, mul) => st.team.map(s => ({ ...s, lv: st.lv, mul, hpx: (s.hpx || 1) * (st.hpx || 1) }));
function wr(T, st, mul) { let w = 0; for (let i = 0; i < N; i++) w += A.makeGrid(T, foeOf(st, mul), { rnd: A.rng(i * 13 + 5 + (+process.env.SEED || 0)) }).run().win ? 1 : 0; return w / N; }
function needMul(T, st) { let lo = .2, hi = 120; for (let q = 0; q < 12; q++) { const m = Math.sqrt(lo * hi); if (wr(T, st, m) >= .4) lo = m; else hi = m; } return lo; }
const gm = L => Math.exp(L.reduce((a, x) => a + Math.log(x), 0) / L.length);
// 和 stdGear 一样，只是套装、第四件主属性自己定
function gear(set, m4, star = 6, lv = 15) { const g = { atk: 0, hp: 0, def: 0, spd: 0, crit: 0, cdmg: 0, s4: null }, mv = st => A.S_MAIN[st] * (star / 6) * (.4 + .6 * lv / A.SOUL_LV), rolls = (2 + Math.floor(lv / A.SUB_STEP)) * 4 * .85 / 5;
  g.atk += mv('atk'); g.hp += mv('hp'); g.def += mv('def'); g[m4] += mv(m4); for (const st in A.S_SUB) g[st] += rolls * A.S_SUB[st] * star / 6; g[A.SOULS[set][3][0]] += A.SOULS[set][3][1]; g.s4 = set; return g; }
const LINE = process.env.LINE || '陆吾 夔 帝江 / 酸与 凤皇 九尾狐';
const mk = spec => { const o = {}; for (const kv of spec.split(',').filter(Boolean)) { const [n, v] = kv.split('='); const [s, m] = v.split('/'); o[KEY[n.trim()]] = [s, m]; }
  const [f, b] = LINE.split('/').map(x => x.trim().split(/\s+/).map(n => KEY[n]));
  return f.map((k, i) => ({ k, row: 0, col: [1, 0, 2][i] })).concat(b.map((k, i) => ({ k, row: 1, col: [1, 0, 2][i] }))).map(t => ({ ...t, lv: 100, adv: 5, sl: [5, 5, 5], gear: o[t.k] ? gear(...o[t.k]) : A.stdGear(t.k, 6, 15) })); };
const L = (process.env.LIST || '').split(';');
for (const s of L) { const T = mk(s), m = gm(MOB.map(st => needMul(T, st))), b = gm(BOSS.map(st => needMul(T, st)));
  console.log((s || '照一键配默认的').padEnd(34, '　'), '一群', m.toFixed(2), ' 首领', b.toFixed(2), ' 合起来', Math.sqrt(m * b).toFixed(2)); }
