// 自动打：node test/sim.js field|dg|level|hash [职业|all] [局数] [详情 1]
//   field：每个职业在几个等级上单刷同级怪，看多久杀一只、掉多少血、会不会死
//   dg   ：10 级一身绿装进星陨遗迹，玩家的角色也交给电脑打，看通关率、时长、倒几个人（DG=xiong 换成凶水泽，LAZY=1 玩家站着不动）
//   level：从 1 级做任务做到 10 级，看要打多少怪、花多少分钟
const K = require('./load.js'), { CLS, CLS_LIST, MOB, ZONE, QUEST } = K;
const DG = process.env.DG || 'ruins';      // DG=xiong：换成第二个副本「凶水泽」（角色按 20 级算）
const mode = process.argv[2] || 'dg', who = process.argv[3] || 'all', N = +process.argv[4] || 10, detail = process.argv[5] === '1';
const list = who === 'all' ? CLS_LIST : [who];
function charAt(cls, lv, tal) {      // 这个等级上大概会有的装备：比等级低一档的绿装
  const ch = K.newChar('seal', 'human', cls, 't'); ch.lv = lv; ch.pot = 0;
  if (lv >= 2) for (const s of K.SLOTS) if (s !== 'trinket' && !(s === 'ring' && lv < 4) && !(s === 'head' && lv < 5)) ch.eq[s] = K.greenFor(cls, s, Math.max(0, K.tierOf(lv) - (lv >= 9 ? 0 : 1)));
  if (tal) { let go = true; while (go) { go = false; for (const t of K.TREE[cls][tal - 1].t) if (K.talAdd(ch, t.id)) go = true } }
  return ch;
}
if (mode === 'field') {
  const tests = [[1, ['wolf']], [3, ['boar']], [5, ['robber', 'xbow']], [7, ['shard', 'cboar']], [9, ['zealot', 'acolyte']]];
  for (const cls of list) for (const [lv, mobs] of tests) {
    let kills = 0, deaths = 0, tt = 0;
    for (let i = 0; i < N; i++) {
      const ch = charAt(cls, lv), A = ZONE.areas.find(a => a.mobs.indexOf(mobs[0]) >= 0), G = K.newField(K.charStats(ch), 'seal', 77 + i * 131, { auto: true, noev: false, at: [A.x, A.y] }); G.autoMob = mobs;
      for (let n = 0; n < 30 * 240; n++) { K.tickG(G); for (const e of G.ev) if (e.k === 'kill') kills++; else if (e.k === 'respawn') deaths++; G.ev.length = 0 } tt += 240;
    }
    console.log(`${CLS[cls].n} ${lv} 级 打 ${mobs.map(m => MOB[m].n).join('/')}：${(tt / kills).toFixed(1)} 秒一只，每 10 分钟死 ${(deaths / tt * 600).toFixed(1)} 次`);
  }
}
if (mode === 'dg') {
  for (const cls of list) {
    let win = 0, tsum = 0, dead = 0, wipes = 0, pd = 0; const st = [0, 0, 0, 0, 0], sd = [0, 0, 0, 0, 0], dps = {};
    for (let i = 0; i < N; i++) {
      const ch = K.testChar('seal', 'human', cls), G = K.newDungeon(K.dgStats(ch, DG), DG, 1000 + i * 7919, { auto: !process.env.LAZY }); let t0 = 0, d0 = 0, w = 0, n = 0; if (process.env.LAZY) G.input.hold[0] = 1;      // LAZY=1：玩家站着不动只按第一个技能，看电脑队友带不带得动
      while (G.state !== 'done' && n++ < 30 * 1500) {
        K.tickG(G);
        for (const e of G.ev) if (e.k === 'clear') { st[e.i] += G.t - t0; sd[e.i] += G.st.deaths - d0; if (detail) console.log(' ', cls, '关', e.i + 1, (G.t - t0).toFixed(0) + 's', '倒', G.st.deaths - d0, G.party.map(u => u.cls[0] + Math.round(u.hp / u.hpMax * 100)).join(' ')) }
        G.ev.length = 0;
        if (G.state === 'wipe') { w++; if (detail) console.log(' ', cls, '关', G.stageI + 1, '团灭', (G.t - t0).toFixed(0) + 's', G.units.filter(u => u.team === 1 && u.alive).map(u => u.mob + Math.round(u.hp / u.hpMax * 100)).join(' ')); if (w > 3) break; K.retryStage(G); t0 = G.t; d0 = G.st.deaths }
        else if (G.cleared && G.state === 'play') { K.nextStage(G); t0 = G.t; d0 = G.st.deaths }
      }
      if (G.result === 'win') { win++; tsum += G.t } dead += G.st.deaths; wipes += w; pd += G.player.taken > 0 && !G.player.alive ? 1 : 0;
      for (const u of G.party) dps[u.cls] = (dps[u.cls] || 0) + u.dmg / G.t;
    }
    console.log(`${K.DUNGEON[DG].n} · ${CLS[cls].n}：通关 ${win}/${N}，平均 ${(tsum / Math.max(1, win) / 60).toFixed(1)} 分钟，每趟倒 ${(dead / N).toFixed(1)} 人次，团灭 ${(wipes / N).toFixed(1)} 次`);
    console.log('   各关秒数', st.map(v => Math.round(v / N)).join(' / '), '｜各关倒人', sd.map(v => (v / N).toFixed(1)).join(' / '), '｜每秒伤害', Object.keys(dps).map(k => CLS[k].n + Math.round(dps[k] / N)).join(' '));
  }
}
if (mode === 'level') {
  for (const cls of list) {
    let seed = 99; K.setRnd(K.mkRng(4242));
    const ch = K.newChar('seal', 'human', cls, 't'); let G = K.newField(K.charStats(ch), 'seal', seed, { auto: true }), time = 0, kills = 0, deaths = 0, walk = 0; const log = [];
    const sync = () => K.refreshHero(G, K.charStats(ch));
    const camp = ZONE.camp.seal, tp = (x, y) => { const P = G.player; walk += K.len2(P.x - x, P.y - y) / P.spd; P.x = P.px = x; P.y = P.py = y; for (const e of G.units) if (e.team === 1 && e.alive && e.combat) K.mobReset(G, e) };
    const turnIn = () => { for (const Q of QUEST) if (K.qState(ch, Q) === 'ready') { const r = K.qTurnIn(ch, Q.id); log.push(`${Q.n} 交了 → ${ch.lv} 级，${Math.round((time + walk) / 60)} 分`) } for (const Q of QUEST) if (K.qState(ch, Q) === 'avail') { K.qAccept(ch, Q.id); if (K.qState(ch, Q) === 'ready') K.qTurnIn(ch, Q.id) } for (const Q of QUEST) if (K.qState(ch, Q) === 'avail') K.qAccept(ch, Q.id); K.equipBest(ch); K.sellJunk(ch); K.buyPot(ch, 10); let go = true; while (go) { go = false; for (const tr of K.TREE[cls]) for (const t of tr.t) if (!go && K.talAdd(ch, t.id)) go = true } sync() };
    turnIn(); let guard = 0;
    while (ch.lv < 10 && guard++ < 60) {
      const act = Object.keys(ch.q).map(id => K.QBY[id]).filter(Q => K.qState(ch, Q) === 'on'); if (!act.length) { tp(camp[0], camp[1]); turnIn(); if (!Object.keys(ch.q).length) { // 没任务了还没到 10 级：刷同级怪
          const A = ZONE.areas.filter(a => a.lv[0] <= ch.lv).pop(); G.autoMob = A.mobs; tp(A.x, A.y); const l0 = ch.lv; for (let n = 0; n < 30 * 3600 && ch.lv === l0; n++) step(); log.push(`刷怪 → ${ch.lv} 级，${Math.round((time + walk) / 60)} 分`); sync() } continue }
      const Q = act[0], o = Q.obj;
      if (o.k === 'relic') { tp(ZONE.relics[0][0], ZONE.relics[0][1]); K.qBump(ch, Q.id, 6); time += 90; continue }
      if (o.k === 'reach') { tp(ZONE.gate[0], ZONE.gate[1]); K.qBump(ch, Q.id); continue }
      if (o.k === 'boss') break;
      const w = K.qWhere(ch, Q); tp(w[0] + (o.k === 'elite' ? 150 : 0), w[1]); G.autoMob = o.k === 'elite' ? [o.mob] : o.mobs; let n = 0;
      while (K.qState(ch, Q) === 'on' && n++ < 30 * 1500) step();
      if (n >= 30 * 1500) { log.push(Q.n + ' 卡住了'); break }
    }
    function step() { K.tickG(G); time += K.TICK; for (const e of G.ev) { if (e.k === 'kill') { kills++; const l0 = ch.lv; K.onKill(ch, e, false); if (ch.lv !== l0) sync() } else if (e.k === 'respawn') deaths++ } G.ev.length = 0; G.player.pot = ch.pot = Math.min(ch.pot, G.player.pot) }
    console.log(`${CLS[cls].n}：${ch.lv} 级，打怪 ${kills} 只，战斗 ${Math.round(time / 60)} 分钟 + 赶路约 ${Math.round(walk / 60)} 分钟，死 ${deaths} 次，金币 ${ch.gold}，装等 ${K.charStats(ch).il}`);
    if (detail) console.log('   ' + log.join('\n   '));
  }
}
if (mode === 'hash') {
  const run = () => { const ch = K.testChar('seal', 'human', 'mage'), G = K.newDungeon(K.charStats(ch), 'ruins', 4242, { auto: true }); for (let n = 0; n < 30 * 120; n++) { K.tickG(G); G.ev.length = 0 } return K.fightHash(G) }; const a = run(), b = run(); console.log('同种子两遍指纹', a, b, a === b ? '一致' : '不一致！');
  for (const st of [2, 4, 5]) { const run2 = () => { const ch = K.testChar('seal', 'human', 'hunter'), G = K.newDungeon(K.dgStats(ch, 'xiong'), 'xiong', 977, { auto: true }); G.stageI = st - 2; K.nextStage(G); for (let n = 0; n < 30 * 90; n++) { K.tickG(G); G.ev.length = 0 } return K.fightHash(G) }; const x = run2(), y = run2(); console.log('凶水泽第 ' + st + ' 关同种子两遍', x, y, x === y ? '一致' : '不一致！') }
  const runF = () => { const ch = K.newChar('seal', 'human', 'hunter', 't'), G = K.newField(K.charStats(ch), 'seal', 7, { auto: true }); for (let n = 0; n < 30 * 120; n++) { K.tickG(G); G.ev.length = 0 } return K.fightHash(G) }; const c = runF(), d = runF(); console.log('野外同种子两遍', c, d, c === d ? '一致' : '不一致！');
}
