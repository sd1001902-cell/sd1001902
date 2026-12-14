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
/* —— 五个职业的长相 —— */
const SKIN = pal('#b08a70', .62, 1.2), STEEL = pal('#6f7882', .55, 1.5), WOOD = pal('#4a3828', .6, 1.4), BRASS = pal('#a68639', .6, 1.35);
const LOOK = {
  warrior: { s: 1.02, sh: 8.3, ch: 5.4, wa: 6.3, hip: 5.8, seed: 1, body: pal('#68717b', .55, 1.45), arm: pal('#5f6872', .55, 1.45), fore: pal('#6f7882', .55, 1.5), leg: pal('#4a4f58', .6, 1.4), boot: pal('#33363c'), belt: '#2a211a', tab: pal('#6e2a22', .6, 1.3),
    cape: pal('#5a211b', .55, 1.3), capeLen: 15, helm: 1, shell: pal('#757e89', .55, 1.5), faceCol: '#15161a', crest: pal('#8e2f25', .6, 1.3), pauldron: 1, rh: 'sword', lh: 'shield', shield: pal('#2f3b4c', .6, 1.4), glove: '#565e68' },
  priest: { s: .97, sh: 6.8, ch: 4.5, wa: 5.3, hip: 5.4, seed: 2, body: pal('#aaa18c', .6, 1.22), arm: pal('#a39a85', .6, 1.22), fore: pal('#aaa18c', .6, 1.22), leg: pal('#4a463c'), boot: pal('#3a342a'), belt: '#8f7434', robe: 1, cloth: pal('#a39a85', .6, 1.22), trim: '#b3913f',
    cowl: 1, hood: pal('#b5ac97', .6, 1.2), shell: pal('#b5ac97', .6, 1.2), faceCol: SKIN.b, hoodShade: 1, rh: 'staff', staffHead: 'sun', glove: SKIN.b },
  mage: { s: 1, sh: 6.9, ch: 4.5, wa: 5.3, hip: 5.4, seed: 3, body: pal('#343a60', .55, 1.5), arm: pal('#2f3558', .55, 1.5), fore: pal('#343a60', .55, 1.5), leg: pal('#22253a'), boot: pal('#1e1c20'), belt: '#7a6a4a', robe: 1, cloth: pal('#2f3558', .55, 1.5), trim: '#8f86c8',
    mantle: pal('#4b5180', .6, 1.4), shell: pal('#6a655e', .6, 1.3), faceCol: SKIN.b, rh: 'staff', staffHead: 'gem', glove: SKIN.b },
  hunter: { s: 1, sh: 7.4, ch: 4.8, wa: 5.6, hip: 5.4, seed: 4, body: pal('#5a5238', .58, 1.38), arm: pal('#4f4832', .58, 1.38), fore: pal('#3d3626', .6, 1.4), leg: pal('#3e3a2c', .6, 1.35), boot: pal('#2c261c'), belt: '#231c14', strap: '#2a2218',
    cape: pal('#313d2a', .55, 1.35), capeLen: 20, cowl: 1, hood: pal('#37442f', .55, 1.35), shell: pal('#37442f', .55, 1.35), faceCol: SKIN.b, hoodShade: 1, lh: 'bow', quiver: 1, glove: '#3d3626' },
  rogue: { s: .98, sh: 7.1, ch: 4.5, wa: 5.3, hip: 5.2, seed: 5, body: pal('#302e35', .55, 1.55), arm: pal('#2a282e', .55, 1.55), fore: pal('#3a3740', .55, 1.5), leg: pal('#26242a', .6, 1.5), boot: pal('#1a191c'), belt: '#5a2028', strap: '#4a1c22',
    cape: pal('#211f25', .6, 1.5), capeLen: 30, cowl: 1, hood: pal('#28262c', .6, 1.55), shell: pal('#28262c', .6, 1.55), faceCol: SKIN.b, hoodShade: 1, mask: '#5c212b', rh: 'dagger', lh: 'dagger', glove: '#2a282e' },
};
function drawHuman(c, x, y, L, o) {
  const S = L.s * (o.s || 1), a = o.a, ca = Math.cos(a), sa = Math.sin(a), mv = o.mv || 0, ph = o.walk || 0, t = o.t || 0, act = o.act, at = o.at === undefined ? 9 : o.at;
  const absS = Math.abs(sa), absC = Math.abs(ca);
  const bob = (Math.cos(ph * 2) - 1) * .55 * mv + Math.sin(t * 1.7 + L.seed) * .28 * (1 - mv);
  let lean = mv * 1.5 - (o.hit || 0) * 7, lunge = 0, swordA = .22, bowDraw = 0, trail = 0;
  const P = (f, r, u) => [x + (f * ca - r * sa) * S, y + ((f * sa + r * ca) * KY - u) * S, f * sa + r * ca];
  const swR = Math.sin(ph) * mv, armR = { th: .12 - swR * .55, el: .4 + mv * .35, ab: .14 }, armL = { th: .12 + swR * .55, el: .4 + mv * .35, ab: .14 };
  if (L.rh === 'sword') { armR.th = .4 - swR * .2; armR.el = .95 }
  if (L.rh === 'staff') { armR.th = .5 - swR * .12; armR.el = 1; armR.ab = .2 }
  if (L.rh === 'dagger') { armR.th = .1 - swR * .5; armR.el = .55 }
  if (L.lh === 'shield') { armL.th = .7; armL.el = 1.2; armL.ab = .3 }
  if (L.lh === 'dagger') { armL.th = .1 + swR * .5; armL.el = .55 }
  if (L.lh === 'bow') { armL.th = .35 + swR * .2; armL.el = .55 }
  if (act === 'atk' && at < .42) {
    const p = at / .42, e = p < .35 ? p / .35 : 1, k = p < .35 ? 0 : (p - .35) / .65, q = 1 - (1 - k) * (1 - k);
    armR.th = p < .35 ? lerp(.4, 2.7, e) : lerp(2.7, .75, q); armR.el = p < .35 ? lerp(.95, .5, e) : lerp(.5, .25, q); swordA = p < .35 ? lerp(.22, -.9, e) : lerp(-.9, 2, q); lunge = Math.sin(p * PI) * 2.5; trail = p > .35 && p < .9 ? q : 0;
    if (L.lh === 'dagger') { armL.th = lerp(1.7, .5, p); armL.el = .4 }
  } else if (act === 'bash' && at < .35) { const e = Math.sin(at / .35 * PI); armL.th = .7 + e * .8; armL.el = 1.2 - e * .9; lunge = e * 4 }
  else if (act === 'cast') { const w = Math.sin(t * 10) * .06; armL.th = 1.45 + w; armL.el = .35; armL.ab = .25; if (L.rh === 'staff') { armR.th = .95; armR.el = .8 } else { armR.th = 1.3 - w; armR.el = .45 } }
  else if (act === 'skill' && at < .4) { const e = Math.sin(at / .4 * PI); armL.th = lerp(armL.th, 1.6, e); armL.el = lerp(armL.el, .2, e); if (L.rh === 'staff') { armR.th = lerp(armR.th, 1.5, e); armR.el = lerp(armR.el, .5, e) } }
  else if (act === 'shoot' && at < .5) {
    const p = at / .5;
    if (L.lh === 'bow') { armL.th = 1.5; armL.el = .05; armL.ab = .1; armR.th = 1.3; armR.el = p < .55 ? lerp(1.2, 2.3, p / .55) : lerp(2.3, 1, (p - .55) / .45); bowDraw = p < .55 ? p / .55 : 0 }
    else { const e = Math.sin(p * PI); armL.th = lerp(armL.th, 1.55, e); armL.el = lerp(armL.el, .15, e) }
  }
  const hipU = 32 + bob * .6, shU = 52.5 + bob, fS = lean * .6 + lunge, fH = lunge * .5;
  const leg = s => {
    const p = ph + (s > 0 ? 0 : PI), sw = Math.sin(p) * .6 * mv, lift = Math.max(0, Math.cos(p)) * mv, th = sw + lift * .2, kn = .1 + lift * .95;
    const kf = fH + Math.sin(th) * 15, ku = hipU - Math.cos(th) * 15, sh = th - kn, af = kf + Math.sin(sh) * 14.5, au = Math.max(1.8, ku - Math.cos(sh) * 14.5);
    return { h: P(fH, s * 3.3, hipU), k: P(kf, s * 3.5, ku), a: P(af, s * 3.6, au), t: P(af + 4.4, s * 3.6, Math.max(.9, au - 1.2)) };
  };
  const arm = (s, A) => {
    const c1 = Math.cos(A.ab), ef = fS + Math.sin(A.th) * 10.5 * c1, er = s * (L.sh + Math.sin(A.ab) * 10.5), eu = shU - 1 - Math.cos(A.th) * 10.5 * c1, th2 = A.th + A.el;
    const hf = ef + Math.sin(th2) * 9.5, hr = er - s * Math.min(1.6, A.el) * 2.2, hu = eu - Math.cos(th2) * 9.5;
    return { s: P(fS, s * L.sh, shU - 1), e: P(ef, er, eu), h: P(hf, hr, hu), hf, hr, hu, th2 };
  };
  c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = .9 * S;
  const LR = leg(1), LL = leg(-1), AR = arm(1, armR), AL = arm(-1, armL);
  const widen = (p, q, m) => { if (Math.abs(p[0] - q[0]) < m * 2) { const mid = (p[0] + q[0]) / 2, sg = p[0] <= q[0] ? 1 : -1; p[0] = mid - m * sg; q[0] = mid + m * sg } };
  const drawCape = () => {
    const bf = -L.ch * .7, sw = Math.sin(t * 1.6 + L.seed) * .9 + Math.sin(ph * 2) * 1.2 * mv, ub = L.capeLen;
    let tl = P(fS + bf, -L.sh * .92, shU), tr = P(fS + bf, L.sh * .92, shU), bl = P(bf - 2.5 - mv * 5 + sw, -L.sh * 1.2, ub), br = P(bf - 2.5 - mv * 5 + sw, L.sh * 1.2, ub);
    if (tl[0] > tr[0]) { let q = tl; tl = tr; tr = q; q = bl; bl = br; br = q }
    widen(tl, tr, 2.4 * S); widen(bl, br, 3.6 * S);
    c.beginPath(); c.moveTo(tl[0], tl[1]); c.lineTo(tr[0], tr[1]); c.lineTo(br[0], br[1]); c.quadraticCurveTo((bl[0] + br[0]) / 2, (bl[1] + br[1]) / 2 + 2.6 * S, bl[0], bl[1]); c.closePath(); c.fillStyle = L.cape.b; c.fill(); c.stroke();
    c.strokeStyle = L.cape.d; c.lineWidth = .9 * S; for (const k of [.3, .62]) { c.beginPath(); c.moveTo(lerp(tl[0], tr[0], k), lerp(tl[1], tr[1], k) + 2 * S); c.lineTo(lerp(bl[0], br[0], k + .04), lerp(bl[1], br[1], k)); c.stroke() }
    c.strokeStyle = L.cape.l; c.lineWidth = .7 * S; c.beginPath(); c.moveTo(tl[0] + .6 * S, tl[1] + 1.5 * S); c.lineTo(bl[0] + .8 * S, bl[1] - 1.5 * S); c.stroke();
    c.strokeStyle = INK; c.lineWidth = .9 * S;
  };
  const drawQuiver = () => {
    const q = P(fS - L.ch - .6, 2.4, 44 + bob), q2 = P(fS - L.ch - 1.6, 3.4, 55 + bob);
    seg(c, q, q2, 3.4 * S, INK); seg(c, q, q2, 2.4 * S, '#4b3a26'); c.lineWidth = .7 * S;
    for (let i = -1; i <= 1; i++) { seg(c, [q2[0] + i * .9 * S, q2[1]], [q2[0] + i * 1.3 * S - .5 * S, q2[1] - 3.6 * S], .8 * S, '#b9b2a0') }
    c.strokeStyle = INK; c.lineWidth = .9 * S;
  };
  const drawLeg = g => { limb(c, g.h[0], g.h[1], g.k[0], g.k[1], 4.1 * S, 3.4 * S, L.leg.b, L.leg.l); limb(c, g.k[0], g.k[1], g.a[0], g.a[1], 3.2 * S, 2.5 * S, L.leg.b, L.leg.l); limb(c, g.a[0], g.a[1], g.t[0], g.t[1], 2.4 * S, 1.9 * S, L.boot.b) };
  const drawSkirt = () => {
    const top = P(fH, 0, 39 + bob * .6), bot = P(fH - mv * 2.2, 0, 2.6), wT = (absS * L.wa + absC * L.ch * .9 + .7) * S, wB = (absS * 7.4 + absC * 5.6 + mv * .8) * S, sw = Math.sin(ph * 2) * .8 * mv * S;
    c.beginPath(); c.moveTo(top[0] - wT, top[1]); c.lineTo(top[0] + wT, top[1]); c.lineTo(bot[0] + wB + sw, bot[1]); c.quadraticCurveTo(bot[0], bot[1] + 2.4 * S, bot[0] - wB + sw, bot[1]); c.closePath(); c.fillStyle = L.cloth.b; c.fill(); c.stroke();
    c.beginPath(); c.moveTo(top[0] + wT * .2, top[1]); c.lineTo(top[0] + wT, top[1]); c.lineTo(bot[0] + wB + sw, bot[1]); c.lineTo(bot[0] + wB * .3 + sw, bot[1] + 1.2 * S); c.closePath(); c.fillStyle = 'rgba(0,0,0,.26)'; c.fill();
    c.strokeStyle = L.cloth.d; c.lineWidth = .8 * S; for (const k of [-.45, .1, .55]) { c.beginPath(); c.moveTo(top[0] + wT * k * .7, top[1] + 3 * S); c.lineTo(bot[0] + wB * k + sw, bot[1] - .5 * S); c.stroke() }
    c.strokeStyle = L.cloth.l; c.lineWidth = .7 * S; c.beginPath(); c.moveTo(top[0] - wT + .7 * S, top[1] + 1.5 * S); c.lineTo(bot[0] - wB + sw + 1 * S, bot[1] - 1.5 * S); c.stroke();
    if (L.trim) { c.strokeStyle = L.trim; c.lineWidth = 1 * S; c.beginPath(); c.moveTo(bot[0] + wB + sw - .6 * S, bot[1] - 1.2 * S); c.quadraticCurveTo(bot[0], bot[1] + 1.2 * S, bot[0] - wB + sw + .6 * S, bot[1] - 1.2 * S); c.stroke() }
    c.strokeStyle = INK; c.lineWidth = .9 * S;
  };
  const drawTorso = () => {
    const sh = P(fS, 0, shU), ws = P((fS + fH) / 2, 0, 39 + bob * .6), hp = P(fH, 0, hipU - 1.5), wS = (absS * L.sh + absC * L.ch + 1.4) * S, wW = (absS * L.wa + absC * L.ch * .9) * S, wH = (absS * L.hip + absC * L.ch * .9) * S;
    c.beginPath(); c.moveTo(sh[0] - wS, sh[1] + 2 * S); c.quadraticCurveTo(sh[0] - wS, sh[1] - 1.6 * S, sh[0] - wS * .5, sh[1] - 2.4 * S); c.lineTo(sh[0] + wS * .5, sh[1] - 2.4 * S); c.quadraticCurveTo(sh[0] + wS, sh[1] - 1.6 * S, sh[0] + wS, sh[1] + 2 * S);
    c.lineTo(ws[0] + wW, ws[1]); c.lineTo(hp[0] + wH, hp[1]); c.lineTo(hp[0] - wH, hp[1]); c.lineTo(ws[0] - wW, ws[1]); c.closePath(); c.fillStyle = L.body.b; c.fill(); c.stroke();
    c.beginPath(); c.moveTo(sh[0] + wS * .2, sh[1] - 2.2 * S); c.lineTo(sh[0] + wS * .55, sh[1] - 2.2 * S); c.quadraticCurveTo(sh[0] + wS - .4 * S, sh[1] - 1.4 * S, sh[0] + wS - .4 * S, sh[1] + 2 * S); c.lineTo(ws[0] + wW - .4 * S, ws[1]); c.lineTo(hp[0] + wH - .4 * S, hp[1] - .4 * S); c.lineTo(hp[0] + wH * .1, hp[1] - .4 * S); c.closePath(); c.fillStyle = 'rgba(0,0,0,.3)'; c.fill();
    c.strokeStyle = L.body.l; c.lineWidth = .9 * S; c.beginPath(); c.moveTo(sh[0] - wS + .9 * S, sh[1] + 1 * S); c.lineTo(ws[0] - wW + .9 * S, ws[1]); c.stroke();
    const fv = sa > -.35, fx = ca * L.ch * .85 * S;
    if (L.mantle) { c.beginPath(); c.moveTo(sh[0] - wS, sh[1] + 1.5 * S); c.quadraticCurveTo(sh[0] - wS, sh[1] - 1.6 * S, sh[0] - wS * .5, sh[1] - 2.4 * S); c.lineTo(sh[0] + wS * .5, sh[1] - 2.4 * S); c.quadraticCurveTo(sh[0] + wS, sh[1] - 1.6 * S, sh[0] + wS, sh[1] + 1.5 * S); c.quadraticCurveTo(sh[0] + fx * .5, sh[1] + 7.5 * S, sh[0] - wS, sh[1] + 1.5 * S); c.closePath(); c.fillStyle = L.mantle.b; c.fill(); c.strokeStyle = INK; c.lineWidth = .7 * S; c.stroke() }
    if (L.pauldron) { c.strokeStyle = L.body.d; c.lineWidth = .8 * S; for (const k of [.38, .68]) { const yy = lerp(sh[1], ws[1], k); c.beginPath(); c.moveTo(lerp(sh[0] - wS, ws[0] - wW, k) + .8 * S, yy); c.quadraticCurveTo(sh[0] + fx * .3, yy + 1.6 * S, lerp(sh[0] + wS, ws[0] + wW, k) - .8 * S, yy); c.stroke() } }
    if (L.strap && fv) { c.strokeStyle = L.strap; c.lineWidth = 1.5 * S; c.beginPath(); c.moveTo(sh[0] - wS * .7 + fx * .3, sh[1] - 1 * S); c.lineTo(ws[0] + wW * .7 + fx * .3, ws[1] - .5 * S); c.stroke() }
    if (L.trim && fv) { c.strokeStyle = L.trim; c.lineWidth = .9 * S; c.beginPath(); c.moveTo(sh[0] + fx, sh[1] - 1 * S); c.lineTo(ws[0] + fx, ws[1]); c.stroke() }
    const b0 = P((fS + fH) / 2, 0, 37.6 + bob * .6); c.fillStyle = L.belt; c.fillRect(b0[0] - wW - .2 * S, b0[1] - 1.3 * S, wW * 2 + .4 * S, 2.6 * S);
    if (L.tab && fv) { const tw = (clamp(sa, .2, 1) * 3.2 + .7) * S, tx = b0[0] + fx, ty = b0[1] + 1.2 * S, tb = P(fH, 0, 22 + bob * .3)[1]; c.beginPath(); c.moveTo(tx - tw, ty); c.lineTo(tx + tw, ty); c.lineTo(tx + tw * .9, tb); c.lineTo(tx, tb + 1.6 * S); c.lineTo(tx - tw * .9, tb); c.closePath(); c.fillStyle = L.tab.b; c.fill(); c.strokeStyle = INK; c.lineWidth = .7 * S; c.stroke(); c.strokeStyle = BRASS.b; c.lineWidth = .7 * S; c.beginPath(); c.moveTo(tx - tw * .9, tb - .8 * S); c.lineTo(tx, tb + .8 * S); c.lineTo(tx + tw * .9, tb - .8 * S); c.stroke() }
    c.strokeStyle = INK; c.lineWidth = .9 * S;
  };
  const hand = A => { c.beginPath(); c.arc(A.h[0], A.h[1], 2.1 * S, 0, TAU); c.fillStyle = L.glove; c.fill(); c.stroke() };
  const armBase = A => { limb(c, A.s[0], A.s[1], A.e[0], A.e[1], 3.4 * S, 2.8 * S, L.arm.b, L.arm.l); limb(c, A.e[0], A.e[1], A.h[0], A.h[1], 2.7 * S, 2.2 * S, L.fore.b, L.fore.l); if (L.pauldron) { c.beginPath(); c.ellipse(A.s[0], A.s[1] - .6 * S, 4.8 * S, 3.7 * S, 0, 0, TAU); c.fillStyle = STEEL.b; c.fill(); c.stroke(); c.strokeStyle = STEEL.l; c.lineWidth = .9 * S; c.beginPath(); c.ellipse(A.s[0], A.s[1] - .6 * S, 3.5 * S, 2.5 * S, 0, PI * 1.05, PI * 1.6); c.stroke(); c.strokeStyle = INK } };
  const drawSword = () => {
    const D = [Math.sin(swordA), .12, Math.cos(swordA)], H = AR, tip = P(H.hf + D[0] * 23, H.hr + D[1] * 23, H.hu + D[2] * 23), pm = P(H.hf - D[0] * 3.6, H.hr, H.hu - D[2] * 3.6), hd = H.h;
    if (trail > 0) { c.beginPath(); c.moveTo(hd[0], hd[1]); for (let i = 0; i <= 6; i++) { const sA = lerp(-.9, swordA, i / 6), q = P(H.hf + Math.sin(sA) * 24, H.hr + 2.8, H.hu + Math.cos(sA) * 24); c.lineTo(q[0], q[1]) } c.closePath(); c.fillStyle = 'rgba(225,232,255,' + (.22 * (1 - trail * .6)) + ')'; c.fill() }
    seg(c, pm, hd, 1.9 * S, '#2a211a'); seg(c, hd, tip, 2.9 * S, INK); seg(c, hd, tip, 2 * S, STEEL.b); seg(c, [hd[0] - .45 * S, hd[1] - .45 * S], [tip[0] - .45 * S, tip[1] - .45 * S], .75 * S, STEEL.l);
    const dx = tip[0] - hd[0], dy = tip[1] - hd[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * 3 * S, ny = dx / l * 3 * S; seg(c, [hd[0] - nx, hd[1] - ny], [hd[0] + nx, hd[1] + ny], 1.7 * S, BRASS.b);
    c.strokeStyle = INK; c.lineWidth = .9 * S;
  };
  const drawStaff = () => {
    const H = AR, up = act === 'cast' ? 3 : 0, bt = P(H.hf + .4, H.hr, H.hu - 20), tp = P(H.hf + 1.6, H.hr, H.hu + 23 + up);
    seg(c, bt, tp, 2.5 * S, INK); seg(c, bt, tp, 1.6 * S, WOOD.b); seg(c, [bt[0] - .4 * S, bt[1]], [tp[0] - .4 * S, tp[1]], .6 * S, WOOD.l);
    const gl = act === 'cast' ? .95 : .5 + Math.sin(t * 2.3 + L.seed) * .08;
    if (L.staffHead === 'gem') { const gx = tp[0], gy = tp[1] - 3.4 * S; c.beginPath(); c.moveTo(gx, gy - 4.4 * S); c.lineTo(gx + 2.5 * S, gy); c.lineTo(gx, gy + 3.4 * S); c.lineTo(gx - 2.5 * S, gy); c.closePath(); c.fillStyle = '#58b8d8'; c.fill(); c.strokeStyle = INK; c.lineWidth = .7 * S; c.stroke(); c.beginPath(); c.moveTo(gx, gy - 4.4 * S); c.lineTo(gx - 2.5 * S, gy); c.lineTo(gx, gy - .4 * S); c.closePath(); c.fillStyle = '#b8f0ff'; c.fill(); seg(c, [tp[0] - 2 * S, tp[1] + 1.5 * S], [tp[0] + 2 * S, tp[1] + 1.5 * S], 1.3 * S, BRASS.b); LIGHTS.push({ x: gx, y: gy, r: 20 * S, c: 'cyan', a: gl * .75 }) }
    else { const gx = tp[0], gy = tp[1] - 3.2 * S; c.strokeStyle = INK; c.lineWidth = 2.4 * S; c.beginPath(); c.arc(gx, gy, 3.3 * S, 0, TAU); c.stroke(); c.strokeStyle = BRASS.l; c.lineWidth = 1.4 * S; c.beginPath(); c.arc(gx, gy, 3.3 * S, 0, TAU); c.stroke(); c.fillStyle = '#fff2c0'; c.beginPath(); c.arc(gx, gy, 1.3 * S, 0, TAU); c.fill(); LIGHTS.push({ x: gx, y: gy, r: 20 * S, c: 'gold', a: gl * .7 }) }
    c.strokeStyle = INK; c.lineWidth = .9 * S;
  };
  const drawDagger = A => { const tip = P(A.hf + Math.sin(A.th2) * 8.5, A.hr, A.hu - Math.cos(A.th2) * 8.5 + 1); seg(c, A.h, tip, 2.5 * S, INK); seg(c, A.h, tip, 1.6 * S, STEEL.b); seg(c, [A.h[0] - .4 * S, A.h[1] - .4 * S], [tip[0] - .4 * S, tip[1] - .4 * S], .6 * S, STEEL.l); c.strokeStyle = INK; c.lineWidth = .9 * S };
  const drawBow = () => {
    const A = AL, tT = P(A.hf - 2.4, A.hr, A.hu + 14), tB = P(A.hf - 2.4, A.hr, A.hu - 14), bl = P(A.hf + 3.6, A.hr, A.hu), cx2 = 2 * bl[0] - (tT[0] + tB[0]) / 2, cy2 = 2 * bl[1] - (tT[1] + tB[1]) / 2;
    c.strokeStyle = INK; c.lineWidth = 2.5 * S; c.beginPath(); c.moveTo(tT[0], tT[1]); c.quadraticCurveTo(cx2, cy2, tB[0], tB[1]); c.stroke(); c.strokeStyle = '#5a442c'; c.lineWidth = 1.5 * S; c.beginPath(); c.moveTo(tT[0], tT[1]); c.quadraticCurveTo(cx2, cy2, tB[0], tB[1]); c.stroke();
    c.strokeStyle = 'rgba(210,205,190,.8)'; c.lineWidth = .5 * S; c.beginPath(); c.moveTo(tT[0], tT[1]); if (bowDraw > 0) c.lineTo(AR.h[0], AR.h[1]); c.lineTo(tB[0], tB[1]); c.stroke();
    if (bowDraw > 0) { const hd = P(A.hf + 9, A.hr, A.hu); seg(c, AR.h, hd, .9 * S, '#c8c0aa') }
    c.strokeStyle = INK; c.lineWidth = .9 * S;
  };
  const drawShield = () => {
    const A = AL, ct = P(A.hf + 1.6, A.hr - .5, A.hu + .5), ny = .5 * sa - .85 * ca, w = (2.3 + 5.4 * Math.abs(ny)) * S, X = ct[0], Y = ct[1], front = ny >= 0;
    c.beginPath(); c.moveTo(X - w, Y - 7.6 * S); c.lineTo(X + w, Y - 7.6 * S); c.lineTo(X + w, Y + 1.5 * S); c.quadraticCurveTo(X + w * .8, Y + 7 * S, X, Y + 10 * S); c.quadraticCurveTo(X - w * .8, Y + 7 * S, X - w, Y + 1.5 * S); c.closePath();
    c.fillStyle = front ? L.shield.b : WOOD.b; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.4 * S; c.stroke(); c.strokeStyle = front ? STEEL.b : WOOD.d; c.lineWidth = 1.3 * S; c.stroke();
    if (front) { c.beginPath(); c.moveTo(X - w + 1.2 * S, Y - 6.4 * S); c.lineTo(X - w * .2, Y - 6.4 * S); c.lineTo(X - w + 1.2 * S, Y + 2 * S); c.closePath(); c.fillStyle = 'rgba(255,255,255,.1)'; c.fill(); const e = Math.min(1, w / (5 * S)); c.fillStyle = '#c9c2ae'; c.beginPath(); c.moveTo(X, Y - 4.6 * S); c.lineTo(X + 1 * e * S, Y - .6 * S); c.lineTo(X + 3 * e * S, Y); c.lineTo(X + 1 * e * S, Y + .6 * S); c.lineTo(X, Y + 5 * S); c.lineTo(X - 1 * e * S, Y + .6 * S); c.lineTo(X - 3 * e * S, Y); c.lineTo(X - 1 * e * S, Y - .6 * S); c.closePath(); c.fill() }
    c.strokeStyle = INK; c.lineWidth = .9 * S; return front;
  };
  const drawArmR = () => { if (L.rh === 'staff') { armBase(AR); drawStaff(); hand(AR) } else { armBase(AR); if (L.rh === 'sword') drawSword(); if (L.rh === 'dagger') drawDagger(AR); hand(AR) } };
  const drawArmL = () => {
    if (L.lh === 'shield') { const ny = .5 * sa - .85 * ca; if (ny >= 0) { armBase(AL); hand(AL); drawShield() } else { drawShield(); armBase(AL); hand(AL) } }
    else { armBase(AL); if (L.lh === 'bow') drawBow(); if (L.lh === 'dagger') drawDagger(AL); hand(AL) }
    if (act === 'cast') LIGHTS.push({ x: AL.h[0], y: AL.h[1], r: 15 * S, c: o.glow || 'gold', a: .75 + Math.sin(t * 14) * .15 });
  };
  const drawHead = () => {
    const hc = P(fS + .4, 0, 60.6 + bob), R = 5.05 * S;
    if (L.cowl) { const m = P(fS - .3, 0, 54.8 + bob), w = (absS * L.sh + absC * L.ch + .5) * S; c.beginPath(); c.ellipse(m[0], m[1], w, 3 * S, 0, 0, TAU); c.fillStyle = L.hood.b; c.fill(); c.stroke(); c.beginPath(); c.ellipse(m[0] + w * .3, m[1] + .5 * S, w * .65, 2.2 * S, 0, 0, TAU); c.fillStyle = 'rgba(0,0,0,.25)'; c.fill() }
    else { const n0 = P(fS + .2, 0, 54 + bob); c.fillStyle = L.helm ? STEEL.d : SKIN.d; c.fillRect(n0[0] - 1.7 * S, n0[1] - 2.6 * S, 3.4 * S, 3.6 * S) }
    c.beginPath(); c.ellipse(hc[0], hc[1], R, 5.4 * S, 0, 0, TAU); c.fillStyle = L.shell.b; c.fill(); c.stroke();
    c.beginPath(); c.ellipse(hc[0] + R * .25, hc[1] + .6 * S, R * .72, 4.2 * S, 0, -PI * .35, PI * .62); c.lineTo(hc[0] + R * .1, hc[1]); c.closePath(); c.fillStyle = 'rgba(0,0,0,.22)'; c.fill();
    c.strokeStyle = L.shell.l; c.lineWidth = .9 * S; c.beginPath(); c.ellipse(hc[0], hc[1], R * .72, 3.9 * S, 0, PI * 1.08, PI * 1.5); c.stroke(); c.strokeStyle = INK; c.lineWidth = .9 * S;
    const fv = sa + .35;
    if (fv > 0) {
      const fx = hc[0] + 2.5 * ca * S, fy = hc[1] + (2.5 * sa * KY + .9) * S, rx = (1.5 + 2.7 * Math.min(1, fv)) * S, ry = 4 * S;
      c.beginPath(); c.ellipse(fx, fy, rx, ry, 0, 0, TAU); c.fillStyle = L.faceCol; c.fill();
      if (L.helm) { c.strokeStyle = STEEL.d; c.lineWidth = .8 * S; c.stroke(); seg(c, [fx, fy - ry], [fx, fy + ry * .35], 1.1 * S, STEEL.b); c.strokeStyle = INK; c.lineWidth = .9 * S }
      else {
        c.beginPath(); c.ellipse(fx + rx * .3, fy, rx * .7, ry, 0, -PI / 2, PI / 2); c.closePath(); c.fillStyle = 'rgba(40,20,10,.25)'; c.fill();
        if (L.hoodShade) { c.beginPath(); c.ellipse(fx, fy, rx, ry, 0, PI, TAU); c.closePath(); c.fillStyle = 'rgba(0,0,0,.5)'; c.fill() }
        for (const s of [1, -1]) { const e = P(fS + 4.3, s * 1.5, 61.3 + bob); if (e[2] > -.9) { c.fillStyle = 'rgba(12,8,6,.85)'; c.beginPath(); c.ellipse(e[0], e[1] + 1.1 * S, 1 * S, .55 * S, 0, 0, TAU); c.fill() } }
        if (L.beard) { c.beginPath(); c.ellipse(fx, fy + 1.2 * S, rx * .92, ry * .82, 0, 0, PI); c.closePath(); c.fillStyle = L.beard; c.fill(); c.beginPath(); c.ellipse(fx, fy + 3.4 * S, rx * .6, 2.6 * S, 0, 0, PI); c.closePath(); c.fill() }
        if (L.mask) { c.beginPath(); c.ellipse(fx, fy + .6 * S, rx, ry * .88, 0, 0, PI); c.closePath(); c.fillStyle = L.mask; c.fill() }
        if (absC > .45 && !L.mask) { const sg = ca > 0 ? 1 : -1; c.fillStyle = L.hoodShade ? SKIN.d : SKIN.b; c.beginPath(); c.moveTo(fx + sg * rx * .8, fy - .8 * S); c.lineTo(fx + sg * (rx + 1.3 * S), fy + .9 * S); c.lineTo(fx + sg * rx * .8, fy + 1.5 * S); c.closePath(); c.fill() }
      }
    }
    if (L.cowl) { const tp = P(fS - 4.6, 0, 62.5 + bob), t2 = P(fS - 6.4, 0, 58 + bob); c.beginPath(); c.moveTo(hc[0] - (ca >= 0 ? 1 : -1) * R * .2, hc[1] - 4.6 * S); c.quadraticCurveTo(tp[0], tp[1] - 2 * S, t2[0], t2[1]); c.quadraticCurveTo(tp[0], tp[1] + 2 * S, hc[0] - (ca >= 0 ? 1 : -1) * R * .5, hc[1] + 1 * S); c.closePath(); if (absC > .3) { c.fillStyle = L.hood.d; c.fill() } }
    if (L.crest) { const p0 = P(fS + 3.4, 0, 65.4 + bob), p1 = P(fS - .6, 0, 68.2 + bob), p2 = P(fS - 5.4, 0, 65 + bob), p3 = P(fS - 6.8, 0, 58.5 + bob + Math.sin(t * 2 + ph) * .5); for (const [w, col] of [[3.3, INK], [2.3, L.crest.b]]) { c.strokeStyle = col; c.lineWidth = w * S; c.beginPath(); c.moveTo(p0[0], p0[1]); c.quadraticCurveTo(p1[0], p1[1], p2[0], p2[1]); c.quadraticCurveTo(p2[0] + (p3[0] - p2[0]) * .2, (p2[1] + p3[1]) / 2, p3[0], p3[1]); c.stroke() } c.strokeStyle = L.crest.l; c.lineWidth = .7 * S; c.beginPath(); c.moveTo(p0[0], p0[1] - .5 * S); c.quadraticCurveTo(p1[0], p1[1] - .5 * S, p2[0], p2[1] - .5 * S); c.stroke(); c.strokeStyle = INK; c.lineWidth = .9 * S }
  };
  if (L.cape && sa > .12) drawCape();
  if (L.quiver && sa > 0) drawQuiver();
  if (LR.k[2] < LL.k[2]) { drawLeg(LR); drawLeg(LL) } else { drawLeg(LL); drawLeg(LR) }
  if (L.robe) drawSkirt();
  const dR = (AR.e[2] + AR.h[2]) / 2 + .01, dL = (AL.e[2] + AL.h[2]) / 2;
  const sq = [[dR, drawArmR], [dL, drawArmL], [0, drawTorso]]; sq.sort((p, q) => p[0] - q[0]); for (const s of sq) s[1]();
  if (L.cape && sa <= .12) drawCape();
  if (L.quiver && sa <= 0) drawQuiver();
  drawHead();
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
  else if (act === 'cleave') { const W = BOSS.cleave.wind, p = at / W; if (p < 1) { const e = Math.min(1, p * 1.6); aR.th = lerp(.12, 1.9, e); aR.ab = lerp(.34, 1.25, e); aL.th = lerp(.12, 1.5, e); aL.ab = -e * .6; leanF = -e * 5; glow = .6 + p * .3 } else if (at < W + .5) { const e = Math.min(1, (at - W) / .16); aR.th = 1.55; aR.ab = lerp(1.25, -.9, e); aL.th = 1.4; aL.ab = lerp(-.6, .9, e); leanF = 8 * (1 - (at - W) / .5) } }
  else if (act === 'cast' && o.bc) { const p = o.bc.t / o.bc.dur; if (o.bc.id === 'shatter') { sink = Math.min(1, p * 3) * 16; aR.th = aL.th = .5; aR.ab = aL.ab = .7; glow = .5 + Math.abs(Math.sin(t * 16)) * .5 } else { const e = Math.min(1, p * 4); aR.th = aL.th = lerp(.12, 2.25, e) + Math.sin(t * 12) * .03; aR.ab = aL.ab = lerp(.34, 1.1, e); aR.el = aL.el = .5; glow = .7 + p * .5 } }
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
