// 几只核心的倍数统一放这里（量出来的，见 tools/core18.js；工具里可以临时改了再量）。sun、sunUlt、fen：金乌补的一下、大招每个日、分日打一排；zr、boom：祝融几招整体乘几、引爆时每回合的火是祝融攻击的几成；yl、kui：应龙、夔几招整体乘几；lei、storm、leiUlt、lk：雷兽还手的一下、雷暴里还手乘几、大招劈全场、普攻乘几；lhurt、lsh：雷兽自己受的伤害乘几、鸣鼓的盾是气血的几成
const TUNE = { zd: 1, zdP: .45, zdL: .05, zdC: 99, zdx: 1.5, sun: .36, sunUlt: 1.2, fen: .9, zr: .7, boom: 4, yl: 1.95, kui: 1.3, lei: 1.05, storm: 3, leiUlt: 1, lk: 1, lhurt: .85, lsh: .3, bsk: .8, bmax: 5, bbk: .5, bhs: 1, bh: .04, bhit: 1, bgrow: 0, sfk: 0, badv: .6, b0: 2};   // 12-07 深夜量的：六套在刚抽到、核心二阶、全养满、全养满带三只通用四档上差不多强
/* ================= 后加的异兽：名录、类型、天赋、三个招；后加的流派 ================= */
function addBeast(b, kit) { BEASTS.push({ role: '', m: {}, mv: [], aw: '', ...b }); BK[b.k] = BEASTS[BEASTS.length - 1]; BK[b.k].i = BEASTS.length - 1; KITS[b.k] = kit; }
addBeast({ k: 'yinglong', n: '应龙', py: 'yìng lóng', r: 2, spd: 100, mat: 'ice', jing: '大荒东经', zz: '龙身有翼', yuan: '大荒东北隅中，有山名曰凶犁土丘。应龙处南极，杀蚩尤与夸父，不得复上，故下数旱。旱而为应龙之状，乃得大雨。' },
  { ty: 'she', spd: 100, tal: { n: '致雨', d: '打身上带冰的敌人，伤害多三成半；每打倒一个，怒气加三十。', dmg: (a, d) => d.st.frz ? 1.35 : 1, kill(X, u) { X.addRage(u, 30); } },
    mv: [{ n: '龙吟', sh: 'col', get mul() { return .75 * TUNE.yl; }, add: { frz: 2 }, d: '一道水柱贯穿正对面一整列，全部冰冻。' },
      { n: '画江', sh: 'row', cd: 2, get mul() { return TUNE.yl; }, add: { frz: 2 }, d: '龙尾在地上一划，江水冲过一排，全部冰冻。' },
      { n: '大雨', sh: 'all', d: '大雨倾盆，敌方全体受伤；身上带冰的冰碎开，再挨一下。', fx(X, u, ts) { for (const d of ts) { const ice = !!d.st.frz; X.hit(u, d, .8 * TUNE.yl, { ult: 1 }); if (ice && d.alive) X.hit(u, d, .45 * TUNE.yl, { ult: 1 }); } } }] });
// 金乌：第七只神品，射（用户 12-07：防御、辅助的三只神品不带流派，再做一只新的神品带一套流派；又说第一版「扑后排挑血少的」和穷奇一样是单点秒杀，要换）。
// 它自己不当主力：队友每出一次手，它的太阳跟着补一下——这一套是六只一起打。
// 12-07 深夜用户试了说「金乌很垃圾」，第二版：太阳吃养成（技能「分日」每级重 8%，二阶起重两成半）；分日先打一排；
// 大招改成「攒日」：队友每出一次手，它身上攒一个日（卡片底下一排小日头，不动），最多九个；放大招时连它自己十个一起砸，先每只砸一下再从头轮。自动出招时攒到六个才放。
// 用户又说「别人都是开局大招，他在积累珠子」：开场就带满九个日，第一手就是满的十日并出
const sunMul = u => TUNE.sun * (1 + .08 * (u.sl[1] || 0)) * (u.adv >= 2 ? 1.25 : 1);
addBeast({ k: 'jinwu', n: '金乌', py: 'jīn wū', r: 2, spd: 100, mat: 'fire', jing: '大荒东经', zz: '日中之乌', yuan: '大荒之中，有山名曰孽摇頵羝，上有扶木，柱三百里，其叶如芥。有谷曰温源谷。汤谷上有扶木，一日方至，一日方出，皆载于乌。' },
  { ty: 'she', spd: 100, tal: { n: '载日', d: '开场身上就带满九个日。队友每出一次手，金乌的太阳跟着补一下（补在那一招打到的敌人里血最少的那只身上），身上再攒一个日，最多九个。二阶起太阳重两成半。',
      start(X, u) { u.f.sun = 9; X.E({ e: 'sun', u: u.id, n: 9 }); },   // 用户 12-07：别人开局都放大招，金乌也要开局满日群攻
      turn(X, u) { if (u.f.two > 0) u.f.two--; },
      pal(X, u, a) { if (a === u || !u.alive || X.B.over) return; const n = u.f.two > 0 ? 2 : 1; for (let i = 0; i < n; i++) { const L = (X.B.lastTs || []).filter(d => d.alive && d.side !== u.side), d = L.length ? L.reduce((x, y) => x.hp / x.maxhp <= y.hp / y.maxhp ? x : y) : X.lowFoe(u); if (!d) break; X.E({ e: 'follow', a: u.id, d: d.id }); X.hit(u, d, sunMul(u)); }
        if ((u.f.sun || 0) < 9 && u.alive) { u.f.sun = (u.f.sun || 0) + 1; X.E({ e: 'sun', u: u.id, n: u.f.sun }); } } },
    mv: [{ n: '啄', sh: 'one', mul: 1, d: '打正对面那一列最前面的。' },
      { n: '分日', sh: 'row', cd: 3, d: '先啄一排，再把太阳分给全队：接下来两回合，队友每出一次手，太阳补两下。', fx(X, u, ts, o) { for (const d of ts) X.hit(u, d, TUNE.fen, o); u.f.two = 3; } },
      { n: '十日并出', sh: 'all', d: '身上的日连金乌自己一起砸下去：先每只敌人砸一下，再从头轮。开场带满九个，一上来就是十下；砸完再一个个攒。', ok: (X, u) => (u.f.sun || 0) >= 6 || X.pals(u).length <= 2,
        fx(X, u, ts) { const n = 1 + (u.f.sun || 0), L0 = ts.slice().sort((a, b) => a.row - b.row || a.col - b.col); u.f.sun = 0; X.E({ e: 'sun', u: u.id, n: 0 }); let k = 0;
          for (let i = 0; i < n; i++) { const L = L0.filter(d => d.alive); if (!L.length) break; const d = L[k++ % L.length]; X.E({ e: 'sunfall', a: u.id, d: d.id }); X.hit(u, d, TUNE.sunUlt, { ult: 1 }); } } }] });
// 夔是玄冰（水系）：用户说六只神品里没有水系的。它住在东海，出入水则必风雨；雷是它的叫声，流派还叫雷震
addBeast({ k: 'kui', n: '夔', py: 'kuí', r: 2, spd: 98, mat: 'ice', jing: '大荒东经', zz: '状如牛，一足', yuan: '东海中有流波山，入海七千里。其上有兽，状如牛，苍身而无角，一足，出入水则必风雨，其光如日月，其声如雷，其名曰夔。黄帝得之，以其皮为鼓，橛以雷兽之骨，声闻五百里，以威天下。' },
  { ty: 'zhan', spd: 98, tal: { n: '其声如雷', d: '打晕着的敌人必定暴击；每打倒一个，我方全队怒气加十五。', crit: (a, d) => !!d.st.stun, kill(X, u) { for (const p of X.pals(u)) X.addRage(p, 15); } },
    mv: [{ n: '一足踏', sh: 'one', get mul() { return 1.6 * TUNE.kui; }, d: '跳起来一脚踏下去，打正对面那一列最前面的。' },
      { n: '雷鼓', sh: 'row', cd: 3, get mul() { return 1.12 * TUNE.kui; }, add: { stun: 1 }, d: '一声雷，横扫一排，全部震晕。' },
      { n: '风雨雷', sh: 'all', d: '风雨大作，雷一道道劈下来：敌方全体重伤，晕着的必定暴击；我方全队攻击提高。', fx(X, u, ts) { for (const d of ts) X.hit(u, d, 1.82 * TUNE.kui, { ult: 1 }); for (const p of X.pals(u)) X.addSt(u, p, 'up', 2); } }] });
