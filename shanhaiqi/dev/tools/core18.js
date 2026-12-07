// 流派核心自己顶多少用：同一套阵容，核心在 vs 核心换成一只普通的仙品（蓐收），能扛的妖物倍数差多少；再看打的时候核心占全队伤害几成
// node tools/core18.js [场数] [mid|max]      mid：照打到第九章的养成打普通主线第九十几关；max：全养满打主线炼狱第 7、11、14 章
const fs = require('fs'), vm = require('vm'), path = require('path');
const src = ['core.js', 'data.js', 'grid.js', 'kits.js', 'foes.js', 'more.js', 'game.js', 'modes.js'].map(f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8')).join('\n');
const ctx = { console, Math, localStorage: { getItem() { return null; }, setItem() { } } }; vm.createContext(ctx);
vm.runInContext(src + '\nthis.API={PRESETS,stdGear,makeGrid,rng,mainStage,mainHellStage,BK,KITS,GODK,presetTeam};', ctx);
if (process.env.GODK) vm.runInContext('Object.assign(GODK, ' + process.env.GODK + ')', ctx);
if (process.env.TUNE) vm.runInContext('Object.assign(TUNE, ' + process.env.TUNE + ')', ctx);   // 试金乌、祝融、应龙的倍数：TUNE='{"zr":1.2}' node tools/core18.js …
const A = ctx.API, { makeGrid, rng } = A, N = +process.argv[2] || 16, MODE = process.argv[3] || 'mid', ONLY = process.argv[4] ? process.argv[4].split(',') : null;
const LV = MODE === 'max' ? { L: 100, adv: 5, gadv: 5, star: 6, slv: 15 } : { L: 100, adv: 5, gadv: 1, star: 4, slv: 11 };
const ST = MODE === 'max' ? (process.env.BOSS ? [69, 109, 139] : [66, 106, 136]).map(i => A.mainHellStage(i)) : [94, 97, 99].map(i => A.mainStage(i));
// CORE=0 或 CORE=2：核心刚抽到（几阶、技能几级），队友照养满；WILD=1：三只通用的神品照 sup 顶进来
const CORE = process.env.CORE == null ? null : +process.env.CORE, WILD = !!process.env.WILD;
let CK = null;
const gear = t => { const g = A.BK[t.k].r === 3; let a = g ? LV.gadv : LV.adv; if (CORE != null && t.k === CK) a = CORE; return { ...t, lv: LV.L, adv: a, sl: [a, a, a], gear: A.stdGear(t.k, LV.star, LV.slv) }; };
const foeOf = (st, mul) => st.team.map(s => ({ ...s, lv: st.lv, mul, hpx: (s.hpx || 1) * (st.hpx || 1) }));
function wr(team, st, mul) { let w = 0; for (let i = 0; i < N; i++) w += makeGrid(team, foeOf(st, mul), { rnd: rng(i * 13 + 5) }).run().win ? 1 : 0; return w / N; }
function needMul(team, st, goal = .4) { let lo = .2, hi = 120; for (let q = 0; q < 12; q++) { const m = Math.sqrt(lo * hi); if (wr(team, st, m) >= goal) lo = m; else hi = m; } return lo; }
function share(team, st, mul, k) { let all = 0, me = 0; const by = {}; for (let i = 0; i < N; i++) { const B = makeGrid(team, foeOf(st, mul), { rnd: rng(i * 7 + 3) }).run(); for (const u of B.units) if (u.side === 0) { all += u.dealt; by[u.name] = (by[u.name] || 0) + u.dealt; if (u.k === k) me += u.dealt; } } const top = Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([n, v]) => n + Math.round(v / all * 100)); return [me / all, top.join(' ')]; }
const gm = L => Math.exp(L.reduce((a, b) => a + Math.log(b), 0) / L.length);
for (const p of A.PRESETS) { if (ONLY && !ONLY.includes(p.god)) continue;
  CK = p.god; const base = WILD ? A.presetTeam(p, () => true)[0] : p.team, T = base.map(gear), F = base.map(t => t.k === p.god ? { ...t, k: 'rushou' } : t).map(gear);
  const m1 = ST.map(st => needMul(T, st)), m0 = ST.map(st => needMul(F, st)), sh = share(T, ST[1], m1[1], p.god);
  console.log(p.n.padEnd(3, '　'), A.BK[p.god].n.padEnd(3, '　'), '整套', gm(m1).toFixed(2).padStart(6), ' 核心换成蓐收', gm(m0).toFixed(2).padStart(6), ' 核心值', ((gm(m1) / gm(m0) - 1) * 100).toFixed(0).padStart(4) + '%', ' 核心打的', (sh[0] * 100).toFixed(0).padStart(3) + '%', ' 打得最多：', sh[1]); }
