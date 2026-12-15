/* ================= 状态栏：首领 / 目标血条下面一行、主角血条上面一行（帮手「乙」，2026-12-15） =================
   玩家：「Boss 受到什么状态，看不到，应该在怪物血条下面，加一个状态栏。」「主角状态也应该有一个状态栏。」
   · 目标那行（stRowTarget，50_hud.js 首领大血条、野外小血条，40_render.js 双首领各一行）：
     左边是它自己的增益（狂暴、更凶 ×n、震怒 ×n、发狂、减伤、缩壳、鳞甲、腾空、火茧、盯上谁……，描金边），
     右边是挂在它身上的减益（破甲、毒、圣印、审判、减速、定身、冰寒、被嘲讽、眩晕、露出破绽……）：自己挂的亮，别人挂的暗一截（OWN_BUFF 以后 by 分得清）。
   · 主角那行（stRowMe，主角血条正上方）：左边增益（血怒 ×n、狂暴、圣盾、护盾、天赋的触发状态……，描金边），右边减益（描红边：中毒、减速、定身、破绽 ×n、
     碎骨、各种首领点名……；能驱散的右上角一个白点）。全队长期的增益（战吼、猎号、祝福……十分钟的）缩成最左边一个小图标，点开看全部。
   · 每个状态一个小圆牌（33_icon.js：技能、天赋自己的状态用原来那张画，名字跟技能、天赋里叫的一样；没有画的是 sx_ 开头的新画），
     右下角是层数，外圈一道亮弧是还剩的时间（总时长按见过的最长剩余时间算），最后 3 秒闪。一边放不下，最后一格折成「+n」。
   · 点一下图标：弹一张小卡（名字、层数、还剩几秒、谁挂的、一句说明）；再点同一个、点小卡、点别处都收起（点别处照常生效，不吞操作）。
     图标的点击范围只比图标大 3 像素，两行都在技能盘、摇杆够不着的地方（70_main.js 的 onDown 一行 statusTap）。
   · 只是画面：不改内核、不掷随机数，指纹不变。竞技场、战场有自己的一套提示（对手头顶的字、晕住了几秒），这里不画。 */