// 雷兽：第八只神品，战，惊雷（用户 12-07：神品里火的太多、补一只雷的；挑了「挨打还手」这一版）。
// 《海内东经》雷泽中的雷神「龙身而人头，鼓其腹则雷」；郭璞注雷兽即雷神。敌人那边的雷神（不周山、讨伐、雷狱的首领）不动，我方这只叫雷兽。
// 量下来：还手的强弱全看它活多久（站前排、还嘲讽），所以给了一成半减伤、鸣鼓的盾三成；当康站正中替它挡。
// 打法：我方随便哪只挨打，雷兽站在原地肚子一鼓，一道雷劈回出手的那只（一次出手只劈一下，群攻打中几只也只劈一下）。晕着的时候劈不出来。
// 还手吃养成：技能「鸣鼓」每级重 8%，二阶起重两成半（鸣鼓不打人，二阶那一档挪到还手上）。大招「雷泽」开场就能放：先劈全场一下，再开两回合雷暴
const leiMul = u => TUNE.lei * (1 + .08 * (u.sl[1] || 0)) * (u.adv >= 2 ? 1.25 : 1);
addBeast({ k: 'leishou', n: '雷兽', py: 'léi shòu', r: 2, spd: 92, mat: 'thunder', jing: '海内东经', zz: '龙身，鼓其腹则雷', yuan: '雷泽中有雷神，龙身而人头，鼓其腹则雷。（郭璞注：雷兽即雷神也。黄帝以夔皮为鼓，橛以雷兽之骨，声闻五百里。）' },
  { ty: 'zhan', spd: 92, tal: { n: '鼓腹', d: '龙身皮厚，自己受到的伤害少一成半。我方随便哪只挨了打，雷兽肚子一鼓，一道雷劈回出手的那只。一次出手只劈一下；身上有雷暴时，这道雷重三倍，出手那只左右挨着的也一起劈。晕着的时候劈不出来。二阶起雷重两成半。',
      hurt: () => TUNE.lhurt,
      foeAct(X, u, a) { if (!a.alive || X.B.over || u.st.stun || u.st.charm) return; const storm = !!u.st.storm, L = storm ? X.foes(u).filter(v => v === a || (v.row === a.row && Math.abs(v.col - a.col) === 1)) : [a], m = leiMul(u) * (storm ? TUNE.storm : 1);
        for (const d of L) { X.E({ e: 'bolt', a: u.id, d: d.id, big: storm ? 1 : 0 }); X.hit(u, d, m); } } },
    mv: [{ n: '雷击', sh: 'one', get mul() { return 1.1 * TUNE.lk; }, d: '一道雷劈在正对面那一列最前面的身上。' },
      { n: '鸣鼓', sh: 'self', cd: 3, d: '擂响肚子上的鼓：自己嘲讽两回合，身上一层厚盾。敌人的单体招式都打它，打它的每一下都要挨雷。', ok: (X, u) => !u.st.taunt, fx(X, u) { X.addSt(u, u, 'taunt', 2); X.shield(u, u, u.maxhp * TUNE.lsh); } },
      { n: '雷泽', sh: 'all', d: '雷泽翻起来：雷劈遍敌方全体，再开两回合雷暴（还手的雷重三倍、连旁边的一起劈）。开场就能放。', fx(X, u, ts) { for (const d of ts) X.hit(u, d, TUNE.leiUlt, { ult: 1 }); X.addSt(u, u, 'storm', 3); } }] });
// 鸩：第九只神品，射，长风（用户 12-08：「再做一只持续伤害的神级式神，配合灼烧持续伤害流派」，两个方案里挑了「鸩·毒」。火神品已经两只，用户说过火的太多，所以不做火的）。
// 《中山经》女几之山「其鸟多鸩」；郭璞注：鸩大如雕，紫绿色，长颈赤喙，食蝮蛇头。
// 打法：给敌人上鸩毒（能叠层：刚抽到三层、二阶四层、四阶五层），每回合按鸩的攻击、再加「敌人已经少掉的气血」的五分烧一口，乘层数——敌人越残血越疼，专磨首领。
// 灼烧那一套里鸩顶掉肥遗（tools 里量的，/tmp/zv.js 的 c 阵）：四档 一群 13.8 16.4 25.3 30.1、首领 6.6 8.6 13.5 28.5；原来那一套一群 14.8 17.8 26.6 29.1、首领 5.2 6.7 11.2 21.4（同一回量的别的六套：一群 9.4～11.4、11.6～13.9、16.9～22.0、25.7～35.3，首领 4.7～8.3、5.7～11.1、8.7～16.3、18.4～30.6）。首领拉到中上，一群还是偏强（原来就最强）
// 天赋「毒火」：敌人身上又有火又有毒，火和毒每回合都多烧五成（grid.js 的 dotX），和祝融那套火叠着用。大招「鸩酒」开场就能放：全场各上两层毒，再把身上的火和毒当场各烧一口
addBeast({ k: 'zhen', n: '鸩', py: 'zhèn', r: 2, spd: 104, mat: 'wind', jing: '中山经', zz: '紫绿色，长颈赤喙', yuan: '女几之山，其上多玉，其下多黄金，其兽多豹虎，多闾麋麖麂，其鸟多白鷮，多翟，多鸩。（郭璞注：鸩大如雕，紫绿色，长颈赤喙，食蝮蛇头。）' },
  { ty: 'she', spd: 104, tal: { n: '毒火', d: '鸩上的毒能叠（刚抽到三层，二阶四层，四阶五层），每层每回合烧一口：按鸩的攻击，再加敌人已经少掉的气血的五分——越残血越疼。敌人身上又有火又有毒，火和毒每回合都多烧五成。技能「啄」每升一级毒重 8%，二阶起毒重两成半。',
      duX: u => (1 + .08 * ((u.sl && u.sl[0]) || 0)) * (u.adv >= 2 ? 1.25 : 1) },
    mv: [{ n: '啄', sh: 'one', get mul() { return .95 * TUNE.zd; }, add: { du: 3 }, d: '长颈一探，红嘴啄在正对面那一列最前面的身上，上一层鸩毒。' },
      { n: '落羽', sh: 'row', cd: 2, d: '振翅抖落一排毒羽：一排都受伤、上一层鸩毒；身上已经着火的，再多上一层。', fx(X, u, ts) { for (const d of ts) { X.hit(u, d, .6 * TUNE.zd); X.addSt(u, d, 'du', 3); if (d.st.burn) X.addSt(u, d, 'du', 3); } } },
      { n: '鸩酒', sh: 'all', d: '把毒羽浸的酒泼向对面：敌方全体受伤、各上两层鸩毒，再把身上的火和毒当场各烧一口。开场就能放。', fx(X, u, ts) { for (const d of ts) { X.hit(u, d, .55 * TUNE.zd, { ult: 1 }); X.addSt(u, d, 'du', 3); X.addSt(u, d, 'du', 3); } for (const d of ts) { if (d.alive && d.st.burn) X.burnTick(d); if (d.alive && d.st.du) X.duTick(d); } } }] });
/* ---------- 第二批：英招、朱厌、夫诸、文鳐鱼、当康、白猿、葱聋、长右 ---------- */
addBeast({ k: 'yingzhao', n: '英招', py: 'yīng sháo', r: 2, spd: 126, mat: 'wind', jing: '西山经', zz: '马身虎文，鸟翼', yuan: '槐江之山，实惟帝之平圃，神英招司之，其状马身而人面，虎文而鸟翼，徇于四海，其音如榴。' },
  { ty: 'xi', spd: 126, tal: { n: '徇于四海', d: '开场抢先出手；每打倒一个，马上再动一次。', start(X, u) { u.av *= .25; }, kill(X, u) { u.f.again = 1; } },
    mv: [{ n: '踏云', sh: 'back', mul: 1.05, d: '越过前排，踏在后排头上。' },
      { n: '巡野', sh: 'backrow', cd: 2, mul: .8, d: '掠过后排，全体受伤。' },
      { n: '徇四海', sh: 'low', d: '扑向血最少的敌人；打倒了，接着扑下一个。', fx(X, u, ts) { X.hit(u, ts[0], 2.4, { ult: 1 }); if (!ts[0].alive) { const d = X.lowFoe(u); if (d) X.hit(u, d, 1.6, { ult: 1 }); } } }] });
