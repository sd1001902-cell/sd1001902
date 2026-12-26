/* ---------- 山海秘境 · 社交（第一期第三块） ----------
   让服务器里像有人在打秘境：电脑玩家有自己的秘境分和最高层，世界、公会频道里有人求带、组人、吐槽词缀、炫耀、甩锅；
   集合石多一页「找队伍」（电脑开的车，按分数拒、收、秒收），秘境碑的「组人」用自己的镇石挑申请的人；带分数明显低的人通关算「带人」。
   电脑玩家的秘境身份按世界种子、人和周数算出来，不进 SAVE.soc；角色身上只记
   ch.ksCarry（带人通关次数）和 ch.ksSoc = { fav 人情 {序号: 周}, kick 踢过的人 {序号: 周，负数是那周已来道过歉}, dm 私信求带的节流 {d 第几天, n 今天几封, t 上一封} }。
   频道两处钩子：social/world.js 的 socStarter（世界）和 guildStarter（公会）各问一句这里。 */
const KS_SLOT_MS = 600e3, KS_GUIDE_N = 50, KS_GUIDE = '镇石领路人';
const KS_ROLES5 = ['tank', 'heal', 'dps', 'dps', 'dps'];
const KS_HARDK = { taotie: 1, xingtian: 1.1, xiangliu: 1.25, bifang: 1.35, kunhua: 1.15, jiuying: 1.25 };
const KS_SOC = { owner: null, world: null, key: '', gk: '', groups: [], ak: '', apps: [], apl: {}, pick: [], peepK: '', peep: new Map() };
// 同世界同阵营也可能有多个角色。读档、切人、改职责和换周都必须先作废上一批申请。
// pick 只为旧的 ID 数组入口保留，新集合石在角色自己的固定队里保存正式成员。
function ksSession(W, t) {
  const key = [CH.id, CH.fac, CH.cls, roleOfChar(CH), ksWeekN(t)].join(':');
  if (KS_SOC.owner === CH && KS_SOC.world === W && KS_SOC.key === key) return;
  Object.assign(KS_SOC, { owner: CH, world: W, key, gk: '', groups: [], ak: '', apps: [], apl: {}, pick: [] });
}
const ksRoleP = p => CREW_ROLE[p.c] || 'dps';
const ksReq = lv => lv <= 3 ? 0 : 100 * lv;                 // 找队伍的分数门槛：大约是五个本都限时打过低两层
const ksCanKick = c => c !== 'priest';                      // 牧师没有打断技能
const ksEpoch = () => ksWeekN(new Date(2026, 11, 14, 12).getTime());
const ksNight = h => h >= 19 ? 1.8 : h < 2 ? .9 : h < 8 ? .3 : h < 12 ? .6 : 1;
function ksHardK(t) { return ksAffixes(KS_TOP, t).reduce((a, x) => a * (KS_HARDK[x] || 1), 1) }
// 这周最难受的词缀（吐槽用）
function ksWorstAff(lv, t) { const a = ksAffixes(lv, t); return a.slice().sort((x, y) => (KS_HARDK[y] || 1) - (KS_HARDK[x] || 1))[0] }

/* —— 电脑玩家的秘境身份：装等（秘境里穿的那一身）、最高层、五个本各自的最好成绩、秘境分 ——
   满级才有。按人定一个「肯不肯刷」和「进步还是摆烂」，每周再抖一下：有人越打越高，有人原地不动甚至往回掉。 */
function ksPeep(W, p, t = socNow()) {
  if (!W || !p) return null;
  const wk = ksWeekN(t), key = W.seed + ':' + wk + ':' + socDayN(t);
  if (KS_SOC.peepWorld !== W || KS_SOC.peepK !== key) { KS_SOC.peep.clear(); KS_SOC.peepK = key; KS_SOC.peepWorld = W }
  if (KS_SOC.peep.has(p.i)) return KS_SOC.peep.get(p.i);
  let o = null;
  if (socLv(W, p, t) >= LV_CAP) {
    const R = socR(W.seed, p.i, 4711), grind = R(), trend = R() * 1.6 - .5, k = SOC_PERS[p.p].k, sk = socSkill(p);
    const age = clamp(wk - ksEpoch(), 0, 12), Rw = socR(W.seed, p.i, wk, 4712);
    // 历史冲层水平与实装分开。沿用原来的周成绩，不因修正装等把旧车队全变成新手。
    const practice = clamp(Math.round(2 + grind * 9 + sk * 4 + Math.max(0, trend) * Math.min(age, 8) * .6 + (Rw() - .5) * 2), 0, 18);
    const kk = { new: -2, lurk: -1, chill: -1, vet: 1, show: 1 }[k] || 0;
    const best = clamp(Math.round(practice * .75 + sk * 4 + kk + trend * Math.min(age, 6) * .4 + (Rw() * 2 - 1)), KS_MIN, 18);
    const dgs = {}; let score = 0;
    for (const dg of KS_DG) {
      const lv = Math.max(KS_MIN, best - Math.floor(Rw() * 3)), inTime = lv < best || Rw() < .75;
      const limit=ksLimit(dg,lv);
      const r = { lv, time: Math.round(limit * (inTime ? .7 + Rw() * .28 : 1.03 + Rw() * .15)), inTime, limit };
      dgs[dg] = r; score += ksDgScore(r, dg);
    }
    // 装等只在显示时读取十四件个人装备，同十分钟内分到新装备也立刻反映到申请卡。
    o = { get il() { return socIl(p, LV_CAP) }, practice, best, score, dgs, sk, k };
  }
  if (o) KS_SOC.peep.set(p.i, o);
  return o;
}
// 在线、同阵营、满级、有秘境身份的人
function ksOnline(W, t) {
  if (!W || !CH) return [];
  return socOnlineList(W, CH.fac, t).filter(p => p.n !== CH.name).map(p => ({ p, o: ksPeep(W, p, t) })).filter(x => x.o);
}

