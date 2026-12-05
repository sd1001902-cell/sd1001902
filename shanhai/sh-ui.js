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
  const SET = Object.assign({ snd: 1, mus: 1, fast: 0 }, LS.get('tsh_set', {}));
  const META = Object.assign({ codex: {}, forms: {}, best: null, runs: 0, wins: 0, tips: {} }, LS.get('tsh_meta', {}));
  const saveSet = () => LS.set('tsh_set', SET), saveMeta = () => LS.set('tsh_meta', META);
  function saveRun() { if (GAME.S && !GAME.S.won) LS.put('tsh_run', GAME.dump()); }
  function hasRun() { const r = LS.raw('tsh_run'); if (!r) return false; try { const o = JSON.parse(r); return o && o.v === 1 && !o.won; } catch (e) { return false; } }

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
  function show(name, html) { scr = name; app.innerHTML = `<div class="scr ${name}">${html}</div>`; paintHolders(app); music(); }

  // ================= 标题页 =================
  function titleScreen() {
    const has = hasRun();
    const nForms = Object.keys(META.forms).length, nCodex = Object.keys(META.codex).length;
    show('ti', `
      <div class="ti-sc"><canvas class="px" id="tisc"></canvas>
        <div class="ti-plq"><b class="bf">吞山海</b><span>从一条小虫，吃成山海之主</span></div>
        <div class="ti-rec">
          ${META.best ? `<span class="tag">最快成山海之主 <b>${Math.round(META.best / 60000)}</b> 分钟</span>` : ''}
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
    const nb = $('#b-new'); if (nb) nb.onclick = () => { sfx('door'); startNew(); };
    const cb = $('#b-cont'); if (cb) cb.onclick = () => { sfx('door'); if (GAME.load(LS.raw('tsh_run'))) gameScreen(); else startNew(); };
    const n2 = $('#b-new2'); if (n2) n2.onclick = () => confirmBox('新开一局？', '现在这一局会丢掉。', '新开', () => startNew());
    const hb = $('#b-help'); if (hb) hb.onclick = helpBox;
    $('#b-codex').onclick = codexScreen;
  }
  // 标题页的场景：晨昏的天、远山、海、五只凶兽站在远处的山头上，近处一片叶子上一条小虫
  function drawTitle(c) {
    const r = c.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = Math.max(1, Math.round(r.width)), H = Math.max(1, Math.round(r.height));
    c.width = W * dpr; c.height = H * dpr; const x = c.getContext('2d'); x.scale(dpr, dpr); x.imageSmoothingEnabled = false;
    // 天
    const g = x.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#141826'); g.addColorStop(0.42, '#3a2a30'); g.addColorStop(0.62, '#8a4a2a'); g.addColorStop(0.7, '#c8763a'); g.addColorStop(1, '#2a1a12');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    // 太阳
    x.fillStyle = 'rgba(255,200,120,.18)'; x.beginPath(); x.arc(W * 0.7, H * 0.44, 60, 0, 7); x.fill();
    x.fillStyle = '#f4b060'; x.beginPath(); x.arc(W * 0.7, H * 0.44, 24, 0, 7); x.fill();
    // 星
    let s = 7; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    x.fillStyle = 'rgba(255,240,210,.7)'; for (let i = 0; i < 40; i++) x.fillRect(Math.round(rnd() * W), Math.round(rnd() * H * 0.35), 1, 1);
    // 山：三层，像素台阶
    const layer = (base, amp, col, seed, step) => {
      s = seed; x.fillStyle = col; let y = base; const pts = [];
      for (let px = 0; px <= W + step; px += step) { y = clamp(y + (rnd() - 0.5) * amp, base - amp * 2.6, base + amp * 0.6); pts.push([px, Math.round(y / 2) * 2]); }
      x.beginPath(); x.moveTo(0, H); for (const [px, py] of pts) { x.lineTo(px, py); x.lineTo(px + step, py); } x.lineTo(W, H); x.closePath(); x.fill();
      return pts;
    };
    const far = layer(H * 0.5, 22, '#4a3440', 3, 8);
    layer(H * 0.6, 26, '#2c2030', 11, 6);
    // 海
    const sea = H * 0.7; x.fillStyle = '#1a2a3a'; x.fillRect(0, sea, W, H - sea);
    x.fillStyle = 'rgba(255,190,120,.35)'; for (let i = 0; i < 24; i++) { const wy = sea + 4 + rnd() * (H - sea - 10), wx = rnd() * W; x.fillRect(Math.round(wx), Math.round(wy), 6 + Math.round(rnd() * 10), 1); }
    x.fillStyle = 'rgba(244,176,96,.5)'; for (let i = 0; i < 10; i++) x.fillRect(Math.round(W * 0.7 - 20 + rnd() * 40), Math.round(sea + 3 + i * 4), 6 + Math.round(rnd() * 8), 1);
    // 五只凶兽：远山头上的剪影
    const beasts = ['kui32', 'xingtian32', 'taotie32', 'xiangliu32', 'dijiang32'];
    beasts.forEach((b, i) => {
      const px = W * (0.1 + i * 0.2), idx = Math.min(far.length - 1, Math.round(px / 8)), py = far[idx][1];
      const sz = 34 + (i === 2 ? 10 : 0), cv = ART.get(b, null, { sil: [30, 20, 28] });
      if (cv) x.drawImage(cv, Math.round(px - sz / 2), Math.round(py - sz + 6), sz, sz);
    });
    // 近处：一片大叶子，上面一条小虫
    const ly = H * 0.86;
    x.fillStyle = '#1a3a1a'; x.beginPath(); x.ellipse(W * 0.3, ly, W * 0.34, 18, -0.08, 0, 7); x.fill();
    x.fillStyle = '#2e5a28'; x.beginPath(); x.ellipse(W * 0.3, ly - 3, W * 0.32, 14, -0.08, 0, 7); x.fill();
    x.strokeStyle = '#4a7a3a'; x.lineWidth = 2; x.beginPath(); x.moveTo(W * 0.02, ly + 4); x.lineTo(W * 0.6, ly - 8); x.stroke();
    const worm = ART.get('sh_chong'); if (worm) x.drawImage(worm, Math.round(W * 0.36), Math.round(ly - 44), 48, 48);
    // 草
    x.fillStyle = '#0f1a0e'; for (let i = 0; i < 60; i++) { const gx = rnd() * W, gh = 6 + rnd() * 16; x.fillRect(Math.round(gx), Math.round(H - gh), 2, Math.round(gh)); }
  }

  // ================= 开局 =================
  function startNew() {
    GAME.newRun();
    META.runs++; META.forms.chong = 1; saveMeta();
    LS.del('tsh_run'); saveRun();
    gameScreen(true);
  }

  // ================= 游戏页 =================
  let cv, ctx, W = 0, H = 0, DPR = 1, TS = 40, terr = null, fogc = null, anim = null, auto = null, aim = null, raf = 0;
  let lastAct = 0, toastT = 0, steps = 0, dangerSeen = new Set(), lastZone = '';
  function gameScreen(fresh) {
    show('game', `
      <header class="hud">
        <button class="mir" id="mir"><canvas class="px" id="mirc" width="64" height="64"></canvas><span class="seal stg" id="stg"></span></button>
        <div class="hm"><div class="hm1"><b id="fname"></b><span class="tx" id="tixing"></span></div>
          <div class="bar2" id="hpb"><i></i><span></span></div><div class="bar2 ex" id="exb"><i></i></div></div>
        <div class="ling"><div class="lr" id="lings"></div><div class="lean" id="lean"></div></div>
      </header>
      <div class="mapw" id="mapw"><canvas id="cv"></canvas><div class="fx" id="fx"></div><div class="toast"><div id="toast"></div></div><div id="evo"></div></div>
      <footer class="gbar"><div class="sks" id="sks"></div>
        <div class="sys"><button class="wp" id="b-rest">歇</button><button class="wp" id="b-map">图</button><button class="wp" id="b-menu">卷</button><button class="wp" id="b-help2">?</button></div>
      </footer>`);
    cv = $('#cv'); ctx = cv.getContext('2d');
    terr = null; anim = null; auto = null; aim = null; dangerSeen = new Set(); lastZone = '';
    resize(); buildTerrain(); hud(); bar(); draw(1);
    cv.addEventListener('pointerdown', pdown); cv.addEventListener('pointerup', pup);
    $('#mir').onclick = meBox;
    $('#b-rest').onclick = () => { if (auto && auto.k === 'rest') return stopAuto(); startAuto({ k: 'rest' }); };
    $('#b-map').onclick = mapBox;
    $('#b-menu').onclick = menuBox;
    $('#b-help2').onclick = helpBox;
    lastAct = Date.now();
    const S = GAME.S;
    if (fresh) setTimeout(() => { stageCard(S.stage, false); }, 50);
    else { if (S.dead) setTimeout(deadBox, 100); else if (S.offer) setTimeout(offerBox, 100); }
    zoneCheck(true);
    tip('start', '点地面就走过去；点一只比你小的东西，就去吃它。绿字的一口就能吞。');
  }
  function resize() {
    const w = $('#mapw'); if (!w || !cv) return;
    const r = w.getBoundingClientRect(); W = Math.round(r.width); H = Math.round(r.height);
    DPR = Math.min(2.5, window.devicePixelRatio || 1);
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); cv.style.width = W + 'px'; cv.style.height = H + 'px';
    TS = Math.floor(W / STAGES[GAME.S.stage - 1].cols);
  }
  window.addEventListener('resize', () => { if (scr === 'game') { resize(); draw(1); } else if (scr === 'ti') drawTitle($('#tisc')); });

  // ---------- 地形：整张图先画好一张大底图，之后只截一块贴上去 ----------
  const TT = 32;
  const hsh = (x, y, k) => { const v = Math.sin(x * 12.9898 + y * 78.233 + k * 37.719) * 43758.5453; return v - Math.floor(v); };
  function hex(c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }
  function buildTerrain() {
    const S = GAME.S, n = S.n, st = S.stage;
    const c = document.createElement('canvas'); c.width = c.height = n * TT; const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
    const zcol = {}; for (const e of EL) zcol[e] = hex(FLOOR[e]);
    // 地：每格的颜色取周围 5×5 的方位色平均，方位交界处是渐变的
    for (let ty = 0; ty < n; ty++) for (let tx = 0; tx < n; tx++) {
      let r = 0, g = 0, b = 0, k = 0;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const zc = zcol[GAME.zoneAt(clamp(tx + dx, 0, n - 1), clamp(ty + dy, 0, n - 1))]; r += zc[0]; g += zc[1]; b += zc[2]; k++; }
      const v = 0.93 + hsh(tx, ty, 1) * 0.14; r = r / k * v; g = g / k * v; b = b / k * v;
      x.fillStyle = `rgb(${r | 0},${g | 0},${b | 0})`; x.fillRect(tx * TT, ty * TT, TT, TT);
      const z = GAME.zoneAt(tx, ty);
      // 地面的小纹：草、碎石、裂纹、苔
      for (let i = 0; i < 7; i++) {
        const px = tx * TT + Math.floor(hsh(tx, ty, 10 + i) * 15) * 2, py = ty * TT + Math.floor(hsh(tx, ty, 30 + i) * 15) * 2, lt = hsh(tx, ty, 50 + i) < 0.5;
        x.fillStyle = lt ? `rgba(255,240,200,.07)` : `rgba(0,0,0,.14)`; x.fillRect(px, py, 2, 2);
      }
      if (z === '木' && hsh(tx, ty, 7) < 0.55) { x.fillStyle = 'rgba(120,200,90,.22)'; const px = tx * TT + 4 + Math.floor(hsh(tx, ty, 8) * 10) * 2, py = ty * TT + 10 + Math.floor(hsh(tx, ty, 9) * 6) * 2; x.fillRect(px, py, 2, 6); x.fillRect(px + 4, py + 2, 2, 4); }
      if (z === '金' && hsh(tx, ty, 7) < 0.4) { x.fillStyle = 'rgba(255,250,220,.16)'; x.fillRect(tx * TT + 6 + Math.floor(hsh(tx, ty, 8) * 8) * 2, ty * TT + 8 + Math.floor(hsh(tx, ty, 9) * 8) * 2, 4, 2); }
      if (z === '火' && hsh(tx, ty, 7) < 0.25) { x.fillStyle = 'rgba(255,120,60,.18)'; const px = tx * TT + 4 + Math.floor(hsh(tx, ty, 8) * 8) * 2, py = ty * TT + 6 + Math.floor(hsh(tx, ty, 9) * 8) * 2; x.fillRect(px, py, 6, 2); x.fillRect(px + 6, py + 2, 4, 2); }
      if (z === '水' && hsh(tx, ty, 7) < 0.3) { x.fillStyle = 'rgba(140,190,255,.12)'; x.fillRect(tx * TT + 4 + Math.floor(hsh(tx, ty, 8) * 8) * 2, ty * TT + 8 + Math.floor(hsh(tx, ty, 9) * 8) * 2, 8, 2); }
    }
    // 水、灵泉、巢、障碍
    const tl = (tx, ty) => GAME.tile(tx, ty);
    for (let ty = 0; ty < n; ty++) for (let tx = 0; tx < n; tx++) {
      const t = tl(tx, ty), X = tx * TT, Y = ty * TT;
      if (t === GAME.T_WATER || t === GAME.T_SPRING) {
        const deep = st === 5 && Math.min(tx, ty, n - 1 - tx, n - 1 - ty) < 2;
        x.fillStyle = t === GAME.T_SPRING ? '#2a7a8a' : deep ? '#16324a' : '#1f4664'; x.fillRect(X, Y, TT, TT);
        // 岸：上边是陆地就画一道亮边
        if (tl(tx, ty - 1) !== GAME.T_WATER && tl(tx, ty - 1) !== GAME.T_SPRING) { x.fillStyle = 'rgba(200,230,255,.35)'; x.fillRect(X, Y, TT, 2); }
        if (tl(tx, ty + 1) !== GAME.T_WATER && tl(tx, ty + 1) !== GAME.T_SPRING) { x.fillStyle = 'rgba(0,0,0,.3)'; x.fillRect(X, Y + TT - 4, TT, 4); }
        x.fillStyle = 'rgba(170,210,255,.28)';
        for (let i = 0; i < 2; i++) x.fillRect(X + 4 + Math.floor(hsh(tx, ty, 60 + i) * 8) * 2, Y + 6 + Math.floor(hsh(tx, ty, 70 + i) * 10) * 2, 8, 2);
        if (t === GAME.T_SPRING) {
          x.fillStyle = 'rgba(160,255,240,.35)'; x.beginPath(); x.ellipse(X + TT / 2, Y + TT / 2 + 2, 12, 8, 0, 0, 7); x.fill();
          const sp = ART.get('sh_spark'); if (sp) x.drawImage(sp, X + 8, Y + 2, 16, 16);
        }
      }
      if (t === GAME.T_NEST) { const co = ART.get('cocoon'); x.fillStyle = 'rgba(0,0,0,.3)'; x.beginPath(); x.ellipse(X + TT / 2, Y + TT - 5, 9, 3, 0, 0, 7); x.fill(); if (co) x.drawImage(co, X + 6, Y + 2, 20, 26); }
    }
    // 障碍按从上到下画，下面的挡住上面的
    for (let ty = 0; ty < n; ty++) for (let tx = 0; tx < n; tx++) {
      if (tl(tx, ty) !== GAME.T_WALL) continue;
      const X = tx * TT, Y = ty * TT, list = TERRAIN[st][GAME.zoneAt(tx, ty)], name = list[S.deco[GAME.idx(tx, ty)] % list.length];
      const edge = Math.min(tx, ty, n - 1 - tx, n - 1 - ty) === 0;
      x.fillStyle = 'rgba(0,0,0,.32)'; x.beginPath(); x.ellipse(X + TT / 2, Y + TT - 4, 12, 4, 0, 0, 7); x.fill();
      const sp = ART.get(edge ? (st >= 4 ? 'mound' : 'rock') : name); if (!sp) continue;
      const big = name === 'pine' || name === 'deadtree' || name === 'mound' ? 1.15 : 1;
      const sz = Math.round(TT * big); x.drawImage(sp, X + (TT - sz) / 2, Y + TT - sz, sz, sz);
    }
    terr = c;
    fogc = document.createElement('canvas'); fogc.width = n; fogc.height = n;
    fog();
  }
  function fog() {
    const S = GAME.S, n = S.n, x = fogc.getContext('2d'), d = x.createImageData(n, n), r = GAME.sight();
    for (let ty = 0; ty < n; ty++) for (let tx = 0; tx < n; tx++) {
      const i = (ty * n + tx) * 4, seen = S.seen[ty * n + tx], dist = Math.hypot(tx - S.P.x, ty - S.P.y);
      d.data[i] = 11; d.data[i + 1] = 9; d.data[i + 2] = 8;
      d.data[i + 3] = !seen ? 255 : dist <= r + 0.5 ? 0 : 150;
    }
    x.putImageData(d, 0, 0);
  }

  // ---------- 画一帧 ----------
  const ease = a => 1 - Math.pow(1 - a, 2);
  function camAt(a) {
    const S = GAME.S, P = S.P;
    let cx = P.x, cy = P.y;
    if (anim && a < 1) { cx = anim.cam[0] + (P.x - anim.cam[0]) * ease(a); cy = anim.cam[1] + (P.y - anim.cam[1]) * ease(a); }
    // 镜头别出图
    const vw = W / TS, vh = H / TS, n = S.n;
    cx = clamp(cx + 0.5, vw / 2, Math.max(vw / 2, n - vw / 2)) - 0.5;
    cy = clamp(cy + 0.5, vh / 2, Math.max(vh / 2, n - vh / 2)) - 0.5;
    return [cx, cy];
  }
  function posOf(id, x, y, a) {
    if (anim && a < 1) { const f = anim.from.get(id); if (f && (f[0] !== x || f[1] !== y)) { const e = ease(a); return [f[0] + (x - f[0]) * e, f[1] + (y - f[1]) * e]; } }
    return [x, y];
  }
  function visScale(m) {
    const P = GAME.S.P;
    if (m.boss === 2) return 1.45;
    if (m.boss === 1) return (BOSSES[m.bst].big || 1.4);
    const r = m.s / Math.max(1, P.lv);
    return clamp(Math.pow(r, 0.55), 0.42, 1.45);
  }
  function badgeCol(m) {
    const r = GAME.relOf(m);
    if (m.boss) return ['#d9b866', '#2a1608'];
    if (GAME.gulpable(m)) return ['#2f7a34', '#eaffde'];
    if (r < 0) return ['#5a4e3c', '#f2e6cc'];
    if (r < 3) return ['#b07a1a', '#fff4d8'];
    return ['#b9321f', '#fff0e8'];
  }
  function drawSpr(art, face, cx, by, sz, alpha, flash) {
    const flip = (face > 0) !== ART.faceR(art.spr);
    const c = ART.get(art.spr, art.tint, { flip }); if (!c) return;
    ctx.globalAlpha = alpha == null ? 1 : alpha;
    ctx.drawImage(c, Math.round(cx - sz / 2), Math.round(by - sz), Math.round(sz), Math.round(sz));
    if (flash) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.55 * flash; ctx.drawImage(c, Math.round(cx - sz / 2), Math.round(by - sz), Math.round(sz), Math.round(sz)); ctx.globalCompositeOperation = 'source-over'; }
    ctx.globalAlpha = 1;
  }
  function draw(a) {
    const S = GAME.S; if (!S || !ctx) return;
    const P = S.P, n = S.n;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.fillStyle = '#0b0908'; ctx.fillRect(0, 0, W, H);
    const [cx, cy] = camAt(a);
    const ox = W / 2 - (cx + 0.5) * TS, oy = H / 2 - (cy + 0.5) * TS;
    // 地形：只截看得见的那一块
    ctx.imageSmoothingEnabled = false;
    const x0 = Math.max(0, Math.floor(-ox / TS) - 1), y0 = Math.max(0, Math.floor(-oy / TS) - 1);
    const x1 = Math.min(n, Math.ceil((W - ox) / TS) + 1), y1 = Math.min(n, Math.ceil((H - oy) / TS) + 1);
    if (terr) ctx.drawImage(terr, x0 * TT, y0 * TT, (x1 - x0) * TT, (y1 - y0) * TT, ox + x0 * TS, oy + y0 * TS, (x1 - x0) * TS, (y1 - y0) * TS);
    // 灵泉干了
    for (const sp of S.springs) if (sp.cd > 0 && GAME.visible(sp.x, sp.y)) { ctx.fillStyle = 'rgba(40,30,20,.55)'; ctx.fillRect(ox + sp.x * TS, oy + sp.y * TS, TS, TS); }
    // 灵果
    const guo = ART.get('sh_guo');
    for (const it of S.items) if (S.seen[GAME.idx(it.x, it.y)] && GAME.visible(it.x, it.y)) {
      const X = ox + it.x * TS, Y = oy + it.y * TS;
      ctx.fillStyle = EC2[it.el]; ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.ellipse(X + TS / 2, Y + TS * 0.78, TS * 0.28, TS * 0.1, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
      if (guo) ctx.drawImage(guo, Math.round(X + TS * 0.18), Math.round(Y + TS * 0.12), Math.round(TS * 0.64), Math.round(TS * 0.64));
    }
    // 雾（平滑放大，边是虚的）
    ctx.imageSmoothingEnabled = true;
    if (fogc) ctx.drawImage(fogc, 0, 0, n, n, ox, oy, n * TS, n * TS);
    ctx.imageSmoothingEnabled = false;
    // 记得的霸主
    if (S.bossSeen && !S.bossDone && S.bossAt && !GAME.visible(S.bossAt.x, S.bossAt.y)) markCrown(ox + S.bossAt.x * TS, oy + S.bossAt.y * TS, '霸');
    if (S.stage === 5) for (const m of S.mons) if (m.boss === 2 && !GAME.visible(m.x, m.y)) markCrown(ox + m.home.x * TS, oy + m.home.y * TS, '凶');
    // 妖物、你：按 y 排序
    const ents = [];
    for (const m of S.mons) { if (m.hp <= 0 || !GAME.visible(m.x, m.y)) continue; const [px, py] = posOf(m.id, m.x, m.y, a); ents.push({ m, px, py }); }
    const [ppx, ppy] = posOf(0, P.x, P.y, a);
    ents.push({ me: 1, px: ppx, py: ppy });
    if (anim && a < 1) for (const gh of anim.ghosts) ents.push({ gh, px: gh.x, py: gh.y });
    ents.sort((p, q) => p.py - q.py);
    const fl = anim && a < 1 ? (1 - a) : 0;
    for (const e of ents) {
      let X = ox + e.px * TS + TS / 2, BY = oy + e.py * TS + TS - 2;
      if (e.me) {
        const f = GAME.form(), lg = anim && a < 1 ? anim.lunge.get(0) : null;
        if (lg) { const k = Math.sin(Math.PI * a) * 0.3; X += lg[0] * k * TS; BY += lg[1] * k * TS; }
        ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.ellipse(X, BY - 1, TS * 0.36, TS * 0.11, 0, 0, 7); ctx.fill();
        ctx.strokeStyle = 'rgba(240,212,138,.85)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(X, BY - 1, TS * 0.4, TS * 0.13, 0, 0, 7); ctx.stroke();
        const hit = anim && a < 1 && anim.flash.has(0) ? fl : 0;
        drawSpr(ART.formArt(P.form), P.face, X, BY, TS * 1.02 * (f.big || 1), P.hid > 0 ? 0.45 : 1, hit);
        continue;
      }
      if (e.gh) {   // 被吞掉的：缩小、往你嘴里飞
        const k = ease(a), gx = ox + (e.gh.x + (ppx - e.gh.x) * k) * TS + TS / 2, gy = oy + (e.gh.y + (ppy - e.gh.y) * k) * TS + TS - 2;
        drawSpr(e.gh.art, e.gh.face, gx, gy, e.gh.sz * (1 - k * 0.85), 1 - k * 0.6, 0.6);
        continue;
      }
      const m = e.m, art = ART.monArt(m), sz = TS * visScale(m);
      const lg = anim && a < 1 ? anim.lunge.get(m.id) : null;
      if (lg) { const k = Math.sin(Math.PI * a) * 0.3; X += lg[0] * k * TS; BY += lg[1] * k * TS; }
      ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(X, BY - 1, sz * 0.34, sz * 0.1, 0, 0, 7); ctx.fill();
      const hit = anim && a < 1 && anim.flash.has(m.id) ? fl : 0;
      const alpha = m.st.conf > 0 ? 0.75 : 1;
      drawSpr(art, m.face, X, BY, sz, alpha, hit);
      // 角标：体型（格子左上角里面），五行（右上角里面）
      const TX = ox + e.px * TS, TY = oy + e.py * TS, [bg, fg] = badgeCol(m);
      const txt = String(m.s), bw = Math.max(15, 6 + txt.length * 6.5), bh = 13;
      ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(TX + 2, TY + 2, bw + 1, bh + 1);
      ctx.fillStyle = bg; ctx.fillRect(TX + 1, TY + 1, bw, bh);
      ctx.fillStyle = fg; ctx.font = '700 10.5px "Noto Sans SC",sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(txt, TX + 1 + bw / 2, TY + 1 + bh / 2 + 0.5);
      ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(TX + TS - 6, TY + 6, 4, 0, 7); ctx.fill();
      ctx.fillStyle = EC2[m.el]; ctx.beginPath(); ctx.arc(TX + TS - 6, TY + 6, 3, 0, 7); ctx.fill();
      if (m.boss) { ctx.fillStyle = '#b9321f'; ctx.fillRect(TX + 1, TY + bh + 2, 13, 13); ctx.fillStyle = '#ffe9c9'; ctx.font = '400 11px "Ma Shan Zheng",serif'; ctx.fillText(m.boss === 2 ? '凶' : '霸', TX + 7.5, TY + bh + 9); }
      if (m.st.stun > 0 || m.st.bind > 0) { ctx.fillStyle = '#f0d48a'; ctx.font = '700 10px "Noto Sans SC"'; ctx.fillText(m.st.bind > 0 ? '缚' : '晕', TX + TS / 2, TY + 4); }
      if (auto && auto.k === 'hunt' && auto.id === m.id) huntMark(TX, TY);
    }
    // 瞄准：能打的目标框出来
    if (aim) for (const id of aim.ids) { const m = S.mons.find(q => q.id === id); if (!m) continue; const TX = ox + m.x * TS, TY = oy + m.y * TS; ctx.strokeStyle = '#f0d48a'; ctx.lineWidth = 2; ctx.setLineDash([4, 3]); ctx.strokeRect(TX + 2, TY + 2, TS - 4, TS - 4); ctx.setLineDash([]); }
    // 走路的目的地
    if (auto && auto.k === 'walk') { const X = ox + auto.x * TS + TS / 2, Y = oy + auto.y * TS + TS / 2; ctx.strokeStyle = 'rgba(240,212,138,.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X - 5, Y - 5); ctx.lineTo(X + 5, Y + 5); ctx.moveTo(X + 5, Y - 5); ctx.lineTo(X - 5, Y + 5); ctx.stroke(); }
    // 本事的光：火线、水线、一圈
    if (anim && a < 1 && anim.fx) {
      for (const f of anim.fx) {
        const k = Math.sin(Math.PI * Math.min(1, a * 1.3));
        if (f.line) { const X0 = ox + ppx * TS + TS / 2, Y0 = oy + ppy * TS + TS / 2, X1 = ox + f.tx * TS + TS / 2, Y1 = oy + f.ty * TS + TS / 2; ctx.strokeStyle = f.col; ctx.globalAlpha = k; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(X0, Y0); ctx.lineTo(X1, Y1); ctx.stroke(); ctx.lineWidth = 2; ctx.strokeStyle = '#fff8e0'; ctx.stroke(); ctx.globalAlpha = 1; }
        if (f.ring) { ctx.strokeStyle = f.col; ctx.globalAlpha = 1 - a; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(ox + ppx * TS + TS / 2, oy + ppy * TS + TS / 2, (0.5 + f.ring * a) * TS, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; }
      }
    }
  }
  const EC2 = { 金: '#e8d27a', 木: '#6cc86f', 水: '#58a6e8', 火: '#ee6a3c', 土: '#cf9d55' };
  function markCrown(X, Y, ch) {
    ctx.fillStyle = 'rgba(185,50,31,.9)'; ctx.fillRect(X + TS / 2 - 8, Y + TS / 2 - 8, 16, 16);
    ctx.fillStyle = '#ffe9c9'; ctx.font = '400 13px "Ma Shan Zheng",serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ch, X + TS / 2, Y + TS / 2 + 1);
  }
  function huntMark(TX, TY) {
    ctx.strokeStyle = '#ff5a3a'; ctx.lineWidth = 2; const L = 6;
    for (const [sx, sy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
      const X = TX + (sx ? TS - 2 : 2), Y = TY + (sy ? TS - 2 : 2), dx = sx ? -1 : 1, dy = sy ? -1 : 1;
      ctx.beginPath(); ctx.moveTo(X, Y + dy * L); ctx.lineTo(X, Y); ctx.lineTo(X + dx * L, Y); ctx.stroke();
    }
  }
  function loop() {
    raf = 0; if (!anim) return;
    const a = Math.min(1, (performance.now() - anim.t0) / anim.dur);
    draw(a);
    if (a < 1) raf = requestAnimationFrame(loop);
    else { anim = null; afterAnim(); }
  }

  // ---------- 一步 ----------
  function tileXY(cx_, cy_) {
    const [cx, cy] = camAt(1), ox = W / 2 - (cx + 0.5) * TS, oy = H / 2 - (cy + 0.5) * TS;
    return [Math.floor((cx_ - ox) / TS), Math.floor((cy_ - oy) / TS)];
  }
  function screenOf(tx, ty) { const [cx, cy] = camAt(1), ox = W / 2 - (cx + 0.5) * TS, oy = H / 2 - (cy + 0.5) * TS; return [ox + tx * TS + TS / 2, oy + ty * TS + TS / 2]; }
  let pendingModal = null;
  function doStep(act) {
    const S = GAME.S; if (!S || S.dead || S.won || anim) return false;
    const now = Date.now(); S.stats.playMs += Math.min(now - lastAct, 30000); lastAct = now;
    const from = new Map(); from.set(0, [S.P.x, S.P.y]); for (const m of S.mons) from.set(m.id, [m.x, m.y]);
    const before = new Map(S.mons.map(m => [m.id, m]));
    const lv0 = S.P.lv, form0 = S.P.form;
    const evs = GAME.step(act);
    if (!evs.length) return false;
    anim = { t0: performance.now(), dur: SET.fast ? 80 : 150, from, cam: [from.get(0)[0], from.get(0)[1]], lunge: new Map(), flash: new Set(), ghosts: [], fx: [] };
    handle(evs, before);
    fog(); hud(); bar();
    if (S.P.lv !== lv0 || S.P.form !== form0) mirror();
    steps++; if (steps % 4 === 0) saveRun();
    if (!raf) raf = requestAnimationFrame(loop);
    return true;
  }
  function num(tx, ty, txt, cls, dy) {
    const fx = $('#fx'); if (!fx) return; const [X, Y] = screenOf(tx, ty);
    const d = document.createElement('div'); d.className = 'num ' + (cls || ''); d.textContent = txt; d.style.left = X + 'px'; d.style.top = (Y - TS * 0.35 + (dy || 0)) + 'px';
    fx.appendChild(d); setTimeout(() => d.remove(), 850);
  }
  const SK_SND = { tuhuo: 'fire', shuijian: 'cold', tusi: 'rustle', pu: 'whoosh', chong: 'thud', hou: 'boss', yin: 'magic', leigu: 'gong', hundun: 'magic', tuntian: 'crunch' };
  const SK_COL = { tuhuo: '#ff7a3a', shuijian: '#7ac8ff', tusi: '#f0ead8' };
  function handle(evs, before) {
    const S = GAME.S, P = S.P;
    let stepSnd = false;
    for (const e of evs) {
      switch (e.t) {
        case 'move': if (e.who === 0) { stepSnd = true; if (e.dash) anim.fx.push({ ring: 0.6, col: '#f0d48a' }); } break;
        case 'hit': {
          anim.flash.add(e.id);
          if (e.by === 'bite') { const pf = anim.from.get(0); if (pf) anim.lunge.set(0, [Math.sign(e.x - pf[0]), Math.sign(e.y - pf[1])]); }
          num(e.x, e.y, (e.ke > 0 ? '克 ' : '') + e.d, e.crit ? 'crit' : e.by === 'burn' ? 'me' : e.by === 'poison' ? 'heal' : '');
          if (e.by === 'bite' || e.by === 'skill') sfx(e.crit ? 'crit' : 'hit');
          break;
        }
        case 'bit': {
          anim.flash.add(0);
          if (e.id) { const m = before.get(e.id) || S.mons.find(q => q.id === e.id); if (m) anim.lunge.set(e.id, [Math.sign(P.x - m.x), Math.sign(P.y - m.y)]); }
          num(P.x, P.y, '-' + e.d, e.poison ? 'heal' : 'me', 8); if (!e.poison) sfx('hurt');
          break;
        }
        case 'eat': {
          const m = before.get(e.id);
          if (m) anim.ghosts.push({ art: ART.monArt(m), face: m.face, x: m.x, y: m.y, sz: TS * visScale(m) });
          if (e.how === 'gulp') num(e.x, e.y, '吞', 'big');
          num(P.x, P.y, `+${e.ling}${e.el}`, 'ling', -14);
          sfx('crunch');
          const key = e.boss === 2 ? m && m.sp : e.boss === 1 ? BOSSES[m ? m.bst : S.stage].id : m && m.sp;
          if (key) { META.codex[key] = (META.codex[key] || 0) + 1; }
          if (e.boss === 1) { toast(`吞下了霸主「${e.name}」！`); sfx('legend'); }
          else if (e.boss === 2) { toast(`吞下了${e.name}！还剩 ${S.greatLeft.length} 只。`); sfx('legend'); }
          else if (!toastBusy()) toast(`吞下 ${e.name} · ${e.el}灵 +${e.ling}`);
          if (auto && auto.k === 'hunt' && auto.id === e.id) auto = null;
          break;
        }
        case 'item': num(e.x, e.y, '+灵果', 'heal'); sfx('heal'); tip('guo', '灵果：回一点血，加一点灵（看它长在哪一方）。'); break;
        case 'spring': sfx('heal'); break;
        case 'lvl': num(P.x, P.y, '体型 ' + e.lv, 'ex', -24); sfx('level'); break;
        case 'skill': toast(e.up ? `「${SKILLS[e.id].n}」长到${LVN[e.lv]}重` : `${e.from ? '吞下' + e.from + '，' : ''}悟出「${SKILLS[e.id].n}」`); sfx('rare'); break;
        case 'offer': pendingModal = offerBox; break;
        case 'ready': stopAuto(); sfx('gong'); toast('体型到顶了——可以蜕变了。点下面的「蜕变」。'); tip('ready', '蜕变时，按这一蜕吃得最多的两行灵来选形态。不急着蜕也行：接着吃，把灵往想要的那一行上攒。'); break;
        case 'cast': {
          sfx(SK_SND[e.id] || 'magic');
          if (e.tx != null && SK_COL[e.id]) anim.fx.push({ line: 1, tx: e.tx, ty: e.ty, col: SK_COL[e.id] });
          break;
        }
        case 'aoe': anim.fx.push({ ring: e.r, col: '#f0d48a' }); break;
        case 'msg': toast(e.s, true); break;
        case 'revive': sfx('holy'); break;
        case 'dead': stopAuto(); pendingModal = deadBox; sfx('lose'); break;
        case 'won': stopAuto(); pendingModal = wonScreen; sfx('win'); break;
      }
    }
    if (stepSnd && steps % 2 === 0) sfx('step');
  }
  function afterAnim() {
    draw(1);
    if (pendingModal) { const f = pendingModal; pendingModal = null; stopAuto(); f(); return; }
    zoneCheck(false);
    dangerCheck();
    if (auto) setTimeout(tick, SET.fast ? 0 : 20);
  }

  // ---------- 自动：走过去 / 盯着一只吃 / 歇着 ----------
  function startAuto(a) { auto = a; aim = null; bar(); draw(1); if (!anim) tick(); }
  function stopAuto(msg) { if (auto) { auto = null; if (msg) toast(msg, true); bar(); draw(1); } }
  function tick() {
    const S = GAME.S; if (!auto || anim || !S || S.dead || document.querySelector('.mask')) return;
    const P = S.P, ps = GAME.pstat();
    if (auto.k === 'rest') {
      if (P.hp >= ps.hp) return stopAuto('气血满了。');
      // 会追过来的（凶的、惹毛了的）离得近，或者已经贴着咬你的：不歇了。头一下照歇
      const t = S.mons.find(m => GAME.visible(m.x, m.y) && GAME.isHostile(m) && (GAME.cheb(m, P) === 1 || ((m.beh === 'hunt' || m.ang > 0) && GAME.cheb(m, P) <= 4)));
      if (t && auto.n) return stopAuto(`${GAME.mname(t)}过来了，不歇了。`);
      auto.n = (auto.n || 0) + 1;
      if (!doStep({ t: 'rest' })) stopAuto(); return;
    }
    if (auto.k === 'walk') {
      if (P.x === auto.x && P.y === auto.y) return stopAuto();
      const st = GAME.nextStep(auto.x, auto.y);
      if (!st) return stopAuto('那边走不过去。');
      if (!st[0] && !st[1]) { auto.w = (auto.w || 0) + 1; if (auto.w > 3) return stopAuto('路被堵住了。'); if (!doStep({ t: 'rest' })) stopAuto(); return; }
      if (!doStep({ t: 'move', dx: st[0], dy: st[1] })) stopAuto();
      return;
    }
    if (auto.k === 'hunt') {
      const m = S.mons.find(q => q.id === auto.id && q.hp > 0);
      if (!m || !GAME.visible(m.x, m.y)) return stopAuto('跟丢了。');
      // 贴着的照咬；血少了只是不再追远处的
      if (GAME.cheb(m, P) === 1) { if (!doStep({ t: 'move', dx: m.x - P.x, dy: m.y - P.y })) stopAuto(); return; }
      if (P.hp < ps.hp * 0.3 && !GAME.gulpable(m) && !auto.force && auto.n) return stopAuto('气血不到三成，不追了。点「歇」回血，或者先躲开。');
      auto.n = (auto.n || 0) + 1;
      const st = GAME.nextStep(m.x, m.y);
      if (!st) return stopAuto('够不着它。');
      if (!st[0] && !st[1]) { auto.w = (auto.w || 0) + 1; if (auto.w > 3) return stopAuto('路被堵住了，够不着它。'); if (!doStep({ t: 'rest' })) stopAuto(); return; }
      if (!doStep({ t: 'move', dx: st[0], dy: st[1] })) stopAuto();
    }
  }
  // 新看见一只会咬你的大家伙：停下，头上冒个「！」
  function dangerCheck() {
    const S = GAME.S, P = S.P;
    for (const m of S.mons) {
      if (m.hp <= 0 || !GAME.visible(m.x, m.y)) continue;
      if (m.boss === 1 && !S.bossSeen) { S.bossSeen = 1; toast(`这一方的霸主「${GAME.mname(m)}」在这儿。体型 ${m.s}，吞了它能挑一样本事。`, true); tip('boss', '霸主守着自己的巢，你不靠近它不追你。吞了它：一大口体型经验，再挑一样本事。'); }
      const r = GAME.relOf(m), bad = (m.boss && GAME.cheb(m, P) <= 3) || (GAME.isHostile(m) && r >= 2);
      if (!bad || dangerSeen.has(m.id)) continue;
      dangerSeen.add(m.id);
      num(m.x, m.y, '！', 'crit', -20);
      if (auto && !(auto.k === 'hunt' && auto.id === m.id)) { auto = null; bar(); }
      toast(`${GAME.mname(m)}（体型 ${m.s}）盯上你了，比你大 ${r}，小心。`, true);
      tip('red', '红字的比你大。躲着走，或者先用本事。点它能看详细。');
      draw(1);
      break;
    }
  }
  function zoneCheck(first) {
    const S = GAME.S, z = GAME.zoneAt(S.P.x, S.P.y), key = S.stage + z;
    if (key === lastZone) return; lastZone = key;
    if (first && z === '土') return;
    const w = $('#mapw'); if (!w) return;
    const d = document.createElement('div'); d.className = 'zone'; d.innerHTML = `${EL_SHAN[z]}<i>${z}气</i>`;
    w.appendChild(d); setTimeout(() => d.remove(), 2700);
  }

  // ---------- 点地图 ----------
  let pd = null;
  function pdown(e) { pd = { x: e.clientX, y: e.clientY, t: Date.now() }; }
  function pup(e) {
    if (!pd || Math.hypot(e.clientX - pd.x, e.clientY - pd.y) > 14) { pd = null; return; }
    pd = null;
    const r = cv.getBoundingClientRect(), [tx, ty] = tileXY(e.clientX - r.left, e.clientY - r.top);
    tapTile(tx, ty);
  }
  function tapTile(tx, ty) {
    const S = GAME.S, P = S.P; if (!S || S.dead || anim) return;
    if (aim) {
      const m = S.mons.find(q => q.x === tx && q.y === ty && aim.ids.includes(q.id));
      const id = aim.id; aim = null; bar();
      if (m) { doStep({ t: 'skill', id, target: m.id }); return; }
      draw(1); return;
    }
    if (tx === P.x && ty === P.y) { if (auto) return stopAuto(); doStep({ t: 'rest' }); return; }
    const m = GAME.monAt(tx, ty);
    if (m && GAME.visible(m.x, m.y)) {
      if (auto && auto.k === 'hunt' && auto.id === m.id) return infoBox(m);
      if (m.boss || GAME.relOf(m) >= 3) return infoBox(m);
      const r = GAME.relOf(m);
      toast(`去吃 ${GAME.mname(m)}（体型 ${m.s}${GAME.gulpable(m) ? '，一口就能吞' : r >= 0 ? '，和你差不多' : ''}）`);
      startAuto({ k: 'hunt', id: m.id }); return;
    }
    if (tx < 0 || ty < 0 || tx >= S.n || ty >= S.n) return;
    startAuto({ k: 'walk', x: tx, y: ty });
  }

  // ---------- 上面：铜镜、气血、灵 ----------
  function mirror() {
    const c = $('#mirc'); if (!c) return; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.clearRect(0, 0, 64, 64);
    const a = ART.formArt(GAME.S.P.form), src = ART.get(a.spr, a.tint, { flip: !ART.faceR(a.spr) }); if (src) x.drawImage(src, 0, 0, 64, 64);
  }
  function hud() {
    const S = GAME.S, P = S.P, ps = GAME.pstat(), f = GAME.form(), st = STAGES[S.stage - 1];
    $('#fname').textContent = f.n;
    $('#stg').textContent = '一二三四五'[S.stage - 1];
    $('#tixing').innerHTML = `<i>体型</i>${P.lv}`;
    const hp = Math.max(0, Math.round(P.hp));
    $('#hpb i').style.width = clamp(hp / ps.hp * 100, 0, 100) + '%';
    $('#hpb span').textContent = `气血 ${hp} / ${ps.hp}`;
    const need = GAME.needOf(P.lv), cap = P.lv >= st.lv[1];
    $('#exb i').style.width = (cap ? 100 : clamp(P.exp / need * 100, 0, 100)) + '%';
    // 五行
    const top = EL.slice().sort((a, b) => P.ling[b] - P.ling[a] || EL.indexOf(a) - EL.indexOf(b));
    $('#lings').innerHTML = EL.map(e => `<div class="lg ${e === top[0] && P.ling[e] > 0 ? 'top' : ''} ${P.ling[e] === 0 ? 'lo' : ''}"><b style="background:${EC[e]}">${e}</b><span>${P.ling[e]}</span></div>`).join('');
    let lean = '';
    if (S.stage < 5) { const o = GAME.evoOptions(); lean = o.length ? `将化 <b>${FORMS[o[0]].n}</b> 或 <b>${FORMS[o[1]].n}</b>` : ''; }
    else lean = `凶兽还剩 <b>${(S.greatLeft || []).length}</b> 只`;
    $('#lean').innerHTML = lean;
    if (!$('#mirc').dataset.f || $('#mirc').dataset.f !== P.form) { mirror(); $('#mirc').dataset.f = P.form; }
    // 蜕变按钮
    const ev = $('#evo');
    if (S.ready && !ev.firstChild) { ev.innerHTML = `<button class="pp evo" id="b-evo">蜕变<span class="seal">蜕</span></button>`; $('#b-evo').onclick = evoBox; }
    else if (!S.ready && ev.firstChild) ev.innerHTML = '';
  }
  // ---------- 下面：本事木牌 ----------
  function bar() {
    const S = GAME.S, P = S.P, box = $('#sks'); if (!box) return;
    let h = '';
    for (let i = 0; i < SKILL_SLOTS; i++) {
      const k = P.sk[i];
      if (!k) { h += `<button class="sk empty" disabled><b>空</b></button>`; continue; }
      const d = SKILLS[k.id], act = d.t === 'act';
      h += `<button class="sk ${act ? '' : 'pas'} ${act && k.cd > 0 ? 'cd' : ''} ${aim && aim.id === k.id ? 'aim' : ''}" data-i="${i}" data-cd="${k.cd}">
        <span class="el" style="background:${EC[d.el]}"></span><span class="lv">${LVN[k.lv]}</span><img class="spr" src="${skIcon(k.id)}" alt=""><b>${d.n}</b></button>`;
    }
    box.innerHTML = h;
    box.querySelectorAll('.sk[data-i]').forEach(b => b.onclick = () => skillTap(+b.dataset.i));
    const rb = $('#b-rest'); if (rb) rb.classList.toggle('on', !!(auto && auto.k === 'rest'));
  }
  function skillTap(i) {
    const S = GAME.S, k = S.P.sk[i]; if (!k || anim) return;
    const d = SKILLS[k.id];
    if (d.t !== 'act') return toast(`「${d.n}」${LVN[k.lv]}重：${d.d}`, false, 4200);
    if (aim && aim.id === k.id) { aim = null; bar(); draw(1); return; }
    if (k.cd > 0) return toast(`「${d.n}」还要 ${k.cd} 回合才能再用。`);
    stopAuto();
    if (!d.r) { doStep({ t: 'skill', id: k.id }); return; }
    const ids = GAME.skillTargets(k.id).map(m => m.id);
    if (!ids.length) return toast(k.id === 'tuntian' ? '身边没有气血不到四成的。' : `${d.r} 格内没有能放的目标。`);
    if (ids.length === 1) { doStep({ t: 'skill', id: k.id, target: ids[0] }); return; }
    aim = { id: k.id, ids }; bar(); draw(1); toast(`点一个框出来的目标放「${d.n}」；再点一下木牌取消。`);
  }

  // ---------- 提示条 ----------
  let toastLock = 0;
  const toastBusy = () => Date.now() < toastLock;
  function toast(s, warn, ms) {
    const t = $('#toast'); if (!t) return;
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
  function closeModal() { document.querySelectorAll('.mask').forEach(x => x.remove()); }
  function confirmBox(title, msg, yes, fn) {
    const m = modal(`<h3>${esc(title)}</h3><p>${esc(msg)}</p><div class="btns"><button class="pp s" id="c-yes">${esc(yes)}</button></div>`, { mid: 1 });
    $('#c-yes', m).onclick = () => { closeModal(); fn(); };
  }

  // 一只妖物的详细
  const BEH = { timid: '胆小：见比它大的就跑', wander: '自顾自：惹了才还手；比你大很多的，挨着就咬', hunt: '凶：看见能吃的就扑过来', guard: '守巢：不靠近不追你，靠近了就咬' };
  function infoBox(m) {
    const S = GAME.S, P = S.P, sp = GAME.spOf(m), r = GAME.relOf(m), ms = GAME.mstat(m), pe = GAME.form().el;
    const gul = GAME.gulpable(m);
    const rel = gul ? `<b class="grn">比你小 ${-r}，一口就能吞</b>` : r < 0 ? `<b class="grn">比你小 ${-r}</b>` : r < 3 ? `<b class="amb">${r ? '比你大 ' + r : '和你一样大'}</b>` : `<b class="red">比你大 ${r}，危险</b>`;
    let ke = '';
    if (pe && KE[pe] === m.el) ke = `<span class="grn">你克它：你咬它多两成</span>`;
    else if (pe && KE[m.el] === pe) ke = `<span class="red">它克你：它咬你多两成</span>`;
    else ke = '不相克';
    const skn = !m.boss && sp.sk ? `<div class="tl w"><img class="spr" src="${skIcon(sp.sk)}" width="18" height="18"><span>吞了它有机会悟出「<b>${SKILLS[sp.sk].n}</b>」<i>（${sp.named ? '三成半' : '一成'}，要它不比你小 3 以上）</i></span></div>` : '';
    const boss = m.boss === 1 ? `<div class="tl w"><span>霸主：吞了它，体型经验 ×6，再<b>挑一样本事</b></span></div>` : m.boss === 2 ? `<div class="tl w"><span>四方凶兽之一。吞完四只，你就是山海之主</span></div>` : '';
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
      <div class="btns"><button class="pp s" id="i-go">${danger || m.boss ? '硬吃' : '吃它'}</button></div>`);
    $('#i-go', mm).onclick = () => { closeModal(); toast(`去吃 ${GAME.mname(m)}`); startAuto({ k: 'hunt', id: m.id, force: danger || !!m.boss }); };
  }

  // 本相：你自己，数字带来源
  function meBox() {
    const S = GAME.S, P = S.P, ps = GAME.pstat(), f = GAME.form(), st = STAGES[S.stage - 1];
    const src = k => ps.src[k].map(([a, b]) => `${a} ${typeof b === 'number' ? Math.round(b) : b}`).join(' · ');
    const need = GAME.needOf(P.lv), cap = P.lv >= st.lv[1];
    const opts = GAME.evoOptions();
    const sks = P.sk.map(k => { const d = SKILLS[k.id]; return `<div class="tl w"><img class="spr" src="${skIcon(k.id)}" width="20" height="20"><span><b>${d.n}</b> ${LVN[k.lv]}重${k.id === P.inn ? ' <i>（天生）</i>' : ''}<br><i>${d.d}${d.t === 'act' ? ` 冷却 ${Math.max(2, d.cd - (k.lv - 1))} 回合` : ''}</i></span></div>`; }).join('') || '<p class="tip">还没有本事。吞东西有机会悟出来；蜕变会带一样天生的。</p>';
    const route = S.stats.route.map(fid => `<div class="rp">${holder(ART.formArt(fid), 46)}<b>${FORMS[fid].n}</b></div>`).join('<i>→</i>');
    modal(`
      <div class="ic"><div class="pic">${holder(ART.formArt(P.form), 64, { flip: !ART.faceR(f.spr) })}</div>
        <div><h3>${esc(f.n)} ${f.el ? elChip(f.el) : ''} <small>${'一二三四五'[S.stage - 1]}蜕 · ${st.title}</small></h3>
        ${f.q ? `<div class="q" style="margin:2px 0">${esc(f.q)}<small>${esc(f.src)}</small></div>` : `<p>${esc(f.say)}</p>`}</div></div>
      <div class="sbody">
      <div class="tiles">
        <div class="tl w"><img class="spr" src="${SPR.url('st_hp')}" width="18" height="18"><span>气血 <b>${Math.round(P.hp)}/${ps.hp}</b><br><i>${src('hp')}</i></span></div>
        <div class="tl w"><img class="spr" src="${SPR.url('st_crit')}" width="18" height="18"><span>牙力 <b>${ps.atk}</b><br><i>${src('atk')}</i></span></div>
        <div class="tl w"><img class="spr" src="${SPR.url('st_arm')}" width="18" height="18"><span>皮甲 <b>${ps.def}</b><br><i>${src('def')}</i></span></div>
        <div class="tl w"><span>体型 <b>${P.lv}</b>　${cap ? (S.stage < 5 ? '到顶了，可以蜕变' : '到顶了') : `再吞 <b>${need - P.exp}</b> 体型经验长到 ${P.lv + 1}`}<br><i>这一蜕从 ${st.lv[0]} 长到 ${st.lv[1]}。吞比你小很多的，经验打折</i></span></div>
      </div>
      <div class="gh" style="color:#5a1a0c">五行灵 <small style="color:#7a6248">这一蜕吞了什么</small></div>
      <div class="tiles">${EL.map(e => `<div class="tl">${elChip(e)}<span>${EL_SHAN[e]} <b>${P.ling[e]}</b></span></div>`).join('')}
        <div class="tl w"><span>${S.stage < 5 ? `下一蜕按最多的两行选：<b>${opts.map(o => FORMS[o].n).join('、')}</b>${S.stage === 4 ? '<br><i>五行都差不多（最少的不到最多的一半就不算）还能化饕餮</i>' : ''}` : '已经是上古凶兽了'}<br><i>灵在哪一方吞的就是哪一行：东木、南火、西金、北水、中土</i></span></div></div>
      <div class="gh" style="color:#5a1a0c">本事 <small style="color:#7a6248">最多四样</small></div>
      <div class="tiles">${sks}</div>
      <div class="gh" style="color:#5a1a0c">一路蜕过来</div>
      <div class="route" style="justify-content:flex-start">${route}</div>
      <p class="tip">吞了 ${S.stats.kills} 只（一口吞 ${S.stats.gulps}）· 死过 ${S.stats.deaths} 次 · 玩了 ${Math.round(S.stats.playMs / 60000)} 分钟</p>
      </div>`, { max: '88%' });
    document.querySelectorAll('.route .rp b').forEach(b => b.style.color = '#5a1a0c');
  }

  // 山海图：整张地图，点哪儿走到哪儿
  function mapBox() {
    const S = GAME.S, n = S.n, P = S.P;
    const sz = Math.min(window.innerWidth - 44, 360);
    const m = modal(`<h3>山海图 <small>${STAGES[S.stage - 1].title} · 点哪儿就走到哪儿</small></h3>
      <div class="mm" style="width:${sz}px;height:${sz}px"><canvas class="px" id="mmc" width="${n * 4}" height="${n * 4}"></canvas>${EL.map(e => { const p = zc(e); return `<span class="zl" style="left:${p[0] * 100}%;top:${p[1] * 100}%">${EL_SHAN[e]}·${e}</span>`; }).join('')}</div>
      <p class="tip">暗的是没去过的地方。${S.stage < 5 ? '「霸」是这一蜕的霸主（见过才标）。' : '「凶」是四方凶兽的巢。'}红点是你。</p>`, { mid: 1 });
    function zc(e) { const d = { 金: [0.16, 0.5], 木: [0.84, 0.5], 水: [0.5, 0.12], 火: [0.5, 0.88], 土: [0.5, 0.5] }[e]; return d; }
    const c = $('#mmc', m), x = c.getContext('2d');
    for (let ty = 0; ty < n; ty++) for (let tx = 0; tx < n; tx++) {
      const i = ty * n + tx, seen = S.seen[i], t = S.tiles[i];
      let col = EC2[GAME.zoneAt(tx, ty)];
      if (t === GAME.T_WATER) col = '#2a5a8a'; else if (t === GAME.T_WALL) col = '#2a2018'; else if (t === GAME.T_SPRING) col = '#7af0e0';
      x.fillStyle = col; x.globalAlpha = seen ? (t === GAME.T_WALL || t === GAME.T_WATER ? 1 : 0.55) : 0.12; x.fillRect(tx * 4, ty * 4, 4, 4);
    }
    x.globalAlpha = 1;
    const mark = (tx, ty, ch) => { x.fillStyle = '#b9321f'; x.fillRect(tx * 4 - 6, ty * 4 - 6, 16, 16); x.fillStyle = '#ffe9c9'; x.font = '12px "Ma Shan Zheng",serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(ch, tx * 4 + 2, ty * 4 + 3); };
    if (S.bossAt && S.bossSeen && !S.bossDone) mark(S.bossAt.x, S.bossAt.y, '霸');
    if (S.stage === 5) for (const g of S.mons) if (g.boss === 2) mark(g.home.x, g.home.y, '凶');
    x.fillStyle = '#ff3a2a'; x.fillRect(P.x * 4 - 2, P.y * 4 - 2, 8, 8); x.strokeStyle = '#fff'; x.lineWidth = 1; x.strokeRect(P.x * 4 - 2.5, P.y * 4 - 2.5, 9, 9);
    c.onclick = e => {
      const r = c.getBoundingClientRect(), tx = Math.floor((e.clientX - r.left) / r.width * n), ty = Math.floor((e.clientY - r.top) / r.height * n);
      closeModal(); startAuto({ k: 'walk', x: clamp(tx, 0, n - 1), y: clamp(ty, 0, n - 1) });
    };
  }

  function menuBox() {
    const m = modal(`<h3>卷</h3>
      <div class="tiles">
        <button class="wp" id="m-snd">音效：${SET.snd ? '开' : '关'}</button><button class="wp" id="m-mus">音乐：${SET.mus ? '开' : '关'}</button>
        <button class="wp" id="m-fast">走得：${SET.fast ? '快' : '慢'}</button><button class="wp" id="m-codex">图鉴</button>
        <button class="wp" id="m-title">回标题</button><button class="wp" id="m-new">重开一局</button>
      </div><p class="tip">进度每走几步自动存一次；关掉页面再打开，标题页点「接着吞」。</p>`, { mid: 1 });
    $('#m-snd', m).onclick = () => { SET.snd ^= 1; saveSet(); try { SFX.set(!!SET.snd, !!SET.mus); } catch (e) {} menuBox(); };
    $('#m-mus', m).onclick = () => { SET.mus ^= 1; saveSet(); try { SFX.set(!!SET.snd, !!SET.mus); curMood = ''; music(); } catch (e) {} menuBox(); };
    $('#m-fast', m).onclick = () => { SET.fast ^= 1; saveSet(); menuBox(); };
    $('#m-codex', m).onclick = () => { saveRun(); codexScreen(); };
    $('#m-title', m).onclick = () => { saveRun(); closeModal(); titleScreen(); };
    $('#m-new', m).onclick = () => confirmBox('重开一局？', '现在这一局会丢掉，从小虫开始。', '重开', startNew);
  }
  function helpBox() {
    modal(`<h3>怎么玩</h3><div class="sbody">
      <p><b>吃比你小的，躲比你大的。</b>每只妖物左上角的数字是它的体型：<span class="grn">绿</span>的一口就能吞，<span class="amb">黄</span>的和你差不多要打一架，<span class="red">红</span>的比你大，躲着走。</p>
      <p><b>点地面</b>走过去；<b>点一只妖物</b>就盯着它吃（追上去、一口一口咬，吃完自己停）；点自己歇一回合。气血不到三成会自己停手。</p>
      <p><b>吃什么，长成什么。</b>地图分五方：东木、南火、西金、北水、中土。在哪一方吞的，就攒哪一行的灵。体型到顶就能<b>蜕变</b>，按这一蜕攒得最多的两行灵来选形态。</p>
      <p><b>五蜕：</b>小虫（草泽）→ 小兽（山涧）→ 异兽（青山）→ 凶兽（群山）→ 上古凶兽（山海）。每蜕一次地图大一圈，原来的地方缩成一格「旧巢」（地图正中的那个壳；最后一蜕挪到你自己那一方）。</p>
      <p><b>本事</b>最多四样：蜕变带一样天生的；吞东西有机会悟出新的；吞了霸主能挑一样。木牌上写「常」的是一直生效的，其余点一下再点目标。</p>
      <p><b>五行相克：</b>金克木、木克土、土克水、水克火、火克金。你克它，咬它多两成；它克你，它咬你多两成。</p>
      <p><b>最后一蜕：</b>你成了刑天、夔、相柳、帝江、饕餮中的一只，另外四只各守一方。全吞掉，就是山海之主。</p>
      <p><b>死了</b>：蜕一层皮回到巢里，体型掉一级，地图和吃过的都还在。</p>
      <p class="tip">灵泉（发光的小水池）踩上去气血回满，之后要八十回合才回来。灵果回一点血、加一点灵。</p></div>`, { max: '86%' });
  }

  // ---------- 本事：挑一样 / 换一样 ----------
  function offerBox() {
    const S = GAME.S, o = S.offer, P = S.P; if (!o) return;
    const full = P.sk.length >= SKILL_SLOTS;
    let pick = o.list.length === 1 ? 0 : -1;
    const render = () => {
      const opts = o.list.map((id, i) => { const d = SKILLS[id], has = P.sk.find(k => k.id === id); return `<button class="ec ${pick === i ? 'on' : ''}" data-p="${i}"><img class="spr" src="${skIcon(id)}" width="32" height="32"><div><h4 style="font-size:20px">${d.n} ${elChip(d.el)}</h4><div class="sk1">${d.d}${has ? `<br><b>你已经有了：长一重</b>` : ''}</div></div></button>`; }).join('');
      const needDrop = pick >= 0 && full && !P.sk.find(k => k.id === o.list[pick]);
      const drops = needDrop ? `<p>本事满了（四样）。换掉哪一样？</p><div class="tiles">${P.sk.map((k, i) => `<button class="wp" data-d="${i}" ${k.id === P.inn ? 'disabled style="opacity:.4"' : ''}>${SKILLS[k.id].n} ${LVN[k.lv]}${k.id === P.inn ? '（天生）' : ''}</button>`).join('')}</div>` : '';
      const m = modal(`<h3>${o.boss ? '挑一样本事' : '悟出新本事'} <small>${o.from ? '吞下 ' + esc(o.from) : ''}</small></h3>
        <div class="evc">${opts}</div>${drops}
        <div class="btns">${!needDrop && pick >= 0 ? `<button class="pp s" id="o-ok">要这个</button>` : ''}<button class="wp" id="o-no">不要了</button></div>`, { noBack: 1, mid: 1 });
      m.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { pick = +b.dataset.p; render(); });
      m.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { GAME.takeOffer(pick, +b.dataset.d); done(); });
      const ok = $('#o-ok', m); if (ok) ok.onclick = () => { GAME.takeOffer(pick, -1); done(); };
      $('#o-no', m).onclick = () => { GAME.takeOffer(-1, -1); done(); };
    };
    const done = () => { closeModal(); sfx('rare'); bar(); saveRun(); };
    render();
  }

  // ---------- 死了 ----------
  function deadBox() {
    const S = GAME.S, st = STAGES[S.stage - 1];
    saveRun();
    const m = modal(`<h3>被吞了</h3>
      <p>你被 <b>${esc(S.dead.by)}</b> 吃掉了。</p>
      <p>蜕下一层皮，回到巢里。体型掉一级${S.P.lv <= st.lv[0] ? '（已经是这一蜕最小，不再掉）' : `（${S.P.lv} → ${S.P.lv - 1}）`}，这一级攒的经验没了。地图和吃过的都还在。</p>
      <div class="btns"><button class="pp s" id="d-go">蜕皮再来</button><button class="wp" id="d-new">重开一局</button></div>`, { noBack: 1, mid: 1 });
    $('#d-go', m).onclick = () => { GAME.revive(); closeModal(); saveRun(); fog(); hud(); bar(); mirror(); draw(1); toast('回到巢里了。先藏几回合，凶物看不见你。'); };
    $('#d-new', m).onclick = () => confirmBox('重开一局？', '从小虫开始。', '重开', startNew);
  }

  // ---------- 蜕变 ----------
  function evoBox() {
    const S = GAME.S, P = S.P; if (!S.ready) return;
    stopAuto();
    const opts = GAME.evoOptions(), next = S.stage + 1, st = STAGES[S.stage - 1];
    const top = EL.slice().sort((a, b) => P.ling[b] - P.ling[a]).slice(0, 2);
    let pick = -1;
    const render = () => {
      const cards = opts.map((fid, i) => {
        const f = FORMS[fid], k = SKILLS[f.skill];
        return `<button class="ec ${pick === i ? 'on' : ''}" data-p="${i}"><div class="pic">${holder(ART.formArt(fid), 66, { flip: !ART.faceR(f.spr) })}</div>
          <div><h4>${f.n} ${elChip(f.el)}</h4>
          <div class="mul">气血 ×${f.hp} · 牙力 ×${f.atk} · 皮甲 ×${f.def}</div>
          <div class="sk1">天生「<b>${k.n}</b>」：${k.d}</div>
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
  function ceremony(fid) {
    const S = GAME.S, oldF = S.P.form, oldCols = STAGES[S.stage - 1].cols;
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
      resize(); buildTerrain(); dangerSeen = new Set(); lastZone = ''; hud(); bar(); mirror();
      // 镜头拉远：上一蜕的整张图缩成正中这一格
      cv.style.setProperty('--z', String(Math.max(2.5, STAGES[GAME.S.stage - 1].cols / oldCols * 3)));
      cv.style.transformOrigin = `${W / 2}px ${H / 2}px`;
      cv.classList.remove('zoomout'); void cv.offsetWidth; cv.classList.add('zoomout');
      draw(1); music();
      setTimeout(() => { cv.classList.remove('zoomout'); stageCard(GAME.S.stage, true); }, 1450);
    };
  }
  function stageCard(k, after) {
    const st = STAGES[k - 1], scrEl = $('#app .scr'); if (!scrEl) return;
    const d = document.createElement('div'); d.className = 'stcard';
    d.innerHTML = `<span>${'一二三四五'[k - 1]}蜕</span><b>${st.title}</b><p>${esc(st.say)}</p><button class="pp s" style="width:60%;max-width:240px">去吞</button>`;
    scrEl.appendChild(d);
    d.querySelector('button').onclick = () => { d.remove(); if (k === 5) tip('great', '另外四只上古凶兽各守一方，地图上的「凶」字就是它们的巢。先长大一点再去：比它大三四级比较稳。'); };
    void after;
  }

  // ---------- 通关 ----------
  function wonScreen() {
    const S = GAME.S; S.stats.playMs += Math.min(Date.now() - lastAct, 30000);
    const ms = S.stats.playMs; META.wins++; if (!META.best || ms < META.best) META.best = ms; saveMeta();
    LS.del('tsh_run');
    const route = S.stats.route.map(fid => `<div class="rp">${holder(ART.formArt(fid), 46)}<b>${FORMS[fid].n}</b></div>`).join('<i>→</i>');
    show('end', `<div class="endsc">
      <div class="ti-plq" style="position:relative;left:auto;top:auto;transform:none"><b class="bf">山海之主</b><span>四方凶兽，尽入你腹</span></div>
      <div class="route">${route}</div>
      <div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center">
        <span class="tag">用时 <b>${Math.round(ms / 60000)}</b> 分钟</span><span class="tag">吞了 <b>${S.stats.kills}</b> 只</span>
        <span class="tag">一口吞 <b>${S.stats.gulps}</b></span><span class="tag">霸主 <b>${S.stats.bosses}</b>/4</span><span class="tag">死过 <b>${S.stats.deaths}</b> 次</span></div>
      <span class="seal" style="width:54px;height:54px;font-size:36px;transform:rotate(-8deg)">通</span>
      <div style="width:80%;max-width:300px;display:flex;flex-direction:column;gap:8px"><button class="pp" id="w-new">再吞一回<span class="seal">始</span></button><button class="wp" id="w-ti">回标题</button></div>
    </div>`);
    $('#w-new').onclick = startNew; $('#w-ti').onclick = titleScreen;
  }

  // ================= 图鉴 =================
  function codexScreen() {
    closeModal();
    const cell = (key, art, name, el, cnt, known) => `<button class="dc ${known ? '' : 'no'}" data-k="${key}">${el ? `<span class="ce" style="background:${EC[el]}"></span>` : ''}${cnt ? `<span class="ct">${cnt}</span>` : ''}${holder(art, 44, known ? null : { sil: [24, 18, 14] })}<b>${known ? name : '？？'}</b></button>`;
    const forms = Object.keys(FORMS).map(fid => cell('f:' + fid, ART.formArt(fid), FORMS[fid].n, FORMS[fid].el, 0, META.forms[fid])).join('');
    const bosses = Object.keys(BOSSES).map(k => { const B = BOSSES[k]; return cell('b:' + k, { spr: B.spr, tint: B.tint || null }, B.n, null, META.codex[B.id] || 0, META.codex[B.id]); }).join('');
    const mons = Object.keys(SPECIES).map(k => { const sp = SPECIES[k]; return cell('s:' + k, { spr: sp.spr, tint: sp.el ? null : null }, sp.n, sp.el, META.codex[k] || 0, META.codex[k]); }).join('');
    const nF = Object.keys(META.forms).length, nS = Object.keys(SPECIES).filter(k => META.codex[k]).length;
    show('cx', `<div class="page"><h2>图鉴</h2><div class="sub">化成过的形态、吞过的东西。没见过的是黑影。</div>
      <div class="gh">化身 <small>${nF}/21</small></div><div class="dbg">${forms}</div>
      <div class="gh">霸主</div><div class="dbg">${bosses}</div>
      <div class="gh">山海百物 <small>${nS}/${Object.keys(SPECIES).length} · 数字是吞过几只</small></div><div class="dbg">${mons}</div>
      </div><button class="wp back" id="cx-back">返回</button>`);
    $('#cx-back').onclick = () => { if (GAME.S && !GAME.S.won && hasRun()) { gameScreen(); } else titleScreen(); };
    document.querySelectorAll('.dc').forEach(b => b.onclick = () => codexCard(b.dataset.k));
  }
  function codexCard(key) {
    const [t, k] = key.split(':');
    let name, art, q, src, say, extra = '', known;
    if (t === 'f') { const f = FORMS[k]; known = META.forms[k]; name = f.n; art = ART.formArt(k); q = f.q; src = f.src; say = f.say; extra = f.el ? `${elChip(f.el)} ${'一二三四五'[f.st - 1]}蜕的形态 · 天生「${f.skill ? SKILLS[f.skill].n : '无'}」` : '开局的样子'; }
    else if (t === 'b') { const B = BOSSES[k]; known = META.codex[B.id]; name = B.n; art = { spr: B.spr, tint: B.tint || null }; q = B.q; src = B.src; say = B.say; extra = `${'一二三四五'[k - 1]}蜕的霸主 · 体型 ${B.s}`; }
    else { const sp = SPECIES[k]; known = META.codex[k]; name = sp.n; art = { spr: sp.spr }; q = sp.q; src = sp.src; say = sp.say; extra = `体型 ${sp.s[0]}–${sp.s[1]} · ${sp.el ? '只在' + EL_SHAN[sp.el] + ' ' + elChip(sp.el) : '五方都有，按方位染五色：白青玄赤黄'}${sp.sk ? ` · 可能悟出「${SKILLS[sp.sk].n}」` : ''}`; }
    modal(`<div class="ic"><div class="pic">${holder(art, 64, known ? null : { sil: [24, 18, 14] })}</div><div><h3>${known ? esc(name) : '？？'}</h3><p style="margin:0">${known ? extra : '还没见过'}</p></div></div>
      ${known ? (q ? `<div class="q">${esc(q)}<small>${esc(src || '')}</small></div>` : say ? `<p>${esc(say)}</p>` : '') : ''}`, { mid: 1 });
  }

  // ---------- 存档：切到后台、关页面时存一下 ----------
  document.addEventListener('visibilitychange', () => { if (document.hidden && scr === 'game') saveRun(); else lastAct = Date.now(); });
  window.addEventListener('pagehide', () => { if (scr === 'game') saveRun(); });

  // 测试用：截图脚本从这里摆局面
  window.__sh = { dbg: () => ({ anim: !!anim, auto, aim, raf, pend: !!pendingModal, mask: !!document.querySelector('.mask'), scr }), GAME, gameScreen, titleScreen, codexScreen, evoBox, meBox, mapBox, offerBox, deadBox, wonScreen, infoBox, helpBox, tapTile, draw: () => draw(1), hud, bar, buildTerrain, resize, fog, META, ceremony, stageCard };

  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (scr === 'ti') drawTitle($('#tisc')); });
  titleScreen();
})();
