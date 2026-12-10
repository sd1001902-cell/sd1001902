/* ================= 存档、养成、关卡 =================
   这个文件不碰画面。S 是存档；G3 是数值；下面是挂机、抽卡、进阶、升技能、主线、不周山、秘境。 */
const SAVE3 = 'shq_v3';
const G3 = {
  rate: [.69, .25, .05, .01], pity10: 10, pity60: 60, pityGod: 180,   // 凡 / 灵 / 仙 / 神；十抽必出灵以上，六十抽必出仙以上，一百八十抽必出神
  godW: { qiongqi: 1, kui: 1, zhulong: 1, jinwu: 1, leishou: 1, zhen: 1, luwu: 1, fenghuang: 1, dijiang: 1 },   // 神品九只：三战、三射（烛龙、金乌、鸩）、一盾、两辅，各占一份
  maxLv: 100, expNeed: l => Math.round(12.75 * (3 * l * l + 3 * l + 1)),   // 用户 12-08：主线推完七十级上下。到 l 级一共要 12.75×(l³−1)：照进度表玩的号第一天十三级、主线通关七十级；七十级往后靠主线炼狱、不周山三百层往上（一关五分之一级）
  idleCap: 12, freeCap: 3, tryDay: 10, tryCap: 30, soulDay: 20, soulCap: 60, signFu: 5, hunFu: 30,   // 每天签到给几张符；几个兽魂换一张符
  advMax: 5, advYin: [1, 1, 2, 2, 3], advMat: [4, 8, 12, 18, 25], yinPrice: [6, 25, 150, 600], dupHun: [2, 8, 30, 120],
  slMax: 5, slCost: l => !HELL_ON || l < 3 ? 5 + l * 5 : l === 3 ? 40 : 60, slRare: l => !HELL_ON || l < 3 ? 0 : l === 3 ? 8 : 16,   // 升技能要的材料：零到三级 5、10、15；三升四 40 外加 8 个精，四升五 60 外加 16 个精（用户：三升四起就要稀有材料，数量也要提上去）。精只有秘境的炼狱掉
};
const ADV_N = ['未进阶', '一阶', '二阶', '三阶', '四阶', '五阶 · 觉醒'];
const ADV_D = ['气血、攻击、防御各 +12%', '再 +12%；技能效果 +25%', '再 +12%', '再 +12%；每次放完大招留 30 怒气', '再 +12%；觉醒换形态，大招效果 +30%'];
const POOL3 = BEASTS.filter(b => !b.foe).map(b => b.k);
const MAT_K = ['fire', 'ice', 'thunder', 'wind'], MAT_N = { fire: '丹火', ice: '玄冰', thunder: '惊雷', wind: '长风' }, MAT_C = { fire: '#d9502f', ice: '#3f93b4', thunder: '#6a55b0', wind: '#3f9a78' };
let S = null;
const now3 = () => Date.now(), day3 = () => Math.floor((Date.now() + 7 * 36e5) / 864e5);
function newState() {
  const own = {}; for (const k of ['lili', 'xingxing', 'lushu']) own[k] = { adv: 0, sl: [0, 0, 0], yin: 0 };
  return { v: 3, soulV: 2, expV: 2, lv: 1, exp: 0, fu: 12, hun: 0, mats: { fire: 0, ice: 0, thunder: 0, wind: 0 }, own, team: [{ k: 'lili', row: 0, col: 1 }, { k: 'xingxing', row: 1, col: 0 }, { k: 'lushu', row: 1, col: 1 }],
    main: 0, mainH: 0, tower: 0, yu: 0, souls: [], soulId: 0, soulWant: 'dansu', soulF: 0, stry: 20, land: { fire: 0, ice: 0, thunder: 0, wind: 0 }, hell: { fire: 0, ice: 0, thunder: 0, wind: 0 }, rare: { fire: 0, ice: 0, thunder: 0, wind: 0 }, tries: 20, free: 1, day: day3(), idleT: now3(), pity: [0, 0], pulls: 0, seen: {}, set: { sfx: 1, bgm: 1, bgmV: 1, vol: .5, spd: 1, manual: 0, fast: 0 } };
}
// 原来的升级曲线（12-08 以前）：主线每关给的经验还照它算，绝对数不变；老存档照总经验换成新等级
const expOld = l => l < 40 ? Math.round(45 * Math.pow(1.12, l - 1)) : Math.round(3338 * (1 + (l - 39) * .12));
const lvOldMain = i => i < 30 ? 1 + Math.round(i * 1.3) : i < 90 ? 40 + Math.round((i - 30) * .55) : 73 + Math.round((i - 90) * .45);
// 照进度表玩的号（tools/journey.js … pace，七个种子取中间那个）开始第 q 章时是几级：各处妖物的等级照这个定，妖物和人差不多一样高，强弱交给倍数表
const LV_Q = [1, 4, 12, 17, 22, 27, 32, 37, 41, 45, 50, 54, 58, 61, 65, 70, 73], lvQ = q => { q = Math.max(0, Math.min(16, q)); const a = Math.floor(q), b = Math.min(16, a + 1); return LV_Q[a] + (LV_Q[b] - LV_Q[a]) * (q - a); };
function lvFromExp(E) { let lv = 1; while (lv < G3.maxLv && E >= G3.expNeed(lv)) { E -= G3.expNeed(lv); lv++; } return [lv, Math.round(E)]; }
function load3() { try { const d = JSON.parse(localStorage.getItem(SAVE3) || 'null'); if (d && d.v === 3) { S = Object.assign(newState(), d); S.set = Object.assign(newState().set, d.set || {}); S.team = S.team.filter(t => S.own[t.k] && t.row < 2); if (!(d.set || {}).bgmV) { S.set.bgm = 1; S.set.bgmV = 1; } if (!d.soulV) { S.soulV = 2; if (S.main >= 30) { grantSouls(); S.soulNew = 1; } }
    if (!d.expV) { let E = S.exp; for (let l = 1; l < S.lv; l++) E += expOld(l); [S.lv, S.exp] = lvFromExp(E); S.expV = 2; }   // 12-08 升级放慢：老存档照攒下的总经验换成新等级
    if (d.soulV < 2) { S.soulV = 2; for (const p of S.souls) for (let e = Math.floor(p.lv / SUB_STEP) - Math.floor(p.lv / 5); e > 0; e--) soulEvent(p); }   // 原来是每五级涨一条、一共只有两条副属性；改成每三级以后，已经强化过的把少的那几次补上
    return; } } catch (e) { } S = newState(); }
function save3() { try { localStorage.setItem(SAVE3, JSON.stringify(S)); } catch (e) { } }
function daily3() { const d = day3(); if (d > S.day) { const n = d - S.day; S.free = Math.min(G3.freeCap, S.free + n); S.tries = Math.max(S.tries, Math.min(G3.tryCap, S.tries + n * G3.tryDay)); S.stry = Math.max(S.stry, Math.min(G3.soulCap, S.stry + n * G3.soulDay)); S.day = d; S.fu += G3.signFu; S.signT = 1; S.bounty = [0, 0, 0]; S.raid = null; if (S.arena) { const A = S.arena, t = arenaTier(A.r); A.left = ARENA_TRY; A.seed++; if (S.main >= ARENA_OPEN) { S.fu += 1 + Math.floor(t / 2); S.yu += 30 + 20 * t; S.arenaT = 1; } } }
  if (!S.bounty) S.bounty = [0, 0, 0]; if (S.abyss == null) S.abyss = 0; if (!S.raid) S.raid = { best: 0, got: 0, left: RAID_TRY }; if (!S.arena) S.arena = { r: 1000, left: ARENA_TRY, seed: 1, top: 0 }; }   // 新的一天：免费抽、秘境次数、签到灵符、三张新悬赏
// 兑换码（设置里填）。码不明写在这里，只比对算出来的一个数；空格、横杠、大小写不管。用户 12-08 定的规矩：兑换码不给抽式神的灵符（以前给灵符的三个都停了），重置次数的码一天最多用一次（记在 S.codes.dayAt）
const codeH = s => { let h = 5381; for (const c of s) h = (Math.imul(h, 33) ^ c.codePointAt(0)) >>> 0; return h; };
const CODES3 = { 2488503972: 'day', 296998225: 'day', 3410558579: 'qd50', 2955781133: 'qd50', 1123958043: 'qd50b', 1316499534: 'qd50b', 2536070670: 'off', 2475864874: 'off', 2406282412: 'off', 201819671: 'off', 2488500650: 'off', 3763823561: 'off' };
// 重置的是：悬赏三张榜、讨伐、演武、山海游（这一趟走完了才重开，走到一半的不动）、相柳之渊和秘境的次数回到上限。免费抽、签到、挂机不动
function redeem3(raw) { const s = String(raw || '').replace(/[\s\-—_·]/g, '').toUpperCase(); const t = CODES3[codeH(s)]; if (!t) return null;
  if (t === 'off') return { off: 1 };
  // 契斗卡包码（用户 12-10 要的）：一个存档只能用一次
  if (/^qd50/.test(t)) { if (!S.codes) S.codes = {}; if (S.codes[t]) return { used: 1 }; const q = typeof QDUI !== 'undefined' && QDUI.st ? QDUI.st() : (S.qd = S.qd || {}); q.packs = (q.packs || 0) + 50; S.codes[t] = 1; save3(); return { packs: 50 }; }
  daily3(); if (!S.codes) S.codes = {}; if (S.codes.dayAt === S.day) return { today: 1 }; S.codes.dayAt = S.day;
  S.bounty = [0, 0, 0]; S.raid = { best: 0, got: 0, left: RAID_TRY }; S.arena.left = ARENA_TRY; S.arena.seed++;
  const on = S.rogue && S.rogue.day === S.day, mid = !!on && !S.rogue.over; if (on && !mid) S.rogue = null;
  S.stry = Math.max(S.stry, G3.soulCap); S.tries = Math.max(S.tries, G3.tryCap); save3(); return { mid }; }
