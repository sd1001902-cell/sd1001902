/* ================= 契斗对战第五版：帛画工笔 =================
   整屏是一卷手卷：中间是这一章的青绿山水帛画（对面在河那边，自己在河这边），左右是深色绫子裱边。
   零件：随从 = 海棠形开光里的立绘；主将 = 团扇；攻 = 藤黄圆；血 = 朱砂方印；符力 = 青玉璧；结束回合 = 一方朱印。
   这里只画图（canvas → dataURL，按参数缓存）；摆在哪里、点了怎样在 qdui.js。 */
const BOART = (() => {
  let SEED = 11; const R = () => { SEED = (SEED * 16807) % 2147483647; return SEED / 2147483647; }, rr = (a, b) => a + R() * (b - a);
  const cache = {};
  const CV = (w, h, k = 2) => { const cv = document.createElement('canvas'); cv.width = Math.round(w * k); cv.height = Math.round(h * k); const g = cv.getContext('2d'); g.scale(k, k); return [cv, g]; };
  const inC = (g, f) => { const oc = c; c = g; try { return f(); } finally { c = oc; } };

  /* ---------- 海棠形（四瓣、四角内凹） ---------- */
  function haitang(g, x0, y0, x1, y1, r, b) {
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; g.beginPath(); g.moveTo(x0 + r, y0);
    g.quadraticCurveTo(cx, y0 - b, x1 - r, y0); g.arc(x1, y0, r, Math.PI, Math.PI / 2, true);
    g.quadraticCurveTo(x1 + b, cy, x1, y1 - r); g.arc(x1, y1, r, Math.PI * 1.5, Math.PI, true);
    g.quadraticCurveTo(cx, y1 + b, x0 + r, y1); g.arc(x0, y1, r, 0, -Math.PI / 2, true);
    g.quadraticCurveTo(x0 - b, cy, x0, y0 + r); g.arc(x0, y0, r, Math.PI / 2, 0, true); g.closePath();
  }
  const rrect = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };

  /* ---------- 帛：底色、经纬、旧渍 ---------- */
  function silkTile() {
    if (cache.tile) return cache.tile; SEED = 3; const [cv, g] = CV(128, 128, 1);
    for (let y = 0; y < 128; y++) { g.fillStyle = `rgba(${R() < .5 ? '60,40,20' : '255,248,230'},${rr(.015, .07)})`; g.fillRect(0, y, 128, 1); }
    for (let x = 0; x < 128; x++) { g.fillStyle = `rgba(${R() < .5 ? '60,40,20' : '255,248,230'},${rr(.01, .05)})`; g.fillRect(x, 0, 1, 128); }
    for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(70,46,24,${rr(.03, .1)})`; g.fillRect(R() * 128, R() * 128, rr(.6, 2.2), .7); }
    return cache.tile = cv;
  }
  function silk(g, w, h, base) {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 14; i++) { const x = R() * w, y = R() * h, r = rr(w * .08, w * .3), gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${R() < .6 ? '150,110,60' : '255,246,220'},${rr(.05, .12)})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
  }
  function weave(g, w, h, a = 1) { g.save(); g.globalAlpha = a; g.fillStyle = g.createPattern(silkTile(), 'repeat'); g.fillRect(0, 0, w, h); g.restore(); }
  function edgeAge(g, w, h, d, a) {
    const E = [[0, 0, d, 0, 0, 0, d, h], [w, 0, w - d, 0, w - d, 0, d, h], [0, 0, 0, d, 0, 0, w, d], [0, h, 0, h - d, 0, h - d, w, d]];
    for (const [x0, y0, x1, y1, rx, ry, rw, rh] of E) { const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, `rgba(96,62,30,${a})`); gr.addColorStop(1, 'rgba(96,62,30,0)'); g.fillStyle = gr; g.fillRect(rx, ry, rw, rh); }
  }

  /* ---------- 青绿山：脊线、石青到石绿到赭石、勾线、皴、苔点 ---------- */
  function ridge(x0, x1, base, peaks) { const P = []; for (let x = x0; x <= x1; x += 2) { let y = 0; for (const [px, ph, pw] of peaks) { const t = Math.abs(x - px) / pw; if (t < 1) y = Math.max(y, ph * Math.pow(1 - t, 1.35) * (1 + .05 * Math.sin(x * .21 + px))); } y += Math.sin(x * .09) * 1.2 + Math.sin(x * .031 + base) * 2; P.push([x, base - Math.max(0, y)]); } return P; }
  function mountain(g, P, base, fade, o) {
    const top = Math.min(...P.map(p => p[1]));
    g.save(); g.beginPath(); g.moveTo(P[0][0], base + fade); P.forEach(p => g.lineTo(p[0], p[1])); g.lineTo(P[P.length - 1][0], base + fade); g.closePath();
    const gr = g.createLinearGradient(0, top, 0, base + fade);
    gr.addColorStop(0, o.c0); gr.addColorStop(.38, o.c1); gr.addColorStop(.72, o.c2); gr.addColorStop(1, 'rgba(220,200,160,0)');
    g.globalAlpha = o.a; g.fillStyle = gr; g.fill(); g.clip();
    if (o.snow) { g.fillStyle = 'rgba(250,248,240,.85)'; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); for (let i = P.length - 1; i >= 0; i--) g.lineTo(P[i][0], P[i][1] + 5 + Math.sin(i * .7) * 3 + Math.max(0, (P[i][1] - top) * -.1)); g.fill(); }
    g.strokeStyle = o.ink; g.lineWidth = .55; g.globalAlpha = o.a * .45;
    for (let i = 4; i < P.length - 4; i += o.cun) { const [x, y] = P[i]; const len = rr(10, 30) * o.s; g.beginPath(); g.moveTo(x, y + 2); g.quadraticCurveTo(x + rr(-6, 6), y + len * .5, x + rr(-9, 9), y + len); g.stroke(); }
    g.restore();
    g.save(); g.globalAlpha = o.a; g.lineJoin = 'round'; g.lineCap = 'round';
    g.strokeStyle = o.ink; g.lineWidth = .9 * o.s; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke();
    g.fillStyle = o.moss; for (let i = 3; i < P.length - 3; i += 3) if (R() < .45) { const [x, y] = P[i]; g.beginPath(); g.ellipse(x + rr(-2, 2), y + rr(1, 4), rr(.7, 1.6) * o.s, rr(.5, 1) * o.s, rr(-.4, .4), 0, TAU); g.fill(); }
    g.restore();
  }
  /* ---------- 祥云：先描所有圆、再填，就只剩外轮廓；里面一笔卷 ---------- */
  function cloud(g, x, y, s, a = 1, fill = '#f4ecd8', ink = '92,70,48') {
    const C = [[0, 0, 9], [11, -3, 7], [20, 1, 6], [-10, 2, 6], [5, 5, 6], [15, 6, 5]].map(([cx, cy, r]) => [x + cx * s, y + cy * s, r * s]);
    g.save(); g.globalAlpha = a; g.strokeStyle = `rgba(${ink},.75)`; g.lineWidth = 1.1;
    for (const [cx, cy, r] of C) { g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.stroke(); }
    g.fillStyle = fill; for (const [cx, cy, r] of C) { g.beginPath(); g.arc(cx, cy, r - .5, 0, TAU); g.fill(); }
    g.strokeStyle = `rgba(${ink},.55)`; g.lineWidth = .8;
    for (const [cx, cy, r] of C.slice(0, 3)) { g.beginPath(); g.arc(cx, cy, r * .55, Math.PI * .9, Math.PI * 2.2); g.arc(cx + r * .2, cy - r * .05, r * .22, Math.PI * 2.2, Math.PI * 1.1, true); g.stroke(); }
    g.restore();
  }
  /* ---------- 水波：工笔的细水纹 ---------- */
  function water(g, x0, x1, y0, y1, a, col = '46,92,112') {
    g.save(); g.lineCap = 'round';
    for (let y = y0, k = 0; y <= y1; y += 5.2, k++) {
      const mid = 1 - Math.abs((y - (y0 + y1) / 2) / ((y1 - y0) / 2 || 1)); g.globalAlpha = a * (.35 + .65 * mid);
      g.strokeStyle = `rgba(${col},.9)`; g.lineWidth = .7; g.beginPath();
      for (let x = x0; x <= x1; x += 3) { const yy = y + Math.sin(x * .07 + k * 1.7) * 1.6 + Math.sin(x * .023 + k) * 1.1; x === x0 ? g.moveTo(x, yy) : g.lineTo(x, yy); } g.stroke();
      g.lineWidth = .8; for (let x = x0 + (k % 3) * 23; x < x1; x += rr(50, 90)) { const yy = y + Math.sin(x * .07 + k * 1.7) * 1.6 - 1; g.beginPath(); g.arc(x, yy, 2.2, Math.PI * 1.1, Math.PI * 1.95); g.stroke(); }
    }
    g.restore();
  }
  // 大浪（海）：一排排卷起的浪头
  function bigWaves(g, x0, x1, y, h, a) {
    g.save(); g.globalAlpha = a; g.lineCap = 'round';
    for (let r = 0; r < 3; r++) { const yy = y + r * h * .35;
      for (let x = x0 - 20 + r * 17; x < x1 + 20; x += 34) {
        g.fillStyle = 'rgba(90,140,150,.35)'; g.beginPath(); g.moveTo(x - 17, yy + 8); g.quadraticCurveTo(x - 6, yy - 12, x + 8, yy - 6); g.quadraticCurveTo(x + 2, yy - 2, x + 6, yy + 3); g.quadraticCurveTo(x + 12, yy + 6, x + 17, yy + 8); g.fill();
        g.strokeStyle = 'rgba(40,80,96,.75)'; g.lineWidth = .9; g.beginPath(); g.moveTo(x - 17, yy + 8); g.quadraticCurveTo(x - 6, yy - 12, x + 8, yy - 6); g.quadraticCurveTo(x + 2, yy - 2, x + 6, yy + 3); g.stroke();
        g.fillStyle = 'rgba(250,246,236,.9)'; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(x + 4 + i * 2.4, yy - 6 + i * 1.6, 1.1, 0, TAU); g.fill(); }
      } }
    g.restore();
  }
  /* ---------- 松、芦苇 ---------- */
  function pine(g, x, y, s, a = 1, snow) {
    g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(s, s);
    g.strokeStyle = '#3a2818'; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-3, -16, 4, -30, -2, -48); g.stroke();
    g.lineWidth = 1.1; for (const [bx, by, ex, ey] of [[-1, -18, -16, -24], [1, -26, 15, -33], [-2, -36, -13, -42], [-1, -44, 9, -51]]) { g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo((bx + ex) / 2, by - 6, ex, ey); g.stroke(); }
    for (const [cx, cy, r] of [[-16, -25, 8], [15, -34, 8], [-13, -43, 7], [8, -52, 7], [-2, -57, 6]]) {
      g.fillStyle = 'rgba(52,98,78,.85)'; g.beginPath(); g.ellipse(cx, cy, r, r * .42, 0, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(24,46,34,.8)'; g.lineWidth = .45; for (let i = -r; i <= r; i += 1.6) { g.beginPath(); g.moveTo(cx + i * .6, cy + .5); g.lineTo(cx + i, cy - r * .42); g.stroke(); }
      if (snow) { g.fillStyle = 'rgba(252,250,244,.9)'; g.beginPath(); g.ellipse(cx, cy - r * .3, r * .9, r * .22, 0, 0, TAU); g.fill(); }
    }
    g.restore();
  }
  function reeds(g, x, y, n, a) { g.save(); g.globalAlpha = a; g.strokeStyle = 'rgba(70,70,40,.8)'; g.lineCap = 'round'; for (let i = 0; i < n; i++) { const px = x + i * 4 + rr(-1, 1), h = rr(16, 30), bend = rr(-5, 5); g.lineWidth = .8; g.beginPath(); g.moveTo(px, y); g.quadraticCurveTo(px + bend * .3, y - h * .6, px + bend, y - h); g.stroke(); if (R() < .5) { g.fillStyle = 'rgba(110,80,40,.7)'; g.beginPath(); g.ellipse(px + bend, y - h - 3, 1.2, 4, bend * .05, 0, TAU); g.fill(); } } g.restore(); }
  /* ---------- 日、月、雁、雷、雪 ---------- */
  function sun(g, x, y, r, col = '184,54,38') { const gr = g.createRadialGradient(x, y, 0, x, y, r * 2.4); gr.addColorStop(0, `rgba(${col},.22)`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r * 2.4, 0, TAU); g.fill(); g.fillStyle = `rgba(${col},.78)`; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.strokeStyle = 'rgba(110,30,20,.6)'; g.lineWidth = .8; g.stroke(); }
  function moon(g, x, y, r) { g.fillStyle = 'rgba(250,246,232,.85)'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.strokeStyle = 'rgba(90,80,60,.55)'; g.lineWidth = .8; g.stroke(); g.fillStyle = 'rgba(200,190,160,.35)'; g.beginPath(); g.arc(x + r * .3, y - r * .2, r * .25, 0, TAU); g.fill(); }
  function geese(g, x, y, n) { g.save(); g.strokeStyle = 'rgba(40,30,22,.55)'; g.lineWidth = .9; g.lineCap = 'round'; for (let i = 0; i < n; i++) { const px = x + i * 9 + rr(-2, 2), py = y + Math.abs(i - n / 2) * 3 + rr(-1, 1); g.beginPath(); g.moveTo(px - 3, py - 1); g.quadraticCurveTo(px - 1, py - 2, px, py); g.quadraticCurveTo(px + 1, py - 2, px + 3, py - 1.5); g.stroke(); } g.restore(); }
  function inkCloud(g, x, y, w, h, a) { g.save(); g.globalAlpha = a; for (let i = 0; i < 9; i++) { const cx = x + rr(-w / 2, w / 2), cy = y + rr(-h / 3, h / 3), r = rr(h * .3, h * .6), gr = g.createRadialGradient(cx, cy, 0, cx, cy, r); gr.addColorStop(0, 'rgba(40,40,44,.55)'); gr.addColorStop(1, 'rgba(40,40,44,0)'); g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill(); } g.restore(); }
  function bolt(g, x, y, len, a) { g.save(); g.globalAlpha = a; g.strokeStyle = 'rgba(230,200,110,.9)'; g.lineWidth = 1.6; g.lineJoin = 'miter'; g.beginPath(); let px = x, py = y; g.moveTo(px, py); for (let i = 0; i < 5; i++) { px += rr(-7, 7); py += len / 5; g.lineTo(px, py); } g.stroke(); g.restore(); }
  function snowDots(g, w, h, n) { g.save(); g.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < n; i++) { g.beginPath(); g.arc(R() * w, R() * h, rr(.5, 1.4), 0, TAU); g.fill(); } g.restore(); }

  /* ---------- 每章一幅：配色和点景 ---------- */
  const GREEN = { c0: '#2f6680', c1: '#4f8f78', c2: '#b9925e', ink: '#24302c', moss: 'rgba(28,58,44,.8)' };
  const TH = {
    spring: { base: '#dccba4', far: { c0: '#7d9aa6', c1: '#9db3a0', c2: '#c9b48a' }, mid: GREEN, near: { c0: '#3f7a6a', c1: '#6d9468', c2: '#b88a58' }, sky: 'rgba(120,150,150,.10)', sun: 1, geese: 1 },
    fire: { base: '#e0c79c', far: { c0: '#b0846a', c1: '#c49a74', c2: '#d4b088' }, mid: { c0: '#8a3a22', c1: '#b8683a', c2: '#c89a60', ink: '#3a2016', moss: 'rgba(90,30,14,.7)' }, near: { c0: '#7a4a2a', c1: '#a8703a', c2: '#c09050' }, sky: 'rgba(200,90,40,.14)', sun: 2, geese: 0 },
    snow: { base: '#dfd6c0', far: { c0: '#9aaab4', c1: '#b8c4c6', c2: '#d4ccbc' }, mid: { c0: '#4a6a7e', c1: '#7a96a0', c2: '#b8aa90', ink: '#2a3036', moss: 'rgba(40,60,70,.5)', snow: 1 }, near: { c0: '#6a8a8a', c1: '#90a49a', c2: '#bba888', snow: 1 }, sky: 'rgba(110,140,170,.16)', moon: 1, snowfall: 1 },
    swamp: { base: '#d8cba0', far: { c0: '#8a9478', c1: '#a4a682', c2: '#c4b688' }, mid: { c0: '#4a6a4a', c1: '#7a8a50', c2: '#b0985a', ink: '#2a3020', moss: 'rgba(50,60,20,.7)' }, near: { c0: '#5a6a3a', c1: '#8a8a4a', c2: '#b09a5a' }, sky: 'rgba(140,150,80,.16)', reeds: 1, fog: 'rgba(200,205,150,.25)' },
    dusk: { base: '#dcc39c', far: { c0: '#8a6a6a', c1: '#a48478', c2: '#c4a284' }, mid: { c0: '#5a3a3a', c1: '#8a5a44', c2: '#b88a5a', ink: '#2a1a16', moss: 'rgba(60,30,20,.7)' }, near: { c0: '#6a4a3a', c1: '#94684a', c2: '#b88a5a' }, sky: 'rgba(190,80,50,.2)', sun: 3, geese: 1 },
    storm: { base: '#cfc4a8', far: { c0: '#5a6670', c1: '#7a8484', c2: '#a8a08a' }, mid: { c0: '#2e4050', c1: '#4a6060', c2: '#8a8470', ink: '#1a2024', moss: 'rgba(20,30,30,.8)' }, near: { c0: '#3a5050', c1: '#5a7066', c2: '#9a8a6a' }, sky: 'rgba(40,50,60,.22)', storm: 1 },
    sea: { base: '#ddd0aa', far: { c0: '#6a9aa8', c1: '#94b4ac', c2: '#c4b890' }, mid: GREEN, near: { c0: '#3f7a6a', c1: '#6d9468', c2: '#b88a58' }, sky: 'rgba(110,160,170,.14)', sun: 1, sea: 1, geese: 1 },
  };
  // 冒险十五章各用哪一幅
  const CHTH = ['spring', 'spring', 'snow', 'swamp', 'spring', 'fire', 'dusk', 'swamp', 'sea', 'sea', 'snow', 'snow', 'storm', 'dusk', 'storm'];
  const themeOf = ci => TH[CHTH[ci]] ? CHTH[ci] : 'spring';
  // L：y1/y2 两排随从的顶（相对画心）、mh 随从高
  function scroll(w, h, L, th = 'spring') {
    const key = ['sc', w, h, L.y1, L.y2, L.mh, th].join(); if (cache[key]) return cache[key]; SEED = 23;
    const T = TH[th] || TH.spring, [cv, g] = CV(w, h, 2), mk = (o, a, cun, s) => Object.assign({ ink: '#24302c', moss: 'rgba(28,58,44,.8)', a, cun, s }, o);
    silk(g, w, h, T.base);
    let gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, T.sky); gr.addColorStop(.45, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(150,100,50,.10)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    if (T.storm) { inkCloud(g, w * .22, h * .07, w * .4, h * .16, .9); inkCloud(g, w * .8, h * .05, w * .4, h * .14, .85); bolt(g, w * .14, h * .1, h * .16, .9); bolt(g, w * .88, h * .08, h * .14, .8); }
    if (T.sun) sun(g, w * .13, h * .1, Math.max(9, h * .032) * (T.sun === 2 ? 1.5 : 1), T.sun === 3 ? '196,74,40' : '184,54,38');
    if (T.moon) moon(g, w * .86, h * .09, Math.max(8, h * .028));
    if (T.geese) geese(g, w * .2, h * .07, 5);
    const yA = L.y1 + L.mh * .55;
    mountain(g, ridge(-10, w + 10, yA - 4, [[w * .05, h * .2, w * .11], [w * .16, h * .14, w * .1], [w * .3, h * .1, w * .12], [w * .64, h * .11, w * .1], [w * .8, h * .16, w * .1], [w * .94, h * .22, w * .1]]), yA - 4, 18, mk(T.far, .42, 5, .8));
    if (!T.sea) {
      mountain(g, ridge(-10, w * .36, L.y1 + 6, [[w * .02, h * .25, w * .09], [w * .1, h * .17, w * .08], [w * .22, h * .09, w * .1]]), L.y1 + 6, 16, mk(T.mid, .78, 3, 1));
      mountain(g, ridge(w * .66, w + 10, L.y1 + 6, [[w * .78, h * .1, w * .1], [w * .9, h * .2, w * .08], [w * .99, h * .26, w * .09]]), L.y1 + 6, 16, mk(T.mid, .78, 3, 1));
    } else {
      // 海上几座仙山
      for (const [x, ph, pw] of [[w * .1, h * .12, w * .07], [w * .88, h * .14, w * .07]]) mountain(g, ridge(x - pw, x + pw, L.y1 + 4, [[x, ph, pw]]), L.y1 + 4, 10, mk(T.mid, .78, 3, 1));
      bigWaves(g, 0, w, L.y1 - h * .02, h * .06, .45);
    }
    const ink = T.storm ? '40,44,48' : '92,70,48', cf = T.storm ? '#d8d4c8' : '#f4ecd8';
    for (const [x, y, s] of [[w * .04, L.y1 + 2, .9], [w * .2, L.y1 - 2, .75], [w * .77, L.y1 - 1, .8], [w * .93, L.y1 + 3, .9]]) cloud(g, x, y, s, .92, cf, ink);
    if (T.fog) { gr = g.createLinearGradient(0, L.y1 - 10, 0, L.y2 + L.mh); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.5, T.fog); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
    for (const [y, hh] of [[L.y1 - 4, L.mh + 8], [L.y2 - 4, L.mh + 8]]) { gr = g.createLinearGradient(0, y, 0, y + hh); gr.addColorStop(0, 'rgba(226,212,176,0)'); gr.addColorStop(.2, 'rgba(226,212,176,.5)'); gr.addColorStop(.8, 'rgba(226,212,176,.5)'); gr.addColorStop(1, 'rgba(226,212,176,0)'); g.fillStyle = gr; g.fillRect(0, y, w, hh); }
    // 河：两排中间
    const rv0 = L.y1 + L.mh * .62, rv1 = L.y2 + L.mh * .38;
    gr = g.createLinearGradient(0, rv0, 0, rv1); gr.addColorStop(0, 'rgba(150,180,180,0)'); gr.addColorStop(.5, T.snowfall ? 'rgba(200,220,230,.35)' : 'rgba(150,180,180,.22)'); gr.addColorStop(1, 'rgba(150,180,180,0)'); g.fillStyle = gr; g.fillRect(0, rv0, w, rv1 - rv0);
    water(g, 0, w, rv0 + 4, rv1 - 4, .5, T.storm ? '40,60,70' : '46,92,112');
    g.save(); g.strokeStyle = 'rgba(120,84,48,.4)'; g.lineWidth = .8; for (const [yy, d] of [[rv0 + 2, 1], [rv1 - 2, -1]]) { g.beginPath(); for (let x = 0; x <= w; x += 4) { const y = yy + Math.sin(x * .02 + d) * 2.4 + Math.sin(x * .061) * 1; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } g.restore();
    // 河心一叶舟
    g.save(); g.translate(w * .82, (rv0 + rv1) / 2 + 2); g.fillStyle = 'rgba(70,46,28,.7)'; g.beginPath(); g.moveTo(-11, 0); g.quadraticCurveTo(0, 4, 11, 0); g.lineTo(8, 2.5); g.quadraticCurveTo(0, 5, -8, 2.5); g.fill(); g.strokeStyle = 'rgba(40,28,20,.7)'; g.lineWidth = .7; g.beginPath(); g.moveTo(-6, -1); g.lineTo(-13, -12); g.stroke(); g.fillStyle = 'rgba(60,40,26,.75)'; g.beginPath(); g.ellipse(3, -2.5, 2.2, 1.6, 0, 0, TAU); g.fill(); g.restore();
    // 近处：自己那边的坡石、松
    const yB = L.y2 + L.mh + 6;
    mountain(g, ridge(-10, w * .3, h + 2, [[w * .02, h - yB + 22, w * .12], [w * .15, h - yB - 4, w * .12]]), h + 2, 0, mk(T.near, .85, 3, 1));
    mountain(g, ridge(w * .7, w + 10, h + 2, [[w * .86, h - yB - 2, w * .12], [w * .99, h - yB + 26, w * .12]]), h + 2, 0, mk(T.near, .85, 3, 1));
    if (T.reeds) { reeds(g, w * .03, h - 4, 9, .9); reeds(g, w * .9, h - 2, 8, .9); }
    else { pine(g, w * .06, h - 6, Math.max(.8, h / 360), .95, T.snowfall); pine(g, w * .95, h - 4, Math.max(.75, h / 380), .95, T.snowfall); }
    for (const [x, y, s] of [[w * .25, yB + 10, .7], [w * .72, yB + 14, .65]]) cloud(g, x, y, s, .85, cf, ink);
    if (T.snowfall) snowDots(g, w, h, 140);
    weave(g, w, h, .9); edgeAge(g, w, h, Math.min(w, h) * .12, .22);
    return cache[key] = cvURL(cv, 'image/jpeg', .9);
  }

  /* ---------- 裱边：深色绫子，暗云纹，画心槽 ---------- */
  function mount(w, h, L) {
    const key = ['mt', w, h, L.LM, L.RM, L.TB, L.noSeat ? 1 : 0].join(); if (cache[key]) return cache[key]; SEED = 5;
    const [cv, g] = CV(w, h, 2);
    let gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#221a14'); gr.addColorStop(1, '#16110d'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(200,160,90,.07)'; g.lineWidth = 1;
    for (let y = 8, r = 0; y < h; y += 22, r++) for (let x = (r % 2) * 14 + 6; x < w; x += 28) { g.beginPath(); g.arc(x, y, 4, Math.PI * .2, Math.PI * 1.85); g.arc(x + 2, y - .5, 1.8, Math.PI * 1.85, Math.PI * .9, true); g.stroke(); }
    weave(g, w, h, .5);
    const x0 = L.LM, x1 = w - L.RM, y0 = L.TB, y1 = h - L.TB;
    g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(x0 - 3, y0 - 3, x1 - x0 + 6, y1 - y0 + 6);
    g.strokeStyle = '#b08d44'; g.lineWidth = 1.4; g.strokeRect(x0 - 1.6, y0 - 1.6, x1 - x0 + 3.2, y1 - y0 + 3.2);
    // 右边结束回合下面一圈暗朱的托
    if (L.noSeat) return cache[key] = cvURL(cv, 'image/jpeg', .9);
    const ex = w - L.RM / 2, ey = h / 2, er = L.RM * .46; gr = g.createRadialGradient(ex, ey, 0, ex, ey, er); gr.addColorStop(0, 'rgba(120,30,16,.35)'); gr.addColorStop(1, 'rgba(120,30,16,0)'); g.fillStyle = gr; g.beginPath(); g.arc(ex, ey, er, 0, TAU); g.fill();
    return cache[key] = cvURL(cv, 'image/jpeg', .9);
  }

  /* ---------- 随从：海棠开光 ---------- */
  const RARC = ['#d8c8a2', '#b9c9c6', '#c8b8d0', '#e4cf96'];
  function portrait(g, a, cx, cy, sc, flip) {
    const f = (typeof ART_FRAME !== 'undefined' && ART_FRAME[a]) || [0, 0, 1.2], s = f[2] * sc;
    g.save(); g.translate(cx - f[0] * s * (flip ? -1 : 1), cy - f[1] * s); g.scale(flip ? -s : s, s);
    inC(g, () => { try { if (typeof ART !== 'undefined' && ART[a]) ART[a]({}, 1.3); } catch (e) { } }); g.restore();
  }
  function minion(k, flip) {
    const C = QD.C[k], a = C ? C.art : k, key = 'm2' + a + (C ? C.rar : 0) + (flip ? 'f' : ''); if (cache[key]) return cache[key];
    const rar = C ? C.rar : 0, W = 80, H = 104, [cv, g] = CV(W, H, 3);
    const x0 = 6, y0 = 6, x1 = W - 6, y1 = H - 6, r = 7, b = 5;
    haitang(g, x0 - 3, y0 - 3, x1 + 3, y1 + 3, r + 2, b + 1); g.fillStyle = '#2a1f17'; g.fill();
    haitang(g, x0 - 1.4, y0 - 1.4, x1 + 1.4, y1 + 1.4, r + 1, b + .5); g.strokeStyle = rar === 3 ? '#e8c060' : '#c3a052'; g.lineWidth = rar === 3 ? 1.8 : 1.3; g.stroke();
    g.save(); haitang(g, x0, y0, x1, y1, r, b); g.clip();
    let gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#ece0c2'); gr.addColorStop(1, RARC[rar]); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    gr = g.createRadialGradient(40, 50, 2, 40, 50, 46); gr.addColorStop(0, 'rgba(255,250,236,.85)'); gr.addColorStop(1, 'rgba(255,250,236,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    SEED = 9; cloud(g, 14, 86, .55, .35, '#efe4ca'); cloud(g, 56, 90, .5, .3, '#efe4ca');
    if (typeof ART !== 'undefined' && ART[a]) portrait(g, a, 40, 62, .8, flip);
    else { const im = imgCache(k); if (im) g.drawImage(im, 4, 4, W - 8, H - 8); }
    g.restore();
    g.save(); haitang(g, x0, y0, x1, y1, r, b); g.clip(); weave(g, W, H, .5); gr = g.createRadialGradient(40, 52, 30, 40, 52, 58); gr.addColorStop(0, 'rgba(60,36,16,0)'); gr.addColorStop(1, 'rgba(60,36,16,.32)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.restore();
    haitang(g, x0, y0, x1, y1, r, b); g.strokeStyle = 'rgba(30,20,12,.85)'; g.lineWidth = .9; g.stroke();
    if (rar === 3) { haitang(g, x0 - 3, y0 - 3, x1 + 3, y1 + 3, r + 2, b + 1); gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#fff0b0'); gr.addColorStop(.3, '#e2b040'); gr.addColorStop(.6, '#a87418'); gr.addColorStop(1, '#f0cc66'); g.strokeStyle = gr; g.lineWidth = 2.6; g.stroke();
      haitang(g, x0 + 1.2, y0 + 1.2, x1 - 1.2, y1 - 1.2, r - 1, b - .5); g.strokeStyle = 'rgba(232,184,74,.9)'; g.lineWidth = .9; g.stroke(); }
    return cache[key] = cvURL(cv);
  }
  /* ---------- 传说：金如意云头 ---------- */
  // 一朵如意云头，(x,y) 是中心，sz 是宽，朝上；先描深边再填金，几块合成一个轮廓
  function ruyi(g, x, y, sz, rot = 0) {
    const L = [[0, -.12, .36], [-.34, .06, .27], [.34, .06, .27]], tip = [[-.2, .22], [0, .52], [.2, .22]];
    const path = () => { g.beginPath(); for (const [a, b, r] of L) { g.moveTo(a * sz + r * sz, b * sz); g.arc(a * sz, b * sz, r * sz, 0, TAU); } g.moveTo(tip[0][0] * sz, tip[0][1] * sz); g.lineTo(tip[1][0] * sz, tip[1][1] * sz); g.lineTo(tip[2][0] * sz, tip[2][1] * sz); g.closePath(); };
    g.save(); g.translate(x, y); g.rotate(rot);
    path(); g.strokeStyle = '#3a2208'; g.lineWidth = Math.max(1.4, sz * .11); g.lineJoin = 'round'; g.stroke();
    const gr = g.createLinearGradient(0, -sz * .5, 0, sz * .55); gr.addColorStop(0, '#fff1b8'); gr.addColorStop(.35, '#f0c454'); gr.addColorStop(.75, '#c08a22'); gr.addColorStop(1, '#8a5a10'); path(); g.fillStyle = gr; g.fill();
    g.strokeStyle = 'rgba(90,56,10,.85)'; g.lineWidth = Math.max(.6, sz * .045); g.lineCap = 'round';
    for (const [a, b, r] of L) { g.beginPath(); g.arc(a * sz, b * sz, r * sz * .5, Math.PI * .9, Math.PI * 2.3); g.stroke(); }
    g.fillStyle = 'rgba(255,255,240,.7)'; g.beginPath(); g.ellipse(-sz * .08, -sz * .26, sz * .1, sz * .05, -.4, 0, TAU); g.fill();
    g.restore();
  }
  // 两道卷草，从中间往两边伸
  function scrollArm(g, x, y, len, dir, w) {
    g.save(); g.translate(x, y); g.scale(dir, 1); g.lineCap = 'round';
    const P = () => { g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(len * .35, -w * .2, len * .65, w * .9, len * .86, w * .1); g.arc(len * .8, w * .02, len * .07, 0, -Math.PI * 1.6, true); };
    P(); g.strokeStyle = '#3a2208'; g.lineWidth = w * .75; g.stroke(); P(); g.strokeStyle = '#e8b848'; g.lineWidth = w * .42; g.stroke(); P(); g.strokeStyle = 'rgba(255,244,200,.8)'; g.lineWidth = w * .12; g.stroke();
    g.restore();
  }
  // 场上传说随从头顶那顶金冠（另画一张，叠在随从上面，好让它冒出边）
  function legCrest() {
    if (cache.legc) return cache.legc; const W = 100, H = 40, [cv, g] = CV(W, H, 3);
    scrollArm(g, W / 2 - 6, 24, 40, -1, 6); scrollArm(g, W / 2 + 6, 24, 40, 1, 6);
    ruyi(g, W / 2, 17, 26);
    const gr = g.createRadialGradient(W / 2 - 1, 15, .5, W / 2, 16, 4.2); gr.addColorStop(0, '#fff'); gr.addColorStop(.45, '#e8b84a'); gr.addColorStop(1, '#7a3a08'); g.fillStyle = gr; g.beginPath(); g.arc(W / 2, 16, 3.8, 0, TAU); g.fill(); g.strokeStyle = '#3a2208'; g.lineWidth = .8; g.stroke();
    return cache.legc = cvURL(cv);
  }
  // 没有工笔立绘的（自动配的妖物）：先把它原来的卡图读成图
  const IMG = {};
  function imgCache(k) { const im = IMG[k]; return im && im.complete && im.naturalWidth ? im : null; }
  function tauntRing() {
    if (cache.taunt) return cache.taunt; const W = 92, H = 116, [cv, g] = CV(W, H, 3);
    haitang(g, 3, 3, W - 3, H - 3, 10, 7); g.fillStyle = '#4a4e4c'; g.fill();
    const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, 'rgba(255,255,255,.22)'); gr.addColorStop(.5, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(0,0,0,.3)'); g.fillStyle = gr; g.fill();
    g.strokeStyle = '#c3a052'; g.lineWidth = 1.2; g.stroke();
    haitang(g, 7, 7, W - 7, H - 7, 9, 6); g.strokeStyle = 'rgba(20,20,20,.7)'; g.lineWidth = 1; g.stroke();
    for (const [x, y] of [[W / 2, 2.5], [W / 2, H - 2.5], [2.5, H / 2], [W - 2.5, H / 2]]) { g.fillStyle = '#c3a052'; g.beginPath(); g.arc(x, y, 2.6, 0, TAU); g.fill(); g.fillStyle = 'rgba(80,50,10,.8)'; g.beginPath(); g.arc(x + .5, y + .5, 1, 0, TAU); g.fill(); }
    return cache.taunt = cvURL(cv);
  }

  /* ---------- 主将：团扇 ---------- */
  const TINT = { suiren: '#c8442c', pingyi: '#2a6a98', linglun: '#6a4aa0', yu: '#8a6a2a', xihe: '#d8902a', wuxian: '#5a7a3a', yi: '#3a7a6a', boyi: '#7a5a3a' };
  function hero(k, D, boss) {
    const key = 'h' + k + D + (boss ? 'b' : ''); if (cache[key]) return cache[key]; const [cv, g] = CV(D, D, 3), r = D / 2, tint = TINT[k] || (boss ? '#9a2a1a' : '#7a5a3a');
    g.fillStyle = '#2a1f17'; g.beginPath(); g.arc(r, r, r - .5, 0, TAU); g.fill();
    g.save(); g.beginPath(); g.arc(r, r, r - 4.5, 0, TAU); g.clip();
    let gr = g.createRadialGradient(r, r * .8, 2, r, r, r); gr.addColorStop(0, '#f0e6cc'); gr.addColorStop(1, boss ? '#c8a888' : '#cdb88e'); g.fillStyle = gr; g.fillRect(0, 0, D, D);
    gr = g.createRadialGradient(r, r * .7, 0, r, r * .7, r * 1.1); gr.addColorStop(0, tint + '55'); gr.addColorStop(1, tint + '00'); g.fillStyle = gr; g.fillRect(0, 0, D, D);
    SEED = 17; g.globalAlpha = .45; mountain(g, ridge(0, D, D * .78, [[D * .15, D * .2, D * .3], [D * .75, D * .26, D * .35]]), D * .78, 8, { c0: '#3f708a', c1: '#6a9a80', c2: '#c4a070', ink: '#2a3030', moss: 'rgba(20,40,30,.4)', a: .7, cun: 4, s: .6 }); g.globalAlpha = 1;
    if (boss) portrait(g, k, r, r * 1.18, D / 92, 1);
    else if (typeof HERO !== 'undefined' && HERO.has(k)) { g.fillStyle = (HERO.TONE[k] || ['#efe4cc'])[0]; g.fillRect(0, 0, D, D); HERO.drawFan(g, k, D); }
    else if (typeof QDART !== 'undefined' && QDART.P[k]) { g.save(); g.translate(r, D * .64); const s = D / 112; g.scale(s, s); inC(g, () => QDART.P[k](0)); g.restore(); }
    g.restore();
    g.save(); g.beginPath(); g.arc(r, r, r - 4.5, 0, TAU); g.clip(); weave(g, D, D, .45); gr = g.createRadialGradient(r, r, r * .6, r, r, r); gr.addColorStop(0, 'rgba(50,30,14,0)'); gr.addColorStop(1, 'rgba(50,30,14,.35)'); g.fillStyle = gr; g.fillRect(0, 0, D, D); g.restore();
    g.strokeStyle = boss ? '#d0603a' : '#c3a052'; g.lineWidth = 1.6; g.beginPath(); g.arc(r, r, r - 2.2, 0, TAU); g.stroke();
    g.strokeStyle = 'rgba(20,14,8,.9)'; g.lineWidth = 1; g.beginPath(); g.arc(r, r, r - 4.5, 0, TAU); g.stroke();
    return cache[key] = cvURL(cv);
  }

  /* ---------- 牌框：职业漆色外框，画窗是空的（画垫在下面） ---------- */
  // 牌 120×168：名签 (24,6)-(113,24)；画窗 (9,28)-(111,102)；说明 (9,108)-(111,159)
  // 职业漆色：八个职业八种色相，拉开；公共牌是灰的，不上色。CLSI 是名签左边那方印上的字
  const CLSC = { huo: ['#6a1406', '#b8381a'], ri: ['#6a4006', '#c48a16'], shou: ['#3a460c', '#7a8c24'], wux: ['#0c3a1c', '#2a7c44'], she: ['#083a3a', '#1c7c76'], yu: ['#0c285a', '#2a5eaa'], gu: ['#2a0e52', '#6a38a8'], wu: ['#4a081c', '#a02a52'], n: ['#2e2c29', '#57534d'] };
  const CLSI = { huo: '火', ri: '日', shou: '兽', wux: '巫', she: '射', yu: '雨', gu: '鼓', wu: '武' };
  const WIN = [9, 28, 111, 102];
  function winPath(g, kind) {
    const [ax0, ay0, ax1, ay1] = WIN;
    if (kind === 'm') haitang(g, ax0, ay0, ax1, ay1, 8, 4);
    else if (kind === 'w') { g.beginPath(); g.ellipse((ax0 + ax1) / 2, (ay0 + ay1) / 2, (ax1 - ax0) / 2, (ay1 - ay0) / 2, 0, 0, TAU); }
    else { const q = 8; g.beginPath(); g.moveTo(ax0 + q, ay0); g.lineTo(ax1 - q, ay0); g.lineTo(ax1, ay0 + q); g.lineTo(ax1, ay1 - q); g.lineTo(ax1 - q, ay1); g.lineTo(ax0 + q, ay1); g.lineTo(ax0, ay1 - q); g.lineTo(ax0, ay0 + q); g.closePath(); }
  }
  function frame(cls, kind, rar) {
    const key = ['cf4', cls, kind, rar].join(); if (cache[key]) return cache[key];
    const W = 120, H = 168, [cv, g] = CV(W, H, 2.5), [d1, d2] = CLSC[cls] || CLSC.n;
    rrect(g, 0, 0, W, H, 8); let gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, d2); gr.addColorStop(1, d1); g.fillStyle = gr; g.fill();
    g.save(); rrect(g, 0, 0, W, H, 8); g.clip(); g.strokeStyle = 'rgba(230,200,120,.12)'; g.lineWidth = .8; for (let y = 6; y < H; y += 9) for (let x = (y / 9 % 2) * 7; x < W; x += 14) { g.beginPath(); g.arc(x, y, 2.6, Math.PI * .2, Math.PI * 1.8); g.stroke(); } g.restore();
    const isN = !CLSI[cls];
    rrect(g, 2.5, 2.5, W - 5, H - 5, 6.5); g.strokeStyle = rar === 3 ? '#efd58c' : isN ? '#a8a296' : '#d8b25a'; g.lineWidth = rar === 3 ? 1.6 : 1.1; g.stroke();
    // 名签：职业牌的名签染一点本职业的色，左头盖一方职业印；公共牌的名签是素的灰白
    rrect(g, 24, 6, W - 31, 18, 3); g.fillStyle = isN ? '#e4e0d6' : '#f2e8cf'; g.fill();
    if (rar === 3) { gr = g.createLinearGradient(0, 6, 0, 24); gr.addColorStop(0, '#fff4c8'); gr.addColorStop(.5, '#f0cc66'); gr.addColorStop(1, '#c8962e'); rrect(g, 24, 6, W - 31, 18, 3); g.fillStyle = gr; g.fill(); }
    else if (!isN) { g.save(); rrect(g, 24, 6, W - 31, 18, 3); g.clip(); gr = g.createLinearGradient(24, 0, W - 7, 0); gr.addColorStop(0, d2 + '66'); gr.addColorStop(.55, d2 + '22'); gr.addColorStop(1, d2 + '10'); g.fillStyle = gr; g.fillRect(24, 6, W - 31, 18); g.restore(); }
    rrect(g, 24, 6, W - 31, 18, 3); g.strokeStyle = rar === 3 ? '#5a3a0a' : isN ? '#6a665e' : '#7a5a2a'; g.lineWidth = rar === 3 ? 1.3 : 1; g.stroke(); rrect(g, 26, 8, W - 35, 14, 2); g.strokeStyle = isN ? 'rgba(90,86,78,.45)' : 'rgba(122,90,42,.45)'; g.lineWidth = .6; g.stroke();
    if (!isN) { // 职业印：名签左头，压在符力珠右边
      const x = 25, y = 4.5, D = 20; g.save(); g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 2; rrect(g, x, y, D, D, 2.5); gr = g.createLinearGradient(0, y, 0, y + D); gr.addColorStop(0, d2); gr.addColorStop(1, d1); g.fillStyle = gr; g.fill(); g.restore();
      rrect(g, x + 1.6, y + 1.6, D - 3.2, D - 3.2, 1.5); g.strokeStyle = 'rgba(255,240,210,.7)'; g.lineWidth = .7; g.stroke();
      g.fillStyle = '#fff6e2'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `15px "Ma Shan Zheng"`; g.fillText(CLSI[cls], x + D / 2, y + D / 2 + 1); }
    // 说明：素帛
    const ty0 = WIN[3] + 6, ty1 = H - 9; rrect(g, 9, ty0, W - 18, ty1 - ty0, 4); gr = g.createLinearGradient(0, ty0, 0, ty1); gr.addColorStop(0, '#efe5ca'); gr.addColorStop(1, '#ddcda6'); g.fillStyle = gr; g.fill(); g.save(); g.clip(); weave(g, W, H, .6); g.restore(); g.strokeStyle = 'rgba(60,40,20,.6)'; g.lineWidth = .8; g.stroke();
    // 挖空画窗，描边
    g.save(); g.globalCompositeOperation = 'destination-out'; winPath(g, kind); g.fill(); g.restore();
    winPath(g, kind); g.strokeStyle = '#1c140e'; g.lineWidth = 1.4; g.stroke();
    // 传说：外框两道金边，画窗上头两角各一朵金如意，四角压金云
    if (rar === 3) {
      rrect(g, 1.2, 1.2, W - 2.4, H - 2.4, 7.5); gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#fff0b0'); gr.addColorStop(.35, '#e2b040'); gr.addColorStop(.65, '#a87418'); gr.addColorStop(1, '#f0cc66'); g.strokeStyle = gr; g.lineWidth = 2.4; g.stroke();
      rrect(g, 4.6, 4.6, W - 9.2, H - 9.2, 5.5); g.strokeStyle = 'rgba(239,213,140,.75)'; g.lineWidth = .7; g.stroke();
      winPath(g, kind); g.strokeStyle = '#e8b848'; g.lineWidth = 2; g.stroke(); winPath(g, kind); g.strokeStyle = '#3a2208'; g.lineWidth = .6; g.stroke();
      ruyi(g, WIN[0] + 6, WIN[1] + 5, 18, -.6); ruyi(g, WIN[2] - 6, WIN[1] + 5, 18, .6);
      for (const [x, y, rt] of [[6, H - 6, -2.4], [W - 6, H - 6, 2.4]]) ruyi(g, x, y, 10, rt);
    }
    // 品级珠
    if (rar) { const col = ['', '#5aa0c8', '#a07ad8', '#e8b84a'][rar]; gr = g.createRadialGradient(W / 2 - 1, WIN[3] + 1, .5, W / 2, WIN[3] + 2, 4.4); gr.addColorStop(0, '#fff'); gr.addColorStop(.4, col); gr.addColorStop(1, '#2a1a0a'); g.fillStyle = gr; g.beginPath(); g.arc(W / 2, WIN[3] + 2, 4, 0, TAU); g.fill(); g.strokeStyle = '#1c140e'; g.lineWidth = .7; g.stroke(); }
    return cache[key] = cvURL(cv);
  }
  // 随从牌画窗里的画：帛底 + 立绘（102×74）
  function cardArt(k) {
    const C = QD.C[k], key = 'ca' + C.art + C.rar; if (cache[key]) return cache[key];
    const W = 102, H = 74, [cv, g] = CV(W, H, 2.5);
    let gr = g.createRadialGradient(W / 2, H * .5, 2, W / 2, H * .5, W * .62); gr.addColorStop(0, '#fbf3df'); gr.addColorStop(1, RARC[C.rar]); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    SEED = 13; cloud(g, W * .14, H - 8, .6, .4); cloud(g, W * .78, H - 6, .5, .35);
    if (typeof ART !== 'undefined' && ART[C.art]) portrait(g, C.art, W / 2, H * .66, W / 100 * .82, 0);
    weave(g, W, H, .45);
    return cache[key] = cvURL(cv, 'image/jpeg', .9);
  }

  /* ---------- 印 ---------- */
  function seal(txt, D, col = '#b3301f', rot = -.05, white) {
    const key = ['seal', txt, D, col, rot].join(); if (cache[key]) return cache[key]; SEED = 41; const [cv, g] = CV(D, D, 3);
    g.save(); g.translate(D / 2, D / 2); g.rotate(rot); g.translate(-D / 2, -D / 2);
    const m = D * .07, s = D - m * 2; g.fillStyle = col; g.beginPath();
    const P = []; for (let i = 0; i < 40; i++) { const t = i / 40, side = Math.floor(t * 4), u = t * 4 - side, j = rr(-.8, .8) * D / 70; P.push(side === 0 ? [m + s * u, m + j] : side === 1 ? [m + s + j, m + s * u] : side === 2 ? [m + s * (1 - u), m + s + j] : [m + j, m + s * (1 - u)]); }
    P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill();
    g.fillStyle = white || '#f4e8d0'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const ch = [...txt];
    if (ch.length === 4) { g.font = `${s * .42}px "Ma Shan Zheng"`; const q = s / 4; [[ch[0], 1, 1], [ch[1], 3, 1], [ch[2], 1, 3], [ch[3], 3, 3]].forEach(([t, cx, cy]) => g.fillText(t, m + q * cx, m + q * cy + 1)); }
    else if (ch.length === 2) { g.font = `${s * .46}px "Ma Shan Zheng"`; ch.forEach((t, i) => g.fillText(t, D / 2, m + s * (i + .5) / 2 + 1)); }
    else { g.font = `${s * .7}px "Ma Shan Zheng"`; g.fillText(txt, D / 2, D / 2 + 1); }
    g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 90 * D / 60; i++) { g.fillStyle = `rgba(0,0,0,${rr(.2, .9)})`; g.beginPath(); g.arc(m + R() * s, m + R() * s, rr(.3, 1.3) * D / 60, 0, TAU); g.fill(); }
    g.restore(); return cache[key] = cvURL(cv);
  }

  /* ---------- 青玉璧（符力） ---------- */
  function bi(D, on) {
    const key = 'bi' + D + on; if (cache[key]) return cache[key]; const [cv, g] = CV(D, D, 3), r = D / 2;
    let gr = g.createRadialGradient(r * .7, r * .6, 1, r, r, r); gr.addColorStop(0, on ? '#bfe0d4' : '#5a6a66'); gr.addColorStop(.6, on ? '#4f9c88' : '#34403e'); gr.addColorStop(1, on ? '#1f5a4c' : '#1c2422'); g.fillStyle = gr; g.beginPath(); g.arc(r, r, r - .6, 0, TAU); g.arc(r, r, r * .32, 0, TAU, true); g.fill();
    g.strokeStyle = on ? 'rgba(220,250,236,.5)' : 'rgba(150,170,160,.25)'; g.lineWidth = .6; g.beginPath(); g.arc(r, r, r * .7, 0, TAU); g.stroke();
    if (on) { g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(r * .7, r * .55, r * .22, r * .1, -.6, 0, TAU); g.fill(); }
    return cache[key] = cvURL(cv);
  }

  /* ---------- 溅：打中的一团朱砂、倒下的一团墨 ---------- */
  function splash(col, seed = 77) {
    const D = 120, key = 'sp' + col + seed; if (cache[key]) return cache[key]; SEED = seed; const [cv, g] = CV(D, D, 1.5), r = D / 2;
    g.fillStyle = col;
    for (let i = 0; i < 9; i++) { const a = rr(0, TAU), d = rr(r * .15, r * .35); g.beginPath(); g.arc(r + Math.cos(a) * d, r + Math.sin(a) * d, rr(r * .22, r * .34), 0, TAU); g.fill(); }
    for (let i = 0; i < 16; i++) { const a = rr(0, TAU), d0 = rr(r * .3, r * .5), d1 = rr(r * .6, r * .95), w = rr(1.2, 3.2); g.beginPath(); g.moveTo(r + Math.cos(a - .06) * d0, r + Math.sin(a - .06) * d0); g.quadraticCurveTo(r + Math.cos(a) * d1 * .8, r + Math.sin(a) * d1 * .8, r + Math.cos(a) * d1, r + Math.sin(a) * d1); g.lineTo(r + Math.cos(a + .06) * d0, r + Math.sin(a + .06) * d0); g.fill(); g.beginPath(); g.arc(r + Math.cos(a) * d1, r + Math.sin(a) * d1, w, 0, TAU); g.fill(); }
    for (let i = 0; i < 24; i++) { const a = rr(0, TAU), d = rr(r * .55, r * .98); g.beginPath(); g.arc(r + Math.cos(a) * d, r + Math.sin(a) * d, rr(.5, 1.8), 0, TAU); g.fill(); }
    return cache[key] = cvURL(cv);
  }
  // 一大笔横扫（觉醒字后面垫的）
  function swash(w, h, col) {
    const key = ['sw', w, h, col].join(); if (cache[key]) return cache[key]; SEED = 31; const [cv, g] = CV(w, h, 1.5);
    inC(g, () => { const P = []; for (let i = 0; i <= 40; i++) { const u = i / 40; P.push([w * .04 + u * w * .92, h * .55 + Math.sin(u * 3.2) * h * .08 - u * h * .1]); } brushP(P, u => h * .62 * (u < .1 ? .4 + u * 6 : 1 - (u - .1) * .75), col); });
    g.globalCompositeOperation = 'destination-out'; g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 1.2;
    for (let k = 0; k < 14; k++) { const y0 = h * rr(.3, .8); g.beginPath(); g.moveTo(w * rr(.3, .6), y0); g.lineTo(w * rr(.8, 1), y0 + rr(-4, 4)); g.stroke(); }
    return cache[key] = cvURL(cv);
  }

  /* ---------- 卡包：黑漆描金，朱印封口 ---------- */
  function pack(w, h) {
    const key = 'pk' + w + 'x' + h; if (cache[key]) return cache[key]; SEED = 51; const [cv, g] = CV(w, h, 3);
    rrect(g, 0, 0, w, h, 8); let gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#3a2418'); gr.addColorStop(.5, '#1c120c'); gr.addColorStop(1, '#2e1c12'); g.fillStyle = gr; g.fill();
    g.save(); rrect(g, 0, 0, w, h, 8); g.clip(); g.strokeStyle = 'rgba(230,190,110,.22)'; g.lineWidth = 1;
    for (let y = 10; y < h; y += 16) for (let x = (y / 16 % 2) * 12; x < w; x += 24) { g.beginPath(); g.arc(x, y, 5, Math.PI * .2, Math.PI * 1.85); g.arc(x + 2.5, y - .5, 2.2, Math.PI * 1.85, Math.PI * .9, true); g.stroke(); }
    gr = g.createRadialGradient(w / 2, h * .42, 4, w / 2, h * .42, w * .7); gr.addColorStop(0, 'rgba(255,210,120,.35)'); gr.addColorStop(1, 'rgba(255,210,120,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.restore();
    rrect(g, 4, 4, w - 8, h - 8, 6); g.strokeStyle = '#c9a24b'; g.lineWidth = 2; g.stroke(); rrect(g, 8, 8, w - 16, h - 16, 4); g.strokeStyle = 'rgba(201,162,75,.5)'; g.lineWidth = .8; g.stroke();
    // 中间一条帛签，竖写「山海卡包」
    const bw = w * .34, bx = w / 2 - bw / 2, by = h * .12, bh = h * .6; rrect(g, bx, by, bw, bh, 3); g.fillStyle = '#efe4c6'; g.fill(); g.strokeStyle = '#8a6a2a'; g.lineWidth = 1; g.stroke();
    g.fillStyle = '#2a1f17'; g.font = `${bw * .62}px "Ma Shan Zheng"`; g.textAlign = 'center'; g.textBaseline = 'middle'; [...'山海卡包'].forEach((t, i) => g.fillText(t, w / 2, by + bh * (i + .5) / 4 + 1));
    // 封口的朱印
    const sd = w * .3, sx = w / 2 - sd / 2, sy = h * .76; g.save(); g.translate(sx + sd / 2, sy + sd / 2); g.rotate(-.1); g.fillStyle = '#b3301f'; g.fillRect(-sd / 2, -sd / 2, sd, sd); g.fillStyle = '#f4e8d0'; g.font = `${sd * .7}px "Ma Shan Zheng"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('契', 0, 1); g.restore();
    return cache[key] = cvURL(cv);
  }
  // 贝（契斗的钱）：一枚贝壳；墨：一块墨锭
  function shell(D) {
    const key = 'shell' + D; if (cache[key]) return cache[key]; const [cv, g] = CV(D, D, 3), r = D / 2;
    let gr = g.createRadialGradient(r * .8, r * .7, 1, r, r, r); gr.addColorStop(0, '#fff6e0'); gr.addColorStop(.6, '#e6c896'); gr.addColorStop(1, '#a07a48'); g.fillStyle = gr; g.beginPath(); g.ellipse(r, r, r * .66, r * .9, 0, 0, TAU); g.fill(); g.strokeStyle = '#5a3a1a'; g.lineWidth = D / 26; g.stroke();
    g.strokeStyle = '#4a2a10'; g.lineWidth = D / 18; g.beginPath(); g.moveTo(r, r * .3); g.quadraticCurveTo(r * 1.08, r, r, r * 1.7); g.stroke();
    g.lineWidth = D / 40; for (let i = 0; i < 6; i++) { const y = r * (.45 + i * .22); g.beginPath(); g.moveTo(r - r * .12, y); g.lineTo(r - r * .02, y); g.moveTo(r + r * .04, y + r * .05); g.lineTo(r + r * .14, y + r * .05); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(r * .72, r * .62, r * .12, r * .22, -.3, 0, TAU); g.fill();
    return cache[key] = cvURL(cv);
  }
  function inkStick(D) {
    const key = 'ink' + D; if (cache[key]) return cache[key]; const [cv, g] = CV(D, D, 3);
    g.save(); g.translate(D / 2, D / 2); g.rotate(-.5); const w = D * .36, h = D * .86;
    let gr = g.createLinearGradient(-w / 2, 0, w / 2, 0); gr.addColorStop(0, '#3a3634'); gr.addColorStop(.5, '#1a1816'); gr.addColorStop(1, '#0a0908'); g.fillStyle = gr; rrect(g, -w / 2, -h / 2, w, h, 2); g.fill();
    g.strokeStyle = '#c9a24b'; g.lineWidth = D / 30; rrect(g, -w / 2 + D * .05, -h / 2 + D * .08, w - D * .1, h - D * .16, 1.5); g.stroke();
    g.fillStyle = '#c9a24b'; g.font = `${w * .62}px "Ma Shan Zheng"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('墨', 0, 1); g.restore();
    return cache[key] = cvURL(cv);
  }
  // 冒险章节的画：这一章的帛画做底，首领站在河岸上
  function bossArt(k, ci, w, h) {
    const key = ['ba', k, ci, w, h].join(); if (cache[key]) return cache[key];
    const [cv, g] = CV(w, h, 2), th = themeOf(ci), sc = new Image();
    // 底：同步画一幅小山水（scroll 返回 dataURL，这里直接再画一次到画布上）
    const L = { y1: Math.round(h * .45), y2: Math.round(h * .7), mh: Math.round(h * .16) };
    SEED = 23 + ci; const T = TH[th] || TH.spring; silk(g, w, h, T.base);
    let gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, T.sky); gr.addColorStop(.5, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    if (T.storm) { inkCloud(g, w * .3, h * .1, w * .6, h * .2, .9); bolt(g, w * .2, h * .08, h * .2, .9); }
    if (T.sun) sun(g, w * .78, h * .14, h * .05, T.sun === 3 ? '196,74,40' : '184,54,38'); if (T.moon) moon(g, w * .8, h * .13, h * .045);
    const mk = (o, a) => Object.assign({ ink: '#24302c', moss: 'rgba(28,58,44,.8)', a, cun: 3, s: .8 }, o);
    mountain(g, ridge(-6, w + 6, h * .5, [[w * .1, h * .3, w * .3], [w * .5, h * .2, w * .3], [w * .9, h * .34, w * .3]]), h * .5, 14, mk(T.far, .55));
    mountain(g, ridge(-6, w + 6, h * .62, [[w * .05, h * .22, w * .3], [w * .95, h * .26, w * .3]]), h * .62, 12, mk(T.mid, .8));
    water(g, 0, w, h * .66, h * .8, .45); if (T.snowfall) snowDots(g, w, h, 40);
    gr = g.createRadialGradient(w / 2, h * .55, 4, w / 2, h * .55, w * .6); gr.addColorStop(0, 'rgba(255,246,226,.7)'); gr.addColorStop(1, 'rgba(255,246,226,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const f = (typeof ART_FRAME !== 'undefined' && ART_FRAME[k]) || [0, 0, 1.2]; portrait(g, k, w / 2, h * .66, Math.min(w / 80, h / 104) * .95, 1);
    weave(g, w, h, .6); edgeAge(g, w, h, Math.min(w, h) * .14, .25);
    return cache[key] = cvURL(cv, 'image/jpeg', .9);
  }
  // 卡图读成图（自动配的妖物没有工笔画时用）
  function want(k, url) { if (!IMG[k] && url) { const im = new Image(); im.src = url; IMG[k] = im; } }
  return { scroll, mount, minion, tauntRing, legCrest, hero, frame, cardArt, seal, bi, splash, swash, pack, shell, inkStick, bossArt, themeOf, want, WIN, TH };
})();