/* —— 角色身上的社交记录 —— */
function ksSocOf(ch, t = socNow()) {
  const S = ch.ksSoc && typeof ch.ksSoc === 'object' ? ch.ksSoc : (ch.ksSoc = {});
  if (!S.fav || typeof S.fav !== 'object') S.fav = {};
  if (!S.kick || typeof S.kick !== 'object') S.kick = {};
  const wk = ksWeekN(t);
  for (const i in S.fav) if (S.fav[i] < wk - 4) delete S.fav[i];
  for (const i in S.kick) if (Math.abs(S.kick[i]) < wk - 4) delete S.kick[i];
  return S;
}
const ksKickedNow = (S, i, wk) => S.kick[i] === wk;
function ksFamiliar(p, S, wk, t) {
  if (S.fav[p.i] >= wk - 3) return 'fav';
  if (S.kick[p.i] === -wk) return 'sorry';
  if (khGuildOwn(CH,p) || khRelRank(khRelPerson(CH,p), t) >= 3) return 'friend';
  return '';
}

/* ================= 频道话术 =================
   {lv} 层数 {dg} 本名（真实存在的五个本）{aff} 词缀 {need} 缺的位置 {req} 分数门槛 {il} 装等 {score} 秘境分 {mycls} 自己的职业 {cls} 别的职业 {me} 玩家 {can} 会什么 */
const KS_T = {
  lfg: ['求带 +{lv} {dg}，{mycls}，装等 {il}，{can}', '{mycls} {score} 分 求个 +{lv} 的车 不挑本', '有没有大哥带 +{lv} {dg} 我很稳 不踩圈', '萌新求带秘境 {mycls} 装等{il} 几层都行',
    '这周{aff}太难了 求个稳车 +{lv}', '求 +{lv} 车 {mycls} {can} 密我', '有 +{lv} {dg} 缺{mycls}的吗 我来'],
  lfm: ['+{lv} {dg} 差个{need} 有大哥吗', '+{lv} 来个{need}，分 {req} 以上', '+{lv} {dg} 缺{need} 要会打断的 密我', '组 +{lv} {dg} 限时车 来{need} 分{req}+',
    '自家镇石 +{lv} {dg} 超时也行 来人就开', '+{lv} {dg} 三缺二 坦克奶妈都要', '+{lv} 冲层 来个稳的{need}'],
  lfmR: ['我{mycls} 分{score} 要吗', '1', '来了来了', '带我一个', '+1 {mycls}', '密你了'],
  lfgR: ['来我车 +{lv} {dg} 缺你', '{mycls}啊 我这正好缺', '等会 我凑齐了叫你', '+{lv}不行 先打低点吧'],
  moan: ['这周{aff}谁敢打 +{lv}，我奶不过来', '{aff}周 又炸了一把 +{lv}{dg} 心态崩了', '{aff}这个词缀出来挨打', '这周{aff}，+{lv}都超时，下周再说', '{aff}周打秘境纯属折磨'],
  moanA: {
    taotie: ['饕餮周别拉一大群 小怪越打越满血', '饕餮周 小怪一个一个死 别一起倒'],
    xiangliu: ['相柳毒水满地都是 根本没地方站', '相柳周 坦克别站在毒里拉怪啊'],
    xingtian: ['刑天周 首领三成血那一下一定要开减伤', '刑天狂怒一刀秒奶妈 谁顶得住'],
    bifang: ['毕方点到我 我跑了 还是烧到了奶妈', '毕方周 点着了别往人堆里跑！'],
    kunhua: ['鲲化周首领越拖越凶 输出不够别来', '小鲲一出来就乱了 先打小鲲啊'],
    jiuying: ['九婴啼一定要断 漏一个全队掉半管', '九婴周没人打断 我一个人断不过来'],
  },
  moanR: ['同感', '这周鸽了', '打低层刷宝箱吧', '+1 太难了', '习惯就好', '下周换词缀就好了'],
  brag: ['昨晚 +{lv} 时限内过了', '+{lv}{dg} 剩两分钟过的 稳', '秘境分到 {score} 了 继续冲', '终于 +{lv} 限时了 镇石升了三层', '+{lv}{dg} 零死亡 舒服'],
  bragR: ['大佬', '666', '带带我', '恭喜', '这么猛', '大哥收徒吗'],
  blame: ['刚才那个{cls}踩毒水炸了我的镇石', '+{lv}{dg}超时 奶妈掉线一分钟 我谢谢你', '队里{cls}不打断 九婴啼读完全队躺', '+{lv} 坦克拉了两拨 直接团灭 镇石掉层'],
  blameR: ['哈哈哈 常有的事', '下次踢了', '别生气 再来一把', '野队就这样'],
  thanks: ['上次跟{me}大哥打 +{lv} 稳得很', '{me}带我过了 +{lv}{dg} 好人一生平安', '还是{me}的车稳 +{lv} 一次过', '谢谢{me}昨天带我 +{lv}'],
  call: ['{me} 大佬还带车吗 +{lv} 求带', '听说{me}秘境分 {score} 了 带带我们', '{me} 开车的时候喊一声'],
  dm: ['大哥 有空带我打个 +{lv} {dg} 吗 我{mycls} 很稳', '看到你秘境分 {score} 了 带带我吧 我听指挥', '下次开车叫我 我{mycls} {can}', '能带我一把 +{lv} 吗 我还差一点就能冲层了'],
  inv: ['{me} 我这 +{lv} {dg} 缺个{need} 直接来', '我开 +{lv} {dg} 了 就差你 来不来', '+{lv} {dg} 你来我秒拉'],
  gCall: ['会长今晚带一车 +{lv} 吗', '{me} 有镇石吗 +{lv} 走一个', '会长 这周{aff}打不打', '谁有 +{lv} 的镇石 带我一个', '{me} 这周宝箱开了吗'],
  gCongrats: ['恭喜{me}！+{lv}', '会长牛', '+{lv}{dg} 限时？太强了', '带带我们', '会长威武', '今晚会长请客'],
  gTitle: ['{me} 带人五十次了 镇石领路人！', '领路人会长 稳', '恭喜会长拿到领路人称号'],
  vetMoan: ['超时了 下次不跟这车了', '+{lv} 都能超时 我服了', '这把节奏太慢 浪费时间'],
  hostWin: ['镇石升了 谢谢{me}', '稳 下次还叫你', '好车 {me}可以的'],
  hostLose: ['超时了 下次再来', '镇石掉了一层 没事', '差一点 下次再冲'],
  sorry: ['上周被{me}踢了 回去练了一周 这次不踩圈了', '我练好了 {me}再给次机会', '上周是我不对 现在会打断了'],
  rejKick: ['老板这车要会打断的', '这周九婴要断 下次吧', '要个能断读条的 不好意思'],
  rejIl: ['装等再高点再来', '这层装备不够 先打低点', '装等差了点 先刷刷'],
  rejScore: ['分再高点再来', '这车要 {req} 分以上', '老板这车求稳 下次吧', '不好意思 要分高的'],
  acc: ['来吧 进本', '可以 直接来', '收了 准备开'],
  accFast: ['秒了 来！', '大佬来了 稳', '就等你了'],
  accHelp: ['分差点 带你一把', '没事 我带你', '来吧 慢慢打'],
  app: {
    new: ['大哥带带我，我很稳', '新人 会好好打', '第一次打这层 求带'],
    vet: ['分{score} 稳过 不墨迹', '老手 限时没问题', '+{lv} 打过好多次了'],
    friend: ['来了来了 熟人车', '我来 一起冲', '叫我准没错'],
    fav: ['上次你带我 这次我来还人情', '我欠你一个人情 来帮忙', '有人情在 我先来'],
    sorry: ['上周被你踢了 回去练好了 再给次机会', '我练好了 不踩圈了', '再给一次机会'],
    any: ['申请 +{lv}', '在吗 能来', '我能打'],
  },
};
const KS_CAN = { tank: '会拉怪', heal: '会驱散', dps: '会打断' };
const KS_APP_TAG = { fav: '人情', friend: '熟人', sorry: '练好了', vet: '老手', new: '新人', any: '路人' };
function ksSay(x, p, W, o) { return socStyle(socFill(x, p, W, o), p) }
function ksLine(W, p, o, list, R) {
  const P = ksPeep(W, p) || {};
  return socFill(socPick(list, R), p, W, Object.assign({ il: P.il || '', score: P.score || 0, can: KS_CAN[ksRoleP(p)] }, o));
}

