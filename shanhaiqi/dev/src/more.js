/* ================= 后加的异兽：名录、类型、天赋、三个招；后加的流派 ================= */
function addBeast(b, kit) { BEASTS.push({ role: '', m: {}, mv: [], aw: '', ...b }); BK[b.k] = BEASTS[BEASTS.length - 1]; BK[b.k].i = BEASTS.length - 1; KITS[b.k] = kit; }
addBeast({ k: 'yinglong', n: '应龙', py: 'yìng lóng', r: 2, spd: 100, mat: 'ice', jing: '大荒东经', zz: '龙身有翼', yuan: '大荒东北隅中，有山名曰凶犁土丘。应龙处南极，杀蚩尤与夸父，不得复上，故下数旱。旱而为应龙之状，乃得大雨。' },
  { ty: 'she', spd: 100, tal: { n: '致雨', d: '打身上带冰的敌人，伤害多三成半；每打倒一个，怒气加三十。', dmg: (a, d) => d.st.frz ? 1.35 : 1, kill(X, u) { X.addRage(u, 30); } },
    mv: [{ n: '龙吟', sh: 'col', mul: .75, add: { frz: 2 }, d: '一道水柱贯穿正对面一整列，全部冰冻。' },
      { n: '画江', sh: 'row', cd: 2, mul: 1, add: { frz: 2 }, d: '龙尾在地上一划，江水冲过一排，全部冰冻。' },
      { n: '大雨', sh: 'all', d: '大雨倾盆，敌方全体受伤；身上带冰的冰碎开，再挨一下。', fx(X, u, ts) { for (const d of ts) { const ice = !!d.st.frz; X.hit(u, d, .8, { ult: 1 }); if (ice && d.alive) X.hit(u, d, .45, { ult: 1 }); } } }] });
addBeast({ k: 'kui', n: '夔', py: 'kuí', r: 2, spd: 98, mat: 'thunder', jing: '大荒东经', zz: '状如牛，一足', yuan: '东海中有流波山，入海七千里。其上有兽，状如牛，苍身而无角，一足，出入水则必风雨，其光如日月，其声如雷，其名曰夔。黄帝得之，以其皮为鼓，橛以雷兽之骨，声闻五百里，以威天下。' },
  { ty: 'zhan', spd: 98, tal: { n: '其声如雷', d: '打晕着的敌人必定暴击；每打倒一个，我方全队怒气加十五。', crit: (a, d) => !!d.st.stun, kill(X, u) { for (const p of X.pals(u)) X.addRage(p, 15); } },
    mv: [{ n: '一足踏', sh: 'one', mul: 1.15, d: '跳起来一脚踏下去，打正对面那一列最前面的。' },
      { n: '雷鼓', sh: 'row', cd: 3, mul: .8, add: { stun: 1 }, d: '一声雷，横扫一排，全部震晕。' },
      { n: '风雨雷', sh: 'all', d: '风雨大作，雷一道道劈下来：敌方全体重伤，晕着的必定暴击；我方全队攻击提高。', fx(X, u, ts) { for (const d of ts) X.hit(u, d, 1.3, { ult: 1 }); for (const p of X.pals(u)) X.addSt(u, p, 'up', 2); } }] });
PRESETS.push(
  { n: '冰封', d: '化蛇开场冻住对面，应龙专打带冰的；天狗、旋龟顶在前面，凤皇奶住', team: [{ k: 'xuangui', row: 0, col: 1 }, { k: 'tiangou', row: 0, col: 0 }, { k: 'yinglong', row: 1, col: 1 }, { k: 'huashe', row: 1, col: 0 }, { k: 'fenghuang', row: 1, col: 2 }] },
  { n: '雷震', d: '夔一声雷震晕一排，晕着的必定暴击；灌灌把对面最凶的喝晕，九尾狐再魅惑一只，对面出不了几次手', team: [{ k: 'xuangui', row: 0, col: 1 }, { k: 'kui', row: 0, col: 0 }, { k: 'guanguan', row: 1, col: 1 }, { k: 'jiuwei', row: 1, col: 0 }, { k: 'fenghuang', row: 1, col: 2 }] });
