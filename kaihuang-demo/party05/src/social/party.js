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
  for (let k = 0; out.length < n && k < 60; k++) { const cls = o.cls || CREW_CLS[role][Math.floor(R() * CREW_CLS[role].length)], m = crewPerson(crewName(R, used), cls); out.push({m,lv}) }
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
const CREW_FIX = {
  interrupt: '轮到咱们断法时，留住打断，别把它交在上一轮。',
  spread: '凶顽先散开，余震落地前走出脚下的红圈。',
  lanes: '长条一出来就往侧面走，别顺着它的方向跑。',
  twin: '双首齐啄让两坦站在一起，其他人散开。',
  fog: '指南车会绕圈走，往亮圈前沿靠，别跟在车尾。',
  purify: '等疫潮点完人，先解分给你的那个，再抬血。',
  taunt: '换坦前先留好嘲讽，站近一点，接住后再调朝向。',
  mud: '把鼍往干地多带两步，泥潭还会再铺。',
  brood: '留个瞬发给小鼍，最靠近首领的先打。',
  ball: '铁甲一亮就找最近的弩车，站满两秒半再走。',
  sludge: '没被喷泥点到的也进线，全队一起分。',
  split: '先看分摊点给谁了，咱们四人一组。',
  shelter: '焚风去人少的羽圈，别挤第五个。',
  heart: '噬心的血盾得靠治疗填满，大加留给主坦。',
  gather: '坍缩先靠到点名人的圈里，读条可以等一等。',
  dance: '乱舞第一拍躲过去后，跟着下一块空地走。',
  gaze: '四目快读完时往外走，背对着它别回头。',
  scream: '自号快结束时停读条，留个瞬发接上。',
  inhale: '吞噬先往外跑，离开嘴边也别急着停。',
  gore: '抵角留给接招的坦克，咱们其他人往旁边靠。',
  sea: '先撤回中间，别在快塌下去的地方读条。',
  tether: '金线两人都往中间靠，青线往两边分开。',
  neck: '断颈别只踩一下，站够一秒半才能封住。',
  core: '坦克绕到熔核后面，让炎吐正好扫过去。',
  kindle: '焚心要抬到八成血，点名的别跑出治疗范围。',
  ram: '接触柱的站柱前金圈，其他人把路线让开。'
};
const CREW_RAID_TIPS = {
  t_fei: ['疫潮先散开，驱散后马上走出脚下的云。', '别跟坦克站一面，疫角会扫到。'],
  t_taowu: ['碎骨叠三层就换坦，别等下一口。', '凶顽先散开，震狱前把团血抬满。'],
  t_tuo: ['把它拉出泥潭，有泥它会回血。', '喷泥时全队站进泥线，小鼍先打掉。'],
  t_qiongqi: ['噬义两个圈各分四个人，别往同一边挤。', '它飞起来就转火小怪，落地前让开。'],
  t_lei: ['一根御火羽只能护四人，满了换旁边的。', '双首齐啄要两坦一起接，振翅前往里走。'],
  t_hundun: ['噬心挂上就给主坦大加，把吸收量补完。', '坍缩往圈里靠，乱舞时每拍看地面。'],
  t_yong: ['四目要背对它，自号快结束时别读条。', '泉水分着喝，口渴叠高的人先去。'],
  t_taotie: ['主坦被吞副坦接住，别让它回头咬后排。', '吞噬往外跑，喷泥再回来站进线里。'],
  tq_xiqu: ['抵角让副坦站最远，其他人让开冲锋路线。', '撼林看地上的树影，往侧面走。'],
  tq_kunpeng: ['金线靠近，青线拉开，别跟着对方折返。', '坠海先退回中央，站稳再读条。'],
  tq_xiangliu: ['断颈十秒就会再生，站满一秒半再走。', '头越多齐啸越疼，先集火蛇头。'],
  tq_chen: ['三祝分开拉，先打潮祝，再打腥祝。', '沉锁连上的两人靠拢，别把首领拉到一起。'],
  tq_zhurong: ['让炎吐对准熔核，其余人躲开正面。', '焚心点名优先抬血，别拖到炸团。'],
  tq_ge: ['铁甲一开就去弩车，站满两秒半。', '单挑时其他人出圈，两只亲卫让坦克接。'],
  tq_chiyou: ['起雾就跟紧指南车，别在雾里追着打。', '长矛别站坦克身后，遇到大斧绕背。'],
  tq_gonggong: ['触柱让点到的坦克挡在柱前。水锁金线靠，青线分。', '场地倾斜往高处走，三成血留位移躲倾覆。']
};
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
  if (typeof saveGame === 'function') saveGame();
}
/* ================= 界面 ================= */
if (typeof document !== 'undefined') document.head.insertAdjacentHTML('beforeend', '<style>' +
  '.zcraid{font:13px/1.5 var(--serif);text-align:left;color:#dec68e;padding:5px 0 3px;border-top:1px solid #5a4f3c;margin-top:6px}.zcraid small{display:block;color:#a8d4b4;margin-top:3px}.zcraid div{color:#f0b492}.zrs.zraid .zr{width:clamp(116px,20vw,150px);padding:4px 3px}.zrs.zraid .zr>canvas{width:clamp(44px,13vh,68px);height:auto}.zrs.zraid .zr>small{font-size:11px;color:#d4b98a}.zrs.zraid .zr>span{font-size:10.5px}.zrs.zraid .zr>b{max-width:100%}' +
  '.zc1{display:flex;gap:14px;align-items:center;padding:0 4px 2px}.zc1>canvas{flex:0 0 auto;border:1px solid #5a4f3c;border-radius:4px;background:radial-gradient(ellipse at 50% 62%,#3a2f26,#141210)}' +
  '.zci{display:flex;flex-direction:column;gap:6px;min-width:280px}.zci>b{font:700 20px var(--serif);letter-spacing:2px;color:#f0e4c4}.zrow{display:flex;gap:6px;align-items:center;flex-wrap:wrap;font-size:12px;color:#a89f8c}' +
  '.zci>b{display:flex;align-items:center;justify-content:space-between;gap:10px}.zci>b button{min-height:34px}.pop:has(.zcGear){width:min(100%,574px)}.zcGear{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:14px}.zcItem{display:flex;align-items:center;gap:6px;min-height:34px;border-bottom:1px solid #42382f;font-size:12px}.zcItem small{font-size:12px;color:#c1b599}.zcItem>canvas{flex:none}.zcItem>em{margin-left:auto;font:13px var(--num);color:#cdb78f}.zcLog{display:block}.zcLog .zcItem{min-height:39px}.zcLog small{margin-left:auto}' +
  '.zst{display:inline-flex;align-items:center;gap:3px;padding:2px 9px 2px 4px;border:1px solid #3a342c;border-radius:3px;background:rgba(10,9,8,.5);font:700 16px var(--num);color:#f0e4c4}.zst.hot{color:#ffa088;border-color:#6a3a30}' +
  '.zv{font:700 13px var(--serif);font-style:normal;letter-spacing:2px;padding:2px 10px 3px;border-radius:3px;border:1px solid;background:rgba(10,9,8,.55)}' +
  '.zrs{display:flex;gap:8px;justify-content:center;padding:2px 0 4px}.zr{width:152px;display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 5px 7px;background:rgba(18,16,14,.86);border:1px solid #c8a86a;border-radius:4px;color:#f0e4c4;box-shadow:0 0 14px rgba(200,168,106,.16)}' +
  '.zr:active{filter:brightness(1.25)}.zr>canvas{border-radius:3px;background:radial-gradient(ellipse at 50% 62%,#3a2f26,#141210)}.zr>b{font:700 14.5px var(--serif);letter-spacing:1px;margin-top:2px;max-width:140px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
  '.zr>span{font-size:11px;color:#a89f8c;display:flex;align-items:center;gap:4px}.zr .role{font-style:normal;font-size:10px;padding:2px 5px}.ztag{font-style:normal;font-size:10.5px;padding:1px 7px;border-radius:8px;background:#2a2520;color:#c8bfa8;margin-top:1px}.ztag.k{background:#4a2018;color:#ffb0a0}.ztag.g{background:#1e3424;color:#a8e0b0}' +
  '</style>');
