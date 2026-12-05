// ============ 吞山海 · 界面 ============
// 标题页、地图、上面的铜镜和气血、下面一排木牌、各种小卷轴。
// 省电：地图只在你动的那一下画几帧（一百多毫秒），平时一帧都不画。
'use strict';
(function () {
  const $ = (s, r) => (r || document).querySelector(s);
  const app = $('#app');
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const EC = { 金: 'var(--c-jin)', 木: 'var(--c-mu)', 水: 'var(--c-shui)', 火: 'var(--c-huo)', 土: 'var(--c-tu)' };

  // ---------- 存储 ----------
  const LS = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
    raw(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    put(k, s) { try { localStorage.setItem(k, s); } catch (e) {} },
    del(k) { try { localStorage.removeItem(k); } catch (e) {} },
  };
  const SET = Object.assign({ snd: 1, mus: 1, auto: 0, bspd: 1 }, LS.get('tsh_set', {}));
  const META = Object.assign({ codex: {}, forms: {}, best: null, runs: 0, wins: 0, tips: {} }, LS.get('tsh_meta', {}));
  const saveSet = () => LS.set('tsh_set', SET), saveMeta = () => LS.set('tsh_meta', META);
  function saveRun() { if (GAME.S && !GAME.S.won) LS.put('tsh_run', GAME.dump()); }
  function hasRun() { const r = LS.raw('tsh_run'); if (!r) return false; try { const o = JSON.parse(r); return o && o.v === 2 && !o.won; } catch (e) { return false; } }

  // ---------- 声音 ----------
  let audioOn = false;
  function sfx(n) { if (SET.snd && audioOn && typeof SFX !== 'undefined') try { SFX.play(n); } catch (e) {} }
  function unlockAudio() {
    if (audioOn || typeof SFX === 'undefined') return;
    try { SFX.ensure(); SFX.set(!!SET.snd, !!SET.mus); audioOn = true; music(); } catch (e) {}
  }
  let curMood = '';
  function music() {
    if (!audioOn || typeof SFX === 'undefined') return;
    const k = scr === 'game' && GAME.S ? STAGES[GAME.S.stage - 1].music : 'town';
    if (k === curMood) return; curMood = k;
    try { SFX.mood({ key: k }); } catch (e) {}
  }
  document.addEventListener('pointerdown', unlockAudio, { capture: true });

  // ---------- 小图 ----------
  function sprCanvas(art, size, opt) {
    const c = document.createElement('canvas'); c.width = size; c.height = size; c.className = 'px';
    const src = ART.get(art.spr, art.tint, opt); if (!src) return c;
    const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(src, 0, 0, size, size);
    return c;
  }
  const holder = (art, size, opt) => { const id = 'h' + Math.random().toString(36).slice(2); PENDING.push([id, art, size, opt]); return `<canvas class="px" data-h="${id}" width="${size}" height="${size}"></canvas>`; };
  let PENDING = [];
  function paintHolders(root) {
    for (const [id, art, size, opt] of PENDING) {
      const c = (root || document).querySelector(`canvas[data-h="${id}"]`); if (!c) continue;
      const src = ART.get(art.spr, art.tint, opt); if (!src) continue;
      const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.clearRect(0, 0, size, size); x.drawImage(src, 0, 0, size, size);
    }
    PENDING = [];
  }
  const elChip = (e, sz) => `<span class="elc" style="background:${EC[e]};${sz ? `width:${sz}px;height:${sz}px` : ''}">${e}</span>`;
  const skIcon = id => SPR.T[SKILLS[id].icon] ? SPR.url(SKILLS[id].icon) : SPR.url('rune');
  const LVN = ['', '一', '二', '三'];

  // ---------- 屏幕 ----------
  let scr = '';
  function show(name, html) { if (bt) { bt = null; if (bRaf) cancelAnimationFrame(bRaf); bRaf = 0; } if (raf) { cancelAnimationFrame(raf); raf = 0; } scr = name; app.innerHTML = `<div class="scr ${name}">${html}</div>`; paintHolders(app); music(); }

  // ================= 标题页 =================
  function titleScreen() {
    const has = hasRun();
    const nForms = Object.keys(META.forms).length, nCodex = Object.keys(META.codex).length;
    show('ti', `
      <div class="ti-sc"><canvas class="px" id="tisc"></canvas>
        <div class="ti-plq"><b class="bf">吞山海</b><span>从一条小虫，吃成山海之主</span><i class="seal">山海</i></div>
        <div class="ti-rec">
          ${bestTag()}${META.rec && META.rec.combo ? `<span class="tag">最长连吞 <b>${META.rec.combo}</b></span>` : ''}${jingDone().length ? `<span class="tag">五经通 <b>${jingDone().length}</b>/5</span>` : ''}
          <span class="tag">化身 <b>${nForms}</b>/21</span><span class="tag">吞过 <b>${nCodex}</b> 种</span>
        </div>
      </div>
      <div class="ti-menu">
        ${has ? `<button class="pp" id="b-cont">接着吞<span class="seal">续</span></button>` : `<button class="pp" id="b-new">新开一局<span class="seal">始</span></button>`}
        <div class="ti-row">
          ${has ? `<button class="wp" id="b-new2">新开一局</button>` : `<button class="wp" id="b-help">怎么玩</button>`}
          <button class="wp" id="b-codex">图鉴</button>
          <a class="wp" href="../" style="text-decoration:none">九幽回廊</a>
        </div>
      </div>`);
    drawTitle($('#tisc'));
    const nb = $('#b-new'); if (nb) nb.onclick = () => { sfx('door'); diffBox(); };
    const cb = $('#b-cont'); if (cb) cb.onclick = () => { sfx('door'); if (GAME.load(LS.raw('tsh_run'))) gameScreen(); else startNew(); };
    const n2 = $('#b-new2'); if (n2) n2.onclick = () => confirmBox('新开一局？', '现在这一局会丢掉。', '新开', () => diffBox());
    const hb = $('#b-help'); if (hb) hb.onclick = helpBox;
    $('#b-codex').onclick = codexScreen;
  }
  // 标题页的场景：一幅山海图（PAINT.title 画好一张，不动，省电）
  function drawTitle(c) {
    if (!c) return;
    const r = c.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = Math.max(1, Math.round(r.width)), H = Math.max(1, Math.round(r.height));
    c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
    const x = c.getContext('2d'); x.drawImage(PAINT.title(W, H, dpr), 0, 0);
  }

  // ================= 开局 =================
  // 图鉴里一经的异兽全见过：那一经「通」了
  function jingDone() {
    const out = [];
    for (const el of EL) { const ks = Object.keys(SPECIES).filter(k => SPECIES[k].home === el); if (ks.length && ks.every(k => META.codex[k])) out.push(el); }
    return out;
  }
  function jingProg(el) { const ks = Object.keys(SPECIES).filter(k => SPECIES[k].home === el); return [ks.filter(k => META.codex[k]).length, ks.length]; }
  // 最快通关：按难度各记一条，标题页亮最难的那一条
  function bestTag() {
    const b = META.bestD || {}; if (META.best && b[0] == null) b[0] = META.best;
    for (let d = 2; d >= 0; d--) if (b[d]) return `<span class="tag">${DIFFS[d].n}最快 <b>${Math.round(b[d] / 60000)}</b> 分钟${DIFFS[d].seal ? `<i class="seal ts">${DIFFS[d].seal}</i>` : ''}</span>`;
    return '';
  }
  // 挑难度
  function diffBox() {
    const cur = SET.diff | 0, b = META.bestD || {};
    const m = modal(`<h3>挑难度 <small>开局定了，这一局就不能改</small></h3>
      <div class="evc">${DIFFS.map((d, i) => `<button class="ec ${cur === i ? 'on' : ''}" data-p="${i}"><div class="bn ${i ? '' : 'ink'}">${d.seal || '平'}</div><div><h4 style="font-size:21px">${d.n}${b[i] ? `<small style="font-size:12px;margin-left:6px">最快 ${Math.round(b[i] / 60000)} 分钟</small>` : ''}</h4><div class="sk1">${d.d}${d.r ? `<br><b style="color:#7a1a0c">${d.r}</b>` : ''}</div></div></button>`).join('')}</div>`, { mid: 1 });
    m.querySelectorAll('[data-p]').forEach(bt2 => bt2.onclick = () => { SET.diff = +bt2.dataset.p; saveSet(); closeModal(); startNew(SET.diff); });
  }
  function startNew(diff) {
    if (diff == null) diff = SET.diff | 0;
    const tut = !META.tutDone && !META.wins;
    GAME.newRun(0, { jing: jingDone(), diff, tut });
    META.runs++; META.forms.chong = 1; saveMeta();
    LS.del('tsh_run'); saveRun();
    gameScreen(true);
  }

  // ================= 游戏页（地图） =================
  // 地图一直在动（妖物走来走去），所以开着一个每秒 30 帧的循环；停手几秒降到 15 帧，弹窗、战斗、切后台时停。
  let drawn = 0, cv, ctx, W = 0, H = 0, DPR = 1, TS = 40, terr = null, fogc = null, raf = 0, lastT = 0, idle = 0, fogT = 0, saveT = 0;
  let evoAsked = 0, noLast = 0, pendIn = {}, dangerSeen = new Set(), lastZone = '', fxs = [], lastPos = new Map(), chompT = 0, chompK = 1, cardQ = [], cardOn = 0, stopUntil = 0, punchT = 0, lvT = 0;
  // 大口吞：一声闷响「咕咚」
  function gulpBig() {
    if (!SET.snd || !audioOn || typeof SFX === 'undefined' || !SFX.tap) return;
    try {
      const { ctx: ac, master } = SFX.tap(); if (!ac || !master) return; const t = ac.currentTime;
      const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(52, t + 0.2);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.42, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.26);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.3);
      const o2 = ac.createOscillator(), g2 = ac.createGain(); o2.type = 'triangle'; o2.frequency.setValueAtTime(420, t + 0.05); o2.frequency.exponentialRampToValueAtTime(180, t + 0.14);
      g2.gain.setValueAtTime(0.0001, t + 0.05); g2.gain.exponentialRampToValueAtTime(0.12, t + 0.06); g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      o2.connect(g2); g2.connect(master); o2.start(t + 0.05); o2.stop(t + 0.2);
    } catch (e) {}
  }
  // 吞一口的声音：「啵」一下，连吞越多音越高（五声音阶往上爬）
  let gulpLast = 0;
  function gulpSnd(n) {
    if (!SET.snd || !audioOn || typeof SFX === 'undefined' || !SFX.tap) return;
    const now = performance.now(); if (now - gulpLast < 45) return; gulpLast = now;
    try {
      const { ctx: ac, master } = SFX.tap(); if (!ac || !master) return;
      const st = [0, 2, 4, 7, 9][n % 5] + 12 * Math.min(2, Math.floor(n / 5) % 3), f = 260 * Math.pow(2, st / 12), t = ac.currentTime;
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(f * 1.6, t); o.frequency.exponentialRampToValueAtTime(f * 0.7, t + 0.07);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.12);
    } catch (e) {}
  }
  // 第一次吞到一种异兽：底下弹一张山海经的卷子（原文 + 出处），一张一张排着来
  function card(key) {
    const sp = SPECIES[key] || null, B = !sp && Object.values(BOSSES).find(b => b.id === key), F = !sp && !B && FORMS[key];
    const o = sp || B || F; if (!o || !(o.q || o.say)) return;
    cardQ.push({ n: o.n, q: o.q || o.say, src: o.src || '' }); if (!cardOn) nextCard();
  }
  function card2(n, q, src) { cardQ.push({ n, q, src, tag: '' }); if (!cardOn) nextCard();
  }
  function nextCard() {
    const el = $('#scroll'); if (!el || !cardQ.length || bt) { cardOn = 0; return; }
    const c = cardQ.shift(); cardOn = 1;
    el.innerHTML = `<div><b>${esc(c.n)}</b><i>${esc(c.src)}${c.tag != null ? c.tag : (c.src ? ' · ' : '') + '图鉴新收录'}</i></div><span>${esc(c.q)}</span>`;
    el.className = 'shcard'; void el.offsetWidth; el.className = 'shcard on';
    setTimeout(() => { el.className = 'shcard'; setTimeout(nextCard, 380); }, 4300);
  }
  function gameScreen(fresh) {
    show('game', `
      <header class="hud">
        <button class="mir" id="mir"><canvas class="px" id="mirc" width="64" height="64"></canvas><span class="seal stg" id="stg"></span></button>
        <div class="hm"><div class="hm1"><b id="fname"></b><span class="tx" id="tixing"></span><span class="tier" id="tier"></span></div>
          <div class="bar2" id="hpb"><i></i><span></span></div><div class="bar2 ex gr" id="exb"><i></i><u id="tk1"></u><u id="tk2"></u></div></div>
      </header>
      <div class="mapw" id="mapw"><canvas id="cv"></canvas><div class="fx" id="fx"></div><div class="danger" id="danger"></div><div class="mbig" id="mbig"></div><div class="toast"><div id="toast"></div></div><div class="shcard" id="scroll"></div><div class="zl2" id="zl2"><i></i><b>昼</b></div><div class="omb" id="omb"></div><div class="bbar" id="bbar"><b></b><span><i></i></span></div><div class="swm" id="swm"></div><div class="guide" id="guide"></div><div id="evo"></div></div>
      <footer class="gbar">
        <div class="pst"><div class="hun" id="hun"><b>饥</b><span><i></i></span></div><div class="chg" id="chg"><b>扑劲</b><span id="chp"></span></div></div>
        <div class="sys"><button class="wp" id="b-map">图</button><button class="wp" id="b-menu">卷</button><button class="wp" id="b-help2">?</button></div>
      </footer>`);
    cv = $('#cv'); ctx = cv.getContext('2d');
    terr = null; dangerSeen = new Set(); lastZone = ''; fxs = []; lastPos = new Map(); aim = null; pendIn = {}; cardQ = []; cardOn = 0; trail = []; breath = 1; pstL = ''; cine = null; evoAsked = 0; slowK = 1; stopUntil = 0;
    resize(); buildTerrain(); hud(); pst();
    cv.addEventListener('pointerdown', pdown); cv.addEventListener('pointermove', pmove); cv.addEventListener('pointerup', pup); cv.addEventListener('pointercancel', pcancel);
    $('#mir').onclick = () => meBox('yb');
    $('#b-map').onclick = mapBox; $('#b-menu').onclick = menuBox; $('#b-help2').onclick = helpBox;
    const S = GAME.S;
    if (fresh) setTimeout(() => stageCard(S.stage), 50);
    else if (S.dead) setTimeout(deadBox, 100);
    zoneCheck(true);
    go(); gStep = -1;
    if (S.tut && !fresh) setTimeout(guideStart, 200);
    else if (!S.tut) tip('start8', '按住屏幕：时间变慢。往哪拖，就往哪扑（拖得越长扑得越远）。松手扑出去，一路上比你小的全吞。');
  }
  function resize() {
    const w = $('#mapw'); if (!w || !cv) return;
    const r = w.getBoundingClientRect(); W = Math.round(r.width); H = Math.round(r.height);
    DPR = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); cv.style.width = W + 'px'; cv.style.height = H + 'px';
  }
  window.addEventListener('resize', () => { if (scr === 'game') { resize(); if (bt) btResize(); } else if (scr === 'ti') drawTitle($('#tisc')); });

  // ---------- 循环 ----------
  const paused = () => scr !== 'game' || document.hidden || !!document.querySelector('.mask,.cer,.stcard') || !!bt || !GAME.S || GAME.S.dead || GAME.S.won;
  let lastRef = null, aim = null, breath = 1, trail = [], pstL = '', slowK = 1;
  const SLOW = 0.15, AIM_PX = 100;
  const breathMax = () => 2.6 + GAME.bon('ping');
  function go() { if (!raf) { lastT = performance.now(); raf = requestAnimationFrame(frame); } }
  function frame(now) {
    raf = 0;
    try { frame1(now); } catch (err) { console.error(err); if (scr === 'game' && !bt && !document.hidden && !raf) raf = requestAnimationFrame(frame); }
  }
  function frame1(now) {
    if (scr !== 'game' || bt) return;
    const realDt = Math.min(0.25, (now - lastT) / 1000);
    const minGap = idle > 1.5 ? 1 / 40 : 1 / 90;
    if (realDt < minGap) { raf = requestAnimationFrame(frame); return; }
    lastT = now;
    if (!paused()) {
      const S = GAME.S;
      S.stats.playMs += realDt * 1000;
      // 按住：时间慢下来（屏息，有限度）；松开慢慢回
      const slow = aim && breath > 0 && !S.P.swal;
      if (slow) breath = Math.max(0, breath - realDt / breathMax()); else breath = Math.min(1, breath + realDt / 2.4);
      slowK += ((slow ? SLOW : 1) - slowK) * Math.min(1, realDt * 18);
      idle = aim || S.P.pc || S.P.goto || S.P.swal || S.time - S.P.cT < 1 || S.mons.some(m => m.atk) ? 0 : idle + realDt;
      let evs = [];
      if (!(now < stopUntil) && !cine) { const inp = Object.assign({}, pendIn); pendIn = {}; evs = GAME.update(realDt * slowK * (window.__tsc || 1), inp); }
      handle(evs);
      fogT += realDt; if (fogT > 0.2) { fogT = 0; fog(); hud(); ombar(); dayTick(); guideTick(); }
      saveT += realDt; if (saveT > 8) { saveT = 0; saveRun(); }
      dangerCheck(); zoneCheck(false); pst();
      if (!paused() && !document.querySelector('.mask')) { if (S.partOffer) partBox(); else if (S.boonQ > 0) boonBox(); }
      if (!paused() && S.ready && S.bossDone && S.stage < 5 && !evoAsked && !document.querySelector('.mask')) { evoAsked = 1; setTimeout(() => { if (scr === 'game' && GAME.S.ready && !document.querySelector('.mask')) evoBox(); }, 1400); }
    }
    draw(now / 1000); drawn++;
    if (!document.hidden) raf = requestAnimationFrame(frame);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && scr === 'game') { if (bt) btGo(); else go(); } });

  // ---------- 地形：五方五种地貌，整张先画成一张大图 ----------
  const TT = PAINT.TT, FT = PAINT.FT;
  const hsh = (x, y, k) => { const v = Math.sin(x * 12.9898 + y * 78.233 + k * 37.719) * 43758.5453; return v - Math.floor(v); };
  function vnoise(x, y, k) {   // 平滑的值噪声：一片一片的深浅
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, s = t => t * t * (3 - 2 * t);
    const a = hsh(xi, yi, k), b = hsh(xi + 1, yi, k), c = hsh(xi, yi + 1, k), d = hsh(xi + 1, yi + 1, k);
    return a + (b - a) * s(xf) + (c - a) * s(yf) + (a - b - c + d) * s(xf) * s(yf);
  }
  // 每一方的地色：[底色, 亮斑, 暗斑]
  const BIOME = { 木: ['#3d6a30', '#5e9142', '#2a4d22'], 火: ['#5a2c1c', '#7a3a20', '#3a1a12'], 金: ['#9a8a5e', '#bfae7c', '#76684a'], 水: ['#5d7284', '#9cb4c6', '#41566a'], 土: ['#7a6236', '#9a7e46', '#5a4626'] };
  const hexc = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  const BIO = {}; for (const e in BIOME) BIO[e] = BIOME[e].map(hexc);
  const OBST = { 木: ['pine', 'pine', 'herb', 'pine'], 火: ['deadtree', 'rock', 'deadtree', 'rock'], 金: ['crystal', 'rock', 'crystal'], 水: ['iceblock', 'iceblock', 'rock'], 土: ['mound', 'rock', 'mound'] };
  // 地形和云都交给 PAINT（山海图画法）；字体没加载好就等它好了再画一遍
  function buildTerrain() {
    terr = PAINT.terrain(GAME); PAINT.resetFog(); fog();
    if (document.fonts && !document.fonts.check('400 40px "Ma Shan Zheng"')) document.fonts.load('400 40px "Ma Shan Zheng"').then(() => { if (scr === 'game' && GAME.S) terr = PAINT.terrain(GAME); }).catch(() => {});
  }
  function fog() { if (GAME.S) fogc = PAINT.fog(GAME, GAME.sight()); }

  // ---------- 画 ----------
  // 镜头：往外拉得比你长得慢（慢半拍跟上），所以你会先在屏幕上胀大，镜头再慢慢退。过场（cine）时镜头另算。
  let camVC = 0, camT = 0, pDisp = 0, pVel = 0, cine = null, brT = null, sinkK = 0, wasPc = 0, landT = 0, pnT = 0;
  const hitF = new Map();
  function camTick() {
    const now = performance.now(), dt = Math.min(0.1, (now - (camT || now)) / 1000); camT = now;
    const tv = GAME.viewCols(), tp = GAME.pSize();
    if (!camVC || Math.abs(camVC - tv) > tv) camVC = tv; else camVC += (tv - camVC) * Math.min(1, dt * 0.9);
    // 身子：弹簧，长一下会先鼓过头再落回来
    if (!pDisp || Math.abs(pDisp - tp) > tp) { pDisp = tp; pVel = 0; }
    pVel += (tp - pDisp) * 140 * dt; pVel *= Math.pow(0.0025, dt); pDisp += pVel * dt;
  }
  function cam() {
    const S = GAME.S, P = S.P, n = S.n, pk = Math.max(0, 1 - (performance.now() - punchT) / 260);
    let vc = camVC || GAME.viewCols();
    if (cine) vc = cine.vc(performance.now());
    TS = W / vc * (1 + 0.05 * pk * pk);
    const vh = H / TS;
    const cx = vc >= n ? n / 2 : clamp(P.x, vc / 2, Math.max(vc / 2, n - vc / 2)), cy = vh >= n ? n / 2 : clamp(P.y, vh / 2, Math.max(vh / 2, n - vh / 2));
    return [W / 2 - cx * TS, H / 2 - cy * TS];
  }
  const pSizeD = () => (pDisp || GAME.pSize()) * (cine && cine.grow ? cine.grow(performance.now()) : 1);
  const RING = m => { if (m.boss) return '#b8860b'; if (GAME.gulpable(m)) return '#2e8a3c'; const r = GAME.relOf(m); return r < 0 ? '#6a5a44' : r < 3 ? '#d08a10' : '#c0281a'; };
  function drawSpr(art, face, cx, by, sz, alpha, flash) {
    const flip = (face > 0) !== ART.faceR(art.spr);
    const c = ART.get(art.spr, art.tint, { flip }); if (!c) return;
    ctx.globalAlpha = alpha == null ? 1 : alpha;
    ctx.drawImage(c, Math.round(cx - sz / 2), Math.round(by - sz), Math.round(sz), Math.round(sz));
    if (flash) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.6 * flash; ctx.drawImage(c, Math.round(cx - sz / 2), Math.round(by - sz), Math.round(sz), Math.round(sz)); ctx.globalCompositeOperation = 'source-over'; }
    ctx.globalAlpha = 1;
  }
  // 部件：画在身上哪儿（相对你那张图的中心 X、脚底 BY、大小 sz；f 朝向）
  const PART_AT = {
    wing:  { dx: -0.1, dy: 0.86, s: 0.62, back: 1, flap: 1 }, fin: { dx: -0.02, dy: 0.86, s: 0.5, back: 1 },
    tails: { dx: -0.5, dy: 0.62, s: 0.55, back: 1 }, snake: { dx: -0.5, dy: 0.48, s: 0.5, back: 1 },
    shell: { dx: -0.12, dy: 0.74, s: 0.7, back: 1 }, horn: { dx: 0.26, dy: 0.98, s: 0.4 }, eye: { dx: 0.24, dy: 0.72, s: 0.3 },
    face:  { dx: 0.34, dy: 0.56, s: 0.36 }, fang: { dx: 0.36, dy: 0.36, s: 0.32 }, arms: { dx: 0.2, dy: 0.3, s: 0.46 }, hoof: { dx: 0, dy: 0.1, s: 0.78, back: 1 },
  };
  // 脸朝你的形态（九尾狐、青虺、犀渠、刑天……）：头在正中间，部件左右对称地长（数是头的高度，占身高几成）
  const FRONT = { snake: 0.78, toad: 0.66, fox: 0.72, bull: 0.72, wolfking32: 0.74, xingtian32: 0.56, snakemother32: 0.8, xiangliu32: 0.8, firecrow: 0.7, dijiang32: 0.58 };
  function frontAt(id, hy) {
    const pair = (o, w) => [Object.assign({}, o, { dx: -w, side: -1 }), Object.assign({}, o, { dx: w, side: 1 })];
    switch (id) {
      case 'wing': return pair({ dy: hy - 0.04, s: 0.52, back: 1, flap: 1 }, 0.36);
      case 'fin': return pair({ dy: 0.46, s: 0.4, back: 1 }, 0.36);
      case 'arms': return pair({ dy: 0.36, s: 0.38 }, 0.34);
      case 'hoof': return pair({ dy: 0.1, s: 0.36, back: 1 }, 0.16);
      case 'tails': return [{ dx: 0, dy: 0.6, s: 0.72, back: 1 }];
      case 'snake': return [{ dx: 0.3, dy: 0.22, s: 0.46, back: 1, side: 1 }];
      case 'shell': return [{ dx: 0, dy: 0.56, s: 0.86, back: 1 }];
      case 'horn': return [{ dx: 0, dy: hy + 0.2, s: 0.34 }];
      case 'eye': return [{ dx: 0, dy: hy + 0.06, s: 0.22 }];
      case 'face': return [{ dx: 0, dy: hy - 0.04, s: 0.3 }];
      case 'fang': return [{ dx: 0, dy: hy - 0.17, s: 0.26 }];
    }
    return [];
  }
  function drawParts(c2, P, X, BY, sz, face, back, t) {
    if (!P.parts || !P.parts.length) return;
    const hy = P.form && FRONT[FORMS[P.form].spr];
    for (const id of P.parts) {
      const list = hy ? frontAt(id, hy) : [PART_AT[id]];
      for (const a of list) {
        if (!a || !!a.back !== back) continue;
        const lv = GAME.partLv(id), k = 1 + 0.12 * (lv - 1), w = sz * a.s * k, sd = a.side || 0;
        const cx = hy ? X + sz * a.dx : X + face * sz * a.dx, cy = BY - sz * a.dy;
        const c = ART.get('pt_' + id, null, { flip: hy ? sd < 0 : face > 0 }); if (!c) continue;
        c2.save(); c2.translate(cx, cy);
        if (a.flap) c2.rotate((hy ? sd : face) * -0.18 * Math.sin(t * 9));
        c2.drawImage(c, -w / 2, -w / 2, w, w); c2.restore();
      }
    }
  }
  function drawSprX(art, face, cx, cy, w, h, ang, alpha) {
    const flip = (face > 0) !== ART.faceR(art.spr), c = ART.get(art.spr, art.tint, { flip }); if (!c) return;
    ctx.save(); ctx.translate(cx, cy); if (ang) ctx.rotate(ang); ctx.globalAlpha = alpha == null ? 1 : alpha;
    ctx.drawImage(c, -w / 2, -h / 2, w, h); ctx.restore();
  }
  function draw(t) {
    const S = GAME.S; if (!S || !ctx) return;
    camTick();
    const P = S.P, n = S.n, [ox, oy] = cam();
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#cdbf9c'; ctx.fillRect(0, 0, W, H);
    const x0 = Math.max(0, Math.floor(-ox / TS)), y0 = Math.max(0, Math.floor(-oy / TS)), x1 = Math.min(n, Math.ceil((W - ox) / TS)), y1 = Math.min(n, Math.ceil((H - oy) / TS));
    ctx.imageSmoothingEnabled = true;
    if (terr) ctx.drawImage(terr, x0 * TT, y0 * TT, (x1 - x0) * TT, (y1 - y0) * TT, ox + x0 * TS, oy + y0 * TS, (x1 - x0) * TS, (y1 - y0) * TS);
    ctx.imageSmoothingEnabled = false;
    // 大水漫上来的地、大旱干了的池底：盖在地图上（一笔圆的连成一片）
    const om = S.omen;
    if (om && (om.k === 'shui' || om.k === 'han')) {
      const fl = om.k === 'shui', want = fl ? GAME.T_FLOOD : GAME.T_DRY, cells = [];
      for (let ty = Math.max(0, y0 - 1); ty < Math.min(n, y1 + 1); ty++) for (let tx = Math.max(0, x0 - 1); tx < Math.min(n, x1 + 1); tx++) if (S.tiles[ty * n + tx] === want) cells.push([tx, ty]);
      if (cells.length) {
        ctx.beginPath(); for (const [tx, ty] of cells) { const X = ox + (tx + 0.5) * TS, Y = oy + (ty + 0.5) * TS, r = TS * (fl ? 0.7 : 0.76); ctx.moveTo(X + r, Y); ctx.arc(X, Y, r, 0, 6.283); }
        ctx.fillStyle = fl ? 'rgba(120,160,178,.62)' : 'rgba(198,170,118,.96)'; ctx.fill();
        ctx.lineWidth = 1.1; ctx.strokeStyle = fl ? 'rgba(34,66,92,.38)' : 'rgba(96,64,32,.5)';
        for (const [tx, ty] of cells) {
          const X = ox + tx * TS, Y = oy + ty * TS, h1 = hsh(tx, ty, 3), h2 = hsh(tx, ty, 4);
          ctx.beginPath();
          if (fl) { const ph = (t * 0.6 + h1) % 1; ctx.arc(X + TS * (0.3 + 0.4 * h2), Y + TS * (0.3 + 0.4 * ph), TS * 0.2, Math.PI * 1.1, Math.PI * 1.9); }
          else { ctx.moveTo(X + TS * h1, Y + TS * 0.1); ctx.lineTo(X + TS * 0.5, Y + TS * 0.5); ctx.lineTo(X + TS * 0.95, Y + TS * h2); ctx.moveTo(X + TS * 0.5, Y + TS * 0.5); ctx.lineTo(X + TS * h2, Y + TS * 0.92); }
          ctx.stroke();
        }
      }
    }
    // 河：水面上一道道往下游走的细纹（只画看得见的那几格）
    if (S.flow) { ctx.strokeStyle = 'rgba(240,248,250,.55)'; ctx.lineWidth = 1.5; ctx.lineCap = 'round';
      for (let ty = y0; ty < y1; ty++) for (let tx = x0; tx < x1; tx++) { const i = ty * n + tx, f = S.flow[i]; if (!f || S.tiles[i] !== GAME.T_RIVER) continue; const [fx, fy] = DIR8U[f - 1], k = Math.hypot(fx, fy), ph = (t * (S.deco[i] === 1 ? 1.6 : 0.6) + hsh(tx, ty, 9)) % 1, cx2 = ox + (tx + 0.5 + fx / k * (ph - 0.5) * 0.8) * TS, cy2 = oy + (ty + 0.5 + fy / k * (ph - 0.5) * 0.8) * TS; ctx.globalAlpha = Math.sin(ph * Math.PI); ctx.beginPath(); ctx.moveTo(cx2 - fx / k * TS * 0.12, cy2 - fy / k * TS * 0.12); ctx.lineTo(cx2 + fx / k * TS * 0.12, cy2 + fy / k * TS * 0.12); ctx.stroke(); }
      ctx.globalAlpha = 1; }
    // 云底下的东西：去过的地方才看得见
    for (const q of S.caches || []) {
      if (q.got) continue; const tx = Math.floor(q.x), ty = Math.floor(q.y); if (!S.seen[ty * n + tx]) continue;
      const X = ox + q.x * TS, Y = oy + q.y * TS, s2 = TS * 0.5, b2 = Math.sin(t * 3 + q.id) * 2;
      ctx.fillStyle = 'rgba(43,33,24,.3)'; ctx.beginPath(); ctx.ellipse(X, Y + s2 * 0.4, s2 * 0.45, s2 * 0.14, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = q.k === 'scroll' ? 'rgba(178,52,30,.75)' : 'rgba(216,180,90,.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(X, Y + s2 * 0.4, s2 * (0.55 + 0.08 * Math.sin(t * 4)), s2 * 0.18, 0, 0, 7); ctx.stroke();
      const c = ART.get(q.k === 'cave' ? 'chest' : q.k); if (c) ctx.drawImage(c, Math.round(X - s2 / 2), Math.round(Y - s2 / 2 + b2), Math.round(s2), Math.round(s2));
    }
    // 还没走到的名山：脚下一圈朱红虚线
    for (const mk of S.marks || []) { if (mk.done || !GAME.visible(mk.x, mk.y)) continue; const X = ox + mk.x * TS, Y = oy + mk.y * TS; ctx.strokeStyle = `rgba(178,52,30,${0.5 + 0.3 * Math.sin(t * 3)})`; ctx.lineWidth = 2; ctx.setLineDash([6, 5]); ctx.beginPath(); ctx.ellipse(X, Y, mk.r * TS, mk.r * TS * 0.55, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
    for (const sp of S.springs) if (sp.cd > 0) { ctx.fillStyle = 'rgba(60,44,28,.5)'; ctx.beginPath(); ctx.ellipse(ox + (sp.x + 0.5) * TS, oy + (sp.y + 0.56) * TS, TS * 0.42, TS * 0.28, 0, 0, 7); ctx.fill(); }
    const guo = ART.get('sh_guo');
    for (const it of S.items) if (GAME.visible(it.x, it.y)) { const X = ox + it.x * TS, Y = oy + it.y * TS, s = TS * 0.55; ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(X, Y + s * 0.42, s * 0.35, s * 0.1, 0, 0, 7); ctx.fill(); if (guo) ctx.drawImage(guo, Math.round(X - s / 2), Math.round(Y - s / 2 + Math.sin(t * 2 + it.x) * 1.5), Math.round(s), Math.round(s)); }
    // 奇遇：灵脉是一圈会呼吸的光，蛋画成蛋
    for (const e of S.events || []) {
      if (e.k !== 'mai' || !GAME.visible(e.x, e.y)) continue;
      const X = ox + e.x * TS, Y = oy + e.y * TS, k = 0.5 + 0.5 * Math.sin(t * 3), r = TS * 1.3;
      const g = ctx.createRadialGradient(X, Y, 2, X, Y, r); g.addColorStop(0, EC2[e.el] + 'cc'); g.addColorStop(0.6, EC2[e.el] + '44'); g.addColorStop(1, EC2[e.el] + '00');
      ctx.fillStyle = g; ctx.globalAlpha = 0.6 + 0.4 * k; ctx.beginPath(); ctx.ellipse(X, Y, r, r * 0.6, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
      ctx.strokeStyle = '#fff4c8'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(X, Y, r * (0.6 + 0.2 * k), r * (0.36 + 0.12 * k), 0, 0, 7); ctx.stroke();
      if (e.on) { ctx.fillStyle = '#fff4c8'; ctx.font = '700 11px "Noto Sans SC"'; ctx.textAlign = 'center'; ctx.fillText(Math.ceil(e.on) + '秒', X, Y - r * 0.7); }
    }
    for (const it of S.items) if (it.egg && GAME.visible(it.x, it.y)) { const X = ox + it.x * TS, Y = oy + it.y * TS, s = TS * 0.26; ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(X, Y + s, s, s * 0.3, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#f4eedc'; ctx.beginPath(); ctx.ellipse(X, Y, s * 0.8, s, 0, 0, 7); ctx.fill(); ctx.fillStyle = EC2[it.el]; ctx.fillRect(X - 3, Y - 3, 3, 3); ctx.fillRect(X + 2, Y + 2, 3, 3); ctx.strokeStyle = '#6a5a40'; ctx.lineWidth = 1; ctx.stroke(); }
    ctx.imageSmoothingEnabled = true;
    if (fogc) ctx.drawImage(fogc, x0 * FT, y0 * FT, (x1 - x0) * FT, (y1 - y0) * FT, ox + x0 * TS, oy + y0 * TS, (x1 - x0) * TS, (y1 - y0) * TS);
    if (cine && cine.old) {   // 上一蜕的地图缩成脚下这一小块
      const k = clamp((performance.now() - cine.t0) / cine.dur, 0, 1), a = k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4, wv = cine.oldW * TS, cx2 = ox + (S.nest.x + 0.5) * TS, cy2 = oy + (S.nest.y + 0.5) * TS;
      ctx.save(); ctx.globalAlpha = a; ctx.imageSmoothingEnabled = true; ctx.drawImage(cine.old, cx2 - wv / 2, cy2 - wv / 2, wv, wv);
      ctx.strokeStyle = 'rgba(43,33,24,.8)'; ctx.lineWidth = 2; ctx.strokeRect(cx2 - wv / 2, cy2 - wv / 2, wv, wv); ctx.restore(); ctx.imageSmoothingEnabled = false;
    }
    ctx.imageSmoothingEnabled = false;
    // 见过的霸主、四方凶兽的巢（不在视野里也标出来）
    if (S.bossSeen && !S.bossDone && S.bossAt) { const b = S.mons.find(m => m.boss === 1); if (b && !GAME.visible(b.x, b.y)) seal(ox + b.home.x * TS, oy + b.home.y * TS, '霸'); }
    if (S.stage === 5) for (const m of S.mons) if (m.boss === 2 && !GAME.visible(m.x, m.y)) seal(ox + m.home.x * TS, oy + m.home.y * TS, '凶');
    // 妖物 + 你，按 y 排
    const ents = [], R0 = GAME.suckR(), now0 = performance.now(), chomp = Math.max(0, 1 - (now0 - chompT) / 170);
    for (const m of S.mons) if (m.hp > 0 && GAME.monVis(m)) ents.push(m);
    for (const q of S.fry) if (GAME.visible(q.x, q.y)) ents.push(q);
    ents.push(P); ents.sort((a, b) => a.y - b.y);
    const pX = ox + P.x * TS, pY = oy + P.y * TS, pSz = TS * pSizeD(), mX = pX + P.face * pSz * 0.3, mY = pY - pSz * 0.12;
    let sucking = 0;
    const fl = new Map();
    for (const q of S.fry) if (!q.suck && GAME.visible(q.x, q.y)) { let o = fl.get(q.f); if (!o) fl.set(q.f, o = { n: 0, x: 0, y: 0, sp: q.sp, s: 0 }); o.n++; o.x += q.x; o.y += q.y; o.s = Math.max(o.s, q.s); }
    for (const e of ents) {
      if (e.f !== undefined) {   // 小东西：不画圈不标数，飞的离地扑腾，被吸的越近越小，拖一道吸痕
        const q = e, sp = SPECIES[q.sp], d = Math.hypot(q.x - P.x, q.y - P.y), X = ox + q.x * TS;
        let sz = TS * GAME.fSize(q);
        const BY = oy + q.y * TS + sz * 0.32, up = sp.fly ? TS * 0.14 + Math.sin(t * 15 + q.id) * TS * 0.04 : sp.swim ? -sz * 0.08 : 0, art = sp._art || (sp._art = { spr: sp.spr, tint: null });
        if (q.suck > 0) {   // 被吸：越近越小、朝着嘴拉长，后面拖一道墨痕
          sucking++;
          const k = clamp(1 - d / R0, 0, 1), dx = mX - X, dy = mY - (BY - sz * 0.4), ang = Math.atan2(dy, dx) - (dx < 0 ? Math.PI : 0);
          sz *= 0.35 + 0.65 * (1 - k);
          ctx.strokeStyle = 'rgba(43,33,24,.28)'; ctx.lineWidth = Math.max(1, sz * 0.16); ctx.beginPath(); ctx.moveTo(X - dx * 0.25, BY - sz * 0.4 - dy * 0.25); ctx.lineTo(X, BY - sz * 0.4); ctx.stroke();
          drawSprX(art, dx > 0 ? 1 : -1, X, BY - sz * 0.45, sz * (1 + 0.7 * k), sz * (1 - 0.35 * k), ang, 1);
          continue;
        }
        if (q.beach) {   // 搁浅：躺在泥上扑腾
          ctx.fillStyle = 'rgba(60,40,20,.25)'; ctx.beginPath(); ctx.ellipse(X, BY, sz * 0.34, sz * 0.09, 0, 0, 7); ctx.fill();
          drawSprX(art, q.face, X, BY - sz * 0.3 - Math.abs(Math.sin(q.a)) * sz * 0.12, sz, sz * 0.8, 0.5 + 0.45 * Math.sin(q.a), 1);
          if (GAME.fryEd(q)) { ctx.fillStyle = 'rgba(30,100,44,.85)'; ctx.fillRect(X - 2, BY - sz * 0.85, 4, 4); }
          continue;
        }
        ctx.fillStyle = sp.swim ? 'rgba(60,100,130,.18)' : 'rgba(43,33,24,.2)'; ctx.beginPath(); ctx.ellipse(X, BY, sz * 0.3, sz * 0.08, 0, 0, 7); ctx.fill();
        drawSpr(art, q.face, X, BY - up, sz, sp.swim ? 0.9 : 1);
        continue;
      }
      const me = e === P, lp = lastPos.get(me ? 0 : e.id), moving = lp && Math.hypot(lp[0] - e.x, lp[1] - e.y) > 0.001;
      let X = ox + e.x * TS;
      if (me && brT && now0 - brT.t0 < 200) { const k = Math.sin(Math.PI * (now0 - brT.t0) / 200); X += (brT.x - P.x) * TS * 0.4 * k; }
      lastPos.set(me ? 0 : e.id, [e.x, e.y]);
      const bob = moving ? Math.abs(Math.sin(t * 11 + (me ? 0 : e.id))) * TS * 0.06 : 0;
      if (me) {
        const sz = TS * pSizeD(), BY = oy + e.y * TS + sz * 0.32, sqx = 1 + 0.16 * chomp * chompK, sqy = 1 - 0.11 * chomp * chompK;
        ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.ellipse(X, BY, sz * 0.36, sz * 0.11, 0, 0, 7); ctx.fill();
        const topEl = EL.slice().sort((a, b) => P.ling[b] - P.ling[a])[0], hasL = P.ling[topEl] > 0;
        if (hasL) { const g = ctx.createRadialGradient(X, BY, 2, X, BY, sz * 0.55); g.addColorStop(0, EC2[topEl] + '66'); g.addColorStop(1, EC2[topEl] + '00'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(X, BY, sz * 0.55, sz * 0.2, 0, 0, 7); ctx.fill(); }
        ctx.strokeStyle = hasL ? EC2[topEl] : 'rgba(240,212,138,.9)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(X, BY, sz * 0.4, sz * 0.13, 0, 0, 7); ctx.stroke();
        if (P.slide) { ctx.strokeStyle = 'rgba(80,120,140,.55)'; ctx.lineWidth = 2; for (let i = -1; i <= 1; i += 2) { ctx.beginPath(); ctx.moveTo(X + i * sz * 0.15, BY); ctx.lineTo(X + i * sz * 0.15 - (P.vx || 0) * TS * 0.35, BY - (P.vy || 0) * TS * 0.35); ctx.stroke(); } }   // 冰上滑：脚下两道擦痕
        if (P.sinkT > 0.3) { const k = Math.min(1, P.sinkT / 2.5); ctx.strokeStyle = 'rgba(140,100,40,.7)'; ctx.lineWidth = 2; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(X, BY - 2, sz * (0.3 + i * 0.12) * (1 + 0.1 * Math.sin(t * 4 + i)), sz * (0.09 + i * 0.04), 0, 0, 7); ctx.stroke(); } sinkK = k; } else sinkK = 0;
        if (P.wade) {   // 蹚水：脚下一圈圈水纹
          for (let i = 0; i < 2; i++) { const ph = (t * 1.6 + i * 0.5) % 1; ctx.strokeStyle = `rgba(40,70,100,${0.55 * (1 - ph)})`; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(X, BY - 2, sz * (0.3 + 0.35 * ph), sz * (0.09 + 0.1 * ph), 0, 0, 7); ctx.stroke(); }
        }
        const lvp = Math.max(0, 1 - (now0 - lvT) / 450), lvs = 1 + 0.1 * lvp * lvp;
        if (P.swal) continue;   // 在别人肚子里
        // 扑：身子拉长、离地一跳、后面拖几道残影；落地压扁一下
        const pc = P.pc, art = ART.formArt(P.form);
        if (pc) { if (!wasPc) { trail = []; pnT = now0; } trail.push([P.x, P.y, now0]); }
        else if (wasPc) landT = now0;
        wasPc = pc ? 1 : 0;
        trail = trail.filter(q => now0 - q[2] < 150);
        const pk = pc ? clamp(pc.t / pc.T, 0, 1) : 0, arc = pc ? Math.sin(Math.PI * pk) : 0, lk = Math.max(0, 1 - (now0 - landT) / 130);
        const ang = pc ? clamp(Math.atan2(pc.uy, Math.abs(pc.ux) + 0.001) * (pc.ux < 0 ? -1 : 1), -0.6, 0.6) * arc : 0;
        const ssx = sqx * (1 + 0.3 * arc + 0.14 * lk), ssy = sqy * (1 - 0.16 * arc - 0.12 * lk), hop = sz * 0.22 * arc;
        for (let i = 0; i < trail.length - 1; i += 2) { const q = trail[i], a = 0.28 * (1 - (now0 - q[2]) / 150); drawSprX(art, P.face, ox + q[0] * TS, oy + q[1] * TS + sz * 0.32 - hop * 0.6 - sz * ssy / 2, sz * ssx, sz * ssy, ang, a); }
        drawParts(ctx, P, X, BY - bob - hop, sz * lvs, P.face, true, t);
        drawSprX(art, P.face, X, BY - bob - hop - sz * ssy * lvs / 2 + sinkK * sz * 0.3, sz * ssx * lvs, sz * ssy * lvs * (1 - sinkK * 0.3), ang, P.inv > 0 && !pc ? 0.55 + 0.35 * Math.abs(Math.sin(t * 8)) : P.hide ? 0.78 : 1);
        drawParts(ctx, P, X, BY - bob - hop, sz * lvs, P.face, false, t);
        if (P.stunT > 0) { ctx.font = '400 15px "Ma Shan Zheng",serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffd75a'; ctx.strokeStyle = '#1a0e08'; ctx.lineWidth = 3; ctx.strokeText('晕', X, BY - sz - 6); ctx.fillText('晕', X, BY - sz - 6); }
        // 扑劲：头顶几颗金点（按住瞄的时候、刚扑完、没满的时候）
        const mxc = GAME.pcMax(), chn = Math.floor(P.ch || 0);
        if (aim || chn < mxc || now0 - pnT < 900) {
          const r2 = 4, gap = 11, x0 = X - (mxc - 1) * gap / 2, y2 = BY - sz * lvs - hop - 9;
          for (let i = 0; i < mxc; i++) { ctx.beginPath(); ctx.arc(x0 + i * gap, y2, r2, 0, 7); ctx.fillStyle = i < chn ? '#f0c85a' : 'rgba(26,14,8,.55)'; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = '#1a0e08'; ctx.stroke(); }
        }
        if (P.hide) {   // 藏着：身前几笔芦苇／树叶挡着，头上一个淡「藏」字
          const wood = GAME.tileAt(P.x, P.y) === GAME.T_WOOD; ctx.strokeStyle = wood ? 'rgba(40,80,44,.85)' : 'rgba(90,100,48,.85)'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
          for (let i = 0; i < 6; i++) { const px = X - sz * 0.4 + i * sz * 0.16, h = sz * (0.4 + 0.15 * ((i * 7) % 3)), sw = Math.sin(t * 2 + i) * 3; ctx.beginPath(); ctx.moveTo(px, BY + 2); ctx.quadraticCurveTo(px + sw, BY - h * 0.5, px + sw * 2, BY - h); ctx.stroke(); }
          ctx.font = '400 13px "Ma Shan Zheng",serif'; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(43,33,24,.7)'; ctx.fillText('藏', X, BY - sz - 6);
        }
        if (sucking || P.bigT > 0) {   // 嘴前一个旋涡；大吸的时候整圈都在转
          const big = P.bigT > 0, nn = big ? 6 : 3;
          ctx.save(); ctx.translate(mX, mY); ctx.lineCap = 'round';
          for (let i = 0; i < nn; i++) { const a0 = -t * (big ? 11 : 7) + i * (6.283 / nn), r = R0 * TS * (big ? 0.3 + (i % 3) * 0.22 : 0.22 + i * 0.12); ctx.strokeStyle = `rgba(40,70,100,${big ? 0.55 : 0.5 - i * 0.12})`; ctx.lineWidth = big ? 3 : 2.4 - i * 0.5; ctx.beginPath(); ctx.arc(0, 0, r, a0, a0 + (big ? 2.2 : 1.5)); ctx.stroke(); }
          if (big) { ctx.strokeStyle = 'rgba(40,70,100,.18)'; ctx.lineWidth = 2; ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.arc(0, 0, R0 * TS, 0, 6.283); ctx.stroke(); ctx.setLineDash([]); }
          ctx.restore();
        }
        if (P.cN >= 5 && S.time - P.cT < 2.5) {   // 连吞数挂在头顶
          const a = clamp((2.5 - (S.time - P.cT)) * 1.5, 0, 1), fs = Math.min(22, 12 + P.cN * 0.12);
          ctx.globalAlpha = a; ctx.font = `400 ${fs}px "Ma Shan Zheng",serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
          ctx.lineWidth = 3; ctx.strokeStyle = '#1a0e08'; ctx.strokeText('连吞 ' + P.cN, X, BY - sz - 18); ctx.fillStyle = P.cN >= 30 ? '#ffb04a' : '#ffe9b0'; ctx.fillText('连吞 ' + P.cN, X, BY - sz - 18); ctx.globalAlpha = 1;
        }
        continue;
      }
      const m = e, sz = TS * GAME.mSize(m), BY = oy + m.y * TS + sz * 0.32, hf = hitF.get(m.id), fla = hf ? Math.max(0, 1 - (now0 - hf) / 180) : 0;
      if (hf && !fla) hitF.delete(m.id);
      if (m.suck > 0) { sucking++; const k = clamp(1 - Math.hypot(m.x - P.x, m.y - P.y) / R0, 0, 1), dx = mX - X, dy = mY - (BY - sz * 0.4), ang = Math.atan2(dy, dx) - (dx < 0 ? Math.PI : 0); drawSprX(ART.monArt(m), dx > 0 ? 1 : -1, X, BY - sz * 0.45, sz * (1 + 0.6 * k) * (0.45 + 0.55 * (1 - k)), sz * (1 - 0.35 * k) * (0.45 + 0.55 * (1 - k)), ang, 1); continue; }
      ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(X, BY, sz * 0.34, sz * 0.1, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = RING(m); ctx.lineWidth = m.boss ? 3 : 2; ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.ellipse(X, BY, sz * 0.38, sz * 0.12, 0, 0, 7); ctx.stroke(); ctx.globalAlpha = 1;
      const A = m.atk;
      if (A && A.ph === 'tele') {   // 要扑你了：脚下红光越收越紧，头上「！」，扑的方向一道红虚线
        const k = clamp(1 - A.t / A.T, 0, 1), pul = 0.5 + 0.5 * Math.sin(t * (14 + 20 * k));
        ctx.strokeStyle = `rgba(210,40,30,${0.45 + 0.5 * pul})`; ctx.lineWidth = 3 + 2 * k; ctx.beginPath(); ctx.ellipse(X, BY, sz * (0.75 - 0.3 * k), sz * (0.25 - 0.1 * k), 0, 0, 7); ctx.stroke();
        if (A.k === 'lunge' || A.k === 'swallow' || A.k === 'triple' || A.k === 'tongue') {
          const dx = A.tx - m.x, dy = A.ty - m.y, dd = Math.hypot(dx, dy) || 1, L = A.k === 'tongue' ? 4.2 : Math.min(dd + 0.9, 2.6 + GAME.mSize(m) * 0.8), ex = X + dx / dd * L * TS, ey = oy + m.y * TS + dy / dd * L * TS;
          ctx.strokeStyle = `rgba(200,30,24,${0.25 + 0.6 * k})`; ctx.lineWidth = A.k === 'tongue' ? (0.55 + GAME.pSize() * 0.3) * TS * 2 * (0.3 + 0.7 * k) : Math.max(3, sz * 0.35); ctx.lineCap = 'round'; ctx.globalAlpha = A.k === 'tongue' ? 0.35 : 0.5;
          ctx.beginPath(); ctx.moveTo(X, oy + m.y * TS); ctx.lineTo(ex, ey); ctx.stroke(); ctx.globalAlpha = 1;
          ctx.setLineDash([7, 6]); ctx.lineWidth = 2; ctx.strokeStyle = `rgba(150,16,12,${0.5 + 0.5 * k})`; ctx.beginPath(); ctx.moveTo(X, oy + m.y * TS); ctx.lineTo(ex, ey); ctx.stroke(); ctx.setLineDash([]);
          const an = Math.atan2(ey - oy - m.y * TS, ex - X); ctx.save(); ctx.translate(ex, ey); ctx.rotate(an); ctx.fillStyle = `rgba(170,20,16,${0.5 + 0.5 * k})`; ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(-7, -7); ctx.lineTo(-7, 7); ctx.closePath(); ctx.fill(); ctx.restore();
        } else {   // 震、吼：一圈；落雷：落点一圈。里面一层越涨越满，涨满了就落下来
          const cx2 = A.k === 'thunder' ? ox + A.tx * TS : X, cy2 = A.k === 'thunder' ? oy + A.ty * TS : oy + m.y * TS, rr = A.r * TS;
          ctx.fillStyle = `rgba(200,30,24,${0.1 + 0.12 * k})`; ctx.beginPath(); ctx.ellipse(cx2, cy2, rr, rr * 0.62, 0, 0, 7); ctx.fill();
          ctx.fillStyle = `rgba(200,30,24,${0.22 + 0.2 * k})`; ctx.beginPath(); ctx.ellipse(cx2, cy2, rr * k, rr * 0.62 * k, 0, 0, 7); ctx.fill();
          ctx.strokeStyle = 'rgba(150,16,12,.85)'; ctx.lineWidth = 2; ctx.setLineDash([6, 5]); ctx.beginPath(); ctx.ellipse(cx2, cy2, rr, rr * 0.62, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]);
        }
        ctx.font = `400 ${Math.round(20 + 8 * k)}px "Ma Shan Zheng",serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.lineWidth = 3; ctx.strokeStyle = '#1a0e08'; ctx.strokeText('！', X, BY - sz - 18); ctx.fillStyle = '#ff4a30'; ctx.fillText('！', X, BY - sz - 18);
      } else if (A && A.ph === 'go') {   // 扑出去了：身后几道速度线
        ctx.strokeStyle = 'rgba(43,33,24,.55)'; ctx.lineWidth = 2; for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(X - A.ux * sz * 0.4 + A.uy * i * sz * 0.15, BY - sz * 0.45 - A.uy * sz * 0.4 - A.ux * i * sz * 0.15); ctx.lineTo(X - A.ux * sz * 1.1 + A.uy * i * sz * 0.15, BY - sz * 0.45 - A.uy * sz * 1.1 - A.ux * i * sz * 0.15); ctx.stroke(); }
      }
      if (m.tired > 0 && !m.sleep) {   // 扑空了在喘：这时候咬它最狠
        ctx.strokeStyle = `rgba(240,200,80,${0.6 + 0.4 * Math.sin(t * 12)})`; ctx.lineWidth = 2.5; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.ellipse(X, BY, sz * 0.55, sz * 0.18, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]);
        ctx.font = '400 14px "Ma Shan Zheng",serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.lineWidth = 3; ctx.strokeStyle = '#1a0e08'; ctx.strokeText('喘·咬它', X, BY - sz - 18); ctx.fillStyle = '#ffd75a'; ctx.fillText('喘·咬它', X, BY - sz - 18);
      }
      if (P.swal && P.swal.id === m.id) { const k = 0.5 + 0.5 * Math.sin(t * 16); ctx.strokeStyle = `rgba(255,215,90,${0.5 + 0.5 * k})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(X, BY - sz * 0.45, sz * (0.42 + 0.05 * k), sz * (0.4 + 0.05 * k), 0, 0, 7); ctx.stroke(); }
      drawSpr(ART.monArt(m), m.face, X + (fla ? (Math.random() - 0.5) * 4 : 0), BY - bob * (m.sleep ? 0 : 1), sz, 1, fla);
      if (m.sleep) { ctx.font = '400 13px "Ma Shan Zheng",serif'; ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(43,33,24,.75)'; const zz = (t * 0.8 + m.id * 0.13) % 1; ctx.globalAlpha = 1 - zz; ctx.fillText('z', X + sz * 0.22 + zz * 8, BY - sz * 0.9 - zz * 14); ctx.globalAlpha = 1; ctx.fillText('z', X + sz * 0.32, BY - sz * 1.0); }
      if (m.war && S.time - m.war < 1.3) { ctx.strokeStyle = 'rgba(178,40,24,.8)'; ctx.lineWidth = 2; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(X - sz * 0.2 + i * 5, BY - sz * 0.7); ctx.lineTo(X - sz * 0.05 + i * 5, BY - sz * 0.4); ctx.stroke(); } }
      // 题名：像古本插图旁边写的名字——墨字名，后面体型数字按圈色
      if (GAME.gulpable(m)) { ctx.font = '400 11px "Ma Shan Zheng",serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = 'rgba(30,100,44,.8)'; ctx.fillText(GAME.mname(m), X + sz * 0.3, BY - sz * 0.8); }
      else nameTag(GAME.mname(m), m.s, RING(m), X + sz * 0.26, BY - sz * 0.86);
      const dP = Math.hypot(m.x - P.x, m.y - P.y), emo = GAME.gulpable(m) && dP < 3.2 ? 'emo_sweat' : !m.boss && !m.atk && (m.angry > 0 || (m.chase > 0 && GAME.canAttack(m))) ? 'emo_angry' : null;
      if (emo) { const c = ART.get(emo); if (c) ctx.drawImage(c, X - sz * 0.42 - 8, BY - sz * 1.02 + Math.sin(t * 9 + m.id) * 2, 16, 16); }
      if (m.full > 0) seal(X - sz * 0.42, BY - sz * 0.7, '撑');
      if (m.lvF && now0 - m.lvF < 1400) { const k = (now0 - m.lvF) / 1400; ctx.strokeStyle = `rgba(46,138,60,${1 - k})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(X, BY, sz * (0.45 + 0.5 * k), sz * (0.15 + 0.16 * k), 0, 0, 7); ctx.stroke(); }
      if (m.boss || m.hunter || m.hurt || m.omen || m.stay) { ctx.fillStyle = m.stay ? '#7a6a2a' : m.omen ? '#2a5a8a' : m.hurt ? '#4f7466' : '#b9321f'; ctx.fillRect(X - 7, BY - sz - 16, 14, 14); ctx.fillStyle = '#ffe9c9'; ctx.font = '400 11px "Ma Shan Zheng",serif'; ctx.textAlign = 'center'; ctx.fillText(m.omen ? '兆' : m.boss === 2 ? '凶' : m.boss ? '霸' : m.hunter ? '敌' : m.stay ? '守' : '伤', X, BY - sz - 8.5); }
      const mhp = GAME.mstat(m).hp;
      if (!m.boss && m.hp < mhp * 0.92) { ctx.fillStyle = '#1a0c08'; ctx.fillRect(X - sz * 0.3, BY - sz - 2, sz * 0.6, 4); ctx.fillStyle = '#c23a20'; ctx.fillRect(X - sz * 0.3, BY - sz - 2, sz * 0.6 * clamp(m.hp / mhp, 0, 1), 4); }
      if (false) { ctx.strokeStyle = '#ff5a3a'; ctx.lineWidth = 2; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.ellipse(X, BY, sz * 0.5, sz * 0.17, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
    }
    ctx.textBaseline = 'middle';
    for (const o of fl.values()) if (o.n >= 3) {
      const X = ox + o.x / o.n * TS, Y = oy + o.y / o.n * TS - TS * 0.8, ok = o.s <= P.lv - 1, nm = SPECIES[o.sp].n, w1 = tw('400 13px "Ma Shan Zheng",serif', nm), col = ok ? 'rgba(30,100,44,.9)' : 'rgba(170,40,24,.9)';
      ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(246,238,216,.8)'; ctx.textAlign = 'left';
      ctx.font = '400 13px "Ma Shan Zheng",serif'; ctx.strokeText(nm, X - w1 / 2 - 6, Y); ctx.fillStyle = col; ctx.fillText(nm, X - w1 / 2 - 6, Y);
      ctx.font = SF; ctx.strokeText(String(o.s), X + w1 / 2 - 3, Y + 1); ctx.fillText(String(o.s), X + w1 / 2 - 3, Y + 1);
    }
    // 疫气：几团灰绿的毒雾
    if (om && om.k === 'yi' && om.clouds) for (const c of om.clouds) {
      const X = ox + c.x * TS, Y = oy + c.y * TS, r = c.r * TS; if (X < -r || Y < -r || X > W + r || Y > H + r) continue;
      const g = ctx.createRadialGradient(X, Y, r * 0.1, X, Y, r); g.addColorStop(0, 'rgba(96,112,64,.42)'); g.addColorStop(0.7, 'rgba(110,120,80,.3)'); g.addColorStop(1, 'rgba(110,120,80,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(X, Y, r, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(60,70,40,.45)'; ctx.lineWidth = 1.4; ctx.setLineDash([3, 6]); ctx.beginPath(); ctx.arc(X, Y, r * (0.78 + 0.05 * Math.sin(t * 2 + c.x)), 0, 7); ctx.stroke(); ctx.setLineDash([]);
    }
    // 夜：四周压暗，只留你身边一圈；文鳐夜里发光，远远就看得见
    const nk = GAME.nightK();
    if (nk > 0) {
      const r = GAME.sight() * TS, g = ctx.createRadialGradient(pX, pY - pSz * 0.25, r * 0.5, pX, pY - pSz * 0.25, r * 1.02);
      g.addColorStop(0, 'rgba(14,18,44,0)'); g.addColorStop(1, `rgba(14,18,44,${0.66 * nk})`);
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      const far2 = GAME.sight() / 0.7 * 1.25;
      for (const q of S.fry) if (q.sp === 'wenyao' && !q.suck) {
        const d = Math.hypot(q.x - P.x, q.y - P.y); if (d > far2) continue;
        const X = ox + q.x * TS, Y = oy + q.y * TS - TS * 0.2, a = nk * (0.55 + 0.35 * Math.sin(t * 5 + q.id));
        const gg = ctx.createRadialGradient(X, Y, 1, X, Y, TS * 0.32); gg.addColorStop(0, `rgba(255,240,170,${a})`); gg.addColorStop(1, 'rgba(255,240,170,0)');
        ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(X, Y, TS * 0.32, 0, 7); ctx.fill();
      }
    }
    const arrow = (wx, wy, col, ch) => {
      const X = ox + wx * TS, Y = oy + wy * TS; if (X > 10 && X < W - 10 && Y > 10 && Y < H - 10 && GAME.visible(wx, wy)) return;
      const cx = W / 2, cy = H / 2, a = Math.atan2(Y - cy, X - cx), m = 22;
      const k = Math.min((W / 2 - m) / Math.abs(Math.cos(a) || 1e-6), (H / 2 - m) / Math.abs(Math.sin(a) || 1e-6));
      const ax = cx + Math.cos(a) * k, ay = cy + Math.sin(a) * k;
      ctx.save(); ctx.translate(ax, ay); ctx.rotate(a); ctx.fillStyle = col; ctx.strokeStyle = '#000'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(-6, -8); ctx.lineTo(-2, 0); ctx.lineTo(-6, 8); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
      ctx.fillStyle = col; ctx.font = '400 13px "Ma Shan Zheng",serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ch, ax - Math.cos(a) * 18, ay - Math.sin(a) * 18);
    };
    for (const e of S.events || []) arrow(e.x, e.y, '#f0d48a', { mai: '脉', nest: '巢', hurt: '伤', rain: '果' }[e.k]);
    const hm = S.hunter && S.mons.find(m => m.id === S.hunter);
    if (hm) arrow(hm.x, hm.y, '#ff5a3a', '敌');
    const omM = om && S.mons.find(m => m.id === om.id); if (omM) arrow(omM.x, omM.y, '#3a7ac0', '兆');
    const nm = (S.marks || []).filter(q => !q.done).sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y))[0];
    if (nm && !S.tut) arrow(nm.x, nm.y, '#3a7a5a', MARKS[nm.id].n[0]);
    const dg = $('#danger'); if (dg) { const near = hm && Math.hypot(hm.x - P.x, hm.y - P.y) < 7; if (dg.classList.contains('on') !== !!near) dg.classList.toggle('on', !!near); }
    // 按住：慢动作——四周压一圈墨，脚下一道屏息的弧
    if (slowK < 0.95) {
      const k = clamp((1 - slowK) / (1 - SLOW), 0, 1), g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75);
      g.addColorStop(0, 'rgba(30,22,14,0)'); g.addColorStop(1, `rgba(30,22,14,${0.62 * k})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = `rgba(240,212,138,${0.8 * k})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(pX, pY - pSz * 0.3, pSz * 0.62 + 6, -Math.PI / 2, -Math.PI / 2 + 6.283 * breath); ctx.stroke();
    }
    if (aim && !P.swal) drawAim(ox, oy, pX, pY, pSz, t);
    // 引导指着的地方：一圈朱红虚线 + 一个往下点的箭头
    const ga = guideAim();
    if (ga) {
      const X = ox + ga.x * TS, Y = oy + ga.y * TS, b2 = Math.sin(t * 6) * 5;
      ctx.strokeStyle = 'rgba(178,52,30,.85)'; ctx.lineWidth = 2.5; ctx.setLineDash([6, 5]); ctx.beginPath(); ctx.ellipse(X, Y + TS * 0.3, TS * 0.7, TS * 0.3, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#b2341e'; ctx.strokeStyle = '#2b2118'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(X, Y - 8 + b2); ctx.lineTo(X - 9, Y - 24 + b2); ctx.lineTo(X - 3, Y - 24 + b2); ctx.lineTo(X - 3, Y - 36 + b2); ctx.lineTo(X + 3, Y - 36 + b2); ctx.lineTo(X + 3, Y - 24 + b2); ctx.lineTo(X + 9, Y - 24 + b2); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    // 走路的目的地
    if (P.path) { const X = ox + P.path[0] * TS, Y = oy + P.path[1] * TS; ctx.strokeStyle = 'rgba(240,212,138,.85)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X - 5, Y - 5); ctx.lineTo(X + 5, Y + 5); ctx.moveTo(X + 5, Y - 5); ctx.lineTo(X - 5, Y + 5); ctx.stroke(); }
    // 一口吞：被吞的缩小飞进嘴里，几点灵光跟进来
    const now = performance.now();
    fxs = fxs.filter(f => now - f.t0 < f.dur);
    for (const f of fxs) {
      const k = (now - f.t0) / f.dur, e = 1 - Math.pow(1 - k, 2);
      const gx = ox + (f.x + (P.x - f.x) * e) * TS, gy = oy + (f.y + (P.y - f.y) * e) * TS;
      if (f.k === 'gulp') drawSpr(f.art, f.face, gx, gy + f.sz * 0.3, f.sz * (1 - e * 0.85), 1 - e * 0.5, 0.7);
      if (f.k === 'dot') { ctx.fillStyle = f.col; ctx.globalAlpha = 1 - k; ctx.fillRect(gx + f.dx * (1 - e) - 2, gy + f.dy * (1 - e) - 2, 4, 4); ctx.globalAlpha = 1; }
      if (f.k === 'ink') { const tt = (now - f.t0) / 1000, X = ox + f.x * TS + f.vx * tt, Y = oy + f.y * TS + f.vy * tt + 260 * tt * tt; ctx.fillStyle = `rgba(43,33,24,${0.8 * (1 - k)})`; ctx.beginPath(); ctx.arc(X, Y, f.r * (1 - k * 0.4), 0, 7); ctx.fill(); }
      if (f.k === 'stamp') {
        const X = ox + f.x * TS, Y = oy + f.y * TS - TS * 0.3, sc = k < 0.12 ? 2.4 - 1.4 * (k / 0.12) : 1, a = k > 0.6 ? 1 - (k - 0.6) / 0.4 : 1, s2 = 34 * sc;
        ctx.save(); ctx.translate(X, Y); ctx.rotate(-0.14); ctx.globalAlpha = a * 0.92; ctx.fillStyle = '#b2341e'; ctx.fillRect(-s2 / 2, -s2 / 2, s2, s2);
        ctx.strokeStyle = 'rgba(255,233,201,.6)'; ctx.lineWidth = 2; ctx.strokeRect(-s2 / 2 + 3, -s2 / 2 + 3, s2 - 6, s2 - 6);
        ctx.fillStyle = '#ffe9c9'; ctx.font = `400 ${Math.round(26 * sc)}px "Ma Shan Zheng",serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('吞', 0, 2 * sc); ctx.restore();
      }
      if (f.k === 'bolt') { const X = ox + f.x * TS, Y = oy + f.y * TS; ctx.strokeStyle = `rgba(255,240,180,${1 - k})`; ctx.lineWidth = 4 * (1 - k) + 1; ctx.beginPath(); ctx.moveTo(X + 6, Y - H); let yy = Y - H; while (yy < Y) { yy += 30; ctx.lineTo(X + (Math.random() - 0.5) * 22, Math.min(Y, yy)); } ctx.stroke(); ctx.fillStyle = `rgba(255,240,180,${0.5 * (1 - k)})`; ctx.beginPath(); ctx.ellipse(X, Y, 40 * (1 + k), 24 * (1 + k), 0, 0, 7); ctx.fill(); }
      if (f.k === 'wave') { const r = e * GAME.sight() * TS; ctx.strokeStyle = `rgba(46,138,60,${0.75 * (1 - k)})`; ctx.lineWidth = 4 * (1 - k) + 1; ctx.beginPath(); ctx.ellipse(pX, pY, r, r * 0.62, 0, 0, 7); ctx.stroke(); }
    }
  }
  // 瞄准：扑多远、一路上能吞几只、会撞上谁
  function drawAim(ox, oy, pX, pY, pSz, t) {
    const S = GAME.S, P = S.P, R0 = GAME.pRange(), mr = GAME.mouthR(), ch = Math.floor(P.ch || 0);
    ctx.save();
    ctx.strokeStyle = 'rgba(240,212,138,.35)'; ctx.lineWidth = 1.5; ctx.setLineDash([4, 6]); ctx.beginPath(); ctx.ellipse(pX, pY, R0 * TS, R0 * TS, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    const tg = aimTarget(aim);
    if (!tg) { ctx.restore(); return; }
    const [ex, ey, ux, uy, L] = tg;
    // 沿路看一遍：小的全吞，撞上第一只不是口粮的就停
    let stop = L, who = null, n = 0; const hits = [];
    for (const m of S.mons) { if (m.hp <= 0 || !GAME.monVis(m) || GAME.isPrey(m)) continue; const px = m.x - P.x, py = m.y - P.y, al = px * ux + py * uy, off = Math.abs(px * uy - py * ux); if (al > 0.05 && al < stop + mr && off < mr + GAME.mSize(m) * 0.3) { stop = Math.max(0.3, al - mr * 0.6); who = m; } }
    for (const q of S.fry) { if (!GAME.fryEd(q) || !GAME.visible(q.x, q.y)) continue; const px = q.x - P.x, py = q.y - P.y, al = px * ux + py * uy, off = Math.abs(px * uy - py * ux); if (al > -0.2 && al < stop + 0.2 && off < mr + GAME.fSize(q) * 0.25) { n++; hits.push([q.x, q.y, 0.3]); } }
    for (const m of S.mons) { if (m.hp <= 0 || !GAME.monVis(m) || !GAME.isPrey(m)) continue; const px = m.x - P.x, py = m.y - P.y, al = px * ux + py * uy, off = Math.abs(px * uy - py * ux); if (al > -0.2 && al < stop + 0.2 && off < mr + GAME.mSize(m) * 0.3) { n++; hits.push([m.x, m.y, GAME.mSize(m) * 0.4]); } }
    const sx = pX + ux * stop * TS, sy = pY + uy * stop * TS, nx = -uy * mr * TS, ny = ux * mr * TS, no = ch < 1;
    // 嘴扫过的一条
    ctx.fillStyle = no ? 'rgba(120,110,100,.18)' : 'rgba(255,236,170,.22)'; ctx.beginPath(); ctx.moveTo(pX + nx, pY + ny); ctx.lineTo(sx + nx, sy + ny); ctx.arc(sx, sy, mr * TS, Math.atan2(ny, nx), Math.atan2(ny, nx) - Math.PI, true); ctx.lineTo(pX - nx, pY - ny); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = no ? 'rgba(150,140,130,.8)' : 'rgba(255,226,140,.95)'; ctx.lineWidth = 2.5; ctx.setLineDash([8, 6]); ctx.lineDashOffset = -t * 40; ctx.beginPath(); ctx.moveTo(pX, pY - pSz * 0.2); ctx.lineTo(sx, sy); ctx.stroke(); ctx.setLineDash([]);
    for (const [hx, hy, r] of hits) { ctx.strokeStyle = 'rgba(60,200,90,.95)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(ox + hx * TS, oy + hy * TS, Math.max(6, r * TS), Math.max(4, r * TS * 0.6), 0, 0, 7); ctx.stroke(); }
    let lab = n ? `吞 ${n}` : '', col = '#ffe9a0';
    if (who) {
      const r = who.s - P.lv, soft = who.tired > 0 || who.sleep || who.stun > 0.2, X = ox + who.x * TS, Y = oy + who.y * TS, big = r >= 3 && !soft && !who.boss, sz = GAME.mSize(who) * TS;
      ctx.strokeStyle = big ? '#ff3a2a' : '#ffb020'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(X, Y, sz * 0.5, sz * 0.2, 0, 0, 7); ctx.stroke();
      const w2 = big ? '撞上要挨一口' : who.boss && !soft ? '咬（皮厚，等它喘）' : who.sleep ? '偷咬' : soft ? '咬它（它在喘）' : '咬';
      lab = (lab ? lab + ' · ' : '') + w2; col = big ? '#ff8a70' : '#ffd060';
    }
    ctx.fillStyle = no ? 'rgba(150,140,130,.9)' : 'rgba(255,226,140,.95)'; ctx.beginPath(); ctx.ellipse(sx, sy, 6, 4, 0, 0, 7); ctx.fill();
    if (no) { lab = '没扑劲了：走过去'; col = '#d8cfc0'; }
    if (lab) { ctx.font = '400 18px "Ma Shan Zheng",serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.lineWidth = 4; ctx.strokeStyle = '#1a0e08'; const ly = sy + (uy > 0.3 ? 28 : -14); ctx.strokeText(lab, sx, ly); ctx.fillStyle = col; ctx.fillText(lab, sx, ly); }
    ctx.restore();
  }
  const TW = new Map();
  function tw(font, t) { const k = font + t; let w = TW.get(k); if (w == null) { ctx.font = font; w = ctx.measureText(t).width; if (TW.size > 400) TW.clear(); TW.set(k, w); } return w; }
  const NF = '400 12px "Ma Shan Zheng","Noto Serif SC",serif', SF = '700 10px "Noto Sans SC",sans-serif';
  function nameTag(nm, sz, col, bx, by) {
    const num = String(sz), w1 = tw(NF, nm), w2 = tw(SF, num), w = w1 + w2 + 11;
    ctx.fillStyle = 'rgba(246,238,216,.92)'; ctx.fillRect(bx, by - 8, w, 16);
    ctx.strokeStyle = 'rgba(43,33,24,.85)'; ctx.lineWidth = 1; ctx.strokeRect(bx + 0.5, by - 7.5, w - 1, 15);
    ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    ctx.font = NF; ctx.fillStyle = '#2b2118'; ctx.fillText(nm, bx + 4, by + 1);
    ctx.font = SF; ctx.fillStyle = col; ctx.fillText(num, bx + 7 + w1, by + 1);
  }
  function seal(X, Y, ch) { ctx.fillStyle = 'rgba(185,50,31,.9)'; ctx.fillRect(X + TS / 2 - 8, Y + TS / 2 - 8, 16, 16); ctx.fillStyle = '#ffe9c9'; ctx.font = '400 13px "Ma Shan Zheng",serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ch, X + TS / 2, Y + TS / 2 + 1); }
  const DIR8U = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  const EC2 = { 金: '#e8d27a', 木: '#6cc86f', 水: '#58a6e8', 火: '#ee6a3c', 土: '#cf9d55' };
  function scr2(x, y) { const [ox, oy] = cam(); return [ox + x * TS, oy + y * TS]; }
  function num(x, y, txt, cls, dy) {
    const fx = $('#fx'); if (!fx) return; const [X, Y] = scr2(x, y);
    const d = document.createElement('div'); d.className = 'num ' + (cls || ''); d.textContent = txt; d.style.left = X + 'px'; d.style.top = (Y - TS * 0.5 + (dy || 0)) + 'px';
    fx.appendChild(d); setTimeout(() => d.remove(), 850);
  }

  // ---------- 地图上的事 ----------
  function handle(evs) {
    const S = GAME.S, P = S.P;
    for (const e of evs) {
      switch (e.t) {
        case 'eat': eatFx(e); break;
        case 'item': num(e.x, e.y, '+灵果', 'heal'); sfx('heal'); tip('guo', '灵果：回一点血，加一点灵（看它长在哪一方）。'); break;
        case 'spring': sfx('heal'); toast('灵泉里泡了一下，气血满了。泉水要八十秒才回来。'); break;
        case 'lvl': {
          num(P.x, P.y, '身长 ' + lenStr(e.lv, 1), 'ex', -24); sfx('level'); mirror(); lvT = performance.now();
          fxs.push({ k: 'wave', x: P.x, y: P.y, t0: lvT, dur: 800 });
          let nn = 0; for (const m of S.mons) if (!m.boss && !m.hunter && m.s === e.lv - 2 && GAME.visible(m.x, m.y)) { m.lvF = lvT; nn++; }
          const rb = refBeast(e.lv), newRef = rb && rb !== lastRef; if (rb) lastRef = rb;
          if (!toastBusy() && (nn || newRef)) toast(`体型 ${e.lv}，身长${lenStr(e.lv, 1)}${newRef ? `：比一只${rb}还大了` : ''}${nn ? `${newRef ? '，' : '：'}身边 ${nn} 只刚才还得打的，现在一口就能吞` : ''}`);
          break;
        }
        case 'part': {
          const d = PARTS[e.id]; sfx(e.grow ? 'legend' : 'rare'); lvT = performance.now();
          if (e.grow) { card2(`长出${d.n}`, GAME.selfDesc(), d.d(e.lv) + (e.swap ? `（换掉了${PARTS[e.swap].n}）` : '')); tip('part', '吞什么长什么：吞够同一类异兽，身上就长出它的部件（鸟翼、角、多尾……），每样带一种本事。最多带三样，接着吞同一类还会长到二重、三重。在「卷 → 异变」里看。'); }
          else toast(`${d.n}长到${LVN[e.lv]}重：${d.d(e.lv)}`);
          break;
        }
        case 'partOffer': break;
        case 'boon': sfx('gong'); break;
        case 'dash': sfx('whoosh'); shake('mapw', 1); break;
        case 'bigsuck': sfx('magic'); num(P.x, P.y, '大吸', 'ex', -30); break;
        case 'meat': {
          for (let i = 0; i < 5; i++) { const a = Math.random() * 6.28, v = 30 + Math.random() * 50; fxs.push({ k: 'ink', x: e.x, y: e.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, r: 1 + Math.random() * 2, t0: performance.now(), dur: 450 }); }
          num(e.x, e.y, e.grew ? `${e.name}长大了` : e.full ? `${e.name}吃撑了` : '吞', 'dim');
          tip('meat', '异兽之间也互相吃：大的追着小东西吃，吃多了会长、会撑（盖「撑」字，动作慢、露破绽）。吞一只刚吃过东西的，算「抢食」，经验多。');
          break;
        }
        case 'steal': num(e.x, e.y, `抢食 ×${(1 + 0.1 * Math.min(5, e.n)).toFixed(1)}`, 'ex', -20); break;
        case 'bump': num(e.x, e.y, '拱开', 'dim'); shake('mapw', 1); sfx('thud'); tip('bump', '比你大一截、又没在追你的大家伙，碰上只会把你拱开。想打它就点它，选「硬吃」。'); break;
        case 'learn': learnFx(e); break;
        case 'sklv': toast(`「${SKILLS[e.id].n}」长到${LVN[e.lv]}重`); sfx('rare'); break;
        case 'offer': setTimeout(offerBox, 50); break;
        case 'ready': sfx('gong'); toast('体型到顶了——可以蜕变了。点下面的「蜕变」。'); tip('ready', '蜕变时，按这一蜕吃得最多的两行灵来选形态。不急着蜕也行：接着吃，把灵往想要的那一行上攒。'); hud(); break;
        case 'battle': openBattle(); return;
        case 'lost': toast('跟丢了。'); break;
        case 'stuck': toast('那边过不去。'); break;
        case 'won': sfx('win'); setTimeout(wonScreen, 300); break;
        case 'combo': comboFx(e.n); break;
        case 'hunter': num(e.x, e.y, '！', 'crit', -20); toast(`地面在震——天敌「${e.name}」（体型 ${e.s}）从${dirOf(e.x, e.y)}边扑过来了！扑开躲它的扑咬。`, true, 4200); sfx('boss'); shake('mapw'); tip('hunter', '天敌比你大一截，会一直追你四十秒，一直扑你。看它蹲下发红光就往旁边扑开；跑远了它就放弃，甩掉一次有奖励。'); break;
        case 'mother': num(e.x, e.y, '！', 'crit', -20); toast(`母兽「${e.name}」回来了！`, true); sfx('boss'); shake('mapw'); break;
        case 'escaped': toast(`甩掉了${e.name}！体型经验 +一大口`); sfx('rare'); break;
        case 'event': toast(`${dirOf(e.x, e.y)}边出现了${e.name}`, false, 3200); sfx('bell'); tip('event', '奇遇隔一阵冒出一处：灵脉（站上去一直加灵、回血、长经验）、兽巢（三颗蛋大补，吞了母兽会回来）、受伤的大家伙（比你大，但只剩三成血，正好吞）、灵果雨。屏幕边上的金色箭头指着它。'); break;
        case 'mai': toast('站在灵脉上：每秒加灵、回血、长体型。别走开。'); sfx('magic'); break;
        case 'maitick': num(e.x, e.y, '+' + e.el + '灵', 'heal', -10); break;
        case 'egg': num(e.x, e.y, '+蛋', 'ex'); sfx('crunch'); break;
        case 'evdone': toast(`拿下${e.name}`); break;
        case 'goal': goalFx(e.d); break;
        // ---- 第六版 ----
        case 'brawl': if (e.first) num(e.x, e.y, e.amb ? '伏击' : '先手', 'crit', -18); sfx('whoosh'); tip('pounce', '比你大不到三级的（黄圈、白圈）：碰上就在地图上扑住咬几口，直接吞了，不进战斗。比你大三级以上的、霸主、天敌，才进战斗。'); break;
        case 'bbite': { brT = { t0: performance.now(), x: e.x, y: e.y }; hitF.set(e.id, brT.t0); num(e.x, e.y, String(e.d), e.first ? 'crit' : '', -6); sfx('hit'); chompT = brT.t0; chompK = 1.2; for (let i = 0; i < 4; i++) { const a = Math.random() * 6.28, v = 40 + Math.random() * 70; fxs.push({ k: 'ink', x: e.x, y: e.y - 0.2, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, r: 1 + Math.random() * 2, t0: brT.t0, dur: 420 }); } break; }
        case 'brawlhurt': num(e.x, e.y, '-' + e.d, 'me', -14); break;
        case 'omen': omenFx(e); break;
        case 'omenEnd': omenEndFx(e); break;
        case 'miasma': num(P.x, P.y, '疫', 'me', -16); break;
        case 'war': if (e.vis) { num(e.x, e.y, '斗', 'dim', -10); for (let i = 0; i < 6; i++) { const a = Math.random() * 6.28, v = 50 + Math.random() * 80; fxs.push({ k: 'ink', x: e.x, y: e.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 70, r: 1.5 + Math.random() * 2, t0: performance.now(), dur: 500 }); } } break;
        case 'night': nightFx(e.n); break;
        case 'day': toast('烛龙睁眼——天亮了。睡着的都醒了。'); sfx('bell'); break;
        case 'wake': num(e.x, e.y, '醒了', 'dim', -16); break;
        case 'tongue': num(e.x, e.y, '！', 'crit', -24); sfx('bell'); toast('老蟾鼓起腮帮子——要伸舌头了！按「冲」躲开', true, 1800); break;
        case 'tongued': sfx('whoosh'); shake('mapw', 2); break;
        case 'tonguemiss': num(e.x, e.y, '没卷着', 'dim', -16); break;
        // ---- 第七版 ----
        case 'leap': num(e.x, e.y, '跳', 'dim', -18); sfx('whoosh'); tip('leap', '断崖：只能往下跳（边上画着朱红的往下箭头），从上面往下走一头就扎下去了，算条近路；从下面爬不上去。'); break;
        case 'lava': num(e.x, e.y, '+火灵', e.hurt ? 'me' : 'heal', -12); tip('lava', '赤水烫：站在里面每秒掉 3% 气血（掉到一成就不掉了），火的形态不怕；待着攒火灵。'); break;
        case 'sink': num(e.x, e.y, '陷', 'me', -12); tip('sink', '流沙：站着不动就往下陷，陷住了掉血。动起来就慢慢拔出来了。'); break;
        case 'reveal': PAINT.resetFog(); fog(); break;
        case 'markSeen': tip('mark', '名山大川：每一蜕两处《山海经》里的地方，一开局就标在山海图上（屏幕边绿箭头指着最近的一处）。走到了各有好处；两处都走到、三张残卷都捡齐，这一蜕的山海图就全了。'); break;
        case 'mark': markFx(e); break;
        case 'whirl': sfx('magic'); shake('mapw', 2); lastPos = new Map(); fog(); toast('被大壑卷进去，冲到了另一座岛上。'); break;
        case 'cache': cacheFx(e); break;
        // ---- 第八版 · 扑咬 ----
        case 'pounce': {
          sfx('swish'); idle = 0; const now = performance.now();
          for (let i = 0; i < 4; i++) { const a = Math.atan2(-e.uy, -e.ux) + (Math.random() - 0.5) * 1.4, v = 40 + Math.random() * 60; fxs.push({ k: 'ink', x: P.x, y: P.y + 0.1, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.5 - 20, r: 1 + Math.random() * 1.6, t0: now, dur: 360 }); }
          break;
        }
        case 'multi': { const b = $('#mbig'); if (b) { b.textContent = `一扑${cnum(e.n)}吞`; b.className = 'mbig'; void b.offsetWidth; b.className = 'mbig on' + (e.n >= 8 ? ' hot' : ''); } shake('mapw', e.n >= 8 ? 2 : 1); sfx(e.n >= 8 ? 'legend' : 'rare'); if (e.n >= 5) tip('multi', '一扑吞一串：小东西扎堆的地方，顺着一排扑过去。每吞一只回一格扑劲，接着扑。'); break; }
        case 'thud': num(e.x, e.y, '撞墙', 'dim', -14); sfx('thud'); break;
        case 'bite': {
          const now = performance.now(); brT = { t0: now, x: e.x, y: e.y }; hitF.set(e.id, now); chompT = now; chompK = 1.3; stopUntil = now + (e.boss ? 70 : 55);
          num(e.x, e.y, String(e.d), e.tag && e.tag !== 'armor' ? 'crit' : e.tag === 'armor' ? 'dim' : '', -6);
          const lab = { sneak: '偷咬', amb: '伏击', tired: '破绽', armor: '皮厚' }[e.tag] || (e.cut ? '打断' : '');
          if (lab) num(e.x, e.y, lab, e.tag === 'armor' ? 'dim' : 'crit', -26);
          sfx(e.tag && e.tag !== 'armor' ? 'crit' : 'stab'); shake('mapw', e.tag === 'tired' || e.tag === 'sneak' ? 2 : 1);
          for (let i = 0; i < 6; i++) { const a = Math.random() * 6.28, v = 50 + Math.random() * 90; fxs.push({ k: 'ink', x: e.x, y: e.y - 0.2, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 70, r: 1.2 + Math.random() * 2.2, t0: now, dur: 460 }); }
          if (!e.kill) tip('bite', '和你差不多大的（黄圈）：扑上去咬一口，几口就咬死吞了。咬中它会愣一下、蓄着的那一扑也被打断。');
          break;
        }
        case 'bounce': num(e.x, e.y, '顶回来', 'me', -20); shake('mapw', 2); sfx('thud'); tip('bounce', '红圈的比你大三级以上：扑上去咬不动，会被它顶回来挨一口。等它扑空了在喘（头上「喘·咬它」）、或者睡着了，才咬得动。'); break;
        case 'hurt': {
          num(e.x, e.y, '-' + e.d, 'me', -14); shake('mapw', 2); sfx('hurt'); stopUntil = performance.now() + 60;
          const d = $('#danger'); if (d) { d.classList.remove('hit'); void d.offsetWidth; d.classList.add('hit'); }
          break;
        }
        case 'dead': sfx('lose'); saveRun(); aim = null; setTimeout(() => { if (scr === 'game' && GAME.S.dead) deadBox(); }, 650); break;
        case 'tele': {
          if (e.boss) sfx('boss'); else if (Math.hypot(e.x - P.x, e.y - P.y) < 6) sfx('ding');
          tip('tele', '脚下红光一收一收、头上「！」：它要扑你了（红虚线是它扑的方向）。按住屏幕时间会慢下来，往旁边扑开。它扑空了会喘一会儿——那时候扑上去咬，咬得最狠。');
          break;
        }
        case 'tired': num(e.x, e.y, '扑空', 'dim', -22); break;
        case 'slam': shake('mapw', 2); sfx('thud'); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28, v = 120 + Math.random() * 60; fxs.push({ k: 'ink', x: e.x, y: e.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.55, r: 2 + Math.random() * 2, t0: performance.now(), dur: 420 }); } break;
        case 'roar': num(e.x, e.y, '吼', 'crit', -24); sfx('boss'); shake('mapw', 2); if (e.hit) toast('被吼得愣住了！', true, 1400); break;
        case 'thunder': sfx('crit'); shake('mapw', e.hit ? 2 : 1); fxs.push({ k: 'bolt', x: e.x, y: e.y, t0: performance.now(), dur: 380 }); break;
        case 'swallowed': sfx('crunch'); shake('mapw', 2); aim = null; toast(`被${e.name}一口吞了！狂点屏幕挣出来`, true, 2400); break;
        case 'mash': sfx('click'); break;
        case 'burst': { const b = $('#mbig'); if (b) { b.textContent = '破腹而出'; b.className = 'mbig'; void b.offsetWidth; b.className = 'mbig on hot'; } sfx('legend'); shake('mapw', 2); toast(`撑破${e.name}的肚子钻出来了——它晕着，快咬！`, false, 2200); break; }
        case 'spat': sfx('thud'); shake('mapw', 1); toast('没挣出来，被吐出来了。', true, 1800); break;
        case 'noch': if (performance.now() - (noLast || 0) > 1500) { noLast = performance.now(); num(P.x, P.y, '没劲了', 'dim', -30); } break;
        case 'starve': num(e.x, e.y, '饿', 'me', -20); tip('starve', '饿空了：一直掉血（掉到两成为止），也不回血。小东西扎堆的地方扑一串就饱了。'); break;
        case 'tier': { const b = $('#mbig'); if (b) { b.textContent = `长到${'一二三'[e.n - 1]}段`; b.className = 'mbig'; void b.offsetWidth; b.className = 'mbig on goal'; } sfx('level'); break; }
        case 'bossAwake': {
          sfx('boss'); shake('mapw', 2); hud();
          const b = S.mons.find(m => m.boss === 1); if (b) S.bossSeen = 1;
          toast(`长满了。${b ? GAME.mname(b) : '霸主'}在${b ? dirOf(b.x, b.y) : ''}边醒了——吞了它就能蜕变。`, true, 4200);
          tip('boss8', '霸主皮厚：它没出手的时候咬上去只掉一点。等它出手——躲开——它扑空了喘着，再咬。死了退回这一段开头，霸主回满血。');
          break;
        }
        case 'bossDown': { const b = $('#mbig'); if (b) { b.textContent = '吞下霸主'; b.className = 'mbig'; void b.offsetWidth; b.className = 'mbig on hot'; } sfx('win'); evoAsked = 0; hud(); break; }
        case 'pois': num(e.x, e.y, String(e.d), 'heal', -4); break;
        case 'fheal': num(e.x, e.y, '+' + e.d, 'heal', -16); break;
        case 'atlas': { const b = $('#mbig'); if (b) { b.textContent = `山海图·${STAGES[e.st - 1].name} 全`; b.className = 'mbig'; void b.offsetWidth; b.className = 'mbig on goal'; } sfx('legend'); toast('这一蜕的山海图全了：多挑一样吞噬之力，体型经验一大口。', false, 4000); const a = META.atlas || (META.atlas = {}); a[e.st] = 1; saveMeta(); break; }
      }
    }
  }
  const CN = '零一二三四五六七八九十';
  // 身长：体型 1 约二寸半，每长一级大一成九；小虫三寸，一蜕到顶一尺多，二蜕六尺多，三蜕三丈多，四蜕二十丈，最后两三百丈
  const lenCun = lv => 2 * Math.pow(1.19, lv);
  function cnNum(n) {
    n = Math.round(n); if (n <= 10) return CN[n];
    if (n < 20) return '十' + (n % 10 ? CN[n % 10] : '');
    if (n < 100) return CN[Math.floor(n / 10)] + '十' + (n % 10 ? CN[n % 10] : '');
    const h = Math.floor(n / 100), r = n % 100; return CN[h] + '百' + (r ? (r < 10 ? '零' + CN[r] : cnNum(r).replace(/^十/, '一十')) : '');
  }
  function lenStr(lv, full) {
    const c = Math.round(lenCun(lv));
    if (c < 10) return cnNum(Math.max(1, c)) + '寸';
    if (c < 100) { const ch = Math.floor(c / 10), cu = c - ch * 10; return cnNum(ch) + '尺' + (cu > 0 ? cnNum(cu) + (full ? '寸' : '') : ''); }
    if (c < 10000) { let zh = Math.floor(c / 100), ch = Math.round((c - zh * 100) / 10); if (ch >= 10) { zh++; ch = 0; } return cnNum(zh) + '丈' + (ch ? cnNum(ch) + (full ? '尺' : '') : ''); }
    return cnNum(Math.round(c / 1000) * 10) + '丈';
  }
  // 拿来比的：比你小一截里最大的那种
  function refBeast(lv) {
    let best = null, bm = -1;
    for (const k in SPECIES) { const sp = SPECIES[k], m = (sp.s[0] + sp.s[1]) / 2; if (m <= lv - 1 && m > bm) { bm = m; best = sp.n; } }
    return best;
  }
  const cnum = n => n >= 100 ? String(n) : n <= 10 ? CN[n] : n < 20 ? '十' + (n % 10 ? CN[n % 10] : '') : CN[Math.floor(n / 10)] + '十' + (n % 10 ? CN[n % 10] : '');
  function comboFx(n) {
    const b = $('#mbig'); if (!b) return;
    b.textContent = cnum(n) + '连吞'; b.className = 'mbig'; void b.offsetWidth; b.className = 'mbig on' + (n >= 30 ? ' hot' : '');
    shake('mapw', n >= 30 ? 2 : 1);
    sfx(n >= 30 ? 'legend' : 'rare');
  }
  function goalFx(d) {
    const b = $('#mbig'); if (b) { b.textContent = '目标达成'; b.className = 'mbig'; void b.offsetWidth; b.className = 'mbig on goal'; }
    toast(`目标达成：${d}。体型经验 +一大口，凶性 +40，随手长一招熟练`, false, 3600); sfx('legend'); goalsHud();
  }
  function dirOf(x, y) { const P = GAME.S.P, dx = x - P.x, dy = y - P.y; return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? '东' : '西') : (dy > 0 ? '南' : '北'); }
  function shake(id, k) { const el = $('#' + id) || (id === 'bf' && bt && $('.bf', bt)); if (!el) return; el.classList.remove('shk', 'shk2'); void el.offsetWidth; el.classList.add(k === 2 ? 'shk2' : 'shk'); }
  // 目标牌：左下角三行
  function goalsHud() {
    const S = GAME.S, b = $('#goals'); if (!b || !S.goals) return;
    b.innerHTML = `<i>目标</i>` + S.goals.map(g => `<span class="${g.done ? 'ok' : ''}">${g.done ? '✓' : '·'} ${GAME.goalText(g)}${g.done ? '' : ` <b>${g.n}/${g.need}</b>`}</span>`).join('');
    b.style.display = S.ready || S.tut ? 'none' : '';
  }
  function goalsBox() {
    const S = GAME.S;
    modal(`<h3>这一蜕的目标</h3><div class="tiles">${S.goals.map(g => `<div class="tl w"><span>${g.done ? '<b class="grn">已达成</b>' : `<b>${g.n}/${g.need}</b>`}　${GAME.goalText(g)}</span></div>`).join('')}</div>
      <p class="tip">每做到一个：体型经验 +一大口（约四成一级）、凶性 +40、身上随手一招的熟练 +2。蜕变后换三个新的。</p>`, { mid: 1 });
  }
  function eatFx(e) {
    const S = GAME.S, P = S.P;
    const isNew = !META.codex[e.key];
    chompT = performance.now(); chompK = e.fry ? 1 : 1.3;
    if (e.fry) {
      gulpSnd(P.cN);
      if (Math.random() < 0.5) fxs.push({ k: 'dot', col: EC2[e.el], x: P.x, y: P.y, dx: (Math.random() - 0.5) * 26, dy: -10 - Math.random() * 16, t0: chompT, dur: 360 });
      META.codex[e.key] = (META.codex[e.key] || 0) + 1;
      if (isNew) card(e.key);
      return;
    }
    if (e.how === 'gulp' || e.how === 'pounce') {
      gulpSnd(P.cN); gulpBig(); stopUntil = chompT + (e.how === 'pounce' ? 110 : 30); punchT = chompT;
      fxs.push({ k: 'stamp', x: e.x, y: e.y, t0: chompT, dur: 900 });
      for (let i = 0; i < 12; i++) { const a = Math.random() * 6.28, v = 60 + Math.random() * 120; fxs.push({ k: 'ink', x: e.x, y: e.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, r: 1.5 + Math.random() * 3, t0: chompT, dur: 600 + Math.random() * 300 }); }
      const m = e.boss === 1 ? { boss: 1, bst: +Object.keys(BOSSES).find(k => BOSSES[k].id === e.key) || GAME.S.stage } : e.boss === 2 ? { boss: 2, sp: e.key } : { sp: e.key, el: e.el, s: e.s, boss: 0 }, art = ART.monArt(m);
      fxs.push({ k: 'gulp', art, face: 1, x: e.x, y: e.y, sz: TS * GAME.pSize() * clamp(Math.pow(e.s / P.lv, 0.55), 0.42, 1), t0: performance.now(), dur: 260 });
      for (let i = 0; i < 5; i++) fxs.push({ k: 'dot', col: EC2[e.el], x: e.x, y: e.y, dx: (Math.random() - 0.5) * 30, dy: (Math.random() - 0.5) * 30, t0: performance.now(), dur: 380 + i * 40 });
      sfx('crunch');
    }
    META.codex[e.key] = (META.codex[e.key] || 0) + 1;
    if (isNew) card(e.key);
    else if (!toastBusy() && (e.how === 'gulp' || e.how === 'pounce')) toast(`${e.sneak ? '趁它睡着，' : ''}吞下 ${e.name} · ${e.el}灵 +${e.ling}`);
  }
  // ---------- 名山大川、云底下的东西 ----------
  function markFx(e) {
    const M = MARKS[e.id]; if (!M) return;
    if (e.first) {
      sfx('legend'); card2(M.n, M.q, M.src + ' · ' + M.d);
      const ms = META.marks || (META.marks = {}); ms[e.id] = 1; saveMeta();
      const left = (GAME.S.marks || []).filter(q => !q.done).length;
      toast(`到了${M.n}。${{ zhaoyao: '迷穀在手，整张图的云散开了；吃了祝余，气血满了。', feast: '灌灌在这一圈扎堆：在这儿吞小东西经验翻倍。', bath: '泡进汤里：每秒回血、攒木灵。', peace: '凤皇现身：九十秒天下安宁，天敌退走、凶的不追你。', climb: '爬上建木：吃了一颗黄实，四下看得清清楚楚。', clock: '烛龙应了：昼夜换了。', undying: '吃了不死树的果：这一蜕死一次不掉体型。', eggs: '三颗凤鸟卵，一口甘露：气血满了。', whirl: '' }[e.k] || ''}${left ? `还有 ${left} 处名山没去。` : ''}`, false, 4200);
    } else if (e.did) toast({ zhaoyao: '又吃了一口祝余，气血满了。', clock: '烛龙应了：昼夜换了。' }[e.k] || '', false, 2600);
    hud();
  }
  function cacheFx(e) {
    const C = CACHES[e.k]; sfx(e.k === 'scroll' ? 'legend' : 'coin');
    num(e.x, e.y, e.k === 'scroll' ? `残卷 ${e.n}/3` : C.n, 'ex', -18);
    if (e.k === 'scroll') toast(`捡到一张山海图残卷（${e.n}/3）。${e.n >= 3 ? '三张齐了。' : ''}`, false, 3000);
    if (e.k === 'cave') toast('宝穴：三颗灵果、几点灵，回了两成气血。', false, 2600);
    if (e.k === 'bones') toast(`古兽骸骨：${PARTS[e.part] ? PARTS[e.part].n : '部件'}多攒 25 分。`, false, 2600);
    tip('cache', '云底下藏着东西：山海图残卷（一蜕三张）、宝穴（灵果和灵）、古兽骸骨（部件多攒分）。云散开了才看得见。');
  }
  // ---------- 异兽现世 ----------
  function omenFx(e) {
    const O = OMENS[e.k], sp = SPECIES[O.sp];
    sfx('gong'); shake('mapw', 2);
    const b = $('#mbig'); if (b) { b.textContent = `天下${O.n}`; b.className = 'mbig'; void b.offsetWidth; b.className = 'mbig on omen'; }
    card2(`${sp.n}现世`, O.q, O.src + ' · ' + O.d);
    toast(`${dirOf(e.x, e.y)}边出现了${sp.n}——${O.n}。吞了它，大补一口${e.k === 'rang' ? '，还多挑一样吞噬之力' : ''}。`, false, 4200);
    tip('omen', '异兽现世：《山海经》里写着「见则天下……」的，隔一阵出来一只（头上「兆」字，屏幕边蓝箭头指着），地图跟着变一分钟：大水、大旱、大疫、大兵、大穰。吞了它，变故马上平息，经验三倍。');
    ombar();
  }
  function omenEndFx(e) {
    const O = OMENS[e.k];
    toast(e.got ? O.got : `${O.n}过去了`, false, 2600); if (e.got) sfx('legend');
    if (e.k === 'shui' && !e.got) setTimeout(() => toast('水退了：没游回去的鱼搁在泥上，大一点的也能一口吞。'), 2700);
    ombar();
  }
  // 地图底下那一条：哪一种变故、还剩多久
  function ombar() {
    const el = $('#omb'), S = GAME.S; if (!el || !S) return;
    const om = S.omen; if (!om) { if (el.classList.contains('on')) el.className = 'omb'; return; }
    const O = OMENS[om.k];
    if (el.dataset.k !== om.k || !el.classList.contains('on')) { el.dataset.k = om.k; el.innerHTML = `<b>天下${O.n}</b><span>${esc(O.d)}</span><u><i></i></u>`; el.className = 'omb on'; }
    el.querySelector('u i').style.width = clamp(om.t / om.T * 100, 0, 100) + '%';
  }
  function nightFx(n) {
    sfx('bell');
    toast(`烛龙闭眼——入夜了。看得近了；文鳐出来夜飞，发着光${n ? `；${n} 只大家伙睡着了，摸过去偷吞` : ''}。凶的更凶。`, false, 4400);
    if (!META.tips.night) card2('烛龙闭眼', ZHULONG.q, ZHULONG.src + ' · 昼一会儿，夜一会儿');
    tip('night', '夜里：看得近、凶的看得更远跑得更快、天敌来得勤。比你大、又不是凶的那些会睡着（头上「z」），碰上去算偷袭——大不了几级的直接扑住吞掉，再大的进战斗也是它先愣着。冲得太响会把它吵醒。');
  }
  function dayTick() {
    const el = $('#zl2'), S = GAME.S; if (!el || !S) return;
    const Z = ZHULONG, c = Z.day + Z.night, t = (S.clock || 0) % c, night = GAME.isNight();
    const left = night ? c - t : Z.day - t, tot = night ? Z.night : Z.day;
    el.classList.toggle('n', night); el.classList.toggle('off', !!S.tut);
    const b = el.querySelector('b'); if (b.textContent !== (night ? '夜' : '昼')) b.textContent = night ? '夜' : '昼';
    el.querySelector('i').style.setProperty('--p', (clamp(left / tot, 0, 1) * 360).toFixed(0) + 'deg');
  }
  function learnFx(e) {
    const d = SKILLS[e.id];
    toast(`吞下${e.from || ''}，学会「${d.n}」${e.equip ? '，已经带上' : '——本事满了，点下面换招'}`, false, 3600); sfx('rare');
    tip('learn', '每种东西身上带一招，吞下去就学会；同一招吞得越多越强（4 只二重、10 只三重）。上阵带四招，另加形态天生的一招。点下面那一排换招。');
    mks();
  }
  // 新看见一只盯上你的：头上冒「！」
  function dangerCheck() {
    const S = GAME.S, P = S.P;
    for (const m of S.mons) {
      if (m.hp <= 0 || !GAME.monVis(m)) continue;
      if (m.boss === 1 && !S.bossSeen) { S.bossSeen = 1; toast(`这一方的霸主「${GAME.mname(m)}」在睡。你长满了它才醒；吞了它就能蜕变。`, false, 4200); }
      if (m.boss || m.sleep || GAME.relOf(m) < 3 || !GAME.canAttack(m) || dangerSeen.has(m.id)) continue;
      dangerSeen.add(m.id);
      tip('red', '红圈的比你大三级以上：扑上去咬不动，被它扑中掉一大口。躲着它；它扑空了在喘的时候才咬得动。');
    }
  }
  function zoneCheck(first) {
    const S = GAME.S, z = GAME.zoneAt(S.P.x, S.P.y), key = S.stage + z;
    if (key === lastZone) return; lastZone = key;
    if (first && z === '土') return;
    const w = $('#mapw'); if (!w) return;
    const d = document.createElement('div'); d.className = 'zone'; d.innerHTML = `${PAINT.JING[z]}<i>${z}</i>`;
    w.appendChild(d); setTimeout(() => d.remove(), 2700);
  }

  // ---------- 新手引导：第一局开头一步一步带，做到了自己翻下一步 ----------
  const TUT = [
    { t: '<b>按住屏幕</b>：时间变慢。往一群<b>绿名字</b>小东西那边拖，<b>松手</b>——扑过去，一路上的全吞。', done: S => S.stats.fry >= 5, aim: 'flock' },
    { t: '每吞一只回一格<b>扑劲</b>（头顶金点）。顺着一排扑，一串一串地吞。', done: S => S.stats.fry >= 22 || (S.stats.multi || 0) >= 4, aim: 'flock', skip: 45 },
    { t: '<b>黄圈</b>的和你差不多大：扑上去<b>咬</b>，几口就咬死吞了。', done: S => (S.stats.pounces || 0) >= 1, aim: 'rival', skip: 50 },
    { t: '有东西<b>脚下发红光、头上「！」</b>：它要扑你。往旁边扑开；它扑空了会喘，那时候咬它最狠。', done: (S, el) => (S.stats.dodge2 || 0) >= 1 || el > 45 },
    { t: '下面的<b>「饥」</b>一直在掉，吃东西补。成长条长满三段，霸主醒来；吞了霸主就能<b>蜕变</b>。', done: (S, el) => el > 8 },
  ];
  let gStep = -1, gT = 0;
  function guideStart() { if (!GAME.S || !GAME.S.tut) return; gStep = 0; gT = performance.now(); guideRender(); }
  function guideRender() {
    const el = $('#guide'); if (!el || gStep < 0) return;
    const g = TUT[gStep];
    el.innerHTML = `<i>引导 ${gStep + 1}/${TUT.length}</i><span>${g.t}</span><button id="g-skip">跳过</button>`; el.className = 'guide on'; const mw = $('#mapw'); if (mw) mw.classList.add('tut');
    $('#g-skip').onclick = e => { e.stopPropagation(); guideEnd(1); };
  }
  function guideTick() {
    const S = GAME.S; if (gStep < 0 || !S) return;
    if (!S.tut) { guideEnd(); return; }
    const g = TUT[gStep], el = (performance.now() - gT) / 1000;
    if (g.done(S, el) || (g.skip && el > g.skip)) {
      gStep++; gT = performance.now();
      if (gStep >= TUT.length) { guideEnd(); return; }
      sfx('ding'); guideRender();
    }
  }
  function guideEnd(skipped) {
    gStep = -1; GAME.endTut(); META.tutDone = 1; saveMeta();
    const el = $('#guide'); if (el) el.className = 'guide'; const mw = $('#mapw'); if (mw) mw.classList.remove('tut');
    toast(skipped ? '跳过引导。天敌、异兽现世、昼夜从现在开始都会来。' : '引导完了。从现在起：天敌、异兽现世、昼夜都会来。', false, 3600);
  }
  // 引导指着的那个：最近一群吃得动的 / 一只绿圈 / 一只能扑的
  function guideAim() {
    if (gStep < 0) return null;
    const g = TUT[gStep], S = GAME.S, P = S.P; if (!g.aim) return null;
    let best = null, bd = 1e9;
    if (g.aim === 'flock') {
      const c = {}; for (const q of S.fry) { if (!GAME.visible(q.x, q.y) || !GAME.fryEd(q)) continue; const o = c[q.f] || (c[q.f] = { n: 0, x: 0, y: 0 }); o.n++; o.x += q.x; o.y += q.y; }
      for (const k in c) { const o = c[k], x = o.x / o.n, y = o.y / o.n, d = Math.hypot(x - P.x, y - P.y); if (o.n >= 3 && d > 0.8 && d < bd) { bd = d; best = { x, y }; } }
    } else for (const m of S.mons) {
      if (m.hp <= 0 || m.boss || !GAME.visible(m.x, m.y)) continue;
      const r = m.s - P.lv, ok = g.aim === 'gulp' ? GAME.gulpable(m) : !GAME.isPrey(m) && r <= 2 && !m.stay; if (!ok) continue;
      const d = Math.hypot(m.x - P.x, m.y - P.y); if (d < bd) { bd = d; best = { x: m.x, y: m.y - GAME.mSize(m) * 0.5 }; }
    }
    return best;
  }

  // ---------- 一个手势：按住（时间变慢）→ 往哪拖就往哪扑（拖得越长扑得越远）→ 松手扑出去 ----------
  // 轻点一下：直接往点的地方扑。被吞进肚子里的时候：狂点挣出来。
  function pdown(e) {
    if (paused()) return;
    const S = GAME.S, P = S.P, r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    if (P.swal) { pendIn.mash = 1; const b = $('#swm'); if (b) { b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); } return; }
    cv.setPointerCapture && cv.setPointerCapture(e.pointerId);
    aim = { id: e.pointerId, x0: x, y0: y, x, y, t: performance.now(), drag: false };
    idle = 0;
  }
  function pmove(e) {
    if (!aim || e.pointerId !== aim.id) return;
    const r = cv.getBoundingClientRect(); aim.x = e.clientX - r.left; aim.y = e.clientY - r.top;
    if (!aim.drag && Math.hypot(aim.x - aim.x0, aim.y - aim.y0) > 12) aim.drag = true;
  }
  // 瞄准：返回扑到哪儿（世界坐标）
  function aimTarget(a) {
    const S = GAME.S, P = S.P;
    if (a.drag) {
      const dx = (a.x - a.x0) * (SET.sling ? -1 : 1), dy = (a.y - a.y0) * (SET.sling ? -1 : 1), d = Math.hypot(dx, dy); if (d < 12) return null;
      const L = Math.max(0.6, Math.min(1, d / AIM_PX) * GAME.pRange());
      return [P.x + dx / d * L, P.y + dy / d * L, dx / d, dy / d, L];
    }
    const [ox, oy] = cam(), wx = (a.x0 - ox) / TS, wy = (a.y0 - oy) / TS, dx = wx - P.x, dy = wy - P.y, d = Math.hypot(dx, dy) || 1, L = Math.min(Math.max(0.6, d), GAME.pRange());
    return [P.x + dx / d * L, P.y + dy / d * L, dx / d, dy / d, L];
  }
  function pup(e) {
    if (!aim || e.pointerId !== aim.id) return;
    const a = aim; aim = null;
    if (!a.drag && performance.now() - a.t > 450) return;   // 按住没拖：算了，不扑
    const tg = aimTarget(a); if (!tg) return;
    pendIn.pounce = [tg[0], tg[1]];
  }
  function pcancel() { aim = null; }
  function tapAt(sx, sy) { aim = null; const [ox, oy] = cam(); pendIn.pounce = [(sx - ox) / TS, (sy - oy) / TS]; }

  // ---------- 上面：铜镜、气血、灵 ----------
  function mirror() {
    const c = $('#mirc'); if (!c) return; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.clearRect(0, 0, 64, 64);
    const a = ART.formArt(GAME.S.P.form), src = ART.get(a.spr, a.tint, { flip: !ART.faceR(a.spr) }); if (src) x.drawImage(src, 0, 0, 64, 64);
    c.dataset.f = GAME.S.P.form;
  }
  function hud() {
    const S = GAME.S; if (!S || !$('#fname')) return;
    const P = S.P, ps = GAME.pstat(), f = GAME.form(), st = STAGES[S.stage - 1];
    $('#fname').textContent = f.n; $('#stg').textContent = '一二三四五'[S.stage - 1];
    $('#tixing').innerHTML = `<i>体型</i>${P.lv}<em>${lenStr(P.lv)}</em>`;
    const hp = Math.max(0, Math.round(P.hp));
    $('#hpb i').style.width = clamp(hp / ps.hp * 100, 0, 100) + '%'; $('#hpb span').textContent = `气血 ${hp} / ${ps.hp}`;
    // 成长条：这一蜕从头到顶，分三段；长满了霸主醒
    const [lo, hi] = st.lv, tp = GAME.tiers(), need = GAME.needOf(P.lv), full = P.lv >= hi;
    const prog = S.stage === 5 ? 1 - (S.greatLeft || []).length / 4 : full ? 1 : clamp((P.lv - lo + clamp(P.exp / need, 0, 1)) / (hi - lo), 0, 1);
    $('#exb i').style.width = (prog * 100).toFixed(1) + '%';
    const t1 = $('#tk1'), t2 = $('#tk2'); if (t1 && S.stage < 5) { t1.style.left = ((tp[1] - lo) / (hi - lo) * 100) + '%'; t2.style.left = ((tp[2] - lo) / (hi - lo) * 100) + '%'; t1.style.display = t2.style.display = ''; } else if (t1) t1.style.display = t2.style.display = 'none';
    const seg = P.lv >= tp[2] ? 3 : P.lv >= tp[1] ? 2 : 1;
    const tt = S.stage === 5 ? `凶兽剩 <b>${(S.greatLeft || []).length}</b>` : S.bossDone ? '<b class="go">蜕变</b>' : full ? '<b class="red">霸主醒了</b>' : `${'一二三'[seg - 1]}段`;
    if ($('#tier').innerHTML !== tt) $('#tier').innerHTML = tt;
    $('#exb').classList.toggle('full', full && S.stage < 5);
    if ($('#mirc').dataset.f !== P.form) mirror();
    const ev = $('#evo');
    if (S.ready && S.bossDone && S.stage < 5 && !ev.firstChild) { ev.innerHTML = `<button class="pp evo" id="b-evo">蜕变<span class="seal">蜕</span></button>`; $('#b-evo').onclick = evoBox; }
    else if (!(S.ready && S.bossDone) && ev.firstChild) ev.innerHTML = '';
    // 霸主的血条：醒了、看得见才挂在上面
    const bb = $('#bbar'); if (bb) {
      const b = S.mons.find(m => (m.boss === 1 && (m.awake || m.angry)) || (m.boss === 2 && m.angry)), on = b && GAME.monVis(b) && !b.sleep;
      if (on) { const nm = GAME.mname(b) + (b.boss === 1 ? ' · 霸主' : ' · 凶兽'); if (bb.firstChild.textContent !== nm) bb.firstChild.textContent = nm; bb.querySelector('i').style.width = clamp(b.hp / GAME.mstat(b).hp * 100, 0, 100) + '%'; }
      if (bb.classList.contains('on') !== !!on) bb.classList.toggle('on', !!on);
    }
  }
  // 下面：饥、扑劲（每帧看一眼，变了才写）
  function pst() {
    const S = GAME.S; if (!S || !$('#chp')) return;
    const P = S.P, mx = GAME.pcMax(), ch = Math.max(0, Math.floor(P.ch || 0)), hun = Math.round(P.hun == null ? 100 : P.hun), k = (P.chT || 0) / Math.max(0.1, GAME.pcRegen());
    const key = ch + '/' + mx + '/' + hun + '/' + Math.round(k * 8) + '/' + (P.swal ? P.swal.n : '');
    if (key === pstL) return; pstL = key;
    $('#chp').innerHTML = Array.from({ length: mx }, (_, i) => `<i class="${i < ch ? 'on' : i === ch ? 'fill' : ''}" style="${i === ch ? `--k:${Math.round(k * 100)}%` : ''}"></i>`).join('');
    const h = $('#hun'); h.querySelector('i').style.width = hun + '%'; h.classList.toggle('lo', hun < 25); h.classList.toggle('zero', hun <= 0);
    const sw = $('#swm');
    if (sw) { if (P.swal) { const m = S.mons.find(q => q.id === P.swal.id); sw.innerHTML = `<b>在${esc(m ? GAME.mname(m) : '')}肚子里！</b><span>狂点屏幕挣出来 ${P.swal.n}/${P.swal.need}</span><u><i style="width:${Math.min(100, P.swal.n / P.swal.need * 100)}%"></i></u>`; sw.classList.add('on'); } else if (sw.classList.contains('on')) sw.classList.remove('on'); }
  }
  function mks() { pst(); }

  // ================= 战斗：上下对阵 =================
  let bt = null, bcv, bctx, BW = 0, BH = 0, bRaf = 0, bLast = 0, bCmd = [], bAnim = new Map(), bFx = [], bEnd = 0, bGot = [];
  function openBattle() {
    const S = GAME.S, B = S.B; if (!B) return;
    B.auto = !!SET.auto;
    aim = null; pendIn = {};
    const host = $('#app .scr');
    bt = document.createElement('div'); bt.className = 'bt';
    bt.innerHTML = `<div class="bf"><canvas id="bcv"></canvas><div class="bfx" id="bfx"></div><button class="tunb" id="tunb">吞</button><button class="shanb" id="shanb"><i></i><b>闪</b></button><div class="bbig" id="bbig"></div><div class="swal" id="swal"><b id="sw-t"></b><u><i></i></u><button id="sw-b">挣</button><small>连按！挣出来它会愣住</small></div></div>
      <div class="btoast"><div id="btoast"></div></div>
      <div class="bp"><div class="bhpw"><i></i><span id="bhp"></span></div><div class="br1"><button class="ultb" id="ultb"><i></i><b></b></button>
        <button class="wp" id="b-auto"></button><button class="wp" id="b-spd"></button><button class="wp" id="b-flee">逃</button></div>
        <div class="bsks" id="bsks"></div></div>`;
    host.appendChild(bt);
    bcv = $('#bcv', bt); bctx = bcv.getContext('2d');
    bAnim = new Map(); bFx = []; bCmd = []; bEnd = 0; bGot = [];
    btResize(); btCards(); btBtns();
    $('#tunb', bt).onclick = () => { bCmd.push({ k: 'tun' }); };
    $('#ultb', bt).onclick = () => bCmd.push({ k: 'ult' });
    $('#shanb', bt).addEventListener('pointerdown', e => { e.preventDefault(); bCmd.push({ k: 'dodge' }); });
    $('#swal', bt).addEventListener('pointerdown', e => { e.preventDefault(); bCmd.push({ k: 'mash' }); const b = $('#sw-b'); if (b) { b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); } });
    $('#b-auto', bt).onclick = () => { SET.auto = SET.auto ? 0 : 1; saveSet(); GAME.S.B.auto = !!SET.auto; btBtns(); if (SET.auto) toast2('自动出招：有招就放，对面蓄力先打断，残血自己吞。凶性大招还是你来按。'); };
    $('#b-spd', bt).onclick = () => { SET.bspd = SET.bspd === 2 ? 1 : 2; saveSet(); btBtns(); };
    $('#b-flee', bt).onclick = () => bCmd.push({ k: 'flee' });
    bcv.addEventListener('pointerdown', e => { if (GAME.S.B && GAME.S.B.swal) { bCmd.push({ k: 'mash' }); return; } const r = bcv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; const f = GAME.alive().find(q => { const p = foePos(q); return Math.hypot(p[0] - x, p[1] - y + p[2] * 0.4) < p[2] * 0.6; }); if (f) bCmd.push({ k: 'target', id: f.id }); });
    sfx('boss');
    if (B.first) setTimeout(() => { if (bt) { big(B.sneak ? '偷袭' : B.ambush ? '伏击' : '先手', '#ffd75a'); } }, 120);
    if (B.foeFirst) setTimeout(() => { if (bt) { big('被卷', '#ff7a5a'); } }, 120);
    const names = B.foes.map(f => f.name).join('、');
    toast2(B.ambush ? `从草里扑出来——${names}愣住了` : B.sneak ? `${names}还在睡——先咬！` : B.foeFirst ? `被${names}的舌头卷过去了，它先咬` : `遇上 ${names}`);
    tip('battle', '战斗里自动咬，招牌要你按（左上角写「断」的能打断对面蓄力）。对面气血打到三成以下，中间亮「吞」字，按了整只吞下：学招快一倍、经验多三成。打不过就「逃」。');
    btGo();
  }
  function btResize() {
    if (!bt) return; const f = $('.bf', bt), r = f.getBoundingClientRect();
    BW = Math.round(r.width); BH = Math.round(r.height);
    bcv.width = Math.round(BW * DPR); bcv.height = Math.round(BH * DPR); bcv.style.width = BW + 'px'; bcv.style.height = BH + 'px';
    bBg = null;
  }
  function btGo() { if (!bRaf) { bLast = performance.now(); bRaf = requestAnimationFrame(bFrame); } }
  function bFrame(now) {
    bRaf = 0; if (!bt) return;
    const dt = Math.min(0.1, (now - bLast) / 1000); if (dt < 1 / 90) { bRaf = requestAnimationFrame(bFrame); return; }
    bLast = now;
    const S = GAME.S, B = S.B;
    if (!document.hidden && B && !document.querySelector('.mask')) {
      S.stats.playMs += dt * 1000;
      if (!B.end) {
        const sp = SET.bspd === 2 ? 2 : 1;
        for (let i = 0; i < sp; i++) { const evs = GAME.battleTick(dt, bCmd.shift() || null); bHandle(evs); if (B.end) break; }
      }
      if (B.end && !bEnd) { bEnd = now; }
      if (bEnd && now - bEnd > (B.end === 'win' ? 900 : 500)) { closeBattle(); return; }
    }
    bDraw(now / 1000);
    btCardsTick();
    if (!document.hidden) bRaf = requestAnimationFrame(bFrame);
  }
  function closeBattle() {
    const S = GAME.S, B = S.B, end = B && B.end;
    if (bt) { bt.remove(); bt = null; } if (bRaf) { cancelAnimationFrame(bRaf); bRaf = 0; }
    if (end === 'dead') { saveRun(); deadBox(); return; }
    GAME.leaveBattle(); saveRun(); hud(); mks(); mirror(); fog(); goalsHud();
    if (end === 'win' && bGot.length) toast(bGot.join(' · '), false, 3000);
    if (end === 'flee') toast('逃掉了。', true);
    if (S.won) { wonScreen(); return; }
    if (S.offer) { offerBox(); return; }
    go();
    if (cardQ.length && !cardOn) setTimeout(nextCard, 600);
    if (S.partOffer) setTimeout(partBox, 250); else if (S.boonQ > 0) setTimeout(boonBox, 250);
  }
  // 位置：对面一到三只排在上面，你在下面
  function foePos(f) {
    const B = GAME.S.B, al = B.foes, i = al.indexOf(f), n = al.length;
    const xs = n === 1 ? [0.5] : n === 2 ? [0.3, 0.7] : [0.2, 0.5, 0.8], ys = n === 1 ? [0.44] : n === 2 ? [0.42, 0.46] : [0.45, 0.38, 0.45];
    const P = GAME.S.P, rel = clamp(Math.pow(f.s / P.lv, 0.5), 0.6, 1.35) * (f.boss ? 1.25 : 1);
    return [BW * xs[i], BH * ys[i], BW * (n === 1 ? 0.34 : 0.27) * rel];
  }
  const mePos = () => [BW * 0.5, BH * 0.9, Math.min(BW * 0.3, BH * 0.3)];
  let bBg = null;
  function bgFor() {
    if (bBg) return bBg;
    const S = GAME.S; return (bBg = PAINT.battleBg(BW, BH, DPR, GAME.zoneAt(S.P.x, S.P.y), S.stage));
  }
  function bDraw(t) {
    const S = GAME.S, B = S.B; if (!B || !bctx) return;
    const x = bctx; x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(bgFor(), 0, 0); x.setTransform(DPR, 0, 0, DPR, 0, 0); x.imageSmoothingEnabled = false;
    const now = performance.now();
    const lunge = id => { const a = bAnim.get(id); if (!a) return [0, 0]; const k = (now - a.t0) / 220; if (k >= 1) { bAnim.delete(id); return [0, 0]; } const s = Math.sin(Math.PI * k); return [a.dx * s, a.dy * s]; };
    const flash = id => { const a = bAnim.get('f' + id); if (!a) return 0; const k = (now - a) / 180; return k >= 1 ? 0 : 1 - k; };
    // 对面
    for (const f of B.foes) {
      if (f.dead && !bAnim.get('d' + f.id)) continue;
      const [fx, fy, fs] = foePos(f), [lx, ly] = lunge(f.id), m = f.m, art = ART.monArt(m);
      let a = 1, sc = 1, ox = 0, oy = 0;
      const dd = bAnim.get('d' + f.id);
      if (dd) { const k = (now - dd.t0) / 420; if (k >= 1) { bAnim.delete('d' + f.id); continue; } const [px, py] = mePos(); ox = (px - fx) * k * k; oy = (py - fs * 0.4 - fy) * k * k; sc = 1 - k * 0.8; a = 1 - k * 0.4; }
      const bob = Math.sin(t * 2.2 + f.id) * 2;
      if (B.swal && B.swal.id === f.id) sc *= 1.1 + 0.05 * Math.sin(t * 14);
      x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.ellipse(fx, fy, fs * 0.36, fs * 0.09, 0, 0, 7); x.fill();
      if (f.id === B.target && !f.dead) { x.strokeStyle = '#ff5a3a'; x.lineWidth = 2; x.setLineDash([5, 4]); x.beginPath(); x.ellipse(fx, fy, fs * 0.44, fs * 0.12, 0, 0, 7); x.stroke(); x.setLineDash([]); }
      if (f.ch) { x.fillStyle = `rgba(255,200,80,${0.18 + 0.12 * Math.sin(t * 10)})`; x.beginPath(); x.ellipse(fx, fy - fs * 0.45, fs * 0.55, fs * 0.6, 0, 0, 7); x.fill(); }
      drawB(art, -1, fx + lx + ox, fy + ly + oy + bob, fs * sc, f.st.dodge > 0 ? 0.45 : a, flash(f.id), f.st.conf > 0);
      if (f.dead) continue;
      // 名字、血条、蓄力条（挂在头顶）
      const bw = Math.min(BW * 0.3, Math.max(84, fs * 0.9)), bx = fx - bw / 2, by = fy - fs - 24;
      x.font = '600 11.5px "Noto Serif SC",serif'; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
      const nm = `${f.hunter ? '天敌·' : f.m.hurt ? '伤·' : ''}${f.name} ${f.s}`;
      x.fillStyle = '#000'; x.fillText(nm, fx + 1, by - 3); x.fillStyle = f.boss || f.hunter ? '#f0d48a' : '#f4e6c8'; x.fillText(nm, fx, by - 4);
      x.fillStyle = '#1a0c08'; x.fillRect(bx - 1, by - 1, bw + 2, 9); x.fillStyle = '#b42a1c'; x.fillRect(bx, by, bw * clamp(f.hp / f.mhp, 0, 1), 7);
      if (B.tun === f.id) { x.strokeStyle = '#ffd75a'; x.lineWidth = 2; x.strokeRect(bx - 2, by - 2, bw + 4, 11); }
      if (f.ch) { x.fillStyle = '#2a1c08'; x.fillRect(bx, by + 10, bw, 6); x.fillStyle = '#ffc44a'; x.fillRect(bx, by + 10, bw * (1 - f.ch.t / f.ch.T), 6); x.font = '700 11px "Noto Sans SC"'; x.fillStyle = '#ffd88a'; x.fillText('蓄力·' + ((FOE_ULT[f.ch.k] || SKILLS[f.ch.k] || {}).n || ''), fx, by + 28); }
      const tags = []; if (f.st.limp > 0) tags.push('瘫软·快吞'); if (f.st.weak > 0) tags.push('破绽'); if (f.st.stun > 0) tags.push('晕'); if (f.st.bind > 0) tags.push('缚'); if (f.st.slow > 0) tags.push('慢'); if (f.st.burn) tags.push('烧'); if (f.st.poison) tags.push('毒'); if (f.st.bleed) tags.push('血'); if (f.st.conf > 0) tags.push('乱'); if (f.st.armor > 0) tags.push('破');
      if (tags.length) { x.font = '700 10px "Noto Sans SC"'; x.fillStyle = '#ffe0a0'; x.fillText(tags.join(' '), fx, by + (f.ch ? 40 : 21)); }
    }
    // 你
    const [px, py, ps] = mePos(), [lx, ly] = lunge(0), P = S.P;
    x.fillStyle = 'rgba(0,0,0,.4)'; x.beginPath(); x.ellipse(px, py, ps * 0.38, ps * 0.1, 0, 0, 7); x.fill();
    x.strokeStyle = 'rgba(240,212,138,.9)'; x.lineWidth = 2; x.beginPath(); x.ellipse(px, py, ps * 0.42, ps * 0.12, 0, 0, 7); x.stroke();
    const dig = B.st.dig > 0;
    const dg = B.dodgeT > 0, sx2 = dg ? -ps * 0.28 : 0;
    if (B.swal) { /* 在它肚子里，看不见你 */ }
    else if (!dig) { drawParts(bctx, P, px + lx + sx2, py + ly + Math.sin(t * 2) * 2, ps, 1, true, t); drawB(ART.formArt(P.form), 1, px + lx + sx2, py + ly + Math.sin(t * 2) * 2, ps, B.st.dodge > 0 || dg ? 0.5 : 1, flash(0)); drawParts(bctx, P, px + lx + sx2, py + ly + Math.sin(t * 2) * 2, ps, 1, false, t); }
    else { x.fillStyle = 'rgba(60,40,20,.8)'; x.beginPath(); x.ellipse(px, py - 6, ps * 0.3, ps * 0.1, 0, 0, 7); x.fill(); }
    // 招的光：一道线 / 一圈
    bFx = bFx.filter(f => now - f.t0 < f.dur);
    for (const f of bFx) {
      const k = (now - f.t0) / f.dur;
      if (f.k === 'line') { const [ax, ay] = f.a, [cx, cy] = f.b, e = Math.min(1, k * 1.6); x.strokeStyle = f.col; x.globalAlpha = 1 - k; x.lineWidth = 7; x.beginPath(); x.moveTo(ax, ay); x.lineTo(ax + (cx - ax) * e, ay + (cy - ay) * e); x.stroke(); x.lineWidth = 2.5; x.strokeStyle = '#fff8e0'; x.stroke(); x.globalAlpha = 1; }
      if (f.k === 'ring') { x.strokeStyle = f.col; x.globalAlpha = 1 - k; x.lineWidth = 4; x.beginPath(); x.ellipse(f.a[0], f.a[1], BW * 0.5 * k + 10, BW * 0.18 * k + 4, 0, 0, 7); x.stroke(); x.globalAlpha = 1; }
      if (f.k === 'pt') { const tt = k * f.dur / 1000; x.fillStyle = f.col; x.globalAlpha = 1 - k; x.fillRect(f.a[0] + f.v[0] * tt - 2, f.a[1] + f.v[1] * tt + 400 * tt * tt - 2, 4, 4); x.globalAlpha = 1; }
    }
  }
  function drawB(art, face, cx, by, sz, alpha, fl, conf) {
    const flip = (face > 0) !== ART.faceR(art.spr), c = ART.get(art.spr, art.tint, { flip }); if (!c) return;
    const x = bctx; x.globalAlpha = alpha; x.drawImage(c, Math.round(cx - sz / 2), Math.round(by - sz), Math.round(sz), Math.round(sz));
    if (fl) { x.globalCompositeOperation = 'lighter'; x.globalAlpha = 0.65 * fl; x.drawImage(c, Math.round(cx - sz / 2), Math.round(by - sz), Math.round(sz), Math.round(sz)); x.globalCompositeOperation = 'source-over'; }
    if (conf) { x.globalAlpha = 0.9; x.fillStyle = '#c39cff'; x.font = '700 14px "Noto Sans SC"'; x.textAlign = 'center'; x.fillText('?', cx, by - sz - 2); }
    x.globalAlpha = 1;
  }
  function bnum(where, txt, cls) {
    const fx = $('#bfx'); if (!fx) return;
    const d = document.createElement('div'); d.className = 'num ' + (cls || ''); d.textContent = txt;
    d.style.left = (where[0] + (Math.random() - 0.5) * 24) + 'px'; d.style.top = where[1] + 'px';
    fx.appendChild(d); setTimeout(() => d.remove(), 850);
  }
  function big(txt, col) { const b = $('#bbig'); if (!b) return; b.textContent = txt; b.style.color = col || ''; b.classList.remove('on'); void b.offsetWidth; b.classList.add('on'); }
  const SK_SND = { tuhuo: 'fire', shuijian: 'cold', tusi: 'rustle', pu: 'whoosh', chong: 'thud', hou: 'boss', yin: 'magic', sihe: 'stab', qunyao: 'crunch', bingxi: 'cold', leiming: 'gong', chiji: 'swish', zuandi: 'thud' };
  const SK_COL = { 火: '#ff7a3a', 水: '#7ac8ff', 金: '#f4e6a0', 木: '#8aee7a', 土: '#e0b060' };
  function bHandle(evs) {
    const S = GAME.S, B = S.B, P = S.P;
    const fp = id => { const f = B.foes.find(q => q.id === id); if (!f) return mePos(); const [x, y, s] = foePos(f); return [x, y - s * 0.7, s]; };
    const mp = () => { const [x, y, s] = mePos(); return [x, y - s * 0.75]; };
    for (const e of evs) {
      switch (e.t) {
        case 'pbite': { const [fx, fy] = fp(e.id), [px, py] = mePos(); bAnim.set(0, { t0: performance.now(), dx: (fx - px) * 0.18, dy: (fy - py) * 0.18 }); break; }
        case 'fbite': { const [fx, fy] = fp(e.id), [px, py] = mePos(); bAnim.set(e.id, { t0: performance.now(), dx: (px - fx) * 0.16, dy: (py - fy) * 0.16 }); break; }
        case 'bhit': { bAnim.set('f' + e.id, performance.now()); bnum(fp(e.id), (e.ke > 0 ? '克 ' : '') + e.d, e.crit ? 'crit' : e.dot ? (e.by === 'poison' ? 'heal' : 'me') : e.by === 'ult' ? 'crit' : ''); if (!e.dot) { sfx(e.crit ? 'crit' : 'hit'); const [hx, hy, hs] = fp(e.id); for (let i = 0; i < (e.crit || e.by !== 'bite' ? 10 : 5); i++) bFx.push({ k: 'pt', a: [hx, hy + hs * 0.35], v: [(Math.random() - 0.5) * 240, -Math.random() * 220], col: e.by === 'bite' ? '#ffd8a8' : '#ffb04a', t0: performance.now(), dur: 420 }); if (e.crit || e.by === 'ult') shake('bf'); } break; }
        case 'phit': bAnim.set('f0', performance.now()); bnum(mp(), '-' + e.d, e.dot ? 'heal' : 'me'); if (!e.dot) sfx('hurt'); break;
        case 'miss': bnum(e.foe ? fp(e.id) : mp(), '空', ''); break;
        case 'dodge': sfx('whoosh'); break;
        case 'dodged': { bnum(mp(), e.big ? '闪开·破绽' : '闪开', 'crit'); if (e.big) { big('闪', '#7ad0ff'); shake('bcv', 1); } sfx('rare'); tip('dodge', '「闪」：按下后半秒内对面咬过来就躲开，还反咬一口；躲开的是蓄力大招，它还会愣一下、露出破绽。对面蓄力时「闪」会发亮。'); break; }
        case 'cast': { const d = SKILLS[e.id], [ax, ay] = mp(), [bx, by] = fp(e.tid); if (['hou', 'qunyao', 'leiming', 'bingxi'].includes(e.id)) bFx.push({ k: 'ring', a: [BW / 2, BH * 0.42], col: SK_COL[d.el], t0: performance.now(), dur: 420 }); else if (!['yin', 'zuandi'].includes(e.id)) bFx.push({ k: 'line', a: [ax, ay], b: [bx, by], col: SK_COL[d.el], t0: performance.now(), dur: 320 }); sfx(SK_SND[e.id] || 'magic'); big(d.n, SK_COL[d.el]); break; }
        case 'charge': { const f = B.foes.find(q => q.id === e.id); if (f && (f.boss || f.hunter || f.s >= P.lv + 2)) { const d = FOE_ULT[e.k]; toast2(`${f.name}在蓄力「${e.n}」${d ? '：' + d.d : ''}——${hasCtl() ? '用「断」的招打断，或者' : ''}看准了按「闪」`); sfx('bell'); } break; }
        case 'fcast': big(e.n || '!', '#ff7a5a'); sfx('boss'); break;
        case 'cut': bnum(fp(e.id), '断！破绽', 'big'); sfx('gong'); shake('bf', 2); big('断', '#ff8a5a'); break;
        case 'limp': bnum(fp(e.id), '瘫了！', 'big'); break;
        case 'tunon': { const b = $('#tunb'); if (b) { b.classList.remove('on'); void b.offsetWidth; b.classList.add('on'); } sfx('ding'); break; }
        case 'eat': { bAnim.set('d' + e.id, { t0: performance.now() }); if (e.how === 'tun') { big('吞', '#ffd75a'); sfx('crunch'); } else sfx('crunch'); if (!META.codex[e.key]) card(e.key); META.codex[e.key] = (META.codex[e.key] || 0) + 1; bGot.push(`吞下${e.name}${e.how === 'tun' ? '（吞字收尾）' : ''}`); break; }
        case 'learn': bGot.push(`学会「${SKILLS[e.id].n}」`); toast2(`学会「${SKILLS[e.id].n}」${e.equip ? '，已经带上' : '（本事满了，打完去换）'}`); sfx('rare'); btCards(); break;
        case 'sklv': bGot.push(`「${SKILLS[e.id].n}」${LVN[e.lv]}重`); btCards(); break;
        case 'lvl': bnum(mp(), '体型 ' + e.lv, 'ex'); sfx('level'); break;
        case 'ult': big(e.n, '#ffcf5a'); sfx('legend'); shake('bf', 2); bFx.push({ k: 'ring', a: [BW / 2, BH * 0.42], col: '#ffcf5a', t0: performance.now(), dur: 600 }); break;
        case 'phit': break;
        case 'bmsg': toast2(e.s); break;
        case 'fheal': bnum(fp(e.id), '+' + e.d, 'heal'); sfx('heal'); break;
        case 'swallowed': { const w = $('#swal'); if (w) { $('#sw-t').textContent = `在${e.name}肚子里`; w.className = 'swal on'; } sfx('crunch'); shake('bf', 2); tip('swal', '被一口吞进肚子：连按「挣」（点屏幕哪儿都算），四秒里按够了就撑开它的肚子钻出来，它会愣住、露破绽；按不够掉三成气血被吐出来。开着自动出招会帮你按，但按得慢。'); break; }
        case 'mash': { const w = GAME.S.B && GAME.S.B.swal, u = $('#swal u i'); if (w && u) u.style.width = clamp(e.n / e.need * 100, 0, 100) + '%'; if (!e.auto) sfx('click'); break; }
        case 'burst': { const w = $('#swal'); if (w) w.className = 'swal'; big('破腹而出', '#ffd75a'); shake('bf', 2); sfx('legend'); break; }
        case 'spat': { const w = $('#swal'); if (w) w.className = 'swal'; big('被吐出来', '#ff7a5a'); shake('bf', 1); sfx('thud'); break; }
        case 'fled': sfx('whoosh'); break;
        case 'win': sfx('win'); break;
        case 'dead': sfx('lose'); break;
        case 'offer': break;
        case 'won': sfx('win'); break;
      }
    }
  }
  const hasCtl = () => { const P = GAME.S.P; return [P.inn, ...P.sk].some(id => id && SKILLS[id].ctl); };
  // 招式牌
  function btCards() {
    const S = GAME.S, P = S.P, box = $('#bsks'); if (!box) return;
    const ids = [P.inn, ...P.sk].filter(Boolean);
    let h = '';
    for (let i = 0; i < 5; i++) {
      const id = ids[i];
      if (!id) { h += `<button class="bk empty" disabled><b>空</b></button>`; continue; }
      const d = SKILLS[id], lv = GAME.bookLv(id) || 1;
      h += `<button class="bk ${d.t}" data-id="${id}"><span class="el" style="background:${EC[d.el]}"></span>${d.ctl ? '<span class="ctl">断</span>' : ''}<span class="lv">${LVN[lv]}</span><img class="spr" src="${skIcon(id)}" alt=""><b>${d.n}</b>${id === P.inn ? '<span class="inn">天生</span>' : ''}<em></em></button>`;
    }
    box.innerHTML = ids.length ? h : '<p class="bk-e">还没有招。吞下东西就学会它身上那一招，学会了就出现在这里。</p>';
    box.querySelectorAll('.bk[data-id]').forEach(b => b.onclick = () => { const id = b.dataset.id, d = SKILLS[id]; if (d.t === 'pas') return toast2(`「${d.n}」一直生效：${d.d}`); bCmd.push({ k: 'skill', id }); });
  }
  let cardT = 0;
  function btCardsTick() {
    const now = performance.now(); if (now - cardT < 100) return; cardT = now;
    const S = GAME.S, B = S.B; if (!B || !bt) return;
    const cd = B.cd || {};
    bt.querySelectorAll('.bk[data-id]').forEach(b => { const v = cd[b.dataset.id] || 0, em = b.querySelector('em'); const on = v > 0.05; b.classList.toggle('cd', on); em.textContent = on ? (v >= 1 ? Math.ceil(v) : v.toFixed(1)) : ''; });
    const r = Math.round(S.P.rage), ub = $('#ultb'); if (ub) { ub.classList.toggle('full', r >= 100); ub.querySelector('i').style.width = r + '%'; ub.querySelector('b').textContent = r >= 100 ? ULTS[GAME.ultKey()].n : `凶性 ${r}`; }
    const tb = $('#tunb'); if (tb) tb.style.display = B.tun && !B.end && !B.swal ? '' : 'none';
    const sw = $('#swal'); if (sw && !B.swal && sw.classList.contains('on')) sw.className = 'swal';
    const sb = $('#shanb'); if (sb) { const hot = GAME.alive().some(f => f.ch), c = Math.max(0, B.dodgeCd || 0) / 2.5; sb.classList.toggle('hot', hot && c === 0); sb.firstChild.style.height = (c * 100) + '%'; }
    // 你的血条（在招式牌上面那一行）
    const ps = GAME.pstat(); bt.style.setProperty('--php', clamp(S.P.hp / ps.hp * 100, 0, 100) + '%');
    const hpb = $('#bhp', bt); if (hpb) hpb.textContent = `气血 ${Math.max(0, Math.round(S.P.hp))} / ${ps.hp}`;
  }
  function btBtns() { const a = $('#b-auto', bt), s = $('#b-spd', bt); if (a) { a.textContent = SET.auto ? '自动 开' : '自动 关'; a.classList.toggle('on', !!SET.auto); } if (s) s.textContent = SET.bspd === 2 ? '2倍' : '1倍'; }
  function toast2(s) { toast(s, false, 2400); }

  // ---------- 提示条 ----------
  let toastLock = 0;
  const toastBusy = () => Date.now() < toastLock;
  let toastT = 0;
  function toast(s, warn, ms) {
    const t = bt ? $('#btoast') : $('#toast'); if (!t) return;
    t.textContent = s; t.className = 'in' + (warn ? ' warn' : '');
    clearTimeout(toastT); toastLock = Date.now() + 900;
    toastT = setTimeout(() => { t.className = warn ? 'warn' : ''; }, ms || 2600);
  }
  // 第一次碰到才说一次的
  function tip(key, s) {
    if (META.tips[key]) return; META.tips[key] = 1; saveMeta();
    setTimeout(() => toast(s, false, 5200), 400);
  }

  // ================= 小卷轴 =================
  function modal(html, opt) {
    opt = opt || {};
    closeModal();
    const m = document.createElement('div'); m.className = 'mask' + (opt.mid ? ' mid' : '');
    m.innerHTML = `<div class="scroll" style="${opt.max ? 'max-height:' + opt.max : ''}">${html}</div>`;
    (scr === 'game' ? $('#app .scr') : app.firstChild).appendChild(m);
    // 「返回」放在卷轴里的右下角
    if (!opt.noBack) {
      const sc = m.querySelector('.scroll'), rows = sc.querySelectorAll(':scope > .btns');
      let row = rows[rows.length - 1]; if (!row) { row = document.createElement('div'); row.className = 'btns'; row.innerHTML = '<span style="flex:1"></span>'; sc.appendChild(row); }
      const bk = document.createElement('button'); bk.className = 'wp'; bk.dataset.x = '1'; bk.textContent = '返回'; row.appendChild(bk);
    }
    paintHolders(m);
    m.addEventListener('click', e => { if (e.target === m && !opt.noBack) closeModal(); });
    m.querySelectorAll('[data-x]').forEach(b => b.onclick = () => { closeModal(); if (opt.onClose) opt.onClose(); });
    return m;
  }
  function closeModal() { document.querySelectorAll('.mask').forEach(x => x.remove()); if (scr === 'game' && !bt) go(); }
  function confirmBox(title, msg, yes, fn) {
    const m = modal(`<h3>${esc(title)}</h3><p>${esc(msg)}</p><div class="btns"><button class="pp s" id="c-yes">${esc(yes)}</button></div>`, { mid: 1 });
    $('#c-yes', m).onclick = () => { closeModal(); fn(); };
  }

  // 一只妖物的详细
  const BEH = { timid: '胆小：见比它大的就跑', wander: '自顾自：不追你，你碰上它才打', hunt: '凶：看见能吃的就追过来，追一阵追不上就算了', guard: '守巢：不靠近不追你，靠近了就打' };
  function infoBox(m) {
    const S = GAME.S, P = S.P, sp = GAME.spOf(m), r = GAME.relOf(m), ms = GAME.mstat(m), pe = GAME.form().el;
    const gul = GAME.gulpable(m);
    const rel = gul ? `<b class="grn">比你小 ${-r}，一口就能吞</b>` : r < 0 ? `<b class="grn">比你小 ${-r}</b>` : r < 3 ? `<b class="amb">${r ? '比你大 ' + r : '和你一样大'}</b>` : `<b class="red">比你大 ${r}，危险</b>`;
    let ke = '';
    if (pe && KE[pe] === m.el) ke = `<span class="grn">你克它：你咬它多两成</span>`;
    else if (pe && KE[m.el] === pe) ke = `<span class="red">它克你：它咬你多两成</span>`;
    else ke = '不相克';
    const sk1 = m.boss === 2 ? FORMS[m.sp].skill : sp.sk;
    const skn = sk1 ? `<div class="tl w"><img class="spr" src="${skIcon(sk1)}" width="18" height="18"><span>吞了它就学会「<b>${SKILLS[sk1].n}</b>」${GAME.bookLv(sk1) ? `<i>（你会了，${LVN[GAME.bookLv(sk1)]}重，再吞长熟练）</i>` : ''}<br><i>${SKILLS[sk1].d}</i></span></div>` : '';
    const boss = m.boss === 1 ? `<div class="tl w"><span>霸主：吞了它，体型经验 ×6，再<b>挑一样招</b>。会蓄力一击，记得打断</span></div>` : m.boss === 2 ? `<div class="tl w"><span>四方凶兽之一，会蓄力放「${FOE_ULT[m.sp].n}」（${FOE_ULT[m.sp].d}）。吞完四只，你就是山海之主</span></div>` : '';
    const q = sp.q ? `<div class="q">${esc(sp.q)}<small>${esc(sp.src || '')}</small></div>` : sp.say ? `<p>${esc(sp.say)}</p>` : '';
    const danger = !gul && r >= 3;
    const mm = modal(`
      <div class="ic"><div class="pic">${holder(ART.monArt(m), 64)}</div>
        <div><h3>${esc(GAME.mname(m))} <small>${m.boss === 1 ? '霸主' : m.boss === 2 ? '上古凶兽' : sp.named ? '名兽' : ''}</small></h3>
        <p style="margin:0">体型 <b>${m.s}</b>，${rel}</p><p style="margin:0">${elChip(m.el)} ${ke}</p></div></div>
      ${q}
      <div class="tiles">
        <div class="tl"><img class="spr" src="${SPR.url('st_hp')}" width="18" height="18"><span>气血 <b>${Math.max(0, Math.round(m.hp))}</b>/${ms.hp}</span></div>
        <div class="tl"><img class="spr" src="${SPR.url('st_crit')}" width="18" height="18"><span>牙力 <b>${ms.atk}</b> <i>皮甲 ${ms.def}</i></span></div>
        <div class="tl w"><span>${BEH[m.beh] || ''}</span></div>${skn}${boss}
      </div>
      <div class="btns"><button class="pp s" id="i-go">${danger || m.boss ? '硬吃（追过去打）' : '吃它'}</button></div>`);
    $('#i-go', mm).onclick = () => { closeModal(); toast(`去吃 ${GAME.mname(m)}`); pendIn.chase = m.id; };
  }

  // 本相：你自己，数字带来源；招谱在这里换招
  function meBox(tab) {
    const S = GAME.S, P = S.P, ps = GAME.pstat(), f = GAME.form(), st = STAGES[S.stage - 1];
    const src = k => ps.src[k].map(([a, b]) => `${a} ${typeof b === 'number' ? Math.round(b) : b}`).join(' · ');
    const need = GAME.needOf(P.lv), cap = P.lv >= st.lv[1], opts = GAME.evoOptions();
    const route = S.stats.route.map(fid => `<div class="rp">${holder(ART.formArt(fid), 46)}<b>${FORMS[fid].n}</b></div>`).join('<i>→</i>');
    const book = Object.keys(P.book).filter(id => SKILLS[id]).sort((a, b) => (P.sk.includes(b) || P.inn === b) - (P.sk.includes(a) || P.inn === a) || P.book[b] - P.book[a]);
    const step = id => { const c = P.book[id] || 0, lv = GAME.bookLv(id); return lv >= 3 ? '满' : `${c}/${SK_STEP[lv + 1]}`; };
    const cell = id => { const d = SKILLS[id], on = P.sk.includes(id), inn = P.inn === id; return `<button class="zp ${on || inn ? 'on' : ''} ${d.t}" data-z="${id}"><img class="spr" src="${skIcon(id)}" alt=""><b>${d.n}</b><i>${LVN[GAME.bookLv(id)]}重 · ${step(id)}</i>${inn ? '<span>天生</span>' : on ? '<span>带着</span>' : ''}</button>`; };
    const m = modal(`
      <div class="ic"><div class="pic">${holder(ART.formArt(P.form), 64, { flip: !ART.faceR(f.spr) })}</div>
        <div><h3>${esc(f.n)} ${f.el ? elChip(f.el) : ''} <small>${'一二三四五'[S.stage - 1]}蜕 · ${st.title}</small></h3>
        ${f.q ? `<div class="q" style="margin:2px 0">${esc(f.q)}<small>${esc(f.src)}</small></div>` : `<p>${esc(f.say)}</p>`}</div></div>
      <div class="tabs2"><button class="wp ${tab !== 'me' ? 'on' : ''}" data-t="yb">异变</button><button class="wp ${tab === 'me' ? 'on' : ''}" data-t="me">本相</button></div>
      <div class="sbody">${tab !== 'me' ? ybHTML() : `
      <div class="tiles">
        <div class="tl w"><img class="spr" src="${SPR.url('st_hp')}" width="18" height="18"><span>气血 <b>${Math.round(P.hp)}/${ps.hp}</b><br><i>${src('hp')}</i></span></div>
        <div class="tl w"><span>体型 <b>${P.lv}</b>　${cap ? (S.stage < 5 ? (S.bossDone ? '长满了，霸主吞了，可以蜕变' : '长满了，去吞霸主') : '到顶了') : `再吞 <b>${need - P.exp}</b> 体型经验长到 ${P.lv + 1}`}<br><i>这一蜕从 ${st.lv[0]} 长到 ${st.lv[1]}，分三段：${GAME.tiers().slice(0, 3).join('、')} 起</i></span></div>
        <div class="tl w"><span>扑劲 <b>${GAME.pcMax()}</b> 颗　一扑最远 <b>${GAME.pRange().toFixed(1)}</b> 格　嘴宽 <b>${(GAME.mouthR() * 2).toFixed(1)}</b> 格<br><i>吞到一只回一颗；不吞的时候 ${GAME.pcRegen().toFixed(2)} 秒回一颗</i></span></div>
        <div class="tl w"><span>饥 <b>${Math.round(P.hun)}</b>/100<br><i>每秒饿 ${GAME.hunDrain().toFixed(1)}；小东西一只补 2.6，咬死一只补 16，吞霸主补 70</i></span></div>
      </div>
      <div class="gh" style="color:#5a1a0c">五行灵 <small style="color:#7a6248">这一蜕吞了什么</small></div>
      <div class="tiles">${EL.map(e => `<div class="tl">${elChip(e)}<span>${EL_SHAN[e]} <b>${P.ling[e]}</b></span></div>`).join('')}
        <div class="tl w"><span>${S.stage < 5 ? `下一蜕按最多的两行选：<b>${opts.map(o => FORMS[o].n).join('、')}</b>${S.stage === 4 ? '<br><i>五行都差不多（最少的有最多的一半）还能化饕餮</i>' : ''}` : '已经是上古凶兽了'}<br><i>在哪一方吞的就是哪一行：东木、南火、西金、北水、中土</i></span></div></div>
      <div class="gh" style="color:#5a1a0c">一路蜕过来</div><div class="route" style="justify-content:flex-start">${route}</div>
      <p class="tip">吞了 ${S.stats.fry + S.stats.kills} 只（小东西 ${S.stats.fry}、异兽 ${S.stats.kills}）· 扑了 ${S.stats.leapN || 0} 次 · 一扑最多吞 ${S.stats.multi || 0} · 躲开 ${S.stats.dodge2 || 0} 次 · 死过 ${S.stats.deaths} 次 · 玩了 ${Math.round(S.stats.playMs / 60000)} 分钟</p>`}
      </div>`, { max: '90%' });
    m.querySelectorAll('[data-t]').forEach(b => b.onclick = () => meBox(b.dataset.t));
    const sl = m.querySelector('[data-scroll]'); if (sl) sl.onclick = e => { e.preventDefault(); scrollBox(); };
    m.querySelectorAll('[data-z]').forEach(b => b.onclick = () => {
      const id = b.dataset.z, d = SKILLS[id], P2 = GAME.S.P;
      $('#zpd', m).innerHTML = `<b>${d.n}</b>（${d.t === 'act' ? `手动按，冷却 ${Math.max(2, d.cd - 0.5 * ((GAME.bookLv(id) || 1) - 1))} 秒${d.ctl ? '，能打断蓄力' : ''}` : '一直生效'}）：${d.d}`;
      if (id === P2.inn) return;
      if (!P2.sk.includes(id) && P2.sk.length >= SKILL_SLOTS) { toast('带满四招了，先点一招卸下。'); return; }
      GAME.equip(id); mks(); meBox('zp'); sfx('click');
    });
    document.querySelectorAll('.route .rp b').forEach(b => b.style.color = '#5a1a0c');
  }

  // 异变页：山海经体的自己、身上三样部件、还差多少长下一样、挑过的吞噬之力
  function ybHTML() {
    const S = GAME.S, P = S.P, pp = P.pp || {};
    const slot = i => { const id = P.parts[i]; if (!id) return `<div class="yb-s e"><b>空</b><i>吞够同一类异兽就长出来</i></div>`;
      const L = GAME.partLv(id), nx = PART_LV[L]; return `<div class="yb-s"><img class="spr" src="${SPR.url('pt_' + id)}" width="36" height="36"><div><b>${PARTS[id].n}<small>${LVN[L]}重</small></b><i>${esc(PARTS[id].d(L))}</i>${nx ? `<u style="--w:${Math.min(100, (pp[id] || 0) / nx * 100)}%"></u><i>${Math.floor(pp[id] || 0)}/${nx} 长到${LVN[L + 1]}重</i>` : '<i>三重，到顶了</i>'}</div></div>`; };
    const next = Object.keys(PARTS).filter(id => !P.parts.includes(id) && (pp[id] || 0) > 0).sort((a, b) => (pp[b] || 0) - (pp[a] || 0)).slice(0, 5);
    const who = id => Object.keys(PART_SRC).filter(k => PART_SRC[k].includes(id) && SPECIES[k]).map(k => SPECIES[k].n).slice(0, 4).join('、');
    const bs = Object.keys(P.boons || {}).filter(k => P.boons[k]);
    return `<div class="q" style="margin:4px 0 8px;font-size:17px">${esc(GAME.selfDesc())}<small>你此刻的样子 · <a href="#" data-scroll="1" style="color:#9a2a14">我的异兽图</a></small></div>
      <div class="gh" style="color:#5a1a0c">身上的部件 <small style="color:#7a6248">最多三样</small></div>
      <div class="yb">${[0, 1, 2].map(slot).join('')}</div>
      ${next.length ? `<div class="gh" style="color:#5a1a0c">快长出来的</div><div class="yb">${next.map(id => { const need = P.pDecl[id] != null ? P.pDecl[id] + 40 : P.parts.length < PART_SLOTS ? PART_LV[0] : PART_LV[0] * 2; return `<div class="yb-s n"><img class="spr" src="${SPR.url('pt_' + id)}" width="28" height="28"><div><b>${PARTS[id].n}</b><u style="--w:${Math.min(100, (pp[id] || 0) / need * 100)}%"></u><i>${Math.floor(pp[id] || 0)}/${need} · 吞${who(id)}……</i></div></div>`; }).join('')}</div>` : ''}
      <div class="gh" style="color:#5a1a0c">吞噬之力 <small style="color:#7a6248">每一蜕长到第二段、第三段各挑一样</small></div>
      <div class="tiles">${bs.length ? bs.map(k => `<div class="tl w"><span>${BOONS[k].n} <b>${LVN[P.boons[k]]}重</b><br><i>${BOONS[k].d}</i></span></div>`).join('') : '<p class="tip">还没挑过。长到这一蜕的第二段就能挑第一样。</p>'}</div>
      ${(S.meta && S.meta.jing || []).length ? `<div class="gh" style="color:#5a1a0c">五经通 <small style="color:#7a6248">图鉴收齐带来的</small></div><div class="tiles">${S.meta.jing.map(e => `<div class="tl w"><span>${JING_BONUS[e].n}<br><i>${JING_BONUS[e].d}</i></span></div>`).join('')}</div>` : ''}`;
  }

  // 山海图：整张地图，点哪儿就走到哪儿
  function mapBox() {
    const S = GAME.S, n = S.n, P = S.P;
    const sz = Math.min(window.innerWidth - 44, 360);
    const m = modal(`<h3>山海图 <small>${STAGES[S.stage - 1].title} · 点哪儿就走到哪儿</small></h3>
      <div class="mm" style="width:${sz}px;height:${sz}px"><canvas class="px" id="mmc" width="${n * 4}" height="${n * 4}"></canvas>${EL.map(e => { const p = { 金: [0.16, 0.5], 木: [0.84, 0.5], 水: [0.5, 0.12], 火: [0.5, 0.88], 土: [0.5, 0.5] }[e]; return `<span class="zl" style="left:${p[0] * 100}%;top:${p[1] * 100}%">${EL_SHAN[e]}·${e}</span>`; }).join('')}</div>
      <p class="tip">${(S.marks || []).map(mk => `<b style="color:${mk.done ? '#5a7a5a' : '#2a6a4a'}">${MARKS[mk.id].n}${mk.done ? '✓' : ''}</b>`).join('、')} · 残卷 <b>${(S.caches || []).filter(q => q.k === 'scroll' && q.got).length}/3</b>${S.atlasDone ? ' · <b style="color:#b2341e">这一蜕的山海图全了</b>' : ''}<br>绿印是名山大川，红点是残卷，黄点是宝穴、骸骨。${S.stage < 5 ? '「霸」是霸主（见过才标）。' : '「凶」是四方凶兽的巢。'}暗的是没去过的地方。</p>`, { mid: 1 });
    const c = $('#mmc', m), x = c.getContext('2d');
    for (let ty = 0; ty < n; ty++) for (let tx = 0; tx < n; tx++) {
      const i = ty * n + tx, seen = S.seen[i], t = S.tiles[i];
      let col = EC2[GAME.zoneAt(tx, ty)];
      if (t === GAME.T_WATER || t === GAME.T_DEEP || t === GAME.T_FLOOD) col = t === GAME.T_DEEP ? '#1a3a5a' : t === GAME.T_FLOOD ? '#5a8aaa' : '#2a5a8a'; else if (t === GAME.T_DRY) col = '#b89a68'; else if (t === GAME.T_WALL) col = '#2a2018'; else if (t === GAME.T_SPRING) col = '#7af0e0';
      x.fillStyle = col; x.globalAlpha = seen ? (t === GAME.T_WALL || t === GAME.T_WATER ? 1 : 0.55) : 0.12; x.fillRect(tx * 4, ty * 4, 4, 4);
    }
    x.globalAlpha = 1;
    const mark = (tx, ty, ch) => { x.fillStyle = '#b9321f'; x.fillRect(tx * 4 - 8, ty * 4 - 8, 16, 16); x.fillStyle = '#ffe9c9'; x.font = '12px "Ma Shan Zheng",serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(ch, tx * 4, ty * 4 + 1); };
    const b = S.mons.find(q => q.boss === 1); if (b && S.bossSeen) mark(b.home.x, b.home.y, '霸');
    if (S.stage === 5) for (const g of S.mons) if (g.boss === 2) mark(g.home.x, g.home.y, '凶');
    for (const mk of S.marks || []) { const X = mk.x * 4, Y = mk.y * 4; x.fillStyle = mk.done ? '#5a7a5a' : '#2a6a4a'; x.fillRect(X - 9, Y - 9, 18, 18); x.strokeStyle = '#f3ead4'; x.lineWidth = 1.5; x.strokeRect(X - 8.5, Y - 8.5, 17, 17); x.fillStyle = '#ffe9c9'; x.font = '12px "Ma Shan Zheng",serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(mk.done ? '✓' : MARKS[mk.id].n[0], X, Y + 1); }
    for (const q of S.caches || []) { if (q.got || !S.seen[Math.floor(q.y) * n + Math.floor(q.x)]) continue; x.fillStyle = q.k === 'scroll' ? '#b2341e' : '#c8a040'; x.beginPath(); x.arc(q.x * 4, q.y * 4, 3.5, 0, 7); x.fill(); }
    const omM = S.omen && S.mons.find(q => q.id === S.omen.id); if (omM) { x.fillStyle = '#2a5a8a'; x.fillRect(omM.x * 4 - 8, omM.y * 4 - 8, 16, 16); x.fillStyle = '#ffe9c9'; x.font = '12px "Ma Shan Zheng",serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('兆', omM.x * 4, omM.y * 4 + 1); }
    x.fillStyle = '#ff3a2a'; x.fillRect(P.x * 4 - 4, P.y * 4 - 4, 8, 8); x.strokeStyle = '#fff'; x.lineWidth = 1; x.strokeRect(P.x * 4 - 4.5, P.y * 4 - 4.5, 9, 9);
    c.onclick = e => { const r = c.getBoundingClientRect(); pendIn.goto = [clamp((e.clientX - r.left) / r.width * n, 0.5, n - 0.5), clamp((e.clientY - r.top) / r.height * n, 0.5, n - 0.5)]; closeModal(); };
  }

  function menuBox() {
    const m = modal(`<h3>卷</h3>
      <div class="tiles">
        <button class="wp" id="m-snd">音效：${SET.snd ? '开' : '关'}</button><button class="wp" id="m-mus">音乐：${SET.mus ? '开' : '关'}</button>
        <button class="wp" id="m-sling">瞄准：${SET.sling ? '弹弓反拉' : '往哪拖往哪扑'}</button>
        <button class="wp" id="m-codex">图鉴</button><button class="wp" id="m-title">回标题</button>
        <button class="wp" id="m-new">重开一局</button>
      </div><p class="tip">进度几秒存一次；关掉页面再打开，标题页点「接着吞」。</p>`, { mid: 1 });
    $('#m-snd', m).onclick = () => { SET.snd ^= 1; saveSet(); try { SFX.set(!!SET.snd, !!SET.mus); } catch (e) {} menuBox(); };
    $('#m-mus', m).onclick = () => { SET.mus ^= 1; saveSet(); try { SFX.set(!!SET.snd, !!SET.mus); curMood = ''; music(); } catch (e) {} menuBox(); };
    $('#m-sling', m).onclick = () => { SET.sling = SET.sling ? 0 : 1; saveSet(); menuBox(); };
    $('#m-codex', m).onclick = () => { saveRun(); codexScreen(); };
    $('#m-title', m).onclick = () => { saveRun(); closeModal(); titleScreen(); };
    $('#m-new', m).onclick = () => confirmBox('重开一局？', '现在这一局会丢掉，从小虫开始。', '重开', diffBox);
  }
  function helpBox() {
    modal(`<h3>怎么玩</h3><div class="sbody">
      <p><b>一个手势：</b>按住屏幕，时间变慢（屏息，最多两秒多）。往哪拖就往哪扑，拖得越长扑得越远；松手扑出去。轻点一下，就往点的地方扑。设置里能换成「弹弓反拉」。</p>
      <p><b>一扑一串：</b>扑过去的一路上，比你小的（<span class="grn">绿</span>名字、绿圈）全吞下去。小东西扎堆的地方，顺着一排扑。</p>
      <p><b>扑劲：</b>头顶几颗金点。扑一次用一颗，<b>吞到一只回一颗</b>，不吞的时候慢慢回。扑劲用光了，点哪儿就走过去。</p>
      <p><b>咬：</b><span class="amb">黄圈</span>的和你差不多大：扑上去咬一口，咬中它愣一下，几口咬死就吞了。<span class="red">红圈</span>的比你大三级以上：咬不动，会被顶回来挨一口——躲着它。</p>
      <p><b>躲：</b>凶的、被你咬急了的会扑你：先<b>脚下发红光、头上「！」</b>，红虚线是它扑的方向。按住（时间慢下来）往旁边扑开——扑在半空的时候不挨打。它扑空了会<b>喘</b>（头上「喘·咬它」），这时候咬它最狠，连红圈的也咬得动。</p>
      <p><b>饥：</b>下面那条一直在掉，吃东西补：小东西一只补一点，咬死一只补一大口。饿空了一直掉血，也不回血。吃饱了、两秒没挨打，慢慢回血。</p>
      <p><b>一蜕一关：</b>成长条分三段，长到第二段、第三段各挑一样<b>吞噬之力</b>。长满了，这一方的<b>霸主</b>醒来。霸主皮厚：它没出手的时候咬上去只掉一点；等它出手、躲开、它喘着的时候再咬。吞了霸主就能<b>蜕变</b>。死了退回这一段的开头，霸主回满血。</p>
      <p><b>霸主的绝活：</b>老蟾伸舌头把你卷过去；枭阳一吼你愣住；巴蛇、饕餮把你一口吞进肚子——狂点屏幕挣出来，挣出来它晕着；窫窳扑空了还回血；夔落雷（看落点那一圈）；刑天一连扑三下。每个霸主都会「震」：脚下一圈越涨越满，满了就砸下来，跳出圈外。</p>
      <p><b>偷袭、伏击：</b>夜里不凶的大家伙会睡着（头上「z」），扑上去偷咬，狠两倍半。在芦苇、林子里待一会儿就藏起来了（头上「藏」），从里面扑出去咬算伏击。</p>
      <p><b>吞什么长什么：</b>吞够同一类异兽，身上长出它的部件：鸟翼（扑得远）、鱼鳍（水里扑得远）、多尾（嘴大）、龟甲（挨咬少）、角（咬中晕得久）、虎牙（咬得狠）、长臂（咬死吞下回血）、人面（饿得慢）、蛇尾（咬上带毒）、马蹄（扑劲回得快）、一目（看得远）。最多带三样。</p>
      <p><b>吃什么，长成什么：</b>地图分五方：东木、南火、西金、北水、中土。在哪一方吞的，就攒哪一行的灵；蜕变时按最多的两行灵选形态。</p>
      <p><b>五蜕：</b>小虫（草泽）→ 小兽（山涧）→ 异兽（青山）→ 凶兽（群山）→ 上古凶兽（山海）。最后一蜕，另外四只上古凶兽各守一方，全吞掉就是山海之主。</p>
      <p><b>地形：</b>河水往下游推你，瀑布推得猛；冰上扑完滑得远；沙地扑不远，四蜕的流沙站着不动会陷；赤水烫，但攒火灵；断崖只能往下跳。</p>
      <p><b>天下有变：</b>隔一阵出来一只兆兽（头上「兆」、屏幕边蓝箭头），地图跟着变一分钟：大水、大旱、大疫、大兵、大穰。吞了它，变故平息，经验三倍。</p>
      <p><b>名山大川：</b>每一蜕两处，屏幕边绿箭头指着最近的一处。走到了各有好处。云底下还藏着残卷、宝穴、骸骨。</p>
      <p><b>烛龙昼夜：</b>右上角「昼／夜」印转一圈换一次。夜里看得近，凶的更凶，天敌来得勤。</p>
      <p><b>天敌：</b>隔一阵来一只比你大一截的，追你四十秒、一直扑你。屏幕边红箭头指着它。甩掉一次有奖励。</p>
      <p><b>难度：</b>开局挑「平常／凶险／炼狱」。越难被咬得越疼、天敌来得越勤，吞噬之力多一样可选。</p>
      <p class="tip">灵泉（发光的小水池）走上去气血回满，八十秒一次。灵果回一点血、加一点灵。</p></div>`, { max: '86%' });
  }

  // ---------- 霸主：挑一样招 ----------
  function offerBox() {
    const S = GAME.S, o = S.offer; if (!o) return;
    const m = modal(`<h3>挑一样招 <small>吞下 ${esc(o.from || '')}</small></h3>
      <div class="evc">${o.list.map((id, i) => { const d = SKILLS[id], lv = GAME.bookLv(id); return `<button class="ec" data-p="${i}"><img class="spr" src="${skIcon(id)}" width="32" height="32"><div><h4 style="font-size:20px">${d.n} ${elChip(d.el)}</h4><div class="sk1">${d.d}${lv ? `<br><b>你已经会了（${LVN[lv]}重）：直接长一重</b>` : ''}</div></div></button>`; }).join('')}</div>`, { noBack: 1, mid: 1 });
    m.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { GAME.takeOffer(+b.dataset.p); closeModal(); sfx('rare'); mks(); saveRun(); });
  }

  // ---------- 长出新部件，可身上满了：换哪样 ----------
  function partBox() {
    const S = GAME.S, P = S.P, id = S.partOffer; if (!id || document.querySelector('.mask') || bt) return;
    const d = PARTS[id];
    const m = modal(`<h3>又长出一样：${d.n}</h3>
      <p class="tip" style="margin:2px 0 6px">${esc(d.d(1))}。身上最多带三样，要换掉哪一样？不换就不要它（接着吞同一类，过一阵还会再长）。</p>
      <div class="evc">${P.parts.map((q, i) => { const L = GAME.partLv(q); return `<button class="ec" data-p="${i}"><img class="spr" src="${SPR.url('pt_' + q)}" width="32" height="32"><div><h4 style="font-size:19px">换掉${PARTS[q].n}<small style="font-size:12px;margin-left:6px">${LVN[L]}重</small></h4><div class="sk1">${esc(PARTS[q].d(L))}</div></div></button>`; }).join('')}
        <button class="ec" data-p="-1"><div><h4 style="font-size:19px">不要${d.n}</h4><div class="sk1">身上三样不动</div></div></button></div>`, { noBack: 1, mid: 1 });
    m.querySelectorAll('[data-p]').forEach(b => b.onclick = () => {
      const i = +b.dataset.p, old = i >= 0 ? P.parts[i] : null; GAME.takePart(i); closeModal(); saveRun();
      if (old) { sfx('legend'); lvT = performance.now(); card2(`长出${d.n}`, GAME.selfDesc(), `${d.d(GAME.partLv(id))}（换掉了${PARTS[old].n}）`); }
    });
  }
  // ---------- 吞噬之力：三选一 ----------
  function boonBox() {
    const S = GAME.S, P = S.P; if (document.querySelector('.mask') || bt) return;
    const l = GAME.boonOffer(); if (!l) return;
    const m = modal(`<h3>吞噬之力 <small>长到${P.lv >= GAME.tiers()[2] ? '三' : '二'}段 · 挑一样</small></h3>
      <div class="evc">${l.map((id, i) => { const b = BOONS[id], n = GAME.bon(id); return `<button class="ec" data-p="${i}"><div class="bn">${b.n.slice(0, 1)}</div><div><h4 style="font-size:20px">${b.n}${n ? `<small style="font-size:12px;margin-left:6px">已有${LVN[n]}重</small>` : ''}</h4><div class="sk1">${b.d}</div></div></button>`; }).join('')}</div>`, { noBack: 1, mid: 1 });
    m.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { GAME.takeBoon(+b.dataset.p); closeModal(); sfx('rare'); hud(); saveRun(); tip('boon', '每一蜕长到第二段、第三段，各挑一样吞噬之力。挑过的在点左上角铜镜「异变」里看。'); });
  }

  // ---------- 死了 ----------
  function deadBox() {
    const S = GAME.S, st = STAGES[S.stage - 1];
    const m = modal(`<h3>被吞了</h3>
      <p>你被 <b>${esc(S.dead.by)}</b> 吃掉了。</p>
      <p>${(() => { const P = S.P, tp = GAME.tiers(); let cp = st.lv[0]; for (const q of tp) if (q <= P.lv) cp = q; if (P.undying === S.stage) return '不死树的果救了你：蜕下一层皮回到巢里，<b>体型不掉</b>（果子用掉了）。'; if (P.lv >= st.lv[1]) return '蜕下一层皮，回到巢里。你已经长满了，体型不掉；霸主回满了血、回了窝。'; return `蜕下一层皮，回到巢里。退回这一段的开头（体型 ${P.lv} → ${cp}）。地图、部件、吞噬之力都还在。`; })()}</p>
      <div class="btns"><button class="pp s" id="d-go">蜕皮再来</button><button class="wp" id="d-new">重开一局</button></div>`, { noBack: 1, mid: 1 });
    $('#d-go', m).onclick = () => { GAME.revive(); saveRun(); fog(); hud(); pst(); mirror(); closeModal(); toast('回到巢里了。四秒里谁也咬不着你。'); };
    $('#d-new', m).onclick = () => confirmBox('重开一局？', '从小虫开始。', '重开', diffBox);
  }

  // ---------- 蜕变 ----------
  function evoBox() {
    const S = GAME.S, P = S.P; if (!S.ready || !S.bossDone) return;
    aim = null; pendIn = {};
    const opts = GAME.evoOptions(), next = S.stage + 1, st = STAGES[S.stage - 1];
    const top = EL.slice().sort((a, b) => P.ling[b] - P.ling[a]).slice(0, 2);
    let pick = -1;
    const render = () => {
      const cards = opts.map((fid, i) => {
        const f = FORMS[fid];
        return `<button class="ec ${pick === i ? 'on' : ''}" data-p="${i}"><div class="pic">${holder(ART.formArt(fid), 66, { flip: !ART.faceR(f.spr) })}</div>
          <div><h4>${f.n} ${elChip(f.el)}</h4>
          <div class="mul">气血 ×${f.hp} · 牙力 ×${f.atk} · 皮甲 ×${f.def}</div>
          ${f.q ? `<div class="sk1" style="color:#6a5038;margin-top:3px">${esc(f.q)}</div>` : ''}</div></button>`;
      }).join('');
      const m = modal(`<h3>蜕变 <small>${'一二三四五'[S.stage - 1]}蜕 → ${'一二三四五'[next - 1]}蜕</small></h3>
        <p style="margin:0 0 6px">这一蜕吞得最多：${top.map(e => `${elChip(e)} ${P.ling[e]}`).join('　')}。能化成：</p>
        <div class="sbody"><div class="evc">${cards}</div>
        <p class="tip">不急着蜕也行：返回接着吃，把灵往想要的那一行上攒（体型不会再长）。蜕完原来的灵剩四分之一。</p></div>
        <div class="btns">${pick >= 0 ? `<button class="pp" id="e-go">化为${FORMS[opts[pick]].n}<span class="seal">蜕</span></button>` : ''}</div>`, { max: '90%' });
      m.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { pick = +b.dataset.p; sfx('click'); render(); });
      const go = $('#e-go', m); if (go) go.onclick = () => { closeModal(); ceremony(opts[pick]); };
    };
    render();
    void st;
  }
  // 蜕变第一段：在旧地图上猛长，镜头退到整张图——这片地方装不下你了。然后才是蜕皮、化形的那张卡。
  const easeIO = k => k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
  function ceremony(fid) {
    const S = GAME.S, st = STAGES[S.stage - 1];
    aim = null; pendIn = {};
    const t0 = performance.now(), v0 = camVC || GAME.viewCols(), v1 = S.n * 1.08, D = 1800;
    cine = { t0, dur: D, vc: now => v0 + (v1 - v0) * easeIO(clamp((now - t0) / D, 0, 1)), grow: now => 1 + 2.4 * easeIO(clamp((now - t0) / D, 0, 1)) };
    const ev = $('#evo'); if (ev) ev.style.visibility = 'hidden';
    const w = $('#mapw'), d = document.createElement('div'); d.className = 'cerT'; d.innerHTML = `<b>${esc(st.title)}</b><span>装不下你了</span>`;
    if (w) w.appendChild(d);
    sfx('magic'); shake('mapw', 2); go();
    setTimeout(() => { d.remove(); ceremony2(fid); }, D + 500);
  }
  function ceremony2(fid) {
    const S = GAME.S, oldF = S.P.form;
    const scrEl = $('#app .scr');
    const c = document.createElement('div'); c.className = 'cer';
    const f = FORMS[fid];
    c.innerHTML = `<div class="stage"><div class="old">${holder(ART.formArt(oldF), 200, { flip: !ART.faceR(FORMS[oldF].spr) })}</div>
      <div class="coc">${holder({ spr: 'cocoon' }, 200)}</div><div class="flash"></div>
      <div class="new">${holder(ART.formArt(fid), 200, { flip: !ART.faceR(f.spr) })}</div></div>
      <h2>${f.n}</h2><div class="q2">${esc(f.q || f.say)}${f.src ? `<small>${esc(f.src)}</small>` : ''}</div>
      <button class="pp go" id="c-go">${'一二三四五'[S.stage]}蜕 · ${STAGES[S.stage].title}<span class="seal">行</span></button>`;
    c.querySelectorAll('.stage>div:not(.flash)').forEach(d => d.style.cssText = 'position:absolute;inset:0');
    scrEl.appendChild(c); paintHolders(c);
    sfx('magic'); setTimeout(() => sfx('legend'), 2000);
    GAME.evolve(fid);
    META.forms[fid] = 1; saveMeta(); saveRun();
    $('#c-go', c).onclick = () => {
      c.remove();
      const old = terr;
      resize(); buildTerrain(); dangerSeen = new Set(); lastZone = ''; lastPos = new Map(); hud(); mks(); mirror(); goalsHud();
      // 第三段：落进新的大世界——镜头从整张新地图往里推，上一蜕的整张图缩成脚下巢上的一小块，慢慢淡掉
      const t1 = performance.now(), D2 = 1900, n2 = GAME.S.n, vS = n2 * 1.08, vE = GAME.viewCols();
      camVC = vE; pDisp = GAME.pSize(); pVel = 0;
      cine = { t0: t1, dur: D2, old, oldW: 2.6, vc: now => vS + (vE - vS) * easeIO(clamp((now - t1) / D2, 0, 1)) };
      music(); go();
      setTimeout(() => { cine = null; const ev = $('#evo'); if (ev) ev.style.visibility = ''; stageCard(GAME.S.stage, true); }, D2 + 150);
    };
  }
  function stageCard(k, after) {
    const st = STAGES[k - 1], scrEl = $('#app .scr'); if (!scrEl) return;
    const d = document.createElement('div'); d.className = 'stcard';
    const mks = Object.keys(MARKS).filter(id => MARKS[id].st === k).map(id => MARKS[id].n);
    d.innerHTML = `<span>${'一二三四五'[k - 1]}蜕</span><b>${st.title}</b><p>${esc(st.say)}</p><p class="sc2">${esc(SCENES[k].d)}<br>名山大川：<b>${mks.join('、')}</b><br>${k < 5 ? '这一蜕：长满三段，霸主醒来；吞了它，蜕变' : '这一蜕：吞掉另外四只上古凶兽'}</p><button class="pp s" style="width:60%;max-width:240px">去吞</button>`;
    scrEl.appendChild(d);
    d.querySelector('button').onclick = () => { d.remove(); go(); if (GAME.S.tut && gStep < 0) guideStart(); if (k === 5) tip('great', '另外四只上古凶兽各守一方，地图上的「凶」字就是它们的巢。先长大一点再去。它们皮厚：等它出手、扑开、它喘着的时候再咬。'); };
    void after;
  }

  // ---------- 我的异兽图：一张竖着的古卷（你的样子、身上的部件、山海经体的一段话、这一局的数），方便截图转发 ----------
  function wrapText(x, str, maxW) { const out = []; let line = ''; for (const ch of str) { if (x.measureText(line + ch).width > maxW && line && !'，。、；：！？」）'.includes(ch)) { out.push(line); line = ''; } line += ch; } if (line) out.push(line); return out; }
  function beastScroll(done) {
    const S = GAME.S, P = S.P, f = FORMS[P.form], W = 720, H = 1200;
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    PAINT.paper(x, W, H, 1);
    x.strokeStyle = '#2b2118'; x.lineWidth = 5; x.strokeRect(24, 24, W - 48, H - 48); x.lineWidth = 1.5; x.strokeRect(36, 36, W - 72, H - 72);
    x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    x.fillStyle = '#2b2118'; x.font = '400 92px "Ma Shan Zheng",serif'; x.fillText(f.n, W / 2, 142);
    x.fillStyle = '#6a4a2a'; x.font = '600 24px "Noto Serif SC",serif'; x.fillText(done ? '吞山海 · 山海之主' : `吞山海 · ${'一二三四五'[S.stage - 1]}蜕 · ${STAGES[S.stage - 1].title}`, W / 2, 184);
    // 画像：一面圆镜，里面远山、海，你站在正中
    const cx = W / 2, cy = 455, R = 225;
    x.save(); x.beginPath(); x.arc(cx, cy, R, 0, 6.283); x.clip();
    x.fillStyle = '#efe6cf'; x.fillRect(cx - R, cy - R, R * 2, R * 2);
    const z = f.el || '木'; x.globalAlpha = 0.55; for (let i = 0; i < 4; i++) PAINT.mountain(x, cx - R + i * R * 0.7, cy + 40, R * 0.8, 90 + (i % 2) * 40, z, 0.4 + 0.15 * i, false); x.globalAlpha = 1;
    x.fillStyle = 'rgba(163,192,200,.9)'; x.fillRect(cx - R, cy + 120, R * 2, R); PAINT.waves(x, cx - R, cy + 120, R * 2, R, 'rgba(34,66,92,.3)');
    x.fillStyle = 'rgba(43,33,24,.22)'; x.beginPath(); x.ellipse(cx, cy + 150, 120, 20, 0, 0, 6.283); x.fill();
    const sz = 300, BY = cy + 152, art = ART.formArt(P.form), flip = ART.faceR(art.spr), cv = ART.get(art.spr, art.tint, { flip: !flip });
    x.imageSmoothingEnabled = false;
    drawParts(x, P, cx, BY, sz, -1, true, 0.2);
    if (cv) x.drawImage(cv, cx - sz / 2, BY - sz, sz, sz);
    drawParts(x, P, cx, BY, sz, -1, false, 0.2);
    x.imageSmoothingEnabled = true;
    x.restore();
    x.strokeStyle = '#2b2118'; x.lineWidth = 4; x.beginPath(); x.arc(cx, cy, R, 0, 6.283); x.stroke();
    x.strokeStyle = 'rgba(43,33,24,.4)'; x.lineWidth = 1.5; x.beginPath(); x.arc(cx, cy, R + 9, 0, 6.283); x.stroke();
    // 山海经体的一段：其状如……名曰……
    x.fillStyle = '#2b2118'; x.font = '400 40px "Ma Shan Zheng",serif';
    const lines = wrapText(x, GAME.selfDesc(), W - 150); let y = 745;
    for (const l of lines.slice(0, 3)) { x.fillText(l, W / 2, y); y += 52; }
    x.fillStyle = '#7a5a36'; x.font = '600 20px "Noto Serif SC",serif'; x.fillText('——《吞山海·异兽志》', W / 2 + 150, y - 12);
    // 一路蜕过来
    const rt = S.stats.route, n = rt.length, gap = 110, x0 = W / 2 - (n - 1) * gap / 2, ry = y + 70;
    x.imageSmoothingEnabled = false;
    rt.forEach((fid, i) => { const a = ART.formArt(fid), c2 = ART.get(a.spr, a.tint, { flip: !ART.faceR(a.spr) }); if (c2) x.drawImage(c2, x0 + i * gap - 34, ry - 64, 68, 68); x.fillStyle = '#3a2614'; x.font = '400 24px "Ma Shan Zheng",serif'; x.fillText(FORMS[fid].n, x0 + i * gap, ry + 24); if (i < n - 1) { x.fillStyle = '#8a6a3a'; x.font = '600 20px "Noto Sans SC",sans-serif'; x.fillText('→', x0 + i * gap + gap / 2, ry - 24); } });
    x.imageSmoothingEnabled = true;
    // 数
    const st = S.stats, eat = st.kills + st.fry, cells = [['用时', Math.round(st.playMs / 60000) + ' 分'], ['吞了', eat + ' 只'], ['最长连吞', st.maxCombo], ['扑咬', st.pounces || 0], ['兆兽', (st.omenGot || 0) + '/' + (st.omens || 0)], ['死过', st.deaths + ' 次']];
    const gy = ry + 78;
    cells.forEach(([k, v], i) => { const col = i % 3, row = Math.floor(i / 3), X = W / 2 + (col - 1) * 200, Y = gy + row * 62; x.fillStyle = '#7a5a36'; x.font = '600 19px "Noto Sans SC",sans-serif'; x.fillText(k, X, Y); x.fillStyle = '#2b2118'; x.font = '700 30px "Noto Sans SC",sans-serif'; x.fillText(String(v), X, Y + 34); });
    // 印：难度、日期
    const D = DIFFS[S.diff | 0], sealAt = (X, Y, s2, txt, fs) => { x.save(); x.translate(X, Y); x.rotate(-0.12); x.fillStyle = '#b2341e'; x.fillRect(-s2 / 2, -s2 / 2, s2, s2); x.strokeStyle = 'rgba(255,233,201,.6)'; x.lineWidth = 3; x.strokeRect(-s2 / 2 + 5, -s2 / 2 + 5, s2 - 10, s2 - 10); x.fillStyle = '#ffe9c9'; x.font = `400 ${fs}px "Ma Shan Zheng",serif`; x.textBaseline = 'middle'; x.fillText(txt, 0, 3); x.restore(); };
    sealAt(W - 110, 112, 78, D.seal || '吞', 54);
    const d = new Date(); x.fillStyle = '#7a5a36'; x.font = '600 18px "Noto Serif SC",serif'; x.textAlign = 'left'; x.fillText(`${D.n} · ${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`, 60, H - 60);
    x.textAlign = 'right'; x.fillText('吞山海', W - 60, H - 60);
    return c;
  }
  function saveImg(c) {
    try { const a = document.createElement('a'); a.download = '吞山海-我的异兽图.png'; a.href = c.toDataURL('image/png'); document.body.appendChild(a); a.click(); a.remove(); } catch (e) { toast('存不了：长按图片存到相册。'); }
  }
  // 局中也能看：卷 → 异变 → 我的异兽图
  function scrollBox() {
    const c = beastScroll(false);
    const m = modal(`<h3>我的异兽图 <small>长按图片存到相册</small></h3><div class="sbody" style="text-align:center"><img class="won-img" style="max-height:58vh" src="${c.toDataURL('image/png')}" alt=""></div><div class="btns"><button class="pp s" id="sc-save">存图</button></div>`, { mid: 1 });
    $('#sc-save', m).onclick = () => saveImg(c);
  }

  // ---------- 通关 ----------
  function wonScreen() {
    const S = GAME.S, dif = S.diff | 0;
    const ms = S.stats.playMs; META.wins++; const bd = META.bestD || (META.bestD = {}); if (META.best && bd[0] == null) bd[0] = META.best;
    const nb = !bd[dif] || ms < bd[dif]; if (nb) bd[dif] = ms; if (!dif && (!META.best || ms < META.best)) META.best = ms;
    const clr = META.clr || (META.clr = {}); clr[S.P.form] = Math.max(clr[S.P.form] || 0, dif + 1);
    const rec = META.rec || (META.rec = {}), eat = S.stats.kills + S.stats.fry, nc = S.stats.maxCombo > (rec.combo || 0), ne = eat > (rec.eat || 0);
    if (nc) rec.combo = S.stats.maxCombo; if (ne) rec.eat = eat; saveMeta();
    LS.del('tsh_run');
    const c = beastScroll(true);
    const news = [nb && `${DIFFS[dif].n}最快`, ne && '吞得最多', nc && '最长连吞'].filter(Boolean);
    show('end', `<div class="endsc">
      <div style="flex:1;min-height:0;display:flex;align-items:center;justify-content:center;width:100%"><img class="won-img" id="w-img" src="${c.toDataURL('image/png')}" alt="我的异兽图"></div>
      <p style="margin:0;font:600 12.5px 'Noto Serif SC',serif;color:#e6d6b8;text-align:center">${news.length ? `<b style="color:#ffb04a">新纪录：${news.join('、')}</b> · ` : ''}长按图片存到相册，转给朋友看</p>
      <div style="width:100%;max-width:380px;display:grid;grid-template-columns:1fr 1.3fr auto;gap:8px;align-items:center"><button class="pp s" id="w-save">存图</button><button class="pp s" id="w-new">再吞一回</button><button class="wp" id="w-ti">返回</button></div>
    </div>`);
    $('#w-save').onclick = () => saveImg(c); $('#w-new').onclick = diffBox; $('#w-ti').onclick = titleScreen;
  }

  // ================= 图鉴 =================
  function codexScreen() {
    closeModal();
    const cell = (key, art, name, el, cnt, known) => `<button class="dc ${known ? '' : 'no'}" data-k="${key}">${el ? `<span class="ce" style="background:${EC[el]}"></span>` : ''}${cnt ? `<span class="ct">${cnt}</span>` : ''}${holder(art, 44, known ? null : { sil: [24, 18, 14] })}<b>${known ? name : '？？'}</b></button>`;
    const forms = Object.keys(FORMS).map(fid => { const cl = (META.clr || {})[fid]; return cell('f:' + fid, ART.formArt(fid), FORMS[fid].n, FORMS[fid].el, 0, META.forms[fid]).replace('</button>', cl ? `<i class="seal cs">${['通', '通', '险', '狱'][cl]}</i></button>` : '</button>'); }).join('');
    const bosses = Object.keys(BOSSES).map(k => { const B = BOSSES[k]; return cell('b:' + k, { spr: B.spr, tint: B.tint || null }, B.n, null, META.codex[B.id] || 0, META.codex[B.id]); }).join('');
    const monCell = k => { const sp = SPECIES[k]; return cell('s:' + k, { spr: sp.spr, tint: sp.ti || null }, sp.n, sp.el, META.codex[k] || 0, META.codex[k]); };
    const jd = jingDone();
    const mons = ['木', '火', '金', '水', '土'].map(el => { const [a, b] = jingProg(el), done = jd.includes(el); return `<div class="gh" style="font-size:16px">${PAINT.JING[el]} <small>${a}/${b}${done ? ` · <b style="color:#c0281a">通</b>：${JING_BONUS[el].d}` : ` · 收齐：${JING_BONUS[el].d}（以后每局都有）`}</small></div><div class="dbg">${Object.keys(SPECIES).filter(k => SPECIES[k].home === el).map(monCell).join('')}</div>`; }).join('')
      + `<div class="gh" style="font-size:16px">海经 <small>不在五藏山经里的</small></div><div class="dbg">${Object.keys(SPECIES).filter(k => !SPECIES[k].home).map(monCell).join('')}</div>`;
    const nF = Object.keys(META.forms).length, nS = Object.keys(SPECIES).filter(k => META.codex[k]).length;
    show('cx', `<div class="page"><h2>图鉴</h2><div class="sub">化成过的形态、吞过的东西。没见过的是黑影。</div>
      <div class="gh">化身 <small>${nF}/21</small></div><div class="dbg">${forms}</div>
      <div class="gh">霸主</div><div class="dbg">${bosses}</div>
      <div class="gh">山海图 <small>名山大川 ${Object.keys(META.marks || {}).length}/${Object.keys(MARKS).length} · 全图 ${Object.keys(META.atlas || {}).length}/5</small></div><div class="mkl">${[1, 2, 3, 4, 5].map(k => `<span class="${(META.atlas || {})[k] ? 'on' : ''}"><b>${STAGES[k - 1].name}</b>${Object.keys(MARKS).filter(id => MARKS[id].st === k).map(id => `<i class="${(META.marks || {})[id] ? 'on' : ''}">${(META.marks || {})[id] ? MARKS[id].n : '？？'}</i>`).join('')}</span>`).join('')}</div>
      <div class="gh">山海百物 <small>${nS}/${Object.keys(SPECIES).length} · 数字是吞过几只</small></div>${mons}
      </div><button class="wp back" id="cx-back">返回</button>`);
    $('#cx-back').onclick = () => { if (GAME.S && !GAME.S.won && hasRun()) { gameScreen(); } else titleScreen(); };
    document.querySelectorAll('.dc').forEach(b => b.onclick = () => codexCard(b.dataset.k));
  }
  function codexCard(key) {
    const [t, k] = key.split(':');
    let name, art, q, src, say, extra = '', known;
    if (t === 'f') { const f = FORMS[k], cl = (META.clr || {})[k]; known = META.forms[k]; name = f.n; art = ART.formArt(k); q = f.q; src = f.src; say = f.say; extra = (f.el ? `${elChip(f.el)} ${'一二三四五'[f.st - 1]}蜕的形态 · 天生「${f.skill ? SKILLS[f.skill].n : '无'}」` : '开局的样子') + (cl ? ` · <b style="color:#9a2a14">以它通关过（${DIFFS[cl - 1].n}）</b>` : ''); }
    else if (t === 'b') { const B = BOSSES[k]; known = META.codex[B.id]; name = B.n; art = { spr: B.spr, tint: B.tint || null }; q = B.q; src = B.src; say = B.say; extra = `${'一二三四五'[k - 1]}蜕的霸主 · 体型 ${B.s}`; }
    else { const sp = SPECIES[k]; known = META.codex[k]; name = sp.n; art = { spr: sp.spr }; q = sp.q; src = sp.src; say = sp.say; extra = sp.food ? `体型 ${sp.s[0]}–${sp.s[1]} · 成群出没，${sp.swim ? '只在水里，站在岸边就能吸上来' : sp.fly ? '会飞，水上也有' : '在地上跑'} · 碰到就吸进嘴里，不用打` : `体型 ${sp.s[0]}–${sp.s[1]} · ${sp.el ? '只在' + EL_SHAN[sp.el] + ' ' + elChip(sp.el) : '五方都有'}${sp.sk ? ` · 吞了能学「${SKILLS[sp.sk].n}」` : ''}`; }
    modal(`<div class="ic"><div class="pic">${holder(art, 64, known ? null : { sil: [24, 18, 14] })}</div><div><h3>${known ? esc(name) : '？？'}</h3><p style="margin:0">${known ? extra : '还没见过'}</p></div></div>
      ${known ? (q ? `<div class="q">${esc(q)}<small>${esc(src || '')}</small></div>` : say ? `<p>${esc(say)}</p>` : '') : ''}`, { mid: 1 });
  }

  // ---------- 存档：切到后台、关页面时存一下 ----------
  document.addEventListener('visibilitychange', () => { if (document.hidden && scr === 'game') saveRun(); });
  window.addEventListener('pagehide', () => { if (scr === 'game') saveRun(); });

  // 测试用：截图脚本从这里摆局面
  window.__sh = { inp: o => Object.assign(pendIn, o), aimNow: () => aim, draw: t => draw(t), dbg: () => ({ drawn, raf, bt: !!bt, bRaf, mask: !!document.querySelector('.mask'), scr, paused: scr === 'game' ? paused() : null }), GAME, gameScreen, titleScreen, codexScreen, evoBox, meBox, mapBox, offerBox, deadBox, wonScreen, infoBox, helpBox, tapAt, cam: () => cam(), TS: () => TS, hud, mks, buildTerrain, resize, fog, META, ceremony, stageCard, openBattle, closeBattle, go, SET, bcmd: c => bCmd.push(c), drawParts };

  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (scr === 'ti') drawTitle($('#tisc')); });
  titleScreen();
})();