// 一只异兽上场时的样子
// 凡品图鉴（用户 12-08：最普通的式神从头到尾用不到、太浪费，挑了「收集进阶给全队加成」）：手里每只凡品每进一阶，我方全队攻击、气血永久 +0.1%；二十只全进满五阶合起来 +10%
const FAN_STEP = .001, fanBonus = () => { let n = 0; for (const k in S.own) if (BK[k] && BK[k].r === 0) n += S.own[k].adv || 0; return n * FAN_STEP; };
const spec3 = t => ({ k: t.k, row: t.row, col: t.col, lv: S.lv, adv: S.own[t.k].adv, sl: S.own[t.k].sl, gear: gearOf(t.k), fan: fanBonus() });
// 战斗力：一只的气血、攻击（连暴击、速度一起折进去）、防御合成一个数，技能每级多半成，凑齐四件套多 6%。
// 权重是量出来的（各个号在各处五成胜率的那个倍数上，我方战力 ÷ 妖物战力最不散的一组）；妖物的战力再乘 .75，这样两边一样大差不多是五五开——只是差不多，上下能差三四成
const powerOf = sp => { const st = gridStats(sp), off = st.atk * (1 + Math.min(1, st.crit) * (st.cdmg - 1)) * Math.sqrt(st.spd / 100); return (st.hp * .06 + off * 3 + st.def * 1.5) * (1 + .05 * ((sp.sl || [0, 0, 0]).reduce((a, b) => a + b, 0))) * (st.s4 ? 1.06 : 1); };
const power3 = k => Math.round(powerOf(spec3({ k }))), teamPower = (T = S.team) => bondTeam(T.filter(t => S.own[t.k]).map(spec3)).reduce((a, sp) => a + Math.round(powerOf(sp)), 0);   // 小队的战力连羁绊一起算
const foePower = st => Math.round(st.team.reduce((a, s) => a + powerOf({ ...s, lv: st.lv, mul: st.mul, hpx: (s.hpx || 1) * (st.hpx || 1) }), 0) * .75);
function addExp(n) { const ups = []; S.exp += Math.round(n); while (S.lv < G3.maxLv && S.exp >= G3.expNeed(S.lv)) { S.exp -= G3.expNeed(S.lv); S.lv++; ups.push(S.lv); } return ups; }
function addMats(n, ks = MAT_K, rnd = Math.random) { const got = {}; for (let i = 0; i < n; i++) { const k = ks[Math.floor(rnd() * ks.length)]; S.mats[k]++; got[k] = (got[k] || 0) + 1; } return got; }
/* ---------- 挂机：主线推得越远，给得越多 ---------- */
const idleRate = () => ({ exp: 30 + S.main * 9, fu: .15 + S.main * .0025, mat: 1 + S.main * .06, yu: S.main >= SOUL_OPEN ? 3 + S.main * .08 : 0 });   // 开了御魂以后，挂机也攒玉屑
function idlePending() { const h = Math.min(G3.idleCap, (now3() - S.idleT) / 36e5 * (S.set.fast ? 30 : 1)), r = idleRate(); return { h, exp: Math.floor(h * r.exp), fu: Math.floor(h * r.fu), mat: Math.floor(h * r.mat), yu: Math.floor(h * r.yu) }; }
function claimIdle() { const p = idlePending(); if (p.h < 1 / 120) return null; S.idleT = now3(); S.fu += p.fu; S.yu += p.yu; p.mats = addMats(p.mat); p.ups = addExp(p.exp); save3(); return p; }
/* ---------- 抽卡 ---------- */
// 自选池（原来是三天一换的限时池，用户 12-07 改的：「限时卡池换成自选卡池，自己可以选择」）。主打哪只神品、哪只仙品自己选（S.pick），随时能换；
// 选的两只里有流派核心的话，那一套里灵品、凡品的队友也更容易出。没选过的号，先照原来轮到的那一期摆着（UP_LIST 只剩这一个用处）。
// 各档的概率和常驻一样、保底通用；只是抽到神品时一半是主打的那只（歪了下一只神品必是它），抽到仙品时一半是主打的仙品，抽到灵、凡时三成半是那一套的队友
const UP_DAYS = 3, UP_LIST = [['qiongqi', 'rushou'], ['dijiang', 'yinglong'], ['jinwu', 'zhurong'], ['luwu', 'goumang'], ['kui', 'yingzhao'], ['zhulong', 'luanniao'], ['fenghuang', 'zhurong'], ['qiongqi', 'zouwu'], ['dijiang', 'yuqiang'], ['jinwu', 'chenghuang'], ['luwu', 'kaiming'], ['kui', 'yinglong'], ['zhulong', 'zhurong'], ['fenghuang', 'yinglong']];   // 十四期一轮：七只神品各两期；仙品里两只核心（应龙、祝融）各出现三回
const PICK_G = () => Object.keys(G3.godW), PICK_X = () => POOL3.filter(k => BK[k].r === 2);
function upNow() {
  if (!S.pick || !G3.godW[S.pick.god] || !PICK_X().includes(S.pick.xian)) { const [god, xian] = UP_LIST[Math.floor(day3() / UP_DAYS) % UP_LIST.length]; S.pick = { god, xian }; }
  const { god, xian } = S.pick, p = PRESETS.find(x => x.god === god) || PRESETS.find(x => x.god === xian);
  return { god, xian, mates: p ? p.team.map(t => t.k).filter(k => BK[k].r < 2) : [] };
}
function upPick(k) { upNow(); if (G3.godW[k]) S.pick.god = k; else if (PICK_X().includes(k)) S.pick.xian = k; else return false; save3(); return true; }
function rollOne(rnd = Math.random, up = null) {
  if (S.pity.length < 3) S.pity[2] = 0;
  S.pity[0]++; S.pity[1]++; S.pity[2]++; S.pulls++;
  const x = rnd(), RT = G3.rate, r = x < RT[3] || S.pity[2] >= G3.pityGod ? 3 : x < RT[3] + RT[2] || S.pity[1] >= G3.pity60 ? 2 : x < RT[3] + RT[2] + RT[1] || S.pity[0] >= G3.pity10 ? 1 : 0;
  if (r >= 1) S.pity[0] = 0; if (r >= 2) S.pity[1] = 0; if (r === 3) S.pity[2] = 0;
  let k; if (r === 3 && up) { if (S.upMiss || rnd() < .5) { k = up.god; S.upMiss = 0; } else { const L = Object.keys(G3.godW).filter(q => q !== up.god); k = L[Math.floor(rnd() * L.length)]; S.upMiss = 1; } }
  else if (r === 3) { let x = rnd() * Object.values(G3.godW).reduce((a, b) => a + b, 0); for (k in G3.godW) { x -= G3.godW[k]; if (x < 0) break; } }
  else if (r === 2 && up && rnd() < .5) k = up.xian;
  else { const M = up && r < 2 ? up.mates.filter(q => BK[q].r === r) : [], L = M.length && rnd() < .35 ? M : POOL3.filter(q => BK[q].r === r); k = L[Math.floor(rnd() * L.length)]; }
  const o = S.own[k]; let tag = 'new', hun = 0;
  if (!o) S.own[k] = { adv: 0, sl: [0, 0, 0], yin: 0 }; else if (o.adv >= G3.advMax) { hun = G3.dupHun[r]; S.hun += hun; tag = 'hun'; } else { o.yin++; tag = 'yin'; }
  return { k, r, tag, hun };
}
function pull3(n, free, up) { if (free) { if (S.free < 1) return null; S.free--; } else { if (S.fu < n) return null; S.fu -= n; } const out = []; for (let i = 0; i < n; i++) out.push(rollOne(Math.random, up)); save3(); return out; }
/* ---------- 进阶、升技能 ---------- */
function advNeed(k) { const o = S.own[k], b = BK[k]; return o.adv >= G3.advMax ? null : { yin: G3.advYin[o.adv], mat: G3.advMat[o.adv], mk: b.mat, hun: G3.yinPrice[b.r] }; }
function canAdv(k) { const n = advNeed(k), o = S.own[k]; return !!n && o.yin >= n.yin && S.mats[n.mk] >= n.mat; }
function doAdv(k) { if (!canAdv(k)) return false; const n = advNeed(k), o = S.own[k]; o.yin -= n.yin; S.mats[n.mk] -= n.mat; o.adv++; save3(); return true; }
function buyYin(k) { const n = advNeed(k); if (!n || S.hun < n.hun) return false; S.hun -= n.hun; S.own[k].yin++; save3(); return true; }
function canSkill(k, i) { const o = S.own[k]; return o.sl[i] < G3.slMax && S.mats[BK[k].mat] >= G3.slCost(o.sl[i]) && S.rare[BK[k].mat] >= G3.slRare(o.sl[i]); }
// 技能等级带来什么，写成一句话。lv 是几级
const skillTxt = (m, lv) => { const ks = mvKind(m); return ks.length ? `${ks.join('、')} +${lv * 8}%` : `放完多攒 ${lv * 5} 点怒气`; };
function doSkill(k, i) { if (!canSkill(k, i)) return false; const o = S.own[k]; S.mats[BK[k].mat] -= G3.slCost(o.sl[i]); S.rare[BK[k].mat] -= G3.slRare(o.sl[i]); o.sl[i]++; save3(); return true; }
// 一键上阵：挑战力最高的五只，按类型站
function bestTeam(ok) { const ks = Object.keys(S.own).filter(k => !ok || ok(k)).sort((a, b) => power3(b) - power3(a)), pick = []; for (const want of ['dun', 'fu', null, null, null, null]) { const k = ks.find(q => !pick.includes(q) && (!want || KITS[q].ty === want)) || ks.find(q => !pick.includes(q)); if (k) pick.push(k); } return autoPlace(pick); }

