/* ================= 场景：开局画一遍存起来的图 =================
   三种场地：封印大厅（圆石台）、副本的方厅、野外（一块能无缝拼接的地皮 + 一张低清的色调图 + 散落的景物）。 */
const WORLD_E = 930, GLOW = {}, SPR = {}, SCENE = { kind: '', key: '', g: null, tile: null, tint: null, props: [], lim: null };
function spr(key, fn) { return SPR[key] || (SPR[key] = fn()) }
function mkCv(w, h) { const cv = document.createElement('canvas'); cv.width = Math.max(1, Math.ceil(w)); cv.height = Math.max(1, Math.ceil(h)); return cv }
function initGlow() {
  const m = { cyan: '110,205,255', gold: '255,214,130', white: '255,255,255', fire: '255,140,60', red: '255,70,50', green: '120,235,150', violet: '170,120,255', ice: '160,225,255' };
  for (const k in m) { const cv = mkCv(128, 128), g = cv.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(' + m[k] + ',1)'); gr.addColorStop(.25, 'rgba(' + m[k] + ',.5)'); gr.addColorStop(.6, 'rgba(' + m[k] + ',.13)'); gr.addColorStop(1, 'rgba(' + m[k] + ',0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); GLOW[k] = cv }
}
const BRAZ = [.7, 2.44, 3.84, 5.58].map(a => ({ x: Math.cos(a) * 514, y: Math.sin(a) * 514 }));
const CRYS = [[-1.72, 548, 1.25], [-.62, 552, .9], [2.75, 550, 1], [.1, 556, .7], [3.6, 546, .6], [1.55, 560, .85]].map(([a, d, s]) => ({ x: Math.cos(a) * d, y: Math.sin(a) * d, s }));
function bakeGround(BS) {
  const E = WORLD_E, cv = mkCv(2 * E * BS, 2 * E * KY * BS), c = cv.getContext('2d'), R = mkRng(77);
  c.setTransform(BS, 0, 0, BS * KY, E * BS, E * KY * BS);
  let g = c.createRadialGradient(0, 0, 100, 0, 0, E); g.addColorStop(0, '#2d2a25'); g.addColorStop(.6, '#211f1b'); g.addColorStop(1, '#151412'); c.fillStyle = g; c.fillRect(-E, -E, 2 * E, 2 * E);
  for (let i = 0; i < 900; i++) { const a = R() * TAU, d = Math.sqrt(R()) * E, r = 12 + R() * 55; c.fillStyle = ['rgba(64,54,40,.11)', 'rgba(16,14,12,.18)', 'rgba(52,62,42,.1)', 'rgba(84,76,62,.06)'][i & 3]; c.beginPath(); c.ellipse(Math.cos(a) * d, Math.sin(a) * d, r, r * (.5 + R() * .5), R() * PI, 0, TAU); c.fill() }
  // 石台：一圈一圈的石板
  const rings = [0, 92, 172, 252, 332, 408, 470];
  for (let i = 0; i < rings.length - 1; i++) {
    const r0 = rings[i], r1 = rings[i + 1], n = i === 0 ? 1 : Math.max(6, Math.round(TAU * (r0 + r1) / 2 / 78)), off = R() * TAU;
    for (let j = 0; j < n; j++) {
      const a0 = off + j / n * TAU, a1 = off + (j + 1) / n * TAU, v = R(), gone = i >= 4 && R() < .13;
      c.beginPath(); if (i === 0) c.arc(0, 0, r1, 0, TAU); else { c.arc(0, 0, r1, a0, a1); c.arc(0, 0, r0, a1, a0, true); c.closePath() }
      const k = 50 + v * 16 | 0; c.fillStyle = gone ? '#1c1a17' : 'rgb(' + (k + 5) + ',' + (k + 2) + ',' + (k - 4) + ')'; c.fill(); c.lineWidth = 2.8; c.strokeStyle = '#0e0d0c'; c.stroke();
      if (!gone && i > 0) { c.strokeStyle = 'rgba(255,244,220,.07)'; c.lineWidth = 1.3; c.beginPath(); c.arc(0, 0, r1 - 3.2, a0 + .012, a1 - .012); c.stroke() }
    }
  }
  // 封印的纹路：正中一圈、外沿一圈
  c.strokeStyle = 'rgba(150,146,132,.5)'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 58, 0, TAU); c.stroke(); c.lineWidth = 1.6; c.beginPath(); c.arc(0, 0, 74, 0, TAU); c.stroke();
  c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * PI / 4, b = a + PI * .75; c.moveTo(Math.cos(a) * 58, Math.sin(a) * 58); c.lineTo(Math.cos(b) * 58, Math.sin(b) * 58) } c.stroke();
  c.strokeStyle = 'rgba(150,146,132,.34)'; c.lineWidth = 2.2; c.beginPath(); c.arc(0, 0, 440, 0, TAU); c.stroke(); c.beginPath(); c.arc(0, 0, 452, 0, TAU); c.stroke();
  for (let i = 0; i < 48; i++) { const a = i * TAU / 48; c.beginPath(); c.moveTo(Math.cos(a) * 441, Math.sin(a) * 441); c.lineTo(Math.cos(a + .03) * 451, Math.sin(a + .03) * 451); c.stroke() }
  for (let i = 0; i < 8; i++) { const a = i * PI / 4 + .2; c.fillStyle = 'rgba(120,205,255,.5)'; c.beginPath(); c.arc(Math.cos(a) * 66, Math.sin(a) * 66, 2.4, 0, TAU); c.fill() }
  // 裂缝、苔、碎石
  c.lineCap = 'round';
  for (let i = 0; i < 70; i++) { let a = R() * TAU, d = Math.sqrt(R()) * 470, x = Math.cos(a) * d, y = Math.sin(a) * d, dir = R() * TAU; c.strokeStyle = 'rgba(6,5,4,' + (.4 + R() * .3) + ')'; c.lineWidth = .8 + R() * 1.2; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 4 + R() * 4; k++) { dir += (R() - .5) * 1.3; x += Math.cos(dir) * (8 + R() * 16); y += Math.sin(dir) * (8 + R() * 16); c.lineTo(x, y) } c.stroke() }
  for (let i = 0; i < 190; i++) { const a = R() * TAU, d = 120 + Math.sqrt(R()) * 420, r = 8 + R() * 30; c.fillStyle = i % 3 ? 'rgba(56,72,44,.14)' : 'rgba(20,18,15,.2)'; c.beginPath(); c.ellipse(Math.cos(a) * d, Math.sin(a) * d, r, r * (.5 + R() * .5), R() * PI, 0, TAU); c.fill() }
  for (let i = 0; i < 170; i++) { const a = R() * TAU, d = 300 + R() * 330, x = Math.cos(a) * d, y = Math.sin(a) * d, r = 2 + R() * 5.5; c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(x + 1.5, y + 2, r * 1.2, r * .9, 0, 0, TAU); c.fill(); c.fillStyle = '#3d3b37'; c.beginPath(); c.ellipse(x, y, r, r * .8, R(), 0, TAU); c.fill(); c.fillStyle = 'rgba(255,245,225,.12)'; c.beginPath(); c.ellipse(x - r * .25, y - r * .3, r * .5, r * .3, 0, 0, TAU); c.fill() }
  // 倒在地上的断柱
  for (const [a, d, rot, len] of [[1.1, 505, .5, 78], [4.3, 512, 2.3, 64], [2.9, 498, 1.2, 52]]) { c.save(); c.translate(Math.cos(a) * d, Math.sin(a) * d); c.rotate(rot); c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(-len / 2 + 3, -9, len, 26); c.fillStyle = '#48463f'; c.fillRect(-len / 2, -13, len, 26); c.fillStyle = '#625f57'; c.fillRect(-len / 2, -13, len, 8); c.fillStyle = '#2c2b27'; c.fillRect(-len / 2, 6, len, 7); c.strokeStyle = '#0e0d0c'; c.lineWidth = 1.6; c.strokeRect(-len / 2, -13, len, 26); for (let k = 1; k < 4; k++) { c.beginPath(); c.moveTo(-len / 2 + k * len / 4, -13); c.lineTo(-len / 2 + k * len / 4, 13); c.stroke() } c.restore() }
  for (let i = 0; i < 260; i++) { const a = R() * TAU, d = 478 + R() * 300, x = Math.cos(a) * d, y = Math.sin(a) * d; c.strokeStyle = 'rgba(' + (40 + R() * 20 | 0) + ',' + (58 + R() * 22 | 0) + ',36,.55)'; c.lineWidth = 1.1; for (let k = -1; k <= 1; k++) { c.beginPath(); c.moveTo(x + k * 2, y); c.lineTo(x + k * 4.5, y - 7 - R() * 6); c.stroke() } }
  // 火盆的暖光、晶簇的冷光
  c.globalCompositeOperation = 'lighter';
  for (const b of BRAZ) { g = c.createRadialGradient(b.x, b.y, 0, b.x, b.y, 250); g.addColorStop(0, 'rgba(255,140,50,.3)'); g.addColorStop(.4, 'rgba(255,120,40,.1)'); g.addColorStop(1, 'rgba(255,120,40,0)'); c.fillStyle = g; c.fillRect(b.x - 250, b.y - 250, 500, 500) }
  for (const k of CRYS) { const r = 190 * k.s; g = c.createRadialGradient(k.x, k.y, 0, k.x, k.y, r); g.addColorStop(0, 'rgba(90,170,255,.26)'); g.addColorStop(.5, 'rgba(110,100,255,.07)'); g.addColorStop(1, 'rgba(110,100,255,0)'); c.fillStyle = g; c.fillRect(k.x - r, k.y - r, r * 2, r * 2) }
  g = c.createRadialGradient(0, 0, 0, 0, 0, 95); g.addColorStop(0, 'rgba(110,190,255,.1)'); g.addColorStop(1, 'rgba(110,190,255,0)'); c.fillStyle = g; c.fillRect(-95, -95, 190, 190);
  c.globalCompositeOperation = 'source-over';
  g = c.createRadialGradient(0, 0, 430, 0, 0, E); g.addColorStop(0, 'rgba(6,6,8,0)'); g.addColorStop(.45, 'rgba(6,6,8,.62)'); g.addColorStop(1, 'rgba(6,6,8,.97)'); c.fillStyle = g; c.fillRect(-E, -E, 2 * E, 2 * E);
  return cv;
}
function bakePillar(h, w, broken, sd, BS) {
  const R = mkRng(sd), W = w + 30, H = h + 34, cv = mkCv(W * BS, H * BS), c = cv.getContext('2d'); c.scale(BS, BS); const cx = W / 2, by = H - 12, x0 = cx - w / 2, top = by - h;
  c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.ellipse(cx + 5, by + 2, w * .78, w * .34, 0, 0, TAU); c.fill();
  c.lineJoin = 'round'; c.strokeStyle = '#0c0b0a'; c.lineWidth = 1.6;
  const body = (x, y, ww, hh, base) => { c.beginPath(); c.moveTo(x, y); c.lineTo(x + ww, y); c.lineTo(x + ww, y + hh); c.quadraticCurveTo(x + ww / 2, y + hh + ww * .34, x, y + hh); c.closePath(); c.fillStyle = base; c.fill(); c.stroke() };
  body(x0 - 6, by - 13, w + 12, 9, '#3f3d38');
  c.beginPath(); c.moveTo(x0, top + (broken ? 8 : 0)); if (broken) { let x = x0; while (x < x0 + w) { x += 4 + R() * 7; c.lineTo(Math.min(x, x0 + w), top + R() * 16) } } else c.lineTo(x0 + w, top);
  c.lineTo(x0 + w, by - 12); c.quadraticCurveTo(cx, by - 12 + w * .3, x0, by - 12); c.closePath(); c.fillStyle = '#4c4a44'; c.fill(); c.stroke();
  c.save(); c.clip(); c.fillStyle = '#69665e'; c.fillRect(x0, top - 4, w * .3, h + 20); c.fillStyle = '#2b2a27'; c.fillRect(x0 + w * .64, top - 4, w * .4, h + 20);
  c.strokeStyle = 'rgba(8,7,6,.5)'; c.lineWidth = 1.1; for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(x0 + w * i / 5, top); c.lineTo(x0 + w * i / 5, by) ; c.stroke() }
  for (let i = 0; i < 4; i++) { const yy = top + 14 + R() * (h - 30); c.beginPath(); c.moveTo(x0, yy); c.lineTo(x0 + w, yy + (R() - .5) * 4); c.stroke() }
  for (let i = 0; i < 9; i++) { c.fillStyle = 'rgba(54,74,42,.5)'; c.beginPath(); c.ellipse(x0 + R() * w, by - 14 - R() * h * .45, 3 + R() * 7, 2 + R() * 5, 0, 0, TAU); c.fill() }
  c.restore();
  if (!broken) { body(x0 - 5, top - 9, w + 10, 9, '#57544d'); c.fillStyle = '#77736a'; c.beginPath(); c.ellipse(cx, top - 9, w / 2 + 5, (w / 2 + 5) * .34, 0, 0, TAU); c.fill(); c.stroke() }
  return { cv, ax: cx, ay: by, w: W, h: H };
}
function bakeTree(sd, BS) {
  const R = mkRng(sd), W = 190, H = 230, cv = mkCv(W * BS, H * BS), c = cv.getContext('2d'); c.scale(BS, BS); c.lineCap = 'round';
  const br = (x, y, a, l, w, d) => { const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l; c.strokeStyle = '#0d0c0b'; c.lineWidth = w + 1.4; c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.stroke(); c.strokeStyle = '#1f1c19'; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.stroke(); c.strokeStyle = 'rgba(120,130,150,.12)'; c.lineWidth = Math.max(.5, w * .3); c.beginPath(); c.moveTo(x - w * .25, y); c.lineTo(x2 - w * .25, y2); c.stroke(); if (d > 0) { const n = 2 + (R() < .4 ? 1 : 0); for (let i = 0; i < n; i++) br(x2, y2, a + (R() - .5) * 1.5, l * (.6 + R() * .25), w * .62, d - 1) } };
  br(W / 2, H - 8, -PI / 2 + (R() - .5) * .3, 62, 11, 4); return { cv, ax: W / 2, ay: H - 8, w: W, h: H };
}
function bakeCrystal(s, sd, BS) {
  const R = mkRng(sd), W = 110 * s, H = 130 * s, cv = mkCv(W * BS, H * BS), c = cv.getContext('2d'); c.scale(BS, BS); const cx = W / 2, by = H - 10 * s; c.lineJoin = 'round'; c.strokeStyle = '#0a0a10'; c.lineWidth = 1.5;
  c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(cx, by, 40 * s, 13 * s, 0, 0, TAU); c.fill();
  for (let i = 0; i < 4; i++) { c.fillStyle = '#34323a'; c.beginPath(); c.ellipse(cx + (R() - .5) * 62 * s, by - 2 * s + R() * 4, (8 + R() * 9) * s, (5 + R() * 4) * s, 0, 0, TAU); c.fill(); c.stroke() }
  const sp = [[-22, -12, 44, 9], [14, 12, 58, 10], [-4, -3, 96, 14], [28, 18, 36, 7], [-34, -22, 28, 6]];
  for (const [bx, dx, hh, w] of sp) { const X = cx + bx * s, T = [cx + (bx + dx * .5) * s, by - hh * s]; c.beginPath(); c.moveTo(X - w * s, by - 3 * s); c.lineTo(T[0] - w * .25 * s, T[1] + 8 * s); c.lineTo(T[0], T[1]); c.lineTo(X + w * s, by - 3 * s); c.closePath(); c.fillStyle = '#463c86'; c.fill(); c.stroke(); c.beginPath(); c.moveTo(X - w * s, by - 3 * s); c.lineTo(T[0] - w * .25 * s, T[1] + 8 * s); c.lineTo(T[0], T[1]); c.lineTo(X - w * .1 * s, by - 3 * s); c.closePath(); c.fillStyle = '#86cff5'; c.fill(); c.beginPath(); c.moveTo(X - w * .7 * s, by - 6 * s); c.lineTo(T[0] - w * .2 * s, T[1] + 12 * s); c.lineTo(X - w * .35 * s, by - 6 * s); c.closePath(); c.fillStyle = 'rgba(235,250,255,.75)'; c.fill() }
  return { cv, ax: cx, ay: by, w: W, h: H, top: 60 * s };
}
function bakeBrazier(BS) {
  const W = 46, H = 60, cv = mkCv(W * BS, H * BS), c = cv.getContext('2d'); c.scale(BS, BS); const cx = W / 2, by = H - 6; c.lineCap = 'round'; c.lineJoin = 'round';
  c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.ellipse(cx, by, 16, 6, 0, 0, TAU); c.fill();
  for (const dx of [-12, 0, 12]) { c.strokeStyle = '#0a0908'; c.lineWidth = 4.2; c.beginPath(); c.moveTo(cx + dx * .35, by - 30); c.lineTo(cx + dx, by + (dx ? -1 : 3)); c.stroke(); c.strokeStyle = '#2e2a26'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(cx + dx * .35, by - 30); c.lineTo(cx + dx, by + (dx ? -1 : 3)); c.stroke() }
  c.beginPath(); c.moveTo(cx - 15, by - 40); c.quadraticCurveTo(cx - 13, by - 27, cx, by - 27); c.quadraticCurveTo(cx + 13, by - 27, cx + 15, by - 40); c.closePath(); c.fillStyle = '#2a2623'; c.fill(); c.strokeStyle = '#0a0908'; c.lineWidth = 1.5; c.stroke();
  c.beginPath(); c.ellipse(cx, by - 40, 15, 5, 0, 0, TAU); c.fillStyle = '#5a2a12'; c.fill(); c.stroke(); c.strokeStyle = 'rgba(255,190,120,.35)'; c.lineWidth = 1; c.beginPath(); c.moveTo(cx - 13, by - 38); c.quadraticCurveTo(cx - 11, by - 30, cx - 4, by - 28.5); c.stroke();
  return { cv, ax: cx, ay: by, w: W, h: H };
}

