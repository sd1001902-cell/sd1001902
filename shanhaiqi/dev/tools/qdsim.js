// 契斗第二版：电脑对电脑打很多局。node tools/qdsim.js [每对几局] [boss|cards]
// 不带参数：开着的职业入门牌组两两对打（先后手各一半），看胜率、一局几回合；boss：各职业打冒险五章；cards：看每张卡带进去的胜率
const fs = require('fs'), vm = require('vm'), path = require('path');
const src = ['core.js', 'data.js', 'grid.js', 'kits.js', 'foes.js', 'more.js', 'game.js', 'qd.js', 'qd_cards.js'].map(f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8')).join('\n');
const ctx = { console, Math, structuredClone, localStorage: { getItem() { return null; }, setItem() { } } }; vm.createContext(ctx);
vm.runInContext(src + '\nthis.Q=QD;', ctx);
const Q = ctx.Q, N = +process.argv[2] || 10, MODE = process.argv[3] || '';
const ON = Object.keys(Q.CLS).filter(k => Q.CLS[k].on);
for (const k of ON) { const d = Q.STARTER[k]; if (d.length !== 30) console.log('牌组不是 30 张', k, d.length); for (const c of d) if (!Q.C[c]) console.log('没有这张卡', k, c); }
function play(c0, d0, c1, d1, seed, first, hp1, field) {
  const bo = c1.startsWith('boss:') ? c1.slice(5) : null;
  const G = Q.newGame({ cls: [c0, bo ? 'boss' : c1], hero: [Q.CLS[c0].hero, bo || Q.CLS[c1].hero], decks: [d0, d1], seed, first, ai: [1, 1], hp: [30, hp1 || 30], field }); let steps = 0;
  const used = [new Set(), new Set()];
  while (G.over == null && steps < 900) { G.ev = []; const a = Q.aiStep(G); if (a.t === 'play') used[G.cur].add(G.P[G.cur].hand[a.i]); Q.act(G, a); steps++; if (G.t > 90) break; }
  return { win: G.over, t: G.t, used };
}
const t0 = Date.now();
if (MODE === 'combo') {
  // 每副 combo 牌组打各职业的入门牌组；看胜率、combo 牌打出来的那局赢了多少
  for (const c of ON) for (const [n, d] of Q.COMBO[c]) { let w = 0, k = 0, cw = 0, cn = 0; const T = [];
    for (const o of ON) for (let i = 0; i < N; i++) { const r = play(c, d, o, Q.STARTER[o], i * 53 + 11, i % 2); k++; if (r.win === 0) w++; T.push(r.t); const used = [...r.used[0]].some(x => Q.C[x].combo); if (used) { cn++; if (r.win === 0) cw++; } }
    T.sort((a, b) => a - b); console.log(Q.CLS[c].n, n.padEnd(4, '　'), '胜率', (w / k * 100).toFixed(0) + '%', '打出 combo 牌的局', cn + '/' + k, '其中赢', cn ? (cw / cn * 100).toFixed(0) + '%' : '-', '半回合中位', T[T.length >> 1]); }
} else if (MODE === 'boss') {
  for (const A of Q.ADV) { if (process.env.CH && !process.env.CH.split(',').includes(String(A.ci + 1))) continue; const bd = Q.bossDeck(A.ci); let w = 0, n = 0; const T = [];
    for (const c of ON) for (let k = 0; k < N; k++) { const r = play(c, Q.STARTER[c], 'boss:' + A.boss, bd, k * 31 + A.ci + 7, k % 2, Q.BOSS[A.boss].hp, A.ci); n++; if (r.win === 0) w++; T.push(r.t); }
    T.sort((a, b) => a - b); console.log('第', A.ci + 1, '章', A.boss, '玩家胜率', (w / n * 100).toFixed(0) + '%', '半回合中位', T[T.length >> 1]); }
} else {
  const W = {}, T = [], PW = {}, CW = {}; for (const c of ON) { W[c] = [0, 0]; PW[c] = {}; }
  // 跑 boss 的时候 hero 用 'boss' 当职业，这里只用职业
  for (let i = 0; i < ON.length; i++) for (let j = i + 1; j < ON.length; j++) { const a = ON[i], b = ON[j];
    for (let n = 0; n < N; n++) { const r = play(a, Q.STARTER[a], b, Q.STARTER[b], n * 97 + i * 13 + j + 1, n % 2); T.push(r.t);
      if (r.win === 0) W[a][0]++; else if (r.win === 1) W[b][0]++; W[a][1]++; W[b][1]++;
      PW[a][b] = PW[a][b] || [0, 0]; PW[a][b][1]++; if (r.win === 0) PW[a][b][0]++;
      [[a, 0], [b, 1]].forEach(([c, s]) => r.used[s].forEach(k => { CW[k] = CW[k] || [0, 0]; CW[k][1]++; if (r.win === s) CW[k][0]++; })); } }
  for (const c of ON) console.log(Q.CLS[c].n, (W[c][0] / W[c][1] * 100).toFixed(0) + '%', ON.filter(x => PW[c][x]).map(x => '对' + Q.CLS[x].n + ' ' + (PW[c][x][0] / PW[c][x][1] * 100).toFixed(0) + '%').join('  '));
  T.sort((a, b) => a - b); console.log('半回合 中位', T[T.length >> 1], '四分之一', T[T.length >> 2], '四分之三', T[(T.length * 3) >> 2], '最长', T[T.length - 1]);
  if (MODE === 'cards') Object.entries(CW).filter(([, v]) => v[1] >= 10).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1]).forEach(([k, v]) => console.log(Q.nameOf(k).padEnd(6, '　'), (v[0] / v[1] * 100).toFixed(0) + '%', v[1]));
}
console.log('用时', ((Date.now() - t0) / 1000).toFixed(1) + 's');