addBeast({ k: 'zhuyan', n: '朱厌', py: 'zhū yàn', r: 1, spd: 104, mat: 'fire', jing: '西山经', zz: '如猿，白首赤足', yuan: '小次之山，其上多白玉，其下多赤铜。有兽焉，其状如猿，而白首赤足，名曰朱厌，见则大兵。' },
  { ty: 'zhan', spd: 104, tal: { n: '见则大兵', d: '开场让我方全队攻击提高。', start(X, u) { for (const p of X.pals(u)) X.addSt(u, p, 'up', 2); } },
    mv: [{ n: '捶', sh: 'one', mul: 1.1, d: '打正对面那一列最前面的。' },
      { n: '横扫', sh: 'row', cd: 2, mul: .8, d: '横扫一排。' },
      { n: '大兵', sh: 'all', d: '捶胸一吼：敌方全体受伤，我方全队攻击提高。', fx(X, u, ts) { for (const d of ts) X.hit(u, d, .7, { ult: 1 }); for (const p of X.pals(u)) X.addSt(u, p, 'up', 2); } }] });
addBeast({ k: 'fuzhu', n: '夫诸', py: 'fū zhū', r: 1, spd: 102, mat: 'ice', jing: '中山经', zz: '如白鹿而四角', yuan: '敖岸之山，有兽焉，其状如白鹿而四角，名曰夫诸，见则其邑大水。' },
  { ty: 'kong', spd: 102, tal: { n: '见则大水', d: '每次轮到它，先让对面随便一只冰冻。', turn(X, u) { const L = X.foes(u); if (L.length) X.addSt(u, L[Math.floor(X.R() * L.length)], 'frz', 2); } },
    mv: [{ n: '角', sh: 'one', mul: .9, add: { frz: 2 }, d: '顶正对面那一列最前面的，冰冻。' },
      { n: '涌水', sh: 'col', cd: 2, mul: .9, add: { frz: 2 }, d: '水顺着一列涌过去，全部冰冻。' },
      { n: '大水', sh: 'all', d: '敌方全体受伤，出手推后。', fx(X, u, ts) { for (const d of ts) { X.hit(u, d, .55, { ult: 1 }); X.push(d, .4); } } }] });
addBeast({ k: 'wenyao', n: '文鳐鱼', py: 'wén yáo yú', r: 1, spd: 110, mat: 'ice', jing: '西山经', zz: '鱼身而鸟翼', yuan: '泰器之山，观水出焉，是多文鳐鱼，状如鲤鱼，鱼身而鸟翼，苍文而白首赤喙，常行西海，游于东海，以夜飞。其音如鸾鸡，见则天下大穰。' },
  { ty: 'fu', spd: 110, tal: { n: '见则大穰', d: '每次轮到它，我方全队怒气各加 6。', turn(X, u) { for (const p of X.pals(u)) if (p !== u) X.addRage(p, 6); } },
    mv: [{ n: '啄', sh: 'one', mul: .85, d: '打正对面那一列最前面的。' },
      { n: '夜飞', sh: 'allies', cd: 3, d: '全队各得一层盾，清掉坏状态。', fx(X, u, ts) { for (const p of ts) { X.shield(u, p, u.maxhp * .12); X.clearBad(p); } } },
      { n: '大穰', sh: 'allies', d: '全队回血，怒气各加 20。', fx(X, u, ts) { for (const p of ts) { X.heal(u, p, u.atk * 2.2); if (p !== u) X.addRage(p, 20); } } }] });
addBeast({ k: 'dangkang', n: '当康', py: 'dāng kāng', r: 1, spd: 88, mat: 'wind', jing: '东山经', zz: '如豚而有牙', yuan: '钦山，有兽焉，其状如豚而有牙，其名曰当康，其鸣自叫，见则天下大穰。' },
  { ty: 'dun', spd: 88, tal: { n: '丰年', d: '自己受到的伤害少两成；和它站同一排的队友少一成。', aura: (p, d) => p === d ? .8 : p.row === d.row ? .9 : 1 },
    mv: [{ n: '牙挑', sh: 'one', mul: 1, d: '打正对面那一列最前面的。' },
      { n: '当康', sh: 'self', cd: 3, d: '叫一声自己的名字：嘲讽，身上一层盾。', ok: (X, u) => !u.st.taunt, fx(X, u) { X.addSt(u, u, 'taunt', 2); X.shield(u, u, u.maxhp * .22); } },
      { n: '大穰', sh: 'allies', d: '全队各得一层盾，回一口血。', fx(X, u, ts) { for (const p of ts) { X.shield(u, p, u.maxhp * .14); X.heal(u, p, u.atk * 1.4); } } }] });
addBeast({ k: 'baiyuan', n: '白猿', py: 'bái yuán', r: 0, spd: 122, mat: 'wind', jing: '南山经', zz: '堂庭之山，白猿', yuan: '堂庭之山，多棪木，多白猿，多水玉，多黄金。' },
  { ty: 'xi', spd: 122, tal: { n: '善援', d: '开场抢先出手。', start(X, u) { u.av *= .4; } },
    mv: [{ n: '抓', sh: 'back', mul: .95, d: '越过前排，抓后排。' },
      { n: '攀援', sh: 'back', cd: 2, mul: 1.4, add: { down: 2 }, d: '荡到后排重重一下，让它攻击降低。' },
      { n: '摘', sh: 'low', mul: 2.1, d: '扑向血最少的敌人。' }] });
addBeast({ k: 'conglong', n: '葱聋', py: 'cōng lóng', r: 0, spd: 86, mat: 'fire', jing: '西山经', zz: '如羊而赤鬣', yuan: '符禺之山，其兽多葱聋，其状如羊而赤鬣。' },
  { ty: 'dun', spd: 86, tal: { n: '赤鬣', d: '开场竖起赤鬣：头几回合谁打它，谁挨三成反伤。', start(X, u) { X.addSt(u, u, 'thorn', 3); } },
    mv: [{ n: '顶', sh: 'one', mul: 1, d: '打正对面那一列最前面的。' },
      { n: '抵角', sh: 'self', cd: 3, d: '嘲讽，再竖一次赤鬣。', ok: (X, u) => !u.st.taunt, fx(X, u) { X.addSt(u, u, 'taunt', 2); X.addSt(u, u, 'thorn', 2); X.shield(u, u, u.maxhp * .12); } },
      { n: '群羊', sh: 'row', mul: .85, d: '横冲一排。' }] });
addBeast({ k: 'changyou', n: '长右', py: 'cháng yòu', r: 0, spd: 100, mat: 'ice', jing: '南山经', zz: '如禺而四耳', yuan: '长右之山，无草木，多水。有兽焉，其状如禺而四耳，其名长右，其音如吟，见则郡县大水。' },
  { ty: 'kong', spd: 100, tal: { n: '四耳', d: '耳朵多，听得远：头两次被眩晕、魅惑、冰冻时不中招。', start(X, u) { u.f.immune = (u.f.immune || 0) + 2; } },
    mv: [{ n: '吟', sh: 'one', mul: .9, add: { frz: 2 }, d: '打正对面那一列最前面的，冰冻。' },
      { n: '水漫', sh: 'row', cd: 3, mul: .6, add: { frz: 2 }, d: '水漫过一排，全部冰冻。' },
      { n: '郡县大水', sh: 'all', mul: .5, add: { frz: 2 }, d: '敌方全体受伤，全部冰冻。' }] });
/* ---------- 第三批：祝融、蓐收、驺吾、孟极、狡、溪边、驳、水马 ---------- */
addBeast({ k: 'zhurong', n: '祝融', py: 'zhù róng', r: 2, spd: 102, mat: 'fire', jing: '海外南经', zz: '南方之神，乘两龙', yuan: '南方祝融，兽身人面，乘两龙。' },
  { ty: 'she', spd: 102, tal: { n: '司火', d: '祝融在阵上，我方点的火能叠：同一个敌人再被点一次多一层，每层每回合都烧（刚抽到最多两层，进阶越多叠得越高，五阶五层）。打烧着的敌人，伤害多四成半。', burnStack: 1, dmg: (a, d) => d.st.burn ? 1.45 + ((d.f.burnN || 1) - 1) * TUNE.sfk : 1 },
    mv: [{ n: '火', sh: 'one', get mul() { return .95 * TUNE.zr; }, add: { burn: 2 }, d: '打正对面那一列最前面的，点着它。' },
      { n: '燎', sh: 'row', cd: 2, get mul() { return .85 * TUNE.zr; }, add: { burn: 2 }, d: '火燎过一排，全部点着。' },
      { n: '离火', sh: 'all', d: '敌方全体受伤、点着；已经烧着的，把身上剩下几回合的火按层数一口气烧完（按祝融的攻击算，层数越多烧得越狠），火不灭。', fx(X, u, ts) { for (const d of ts) { const left = d.st.burn || 0; X.hit(u, d, .8 * TUNE.zr, { ult: 1 }); if (left && d.alive) X.take(u, d, left * (1 + ((d.f.burnN || 1) - 1) * TUNE.bbk) * (X.ATK(u) * TUNE.boom * (1 + .08 * (u.sl[2] || 0)) * (u.adv >= 5 ? 1.3 : 1) + d.maxhp * .04), { k: 'boom', ult: 1 }); X.addSt(u, d, 'burn', 2); } } }] });   // 引爆跟大招一样吃技能等级和五阶