/* ---------- 主线：三章，每章十关，第十关是首领 ---------- */
const CH3 = [
  { n: '南山经', sub: '山野成精', hills: ['招摇之山', '堂庭之山', '猨翼之山', '杻阳之山', '柢山', '亶爰之山', '基山', '青丘之山', '箕尾之山', '尧光之山'], mons: ['yelang', 'yezhu', 'shanxiao', 'shujing', 'huoshu', 'shangao', 'danghu'], elite: 'zhi', boss: 'huahuai', gift: 'jiuwei', mats: ['fire', 'wind'],
    say: ['南山多怪木，多野兽。成了精的，夜里下山祸害人。', '你是契主：和山海经里的异兽立契，带着它们一座山一座山清过去。'],
    bossSay: ['尧光之山。有东西住在洞里，冬天不出来。', '其状如人而彘鬣，名曰猾褢。它一出洞，这一县的人就要被征去服大役。', '趁它还没下山。'],
    endSay: ['猾褢倒了。洞口的雪地上，一只白狐站着看了很久。', '九条尾巴。它走过来，在你的契书上按了个爪印。', '往西，是西山。'] },
  { n: '西山经', sub: '尸鬼夜行', hills: ['钱来之山', '松果之山', '太华之山', '小华之山', '符禺之山', '石脆之山', '英山', '竹山', '浮山', '钟山'], mons: ['jiangshi', 'zhiren', 'baigu', 'guiya', 'shuigui', 'xiaoyuan', 'shengyu'], elite: 'tulou', boss: 'gu', gift: 'zheng', mats: ['thunder', 'ice'],
    say: ['西山道上，入夜就有东西一跳一跳地走。', '符掉了的僵尸、陪葬的纸人、拼得回去的白骨。钟山上还盘着一个鼓。'],
    bossSay: ['钟山。山神的儿子叫鼓，人面而龙身。', '他伙同别人杀了葆江，被帝戮在这座山的东面。', '死了也不安分。他一露面，这一带就要大旱。'],
    endSay: ['鼓散了，山上的旱气也散了。', '章莪山那边跑来一头赤豹：五条尾巴，一只角，叫声像敲石头。', '狰认了你。往北，是北山。'] },
  { n: '北山经', sub: '毒物盘踞', hills: ['单狐之山', '求如之山', '带山', '谯明之山', '涿光之山', '虢山', '丹熏之山', '石者之山', '边春之山', '钩吾之山'], mons: ['dushe', 'hama', 'zhunv', 'shijing', 'guiya', 'changshe', 'zhujian'], elite: 'zhuhuai', boss: 'paoxiao', gift: 'huashe', mats: ['wind', 'ice'],
    say: ['北山多水，多毒物。蛇立起来比人高。', '钩吾之山上的狍鸮，羊身人面，眼睛长在腋下，是食人的。'],
    bossSay: ['钩吾之山。羊身人面，眼睛长在腋下，虎齿人爪。', '名曰狍鸮，是食人。后来的人叫它另一个名字：饕餮。', '它吃东西，从不剩下什么。'],
    endSay: ['狍鸮倒下的地方，水漫了上来。', '水里游出一条化蛇：人面，豺身，鸟翼，蛇行。', '往东，疫气正从太山上往下漫。'] },
  { n: '东山经', sub: '疫行千里', hills: ['岳山', '勃齐之山', '番条之山', '姑儿之山', '高氏之山', '独山', '空桑之山', '余峨之山', '剡山', '太山'], mons: ['qiuyu', 'yishu', 'feihuang', 'zhanggui', 'jingjing', 'chishu'], elite: 'heyu', boss: 'fei', gift: 'jingwei', mats: ['wind', 'thunder'],
    say: ['东山临海。太山上有一头白首独眼的牛，蛇尾。', '它走过水，水就干；走过草，草就死。见则天下大疫。', '疫气已经下山了：老鼠成群，飞蝗蔽日。'],
    bossSay: ['太山。', '其状如牛而白首，一目而蛇尾，其名曰蜚。行水则竭，行草则死。', '它一开场就放疫，带上能清坏状态的。'],
    endSay: ['蜚倒了，山下的井水重新涨了上来。', '东海边，一只文首白喙的小鸟衔着石子飞过，在你肩上停了一下。', '精卫认了你。再往里走，是中山。'] },
  { n: '中山经', sub: '虫豸之长', hills: ['甘枣之山', '牛首之山', '霍山', '鲜山', '蔓渠之山', '昆吾之山', '敖岸之山', '青要之山', '和山', '平逢之山'], mons: ['wenwen', 'mingshe', 'xiezi', 'wugong', 'juru', 'xiqu'], elite: 'mafu', boss: 'jiaochong', gift: 'fuzhu', mats: ['fire', 'wind'],
    say: ['中山在天地之中，山多，神也多。', '平逢之山上有个神，人身而二首，名曰骄虫。天下的螫虫都归他管。', '蜂、蝎、蜈蚣，成群结队地下了山。'],
    bossSay: ['平逢之山。山上是一座蜂蜜之庐。', '骄虫两个头，各看一边，各管各的。', '他一轮能出手两次，身上的疫要随时清。'],
    endSay: ['蜂群散了。骄虫的两个头，头一回朝着同一个方向低了下去。', '敖岸之山下来一头白鹿，四只角。它走过的地方，地上渗出水来。', '夫诸认了你。山经五篇走完了，再往外，是海外。'] },
  { n: '海外南经', sub: '寿华之野', hills: ['结匈国', '羽民国', '二八神', '贯匈国', '厌火国', '交胫国', '不死民', '岐舌国', '长臂国', '寿华之野'], mons: ['yumin', 'guanxiong', 'jiaojing', 'changbi', 'biyi', 'zhourao'], elite: 'yanhuo', boss: 'zaochi', gift: 'bo', mats: ['fire', 'thunder'],
    say: ['山经走完了。海外，是另一番天地。', '从西南隅到东南隅：羽民、贯匈、交胫、长臂……人长得各不一样。', '寿华之野上有个凿齿，牙长得像凿子，手里一面盾。当年和羿打过一场。'],
    bossSay: ['寿华之野。', '凿齿持盾。羿持弓矢，射杀之——那是从前的事。他又站起来了。', '他举着盾的时候很难打动。带上专打带盾的。'],
    endSay: ['盾裂成了两半。凿齿看着自己的牙，没有再站起来。', '远处一声鼓响。一匹白身黑尾的马踏过来，独角，虎牙。', '驳认了你。往西，是海外西经。'] },
  { n: '海外西经', sub: '常羊之山', hills: ['大运山', '大乐之野', '三身国', '一臂国', '巫咸国', '奇肱之国', '丈夫国', '轩辕之国', '诸夭之野', '常羊之山'], mons: ['yibi', 'qigong', 'zhangfu', 'xuanyuan', 'longyu', 'nvchou'], elite: 'bingfeng', boss: 'xingtian', gift: 'jiao', mats: ['thunder', 'ice'],
    say: ['从西南隅到西北隅。这里的人，缺的缺，多的多。', '一臂国的人只有半边身子；奇肱国的人一条胳膊三只眼，会造飞车。', '常羊之山下埋着一颗头。没了头的那个，还在山上舞。'],
    bossSay: ['常羊之山。', '刑天与帝争神，帝断其首。乃以乳为目，以脐为口，操干戚以舞。', '他倒下一次还会再站起来。伤得越重，打得越狠。'],
    endSay: ['干和戚落在地上。刑天朝着埋头的方向，慢慢坐了下来。', '玉山那边跑来一只豹纹的犬，头上一对牛角。它到的地方，年成都好。', '狡认了你。往北，是海外北经。'] },
  { n: '海外北经', sub: '九首之泽', hills: ['无启国', '一目国', '柔利国', '深目国', '北海', '无肠国', '聂耳国', '博父国', '欧丝之野', '众帝之台'], mons: ['yimu', 'shenmu', 'wuchang', 'nieer', 'ousi', 'qiongqiong'], elite: 'luoluo', boss: 'xiangliu', gift: 'mengji', mats: ['ice', 'wind'],
    say: ['从西北隅到东北隅。越往北，人长得越怪。', '一目国的人一只眼长在脸正中；聂耳国的人两只手托着自己的耳朵走路。', '共工有个臣子叫相柳，九个头，各吃一座山。他碰过的地方，都成了泽。'],
    bossSay: ['众帝之台。', '相柳者，九首人面，蛇身而青。他待过的地方腥臭，种不了五谷。', '每一轮全队都会染疫。带上能清的，带上能奶的。'],
    endSay: ['九个头一个一个垂了下去。禹当年在这里筑台，镇的就是它。', '雪地里伏着一只白豹，额上有纹。它等了你很久。', '孟极认了你。往东，是海外东经。'] },
  { n: '海外东经', sub: '朝阳之谷', hills: ['嗟丘', '大人国', '君子国', '青丘国', '奢比之尸', '黑齿国', '汤谷', '雨师妾', '毛民国', '朝阳之谷'], mons: ['daren', 'heichi', 'maomin', 'yushiqie', 'shuhai', 'honghong'], elite: 'shebishi', boss: 'tianwu', gift: 'tianma', mats: ['wind', 'fire'],
    say: ['从东南隅到东北隅。日头就是从这边出来的。', '汤谷上有扶桑，十日所浴。大人国的人坐着削船；黑齿国的人牙是黑的，吃稻子，也吃蛇。', '朝阳之谷里住着水伯天吴：八首人面，八足八尾。'],
    bossSay: ['朝阳之谷。两水之间。', '天吴，是为水伯。其为兽也，八首人面，八足八尾，皆青黄。', '他每轮自己回血，大招会把全队的出手往后推。要打得快。'],
    endSay: ['水退了。八张脸上，头一回都是同一个表情。', '天上落下一只白身黑头的犬。它见了人本该飞走，这回没有。', '天马认了你。海外四经走完了，往里，是海内。'] },
  { n: '海内南经', sub: '巴蛇吞象', hills: ['瓯闽', '三天子鄣', '桂林八树', '离耳国', '枭阳国', '苍梧之山', '伯虑国', '建木', '氐人国', '巴蛇之野'], mons: ['diren', 'xiniu', 'si', 'fushe', 'maoma', 'mengtu'], elite: 'xiaoyang', boss: 'bashe', gift: 'ershu', mats: ['wind', 'thunder'],
    say: ['海内东南隅以西。林子密得不见天，树底下全是会咬人的东西。', '枭阳国的人黑身有毛，脚跟朝前，见了人就笑；一笑，嘴唇能翻上去盖住眼。', '再往里有一条蛇，吞了一头象，三年才把骨头吐出来。'],
    bossSay: ['巴蛇之野。地上那道青黄赤黑的「山梁」动了一下。', '巴蛇食象，三岁而出其骨。', '它每吞下一个就回血、涨攻击。别让血少的落在它嘴边。'],
    endSay: ['巴蛇吐出最后一根象骨，盘回洞里去了。', '丹熏山上滑下来一只小东西，兔子的头，拿尾巴当翅膀。', '耳鼠认了你。有它在，全队百毒不侵。往西，是海内西经。'] },
  { n: '海内西经', sub: '疏属之山', hills: ['大泽', '雁门', '高柳', '流沙', '疏属之山', '孟鸟', '赤水', '弱水', '不死树', '昆仑南渊'], mons: ['jiaolong', 'shirou', 'shuniao', 'santou', 'wupeng', 'mengniao'], elite: 'weichen', boss: 'erfu', gift: 'wuluo', mats: ['thunder', 'fire'],
    say: ['海内西南隅以北。大泽方百里，群鸟在这里生，也在这里换毛。', '疏属之山上绑着一个人：右脚上着桎，两手和头发反捆在树上。他叫危。', '当年他和贰负一起杀了窫窳。帝把他留在了这里。'],
    bossSay: ['昆仑南渊，深三百仞。', '贰负神，人面蛇身。他的刀比他的话快。', '他专挑血最少的下手，打倒一个还要再动一次。护好后排。'],
    endSay: ['刀落进了渊里。贰负朝疏属之山望了一眼，沉了下去。', '青要山那边传来一阵响，像玉碰着玉。来的是位细腰的女神，颊上有豹纹。', '武罗认了你。昆仑上头，有东西一直在往下看。往北，是海内北经。'] },
  { n: '海内北经', sub: '鬼国', hills: ['蛇巫之山', '犬封国', '鬼国', '帝尧台', '据比之尸', '环狗', '林氏国', '列姑射', '蓬莱山', '从极之渊'], mons: ['guiguo', 'huangou', 'mei', 'dafeng', 'lingyu', 'rong'], elite: 'jubishi', boss: 'bingyi', gift: 'jiliang', mats: ['ice', 'wind'],
    say: ['海内西北隅以东。这一路，活的少，死了还站着的多。', '鬼国的东西人面一目，打倒了还会再爬起来一回；袜是黑脑袋、竖眼睛，被它盯上的会回头打自己人。', '据比之尸折着脖子、披着头发，少了一只手，就那么立在路当中。'],
    bossSay: ['从极之渊，深三百仞。', '冰夷人面，乘两龙。河里的事，都归他管。', '他每一轮都要冻住两只，冻着的还要多挨一下。带上不怕冻的，带上能解的。'],
    endSay: ['两条龙沉回渊底，水面合上了，像什么都没来过。', '犬封国那边跑来一匹白马，朱红的鬃，眼睛像黄金。', '吉量认了你。它驮着谁，谁就先动。往里，是海内经。'] },
  { n: '海内经', sub: '幽都之山', hills: ['朝云之国', '不死之山', '肇山', '都广之野', '苗民', '九丘', '蛇山', '大玄之山', '幽都之山', '雷泽'], mons: ['xuanshe', 'xuanbao', 'xuanhu', 'xuanhuli', 'dingling', 'yiniao'], elite: 'yanwei', boss: 'leishen', gift: 'jimeng', mats: ['thunder', 'ice'],
    say: ['北海之内有山，名曰幽都。黑水从那里流出来。', '山上的东西全是黑的：玄蛇、玄豹、玄虎，还有一条尾巴蓬蓬的玄狐。', '苗民那里有个神叫延维，人首蛇身，左右各一个头，穿紫衣。哪位人主得了它，就能称霸天下。'],
    bossSay: ['雷泽。水是静的，天是响的。', '雷泽中有雷神，龙身而人头，鼓其腹则雷。', '他拍一下肚皮落一道雷，大招会把后排劈晕。带上不会晕的。'],
    endSay: ['最后一声雷滚远了。雷神摸了摸肚皮，沉进泽里。', '光山上起了一阵风雨，风雨里走出一个人身龙首的神。', '计蒙认了你。海内走完了，再往外，是大荒。'] },
  { n: '大荒东经', sub: '凶犁土丘', hills: ['大壑', '甘渊', '大言之山', '合虚', '成都载天', '司幽之国', '明星山', '鞠陵于天', '流波山', '凶犁土丘'], mons: ['lielie', 'qinchong', 'feizhi', 'tianquan', 'wucainiao', 'wanghai'], elite: 'kuafu', boss: 'chiyou', gift: 'feiyi', mats: ['fire', 'thunder'],
    say: ['东海之外有大壑。日月从大言之山出来，也从合虚出来。', '大荒是打过仗的地方。蚩尤作兵伐黄帝，请来风伯雨师；黄帝令应龙蓄水，又下天女魃止雨。', '夸父还在追他的太阳。他越追越快，谁挡路谁倒霉。'],
    bossSay: ['凶犁土丘。应龙当年就落在这南边。', '蚩尤作兵伐黄帝。五样兵器他轮着使，每一样带一种伤。', '书里说，应龙杀蚩尤与夸父。带着应龙来，打他们多五成。'],
    endSay: ['最后一样兵器也断了。蚩尤坐在土丘上，看着南边的天。', '太华山那边热浪滚过来，浪里游着一条六足四翼的蛇。', '肥遗认了你。只剩最后一处了：不周之山。'] },
  { n: '大荒西经', sub: '不周之山', hills: ['寒暑之水', '淑士国', '女娲之肠', '丰沮玉门', '北极天柜', '灵山', '日月山', '轩辕之台', '共工之台', '不周之山'], mons: ['xiageng', 'xu', 'pingpeng', 'kuangniao', 'yufu', 'wuhui'], elite: 'jiufeng', boss: 'gonggong', gift: 'heluo', mats: ['ice', 'fire'],
    say: ['西北海之外，大荒之隅，有山而不合，名曰不周。', '这座山是撞断的。撞它的那个，还在山底下。', '北极天柜上落着九凤：九个头，人面鸟身。它替山底下那位看着门。'],
    bossSay: ['不周之山。天往西北斜，地往东南陷，都是从这儿开始的。', '共工与颛顼争为帝，怒而触不周之山，天柱折，地维绝。', '九凤在他身后。先想好打谁——他血掉得越多，下手越重。'],
    endSay: ['共工松开了攥着的拳头。山还是合不上，可是不再往下塌了。', '谯明山下的水里浮上来一条鱼：一个头，十个身子，叫起来像狗。', '何罗鱼认了你。十五卷山海走完了。你契下的每一只，都记得这一路。'] }];