/* —— 世界频道：socStarter 问话题权重，挑中了 ks 就到这里说一句 —— */
function ksChatW(W, p, lv, h) {
  if (!KS_ON || lv < LV_CAP || !ksPeep(W, p)) return 0;
  return 1.3 * ksNight(h) * Math.min(1.5, ksHardK());
}
function ksChat(W, f, p, on0) {
  const R = SOC.rnd, P = ksPeep(W, p); if (!P) return false;
  const hard = ksHardK(), k = P.k, S = CH ? ksSocOf(CH) : null, me = CH ? CH.name : '';
  const pool = on0.filter(q => q.i !== p.i && ksPeep(W, q) && SOC_PERS[q.p].k !== 'lurk');
  const w = {
    lfm: P.best >= 4 ? 1.4 : .4,
    lfg: (P.score < 600 || k === 'new' ? 1.6 : .4) * hard,
    moan: .8 * hard * (k === 'moan' ? 3 : 1),
    brag: P.best >= 6 ? (k === 'show' ? 1.6 : .35) : 0,
    blame: k === 'moan' ? .4 : .12,
    thanks: S && S.fav[p.i] ? .9 : 0,
    call: CH && ksOpen(CH) && ksScore(CH) >= 800 && P.score < ksScore(CH) * .7 ? .3 : 0,
  };
  const keys = Object.keys(w), topic = keys[socWPick(keys.map(x => w[x]), R)];
  const lv = clamp(P.best - Math.floor(R() * 3), KS_MIN, 18), dg = socPick(KS_DG, R), need = ROLE_N[socPick(KS_ROLES5, R)];
  const o = { lv, dg, need, req: ksReq(lv) || 300, aff: KS_AFF[ksWorstAff(lv)].n, me, cls: clsN(socPick(CLS_LIST, R), f) };
  const say = list => { socSay(W, f, p.i, socStyle(ksLine(W, p, o, list, R), p)); return true };
  // 接话的人用自己的分数、装等、职业（socFollow 只会用发起人的）
  const follow = (list, n) => {
    const c = pool.slice(), now = socNow();
    for (let k = 0; k < n && c.length; k++) {
      const q = c.splice(Math.floor(R() * c.length), 1)[0], at = now + (5 + R() * 22 + k * (4 + R() * 12)) * 1000;
      SOC.q.push({ t: at, chn: 'w', f, s: q.i, x: () => socStyle(ksLine(W, q, o, list, R), q, 1) });
    }
  };
  if (topic === 'lfm') { say(KS_T.lfm); if (R() < .7) follow(KS_T.lfmR, 1 + Math.floor(R() * 2)) }
  else if (topic === 'lfg') { o.lv = clamp(P.best + (R() < .5 ? 1 : 0), KS_MIN, 18); say(KS_T.lfg); if (R() < .45) follow(KS_T.lfgR, 1) }
  else if (topic === 'moan') { const a = ksWorstAff(lv); say(R() < .5 ? KS_T.moanA[a] : KS_T.moan); if (R() < .5) follow(KS_T.moanR, 1) }
  else if (topic === 'brag') { o.lv = P.best; o.score = P.score; say(KS_T.brag); if (R() < .7) follow(KS_T.bragR, 1 + Math.floor(R() * 2)) }
  else if (topic === 'blame') { say(KS_T.blame); if (R() < .4) follow(KS_T.blameR, 1) }
  else if (topic === 'thanks') { o.lv = clamp(CH.ksWeekBest ? CH.ksWeekBest.lv : lv, KS_MIN, 18); say(KS_T.thanks) }
  else if (topic === 'call') {
    o.score=ksScore(CH);
    if(CH.keystone&&ksNeedRoles().includes(ksRoleP(p))){
      o.dg=CH.keystone.dg;o.lv=CH.keystone.lv;
      say(['@{me} 带我打 +{lv} {dg} 呗？','@{me} 求带 +{lv} {dg}，一起走吗？']);
    }else say(['{me} 的秘境分 {score}，有空交流下吗？']);
  }
  return true;
}
/* —— 公会频道：guildStarter 先问这里；成员点名找会长（玩家）带车 —— */
function ksGuildChat(W, g, p, others) {
  if (!KS_ON || !CH || !ksOpen(CH) || !ksPeep(W, p) || SOC.rnd() > .22) return false;
  const R = SOC.rnd, lv = CH.keystone ? CH.keystone.lv : clamp(ksPeep(W, p).best, KS_MIN, 18);
  const lines=CH.keystone&&ksNeedRoles().includes(ksRoleP(p))?
    ['@{me} 带我打 +{lv} {dg} 吗？','@{me} 求带 +{lv} {dg}，我有空','@{me} 你开 +{lv} {dg}，一起走？']:
    ['会长，这周{aff}怎么打？','{me} 这周宝箱开了吗','谁有 +{lv} 的镇石 带我一个'];
  socGSay(g,p.i,socStyle(socFill(socPick(lines,R),p,W,{lv,dg:CH.keystone?.dg,me:CH.name,aff:KS_AFF[ksWorstAff(lv)].n}),p));
  return true;
}