addBeast({ k: 'rushou', n: '蓐收', py: 'rù shōu', r: 2, spd: 100, mat: 'thunder', jing: '海外西经', zz: '左耳有蛇，乘两龙', yuan: '西方蓐收，左耳有蛇，乘两龙。' },
  { ty: 'zhan', spd: 100, tal: { n: '司刑', d: '打气血不到三成的敌人，伤害翻倍。', dmg: (a, d) => d.hp / d.maxhp < .3 ? 2 : 1 },
    mv: [{ n: '钺', sh: 'one', mul: 1.15, d: '一钺劈在正对面那一列最前面的身上。' },
      { n: '金气', sh: 'col', cd: 2, mul: 1, add: { brk: 2 }, d: '一道金气贯穿一整列，全部破甲。' },
      { n: '秋刑', sh: 'row', mul: 1.5, d: '一钺横斩一排。' }] });
addBeast({ k: 'zouwu', n: '驺吾', py: 'zōu wú', r: 2, spd: 112, mat: 'wind', jing: '海内北经', zz: '大若虎，尾长于身', yuan: '林氏国有珍兽，大若虎，五采毕具，尾长于身，名曰驺吾，乘之日行千里。' },
  { ty: 'zhan', spd: 112, tal: { n: '日行千里', d: '开场让我方全队往前赶一截。', start(X, u) { for (const p of X.pals(u)) X.pull(p, .3); } },
    mv: [{ n: '扑', sh: 'one', mul: 1.1, d: '打正对面那一列最前面的。' },
      { n: '长尾', sh: 'row', cd: 2, mul: .85, d: '比身子还长的尾巴横扫一排。' },
      { n: '追风', sh: 'one', d: '重重一扑；之后我方全队往前赶一截。', fx(X, u, ts) { X.hit(u, ts[0], 2.3, { ult: 1 }); for (const p of X.pals(u)) if (p !== u) X.pull(p, .3); } }] });
addBeast({ k: 'mengji', n: '孟极', py: 'mèng jí', r: 1, spd: 120, mat: 'ice', jing: '北山经', zz: '如豹，文题白身', yuan: '石者之山，有兽焉，其状如豹，而文题白身，名曰孟极，是善伏，其鸣自呼。' },
  { ty: 'xi', spd: 120, tal: { n: '善伏', d: '开场抢先出手；打身上带冰的敌人必定暴击。', start(X, u) { u.av *= .35; }, crit: (a, d) => !!d.st.frz },
    mv: [{ n: '伏击', sh: 'back', mul: 1, d: '越过前排，扑后排。' },
      { n: '雪伏', sh: 'backrow', cd: 3, mul: .7, add: { frz: 2 }, d: '后排全体受伤，全部冰冻。' },
      { n: '扑杀', sh: 'low', mul: 2.2, d: '扑向血最少的敌人。' }] });
addBeast({ k: 'jiao', n: '狡', py: 'jiǎo', r: 1, spd: 116, mat: 'thunder', jing: '西山经', zz: '如犬而豹文，角如牛', yuan: '玉山，有兽焉，其状如犬而豹文，其角如牛，其名曰狡，其音如吠犬，见则其国大穰。' },
  { ty: 'xi', spd: 116, tal: { n: '见则大穰', d: '每打倒一个，我方全队回一口血。', kill(X, u) { for (const p of X.pals(u)) X.heal(u, p, u.atk * 1.2); } },
    mv: [{ n: '咬', sh: 'back', mul: .95, d: '越过前排，咬后排。' },
      { n: '角抵', sh: 'one', cd: 2, mul: 1.5, add: { brk: 2 }, d: '牛角顶上去，破甲。' },
      { n: '逐', sh: 'low', mul: 2.2, d: '追着血最少的敌人咬。' }] });
addBeast({ k: 'xibian', n: '溪边', py: 'xī biān', r: 0, spd: 104, mat: 'fire', jing: '西山经', zz: '其状如狗', yuan: '天帝之山，有兽焉，其状如狗，名曰溪边，席其皮者不蛊。' },
  { ty: 'zhan', spd: 104, tal: { n: '不蛊', d: '开场给和它同一列的队友各一次免控。', start(X, u) { for (const p of X.pals(u)) if (p.col === u.col) p.f.immune = (p.f.immune || 0) + 1; } },
    mv: [{ n: '咬', sh: 'one', mul: 1.1, d: '打正对面那一列最前面的。' },
      { n: '吠', sh: 'row', cd: 3, mul: .7, add: { down: 2 }, d: '一排受伤，攻击降低。' },
      { n: '撕', sh: 'one', mul: 2, d: '一口重咬。' }] });
addBeast({ k: 'bo', n: '驳', py: 'bó', r: 1, spd: 106, mat: 'thunder', jing: '西山经', zz: '如马，一角，虎牙爪', yuan: '中曲之山，有兽焉，其状如马而白身黑尾，一角，虎牙爪，音如鼓音，其名曰驳，是食虎豹，可以御兵。' },
  { ty: 'zhan', spd: 106, tal: { n: '食虎豹', d: '打攻击比自己高的敌人，伤害多三成。', dmg: (a, d) => d.atk > a.atk ? 1.3 : 1 },
    mv: [{ n: '角刺', sh: 'one', mul: 1.15, d: '打正对面那一列最前面的。' },
      { n: '鼓音', sh: 'row', cd: 3, mul: .75, add: { down: 2 }, d: '一声如鼓，一排受伤，攻击降低。' },
      { n: '食虎豹', sh: 'atk', mul: 2.3, d: '专挑对面攻击最高的咬。' }] });
addBeast({ k: 'shuima', n: '水马', py: 'shuǐ mǎ', r: 0, spd: 108, mat: 'ice', jing: '北山经', zz: '如马，文臂牛尾', yuan: '求如之山，滑水出焉，其中多水马，其状如马，文臂牛尾，其音如呼。' },
  { ty: 'zhan', spd: 108, tal: { n: '其音如呼', d: '普攻有四成机会让对方冰冻。' },
    mv: [{ n: '踏浪', sh: 'one', d: '打正对面那一列最前面的，四成机会冰冻。', fx(X, u, ts) { X.hit(u, ts[0], 1.05); if (X.R() < .4) X.addSt(u, ts[0], 'frz', 2); } },
      { n: '奔流', sh: 'col', cd: 2, mul: .9, d: '顺着一列冲过去。' },
      { n: '呼', sh: 'row', mul: .8, add: { frz: 2 }, d: '一声长呼，水漫一排，全部冰冻。' }] });
/* ---------- 第四批：禺强、句芒、鸾鸟、青耕、窃脂、数斯、瞿如、天马 ---------- */
addBeast({ k: 'yuqiang', n: '禺强', py: 'yú qiáng', r: 2, spd: 104, mat: 'ice', jing: '海外北经', zz: '鸟身，珥两青蛇', yuan: '北方禺强，人面鸟身，珥两青蛇，践两青蛇。' },
  { ty: 'she', spd: 104, tal: { n: '北风', d: '每次轮到它，把对面最快要出手的那只往后推一截。', turn(X, u) { const L = X.foes(u); if (L.length) X.push(L.reduce((a, b) => a.av <= b.av ? a : b), .3); } },
    mv: [{ n: '寒风', sh: 'col', mul: .8, add: { frz: 2 }, d: '一道寒风贯穿正对面一整列，全部冰冻。' },
      { n: '玄冥', sh: 'row', cd: 3, d: '风雪扫过一排：受伤，出手推后。', fx(X, u, ts) { for (const d of ts) { X.hit(u, d, .8); X.push(d, .3); } } },
      { n: '北溟', sh: 'all', d: '北海的风雪压过来：敌方全体受伤、冰冻，出手推后。', fx(X, u, ts) { for (const d of ts) { X.hit(u, d, .7, { ult: 1 }); X.addSt(u, d, 'frz', 2); X.push(d, .3); } } }] });