const ST_SZ = { tg: 19, me: 17 }, ST_GAP = 5;
const ST_TOT = new WeakMap(), ST_SHT = new WeakMap();      // 增减益对象 → 见过的最长剩余时间（当总时长画那道弧）；护盾按人记
function stTot(o, t, map) { const M = map || ST_TOT; if (!o || typeof o !== 'object') return t; const m = Math.max(M.get(o) || 0, t); M.set(o, m); return m }
const ST_TALC = {};
function stTal(flag) { if (flag in ST_TALC) return ST_TALC[flag]; let r = null; for (const id in TAL) if (TAL[id].flag === flag) { r = TAL[id]; break } return (ST_TALC[flag] = r) }
const stTN = (flag, def) => { const t = stTal(flag); return t ? t.n : def }, stTD = (flag, def) => { const t = stTal(flag); return t ? t.d : def || '' }, stTI = (flag, def) => { const t = stTal(flag); return t && t.ic ? t.ic : def };
const stSN = (id, def) => SK[id] ? SK[id].n : def, stSI = (id, def) => SK[id] && SK[id].ic ? SK[id].ic : def;
const stSD = id => { const s = SK[id]; return s && s.d ? s.d.split('。')[0] : '' };
const stR = v => Math.round(v), stPct = v => { const x = v * 100; return (Math.abs(x - Math.round(x)) < .05 ? Math.round(x) : x.toFixed(1)) + '%' };
function stWho(G, id) { if (!id) return ''; if (G.player && id === G.player.id) return '你'; const u = G.byId[id]; return u ? u.name.split(' · ').pop() : '' }
function stFlag(G, id, f) { const u = G.byId[id]; return u && u.flags ? u.flags[f] || 0 : 0 }
/* 毒的施法者带的天赋：蚀骨（挨他的伤害 +4%）、虚脱（它打人 −4%） */
function stPoisonX(G, b) { let x = ''; const a = stFlag(G, b.by, 't_venomdmg'), w = stFlag(G, b.by, 't_weaken'); if (a) x += '；挂毒的人打它 +' + 4 * a + '%'; if (w) x += '；它打人 −' + 4 * w + '%'; return x }
/* 首领身上某个机制的名字（找它数据里 k 对得上的那一条的 n） */
function stAbN(G, sid, ks, def) { const e = G.byId[sid]; if (e && e.def) for (const key in e.def) { const v = e.def[key]; if (Array.isArray(v)) for (const a of v) if (a && ks.indexOf(a.k) >= 0 && a.n) return a.n } return def }
/* 机制挂的毒（瘴气、疫气……）有的没记是谁的招：找场上活着的、会这一招的怪 */
function stDotN(G) { for (const e of G.units) if (e.alive && e.team === 1 && e.def && e.def.abil) for (const a of e.def.abil) if (a.k === 'dot' && a.n) return a.n; return '剧毒' }
/* —— 挂在 u.buffs 里的：名字、图标、增益还是减益、一句说明（b 是那一份，u 是身上挂着的人） —— */
const ST_BUFF = {
  poison: { n: (b, u, G) => { const s = G.byId[b.by]; return s && s.cls === 'rogue' ? stSN('r_poison', '淬毒') : s && s.cls === 'hunter' ? stTN('venomshot', '毒箭') : '中毒' }, ic: 'poison', d: (b, u, G) => '每秒约 ' + stR(b.dps) + ' 点毒伤' + (b.n > 1 ? '（' + b.n + ' 层叠在一起算）' : '') + stPoisonX(G, b) },
  bleed: { n: '流血', ic: 'bite', d: b => '契兽撕开的口子：每秒约 ' + stR(b.dps) + ' 点伤害' },
  sear: { n: () => stTN('sear', '灼痕'), ic: () => stSI('p_smite', 'smite'), d: b => '圣火烧着：每秒约 ' + stR(b.dps) + ' 点伤害' },
  drain: { n: () => stSN('p_drain', '灼魂'), ic: () => stSI('p_drain', 'drain'), d: b => '每秒约 ' + stR(b.dps) + ' 点伤害，一半回到施法的人身上' },
  pyro: { n: '炎爆灼烧', ic: () => stSI('m_pyro', 'pyro'), d: b => '炎爆留下的火：每秒约 ' + stR(b.dps) + ' 点伤害' },
  t_burn: { n: () => stTN('t_firering', '炎环') + '灼烧', ic: 'ring', d: b => '炎环点着的火：每秒约 ' + stR(b.dps) + ' 点伤害' },
  sunder: { n: () => stTN('sunder', '破甲'), ic: 'sx_sunder', st: 1, d: (b, u, G) => b.n + ' 层：' + (G.player && b.by === G.player.id ? '你' : '挂它的人') + '对它的伤害 +' + 5 * b.n + '%；断岳每层再 +20%' },
  seal: { n: () => stTN('seal', '圣印'), ic: 'sx_seal', st: 1, d: b => b.n + ' 层（最多 3 层）：审判把它引爆，每层多打一截' },
  judged: { n: () => stSN('pl_judge', '审判'), ic: () => stSI('pl_judge', 'judge'), d: '刚挨了审判：受到的伤害 +8%' },
  root: { n: '定身', ic: 'sx_root', d: (b, u) => u.team === 0 ? '脚被缠住，走不动（还能放技能）' : '脚被缠住，走不动' },
  slow: { n: '减速', ic: 'sx_slow', d: (b, u) => u.team === 0 ? '走路慢四成' : '走路慢四成，跑不掉' },
  chill: { n: '冰寒', ic: 'ice', d: '身上结了一层霜：法师的碎冰、冰心打它更疼' },
  taunt: { n: '被嘲讽', ic: 'taunt', d: (b, u, G) => '只能打' + (stWho(G, b.by) || '嘲讽它的人') },
  hot: { n: (b, u, G) => { const s = G.byId[b.by]; return s && s.cls === 'priest' && b.hps < 100 * (s.pow || 1) ? stSN('p_bloom', '回春') : stSN('p_hot', '抚慰') }, ic: 'hot', good: 1, d: b => '每秒回约 ' + stR(b.hps) + ' 点血' },
  t_sprout: { n: () => stTN('t_sprout', '春芽'), ic: 'bloom', good: 1, d: b => '每秒回约 ' + stR(b.hps) + ' 点血，到时候再冒一口约 ' + stR(b.pop || 0) + ' 点' },
  evade: { n: () => stSN('r_evade', '闪避'), ic: 'evade', good: 1, d: '近身攻击打不中你' },
  wall: { n: () => stSN('w_wall', '铁壁'), ic: () => stSI('w_wall', 'wall'), good: 1, d: '受到的伤害减半' },
  reflect: { n: () => stSN('w_reflect', '盾反'), ic: () => stSI('w_reflect', 'reflect'), good: 1, d: '近身挨的打减半，这一半弹回去' },
  berserk: { n: () => stSN('w_rage', '狂暴'), ic: () => stSI('w_rage', 'rage'), good: 1, d: '攻击快三成、暴击 +30%' },
  immune: { n: () => stSN('pl_shield', '圣盾'), ic: () => stSI('pl_shield', 'aegis'), good: 1, d: '不受任何伤害' },
  flurry: { n: () => stSN('r_flurry', '疾风'), ic: () => stSI('r_flurry', 'flurry'), good: 1, d: (b, u) => '技能不耗能量' + (u.flags && u.flags.t_windshadow ? '；伤害 +12%，每一刀先绕到背后' : '') },
  bell: { n: () => stSN('p_bell', '金钟'), ic: () => stSI('p_bell', 'bell'), good: 1, d: '受到的伤害 −60%' },
  shcrit: { n: () => stTN('shcrit', '影袭'), ic: 'shadow', good: 1, d: '影步以后这几秒必定暴击' },
  mount: { n: () => stSN('w_mount', '镇岳'), ic: () => stSI('w_mount', 'wall'), good: 1, d: '身边队友挨的打三成转到你身上，你自己只挨六成' },
  t_war: { n: () => stTN('t_warpath', '战意'), ic: 'shout', good: 1, d: (b, u) => '引爆了破甲：伤害 +' + 3 * ((u.flags && u.flags.t_warpath) || 1) + '%' },
  t_storm: { n: () => stSN('m_storm', '九霄'), ic: () => stSI('m_storm', 'chain'), good: 1, d: () => stSD('m_storm') },
  t_ray: { n: () => stSN('pl_ray', '陨光'), ic: () => stSI('pl_ray', 'judge'), good: 1, d: '裁决伤害 +40%、每下叠两层圣印' },
  t_locust: { n: () => stSN('h_locust', '飞蝗'), ic: () => stSI('h_locust', 'rain'), good: 1, d: '朝目标那一片不停放箭，能边走边放' },
  t_harm: { n: () => stTN('t_holyarmor', '圣甲'), ic: 'st_arm', good: 1, st: 1, d: (b, u) => b.n + ' 层：受到的伤害 −' + b.n * ((u.flags && u.flags.t_holyarmor) || 1) + '%' },
  t_glide: { n: () => stTN('t_shadowenergy', '掠影'), ic: 'st_regen', good: 1, d: (b, u) => '伤害 +' + 5 * ((u.flags && u.flags.t_shadowenergy) || 1) + '%' },
  t_frenzy: { n: '契兽狂咬', ic: 'paw', good: 1, d: '契兽咬得快一倍' },
  t_corona: { n: () => stSN('pl_corona', '日冕'), ic: () => stSI('pl_corona', 'dawn'), good: 1, d: '圣疗不用读条、不耗法力，每一下溅给身边的队友' },
  t_bguard: { n: () => stTN('t_blinkguard', '雷遁'), ic: () => stTI('t_blinkguard', 'blink'), good: 1, d: (b, u) => '受到的伤害 −' + 8 * ((u.flags && u.flags.t_blinkguard) || 1) + '%' },
  t_bastion: { n: () => stTN('t_bastion', '砺盾'), ic: 'bash', good: 1, d: (b, u) => '受到的伤害 −' + 4 * ((u.flags && u.flags.t_bastion) || 1) + '%' },
  t_army: { n: () => stSN('w_army', '破军'), ic: () => stSI('w_army', 'army'), good: 1, d: '断岳不耗怒气' },
  t_snake: { n: () => stTN('t_snake', '蛇行'), ic: 'roll', good: 1, d: (b, u) => '受到的伤害 −' + 8 * ((u.flags && u.flags.t_snake) || 1) + '%' },
  dot: { n: (b, u, G) => (b.a && b.a.n) || stDotN(G), ic: 'sx_plague', disp: 1, d: b => '每秒掉 ' + stPct(b.pct) + ' 的血；牧师的「' + stSN('p_purify', '净化') + '」能驱散' + (b.fei ? '（驱散时会炸开，传给身边的人）' : '') },
  burn: { n: '星火灼烧', ic: 'sx_burn', st: 1, d: b => b.n + ' 层：再踩进星火里，挨的伤害 ×' + (1 + b.n) },
  gnaw: { n: '碎骨', ic: 'sx_gnaw', st: 1, d: b => b.n + ' 层：首领每口越咬越疼——层数高了该换另一个坦克接' },
  scar: { n: '破绽', ic: 'sx_scar', st: 1, d: b => b.n + ' 层：一分钟里再吃该躲的，第三下起每多一层多挨一截（60 秒散）' },
};
const stV = (v, b, u, G) => typeof v === 'function' ? v(b, u, G) : v;
/* 叠层的状态（u.stk，一个人同时只有一种） */
const ST_STK = { fury: ['fury', 'flame'], charge: ['charge', 'quick'], glow: ['t_glow', 'dawn'], spring: ['t_spring', 'hot'], bond: ['t_bond', 'paw'] };
/* —— 收集：一个人身上现在的状态。mode 'tg'（顶上的目标）或 'me'（主角） —— */
function stCollect(G, u, mode) {
  const P = G.player, L = [], add = e => { if (e.t > 0) e.T = Math.max(e.T || 0, e.t); L.push(e) };
  for (const b of u.buffs) {
    const D = ST_BUFF[b.id]; if (!D) continue; const own = b.by === undefined || b.by === P.id;
    add({ k: b.id + ':' + (b.by || 0), n: stV(D.n, b, u, G), ic: stV(D.ic, b, u, G), good: mode === 'me' ? !!D.good : false, st: b.n || 0, stk: D.st, t: b.t, T: stTot(b, b.t), own, by: b.by, d: stV(D.d, b, u, G), disp: D.disp });
  }
  if (u.stun > 0 && !u.fly && !u.m6egg && !(u.down > 0)) add({ k: 'stun', n: u.act === 'stag' ? '失衡' : '眩晕', ic: 'sx_stun', good: false, t: u.stun, T: stTot(u, u.stun, ST_STUNT), own: true, d: u.team === 0 ? '晕住了，动不了、放不了技能' : '晕住了，动不了、读不了条——趁机打' });
  if (mode === 'me') stCollectMe(G, u, add); else stCollectFoe(G, u, add);
  return L;
}
const ST_STUNT = new WeakMap();
/* 主角：叠层、护盾、天赋触发、怒溢、首领点名、全队长期增益 */
function stCollectMe(G, u, add) {
  if (u.stk && u.stk.n > 0) { const S = ST_STK[u.stk.id] || [u.stk.id, 'gem']; add({ k: 'stk:' + u.stk.id, n: typeof stkName === 'function' && stkName(u.stk.id) || stTN(S[0], u.stk.id), ic: stTI(S[0], S[1]), good: true, st: u.stk.n, stk: 1, t: u.stk.t, T: stTot(u.stk, u.stk.t), d: stTD(S[0]) }) }
  if (u.shield > 0) add({ k: 'shield', n: '护盾', ic: 'ward', good: true, t: u.shieldT, T: stTot(u, u.shieldT, ST_SHT), d: '还能挡约 ' + stR(u.shield) + ' 点伤害' });
  if (u.hot && u.flags && u.flags.hotstreak) add({ k: 'hotstreak', n: stTN('hotstreak', '连珠'), ic: stSI('m_pyro', 'pyro'), good: true, d: stTD('hotstreak') });
  if (u.steady && u.flags && u.flags.steady) add({ k: 'steady', n: stTN('steady', '蓄势'), ic: 'aim', good: true, d: stTD('steady') });
  if (u.cls === 'warrior' && u.role === 'dps' && u.lv >= WAR_OVF.lv && u.res >= WAR_OVF.at) add({ k: 'overflow', n: '怒溢', ic: 'sx_overflow', good: true, d: '怒气 ' + WAR_OVF.at + ' 以上：普通攻击自动多耗 ' + WAR_OVF.cost + ' 怒气、多砍一截' });
  stMarks(G, u, add);
  const pb = G.pb || {}; for (const k in pb) if (pb[k] > 0 && SK[k]) add({ k: 'pb:' + k, n: SK[k].n, ic: SK[k].ic, good: true, long: true, t: pb[k], T: Math.max(600, pb[k]), d: stSD(k) });
}
/* 首领点了谁（各个副本、团本的机制各存各的，找 u 的 id） */
function stMarks(G, u, add) {
  const id = u.id, mk = (k, n, t, dur, d, ic) => add({ k: 'mk:' + k, n, ic: ic || 'sx_mark', good: false, t: t > 0 ? t : 0, T: dur || t || 0, mark: 1, d });
  for (const m of G.marks || []) if (m.id === id) mk('marks', m.n || '点名', m.t, m.dur, '点名了：带着它跑开，别炸到身边的人');
  const R = G.r3; if (R) {
    for (const m of R.splits || []) if (m.id === id) mk('split', stAbN(G, m.s, ['split3'], '噬义'), m.t, m.dur, '站到首领身边该站的那一侧，等队友过来分摊');
    if (R.gather && R.gather.id === id) mk('gather', R.gather.n || '坍缩', R.gather.t, R.gather.dur, '走到首领背后，全团跟过来一起分摊');
    if (R.eat && R.eat.id === id) mk('eat', R.eat.n || '噬心', R.eat.t, R.eat.dur, '治疗加在你身上会被吃掉一部分');
    if (R.swal && R.swal.id === id) mk('swal', R.swal.n || '吞噬', R.swal.t, R.swal.dur, '被吞进肚子里：每秒掉血，等队友把它打吐出来', 'sx_swal');
  }
  const M4 = G.m4; if (M4) {
    if (M4.chain && (M4.chain.a === id || M4.chain.b === id)) mk('chain', (M4.chain.A && M4.chain.A.n) || '桎梏', M4.chain.t, M4.chain.dur, '跟另一个人锁在一起：往相反的方向拉开', 'sx_chain');
    if (M4.dive && M4.dive.v === id) mk('dive', (M4.dive.a && M4.dive.a.n) || '潜渊', 0, 0, '它从水下冲你来了：快让开');
    if (M4.charm && M4.charm.v === id) mk('charm', (M4.charm.a && M4.charm.a.n) || '媚眼', M4.charm.t, 0, '被迷住了：会慢慢走过去被吸一口——队友贴着你就醒', 'sx_charm');
    if (M4.grab && M4.grab.v === id) mk('grab', (M4.grab.a && M4.grab.a.n) || '擒拿', M4.grab.t, M4.grab.dur, '被抓住了：队友打够它的血就放开', 'sx_swal');
  }
  const M5 = G.m5; if (M5 && M5.bone && M5.bone.h === id) mk('bone', (M5.bone.a && M5.bone.a.n) || '雷骨', M5.bone.t, 0, '雷骨在你手上：拿久了越来越疼，传给下一个人');
  const M6 = G.m6; if (M6 && M6.trail && M6.trail.id === id) mk('trail', (M6.trail.a && M6.trail.a.n) || '循迹', 0, 0, '它盯着你的脚印追过来：带着它绕开人群', 'sx_eye');
  const M7 = G.m7; if (M7) {
    for (const T of M7.teth || []) if (T.a === id || T.b === id) mk('teth', (T.ab && T.ab.n) || '羽线', T.t, T.dur, '跟另一个人连着线：按线的颜色拉开或靠拢', 'sx_chain');
    if (M7.gore && M7.gore.id === id) mk('gore', (M7.gore.a && M7.gore.a.n) || '抵角', 0, 0, '它要冲你撞过来：让被派去的人挡在前面', 'sx_eye');
    if (M7.gore && M7.gore.c === id) mk('gorec', '接' + ((M7.gore.a && M7.gore.a.n) || '抵角'), 0, 0, '派你去挡：站到它和被盯的人中间');
    if (M7.duel && M7.duel.id === id) mk('duel', (M7.duel.a && M7.duel.a.n) || '单挑', M7.duel.t, M7.duel.dur, '被拉进圈里单挑：它这会儿更凶');
  }
  const Y = G.yd; if (Y) {
    if (Y.sludge && Y.sludge.id === id) mk('sludge', Y.sludge.n || '喷泥', Y.sludge.t, Y.sludge.dur, '点名了：站开，让够人数的队友过来分摊');
    if (Y.twin && Y.twin.id === id) mk('twin', stAbN(G, Y.twin.s, ['twin'], '点名'), Math.max(0, Y.twin.end - G.t), 0, '两只头冲你来：别站在别人身边');
  }
  for (const w of G.units) if (w.alive && w.team === 1 && w.def && w.def.orb && w.orbT === id) mk('orb' + w.id, (w.name || '').split(' · ').pop() + '追着你', 0, 0, '它追着你：带到首领身边去打爆，别撞到人群里', 'sx_eye');
  for (const e of G.units) if (e.alive && e.fix && e.fix.id === id) mk('fix' + e.id, (e.fix.a && e.fix.a.n) || '盯上', e.fix.t, e.fix.a && e.fix.a.t, '被' + (e.name || '').split(' · ').pop() + '盯上了：它追着你打——风筝它，别站着挨', 'sx_eye');
}
/* 首领、精英自己的状态（狂暴、更凶、减伤……）：不在 buffs 里，散在单位的字段和各个机制里 */
function stCollectFoe(G, e, add) {
  const g = (k, n, ic, d, o) => add(Object.assign({ k, n, ic, good: true, own: true, d }, o || {})), b = (k, n, ic, d, o) => add(Object.assign({ k, n, ic, good: false, own: true, d }, o || {}));
  if (e.enr) g('enr', '狂暴', 'sx_enrage', '时间到了：打人伤害 ×2.5');
  if (e.stacks > 0) g('wail', '震怒', 'sx_wail', e.stacks + ' 层：每层打人 +6%（一共 +' + stR((Math.pow(1.06, e.stacks) - 1) * 100) + '%）', { st: e.stacks, stk: 1 });
  { const k = (e.dmgK || 1) / (e.enr ? 2.5 : 1) / Math.pow(1.06, e.stacks || 0); if (k > 1.005) g('fierce', '更凶', 'sx_fierce', '打人更疼：伤害 ×' + k.toFixed(2) + '（没处理好的机制、倒下的同伴、单挑……让它越打越凶）', { badge: '×' + (k >= 1.95 ? k.toFixed(1) : k.toFixed(2).replace(/0$/, '')) }) }
  if (e.frz) g('frz', '发狂', 'sx_frenzy', '血量到线发狂了：攻击快五成');
  if (e.fly) g('fly', '腾空', 'sx_fly', e.fly.land ? '要落下来了！落点会砸一圈' : '飞上去了，打不到——先打小怪');
  if (e.m6egg) g('egg', '火茧', 'sx_egg', '化成了火茧：时间到之前把它打破，不然它带着更多血重生', { t: e.m6egg.t, T: e.m6egg.dur });
  if (e.down > 0) g('down', '垂死', 'sx_down', '打不动了：另一只也倒下才真死', { t: e.down });
  if (e.guardK > 0) { const tw = G.twins && G.twins.indexOf(e) >= 0, n = tw ? '护羽' : e.veil ? (e.veil.a && e.veil.a.n) || '护幕' : '有帮手护着', why = tw ? '先打另一只' : e.veil ? '把护着它的' + e.veil.n + ' 个东西打掉' : '先打死身边的帮手'; g('guard', n, 'sx_guard', '受到的伤害只算 ' + stPct(e.guardK) + '——' + why, e.veil ? { t: e.veil.t, T: e.veil.dur } : null) }
  if (e.m5k > 0) g('shell', '缩壳', 'sx_shell', '缩进壳里：只挨 ' + stPct(e.m5k) + '，打它的人挨回一半——先停手', e.bc && e.bc.id === 'm5shell' ? { t: Math.max(0, e.bc.dur - e.bc.t), T: e.bc.dur } : null);
  if (e.m6fl) g('scale', '鳞甲', 'sx_scale', '一身鳞甲只露一面：打在鳞甲上只算三成半——绕到鳞缝那一面打');
  if (e.m7k > 0 && e.m7k < 1) g('m7k', e.m7c ? '同源' : '首护身', 'sx_guard', '受到的伤害只算 ' + stPct(e.m7k) + (e.m7c ? '——把三个祝拉开' : '——先打它的头'));
  if (e.fix) { const t = G.byId[e.fix.id]; g('fix', (e.fix.a && e.fix.a.n) || '盯上', 'sx_eye', '盯着' + (t ? (t === G.player ? '你' : t.name) : '一个人') + '追打，别的人它不理', { t: e.fix.t, T: e.fix.a && e.fix.a.t }) }
  { const R = G.r3; if (R && R.hunger && R.hunger.s === e.id) g('hunger', '饥饿', 'sx_hunger', '饿疯了：全团挨的打越来越疼——快打死它') }
  if (e.vulnT > 0 && e.vulnK > 1) b('vuln', '露出破绽', 'sx_vuln', '受到的伤害 ×' + e.vulnK + '——趁现在打', { t: e.vulnT, T: stTot(e, e.vulnT, ST_VULT) });
}
const ST_VULT = new WeakMap();
/* —— 画 —— */
function stBegin() { if (HUD.stF !== NOW) { HUD.stF = NOW; HUD.stHit = []; HUD.stH = 0 } }
const stOn = G => G && G.kind !== 'arena' && G.kind !== 'bg';
/* 一个图标：小圆牌、边（增益金、主角的减益红、目标的减益墨色）、外圈剩余时间的亮弧、右下角层数 */
function stIcon(c, e, x, y, sz, mode) {
  const dim = mode === 'tg' && !e.good && !e.own, R = sz / 2 + .6;      // 别人挂的：暗一截
  c.globalAlpha = dim ? .5 : 1;
  drawSkillTile(c, e.ic || 'gem', x, y, sz / 27, '#e8d8ac');
  const base = e.good ? 'rgba(170,130,50,.95)' : mode === 'me' ? 'rgba(150,40,28,.95)' : 'rgba(10,8,6,.95)', hi = e.good ? '#ffd766' : mode === 'me' ? '#ff6a50' : '#f4ead4';
  c.beginPath(); c.arc(x, y, R, 0, TAU); c.lineWidth = 2; c.strokeStyle = base; c.stroke();
  if (e.t > 0 && e.T > 0) { const f = Math.max(0, Math.min(1, e.t / e.T)), blink = e.T >= 4 && e.t < 3 && Math.sin(NOW * 14) < 0; if (!blink) { c.beginPath(); c.arc(x, y, R, -PI / 2, -PI / 2 + TAU * f); c.lineWidth = 2; c.strokeStyle = hi; c.stroke() } }
  else { c.beginPath(); c.arc(x, y, R, 0, TAU); c.lineWidth = 1.2; c.strokeStyle = hi; c.globalAlpha *= .75; c.stroke(); c.globalAlpha = dim ? .5 : 1 }
  const s = e.badge || (e.st > 1 || (e.st > 0 && e.stk) ? String(e.st) : '');
  if (s) txt(c, s, x + sz / 2 + 2, y + sz / 2 + 2, '700 ' + (sz >= 17 ? 10.5 : 9.5) + 'px ' + FONTN, e.good ? '#ffe9a8' : '#fff', 'right', 2.6);
  if (e.disp) { c.beginPath(); c.arc(x + sz / 2 - 1, y - sz / 2 + 1, 2.6, 0, TAU); c.fillStyle = '#f4f8ff'; c.fill(); c.lineWidth = 1; c.strokeStyle = '#2a4a8a'; c.stroke() }
  c.globalAlpha = 1;
}
/* 一行：增益从左往右、减益从右往左；全队长期增益缩成最左边一个小图标；放不下的那一边最后一格折成「+n」。返回这一行占的高度（没有状态是 0） */
function stRow(c, G, u, L, x, yc, w, mode) {
  const sz = ST_SZ[mode], slot = sz + ST_GAP, longs = L.filter(e => e.long), goods = L.filter(e => e.good && !e.long), bads = L.filter(e => !e.good);
  if (!L.length) return 0;
  if (mode === 'tg') bads.sort((a, b) => (b.own ? 1 : 0) - (a.own ? 1 : 0));
  const cap = Math.max(2, Math.floor((w + ST_GAP) / slot)) - (longs.length ? 1 : 0), half = Math.ceil(cap / 2);
  let nb = Math.min(bads.length, Math.max(half, cap - goods.length)), ng = Math.min(goods.length, cap - nb);
  const hit = (e, hx, list) => HUD.stHit.push({ x: hx, y: yc, r: sz / 2 + 3, e, u: u.id, mode, list });
  let lx = x + sz / 2;
  if (longs.length) {      // 全队长期增益：小一号，右下角写个数
    const e = longs[0], s2 = sz * .78; c.globalAlpha = .9; drawSkillTile(c, e.ic, lx, yc, s2 / 27, '#e8d8ac'); c.beginPath(); c.arc(lx, yc, s2 / 2 + .5, 0, TAU); c.lineWidth = 1.4; c.strokeStyle = 'rgba(216,180,100,.8)'; c.stroke(); c.globalAlpha = 1;
    if (longs.length > 1) txt(c, String(longs.length), lx + s2 / 2 + 2, yc + s2 / 2 + 2, '700 9px ' + FONTN, '#ffe9a8', 'right', 2.4);
    hit({ k: 'pblist', n: '全队增益', good: true, long: true, d: '' }, lx, longs); lx += slot;
  }
  const fold = (list, shown, hx) => { const rest = list.slice(shown); c.beginPath(); c.arc(hx, yc, sz / 2, 0, TAU); c.fillStyle = 'rgba(20,18,16,.88)'; c.fill(); c.lineWidth = 1.2; c.strokeStyle = 'rgba(200,190,170,.7)'; c.stroke(); txt(c, '+' + rest.length, hx, yc + 3.6, '700 10px ' + FONTN, '#f0e6d0', 'center'); hit({ k: 'more:' + (rest[0].good ? 'g' : 'b'), n: '还有 ' + rest.length + ' 个', good: rest[0].good, d: '' }, hx, rest) };
  for (let i = 0; i < ng; i++) { const hx = lx + i * slot; if (i === ng - 1 && goods.length > ng) { fold(goods, ng - 1, hx); break } stIcon(c, goods[i], hx, yc, sz, mode); hit(goods[i], hx) }
  for (let i = 0; i < nb; i++) { const hx = x + w - sz / 2 - i * slot; if (i === nb - 1 && bads.length > nb) { fold(bads, nb - 1, hx); break } stIcon(c, bads[i], hx, yc, sz, mode); hit(bads[i], hx) }
  return sz + 6;
}
/* 顶上目标那一行：y 是血条框的下沿。返回占的高度，也记在 HUD.stH（读条、机制提示往下让） */
function stRowTarget(c, G, u, x, y, w) {
  stBegin(); if (!stOn(G) || !u || !u.alive) return 0;
  const h = stRow(c, G, u, stCollect(G, u, 'tg'), x, y + 3 + ST_SZ.tg / 2, w, 'tg'); HUD.stH = Math.max(HUD.stH || 0, h); return h;
}
/* 主角那一行：y 是血条框的上沿，画在它上面。返回占的高度（读条往上让） */
function stRowMe(c, G, P, x, y, w) {
  stBegin(); if (!stOn(G) || !P || !P.alive) return 0;
  return stRow(c, G, P, stCollect(G, P, 'me'), x, y - 3 - ST_SZ.me / 2, w, 'me');
}
/* —— 点一下看说明 —— */
function statusTap(p) {
  if (!stOn(G)) return false;
  for (const h of HUD.stHit || []) if (Math.hypot(p.x - h.x, p.y - h.y) <= h.r) {
    const T = HUD.stTip; HUD.stTip = T && T.k === h.e.k && T.u === h.u ? null : { k: h.e.k, u: h.u, mode: h.mode, x: h.x, y: h.y, at: NOW, snap: h.e, list: h.list || null }; sfx('click', .5); return true;
  }
  if (HUD.stTip) { const B = HUD.stTipBox; HUD.stTip = null; if (B && p.x >= B.x && p.x <= B.x + B.w && p.y >= B.y && p.y <= B.y + B.h) return true }
  return false;
}
const ST_PUN = '，。；：、）」！？… ';      // 这些字不放在一行的开头：挤回上一行
function stWrap(c, s, w) { const out = []; let line = ''; for (const ch of s) { if (line && c.measureText(line + ch).width > w && ST_PUN.indexOf(ch) < 0) { out.push(line); line = ch } else line += ch } if (line) { if (line.length === 1 && out.length) { const q = out[out.length - 1]; out[out.length - 1] = q.slice(0, -1); line = q.slice(-1) + line } out.push(line) } return out }      // 最后一行只剩一个字：从上一行挪一个字下来陪它
const stSec = t => t >= 60 ? Math.ceil(t / 60) + ' 分' : t >= 9.5 ? Math.ceil(t) + ' 秒' : t.toFixed(1) + ' 秒';
function drawStatusTip(c, G) {
  const T = HUD.stTip; HUD.stTipBox = null; if (!T || !stOn(G)) return;
  if (NOW - T.at > 6) { HUD.stTip = null; return }
  const u = G.byId[T.u]; let e = T.snap, gone = false;
  if (!T.list) { const L = u && u.alive ? stCollect(G, u, T.mode) : []; const now = L.find(x => x.k === T.k); if (now) { e = now; T.snap = now } else gone = true }
  const W = 214, F1 = '600 12px ' + FONT, F2 = '11px ' + FONT, lines = [];
  let head = e.n; if (!T.list && (e.st > 1 || (e.st > 0 && e.stk))) head += '  ' + e.st + ' 层'; if (e.badge) head += '  ' + e.badge;
  let sub = '';
  if (T.list) { c.font = F2; for (const x of T.list) lines.push(x.n + (x.st > 1 ? ' ' + x.st + ' 层' : '') + (x.t > 0 ? '  ' + stSec(x.t) : '')) }
  else {
    if (gone) sub = '已经没了'; else if (e.t > 0) sub = '还剩 ' + stSec(e.t);
    if (T.mode === 'tg' && e.by !== undefined && !e.good) sub += (sub ? ' · ' : '') + stWho(G, e.by) + '挂的';
    if (e.disp) sub += (sub ? ' · ' : '') + '能驱散';
    c.font = F2; for (const l of stWrap(c, e.d || '', W - 16)) lines.push(l);
  }
  const H = 24 + (sub ? 15 : 0) + lines.length * 15 + 4, top = T.mode === 'tg', bx = Math.max(SAFE.l + 6, Math.min(LW - SAFE.r - W - 6, T.x - W / 2)), by = top ? T.y + ST_SZ.tg / 2 + 8 : T.y - ST_SZ.me / 2 - 8 - H;
  rr(c, bx, by, W, H, 6); c.fillStyle = 'rgba(14,13,12,.94)'; c.fill(); c.lineWidth = 1.4; c.strokeStyle = e.good ? '#b89a55' : '#a8483a'; c.stroke();
  c.fillStyle = 'rgba(14,13,12,.94)'; c.beginPath(); if (top) { c.moveTo(T.x - 6, by + .5); c.lineTo(T.x, by - 6); c.lineTo(T.x + 6, by + .5) } else { c.moveTo(T.x - 6, by + H - .5); c.lineTo(T.x, by + H + 6); c.lineTo(T.x + 6, by + H - .5) } c.fill();
  txt(c, head, bx + 9, by + 17, F1, e.good ? '#ffe2a0' : '#ffb8a8');
  let yy = by + 17; if (sub) { yy += 15; txt(c, sub, bx + 9, yy, F2, gone ? '#8a8272' : '#c8bea8') }
  for (const l of lines) { yy += 15; txt(c, l, bx + 9, yy, F2, '#ece4d2') }
  HUD.stTipBox = { x: bx, y: by, w: W, h: H };
}
