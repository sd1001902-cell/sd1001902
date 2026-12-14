// 看人是怎么倒的：node test/why.js 职业 种子
const fs = require('fs'), path = require('path'), vm = require('vm');
const src = ['00_util', '10_data', '20_sim'].map(f => fs.readFileSync(path.join(__dirname, '../src', f + '.js'), 'utf8')).join('\n');
const ctx = { module: { exports: {} }, console, process }; vm.createContext(ctx); vm.runInContext(src, ctx);
const { newFight, tickFight, CLS } = ctx.module.exports;
const cls = process.argv[2] || 'mage', seed = +process.argv[3] || 1000;
const G = newFight(cls, seed, { auto: true }); let n = 0; const last = {};
while (G.state !== 'done' && n++ < 30 * 600) {
  tickFight(G);
  for (const e of G.ev) {
    if (e.k === 'dmg') { const t = G.byId[e.t]; if (t.team === 0) { (last[e.t] = last[e.t] || []).push(G.t.toFixed(1) + 's ' + (e.av ? '范围' : e.s ? (G.byId[e.s].kind) : '蚀星') + ' -' + e.v + ' 剩' + Math.max(0, Math.round(t.hp))); if (last[e.t].length > 6) last[e.t].shift() } }
    if (e.k === 'die') { const u = G.byId[e.u]; if (u.team === 0) console.log('倒：', CLS[u.cls].n, '@', G.t.toFixed(1), '\n   ', last[e.u].join(' | ')) }
    if (e.k === 'adds') console.log('小怪出现 @', G.t.toFixed(1)); if (e.k === 'shock') console.log('震荡放出来 @', G.t.toFixed(1));
  }
  G.ev.length = 0;
}
console.log(G.result, (G.t - G.pullT).toFixed(0) + 's');