addBeast({ k: 'goumang', n: '句芒', py: 'gōu máng', r: 2, spd: 106, mat: 'wind', jing: '海外东经', zz: '东方之神，司春', yuan: '东方句芒，鸟身人面，乘两龙。' },
  { ty: 'kong', spd: 106, tal: { n: '司春', d: '每次轮到它，我方全队各回一小口血。', turn(X, u) { for (const p of X.pals(u)) if (p.hp < p.maxhp) X.heal(u, p, u.atk * .5); } },
    mv: [{ n: '藤', sh: 'one', mul: .9, add: { down: 2 }, d: '藤条抽在正对面那一列最前面的身上，让它攻击降低。' },
      { n: '缠', sh: 'atk', cd: 3, mul: .8, add: { stun: 1 }, d: '藤蔓缠住对面攻击最高的：受伤，眩晕。' },
      { n: '回春', sh: 'allies', d: '全队回血，清掉坏状态。', fx(X, u, ts) { for (const p of ts) { X.heal(u, p, u.atk * 2.2); X.clearBad(p); } } }] });
addBeast({ k: 'luanniao', n: '鸾鸟', py: 'luán niǎo', r: 2, spd: 108, mat: 'wind', jing: '西山经', zz: '如翟而五采文', yuan: '女床之山，有鸟焉，其状如翟而五采文，名曰鸾鸟，见则天下安宁。' },
  { ty: 'fu', spd: 108, tal: { n: '见则安宁', d: '开场给我方全队各一层盾。', start(X, u) { for (const p of X.pals(u)) X.shield(u, p, u.maxhp * .15); } },
    mv: [{ n: '啄', sh: 'one', mul: .8, d: '打正对面那一列最前面的。' },
      { n: '五采', sh: 'allies', cd: 3, d: '全队攻击提高，怒气各加 10。', fx(X, u, ts) { for (const p of ts) { X.addSt(u, p, 'up', 2); if (p !== u) X.addRage(p, 10); } } },
      { n: '天下安宁', sh: 'allies', d: '全队各得一层厚盾，清掉坏状态，再各得一次免控。', fx(X, u, ts) { for (const p of ts) { X.shield(u, p, u.maxhp * .2); X.clearBad(p); p.f.immune = (p.f.immune || 0) + 1; } } }] });
addBeast({ k: 'qinggeng', n: '青耕', py: 'qīng gēng', r: 1, spd: 114, mat: 'wind', jing: '中山经', zz: '如鹊，青身白喙', yuan: '堇理之山，有鸟焉，其状如鹊，青身白喙，白目白尾，名曰青耕，可以御疫，其鸣自叫。' },
  { ty: 'fu', spd: 114, tal: { n: '御疫', d: '每次轮到它，清掉血最少的队友身上的坏状态。', turn(X, u) { const p = X.lowPal(u); if (p) X.clearBad(p); } },
    mv: [{ n: '啄', sh: 'one', mul: .85, d: '打正对面那一列最前面的。' },
      { n: '驱疫', sh: 'allies', cd: 2, d: '全队清掉坏状态，回一口血。', fx(X, u, ts) { for (const p of ts) { X.clearBad(p); X.heal(u, p, u.atk * 1.2); } } },
      { n: '青羽', sh: 'allies', d: '全队回血，各得一次免控。', fx(X, u, ts) { for (const p of ts) { X.heal(u, p, u.atk * 2.4); p.f.immune = (p.f.immune || 0) + 1; } } }] });
addBeast({ k: 'qiezhi', n: '窃脂', py: 'qiè zhī', r: 1, spd: 108, mat: 'fire', jing: '中山经', zz: '如鸮而赤身白首', yuan: '崌山，有鸟焉，状如鸮而赤身白首，其名曰窃脂，可以御火。' },
  { ty: 'kong', spd: 108, tal: { n: '窃', d: '普攻偷走对方 15 点怒气。' },
    mv: [{ n: '窃', sh: 'one', d: '啄一下，偷走对方 15 点怒气。', fx(X, u, ts) { const d = ts[0]; X.hit(u, d, .9); if (d.alive) { d.rage = Math.max(0, d.rage - 15); X.addRage(d, 0); } X.addRage(u, 15); } },
      { n: '赤羽', sh: 'row', cd: 3, mul: .7, add: { down: 2 }, d: '一排受伤，攻击降低。' },
      { n: '夜窃', sh: 'backrow', d: '摸到后排：全体受伤，怒气各被偷走 25 点。', fx(X, u, ts) { for (const d of ts) { X.hit(u, d, .9, { ult: 1 }); if (d.alive) { d.rage = Math.max(0, d.rage - 25); X.addRage(d, 0); } } } }] });
addBeast({ k: 'shusi', n: '数斯', py: 'shǔ sī', r: 0, spd: 106, mat: 'thunder', jing: '西山经', zz: '如鸱而人足', yuan: '皋涂之山，有鸟焉，其状如鸱而人足，名曰数斯。' },
  { ty: 'she', spd: 106, tal: { n: '夜目', d: '打站在后排的敌人，伤害多两成。', dmg: (a, d) => d.row === 1 ? 1.2 : 1 },
    mv: [{ n: '啄', sh: 'one', mul: .95, d: '打正对面那一列最前面的。' },
      { n: '落羽', sh: 'col', cd: 2, mul: .9, d: '贯穿一整列。' },
      { n: '夜啼', sh: 'all', mul: .55, add: { down: 2 }, d: '敌方全体受伤，攻击降低。' }] });
addBeast({ k: 'quru', n: '瞿如', py: 'qú rú', r: 0, spd: 104, mat: 'fire', jing: '南山经', zz: '白首，三足', yuan: '祷过之山，有鸟焉，其状如䴔而白首，三足，人面，其名曰瞿如，其鸣自号也。' },
  { ty: 'she', spd: 104, tal: { n: '三足', d: '三足连踏：技能放完，怒气多加 15。' },
    mv: [{ n: '啄', sh: 'one', mul: .95, add: { burn: 2 }, d: '打正对面那一列最前面的，点着它。' },
      { n: '三足踏', sh: 'rand', cd: 2, d: '随机踏三下，每下 0.55 倍；自己怒气加 15。', fx(X, u) { for (let i = 0; i < 3; i++) { const L = X.foes(u); if (!L.length) break; X.hit(u, L[Math.floor(X.R() * L.length)], .55); } X.addRage(u, 15); } },
      { n: '自号', sh: 'all', mul: .6, add: { burn: 2 }, d: '一声叫出自己的名字：敌方全体受伤，全部点着。' }] });
addBeast({ k: 'tianma', n: '天马', py: 'tiān mǎ', r: 1, spd: 124, mat: 'wind', jing: '北山经', zz: '如白犬而黑头', yuan: '马成之山，有兽焉，其状如白犬而黑头，见人则飞，其名曰天马，其鸣自叫。' },
  { ty: 'xi', spd: 124, tal: { n: '见人则飞', d: '开场抢先出手；头两次被眩晕、魅惑、冰冻时飞起来躲开。', start(X, u) { u.av *= .3; u.f.immune = (u.f.immune || 0) + 2; } },
    mv: [{ n: '扑', sh: 'back', mul: 1, d: '越过前排，扑后排。' },
      { n: '掠', sh: 'backrow', cd: 3, mul: .7, d: '掠过后排，全体受伤。' },
      { n: '飞咬', sh: 'low', mul: 2.2, d: '从天上扑向血最少的敌人。' }] });

/* ---------- 第五批：开明兽、耳鼠、武罗、类、虎蛟 ---------- */
addBeast({ k: 'kaiming', n: '开明兽', py: 'kāi míng shòu', r: 2, spd: 90, mat: 'thunder', jing: '海内西经', zz: '类虎而九首', yuan: '昆仑南渊深三百仞。开明兽身大类虎而九首，皆人面，东向立昆仑上。' },
  { ty: 'dun', spd: 90, tal: { n: '守昆仑', d: '九个头盯着四面：后排的队友挨打时，替他们挡下三成半。', guard: (p, d) => d.row > p.row, share: .35 },
    mv: [{ n: '虎爪', sh: 'one', mul: 1, d: '打正对面那一列最前面的。' },
      { n: '东向立', sh: 'self', cd: 3, d: '面朝东立住：嘲讽，身上一层厚盾。', ok: (X, u) => !u.st.taunt, fx(X, u) { X.addSt(u, u, 'taunt', 2); X.shield(u, u, u.maxhp * .25); } },
      { n: '九首', sh: 'all', d: '九个头一齐吼：敌方全体受伤、攻击降低；自己回两成气血。', fx(X, u, ts) { for (const d of ts) { X.hit(u, d, .55, { ult: 1 }); X.addSt(u, d, 'down', 2); } X.heal(u, u, u.maxhp * .2); } }] });
