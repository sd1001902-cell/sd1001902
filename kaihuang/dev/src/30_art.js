/* ================= 画：人、首领、小怪 =================
   全部用代码画，没有图片。画风：暗色、低饱和、正常人体比例；光从左上来。
   人是一副三维骨架：按朝向转过去再投到画面上，所以任何方向都是同一套画法，左右手拿的东西不会镜像。 */
const INK = 'rgba(8,7,6,.82)';
function hx(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255] }
function mul(h, k) { const [r, g, b] = hx(h); return 'rgb(' + Math.min(255, r * k | 0) + ',' + Math.min(255, g * k | 0) + ',' + Math.min(255, b * k | 0) + ')' }
function pal(h, dk, lk) { return { b: h, d: mul(h, dk || .58), l: mul(h, lk || 1.38) } }
const LIGHTS = [];      // 这一帧要叠上去的光：{x,y,r,c,a}
function limb(c, x1, y1, x2, y2, w1, w2, col, hi) {
  const a = Math.atan2(y2 - y1, x2 - x1), s = Math.sin(a), co = Math.cos(a);
  c.beginPath(); c.moveTo(x1 - s * w1, y1 + co * w1); c.lineTo(x2 - s * w2, y2 + co * w2); c.arc(x2, y2, w2, a + PI / 2, a - PI / 2, true); c.lineTo(x1 + s * w1, y1 - co * w1); c.arc(x1, y1, w1, a - PI / 2, a + PI / 2, true); c.closePath();
  c.fillStyle = col; c.fill(); c.stroke();
  if (hi) { const lw = c.lineWidth, ss = c.strokeStyle; c.strokeStyle = hi; c.lineWidth = Math.max(.5, (w1 + w2) * .3); c.beginPath(); c.moveTo(x1 - w1 * .32, y1 - w1 * .32); c.lineTo(x2 - w2 * .32, y2 - w2 * .32); c.stroke(); c.lineWidth = lw; c.strokeStyle = ss }
}
function seg(c, p, q, w, col) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke() }
/* —— 人：画法在 29_fig.js（FIG，三头身、侧身、勾线平涂）。这里只是接口，别处照旧调 mkLook / drawHuman / LOOK —— */
const CYE = '#8fe2ff', FIG_K = 1.14, LOOKC = {}, CLS_OUT = { warrior: 'war', paladin: 'pal', hunter: 'hun', rogue: 'rog', priest: 'pri', mage: 'mag' };
/* mkLook(职业, 种族, 阵营, 档次)：阵营 seal = 西方行头，star = 东方行头；档次 0 普通 / 1 精良 / 2 高阶，跟着装备走 */
function mkLook(cls, race, fac, tier) {
  const key = cls + '|' + race + '|' + fac + '|' + (tier || 0); if (LOOKC[key]) return LOOKC[key];
  const L = FIG.look(race, CLS_OUT[cls] ? (fac === 'star' ? 'e_' : 'w_') + CLS_OUT[cls] : cls, tier || 0); L.seed = (key.length * 7 + key.charCodeAt(0)) % 9; return LOOKC[key] = L;
}
/* 敌人里的人形 */
const LOOK = { robber: FIG.look('bandit', 'robber'), xbow: FIG.look('bandit', 'xbow'), zealot: FIG.look('cultist', 'zealot'), acolyte: FIG.look('cultist', 'acolyte'), hpriest: FIG.look('cultist', 'hpriest'), hook: FIG.look('brute', 'hook'), badger: FIG.look('brute', 'badger'), plain: FIG.look('human', 'plain') };
/* 内核里的动作（atk / bash / shoot / cast / skill / stag…）换成画法里的三种：劈、射、施法。
   内核是出手那一刻才置动作，所以劈和射从半截开始放，看着才跟得上伤害数字。 */
function drawHuman(c, x, y, L, o) {
  const at = o.at === undefined ? 9 : o.at, a = o.act || '', kind = L.O.act || 'slash', cp = Math.max(0, Math.min(1, o.cp || 0)); let act = null, hit = o.hit || 0;
  if (a === 'cast' || a === 'raise') act = kind === 'shoot' ? { k: 'shoot', p: .1 + cp * .38 } : { k: 'cast', p: .2 + (a === 'raise' ? Math.min(1, at / (o.wind || 1.3)) : cp) * .4 };
  else if (a === 'stag') hit = Math.max(hit, 1 - at / .4);
  else if (a && a !== 'die' && at < .45) {
    if (kind === 'shoot') act = { k: 'shoot', p: .44 + at / .45 * .56 };
    else if (kind === 'cast' || a === 'skill') act = { k: 'cast', p: .6 + at / .45 * .4 };
    else act = { k: 'slash', p: .18 + at / .45 * .82 };
  }
  FIG.draw(c, x, y, L, { t: o.t || 0, s: (o.s || 1) * FIG_K, dir: o.dir || (Math.cos(o.a === undefined ? 0 : o.a) >= 0 ? 1 : -1), mv: o.mv || 0, ph: o.walk || 0, act, hit, noShadow: o.noShadow });
}
/* —— 首领：碎星巨像（重画：跟人物一个画法——墨线勾边、平涂、两三层明暗）——
   一尊封印用的石像：碎岩垒成的身子，胸口嵌着一块发光的星骸，裂缝里透着光；肩背上长出晶簇；腕上箍着金环，腰间挂着朱红的封条。
   侧身朝右画，朝左翻过来（跟人一样只分左右）。动作：出拳（atk）、横扫（cleave，先往后抡再扫出去）、读条（cast：震荡是双臂举过头、光束是挺胸、崩解是蹲下抱紧）、
   充能（raise：举一只拳）、被打断（stag：往后仰、光暗下去）、倒下（dead 0→1：垮成一堆）、狂暴（enr：眼和裂缝变红）。 */
