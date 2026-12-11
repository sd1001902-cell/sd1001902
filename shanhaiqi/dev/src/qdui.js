/* ================= 契斗第二版：画面 =================
   入口页（竖的，挑战里）：选职业、选牌组、对练、冒险前五章、组牌。
   对战、组牌是横的：#qd 盖满屏；手机竖着拿时整块转 90 度（把手机横过来就是正的），真横屏就照横屏摆。
   左边一条两个主将（对面在上），中间一排七格，底下手牌，右边一条说明栏和结束回合。 */
const QDUI = (() => {
  let G = null, SEL = null, INFO = null, BUSY = false, MODE = null, ENDED = false, RES = '', VIEW = 'battle', B = null, BF = { tab: 'cls', cost: -1 }, STW = 0, STH = 0, ROT = false, HIST = [], LASTH = '', SLOT = [], LOG = [], UIDC = {}, KILL = {}, CZK = '', CZC = null, CZP = null, CZPK = '', ATK = null, STK = null, FXT = '', MUL = null, LAY = {}, DR = null, NOCLICK = 0, SEEN = new Set();
  const $q = s => document.querySelector('#qd ' + s);
  const SEENT = {};
  let SPD = 1; const SLOW = () => (typeof window !== 'undefined' && window.QDSLOW) || 1; const sleep = ms => new Promise(r => setTimeout(r, ms * SPD * SLOW()));
  const ON = () => Object.keys(QD.CLS).filter(k => QD.CLS[k].on);
  const st = () => { if (!S.qd) S.qd = { adv: (S.duel && S.duel.adv) || 0, xp: {}, decks: [], cls: 'huo', deck: 'starter', boss: {}, day: '', dw: 0, win: 0, lose: 0 }; if (!S.qd.v5 || S.qd.colv !== COLV()) ledger(S.qd); return S.qd; };
  const lvOf = cls => Math.min(10, 1 + Math.floor((st().xp[cls] || 0) / 4));
  const C = k => QD.C[k];
  const art = k => { const c = C(k); return c ? c.art : k; };
  // 场上的随从：照炉石画成椭圆头像（妖物本身的画，金边按品级）
  const OVAL = {};
  function ovalOf(k, side) {
    const a = art(k), key = a + (side ? 'e' : ''); if (OVAL[key]) return OVAL[key];
    if (typeof ART === 'undefined' || !ART[a]) return OVAL[key] = imgOf(k);
    const W = 80, H = 100, [cv, g] = mkCv(W, H, 3), b = (typeof BK !== 'undefined' && BK[a]) || { r: 0 }, f = ART_FRAME[a] || [0, 0, 1.2], sc = f[2] * .78, r = C(k).rar;
    onC(g, () => {
      c.save(); c.beginPath(); c.ellipse(40, 50, 37, 47, 0, 0, TAU); c.clip();
      c.fillStyle = lgrad(0, 0, 0, H, [[0, side ? '#d8c2a0' : '#e8dcc0'], [1, side ? '#9a7a58' : '#b09a74']]); c.fillRect(0, 0, W, H);
      glow(40, 52, 46, r === 3 ? 'rgba(240,186,84,.7)' : r === 2 ? 'rgba(150,110,210,.5)' : r === 1 ? 'rgba(90,160,200,.4)' : 'rgba(255,250,235,.45)');
      c.globalAlpha = .18; c.strokeStyle = '#7a5a3a'; c.lineWidth = 1.2; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(14 + i * 14, 88 - (i % 2) * 6, 6, Math.PI * .2, Math.PI * 1.8); c.stroke(); } c.globalAlpha = 1;
      c.translate(40 - f[0] * sc * (side ? -1 : 1), 60 - f[1] * sc); c.scale(side ? -sc : sc, sc); ART[a]({}, 1.3); c.restore();
      c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(40, 50, 37, 47, 0, 0, TAU); c.ellipse(40, 46, 33, 41, 0, 0, TAU); c.fill('evenodd');
      c.strokeStyle = r === 3 ? '#f0c860' : r === 2 ? '#b894e8' : r === 1 ? '#7ab8d8' : '#c9a24b'; c.lineWidth = 3.2; c.beginPath(); c.ellipse(40, 50, 37, 47, 0, 0, TAU); c.stroke();
      c.strokeStyle = 'rgba(40,24,10,.7)'; c.lineWidth = 1; c.beginPath(); c.ellipse(40, 50, 34.5, 44.5, 0, 0, TAU); c.stroke();
      if (r === 3) { c.fillStyle = '#f0c860'; c.beginPath(); c.moveTo(40, 0); c.lineTo(46, 6); c.lineTo(40, 12); c.lineTo(34, 6); c.fill(); c.strokeStyle = '#5a3a10'; c.lineWidth = 1; c.stroke(); }
    });
    return OVAL[key] = cvURL(cv);
  }
  // 冒险首领当主将：画一个大一点的圆头像（原来的小圆放大会糊）
  const BOSSI = {};
  function bossImg(k) {
    if (BOSSI[k]) return BOSSI[k]; if (typeof ART === 'undefined' || !ART[k]) return BOSSI[k] = tokenURL3(k, 1);
    const S = 112, [cv, g] = mkCv(S, S, 2), f = ART_FRAME[k] || [0, 0, 1.2], sc = f[2] * 1.08;
    onC(g, () => { c.save(); c.beginPath(); c.arc(56, 56, 54, 0, TAU); c.clip(); c.fillStyle = rgrad(56, 50, 8, 70, [[0, '#e8d2a8'], [1, '#8a5a34']]); c.fillRect(0, 0, S, S); glow(56, 60, 60, 'rgba(200,60,30,.35)');
      c.translate(56 + f[0] * sc, 66 - f[1] * sc); c.scale(-sc, sc); ART[k]({}, 1.3); c.restore(); });
    return BOSSI[k] = cvURL(cv);
  }
  const imgOf = k => { if (typeof SPART !== 'undefined' && SPART.has(k)) return SPART.url(k); const a = art(k); return a === 'icon:fu' ? iconURL('fu') : cardURL3(a); };

  /* ---------- 收集：式神抽到才有，妖物主线打到才有，职业卡按职业等级 ---------- */
  let FOE_AT = null;
  const foeAt = k => { if (!FOE_AT) { FOE_AT = {}; CH3.forEach((ch, ci) => { ch.mons.forEach(m => { if (!FOE_AT[m]) FOE_AT[m] = [ci, 0]; }); if (ch.elite) FOE_AT[ch.elite] = [ci, 4]; FOE_AT[ch.boss] = [ci, 9]; }); } return FOE_AT[k]; };
  const maxCopies = k => C(k).rar === 3 ? 1 : 2;
  const classCards = cls => Object.values(QD.C).filter(c => c.collect && c.cls === cls && c.k.startsWith('qd_')).sort((a, b) => a.cost - b.cost || (a.k < b.k ? -1 : 1));
  function own(k) { const c = C(k); if (!c || !c.collect) return { n: 0, why: '' }; const n = have(k); return n ? { n } : { n: 0, why: `合成 ${CRAFT[c.rar]} 墨` }; }
  const poolFor = cls => Object.values(QD.C).filter(c => c.collect && (c.cls === cls || c.cls === 'n') && c.k !== 'qd_fu' && (c.cls !== 'n' || true) && !(c.cls !== 'n' && !QD.CLS[c.cls].on));
  function autoFill(cls, cards) {
    const have = {}; cards.forEach(k => have[k] = (have[k] || 0) + 1); const out = cards.slice();
    const L = poolFor(cls).filter(c => own(c.k).n > 0).sort((a, b) => (b.cls === cls) - (a.cls === cls) || (b.val || 0) + b.rar - ((a.val || 0) + a.rar) || a.cost - b.cost);
    const curve = n => out.filter(k => C(k).cost === n).length;
    for (let pass = 0; pass < 3 && out.length < 30; pass++) for (const c of L) { if (out.length >= 30) break; const n = have[c.k] || 0; if (n >= own(c.k).n) continue; if (pass === 0 && c.cost >= 5 && curve(c.cost) >= 2) continue; if (pass === 0 && c.cls === 'n' && out.filter(k => C(k).cls === 'n').length >= 10) continue; out.push(c.k); have[c.k] = n + 1; }
    return out;
  }
  const deckList = cls => [{ id: 'starter', n: '入门牌组', cards: QD.STARTER[cls] }].concat(st().decks.filter(d => d.cls === cls && d.cards.length === 30));
  const curDeck = () => { const s = st(); return deckList(s.cls).find(d => d.id === s.deck) || deckList(s.cls)[0]; };

  /* ---------- 契斗自己的账：贝（买卡包的钱）、墨（多出来的卡化成的，用来合成）、卡包、收藏 ---------- */
  const PACK_PRICE = 100, CRAFT = [40, 100, 400, 1200], MELT = [5, 20, 100, 300], RARN = ['普通', '稀有', '史诗', '传说'], RARC = ['#a8967a', '#5aa0c8', '#a07ad8', '#e8b84a'];
  const packPool = () => Object.values(QD.C).filter(c => c.collect && c.k !== 'qd_fu' && (c.cls === 'n' || (QD.CLS[c.cls] && QD.CLS[c.cls].on)));
  // 入门牌组：八个职业的都给（同一张取几副里用得最多的张数）
  function grantStarters(s) { for (const cl of ON()) { const cnt = {}; QD.STARTER[cl].forEach(k => cnt[k] = (cnt[k] || 0) + 1); for (const k in cnt) s.col[k] = Math.max(s.col[k] || 0, Math.min(maxCopies(k), cnt[k])); } s.colv = COLV(); }
  // 入门牌组改过一次就换一个记号，换了的牌补发（第九版：过牌随从）
  const COLV = () => ON().join() + '|d12';
  function ledger(s) {
    if (!s.v5) { s.v5 = 1; s.col = s.col || {}; s.bei = (s.bei || 0) + 200; s.mo = s.mo || 0; s.packs = (s.packs || 0) + 5; s.pity = 0; grantStarters(s);
      // 以前自己组过的牌组：里面的牌都算有，牌组不作废
      for (const d of s.decks || []) { const cnt = {}; d.cards.forEach(k => cnt[k] = (cnt[k] || 0) + 1); for (const k in cnt) if (C(k)) s.col[k] = Math.max(s.col[k] || 0, Math.min(maxCopies(k), cnt[k])); }
      s.gift = 1; }
    if (s.colv !== COLV()) grantStarters(s);
    // 第十三版新卡「涿鹿」：老玩家送两张
    if (!s.gzl) { s.gzl = 1; s.col = s.col || {}; s.col.qd_zhuolu = Math.max(s.col.qd_zhuolu || 0, 2); }
  }
  const have = k => Math.min(maxCopies(k), st().col[k] || 0);
  // 收进收藏：满了（两张，传说一张）就化成墨
  function addCol(k) { const s = st(), n = s.col[k] || 0; if (n < maxCopies(k)) { s.col[k] = n + 1; return { fresh: n === 0 }; } const m = MELT[C(k).rar]; s.mo += m; return { melt: m }; }
  // 开一包：五张，至少一张稀有以上；三十包没出传说，下一包必出；有了的传说不再开出来，凑满的牌少出一半
  function rollPack() {
    const s = st(), P = packPool(), by = [0, 1, 2, 3].map(r => P.filter(c => c.rar === r)), R = [];
    for (let i = 0; i < 5; i++) { const r = Math.random(); R.push(r < .015 ? 3 : r < .07 ? 2 : r < .28 ? 1 : 0); }
    if (!R.some(r => r >= 1)) R[4] = 1;
    s.pity = (s.pity || 0) + 1; if (R.includes(3)) s.pity = 0; else if (s.pity >= 30) { R[4] = 3; s.pity = 0; }
    const got = {};
    return R.map(rar => { let L = by[rar].map(c => [c.k, (rar === 3 && have(c.k)) || got[c.k] >= (rar === 3 ? 1 : 2) ? 0 : have(c.k) >= maxCopies(c.k) ? .5 : 1]); if (!L.some(x => x[1] > 0)) L = by[rar].map(c => [c.k, 1]);
      const tot = L.reduce((a, x) => a + x[1], 0); let r = Math.random() * tot; for (const [k, w] of L) { r -= w; if (r <= 0) { got[k] = (got[k] || 0) + 1; return k; } } return L[L.length - 1][0]; });
  }
  let PK = null, HT = 'fight';   // PK：正在开的那一包；HT：大厅现在在哪一页
  function openPack() { const s = st(); if (!s.packs) return; s.packs--; const L = rollPack().sort((a, b) => C(a).rar - C(b).rar); PK = { L: L.map(k => Object.assign({ k }, addCol(k))), op: L.map(() => 0) }; save3(); }

  /* ---------- 契斗大厅（横的，和对战一样一卷手卷） ---------- */
  function hall(tab) { VIEW = 'hall'; G = null; MODE = null; B = null; INFO = null; SEL = null; if (tab) HT = tab; open(); drawHall(); MUS = null; tune && tune(); }
  const HL = () => ({ LM: Math.max(64, Math.min(86, Math.round(STW * .095))), RM: Math.max(84, Math.min(110, Math.round(STW * .12))), TB: 4, noSeat: 1 });
  const cur = n => `<i class="hcur"><img src="${BOART.shell(18)}" alt="贝">${n}</i>`;
  function drawHall() {
    const s = st(); stage(); const sg = $q('.qds'); sg.classList.remove('qbat'); if (SPART.back && !sg.style.getPropertyValue('--back')) sg.style.setProperty('--back', `url(${SPART.back()})`); const L = HL(), PW = STW - L.LM - L.RM, PH = STH - 8;
    Object.entries({ '--HLM': L.LM, '--HRM': L.RM }).forEach(([k, v]) => sg.style.setProperty(k, v + 'px'));
    const nav = [['fight', '斗', '对战'], ['adv', '险', '冒险'], ['modes', '玩', '玩法'], ['col', '藏', '收藏'], ['pack', '包', '卡包']].map(([k, ch, n]) => `<button class="hnb${HT === k || (k === 'fight' && HT === 'net') ? ' on' : ''}" data-q="ht" data-k="${k}"><b>${ch}</b><small>${n}</small>${k === 'pack' && s.packs ? `<i class="hdot">${s.packs}</i>` : ''}${k === 'modes' && quests().some(q => !q.done) ? '<i class="hdot sm"></i>' : ''}</button>`).join('');
    viewBox(); const body = (PK ? packOpenHTML() : HT === 'net' ? hallNet() : HT === 'adv' ? hallAdv() : HT === 'modes' ? hallModes() : HT === 'col' ? hallCol() : HT === 'pack' ? hallPack() : hallFight()) + (GD ? guideHTML(GD, V.tall ? 120 : 72) : '');
    sg.innerHTML = `<div class="qmat"><img class="qmount" src="${BOART.mount(STW, STH, L)}" alt=""><img class="qscroll hs" src="${BOART.scroll(PW, PH, { y1: Math.round(PH * .2), y2: Math.round(PH * .56), mh: Math.round(PH * .2) }, 'spring')}" alt="" style="left:${L.LM}px;width:${PW}px"></div>
      <div class="hnav">${nav}<button class="hnb ex" data-q="exit"><b>返</b><small>换模式</small></button></div>
      <div class="hbody${PK ? ' hopen' : ''}"><div class="hxsc${V.tall ? ' T' : ' W'}${V.w < 600 ? ' N' : ''}" style="width:${V.w}px;height:${V.h}px;transform:scale(${V.k});left:${Math.round((V.bw - V.w * V.k) / 2)}px">${body}</div></div>
      <div class="hside"><div class="hlogo"><b>契斗</b><small>卡牌对战</small></div>
        <button class="hres" data-q="ht" data-k="pack"><img src="${BOART.shell(26)}" alt=""><b>${s.bei}</b><small>贝</small></button>
        <button class="hres" data-q="ht" data-k="col"><img src="${BOART.inkStick(26)}" alt=""><b>${s.mo}</b><small>墨</small></button>
        <button class="hres" data-q="ht" data-k="pack"><img src="${BOART.pack(20, 28)}" alt="" class="pk"><b>${s.packs}</b><small>卡包</small></button></div>
      <div class="qfx"></div>`;
    if (s.gift && !PK) { s.gift = 0; save3(); setTimeout(() => banner('送你五包', '契斗的卡从卡包里开；八个职业的入门牌组已经都给你了'), 300); }
  }
  // 大厅的画板：高固定（手机 380、iPad 700），宽按屏幕来，整块等比放大到中间那一格。每页都在这块板上排。
  let V = { w: 640, h: 380, tall: 0, k: 1 };
  function viewBox() { const L = HL(), bw = STW - L.LM - L.RM - 16, bh = STH - 20, tall = bh > 520 ? 1 : 0, h = tall ? 700 : 380, k = bh / h; V = { w: Math.floor(bw / k), h, tall, k, bw, bh }; return V; }
  const HB = () => ({ w: V.w, h: V.h });
  const ttl = (t, sub, right) => `<div class="hxt"><b>${t}</b>${sub ? `<small>${sub}</small>` : ''}${right ? `<span class="hxtr">${right}</span>` : ''}</div>`;
  // 对战：上面一排八个职业，下面左边大立像，右边主将技、觉醒、牌组和开打
  function hallFight() {
    const s = st(), ons = ON(); if (!ons.includes(s.cls)) s.cls = ons[0];
    const H = QD.HP[s.cls], d = curDeck(), td = s.day === S.day ? s.dw : 0, T = V.tall, gap = T ? 12 : 8;
    const tw = Math.floor(Math.min(T ? 100 : 46, (V.w - gap * 7) / 8)), th = Math.round(tw * 4 / 3), rowH = th + (T ? 26 : 16);
    const ph = V.h - rowH - (T ? 18 : 8), pw = Math.round(Math.min(ph * .75, V.w * (T ? .44 : V.w < 600 ? .28 : .34))), ph2 = Math.round(pw * 4 / 3);
    const cls = ons.map(k => `<button class="hxc${k === s.cls ? ' on' : ''}" data-q="cls" data-k="${k}" style="width:${tw}px"><img src="${HERO.card(QD.CLS[k].hero, tw, th)}" alt="" style="height:${th}px"><b>${QD.CLS[k].n}</b></button>`).join('');
    const tip = tipOf(s.cls, d), decks = deckList(s.cls).map(x => `<button class="hb${x.id === d.id ? ' on' : ''}" data-q="deck" data-k="${x.id}">${x.n}</button>`).join('') + `<button class="hb" data-q="build" data-k="${d.id === 'starter' ? '' : d.id}">${d.id === 'starter' ? '＋组牌' : '改这副'}</button>` + (tip ? '<button class="hb hbtip" data-q="dtip">打法</button>' : '');
    const aw = H.aw.map(u => `<div class="hxaw"><img src="${BOART.seal(u[0].slice(0, 2), 48, '#b3301f', -.06)}" alt=""><span><b>${u[0]}</b><small>${u[1]}</small></span></div>`).join('');
    return `<div class="hxf">
      <div class="hxcls" style="height:${rowH}px">${cls}</div>
      <div class="hxfb">
        <div class="hxp" style="width:${pw}px;height:${ph2}px"><img src="${HERO.card(QD.CLS[s.cls].hero, pw, ph2)}" alt=""><div class="hxpn"><b>${QD.CLS[s.cls].hn}</b><small>${QD.CLS[s.cls].n} · ${QD.CLS[s.cls].d || ''}</small></div><img class="hxps" src="${BOART.seal(QD.CLS[s.cls].n.slice(0, 2), 52, '#b3301f', .06)}" alt=""></div>
        <div class="hxr">
          <div class="hxcard hxinfo">
            <div class="hxpw"><img src="${BOART.seal(H.pw[0][0], 48, '#2a1f17', 0)}" alt=""><span><b>主将技「${H.pw[0]}」<i>${H.pw[1]} 符力</i></b><small>${H.pw[3]}</small></span></div>
            <div class="hxawt"><b>觉醒</b><small>第 6 回合起，二选一，一局一次</small></div><div class="hxaws">${aw}</div></div>
          <div class="hxcard hxgo">
            <div class="hxsel"><div class="hxrow"><span class="hl">牌组</span><div class="hxseg">${decks}</div></div>
              <div class="hxrow"><span class="hl">对手</span><div class="hxseg">${[[1, '新手'], [2, '熟手'], [3, '高手']].map(([v, n]) => `<button class="hb${(s.lv || 2) === v ? ' on' : ''}" data-q="lv" data-k="${v}">${n}</button>`).join('')}</div></div></div>
            <div class="hxbtn"><button class="hgo" data-q="spar"><b>对练</b><small>赢一局 ${cur(25)}${td < 3 ? ` · 今天头三胜 ${cur(50)}` : ''}</small></button>
              <button class="hgo hgf" data-q="netgo"><b>好友</b><small>和朋友对战</small></button>
              <button class="hgo red" data-q="ladder"><b>天梯</b><small>${rkName(rk().r)} ${rk().r ? '★'.repeat(rk().st) + '☆'.repeat(3 - rk().st) : ''}</small></button></div></div>
        </div></div></div>`;
  }
  // 冒险：十五章，每章一幅画（这一章的山水 + 首领），往右滑
  function hallAdv() {
    const s = st(), T = V.tall, ch = V.h - (T ? 50 : 34), cw = Math.round(ch * (T ? .44 : .5)), ah = Math.round(ch - (T ? 246 : 170));
    const L = QD.ADV.map((A, i) => { const ok = i <= s.adv, done = i < s.adv, b = QD.BOSS[A.boss], F = QD.FIELD[A.ci];
      return `<div class="hxa${ok ? '' : ' no'}${done ? ' done' : ''}" style="width:${cw}px;height:${ch}px"><div class="hxaa" style="height:${ah}px"><img src="${BOART.bossArt(A.boss, A.ci, cw - 2, ah)}" alt=""><img class="hxan" src="${BOART.seal(CH3[A.ci].n.length > 3 ? CH3[A.ci].n.slice(0, 4) : CH3[A.ci].n.slice(0, 2), T ? 54 : 42, done ? '#4a5a4a' : '#b3301f', -.06)}" alt="">${done ? `<img class="hxad" src="${BOART.seal('已过', T ? 50 : 38, '#2a5a4a', .1)}" alt="">` : ''}</div>
        <div class="hxat"><b>${CH3[A.ci].n}</b><small class="hxbn">${BK[A.boss].n} · ${b.hp} 血 · 主将技「${b.pw[0]}」</small><small class="hxfl"><i>地利</i>${F.n}</small><small class="hxfd">${F.d}</small><small class="hxrw">${done ? '再打不再给奖励' : `首通：卡包 ×1、${cur(advBei(i))}`}</small><button class="hb${ok ? ' red' : ''}" data-q="adv" data-i="${i}" ${ok ? '' : 'disabled'}>${ok ? (done ? '再打' : '挑战') : '未开'}</button></div></div>`; }).join('');
    return `<div class="hxv">${ttl('山海冒险', `${s.adv}/${QD.ADV.length} 章 · 往右滑看后面的章`)}<div class="hxas">${L}</div></div>`;
  }
  const advBei = i => 60 + i * 20;
  // 玩法：左边今日任务，右边四块（天梯、竞技、乱斗、残局），每块一幅画
  let MV = null, GD = null;
  // 牌组打法：入门牌组、照某副组的牌组都有；自己从头组的没有
  const NIDX = {}; const byName = n => { if (!Object.keys(NIDX).length) for (const k in QD.C) if (QD.C[k].collect !== false && !NIDX[QD.nameOf(k)]) NIDX[QD.nameOf(k)] = k; return NIDX[n]; };
  const tipOf = (cls, d) => { const T = QD.DECKTIP && QD.DECKTIP[cls]; if (!T || !d) return null; const n = d.id === 'starter' ? '入门' : d.tpl; return n && T[n] ? { cls, n, ...T[n] } : null; };
  // 打法说明里列出这副牌带的公共牌，一张一句为什么带
  function neuLine(g) { const D = g.n === '入门' ? QD.STARTER[g.cls] : ((QD.COMBO[g.cls] || []).find(x => x[0] === g.n) || [])[1]; if (!D) return '';
    const L = [...new Set(D.filter(k => QD.C[k].cls === 'n'))].sort((a, b) => QD.C[a].cost - QD.C[b].cost); if (!L.length) return '';
    return `<div class="hxgdu"><small>公共牌 ${D.filter(k => QD.C[k].cls === 'n').length} 张</small><div>${L.map(k => { const n = D.filter(x => x === k).length; return `<span><b>${QD.nameOf(k)}</b>${n > 1 ? '<i>×2</i>' : ''}<em>${(QD.NEUWHY || {})[k] || ''}</em></span>`; }).join('')}</div></div>`; }
  function guideHTML(g, cw) {
    const ks = g.k.map(byName).filter(Boolean);
    return `<div class="hxgd" data-q="gdx"><div class="hxgdc"><div class="hxgdh"><img src="${BOART.hero(QD.CLS[g.cls].hero, 56)}" alt=""><span><b>${QD.CLS[g.cls].n} · ${g.n === '入门' ? '入门牌组' : g.n}</b><em>${g.t}</em></span></div>
      <p class="hxgdd">${g.d}</p>${g.note ? `<p class="hxgdn">${g.note}</p>` : ''}<ol>${g.s.map(x => `<li>${x}</li>`).join('')}</ol>
      <div class="hxgdk"><small>关键牌</small><div>${ks.map(k => cardHTML(k, cw)).join('')}</div></div>${neuLine(g)}<small class="hxgdx">点任意处关掉</small></div></div>`;
  }
  function hallModes() {
    const s = st(); if (MV === 'puz') return hallPuz();
    const A = s.arena, b = QD.brawlToday(dayN()), solved = s.puz || {}, ns = QD.PUZ.filter((_, i) => solved[i]).length, bw = s.bday === S.day, T = V.tall;
    const bh = V.h - (T ? 50 : 34), qw = T ? 280 : 196, mw = Math.floor((V.w - qw - (T ? 28 : 18)) / 2), mh = Math.floor((bh - (T ? 14 : 8)) / 2), ih = Math.round(mh * (T ? .5 : .44));
    const pic = (k, w, h, o) => `<img class="hxmi" src="${SCN3.url(k, w, h, o || {})}" alt="" style="height:${h}px">`;
    const qs = quests().map(q => `<div class="hxq${q.done ? ' done' : ''}"><span>${qText(q)}</span><span class="hxqb"><i style="--p:${q.p / q.n * 100}%"></i><em>${q.done ? '✓' : q.p + '/' + q.n}</em></span></div>`).join('');
    const ar = !A ? [`三选一抓满 30 张，打到 7 胜或 3 负。进场 ${cur(150)}，每胜 ${cur(30)}，结束送卡包。`, '<button class="hb red" data-q="arena">进场</button>']
      : A.deck.length < 30 ? [`${A.cls ? QD.CLS[A.cls].n + ' · 已抓 ' + A.deck.length + '/30' : '还没挑职业'}`, '<button class="hb red" data-q="arena">接着抓牌</button>']
      : [`${QD.CLS[A.cls].n} · ${A.w} 胜 ${A.l} 负`, '<button class="hb" data-q="adeck">看牌组</button><button class="hb red" data-q="aplay">开打</button>'];
    const box = (k, o, t, sub, txt, btn) => `<div class="hxm" style="width:${mw}px;height:${mh}px">${pic(k, mw, ih, o)}<div class="hxmt"><div class="hxmh"><b>${t}${sub ? ` <small>${sub}</small>` : ''}</b><span class="hxmb">${btn}</span></div><p>${txt}</p></div></div>`;
    return `<div class="hxv">${ttl('玩法', '每天的任务，和四种打法')}<div class="hxmods" style="height:${bh}px">
      <div class="hxcard hxquest" style="width:${qw}px">${pic('bounty', qw, Math.round(bh * .36), { ks: ['jiuwei', 'bifang', 'kui'], done: quests().map(q => q.done ? 1 : 0) })}<div class="hxqt"><b>今日任务</b><small>每条 ${cur(60)}，做满自动给</small></div>${qs}</div>
      <div class="hxmg">${box('tower', { p: (10 - rk().r) / 10 }, '天梯', `${rkName(rk().r)} ${rk().r ? '★'.repeat(rk().st) + '☆'.repeat(3 - rk().st) : ''}`, `赢一局一颗星、${cur(30)}；三颗星满了再赢升一品，第一次到某一品送一包。`, '<button class="hb red" data-q="ladder">开打</button>')}
        ${box('arena', {}, '竞技', A ? '进行中' : '', ar[0], ar[1])}
        ${box('rogue', { n: 3 }, '乱斗', '今天：' + b.n, b.d + (bw ? '（今天的首胜领过了）' : ' 今天首胜送一包。'), '<button class="hb red" data-q="brawl">开打</button>')}
        ${box('duel', {}, '残局', `${ns}/${QD.PUZ.length}`, `摆好的一盘：这一回合要打死对面。第一次解出 ${cur(60)}。`, '<button class="hb red" data-q="mv" data-k="puz">挑一局</button>')}</div></div></div>`;
  }
  function hallPuz() {
    const s = st(), solved = s.puz || {}, T = V.tall, n = QD.PUZ.length, cols = T ? 3 : 3, rows = Math.ceil(n / cols), bh = V.h - (T ? 50 : 34), gw = T ? 12 : 8, cw = Math.floor((V.w - gw * (cols - 1)) / cols), chh = Math.floor((bh - gw * (rows - 1)) / rows), D = Math.min(chh - 12, T ? 120 : 64);
    const L = QD.PUZ.map((P, i) => `<button class="hxz${solved[i] ? ' ok' : ''}" data-q="puz" data-i="${i}" style="width:${cw}px;height:${chh}px"><img src="${BOART.hero(QD.CLS[P.cls].hero, D)}" alt="" style="width:${D}px;height:${D}px"><span><b>${P.n}</b><small>${QD.CLS[P.cls].n} 对 ${QD.CLS[P.foe].n} · 对面 ${P.hp[1]} 血</small><small class="tp">${P.tip}</small></span>${solved[i] ? `<img class="hxzs" src="${BOART.seal('解', T ? 44 : 32, '#2a5a4a', .08)}" alt="">` : ''}</button>`).join('');
    return `<div class="hxv">${ttl('残局', `${QD.PUZ.filter((_, i) => solved[i]).length}/${n} · 这一回合要把对面打死`, '<button class="hb" data-q="mv" data-k="">← 返回</button>')}<div class="hxzs0" style="height:${bh}px">${L}</div></div>`;
  }
  // 收藏：八个职业的像 + 公共；点一个看这一类的牌
  let COLC = null;
  function hallCol() {
    const s = st(), P = packPool(), tot = P.length, got = P.filter(c => have(c.k)).length, T = V.tall;
    if (COLC) return colView(COLC);
    const bh = V.h - (T ? 50 : 34), gw = T ? 14 : 8, meta = T ? 46 : 34, tw0 = Math.floor((V.w - gw * 4) / 5), th0 = Math.floor((bh - gw - meta * 2) / 2) - 4, tw = Math.min(tw0, Math.floor(th0 * .75)), th = Math.round(tw * 4 / 3);
    const tile = cl => { const L = P.filter(c => c.cls === cl), n = L.filter(c => have(c.k)).length, D = cl === 'n' ? [] : s.decks.filter(d => d.cls === cl);
      const img = cl === 'n' ? `<span class="hxcn" style="height:${th}px">${(() => { const pick = ['fenghuang', 'jiuwei', 'dijiang'].filter(k => QD.C[k]), F = (pick.length === 3 ? pick : L.slice(0, 3).map(c => c.k)), cw = Math.round(Math.min(tw * .78, th / 1.4 * .86)); return [[F[1], -14, -.17], [F[2], 14, .17], [F[0], 0, 0]].map(([k, r, dx]) => cardHTML(k, cw, { style: `;position:absolute;left:${Math.round((tw - cw) / 2 + dx * tw)}px;top:${Math.round((th - cw * 1.4) / 2 + (r ? th * .03 : 0))}px;transform:rotate(${r}deg)${r ? ';filter:brightness(.7)' : ''}` })).join(''); })()}</span>` : `<img src="${HERO.card(QD.CLS[cl].hero, tw, th)}" alt="" style="height:${th}px">`;
      return `<button class="hxt2" data-q="colc" data-k="${cl}" style="width:${tw}px">${img}<b>${cl === 'n' ? '公共' : QD.CLS[cl].n}${D.length ? `<i>${D.length} 副</i>` : ''}</b><span class="hxpg"><i style="--p:${n / L.length * 100}%"></i><em>${n}/${L.length}</em></span></button>`; };
    const all = ON().concat(['n']);
    return `<div class="hxv">${ttl('收藏', `${got}/${tot} 种 · 点一个职业看它的牌、组牌`, `墨 ${s.mo}`)}<div class="hxcols" style="height:${bh}px;--g:${gw}px"><div class="hxcr">${all.slice(0, 5).map(tile).join('')}</div><div class="hxcr">${all.slice(5).map(tile).join('')}</div></div></div>`;
  }
  function colView(cl) {
    const s = st(), L = packPool().filter(c => c.cls === cl).sort((a, b) => a.cost - b.cost || (a.k < b.k ? -1 : 1)), T = V.tall, per = T ? 6 : 5, gw = T ? 12 : 8, cw = Math.floor((V.w - 14 - gw * (per - 1)) / per), bh = V.h - (T ? 50 : 34);
    const D = cl === 'n' ? [] : s.decks.filter(d => d.cls === cl);
    const grid = L.map(c => { const n = have(c.k); return `<div class="hxcc${n ? '' : ' no'}" style="width:${cw}px">${cardHTML(c.k, cw)}<em>${n ? '×' + n : `合成 ${CRAFT[c.rar]} 墨`}</em></div>`; }).join('');
    const right = `<button class="hb" data-q="colc" data-k="">← 返回</button>${cl === 'n' ? '' : D.map(d => `<button class="hb" data-q="edeck" data-k="${d.id}">${d.n}</button>`).join('') + `<button class="hb red" data-q="newdeck" data-k="${cl}">＋组一副</button>`}`;
    return `<div class="hxv">${ttl(cl === 'n' ? '公共牌' : QD.CLS[cl].n + '的牌', `${L.filter(c => have(c.k)).length}/${L.length} · 灰着的还没有：开包，或者组牌时用墨合成`, right)}<div class="hxccs" style="height:${bh}px;--g:${gw}px">${grid}</div></div>`;
  }
  // 卡包：左边一个大包，右边说明和按钮
  function hallPack() {
    const s = st(), T = V.tall, bh = V.h - (T ? 50 : 34), ph = Math.round(bh * (T ? .8 : .9)), pw = Math.round(ph * .7);
    return `<div class="hxv">${ttl('卡包', `一包五张 · 现在有 ${s.packs} 包`)}<div class="hxpk" style="height:${bh}px">
      <div class="hxpi" style="width:${pw}px;height:${ph}px"><img src="${BOART.pack(pw, ph)}" alt="山海卡包">${s.packs ? `<i>×${s.packs}</i>` : ''}</div>
      <div class="hxcard hxpt"><b>山海卡包</b>
        <p>一包五张，至少一张稀有以上。</p>
        <div class="hxodds"><span style="--c:${RARC[0]}"><b>普通</b>72%</span><span style="--c:${RARC[1]}"><b>稀有</b>21%</span><span style="--c:${RARC[2]}"><b>史诗</b>5.5%</span><span style="--c:${RARC[3]}"><b>传说</b>1.5%</span></div>
        <p>有了的传说不会再开出来；三十包没出传说，下一包必出（还差 ${30 - (s.pity || 0)} 包）。</p>
        <div class="hxpb"><button class="hgo red" data-q="popen" ${s.packs ? '' : 'disabled'}><b>开一包</b><small>还有 ${s.packs} 包</small></button><button class="hgo" data-q="pbuy" data-n="1" ${s.bei >= PACK_PRICE ? '' : 'disabled'}><b>买一包</b><small>${cur(PACK_PRICE)}</small></button><button class="hgo" data-q="pbuy" data-n="5" ${s.bei >= PACK_PRICE * 5 ? '' : 'disabled'}><b>买五包</b><small>${cur(PACK_PRICE * 5)}</small></button></div>
        <div class="hxcode"><input id="qdcode" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="有兑换码填这里"><button class="hb" data-q="qcode">兑换</button></div>
        <small class="hxph">贝从哪来：对练、天梯、冒险首通、每日任务、竞技、残局。卡包还能从冒险首通、天梯升品、乱斗首胜、竞技里拿。</small></div></div></div>`;
  }
  // 开包：五张扣着，点一张翻一张（扣着的背面按品级发光）
  function packOpenHTML() {
    const T = V.tall, w = Math.floor(Math.min((V.w - 4 * (T ? 18 : 12)) / 5, (V.h - (T ? 140 : 90)) / 1.4, T ? 170 : 116)), all = PK.op.every(x => x);
    const cards = PK.L.map((c, i) => PK.op[i] ? `<div class="hpc op">${cardHTML(c.k, w)}${c.fresh ? '<i class="hnew">新</i>' : ''}<small style="color:${RARC[C(c.k).rar]}">${RARN[C(c.k).rar]}${c.melt ? `<i class="hmelt">化墨 +${c.melt}</i>` : ''}</small></div>`
      : `<button class="hpc bk r${C(c.k).rar}" data-q="pflip" data-i="${i}" style="width:${w}px;height:${Math.round(w * 1.4)}px"><i></i></button>`).join('');
    return `<div class="hpo hxpo" style="height:${V.h}px"><div class="hpr">${cards}</div><div class="hpb">${all ? `${st().packs ? '<button class="hgo red" data-q="popen"><b>再开一包</b></button>' : ''}<button class="hgo" data-q="pdone"><b>收好</b></button>` : '<button class="hgo" data-q="pall"><b>全部翻开</b></button>'}</div></div>`;
  }

  const dayN = () => { const d = S.day; return typeof d === 'number' ? d : String(d).split('').reduce((a, ch) => a * 31 + ch.charCodeAt(0) | 0, 7); };
  // 每日任务：每天三条，打完一局就记进度，做满自动给奖励
  const QTPL = [
    ['cls', k => `用${QD.CLS[k].n}赢一局`, 1], ['sp', () => '打出 8 张法术或伏', 8], ['mi', () => '让随从上场 12 次', 12], ['win', () => '赢 2 局', 2], ['tb', t => `让${t}族随从上场 6 次`, 6],
  ];
  function quests() {
    const s = st(); if (s.q && s.q.day === S.day) return s.q.list;
    const rnd = (() => { let x = (dayN() >>> 0) || 7; return () => (x = (x * 16807) % 2147483647) / 2147483647; })(), L = [], used = new Set();
    while (L.length < 3) { const i = Math.floor(rnd() * QTPL.length); if (used.has(i)) continue; used.add(i); const [t, , n] = QTPL[i]; const arg = t === 'cls' ? ON()[Math.floor(rnd() * ON().length)] : t === 'tb' ? ['羽', '毛', '鳞', '介', '倮'][Math.floor(rnd() * 5)] : null; L.push({ t, arg, n, p: 0, done: 0 }); }
    s.q = { day: S.day, list: L }; save3(); return L;
  }
  const qText = q => QTPL.find(x => x[0] === q.t)[1](q.arg);
  function questTick(win) {
    const L = quests(), T = G.P[0].tot || { sp: 0, mi: 0, tb: {} }, out = [];
    for (const q of L) { if (q.done) continue;
      q.p += q.t === 'cls' ? (win && G.P[0].cls === q.arg ? 1 : 0) : q.t === 'sp' ? T.sp : q.t === 'mi' ? T.mi : q.t === 'win' ? (win ? 1 : 0) : (T.tb[q.arg] || 0);
      if (q.p >= q.n) { q.p = q.n; q.done = 1; st().bei += 60; out.push(`任务「${qText(q)}」完成：贝 60`); } }
    return out.join('<br>');
  }
  const RKN = ['山海之主', '一品', '二品', '三品', '四品', '五品', '六品', '七品', '八品', '九品', '十品'];
  const rkName = r => RKN[r];
  const rk = () => { const s = st(); return s.rk || (s.rk = { r: 10, st: 0, best: 10 }); };
  /* ---------- 竞技：抓牌（横的） ---------- */
  function openArena() { VIEW = 'arena'; INFO = null; open(); drawArena(); }
  function drawArena() {
    const s = st(), A = s.arena; stage(); const sg = $q('.qds'); sg.classList.remove('qbat');
    const mat = SPART.mat(STW, STH, LAY, -2);
    let mid;
    if (!A.cls) { if (!A.copt) { const L = ON().slice(); A.copt = []; while (A.copt.length < 3) A.copt.push(L.splice(Math.floor(Math.random() * L.length), 1)[0]); save3(); }
      mid = `<b class="qat">挑一个职业</b><div class="qao">${A.copt.map(k => `<button class="qac" data-q="acls" data-k="${k}"><img src="${HERO.card(QD.CLS[k].hero, 150, 200)}" alt=""><b>${QD.CLS[k].n}</b><small>${QD.CLS[k].hn}</small><em>${QD.CLS[k].d}</em></button>`).join('')}</div>`; }
    else { if (!A.opts || !A.opts.length) { A.opts = QD.draftOpts(A.cls, A.deck, Math.random); save3(); }
      mid = `<b class="qat">第 ${A.deck.length + 1} 张：三选一 <small>点一张看说明，点下面的「要这张」</small></b><div class="qao">${A.opts.map(k => `<div class="qacw">${cardHTML(k, Math.round(Math.min(STH * .48, STH > 520 ? 215 : 132)), { tag: 'button', attrs: `data-q="ainfo" data-k="${k}"` })}<button class="btn red" data-q="apick" data-k="${k}">要这张</button></div>`).join('')}</div>`; }
    const cur = A.deck.slice().sort((a, b) => C(a).cost - C(b).cost), cnt = {}; cur.forEach(k => cnt[k] = (cnt[k] || 0) + 1);
    const list = [...new Set(cur)].map(k => `<div class="qli"><i>${C(k).cost}</i><span>${QD.nameOf(k)}</span>${cnt[k] > 1 ? `<em>×${cnt[k]}</em>` : ''}</div>`).join('');
    const curve = [0, 1, 2, 3, 4, 5, 6, 7].map(c => cur.filter(k => Math.min(7, C(k).cost) === c).length);
    const ik = INFO && INFO.k, itx = ik ? `<div class="qatx"><b>${QD.nameOf(ik)}</b><small>${QD.CLS[C(ik).cls].n} · ${QD.RAR[C(ik).rar]}${C(ik).tribe ? ' · ' + C(ik).tribe + '族' : ''}</small>${C(ik).txt || '没有别的本事。'}</div>` : `<div class="qatx dim">${A.cls ? QD.CLS[A.cls].n + '：' + QD.CLS[A.cls].d : '先挑职业。'}</div>`;
    sg.innerHTML = `<div class="qmat" style="background-image:url(${mat})"></div>
      <div class="qarena">${mid}${A.cls ? itx : ''}</div>
      <div class="qal"><button class="hb" data-q="aback">回去</button><div class="qcurve">${curve.map((n, c) => `<i style="height:${4 + n * 5}px"><b>${n || ''}</b><small>${c === 7 ? '7+' : c}</small></i>`).join('')}</div><div class="qlist">${list}</div></div>`;
  }

  /* ---------- 横屏舞台 ---------- */
  function stage() {
    const vw = innerWidth, vh = innerHeight; ROT = vh > vw; STW = ROT ? vh : vw; STH = ROT ? vw : vh;
    const el = $('#qd'), sg = el.querySelector('.qds');
    sg.style.width = STW + 'px'; sg.style.height = STH + 'px'; sg.style.transform = ROT ? `translate(${vw}px,0) rotate(90deg)` : 'none';
    // 一卷手卷：左右绫子裱边（左：认输、回合、战报；右：牌堆、符力、结束回合的印），中间一幅帛画是棋盘。
    // 主将（团扇）在画的上下边正中，两排随从隔着一条河，手牌从底下露半截。
    const W = STW, H = STH, TB = 4, LM = Math.max(40, Math.min(58, Math.round(W * .062))), RM = Math.max(74, Math.min(100, Math.round(W * .11)));
    const tall = H > 520, PW = W - LM - RM, PH = H - TB * 2, HD = tall ? Math.min(112, Math.round(H * .135)) : Math.max(50, Math.min(80, Math.round(H * .19))), HV = Math.round(H * (tall ? .17 : .15));
    const yE = TB + 2, yM = H - HV - HD - 2, yA = yE + HD + 4, yB = yM - 4;
    let mh = Math.floor((yB - yA - 12) / 2), mw = Math.round(mh * .77); const gap = Math.max(5, Math.round(mw * .13)), mwMax = Math.floor((PW - 16) / 7) - gap; if (mw > mwMax) { mw = mwMax; mh = Math.round(mw / .77); }
    const rv = Math.round(Math.min(22, Math.max(0, (yB - yA - 12) - 2 * mh) * .15)), cy = (yA + yB) / 2, y1 = Math.round(cy - 6 - rv - mh), y2 = Math.round(cy + 6 + rv), cx = Math.round(LM + PW / 2), hw = Math.round(HV * 1.42), PD = Math.round(HD * .56), E = Math.round(Math.min(RM * .8, H * .2));
    LAY = { W, H, TB, LM, RM, PW, PH, HD, HV, yE, yM, mw, mh, gap, y1, y2, cy, cx, hw, PD, E,
      // 旧名字（竞技页的底图还在用）
      SW: RM, BW: PW, LW: LM, RW: RM, y0: yE, yh: H - HV, yhm: yM, tw: mw, th: mh };
    Object.entries({ '--LM': LM, '--RM': RM, '--PW': PW, '--TB': TB, '--HD': HD, '--HV': HV, '--yE': yE, '--yM': yM, '--mw': mw, '--mh': mh, '--gap': gap, '--y1': y1, '--y2': y2, '--cx': cx, '--hw': hw, '--PD': PD, '--E': E, '--SW': RM, '--RW': RM, '--BW': PW, '--hwO': hw, '--H': H }).forEach(([k, v]) => sg.style.setProperty(k, v + 'px')); sg.classList.toggle('tall', H > 520);
  }
  // 元素中心在舞台里的坐标（转了 90 度也对）
  function at(el) { if (!el) return null; const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; return ROT ? { x: cy, y: innerWidth - cx } : { x: cx, y: cy }; }
  function open() { const el = $('#qd'); el.classList.add('on'); if (!el.querySelector('.qds')) el.innerHTML = '<div class="qds"></div>'; stage(); }
  function close() { G = null; MODE = null; B = null; RES = ''; hall(); }
  function exit() { if (NET) netLeave(); const el = $('#qd'); el.classList.remove('on'); el.innerHTML = ''; G = null; MODE = null; B = null; PK = null; VIEW = 'battle'; if (typeof showMode === 'function') showMode(); else render(); }

  /* ---------- 对战 ---------- */
  function start(mode) {
    const s = st(); MODE = mode; VIEW = 'battle'; const me = mode.cls, deck = mode.cards;
    let o;
    if (mode.kind === 'puzzle') return startPuzzle(mode);
    if (mode.kind === 'adv') { const A = QD.ADV[mode.ci]; o = { cls: [me, 'boss'], hero: [QD.CLS[me].hero, A.boss], decks: [deck, QD.bossDeck(mode.ci)], hp: [30, QD.BOSS[A.boss].hp], field: A.ci }; }
    else if (mode.kind === 'arena') { const L = ON(), op = L[Math.floor(Math.random() * L.length)]; mode.op = op; mode.opName = '竞技牌组'; o = { cls: [me, op], hero: [QD.CLS[me].hero, QD.CLS[op].hero], decks: [deck, QD.aiDraft(op, Math.random)] }; }
    else if (mode.kind === 'brawl') { const b = QD.brawlToday(dayN()), L = ON().filter(k => k !== me), op = b.mirror ? me : L[Math.floor(Math.random() * L.length)]; mode.op = op; mode.opName = b.n;
      let d0 = deck, d1 = QD.STARTER[op]; if (b.rnd) { d0 = QD.randomDeck(Math.random); d1 = QD.randomDeck(Math.random); } if (b.mirror) { const cb = QD.COMBO[me][Math.floor(Math.random() * QD.COMBO[me].length)]; d0 = d1 = cb[1]; mode.opName = b.n + ' · ' + cb[0]; }
      o = { cls: [me, op], hero: [QD.CLS[me].hero, QD.CLS[op].hero], decks: [d0, d1], mods: b.mods }; }
    else { const L = ON().filter(k => k !== me); const op = L[Math.floor(Math.random() * L.length)] || me; mode.op = op; const D = [['', QD.STARTER[op]]].concat(QD.COMBO[op] || []), pick = D[Math.floor(Math.random() * D.length)]; mode.opName = pick[0]; o = { cls: [me, op], hero: [QD.CLS[me].hero, QD.CLS[op].hero], decks: [deck, pick[1]] }; }
    G = QD.newGame(Object.assign(o, { seed: (Date.now() & 0xffffff) + 1, first: Math.random() < .5 ? 0 : 1, ai: [0, 1], mull: 1 })); MUL = new Set();
    G.aiLv = mode.kind === 'adv' ? (mode.ci < 3 ? 1 : mode.ci < 8 ? 2 : 3) : mode.kind === 'spar' ? (s.lv || 2) : mode.kind === 'ladder' ? (rk().r >= 8 ? 1 : rk().r >= 4 ? 2 : 3) : 2;
    G.ev = []; SEL = null; INFO = null; BUSY = false; ENDED = false; RES = ''; HIST = []; LOG = []; LASTH = ''; { const fx = document.querySelector('#qd .qfx'); if (fx) fx.innerHTML = ''; } UIDC = {}; KILL = {}; CZK = ''; CZC = null; CZP = null; CZPK = ''; ATK = null; closeSheet && closeSheet(); open();
    MUS = mode.kind === 'adv' ? 'boss' : 'battle'; tune && tune(); draw(); warm();
    s.cls = me; save3();
  }
  // 开局趁着换牌的空当，把两边牌组里每张牌的画先画好：打出去、召出来的时候就不用现画，不卡
  function warm() {
    const gen = G, ks = [...new Set(G.P[0].deck.concat(G.P[0].hand, G.P[1].deck, G.P[1].hand))], Q = [];
    for (const k of ks) { if (!C(k)) continue; Q.push(() => cardHTML(k, LAY.hw || 80)); if (C(k).kind === 'm') { Q.push(() => BOART.minion(k, 0)); Q.push(() => BOART.minion(k, 1)); } }
    for (const r of [-.12, -.04, .05, .13]) Q.push(() => BOART.seal('倒', 60, '#b3301f', r));
    const tick = () => { if (G !== gen || !Q.length) return; if (BUSY) return setTimeout(tick, 120); const t0 = performance.now(); while (Q.length && performance.now() - t0 < 8) { try { Q.shift()(); } catch (e) { } } setTimeout(tick, 30); };
    setTimeout(tick, 250);
  }
  function startPuzzle(mode) {
    const P = QD.PUZ[mode.i]; G = QD.setupPuzzle(P); G.aiLv = 0; MUL = null;
    G.ev = []; SEL = null; INFO = null; BUSY = false; ENDED = false; RES = ''; LASTH = ''; { const fx = document.querySelector('#qd .qfx'); if (fx) fx.innerHTML = ''; } closeSheet && closeSheet(); open(); MUS = 'battle'; tune && tune(); draw(); warm();
    banner('残局 · ' + P.n, '这一回合打死对面 · ' + P.tip);
  }
  // 换完牌才开打
  function go() {
    if (MODE.kind === 'net') { const N = NET; if (!N) return; N.mull[N.me] = [...MUL]; MUL = null; nsend({ t: 'mull', s: N.me, idx: N.mull[N.me] }); draw(); netBadge(); netMullDone(); return; }
    QD.mulligan(G, 0, [...MUL]); QD.begin(G); MUL = null; draw();
    const vs = MODE.kind === 'adv' ? '' : `对面：${QD.CLS[MODE.op].n}${MODE.opName ? ' · ' + MODE.opName : ''}`; if (G.cur === 1) { banner('对面先手', vs); aiTurn(); } else banner('你先手', vs);
  }
  function mullHTML() {
    const P = G.P[0], first = G.cur === 0, L = P.hand.map((k, i) => [k, i]).filter(([k]) => k !== 'qd_fu'), n = L.length, w = Math.round(Math.min(STH * .44, (STW - 120) / (n + .4), STH > 520 ? 215 : 150));
    const cards = L.map(([k, i], j) => { const off = j - (n - 1) / 2;
      return cardHTML(k, w, { tag: 'button', cls: ' qmc' + (MUL.has(i) ? ' out' : ''), attrs: `data-q="mul" data-i="${i}"`, style: `;transform:rotate(${off * 3}deg) translateY(${Math.abs(off) * 6}px)`, extra: MUL.has(i) ? `<span class="qx"><img src="${BOART.seal('换', 60, '#b3301f', -.12)}" alt="换"></span>` : '' }); }).join('');
    return `<div class="qmul"><div class="qmh"><i></i><b>起手</b><i></i></div>
      <small class="qms">${first ? '你先手' : '你后手 · 多摸一张，还有一张「一符」'}　·　对面：${G.P[1].cls === 'boss' ? heroName(1) : QD.CLS[G.P[1].cls].n + ' · ' + heroName(1)}${G.field != null ? `　·　地利：${QD.FIELD[G.field].n}` : ''}</small>
      <div class="qmr">${cards}</div>
      <small class="qms">不想要的点一下，盖上「换」；再点一下留下</small>
      <button class="qgo2" data-q="go">${MUL.size ? `换${cnum(MUL.size)}张 · 开打` : '开打'}</button></div>`;
  }
  const heroCls = s => G.P[s].cls;
  const heroImg = (s, sz) => { const P = G.P[s]; return P.cls === 'boss' ? bossImg(P.hero) : QDART.has(P.hero) ? QDART.url(P.hero, sz) : tokenURL3(P.hero, s); };
  const heroName = s => { const P = G.P[s]; return P.cls === 'boss' ? BK[P.hero].n : QD.CLS[P.cls].hn; };
  const heroTitle = s => { const P = G.P[s]; return P.cls === 'boss' ? '首领' : QD.CLS[P.cls].n; };
  const targetsNow = () => {
    if (!SEL || !G) return [];
    if (SEL.kind === 'atk') return SEL.u === 'hero' ? QD.attackTargets(G, 'hero') : QD.attackTargets(G, QD.byUid(G, SEL.u));
    if (SEL.kind === 'tg' || SEL.kind === 'placeTg') { const k = G.P[0].hand[SEL.i]; return k ? QD.targetsFor(G, 0, C(k).tgt) || [] : []; }
    if (SEL.kind === 'pw') return QD.targetsFor(G, 0, QD.powerOf(G.P[0])[2]) || [];
    return [];
  };
  const isTg = t => targetsNow().some(x => x.hero != null ? t.hero === x.hero : t.u === x.u);
  // 关键词小签：盾、护画在框上，别的写成一个字
  const KWN = [['ranged', '射'], ['rush', '袭'], ['charge', '疾'], ['wind', '风'], ['tough', '屈'], ['noCtl', '定'], ['thorn1', '刺']];
  const STN = { burn: ['灼', '#e0672c'], frz: ['冰', '#4b9fbd'], stun: ['晕', '#d8b23a'], psn: ['疫', '#7a9a3a'], brk: ['破', '#b08a4a'] };
  const CN = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
  const cnum = n => n <= 10 ? CN[n] : n < 20 ? '十' + CN[n - 10] : CN[Math.floor(n / 10)] + '十' + (n % 10 ? CN[n % 10] : '');
  const clsKey = c => QD.CLS[c.cls] && c.cls !== 'boss' ? c.cls : 'n';
  // 牌面说明：关键词加粗，开头的雅号（如「御凶。」）淡一点
  const KW1 = /(登场|回响|复生|斩获|受伤|每放一个法术|每回合结束|每回合开始|连|伏|吸血|毒)(?=：|（)/g, KW2 = /(^|。|，)(盾|护|袭|疾|射|风|不屈)(?=。|，|（|$)/g;
  function ruleHTML(c, sil) {
    if (sil) return '（被沉默了）'; let t = c.txt || '';
    let lead = ''; const m = c.kind === 'm' && t.match(/^([^。（]{1,6})。(?=.)/); if (m && !/(盾|护|袭|疾|射|风|登场|回响|复生|斩获|受伤|每回合|你的|对面|随从|主将)/.test(m[1])) { lead = `<em>${m[1]}。</em>`; t = t.slice(m[0].length); }
    return lead + t.replace(KW1, '<u>$1</u>').replace(KW2, '$1<u>$2</u>');
  }
  function artOf(k) { const c = C(k); if (c.kind === 'm' && typeof ART !== 'undefined' && ART[c.art]) return BOART.cardArt(k); return imgOf(k); }
  // 一张牌（手牌、起手、放大、组牌、竞技都用这个）：w 是宽，高 = 1.4w；牌面按 120 宽设计，--s 缩放
  function cardHTML(k, w, o = {}) {
    const c = C(k), kind = c.kind === 't' ? 's' : c.kind, tag = o.tag || 'div', cost = o.cost != null ? o.cost : c.cost, nm = QD.nameOf(k);
    const stats = c.kind === 'm' ? `<b class="a">${c.atk}</b><b class="h">${c.hp}</b>${c.tribe ? `<i class="tb">${c.tribe}族</i>` : ''}` : c.kind === 'w' ? `<b class="a">${c.atk}</b><b class="d">${c.dur}</b><i class="tb">兵刃</i>` : `<i class="tb">${c.kind === 't' ? '伏' : '法术'}</i>`;
    return `<${tag} class="qc k${kind}${clsKey(c) !== 'n' ? ' cl' : ' cn'}${c.rar === 3 ? ' leg' : ''}${o.cls || ''}" style="width:${w}px;height:${Math.round(w * 1.4)}px;--s:${(w / 120).toFixed(3)}${o.style || ''}" ${o.attrs || ''}><img class="qca${c.kind === 'm' ? '' : ' sp'}" src="${artOf(k)}" alt=""><img class="qcf" src="${BOART.frame(clsKey(c), kind, c.rar)}" alt=""><i class="cost${cost < c.cost ? ' dn' : cost > c.cost ? ' up' : ''}">${cost}</i><b class="qcn${nm.length > 4 ? ' l' : ''}">${nm}</b><p class="qct${(c.txt || '').length > 44 ? ' xs' : (c.txt || '').length > 32 ? ' sm' : ''}"><span>${ruleHTML(c)}</span></p>${stats}${o.extra || ''}</${tag}>`;
  }
  // 兼容旧的调用（show 之类）
  const cardFace = k => cardHTML(k, 120);
  function tokHTML(m) {
    const c = C(m.cid), a = QD.atkOf(G, m), can = m.side === 0 && canIn() && QD.canAttack(G, m), tg = SEL && isTg({ u: m.uid }), sel = SEL && SEL.kind === 'atk' && SEL.u === m.uid;
    const tags = KWN.filter(([k]) => m.kw[k]).map(([, t]) => t).join('') + (c.poison && !m.sil ? '毒' : '') + (c.lifesteal && !m.sil ? '吸' : '');
    const trig = m.sil ? '' : c.death ? '魂' : c.end || c.start ? '时' : c.aura || c.onSpell || c.onTrap || c.onThunder ? '环' : '';
    const zz = m.side === 0 && m.sick && !m.kw.charge && !m.kw.rush && G.cur === 0;
    const nw = !SEEN.has(m.uid) || (SEENT[m.uid] && performance.now() - SEENT[m.uid] < 380);
    const nwd = nw && SEENT[m.uid] ? ` style="animation-delay:-${Math.round(performance.now() - SEENT[m.uid])}ms"` : '';
    return `<button${nwd} class="qt${nw ? ' new' : ''}${m.kw.taunt ? ' tau' : ''}${can ? ' can' : ''}${tg ? ' tg' : ''}${sel ? ' sel' : ''}${m.st.frz || m.st.stun ? ' zz' : ''}${m.sil ? ' sil' : ''}" data-q="m" data-u="${m.uid}">${m.kw.taunt ? `<img class="qtau" src="${BOART.tauntRing()}" alt="">` : ''}<img class="qta" src="${BOART.minion(m.cid, m.side)}" alt="${QD.nameOf(m.cid)}">${c.rar === 3 ? `<img class="qlegc" src="${BOART.legCrest()}" alt="">` : ''}${m.kw.shield ? '<i class="qshd"></i>' : ''}${m.st.frz ? '<i class="qfrz"></i>' : ''}${m.st.stun ? '<i class="qstun">晕</i>' : ''}${tags ? `<i class="qtag">${tags}</i>` : ''}${m.st.burn || m.st.psn ? `<span class="qsts">${m.st.burn ? `<i class="qsx qsb">灼<b>${m.st.burn}</b></i>` : ''}${m.st.psn ? `<i class="qsx qsp">疫<b>${m.st.psn}</b></i>` : ''}</span>` : ''}${m.st.brk ? '<i class="qbk2">破</i>' : ''}${trig ? `<i class="qtr">${trig}</i>` : ''}${zz ? '<i class="qzz">z<small>z</small></i>' : ''}<b class="a${a > c.atk ? ' up' : a < c.atk ? ' dn' : ''}">${a}</b><b class="h${m.hp < m.maxhp ? ' hurt' : m.maxhp > c.hp ? ' up' : ''}">${m.hp}</b></button>`;
  }
  function rowHTML(s) {
    const B = G.P[s].board.filter(m => m.hp > 0);
    if (s === 0 && SEL && SEL.kind === 'place' && !SEL.drag) { const gap = p => `<button class="qgap" data-q="gap" data-p="${p}"></button>`; return gap(0) + B.map((m, i) => tokHTML(m) + gap(i + 1)).join(''); }
    if (s === 0 && SEL && SEL.kind === 'placeTg' && G.P[0].hand[SEL.i]) { const k = G.P[0].hand[SEL.i], gh = `<i class="qt qghost"><img class="qta" src="${BOART.minion(k, 0)}" alt=""></i>`, L = B.map(tokHTML); L.splice(Math.min(SEL.pos, L.length), 0, gh); return L.join(''); }
    return B.map(tokHTML).join('');
  }
  function handHTML() {
    const P = G.P[0], n = P.hand.length, cw = LAY.hw, span = Math.min(LAY.PW * .62, Math.max(cw, n * cw * .74)), step = n > 1 ? (span - cw) / (n - 1) : 0, x0 = LAY.cx - span / 2;
    return P.hand.map((k, i) => { const c = C(k), ok = canIn() && QD.canPlay(G, i), sel = SEL && SEL.i === i && !SEL.drag || INFO && INFO.hand === i && !canIn(), t = n > 1 ? i / (n - 1) - .5 : 0, rot = sel ? 0 : t * Math.min(16, 4 * n), dy = Math.round(t * t * 18 + (sel && !(SEL && /^(tg|placeTg)$/.test(SEL.kind)) ? -LAY.HV * .38 : 0));
      return cardHTML(k, cw, { tag: 'button', cls: `${ok ? ' ok' : ''}${sel ? ' sel' : ''}${SEL && SEL.drag && SEL.i === i ? ' gone' : ''}${c.lian && P.played > 0 && ok ? ' lian' : ''}`, attrs: `data-q="card" data-i="${i}"`, cost: QD.costOf(G, 0, k), style: `;left:${Math.round(x0 + i * step)}px;top:${LAY.H - LAY.HV + dy}px;transform:rotate(${rot.toFixed(1)}deg);z-index:${sel ? 30 : 10 + i}` }); }).join('');
  }
  const heroFan = s => { const P = G.P[s]; return BOART.hero(P.hero, LAY.HD, P.cls === 'boss'); };
  function heroZone(s) {
    const P = G.P[s], pw = QD.powerOf(P), my = s === 0 && canIn(), tg = SEL && isTg({ hero: s }), hatk = s === 0 && my && QD.canHeroAttack(G);
    const atk = QD.heroAtk(P), at = QD.awAt(G, s), left = at - (P.turns || 0), awOk = s === G.cur && QD.canUlt(G) && my, pct = P.aw ? 100 : Math.min(100, Math.round((P.turns || 0) / Math.max(1, at) * 100));
    const wp = P.weapon ? `<button class="qwp" data-q="hero" data-s="${s}"><img class="wpi ${wpnKind({ w: P.weapon.cid })}" src="${SPART.sprite(wpnKind({ w: P.weapon.cid }))}" alt=""><b class="a">${P.weapon.atk}</b><b class="d">${P.weapon.dur}</b></button>` : '';
    const por = `<button class="qhero${tg ? ' tg' : ''}${hatk ? ' can' : ''}${SEL && SEL.kind === 'atk' && SEL.u === 'hero' && s === 0 ? ' sel' : ''}" data-q="hero" data-s="${s}"><img src="${heroFan(s)}" alt="${heroName(s)}"><b class="hp${P.hp < P.maxhp ? ' hurt' : ''}">${P.hp}</b>${P.armor ? `<b class="ar">${P.armor}</b>` : ''}${atk > 0 && s === G.cur ? `<b class="at">${atk}</b>` : ''}${P.burn ? `<i class="qbn">${P.burn}</i>` : ''}${P.frz ? '<i class="qfrz"></i>' : ''}</button>`;
    const pcost = P.pwFree || G.mods && G.mods.pw0 ? 0 : pw[1];
    const pwb = `<button class="qpwb${s === 0 && my && QD.canPower(G) ? ' ok' : ''}${SEL && SEL.kind === 'pw' && s === 0 ? ' sel' : ''}${P.pw && P.pw >= (P.pwMax || 1) ? ' used' : ''}" data-q="pw" data-s="${s}"><b>${pw[0][0]}</b><i>${pcost}</i>${(P.pwMax || 1) > 1 ? `<small>${Math.max(0, P.pwMax - (P.pw || 0))}</small>` : ''}</button>`;
    const lab = P.aw ? `<b class="nm">${P.awn.slice(0, 2)}</b>` : at >= 50 ? '<b class="nm">不可</b>' : left <= 0 ? '<b class="nm">觉醒</b>' : left === 1 ? '<b class="cd">下</b><small>回合</small>' : `<b class="cd">${CN[Math.min(10, left)]}</b><small>回合后</small>`;
    const ub = `<button class="qult${awOk ? ' ok' : ''}${!P.aw && left <= 0 && !awOk ? ' rdy' : ''}${P.aw ? ' used' : ''}" data-q="ult" data-s="${s}">${lab}<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="18.2" pathLength="100" stroke-dasharray="${pct} 100"/></svg>${P.merit && !P.aw ? `<i class="qmer">功${P.merit}</i>` : ''}</button>`;
    let ex = '';
    if (P.cls === 'gu') ex += `<span class="qdrum">${[0, 1, 2].map(i => `<i class="${i < (P.drum || 0) ? 'on' : ''}"></i>`).join('')}</span>`;
    if (P.cls === 'ri' || P.sun) ex += `<button class="qsun" data-q="sun" data-s="${s}"><i></i><b>${P.sun || 0}</b></button>`;
    if ((P.traps || []).length) ex += `<span class="qtrap">${P.traps.map(k => s === 0 ? `<button data-q="trapi" data-k="${k}">${QD.nameOf(k).slice(0, 1)}</button>` : '<i>伏</i>').join('')}</span>`;
    return `<div class="qhz ${s ? 'foe' : 'me'}"><span class="qhl">${ub}${wp}</span>${por}<span class="qhr">${pwb}${ex}</span></div>`;
  }
  function manaHTML(s) {
    const P = G.P[s], D = Math.max(9, Math.round((LAY.RM - 16) / 5) - 2);
    return `<div class="qmn ${s ? 'foe' : 'me'}"><em>${P.mana}<small>/${P.max}</small></em><span>${Array.from({ length: 10 }, (_, i) => `<img src="${BOART.bi(D, i < P.mana)}" class="${i >= P.max ? 'no' : ''}" alt="">`).join('')}</span></div>`;
  }
  function leftHTML() {
    const r = Math.max(1, Math.ceil(G.t / 2)), nH = Math.max(0, Math.min(6, Math.floor((STH - 236) / 44)));
    const hs = HIST.slice(-nH).map((h, i, A) => { const j = HIST.length - A.length + i; return `<button class="qhi${h.s ? ' foe' : ''}" data-q="hist" data-i="${j}">${h.cid ? `<img src="${C(h.cid).kind === 'm' ? BOART.minion(h.cid, 0) : imgOf(h.cid)}" alt="">` : `<b>${(h.n || '').slice(0, 1)}</b>`}</button>`; }).join('');
    return `<div class="qleft"><button class="qquit" data-q="quit">认输</button><div class="qturn"><small>第</small><b>${cnum(r)}</b><small>回合</small></div><div class="qhist">${hs}<button class="qlogb${INFO && INFO.log ? ' on' : ''}" data-q="log"><b>报</b><small>战报</small></button></div></div>`;
  }
  const TIPS = { place: '点亮着的空当放下去，或者直接拖上去', tg: '拖到或点一个红圈的目标', placeTg: '从发光的那格拖到红圈的目标（点也行）', atk: '拖到或点一个红圈的去打', pw: '拖到或点一个红圈的目标', cast: '再点一下这张牌打出（或者拖到场上）' };
  // 左边放大：点了牌、随从、主将、地利、战报
  // 像炉石那样点开一张牌：大图 + 旁边把牌上的词一条条解释清楚 + 会召出来的那张小牌
  const GLOSS = [
    ['盾', (c, t, k) => k.taunt || /(^|[。，；）\s])盾[，。；（]/.test(t), '对面要先打掉有盾的随从，才能打别的随从或主将（被晕住的盾不算）。'],
    ['护', (c, t, k) => k.shield || /(^|[。，；）\s「])护(?!甲)[，。；（」]/.test(t) || /得护/.test(t), '挡掉下一次受到的伤害，挡完就没了。'],
    ['袭', (c, t, k) => k.rush || /袭/.test(t), '刚上场这回合就能去打随从（这回合还不能打主将）。'],
    ['疾', (c, t, k) => k.charge || /疾/.test(t), '刚上场这回合就能打，打主将也行。'],
    ['风', (c, t, k) => k.wind || /(^|[。，；）\s「得有])风[，。；（」]/.test(t), '一回合能打两次。'],
    ['射', (c, t, k) => k.ranged || /(得|有|「)射[，。；」（]/.test(t), '自己出手打别人时，不挨还手。'],
    ['定', (c, t, k) => k.noCtl || (c.aura && c.aura.noCtl), '不会被冻、晕、夺走。'],
    ['灼', (c, t) => /灼/.test(t), '有几层，它那边回合开始就掉几点血，然后少一层；最多 5 层。'],
    ['疫', (c, t) => /疫/.test(t), '有几层，它那边回合开始就掉几点血；不会自己消，最多 4 层。'],
    ['冻', (c, t) => /冻/.test(t), '下一次轮到它时动不了。'],
    ['晕', (c, t) => /晕/.test(t), '下一次轮到它时动不了；晕着的时候盾也不算。'],
    ['毒', (c, t) => c.poison || /毒/.test(t), '打伤哪只随从，哪只就直接死。'],
    ['吸血', (c, t) => c.lifesteal || /吸血/.test(t), '打出几点伤害，自己主将就回几点血。'],
    ['登场', (c, t) => /登场/.test(t), '从手里打出来的那一下发动。'],
    ['回响', (c, t) => c.death || /回响：/.test(t), '这只随从倒下（死）的时候发动。'],
    ['复生', (c, t) => /复生/.test(t), '第一次倒下以后，原地站起来一次（括号里写站起来时几血、加几攻）。'],
    ['斩获', (c, t) => /斩获/.test(t), '这只随从出手打倒一个随从、自己还活着，就发动。'],
    ['受伤', (c, t) => /受伤：/.test(t), '这只随从每挨一次伤害（没死）就发动一次。'],
    ['连', (c, t) => c.lian || /连[：（]/.test(t), '这回合已经出过别的牌，再出它才有这个效果。'],
    ['发现', (c, t) => /发现/.test(t), '从随机三张里挑一张，放进手里。'],
    ['伏', (c, t) => c.kind === 't' || /伏/.test(t), '扣在你这边，对面做了对应的事才翻开；最多扣三张，同一张只能扣一张。'],
    ['沉默', (c, t) => /沉默/.test(t), '去掉它身上所有的词条和状态，加过的攻也没了。'],
    ['护甲', (c, t) => /护甲/.test(t), '主将挨打先扣护甲，扣完再扣血。'],
    ['兵刃', (c, t) => /兵刃/.test(t), '主将拿在手里的兵器：主将能用它出手，打一次少一点耐久。'],
    ['鼓点', (c, t) => /鼓点/.test(t), '攒满三点就落一次雷。'],
    ['落雷', (c, t) => /落雷|鼓点/.test(t), '随机打一个敌方随从 3 点并晕住；对面没随从就打主将。'],
    ['日', (c, t) => c.cls === 'ri' && /日/.test(t.replace(/日官|十日|羲和/g, '')), '日官攒的「日」，最多 9 个；每 3 个，你的法术多打 1。'],
    ['战功', (c, t) => /战功/.test(t), '每攒两点，觉醒提前一回合（最早第 4 回合）。'],
    ['觉醒', (c, t) => /觉醒/.test(t), '主将的大招：到了回合数，二选一放一次。'],
  ];
  function kwTips(k, m) { const c = C(k); if (!c) return ''; const t = (c.txt || '') + (m ? (m.st.burn ? ' 灼' : '') + (m.st.psn ? ' 疫' : '') + (m.st.frz ? ' 冻' : '') + (m.st.stun ? ' 晕' : '') : ''), kw = Object.assign({}, c.kw || {}, m && !m.sil ? m.kw : {});
    const L = GLOSS.filter(([, f]) => { try { return f(c, t, kw); } catch (e) { return false; } }).slice(0, 6);
    const tk = Object.keys(QD.C).filter(x => x.startsWith('tk_') && t.includes(QD.nameOf(x)) && QD.nameOf(x).length > 1).slice(0, 1);
    const meta = [QD.CLS[c.cls] ? QD.CLS[c.cls].n : '', ['普通', '稀有', '史诗', '传说'][c.rar] || '', c.tribe ? c.tribe + '族' : '', c.kind === 'm' ? '随从' : c.kind === 't' ? '伏' : c.kind === 'w' ? '兵刃' : '法术'].filter(Boolean).join(' · ');
    if (!L.length && !tk.length) return `<div class="qkw"><small>${meta}</small></div>`;
    return `<div class="qkw"><small>${meta}</small>${L.map(([n, , d]) => `<p><b>${n}</b>${d}</p>`).join('')}${tk.map(x => `<div class="qkwt"><small>会召出来</small>${cardHTML(x, 74)}</div>`).join('')}</div>`; }
  function zoomHTML() {
    const zw = Math.round(Math.min(STH * .5, STH > 520 ? 250 : 150)); let side = !canIn() ? `right:${LAY.RM + 8}px` : `left:${LAY.LM + 8}px`, rev = !canIn();
    // 拿着箭头指目标的时候（放下战吼随从后、随从去打、主将技）：只在左下角放一个小条，不挡棋盘
    if (SEL && !SEL.drag && /^(placeTg|atk|pw)$/.test(SEL.kind)) { let n = '', t = '';
      if (SEL.i != null) { const k = G.P[0].hand[SEL.i]; if (!k) return ''; n = QD.nameOf(k); t = C(k).txt || ''; }
      else if (SEL.kind === 'pw') { const pw = QD.powerOf(G.P[0]); n = `主将技「${pw[0]}」`; t = pw[3]; }
      else if (SEL.kind === 'atk') { if (SEL.u === 'hero') n = '主将出手'; else { const m = QD.byUid(G, SEL.u); if (!m) return ''; n = QD.nameOf(m.cid) + ' 去打'; t = `${QD.atkOf(G, m)} 攻`; } }
      return `<div class="qzc"><b>${n}</b>${t ? `<span>${t}</span>` : ''}<em>${TIPS[SEL.kind] || ''}</em></div>`; }
    // 点了手里的牌：整张大图 + 词条解释；放在挡住目标少的那一边，点得穿
    if (SEL && SEL.i != null && !SEL.drag) { const k = G.P[0].hand[SEL.i]; if (!k) return '';
      if (SEL.kind === 'tg' || SEL.kind === 'place') { const xs = []; const rx0 = n => i => LAY.cx + (i - (n - 1) / 2) * (LAY.mw + LAY.gap);
        if (SEL.kind === 'place') { const n = G.P[0].board.length; for (let i = 0; i <= n; i++) xs.push(LAY.cx + (i - n / 2) * (LAY.mw + LAY.gap)); }
        else for (const t of targetsNow()) { if (t.hero != null) { xs.push(LAY.cx); continue; } const m = QD.byUid(G, t.u); if (!m) continue; const B = G.P[m.side].board.filter(x => x.hp > 0); xs.push(rx0(B.length)(B.indexOf(m))); }
        const wz = zw + 170, nl = xs.filter(x => x < LAY.LM + 8 + wz).length, nr = xs.filter(x => x > STW - LAY.RM - 8 - wz).length;
        if (nr < nl) { side = `right:${LAY.RM + 8}px`; rev = true; } }
      return `<div class="qzoom qzw${rev ? ' rev' : ''}" style="${side};pointer-events:none"><div class="qzl">${cardHTML(k, zw, { cost: QD.costOf(G, 0, k) })}<p class="qzs tip">${TIPS[SEL.kind] || ''}</p></div>${kwTips(k)}</div>`; }
    if (SEL && SEL.kind === 'pw' && !SEL.drag) { const pw = QD.powerOf(G.P[0]); return `<div class="qzoom" style="${side}"><div class="qhp"><b class="n">主将技「${pw[0]}」</b><p>${pw[3]}</p><p class="tip">${TIPS.pw}</p></div></div>`; }
    if (!INFO || SEL || G.mull) return '';
    if (INFO.field) { const F = QD.FIELD[G.field]; return `<div class="qzoom" data-q="zx" style="${side}"><div class="qhp"><b class="n">地利 · ${F.n}</b><p>${F.d}</p><small>这一章的规矩，两边都吃。</small></div></div>`; }
    if (INFO.log) { const L = LOG.slice(-60).map(x => x.s < 0 ? `<h6>${x.t}</h6>` : `<p class="${x.s ? 'foe' : 'me'}${x.k ? ' ' + x.k : ''}">${x.t}</p>`).join('');
      return `<div class="qlog" data-q="zx" style="${side};width:${Math.round(Math.min(330, STW * .42))}px"><div class="qlgh"><b>战报</b><small>点一下关掉 · 最新的在最下面</small></div><div class="qlgb">${L || '<p>还没有动静。</p>'}</div></div>`; }
    if (INFO.hist != null) { const h = HIST[INFO.hist]; if (!h) return ''; if (h.cid) return `<div class="qzoom qzw${rev ? ' rev' : ''}" data-q="zx" style="${side}"><div class="qzl">${cardHTML(h.cid, zw)}<p class="qzs">${h.t}</p></div>${kwTips(h.cid)}</div>`; return `<div class="qzoom" data-q="zx" style="${side}"><div class="qhp"><b class="n">${h.n || ''}</b><p>${h.t}</p>${h.d ? `<small>${h.d}</small>` : ''}</div></div>`; }
    if (INFO.hero != null) { const s = INFO.hero, P = G.P[s], pw = QD.powerOf(P), U = QD.ultOf(P), at = QD.awAt(G, s), left = at - (P.turns || 0);
      const aw = U.map(u => `<p class="${P.awn === u[0] ? 'on' : P.aw ? 'off' : ''}"><b>「${u[0]}」</b>${u[1]}</p>`).join('');
      return `<div class="qzoom" data-q="zx" style="${side}"><div class="qhp"><b class="n">${heroName(s)}</b><small>${heroTitle(s)} · ${P.hp} 血${P.armor ? ' · 护甲 ' + P.armor : ''} · 牌堆 ${P.deck.length} · 手牌 ${P.hand.length}</small>
        <p><b>主将技「${pw[0]}」</b><i class="c">${pw[1]} 符力</i>${pw[3]}</p>
        <h5>觉醒 <small>${P.aw ? '已放：' + P.awn : left <= 0 ? '现在就能放（一局一次，二选一）' : `第 ${at} 回合能放（还差 ${left} 回合）`}${!P.aw && P.merit ? ` · 战功 ${P.merit}/4` : ''}</small></h5>${aw}
        ${!P.aw ? '<small>战功：你的随从每打倒对面两只随从，觉醒提前一回合，最早第 4 回合。</small>' : ''}
        ${P.sun ? `<p><b>日 ${P.sun}/9</b>每三个日，法术多打 1。</p>` : ''}${(P.traps || []).length ? `<p><b>扣着 ${P.traps.length} 个伏</b>${s === 0 ? P.traps.map(QD.nameOf).join('、') : '对面做了某件事才会翻开。'}</p>` : ''}${P.weapon ? `<p><b>${QD.nameOf(P.weapon.cid)}</b>兵刃 ${P.weapon.atk} 攻，还能打 ${P.weapon.dur} 下。${C(P.weapon.cid).txt || ''}</p>` : ''}</div></div>`; }
    if (!INFO.k || !C(INFO.k)) return ''; const c = C(INFO.k), m = INFO.u && QD.byUid(G, INFO.u);
    const sts = m ? Object.keys(STN).filter(k => m.st[k]).map(k => STN[k][0] + (k === 'burn' || k === 'psn' ? ' ' + m.st[k] + ' 层' : '')).join('、') : '';
    return `<div class="qzoom qzw${rev ? ' rev' : ''}" data-q="zx" style="${side}"><div class="qzl">${cardHTML(INFO.k, zw)}${m ? `<p class="qzs">现在 ${QD.atkOf(G, m)} 攻 ${m.hp} 血${sts ? ' · ' + sts : ''}${m.sil ? ' · 被沉默' : ''}</p>` : ''}</div>${kwTips(INFO.k, m)}</div>`;
  }
  // 觉醒：二选一
  function discHTML() {
    const P = G && G.P[0]; if (!P || !P.disc || G.cur !== 0 || BUSY || G.over != null) return ''; const w = Math.round(Math.min(STH * .44, 160));
    return `<div class="qawp qdisc"><b class="qawt">发现 · 三选一<small>挑一张放进手里</small></b><div>${P.disc.map((k, i) => `<button class="qdso" data-q="disc" data-i="${i}">${cardHTML(k, w)}</button>`).join('')}</div></div>`;
  }
  function awPickHTML() {
    if (!SEL || SEL.kind !== 'aw') return ''; const P = G.P[0], U = QD.ultOf(P);
    return `<div class="qawp"><b class="qawt">觉醒 · 二选一<small>一局只有这一次</small></b><div>${U.map((u, i) => `<button class="qawo" data-q="awpick" data-i="${i}"><b>${u[0]}</b><p>${u[1]}</p></button>`).join('')}</div><button class="qawx" data-q="awno">先不放</button></div>`;
  }
  // 拖着的时候不整页重画，只把能打的目标圈出来
  function markTargets() { document.querySelectorAll('#qd .tg').forEach(x => x.classList.remove('tg')); for (const t of targetsNow()) { const el = t.hero != null ? elOfH(t.hero) : elOfU(t.u); if (el) el.classList.add('tg'); } }
  function draw(only) {
    if (!G || VIEW !== 'battle') return; stage();
    const my = canIn(), hasMove = my && QD.legal(G).length > 0;
    const th = MODE && MODE.kind === 'adv' ? BOART.themeOf(QD.ADV[MODE.ci].ci) : 'spring';
    const mk = [STW, STH, th].join(), sg = $q('.qds'); sg.classList.add('qbat');
    if (!sg.querySelector('.qdyn') || sg.dataset.mk !== mk) { sg.dataset.mk = mk;
      const L = LAY, sc = BOART.scroll(L.PW, L.PH, { y1: L.y1 - L.TB, y2: L.y2 - L.TB, mh: L.mh }, th);
      sg.innerHTML = `<div class="qmat"><img class="qmount" src="${BOART.mount(STW, STH, L)}" alt=""><img class="qscroll" src="${sc}" alt=""></div><div class="qdyn"></div><div class="qfx"></div><div class="qov"></div>`; LASTH = ''; }
    if (typeof SPART !== 'undefined' && SPART.back && !sg.style.getPropertyValue('--back')) sg.style.setProperty('--back', `url(${SPART.back()})`);
    const F = G.field != null ? QD.FIELD[G.field] : null, fh = G.P[1].hand.length;
    const sealSrc = BOART.seal('结束回合', LAY.E, '#b3301f', -.05);
    // 分块重画：哪块的字变了才换哪块，没变的不动（手机上省掉大量重排重绘）
    const PARTS = [`${leftHTML()}
      ${fh ? `<div class="qfh">${Array.from({ length: fh }, (_, i) => `<i style="left:${i * Math.min(12, 66 / fh)}px;transform:rotate(${((i - (fh - 1) / 2) * 5).toFixed(1)}deg)"></i>`).join('')}<b style="left:${(fh - 1) * Math.min(12, 66 / fh) + 28}px">${fh}</b></div>` : ''}
      ${F ? `<button class="qfld" data-q="field"><i>地利</i>${F.n}</button>` : ''}`,
      heroZone(1), `<div class="qrow foe">${rowHTML(1)}</div>`, `<div class="qrow me">${rowHTML(0)}</div>`, heroZone(0), `<div class="qhand">${handHTML()}</div>`,
      `<span class="qpile foe" title="对面牌堆"><i></i><i></i><b>${G.P[1].deck.length}</b></span>${manaHTML(1)}
      <button class="qend${my && !hasMove ? ' hot' : ''}${my ? '' : ' wait'}" data-q="end" ${my ? '' : 'disabled'}><img src="${sealSrc}" alt="结束回合"><small>${G.over != null ? '结束' : my ? '' : G.mull ? '换牌中' : '对面回合'}</small></button>
      ${manaHTML(0)}<span class="qpile me" title="你的牌堆"><i></i><i></i><b>${G.P[0].deck.length}</b></span>`,
      `${zoomHTML()}${awPickHTML()}${discHTML()}${G.mull && MUL ? mullHTML() : ''}`];
    { const dyn = sg.querySelector('.qdyn'); if (dyn.children.length !== PARTS.length || !LASTH) { dyn.innerHTML = PARTS.map(() => '<div class="qslot"></div>').join(''); SLOT = []; }
      PARTS.forEach((h, k) => { if (only && !only.includes(k)) return; if (SLOT[k] !== h) { dyn.children[k].innerHTML = h; SLOT[k] = h; } }); LASTH = 'x'; }
    const fresh = []; for (const P of G.P) for (const m of P.board) { if (!SEEN.has(m.uid)) { SEENT[m.uid] = performance.now(); fresh.push(m); } SEEN.add(m.uid); UIDC[m.uid] = { k: m.cid, s: m.side }; }
    if (fresh.length && fresh.length < 4) requestAnimationFrame(() => fresh.forEach(m => landFx(m)));
    mark(); if (MODE && MODE.kind === 'net') netBadge(NET && !!NET.peerId && Date.now() - NET.seen > 12000);
    if (G.over != null && RES) { const fx = sg.querySelector('.qfx'); if (fx && !fx.querySelector('.qres')) fx.insertAdjacentHTML('beforeend', RES); }   // 结算框被重画冲掉了就放回去
  }
  /* ---------- 动画 ---------- */
  const elOfU = u => u == null ? null : $q(`[data-u="${u}"]`);
  const elOfH = s => $q(`.qhero[data-s="${s}"]`);
  const elOf = e => e.hero != null && e.u == null ? elOfH(e.hero) : elOfU(e.u);
  // 数字：打掉的血（白字黑边）、回血（绿）、加成（金）、状态（一个毛笔字）
  function num(el, txt, kind = 'dmg', big) { const p = at(el), fx = $q('.qfx'); if (!p || !fx) return; const d = document.createElement('div'); d.className = 'qnum ' + kind + (big ? ' big' : ''); d.style.cssText = `left:${p.x}px;top:${p.y}px`; d.textContent = txt; fx.appendChild(d); setTimeout(() => d.remove(), 1400); }
  // 溅：打中是一团朱砂，法术是石青，倒下是墨
  function splat(el, col, sz = 1) { const p = at(el), fx = $q('.qfx'); if (!p || !fx) return; const d = document.createElement('img'); d.className = 'qspl'; d.src = BOART.splash(col, 60 + Math.floor(Math.random() * 6)); d.style.cssText = `left:${p.x}px;top:${p.y}px;--z:${sz}`; fx.appendChild(d); setTimeout(() => d.remove(), 650); }
  function smoke(el) { const p = at(el), fx = $q('.qfx'); if (!p || !fx) return; const d = document.createElement('div'); d.className = 'qsmk'; d.style.cssText = `left:${p.x}px;top:${p.y}px`; fx.appendChild(d); setTimeout(() => d.remove(), 900); }
  function banner(t, sub) { const fx = $q('.qfx'); if (!fx) return; const d = document.createElement('div'); d.className = 'qban'; d.innerHTML = `<img src="${BOART.swash(360, 70, 'rgba(20,14,10,.86)')}" alt=""><b>${t}</b>${sub ? `<small>${sub}</small>` : ''}`; fx.appendChild(d); setTimeout(() => d.remove(), 1150); }
  // 觉醒：整屏写两个大字，按一方主将的印
  function awFx(e) { const fx = $q('.qfx'); if (!fx) return; const d = document.createElement('div'); d.className = 'qawk' + (e.s ? ' foe' : ''); const n = e.n || '';
    d.innerHTML = `<i class="wash"></i><div><img class="sw" src="${BOART.swash(420, 120, 'rgba(176,40,22,.82)')}" alt=""><b class="n${n.length > 2 ? ' l' : ''}">${n}</b><img class="sl" src="${BOART.seal(heroName(e.s).slice(0, 2), 56, '#b3301f', .08)}" alt=""></div><small>${e.s ? '对面觉醒' : '觉醒'}${e.d ? ' · ' + e.d : ''}</small>`; fx.appendChild(d); setTimeout(() => d.remove(), 1500); }
  // 起因牌：左边立一张牌（或一方印），写清是谁、干了什么。这一串动静放完才收
  function show(k, txt) { czPanel({ t: 'show', k, s: 1, txt }); setTimeout(() => { if (CZPK === 'show|' + k) czOff(); }, 1400); }
  const nm = k => QD.nameOf(k), whoS = s => s === 0 ? '你' : '对面';
  const czKey = c => c ? [c.t, c.k || c.n || '', c.u == null ? '' : c.u, c.s].join('|') : '';
  function czTitle(c) {
    const w = whoS(c.s) + '的';
    switch (c.t) {
      case 'show': return c.txt || '';
      case 'play': return C(c.k).kind === 'm' ? `${whoS(c.s)}派出「${nm(c.k)}」` : `${whoS(c.s)}出了「${nm(c.k)}」`;
      case 'bc': return `${w}「${nm(c.k)}」登场`;
      case 'death': return `${w}「${nm(c.k)}」回响`;
      case 'start': return `${w}「${nm(c.k)}」· 回合开始`;
      case 'end': return `${w}「${nm(c.k)}」· 回合结束`;
      case 'trig': return `${w}「${nm(c.k)}」被引动`;
      case 'trap': return `${w}伏「${nm(c.k)}」翻开了`;
      case 'pw': return `${w}主将技「${c.n}」`;
      case 'aw': return `${w}觉醒「${c.n || ''}」`;
      case 'field': return `地利「${c.n}」`;
      case 'burn': return '灼烧发作';
      case 'psn': return '疫发作';
    }
    return '';
  }
  function czDesc(c) {
    if (c.t === 'burn') return '身上有灼的，回合开始烧掉血，每烧一次少一层。';
    if (c.t === 'psn') return '身上有疫的，回合开始掉血。';
    if (c.k) return '';
    return c.d || '';
  }
  const czSeal = c => c.t === 'pw' ? (c.n || '技').slice(0, 1) : c.t === 'aw' ? (c.n || '觉').slice(0, 2) : c.t === 'field' ? '地利' : c.t === 'burn' ? '灼' : c.t === 'psn' ? '疫' : '';
  // 短名：用在“被谁打倒”
  function czShort(c, e) {
    if (!c) return '';
    if (c.t === 'atk' && ATK) { const self = e && (e.u != null ? e.u === ATK.u : ATK.u == null && e.hero === ATK.hero); const k = self ? ATK.tc : ATK.ac; return k ? `「${nm(k)}」` : `${whoS(self ? 1 - ATK.s : ATK.s)}的主将`; }
    if (c.k) return `「${nm(c.k)}」`;
    if (c.t === 'pw') return `${whoS(c.s)}「${c.n}」`;
    if (c.t === 'aw') return `${whoS(c.s)}觉醒「${c.n || ''}」`;
    return { burn: '灼烧', psn: '疫', field: '地利' }[c.t] || '';
  }
  function czPanel(c) {
    const fx = $q('.qfx'); if (!fx || !G) return;
    const key = c.k ? 'k|' + c.k + '|' + c.s : czKey(c), title = czTitle(c), desc = czDesc(c);
    if (CZP && CZP.isConnected && CZP.dataset.k === key) { CZP.querySelector('.qczt b').textContent = title; CZP.classList.remove('out'); CZPK = c.t === 'show' ? 'show|' + c.k : czKey(c); return; }
    czOff(1);
    const d = document.createElement('div'); d.className = 'qcz' + (c.s ? ' foe' : ' me'); d.dataset.k = key; CZPK = c.t === 'show' ? 'show|' + c.k : czKey(c);
    const w = Math.round(Math.min(STH * .44, 150));
    d.style.left = (LAY.LM + 8) + 'px';
    d.innerHTML = c.k ? `${cardHTML(c.k, w)}<div class="qczt" style="width:${w + 20}px"><b>${title}</b></div>`
      : `<div class="qczt big" style="width:${w + 30}px"><img src="${BOART.seal(czSeal(c), 60, c.t === 'burn' ? '#c0501c' : c.t === 'psn' ? '#4a7a2a' : c.t === 'field' ? '#2a5a4a' : c.s ? '#b3301f' : '#1f5a4c', -.05)}" alt=""><b>${title}</b>${desc ? `<small>${desc}</small>` : ''}</div>`;
    fx.appendChild(d); CZP = d;
  }
  function czOff(now) { if (!CZP) return; const d = CZP; CZP = null; CZPK = ''; if (now) d.remove(); else { d.classList.add('out'); setTimeout(() => d.remove(), 320); } }
  // 起因的出处：随从、主将；没有就用左边那张牌
  function czSrc(c) { if (!c) return null; if (c.u != null && c.t !== 'atk') { const el = elOfU(c.u); if (el && !el.classList.contains('dying')) return el; } if (c.t === 'pw' || c.t === 'aw') return elOfH(c.s); return null; }
  function mark() { const lb = $q('.qlgb'); if (lb) lb.scrollTop = lb.scrollHeight; const fx = document.querySelectorAll('#qd .qsrc'); fx.forEach(x => x.classList.remove('qsrc')); const el = czSrc(CZC); if (el) el.classList.add('qsrc'); }
  function origin(c) { const el = czSrc(c); if (el) return at(el); if (CZP && CZP.isConnected) { const im = CZP.querySelector('.qc') || CZP.querySelector('img'); return at(im || CZP); } if (c && (c.t === 'play' || c.t === 'trap')) return at(elOfH(c.s)); return null; }
  const PANEL = { bc: 1, death: 1, start: 1, end: 1, trig: 1, trap: 1, field: 1, burn: 1, psn: 1, aw: 1 };
  const TRIG = { hit: 1, heal: 1, buff: 1, die: 1, st: 1, transform: 1, bounce: 1, summon: 1, charm: 1, sil: 1, shield: 1, armor: 1, sunhit: 1, thunder: 1, tick: 1, quake: 1, pw: 1, ult: 1, play: 1, trapOn: 1, weapon: 1, kw: 1, draw: 1, burnCard: 1 };
  async function czStart(c, e) {
    CZC = c; STK = new Set();
    if (c.t === 'atk') { czOff(); mark(); return; }
    const foe = c.s === 1;
    if (PANEL[c.t] || (c.t === 'pw' && foe) || (c.t === 'play' && foe)) { czPanel(c); mark(); await sleep(c.t === 'aw' ? 200 : foe || c.t === 'burn' || c.t === 'psn' || c.t === 'field' ? 650 : 380); }
    else { if (c.t !== 'play' || C(c.k).kind !== 'm') czOff(); mark(); }
  }
  // 一笔墨从起因画到挨打的
  async function hitLine(e, el, col) {
    const c = e.cz; if (!c || !el || c.t === 'atk' || c.t === 'burn' || c.t === 'psn' || c.t === 'field') return;
    const key = e.u != null ? 'u' + e.u : 'h' + e.hero; if (FXT === key) { FXT = ''; return; } if (STK && STK.has(key)) return;
    const o = origin(c), p = at(el); if (!o || !p || Math.hypot(p.x - o.x, p.y - o.y) < 24) return;
    STK && STK.add(key); const ck = !col && c.k && C(c.k) ? ELEM[C(c.k).cls] : null;
    if (ck) castFx(o, p, ck, c.s, el); else stroke(o, p, col || (c.s ? '#b8301c' : '#2f7e98')); await sleep(STK && STK.size > 1 ? 110 : 230);
  }
  /* ---------- 出手：蓄力 → 冲过去 → 打中（按族/兵器留痕，被打的一震一闪，重的震屏，顿一下）→ 回来；射的原地放箭 ---------- */
  const anim = (el, kf, d, ez) => new Promise(r => { if (!el || !el.animate) return r(); let done = false; const k = SPD * SLOW(), A = el.animate(kf, { duration: Math.max(1, d * k), easing: ez || 'ease', fill: 'forwards' }); const f = () => { if (!done) { done = true; r(A); } }; A.onfinish = f; setTimeout(f, d * k + 60); });
  const unanim = el => { if (el && el.getAnimations) el.getAnimations().forEach(x => x.cancel()); };
  const TRIBE_FX = { '毛': 'claw', '羽': 'peck', '鳞': 'bite', '介': 'bash', '倮': 'blade' };
  function wpnKind(e) { const w = e.w || ''; if (w) return /wuhao/.test(w) ? 'bow' : /yue/.test(w) ? 'yue' : /ganqi/.test(w) ? 'qi' : 'ge'; return e.cls === 'wu' ? 'spade' : e.cls === 'she' ? 'bow' : null; }
  function markFx(p, kind, deg, big, w0) { const fx = $q('.qfx'); if (!fx || !p) return; const S = Math.max(84, w0 * 1.7) * (big ? 1.2 : 1), h = S / 2, f = x => x.toFixed(1); let body = '';
    // 月牙：沿 x 轴从 -L 到 L，中间厚 T（往上鼓）
    const cres = (L, T, y = 0, cls = '') => `<path class="${cls}" d="M${f(-L)},${f(y)} Q0,${f(y - T * 2.1)} ${f(L)},${f(y)} Q0,${f(y - T * .55)} ${f(-L)},${f(y)}Z"/>`;
    if (kind === 'blade') body = `<g class="rv">${cres(h * 1.02, h * .2, h * .12, 'o')}${cres(h * .98, h * .13, h * .1, 'c')}${cres(h * .8, h * .05, h * .06, 'w')}</g>`;
    else if (kind === 'claw') { body = '<g class="rv">'; for (const y of [-.3, 0, .3]) body += cres(h * .78, h * .085, h * y + h * .1, 'o') + cres(h * .74, h * .04, h * y + h * .08, 'w'); body += '</g>'; }
    else if (kind === 'bite') { const jaw = (dir) => { let d = `M${f(-h * .78)},0 Q0,${f(-dir * h * 1.05)} ${f(h * .78)},0`; for (let k = 6; k >= 0; k--) { const x = -h * .78 + k * h * .26; d += ` L${f(x)},0` + (k ? ` L${f(x - h * .13)},${f(dir * h * .2)}` : ''); } return `<path class="c" d="${d}Z"/>`; }; body = `<g class="jt">${jaw(1)}</g><g class="jb">${jaw(-1)}</g>`; }
    else if (kind === 'peck' || kind === 'pierce') { const n = kind === 'peck' ? 9 : 7; body = '<g class="sp">'; for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2 + .2, r1 = h * (kind === 'peck' ? (k % 2 ? .62 : .95) : (k % 2 ? .45 : .7)), wd = h * .07, ca = Math.cos(a), sa = Math.sin(a);
      body += `<path class="c" d="M${f(ca * h * .12 - sa * wd)},${f(sa * h * .12 + ca * wd)} L${f(ca * r1)},${f(sa * r1)} L${f(ca * h * .12 + sa * wd)},${f(sa * h * .12 - ca * wd)}Z"/>`; } body += '</g>'; }
    else if (kind === 'bash') { body = `<circle r="${f(h * .55)}" class="rg"/><g class="ck">`; for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2 + .3, r = h * (k % 2 ? .62 : .85); body += `<path class="k" d="M0,0 L${f(Math.cos(a) * r * .45 + 4)},${f(Math.sin(a) * r * .45 - 3)} L${f(Math.cos(a + .18) * r * .75)},${f(Math.sin(a + .18) * r * .75)} L${f(Math.cos(a + .05) * r)},${f(Math.sin(a + .05) * r)}"/>`; } body += '</g>'; }
    const d = document.createElement('div'), sl = SLOW(); d.className = 'qmk ' + kind; d.style.cssText = `left:${p.x}px;top:${p.y}px;--sl:${sl};--S:${f(S)}px`;
    d.innerHTML = `<i class="bl"></i><svg width="${f(S)}" height="${f(S)}" viewBox="${f(-h)} ${f(-h)} ${f(S)} ${f(S)}"><g transform="rotate(${f(deg)})">${body}</g></svg>`; fx.appendChild(d); setTimeout(() => d.remove(), 620 * sl); }
  function shoot(from, to, kind) { const fx = $q('.qfx'); if (!fx || !from || !to) return Promise.resolve(); const deg = Math.atan2(to.y - from.y, to.x - from.x) * 180 / Math.PI, d = document.createElement('div');
    d.className = 'qshot ' + (kind || 'arrow'); d.style.cssText = `left:${from.x}px;top:${from.y}px`; d.innerHTML = '<svg width="54" height="12" viewBox="-44 -6 54 12"><path d="M-42,0 L4,0" stroke="#3a2412" stroke-width="2.4"/><path d="M-42,0 L-34,-5 M-42,0 L-34,5 M-38,0 L-30,-5 M-38,0 L-30,5" stroke="#b8301c" stroke-width="1.8"/><path d="M10,0 L0,-4.5 L2,0 L0,4.5 Z" fill="#d8c07a" stroke="#4a3010" stroke-width=".8"/></svg>';
    fx.appendChild(d); const A = d.animate([{ transform: `rotate(${deg}deg) translateX(0)` }, { transform: `rotate(${deg}deg) translateX(${Math.hypot(to.x - from.x, to.y - from.y) - 8}px)` }], { duration: 170 * SPD, easing: 'cubic-bezier(.3,.1,.7,1)', fill: 'forwards' });
    return new Promise(r => { A.onfinish = () => { setTimeout(() => d.remove(), 160); r(); }; setTimeout(r, 170 * SPD + 60); }); }
  function shake(n) { const sg = $q('.qds'); if (!sg || !sg.animate) return; const a = Math.min(7, 2 + n * .6), K = []; for (let k = 0; k < 6; k++) K.push({ translate: `${((k % 2) ? -1 : 1) * a * (1 - k / 6)}px ${((k % 3) - 1) * a * .6 * (1 - k / 6)}px` }); K.push({ translate: '0 0' }); sg.animate(K, { duration: 260, easing: 'linear' }); }
  function knock(t, ux, uy, big) { if (!t) return; const m = big ? 16 : 10; t.animate([{ transform: 'none', filter: 'none' }, { transform: `translate(${ux * m}px,${uy * m}px) rotate(${(ux >= 0 ? 1 : -1) * (big ? 6 : 3)}deg) scale(.96)`, filter: 'brightness(2.3) saturate(.4)', offset: .22 }, { transform: 'none', filter: 'none' }], { duration: 320, easing: 'ease-out' }); }
  // 撞上的那一下就把伤害数字打出来（后面那条 hit 事件不再重复出数字）
  function hitNow(x, el) { if (!x || !el || x._shown) return; x._shown = 1; if (x.v > 0 || x.kill) { num(el, x.kill && !x.v ? '灭' : '-' + x.v, 'dmg', x.v >= 5 || (x.kill && !x.v)); el.classList.add('kick'); setTimeout(() => el.classList.remove('kick'), 300); } else num(el, '挡', 'st'); }
  async function atkFx(e, a, t, dmgV, hv, rv) {
    if (!a || !t) { await sleep(120); return; } const pa = at(a), pt = at(t); if (!pa || !pt) return;
    const dx = pt.x - pa.x, dy = pt.y - pa.y, D = Math.hypot(dx, dy) || 1, ux = dx / D, uy = dy / D, deg = Math.atan2(uy, ux) * 180 / Math.PI;
    const isHA = e.u == null, c = isHA ? null : C(e.ac), wk = isHA ? wpnKind(e) : null, ranged = isHA ? wk === 'bow' : !!(c && c.kw && c.kw.ranged);
    const mark = ranged ? 'pierce' : isHA ? (wk ? (wk === 'spade' ? 'bash' : 'blade') : 'bash') : (TRIBE_FX[c && c.tribe] || 'blade'), big = dmgV >= 5, tw = t.getBoundingClientRect().width;
    a.style.zIndex = 30; let wp = null;
    if (isHA && wk) { const HD = LAY.HD, w = HD * (wk === 'bow' ? .85 : 1.05), h = w * 200 / 140; wp = document.createElement('img'); wp.className = 'qwpn'; wp.src = SPART.sprite(wk);
      const gx = wk === 'bow' ? .63 : wk === 'spade' ? .5 : .68, gy = wk === 'bow' ? .5 : .93; wp.style.cssText = `width:${w}px;height:${h}px;left:${HD / 2 - gx * w}px;top:${HD / 2 - gy * h}px;transform-origin:${gx * 100}% ${gy * 100}%`; a.appendChild(wp); }
    const base = wk === 'bow' ? deg + 180 : deg + 90, back = `translate(${-ux * 10}px,${-uy * 10}px) scale(1.12)`;
    if (wp) wp.animate([{ transform: `rotate(${base}deg) scale(.6)`, opacity: 0 }, { transform: `rotate(${base + (wk === 'bow' ? 0 : 58)}deg) scale(1)`, opacity: 1 }], { duration: 130 * SPD, easing: 'ease-out', fill: 'forwards' });
    await anim(a, [{ transform: 'none' }, { transform: back }], 130, 'cubic-bezier(.2,.8,.3,1)');
    if (ranged) {
      if (wp) wp.animate([{ transform: `rotate(${base}deg) scaleX(1)` }, { transform: `rotate(${base}deg) scaleX(.82)`, offset: .6 }, { transform: `rotate(${base}deg) scaleX(1)` }], { duration: 160 * SPD, fill: 'forwards' });
      await shoot({ x: pa.x + ux * 20, y: pa.y + uy * 20 }, pt); markFx(pt, 'pierce', deg, big, tw); knock(t, ux, uy, big); hitNow(hv, t); hitNow(rv, a); splat(t, 'rgba(176,40,22,.8)'); typeof SND !== 'undefined' && SND.play('hit'); if (big) shake(dmgV);
      await sleep(60); await anim(a, [{ transform: back }, { transform: 'none' }], 150);
    } else {
      const reach = Math.max(0, D - tw * .55), to = `translate(${ux * reach}px,${uy * reach}px) scale(1.1)`;
      await anim(a, [{ transform: back }, { transform: to }], isHA ? 150 : 130, 'cubic-bezier(.55,0,.85,.45)');
      if (wp) wp.animate([{ transform: `rotate(${base + 58}deg)` }, { transform: `rotate(${base - 78}deg)` }], { duration: 110 * SPD, easing: 'cubic-bezier(.25,0,.2,1)', fill: 'forwards' });
      markFx(pt, mark, mark === 'blade' || mark === 'claw' ? deg + 118 : deg + 90, big || isHA, tw); knock(t, ux, uy, big); hitNow(hv, t); hitNow(rv, a); splat(t, 'rgba(176,40,22,.85)'); typeof SND !== 'undefined' && SND.play('hit'); if (big || (isHA && dmgV >= 3)) shake(dmgV);
      await sleep(big ? 90 : 60);
      await anim(a, [{ transform: to }, { transform: 'none' }], 190, 'cubic-bezier(.3,.7,.4,1)');
    }
    if (wp) wp.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120 }).onfinish = () => wp.remove(); setTimeout(() => wp && wp.remove(), 260);
    unanim(a); a.style.zIndex = ''; }
  // 倒下：盖一个朱印“倒”，底下写被谁打倒，牌褪色散成墨
  function dieFx(e) { const el = elOfU(e.u), fx = $q('.qfx'); if (!el || !fx) return; const p = at(el), r = el.getBoundingClientRect(), w = Math.min(r.width, r.height) * .62;
    smoke(el); el.classList.add('dying');
    const d = document.createElement('div'); d.className = 'qdie'; d.style.cssText = `left:${p.x}px;top:${p.y}px`; const by = KILL[e.u];
    d.innerHTML = `<img src="${BOART.seal('倒', 60, '#b3301f', [-.12, -.04, .05, .13][e.u % 4])}" alt="" style="width:${Math.max(44, w)}px">${by ? `<small>${by}</small>` : ''}`;
    fx.appendChild(d); setTimeout(() => d.remove(), 1500); }
  function lg(s, t, k) { LOG.push({ s, t, k }); if (LOG.length > 120) LOG.shift(); }
  // 法术、主将技打出去：一笔墨痕从出手的一边画到目标
  function stroke(from, to, col, cb) { const fx = $q('.qfx'); if (!fx || !from || !to) { cb && cb(); return; } const mx = (from.x + to.x) / 2 + (to.y - from.y) * .18, my = (from.y + to.y) / 2 - Math.abs(to.x - from.x) * .12, len = Math.hypot(to.x - from.x, to.y - from.y) * 1.15 + 20, D = `M${from.x},${from.y} Q${mx},${my} ${to.x},${to.y}`;
    const d = document.createElement('div'); d.className = 'qstk'; d.innerHTML = `<svg width="${STW}" height="${STH}"><path class="g" d="${D}" stroke="${col}" stroke-width="16" style="--L:${len}"/><path d="${D}" stroke="rgba(28,20,14,.55)" stroke-width="8.5" style="--L:${len}"/><path d="${D}" stroke="${col}" stroke-width="4.5" style="--L:${len}"/><path d="${D}" stroke="rgba(255,248,224,.85)" stroke-width="1.5" style="--L:${len}"/></svg><i class="qbead" style="--c:${col}"></i>`; fx.appendChild(d);
    const P = d.querySelector('path'), b = d.querySelector('.qbead'); let L = 0; try { L = P.getTotalLength(); } catch (_) { }
    const t0 = performance.now(), T = 280, go = now => { const k = Math.min(1, (now - t0) / T), q = 1 - (1 - k) * (1 - k); if (L) { const pt = P.getPointAtLength(q * L); b.style.transform = `translate(${pt.x}px,${pt.y}px) scale(${1 + q * .3})`; } if (k < 1 && d.isConnected) requestAnimationFrame(go); else { b.remove(); ring(to, col); } };
    requestAnimationFrame(go); setTimeout(() => { d.classList.add('out'); cb && cb(); }, 320); setTimeout(() => d.remove(), 700); }
  function ring(p, col) { const fx = $q('.qfx'); if (!fx || !p) return; const d = document.createElement('i'); d.className = 'qring'; d.style.cssText = `left:${p.x}px;top:${p.y}px;--c:${col}`; fx.appendChild(d); setTimeout(() => d.remove(), 520); }
  function fx1(e) { if (e.kind === 'm') return; const t = e.tu != null ? elOfU(e.tu) : e.th != null ? elOfH(e.th) : null; if (!t) return; const from = e.s === 0 ? { x: LAY.cx, y: LAY.H - LAY.HV } : { x: LAY.cx, y: LAY.yE + LAY.HD / 2 };
    const c = C(e.cid), kind = ELEM[c && c.cls] || 'ink'; castFx(from, at(t), kind, e.s, t); if (STK) STK.add(e.tu != null ? 'u' + e.tu : 'h' + e.th); }
  // 各职业的法术长什么样：火正火球、雨师冰棱、鼓师落雷、武将刀气、日官日光、巫毒雾、射师箭、驭兽兽爪；公共的是一笔墨
  const ELEM = { huo: 'fire', yu: 'ice', gu: 'thunder', wu: 'blade', ri: 'sun', wux: 'poison', she: 'arrow', shou: 'claw' };
  const ELCOL = { fire: '#ff7a1c', ice: '#7cc8f0', thunder: '#c9a6ff', blade: '#f2c870', sun: '#ffcf5a', poison: '#7ac05a', arrow: '#d8c07a', claw: '#c8442a', ink: '#2f6e88' };
  function castFx(from, to, kind, s, tEl, cb) { const fx = $q('.qfx'); if (!fx || !from || !to) { cb && cb(); return; } const col = ELCOL[kind] || ELCOL.ink;
    if (kind === 'thunder') { bolt(tEl); burst(to, 'thunder'); tEl && knock(tEl, 0, 1, true); shake(3); cb && cb(); return; }
    if (kind === 'arrow') { shoot(from, to).then(() => { markFx(to, 'pierce', 0, 0, 60); tEl && knock(tEl, (to.x - from.x) / 300, (to.y - from.y) / 300); cb && cb(); }); return; }
    if (kind === 'sun') { const d = document.createElement('div'), dx = to.x - from.x, dy = to.y - from.y, L = Math.hypot(dx, dy); d.className = 'qbeam'; d.style.cssText = `left:${from.x}px;top:${from.y}px;width:${L}px;transform:rotate(${Math.atan2(dy, dx)}rad)`; fx.appendChild(d); setTimeout(() => d.remove(), 520);
      setTimeout(() => { burst(to, 'sun'); tEl && knock(tEl, dx / L, dy / L); cb && cb(); }, 140); return; }
    if (kind === 'claw') { setTimeout(() => { markFx(to, 'claw', -60, 1, 70); tEl && knock(tEl, 0, -1, true); cb && cb(); }, 60); return; }
    // 有弹道的：火球、冰棱、刀气、毒雾、墨
    const D = Math.hypot(to.x - from.x, to.y - from.y), mx = (from.x + to.x) / 2 + (to.y - from.y) * .15, my = (from.y + to.y) / 2 - Math.abs(to.x - from.x) * .1 - D * .08;
    const b = document.createElement('i'); b.className = 'qpj ' + kind; b.style.setProperty('--c', col); fx.appendChild(b);
    const T = (kind === 'blade' ? 190 : 260) * SPD * SLOW(), t0 = performance.now(); let lastT = 0;
    const go = now => { const k = Math.min(1, (now - t0) / T), q = kind === 'blade' ? k : 1 - (1 - k) * (1 - k), u = 1 - q, x = u * u * from.x + 2 * u * q * mx + q * q * to.x, y = u * u * from.y + 2 * u * q * my + q * q * to.y;
      const tx = 2 * u * (mx - from.x) + 2 * q * (to.x - mx), ty = 2 * u * (my - from.y) + 2 * q * (to.y - my); b.style.transform = `translate(${x}px,${y}px) rotate(${Math.atan2(ty, tx)}rad)`;
      if (now - lastT > 28 && kind !== 'blade') { lastT = now; const e = document.createElement('i'); e.className = 'qtr ' + kind; e.style.cssText = `left:${x + (Math.random() - .5) * 8}px;top:${y + (Math.random() - .5) * 8}px`; fx.appendChild(e); setTimeout(() => e.remove(), 420); }
      if (k < 1 && b.isConnected) requestAnimationFrame(go); else { b.remove(); burst(to, kind); if (kind === 'blade') markFx(to, 'blade', Math.atan2(ty, tx) * 180 / Math.PI + 118, 1, 70); tEl && knock(tEl, tx / (Math.hypot(tx, ty) || 1), ty / (Math.hypot(tx, ty) || 1)); cb && cb(); } };
    requestAnimationFrame(go); }
  // 落点：火炸开、冰碎、雷闪、日光一圈、毒烟一团、墨点
  function burst(p, kind) { const fx = $q('.qfx'); if (!fx || !p) return; const d = document.createElement('div'); d.className = 'qbst ' + kind; d.style.cssText = `left:${p.x}px;top:${p.y}px;--c:${ELCOL[kind] || ELCOL.ink}`;
    let h = '<i class="core"></i><i class="rg"></i>'; const n = kind === 'ice' ? 8 : kind === 'fire' ? 10 : kind === 'sun' ? 12 : kind === 'poison' ? 6 : 6;
    for (let k = 0; k < n; k++) { const a = k / n * 360 + Math.random() * 20, r = 26 + Math.random() * 22; h += `<b style="--a:${a.toFixed(0)}deg;--r:${r.toFixed(0)}px"></b>`; }
    d.innerHTML = h; fx.appendChild(d); setTimeout(() => d.remove(), 700); }
  function landFx(m) { const el = elOfU(m.uid), fx = $q('.qfx'); if (!el || !fx) return; const r = el.getBoundingClientRect(), p = at(el); const d = document.createElement('div'); d.className = 'qdust'; d.style.cssText = `left:${p.x}px;top:${p.y + (ROT ? r.width : r.height) * .42}px;width:${(ROT ? r.height : r.width) * 1.5}px`; fx.appendChild(d); setTimeout(() => d.remove(), 600);
    const c = C(m.cid); if (c && c.rar === 3) { const g = document.createElement('div'); g.className = 'qlegb'; g.style.cssText = `left:${p.x}px;top:${p.y}px;width:${(ROT ? r.height : r.width) * 2.2}px`; fx.appendChild(g); setTimeout(() => g.remove(), 900); }
    if (c && c.cost >= 6) setTimeout(() => shake(c.cost), 120); }
  // 落日、射箭、灼、疫、加成：小一点的闪
  function flash(el, kind) { const p = at(el), fx = $q('.qfx'); if (!p || !fx) return; const d = document.createElement('div'); d.className = 'qfl ' + kind; d.style.cssText = `left:${p.x}px;top:${p.y}px`; fx.appendChild(d); setTimeout(() => d.remove(), 520); }
  function bolt(el) { const p = at(el), fx = $q('.qfx'); if (!p || !fx) return; const d = document.createElement('div'); d.className = 'qbolt'; d.style.cssText = `left:${p.x}px;top:0;height:${p.y}px`; fx.appendChild(d); setTimeout(() => d.remove(), 480); }
  function quake() { const sg = $q('.qds'); if (!sg) return; sg.classList.add('quake'); setTimeout(() => sg.classList.remove('quake'), 500); }
  // 战报：左边一列小图（点了在左边放大）
  function hist(e) {
    const who = s => s === 0 ? '你' : '对面', tn = (cid, h) => cid ? QD.nameOf(cid) : h != null ? (h === 0 ? '你的主将' : '对面主将') : '';
    let t = '', it = null;
    if (e.e === 'play') { t = `${who(e.s)}出了「${QD.nameOf(e.cid)}」${e.tc || e.th != null ? ' → ' + tn(e.tc, e.th) : ''}`; it = { s: e.s, cid: e.cid, t }; }
    else if (e.e === 'pw') { t = `${who(e.s)}用了主将技「${e.n}」`; it = { s: e.s, n: e.n, t }; }
    else if (e.e === 'ult') { t = `${who(e.s)}放了觉醒「${e.n}」`; it = { s: e.s, n: e.n, t, d: e.d }; }
    else if (e.e === 'trapOn') { t = `${who(e.s)}的伏翻开：「${QD.nameOf(e.cid)}」`; it = { s: e.s, cid: e.cid, t }; }
    if (it) { HIST.push(it); if (HIST.length > 12) HIST.shift(); lg(e.s, e.e === 'ult' && e.d ? t + '：' + e.d : t, e.e === 'ult' ? 'aw' : ''); }
    if (e.e === 'turn') lg(-1, `第 ${Math.max(1, Math.ceil((e.t || 1) / 2))} 回合 · ${whoS(e.s)}`);
  }
  async function playEv(evs) {
    for (const e of evs) hist(e);
    const SF = { play: 'flip', die: 'die', heal: 'heal', ult: 'ult', pw: 'combo', thunder: 'crit', trapOn: 'combo', sunhit: 'hit', tick: 'burn' };
    for (let i = 0; i < evs.length; i++) {
      const e = evs[i]; if (!G) return;
      if (e.e === 'summon' && e.cid) UIDC[e.u] = { k: e.cid, s: e.s };
      if (e.cz && TRIG[e.e]) { const k = czKey(e.cz); if (k !== CZK) { CZK = k; await czStart(e.cz, e); if (!G) return; } }
      else if (!e.cz && (e.e === 'turn' || e.e === 'draw')) { if (CZK) { CZK = ''; CZC = null; czOff(); mark(); } }
      if (typeof SND !== 'undefined' && SF[e.e] && !(e.e === 'tick' && e.k === 'psn')) SND.play(SF[e.e]);
      if (e.e === 'play' && e.s === 1) { await sleep(C(e.cid).kind === 'm' ? 250 : 150); fx1(e); if (e.tu != null) STK && STK.add('u' + e.tu); if (e.th != null) STK && STK.add('h' + e.th); await sleep(C(e.cid).kind === 'm' ? 350 : 520); draw(); }
      else if (e.e === 'atk') { ATK = e; const a = e.u != null ? elOfU(e.u) : elOfH(e.hero), t = e.tu != null ? elOfU(e.tu) : elOfH(e.th);
        if (e.s === 1 && a && t) { const ov = $q('.qov'); if (ov) { const d = document.createElement('div'); d.className = 'qarw'; d.innerHTML = arrowSVG(at(a), at(t), 1); ov.appendChild(d); await sleep(300); d.remove(); } }
        const nx = evs.slice(i + 1, i + 10), hv = nx.find(x => x.e === 'hit' && (e.tu != null ? x.u === e.tu : x.hero === e.th)), rv = nx.find(x => x.e === 'hit' && x !== hv && (e.u != null ? x.u === e.u : x.hero === e.hero));
        await atkFx(e, a, t, hv ? hv.v || 0 : 0, hv, rv); }
      else if (e.e === 'hit') { const el = elOf(e);
        if ((e.v > 0 || e.kill) && e.cz) { const by = czShort(e.cz, e); if (e.u != null) KILL[e.u] = by ? '被' + by + (e.cz.t === 'burn' ? '烧死' : '打倒') : ''; else if (e.v > 0 && by) lg(e.cz.s === 0 && e.cz.t !== 'atk' ? 0 : 1, `${e.hero === 0 ? '你' : '对面'}的主将 -${e.v}　← ${by}`, 'hh'); }
        if (e._shown) { await sleep(40); continue; }
        if (el) { if (e.v > 0 || e.kill) { await hitLine(e, el); num(el, e.kill && !e.v ? '灭' : '-' + e.v, 'dmg', e.v >= 5 || (e.kill && !e.v)); if (e.sp || (e.cz && e.cz.t !== 'atk')) splat(el, e.cz && e.cz.s === 1 ? 'rgba(154,42,26,.7)' : 'rgba(47,110,136,.7)', .75); el.classList.add('kick'); setTimeout(() => el.classList.remove('kick'), 300); } else num(el, '挡', 'st'); } await sleep(e.v > 0 || e.kill ? 230 : 160); }
      else if (e.e === 'heal') { num(elOf(e), '+' + e.v, 'heal'); flash(elOf(e), 'up'); await sleep(110); }
      else if (e.e === 'shield') { num(elOfU(e.u), '护', 'st'); await sleep(110); }
      else if (e.e === 'die') { const grp = [e]; while (evs[i + 1] && evs[i + 1].e === 'die') grp.push(evs[++i]);
        for (const x of grp) { const u = UIDC[x.u]; if (u) lg(u.s, `${whoS(u.s)}的「${nm(u.k)}」倒下${KILL[x.u] ? '　← ' + KILL[x.u].replace(/^被|打倒$|烧死$/g, '') : ''}`, 'die'); dieFx(x); }
        typeof SND !== 'undefined' && grp.length > 1 && SND.play('die'); await sleep(720); }
      else if (e.e === 'buff' && (e.a > 0 || e.h > 0)) { if (e.cz && e.cz.t !== 'field') { const el0 = elOfU(e.u); if (el0 && czSrc(e.cz) !== el0) await hitLine(e, el0, '#c8962a'); } num(elOfU(e.u), e.h ? `+${e.a}/+${e.h}` : `+${e.a}`, 'buff'); const el = elOfU(e.u); if (el) flash(el, 'up'); await sleep(90); }
      else if (e.e === 'tick') { const el = elOfU(e.u); FXT = 'u' + e.u; if (el) { flash(el, e.k === 'psn' ? 'psn' : 'burn'); num(el, e.k === 'psn' ? '疫' : '灼', 'st ' + e.k); } await sleep(200); }
      else if (e.e === 'play' && e.s === 0 && e.kind !== 'm') { fx1(e); await sleep(420); }
      else if (e.e === 'sun') { if (e.v) num(elOfH(e.s), '日 ' + e.v, 'buff'); await sleep(70); if (G && (e.s === 0 || G.P[e.s].cls === 'ri' || G.P[e.s].sun)) draw(); }
      else if (e.e === 'sunhit') { FXT = e.u != null ? 'u' + e.u : 'h' + e.hero; flash(e.u != null ? elOfU(e.u) : elOfH(e.hero), G.P[e.s] && G.P[e.s].cls === 'she' ? 'arw' : 'sun'); await sleep(170); }
      else if (e.e === 'draw' && e.cz) { let n = 1; while (evs[i + 1] && evs[i + 1].e === 'draw' && evs[i + 1].s === e.s && evs[i + 1].cz && czKey(evs[i + 1].cz) === czKey(e.cz)) { n++; i++; }
        const h = elOfH(e.s); draw(); if (h) num(h, (e.gen ? '得 ' : '抽 ') + n + ' 张', 'buff'); const by = czShort(e.cz, e); lg(e.s, `${whoS(e.s)}${e.gen ? (e.cid && n === 1 ? `拿到「${nm(e.cid)}」` : `拿到 ${n} 张牌`) : `抽了 ${n} 张牌`}${by ? '　← ' + by : ''}`, 'dr'); await sleep(260); }
      else if (e.e === 'burnCard') { const h = elOfH(e.s); if (h) num(h, '手满，烧掉一张', 'st'); lg(e.s, `${whoS(e.s)}手牌满了，「${nm(e.cid)}」烧掉了`, 'die'); await sleep(300); }
      else if (e.e === 'disc') { draw(); }
      else if (e.e === 'trap') { draw(); await sleep(120); }
      else if (e.e === 'trapOn') { await sleep(500); draw(); }
      else if (e.e === 'transform') { const el0 = elOfU(e.u); if (el0) await hitLine(e, el0); draw(); num(elOfU(e.u), '变', 'st'); await sleep(320); }
      else if (e.e === 'bounce') { const el0 = elOfU(e.u); if (el0) { await hitLine(e, el0); num(el0, '回手', 'st'); await sleep(320); } draw(); await sleep(100); }
      else if (e.e === 'charm') { const el0 = elOfU(e.u); if (el0) { await hitLine(e, el0); num(el0, '被夺', 'st'); await sleep(360); } draw(); await sleep(100); }
      else if (e.e === 'sil') { const el0 = elOfU(e.u); if (el0) { await hitLine(e, el0); num(el0, '沉默', 'st'); } await sleep(260); }
      else if (e.e === 'st' && e.k === 'psn') { const el0 = elOf(e); if (el0) await hitLine(e, el0, '#5a8a2a'); num(el0, '上疫', 'st psn'); await sleep(120); }
      else if (e.e === 'thunder') { FXT = e.u != null ? 'u' + e.u : 'h' + e.hero; bolt(e.u != null ? elOfU(e.u) : elOfH(e.hero)); await sleep(220); }
      else if (e.e === 'brawl') { // 涿鹿：全场随从互相冲撞，留下的那只发金光
        banner('涿鹿', '全场混战，只留一只'); const els = [...document.querySelectorAll('#qd .qrow .qt')];
        els.forEach((x, j) => { x.style.setProperty('--bx', ((j % 2 ? -1 : 1) * (6 + (j * 7) % 9)) + 'px'); x.style.setProperty('--by', (((j * 5) % 7) - 3) + 'px'); x.classList.add('qbrawl'); });
        for (let k = 0; k < 3; k++) { shake(6); await sleep(170); } els.forEach(x => x.classList.remove('qbrawl'));
        const kp = elOfU(e.u); if (kp) { kp.classList.add('qkeep'); setTimeout(() => kp.classList.remove('qkeep'), 1400); } await sleep(160); }
      else if (e.e === 'quake') { quake(); banner('天倾', '不周之山：所有随从各打 1'); await sleep(500); }
      else if (e.e === 'pw') { const from = elOfH(e.s), t = e.tu != null ? elOfU(e.tu) : e.th != null ? elOfH(e.th) : null; if (t && from) { const P = G.P[e.s]; castFx(at(from), at(t), ELEM[P && P.cls] || 'ink', e.s, t); STK && STK.add(e.tu != null ? 'u' + e.tu : 'h' + e.th); await sleep(320); } else { const h = elOfH(e.s); if (h) burst(at(h), ELEM[G.P[e.s] && G.P[e.s].cls] || 'ink'); await sleep(e.s ? 300 : 200); } }
      else if (e.e === 'ult') { draw(); awFx(e); await sleep(1250); }
      else if (e.e === 'merit') { const h = elOfH(e.s); if (h) num(h, '战功', 'buff'); if (e.s === 0) draw(); await sleep(120); }
      else if (e.e === 'awDelay') { const h = elOfH(e.s); if (h) num(h, '觉醒推迟', 'st'); draw(); await sleep(200); }
      else if (e.e === 'armor') { num(elOfH(e.s), '甲 ' + e.v, 'buff'); await sleep(90); }
      else if (e.e === 'st' && e.k === 'burn') { const el0 = elOf(e); if (el0) await hitLine(e, el0, '#d0601c'); num(el0, '上灼', 'st burn'); await sleep(120); }
      else if (e.e === 'st' && (e.k === 'frz' || e.k === 'stun')) { const el0 = elOf(e); if (el0) await hitLine(e, el0, e.k === 'frz' ? '#4aa8d0' : '#c8a030'); num(el0, e.k === 'frz' ? '冻住' : '晕', 'st ' + e.k); await sleep(140); }
      else if (e.e === 'summon' || e.e === 'weapon' || e.e === 'reborn') { draw(); const el0 = elOfU(e.u); if (el0 && e.cz && e.cz.t !== 'play') flash(el0, 'up'); await sleep(e.cz && e.cz.t !== 'play' ? 260 : 140); }
      else if (e.e === 'turn' && e.s === 0) { draw(); banner('你的回合'); await sleep(360); }
    }
    if (CZK) { const k0 = CZK; setTimeout(() => { if (CZK === k0 && !BUSY) { CZK = ''; CZC = null; czOff(); mark(); } }, 900); }
  }
  // 出牌：局面马上算好，动画排进队里放；自己回合里动画还没放完也能接着拖下一张（不用干等）
  const EVQ = []; let ENDQ = false;
  const canIn = () => !!G && G.cur === 0 && G.over == null && !G.mull && !G.P[0].disc && !ENDQ && !(BUSY && G.P[0] && EVQ.length > 2);
  function step(a) {
    if (!G) return Promise.resolve(); if (BUSY && !(G.cur === 0 && canIn())) return Promise.resolve();
    const me = G.cur === 0; SEL = null; G.ev = []; QD.act(G, a); const evs = G.ev; G.ev = []; if (me && a.t === 'end') ENDQ = true;
    if (netOn()) { if (me && !a._net) netOut(a); for (const e of evs) if (e.e === 'draw' && e.s === 1) e.cid = null; }
    const pr = new Promise(r => EVQ.push([evs, r, me]));
    if (BUSY) { draw([4, 5, 6]); return pr; }
    runQ(); return pr;
  }
  async function runQ() {
    BUSY = true; const g0 = G;
    while (EVQ.length && G === g0) { const [evs, r, me] = EVQ.shift(); SPD = !me ? 1 : EVQ.length ? .45 : .8; try { await playEv(evs); } catch (err) { console.error('playEv', err && err.stack || err); } SPD = 1; r(); }
    EVQ.length = 0; BUSY = false; ENDQ = false; if (G) draw(); if (G && G.over != null) finish();
  }
  async function aiTurn() {
    await sleep(450); const g0 = G;
    for (let k = 0; k < 40 && G && G === g0 && G.cur === 1 && G.over == null; k++) { const a = QD.aiStep(G); await step(a); if (a.t === 'end') break; await sleep(420); }
    if (G && G.over != null) finish();
  }
  function finish() {
    if (ENDED || !G) return; ENDED = true; const s = st(), win = G.over === 0, cls = G.P[0].cls, L = []; typeof SND !== 'undefined' && SND.play(win ? 'win' : 'lose');
    const bei = n => { s.bei += n; L.push(`贝 +${n}`); }, pack = (n, why) => { s.packs += n; L.push(`${why}卡包 ×${n}`); };
    if (MODE.kind !== 'puzzle' && MODE.kind !== 'net') { s.xp[cls] = (s.xp[cls] || 0) + (win ? 3 : 1); if (win) s.win++; else s.lose++; }
    if (MODE.kind === 'puzzle') { s.puz = s.puz || {}; if (win && !s.puz[MODE.i]) { s.puz[MODE.i] = 1; L.push('第一次解出'); bei(60); } else if (!win) L.push('没打死。再想想：' + QD.PUZ[MODE.i].tip); }
    else if (MODE.kind === 'arena') { const A = s.arena; if (win) { A.w++; bei(30); } else A.l++;
      if (A.w >= 7 || A.l >= 3) { L.push(`竞技结束：${A.w} 胜 ${A.l} 负`); pack(A.w >= 7 ? 2 : 1, ''); s.arena = null; } else L.push(`竞技：${A.w} 胜 ${A.l} 负`); }
    else if (MODE.kind === 'ladder') { const R = rk(), r0 = R.r;
      if (win) { if (R.r === 0) R.st = 0; else if (R.st < 3) R.st++; else { R.r--; R.st = 1; } bei(30); }
      else if (R.r > 0) { if (R.st > 0) R.st--; else if (![10, 7, 4].includes(R.r)) { R.r++; R.st = 2; } }
      if (R.r < r0) { L.push(`升到${rkName(R.r)}！`); if (R.r < R.best) { R.best = R.r; pack(1, '头一回到这一品：'); } } else L.push(`天梯：${rkName(R.r)} ${R.r ? '★'.repeat(R.st) + '☆'.repeat(3 - R.st) : ''}${R.r > r0 ? '（掉了一品）' : ''}`); }
    else if (MODE.kind === 'brawl') { if (win && s.bday !== S.day) { s.bday = S.day; pack(1, '乱斗今天首胜：'); } }
    else if (MODE.kind === 'adv') { const i = MODE.ci;
      if (win) { const k = QD.ADV[i].boss; s.boss[k] = 1; if (i === s.adv) { s.adv++; pack(1, '首通：'); bei(advBei(i)); } } }
    else if (MODE.kind === 'net') { s.net = s.net || { w: 0, l: 0 }; if (win) s.net.w++; else s.net.l++; const N = NET; if (N) { N.ph = 'over'; N.wins[win ? 0 : 1]++; if (N.note) L.push(N.note); L.push(`和朋友这几局：你 ${N.wins[0]} 胜 ${N.wins[1]} 负`); } netSave(1); }
    else if (win && MODE.kind === 'spar') { if (s.day !== S.day) { s.day = S.day; s.dw = 0; } if (s.dw < 3) { s.dw++; L.push(`今天第 ${s.dw} 胜`); bei(50); } else bei(25); }
    if (MODE.kind !== 'puzzle' && MODE.kind !== 'net') { const qr = questTick(win); if (qr) L.push(qr); }
    save3();
    const fx = $q('.qfx'); if (!fx) return;
    fx.innerHTML = RES = `<div class="qres"><img class="big" src="${BOART.seal(win ? '胜' : '负', 96, win ? '#b3301f' : '#3a3632', -.08)}" alt="${win ? '胜' : '负'}"><h4>${win ? '赢了' : '输给了'}${MODE.kind === 'net' ? '朋友' : heroName(1)}</h4><p>${L.join('<br>') || (win ? '' : '下回再来')}</p><div class="btns">${MODE.kind === 'net' ? '<button class="btn" data-q="nback">离开房间</button><button class="btn red" data-q="nagain">再来一局</button>' : '<button class="btn" data-q="back">回大厅</button><button class="btn red" data-q="again">再来一局</button>'}</div></div>`;
  }

  /* ---------- 好友对战 ----------
     房主开房间（6 位数），朋友在自己手机上输房间号进来；两边选牌组、点准备，房主发开局（种子、先后手、两副牌）。
     两台手机都把自己放在 0 号位：房主用原局面，朋友用镜像局面（QD.mirror）。之后只传操作（按原局面的坐标，房主是 0 号），
     两边各自算。每步带局面指纹，对不上就由房主把整局操作发过来重放。换牌两边都到齐了才按 0 号、1 号的顺序一起换。 */
  const NV = (() => { const h = JSON.stringify(Object.values(QD.C).map(c => [c.k, c.cost, c.atk, c.hp, c.txt])); let x = 2166136261; for (let i = 0; i < h.length; i++) { x ^= h.charCodeAt(i); x = Math.imul(x, 16777619); } return (x >>> 0).toString(36); })();
  const NID = (() => { try { let x = localStorage.getItem('qdnid'); if (!x) { x = Math.random().toString(36).slice(2, 10); localStorage.setItem('qdnid', x); } return x; } catch (e) { return Math.random().toString(36).slice(2, 10); } })(), LOST_S = 90;   // NID：这台手机的记号，刷新了还是同一个人，房间认得
  let TURN_S = 75;   // 每回合秒数（测试时可用 window.QDTURN 改）
  let NET = null, NET_T = null, KP = '';
  const netOn = () => !!(MODE && MODE.kind === 'net' && NET);
  const nsend = m => QDNET.send(Object.assign({ id: NID, gid: NET ? NET.gid : 0 }, m));
  function netNew(role, code) { return { role, code, me: role === 'host' ? 0 : 1, peer: null, peerId: null, ready: 0, ph: 'conn', gid: 0, start: null, mull: [null, null], log: [], hs: [], inq: {}, seen: Date.now(), turnAt: 0, err: '', note: '', pump: 0, wins: [0, 0], did: NETD }; }
  // 好友对战能选的牌组：自己的（入门 + 组好的）+ 这个职业的推荐牌组（全卡，不用有这些牌）
  const netDecks = cls => deckList(cls).concat((QD.COMBO[cls] || []).map(([n, cards]) => ({ id: 'rc:' + n, n: n + '·全卡', cards })));
  const netDeck = () => { const s = st(), L = netDecks(s.cls), id = (NET && NET.did) || NETD; return L.find(d => d.id === id) || L.find(d => d.id === s.deck) || L[0]; };
  function netInfoMsg() { const d = netDeck(); return { cls: st().cls, dn: d.id === 'starter' ? '入门牌组' : d.n, cards: d.cards, ready: NET.ready }; }
  function netHello() { const N = NET; nsend(Object.assign({ t: 'hello', role: N.role, v: NV, rejoin: N.ph === 'play' ? 1 : 0, n: N.log.length, k: N.peerId ? 1 : 0 }, netInfoMsg())); }
  const hallRedraw = () => { if (VIEW === 'hall' && HT === 'net') drawHall(); };
  function netErr(t) { if (NET) NET.err = t; else toast(t); hallRedraw(); }
  async function netJoin() {
    const N = NET; N.ph = N.start ? 'play' : 'conn'; hallRedraw();
    const ok = await QDNET.join(N.code, netMsg, s => { if (NET === N) { N.link = s; } });
    if (NET !== N) return;
    if (!ok) { NET = null; KP = ''; toast('连不上联网服务：检查一下网络，再试一次'); hallRedraw(); return; }
    if (N.ph === 'conn') N.ph = 'lobby'; N.seen = Date.now(); netHello(); netTick(); hallRedraw();
  }
  function netLeave(quiet) { if (NET) { if (!quiet) nsend({ t: 'bye' }); QDNET.leave(); } NET = null; KP = ''; clearInterval(NET_T); netSave(1); }
  function netMsg(m) {
    const N = NET; if (!N || !m || m.id === NID) return;
    if (window.QDDROP && (m.t === 'act' || m.t === 'hb') && Math.random() < window.QDDROP) return;   // 测试：故意丢一些消息
    if (m.t === 'full') { if (m.to === NID && !N.peerId) { netLeave(1); toast('这个房间已经有两个人了'); hallRedraw(); } return; }
    if (N.peerId && m.id !== N.peerId) { if (m.t === 'hello' && N.role === 'host') nsend({ t: 'full', to: m.id }); return; }
    if (m.t === 'hello' && m.role === N.role) { if (N.role === 'host') nsend({ t: 'full', to: m.id }); return; }
    N.seen = Date.now();
    if (m.t === 'hello') {
      if (m.v !== NV) { N.err = '两边的版本不一样：两个人都刷新一下页面，再进房间'; hallRedraw(); return; }
      const first = !N.peerId; N.peerId = m.id; N.peer = { cls: m.cls, dn: m.dn, cards: m.cards, ready: m.ready }; N.err = '';
      if (first || !m.k) netHello();   // 对面还不认识我（刚进来、刷新回来）就回一声
      if (N.ph === 'play' && N.start && m.rejoin && m.n < N.log.length) netResend(m.n);
      if (N.ph === 'lobby' && N.role === 'host' && N.ready && N.peer.ready) netStart();
      return hallRedraw();
    }
    if (m.t === 'info') { N.peer = { cls: m.cls, dn: m.dn, cards: m.cards, ready: m.ready }; if (N.role === 'host' && N.ph === 'lobby' && N.ready && m.ready) netStart(); return hallRedraw(); }
    if (m.t === 'bye') { const playing = N.ph === 'play' && G && MODE && MODE.kind === 'net' && G.over == null; N.peer = null; N.peerId = null; N.ready = 0; if (playing) { G.over = 0; N.note = '朋友离开了房间'; draw(); finish(); } else { N.err = '朋友离开了房间'; hallRedraw(); } return; }
    if (m.t === 'start') { if (N.role === 'guest' && m.gid > N.gid) netBegin(m); return; }
    if (m.t === 'needstart') { if (N.role === 'host' && N.start && N.ph !== 'lobby') nsend(N.start); return; }
    if (m.t === 'again') { if (N.peer) N.peer.ready = 0; return hallRedraw(); }
    if (m.gid !== N.gid) { if (m.t === 'hb' && N.role === 'guest' && m.gid > N.gid && m.ph === 'play') nsend({ t: 'needstart' }); return; }
    if (m.t === 'mull') { if (!N.mull[m.s]) { N.mull[m.s] = m.idx; netMullDone(); } return; }
    if (m.t === 'act') { if (m.n >= N.log.length) N.inq[m.n] = m; return netPump(); }
    if (m.t === 'need') return netResend(m.from);
    if (m.t === 'syncreq') { if (N.role === 'host' && N.start && N.ph === 'play') nsend({ t: 'sync', start: N.start, mull: N.mull, log: N.log }); return; }
    if (m.t === 'sync') { if (N.role === 'guest' && N.ph === 'play' && G && G.over == null) netRebuild(m.start, m.mull, m.log, '对齐了'); return; }
    if (m.t === 'concede') { if (G && MODE && MODE.kind === 'net' && G.over == null) { G.over = 0; N.note = '朋友认输了'; draw(); finish(); } return; }
    if (m.t === 'hb') {
      if (m.ph === 'play' && N.ph === 'play') {
        if (m.mu && !N.mull[1 - N.me]) { N.mull[1 - N.me] = m.mu; netMullDone(); }
        if (m.n < N.log.length) netResend(m.n);
        else if (m.n > N.log.length && !N.inq[N.log.length]) nsend({ t: 'need', from: N.log.length });
      }
      if (m.ph === 'lobby' && N.peer) { N.peer.ready = m.ready; if (N.role === 'host' && N.ph === 'lobby' && N.ready && m.ready) netStart(); }
    }
  }
  function netStart() {
    const N = NET; if (!N.peer || !N.peer.cards || N.peer.cards.length !== 30) return;
    const my = netDeck(), S0 = { t: 'start', id: NID, gid: N.gid + 1, seed: (Math.random() * 1e9 | 0) + 1, first: Math.random() < .5 ? 0 : 1, cls: [st().cls, N.peer.cls], decks: [my.cards.slice(), N.peer.cards.slice()] };
    QDNET.send(S0); netBegin(S0);
  }
  function netGame(m) { let g = QD.newGame({ cls: m.cls, hero: m.cls.map(c => QD.CLS[c].hero), decks: m.decks, seed: m.seed, first: m.first, ai: [0, 0], mull: 1 }); if (NET.me) g = QD.mirror(g); return g; }
  function netReset() { G.ev = []; SEL = null; INFO = null; BUSY = false; ENDED = false; RES = ''; HIST = []; LOG = []; LASTH = ''; { const fx = document.querySelector('#qd .qfx'); if (fx) fx.innerHTML = ''; } UIDC = {}; KILL = {}; CZK = ''; CZC = null; CZP = null; CZPK = ''; ATK = null; EVQ.length = 0; ENDQ = false; closeSheet && closeSheet(); }
  function netBegin(m) {
    const N = NET; N.gid = m.gid; N.start = m; N.mull = [null, null]; N.log = []; N.hs = []; N.inq = {}; N.ph = 'play'; N.ready = 0; if (N.peer) N.peer.ready = 0; N.turnAt = 0; N.note = ''; N.err = '';
    const me = N.me; MODE = { kind: 'net', cls: m.cls[me], op: m.cls[1 - me], opName: '朋友' }; VIEW = 'battle';
    G = netGame(m); MUL = new Set(); netReset(); open(); MUS = 'battle'; tune && tune(); draw(); warm(); netSave();
    banner('好友对战', `朋友：${QD.CLS[MODE.op].n}　·　${G.cur === 0 ? '你先手' : '朋友先手'}`);
  }
  // 换牌：两边都到齐了，按原局面 0 号、1 号的顺序换（两台手机抽到的一样）
  function netMullDone() {
    const N = NET; if (!N || !G || !G.mull || !N.mull[0] || !N.mull[1]) return;
    for (const s of [0, 1]) QD.mulligan(G, s === N.me ? 0 : 1, N.mull[s]);
    QD.begin(G); MUL = null; N.turnAt = Date.now(); draw(); netSave();
    banner(G.cur === 0 ? '你先手' : '朋友先手', `朋友：${QD.CLS[MODE.op].n}`);
    netPump();
  }
  // 自己的操作：记下、发出去
  function netOut(a) {
    const N = NET, c = N.me ? QD.mirrorAct(a) : structuredClone(a); delete c._net; N.log.push(c); const h = QD.fp(G, N.me); N.hs.push(h);
    nsend({ t: 'act', n: N.log.length - 1, a: c, h }); if (a.t === 'end') N.turnAt = Date.now(); netSave();
  }
  function netResend(from) {
    const N = NET; if (!N || !N.start) return; const now = Date.now(); if (N.rsAt && now - N.rsAt < 900 && N.rsFrom === from) return; N.rsAt = now; N.rsFrom = from;
    if (!N.mull[N.me]) return; if (G && G.mull) nsend({ t: 'mull', s: N.me, idx: N.mull[N.me] });
    for (let n = Math.max(0, from); n < N.log.length; n++) nsend({ t: 'act', n, a: N.log[n], h: N.hs[n] });
  }
  // 对面的操作：按编号一条条放（动画放完一条再放下一条）
  async function netPump() {
    const N = NET; if (!N || N.pump) return; N.pump = 1;
    try {
      while (NET === N && G && MODE && MODE.kind === 'net' && N.inq[N.log.length]) {
        if (BUSY || G.mull) { if (G.mull) break; await new Promise(r => setTimeout(r, 80)); continue; }
        const m = N.inq[N.log.length]; delete N.inq[m.n];
        if (G.cur !== 1 && G.over == null) { netDesync('轮次 ' + JSON.stringify(m.a)); break; }
        N.log.push(m.a); const a = N.me ? QD.mirrorAct(m.a) : structuredClone(m.a); a._net = 1;
        await step(a); const h = QD.fp(G, N.me); N.hs.push(h); if (a.t === 'end') N.turnAt = Date.now(); netSave();
        if (m.h && m.h !== h && G.over == null) { netDesync('指纹 ' + JSON.stringify(m.a)); break; }   // 这边已经认输/结束了就不比
      }
    } finally { N.pump = 0; }
    if (NET === N && Object.keys(N.inq).length && !N.inq[N.log.length] && (!N.needAt || Date.now() - N.needAt > 2500)) { N.needAt = Date.now(); nsend({ t: 'need', from: N.log.length }); }
  }
  // 不同步：朋友这边找房主要整局操作重放；房主这边把整局发过去
  function netDesync(why) { const N = NET; if (!N || !G || G.over != null) return; console.warn('好友对战：不同步 ' + (why || '') + ' n=' + N.log.length + ' cur=' + (G && G.cur) + ' over=' + (G && G.over)); banner('对一下局面', '两边算的不一样，正在对齐'); if (N.role === 'host') nsend({ t: 'sync', start: N.start, mull: N.mull, log: N.log }); else nsend({ t: 'syncreq' }); }
  // 按开局 + 换牌 + 整局操作重放一遍（不放动画）：对齐、刷新后回到对战都用它
  function netRebuild(start, mull, log, msg) {
    const N = NET; if (!N || !start) return; N.gid = start.gid; N.start = start; N.mull = mull || [null, null]; N.ph = 'play'; N.inq = {};
    const me = N.me; MODE = { kind: 'net', cls: start.cls[me], op: start.cls[1 - me], opName: '朋友' }; VIEW = 'battle';
    G = netGame(start); netReset(); N.log = []; N.hs = [];
    if (N.mull[0] && N.mull[1]) { for (const s of [0, 1]) QD.mulligan(G, s === me ? 0 : 1, N.mull[s]); QD.begin(G); MUL = null;
      for (const c of log || []) { G.ev = []; QD.act(G, me ? QD.mirrorAct(c) : structuredClone(c)); N.log.push(c); N.hs.push(QD.fp(G, me)); } G.ev = []; }
    else MUL = N.mull[me] ? null : new Set();
    N.turnAt = Date.now(); open(); MUS = 'battle'; tune && tune(); draw(); warm(); netSave(); if (msg) banner(msg);
    if (G.over != null) finish();
  }
  // 存一份，刷新了能回来（半小时内）
  function netSave(clear) { try { if (clear || !NET || !NET.start || NET.ph !== 'play' || (G && G.over != null)) { if (clear || (G && G.over != null)) localStorage.removeItem('qdnet'); return; }
    const N = NET; localStorage.setItem('qdnet', JSON.stringify({ code: N.code, role: N.role, start: N.start, mull: N.mull, log: N.log, at: Date.now() })); } catch (e) { } }
  function netSaved() { try { const o = JSON.parse(localStorage.getItem('qdnet') || 'null'); return o && Date.now() - o.at < 30 * 60e3 ? o : null; } catch (e) { return null; } }
  async function netResume() { const o = netSaved(); if (!o) return; NET = netNew(o.role, o.code); NET.start = o.start; NET.gid = o.start.gid; netRebuild(o.start, o.mull, o.log, '回到对战'); await netJoin(); }
  // 每秒：心跳、回合计时（75 秒自动结束）、朋友掉线（90 秒算赢）
  function netTick() {
    clearInterval(NET_T); NET_T = setInterval(() => {
      TURN_S = window.QDTURN || 75; const N = NET; if (!N) return clearInterval(NET_T); const now = Date.now();
      if (!N.hbAt || now - N.hbAt > 3000) { N.hbAt = now; nsend({ t: 'hb', n: N.log.length, ph: N.ph, mu: N.mull[N.me], ready: N.ready }); }
      const lost = !!N.peerId && now - N.seen > 12000;
      if (N.ph === 'play' && G && netOn() && G.over == null) {
        if (!G.mull && G.cur === 0 && N.turnAt && now - N.turnAt > TURN_S * 1000 && !BUSY) { N.turnAt = now; SEL = null; step({ t: 'end' }); }
        if (N.peerId && now - N.seen > LOST_S * 1000) { G.over = 0; N.note = '朋友掉线太久，算你赢'; draw(); finish(); }
      }
      if (VIEW === 'battle') netBadge(lost); else if (lost !== !!N.lostShown) { N.lostShown = lost; hallRedraw(); }
    }, 1000);
  }
  // 战斗里右上角一个小牌子：轮到谁、还剩几秒、朋友掉线
  function netBadge(lost) {
    const sg = $q('.qds'); if (!sg) return; let b = sg.querySelector('.qnt');
    if (!netOn() || !G || G.over != null) { if (b) b.remove(); return; }
    if (!b) { b = document.createElement('div'); b.className = 'qnt'; sg.appendChild(b); }
    const N = NET, left = Math.max(0, Math.ceil(TURN_S - (Date.now() - N.turnAt) / 1000));
    let t, c = '';
    if (lost) { t = `朋友掉线了，等他回来 · ${Math.max(0, Math.ceil(LOST_S - (Date.now() - N.seen) / 1000))}`; c = ' warn'; }
    else if (G.mull) t = MUL ? '换牌' : '等朋友换牌…';
    else if (G.cur === 0) { t = `你的回合 · ${left}`; if (left <= 15) c = ' hot'; }
    else t = `朋友的回合 · ${left}`;
    b.className = 'qnt' + c; b.textContent = t;
  }
  // 大厅里的好友对战页
  function hallNet() {
    const s = st(), N = NET, sv = !N && netSaved();
    const head = ttl('好友对战', '两个人各用自己的手机，进同一个房间', `<button class="hb" data-q="nexit">返回</button>`);
    const d = netDeck(), clsSeg = ON().map(k => `<button class="hb${k === s.cls ? ' on' : ''}" data-q="ncls" data-k="${k}">${QD.CLS[k].n}</button>`).join('');
    const deckSeg = netDecks(s.cls).map(x => `<button class="hb${x.id === d.id ? ' on' : ''}" data-q="ndeck" data-k="${x.id}">${x.id === 'starter' ? '入门' : x.id.startsWith('rc:') ? x.id.slice(3) + '<small>全卡</small>' : x.n}</button>`).join('');
    const hero = (cls, w) => `<img class="hnh" src="${HERO.card(QD.CLS[cls].hero, w, Math.round(w * 4 / 3))}" alt="">`;
    const meCard = `<div class="hxcard hnme"><div class="hnt">${hero(s.cls, 58)}<span><b>我 · ${QD.CLS[s.cls].hn}</b><small>${QD.CLS[s.cls].n} · ${d.id === 'starter' ? '入门牌组' : d.n}</small></span>${N && N.ready ? `<img class="hnok" src="${BOART.seal('准备', 40, '#b3301f', -.06)}" alt="已准备">` : ''}</div>
      <div class="hnseg">${clsSeg}</div><div class="hnseg dk">${deckSeg}</div>
      ${N && N.ph === 'lobby' ? `<button class="hgo${N.ready ? '' : ' red'} hnrd" data-q="nready"><b>${N.ready ? '取消准备' : '准备'}</b><small>${N.ready ? (N.peer && N.peer.ready ? '马上开打' : '等朋友准备') : '两个人都点了就开打'}</small></button>` : ''}</div>`;
    const P = N && N.peer, peerCard = !N ? `<div class="hxcard hnhow"><b>怎么玩</b><ol><li>一个人点「开房间」，拿到 6 位房间号</li><li>把房间号发给朋友（微信、Zalo 都行）</li><li>朋友也打开契斗 → 对战 → 好友，输房间号</li><li>两个人选好牌组、点准备，就开打</li></ol><p>每回合 75 秒；掉线了 90 秒内回来接着打。「全卡」的推荐牌组不用自己有这些牌。</p></div>` : `<div class="hxcard hnpe">${P ? `<div class="hnt">${hero(P.cls, 58)}<span><b>朋友 · ${QD.CLS[P.cls] ? QD.CLS[P.cls].hn : ''}</b><small>${QD.CLS[P.cls] ? QD.CLS[P.cls].n : ''} · ${P.dn || ''}</small></span>${P.ready ? `<img class="hnok" src="${BOART.seal('准备', 40, '#b3301f', .06)}" alt="已准备">` : ''}</div><p class="hnst">${N.lostShown ? '朋友好像掉线了…' : P.ready ? '朋友准备好了' : '朋友还在选牌组'}</p>`
      : `<div class="hnwait"><b>等朋友进来</b><small>${N.role === 'host' ? '把房间号发给他：契斗 → 对战 → 好友 → 输房间号' : '正在找房主…'}</small></div>`}</div>`;
    const code = c => `<span class="hncode">${c.slice(0, 3)}<i></i>${c.slice(3)}</span>`;
    let mid;
    if (!N) {
      const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'ok'].map(k => `<button class="hnk${k === 'ok' ? ' ok' : ''}" data-q="nk" data-k="${k}"${k === 'ok' && KP.length !== 6 ? ' disabled' : ''}>${k === 'del' ? '删' : k === 'ok' ? '进房间' : k}</button>`).join('');
      mid = `<div class="hxcard hnmid">${sv ? `<button class="hgo red hnmk" data-q="nresume"><b>回到刚才的对战</b><small>房间 ${sv.code} · 半小时内能回去</small></button>` : `<button class="hgo red hnmk" data-q="nmk"><b>开房间</b><small>拿到房间号，发给朋友</small></button>`}
        <div class="hnor"><i></i><small>或者输朋友的房间号</small><i></i></div><div class="hnin">${(KP + '______').slice(0, 6).split('').map(ch => `<span>${ch === '_' ? '' : ch}</span>`).join('')}</div><div class="hnkp">${keys}</div></div>`;
    } else if (N.ph === 'conn') mid = `<div class="hxcard hnmid"><p class="hnbig">正在连…</p><small>房间 ${N.code}</small></div>`;
    else mid = `<div class="hxcard hnmid"><small>房间号</small>${code(N.code)}<button class="hb" data-q="ncopy">复制房间号</button><small class="hntip">${N.role === 'host' ? '微信、Zalo 发给朋友都行' : '你是朋友，房主开局'}</small>${N.err ? `<p class="hnerr">${N.err}</p>` : ''}<button class="hb hnlv" data-q="nleave">离开房间</button>${N.wins[0] + N.wins[1] ? `<small>这局之前：你 ${N.wins[0]} 胜 ${N.wins[1]} 负</small>` : ''}</div>`;
    return `<div class="hn">${head}<div class="hnbd">${meCard}${mid}${peerCard}</div></div>`;
  }
  function netTap(k, d) {
    const s = st();
    if (k === 'netgo') { HT = 'net'; GD = null; return drawHall(), true; }
    if (k === 'nexit') { if (NET && NET.ph !== 'play') netLeave(); HT = 'fight'; return drawHall(), true; }
    if (k === 'nmk') { NET = netNew('host', String(100000 + Math.floor(Math.random() * 900000))); netJoin(); return true; }
    if (k === 'nk') { if (d.k === 'del') KP = KP.slice(0, -1); else if (d.k === 'ok') { if (KP.length === 6) { NET = netNew('guest', KP); netJoin(); return true; } } else if (KP.length < 6) KP += d.k; return hallRedraw(), true; }
    if (k === 'nresume') { netResume(); return true; }
    if (k === 'ncls') { s.cls = d.k; NETD = null; if (NET) NET.did = null; s.deck = 'starter'; save3(); if (NET) { NET.ready = 0; nsend(Object.assign({ t: 'info' }, netInfoMsg())); } return hallRedraw(), true; }
    if (k === 'ndeck') { if (!d.k.startsWith('rc:')) { s.deck = d.k; save3(); } NETD = d.k; if (NET) { NET.did = d.k; NET.ready = 0; nsend(Object.assign({ t: 'info' }, netInfoMsg())); } return hallRedraw(), true; }
    if (k === 'nready') { const N = NET; N.ready = N.ready ? 0 : 1; nsend(Object.assign({ t: 'info' }, netInfoMsg())); if (N.role === 'host' && N.ready && N.peer && N.peer.ready) netStart(); else hallRedraw(); return true; }
    if (k === 'ncopy') { const c = NET && NET.code; if (c) { try { navigator.clipboard.writeText(c).then(() => toast('房间号复制好了：' + c), () => toast('房间号：' + c)); } catch (e) { toast('房间号：' + c); } } return true; }
    if (k === 'nleave') { netLeave(); return hallRedraw(), true; }
    if (k === 'nagain') { const N = NET; if (!N || !N.peerId) { toast('朋友已经不在房间里了'); netLeave(1); G = null; MODE = null; HT = 'net'; hall(); return true; } N.ph = 'lobby'; N.ready = 0; nsend({ t: 'again' }); G = null; MODE = null; RES = ''; HT = 'net'; hall(); return true; }
    if (k === 'nback') { netLeave(); G = null; MODE = null; RES = ''; HT = 'fight'; hall(); return true; }
    return false;
  }
  let NETD = null;

  /* ---------- 组牌（横的） ---------- */
  function openBuild(id) {
    const s = st(), d = id && s.decks.find(x => x.id === id);
    B = d ? { id: d.id, cls: d.cls, n: d.n, cards: d.cards.slice(), tpl: d.tpl || null } : { id: 'd' + Date.now().toString(36), cls: s.cls, n: QD.CLS[s.cls].n + '牌组 ' + (s.decks.filter(x => x.cls === s.cls).length + 1), cards: [] };
    VIEW = 'build'; INFO = null; open(); drawBuild();
  }
  function drawBuild() {
    stage(); const cnt = {}, BCW = Math.round(Math.max(86, Math.min(112, STH * .27))); B.cards.forEach(k => cnt[k] = (cnt[k] || 0) + 1); $q('.qds').style.setProperty('--bcw', BCW + 'px');
    const L = poolFor(B.cls).filter(c => BF.tab === 'all' || (BF.tab === 'cls' ? c.cls === B.cls : c.cls === 'n')).filter(c => BF.cost < 0 || (BF.cost >= 7 ? c.cost >= 7 : c.cost === BF.cost)).filter(c => !BF.tb || c.tribe === BF.tb).sort((a, b) => a.cost - b.cost || (own(b.k).n > 0) - (own(a.k).n > 0) || (a.k < b.k ? -1 : 1));
    const grid = L.map(c => { const o = own(c.k), n = cnt[c.k] || 0, full = n >= o.n; return `<button class="qbc${o.n ? '' : ' lock'}${full && o.n ? ' full' : ''}" data-q="add" data-k="${c.k}">${cardHTML(c.k, BCW)}${o.n ? (n ? `<em>${n}/${o.n}</em>` : '') : `<small>${o.why}</small>`}</button>`; }).join('');
    const list = Object.keys(cnt).sort((a, b) => C(a).cost - C(b).cost || (a < b ? -1 : 1)).map(k => `<button class="qli${C(k).rar === 3 ? ' leg' : ''}${C(k).cls === 'n' ? ' cn' : ' cl ' + C(k).cls}" data-q="rm" data-k="${k}"><i>${C(k).cost}</i><span>${QD.nameOf(k)}</span>${cnt[k] > 1 ? `<b>×${cnt[k]}</b>` : ''}</button>`).join('');
    const tabs = [['cls', QD.CLS[B.cls].n], ['n', '公共'], ['all', '全部']].map(([k, n]) => `<button class="hb${BF.tab === k ? ' on' : ''}" data-q="tab" data-k="${k}">${n}</button>`).join('') + [-1, 0, 1, 2, 3, 4, 5, 6, 7].map(c => `<button class="hb cst${BF.cost === c ? ' on' : ''}" data-q="cost" data-k="${c}">${c < 0 ? '全部费' : c >= 7 ? '7+' : c + ' 费'}</button>`).join('') + `<button class="hb${BF.tb ? ' on' : ''}" data-q="tbf">${BF.tb ? BF.tb + '族' : '族群'}</button>`;
    $q('.qds').innerHTML = `<div class="qbg" style="background-image:url(${SCN3.url('chap', 844, 390, { ci: 6, pts: Array.from({ length: 10 }, (_, j) => [.1 + j * .09, .6]) })})"></div>
      <div class="qbl"><div class="seg qbt2">${tabs}</div><div class="qgrid">${grid}</div></div>
      <div class="qbr"><div class="qbh"><img src="${BOART.hero(QD.CLS[B.cls].hero, 44)}" alt=""><b>${B.n}</b><button class="hb qbx" data-q="bback">返回</button></div>
        <small class="qbs">${B.cards.length} / 30 张 · 职业卡 ${B.cards.filter(k => C(k).cls === B.cls).length} · 墨 ${st().mo}</small>
        <div class="qlist${list ? ' q2' : ''}">${list || '<p class="qhint">点左边的牌加进来；点这里的牌拿出去。同一张最多两张，传说一张。</p>'}</div>
        ${(() => { const tp = B.tpl && tipOf(B.cls, { tpl: B.tpl }); return `<div class="qbb${tp ? ' tp3' : ''}">${(QD.COMBO[B.cls] || []).map(([n], i) => `<button class="hb" data-q="tpl" data-i="${i}">照${n}${tp ? '' : '组'}</button>`).join('')}${tp ? '<button class="hb qbtp" data-q="bgd">打法</button>' : ''}</div>`; })()}
        <div class="qbb"><button class="hb" data-q="fill">一键补满</button><button class="hb" data-q="clear">清空</button>${st().decks.some(x => x.id === B.id) ? '<button class="hb" data-q="del">删掉</button>' : ''}</div>
        <div class="qbb"><button class="btn red" data-q="bsave" ${B.cards.length === 30 ? '' : 'disabled'}>${B.cards.length === 30 ? '存好' : `还差 ${30 - B.cards.length} 张`}</button></div></div>
      <div class="qfx"></div>${GD ? `<div class="qgdw">${guideHTML(GD, Math.round(Math.min(STH > 520 ? 110 : 76, STH * .24)))}</div>` : ''}`;
    const gr = $q('.qgrid'); if (gr && BF.y) gr.scrollTop = BF.y;
  }
  function addCard(k) {
    const n = B.cards.filter(x => x === k).length, o = own(k).n, mx = maxCopies(k), s = st();
    if (B.cards.length >= 30) return toast('满 30 张了');
    if (n >= o) { if (o >= mx) return toast(C(k).rar === 3 ? '传说只能带一张' : '同一张最多两张');
      const cost = CRAFT[C(k).rar];
      if (BF.cr !== k) { BF.cr = k; return toast(`${o ? '再合成一张' : '还没有这张'}「${QD.nameOf(k)}」：再点一下，花 ${cost} 墨合成（现在 ${s.mo} 墨）`); }
      BF.cr = null; if (s.mo < cost) return toast(`墨不够：要 ${cost}，现在 ${s.mo}`);
      s.mo -= cost; s.col[k] = (s.col[k] || 0) + 1; save3(); toast(`合成了「${QD.nameOf(k)}」`); }
    B.cards.push(k);
  }

  /* ---------- 点 ---------- */
  /* ---------- 拖：手牌拖到场上松手就出；随从、主将、主将技拖到目标上松手就打 ---------- */
  const toStage = (cx, cy) => ROT ? { x: cy, y: innerWidth - cx } : { x: cx, y: cy };
  function tgUnder(cx, cy) { const el = document.elementFromPoint(cx, cy), t = el && el.closest('#qd [data-q=m],#qd [data-q=hero]'); if (!t) return null; return t.dataset.q === 'm' ? { u: +t.dataset.u } : { hero: +t.dataset.s }; }
  function arrowSVG(a, b, ok) {
    const mx = (a.x + b.x) / 2, my = Math.min(a.y, b.y) - Math.abs(b.x - a.x) * .18 - 20, col = ok ? '#b8301c' : '#8a6a3a';
    const ang = Math.atan2(b.y - my, b.x - mx), hx = b.x - Math.cos(ang) * 10, hy = b.y - Math.sin(ang) * 10;
    return `<svg width="${STW}" height="${STH}"><path d="M${a.x},${a.y} Q${mx},${my} ${hx},${hy}" fill="none" stroke="rgba(24,16,10,.55)" stroke-width="12" stroke-linecap="round"/><path d="M${a.x},${a.y} Q${mx},${my} ${hx},${hy}" fill="none" stroke="${col}" stroke-width="7" stroke-linecap="round" opacity=".92"/>
      <g transform="translate(${b.x},${b.y}) rotate(${ang * 180 / Math.PI})"><path d="M6,0 L-16,-12 Q-10,0 -16,12Z" fill="${col}" stroke="rgba(24,16,10,.7)" stroke-width="2"/></g>${ok ? `<circle cx="${b.x}" cy="${b.y}" r="22" fill="none" stroke="${col}" stroke-width="2.5" opacity=".85"/><circle cx="${b.x}" cy="${b.y}" r="28" fill="none" stroke="${col}" stroke-width="1" opacity=".5"/>` : ''}</svg>`;
  }
  function dragStart() {
    const d = DR; d.on = true; INFO = null;
    if (d.kind === 'card') { const c = C(G.P[0].hand[d.i]); d.c = c; SEL = c.kind === 'm' ? { kind: 'place', i: d.i, drag: 1 } : c.tgt ? { kind: 'tg', i: d.i, drag: 1 } : { kind: 'cast', i: d.i, drag: 1 }; }
    else if (d.kind === 'atk') SEL = { kind: 'atk', u: d.u, drag: 1 }; else SEL = { kind: 'pw', drag: 1 };
    const z = $q('.qzoom'); if (z) z.remove(); const tp = $q('.qtip'); if (tp) tp.remove();
    if (d.kind === 'card' && d.c.kind === 'm' && d.c.tgt) { d.tgs = QD.targetsFor(G, 0, d.c.tgt) || []; for (const t of d.tgs) { const el = t.hero != null ? elOfH(t.hero) : elOfU(t.u); if (el) el.classList.add('tg'); } }
    if (d.kind === 'aim') { SEL = d.sel; }
    markTargets(); const a0 = d.kind === 'aim' ? d.sel : null, src = d.kind === 'card' ? null : a0 ? (a0.kind === 'placeTg' ? $q('.qghost') : a0.kind === 'tg' ? $q(`.qhand .qc[data-i="${a0.i}"]`) : a0.kind === 'atk' ? (a0.u === 'hero' ? elOfH(0) : elOfU(a0.u)) : $q('.qpwb[data-s="0"]')) : d.kind === 'atk' ? (d.u === 'hero' ? elOfH(0) : elOfU(d.u)) : $q('.qpwb[data-s="0"]'); d.from = src ? at(src) : null; if (a0 && a0.kind === 'tg' && d.from) d.from.y = Math.min(d.from.y, LAY.yh + 10);
    if (src) src.classList.add('sel');
    const h = d.kind === 'card' ? $q(`.qhand .qc[data-i="${d.i}"]`) : null;
    if (d.kind === 'card' && !(d.c.tgt && d.c.kind !== 'm')) { const g = document.createElement('div'); g.className = 'qgh'; g.innerHTML = cardHTML(G.P[0].hand[d.i], Math.round(LAY.hw * 1.25), { cost: QD.costOf(G, 0, G.P[0].hand[d.i]) }); $q('.qov').appendChild(g); d.g = g; if (h) h.classList.add('gone'); }
    if (d.kind === 'card' && d.c.tgt && d.c.kind !== 'm') { d.from = h ? at(h) : { x: STW / 2, y: STH - 30 }; d.from.y = Math.min(d.from.y, LAY.yh + 10); if (h) h.classList.add('lift'); }
  }
  function slotAt(x) { const L = [...document.querySelectorAll('#qd .qrow.me .qt')]; let p = 0; for (const el of L) if (at(el).x < x) p++; return p; }
  function dragMove(e) {
    const d = DR, p = toStage(e.clientX, e.clientY), ov = $q('.qov'); d.p = p;
    if (d.g) { d.g.style.transform = `translate3d(${p.x}px,${p.y}px,0)`; const up = p.y < LAY.yh - 4; d.g.classList.toggle('up', up);
      if (d.c.kind === 'm' && d.c.tgt && d.tgs && d.tgs.length && p.y < LAY.y2 - 4 && G.P[0].board.length < 7) { // 越过自己那排往上：箭头从空当指向目标
        const t = tgUnder(e.clientX, e.clientY), ok = t && d.tgs.some(x => x.hero != null ? t.hero === x.hero : t.u === x.u); d.t = ok ? t : null; if (d.pos == null) d.pos = G.P[0].board.length;
        let gp = $q('.qrow.me .qgap'); if (!gp) { const row = $q('.qrow.me'), L = row.querySelectorAll('.qt'); gp = document.createElement('i'); gp.className = 'qgap hot'; row.insertBefore(gp, L[d.pos] || null); }
        if (!gp.classList.contains('aimg')) { gp.classList.add('aimg'); gp.innerHTML = `<img src="${BOART.minion(G.P[0].hand[d.i], 0)}" alt="">`; } d.g.classList.add('aim'); document.querySelectorAll('#qd .hv').forEach(x => x.classList.remove('hv')); if (ok) { const el = t.u != null ? elOfU(t.u) : elOfH(t.hero); if (el) el.classList.add('hv'); }
        let sv = ov.querySelector('.qarw'); if (!sv) { sv = document.createElement('div'); sv.className = 'qarw'; ov.appendChild(sv); } sv.innerHTML = arrowSVG(at(gp), p, ok); return; }
      if (d.g.classList.contains('aim')) { d.g.classList.remove('aim'); d.t = null; const gq = $q('.qrow.me .qgap.aimg'); if (gq) { gq.classList.remove('aimg'); gq.innerHTML = ''; } const sv = ov.querySelector('.qarw'); if (sv) sv.remove(); document.querySelectorAll('#qd .hv').forEach(x => x.classList.remove('hv')); }
      if (d.c.kind === 'm') { const row = $q('.qrow.me'), pos = up && G.P[0].board.length < 7 ? slotAt(p.x) : null; if (pos !== d.pos) { row.querySelectorAll('.qgap').forEach(x => x.remove()); if (pos != null) { const L = row.querySelectorAll('.qt'), gap = document.createElement('i'); gap.className = 'qgap hot'; row.insertBefore(gap, L[pos] || null); } d.pos = pos; } } return; }
    const t = tgUnder(e.clientX, e.clientY), ok = t && isTg(t); d.t = ok ? t : null;
    document.querySelectorAll('#qd .hv').forEach(x => x.classList.remove('hv')); if (ok) { const el = t.u != null ? elOfU(t.u) : elOfH(t.hero); if (el) el.classList.add('hv'); }
    let sv = ov.querySelector('.qarw'); if (!sv) { sv = document.createElement('div'); sv.className = 'qarw'; ov.appendChild(sv); } if (d.from) sv.innerHTML = arrowSVG(d.from, p, ok);
  }
  function dragClear() { const ov = $q('.qov'); if (ov) ov.innerHTML = ''; document.querySelectorAll('#qd .hv').forEach(x => x.classList.remove('hv')); }
  function dragEnd(d) {
    dragClear(); SEL = null; if (d.kind === 'aim' && !d.t) { SEL = d.sel; draw(); return d.sel.kind === 'placeTg' && hintAim(); } if (!d.p) return draw();
    const near = Math.hypot(d.p.x - d.s0.x, d.p.y - d.s0.y) < 46;
    if (near && !(d.kind === 'card' && d.c && d.c.kind === 'm' && d.p.y < LAY.yh - 4 && d.pos != null) && !d.t) { draw(); return d.el && onTap(d.el); }
    if (d.kind === 'card') { const c = d.c, up = d.p.y < LAY.yh - 6;
      if (c.kind === 'm') { if (c.tgt && d.t && d.pos != null) return step({ t: 'play', i: d.i, pos: d.pos, tg: d.t }); if (!up || d.pos == null) return draw(); if (c.tgt && (QD.targetsFor(G, 0, c.tgt) || []).length) { SEL = { kind: 'placeTg', i: d.i, pos: d.pos }; draw(); return hintAim(); } return step({ t: 'play', i: d.i, pos: d.pos }); }
      if (c.tgt) return d.t ? step({ t: 'play', i: d.i, tg: d.t }) : draw();
      return up ? step({ t: 'play', i: d.i }) : draw(); }
    if (d.kind === 'atk') return d.t ? step({ t: 'atk', u: d.u, tg: d.t }) : draw();
    if (d.kind === 'pw') return d.t ? step({ t: 'pw', tg: d.t }) : draw();
    if (d.kind === 'aim') { const s0 = d.sel; if (!d.t) { SEL = s0; draw(); return s0.kind === 'placeTg' && hintAim(); }
      if (s0.kind === 'placeTg') return step({ t: 'play', i: s0.i, pos: s0.pos, tg: d.t }); if (s0.kind === 'tg') return step({ t: 'play', i: s0.i, tg: d.t });
      if (s0.kind === 'atk') return step({ t: 'atk', u: s0.u, tg: d.t }); if (s0.kind === 'pw') return step({ t: 'pw', tg: d.t }); return draw(); }
  }
  // 点了不能出的牌、不能动的随从：说一句为什么
  function hint(t) { const fx = $q('.qfx'); if (!fx) return; fx.querySelectorAll('.qnote').forEach(x => x.remove()); const d = document.createElement('div'); d.className = 'qnote'; d.textContent = t; fx.appendChild(d); setTimeout(() => d.remove(), 1500); }
  function whyNot(i) { const P = G.P[0], k = P.hand[i], c = C(k); if (!c) return; const cost = QD.costOf(G, 0, k);
    if (cost > P.mana) return hint(`符力不够：要 ${cost}，现在 ${P.mana}`);
    if (c.kind === 'm' && P.board.length >= 7) return hint('场上满了，最多七只');
    if (c.kind === 't') return hint((P.traps || []).includes(k) ? '这张伏已经扣着了' : '伏最多扣三张');
    if (c.kind === 's' && c.tgt) return hint('现在没有能打的目标');
    return hint('现在还不能打：' + (c.txt || '').split(/[。：]/)[0]); }
  function whyIdle(m) { if (!m || m.side !== 0 || G.cur !== 0) return; if (m.st.frz) return hint('冻住了，这回合动不了'); if (m.st.stun) return hint('晕着，这回合动不了');
    if (QD.atkOf(G, m) <= 0) return hint('没有攻击力'); if (m.sick && !m.kw.charge && !m.kw.rush) return hint('刚上场，下回合才能打'); if (m.atks) return hint('这回合打过了'); }
  // 放下战吼随从以后，箭头先从虚影伸出来一截，告诉你「从这里拖到目标」
  function hintAim() { const gh = $q('.qghost'), ov = $q('.qov'); if (!gh || !ov) return; const a = at(gh), b = { x: a.x + (LAY.cx > a.x ? 40 : -40), y: a.y - LAY.mh * .9 }; const sv = document.createElement('div'); sv.className = 'qarw idle'; sv.innerHTML = arrowSVG(a, b, false); ov.appendChild(sv); }
  document.addEventListener('pointerdown', e => {
    if (G && VIEW === 'battle' && CZK && !BUSY) { CZK = ''; CZC = null; czOff(); mark(); }
    if (!G || VIEW !== 'battle' || !canIn() || DR) return;
    const el = e.target.closest('#qd [data-q]'), aimOn = SEL && /^(placeTg|tg|atk|pw)$/.test(SEL.kind) && e.target.closest('#qd .qds.qbat'); if (!el && !aimOn) return; const k = el ? el.dataset.q : ''; let src = null;
    if (k === 'card') { const i = +el.dataset.i; if (QD.canPlay(G, i)) src = { kind: 'card', i }; }
    else if (k === 'm') { const m = QD.byUid(G, +el.dataset.u); if (m && m.side === 0 && QD.canAttack(G, m)) src = { kind: 'atk', u: m.uid }; }
    else if (k === 'hero' && +el.dataset.s === 0 && QD.canHeroAttack(G)) src = { kind: 'atk', u: 'hero' };
    else if (k === 'pw' && +el.dataset.s === 0 && QD.canPower(G) && QD.powerOf(G.P[0])[2]) src = { kind: 'pw' };
    if (aimOn && !/^(card|end|pw|ult|log|field|hist|concede|awpick|awno|disc)$/.test(k)) src = { kind: 'aim', sel: SEL };
    if (!src) return; DR = Object.assign(src, { x0: e.clientX, y0: e.clientY, s0: toStage(e.clientX, e.clientY), on: false, id: e.pointerId, el }); if (el && (src.kind === 'card' || src.kind === 'atk')) { el.classList.add('press'); PRESS = el; }
  });
  document.addEventListener('pointermove', e => { if (!DR || e.pointerId !== DR.id) return; if (!DR.on && Math.hypot(e.clientX - DR.x0, e.clientY - DR.y0) < 15) return; if (!DR.on) dragStart(); dragMove(e); if (e.cancelable) e.preventDefault(); }, { passive: false });
  let PRESS = null; const unpress = () => { if (PRESS) { PRESS.classList.remove('press'); PRESS = null; } };
  // 拖完松手的这一下不能再当成「点」：不然会把起手那张牌（或那只随从）又点一下，选中别的东西，下一步就失灵
  let DRAGUP = null;
  document.addEventListener('pointerup', e => { unpress(); if (!DR || e.pointerId !== DR.id) return; const d = DR; DR = null; if (!d.on) return; DRAGUP = e; NOCLICK = Date.now(); dragEnd(d); });
  document.addEventListener('pointercancel', () => { unpress(); if (DR && DR.on) { DR = null; dragClear(); SEL = null; draw(); } DR = null; });
  // 手机上点一下：pointerup 没拖动就当点（不等 click，click 来了也不重复）
  document.addEventListener('pointerup', e => { if (DR || e === DRAGUP || !G || VIEW !== 'battle') return; const el = e.target.closest && e.target.closest('#qd .qds.qbat [data-q]'); if (!el || e.pointerType === 'mouse') return; NOCLICK = Date.now(); onTap(el); });

  document.addEventListener('click', e => {
    if (Date.now() - NOCLICK < 450 && e.target.closest('#qd .qds.qbat')) return;
    const el = e.target.closest('[data-q]'); if (!el) { if (G && $('#qd.on') && e.target.closest('#qd') && (SEL || INFO)) { SEL = null; INFO = null; draw(); } return; }
    onTap(el);
  });
  function onTap(el) {
    const d = el.dataset, k = d.q, s = st();
    if (/^(netgo|nexit|nmk|nk|nresume|ncls|ndeck|nready|ncopy|nleave|nagain|nback)$/.test(k) && netTap(k, d)) return;
    if (k === 'zx') { INFO = null; return draw(); }
    if (k === 'cls') { s.cls = d.k; s.deck = 'starter'; save3(); return drawHall(); }
    if (k === 'deck') { s.deck = d.k; save3(); const t = tipOf(s.cls, curDeck()); if (t) toast(`${t.n === '入门' ? '入门牌组' : t.n}：${t.t}`); return drawHall(); }
    if (k === 'lv') { s.lv = +d.k; save3(); return drawHall(); }
    if (k === 'ht') { HT = d.k; PK = null; COLC = null; MV = null; GD = null; return drawHall(); }
    if (k === 'exit') return exit();
    if (k === 'pbuy') { const n = +d.n || 1; if (s.bei < PACK_PRICE * n) return toast(`贝不够：要 ${PACK_PRICE * n}，现在 ${s.bei}`); s.bei -= PACK_PRICE * n; s.packs += n; save3(); SND && SND.play && SND.play('coin'); toast(`买了 ${n} 包`); return drawHall(); }
    if (k === 'popen') { if (!s.packs) return toast('没有卡包了'); openPack(); SND && SND.play && SND.play('flip'); return drawHall(); }
    if (k === 'pflip' && PK) { const i = +d.i; PK.op[i] = 1; const c = C(PK.L[i].k); SND && SND.play && SND.play(c.rar >= 2 ? 'lv' : 'flip'); drawHall(); if (c.rar === 3) banner('传说', QD.nameOf(PK.L[i].k)); return; }
    if (k === 'pall' && PK) { PK.op = PK.op.map(() => 1); SND && SND.play && SND.play('flip'); drawHall(); const lg = PK.L.find(x => C(x.k).rar === 3); if (lg) banner('传说', QD.nameOf(lg.k)); return; }
    if (k === 'pdone') { PK = null; return drawHall(); }
    if (k === 'qcode') { const box = document.getElementById('qdcode'), r = typeof redeem3 === 'function' ? redeem3(box ? box.value : '') : null;
      if (!r) return toast('这个码不对'); if (r.used) return toast('这个码已经用过了', 3000); if (r.off) return toast('这个码停了', 3000); if (r.today) return toast('今天已经重置过一次了，明天再来', 3000);
      if (r.packs) { SND && SND.play && SND.play('lv'); toast(`卡包 +${r.packs}`, 3000); return drawHall(); } toast('每天的次数重置了（闯关模式里的）', 3000); return drawHall(); }
    if (k === 'mv') { MV = d.k || null; return drawHall(); }
    if (k === 'dtip') { GD = tipOf(s.cls, curDeck()); return drawHall(); }
    if (k === 'gdx') { GD = null; if (VIEW === 'build' && B) return drawBuild(); return drawHall(); }
    if (k === 'colc') { COLC = d.k || null; return drawHall(); }
    if (k === 'newdeck') { s.cls = d.k; save3(); return openBuild(''); }
    if (k === 'edeck') return openBuild(d.k);
    if (k === 'arena') { if (!s.arena) { if (s.bei < 150) return toast(`贝不够 150（现在 ${s.bei}）`); s.bei -= 150; s.arena = { cls: null, deck: [], w: 0, l: 0 }; save3(); } return openArena(); }
    if (k === 'adeck') { INFO = null; return openArena(); }
    if (k === 'aplay' && s.arena) return start({ kind: 'arena', cls: s.arena.cls, cards: s.arena.deck });
    if (k === 'brawl') return start({ kind: 'brawl', cls: s.cls, cards: curDeck().cards });
    if (k === 'ladder') return start({ kind: 'ladder', cls: s.cls, cards: curDeck().cards });
    if (k === 'puz') { const P = QD.PUZ[+d.i]; return start({ kind: 'puzzle', i: +d.i, cls: P.cls, cards: [] }); }
    if (VIEW === 'arena') { const A = s.arena; if (!A) { VIEW = 'battle'; return close(); }
      if (k === 'acls') { A.cls = d.k; A.copt = null; save3(); return drawArena(); }
      if (k === 'ainfo') { INFO = { k: d.k }; return drawArena(); }
      if (k === 'apick' && A.deck.length < 30) { A.deck.push(d.k); A.opts = null; INFO = null; save3(); if (A.deck.length >= 30) { VIEW = 'battle'; toast('抓满 30 张了，可以开打'); return close(); } return drawArena(); }
      if (k === 'aback') { VIEW = 'battle'; return close(); }
      return; }
    if (k === 'build') return openBuild(d.k);
    if (k === 'spar') return start({ kind: 'spar', cls: s.cls, cards: curDeck().cards });
    if (k === 'adv') return start({ kind: 'adv', ci: +d.i, cls: s.cls, cards: curDeck().cards });
    if (VIEW === 'build' && B) {
      if (k === 'tab') { BF.tab = d.k; BF.y = 0; }
      else if (k === 'cost') { BF.cost = +d.k; BF.y = 0; }
      else if (k === 'tbf') { const T = ['', '羽', '毛', '鳞', '介', '倮']; BF.tb = T[(T.indexOf(BF.tb || '') + 1) % T.length]; BF.y = 0; }
      else if (k === 'add') { const g = $q('.qgrid'); BF.y = g ? g.scrollTop : 0; addCard(d.k); }
      else if (k === 'rm') { const i = B.cards.indexOf(d.k); if (i >= 0) B.cards.splice(i, 1); const g = $q('.qgrid'); BF.y = g ? g.scrollTop : 0; }
      else if (k === 'fill') { const n = B.cards.length; B.cards = autoFill(B.cls, B.cards); if (B.cards.length < 30) toast(`手里的卡只够 ${B.cards.length} 张，先用入门牌组打`); else if (n === 30) toast('已经满了'); }
      else if (k === 'clear') { B.cards = []; B.tpl = null; }
      else if (k === 'bgd') { GD = tipOf(B.cls, { tpl: B.tpl }); }
      else if (k === 'tpl') { const [n, L] = QD.COMBO[B.cls][+d.i], out = [], miss = new Set(); for (const c of L) { if (out.filter(x => x === c).length < own(c).n) out.push(c); else if (!own(c).n) miss.add(c); } B.cards = autoFill(B.cls, out); B.n = QD.CLS[B.cls].n + '·' + n; B.tpl = n; GD = tipOf(B.cls, { tpl: n }); if (GD) GD.note = miss.size ? `你还没有的 ${miss.size} 种先换成了手里的：${[...miss].slice(0, 5).map(QD.nameOf).join('、')}${miss.size > 5 ? '……' : ''}（开包或者用墨合成以后再照着换回来）` : ''; if (!GD) toast(miss.size ? `照「${n}」组好了；还没有的 ${miss.size} 种换成了手里的：${[...miss].slice(0, 4).map(QD.nameOf).join('、')}${miss.size > 4 ? '……' : ''}` : `照「${n}」组好了`); }
      else if (k === 'del') { if (el.dataset.sure) { s.decks = s.decks.filter(x => x.id !== B.id); s.deck = 'starter'; save3(); VIEW = 'battle'; B = null; return close(); } el.dataset.sure = 1; el.textContent = '再点删掉'; return; }
      else if (k === 'bback') { VIEW = 'battle'; B = null; GD = null; return close(); }
      else if (k === 'bsave') { const i = s.decks.findIndex(x => x.id === B.id); const dk = { id: B.id, cls: B.cls, n: B.n, cards: B.cards.slice(), tpl: B.tpl || null }; if (i >= 0) s.decks[i] = dk; else s.decks.push(dk); s.deck = B.id; s.cls = B.cls; save3(); toast('存好了'); VIEW = 'battle'; B = null; return close(); }
      return drawBuild();
    }
    if (!G) return;
    if (k === 'back') return close();
    if (k === 'mul' && MUL) { const i = +d.i; if (MUL.has(i)) MUL.delete(i); else MUL.add(i); INFO = { k: G.P[0].hand[i] }; return draw(); }
    if (k === 'go' && MUL) return go();
    if (G.mull) return;
    if (k === 'again') { const m = MODE; close(); if (m.kind === 'arena' && !st().arena) return; return start(m); }
    if (k === 'quit') { if (el.dataset.sure) { if (netOn()) nsend({ t: 'concede' }); G.over = 1; draw(); return finish(); } el.dataset.sure = 1; el.textContent = '再点认输'; return; }
    if (k === 'hero' && (!canIn() || !SEL || !isTg({ hero: +d.s }))) { if (!(canIn() && +d.s === 0 && QD.canHeroAttack(G) && !SEL)) { INFO = { hero: +d.s }; SEL = null; return draw(); } }
    if (k === 'pw' && +d.s === 1 || k === 'ult' && +d.s === 1) { INFO = { hero: 1 }; return draw(); }
    if (k === 'sun') { INFO = { hero: +d.s }; return draw(); }
    if (k === 'field') { SEL = null; INFO = INFO && INFO.field ? null : { field: 1 }; return draw(); }
    if (k === 'log') { SEL = null; INFO = INFO && INFO.log ? null : { log: 1 }; return draw(); }
    if (k === 'hist') { SEL = null; INFO = INFO && INFO.hist === +d.i ? null : { hist: +d.i }; return draw(); }
    if (k === 'trapi') { INFO = { k: d.k }; return draw(); }
    // 发现：这时候 canIn() 是假的（等你选），所以要放在它前面
    if (k === 'disc' && G.cur === 0 && G.P[0].disc && !BUSY) { SEL = null; INFO = null; SND && SND.play && SND.play('tap'); return step({ t: 'disc', i: +d.i }); }
    if (!canIn()) { if (k === 'm') { const m = QD.byUid(G, +d.u); if (m) { INFO = { k: m.cid, u: m.uid }; draw(); } }
      else if (k === 'card') { const i = +d.i, cid = G.P[0].hand[i]; if (cid) { INFO = INFO && INFO.hand === i ? null : { k: cid, hand: i }; draw(); } }
      else if (k === 'zx') { INFO = null; draw(); }
      return; }
    SND && SND.play && SND.play('tap');
    if (k === 'end' && MODE && MODE.kind === 'puzzle') { G.over = 1; draw(); return finish(); }
    if (k === 'end') { SEL = null; INFO = null; return step({ t: 'end' }).then(() => { if (G && G.cur === 1 && !netOn()) aiTurn(); }); }
    if (k === 'card') {
      const i = +d.i, cid = G.P[0].hand[i], c = C(cid); if (!cid || !c) { SEL = null; return draw(); } INFO = { k: cid };
      if (SEL && SEL.i === i) { const s0 = SEL; SEL = null; if (s0.kind === 'cast' && QD.canPlay(G, i)) return step({ t: 'play', i }); return draw(); }
      if (!QD.canPlay(G, i)) { SEL = null; draw(); return whyNot(i); }
      SEL = c.kind === 'm' ? { kind: 'place', i } : c.tgt ? { kind: 'tg', i } : { kind: 'cast', i }; return draw();
    }
    if (k === 'gap' && SEL && SEL.kind === 'place') { const i = SEL.i, c = C(G.P[0].hand[i]), pos = +d.p; if (c.tgt && (QD.targetsFor(G, 0, c.tgt) || []).length) { SEL = { kind: 'placeTg', i, pos }; draw(); return hintAim(); } SEL = null; return step({ t: 'play', i, pos }); }
    if (k === 'pw') { INFO = { hero: 0 }; if (!QD.canPower(G)) { SEL = null; draw(); const P = G.P[0], pw = QD.powerOf(P); return hint((P.pw || 0) >= (P.pwMax || 1) ? '主将技这回合用过了' : pw[1] > P.mana ? `符力不够：要 ${pw[1]}，现在 ${P.mana}` : '现在没有能打的目标'); } const pw = QD.powerOf(G.P[0]); if (SEL && SEL.kind === 'pw') { SEL = null; return draw(); } if (pw[2]) { SEL = { kind: 'pw' }; return draw(); } return step({ t: 'pw' }); }
    if (k === 'ult') { if (QD.canUlt(G)) { INFO = null; SEL = SEL && SEL.kind === 'aw' ? null : { kind: 'aw' }; return draw(); } INFO = { hero: 0 }; SEL = null; return draw(); }
    if (k === 'awpick' && SEL && SEL.kind === 'aw') { SEL = null; return step({ t: 'ult', i: +d.i }); }
    if (k === 'awno') { SEL = null; return draw(); }
    const tgt = k === 'm' ? { u: +d.u } : k === 'hero' ? { hero: +d.s } : null; if (!tgt) return;
    if (SEL && SEL.kind !== 'place' && SEL.kind !== 'cast' && isTg(tgt)) { const s0 = SEL; SEL = null;
      if (s0.kind === 'atk') return step({ t: 'atk', u: s0.u, tg: tgt }); if (s0.kind === 'tg') return step({ t: 'play', i: s0.i, tg: tgt }); if (s0.kind === 'placeTg') return step({ t: 'play', i: s0.i, pos: s0.pos, tg: tgt }); if (s0.kind === 'pw') return step({ t: 'pw', tg: tgt }); }
    if (k === 'hero') { if (+d.s === 0 && QD.canHeroAttack(G)) { INFO = { hero: 0 }; SEL = SEL && SEL.kind === 'atk' && SEL.u === 'hero' ? null : { kind: 'atk', u: 'hero' }; return draw(); } INFO = { hero: +d.s }; SEL = null; return draw(); }
    if (k === 'm') { const m = QD.byUid(G, +d.u); if (!m) return; INFO = { k: m.cid, u: m.uid }; if (SEL && SEL.kind === 'atk' && SEL.u === m.uid) SEL = null; else if (m.side === 0 && QD.canAttack(G, m)) SEL = { kind: 'atk', u: m.uid }; else { if (!SEL) whyIdle(m); if (!SEL || SEL.kind !== 'placeTg') SEL = null; } return draw(); }
  }
  // 别让浏览器把整个舞台滚走（点到半露在屏幕外的手牌时会发生）
  document.addEventListener('scroll', e => { const t = e.target; if (t && t.id === 'qd' && (t.scrollTop || t.scrollLeft)) { t.scrollTop = 0; t.scrollLeft = 0; } }, true);
  addEventListener('resize', () => { if (!$('#qd.on')) return; if (VIEW === 'build' && B) drawBuild(); else if (VIEW === 'arena') drawArena(); else if (VIEW === 'hall') drawHall(); else if (G) draw(); });

  return { hall, exit, start, close, get NET() { return NET; }, netTap, get G() { return G; }, get SEL() { return SEL; }, get BUSY() { return BUSY; }, step, draw, own, autoFill, openBuild, cardHTML, st };
})();