const MAIN_N = CH3.length * 10;
// 把一串妖物摆成敌阵：盾和近战在前，其余在后
function foeTeam(ks, extra) { const fr = ks.filter(k => KITS[k].ty === 'dun' || KITS[k].ty === 'zhan'), bk = ks.filter(k => !fr.includes(k)); while (fr.length > 3) bk.push(fr.pop()); while (bk.length > 3) fr.push(bk.pop()); const cols = [1, 0, 2]; return fr.map((k, i) => ({ k, row: 0, col: cols[i] })).concat(bk.map((k, i) => ({ k, row: 1, col: cols[i] }))).map(t => Object.assign(t, extra && extra[t.k])); }
const pickN = (L, n, r) => Array.from({ length: n }, () => L[Math.floor(r() * L.length)]);
// 每章妖物的强度倍数 [普通关, 精英关, 首领关]。等级只涨一点点了，妖物是照「玩到这一章的人手里大概有什么」定的强度。
// 怎么量的：tools/journey.js … pace 让七个不同运气的号照进度表玩（一天一上线，把每天的事做完），记下打每一章之前的队伍；
// tools/cal10.js main 再看这七支队伍各能扛多大的倍数，取第三弱的那个；前十章往下压过（第四章压到六成，一路松到第十章九成），前三章更低。
// 第六章起还要过一道「流派线」（tools/cal10.js arch）：七个流派照这一章该有的养成各能扛多少，取第四强的——至少四套流派过得去。两个数取小的。
// 每章开头几关再松两成。
// 每章 [普通关, 精英关, 首领关]。12-08 升级放慢以后 tools/cal10.js auto 重量（tools/apply11.py 填）；首领关第四章起照 tools/cal10.js wall 加码：原来的首领数乘「下一章开头的号 ÷ 本章开头的号」能扛的比，要多长一章（一天上下）才打得过——用户要「有卡关，而不是一路平推」
// 12-08 第二回重量（凡品图鉴、鸩进来以后）：重量出来的一格和上一回比，限在 0.95～1.15 倍之间、普通关和精英关最多 1.06 倍（图鉴大约多扛 1.12 倍，普通、精英只收回一半，养了凡品的号推图松一点；首领卡关照旧；精英那一列量出来跳得厉害，第十二章一下高了三成多，模拟号在精英那儿卡了八九天）
const MAIN_MUL = [[.85, .9, .85], [.9, 1.3, .75], [1.4, 2, 1.8], [2.29, 2.39, 3.74], [3.02, 3.23, 2.71], [3.22, 3.03, 3.72], [2.23, 4.45, 3.39], [4.97, 4.16, 4.21], [7.59, 8.18, 6.07], [5.97, 11.74, 9.44], [11.99, 12.47, 9.27], [8.33, 10.21, 8.79], [6.73, 10.35, 8.56], [10.46, 14.67, 7.17], [10.11, 9.58, 7.01]];
function mainStage(i) {
  const ci = Math.floor(i / 10), j = i % 10, C = CH3[ci], r = rng(i * 131 + 7), boss = j === 9, elite = j === 4, lv = Math.max(1, Math.round(lvQ(i / 10))), adv = ci < 9 ? Math.floor(ci / 3) : ci < 11 ? 2 : 3;   // 前三章一关一级多；往后慢下来，改成每三章妖物多一阶
  const back2 = () => pickN(C.mons.filter(k => KITS[k].ty !== 'dun' && KITS[k].ty !== 'zhan'), 2, r).map((k, q) => ({ k, row: 1, col: q * 2 }));
  const flank = () => { const L = C.mons.filter(k => KITS[k].ty === 'dun' || KITS[k].ty === 'zhan'); return pickN(L.length ? L : C.mons, ci >= 8 ? 2 : ci >= 3 ? 1 : 0, r).map((k, q) => ({ k, row: 0, col: q * 2 })); };   // 第四章起首领、精英身边多站一个，第九章起两个
  const team = (boss ? [{ k: C.boss, row: 0, col: 1, hpx: 3, boss: 1 }].concat(back2(), flank(), ci >= 5 && C.elite ? [{ k: C.elite, row: 1, col: 1, hpx: 1.2 }] : []) : elite && C.elite ? [{ k: C.elite, row: 0, col: 1, hpx: 2 }].concat(back2(), flank()) : foeTeam(pickN(C.mons, ci < 2 ? Math.min(5, 3 + Math.floor(j / 3)) : Math.min(6, 3 + Math.floor(j / 2)), r))).map(t => adv ? Object.assign(t, { adv, sl: [adv, adv, adv] }) : t);
  return { i, ci, j, boss, elite, lv, title: `${C.n} · ${C.hills[j]}`, n: C.hills[j], code: `${cnNum(ci + 1)}之${cnNum(j + 1)}`, team, mul: MAIN_MUL[ci][boss ? 2 : elite ? 1 : 0] * (boss || elite || ci < 3 ? 1 : .8 + .2 * Math.min(1, j / 8)), star: ci < 2 ? 0 : starAt(ci + j / 10), hpx: (1.5 + Math.min(ci, 4) * .25 + Math.max(0, ci - 4) * .1) * (elite && !C.elite ? 1.3 : 1),   // 血量倍数：前五章每章加 0.25，往后每章加 0.1
    rew: { exp: i < 30 ? 50 + i * 22 : Math.round(expOld(lvOldMain(i)) * .45), fu: ci < 3 ? (boss ? 15 : elite ? 5 : 2) : boss ? 10 : elite ? 3 : 1, mat: 2 + ci + (boss ? 6 : 0), hun: boss ? 20 : 0, gift: boss ? C.gift : null } };
}
function winMain(i) { const st = mainStage(i), first = i === S.main, R = st.rew, out = { first, exp: Math.round(R.exp * (first ? 1 : .3)), fu: first ? R.fu : 0, hun: first ? R.hun : 0, gift: null };
  out.mats = addMats(first ? R.mat : 1, CH3[st.ci].mats); S.fu += out.fu; S.hun += out.hun; if (first) { S.main++; if (R.gift) { if (!S.own[R.gift]) S.own[R.gift] = { adv: 0, sl: [0, 0, 0], yin: 0 }; else S.own[R.gift].yin++; out.gift = R.gift; } }
  if (first && st.star) { if (st.boss || st.elite) out.souls = dropSouls(st.boss ? 2 : 1, st.star, st.star); out.yu = Math.round((st.boss ? 60 : st.elite ? 25 : 8) * (1 + st.ci * .3)); S.yu += out.yu; }
  out.ups = addExp(out.exp); save3(); return out; }
