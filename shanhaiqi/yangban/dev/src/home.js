/* ================= 首页：山海图 =================
   照帛画的排法，从上往下：天（日中金乌、扶桑挂着小日、月里一只蟾蜍）、山（青绿群山，正中昆仑）、
   云台（收到的异兽在上面走）、海（水纹，一条大鱼）。 */
const HOME3 = (() => {
  let cv, g, W = 360, H = 460, K = 2, bg = null, fg = null, raf = 0, walkers = [], pick = null, T = 0, last = 0;
  function peak(x, by, w, h, top, bot, line, lean = 0) {
    const ax = x + lean, ay = by - h;
    c.fillStyle = lgrad(0, ay, 0, by, [[0, top], [1, bot]]);
    c.beginPath(); c.moveTo(x - w / 2, by); c.bezierCurveTo(x - w * .3, by - h * .35, ax - w * .1, ay + h * .25, ax, ay); c.bezierCurveTo(ax + w * .09, ay + h * .2, x + w * .32, by - h * .4, x + w / 2, by); c.closePath(); c.fill();
    if (line) { c.strokeStyle = line; c.lineWidth = 1; c.stroke();
      for (let i = 1; i <= 3; i++) { const sg = i % 2 ? -1 : 1, u = i / 4; c.globalAlpha = .6 - u * .2; c.beginPath(); c.moveTo(ax + sg * w * .02 * i, ay + h * u * .5); c.bezierCurveTo(ax + sg * w * (.08 + u * .1), ay + h * (u * .5 + .14), ax + sg * w * (.1 + u * .16), by - h * .22, x + sg * w * (.16 + u * .14), by); c.stroke(); } c.globalAlpha = 1; }
    return [ax, ay];
  }
  function cloudBank(y, yb, amp, top, bot, seed) {
    const r = rng(seed), xs = []; c.beginPath(); c.moveTo(-12, yb); c.lineTo(-12, y); let x = -12;
    while (x < W + 12) { const w = 34 + r() * 28, h = amp * (.6 + r() * .6); c.bezierCurveTo(x + w * .1, y - h * 1.25, x + w * .9, y - h * 1.25, x + w, y); xs.push([x + w * .5, h]); x += w; }
    c.lineTo(W + 12, yb); c.closePath(); c.fillStyle = lgrad(0, y - amp, 0, yb, [[0, top], [1, bot]]); c.fill(); c.strokeStyle = 'rgba(150,108,50,.85)'; c.lineWidth = 1; c.stroke();
    for (const [mx, h] of xs) yunqi(mx, y - h * .2, Math.min(7.5, h * .52), -1.4, 1, 'rgba(160,116,56,.8)', 1.2, 1.5);
  }
  function branch(x0, y0, cx, cy, x1, y1, sun) {
    const p = qPts(x0, y0, cx, cy, x1, y1, 16); brushP(p, W_TAPER(5.4, 1.3), '#22160e'); brushP(p.slice(1), W_TAPER(1.1, .3), 'rgba(201,162,75,.6)');
    for (let i = 3; i < 16; i += 2) { const [x, y] = p[i]; tuft(x, y, -1.9 + (i % 4) * .5, 9, 3.4, i % 4 ? '#3f8f6f' : '#63b59b', .3); tuft(x, y, 1.1 - (i % 4) * .3, 8, 3, '#2f7f6a', -.3); }
    if (sun) { c.strokeStyle = 'rgba(201,162,75,.7)'; c.lineWidth = .7; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x1, y1 + 9); c.stroke(); glow(x1, y1 + 14, 14, 'rgba(240,110,50,.5)'); c.fillStyle = '#d9482f'; c.beginPath(); c.arc(x1, y1 + 14, 5.6, 0, TAU); c.fill(); c.strokeStyle = H3.jinL; c.lineWidth = 1; c.stroke(); }
  }
  function paint() {
    const sx = W * .735, sy = H * .19;
    const [b, q] = mkCv(W, H, K); onC(q, () => {
      c.fillStyle = lgrad(0, 0, 0, H * .66, [[0, '#0a1a27'], [.4, '#1a4658'], [.74, '#b9824f'], [1, '#efcb93']]); c.fillRect(0, 0, W, H);
      const r = rng(5); for (let i = 0; i < 54; i++) { c.fillStyle = `rgba(240,216,150,${.2 + r() * .55})`; c.beginPath(); c.arc(r() * W, r() * H * .27, .4 + r() * .9, 0, TAU); c.fill(); }
      // 月和蟾蜍
      const mx = W * .2, my = H * .12; glow(mx, my, 46, 'rgba(232,228,200,.3)'); c.fillStyle = '#efe7cb'; c.beginPath(); c.arc(mx, my, 17, 0, TAU); c.fill(); c.strokeStyle = 'rgba(201,162,75,.8)'; c.lineWidth = 1; c.stroke();
      c.fillStyle = 'rgba(96,110,84,.75)'; c.beginPath(); c.ellipse(mx - 1, my + 3, 7.5, 5.2, 0, 0, TAU); c.fill(); c.beginPath(); c.arc(mx + 6, my - 1, 3.6, 0, TAU); c.fill(); for (const [dx, dy] of [[-7, 7], [4, 8], [-9, 1], [9, 4]]) { c.beginPath(); c.ellipse(mx + dx, my + dy, 3, 1.5, dx * .08, 0, TAU); c.fill(); }
      yunduo(mx + 4, my + 24, 1.25, 'rgba(244,236,217,.7)', 3);
      // 日和金乌
      glow(sx, sy, 104, 'rgba(244,116,52,.55)'); c.fillStyle = rgrad(sx - 8, sy - 8, 2, 36, [[0, '#f6804a'], [.7, '#d03e24'], [1, '#a62816']]); c.beginPath(); c.arc(sx, sy, 30, 0, TAU); c.fill(); c.strokeStyle = H3.jinL; c.lineWidth = 1.6; c.stroke(); c.strokeStyle = 'rgba(239,213,140,.55)'; c.lineWidth = .8; c.beginPath(); c.arc(sx, sy, 34, 0, TAU); c.stroke();
      const ink = '#1a110c'; brushP(qPts(sx - 2, sy + 1, sx - 15, sy - 8, sx - 21, sy - 19, 10), W_PLUME(10), ink); brushP(qPts(sx + 1, sy - 1, sx - 4, sy - 15, sx + 4, sy - 24, 10), W_PLUME(9), ink);
      c.fillStyle = ink; c.beginPath(); c.ellipse(sx, sy + 2.5, 9.5, 6.6, -.2, 0, TAU); c.fill(); c.beginPath(); c.arc(sx + 8.4, sy - 4.6, 4.3, 0, TAU); c.fill(); c.beginPath(); c.moveTo(sx + 11.5, sy - 7); c.lineTo(sx + 18, sy - 4.4); c.lineTo(sx + 11.6, sy - 2.6); c.fill();
      for (let i = 0; i < 3; i++) tuft(sx - 8, sy + 5, 2.5 + i * .3, 12, 3.4, ink, .1);
      c.strokeStyle = ink; c.lineWidth = 1.5; for (const dx of [-3, 1, 5]) { c.beginPath(); c.moveTo(sx + dx * .6, sy + 8); c.lineTo(sx + dx, sy + 17); c.lineTo(sx + dx + 2.4, sy + 18.4); c.stroke(); }
      c.fillStyle = H3.jinL; c.beginPath(); c.arc(sx + 9.4, sy - 5.2, 1, 0, TAU); c.fill();
      // 远山
      c.globalAlpha = .8; for (let i = 0; i < 7; i++) peak(i * W / 6 + (r() - .5) * 20, H * .615, 96 + r() * 30, H * (.13 + r() * .08), '#28596a', '#4a8088', null, (r() - .5) * 20); c.globalAlpha = 1;
      c.fillStyle = lgrad(0, H * .5, 0, H * .63, [[0, 'rgba(239,203,147,0)'], [1, 'rgba(239,203,147,.5)']]); c.fillRect(0, H * .5, W, H * .14);
      // 中间一层：正中昆仑
      const G = 'rgba(239,213,140,.9)';
      peak(W * .06, H * .64, 126, H * .25, '#2f86a6', '#2f7f6a', G, -8); peak(W * .93, H * .64, 136, H * .22, '#2a7c9c', '#2f7f6a', G, 6); peak(W * .27, H * .645, 112, H * .2, '#3791b0', '#35896f', G, 6);
      const [kx, ky] = peak(W * .47, H * .65, 156, H * .37, '#2b7d9e', '#2c7a66', G, 0);
      c.save(); c.beginPath(); c.rect(0, 0, W, ky + H * .075); c.clip(); peak(W * .47, H * .65, 156, H * .37, '#fbf3df', '#cfe3df', G, 0); c.restore();
      peak(W * .72, H * .65, 118, H * .19, '#3791b0', '#35896f', G, -6);
      // 近山
      const G2 = 'rgba(239,213,140,.7)'; for (const [fx, fh, fw, ln] of [[0, .12, 130, 6], [.2, .1, 120, -6], [.42, .08, 150, 4], [.66, .11, 130, -4], [.9, .13, 140, 6]]) peak(W * fx + 14, H * .685, fw, H * fh, '#2a7a66', '#16483c', G2, ln);
      // 扶桑
      brushP(cPts(W + 10, H * .66, W - 12, H * .5, W - 34, H * .34, W - 20, H * .07, 22), W_TAPER(14, 4), lgrad(W - 30, 0, W, 0, [[0, '#3c2818'], [1, '#170e08']]));
      brushP(cPts(W + 6, H * .64, W - 14, H * .5, W - 37, H * .34, W - 23, H * .08, 22), W_TAPER(1.6, .5), 'rgba(201,162,75,.55)');
      branch(W - 26, H * .4, W * .78, H * .43, W * .6, H * .345, 1); branch(W - 30, H * .3, W * .9, H * .37, W * .9, H * .405, 1); branch(W - 22, H * .1, W * .96, H * .02, W * .87, H * .035, 0); branch(W - 28, H * .2, W * .97, H * .17, W - 6, H * .21, 1);
      // 云台后面一排
      cloudBank(H * .69, H, 15, '#fcf2da', '#d6bf92', 21);
    }); bg = b;
    const [f, q2] = mkCv(W, H, K); onC(q2, () => {
      cloudBank(H * .79, H * .86, 11, '#f7ebcd', '#cbb07e', 22);
      // 海
      const y0 = H * .825; c.fillStyle = lgrad(0, y0, 0, H, [[0, '#1f6f8c'], [1, '#0b2a3a']]); c.beginPath(); c.moveTo(0, H); c.lineTo(0, y0); for (let x = 0; x < W; x += 30) c.quadraticCurveTo(x + 15, y0 - 7, x + 30, y0); c.lineTo(W, H); c.fill();
      for (let j = 0; j < 5; j++) { const y = y0 + 12 + j * ((H - y0 - 8) / 5); c.strokeStyle = `rgba(176,224,236,${.6 - j * .08})`; c.fillStyle = 'rgba(63,147,180,.16)'; c.lineWidth = 1; for (let x = -14 + (j % 2) * 14; x < W + 14; x += 28) { c.beginPath(); c.arc(x, y + 6, 14, Math.PI, TAU); c.fill(); c.stroke(); c.beginPath(); c.arc(x, y + 6, 8.5, Math.PI, TAU); c.stroke(); } }
      // 大鱼
      c.fillStyle = lgrad(0, H * .88, 0, H * .97, [[0, '#3f8ba6'], [1, '#12384a']]); c.beginPath(); c.ellipse(W * .27, H * .945, 50, 13, -.06, Math.PI, TAU); c.fill(); c.strokeStyle = 'rgba(239,213,140,.6)'; c.lineWidth = .8; c.stroke();
      for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(W * .16 + i * 13, H * .938, 6, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); }
      brushP(cPts(W * .15, H * .935, W * .08, H * .93, W * .055, H * .9, W * .05, H * .865, 12), W_TAPER(10, 3.4), '#1c5068'); tuft(W * .05, H * .868, -2.3, 15, 6, '#2a6a84', .3); tuft(W * .05, H * .868, -.9, 15, 6, '#2a6a84', -.3);
      c.fillStyle = H3.jinL; c.beginPath(); c.arc(W * .385, H * .93, 1.5, 0, TAU); c.fill();
      for (let x = 22; x < W; x += 52) yunqi(x, y0 - 2, 6, -1.7, x % 104 < 52 ? 1 : -1, 'rgba(246,240,224,.92)', 1.6, 1.6);
      // 画框、榜题
      c.strokeStyle = H3.jin; c.lineWidth = 1.2; c.strokeRect(3.5, 3.5, W - 7, H - 7); c.strokeStyle = 'rgba(201,162,75,.45)'; c.lineWidth = .6; c.strokeRect(6.5, 6.5, W - 13, H - 13);
      c.fillStyle = H3.zhu; c.fillRect(12, 12, 23, 66); c.strokeStyle = H3.jinL; c.lineWidth = .8; c.strokeRect(13.8, 13.8, 19.4, 62.4);
      c.fillStyle = H3.bai; c.font = `17px ${FT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; ['山', '海', '图'].forEach((ch, i) => c.fillText(ch, 23.5, 26 + i * 19));
    }); fg = f;
  }
  function frame(now) {
    raf = requestAnimationFrame(frame); if (!cv.isConnected) { cancelAnimationFrame(raf); raf = 0; return; }
    const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; T += dt;
    g.setTransform(K, 0, 0, K, 0, 0); g.drawImage(bg, 0, 0, W, H);
    onC(g, () => {
      const sx = W * .735, sy = H * .19; c.strokeStyle = 'rgba(239,213,140,.6)'; c.lineWidth = 1.2; c.save(); c.translate(sx, sy); c.rotate(T * .07); for (let i = 0; i < 20; i++) { c.rotate(TAU / 20); c.beginPath(); c.moveTo(38, 0); c.lineTo(i % 2 ? 44 : 52, 0); c.stroke(); } c.restore();
      for (let i = 0; i < 3; i++) { const x = ((T * (5 + i * 2) + i * 150) % (W + 120)) - 60; yunduo(x, H * (.3 + i * .065), 1.2 - i * .15, `rgba(250,242,222,${.75 - i * .12})`, i + 7); }
      walkers.sort((a, b) => a.lane - b.lane);
      for (const w of walkers) {
        if (w.wait > 0) w.wait -= dt; else { w.x += w.dir * w.v * dt; if (w.x < w.x0 - 16) w.dir = 1; if (w.x > w.x0 + 16) w.dir = -1; if (Math.random() < dt * .12) w.wait = 1.5 + Math.random() * 3; }
        const sc = (ART_SCALE[w.k] || 1) * (.84 + w.lane * .08), y = H * (.75 + w.lane * .034);
        c.save(); c.translate(w.x, y - 30 * sc); c.scale(w.dir * sc, sc); drawBeast(w.k, { aw: w.aw }, T + w.ph); c.restore();
      }
    });
    g.drawImage(fg, 0, 0, W, H);
  }
  function mount(el, team, onPick) {
    cv = el; g = cv.getContext('2d'); pick = onPick; const bw = cv.clientWidth || 360, bh = cv.clientHeight || 460; W = 360; H = Math.round(360 * bh / bw); K = Math.min(3, (window.devicePixelRatio || 1) * bw / 360); cv.width = Math.round(W * K); cv.height = Math.round(H * K);
    paint(); walkers = team.map((k, i) => ({ k, x: 40 + i * (W - 80) / Math.max(1, team.length - 1), x0: 40 + i * (W - 80) / Math.max(1, team.length - 1), dir: i % 2 ? -1 : 1, v: 5 + (i * 37 % 5), lane: i % 2, ph: i * 1.7, wait: i * .8, aw: 0 }));
    cv.onclick = e => { const b = cv.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * W, y = (e.clientY - b.top) / b.height * H; let best = null, bd = 40; for (const w of walkers) { const d = Math.hypot(w.x - x, (H * .72 - y) * .6); if (d < bd) { bd = d; best = w; } } if (best && pick) pick(best.k); };
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
  }
  return { mount, repaint() { if (cv && cv.isConnected) paint(); } };
})();
