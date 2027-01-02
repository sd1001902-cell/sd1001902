/* ================= 队友：固定队、踢人、招人、失误统计页、头顶冒的话（帮手「子」，2026-12-15） =================
   内核那一半在 21_skill.js（水平、犯错、失误统计、换人）。这里是角色那一层和界面：
   - 固定队 CH.crew：电脑队友是一个个有名字、有水平的人，存在角色存档里（存档键 kh_save_v2 不换）。进副本时 crewApply 按位置（坦克 / 治疗 / 输出，职业对得上的优先）把他们放到电脑的位置上；
     不够的人自动补（第一次用原来那几个名字：铁砧、白芷……水平按招人的比例随机）。踢掉的人从固定队里拿掉，招来的人进固定队，下次还是他。
   - 记性 CH.crewMem[名字] = { k 被你踢过几次, n 一起打完几趟, b 其中表现差的, g 表现好的 }：下次在招人的牌子上，口碑会跟着变差 / 变好，写「被你踢过」。
   - 招人的接口 recruitPool(位置, 等级, 几个, { cls, ex })：主线里有癸的模拟玩家（socialRecruit 这个函数在）就先从公会和世界里挑，不够或者没有就自己按职业生成带名字和水平的人。
   - 界面：不打的时候点左边队友的格子 → 他的小卡（这一趟吃了几次机制、漏了几次打断、倒了几次、发呆几次，评价，口碑）→「踢出」→ 招人的牌（三四个人）→ 点一个，他从入口跑进来。
     伤害统计表多一页「失误」（点表换页：这一关的伤害 → 全程的伤害 → 全程的治疗 → 失误）。队友倒了、吃了大机制、漏了打断，头顶有时冒一句话。
   挂进旧流程（每处单独一行）：70_main.js enterDungeon → crewApply；onDown → missMeterTap、crewTap；40_render.js drainEvents → crewEvents、render → drawSays；
   50_hud.js drawMeter 开头 → drawMissMeter；60_ui.js showResult 开头 → crewAfterRun。 */
const CREW_ROLE = { warrior: 'tank', paladin: 'tank', priest: 'heal', mage: 'dps', hunter: 'dps', rogue: 'dps' }, CREW_CLS = { tank: ['warrior', 'paladin'], heal: ['priest'], dps: ['mage', 'hunter', 'rogue'] };
/* 术士能当队友，但不参与世界居民按职责抽职业（social/world.js 列的是可枚举的键），免得老玩家认识的人变职业。 */
Object.defineProperty(CREW_ROLE,'warlock',{value:'dps'});
const CREW_REP_COL = { '很稳': '#7fe08a', '靠谱': '#b8d890', '偶尔失误': '#c8bfa8', '经常犯错': '#e0806a' };
/* 这一趟的评价：每 5 分钟的失误分（吃机制 1、漏打断 1.5、倒下 2.5、发呆 0.5、抢开怪 1） */
const CREW_V = [{ k: 'good', n: '很稳', col: '#7fe08a', max: 1.5 }, { k: 'ok', n: '偶尔失误', col: '#d8cfbd', max: 5 }, { k: 'bad', n: '老犯错', col: '#ff8a70', max: 1e9 }];      /* 门槛跟 test/skill.js 的 V 对上 */
/* —— 自己生成的人（没有癸的模拟玩家时）：名字像玩家自己起的，全部原创 —— */
const CREW_N1 = ['风', '云', '霜', '雪', '月', '星', '夜', '晨', '烟', '雨', '青', '白', '墨', '寒', '孤', '长', '南', '北', '野', '空'], CREW_N2 = ['行', '歌', '眠', '影', '痕', '落', '归', '语', '川', '舟', '客', '鹤', '刃', '火', '弦', '灯', '岚', '砚'];
const CREW_ADJ = ['会飞的', '不吃鱼的', '爱睡觉的', '慢吞吞的', '路过的', '认真的', '迷糊的', '饿了的', '不加班的', '早起的'], CREW_NOUN = ['包子', '汤圆', '小猫', '土豆', '狐狸', '奶茶', '兔子', '芋圆', '橙子', '饭团', '松鼠', '刺猬'];
const CREW_PRE = ['一刀', '奶妈', '法爷', '弓手', '小刺', '坦坦', '肉盾', '读条', '断读条', '打工人'], CREW_SUF = ['在线', '来了', '不慌', '求带', '666', '冲冲', '本人', '小号', '丶', '_'];
const CREW_LAT = ['Kiro', 'Neo', 'Pika', 'Oreo', 'Momo', 'Lin', 'Ash', 'Jojo', 'Rin', 'Bean', 'Tofu', 'Echo'];
function crewName(R, used) {
  const pk = a => a[Math.floor(R() * a.length)];
  for (let k = 0; k < 30; k++) {
    const r = R(); let n;
    if (r < .26) n = pk(CREW_N1) + pk(CREW_N2) + (R() < .3 ? pk(['丶', '灬', '']) : '');
    else if (r < .44) n = pk(CREW_ADJ) + pk(CREW_NOUN);
    else if (r < .56) n = '小' + pk(CREW_N1.concat(['七', '满', '鹿', '胖', '米'])) + (R() < .35 ? pk(['呀', '子', '酱', '丶']) : '');
    else if (r < .68) n = '老' + pk(['王', '李', '张', '陈', '刘', '周', '赵', '吴']) + pk(['', '头', '哥', '叔', '88', '233']);
    else if (r < .84) n = pk(CREW_PRE) + pk(CREW_SUF);
    else n = pk(CREW_LAT) + pk(['丶', '_', '7', '99', '', '酱']);
    if (Array.from(n).length <= 6 && !used.has(n)) { used.add(n); return n }
  }
  const n = '路人' + (used.size + 1); used.add(n); return n;
}
/* 一个人（名字 + 职业）就是一个固定的人：水平、种族、装等都按名字算，下次再碰上还是他 */
function crewPerson(name, cls) {
  const R = mkRng(skHash('crew|' + name + '|' + cls)); let r = R(), t = 'ok'; for (const [k, w] of SK_MIX) { r -= w; if (r < 0) { t = k; break } }
  const T = SK_TIER[t], races = FAC[CH ? CH.fac : 'seal'].races;
  return { n: name, c: cls, r: races[Math.floor(R() * races.length)], x: +(T.lo + (T.hi - T.lo) * R()).toFixed(2), o: Math.floor(R() * 9) - 4, src: 'gen' };
}
const crewList = () => CH.crew || (CH.crew = []);
function crewMem(n) {
  const M = CH.crewMem || (CH.crewMem = {});
  if (!Object.prototype.hasOwnProperty.call(M, n)) {
    Object.defineProperty(M, n, { value: { k: 0, n: 0, b: 0, g: 0 }, writable: true, configurable: true, enumerable: true });
  }
  return M[n];
}
/* 口碑（大家看得到的名声）：水平加一点看不准的偏差，被你踢过、跟你打得差的往下掉 */
function crewRep(m) {
  if (m.rep && m.id !== undefined) return m.rep;      // 癸的模拟玩家：用他那边算好的口碑
  const M = (CH.crewMem || {})[m.n] || {}, R = mkRng(skHash('rep|' + m.n)), v = m.x + (R() - .5) * .16 - .09 * Math.min(4, M.k || 0) - .045 * Math.min(4, M.b || 0) + .02 * Math.min(3, M.g || 0);
  return v >= .86 ? '很稳' : v >= .6 ? '靠谱' : v >= .4 ? '偶尔失误' : '经常犯错';
}
/* 招人的接口（给癸对接）：role 是 tank / heal / dps；lv 要几级；n 要几个；o.cls 只要这个职业；o.ex 不要这些名字。
   返回 [{ m: 固定队里存的那张表 {n 名字, c 职业, r 种族, x 水平 0–1, o 装等偏差, id 癸的序号, eq 一身装备, rep 口碑, src 'guild'|'world'|'gen'}, lv, il, rep, tag }] */