/* ================= 集合石「找队伍」：电脑开的车 =================
   每十分钟换一批；在线的人越多、越是晚上，车越多。每辆车：队长、本、层数、词缀、已有的人、缺的位置、分数门槛、要不要会打断。 */
function ksReserved() {
  const a = CH.meetStone, roster = a?.['ks_' + (a.pickKS===1 ? 1 : 0)];
  const ids = new Set(KS_SOC.pick);
  if (Array.isArray(roster)) for (const m of roster) {
    if (!m) continue;
    // 参战后才登记到世界的旅人，旧名册仍可能只存了原名、职业和种族。
    const p = m.id===undefined ? khCrewHost(CH,m.n,m.c,m.r) : khGuildPerson(m.id,m.n,m.c);
    if (p) ids.add(p.i);
  }
  return ids;
}
function ksGroups(t = socNow()) {
  const W = socWorld(); if (!W || !CH) return [];
  ksSession(W, t);
  const slot = Math.floor(t / KS_SLOT_MS), key = KS_SOC.key + ':' + slot + ':' + W.seed;
  const held = ksReserved();
  if (KS_SOC.gk === key && !KS_SOC.groups.some(g=>g.mem.some(m=>held.has(m.i)))) return KS_SOC.groups;
  const S = ksSocOf(CH, t), wk = ksWeekN(t), all = ksOnline(W, t).filter(x => !ksKickedNow(S, x.p.i, wk)), R = socR(W.seed, slot, 6301);
  const night = ksNight(socHour(t)), n = clamp(Math.round(all.length * .16 * night), all.length >= 5 ? 2 : 0, 8);
  // 车上已有的人不再同时向我申请，先给自组预留各职责，尽量让熟人来申请而非被其他队抢走。
  const reserve = new Set(all.filter(x=>held.has(x.p.i)).map(x=>x.p.i)), mine = roleOfChar(CH);
  const wait = all.map(x => ({ i:x.p.i, r:ksRoleP(x.p), friend:!!ksFamiliar(x.p,S,wk,t), order:R() }))
    .sort((a,b) => b.friend-a.friend || a.order-b.order);
  // 坦克、治疗玩家自己占了一个位子，要的是三名输出，多留一名。
  for (const r of mine==='dps'?['heal','tank','dps','dps','tank','heal']:['heal','tank','dps','dps','dps','tank','heal']) {
    if (all.length-reserve.size <= Math.max(n,2)) break;
    const x = wait.find(a => a.r===r && !reserve.has(a.i));
    if (x) reserve.add(x.i);
  }
  const leadFits = x => mine === 'dps' || ksRoleP(x.p) !== mine;
  const on = all.filter(x => !reserve.has(x.p.i));
  // 如果预留后剩下的队长和玩家全是同一个坦位或治疗位，放回一名可开新手车的申请人。
  if (n && !on.some(leadFits)) {
    const backup = all.find(x => !held.has(x.p.i) && leadFits(x));
    if (backup) on.push(backup);
  }
  const lead = on.filter(x => x.o.best >= 3).map(x => ({ x, r: R() })).sort((a, b) => a.r - b.r).map(a => a.x);
  const used = new Set(), out = [];
  // 有车的时候先排一辆 2–3 层、不看分、缺玩家这个位置的车，愿意带人的人优先当队长：新号没分也有车可上
  if (n) {
    const pool = on.filter(leadFits);
    const help = pool.filter(x => x.o.k === 'help'), from = help.length ? help : pool;
    const L = from[Math.floor(R() * from.length)];
    if (L) {
      used.add(L.p.i);
      const lv = Math.min(L.o.best, KS_MIN + (R() < .5 ? 0 : 1)), dg = KS_DG[Math.floor(R() * KS_DG.length) % KS_DG.length], lr = ksRoleP(L.p);
      const rest = KS_ROLES5.slice(); rest.splice(rest.indexOf(lr), 1);
      const order = rest.map(r => ({ r, k: r === mine ? -1 : R() })).sort((a, b) => a.k - b.k).map(a => a.r), mem = [{ i: L.p.i, r: lr }], miss = [];      // 玩家的位置一定空着
      order.forEach((r, j) => {
        if (j < 3) { miss.push(r); return }
        const c = on.filter(x => !used.has(x.p.i) && ksRoleP(x.p) === r).sort((a, b) => a.o.best - b.o.best || a.p.i - b.p.i)[0];
        if (c) { used.add(c.p.i); mem.push({ i: c.p.i, r }) } else miss.push(r);
      });
      out.push({ id: slot + ':' + L.p.i, slot, lead: L.p.i, dg, lv, aff: ksAffixes(lv, t), mem, miss, req: 0, kick: false, get il() { return L.o.il }, score: L.o.score, low: true });
    }
  }
  for (const L of lead) {
    if (!out.length || out.length >= n) break; if (used.has(L.p.i)) continue; used.add(L.p.i);
    const lv = clamp(L.o.best - Math.floor(R() * 3) + (R() < .15 ? 1 : 0), KS_MIN, 18), dg = KS_DG[Math.floor(R() * KS_DG.length) % KS_DG.length], aff = ksAffixes(lv, t);
    const lr = ksRoleP(L.p), rest = KS_ROLES5.slice(); rest.splice(rest.indexOf(lr), 1);
    const order = rest.map(r => ({ r, k: R() })).sort((a, b) => a.k - b.k).map(a => a.r), nMiss = R() < .6 ? 1 : 2;
    const mem = [{ i: L.p.i, r: lr }], miss = [];
    order.forEach((r, j) => {
      if (j < nMiss) { miss.push(r); return }
      const c = on.filter(x => !used.has(x.p.i) && ksRoleP(x.p) === r && Math.abs(x.o.best - lv) <= 4).sort((a, b) => Math.abs(a.o.best - lv) - Math.abs(b.o.best - lv) || a.p.i - b.p.i)[0];
      if (c) { used.add(c.p.i); mem.push({ i: c.p.i, r }) } else miss.push(r);
    });
    const pk = L.o.k, r0 = ksReq(lv), req = pk === 'help' ? Math.round(r0 * .6 / 50) * 50 : pk === 'vet' || pk === 'show' ? Math.round(r0 * 1.15 / 50) * 50 : r0;
    const kick = miss.includes('dps') && R() < (aff.includes('jiuying') ? .7 : .2) && lv >= 5;      // 低层车不挑会不会打断
    out.push({ id: slot + ':' + L.p.i, slot, lead: L.p.i, dg, lv, aff, mem, miss, req, kick, get il() { return L.o.il }, score: L.o.score });
  }
  out.sort((a, b) => b.lv - a.lv || a.lead - b.lead);
  KS_SOC.gk = key; KS_SOC.groups = out; KS_SOC.apl = {}; KS_SOC.ak = '';
  return out;
}
// 申请：队长按玩家的秘境分、装等、职业决定。同一辆车同一批里结果固定，不能反复点到收为止。
function ksJudge(gr) {
  const W = socWorld(), L = W.P[gr.lead], role = roleOfChar(CH), s = ksScore(CH), il = charStats(CH).il, R = socR(W.seed, gr.slot, gr.lead, 6311);
  const say = list => socFill(socPick(list, R), L, W, { req: gr.req, lv: gr.lv, dg: gr.dg });
  let res;
  if (!gr.miss.includes(role)) res = { ok: 0, why: 'role', line: '这车不缺' + ROLE_N[role] };
  else if (gr.kick && !ksCanKick(CH.cls)) res = { ok: 0, line: say(KS_T.rejKick) };
  else if (gr.lv > 3 && il < 44 + gr.lv - 5 && s < gr.req * 1.5 + 200) res = { ok: 0, line: say(KS_T.rejIl) };      // 2–3 层不看装等，新号也收
  else if (gr.req ? s >= Math.max(gr.req * 1.5, gr.req + 300) : s >= 400) res = { ok: 1, fast: 1, line: say(KS_T.accFast) };
  else if (s >= gr.req) res = { ok: 1, line: say(KS_T.acc) };
  else if (s >= gr.req * .8 && SOC_PERS[L.p].k === 'help') res = { ok: 1, line: say(KS_T.accHelp) };
  else res = { ok: 0, line: say(KS_T.rejScore) };
  return res;
}
function ksApplyTo(gr, t = socNow()) {
  if (!ksOpen(CH) || !ksGroups(t).includes(gr)) return { ok:0, why:'expired', line:'队伍已刷新，请重新选队' };
  if (KS_SOC.apl[gr.id]) return KS_SOC.apl[gr.id];
  const reply = ksJudge(gr);
  return KS_SOC.apl[gr.id] = reply.ok && ksGroupTeam(gr, t).length !== 4
    ? { ok:0, why:'vacancy', line:'还没凑齐五人，请换一队或等下一批' } : reply;
}
function ksCanJoin(gr, t = socNow()) {
  // 不能只按队长编号查申请。换角色、换职责或换批后同名队伍仍可能出现。
  if (!ksOpen(CH) || !ksGroups(t).includes(gr) || !KS_SOC.apl[gr.id]?.ok || !gr.miss.includes(roleOfChar(CH))) return false;
  const check = ksJudge(gr);
  if (!check.ok) { KS_SOC.apl[gr.id] = check; return false }
  return ksGroupTeam(gr, t).length === 4;
}
// 每个空位各补一次。按真实车上人数计算，缺三个输出时玩家占一个，还要再招两个。
function ksGroupTeam(gr, t = socNow()) {
  const W = socWorld(); if (!W || !CH || !gr) return [];
  const S = ksSocOf(CH, t), wk = ksWeekN(t), team = [], miss = ksNeedRoles();
  for (const { i, r } of gr.mem) {
    const p = W.P[i], j = miss.indexOf(r);
    if (!p || p.n===CH.name || p.f !== CH.fac || ksKickedNow(S,i,wk) || team.includes(i) || ksRoleP(p)!==r || j<0) return [];
    team.push(i); miss.splice(j, 1);
  }
  if (!team.includes(gr.lead)) return [];
  if (!miss.length) return team;
  const busy = new Set(ksGroups(t).flatMap(g => g.mem.map(m => m.i)).concat(team, [...ksReserved()]));
  const ready = p => p.n!==CH.name && p.f===CH.fac && !busy.has(p.i) && !ksKickedNow(S,p.i,wk);
  // 先问在线队员，冷清时段由队长临时叫回同阵营满级玩家，优先公会和熟人。
  const on = ksOnline(W, t).filter(x => ready(x.p));
  for (const r of miss) {
    const byLevel = (a,b) => Math.abs(a.o.best-gr.lv)-Math.abs(b.o.best-gr.lv) || a.p.i-b.p.i;
    let chosen = on.filter(x => ksRoleP(x.p)===r && !busy.has(x.p.i)).sort(byLevel)[0];
    if (!chosen) {
      const bench = W.P.filter(p => ready(p) && ksRoleP(p)===r && socLv(W,p,t)>=LV_CAP)
        .map(p => ({p, o:ksPeep(W,p,t), friend:!!ksFamiliar(p,S,wk,t)}));
      chosen = bench.sort((a,b) => b.friend-a.friend || byLevel(a,b))[0];
    }
    if (!chosen) return [];
    team.push(chosen.p.i); busy.add(chosen.p.i);
  }
  return team;
}