/* ---------- 主线 · 炼狱（用户 12-07：主线推完，开炼狱级别） ----------
   十五章打完以后，同样的十五章再走一遍炼狱：妖物都是一百级、五阶、技能五级，站满六只；首通给灵符、「精」，精英和首领给五到六星的御魂。
   进度记在 S.mainH。强度 MAINH_MUL 是量出来的（tools/mainh15.js）：第一章照刚打完普通十五章的号定，第十五章照「成型流派、三只通用的都带上、养满」定，中间一章一章挪过去 */
// 12-08 凡品图鉴（全队攻击、气血最多 +10%）进来以后：顶上「七套带三只通用养满」的号多扛 1.11～1.14 倍（/tmp/fanr.js），这张表整体乘 1.12（不周山是第五百层 27.66→30.98、三百层往上重新连）；照快照量的那几张表（主线、不周山前三百层、归墟、相柳之渊、秘境、悬赏、山海游）重跑过 pace 快照和 cal10 auto，快照里带着图鉴的加成
const MAINH_MUL = [[9.72, 8.93, 8.15], [13.34, 13.12, 9.25], [10.71, 11.3, 11.08], [11.47, 9.56, 8.61], [11.36, 9.24, 7.46], [8.68, 13.56, 12.05], [14.57, 15.53, 9.14], [14.99, 14.3, 11.76], [17.25, 20.04, 13.94], [19.75, 20.27, 17.37], [15.9, 21.39, 13.69], [22.13, 21.39, 15.98], [21.54, 22.47, 16.98], [17.14, 19.36, 20.96], [30.16, 23.06, 16.5]];   // 每章 [普通关, 精英关, 首领关]，tools/mainh15.js 量的（2026-12-08 升级放慢以后重量：第一章照主线打完又玩了几天的号、七十出头级）
function mainHellStage(i) { const ci = Math.floor(i / 10), j = i % 10, C = CH3[ci], r = rng(i * 137 + 11), boss = j === 9, elite = j === 4, fr = C.mons.filter(k => KITS[k].ty === 'dun' || KITS[k].ty === 'zhan'), bk = C.mons.filter(k => !fr.includes(k));
  const back2 = () => pickN(bk.length ? bk : C.mons, 2, r).map((k, q) => ({ k, row: 1, col: q * 2 })), flank = () => pickN(fr.length ? fr : C.mons, 2, r).map((k, q) => ({ k, row: 0, col: q * 2 }));
  const team = (boss ? [{ k: C.boss, row: 0, col: 1, hpx: 3, boss: 1 }].concat(back2(), flank(), C.elite ? [{ k: C.elite, row: 1, col: 1, hpx: 1.2 }] : []) : elite && C.elite ? [{ k: C.elite, row: 0, col: 1, hpx: 2 }].concat(back2(), flank()) : foeTeam(pickN(C.mons, 6, r))).map(t => Object.assign(t, { adv: 5, sl: [5, 5, 5] }));
  return { i, ci, j, boss, elite, hell: 1, lv: Math.min(100, 72 + ci * 2), title: `炼狱 · ${C.n} · ${C.hills[j]}`, n: C.hills[j], code: `${cnNum(ci + 1)}之${cnNum(j + 1)}`, team, mul: MAINH_MUL[ci][boss ? 2 : elite ? 1 : 0] * (boss || elite ? 1 : .85 + .15 * Math.min(1, j / 8)), star: 6, hpx: 3.5 * (elite && !C.elite ? 1.3 : 1),
    rew: { exp: Math.round(G3.expNeed(Math.max(70, Math.min(99, S ? S.lv : 70))) * .12), fu: boss ? 15 : elite ? 6 : 3, rare: boss ? 8 : elite ? 4 : 2, hun: boss ? 30 : 0, yu: boss ? 300 : elite ? 150 : 60 } }; }
function winMainH(i) { const st = mainHellStage(i), first = i === S.mainH, R = st.rew, out = { first, exp: Math.round(R.exp * (first ? 1 : .3)), fu: first ? R.fu : 0, hun: first ? R.hun : 0, mats: {}, rare: {} };
  if (first) { S.mainH++; const L = CH3[st.ci].mats && CH3[st.ci].mats.length ? CH3[st.ci].mats : MAT_K; for (let q = 0; q < R.rare; q++) { const mk = L[q % L.length]; S.rare[mk]++; out.rare[mk] = (out.rare[mk] || 0) + 1; } out.yu = R.yu; S.yu += out.yu; if (st.boss || st.elite) out.souls = dropSouls(st.boss ? 2 : 1, 5, 6, Math.random, null, st.boss ? .4 : .2); }
  S.fu += out.fu; S.hun += out.hun; out.ups = addExp(out.exp); save3(); return out; }
/* ---------- 不周山：五百层（12-07 用户：不周山500层；原来三百层，前三百层一点没动） ---------- */
const TOWER_N = 500, ALL_MON = Object.keys(MONS), T_BOSS = ['huahuai', 'gu', 'paoxiao', 'fei', 'jiaochong', 'zaochi', 'xingtian', 'xiangliu', 'tianwu', 'bashe', 'erfu', 'bingyi', 'leishen', 'chiyou', 'jiufeng', 'gonggong'], T_ELITE = Object.keys(ELITES).filter(k => !ELITES[k][11]);
const flankOf = (r, n, pool) => { const L = pool.filter(k => KITS[k].ty === 'dun' || KITS[k].ty === 'zhan'); return pickN(L.length ? L : pool, n, r).map((k, q) => ({ k, row: 0, col: q * 2 })); };
const back2Of = (r, pool) => { const L = pool.filter(k => KITS[k].ty !== 'dun' && KITS[k].ty !== 'zhan'); return pickN(L.length ? L : pool, 2, r).map((k, q) => ({ k, row: 1, col: q * 2 })); };
const lerpT = (T, x) => { const i = Math.max(0, Math.min(T.length - 2, Math.floor(x))), f = Math.max(0, Math.min(1, x - i)); return T[i] + (T[i + 1] - T[i]) * f; };
// 12-08 凡品图鉴（全队攻击、气血最多 +10%）进来以后：顶上「七套带三只通用养满」的号多扛 1.11～1.14 倍（/tmp/fanr.js），这张表整体乘 1.12（不周山是第五百层 27.66→30.98、三百层往上重新连）；照快照量的那几张表（主线、不周山前三百层、归墟、相柳之渊、秘境、悬赏、山海游）重跑过 pace 快照和 cal10 auto，快照里带着图鉴的加成
const TOWER_MUL = [.8, 1.8, 2.3, 4.39, 4.77, 5.75, 5.49, 4.94, 6.92, 6.75, 6.75, 8.48, 10.66, 13.4, 16.84, 21.17, 26.6, 30.98];   // 每三十层一个点，中间连直线。前三百层 tools/cal10.js tower 量的；三百层往上 tools/tower19.js：第五百层照「七套流派带三只通用、养满，六成胜率，第三强」，中间按层数几何地涨
// 不周山：五百层。前三十层照旧；往上每十层一个首领、逢五一个精英，一百九十层妖物满级，再往上靠倍数涨
function towerStage(f) {
  const r = rng(f * 977 + 3), boss = f % 10 === 9, pool = f < 30 ? ALL_MON.slice(0, 30) : ALL_MON;
  const bk = !boss ? null : f === 9 ? 'fei' : f === 19 ? 'jiufeng' : f === 29 ? 'gonggong' : T_BOSS[Math.floor(f / 10) % T_BOSS.length], ek = f % 10 === 4 && f >= 30 ? T_ELITE[Math.floor(f / 10) % T_ELITE.length] : null;
  const lv = f < 300 ? Math.round(lvQ(f < 30 ? 1 + f / 15 : 3 + (f - 30) / 270 * 13)) : Math.min(100, 73 + Math.round((f - 300) * .135)), adv = f < 30 ? 0 : Math.min(5, 1 + Math.floor((f - 30) / 40)), mul = lerpT(TOWER_MUL, f / 30) * (boss && f >= 30 ? .65 : 1), nf = f < 30 ? 0 : f < 110 ? 1 : 2;
  const team = (bk ? [{ k: bk, row: 0, col: 1, hpx: 3.2, boss: 1 }].concat(back2Of(r, pool), flankOf(r, nf, pool)) : ek ? [{ k: ek, row: 0, col: 1, hpx: 2 }].concat(back2Of(r, pool), flankOf(r, nf, pool)) : foeTeam(pickN(pool, f < 10 ? 5 : 6, r))).map(t => adv ? Object.assign(t, { adv, sl: [adv, adv, adv] }) : t);
  return { f, boss: !!bk, elite: !!ek, lv, title: `不周山 · 第${cnNum(f + 1)}层`, n: `第${cnNum(f + 1)}层`, team, mul, hpx: 1.8 + Math.min(f, 100) * .012, star: f < 20 ? 0 : Math.max(1, Math.min(6, Math.ceil((f - 10) / 45))), rew: { fu: f < 30 ? (bk ? 12 : 2) : bk ? 5 : ek ? 2 : 1, hun: bk ? 25 : 4, exp: f < 300 ? 80 + f * 30 : Math.round(G3.expNeed(Math.max(70, Math.min(99, S ? S.lv : 70))) * .06), yu: bk ? 40 + Math.round(f / 2) : ek ? 20 : 6 } }; }   // 三百层往上：每层十六分之一级上下（12-08：主线炼狱一关八分之一级、这里一层十六分之一级，两样都打完正好从七十升到一百）