function recruitPool(role, lv, n, o) {
  o = o || {}; const out = [], ex = new Set(o.ex || []), used = new Set(ex);
  if (typeof socialRecruit === 'function') {      // 癸的模拟玩家：公会成员优先，其次世界频道里答应了的
    try { for (const r of socialRecruit(o.cls || role, lv, n) || []) { if (ex.has(r.name) || used.has(r.name)) continue; used.add(r.name); out.push({ m: { n: r.name, c: r.cls, r: r.race, x: r.skill, o: 0, id: r.id, rep: r.rep, src: r.mine ? 'guild' : 'world', guild: r.guild || '' }, lv: r.lv, il: r.il }) } } catch (e) { }
  }
  const R = o.rnd || Math.random;
  for(const p of SAVE.soc?.P||[])used.add(p.n);
  for (let k = 0; out.length < n && k < 60; k++) { const list = o.all && role === 'dps' ? [...CREW_CLS.dps, 'warlock'] : CREW_CLS[role], cls = o.cls || list[Math.floor(R() * list.length)], m = crewPerson(crewName(R, used), cls); out.push({m,lv}) }
  for (const c of out) { c.il=khGuildOutfit(c.m,lv).il; const M = (CH.crewMem || {})[c.m.n]; c.rep = crewRep(c.m); c.tag = M && M.k ? ['被你踢过' + (M.k > 1 ? ' ×' + M.k : ''), 'k'] : c.m.src === 'guild' ? ['公会' + (c.m.guild ? ' · ' + c.m.guild : ''), 'g'] : c.m.src === 'world' ? ['世界频道', ''] : M && M.n ? ['一起打过 ' + M.n + ' 次', ''] : ['路人', ''] }
  return out;
}
/* 固定队和替补读取本人装备。旧存档的装等偏差不再额外改变强度。 */
function crewSheet(m,lv){
  const {eq,il}=khGuildOutfit(m,lv);
  const s=botSheet(m.c,lv,CH.fac,m.n);
  if(m.r)s.race=m.r;
  s.skill=m.x;s.il=il;s.gear={look:0,eq};
  if(m.id!==undefined){s.soc=m.id;s.rep=m.rep}
  return s;
}
/* 癸以后可以给一个 socialAvail(序号)：固定队里的模拟玩家这会儿不在线就不来，换别人顶上 */
const crewAvail = m => m.id === undefined || typeof socialAvail !== 'function' || socialAvail(m.id);
/* 十人团本的首领经验跟着角色的固定队口碑走。重置周进度不清经验。
   招募候选只读，只有确实上场的成员才会写入。 */
const crewMasterLabel = value => khCrewLevel(value) + '/' + KH_MASTERY_CAP;
const crewBossName = id => id === 'tq_chen' ? '沉渊三祝' : MOB[id]?.n.split(' · ').pop() || '';
// 灭团后优先看正在复练的首领，击杀后看下一场，避免拿其他首领的最高记录代替。
const crewBossFocus = g => g.khCrew?.target || (g.khCrew?.streak && g.khCrew.focus) ||
  raidCrewId(g.bossU?.find(b=>b.alive)?.mob) || g.khCrew?.focus;