addBeast({ k: 'ershu', n: '耳鼠', py: 'ěr shǔ', r: 1, spd: 116, mat: 'wind', jing: '北山经', zz: '以其尾飞', yuan: '丹熏之山，有兽焉，其状如鼠，而菟首麋身，其音如獆犬，以其尾飞，名曰耳鼠，食之不䐆，又可以御百毒。' },
  { ty: 'fu', spd: 116, tal: { n: '御百毒', d: '有它在，我方全队不会染疫。', ward: (p, d, k) => k === 'psn' },
    mv: [{ n: '啃', sh: 'one', mul: .85, d: '打正对面那一列最前面的。' },
      { n: '尾飞', sh: 'rowA', cd: 2, d: '张开尾巴飞一圈：血最少的队友那一排各回一口血，各得一层薄盾。', ok: (X, u) => X.pals(u).some(p => p.hp / p.maxhp < .8), fx(X, u, ts) { for (const p of ts) { X.heal(u, p, u.atk * 1.8); X.shield(u, p, u.maxhp * .1); } } },
      { n: '百毒不侵', sh: 'allies', d: '全队回血，清掉坏状态，攻击提高。', fx(X, u, ts) { for (const p of ts) { X.clearBad(p); X.heal(u, p, u.atk * 2.2); X.addSt(u, p, 'up', 2); } } }] });
addBeast({ k: 'wuluo', n: '武罗', py: 'wǔ luó', r: 1, spd: 110, mat: 'thunder', jing: '中山经', zz: '豹文，鸣如鸣玉', yuan: '青要之山，实惟帝之密都。武罗司之，其状人面而豹文，小要而白齿，而穿耳以鐻，其鸣如鸣玉。' },
  { ty: 'kong', spd: 110, tal: { n: '鸣玉', d: '每次轮到她，先让对面攻击最高的破甲。', turn(X, u) { const L = X.foes(u); if (L.length) X.addSt(u, L.reduce((a, b) => a.atk >= b.atk ? a : b), 'brk', 2); } },
    mv: [{ n: '豹文', sh: 'one', mul: .9, add: { brk: 2 }, d: '打正对面那一列最前面的，破甲。' },
      { n: '鸣玉', sh: 'row', cd: 3, mul: .6, add: { brk: 2, down: 2 }, d: '一声如玉：一排受伤，破甲、攻击降低。' },
      { n: '密都', sh: 'all', d: '帝之密都的门关上：敌方全体受伤、破甲，身上的盾全部打碎。', fx(X, u, ts) { for (const d of ts) { if (d.shield > 0) { d.shield = 0; X.E({ e: 'shield', d: d.id, sh: 0 }); } X.hit(u, d, .55, { ult: 1 }); X.addSt(u, d, 'brk', 3); } } }] });
addBeast({ k: 'lei', n: '类', py: 'lèi', r: 0, spd: 104, mat: 'wind', jing: '南山经', zz: '如狸而有髦', yuan: '亶爰之山，有兽焉，其状如狸而有髦，其名曰类，自为牝牡，食者不妒。' },
  { ty: 'fu', spd: 104, tal: { n: '自为牝牡', d: '自己顾得了自己：每次轮到它，先给自己回一口血。', turn(X, u) { if (u.hp < u.maxhp) X.heal(u, u, u.atk * 1.2); } },
    mv: [{ n: '抓', sh: 'one', mul: .85, d: '打正对面那一列最前面的。' },
      { n: '舐', sh: 'rowA', cd: 2, d: '治疗血最少的队友那一排。', ok: (X, u) => X.pals(u).some(p => p.hp / p.maxhp < .75), fx(X, u, ts) { for (const p of ts) X.heal(u, p, u.atk * 2.4); } },
      { n: '不妒', sh: 'allies', d: '全队回血，攻击提高。', fx(X, u, ts) { for (const p of ts) { X.heal(u, p, u.atk * 2); X.addSt(u, p, 'up', 2); } } }] });
addBeast({ k: 'hujiao', n: '虎蛟', py: 'hǔ jiāo', r: 0, spd: 106, mat: 'ice', jing: '南山经', zz: '鱼身而蛇尾', yuan: '祷过之山，泿水出焉，其中有虎蛟，其状鱼身而蛇尾，其音如鸳鸯，食者不肿，可以已痔。' },
  { ty: 'zhan', spd: 106, tal: { n: '蛇尾', d: '普攻咬完，尾巴再抽它身后那只半下。' },
    mv: [{ n: '咬', sh: 'one', d: '咬正对面那一列最前面的，尾巴再抽它身后那只。', fx(X, u, ts) { const d = ts[0]; X.hit(u, d, 1.05); const b = X.foes(u).find(v => v.col === d.col && v.row > d.row); if (b) X.hit(u, b, .55); } },
      { n: '甩尾', sh: 'row', cd: 3, mul: .75, d: '蛇尾横扫一排。' },
      { n: '翻江', sh: 'col', mul: 1.5, add: { frz: 2 }, d: '顺着一列翻过去，全部冰冻。' }] });

/* ---------- 第六批：乘黄、吉量、计蒙、豪彘、孟槐 ---------- */
addBeast({ k: 'chenghuang', n: '乘黄', py: 'chéng huáng', r: 2, spd: 110, mat: 'wind', jing: '海外西经', zz: '如狐，背上有角', yuan: '白民之国在龙鱼北，白身被发。有乘黄，其状如狐，其背上有角，乘之寿二千岁。' },
  { ty: 'fu', spd: 110, tal: { n: '寿二千岁', d: '队友里头一个倒下的，等轮到乘黄时把他驮回来，带四成气血。每场一次。', turn(X, u) { if (!u.f.rv) { const d = X.dead(u)[0]; if (d) { u.f.rv = 1; X.E({ e: 'talent', u: u.id, n: '寿二千岁' }); X.revive(d, .4); } } } },
    mv: [{ n: '尾扫', sh: 'one', mul: .85, d: '打正对面那一列最前面的。' },
      { n: '延寿', sh: 'allies', cd: 3, d: '全队回一口血，攻击提高。', fx(X, u, ts) { for (const p of ts) { X.heal(u, p, u.atk * 1.6); X.addSt(u, p, 'up', 2); } } },
      { n: '乘之', sh: 'allies', d: '全队回血，各得一层盾，怒气各加 15。', fx(X, u, ts) { for (const p of ts) { X.heal(u, p, u.atk * 2.6); X.shield(u, p, u.maxhp * .14); if (p !== u) X.addRage(p, 15); } } }] });
addBeast({ k: 'jiliang', n: '吉量', py: 'jí liáng', r: 1, spd: 120, mat: 'fire', jing: '海内北经', zz: '缟身朱鬣', yuan: '犬封国有文马，缟身朱鬣，目若黄金，名曰吉量，乘之寿千岁。' },
  { ty: 'fu', spd: 120, tal: { n: '乘之', d: '每次轮到它，让我方攻击最高的队友往前赶一截。', turn(X, u) { const L = X.pals(u).filter(p => p !== u); if (L.length) X.pull(L.reduce((a, b) => a.atk >= b.atk ? a : b), .25); } },
    mv: [{ n: '踢', sh: 'one', mul: .85, d: '打正对面那一列最前面的。' },
      { n: '千里', sh: 'allies', cd: 3, d: '驮起攻击最高的队友：让他马上出手，攻击提高。', fx(X, u, ts) { const L = ts.filter(p => p !== u); if (!L.length) return; const p = L.reduce((a, b) => a.atk >= b.atk ? a : b); X.addSt(u, p, 'up', 2); X.pull(p, 1); } },
      { n: '寿千岁', sh: 'allies', d: '攻击最高的队友怒气加 50，其余各加 15；全队回一口血。', fx(X, u, ts) { const L = ts.filter(p => p !== u), top = L.length ? L.reduce((a, b) => a.atk >= b.atk ? a : b) : null; for (const p of ts) { X.heal(u, p, u.atk * 1.6); if (p !== u) X.addRage(p, p === top ? 50 : 15); } } }] });