function winTower(f) { const st = towerStage(f), first = f === S.tower, out = { first, exp: first ? st.rew.exp : 0, fu: first ? st.rew.fu : 0, hun: first ? st.rew.hun : 0, mats: {} }; if (first) { S.tower++; S.fu += out.fu; S.hun += out.hun; if (st.star) { out.yu = st.rew.yu; S.yu += out.yu; if (st.boss) out.souls = f < 300 ? dropSouls(1, st.star, st.star + 1) : dropSouls(1, 5, 6, Math.random, null, .4); } } out.ups = addExp(out.exp); save3(); return out; }   // 三百层往上的首领：一件五到六星的御魂，四成六星（六星不必出）
/* ---------- 秘境：四处，各十层，掉进阶和升技能用的材料 ---------- */
const LAND3 = { fire: ['丹穴', ['huoshu', 'yelang', 'shanxiao', 'yezhu']], ice: ['弱水', ['shuigui', 'shujing', 'baigu', 'guiya']], thunder: ['雷泽', ['zhunv', 'shijing', 'yelang', 'guiya']], wind: ['风穴', ['dushe', 'hama', 'jiangshi', 'zhiren']] };
/* ---------- 归墟：没有底。每下一重妖物强一点，带「天象」；每五重一个首领 ---------- */
const AFFIX = [['狂', '妖物放完大招留四成怒气', { rage: 40 }], ['坚', '妖物气血多五成', { hpx: 1.5 }], ['疾', '妖物出手快两成', { spdx: 1.2 }], ['凶', '妖物攻击高两成半', { atkx: 1.25 }]];
const ABYSS_MUL = [1.3, 3.5, 3.55, 6.56, 6.56, 6.61, 6.87, 6.87, 6.87];   // 每十二重一个点，九十六重以后每重再涨千分之六
function abyssStage(d) {
  const r = rng(d * 613 + 11), boss = d % 5 === 4, lv = Math.round(d < 91 ? lvQ(3 + d / 7) : Math.min(100, 73 + (d - 91) * .3)), adv = Math.min(5, Math.floor(d / 20)), mul = lerpT(ABYSS_MUL, Math.min(8, d / 12)) * (d > 96 ? 1 + (d - 96) * .006 : 1), afs = [AFFIX[d % 4]].concat(d >= 20 && Math.floor(d / 4) % 4 !== d % 4 ? [AFFIX[Math.floor(d / 4) % 4]] : []);
  const bk = boss ? T_BOSS[Math.floor(r() * T_BOSS.length)] : null, ek = T_ELITE[Math.floor(r() * T_ELITE.length)];
  const team = (bk ? [{ k: bk, row: 0, col: 1, hpx: 3, boss: 1 }, { k: ek, row: 1, col: 1, hpx: 1.2 }].concat(back2Of(r, ALL_MON), flankOf(r, 2, ALL_MON)) : foeTeam(pickN(ALL_MON, 6, r))).map(t => { const o = Object.assign(t, { adv, sl: [adv, adv, adv] }); for (const [, , m] of afs) for (const kk in m) o[kk] = kk === 'hpx' ? (o.hpx || 1) * m.hpx : m[kk]; return o; });
  return { d, boss: !!bk, lv, title: `归墟 · 第${cnNum(d + 1)}重`, n: `第${cnNum(d + 1)}重`, afs, team, mul, hpx: 2, star: Math.max(1, Math.min(6, 1 + Math.floor(d / 16))), rew: { fu: boss ? 5 : 1, hun: boss ? 20 : 5, exp: 300 + d * 60, yu: boss ? 60 + d : 15 + Math.round(d / 2) } }; }
function winAbyss(d) { const st = abyssStage(d), first = d === S.abyss, out = { first, exp: first ? st.rew.exp : 0, fu: first ? st.rew.fu : 0, hun: first ? st.rew.hun : 0, mats: {} }; if (first) { S.abyss++; S.fu += out.fu; S.hun += out.hun; out.yu = st.rew.yu; S.yu += out.yu; if (st.boss) out.souls = dropSouls(1, st.star, st.star + 1); } out.ups = addExp(out.exp); save3(); return out; }
/* ---------- 悬赏：每天三张榜，一易一中一难。首领从打过的章节里挑，等级跟着契主走 ---------- */
const SOUL_OPEN = 20;
const BOUNTY_M = [[.9, .74, .44], [1.25, 1.24, .84], [1.39, 1.18, .77], [2.23, 1.59, 1.01], [2.27, 2.36, 1.34], [4.31, 3.39, 3.07], [7.93, 6.9, 1.98], [5.53, 5.73, 3.05], [5.03, 5.24, 2.86], [6.8, 5.92, 4.36], [7.41, 7.82, 4.98], [4.76, 6, 5.04], [4.42, 4.74, 4.99], [11.4, 4.56, 3.04], [7.72, 8.05, 3.32]];   // 打完第几章，三张榜各多强。tools/cal10.js bounty 量的   // 主线打过第二章（二十关）开御魂
function bountyStage(i) {
  const r = rng(S.day * 31 + i * 7 + 1), nc = Math.max(1, Math.min(CH3.length, Math.floor(S.main / 10))), C = CH3[Math.floor(r() * nc)], lv = Math.max(5, S.lv + [-3, 0, 2][i]), adv = Math.min(5, Math.floor(nc / 3) + (i === 2 ? 1 : 0));
  const team = [{ k: C.boss, row: 0, col: 1, hpx: 2.6, boss: 1 }].concat(back2Of(r, C.mons), i ? flankOf(r, i, C.mons) : [], i === 2 && C.elite ? [{ k: C.elite, row: 1, col: 1, hpx: 1.2 }] : []).map(t => adv ? Object.assign(t, { adv, sl: [adv, adv, adv] }) : t);
  return { bi: i, boss: 1, lv, title: `${BK[C.boss].n} · 悬赏`, n: ['易', '中', '难'][i], team, mul: BOUNTY_M[nc - 1][i], hpx: 1.8, star: S.main >= SOUL_OPEN ? starAt(S.main / 10) : 0, rew: { yu: [10, 20, 40][i], fu: [1, 2, 3][i], hun: [5, 10, 20][i], exp: Math.round(expOld(lvOldMain(Math.min(149, S ? S.main : 0))) * [.15, .25, .4][i]) } }; }
function winBounty(i) { const st = bountyStage(i), first = !S.bounty[i], out = { first, exp: first ? st.rew.exp : 0, fu: first ? st.rew.fu : 0, hun: first ? st.rew.hun : 0, mats: {} }; if (first) { S.bounty[i] = 1; S.fu += out.fu; S.hun += out.hun; if (st.star) { out.yu = st.rew.yu; S.yu += out.yu; out.souls = dropSouls(i === 2 ? 2 : 1, st.star, st.star + 1); } } out.ups = addExp(out.exp); save3(); return out; }
const LAND_MUL = [.9, .85, 1.1, 1.2, 1.69, 2.25, 2.9, 3.14, 4.07, 4.29];
function landStage(mk, L) { const r = rng(L * 53 + mk.length * 17), lv = Math.round(lvQ((4 + L * 6) / 10)); return { mk, L, lv, title: `${LAND3[mk][0]} · 第${cnNum(L + 1)}层`, n: LAND3[mk][0], team: foeTeam(pickN(LAND3[mk][1], 5, r)), mul: LAND_MUL[L], hpx: 1.7, drop: 3 + L * 2 }; }
function winLand(mk, L) { if (S.tries < 1) return null; S.tries--; const st = landStage(mk, L), first = L === S.land[mk]; if (first && L < 9) S.land[mk]++; else if (first) S.land[mk] = 10; S.mats[mk] += st.drop; const out = { first, exp: 20 + L * 12, fu: 0, hun: 0, mats: { [mk]: st.drop } }; out.ups = addExp(out.exp); save3(); return out; }
function sweepLand(mk) { if (S.hell[mk] > 0) return winHell(mk, S.hell[mk] - 1); const top = Math.min(9, S.land[mk] - 1); if (top < 0 || S.tries < 1) return null; return winLand(mk, top); }   // 扫荡：打过炼狱的扫炼狱最高那层（材料更多，还出精）
/* ---------- 秘境 · 炼狱（用户：普通的太容易打通，加一个炼狱难度） ----------
   每处秘境普通十层打通以后开炼狱十层，用的还是秘境的次数。掉这一处的材料（比普通多），另外掉这一处的「精」——技能三升四、四升五要用。
   四处各有一条规矩（env，打的时候引擎里生效）；妖物是这一系里后面几章的，第五层有精英，第十层是首领。
   强度 HELL_MUL 是量出来的：第十层要成型的流派加一只辅助神品才打得穿（tools/hell13.js） */
const HELL_ON = true;   // 炼狱还没做完（界面、强度没量），先关着：关着的时候技能的花费还是老样子
const HELL_N = 10, RARE_N = { fire: '丹火精', ice: '玄冰精', thunder: '惊雷精', wind: '长风精' };
const HELL3 = {
  fire: { n: '炎狱', rule: '妖物打中就点着，火烧得加倍', a: ['tianquan', 'tianquan', 'mingshe', 'kuangniao', 'huoshu'], el: 'yanhuo', c: ['kuafu', 'tianquan', 'tianquan', 'yanhuo', 'mingshe', 'kuangniao'], boss: 'jiufeng', d: ['kuafu', 'tianquan', 'tianquan', 'jiufeng', 'yanhuo', 'kuangniao'] },
  ice: { n: '寒狱', rule: '开场我方全体冰冻两回合', a: ['zhuhuai', 'zhuhuai', 'yimu', 'jiaolong', 'mei'], el: 'xiaoyang', c: ['jubishi', 'zhuhuai', 'zhuhuai', 'heyu', 'jiaolong', 'xuanhuli'], boss: 'bingyi', d: ['jubishi', 'zhuhuai', 'zhuhuai', 'bingyi', 'xiaoyang', 'yimu'] },
  thunder: { n: '雷狱', rule: '妖物暴击多三成', a: ['xiniu', 'si', 'shenmu', 'jiaojing', 'wugong'], el: 'weichen', c: ['xiageng', 'weichen', 'xuanhu', 'shenmu', 'wugong', 'jiaojing'], boss: 'leishen', d: ['xiageng', 'weichen', 'zhi', 'leishen', 'shenmu', 'wugong'] },
  wind: { n: '风狱', rule: '妖物出手快三成', a: ['lielie', 'pingpeng', 'xuanshe', 'dafeng', 'xu'], el: 'luoluo', c: ['bingfeng', 'lielie', 'pingpeng', 'shebishi', 'xuanshe', 'yanwei'], boss: 'xingtian', d: ['xingtian', 'bingfeng', 'pingpeng', 'shebishi', 'yanwei', 'xuanshe'] },
};
// 12-08 凡品图鉴（全队攻击、气血最多 +10%）进来以后：顶上「七套带三只通用养满」的号多扛 1.11～1.14 倍（/tmp/fanr.js），这张表整体乘 1.12（不周山是第五百层 27.66→30.98、三百层往上重新连）；照快照量的那几张表（主线、不周山前三百层、归墟、相柳之渊、秘境、悬赏、山海游）重跑过 pace 快照和 cal10 auto，快照里带着图鉴的加成
const HELL_MUL = { fire: [6.01, 7.66, 9.99, 12.57, 14.07, 17.86, 23.58, 31.18, 40.63, 47.79], ice: [6.5, 8.03, 10.53, 12.77, 12.32, 17.55, 22.47, 29.41, 36.61, 24.66], thunder: [8.92, 11.36, 14.73, 17.62, 18.51, 20.24, 25.49, 32.75, 41.29, 39.01], wind: [5.67, 6.93, 8.66, 10.36, 8.28, 11.75, 16.07, 21.92, 29.61, 21.39] };   // tools/hell13.js 量的（2026-12-07，神品重排以后重量的）
function hellStage(mk, n) { const H = HELL3[mk], ks = n < 4 ? H.a : n === 4 ? H.a.concat(H.el) : n < 9 ? H.c : H.d, ex = { [H.el]: { hpx: 1.4 }, [H.boss]: { hpx: 2.6, boss: 1 } };
  return { mk, hell: 1, L: n, lv: Math.round(lvQ(7 + n * .9)), title: `${LAND3[mk][0]} · 炼狱${cnNum(n + 1)}层`, n: LAND3[mk][0], team: foeTeam(ks, ex).map(t => Object.assign({ adv: 3, sl: [3, 3, 3] }, t)), mul: HELL_MUL[mk][n], hpx: 1.7, env: mk, boss: n === 9, elite: n === 4, drop: 24 + n * 4, rare: 1 + Math.floor((n + 1) / 2), fu: n === 9 ? 10 : n === 4 ? 5 : 2 }; }