function crewRaidXP(u, bossId) {
  if (!u || typeof CH === 'undefined' || !CH || !CH.crewMem) return 0;
  const m = CH.crewMem[u.name || u.n], xp = m && m.master;
  if (!xp) return 0;
  if (bossId) return khCrewLevel(xp[raidCrewId(bossId)]);
  let total = 0; for (const id in xp) total += khCrewLevel(xp[id]);
  return total;
}
function crewRaidProfile(u, bossId) {
  const c = u.cls || u.c, r = u.role || CREW_ROLE[c];
  const style = raidCrewStyle(u.name || u.n, c, r), xp = crewRaidXP(u, bossId);
  if (bossId) return '熟练 ' + crewMasterLabel(xp) + ' · ' + style[0];
  return style[0] + (xp ? ' · 经验 ' + xp : '');
}
function crewRaidAttach(G, u) {
  if (!G || !G.raid || !u || u.kind !== 'bot') return;
  const m = crewMem(u.name);
  u.khCrewXP = m.master || (m.master = {});
  u.khCrewStyle = raidCrewStyle(u.name, u.cls, roleOf(u));
  if (u.skill === undefined) u.skill = .62;
  u.khBreak = false;
}
function crewRaidBind(G) {
  if (!G || !G.raid || !CH) return;
  SAYS.clear(); SAY_T.clear(); SAY_G = -99;
  for (const u of G.party) crewRaidAttach(G, u);
  G.khCrew = { target: '', start: 0, focus: '', streak: 0, tip: '', gain: 0, progress: '', nextAsk: 3, ask: 0, checked: -1 };
}
/* 先针对上次漏掉的分工出主意。分工做对了，就聊聊这个首领的其他打法。 */
// 只留现在还会出的招。换了打法的首领，主意由 khPlan 写进 CREW_RAID_TIPS。
const CREW_FIX = {
  interrupt: '轮到咱们断法时，留住打断，别把它交在上一轮。',
  spread: '凶顽先走出脚下的锁印，再散开，别叠圈。',
  twin: '双首齐啄让两坦站在一起，其他人散开。',
  purify: '疫潮点的人站到位了再净化，先解分给你的那个。',
  taunt: '换坦前先留好嘲讽，站近一点，接住后再调朝向。',
  gaze: '四目快读完时往外走，背对着它别回头。',
  scream: '自号快结束时停读条，留个瞬发接上。',
  core: '坦克绕到熔核后面，让炎吐正好扫过去。',
  kindle: '焚心要抬到八成血，点名的别跑出治疗范围。',
  ball: '铁甲一亮就找最近的弩车，站满两秒半再走。'
};
/* 二十三个新机制首领注册方案时各写一份（boss/common.js 的 khPlan），这里不再留旧招。 */
const CREW_RAID_TIPS = {};
function crewRaidLearn(G, r, bots, id, points) {
  for (const u of bots) {
    if (!u.khCrewXP) crewRaidAttach(G, u);
    const old = khCrewLevel(u.khCrewXP[id]);
    u.khCrewXP[id] = Math.min(KH_MASTERY_CAP, old + points);
    if (u.khCrewXP[id] > old) r.gain++;
  }
}
function crewRaidProgress(r, bots, id) {
  const levels = bots.map(u => u.khCrewXP[id]);
  const low = Math.min(...levels), high = Math.max(...levels);
  r.progress = (r.gain ? r.gain + ' 人熟练度 +1' : '队友熟练度已满') +
    ' · ' + crewBossName(id) + ' ' + (low === high ? '' : low + '–') + crewMasterLabel(high);
}
function crewRaidFinish(G, win, mob) {
  const r = G.khCrew;
  if (!r || !CH || r.checked === G.tick) return;
  const id = raidCrewId(mob || r.target || (G.boss && G.boss.mob));
  r.checked = G.tick;
  r.tip = ''; r.ask = 0; r.gain = 0; r.progress = '';
  // 暂停操作触发撤退时，没有团灭，也不给经验或触发离队。自己撤退、打满 60 秒的，熟练和复盘照给，别的照旧不算。
  if (G.khRetreat) {
    if (G.khRetreat === 'manual' && r.target === id && G.t - r.start >= 60 - 1e-7) {
      const bots = G.party.filter(u => u.kind === 'bot');
      khReviewFinish(G,bots,id,false); crewRaidLearn(G,r,bots,id,1);
      crewRaidProgress(r,bots,id);
      if (typeof SAVET === 'number') SAVET = Math.min(SAVET,.25);
    }
    r.target = ''; return;
  }
  const tips = CREW_RAID_TIPS[id];
  if (!tips) return;
  if (r.focus !== id) { r.focus = id; r.streak = 0; r.nextAsk = 3 }
  const bots = G.party.filter(u => u.kind === 'bot');
  if (!bots.length) return;
  // 同一首领击杀给两点，有效尝试给一点；刚进场即退出不计。
  const points = win ? 2 : r.target === id && G.t - r.start >= 12 - 1e-7 ? 1 : 0;
  if(points && typeof khLifeFight==='function')khLifeFight(G,bots,id,win);
  const lesson = points ? khReviewFinish(G,bots,id,win) : '';
  for (const u of bots) {
    u.khBreak = false;
    if (u.ai) { u.ai.sk = null; u.ai.walkIn = null }
    if (!points) continue;
    khRecallFight(G,u,id,win);
  }
  if (points) crewRaidLearn(G,r,bots,id,points);
  r.target = ''; G.khCrewUntil = 0; G.khCrewMisses = 0;
  if (win) {
    r.streak = 0; r.nextAsk = 3;
    if (r.gain && typeof feed === 'function') feed(r.gain + ' 名队友更熟悉这场战斗了', '#a8d4b4');
  } else {
    if (points) crewRaidProgress(r,bots,id);
    else r.progress = '战斗未满 12 秒，本次不加熟练度';
    r.streak++;
    const R = mkRng(skHash([G.seed, id, r.streak, 'crew'].join('|')));
    const advisor = bots[Math.floor(R() * bots.length)];
    const top = G.khWorst?.id && raidCrewId(G.khWorst.id) === id ? G.khWorst : null;
    const plan = (top ? top.n + '一下倒了 ' + top.count + ' 人。' : '') + (lesson || CREW_FIX[r.issue] || tips[(r.streak - 1) % tips.length]);
    r.tip = advisor.name + '「' + plan + '」';
    if (r.streak >= r.nextAsk && R() < .3) {
      let tired = bots.filter(u => u !== advisor && crewVerdict(u, G).k === 'bad');
      if (!tired.length) tired = bots.filter(u => u !== advisor);
      if (tired.length) {
        const pick = tired[Math.floor(R() * tired.length)];
        pick.khBreak = true; r.ask = pick.id; r.nextAsk = r.streak + 3;
      }
    }
  }
  if (r.gain || points) {
    if (typeof SAVET === 'number') SAVET = Math.min(SAVET, .25);
    else if (typeof saveGame === 'function') saveGame();
  }
}
function crewWipeNote(G) {
  const r = G && G.khCrew;
  if (!r || G.khRetreat) return '';
  if (G.state === 'wipe' && r.target) crewRaidFinish(G, false);
  if (!r.tip) return '';
  const tired = r.ask && G.byId[r.ask];
  return '<div class="zcraid">' + esc(r.tip) +
    (r.progress ? '<small>' + esc(r.progress) + '</small>' : '') +
    (tired && tired.khBreak ? '<div>' + esc(tired.name) + '「我想歇一场。」复活后点我的队伍头像，可以换人或留队。</div>' : '') + '</div>';
}
function crewRaidCard(G, u) {
  if (!G.raid) return '';
  const x = u.khCrewXP || {}, top = crewBossFocus(G);
  const boss = crewBossName(top), xp = khCrewLevel(x[top]);
  const note = khCrewFocusText(G,u) || (khReviewKnows(G,u) ? '这次调整 · ' + KH_REVIEW[G.khDuty.plan.key][1] : '');
  return '<div class="zrow" style="color:#dec68e">' + esc(crewRaidProfile(u)) + '</div>' +
    (boss ? '<div class="zrow"><span>' + esc(boss) + ' · 熟练 ' + crewMasterLabel(xp) + '</span><span>' +
      (xp ? '机制失误倾向降低 ' + khCrewReduction(xp) + '%' : '击杀 +2，满 12 秒团灭 +1') + '</span></div>' : '') +
    (note ? '<div class="zrow" style="color:#a8d4b4">' + esc(note) + '</div>' : '') +
    (u.khBreak ? '<div class="zrow" style="color:#efb18a">我想歇一场，能找人替我吗？</div>' : '');
}
/* 进副本：电脑的位置按固定队来（癸的 socialParty 先放了公会成员的位置不动） */
function crewApply(G) {
  if (!CH || !G || G.kind !== 'dungeon' || !G.party) return; const crew = crewList(), L = G.dg.lv, used = new Set(), first = !crew.length, cnt = {}; let add = 0;
  for (const u of G.party) if (u.soc !== undefined) { used.add('#' + u.soc); used.add(u.name) }
  for (const u of G.party) {
    if (u.kind !== 'bot' || u.soc !== undefined) continue;
    const gone = q => { const p = q.id !== undefined && SAVE.soc?.P[q.id], t = socNow(); return !!p && (p.kick > 0 && p.kd === socDayN(t) || CH.ksSoc?.kick?.[q.id] === ksWeekN(t)) };      // 今天刚踢、这周请走的人不拉回来
    const role = roleOf(u), ok = q => !gone(q) && !used.has(q.n) && !(q.id !== undefined && used.has('#' + q.id)) && crewAvail(q);
    let m = crew.find(q => ok(q) && q.c === u.cls) || crew.find(q => ok(q) && CREW_ROLE[q.c] === role);
    if (!m) {      // 补一个：第一次用原来那几个名字（大家认得），以后从招人的池子里挑
      const i = cnt[u.cls] = (cnt[u.cls] || 0) + 1, old = i === 1 ? BOT_NAME[u.cls] || RAID_NAME[u.cls][0] : RAID_NAME[u.cls] && RAID_NAME[u.cls][1];
      if (first && old && !used.has(old)) { m = crewPerson(old, u.cls); m.src = 'old'; { let r = Math.random(), t = 'ok'; for (const [k, w] of SK_MIX) { r -= w; if (r < 0) { t = k; break } } const T = SK_TIER[t]; m.x = +(T.lo + (T.hi - T.lo) * Math.random()).toFixed(2); m.o = Math.floor(Math.random() * 5) - 2 } if (RAID_RACE[CH.fac] && RAID_RACE[CH.fac][u.cls]) m.r = RAID_RACE[CH.fac][u.cls][i > 1 ? 1 : 0] }
      else m = recruitPool(role, L, 1, { cls: u.cls, ex: [...used] })[0].m;
      crew.push(m); add++;
    }
    used.add(m.n); if (m.id !== undefined) used.add('#' + m.id);
    crewSet(G, u, crewSheet(m, L)); khGuildBind(u);
  }
  if (G.raid) crewRaidBind(G);
  if (add && typeof saveGame === 'function') saveGame();
}
/* 这一趟的失误分和评价 */
function crewScore(u, G) { const m = u.mis || {}; return ((m.hit || 0) + 1.5 * (m.intr || 0) + 2.5 * (m.die || 0) + .5 * (m.gap || 0) + (m.pull || 0)) / Math.max(1, (G.t - (u.joinT || 0)) / 300) }
function crewVerdict(u, G) { const s = crewScore(u, G); return CREW_V.find(v => s <= v.max) }
/* 打完一趟：记住每个人这趟打得怎么样（下次招人时口碑跟着变） */
function crewAfterRun(G) {
  if (!CH || !G || !G.party) return;
  if(!G.raid && typeof khLifeFight==='function')khLifeFight(G,G.party.filter(u=>u.kind==='bot'),'',true);
  for (const u of G.party) { if (u.kind !== 'bot') continue; const M = crewMem(u.name), v = crewVerdict(u, G); M.n++; khRecallRun(G,u); if (v.k === 'bad') M.b++; else if (v.k === 'good') M.g++ }
  const M = CH.crewMem, ks = Object.keys(M);
  if (ks.length > 160) {
    // 先清理没有团本、秘境经验的路人，当前队友和固定团始终保留。
    const keep = new Set((CH.crew || []).map(m => m.n).concat(G.party.map(u => u.name)));
    if (CH.meetStone) for (const plan of Object.values(CH.meetStone)) if (Array.isArray(plan)) {
      for (const m of plan) if (m && m.n) keep.add(m.n);
    }
    const stale = ks.filter(k => !keep.has(k)).sort((a, b) => !!(M[a].master || M[a].ksm) - !!(M[b].master || M[b].ksm));
    for (const k of stale.slice(0, ks.length - 160)) delete M[k];
  }
}
/* 踢人：固定队里拿掉，记一笔；是癸的模拟玩家就告诉他那边（口碑往下掉、频道里有反应） */
function crewKick(G, u, voluntary) {
  if (!G.meetTeam) {
    const crew = crewList(), i = crew.findIndex(q => q.n === u.name); if (i >= 0) crew.splice(i, 1);
  }
  if (!voluntary) {
    crewMem(u.name).k++; if (u.soc !== undefined && typeof socialKicked === 'function') { try { socialKicked(u.soc) } catch (e) { } }
  } else if (u.soc !== undefined && typeof SOC !== 'undefined' && SOC.run) SOC.run.ids = SOC.run.ids.filter(i => i !== u.soc);
  if (typeof meetKick === 'function') meetKick(G, u);
}
/* 招来的人：进固定队，顶替场上那个位置，从入口跑进来 */
function crewJoin(G, u, c) {
  const m = c.m;
  if (!G.meetTeam) {
    const crew = crewList(); for (let i = crew.length - 1; i >= 0; i--) if (crew[i].n === m.n) crew.splice(i, 1);
    crew.push(m); if (crew.length > 12) crew.splice(0, crew.length - 12);
    if (G.raid && m.id !== undefined && typeof SOC !== 'undefined') {
      const run = SOC.run || (SOC.run = { dg: G.dgId, ids: [], loot: {} });
      if (!run.ids.includes(m.id)) run.ids.push(m.id);
    }
  }
  crewSet(G, u, crewSheet(m, G.dg.lv)); khGuildBind(u); u.joinT = G.t; crewEnter(G, u); crewSay(u, 'join', 1);
  if (G.raid) crewRaidAttach(G, u);
  if (typeof meetJoin === 'function') meetJoin(G, u, c.m);
  khRelEnter(G);
  khGearRepair.mendParty(G,v=>v===u);
  if (typeof saveGame === 'function') saveGame();
}
/* ================= 界面 ================= */
if(typeof document!=='undefined')document.head.insertAdjacentHTML('beforeend',`<style>
#s-pop .pop:has(.zcSheet,.zrs){width:100%;max-width:738px;padding:12px 16px}
#s-pop #pbody:has(.zcSheet,.zrs){container-type:inline-size}
#s-pop .pop:has(.zcSheet,.zrs) #pbtns{flex:none;margin-top:10px;gap:9px}
#ui #s-pop .pop:has(.zcSheet,.zrs) #pbtns button{display:flex;align-items:center;justify-content:center;gap:5px}
.pop:has(.zcSheet,.zrs) #pbtns svg,.zci button svg{width:21px;height:21px;flex:none}
.zcSheet.plBeside{--pic:186px;gap:14px}
.zcSheet>.ktPic{height:252px;background-position:center 52%}
.zcSheet>.ktPic .plOn{zoom:1;padding:0 0 25px;background:linear-gradient(transparent 38%,#170c043d 74%,#170c04b0)}
.zcSheet>.ktPic .plOn canvas{width:100%!important;height:100%!important;object-position:center bottom}
.zcSheet>.ktPic figcaption{font-size:15px;letter-spacing:2px}
.zc1{display:flex;flex-direction:column;gap:9px;min-height:252px;justify-content:center}
.zci{display:flex;align-items:center;gap:8px}
.zci>b{flex:1;min-width:0;overflow-wrap:anywhere;font:700 20px/1.2 var(--serif);letter-spacing:1px;color:#ffdf9c}
#ui .zci button.ktPlank{display:flex;align-items:center;gap:4px;flex:none;padding:6px 10px}
.zrow,.zcBrief,.zcToday{display:flex;align-items:center;gap:5px 9px;flex-wrap:wrap;font:14px/1.4 var(--serif);color:#e4d5bd}
.zcBrief>span{display:inline-flex;align-items:center;gap:4px}
.zcBrief .role{font:600 13px var(--serif)}
.zcToday{padding:7px 0;border-top:1px solid #765739;color:#d3bd90}
.zcToday .zv{font-size:16px}.zcToday span:last-child{margin-left:auto}
.zcStats{padding:11px 0;display:flex;align-items:center;justify-content:space-evenly}
.zst{display:flex;align-items:center;gap:6px;color:#e3d4b9;font:14px var(--serif);justify-content:center;flex:1}
.zst+.zst{border-left:1px solid #715335}.zst b{font:600 18px var(--num);color:#ffdf9c}
.zst.hot b,.ztag.k{color:#ffa188}.zv{font:600 14px var(--serif);letter-spacing:1px}
.zcraid{display:grid;gap:4px}.zcraid .zrow{font-size:13px;color:#d3bf9d}
.zcGear{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 12px;padding:0 10px}
.zcItem{display:flex;gap:7px;align-items:center;min-width:0;min-height:37px;padding:2px 0;line-height:1.3}
.zcItem:not(:nth-last-child(-n+2)),.zcLog .zcItem:not(:last-child){border-bottom:1px solid #62472d99}
.zcItem>small,.zcItem>em{font:13px var(--serif);color:#d5bf95}
.zcItem>em{font-family:var(--num);margin-left:auto}
.zcItem>span{overflow-wrap:anywhere}.zcItem>.zcSlot{width:2.4em;flex:none}
.zcGem{display:inline-grid;place-items:center;flex:none;border:1px solid var(--tone);border-radius:3px;background:#140f0b;box-shadow:0 0 0 1px #090603}
.zcLog{display:block}.zcLog .zcItem{min-height:47px;gap:10px}
.zcSource{flex:1;min-width:0}.zcSource small{display:block;font:12px/1.45 var(--serif);color:#cfbb95}
.zcLog .dim,.zcItem .dim{color:#b7a789}
.zcSource small.zcLow{color:#ffc27a}.zcSource small.zcOff{color:#ff9478}
#ui .zcAll{margin-left:auto;min-height:32px;padding:4px 10px;border:1px solid #8a673c;border-radius:4px;background:#2a1b10;color:#ffdf9c;font:14px var(--serif)}
.zcEmpty{display:grid;place-items:center;min-height:242px;color:#dcc49b;font:16px var(--serif)}
.zrs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px;padding:3px}
.zr{display:flex;flex-direction:column;align-items:stretch;gap:5px;min-width:0;padding:0 0 8px;line-height:1.35;touch-action:manipulation}
.zr:active{transform:translateY(1px);filter:brightness(1.18)}
.zr:is(:hover,:focus-visible){border-color:#e9bc6c;box-shadow:0 0 0 1px #e9bc6c}
.zr .zcScene{position:relative;height:126px;background-size:cover;background-position:center;overflow:hidden;border-radius:3px 3px 0 0;border-bottom:1px solid #926f42}
.zr .zcScene>canvas{position:absolute;bottom:5px;left:50%;transform:translateX(-50%);max-width:98%;max-height:95%;object-fit:contain;filter:drop-shadow(0 2px 2px #000b)}
.zr .zcScene>b{position:absolute;inset:auto 0 0;padding:16px 3px 4px;font:600 16px/1.3 var(--serif);letter-spacing:1px;color:#ffdf9c;text-shadow:0 1px 3px #000;background:linear-gradient(transparent,#100b06ed 66%);overflow-wrap:anywhere}
.zr .role{position:absolute;top:5px;left:5px;font:600 12px var(--serif);padding:2px 5px}
.zr .zcLevel{display:flex;align-items:center;justify-content:center;gap:4px;font:13px var(--num);color:#d9c399}
.zr .zcClass{font:14px var(--serif);color:#f3e1bd}
.zr .ztag,.zr>small{font:12px/1.3 var(--serif);overflow-wrap:anywhere;padding:0 4px}
.zr .ztag{margin-top:auto;padding-top:4px;border-top:1px solid #795a354f;color:#cbb792}
.zr .ztag.g{color:#95dbaa}.zr .ztag.k{color:#ffab91}.zr>small{color:#d7c6a6}
@container (max-width:650px){
 .zcSheet.plBeside{--pic:158px;gap:10px}
 .zcGear{gap:0 8px;padding:0 7px}.zcItem{font-size:12px;gap:4px}.zcItem>.zcSlot{width:2.1em;font-size:12px}
 .zrs{gap:6px}.zr .zcScene{height:116px}.zr .zcClass{font-size:13px}.zr .zcScene>b{font-size:15px}
 .zcBrief,.zcToday,.zst{font-size:13px}.zst{gap:4px}
}
@container (max-width:550px){
 .zcSheet.plBeside{--pic:130px}.zcGear:not(.zcLog){grid-template-columns:1fr}
 .zcGear .zcItem:not(:last-child){border-bottom:1px solid #62472d99}
 .zci{flex-wrap:wrap}.zci>b{font-size:17px}.zst{font-size:12px;gap:2px}
 .zrs{grid-template-columns:repeat(2,minmax(0,1fr))}
}
</style>`);
/* 不在打的时候点左边队友的格子：出这个人的小卡。打着的时候照旧是指定治疗目标 */
function crewTap(p) {
  if (G.state !== 'play' || skFight(G)) return false;
  for (let i = 0; i < G.party.length; i++) { const f = HUD.frames[i], u = G.party[i]; if (!f || p.x < f.x - 4 || p.x > f.x + f.w + 4 || p.y < f.y - 2 || p.y > f.y + f.h + 2) continue; if (u.kind !== 'bot') return false; sfx('open'); openCrewCard(u); return true }
  return false;
}
function crewPause() { PAUSED = true; JOY.on = false; G.input.mx = G.input.my = 0; G.input.hold.fill(0) }
function crewResume() { uiShow(''); PAUSED = false; ACC = 0 }
const crewStat=(ic,n,hot,label)=>'<span class="zst'+(hot?' hot':'')+'">'+ic+label+'<b>'+n+'</b></span>';
function crewStats(u){
  const m=u.mis||{},worn=khGearRepair.crewWear(u).min;
  return crewStat(cvs('data-ui="zone" data-col="#ff7050"',22),m.hit||0,m.hit>=3,'吃招')+
    crewStat(cvs('data-ic="counter" data-col="#ffd766"',22),m.intr||0,m.intr>=1,'漏断')+
    crewStat(cvs('data-ui="skull" data-col="#d86a58"',22),m.die||0,m.die>=1,'倒下')+
    crewStat(cvs('data-ui="il"',22),worn,worn<50,'耐久')+
    (khMissOn(G,'gap')?crewStat(cvs('data-ui="time" data-col="#c8bfa8"',22),m.gap||0,m.gap>=3,'发呆'):'')
}
// 队员与装备页都按当前战斗单位作画，换人前的候选使用同一套入队配装。
function crewPicture(u,body,gear=false){
  const bg=gear?'wear':DUNGEON[G.dgId]?'dg-'+G.dgId:'hall';
  const pic=khPlateFig(bg,cvs('data-crew-portrait',188,224),gear?u.name:G.dg?.n||'同行');
  return khPlateBeside(pic,body,'zcSheet')
}
const khCrewWearNote=dur=>Number.isInteger(dur)?'<small class="'+(dur?dur<50?'zcLow':'':'zcOff')+'">耐久 '+dur+(dur?'':' · 绿字失效')+'</small>':'';
function crewFoot(){
  for(const b of $$('#pbtns button')){
    const icon=({'换一批':'browse','查看装备':'gear','当前装备':'gear','近期获装':'book','换人':'browse',
      '让他休息':'browse','返回队友资料':'char','邀请入会':'char','查看成员':'char'})[b.textContent];
    if(icon)b.insertAdjacentHTML('afterbegin',khMenuArt.icon(icon))
  }
}
// 只在点开队友时读装备。翻页与返回资料期间仍保持暂停。
function openCrewGear(u,history=false){
  const eq=heroEq(u),profile=history&&khBotProfile(CH,u.soc,u.name,u.cls,u.race,u.lv);
  const log=profile?profile.kit.log.concat((profile.p.train?.gear||[]).map(v=>({...v,by:'solo'})))
    .sort((a,b)=>b.t-a.t).slice(0,16):[];
  const icon=id=>'<i class="zcGem" style="--tone:'+QCOL[ITEM[id].q]+'">'+cvs('data-it="'+id+'"',29)+'</i>';
  const sources={gift:'队长赠予',auto:'公会出团',solo:'自行刷取',ks:'秘境',pity:'补缺'};
  const worn=history?null:khGearRepair.crewWear(u).rows;
  const rows=history?log.map(row=>{
    const source=sources[row.by]||'掷点获得',boss=MOB[row.boss]?.n?.split(' · ').pop();
    return '<div class="zcItem">'+icon(row.id)+'<span class="zcSource">'+itName(row.id)+
      '<small>'+(boss?esc(boss)+' · ':'')+source+'</small></span>'+
      (Object.values(eq).includes(row.id)?'<span class="ok">穿戴中</span>':'<span class="dim">已换下</span>')+'</div>'
  }):SLOTS.map(slot=>{
    const id=eq[slot];
    return '<div class="zcItem"><small class="zcSlot">'+SLOT_N[slot]+'</small>'+
      (ITEM[id]?icon(id)+'<span class="zcSource">'+itName(id)+khCrewWearNote(worn?.[slot])+'</span><em>'+ITEM[id].il+'</em>':'<span class="dim">空位</span>')+'</div>'
  });
  const title=u.name+' · '+(history?'近期获装':'当前装备');
  const grid='<div class="zcGear ktSilk'+(history?' zcLog':'')+'">'+(rows.join('')||
    '<div class="zcEmpty">还没有获得装备的记录。</div>')+'</div>';
  popup(title,crewPicture(u,grid,true),[
    {t:'返回队友资料',fn:()=>openCrewCard(u)},
    {t:history?'当前装备':'近期获装',big:1,fn:()=>openCrewGear(u,!history)}
  ]);
  paintLook($('#pbody [data-crew-portrait]'),heroLook(u),false);
  crewFoot()
}
function khCrewAid(ch,g,u,aid){
  if(!ch||CH!==ch||G!==g||!g.party.includes(u))return;
  const p=khRelFighter(g,u,false);
  if(!p)return;
  khAidPlate(p,u.lv,{...aid.team(ch,g,u),u,
    back:()=>{if(CH===ch&&G===g&&g.party.includes(u))openCrewCard(u)},
    confirm:id=>{
      if(CH!==ch||G!==g)return;
      if(!aid.serve(ch,g,u,id)){
        khCrewAid(ch,g,u,aid);toast('当前无法使用，库存和效果未变。');return
      }
      crewResume();
      toast(u.name+' · '+(id==='mend'?'已修好自己的装备':id==='robot'?'已放置修理机器人':'已提供'+khEco.get('craft').recipes[id].name))
    }
  })
}
function openCrewCard(u) {
  crewPause(); const v = crewVerdict(u, G), rep = crewRep({ n: u.name, x: typeof u.skill === 'number' ? u.skill : skillOf(u).k, id: u.soc, rep: u.rep }), r = roleOf(u), M = (CH.crewMem || {})[u.name];
  const mate=khRelFighter(G,u,false),rel=mate&&khRelPerson(CH,mate)&&khRelProfile(mate),ate=mate?khEco.get('craft').mealOf(mate):[];
  // 饭、大宴、药鼎他们开打前自己会拿。只有能帮上忙（放机器人、修自己的装备）的时候才有这个键
  const aid=khEco.get('aid'),showAid=aid&&G.kind==='dungeon'&&mate&&aid.team(CH,G,u).items.length>0;
  const spec=typeof botSpecN==='function'?' · '+esc(u.meetSpec||botSpecN(u.cls,u.name))+'系':'';
  const orange=u.kind==='bot'&&u.flags?.khOrange?
    '<span class="q4">'+esc(ITEM[khOrKeyId(u.flags.khOrange)]?.n||'橙装')+'</span>':'';
  const h=crewPicture(u,'<div class="zc1"><div class="zci"><b>'+esc(u.name)+'</b>'+
    (showAid?'<button class="btn ktPlank" data-crew-aid>'+khMenuArt.icon('stash')+'互助</button>':'')+
    '<button class="btn ktPlank" data-crew-gear>'+khMenuArt.icon('gear')+'查看装备</button></div>'+
    '<div class="zcBrief"><i class="role r-'+r+'">'+ROLE_N[r]+'</i><span>'+clsN(u.cls,u.fac)+spec+' · '+u.lv+' 级</span>'+
    '<span>'+cvs('data-ui="il"',17)+'装等 '+(u.il??khGuildIl(heroEq(u)))+'</span>'+orange+
    '<em class="zv" style="color:'+CREW_REP_COL[rep]+'">口碑 '+rep+'</em></div>'+
    '<div class="zcStats ktSilk">'+crewStats(u)+'</div>'+
    (G.raid?'<div class="zcraid">'+crewRaidCard(G,u)+'</div>':'')+
    '<div class="zcToday"><span>这一趟</span><em class="zv" style="color:'+v.col+'">'+v.n+'</em>'+
    (M?.n||rel?.rank>=3?'<span>'+(rel?.rank>=3?'<b class="zv" style="color:#ffcf8a">'+rel.stage+'</b> ':'')+(M?.n?'一起打完过 '+M.n+' 趟':'')+'</span>':'')+(ate.length?'<span>吃了'+ate.map(r=>r.name).join('、')+'</span>':'')+'<button class="zcAll" data-crew-wear>全队耐久 ›</button></div></div>');
  if (G.ks) popup('', h + '<div class="note">山海秘境里不能中途换人，打完再说。</div>', [...khInviteCrew(u), { t: '返回', big: 1, fn: crewResume }]);
  else if (G.raid) {
    const asks = !!u.khBreak;
    popup('', h, [...khInviteCrew(u), { t: asks ? '让他休息' : '换人', big: 1, fn: () => openRecruit(u, r) },
      { t: asks ? '再试一次' : '留队', fn: () => {
        if (asks) { u.khBreak = false; G.khCrew.ask = 0; SAYS.delete(u.id); toast(u.name + '「好，我再试一次。」') }
        crewResume();
      } }]);
  } else popup('', h, [...khInviteCrew(u), { t: '留着', big: 1, fn: crewResume }, { t: '换人', fn: () => openRecruit(u, r) }]);
  paintLook($('#pbody [data-crew-portrait]'),heroLook(u),false);
  crewFoot();
  $('#pbody [data-crew-gear]').onclick=()=>{sfx('click');openCrewGear(u)};
  $('#pbody [data-crew-wear]').onclick=()=>{sfx('click');khTeamWear(()=>openCrewCard(u))};
  if(showAid){
    const ch=CH,g=G;
    $('#pbody [data-crew-aid]').onclick=()=>{sfx('click');khCrewAid(ch,g,u,aid)}
  }
}
/* 招人：三四张牌，点一个他就来；「换一批」再抽 */
function openRecruit(u, role) {
  const ex = G.party.map(q => q.name).concat(u.name), list = recruitPool(role, G.dg.lv, 4, { ex, all: 1 });      // 自己挑的名单里才有术士，自动补位仍是老职业
  const h='<div class="zrs'+(G.raid?' zraid':'')+'">'+list.map((c,i)=>{
    const m=c.m,col=CREW_REP_COL[c.rep]||'#c8bfa8',bg=KhPlate.side(['hall','stone','gate','camp'][i%4]);
    const spec=typeof botSpecN==='function'?esc(botSpecN(m.c,m.n))+' · ':'';
    return '<button class="zr ktSilk" data-i="'+i+'" aria-label="招募'+esc(m.n)+'">'+
      '<span class="zcScene plPic pl-'+bg+'">'+cvs('data-crew-candidate',119,120)+
      '<i class="role r-'+role+'">'+ROLE_N[role]+'</i><b>'+esc(m.n)+'</b></span>'+
      '<span class="zcClass">'+spec+clsN(m.c,CH.fac)+'</span>'+
      '<span class="zcLevel">'+c.lv+' 级　'+cvs('data-ui="il"',16)+'装等 '+c.il+'</span>'+
      '<em class="zv" style="color:'+col+'">'+esc(c.rep)+'</em>'+
      (G.raid?'<small>'+esc(crewRaidProfile(m,crewBossFocus(G)))+'</small>':'')+
      '<i class="ztag '+c.tag[1]+'">'+esc(c.tag[0])+'</i></button>'
  }).join('')+'</div>';
  const actions=[{t:'换一批',big:1,fn:()=>openRecruit(u,role)},{t:'返回',fn:()=>openCrewCard(u)}];
  popup('招人 · '+ROLE_N[role],h,actions);
  crewFoot();
  for(const b of $$('#pbody .zr')){
    const c=list[+b.dataset.i],m=c.m,eq=khGuildOutfit(m,G.dg.lv).eq;
    paintLook(b.querySelector('[data-crew-candidate]'),KH_FUSION.companion(WEAR.look(m.c,m.r,CH.fac,eq),m.n),false);
    b.onclick=()=>{sfx('quest');
      if(!G.raid)crewKick(G,u);
      else{
        // 选定接替者之后才离队。查看招募名单、刷新、返回均不会损失成员。
        if(u.khBreak)G.khCrew.ask=0;
        crewKick(G,u,u.khBreak)
      }
      crewJoin(G,u,c);crewResume();toast(c.m.n+' 来了，正从入口跑过来')
    }
  }
}
/* —— 头顶冒的话：队友倒了、吃了大机制、漏了打断、抢开了怪、刚来报到。不刷屏：同一个人 12 秒一句，全队 2.5 秒一句，也不是每次都说 —— */
const SAYS = new Map(), SAY_T = new Map(); let SAY_G = -99;
const CREW_SAYP = { hit: .4, die: .85, intr: .6, pull: .7, join: 1 };
const CREW_SAY = {
  hit: [['我的我的', '手滑了', '躲晚了', '哎呀', '下次一定', '失误失误'], ['没看到', '卡了一下', '这圈也太大了', '屏幕太小了', '我以为能躲开', '啊这']],
  die: [['我的锅', '倒了倒了', '手滑了', '大意了'], ['奶呢……', '网卡了一下', '起不来了', '躺一会儿', '这下真没躲开', '谁推我']],
  intr: [['没断到', '断晚了', '我的', '技能没好'], ['刚才走神了', '我以为你断', '啥？要断吗', '手慢了']],
  pull: [['我先上了！', '手快了'], ['冲！', '哎？怎么打起来了', '我来拉！', '怪自己过来的']],
  join: [['来了来了', '打扰了', '在呢'], ['老板好', '我来了 带带', '集合集合', '刚下班']],
};
function crewSay(u, why, force) {
  const L = CREW_SAY[why]; if (!L || !u) return; const last = SAY_T.has(u.id) ? SAY_T.get(u.id) : -99;
  if (!force && (NOW - last < 12 || NOW - SAY_G < 2.5 || Math.random() > (CREW_SAYP[why] || .4))) return;
  const tier = u.skill !== undefined ? skillOf(u).tier : 'ok', pool = tier === 'steady' ? L[0] : tier === 'sloppy' ? L[1].concat(L[1], L[0]) : L[0].concat(L[1]);
  SAY_T.set(u.id, NOW); SAY_G = NOW; SAYS.set(u.id, { s: pool[Math.floor(Math.random() * pool.length)], t: 0, life: 2.6 });
}
/* drainEvents 开头：内核报的 oops（谁犯了什么错）变成头顶的一句话；一关打完，有人老犯错就提醒一下能踢 */
function crewEvents(G) {
  const r = G.raid && G.khCrew;
  if (r && r.awake && G.state === 'play') {
    r.awake = false;
    const u = r.ask && G.byId[r.ask];
    if (u && u.khBreak) {
      SAYS.set(u.id, { s: '我想歇一场', t: 0, life: 4.6 });
      feed(u.name + ' 想歇一场。点左边的队伍头像可以换人或留队。', '#ffce96');
    }
  }
  for (const e of G.ev) {
    if (r) {
      if (e.k === 'seal' && G.byId[e.u]) {
        r.target = raidCrewId(G.byId[e.u].mob); r.start = G.t;
        r.ask = 0; r.tip = ''; r.issue = ''; r.progress = ''; r.gain = 0;
        khReviewStart(G,r.target);
        for (const u of G.party) if (u.kind === 'bot') { u.khBreak = false; if (u.ai) u.ai.sk = null }
      } else if (e.k === 'khDuty' && e.bad && e.boss === r.target && CREW_FIX[e.task]) r.issue = e.task;
      else if (e.k === 'unseal') r.target = '';
      else if (e.k === 'clear' && e.boss) crewRaidFinish(G, true, e.boss);
      else if (e.k === 'wipe') { crewRaidFinish(G, false); r.awake = !G.khRetreat }
    }
    if (e.k === 'oops') { const u = G.byId[e.u]; if (u && u.alive || e.why === 'die') crewSay(u, e.why) }
    else if (e.k === 'clear' && G.kind === 'dungeon' && !e.last && !G.ks) {      // 秘境里不能中途换人，不提示踢人
      const bad = G.party.filter(u => u.kind === 'bot' && crewVerdict(u, G).k === 'bad');
      let tip = false; try { tip = !localStorage.getItem('kh_party05_tip_crew') } catch (er) { }
      if (bad.length && !G.zTip) { G.zTip = 1; feed(bad[0].name + ' 这趟老犯错——点左边他的格子能踢掉换人', '#ff9a80') }
      else if (tip) { try { localStorage.setItem('kh_party05_tip_crew', '1') } catch (er) { } feed('打完首领：点左边队友的格子，看他这趟表现、踢人换人', '#d8cfbd') }
    }
  }
}
function drawSays(c, G, al) {
  if (!SAYS.size) return; const Z = VIEW.z;
  for (const [id, b] of SAYS) {
    b.t += FDT; const u = G.byId[id]; if (!u || b.t >= b.life) { SAYS.delete(id); continue }
    const [X, Y] = W2S(lerp(u.px, u.x, al), lerp(u.py, u.y, al)), y = Y - (u.alive ? 96 : 46) * Z - Math.min(1, b.t / .15) * 4, a = Math.min(1, b.t / .12, (b.life - b.t) / .35);
    c.globalAlpha = a; c.font = '600 11px ' + FONT; const tw = c.measureText(b.s).width + 14, bx = X - tw / 2, by = y - 18;
    rr(c, bx, by, tw, 18, 6); c.fillStyle = 'rgba(240,228,196,.95)'; c.fill(); c.strokeStyle = '#17110d'; c.lineWidth = 1.3; c.stroke();
    c.beginPath(); c.moveTo(X - 4, by + 17.4); c.lineTo(X, by + 23); c.lineTo(X + 4, by + 17.4); c.closePath(); c.fillStyle = 'rgba(240,228,196,.95)'; c.fill(); c.beginPath(); c.moveTo(X - 4, by + 18); c.lineTo(X, by + 23); c.lineTo(X + 4, by + 18); c.stroke();
    txt(c, b.s, X, by + 13, '600 11px ' + FONT, '#2a2018', 'center'); c.globalAlpha = 1;
  }
}

