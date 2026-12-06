/* ================= 数据：异兽、关卡、数值 ================= */
// 稀有度：0 凡兽 1 灵兽 2 神兽
const RAR = [
  { n: '凡兽', s: '凡', mul: 1.0, col: '#3a332b', soul: 5 },
  { n: '灵兽', s: '灵', mul: 1.4, col: '#3f7f74', soul: 15 },
  { n: '神兽', s: '神', mul: 2.0, col: '#b8892c', soul: 50 },
];
// 定位基础属性（1级、凡兽、1星）
const ROLE = {
  守: { hp: 380, atk: 17, def: 26, spd: 0.78 },
  攻: { hp: 205, atk: 33, def: 11, spd: 1.0 },
  辅: { hp: 245, atk: 23, def: 15, spd: 0.9 },
};
const JING = { 南山: '南山经', 西山: '西山经' };

// 每只异兽：key、名、读音、稀有度、定位、出处、属性修正、被动、绝招、原文
const BEASTS = [
  { k: 'xingxing', n: '狌狌', py: 'xīng xīng', r: 0, role: '攻', jing: '南山', m: { spd: 1.28, hp: .95 },
    pas: ['疾走', '出手比谁都快。'], ult: ['乱抓', '对一名前排敌人连抓三下，每下0.8倍攻击。'],
    yuan: '招摇之山有兽焉，其状如禺而白耳，伏行人走，其名曰狌狌，食之善走。' },
  { k: 'lushu', n: '鹿蜀', py: 'lù shǔ', r: 0, role: '辅', jing: '南山', m: {},
    pas: ['谣声', '普攻时，给血最少的队友回0.4倍攻击的血。'], ult: ['长谣', '全队回复1.1倍攻击的血。'],
    yuan: '杻阳之山有兽焉，其状如马而白首，其文如虎而赤尾，其音如谣，其名曰鹿蜀。' },
  { k: 'guanguan', n: '灌灌', py: 'guàn guàn', r: 0, role: '辅', jing: '南山', m: { atk: 1.05 },
    pas: ['呵斥', '开战时，敌方全体攻击-8%。'], ult: ['厉呵', '敌方全体攻击-25%，持续6秒；顺带呵前排0.6倍攻击。'],
    yuan: '青丘之山有鸟焉，其状如鸠，其音若呵，名曰灌灌，佩之不惑。' },
  { k: 'lili', n: '狸力', py: 'lí lì', r: 0, role: '守', jing: '南山', m: {},
    pas: ['厚皮', '受到的伤害-15%。'], ult: ['拱土', '得到最大生命25%的护盾，嘲讽3秒。'],
    yuan: '柜山有兽焉，其状如豚，有距，其音如狗吠，其名曰狸力，见则其县多土功。' },
  { k: 'jiuwei', n: '九尾狐', py: 'jiǔ wěi hú', r: 1, role: '攻', jing: '南山', m: { atk: 1.05 },
    pas: ['狐火', '普攻有25%几率再烧一下（0.6倍攻击）。'], ult: ['九尾狐火', '敌方全体1.2倍攻击。'],
    yuan: '青丘之山有兽焉，其状如狐而九尾，其音如婴儿，能食人；食者不蛊。' },
  { k: 'xuangui', n: '旋龟', py: 'xuán guī', r: 1, role: '守', jing: '南山', m: { def: 1.3 },
    pas: ['玄甲', '防御+30%。'], ult: ['判木之音', '全队得到旋龟最大生命12%的护盾，并震晕一名前排敌人1.5秒。'],
    yuan: '怪水出焉，其中多玄龟，其状如龟而鸟首虺尾，其名曰旋龟，其音如判木。' },
  { k: 'fenghuang', n: '凤皇', py: 'fèng huáng', r: 2, role: '辅', jing: '南山', m: { hp: 1.1 },
    pas: ['五德', '开战时，我方全体最大生命+15%、攻击+10%。'], ult: ['涅槃', '全队回复3倍攻击的血；每场还能复活一个倒下的队友（60%生命）。'],
    yuan: '丹穴之山有鸟焉，其状如鸡，五采而文，名曰凤皇，是鸟也，饮食自然，自歌自舞，见则天下安宁。' },
  { k: 'gudiao', n: '蛊雕', py: 'gǔ diāo', r: 1, role: '攻', jing: '南山', boss: 1, m: { atk: 1.08, hp: 1.05 },
    pas: ['食人', '每打倒一个敌人，怒气+50。'], ult: ['俯冲', '扑向血最少的敌人，3倍攻击。'],
    yuan: '鹿吴之山，泽更之水出焉，水有兽焉，名曰蛊雕，其状如雕而有角，其音如婴儿之音，是食人。' },

  { k: 'jufu', n: '举父', py: 'jǔ fù', r: 0, role: '攻', jing: '西山', m: { atk: 1.04 },
    pas: ['善投', '普攻专打敌方后排。'], ult: ['投石', '随手投出三块石头，每块1倍攻击，随机砸人。'],
    yuan: '崇吾之山有兽焉，其状如禺而文臂，豹尾而善投，名曰举父。' },
  { k: 'manman', n: '蛮蛮', py: 'mán mán', r: 0, role: '辅', jing: '西山', m: {},
    pas: ['比翼', '开战时，给血最少的队友一层护盾（1.5倍攻击）。'], ult: ['比翼护', '血最少的两个队友各得2.5倍攻击的护盾。'],
    yuan: '崇吾之山有鸟焉，其状如凫，而一翼一目，相得乃飞，名曰蛮蛮。' },
  { k: 'tiangou', n: '天狗', py: 'tiān gǒu', r: 0, role: '守', jing: '西山', m: { hp: 1.05 },
    pas: ['御凶', '受到绝招的伤害-40%。'], ult: ['啸', '嘲讽4秒，自己防御+50%。'],
    yuan: '阴山有兽焉，其状如狸而白首，名曰天狗，其音如榴榴，可以御凶。' },
  { k: 'bifang', n: '毕方', py: 'bì fāng', r: 1, role: '攻', jing: '西山', m: {},
    pas: ['讹火', '普攻点着对方，3秒里每秒烧0.12倍攻击。'], ult: ['天火', '敌方全体0.9倍攻击，再烧4秒，每秒0.2倍攻击。'],
    yuan: '章莪之山有鸟焉，其状如鹤，一足，赤文青质而白喙，名曰毕方，其鸣自叫也，见则其邑有讹火。' },
  { k: 'zheng', n: '狰', py: 'zhēng', r: 1, role: '守', jing: '西山', m: { atk: 1.35, hp: 1.1 },
    pas: ['击石', '挨打时有35%几率还手（0.7倍攻击）。'], ult: ['角撞', '用独角撞一名前排敌人，2.4倍攻击并撞晕2秒。'],
    yuan: '章莪之山有兽焉，其状如赤豹，五尾一角，其音如击石，其名如狰。' },
  { k: 'dijiang', n: '帝江', py: 'dì jiāng', r: 2, role: '辅', jing: '西山', m: { hp: 1.05 },
    pas: ['歌舞', '我方全体速度+15%。'], ult: ['浑敦之舞', '敌方全体定住3秒（首领减半）；我方全体怒气+40、攻击+20%持续6秒。'],
    yuan: '天山有神焉，其状如黄囊，赤如丹火，六足四翼，浑敦无面目，是识歌舞，实为帝江也。' },
  { k: 'qiongqi', n: '穷奇', py: 'qióng qí', r: 2, role: '攻', jing: '西山', boss: 1, m: { atk: 1.05 },
    pas: ['逆', '打生命低于35%的敌人，伤害+60%。'], ult: ['噬', '扑咬血最少的敌人，3.2倍攻击；咬死了再扑下一个（2倍攻击）。'],
    yuan: '穷奇状如虎，有翼，食人从首始，所食被发。（海内北经）' },
];
const BK = {}; BEASTS.forEach((b, i) => { b.i = i; BK[b.k] = b; });