const GOL = { K: '#17110d', st: '#63616f', stL: '#8c8a98', stD: '#413f4c', far: '#4a4856', farL: '#63616f', farD: '#33313c', cr: '#4f44b0', crM: '#6f8cf0', crL: '#a8e8ff', gold: '#dcae4c', goldD: '#9a7430', verm: '#b8392b', vermD: '#86281f' };
let GOLEM_DIR = 1;
function drawGolem(c, x, y, o) {
  const S = o.s || 1, t = o.t || 0, act = o.act, at = o.at === undefined ? 9 : o.at, mv = o.mv || 0, ph = (o.walk || 0) * .55, dead = Math.max(0, Math.min(1, o.dead || 0)), enr = !!o.enr, G0 = GOL, K = G0.K;
  { const ca = Math.cos(o.a === undefined ? 0 : o.a); if (ca > .24) GOLEM_DIR = 1; else if (ca < -.24) GOLEM_DIR = -1 } const dir = o.dir || GOLEM_DIR;
  const ez = k => k * k * (3 - 2 * k), cl01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
  /* 姿势：两条胳膊各一个肩角（0 垂着，正的往前往上抡）和肘弯；身子前倾 lean、下蹲 sink；胸口的光 glow */
  let nA = .02 + Math.sin(t * 1.3) * .03, nE = .34, fA = -.12 - Math.sin(t * 1.3) * .03, fE = .3, lean = Math.sin(t * 1.3) * .012, sink = 0, glow = .62 + Math.sin(t * 2.1) * .1, shake = 0, sweep = 0, ring = -1, chips = 0, eye = 1;
  { const sw = Math.sin(ph) * mv; nA += sw * .34; fA -= sw * .34 }
  if (act === 'atk' && at < .8) { const p = at / .8; if (p < .45) { const e = ez(p / .45); nA = lerp(.1, 2.75, e); nE = lerp(.3, .8, e); lean = -.1 * e } else if (p < .6) { const e = (p - .45) / .15; nA = lerp(2.75, .95, e); nE = lerp(.8, .05, e); lean = lerp(-.1, .16, e); sweep = e * .6 } else { const e = ez((p - .6) / .4); nA = lerp(.95, .1, e); nE = lerp(.05, .3, e); lean = lerp(.16, 0, e) } }
  else if (act === 'cleave') { const W = o.wind || 1.4; if (at < W) { const e = ez(cl01(at / W * 1.6)); nA = lerp(.1, -1.35, e); nE = lerp(.3, .1, e); fA = lerp(-.12, -1.05, e); lean = -.14 * e; glow = .6 + at / W * .35; shake = Math.sin(t * 44) * .6 * e } else if (at < W + .55) { const e = cl01((at - W) / .16), k = 1 - cl01((at - W - .16) / .39); nA = lerp(-1.35, 1.75, e); nE = .08; fA = lerp(-1.05, 1.35, e); fE = .1; lean = lerp(-.14, .2, e) * (.4 + .6 * k); sweep = k } }
  else if (act === 'cast' && o.bc) { const p = cl01(o.bc.t / o.bc.dur), id = o.bc.id;
    if (id === 'summon') { const e = ez(cl01(p * 3)); sink = e * 15; nA = lerp(.1, .75, e); nE = lerp(.3, 1.7, e); fA = lerp(-.12, .6, e); fE = lerp(.3, 1.6, e); lean = .1 * e; glow = .45 + Math.abs(Math.sin(t * 16)) * .6; shake = Math.sin(t * 50) * 1.3 * e; chips = p }
    else if (id === 'beam') { const e = ez(cl01(p * 6)); nA = lerp(.1, -.75, e); fA = lerp(-.12, -.6, e); nE = fE = .5; lean = .09 * e; glow = .9 + Math.sin(t * 20) * .12 + e * .3 }
    else { const e = ez(cl01(p * 4)); nA = lerp(.1, 2.55, e) + Math.sin(t * 13) * .03; fA = lerp(-.12, 2.3, e) - Math.sin(t * 13) * .03; nE = fE = .55; lean = -.05 * e; glow = .7 + p * .6; ring = p; shake = Math.sin(t * 46) * .5 * p } }
  else if (act === 'raise' && at < .9) { const e = Math.sin(cl01(at / .9) * PI); nA = lerp(.1, 2.9, e); nE = lerp(.3, .12, e); lean = -.05 * e; glow = .65 + e * .45 }
  else if (act === 'stag' && at < 1.3) { const e = Math.sin(cl01(at / 1.3) * PI); lean = -.24 * e; nA = .1 - e * 1; fA = -.12 - e * .8; nE = fE = .3 + e * .5; glow = .22; eye = Math.sin(t * 30) > 0 ? .3 : .8; shake = Math.sin(t * 40) * e }
  if (enr) glow += .25;
  if (dead > 0) { const d = ez(dead); sink = d * 40; lean = d * .78; nA = lerp(nA, .5, d); nE = lerp(nE, .5, d); fA = lerp(fA, .9, d); fE = lerp(fE, .2, d); glow = Math.max(0, .5 - dead * .9); eye = Math.max(0, 1 - dead * 2.2); shake = dead < .5 ? Math.sin(t * 40) * (1 - dead * 2) : 0; sweep = 0; ring = -1; chips = 0 }
  const gl = cl01(glow), GC = enr ? '255,150,96' : '130,216,255', CRL = enr ? '#ffc8a0' : G0.crL, lightC = enr ? 'fire' : 'cyan';
  const bob = (Math.cos(ph * 2) - 1) * 1.4 * mv + Math.sin(t * 1.3) * .8, PX = 0, PY = -56 + sink - bob * .4, sl = Math.sin(lean), cs = Math.cos(lean);
  /* 身子上的点：绕着胯转 lean */
  const T = (px, py) => { const dx = px - 0, dy = py + 56; return [PX + dx * cs - dy * sl + shake, PY + dx * sl + dy * cs - bob * .6] };
  const TP = a => { const r = []; for (let i = 0; i < a.length; i += 2) { const q = T(a[i], a[i + 1]); r.push(q[0], q[1]) } return r };
  const Wd = q => [x + dir * S * q[0], y + S * q[1]];
  c.save(); c.translate(x, y); c.scale(dir * S, S); c.lineJoin = 'round'; c.lineCap = 'round';
  const pth = a => { c.beginPath(); c.moveTo(a[0], a[1]); for (let i = 2; i < a.length; i += 2) c.lineTo(a[i], a[i + 1]) };
  const P = (a, fill, lw) => { pth(a); c.closePath(); if (fill) { c.fillStyle = fill; c.fill() } if (lw !== 0) { c.strokeStyle = K; c.lineWidth = lw || 2; c.stroke() } };
  const Ln = (a, col, lw) => { pth(a); c.strokeStyle = col; c.lineWidth = lw; c.stroke() };
  const vein = (a, w) => { Ln(a, K, w + 2); Ln(a, 'rgba(' + GC + ',' + (.25 + gl * .75) + ')', w) };
  /* 一截石头肢体：一头粗一头细的四边形，朝光的一侧压一条亮面，背光压一条暗面 */
  const seg = (ax, ay, bx, by, w1, w2, col, colL, colD) => { const a = Math.atan2(by - ay, bx - ax), nx = -Math.sin(a), ny = Math.cos(a);
    P([ax + nx * w1, ay + ny * w1, bx + nx * w2, by + ny * w2, bx - nx * w2, by - ny * w2, ax - nx * w1, ay - ny * w1], col, 0);
    P([ax - nx * w1, ay - ny * w1, bx - nx * w2, by - ny * w2, bx - nx * w2 * .45, by - ny * w2 * .45, ax - nx * w1 * .45, ay - ny * w1 * .45], ny > 0 ? colL : colD, 0);
    P([ax + nx * w1, ay + ny * w1, bx + nx * w2, by + ny * w2, bx + nx * w2 * .5, by + ny * w2 * .5, ax + nx * w1 * .5, ay + ny * w1 * .5], ny > 0 ? colD : colL, 0);
    P([ax + nx * w1, ay + ny * w1, bx + nx * w2, by + ny * w2, bx - nx * w2, by - ny * w2, ax - nx * w1, ay - ny * w1], null, 2) };
  /* 一根晶刺：底、尖、半宽。一面深一面亮 */
  const cry = (bx, by, tx, ty, w) => { const dx = tx - bx, dy = ty - by, L = Math.hypot(dx, dy) || 1, nx = -dy / L * w, ny = dx / L * w, mx = bx + dx * .24, my = by + dy * .24;
    P([bx + nx * .6, by + ny * .6, mx + nx, my + ny, tx, ty, mx - nx, my - ny, bx - nx * .6, by - ny * .6], G0.cr, 0); c.globalAlpha = .45 + gl * .55; P([bx - nx * .6, by - ny * .6, mx - nx, my - ny, tx, ty, bx + dx * .1, by + dy * .1], CRL, 0); c.globalAlpha = 1; P([mx + nx, my + ny, tx, ty, bx + nx * .6, by + ny * .6], G0.crM, 0);
    P([bx + nx * .6, by + ny * .6, mx + nx, my + ny, tx, ty, mx - nx, my - ny, bx - nx * .6, by - ny * .6], null, 1.6); Ln([bx + dx * .1, by + dy * .1, tx, ty], 'rgba(23,17,13,.55)', .9) };
  const armPts = (sh, A, E) => { const e = [sh[0] + Math.sin(A + lean) * 32, sh[1] + Math.cos(A + lean) * 32], h = [e[0] + Math.sin(A + E + lean) * 38, e[1] + Math.cos(A + E + lean) * 38]; if (h[1] > -15) { h[1] = -15 } if (e[1] > -14) e[1] = -14; return { s: sh, e, h } };
  const drawArm = (A, far) => { const col = far ? G0.far : G0.st, cL = far ? G0.farL : G0.stL, cD = far ? G0.farD : G0.stD, s = A.s, e = A.e, h = A.h, a = Math.atan2(h[1] - e[1], h[0] - e[0]), ux = Math.cos(a), uy = Math.sin(a);
    seg(s[0], s[1], e[0], e[1], 11.5, 10.5, col, cL, cD); seg(e[0], e[1], h[0], h[1], 11, 14.5, col, cL, cD);
    P([e[0] - 8, e[1] - 9, e[0] + 7, e[1] - 10, e[0] + 11, e[1] + 2, e[0] + 4, e[1] + 10, e[0] - 9, e[1] + 7], cD, 1.8);      // 肘上一块碎岩
    if (!far) vein([e[0] + ux * 9, e[1] + uy * 9, e[0] + ux * 17 - uy * 4, e[1] + uy * 17 + ux * 4, e[0] + ux * 25, e[1] + uy * 25], 1.8);
    { const bx = e[0] + ux * 27, by = e[1] + uy * 27, nx = -uy * 15.5, ny = ux * 15.5; P([bx + nx, by + ny, bx + nx + ux * 6.4, by + ny + uy * 6.4, bx - nx + ux * 6.4, by - ny + uy * 6.4, bx - nx, by - ny], far ? G0.goldD : G0.gold, 1.8); if (!far) Ln([bx + nx * .7 + ux * 1.8, by + ny * .7 + uy * 1.8, bx + nx * .1 + ux * 1.8, by + ny * .1 + uy * 1.8], '#f6e09a', 1.6) }      // 腕上的金箍
    { const X = h[0] + ux * 6, Y = h[1] + uy * 6, R = 17; P([X - R, Y - R * .45, X - R * .35, Y - R, X + R * .7, Y - R * .78, X + R, Y + R * .1, X + R * .55, Y + R * .9, X - R * .5, Y + R, X - R * .95, Y + R * .4], col, 0); P([X - R, Y - R * .45, X - R * .35, Y - R, X + R * .7, Y - R * .78, X + R * .2, Y - R * .3, X - R * .5, Y - R * .1], cL, 0); P([X + R, Y + R * .1, X + R * .55, Y + R * .9, X - R * .5, Y + R, X - R * .95, Y + R * .4, X - R * .1, Y + R * .35, X + R * .5, Y + R * .1], cD, 0);
      P([X - R, Y - R * .45, X - R * .35, Y - R, X + R * .7, Y - R * .78, X + R, Y + R * .1, X + R * .55, Y + R * .9, X - R * .5, Y + R, X - R * .95, Y + R * .4], null, 2); Ln([X + R * .3, Y - R * .2, X + R * .1, Y + R * .3, X + R * .4, Y + R * .7], 'rgba(23,17,13,.6)', 1.1); Ln([X - R * .3, Y + R * .05, X - R * .35, Y + R * .6], 'rgba(23,17,13,.6)', 1.1) } };
  const leg = (hx, fx, lift, far) => { const col = far ? G0.far : G0.st, cL = far ? G0.farL : G0.stL, cD = far ? G0.farD : G0.stD, hy = -56 + sink * .9 - bob * .3, kx = (hx + fx) / 2 + 4 + sink * .25, ky = (hy - 14 - lift) / 2 - 2;
    seg(hx, hy, kx, ky, 14, 12.5, col, cL, cD); seg(kx, ky, fx, -13 - lift, 12, 13.5, col, cL, cD);
    P([kx - 9, ky - 8, kx + 8, ky - 9, kx + 12, ky + 3, kx + 2, ky + 9, kx - 10, ky + 6], cL, 1.8);
    P([fx - 17, -lift, fx - 15, -14 - lift, fx + 10, -16 - lift, fx + 23, -7 - lift, fx + 24, -lift], col, 0); P([fx - 15, -14 - lift, fx + 10, -16 - lift, fx + 23, -7 - lift, fx - 14, -8 - lift], cL, 0); P([fx - 17, -lift, fx - 15, -14 - lift, fx + 10, -16 - lift, fx + 23, -7 - lift, fx + 24, -lift], null, 2); Ln([fx + 6, -15 - lift, fx + 8, -8 - lift], 'rgba(23,17,13,.6)', 1.1) };
  /* 肩、臂的位置 */
  const shN = T(-24, -116), shF = T(32, -120), AN = armPts(shN, nA, nE), AF = armPts(shF, fA, fE);
  const stp = Math.sin(ph) * 9 * mv, lfN = Math.max(0, Math.cos(ph)) * 5 * mv, lfF = Math.max(0, -Math.cos(ph)) * 5 * mv;
  /* 远的那条胳膊、远的那条腿 */
  { const q = T(34, -128); P(TP([18, -118, 22, -136, 38, -142, 52, -132, 54, -116, 40, -108]), G0.far, 2); cry(q[0] + 4, q[1] - 6, q[0] + 16 + sl * 20, q[1] - 30, 5) }
  drawArm(AF, 1); leg(15, 17 - stp, lfF, 1); leg(-13, -15 + stp, lfN, 0);
  /* 背上的晶簇 */
  { const a = T(-40, -124), b = T(-30, -132), d = T(-46, -110); cry(d[0], d[1], d[0] - 20 + sl * 10, d[1] - 16, 5); cry(a[0], a[1], a[0] - 17 + sl * 26, a[1] - 34, 6.4); cry(b[0], b[1], b[0] - 4 + sl * 30, b[1] - 30, 5.4); LIGHTS.push({ x: Wd(a)[0], y: Wd(a)[1] - 20 * S, r: 40 * S, c: lightC, a: gl * .26 }) }
  /* 身子：上宽下窄的一大块，顶上一片亮面，肚子一片暗面 */
  P(TP([-30, -50, -36, -76, -50, -112, -41, -133, -14, -141, 16, -139, 42, -129, 52, -104, 39, -72, 31, -50]), G0.st, 0);
  P(TP([-50, -112, -41, -133, -14, -141, 16, -139, 42, -129, 30, -119, -8, -122, -38, -110]), G0.stL, 0);
  P(TP([-36, -76, -28, -84, 6, -70, 39, -72, 31, -50, -30, -50]), G0.stD, 0); P(TP([52, -104, 39, -72, 30, -78, 42, -106, 42, -129]), G0.stD, 0);
  P(TP([-30, -50, -36, -76, -50, -112, -41, -133, -14, -141, 16, -139, 42, -129, 52, -104, 39, -72, 31, -50]), null, 2.2);
  Ln(TP([-38, -110, -30, -96, -34, -84]), 'rgba(23,17,13,.7)', 1.3); Ln(TP([-8, -122, -12, -108]), 'rgba(23,17,13,.7)', 1.3); Ln(TP([6, -70, 2, -58]), 'rgba(23,17,13,.7)', 1.3); Ln(TP([-28, -84, -18, -76]), 'rgba(23,17,13,.7)', 1.3);
  /* 腰间的封条：朱红的布，上面几道金字，随着晃 */
  { const sw = (Math.sin(t * 2.4) * 2.4 + lean * 30) * (1 - dead), a = T(-26, -62), b = T(34, -60); P(TP([-33, -66, 36, -64, 35, -54, -31, -55]), G0.verm, 1.8); Ln([a[0] + 4, a[1] + 2.4, b[0] - 4, b[1] + 2.4], G0.gold, 1.4);
    for (const [px, w, l0, k] of [[14, 12, 30, 1], [-10, 9, 22, -.6]]) { const l = l0 * (1 - dead * .75); const q = T(px, -55), q2 = T(px + w, -55); P([q[0], q[1], q2[0], q2[1], q2[0] + sw * k * .6, q2[1] + l * .55, q2[0] + sw * k, q2[1] + l, (q[0] + q2[0]) / 2 + sw * k, q[1] + l - 5, q[0] + sw * k, q[1] + l, q[0] + sw * k * .6, q[1] + l * .55], k > 0 ? G0.verm : G0.vermD, 1.6); for (let i = 0; i < 3 && 12 + i * 6 < l; i++) Ln([q[0] + 2.6 + sw * k * (.2 + i * .2), q[1] + 6 + i * 6, q2[0] - 2.6 + sw * k * (.2 + i * .2), q2[1] + 6 + i * 6], G0.gold, 1.3) } }
  /* 胸口：裂缝往四周爬，中间嵌着星骸 */
  { const C0 = T(20, -100), X = C0[0], Y = C0[1];
    for (const a of [[9, -109, -2, -117, -12, -126], [31, -108, 40, -113, 44, -121], [9, -92, -4, -86, -8, -75], [30, -91, 37, -84, 35, -76], [20, -84, 17, -76, 21, -68]]) vein(TP(a), 2);
    if (chips > 0) for (const a of [[-22, -120, -30, -100], [0, -132, 10, -122], [44, -98, 36, -88], [-20, -92, -14, -80]]) vein(TP(a), 1.6 + chips * 1.6);
    P(TP([20, -119, 33, -113, 39, -100, 33, -87, 20, -81, 7, -87, 1, -100, 7, -113]), '#221f2e', 2);
    const st = k => { const r = []; for (let i = 0; i < 8; i++) { const a = i * PI / 4 - PI / 2 + lean, rr = (i % 2 ? 5.2 : i % 4 === 0 ? 15.5 : 11) * k; r.push(X + Math.cos(a) * rr, Y + Math.sin(a) * rr) } return r };
    P(st(1), dead >= 1 ? '#3a3560' : G0.crM, 1.6); c.globalAlpha = .3 + gl * .7; P(st(.68), CRL, 0); c.globalAlpha = gl; P(st(.36), '#f4fcff', 0); c.globalAlpha = 1;
    if (ring >= 0) for (let i = 0; i < 2; i++) { const f = (ring * 2.2 + i * .5) % 1; c.beginPath(); c.arc(X, Y, 16 + f * 46, 0, TAU); c.strokeStyle = 'rgba(' + GC + ',' + (1 - f) * .7 + ')'; c.lineWidth = 2.4; c.stroke() }
    const w = Wd(C0); LIGHTS.push({ x: w[0], y: w[1], r: (40 + glow * 44) * S, c: lightC, a: Math.min(1, glow * .5) }); if (glow > .8) LIGHTS.push({ x: w[0], y: w[1], r: (16 + glow * 18) * S, c: 'white', a: Math.min(.6, (glow - .8) * .6) }) }
  /* 头：缩在两肩之间的一块方石，一道眼缝；倒下时往前栽 */
  { const d = ez(dead), hx = d * 14, hy = d * 20, H = (px, py) => { const q = T(px + hx, py + hy); return q }, HP = a => { const r = []; for (let i = 0; i < a.length; i += 2) { const q = H(a[i], a[i + 1]); r.push(q[0], q[1]) } return r };
    P(HP([4, -136, 2, -154, 13, -163, 30, -160, 37, -147, 32, -135]), G0.st, 0); P(HP([2, -154, 13, -163, 30, -160, 24, -152, 8, -150]), G0.stL, 0); P(HP([4, -136, 2, -154, 13, -163, 30, -160, 37, -147, 32, -135]), null, 2);
    P(HP([14, -151, 36, -150, 35, -143, 15, -143]), '#15121a', 1.4); const e0 = H(18, -147), e1 = H(33, -146.6); c.globalAlpha = cl01((.4 + gl * .6) * eye); Ln([e0[0], e0[1], e1[0], e1[1]], enr ? '#ff8a60' : '#b4ecff', 3); c.globalAlpha = 1;
    P(HP([10, -160, 14, -168, 19, -161]), G0.gold, 1.4);
    if (eye > .2) { const w = Wd(H(26, -147)); LIGHTS.push({ x: w[0], y: w[1], r: 20 * S, c: enr ? 'fire' : 'cyan', a: Math.min(1, gl * .5 * eye) }) } }
  /* 近的肩：一大块碎岩压在胳膊上，上面长着晶刺 */
  drawArm(AN, 0);
  { const q = shN, X = q[0], Y = q[1] - 6; P([X - 23, Y + 4, X - 19, Y - 13, X - 4, Y - 21, X + 15, Y - 17, X + 24, Y - 3, X + 19, Y + 12, X + 2, Y + 17, X - 15, Y + 14], G0.st, 0); P([X - 23, Y + 4, X - 19, Y - 13, X - 4, Y - 21, X + 15, Y - 17, X + 8, Y - 8, X - 10, Y - 4], G0.stL, 0); P([X + 24, Y - 3, X + 19, Y + 12, X + 2, Y + 17, X - 15, Y + 14, X - 4, Y + 8, X + 12, Y + 4], G0.stD, 0); P([X - 23, Y + 4, X - 19, Y - 13, X - 4, Y - 21, X + 15, Y - 17, X + 24, Y - 3, X + 19, Y + 12, X + 2, Y + 17, X - 15, Y + 14], null, 2.2);
    Ln([X - 10, Y - 4, X - 6, Y + 6], 'rgba(23,17,13,.65)', 1.2); cry(X - 9, Y - 15, X - 16 + sl * 22, Y - 42, 5.6); cry(X + 4, Y - 18, X + 6 + sl * 22, Y - 37, 4.6);
    const w = Wd([X - 6, Y - 30]); LIGHTS.push({ x: w[0], y: w[1], r: 30 * S, c: lightC, a: gl * .24 }) }
  /* 横扫、砸拳的那一道弧光 */
  if (sweep > 0) { const X = shN[0], Y = shN[1] + 6; c.globalAlpha = sweep * .75; c.beginPath(); c.arc(X, Y, 84, -1.25, .95); c.arc(X - 14, Y + 4, 66, .85, -1.1, true); c.closePath(); c.fillStyle = enr ? '#ffd0b0' : '#d8f4ff'; c.fill(); c.globalAlpha = 1 }
  /* 崩解：碎石往外蹦 */
  if (chips > 0) for (let i = 0; i < 5; i++) { const a = i * 1.3 + .4, d = 52 + chips * 34 + (i % 2) * 10, q = T(8 + Math.cos(a) * d, -100 - Math.abs(Math.sin(a)) * d * .7); P([q[0] - 4, q[1] + 1, q[0], q[1] - 4.4, q[0] + 4.6, q[1], q[0] + 1, q[1] + 4], i % 2 ? G0.stL : G0.st, 1.4) }
  if (enr && dead <= 0) { const w = Wd(T(10, -100)); LIGHTS.push({ x: w[0], y: w[1], r: 110 * S, c: 'red', a: .22 + Math.sin(t * 6) * .06 }) }
  c.restore();
  return { fistR: Wd(AN.h), fistL: Wd(AF.h), top: Wd(T(14, -165)) };
}
/* —— 小怪：星骸裂片（重画）。一块会爬的碎岩，背上顶着一簇晶刺，两只发光的小眼，螃蟹似的四条腿 —— */
function drawShard(c, x, y, o) {
  const S = o.s || 1, t = o.t || 0, mv = o.mv || 0, ph = o.walk || 0, id = o.idx || 0, hop = Math.abs(Math.sin(ph * 1.4)) * 2.6 * mv + Math.sin(t * 3 + id) * 1, st = o.stun ? .35 : 1, K = GOL.K;
  c.save(); c.translate(x, y); c.scale(S, S); c.lineJoin = 'round'; c.lineCap = 'round';
  const pth = a => { c.beginPath(); c.moveTo(a[0], a[1]); for (let i = 2; i < a.length; i += 2) c.lineTo(a[i], a[i + 1]) };
  const P = (a, fill, lw) => { pth(a); c.closePath(); if (fill) { c.fillStyle = fill; c.fill() } if (lw !== 0) { c.strokeStyle = K; c.lineWidth = lw || 1.5; c.stroke() } };
  const by = -9 - hop;
  /* 腿：两节，尖脚，走起来前后划 */
  for (let i = 0; i < 4; i++) { const sx = i < 2 ? -1 : 1, k = i % 2, sw = Math.sin(ph * 1.4 + i * 1.7) * 2.6 * mv, kx = sx * (11 + k * 3.4), ky = by - 3 + k * 3.6, fx = sx * (14.5 + k * 5.4) + sw, fy = k ? 1 : -1.6; pth([sx * 6, by + 1.5, kx, ky, fx, fy]); c.strokeStyle = K; c.lineWidth = 4.4; c.stroke(); c.strokeStyle = k ? '#565462' : '#413f4c'; c.lineWidth = 2.2; c.stroke() }
  /* 晶簇 */
  const cry = (bx, tx, ty, w) => { const yy = by - 4; P([bx - w, yy, bx - w * .8, yy - (yy - ty) * .3, tx, ty, bx + w * .8, yy - (yy - ty) * .3, bx + w, yy], GOL.cr, 0); c.globalAlpha = st; P([bx - w, yy, bx - w * .8, yy - (yy - ty) * .3, tx, ty, bx, yy], GOL.crL, 0); c.globalAlpha = 1; P([bx + w * .8, yy - (yy - ty) * .3, tx, ty, bx + w, yy, bx + w * .3, yy], GOL.crM, 0); P([bx - w, yy, bx - w * .8, yy - (yy - ty) * .3, tx, ty, bx + w * .8, yy - (yy - ty) * .3, bx + w, yy], null, 1.4) };
  cry(-6, -9.4, by - 19, 3); cry(6.4, 10, by - 16, 2.8); cry(0, .6, by - 27, 3.8);
  /* 身子：一块碎岩 */
  P([-11, by + 3, -9.4, by - 5, -3, by - 8, 5, by - 7.4, 11, by - 2.4, 10, by + 5, 3, by + 8, -6, by + 7.4], GOL.st, 0); P([-11, by + 3, -9.4, by - 5, -3, by - 8, 5, by - 7.4, 2, by - 2.6, -6, by - 1], GOL.stL, 0); P([11, by - 2.4, 10, by + 5, 3, by + 8, -6, by + 7.4, -2, by + 4, 6, by + 2], GOL.stD, 0);
  P([-11, by + 3, -9.4, by - 5, -3, by - 8, 5, by - 7.4, 11, by - 2.4, 10, by + 5, 3, by + 8, -6, by + 7.4], null, 1.6);
  /* 眼：两道发光的缝；晕了就暗下去 */
  c.fillStyle = '#15121a'; c.beginPath(); c.ellipse(-3.6, by + 1.6, 2.5, 2, 0, 0, TAU); c.ellipse(3.8, by + 1.6, 2.5, 2, 0, 0, TAU); c.fill(); c.globalAlpha = st; c.fillStyle = '#c4f0ff'; c.beginPath(); c.ellipse(-3.6, by + 1.6, 1.5, 1.1, 0, 0, TAU); c.ellipse(3.8, by + 1.6, 1.5, 1.1, 0, 0, TAU); c.fill(); c.globalAlpha = 1;
  c.restore();
  LIGHTS.push({ x, y: y + (by - 12) * S, r: 24 * S, c: 'cyan', a: .45 * st });
}