/* ================= 秘境碑「组人」：用自己的镇石开车，看谁来申请 =================
   熟人（公会成员、故交）和欠你人情的先来；分低的新人求带，分高的老手嘴硬；上周被踢、这周来道歉的也在里面。 */
function ksApplicants(t = socNow()) {
  const W = socWorld(); if (!W || !CH) return [];
  const cars = ksGroups(t), k = CH.keystone; if (!k) return [];
  const key = KS_SOC.gk + ':' + k.dg + ':' + k.lv;
  if (KS_SOC.ak === key) return KS_SOC.apps;
  const S = ksSocOf(CH, t), wk = ksWeekN(t), lv = k.lv, req = ksReq(lv) || 200, R = socR(W.seed, Math.floor(t / KS_SLOT_MS), lv, 6401);
  const busy = new Set(cars.flatMap(g => g.mem.map(m => m.i)));
  const tagOf = x => {
    const friend = ksFamiliar(x.p, S, wk, t);
    if (friend) return friend;
    if (x.o.score >= req * 1.1 && x.o.score >= 300) return 'vet';
    if (x.o.score < req * .7 || x.o.k === 'new') return 'new';
    return 'any';
  };
  const pri = { fav: 0, friend: 1, sorry: 2, vet: 3, new: 3, any: 4 };
  const all = ksOnline(W, t).filter(x => !busy.has(x.p.i) && !ksKickedNow(S, x.p.i, wk))
    .map(x => ({ x, tag: tagOf(x), high: x.o.il>=50, r: R() }));
  all.sort((a, b) => pri[a.tag] - pri[b.tag] || b.high-a.high || a.r - b.r);
  const quota = { tank: 3, heal: 3, dps: 6 }, got = { tank: 0, heal: 0, dps: 0 }, out = [];
  for (const a of all) {
    const r = ksRoleP(a.x.p); if (got[r] >= quota[r]) continue; got[r]++;
    const o = { lv, dg: k.dg, score: a.x.o.score };
    out.push({ i: a.x.p.i, r, tag: a.tag, score: a.x.o.score, get il() { return a.x.o.il }, rep: socRep(a.x.p), line: socFill(socPick(KS_T.app[a.tag], R), a.x.p, W, o) });
  }
  KS_SOC.ak = key; KS_SOC.apps = out;
  return out;
}
// 队伍里除了玩家还要哪几个位置
function ksNeedRoles() { const a = KS_ROLES5.slice(), r = roleOfChar(CH); a.splice(a.indexOf(r), 1); return a }
// 兼容旧的世界编号入口。满位时必须明确指定替换同职责的哪一人。
function ksPickApp(i, replaceId) {
  const W = socWorld(), p = W && W.P[i]; if (!p || !CH || CH.fac!==p.f) return false;
  ksSession(W, socNow());
  const r = ksRoleP(p), need = ksNeedRoles().filter(x => x === r).length; if (!need) return false;
  const P = KS_SOC.pick; if (P.includes(i)) { P.splice(P.indexOf(i), 1); return true }
  if (!ksApplicants().some(a=>a.i===i)) return false;
  const same = P.filter(j => W.P[j] && ksRoleP(W.P[j]) === r);
  if (replaceId!==undefined) {
    if (!same.includes(replaceId)) return false;
    P[P.indexOf(replaceId)] = i;
    return true;
  }
  if (same.length >= need) return false;
  P.push(i); return true;
}
// 踢人：记一笔，这周不再来申请；他那边口碑往下掉，有时在频道嘟囔（socialKicked），下周可能来道歉
function ksKickApp(i, t = socNow(), roster) {
  const W = socWorld(), p = W && W.P[i]; if (!p || !CH || p.f!==CH.fac) return false;
  ksSession(W, t);
  const members = roster || KS_SOC.pick;
  if (!members.some(m=>m===i || (m && !m.self && m.id===i && m.n===p.n && m.c===p.c))) return false;
  const S = ksSocOf(CH,t), wk = ksWeekN(t);
  if (ksKickedNow(S,i,wk)) return false;
  S.kick[i] = wk;
  KS_SOC.pick = KS_SOC.pick.filter(j => j !== i); KS_SOC.apps = KS_SOC.apps.filter(a => a.i !== i); KS_SOC.ak = '';
  if (KS_SOC.groups.some(g => g.mem.some(m => m.i===i))) { KS_SOC.gk=''; KS_SOC.apl={} }
  socialKicked(i);
  return true;
}