/* ---------- 关卡 ---------- */
const CH = [
  { k: '南山', n: '南山经', sub: '鹊山之首', scene: 'nan', boss: 'gudiao',
    hills: ['招摇之山', '堂庭之山', '猨翼之山', '杻阳之山', '柢山', '亶爰之山', '基山', '青丘之山', '箕尾之山', '柜山',
      '长右之山', '尧光之山', '羽山', '瞿父之山', '句余之山', '浮玉之山', '成山', '会稽之山', '丹穴之山', '鹿吴之山'],
    pool: ['xingxing', 'lushu', 'guanguan', 'lili', 'jiuwei', 'xuangui', 'fenghuang'] },
  { k: '西山', n: '西山经', sub: '华山之首', scene: 'xi', boss: 'qiongqi',
    hills: ['钱来之山', '太华之山', '小华之山', '符禺之山', '英山', '竹山', '嶓冢之山', '皋涂之山', '女床之山', '崇吾之山',
      '不周之山', '峚山', '钟山', '槐江之山', '昆仑之丘', '玉山', '章莪之山', '阴山', '天山', '邽山'],
    pool: ['jufu', 'manman', 'tiangou', 'bifang', 'zheng', 'dijiang'] },
];
const PER_CH = 20, MAX_STAGE = CH.length * PER_CH;
// 关卡种类：每章第5、10、15关是精英，第20关是首领
function stageInfo(s) {
  const ci = Math.floor((s - 1) / PER_CH), j = (s - 1) % PER_CH + 1, ch = CH[ci];
  const kind = j === PER_CH ? 'boss' : j % 5 === 0 ? 'elite' : 'norm';
  return { s, ci, j, ch, kind, hill: ch.hills[j - 1] };
}

