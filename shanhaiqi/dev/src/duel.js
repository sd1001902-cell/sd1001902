/* ================= 契斗：炉石那样的卡牌对战（用户 12-09：「我还是想做成炉石类的」） =================
   只管算，不碰画面：一局的状态 G 是纯数据（能 structuredClone），每一步把发生的事记进 G.ev，界面（duelui.js）一条条演；电脑也拿它来试走。
   规矩：
   - 双方 25 血（冒险里的首领另算），牌组 20 张；先手起手 3 张，后手 4 张外加一张「一符」（0 费：这回合符力 +1）。每回合抽一张，符力 1 涨到 10，手牌最多 8 张（多抽的烧掉）。牌抽光了再抽扣血，一次比一次多。
   - 场地两排三格（格子 0～2 前排、3～5 后排，同一列上下对着）。前排挡着后排：近身的只能打对面前排，对面前排空了才能打后排和主将。
     射：能打对面任何一只和主将，打过去对面不还手（对面也是射才还手）。袭：下场当回合就能动、能越过前排打随从（打不了主将；下场那一回合不能打主将）。
     盾（嘲讽）：对面有盾，不管近身还是射都得先打盾。护：挡掉一次伤害。
   - 主将：每回合一次主将技（多半 2 符力）；怒气满 100 放一次不花符力的大招（我方随从打出伤害、我方随从倒下都涨）。
   - 状态：灼（回合开始按层数掉血，掉完少一层；对面有祝融就不减层、最多六层，没有最多三层）；鸩毒（回合开始掉「层数 + 已经少掉的血的一半」，不减层，最多五层）；
     身上灼和鸩毒都有的，两样都多烧一半（鸩的天赋）；冰、晕：下一个自己的回合不能攻击；破：挨打多 1；疫：回合开始按层数掉血，不减层。 */
