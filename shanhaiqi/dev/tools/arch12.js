// 给一只神品找队友：前排从 F 里挑两只（神品在前排）或三只（神品在后排），后排从 B 里挑，照 arch11 的量法粗量一遍，报最强的十套
// node tools/arch12.js 神品 "前排候选(空格隔开)" "后排候选" [第几份/共几份]
const fs = require('fs'), vm = require('vm'), path = require('path');
const src = ['core.js', 'data.js', 'grid.js', 'kits.js', 'foes.js', 'more.js', 'game.js', 'modes.js'].map(f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8')).join('\n');
const ctx = { console, Math, localStorage: { getItem() { return null; }, setItem() { } } }; vm.createContext(ctx);
vm.runInContext(src + '\nthis.API={stdGear,makeGrid,rng,mainStage,BK,POOL3,KITS};', ctx);
if (process.env.GODK) vm.runInContext('Object.assign(GODK, ' + process.env.GODK + ')', ctx);   // 试某一只的伤害整体乘几：GODK='{"qiongqi":1.4}'
if (process.env.BOND) vm.runInContext('Object.assign(BOND_X, ' + process.env.BOND + ')', ctx);
const A = ctx.API, { makeGrid, rng, mainStage } = A, N = 6, KEY = {}; for (const k of A.POOL3) KEY[A.BK[k].n] = k;
const god = KEY[process.argv[2]], F = process.argv[3].split(' ').map(n => KEY[n]), Bk = process.argv[4].split(' ').map(n => KEY[n]), [part, parts] = (process.argv[5] || '0/1').split('/').map(Number);
const AT = { 6: [75, 3, 0, 3, 8], 9: [100, 5, 1, 4, 11], 12: [100, 5, 2, 5, 14] };
function wr(team, st, mul) { let w = 0; const foe = st.team.map(s => ({ ...s, lv: st.lv, mul, hpx: (s.hpx || 1) * (st.hpx || 1) })); for (let i = 0; i < N; i++) w += makeGrid(team, foe, { rnd: rng(i * 13 + 5) }).run().win ? 1 : 0; return w / N; }
function needMul(team, st) { let lo = .5, hi = 60; for (let q = 0; q < 9; q++) { const m = Math.sqrt(lo * hi); if (wr(team, st, m) >= .4) lo = m; else hi = m; } return lo; }
const score = team => { let s = 0, n = 0; for (const ci of [6, 9, 12]) { const [L, ang, ag, star, slv] = AT[ci], tm = team.map(t => { const a2 = A.BK[t.k].r === 3 ? ag : ang; return { ...t, lv: L, adv: a2, sl: [a2, a2, a2], gear: A.stdGear(t.k, star, slv) }; }); for (const j of [4, 7, 9]) { s += Math.log(needMul(tm, mainStage(ci * 10 + j))); n++; } } return Math.exp(s / n); };
const comb = (L, n) => n === 0 ? [[]] : L.flatMap((x, i) => comb(L.slice(i + 1), n - 1).map(r => [x, ...r]));
const front = ['dun', 'zhan'].includes(A.KITS[god].ty), fs2 = comb(F, front ? 2 : 3), bs = comb(Bk, front ? 3 : 2), out = []; let idx = 0;
for (const f of fs2) for (const b of bs) { if (idx++ % parts !== part) continue; const fr = front ? [f[0], god, f[1]] : f, bk = front ? b : [god, ...b];
  // 盾站前排正中
  fr.sort((x, y) => (A.KITS[y].ty === 'dun') - (A.KITS[x].ty === 'dun')); const team = fr.map((k, i) => ({ k, row: 0, col: [1, 0, 2][i] })).concat(bk.map((k, i) => ({ k, row: 1, col: [1, 0, 2][i] })));
  out.push([score(team), fr.map(k => A.BK[k].n).join(' ') + ' / ' + bk.map(k => A.BK[k].n).join(' ')]); }
out.sort((a, b) => b[0] - a[0]); for (const [s, n] of out.slice(0, 12)) console.log(s.toFixed(2).padStart(6), n); console.log('…一共', out.length, '套，中位', out[Math.floor(out.length / 2)][0].toFixed(2), '最差', out[out.length - 1][0].toFixed(2));
