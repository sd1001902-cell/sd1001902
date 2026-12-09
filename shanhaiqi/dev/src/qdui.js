/* ================= 契斗第二版：画面 =================
   入口页（竖的，挑战里）：选职业、选牌组、对练、冒险前五章、组牌。
   对战、组牌是横的：#qd 盖满屏；手机竖着拿时整块转 90 度（把手机横过来就是正的），真横屏就照横屏摆。
   左边一条两个主将（对面在上），中间一排七格，底下手牌，右边一条说明栏和结束回合。 */
const QDUI = (() => {
  let G = null, SEL = null, INFO = null, BUSY = false, MODE = null, ENDED = false, RES = '', VIEW = 'battle', B = null, BF = { tab: 'cls', cost: -1 }, STW = 0, STH = 0, ROT = false, HIST = [], MUL = null, LAY = {}, DR = null, NOCLICK = 0, SEEN = new Set();
  const $q = s => document.querySelector('#qd ' + s);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const ON = () => Object.keys(QD.CLS).filter(k => QD.CLS[k].on);
  const st = () => { if (!S.qd) S.qd = { adv: (S.duel && S.duel.adv) || 0, xp: {}, decks: [], cls: 'huo', deck: 'starter', boss: {}, day: '', dw: 0, win: 0, lose: 0 }; return S.qd; };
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
    return OVAL[key] = cv.toDataURL();
  }
  // 冒险首领当主将：画一个大一点的圆头像（原来的小圆放大会糊）
  const BOSSI = {};
  function bossImg(k) {
    if (BOSSI[k]) return BOSSI[k]; if (typeof ART === 'undefined' || !ART[k]) return BOSSI[k] = tokenURL3(k, 1);
    const S = 112, [cv, g] = mkCv(S, S, 2), f = ART_FRAME[k] || [0, 0, 1.2], sc = f[2] * 1.08;
    onC(g, () => { c.save(); c.beginPath(); c.arc(56, 56, 54, 0, TAU); c.clip(); c.fillStyle = rgrad(56, 50, 8, 70, [[0, '#e8d2a8'], [1, '#8a5a34']]); c.fillRect(0, 0, S, S); glow(56, 60, 60, 'rgba(200,60,30,.35)');
      c.translate(56 + f[0] * sc, 66 - f[1] * sc); c.scale(-sc, sc); ART[k]({}, 1.3); c.restore(); });
    return BOSSI[k] = cv.toDataURL();
  }
  const imgOf = k => { if (typeof SPART !== 'undefined' && SPART.has(k)) return SPART.url(k); const a = art(k); return a === 'icon:fu' ? iconURL('fu') : cardURL3(a); };

  /* ---------- 收集：式神抽到才有，妖物主线打到才有，职业卡按职业等级 ---------- */
  let FOE_AT = null;
  const foeAt = k => { if (!FOE_AT) { FOE_AT = {}; CH3.forEach((ch, ci) => { ch.mons.forEach(m => { if (!FOE_AT[m]) FOE_AT[m] = [ci, 0]; }); if (ch.elite) FOE_AT[ch.elite] = [ci, 4]; FOE_AT[ch.boss] = [ci, 9]; }); } return FOE_AT[k]; };
  const maxCopies = k => C(k).rar === 3 ? 1 : 2;
  const classCards = cls => Object.values(QD.C).filter(c => c.collect && c.cls === cls && c.k.startsWith('qd_')).sort((a, b) => a.cost - b.cost || (a.k < b.k ? -1 : 1));
  const lvNeed = k => { const c = C(k), i = classCards(c.cls).findIndex(x => x.k === k); return i < 4 ? 1 : i - 2; };
  function own(k) {
    const c = C(k); if (!c || !c.collect) return { n: 0, why: '' };
    if (k.startsWith('qd_')) { const need = lvNeed(k); return lvOf(c.cls) >= need ? { n: maxCopies(k) } : { n: 0, why: `${QD.CLS[c.cls].n} ${need} 级` }; }
    if (typeof POOL3 !== 'undefined' && POOL3.includes(k)) return S.own[k] ? { n: maxCopies(k) } : { n: 0, why: '抽到才有' };
    const at = foeAt(k); if (!at) return { n: maxCopies(k) };
    const [ci, j] = at; return S.main > ci * 10 + j || st().boss[k] ? { n: maxCopies(k) } : { n: 0, why: `主线 ${CH3[ci].n}${j === 9 ? '首领' : j === 4 ? '精英' : ''}` };
  }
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

  /* ---------- 入口页（竖的） ---------- */
  function page() {
    const s = st(), ons = ON(); if (!ons.includes(s.cls)) s.cls = ons[0];
    const H = QD.HP[s.cls], d = curDeck();
    const cls = Object.keys(QD.CLS).filter(k => k !== 'n').map(k => { const on = QD.CLS[k].on; return `<button class="qcl${k === s.cls ? ' on' : ''}${on ? '' : ' off'}" data-q="cls" data-k="${k}" ${on ? '' : 'disabled'}>${on ? `<img src="${QDART.url(QD.CLS[k].hero, 64)}" alt="">` : '<i>第二批</i>'}<b>${QD.CLS[k].n}</b><small>${QD.CLS[k].hn}${on ? ' · ' + lvOf(k) + ' 级' : ''}</small></button>`; }).join('');
    const decks = deckList(s.cls).map(x => `<button class="hb${x.id === d.id ? ' on' : ''}" data-q="deck" data-k="${x.id}">${x.n}</button>`).join('') + `<button class="hb" data-q="build" data-k="${d.id === 'starter' ? '' : d.id}">${d.id === 'starter' ? '＋组牌' : '改这副'}</button>`;
    const R = QD.ADVREW;
    const adv = QD.ADV.map((A, i) => { const ok = i <= s.adv, done = i < s.adv, b = QD.BOSS[A.boss];
      return `<div class="qav${ok ? '' : ' no'}"><img src="${tokenURL3(A.boss, 1)}" alt=""><div><b>${CH3[A.ci].n} · ${BK[A.boss].n}</b><small>${b.hp} 血 · 主将技「${b.pw[0]}」${b.pw[3]}</small><small>地利「${QD.FIELD[A.ci].n}」${QD.FIELD[A.ci].d}</small><small class="drw">${done ? '已过' : `首通：灵符 ${R[i][0]}　兽魂 ${R[i][1]}　玉屑 ${R[i][2]}`}</small></div><button class="btn${ok ? ' red' : ''}" data-q="adv" data-i="${i}" ${ok ? '' : 'disabled'}>${ok ? '挑战' : '未开'}</button></div>`; }).join('');
    return `${chBan('duel', '契斗', '山海经版的炉石：选一个御魂师，带 30 张牌对打', `<span class="mtn">${s.adv}</span>/${QD.ADV.length}`)}
      <div class="qcls">${cls}</div>
      <div class="qpw"><b class="qcd">${QD.CLS[s.cls].n} · ${QD.CLS[s.cls].hn}</b>${QD.CLS[s.cls].d || ''}<br><b>主将技「${H.pw[0]}」${H.pw[1]} 符力</b>${H.pw[3]}<br><b>觉醒（第 6 回合起，二选一，一局一次）</b>「${H.aw[0][0]}」${H.aw[0][1]}　或　「${H.aw[1][0]}」${H.aw[1][1]}</div>
      <div class="seg qdk">${decks}</div>
      <div class="qgo"><span class="seg qlv">${[[1, '新手'], [2, '熟手'], [3, '高手']].map(([v, n]) => `<button class="hb${(s.lv || 2) === v ? ' on' : ''}" data-q="lv" data-k="${v}">${n}</button>`).join('')}</span><button class="btn red" data-q="spar">对练</button><small>和电脑随便一个职业打 · 赢一局职业经验 +3，输 +1 · 每天头三场赢给兽魂、玉屑（今天 ${s.day === S.day ? s.dw : 0}/3）</small></div>
      <div class="h2">更多玩法</div><div class="qmos">${modesHTML()}</div>
      <div class="h2">山海冒险 <small>各章首领带着那一章的妖物</small></div><div class="qavs">${adv}</div>
      <p class="tip">怎么打：双方 30 血，牌 30 张，每回合抽一张、符力加一（最多 10）。点手牌，再点场上的空当放随从；点自己发亮的随从，再点红框的去打。盾挡在前头，谁都得先打它；射打随从不挨还手；袭上场就能打随从，疾连主将也能打。主将技每回合一次；怒气满了放大招。灼、疫每回合掉血（疫不会少）；伏是扣着的牌，对面做了那件事才翻开。<br>牌从哪来：式神抽到才有，妖物主线打到才有，职业卡用这个职业打契斗升级解锁。</p>`;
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
      if (q.p >= q.n) { q.p = q.n; q.done = 1; S.yu += 60; S.hun += 10; out.push(`任务「${qText(q)}」完成：玉屑 60、兽魂 10`); } }
    return out.join('<br>');
  }
  const RKN = ['山海之主', '一品', '二品', '三品', '四品', '五品', '六品', '七品', '八品', '九品', '十品'];
  const rkName = r => RKN[r];
  const rk = () => { const s = st(); return s.rk || (s.rk = { r: 10, st: 0, best: 10 }); };
  function modesHTML() {
    const s = st(), A = s.arena, b = QD.brawlToday(dayN()), solved = s.puz || {}, ns = QD.PUZ.filter((_, i) => solved[i]).length;
    const ar = !A ? `<small>选一个职业，三选一抓满 30 张，打到 7 胜或 3 负。进场 50 玉屑；按胜场给兽魂、玉屑，5 胜以上还给灵符。</small><button class="btn red" data-q="arena">开始</button>`
      : A.deck.length < 30 ? `<small>${A.cls ? QD.CLS[A.cls].n + ' · 已抓 ' + A.deck.length + '/30' : '还没挑职业'}</small><button class="btn red" data-q="arena">接着抓牌</button>`
      : `<small>${QD.CLS[A.cls].n} · ${A.w} 胜 ${A.l} 负（7 胜或 3 负结束）</small><button class="btn" data-q="adeck">看牌组</button><button class="btn red" data-q="aplay">开打</button>`;
    const bw = s.bday === S.day;
    const puz = QD.PUZ.map((P, i) => `<button class="hb${solved[i] ? ' on' : ''}" data-q="puz" data-i="${i}">${solved[i] ? '✓ ' : ''}${P.n}</button>`).join('');
    const qs = quests().map(q => `<div class="qq${q.done ? ' done' : ''}"><span>${qText(q)}</span><i style="--p:${q.p / q.n * 100}%"></i><em>${q.done ? '✓' : q.p + '/' + q.n}</em></div>`).join('');
    return `<div class="qmo col"><b>今日任务 <small>每条玉屑 60、兽魂 10，打完一局自动记</small></b>${qs}</div>
      <div class="qmo"><b>天梯</b><small>现在 <em>${rkName(rk().r)}</em> ${rk().r ? '★'.repeat(rk().st) + '☆'.repeat(3 - rk().st) : ''}${rk().best < 10 ? ' · 最高 ' + rkName(rk().best) : ''}<br>赢一局得一颗星，三颗星满了再赢升一品；输了掉星（十品、七品、四品掉不下去）。品级越高对手越聪明，升品给玉屑。</small><button class="btn red" data-q="ladder">开打</button></div>
      <div class="qmo"><b>竞技</b>${ar}</div>
      <div class="qmo"><b>乱斗</b><small>今天：<em>${b.n}</em>——${b.d}${bw ? '（今天的奖励领过了）' : '　今天首胜：兽魂 30、玉屑 150'}</small><button class="btn red" data-q="brawl">开打</button></div>
      <div class="qmo col"><b>残局 <small>${ns}/${QD.PUZ.length}</small></b><small>摆好的局面，这一回合要打死对面。每道第一次解出：玉屑 80、兽魂 10。</small><div class="qpz">${puz}</div></div>`;
  }

  /* ---------- 竞技：抓牌（横的） ---------- */
  function openArena() { VIEW = 'arena'; INFO = null; open(); drawArena(); }
  function drawArena() {
    const s = st(), A = s.arena; stage(); const sg = $q('.qds'); sg.classList.remove('qbat');
    const mat = SPART.mat(STW, STH, LAY, -2);
    let mid;
    if (!A.cls) { if (!A.copt) { const L = ON().slice(); A.copt = []; while (A.copt.length < 3) A.copt.push(L.splice(Math.floor(Math.random() * L.length), 1)[0]); save3(); }
      mid = `<b class="qat">挑一个职业</b><div class="qao">${A.copt.map(k => `<button class="qac" data-q="acls" data-k="${k}"><img src="${QDART.url(QD.CLS[k].hero, 130, 'card')}" alt=""><b>${QD.CLS[k].n}</b><small>${QD.CLS[k].hn}</small><em>${QD.CLS[k].d}</em></button>`).join('')}</div>`; }
    else { if (!A.opts || !A.opts.length) { A.opts = QD.draftOpts(A.cls, A.deck, Math.random); save3(); }
      mid = `<b class="qat">第 ${A.deck.length + 1} 张：三选一 <small>点一张看说明，点下面的「要这张」</small></b><div class="qao">${A.opts.map(k => `<div class="qacw">${cardHTML(k, Math.round(Math.min(STH * .48, 132)), { tag: 'button', attrs: `data-q="ainfo" data-k="${k}"` })}<button class="btn red" data-q="apick" data-k="${k}">要这张</button></div>`).join('')}</div>`; }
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
    const PW = W - LM - RM, PH = H - TB * 2, HD = Math.max(50, Math.min(80, Math.round(H * .19))), HV = Math.round(H * .15);
    const yE = TB + 2, yM = H - HV - HD - 2, yA = yE + HD + 4, yB = yM - 4;
    let mh = Math.floor((yB - yA - 12) / 2), mw = Math.round(mh * .77); const gap = Math.max(5, Math.round(mw * .13)), mwMax = Math.floor((PW - 16) / 7) - gap; if (mw > mwMax) { mw = mwMax; mh = Math.round(mw / .77); }
    const cy = (yA + yB) / 2, y1 = Math.round(cy - 6 - mh), y2 = Math.round(cy + 6), cx = Math.round(LM + PW / 2), hw = Math.round(HV * 1.42), PD = Math.round(HD * .56), E = Math.round(Math.min(RM * .8, H * .2));
    LAY = { W, H, TB, LM, RM, PW, PH, HD, HV, yE, yM, mw, mh, gap, y1, y2, cy, cx, hw, PD, E,
      // 旧名字（竞技页的底图还在用）
      SW: RM, BW: PW, LW: LM, RW: RM, y0: yE, yh: H - HV, yhm: yM, tw: mw, th: mh };
    Object.entries({ '--LM': LM, '--RM': RM, '--PW': PW, '--TB': TB, '--HD': HD, '--HV': HV, '--yE': yE, '--yM': yM, '--mw': mw, '--mh': mh, '--gap': gap, '--y1': y1, '--y2': y2, '--cx': cx, '--hw': hw, '--PD': PD, '--E': E, '--SW': RM, '--RW': RM, '--BW': PW, '--hwO': hw }).forEach(([k, v]) => sg.style.setProperty(k, v + 'px'));
  }
  // 元素中心在舞台里的坐标（转了 90 度也对）
  function at(el) { if (!el) return null; const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; return ROT ? { x: cy, y: innerWidth - cx } : { x: cx, y: cy }; }
  function open() { const el = $('#qd'); el.classList.add('on'); if (!el.querySelector('.qds')) el.innerHTML = '<div class="qds"></div>'; stage(); }
  function close() { const el = $('#qd'); el.classList.remove('on'); el.innerHTML = ''; G = null; MODE = null; B = null; render(); }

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
    G.ev = []; SEL = null; INFO = null; BUSY = false; ENDED = false; RES = ''; HIST = []; closeSheet && closeSheet(); open();
    MUS = mode.kind === 'adv' ? 'boss' : 'battle'; tune && tune(); draw();
    s.cls = me; save3();
  }
  function startPuzzle(mode) {
    const P = QD.PUZ[mode.i]; G = QD.setupPuzzle(P); G.aiLv = 0; MUL = null;
    G.ev = []; SEL = null; INFO = null; BUSY = false; ENDED = false; RES = ''; closeSheet && closeSheet(); open(); MUS = 'battle'; tune && tune(); draw();
    banner('残局 · ' + P.n, '这一回合打死对面 · ' + P.tip);
  }
  // 换完牌才开打
  function go() {
    QD.mulligan(G, 0, [...MUL]); QD.begin(G); MUL = null; draw();
    const vs = MODE.kind === 'adv' ? '' : `对面：${QD.CLS[MODE.op].n}${MODE.opName ? ' · ' + MODE.opName : ''}`; if (G.cur === 1) { banner('对面先手', vs); aiTurn(); } else banner('你先手', vs);
  }
  function mullHTML() {
    const P = G.P[0], first = G.cur === 0, L = P.hand.map((k, i) => [k, i]).filter(([k]) => k !== 'qd_fu'), n = L.length, w = Math.round(Math.min(STH * .44, (STW - 120) / (n + .4), 150));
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
  const KW1 = /(登场|倒下|每回合结束|每回合开始|连|伏|吸血|毒)(?=：|（)/g, KW2 = /(^|。|，)(盾|护|袭|疾|射|风|不屈)(?=。|，|（|$)/g;
  function ruleHTML(c, sil) {
    if (sil) return '（被沉默了）'; let t = c.txt || '';
    let lead = ''; const m = c.kind === 'm' && t.match(/^([^。（]{1,6})。(?=.)/); if (m && !/(盾|护|袭|疾|射|风|登场|倒下|每回合|你的|对面|随从|主将)/.test(m[1])) { lead = `<em>${m[1]}。</em>`; t = t.slice(m[0].length); }
    return lead + t.replace(KW1, '<u>$1</u>').replace(KW2, '$1<u>$2</u>');
  }
  function artOf(k) { const c = C(k); if (c.kind === 'm' && typeof ART !== 'undefined' && ART[c.art]) return BOART.cardArt(k); return imgOf(k); }
  // 一张牌（手牌、起手、放大、组牌、竞技都用这个）：w 是宽，高 = 1.4w；牌面按 120 宽设计，--s 缩放
  function cardHTML(k, w, o = {}) {
    const c = C(k), kind = c.kind === 't' ? 's' : c.kind, tag = o.tag || 'div', cost = o.cost != null ? o.cost : c.cost, nm = QD.nameOf(k);
    const stats = c.kind === 'm' ? `<b class="a">${c.atk}</b><b class="h">${c.hp}</b>${c.tribe ? `<i class="tb">${c.tribe}族</i>` : ''}` : c.kind === 'w' ? `<b class="a">${c.atk}</b><b class="d">${c.dur}</b><i class="tb">兵刃</i>` : `<i class="tb">${c.kind === 't' ? '伏' : '法术'}</i>`;
    return `<${tag} class="qc k${kind}${o.cls || ''}" style="width:${w}px;height:${Math.round(w * 1.4)}px;--s:${(w / 120).toFixed(3)}${o.style || ''}" ${o.attrs || ''}><img class="qca${c.kind === 'm' ? '' : ' sp'}" src="${artOf(k)}" alt=""><img class="qcf" src="${BOART.frame(clsKey(c), kind, c.rar)}" alt=""><i class="cost${cost < c.cost ? ' dn' : cost > c.cost ? ' up' : ''}">${cost}</i><b class="qcn${nm.length > 4 ? ' l' : ''}">${nm}</b><p class="qct${(c.txt || '').length > 44 ? ' xs' : (c.txt || '').length > 32 ? ' sm' : ''}"><span>${ruleHTML(c)}</span></p>${stats}${o.extra || ''}</${tag}>`;
  }
  // 兼容旧的调用（show 之类）
  const cardFace = k => cardHTML(k, 120);
  function tokHTML(m) {
    const c = C(m.cid), a = QD.atkOf(G, m), can = m.side === 0 && G.cur === 0 && !BUSY && QD.canAttack(G, m), tg = SEL && isTg({ u: m.uid }), sel = SEL && SEL.kind === 'atk' && SEL.u === m.uid;
    const tags = KWN.filter(([k]) => m.kw[k]).map(([, t]) => t).join('') + (c.poison && !m.sil ? '毒' : '') + (c.lifesteal && !m.sil ? '吸' : '');
    const trig = m.sil ? '' : c.death ? '魂' : c.end || c.start ? '时' : c.aura || c.onSpell || c.onTrap || c.onThunder ? '环' : '';
    const zz = m.side === 0 && m.sick && !m.kw.charge && !m.kw.rush && G.cur === 0;
    const nw = !SEEN.has(m.uid);
    return `<button class="qt${nw ? ' new' : ''}${m.kw.taunt ? ' tau' : ''}${can ? ' can' : ''}${tg ? ' tg' : ''}${sel ? ' sel' : ''}${m.st.frz || m.st.stun ? ' zz' : ''}${m.sil ? ' sil' : ''}" data-q="m" data-u="${m.uid}">${m.kw.taunt ? `<img class="qtau" src="${BOART.tauntRing()}" alt="">` : ''}<img class="qta" src="${BOART.minion(m.cid, m.side)}" alt="${QD.nameOf(m.cid)}">${m.kw.shield ? '<i class="qshd"></i>' : ''}${m.st.frz ? '<i class="qfrz"></i>' : ''}${m.st.stun ? '<i class="qstun">晕</i>' : ''}${tags ? `<i class="qtag">${tags}</i>` : ''}${m.st.burn ? `<i class="qbn">${m.st.burn}</i>` : ''}${m.st.psn ? `<i class="qps">${m.st.psn}</i>` : ''}${m.st.brk ? '<i class="qbk2">破</i>' : ''}${trig ? `<i class="qtr">${trig}</i>` : ''}${zz ? '<i class="qzz">z<small>z</small></i>' : ''}<b class="a${a > c.atk ? ' up' : a < c.atk ? ' dn' : ''}">${a}</b><b class="h${m.hp < m.maxhp ? ' hurt' : m.maxhp > c.hp ? ' up' : ''}">${m.hp}</b></button>`;
  }
  function rowHTML(s) {
    const B = G.P[s].board.filter(m => m.hp > 0);
    if (s === 0 && SEL && SEL.kind === 'place' && !SEL.drag) { const gap = p => `<button class="qgap" data-q="gap" data-p="${p}"></button>`; return gap(0) + B.map((m, i) => tokHTML(m) + gap(i + 1)).join(''); }
    return B.map(tokHTML).join('');
  }
  function handHTML() {
    const P = G.P[0], n = P.hand.length, cw = LAY.hw, span = Math.min(LAY.PW * .62, Math.max(cw, n * cw * .74)), step = n > 1 ? (span - cw) / (n - 1) : 0, x0 = LAY.cx - span / 2;
    return P.hand.map((k, i) => { const c = C(k), ok = G.cur === 0 && !BUSY && QD.canPlay(G, i), sel = SEL && SEL.i === i && !SEL.drag, t = n > 1 ? i / (n - 1) - .5 : 0, rot = sel ? 0 : t * Math.min(16, 4 * n), dy = Math.round(t * t * 18 + (sel ? -LAY.HV * .38 : 0));
      return cardHTML(k, cw, { tag: 'button', cls: `${ok ? ' ok' : ''}${sel ? ' sel' : ''}${SEL && SEL.drag && SEL.i === i ? ' gone' : ''}${c.lian && P.played > 0 && ok ? ' lian' : ''}`, attrs: `data-q="card" data-i="${i}"`, cost: QD.costOf(G, 0, k), style: `;left:${Math.round(x0 + i * step)}px;top:${LAY.H - LAY.HV + dy}px;transform:rotate(${rot.toFixed(1)}deg);z-index:${sel ? 30 : 10 + i}` }); }).join('');
  }
  const heroFan = s => { const P = G.P[s]; return BOART.hero(P.hero, LAY.HD, P.cls === 'boss'); };
  function heroZone(s) {
    const P = G.P[s], pw = QD.powerOf(P), my = s === 0 && G.cur === 0 && !BUSY && G.over == null && !G.mull, tg = SEL && isTg({ hero: s }), hatk = s === 0 && my && QD.canHeroAttack(G);
    const atk = QD.heroAtk(P), at = QD.awAt(G, s), left = at - (P.turns || 0), awOk = s === G.cur && QD.canUlt(G) && my, pct = P.aw ? 100 : Math.min(100, Math.round((P.turns || 0) / Math.max(1, at) * 100));
    const wp = P.weapon ? `<button class="qwp" data-q="hero" data-s="${s}"><img src="${imgOf(P.weapon.cid)}" alt=""><b class="a">${P.weapon.atk}</b><b class="d">${P.weapon.dur}</b></button>` : '';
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
    const r = Math.max(1, Math.ceil(G.t / 2)), nH = Math.max(0, Math.min(6, Math.floor((STH - 190) / 44)));
    const hs = HIST.slice(-nH).map((h, i, A) => { const j = HIST.length - A.length + i; return `<button class="qhi${h.s ? ' foe' : ''}" data-q="hist" data-i="${j}">${h.cid ? `<img src="${C(h.cid).kind === 'm' ? BOART.minion(h.cid, 0) : imgOf(h.cid)}" alt="">` : `<b>${(h.n || '').slice(0, 1)}</b>`}</button>`; }).join('');
    return `<div class="qleft"><button class="qquit" data-q="quit">认输</button><div class="qturn"><small>第</small><b>${cnum(r)}</b><small>回合</small></div><div class="qhist">${hs}</div></div>`;
  }
  const TIPS = { place: '点亮着的空当放下去（或者直接拖上去）', tg: '点一个红圈的目标（或者拖过去）', placeTg: '再点一个红圈的目标', atk: '点一个红圈的去打（或者拖过去）', pw: '点一个红圈的目标', cast: '再点一下这张牌打出（或者拖到场上）' };
  // 左边放大：点了牌、随从、主将、地利、战报
  function zoomHTML() {
    const zw = Math.round(Math.min(STH * .5, 150)), side = `left:${LAY.LM + 8}px`;
    if (SEL && SEL.i != null && !SEL.drag) { const k = G.P[0].hand[SEL.i]; if (!k) return '';
      return `<div class="qzoom" style="${side}">${cardHTML(k, zw, { cost: QD.costOf(G, 0, k) })}<p class="qzs tip">${TIPS[SEL.kind] || ''}</p></div>`; }
    if (SEL && SEL.kind === 'pw' && !SEL.drag) { const pw = QD.powerOf(G.P[0]); return `<div class="qzoom" style="${side}"><div class="qhp"><b class="n">主将技「${pw[0]}」</b><p>${pw[3]}</p><p class="tip">${TIPS.pw}</p></div></div>`; }
    if (!INFO || SEL || G.mull) return '';
    if (INFO.field) { const F = QD.FIELD[G.field]; return `<div class="qzoom" data-q="zx" style="${side}"><div class="qhp"><b class="n">地利 · ${F.n}</b><p>${F.d}</p><small>这一章的规矩，两边都吃。</small></div></div>`; }
    if (INFO.hist != null) { const h = HIST[INFO.hist]; if (!h) return ''; if (h.cid) return `<div class="qzoom" data-q="zx" style="${side}">${cardHTML(h.cid, zw)}<p class="qzs">${h.t}</p></div>`; return `<div class="qzoom" data-q="zx" style="${side}"><div class="qhp"><b class="n">${h.n || ''}</b><p>${h.t}</p>${h.d ? `<small>${h.d}</small>` : ''}</div></div>`; }
    if (INFO.hero != null) { const s = INFO.hero, P = G.P[s], pw = QD.powerOf(P), U = QD.ultOf(P), at = QD.awAt(G, s), left = at - (P.turns || 0);
      const aw = U.map(u => `<p class="${P.awn === u[0] ? 'on' : P.aw ? 'off' : ''}"><b>「${u[0]}」</b>${u[1]}</p>`).join('');
      return `<div class="qzoom" data-q="zx" style="${side}"><div class="qhp"><b class="n">${heroName(s)}</b><small>${heroTitle(s)} · ${P.hp} 血${P.armor ? ' · 护甲 ' + P.armor : ''} · 牌堆 ${P.deck.length} · 手牌 ${P.hand.length}</small>
        <p><b>主将技「${pw[0]}」</b><i class="c">${pw[1]} 符力</i>${pw[3]}</p>
        <h5>觉醒 <small>${P.aw ? '已放：' + P.awn : left <= 0 ? '现在就能放（一局一次，二选一）' : `第 ${at} 回合能放（还差 ${left} 回合）`}${!P.aw && P.merit ? ` · 战功 ${P.merit}/4` : ''}</small></h5>${aw}
        ${!P.aw ? '<small>战功：你的随从每打倒对面两只随从，觉醒提前一回合，最早第 4 回合。</small>' : ''}
        ${P.sun ? `<p><b>日 ${P.sun}/9</b>每三个日，法术多打 1。</p>` : ''}${(P.traps || []).length ? `<p><b>扣着 ${P.traps.length} 个伏</b>${s === 0 ? P.traps.map(QD.nameOf).join('、') : '对面做了某件事才会翻开。'}</p>` : ''}${P.weapon ? `<p><b>${QD.nameOf(P.weapon.cid)}</b>兵刃 ${P.weapon.atk} 攻，还能打 ${P.weapon.dur} 下。${C(P.weapon.cid).txt || ''}</p>` : ''}</div></div>`; }
    const c = C(INFO.k), m = INFO.u && QD.byUid(G, INFO.u);
    const sts = m ? Object.keys(STN).filter(k => m.st[k]).map(k => STN[k][0] + (k === 'burn' || k === 'psn' ? ' ' + m.st[k] + ' 层' : '')).join('、') : '';
    return `<div class="qzoom" data-q="zx" style="${side}">${cardHTML(INFO.k, zw)}${m ? `<p class="qzs">现在 ${QD.atkOf(G, m)} 攻 ${m.hp} 血${sts ? ' · ' + sts : ''}${m.sil ? ' · 被沉默' : ''}</p>` : ''}</div>`;
  }
  // 觉醒：二选一
  function awPickHTML() {
    if (!SEL || SEL.kind !== 'aw') return ''; const P = G.P[0], U = QD.ultOf(P);
    return `<div class="qawp"><b class="qawt">觉醒 · 二选一<small>一局只有这一次</small></b><div>${U.map((u, i) => `<button class="qawo" data-q="awpick" data-i="${i}"><b>${u[0]}</b><p>${u[1]}</p></button>`).join('')}</div><button class="qawx" data-q="awno">先不放</button></div>`;
  }
  // 拖着的时候不整页重画，只把能打的目标圈出来
  function markTargets() { document.querySelectorAll('#qd .tg').forEach(x => x.classList.remove('tg')); for (const t of targetsNow()) { const el = t.hero != null ? elOfH(t.hero) : elOfU(t.u); if (el) el.classList.add('tg'); } }
  function draw() {
    if (!G || VIEW !== 'battle') return; stage();
    const my = G.cur === 0 && !BUSY && G.over == null && !G.mull, hasMove = my && QD.legal(G).length > 0;
    const th = MODE && MODE.kind === 'adv' ? BOART.themeOf(QD.ADV[MODE.ci].ci) : 'spring';
    const mk = [STW, STH, th].join(), sg = $q('.qds'); sg.classList.add('qbat');
    if (!sg.querySelector('.qdyn') || sg.dataset.mk !== mk) { sg.dataset.mk = mk;
      const L = LAY, sc = BOART.scroll(L.PW, L.PH, { y1: L.y1 - L.TB, y2: L.y2 - L.TB, mh: L.mh }, th);
      sg.innerHTML = `<div class="qmat"><img class="qmount" src="${BOART.mount(STW, STH, L)}" alt=""><img class="qscroll" src="${sc}" alt=""></div><div class="qdyn"></div><div class="qov"></div>`; }
    if (typeof SPART !== 'undefined' && SPART.back && !sg.style.getPropertyValue('--back')) sg.style.setProperty('--back', `url(${SPART.back()})`);
    const F = G.field != null ? QD.FIELD[G.field] : null, fh = G.P[1].hand.length;
    const sealSrc = BOART.seal('结束回合', LAY.E, '#b3301f', -.05);
    sg.querySelector('.qdyn').innerHTML = `${leftHTML()}
      ${fh ? `<div class="qfh">${Array.from({ length: fh }, (_, i) => `<i style="left:${i * Math.min(13, 70 / fh)}px;transform:rotate(${((i - (fh - 1) / 2) * -4).toFixed(1)}deg)"></i>`).join('')}</div>` : ''}
      ${F ? `<button class="qfld" data-q="field"><i>地利</i>${F.n}</button>` : ''}
      ${heroZone(1)}
      <div class="qrow foe">${rowHTML(1)}</div>
      <div class="qrow me">${rowHTML(0)}</div>
      ${heroZone(0)}
      <div class="qhand">${handHTML()}</div>
      <span class="qpile foe" title="对面牌堆"><i></i><i></i><b>${G.P[1].deck.length}</b></span>${manaHTML(1)}
      <button class="qend${my && !hasMove ? ' hot' : ''}${my ? '' : ' wait'}" data-q="end" ${my ? '' : 'disabled'}><img src="${sealSrc}" alt="结束回合"><small>${G.over != null ? '结束' : my ? '' : G.mull ? '换牌中' : '对面回合'}</small></button>
      ${manaHTML(0)}<span class="qpile me" title="你的牌堆"><i></i><i></i><b>${G.P[0].deck.length}</b></span>
      ${zoomHTML()}${awPickHTML()}<div class="qfx">${RES}</div>${G.mull && MUL ? mullHTML() : ''}`;
    for (const P of G.P) for (const m of P.board) SEEN.add(m.uid);
  }
  /* ---------- 动画 ---------- */
  const elOfU = u => u == null ? null : $q(`[data-u="${u}"]`);
  const elOfH = s => $q(`.qhero[data-s="${s}"]`);
  const elOf = e => e.hero != null && e.u == null ? elOfH(e.hero) : elOfU(e.u);
  // 数字：打掉的血（白字黑边）、回血（绿）、加成（金）、状态（一个毛笔字）
  function num(el, txt, kind = 'dmg', big) { const p = at(el), fx = $q('.qfx'); if (!p || !fx) return; const d = document.createElement('div'); d.className = 'qnum ' + kind + (big ? ' big' : ''); d.style.cssText = `left:${p.x}px;top:${p.y}px`; d.textContent = txt; fx.appendChild(d); setTimeout(() => d.remove(), 950); }
  // 溅：打中是一团朱砂，法术是石青，倒下是墨
  function splat(el, col, sz = 1) { const p = at(el), fx = $q('.qfx'); if (!p || !fx) return; const d = document.createElement('img'); d.className = 'qspl'; d.src = BOART.splash(col, 60 + Math.floor(Math.random() * 6)); d.style.cssText = `left:${p.x}px;top:${p.y}px;--z:${sz}`; fx.appendChild(d); setTimeout(() => d.remove(), 650); }
  function smoke(el) { const p = at(el), fx = $q('.qfx'); if (!p || !fx) return; const d = document.createElement('div'); d.className = 'qsmk'; d.style.cssText = `left:${p.x}px;top:${p.y}px`; fx.appendChild(d); setTimeout(() => d.remove(), 900); }
  function banner(t, sub) { const fx = $q('.qfx'); if (!fx) return; const d = document.createElement('div'); d.className = 'qban'; d.innerHTML = `<img src="${BOART.swash(360, 70, 'rgba(20,14,10,.86)')}" alt=""><b>${t}</b>${sub ? `<small>${sub}</small>` : ''}`; fx.appendChild(d); setTimeout(() => d.remove(), 1150); }
  // 觉醒：整屏写两个大字，按一方主将的印
  function awFx(e) { const fx = $q('.qfx'); if (!fx) return; const d = document.createElement('div'); d.className = 'qawk' + (e.s ? ' foe' : ''); const n = e.n || '';
    d.innerHTML = `<i class="wash"></i><div><img class="sw" src="${BOART.swash(420, 120, 'rgba(176,40,22,.82)')}" alt=""><b class="n${n.length > 2 ? ' l' : ''}">${n}</b><img class="sl" src="${BOART.seal(heroName(e.s).slice(0, 2), 56, '#b3301f', .08)}" alt=""></div><small>${e.s ? '对面觉醒' : '觉醒'}${e.d ? ' · ' + e.d : ''}</small>`; fx.appendChild(d); setTimeout(() => d.remove(), 1500); }
  // 对面出牌：牌在左边亮一下
  function show(k, txt) { const fx = $q('.qfx'); if (!fx) return; const d = document.createElement('div'); d.className = 'qshow'; d.style.left = (LAY.LM + 10) + 'px'; d.innerHTML = cardHTML(k, Math.round(Math.min(STH * .46, 140))) + (txt ? `<small>${txt}</small>` : ''); fx.appendChild(d); setTimeout(() => d.remove(), 1000); }
  // 法术、主将技打出去：一笔墨痕从出手的一边画到目标
  function stroke(from, to, col, cb) { const fx = $q('.qfx'); if (!fx || !from || !to) { cb && cb(); return; } const mx = (from.x + to.x) / 2 + (to.y - from.y) * .18, my = (from.y + to.y) / 2 - Math.abs(to.x - from.x) * .12, len = Math.hypot(to.x - from.x, to.y - from.y) * 1.15 + 20;
    const d = document.createElement('div'); d.className = 'qstk'; d.innerHTML = `<svg width="${STW}" height="${STH}"><path d="M${from.x},${from.y} Q${mx},${my} ${to.x},${to.y}" stroke="rgba(28,20,14,.55)" stroke-width="9" style="--L:${len}"/><path d="M${from.x},${from.y} Q${mx},${my} ${to.x},${to.y}" stroke="${col}" stroke-width="5" style="--L:${len}"/></svg>`; fx.appendChild(d); setTimeout(() => { d.classList.add('out'); cb && cb(); }, 300); setTimeout(() => d.remove(), 650); }
  function fx1(e) { if (e.kind === 'm') return; const t = e.tu != null ? elOfU(e.tu) : e.th != null ? elOfH(e.th) : null; if (!t) return; const from = e.s === 0 ? { x: LAY.cx, y: LAY.H - LAY.HV } : { x: LAY.cx, y: LAY.yE + LAY.HD / 2 };
    stroke(from, at(t), e.s === 0 ? '#2f6e88' : '#9a2a1a', () => splat(t, 'rgba(47,110,136,.75)', .8)); }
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
    if (it) { HIST.push(it); if (HIST.length > 12) HIST.shift(); }
  }
  async function playEv(evs) {
    for (const e of evs) hist(e);
    const SF = { play: 'flip', die: 'die', heal: 'heal', ult: 'ult', pw: 'combo', thunder: 'crit', trapOn: 'combo', sunhit: 'hit', tick: 'burn' };
    for (const e of evs) {
      if (!G) return;
      if (typeof SND !== 'undefined' && SF[e.e] && !(e.e === 'tick' && e.k === 'psn')) SND.play(SF[e.e]);
      if (e.e === 'play' && e.s === 1) { show(e.cid, ''); await sleep(380); fx1(e); await sleep(520); draw(); }
      else if (e.e === 'atk') { const a = e.u != null ? elOfU(e.u) : elOfH(e.hero), t = e.tu != null ? elOfU(e.tu) : elOfH(e.th); if (e.s === 1 && a && t) { const ov = $q('.qov'); if (ov) { const d = document.createElement('div'); d.className = 'qarw'; d.innerHTML = arrowSVG(at(a), at(t), 1); ov.appendChild(d); await sleep(330); d.remove(); } } const pa = at(a), pt = at(t); if (a && pa && pt) { a.style.transition = 'transform .15s cubic-bezier(.5,0,.8,.4)'; a.style.zIndex = 25; const dx = (pt.x - pa.x) * .72, dy = (pt.y - pa.y) * .72; a.style.transform = `translate(${dx}px,${dy}px) scale(1.06)`; await sleep(160); splat(t, 'rgba(176,40,22,.85)'); typeof SND !== 'undefined' && SND.play('hit'); a.style.transition = 'transform .2s'; a.style.transform = ''; await sleep(150); a.style.zIndex = ''; } }
      else if (e.e === 'hit') { const el = elOf(e); if (el) { if (e.v > 0 || e.kill) { num(el, e.kill && !e.v ? '倒' : '-' + e.v, 'dmg', e.v >= 5); if (e.sp) splat(el, 'rgba(47,110,136,.7)', .7); el.classList.add('kick'); setTimeout(() => el.classList.remove('kick'), 260); } else num(el, '挡', 'st'); } await sleep(140); }
      else if (e.e === 'heal') { num(elOf(e), '+' + e.v, 'heal'); flash(elOf(e), 'up'); await sleep(110); }
      else if (e.e === 'shield') { num(elOfU(e.u), '护', 'st'); await sleep(110); }
      else if (e.e === 'die') { const el = elOfU(e.u); if (el) { smoke(el); el.classList.add('dying'); } await sleep(260); }
      else if (e.e === 'buff' && (e.a > 0 || e.h > 0)) { num(elOfU(e.u), e.h ? `+${e.a}/+${e.h}` : `+${e.a}`, 'buff'); const el = elOfU(e.u); if (el) flash(el, 'up'); await sleep(90); }
      else if (e.e === 'tick') { const el = elOfU(e.u); if (el) flash(el, e.k === 'psn' ? 'psn' : 'burn'); await sleep(90); }
      else if (e.e === 'play' && e.s === 0 && e.kind !== 'm') { fx1(e); await sleep(420); }
      else if (e.e === 'sun') { if (e.v) num(elOfH(e.s), '日 ' + e.v, 'buff'); await sleep(70); if (e.s === 0 || G.P[e.s].cls === 'ri' || G.P[e.s].sun) draw(); }
      else if (e.e === 'sunhit') { flash(e.u != null ? elOfU(e.u) : elOfH(e.hero), G.P[e.s].cls === 'she' ? 'arw' : 'sun'); await sleep(170); }
      else if (e.e === 'trap') { draw(); await sleep(120); }
      else if (e.e === 'trapOn') { show(e.cid, '伏翻开了：' + C(e.cid).txt.replace(/^伏：/, '')); await sleep(950); draw(); }
      else if (e.e === 'transform') { draw(); num(elOfU(e.u), '变', 'st'); await sleep(200); }
      else if (e.e === 'st' && e.k === 'psn') { num(elOf(e), '疫', 'st psn'); await sleep(60); }
      else if (e.e === 'thunder') { bolt(e.u != null ? elOfU(e.u) : elOfH(e.hero)); await sleep(220); }
      else if (e.e === 'quake') { quake(); banner('天倾', '不周之山：所有随从各打 1'); await sleep(500); }
      else if (e.e === 'pw') { const from = elOfH(e.s), t = e.tu != null ? elOfU(e.tu) : e.th != null ? elOfH(e.th) : null; if (e.s) banner(e.n, '对面的主将技'); if (t && from) { stroke(at(from), at(t), e.s ? '#9a2a1a' : '#2f6e88'); await sleep(300); } else await sleep(e.s ? 420 : 200); }
      else if (e.e === 'ult') { draw(); awFx(e); await sleep(1250); }
      else if (e.e === 'merit') { const h = elOfH(e.s); if (h) num(h, '战功', 'buff'); if (e.s === 0) draw(); await sleep(120); }
      else if (e.e === 'awDelay') { const h = elOfH(e.s); if (h) num(h, '觉醒推迟', 'st'); draw(); await sleep(200); }
      else if (e.e === 'armor') { num(elOfH(e.s), '甲 ' + e.v, 'buff'); await sleep(90); }
      else if (e.e === 'st' && e.k === 'burn') { num(elOf(e), '灼', 'st burn'); await sleep(60); }
      else if (e.e === 'st' && (e.k === 'frz' || e.k === 'stun')) { num(elOf(e), e.k === 'frz' ? '冰' : '晕', 'st ' + e.k); await sleep(60); }
      else if (e.e === 'summon' || e.e === 'weapon' || e.e === 'charm' || e.e === 'bounce' || e.e === 'reborn') { draw(); await sleep(140); }
      else if (e.e === 'turn' && e.s === 0) { draw(); banner('你的回合'); await sleep(520); }
    }
  }
  async function step(a) {
    if (!G || BUSY) return; BUSY = true; SEL = null; G.ev = []; QD.act(G, a); const evs = G.ev; G.ev = [];
    await playEv(evs); BUSY = false; SEL = null; if (G) draw(); if (G && G.over != null) finish();
  }
  async function aiTurn() {
    await sleep(500);
    for (let k = 0; k < 40 && G && G.cur === 1 && G.over == null; k++) { const a = QD.aiStep(G); await step(a); if (a.t === 'end') break; await sleep(260); }
    if (G && G.over != null) finish();
  }
  function finish() {
    if (ENDED || !G) return; ENDED = true; const s = st(), win = G.over === 0, cls = G.P[0].cls; let rew = ''; typeof SND !== 'undefined' && SND.play(win ? 'win' : 'lose');
    if (MODE.kind !== 'puzzle') { s.xp[cls] = (s.xp[cls] || 0) + (win ? 3 : 1); if (win) s.win++; else s.lose++; }
    if (MODE.kind === 'puzzle') { s.puz = s.puz || {}; if (win && !s.puz[MODE.i]) { s.puz[MODE.i] = 1; S.yu += 80; S.hun += 10; rew = '第一次解出：玉屑 80、兽魂 10'; } else if (!win) rew = '没打死。再想想：' + QD.PUZ[MODE.i].tip; }
    else if (MODE.kind === 'arena') { const A = s.arena; if (win) A.w++; else A.l++;
      if (A.w >= 7 || A.l >= 3) { const fu = A.w >= 7 ? 3 : A.w >= 5 ? 1 : 0; S.hun += 10 * A.w; S.yu += 40 * A.w; S.fu += fu; rew = `竞技结束：${A.w} 胜 ${A.l} 负。兽魂 ${10 * A.w}、玉屑 ${40 * A.w}${fu ? '、灵符 ' + fu : ''}`; s.arena = null; }
      else rew = `竞技：${A.w} 胜 ${A.l} 负`; }
    else if (MODE.kind === 'ladder') { const R = rk(), r0 = R.r;
      if (win) { if (R.r === 0) R.st = 0; else if (R.st < 3) R.st++; else { R.r--; R.st = 1; } }
      else if (R.r > 0) { if (R.st > 0) R.st--; else if (![10, 7, 4].includes(R.r)) { R.r++; R.st = 2; } }
      if (R.r < r0) { const y = 30 * (11 - R.r); S.yu += y; if (R.r < R.best) { R.best = R.r; S.hun += 20; } rew = `升到${rkName(R.r)}！玉屑 ${y}`; } else rew = `天梯：${rkName(R.r)} ${R.r ? '★'.repeat(R.st) + '☆'.repeat(3 - R.st) : ''}${R.r > r0 ? '（掉了一品）' : ''}`; }
    else if (MODE.kind === 'brawl') { if (win && s.bday !== S.day) { s.bday = S.day; S.hun += 30; S.yu += 150; rew = '乱斗今天首胜：兽魂 30、玉屑 150'; } }
    else if (MODE.kind === 'adv') {
      const i = MODE.ci, R = QD.ADVREW[i];
      if (win) { const k = QD.ADV[i].boss; s.boss[k] = 1; if (i === s.adv) { s.adv++; S.fu += R[0]; S.hun += R[1]; S.yu += R[2]; rew = `首通：灵符 ${R[0]}、兽魂 ${R[1]}、玉屑 ${R[2]}`; } }
    } else if (win && MODE.kind === 'spar') { if (s.day !== S.day) { s.day = S.day; s.dw = 0; } if (s.dw < 3) { s.dw++; S.hun += 20; S.yu += 100; rew = `今天第 ${s.dw} 场：兽魂 20、玉屑 100`; } }
    if (MODE.kind !== 'puzzle') { const qr = questTick(win); if (qr) rew += (rew ? '<br>' : '') + qr; }
    save3(); renderTop && renderTop();
    const lv = lvOf(cls), fx = $q('.qfx'); if (!fx) return;
    fx.innerHTML = RES = `<div class="qres"><img class="big" src="${BOART.seal(win ? '胜' : '负', 96, win ? '#b3301f' : '#3a3632', -.08)}" alt="${win ? '胜' : '负'}"><h4>${win ? '赢了' : '输给了'}${heroName(1)}</h4><p>${MODE.kind === 'puzzle' ? '' : `${QD.CLS[cls].n}经验 +${win ? 3 : 1}（${lv} 级）`}${rew ? (MODE.kind === 'puzzle' ? '' : '<br>') + rew : ''}</p><div class="btns"><button class="btn" data-q="back">回去</button><button class="btn red" data-q="again">再来一局</button></div></div>`;
  }

  /* ---------- 组牌（横的） ---------- */
  function openBuild(id) {
    const s = st(), d = id && s.decks.find(x => x.id === id);
    B = d ? { id: d.id, cls: d.cls, n: d.n, cards: d.cards.slice() } : { id: 'd' + Date.now().toString(36), cls: s.cls, n: QD.CLS[s.cls].n + '牌组 ' + (s.decks.filter(x => x.cls === s.cls).length + 1), cards: [] };
    VIEW = 'build'; INFO = null; open(); drawBuild();
  }
  function drawBuild() {
    stage(); const cnt = {}, BCW = Math.round(Math.max(86, Math.min(112, STH * .27))); B.cards.forEach(k => cnt[k] = (cnt[k] || 0) + 1); $q('.qds').style.setProperty('--bcw', BCW + 'px');
    const L = poolFor(B.cls).filter(c => BF.tab === 'all' || (BF.tab === 'cls' ? c.cls === B.cls : c.cls === 'n')).filter(c => BF.cost < 0 || (BF.cost >= 7 ? c.cost >= 7 : c.cost === BF.cost)).filter(c => !BF.tb || c.tribe === BF.tb).sort((a, b) => a.cost - b.cost || (own(b.k).n > 0) - (own(a.k).n > 0) || (a.k < b.k ? -1 : 1));
    const grid = L.map(c => { const o = own(c.k), n = cnt[c.k] || 0, full = n >= o.n; return `<button class="qbc${o.n ? '' : ' lock'}${full && o.n ? ' full' : ''}" data-q="add" data-k="${c.k}">${cardHTML(c.k, BCW)}${o.n ? (n ? `<em>${n}/${o.n}</em>` : '') : `<small>${o.why}</small>`}</button>`; }).join('');
    const list = Object.keys(cnt).sort((a, b) => C(a).cost - C(b).cost || (a < b ? -1 : 1)).map(k => `<button class="qli${C(k).rar === 3 ? ' leg' : ''}" data-q="rm" data-k="${k}"><i>${C(k).cost}</i><span>${QD.nameOf(k)}</span>${cnt[k] > 1 ? `<b>×${cnt[k]}</b>` : ''}</button>`).join('');
    const tabs = [['cls', QD.CLS[B.cls].n], ['n', '公共'], ['all', '全部']].map(([k, n]) => `<button class="hb${BF.tab === k ? ' on' : ''}" data-q="tab" data-k="${k}">${n}</button>`).join('') + [-1, 0, 1, 2, 3, 4, 5, 6, 7].map(c => `<button class="hb cst${BF.cost === c ? ' on' : ''}" data-q="cost" data-k="${c}">${c < 0 ? '全部费' : c >= 7 ? '7+' : c + ' 费'}</button>`).join('') + `<button class="hb${BF.tb ? ' on' : ''}" data-q="tbf">${BF.tb ? BF.tb + '族' : '族群'}</button>`;
    $q('.qds').innerHTML = `<div class="qbg" style="background-image:url(${SCN3.url('chap', 844, 390, { ci: 6, pts: Array.from({ length: 10 }, (_, j) => [.1 + j * .09, .6]) })})"></div>
      <div class="qbl"><div class="seg qbt2">${tabs}</div><div class="qgrid">${grid}</div></div>
      <div class="qbr"><div class="qbh"><img src="${QDART.url(QD.CLS[B.cls].hero, 44)}" alt=""><div><b>${B.n}</b><small>${B.cards.length} / 30 · 职业卡 ${B.cards.filter(k => C(k).cls === B.cls).length}</small></div></div>
        <div class="qlist">${list || '<p class="qhint">点左边的牌加进来；点这里的牌拿出去。同一张最多两张，传说一张。</p>'}</div>
        <div class="qbb">${(QD.COMBO[B.cls] || []).map(([n], i) => `<button class="hb" data-q="tpl" data-i="${i}">照${n}组</button>`).join('')}</div>
        <div class="qbb"><button class="hb" data-q="fill">一键补满</button><button class="hb" data-q="clear">清空</button>${st().decks.some(x => x.id === B.id) ? '<button class="hb" data-q="del">删掉</button>' : ''}</div>
        <div class="qbb"><button class="btn" data-q="bback">返回</button><button class="btn red" data-q="bsave" ${B.cards.length === 30 ? '' : 'disabled'}>${B.cards.length === 30 ? '存好' : `还差 ${30 - B.cards.length} 张`}</button></div></div>
      <div class="qfx"></div>`;
    const gr = $q('.qgrid'); if (gr && BF.y) gr.scrollTop = BF.y;
  }
  function addCard(k) { const n = B.cards.filter(x => x === k).length; if (B.cards.length >= 30) return toast('满 30 张了'); if (!own(k).n) return toast(`还没有：${own(k).why}`); if (n >= own(k).n) return toast(C(k).rar === 3 ? '传说只能带一张' : '同一张最多两张'); B.cards.push(k); }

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
    markTargets(); const src = d.kind === 'card' ? null : d.kind === 'atk' ? (d.u === 'hero' ? elOfH(0) : elOfU(d.u)) : $q('.qpwb[data-s="0"]'); d.from = src ? at(src) : null;
    if (src) src.classList.add('sel');
    const h = d.kind === 'card' ? $q(`.qhand .qc[data-i="${d.i}"]`) : null;
    if (d.kind === 'card' && !(d.c.tgt && d.c.kind !== 'm')) { const g = document.createElement('div'); g.className = 'qgh'; g.innerHTML = cardHTML(G.P[0].hand[d.i], Math.round(LAY.hw * 1.25), { cost: QD.costOf(G, 0, G.P[0].hand[d.i]) }); $q('.qov').appendChild(g); d.g = g; if (h) h.classList.add('gone'); }
    if (d.kind === 'card' && d.c.tgt && d.c.kind !== 'm') { d.from = h ? at(h) : { x: STW / 2, y: STH - 30 }; d.from.y = Math.min(d.from.y, LAY.yh + 10); if (h) h.classList.add('lift'); }
  }
  function slotAt(x) { const L = [...document.querySelectorAll('#qd .qrow.me .qt')]; let p = 0; for (const el of L) if (at(el).x < x) p++; return p; }
  function dragMove(e) {
    const d = DR, p = toStage(e.clientX, e.clientY), ov = $q('.qov'); d.p = p;
    if (d.g) { d.g.style.transform = `translate3d(${p.x}px,${p.y}px,0)`; const up = p.y < LAY.yh - 4; d.g.classList.toggle('up', up);
      if (d.c.kind === 'm') { const row = $q('.qrow.me'), pos = up && G.P[0].board.length < 7 ? slotAt(p.x) : null; if (pos !== d.pos) { row.querySelectorAll('.qgap').forEach(x => x.remove()); if (pos != null) { const L = row.querySelectorAll('.qt'), gap = document.createElement('i'); gap.className = 'qgap hot'; row.insertBefore(gap, L[pos] || null); } d.pos = pos; } } return; }
    const t = tgUnder(e.clientX, e.clientY), ok = t && isTg(t); d.t = ok ? t : null;
    document.querySelectorAll('#qd .hv').forEach(x => x.classList.remove('hv')); if (ok) { const el = t.u != null ? elOfU(t.u) : elOfH(t.hero); if (el) el.classList.add('hv'); }
    let sv = ov.querySelector('.qarw'); if (!sv) { sv = document.createElement('div'); sv.className = 'qarw'; ov.appendChild(sv); } if (d.from) sv.innerHTML = arrowSVG(d.from, p, ok);
  }
  function dragClear() { const ov = $q('.qov'); if (ov) ov.innerHTML = ''; document.querySelectorAll('#qd .hv').forEach(x => x.classList.remove('hv')); }
  function dragEnd(d) {
    dragClear(); SEL = null; if (!d.p) return draw();
    const near = Math.hypot(d.p.x - d.s0.x, d.p.y - d.s0.y) < 46;
    if (near && !(d.kind === 'card' && d.c && d.c.kind === 'm' && d.p.y < LAY.yh - 4 && d.pos != null) && !d.t) { draw(); return d.el && onTap(d.el); }
    if (d.kind === 'card') { const c = d.c, up = d.p.y < LAY.yh - 6;
      if (c.kind === 'm') { if (!up || d.pos == null) return draw(); if (c.tgt && (QD.targetsFor(G, 0, c.tgt) || []).length) { SEL = { kind: 'placeTg', i: d.i, pos: d.pos }; return draw(); } return step({ t: 'play', i: d.i, pos: d.pos }); }
      if (c.tgt) return d.t ? step({ t: 'play', i: d.i, tg: d.t }) : draw();
      return up ? step({ t: 'play', i: d.i }) : draw(); }
    if (d.kind === 'atk') return d.t ? step({ t: 'atk', u: d.u, tg: d.t }) : draw();
    if (d.kind === 'pw') return d.t ? step({ t: 'pw', tg: d.t }) : draw();
  }
  document.addEventListener('pointerdown', e => {
    if (!G || VIEW !== 'battle' || BUSY || G.cur !== 0 || G.over != null || DR) return;
    const el = e.target.closest('#qd [data-q]'); if (!el) return; const k = el.dataset.q; let src = null;
    if (k === 'card') { const i = +el.dataset.i; if (QD.canPlay(G, i)) src = { kind: 'card', i }; }
    else if (k === 'm') { const m = QD.byUid(G, +el.dataset.u); if (m && m.side === 0 && QD.canAttack(G, m)) src = { kind: 'atk', u: m.uid }; }
    else if (k === 'hero' && +el.dataset.s === 0 && QD.canHeroAttack(G)) src = { kind: 'atk', u: 'hero' };
    else if (k === 'pw' && +el.dataset.s === 0 && QD.canPower(G) && QD.powerOf(G.P[0])[2]) src = { kind: 'pw' };
    if (!src) return; DR = Object.assign(src, { x0: e.clientX, y0: e.clientY, s0: toStage(e.clientX, e.clientY), on: false, id: e.pointerId, el });
  });
  document.addEventListener('pointermove', e => { if (!DR || e.pointerId !== DR.id) return; if (!DR.on && Math.hypot(e.clientX - DR.x0, e.clientY - DR.y0) < 15) return; if (!DR.on) dragStart(); dragMove(e); if (e.cancelable) e.preventDefault(); }, { passive: false });
  document.addEventListener('pointerup', e => { if (!DR || e.pointerId !== DR.id) return; const d = DR; DR = null; if (!d.on) return; NOCLICK = Date.now(); dragEnd(d); });
  document.addEventListener('pointercancel', () => { if (DR && DR.on) { DR = null; dragClear(); SEL = null; draw(); } DR = null; });
  // 手机上点一下：pointerup 没拖动就当点（不等 click，click 来了也不重复）
  document.addEventListener('pointerup', e => { if (DR || !G || VIEW !== 'battle') return; const el = e.target.closest && e.target.closest('#qd .qds.qbat [data-q]'); if (!el || e.pointerType === 'mouse') return; NOCLICK = Date.now(); onTap(el); });

  document.addEventListener('click', e => {
    if (Date.now() - NOCLICK < 450 && e.target.closest('#qd .qds.qbat')) return;
    const el = e.target.closest('[data-q]'); if (!el) { if (G && $('#qd.on') && e.target.closest('#qd') && (SEL || INFO)) { SEL = null; INFO = null; draw(); } return; }
    onTap(el);
  });
  function onTap(el) {
    const d = el.dataset, k = d.q, s = st();
    if (k === 'zx') { INFO = null; return draw(); }
    if (k === 'cls') { s.cls = d.k; s.deck = 'starter'; save3(); return render(); }
    if (k === 'deck') { s.deck = d.k; save3(); return render(); }
    if (k === 'lv') { s.lv = +d.k; save3(); return render(); }
    if (k === 'arena') { if (!s.arena) { if (S.yu < 50) return toast('玉屑不够 50'); S.yu -= 50; s.arena = { cls: null, deck: [], w: 0, l: 0 }; save3(); renderTop && renderTop(); } return openArena(); }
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
      else if (k === 'clear') B.cards = [];
      else if (k === 'tpl') { const [n, L] = QD.COMBO[B.cls][+d.i], out = [], miss = new Set(); for (const c of L) { if (out.filter(x => x === c).length < own(c).n) out.push(c); else if (!own(c).n) miss.add(c); } B.cards = autoFill(B.cls, out); B.n = QD.CLS[B.cls].n + '·' + n; toast(miss.size ? `照「${n}」组好了；还没有的 ${miss.size} 种换成了手里的：${[...miss].slice(0, 4).map(QD.nameOf).join('、')}${miss.size > 4 ? '……' : ''}` : `照「${n}」组好了`); }
      else if (k === 'del') { if (el.dataset.sure) { s.decks = s.decks.filter(x => x.id !== B.id); s.deck = 'starter'; save3(); VIEW = 'battle'; B = null; return close(); } el.dataset.sure = 1; el.textContent = '再点删掉'; return; }
      else if (k === 'bback') { VIEW = 'battle'; B = null; return close(); }
      else if (k === 'bsave') { const i = s.decks.findIndex(x => x.id === B.id); const dk = { id: B.id, cls: B.cls, n: B.n, cards: B.cards.slice() }; if (i >= 0) s.decks[i] = dk; else s.decks.push(dk); s.deck = B.id; s.cls = B.cls; save3(); toast('存好了'); VIEW = 'battle'; B = null; return close(); }
      return drawBuild();
    }
    if (!G) return;
    if (k === 'back') return close();
    if (k === 'mul' && MUL) { const i = +d.i; if (MUL.has(i)) MUL.delete(i); else MUL.add(i); INFO = { k: G.P[0].hand[i] }; return draw(); }
    if (k === 'go' && MUL) return go();
    if (G.mull) return;
    if (k === 'again') { const m = MODE; close(); if (m.kind === 'arena' && !st().arena) return; return start(m); }
    if (k === 'quit') { if (el.dataset.sure) { G.over = 1; draw(); return finish(); } el.dataset.sure = 1; el.textContent = '再点认输'; return; }
    if (k === 'hero' && (BUSY || G.cur !== 0 || G.over != null || !SEL || !isTg({ hero: +d.s }))) { if (!(G.cur === 0 && !BUSY && +d.s === 0 && QD.canHeroAttack(G) && !SEL)) { INFO = { hero: +d.s }; SEL = null; return draw(); } }
    if (k === 'pw' && +d.s === 1 || k === 'ult' && +d.s === 1) { INFO = { hero: 1 }; return draw(); }
    if (k === 'sun') { INFO = { hero: +d.s }; return draw(); }
    if (k === 'field') { SEL = null; INFO = INFO && INFO.field ? null : { field: 1 }; return draw(); }
    if (k === 'hist') { SEL = null; INFO = INFO && INFO.hist === +d.i ? null : { hist: +d.i }; return draw(); }
    if (k === 'trapi') { INFO = { k: d.k }; return draw(); }
    if (BUSY || G.cur !== 0 || G.over != null) { if (k === 'm') { const m = QD.byUid(G, +d.u); if (m) { INFO = { k: m.cid, u: m.uid }; draw(); } } return; }
    SND && SND.play && SND.play('tap');
    if (k === 'end' && MODE && MODE.kind === 'puzzle') { G.over = 1; draw(); return finish(); }
    if (k === 'end') { SEL = null; INFO = null; return step({ t: 'end' }).then(() => { if (G && G.cur === 1) aiTurn(); }); }
    if (k === 'card') {
      const i = +d.i, cid = G.P[0].hand[i], c = C(cid); INFO = { k: cid };
      if (SEL && SEL.i === i) { const s0 = SEL; SEL = null; if (s0.kind === 'cast' && QD.canPlay(G, i)) return step({ t: 'play', i }); return draw(); }
      if (!QD.canPlay(G, i)) { SEL = null; return draw(); }
      SEL = c.kind === 'm' ? { kind: 'place', i } : c.tgt ? { kind: 'tg', i } : { kind: 'cast', i }; return draw();
    }
    if (k === 'gap' && SEL && SEL.kind === 'place') { const i = SEL.i, c = C(G.P[0].hand[i]), pos = +d.p; if (c.tgt && (QD.targetsFor(G, 0, c.tgt) || []).length) { SEL = { kind: 'placeTg', i, pos }; return draw(); } SEL = null; return step({ t: 'play', i, pos }); }
    if (k === 'pw') { INFO = { hero: 0 }; if (!QD.canPower(G)) { SEL = null; return draw(); } const pw = QD.powerOf(G.P[0]); if (SEL && SEL.kind === 'pw') { SEL = null; return draw(); } if (pw[2]) { SEL = { kind: 'pw' }; return draw(); } return step({ t: 'pw' }); }
    if (k === 'ult') { if (QD.canUlt(G)) { INFO = null; SEL = SEL && SEL.kind === 'aw' ? null : { kind: 'aw' }; return draw(); } INFO = { hero: 0 }; SEL = null; return draw(); }
    if (k === 'awpick' && SEL && SEL.kind === 'aw') { SEL = null; return step({ t: 'ult', i: +d.i }); }
    if (k === 'awno') { SEL = null; return draw(); }
    const tgt = k === 'm' ? { u: +d.u } : k === 'hero' ? { hero: +d.s } : null; if (!tgt) return;
    if (SEL && SEL.kind !== 'place' && SEL.kind !== 'cast' && isTg(tgt)) { const s0 = SEL; SEL = null;
      if (s0.kind === 'atk') return step({ t: 'atk', u: s0.u, tg: tgt }); if (s0.kind === 'tg') return step({ t: 'play', i: s0.i, tg: tgt }); if (s0.kind === 'placeTg') return step({ t: 'play', i: s0.i, pos: s0.pos, tg: tgt }); if (s0.kind === 'pw') return step({ t: 'pw', tg: tgt }); }
    if (k === 'hero') { if (+d.s === 0 && QD.canHeroAttack(G)) { INFO = { hero: 0 }; SEL = SEL && SEL.kind === 'atk' && SEL.u === 'hero' ? null : { kind: 'atk', u: 'hero' }; return draw(); } INFO = { hero: +d.s }; SEL = null; return draw(); }
    if (k === 'm') { const m = QD.byUid(G, +d.u); if (!m) return; INFO = { k: m.cid, u: m.uid }; if (SEL && SEL.kind === 'atk' && SEL.u === m.uid) SEL = null; else if (m.side === 0 && QD.canAttack(G, m)) SEL = { kind: 'atk', u: m.uid }; else if (!SEL || SEL.kind !== 'placeTg') SEL = null; return draw(); }
  }
  addEventListener('resize', () => { if (!$('#qd.on')) return; if (VIEW === 'build' && B) drawBuild(); else if (VIEW === 'arena') drawArena(); else if (G) draw(); });

  return { page, start, close, get G() { return G; }, step, draw, own, autoFill, openBuild };
})();
