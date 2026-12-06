/* ================= 抽卡演出：符纸燃起 → 卡发下来 → 一张张翻 ================= */
const GACHA = (() => {
  let res = null, n = 0, raf = 0, phase = '', t0 = 0, opened = 0, queue = [], busy = false;
  function start(out, count) {
    res = out; n = count; opened = 0; queue = []; busy = false;
    const el = $('#gc'); el.classList.add('on');
    el.innerHTML = `<canvas class="fx"></canvas><div class="tip">符燃契成</div><div class="deck ${count === 1 ? 'one' : ''}"></div><div class="ctl"></div>`;
    phase = 'burn'; t0 = performance.now(); SND.play('burn');
    raf = requestAnimationFrame(frame);
    // 稀有的牌，符烧的时候火色就不一样
    setTimeout(deal, 1150);
  }
  function best() { return Math.max(...res.map(r => BK[r.k].r)); }
  function frame(ts) {
    const cv = $('#gc canvas.fx'); if (!cv) return; const r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    if (cv.width !== Math.round(r.width * dpr)) { cv.width = r.width * dpr; cv.height = r.height * dpr; }
    const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); const W = r.width, H = r.height, t = (ts - t0) / 1000;
    g.clearRect(0, 0, W, H);
    const bst = best(), col = bst === 2 ? '255,196,90' : bst === 1 ? '120,220,200' : '232,134,46';
    if (phase === 'burn') {
      const bu = Math.min(1, t / 1.1);
      const gl = g.createRadialGradient(W / 2, H * .45, 10, W / 2, H * .45, 60 + bu * W * .7); gl.addColorStop(0, `rgba(${col},${.45 * bu})`); gl.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gl; g.fillRect(0, 0, W, H);
      drawFu(g, W / 2, H * .45, 1.4, Math.sin(t * 8) * .02 * bu, ts / 1000, bu);
      for (let i = 0; i < 26; i++) { const ph = (t * 1.3 + i * .091) % 1, x = W / 2 + Math.sin(i * 5.1) * 70 * ph, y = H * .45 + 100 - ph * 260 * bu; g.fillStyle = `rgba(${col},${(1 - ph) * .9})`; g.beginPath(); g.arc(x, y, 1.8, 0, TAU); g.fill(); }
    } else {
      // 背后慢慢转的光
      g.save(); g.translate(W / 2, H * .45); g.rotate(t * .1); for (let i = 0; i < 18; i++) { g.rotate(TAU / 18); g.fillStyle = `rgba(${col},.05)`; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, -40); g.lineTo(W, 40); g.fill(); } g.restore();
    }
    raf = requestAnimationFrame(frame);
  }
  function label(r) {
    if (r.t === 'new') return '<span class="lbl new">新！</span>';
    if (r.t === 'up') return `<span class="lbl">升到 ${r.star} 星</span>`;
    if (r.t === 'cp') return `<span class="lbl">${r.cp}/${r.need} 升星</span>`;
    return `<span class="lbl">兽魂 +${r.v}</span>`;
  }
  function deal() {
    phase = 'deal'; t0 = performance.now(); $('#gc .tip').textContent = n === 1 ? '点一下翻开' : '点牌翻开，或者全部翻开';
    const deck = $('#gc .deck'), back = cardBackURL();
    deck.innerHTML = res.map((r, i) => { const b = BK[r.k], st = r.star || 1; return `<div class="gcard in r${b.r}" data-i="${i}" style="animation-delay:${i * .06}s,${.5 + i * .06}s"><img src="${back}" alt="卡背" data-front="${cardURL(r.k, st)}">${label(r)}</div>`; }).join('');
    SND.play('flip');
    ctl();
  }
  function ctl() {
    const el = $('#gc .ctl'); if (!el) return;
    if (opened < res.length || busy) { el.innerHTML = res.length > 1 && opened < res.length ? `<button class="btn pri" data-g="all">全部翻开</button>` : ''; return; }
    const again = n === 10 ? S.fu >= 10 : S.fu >= 1;
    el.innerHTML = `<button class="btn" data-g="ok">收下</button>${again ? `<button class="btn pri" data-g="again">再来${n === 10 ? '十连' : '一抽'}</button>` : ''}`;
    $('#gc .tip').textContent = summary();
  }
  function summary() {
    const nw = res.filter(r => r.t === 'new').length, up = res.filter(r => r.t === 'up').length, so = res.filter(r => r.t === 'soul').reduce((s, r) => s + r.v, 0);
    return [nw ? `新收 ${nw} 只` : '', up ? `升星 ${up} 次` : '', so ? `兽魂 +${so}` : ''].filter(Boolean).join(' · ') || '收下了';
  }
  function flip(i) {
    const el = $(`#gc .gcard[data-i="${i}"]`); if (!el || el.classList.contains('open') || el.classList.contains('turn') || busy) return false;
    el.classList.add('turn'); opened++;
    setTimeout(() => { const im = el.querySelector('img'); im.src = im.dataset.front; im.alt = BK[res[i].k].n; el.classList.remove('turn', 'in'); el.classList.add('open'); }, 170);
    const r = res[i], b = BK[r.k];
    SND.play('flip');
    if (b.r === 1) setTimeout(() => SND.play('r1'), 200);
    if (b.r === 2) { busy = true; setTimeout(() => { SHOW.open(r.k, r.t === 'new', () => { busy = false; ctl(); next(); }); }, 520); }
    else { setTimeout(next, 10); ctl(); }
    return true;
  }
  function next() { if (queue.length) { const i = queue.shift(); setTimeout(() => { if (!flip(i)) next(); }, 160); } }
  function close() { cancelAnimationFrame(raf); raf = 0; $('#gc').classList.remove('on'); $('#gc').innerHTML = ''; render(); flushMs(); }
  function act(a, i) {
    if (a === 'card') { flip(i); }
    else if (a === 'all') { SND.play('tap'); queue = res.map((_, j) => j).filter(j => { const e = $(`#gc .gcard[data-i="${j}"]`); return !e.classList.contains('open') && !e.classList.contains('turn'); }); next(); }
    else if (a === 'ok') { SND.play('tap'); close(); }
    else if (a === 'again') { SND.play('tap'); const out = pull(S, n, Math.random, now()); if (out) { cancelAnimationFrame(raf); start(out, n); afterPull(out); } }
  }
  return { start, act };
})();
// 抽完的提示（里程碑等）
let PENDING_MS = [];
function afterPull(out) { save(); if (out.ms && out.ms.length) PENDING_MS.push(...out.ms); }
function flushMs() { if (PENDING_MS.length) { toast(`图鉴收满 <b>${PENDING_MS.join('、')}</b> 只，送灵符 <b>${PENDING_MS.length * 10}</b> 张`, 3000); PENDING_MS = []; } }

