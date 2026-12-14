// 十八套天赋各跑几趟副本（玩家交给电脑打）：位置、通关、玩家自己的每秒伤害 / 治疗。node test/builds.js [趟数=2] [职业]；DG=xiong 换副本
const K = require('./load.js'), N = +process.argv[2] || 2, only = process.argv[3];
const DG = process.env.DG || 'ruins';      // DG=xiong：换成第二个副本「凶水泽」
function build(ch, ti) { const T = K.TREE[ch.cls]; for (const t of T[ti].t) for (let i = 0; i < t.max; i++) K.talAdd(ch, t.id); const o = T[(ti + 1) % 3].t[0]; while (K.talLeft(ch) > 0 && K.talAdd(ch, o.id)); }
for (const cls of K.CLS_LIST) {
  if (only && cls !== only) continue;
  for (let ti = -1; ti < 3; ti++) {
    let wins = 0, dps = 0, hps = 0, T = 0, deaths = 0, role = '', top = 0;
    for (let i = 0; i < N; i++) {
      const ch = K.testChar('seal', 'human', cls); if (ti >= 0) build(ch, ti); const st = K.dgStats(ch, DG); role = st.role;
      const G = K.newDungeon(st, DG, 300 + i * 613, { auto: true });
      for (let n = 0; n < 30 * 60 * 20 && G.state !== 'done'; n++) { K.tickG(G); G.ev.length = 0; if (G.state === 'wipe') { deaths += 5; K.retryStage(G) } if (G.cleared && G.state === 'play') K.nextStage(G) }
      if (G.state === 'done') wins++; const P = G.player; dps += P.dmg / G.t; hps += P.heal / G.t; T += G.t; deaths += G.st.deaths; top += Math.max(...G.party.filter(u => u !== P).map(u => u.dmg / G.t));
    }
    console.log((K.CLS[cls].n + ' ' + (ti < 0 ? '不点天赋' : K.TREE[cls][ti].n)).padEnd(10, '　') + ' 位置 ' + role.padEnd(4) + ' 通关 ' + wins + '/' + N + '  ' + (T / N / 60).toFixed(1) + ' 分  倒 ' + (deaths / N).toFixed(1) + '  自己每秒伤害 ' + Math.round(dps / N) + '  每秒治疗 ' + Math.round(hps / N) + '  队友最高 ' + Math.round(top / N));
  }
}
