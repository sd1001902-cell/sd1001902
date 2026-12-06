// 单只异兽强度：把基准队里同定位的一只换成它，看敌人要强多少倍才五五开
const fs = require('fs'), vm = require('vm'), path = require('path');
const ctx = {}; vm.createContext(ctx);
for (const f of ['core.js', 'data.js', 'battle.js', 'state.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, '../src', f), 'utf8'), ctx, { filename: f });
const G = k => vm.runInContext(k, ctx);
const makeBattle = G('makeBattle'), BEASTS = G('BEASTS'), BK = G('BK');
const base = ['lili', 'tiangou', 'xingxing', 'jufu', 'lushu'];
const slotOf = { 守: 0, 攻: 2, 辅: 4 };
function wr(team, m, n = 160) { let w = 0; for (let i = 0; i < n; i++) { const A = team.map(k => ({ k, lv: 10, star: 1 })), Bt = base.map(k => ({ k, lv: 10, star: 1, mul: m })); if (makeBattle(A, Bt, { seed: i * 31 + 7 }).run()) w++; } return w / n; }
function m50(team) { let lo = .5, hi = 4; for (let it = 0; it < 14; it++) { const mid = (lo + hi) / 2; if (wr(team, mid) > .5) lo = mid; else hi = mid; } return (lo + hi) / 2; }
console.log('基准队对自己：', m50(base).toFixed(2));
for (const b of BEASTS) { const t = base.slice(); const s = slotOf[b.role]; if (t.includes(b.k)) { console.log(b.n.padEnd(4, '　'), '基准里已有'); continue; } t[s] = b.k; console.log(b.n.padEnd(4, '　'), ['凡', '灵', '神'][b.r], b.role, m50(t).toFixed(2)); }