/* —— 四条腿的：荒原狼、刺鬃野猪、晶化野猪。和人一样是一副骨架按朝向转过去再投影 —— */
const BEAST = {
  wolf: { len: 14.5, sh: 21.5, hip: 19.5, w: 4.5, chest: 6.2, head: 4.5, snout: 8.5, leg: 2, tail: 14, ear: 5, neck: 5.5, fur: pal('#615d58', .56, 1.32), under: '#8d877c', eye: '#ffd060' },
  boar: { len: 16, sh: 19.5, hip: 17, w: 7.2, chest: 8.8, head: 6.4, snout: 7, leg: 2.5, tail: 5, ear: 3, fur: pal('#54402f', .56, 1.3), under: '#6e5946', eye: '#e06a48', tusk: 1, mane: '#2a2018' },
  cboar: { len: 16, sh: 19.5, hip: 17, w: 7.2, chest: 8.8, head: 6.4, snout: 7, leg: 2.5, tail: 5, ear: 3, fur: pal('#443f50', .56, 1.35), under: '#5a556a', eye: CYE, tusk: 1, mane: '#24222c', cry: 3 },
  bigboar: { len: 16.5, sh: 20.5, hip: 18, w: 7.8, chest: 9.6, head: 6.8, snout: 7, leg: 2.8, tail: 5, ear: 3, fur: pal('#3d3948', .56, 1.38), under: '#565166', eye: CYE, tusk: 2, mane: '#201e28', cry: 5 },
};
function drawBeast(c, x, y, kind, o) {
  const B = BEAST[kind], S = o.s || 1, a = o.a, ca = Math.cos(a), sa = Math.sin(a), t = o.t || 0, ph = (o.walk || 0) * 1.25, mv = o.mv || 0, act = o.act, at = o.at === undefined ? 9 : o.at, W = o.wind || 1.2;
  let lunge = 0, dip = 0, crouch = 0, rear = 0, shake = 0;
  if (act === 'atk' && at < .36) { lunge = Math.sin(at / .36 * PI) * 6; dip = -lunge * .2 }
  else if (act === 'charge') { if (at < W) { const e = Math.min(1, at / .35); crouch = e * 3.5; dip = e * 4; shake = Math.sin(t * 40) * .6 * e } else if (at < W + .3) lunge = 5 }
  else if (act === 'spin' || act === 'cast') { if (at < W) rear = Math.min(1, at / (W * .7)); else if (at < W + .25) { rear = 0; crouch = 3 * (1 - (at - W) / .25) } }
  else if (act === 'raise' && at < .6) { crouch = Math.sin(at / .6 * PI) * 4; dip = crouch }
  else if (act === 'stag' && at < 1.2) { shake = Math.sin(t * 30) * 1.2; dip = 3 }
  const bob = Math.sin(ph * 2) * .9 * mv + Math.sin(t * 2 + (o.idx || 0)) * .3 * (1 - mv) - crouch;
  const P = (f, r, u) => [x + shake + (f * ca - r * sa) * S, y + ((f * sa + r * ca) * KY - Math.max(0, u)) * S, f * sa + r * ca];
  const hipF = -B.len + lunge * .4, shF = B.len * .78 + lunge, hipU = B.hip + bob, shU = B.sh + bob + rear * 9, hdF = shF + B.head + 3 + lunge * .3, hdU = shU + (B.neck === undefined ? -1 : B.neck) - dip + rear * 5;
  c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = .9 * S;
  const legs = [[shF - 1.5, 1, 0, shU], [shF - 1.5, -1, PI, shU], [hipF + 1.5, 1, PI, hipU], [hipF + 1.5, -1, 0, hipU]].map(([f, sd, p0, top], i) => {
    const p = ph + p0, front = i < 2, sw = Math.sin(p) * 6 * mv, lift = Math.max(0, Math.cos(p)) * 4.5 * mv + (front ? rear * 10 : 0), r = sd * B.w * .78;
    return { top: P(f, r, top - B.chest * .5), mid: P(f + sw * .4 + (front ? 1.2 : -3.6), r, (top - B.chest * .5) * .5 + lift * .6), foot: P(f + sw + (front ? rear * 3 : 0), r, lift), z: f * sa + r * ca };
  });
  const drawLeg = g => { limb(c, g.top[0], g.top[1], g.mid[0], g.mid[1], B.leg * 1.5 * S, B.leg * S, B.fur.d); limb(c, g.mid[0], g.mid[1], g.foot[0], g.foot[1], B.leg * S, B.leg * .8 * S, B.fur.d) };
  const hip = P(hipF, 0, hipU), mid = P((hipF + shF) / 2, 0, (hipU + shU) / 2 - .6), sh = P(shF, 0, shU), hd = P(hdF, 0, hdU), sn = P(hdF + B.snout, 0, hdU - 2.6 - dip * .3);
  const drawTail = () => { const sway = Math.sin(t * 3 + ph) * 2.5; if (B.tail > 8) { const t1 = P(hipF - B.tail * .55, sway * .5, hipU - 3 - mv * 2), t2 = P(hipF - B.tail, sway, hipU - 9 + mv * 4); limb(c, hip[0], hip[1], t1[0], t1[1], 2.2 * S, 2.6 * S, B.fur.b); limb(c, t1[0], t1[1], t2[0], t2[1], 2.6 * S, 1 * S, B.fur.b, B.fur.l) } else { const t1 = P(hipF - B.tail, sway, hipU + 3); seg(c, hip, t1, 1.6 * S, INK); seg(c, hip, t1, .9 * S, B.fur.b); c.strokeStyle = INK; c.lineWidth = .9 * S } };
  const drawBody = () => {
    limb(c, hip[0], hip[1], mid[0], mid[1], B.w * S, B.w * 1.05 * S, B.fur.b, B.fur.l); limb(c, mid[0], mid[1], sh[0], sh[1], B.w * 1.05 * S, B.chest * S, B.fur.b, B.fur.l);
    c.fillStyle = 'rgba(0,0,0,.24)'; c.beginPath(); c.ellipse(mid[0] + 1 * S, mid[1] + B.w * .55 * S, (Math.abs(ca) * B.len * .8 + 3) * S, B.w * .5 * S, 0, 0, TAU); c.fill();
    if (B.mane) { c.fillStyle = B.mane; for (let i = 0; i < 7; i++) { const k = i / 6, q = P(lerp(hipF + 3, shF + 2, k), 0, lerp(hipU, shU, k) + lerp(B.w, B.chest, k) - 1), h = (3 + k * 3.5 + Math.sin(i * 2.1) * .8) * S; c.beginPath(); c.moveTo(q[0] - 1.8 * S, q[1] + 1 * S); c.lineTo(q[0] - ca * 1.5 * S, q[1] - h); c.lineTo(q[0] + 1.8 * S, q[1] + 1 * S); c.closePath(); c.fill() } }
    if (B.cry) for (let i = 0; i < B.cry; i++) { const k = (i + .5) / B.cry, q = P(lerp(hipF + 2, shF, k), (i % 2 ? 1 : -1) * B.w * .3, lerp(hipU, shU, k) + lerp(B.w, B.chest, k) - 1.5), h = (8 + (i * 37 % 7)) * S, w = (2.4 + (i % 3) * .5) * S, dx = ((i * 13) % 5 - 2) * .7 * S; c.beginPath(); c.moveTo(q[0] - w, q[1]); c.lineTo(q[0] + dx, q[1] - h); c.lineTo(q[0] + w, q[1]); c.closePath(); c.fillStyle = '#4a3f8c'; c.fill(); c.stroke(); c.beginPath(); c.moveTo(q[0] - w, q[1]); c.lineTo(q[0] + dx, q[1] - h); c.lineTo(q[0] - w * .1, q[1]); c.closePath(); c.fillStyle = '#8fd8ff'; c.fill(); if (i % 2 === 0) LIGHTS.push({ x: q[0], y: q[1] - h * .6, r: 15 * S, c: 'cyan', a: .5 }) }
  };
  const drawHead = () => {
    limb(c, sh[0], sh[1] - B.chest * .25 * S, hd[0], hd[1], B.chest * .78 * S, B.head * S, B.fur.b, B.fur.l); limb(c, hd[0], hd[1], sn[0], sn[1], B.head * .86 * S, B.head * (B.tusk ? .56 : .36) * S, B.fur.b, B.fur.l);
    c.beginPath(); c.arc(sn[0], sn[1], B.head * (B.tusk ? .34 : .22) * S, 0, TAU); c.fillStyle = '#16120f'; c.fill();
    for (const sd of [1, -1]) {
      const e0 = P(hdF - 1.5, sd * B.head * .62, hdU + B.head * .7), e1 = P(hdF - 3, sd * B.head * .9, hdU + B.head * .7 + B.ear); c.beginPath(); c.moveTo(e0[0] - 1.6 * S, e0[1] + 1 * S); c.lineTo(e1[0], e1[1]); c.lineTo(e0[0] + 1.6 * S, e0[1] + 1 * S); c.closePath(); c.fillStyle = B.fur.d; c.fill(); c.stroke();
      const ey = P(hdF + 2.4, sd * B.head * .6, hdU + 1.2); if (ey[2] - hd[2] > -B.head * .5 || Math.abs(ca) > .5) { c.fillStyle = B.eye; c.beginPath(); c.arc(ey[0], ey[1], 1.05 * S, 0, TAU); c.fill(); if (B.cry) LIGHTS.push({ x: ey[0], y: ey[1], r: 6 * S, c: 'cyan', a: .8 }) }
      if (B.tusk) { const k0 = P(hdF + B.snout * .6, sd * B.head * .5, hdU - 3.4), k1 = P(hdF + B.snout * .9, sd * B.head * .8, hdU + (B.tusk > 1 ? 3 : 1)); seg(c, k0, k1, 2 * S, INK); seg(c, k0, k1, 1.1 * S, B.cry ? '#bfeaff' : '#e8e0cc'); c.strokeStyle = INK; c.lineWidth = .9 * S }
    }
  };
  for (const g of legs) if (g.z < 0) drawLeg(g);
  if (sa >= -.15) { drawTail(); drawBody(); for (const g of legs) if (g.z >= 0) drawLeg(g); drawHead() } else { drawHead(); drawBody(); for (const g of legs) if (g.z >= 0) drawLeg(g); drawTail() }
}

