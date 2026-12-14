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
/* —— 首领：碎星巨像。一身碎岩，胸口嵌着一块星骸，裂缝里透着光 —— */
const ROCK = pal('#3d3c40', .58, 1.42), ROCK2 = pal('#4a4744', .6, 1.35);
function rockPoly(c, pts, col) { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.closePath(); c.fillStyle = col; c.fill(); c.stroke() }
function drawGolem(c, x, y, o) {
  const S = o.s || 1, a = o.a, ca = Math.cos(a), sa = Math.sin(a), absS = Math.abs(sa), absC = Math.abs(ca), t = o.t, act = o.act, at = o.at, mv = o.mv || 0, ph = (o.walk || 0) * .55;
  let sink = 0, leanF = 0, glow = .55 + Math.sin(t * 2.1) * .1; const dead = o.dead || 0;
  const aR = { th: .12, el: .25, ab: .34 }, aL = { th: .12, el: .25, ab: .34 }; const sw = Math.sin(ph) * mv;
  aR.th -= sw * .3; aL.th += sw * .3;
  if (act === 'atk' && at < .8) { const p = at / .8; if (p < .45) { const e = p / .45; aR.th = lerp(.12, 2.9, e); aR.el = lerp(.25, .9, e); leanF = -e * 5 } else if (p < .6) { const e = (p - .45) / .15; aR.th = lerp(2.9, .9, e); aR.el = lerp(.9, .1, e); leanF = lerp(-5, 9, e) } else { const e = (p - .6) / .4; aR.th = lerp(.9, .12, e); aR.el = lerp(.1, .25, e); leanF = lerp(9, 0, e) } }
  else if (act === 'cleave') { const W = o.wind || 1.4, p = at / W; if (p < 1) { const e = Math.min(1, p * 1.6); aR.th = lerp(.12, 1.9, e); aR.ab = lerp(.34, 1.25, e); aL.th = lerp(.12, 1.5, e); aL.ab = -e * .6; leanF = -e * 5; glow = .6 + p * .3 } else if (at < W + .5) { const e = Math.min(1, (at - W) / .16); aR.th = 1.55; aR.ab = lerp(1.25, -.9, e); aL.th = 1.4; aL.ab = lerp(-.6, .9, e); leanF = 8 * (1 - (at - W) / .5) } }
  else if (act === 'cast' && o.bc) { const p = o.bc.t / o.bc.dur; if (o.bc.id === 'summon') { sink = Math.min(1, p * 3) * 16; aR.th = aL.th = .5; aR.ab = aL.ab = .7; glow = .5 + Math.abs(Math.sin(t * 16)) * .5 } else { const e = Math.min(1, p * 4); aR.th = aL.th = lerp(.12, 2.25, e) + Math.sin(t * 12) * .03; aR.ab = aL.ab = lerp(.34, 1.1, e); aR.el = aL.el = .5; glow = .7 + p * .5 } }
  else if (act === 'raise' && at < .9) { const e = Math.sin(Math.min(1, at / .9) * PI); aL.th = lerp(.12, 3, e); aL.el = .2; glow = .6 + e * .4 }
  else if (act === 'stag' && at < 1.3) { const e = Math.sin(Math.min(1, at / 1.3) * PI); leanF = -e * 12; aR.th = aL.th = .12 + e * 1.2; aR.ab = aL.ab = .34 + e * .7; glow = .25 }
  if (dead > 0) { sink = dead * 46; glow = Math.max(0, .5 - dead * .8); aR.th = aL.th = .3; leanF = dead * 14 }
  if (o.enr) glow += .25;
  const bob = (Math.cos(ph * 2) - 1) * 1.6 * mv + Math.sin(t * 1.3) * .8 - sink;
  const P = (f, r, u) => [x + (f * ca - r * sa) * S, y + ((f * sa + r * ca) * KY - Math.max(0, u)) * S, f * sa + r * ca];
  const hipU = 56 + bob, shU = 116 + bob, SH = 37, CH = 23;
  const leg = s => { const p = ph + (s > 0 ? 0 : PI), sv = Math.sin(p) * .34 * mv, lift = Math.max(0, Math.cos(p)) * mv, th = sv, kf = Math.sin(th) * 27 + leanF * .2, ku = Math.max(18, hipU - Math.cos(th) * 27), sh2 = th - .1 - lift * .5, af = kf + Math.sin(sh2) * 27, au = Math.max(6, ku - Math.cos(sh2) * 27); return { h: P(leanF * .3, s * 15, hipU), k: P(kf, s * 17, ku), a: P(af, s * 18, au), z: (kf + af) / 2 * sa + s * 17 * ca } };
  const arm = (s, A) => { const c1 = Math.cos(A.ab), ef = leanF + Math.sin(A.th) * 44 * c1, er = s * (SH + 4 + Math.sin(A.ab) * 44), eu = shU - 6 - Math.cos(A.th) * 44 * c1, t2 = A.th + A.el, hf = ef + Math.sin(t2) * 46 * c1, hr = er + s * Math.sin(A.ab) * 20, hu = eu - Math.cos(t2) * 46 * c1; return { s: P(leanF, s * (SH + 2), shU - 4), e: P(ef, er, eu), h: P(hf, hr, hu), hf, hr, hu } };
  c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 1.5 * S;
  const LR = leg(1), LL = leg(-1), AR = arm(1, aR), AL = arm(-1, aL), GC = '#8fe2ff';
  const vein = (p, q, w) => { c.strokeStyle = 'rgba(120,200,255,' + Math.min(1, glow) * .85 + ')'; c.lineWidth = w * S; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo((p[0] + q[0]) / 2 + 3 * S, (p[1] + q[1]) / 2 - 2 * S); c.lineTo(q[0], q[1]); c.stroke(); c.strokeStyle = INK; c.lineWidth = 1.5 * S };
  const drawLeg = g => { limb(c, g.h[0], g.h[1], g.k[0], g.k[1], 14 * S, 12.5 * S, ROCK.b, ROCK.l); limb(c, g.k[0], g.k[1], g.a[0], g.a[1], 12.5 * S, 14 * S, ROCK2.b, ROCK2.l); c.beginPath(); c.ellipse(g.a[0] + ca * 5 * S, g.a[1] + 5 * S, 17 * S, 9 * S, 0, 0, TAU); c.fillStyle = ROCK.d; c.fill(); c.stroke(); vein(g.k, g.a, 1.6) };
  const spike = (bx, by, dx, dy, w, col, col2) => { c.beginPath(); c.moveTo(bx - w, by); c.lineTo(bx + dx, by - dy); c.lineTo(bx + w, by); c.closePath(); c.fillStyle = col; c.fill(); c.stroke(); c.beginPath(); c.moveTo(bx - w, by); c.lineTo(bx + dx, by - dy); c.lineTo(bx - w * .1, by); c.closePath(); c.fillStyle = col2; c.fill() };
  const drawArm = (A, s) => {
    limb(c, A.s[0], A.s[1], A.e[0], A.e[1], 14.5 * S, 12 * S, ROCK2.b, ROCK2.l); limb(c, A.e[0], A.e[1], A.h[0], A.h[1], 12 * S, 13.5 * S, ROCK.b, ROCK.l); vein(A.e, A.h, 2);
    const f = A.h, R = 15 * S; rockPoly(c, [[f[0] - R, f[1] - R * .5], [f[0] - R * .3, f[1] - R], [f[0] + R * .8, f[1] - R * .7], [f[0] + R, f[1] + R * .3], [f[0] + R * .3, f[1] + R], [f[0] - R * .8, f[1] + R * .7]], ROCK.b);
    c.beginPath(); c.moveTo(f[0] - R, f[1] - R * .5); c.lineTo(f[0] - R * .3, f[1] - R); c.lineTo(f[0] + R * .2, f[1] - R * .2); c.lineTo(f[0] - R * .5, f[1] + R * .1); c.closePath(); c.fillStyle = ROCK.l; c.fill();
    const sx = A.s[0], sy = A.s[1] - 4 * S; rockPoly(c, [[sx - 19 * S, sy + 2 * S], [sx - 13 * S, sy - 12 * S], [sx + 3 * S, sy - 16 * S], [sx + 17 * S, sy - 7 * S], [sx + 19 * S, sy + 8 * S], [sx + 4 * S, sy + 13 * S], [sx - 12 * S, sy + 11 * S]], ROCK2.b);
    c.beginPath(); c.moveTo(sx - 19 * S, sy + 2 * S); c.lineTo(sx - 13 * S, sy - 12 * S); c.lineTo(sx + 3 * S, sy - 16 * S); c.lineTo(sx - 2 * S, sy - 2 * S); c.closePath(); c.fillStyle = ROCK2.l; c.fill();
    spike(sx - 5 * S * s, sy - 12 * S, -3 * S * s, 24 * S, 5 * S, '#4a3f8c', '#8fd8ff'); spike(sx + 6 * S * s, sy - 9 * S, 5 * S * s, 15 * S, 4 * S, '#4a3f8c', '#7fc4f0');
    LIGHTS.push({ x: sx, y: sy - 22 * S, r: 34 * S, c: 'cyan', a: glow * .4 });
  };
  const drawTorso = () => {
    const sh = P(leanF, 0, shU), ws = P(leanF * .5, 0, 74 + bob), hp = P(leanF * .2, 0, hipU - 6), wS = (absS * SH + absC * CH + 3) * S, wW = (absS * 24 + absC * 19) * S, wH = (absS * 21 + absC * 17) * S;
    rockPoly(c, [[sh[0] - wS, sh[1] + 6 * S], [sh[0] - wS * .8, sh[1] - 10 * S], [sh[0] - wS * .3, sh[1] - 15 * S], [sh[0] + wS * .35, sh[1] - 14 * S], [sh[0] + wS * .82, sh[1] - 9 * S], [sh[0] + wS, sh[1] + 7 * S], [ws[0] + wW, ws[1]], [hp[0] + wH, hp[1]], [hp[0] - wH, hp[1] + 2 * S], [ws[0] - wW, ws[1] - 2 * S]], ROCK.b);
    c.beginPath(); c.moveTo(sh[0] - wS, sh[1] + 6 * S); c.lineTo(sh[0] - wS * .8, sh[1] - 10 * S); c.lineTo(sh[0] - wS * .3, sh[1] - 15 * S); c.lineTo(sh[0] - wS * .05, sh[1] - 2 * S); c.lineTo(ws[0] - wW * .5, ws[1] - 6 * S); c.lineTo(ws[0] - wW, ws[1] - 2 * S); c.closePath(); c.fillStyle = ROCK.l; c.fill();
    c.beginPath(); c.moveTo(sh[0] + wS * .5, sh[1] - 6 * S); c.lineTo(sh[0] + wS, sh[1] + 7 * S); c.lineTo(ws[0] + wW, ws[1]); c.lineTo(hp[0] + wH, hp[1]); c.lineTo(hp[0] + wH * .2, hp[1]); c.lineTo(ws[0] + wW * .35, ws[1] - 8 * S); c.closePath(); c.fillStyle = ROCK.d; c.fill();
    c.strokeStyle = 'rgba(8,7,6,.7)'; c.lineWidth = 1.1 * S; c.beginPath(); c.moveTo(sh[0] - wS * .5, sh[1] - 2 * S); c.lineTo(sh[0] - wS * .2, sh[1] + 12 * S); c.lineTo(ws[0] - wW * .6, ws[1] + 4 * S); c.moveTo(sh[0] + wS * .3, sh[1] + 2 * S); c.lineTo(ws[0] + wW * .1, ws[1] - 2 * S); c.lineTo(hp[0] + wH * .5, hp[1] - 8 * S); c.stroke(); c.strokeStyle = INK; c.lineWidth = 1.5 * S;
    if (sa > -.3) {      // 胸口的星骸
      const k = .35 + .65 * Math.min(1, sa + .3), cc = P(leanF + CH * .9, 0, 94 + bob), w = 11 * k * S, h = 15 * S, X = cc[0], Y = cc[1];
      const cr = (dx, dy, dx2, dy2) => vein([X + dx * S * k, Y + dy * S], [X + dx2 * S * k, Y + dy2 * S], 1.8);
      cr(-8, -6, -24, -16); cr(8, -4, 26, -12); cr(-6, 10, -18, 26); cr(7, 11, 16, 28); cr(0, 14, 2, 34);
      c.beginPath(); c.moveTo(X, Y - h); c.lineTo(X + w, Y - h * .2); c.lineTo(X + w * .6, Y + h * .8); c.lineTo(X - w * .5, Y + h); c.lineTo(X - w, Y); c.closePath(); c.fillStyle = '#5a4fb0'; c.fill(); c.stroke();
      c.beginPath(); c.moveTo(X, Y - h); c.lineTo(X + w * .25, Y); c.lineTo(X - w * .5, Y + h); c.lineTo(X - w, Y); c.closePath(); c.fillStyle = GC; c.globalAlpha = Math.min(1, .45 + glow * .5); c.fill(); c.globalAlpha = 1;
      c.beginPath(); c.moveTo(X - w * .2, Y - h * .6); c.lineTo(X + w * .1, Y - h * .1); c.lineTo(X - w * .5, Y + h * .2); c.closePath(); c.fillStyle = '#f0fbff'; c.globalAlpha = Math.min(1, glow); c.fill(); c.globalAlpha = 1;
      LIGHTS.push({ x: X, y: Y, r: (46 + glow * 46) * S, c: 'cyan', a: Math.min(1, glow * .95) }); LIGHTS.push({ x: X, y: Y, r: (24 + glow * 20) * S, c: 'white', a: Math.min(1, glow * .5) });
    } else {      // 背上的晶刺
      for (const [r, u, dy, w] of [[-13, 108, 30, 7], [3, 114, 40, 8], [16, 104, 26, 6]]) { const b0 = P(leanF - CH * .7, r, u + bob); spike(b0[0], b0[1], 2 * S, dy * S, w * S, '#4a3f8c', '#8fd8ff') }
      const bk = P(leanF - CH * .7, 0, 112 + bob); LIGHTS.push({ x: bk[0], y: bk[1] - 16 * S, r: 60 * S, c: 'cyan', a: glow * .55 });
    }
  };
  const drawHead = () => {
    const hc = P(leanF + 5, 0, 127 + bob), X = hc[0], Y = hc[1], R = 12 * S;
    rockPoly(c, [[X - R, Y + 3 * S], [X - R * .8, Y - R * .7], [X - R * .1, Y - R * 1.05], [X + R * .8, Y - R * .6], [X + R, Y + 4 * S], [X + R * .4, Y + R * .9], [X - R * .5, Y + R * .85]], ROCK2.b);
    c.beginPath(); c.moveTo(X - R, Y + 3 * S); c.lineTo(X - R * .8, Y - R * .7); c.lineTo(X - R * .1, Y - R * 1.05); c.lineTo(X - R * .1, Y); c.closePath(); c.fillStyle = ROCK2.l; c.fill();
    if (sa > -.35) { const ex = X + ca * 6 * S, ew = (2.5 + 5.5 * Math.min(1, sa + .35)) * S; c.fillStyle = '#0a0a0c'; c.fillRect(ex - ew - 1.5 * S, Y - 2.6 * S, ew * 2 + 3 * S, 5.2 * S); c.fillStyle = o.enr ? '#ff9a7a' : GC; c.globalAlpha = Math.min(1, .5 + glow * .5); c.fillRect(ex - ew, Y - 1.3 * S, ew * 2, 2.6 * S); c.globalAlpha = 1; LIGHTS.push({ x: ex, y: Y, r: 20 * S, c: o.enr ? 'fire' : 'cyan', a: Math.min(1, glow * .8) }) }
  };
  if (LR.z < LL.z) { drawLeg(LR); drawLeg(LL) } else { drawLeg(LL); drawLeg(LR) }
  const dR = (AR.e[2] + AR.h[2]) / 2 + .01, dL = (AL.e[2] + AL.h[2]) / 2;
  const sq = [[dR, () => drawArm(AR, 1)], [dL, () => drawArm(AL, -1)], [0, () => { drawTorso(); drawHead() }]]; sq.sort((p, q) => p[0] - q[0]); for (const s of sq) s[1]();
  return { fistR: AR.h, fistL: AL.h, top: P(leanF, 0, 150 + bob) };
}
/* —— 小怪：星骸裂片，一撮会爬的晶簇 —— */
function drawShard(c, x, y, o) {
  const S = o.s || 1, t = o.t, mv = o.mv || 0, ph = o.walk || 0, id = o.idx || 0, hop = Math.abs(Math.sin(ph * 1.4)) * 3 * mv + Math.sin(t * 3 + id) * 1.2, by = y - (13 + hop) * S, st = o.stun ? .4 : 1;
  c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 1 * S;
  for (let i = 0; i < 4; i++) { const sx = (i < 2 ? -1 : 1), k = i % 2, lx = x + sx * (9 + k * 7) * S + Math.sin(ph * 1.4 + i * 1.6) * 3 * mv * S, ly = y + (k ? 2 : -3) * S; limb(c, x + sx * 5 * S, by + 2 * S, x + sx * (10 + k * 4) * S, by - 4 * S + k * 5 * S, 1.6 * S, 1.3 * S, '#2a292d'); limb(c, x + sx * (10 + k * 4) * S, by - 4 * S + k * 5 * S, lx, ly, 1.3 * S, .8 * S, '#3a383e') }
  rockPoly(c, [[x - 10 * S, by + 3 * S], [x - 7 * S, by - 6 * S], [x + 2 * S, by - 8 * S], [x + 10 * S, by - 2 * S], [x + 8 * S, by + 6 * S], [x - 3 * S, by + 8 * S]], ROCK.b);
  const sp = (bx, dx, dy, w) => { c.beginPath(); c.moveTo(x + (bx - w) * S, by - 3 * S); c.lineTo(x + (bx + dx) * S, by - dy * S); c.lineTo(x + (bx + w) * S, by - 3 * S); c.closePath(); c.fillStyle = '#4a3f8c'; c.fill(); c.stroke(); c.beginPath(); c.moveTo(x + (bx - w) * S, by - 3 * S); c.lineTo(x + (bx + dx) * S, by - dy * S); c.lineTo(x + bx * S, by - 3 * S); c.closePath(); c.fillStyle = '#8fd8ff'; c.globalAlpha = st; c.fill(); c.globalAlpha = 1 };
  sp(-5, -3, 22, 3.6); sp(1, 1, 30, 4.4); sp(6, 4, 19, 3.2);
  LIGHTS.push({ x, y: by - 10 * S, r: 26 * S, c: 'cyan', a: .5 * st });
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
  c.translate(-(bb[0] + bb[2] / 2), -(bb[1] + bb[3])); DY.boss(c, id, o.t || 0, { flinch: o.hit ? 1 : 0 }); c.restore();
}
