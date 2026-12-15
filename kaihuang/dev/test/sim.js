// 自动打：node test/sim.js field|dg|level|hash [职业|all] [局数] [详情 1]
//   field：每个职业在几个等级上单刷同级怪，看多久杀一只、掉多少血、会不会死（四张图都跑；ZONE=wastes / marsh / youshan / zhuolu 只跑一张）
//   dg   ：10 级一身绿装进星陨遗迹，玩家的角色也交给电脑打，看通关率、时长、倒几个人（DG=xiong 换成凶水泽、DG=xuangong 换成黑水玄宫、DG=tiangui 换成北极天柜、DG=tianqing 换成第二个团本天倾墟（40 级一身幽都狱紫装，GEAR=blue 换成一身蓝装），LAZY=1 玩家站着不动）
//   level：从 1 级做任务做到满级（40 级），一天一天地过：当天打怪的足额经验拿满就收工，第二天接着来。
//          看每个职业 1→10、10→20、20→30、30→40 级各打了多少怪、战斗多少分钟、死几次、用了几天。
//          IDLE=小时 每天离线挂机几小时（默认 12，0 是不挂机）；TO=级数 练到几级停；TAL=old 天赋按三系的先后顺序点（默认先点输出那一系）
//          刷怪、做杀怪任务照游戏里的自动战斗只在那一片打，从营地那边的边上走进去（ENTER=center：原来的办法，直接落在区域正中）
const K = require('./load.js'), { CLS, CLS_LIST, MOB, QUEST } = K;
const DG = process.env.DG || 'ruins';      // DG=xiong：换成第二个副本「凶水泽」（角色按 20 级算）；DG=youdu：十人团本「幽都狱」（30 级）；DG=liubo：第四个小副本「流波海墟」（34 级）
const mode = process.argv[2] || 'dg', who = process.argv[3] || 'all', N = +process.argv[4] || 10, detail = process.argv[5] === '1';
const list = who === 'all' ? CLS_LIST : [who];
/* 练级时怎么点天赋：先把输出那一系点满，再点别的；新学的技能要是把主要的输出技能顶掉了，就换回来 */
function talOrder(cls) { const tr = K.TREE[cls].map((t, i) => i); if (process.env.TAL === 'old') return tr; const d = tr.find(i => K.TREE[cls][i].role === 'dps'); return d === undefined ? tr : [d].concat(tr.filter(i => i !== d)) }
function spendTal(ch) {
  const main = CLS[ch.cls].sk[0]; let go = true;
  while (go) { go = false; for (const ti of talOrder(ch.cls)) for (const t of K.TREE[ch.cls][ti].t) if (!go && K.talAdd(ch, t.id)) { go = true; if (ch.bar.indexOf(main) < 0) K.barSwap(ch, ch.bar.indexOf(t.learn), main) } }
}
function charAt(cls, lv, tal) {      // 这个等级上大概会有的装备：比等级低一档的绿装
  const ch = K.newChar('seal', 'human', cls, 't'); ch.lv = lv; ch.pot = 0;
  if (lv >= 2) for (const s of K.SLOTS) if (s !== 'trinket' && !(s === 'ring' && lv < 4) && !(s === 'head' && lv < 5)) ch.eq[s] = K.greenFor(cls, s, Math.max(0, K.tierOf(lv) - (lv >= 9 && lv <= 10 ? 0 : 1)));
  if (tal === 'lv') spendTal(ch); else if (tal) { let go = true; while (go) { go = false; for (const t of K.TREE[cls][tal - 1].t) if (K.talAdd(ch, t.id)) go = true } }
  return ch;
}
if (mode === 'field') {
  // 青岚泽、幽都山的几档带着这个等级该有的天赋（先点输出系）；陨星荒原照旧不点天赋，跟以前的结果好比
  const tests = [['wastes', 1, ['wolf']], ['wastes', 3, ['boar']], ['wastes', 5, ['robber', 'xbow']], ['wastes', 7, ['shard', 'cboar']], ['wastes', 9, ['zealot', 'acolyte']],
    ['marsh', 10, ['chiru', 'luoyu', 'guanguan']], ['marsh', 11, ['geyu', 'ranyi', 'jiegou']], ['marsh', 13, ['fuzhu', 'lushu', 'xianyang']], ['marsh', 15, ['lei', 'zhujian', 'youyan', 'jufu']], ['marsh', 16, ['zhubie', 'heluo', 'shuima', 'lingyu']], ['marsh', 18, ['changshe', 'feiyi', 'xuanshe', 'yu']],
    ['youshan', 20, ['ershu', 'xuanhu', 'min'], 'snowW'], ['youshan', 21, ['xixi', 'min', 'ershu'], 'black'], ['youshan', 23, ['huan', 'xuanhu', 'yiji'], 'pine'], ['youshan', 24, ['yiji', 'chishu', 'min'], 'fire'], ['youshan', 26, ['jiaochong', 'qique', 'ershu'], 'hive'], ['youshan', 28, ['xuanbao', 'huan', 'xuanhu'], 'leop'],
    ['zhuolu', 30, ['kuju', 'zhuisuan', 'yejuru'], 'warW'], ['zhuolu', 31, ['shuzao', 'toujufu', 'jiaxing'], 'trench'], ['zhuolu', 33, ['chebing', 'haozhu', 'mingdi'], 'drum'], ['zhuolu', 34, ['yaling', 'leibie', 'langge'], 'coast'], ['zhuolu', 36, ['zhongqi', 'zhongyu', 'hanfei', 'cihao'], 'mound'], ['zhuolu', 38, ['silou', 'chimeng', 'jiajiao'], 'fort']].filter(t => !process.env.ZONE || process.env.ZONE === t[0]);
  for (const cls of list) for (const [zid, lv, mobs, aid] of tests) {
    let kills = 0, deaths = 0, tt = 0;
    for (let i = 0; i < N; i++) {
      const ch = charAt(cls, lv, zid !== 'wastes' ? 'lv' : 0), A = K.ZONES[zid].areas.find(a => aid ? a.id === aid : a.mobs.indexOf(mobs[0]) >= 0), G = K.newField(K.charStats(ch), 'seal', 77 + i * 131, { auto: true, noev: false, at: [A.x, A.y], zone: zid }); G.autoMob = mobs;
      for (let n = 0; n < 30 * 240; n++) { K.tickG(G); for (const e of G.ev) if (e.k === 'kill') kills++; else if (e.k === 'respawn') deaths++; G.ev.length = 0 } tt += 240;
    }
    console.log(`${CLS[cls].n} ${lv} 级 ${K.ZONES[zid].n} 打 ${mobs.map(m => MOB[m].n).join('/')}：${(tt / kills).toFixed(1)} 秒一只，每 10 分钟死 ${(deaths / tt * 600).toFixed(1)} 次`);
  }
}
if (mode === 'dg') {
  const mkCh = cls => K.DUNGEON[DG].gearIl ? K.gearChar('seal', cls, process.env.GEAR || 'purple') : K.testChar('seal', 'human', cls);      // 天倾墟：40 级一身幽都狱紫装（GEAR=blue 换成一身蓝装）
  for (const cls of list) {
    let win = 0, tsum = 0, dead = 0, wipes = 0, pd = 0; const nS = K.DUNGEON[DG].stages.length, st = Array(nS).fill(0), sd = Array(nS).fill(0), dps = {};
    for (let i = 0; i < N; i++) {
      const ch = mkCh(cls), G = K.newDungeon(K.dgStats(ch, DG), DG, 1000 + i * 7919, { auto: !process.env.LAZY, lead: process.env.LAZY ? 1 : 0 }); let t0 = 0, d0 = 0, w = 0, n = 0; if (process.env.LAZY) G.input.hold[0] = 1;      // LAZY=1：玩家站着不动只按第一个技能，看电脑队友带不带得动
      while (G.state !== 'done' && n++ < 30 * (K.DUNGEON[DG].raid ? 4800 : 1500)) {
        if (process.env.LAZY && G.big) K.raidLazy(G);      // 大地图：站着不动的玩家不打的时候跟着走
        K.tickG(G);
        for (const e of G.ev) if (e.k === 'clear') { st[e.i] += G.t - t0; sd[e.i] += G.st.deaths - d0; if (G.big) { t0 = G.t; d0 = G.st.deaths } if (detail) console.log(' ', cls, '关', e.i + 1, (G.t - t0).toFixed(0) + 's', '倒', G.st.deaths - d0, G.party.map(u => u.cls[0] + Math.round(u.hp / u.hpMax * 100)).join(' ')) }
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
  const TO = +process.env.TO || K.LV_CAP, IDLE_H = process.env.IDLE === undefined ? 12 : +process.env.IDLE; let sum = [];
  for (const cls of list) {
    let seed = 99; K.setRnd(K.mkRng(4242));
    const ch = K.newChar('seal', 'human', cls, 't'); let zid = 'wastes', G = K.newField(K.charStats(ch), 'seal', seed, { auto: true, zone: zid }), time = 0, kills = 0, deaths = 0, walk = 0, day = 1, stuck = ''; const marks = {}; const log = [];
    const Z = () => K.ZONES[zid], camp = () => Z().camp.seal, mins = () => Math.round((time + walk) / 60);
    const sync = () => K.refreshHero(G, K.charStats(ch));
    const tp = (x, y) => { const P = G.player; walk += K.len2(P.x - x, P.y - y) / P.spd; P.x = P.px = x; P.y = P.py = y; for (const e of G.units) if (e.team === 1 && e.alive && e.combat) K.mobReset(G, e) };
    const here = Q => K.qZone(Q) === zid;
    const turnIn = () => {
      for (const Q of QUEST) if (here(Q) && K.qState(ch, Q) === 'ready') { K.qTurnIn(ch, Q.id); log.push(`第 ${day} 天　${Q.n} 交了 → ${ch.lv} 级，${mins()} 分`) }
      for (const Q of QUEST) if (here(Q) && K.qState(ch, Q) === 'avail') { K.qAccept(ch, Q.id); if (K.qState(ch, Q) === 'ready') K.qTurnIn(ch, Q.id) }
      for (const Q of QUEST) if (here(Q) && K.qState(ch, Q) === 'avail') K.qAccept(ch, Q.id);
      K.equipBest(ch); K.sellJunk(ch); K.buyPot(ch, 10); spendTal(ch); sync(); mark();
    };
    const mark = () => { for (let L = 10; L < K.LV_CAP; L += 10) if (!marks[L] && ch.lv >= L) marks[L] = { kills, time, walk, deaths, day } };      // 每到 10、20、30 级记一下，分段报
    const capped = () => ch.day.xp >= K.dayXp(ch.lv);
    /* 当天的足额经验拿满了就收工：过一夜（离线挂机 IDLE 小时），第二天接着来 */
    const nextDay = () => { day++; ch.day.xp = 0; if (IDLE_H > 0) { ch.last = Date.now() - IDLE_H * 3600e3; const r = K.idleCalc(ch, Date.now()); K.equipBest(ch); spendTal(ch); sync(); mark(); if (detail && r) log.push(`　　过夜挂机 ${IDLE_H} 小时：经验 +${r.xp}${r.up ? '，升到 ' + ch.lv + ' 级' : ''}`) } log.push(`—— 第 ${day} 天（${ch.lv} 级）——`) };
    const goZone = id => { zid = id; G = K.newField(K.charStats(ch), 'seal', ++seed, { auto: true, zone: id }); walk += 20; log.push(`第 ${day} 天　去 ${Z().n}（${ch.lv} 级，${mins()} 分）`) };
    /* 刷怪、做杀怪任务时照游戏里的自动战斗来：只在那一片打（G.autoOpt），不会跑去别的区域打同一种的低级怪（幽都山几种妖物在好几片都有） */
    const aim = (A, mobs) => { G.autoMob = mobs; G.autoOpt = { ax: A.x, ay: A.y, r: A.r + 120, mobs, hold: false } };
    const areaFor = o => { let As = Z().areas.filter(A => A.mobs.some(m => o.mobs.indexOf(m) >= 0) && (!o.at || A.id.indexOf(o.at) === 0)); if (!As.length) As = Z().areas; const sc = A => Math.abs((A.lv[0] + A.lv[1]) / 2 - ch.lv) + (A.lv[0] > ch.lv + 1 ? 5 : 0); return As.slice().sort((x, y) => sc(x) - sc(y))[0] };
    /* 进一片区域：从营地那边的边上走进去（ENTER=center 是原来的办法：直接落在区域正中，一下子惊动好几窝） */
    const enter = A => { if (process.env.ENTER === 'center') return [A.x, A.y]; const cp = camp(), dx = cp[0] - A.x, dy = cp[1] - A.y, l = Math.hypot(dx, dy) || 1; return [A.x + dx / l * A.r * .85, A.y + dy / l * A.r * .85] };
    const doing = () => Object.keys(ch.q).map(id => K.QBY[id]).filter(Q => here(Q) && K.qState(ch, Q) === 'on' && Q.obj.k !== 'boss');
    turnIn(); let guard = 0;
    while (ch.lv < TO && guard++ < 600) {
      if (capped()) nextDay();
      let act = doing(); if (!act.length) { tp(camp()[0], camp()[1]); turnIn(); act = doing() }
      if (!act.length) {
        const nz = K.zoneFor(ch); if (nz !== zid) { goZone(nz); turnIn(); continue }      // 等级够了、这张图的事办完了：去下一张
        // 手上没任务：找一片跟自己等级差不多的怪刷，刷到升级或者今天的足额经验拿满
        const As = Z().areas.filter(a => a.lv[0] <= ch.lv && a.lv[1] <= ch.lv + 1), A = As.length ? As[As.length - 1] : Z().areas.filter(a => a.lv[0] <= ch.lv).pop() || Z().areas[0];
        aim(A, A.mobs); tp(...enter(A)); const l0 = ch.lv; for (let n = 0; n < 30 * 3600 && ch.lv === l0 && !capped(); n++) step(); if (ch.lv !== l0) { log.push(`第 ${day} 天　在${A.n}刷怪 → ${ch.lv} 级，${mins()} 分`); spendTal(ch) } sync(); mark(); continue }
      const Q = act[0], o = Q.obj;
      if (o.k === 'relic') { tp(Z().relics[0][0], Z().relics[0][1]); K.qBump(ch, Q.id, K.qNeed(Q)); time += 90; continue }
      if (o.k === 'reach') { const w = K.qWhere(ch, Q); tp(w[0], w[1]); K.qBump(ch, Q.id); continue }
      let n = 0; if (o.k === 'elite') { const w = K.qWhere(ch, Q); tp(w[0] + 150, w[1]); G.autoOpt = null; G.autoMob = [o.mob] } else { const A = areaFor(o); aim(A, o.mobs); tp(...enter(A)) }
      while (K.qState(ch, Q) === 'on' && n++ < 30 * 1500) step();
      if (n >= 30 * 1500) { stuck = Q.n; log.push(Q.n + ' 卡住了'); break }
    }
    function step() { K.tickG(G); time += K.TICK; for (const e of G.ev) { if (e.k === 'kill') { kills++; const l0 = ch.lv; K.onKill(ch, e, false); if (ch.lv !== l0) { spendTal(ch); sync(); mark() } } else if (e.k === 'respawn') deaths++ } G.ev.length = 0; G.player.pot = ch.pot = Math.min(ch.pot, G.player.pot) }
    const now = { kills, time, walk, deaths, day }, st = K.charStats(ch), z0 = { kills: 0, time: 0, walk: 0, deaths: 0, day: 1 }, seg = (x, y) => `${y.day - x.day + 1} 天，打怪 ${y.kills - x.kills} 只，战斗 ${Math.round((y.time - x.time) / 60)} 分钟，死 ${y.deaths - x.deaths} 次`;
    const pts = [[1, z0]]; for (let L = 10; L < K.LV_CAP; L += 10) if (marks[L]) pts.push([L, marks[L]]); pts.push([ch.lv, now]);
    console.log(`${CLS[cls].n}：${ch.lv} 级${stuck ? '（卡在「' + stuck + '」）' : ''}，共 ${day} 天，打怪 ${kills} 只，战斗 ${Math.round(time / 60)} 分钟 + 赶路约 ${Math.round(walk / 60)} 分钟，死 ${deaths} 次，金币 ${ch.gold}，装等 ${st.il}`);
    console.log('   ' + pts.slice(1).map((p, i) => `${pts[i][0]}→${p[0]} 级：${i === 0 ? `${p[1].day} 天，打怪 ${p[1].kills} 只，战斗 ${Math.round(p[1].time / 60)} 分钟，死 ${p[1].deaths} 次` : seg(pts[i][1], p[1])}`).filter((t, i) => pts[i + 1][0] > pts[i][0]).join('｜'));
    const sg = (x, y) => [y.day - x.day + 1, y.kills - x.kills, Math.round((y.time - x.time) / 60), y.deaths - x.deaths]; sum.push(pts.slice(2).map((p, i) => [pts[i + 1][0] + '→' + p[0], sg(pts[i + 1][1], p[1])]));
    if (detail) console.log('   ' + log.join('\n   '));
  }
  if (sum.length > 1) { const segs = {}; for (const one of sum) for (const [nm, v] of one) (segs[nm] || (segs[nm] = [])).push(v);
    for (const nm in segs) { const L = segs[nm], avg = k => L.reduce((t, v) => t + v[k], 0) / L.length; console.log(`${nm} 级平均（${L.length} 个职业）：${avg(0).toFixed(1)} 天，打怪 ${Math.round(avg(1))} 只，战斗 ${Math.round(avg(2))} 分钟，死 ${avg(3).toFixed(1)} 次（每天离线挂机 ${IDLE_H} 小时）`) } }
}
if (mode === 'elite') {
  // 青岚泽、幽都山的精英（ZONE=marsh 或 ZONE=youshan 只跑一张）：每个职业在接任务的那个等级上单挑（带 10 瓶药水），看几趟能打赢、多久、中间死几次
  const ezs = ['marsh', 'youshan', 'zhuolu'].filter(z => !process.env.ZONE || process.env.ZONE === z);
  for (const cls of list) { const out = [];
    for (const zid of ezs) for (const e of K.ZONES[zid].elites) { let win = 0, tsum = 0, deaths = 0; const use = {};
      for (let i = 0; i < N; i++) { const ch = charAt(cls, e.lv, 'lv'); ch.pot = 10; const G = K.newField(K.charStats(ch), 'seal', 500 + i * 37, { auto: true, at: [e.x + 150, e.y], zone: zid }); G.autoMob = [e.mob]; let done = 0, n = 0;
        for (; n < 30 * 400 && !done; n++) { K.tickG(G); for (const v of G.ev) if (v.k === 'kill' && v.mob === e.mob) done = 1; else if (v.k === 'respawn') deaths++; else if ((v.k === 'mcast' || v.k === 'tele') && v.n) use[v.n] = (use[v.n] || 0) + 1; G.ev.length = 0 }
        if (done) { win++; tsum += n / 30 } }
      out.push(`${MOB[e.mob].n}（${e.lv} 级）赢 ${win}/${N}，${win ? Math.round(tsum / win) : '—'} 秒，死 ${deaths} 次，每趟出招 ${Object.keys(use).map(k => k + ' ' + (use[k] / N).toFixed(1)).join('、') || '—'}`) }
    console.log(`${CLS[cls].n}：` + out.join('｜')) }
}
if (mode === 'hash') {
  const run = () => { const ch = K.testChar('seal', 'human', 'mage'), G = K.newDungeon(K.charStats(ch), 'ruins', 4242, { auto: true }); for (let n = 0; n < 30 * 120; n++) { K.tickG(G); G.ev.length = 0 } return K.fightHash(G) }; const a = run(), b = run(); console.log('同种子两遍指纹', a, b, a === b ? '一致' : '不一致！');
  for (const st of [2, 4, 5]) { const run2 = () => { const ch = K.testChar('seal', 'human', 'hunter'), G = K.newDungeon(K.dgStats(ch, 'xiong'), 'xiong', 977, { auto: true }); G.stageI = st - 2; K.nextStage(G); for (let n = 0; n < 30 * 90; n++) { K.tickG(G); G.ev.length = 0 } return K.fightHash(G) }; const x = run2(), y = run2(); console.log('凶水泽第 ' + st + ' 关同种子两遍', x, y, x === y ? '一致' : '不一致！') }
  for (const sec of [90, 420]) { const run3 = () => { const ch = K.testChar('seal', 'human', 'rogue'), G = K.newDungeon(K.dgStats(ch, 'youdu'), 'youdu', 1977, { auto: true }); for (let n = 0; n < 30 * sec; n++) { K.tickG(G); G.ev.length = 0; if (G.state === 'wipe') K.retryStage(G) } return K.fightHash(G) }; const x = run3(), y = run3(); console.log('幽都狱（大地图）跑 ' + sec + ' 秒同种子两遍', x, y, x === y ? '一致' : '不一致！') }      // 十人团本
  for (const b of ['t_tuo', 't_lei', 't_yong', 't_taotie']) { const done = K.RAID_BOSS.slice(0, K.RAID_BOSS.indexOf(b)), run4 = () => { const ch = K.testChar('seal', 'human', 'priest'), G = K.newDungeon(K.dgStats(ch, 'youdu'), 'youdu', 2026, { auto: true, done }), B = G.units.find(e => e.mob === b), A = B.arena; G.party.forEach((u, i) => { u.x = u.px = A.x + (i % 5 - 2) * 45; u.y = u.py = A.y + A.r - 150 + Math.floor(i / 5) * 40 }); for (let n = 0; n < 30 * 240; n++) { K.tickG(G); G.ev.length = 0; if (G.state === 'wipe') K.retryStage(G) } return K.fightHash(G) }, x = run4(), y = run4(); console.log('幽都狱（大地图）从「' + K.MOB[b].n + '」打 240 秒同种子两遍', x, y, x === y ? '一致' : '不一致！') }      /* 第二步的三个新首领和饕餮的三个阶段（乙） */
  for (const st of [2, 4, 5]) { const run3 = () => { const ch = K.testChar('seal', 'human', 'priest'), G = K.newDungeon(K.dgStats(ch, 'xuangong'), 'xuangong', 2611, { auto: true }); G.stageI = st - 2; K.nextStage(G); for (let n = 0; n < 30 * 90; n++) { K.tickG(G); G.ev.length = 0 } return K.fightHash(G) }; const x = run3(), y = run3(); console.log('黑水玄宫第 ' + st + ' 关同种子两遍', x, y, x === y ? '一致' : '不一致！') }      // 第三个小副本（辛）
  for (const st of [2, 4, 5]) { const run4 = () => { const ch = K.testChar('seal', 'human', 'mage'), G = K.newDungeon(K.dgStats(ch, 'liubo'), 'liubo', 3407, { auto: true }); G.stageI = st - 2; K.nextStage(G); for (let n = 0; n < 30 * 90; n++) { K.tickG(G); G.ev.length = 0 } return K.fightHash(G) }; const x = run4(), y = run4(); console.log('流波海墟第 ' + st + ' 关同种子两遍', x, y, x === y ? '一致' : '不一致！') }      // 第四个小副本
  /* 乙 2026-12-15「犯错的代价」（24_cost.js）以后这几行的指纹跟着变了（同种子两遍照样一致）：凶水泽第 5 关 3021660543、黑水玄宫第 2 关 3077010309、第 5 关 3509025443、流波海墟第 4 关 3682749548；别的副本、野外、竞技场、团本不变 */
  /* 乙 2026-12-15「电脑队友也点天赋」（24_bottal.js）以后，副本、团本的每一行指纹都变了（同种子两遍照样一致）：电脑队友有了天赋（技能栏、出手、伤害、治疗都换了），
     怪血乘 DG_TALK、打在电脑队友身上的乘 DG_TALD。新的：星陨遗迹 3328281416；凶水泽第 2 / 4 / 5 关 103067101、4228619081、2097737309；
     幽都狱跑 90 / 420 秒 2199335077、735166335，从鼍 / 鸓 / 颙 / 饕餮打 1500927672、3532238607、3185638466、1770852204；黑水玄宫第 2 / 4 / 5 关 1086804146、890486976、1201379；
     流波海墟第 2 / 4 / 5 关 4048077795、3375804204、1073716724；北极天柜第 1–5 关 1427354470、971020672、479001685、2340196681、4078440441；天倾墟跑 90 / 300 秒 1421570872、803496527。
     野外 2345285917 不变；竞技场、战场不走这里（它们的电脑本来就点天赋）。setBotTal(0) 关掉就回到原来的指纹 */
  for (const st of [1, 2, 3, 4, 5]) { const run5 = () => { const ch = K.testChar('seal', 'human', 'hunter'), G = K.newDungeon(K.dgStats(ch, 'tiangui'), 'tiangui', 4013, { auto: true }); G.stageI = st - 2; K.nextStage(G); for (let n = 0; n < 30 * 100; n++) { K.tickG(G); G.ev.length = 0 } return K.fightHash(G) }; const x = run5(), y = run5(); console.log('北极天柜第 ' + st + ' 关同种子两遍', x, y, x === y ? '一致' : '不一致！') }      // 第五个小副本（寅）
  for (const sec of [90, 300]) { const run6 = () => { const ch = K.gearChar('seal', 'warrior', 'purple'), G = K.newDungeon(K.charStats(ch), 'tianqing', 5101, { auto: true }); for (let n = 0; n < 30 * sec; n++) { K.tickG(G); G.ev.length = 0; if (G.state === 'wipe') K.retryStage(G) } return K.fightHash(G) }; const x = run6(), y = run6(); console.log('天倾墟（大地图）跑 ' + sec + ' 秒同种子两遍', x, y, x === y ? '一致' : '不一致！') }      // 第二个团本（寅）
  const runF = () => { const ch = K.newChar('seal', 'human', 'hunter', 't'), G = K.newField(K.charStats(ch), 'seal', 7, { auto: true }); for (let n = 0; n < 30 * 120; n++) { K.tickG(G); G.ev.length = 0 } return K.fightHash(G) }; const c = runF(), d = runF(); console.log('野外同种子两遍', c, d, c === d ? '一致' : '不一致！');
}
