/* ================= 九只异兽：类型、天赋、三个招 =================
   sh 是招式的范围（见 grid.js 的 SHAPES）；mul 是倍率；cd 是冷却；add/pre/self 是挂状态；fx 是自己写的效果。
   天赋 tal 里的钩子：start 开场、turn 轮到自己、guard+share 替人挡、aura 同列减伤、block 挡贯穿、dmg 增伤、crit 必暴、spread 火蔓延。 */
const KITS = {
  xuangui: { ty: 'dun', spd: 86,
    tal: { n: '负山', d: '站在谁的正前面，就替谁挡下四成伤害。', guard: (p, d) => p.col === d.col && p.row < d.row, share: .4 },
    mv: [{ n: '啄', sh: 'one', mul: 1, d: '打正对面那一列最前面的。' },
      { n: '判木声', sh: 'self', cd: 3, d: '嘲讽：敌人的单体招式只能打它。自己得一层盾。', ok: (X, u) => !u.st.taunt, fx(X, u) { X.addSt(u, u, 'taunt', 2); X.shield(u, u, u.maxhp * .2); } },
      { n: '玄甲', sh: 'allies', d: '全队各得一层盾；自己竖起反伤，谁打它谁挨三成。', fx(X, u, ts) { for (const p of ts) X.shield(u, p, u.maxhp * .16); X.addSt(u, u, 'thorn', 2); } }] },
  luwu: { ty: 'dun', spd: 92,
    tal: { n: '司九部', d: '守住自己这一列：敌人的「贯穿」打到它就停，这一列的队友少受两成伤害。', block: true, aura: (p, d) => p !== d && p.col === d.col ? .8 : 1 },
    mv: [{ n: '虎爪', sh: 'one', mul: 1.05, d: '打正对面那一列最前面的。' },
      { n: '九尾扫', sh: 'row', cd: 3, mul: .75, add: { brk: 2 }, d: '横扫一排，全部破甲。' },
      { n: '昆仑镇', sh: 'all', d: '敌方全体受伤，最前一排眩晕；自己回两成气血。', fx(X, u, ts) { const fr = Math.min(...ts.map(v => v.row)); for (const d of ts) { X.hit(u, d, .5, { ult: 1 }); if (d.row === fr) X.addSt(u, d, 'stun', 1); } X.heal(u, u, u.maxhp * .2); } }] },
  zheng: { ty: 'zhan', spd: 108,
    tal: { n: '击石', d: '打破甲的敌人必定暴击。', crit: (a, d) => !!d.st.brk },
    mv: [{ n: '角撞', sh: 'one', mul: 1.1, d: '打正对面那一列最前面的。' },
      { n: '五尾扫', sh: 'row', cd: 2, mul: .8, d: '横扫一排。' },
      { n: '裂石', sh: 'col', mul: 1.5, pre: { brk: 2 }, d: '贯穿一整列，先破甲再打。' }] },
  qiongqi: { ty: 'zhan', spd: 104,
    tal: { n: '惩善', d: '打身上有盾、嘲讽或者攻击提高的敌人，伤害多五成。', dmg: (a, d) => d.shield > 0 || d.st.up || d.st.taunt ? 1.5 : 1 },
    mv: [{ n: '獆咬', sh: 'one', mul: 1.15, d: '打正对面那一列最前面的。' },
      { n: '蝟毛', sh: 'row', cd: 3, mul: .7, self: { thorn: 2 }, d: '横扫一排；竖起蝟毛，谁打它谁挨三成。' },
      { n: '食人', sh: 'low', d: '扑向血最少的敌人；咬死了，立刻再出手一次。', fx(X, u, ts) { const d = ts[0]; X.hit(u, d, 2.6, { ult: 1 }); if (d && !d.alive) u.f.again = 1; } }] },
  gudiao: { ty: 'xi', spd: 122,
    tal: { n: '俯冲', d: '开场抢先出手，第一下必定暴击。', start(X, u) { u.av *= .2; u.f.dive = 1; } },
    mv: [{ n: '钩喙', sh: 'back', mul: 1, d: '越过前排，打最后一排。' },
      { n: '婴啼', sh: 'backrow', cd: 3, mul: .7, add: { down: 2 }, d: '最后一排全体受伤，攻击降低。' },
      { n: '攫食', sh: 'low', d: '专打血最少的；目标气血不到三成时伤害翻倍。', fx(X, u, ts) { const d = ts[0]; if (d) X.hit(u, d, d.hp / d.maxhp < .3 ? 4.2 : 2.1, { ult: 1 }); } }] },
  bifang: { ty: 'she', spd: 106,
    tal: { n: '讹火', d: '烧着的敌人倒下时，火蔓延到它那一排的其他敌人。', spread: true },
    mv: [{ n: '火羽', sh: 'one', mul: .95, add: { burn: 2 }, d: '打正对面那一列最前面的，点着它。' },
      { n: '一足点火', sh: 'col', cd: 2, mul: .85, add: { burn: 2 }, d: '贯穿一整列，全部点着。' },
      { n: '焚邑', sh: 'all', d: '敌方全体受伤；已经烧着的多受八成。', fx(X, u, ts) { for (const d of ts) X.hit(u, d, d.st.burn ? .99 : .55, { ult: 1 }); } }] },
  jiuwei: { ty: 'kong', spd: 115,
    tal: { n: '食者不蛊', d: '开场给全队各一次免控：第一次被眩晕、冰冻、魅惑时不中招。', start(X, u) { for (const p of X.pals(u)) p.f.immune = (p.f.immune || 0) + 1; } },
    mv: [{ n: '狐火', sh: 'one', mul: .9, add: { burn: 1 }, d: '打正对面那一列最前面的，点着它。' },
      { n: '魅惑', sh: 'atk', cd: 3, d: '魅惑敌方攻击最高的一只：它下一次出手改打自己人。', fx(X, u, ts) { X.addSt(u, ts[0], 'charm', 1); } },
      { n: '九尾乱舞', sh: 'rand', d: '九条尾巴随机抽九下，每下半倍。', fx(X, u) { for (let i = 0; i < 9; i++) { const L = X.foes(u); if (!L.length) break; X.hit(u, L[Math.floor(X.R() * L.length)], .5, { ult: 1 }); } } }] },
  fenghuang: { ty: 'fu', spd: 100,
    tal: { n: '见则安宁', d: '每次轮到它，先给血最少的队友回一口血。', turn(X, u) { const p = X.lowPal(u); if (p && p.hp < p.maxhp) X.heal(u, p, u.atk * 1.6); } },
    mv: [{ n: '啄', sh: 'one', mul: .8, d: '打正对面那一列最前面的。' },
      { n: '五采', sh: 'rowA', cd: 2, d: '治疗血最少的队友所在的那一排，清掉他们身上的坏状态。', ok: (X, u) => X.pals(u).some(p => p.hp / p.maxhp < .75), fx(X, u, ts) { for (const p of ts) { X.heal(u, p, u.atk * 3.2); X.clearBad(p); } } },
      { n: '涅槃', sh: 'allies', d: '有队友倒下：让一个带五成血站起来。没有：全队回大量气血。', ok: (X, u) => X.dead(u).length > 0 || X.pals(u).some(p => p.hp / p.maxhp < .5), fx(X, u) { const dd = X.dead(u); if (dd.length) X.revive(dd[0], .5); for (const p of X.pals(u)) X.heal(u, p, u.atk * (dd.length ? 1.6 : 3.4)); } }] },
  dijiang: { ty: 'fu', spd: 118,
    tal: { n: '识歌舞', d: '每次轮到它，让我方排在最后的一只往前赶一截。', turn(X, u) { const L = X.pals(u).filter(p => p !== u); if (L.length) X.pull(L.reduce((a, b) => a.av >= b.av ? a : b), .3); } },
    mv: [{ n: '歌', sh: 'one', d: '打一下；全队各加 6 点怒气。', fx(X, u, ts) { X.hit(u, ts[0], .85); for (const p of X.pals(u)) if (p !== u) X.addRage(p, 6); } },
      { n: '舞', sh: 'allies', cd: 3, d: '全队往前赶半截，攻击提高。', fx(X, u, ts) { for (const p of ts) { if (p !== u) X.pull(p, .5); X.addSt(u, p, 'up', 2); } } },
      { n: '浑沌', sh: 'all', d: '敌方全体受伤，出手全部推后；我方怒气各加 20。', fx(X, u, ts) { for (const d of ts) { X.hit(u, d, .45, { ult: 1 }); X.push(d, .5); } for (const p of X.pals(u)) if (p !== u) X.addRage(p, 20); } }] },
};
const ROSTER = ['xuangui', 'luwu', 'zheng', 'qiongqi', 'gudiao', 'bifang', 'jiuwei', 'fenghuang', 'dijiang'];
const DEMO_TEAM = [{ k: 'xuangui', row: 0, col: 1 }, { k: 'zheng', row: 0, col: 0 }, { k: 'jiuwei', row: 1, col: 2 }, { k: 'bifang', row: 2, col: 0 }, { k: 'fenghuang', row: 2, col: 1 }];
const DEMO_FOES = [
  { n: '山阵', d: '前排厚，蛊雕专扑后排', mul: .94, team: [{ k: 'xuangui', row: 0, col: 1 }, { k: 'zheng', row: 0, col: 0 }, { k: 'gudiao', row: 1, col: 2 }, { k: 'bifang', row: 2, col: 0 }, { k: 'fenghuang', row: 2, col: 2 }] },
  { n: '神阵', d: '陆吾守中路，穷奇专咬带盾的', mul: .82, team: [{ k: 'luwu', row: 0, col: 1 }, { k: 'qiongqi', row: 0, col: 2 }, { k: 'jiuwei', row: 1, col: 0 }, { k: 'dijiang', row: 2, col: 1 }, { k: 'bifang', row: 2, col: 2 }] }];
// 一键上阵：按类型站
function autoPlace(ks) {
  const pref = { dun: [0], zhan: [0, 1], xi: [1, 2], kong: [1, 2], she: [2, 1], fu: [2, 1] }, colsOrd = [1, 0, 2], used = {}, out = [];
  for (const k of ks.slice().sort((a, b) => 'dun zhan xi kong she fu'.indexOf(KITS[a].ty) - 'dun zhan xi kong she fu'.indexOf(KITS[b].ty))) {
    let done = false; for (const row of pref[KITS[k].ty].concat([0, 1, 2])) { for (const col of colsOrd) if (!used[row + '' + col]) { used[row + '' + col] = 1; out.push({ k, row, col }); done = true; break; } if (done) break; }
  }
  return out;
}
