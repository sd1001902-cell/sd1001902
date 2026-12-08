// 契斗：电脑对电脑打很多局，看各主将的胜率、一局多少回合、有没有出错。node tools/duelsim.js [每对几局] [boss]
// 不带 boss：七个主将的入门牌组两两对打（先后手各一半）；带 boss：七个主将各打冒险五章的首领
const fs = require('fs'), vm = require('vm'), path = require('path');
const src = ['core.js', 'data.js', 'grid.js', 'kits.js', 'foes.js', 'more.js', 'game.js', 'duel.js'].map(f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8')).join('\n');
const ctx = { console, Math, structuredClone, localStorage: { getItem() { return null; }, setItem() { } } }; vm.createContext(ctx);
vm.runInContext(src + '\nthis.D=DUEL;', ctx);
const D = ctx.D, N = +process.argv[2] || 10, BOSS = process.argv[3] === 'boss';
function play(h0, d0, h1, d1, seed, first) {
  const G = D.newGame({ heroes: [h0, h1], decks: [d0, d1], seed, first, ai: [1, 1] }); let steps = 0;
  while (G.over == null && steps < 600) { G.ev = []; const a = D.aiStep(G); if (!D.act(G, a)) { D.act(G, { t: 'end' }); } steps++; if (G.t > 80) break; }
  return { win: G.over, t: G.t, hp: G.P.map(P => P.hp) };
}
const t0 = Date.now();
if (!BOSS) {
  const W = {}, T = []; for (const h of D.HEROES) W[h] = [0, 0];
  for (let i = 0; i < D.HEROES.length; i++) for (let j = i + 1; j < D.HEROES.length; j++) { const a = D.HEROES[i], b = D.HEROES[j];
    for (let n = 0; n < N; n++) { const r = play(a, D.STARTER[a], b, D.STARTER[b], n * 97 + i * 13 + j, n % 2); T.push(r.t); if (r.win === 0) W[a][0]++; else if (r.win === 1) W[b][0]++; W[a][1]++; W[b][1]++; } }
  for (const h of D.HEROES) console.log(D.H[h].n.padEnd(3, '　'), (W[h][0] / W[h][1] * 100).toFixed(0) + '%');
  T.sort((a, b) => a - b); console.log('回合数 中位', T[T.length >> 1], '最长', T[T.length - 1], '用时', ((Date.now() - t0) / 1000).toFixed(1) + 's');
} else {
  for (const A of D.ADV) { const bd = D.bossDeck(A.ci); let w = 0, n = 0; const T = [];
    for (const h of D.HEROES) for (let k = 0; k < N; k++) { const r = play(h, D.STARTER[h], A.boss, bd, k * 31 + A.ci, k % 2); n++; if (r.win === 0) w++; T.push(r.t); }
    T.sort((a, b) => a - b); console.log('第', A.ci + 1, '章', D.H[A.boss].n, '玩家胜率', (w / n * 100).toFixed(0) + '%', '回合中位', T[T.length >> 1]); }
  console.log('用时', ((Date.now() - t0) / 1000).toFixed(1) + 's');
}
