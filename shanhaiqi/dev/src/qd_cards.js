/* ================= 契斗第二版：卡 =================
   185 只（式神 63 + 妖物 122）分给八个职业和公共；第一批做火正、雨师、鼓师、武将四个职业和公共的。
   第二批职业（日官、巫、射师、驭兽）的随从先只记在 QD_CLS_OF 里，还没有数值，冒险首领的牌组里临时用自动配的。
   品级：凡品、杂兵 = 普通；灵品 = 稀有；仙品、精英 = 史诗；神品、首领、流派核心 = 传说（一副只能带一张）。 */
const QD_CLS_OF = {
  huo: 'zhurong bifang feiyi conglong quru qiezhi huoshu mingshe chishu kuangniao wuhui yanhuo jiufeng gu',
  yu: 'yinglong huashe fuzhu shuima hujiao heluo changyou mengji yuqiang jimeng heyu shengyu jiaolong lingyu yushiqie bingyi gonggong',
  gu: 'kui leishou leishen wuluo haozhi lili jufu shusi ousi zhunv shijing shenmu qinchong xiaoyang xiageng',
  wu: 'qiongqi xingtian chiyou zaochi rushou zhuyan bo juru tianquan weichen tulou zhangfu yibi xiniu si',
  ri: 'jinwu zhulong kuafu nvchou luanniao yingzhao yiniao wucainiao yumin danghu yanwei',
  wux: 'zhen xiangliu fei suanyu kaiming wupeng yufu guiguo shirou shebishi jubishi yishu zhanggui fushe dafeng jiangshi zhiren baigu guiya shuigui jiaochong',
  she: 'erfu luoluo mafu tiangou zheng gudiao jiao xuanbao xiaoyuan qigong shuniao changbi yimu yelang huangou',
  shou: 'bashe paoxiao huahuai zouwu chenghuang jiliang tianma lushu lei manman biyi congcong feishu menghuai qiongqiong maoma jingjing',
};
(() => {
  const { def, E, C, BOSS } = QD;
  const { live, hero, isH, adj, burn, freeze, stun, dmg, sdmg, heal, armor, buff, destroy, draw, drawWhere, summon, weapon, drum, thunder, give, pick, charm, silence, deaths, ev } = E;
  const foe = (G, s) => live(G, 1 - s), own = (G, s) => live(G, s);
  const lowest = L => L.reduce((a, b) => !a || b.hp < a.hp ? b : a, null);
  const topAtk = (G, L) => L.reduce((a, b) => !a || E.atkOf(G, b) > E.atkOf(G, a) ? b : a, null);
  const cleanse = (G, m) => { if (!m) return; for (const k of ['burn', 'frz', 'stun', 'psn', 'brk']) m.st[k] = 0; ev(G, { e: 'cleanse', u: m.uid }); };
  const { m: M, s: S, w: W, tok: T } = def;
  const N = 'n';

  /* ---------- 不进牌组的 ---------- */
  S('qd_fu', N, 0, 'icon:fu', '一符', 0, '这回合符力 +1。', null, (G, s) => { G.P[s].mana = Math.min(10, G.P[s].mana + 1); }, { collect: false });
  T('tk_wall', 'conglong', '火墙', 0, 3, '盾', '盾。谁打它，谁上一层灼。', { attacked: (G, me, a) => burn(G, a, 1) });
  T('tk_fish', 'heluo', '鱼身', 1, 1, '');
  T('tk_drum', 'lili', '鼓手', 2, 4, '', '每回合开始：鼓点 +1。', { start: (G, s) => drum(G, s, 1) });
  T('tk_xirang', 'shijing', '息壤', 0, 5, '盾', '盾。');
  T('tk_fox', 'jiuwei', '狐火', 1, 1, '');
  W('tk_ge', N, 0, 'tianquan', '戈', 0, 2, 2, '', { collect: false });
  W('tk_wubing', N, 0, 'chiyou', '五兵', 0, 5, 3, '', { collect: false });

  /* ================= 火正：灼叠层，最后一口气引爆 ================= */
  M('quru', 'huo', 0, 1, 1, 3, '', '登场：一个敌方随从上一层灼。', { tgt: 'em', play: (G, s, me, t) => burn(G, t, 1) });
  M('huoshu', 'huo', 0, 1, 2, 1, '', '回响：随机一个敌方随从上一层灼。', { death: (G, s) => burn(G, pick(G, foe(G, s)), 1) });
  M('conglong', 'huo', 0, 2, 1, 4, '盾', '盾。谁打它，谁上一层灼。', { attacked: (G, me, a) => burn(G, a, 1) });
  M('chishu', 'huo', 0, 2, 2, 3, '', '登场：一个敌方随从上两层灼。', { tgt: 'em', play: (G, s, me, t) => burn(G, t, 2) });
  M('qiezhi', 'huo', 1, 2, 2, 3, '', '登场：对面的觉醒推迟一回合（还没放才算）。', { play: (G, s) => { const O = G.P[1 - s]; if (!O.aw) { O.delay = (O.delay || 0) + 1; ev(G, { e: 'awDelay', s: 1 - s }); } } });
  M('feiyi', 'huo', 1, 3, 2, 3, '', '登场：对面所有随从上一层灼。', { play: (G, s) => foe(G, s).forEach(m => burn(G, m, 1)), val: 1 });
  M('bifang', 'huo', 1, 3, 3, 3, '射', '射。每有带灼的敌方随从倒下：火蔓延到它两边的随从。', { aura: { spread: 1 }, val: 1 });
  M('kuangniao', 'huo', 0, 3, 3, 5, '', '受伤：+2 攻。', { hurt: (G, me) => buff(G, me, 2, 0) });
  M('mingshe', 'huo', 0, 4, 3, 4, '射', '射。每回合结束：随机一个敌方随从上一层灼。', { end: (G, s) => burn(G, pick(G, foe(G, s)), 1), val: 2 });
  M('wuhui', 'huo', 0, 4, 4, 5, '', '登场：一个敌方随从上两层灼。', { tgt: 'em', play: (G, s, me, t) => burn(G, t, 2) });
  M('yanhuo', 'huo', 2, 5, 5, 5, '射', '射。打带灼的敌人，伤害 +2。', { vs: (G, me, t) => E.burnOf(t) || (isH(t) && G.P[t.hero].burn) ? 2 : 0 });
  M('jiufeng', 'huo', 2, 6, 5, 6, '风', '风（一回合能打两次）。打带灼的敌人，伤害 +1。', { vs: (G, me, t) => E.burnOf(t) || (isH(t) && G.P[t.hero].burn) ? 1 : 0 });
  M('zhurong', 'huo', 3, 6, 4, 6, '射', '射。你上的灼不会少（一直按原来的层数烧）。登场：对面每只带灼的随从当场烧一次。', { aura: { burnKeep: 1 }, val: 3, play: (G, s) => { for (const m of foe(G, s)) if (m.st.burn) dmg(G, m, m.st.burn, { side: s, dot: 1 }); } });
  M('gu', 'huo', 3, 7, 6, 6, '', '化为鵕鸟，见则大旱。登场：对面所有角色上两层灼。', { play: (G, s) => { foe(G, s).forEach(m => burn(G, m, 2)); burn(G, hero(1 - s), 2); }, val: 1 });
  S('qd_huoxing', 'huo', 0, 'quru', '火星', 1, '对一个敌人打 1，上两层灼。', 'ec', (G, s, t) => { sdmg(G, s, t, 1); burn(G, t, 2); });
  S('qd_liaoyuan', 'huo', 0, 'feiyi', '燎原', 1, '对面所有随从上一层灼。', null, (G, s) => foe(G, s).forEach(m => burn(G, m, 1)));
  S('qd_yinhuo', 'huo', 1, 'bifang', '引火', 1, '一个带灼的敌人：灼的层数翻倍（最多五层；有聚火不封顶）。', 'ecb', (G, s, t) => burn(G, t, isH(t) ? G.P[t.hero].burn : t.st.burn), { combo: 1 });
  S('qd_yinxin', 'huo', 1, 'wuhui', '引薪', 2, '抽一张牌；对面每有一只带灼的随从，再抽一张（最多再抽两张）。', null, (G, s) => draw(G, s, 1 + Math.min(2, foe(G, s).filter(m => m.st.burn).length)));
  S('qd_zuanmu', 'huo', 0, 'chishu', '钻木', 1, '抽一张牌；对面有带灼的角色，再抽一张。', null, (G, s) => draw(G, s, 1 + (foe(G, s).some(m => m.st.burn) || G.P[1 - s].burn ? 1 : 0)));
  S('qd_juhuo', 'huo', 2, 'gu', '聚火', 1, '这回合你上的灼没有上限（不止五层），抽一张牌。（combo「焚天」：主将身上叠灼 → 聚火 → 引火翻倍 → 离火引爆）', null, (G, s) => { G.P[s].noCap = 1; draw(G, s, 1); }, { setup: 1, combo: 1 });
  S('qd_rongyan', 'huo', 0, 'yanhuo', '熔岩', 2, '对一个随从打 3；它带灼，再打 2。', 'am', (G, s, t) => { const b = t.st.burn; sdmg(G, s, t, 3); if (b && t.hp > 0) sdmg(G, s, t, 2); });
  S('qd_huoqiang', 'huo', 1, 'conglong', '火墙', 3, '召两堵 0/3 的火墙：盾，谁打它谁上一层灼。', null, (G, s) => { summon(G, s, 'tk_wall'); summon(G, s, 'tk_wall'); });
  S('qd_dahan', 'huo', 1, 'gu', '大旱', 4, '对面所有随从各打 2，上一层灼。', null, (G, s) => foe(G, s).forEach(m => { sdmg(G, s, m, 2); burn(G, m, 1); }));
  S('qd_lieyan', 'huo', 0, 'zhurong', '烈焰', 4, '对一个角色打 5。', 'ac', (G, s, t) => sdmg(G, s, t, 5));
  S('qd_fenshan', 'huo', 2, 'jiufeng', '焚山', 5, '对一个随从打 6，它两边的随从各打 3。', 'am', (G, s, t) => { const A = adj(G, t); sdmg(G, s, t, 6); A.forEach(n => sdmg(G, s, n, 3)); });
  S('qd_suihuo', 'huo', 2, 'mingshe', '燧火', 5, '对面主将打 4；对面每有一个带灼的角色，多打 2。', null, (G, s) => sdmg(G, s, hero(1 - s), 4 + 2 * (foe(G, s).filter(m => m.st.burn).length + (G.P[1 - s].burn ? 1 : 0))));

  /* ================= 雨师：冻住、抽牌、大法术 ================= */
  M('changyou', 'yu', 0, 1, 1, 2, '', '见则大水。登场：冻住一个敌方随从。', { tgt: 'em', play: (G, s, me, t) => freeze(G, t) });
  M('lingyu', 'yu', 0, 1, 1, 2, '', '回响：抽一张法术。', { death: (G, s) => drawWhere(G, s, c => c.kind === 's') });
  M('shuima', 'yu', 0, 2, 2, 4, '', '打到的随从冻住。', { hitFrz: 1 });
  M('hujiao', 'yu', 0, 2, 3, 2, '', '打冻着的随从，伤害 +2。', { vs: (G, me, t) => !isH(t) && t.st.frz ? 2 : 0 });
  M('shengyu', 'yu', 0, 2, 2, 3, '', '法术伤害 +1。', { aura: { sp: 1 } });
  M('yushiqie', 'yu', 0, 3, 3, 3, '', '登场：抽一张法术。', { play: (G, s) => drawWhere(G, s, c => c.kind === 's') });
  M('heluo', 'yu', 1, 3, 1, 2, '', '一首十身。登场：召两只 1/1 的鱼身。', { play: (G, s, me) => { const B = G.P[s].board, i = B.indexOf(me); summon(G, s, 'tk_fish', i + 1); summon(G, s, 'tk_fish', i); } });
  M('huashe', 'yu', 1, 3, 3, 4, '', '登场：冻住一个敌方随从和它两边的。', { tgt: 'em', play: (G, s, me, t) => { const A = adj(G, t); freeze(G, t); A.forEach(n => freeze(G, n)); } });
  M('mengji', 'yu', 1, 4, 3, 3, '袭', '袭。打冻着的随从，直接把它打倒。', { vs: (G, me, t) => !isH(t) && t.st.frz ? 99 : 0 });
  M('fuzhu', 'yu', 1, 4, 4, 5, '', '每回合结束：冻着的敌方随从各打 1。', { end: (G, s) => foe(G, s).forEach(m => m.st.frz && dmg(G, m, 1, { side: s, sp: 1 })), val: 1 });
  M('jimeng', 'yu', 1, 4, 3, 4, '射', '射。每回合结束：随机一个敌方随从打 1，冻住它。', { end: (G, s) => { const t = pick(G, foe(G, s)); if (!t) return; dmg(G, t, 1, { side: s, sp: 1 }); freeze(G, t); }, val: 2 });
  M('jiaolong', 'yu', 0, 4, 4, 4, '', '兴水。登场：冻住攻击最高的敌方随从。', { play: (G, s) => freeze(G, topAtk(G, foe(G, s))) });
  M('yuqiang', 'yu', 2, 5, 4, 6, '', '法术伤害 +1。你的法术打中的随从会冻住。', { aura: { sp: 1, frzSpell: 1 }, val: 2 });
  M('heyu', 'yu', 2, 6, 4, 5, '', '见则大水。登场：冻住对面所有随从。', { play: (G, s) => foe(G, s).forEach(m => freeze(G, m)) });
  M('yinglong', 'yu', 3, 7, 6, 6, '', '畜水。登场：对面每只冻着的随从打 4。', { play: (G, s) => foe(G, s).forEach(m => m.st.frz && dmg(G, m, 4, { side: s, sp: 1 })) });
  M('bingyi', 'yu', 3, 7, 5, 7, '', '从极之渊。每回合结束：冻住两个随机敌方随从。', { end: (G, s) => { const L = foe(G, s).filter(m => !m.st.frz); for (let i = 0; i < 2 && L.length; i++) { const t = pick(G, L); L.splice(L.indexOf(t), 1); freeze(G, t); } }, val: 3 });
  M('gonggong', 'yu', 3, 8, 7, 7, '', '登场：对其他所有随从打 2，冻住它们。', { play: (G, s, me) => { for (const m of own(G, s).concat(foe(G, s))) if (m !== me) { dmg(G, m, 2, { side: s, sp: 1 }); freeze(G, m); } } });
  S('qd_bingjian', 'yu', 0, 'shuima', '冰裂', 1, '冻住一个敌人；它已经冻着，改打 4。', 'ec', (G, s, t) => { const fz = isH(t) ? G.P[t.hero].frz : t.st.frz; if (fz) sdmg(G, s, t, 4); else freeze(G, t); }, { combo: 1 });
  S('qd_bingling', 'yu', 0, 'hujiao', '冰凌', 2, '对一个角色打 3，冻住它。', 'ac', (G, s, t) => { sdmg(G, s, t, 3); freeze(G, t); }, { combo: 1 });
  S('qd_buyun', 'yu', 0, 'jimeng', '布云', 3, '抽两张牌。', null, (G, s) => draw(G, s, 2));
  S('qd_hanchao', 'yu', 1, 'heyu', '寒潮', 3, '冻住对面所有随从。', null, (G, s) => foe(G, s).forEach(m => freeze(G, m)));
  S('qd_chenyuan', 'yu', 1, 'lingyu', '沉渊', 2, '把一个随从放回它主人的手里。', 'am', (G, s, t) => { const P = G.P[t.side], B = P.board; B.splice(B.indexOf(t), 1); ev(G, { e: 'bounce', u: t.uid, s: t.side }); if (P.hand.length < 10) P.hand.push(t.cid); });
  S('qd_bingbao', 'yu', 1, 'fuzhu', '冰雹', 4, '随机打敌人五下，每下 1 点，打中的冻住。', null, (G, s) => { for (let i = 0; i < 5 + E.spellDmg(G, s); i++) { const t = pick(G, foe(G, s).filter(m => m.hp > 0).concat([hero(1 - s)])); dmg(G, t, 1, { side: s, sp: 1 }); freeze(G, t); } });
  S('qd_hongtao', 'yu', 2, 'yinglong', '洪涛', 6, '对面所有随从各打 2，冻住。', null, (G, s) => foe(G, s).forEach(m => { sdmg(G, s, m, 2); freeze(G, m); }));
  S('qd_jiyuan', 'yu', 2, 'bingyi', '极渊', 7, '冻着的随从全部倒下。', null, (G, s) => own(G, s).concat(foe(G, s)).forEach(m => m.st.frz && destroy(G, m)));
  S('qd_guanyun', 'yu', 0, 'yushiqie', '观云', 1, '抽一张法术；随机冻住一个敌方随从。', null, (G, s) => { drawWhere(G, s, c => c.kind === 's'); freeze(G, pick(G, foe(G, s))); });
  S('qd_jihan', 'yu', 2, 'bingyi', '极寒', 3, '对面主将冻着才能打：这回合你的法术伤害翻倍，抽一张牌。（combo「冰裂」：冰凌冻住主将 → 极寒 → 冰裂连打脸）', null, (G, s) => { G.P[s].spMul = 2; draw(G, s, 1); }, { setup: 1, combo: 1, need: (G, s) => G.P[1 - s].frz > 0 });
  S('qd_yulu', 'yu', 0, 'wenyao', '雨露', 1, '给一个角色回 4 血，抽一张牌。', 'ac', (G, s, t) => { heal(G, t, 4); draw(G, s, 1); });

  /* ================= 鼓师：擂鼓攒点、晕、挨打还手 ================= */
  M('shusi', 'gu', 0, 1, 1, 3, '', '登场：鼓点 +1。', { play: (G, s) => drum(G, s, 1) });
  M('lili', 'gu', 0, 2, 1, 3, '盾', '盾。登场：鼓点 +1。', { play: (G, s) => drum(G, s, 1) });
  M('jufu', 'gu', 0, 2, 2, 3, '', '善投。登场：对一个敌方随从打 1，晕住它。', { tgt: 'em', play: (G, s, me, t) => { dmg(G, t, 1, { side: s }); stun(G, t); } });
  M('zhunv', 'gu', 0, 2, 2, 2, '', '登场：晕住一个敌方随从。', { tgt: 'em', play: (G, s, me, t) => stun(G, t) });
  M('ousi', 'gu', 0, 2, 1, 3, '', '登场：给一个友方随从护（挡一次伤害）。', { tgt: 'fm', play: (G, s, me, t) => give(G, t, 'shield') });
  M('haozhi', 'gu', 0, 3, 3, 4, '', '毛如笄：谁打它，谁挨 2 点。', { aura: { thorn: 2 } });
  M('shijing', 'gu', 0, 3, 2, 4, '盾', '石怪听鼓。盾。登场：抽一张牌。', { play: (G, s) => draw(G, s, 1) });
  M('shenmu', 'gu', 0, 3, 3, 3, '', '打晕着的随从，伤害翻倍。', { vs: (G, me, t) => !isH(t) && t.st.stun ? E.atkOf(G, me) : 0 });
  M('qinchong', 'gu', 0, 3, 2, 3, '', '登场：晕住攻击最高的敌方随从。', { play: (G, s) => stun(G, topAtk(G, foe(G, s))) });
  M('wuluo', 'gu', 1, 3, 3, 4, '', '鸣玉。每回合开始：鼓点 +1。', { start: (G, s) => drum(G, s, 1), val: 2 });
  M('xiaoyang', 'gu', 2, 4, 3, 5, '', '见人则笑。每回合结束：随机晕住一个敌方随从。', { end: (G, s) => stun(G, pick(G, foe(G, s).filter(m => !m.st.stun))), val: 2 });
  M('xiageng', 'gu', 0, 4, 4, 5, '盾', '盾。无首：不会被晕、冻。', { aura: { noCtl: 1 } });
  M('leishou', 'gu', 3, 6, 5, 7, '', '鼓腹：我方随从挨打时，一道雷劈回打它的那只（1 点）。落雷多打 1。', { aura: { retal: 1, thunderUp: 1 }, val: 3 });
  M('kui', 'gu', 3, 7, 6, 7, '', '其声如雷。登场：晕住对面所有随从。打晕着的随从，伤害翻倍。', { play: (G, s) => foe(G, s).forEach(m => stun(G, m)), vs: (G, me, t) => !isH(t) && t.st.stun ? E.atkOf(G, me) : 0 });
  M('leishen', 'gu', 3, 8, 6, 7, '', '鼓其腹。每回合结束：落一道雷（随机敌方随从打 3 并晕住）。', { end: (G, s) => thunder(G, s), val: 3 });
  S('qd_jigu', 'gu', 0, 'shusi', '急鼓', 1, '鼓点 +1，抽一张牌。', null, (G, s) => { drum(G, s, 1); draw(G, s, 1); });
  S('qd_zhen', 'gu', 0, 'zhunv', '震', 1, '晕住一个随从。', 'am', (G, s, t) => stun(G, t));
  S('qd_jinglei', 'gu', 0, 'jufu', '惊雷', 2, '对一个随从打 2，晕住它；鼓点每有一点，多打 1。', 'am', (G, s, t) => { sdmg(G, s, t, 2 + (G.P[s].drum || 0)); stun(G, t); });
  S('qd_minggu', 'gu', 1, 'lili', '鸣鼓', 2, '一个友方随从 +1/+3，得盾。', 'fm', (G, s, t) => { buff(G, t, 1, 3); give(G, t, 'taunt'); });
  S('qd_guzhen', 'gu', 1, 'haozhi', '雷鼓阵', 3, '你的随从都得「谁打它，谁挨 1」；鼓点 +1。', null, (G, s) => { own(G, s).forEach(m => { m.kw.thorn1 = true; ev(G, { e: 'kw', u: m.uid, k: 'thorn1' }); }); drum(G, s, 1); });
  S('qd_gujiao', 'gu', 1, 'wuluo', '鼓角', 3, '召一只 2/3 的鼓手：每回合开始鼓点 +1。', null, (G, s) => summon(G, s, 'tk_drum'));
  S('qd_lvguan', 'gu', 0, 'wuluo', '律管', 3, '抽两张牌，鼓点 +1。', null, (G, s) => { draw(G, s, 2); drum(G, s, 1); });
  S('qd_xuanyuangu', 'gu', 3, 'leishou', '轩辕鼓', 6, '黄帝以夔皮为鼓、雷兽之骨为桴。落雷：这一局你攒过的鼓点每有两点，落一道（最多九道），每道随机劈对面一个角色 3 点。（combo：整局攒鼓点）', null, (G, s) => { const n = Math.min(9, Math.floor((G.P[s].drumAll || 0) / 2)); for (let i = 0; i < n && G.over == null; i++) { const t = pick(G, foe(G, s).filter(m => m.hp > 0).concat([hero(1 - s)])); ev(G, { e: 'thunder', s, u: t && !isH(t) ? t.uid : null, hero: t && isH(t) ? t.hero : null }); dmg(G, t, 3 + E.auraSum(G, s, 'thunderUp'), { side: s, sp: 1 }); deaths(G); } }, { combo: 1 });
  S('qd_pili', 'gu', 1, 'leishou', '霹雳', 4, '对一个随从打 4，晕住它；鼓点满了（3 点）改打 8。', 'am', (G, s, t) => { sdmg(G, s, t, (G.P[s].drum || 0) >= 2 ? 8 : 4); stun(G, t); });
  S('qd_kuigu', 'gu', 2, 'kui', '夔鼓', 5, '落两道雷，鼓点 +1。', null, (G, s) => { thunder(G, s); deaths(G); thunder(G, s); deaths(G); drum(G, s, 1); });
  S('qd_zhentian', 'gu', 2, 'leishen', '震天', 6, '晕住对面所有随从，对面每只随从打 2。', null, (G, s) => foe(G, s).forEach(m => { sdmg(G, s, m, 2); stun(G, m); }));
  S('qd_leiting', 'gu', 2, 'leishen', '雷霆万钧', 8, '对所有敌人打 3，晕住对面随从。', null, (G, s) => { foe(G, s).forEach(m => { sdmg(G, s, m, 3); stun(G, m); }); sdmg(G, s, hero(1 - s), 3); });

  /* ================= 武将：兵刃、护甲、斩残血 ================= */
  M('zhangfu', 'wu', 0, 1, 1, 2, '', '衣冠带剑。登场：加 2 点护甲。', { play: (G, s) => armor(G, s, 2) });
  M('yibi', 'wu', 0, 2, 2, 3, '', '受伤：+2 攻。', { hurt: (G, me) => buff(G, me, 2, 0) });
  M('juru', 'wu', 0, 2, 2, 3, '', '见则大兵。回响：所有友方随从 +1 攻。', { death: (G, s) => own(G, s).forEach(m => buff(G, m, 1, 0)) });
  M('tianquan', 'wu', 0, 2, 2, 3, '', '所下有兵。回响：给你一把 2/2 的戈。', { death: (G, s) => { if (!G.P[s].weapon) weapon(G, s, 'tk_ge'); } });
  M('xiniu', 'wu', 0, 3, 3, 4, '盾', '盾。登场：加 3 点护甲。', { play: (G, s) => armor(G, s, 3) });
  M('si', 'wu', 0, 3, 3, 3, '袭', '袭。斩获：加 2 点护甲。', { kill: (G, me) => armor(G, me.side, 2) });
  M('bo', 'wu', 1, 3, 3, 4, '', '可以御兵。登场：你的兵刃 +1/+1；没有兵刃，就给你一把 2/2 的戈。', { play: (G, s) => { const w = G.P[s].weapon; if (w) { w.atk++; w.dur++; ev(G, { e: 'weapon', s, cid: w.cid, atk: w.atk, dur: w.dur }); } else weapon(G, s, 'tk_ge'); } });
  M('zhuyan', 'wu', 1, 4, 4, 4, '', '见则大兵。登场：所有友方随从 +1 攻。', { play: (G, s, me) => own(G, s).forEach(m => m !== me && buff(G, m, 1, 0)) });
  M('tulou', 'wu', 2, 4, 4, 5, '', '四角：打随从时，连它两边的一起打 1。', { cleave: 1 });
  M('weichen', 'wu', 2, 4, 3, 6, '', '桎梏：每挨一下 +1 攻。', { hurt: (G, me) => buff(G, me, 1, 0), val: 1 });
  M('rushou', 'wu', 2, 5, 4, 5, '', '司刑。登场：一个受伤的敌方随从倒下。', { tgt: 'emd', play: (G, s, me, t) => destroy(G, t) });
  M('zaochi', 'wu', 3, 6, 5, 7, '盾', '盾。持盾：登场加 6 点护甲；你有护甲时，它受到的伤害少 1。', { play: (G, s) => armor(G, s, 6), aura: { armorGuard: 1 } });
  M('xingtian', 'wu', 3, 7, 7, 6, '', '猛志固常在。复生（3 血，+3 攻）。', { reborn: { hp: 3, atk: 3 }, val: 3 });
  M('qiongqi', 'wu', 3, 7, 6, 6, '', '惩善：打受伤的随从，直接把它打倒。斩获：还能再打一次。', { reap: 1, kill: (G, me) => { me.extra = (me.extra || 0) + 1; }, val: 2 });
  M('chiyou', 'wu', 3, 9, 8, 8, '', '作兵。登场：给你一把 5/3 的五兵；所有友方随从 +2 攻。', { play: (G, s, me) => { weapon(G, s, 'tk_wubing'); own(G, s).forEach(m => m !== me && buff(G, m, 2, 0)); } });
  W('qd_qingtongge', 'wu', 0, 'tianquan', '青铜戈', 2, 3, 2, '');
  W('qd_ganqi', 'wu', 1, 'xingtian', '干戚', 4, 3, 3, '主将用它打一下，加 2 点护甲。', { onHit: (G, s) => armor(G, s, 2) });
  W('qd_yue', 'wu', 2, 'rushou', '斧钺', 5, 5, 2, '');
  S('qd_wuganqi', 'wu', 0, 'xingtian', '刑天舞干戚', 2, '一个友方随从攻击翻倍。', 'fm', (G, s, t) => buff(G, t, E.atkOf(G, t), 0));
  S('qd_zhan', 'wu', 0, 'qiongqi', '斩', 2, '一个受伤的随从倒下。', 'amd', (G, s, t) => destroy(G, t));
  S('qd_xirang', 'wu', 0, 'zaochi', '息壤', 3, '加 5 点护甲，抽一张牌。', null, (G, s) => { armor(G, s, 5); draw(G, s, 1); });
  S('qd_zhucheng', 'wu', 0, 'xiniu', '筑城', 2, '召一堵 0/5 的息壤：盾。', null, (G, s) => summon(G, s, 'tk_xirang'));
  S('qd_dianjiang', 'wu', 0, 'zhangfu', '点将', 2, '抽一张牌；每有一只受伤的友方随从，再抽一张（最多再抽三张）。', null, (G, s) => draw(G, s, 1 + Math.min(3, own(G, s).filter(m => m.hp < m.maxhp).length)));
  S('qd_zhengzhao', 'wu', 0, 'tianquan', '征召', 1, '抽一张兵刃；牌堆里没有兵刃就抽一张牌。加 2 点护甲。', null, (G, s) => { drawWhere(G, s, c => c.kind === 'w'); armor(G, s, 2); });
  S('qd_jueji', 'wu', 2, 'gonggong', '决九川', 6, '禹决九川距四海。对所有随从打 3，你加 3 点护甲。', null, (G, s) => { own(G, s).concat(foe(G, s)).forEach(m => sdmg(G, s, m, 3)); armor(G, s, 3); });
  S('qd_yuwangcha', 'wu', 3, 'zaochi', '禹王锸', 6, '把护甲全砸出去：这回合主将攻击加上你的护甲值，护甲清零。（combo：整局攒护甲，一回合打出去）', null, (G, s) => { const P = G.P[s]; P.tAtk = (P.tAtk || 0) + P.armor; P.armor = 0; ev(G, { e: 'buffHero', s, v: P.tAtk }); }, { setup: 1, combo: 1, need: (G, s) => G.P[s].armor >= 5 });
  // 涿鹿（第十三版加）：武将的翻盘清场。全场混战，随机留下一只，其余倒下
  S('qd_zhuolu', 'wu', 2, 'chiyou', '涿鹿', 5, '黄帝与蚩尤战于涿鹿之野。全场随从混战：随机留下一只，其余全部倒下。', null, (G, s) => { const L = own(G, s).concat(foe(G, s)).filter(m => m.hp > 0); if (L.length < 2) return; const keep = pick(G, L);
    // 电脑算招时（G.ev 为空）当成全场清光来估，免得它预先知道随机留下谁、只在自己赚的时候才打
    if (!G.ev) { L.forEach(m => destroy(G, m)); return; }
    ev(G, { e: 'brawl', u: keep.uid, n: L.length }); L.forEach(m => m !== keep && destroy(G, m)); });
  S('qd_hengsao', 'wu', 1, 'tulou', '横扫', 4, '对一个敌方随从打 3，对面其他随从各打 1。', 'em', (G, s, t) => { const L = foe(G, s).filter(m => m !== t); sdmg(G, s, t, 3); L.forEach(m => sdmg(G, s, m, 1)); });
  S('qd_aozhan', 'wu', 1, 'chiyou', '鏖战', 2, '所有随从各打 1，你加 2 点护甲。（combo「穷奇收割」：鏖战让全场掉血，穷奇打掉血的一下一只）', null, (G, s) => { own(G, s).concat(foe(G, s)).forEach(m => sdmg(G, s, m, 1)); armor(G, s, 2); }, { combo: 1 });
  S('qd_shishi', 'wu', 1, 'zhuyan', '誓师', 3, '所有友方随从 +1/+1，抽一张牌。', null, (G, s) => { own(G, s).forEach(m => buff(G, m, 1, 1)); draw(G, s, 1); });


  /* ================= 第二批 ================= */
  const TR = (k, cls, rar, n, cost, txt, when, fire, force, hk = {}) => { const c = S(k, cls, rar, 'yelang', n, cost, txt, null, () => {}, hk); c.kind = 't'; c.when = when; c.fire = fire; c.force = force; return c; };
  const sunN = (G, s) => G.P[s].sun || 0;
  const setSun = (G, s, v) => { G.P[s].sun = v; ev(G, { e: 'sun', s, v }); };
  T('tk_cub', 'lushu', '小兽', 1, 1, '');
  T('tk_lei', 'lei', '类', 1, 1, '');
  T('tk_biyi', 'biyi', '比翼鸟', 1, 1, '');
  T('tk_bee', 'dafeng', '毒蜂', 1, 1, '', '毒：被它打到的随从直接倒下。', { poison: 1 });
  T('tk_hound', 'tiangou', '猎犬', 2, 2, '袭', '袭。');
  T('tk_ambush', 'yelang', '伏兵', 1, 1, '');
  T('tk_beast', 'qiongqiong', '野兽', 2, 2, '袭', '袭。');

  /* ---------- 日官：攒日，一口气砸下去；清场 ---------- */
  M('yumin', 'ri', 0, 1, 1, 2, '射', '射。登场：攒一个日。', { play: (G, s) => E.sun(G, s, 1) });
  M('danghu', 'ri', 0, 2, 2, 2, '袭', '以其髯飞。袭。登场：攒一个日。', { play: (G, s) => E.sun(G, s, 1) });
  M('wucainiao', 'ri', 0, 2, 2, 3, '', '每回合结束：攒一个日。', { end: (G, s) => E.sun(G, s, 1), val: 1 });
  M('nvchou', 'ri', 0, 3, 3, 3, '', '十日炙杀。回响：每有一个日，随机打一个敌人 1 点（最多五下）。', { death: (G, s) => E.sunfall(G, s, Math.min(5, sunN(G, s)), 1) });
  M('yiniao', 'ri', 0, 3, 2, 3, '射', '飞蔽一乡。射。登场：对面所有随从 -1 攻。', { play: (G, s) => foe(G, s).forEach(m => buff(G, m, -1, 0)) });
  M('yingzhao', 'ri', 2, 4, 4, 3, '袭', '徇于四海。袭。斩获：还能再打一次。', { kill: (G, me) => { me.extra = (me.extra || 0) + 1; } });
  M('luanniao', 'ri', 2, 5, 4, 5, '', '见则安宁。登场：所有友方随从得护。', { play: (G, s) => own(G, s).forEach(m => give(G, m, 'shield')), val: 1 });
  M('yanwei', 'ri', 2, 5, 4, 5, '', '伯天下。你的其他随从 +1 攻。', { aura: { allAtk: 1 }, val: 2 });
  M('kuafu', 'ri', 2, 6, 4, 6, '', '逐日。每回合开始：+2 攻，攒一个日。', { start: (G, s, me) => { buff(G, me, 2, 0); E.sun(G, s, 1); }, val: 2 });
  M('zhulong', 'ri', 3, 7, 5, 5, '射', '视昼瞑夜。射。登场：对其他所有随从打 2；每打倒一只，攒一个日。', { play: (G, s, me) => { const L = own(G, s).concat(foe(G, s)).filter(m => m !== me); L.forEach(m => dmg(G, m, 2, { side: s, sp: 1 })); E.sun(G, s, L.filter(m => m.hp <= 0).length); }, val: 2 });
  M('jinwu', 'ri', 3, 8, 5, 6, '射', '载日。登场：日攒满九个，再落十个日，各随机打一个敌人 1 点。', { play: (G, s) => { E.sun(G, s, 9); E.sunfall(G, s, 10, 1); }, val: 2 });
  S('qd_yanggu', 'ri', 0, 'yumin', '咸池', 1, '日浴于咸池。攒两个日。', null, (G, s) => E.sun(G, s, 2), { combo: 1 });
  S('qd_zhi', 'ri', 0, 'danghu', '炙', 1, '对一个敌人打 2。', 'ec', (G, s, t) => sdmg(G, s, t, 2));
  S('qd_xiheyuri', 'ri', 1, 'luanniao', '羲和驭日', 2, '有两个日才能打：用掉两个日，抽两张牌。', null, (G, s) => { E.sun(G, s, -2); draw(G, s, 2); }, { need: (G, s) => sunN(G, s) >= 2 });
  S('qd_fusang', 'ri', 0, 'wucainiao', '扶桑', 3, '抽两张牌，攒一个日。', null, (G, s) => { draw(G, s, 2); E.sun(G, s, 1); });
  S('qd_lieri', 'ri', 0, 'jinwu', '烈日', 3, '对一个角色打 4，攒一个日。', 'ac', (G, s, t) => { sdmg(G, s, t, 4); E.sun(G, s, 1); });
  S('qd_guangbei', 'ri', 1, 'yanwei', '光被', 3, '所有友方随从 +1/+1，攒一个日。', null, (G, s) => { own(G, s).forEach(m => buff(G, m, 1, 1)); E.sun(G, s, 1); });
  S('qd_tanggu', 'ri', 2, 'kuafu', '汤谷', 3, '攒四个日，抽一张牌。（combo「十日并出」：攒满九个日 → 日中）', null, (G, s) => { E.sun(G, s, 4); draw(G, s, 1); }, { combo: 1 });
  S('qd_shirizhi', 'ri', 1, 'nvchou', '十日炙', 4, '对面所有随从各打 2，攒一个日。', null, (G, s) => { foe(G, s).forEach(m => sdmg(G, s, m, 2)); E.sun(G, s, 1); });
  S('qd_rizhong', 'ri', 2, 'jinwu', '日中', 5, '至少三个日才能打：把攒的日全用掉，每个日对一个角色打 2。（combo「十日并出」）', 'ac', (G, s, t) => { const n = sunN(G, s); setSun(G, s, 0); sdmg(G, s, t, n * 2); }, { combo: 1, need: (G, s) => sunN(G, s) >= 3 });
  S('qd_daluori', 'ri', 2, 'zhulong', '大荒落日', 6, '对面所有随从各打（日数）点，至少 2 点；日清零。（combo「烛照清场」）', null, (G, s) => { const n = Math.max(2, sunN(G, s)); setSun(G, s, 0); foe(G, s).forEach(m => sdmg(G, s, m, n)); }, { combo: 1 });

  /* ---------- 巫：毒疫、拿血换牌、把倒下的拉回来 ---------- */
  M('guiya', 'wux', 0, 1, 1, 2, '', '回响：随机一个敌方随从染一层疫。', { death: (G, s) => E.plague(G, pick(G, foe(G, s)), 1) });
  M('zhiren', 'wux', 0, 1, 1, 2, '', '登场：你掉 1 血，抽一张牌。', { play: (G, s) => { dmg(G, hero(s), 1, { side: s, self: 1 }); draw(G, s, 1); } });
  M('yishu', 'wux', 0, 1, 1, 1, '', '毒：被它打到的随从直接倒下。', { poison: 1 });
  M('jiangshi', 'wux', 0, 2, 2, 3, '', '复生（1 血）。', { reborn: { hp: 1 } });
  M('shuigui', 'wux', 0, 2, 2, 3, '', '登场：一个敌方随从染两层疫。', { tgt: 'em', play: (G, s, me, t) => E.plague(G, t, 2) });
  M('baigu', 'wux', 0, 2, 2, 3, '盾', '盾。回响：你回 2 血。', { death: (G, s) => heal(G, hero(s), 2) });
  M('zhanggui', 'wux', 0, 3, 3, 3, '', '每回合结束：随机一个敌方随从染一层疫。', { end: (G, s) => E.plague(G, pick(G, foe(G, s)), 1), val: 1 });
  M('fushe', 'wux', 0, 3, 3, 4, '', '蝮毒。回响：对面所有随从染一层疫。', { death: (G, s) => foe(G, s).forEach(m => E.plague(G, m, 1)) });
  M('dafeng', 'wux', 0, 3, 2, 3, '', '螫。毒：被它打到的随从直接倒下。', { poison: 1 });
  M('suanyu', 'wux', 1, 3, 3, 3, '', '见则有恐。登场：一个敌方随从 -3 攻。', { tgt: 'em', play: (G, s, me, t) => buff(G, t, -3, 0) });
  M('guiguo', 'wux', 0, 3, 3, 2, '', '鬼国。复生（1 血，+1 攻）。', { reborn: { hp: 1, atk: 1 } });
  M('wupeng', 'wux', 0, 3, 3, 3, '', '操不死之药。每回合结束：你回 2 血。', { end: (G, s) => heal(G, hero(s), 2), val: 1 });
  M('yufu', 'wux', 0, 4, 3, 4, '', '死即复苏。复生（满血）。', { reborn: { hp: 99 } });
  M('shirou', 'wux', 0, 4, 2, 6, '', '更生。每回合开始：回满血。', { start: (G, s, me) => heal(G, me, me.maxhp) });
  M('shebishi', 'wux', 2, 5, 4, 5, '', '珥两青蛇。每回合结束：随机一个敌方随从染一层疫。', { end: (G, s) => E.plague(G, pick(G, foe(G, s)), 1), val: 1 });
  M('jubishi', 'wux', 2, 5, 3, 7, '盾', '尸。盾，不会被晕、冻；受到的伤害少 1。', { aura: { noCtl: 1, skin: 1 } });
  M('kaiming', 'wux', 2, 5, 4, 6, '盾', '守昆仑不死树。盾。每有友方随从倒下：你回 1 血。', { aura: { deathHeal: 1 }, val: 1 });
  M('jiaochong', 'wux', 3, 6, 4, 6, '', '螫虫之神。登场：召三只 1/1 的毒蜂（毒）。', { play: (G, s, me) => { for (let i = 0; i < 3; i++) summon(G, s, 'tk_bee'); } });
  M('zhen', 'wux', 3, 5, 5, 5, '', '毒火。毒。登场：对面所有随从染一层疫。', { poison: 1, play: (G, s) => foe(G, s).forEach(m => E.plague(G, m, 1)), val: 2 });
  M('fei', 'wux', 3, 7, 5, 7, '', '见则大疫。登场：对面所有随从染一层疫。每回合结束：对面带疫的随从疫 +1。', { play: (G, s) => foe(G, s).forEach(m => E.plague(G, m, 1)), end: (G, s) => foe(G, s).forEach(m => m.st.psn && E.plague(G, m, 1)), val: 2 });
  M('xiangliu', 'wux', 3, 8, 6, 7, '', '九首。所抵为泽。每回合结束：对面所有随从染一层疫。', { end: (G, s) => foe(G, s).forEach(m => E.plague(G, m, 1)), val: 2 });
  S('qd_xueqi', 'wux', 0, 'zhiren', '血契', 1, '你掉 2 血，抽两张牌。', null, (G, s) => { dmg(G, hero(s), 2, { side: s, self: 1 }); draw(G, s, 2); });
  S('qd_yi', 'wux', 0, 'shuigui', '疫', 1, '一个随从染两层疫（每回合掉层数那么多血，不会少），抽一张牌。', 'am', (G, s, t) => { E.plague(G, t, 2); draw(G, s, 1); });
  S('qd_shengji', 'wux', 0, 'jiangshi', '牲祭', 2, '一个友方随从倒下，抽两张牌。', 'fm', (G, s, t) => { destroy(G, t); draw(G, s, 2); });
  S('qd_gu', 'wux', 0, 'dafeng', '蛊', 2, '对一个随从打 3，你回 2 血。', 'am', (G, s, t) => { sdmg(G, s, t, 3); heal(G, hero(s), 2); });
  S('qd_caiyao', 'wux', 0, 'wupeng', '灵山采药', 2, '你回 6 血，抽一张牌。', null, (G, s) => { heal(G, hero(s), 6); draw(G, s, 1); });
  S('qd_zhaohun', 'wux', 1, 'guiguo', '招魂', 3, '本局倒下的一只友方随从回来，抽一张牌。', null, (G, s) => { E.revive(G, s, 1); draw(G, s, 1); }, { need: (G, s) => G.P[s].dead.length > 0 });
  S('qd_yibian', 'wux', 2, 'fei', '疫变', 3, '每个带疫的敌方随从，按疫的层数×2 打一下。（combo「疫爆」：叠疫 → 疫变）', null, (G, s) => foe(G, s).forEach(m => m.st.psn && sdmg(G, s, m, m.st.psn * 2)), { combo: 1 });
  S('qd_daiyi', 'wux', 1, 'shebishi', '大疫', 4, '对面所有随从各打 1，各染两层疫。', null, (G, s) => foe(G, s).forEach(m => { sdmg(G, s, m, 1); E.plague(G, m, 2); }));
  S('qd_xueyu', 'wux', 2, 'xiangliu', '血雨', 4, '对所有角色打 3（你自己的主将也挨）。', null, (G, s) => { own(G, s).concat(foe(G, s)).forEach(m => sdmg(G, s, m, 3)); sdmg(G, s, hero(1 - s), 3); dmg(G, hero(s), 3, { side: s, self: 1 }); });
  S('qd_zhousha', 'wux', 1, 'suanyu', '咒杀', 5, '消灭一个随从。', 'am', (G, s, t) => destroy(G, t));
  S('qd_jiangshen', 'wux', 3, 'kaiming', '巫咸降神', 10, '你每少 2 血，这张少 1 费。本局倒下的友方随从里最贵的四只回来。（combo「以命换命」）', null, (G, s) => E.revive(G, s, 4, 1), { combo: 1, costFn: (G, s, v) => v - Math.floor((G.P[s].maxhp - G.P[s].hp) / 2), need: (G, s) => G.P[s].dead.length >= 3 });

  /* ---------- 射师：打主将、伏（扣着的机关）、猛兽 ---------- */
  M('yelang', 'she', 0, 1, 2, 1, '', '群行。');
  M('tiangou', 'she', 0, 1, 1, 2, '', '御凶。登场：对一个敌方随从打 1。', { tgt: 'em', play: (G, s, me, t) => dmg(G, t, 1, { side: s }) });
  M('xiaoyuan', 'she', 0, 2, 2, 1, '', '善投。登场：对一个随从打 1。', { tgt: 'am', play: (G, s, me, t) => dmg(G, t, 1, { side: s }) });
  M('changbi', 'she', 0, 2, 2, 2, '', '长臂。登场：从牌堆里抽一张伏。', { play: (G, s) => drawWhere(G, s, c => c.kind === 't') });
  M('yimu', 'she', 0, 2, 1, 3, '', '一目。你的主将技多打 1（几只一目都只算一次）。', { aura: { pwUp: 1 }, val: 1 });
  M('jiao', 'she', 1, 2, 2, 2, '', '见则大穰。斩获：你回 3 血。', { kill: (G, me) => heal(G, hero(me.side), 3) });
  M('qigong', 'she', 0, 3, 2, 3, '射袭', '飞车。射，袭（上场就能打随从）。');
  M('shuniao', 'she', 0, 3, 2, 3, '', '六首。每回合结束：随机打敌方随从两下，各 1 点。', { end: (G, s) => E.sunfall(G, s, 2, 1, 1), val: 1 });
  M('zheng', 'she', 1, 3, 3, 2, '袭', '击石。袭。打随从时伤害 +2。', { vs: (G, me, t) => !isH(t) ? 2 : 0 });
  M('gudiao', 'she', 1, 3, 4, 2, '袭', '俯冲。袭。');
  M('huangou', 'she', 0, 3, 3, 3, '', '兽首。斩获：还能再打一次。', { kill: (G, me) => { me.extra = (me.extra || 0) + 1; } });
  M('xuanbao', 'she', 1, 4, 4, 4, '袭', '夜行。袭。你的伏翻开：随机一个敌方随从打 3。', { onTrap: (G, s) => { const t = pick(G, foe(G, s)); if (t) dmg(G, t, 3, { side: s }); } });
  M('luoluo', 'she', 2, 5, 5, 5, '袭', '青兽。袭。');
  M('mafu', 'she', 2, 5, 4, 5, '', '婴啼。打血不到一半的敌人，伤害 +3。', { vs: (G, me, t) => isH(t) ? (G.P[t.hero].hp * 2 <= G.P[t.hero].maxhp ? 3 : 0) : (t.hp * 2 <= t.maxhp ? 3 : 0) });
  M('erfu', 'she', 3, 7, 6, 6, '', '弑。登场：攻击最高的敌方随从倒下。', { play: (G, s) => { destroy(G, topAtk(G, foe(G, s))); } });
  const bounce = (G, m) => { if (!m || m.hp <= 0) return; const P = G.P[m.side], B = P.board; B.splice(B.indexOf(m), 1); ev(G, { e: 'bounce', u: m.uid, s: m.side }); if (P.hand.length < 10) P.hand.push(m.cid); };
  const rndFoe = (G, s) => pick(G, foe(G, s));
  TR('qd_funu', 'she', 0, '伏弩', 1, '伏：对面打你的主将时，对出手的打 4。', 'heroAtk', (G, s, x) => dmg(G, x.a, 4, { side: s, sp: 1 }), (G, s) => dmg(G, rndFoe(G, s), 4, { side: s, sp: 1 }));
  TR('qd_xiankeng', 'she', 1, '陷坑', 1, '伏：对面的随从打你的主将时，把它放回主人手里。', 'heroAtk', (G, s, x) => x.am && bounce(G, x.am), (G, s) => bounce(G, rndFoe(G, s)));
  TR('qd_bansuo', 'she', 0, '绊索', 1, '伏：对面出随从时，对它打 4。', 'minion', (G, s, x) => dmg(G, x.m, 4, { side: s, sp: 1 }), (G, s) => dmg(G, rndFoe(G, s), 4, { side: s, sp: 1 }));
  TR('qd_luowang', 'she', 1, '罗网', 2, '伏：对面放法术时，召三只 2/2 的猎犬（袭）。', 'spell', (G, s) => { for (let i = 0; i < 3; i++) summon(G, s, 'tk_hound'); }, (G, s) => { for (let i = 0; i < 3; i++) summon(G, s, 'tk_hound'); });
  TR('qd_qunfu', 'she', 1, '群伏', 2, '伏：对面打你的随从时，召三只 1/1 的伏兵。', 'guard', (G, s) => { for (let i = 0; i < 3; i++) summon(G, s, 'tk_ambush'); }, (G, s) => { for (let i = 0; i < 3; i++) summon(G, s, 'tk_ambush'); });
  W('qd_wuhao', 'she', 1, 'tiangou', '乌号弓', 3, 2, 2, '黄帝之弓。你的主将技多打 1。', { pwUp: 1 });
  S('qd_xunzong', 'she', 0, 'changbi', '寻踪', 2, '从牌堆里抽一张伏，再抽一张牌。', null, (G, s) => { drawWhere(G, s, c => c.kind === 't'); draw(G, s, 1); });
  S('qd_chuanyang', 'she', 0, 'zheng', '穿杨', 2, '对一个随从打 4。连（这回合已经出过别的牌）：再抽一张牌。', 'am', (G, s, t) => { sdmg(G, s, t, 4); if (G.P[s].played > 1) draw(G, s, 1); }, { lian: 1 });
  S('qd_lianzhu', 'she', 0, 'shuniao', '连珠', 3, '随机打两个敌方随从，各 3 点。', null, (G, s) => { const L = foe(G, s).slice(); for (let i = 0; i < 2 && L.length; i++) { const t = pick(G, L); L.splice(L.indexOf(t), 1); sdmg(G, s, t, 3); } });
  S('qd_qushou', 'she', 0, 'huangou', '驱兽', 3, '召两只 2/2 的猎犬，它们有袭。', null, (G, s) => { summon(G, s, 'tk_hound'); summon(G, s, 'tk_hound'); });
  S('qd_jianyu', 'she', 1, 'qigong', '箭雨', 3, '对面所有随从各打 2。', null, (G, s) => foe(G, s).forEach(m => sdmg(G, s, m, 2)));
  S('qd_wangong', 'she', 2, 'yimu', '挽弓', 2, '这回合你的主将技能再用三次，不花符力。（combo「射九日」：一目、乌号弓让每一箭多打）', null, (G, s) => { const P = G.P[s]; P.pwMax = (P.pw || 0) + 3; P.pwFree = 1; }, { setup: 1, combo: 1 });
  S('qd_tianwang', 'she', 2, 'xuanbao', '天网', 2, '至少扣着两个伏才能打：把你扣着的伏全部翻开发动，抽两张牌。（combo「伏兵」）', null, (G, s) => { const P = G.P[s], L = P.traps.splice(0); L.forEach(k => { ev(G, { e: 'trapOn', s, cid: k }); C[k].force(G, s); for (const m of own(G, s)) if (!m.sil && C[m.cid].onTrap) C[m.cid].onTrap(G, s, m); deaths(G); }); draw(G, s, 2); }, { combo: 1, need: (G, s) => (G.P[s].traps || []).length >= 2 });

  /* ---------- 驭兽：一群小兽、喂大、变身 ---------- */
  M('feishu', 'shou', 0, 1, 1, 1, '护袭', '以其背飞。护，袭。');
  M('lushu', 'shou', 0, 1, 1, 1, '', '其音如谣。登场：召一只 1/1 的小兽。', { play: (G, s, me) => summon(G, s, 'tk_cub', G.P[s].board.indexOf(me) + 1) });
  M('lei', 'shou', 0, 2, 2, 1, '', '自为牝牡。登场：召一只 1/1 的类。', { play: (G, s, me) => summon(G, s, 'tk_lei', G.P[s].board.indexOf(me) + 1) });
  M('manman', 'shou', 0, 2, 1, 3, '', '比翼。两边的随从 +1 攻。', { aura: { adjAtk: 1 }, adjCare: 1, val: 1 });
  M('biyi', 'shou', 0, 2, 2, 2, '', '比翼鸟。回响：召一只 1/1 的比翼鸟。', { death: (G, s, me, pos) => summon(G, s, 'tk_biyi', pos) });
  M('congcong', 'shou', 0, 2, 2, 2, '风', '六足。风（一回合能打两次）。');
  M('jingjing', 'shou', 0, 2, 2, 2, '', '毛族。登场：你有其他毛族，就抽一张牌。', { play: (G, s, me) => { if (TB(G, s, '毛', me).length) draw(G, s, 1); } });
  M('menghuai', 'shou', 0, 3, 2, 5, '盾', '御凶。盾。');
  M('qiongqiong', 'shou', 0, 3, 3, 4, '袭', '袭。');
  M('jiliang', 'shou', 1, 3, 2, 3, '', '乘之寿千岁。登场：一个友方随从 +2 攻，得袭。连：自己也 +1/+1。', { lian: 1, tgt: 'fm', play: (G, s, me, t) => { buff(G, t, 2, 0); give(G, t, 'rush'); if (G.P[s].played > 1) buff(G, me, 1, 1); } });
  M('maoma', 'shou', 0, 4, 4, 4, '袭', '袭。');
  M('zouwu', 'shou', 2, 5, 4, 5, '', '日行千里。登场：其他毛族 +1/+1；你的随从这回合都能打。', { play: (G, s, me) => own(G, s).forEach(m => { if (m !== me && C[m.cid].tribe === '毛') buff(G, m, 1, 1); m.sick = 0; }), val: 1 });
  M('chenghuang', 'shou', 2, 5, 3, 5, '', '寿二千岁。登场：本局倒下的友方随从里最贵的一只回来。', { play: (G, s) => E.revive(G, s, 1, 1) });
  M('huahuai', 'shou', 3, 5, 3, 5, '盾', '穴居。盾。每回合结束：召一只 1/1 的小兽。', { end: (G, s) => summon(G, s, 'tk_cub'), val: 2 });
  M('paoxiao', 'shou', 3, 6, 5, 6, '', '食人。斩获：回满血，+2/+2。', { kill: (G, me) => { heal(G, me, me.maxhp); buff(G, me, 2, 2); } });
  M('bashe', 'shou', 3, 8, 5, 7, '', '食象。登场：吞掉一个敌方随从，得到它的攻和血。', { tgt: 'em', play: (G, s, me, t) => { const a = E.atkOf(G, t), h = Math.max(0, t.hp); destroy(G, t); buff(G, me, a, h); } });
  S('qd_weishi', 'shou', 0, 'lushu', '喂食', 1, '一个友方随从 +1/+2。', 'fm', (G, s, t) => buff(G, t, 1, 2));
  S('qd_shishou', 'shou', 0, 'jingjing', '识兽', 2, '抽两张随从牌。', null, (G, s) => { drawWhere(G, s, c => c.kind === 'm'); drawWhere(G, s, c => c.kind === 'm'); });
  S('qd_qunshou', 'shou', 0, 'lei', '群兽', 2, '召三只 1/1 的小兽。', null, (G, s) => { for (let i = 0; i < 3; i++) summon(G, s, 'tk_cub'); });
  S('qd_huaxing', 'shou', 1, 'biyi', '化形', 3, '把一个随从变成 1/1 的小兽。', 'am', (G, s, t) => E.transform(G, t, 'tk_cub'));
  S('qd_pusha', 'shou', 0, 'maoma', '扑杀', 2, '对一个随从打 1；你场上每有一只随从，多打 1。', 'am', (G, s, t) => sdmg(G, s, t, 1 + own(G, s).length));
  S('qd_chenghuangjia', 'shou', 2, 'chenghuang', '乘黄之驾', 2, '一个友方随从得风，这回合就能打。（combo「独养」：喂大一只再乘黄之驾）', 'fm', (G, s, t) => { give(G, t, 'wind'); t.sick = 0; }, { combo: 1 });
  S('qd_maolin', 'shou', 1, 'menghuai', '茂林', 3, '所有友方随从 +1/+1，召一只 1/1 的小兽。', null, (G, s) => { own(G, s).forEach(m => buff(G, m, 1, 1)); summon(G, s, 'tk_cub'); });
  S('qd_benjin', 'shou', 2, 'zouwu', '群兽奔突', 2, '所有友方随从这回合 +2 攻，得袭（刚上场的也能打随从）。（combo「百兽率舞」）', null, (G, s) => own(G, s).forEach(m => { m.ta = (m.ta || 0) + 2; m.kw.rush = true; }), { combo: 1, setup: 1 });
  S('qd_wanshou', 'shou', 2, 'qiongqiong', '万兽来朝', 7, '把你的场上召满 2/2 的野兽（袭）。', null, (G, s) => { while (G.P[s].board.length < 7) if (!summon(G, s, 'tk_beast')) break; });

  /* ================= 公共 ================= */
  M('luwu', N, 3, 7, 5, 9, '盾', '司九部。盾。你的其他随从受到的伤害少 1。', { aura: { guardAll: 1 }, val: 3 });
  M('fenghuang', N, 3, 6, 4, 6, '护', '百鸟之王。护。你的其他羽族 +1 攻。每回合结束：所有友方角色回 2 血。', { aura: { tribeAtk: ['羽', 1] }, end: (G, s) => { own(G, s).forEach(m => heal(G, m, 2)); heal(G, hero(s), 2); }, val: 3 });
  M('dijiang', N, 3, 5, 3, 5, '', '识歌舞。登场：你的随从这回合都能马上打（刚上场的也行）。', { play: (G, s) => own(G, s).forEach(m => { m.sick = 0; }), val: 1 });
  M('jiuwei', N, 1, 3, 3, 3, '', '回响：召两只 1/1 的狐火。', { death: (G, s, me, pos) => { summon(G, s, 'tk_fox', pos); summon(G, s, 'tk_fox', pos); }, val: 1 });
  M('xuangui', N, 1, 3, 1, 5, '盾护', '负山。盾，护（第一次挨打不掉血）。登场：你的其他介族得护。', { play: (G, s, me) => TB(G, s, '介', me).forEach(m => give(G, m, 'shield')) });
  M('dangkang', N, 1, 3, 2, 5, '盾', '丰年。盾。两边的随从受到的伤害少 1。', { aura: { guardAdj: 1 }, adjCare: 1, val: 1 });
  M('jingwei', N, 1, 3, 2, 3, '射', '衔石。射。每回合结束：对一个随机敌方随从打 1。', { end: (G, s) => dmg(G, pick(G, foe(G, s)), 1, { side: s }), val: 1 });
  M('guanguan', N, 0, 2, 2, 2, '', '佩之不惑：不会被晕、冻、魅惑。', { aura: { noCtl: 1 } });
  M('xibian', N, 0, 2, 2, 3, '', '登场：一个友方随从以后不会被晕、冻。', { tgt: 'fm', play: (G, s, me, t) => give(G, t, 'noCtl') });
  M('wenyao', N, 1, 2, 1, 3, '', '见则大穰。每回合结束：你的战功 +1（每两点战功，觉醒提前一回合，最早第 4 回合）。', { end: (G, s) => E.merit(G, s), val: 1 });
  M('goumang', N, 2, 5, 4, 5, '', '司春。每回合结束：所有友方随从回 2 血。', { end: (G, s) => own(G, s).forEach(m => heal(G, m, 2)), val: 1 });
  M('ershu', N, 1, 2, 2, 2, '', '御百毒。登场：清掉一个友方随从身上的灼、冻、晕、疫。', { tgt: 'fm', play: (G, s, me, t) => cleanse(G, t) });
  M('qinggeng', N, 1, 3, 2, 4, '', '御疫。登场：所有友方随从清掉灼、冻、晕、疫。', { play: (G, s) => own(G, s).forEach(m => cleanse(G, m)) });
  M('xingxing', N, 1, 2, 2, 2, '', '知人名。登场：发现一张公共随从（三选一，放进手里）。', { play: (G, s) => E.discover(G, s, c => c.kind === 'm' && c.cls === N), val: 1 });
  M('tianma', 'shou', 1, 3, 3, 3, '袭', '见人则飞。袭。不会被晕、冻。', { aura: { noCtl: 1 } });
  M('yezhu', N, 0, 1, 1, 2, '盾', '皮厚。盾。');
  M('shanxiao', N, 0, 1, 2, 1, '袭', '袭（上场就能打随从）。');
  M('shujing', N, 0, 2, 1, 4, '盾', '盾。');
  M('shangao', N, 0, 2, 2, 3, '', '善詈。登场：一个敌方随从 -2 攻。', { tgt: 'em', play: (G, s, me, t) => buff(G, t, -2, 0) });
  M('zhuhuai', N, 2, 5, 4, 7, '', '受到的伤害少 1。每回合结束：回 2 血。', { aura: { skin: 1 }, end: (G, s, me) => heal(G, me, 2) });
  M('zhi', N, 2, 4, 4, 4, '', '食人。斩获：回满血。', { kill: (G, me) => heal(G, me, me.maxhp) });
  M('dushe', N, 0, 2, 2, 2, '', '鳞族。登场：如果你有其他鳞族，+1/+1 并得袭。', { play: (G, s, me) => { if (TB(G, s, '鳞', me).length) { buff(G, me, 1, 1); give(G, me, 'rush'); } } });
  M('hama', N, 0, 3, 2, 4, '', '介族。登场：你的其他介族 +1/+2。', { play: (G, s, me) => TB(G, s, '介', me).forEach(m => buff(G, m, 1, 2)) });
  M('changshe', N, 1, 4, 4, 3, '', '每有其他友方随从倒下：抽一张牌（每回合最多两张）。', { allyDie: (G, s, me) => { if (me.dt !== G.t) { me.dt = G.t; me.dn = 0; } if (me.dn < 2) { me.dn++; draw(G, s, 1); } }, val: 1.5 });
  M('zhujian', N, 0, 4, 3, 4, '盾', '毛族。盾。登场：你每有一只其他毛族，+1/+1。', { play: (G, s, me) => { const n = TB(G, s, '毛', me).length; buff(G, me, n, n); } });
  M('qiuyu', N, 0, 2, 2, 1, '护', '装死。护。');
  M('wenwen', N, 0, 2, 2, 2, '', '其状如蜂。登场：随机一个友方介族 +2/+2；没有介族就随机一个友方随从 +1/+1。', { play: (G, s, me) => { const L = TB(G, s, '介', me); if (L.length) buff(G, pick(G, L), 2, 2); else buff(G, pick(G, own(G, s).filter(m => m !== me)), 1, 1); } });
  M('xiezi', N, 0, 3, 2, 2, '', '毒：被它打到的随从直接倒下。', { poison: 1, val: 1 });
  M('wugong', N, 0, 3, 1, 3, '', '百足之虫，断一节长一节。受伤：抽一张牌。', { hurt: (G, me) => draw(G, me.side, 1), val: 1 });
  M('xiqu', N, 0, 4, 4, 4, '', '食人。斩获：抽一张牌。', { kill: (G, me) => draw(G, me.side, 1), val: .5 });
  M('guanxiong', N, 0, 3, 2, 5, '盾', '盾。');
  M('jiaojing', N, 2, 5, 3, 5, '', '交胫国人，手快。每放一个法术：抽一张牌。', { onSpell: (G, s) => draw(G, s, 1), val: 2 });
  M('zhourao', N, 1, 1, 1, 1, '护', '短小。护。每放一个法术：随机打一个敌方随从 1。', { onSpell: (G, s) => { const t = pick(G, foe(G, s)); if (t) dmg(G, t, 1, { side: s, sp: 1 }); }, val: 1 });
  M('xuanyuan', N, 0, 3, 2, 4, '', '不寿者八百岁。回响：所有友方随从 +0/+2。', { death: (G, s) => own(G, s).forEach(m => buff(G, m, 0, 2)) });
  M('longyu', N, 0, 4, 3, 3, '射', '射。登场：给一个友方随从护。', { tgt: 'fm', play: (G, s, me, t) => give(G, t, 'shield') });
  M('bingfeng', N, 2, 5, 3, 6, '风盾', '前后皆有首。盾，风（一回合能打两次）。');
  M('wuchang', N, 0, 3, 2, 2, '', '无肠国人，吃下去的直接过。回响：抽一张随从牌和一张法术牌。', { death: (G, s) => { drawWhere(G, s, c => c.kind === 'm'); drawWhere(G, s, c => c.kind === 's'); }, val: 1.5 });
  M('nieer', N, 0, 2, 2, 1, '', '聂耳国人，耳长及腰。回响：抽一张牌。', { death: (G, s) => draw(G, s, 1), val: 1 });
  M('baiyuan', N, 0, 2, 1, 2, '', '白猿通灵。登场：抽一张牌。', { play: (G, s) => draw(G, s, 1) });
  M('feihuang', N, 0, 1, 1, 1, '', '飞蝗过境。登场：这回合你已经出过别的牌，就抽一张。', { play: (G, s) => { if (G.P[s].played > 1) draw(G, s, 1); }, n: '飞蝗' });
  M('daren', N, 1, 6, 5, 7, '盾', '大人之国。盾。登场：你的其他倮族 +1/+1。', { play: (G, s, me) => TB(G, s, '倮', me).forEach(m => buff(G, m, 1, 1)) });
  M('heichi', N, 0, 3, 3, 3, '', '倮族。登场：你每有一只其他倮族，加 2 点护甲。', { play: (G, s, me) => armor(G, s, 2 * TB(G, s, '倮', me).length) });
  M('maomin', N, 0, 2, 2, 2, '', '倮族。登场：如果你有其他倮族，抽一张牌。', { play: (G, s, me) => { if (TB(G, s, '倮', me).length) draw(G, s, 1); } });
  M('shuhai', N, 0, 3, 2, 3, '', '健步。登场：一个友方随从得袭。', { tgt: 'fm', play: (G, s, me, t) => give(G, t, 'rush') });
  M('honghong', N, 1, 3, 2, 3, '', '虹。回响：你的鳞族都 +1/+1。', { death: (G, s) => TB(G, s, '鳞').forEach(m => buff(G, m, 1, 1)) });
  M('diren', N, 0, 2, 1, 3, '', '每回合结束：给一个受伤的友方随从回 2 血。', { end: (G, s) => heal(G, lowest(own(G, s).filter(m => m.hp < m.maxhp)), 2) });
  M('mengtu', N, 0, 3, 2, 3, '', '司神于巴。登场：沉默一个随从（去掉它的本事、关键词、状态）。', { tgt: 'am', play: (G, s, me, t) => silence(G, t) });
  M('santou', N, 0, 4, 3, 5, '', '轮着守夜：有它在，你的随从不会被晕。', { aura: { antiStun: 1 } });
  M('mengniao', N, 0, 2, 2, 2, '射', '羽族。射。登场：你每有一只其他羽族，+1 攻。', { play: (G, s, me) => buff(G, me, TB(G, s, '羽', me).length, 0) });
  M('mei', N, 0, 4, 3, 3, '', '从目。登场：魅惑一个攻击不超过 3 的敌方随从，这回合归你、能马上打，回合结束还回去。', { tgt: 'em', play: (G, s, me, t) => { if (E.atkOf(G, t) <= 3) charm(G, s, t); } });
  M('rong', N, 0, 3, 3, 3, '', '受伤：+1 攻。', { hurt: (G, me) => buff(G, me, 1, 0) });
  M('xuanshe', N, 0, 4, 4, 4, '', '吞大：打血比自己多的随从，伤害 +3。', { vs: (G, me, t) => !isH(t) && t.hp > me.hp ? 3 : 0 });
  M('xuanhu', N, 1, 4, 3, 5, '', '虎啸：你的其他毛族 +1 攻。', { aura: { tribeAtk: ['毛', 1] }, val: 1 });
  M('xuanhuli', N, 0, 3, 2, 4, '', '玄狐衔物。每回合开始：你手里不到三张牌，就抽一张。', { start: (G, s) => { if (G.P[s].hand.length < 3) draw(G, s, 1); }, val: 1 });
  M('dingling', N, 0, 3, 3, 1, '疾', '马蹄善走。疾。打到对面主将：抽一张牌。', { hitHero: (G, s) => draw(G, s, 1) });
  M('lielie', N, 0, 4, 2, 6, '盾', '盾。回响：所有友方随从得护。', { death: (G, s) => own(G, s).forEach(m => give(G, m, 'shield')) });
  M('feizhi', N, 0, 3, 3, 3, '', '吸血：它打出的伤害，你的主将回同样多的血。', { lifesteal: 1 });
  M('wanghai', N, 0, 5, 4, 6, '', '登场：抽两张牌。', { play: (G, s) => draw(G, s, 2) });
  M('xu', N, 0, 4, 3, 4, '', '嘘，司日月星辰。登场：抽一张牌。', { play: (G, s) => draw(G, s, 1) });
  M('pingpeng', N, 0, 4, 3, 4, '风', '左右有首。风（一回合能打两次）。');
  M('tianwu', N, 3, 8, 8, 8, '', '水伯。登场：对其他所有随从打 3。', { play: (G, s, me) => own(G, s).concat(foe(G, s)).forEach(m => m !== me && dmg(G, m, 3, { side: s })) });

  /* ---------- 第二批职业的随从、冒险首领牌组里临时用：按费用自动配数值 ---------- */
  const tierCost = k => { const L = typeof BK !== 'undefined' && BK[k]; return L ? [2, 3, 5, 7][L.r || 0] : 3; };
  QD.auto = (k, cost, plus = 0) => {
    const key = 'auto_' + k + '_' + cost + '_' + plus; if (C[key]) return key;
    const kit = typeof KITS !== 'undefined' && KITS[k], ty = kit ? kit.ty : 'zhan', bud = 2 * cost + 1 + plus;
    const kw = ty === 'dun' ? '盾' : ty === 'she' ? '射' : ty === 'xi' && cost >= 2 ? '袭' : '';
    const atk = ty === 'dun' ? Math.max(1, Math.round(bud * .35)) : ty === 'she' ? Math.round(bud * .55) : Math.round(bud * .5), hp = Math.max(1, bud - atk - (kw === '射' || kw === '袭' ? 1 : 0));
    base(key, k, cost, atk, hp, kw);
    return key;
  };
  function base(key, k, cost, atk, hp, kw) { def.m(key, 'n', 0, cost, atk, hp, kw, kw ? kw + '。' : ''); C[key].art = k; C[key].collect = false; }

  /* ---------- 入门牌组（每个职业 30 张，不用凑卡） ---------- */
  const D = (...L) => L.flatMap(x => Array.isArray(x) ? Array(x[1]).fill(x[0]) : [x]);
  // 五虫：羽（鸟）、毛（兽）、鳞（蛇鱼龙）、介（龟虫）、倮（人、神、鬼）。随从牌上写着，族群卡按这个认
  QD.TRIBE = {};
  'quru chishu qiezhi bifang kuangniao jiufeng shengyu yuqiang shusi yumin danghu wucainiao yiniao luanniao jinwu guiya suanyu zhen shuniao gudiao manman biyi fenghuang dijiang jingwei guanguan goumang qinggeng mengniao tk_biyi'.split(' ').forEach(k => { QD.TRIBE[k] = '羽'; if (C[k]) C[k].tribe = '羽'; });
  'huoshu conglong yanhuo changyou shuima mengji fuzhu heyu lili jufu haozhi xiaoyang leishou kui juru tianquan xiniu si bo zhuyan tulou qiongqi yingzhao yishu kaiming fei yelang tiangou xiaoyuan jiao zheng huangou xuanbao luoluo mafu feishu lushu lei congcong jingjing menghuai qiongqiong jiliang maoma zouwu chenghuang huahuai paoxiao tianma luwu jiuwei dangkang xibian ershu xingxing yezhu shanxiao shangao zhuhuai zhi zhujian xiqu bingfeng xuanhu xuanhuli lielie pingpeng tianwu tk_fox tk_cub tk_lei tk_hound tk_beast'.split(' ').forEach(k => { QD.TRIBE[k] = '毛'; if (C[k]) C[k].tribe = '毛'; });
  'feiyi mingshe gu lingyu hujiao heluo huashe jimeng jiaolong yinglong gonggong qinchong leishen yanwei zhulong fushe yufu xiangliu bashe wenyao dushe changshe longyu honghong diren xuanshe tk_fish'.split(' ').forEach(k => { QD.TRIBE[k] = '鳞'; if (C[k]) C[k].tribe = '鳞'; });
  'zhunv shijing dafeng jiaochong xuangui hama qiuyu wenwen xiezi wugong feizhi tk_bee'.split(' ').forEach(k => { QD.TRIBE[k] = '介'; if (C[k]) C[k].tribe = '介'; });
  'wuhui zhurong yushiqie bingyi ousi shenmu wuluo xiageng zhangfu yibi weichen rushou zaochi xingtian chiyou nvchou kuafu zhiren jiangshi shuigui baigu zhanggui guiguo wupeng shirou shebishi jubishi changbi yimu qigong erfu shujing guanxiong jiaojing zhourao xuanyuan wuchang nieer daren heichi maomin shuhai mengtu santou mei rong dingling wanghai xu tk_ambush tk_drum'.split(' ').forEach(k => { QD.TRIBE[k] = '倮'; if (C[k]) C[k].tribe = '倮'; });
  QD.TRIBE.baiyuan = '毛'; C.baiyuan.tribe = '毛'; QD.TRIBE.feihuang = '介'; C.feihuang.tribe = '介';
  const TB = (G, s, t, ex) => own(G, s).filter(m => m !== ex && !m.sil && C[m.cid].tribe === t);
  QD.STARTER = {
    huo: D(['quru', 2], 'huoshu', 'mengniao', 'shujing', ['qd_huoxing', 2], ['conglong', 2], 'chishu', ['qd_liaoyuan', 2], ['feiyi', 2], ['bifang', 2], 'qd_rongyan', 'kuangniao', ['wuhui', 2], 'qd_dahan', ['yanhuo', 2], 'qd_lieyan', 'zhurong', ['qd_zuanmu', 2], 'guanxiong', 'zhuhuai', 'fenghuang'),
    yu: D(['changyou', 2], 'shujing', ['shuima', 2], ['hujiao', 2], ['qd_bingjian', 2], ['qd_bingling', 2], ['huashe', 2], ['mengji', 2], ['qd_buyun', 2], ['fuzhu', 2], 'jiaolong', 'qd_hanchao', 'yuqiang', ['qd_hongtao', 2], 'honghong', 'yinglong', ['xuangui', 2], 'wanghai', 'luwu'),
    gu: D(['shusi', 2], ['lili', 2], ['qd_jigu', 2], ['jufu', 2], 'zhunv', ['qd_jinglei', 2], ['haozhi', 2], ['wuluo', 2], 'shenmu', 'qd_gujiao', ['qd_pili', 2], ['xiaoyang', 2], 'xiageng', 'leishou', 'qd_kuigu', 'kui', ['dangkang', 2], 'zhuhuai', 'goumang', 'qd_lvguan'),
    wu: D(['zhangfu', 2], 'heichi', 'juru', ['tianquan', 2], ['qd_qingtongge', 2], ['yibi', 2], ['qd_zhan', 2], ['xiniu', 2], ['si', 2], 'qd_dianjiang', 'bo', 'weichen', ['zhuyan', 2], 'qd_ganqi', 'tulou', ['rushou', 2], 'qd_xirang', 'zaochi', 'qiongqi', 'xingtian', 'dangkang'),
    ri: D(['yumin', 2], ['danghu', 2], ['qd_zhi', 2], 'qd_yanggu', ['wucainiao', 2], ['nvchou', 2], ['yiniao', 2], ['qd_fusang', 2], ['qd_lieri', 2], 'dangkang', ['qd_shirizhi', 2], 'luanniao', 'yanwei', 'kuafu', 'qd_daluori', 'zhulong', 'shujing', 'guanxiong', 'xuangui', 'zhuhuai', 'fenghuang'),
    wux: D(['guiya', 2], ['zhiren', 2], 'maomin', 'shujing', 'qd_xueqi', 'qd_yi', ['jiangshi', 2], ['shuigui', 2], ['baigu', 2], ['qd_gu', 2], 'zhanggui', ['fushe', 2], 'heichi', 'wupeng', ['guiguo', 2], 'yufu', 'qd_daiyi', 'shebishi', 'kaiming', 'qd_zhousha', 'zhen', 'xiangliu'),
    she: D('yelang', 'yezhu', ['tiangou', 2], ['xiaoyuan', 2], ['yimu', 2], ['qd_funu', 2], ['qd_bansuo', 2], ['qd_chuanyang', 2], ['qigong', 2], ['zheng', 2], 'guanxiong', 'qd_qushou', 'qd_wuhao', ['xuanbao', 2], 'qd_jianyu', 'luoluo', 'mafu', 'erfu', 'xuanhu', 'shujing', 'dangkang'),
    shou: D(['feishu', 2], ['lushu', 2], ['qd_weishi', 2], ['lei', 2], ['manman', 2], ['biyi', 2], 'qd_shishou', ['menghuai', 2], ['qiongqiong', 2], 'jiliang', ['qd_pusha', 2], 'zhujian', 'tianma', ['maoma', 2], 'qd_maolin', 'zouwu', 'huahuai', 'paoxiao', 'bashe', 'xuanhu'),
  };

  // combo 牌组：电脑对练时会拿来打你，也是组牌的样子
  QD.COMBO = {
    huo: [['焚天', D(['quru', 2], ['chishu', 2], ['qd_huoxing', 2], ['qd_zuanmu', 2], ['qd_yinhuo', 2], ['qd_juhuo', 2], ['qd_yinxin', 2], ['qd_rongyan', 2], ['qd_huoqiang', 2], ['qd_dahan', 2], ['qd_lieyan', 2], 'qd_suihuo', ['conglong', 2], ['qiezhi', 2], ['wenyao', 2], 'zhurong')],
          ['连焚', D(['bifang', 2], ['feiyi', 2], ['qd_liaoyuan', 2], ['qd_dahan', 2], ['qd_rongyan', 2], 'qd_fenshan', ['mingshe', 2], ['wuhui', 2], ['yanhuo', 2], 'jiufeng', 'zhurong', ['huoshu', 2], ['conglong', 2], ['qd_zuanmu', 2], ['qd_yinxin', 2], ['qd_huoxing', 2], 'xuangui')]],
    yu: [['冰裂', D(['qd_bingling', 2], ['qd_bingjian', 2], ['qd_jihan', 2], ['qd_buyun', 2], ['qd_hanchao', 2], ['qd_hongtao', 2], 'qd_yulu', 'yuqiang', ['huashe', 2], ['fuzhu', 2], ['jiaolong', 2], ['jimeng', 2], ['shuima', 2], ['xuangui', 2], ['shengyu', 2], 'yinglong', 'bingyi')],
         ['冰封千里', D(['qd_hanchao', 2], 'heyu', 'bingyi', ['qd_chenyuan', 2], ['huashe', 2], ['fuzhu', 2], ['jiaolong', 2], ['shuima', 2], ['mengji', 2], ['qd_bingling', 2], ['qd_bingjian', 2], ['qd_buyun', 2], ['qd_hongtao', 2], 'yinglong', 'gonggong', ['jimeng', 2], ['dangkang', 2])]],
    gu: [['轩辕鼓', D(['shusi', 2], ['lili', 2], ['qd_jigu', 2], ['qd_lvguan', 2], ['wuluo', 2], ['qd_gujiao', 2], ['qd_jinglei', 2], ['qd_pili', 2], 'qd_xuanyuangu', 'leishou', ['qd_kuigu', 2], ['dangkang', 2], ['haozhi', 2], ['xiaoyang', 2], 'qd_zhentian', 'leishen', ['zhunv', 2])],
         ['雷鼓阵', D(['haozhi', 2], 'leishou', ['qd_guzhen', 2], ['qd_minggu', 2], ['dangkang', 2], ['xuangui', 2], ['wuluo', 2], ['lili', 2], 'xiageng', 'leishen', 'qd_pili', ['qd_jigu', 2], ['qd_lvguan', 2], ['qd_jinglei', 2], 'qd_zhentian', 'luwu', 'kui', ['xiaoyang', 2], 'zhunv')]],
    wu: [['禹王锸', D(['zhangfu', 2], ['xiniu', 2], ['qd_zhengzhao', 2], ['qd_xirang', 2], ['qd_zhucheng', 2], 'qd_jueji', 'qd_yuwangcha', ['qd_ganqi', 2], 'qd_qingtongge', 'zaochi', ['qd_zhan', 2], ['qd_hengsao', 2], ['qd_dianjiang', 2], ['qd_aozhan', 2], ['dangkang', 2], ['xuangui', 2], 'daren', 'luwu')],
         ['穷奇收割', D(['qd_aozhan', 2], 'qiongqi', ['yibi', 2], 'weichen', ['qd_zhan', 2], ['rushou', 2], ['qd_hengsao', 2], 'tulou', ['qd_dianjiang', 2], ['si', 2], ['xiniu', 2], ['qd_qingtongge', 2], ['zhuyan', 2], ['qd_ganqi', 1], 'xingtian', ['juru', 2], 'bo', 'zaochi', 'qd_jueji')]],
    ri: [['十日并出', D(['yumin', 2], ['danghu', 2], ['qd_yanggu', 2], ['qd_zhi', 2], ['wucainiao', 2], ['qd_tanggu', 2], ['qd_fusang', 2], ['nvchou', 2], ['qd_lieri', 2], ['qd_shirizhi', 2], ['qd_rizhong', 2], 'luanniao', 'kuafu', ['xuangui', 2], 'jinwu', ['dangkang', 2], 'shangao')],
         ['烛照清场', D(['qd_shirizhi', 2], ['qd_daluori', 2], 'zhulong', 'jinwu', ['luanniao', 2], 'yanwei', ['yiniao', 2], ['xuangui', 2], ['dangkang', 2], ['qd_fusang', 2], ['qd_xiheyuri', 2], ['wucainiao', 2], ['qd_yanggu', 2], ['qd_lieri', 2], 'kuafu', 'luwu', 'zhuhuai', ['yumin', 2])]],
    wux: [['疫爆', D(['qd_yi', 2], ['shuigui', 2], ['guiya', 2], ['zhiren', 2], ['qd_xueqi', 2], ['zhanggui', 2], ['fushe', 2], ['qd_yibian', 2], ['qd_daiyi', 2], ['qd_gu', 2], 'shebishi', 'zhen', 'fei', 'xiangliu', ['baigu', 2], ['suanyu', 2], 'kaiming', 'jubishi')],
          ['以命换命', D(['zhiren', 2], ['qd_xueqi', 2], ['qd_shengji', 2], ['jiangshi', 2], ['yufu', 2], ['guiguo', 2], ['baigu', 2], ['qd_xueyu', 2], ['wupeng', 2], 'jubishi', 'kaiming', 'qd_jiangshen', ['qd_zhaohun', 2], ['qd_caiyao', 2], ['guiya', 2], 'shirou', ['qd_gu', 2])]],
    she: [['射九日', D(['yimu', 2], ['qd_wangong', 2], 'qd_wuhao', ['tiangou', 2], ['xiaoyuan', 2], ['yelang', 2], ['qd_funu', 2], ['qd_xiankeng', 2], ['changbi', 2], ['qd_xunzong', 2], ['qd_chuanyang', 2], ['huangou', 2], 'luoluo', 'mafu', ['xuangui', 2], ['dangkang', 2], 'zhuhuai')],
          ['伏兵', D(['qd_funu', 2], ['qd_bansuo', 2], ['qd_qunfu', 2], 'qd_xiankeng', ['qd_tianwang', 2], ['changbi', 2], ['qd_xunzong', 2], ['xuanbao', 2], ['yelang', 2], ['xiaoyuan', 2], ['tiangou', 2], ['zheng', 2], ['huangou', 2], 'qd_jianyu', 'mafu', 'erfu', ['xuangui', 2])]],
    shou: [['百兽率舞', D(['feishu', 2], ['lushu', 2], ['lei', 2], ['xuanhu', 2], ['zhujian', 2], 'qd_qunshou', ['qd_benjin', 2], 'zouwu', 'huahuai', ['congcong', 2], 'qd_weishi', ['qd_maolin', 2], 'jiliang', ['qd_shishou', 2], ['qiongqiong', 2], ['maoma', 2], ['menghuai', 2], 'qd_pusha')],
           ['独养', D(['qd_weishi', 2], ['jiliang', 2], ['qd_chenghuangjia', 2], 'bashe', 'paoxiao', ['xuanhu', 2], ['menghuai', 2], ['maoma', 2], ['qd_huaxing', 2], ['qd_pusha', 2], ['qd_shishou', 2], ['tianma', 2], ['qiongqiong', 2], ['zhujian', 2], 'feishu', 'zouwu', ['xuangui', 2])]],
  };

  // 第九版：公共随从里加了一批过牌的（登场抽、倒下抽、受伤抽、友方倒下抽、打倒随从抽、放法术抽、回合开始抽、打脸抽、发现），
  // 入门牌组和 combo 牌组把填格子的牌换成合适的过牌随从。名字不对会直接报错（测试会抓到）。
  {
    const sw = (L, a, b, n = 1) => { for (let i = 0; i < n; i++) { const j = L.indexOf(a); if (j < 0) throw new Error('牌组里没有 ' + a); L[j] = b; } };
    const ST = QD.STARTER, CB = cl => QD.COMBO[cl].map(x => x[1]);
    // 入门：每副 4~7 张能过牌的
    sw(ST.huo, 'mengniao', 'baiyuan'); sw(ST.huo, 'guanxiong', 'nieer'); sw(ST.huo, 'zhuhuai', 'xu');
    sw(ST.yu, 'honghong', 'baiyuan'); sw(ST.yu, 'qd_hongtao', 'jiaojing'); sw(ST.yu, 'yuqiang', 'xuanhuli');
    sw(ST.gu, 'zhunv', 'nieer'); sw(ST.gu, 'zhuhuai', 'xu');
    sw(ST.wu, 'juru', 'wugong'); sw(ST.wu, 'dangkang', 'xiqu'); sw(ST.wu, 'heichi', 'xu');
    sw(ST.ri, 'guanxiong', 'baiyuan'); sw(ST.ri, 'zhuhuai', 'wanghai'); sw(ST.ri, 'xuangui', 'xuanhuli');
    sw(ST.wux, 'heichi', 'nieer');
    sw(ST.she, 'yezhu', 'feihuang'); sw(ST.she, 'dangkang', 'nieer');
    sw(ST.shou, 'zhujian', 'xiqu'); sw(ST.shou, 'tianma', 'baiyuan'); sw(ST.shou, 'lei', 'xingxing');
    // 过牌偏少的几个职业，再补职业自己的过牌牌
    sw(ST.huo, 'qd_rongyan', 'qd_yinxin'); sw(ST.huo, 'huoshu', 'qd_yinxin');
    sw(ST.gu, 'xiageng', 'shijing');
    sw(ST.yu, 'hujiao', 'qd_yulu');
    sw(ST.ri, 'yumin', 'feihuang'); sw(ST.ri, 'danghu', 'nieer');
    sw(ST.she, 'qd_qushou', 'changbi'); sw(ST.she, 'yelang', 'qd_xunzong');

    sw(ST.gu, 'shenmu', 'shijing');
   
    sw(ST.shou, 'biyi', 'jingjing', 2); sw(ST.shou, 'qd_pusha', 'qd_shishou');
    // combo
    let [a, b] = CB('huo'); sw(a, 'wenyao', 'jiaojing'); sw(a, 'qiezhi', 'baiyuan'); sw(b, 'xuangui', 'nieer'); sw(b, 'huoshu', 'baiyuan');
    [a, b] = CB('yu'); sw(a, 'yuqiang', 'jiaojing'); sw(a, 'xuangui', 'baiyuan'); sw(b, 'dangkang', 'xu'); sw(b, 'dangkang', 'xuanhuli');
    [a, b] = CB('gu'); sw(a, 'zhunv', 'nieer'); sw(a, 'zhunv', 'baiyuan'); sw(b, 'zhunv', 'nieer'); sw(b, 'xiaoyang', 'xu');
    [a, b] = CB('wu'); sw(a, 'xuangui', 'wugong', 2); sw(b, 'juru', 'wugong'); sw(b, 'juru', 'xiqu');
    [a, b] = CB('ri'); sw(a, 'shangao', 'baiyuan'); sw(a, 'xuangui', 'xuanhuli'); sw(b, 'zhuhuai', 'wanghai'); sw(b, 'dangkang', 'xuanhuli');
    [a, b] = CB('wux'); sw(a, 'suanyu', 'nieer'); sw(a, 'baigu', 'wuchang'); sw(b, 'guiya', 'changshe'); sw(b, 'guiya', 'nieer');
    [a, b] = CB('she'); sw(a, 'xuangui', 'dingling'); sw(a, 'xuangui', 'feihuang'); sw(a, 'zhuhuai', 'nieer'); sw(b, 'xuangui', 'nieer'); sw(b, 'xuangui', 'feihuang');
    [a, b] = CB('shou'); sw(a, 'zhujian', 'baiyuan'); sw(a, 'zhujian', 'xingxing'); sw(b, 'xuangui', 'xiqu'); sw(b, 'xuangui', 'baiyuan');
  }

  // 每副推荐牌组的打法：t 一句话、s 三步、k 关键牌（写牌名，界面里按名字找牌）
  // 第十二版：推荐牌组改回以职业牌为主，每副最多 6 张公共牌，只放跟打法配合的。
  // 第十一版按「电脑对打的胜率」往里塞公共牌，最多塞到 16 张；可电脑不会攒连招，单张能打的牌在它手里显得强，人照着打法玩反而变弱。
  // 这一版从第十一版之前的牌组出发，弱的职业牌加强、超标的削（见各卡定义），再让电脑全场对打几千局核对：每个职业 45%～55%，每副牌组 40% 上下或以上。
  // 第十三版：武将加「涿鹿」，穷奇收割里换掉决九川，禹王锸里换掉陆吾。
  {
    QD.STARTER.huo = D(['quru', 2], ['qd_yinxin', 2], 'baiyuan', 'shujing', ['qd_huoxing', 2], ['conglong', 2], 'chishu', ['qd_liaoyuan', 2], ['feiyi', 2], ['bifang', 2], 'kuangniao', ['wuhui', 2], 'qd_dahan', ['yanhuo', 2], 'qd_lieyan', 'zhurong', ['qd_zuanmu', 2], 'nieer', 'xu', 'fenghuang');
    QD.COMBO.huo.find(x => x[0] === '焚天')[1] = D(['quru', 2], ['qd_huoxing', 2], ['chishu', 2], ['qd_yinhuo', 2], ['qd_juhuo', 2], ['qd_yinxin', 2], ['conglong', 2], 'qiezhi', ['feiyi', 2], ['qd_rongyan', 2], ['qd_dahan', 2], ['qd_lieyan', 2], ['wuhui', 2], ['mingshe', 2], 'jiufeng', 'qd_suihuo', 'zhurong');
    QD.COMBO.huo.find(x => x[0] === '连焚')[1] = D(['bifang', 2], ['feiyi', 2], ['qd_liaoyuan', 2], ['qd_dahan', 2], ['qd_rongyan', 2], 'qd_fenshan', ['mingshe', 2], ['wuhui', 2], ['yanhuo', 2], 'jiufeng', 'zhurong', 'baiyuan', 'huoshu', ['conglong', 2], ['qd_zuanmu', 2], ['qd_yinxin', 2], ['qd_huoxing', 2], 'nieer');
    QD.STARTER.yu = D(['changyou', 2], 'shujing', ['shuima', 2], 'qd_yulu', 'hujiao', ['qd_bingjian', 2], ['qd_bingling', 2], ['huashe', 2], ['mengji', 2], ['qd_buyun', 2], ['fuzhu', 2], 'jiaolong', 'qd_hanchao', 'yuqiang', 'jiaojing', ['qd_hongtao', 2], 'baiyuan', 'yinglong', ['xuangui', 2], 'luwu');
    QD.COMBO.yu.find(x => x[0] === '冰裂')[1] = D(['qd_bingling', 2], ['qd_bingjian', 2], ['qd_jihan', 2], ['qd_buyun', 2], ['qd_hanchao', 2], ['qd_hongtao', 2], 'qd_yulu', 'jiaojing', ['huashe', 2], ['fuzhu', 2], ['jiaolong', 2], ['jimeng', 2], ['shuima', 2], 'baiyuan', 'xuangui', ['shengyu', 2], 'yinglong', 'bingyi');
    QD.COMBO.yu.find(x => x[0] === '冰封千里')[1] = D(['qd_hanchao', 2], 'heyu', 'bingyi', ['qd_chenyuan', 2], ['huashe', 2], ['fuzhu', 2], ['jiaolong', 2], ['shuima', 2], ['mengji', 2], ['qd_bingling', 2], ['qd_bingjian', 2], ['qd_buyun', 2], ['qd_hongtao', 2], 'yinglong', 'gonggong', ['jimeng', 2], 'xu', 'xuanhuli');
    QD.STARTER.gu = D(['shusi', 2], ['lili', 2], ['qd_jigu', 2], ['jufu', 2], 'nieer', ['qd_jinglei', 2], ['haozhi', 2], ['wuluo', 2], ['shijing', 2], 'qd_gujiao', ['qd_pili', 2], ['xiaoyang', 2], 'leishou', 'qd_kuigu', 'kui', ['dangkang', 2], 'xu', 'goumang', 'qd_lvguan');
    QD.COMBO.gu.find(x => x[0] === '轩辕鼓')[1] = D(['shusi', 2], ['lili', 2], ['qd_jigu', 2], ['qd_lvguan', 2], ['wuluo', 2], ['qd_gujiao', 2], ['qd_jinglei', 2], ['qd_pili', 2], 'qd_xuanyuangu', 'leishou', ['qd_kuigu', 2], ['dangkang', 2], ['haozhi', 2], ['xiaoyang', 2], 'qd_zhentian', 'leishen', 'nieer', 'baiyuan');
    QD.COMBO.gu.find(x => x[0] === '雷鼓阵')[1] = D(['haozhi', 2], 'leishou', ['qd_guzhen', 2], ['qd_minggu', 2], ['dangkang', 2], ['xuangui', 2], ['wuluo', 2], ['lili', 2], 'xiageng', 'leishen', 'qd_pili', ['qd_jigu', 2], ['qd_lvguan', 2], ['qd_jinglei', 2], 'qd_zhentian', 'luwu', 'kui', ['xiaoyang', 2], 'nieer');
    QD.STARTER.wu = D(['zhangfu', 2], 'wugong', ['tianquan', 2], ['qd_qingtongge', 2], ['yibi', 2], 'qd_aozhan', 'qd_hengsao', ['xiniu', 2], ['si', 2], 'qd_jueji', 'bo', 'weichen', ['zhuyan', 2], 'qd_ganqi', 'tulou', ['rushou', 2], ['qd_xirang', 2], 'zaochi', 'qiongqi', 'xingtian', 'xiqu');
    QD.COMBO.wu.find(x => x[0] === '禹王锸')[1] = D(['zhangfu', 2], ['xiniu', 2], ['qd_zhengzhao', 2], ['qd_xirang', 2], ['qd_zhucheng', 2], 'qd_jueji', 'qd_yuwangcha', ['qd_ganqi', 2], 'qd_qingtongge', 'zaochi', ['qd_zhan', 2], ['qd_hengsao', 2], ['qd_dianjiang', 2], ['qd_aozhan', 2], ['dangkang', 2], ['wugong', 2], 'daren', 'qd_zhuolu');
    QD.COMBO.wu.find(x => x[0] === '穷奇收割')[1] = D(['qd_aozhan', 2], 'qiongqi', ['yibi', 2], 'weichen', ['qd_zhan', 2], ['rushou', 2], ['qd_hengsao', 2], 'tulou', ['qd_dianjiang', 2], ['si', 2], ['xiniu', 2], ['qd_qingtongge', 2], ['zhuyan', 2], 'qd_ganqi', 'xingtian', 'wugong', 'xiqu', 'bo', 'zaochi', 'qd_zhuolu');
    QD.STARTER.ri = D(['yumin', 2], ['qd_zhi', 2], ['qd_yanggu', 2], ['danghu', 2], ['wucainiao', 2], ['qd_xiheyuri', 2], ['yiniao', 2], ['qd_fusang', 2], ['qd_lieri', 2], ['qd_shirizhi', 2], 'luanniao', 'yanwei', 'qd_rizhong', 'kuafu', 'qd_daluori', 'zhulong', 'jinwu', 'nieer', 'dangkang', 'baiyuan');
    QD.COMBO.ri.find(x => x[0] === '十日并出')[1] = D(['yumin', 2], ['danghu', 2], ['qd_yanggu', 2], ['qd_zhi', 2], ['wucainiao', 2], ['qd_tanggu', 2], ['qd_fusang', 2], ['nvchou', 2], ['qd_lieri', 2], ['qd_shirizhi', 2], ['qd_rizhong', 2], 'luanniao', 'kuafu', 'xuanhuli', 'xuangui', 'jinwu', ['dangkang', 2], 'baiyuan');
    QD.COMBO.ri.find(x => x[0] === '烛照清场')[1] = D(['qd_shirizhi', 2], ['qd_daluori', 2], 'zhulong', 'jinwu', ['luanniao', 2], 'yanwei', ['yiniao', 2], ['xuangui', 2], 'xuanhuli', 'dangkang', ['qd_fusang', 2], ['qd_xiheyuri', 2], ['wucainiao', 2], ['qd_yanggu', 2], ['qd_lieri', 2], 'kuafu', 'luwu', 'wanghai', ['yumin', 2]);
    QD.STARTER.wux = D(['guiya', 2], ['zhiren', 2], 'maomin', 'shujing', 'qd_xueqi', 'qd_yi', ['jiangshi', 2], ['shuigui', 2], ['baigu', 2], ['qd_gu', 2], 'zhanggui', ['fushe', 2], 'nieer', 'wupeng', ['guiguo', 2], 'yufu', 'qd_daiyi', 'shebishi', 'kaiming', 'qd_zhousha', 'zhen', 'xiangliu');
    QD.COMBO.wux.find(x => x[0] === '疫爆')[1] = D(['qd_yi', 2], ['shuigui', 2], ['guiya', 2], ['zhiren', 2], ['qd_xueqi', 2], ['zhanggui', 2], ['fushe', 2], ['qd_yibian', 2], ['qd_daiyi', 2], ['qd_gu', 2], 'shebishi', 'zhen', 'fei', 'xiangliu', 'wuchang', 'baigu', 'nieer', 'suanyu', 'kaiming', 'jubishi');
    QD.COMBO.wux.find(x => x[0] === '以命换命')[1] = D(['zhiren', 2], ['qd_xueqi', 2], ['qd_shengji', 2], ['jiangshi', 2], ['yufu', 2], ['guiguo', 2], ['baigu', 2], ['qd_xueyu', 2], ['wupeng', 2], 'jubishi', 'kaiming', 'qd_jiangshen', ['qd_zhaohun', 2], ['qd_caiyao', 2], 'changshe', 'nieer', 'shirou', ['qd_gu', 2]);
    QD.STARTER.she = D('qd_xunzong', 'feihuang', ['tiangou', 2], ['xiaoyuan', 2], ['yimu', 2], ['qd_funu', 2], ['qd_bansuo', 2], ['qd_chuanyang', 2], ['qigong', 2], ['zheng', 2], 'guanxiong', 'changbi', 'qd_wuhao', ['xuanbao', 2], 'qd_jianyu', 'luoluo', 'mafu', 'erfu', 'xuanhu', 'shujing', 'nieer');
    QD.COMBO.she.find(x => x[0] === '射九日')[1] = D(['tiangou', 2], ['yimu', 2], ['qd_wangong', 2], ['xiaoyuan', 2], ['qd_chuanyang', 2], ['qd_funu', 2], 'changbi', 'qd_xunzong', 'qd_wuhao', ['qigong', 2], ['zheng', 2], ['huangou', 2], ['xuanbao', 2], 'luoluo', 'mafu', 'erfu', 'feihuang', 'nieer', 'dangkang', 'dingling');
    QD.COMBO.she.find(x => x[0] === '伏兵')[1] = D(['qd_funu', 2], ['qd_bansuo', 2], ['qd_qunfu', 2], ['qd_tianwang', 2], ['changbi', 2], ['yimu', 2], 'qd_wuhao', 'qd_luowang', ['zheng', 2], ['huangou', 2], ['xuanbao', 2], ['qigong', 2], ['qd_jianyu', 2], ['luoluo', 2], 'mafu', 'erfu', 'feihuang', 'nieer');
    QD.STARTER.shou = D(['feishu', 2], ['lushu', 2], ['qd_weishi', 2], 'xingxing', 'lei', ['manman', 2], ['jingjing', 2], ['qd_shishou', 2], ['menghuai', 2], ['qiongqiong', 2], 'jiliang', 'qd_pusha', 'xiqu', 'baiyuan', ['maoma', 2], 'qd_maolin', 'zouwu', 'huahuai', 'paoxiao', 'bashe', 'xuanhu');
    QD.COMBO.shou.find(x => x[0] === '百兽率舞')[1] = D(['feishu', 2], ['lushu', 2], 'qd_weishi', ['lei', 2], ['jingjing', 2], ['congcong', 2], ['qd_qunshou', 2], ['qd_benjin', 2], 'jiliang', ['qiongqiong', 2], ['menghuai', 2], 'qd_pusha', ['xuanhu', 2], ['qd_maolin', 2], ['maoma', 2], ['zouwu', 2], 'huahuai');
    QD.COMBO.shou.find(x => x[0] === '独养')[1] = D(['qd_weishi', 2], ['jiliang', 2], ['qd_chenghuangjia', 2], 'bashe', 'paoxiao', ['xuanhu', 2], ['menghuai', 2], ['maoma', 2], ['qd_huaxing', 2], ['qd_pusha', 2], ['qd_shishou', 2], ['tianma', 2], ['qiongqiong', 2], ['zhujian', 2], 'feishu', 'zouwu', 'xiqu', 'baiyuan');
  }
  // 打法说明里「公共牌」那一行：每张公共牌带进来是干什么的
  QD.NEUWHY = { yezhu: '1 费挡一下', shanxiao: '上场就能换随从', zhourao: '法术多就点人', feihuang: '便宜过牌', guanguan: '不怕晕冻', xibian: '护住要紧随从', wenyao: '觉醒提前', ershu: '解掉灼冻晕疫', xingxing: '发现一张公共随从', shujing: '2 费盾', shangao: '削对面攻', dushe: '鳞族多就变大', qiuyu: '护，抗一下', wenwen: '给人加身材', nieer: '回响抽一张', baiyuan: '上场抽一张', maomin: '倮族多就抽牌', diren: '回血', mengniao: '羽族多就变大', jiuwei: '回响留两只狐火', xuangui: '盾+护，前期挡得住', dangkang: '盾，两边少挨打', jingwei: '每回合点一下', qinggeng: '全队解状态', hama: '介族加身材', xiezi: '毒，换掉大怪', wugong: '挨打就抽牌', guanxiong: '3 费盾', xuanyuan: '回响全队 +2 血', wuchang: '回响抽两张', heichi: '带护甲', shuhai: '给人袭', honghong: '鳞族加身材', mengtu: '沉默对面大怪', rong: '挨打变疼', xuanhuli: '手里没牌就补', dingling: '打脸抽牌', feizhi: '吸血', zhi: '打倒随从回满血', changshe: '自己随从死就抽牌', zhujian: '毛族多就变大', xiqu: '打倒随从就抽牌', longyu: '给人护', santou: '全队不被晕', mei: '借对面随从打', xuanshe: '专打大怪', xuanhu: '毛族 +1 攻', lielie: '回响全队得护', xu: '上场抽一张', pingpeng: '风，打两次', dijiang: '全队马上能打', goumang: '全队每回合回血', zhuhuai: '难打死，还回血', jiaojing: '放法术就抽牌', bingfeng: '盾+风', wanghai: '上场抽两张', fenghuang: '全队回血', daren: '倮族全加', luwu: '全队少挨打', tianwu: '8 费清场' };
  QD.DECKTIP = {
    huo: {
      入门: { t: '烧场', d: '给对面随从一层层上灼，灼在它们回合开始自己烧。', s: ['前期瞿如、蚩鼠、主将技「燎」点灼', '中期肥遗、大旱给全场上灼；毕方在场时，带灼的一倒，火往两边蔓延', '手里牌少就打引薪、钻木（对面带灼的越多抽越多）；后期祝融让灼不减层'], k: ['瞿如', '肥遗', '毕方', '引薪', '祝融'] },
      焚天: { t: '灼叠在主将身上打脸', d: '把对面主将身上的灼叠得很高，一回合引爆。', s: ['火星往对面主将身上叠灼；肥遗、大旱、鸣蛇给对面随从上灼，稳住场面', '打聚火（这回合灼不封顶），再引火把层数翻倍', '燧火（每个带灼的敌人多打 2）或觉醒「离火」收尾；窃脂推迟对面觉醒'], k: ['火星', '聚火', '引火', '燧火', '窃脂'] },
      连焚: { t: '全场铺灼，一串串烧', d: '对面全场都带灼，死一只烧两边。', s: ['肥遗、大旱给对面全场上灼', '毕方在场：带灼的随从一倒，火烧到它两边', '焚山一打三，九凤、厌火打带灼的多打；引薪越烧越抽'], k: ['肥遗', '毕方', '大旱', '焚山', '九凤'] },
    },
    yu: {
      入门: { t: '冻住再打', d: '先把对面要紧的随从冻住，再慢慢收拾。', s: ['冰裂、冰凌、化蛇冻住对面的大怪', '孟极直接打死冻着的，夫诸每回合打冻着的；寒潮、洪涛一冻全场', '旋龟挡在前面，布云、雨露补牌；后期应龙按冻着的个数打'], k: ['冰凌', '化蛇', '孟极', '寒潮', '应龙'] },
      冰裂: { t: '冻住主将连打脸', d: '主将冻着时法术翻倍，三张连打。', s: ['冰凌打对面主将并冻住', '极寒：这回合法术伤害翻倍', '冰裂打冻着的改打 4，翻倍就是 8；凑齐之前用寒潮、化蛇拖住'], k: ['冰凌', '极寒', '冰裂', '布云', '寒潮'] },
      冰封千里: { t: '一直冻着，打慢仗', d: '对面的随从大部分时间都动不了。', s: ['寒潮、合窳、共工、洪涛轮流冻全场', '冰夷、计蒙每回合补冻；沉渊把大怪送回手里', '蛟、化蛇冻住要紧的，布云补牌，等应龙收场'], k: ['寒潮', '合窳', '冰夷', '沉渊', '应龙'] },
    },
    gu: {
      入门: { t: '攒鼓落雷', d: '鼓点满三点就落一道雷（打 3 并晕住）。', s: ['主将技「擂鼓」每回合鼓点 +2；武罗、鼓角每回合自己加', '鼓点满了，霹雳改打 8；枭阳、夔把对面晕住', '晕着的随从打起来更疼；急鼓、律管、石怪补牌'], k: ['武罗', '鼓角', '霹雳', '枭阳', '夔'] },
      轩辕鼓: { t: '整局攒鼓，一张劈九道雷', d: '这局攒过的鼓点越多，轩辕鼓落的雷越多。', s: ['数斯、狸力、急鼓、律管攒鼓点，武罗、鼓角每回合自己加', '轩辕鼓：攒过的鼓点每两点落一道雷，最多九道，每道 3 点', '雷兽在场每道雷多打 1；震天、枭阳拖时间'], k: ['急鼓', '武罗', '轩辕鼓', '雷兽', '震天'] },
      雷鼓阵: { t: '守住阵地让对面撞', d: '谁打你的随从谁挨打。', s: ['雷鼓阵：你的随从都变成「谁打它谁挨 1」', '雷兽在场挨打就劈回去；鸣鼓给随从加血上盾，旋龟、夏耕尸当墙', '震天、夔晕住对面全场再收拾'], k: ['雷鼓阵', '鸣鼓', '雷兽', '旋龟', '震天'] },
    },
    wu: {
      入门: { t: '护甲和兵刃', d: '主将越来越硬，随从越打越凶。', s: ['主将技每回合加 3 甲；丈夫、犀加甲，天犬、驳给你戈', '朱厌、一臂、危越打越凶；蓐收直接消灭受伤的随从，穷奇专吃受伤的', '犀渠打死随从就抽牌，息壤加甲又抽牌；鏖战、横扫、决九川清场'], k: ['犀', '驳', '蓐收', '犀渠', '穷奇'] },
      禹王锸: { t: '整局攒甲，一下砸出去', d: '护甲攒到二三十，主将一下打脸。', s: ['犀、征召、息壤、筑城、凿齿、决九川拼命加甲', '当康、大人挡在前面拖时间，横扫、鏖战、决九川清场；对面铺满了，涿鹿一下只留一只', '禹王锸：这回合主将攻击加上全部护甲，一下打对面主将'], k: ['筑城', '凿齿', '决九川', '禹王锸', '干戚'] },
      穷奇收割: { t: '先让全场掉血，再一只只收', d: '受伤的随从是穷奇的饭。', s: ['鏖战、横扫、土蝼让对面全场都受伤', '穷奇打受伤的随从直接打倒，斩获还能再打一次', '蓐收、觉醒「伐」一次清掉受过伤的；场面被压住，涿鹿翻盘'], k: ['鏖战', '横扫', '土蝼', '穷奇', '蓐收'] },
    },
    ri: {
      入门: { t: '攒日', d: '日攒得越多，清场越狠。', s: ['主将技、咸池、十日炙、扶桑攒日（最多九个）', '大荒落日按日数打对面全场；觉醒「十日并出」攒几个落几个', '延维、夸父撑场；烛龙清场还能攒日'], k: ['咸池', '十日炙', '大荒落日', '夸父', '烛龙'] },
      十日并出: { t: '攒满九个日一口气打出去', d: '九个日 = 十八点伤害。', s: ['咸池、汤谷、夸父、主将技拼命攒日', '鸾鸟给随从上护，旋龟、当康挡着，拖到攒满', '日中每个日打 2；金乌攒满再落十个'], k: ['咸池', '汤谷', '夸父', '日中', '金乌'] },
      烛照清场: { t: '反复清场打慢仗', d: '对面铺多少清多少。', s: ['十日炙、大荒落日、烛龙轮流清对面全场', '羲和驭日拿两个日换两张牌', '鸾鸟、延维保住自己的随从，后期金乌收尾'], k: ['十日炙', '大荒落日', '烛龙', '羲和驭日', '金乌'] },
    },
    wux: {
      入门: { t: '拿血换牌，疫慢慢磨', d: '疫每回合掉层数那么多血，而且不会少。', s: ['主将技掉 1 血抽一张；纸人、血契也是拿血换牌', '水鬼、疫、大疫给对面染疫；僵尸、鬼国、鱼妇有复生，死了还能站起来', '巫彭、蛊、白骨把血补回来；咒杀点掉大怪'], k: ['纸人', '水鬼', '大疫', '鬼国', '咒杀'] },
      疫爆: { t: '叠疫，一张引爆', d: '疫叠满了再变。', s: ['疫、水鬼、大疫、蜚、相柳给对面随从一层层叠疫', '酸与、据比尸拖住场面', '疫变：按每只的疫层数 ×2 打一下'], k: ['水鬼', '大疫', '蜚', '疫变', '相柳'] },
      以命换命: { t: '先让自己的死，最后一起拉回来', d: '血越少，巫咸降神越便宜。', s: ['牲祭、血雨让自己的随从倒下（顺便抽牌），聂耳的回响也抽一张', '招魂先拉回一只；灵山采药回血', '巫咸降神：拉回四只最贵的'], k: ['牲祭', '血雨', '聂耳', '招魂', '巫咸降神'] },
    },
    she: {
      入门: { t: '箭和伏', d: '主将技每回合射一箭，伏扣着等对面踩。', s: ['一目、乌号弓让每一箭更疼；伏弩、绊索扣着，对面一动就翻开', '狰、玄豹、罗罗有袭，上场就能打随从', '箭雨清小怪，贰负杀最大的；寻踪、长臂专抽伏'], k: ['一目', '乌号弓', '伏弩', '玄豹', '贰负'] },
      射九日: { t: '一回合射很多箭', d: '主将技一回合用四次。', s: ['场上放一目、乌号弓，每一箭多打', '挽弓：这回合主将技再用三次、不花符力', '钉灵、马腹打脸收尾'], k: ['一目', '乌号弓', '挽弓', '马腹', '钉灵'] },
      伏兵: { t: '扣满伏，一口气全翻开', d: '伏越多，天网一下越疼。', s: ['伏弩、绊索、群伏、罗网先扣着', '天网：把扣着的伏全部翻开发动，再抽两张', '玄豹在场：每翻一个伏随机打 3；长臂专抽伏'], k: ['群伏', '伏弩', '天网', '玄豹', '长臂'] },
    },
    shou: {
      入门: { t: '铺场', d: '小兽越多越强。', s: ['主将技每回合召一只小兽；鹿蜀、类一张召两只', '蛮蛮让两边的随从 +1 攻；茂林、驺吾全体加强', '狍鸮、巴蛇当大哥；精精、狌狌边铺边抽，玄虎吃毛族加成'], k: ['鹿蜀', '蛮蛮', '茂林', '驺吾', '狍鸮'] },
      百兽率舞: { t: '铺满一回合冲脸', d: '小兽铺满，全体加攻一起打。', s: ['鹿蜀、类、群兽把场铺满', '群兽奔突全体 +2 攻得袭；驺吾让刚上场的也能打', '觉醒「百兽率舞」再全体 +1/+1'], k: ['群兽', '群兽奔突', '驺吾', '猾褢', '茂林'] },
      独养: { t: '喂大一只，一回合打两次', d: '一只养到十几攻，再给它风。', s: ['喂食、吉量把一只随从喂大', '乘黄之驾给它风（一回合打两次），这回合就能打', '化形把对面的大怪变成小兽；狍鸮、巴蛇越吃越大'], k: ['喂食', '吉量', '乘黄之驾', '化形', '巴蛇'] },
    },
  };

  /* ---------- 冒险首领（第一版的五章，改成新规则） ---------- */
  BOSS.huahuai = { hp: 22, pw: ['钻地', 2, 'em', '对一个敌方随从打 2。', (G, s, t) => dmg(G, t, 2, { side: s, sp: 1 })] };
  BOSS.gu = { hp: 18, pw: ['赤喙', 2, 'ec', '对一个敌人打 1，上一层灼。', (G, s, t) => { dmg(G, t, 1, { side: s, sp: 1 }); burn(G, t, 1); }] };
  BOSS.paoxiao = { hp: 18, pw: ['虎齿', 2, 'em', '对一个敌方随从打 2，自己回 2 血。', (G, s, t) => { dmg(G, t, 2, { side: s, sp: 1 }); heal(G, hero(s), 2); }] };
  BOSS.fei = { hp: 20, pw: ['疫气', 2, 'em', '一个敌方随从和它两边的染一层疫（每回合掉 1，不会少）。', (G, s, t) => { const A = adj(G, t); E.plague(G, t, 1); A.forEach(n => E.plague(G, n, 1)); }] };
  BOSS.jiaochong = { hp: 28, pw: ['蜂群', 2, null, '随机打敌人两下，各 1 点。', (G, s) => { for (let i = 0; i < 2; i++) dmg(G, pick(G, foe(G, s).concat([hero(1 - s)])), 1, { side: s, sp: 1 }); }] };
  /* ---------- 冒险第六到十五章：海经、大荒经 ---------- */
  BOSS.zaochi = { hp: 20, pw: ['凿齿', 2, 'em', '对一个敌方随从打 2。', (G, s, t) => dmg(G, t, 2, { side: s, sp: 1 })] };
  BOSS.xingtian = { hp: 28, pw: ['舞干戚', 2, null, '加 2 点护甲，随机打一个敌人 1。', (G, s) => { armor(G, s, 2); dmg(G, pick(G, foe(G, s).concat([hero(1 - s)])), 1, { side: s, sp: 1 }); }] };
  BOSS.xiangliu = { hp: 40, pw: ['九首', 2, null, '对面所有随从染一层疫。', (G, s) => foe(G, s).forEach(m => E.plague(G, m, 1))] };
  BOSS.tianwu = { hp: 38, pw: ['八首', 2, null, '对面所有随从各打 1。', (G, s) => foe(G, s).forEach(m => dmg(G, m, 1, { side: s, sp: 1 }))] };
  BOSS.bashe = { hp: 24, pw: ['吞象', 2, 'em', '对一个敌方随从打 2；打倒了，自己回 3 血。', (G, s, t) => { dmg(G, t, 2, { side: s, sp: 1 }); if (t.hp <= 0) heal(G, hero(s), 3); }] };
  BOSS.erfu = { hp: 34, pw: ['贰负之臣', 2, null, '召一只 1/1 的伏兵，对面主将打 1。', (G, s) => { summon(G, s, 'tk_ambush'); dmg(G, hero(1 - s), 1, { side: s, sp: 1 }); }] };
  BOSS.bingyi = { hp: 38, pw: ['河伯', 2, 'ec', '冻住一个敌人，再打 1。', (G, s, t) => { freeze(G, t); dmg(G, t, 1, { side: s, sp: 1 }); }] };
  BOSS.leishen = { hp: 30, pw: ['雷泽', 2, null, '随机劈对面一个随从 2 点并晕住（没有随从就劈主将）。', (G, s) => { const t = pick(G, foe(G, s)); if (t) { E.ev(G, { e: 'thunder', u: t.uid }); dmg(G, t, 2, { side: s, sp: 1 }); stun(G, t); } else { E.ev(G, { e: 'thunder', hero: 1 - s }); dmg(G, hero(1 - s), 2, { side: s, sp: 1 }); } }] };
  BOSS.chiyou = { hp: 34, pw: ['五兵', 2, null, '随机打敌人两下，各 1 点。', (G, s) => { for (let i = 0; i < 2; i++) dmg(G, pick(G, foe(G, s).concat([hero(1 - s)])), 1, { side: s, sp: 1 }); }] };
  BOSS.gonggong = { hp: 44, pw: ['怒触不周', 3, null, '对其他所有随从打 2（自己的也挨）。', (G, s) => { foe(G, s).concat(own(G, s)).forEach(m => dmg(G, m, 2, { side: s, sp: 1 })); }] };
  QD.ADV = [['huahuai', 0], ['gu', 1], ['paoxiao', 2], ['fei', 3], ['jiaochong', 4], ['zaochi', 5], ['xingtian', 6], ['xiangliu', 7], ['tianwu', 8], ['bashe', 9], ['erfu', 10], ['bingyi', 11], ['leishen', 12], ['chiyou', 13], ['gonggong', 14]].map(([boss, ci]) => ({ boss, ci }));
  // 首通奖励：灵符、兽魂、玉屑
  QD.ADVREW = [[3, 30, 150], [4, 40, 200], [5, 50, 250], [6, 60, 300], [8, 80, 400], [8, 80, 400], [8, 90, 450], [9, 100, 500], [9, 110, 550], [10, 120, 600], [10, 130, 650], [11, 140, 700], [12, 150, 750], [13, 160, 800], [15, 200, 1000]];
  // 首领牌组：这一章的杂兵各三张（做好了的用正式卡，没做的用自动配的）、精英两张、首领那张、再加四张公共卡
  QD.bossDeck = ci => {
    const ch = CH3[ci], up = [0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3][ci], L = [];
    const card = (k, cost, plus) => C[k] && C[k].collect && C[k].kind === 'm' ? k : QD.auto(k, cost, plus);
    ch.mons.forEach((k, i) => { const cost = [1, 2, 2, 3, 3, 4, 4][i] || 3; for (let j = 0; j < 3; j++) L.push(card(k, cost, up)); });
    if (ch.elite) for (let j = 0; j < 2; j++) L.push(card(ch.elite, 5, 1 + up));
    L.push(card(ch.boss, 7, 2 + up));
    const fill = ['xuangui', 'shangao', 'zhuhuai', 'xiqu', 'jiuwei', 'daren', 'wanghai', 'hama'];
    for (let i = 0; L.length < 30; i++) L.push(fill[i % fill.length]);
    return L.slice(0, 30);
  };

  /* ================= 新玩法：残局、乱斗、竞技 ================= */
  // 残局：摆好的局面，这一回合要打死对面。me/foe：[卡, {改的值}]；sick:0 表示这回合能打
  QD.PUZ = [
    { n: '十日并出', cls: 'ri', foe: 'wu', tip: '日越多，「日中」越痛。', hp: [12, 16], mana: 6, sun: 7, hand: ['qd_lieri', 'qd_yanggu', 'qd_rizhong', 'qd_zhi'], me: [], foeB: [['xuangui'], ['dangkang']] },
    { n: '百鸟朝凤', cls: 'huo', foe: 'yu', tip: '凤皇在场，别的羽族都 +1 攻。', hp: [10, 10], mana: 8, hand: ['fenghuang', 'mengniao', 'qd_huoxing'], me: [['quru', { sick: 0 }], ['qiezhi', { sick: 0 }], ['kuangniao', { sick: 0 }]], foeB: [['changyou']] },
    { n: '射九日', cls: 'she', foe: 'gu', tip: '先射一箭，再挽弓；三只挡路的都得射倒。', hp: [14, 8], mana: 4, weapon: ['qd_wuhao', 2, 2], hand: ['qd_wangong', 'qd_chuanyang'], me: [['yimu', { sick: 0 }], ['luoluo', { sick: 0 }]], foeB: [['dangkang'], ['xuangui'], ['zhujian']] },
    { n: '百兽率舞', cls: 'shou', foe: 'huo', tip: '虎啸让毛族 +1 攻，群兽奔突让大家都能冲。', hp: [9, 15], mana: 7, hand: ['qd_benjin', 'xuanhu', 'qd_weishi'], me: [['lushu', { sick: 0 }], ['lei', { sick: 0 }], ['feishu', { sick: 0 }], ['congcong', { sick: 0 }]], foeB: [['xuangui']] },
    { n: '疫变', cls: 'wux', foe: 'wu', tip: '疫叠满了再变。', hp: [8, 5], mana: 4, hand: ['qd_yibian', 'qd_yi', 'qd_gu'], me: [['guiguo', { sick: 0 }], ['jiangshi', { sick: 0 }], ['baigu', { sick: 0, kw: {} }]], foeB: [['zhujian', { st: { psn: 2 } }], ['xuangui', { st: { psn: 1 } }]] },
    { n: '伏兵四起', cls: 'she', foe: 'yu', tip: '两只玄豹看着呢：伏每翻开一个，它们各射一箭。', hp: [6, 8], mana: 5, traps: ['qd_funu', 'qd_bansuo', 'qd_luowang'], hand: ['qd_tianwang', 'qd_jianyu'], me: [['xuanbao', { sick: 0 }], ['xuanbao', { sick: 0 }]], foeB: [['xuangui'], ['dangkang'], ['zhujian']] },
    { n: '冰裂', cls: 'yu', foe: 'huo', tip: '先把主将冻住，极寒让法术翻倍。', hp: [10, 11], mana: 7, hand: ['qd_buyun', 'qd_bingjian', 'qd_jihan', 'qd_bingling'], me: [], foeB: [['dangkang'], ['xuangui']] },
    { n: '焚天', cls: 'huo', foe: 'wu', tip: '燧火看对面有几个带灼的角色——先让火烧遍。', hp: [12, 13], mana: 9, fburn: 1, hand: ['qd_suihuo', 'qd_huoxing', 'qd_liaoyuan'], me: [], foeB: [['dangkang'], ['zhujian'], ['xuangui']] },
    { n: '禹王锸', cls: 'wu', foe: 'shou', tip: '护甲越厚，锸越重。顺序要对。', hp: [20, 15], armor: 12, mana: 8, hand: ['qd_yuwangcha', 'qd_zhan', 'qd_xirang'], me: [], foeB: [['maoma'], ['lushu']] },
  ];
  // 乱斗：每天换一条规矩
  QD.BRAWL = [
    { n: '群魔乱舞', d: '两边的牌组都是从所有卡里随机抓的 30 张，职业照选。', rnd: 1 },
    { n: '五符开局', d: '两边一开始就有五点符力。', mods: { start: 4 } },
    { n: '主将齐出', d: '主将技不花符力（每回合还是一次）。', mods: { pw0: 1 } },
    { n: '山海膏腴', d: '所有随从上场时 +1/+1。', mods: { buff: 1 } },
    { n: '镜中斗', d: '两边拿同一副 combo 牌组对打。', mirror: 1 },
  ];
  QD.brawlToday = day => QD.BRAWL[(Math.abs(day | 0)) % QD.BRAWL.length];
  // 竞技选牌：每次给同一品级的三张，品级按 普通 60、稀有 25、史诗 11、传说 4
  QD.draftPool = cls => Object.values(C).filter(c => c.collect && (c.cls === cls || c.cls === 'n') && c.k !== 'qd_fu');
  QD.draftOpts = (cls, deck, rnd) => {
    const r = rnd(), rar = r < .6 ? 0 : r < .85 ? 1 : r < .96 ? 2 : 3, cnt = {}; deck.forEach(k => cnt[k] = (cnt[k] || 0) + 1);
    let L = QD.draftPool(cls).filter(c => c.rar === rar && (cnt[c.k] || 0) < (rar === 3 ? 1 : 2)); if (L.length < 3) L = QD.draftPool(cls).filter(c => (cnt[c.k] || 0) < (c.rar === 3 ? 1 : 2));
    const out = []; while (out.length < 3 && L.length) { const i = Math.floor(rnd() * L.length); out.push(L.splice(i, 1)[0].k); } return out;
  };
  // 电脑选：看身材、本事、费用曲线
  QD.draftScore = (k, deck) => { const c = C[k], n = deck.filter(x => C[x].cost === c.cost).length, cls = c.cls !== 'n' ? 1 : 0;
    const body = c.kind === 'm' ? (c.atk + c.hp) / Math.max(1, c.cost) : 1.6; return body + (c.val || 0) * .5 + c.rar * .4 + cls * .3 - Math.max(0, n - 4) * .5 - (c.cost >= 7 ? .4 : 0) + (c.txt && c.txt.includes('抽') ? .3 : 0); };
  QD.aiDraft = (cls, rnd) => { const d = []; for (let i = 0; i < 30; i++) { const o = QD.draftOpts(cls, d, rnd); o.sort((a, b) => QD.draftScore(b, d) - QD.draftScore(a, d)); d.push(o[0]); } return d; };
  QD.randomDeck = (rnd) => { const L = Object.values(C).filter(c => c.collect && c.k !== 'qd_fu' && (c.cls === 'n' || QD.CLS[c.cls].on)), d = []; while (d.length < 30) { const c = L[Math.floor(rnd() * L.length)]; if (d.filter(x => x === c.k).length < (c.rar === 3 ? 1 : 2)) d.push(c.k); } return d; };
  // 把残局摆出来
  QD.setupPuzzle = (P) => {
    const G = QD.newGame({ cls: [P.cls, P.foe], hero: [QD.CLS[P.cls].hero, QD.CLS[P.foe].hero], decks: [QD.STARTER[P.cls], QD.STARTER[P.foe]], seed: 4242, first: 0, ai: [0, 1], hp: P.hp, mull: 1 });
    const A = G.P[0], B = G.P[1]; G.mull = 0; G.puz = 1; G.t = 9;
    A.hand = P.hand.slice(); A.max = A.mana = P.mana; A.sun = P.sun || 0; A.traps = (P.traps || []).slice(); A.armor = P.armor || 0; A.turns = 6; A.awAt = P.aw ? 0 : 99; B.turns = 6; B.burn = P.fburn || 0; B.hand = ['xuangui', 'dangkang', 'shangao']; B.max = B.mana = P.mana;
    if (P.weapon) A.weapon = { cid: P.weapon[0], atk: P.weapon[1], dur: P.weapon[2] };
    const put = (s, L) => L.forEach(([k, o]) => { const m = E.summon(G, s, k); if (m && o) { for (const f of Object.keys(o)) if (f === 'st') Object.assign(m.st, o.st); else if (f === 'kw') m.kw = Object.assign({}, C[k].kw, o.kw); else m[f] = o[f]; } if (m && s === 1) m.sick = 0; });
    put(0, P.me); put(1, P.foeB); G.ev = []; return G;
  };
})();
