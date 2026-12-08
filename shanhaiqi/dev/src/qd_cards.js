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
  M('quru', 'huo', 0, 1, 1, 2, '', '登场：一个敌人上一层灼。', { tgt: 'ec', play: (G, s, me, t) => burn(G, t, 1) });
  M('huoshu', 'huo', 0, 1, 2, 1, '', '倒下：随机一个敌人上一层灼。', { death: (G, s) => burn(G, pick(G, foe(G, s).concat([hero(1 - s)])), 1) });
  M('conglong', 'huo', 0, 2, 1, 4, '盾', '盾。谁打它，谁上一层灼。', { attacked: (G, me, a) => burn(G, a, 1) });
  M('chishu', 'huo', 0, 2, 2, 2, '', '登场：对面主将上两层灼。', { play: (G, s) => burn(G, hero(1 - s), 2) });
  M('qiezhi', 'huo', 1, 2, 2, 3, '', '登场：偷走对面 20 点怒气。', { play: (G, s) => { const O = G.P[1 - s], v = Math.min(20, O.rage); O.rage -= v; G.P[s].rage = Math.min(100, G.P[s].rage + v); ev(G, { e: 'rage', s, v: G.P[s].rage }); } });
  M('feiyi', 'huo', 1, 3, 2, 3, '', '登场：对面所有随从上一层灼。', { play: (G, s) => foe(G, s).forEach(m => burn(G, m, 1)), val: 1 });
  M('bifang', 'huo', 1, 3, 3, 3, '射', '射。带灼的敌方随从倒下时，火蔓延到它两边的随从。', { aura: { spread: 1 }, val: 1 });
  M('kuangniao', 'huo', 0, 3, 3, 4, '', '受伤以后 +2 攻。', { hurt: (G, me) => buff(G, me, 2, 0) });
  M('mingshe', 'huo', 0, 4, 3, 4, '射', '射。每回合结束：随机一个敌人上一层灼。', { end: (G, s) => burn(G, pick(G, foe(G, s).concat([hero(1 - s)])), 1), val: 2 });
  M('wuhui', 'huo', 0, 4, 4, 4, '', '登场：一个敌人上两层灼。', { tgt: 'ec', play: (G, s, me, t) => burn(G, t, 2) });
  M('yanhuo', 'huo', 2, 5, 5, 5, '射', '射。打带灼的敌人，伤害 +2。', { vs: (G, me, t) => E.burnOf(t) || (isH(t) && G.P[t.hero].burn) ? 2 : 0 });
  M('jiufeng', 'huo', 2, 6, 4, 6, '风', '风（一回合能打两次）。打带灼的敌人，伤害 +1。', { vs: (G, me, t) => E.burnOf(t) || (isH(t) && G.P[t.hero].burn) ? 1 : 0 });
  M('zhurong', 'huo', 3, 6, 4, 5, '射', '射。你上的灼不会少（一直按原来的层数烧）。登场：对面每只带灼的随从当场烧一次。', { aura: { burnKeep: 1 }, val: 3, play: (G, s) => { for (const m of foe(G, s)) if (m.st.burn) dmg(G, m, m.st.burn, { side: s, dot: 1 }); } });
  M('gu', 'huo', 3, 7, 6, 6, '', '化为鵕鸟，见则大旱。登场：对面所有角色上两层灼。', { play: (G, s) => { foe(G, s).forEach(m => burn(G, m, 2)); burn(G, hero(1 - s), 2); }, val: 1 });
  S('qd_huoxing', 'huo', 0, 'quru', '火星', 1, '对一个敌人打 1，上一层灼。', 'ec', (G, s, t) => { sdmg(G, s, t, 1); burn(G, t, 1); });
  S('qd_liaoyuan', 'huo', 0, 'feiyi', '燎原', 2, '对面所有随从上一层灼。', null, (G, s) => foe(G, s).forEach(m => burn(G, m, 1)));
  S('qd_yinhuo', 'huo', 1, 'bifang', '引火', 2, '一个带灼的敌人：灼的层数翻倍（最多五层；有聚火不封顶）。', 'ecb', (G, s, t) => burn(G, t, isH(t) ? G.P[t.hero].burn : t.st.burn), { combo: 1 });
  S('qd_yinxin', 'huo', 1, 'wuhui', '引薪', 2, '抽一张牌；对面每有一只带灼的随从，再抽一张（最多再抽两张）。', null, (G, s) => draw(G, s, 1 + Math.min(2, foe(G, s).filter(m => m.st.burn).length)));
  S('qd_zuanmu', 'huo', 0, 'chishu', '钻木', 1, '抽一张牌；对面有带灼的角色，再抽一张。', null, (G, s) => draw(G, s, 1 + (foe(G, s).some(m => m.st.burn) || G.P[1 - s].burn ? 1 : 0)));
  S('qd_juhuo', 'huo', 2, 'gu', '聚火', 2, '这回合你上的灼没有上限（不止五层），抽一张牌。（combo「焚天」：主将身上叠灼 → 聚火 → 引火翻倍 → 离火引爆）', null, (G, s) => { G.P[s].noCap = 1; draw(G, s, 1); }, { setup: 1, combo: 1 });
  S('qd_rongyan', 'huo', 0, 'yanhuo', '熔岩', 3, '对一个随从打 3；它带灼，再打 2。', 'am', (G, s, t) => { const b = t.st.burn; sdmg(G, s, t, 3); if (b && t.hp > 0) sdmg(G, s, t, 2); });
  S('qd_huoqiang', 'huo', 1, 'conglong', '火墙', 3, '召两堵 0/3 的火墙：盾，谁打它谁上一层灼。', null, (G, s) => { summon(G, s, 'tk_wall'); summon(G, s, 'tk_wall'); });
  S('qd_dahan', 'huo', 1, 'gu', '大旱', 4, '对面所有随从各打 2，上一层灼。', null, (G, s) => foe(G, s).forEach(m => { sdmg(G, s, m, 2); burn(G, m, 1); }));
  S('qd_lieyan', 'huo', 0, 'zhurong', '烈焰', 4, '对一个角色打 5。', 'ac', (G, s, t) => sdmg(G, s, t, 5));
  S('qd_fenshan', 'huo', 2, 'jiufeng', '焚山', 6, '对一个随从打 6，它两边的随从各打 3。', 'am', (G, s, t) => { const A = adj(G, t); sdmg(G, s, t, 6); A.forEach(n => sdmg(G, s, n, 3)); });
  S('qd_suihuo', 'huo', 2, 'mingshe', '燧火', 6, '对面主将打 4；对面每有一个带灼的角色，多打 2。', null, (G, s) => sdmg(G, s, hero(1 - s), 4 + 2 * (foe(G, s).filter(m => m.st.burn).length + (G.P[1 - s].burn ? 1 : 0))));

  /* ================= 雨师：冻住、抽牌、大法术 ================= */
  M('changyou', 'yu', 0, 1, 1, 1, '', '见则大水。登场：冻住一个敌方随从。', { tgt: 'em', play: (G, s, me, t) => freeze(G, t) });
  M('lingyu', 'yu', 0, 1, 1, 2, '', '倒下：抽一张法术。', { death: (G, s) => drawWhere(G, s, c => c.kind === 's') });
  M('shuima', 'yu', 0, 2, 2, 3, '', '打到的随从冻住。', { hitFrz: 1 });
  M('hujiao', 'yu', 0, 2, 2, 2, '', '打冻着的随从，伤害 +2。', { vs: (G, me, t) => !isH(t) && t.st.frz ? 2 : 0 });
  M('shengyu', 'yu', 0, 2, 1, 3, '', '法术伤害 +1。', { aura: { sp: 1 } });
  M('yushiqie', 'yu', 0, 3, 3, 3, '', '登场：抽一张法术。', { play: (G, s) => drawWhere(G, s, c => c.kind === 's') });
  M('heluo', 'yu', 1, 3, 1, 2, '', '一首十身。登场：召两只 1/1 的鱼身。', { play: (G, s, me) => { const B = G.P[s].board, i = B.indexOf(me); summon(G, s, 'tk_fish', i + 1); summon(G, s, 'tk_fish', i); } });
  M('huashe', 'yu', 1, 3, 3, 4, '', '登场：冻住一个敌方随从和它两边的。', { tgt: 'em', play: (G, s, me, t) => { const A = adj(G, t); freeze(G, t); A.forEach(n => freeze(G, n)); } });
  M('mengji', 'yu', 1, 4, 3, 3, '袭', '袭。打冻着的随从，直接把它打倒。', { vs: (G, me, t) => !isH(t) && t.st.frz ? 99 : 0 });
  M('fuzhu', 'yu', 1, 4, 4, 5, '', '每回合结束：冻着的敌方随从各打 1。', { end: (G, s) => foe(G, s).forEach(m => m.st.frz && dmg(G, m, 1, { side: s, sp: 1 })), val: 1 });
  M('jimeng', 'yu', 1, 4, 3, 4, '射', '射。每回合结束：随机一个敌人打 1，冻住它。', { end: (G, s) => { const t = pick(G, foe(G, s).concat([hero(1 - s)])); dmg(G, t, 1, { side: s, sp: 1 }); freeze(G, t); }, val: 2 });
  M('jiaolong', 'yu', 0, 4, 4, 5, '', '兴水。登场：冻住攻击最高的敌方随从。', { play: (G, s) => freeze(G, topAtk(G, foe(G, s))) });
  M('yuqiang', 'yu', 2, 5, 4, 5, '', '法术伤害 +1。你的法术打中的随从会冻住。', { aura: { sp: 1, frzSpell: 1 }, val: 2 });
  M('heyu', 'yu', 2, 6, 4, 6, '', '见则大水。登场：冻住对面所有随从。', { play: (G, s) => foe(G, s).forEach(m => freeze(G, m)) });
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
  M('shusi', 'gu', 0, 1, 1, 2, '', '登场：鼓点 +1。', { play: (G, s) => drum(G, s, 1) });
  M('lili', 'gu', 0, 2, 1, 3, '盾', '盾。登场：鼓点 +1。', { play: (G, s) => drum(G, s, 1) });
  M('jufu', 'gu', 0, 2, 2, 2, '', '善投。登场：对一个敌方随从打 1，晕住它。', { tgt: 'em', play: (G, s, me, t) => { dmg(G, t, 1, { side: s }); stun(G, t); } });
  M('zhunv', 'gu', 0, 2, 2, 2, '', '登场：晕住一个敌方随从。', { tgt: 'em', play: (G, s, me, t) => stun(G, t) });
  M('ousi', 'gu', 0, 2, 1, 3, '', '登场：给一个友方随从护（挡一次伤害）。', { tgt: 'fm', play: (G, s, me, t) => give(G, t, 'shield') });
  M('haozhi', 'gu', 0, 3, 3, 4, '', '毛如笄：谁打它，谁挨 2 点。', { aura: { thorn: 2 } });
  M('shijing', 'gu', 0, 3, 2, 5, '盾', '盾。');
  M('shenmu', 'gu', 0, 3, 3, 3, '', '打晕着的随从，伤害翻倍。', { vs: (G, me, t) => !isH(t) && t.st.stun ? E.atkOf(G, me) : 0 });
  M('qinchong', 'gu', 0, 3, 2, 3, '', '登场：晕住攻击最高的敌方随从。', { play: (G, s) => stun(G, topAtk(G, foe(G, s))) });
  M('wuluo', 'gu', 1, 3, 3, 4, '', '鸣玉。每回合开始：鼓点 +1。', { start: (G, s) => drum(G, s, 1), val: 2 });
  M('xiaoyang', 'gu', 2, 4, 4, 5, '', '见人则笑。每回合结束：随机晕住一个敌方随从。', { end: (G, s) => stun(G, pick(G, foe(G, s).filter(m => !m.st.stun))), val: 2 });
  M('xiageng', 'gu', 0, 4, 4, 5, '盾', '盾。无首：不会被晕、冻。', { aura: { noCtl: 1 } });
  M('leishou', 'gu', 3, 6, 5, 7, '', '鼓腹：我方随从挨打时，一道雷劈回打它的那只（1 点）。落雷多打 1。', { aura: { retal: 1, thunderUp: 1 }, val: 3 });
  M('kui', 'gu', 3, 7, 6, 7, '', '其声如雷。登场：晕住对面所有随从。打晕着的随从，伤害翻倍。', { play: (G, s) => foe(G, s).forEach(m => stun(G, m)), vs: (G, me, t) => !isH(t) && t.st.stun ? E.atkOf(G, me) : 0 });
  M('leishen', 'gu', 3, 8, 6, 8, '', '鼓其腹。每回合结束：落一道雷（随机敌方随从打 3 并晕住）。', { end: (G, s) => thunder(G, s), val: 3 });
  S('qd_jigu', 'gu', 0, 'shusi', '急鼓', 1, '鼓点 +1，抽一张牌。', null, (G, s) => { drum(G, s, 1); draw(G, s, 1); });
  S('qd_zhen', 'gu', 0, 'zhunv', '震', 1, '晕住一个随从。', 'am', (G, s, t) => stun(G, t));
  S('qd_jinglei', 'gu', 0, 'jufu', '惊雷', 2, '对一个随从打 2，晕住它；鼓点每有一点，多打 1。', 'am', (G, s, t) => { sdmg(G, s, t, 2 + (G.P[s].drum || 0)); stun(G, t); });
  S('qd_minggu', 'gu', 1, 'lili', '鸣鼓', 2, '一个友方随从 +1/+3，得盾。', 'fm', (G, s, t) => { buff(G, t, 1, 3); give(G, t, 'taunt'); });
  S('qd_guzhen', 'gu', 1, 'haozhi', '雷鼓阵', 3, '你的随从都得「谁打它，谁挨 1」；鼓点 +1。', null, (G, s) => { own(G, s).forEach(m => { m.kw.thorn1 = true; ev(G, { e: 'kw', u: m.uid, k: 'thorn1' }); }); drum(G, s, 1); });
  S('qd_gujiao', 'gu', 1, 'wuluo', '鼓角', 3, '召一只 2/3 的鼓手：每回合开始鼓点 +1。', null, (G, s) => summon(G, s, 'tk_drum'));
  S('qd_lvguan', 'gu', 0, 'wuluo', '律管', 3, '抽两张牌，鼓点 +1。', null, (G, s) => { draw(G, s, 2); drum(G, s, 1); });
  S('qd_xuanyuangu', 'gu', 3, 'leishou', '轩辕鼓', 7, '黄帝以夔皮为鼓、雷兽之骨为桴。落雷：这一局你攒过的鼓点每有两点，落一道（最多九道），每道随机劈对面一个角色 3 点。（combo：整局攒鼓点）', null, (G, s) => { const n = Math.min(9, Math.floor((G.P[s].drumAll || 0) / 2)); for (let i = 0; i < n && G.over == null; i++) { const t = pick(G, foe(G, s).filter(m => m.hp > 0).concat([hero(1 - s)])); ev(G, { e: 'thunder', s, u: t && !isH(t) ? t.uid : null, hero: t && isH(t) ? t.hero : null }); dmg(G, t, 3 + E.auraSum(G, s, 'thunderUp'), { side: s, sp: 1 }); deaths(G); } }, { combo: 1 });
  S('qd_pili', 'gu', 1, 'leishou', '霹雳', 4, '对一个随从打 4，晕住它；鼓点满了（3 点）改打 8。', 'am', (G, s, t) => { sdmg(G, s, t, (G.P[s].drum || 0) >= 2 ? 8 : 4); stun(G, t); });
  S('qd_kuigu', 'gu', 2, 'kui', '夔鼓', 5, '落两道雷，鼓点 +1。', null, (G, s) => { thunder(G, s); deaths(G); thunder(G, s); deaths(G); drum(G, s, 1); });
  S('qd_zhentian', 'gu', 2, 'leishen', '震天', 6, '晕住对面所有随从，对面每只随从打 2。', null, (G, s) => foe(G, s).forEach(m => { sdmg(G, s, m, 2); stun(G, m); }));
  S('qd_leiting', 'gu', 2, 'leishen', '雷霆万钧', 8, '对所有敌人打 3，晕住对面随从。', null, (G, s) => { foe(G, s).forEach(m => { sdmg(G, s, m, 3); stun(G, m); }); sdmg(G, s, hero(1 - s), 3); });

  /* ================= 武将：兵刃、护甲、斩残血 ================= */
  M('zhangfu', 'wu', 0, 1, 1, 2, '', '衣冠带剑。登场：加 2 点护甲。', { play: (G, s) => armor(G, s, 2) });
  M('yibi', 'wu', 0, 2, 2, 3, '', '受伤以后 +2 攻。', { hurt: (G, me) => buff(G, me, 2, 0) });
  M('juru', 'wu', 0, 2, 2, 3, '', '见则大兵。倒下：所有友方随从 +1 攻。', { death: (G, s) => own(G, s).forEach(m => buff(G, m, 1, 0)) });
  M('tianquan', 'wu', 0, 2, 2, 3, '', '所下有兵。倒下：给你一把 2/2 的戈。', { death: (G, s) => { if (!G.P[s].weapon) weapon(G, s, 'tk_ge'); } });
  M('xiniu', 'wu', 0, 3, 3, 4, '盾', '盾。登场：加 3 点护甲。', { play: (G, s) => armor(G, s, 3) });
  M('si', 'wu', 0, 3, 3, 4, '袭', '袭。打倒随从时，加 2 点护甲。', { kill: (G, me) => armor(G, me.side, 2) });
  M('bo', 'wu', 1, 3, 3, 4, '', '可以御兵。登场：你的兵刃 +1/+1；没有兵刃，就给你一把 2/2 的戈。', { play: (G, s) => { const w = G.P[s].weapon; if (w) { w.atk++; w.dur++; ev(G, { e: 'weapon', s, cid: w.cid, atk: w.atk, dur: w.dur }); } else weapon(G, s, 'tk_ge'); } });
  M('zhuyan', 'wu', 1, 4, 4, 4, '', '见则大兵。登场：所有友方随从 +1 攻。', { play: (G, s, me) => own(G, s).forEach(m => m !== me && buff(G, m, 1, 0)) });
  M('tulou', 'wu', 2, 4, 4, 5, '', '四角：打随从时，连它两边的一起打 1。', { cleave: 1 });
  M('weichen', 'wu', 2, 4, 3, 6, '', '桎梏：每挨一下 +1 攻。', { hurt: (G, me) => buff(G, me, 1, 0), val: 1 });
  M('rushou', 'wu', 2, 5, 5, 5, '', '司刑。登场：一个受伤的敌方随从倒下。', { tgt: 'emd', play: (G, s, me, t) => destroy(G, t) });
  M('zaochi', 'wu', 3, 6, 5, 7, '盾', '盾。持盾：登场加 6 点护甲；你有护甲时，它受到的伤害少 1。', { play: (G, s) => armor(G, s, 6), aura: { armorGuard: 1 } });
  M('xingtian', 'wu', 3, 7, 7, 6, '', '猛志固常在：第一次倒下时，带 3 血站起来，+3 攻。', { reborn: { hp: 3, atk: 3 }, val: 3 });
  M('qiongqi', 'wu', 3, 7, 7, 6, '', '惩善：打受伤的随从，直接把它打倒；打倒随从以后还能再打一次。', { reap: 1, kill: (G, me) => { me.extra = (me.extra || 0) + 1; }, val: 2 });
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
  S('qd_jueji', 'wu', 2, 'gonggong', '决九川', 6, '禹决九川距四海。对所有随从打 3，你加 5 点护甲。', null, (G, s) => { own(G, s).concat(foe(G, s)).forEach(m => sdmg(G, s, m, 3)); armor(G, s, 5); });
  S('qd_yuwangcha', 'wu', 3, 'zaochi', '禹王锸', 6, '这回合主将攻击加上你的护甲值，能打两下。（combo：整局攒护甲，一回合打出去）', null, (G, s) => { const P = G.P[s]; P.tAtk = (P.tAtk || 0) + P.armor; P.hwind = 1; ev(G, { e: 'buffHero', s, v: P.tAtk }); }, { setup: 1, combo: 1, need: (G, s) => G.P[s].armor >= 5 });
  S('qd_hengsao', 'wu', 1, 'tulou', '横扫', 4, '对一个敌方随从打 4，对面其他随从各打 1。', 'em', (G, s, t) => { const L = foe(G, s).filter(m => m !== t); sdmg(G, s, t, 4); L.forEach(m => sdmg(G, s, m, 1)); });
  S('qd_aozhan', 'wu', 1, 'chiyou', '鏖战', 2, '所有随从各打 1，你加 3 点护甲。（combo「穷奇收割」：鏖战让全场掉血，穷奇打掉血的一下一只）', null, (G, s) => { own(G, s).concat(foe(G, s)).forEach(m => sdmg(G, s, m, 1)); armor(G, s, 3); }, { combo: 1 });
  S('qd_shishi', 'wu', 1, 'zhuyan', '誓师', 3, '所有友方随从 +1/+1，抽一张牌。', null, (G, s) => { own(G, s).forEach(m => buff(G, m, 1, 1)); draw(G, s, 1); });

  /* ================= 公共 ================= */
  M('luwu', N, 3, 7, 5, 9, '盾', '司九部。盾。你的其他随从受到的伤害少 1。', { aura: { guardAll: 1 }, val: 3 });
  M('fenghuang', N, 3, 6, 4, 6, '护', '见则安宁。护。每回合结束：所有友方角色回 2 血。', { end: (G, s) => { own(G, s).forEach(m => heal(G, m, 2)); heal(G, hero(s), 2); }, val: 3 });
  M('dijiang', N, 3, 5, 3, 5, '', '识歌舞。登场：你的随从这回合都能马上打（刚上场的也行）。', { play: (G, s) => own(G, s).forEach(m => { m.sick = 0; }), val: 1 });
  M('jiuwei', N, 1, 3, 3, 3, '', '倒下：召两只 1/1 的狐火。', { death: (G, s, me, pos) => { summon(G, s, 'tk_fox', pos); summon(G, s, 'tk_fox', pos); }, val: 1 });
  M('xuangui', N, 1, 3, 1, 5, '盾护', '负山。盾，护（第一次挨打不掉血）。');
  M('dangkang', N, 1, 3, 2, 5, '盾', '丰年。盾。两边的随从受到的伤害少 1。', { aura: { guardAdj: 1 }, adjCare: 1, val: 1 });
  M('jingwei', N, 1, 3, 2, 3, '射', '衔石。射。每回合结束：对一个随机敌方随从打 1。', { end: (G, s) => dmg(G, pick(G, foe(G, s)), 1, { side: s }), val: 1 });
  M('guanguan', N, 0, 2, 2, 2, '', '佩之不惑：不会被晕、冻、魅惑。', { aura: { noCtl: 1 } });
  M('xibian', N, 0, 2, 2, 3, '', '登场：一个友方随从以后不会被晕、冻。', { tgt: 'fm', play: (G, s, me, t) => give(G, t, 'noCtl') });
  M('wenyao', N, 1, 2, 1, 3, '', '见则大穰。每回合结束：你的怒气 +8。', { end: (G, s) => { G.P[s].rage = Math.min(100, G.P[s].rage + 8); }, val: 1 });
  M('goumang', N, 2, 5, 4, 5, '', '司春。每回合结束：所有友方随从回 2 血。', { end: (G, s) => own(G, s).forEach(m => heal(G, m, 2)), val: 1 });
  M('ershu', N, 1, 2, 2, 2, '', '御百毒。登场：清掉一个友方随从身上的灼、冻、晕、疫。', { tgt: 'fm', play: (G, s, me, t) => cleanse(G, t) });
  M('qinggeng', N, 1, 3, 2, 4, '', '御疫。登场：所有友方随从清掉灼、冻、晕、疫。', { play: (G, s) => own(G, s).forEach(m => cleanse(G, m)) });
  M('xingxing', N, 0, 2, 2, 1, '疾', '善走。疾（上场就能打，打主将也行）。');
  M('tianma', N, 1, 3, 3, 2, '袭', '见人则飞。袭。不会被晕、冻。', { aura: { noCtl: 1 } });
  M('yezhu', N, 0, 1, 1, 2, '盾', '皮厚。盾。');
  M('shanxiao', N, 0, 1, 2, 1, '袭', '袭（上场就能打随从）。');
  M('shujing', N, 0, 2, 1, 4, '盾', '盾。');
  M('shangao', N, 0, 2, 2, 3, '', '善詈。登场：一个敌方随从 -2 攻。', { tgt: 'em', play: (G, s, me, t) => buff(G, t, -2, 0) });
  M('zhuhuai', N, 2, 5, 4, 7, '', '受到的伤害少 1。每回合结束：回 2 血。', { aura: { skin: 1 }, end: (G, s, me) => heal(G, me, 2) });
  M('zhi', N, 2, 4, 4, 4, '', '食人。打倒一个随从，回满血。', { kill: (G, me) => heal(G, me, me.maxhp) });
  M('dushe', N, 0, 2, 3, 2, '');
  M('hama', N, 0, 3, 3, 4, '');
  M('changshe', N, 0, 3, 3, 3, '', '彘豪：受到的伤害少 1（至少 1）。', { aura: { skin: 1 } });
  M('zhujian', N, 0, 4, 4, 5, '盾', '盾。');
  M('qiuyu', N, 0, 2, 2, 1, '护', '装死。护。');
  M('wenwen', N, 0, 2, 2, 2, '', '登场：随机一个友方随从 +1/+1。', { play: (G, s, me) => buff(G, pick(G, own(G, s).filter(m => m !== me)), 1, 1) });
  M('xiezi', N, 0, 3, 2, 2, '', '毒：被它打到的随从直接倒下。', { poison: 1, val: 1 });
  M('wugong', N, 0, 3, 3, 2, '射', '射。');
  M('xiqu', N, 0, 4, 4, 5, '', '食人。打倒一个随从，回 3 血。', { kill: (G, me) => heal(G, me, 3) });
  M('guanxiong', N, 0, 3, 2, 5, '盾', '盾。');
  M('jiaojing', N, 0, 2, 3, 2, '');
  M('zhourao', N, 0, 1, 1, 1, '护', '短小。护。');
  M('xuanyuan', N, 0, 3, 2, 4, '', '不寿者八百岁。倒下：所有友方随从 +0/+2。', { death: (G, s) => own(G, s).forEach(m => buff(G, m, 0, 2)) });
  M('longyu', N, 0, 4, 3, 3, '射', '射。登场：给一个友方随从护。', { tgt: 'fm', play: (G, s, me, t) => give(G, t, 'shield') });
  M('bingfeng', N, 2, 5, 3, 6, '风盾', '前后皆有首。盾，风（一回合能打两次）。');
  M('wuchang', N, 0, 3, 4, 2, '');
  M('nieer', N, 0, 2, 2, 1, '', '倒下：抽一张牌。', { death: (G, s) => draw(G, s, 1) });
  M('daren', N, 0, 6, 5, 8, '盾', '盾。');
  M('heichi', N, 0, 3, 3, 4, '');
  M('maomin', N, 0, 2, 2, 3, '');
  M('shuhai', N, 0, 3, 2, 3, '', '健步。登场：一个友方随从得袭。', { tgt: 'fm', play: (G, s, me, t) => give(G, t, 'rush') });
  M('honghong', N, 0, 3, 2, 2, '', '倒下：随机一个友方随从 +2 攻。', { death: (G, s) => buff(G, pick(G, own(G, s)), 2, 0) });
  M('diren', N, 0, 2, 1, 3, '', '每回合结束：给一个受伤的友方随从回 2 血。', { end: (G, s) => heal(G, lowest(own(G, s).filter(m => m.hp < m.maxhp)), 2) });
  M('mengtu', N, 0, 3, 2, 3, '', '司神于巴。登场：沉默一个随从（去掉它的本事、关键词、状态）。', { tgt: 'am', play: (G, s, me, t) => silence(G, t) });
  M('santou', N, 0, 4, 3, 5, '', '轮着守夜：有它在，你的随从不会被晕。', { aura: { antiStun: 1 } });
  M('mengniao', N, 0, 2, 2, 2, '射', '射。');
  M('mei', N, 0, 4, 3, 3, '', '从目。登场：魅惑一个攻击不超过 3 的敌方随从，这回合归你、能马上打，回合结束还回去。', { tgt: 'em', play: (G, s, me, t) => { if (E.atkOf(G, t) <= 3) charm(G, s, t); } });
  M('rong', N, 0, 3, 3, 3, '', '凶性：受伤以后 +1 攻。', { hurt: (G, me) => buff(G, me, 1, 0) });
  M('xuanshe', N, 0, 4, 4, 4, '', '吞大：打血比自己多的随从，伤害 +3。', { vs: (G, me, t) => !isH(t) && t.hp > me.hp ? 3 : 0 });
  M('xuanhu', N, 0, 4, 3, 5, '', '啸：两边的随从 +1 攻。', { aura: { adjAtk: 1 }, adjCare: 1 });
  M('xuanhuli', N, 0, 3, 2, 4, '', '蓬尾。每回合结束：对面怒气 -10。', { end: (G, s) => { const O = G.P[1 - s]; O.rage = Math.max(0, O.rage - 10); } });
  M('dingling', N, 0, 3, 3, 1, '疾', '马蹄善走。疾。');
  M('lielie', N, 0, 4, 2, 6, '盾', '盾。倒下：所有友方随从得护。', { death: (G, s) => own(G, s).forEach(m => give(G, m, 'shield')) });
  M('feizhi', N, 0, 3, 3, 3, '', '吸血：它打出的伤害，你的主将回同样多的血。', { lifesteal: 1 });
  M('wanghai', N, 0, 5, 4, 6, '', '登场：抽两张牌。', { play: (G, s) => draw(G, s, 2) });
  M('xu', N, 0, 4, 2, 5, '', '每回合结束：随机一个友方随从得护。', { end: (G, s) => give(G, pick(G, own(G, s).filter(m => !m.kw.shield)), 'shield'), val: 1 });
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
  QD.STARTER = {
    huo: D(['quru', 2], ['huoshu', 2], ['qd_huoxing', 2], ['conglong', 2], ['chishu', 1], ['qd_liaoyuan', 2], ['feiyi', 2], ['bifang', 2], ['qd_rongyan', 2], ['kuangniao', 1], ['wuhui', 2], ['qd_dahan', 1], ['yanhuo', 2], ['qd_lieyan', 2], ['zhurong', 1], ['qd_zuanmu', 2], 'zhuhuai', 'fenghuang'),
    yu: D(['changyou', 2], ['lingyu', 1], ['shuima', 2], ['hujiao', 2], ['qd_bingjian', 2], ['qd_bingling', 2], ['huashe', 2], ['mengji', 2], ['qd_buyun', 2], ['fuzhu', 2], ['jiaolong', 1], ['qd_hanchao', 1], ['yuqiang', 1], ['qd_hongtao', 2], ['heyu', 1], ['yinglong', 1], ['xuangui', 2], 'wanghai', 'luwu'),
    gu: D(['shusi', 2], ['lili', 2], ['qd_jigu', 2], ['jufu', 2], ['zhunv', 1], ['qd_jinglei', 2], ['haozhi', 2], ['wuluo', 2], ['shenmu', 1], ['qd_gujiao', 1], ['qd_pili', 2], ['xiaoyang', 2], ['xiageng', 1], ['leishou', 1], ['qd_kuigu', 1], ['kui', 1], ['dangkang', 2], 'zhuhuai', 'goumang', 'qd_lvguan'),
    wu: D(['zhangfu', 2], ['juru', 2], ['tianquan', 2], ['qd_qingtongge', 2], ['yibi', 2], ['qd_zhan', 2], ['xiniu', 2], ['si', 2], ['qd_dianjiang', 1], ['bo', 1], ['weichen', 1], ['zhuyan', 2], ['qd_ganqi', 1], ['tulou', 1], ['rushou', 2], ['qd_xirang', 1], ['zaochi', 1], ['qiongqi', 1], 'xingtian', 'dangkang'),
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
         ['穷奇收割', D(['qd_aozhan', 2], 'qiongqi', ['yibi', 2], 'weichen', ['qd_zhan', 2], ['rushou', 2], ['qd_hengsao', 2], 'tulou', ['qd_dianjiang', 2], ['si', 2], ['xiniu', 2], ['qd_qingtongge', 2], ['zhuyan', 2], ['qd_ganqi', 1], 'xingtian', ['dangkang', 2], 'chiyou', 'zaochi', 'qd_jueji')]],
  };

  /* ---------- 冒险首领（第一版的五章，改成新规则） ---------- */
  BOSS.huahuai = { hp: 18, pw: ['钻地', 2, 'em', '对一个敌方随从打 2。', (G, s, t) => dmg(G, t, 2, { side: s, sp: 1 })] };
  BOSS.gu = { hp: 24, pw: ['赤喙', 2, 'ec', '对一个敌人打 1，上一层灼。', (G, s, t) => { dmg(G, t, 1, { side: s, sp: 1 }); burn(G, t, 1); }] };
  BOSS.paoxiao = { hp: 24, pw: ['虎齿', 2, 'em', '对一个敌方随从打 2，自己回 2 血。', (G, s, t) => { dmg(G, t, 2, { side: s, sp: 1 }); heal(G, hero(s), 2); }] };
  BOSS.fei = { hp: 30, pw: ['疫气', 2, 'em', '一个敌方随从和它两边的染一层疫（每回合掉 1，不会少）。', (G, s, t) => { const A = adj(G, t); E.plague(G, t, 1); A.forEach(n => E.plague(G, n, 1)); }] };
  BOSS.jiaochong = { hp: 32, pw: ['蜂群', 2, null, '随机打敌人两下，各 1 点。', (G, s) => { for (let i = 0; i < 2; i++) dmg(G, pick(G, foe(G, s).concat([hero(1 - s)])), 1, { side: s, sp: 1 }); }] };
  QD.ADV = [['huahuai', 0], ['gu', 1], ['paoxiao', 2], ['fei', 3], ['jiaochong', 4]].map(([boss, ci]) => ({ boss, ci }));
  // 首领牌组：这一章的杂兵各三张（做好了的用正式卡，没做的用自动配的）、精英两张、首领那张、再加四张公共卡
  QD.bossDeck = ci => {
    const ch = CH3[ci], up = [0, 0, 0, 1, 1][ci], L = [];
    const card = (k, cost, plus) => C[k] && C[k].collect && C[k].kind === 'm' ? k : QD.auto(k, cost, plus);
    ch.mons.forEach((k, i) => { const cost = [1, 2, 2, 3, 3, 4, 4][i] || 3; for (let j = 0; j < 3; j++) L.push(card(k, cost, up)); });
    if (ch.elite) for (let j = 0; j < 2; j++) L.push(card(ch.elite, 5, 1 + up));
    L.push(card(ch.boss, 7, 2 + up));
    const fill = ['xuangui', 'shangao', 'zhuhuai', 'xiqu', 'jiuwei', 'daren', 'wanghai', 'hama'];
    for (let i = 0; L.length < 30; i++) L.push(fill[i % fill.length]);
    return L.slice(0, 30);
  };
})();
