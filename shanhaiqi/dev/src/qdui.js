/* ================= 契斗第二版：画面 =================
   入口页（竖的，挑战里）：选职业、选牌组、对练、冒险前五章、组牌。
   对战、组牌是横的：#qd 盖满屏；手机竖着拿时整块转 90 度（把手机横过来就是正的），真横屏就照横屏摆。
   左边一条两个主将（对面在上），中间一排七格，底下手牌，右边一条说明栏和结束回合。 */
const QDUI = (() => {
  let G = null, SEL = null, INFO = null, BUSY = false, MODE = null, ENDED = false, RES = '', VIEW = 'battle', B = null, BF = { tab: 'cls', cost: -1 }, STW = 0, STH = 0, ROT = false;
  const $q = s => document.querySelector('#qd ' + s);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const ON = () => Object.keys(QD.CLS).filter(k => QD.CLS[k].on);
  const st = () => { if (!S.qd) S.qd = { adv: (S.duel && S.duel.adv) || 0, xp: {}, decks: [], cls: 'huo', deck: 'starter', boss: {}, day: '', dw: 0, win: 0, lose: 0 }; return S.qd; };
  const lvOf = cls => Math.min(10, 1 + Math.floor((st().xp[cls] || 0) / 4));
  const C = k => QD.C[k];
  const art = k => { const c = C(k); return c ? c.art : k; };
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
      return `<div class="qav${ok ? '' : ' no'}"><img src="${tokenURL3(A.boss, 1)}" alt=""><div><b>${CH3[A.ci].n} · ${BK[A.boss].n}</b><small>${b.hp} 血 · 主将技「${b.pw[0]}」${b.pw[3]}</small><small class="drw">${done ? '已过' : `首通：灵符 ${R[i][0]}　兽魂 ${R[i][1]}　玉屑 ${R[i][2]}`}</small></div><button class="btn${ok ? ' red' : ''}" data-q="adv" data-i="${i}" ${ok ? '' : 'disabled'}>${ok ? '挑战' : '未开'}</button></div>`; }).join('');
    return `${chBan('duel', '契斗', '山海经版的炉石：选一个御魂师，带 30 张牌对打', `<span class="mtn">${s.adv}</span>/${QD.ADV.length}`)}
      <div class="qcls">${cls}</div>
      <div class="qpw"><b class="qcd">${QD.CLS[s.cls].n} · ${QD.CLS[s.cls].hn}</b>${QD.CLS[s.cls].d || ''}<br><b>主将技「${H.pw[0]}」${H.pw[1]} 符力</b>${H.pw[3]}<br><b>大招「${H.ult[0]}」</b>怒气满了放：${H.ult[1]}</div>
      <div class="seg qdk">${decks}</div>
      <div class="qgo"><button class="btn red" data-q="spar">对练</button><small>和电脑随便一个职业打 · 赢一局职业经验 +3，输 +1 · 每天头三场赢给兽魂、玉屑（今天 ${s.day === S.day ? s.dw : 0}/3）</small></div>
      <div class="h2">山海冒险 <small>各章首领带着那一章的妖物</small></div><div class="qavs">${adv}</div>
      <p class="tip">怎么打：双方 30 血，牌 30 张，每回合抽一张、符力加一（最多 10）。点手牌，再点场上的空当放随从；点自己发亮的随从，再点红框的去打。盾挡在前头，谁都得先打它；射打随从不挨还手；袭上场就能打随从，疾连主将也能打。主将技每回合一次；怒气满了放大招。灼、疫每回合掉血（疫不会少）；伏是扣着的牌，对面做了那件事才翻开。<br>牌从哪来：式神抽到才有，妖物主线打到才有，职业卡用这个职业打契斗升级解锁。</p>`;
  }

  /* ---------- 横屏舞台 ---------- */
  function stage() {
    const vw = innerWidth, vh = innerHeight; ROT = vh > vw; STW = ROT ? vh : vw; STH = ROT ? vw : vh;
    const el = $('#qd'), sg = el.querySelector('.qds');
    sg.style.width = STW + 'px'; sg.style.height = STH + 'px'; sg.style.transform = ROT ? `translate(${vw}px,0) rotate(90deg)` : 'none';
    const LW = Math.max(112, Math.min(150, Math.round(STW * .15))), RW = Math.max(124, Math.min(178, Math.round(STW * .19))), CW = STW - LW - RW;
    const tw = Math.max(40, Math.floor(Math.min((CW - 16 - 6 * 7) / 7, (STH * .66 - 40) / 2 / 1.41))), th = Math.round(tw * 1.41);
    const hw = Math.min(Math.round(tw * 1.2), 90), y1 = 10, y2 = y1 + th + 26, yh = y2 + th + 12;
    Object.entries({ '--LW': LW, '--RW': RW, '--CW': CW, '--tw': tw, '--th': th, '--hw': hw, '--y1': y1, '--y2': y2, '--yh': yh }).forEach(([k, v]) => sg.style.setProperty(k, v + 'px'));
  }
  // 元素中心在舞台里的坐标（转了 90 度也对）
  function at(el) { if (!el) return null; const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; return ROT ? { x: cy, y: innerWidth - cx } : { x: cx, y: cy }; }
  function open() { const el = $('#qd'); el.classList.add('on'); if (!el.querySelector('.qds')) el.innerHTML = '<div class="qds"></div>'; stage(); }
  function close() { const el = $('#qd'); el.classList.remove('on'); el.innerHTML = ''; G = null; MODE = null; B = null; render(); }

  /* ---------- 对战 ---------- */
  function start(mode) {
    const s = st(); MODE = mode; VIEW = 'battle'; const me = mode.cls, deck = mode.cards;
    let o;
    if (mode.kind === 'adv') { const A = QD.ADV[mode.ci]; o = { cls: [me, 'boss'], hero: [QD.CLS[me].hero, A.boss], decks: [deck, QD.bossDeck(mode.ci)], hp: [30, QD.BOSS[A.boss].hp] }; }
    else { const L = ON().filter(k => k !== me); const op = L[Math.floor(Math.random() * L.length)] || me; mode.op = op; const D = [['', QD.STARTER[op]]].concat(QD.COMBO[op] || []), pick = D[Math.floor(Math.random() * D.length)]; mode.opName = pick[0]; o = { cls: [me, op], hero: [QD.CLS[me].hero, QD.CLS[op].hero], decks: [deck, pick[1]] }; }
    G = QD.newGame(Object.assign(o, { seed: (Date.now() & 0xffffff) + 1, first: Math.random() < .5 ? 0 : 1, ai: [0, 1] }));
    G.ev = []; SEL = null; INFO = null; BUSY = false; ENDED = false; RES = ''; closeSheet && closeSheet(); open();
    MUS = mode.kind === 'adv' ? 'boss' : 'battle'; tune && tune(); draw();
    const vs = mode.kind === 'adv' ? '' : `对面：${QD.CLS[mode.op].n}${mode.opName ? ' · ' + mode.opName : ''}`; if (G.cur === 1) { banner('对面先手', vs); aiTurn(); } else banner('你先手', vs);
    s.cls = me; save3();
  }
  const heroCls = s => G.P[s].cls;
  const heroImg = (s, sz) => { const P = G.P[s]; return P.cls === 'boss' ? tokenURL3(P.hero, 1) : QDART.has(P.hero) ? QDART.url(P.hero, sz) : tokenURL3(P.hero, s); };
  const heroName = s => { const P = G.P[s]; return P.cls === 'boss' ? BK[P.hero].n : QD.CLS[P.cls].hn; };
  const heroTitle = s => { const P = G.P[s]; return P.cls === 'boss' ? '首领' : QD.CLS[P.cls].n; };
  const targetsNow = () => {
    if (!SEL || !G) return [];
    if (SEL.kind === 'atk') return SEL.u === 'hero' ? QD.attackTargets(G, 'hero') : QD.attackTargets(G, QD.byUid(G, SEL.u));
    if (SEL.kind === 'tg' || SEL.kind === 'placeTg') return QD.targetsFor(G, 0, C(G.P[0].hand[SEL.i]).tgt) || [];
    if (SEL.kind === 'pw') return QD.targetsFor(G, 0, QD.powerOf(G.P[0])[2]) || [];
    return [];
  };
  const isTg = t => targetsNow().some(x => x.hero != null ? t.hero === x.hero : t.u === x.u);
  const KWN = [['taunt', '盾', '#8a6a2a'], ['shield', '护', '#c9a24b'], ['rush', '袭', '#5b3f86'], ['charge', '疾', '#b8321f'], ['wind', '风', '#3f9a78'], ['ranged', '射', '#1f6480'], ['noCtl', '定', '#6a6058'], ['thorn1', '刺', '#7a5a3a']];
  const STN = { burn: ['灼', '#e0672c'], frz: ['冰', '#4b9fbd'], stun: ['晕', '#d8b23a'], psn: ['疫', '#7a9a3a'], brk: ['破', '#b08a4a'] };
  function tokHTML(m) {
    const c = C(m.cid), a = QD.atkOf(G, m), can = m.side === 0 && G.cur === 0 && !BUSY && QD.canAttack(G, m), tg = SEL && isTg({ u: m.uid }), sel = SEL && SEL.kind === 'atk' && SEL.u === m.uid;
    const kw = KWN.filter(([k]) => m.kw[k]).map(([, t, b]) => `<i style="background:${b}">${t}</i>`).join('') + (c.poison && !m.sil ? '<i style="background:#4a7a2a">毒</i>' : '') + (c.lifesteal && !m.sil ? '<i style="background:#8a2a4a">吸</i>' : '');
    const stt = Object.keys(STN).filter(k => m.st[k]).map(k => `<i style="background:${STN[k][1]}">${STN[k][0]}${k === 'burn' || k === 'psn' ? m.st[k] : ''}</i>`).join('');
    return `<button class="qt${m.kw.taunt ? ' tau' : ''}${can ? ' can' : ''}${tg ? ' tg' : ''}${sel ? ' sel' : ''}${m.st.frz || m.st.stun ? ' zz' : ''}${m.sil ? ' sil' : ''}" data-q="m" data-u="${m.uid}"><img src="${imgOf(m.cid)}" alt="${QD.nameOf(m.cid)}"><span class="kw">${kw}</span><span class="st">${stt}</span><b class="a${a > c.atk ? ' up' : a < c.atk ? ' dn' : ''}">${a}</b><b class="h${m.hp < m.maxhp ? ' hurt' : m.maxhp > c.hp ? ' up' : ''}">${m.hp}</b></button>`;
  }
  function rowHTML(s) {
    const B = G.P[s].board.filter(m => m.hp > 0);
    if (s === 0 && SEL && SEL.kind === 'place') { const gap = p => `<button class="qgap" data-q="gap" data-p="${p}"></button>`; return gap(0) + B.map((m, i) => tokHTML(m) + gap(i + 1)).join(''); }
    return B.map(tokHTML).join('') || `<span class="qempty">${s ? '' : ''}</span>`;
  }
  function cardFace(k, w) {
    const c = C(k);
    if (c.kind === 'm') return `<img src="${imgOf(k)}" alt=""><b class="a">${c.atk}</b><b class="h">${c.hp}</b>`;
    if (c.kind === 'w') return `<span class="wpf" style="background-image:url(${imgOf(k)})"></span><em>${QD.nameOf(k)}</em><b class="a">${c.atk}</b><b class="d">${c.dur}</b>`;
    return `<span class="spf" style="background-image:url(${imgOf(k)})"></span><em>${QD.nameOf(k)}</em>`;
  }
  function handHTML() {
    const P = G.P[0], n = P.hand.length, hw = parseFloat(getComputedStyle($q('.qds')).getPropertyValue('--hw')), room = parseFloat(getComputedStyle($q('.qds')).getPropertyValue('--CW')) - 10;
    const mg = n > 1 ? Math.min(2, (room - hw * n) / (n - 1)) : 0;
    return P.hand.map((k, i) => { const c = C(k), ok = G.cur === 0 && !BUSY && QD.canPlay(G, i), sel = SEL && SEL.i === i, off = i - (n - 1) / 2, rot = off * Math.min(4, 20 / n), dy = Math.abs(off) * 3 + (sel ? -Math.round(hw * .5) : 0);
      return `<button class="qc${c.kind === 's' ? ' sp' : c.kind === 'w' ? ' wp' : c.kind === 't' ? ' sp tp' : ''}${ok ? ' ok' : ''}${sel ? ' sel' : ''}" data-q="card" data-i="${i}" style="margin-left:${i ? mg : 0}px;transform:rotate(${rot}deg) translateY(${dy}px);--cc:${QD.CLS[c.cls] ? QD.CLS[c.cls].col : '#6a6058'}">${cardFace(k)}<i class="cost">${QD.costOf(G, 0, k)}</i></button>`; }).join('');
  }
  function heroBlock(s) {
    const P = G.P[s], pw = QD.powerOf(P), u = QD.ultOf(P), my = s === 0 && G.cur === 0 && !BUSY && G.over == null, tg = SEL && isTg({ hero: s }), hatk = s === 0 && my && QD.canHeroAttack(G);
    const mana = `<span class="qmana">${Array.from({ length: Math.max(P.max, P.mana) }, (_, i) => `<i class="${i < P.mana ? 'on' : ''}"></i>`).join('')}<em>${P.mana}/${P.max}</em></span>`;
    const wp = P.weapon ? `<button class="qwp" data-q="hero" data-s="${s}"><img src="${imgOf(P.weapon.cid)}" alt=""><b class="a">${P.weapon.atk}</b><b class="d">${P.weapon.dur}</b></button>` : '';
    const sts = (P.burn ? `<i style="background:#e0672c">灼${P.burn}</i>` : '') + (P.frz ? '<i style="background:#4b9fbd">冰</i>' : '');
    let drum = P.cls === 'gu' ? `<span class="qdrum">${[0, 1, 2].map(i => `<i class="${i < (P.drum || 0) ? 'on' : ''}"></i>`).join('')}</span>` : '';
    // 日官的日：一个金盘写着几个，每三个法术多打 1
    if (P.cls === 'ri') drum = `<button class="qsun" data-q="sun" data-s="${s}"><i></i><b>${P.sun || 0}</b>${P.sun >= 3 ? `<small>法+${Math.floor(P.sun / 3)}</small>` : ''}</button>`;
    // 伏：扣着的牌；自己的看得见是哪张，对面的只看得见背面
    if ((P.traps || []).length) drum += `<span class="qtrap">${P.traps.map(k => s === 0 ? `<button data-q="trapi" data-k="${k}">${QD.nameOf(k).slice(0, 1)}</button>` : '<i>伏</i>').join('')}</span>`;
    const por = `<button class="qhero${tg ? ' tg' : ''}${hatk ? ' can' : ''}${SEL && SEL.kind === 'atk' && SEL.u === 'hero' && s === 0 ? ' sel' : ''}" data-q="hero" data-s="${s}"><img src="${heroImg(s, 104)}" alt=""><b class="hp">${P.hp}</b>${P.armor ? `<b class="ar">${P.armor}</b>` : ''}<span class="st">${sts}</span></button>`;
    const nm = `<div class="qhn"><b>${heroName(s)}</b><small>${heroTitle(s)}</small></div>`;
    const btns = `<div class="qbt"><button class="qpwb${s === 0 && my && QD.canPower(G) ? ' ok' : ''}${SEL && SEL.kind === 'pw' && s === 0 ? ' sel' : ''}" data-q="pw" data-s="${s}"><b>${pw[0]}</b><small>${pw[1]}</small></button><button class="qult${s === 0 && my && QD.canUlt(G) ? ' ok' : ''}" data-q="ult" data-s="${s}" style="--p:${P.rage}"><b>${u[0].length === 3 ? `<span class="n3">${u[0]}</span>` : u[0].length > 2 ? u[0].slice(0, 2) + '<br>' + u[0].slice(2) : u[0]}</b></button>${wp}</div>`;
    return s === 1 ? `<div class="qhb foe"><div class="qhr">${por}${nm}</div>${mana}<span class="qbk">${Array.from({ length: P.hand.length }, () => '<i></i>').join('')}<em>${P.deck.length}</em></span>${drum}${btns}</div>`
      : `<div class="qhb me">${btns}${drum}${mana}<div class="qhr">${por}${nm}</div></div>`;
  }
  function infoHTML() {
    if (!INFO) return `<p class="qhint">${G.cur !== 0 ? '对面在想……' : SEL ? ({ place: '点场上一个亮着的空当放下去', tg: '点一个红框的目标', placeTg: '再点一个红框的目标', atk: '点一个红框的去打', pw: '点一个红框的目标', cast: '再点这张牌打出' }[SEL.kind] || '') : '点手牌出牌；点自己发亮的随从去打；点什么都能在这里看说明。'}</p>`;
    if (INFO.hero != null) { const P = G.P[INFO.hero], pw = QD.powerOf(P), u = QD.ultOf(P);
      return `<img class="qdi r" src="${heroImg(INFO.hero, 120)}" alt=""><div class="qdt"><b class="n">${heroName(INFO.hero)}</b><small>${heroTitle(INFO.hero)} · ${P.hp} 血${P.armor ? ' · 护甲 ' + P.armor : ''}</small><p><b>主将技「${pw[0]}」${pw[1]} 符力</b>${pw[3]}</p><p><b>大招「${u[0]}」</b>${u[1]}（怒气 ${P.rage}/100）</p>${P.cls === 'ri' ? `<p><b>日 ${P.sun || 0}/9</b>每三个日，法术多打 1；大招把日全落下来。</p>` : ''}${(P.traps || []).length ? `<p><b>扣着 ${P.traps.length} 个伏</b>${INFO.hero === 0 ? P.traps.map(QD.nameOf).join('、') : '对面做了某件事才会翻开。'}</p>` : ''}${P.weapon ? `<p><b>${QD.nameOf(P.weapon.cid)}</b> 兵刃 ${P.weapon.atk} 攻，还能打 ${P.weapon.dur} 下。${C(P.weapon.cid).txt || ''}</p>` : ''}</div>`; }
    const c = C(INFO.k), m = INFO.u && QD.byUid(G, INFO.u);
    const chips = `<i class="ic">${c.cost}</i>${c.kind === 'm' ? `<i class="ia">${m ? QD.atkOf(G, m) : c.atk}</i><i class="ih">${m ? m.hp : c.hp}</i>` : c.kind === 'w' ? `<i class="ia">${c.atk}</i><i class="id">${c.dur}</i>` : ''}`;
    const sts = m ? Object.keys(STN).filter(k => m.st[k]).map(k => STN[k][0] + (k === 'burn' || k === 'psn' ? m.st[k] + ' 层' : '')).join('、') : '';
    return `<img class="qdi" src="${imgOf(INFO.k)}" alt=""><div class="qdt"><b class="n">${QD.nameOf(INFO.k)}</b>${chips}<small>${QD.CLS[c.cls] ? QD.CLS[c.cls].n : ''} · ${QD.RAR[c.rar] || ''} · ${c.kind === 'm' ? '随从' : c.kind === 'w' ? '兵刃' : c.kind === 't' ? '伏（扣着，对面做了那件事才翻开）' : '法术'}</small><p>${m && m.sil ? '（被沉默了）' : c.txt || '没有别的本事。'}</p>${sts ? `<p class="qsts">身上：${sts}</p>` : ''}</div>`;
  }
  function draw() {
    if (!G || VIEW !== 'battle') return; stage();
    const my = G.cur === 0 && !BUSY && G.over == null, hasMove = my && QD.legal(G).length > 0;
    const bg = SCN3.url('chap', 844, 390, { ci: MODE && MODE.kind === 'adv' ? QD.ADV[MODE.ci].ci : 6, pts: Array.from({ length: 10 }, (_, j) => [.1 + j * .09, .6]) });
    $q('.qds').innerHTML = `<div class="qbg" style="background-image:url(${bg})"></div><div class="qtab"></div>
      <div class="qrail l">${heroBlock(1)}${heroBlock(0)}</div>
      <div class="qrow foe">${rowHTML(1)}</div>
      <div class="qmid"><i></i><span>${G.over != null ? '' : G.cur === 0 ? '你的回合' : '对面的回合'} · 第 ${Math.ceil(G.t / 2)} 轮</span><i></i></div>
      <div class="qrow me${SEL && SEL.kind === 'place' ? ' placing' : ''}">${rowHTML(0)}</div>
      <div class="qhand">${handHTML()}</div>
      <div class="qrail r"><div class="qinfo">${infoHTML()}</div><small class="qdc">牌堆 ${G.P[0].deck.length} · 手牌 ${G.P[0].hand.length}/10</small><button class="btn red qend${my && !hasMove ? ' hot' : ''}" data-q="end" ${my ? '' : 'disabled'}>结束回合</button></div>
      <button class="hb qquit" data-q="quit">认输</button><div class="qfx">${RES}</div>`;
  }

  /* ---------- 动画 ---------- */
  const elOfU = u => u == null ? null : $q(`[data-u="${u}"]`);
  const elOfH = s => $q(`.qhero[data-s="${s}"]`);
  const elOf = e => e.hero != null && e.u == null ? elOfH(e.hero) : elOfU(e.u);
  function num(el, txt, col, big) { const p = at(el), fx = $q('.qfx'); if (!p || !fx) return; const d = document.createElement('div'); d.className = 'qnum' + (big ? ' big' : ''); d.style.cssText = `left:${p.x}px;top:${p.y}px;color:${col}`; d.textContent = txt; fx.appendChild(d); setTimeout(() => d.remove(), 900); }
  function banner(t, sub) { const fx = $q('.qfx'); if (!fx) return; const d = document.createElement('div'); d.className = 'qban'; d.innerHTML = `<b>${t}</b>${sub ? `<small>${sub}</small>` : ''}`; fx.appendChild(d); setTimeout(() => d.remove(), 1100); }
  function show(k, txt) { const fx = $q('.qfx'); if (!fx) return; const d = document.createElement('div'); d.className = 'qshow'; d.innerHTML = `<div class="qc${C(k).kind === 's' ? ' sp' : C(k).kind === 'w' ? ' wp' : C(k).kind === 't' ? ' sp tp' : ''}">${cardFace(k)}<i class="cost">${C(k).cost}</i></div><small>${txt || ''}</small>`; fx.appendChild(d); setTimeout(() => d.remove(), 1000); }
  // 落日、射箭：一点金光（或一支箭）落到目标上
  function flash(el, kind) { const p = at(el), fx = $q('.qfx'); if (!p || !fx) return; const d = document.createElement('div'); d.className = 'qfl ' + kind; d.style.cssText = `left:${p.x}px;top:${p.y}px`; fx.appendChild(d); setTimeout(() => d.remove(), 500); }
  function bolt(el) { const p = at(el), fx = $q('.qfx'); if (!p || !fx) return; const d = document.createElement('div'); d.className = 'qbolt'; d.style.cssText = `left:${p.x}px;top:0;height:${p.y}px`; fx.appendChild(d); setTimeout(() => d.remove(), 450); }
  async function playEv(evs) {
    for (const e of evs) {
      if (!G) return;
      if (e.e === 'play' && e.s === 1) { show(e.cid, C(e.cid).txt); await sleep(900); draw(); }
      else if (e.e === 'atk') { const a = e.u != null ? elOfU(e.u) : elOfH(e.hero), t = e.tu != null ? elOfU(e.tu) : elOfH(e.th); const pa = at(a), pt = at(t); if (a && pa && pt) { a.style.transition = 'transform .16s'; a.style.zIndex = 5; const dx = (pt.x - pa.x) * .7, dy = (pt.y - pa.y) * .7; a.style.transform = ROT ? `translate(${dx}px,${dy}px)` : `translate(${dx}px,${dy}px)`; await sleep(170); a.style.transform = ''; await sleep(120); } }
      else if (e.e === 'hit') { const el = elOf(e); if (el) { if (e.v > 0 || e.kill) { num(el, e.kill && !e.v ? '倒' : '-' + e.v, e.sp ? '#c8b8ff' : '#ff8a6a', e.v >= 5); el.classList.add('kick'); setTimeout(() => el.classList.remove('kick'), 260); } else num(el, '挡', '#efd58c'); } await sleep(150); }
      else if (e.e === 'heal') { num(elOf(e), '+' + e.v, '#8ae0a0'); await sleep(110); }
      else if (e.e === 'shield') { num(elOfU(e.u), '护', '#efd58c'); await sleep(110); }
      else if (e.e === 'die') { const el = elOfU(e.u); if (el) el.classList.add('dying'); await sleep(200); }
      else if (e.e === 'sun') { if (e.v) num(elOfH(e.s), '日 ' + e.v, '#f3c457'); await sleep(70); if (e.s === 0 || G.P[e.s].cls === 'ri') draw(); }
      else if (e.e === 'sunhit') { flash(e.u != null ? elOfU(e.u) : elOfH(e.hero), G.P[e.s].cls === 'she' ? 'arw' : 'sun'); await sleep(170); }
      else if (e.e === 'trap') { draw(); await sleep(120); }
      else if (e.e === 'trapOn') { show(e.cid, '伏翻开了：' + C(e.cid).txt.replace(/^伏：/, '')); await sleep(950); draw(); }
      else if (e.e === 'transform') { draw(); num(elOfU(e.u), '变', '#9ad08a'); await sleep(200); }
      else if (e.e === 'st' && e.k === 'psn') { num(elOf(e), '疫', '#9ac060'); await sleep(60); }
      else if (e.e === 'thunder') { bolt(e.u != null ? elOfU(e.u) : elOfH(e.hero)); await sleep(220); }
      else if (e.e === 'pw' || e.e === 'ult') { banner(e.n, e.e === 'ult' ? '大招' : e.s ? '对面的主将技' : ''); await sleep(e.e === 'ult' ? 700 : 350); }
      else if (e.e === 'armor') { num(elOfH(e.s), '甲 ' + e.v, '#cfd4da'); await sleep(90); }
      else if (e.e === 'st' && e.k === 'burn') { num(elOf(e), '灼', '#f09a3c'); await sleep(60); }
      else if (e.e === 'st' && (e.k === 'frz' || e.k === 'stun')) { num(elOf(e), e.k === 'frz' ? '冰' : '晕', e.k === 'frz' ? '#9ad0e8' : '#f0d070'); await sleep(60); }
      else if (e.e === 'summon' || e.e === 'weapon' || e.e === 'charm' || e.e === 'bounce' || e.e === 'reborn') { draw(); await sleep(140); }
      else if (e.e === 'turn' && e.s === 0) { draw(); banner('你的回合'); await sleep(500); }
    }
  }
  async function step(a) {
    if (!G || BUSY) return; BUSY = true; G.ev = []; QD.act(G, a); const evs = G.ev; G.ev = [];
    await playEv(evs); BUSY = false; SEL = null; if (G) draw(); if (G && G.over != null) finish();
  }
  async function aiTurn() {
    await sleep(500);
    for (let k = 0; k < 40 && G && G.cur === 1 && G.over == null; k++) { const a = QD.aiStep(G); await step(a); if (a.t === 'end') break; await sleep(260); }
    if (G && G.over != null) finish();
  }
  function finish() {
    if (ENDED || !G) return; ENDED = true; const s = st(), win = G.over === 0, cls = G.P[0].cls; let rew = '';
    s.xp[cls] = (s.xp[cls] || 0) + (win ? 3 : 1); if (win) s.win++; else s.lose++;
    if (MODE.kind === 'adv') {
      const i = MODE.ci, R = QD.ADVREW[i];
      if (win) { const k = QD.ADV[i].boss; s.boss[k] = 1; if (i === s.adv) { s.adv++; S.fu += R[0]; S.hun += R[1]; S.yu += R[2]; rew = `首通：灵符 ${R[0]}、兽魂 ${R[1]}、玉屑 ${R[2]}`; } }
    } else if (win) { if (s.day !== S.day) { s.day = S.day; s.dw = 0; } if (s.dw < 3) { s.dw++; S.hun += 20; S.yu += 100; rew = `今天第 ${s.dw} 场：兽魂 20、玉屑 100`; } }
    save3(); renderTop && renderTop();
    const lv = lvOf(cls), fx = $q('.qfx'); if (!fx) return;
    fx.innerHTML = RES = `<div class="qres"><div class="big${win ? '' : ' lose'}">${win ? '胜' : '负'}</div><h4>${win ? '赢了' : '输给了'}${heroName(1)}</h4><p>${QD.CLS[cls].n}经验 +${win ? 3 : 1}（${lv} 级）${rew ? '<br>' + rew : ''}</p><div class="btns"><button class="btn" data-q="back">回去</button><button class="btn red" data-q="again">再来一局</button></div></div>`;
  }

  /* ---------- 组牌（横的） ---------- */
  function openBuild(id) {
    const s = st(), d = id && s.decks.find(x => x.id === id);
    B = d ? { id: d.id, cls: d.cls, n: d.n, cards: d.cards.slice() } : { id: 'd' + Date.now().toString(36), cls: s.cls, n: QD.CLS[s.cls].n + '牌组 ' + (s.decks.filter(x => x.cls === s.cls).length + 1), cards: [] };
    VIEW = 'build'; INFO = null; open(); drawBuild();
  }
  function drawBuild() {
    stage(); const cnt = {}; B.cards.forEach(k => cnt[k] = (cnt[k] || 0) + 1);
    const L = poolFor(B.cls).filter(c => BF.tab === 'all' || (BF.tab === 'cls' ? c.cls === B.cls : c.cls === 'n')).filter(c => BF.cost < 0 || (BF.cost >= 7 ? c.cost >= 7 : c.cost === BF.cost)).sort((a, b) => a.cost - b.cost || (own(b.k).n > 0) - (own(a.k).n > 0) || (a.k < b.k ? -1 : 1));
    const grid = L.map(c => { const o = own(c.k), n = cnt[c.k] || 0, full = n >= o.n; return `<button class="qbc${o.n ? '' : ' lock'}${full && o.n ? ' full' : ''}" data-q="add" data-k="${c.k}"><div class="qc${c.kind === 's' ? ' sp' : c.kind === 'w' ? ' wp' : c.kind === 't' ? ' sp tp' : ''}" style="--cc:${QD.CLS[c.cls].col}">${cardFace(c.k)}<i class="cost">${c.cost}</i></div>${o.n ? (n ? `<em>${n}/${o.n}</em>` : '') : `<small>${o.why}</small>`}</button>`; }).join('');
    const list = Object.keys(cnt).sort((a, b) => C(a).cost - C(b).cost || (a < b ? -1 : 1)).map(k => `<button class="qli${C(k).rar === 3 ? ' leg' : ''}" data-q="rm" data-k="${k}"><i>${C(k).cost}</i><span>${QD.nameOf(k)}</span>${cnt[k] > 1 ? `<b>×${cnt[k]}</b>` : ''}</button>`).join('');
    const tabs = [['cls', QD.CLS[B.cls].n], ['n', '公共'], ['all', '全部']].map(([k, n]) => `<button class="hb${BF.tab === k ? ' on' : ''}" data-q="tab" data-k="${k}">${n}</button>`).join('') + [-1, 0, 1, 2, 3, 4, 5, 6, 7].map(c => `<button class="hb cst${BF.cost === c ? ' on' : ''}" data-q="cost" data-k="${c}">${c < 0 ? '全部费' : c >= 7 ? '7+' : c + ' 费'}</button>`).join('');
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
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-q]'); if (!el) { if (G && $('#qd.on') && e.target.closest('#qd') && SEL) { SEL = null; draw(); } return; }
    const d = el.dataset, k = d.q, s = st();
    if (k === 'cls') { s.cls = d.k; s.deck = 'starter'; save3(); return render(); }
    if (k === 'deck') { s.deck = d.k; save3(); return render(); }
    if (k === 'build') return openBuild(d.k);
    if (k === 'spar') return start({ kind: 'spar', cls: s.cls, cards: curDeck().cards });
    if (k === 'adv') return start({ kind: 'adv', ci: +d.i, cls: s.cls, cards: curDeck().cards });
    if (VIEW === 'build' && B) {
      if (k === 'tab') { BF.tab = d.k; BF.y = 0; }
      else if (k === 'cost') { BF.cost = +d.k; BF.y = 0; }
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
    if (k === 'again') { const m = MODE; close(); return start(m); }
    if (k === 'quit') { if (el.dataset.sure) { G.over = 1; draw(); return finish(); } el.dataset.sure = 1; el.textContent = '再点认输'; return; }
    if (k === 'hero' && (BUSY || G.cur !== 0 || G.over != null || !SEL || !isTg({ hero: +d.s }))) { if (!(G.cur === 0 && !BUSY && +d.s === 0 && QD.canHeroAttack(G) && !SEL)) { INFO = { hero: +d.s }; SEL = null; return draw(); } }
    if (k === 'pw' && +d.s === 1 || k === 'ult' && +d.s === 1) { INFO = { hero: 1 }; return draw(); }
    if (k === 'sun') { INFO = { hero: +d.s }; return draw(); }
    if (k === 'trapi') { INFO = { k: d.k }; return draw(); }
    if (BUSY || G.cur !== 0 || G.over != null) { if (k === 'm') { const m = QD.byUid(G, +d.u); if (m) { INFO = { k: m.cid, u: m.uid }; draw(); } } return; }
    SND && SND.play && SND.play('tap');
    if (k === 'end') { SEL = null; INFO = null; return step({ t: 'end' }).then(() => { if (G && G.cur === 1) aiTurn(); }); }
    if (k === 'card') {
      const i = +d.i, cid = G.P[0].hand[i], c = C(cid); INFO = { k: cid };
      if (SEL && SEL.i === i) { const s0 = SEL; SEL = null; if (s0.kind === 'cast' && QD.canPlay(G, i)) return step({ t: 'play', i }); return draw(); }
      if (!QD.canPlay(G, i)) { SEL = null; return draw(); }
      SEL = c.kind === 'm' ? { kind: 'place', i } : c.tgt ? { kind: 'tg', i } : { kind: 'cast', i }; return draw();
    }
    if (k === 'gap' && SEL && SEL.kind === 'place') { const i = SEL.i, c = C(G.P[0].hand[i]), pos = +d.p; if (c.tgt && (QD.targetsFor(G, 0, c.tgt) || []).length) { SEL = { kind: 'placeTg', i, pos }; return draw(); } SEL = null; return step({ t: 'play', i, pos }); }
    if (k === 'pw') { INFO = { hero: 0 }; if (!QD.canPower(G)) { SEL = null; return draw(); } const pw = QD.powerOf(G.P[0]); if (SEL && SEL.kind === 'pw') { SEL = null; return draw(); } if (pw[2]) { SEL = { kind: 'pw' }; return draw(); } return step({ t: 'pw' }); }
    if (k === 'ult') { INFO = { hero: 0 }; if (QD.canUlt(G)) return step({ t: 'ult' }); return draw(); }
    const tgt = k === 'm' ? { u: +d.u } : k === 'hero' ? { hero: +d.s } : null; if (!tgt) return;
    if (SEL && SEL.kind !== 'place' && SEL.kind !== 'cast' && isTg(tgt)) { const s0 = SEL; SEL = null;
      if (s0.kind === 'atk') return step({ t: 'atk', u: s0.u, tg: tgt }); if (s0.kind === 'tg') return step({ t: 'play', i: s0.i, tg: tgt }); if (s0.kind === 'placeTg') return step({ t: 'play', i: s0.i, pos: s0.pos, tg: tgt }); if (s0.kind === 'pw') return step({ t: 'pw', tg: tgt }); }
    if (k === 'hero') { if (+d.s === 0 && QD.canHeroAttack(G)) { INFO = { hero: 0 }; SEL = SEL && SEL.kind === 'atk' && SEL.u === 'hero' ? null : { kind: 'atk', u: 'hero' }; return draw(); } INFO = { hero: +d.s }; SEL = null; return draw(); }
    if (k === 'm') { const m = QD.byUid(G, +d.u); if (!m) return; INFO = { k: m.cid, u: m.uid }; if (SEL && SEL.kind === 'atk' && SEL.u === m.uid) SEL = null; else if (m.side === 0 && QD.canAttack(G, m)) SEL = { kind: 'atk', u: m.uid }; else if (!SEL || SEL.kind !== 'placeTg') SEL = null; return draw(); }
  });
  addEventListener('resize', () => { if (!$('#qd.on')) return; if (VIEW === 'build' && B) drawBuild(); else if (G) draw(); });

  return { page, start, close, get G() { return G; }, step, draw, own, autoFill, openBuild };
})();
