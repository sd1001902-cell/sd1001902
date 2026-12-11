/* ================= 契斗第二版：规则（不碰画面） =================
   一副 30 张、30 血、手牌 10、场上一排 7 格（出牌时插在两只中间）、符力最多 10。
   职业：火正（灼）、雨师（冻）、鼓师（鼓点、晕、还手）、武将（兵刃、护甲、斩）；第二批日官、巫、射师、驭兽。
   卡在 qd_cards.js 里用 QD.def 登记；这里只有规矩、效果的零件和电脑。
   G 只放数据（能 structuredClone），卡的效果函数放在 C 里。 */
const QD = (() => {
  const C = {};
  const CLS = {
    huo: { n: '火正', hero: 'suiren', hn: '燧人', col: '#c8442c', on: 1, d: '灼一层层叠上去，最后一把引爆。' },
    yu: { n: '雨师', hero: 'pingyi', hn: '屏翳', col: '#2a6a98', on: 1, d: '冻住、拖住，等对面耗光。' },
    gu: { n: '鼓师', hero: 'linglun', hn: '伶伦', col: '#6a4aa0', on: 1, d: '攒鼓点落雷，晕住对面。' },
    wu: { n: '武将', hero: 'yu', hn: '禹', col: '#8a6a2a', on: 1, d: '护甲加兵刃，一路砍过去。' },
    ri: { n: '日官', hero: 'xihe', hn: '羲和', col: '#d8902a', on: 1, d: '攒日：日越多法术越痛，大招把日一口气砸下来。' },
    wux: { n: '巫', hero: 'wuxian', hn: '巫咸', col: '#5a7a3a', on: 1, d: '疫一层层染，拿血换牌，倒下的还能拉回来。' },
    she: { n: '射师', hero: 'yi', hn: '羿', col: '#3a7a6a', on: 1, d: '主将技直接打脸；扣着伏，等对面踩。' },
    shou: { n: '驭兽', hero: 'boyi', hn: '伯益', col: '#7a5a3a', on: 1, d: '小兽铺满场，喂大一只骑着冲。' },
    n: { n: '公共', col: '#6a6058' },
  };
  const RAR = ['普通', '稀有', '史诗', '传说'];
  const KW = { 盾: 'taunt', 护: 'shield', 袭: 'rush', 疾: 'charge', 风: 'wind', 射: 'ranged', 不屈: 'tough' };
  const kwOf = s => { const o = {}; for (const [ch, k] of Object.entries(KW)) if ((s || '').includes(ch)) o[k] = true; return o; };

  /* ---------- 登记卡 ---------- */
  // 随从：def.m(k, 职业, 品级, 费, 攻, 血, 关键词, 说明, 钩子)；k 同时是画的 key（BK 里的式神、妖物）
  // 钩子：play(G,s,me,tg) 登场；death(G,s,me,pos) 倒下；start/end(G,s,me) 自己回合开始/结束；hurt(G,me,n) 受伤；
  //       vs(G,me,t) 打 t 时多几点；kill(G,me,v) 打倒随从；aura：{ burnKeep, spread, sp, retal, adjAtk, allAtk, frzSpell, noCtl, armorGuard, thorn }
  //       tgt 登场要点的目标；reap 收割；hitFrz 打谁冻谁；cleave 连两边；reborn 倒下站起来一次；val 电脑估值多几分
  const base = (o) => { C[o.k] = Object.assign({ collect: true, kw: {}, val: 0 }, o); return C[o.k]; };
  const def = {
    m: (k, cls, rar, cost, atk, hp, kw, txt, hk = {}) => base(Object.assign({ k, art: k, kind: 'm', cls, rar, cost, atk, hp, kw: kwOf(kw), txt }, hk)),
    s: (k, cls, rar, art, n, cost, txt, tgt, fn, hk = {}) => base(Object.assign({ k, art, n, kind: 's', cls, rar, cost, txt, tgt, fn }, hk)),
    w: (k, cls, rar, art, n, cost, atk, dur, txt, hk = {}) => base(Object.assign({ k, art, n, kind: 'w', cls, rar, cost, atk, dur, txt }, hk)),
    tok: (k, art, n, atk, hp, kw, txt, hk = {}) => base(Object.assign({ k, art, n, kind: 'm', cls: 'n', rar: 0, cost: 0, atk, hp, kw: kwOf(kw), txt: txt || '', collect: false }, hk)),
  };
  const nameOf = k => C[k] ? (C[k].n || (typeof BK !== 'undefined' && BK[C[k].art] ? BK[C[k].art].n : k)) : k;

  /* ---------- 随机、事件 ---------- */
  const R = G => { let t = G.rs = (G.rs + 0x6D2B79F5) | 0; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const pick = (G, L) => L.length ? L[Math.floor(R(G) * L.length)] : null;
  const ev = (G, e) => { if (G.ev) { if (G.cz && e.cz === undefined) e.cz = G.cz; G.ev.push(e); } };
  const why = (G, cz, f) => { if (!G.ev) return f(); const o = G.cz; G.cz = cz; try { return f(); } finally { G.cz = o; } };
  const mins = (G, s) => G.P[s].board;
  const live = (G, s) => G.P[s].board.filter(m => m.hp > 0);
  const hero = s => ({ hero: s });
  const isH = t => t && t.hero != null;
  const byUid = (G, u) => { for (const s of [0, 1]) for (const m of G.P[s].board) if (m.uid === u) return m; return null; };
  const adj = (G, m) => { const B = G.P[m.side].board, i = B.indexOf(m); return [B[i - 1], B[i + 1]].filter(x => x && x.hp > 0); };
  const auraSum = (G, s, k, not) => G.P[s].board.reduce((a, m) => a + (m !== not && m.hp > 0 && !m.sil && C[m.cid].aura && C[m.cid].aura[k] ? C[m.cid].aura[k] : 0), 0);
  const auraOn = (G, s, k) => auraSum(G, s, k) > 0;
  function atkOf(G, m) {
    let a = m.atk + (m.ta || 0) + auraSum(G, m.side, 'allAtk', m) + (fld(G, 'atkAll') || 0) + (fld(G, 'tribeAtk') && C[m.cid].tribe === fld(G, 'tribeAtk') ? 1 : 0);
    for (const n of adj(G, m)) if (!n.sil && C[n.cid].aura && C[n.cid].aura.adjAtk) a += C[n.cid].aura.adjAtk;
    // 族群光环：你的其他某族 +n 攻
    const tb = C[m.cid].tribe; if (tb) for (const n of G.P[m.side].board) if (n !== m && n.hp > 0 && !n.sil && C[n.cid].aura && C[n.cid].aura.tribeAtk && C[n.cid].aura.tribeAtk[0] === tb) a += C[n.cid].aura.tribeAtk[1];
    return Math.max(0, a);
  }
  // 日官攒的日：每三个，法术伤害 +1
  const spellDmg = (G, s) => auraSum(G, s, 'sp') + Math.floor((G.P[s].sun || 0) / 3);
  const heroAtk = P => (P.weapon ? P.weapon.atk : 0) + (P.tAtk || 0);

  /* ---------- 状态 ---------- */
  const ctlFree = (G, m) => m.kw.noCtl || (C[m.cid].aura && C[m.cid].aura.noCtl);
  function freeze(G, t) {
    if (!t) return; if (isH(t)) { const P = G.P[t.hero]; P.frz = G.cur === t.hero ? 2 : 1; ev(G, { e: 'st', hero: t.hero, k: 'frz' }); return; }
    if (t.hp <= 0 || ctlFree(G, t)) return; t.st.frz = G.cur === t.side ? 2 : 1; ev(G, { e: 'st', u: t.uid, k: 'frz' });
  }
  function stun(G, m) { if (!m || isH(m) || m.hp <= 0 || ctlFree(G, m) || auraOn(G, m.side, 'antiStun')) return; m.st.stun = G.cur === m.side ? 2 : 1; ev(G, { e: 'st', u: m.uid, k: 'stun' }); }
  const BURN_CAP = 5;
  function burn(G, t, n) {
    if (!t || n <= 0) return; if (isH(t)) { const P = G.P[t.hero]; P.burn = Math.min(capFor(G, t.hero), (P.burn || 0) + n); ev(G, { e: 'st', hero: t.hero, k: 'burn', v: P.burn }); return; }
    if (t.hp <= 0) return; t.st.burn = Math.min(capFor(G, t.side), (t.st.burn || 0) + n); ev(G, { e: 'st', u: t.uid, k: 'burn', v: t.st.burn });
  }
  // 当前出手的一方开了「聚火」，给对面上的灼这回合不封顶
  function capFor(G, side) { return side !== G.cur && G.P[G.cur].noCap ? 99 : BURN_CAP; }
  const burnOf = t => !t ? 0 : isH(t) ? 0 : t.st.burn || 0;
  function plague(G, m, n = 1) { if (!m || isH(m) || m.hp <= 0) return; m.st.psn = Math.min(4, (m.st.psn || 0) + n); ev(G, { e: 'st', u: m.uid, k: 'psn', v: m.st.psn }); }
  function charm(G, s, m) { const P = G.P[s]; if (!m || m.hp <= 0 || P.board.length >= 7 || m.side === s) return; const O = G.P[m.side]; O.board.splice(O.board.indexOf(m), 1); m.charm = m.side; m.side = s; m.sick = 0; m.atks = 0; P.board.push(m); ev(G, { e: 'charm', u: m.uid, s }); }
  function give(G, m, k) { if (!m || m.hp <= 0) return; m.kw[k] = true; ev(G, { e: 'kw', u: m.uid, k }); }
  function silence(G, m) { if (!m) return; m.sil = 1; m.kw = {}; m.st = {}; m.atk = Math.min(m.atk, C[m.cid].atk); ev(G, { e: 'sil', u: m.uid }); }

  /* ---------- 伤害、治疗 ---------- */
  function rage() { }
  function dmg(G, t, n, src = {}) {
    if (!t || n <= 0) return 0;
    if (isH(t)) {
      const P = G.P[t.hero]; let v = n; const a = Math.min(P.armor, v); P.armor -= a; v -= a; P.hp -= v;
      ev(G, { e: 'hit', hero: t.hero, v: n, arm: a, hp: P.hp, sp: src.sp ? 1 : 0 }); if (!src.self) rage(G, t.hero, n * 2);
      if (src.m && !src.m.sil && C[src.m.cid].lifesteal) heal(G, hero(src.m.side), n); return n;
    }
    const m = t; if (m.hp <= 0) return 0;
    if (m.kw.shield) { m.kw.shield = false; ev(G, { e: 'shield', u: m.uid }); return 0; }
    let v = n + (m.st.brk ? 1 : 0);
    const P = G.P[m.side], ca = (!m.sil && C[m.cid].aura) || {};
    if (P.armor > 0 && ca.armorGuard) v -= 1;
    if (ca.skin) v = Math.max(1, v - ca.skin);
    v -= auraSum(G, m.side, 'guardAll', m);
    for (const x of adj(G, m)) if (!x.sil && C[x.cid].aura && C[x.cid].aura.guardAdj) v -= C[x.cid].aura.guardAdj;
    if (v <= 0) { ev(G, { e: 'hit', u: m.uid, v: 0, hp: m.hp }); return 0; }
    m.hp -= v; ev(G, { e: 'hit', u: m.uid, v, hp: m.hp, sp: src.sp ? 1 : 0 }); rage(G, m.side, v * 2);
    if (src.m && !src.m.sil && C[src.m.cid].poison && m.hp > 0) destroy(G, m);
    if (src.m && !src.m.sil && C[src.m.cid].lifesteal) heal(G, hero(src.m.side), v);
    if (m.hp > 0 && !m.sil && C[m.cid].hurt) why(G, { t: 'trig', k: m.cid, s: m.side, u: m.uid }, () => C[m.cid].hurt(G, m, v, src));
    return v;
  }
  function heal(G, t, n) {
    if (!t || n <= 0) return; if (isH(t)) { const P = G.P[t.hero], v = Math.min(n, P.maxhp - P.hp); if (v > 0) { P.hp += v; ev(G, { e: 'heal', hero: t.hero, v }); } return; }
    if (t.hp <= 0) return; const v = Math.min(n, t.maxhp - t.hp); if (v > 0) { t.hp += v; ev(G, { e: 'heal', u: t.uid, v }); }
  }
  // 法术、主将技打的伤害：加法术伤害；有禺强时打中的随从冻住
  function sdmg(G, s, t, n) { const v = dmg(G, t, (n + spellDmg(G, s)) * (G.P[s].spMul || 1), { side: s, sp: 1 }); if (t && !isH(t) && t.hp > 0 && auraOn(G, s, 'frzSpell')) freeze(G, t); return v; }
  function armor(G, s, n) { const P = G.P[s]; P.armor += n; ev(G, { e: 'armor', s, v: P.armor }); }
  function buff(G, m, a, h) { if (!m || m.hp <= 0) return; m.atk = Math.max(0, m.atk + a); if (h) { m.maxhp += h; m.hp += h; } ev(G, { e: 'buff', u: m.uid, a, h }); }
  function destroy(G, m) { if (!m || m.hp <= 0) return; m.hp = 0; m.killed = 1; ev(G, { e: 'hit', u: m.uid, v: 0, hp: 0, kill: 1 }); }

  /* ---------- 抽牌、召唤、兵刃 ---------- */
  function draw(G, s, n = 1) {
    const P = G.P[s];
    for (let i = 0; i < n; i++) {
      if (!P.deck.length) { P.fat++; ev(G, { e: 'fat', s, v: P.fat }); dmg(G, hero(s), P.fat); continue; }
      const cid = P.deck.pop();
      if (P.hand.length >= 10) { ev(G, { e: 'burnCard', s, cid }); continue; }
      P.hand.push(cid); ev(G, { e: 'draw', s, cid: s === 0 || !G.ai[s] ? cid : null });
    }
  }
  function toHand(G, s, cid) { const P = G.P[s]; if (P.hand.length >= 10) { ev(G, { e: 'burnCard', s, cid }); return; } P.hand.push(cid); ev(G, { e: 'draw', s, cid: s === 0 || !G.ai[s] ? cid : null, gen: 1 }); }
  // 发现：从一堆里随机三张不一样的，挑一张放进手里。人在打就停下来等挑（P.disc），电脑和推演直接挑最值的
  function discover(G, s, f) {
    const pool = Object.keys(C).filter(k => C[k].collect !== false && f(C[k])), opts = [];
    for (let i = 0; i < 3 && pool.length; i++) opts.push(pool.splice(Math.floor(R(G) * pool.length), 1)[0]);
    if (!opts.length) return;
    if (G.ev && !G.ai[s] && !G.sim) { G.P[s].disc = opts; G.P[s].dz = G.cz ? Object.assign({}, G.cz) : null; ev(G, { e: 'disc', s, opts }); return; }
    const best = opts.slice().sort((a, b) => dval(G, s, b) - dval(G, s, a))[0]; toHand(G, s, best);
  }
  const dval = (G, s, k) => { const c = C[k], m = G.P[s].max || 1; return c.rar * 1.2 + Math.min(c.cost, m + 2) * .8 - Math.max(0, c.cost - m - 2) * .6 + (c.val || 0); };
  function drawWhere(G, s, f) { const P = G.P[s], i = P.deck.findIndex(k => f(C[k])); if (i < 0) return draw(G, s, 1); const [cid] = P.deck.splice(i, 1); P.deck.push(cid); draw(G, s, 1); }
  function summon(G, s, cid, pos) {
    const P = G.P[s]; if (P.board.length >= 7) return null; const c = C[cid];
    const m = { uid: ++G.seq, cid, side: s, atk: c.atk, hp: c.hp, maxhp: c.hp, kw: Object.assign({}, c.kw), st: {}, sick: 1, atks: 0, born: G.t };
    if (G.mods && G.mods.buff) { m.atk++; m.hp++; m.maxhp++; }
    if (fld(G, 'bornAtk')) m.atk++; if (fld(G, 'bornHp')) { m.hp++; m.maxhp++; }
    if (pos == null || pos > P.board.length) pos = P.board.length; P.board.splice(pos, 0, m);
    ev(G, { e: 'summon', s, u: m.uid, cid, pos, atk: m.atk, hp: m.hp }); return m;
  }
  function weapon(G, s, cid, atk, dur) { const c = C[cid]; G.P[s].weapon = { cid, atk: atk != null ? atk : c.atk, dur: dur != null ? dur : c.dur }; ev(G, { e: 'weapon', s, cid, atk: G.P[s].weapon.atk, dur: G.P[s].weapon.dur }); }
  function sun(G, s, n = 1) { const P = G.P[s]; P.sun = Math.max(0, Math.min(9, (P.sun || 0) + n)); ev(G, { e: 'sun', s, v: P.sun }); }
  // 落日：n 个日，各随机打对面一个角色 d 点
  function sunfall(G, s, n, d = 1, mo) { for (let i = 0; i < n && G.over == null; i++) { const L = mo ? live(G, 1 - s) : live(G, 1 - s).concat([hero(1 - s)]); if (!L.length) break; const t = L[Math.floor(R(G) * L.length)]; ev(G, { e: 'sunhit', s, u: t && !isH(t) ? t.uid : null, hero: t && isH(t) ? t.hero : null }); dmg(G, t, d, { side: s, sp: 1 }); deaths(G); } }
  // 拉回本局倒下的己方随从：best 挑最贵的，不然随机；hp 给了就只带这么多血
  function revive(G, s, n = 1, best, hp) { const P = G.P[s], L = P.dead.filter(k => C[k]), out = []; for (let i = 0; i < n && L.length && P.board.length < 7; i++) { const j = best ? L.reduce((bi, k, ii) => C[k].cost > C[L[bi]].cost ? ii : bi, 0) : Math.floor(R(G) * L.length); const cid = L.splice(j, 1)[0]; P.dead.splice(P.dead.indexOf(cid), 1); const m = summon(G, s, cid); if (m) { if (hp) m.hp = Math.min(m.hp, hp); ev(G, { e: 'reborn', u: m.uid, hp: m.hp, atk: m.atk }); out.push(m); } } return out; }
  // 变形：把随从变成另一张卡（身上的东西都清掉）
  function transform(G, m, cid) { if (!m || m.hp <= 0) return; const c = C[cid]; m.cid = cid; m.atk = c.atk; m.hp = c.hp; m.maxhp = c.hp; m.kw = Object.assign({}, c.kw); m.st = {}; m.sil = 0; ev(G, { e: 'transform', u: m.uid, cid }); }
  function drum(G, s, n = 1) {
    const P = G.P[s]; P.drum = (P.drum || 0) + n; P.drumAll = (P.drumAll || 0) + n; ev(G, { e: 'drum', s, v: Math.min(3, P.drum) });
    while (P.drum >= 3 && live(G, 1 - s).length) { P.drum -= 3; thunder(G, s); }
    if (P.drum > 3) P.drum = 3;
  }
  // 落雷：随机一个敌方随从打 3 并晕；对面没随从就打主将 3
  function thunder(G, s, n = 3) {
    const L = live(G, 1 - s), t = pick(G, L);
    if (!t) return;
    ev(G, { e: 'thunder', s, u: t.uid, hero: null });
    dmg(G, t, n + auraSum(G, s, 'thunderUp'), { side: s, sp: 1 }); stun(G, t);
    for (const m of live(G, s)) if (!m.sil && C[m.cid].onThunder) C[m.cid].onThunder(G, s, m);
  }

  // 伏（射师）：扣着的机关，最多三个、不重名；对面做了某件事才翻开。when：heroAtk 对面打你主将、guard 对面打你的随从、minion 对面出随从、spell 对面放法术
  function setTrap(G, s, cid) { const P = G.P[s]; P.traps = P.traps || []; if (P.traps.length >= 3 || P.traps.includes(cid)) return false; P.traps.push(cid); ev(G, { e: 'trap', s, n: P.traps.length }); return true; }
  function trap(G, s, when, ctx) { const P = G.P[s]; if (!P.traps || !P.traps.length || G.cur === s) return false; const i = P.traps.findIndex(k => C[k].when === when); if (i < 0) return false; const cid = P.traps.splice(i, 1)[0]; why(G, { t: 'trap', k: cid, s }, () => { ev(G, { e: 'trapOn', s, cid }); C[cid].fire(G, s, ctx); for (const m of live(G, s)) if (!m.sil && C[m.cid].onTrap) why(G, { t: 'trig', k: m.cid, s, u: m.uid }, () => C[m.cid].onTrap(G, s, m)); }); return true; }

  /* ---------- 死亡结算 ---------- */
  function deaths(G) {
    for (let guard = 0; guard < 20; guard++) {
      const dead = [];
      for (const s of [G.cur, 1 - G.cur]) G.P[s].board.forEach((m, i) => { if (m.hp <= 0) dead.push([m, i]); }); // 当前方先处理：两边看到的顺序一样（好友对战两台手机要算得一模一样）
      if (!dead.length) break;
      for (const [m] of dead) { const B = G.P[m.side].board; B.splice(B.indexOf(m), 1); }
      for (const [m, pos] of dead) {
        const c = C[m.cid], s = m.side; G.P[s].dead.push(m.cid); rage(G, s, 8); ev(G, { e: 'die', u: m.uid });
        { const dh = auraSum(G, s, 'deathHeal') + (fld(G, 'dieHeal') ? 1 : 0); if (dh) heal(G, hero(s), dh); }
        if (m.st.burn && !m.killed && auraOn(G, 1 - s, 'spread')) { const B = G.P[s].board; [B[pos - 1], B[pos]].forEach(n => n && burn(G, n, 1)); }
        if (!m.sil && c.death) why(G, { t: 'death', k: m.cid, s, u: m.uid }, () => c.death(G, s, m, Math.min(pos, G.P[s].board.length)));
        for (const o of G.P[s].board) if (o.hp > 0 && !o.sil && C[o.cid].allyDie) why(G, { t: 'trig', k: o.cid, s, u: o.uid }, () => C[o.cid].allyDie(G, s, o, m));
        if (!m.sil && c.reborn && !m.reborn) { const n = summon(G, s, m.cid, Math.min(pos, G.P[s].board.length)); if (n) { n.reborn = 1; n.hp = Math.min(n.maxhp, c.reborn.hp || 1); n.atk += c.reborn.atk || 0; ev(G, { e: 'reborn', u: n.uid, hp: n.hp, atk: n.atk }); } }
      }
    }
    for (const s of [G.cur, 1 - G.cur]) if (G.P[s].hp <= 0 && G.over == null) G.over = 1 - s;
    if (G.P[0].hp <= 0 && G.P[1].hp <= 0) G.over = G.cur;
  }

  /* ---------- 主将技、觉醒 ---------- */
  // pw: [名, 费, 目标, 说明, fn(G,s,tg)]。主将技一律只点随从，不打主将。
  // aw：两个觉醒 [名, 说明, fn(G,s)]。自己第 6 回合起（战功最多提前到第 4 回合）挑一个放，一局一次；只碰随从，不打主将。
  const HP = {
    huo: { pw: ['燎', 2, 'em', '一个敌方随从上两层灼（它的回合开始烧，烧一次少一层）。', (G, s, t) => burn(G, t, 2)],
      aw: [['离火', '对面每只带灼的随从：身上有几层灼，再多打 1；灼不清。', (G, s) => { for (const m of live(G, 1 - s)) if (m.st.burn) dmg(G, m, m.st.burn + 1, { side: s, sp: 1 }); }],
        ['焚林', '对面所有随从各打 1，各上两层灼。', (G, s) => { for (const m of live(G, 1 - s)) { dmg(G, m, 1, { side: s, sp: 1 }); burn(G, m, 2); } }]] },
    yu: { pw: ['寒露', 1, 'em', '对一个敌方随从打 1；它冻着，改打 3。', (G, s, t) => dmg(G, t, t.st.frz ? 3 : 1, { side: s, sp: 1 })],
      aw: [['大水', '对面所有随从各打 2，冻住。', (G, s) => { for (const m of live(G, 1 - s)) { dmg(G, m, 2, { side: s, sp: 1 }); freeze(G, m); } }],
        ['冰魄', '你的随从都得护（第一次挨打不掉血）；对面攻击最高的两只冻住。', (G, s) => { for (const m of live(G, s)) give(G, m, 'shield'); live(G, 1 - s).sort((a, b) => atkOf(G, b) - atkOf(G, a)).slice(0, 2).forEach(m => freeze(G, m)); }]] },
    gu: { pw: ['擂鼓', 2, null, '鼓点加二；鼓点满三，落一道雷：随机一个敌方随从打 3 并晕住（对面没随从，雷先憋着）。', (G, s) => drum(G, s, 2)],
      aw: [['雷泽', '对面所有随从晕住，再落两道雷。', (G, s) => { for (const m of live(G, 1 - s)) stun(G, m); thunder(G, s); deaths(G); thunder(G, s); }],
        ['鼓舞', '你的所有随从 +1/+2。', (G, s) => { for (const m of live(G, s)) buff(G, m, 1, 2); }]] },
    wu: { pw: ['息壤', 2, null, '加 3 点护甲，主将这回合 +1 攻。', (G, s) => { armor(G, s, 3); G.P[s].tAtk = (G.P[s].tAtk || 0) + 1; }],
      aw: [['伐', '对面受过伤的随从全部倒下；加 5 点护甲。', (G, s) => { for (const m of live(G, 1 - s)) if (m.hp < m.maxhp) destroy(G, m); armor(G, s, 5); }],
        ['列阵', '你的所有随从 +1/+2，得盾。', (G, s) => { for (const m of live(G, s)) { buff(G, m, 1, 2); give(G, m, 'taunt'); } }]] },
    ri: { pw: ['浴日', 2, null, '攒一个日（最多九个），随机一个敌方随从打 1。', (G, s) => { sun(G, s, 1); sunfall(G, s, 1, 1, 1); }],
      aw: [['十日并出', '攒了几个日就落几个，再多落一个，各随机打一个敌方随从 2 点；日清零。', (G, s) => { const n = (G.P[s].sun || 0) + 1; G.P[s].sun = 0; ev(G, { e: 'sun', s, v: 0 }); sunfall(G, s, n, 2, 1); }],
        ['御日', '日 +3，抽两张牌。', (G, s) => { sun(G, s, 3); draw(G, s, 2); }]] },
    wux: { pw: ['血祭', 1, null, '你掉 1 血，抽一张牌。', (G, s) => { dmg(G, hero(s), 1, { side: s, self: 1 }); draw(G, s, 1); }],
      aw: [['不死药', '本局倒下的己方随从里，最贵的两只回来。', (G, s) => { revive(G, s, 2, 1); }],
        ['瘟神', '对面所有随从染两层疫（每回合掉血，不会少）。', (G, s) => { for (const m of live(G, 1 - s)) plague(G, m, 2); }]] },
    she: { pw: ['射', 2, 'em', '对一个敌方随从打 2；它满血，改打 3。', (G, s, t) => dmg(G, t, (t.hp >= t.maxhp ? 3 : 2) + (auraOn(G, s, 'pwUp') ? 1 : 0) + (G.P[s].weapon && C[G.P[s].weapon.cid].pwUp || 0), { side: s, sp: 1 })],
      aw: [['射九日', '射九箭，每箭随机打对面一个随从 1 点。', (G, s) => sunfall(G, s, 9, 1, 1)],
        ['百步', '对面攻击最高的随从倒下。', (G, s) => { const L = live(G, 1 - s).sort((a, b) => atkOf(G, b) - atkOf(G, a) || b.hp - a.hp); if (L[0]) destroy(G, L[0]); }]] },
    shou: { pw: ['驯', 2, null, '召一只 1/1 的小兽，有袭（刚上场就能打随从）。', (G, s) => { const m = summon(G, s, 'tk_cub'); if (m) m.kw.rush = true; }],
      aw: [['百兽率舞', '所有友方随从 +1/+1，得袭（刚上场也能打随从）。', (G, s) => { for (const m of live(G, s)) { buff(G, m, 1, 1); give(G, m, 'rush'); } }],
        ['群兽', '召三只 2/2 的野兽，有袭。', (G, s) => { for (let i = 0; i < 3; i++) summon(G, s, 'tk_beast'); }]] },
  };
  // 冒险首领：主将技是它自己的，觉醒统一「妖王之怒」
  const BOSS = {};
  const bossUlt = ['妖王之怒', '对面所有随从各打 2；你的随从 +1 攻。', (G, s) => { for (const m of live(G, 1 - s)) dmg(G, m, 2, { side: s }); deaths(G); for (const m of live(G, s)) buff(G, m, 1, 0); }];
  // 觉醒什么时候能放：第 6 回合；战功（你的随从打倒对面随从）每两次提前一回合，最早第 4 回合；推迟（窃脂）往后
  const awAt = (G, s) => { const P = G.P[s]; return P.awAt != null ? P.awAt : Math.max(4, 6 - Math.floor(Math.min(4, P.merit || 0) / 2)) + (P.delay || 0); };
  function merit(G, s) { const P = G.P[s]; if (P.aw || (P.merit || 0) >= 4) return; P.merit = (P.merit || 0) + 1; ev(G, { e: 'merit', s, v: P.merit }); }

  /* ---------- 地利：冒险每一章的场地规则（两边都吃） ---------- */
  const rndMin = (G, s, n) => { const L = live(G, s).slice(), out = []; while (out.length < n && L.length) out.push(L.splice(Math.floor(R(G) * L.length), 1)[0]); return out; };
  const FIELD = [
    { n: '青丘狐火', d: '每回合开始：对面随机一只随从上一层灼。', turn: (G, s) => rndMin(G, 1 - s, 1).forEach(m => burn(G, m, 1)) },
    { n: '昆仑长风', d: '每回合开始：你的随从这回合 +1 攻。', turn: (G, s) => { for (const m of live(G, s)) { m.ta = (m.ta || 0) + 1; ev(G, { e: 'buff', u: m.uid, a: 1, h: 0 }); } } },
    { n: '北冥寒气', d: '每回合开始：对面随机一只随从冻住。', turn: (G, s) => rndMin(G, 1 - s, 1).forEach(m => freeze(G, m)) },
    { n: '太山疫气', d: '每回合开始：对面随机一只随从染一层疫。', turn: (G, s) => rndMin(G, 1 - s, 1).forEach(m => plague(G, m, 1)) },
    { n: '群山灵气', d: '法术少花 1 符力。', spellDisc: 1 },
    { n: '羽民之国', d: '羽族随从 +1 攻。', tribeAtk: '羽' },
    { n: '常羊之山', d: '每回合开始：你的主将加 2 点护甲。', turn: (G, s) => armor(G, s, 2) },
    { n: '相柳九首', d: '每回合开始：对面随机两只随从各打 1。', turn: (G, s) => rndMin(G, 1 - s, 2).forEach(m => dmg(G, m, 1, { side: s })) },
    { n: '汤谷扶桑', d: '每回合开始：你攒一个日（每三个日，法术多打 1）。', turn: (G, s) => sun(G, s, 1) },
    { n: '巴蛇吞象', d: '每有随从倒下：它的主人回 1 血。', dieHeal: 1 },
    { n: '昆仑之虚', d: '每有随从登场：它 +1 攻。', bornAtk: 1 },
    { n: '从极之渊', d: '每有随从登场：它 +0/+1。', bornHp: 1 },
    { n: '雷泽', d: '每三轮落一道雷：随机劈一只随从（两边都算）3 点并晕住。', turn: (G, s) => { if (G.t % 6) return; const L = live(G, s).concat(live(G, 1 - s)), t = pick(G, L); if (!t) return; ev(G, { e: 'thunder', s: 1 - t.side, u: t.uid }); dmg(G, t, 3, {}); stun(G, t); } },
    { n: '涿鹿之野', d: '所有随从 +1 攻。', atkAll: 1 },
    { n: '不周之山', d: '每四轮天倾一次：所有随从各打 1。', turn: (G, s) => { if (G.t % 8) return; ev(G, { e: 'quake' }); for (const m of live(G, s).concat(live(G, 1 - s))) dmg(G, m, 1, {}); } },
  ];
  function fld(G, k) { const f = G.field != null && FIELD[G.field]; return f ? f[k] : null; }
  const powerOf = P => P.cls === 'boss' ? BOSS[P.hero].pw : HP[P.cls].pw;
  const ultOf = P => P.cls === 'boss' ? [BOSS[P.hero].ult || bossUlt] : HP[P.cls].aw;

  /* ---------- 开局、回合 ---------- */
  // o: { cls:[c0,c1], hero:[h0,h1], decks:[[..],[..]], seed, first, ai:[0,1], hp:[30,30] }
  function newGame(o) {
    const G = { P: [], cur: o.first || 0, t: 0, seq: 0, rs: o.seed || 1, ev: [], over: null, ai: o.ai || [0, 1], mods: o.mods || null, field: o.field != null ? o.field : null };
    for (const s of [0, 1]) {
      const deck = o.decks[s].slice(), hp = (o.hp && o.hp[s]) || 30;
      for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(R(G) * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
      G.P[s] = { cls: o.cls[s], hero: o.hero[s], hp, maxhp: hp, armor: 0, mana: 0, max: 0, deck, hand: [], board: [], dead: [], weapon: null, tAtk: 0, hatk: 0, pw: 0, ult: 0, rage: 0, turns: 0, merit: 0, delay: 0, aw: 0, awn: null, drum: 0, burn: 0, frz: 0, fat: 0, played: 0, sun: 0, traps: [], pwMax: 1 };
    }
    if (G.mods && G.mods.start) for (const P of G.P) P.max = G.mods.start;
    draw(G, G.cur, 3); draw(G, 1 - G.cur, 4); G.P[1 - G.cur].hand.push('qd_fu');
    if (o.mull) { G.mull = 1; G.ev = []; return G; }
    G.ev = []; startTurn(G); return G;
  }
  // 换牌：开局挑几张放回牌堆，换同样多张（换回去的不会马上又摸到）
  function mulligan(G, s, idx) {
    const P = G.P[s], back = idx.slice().sort((a, b) => b - a).map(i => P.hand.splice(i, 1)[0]).filter(k => k && k !== 'qd_fu');
    const fu = P.hand.indexOf('qd_fu'); if (fu >= 0) P.hand.splice(fu, 1);
    for (let i = 0; i < back.length && P.deck.length; i++) P.hand.push(P.deck.shift());
    for (const k of back) P.deck.splice(Math.floor(R(G) * (P.deck.length + 1)), 0, k);
    if (fu >= 0) P.hand.push('qd_fu');
  }
  function begin(G) {
    for (const s of [G.cur, 1 - G.cur]) if (G.ai[s]) { const idx = G.P[s].hand.map((k, i) => C[k].cost >= 5 ? i : -1).filter(i => i >= 0); if (idx.length) mulligan(G, s, idx); }
    G.mull = 0; G.ev = []; startTurn(G);
  }
  function startTurn(G) {
    const s = G.cur, P = G.P[s]; G.t++; P.turns = (P.turns || 0) + 1;
    P.max = Math.min(10, P.max + 1); P.mana = P.max; P.pw = 0; P.ult = 0; P.hatk = 0; P.tAtk = 0; P.played = 0; P.noCap = 0; P.spMul = 0; P.hwind = 0; P.pwMax = 1; P.pwFree = 0;
    ev(G, { e: 'turn', s, t: G.t, mana: P.mana, max: P.max });
    draw(G, s, 1);
    // 灼：自己回合开始烧一次，然后少一层（对面有祝融就不少）
    const keep = auraOn(G, 1 - s, 'burnKeep');
    why(G, { t: 'burn', s: 1 - s }, () => { for (const m of live(G, s)) if (m.st.burn) { const n = m.st.burn; ev(G, { e: 'tick', u: m.uid, k: 'burn' }); dmg(G, m, n, { side: 1 - s, dot: 1 }); if (!keep) m.st.burn = Math.max(0, n - 1); }
    if (P.burn) { const n = P.burn; dmg(G, hero(s), n, { side: 1 - s, dot: 1 }); if (!keep) P.burn = n - 1; } });
    why(G, { t: 'psn', s: 1 - s }, () => { for (const m of live(G, s)) if (m.st.psn) { ev(G, { e: 'tick', u: m.uid, k: 'psn' }); dmg(G, m, m.st.psn, { side: 1 - s, dot: 1 }); } });
    deaths(G); if (G.over != null) return;
    for (const m of live(G, s)) { m.sick = 0; m.atks = 0; m.extra = 0; }
    for (const m of live(G, s).slice()) if (!m.sil && C[m.cid].start && m.hp > 0) why(G, { t: 'start', k: m.cid, s, u: m.uid }, () => C[m.cid].start(G, s, m));
    deaths(G); if (G.over != null) return;
    { const ft = fld(G, 'turn'); if (ft) why(G, { t: 'field', n: FIELD[G.field].n, d: FIELD[G.field].d, s }, () => { ft(G, s); deaths(G); }); }
  }
  function endTurn(G) {
    const s = G.cur, P = G.P[s];
    for (const m of live(G, s).slice()) if (!m.sil && C[m.cid].end && m.hp > 0) { why(G, { t: 'end', k: m.cid, s, u: m.uid }, () => { C[m.cid].end(G, s, m); deaths(G); }); if (G.over != null) return; }
    for (const m of live(G, s)) { if (m.st.frz) m.st.frz--; if (m.st.stun) m.st.stun--; if (m.st.brk) m.st.brk = 0; m.ta = 0; }
    for (const m of live(G, 1 - s)) m.ta = 0;
    if (P.frz) P.frz--; P.tAtk = 0; P.noCap = 0; P.spMul = 0; P.hwind = 0; P.pwMax = 1; P.pwFree = 0;
    // 魅惑过来的还回去
    for (const m of P.board.slice()) if (m.charm != null) { P.board.splice(P.board.indexOf(m), 1); m.side = m.charm; m.charm = null; if (G.P[m.side].board.length < 7) G.P[m.side].board.push(m); }
    G.cur = 1 - s; startTurn(G);
  }

  /* ---------- 能不能 ---------- */
  const tauntUp = (G, s) => live(G, s).filter(m => m.kw.taunt && !m.st.stun);
  function canAttack(G, m) { if (!m || m.side !== G.cur || m.hp <= 0 || G.over != null) return false; if (m.st.frz || m.st.stun || atkOf(G, m) <= 0) return false; if (m.sick && !m.kw.charge && !m.kw.rush) return false; return m.atks < (m.kw.wind ? 2 : 1) + (m.extra || 0); }
  function attackTargets(G, m) {
    if (m === 'hero') { const s = G.cur, T = tauntUp(G, 1 - s); return T.length ? T.map(x => ({ u: x.uid })) : live(G, 1 - s).map(x => ({ u: x.uid })).concat([hero(1 - s)]); }
    if (!canAttack(G, m)) return []; const s = m.side, T = tauntUp(G, 1 - s);
    const L = (T.length ? T : live(G, 1 - s)).map(x => ({ u: x.uid }));
    if (!T.length && !(m.sick && !m.kw.charge)) L.push(hero(1 - s)); return L;
  }
  const canHeroAttack = G => { const P = G.P[G.cur]; return G.over == null && heroAtk(P) > 0 && (P.hatk || 0) < (P.hwind ? 2 : 1) && !P.frz; };
  // 目标：em 敌方随从、fm 己方随从、am 任意随从、ec 敌人（含主将）、ac 任意角色、emd 受伤的敌方随从、amd 受伤的随从、emf 冻着的敌方随从、ecb 带灼的敌人、ems 晕着的敌方随从
  function targetsFor(G, s, spec) {
    if (!spec) return null; const E = live(G, 1 - s), F = live(G, s), u = m => ({ u: m.uid });
    switch (spec) {
      case 'em': return E.map(u); case 'fm': return F.map(u); case 'am': return E.concat(F).map(u);
      case 'ec': return E.map(u).concat([hero(1 - s)]); case 'ac': return E.concat(F).map(u).concat([hero(1 - s), hero(s)]);
      case 'emd': return E.filter(m => m.hp < m.maxhp).map(u); case 'amd': return E.concat(F).filter(m => m.hp < m.maxhp).map(u);
      case 'emf': return E.filter(m => m.st.frz).map(u); case 'ems': return E.filter(m => m.st.stun).map(u);
      case 'ecb': return E.filter(m => m.st.burn).map(u).concat(G.P[1 - s].burn ? [hero(1 - s)] : []);
    }
    return [];
  }
  const resolve = (G, t) => !t ? null : isH(t) ? hero(t.hero) : byUid(G, t.u);
  function costOf(G, s, cid) { const c = C[cid]; let v = c.cost; if (c.costFn) v = c.costFn(G, s, v); if (c.kind === 's' && fld(G, 'spellDisc')) v -= 1; return Math.max(0, v); }
  function canPlay(G, i) {
    const P = G.P[G.cur], cid = P.hand[i], c = C[cid]; if (!c || G.over != null || costOf(G, G.cur, cid) > P.mana) return false;
    if (c.kind === 'm' && P.board.length >= 7) return false;
    if (c.kind === 't' && ((P.traps || []).length >= 3 || (P.traps || []).includes(cid))) return false;
    if (c.kind === 's' && c.tgt && !(targetsFor(G, G.cur, c.tgt) || []).length) return false;
    if (c.need && !c.need(G, G.cur)) return false;
    return true;
  }
  function canPower(G) { const P = G.P[G.cur], pw = powerOf(P); if (G.over != null || (P.pw || 0) >= (P.pwMax || 1) || (P.pwFree || G.mods && G.mods.pw0 ? 0 : pw[1]) > P.mana) return false; return !pw[2] || (targetsFor(G, G.cur, pw[2]) || []).length > 0; }
  const canUlt = G => { const P = G.P[G.cur]; return G.over == null && !G.mull && !P.aw && (P.turns || 0) >= awAt(G, G.cur); };

  /* ---------- 攻击 ---------- */
  function attack(G, A, T) {
    const s = G.cur, P = G.P[s];
    const isHA = A === 'hero', aRef = isHA ? hero(s) : A;
    let a = isHA ? heroAtk(P) : atkOf(G, A);
    if (!isHA) { A.atks++; const c = C[A.cid]; if (!A.sil && c.vs) a += c.vs(G, A, T) || 0; } else P.hatk = (P.hatk || 0) + 1;
    ev(G, { e: 'atk', s, u: isHA ? null : A.uid, hero: isHA ? s : null, tu: isH(T) ? null : T.uid, th: isH(T) ? T.hero : null, ac: isHA ? null : A.cid, tc: isH(T) ? null : T.cid, w: isHA && P.weapon ? P.weapon.cid : null, cls: P.cls });
    if (trap(G, 1 - s, isH(T) ? 'heroAtk' : 'guard', { a: aRef, am: isHA ? null : A, t: T })) { deaths(G); if (G.over != null || (!isHA && (A.hp <= 0 || A.side !== s || !byUid(G, A.uid))) || (!isH(T) && T.hp <= 0)) return; }
    if (!isHA && !A.sil && C[A.cid].reap && !isH(T) && T.hp < T.maxhp) destroy(G, T);
    else dmg(G, T, a, { side: s, m: isHA ? null : A });
    if (!isH(T)) {
      const tc = C[T.cid];
      if (!(!isHA && A.kw.ranged)) { const r = atkOf(G, T); if (r > 0) dmg(G, aRef, r, { side: 1 - s, m: T }); }
      if (!T.sil && tc.aura && tc.aura.thorn) dmg(G, aRef, tc.aura.thorn, { side: 1 - s, m: T });
      if (!T.sil && tc.attacked) tc.attacked(G, T, aRef);
      if (T.kw.thorn1) dmg(G, aRef, 1, { side: 1 - s, m: T });
      const rt = auraSum(G, 1 - s, 'retal'); if (rt) { ev(G, { e: 'retal', s: 1 - s, u: isHA ? null : A.uid, hero: isHA ? s : null }); dmg(G, aRef, rt, { side: 1 - s, sp: 1 }); }
      if (!isHA && !A.sil && C[A.cid].hitFrz && T.hp > 0) freeze(G, T);
      if (!isHA && !A.sil && C[A.cid].cleave) for (const n of adj(G, T)) dmg(G, n, C[A.cid].cleave, { side: s, m: A });
      if (!isHA && !A.sil && C[A.cid].hitStun && T.hp > 0) stun(G, T);
    }
    if (isHA && P.weapon) { const w = C[P.weapon.cid]; if (w.onHit) w.onHit(G, s, T); P.weapon.dur--; if (P.weapon.dur <= 0) { ev(G, { e: 'weaponBreak', s }); P.weapon = null; } }
    const killed = !isH(T) && T.hp <= 0, aDied = !isHA && !isH(T) && A.hp <= 0;
    deaths(G);
    if (!isHA && killed) merit(G, s); if (aDied) merit(G, 1 - s);
    if (killed && !isHA && A.hp > 0 && !A.sil && C[A.cid].kill) why(G, { t: 'trig', k: A.cid, s, u: A.uid }, () => C[A.cid].kill(G, A, T));
    if (isH(T) && !isHA && A.hp > 0 && !A.sil && C[A.cid].hitHero) why(G, { t: 'trig', k: A.cid, s, u: A.uid }, () => C[A.cid].hitHero(G, s, A));
    deaths(G);
  }

  /* ---------- 出牌 ---------- */
  function play(G, i, pos, tgt) {
    const s = G.cur, P = G.P[s], cid = P.hand[i], c = C[cid], t = resolve(G, tgt);
    P.mana -= costOf(G, s, cid); P.hand.splice(i, 1); P.played++; { const T = P.tot || (P.tot = { sp: 0, mi: 0, tb: {} }); if (c.kind === 'm') { T.mi++; if (c.tribe) T.tb[c.tribe] = (T.tb[c.tribe] || 0) + 1; } else if (c.kind !== 'w') T.sp++; }
    ev(G, { e: 'play', s, cid, kind: c.kind, tu: t && !isH(t) ? t.uid : null, th: t && isH(t) ? t.hero : null, tc: t && !isH(t) ? t.cid : null });
    if (c.kind === 'm') {
      const m = summon(G, s, cid, pos);
      if (m && c.play) { const ok = !c.tgt || (t && (targetsFor(G, s, c.tgt) || []).some(x => isH(x) ? isH(t) && x.hero === t.hero : !isH(t) && x.u === t.uid)); if (ok) why(G, { t: 'bc', k: cid, s, u: m.uid }, () => c.play(G, s, m, t)); }
      if (m && m.hp > 0) { deaths(G); trap(G, 1 - s, 'minion', { m }); }
    } else if (c.kind === 't') { setTrap(G, s, cid);
    } else if (c.kind === 's') {
      trap(G, 1 - s, 'spell', { cid });
      c.fn(G, s, t);
      for (const m of live(G, s)) if (!m.sil && C[m.cid].onSpell) why(G, { t: 'trig', k: m.cid, s, u: m.uid }, () => C[m.cid].onSpell(G, s, m, c));
    } else if (c.kind === 'w') { weapon(G, s, cid); if (c.play) c.play(G, s, t); }
    deaths(G);
  }

  function act(G, a) {
    if (G.over != null) return G;
    const s0 = G.cur, P0 = G.P[s0];
    const cz = a.t === 'play' ? { t: 'play', k: P0.hand[a.i], s: s0 } : a.t === 'atk' ? { t: 'atk', s: s0, u: a.u === 'hero' ? null : a.u } : a.t === 'pw' ? { t: 'pw', n: powerOf(P0)[0], d: powerOf(P0)[3], s: s0 } : a.t === 'ult' ? { t: 'aw', s: s0 } : a.t === 'disc' ? P0.dz || null : null;
    if (cz && G.ev) return why(G, cz, () => act0(G, a));
    return act0(G, a);
  }
  function act0(G, a) {
    { const P = G.P[G.cur]; if (P.disc) { if (a.t === 'disc' || a.t === 'end') { const k = P.disc[a.t === 'disc' ? Math.max(0, Math.min(P.disc.length - 1, a.i | 0)) : 0]; P.disc = null; toHand(G, G.cur, k); if (a.t === 'disc') return G; } else return G; } }
    if (a.t === 'play') { if (canPlay(G, a.i)) play(G, a.i, a.pos, a.tg); }
    else if (a.t === 'atk') {
      if (a.u === 'hero') { if (canHeroAttack(G)) { const t = resolve(G, a.tg); if (t && attackTargets(G, 'hero').some(x => isH(x) ? isH(t) && x.hero === t.hero : !isH(t) && x.u === t.uid)) attack(G, 'hero', t); } }
      else { const m = byUid(G, a.u), t = resolve(G, a.tg); if (m && t && attackTargets(G, m).some(x => isH(x) ? isH(t) && x.hero === t.hero : !isH(t) && x.u === t.uid)) attack(G, m, t); }
    } else if (a.t === 'pw') { if (canPower(G)) { const P = G.P[G.cur], pw = powerOf(P), t = resolve(G, a.tg); if (!pw[2] || t) { P.mana -= P.pwFree || G.mods && G.mods.pw0 ? 0 : pw[1]; P.pw = (P.pw || 0) + 1; ev(G, { e: 'pw', s: G.cur, n: pw[0], tu: t && !isH(t) ? t.uid : null, th: t && isH(t) ? t.hero : null }); pw[4](G, G.cur, t); deaths(G); } } }
    else if (a.t === 'ult') { if (canUlt(G)) { const P = G.P[G.cur], U = ultOf(P), u = U[a.i] || U[0]; P.aw = 1; P.awn = u[0]; if (G.cz && G.cz.t === 'aw') { G.cz.n = u[0]; G.cz.d = u[1]; } ev(G, { e: 'ult', s: G.cur, n: u[0], d: u[1] }); u[2](G, G.cur); deaths(G); } }
    else if (a.t === 'end') endTurn(G);
    return G;
  }

  /* ---------- 电脑 ---------- */
  function legal(G) {
    const s = G.cur, P = G.P[s], L = [];
    if (P.disc) return P.disc.map((k, i) => ({ t: 'disc', i }));
    P.hand.forEach((cid, i) => {
      if (!canPlay(G, i)) return; const c = C[cid];
      const ts = c.tgt ? targetsFor(G, s, c.tgt) : [null];
      const poss = c.kind === 'm' ? (c.adjCare && P.board.length ? [0, Math.floor(P.board.length / 2), P.board.length] : [P.board.length]) : [null];
      for (const pos of poss) for (const tg of (ts.length ? ts : [null])) L.push({ t: 'play', i, pos, tg });
    });
    for (const m of live(G, s)) for (const tg of attackTargets(G, m)) L.push({ t: 'atk', u: m.uid, tg });
    if (canHeroAttack(G)) for (const tg of attackTargets(G, 'hero')) L.push({ t: 'atk', u: 'hero', tg });
    if (canPower(G)) { const pw = powerOf(P); for (const tg of (pw[2] ? targetsFor(G, s, pw[2]) : [null])) L.push({ t: 'pw', tg }); }
    if (canUlt(G)) ultOf(P).forEach((u, i) => L.push({ t: 'ult', i }));
    return L;
  }
  function mval(G, m) {
    const c = C[m.cid]; let v = atkOf(G, m) * 1.05 + m.hp * .85 + (m.kw.taunt ? 1.2 : 0) + (m.kw.shield ? 1.5 : 0) + (m.kw.wind ? atkOf(G, m) * .5 : 0) + (m.sil ? 0 : c.val || 0);
    if (m.st.frz || m.st.stun) v -= atkOf(G, m) * .5; if (m.st.burn) v -= m.st.burn * 1.3; if (m.st.psn) v -= m.st.psn * 1.5;
    return Math.max(.2, v);
  }
  function score(G, s) {
    if (G.over != null) return G.over === s ? 1e4 : -1e4;
    const me = G.P[s], op = G.P[1 - s], hv = P => { const h = P.hp + P.armor; return Math.min(h, 16) * .9 + Math.max(0, h - 16) * .55 + (h < 12 ? (h - 12) * 1.3 : 0) - (P.burn || 0) * 1.5; };
    let v = hv(me) - hv(op);
    v += live(G, s).reduce((a, m) => a + mval(G, m), 0) * 1.3 - live(G, 1 - s).reduce((a, m) => a + mval(G, m), 0) * 1.4;
    v += (me.hand.length - op.hand.length) * .6 + ((me.aw ? 0 : 2.4 + (me.merit || 0) * .3) - (op.aw ? 0 : 2.4 + (op.merit || 0) * .3)) + ((me.drum || 0) - (op.drum || 0)) * .8;
    v += ((me.traps || []).length - (op.traps || []).length) * 2.6 + ((me.sun || 0) - (op.sun || 0)) * .45;
    if (me.weapon) v += me.weapon.atk * me.weapon.dur * .5; if (op.weapon) v -= op.weapon.atk * op.weapon.dur * .5;
    // 场上的攻击力就是下回合要挨的打：对面的威胁扣分，能斩杀加分
    const myA = live(G, s).reduce((a, m) => a + (m.st.frz || m.st.stun ? 0 : atkOf(G, m)), 0) + heroAtk(me), opA = live(G, 1 - s).reduce((a, m) => a + (m.st.frz > 1 || m.st.stun > 1 ? 0 : atkOf(G, m)), 0) + heroAtk(op);
    v -= opA * .55; v += myA * .15;
    if (opA >= me.hp + me.armor) v -= 12; if (myA >= op.hp + op.armor) v += 6;
    return v;
  }
  const strip = G => { const g = Object.assign({}, G, { ev: null }); return structuredClone(g); };
  // combo：只在 combo 牌、大招、主将技、主将和随从打人这几样里往下搜三四步，看能不能打死或者大赚
  const comboAct = (G, a) => a.t === 'ult' || a.t === 'pw' || a.t === 'atk' && a.tg && a.tg.hero != null || (a.t === 'play' && C[G.P[G.cur].hand[a.i]].combo);
  function comboSearch(G, s, depth) {
    if (G.over != null || G.cur !== s || depth <= 0) return { v: score(G, s), path: [] };
    let best = { v: score(G, s), path: [] };
    for (const a of legal(G).filter(x => comboAct(G, x))) { const g = strip(G); act(g, a); const r = comboSearch(g, s, depth - 1); if (r.v > best.v) best = { v: r.v, path: [a].concat(r.path) }; if (best.v >= 1e4) break; }
    return best;
  }
  // 一回合整体算：从现在起每步留最好的几条路（beam），每条路收尾时把回合结束也模拟了再打分（灼、疫、回合末效果都算进去）。
  // 规则里的随机都跟着状态里的种子走，算出来的路走一遍结果一样，所以一回合只算一次，后面照着走（PLAN）。
  const sig = G => G.t + '|' + G.seq + '|' + G.rs + '|' + G.P[0].hp + '|' + G.P[1].hp + '|' + G.P[G.cur].mana + '|' + G.P[G.cur].hand.join() + '|' + G.P[0].board.map(m => m.uid + ':' + m.hp).join() + '|' + G.P[1].board.map(m => m.uid + ':' + m.hp).join();
  let PLAN = null;
  function leafV(g, s) { if (g.over != null) return score(g, s); const e = strip(g); act(e, { t: 'end' }); return score(e, s) + (e.over == null ? 0 : 0); }
  function plan(G, W, D, K) {
    const s = G.cur; let beam = [{ g: strip(G), path: [], sg: [] }], best = { v: leafV(G, s), path: [], sg: [] };
    for (let d = 0; d < D && beam.length; d++) {
      const next = [];
      for (const n of beam) { const kids = [];
        for (const a of legal(n.g)) { const g = strip(n.g); act(g, a); if (g.over === s) return { v: 1e5, path: n.path.concat([a]), sg: n.sg.concat([sig(g)]) }; if (g.over != null) continue; kids.push({ g, path: n.path.concat([a]), sg: n.sg.concat([sig(g)]), q: score(g, s) }); }
        kids.sort((x, y) => y.q - x.q); for (const k of kids.slice(0, K)) next.push(k); }
      next.sort((x, y) => y.q - x.q); beam = [];
      const seen = new Set(); for (const n of next) { const k = sig(n.g); if (seen.has(k)) continue; seen.add(k); beam.push(n); if (beam.length >= W) break; }
      for (const n of beam) { const v = leafV(n.g, s); if (v > best.v + .05) best = { v, path: n.path, sg: n.sg }; }
    }
    return best;
  }
  function aiStep(G) {
    const s = G.cur, L = legal(G); if (!L.length) return { t: 'end' };
    const lv = G.aiLv != null ? G.aiLv : 3;
    if (lv >= 2) {
      const k = sig(G);
      if (!(PLAN && PLAN.at === k && PLAN.i < PLAN.path.length)) { const r = plan(G, lv >= 3 ? 8 : 5, lv >= 3 ? 9 : 7, lv >= 3 ? 10 : 7); PLAN = { path: r.path, sg: r.sg, i: 0, at: k }; }
      if (PLAN.i >= PLAN.path.length) { PLAN = null; return { t: 'end' }; }
      const a = PLAN.path[PLAN.i]; PLAN.at = PLAN.sg[PLAN.i]; PLAN.i++; return a;
    }
    if (G.P[s].hand.some(k => C[k].combo)) { const r = comboSearch(strip(G), s, 4); if (r.path.length && (r.v >= 1e4 || r.v > score(G, s) + 9)) return r.path[0]; }
    const base = strip(G); const s0 = score(base, s); let best = null, bv = -1e9;
    for (const a of L) { if (a.t === 'play' && C[G.P[s].hand[a.i]].setup) continue; const g = strip(G); act(g, a); const v = score(g, s) + (a.t === 'play' ? .05 : 0); if (v > bv) { bv = v; best = a; } }
    // 「什么都不做」也比一比：不亏才动
    return bv > s0 + .1 ? best : { t: 'end' };
  }

  /* ---------- 好友对战：镜像 ----------
     两台手机各自都把「自己」放在 0 号位。房主的局面就是原样，客人的局面是左右对调的镜像；
     规则对两边一视同仁，所以对镜像局面做「镜像过的操作」，结果正好是原局面结果的镜像。
     要对调的只有：两边玩家、当前方、胜者、随从的 side / charm、目标里的 hero。 */
  function mirror(G) {
    const g = structuredClone(Object.assign({}, G, { ev: null })); g.P.reverse(); g.cur = 1 - g.cur; if (g.over != null) g.over = 1 - g.over; g.ai = [g.ai[1], g.ai[0]];
    for (const P of g.P) { for (const m of P.board) { m.side = 1 - m.side; if (m.charm != null) m.charm = 1 - m.charm; } if (P.dz && P.dz.s != null) P.dz.s = 1 - P.dz.s; }
    if (g.cz && g.cz.s != null) g.cz.s = 1 - g.cz.s;
    g.ev = []; return g;
  }
  function mirrorAct(a) { const b = structuredClone(a); for (const k of ['tg', 'tg2']) if (b[k] && b[k].hero != null) b[k].hero = 1 - b[k].hero; if (b.s != null) b.s = 1 - b.s; return b; }
  // 局面指纹：两台手机每步对一下，不一样就是不同步了（me：从谁的角度看，0 = 原样）
  function fp(G, me) { const g = me ? mirror(G) : G; const h = JSON.stringify([g.cur, g.t, g.seq, g.rs, g.over, g.P.map(P => [P.hp, P.armor, P.mana, P.max, P.hand.length, P.deck.length, P.board.map(m => [m.uid, m.cid, m.atk, m.hp, m.side]), P.weapon && [P.weapon.cid, P.weapon.atk, P.weapon.dur]])]); let x = 2166136261; for (let i = 0; i < h.length; i++) { x ^= h.charCodeAt(i); x = Math.imul(x, 16777619); } return (x >>> 0).toString(36); }

  return { mirror, mirrorAct, fp, C, CLS, RAR, HP, BOSS, FIELD, awAt, def, nameOf, newGame, mulligan, begin, act, legal, aiStep, score, attackTargets, targetsFor, canPlay, canPower, canUlt, canAttack, canHeroAttack, byUid, atkOf, heroAtk, costOf, powerOf, ultOf, spellDmg, live,
    E: { toHand, discover, merit, sun, sunfall, revive, transform, setTrap, trap, R, pick, ev, mins, live, hero, isH, adj, auraOn, auraSum, freeze, stun, burn, burnOf, plague, give, silence, charm, dmg, sdmg, heal, armor, buff, destroy, draw, drawWhere, summon, weapon, drum, thunder, deaths, atkOf, spellDmg } };
})();
if (typeof module !== 'undefined') module.exports = QD;