function winHell(mk, n) { if (S.tries < 1) return null; S.tries--; const st = hellStage(mk, n), first = n === S.hell[mk]; if (first) S.hell[mk] = n + 1; S.mats[mk] += st.drop; S.rare[mk] += st.rare; const out = { first, exp: 500 + n * 120, fu: first ? st.fu : 0, hun: 0, mats: { [mk]: st.drop }, rare: { [mk]: st.rare } }; S.fu += out.fu; out.ups = addExp(out.exp); save3(); return out; }

/* ================= 御魂：每只四个位置，两件加属性、四件出套装效果。成长主要靠它，不靠等级 ================= */
const SOULS = {   // 名字、一个字、颜色、两件套 [属性, 值]、四件套、出处
  dansu: ['丹粟', '丹', '#c8402a', ['atk', .15], '打气血在七成以上的敌人，伤害多三成。', '西山经：皋涂之山，其阳多丹粟'],
  wenyu: ['文玉', '文', '#c9a24b', ['crit', .15], '暴击伤害多四成。', '海内西经：开明北有文玉树'],
  yanhuo: ['炎火', '炎', '#e0672c', ['atk', .15], '自己点的灼烧多烧一回合；打烧着的敌人，伤害多两成。', '大荒西经：其外有炎火之山，投物辄然'],
  shuiyu: ['水玉', '水', '#4b9fbd', ['spd', .12], '自己冻住的多冻一回合；打带冰的敌人，伤害多两成半。', '南山经：堂庭之山多水玉'],
  kuigu: ['夔鼓', '鼓', '#6a4aa8', ['crit', .15], '普攻有两成机会把对方震晕一回合。', '大荒东经：以其皮为鼓，声闻五百里'],
  jinyu: ['瑾瑜', '瑾', '#2f9a92', ['def', .3], '受到的伤害少一成半；开场身上一层盾。', '西山经：瑾瑜之玉，君子服之，以御不祥'],
  zhuyu: ['祝余', '余', '#4f8a4a', ['hp', .15], '每次轮到自己，回一口气血；放出的治疗多两成。', '南山经：有草焉，名曰祝余，食之不饥'],
  jiaguo: ['嘉果', '果', '#c0851c', ['spd', .12], '每次放完大招，留三十怒气。', '西山经：不周之山有嘉果，食之不劳'],
  xionghuang: ['雄黄', '雄', '#d6b21e', ['atk', .15], '打气血在四成以下的敌人，伤害多四成。', '西山经：高山，其下多青碧、雄黄'],
  dili: ['砥砺', '砥', '#808c98', ['cdmg', .25], '暴击的时候，对方的防御只算六成。', '西山经：崦嵫之山，其中多砥砺'],
  migu: ['迷谷', '迷', '#b5608e', ['hp', .15], '头三次被眩晕、冰冻、魅惑，都挡掉。', '南山经：其名曰迷谷，佩之不迷'],   // 原书第二个字是木字底的那个「谷」，毛笔字库里没有，用通行简体本的写法
  duheng: ['杜衡', '杜', '#86a83a', ['spd', .12], '开场抢先出手；头一次出手伤害多三成。', '西山经：名曰杜衡，可以走马'],
};
// 御魂的品级：和异兽一样分凡、灵、仙、神，是照星数分的——一二星凡品，三四星灵品，五星仙品，六星神品
const soulTier = s => s >= 6 ? 3 : s >= 5 ? 2 : s >= 3 ? 1 : 0, TIER_C = ['#a08c6c', '#3f9fc4', '#9a6ad4', '#e85a30'];
const SOUL_K = Object.keys(SOULS), SLOT_N = ['壹', '贰', '叁', '肆'], STAT_N = { atk: '攻击', hp: '气血', def: '防御', spd: '速度', crit: '暴击', cdmg: '暴伤' };
const S_MAIN = { atk: .5, hp: .5, def: .6, spd: .3, crit: .4, cdmg: .7 }, S_SUB = { atk: .06, hp: .06, def: .08, spd: .04, crit: .05, cdmg: .08 }, SLOT_MAIN = [['atk'], ['hp'], ['def'], ['crit', 'cdmg', 'atk', 'hp', 'spd']], SOUL_CAP = 1000, SOUL_LV = 15, SUB_MAX = 4, SUB_STEP = 3;   // 副属性最多四条；每强化三级出一条新的或者涨一条   // SOUL_CAP：御魂包最多放几件，满了自动把最差的没穿的化成玉屑（12-08 用户说 240 没法玩，调到 1000）
const soulMain = p => S_MAIN[p.m] * (p.star / 6) * (.4 + .6 * p.lv / SOUL_LV);   // 主属性：星级定上限，强化从四成涨到十成
function newSoul(star, rnd = Math.random, set, slot) {
  slot = slot ?? Math.floor(rnd() * 4); const mains = SLOT_MAIN[slot], m = mains[Math.floor(rnd() * mains.length)], pool = Object.keys(S_SUB).filter(k => k !== m), subs = [];
  for (let i = 0; i < 2; i++) { const k = pool.splice(Math.floor(rnd() * pool.length), 1)[0]; subs.push([k, S_SUB[k] * star / 6 * (.7 + .3 * rnd())]); }
  return { id: ++S.soulId, set: set || SOUL_K[Math.floor(rnd() * SOUL_K.length)], slot, star, lv: 0, m, subs, on: null }; }
let GEAR_FIX = null;   // 只给 tools/ 里的模拟用：直接指定某只的御魂属性
function gearOf(k) {   // 一只异兽身上几件加起来
  if (GEAR_FIX && GEAR_FIX[k]) return GEAR_FIX[k];
  const g = { atk: 0, hp: 0, def: 0, spd: 0, crit: 0, cdmg: 0, s4: null }, cnt = {};
  for (const p of S.souls || []) if (p.on === k) { g[p.m] += soulMain(p); for (const [st, v] of p.subs) g[st] += v; cnt[p.set] = (cnt[p.set] || 0) + 1; }
  for (const st in cnt) { if (cnt[st] >= 2) g[SOULS[st][3][0]] += SOULS[st][3][1]; if (cnt[st] >= 4) g.s4 = st; }
  return g; }
// 按类型配的「标准御魂」：模拟、演武场的对手、给老存档补发都用它。star 几星、lv 强化到几
const ROLE_SET = { dun: ['jinyu', 'hp'], zhan: ['dansu', 'crit'], she: ['dansu', 'crit'], xi: ['wenyu', 'crit'], kong: ['jiaguo', 'spd'], fu: ['zhuyu', 'hp'] };
const roleSet = k => KITS[k].set ? [KITS[k].set, ROLE_SET[KITS[k].ty][1]] : ROLE_SET[KITS[k].ty];   // 个别异兽自己点名要哪一种（穷奇要雄黄）
// 玩家这边一键配、挑选页的推荐：照 tools/gear21.js 量的改（stdGear 是量强度、演武场对手用的标准配法，不跟着改）
// 夔打晕着的必暴击，暴击用处小，第四件要攻击；帝江、凤皇带嘉果、第四件速度，大招放得勤（七套都变强，打首领最明显）
const SOUL_PREF = { kui: { m4: 'atk', w: { crit: .4 } }, dijiang: { set: 'jiaguo', m4: 'spd', w: { spd: 1.6, hp: .8 } }, fenghuang: { set: 'jiaguo', m4: 'spd', w: { spd: 1.6, hp: .8 } } };
const mySet = k => { const p = SOUL_PREF[k] || {}, r = roleSet(k); return [p.set || r[0], p.m4 || r[1]]; };
function stdGear(k, star, lv) { const g = { atk: 0, hp: 0, def: 0, spd: 0, crit: 0, cdmg: 0, s4: null }; if (!star) return g; const [set, m4] = roleSet(k), mv = st => S_MAIN[st] * (star / 6) * (.4 + .6 * lv / SOUL_LV), rolls = (2 + Math.floor(lv / SUB_STEP)) * 4 * .85 / 5;
  g.atk += mv('atk'); g.hp += mv('hp'); g.def += mv('def'); g[m4] += mv(m4); for (const st in S_SUB) g[st] += rolls * S_SUB[st] * star / 6; g[SOULS[set][3][0]] += SOULS[set][3][1]; g.s4 = set; return g; }