addBeast({ k: 'jimeng', n: '计蒙', py: 'jì méng', r: 1, spd: 102, mat: 'ice', jing: '中山经', zz: '人身而龙首', yuan: '光山，神计蒙处之，其状人身而龙首，恒游于漳渊，出入必有飘风暴雨。' },
  { ty: 'she', spd: 102, tal: { n: '飘风暴雨', d: '每次轮到它，先落一阵风雨：打对面随便一只一下，把它往后推一截。', turn(X, u) { const L = X.foes(u); if (L.length) { const d = L[Math.floor(X.R() * L.length)]; X.hit(u, d, .35); if (d.alive) X.push(d, .25); } } },
    mv: [{ n: '飘风', sh: 'col', mul: .8, d: '一阵风贯穿一整列。' },
      { n: '暴雨', sh: 'row', cd: 3, mul: .75, add: { frz: 2 }, d: '暴雨浇过一排，全部冰冻。' },
      { n: '漳渊', sh: 'all', d: '漳渊的水翻上来：敌方全体受伤，出手推后。', fx(X, u, ts) { for (const d of ts) { X.hit(u, d, .7, { ult: 1 }); if (d.alive) X.push(d, .3); } } }] });
addBeast({ k: 'haozhi', n: '豪彘', py: 'háo zhì', r: 0, spd: 84, mat: 'thunder', jing: '西山经', zz: '如豚而白毛', yuan: '竹山，有兽焉，其状如豚而白毛，毛大如笄而黑端，名曰豪彘。' },
  { ty: 'dun', spd: 84, tal: { n: '毛如笄', d: '一身硬毛：谁打它，谁挨三成反伤。一直有。', start(X, u) { X.addSt(u, u, 'thorn', 99); } },
    mv: [{ n: '拱', sh: 'one', mul: 1, d: '打正对面那一列最前面的。' },
      { n: '竖毛', sh: 'self', cd: 3, d: '嘲讽，身上一层盾。', ok: (X, u) => !u.st.taunt, fx(X, u) { X.addSt(u, u, 'taunt', 2); X.shield(u, u, u.maxhp * .2); } },
      { n: '射毛', sh: 'all', mul: .5, add: { brk: 2 }, d: '硬毛射出去：敌方全体受伤、破甲。' }] });
addBeast({ k: 'menghuai', n: '孟槐', py: 'mèng huái', r: 0, spd: 88, mat: 'fire', jing: '北山经', zz: '赤豪，可以御凶', yuan: '谯明之山，有兽焉，其状如貆而赤豪，其音如榴榴，名曰孟槐，可以御凶。' },
  { ty: 'dun', spd: 88, tal: { n: '御凶', d: '首领打它，伤害少三成半。', hurt: (d, a) => a.boss ? .65 : 1 },
    mv: [{ n: '咬', sh: 'one', mul: 1, d: '打正对面那一列最前面的。' },
      { n: '赤豪', sh: 'self', cd: 3, d: '竖起赤豪：嘲讽，身上一层盾。', ok: (X, u) => !u.st.taunt, fx(X, u) { X.addSt(u, u, 'taunt', 2); X.shield(u, u, u.maxhp * .22); } },
      { n: '榴榴', sh: 'allies', d: '全队各得一层盾，各一次免控。', fx(X, u, ts) { for (const p of ts) { X.shield(u, p, u.maxhp * .12); p.f.immune = (p.f.immune || 0) + 1; } } }] });

/* ---------- 第七批：何罗鱼、肥遗、酸与、飞鼠、从从 ---------- */
addBeast({ k: 'heluo', n: '何罗鱼', py: 'hé luó yú', r: 1, spd: 108, mat: 'ice', jing: '北山经', zz: '一首而十身', yuan: '谯明之山，谯水出焉，其中多何罗之鱼，一首而十身，其音如吠犬，食之已痈。' },
  { ty: 'she', spd: 108, tal: { n: '一首十身', d: '招招都是连打；普攻和技能每打中一下，自己怒气多加 2。' },
    mv: [{ n: '三身', sh: 'one', d: '三个身子轮着撞正对面那一列最前面的。', fx(X, u, ts) { for (let i = 0; i < 3; i++) { if (!ts[0].alive) break; X.hit(u, ts[0], .36); X.addRage(u, 2); } } },
      { n: '吠', sh: 'rand', cd: 2, d: '叫一声，六个身子随机各撞一下。', fx(X, u) { for (let i = 0; i < 6; i++) { const L = X.foes(u); if (!L.length) break; X.hit(u, L[Math.floor(X.R() * L.length)], .34); X.addRage(u, 2); } } },
      { n: '十身', sh: 'rand', d: '十个身子全撞出去，撞到谁算谁。对面剩得越少，越疼。', fx(X, u) { for (let i = 0; i < 10; i++) { const L = X.foes(u); if (!L.length) break; X.hit(u, L[Math.floor(X.R() * L.length)], .32, { ult: 1 }); } } }] });
addBeast({ k: 'feiyi', n: '肥遗', py: 'féi yí', r: 1, spd: 106, mat: 'fire', jing: '西山经', zz: '六足四翼', yuan: '太华之山，有蛇焉，名曰肥遗，六足四翼，见则天下大旱。' },
  { ty: 'she', spd: 106, tal: { n: '见则大旱', d: '开场让对面全体灼烧三回合。', start(X, u) { for (const d of X.foes(u)) X.addSt(u, d, 'burn', 3); } },
    mv: [{ n: '旱', sh: 'one', mul: .95, add: { burn: 2 }, d: '打正对面那一列最前面的，灼烧。' },
      { n: '六足', sh: 'col', cd: 2, mul: .9, add: { burn: 2 }, d: '六足踏过一整列，灼烧。' },
      { n: '天下大旱', sh: 'all', d: '敌方全体受伤；烧着的再挨一下。', fx(X, u, ts) { for (const d of ts) { X.hit(u, d, .6, { ult: 1 }); if (d.alive && d.st.burn) X.hit(u, d, .45, { ult: 1 }); } } }] });
addBeast({ k: 'suanyu', n: '酸与', py: 'suān yǔ', r: 1, spd: 104, mat: 'wind', jing: '北山经', zz: '四翼、六目、三足', yuan: '景山，有鸟焉，其状如蛇，而四翼、六目、三足，名曰酸与，其鸣自詨，见则其邑有恐。' },
  { ty: 'kong', spd: 104, tal: { n: '见则有恐', d: '开场让对面全体攻击降低。', start(X, u) { for (const d of X.foes(u)) X.addSt(u, d, 'down', 2); } },
    mv: [{ n: '啄', sh: 'one', mul: .9, add: { down: 2 }, d: '打正对面那一列最前面的，攻击降低。' },
      { n: '六目', sh: 'row', cd: 3, mul: .6, add: { down: 2 }, d: '六只眼睛盯住一排：受伤，攻击降低。' },
      { n: '其邑有恐', sh: 'all', d: '叫一声自己的名字：敌方全体受伤；攻击已经降低的，吓晕一回合。', fx(X, u, ts) { for (const d of ts) { const dn = d.st.down; X.hit(u, d, .5, { ult: 1 }); if (dn) X.addSt(u, d, 'stun', 1); } } }] });
addBeast({ k: 'feishu', n: '飞鼠', py: 'fēi shǔ', r: 0, spd: 126, mat: 'wind', jing: '北山经', zz: '以其背飞', yuan: '天池之山，有兽焉，其状如兔而鼠首，以其背飞，其名曰飞鼠。' },
  { ty: 'xi', spd: 126, tal: { n: '以其背飞', d: '开场抢先出手；每次轮到它，先给自己套一层薄盾。', start(X, u) { u.av *= .3; }, turn(X, u) { X.shield(u, u, u.maxhp * .1); } },
    mv: [{ n: '咬', sh: 'back', mul: 1, d: '越过前排，咬后排。' },
      { n: '滑翔', sh: 'backrow', cd: 3, mul: .65, d: '滑过后排，全体受伤。' },
      { n: '扑', sh: 'low', mul: 2.2, d: '扑向血最少的敌人。' }] });
addBeast({ k: 'congcong', n: '从从', py: 'cóng cóng', r: 0, spd: 122, mat: 'thunder', jing: '东山经', zz: '如犬，六足', yuan: '栒状之山，有兽焉，其状如犬，六足，其名曰从从，其鸣自詨。' },
  { ty: 'xi', spd: 122, tal: { n: '六足', d: '六条腿跑得快：每次轮到它，三成机会连着再动一次。', turn(X, u) { if (X.R() < .3) u.f.again = 1; } },
    mv: [{ n: '咬', sh: 'back', mul: .95, d: '越过前排，咬后排。' },
      { n: '绕', sh: 'one', cd: 2, mul: 1.3, add: { down: 2 }, d: '绕着正对面的咬一圈，攻击降低。' },
      { n: '追', sh: 'low', mul: 2.1, d: '追着血最少的咬。' }] });

