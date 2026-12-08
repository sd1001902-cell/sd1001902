/* ================= 契斗的界面：挑战里的入口页、选主将和牌组、对战画面 =================
   对战画面照样图：上面对面主将（血、符力、手牌背面），中间两边各两排三格（前排靠中间），下面我方主将、主将技、大招圈、符力、结束回合，最底下一把手牌扇开。
   点一张手牌：随从就亮出能放的空格，要选目标的法术亮出能选的；点自己能动的随从：亮出能打的目标（红框）；点了再点同一个是放下。点谁都在手牌上面那条写说明。
   每一步做完把 G.ev 一条条演：冲过去撞、冒数字、倒下淡掉、日从天上砸、法术放大亮一下；演完照状态整个重画一遍。电脑那边一步一停。 */
const DUELUI = (() => {
  let G = null, CI = 0, SEL = null, BUSY = false, PICK = { hero: null, deck: 'starter' }, INFO = null, ENDED = false;
  const D = () => DUEL, $d = s => document.querySelector('#duel ' + s);
  const art = cid => { const c = DUEL.C[cid]; return c.art || c.k; };
  const cname = cid => { const c = DUEL.C[cid]; return c.n || (BK[art(cid)] || {}).n || cid; };
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const KWN = [['taunt', '盾', '#8a6a2a'], ['shield', '护', '#c9a24b'], ['rush', '袭', '#5b3f86'], ['ranged', '射', '#1f6480'], ['wind', '风', '#3f9a78'], ['triple', '三', '#1f6480']];
  const STN = { burn: ['灼', '#e0672c'], du: ['鸩', '#8a4ab0'], psn: ['疫', '#7a9a3a'], frz: ['冰', '#4b9fbd'], stun: ['晕', '#d8b23a'], brk: ['破', '#b08a4a'] };
  const REW = [[3, 30, 150], [4, 40, 200], [5, 50, 250], [6, 60, 300], [8, 80, 400]];
  const st0 = () => { if (!S.duel) S.duel = { adv: 0, win: 0, lose: 0 }; return S.duel; };

  /* ---------------- 挑战里的入口页 ---------------- */
  function page() {
    const d = st0(), rows = DUEL.ADV.map(A => { const ok = A.ci <= d.adv, done = A.ci < d.adv, R = REW[A.ci], H = DUEL.H[A.boss];
      return `<div class="dav${ok ? '' : ' no'}"><img src="${tokenURL3(A.boss, 1)}" alt=""><div><b>${CH3[A.ci].n} · ${H.n}</b><small>${H.hp} 血 · 主将技「${H.pw[0]}」${H.pw[3]}</small><small class="drw">${done ? '已过' : `首通：灵符 ${R[0]}　兽魂 ${R[1]}　玉屑 ${R[2]}`}</small></div><button class="btn${ok && !done ? ' red' : ''}" data-d="adv" data-i="${A.ci}" ${ok ? '' : 'disabled'}>${done ? '再打' : ok ? '挑战' : '未开'}</button></div>`; }).join('');
    return `${chBan('duel', '契斗', '炉石那样的卡牌对战', `${d.adv}<s>/5</s>`)}
      <div class="h1" style="font-size:19px">山海冒险 <small>各章首领带着那一章的妖物</small></div><div class="davs">${rows}</div>
      <div class="tip">怎么打：双方各 25 血，牌组 20 张，每回合抽一张、符力加一。场上两排三格，前排挡着后排：近身的只能打对面前排，前排空了才能打后排。射什么都能打、对面不还手；袭下场就能动；盾要先打。主将技每回合一次；怒气满了放一次大招。</div>`;
  }
  // 选主将和牌组
  function openPick(ci) {
    CI = ci; st0(); if (!PICK.hero) PICK.hero = DUEL.HEROES.find(h => S.own[h]) || 'zhurong';
    const own = h => !!S.own[h], my = DUEL.myDeck(PICK.hero, S.own), myOk = my.filter(c => DUEL.C[c].kind === 'm').length >= 10;
    if (PICK.deck === 'mine' && !myOk) PICK.deck = 'starter';
    const deck = PICK.deck === 'mine' ? my : DUEL.STARTER[PICK.hero], H = DUEL.H[PICK.hero];
    const cnt = {}; for (const c of deck) cnt[c] = (cnt[c] || 0) + 1;
    const list = Object.keys(cnt).sort((a, b) => DUEL.C[a].cost - DUEL.C[b].cost).map(c => `<span class="dch${DUEL.C[c].kind === 's' ? ' sp' : ''}"><i>${DUEL.C[c].cost}</i>${cname(c)}${cnt[c] > 1 ? ' ×' + cnt[c] : ''}</span>`).join('');
    $('#sheet').innerHTML = `<div class="sh"><div class="bd" style="padding-top:14px"><div class="h1">选主将 <small>对 ${CH3[ci].n} · ${DUEL.H[DUEL.ADV[ci].boss].n}</small></div>
      <div class="dhs">${DUEL.HEROES.map(h => `<button class="dh${h === PICK.hero ? ' on' : ''}" data-d="hero" data-k="${h}"><img src="${cardURL3(h)}" alt="${BK[h].n}"><small>${BK[h].n}</small></button>`).join('')}</div>
      <div class="dpw"><b>主将技「${H.pw[0]}」${H.pw[1]} 符力</b>${H.pw[3]}<br><b>大招「${H.ult[0]}」</b>${H.ult[1]}</div>
      <div class="seg dsg"><button class="hb${PICK.deck === 'starter' ? ' on' : ''}" data-d="deck" data-k="starter">入门牌组</button><button class="hb${PICK.deck === 'mine' ? ' on' : ''}" data-d="deck" data-k="mine" ${myOk ? '' : 'disabled'}>我的牌组${myOk ? '' : '（式神不够）'}</button></div>
      <div class="tip" style="margin:4px 0 6px">${PICK.deck === 'mine' ? '照你手里有的式神自动配：这一套的队友先放，凡品、灵品两张，仙品、神品一张，剩下的拿法术补。' : '照这一套流派配好的，不用凑卡。'}</div>
      <div class="dck">${list}</div></div>
      <div class="acts" style="position:absolute;left:12px;right:12px;bottom:calc(10px + env(safe-area-inset-bottom))"><button class="btn" data-a="close">算了</button><button class="btn red" data-d="go">开打</button></div></div>`;
    $('#sheet').classList.add('on');
  }

  /* ---------------- 对战画面 ---------------- */
  function start() {
    const deck = PICK.deck === 'mine' ? DUEL.myDeck(PICK.hero, S.own) : DUEL.STARTER[PICK.hero], A = DUEL.ADV[CI];
    G = DUEL.newGame({ heroes: [PICK.hero, A.boss], decks: [deck, DUEL.bossDeck(CI)], seed: (Date.now() & 0xffffff) + 1, first: Math.random() < .5 ? 0 : 1, ai: [0, 1] });
    G.ev = []; SEL = null; INFO = null; BUSY = false; ENDED = false; closeSheet();
    const el = $('#duel'); el.classList.add('on'); el.style.setProperty('--bg', `url(${SCN3.url('chap', 390, 844, { ci: CI, pts: Array.from({ length: 10 }, (_, j) => [.5, .9 - j * .078]) })})`);
    MUS = 'boss'; tune && tune(); draw(); if (G.cur === 1) aiTurn(); else banner('你先手');
  }
  function sizes() { const h = innerHeight, cw = Math.max(46, Math.min(74, Math.floor((h - 318) / 6.3))); document.querySelector('#duel').style.setProperty('--cw', cw + 'px'); return cw; }
  const minHTML = (m, side, cls = '') => { const c = DUEL.C[m.cid], kw = KWN.filter(([k]) => m.kw[k]).map(([, t, b]) => `<i style="background:${b}">${t}</i>`).join(''), st = Object.keys(STN).filter(k => m.st[k]).map(k => `<i style="background:${STN[k][1]}">${STN[k][0]}${m.st[k] > 1 ? m.st[k] : ''}</i>`).join('');
    return `<button class="dq${cls}" data-d="m" data-u="${m.uid}"><img src="${cardURL3(art(m.cid))}" alt="${cname(m.cid)}"><span class="kw">${kw}</span><span class="st">${st}</span><b class="a${m.atk > c.atk ? ' up' : m.atk < c.atk ? ' dn' : ''}">${m.atk}</b><b class="h${m.hp < m.maxhp ? ' hurt' : m.maxhp > c.hp ? ' up' : ''}">${m.hp}</b></button>`; };
  function boardHTML(s) {
    const P = G.P[s], rows = s ? [[3, 4, 5], [0, 1, 2]] : [[0, 1, 2], [3, 4, 5]];
    const cell = i => { const m = P.board[i]; const tg = SEL && targetsNow().find(t => t.u && m && t.u === m.uid), place = SEL && SEL.kind === 'cell' && s === 0 && !m;
      if (m) return minHTML(m, s, (tg ? ' tg' : '') + (SEL && SEL.u === m.uid ? ' sel' : '') + (!s && G.cur === 0 && !BUSY && DUEL.attackTargets(G, m).length ? ' can' : '') + (m.sick && !m.kw.rush && !s ? ' zz' : ''));
      return `<button class="de${place ? ' dpl' : ''}" data-d="cell" data-s="${s}" data-c="${i}" ${place ? '' : 'disabled'}></button>`; };
    return rows.map(r => `<div class="drow">${r.map(cell).join('')}</div>`).join('');
  }
  const heroHTML = s => { const P = G.P[s], H = DUEL.H[P.hero], tg = SEL && targetsNow().find(t => t.hero === s);
    return `<button class="dhero${tg ? ' tg' : ''}" data-d="hero" data-s="${s}"><img src="${tokenURL3(P.hero, s ? 1 : 0)}" alt=""><b>${P.hp}</b></button><div class="dhn"><b>${s ? H.n : '契主 · ' + H.n}</b><span class="dmana">${Array.from({ length: Math.max(P.max, P.mana) }, (_, i) => `<i class="${i < P.mana ? 'on' : ''}"></i>`).join('')}<em>${P.mana}/${P.max}</em></span></div>`; };
  function cardHTML(cid, i, n) {
    const c = DUEL.C[cid], ok = G.cur === 0 && !BUSY && DUEL.canPlay(G, i), rot = (i - (n - 1) / 2) * Math.min(5, 22 / n), dy = Math.abs(i - (n - 1) / 2) * 3.5;
    const face = c.kind === 'm' ? `<img src="${cardURL3(art(cid))}" alt=""><b class="a">${c.atk}</b><b class="h">${c.hp}</b>` : cid === 's_yifu' ? `<span class="spf" style="background-image:url(${iconURL('fu')})"></span><em>${c.n}</em>` : `<span class="spf" style="background-image:url(${cardURL3(art(cid))})"></span><em>${c.n}</em>`;
    const cwH = parseFloat(getComputedStyle(document.querySelector('#duel')).getPropertyValue('--cw')) * 1.1, room = Math.min(innerWidth, 480) - 24, mg = n > 1 ? Math.min(-cwH * .14, (room - cwH * n) / (2 * (n - 1)) * (n - 1) / n) : 0;
    return `<button class="dc${c.kind === 's' ? ' sp' : ''}${ok ? ' ok' : ''}${SEL && SEL.i === i ? ' sel' : ''}" data-d="card" data-i="${i}" style="margin:0 ${mg}px;transform:rotate(${rot}deg) translateY(${dy - (SEL && SEL.i === i ? 22 : 0)}px)">${face}<i class="cost">${c.cost}</i></button>`;
  }
  function infoHTML() {
    if (!INFO) return G.cur === 0 ? `<span class="dhint">${SEL ? (SEL.kind === 'cell' ? '点一个亮着的空格放下去' : '点一个红框的目标') : '点手牌出牌，点自己发亮的随从去打'}</span>` : '<span class="dhint">对面在想……</span>';
    if (INFO.pw != null) { const H = DUEL.H[G.P[INFO.pw].hero]; return `<b>${INFO.ult ? '大招「' + H.ult[0] + '」' : '主将技「' + H.pw[0] + '」 ' + H.pw[1] + ' 符力'}</b>${INFO.ult ? H.ult[1] : H.pw[3]}`; }
    const c = DUEL.C[INFO.cid], m = INFO.u && DUEL.byUid(G, INFO.u);
    return `<b>${cname(INFO.cid)}</b><i class="ic">${c.cost}</i>${c.kind === 'm' ? `<i class="ia">${m ? m.atk : c.atk}</i><i class="ih">${m ? m.hp : c.hp}</i>` : '<i class="is">法术</i>'}${c.txt || '没有别的本事。'}${m && (m.st.burn || m.st.du || m.st.frz || m.st.stun) ? `　<span class="dst">${Object.keys(STN).filter(k => m.st[k]).map(k => STN[k][0] + (m.st[k] > 1 ? m.st[k] : '')).join(' ')}</span>` : ''}${SEL && SEL.i != null && G.cur === 0 ? `　<span class="dhint">${{ cell: '点亮着的空格放下', cellTg: '再点一个红框的目标', tg: '点一个红框的目标', cast: '再点这张牌打出' }[SEL.kind] || ''}</span>` : SEL && SEL.kind === 'atk' && INFO.u === SEL.u ? '　<span class="dhint">点一个红框的去打</span>' : ''}`;
  }
  function draw() {
    if (!G) return; sizes(); const P = G.P[0], O = G.P[1], H = DUEL.H[P.hero], my = G.cur === 0 && !BUSY && G.over == null;
    const pwOk = my && DUEL.canPower(G), ultOk = my && DUEL.canUlt(G);
    $('#duel').innerHTML = `<div class="dbg"></div><div class="dwrap">
      <div class="dtop">${heroHTML(1)}<div class="dfo"><span class="dhb">${Array.from({ length: O.hand.length }, () => '<i></i>').join('')}</span><span class="drg s"><i style="--p:${O.rage}"></i>${DUEL.H[O.hero].ult[0]}</span><button class="hb" data-d="quit">认输</button></div></div>
      <div class="dbd foe">${boardHTML(1)}</div><div class="dmid"><i></i><span>${G.cur === 0 ? '你的回合' : '对面的回合'} · 第 ${Math.ceil(G.t / 2)} 轮</span><i></i></div><div class="dbd me">${boardHTML(0)}</div>
      <div class="dme">${heroHTML(0)}<div class="dbtn"><button class="dpwb${pwOk ? ' ok' : ''}${SEL && SEL.kind === 'pw' ? ' sel' : ''}" data-d="pw"><b>${H.pw[0]}</b><small>${H.pw[1]}</small></button><button class="dult${ultOk ? ' ok' : ''}" data-d="ult" style="--p:${P.rage}"><b>${H.ult[0].length > 2 ? H.ult[0].slice(0, Math.ceil(H.ult[0].length / 2)) + '<br>' + H.ult[0].slice(Math.ceil(H.ult[0].length / 2)) : H.ult[0]}</b></button><button class="btn red dend${my && !hasMoves() ? ' hot' : ''}" data-d="end" ${my ? '' : 'disabled'}>结束回合</button></div></div>
      <div class="dinfo">${infoHTML()}</div>
      <div class="dhand">${P.hand.map((c, i) => cardHTML(c, i, P.hand.length)).join('')}</div><div class="dfx"></div></div>`;
  }
  const hasMoves = () => DUEL.legal(G).length > 0;
  // 现在选着的东西能打谁、能放哪
  function targetsNow() {
    if (!SEL || !G) return [];
    if (SEL.kind === 'atk') return DUEL.attackTargets(G, DUEL.byUid(G, SEL.u));
    if (SEL.kind === 'tg') { const c = DUEL.C[G.P[0].hand[SEL.i]]; return DUEL.targetsFor(G, 0, c.tgt) || []; }
    if (SEL.kind === 'pw') return DUEL.targetsFor(G, 0, DUEL.H[G.P[0].hero].pw[2]) || [];
    if (SEL.kind === 'cellTg') { const c = DUEL.C[G.P[0].hand[SEL.i]]; return DUEL.targetsFor(G, 0, c.tgt) || []; }
    return [];
  }
  /* ---------------- 演一步 ---------------- */
  const elOf = t => t == null ? null : t.hero != null ? $d(`.dhero[data-s="${t.hero}"]`) : $d(`[data-u="${t.u != null ? t.u : t}"]`);
  function floatNum(el, txt, col, big) { if (!el) return; const r = el.getBoundingClientRect(), f = document.createElement('div'); f.className = 'dnum' + (big ? ' big' : ''); f.textContent = txt; f.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height * .35}px;color:${col}`; document.body.appendChild(f); setTimeout(() => f.remove(), 900); }
  function banner(t, sub) { const fx = $d('.dfx'); if (!fx) return; const b = document.createElement('div'); b.className = 'dban'; b.innerHTML = `<b>${t}</b>${sub ? `<small>${sub}</small>` : ''}`; fx.appendChild(b); setTimeout(() => b.remove(), 1100); }
  function showCard(cid) { const fx = $d('.dfx'); if (!fx) return; const c = DUEL.C[cid], b = document.createElement('div'); b.className = 'dshow'; b.innerHTML = c.kind === 'm' ? `<img src="${cardURL3(art(cid))}">` : `<span class="spf" style="background-image:url(${cid === 's_yifu' ? iconURL('fu') : cardURL3(art(cid))})"></span><em>${c.n}</em><small>${c.txt}</small>`; fx.appendChild(b); setTimeout(() => b.remove(), 900); }
  async function play(evs) {
    for (const e of evs) {
      if (e.e === 'attack') { const a = elOf(e.a), t = elOf(e.tg); if (a && t) { const ra = a.getBoundingClientRect(), rt = t.getBoundingClientRect(); a.style.transition = 'transform .18s ease-in'; a.style.zIndex = 5; a.style.transform = `translate(${(rt.left - ra.left) * .8}px,${(rt.top - ra.top) * .8}px) scale(1.08)`; await sleep(190); a.style.transition = 'transform .16s ease-out'; a.style.transform = ''; await sleep(60); } }
      else if (e.e === 'hit') { const el = elOf(e.hero != null ? { hero: e.hero } : e.u); if (el) { const hb = el.querySelector('b.h') || el.querySelector('b'); if (hb) { hb.textContent = Math.max(0, e.hp); hb.classList.add('hurt'); } el.classList.remove('kick'); void el.offsetWidth; el.classList.add('kick'); }
        floatNum(el, e.kill ? '消灭' : e.v ? '-' + e.v : '0', e.k === 'burn' ? '#f2a050' : e.k === 'du' ? '#c89ae8' : e.k === 'psn' ? '#9ac84a' : e.k === 'boom' ? '#ffb060' : '#ff8a70', e.v >= 5 || e.k === 'boom'); await sleep(e.k ? 160 : 120); }
      else if (e.e === 'heal') { const el = elOf(e.hero != null ? { hero: e.hero } : e.u); if (el) { const hb = el.querySelector('b.h') || el.querySelector('b'); if (hb) hb.textContent = e.hp; } floatNum(el, '+' + e.v, '#7fe0a8'); await sleep(100); }
      else if (e.e === 'shield') { floatNum(elOf(e.u), '护', '#efd58c'); await sleep(90); }
      else if (e.e === 'resist') { floatNum(elOf(e.u), '免', '#cfc4a8'); await sleep(80); }
      else if (e.e === 'die') { const el = elOf(e.u); if (el) el.classList.add('dying'); await sleep(260); }
      else if (e.e === 'summon') { const cell = $d(`.de[data-s="${e.s}"][data-c="${e.cell}"]`); if (cell) { const tmp = document.createElement('div'); tmp.innerHTML = minHTML({ uid: e.u, cid: e.cid, atk: e.atk, hp: e.hp, maxhp: e.hp, kw: {}, st: {} }, e.s, ' new'); cell.replaceWith(tmp.firstChild); } await sleep(220); }
      else if (e.e === 'play') { if (e.s === 1 || DUEL.C[e.cid].kind === 's') { showCard(e.cid); await sleep(e.s === 1 ? 700 : 450); } }
      else if (e.e === 'power') { const H = DUEL.H[G.P[e.s].hero]; banner(H.pw[0], (e.s ? '对面' : '') + '主将技'); await sleep(e.s ? 500 : 250); }
      else if (e.e === 'ult') { const H = DUEL.H[G.P[e.s].hero]; banner(H.ult[0], (e.s ? '对面' : '') + '大招'); await sleep(650); }
      else if (e.e === 'sun') { const t = elOf(e.t.hero != null ? { hero: e.t.hero } : e.t.u); if (t) { const r = t.getBoundingClientRect(), s = document.createElement('div'); s.className = 'dsun'; s.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px`; document.body.appendChild(s); setTimeout(() => s.remove(), 500); } await sleep(90); }
      else if (e.e === 'bolt') { const t = elOf(e.u); if (t) { t.classList.add('zap'); setTimeout(() => t.classList.remove('zap'), 300); } await sleep(120); }
      else if (e.e === 'turn') { if (e.s === 0 && G.over == null) { banner('你的回合'); await sleep(400); } }
      else if (e.e === 'fatigue') { floatNum(elOf({ hero: e.s }), '牌抽光了', '#de5d3e'); await sleep(300); }
    }
  }
  async function step(a) {
    if (!G || G.over != null) return false; G.ev = []; const ok = DUEL.act(G, a); const evs = G.ev; G.ev = []; if (!ok) return false;
    BUSY = true; await play(evs); BUSY = false; SEL = null; draw(); if (G.over != null) await finish(); return true;
  }
  async function aiTurn() {
    BUSY = true; draw(); await sleep(500);
    for (let n = 0; n < 40 && G && G.cur === 1 && G.over == null; n++) { const a = DUEL.aiStep(G); G.ev = []; if (!DUEL.act(G, a)) DUEL.act(G, { t: 'end' }); const evs = G.ev; G.ev = []; await play(evs); draw(); BUSY = true; await sleep(a.t === 'end' ? 100 : 380); }
    BUSY = false; draw(); if (G && G.over != null) await finish();
  }
  async function finish() {
    if (ENDED) return; ENDED = true; const win = G.over === 0, d = st0(); let rew = '';
    if (win) { d.win++; if (CI === d.adv) { const R = REW[CI]; d.adv++; S.fu += R[0]; S.hun += R[1]; S.yu += R[2]; rew = `首通：灵符 +${R[0]}　兽魂 +${R[1]}　玉屑 +${R[2]}`; } } else d.lose++;
    save3(); renderTop && renderTop(); await sleep(500);
    const fx = $d('.dfx'); if (!fx) return; fx.innerHTML = `<div class="dres"><div class="big${win ? '' : ' lose'}">${win ? '胜' : '负'}</div><h4>${win ? '赢了' + DUEL.H[G.P[1].hero].n : '输给了' + DUEL.H[G.P[1].hero].n}</h4>${rew ? `<p class="rw up">${rew}</p>` : ''}<div class="btns"><button class="btn" data-d="back">回去</button><button class="btn red" data-d="again">再来一局</button></div></div>`;
  }
  function close() { G = null; SEL = null; $('#duel').classList.remove('on'); $('#duel').innerHTML = ''; render(); }

  /* ---------------- 点 ---------------- */
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-d]'); if (!el) return; const d = el.dataset, k = d.d;
    if (k === 'adv') return openPick(+d.i);
    if (k === 'hero' && !G) { PICK.hero = d.k; return openPick(CI); }
    if (k === 'deck') { PICK.deck = d.k; return openPick(CI); }
    if (k === 'go') return start();
    if (!G) return;
    if (k === 'back') return close();
    if (k === 'again') { close(); return openPick(CI); }
    if (k === 'quit') { if (el.dataset.sure) { G.over = 1; finish(); } else { el.dataset.sure = 1; el.textContent = '再点认输'; } return; }
    if (BUSY || G.cur !== 0 || G.over != null) { if (k === 'm') { const m = DUEL.byUid(G, +d.u); if (m) { INFO = { cid: m.cid, u: m.uid }; draw(); } } return; }
    SND.play('tap');
    if (k === 'end') { SEL = null; INFO = null; step({ t: 'end' }).then(() => { if (G && G.cur === 1) aiTurn(); }); return; }
    if (k === 'card') { const i = +d.i, cid = G.P[0].hand[i], c = DUEL.C[cid]; INFO = { cid }; if (SEL && SEL.i === i) { const s0 = SEL; SEL = null; if (s0.kind === 'cast' && DUEL.canPlay(G, i)) return step({ t: 'play', i }); return draw(); }
      if (!DUEL.canPlay(G, i)) { SEL = null; return draw(); }
      if (c.kind === 'm') SEL = { kind: 'cell', i }; else if (c.tgt) SEL = { kind: 'tg', i }; else SEL = { kind: 'cast', i };
      return draw(); }
    if (k === 'cell' && SEL && SEL.kind === 'cell') { const c = DUEL.C[G.P[0].hand[SEL.i]], cell = +d.c; if (c.tgt && (DUEL.targetsFor(G, 0, c.tgt) || []).length) { SEL = { kind: 'cellTg', i: SEL.i, cell }; INFO = { cid: G.P[0].hand[SEL.i] }; draw(); return; } const i = SEL.i; SEL = null; return step({ t: 'play', i, cell }); }
    if (k === 'pw') { INFO = { pw: 0 }; if (!DUEL.canPower(G)) { SEL = null; return draw(); } const pw = DUEL.H[G.P[0].hero].pw; if (SEL && SEL.kind === 'pw') { SEL = null; return draw(); } if (pw[2]) { SEL = { kind: 'pw' }; return draw(); } return step({ t: 'pw' }); }
    if (k === 'ult') { INFO = { pw: 0, ult: 1 }; if (DUEL.canUlt(G)) return step({ t: 'ult' }); return draw(); }
    // 点随从或主将：有选着的就当目标；没有就选自己的去打，或者看说明
    const tgt = k === 'm' ? { u: +d.u } : k === 'hero' ? { hero: +d.s } : null; if (!tgt) return;
    if (SEL && SEL.kind !== 'cell') { const ok = targetsNow().find(t => (t.u && t.u === tgt.u) || (t.hero != null && t.hero === tgt.hero));
      if (ok) { const s0 = SEL; SEL = null; if (s0.kind === 'atk') return step({ t: 'atk', u: s0.u, tg: tgt }); if (s0.kind === 'tg') return step({ t: 'play', i: s0.i, tg: tgt }); if (s0.kind === 'cellTg') return step({ t: 'play', i: s0.i, cell: s0.cell, tg: tgt }); if (s0.kind === 'pw') return step({ t: 'pw', tg: tgt }); }
      if (s0IsSame(tgt)) { SEL = null; return draw(); } }
    if (k === 'm') { const m = DUEL.byUid(G, +d.u); if (!m) return; INFO = { cid: m.cid, u: m.uid }; if (m.side === 0 && DUEL.attackTargets(G, m).length) SEL = { kind: 'atk', u: m.uid }; else if (!SEL || SEL.kind !== 'cellTg') SEL = null; return draw(); }
    if (k === 'hero') { INFO = { pw: +d.s }; SEL = null; return draw(); }
  });
  const s0IsSame = t => SEL && SEL.kind === 'atk' && t.u === SEL.u;
  addEventListener('resize', () => { if (G) draw(); });
  return { page, openPick, get G() { return G; }, step, draw };
})();
