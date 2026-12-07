// 神品主导的流派：一套套候选阵容照「玩到这一章该有的养成」量能扛多大的妖物倍数（和 cal10.js arch 一个量法）
// node tools/arch11.js [场数]        候选写在下面 CAND 里：['前排…', '后排…']，名字用中文
const fs = require('fs'), vm = require('vm'), path = require('path');
const src = ['core.js', 'data.js', 'grid.js', 'kits.js', 'foes.js', 'more.js', 'game.js', 'modes.js'].map(f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8')).join('\n');
const ctx = { console, Math, localStorage: { getItem() { return null; }, setItem() { } } }; vm.createContext(ctx);
vm.runInContext(src + '\nthis.API={PRESETS,stdGear,makeGrid,rng,mainStage,towerStage,abyssStage,BK,POOL3,KITS};', ctx);
if (process.env.BOND) vm.runInContext('Object.assign(BOND_X, ' + process.env.BOND + ')', ctx);   // 试别的羁绊数：BOND='{"qiongqi":[.1,.1]}' node tools/arch11.js …
if (process.env.GODK) vm.runInContext('Object.assign(GODK, ' + process.env.GODK + ')', ctx);   // 试某一只的伤害整体乘几：GODK='{"qiongqi":1.4}'
const A = ctx.API, { makeGrid, rng, mainStage } = A, N = +process.argv[2] || 10, KEY = {}; for (const k of A.POOL3) KEY[A.BK[k].n] = k;
const AT = { 5: [66, 3, 0, 2, 8], 7: [85, 4, 0, 3, 10], 9: [100, 5, 1, 4, 11], 11: [100, 5, 2, 5, 12], 13: [100, 5, 3, 5, 15] };
const mk = ([f, b]) => { const t = []; f.split(' ').filter(Boolean).forEach((n, i, L) => t.push({ k: KEY[n], row: 0, col: L.length === 1 ? 1 : L.length === 2 ? [0, 2][i] : [1, 0, 2][i] })); b.split(' ').filter(Boolean).forEach((n, i, L) => t.push({ k: KEY[n], row: 1, col: L.length === 1 ? 1 : L.length === 2 ? [0, 2][i] : [1, 0, 2][i] })); for (const x of t) if (!x.k) throw '没有这只：' + f + '|' + b; return t; };
function wr(team, st, mul) { let w = 0; const foe = st.team.map(s => ({ ...s, lv: st.lv, mul, hpx: (s.hpx || 1) * (st.hpx || 1) })); for (let i = 0; i < N; i++) w += makeGrid(team, foe, { rnd: rng(i * 13 + 5) }).run().win ? 1 : 0; return w / N; }
function needMul(team, st, goal = .4) { let lo = .3, hi = 80; for (let q = 0; q < 11; q++) { const m = Math.sqrt(lo * hi); if (wr(team, st, m) >= goal) lo = m; else hi = m; } return lo; }
const score = team => { const out = []; for (const ci of [5, 7, 9, 11, 13]) { const [L, ang, ag, star, slv] = AT[ci], tm = team.map(t => { const a2 = A.BK[t.k].r === 3 ? ag : ang; return { ...t, lv: L, adv: a2, sl: [a2, a2, a2], gear: A.stdGear(t.k, star, slv) }; }); for (const j of [4, 7, 9]) out.push(needMul(tm, mainStage(ci * 10 + j))); } return out; };
const gm = L => Math.exp(L.reduce((a, b) => a + Math.log(b), 0) / L.length);
const CAND = JSON.parse(fs.readFileSync(process.argv[3] || '/tmp/cand.json', 'utf8'));
for (const [name, list] of Object.entries(CAND)) { console.log('【' + name + '】'); for (const c of list) { const s = score(mk(c)); console.log('  ' + gm(s).toFixed(2).padStart(6), '首领', gm(s.filter((_, i) => i % 3 === 2)).toFixed(2).padStart(5), '|', c[0], '/', c[1]); } }
if (process.argv[4] === 'old') { console.log('【现在的几套】'); for (const p of A.PRESETS) { const s = score(p.team); console.log('  ' + gm(s).toFixed(2).padStart(6), '首领', gm(s.filter((_, i) => i % 3 === 2)).toFixed(2).padStart(5), '|', p.n); } }