/* ================= 把这几个人放进队伍 =================
   按位置对上（坦克换坦克、治疗换治疗、输出换输出），职业不同就整个换成他的职业和一身行头；记进 SOC.run，打完他们会在频道里说两句。 */
function ksTeamApply(G, team) {
  const W = socWorld(); if (!W || !G || !G.party || !team || !team.length) return 0;
  const left = [...new Set(team)].map(i => W.P[i]).filter(p => p && p.f === CH.fac), ids = [];
  for (const u of G.party) {
    if (u.kind !== 'bot') continue;
    const r = roleOf(u), j = left.findIndex(p => ksRoleP(p) === r); if (j < 0) continue;
    const p = left.splice(j, 1)[0], m = { n: p.n, c: p.c, r: p.r, x: socSkill(p), o: 0, id: p.i, rep: socRep(p), src: mineOf(p) ? 'guild' : 'world' };
    crewSet(G, u, crewSheet(m, G.dg.lv)); u.rep = m.rep;
    if (typeof botTalUnit === 'function') botTalUnit(G, u);
    if (typeof khGuildBind === 'function') khGuildBind(u);
    ids.push(p.i);
  }
  if (ids.length) SOC.run = { dg: G.dgId, ids: ids.slice(), loot: {} };
  G.ks.team = ids;
  return ids.length;
  function mineOf(p) { return CH.guild && CH.guild.mem.some(m => m.i === p.i) }
}