const crewLook = u => 'data-look="' + u.cls + '|' + u.race + '|' + u.fac + '|b' + u.lv + ':' + esc(u.name) + '"';
/* 不在打的时候点左边队友的格子：出这个人的小卡。打着的时候照旧是指定治疗目标 */
function crewTap(p) {
  if (G.state !== 'play' || skFight(G)) return false;
  for (let i = 0; i < G.party.length; i++) { const f = HUD.frames[i], u = G.party[i]; if (!f || p.x < f.x - 4 || p.x > f.x + f.w + 4 || p.y < f.y - 2 || p.y > f.y + f.h + 2) continue; if (u.kind !== 'bot') return false; sfx('open'); openCrewCard(u); return true }
  return false;
}
function crewPause() { PAUSED = true; JOY.on = false; G.input.mx = G.input.my = 0; G.input.hold.fill(0) }
function crewResume() { uiShow(''); PAUSED = false; ACC = 0 }
const crewStat = (ic, n, hot) => '<span class="zst' + (hot ? ' hot' : '') + '">' + ic + n + '</span>';
function crewStats(u) { const m = u.mis || {}; return crewStat(cvs('data-ui="zone" data-col="#ff7050"', 22), m.hit || 0, m.hit >= 3) + crewStat(cvs('data-ic="counter" data-col="#ffd766"', 22), m.intr || 0, m.intr >= 1) + crewStat(cvs('data-ui="skull" data-col="#d86a58"', 22), m.die || 0, m.die >= 1) + crewStat(cvs('data-ui="time" data-col="#c8bfa8"', 22), m.gap || 0, m.gap >= 3) }
// 只在点开队友时读装备。翻页与返回资料期间仍保持暂停。
function openCrewGear(u, history=false) {
  const eq=heroEq(u), profile=history&&khBotProfile(CH,u.soc,u.name,u.cls,u.race,u.lv);
  const log=profile?profile.kit.log.concat((profile.p.train?.gear||[]).map(v=>({...v,by:'solo'})))
    .sort((a,b)=>b.t-a.t).slice(0,16):[];
  const gear=id=>cvs('data-it="'+id+'"',28)+itName(id);
  const rows=history?log.map(row=>{
    const source=row.by==='gift'?'队长赠予':row.by==='auto'?'公会出团':row.by==='solo'?'自行刷取':'掷点获得';
    const boss=MOB[row.boss]?.n?.split(' · ').pop();
    return '<div class="zcItem">'+gear(row.id)+'<small>'+(boss?esc(boss)+' · ':'')+source+'</small>'+
      (Object.values(eq).includes(row.id)?'<span class="ok">穿戴中</span>':'<span class="dim">已换下</span>')+'</div>';
  }):SLOTS.map(slot=>{
    const id=eq[slot];
    return '<div class="zcItem"><small>'+SLOT_N[slot]+'</small>'+
      (ITEM[id]?gear(id)+'<em>'+ITEM[id].il+'</em>':'<span class="dim">空位</span>')+'</div>';
  });
  const title=u.name+' · '+(history?'近期获装':'当前装备');
  popup(title,'<div class="zcGear'+(history?' zcLog':'')+'">'+(rows.join('')||'<div class="note">还没有获得装备的记录。</div>')+'</div>',[
    {t:'返回队友资料',fn:()=>openCrewCard(u)},
    {t:history?'当前装备':'近期获装',fn:()=>openCrewGear(u,!history)}
  ]);
}
function openCrewCard(u) {
  crewPause(); const v = crewVerdict(u, G), rep = crewRep({ n: u.name, x: typeof u.skill === 'number' ? u.skill : skillOf(u).k, id: u.soc, rep: u.rep }), r = roleOf(u), M = (CH.crewMem || {})[u.name];
  const h = '<div class="zc1">' + cvs('data-crew-portrait', 96, 108) + '<div class="zci"><b>' + esc(u.name) + '<button class="btn" data-crew-gear>查看装备</button></b>' +
    '<div class="zrow"><i class="role r-' + r + '">' + ROLE_N[r] + '</i><span>' + clsN(u.cls, u.fac) + (typeof botSpecN === 'function' ? '（' + esc(u.meetSpec || botSpecN(u.cls, u.name)) + '系）' : '') + ' · ' + u.lv + ' 级</span>' + cvs('data-ui="il"', 16) + '<span>装等 ' + (u.il ?? khGuildIl(heroEq(u))) + (u.kind === 'bot' && u.flags?.khOrange ? ' · <span style="color:' + QCOL[4] + '">' + esc(ITEM[khOrKeyId(u.flags.khOrange)]?.n || '橙装') + '</span>' : '') + '</span><em class="zv" style="color:' + CREW_REP_COL[rep] + ';border-color:' + CREW_REP_COL[rep] + '66">口碑 ' + rep + '</em></div>' +
    '<div class="zrow">' + crewStats(u) + '</div>' + crewRaidCard(G, u) +
    '<div class="zrow"><span>这一趟</span><em class="zv" style="color:' + v.col + ';border-color:' + v.col + '88">' + v.n + '</em>' + (M && M.n ? '<span>一起打完过 ' + M.n + ' 趟</span>' : '') + '</div></div></div>';
  if (G.ks) popup('', h + '<div class="note">山海秘境里不能中途换人，打完再说。</div>', [...khInviteCrew(u), { t: '返回', big: 1, fn: crewResume }]);
  else if (G.raid) {
    const asks = !!u.khBreak;
    popup('', h, [...khInviteCrew(u), { t: asks ? '让他休息' : '换人', big: 1, fn: () => openRecruit(u, r) },
      { t: asks ? '再试一次' : '留队', fn: () => {
        if (asks) { u.khBreak = false; G.khCrew.ask = 0; SAYS.delete(u.id); toast(u.name + '「好，我再试一次。」') }
        crewResume();
      } }]);
  } else popup('', h, [...khInviteCrew(u), { t: '留着', big: 1, fn: crewResume }, { t: '换人', fn: () => openRecruit(u, r) }]);
  paintLook($('#pbody [data-crew-portrait]'),heroLook(u),true,undefined,true);
  $('#pbody [data-crew-gear]').onclick=()=>{sfx('click');openCrewGear(u)};
}
/* 招人：三四张牌，点一个他就来；「换一批」再抽 */
function openRecruit(u, role) {
  const ex = G.party.map(q => q.name).concat(u.name), list = recruitPool(role, G.dg.lv, 4, { ex });
  const h = '<div class="zrs' + (G.raid ? ' zraid' : '') + '">' + list.map((c, i) => { const m = c.m, q = { cls: m.c, race: m.r, fac: CH.fac, lv: c.lv, name: m.n }, col = CREW_REP_COL[c.rep] || '#c8bfa8';
    return '<button class="zr" data-i="' + i + '">' + cvs(crewLook(q) + ' data-bust="1"', 84, 84) + '<b>' + esc(m.n) + '</b><span><i class="role r-' + CREW_ROLE[m.c] + '">' + (typeof botSpecN === 'function' ? botSpecN(m.c, m.n) + '·' : '') + clsN(m.c, CH.fac) + '</i>' + c.lv + ' 级</span><span>' + cvs('data-ui="il"', 14) + '装等 ' + c.il + '</span><em class="zv" style="color:' + col + ';border-color:' + col + '66">' + c.rep + '</em><i class="ztag ' + c.tag[1] + '">' + esc(c.tag[0]) + '</i>' + (G.raid ? '<small>' + esc(crewRaidProfile(m, crewBossFocus(G))) + '</small>' : '') + '</button>' }).join('') + '</div>';
  const actions = [{ t: '换一批', fn: () => openRecruit(u, role) }];
  actions.push({ t: '返回', fn: () => openCrewCard(u) });
  popup('招人 · ' + ROLE_N[role], h, actions);
  for (const b of $$('#pbody .zr')) b.onclick = () => { const c = list[+b.dataset.i]; sfx('quest');
    if (!G.raid) crewKick(G,u);
    else {
      // 选定接替者之后才离队。查看招募名单、刷新、返回均不会损失成员。
      if (u.khBreak) G.khCrew.ask = 0;
      crewKick(G, u, u.khBreak);
    }
    crewJoin(G, u, c); crewResume(); toast(c.m.n + ' 来了，正从入口跑过来') };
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
      else if (tip) { try { localStorage.setItem('kh_party05_tip_crew', '1') } catch (er) { } feed('打完一关：点左边队友的格子，看他这趟表现、踢人换人', '#d8cfbd') }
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

