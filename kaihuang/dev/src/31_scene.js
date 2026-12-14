/* ================= 场景：废墟石台、断柱、火盆、星骸晶簇（都是开局画一遍存起来的图） ================= */
const WORLD_E = ARENA_R + 430, GLOW = {}, SCENE = { ground: null, bs: 1, props: [] };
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
function bakeScene(dpr) {
  const BS = Math.min(dpr, 1.6), SB = Math.min(dpr * 1.1, 2.4), R = mkRng(9); SCENE.bs = BS; SCENE.ground = bakeGround(BS); SCENE.props = [];
  for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + .13 + (R() - .5) * .12, d = 536 + R() * 16, broken = R() < .62, h = broken ? 58 + R() * 70 : 138 + R() * 22, sp = bakePillar(h, 30 + R() * 6, broken, 100 + i, SB); SCENE.props.push({ k: 'pillar', x: Math.cos(a) * d, y: Math.sin(a) * d, sp }) }
  for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + .5 + (R() - .5) * .4, d = 640 + R() * 130; SCENE.props.push({ k: 'tree', x: Math.cos(a) * d, y: Math.sin(a) * d, sp: bakeTree(300 + i, Math.min(SB, 1.6)) }) }
  const bz = bakeBrazier(SB); for (const b of BRAZ) SCENE.props.push({ k: 'brazier', x: b.x, y: b.y, sp: bz, ph: R() * 9 });
  CRYS.forEach((k, i) => SCENE.props.push({ k: 'crystal', x: k.x, y: k.y, sp: bakeCrystal(k.s, 500 + i, SB), s: k.s, ph: R() * 9 }));
}