/* ================= 打完以后：带人、人情、故交、公会、频道 =================
   带「秘境分明显比自己低」的人通关算一次带人：被带的人送点金币或者记一个人情（下次组人他先来申请），故交录里记一笔，过一会儿在频道里提起；
   带的是公会成员就涨公会活跃，公会频道里报一声。带人五十次拿到称号「镇石领路人」。 */
function ksCarryOf(W, ids, ps, t) {
  const out = [];
  for (const i of ids) { const p = W.P[i], o = p && ksPeep(W, p, t); if (o && ps - o.score >= Math.max(150, ps * .3)) out.push(p) }
  return out;
}
function ksSocialAfter(ch, G, out, rnd = SOC.rnd) {
  const W = socWorld(), K = G && G.ks; if (!W || !ch || !out || !K) return null;
  const t = socNow(), wk = ksWeekN(t), S = ksSocOf(ch, t), g = ch.guild, dgN = ksDgN(K.dg), ps = Math.max(out.score0 || 0, out.score1 || 0);
  const ids = G.party.filter(u => u.kind === 'bot' && u.soc !== undefined && W.P[u.soc]).map(u => u.soc);
  const inG = p => !!(g && g.mem.some(m => m.i === p.i));
  const q = (p, list, o, d, chn) => SOC.q.push({ t: t + d * 1000, chn: chn || (inG(p) ? 'g' : 'w'), f: p.f, s: p.i, x: () => socStyle(socFill(socPick(list, rnd), p, W, o), p, 1), force: 1 });
  const o = { lv: K.lv, dg: K.dg, me: ch.name }, res = { carry: [], gold: 0, fav: [] };
  ksRivalSync(ch,W,t,out);
  const carried = ksCarryOf(W, ids, ps, t);
  if (carried.length) {
    ch.ksCarry = Math.min(1e6, (ch.ksCarry | 0) + 1); res.n = ch.ksCarry; if (ch.ksCarry === KS_GUIDE_N) res.title = KS_GUIDE;
    carried.forEach((p, k) => {
      res.carry.push(p.n);
      if (rnd() < .5) { const gd = 20 + 4 * K.lv; ch.gold = (ch.gold || 0) + gd; res.gold += gd }
      else { S.fav[p.i] = wk; res.fav.push(p.n) }
      if (p.f === ch.fac) khRelChange(ch, p, [3, 2, 4], 'carry', '你带我打通了 ' + K.lv + ' 层' + dgN + (out.inTime ? '，还在时限内。' : '。'), t);
      q(p, KS_T.thanks, o, 40 + k * 20 + rnd() * 90);
    });
    const gm = carried.filter(inG);
    if (gm.length) { guildAddPts(g, 3 * gm.length, 15); socGSay(g, -2, ch.name + ' 带 ' + gm.map(p => p.n).join('、') + ' 打通了 ' + K.lv + ' 层' + dgN, t) }
    if (res.title) { if (g) { socGSay(g, -2, ch.name + ' 带人通关五十次，得到称号「' + KS_GUIDE + '」', t); socFollow(W, ch.fac, 'g', KS_T.gTitle, o, 2, -1, 4) } }
  }
  // 刷新最高层：公会频道刷屏道贺
  if (out.best && out.inTime && g && socGuildOnline(W).length) socFollow(W, ch.fac, 'g', KS_T.gCongrats, o, 2 + Math.floor(rnd() * 3), -1, 3);
  // 超时：车上的老手嘴硬，在世界频道吐槽
  if (!out.inTime) { const vet = ids.map(i => W.P[i]).find(p => p && SOC_PERS[p.p].k === 'vet' || p && SOC_PERS[p.p].k === 'moan'); if (vet && rnd() < .7) q(vet, KS_T.vetMoan, o, 30 + rnd() * 60, 'w') }
  // 进的是别人的车：队长说一句
  if (!K.own && K.host) { const h = W.P.find(p => p.n === K.host && p.f === ch.fac); if (h) q(h, out.inTime ? KS_T.hostWin : KS_T.hostLose, o, 15 + rnd() * 30, 'w') }
  return res;
}