// 一件御魂对某一只值多少分：主属性按强化满了算（星高的优先），现有的强化只多算一点点；副属性照它值多少。不算套装
const soulW = k => { const W = { dun: { hp: 1, def: .9, spd: .2 }, zhan: { atk: 1, crit: 1.1, cdmg: .8, hp: .3, spd: .3 }, she: { atk: 1, crit: 1.1, cdmg: .8, spd: .3 }, xi: { atk: 1, crit: 1.1, cdmg: .9, spd: .4 }, kong: { spd: 1, hp: .7, atk: .5, def: .3 }, fu: { hp: 1, spd: .9, def: .5, atk: .4 } }[KITS[k].ty]; if (KITS[k].slow) W.spd = 0; if (SOUL_PREF[k]) Object.assign(W, SOUL_PREF[k].w); return W; };   // 穷奇要慢，不往它身上堆速度
const soulBase = (p, k, W = soulW(k)) => { let v = (W[p.m] || 0) * (p.star / 6 + p.lv * .004) * 3; for (const [st, x] of p.subs) v += (W[st] || 0) * x / S_MAIN[st] * 3; return v; };
const soulScore = (p, k) => soulBase(p, k) + (p.set === mySet(k)[0] ? .35 : 0);   // 挑选页里排先后用
// 一键配：套装优先（用户：配四个不同的有啥用）。四件效果——这一只点名要的那一种算 5 分，这一类合用的算 3.5 分，别的 2 分；两件属性照它值多少再乘一倍半。
// 六星强化满的四件加起来十六分上下，所以三星凑齐的四件套比四星的散件强，比六星的散件弱
const SET4 = { dun: ['jinyu', 'migu', 'zhuyu'], zhan: ['dansu', 'xionghuang', 'dili', 'wenyu', 'kuigu'], she: ['dansu', 'dili', 'wenyu', 'xionghuang', 'yanhuo', 'shuiyu'], xi: ['wenyu', 'dili', 'xionghuang', 'dansu', 'duheng'], kong: ['jiaguo', 'duheng', 'migu', 'shuiyu'], fu: ['zhuyu', 'jiaguo', 'duheng', 'migu'] };
function soulPlan(k) {
  const W = soulW(k), ty = KITS[k].ty, rec = mySet(k)[0], b2 = st => { const [a, v] = SOULS[st][3]; return (W[a] || 0) * v / S_MAIN[a] * 4.5; }, b4 = st => st === rec ? 5 : SET4[ty].includes(st) ? 3.5 : 2;
  // 每个位置、每一种里最好的那一件；然后四个位置各挑一种，全排一遍（最多 12⁴ 种）
  const best = [0, 1, 2, 3].map(sl => { const m = {}; for (const p of S.souls) if (p.slot === sl && (!p.on || p.on === k || (SOUL_LEND && !SOUL_LEND.has(p.on)))) { const v = soulBase(p, k, W); if (!m[p.set] || v > m[p.set][0]) m[p.set] = [v, p]; } return Object.values(m); });
  let top = -1, pick = [null, null, null, null]; const cur = [null, null, null, null];
  const go = (sl, sum) => { if (sl === 4) { const cnt = {}; for (const q of cur) if (q) cnt[q[1].set] = (cnt[q[1].set] || 0) + 1; let v = sum; for (const st in cnt) v += cnt[st] >= 4 ? b4(st) + b2(st) : cnt[st] >= 2 ? b2(st) : 0; if (v > top) { top = v; pick = cur.map(q => q && q[1]); } return; }
    if (!best[sl].length) { cur[sl] = null; return go(sl + 1, sum); } for (const q of best[sl]) { cur[sl] = q; go(sl + 1, sum + q[0]); } };
  go(0, 0); return pick;
}
function soulWear(id, k) { const p = S.souls.find(q => q.id === id); if (!p) return; for (const q of S.souls) if (q.on === k && q.slot === p.slot) q.on = null; p.on = k; save3(); }
function soulOff(id) { const p = S.souls.find(q => q.id === id); if (p) { p.on = null; save3(); } }
// 配上，回一句配成了什么：「雄黄四件」「丹粟两件、砥砺两件」「没凑出套装」
// 上阵的几只一起配（布阵页「配御魂」）：先把这几只身上的都卸了，强的先挑；没上阵的身上穿着的也算能用的（被拿走的那只就空着那一格）
let SOUL_LEND = null;
function soulTeam(ks) { const ord = ks.slice().sort((a, b) => power3(b) - power3(a)), on = new Set(ks); for (const p of S.souls) if (on.has(p.on)) p.on = null; SOUL_LEND = on; try { return ord.map(k => [k, soulAuto(k)]); } finally { SOUL_LEND = null; save3(); } }
function soulAuto(k) { const pick = soulPlan(k), cnt = {}; for (let sl = 0; sl < 4; sl++) { const p = pick[sl]; if (!p) continue; for (const q of S.souls) if (q.on === k && q.slot === sl) q.on = null; p.on = k; cnt[p.set] = (cnt[p.set] || 0) + 1; } save3();
  const L = Object.keys(cnt).filter(st => cnt[st] >= 2).map(st => SOULS[st][0] + (cnt[st] >= 4 ? '四件' : '两件')); return L.length ? L.join('、') : '没凑出套装（同一种的不够两件）'; }
const soulCost = p => Math.round((6 + 1.6 * Math.pow(p.lv, 1.7)) * (.4 + .3 * p.star));   // 强化一次要多少玉屑：越往后越贵，星越高越贵。六星强到十五，一件两千上下
// 强化每满三级（三、六、九、十二、十五）出一件事：副属性不满四条，就多出一条新的；满了四条，就随机一条再涨一截。返回 ['new' 或 'up', 哪一项, 涨了多少]
function soulEvent(p, rnd = Math.random) { const roll = k => S_SUB[k] * p.star / 6 * (.7 + .3 * rnd());
  if (p.subs.length < SUB_MAX) { const pool = Object.keys(S_SUB).filter(k => k !== p.m && !p.subs.some(x => x[0] === k)), k = pool[Math.floor(rnd() * pool.length)], v = roll(k); p.subs.push([k, v]); return ['new', k, v]; }
  const sb = p.subs[Math.floor(rnd() * p.subs.length)], v = roll(sb[0]); sb[1] += v; return ['up', sb[0], v]; }
function soulUp(id, rnd = Math.random) { const p = S.souls.find(q => q.id === id); if (!p || p.lv >= SOUL_LV || S.yu < soulCost(p)) return false; p.inv = (p.inv || 0) + soulCost(p); S.yu -= soulCost(p); p.lv++; const ev = p.lv % SUB_STEP === 0 ? soulEvent(p, rnd) : null; save3(); return { lv: p.lv, ev }; }
const soulWorth = p => p.star * 3 + Math.round((p.inv || 0) * .7);   // 化掉：按星给一点，强化花掉的玉屑还七成
function soulBreak(ids) { let yu = 0; S.souls = S.souls.filter(p => { if (ids.includes(p.id) && !p.on) { yu += soulWorth(p); return false; } return true; }); S.yu += yu; save3(); return yu; }   // 化掉：还成玉屑
// 掉 n 件：星级在 lo 到 hi 之间，偏低；包满了就把最差的没穿的化掉
// pHi：出高的那一档的机会，不写就是三成二
function dropSouls(n, lo, hi, rnd = Math.random, want, pHi = .32) { const out = []; for (let i = 0; i < n; i++) { const p = newSoul(Math.max(1, Math.min(6, rnd() < 1 - pHi ? lo : hi)), rnd, want && i === 0 ? want : null); S.souls.push(p); out.push(p); }
  while (S.souls.length > SOUL_CAP) { const L = S.souls.filter(p => !p.on && !out.includes(p)); if (!L.length) break; const w = L.reduce((a, b) => a.star * 10 + a.lv <= b.star * 10 + b.lv ? a : b); S.yu += soulWorth(w); S.souls.splice(S.souls.indexOf(w), 1); } return out; }
const soulsTxt = L => L && L.length ? '御魂 ' + L.map(p => SOULS[p.set][0] + '★' + p.star).join('、') : '';
const starAt = p => Math.max(1, Math.min(6, Math.ceil((p - 2) / 2.2)));   // 进度（打到第几章）对应该掉几星
/* 妖物跟着「该有的御魂」变强：p 是进度（第几章，可以带小数；主线之外的玩法折算成章数） */
const GEAR_MUL = [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1];
function gearMul(p) { p = Math.max(0, p); const i = Math.min(14, Math.floor(p)), f = Math.min(1, p - i); return (GEAR_MUL[i] + (GEAR_MUL[i + 1] - GEAR_MUL[i]) * f) * (p > 15 ? 1 + (p - 15) * .12 : 1); }
// 老存档：御魂是后加的，按进度给上阵的几只各补一套，不然难度一改就卡住了
function suitUp(k, star, lv) { const [set, m4] = roleSet(k); for (const q of S.souls) if (q.on === k) q.on = null; for (let sl = 0; sl < 4; sl++) { const q = newSoul(star, Math.random, set, sl); q.m = sl < 3 ? SLOT_MAIN[sl][0] : m4; q.subs = q.subs.filter(x => x[0] !== q.m); q.lv = lv; for (let e = 0; e < Math.floor(lv / SUB_STEP); e++) soulEvent(q); q.inv = Array.from({ length: lv }, (_, i) => soulCost({ lv: i, star })).reduce((a, b) => a + b, 0); q.on = k; S.souls.push(q); } }
function grantSouls() { const p = S.main / 10, ks = S.team.map(t => t.k).concat(Object.keys(S.own).filter(k => !S.team.find(t => t.k === k)).sort((a, b) => BK[b].r - BK[a].r).slice(0, 2)); for (const k of ks) suitUp(k, Math.max(1, starAt(p)), Math.min(12, Math.round(p * .8))); S.soulGift = 1; }
// 试玩、测试用：给手里每一只都配一套标准御魂
function gearAll(star, lv) { S.souls = []; for (const k of Object.keys(S.own)) suitUp(k, star, lv); S.soulGift = 1; S.seen.intro = 1; save3(); }
/* ---------- 御魂副本：相柳之渊，十层。层数越高掉的星越高；能指定求哪一种 ---------- */
const SOUL_FN = 10, soulOpenAt = f => SOUL_OPEN + f * 13, SOUL_STAR = [[1, 2], [2, 2], [2, 3], [3, 3], [3, 4], [4, 4], [4, 5], [5, 5], [5, 6, .2], [5, 6, .4]];   // 每层掉 [低的星, 高的星, 出高的那一档的机会（不写是三成二）]。六星：第九层两成、第十层四成，其余是五星（用户 12-07：六星不能到第十层就必出，机会往上提，最多四成）
const SOUL_MUL = [.9, 1.26, 1.64, 1.78, 3.88, 3.95, 3.79, 6.41, 3.88, 5.64];   // tools/cal10.js soul 量的：开这一层时手里的队伍，胜率八九成
function soulStage(f) { const r = rng(f * 71 + 5), adv = Math.min(4, Math.floor(f / 2)), pool = ALL_MON.slice(f * 4, f * 4 + 26);
  const team = [{ k: 'xiangliu', row: 0, col: 1, hpx: 2.6, boss: 1 }].concat(back2Of(r, pool), flankOf(r, f < 3 ? 1 : 2, pool)).map(t => adv ? Object.assign(t, { adv, sl: [adv, adv, adv] }) : t);
  return { sf: f, boss: 1, lv: Math.round(lvQ((20 + 13 * f) / 10)), title: `相柳之渊 · 第${cnNum(f + 1)}层`, n: `第${cnNum(f + 1)}层`, team, mul: SOUL_MUL[f], hpx: 1.8, star: SOUL_STAR[f], yu: 20 + f * 8 }; }
function winSoul(f) { if (S.stry < 1) return null; S.stry--; const st = soulStage(f), first = f === S.soulF; if (first) { S.soulF++; S.fu += 5; } S.yu += st.yu;
  const out = { first, exp: 30 + f * 20, fu: first ? 5 : 0, hun: 0, mats: {}, yu: st.yu, souls: dropSouls(first ? 4 : 2, st.star[0], st.star[1], Math.random, S.soulWant, st.star[2]) }; out.ups = addExp(out.exp); save3(); return out; }
// 开御魂的时候送八件一星：一套丹粟、一套瑾瑜
function soulGift() { if (S.soulGift) return null; S.soulGift = 1; const out = []; for (const set of ['dansu', 'jinyu']) for (let sl = 0; sl < 4; sl++) { const q = newSoul(1, Math.random, set, sl); S.souls.push(q); out.push(q); } S.yu += 200; save3(); return out; }
