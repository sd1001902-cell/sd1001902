/* ================= 契斗：八位御魂师（工笔人物，半身像） =================
   画在 240×320 的竖幅里：脸在 (120,118)，宽约 60；肩在 y≈190，袍子到底。
   工笔的路数：铁线描勾轮廓、三白（额、鼻、下巴）留亮、两颊和眼窝淡淡晕红；丹凤眼、细眉、小口朱唇；
   头发一整块墨色，里面几十根细丝；衣服矿物色，衣纹用行云流水的长线，领缘、袖缘一道金色回纹。
   每个人身后一样标志：火、雨云、鼓、洪水与山、日、月与巫烟、九日、群兽。 */
const HERO = (() => {
  const cache = {};
  let SEED = 5; const R = () => { SEED = (SEED * 16807) % 2147483647; return SEED / 2147483647; }, rr = (a, b) => a + R() * (b - a);
  const LINE = '#5a3826', INK = '#16120e';
  const P = (g, pts, close) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); if (close) g.closePath(); };
  const cb = (g, ...a) => g.bezierCurveTo(...a), qd = (g, ...a) => g.quadraticCurveTo(...a);
  // 一笔：起笔重、收笔尖
  function stroke(g, x0, y0, cx, cy, x1, y1, w0, w1, col) { const oc = c; c = g; try { brushP(qPts(x0, y0, cx, cy, x1, y1, 14), u => w0 + (w1 - w0) * u, col); } finally { c = oc; } }
  function leaf(g, x0, y0, cx, cy, x1, y1, w, col) { const oc = c; c = g; try { brushP(qPts(x0, y0, cx, cy, x1, y1, 16), u => w * Math.pow(Math.sin(Math.PI * Math.min(1, u)), .7), col); } finally { c = oc; } }

  /* ---------- 脸 ---------- */
  // o: male, age, sk 肤色, brow 'willow'|'sword'|'thick', beard, paint（巫的面纹）
  function face(g, o) {
    const sk = o.sk || '#f3e2c6', sh = o.sh || '#e2c49e';
    // 脖子
    g.fillStyle = sh; g.beginPath(); g.moveTo(-11, 26); g.lineTo(-12, 58); g.lineTo(12, 58); g.lineTo(11, 26); g.fill();
    g.fillStyle = 'rgba(120,70,40,.18)'; g.beginPath(); g.moveTo(-11, 30); g.quadraticCurveTo(0, 42, 11, 30); g.lineTo(11, 40); g.quadraticCurveTo(0, 50, -11, 40); g.fill();
    // 耳
    for (const s of [-1, 1]) { g.fillStyle = sh; g.beginPath(); g.ellipse(s * 26.5, -2, 4.2, 8, s * .12, 0, TAU); g.fill(); g.strokeStyle = LINE; g.lineWidth = .7; g.beginPath(); g.ellipse(s * 26.5, -2, 4.2, 8, s * .12, -Math.PI * .5, Math.PI * .5, s < 0); g.stroke(); g.beginPath(); g.arc(s * 26.5, -1, 2, s < 0 ? Math.PI * .3 : Math.PI * .7, s < 0 ? Math.PI * 1.4 : -Math.PI * .4, s > 0); g.stroke(); }
    // 脸形
    const W = o.male ? 26.5 : 25, J = o.male ? 1 : 0;
    const path = () => { g.beginPath(); g.moveTo(-W, -20); g.bezierCurveTo(-W - 1.5, 4, -W + 5 - J * 2, 24 + J * 2, -9 - J * 2, 34 + J); g.quadraticCurveTo(0, 40 + J * 2, 9 + J * 2, 34 + J); g.bezierCurveTo(W - 5 + J * 2, 24 + J * 2, W + 1.5, 4, W, -20); g.quadraticCurveTo(0, -40, -W, -20); g.closePath(); };
    path(); let gr = g.createRadialGradient(-2, -4, 4, 0, 4, 42); gr.addColorStop(0, sk); gr.addColorStop(1, sh); g.fillStyle = gr; g.fill();
    g.save(); path(); g.clip();
    // 三白留亮，两颊、眼窝晕红
    for (const s of [-1, 1]) { gr = g.createRadialGradient(s * 14, 10, 0, s * 14, 10, 13); gr.addColorStop(0, `rgba(232,120,100,${o.male ? .16 : .26})`); gr.addColorStop(1, 'rgba(232,120,100,0)'); g.fillStyle = gr; g.fillRect(-40, -40, 80, 80); }
    for (const s of [-1, 1]) { gr = g.createRadialGradient(s * 11, -7, 0, s * 11, -7, 9); gr.addColorStop(0, `rgba(200,110,90,${o.male ? .14 : .2})`); gr.addColorStop(1, 'rgba(200,110,90,0)'); g.fillStyle = gr; g.fillRect(-40, -40, 80, 80); }
    gr = g.createRadialGradient(0, -16, 0, 0, -16, 12); gr.addColorStop(0, 'rgba(255,250,240,.45)'); gr.addColorStop(1, 'rgba(255,250,240,0)'); g.fillStyle = gr; g.fillRect(-40, -40, 80, 80);
    if (o.paint) o.paint(g);
    g.restore();
    path(); g.strokeStyle = LINE; g.lineWidth = .9; g.stroke();
    // 眉
    for (const s of [-1, 1]) {
      if (o.brow === 'sword') stroke(g, s * 4, -14, s * 12, -19 - (o.browUp || 0), s * 20, -17, 2.6, .5, o.browCol || INK);
      else if (o.brow === 'thick') stroke(g, s * 4, -13, s * 12, -18, s * 20, -14, 3.4, 1, o.browCol || INK);
      else leaf(g, s * 5, -13, s * 12, -17.5, s * 19.5, -14.5, 1.9, o.browCol || '#2a1e16');
    }
    // 眼：丹凤眼，上眼线重，眼尾微挑
    for (const s of [-1, 1]) {
      const ex = s * 11.5, ey = -5;
      const eye = () => { g.beginPath(); g.moveTo(ex - s * 6.5, ey + .6); g.quadraticCurveTo(ex - s * 1, ey - 4.2, ex + s * 7, ey - 1.6); g.quadraticCurveTo(ex + s * 1, ey + 2.8, ex - s * 6.5, ey + .6); };
      eye(); g.fillStyle = '#fbf5ea'; g.fill();
      g.save(); eye(); g.clip(); g.fillStyle = o.iris || '#3a2416'; g.beginPath(); g.arc(ex + s * .4, ey - .6, 2.9, 0, TAU); g.fill(); g.fillStyle = '#0c0806'; g.beginPath(); g.arc(ex + s * .4, ey - .6, 1.4, 0, TAU); g.fill(); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(ex - 8, ey - 6, 16, 2.6); g.restore();
      g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(ex - s * .4, ey - 1.7, .6, 0, TAU); g.fill();
      stroke(g, ex - s * 6.8, ey + .6, ex - s * 1, ey - 4.6, ex + s * 7.6, ey - 2.2, 1.1, 1.9, '#1a120c');
      g.strokeStyle = 'rgba(90,56,38,.55)'; g.lineWidth = .5; g.beginPath(); g.moveTo(ex - s * 5, ey - 2.6); g.quadraticCurveTo(ex, ey - 6.2, ex + s * 6, ey - 3.8); g.stroke();
      g.strokeStyle = 'rgba(90,56,38,.45)'; g.lineWidth = .5; g.beginPath(); g.moveTo(ex - s * 5, ey + 1.6); g.quadraticCurveTo(ex + s * 1, ey + 3.2, ex + s * 6, ey - .6); g.stroke();
    }
    // 鼻
    g.strokeStyle = 'rgba(90,56,38,.6)'; g.lineWidth = .7; g.beginPath(); g.moveTo(-2.6, -6); g.quadraticCurveTo(-3.6, 4, -4.4, 10); g.stroke();
    g.beginPath(); g.moveTo(-5.4, 11.5); g.quadraticCurveTo(-3, 13.6, 0, 12.6); g.quadraticCurveTo(3, 13.6, 5.2, 11.4); g.stroke();
    // 口：小口朱唇
    const mw = o.male ? 7.5 : 6, my = 21;
    g.fillStyle = o.lip || (o.male ? '#a8564a' : '#c0392b'); g.beginPath(); g.moveTo(-mw, my); g.quadraticCurveTo(-2.5, my - 3, 0, my - 1.6); g.quadraticCurveTo(2.5, my - 3, mw, my); g.quadraticCurveTo(0, my + (o.male ? 2.6 : 3.8), -mw, my); g.fill();
    g.strokeStyle = '#5a1a12'; g.lineWidth = .8; g.beginPath(); g.moveTo(-mw, my); g.quadraticCurveTo(0, my + .9, mw, my); g.stroke();
    if (o.age) { g.strokeStyle = 'rgba(90,56,38,.35)'; g.lineWidth = .6; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 7, 12); g.quadraticCurveTo(s * 11, 18, s * 10, 25); g.stroke(); g.beginPath(); g.moveTo(s * 18, -3); g.lineTo(s * 21, -1); g.stroke(); } g.beginPath(); g.moveTo(-7, -22); g.lineTo(7, -22); g.moveTo(-5, -25); g.lineTo(5, -25); g.stroke(); }
    if (o.beard) o.beard(g);
  }
  // 胡须：八字胡 + 长须（细丝）
  const beard = (len, col = '#1c1612', wide = 1) => g => {
    for (const s of [-1, 1]) stroke(g, s * 1.5, 17, s * 8, 15.5, s * 13 * wide, 21, 2.2, .3, col);
    g.strokeStyle = col; g.lineCap = 'round';
    for (let i = 0; i < 26; i++) { const x = rr(-8, 8) * wide, l = len * rr(.6, 1); g.lineWidth = rr(.35, .8); g.globalAlpha = rr(.6, .95); g.beginPath(); g.moveTo(x, 27); g.quadraticCurveTo(x * 1.2 + rr(-2, 2), 27 + l * .5, x * .6 + rr(-3, 3), 27 + l); g.stroke(); }
    g.globalAlpha = 1;
  };
  // 头发：一整块墨色，再勾细丝
  function hairMass(g, path, strands, col = INK) {
    g.fillStyle = col; path(); g.fill();
    g.save(); path(); g.clip(); g.strokeStyle = 'rgba(120,110,100,.35)'; g.lineWidth = .45;
    for (const [x0, y0, cx, cy, x1, y1, n, dx] of strands) for (let i = 0; i < n; i++) { const o = (i - n / 2) * dx; g.beginPath(); g.moveTo(x0 + o, y0); g.quadraticCurveTo(cx + o, cy, x1 + o * .6, y1); g.stroke(); }
    g.restore();
  }
  /* ---------- 袍：交领，领缘金回纹，衣纹长线 ---------- */
  function robe(g, o) {
    const col = o.col, dk = o.dk, lt = o.lt || col;
    // 肩和身
    g.beginPath(); g.moveTo(-120, 210); g.bezierCurveTo(-110, 110, -70, 78, -30, 64); g.quadraticCurveTo(0, 58, 30, 64); g.bezierCurveTo(70, 78, 110, 110, 120, 210); g.closePath();
    let gr = g.createLinearGradient(0, 60, 0, 210); gr.addColorStop(0, lt); gr.addColorStop(.5, col); gr.addColorStop(1, dk); g.fillStyle = gr; g.fill();
    g.strokeStyle = LINE; g.lineWidth = 1; g.stroke();
    // 衣纹
    g.strokeStyle = 'rgba(30,20,14,.35)'; g.lineWidth = .9; g.lineCap = 'round';
    for (const [x0, y0, cx, cy, x1, y1] of [[-60, 90, -76, 140, -70, 205], [-44, 100, -52, 150, -46, 205], [60, 90, 78, 140, 72, 205], [44, 100, 50, 150, 44, 205], [-86, 120, -96, 160, -98, 205], [86, 120, 96, 160, 98, 205]]) { g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); g.stroke(); }
    if (o.pattern) o.pattern(g);
    // 里衣（白），外领两片交叠
    g.fillStyle = o.inner || '#f2ebdc'; g.beginPath(); g.moveTo(-14, 60); g.lineTo(14, 60); g.lineTo(6, 118); g.lineTo(-6, 118); g.closePath(); g.fill();
    const band = (pts, w) => { g.fillStyle = o.trim || '#2a1f17'; P(g, pts, 1); g.fill(); };
    // 左襟压右襟
    g.fillStyle = o.trim || '#2a1f17';
    g.beginPath(); g.moveTo(-24, 62); g.lineTo(-14, 60); g.lineTo(26, 150); g.lineTo(14, 156); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(24, 62); g.lineTo(14, 60); g.lineTo(-2, 102); g.lineTo(6, 108); g.closePath(); g.fill();
    // 领缘：两道金边，中间一排小金点
    g.strokeStyle = o.gold || '#c9a24b'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(-22.5, 63); g.lineTo(15, 153); g.moveTo(-15.5, 61.5); g.lineTo(24, 149.5); g.moveTo(22.5, 63); g.lineTo(6.5, 105); g.moveTo(15.5, 61.5); g.lineTo(-.5, 102); g.stroke();
    g.fillStyle = o.gold || '#c9a24b'; for (let t = .05; t < 1; t += .1) { g.beginPath(); g.arc(-19 + t * 39, 62 + t * 90, .9, 0, TAU); g.fill(); }
    g.strokeStyle = LINE; g.lineWidth = .8; g.beginPath(); g.moveTo(-24, 62); g.lineTo(14, 156); g.stroke();
  }
  // 手：一只握东西的手
  function hand(g, x, y, s = 1, rot = 0, sk = '#f0dcbc') {
    g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
    g.fillStyle = sk; g.beginPath(); g.moveTo(-7, 6); g.quadraticCurveTo(-9, -4, -4, -8); g.lineTo(6, -8); g.quadraticCurveTo(10, -4, 8, 6); g.quadraticCurveTo(0, 10, -7, 6); g.fill();
    g.strokeStyle = LINE; g.lineWidth = .7; g.stroke();
    g.beginPath(); for (let i = 0; i < 3; i++) { g.moveTo(-5 + i * 4, -8); g.quadraticCurveTo(-4 + i * 4, -2, -5 + i * 4, 2); } g.stroke();
    g.restore();
  }
  // 宽袖：从肩到手
  function sleeve(g, x0, y0, x1, y1, w, col, dk, trim) {
    const a = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(a), ny = Math.cos(a);
    g.beginPath(); g.moveTo(x0 + nx * w * .6, y0 + ny * w * .6); g.quadraticCurveTo((x0 + x1) / 2 + nx * w * 1.1, (y0 + y1) / 2 + ny * w * 1.1, x1 + nx * w, y1 + ny * w); g.lineTo(x1 - nx * w, y1 - ny * w); g.quadraticCurveTo((x0 + x1) / 2 - nx * w * .5, (y0 + y1) / 2 - ny * w * .5, x0 - nx * w * .6, y0 - ny * w * .6); g.closePath();
    const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, col); gr.addColorStop(1, dk); g.fillStyle = gr; g.fill(); g.strokeStyle = LINE; g.lineWidth = .9; g.stroke();
    g.strokeStyle = trim || '#c9a24b'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(x1 + nx * w, y1 + ny * w); g.lineTo(x1 - nx * w, y1 - ny * w); g.stroke();
  }
  /* ---------- 背后的标志 ---------- */
  function halo(g, col, r = 74) { const gr = g.createRadialGradient(120, 112, 8, 120, 112, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 240, 320); }
  function cloudRow(g, y, col, n = 6) { for (let i = 0; i < n; i++) { const x = 10 + i * 46 + (i % 2) * 10; g.fillStyle = col; for (const [dx, dy, r] of [[0, 0, 12], [12, -4, 10], [22, 2, 8], [-10, 3, 8]]) { g.beginPath(); g.arc(x + dx, y + dy, r, 0, TAU); g.fill(); } } }
  const BG = {
    suiren: g => { halo(g, 'rgba(255,150,60,.55)', 110); for (let i = 0; i < 9; i++) { const x = 30 + i * 23, h = 60 + (i % 3) * 24; g.fillStyle = `rgba(${200 + (i % 2) * 30},${70 + (i % 3) * 20},30,.35)`; g.beginPath(); g.moveTo(x - 14, 220); g.quadraticCurveTo(x - 16, 220 - h * .6, x, 220 - h); g.quadraticCurveTo(x + 12, 220 - h * .5, x + 14, 220); g.fill(); } },
    pingyi: g => { halo(g, 'rgba(160,200,230,.5)', 110); g.strokeStyle = 'rgba(70,110,150,.45)'; g.lineWidth = 1; for (let i = 0; i < 40; i++) { const x = rr(0, 240), y = rr(40, 300); g.beginPath(); g.moveTo(x, y); g.lineTo(x - 4, y + 14); g.stroke(); } cloudRow(g, 46, 'rgba(230,238,244,.75)'); cloudRow(g, 34, 'rgba(160,184,206,.55)'); },
    linglun: g => { g.save(); g.translate(120, 108); const R = 92; g.fillStyle = 'rgba(122,32,20,.75)'; g.beginPath(); g.arc(0, 0, R + 8, 0, TAU); g.fill(); g.fillStyle = 'rgba(236,222,190,.85)'; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill(); g.strokeStyle = 'rgba(122,32,20,.5)'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, R * .6, 0, TAU); g.stroke(); for (let i = 0; i < 3; i++) { g.save(); g.rotate(i * TAU / 3); g.beginPath(); g.arc(R * .22, 0, R * .22, Math.PI, 0); g.stroke(); g.restore(); } g.fillStyle = '#d8a84a'; for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; g.beginPath(); g.arc(Math.cos(a) * (R + 4), Math.sin(a) * (R + 4), 2.2, 0, TAU); g.fill(); } g.restore(); },
    yu: g => { halo(g, 'rgba(220,190,120,.45)', 110); g.fillStyle = 'rgba(60,100,110,.5)'; for (const [x, h, w] of [[30, 120, 46], [70, 90, 40], [190, 130, 50], [222, 90, 40]]) { g.beginPath(); g.moveTo(x - w, 230); g.lineTo(x, 230 - h); g.lineTo(x + w, 230); g.fill(); } g.strokeStyle = 'rgba(40,80,100,.6)'; g.lineWidth = 1.2; for (let r = 0; r < 4; r++) for (let x = -10; x < 250; x += 26) { const y = 250 + r * 14; g.beginPath(); g.arc(x + r * 9, y, 10, Math.PI, Math.PI * 1.9); g.stroke(); } },
    xihe: g => { g.save(); g.translate(120, 100); const gr = g.createRadialGradient(0, 0, 10, 0, 0, 96); gr.addColorStop(0, 'rgba(255,220,120,.95)'); gr.addColorStop(.55, 'rgba(240,140,50,.75)'); gr.addColorStop(1, 'rgba(240,140,50,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 96, 0, TAU); g.fill(); g.strokeStyle = 'rgba(200,90,30,.5)'; g.lineWidth = 1.4; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; g.beginPath(); g.moveTo(Math.cos(a) * 70, Math.sin(a) * 70); g.lineTo(Math.cos(a) * 104, Math.sin(a) * 104); g.stroke(); } g.restore(); },
    wuxian: g => { g.fillStyle = 'rgba(30,50,40,.35)'; g.fillRect(0, 0, 240, 320); g.fillStyle = 'rgba(230,236,210,.85)'; g.beginPath(); g.arc(120, 96, 70, 0, TAU); g.fill(); g.fillStyle = 'rgba(160,180,140,.4)'; g.beginPath(); g.arc(146, 80, 18, 0, TAU); g.fill(); g.strokeStyle = 'rgba(90,120,80,.5)'; g.lineWidth = 3; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(20 + i * 50, 300); g.bezierCurveTo(10 + i * 50, 240, 40 + i * 50, 200, 20 + i * 50, 150); g.stroke(); } },
    yi: g => { halo(g, 'rgba(240,200,140,.35)', 120); for (let i = 0; i < 9; i++) { const a = -Math.PI * .95 + i / 8 * Math.PI * .9, x = 120 + Math.cos(a) * 100, y = 112 + Math.sin(a) * 82; g.fillStyle = i === 8 ? 'rgba(80,60,40,.35)' : 'rgba(210,70,40,.7)'; g.beginPath(); g.arc(x, y, 10, 0, TAU); g.fill(); if (i !== 8) { g.strokeStyle = 'rgba(120,30,16,.5)'; g.lineWidth = .8; g.stroke(); } } },
    boyi: g => { halo(g, 'rgba(200,210,150,.45)', 110); g.fillStyle = 'rgba(70,60,40,.35)'; const beast = (x, y, s, f) => { g.save(); g.translate(x, y); g.scale(s * f, s); g.beginPath(); g.moveTo(-20, 0); g.quadraticCurveTo(-18, -14, -2, -14); g.lineTo(10, -20); g.lineTo(14, -16); g.lineTo(18, -8); g.lineTo(12, -6); g.quadraticCurveTo(14, 4, 16, 14); g.lineTo(10, 14); g.lineTo(6, 4); g.lineTo(-10, 4); g.lineTo(-14, 14); g.lineTo(-20, 14); g.closePath(); g.fill(); g.restore(); }; beast(40, 210, 1.6, 1); beast(206, 206, 1.4, -1); beast(60, 250, 1.1, 1); beast(186, 252, 1.2, -1); },
  };

  /* ---------- 八个人 ---------- */
  const F = {};
  // 燧人：钻木取火的先民。束发红巾、短须，兽皮披肩，右手举着冒火的火钻
  F.suiren = g => {
    robe(g, { col: '#9a5a32', dk: '#5a2e16', lt: '#b8784a', trim: '#7c2014', gold: '#e0a050', inner: '#e8d4b0', pattern: g => { g.fillStyle = 'rgba(60,30,12,.5)'; for (let i = 0; i < 26; i++) { g.beginPath(); g.ellipse(rr(-100, 100), rr(90, 200), rr(3, 6), rr(2, 4), rr(0, 3), 0, TAU); g.fill(); } } });
    // 兽皮披肩的毛边
    g.fillStyle = '#d8b07a'; g.beginPath(); g.moveTo(-70, 82); for (let i = 0; i <= 14; i++) g.lineTo(-70 + i * 10, 84 + (i % 2 ? 9 : 0) + Math.abs(i - 7) * 1.5); g.lineTo(70, 70); g.quadraticCurveTo(0, 54, -70, 82); g.fill(); g.strokeStyle = LINE; g.lineWidth = .7; g.stroke();
    // 火钻
    sleeve(g, 60, 90, 96, 40, 13, '#a86a3a', '#7a4a24', '#7c2014'); hand(g, 98, 34, 1.2, -.4);
    g.strokeStyle = '#4a2e18'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(104, 50); g.lineTo(90, -24); g.stroke();
    const fl = (s, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(90 - 10 * s, -22); g.quadraticCurveTo(90 - 14 * s, -44 * s, 92, -64 * s - 4); g.quadraticCurveTo(94 + 6 * s, -46 * s, 90 + 11 * s, -22); g.quadraticCurveTo(90, -14, 90 - 10 * s, -22); g.fill(); };
    const gl = g.createRadialGradient(90, -36, 0, 90, -36, 40); gl.addColorStop(0, 'rgba(255,200,90,.6)'); gl.addColorStop(1, 'rgba(255,200,90,0)'); g.fillStyle = gl; g.fillRect(40, -90, 100, 100);
    fl(1.1, '#d8462a'); fl(.8, '#f2902c'); fl(.5, '#fff0b8');
  };
  F.suiren.head = { male: 1, age: 1, sk: '#ecd2b0', sh: '#d2a87a', brow: 'thick', browCol: '#221a12', lip: '#9a4a3a', beard: beard(14, '#241a12', 1.1),
    hair: g => { hairMass(g, () => { g.beginPath(); g.moveTo(-28, -2); g.bezierCurveTo(-36, -34, -16, -52, 2, -50); g.bezierCurveTo(24, -50, 38, -30, 28, -2); g.quadraticCurveTo(24, -22, 10, -26); g.quadraticCurveTo(0, -20, -14, -26); g.quadraticCurveTo(-24, -20, -28, -2); g.closePath(); }, [[-20, -40, -30, -20, -28, 0, 8, 1.2], [20, -40, 30, -20, 28, 0, 8, 1.2]]);
      g.fillStyle = INK; for (const [x, y, a] of [[-22, -40, -2.4], [-8, -50, -1.8], [8, -50, -1.3], [22, -42, -.7], [-30, -20, -2.8], [30, -20, -.3]]) { g.beginPath(); g.moveTo(x - 4, y + 4); g.lineTo(x + Math.cos(a) * 16, y + Math.sin(a) * 16); g.lineTo(x + 4, y + 4); g.fill(); }
      g.fillStyle = '#b8321f'; g.beginPath(); g.moveTo(-29, -18); g.quadraticCurveTo(0, -30, 29, -18); g.lineTo(28, -12); g.quadraticCurveTo(0, -24, -28, -12); g.fill(); stroke(g, -28, -16, -40, -8, -44, 10, 3, .8, '#b8321f'); stroke(g, -28, -14, -36, -2, -36, 16, 2.4, .6, '#8a2414'); } };
  // 屏翳：雨师。白衣青袍、长发半束、玉簪，手托一盏雨云
  F.pingyi = g => {
    robe(g, { col: '#2f6a90', dk: '#163248', lt: '#4f8ab0', trim: '#e8eef2', gold: '#9ad0e8', inner: '#f2f6f8', pattern: g => { g.strokeStyle = 'rgba(232,240,246,.45)'; g.lineWidth = 1.2; for (let i = 0; i < 7; i++) { const x = -96 + i * 32, y = 186 + (i % 2) * 8; g.beginPath(); g.arc(x, y, 7, Math.PI * .2, Math.PI * 1.9); g.arc(x + 3, y - .5, 3, Math.PI * 1.9, Math.PI * .9, true); g.stroke(); } } });
    sleeve(g, -60, 92, -92, 60, 14, '#3a78a0', '#1e4664', '#e8eef2'); hand(g, -94, 52, 1.15, .3);
    const cy = 22; g.fillStyle = 'rgba(230,238,244,.95)'; for (const [x, y, r] of [[-104, cy, 12], [-90, cy - 8, 14], [-74, cy - 1, 12], [-92, cy + 6, 12]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
    g.strokeStyle = 'rgba(90,120,150,.8)'; g.lineWidth = 1; for (const [x, y, r] of [[-98, cy - 2, 5], [-80, cy - 4, 4]]) { g.beginPath(); g.arc(x, y, r, Math.PI * .2, Math.PI * 1.8); g.stroke(); }
    g.strokeStyle = 'rgba(120,170,210,.85)'; g.lineWidth = 1.2; for (let i = 0; i < 7; i++) { const x = -108 + i * 6; g.beginPath(); g.moveTo(x, cy + 18 + (i % 2) * 3); g.lineTo(x - 3, cy + 30 + (i % 2) * 3); g.stroke(); }
  };
  F.pingyi.head = { male: 1, sk: '#f4e6d0', sh: '#dcc4a4', brow: 'sword', browCol: '#1a1612', iris: '#2a2a30',
    hair: g => { hairMass(g, () => { g.beginPath(); g.moveTo(-27, 4); g.bezierCurveTo(-34, -30, -18, -46, 0, -46); g.bezierCurveTo(18, -46, 34, -30, 27, 4); g.quadraticCurveTo(22, -20, 4, -26); g.quadraticCurveTo(0, -22, -4, -26); g.quadraticCurveTo(-22, -20, -27, 4); g.closePath(); }, [[-4, -44, -20, -36, -26, -4, 10, 1], [4, -44, 20, -36, 26, -4, 10, 1]]);
      // 披下来的长发
      hairMass(g, () => { g.beginPath(); g.moveTo(-27, -6); g.quadraticCurveTo(-36, 40, -40, 96); g.lineTo(-26, 96); g.quadraticCurveTo(-22, 40, -22, 0); g.closePath(); }, [[-30, 0, -34, 50, -34, 96, 5, 1.4]]);
      hairMass(g, () => { g.beginPath(); g.moveTo(27, -6); g.quadraticCurveTo(36, 40, 40, 96); g.lineTo(26, 96); g.quadraticCurveTo(22, 40, 22, 0); g.closePath(); }, [[30, 0, 34, 50, 34, 96, 5, 1.4]]);
      g.fillStyle = INK; g.beginPath(); g.ellipse(0, -52, 12, 9, 0, 0, TAU); g.fill();
      g.fillStyle = '#e8eef2'; g.fillRect(-14, -50, 28, 3); g.strokeStyle = '#6ab89a'; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(-26, -58); g.lineTo(24, -48); g.stroke(); g.fillStyle = '#9ae0c4'; g.beginPath(); g.arc(-26, -58, 3, 0, TAU); g.fill(); } };
  // 伶伦：黄帝乐官。进贤冠、紫袍，双手执鼓槌，身后一面大鼓
  F.linglun = g => {
    robe(g, { col: '#5e3c8e', dk: '#2a1a44', lt: '#7a58a8', trim: '#2a1a10', gold: '#e0b050', inner: '#f2ebdc', pattern: g => { g.fillStyle = 'rgba(224,176,80,.35)'; for (let i = 0; i < 12; i++) { const x = -90 + (i % 6) * 36, y = 150 + Math.floor(i / 6) * 34; g.beginPath(); g.arc(x, y, 5, 0, TAU); g.fill(); } } });
    sleeve(g, 58, 92, 92, 52, 13, '#6a48a0', '#3a2462', '#e0b050'); hand(g, 94, 46, 1.1, -.2);
    sleeve(g, -58, 92, -88, 62, 13, '#6a48a0', '#3a2462', '#e0b050'); hand(g, -90, 56, 1.1, .2);
    for (const [x0, y0, x1, y1] of [[96, 52, 120, -6], [-92, 62, -116, 4]]) { g.strokeStyle = '#5a3a1c'; g.lineWidth = 3.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.fillStyle = '#b8321f'; g.beginPath(); g.arc(x1, y1, 6, 0, TAU); g.fill(); g.strokeStyle = LINE; g.lineWidth = .8; g.stroke(); }
  };
  F.linglun.head = { male: 1, age: 1, sk: '#f0dcbc', sh: '#d6b890', brow: 'sword', browUp: 1, beard: beard(22, '#1c1915', .9),
    hair: g => { hairMass(g, () => { g.beginPath(); g.moveTo(-27, 0); g.bezierCurveTo(-32, -30, -16, -42, 0, -42); g.bezierCurveTo(16, -42, 32, -30, 27, 0); g.quadraticCurveTo(22, -20, 0, -24); g.quadraticCurveTo(-22, -20, -27, 0); g.closePath(); }, [[-2, -40, -18, -32, -26, -4, 10, 1], [2, -40, 18, -32, 26, -4, 10, 1]]);
      // 进贤冠：黑漆冠梁
      g.fillStyle = '#1c1820'; g.beginPath(); g.moveTo(-18, -36); g.lineTo(-22, -76); g.quadraticCurveTo(0, -90, 22, -76); g.lineTo(18, -36); g.closePath(); g.fill(); g.strokeStyle = '#e0b050'; g.lineWidth = 1.4; g.stroke();
      g.fillStyle = '#e0b050'; g.fillRect(-20, -44, 40, 4); g.fillRect(-21, -70, 42, 3); g.strokeStyle = '#e0b050'; g.lineWidth = 2; g.beginPath(); g.moveTo(-34, -58); g.lineTo(34, -58); g.stroke(); g.fillStyle = '#9ae0c4'; g.beginPath(); g.arc(34, -58, 3, 0, TAU); g.fill();
      g.strokeStyle = '#1c1820'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-18, -38); g.quadraticCurveTo(-30, 0, -26, 30); g.moveTo(18, -38); g.quadraticCurveTo(30, 0, 26, 30); g.stroke(); } };
  // 禹：治水。斗笠、短褐，手持耒，身后山与洪水
  F.yu = g => {
    robe(g, { col: '#8a7a52', dk: '#4a3e24', lt: '#a8986a', trim: '#3a2e1a', gold: '#d8b060', inner: '#e8dcc0', pattern: g => { g.strokeStyle = 'rgba(40,30,16,.3)'; g.lineWidth = .7; for (let y = 100; y < 210; y += 6) { g.beginPath(); g.moveTo(-110, y); g.lineTo(110, y + 3); g.stroke(); } } });
    // 蓑衣（草编披肩）
    g.fillStyle = '#7a6a3a'; g.beginPath(); g.moveTo(-74, 80); g.quadraticCurveTo(0, 54, 74, 80); g.lineTo(82, 118); g.quadraticCurveTo(0, 104, -82, 118); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(40,30,10,.55)'; g.lineWidth = .8; for (let i = 0; i < 40; i++) { const x = -80 + i * 4; g.beginPath(); g.moveTo(x, 78 + Math.abs(x) * .1); g.lineTo(x + rr(-2, 2), 116 - Math.abs(x) * .05); g.stroke(); }
    sleeve(g, 60, 96, 92, 66, 14, '#8a7a52', '#4a3e24', '#3a2e1a'); hand(g, 94, 60, 1.2, -.1);
    g.strokeStyle = '#4a3420'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(100, 210); g.lineTo(92, -30); g.stroke();
    g.fillStyle = '#6a7470'; g.beginPath(); g.moveTo(80, -34); g.lineTo(104, -34); g.lineTo(100, -6); g.quadraticCurveTo(92, 2, 84, -6); g.closePath(); g.fill(); g.strokeStyle = '#2a302e'; g.lineWidth = 1; g.stroke();
  };
  F.yu.head = { male: 1, age: 1, sk: '#e6c8a0', sh: '#c49c70', brow: 'thick', beard: beard(18, '#1e1812', 1.2), lip: '#8a4a3a',
    hair: g => { hairMass(g, () => { g.beginPath(); g.moveTo(-27, 0); g.bezierCurveTo(-30, -26, -14, -36, 0, -36); g.bezierCurveTo(14, -36, 30, -26, 27, 0); g.quadraticCurveTo(22, -18, 0, -22); g.quadraticCurveTo(-22, -18, -27, 0); g.closePath(); }, []);
      // 斗笠
      g.save(); g.translate(0, -34); const gr = g.createLinearGradient(0, -30, 0, 8); gr.addColorStop(0, '#d8b878'); gr.addColorStop(1, '#8a6a3a'); g.fillStyle = gr; g.beginPath(); g.moveTo(-62, 10); g.quadraticCurveTo(-30, -6, 0, -34); g.quadraticCurveTo(30, -6, 62, 10); g.quadraticCurveTo(0, 2, -62, 10); g.fill();
      g.strokeStyle = 'rgba(70,50,20,.6)'; g.lineWidth = .7; for (let i = -8; i <= 8; i++) { g.beginPath(); g.moveTo(0, -32); g.lineTo(i * 7.6, 8 - Math.abs(i) * .2); g.stroke(); }
      g.strokeStyle = LINE; g.lineWidth = 1; g.beginPath(); g.moveTo(-62, 10); g.quadraticCurveTo(0, 2, 62, 10); g.stroke(); g.restore();
      g.strokeStyle = '#3a2a18'; g.lineWidth = 1; g.beginPath(); g.moveTo(-24, -14); g.quadraticCurveTo(-26, 20, -8, 36); g.moveTo(24, -14); g.quadraticCurveTo(26, 20, 8, 36); g.stroke(); } };
  // 羲和：日母。高髻金步摇，朱红大袖衫，双手捧日
  F.xihe = g => {
    robe(g, { col: '#c0402a', dk: '#7a1c10', lt: '#de6a44', trim: '#e8b84a', gold: '#7a1c10', inner: '#fbf0dc', pattern: g => { g.strokeStyle = 'rgba(248,210,120,.5)'; g.lineWidth = 1.1; for (let i = 0; i < 8; i++) { const x = -98 + i * 28, y = 170 + (i % 2) * 14; g.beginPath(); g.arc(x, y, 6, 0, TAU); g.stroke(); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; g.beginPath(); g.moveTo(x + Math.cos(a) * 8, y + Math.sin(a) * 8); g.lineTo(x + Math.cos(a) * 11, y + Math.sin(a) * 11); g.stroke(); } } } });
    // 披帛
    g.strokeStyle = 'rgba(250,230,200,.9)'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(-70, 86); g.bezierCurveTo(-110, 120, -90, 180, -112, 230); g.stroke(); g.beginPath(); g.moveTo(70, 86); g.bezierCurveTo(110, 120, 90, 180, 112, 230); g.stroke();
    sleeve(g, -52, 96, -26, 150, 16, '#d04e32', '#8a2414', '#e8b84a'); sleeve(g, 52, 96, 26, 150, 16, '#d04e32', '#8a2414', '#e8b84a');
    hand(g, -18, 150, 1.1, .5); hand(g, 18, 150, 1.1, -.5);
    const gl = g.createRadialGradient(0, 134, 0, 0, 134, 34); gl.addColorStop(0, '#fff6d0'); gl.addColorStop(.45, '#f8c040'); gl.addColorStop(.8, 'rgba(240,120,40,.6)'); gl.addColorStop(1, 'rgba(240,120,40,0)'); g.fillStyle = gl; g.beginPath(); g.arc(0, 134, 34, 0, TAU); g.fill();
    g.fillStyle = '#e8902a'; g.beginPath(); g.arc(0, 134, 14, 0, TAU); g.fill(); g.fillStyle = '#16120e'; g.beginPath(); g.moveTo(-8, 134); g.quadraticCurveTo(-2, 126, 6, 130); g.lineTo(10, 128); g.lineTo(8, 133); g.quadraticCurveTo(2, 140, -8, 134); g.fill();
  };
  F.xihe.head = { sk: '#f8ead6', sh: '#e8cfb0', brow: 'willow', lip: '#c8321f',
    paint: g => { g.fillStyle = '#c8321f'; g.beginPath(); g.moveTo(0, -30); g.lineTo(3, -25); g.lineTo(0, -20); g.lineTo(-3, -25); g.closePath(); g.fill(); for (const s of [-1, 1]) { g.fillStyle = 'rgba(200,50,30,.55)'; g.beginPath(); g.arc(s * 16, 18, 1.6, 0, TAU); g.fill(); } },
    hair: g => { hairMass(g, () => { g.beginPath(); g.moveTo(-26, 4); g.bezierCurveTo(-36, -24, -22, -42, 0, -42); g.bezierCurveTo(22, -42, 36, -24, 26, 4); g.quadraticCurveTo(20, -18, 0, -26); g.quadraticCurveTo(-20, -18, -26, 4); g.closePath(); }, [[0, -40, -18, -34, -25, 0, 10, 1], [0, -40, 18, -34, 25, 0, 10, 1]]);
      // 高髻
      hairMass(g, () => { g.beginPath(); g.moveTo(-14, -38); g.bezierCurveTo(-30, -60, -20, -90, 0, -92); g.bezierCurveTo(20, -90, 30, -60, 14, -38); g.closePath(); }, [[0, -90, -14, -70, -10, -40, 8, 1.2]]);
      // 金步摇、日形冠
      g.fillStyle = '#e8b84a'; g.beginPath(); g.arc(0, -66, 9, 0, TAU); g.fill(); g.strokeStyle = '#7a4a10'; g.lineWidth = 1; g.stroke(); g.strokeStyle = '#e8b84a'; g.lineWidth = 1.6; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.beginPath(); g.moveTo(Math.cos(a) * 11, -66 + Math.sin(a) * 11); g.lineTo(Math.cos(a) * 15, -66 + Math.sin(a) * 15); g.stroke(); }
      for (const s of [-1, 1]) { g.strokeStyle = '#e8b84a'; g.lineWidth = 2; g.beginPath(); g.moveTo(s * 10, -50); g.lineTo(s * 34, -62); g.stroke(); for (let k = 0; k < 3; k++) { g.fillStyle = k % 2 ? '#c8321f' : '#9ae0c4'; g.beginPath(); g.arc(s * (30 - k * 2), -56 + k * 8, 2.4, 0, TAU); g.fill(); g.strokeStyle = 'rgba(232,184,74,.8)'; g.lineWidth = .6; g.beginPath(); g.moveTo(s * 32, -60); g.lineTo(s * (30 - k * 2), -56 + k * 8); g.stroke(); } } } };
  // 巫咸：大巫。傩面纹、鹿角羽冠，青绿法衣，一手摇铜铃
  F.wuxian = g => {
    robe(g, { col: '#3a6a4a', dk: '#1a3424', lt: '#5a8a62', trim: '#1a1410', gold: '#c8d070', inner: '#e8e4c8', pattern: g => { g.strokeStyle = 'rgba(220,210,140,.45)'; g.lineWidth = 1.2; for (let i = 0; i < 6; i++) { const x = -90 + i * 36; g.beginPath(); g.moveTo(x - 8, 196); g.lineTo(x, 180); g.lineTo(x + 8, 196); g.moveTo(x - 5, 188); g.lineTo(x + 5, 188); g.stroke(); } } });
    // 骨珠项链
    for (let i = 0; i < 15; i++) { const a = Math.PI * .15 + i / 14 * Math.PI * .7, x = Math.cos(a) * 46, y = 70 + Math.sin(a) * 26; g.fillStyle = i % 3 ? '#efe4c8' : '#b8321f'; g.beginPath(); g.ellipse(x, y, 3, 4, 0, 0, TAU); g.fill(); g.strokeStyle = LINE; g.lineWidth = .5; g.stroke(); }
    sleeve(g, 60, 92, 92, 56, 13, '#4a7a58', '#1e3a28', '#c8d070'); hand(g, 94, 50, 1.1, -.3);
    g.strokeStyle = '#5a3a1c'; g.lineWidth = 2; g.beginPath(); g.moveTo(96, 42); g.lineTo(100, 14); g.stroke();
    const bell = (x, y) => { const gr = g.createLinearGradient(x - 9, y, x + 9, y); gr.addColorStop(0, '#5a7a6a'); gr.addColorStop(.5, '#b8c8a0'); gr.addColorStop(1, '#4a6458'); g.fillStyle = gr; g.beginPath(); g.moveTo(x - 6, y - 10); g.quadraticCurveTo(x - 10, y + 6, x - 11, y + 10); g.lineTo(x + 11, y + 10); g.quadraticCurveTo(x + 10, y + 6, x + 6, y - 10); g.closePath(); g.fill(); g.strokeStyle = '#2a3a30'; g.lineWidth = .8; g.stroke(); };
    bell(100, 4);
    sleeve(g, -60, 92, -86, 120, 13, '#4a7a58', '#1e3a28', '#c8d070'); hand(g, -88, 124, 1.05, .6);
    g.strokeStyle = 'rgba(200,220,190,.5)'; g.lineWidth = 2; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-90 + i * 4, 112); g.bezierCurveTo(-110 + i * 6, 80, -70 + i * 4, 60, -96 + i * 8, 20); g.stroke(); }
  };
  F.wuxian.head = { male: 1, sk: '#e8d4b4', sh: '#c8aa84', brow: 'sword', iris: '#2a1a10', lip: '#7a2a20',
    paint: g => { g.fillStyle = 'rgba(30,30,30,.82)'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 4, -10); g.quadraticCurveTo(s * 14, -16, s * 24, -10); g.lineTo(s * 22, -4); g.quadraticCurveTo(s * 14, -9, s * 6, -6); g.closePath(); g.fill(); } g.fillStyle = 'rgba(180,40,20,.8)'; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { g.fillRect(s * (10 + i * 4) - .8, 6, 1.6, 8); } g.fillRect(-1, -34, 2, 14); },
    hair: g => { hairMass(g, () => { g.beginPath(); g.moveTo(-28, 10); g.bezierCurveTo(-34, -28, -18, -42, 0, -42); g.bezierCurveTo(18, -42, 34, -28, 28, 10); g.quadraticCurveTo(22, -16, 0, -24); g.quadraticCurveTo(-22, -16, -28, 10); g.closePath(); }, [[0, -40, -18, -32, -27, 6, 10, 1], [0, -40, 18, -32, 27, 6, 10, 1]]);
      // 鹿角、羽冠
      for (const s of [-1, 1]) { g.strokeStyle = '#d8c8a0'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(s * 14, -38); g.quadraticCurveTo(s * 30, -70, s * 26, -96); g.stroke(); g.lineWidth = 3; g.beginPath(); g.moveTo(s * 22, -62); g.lineTo(s * 40, -74); g.moveTo(s * 26, -80); g.lineTo(s * 40, -92); g.moveTo(s * 20, -52); g.lineTo(s * 34, -54); g.stroke(); g.strokeStyle = LINE; g.lineWidth = .6; g.stroke(); }
      g.fillStyle = '#1a1410'; g.fillRect(-26, -42, 52, 8); g.strokeStyle = '#c8d070'; g.lineWidth = 1; g.strokeRect(-26, -42, 52, 8);
      for (let i = 0; i < 5; i++) { const x = -16 + i * 8; g.fillStyle = i % 2 ? '#3a6a8a' : '#c8a040'; g.beginPath(); g.ellipse(x, -50, 3, 9, (i - 2) * .18, 0, TAU); g.fill(); } } };
  // 羿：射日的英雄。抹额、劲装，左手持弓，背后箭囊
  F.yi = g => {
    robe(g, { col: '#2e6a5c', dk: '#143a32', lt: '#4a8a78', trim: '#2a1a10', gold: '#e0b860', inner: '#ece4d0', pattern: g => { g.fillStyle = '#5a3a1c'; g.beginPath(); g.moveTo(-110, 150); g.lineTo(110, 132); g.lineTo(110, 140); g.lineTo(-110, 158); g.fill(); } });
    // 箭囊、羽箭
    g.save(); g.translate(-64, 76); g.rotate(-.4); g.fillStyle = '#6a4224'; g.fillRect(-9, -10, 18, 70); g.strokeStyle = '#e0b860'; g.lineWidth = 1.2; g.strokeRect(-9, -10, 18, 70); for (let i = 0; i < 5; i++) { g.strokeStyle = '#3a2a18'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-6 + i * 3, -10); g.lineTo(-6 + i * 3, -40); g.stroke(); g.fillStyle = i % 2 ? '#efe4c8' : '#b8321f'; g.beginPath(); g.moveTo(-6 + i * 3, -40); g.lineTo(-8 + i * 3, -30); g.lineTo(-4 + i * 3, -30); g.fill(); } g.restore();
    // 弓
    sleeve(g, 60, 96, 96, 92, 13, '#3a7a68', '#1a4a3e', '#e0b860'); hand(g, 100, 92, 1.2, 1.4);
    g.strokeStyle = '#6a3a18'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(104, -40); g.bezierCurveTo(140, 20, 140, 160, 104, 220); g.stroke(); g.strokeStyle = '#e0b860'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(104, -40); g.bezierCurveTo(140, 20, 140, 160, 104, 220); g.stroke();
    g.strokeStyle = '#efe4c8'; g.lineWidth = .9; g.beginPath(); g.moveTo(104, -40); g.lineTo(104, 220); g.stroke();
  };
  F.yi.head = { male: 1, sk: '#ecd2ac', sh: '#cca47a', brow: 'sword', browUp: 2, iris: '#2a1810', lip: '#9a4a3a',
    hair: g => { hairMass(g, () => { g.beginPath(); g.moveTo(-27, 0); g.bezierCurveTo(-32, -30, -16, -44, 0, -44); g.bezierCurveTo(16, -44, 32, -30, 27, 0); g.quadraticCurveTo(22, -20, 0, -24); g.quadraticCurveTo(-22, -20, -27, 0); g.closePath(); }, [[0, -42, -18, -34, -26, -2, 10, 1], [0, -42, 18, -34, 26, -2, 10, 1]]);
      g.fillStyle = INK; g.beginPath(); g.ellipse(0, -48, 10, 8, 0, 0, TAU); g.fill(); g.fillStyle = '#b8321f'; g.fillRect(-4, -54, 8, 12);
      // 抹额（红）飘带
      g.fillStyle = '#b8321f'; g.beginPath(); g.moveTo(-28, -18); g.quadraticCurveTo(0, -28, 28, -18); g.lineTo(28, -12); g.quadraticCurveTo(0, -22, -28, -12); g.fill(); g.fillStyle = '#e0b860'; g.beginPath(); g.arc(0, -21, 3, 0, TAU); g.fill();
      stroke(g, 28, -16, 44, -10, 52, 6, 3.4, .8, '#b8321f'); stroke(g, 28, -14, 40, 0, 44, 18, 2.6, .6, '#8a2414'); } };
  // 伯益：驭兽、调驯鸟兽。皮帽、兽皮坎肩，肩上立一只玄鸟，手持牧鞭
  F.boyi = g => {
    robe(g, { col: '#7a6a44', dk: '#3e3420', lt: '#9a8a5c', trim: '#3a2a18', gold: '#c8a860', inner: '#ece4cc', pattern: null });
    // 兽皮坎肩
    g.fillStyle = '#b89060'; g.beginPath(); g.moveTo(-76, 84); g.quadraticCurveTo(0, 60, 76, 84); g.lineTo(70, 140); g.quadraticCurveTo(0, 128, -70, 140); g.closePath(); g.fill();
    g.fillStyle = 'rgba(70,46,20,.55)'; for (let i = 0; i < 16; i++) { g.beginPath(); g.ellipse(rr(-66, 66), rr(84, 134), rr(3, 6), rr(2, 4), rr(0, 3), 0, TAU); g.fill(); } g.strokeStyle = LINE; g.lineWidth = .8; g.beginPath(); g.moveTo(-70, 140); g.quadraticCurveTo(0, 128, 70, 140); g.stroke();
    sleeve(g, -60, 96, -92, 70, 13, '#8a7a50', '#4a3e24', '#3a2a18'); hand(g, -94, 64, 1.15, .2);
    g.strokeStyle = '#4a3018'; g.lineWidth = 3.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(-96, 72); g.lineTo(-110, -40); g.stroke(); g.strokeStyle = '#3a2a18'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-110, -40); g.bezierCurveTo(-80, -60, -60, -20, -76, -4); g.stroke();
    // 肩上玄鸟
    g.save(); g.translate(70, 60); g.fillStyle = '#1e1e26'; g.beginPath(); g.moveTo(-14, 6); g.quadraticCurveTo(-16, -14, 0, -16); g.quadraticCurveTo(10, -18, 14, -10); g.lineTo(22, -8); g.lineTo(14, -4); g.quadraticCurveTo(12, 8, 0, 10); g.lineTo(-26, 22); g.lineTo(-16, 8); g.closePath(); g.fill();
    g.fillStyle = '#3a3a5a'; g.beginPath(); g.moveTo(-8, -4); g.quadraticCurveTo(-24, 0, -30, 14); g.quadraticCurveTo(-14, 8, -4, 4); g.fill(); g.fillStyle = '#e0b040'; g.beginPath(); g.arc(8, -10, 1.8, 0, TAU); g.fill(); g.fillStyle = '#c8321f'; g.beginPath(); g.moveTo(-2, -16); g.lineTo(2, -24); g.lineTo(4, -15); g.fill(); g.restore();
  };
  F.boyi.head = { male: 1, age: 1, sk: '#e4c8a0', sh: '#c4a074', brow: 'thick', beard: beard(16, '#2a2018', 1), lip: '#8a4a3a',
    hair: g => { hairMass(g, () => { g.beginPath(); g.moveTo(-27, 2); g.bezierCurveTo(-30, -22, -16, -32, 0, -32); g.bezierCurveTo(16, -32, 30, -22, 27, 2); g.quadraticCurveTo(22, -16, 0, -20); g.quadraticCurveTo(-22, -16, -27, 2); g.closePath(); }, []);
      // 皮帽：毛边
      const gr = g.createLinearGradient(0, -70, 0, -20); gr.addColorStop(0, '#8a6a40'); gr.addColorStop(1, '#5a4224'); g.fillStyle = gr; g.beginPath(); g.moveTo(-30, -20); g.bezierCurveTo(-34, -56, -14, -72, 0, -72); g.bezierCurveTo(14, -72, 34, -56, 30, -20); g.closePath(); g.fill();
      g.fillStyle = '#d8c0a0'; g.beginPath(); g.moveTo(-32, -18); for (let i = 0; i <= 16; i++) g.lineTo(-32 + i * 4, -26 + (i % 2 ? -4 : 2)); g.lineTo(32, -14); g.quadraticCurveTo(0, -20, -32, -14); g.fill();
      g.strokeStyle = 'rgba(40,24,10,.5)'; g.lineWidth = .6; for (let i = 0; i < 14; i++) { const x = -26 + i * 4; g.beginPath(); g.moveTo(x, -66 + Math.abs(x) * .3); g.lineTo(x + 2, -34); g.stroke(); }
      g.fillStyle = '#c8321f'; g.beginPath(); g.arc(0, -72, 4, 0, TAU); g.fill(); } };

  /* ---------- 合成：竖幅（选职业用）、团扇（对战用） ---------- */
  const TONE = { suiren: ['#f3dcc0', '#c98a58'], pingyi: ['#e6eef0', '#9ab8c8'], linglun: ['#efe4d8', '#b8a0c0'], yu: ['#ece2c8', '#b8a478'], xihe: ['#f8e8c8', '#e0a060'], wuxian: ['#e2e6d4', '#8aa088'], yi: ['#ece6d4', '#a8b89c'], boyi: ['#ece4cc', '#b0a47c'] };
  function figure(g, k) {
    const T = TONE[k] || ['#efe4cc', '#b8a07a']; let gr = g.createLinearGradient(0, 0, 0, 320); gr.addColorStop(0, T[0]); gr.addColorStop(1, T[1]); g.fillStyle = gr; g.fillRect(0, 0, 240, 320);
    SEED = 7 + k.length; if (BG[k]) BG[k](g);
    g.save(); g.translate(120, 116); g.scale(1.14, 1.14); F[k](g); const H = F[k].head; face(g, H); if (H.hair) H.hair(g); g.restore();
  }
  // 竖幅：w×h（3:4），帛面质感、四周压暗
  function card(k, w = 240, h = 320) {
    const key = 'c' + k + w + 'x' + h; if (cache[key]) return cache[key];
    const cv = document.createElement('canvas'); cv.width = w * 2; cv.height = h * 2; const g = cv.getContext('2d'); g.scale(w * 2 / 240, h * 2 / 320);
    figure(g, k);
    const gr = g.createRadialGradient(120, 150, 90, 120, 160, 210); gr.addColorStop(0, 'rgba(40,24,12,0)'); gr.addColorStop(1, 'rgba(40,24,12,.4)'); g.fillStyle = gr; g.fillRect(0, 0, 240, 320);
    return cache[key] = cv.toDataURL('image/jpeg', .9);
  }
  // 团扇用：直接画进别人给的画布（以头为中心）。cx,cy 圆心，D 直径
  function head(g, cx, cy, D) { g.save(); const s = D / 150; g.translate(cx - 120 * s, cy - 128 * s); g.scale(s, s); return s; }
  function drawFan(g, k, D) { g.save(); const s = D / 160; g.translate(D / 2 - 120 * s, D / 2 - 130 * s); g.scale(s, s); const k0 = k; SEED = 7 + k.length; if (BG[k0]) BG[k0](g); g.save(); g.translate(120, 118); F[k0](g); g.restore(); const H = F[k0].head; g.save(); g.translate(120, 118); face(g, H); if (H.hair) H.hair(g); g.restore(); g.restore(); }
  return { card, drawFan, has: k => !!F[k], TONE };
})();