const DUEL = (() => {
  /* ---------------- 牌 ---------------- */
  // 随从：[费, 攻, 血, 关键词, 说明, 钩子]。关键词：盾 护 袭 射 刺N 免N 风（一回合打两次） 三（打三次）
  // 钩子：play(G, me, t) 登场（t 是选的目标）、tgt 登场要选什么目标、turn 自己回合开始、death 倒下、boost(G, me, t, dmg) 攻击前改伤害、after(G, me, t, killed) 攻击后、hurt(G, me, n, src) 挨打前改伤害、aura 场上一直有的
  const C = {};
  const M = (k, cost, atk, hp, kw, txt, hk = {}) => { C[k] = Object.assign({ k, kind: 'm', cost, atk, hp, kw: kw || '', txt }, hk); };
  const S = (id, art, n, cost, txt, hk) => { C[id] = Object.assign({ k: id, art, n, kind: 's', cost, txt }, hk); };
  /* 凡品 */
  M('xingxing', 1, 2, 1, '袭', '袭');
  M('lushu', 2, 1, 3, '', '每回合开始：血最少的友方随从回 2。', { turn(G, me) { const t = lowAlly(G, me.side); if (t) heal(G, t, 2, me); } });
  M('guanguan', 2, 2, 2, '免9', '不会被冻、被晕。登场：晕一只敌方随从。', { tgt: 'foeMin', play(G, me, t) { if (t) stun(G, t); } });
  M('lili', 2, 1, 4, '盾', '盾');
  M('jufu', 2, 2, 2, '射', '射。登场：随机一只敌方随从受 1。', { play(G, me) { const t = rand(G, foeMins(G, me.side)); if (t) dmg(G, t, 1, me); } });
  M('manman', 1, 1, 2, '', '登场：同一列的友方随从获得护。', { play(G, me) { const o = G.P[me.side].board[(me.cell + 3) % 6]; if (o) give(G, o, 'shield'); } });
  M('tiangou', 1, 2, 1, '', '打有盾或护的随从多 1。', { boost: (G, me, t, n) => t.uid && (t.kw.taunt || t.kw.shield) ? n + 1 : n });
  M('baiyuan', 2, 2, 2, '袭', '袭。攻击后目标攻击 -1。', { after(G, me, t) { if (t.uid && t.hp > 0) buff(G, t, -1, 0); } });
  M('conglong', 3, 2, 4, '盾刺1', '盾。刺 1（打它的挨 1）。');
  M('changyou', 3, 2, 3, '免2', '免控两次。登场：冻住一只敌方随从。', { tgt: 'foeMin', play(G, me, t) { if (t) freeze(G, t); } });
  M('xibian', 2, 2, 3, '', '登场：同一列的友方随从免控一次。', { play(G, me) { const o = G.P[me.side].board[(me.cell + 3) % 6]; if (o) o.kw.ward = (o.kw.ward || 0) + 1; } });
  M('shuima', 3, 3, 3, '', '攻击时冻住目标。', { after(G, me, t) { if (t.uid && t.hp > 0) freeze(G, t); } });
  M('shusi', 3, 3, 2, '射', '射。打后排的随从多 1。', { boost: (G, me, t, n) => t.uid && t.cell > 2 ? n + 1 : n });
  M('quru', 2, 2, 2, '射', '射。登场：一只敌方随从上一层灼。', { tgt: 'foeMin', play(G, me, t) { if (t) burn(G, t, 1, me.side); } });
  M('lei', 2, 2, 3, '', '每回合开始：自己回 2。', { turn(G, me) { heal(G, me, 2, me); } });
  M('hujiao', 3, 3, 3, '', '攻击后，目标身后那只（同一列后排）受 2。', { after(G, me, t) { if (t.uid && t.cell < 3) { const b = G.P[t.side].board[t.cell + 3]; if (b) dmg(G, b, 2, me); } } });
  M('haozhi', 3, 2, 4, '盾刺2', '盾。刺 2。');
  M('menghuai', 2, 1, 3, '盾护', '盾、护。');
  M('feishu', 2, 2, 1, '袭护', '袭、护。');
  M('congcong', 3, 2, 3, '风', '一回合能攻击两次。');
  /* 灵品 */
  M('jiuwei', 4, 3, 3, '', '登场：魅惑一只攻击不超过 3 的敌方随从——这回合归你，能马上打，回合结束还回去。', { tgt: 'foeMinAtk3', play(G, me, t) { if (t) charm(G, t, me.side); } });
  M('xuangui', 3, 1, 4, '盾护', '盾、护。');
  M('gudiao', 3, 3, 2, '袭', '袭。第一次攻击多 2。', { boost: (G, me, t, n) => me.f.hit ? n : n + 2 });
  M('bifang', 3, 2, 3, '射', '射。烧着的敌方随从倒下时，火蔓延给它同一排的（各一层灼）。', { aura: 'spread' });
  M('zheng', 3, 3, 3, '', '攻击后目标破甲（以后挨打多 1）。', { after(G, me, t) { if (t.uid && t.hp > 0) t.st.brk = 1; } });
  M('jingwei', 4, 3, 4, '射', '射。你每放一张法术，它攻击 +1。', { aura: 'spellAtk' });
  M('huashe', 4, 2, 4, '', '登场：冻住敌方前排所有随从。', { play(G, me) { for (const t of foeMins(G, me.side).filter(m => m.cell < 3)) freeze(G, t); } });
  M('zhuyan', 3, 3, 3, '', '登场：其他友方随从攻击 +1。', { play(G, me) { for (const t of allyMins(G, me.side)) if (t !== me) buff(G, t, 1, 0); } });
  M('fuzhu', 4, 3, 4, '', '每回合开始：随机冻住一只敌方随从。', { turn(G, me) { const t = rand(G, foeMins(G, me.side)); if (t) freeze(G, t); } });
  M('wenyao', 3, 2, 3, '', '每回合开始：你的主将怒气 +12。', { turn(G, me) { rage(G, me.side, 12); } });
  M('dangkang', 3, 2, 5, '盾', '盾。');
  M('mengji', 3, 3, 2, '袭', '袭。打冻住、晕着的随从伤害翻倍。', { boost: (G, me, t, n) => t.uid && (t.st.frz || t.st.stun) ? n * 2 : n });
  M('jiao', 3, 2, 3, '袭', '袭。打死一只随从后，你的主将回 3。', { after(G, me, t, k) { if (k) healHero(G, me.side, 3); } });
  M('bo', 4, 4, 4, '', '打攻击比自己高的随从多 2。', { boost: (G, me, t, n) => t.uid && t.atk > me.atk ? n + 2 : n });
  M('qinggeng', 2, 1, 3, '', '每回合开始：清掉一只友方随从身上的灼、毒、冻、晕，回 1。', { turn(G, me) { const L = allyMins(G, me.side).filter(m => m.st.burn || m.st.du || m.st.psn || m.st.frz || m.st.stun); const t = L[0]; if (t) { cleanse(G, t); heal(G, t, 1, me); } } });
  M('qiezhi', 3, 2, 3, '', '登场：偷走对面主将 25 点怒气。', { play(G, me) { const o = G.P[1 - me.side], n = Math.min(25, o.rage); o.rage -= n; rage(G, me.side, n); ev(G, { e: 'steal', a: me.uid, n }); } });
  M('tianma', 4, 3, 3, '袭免2', '袭。免控两次。');
  M('ershu', 3, 2, 3, '', '登场：清掉所有友方随从身上的坏状态。你的随从不会中鸩毒、疫。', { aura: 'noPoison', play(G, me) { for (const t of allyMins(G, me.side)) cleanse(G, t); } });
  M('wuluo', 3, 2, 3, '', '每回合开始：攻击最高的敌方随从破甲。', { turn(G, me) { const t = topAtk(foeMins(G, me.side)); if (t) { t.st.brk = 1; ev(G, { e: 'st', u: t.uid, k: 'brk', on: 1 }); } } });
  M('jiliang', 3, 2, 3, '', '每回合开始：攻击最高的友方随从攻击 +1。', { turn(G, me) { const t = topAtk(allyMins(G, me.side)); if (t) buff(G, t, 1, 0); } });
  M('jimeng', 4, 3, 3, '射', '射。每回合开始：随机一个敌人受 1。', { turn(G, me) { const t = rand(G, foeMins(G, me.side).concat([{ hero: 1 - me.side }])); if (t) t.hero != null ? hitHero(G, t.hero, 1, me) : dmg(G, t, 1, me); } });
  M('heluo', 4, 1, 4, '射三', '射。一次攻击连打三下。');
  M('feiyi', 3, 2, 2, '射', '射。登场：所有敌方随从上一层灼。', { play(G, me) { for (const t of foeMins(G, me.side)) burn(G, t, 1, me.side); } });
  M('suanyu', 3, 2, 3, '', '登场：所有敌方随从攻击 -1。', { play(G, me) { for (const t of foeMins(G, me.side)) buff(G, t, -1, 0); } });
  /* 仙品 */
  M('yinglong', 6, 4, 5, '射', '射。打冻住的随从多 3；打死一只，主将怒气 +20。', { boost: (G, me, t, n) => t.uid && t.st.frz ? n + 3 : n, after(G, me, t, k) { if (k) rage(G, me.side, 20); } });
  M('yingzhao', 5, 4, 3, '袭', '袭。打死一只随从后可以再攻击一次。', { after(G, me, t, k) { if (k) me.atks = Math.max(0, me.atks - 1); } });
  M('zhurong', 6, 4, 5, '射', '射。你上的灼不会减层、最多六层；打烧着的随从多 2。', { aura: 'fire', boost: (G, me, t, n) => t.uid && t.st.burn ? n + 2 : n });
  M('rushou', 5, 5, 4, '', '打血不到一半的随从伤害翻倍。', { boost: (G, me, t, n) => t.uid && t.hp * 2 < t.maxhp ? n * 2 : n });
  M('zouwu', 5, 4, 5, '', '登场：所有友方随从解冻、解晕，这回合下场的也能马上打。', { play(G, me) { for (const t of allyMins(G, me.side)) { t.st.frz = 0; t.st.stun = 0; t.sick = false; } ev(G, { e: 'rally', a: me.uid }); } });
  M('yuqiang', 6, 4, 4, '射', '射。每回合开始：冻住攻击最高的敌方随从。', { turn(G, me) { const t = topAtk(foeMins(G, me.side)); if (t) freeze(G, t); } });
  M('goumang', 5, 3, 5, '', '每回合开始：所有友方随从和主将各回 1。', { turn(G, me) { for (const t of allyMins(G, me.side)) heal(G, t, 1, me); healHero(G, me.side, 1); } });
  M('luanniao', 5, 3, 4, '', '登场：所有友方随从获得护。', { play(G, me) { for (const t of allyMins(G, me.side)) give(G, t, 'shield'); } });
  M('kaiming', 6, 4, 7, '盾', '盾。你后排的随从挨打少 1。', { aura: 'guardBack' });
  M('chenghuang', 6, 3, 5, '', '本局第一只倒下的友方随从，下回合开始时带一半血站起来。', { aura: 'revive' });
  /* 神品 */
  M('fenghuang', 7, 4, 6, '', '每回合开始：所有友方随从和主将各回 2。倒下：让一只倒下的友方随从满血站起来。', { turn(G, me) { for (const t of allyMins(G, me.side)) heal(G, t, 2, me); healHero(G, me.side, 2); }, death(G, me) { reviveOne(G, me.side, 1, me.k); } });
  M('dijiang', 7, 4, 5, '', '登场：其他友方随从这回合能再打一次；主将怒气 +30。', { play(G, me) { for (const t of allyMins(G, me.side)) if (t !== me) { t.atks = Math.max(0, t.atks - 1); t.sick = false; } rage(G, me.side, 30); } });
  M('qiongqi', 8, 7, 6, '', '打死一只随从后可以再攻击（一回合最多五次）。', { after(G, me, t, k) { if (k && (me.f.kills = (me.f.kills || 0) + 1) < 5) me.atks = Math.max(0, me.atks - 1); } });
  M('luwu', 7, 4, 9, '盾', '盾。同一列的友方随从挨打少 1，自己也少 1。', { aura: 'guardCol' });
  M('zhulong', 8, 5, 7, '射', '射。登场：所有敌方随从受 2。每打死一只，攻击 +2。', { play(G, me) { for (const t of foeMins(G, me.side)) dmg(G, t, 2, me); }, after(G, me, t, k) { if (k) buff(G, me, 2, 0); } });
  M('jinwu', 8, 5, 5, '射', '射。登场：六个日随机砸向敌人，每个 1。你每打出一张随从牌，再砸一个。', { aura: 'sun', play(G, me) { suns(G, me, 6); } });
  M('kui', 7, 5, 6, '', '登场：晕住敌方前排所有随从。打晕着的随从伤害翻倍。', { play(G, me) { for (const t of foeMins(G, me.side).filter(m => m.cell < 3)) stun(G, t); }, boost: (G, me, t, n) => t.uid && t.st.stun ? n * 2 : n });
  M('leishou', 8, 5, 8, '', '友方随从每挨一次打，雷劈打它的那只 2。', { aura: 'thunder' });
  M('zhen', 7, 5, 5, '射', '射。登场：所有敌方随从上两层鸩毒。身上又有灼又有毒的，两样都多烧一半。', { aura: 'poisonFire', play(G, me) { for (const t of foeMins(G, me.side)) { poison(G, t, 2, me.side); } } });
  /* 法术：照山海经的事来。画借现成的异兽、首领 */
  S('s_dahan', 'feiyi', '大旱', 3, '所有敌方随从受 1，上一层灼。', { play(G, side) { for (const t of foeMins(G, side)) { dmg(G, t, 1, null, side); if (t.hp > 0) burn(G, t, 1, side); } } });
  S('s_dashui', 'huashe', '大水', 3, '冻住敌方一排（选一只，冻住它那一排）。', { tgt: 'foeMin', play(G, side, t) { for (const m of foeMins(G, side).filter(m => (m.cell < 3) === (t.cell < 3))) freeze(G, m); } });
  S('s_jingwei', 'jingwei', '精卫填海', 2, '抽两张牌。', { play(G, side) { draw(G, side, 2); } });
  S('s_xingtian', 'xingtian', '刑天舞干戚', 2, '一只友方随从攻击 +3、血 +1。', { tgt: 'allyMin', play(G, side, t) { buff(G, t, 3, 1); } });
  S('s_kuafu', 'kuafu', '夸父逐日', 0, '这回合符力 +2。', { play(G, side) { G.P[side].mana += 2; ev(G, { e: 'mana', s: side }); } });
  S('s_xirang', 'lili', '息壤', 2, '一只友方随从攻击 +1、血 +3。', { tgt: 'allyMin', play(G, side, t) { buff(G, t, 1, 3); } });
  S('s_butian', 'luanniao', '女娲补天', 6, '主将回 8，所有友方随从获得护。', { play(G, side) { healHero(G, side, 8); for (const t of allyMins(G, side)) give(G, t, 'shield'); } });
  S('s_sheri', 'jinwu', '后羿射日', 4, '消灭一只攻击不低于 5 的随从。', { tgt: 'anyMinAtk5', play(G, side, t) { kill(G, t); } });
  S('s_chushan', 'gonggong', '共工触山', 7, '消灭所有随从。', { play(G) { for (const s of [0, 1]) for (const t of allyMins(G, s)) kill(G, t); } });
  S('s_leize', 'leishou', '雷泽', 3, '随机三只敌方随从各受 2。', { play(G, side) { for (let i = 0; i < 3; i++) { const t = rand(G, foeMins(G, side).filter(m => m.hp > 0)); if (t) dmg(G, t, 2, null, side); } } });
  S('s_zhuzhao', 'zhulong', '烛照', 2, '对一只随从打 3。', { tgt: 'anyMin', play(G, side, t) { dmg(G, t, 3, null, side); } });
  S('s_zhenjiu', 'zhen', '鸩酒', 3, '一只敌方随从上三层鸩毒。', { tgt: 'foeMin', play(G, side, t) { poison(G, t, 3, side); } });
  S('s_kunlun', 'luwu', '昆仑玉', 1, '主将回 5。', { play(G, side) { healHero(G, side, 5); } });
  S('s_shanhaitu', 'dijiang', '山海图', 1, '从牌组里抽一张随从牌。', { play(G, side) { const P = G.P[side], i = P.deck.findIndex(c => C[c].kind === 'm'); if (i >= 0) { const [c] = P.deck.splice(i, 1); P.deck.unshift(c); draw(G, side, 1); } } });
  S('s_qiyin', 'xuangui', '契印', 2, '一只友方随从获得盾和护。', { tgt: 'allyMin', play(G, side, t) { give(G, t, 'taunt'); give(G, t, 'shield'); } });
  S('s_fenghuo', 'bifang', '烽火', 2, '对一只敌方随从打 2，上一层灼。', { tgt: 'foeMin', play(G, side, t) { dmg(G, t, 2, null, side); if (t.hp > 0) burn(G, t, 1, side); } });
  S('s_hanfeng', 'yuqiang', '寒风', 2, '对一个敌人打 2，冻住它。', { tgt: 'foeAny', play(G, side, t) { if (t.hero != null) hitHero(G, t.hero, 2, null, side); else { dmg(G, t, 2, null, side); if (t.hp > 0) freeze(G, t); } } });
  S('s_jinglei', 'kui', '惊雷', 4, '对一个敌人打 5。', { tgt: 'foeAny', play(G, side, t) { if (t.hero != null) hitHero(G, t.hero, 5, null, side); else dmg(G, t, 5, null, side); } });
  S('s_changfeng', 'zouwu', '长风', 3, '所有友方随从攻击 +1、血 +1。', { play(G, side) { for (const t of allyMins(G, side)) buff(G, t, 1, 1); } });
  S('s_yifu', 'fu', '一符', 0, '这回合符力 +1。', { play(G, side) { G.P[side].mana += 1; ev(G, { e: 'mana', s: side }); } });
  const SPELLS = Object.keys(C).filter(k => C[k].kind === 's' && k !== 's_yifu');

  /* ---------------- 妖物牌（冒险里电脑用）：照妖物的定位和这一章配数 ---------------- */
  const TYS = { dun: [.3, '盾'], zhan: [.5, ''], she: [.55, '射'], xi: [.55, '袭'], kong: [.45, ''], fu: [.4, ''] };
  function foeCard(k, cost, plus = 0) {
    const id = 'f_' + k + (plus ? '_' + plus : ''); if (C[id]) return id; const ty = KITS[k].ty, [ra, kw] = TYS[ty], b = 2 * cost - (kw === '射' || kw === '袭' ? 1 : 0) + plus;
    let atk = Math.max(1, Math.round(b * ra)), hp = Math.max(1, b - atk), txt = kw, hk = {};
    if (ty === 'kong' && cost >= 3) { txt = '登场：冻住随机一只敌方随从。'; hk.play = (G, me) => { const t = rand(G, foeMins(G, me.side)); if (t) freeze(G, t); }; hp = Math.max(1, hp - 1); }
    if (ty === 'fu') { txt = '每回合开始：随机一只友方随从回 2。'; hk.turn = (G, me) => { const t = rand(G, allyMins(G, me.side).filter(m => m.hp < m.maxhp)); if (t) heal(G, t, 2, me); }; }
    C[id] = Object.assign({ k: id, art: k, foe: 1, kind: 'm', cost, atk, hp, kw, txt: txt || '' }, hk); return id;
  }

  /* ---------------- 主将 ---------------- */
  // pw：主将技 [名字, 费, 目标, 说明, 做什么]；ult：大招 [名字, 说明, 做什么]
  const H = {
    qiongqi: { n: '穷奇', pw: ['爪', 2, 'anyMin', '对一只随从打 2；打死了，这回合还能再用一次。', (G, s, t) => { dmg(G, t, 2, null, s); if (t.hp <= 0) G.P[s].pwFree = 1; }], ult: ['凶噬', '受过伤的敌方随从各受 5。', (G, s) => { for (const t of foeMins(G, s)) if (t.hp < t.maxhp) dmg(G, t, 5, null, s); }] },
    kui: { n: '夔', pw: ['雷鼓', 2, 'foeMin', '对一只敌方随从打 1，晕住它。', (G, s, t) => { dmg(G, t, 1, null, s); if (t.hp > 0) stun(G, t); }], ult: ['风雨雷', '晕住所有敌方随从，各受 3。', (G, s) => { for (const t of foeMins(G, s)) { dmg(G, t, 3, null, s); if (t.hp > 0) stun(G, t); } }] },
    zhulong: { n: '烛龙', pw: ['烛照', 2, 'anyMin', '对一只随从打 1；打死了，主将怒气 +25。', (G, s, t) => { dmg(G, t, 1, null, s); if (t.hp <= 0) rage(G, s, 20); }], ult: ['瞑', '所有敌人（连主将）各受 2。', (G, s) => { for (const t of foeMins(G, s)) dmg(G, t, 2, null, s); hitHero(G, 1 - s, 2, null, s); }] },
    jinwu: { n: '金乌', pw: ['分日', 2, null, '两个日随机砸向敌人，各 1。', (G, s) => suns(G, { side: s }, 2)], ult: ['十日并出', '八个日随机砸向敌人，各 1。', (G, s) => suns(G, { side: s }, 8)] },
    leishou: { n: '雷兽', pw: ['鸣鼓', 2, 'allyMin', '一只友方随从攻击 +1、血 +2，到你下回合开始前谁打它谁挨 2。', (G, s, t) => { buff(G, t, 1, 2); t.f.drum = 1; }], ult: ['雷泽', '所有敌方随从各受 3；你的随从到下回合开始前谁打谁挨 2。', (G, s) => { for (const t of foeMins(G, s)) dmg(G, t, 3, null, s); for (const t of allyMins(G, s)) t.f.drum = 1; }] },
    zhurong: { n: '祝融', pw: ['燎', 2, 'foeMin', '一只敌方随从上两层灼。', (G, s, t) => burn(G, t, 2, s)], ult: ['离火', '敌方随从身上的灼按层数一口气烧完（每层 2），火不灭。', (G, s) => { for (const t of foeMins(G, s)) if (t.st.burn) dmg(G, t, t.st.burn * 2, null, s, 'boom'); }] },
    yinglong: { n: '应龙', pw: ['水', 2, 'foeAny', '对一个敌人打 1；是随从的话冻住它。', (G, s, t) => { if (t.hero != null) hitHero(G, t.hero, 1, null, s); else { dmg(G, t, 1, null, s); if (t.hp > 0) freeze(G, t); } }], ult: ['大雨', '所有敌方随从各受 3、冻住；本来就冻住的再多受 2。', (G, s) => { for (const t of foeMins(G, s)) { const was = t.st.frz; dmg(G, t, was ? 5 : 3, null, s); if (t.hp > 0) freeze(G, t); } }] },
    // 冒险里的首领
    huahuai: { n: '猾褢', boss: 1, hp: 22, pw: ['钻地', 2, 'foeBack', '对一只敌方后排随从打 2。', (G, s, t) => dmg(G, t, 2, null, s)], ult: ['大繇', '所有敌方随从各受 1、攻击 -1。', (G, s) => { for (const t of foeMins(G, s)) { dmg(G, t, 1, null, s); if (t.hp > 0) buff(G, t, -1, 0); } }] },
    gu: { n: '鼓', boss: 1, hp: 27, pw: ['赤喙', 2, 'foeAny', '对一个敌人打 1，是随从的话上一层灼。', (G, s, t) => { if (t.hero != null) hitHero(G, t.hero, 1, null, s); else { dmg(G, t, 1, null, s); if (t.hp > 0) burn(G, t, 1, s); } }], ult: ['大旱', '所有敌方随从各上两层灼。', (G, s) => { for (const t of foeMins(G, s)) burn(G, t, 2, s); }] },
    paoxiao: { n: '狍鸮', boss: 1, hp: 24, pw: ['虎齿', 2, 'anyMin', '对一只随从打 1，主将回 2。', (G, s, t) => { dmg(G, t, 1, null, s); healHero(G, s, 2); }], ult: ['吞', '消灭血最少的那只敌方随从，主将回 6。', (G, s) => { const t = lowOf(foeMins(G, s)); if (t) kill(G, t); healHero(G, s, 6); }] },
    fei: { n: '蜚', boss: 1, hp: 29, pw: ['疫气', 2, 'foeMin', '一只敌方随从和它同一排的都染一层疫。', (G, s, t) => { for (const m of foeMins(G, s).filter(m => (m.cell < 3) === (t.cell < 3))) plague(G, m, 1); }], ult: ['行水则竭', '所有敌方随从各染两层疫、攻击 -1。', (G, s) => { for (const t of foeMins(G, s)) { plague(G, t, 2); buff(G, t, -1, 0); } }] },
    jiaochong: { n: '骄虫', boss: 1, hp: 24, pw: ['蜂群', 2, null, '随机螫两下，各 1，螫到的随从染疫。', (G, s) => { for (let i = 0; i < 2; i++) { const t = rand(G, foeMins(G, s).filter(m => m.hp > 0).concat([{ hero: 1 - s }])); if (!t) continue; if (t.hero != null) hitHero(G, t.hero, 1, null, s); else { dmg(G, t, 1, null, s); if (t.hp > 0) plague(G, t, 1); } } }], ult: ['蜂蜜之庐', '所有敌方随从各受 2，后排的晕住。', (G, s) => { for (const t of foeMins(G, s)) { dmg(G, t, 2, null, s); if (t.hp > 0 && t.cell > 2) stun(G, t); } }] },
  };
  const HEROES = ['qiongqi', 'kui', 'zhulong', 'jinwu', 'leishou', 'zhurong', 'yinglong'];

  /* ---------------- 入门牌组：每个主将一副，照它那一套流派配 ---------------- */
  const D = (...L) => L.flatMap(x => Array.isArray(x) ? Array(x[1]).fill(x[0]) : [x]);
  const STARTER = {
    qiongqi: D(['xingxing', 2], ['tiangou', 2], ['dangkang', 2], ['zhuyan', 2], ['feiyi', 2], ['suanyu', 2], ['gudiao', 2], ['wenyao', 1], 'qiongqi', ['s_xingtian', 2], ['s_zhuzhao', 2]),
    kui: D(['guanguan', 2], ['lili', 2], ['xuangui', 2], ['zhuyan', 2], ['suanyu', 2], ['jiuwei', 2], ['mengji', 2], 'kui', ['s_jinglei', 2], ['s_hanfeng', 2], 's_xingtian'),
    zhulong: D(['jufu', 2], ['quru', 2], ['xuangui', 2], ['dangkang', 2], ['zhuyan', 2], ['wenyao', 2], ['jiliang', 2], 'zhulong', ['s_dahan', 2], ['s_leize', 2], 's_jingwei'),
    jinwu: D(['manman', 2], ['tiangou', 2], ['dangkang', 2], ['xuangui', 2], ['zhuyan', 2], ['feiyi', 2], ['suanyu', 2], 'jinwu', ['s_jingwei', 2], ['s_zhuzhao', 2], 's_kunlun'),
    leishou: D(['conglong', 2], ['haozhi', 2], ['dangkang', 2], ['wuluo', 2], ['suanyu', 2], ['jiuwei', 2], ['lushu', 2], 'leishou', ['s_qiyin', 2], ['s_xirang', 2], 's_kunlun'),
    zhurong: D(['quru', 2], ['menghuai', 2], ['dangkang', 2], ['xuangui', 2], ['bifang', 2], ['feiyi', 2], 'zhen', ['zhuyan', 2], ['s_fenghuo', 2], ['s_dahan', 2], 's_zhenjiu'),
    yinglong: D(['shuima', 2], ['hujiao', 2], ['xuangui', 2], ['huashe', 2], ['mengji', 2], ['dangkang', 2], ['jimeng', 2], 'yinglong', 's_dashui', ['s_hanfeng', 2], ['s_zhuzhao', 2]),
  };

  /* ---------------- 山海冒险：前五章，首领当主将、带那一章的妖物 ---------------- */
  function bossDeck(ci) {
    const Ch = CH3[ci], L = [], mons = Ch.mons.slice(0, 7), up = [0, 0, 1, 1, 1][ci] ?? 1, costs = [1, 2, 2, 3, 3, 4, 5].map(c => Math.min(7, c + up));
    mons.forEach((k, i) => { const id = foeCard(k, costs[i] || 3, up); L.push(id, id); });
    if (Ch.elite) { const e = foeCard(Ch.elite, 5, 1 + up); L.push(e, e); }
    L.push(foeCard(Ch.boss, 7, 2 + up));
    const sp = [['s_zhuzhao', 's_dahan', 's_kunlun'], ['s_fenghuo', 's_dahan', 's_kunlun'], ['s_xirang', 's_kunlun', 's_zhuzhao'], ['s_leize', 's_hanfeng', 's_kunlun'], ['s_leize', 's_jinglei', 's_dashui']][ci] || ['s_zhuzhao', 's_kunlun', 's_jingwei'];
    return L.concat(sp).slice(0, 20);
  }
  const ADV = [0, 1, 2, 3, 4].map(ci => ({ ci, boss: CH3[ci].boss }));

  /* ---------------- 状态的小工具 ---------------- */
  const ev = (G, e) => { G.ev.push(e); };
  const R = G => { G.rs = (G.rs * 1664525 + 1013904223) >>> 0; return G.rs / 4294967296; };
  const rand = (G, L) => L.length ? L[Math.floor(R(G) * L.length)] : null;
  const mins = (G, s) => G.P[s].board.filter(Boolean);
  const allyMins = (G, s) => mins(G, s);
  const foeMins = (G, s) => mins(G, 1 - s);
  const topAtk = L => L.length ? L.reduce((a, b) => b.atk > a.atk ? b : a) : null;
  const lowOf = L => L.length ? L.reduce((a, b) => b.hp < a.hp ? b : a) : null;
  const lowAlly = (G, s) => { const L = allyMins(G, s).filter(m => m.hp < m.maxhp); return L.length ? L.reduce((a, b) => b.hp / b.maxhp < a.hp / a.maxhp ? b : a) : null; };
  const auraOn = (G, s, a) => mins(G, s).some(m => C[m.cid].aura === a);
  const kwOf = s => ({ taunt: /盾/.test(s), shield: /护/.test(s), rush: /袭/.test(s), ranged: /射/.test(s), thorn: +((s.match(/刺(\d)/) || [])[1] || 0), ward: +((s.match(/免(\d)/) || [])[1] || 0), wind: /风/.test(s), triple: /三/.test(s) });
  function give(G, m, k) { m.kw[k] = true; ev(G, { e: 'kw', u: m.uid, k }); }
  function buff(G, m, a, h) { m.atk = Math.max(0, m.atk + a); if (h) { m.maxhp += h; m.hp += h; } ev(G, { e: 'buff', u: m.uid, atk: m.atk, hp: m.hp, a, h }); }
  function heal(G, m, n) { if (!m || m.hp <= 0) return; const v = Math.min(n, m.maxhp - m.hp); if (v <= 0) return; m.hp += v; ev(G, { e: 'heal', u: m.uid, v, hp: m.hp }); }
  function healHero(G, s, n) { const P = G.P[s], v = Math.min(n, P.maxhp - P.hp); if (v <= 0) return; P.hp += v; ev(G, { e: 'heal', hero: s, v, hp: P.hp }); }
  function rage(G, s, n) { const P = G.P[s]; P.rage = Math.min(100, P.rage + n); ev(G, { e: 'rage', s, v: P.rage }); }
  function resist(G, m) { if (m.kw.ward > 0) { m.kw.ward--; ev(G, { e: 'resist', u: m.uid }); return true; } return false; }
  function freeze(G, m) { if (!m || m.hp <= 0 || resist(G, m)) return; m.st.frz = 1; ev(G, { e: 'st', u: m.uid, k: 'frz', on: 1 }); }
  function stun(G, m) { if (!m || m.hp <= 0 || resist(G, m)) return; m.st.stun = 1; ev(G, { e: 'st', u: m.uid, k: 'stun', on: 1 }); }
  function burn(G, m, n, by) { if (!m || m.hp <= 0) return; const cap = auraOn(G, by, 'fire') ? 6 : 3; m.st.burn = Math.min(cap, (m.st.burn || 0) + n); m.f.burnBy = by; ev(G, { e: 'st', u: m.uid, k: 'burn', on: 1, n: m.st.burn }); }
  function poison(G, m, n) { if (!m || m.hp <= 0) return; if (auraOn(G, m.side, 'noPoison')) { ev(G, { e: 'resist', u: m.uid }); return; } m.st.du = Math.min(5, (m.st.du || 0) + n); ev(G, { e: 'st', u: m.uid, k: 'du', on: 1, n: m.st.du }); }
  function plague(G, m, n) { if (!m || m.hp <= 0) return; if (auraOn(G, m.side, 'noPoison')) { ev(G, { e: 'resist', u: m.uid }); return; } m.st.psn = Math.min(4, (m.st.psn || 0) + n); ev(G, { e: 'st', u: m.uid, k: 'psn', on: 1, n: m.st.psn }); }
  function cleanse(G, m) { for (const k of ['burn', 'du', 'psn', 'frz', 'stun', 'brk']) if (m.st[k]) { m.st[k] = 0; ev(G, { e: 'st', u: m.uid, k, on: 0 }); } }
  function charm(G, m, s) { const P0 = G.P[m.side], P1 = G.P[s], cell = P1.board.indexOf(null); if (cell < 0) return; P0.board[m.cell] = null; m.f.home = [m.side, m.cell]; m.side = s; m.cell = cell; P1.board[cell] = m; m.sick = false; m.atks = 0; ev(G, { e: 'move', u: m.uid, s, cell }); }
  function kill(G, m) { if (!m || m.hp <= 0) return; m.hp = 0; ev(G, { e: 'hit', u: m.uid, v: 0, hp: 0, kill: 1 }); }
  // 打随从：护挡一次；破多 1；陆吾、开明兽少 1；雷兽、鸣鼓还手
  function dmg(G, m, n, src, side, kind) {
    if (!m || m.hp <= 0 || n <= 0) return 0;
    if (m.kw.shield) { m.kw.shield = false; ev(G, { e: 'shield', u: m.uid }); return 0; }
    if (m.st.brk) n += 1;
    const P = G.P[m.side]; if (mins(G, m.side).some(o => C[o.cid].aura === 'guardCol' && (o === m || o.cell % 3 === m.cell % 3))) n -= 1; if (m.cell > 2 && auraOn(G, m.side, 'guardBack')) n -= 1;
    n = Math.max(0, n); if (!n) { ev(G, { e: 'hit', u: m.uid, v: 0, hp: m.hp }); return 0; }
    m.hp -= n; ev(G, { e: 'hit', u: m.uid, v: n, hp: m.hp, k: kind });
    const s = src ? src.side : side; if (s != null && s !== m.side) rage(G, s, n * 2);
    return n;
  }
  function hitHero(G, s, n, src, side) { const P = G.P[s]; if (n <= 0) return; P.hp -= n; ev(G, { e: 'hit', hero: s, v: n, hp: P.hp }); const a = src ? src.side : side; if (a != null && a !== s) rage(G, a, n * 2); if (P.hp <= 0 && G.over == null) { G.over = 1 - s; ev(G, { e: 'over', win: 1 - s }); } }
  function suns(G, me, n) { for (let i = 0; i < n; i++) { const L = foeMins(G, me.side).filter(m => m.hp > 0).concat([{ hero: 1 - me.side }]), t = rand(G, L); ev(G, { e: 'sun', a: me.uid, t: t.hero != null ? { hero: t.hero } : { u: t.uid } }); if (t.hero != null) hitHero(G, t.hero, 1, me); else dmg(G, t, 1, me); } }
  function reviveOne(G, s, full, not) { const P = G.P[s], cell = P.board.findIndex((x, i) => !x && i < 6); const k = [...P.dead].reverse().find(c => c !== not); if (cell < 0 || !k) return; P.dead.splice(P.dead.lastIndexOf(k), 1); const m = summon(G, s, k, cell); if (!full) m.hp = Math.ceil(m.maxhp / 2); ev(G, { e: 'revive', u: m.uid, hp: m.hp }); }
  function summon(G, s, cid, cell) { const c = C[cid], m = { uid: ++G.seq, cid, k: c.art || c.k, side: s, cell, atk: c.atk, hp: c.hp, maxhp: c.hp, kw: kwOf(c.kw), st: {}, f: {}, sick: true, atks: 0 }; G.P[s].board[cell] = m; ev(G, { e: 'summon', u: m.uid, s, cell, cid, atk: m.atk, hp: m.hp }); return m; }
  function draw(G, s, n = 1) { const P = G.P[s]; for (let i = 0; i < n; i++) { if (!P.deck.length) { P.fat++; ev(G, { e: 'fatigue', s, n: P.fat }); hitHero(G, s, P.fat); continue; } const c = P.deck.shift(); if (P.hand.length >= 8) { ev(G, { e: 'burnCard', s, cid: c }); continue; } P.hand.push(c); ev(G, { e: 'draw', s, cid: c }); } }
  // 结算倒下的：毕方的火蔓延、凤皇倒下、乘黄记下第一只、怒气
  function deaths(G) {
    for (let guard = 0; guard < 20; guard++) {
      const dead = []; for (const s of [0, 1]) for (const m of G.P[s].board) if (m && m.hp <= 0) dead.push(m); if (!dead.length) return;
      for (const m of dead) {
        const P = G.P[m.side]; P.board[m.cell] = null; ev(G, { e: 'die', u: m.uid }); if (!C[m.cid].token) P.dead.push(m.cid); rage(G, m.side, 10);
        if (m.st.burn && auraOn(G, 1 - m.side, 'spread')) for (const o of mins(G, m.side).filter(o => (o.cell < 3) === (m.cell < 3))) burn(G, o, 1, 1 - m.side);
        if (auraOn(G, m.side, 'revive') && !P.revived) { P.revived = 1; P.pend = m.cid; }
        if (C[m.cid].death) C[m.cid].death(G, m);
      }
    }
  }

  /* ---------------- 回合 ---------------- */
  function newGame(o) {
    // o: { heroes: [h0, h1], decks: [[cid…], [cid…]], seed, first }
    const G = { t: 0, cur: o.first || 0, over: null, seq: 0, ev: [], rs: (o.seed || 1) >>> 0, P: [0, 1].map(s => { const h = H[o.heroes[s]]; return { hero: o.heroes[s], hp: h.hp || 25, maxhp: h.hp || 25, mana: 0, max: 0, deck: o.decks[s].slice(), hand: [], board: [null, null, null, null, null, null], pw: 0, pwFree: 0, rage: 0, fat: 0, dead: [], ai: !!(o.ai && o.ai[s]) }; }) };
    for (const P of G.P) for (let i = P.deck.length - 1; i > 0; i--) { const j = Math.floor(R(G) * (i + 1)); [P.deck[i], P.deck[j]] = [P.deck[j], P.deck[i]]; }
    draw(G, G.cur, 3); draw(G, 1 - G.cur, 4); G.P[1 - G.cur].hand.push('s_yifu');
    startTurn(G); return G;
  }
  function startTurn(G) {
    const s = G.cur, P = G.P[s]; G.t++; P.max = Math.min(10, P.max + 1); P.mana = P.max; P.pw = 0; P.pwFree = 0; ev(G, { e: 'turn', s, t: G.t, mana: P.mana });
    for (const m of mins(G, s)) { m.sick = false; m.atks = 0; m.f.kills = 0; m.f.drum = 0; }
    if (P.pend) { const k = P.pend; P.pend = null; const cell = P.board.indexOf(null); if (cell >= 0) { const i = P.dead.lastIndexOf(k); if (i >= 0) P.dead.splice(i, 1); const m = summon(G, s, k, cell); m.hp = Math.ceil(m.maxhp / 2); ev(G, { e: 'revive', u: m.uid, hp: m.hp }); } }
    // 灼、鸩毒、疫
    for (const m of mins(G, s)) {
      const both = m.st.burn && m.st.du && (auraOn(G, 1 - s, 'poisonFire'));
      if (m.st.burn) { const n = Math.ceil(m.st.burn * (both ? 1.5 : 1)); dmg(G, m, n, null, 1 - s, 'burn'); if (!auraOn(G, 1 - s, 'fire')) { m.st.burn--; if (!m.st.burn) ev(G, { e: 'st', u: m.uid, k: 'burn', on: 0 }); else ev(G, { e: 'st', u: m.uid, k: 'burn', on: 1, n: m.st.burn }); } }
      if (m.hp > 0 && m.st.du) { const n = Math.ceil((m.st.du + Math.floor((m.maxhp - m.hp) / 2)) * (both ? 1.5 : 1)); dmg(G, m, n, null, 1 - s, 'du'); }
      if (m.hp > 0 && m.st.psn) dmg(G, m, m.st.psn, null, 1 - s, 'psn');
    }
    deaths(G); if (G.over != null) return;
    draw(G, s, 1); if (G.over != null) return;
    for (const m of mins(G, s)) if (m.hp > 0 && C[m.cid].turn) { C[m.cid].turn(G, m); deaths(G); if (G.over != null) return; }
  }
  function endTurn(G) {
    if (G.over != null) return; const s = G.cur, P = G.P[s];
    for (const m of mins(G, s)) { if (m.st.frz) { m.st.frz = 0; ev(G, { e: 'st', u: m.uid, k: 'frz', on: 0 }); } if (m.st.stun) { m.st.stun = 0; ev(G, { e: 'st', u: m.uid, k: 'stun', on: 0 }); } }
    // 魅惑来的还回去
    for (const m of mins(G, s)) if (m.f.home) { const [hs, hc] = m.f.home; m.f.home = null; P.board[m.cell] = null; const B = G.P[hs].board, cell = B[hc] ? B.indexOf(null) : hc; if (cell < 0) { ev(G, { e: 'die', u: m.uid }); continue; } m.side = hs; m.cell = cell; B[cell] = m; ev(G, { e: 'move', u: m.uid, s: hs, cell }); }
    ev(G, { e: 'end', s }); G.cur = 1 - s; startTurn(G);
  }

  /* ---------------- 能做什么 ---------------- */
  const tauntsOf = (G, s) => mins(G, s).filter(m => m.kw.taunt);
  const frontOf = (G, s) => mins(G, s).filter(m => m.cell < 3);
  // 这只随从能打谁：[{u}|{hero}]
  function attackTargets(G, m) {
    if (!m || m.side !== G.cur || m.atk <= 0 || m.st.frz || m.st.stun) return [];
    const maxA = m.kw.triple ? 1 : m.kw.wind ? 2 : 1; if (m.atks >= maxA) return [];
    if (m.sick && !m.kw.rush) return [];
    const o = 1 - m.side, T = tauntsOf(G, o); if (T.length) return T.map(t => ({ u: t.uid }));
    const all = mins(G, o), fr = frontOf(G, o), out = [];
    if (m.kw.ranged) { for (const t of all) out.push({ u: t.uid }); if (!m.sick) out.push({ hero: o }); return out; }
    if (m.kw.rush) { for (const t of all) out.push({ u: t.uid }); if (!m.sick) out.push({ hero: o }); return out; }
    for (const t of (fr.length ? fr : all)) out.push({ u: t.uid }); out.push({ hero: o }); return out;
  }
  // 牌、主将技要的目标
  function targetsFor(G, s, kind) {
    const o = 1 - s; if (!kind) return null;
    const F = mins(G, o), A = mins(G, s);
    switch (kind) {
      case 'foeMin': return F.map(t => ({ u: t.uid }));
      case 'foeMinAtk3': return F.filter(t => t.atk <= 3).map(t => ({ u: t.uid }));
      case 'foeFront': return F.filter(t => t.cell < 3).map(t => ({ u: t.uid }));
      case 'foeBack': { const b = F.filter(t => t.cell > 2); return (b.length ? b : F).map(t => ({ u: t.uid })); }
      case 'foeAny': return F.map(t => ({ u: t.uid })).concat([{ hero: o }]);
      case 'allyMin': return A.map(t => ({ u: t.uid }));
      case 'anyMin': return F.concat(A).map(t => ({ u: t.uid }));
      case 'anyMinAtk5': return F.concat(A).filter(t => t.atk >= 5).map(t => ({ u: t.uid }));
    }
    return [];
  }
  const byUid = (G, u) => { for (const s of [0, 1]) for (const m of G.P[s].board) if (m && m.uid === u) return m; return null; };
  const resolveT = (G, t) => !t ? null : t.hero != null ? { hero: t.hero } : byUid(G, t.u);
  const pwCost = G => H[G.P[G.cur].hero].pw[1];
  function canPlay(G, i) { const P = G.P[G.cur], c = C[P.hand[i]]; if (!c || c.cost > P.mana) return false; if (c.kind === 'm') return P.board.includes(null); if (c.tgt) return targetsFor(G, G.cur, c.tgt).length > 0; return true; }
  function canPower(G) { const P = G.P[G.cur], pw = H[P.hero].pw; if (P.pw && !P.pwFree) return false; if (pw[1] > P.mana) return false; return !pw[2] || targetsFor(G, G.cur, pw[2]).length > 0; }
  const canUlt = G => G.P[G.cur].rage >= 100;

  /* ---------------- 动作 ---------------- */
  // a: {t:'play', i, cell, tg} {t:'atk', u, tg} {t:'pw', tg} {t:'ult'} {t:'end'}
  function act(G, a) {
    if (G.over != null) return false; const s = G.cur, P = G.P[s];
    if (a.t === 'end') { endTurn(G); return true; }
    if (a.t === 'play') {
      if (!canPlay(G, a.i)) return false; const cid = P.hand[a.i], c = C[cid];
      if (c.kind === 'm') { if (P.board[a.cell] !== null || a.cell == null) return false; }
      let tg = null; if (c.tgt) { const L = targetsFor(G, s, c.tgt); if (L.length) { if (!a.tg || !L.some(x => (x.u && x.u === a.tg.u) || (x.hero != null && x.hero === a.tg.hero))) { if (c.kind === 's') return false; } else tg = resolveT(G, a.tg); } }
      P.mana -= c.cost; P.hand.splice(a.i, 1); ev(G, { e: 'play', s, cid, i: a.i, tg: a.tg || null });
      if (c.kind === 'm') { const m = summon(G, s, cid, a.cell); if (c.play) c.play(G, m, tg); if (cid !== 'jinwu') for (const j of mins(G, s)) if (j !== m && C[j.cid].aura === 'sun') suns(G, j, 1); }
      else { c.play(G, s, tg); for (const j of mins(G, s)) if (C[j.cid].aura === 'spellAtk') buff(G, j, 1, 0); }
      deaths(G); return true;
    }
    if (a.t === 'pw') {
      if (!canPower(G)) return false; const pw = H[P.hero].pw; let tg = null;
      if (pw[2]) { const L = targetsFor(G, s, pw[2]); if (!a.tg || !L.some(x => (x.u && x.u === a.tg.u) || (x.hero != null && x.hero === a.tg.hero))) return false; tg = resolveT(G, a.tg); }
      P.mana -= pw[1]; if (P.pwFree) P.pwFree = 0; else P.pw = 1; ev(G, { e: 'power', s, tg: a.tg || null }); pw[4](G, s, tg); deaths(G); return true;
    }
    if (a.t === 'ult') { if (!canUlt(G)) return false; P.rage = 0; ev(G, { e: 'ult', s }); H[P.hero].ult[2](G, s); deaths(G); return true; }
    if (a.t === 'atk') {
      const m = byUid(G, a.u); const L = attackTargets(G, m); if (!L.some(x => (x.u && x.u === a.tg.u) || (x.hero != null && x.hero === a.tg.hero))) return false;
      const t = resolveT(G, a.tg); m.atks++; ev(G, { e: 'attack', a: m.uid, tg: a.tg });
      const hits = m.kw.triple ? 3 : 1;
      for (let h = 0; h < hits; h++) {
        if (t.hero != null) { let n = m.atk; if (C[m.cid].boost) n = C[m.cid].boost(G, m, t, n); hitHero(G, t.hero, n, m); if (G.over != null) return true; continue; }
        if (t.hp <= 0) break;
        let n = m.atk; if (C[m.cid].boost) n = C[m.cid].boost(G, m, t, n);
        dmg(G, t, n, m);
        // 还手：对面是射才还手打射；刺、鸣鼓、雷兽
        if (h === 0) {
          if (!m.kw.ranged || t.kw.ranged) { if (t.atk > 0) dmg(G, m, t.atk, t); }
          if (t.kw.thorn) dmg(G, m, t.kw.thorn, t);
          if (t.f.drum) dmg(G, m, 2, t);
          if (auraOn(G, t.side, 'thunder')) { ev(G, { e: 'bolt', s: t.side, u: m.uid }); dmg(G, m, 2, null, t.side); }
        }
      }
      m.f.hit = 1; const killed = t.hero == null && t.hp <= 0;
      if (C[m.cid].after && m.hp > 0) C[m.cid].after(G, m, t, killed);
      deaths(G); return true;
    }
    return false;
  }

  /* ---------------- 电脑：每一步把能做的都试一遍，挑局面分最高的 ---------------- */
  function legal(G) {
    const s = G.cur, P = G.P[s], out = [], cells = P.board.map((x, i) => x ? -1 : i).filter(i => i >= 0);
    P.hand.forEach((cid, i) => { if (!canPlay(G, i)) return; const c = C[cid], T = c.tgt ? targetsFor(G, s, c.tgt) : [null];
      const cs = c.kind === 'm' ? pickCells(c, cells) : [null]; for (const cell of cs) for (const tg of (T.length ? T : [null])) out.push({ t: 'play', i, cell, tg }); });
    for (const m of mins(G, s)) for (const tg of attackTargets(G, m)) out.push({ t: 'atk', u: m.uid, tg });
    if (canPower(G)) { const pw = H[P.hero].pw; const T = pw[2] ? targetsFor(G, s, pw[2]) : [null]; for (const tg of T) out.push({ t: 'pw', tg }); }
    if (canUlt(G)) out.push({ t: 'ult' });
    return out;
  }
  // 放哪儿：盾和近身的放前排、射和怕死的放后排；每种只试两个格子，省得试太多
  function pickCells(c, cells) { const kw = c.kw || '', back = /射/.test(kw) || (!/盾/.test(kw) && c.hp <= 2); const pref = cells.slice().sort((a, b) => ((a > 2) === back ? 0 : 1) - ((b > 2) === back ? 0 : 1) || Math.abs(a % 3 - 1) - Math.abs(b % 3 - 1)); return pref.slice(0, 2); }
  function mval(m) { const c = C[m.cid]; let v = m.atk * 1.1 + m.hp * .9 + (m.kw.taunt ? 1.5 : 0) + (m.kw.shield ? m.atk * .6 + 1 : 0) + (m.kw.ranged ? .8 : 0) + (c.turn || c.aura ? c.cost * .35 : 0); if (m.st.frz || m.st.stun) v -= m.atk * .5; v -= (m.st.burn || 0) * .8 + (m.st.du || 0) * 1.2 + (m.st.psn || 0) * .8; return Math.max(.2, v); }
  function score(G, s) {
    if (G.over != null) return G.over === s ? 1e6 : -1e6;
    const me = G.P[s], op = G.P[1 - s]; let v = 0;
    for (const m of me.board) if (m) v += mval(m); for (const m of op.board) if (m) v -= mval(m);
    v += me.hp * .45 - op.hp * (op.hp < 12 ? .9 : .55) + me.hand.length * .5 - op.hand.length * .3 + (me.rage - op.rage) * .04;
    return v;
  }
  function aiStep(G) {
    const s = G.cur, base = score(G, s), L = legal(G); let best = null, bv = base + .15;
    for (const a of L) { const H2 = structuredClone(G); H2.ev = []; if (!act(H2, a)) continue; const v = score(H2, s); if (v > bv) { bv = v; best = a; } }
    return best || { t: 'end' };
  }

  // 「我的牌组」：照手里有的式神，给一个主将自动配 20 张（这一套的队友先放，凡灵两张、仙神一张，法术补齐）
  function myDeck(hero, own) {
    const P = PRESETS.find(p => p.god === hero), mates = P ? P.team.map(t => t.k) : [], L = [];
    const has = k => C[k] && C[k].kind === 'm' && own[k];
    const pool = Object.keys(C).filter(has).sort((a, b) => (mates.includes(b) - mates.includes(a)) || (BK[b].r - BK[a].r) || (C[a].cost - C[b].cost));
    for (const k of pool) { const n = BK[k].r >= 2 ? 1 : 2; for (let i = 0; i < n && L.length < 16; i++) L.push(k); }
    const sp = STARTER[hero].filter(c => C[c].kind === 's'); for (const c of sp) if (L.length < 20) L.push(c);
    for (const c of SPELLS) for (let i = 0; i < 2 && L.length < 20; i++) L.push(c);
    return L.slice(0, 20);
  }

  return { C, H, HEROES, STARTER, ADV, bossDeck, newGame, act, legal, aiStep, attackTargets, targetsFor, canPlay, canPower, canUlt, byUid, score, myDeck, SPELLS, foeCard };
})();
