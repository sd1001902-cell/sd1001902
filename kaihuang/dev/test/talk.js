// 电脑队友点天赋以后，副本、团本的怪血和电脑挨的打该乘多少（乙）：node test/talk.js [副本=ruins,xiong,xuangong,liubo,tiangui] [职业=all] [趟数=1]
//   同一份代码里跑两遍：队友不点天赋（BOT_TAL_ON 关）、点了天赋但系数先当 1。量首领战里全队每秒伤害、坦克和别的电脑每秒挨的打，算出建议的
//   DG_TALK（怪血 = 点了的全队秒伤 ÷ 没点的）和 DG_TALD（[坦克, 别人] = 没点时挨的打 ÷ 点了的；别人取不犯错和经常犯错两种队伍的平均）。
//   各系输出、天赋改过以后跑一遍，再用 test/skill.js 看四种队伍的通关率、团灭跟原来对不对得上，微调 24_bottal.js 里的两张表。
const K = require('./load.js'), arg = process.argv, dgs = (arg[2] || 'ruins,xiong,xuangong,liubo,tiangui').split(','), list = (arg[3] || 'all') === 'all' ? K.CLS_LIST : arg[3].split(','), N = +arg[4] || 1;
function run(dg, on, team) {
  K.setBotTal(on); const kk = K.DG_TALK[dg], kd = K.DG_TALD[dg]; K.DG_TALK[dg] = 1; delete K.DG_TALD[dg];
  let all = 0, ft = 0, tk = 0, ot = 0;
  for (const cls of list) for (let i = 0; i < N; i++) {
    const ch = K.testChar('seal', 'human', cls), seed = 3000 + i * 7919, G = K.newDungeon(K.dgStats(ch, dg), dg, seed, { auto: true }), R = K.mkRng(seed ^ 0x5bd1e995); let n = 0;
    if (team !== 'none') for (const u of G.party) if (u.kind === 'bot') { const T = K.SK_TIER[team]; u.skill = T.lo + (T.hi - T.lo) * R() }
    while (G.state !== 'done' && n++ < 30 * 4800) {
      K.tickG(G); const boss = G.units.some(e => e.team === 1 && e.alive && e.kind === 'boss' && e.combat);
      if (boss) { ft += 1 / 30; for (const e of G.ev) if (e.k === 'dmg') { const s = G.byId[e.s], t = G.byId[e.t]; if (s && s.team === 0 && t && t.team === 1) all += e.v + (e.abs || 0); else if (t && t.team === 0 && t.kind === 'bot') { if (t === G.tank || (G.tanks && G.tanks.indexOf(t) >= 0)) tk += e.v; else ot += e.v } } }
      G.ev.length = 0; if (G.state === 'wipe') K.retryStage(G); else if (!G.big && G.cleared && G.state === 'play') K.nextStage(G);
    }
  }
  K.DG_TALK[dg] = kk; if (kd) K.DG_TALD[dg] = kd; K.setBotTal(1); return { dps: all / ft, tk: tk / ft, ot: ot / ft };
}
for (const dg of dgs) {
  const raid = !!K.DUNGEON[dg].raid, a = run(dg, 0, 'none'), b = run(dg, 1, 'none'), as = raid ? a : run(dg, 0, 'sloppy'), bs = raid ? b : run(dg, 1, 'sloppy'), r = x => Math.round(x * 100) / 100;      // 团本一趟四十分钟，只量不犯错的
  console.log(`${K.DUNGEON[dg].n}：全队首领战秒伤 ${Math.round(a.dps)} → ${Math.round(b.dps)}；坦克每秒挨 ${Math.round(a.tk)} → ${Math.round(b.tk)}；别的电脑每秒挨 ${Math.round(a.ot)} → ${Math.round(b.ot)}（经常犯错的 ${Math.round(as.ot)} → ${Math.round(bs.ot)}）`);
  console.log(`  建议 DG_TALK.${dg} = ${r(b.dps / a.dps)}，DG_TALD.${dg} = [${r(a.tk / b.tk)}, ${r((a.ot / b.ot + as.ot / bs.ot) / 2)}]；现在是 ${K.DG_TALK[dg]}、[${K.DG_TALD[dg]}]`);
}
