// 首领机制到底出没出、队伍应对得怎么样：node test/mech.js [职业=mage] [趟数=3] [副本=ruins|xiong|xuangong]；LAZY=1 是玩家站着不动只按第一个技能
const K = require('./load.js'), cls = process.argv[2] || 'mage', N = +process.argv[3] || 3, dg = process.argv[4] || 'ruins', lazy = !!process.env.LAZY, tot = {}, st = [0, 0, 0, 0, 0];
let wins = 0, deaths = 0, pdeaths = 0, T = 0;
const who = (G, id) => id === G.player.id ? '(玩家)' : '(队友)';
for (let i = 0; i < N; i++) {
  const ch = K.testChar('seal', 'human', cls), G = K.newDungeon(K.dgStats(ch, dg), dg, 500 + i * 977, { auto: !lazy }); if (lazy) G.input.hold[0] = 1; let t0 = 0;
  for (let n = 0; n < 30 * 60 * 25 && G.state !== 'done'; n++) {
    K.tickG(G);
    for (const e of G.ev) {
      let k = e.k; if (k === 'clear') { st[e.i] += G.t - t0; continue }
      if (k === 'die') { if (e.u === G.player.id) pdeaths++; continue }
      if (k === 'soaked') k += e.n >= 3 ? '(三人以上)' : e.n ? '(一两人)' : '(没人)';
      else if (k === 'fixate' || k === 'pcharge') k += e.t === G.player.id ? '(点玩家)' : '(点队友)';
      else if (k === 'beamHit' || k === 'losHit' || k === 'halfHit') k += who(G, e.t);
      // —— 凶水泽 ——
      else if (k === 'brand' || k === 'orbs') k += e.ids.indexOf(G.player.id) >= 0 ? '(点到玩家)' : '(只点队友)';
      else if (k === 'brandBoom') k += e.n ? '(炸到旁人)' : '(没炸到人)';
      else if (k === 'losDone') k += e.n ? '(有人没躲好)' : '(全躲好)';
      else if (k === 'orbBoom') k += e.hit ? '(撞到人)' : e.near ? '(九婴身边打爆)' : '(远处打掉)';
      else if (k === 'chainEnd') k += e.miss ? '(漏了)' : '(三声全断)';
      // —— 幽都玄宫（m4 开头的都是它的） ——
      else if (k === 'm4snatch' || k === 'm4charmCast' || k === 'm4dive') k += e.t === G.player.id ? '(点到玩家)' : '(点队友)';
      else if (k === 'm4shackle') k += e.ids.indexOf(G.player.id) >= 0 ? '(锁到玩家)' : '(只锁队友)';
      else if (k === 'm4spike' || k === 'm4drain' || k === 'm4charm' || k === 'm4drop') k += who(G, e.t);
      else if (k === 'm4pop') k += e.me ? '(玩家打的)' : '(队友打的)';
      else if (k === 'm4elixirEnd') k += e.leak ? '(漏了)' : '(全挡住)';
      else if (k === 'm4rise') k += e.n ? '(圈里有人)' : '(没砸到人)';
      else if (k === 'm4block') k = 'm4挡药秒数';
      else if (k === 'm4leak') k = 'm4漏药秒数';
      else if (k === 'mcast') k = 'mcast:' + e.id;
      if (/^(fixate|pcharge|pillar|soak|pads|padOk|padBoom|beamHit|expose|adds|wipe|mcast|brand|los|swap|twin|half|orb|veil|chain|wail$|m4(?!sunk))/.test(k)) tot[k] = (tot[k] || 0) + (/秒数$/.test(k) ? .5 : 1);
    }
    G.ev.length = 0;
    if (G.state === 'wipe') { K.retryStage(G); t0 = G.t }
    if (G.kind === 'dungeon' && G.cleared && G.state === 'play') { K.nextStage(G); t0 = G.t }
  }
  if (G.state === 'done') wins++; deaths += G.st.deaths; T += G.t;
}
console.log(K.DUNGEON[dg].n + ' · ' + cls + (lazy ? '（玩家站着不动）' : '（全电脑）') + '：通关 ' + wins + '/' + N + '，平均 ' + (T / N / 60).toFixed(1) + ' 分钟，每趟倒 ' + (deaths / N).toFixed(1) + ' 人次（玩家自己 ' + (pdeaths / N).toFixed(1) + '），各关秒数 ' + st.map(v => Math.round(v / N)).join(' / '));
console.log(Object.keys(tot).sort().map(k => k + ' ' + (tot[k] / N).toFixed(1)).join('　'));
