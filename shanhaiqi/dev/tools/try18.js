// 给一套核心换一组队友、带上羁绊，按四档量（和 core18 同一个量法）
// node tools/try18.js 核心名 "前排三只 / 后排三只" [场数]     例：node tools/try18.js 雷兽 "豪彘 雷兽 朱厌 / 酸与 肥遗 九尾狐"
const fs = require('fs'), vm = require('vm'), path = require('path');
const src = ['core.js', 'data.js', 'grid.js', 'kits.js', 'foes.js', 'more.js', 'game.js', 'modes.js'].map(f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8')).join('\n');
const ctx = { console, Math, localStorage: { getItem() { return null; }, setItem() { } } }; vm.createContext(ctx);
vm.runInContext(src + '\nthis.API={PRESETS,stdGear,makeGrid,rng,mainHellStage,BK,POOL3,BONDS,presetTeam};', ctx);
if (process.env.TUNE) vm.runInContext('Object.assign(TUNE, ' + process.env.TUNE + ')', ctx);
if (process.env.BOND) vm.runInContext('Object.assign(BOND_X, ' + process.env.BOND + ')', ctx);
const A = ctx.API, KEY = {}; for (const k of A.POOL3) KEY[A.BK[k].n] = k;
const core = KEY[process.argv[2]], [f, b] = process.argv[3].split('/').map(x => x.trim().split(/\s+/).map(n => KEY[n])), N = +process.argv[4] || 16;
const team = f.map((k, i) => ({ k, row: 0, col: [1, 0, 2][i] })).concat(b.map((k, i) => ({ k, row: 1, col: [1, 0, 2][i] })));
A.BONDS[core] = { n: '试', mates: team.map(t => t.k).filter(k => k !== core) };
const P = A.PRESETS.find(p => p.god === core); if (P) { P.team = team; }
const ST = [66, 106, 136].map(i => A.mainHellStage(i));
const foeOf = (st, mul) => st.team.map(s => ({ ...s, lv: st.lv, mul, hpx: (s.hpx || 1) * (st.hpx || 1) }));
function wr(T, st, mul) { let w = 0; for (let i = 0; i < N; i++) w += A.makeGrid(T, foeOf(st, mul), { rnd: A.rng(i * 13 + 5) }).run().win ? 1 : 0; return w / N; }
function needMul(T, st) { let lo = .2, hi = 120; for (let q = 0; q < 12; q++) { const m = Math.sqrt(lo * hi); if (wr(T, st, m) >= .4) lo = m; else hi = m; } return lo; }
const gm = L => Math.exp(L.reduce((a, x) => a + Math.log(x), 0) / L.length);
const tier = (base, coreAdv, gadv) => { const T = base.map(t => { let a = A.BK[t.k].r === 3 ? gadv : 5; if (t.k === core && coreAdv != null) a = coreAdv; return { ...t, lv: 100, adv: a, sl: [a, a, a], gear: A.stdGear(t.k, 6, 15) }; }); return gm(ST.map(st => needMul(T, st))); };
const wild = P ? A.presetTeam(P, () => true)[0] : team;
let share = 0; { const T = team.map(t => ({ ...t, lv: 100, adv: 5, sl: [5, 5, 5], gear: A.stdGear(t.k, 6, 15) })); let all = 0, me = 0; for (let i = 0; i < N; i++) { const B = A.makeGrid(T, foeOf(ST[1], 8), { rnd: A.rng(i * 7 + 3) }).run(); for (const u of B.units) if (u.side === 0) { all += u.dealt; if (u.k === core) me += u.dealt; } } share = me / all; }
console.log(process.argv[3].padEnd(26, '　'), [tier(team, 0, 5), tier(team, 2, 5), tier(team, null, 5), tier(wild, null, 5)].map(x => x.toFixed(2).padStart(6)).join(''), '  核心打的', (share * 100).toFixed(0) + '%');