/* ================= 主城里：私信求带、被踢的人回来道歉 =================
   秘境分越高，私信求带的越多：一天最多三封、隔两小时以上。分很高时，找队伍里正缺你的车，队长会反过来私信邀请。 */
function ksMail(ch, t = socNow(), rnd = SOC.rnd) {
  if (!ksOpen(ch)) return 0; const W = socWorld(); if (!W) return 0;
  const S = ksSocOf(ch, t), wk = ksWeekN(t), d = socDayN(t); let n = 0;
  for (const i in S.kick) {
    const w = S.kick[i], p = W.P[i]; if (!(w > 0 && w < wk) || !p) continue;
    if (rnd() < .5) { S.kick[i] = -wk; SOC.q.push({ t: t + (20 + rnd() * 60) * 1000, chn: 'w', f: p.f, s: p.i, x: () => socStyle(socFill(socPick(KS_T.sorry, rnd), p, W, { me: ch.name }), p, 1), force: 1 }) }
    else delete S.kick[i];
  }
  const s = ksScore(ch); if (s < 300) return 0;
  const cap = s >= 1200 ? 3 : s >= 700 ? 2 : 1;
  if (!S.dm || S.dm.d !== d) S.dm = { d, n: 0, t: 0 };
  if (S.dm.n >= cap || t - S.dm.t < 2 * 3600e3 || rnd() > .6) return 0;
  const role = roleOfChar(ch), inv = ksGroups(t).find(gr => gr.miss.includes(role) && gr.req && s >= gr.req * 1.6 && W.P[gr.lead]);
  let p, x, ks;
  if (inv && rnd() < .4) { p = W.P[inv.lead];ks={dg:inv.dg,lv:inv.lv,own:false} }
  else {
    if(!ch.keystone)return 0;
    const c = ksOnline(W, t).filter(y => ksNeedRoles().includes(ksRoleP(y.p))&&khPalMaySend(ch,y.p,t)&&y.o.score < s * .6 && !ksKickedNow(S, y.p.i, wk)); if (!c.length) return 0;
    const y = socPick(c, rnd); p = y.p;
    ks={dg:ch.keystone.dg,lv:ch.keystone.lv,own:true};
  }
  const name='+'+ks.lv+' '+ksDgN(ks.dg);
  x=(ks.own?['带我打个'+name+'呗？',name+'，我能跟一趟吗？','你开'+name+'的时候喊我呗','求带'+name+'！','想跟你打'+name+'，行吗？']:
    ['我开'+name+'了，就差你！',name+'缺个'+ROLE_N[role]+'，来吗？','我这儿有'+name+'，一起？']).find(x=>khPalMaySend(ch,p,t,x));
  const m=x&&khPalPost(ch,p,x,ks.own?'help':'invite',ks.dg,t);
  if(m){m.ks=ks;S.dm.n++;S.dm.t=t;n++}
  return n;
}
// 存档校验：ch.ksSoc
function ksSocValid(v, W) {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
  const ids = o => o === undefined || o && typeof o === 'object' && !Array.isArray(o) && Object.keys(o).length <= 400 &&
    Object.entries(o).every(([i, w]) => /^\d{1,4}$/.test(i) && (!W || W.P[i]) && Number.isInteger(w) && Math.abs(w) <= 1e6);
  if (!ids(v.fav) || !ids(v.kick)) return false;
  return v.dm == null || typeof v.dm === 'object' && Number.isInteger(v.dm.d) && v.dm.d >= 0 && Number.isInteger(v.dm.n) && v.dm.n >= 0 && v.dm.n <= 9 && Number.isFinite(v.dm.t) && v.dm.t >= 0;
}