/* ================= 神兽出场 ================= */
const SHOW = (() => {
  let raf = 0, k = '', t0 = 0, cb = null;
  function open(key, isNew, done) {
    k = key; cb = done; t0 = performance.now(); SND.play('r2');
    const b = BK[k], el = $('#show'); el.classList.add('on');
    el.innerHTML = `<canvas></canvas><div class="nm">${b.n}</div><div class="rk">${RAR[b.r].n} · ${JING[b.jing]}${isNew ? ' · 新' : ''}</div><div class="yy">${b.yuan}</div><div class="tap">点一下继续</div>`;
    raf = requestAnimationFrame(frame);
  }
  function frame(ts) {
    const cv = $('#show canvas'); if (!cv) return; const r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    if (cv.width !== Math.round(r.width * dpr)) { cv.width = r.width * dpr; cv.height = r.height * dpr; }
    const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); const W = r.width, H = r.height, t = (ts - t0) / 1000;
    g.fillStyle = '#1d1915'; g.fillRect(0, 0, W, H);
    // 金光
    g.save(); g.translate(W * .45, H * .45); g.rotate(t * .15); for (let i = 0; i < 24; i++) { g.rotate(TAU / 24); g.fillStyle = 'rgba(255,200,90,.07)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(H, -30); g.lineTo(H, 30); g.fill(); } g.restore();
    const gr = g.createRadialGradient(W * .45, H * .45, 10, W * .45, H * .45, W * .7); gr.addColorStop(0, 'rgba(255,210,120,.45)'); gr.addColorStop(1, 'rgba(255,210,120,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    // 墨从中间晕开
    const ink = Math.min(1, t / .6); g.fillStyle = `rgba(239,230,211,${.92 * ink})`; g.beginPath(); g.arc(W * .45, H * .45, ink * Math.min(W, H) * .42, 0, TAU); g.fill();
    g.strokeStyle = `rgba(195,154,58,${ink})`; g.lineWidth = 2; g.stroke();
    // 兽
    const oc = c; c = g; g.save(); const sc = Math.min(W, H) / 150 * Math.min(1, .6 + t * .8); g.translate(W * .45, H * .47); g.scale(sc, sc); g.globalAlpha = Math.min(1, t * 2); ART[k]({ atk: t < 1.2 ? Math.sin(t * 2.6) : 0, howl: t < 1.5 ? 1 : 0 }, t); g.restore(); c = oc;
    raf = requestAnimationFrame(frame);
  }
  function close() { if (performance.now() - t0 < 900) return; cancelAnimationFrame(raf); raf = 0; $('#show').classList.remove('on'); $('#show').innerHTML = ''; const f = cb; cb = null; if (f) f(); }
  return { open, close };
})();
