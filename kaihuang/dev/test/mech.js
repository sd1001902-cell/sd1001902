// 首领机制到底出没出、队伍应对得怎么样：node test/mech.js [职业=mage] [趟数=3] [副本=ruins|xiong|xuangong|youdu|tiangui]；LAZY=1 是玩家站着不动只按第一个技能
const K = require('./load.js'), cls = process.argv[2] || 'mage', N = +process.argv[3] || 3, dg = process.argv[4] || 'ruins', lazy = !!process.env.LAZY, tot = {}, st = K.DUNGEON[dg].stages.map(() => 0), fl = {};
let wins = 0, deaths = 0, pdeaths = 0, T = 0;
const who = (G, id) => id === G.player.id ? '(玩家)' : '(队友)';
for (let i = 0; i < N; i++) {
  const ch = K.testChar('seal', 'human', cls), G = K.newDungeon(K.dgStats(ch, dg), dg, 500 + i * 977, { auto: !lazy, lead: lazy ? 1 : 0 }); if (lazy) G.input.hold[0] = 1; let t0 = 0;
  if (process.env.SKILL) { const T = K.SK_TIER[process.env.SKILL], R = K.mkRng(77 + i); let j = 0; for (const u of G.party) if (u.kind === 'bot') { u.name += j++; u.skill = T ? T.lo + (T.hi - T.lo) * R() : +process.env.SKILL } }      /* 子：SKILL=steady|ok|sloppy 或一个 0–1 的数，电脑队友带上水平 */
  for (let n = 0; n < 30 * 60 * (K.DUNGEON[dg].raid ? 45 : 25) && G.state !== 'done'; n++) {
    if (lazy && G.big) K.raidLazy(G);
    K.tickG(G);
    for (const e of G.ev) {
      let k = e.k; if (k === 'clear') { st[e.i] += G.t - t0; t0 = G.t; continue }
      if (k === 'die') { if (e.u === G.player.id) pdeaths++; else if (G.byId[e.u] && G.byId[e.u].team === 0) tot['die(队友)'] = (tot['die(队友)'] || 0) + 1; continue }
      if (k === 'oops') k += '(' + e.why + ')';
      if (k === 'soaked') k += e.n >= 3 ? '(三人以上)' : e.n ? '(一两人)' : '(没人)';
      else if (k === 'fixate' || k === 'pcharge') k += e.t === G.player.id ? '(点玩家)' : '(点队友)';
      else if (k === 'beamHit' || k === 'losHit' || k === 'halfHit') k += who(G, e.t);
      // —— 凶水泽 ——
      else if (k === 'brand' || k === 'orbs') k += e.ids.indexOf(G.player.id) >= 0 ? '(点到玩家)' : '(只点队友)';
      else if (k === 'brandBoom') k += e.n ? '(炸到旁人)' : '(没炸到人)';
      else if (k === 'losDone') k += e.n ? '(有人没躲好)' : '(全躲好)';
      else if (k === 'orbBoom') k += e.hit ? '(撞到人)' : e.near ? '(九婴身边打爆)' : '(远处打掉)';
      else if (k === 'chainEnd') k += e.miss ? '(漏了)' : '(三声全断)';
      // —— 黑水玄宫（m4 开头的都是它的） ——
      else if (k === 'm4snatch' || k === 'm4charmCast' || k === 'm4dive') k += e.t === G.player.id ? '(点到玩家)' : '(点队友)';
      else if (k === 'm4shackle') k += e.ids.indexOf(G.player.id) >= 0 ? '(锁到玩家)' : '(只锁队友)';
      else if (k === 'm4spike' || k === 'm4drain' || k === 'm4charm' || k === 'm4drop') k += who(G, e.t);
      else if (k === 'm4pop') k += e.me ? '(玩家打的)' : '(队友打的)';
      else if (k === 'm4elixirEnd') k += e.leak ? '(漏了)' : '(全挡住)';
      else if (k === 'm4rise') k += e.n ? '(圈里有人)' : '(没砸到人)';
      else if (k === 'm4block') k = 'm4挡药秒数';
      else if (k === 'm4leak') k = 'm4漏药秒数';
      else if (k === 'mcast') k = 'mcast:' + e.id;
      // —— 幽都狱（团本） ——
      else if (k === 'gnawHit') k += '(' + e.n + '层)';
      else if (k === 'spreadBoom') k += e.bad ? '(有' + e.bad + '人挤着)' : '(全散开)';
      else if (k === 'splitBoom') k += e.n >= e.need ? '(够' + e.need + '人)' : '(' + e.n + '人·不够)';
      else if (k === 'gatherBoom') k += e.n >= 7 ? '(七人以上)' : '(' + e.n + '人)';
      else if (k === 'eatEnd') k += e.left > 0 ? '(没吃穿·剩' + e.left + '%)' : '(吃穿了)';
      else if (k === 'flyEnd') k += e.left ? '(小怪没杀完)' : '(小怪杀光)';
      else if (k === 'danceBeat') k += e.n ? '(有人站错)' : '(全站对)';
      else if (k === 'galeHit' || k === 'danceHit' || k === 'inhaleHit') k += who(G, e.t);
      // —— 幽都狱第二步（鼍、鸓、颙、饕餮的阶段；yd 开头） ——
      else if (k === 'ydSludgeBoom') k += e.n >= e.need ? '(够' + e.need + '人)' : '(' + e.n + '人·不够)';
      else if (k === 'ydTwinHit') k += e.tk >= 2 ? '(两个坦克一起挨)' : '(' + e.n + '人·只有一个坦克)';
      else if (k === 'ydShelterBoom') k += e.n ? '(' + e.n + '人没躲到)' : '(全躲好)';
      else if (k === 'ydGazeEnd' || k === 'ydScreamEnd') k += e.n ? '(' + e.n + '人挨了)' : '(没人挨)';
      else if (k === 'ydWall' || k === 'ydBurn' || k === 'ydGazeHit' || k === 'ydScreamHit') k += who(G, e.t);
      else if (k === 'ydPhaseOn') k += '(第' + e.ph + '阶段)';
      // —— 流波海墟（第四个小副本） ——
      else if (k === 'm5ringHit' || k === 'm5tideHit' || k === 'm5markHit' || k === 'm5trap' || k === 'm5crush' || k === 'm5boneBoom') k += who(G, e.t);
      else if (k === 'm5ringEnd') k += e.hits ? '(挨了' + Math.min(e.hits, 9) + '下)' : '(全进缺口)';
      else if (k === 'm5bone') k += e.t === G.player.id ? '(点玩家)' : '(点队友)';
      else if (k === 'm5boneEnd') k += '(传了' + e.passes + '次)';
      else if (k === 'm5unshell') k += e.hits ? '(有' + e.who + '人打壳·' + e.hits + '下)' : '(全停手)';
      else if (k === 'm5foam') k += e.ids.indexOf(G.player.id) >= 0 ? '(点到玩家)' : '(只点队友)';
      else if (k === 'm5pop') k += e.save ? '(救出人)' : '(半路打破)';
      else if (k === 'm5markBoom') k += e.bad ? '(' + e.bad + '人挨·混' + e.mix + '·落单' + e.lone + ')' : '(全站对)';
      // —— 北极天柜（第五个小副本）：小怪身上的「小样」记成 (小怪) ——
      else if (k === 'm6still' || k === 'm6flank') k += e.boss ? '' : '(小怪)';
      else if (k === 'm6stillHit' || k === 'm6trailHit' || k === 'm6scorchHit') k += who(G, e.t);
      else if (k === 'm6stillEnd') k += e.n ? '(' + e.n + '人动了)' : '(没人动)';
      else if (k === 'm6trail') k += e.t === G.player.id ? '(盯玩家)' : '(盯队友)';
      else if (k === 'm6trailEnd') k += e.n ? '(' + e.n + '人挨了)' : '(没人挨)';
      else if (k === 'm6sealFail') k += '(第' + e.n + '次)';
      else if (k === 'm6reborn' || k === 'm6egg') k += '(第' + e.n + '次)';
      else if (k === 'm6flankStat') { k += e.boss ? '' : '(小怪)'; const a = fl[k] = fl[k] || [0, 0, 0, 0]; a[0] += e.bg; a[1] += e.bx; a[2] += e.pg; a[3] += e.px; continue }
      if (/^(fixate|pcharge|pillar|soak|pads|padOk|padBoom|beamHit|expose|adds|wipe|mcast|brand|los|swap|twin|half|orb|veil|chain|wail$|gnaw|spread|quake3|split|gale|fly|eat|gather|dance|inhale|swallow|spit|hunger$|taunt|plague|respawn3|revive|seal$|gateOpen|m4(?!sunk)|m5(?!thorn|stomp|boneOn)|m6(?!listen|eggPulse|flankWarn|trailGo)|yd(?!Thirst|MudIn|MudOut)|die|oops)/.test(k)) tot[k] = (tot[k] || 0) + (/秒数$/.test(k) ? .5 : 1);
    }
    G.ev.length = 0;
    if (G.state === 'wipe') { K.retryStage(G); t0 = G.t }
    if (G.kind === 'dungeon' && G.cleared && G.state === 'play') { K.nextStage(G); t0 = G.t }
  }
  if (G.state === 'done') wins++; deaths += G.st.deaths; T += G.t;
}
console.log(K.DUNGEON[dg].n + ' · ' + cls + (lazy ? '（玩家站着不动）' : '（全电脑）') + '：通关 ' + wins + '/' + N + '，平均 ' + (T / N / 60).toFixed(1) + ' 分钟，每趟倒 ' + (deaths / N).toFixed(1) + ' 人次（玩家自己 ' + (pdeaths / N).toFixed(1) + '），各关秒数 ' + st.map(v => Math.round(v / N)).join(' / '));
console.log(Object.keys(tot).sort().map(k => k + ' ' + (tot[k] / N).toFixed(1)).join('　'));
for (const k in fl) { const a = fl[k], pc = (g, x) => g + x ? Math.round(g / (g + x) * 100) + '%' : '—'; console.log(k + '：电脑队友打在鳞缝上的 ' + pc(a[0], a[1]) + '，玩家 ' + pc(a[2], a[3])) }      /* 北极天柜：翻鳞 */