/* ---------- 数值 ---------- */
const NUM = {
  lvG: 1.075,          // 每升一级，属性×1.075
  starStep: 0.2,       // 每星+20%
  starNeed: [0, 1, 1, 2, 3], // 升到2/3/4/5星要的重复卡
  bondA: 0.10, bondB: 0.25,  // 同出一经 3只 / 5只
  dex: [0.005, 0.01, 0.02],  // 图鉴：每收一只 凡/灵/神
  rate: [0.75, 0.22, 0.03],  // 抽卡概率
  pity10: 10, pity60: 60,
  wish: 0.5,
  soulCost: [20, 60, 200],   // 兽魂兑换
  maxLv: 100,
  rewG: 1.075,         // 关卡首通灵气每关涨幅
  costG: 1.12,         // 升级消耗每级涨幅（比奖励涨得快，越往后越要靠挂机）
  rew0: 90,            // 第1关首通灵气
  cost0: 55,          // 1→2级消耗
  idleHr: 1.5,         // 挂机1小时 ≈ 1.5关首通灵气
  idleCap: 12,         // 小时
  idleFuHr: 2,         // 挂机每2小时1张灵符
  freeCap: 3,          // 每日免费抽最多攒3次
  enemyG: 1.075,       // 敌人每关属性涨幅（跟等级一致）
  enemyRamp: 0.04,     // 敌人额外：每关再+4%（相当于敌人慢慢升星），越往后越要靠挂机和抽卡
  eliteMul: 1.25, bossHp: 5.2, bossAtk: 1.55, bossDef: 1.25,
};
const stageReward = s => Math.round(NUM.rew0 * Math.pow(NUM.rewG, s - 1));
const lvCost = L => Math.round(NUM.cost0 * Math.pow(NUM.costG, L - 1));
const lvMul = L => Math.pow(NUM.lvG, L - 1);
const starMul = st => 1 + NUM.starStep * (st - 1);
const fuReward = s => { const k = stageInfo(s).kind; return k === 'boss' ? 10 : k === 'elite' ? 2 : 1; };

// 敌阵：按关卡给出5只（或首领+小妖）。越往后稀有的越多
function enemyTeam(s) {
  const info = stageInfo(s), ch = info.ch, r = rng(s * 7919 + 13);
  const pool = ch.pool.slice(), ramp = 1 + NUM.enemyRamp * (s - 1);
  const pick = arr => arr[Math.floor(r() * arr.length)];
  const byR = q => pool.filter(k => BK[k].r === q);
  const nRare = clamp(Math.floor((s - 2) / 5), 0, 4), nGod = s >= 36 ? 2 : s >= 26 ? 1 : 0;
  const team = [];
  if (info.kind === 'boss') {
    team.push({ k: ch.boss, boss: 1 });
    const f = byR(0), ra = byR(1); team.push({ k: pick(f) }, { k: pick(ra) }, { k: pick(ra) });
    if (info.ci > 0) team.push({ k: pick(byR(2)) });
  } else {
    const fr = byR(0), ra = byR(1), go = byR(2);
    for (let i = 0; i < 5; i++) team.push({ k: i < nGod ? pick(go) : i < nGod + nRare ? pick(ra) : pick(fr) });
    if (info.kind === 'elite') team[0].elite = 1;
    // 守在前面
    team.sort((a, b) => (BK[b.k].role === '守') - (BK[a.k].role === '守'));
  }
  return team.map(u => ({ ...u, lv: s, star: 1, mul: ramp * (u.elite ? NUM.eliteMul : 1) }));
}