/* ---------- 品级：凡、灵、仙、神。神品九只：三战（穷奇、夔、雷兽）、三射（烛龙、金乌、鸩）、一盾（陆吾）、两辅（凤皇、帝江）。其余原来的神品都是仙品 ---------- */
const GODS = ['qiongqi', 'kui', 'zhulong', 'jinwu', 'leishou', 'zhen', 'luwu', 'fenghuang', 'dijiang'];
for (const k of GODS) BK[k].r = 3;
/* ---------- 流派：六套，一套一个核心，其余五只都是来帮它的。
   用户 12-07 定的：防御、辅助的三只神品（陆吾、凤皇、帝江）本来就是帮别人的，不带流派，是通用的；
   核心是四只输出的神品（穷奇、夔、烛龙、金乌）加两只提起来当核心的仙品（祝融、应龙）。字段还叫 god，其实是「核心」。
   队友是照 tools/arch12.js 搜出来、tools/arch11.js 量过的。有的照着站，缺的布阵页会拿别的顶上；没有核心就成不了型 ---------- */
const T6 = (f, b) => f.map((k, i) => ({ k, row: 0, col: [1, 0, 2][i] })).concat(b.map((k, i) => ({ k, row: 1, col: [1, 0, 2][i] })));   // 前排三只、后排三只，各自先写的站正中
PRESETS.push(
  { n: '收割', god: 'qiongqi', d: '核心穷奇，出手最慢：肥遗开场把对面全点着、朱厌加攻，先把血压下来；酸与压低对面的攻击，当康顶着；文鳐鱼攒怒气，让穷奇多咬几轮', team: T6(['dangkang', 'qiongqi', 'zhuyan'], ['feiyi', 'wenyao', 'suanyu']), sup: { luwu: 'dangkang', fenghuang: 'wenyao', dijiang: 'zhuyan' } },
  { n: '雷震', god: 'kui', d: '核心夔，打晕着的必暴击：灌灌喝晕、酸与吓晕，九尾狐再魅惑一只，对面出不了几次手；朱厌加攻，旋龟顶在前面', team: T6(['xuangui', 'kui', 'zhuyan'], ['suanyu', 'guanguan', 'jiuwei']), sup: { luwu: 'xuangui', fenghuang: 'guanguan', dijiang: 'zhuyan' } },
  { n: '清场', god: 'zhulong', d: '核心烛龙，打全场、越杀越凶：吉量驮着它抢先出手，给它加攻、加怒气，文鳐鱼给全队攒怒气，朱厌开场加攻；旋龟、当康顶在前面', team: T6(['xuangui', 'zhuyan', 'dangkang'], ['zhulong', 'wenyao', 'jiliang']), sup: { luwu: 'xuangui', fenghuang: 'dangkang', dijiang: 'wenyao' } },
  { n: '十日', god: 'jinwu', d: '核心金乌，六只一起打：开场带满九个日，第一手就十个日一起砸；之后队友每出一次手，太阳跟着补一下，身上再攒一个日。肥遗开场点火、朱厌加攻，酸与压着对面，当康、旋龟顶在前面', team: T6(['dangkang', 'xuangui', 'zhuyan'], ['jinwu', 'suanyu', 'feiyi']), sup: { luwu: 'dangkang', fenghuang: 'zhuyan', dijiang: 'xuangui' } },
  { n: '灼烧', god: 'zhurong', d: '核心祝融，火越烧越旺：祝融在，我方点的火能一层层叠上去，每层每回合都烧；神品鸩给对面上毒，敌人越残血毒越疼，又有火又有毒的两样都多烧五成，专磨首领；毕方让火蔓延，祝融的大招把身上的火按层数一口气引爆；朱厌加攻，当康、旋龟顶着', team: T6(['dangkang', 'zhuyan', 'xuangui'], ['zhurong', 'zhen', 'bifang']), sup: { luwu: 'dangkang', fenghuang: 'xuangui', dijiang: 'zhuyan' } },
  { n: '冰封', god: 'yinglong', d: '核心应龙，打带冰的多三成半：化蛇开场冻住全体，水马、虎蛟边打边冻；旋龟顶在前面', team: T6(['xuangui', 'shuima', 'hujiao'], ['yinglong', 'huashe', 'fuzhu']), sup: { luwu: 'xuangui', fenghuang: 'shuima', dijiang: 'fuzhu' } },
  { n: '雷鼓', god: 'leishou', d: '核心雷兽，挨打还手：我方谁挨打，雷就劈回出手的那只，大招开两回合雷暴。当康嘲讽、豪彘一身硬毛，挨打还带反伤；武罗让对面破甲，酸与压低对面的攻击，九尾狐魅惑一只', team: T6(['dangkang', 'leishou', 'haozhi'], ['wuluo', 'suanyu', 'jiuwei']), sup: { luwu: 'haozhi', fenghuang: 'jiuwei', dijiang: 'suanyu' } });
// 三只通用的神品：放进哪一套都算一只队友（一套最多算五只），核心的羁绊不掉
const BOND_WILD = ['luwu', 'fenghuang', 'dijiang'];
// 通用的三只自己带的光环：它在阵上，全队的 [攻击, 气血] 加这么多（不管是哪一套、凑没凑成）。帝江的本事在抢出手上，不另加
const WILD_AURA = { luwu: [.05, .15], fenghuang: [.12, .08], dijiang: [0, 0] };
// sup：手里有陆吾、凤皇、帝江的时候，它替掉这一套里的哪一只（一只只换着量出来的）。presetTeam：一套流派照手里有哪几只通用的排出来的阵
const presetTeam = (p, has) => { const S2 = p.sup || {}, swaps = [], team = p.team.map(t => ({ ...t })); for (const w of BOND_WILD) { const t = has(w) && S2[w] && team.find(x => x.k === S2[w]); if (t) { swaps.push([w, t.k]); t.k = w; } } return [team, swaps]; };
/* ---------- 羁绊：流派里核心的队友每有一只在阵上，核心的攻击、气血各加一截，全队也加一点。每套加多少是量出来的（tools/arch11.js），量到六套差不多强 ---------- */
const BOND_X = { leishou: [.1, .1, .03, .03], qiongqi: [.12, .12, .03, .03], kui: [.1, .1, .02, .02], zhulong: [.15, .15, .05, .05], jinwu: [.08, .08, .02, .02], zhurong: [.12, .12, .05, .04], yinglong: [.15, .15, .05, .05] };   // 每有一只队友在阵上：[核心的攻击, 核心的气血, 全队的攻击, 全队的气血]
const BONDS = {}; for (const p of PRESETS) BONDS[p.god] = { n: p.n, mates: p.team.map(t => t.k).filter(k => k !== p.god) };
const bondN = (k, ks) => BONDS[k] ? Math.min(5, BONDS[k].mates.filter(q => ks.includes(q)).length + BOND_WILD.filter(q => ks.includes(q)).length) : 0;
const bondSpec = (k, ks) => { const n = bondN(k, ks), x = BOND_X[k]; return n ? { bondN: n, batk: x[0] * n, bhp: x[1] * n } : null; };
// 一队人各自吃到的羁绊：神品吃自己那份，全队再吃神品带来的那份（两只神品各带各的，叠着算）
const bondTeam = L0 => { const L = L0.map(s => s.batk || s.bhp || s.bondN ? { ...s, batk: 0, bhp: 0, bondN: 0 } : s), ks = L.map(s => s.k); let ta = 0, th = 0; for (const w of BOND_WILD) if (ks.includes(w)) { ta += WILD_AURA[w][0]; th += WILD_AURA[w][1]; } const out = L.map(s => { const b = BONDS[s.k] && bondSpec(s.k, ks); if (b) { ta += BOND_X[s.k][2] * b.bondN; th += BOND_X[s.k][3] * b.bondN; } return b ? { ...s, ...b } : s; }); return ta || th ? out.map(s => ({ ...s, batk: (s.batk || 0) + ta, bhp: (s.bhp || 0) + th })) : out; };
// 羁绊写成一句话：n 只队友在阵上，加了多少
const bondTxt = (k, n) => { const x = BOND_X[k], pc = v => Math.round(v * n * 100) + '%', two = (a, h) => a && h ? (a === h ? `攻击、气血 +${pc(a)}` : `攻击 +${pc(a)}、气血 +${pc(h)}`) : a ? `攻击 +${pc(a)}` : h ? `气血 +${pc(h)}` : ''; return [two(x[0], x[1]) && BK[k].n + two(x[0], x[1]), two(x[2], x[3]) && '全队' + two(x[2], x[3])].filter(Boolean).join('，'); };
