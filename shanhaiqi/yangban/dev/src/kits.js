/* ================= 九只异兽：类型、天赋、三个招 =================
   sh 是招式的范围（见 grid.js 的 SHAPES）；mul 是倍率；cd 是冷却；add/pre/self 是挂状态；fx 是自己写的效果。
   天赋 tal 里的钩子：start 开场、turn 轮到自己、guard+share 替人挡、aura 同列减伤、block 挡贯穿、dmg 增伤、crit 必暴、spread 火蔓延。 */
// 样板里新加的一只：烛龙（原文出自《海外北经》）
BEASTS.push({ k: 'zhulong', n: '烛龙', py: 'zhú lóng', r: 2, role: '输出', spd: 96, mat: 'fire', jing: '海外北经', m: {}, mv: [], aw: '', zz: '人面蛇身，赤色', yuan: '钟山之神，名曰烛阴，视为昼，瞑为夜，吹为冬，呼为夏，不饮，不食，不息，息为风。身长千里。其为物，人面，蛇身，赤色，居钟山下。' });
BK.zhulong = BEASTS[BEASTS.length - 1]; BK.zhulong.i = BEASTS.length - 1;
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
      { n: '昆仑镇', sh: 'all', d: '敌方全体受伤，前排眩晕；自己回两成气血。', fx(X, u, ts) { const fr = Math.min(...ts.map(v => v.row)); for (const d of ts) { X.hit(u, d, .5, { ult: 1 }); if (d.row === fr) X.addSt(u, d, 'stun', 1); } X.heal(u, u, u.maxhp * .2); } }] },
  zheng: { ty: 'zhan', spd: 108,
    tal: { n: '击石', d: '打破甲的敌人必定暴击。', crit: (a, d) => !!d.st.brk },
    mv: [{ n: '角撞', sh: 'one', mul: 1.1, d: '打正对面那一列最前面的。' },
      { n: '五尾扫', sh: 'row', cd: 2, mul: .8, d: '横扫一排。' },
      { n: '裂石', sh: 'col', mul: 1.5, pre: { brk: 2 }, d: '贯穿一整列，先破甲再打。' }] },
  qiongqi: { ty: 'zhan', spd: 104,
    tal: { n: '惩善', d: '打身上有盾、嘲讽或者攻击提高的敌人，伤害多五成。', dmg: (a, d) => d.shield > 0 || d.st.up || d.st.taunt ? 1.5 : 1 },
    mv: [{ n: '獆咬', sh: 'one', mul: 1.15, d: '打正对面那一列最前面的。' },
      { n: '蝟毛', sh: 'row', cd: 3, mul: .7, self: { thorn: 2 }, d: '横扫一排；竖起蝟毛，谁打它谁挨三成。' },
      { n: '食人', sh: 'low', d: '扑向血最少的敌人；咬死一个就接着咬下一个，最多连咬五口。', fx(X, u, ts) { let d = ts[0], n = 0; while (d && n < 5) { X.hit(u, d, n ? 2.1 : 2.6, { ult: 1 }); if (d.alive) break; n++; d = X.lowFoe(u); } } }] },
  zhulong: { ty: 'she', spd: 96,
    tal: { n: '视昼瞑夜', d: '每打倒一个敌人，攻击提高一成半，怒气加四十。越杀越凶。', kill(X, u) { u.atk *= 1.15; X.addRage(u, 40); } },
    mv: [{ n: '吹息', sh: 'col', mul: .85, d: '一口寒气，贯穿正对面一整列。' },
      { n: '呼为夏', sh: 'all', cd: 3, mul: .6, add: { burn: 2 }, d: '呼一口热风，敌方全体受伤，全部点着。' },
      { n: '瞑', sh: 'all', d: '闭眼成夜，再睁眼：敌方全体重伤。每打倒一个，剩下的再挨一下。', fx(X, u, ts) { let k = 0; for (const d of ts) { X.hit(u, d, 1.5, { ult: 1 }); if (!d.alive) k++; } for (let i = 0; i < k; i++) for (const d of X.foes(u)) X.hit(u, d, .5, { ult: 1 }); } }] },
  gudiao: { ty: 'xi', spd: 122,
    tal: { n: '俯冲', d: '开场抢先出手，第一下必定暴击。', start(X, u) { u.av *= .2; u.f.dive = 1; } },
    mv: [{ n: '钩喙', sh: 'back', mul: 1, d: '越过前排，打后排。' },
      { n: '婴啼', sh: 'backrow', cd: 3, mul: .7, add: { down: 2 }, d: '后排全体受伤，攻击降低。' },
      { n: '攫食', sh: 'low', d: '专打血最少的；目标气血不到三成时伤害翻倍。', fx(X, u, ts) { const d = ts[0]; if (d) X.hit(u, d, d.hp / d.maxhp < .3 ? 4.2 : 2.1, { ult: 1 }); } }] },
  bifang: { ty: 'she', spd: 106,
    tal: { n: '讹火', d: '烧着的敌人倒下时，火蔓延到它那一排的其他敌人。', spread: true },
    mv: [{ n: '火羽', sh: 'one', mul: .95, add: { burn: 2 }, d: '打正对面那一列最前面的，点着它。' },
      { n: '一足点火', sh: 'col', cd: 2, mul: .85, add: { burn: 2 }, d: '贯穿一整列，全部点着。' },
      { n: '焚邑', sh: 'all', d: '敌方全体受伤、全部点着；已经烧着的伤害翻倍。', fx(X, u, ts) { for (const d of ts) { X.hit(u, d, d.st.burn ? 1.3 : .65, { ult: 1 }); X.addSt(u, d, 'burn', 2); } } }] },
  jiuwei: { ty: 'kong', spd: 115,
    tal: { n: '食者不蛊', d: '开场给全队各一次免控：第一次被眩晕、冰冻、魅惑时不中招。', start(X, u) { for (const p of X.pals(u)) p.f.immune = (p.f.immune || 0) + 1; } },
    mv: [{ n: '狐火', sh: 'one', mul: .9, add: { burn: 2 }, d: '打正对面那一列最前面的，点着它。' },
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
/* ---------- 敌人：凶兽。契主收不到，只在关里碰见；用的是第二版给首领画的那六个 ---------- */
const FOE_META = { paoxiao: ['北山', 'ice', 'páo xiāo', 1], huahuai: ['南山', 'wind', 'huá huái', 1], fei: ['东山经', 'wind', 'fěi', 1], jiufeng: ['大荒北经', 'fire', 'jiǔ fèng', 1], gu: ['西山', 'thunder', 'gǔ', 1], gonggong: ['淮南子', 'ice', 'gòng gōng', 2] };
for (const k in FOE_META) { const [jing, mat, py, r] = FOE_META[k]; BEASTS.push({ k, n: BOSS[k].n, py, r, role: BOSS[k].role, spd: BOSS[k].spd, mat, jing, m: {}, mv: [], aw: '', yuan: BOSS[k].yuan, foe: 1 }); BK[k] = BEASTS[BEASTS.length - 1]; BK[k].i = BEASTS.length - 1; if (typeof ART !== 'undefined') ART[k] = (st, t) => ARTB[k](st, t); }
Object.assign(KITS, {
  paoxiao: { ty: 'dun', spd: 92, tal: { n: '食人', d: '每咬一口，回自己一成气血。' },
    mv: [{ n: '虎齿', sh: 'one', d: '咬正对面那一列最前面的，咬完回血。', fx(X, u, ts) { X.hit(u, ts[0], 1.05); X.heal(u, u, u.maxhp * .1); } },
      { n: '腋下目', sh: 'self', cd: 3, d: '嘲讽，身上一层厚盾。', ok: (X, u) => !u.st.taunt, fx(X, u) { X.addSt(u, u, 'taunt', 2); X.shield(u, u, u.maxhp * .25); } },
      { n: '吞', sh: 'row', d: '一口横扫一排，回两成气血。', fx(X, u, ts) { for (const d of ts) X.hit(u, d, .9, { ult: 1 }); X.heal(u, u, u.maxhp * .2); } }] },
  huahuai: { ty: 'zhan', spd: 100, tal: { n: '穴居', d: '气血不到一半时，受到的伤害少三成。', aura: (p, d) => p === d && d.hp / d.maxhp < .5 ? .7 : 1 },
    mv: [{ n: '彘鬣撞', sh: 'one', mul: 1.1, d: '撞正对面那一列最前面的。' },
      { n: '钻地', sh: 'back', cd: 2, mul: 1.4, add: { brk: 2 }, d: '从地下钻到后排，咬一口并破甲。' },
      { n: '大繇', sh: 'all', mul: .6, add: { down: 2 }, d: '敌方全体受伤，攻击降低。' }] },
  fei: { ty: 'kong', spd: 96, tal: { n: '见则大疫', d: '开场让对面全体染疫。', start(X, u) { for (const d of X.foes(u)) X.addSt(u, d, 'psn', 3); } },
    mv: [{ n: '独目', sh: 'one', mul: .9, add: { psn: 2 }, d: '顶一下，染疫。' },
      { n: '疫气', sh: 'row', cd: 3, mul: .6, add: { psn: 3 }, d: '一排受伤，全部染疫。' },
      { n: '行水则竭', sh: 'all', mul: .55, add: { psn: 3, down: 2 }, d: '敌方全体受伤、染疫、攻击降低。' }] },
  jiufeng: { ty: 'she', spd: 110, tal: { n: '九首', d: '普攻连啄两下。' },
    mv: [{ n: '连啄', sh: 'one', d: '啄两下。', fx(X, u, ts) { X.hit(u, ts[0], .6); X.hit(u, ts[0], .6); } },
      { n: '九首齐鸣', sh: 'col', cd: 2, mul: .95, d: '贯穿一整列。' },
      { n: '焚天', sh: 'all', mul: .7, add: { burn: 2 }, d: '敌方全体受伤，全部点着。' }] },
  gu: { ty: 'xi', spd: 116, tal: { n: '化鵕', d: '开场抢先出手。', start(X, u) { u.av *= .3; } },
    mv: [{ n: '赤喙', sh: 'back', mul: 1, d: '越过前排，打后排。' },
      { n: '大旱', sh: 'backrow', cd: 3, mul: .75, add: { burn: 2 }, d: '后排全体受伤、点着。' },
      { n: '扑杀', sh: 'low', mul: 2.2, d: '专打血最少的。' }] },
  gonggong: { ty: 'zhan', spd: 98, tal: { n: '怒', d: '气血每掉四分之一，伤害提高两成。', dmg: a => 1 + Math.floor((1 - a.hp / a.maxhp) * 4) * .2 },
    mv: [{ n: '撞', sh: 'one', mul: 1.2, d: '撞正对面那一列最前面的。' },
      { n: '洪水', sh: 'row', cd: 2, mul: .9, add: { frz: 2 }, d: '大水冲过一排，全部冰冻（出手变慢）。' },
      { n: '触不周山', sh: 'all', d: '一头撞断天柱：敌方全体重伤，前排眩晕。', fx(X, u, ts) { const fr = Math.min(...ts.map(v => v.row)); for (const d of ts) { X.hit(u, d, .9, { ult: 1 }); if (d.row === fr) X.addSt(u, d, 'stun', 1); } } }] },
});
const ROSTER = ['xuangui', 'luwu', 'zheng', 'qiongqi', 'zhulong', 'gudiao', 'bifang', 'jiuwei', 'fenghuang', 'dijiang'];
const DEMO_TEAM = [{ k: 'xuangui', row: 0, col: 1 }, { k: 'qiongqi', row: 0, col: 0 }, { k: 'jiuwei', row: 1, col: 2 }, { k: 'zhulong', row: 1, col: 1 }, { k: 'fenghuang', row: 1, col: 0 }];
const DEMO_FOES = [
  { n: '群凶', d: '狍鸮顶在前面，蜚一开场就放疫，鼓专扑后排', mul: 1, hpx: 2.2, team: [{ k: 'paoxiao', row: 0, col: 1 }, { k: 'huahuai', row: 0, col: 0 }, { k: 'fei', row: 1, col: 1 }, { k: 'jiufeng', row: 1, col: 0 }, { k: 'gu', row: 1, col: 2 }] },
  { n: '共工', d: '首领：血厚，越打越怒，会发大水、撞山', mul: 1.05, hpx: 2.2, team: [{ k: 'gonggong', row: 0, col: 1, hpx: 3.2 }, { k: 'fei', row: 1, col: 0 }, { k: 'jiufeng', row: 1, col: 2 }] }];
// 三套流派：样板里可以一键换上去试
const PRESETS = [
  { n: '清场', d: '烛龙打全场，帝江让它抢先、给它攒怒气，打倒一个就越打越凶', team: [{ k: 'xuangui', row: 0, col: 1 }, { k: 'zheng', row: 0, col: 0 }, { k: 'zhulong', row: 1, col: 1 }, { k: 'dijiang', row: 1, col: 0 }, { k: 'fenghuang', row: 1, col: 2 }] },
  { n: '灼烧', d: '毕方、九尾狐到处点火，烧着的倒下火还会蔓延；陆吾守住中路慢慢烧', team: [{ k: 'luwu', row: 0, col: 1 }, { k: 'xuangui', row: 0, col: 0 }, { k: 'bifang', row: 1, col: 1 }, { k: 'jiuwei', row: 1, col: 0 }, { k: 'fenghuang', row: 1, col: 2 }] },
  { n: '击破', d: '陆吾、狰先破甲，穷奇连咬、蛊雕专扑后排，一只一只点掉', team: [{ k: 'luwu', row: 0, col: 1 }, { k: 'qiongqi', row: 0, col: 0 }, { k: 'zheng', row: 0, col: 2 }, { k: 'gudiao', row: 1, col: 0 }, { k: 'fenghuang', row: 1, col: 1 }] }];
// 一键上阵：按类型站
function autoPlace(ks) {
  const pref = { dun: [0], zhan: [0], xi: [1], kong: [1], she: [1], fu: [1] }, colsOrd = [1, 0, 2], used = {}, out = [];
  for (const k of ks.slice().sort((a, b) => 'dun zhan xi kong she fu'.indexOf(KITS[a].ty) - 'dun zhan xi kong she fu'.indexOf(KITS[b].ty))) {
    let done = false; for (const row of pref[KITS[k].ty].concat([0, 1])) { for (const col of colsOrd) if (!used[row + '' + col]) { used[row + '' + col] = 1; out.push({ k, row, col }); done = true; break; } if (done) break; }
  }
  return out;
}