/* —— 山海经的妖物和凶兽：画法在 28_dy.js（DY，从《山海荡妖录》搬来）。这里把妖物烤成四帧小图、对齐到脚底，加出手、挨打、倒下的样子；凶兽每帧现画 —— */
const DYS = {}, DYB = {}, DY_SS = 3, DY_W = 64, DY_H = 60, DY_K = 1.5;
function dyBox(cv, ss, W, H) { const w = cv.width, h = cv.height, d = cv.getContext('2d').getImageData(0, 0, w, h).data; let x0 = w, x1 = 0, y0 = h, y1 = 0; for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) if (d[(y * w + x) * 4 + 3] > 70) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y } if (x1 < x0) return [-10, -10, 20, 20]; return [x0 / ss - W / 2, y0 / ss - H / 2, (x1 - x0) / ss, (y1 - y0) / ss] }
function dySprite(id) {
  if (DYS[id]) return DYS[id]; const f = [];
  for (let i = 0; i < 4; i++) { const cv = document.createElement('canvas'); cv.width = DY_W * DY_SS; cv.height = DY_H * DY_SS; const g = cv.getContext('2d'); g.translate(cv.width / 2, cv.height / 2); g.scale(DY_SS, DY_SS); DY.mon(g, id, i / 4 * (TAU / 10) + .01); f.push(cv) }
  const fl = document.createElement('canvas'); fl.width = f[0].width; fl.height = f[0].height; { const g = fl.getContext('2d'); g.drawImage(f[0], 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(255,240,220,.7)'; g.fillRect(0, 0, fl.width, fl.height) }
  return DYS[id] = { f, fl, bb: dyBox(f[0], DY_SS, DY_W, DY_H) };
}
/* o: { s, dir, t, walk, mv, act, at, hit, dead } */
function drawDy(c, x, y, id, o) {
  const S = dySprite(id), k = (o.s || 1) * DY_K, bb = S.bb, dir = o.dir || 1, at = o.at === undefined ? 9 : o.at;
  const fr = o.hit ? S.fl : o.mv > .2 ? S.f[Math.floor((o.walk || 0) * 1.6) & 3] : S.f[Math.floor((o.t || 0) * 1.6 + id.length) & 1];
  let lunge = 0, tip = 0; if (o.act && o.act !== 'die' && o.act !== 'stag' && o.act !== 'cast' && at < .34) { const p = at / .34; lunge = Math.sin(p * PI) * 9; tip = Math.sin(p * PI) * .16 }
  if (o.act === 'cast' || o.act === 'raise') tip = -.1 + Math.sin((o.t || 0) * 18) * .03;      // 蓄力：身子往后压，微微发抖
  c.save(); c.translate(x + lunge * dir * k, y); c.scale(dir * k, k); if (o.dead > 0) { c.globalAlpha *= 1 - o.dead * .55; c.scale(1 + o.dead * .1, 1 - o.dead * .6) } c.rotate(tip);
  c.drawImage(fr, -DY_W / 2 - (bb[0] + bb[2] / 2), -DY_H / 2 - (bb[1] + bb[3]), DY_W, DY_H); c.restore();
}
function dyBossBox(id) { if (DYB[id]) return DYB[id]; const W = 190, H = 160, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'); g.translate(W / 2, H / 2); DY.boss(g, id, 1.2); return DYB[id] = dyBox(cv, 1, W, H) }
function drawDyBoss(c, x, y, id, o) {
  const bb = dyBossBox(id), k = (o.s || 1) * DY_K, dir = o.dir || 1, at = o.at === undefined ? 9 : o.at; let lunge = 0, tip = 0;
  if (o.act && o.act !== 'die' && o.act !== 'stag' && o.act !== 'cast' && o.act !== 'raise' && at < .4) { const p = at / .4; lunge = Math.sin(p * PI) * 12; tip = Math.sin(p * PI) * .1 }
  if (o.act === 'cast' || o.act === 'raise' || o.act === 'charge') tip = -.07 + Math.sin((o.t || 0) * 16) * .025;
  c.save(); c.translate(x + lunge * dir * k, y); c.scale(dir * k, k); if (o.dead > 0) { c.globalAlpha *= 1 - o.dead * .5; c.scale(1 + o.dead * .08, 1 - o.dead * .5) } c.rotate(tip);
  c.translate(-(bb[0] + bb[2] / 2), -(bb[1] + bb[3])); DY.boss(c, id, o.t || 0, o.bs ? Object.assign({ flinch: o.hit ? 1 : 0 }, o.bs) : { flinch: o.hit ? 1 : 0 }); c.restore();      /* o.bs：攻击动作要的状态（俯冲、落地、张嘴……各凶兽的画法里认的 st，见 41_anim.js） */
}
