// 十八套天赋各跑几趟副本（玩家交给电脑打）：位置、通关、玩家自己的每秒伤害 / 治疗。node test/builds.js [趟数=2] [职业]；DG=xiong 换副本
//   LV=20：20 级的点法（19 点：主修那一系从上往下点到底），进凶水泽
//   LV=30：30 级的点法（29 点：主修那一系点满 22 点，剩下 7 点从上往下点副系），进「凶水泽放大到 30 级」（团本还没合进来，先拿它代替）
//   LV=40：满级的点法（39 点：主修点满 22 点，副系 17 点），进十人团本「幽都狱」（40 级）。
//   LV 不写就是原来的 10 级（9 点）。副系：主修是输出就挑另一个输出系，不然挑下一系（见 sub）。
//   角色的强度和血量都按副本等级的等级系数从 10 级一身绿装放大（跟 test/load.js 的 dgStats 一样），怪和电脑队友也按副本等级算。
const K = require('./load.js'), N = +process.argv[2] || 2, only = process.argv[3];
const LV = +process.env.LV || 10;
K.DUNGEON.xiong30 = Object.assign({}, K.DUNGEON.xiong, { lv: 30, n: '凶水泽（放大到 30 级）' });
const DG = process.env.DG || (LV >= 40 ? 'youdu' : LV >= 30 ? 'xiong30' : LV >= 20 ? 'xiong' : 'ruins');      // DG=xiong：换成第二个副本「凶水泽」
function fill(ch, ti) { for (const t of K.TREE[ch.cls][ti].t) for (let i = 0; i < t.max; i++) K.talAdd(ch, t.id) }      // 这一系从上往下点（点数用完为止）
function build(ch, ti) {
  if (LV <= 10) { const T = K.TREE[ch.cls]; for (const t of T[ti].t) for (let i = 0; i < t.max; i++) K.talAdd(ch, t.id); const o = T[(ti + 1) % 3].t[0]; while (K.talLeft(ch) > 0 && K.talAdd(ch, o.id)); return }
  fill(ch, ti); fill(ch, sub(ch.cls, ti));
}
/* 副系：主修是输出就挑另一个输出系（战士破阵 ↔ 狂澜；猎人、刺客、法师按顺序挑下一系），别的挑下一系 */
const SUB = { rogue: { 0: 2 }, mage: { 0: 2 } };      // 例外：奇袭的副系挑影遁（淬毒的毒在奇袭的技能栏上被招牌顶掉了）；炎的副系挑雷（冰系的碎冰要冰刺，炎的技能栏上没有）
function sub(cls, ti) { if (SUB[cls] && SUB[cls][ti] !== undefined) return SUB[cls][ti]; const T = K.TREE[cls], r = T[ti].role || 'dps'; for (let k = 1; k < 3; k++) { const j = (ti + k) % 3; if ((T[j].role || 'dps') === r) return j } return (ti + 1) % 3 }
const sum = { dps: [], heal: [] }; let fails = 0;
for (const cls of K.CLS_LIST) {
  if (only && cls !== only) continue;
  for (let ti = -1; ti < 3; ti++) {
    let wins = 0, dps = 0, hps = 0, T = 0, deaths = 0, role = '', top = 0, pts = '';
    for (let i = 0; i < N; i++) {
      const ch = K.testChar('seal', 'human', cls); ch.lv = LV; if (ti >= 0) build(ch, ti);
      pts = K.TREE[cls].map((t, j) => Object.keys(ch.tal).filter(id => K.TAL[id].tree === j).reduce((a, id) => a + ch.tal[id], 0)).join('/');
      const st = K.dgStats(Object.assign({}, ch, { lv: 10 }), DG); role = st.role;
      const G = K.newDungeon(st, DG, 300 + i * 613, { auto: true });
      for (let n = 0; n < 30 * 60 * 20 && G.state !== 'done'; n++) { K.tickG(G); G.ev.length = 0; if (G.state === 'wipe') { deaths += 5; K.retryStage(G) } if (G.cleared && G.state === 'play') K.nextStage(G) }
      if (G.state === 'done') wins++; const P = G.player; dps += P.dmg / G.t; hps += P.heal / G.t; T += G.t; deaths += G.st.deaths; top += Math.max(...G.party.filter(u => u !== P).map(u => u.dmg / G.t));
    }
    if (wins < N) fails++;
    const nm = K.CLS[cls].n + ' ' + (ti < 0 ? '不点天赋' : K.TREE[cls][ti].n);
    if (ti >= 0 && role === 'dps') sum.dps.push([nm, dps / N]); if (ti >= 0 && role === 'heal') sum.heal.push([nm, hps / N]);
    console.log(nm.padEnd(10, '　') + ' 点数 ' + (ti < 0 ? '0/0/0' : pts).padEnd(8) + ' 位置 ' + role.padEnd(4) + ' 通关 ' + wins + '/' + N + '  ' + (T / N / 60).toFixed(1) + ' 分  倒 ' + (deaths / N).toFixed(1) + '  自己每秒伤害 ' + Math.round(dps / N) + '  每秒治疗 ' + Math.round(hps / N) + '  队友最高 ' + Math.round(top / N));
  }
}
if (!only && sum.dps.length) {
  const v = sum.dps.map(x => x[1]), lo = Math.min(...v), hi = Math.max(...v), avg = v.reduce((a, b) => a + b, 0) / v.length;
  console.log(K.DUNGEON[DG].n + '（' + LV + ' 级点法）输出系 ' + v.length + ' 套：每秒伤害 ' + Math.round(lo) + '～' + Math.round(hi) + '，平均 ' + Math.round(avg) + '，最高比最低多 ' + Math.round((hi / lo - 1) * 100) + '%（' + sum.dps.find(x => x[1] === lo)[0] + ' / ' + sum.dps.find(x => x[1] === hi)[0] + '）；没全通的 ' + fails + ' 套');
}
