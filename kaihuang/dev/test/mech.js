// 首领机制到底出没出、队伍应对得怎么样：node test/mech.js [职业=mage] [趟数=3]；LAZY=1 是玩家站着不动只按第一个技能
const K = require('./load.js'), cls = process.argv[2] || 'mage', N = +process.argv[3] || 3, lazy = !!process.env.LAZY, tot = {};
let wins = 0, deaths = 0, pdeaths = 0, T = 0;
for (let i = 0; i < N; i++) {
  const ch = K.testChar('seal', 'human', cls), G = K.newDungeon(K.charStats(ch), 'ruins', 500 + i * 977, { auto: !lazy }); if (lazy) G.input.hold[0] = 1;
  for (let n = 0; n < 30 * 60 * 25 && G.state !== 'done'; n++) {
    K.tickG(G);
    for (const e of G.ev) { let k = e.k; if (k === 'soaked') k = 'soaked' + (e.n >= 3 ? '(三人以上)' : e.n ? '(一两人)' : '(没人)'); if (k === 'fixate' || k === 'pcharge') k += e.t === G.player.id ? '(点玩家)' : '(点队友)'; if (k === 'beamHit' || k === 'kill') k += e.t === G.player.id ? '(玩家)' : ''; if (/^(fixate|pcharge|pillar|soak|pads|padOk|padBoom|beamHit|expose|adds|wipe|mcast)/.test(k)) { if (k === 'mcast') k = 'mcast:' + e.id; tot[k] = (tot[k] || 0) + 1 } }
    G.ev.length = 0;
    if (G.state === 'wipe') { tot.wipe = (tot.wipe || 0) + 1; K.retryStage(G) }
    if (G.kind === 'dungeon' && G.cleared && G.state === 'play') K.nextStage(G);
  }
  if (G.state === 'done') wins++; deaths += G.st.deaths; T += G.t;
}
console.log(cls + (lazy ? '（玩家站着不动）' : '（全电脑）') + '：通关 ' + wins + '/' + N + '，平均 ' + (T / N / 60).toFixed(1) + ' 分钟，每趟倒 ' + (deaths / N).toFixed(1) + ' 人次');
console.log(Object.keys(tot).sort().map(k => k + ' ' + (tot[k] / N).toFixed(1)).join('　'));