/* —— 野外的地皮：640×640 的一块，四边接得上 —— */
const TILE_W = 640;
function bakeTile(BS) {
  const T = TILE_W, cv = mkCv(T * BS, T * KY * BS), c = cv.getContext('2d'), R = mkRng(321); c.setTransform(BS, 0, 0, BS * KY, 0, 0);
  c.fillStyle = '#25231f'; c.fillRect(0, 0, T, T);
  const wrap = (x, y, r, f) => { for (const dx of [-T, 0, T]) for (const dy of [-T, 0, T]) if (x + dx > -r && x + dx < T + r && y + dy > -r && y + dy < T + r) f(x + dx, y + dy) };
  for (let i = 0; i < 260; i++) { const x = R() * T, y = R() * T, r = 14 + R() * 60, col = ['rgba(70,60,44,.12)', 'rgba(14,12,10,.2)', 'rgba(52,64,40,.13)', 'rgba(90,82,66,.06)', 'rgba(44,58,36,.12)'][i % 5], rot = R() * PI, k = .5 + R() * .5; wrap(x, y, r, (X, Y) => { c.fillStyle = col; c.beginPath(); c.ellipse(X, Y, r, r * k, rot, 0, TAU); c.fill() }) }
  c.lineCap = 'round';
  for (let i = 0; i < 26; i++) { let x = R() * T, y = R() * T, dir = R() * TAU; const pts = [[x, y]]; for (let k = 0; k < 5; k++) { dir += (R() - .5) * 1.3; x += Math.cos(dir) * (8 + R() * 16); y += Math.sin(dir) * (8 + R() * 16); pts.push([x, y]) } const al = .3 + R() * .3, lw = .8 + R() * 1.1; wrap(pts[0][0], pts[0][1], 90, (X, Y) => { c.strokeStyle = 'rgba(6,5,4,' + al + ')'; c.lineWidth = lw; c.beginPath(); c.moveTo(X, Y); for (const q of pts) c.lineTo(q[0] - pts[0][0] + X, q[1] - pts[0][1] + Y); c.stroke() }) }
  for (let i = 0; i < 70; i++) { const x = R() * T, y = R() * T, r = 2 + R() * 5, rot = R(); wrap(x, y, 10, (X, Y) => { c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(X + 1.5, Y + 2, r * 1.2, r * .9, 0, 0, TAU); c.fill(); c.fillStyle = '#3f3d38'; c.beginPath(); c.ellipse(X, Y, r, r * .8, rot, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,245,225,.12)'; c.beginPath(); c.ellipse(X - r * .25, Y - r * .3, r * .5, r * .3, 0, 0, TAU); c.fill() }) }
  for (let i = 0; i < 230; i++) { const x = R() * T, y = R() * T, g1 = 46 + R() * 22 | 0, g2 = 62 + R() * 24 | 0, hs = [R(), R(), R()]; wrap(x, y, 16, (X, Y) => { c.strokeStyle = 'rgba(' + g1 + ',' + g2 + ',38,.6)'; c.lineWidth = 1.1; for (let k = -1; k <= 1; k++) { c.beginPath(); c.moveTo(X + k * 2, Y); c.lineTo(X + k * 4.5, Y - 8 - hs[k + 1] * 8); c.stroke() } }) }
  return cv;
}
/* —— 野外的色调图：整张地图缩到十分之一，哪片是草甸、哪片是晶簇地、路往哪走，都靠它 —— */
function bakeTint(Z) {
  const K = .1, cv = mkCv(Z.w * K, Z.h * KY * K), c = cv.getContext('2d'); c.setTransform(K, 0, 0, K * KY, Z.w / 2 * K, Z.h / 2 * KY * K);
  const blob = (x, y, r, col, a) => { const g = c.createRadialGradient(x, y, r * .15, x, y, r); g.addColorStop(0, 'rgba(' + col + ',' + a + ')'); g.addColorStop(.6, 'rgba(' + col + ',' + a * .6 + ')'); g.addColorStop(1, 'rgba(' + col + ',0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2) };
  const AC = { wolfW: '70,84,50', wolfE: '70,84,50', wolfM: '96,84,60', boar: '64,96,48', dig: '120,96,56', cry: '60,70,150', cult: '84,40,84' };
  for (const A of Z.areas) blob(A.x, A.y, A.r * 1.5, AC[A.id], .5);
  c.lineCap = 'round'; c.lineJoin = 'round';
  const road = (pts, w) => { for (const [lw, al] of [[w * 2.2, .1], [w * 1.4, .16], [w, .22]]) { c.strokeStyle = 'rgba(128,112,84,' + al + ')'; c.lineWidth = lw; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.stroke() } };
  for (const f of ['seal', 'star']) { const cp = Z.camp[f], sg = f === 'seal' ? -1 : 1; road([cp, [sg * 760, 720], [sg * 300, 420], [0, 300], [0, -200], [0, -640], Z.gate], 56); road([[sg * 300, 420], [sg * 1000, -160]], 44); blob(cp[0], cp[1], 300, '150,120,80', .45) }
  blob(Z.gate[0], Z.gate[1], 320, '80,150,220', .4);
  const E = c.createLinearGradient(0, 0, 0, 1); c.setTransform(1, 0, 0, 1, 0, 0); const W = cv.width, H = cv.height;
  for (const [x0, y0, x1, y1] of [[0, 0, W * .09, 0], [W, 0, W * .91, 0], [0, 0, 0, H * .1], [0, H, 0, H * .9]]) { const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, 'rgba(5,5,7,.96)'); g.addColorStop(1, 'rgba(5,5,7,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H) }
  return cv;
}
/* —— 景物 —— */
function bakeRock(sd, s, BS) {
  const R = mkRng(sd), W = 70 * s, H = 60 * s, cv = mkCv(W * BS, H * BS), c = cv.getContext('2d'); c.scale(BS, BS); const cx = W / 2, by = H - 8 * s; c.lineJoin = 'round';
  c.fillStyle = 'rgba(0,0,0,.42)'; c.beginPath(); c.ellipse(cx + 3 * s, by, 28 * s, 9 * s, 0, 0, TAU); c.fill();
  const n = 7, pts = []; for (let i = 0; i < n; i++) { const a = PI + i / (n - 1) * PI, r = (20 + R() * 9) * s; pts.push([cx + Math.cos(a) * r * 1.15, by + Math.sin(a) * r * (1.1 + R() * .5)]) }
  c.beginPath(); c.moveTo(pts[0][0], by); for (const q of pts) c.lineTo(q[0], q[1]); c.lineTo(pts[n - 1][0], by); c.closePath(); c.fillStyle = '#45433e'; c.fill(); c.strokeStyle = '#0c0b0a'; c.lineWidth = 1.5; c.stroke();
  c.beginPath(); c.moveTo(pts[0][0], by); c.lineTo(pts[0][0], pts[0][1]); c.lineTo(pts[1][0], pts[1][1]); c.lineTo(pts[2][0], pts[2][1]); c.lineTo(pts[3][0], pts[3][1]); c.lineTo(cx - 3 * s, by - 9 * s); c.closePath(); c.fillStyle = '#625f57'; c.fill();
  c.beginPath(); c.moveTo(pts[n - 1][0], by); c.lineTo(pts[n - 1][0], pts[n - 1][1]); c.lineTo(pts[n - 2][0], pts[n - 2][1]); c.lineTo(cx + 8 * s, by - 6 * s); c.lineTo(cx + 6 * s, by); c.closePath(); c.fillStyle = '#2a2926'; c.fill();
  for (let i = 0; i < 4; i++) { c.fillStyle = 'rgba(54,74,42,.5)'; c.beginPath(); c.ellipse(cx + (R() - .5) * 30 * s, by - R() * 12 * s, (3 + R() * 6) * s, (2 + R() * 3) * s, 0, 0, TAU); c.fill() }
  return { cv, ax: cx, ay: by, w: W, h: H };
}
function bakeTent(col, BS) {
  const W = 130, H = 104, cv = mkCv(W * BS, H * BS), c = cv.getContext('2d'); c.scale(BS, BS); const cx = W / 2, by = H - 14; c.lineJoin = 'round'; c.strokeStyle = '#0c0b0a'; c.lineWidth = 1.6;
  c.fillStyle = 'rgba(0,0,0,.42)'; c.beginPath(); c.ellipse(cx + 4, by + 2, 58, 15, 0, 0, TAU); c.fill();
  c.beginPath(); c.moveTo(cx - 54, by); c.lineTo(cx - 6, by - 78); c.lineTo(cx + 10, by - 78); c.lineTo(cx + 56, by - 4); c.lineTo(cx + 20, by + 8); c.closePath(); c.fillStyle = mul(col, .8); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(cx - 54, by); c.lineTo(cx - 6, by - 78); c.lineTo(cx + 20, by + 8); c.closePath(); c.fillStyle = mul(col, 1.15); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(cx - 20, by + 3); c.lineTo(cx - 5, by - 40); c.lineTo(cx + 6, by + 6); c.closePath(); c.fillStyle = '#0d0c0b'; c.fill();
  c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1; for (const k of [.3, .62]) { c.beginPath(); c.moveTo(lerp(cx - 54, cx - 6, k), lerp(by, by - 78, k)); c.lineTo(lerp(cx - 54, cx + 20, k * .9), lerp(by, by + 8, k * .9) ); c.stroke() }
  c.strokeStyle = '#3a2c1c'; c.lineWidth = 2; c.beginPath(); c.moveTo(cx + 2, by - 78); c.lineTo(cx + 2, by - 88); c.stroke();
  return { cv, ax: cx, ay: by, w: W, h: H };
}
function bakeBanner(col, col2, BS) {
  const W = 50, H = 120, cv = mkCv(W * BS, H * BS), c = cv.getContext('2d'); c.scale(BS, BS); const cx = 14, by = H - 6; c.lineJoin = 'round';
  c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(cx + 2, by, 10, 4, 0, 0, TAU); c.fill();
  c.strokeStyle = '#0c0b0a'; c.lineWidth = 4.4; c.beginPath(); c.moveTo(cx, by); c.lineTo(cx, by - 108); c.stroke(); c.strokeStyle = '#4a3828'; c.lineWidth = 2.8; c.stroke();
  c.beginPath(); c.moveTo(cx + 2, by - 104); c.lineTo(cx + 32, by - 100); c.lineTo(cx + 31, by - 52); c.lineTo(cx + 17, by - 62); c.lineTo(cx + 2, by - 50); c.closePath(); c.fillStyle = col; c.fill(); c.strokeStyle = '#0c0b0a'; c.lineWidth = 1.4; c.stroke();
  c.fillStyle = col2; c.beginPath(); c.moveTo(cx + 17, by - 92); c.lineTo(cx + 21, by - 82); c.lineTo(cx + 26, by - 79); c.lineTo(cx + 21, by - 76); c.lineTo(cx + 17, by - 66); c.lineTo(cx + 13, by - 76); c.lineTo(cx + 8, by - 79); c.lineTo(cx + 13, by - 82); c.closePath(); c.fill();
  c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(cx + 20, by - 102, 12, 50);
  return { cv, ax: cx, ay: by, w: W, h: H };
}
function bakeCrate(BS) {
  const W = 54, H = 48, cv = mkCv(W * BS, H * BS), c = cv.getContext('2d'); c.scale(BS, BS); c.lineJoin = 'round'; c.strokeStyle = '#0c0b0a'; c.lineWidth = 1.4; const by = H - 6;
  c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(W / 2 + 2, by, 24, 7, 0, 0, TAU); c.fill();
  const box = (x, y, w, h) => { c.fillStyle = '#5a4630'; c.fillRect(x, y, w, h); c.strokeRect(x, y, w, h); c.fillStyle = '#75603f'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 6, y - 6); c.lineTo(x + w + 6, y - 6); c.lineTo(x + w, y); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#3a2c1c'; c.beginPath(); c.moveTo(x + w, y); c.lineTo(x + w + 6, y - 6); c.lineTo(x + w + 6, y + h - 6); c.lineTo(x + w, y + h); c.closePath(); c.fill(); c.stroke(); c.strokeStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.moveTo(x, y + h * .5); c.lineTo(x + w, y + h * .5); c.moveTo(x + 2, y + 2); c.lineTo(x + w - 2, y + h - 2); c.stroke(); c.strokeStyle = '#0c0b0a' };
  box(8, by - 20, 22, 20); box(27, by - 14, 16, 14);
  return { cv, ax: W / 2, ay: by, w: W, h: H };
}
function bakeTotem(BS) {
  const W = 50, H = 120, cv = mkCv(W * BS, H * BS), c = cv.getContext('2d'); c.scale(BS, BS); const cx = W / 2, by = H - 8; c.lineJoin = 'round'; c.strokeStyle = '#0c0b0a'; c.lineWidth = 1.6;
  c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.ellipse(cx + 3, by, 18, 6, 0, 0, TAU); c.fill();
  c.beginPath(); c.moveTo(cx - 12, by); c.lineTo(cx - 9, by - 84); c.lineTo(cx - 2, by - 104); c.lineTo(cx + 8, by - 88); c.lineTo(cx + 12, by); c.closePath(); c.fillStyle = '#3d3a42'; c.fill(); c.stroke();
  c.beginPath(); c.moveTo(cx - 12, by); c.lineTo(cx - 9, by - 84); c.lineTo(cx - 2, by - 104); c.lineTo(cx - 2, by); c.closePath(); c.fillStyle = '#55525c'; c.fill();
  c.strokeStyle = '#8fe2ff'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(cx, by - 80); c.lineTo(cx - 5, by - 64); c.lineTo(cx + 4, by - 58); c.lineTo(cx - 3, by - 40); c.moveTo(cx - 6, by - 30); c.lineTo(cx + 5, by - 30); c.moveTo(cx, by - 30); c.lineTo(cx, by - 16); c.stroke();
  return { cv, ax: cx, ay: by, w: W, h: H, top: 58 };
}
function bakeMound(sd, BS) {
  const R = mkRng(sd), W = 110, H = 60, cv = mkCv(W * BS, H * BS), c = cv.getContext('2d'); c.scale(BS, BS); const cx = W / 2, by = H - 8;
  c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(cx, by, 50, 12, 0, 0, TAU); c.fill();
  c.beginPath(); c.moveTo(cx - 48, by); c.quadraticCurveTo(cx - 30, by - 40 - R() * 8, cx - 4, by - 36); c.quadraticCurveTo(cx + 28, by - 30, cx + 48, by); c.closePath(); c.fillStyle = '#4a3c2a'; c.fill(); c.strokeStyle = '#0c0b0a'; c.lineWidth = 1.5; c.stroke();
  c.beginPath(); c.moveTo(cx - 48, by); c.quadraticCurveTo(cx - 30, by - 40, cx - 4, by - 36); c.quadraticCurveTo(cx - 16, by - 14, cx - 20, by); c.closePath(); c.fillStyle = '#63513a'; c.fill();
  for (let i = 0; i < 6; i++) { c.fillStyle = '#2e261c'; c.beginPath(); c.ellipse(cx + (R() - .5) * 70, by - R() * 20, 3 + R() * 3, 2 + R() * 2, 0, 0, TAU); c.fill() }
  c.strokeStyle = '#0c0b0a'; c.lineWidth = 3.6; c.beginPath(); c.moveTo(cx + 22, by - 8); c.lineTo(cx + 36, by - 46); c.stroke(); c.strokeStyle = '#5a442c'; c.lineWidth = 2.2; c.stroke(); c.fillStyle = '#6f7882'; c.beginPath(); c.moveTo(cx + 16, by - 4); c.lineTo(cx + 27, by - 12); c.lineTo(cx + 24, by + 2); c.closePath(); c.fill();
  return { cv, ax: cx, ay: by, w: W, h: H };
}
function bakeGate(BS) {
  const W = 300, H = 250, cv = mkCv(W * BS, H * BS), c = cv.getContext('2d'); c.scale(BS, BS); const cx = W / 2, by = H - 20, R = mkRng(55); c.lineJoin = 'round'; c.strokeStyle = '#0c0b0a'; c.lineWidth = 1.8;
  c.fillStyle = 'rgba(0,0,0,.5)'; c.beginPath(); c.ellipse(cx, by + 2, 140, 22, 0, 0, TAU); c.fill();
  c.beginPath(); c.moveTo(cx - 132, by); c.lineTo(cx - 120, by - 150); c.lineTo(cx - 70, by - 205); c.lineTo(cx + 64, by - 210); c.lineTo(cx + 124, by - 148); c.lineTo(cx + 134, by); c.closePath(); c.fillStyle = '#3c3a38'; c.fill(); c.stroke();
  c.beginPath(); c.moveTo(cx - 132, by); c.lineTo(cx - 120, by - 150); c.lineTo(cx - 70, by - 205); c.lineTo(cx - 40, by - 200); c.lineTo(cx - 62, by); c.closePath(); c.fillStyle = '#55524d'; c.fill();
  c.beginPath(); c.moveTo(cx + 70, by); c.lineTo(cx + 60, by - 204); c.lineTo(cx + 124, by - 148); c.lineTo(cx + 134, by); c.closePath(); c.fillStyle = '#262523'; c.fill();
  c.strokeStyle = 'rgba(8,7,6,.55)'; c.lineWidth = 1.1; for (let i = 1; i < 7; i++) { const yy = by - i * 29; c.beginPath(); c.moveTo(cx - 130 + i * 3, yy); c.lineTo(cx + 132 - i * 3, yy + (R() - .5) * 3); c.stroke(); for (let k = 0; k < 6; k++) { const xx = cx - 120 + k * 46 + (i % 2) * 22; c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx, yy + 29); c.stroke() } }
  c.beginPath(); c.moveTo(cx - 52, by); c.lineTo(cx - 52, by - 96); c.quadraticCurveTo(cx, by - 152, cx + 52, by - 96); c.lineTo(cx + 52, by); c.closePath(); c.fillStyle = '#060608'; c.fill(); c.strokeStyle = '#0c0b0a'; c.lineWidth = 3; c.stroke(); c.strokeStyle = '#6a6760'; c.lineWidth = 5; c.beginPath(); c.moveTo(cx - 58, by); c.lineTo(cx - 58, by - 98); c.quadraticCurveTo(cx, by - 160, cx + 58, by - 98); c.lineTo(cx + 58, by); c.stroke();
  const g = c.createRadialGradient(cx, by - 50, 4, cx, by - 50, 70); g.addColorStop(0, 'rgba(140,215,255,.75)'); g.addColorStop(.5, 'rgba(90,120,255,.22)'); g.addColorStop(1, 'rgba(90,120,255,0)'); c.fillStyle = g; c.save(); c.beginPath(); c.moveTo(cx - 52, by); c.lineTo(cx - 52, by - 96); c.quadraticCurveTo(cx, by - 152, cx + 52, by - 96); c.lineTo(cx + 52, by); c.clip(); c.fillRect(cx - 70, by - 150, 140, 150); c.restore();
  c.strokeStyle = 'rgba(143,226,255,.85)'; c.lineWidth = 1.8; for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(cx + sx * 86, by - 120); c.lineTo(cx + sx * 80, by - 96); c.lineTo(cx + sx * 92, by - 84); c.lineTo(cx + sx * 84, by - 56); c.stroke() }
  for (let i = 0; i < 9; i++) { c.fillStyle = 'rgba(54,74,42,.5)'; c.beginPath(); c.ellipse(cx - 120 + R() * 240, by - R() * 150, 4 + R() * 9, 3 + R() * 5, 0, 0, TAU); c.fill() }
  return { cv, ax: cx, ay: by, w: W, h: H };
}
function bakeRelic(BS) {
  const W = 30, H = 34, cv = mkCv(W * BS, H * BS), c = cv.getContext('2d'); c.scale(BS, BS); const cx = W / 2, by = H - 6; c.lineJoin = 'round'; c.strokeStyle = '#0c0b0a'; c.lineWidth = 1.3;
  c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(cx, by, 10, 4, 0, 0, TAU); c.fill();
  c.beginPath(); c.moveTo(cx - 5, by); c.quadraticCurveTo(cx - 10, by - 10, cx - 5, by - 16); c.lineTo(cx - 6, by - 20); c.lineTo(cx + 6, by - 20); c.lineTo(cx + 5, by - 16); c.quadraticCurveTo(cx + 10, by - 10, cx + 5, by); c.closePath(); c.fillStyle = '#8a7a52'; c.fill(); c.stroke();
  c.fillStyle = '#b8a674'; c.beginPath(); c.ellipse(cx - 3, by - 10, 2, 5, 0, 0, TAU); c.fill(); c.strokeStyle = '#8fe2ff'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(cx - 6, by - 8); c.lineTo(cx + 6, by - 8); c.stroke();
  return { cv, ax: cx, ay: by, w: W, h: H };
}
/* —— 副本的方厅：1160×800，北面一堵墙，四种样子 —— */
const HALL = { w: 1160, h: 800, mx: 150, top: 230, bot: 170 };
function bakeHall(theme, BS) {
  const hw = HALL.w / 2, hh = HALL.h / 2, ox = hw + HALL.mx, oy = hh + HALL.top, W = HALL.w + HALL.mx * 2, Hh = HALL.h + HALL.top + HALL.bot, cv = mkCv(W * BS, Hh * KY * BS), c = cv.getContext('2d'), R = mkRng(40 + theme * 7);
  c.fillStyle = '#060607'; c.fillRect(0, 0, cv.width, cv.height); c.setTransform(BS, 0, 0, BS * KY, ox * BS, oy * KY * BS);
  const base = [[52, 50, 46], [56, 49, 40], [44, 46, 58], [58, 52, 42]][theme];
  for (let gy = -hh; gy < hh; gy += 80) for (let gx = -hw + ((gy / 80 | 0) % 2 ? 0 : -40); gx < hw; gx += 80) { const v = R() * 14 - 4, x0 = Math.max(-hw, gx), x1 = Math.min(hw, gx + 80); if (x1 <= x0) continue; c.fillStyle = 'rgb(' + (base[0] + v | 0) + ',' + (base[1] + v | 0) + ',' + (base[2] + v | 0) + ')'; c.fillRect(x0, gy, x1 - x0, 80); c.strokeStyle = '#0e0d0c'; c.lineWidth = 2.4; c.strokeRect(x0, gy, x1 - x0, 80); c.strokeStyle = 'rgba(255,244,220,.06)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x0 + 3, gy + 77); c.lineTo(x0 + 3, gy + 3); c.lineTo(x1 - 3, gy + 3); c.stroke() }
  for (let i = 0; i < 260; i++) { const x = (R() - .5) * HALL.w, y = (R() - .5) * HALL.h, r = 12 + R() * 46; c.fillStyle = [['rgba(16,14,12,.2)', 'rgba(84,76,62,.07)'], ['rgba(74,56,34,.2)', 'rgba(16,14,12,.2)'], ['rgba(60,80,170,.1)', 'rgba(16,14,22,.2)'], ['rgba(120,100,50,.13)', 'rgba(16,14,12,.2)']][theme][i & 1]; c.beginPath(); c.ellipse(x, y, r, r * (.5 + R() * .5), R() * PI, 0, TAU); c.fill() }
  c.lineCap = 'round'; for (let i = 0; i < 46; i++) { let x = (R() - .5) * HALL.w, y = (R() - .5) * HALL.h, dir = R() * TAU; c.strokeStyle = 'rgba(6,5,4,' + (.4 + R() * .3) + ')'; c.lineWidth = .8 + R() * 1.2; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 5; k++) { dir += (R() - .5) * 1.3; x += Math.cos(dir) * (8 + R() * 16); y += Math.sin(dir) * (8 + R() * 16); c.lineTo(x, y) } c.stroke() }
  if (theme === 3) { for (let i = 0; i < 420; i++) { const x = (R() - .5) * HALL.w, y = (R() - .5) * HALL.h, a = R() * PI; c.strokeStyle = 'rgba(' + (150 + R() * 40 | 0) + ',' + (126 + R() * 30 | 0) + ',70,.5)'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 12, y + Math.sin(a) * 12); c.stroke() } for (let i = 0; i < 18; i++) { const x = (R() - .5) * HALL.w * .9, y = (R() - .5) * HALL.h * .9, a = R() * PI; c.strokeStyle = '#b8b09c'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 16, y + Math.sin(a) * 16); c.stroke(); c.fillStyle = '#b8b09c'; c.beginPath(); c.arc(x, y, 3, 0, TAU); c.arc(x + Math.cos(a) * 16, y + Math.sin(a) * 16, 3, 0, TAU); c.fill() } }
  // 一条磨亮的路，从进门的地方通到北面的门
  { const g = c.createLinearGradient(-90, 0, 90, 0); g.addColorStop(0, 'rgba(150,140,120,0)'); g.addColorStop(.5, 'rgba(150,140,120,.09)'); g.addColorStop(1, 'rgba(150,140,120,0)'); c.fillStyle = g; c.fillRect(-90, -hh, 180, HALL.h) }
  c.globalCompositeOperation = 'lighter';
  const glow = (x, y, r, col) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(' + col + ',.3)'); g.addColorStop(.45, 'rgba(' + col + ',.1)'); g.addColorStop(1, 'rgba(' + col + ',0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2) };
  for (const [x, y] of [[-hw + 40, -hh + 60], [hw - 40, -hh + 60], [-hw + 40, hh - 60], [hw - 40, hh - 60]]) glow(x, y, 260, theme === 2 ? '90,150,255' : '255,130,45');
  if (theme === 1) glow(0, -300, 330, '255,130,45'); if (theme === 2) for (const [x, y] of [[-420, -100], [430, 60], [-300, 300], [280, -320]]) glow(x, y, 220, '90,150,255');
  c.globalCompositeOperation = 'source-over';
  // 四周暗下去
  for (const [x0, y0, x1, y1] of [[-hw, 0, -hw - 110, 0], [hw, 0, hw + 110, 0], [0, hh, 0, hh + 150]]) { const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, 'rgba(6,6,7,0)'); g.addColorStop(.12, 'rgba(6,6,7,.9)'); g.addColorStop(1, 'rgba(6,6,7,1)'); c.fillStyle = g; if (y0) c.fillRect(-hw - 200, hh - 4, W + 400, 200); else if (x0 < 0) c.fillRect(-hw - 200, -hh - 300, 204, Hh + 400); else c.fillRect(hw - 4, -hh - 300, 204, Hh + 400) }
  { const g = c.createLinearGradient(0, hh - 140, 0, hh); g.addColorStop(0, 'rgba(6,6,7,0)'); g.addColorStop(1, 'rgba(6,6,7,.75)'); c.fillStyle = g; c.fillRect(-hw, hh - 140, HALL.w, 140) }
  // 北墙：立面，不压扁
  c.setTransform(BS, 0, 0, BS, ox * BS, (oy - hh) * KY * BS); const wh = 128;
  c.fillStyle = '#2f2d2a'; c.fillRect(-hw - 30, -wh, HALL.w + 60, wh); c.strokeStyle = 'rgba(8,7,6,.6)'; c.lineWidth = 1.2;
  for (let r = 0; r < 5; r++) { const yy = -wh + r * 26; c.beginPath(); c.moveTo(-hw - 30, yy); c.lineTo(hw + 30, yy); c.stroke(); for (let x = -hw - 30 + (r % 2) * 32; x < hw + 30; x += 64) { c.beginPath(); c.moveTo(x, yy); c.lineTo(x, yy + 26); c.stroke(); if (R() < .16) { c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x + 1, yy + 1, 62, 24) } else if (R() < .1) { c.fillStyle = 'rgba(255,240,210,.05)'; c.fillRect(x + 1, yy + 1, 62, 24) } } }
  { const g = c.createLinearGradient(0, -wh, 0, 0); g.addColorStop(0, 'rgba(0,0,0,.6)'); g.addColorStop(.5, 'rgba(0,0,0,.1)'); g.addColorStop(1, 'rgba(0,0,0,.5)'); c.fillStyle = g; c.fillRect(-hw - 30, -wh, HALL.w + 60, wh) }
  c.fillStyle = '#4a4742'; c.fillRect(-hw - 30, -wh - 8, HALL.w + 60, 10); c.fillStyle = '#060607'; c.fillRect(-hw - 30, -wh - 60, HALL.w + 60, 52);
  c.beginPath(); c.moveTo(-58, 0); c.lineTo(-58, -64); c.quadraticCurveTo(0, -118, 58, -64); c.lineTo(58, 0); c.closePath(); c.fillStyle = '#050506'; c.fill(); c.strokeStyle = '#6a6760'; c.lineWidth = 5; c.stroke(); c.strokeStyle = '#0c0b0a'; c.lineWidth = 1.5; c.stroke();
  { const g = c.createRadialGradient(0, -30, 2, 0, -30, 70); g.addColorStop(0, theme === 2 ? 'rgba(120,200,255,.4)' : 'rgba(255,170,90,.22)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.save(); c.beginPath(); c.moveTo(-58, 0); c.lineTo(-58, -64); c.quadraticCurveTo(0, -118, 58, -64); c.lineTo(58, 0); c.clip(); c.fillRect(-70, -120, 140, 120); c.restore() }
  for (const x of [-360, 360]) { c.fillStyle = theme === 2 ? '#2b3e6e' : '#5a2a22'; c.beginPath(); c.moveTo(x - 20, -110); c.lineTo(x + 20, -110); c.lineTo(x + 20, -30); c.lineTo(x, -42); c.lineTo(x - 20, -30); c.closePath(); c.fill(); c.strokeStyle = '#0c0b0a'; c.lineWidth = 1.4; c.stroke(); c.fillStyle = 'rgba(200,170,110,.7)'; c.beginPath(); c.arc(x, -76, 7, 0, TAU); c.fill(); c.fillStyle = theme === 2 ? '#2b3e6e' : '#5a2a22'; c.beginPath(); c.arc(x, -76, 4, 0, TAU); c.fill() }
  return { cv, ox, oy, bs: BS };
}
/* —— 换场地 —— */
function sceneBS() { const d = Math.min(window.devicePixelRatio || 1, 2.5); return [Math.min(d, FX.low ? 1.2 : 1.6), Math.min(d * 1.1, FX.low ? 1.6 : 2.4)] }
function sceneSeal() {
  if (typeof G !== 'undefined' && G && G.kind === 'dungeon' && sceneStage(G)) return;      /* 这一关有自己的场景（34_stage.js）就画它 */
  if (SCENE.key === 'seal') return; const [BS, SB] = sceneBS(), R = mkRng(9); SCENE.kind = 'room'; SCENE.key = 'seal'; SCENE.g = spr('g_seal', () => ({ cv: bakeGround(BS), ox: WORLD_E, oy: WORLD_E, bs: BS })); SCENE.props = []; SCENE.lim = { x0: -660, x1: 660, y0: -660, y1: 660 };
  for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + .13 + (R() - .5) * .12, d = 536 + R() * 16, broken = R() < .62, h = broken ? 58 + R() * 70 : 138 + R() * 22, w = 30 + R() * 6; SCENE.props.push({ k: 'pillar', x: Math.cos(a) * d, y: Math.sin(a) * d, sp: spr('pl' + i, () => bakePillar(h, w, broken, 100 + i, SB)) }) }
  for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + .5 + (R() - .5) * .4, d = 640 + R() * 130; SCENE.props.push({ k: 'tree', x: Math.cos(a) * d, y: Math.sin(a) * d, sp: spr('tree' + (i % 4), () => bakeTree(300 + i % 4, Math.min(SB, 1.6))) }) }
  const bz = spr('braz', () => bakeBrazier(SB)); for (const b of BRAZ) SCENE.props.push({ k: 'brazier', x: b.x, y: b.y, sp: bz, ph: R() * 9 });
  CRYS.forEach((k, i) => SCENE.props.push({ k: 'crystal', x: k.x, y: k.y, sp: spr('cr' + i, () => bakeCrystal(k.s, 500 + i, SB)), s: k.s, ph: R() * 9 }));
  SCENE.props.sort((a, b) => a.y - b.y);
}
function sceneHall(i) {
  if (typeof G !== 'undefined' && G && G.kind === 'dungeon' && sceneStage(G)) return;      /* 这一关有自己的场景（34_stage.js）就画它 */
  const theme = i % 4, key = 'hall' + theme; if (SCENE.key === key) return; const [BS, SB] = sceneBS(), R = mkRng(60 + theme), hw = HALL.w / 2, hh = HALL.h / 2; SCENE.kind = 'room'; SCENE.key = key; SCENE.g = spr('g_' + key, () => bakeHall(theme, BS)); SCENE.props = [];
  SCENE.lim = { x0: -hw - 90, x1: hw + 90, y0: -hh - 250, y1: hh + 110 };
  const bz = spr('braz', () => bakeBrazier(SB));
  for (const sx of [-1, 1]) for (let k = 0; k < 4; k++) { const broken = R() < .4, y = -hh + 90 + k * 210; SCENE.props.push({ k: 'pillar', x: sx * (hw + 26), y, sp: spr('hp' + (broken ? 'b' : 'f') + (k % 2), () => bakePillar(broken ? 80 + k * 20 : 150, 34, broken, 200 + k, SB)) }) }
  if (theme !== 2) for (const [x, y] of [[-hw + 40, -hh + 60], [hw - 40, -hh + 60], [-hw + 40, hh - 60], [hw - 40, hh - 60]]) SCENE.props.push({ k: 'brazier', x, y, sp: bz, ph: R() * 9 });
  if (theme === 1) { SCENE.props.push({ k: 'brazier', x: 0, y: -300, sp: bz, ph: 1, big: 1 }); const cr = spr('crate', () => bakeCrate(SB)), md = spr('mound0', () => bakeMound(1, SB)), tn = spr('tent_r', () => bakeTent('#5a4a36', SB)); SCENE.props.push({ k: 'p', x: -330, y: -310, sp: tn }, { k: 'p', x: 340, y: -300, sp: tn }, { k: 'p', x: -170, y: -340, sp: cr }, { k: 'p', x: 200, y: -350, sp: cr }, { k: 'p', x: -470, y: 60, sp: md }, { k: 'p', x: 460, y: 200, sp: md }) }
  if (theme === 2) [[-420, -100, 1.1], [430, 60, .9], [-300, 300, .8], [280, -320, 1.2], [-520, -330, .7], [520, 330, .7], [-540, 150, .9], [540, -200, .8]].forEach(([x, y, s], j) => SCENE.props.push({ k: 'crystal', x, y, sp: spr('crs' + s, () => bakeCrystal(s, 520 + j, SB)), s, ph: R() * 9 }));
  if (theme === 3) { const rk = spr('rock0', () => bakeRock(11, 1, SB)); for (const [x, y] of [[-500, -250], [500, -180], [-480, 260], [470, 300]]) SCENE.props.push({ k: 'p', x, y, sp: rk }) }
  SCENE.props.sort((a, b) => a.y - b.y);
}
function sceneField(fac) {
  if (ZONE.scene && SCENE_FN[ZONE.scene]) return SCENE_FN[ZONE.scene](fac);      // 别的图有自己的一套画法（75_zone2.js）
  if (SCENE.key === 'field') return; const [BS, SB] = sceneBS(), Z = ZONE, R = mkRng(2024); SCENE.kind = 'field'; SCENE.key = 'field'; SCENE.tile = spr('tile', () => bakeTile(Math.min(BS, 1.5))); SCENE.tint = spr('tint', () => bakeTint(Z)); SCENE.props = [];
  SCENE.lim = { x0: -Z.w / 2, x1: Z.w / 2, y0: -Z.h / 2, y1: Z.h / 2 };
  const P = SCENE.props, add = (k, x, y, sp, o) => P.push(Object.assign({ k, x, y, sp }, o)), far = (x, y, d) => { for (const f of ['seal', 'star']) if (len2(x - Z.camp[f][0], y - Z.camp[f][1]) < d) return false; return len2(x - Z.gate[0], y - Z.gate[1]) > d };
  const rocks = [0, 1, 2, 3, 4].map(i => spr('rock' + i, () => bakeRock(11 + i * 7, .7 + (i % 3) * .28, SB))), trees = [0, 1, 2, 3].map(i => spr('tree' + i, () => bakeTree(300 + i, Math.min(SB, 1.6))));
  for (let i = 0; i < 150; i++) { const x = (R() - .5) * (Z.w - 80), y = (R() - .5) * (Z.h - 80); if (far(x, y, 230)) add('p', x, y, rocks[i % 5]) }
  for (let i = 0; i < 46; i++) { const x = (R() - .5) * (Z.w - 60), y = (R() - .5) * (Z.h - 60), A = Z.areas.find(a => len2(a.x - x, a.y - y) < a.r); if (far(x, y, 400) && !(A && (A.id === 'cry' || A.id === 'dig'))) add('tree', x, y, trees[i % 4], { sc: .62 + R() * .2 }) }
  for (let i = 0; i < 46; i++) { const x = -Z.w / 2 + (i % 2 ? 30 : Z.w - 30) + (R() - .5) * 60, y = (R() - .5) * Z.h; if (far(x, y, 400)) add('tree', x, y, trees[i % 4], { sc: .8 }) }
  const cry = Z.areas.find(a => a.id === 'cry'); for (let i = 0; i < 30; i++) { const a = R() * TAU, d = Math.sqrt(R()) * cry.r * 1.15, s = [.6, .85, 1.15][i % 3]; add('crystal', cry.x + Math.cos(a) * d, cry.y + Math.sin(a) * d, spr('crs' + s, () => bakeCrystal(s, 520 + i % 3, SB)), { s, ph: R() * 9 }) }
  const dig = Z.areas.find(a => a.id === 'dig'), mds = [0, 1, 2].map(i => spr('mound' + i, () => bakeMound(1 + i, SB))), cr = spr('crate', () => bakeCrate(SB)), bz = spr('braz', () => bakeBrazier(SB));
  for (let i = 0; i < 16; i++) { const a = R() * TAU, d = Math.sqrt(R()) * dig.r; add('p', dig.x + Math.cos(a) * d, dig.y + Math.sin(a) * d, mds[i % 3]) }
  for (let i = 0; i < 7; i++) { const a = R() * TAU, d = Math.sqrt(R()) * dig.r, broken = i % 3 !== 0; add('pillar', dig.x + Math.cos(a) * d, dig.y + Math.sin(a) * d, spr('fp' + i, () => bakePillar(broken ? 50 + i * 9 : 130, 30, broken, 400 + i, SB))) }
  for (let i = 0; i < 5; i++) { const a = R() * TAU, d = Math.sqrt(R()) * dig.r * .8; add('p', dig.x + Math.cos(a) * d, dig.y + Math.sin(a) * d, cr) }
  const cult = Z.areas.find(a => a.id === 'cult'), tot = spr('totem', () => bakeTotem(SB)), tc = spr('tent_c', () => bakeTent('#3a2f52', SB));
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + R() * .4, d = cult.r * (.35 + R() * .6); add(i % 3 === 0 ? 'p' : 'totem', cult.x + Math.cos(a) * d, cult.y + Math.sin(a) * d, i % 3 === 0 ? tc : tot, { ph: R() * 9 }) }
  add('brazier', cult.x - 40, cult.y + 30, bz, { ph: 2, big: 1 }); add('brazier', cult.x + 190, cult.y - 150, bz, { ph: 4 });
  for (const f of ['seal', 'star']) { const [cx, cy] = Z.camp[f], col = f === 'seal' ? '#3e5278' : '#7a3a2c', tn = spr('tent_' + f, () => bakeTent(f === 'seal' ? '#4a5a78' : '#7a4a36', SB)), bn = spr('ban_' + f, () => bakeBanner(col, f === 'seal' ? '#d8c070' : '#f0c890', SB));
    if (f === 'star' && campStar(add, cx, cy, 'wastes')) continue;      /* 东土的营地换成东方样子（34_stage.js） */
    add('p', cx - 150, cy - 95, tn); add('p', cx + 20, cy - 150, tn); add('p', cx + 170, cy - 85, tn); add('p', cx - 60, cy - 70, bn); add('p', cx + 100, cy - 60, bn); add('brazier', cx + 10, cy + 20, bz, { ph: 1, big: 1 }); add('p', cx - 190, cy + 10, cr); add('p', cx + 215, cy + 30, cr); add('p', cx - 230, cy - 40, rocks[1]) }
  add('gate', Z.gate[0], Z.gate[1] - 40, spr('gate', () => bakeGate(Math.min(SB, 1.8))), { ph: 0 });
  for (const sx of [-1, 1]) { add('totem', Z.gate[0] + sx * 190, Z.gate[1] + 30, tot, { ph: sx }); add('brazier', Z.gate[0] + sx * 110, Z.gate[1] + 70, bz, { ph: sx + 3 }) }
  P.sort((a, b) => a.y - b.y);
}
