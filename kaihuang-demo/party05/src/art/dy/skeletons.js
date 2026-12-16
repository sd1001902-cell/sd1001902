/* ================= 新画像：妖物骨架（四足 / 猿 / 鸟 / 蛇 / 鱼 / 龟 / 虫 / 人形）+ 人物 + 契兽 + 灵物 + 掉落物 =================
   和上面的首领画像同一套笔触：墨色从背到腹由浓转淡，只点一点朱砂、金、石青；眼睛小而发光。
   所有画法都以 (0,0) 为身体中心、朝右。 */
function ell(x, y, rx, ry, col, rot = 0) { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill() }
function dot(x, y, r, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill() }
function poly(pts, col) { c.fillStyle = col; c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); c.fill() }
function mWing(x, y, fl, al, col, sc = 1, tip) { c.save(); c.translate(x, y); c.scale(sc, sc); c.globalAlpha *= al; const a = -2.15 + fl * .6; for (let j = 0; j < 5; j++) { const aa = a + j * .2, L = 14 - j * 2; brushP(qPts(0, 0, Math.cos(aa) * L * .5 - 1.5, Math.sin(aa) * L * .5, Math.cos(aa) * L, Math.sin(aa) * L, 7), W_PLUME(4.4), tip ? lgrad(0, 0, Math.cos(aa) * L, Math.sin(aa) * L, [[0, col], [1, tip]]) : col); if (wildInk && al === 1) wildFeather(aa, L, j) } c.restore() }

/* —— 四足 —— */
function qHead(p, t) {
  const fur = fieldFur.get(p);
  if (fur) return fieldHead(p, fur);
  const D = p.hd || p.d || INK, k = p.head || 'cat', A = p.a || RED, hot = p.hot;
  if (p.mane) for (let i = 0; i < 7; i++) { const a = -2.6 + i * .42; tuft(-2 + Math.cos(a) * 3, Math.sin(a) * 3.5, a, 4.5 + (i % 2) * 2, 2.6, p.mane, .15); if (wildInk) wildHair(.7) }
  if (k === 'horse' || k === 'deer' || k === 'goat') { c.fillStyle = D; c.beginPath(); c.moveTo(-4, -3.6); c.quadraticCurveTo(3, -6.2, 8.6, -.5); c.quadraticCurveTo(9.4, 2.6, 6.4, 3.6); c.quadraticCurveTo(0, 5, -4.5, 2.6); c.fill(); if (wildInk) wildFace(p, k); tuft(-1.5, -4, -1.95, 5, 2.4, D, .1); if (wildInk) wildHair(.82); tuft(.6, -4.6, -1.6, 4.4, 2, D, .1); if (wildInk) wildHair(.82); dot(8.2, 1, .6, '#0a0806'); if (k === 'goat') tuft(5.5, 3.6, 1.7, 4.5, 1.8, p.beard || D, .2); mEye(2.6, -1.6, 2, 1.2, -.25, hot) }
  else if (k === 'ox') { c.fillStyle = D; c.beginPath(); c.moveTo(-4.5, -4); c.quadraticCurveTo(2, -6.5, 7, -2.5); c.quadraticCurveTo(9.5, 1, 7.5, 4.2); c.quadraticCurveTo(1, 6, -4.5, 3); c.fill(); if (wildInk) wildFace(p, k); ell(7.2, 2.4, 2.6, 2, p.muz || '#5a4a3c'); if (wildInk) wildMuzzle(k); dot(7.6, 1.8, .5, '#0a0806'); dot(8.2, 3, .5, '#0a0806'); tuft(-2.4, -3.4, -2.6, 4.4, 2.6, p.earc || D, .1); if (wildInk) wildHair(.82); mEye(2.6, -1.6, 2.2, 1.3, -.15, hot) }
  else if (k === 'pig') { ell(1.5, 0, 6, 5, D); if (wildInk) wildFace(p, k); ell(7, 1.4, 2.4, 2.2, p.muz || '#6a4a40'); if (wildInk) wildMuzzle(k); dot(6.6, 1, .5, '#0a0806'); dot(7.8, 1.8, .5, '#0a0806'); poly([-2.5, -4, -4.5, -8.5, .5, -5], p.earc || D); if (wildInk) wildHair(1.26); c.fillStyle = '#efe6d3'; c.beginPath(); c.moveTo(4.6, 3); c.quadraticCurveTo(6.5, 1.5, 6.6, -1.6); c.quadraticCurveTo(5.4, 1, 3.6, 2.2); c.fill(); if (wildInk) wildHair(.4); mEye(2.2, -1.6, 2, 1.2, -.1, hot) }
  else if (k === 'fox' || k === 'dog' || k === 'rat') { c.fillStyle = D; c.beginPath(); c.moveTo(-4.4, -3.4); c.quadraticCurveTo(1, -6, 5, -2.4); c.lineTo(k === 'rat' ? 9 : 10, 1.2); c.quadraticCurveTo(4, 5, -4, 3.6); c.fill(); if (wildInk) wildFace(p, k); if (p.muz) poly([5, -1.4, 10, 1.2, 5.4, 3], p.muz); dot(9.6, 1, .7, '#0a0806'); const ec = p.earc || D; if (k === 'rat') { dot(-1.6, -4.6, 2.6, ec); if (wildInk) wildEar(-1.6, -4.6, 2.6); dot(1.6, -5, 2.2, ec); if (wildInk) wildEar(1.6, -5, 2.2) } else { poly([-3.6, -3.4, -3.4, -10, .2, -4.8], ec); if (wildInk) wildPoint(-3.4,-9.3,-.5,-4.6); poly([-.4, -4.4, 1.6, -10, 3.4, -4], ec); if (wildInk) wildPoint(1.56,-9.4,2.88,-4.67); } mEye(2.4, -1.4, 2, 1.25, -.2, hot); if (p.fang) fangs([6, 7.8], 2.4, 1.8) }
  else { ell(1.4, 0, 5.6, 4.9, D); if (wildInk) wildFace(p, k); poly([-2.8, -3.4, -3, -8.4, .8, -4.6], p.earc || D); if (wildInk) wildPoint(-2.85,-8.14,-.34,-4.55); poly([.6, -4.4, 2.6, -8.6, 4.6, -3.4], p.earc || D); if (wildInk) wildPoint(2.62,-8.18,3.57,-4.61); ell(5.4, 1.6, 2.2, 1.7, p.muz || '#3a2e26'); if (wildInk) wildMuzzle(k); dot(6.8, .8, .6, '#0a0806'); mEye(2.6, -1.2, 2.2, 1.35, -.2, hot); if (p.fang) fangs([4.8, 6.4], 2.6, 2) }
  const hc = p.hornc || '#cdbb92', hn = p.horn || 0;
  if (hn === 1) { stroke2(2, -4.6, 4, -9.5, 8.5, -11.5, 2.6, .3, hc); if (wildInk) wildHair(.66); }
  if (hn >= 2) { stroke2(-1, -4.6, -4, -9.5, -1.5, -13, 2.6, .3, hc); if (wildInk) wildHair(.66); stroke2(1.6, -4.8, 2.5, -10, 6.5, -12, 2.6, .3, hc); if (wildInk) wildHair(.66) }
  if (hn >= 4) { stroke2(-2.4, -4, -7.5, -6.5, -8.5, -11, 2.2, .3, hc); if (wildInk) wildHair(.66); stroke2(3.4, -4.2, 7, -7.5, 10.5, -8.5, 2.2, .3, hc); if (wildInk) wildHair(.66) }
  if (hn === -2) { stroke2(-1.5, -4, -5.5, -5.5, -7.5, -9.5, 3, .4, hc); stroke2(2.5, -4.4, 6, -6.5, 9.5, -9.5, 3, .4, hc) }
  if (p.antler) for (const s of [-1, 1]) { const bx = .5 + s * 1.6; stroke2(bx, -4.6, bx + s * 2, -9, bx + s * 4.5, -12.5, 1.8, .5, hc); stroke2(bx + s * 1.6, -8.4, bx + s * 4, -8.6, bx + s * 5.5, -10, 1.3, .4, hc) }
}
function mQuad(p, t) {
  const fur = fieldFur.get(p) || (wildInk && wildCoat(p));
  const D = p.d || INK, M = p.m || '#3b322a', L = p.L || 11, H = p.H || 6, lg = p.lg || 8, run = p.still ? 0 : Math.sin(t * 10), sw = run * 3.4, lw = p.lw || 3.2; c.lineCap = 'round'; c.save(); c.translate(0, -Math.abs(run) * .8);
  const tx = -L + 1.5, ty = -H * .35, tc = p.tc || D, tn = p.tn || 1;
  if (p.tail === 'bushy') for (let i = 0; i < tn; i++) { const a = Math.PI + .55 - (i - (tn - 1) / 2) * .26 + Math.sin(t * 4 + i) * .08, l = p.tl || L * 1.25; brushP(qPts(tx, ty, tx + Math.cos(a) * l * .55, ty + Math.sin(a) * l * .55 - 3, tx + Math.cos(a - .5) * l, ty + Math.sin(a - .5) * l, 8), W_PLUME(p.tw || 5.5), p.ttip ? lgrad(tx, ty, tx - l, ty - l * .6, [[0, tc], [.75, tc], [1, p.ttip]]) : tc); if (fur && fur.natural) wildBush(tx,ty,a,l,p.tw||5.5); }
  else if (p.tail === 'whip') { brushP(cPts(tx, ty, tx - 7, ty + 2, tx - 11, ty - 7 + sw * .5, tx - 8, ty - 13, 10), W_TAPER(2.6, .9), tc); if (fur && fur.natural) wildHair(.48); if (p.ttip) for (let k = 0; k < 4; k++) tuft(tx - 8, ty - 13, -1.9 - k * .35, 4.5, 2, p.ttip) }
  else if (p.tail === 'snake') { brushP(cPts(tx, ty, tx - 8, ty - 9, tx - 13, ty + 3 + sw, tx - 17, ty - 6, 12), W_TAPER(3, 1.4), tc); if (wildInk) wildHair(.58); dot(tx - 17.5, ty - 6.5, 1.6, tc) }
  else if (p.tail === 'horse') for (let k = 0; k < 4; k++) { brushP(qPts(tx, ty, tx - 6 - k, ty + 3 + sw * .4, tx - 5 - k * 1.5, ty + 11 - k, 8), W_PLUME(2.6), tc); if (wildInk) wildHair(.55) }
  else tuft(tx, ty, 2.7, 4.5, 3, tc);
  if (fur && p.tail && !fur.natural) fieldTail(fur, t, sw, tx, ty);
  const leg = (x, s, far) => { stroke2(x, H * .5, x + s * .5, H + lg * .45, x + s, H + lg, lw, lw * .55, far ? M : D); if (fur) fieldLeg(fur, x, s, far, H, lg, lw); if (p.hoof) dot(x + s, H + lg, lw * .5, p.hoof); if (wildInk && p.hoof) wildHair(.72); };
  leg(-L * .55, -sw, 1); leg(L * .52, sw, 1);
  c.fillStyle = lgrad(0, -H, 0, H, [[0, D], [1, M]]); c.beginPath(); c.moveTo(-L, -1); c.bezierCurveTo(-L, -H * 1.15, -L * .3, -H * 1.02, 0, -H); c.bezierCurveTo(L * .5, -H * 1.2, L, -H * .9, L, 0); c.bezierCurveTo(L, H * .9, L * .3, H, 0, H * .95); c.bezierCurveTo(-L * .5, H * 1.02, -L, H * .8, -L, -1); c.fill();
  if (fur) fieldBack(fur, L, H);
  if (p.belly) { c.fillStyle = p.belly; c.beginPath(); c.moveTo(-L * .7, H * .5); c.quadraticCurveTo(0, H * 1.1, L * .8, H * .4); c.quadraticCurveTo(0, H * .7, -L * .7, H * .5); c.fill() }
  if (p.stripe) for (let i = 0; i < 5; i++) { const x = -L * .78 + i * L * .37; brushP(qPts(x, -H * .98, x + 1.6, -H * .2, x - .4, H * .45, 6), W_LEAF(2, .9), p.stripe) }
  if (p.spot) for (let i = 0; i < 7; i++) dot(-L * .7 + (i * 7 % 11) / 11 * L * 1.4, -H * .5 + (i * 5 % 7) / 7 * H * .9, 1.1, p.spot);
  if (p.quill) for (let i = 0; i < 10; i++) { const u = i / 9, x = -L * .85 + u * L * 1.6; tuft(x, -H * .9, -2 + u * .55 + Math.sin(t * 6 + i) * .05, 5.5 + ((i * 5) % 3) * 2.2, 1.7, p.quill, .08); if (wildInk) wildHair(.45); if (p.qtip) { const a = -2 + u * .55, l = 5.5 + ((i * 5) % 3) * 2.2; dot(x + Math.cos(a) * l, -H * .9 + Math.sin(a) * l, .8, p.qtip) } }
  if (p.fin) for (let i = 0; i < 4; i++) { const x = -L * .5 + i * L * .33; poly([x - 2, -H * .9, x + .5, -H * 1.9 - (i % 2), x + 2.6, -H * .9], p.fin); if (wildInk) wildHair(.6) }
  leg(-L * .72, sw, 0); leg(L * .68, -sw, 0);
  if (p.wing) { const fl = Math.sin(t * 9); mWing(-1, -H * .8, fl, 1, p.wing, p.wsc || .95, p.wtip) }
  c.translate(L * .88, -H * .55 - (p.neck || 0)); if (p.hs) c.scale(p.hs, p.hs); qHead(p, t); c.restore();
}
/* —— 猿 —— */
function mApe(p, t) {
  const D = p.d || INK, M = p.m || '#3b322a', run = Math.sin(t * 9), sw = run * 3; c.lineCap = 'round'; c.save(); c.translate(0, -Math.abs(run) * .7);
  stroke2(-4, 4, -5 - sw * .4, 9, -4 - sw, 13, 3.8, 2.2, M); if (wildInk) wildHair(.94); stroke2(-2, -6, -8, 0 - run, -8 - sw * .6, 9, 3, 2, M); if (wildInk) wildHair(.94);
  c.fillStyle = lgrad(0, -11, 0, 8, [[0, D], [1, M]]); c.beginPath(); c.moveTo(-8, 5); c.bezierCurveTo(-11.5, -6, -4, -13.5, 3, -11.5); c.bezierCurveTo(9.5, -9.5, 9, 0, 6, 6); c.bezierCurveTo(2, 9.5, -5, 9.5, -8, 5); c.fill(); if (wildInk) wildMantle(p);
  if (p.pat) for (let i = 0; i < 5; i++) brushP(qPts(-6 + i * 2.6, -8 + (i % 2) * 2, -5 + i * 2.6, -3, -6.4 + i * 2.6, 2, 5), W_LEAF(1.4), p.pat);
  stroke2(3, 5, 4 + sw * .4, 9, 3 + sw, 13, 3.8, 2.2, D); if (wildInk) wildLeg(sw); if (p.foot) { dot(3 + sw, 13.4, 2, p.foot); if (wildInk) wildKnuckle(3+sw, 13.4); dot(-4 - sw, 13.4, 2, p.foot); if (wildInk) wildKnuckle(-4-sw, 13.4) }
  stroke2(5, -5, 11, 1 + run, 9.5 + sw * .6, 10.5, 3.4, 2.4, D); if (wildInk) wildArm(run); dot(9.5 + sw * .6, 11, 1.9, D); if (wildInk) wildKnuckle(9.5+sw*.6, 11);
  ell(7, -10.5, 5.2, 4.8, p.hd || D); if (wildInk) wildApeHead(); ell(8.8, -9.6, 3.1, 3, p.face || '#7a5e48'); if (wildInk) wildApeSnout(); const ec = p.earc || D; dot(3.2, -12.4, 2.3, ec); if (wildInk) wildEar(3.2,-12.4,2.3); if (p.ear4) { dot(4.6, -15, 2, ec); if (wildInk) wildEar(4.6,-15,2); dot(7.6, -15.6, 1.8, ec); if (wildInk) wildEar(7.6,-15.6,1.8) } else { dot(6, -15, 1.6, ec); if (wildInk) wildEar(6,-15,1.6) }
  mEye(8, -10.8, 1.9, 1.1, -.1, p.hot); mEye(10.6, -10.6, 1.5, 1, .1, p.hot); c.fillStyle = '#5a1410'; c.beginPath(); c.moveTo(7.4, -8); c.quadraticCurveTo(9.4, -6.4 + (p.grin ? 1.4 : 0), 11.4, -8); c.quadraticCurveTo(9.4, -7.4, 7.4, -8); c.fill(); if (p.fang) fangs([8.4, 10.4], -7.9, 1.6);
  c.restore();
}
/* —— 鸟 —— */
function mBird(p, t) {
  const D = p.d || INK, M = p.m || '#3b322a', fl = Math.sin(t * (p.fs || 14)), tn = p.tn || 3, tl = p.tl || 11; c.lineCap = 'round'; c.save(); c.translate(0, p.fly === 0 ? 0 : fl * -1.2);
  for (let i = 0; i < tn; i++) { const a = Math.PI + (i - (tn - 1) / 2) * (p.tsp || .22) + fl * .04 + (p.ta || 0); brushP(qPts(-5, 1, -5 + Math.cos(a) * tl * .55, 1 + Math.sin(a) * tl * .55 + 2, -5 + Math.cos(a) * tl, 1 + Math.sin(a) * tl + 1, 7), W_PLUME(p.tw || 3.6), p.tcs ? p.tcs[i % p.tcs.length] : (p.tc || D)); if (wildInk) wildHair(.74); }
  mWing(-1, -2, fl, .65, p.wc2 || M, p.wsc || 1);
  if (p.fly === 0) for (let k = 0; k < (p.legs || 2); k++) { const x = -1 + k * 3 - (p.legs === 1 ? -1.5 : 0); stroke2(x, 4.5, x + .5, 8, x + 1, 11, 1.4, 1, p.lc || '#8a5a2c'); if (wildInk) wildHair(.47); c.strokeStyle = p.lc || '#8a5a2c'; c.lineWidth = .8; c.beginPath(); c.moveTo(x - 1, 11.4); c.lineTo(x + 3, 11.4); c.stroke() }
  c.fillStyle = lgrad(0, -6, 0, 6, [[0, D], [1, M]]); c.beginPath(); c.moveTo(-6, 0); c.bezierCurveTo(-5, -6, 3, -7, 7, -3); c.bezierCurveTo(8, 2, 3, 6, -2, 5); c.bezierCurveTo(-5, 4, -6, 2, -6, 0); c.fill(); if (wildInk) wildBreast();
  if (p.belly) { c.fillStyle = p.belly; c.beginPath(); c.moveTo(-3, 3.6); c.quadraticCurveTo(2, 6.6, 6.6, 0); c.quadraticCurveTo(2, 3.6, -3, 3.6); c.fill() }
  if (p.pat) for (let i = 0; i < 3; i++) brushP(qPts(-3 + i * 2.6, -3.6, -2 + i * 2.6, -.5, -3.2 + i * 2.6, 2.4, 5), W_LEAF(1.2), p.pat);
  dot(8, -5, p.hr || 3.9, p.hc || D); if (wildInk) wildBirdHead(8,-5,p.hr||3.9); if (p.hface) ell(9, -4.6, 2.6, 2.6, p.hface);
  if (p.bk !== 0) { c.fillStyle = p.bk || '#d9a514'; c.beginPath(); c.moveTo(11, -6.6); if (p.hook) { c.quadraticCurveTo(16.5, -6.5, 15.5, -2.6); c.lineTo(11, -3.6) } else { c.lineTo(15.5 + (p.bl || 0), -4.6); c.lineTo(11, -3.5) } c.fill(); if (wildInk) wildBill(11,-5); }
  if (p.crest) for (let k = 0; k < 3; k++) { tuft(7.4 - k, -8, -1.9 - k * .28, 4 + k * 1.2, 1.7, p.crest, .15); if (wildInk) wildHair(.64) }
  if (p.horn) stroke2(8.4, -8.4, 9, -13, 12.5, -15.5, 2.4, .3, p.horn); if (wildInk && p.horn) wildHair(.68);
  if (p.antler) for (const s of [-1, 1]) { stroke2(8, -8.4, 8 + s * 2, -12, 8 + s * 4, -15, 1.5, .4, p.antler); stroke2(8 + s * 1.5, -11.4, 8 + s * 3.6, -11.2, 8 + s * 4.6, -12.4, 1.1, .3, p.antler) }
  mEye(8.8, -5.6, 1.9, 1.25, 0, p.hot, false);
  mWing(.5, -3, fl, 1, p.wc || D, p.wsc || 1, p.wtip); c.restore();
}
/* —— 蛇 —— */
function mSnake(p, t) {
  const D = p.d || INK, n = 18, L = p.L || 30, amp = p.amp || 3.5, pts = []; for (let i = 0; i <= n; i++) { const u = i / n; pts.push([L / 2 - u * L, Math.sin(t * 8 - u * 7) * amp * (.35 + u * .85) + (p.rise ? -p.rise * Math.pow(1 - u, 3) : 0)]) }
  c.lineCap = 'round'; const W = p.w || 5.5, hx = pts[0][0], hy = pts[0][1];
  if (p.wing) { const fl = Math.sin(t * 12); for (const i of p.wing) mWing(pts[i][0], pts[i][1] - 1, fl, 1, p.wc || '#4a3e34', p.wsc || .6, p.wtip) }
  if (p.legs) for (let i = 3; i < 13; i += 3) { const s = Math.sin(t * 10 + i) * 1.5; stroke2(pts[i][0], pts[i][1] + 1, pts[i][0] + s * .5, pts[i][1] + 4, pts[i][0] + s, pts[i][1] + 6.5, 1.6, .9, D); if (wildInk) wildHair(.4); }
  brushP(pts, u => W * (u < .1 ? .8 + u * 2 : 1 - u * .82), lgrad(L / 2, 0, -L / 2, 0, [[0, D], [1, p.m || '#3b322a']])); if (wildInk) wildScales(pts, W);
  if (p.pat) for (let i = 2; i < n - 2; i += 2) dot(pts[i][0], pts[i][1] + .6, W * .16 * (1 - i / n * .7), p.pat);
  if (p.mane) for (let i = 1; i < n - 3; i += 1) { tuft(pts[i][0], pts[i][1] - W * .32, -1.9 + Math.sin(t * 5 + i) * .1, 3.2 + (i % 3), 1.4, p.mane, .1); if (wildInk) wildHair(.44) }
  c.fillStyle = p.hc || D; c.beginPath(); c.moveTo(hx - 3, hy - W * .62); c.quadraticCurveTo(hx + 4.5, hy - W * .85, hx + 7.5, hy - .5); c.quadraticCurveTo(hx + 4, hy + W * .65, hx - 3, hy + W * .55); c.fill(); if (wildInk) wildViper(hx,hy,W);
  if (p.horn) { stroke2(hx + .5, hy - W * .6, hx - 1.5, hy - W * 1.2, hx - 4.5, hy - W * 1.6, 1.8, .3, p.horn); if (wildInk) wildHair(.58); stroke2(hx + 2.5, hy - W * .6, hx + 1.5, hy - W * 1.3, hx - .5, hy - W * 1.9, 1.8, .3, p.horn); if (wildInk) wildHair(.58) }
  if (p.whisker) { c.strokeStyle = p.whisker; c.lineWidth = .8; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(hx + 6, hy); c.quadraticCurveTo(hx + 10, hy + k * 2, hx + 12, hy + k * 5 + Math.sin(t * 4) * 1.5); c.stroke() } }
  mEye(hx + 1.8, hy - W * .25, 2, 1.25, -.1, p.hot); if (!p.notongue) { c.strokeStyle = RED; c.lineWidth = .8; c.beginPath(); c.moveTo(hx + 7, hy); c.lineTo(hx + 10, hy + .5); c.lineTo(hx + 12, hy - 1); c.moveTo(hx + 10, hy + .5); c.lineTo(hx + 12, hy + 2); c.stroke() }
}
/* —— 鱼 —— */
function mFish(p, t) {
  const D = p.d || '#5a1a14', M = p.m || '#c8452d', wv = Math.sin(t * 10), nb = p.bodies || 1; c.lineCap = 'round'; c.save(); c.translate(0, p.hop ? -Math.abs(Math.sin(t * 6.3)) * 5 : wv * .6);
  for (let i = 0; i < nb; i++) { c.save(); c.rotate((i - (nb - 1) / 2) * .2 + (nb > 1 ? Math.sin(t * 7 + i) * .05 : 0)); const bx = nb > 1 ? -2 : 0; brushP(qPts(bx - 8, 0, bx - 12, -2 + wv * 2, bx - 15, -5.5 + wv * 3, 6), W_PLUME(4.2), D); if (wildInk) wildFin(bx,wv,-1); brushP(qPts(bx - 8, 0, bx - 12, 2 + wv * 2, bx - 15, 5.5 + wv * 3, 6), W_PLUME(4.2), D); if (wildInk) wildFin(bx,wv,1); c.fillStyle = lgrad(0, -5, 0, 5, [[0, D], [1, M]]); c.beginPath(); c.moveTo(bx - 9, 0); c.quadraticCurveTo(bx - 3, -6.4, 4, -4); c.lineTo(4, 4); c.quadraticCurveTo(bx - 3, 6, bx - 9, 0); c.fill(); if (wildInk) wildFishBody(bx); c.restore() }
  c.fillStyle = lgrad(0, -6, 0, 6, [[0, D], [1, M]]); c.beginPath(); c.moveTo(-2, -5.4); c.quadraticCurveTo(7, -7, 10.5, -.5); c.quadraticCurveTo(7, 6.4, -2, 5.2); c.closePath(); c.fill(); if (wildInk) wildGills();
  if (p.scale) { c.strokeStyle = p.scale; c.lineWidth = .7; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(-4 + i * 3.4, 0, 3, -1, 1); c.stroke() } }
  brushP(qPts(0, -5, -1, -9, -5, -9.5, 6), W_PLUME(3.4), p.fin || D); if (wildInk) wildHair(.85);
  if (p.wing) { const fl = Math.sin(t * 13); mWing(0, -3, fl, 1, p.wing, .8, p.wtip) }
  if (p.legs) for (let k = 0; k < 3; k++) { const s = Math.sin(t * 10 + k * 2) * 1.5; stroke2(-4 + k * 4, 4.6, -4 + k * 4 + s * .5, 7, -4 + k * 4 + s, 9, 1.4, .8, D); if (wildInk) wildHair(.5); if (p.pearl) { dot(-4 + k * 4 + s, 9.6, 1.2, p.pearl); if (wildInk) wildHair(.52) } }
  if (p.face) { ell(7, -.6, 3, 3.4, p.face); if (wildInk) wildHair(.65); } mEye(7, -1.6, 2, 1.3, 0, p.hot, false); c.fillStyle = '#5a1410'; c.beginPath(); c.moveTo(8.4, 2); c.quadraticCurveTo(10, 2.6, 10.4, 1); c.quadraticCurveTo(9.4, 1.4, 8.4, 2); c.fill();
  c.restore();
}
/* —— 龟 —— */
function mTurtle(p, t) {
  const run = Math.sin(t * 6), D = p.d || INK; c.lineCap = 'round';
  for (const [x, ph] of [[-6, 1], [5, -1]]) { stroke2(x, 4, x + ph * run * 1.5, 7, x + ph * run * 2.5, 9.5, 4.2, 2.8, D); if (wildInk) wildTalon(x, ph*run); }
  brushP(cPts(-9, 2, -14, 1, -15, -5 + run, -19, -3, 8), W_TAPER(2.8, .7), D); if (wildInk) wildHair(.71);
  c.fillStyle = lgrad(0, -9, 0, 5, [[0, p.sh || '#31443a'], [1, '#141a16']]); c.beginPath(); c.moveTo(-11, 4); c.bezierCurveTo(-11, -9, 11, -9, 11, 4); c.closePath(); c.fill(); if (wildInk) wildCarapace();
  c.strokeStyle = 'rgba(195,154,58,.6)'; c.lineWidth = .8; c.beginPath(); c.moveTo(-6, 3.4); c.lineTo(-3.4, -4.4); c.lineTo(3.4, -4.4); c.lineTo(6, 3.4); c.moveTo(-3.4, -4.4); c.lineTo(-7, -2.6); c.moveTo(3.4, -4.4); c.lineTo(7, -2.6); c.moveTo(-1, -4.4); c.lineTo(-1, 3.6); c.moveTo(2, -4.4); c.lineTo(2, 3.6); c.stroke();
  stroke2(9, 1, 13, -2, 13.5, -6.5, 3.4, 2.6, D); if (wildInk) wildNeck(); dot(14, -8, 3.1, D); if (wildInk) wildBirdHead(14,-8,3.1); poly([16.4, -9.4, 20, -7.6, 16.4, -6.6], '#d9a514'); if (wildInk) wildBill(16.4,-8); mEye(14.6, -8.4, 1.7, 1.1, 0, p.hot, false);
}
/* —— 虫 —— */
function mBug(p, t) {
  const fl = Math.sin(t * 42), D = p.d || INK, A = p.a || '#d9a514'; c.save(); c.translate(0, Math.sin(t * 9) * 1.2);
  c.fillStyle = 'rgba(244,236,214,.6)'; for (const s of [-1, 1]) { c.save(); c.translate(0, -2); c.rotate(-.5 + s * (.45 + fl * .25)); c.beginPath(); c.ellipse(-1, -6, 2.8, 7, 0, 0, TAU); c.fill(); if (wildInk) wildFilm(); c.restore() }
  ell(-4.5, 1, 5.4, 3.7, A); if (wildInk) wildThorax(); c.fillStyle = D; for (let i = 0; i < 3; i++) c.fillRect(-8 + i * 2.8, -2.6, 1.3, 7.2); stroke2(-9.5, 1, -11.5, 1.6, -14, 2.4, 1.8, .3, D);
  dot(1.6, 0, 3.5, D); if (wildInk) wildBugJoint(); const hs = p.heads || 1; for (let h = 0; h < hs; h++) { const hy = hs > 1 ? (h ? 2.6 : -2.6) : 0; dot(5.8, hy, 2.7, D); if (wildInk) wildBirdHead(5.8,hy,2.7); mEye(6.6, hy - .4, 1.5, 1, 0, 1, false) } c.strokeStyle = D; c.lineWidth = .7; c.beginPath(); c.moveTo(6, -2.4); c.quadraticCurveTo(8, -6, 10.5, -6.4); c.stroke();
  c.restore();
}
/* —— 人形（凿齿） —— */
function mHuman(p, t) {
  const run = Math.sin(t * 8), sw = run * 3, D = p.d || INK, M = '#4a3a2e'; c.lineCap = 'round'; c.save(); c.translate(0, -Math.abs(run) * .8);
  stroke2(-2.6, 6, -2.6 - sw * .5, 10, -2.6 - sw, 14, 3.6, 2.4, D); if (wildInk) wildHair(1.29); stroke2(2.6, 6, 2.6 + sw * .5, 10, 2.6 + sw, 14, 3.6, 2.4, D); if (wildInk) wildHair(1.29);
  stroke2(-5, -4, -8, 2, -9, -10, 1.3, 1.3, '#6a4a2c'); poly([-10.4, -10, -9, -15, -7.6, -10], '#b9c0c0');
  c.fillStyle = lgrad(0, -7, 0, 8, [[0, '#5a3a2a'], [1, D]]); c.beginPath(); c.moveTo(-6.4, -6); c.quadraticCurveTo(0, -8.4, 6.4, -6); c.lineTo(5.6, 7.4); c.quadraticCurveTo(0, 9, -5.6, 7.4); c.closePath(); c.fill(); if (wildInk) wildTunic();
  dot(0, -11.4, 5, '#6a4a3a'); if (wildInk) wildZaoFace(); c.fillStyle = D; c.beginPath(); c.arc(0, -12.4, 5.2, Math.PI, TAU); c.fill(); if (wildInk) wildBangs(); for (let i = 0; i < 5; i++) tuft(-4 + i * 2, -16, -1.57 + (i - 2) * .25, 3.5, 1.6, D);
  mEye(1.6, -11.6, 1.8, 1.1, 0, p.hot); mEye(4, -11.6, 1.3, 1, 0, p.hot); poly([1.4, -9, 2.6, -1.5, 3.8, -9], '#efe6d3'); if (wildInk) wildTooth();
  ell(6.6, 0, 4.6, 6.6, '#3a2a1c'); if (wildInk) wildOval(); c.strokeStyle = GOLD; c.lineWidth = 1; c.beginPath(); c.ellipse(6.6, 0, 3.4, 5.2, 0, 0, TAU); c.stroke(); dot(6.6, 0, 1.2, RED); if (wildInk) wildHair(.42);
  c.restore();
}

/* —— 妖物名录：每只用哪副骨架、换什么零件 —— */
const MART = {
  xingxing: [mApe, { d: '#2a211a', m: '#5a4636', earc: '#efe6d3', face: '#8a6a50' }],
  guanguan: [mBird, { d: '#4a4038', m: '#8a7a66', belly: '#cdbb9a', bk: '#c8452d', fs: 18 }, .78],
  chiru: [mFish, { d: '#7a1f18', m: '#d9603a', face: '#e9d3b4', hop: 1, fin: '#7a1f18', scale: 'rgba(250,220,170,.5)' }],
  lushu: [mQuad, { head: 'horse', hd: '#efe6d3', d: '#2a211a', m: '#6a5038', stripe: 'rgba(10,8,6,.85)', tail: 'horse', tc: '#b3392b', lg: 9, hoof: '#0a0806' }],
  xuangui: [mTurtle, {}],
  lei: [mQuad, { head: 'cat', d: '#3a2a20', m: '#7a5a3c', mane: '#1c1915', tail: 'whip', spot: 'rgba(10,8,6,.7)', L: 10, H: 5, fang: 1 }],
  xianyang: [mQuad, { head: 'goat', d: '#3a3630', m: '#8a8474', horn: 2, tail: 'horse', tc: '#1c1915', beard: '#cdbb9a', L: 10 }],
  feiyi: [mSnake, { d: '#3a4a2a', m: '#6a7a3a', wing: [4, 9], wc: '#5a4a34', legs: 1, L: 26, w: 4.6, pat: 'rgba(217,165,20,.6)' }],
  haozhi: [mQuad, { head: 'pig', d: '#2a2420', m: '#5a4c40', quill: '#efe6d3', qtip: '#0a0806', tail: 'short', lg: 6, L: 10.5, H: 6.5 }],
  tulou: [mQuad, { head: 'goat', d: '#3a2018', m: '#7a3a28', horn: 4, hornc: '#1c1915', hot: 1, tail: 'short', beard: '#1c1915', fang: 1 }],
  min: [mBird, { d: '#1f5a5a', m: '#3f9a98', belly: '#7ac0b0', bk: '#c8452d', fs: 18, tl: 8 }, .78],
  jiao: [mQuad, { head: 'dog', d: '#3a2c1c', m: '#8a6a3a', spot: 'rgba(10,8,6,.8)', horn: -2, tail: 'whip', L: 11.5, H: 6.6, fang: 1, muz: '#5a4630' }],
  menghuai: [mQuad, { head: 'dog', d: '#2a2420', m: '#4a3c34', quill: '#b3392b', tail: 'short', lg: 6, L: 10, H: 6 }],
  ershu: [mQuad, { head: 'rat', d: '#4a4038', m: '#8a7a66', earc: '#8a7a66', tail: 'bushy', tl: 15, tw: 6, tc: '#6a5a4a', lg: 5, L: 8, H: 4.6, hs: .9 }, .8],
  zhujian: [mQuad, { head: 'cat', d: '#3a2c1c', m: '#9a7a3a', spot: 'rgba(10,8,6,.8)', tail: 'whip', ttip: '#1c1915', hot: 1, earc: '#5a4630', fang: 1, L: 11.5 }],
  changshe: [mSnake, { d: '#2a2a22', m: '#5a5a40', mane: '#1c1915', L: 32, w: 5.2, pat: 'rgba(179,57,43,.6)' }],
  youyan: [mApe, { d: '#3a2a3a', m: '#6a4a5a', pat: 'rgba(239,230,211,.7)', face: '#cdbb9a', grin: 1, hot: 1 }],
  nafu: [mQuad, { head: 'ox', d: '#2a2420', m: '#5a4a3c', horn: -2, tail: 'whip', tc: '#efe6d3', ttip: '#efe6d3', L: 12.5, H: 7.4, lw: 4, lg: 7 }],
  heluo: [mFish, { d: '#1f3a4a', m: '#3f7a8a', bodies: 5, fin: '#1f3a4a', scale: 'rgba(200,230,230,.4)' }],
  heluo_s: [mFish, { d: '#1f3a4a', m: '#3f7a8a', fin: '#1f3a4a' }, .62],
  zhubie: [mFish, { d: '#5a3a4a', m: '#b07a8a', legs: 1, pearl: '#f4ecd9', fin: '#5a3a4a', scale: 'rgba(250,230,230,.4)' }],
  zhuru: [mQuad, { head: 'fox', d: '#7a2a18', m: '#c8602d', fin: '#2f6f8f', tail: 'bushy', tc: '#c8602d', ttip: '#efe6d3', muz: '#efe6d3', L: 10, H: 5 }],
  heyu: [mQuad, { head: 'pig', d: '#7a5a18', m: '#d9a514', tail: 'whip', tc: '#b3392b', L: 12, H: 7.4, lw: 4, lg: 6.5, muz: '#e9c3a4', hot: 1 }],
  luoyu: [mFish, { d: '#2a4a5a', m: '#6a9aaa', wing: '#4a6a7a', wtip: '#cfe0e0', fin: '#2a4a5a' }, .8],
  qiuyu: [mQuad, { head: 'rat', d: '#4a4034', m: '#9a8a6a', earc: '#9a8a6a', tail: 'snake', tc: '#3a4a2a', muz: '#d9a514', lg: 6, L: 9.5, H: 6, hot: 1 }],
  zaochi: [mHuman, { hot: 1 }],
  mafu: [mQuad, { head: 'cat', d: '#5a3a14', m: '#c88a2d', stripe: 'rgba(10,8,6,.85)', tail: 'whip', hd: '#cdbb9a', earc: '#c88a2d', fang: 1, muz: '#efe6d3' }],
  mingshe: [mSnake, { d: '#3a3a4a', m: '#6a6a8a', wing: [3, 7], wc: '#4a4a6a', wtip: '#aab0d0', L: 26, w: 4.8, pat: 'rgba(240,230,200,.5)' }],
  fuzhu: [mQuad, { head: 'deer', d: '#9a9488', m: '#efe6d3', hd: '#d8d0c0', horn: 4, hornc: '#8a5a2c', tail: 'short', lg: 9.5, hoof: '#3a2a1c', L: 10.5 }],
  jiaochong: [mBug, { heads: 2 }, .8],
  juru: [mQuad, { head: 'rat', d: '#2a2420', m: '#5a4c40', earc: '#efe6d3', muz: '#efe6d3', tail: 'whip', lg: 5, L: 8.5, H: 5, hot: 1 }, .85],
};
/* 新画的三只凶兽 */

// 贴着原来的尾羽落笔。九凤用眼斑，其余或横斑、或分色羽轴。
function mythPlumes(fl, count, len, spread, fill, spot, kind) {
  for (let i=0;i<count;i++) {
    const a=Math.PI+(i-(count-1)/2)*spread+fl*.04;
    const dx=Math.cos(a)*len, dy=Math.sin(a)*len;
    const x=-5+dx*.785, y=2.3125+dy*.785;
    const u = dx / len, v = dy / len;
    if (kind==='gudiao') {
      poly([x-u-v,y-v+u, x+1.6*u,y+1.6*v, x-u+v,y-v-u, x-u*.2,y-v*.2], fill);
    } else if (kind==='qinpi') {
      poly([x-u*2-v, y-v*2+u, x+u*1.6-v*.5,y+v*1.6+u*.5, x-u+v,y-v-u], fill);
      dot(x+u*.2,y+v*.2,.44,spot);
    } else if (kind==='gu') {
      mythBrush(x-4*u,y-4*v,x-u*2,y-v*2,x+1.4*u,y+1.4*v,2.15,fill);
      mythBrush(x-2*u,y-2*v,x-u,y-v,x+1.4*u,y+1.4*v,-1.2,spot);
    } else if (kind==='lei2') {
      poly([x-u*3,y-v*3, x-v,y+u, x+u*1.6,y+v*1.6, x+v,y-u], fill);
      dot(x,y,.5,spot);
    } else {
      ell(x,y,1.65,.86,fill,a);
      ell(x,y,.86,.48,spot,a);
    }
  }
}
function mythRaptor(fl,kind) {
  c.save(); c.globalCompositeOperation = 'source-atop'; c.translate(0,-fl*1.2);
  if (kind==='gudiao') {
    mythPlumes(fl,5,13,.22,'#ac8057',null,kind);
    poly([5.2,-6, 7,-4.2, 9.7,-3.7, 7,-3.7, 8,-2.6], '#b3392b');
    mythBrush(8,-8.3,9,-12,11,-14,-1.25,'#877053');
  } else if (kind==='qinpi') {
    mythPlumes(fl,5,13,.22,'#cdbda5','#932e24',kind);
    poly([5.3,-7,7,-4.4,10.5,-3.9,7.9,-3.3,8.6,-2.2,6.1,-3], '#37241c');
    mythBrush(4.5,-4,5,-2,7,-2,1.65,'#bf4230');
  } else if (kind==='gu') {
    mythPlumes(fl,4,12,.22,'#e1b84f','#c05b28',kind);
    poly([5.1,-6.2,7.6,-4.3,10.5,-4.2,7.8,-3.5,7.2,-2.1,6.5,-3.6], '#a12e1f');
    mythBrush(8,-8,9.5,-8,10.8,-6.7,-1.8,'#b08a2a');
  } else if (kind === 'lei2') {
    mythPlumes(fl,3,13,.22,'#c8452d','#dda836',kind);
    mythBrush(5,-9,5.1,-6,8,-7.1,-2.8,'#bb442d');
    mythBrush(2.7,-12,3.3,-9,5,-9,-1.9,'#d29640');
    mythBrush(6.6,-5.4,7,-3,10,-3.5,-2.3,'#c8452d');
  }
  c.restore();
}
function mythQuad(t,id) {
  c.save(); c.globalCompositeOperation = 'source-atop'; c.translate(0,-Math.abs(Math.sin(t*10))*.8);
  if (id==='zhuhuai') {
    // 四角下的朱色斑与胁肋的红纹相连。
    for(let i=0;i<3;i++) {
      const x=-9.7+4.81*i;
      poly([x,-4.6,x+1.55,-2.2,x+.6,-2.5,x-.5,.5,x-.35,-2.2], '#c9593b');
    }
    poly([9,-7.6,10.4,-5.1,13.9,-3.2,11.1,-3.8,11.9,-2.7,9.8,-3.9], '#b5402f');
  } else if (id==='xiqu') {
    mythBrush(-9.4,-2.2,-5,3,4,-3, -4.8, '#69899a');
    mythBrush(-5.5,1,-2,5,5,-2, -4, '#98b5b5');
    poly([10,-6.9,11.5,-4.1,14.5,-3.5,10.6,-3,10.7,-4.5,9,-4.3], '#9cb7bd');
  } else if (id==='longchi') {
    for (let i=0;i<4;i++) {
      const x=-8.9+3.8*i;
      poly([x-1.3,-6.3,x+1,-4.8,x+.6,.67,x-.1,-2.8,x-1.8,-4.7,x,-4.1], '#26161b');
      mythBrush(x+.8,-5.3,x+2,-3,x+.7,-1.3,1.5,'#a58077');
    }
    poly([8.6,-5,11,-3.8,13.7,-3.2,11.6,-2.8,10,-3.4], '#cfab8e');
  } else if (id==='zhurong') {
    for(let i=0;i<3;i++) {
      const x=-9+i*5;
      poly([x-2,-2,x+1,0,x+.6,-3.3,x+2.4,-.6,x+1,2.4,x,1.4,x-1,1.7], '#f0a030');
      mythBrush(x-1,0,x+1,2,x+1.7,-.5,-1.65,'#ffe9a8');
    }
  }
  c.restore();
}
function mythSerpent(t, p, id) {
  c.save(); c.globalCompositeOperation = 'source-atop'; c.translate(p.L/2,Math.sin(t*8)*p.amp*.35-(p.rise||0));
  if (id==='dashe') {
    poly([-2.5,-3.9,-.3,-.2,4,.95,1.5,1.8,2.4,2.5,-1,1.9], '#f0d5bd');
    mythBrush(-2.5,-3.9,-1,-5,2,-4.8, -2,'#f5e6d1');
  } else if (id==='yayu') {
    poly([-2.5,-3.9,-1.4,-1.1,2.4,1.1,-.6,.9,.3,2.5,-2.2,1.4], '#d89642');
    poly([1.5,1.2,3.2,1,2.8,2.7], '#efe6d3');
    mythBrush(-2,-3,0,-2,2,1,1.6,'#5a1510');
  } else {
    poly([-2.2,1.1,2,1.1,6,.5,4.4,2,1.3,3,-1.5,2.6], '#12180e');
    for(let i=0;i<4;i++) {
       const x=-1+i*1.7;
       poly([x,1,x+1.3,1-i*.13,x+.62,2.1+(1-i%2)*.62], '#d7c591');
    }
    poly([-2,-4.8,1,-5.6,3.8,-4.4,1,-4.7,-1,-3.8], '#82955d');
  }
  c.restore();
}
function mythCrab(t) {
  c.save(); c.globalCompositeOperation = 'source-atop';
  const w=Math.sin(t*9);
  for (const sd of [-1,1]) {
    c.save(); c.translate(sd*11,-6+w*.6); c.scale(sd,1); c.rotate(-.5);
    poly([2,-2, 4,-4.7, 6,-4, 8,-5.2, 7.3,-3.2, 5.7,-2.5, 4.4,-3], '#e98756');
    mythBrush(2,.15,6,1.7,10,-1.5, 3.2,'#661f14');
    c.restore();
  }
  poly([-3,.4,-1,-1.2,0,-.7,1,-1.2,3,.4,0,2.1], '#5a1a14');
  poly([-1.35,.15,0,-.5,1.35,.15,0,1.1], '#e8854d');
  c.restore();
}

function bGudiao(s, t) {if(MYTH_INK)return mx4.eagle(s,t); c.save(); c.scale((s.face || 1) * 2.7, 2.7); mBird({ d: '#1c1915', m: '#4a3a2a', horn: '#cdbb92', hook: 1, bk: '#d9a514', hot: 1, crest: '#b3392b', wtip: '#8a6a4a', tl: 13, tn: 5, fs: s.st === 'sw' ? 22 : 9, belly: '#6a5a44', wsc: 1.25 }, t);
  if(MYTH_INK) mythRaptor(Math.sin(t*(s.st==='sw'?22:9)), 'gudiao');
  c.restore() }
/* 凶猿 · 朱厌。沿用原画脚点 (3,30)，左右拳受原招式的角度、伸展、进度驱动。
   固定笔画只在首次出现时解析。身、臂、肘、拳、头和下颌各有自己的转轴。 */
const zhuyanInkPaths = new Map();
function trialZhuyan(c, s, t) {
  const ink='#20161a', dark='#352227', fur='#654133', russet='#995f42', sand='#d6965c';
  const white='#fff4d9', ivory='#efe0be', ash='#aa8976', red='#ca4029', scarlet='#fa6532';
  const hit=s.flinch>0, tone=hit?'#fcead1':fur, warm=hit?'#fff8e4':russet;
  function p(d,col,w=0,line=ink) {
    let a=zhuyanInkPaths.get(d);
    if(!a){ a=new Path2D(d); zhuyanInkPaths.set(d,a) }
    if(col){ c.fillStyle=col;c.fill(a) }
    if(w){ c.strokeStyle=line;c.lineWidth=w;c.stroke(a) }
  }
  const at=(x,y,angle=0,ux=1,uy=ux)=>{ c.save();c.translate(x,y);if(angle)c.rotate(angle);if(ux!==1||uy!==1)c.scale(ux,uy) };
  const end=()=>c.restore();
  const mix=(a,b,k)=>a+(b-a)*k;
  const sin=Math.sin, cos=Math.cos, min=Math.min, max=Math.max, pi=Math.PI;
  const roar=min(1,max(0,s.mouth||0)),run=s.move||s.st==='run'||s.st==='rush'?1:0;
  const stride=sin(t*10.6)*run, inhale=sin(t*3.8), bristle=sin(t*3.8-.9);
  const rise=inhale*1.12-Math.abs(stride)*3.2-1.3*roar+(hit?1.1:0);
  const sway=sin(t*1.9)*.59+stride*2.8-(hit?1.45:0);
  const show=s.gesture||'',chest=show==='捶胸',howl=show==='咆哮';
  c.save(); c.lineJoin='round'; c.lineCap='round';
  if(s.face<0){c.translate(6,0);c.scale(-1,1)}
  function leg(x,y,side) {
    const step=side*stride;
    at(x+5*step,y-4*max(0,step),-.1*step,side<0?.89:1);
    p('M-8 -19 Q-14 -15 -11 -8 L-9 -7 L-10 -4 L-7 0 L4 -1 Q3 -8 8 -10 Q12 -16 7 -22 Z',side<0?dark:tone,1.9);
    p('M-11 -14 Q-7 -12 2 -14 L-2 -11 L4 -12 Q0 -7 1 -3 L-8 -2 L-9 -8 L-6 -6Z',dark);
    p('M-7 -6 Q-2 -9 3 -6 L5 -4 Q11 -4 11.5 1 Q10 4 3 4 L-6 4 Q-10 4 -10 1Z',hit?ivory:red,1.8);
    p('M-8 -3 L-3 -2 L-4 0 Q1 2 10 1 Q9 4 2 3.3 L-8 3 L-9 1Z','#862b29');
    p('M-2 -3 Q2 -5 5 -3 L1 -1Z M6 -2 Q8 -3 10 0 L6 -1 Z',scarlet);
    p('M7.4 -2 Q5.3 -.5 6.2 3 M2 -.8 Q.4 1 .9 3 M-3 0 Q-4 1 -3 3',null,1.1);
    end()
  }
  function shoulder(far) {
    const base=far?dark:tone, light=far?tone:warm;
    p('M12 5 Q9 11 2 12 L3 9 Q-4 14 -11 12 L-8 9 L-18 9 L-15 5 L-21 5 Q-19 0 -15 -4 L-19 -4 Q-11 -18 3 -15 L1 -18 Q16 -15 15 -4Z',base,2);
    p('M-16 -5 Q-9 -14 1 -13 L-3 -10 Q4 -13 10 -7 Q2 -10 -6 -4 L-4 -8 Z',light);
    p('M-12 -7 Q-5 -12 -2 -11 L-8 -7 L-7 -9Z',sand);
    p('M-15 2 L-9 -2 L-10 2 L-1 -3 L-3 4 L6 0 L2 6 L9 1 L6 8 L3 8 L-8 10 L-5 6 L-15 8 L-11 3Z',far?ink:dark);
    p('M-14 1 L-6 -3 L-9 .6 L-3 -2 L-6 3 L-12 6 L-9 1Z',far?'#a73527':red);
    p('M-10 -.5 L-6 -3 L-9 .6 L-6 -.4 L-8 1.6 L-8.9 .6 L-12 .7Z',scarlet);
  }
  function fist(far) {
    // 拇指包住内侧，指骨的朱色与脚趾相呼应。
    p('M-11 1 Q-12 -6 -8 -8 Q-5 -10 0 -8 Q6 -10 10 -6 L13 -2 Q16 4 10 6 L8 5 Q7 10 2 9 Q-1 11 -5 9 Q-12 10 -12 5Z',far?'#492930':'#682e28',2.1);
    p('M-11 -1 Q-6 -6 0 -3 L3 -5 Q10 -4 9 3 Q8 7 4 8 L-6 8 Q-11 8 -11 5Z',hit?ivory:(far?'#963127':'#bf402b'));
    p('M-11 3 L-8 -.3 L-6 1 L-6 -1 L-2 -2 L0 .2 L2 -2 L6 -2 L7.7 .4 L6 2 L1 1.5 L1 4 L-4 4 L-5 3 L-7 5 L-11 5Z',far?'#c3472d':'#f05a31');
    p('M-11 5 Q-1 9 8 4 L7 7 Q4 9 1 8.2 Q0 10 -5 8.6 Q-10 10 -11 5Z','#712522');
    p('M-5 9 Q-7 5 -5.6 .8 L-4.7 3 L-4.6 9 M1 9 Q-1 5 .4 .4 L1.4 3 L1.6 9 M8 5 Q8 -3 3 -4 Q8 -4 10 3Z',ink);
    p('M11 -3 L7 -1 Q6 -4 3 -5 Q8 -7 11 -3Z',far?red:scarlet);
    p('M-5 -1 L-2 -2 L-1 -.6 L-3 .2 M2 -2 L5 -2 L6 -.7 L3 -.6Z',far?russet:'#ffad61');
  }
  function arm(far) {
    const ax=(far?26:-15.5)+sway,ay=(far?-20:-21)+rise,side=far?1:-1,A=far?s.arm2:s.arm;
    const k=A&&A.length?max(0,min(1,A[2]===undefined?1:A[2])):0;
    const step=side*stride,a=k?A[0]:1.3,scale=k?A[1]:1;
    const baseX=(far?43:-32)+step*9,baseY=(far?13.5:20)-max(0,step)*9;
    let tx=ax+cos(a)*43*scale,ty=ay+sin(a)*43*scale;
    if(chest){
      tx=(far?23:-4)+sway+side*(a-.2)*13;ty=(far?-3:0)+rise+(a-.2)*12;
    }else if(howl){
      tx=ax+side*26;ty=ay+25+side*4;
    }else if(far){
      const bendBack=max(0,min(1,(a-1.22)/.52));
      tx=mix(tx,ax+Math.abs(cos(a))*22,bendBack);ty=mix(ty,ay+sin(a)*27,bendBack);
    }
    let x=mix(baseX,tx,k),y=mix(baseY,ty,k);
    if(!far&&k>0&&k<1&&!chest&&!howl&&a<1.3-2.2*k) {
      const ang=mix(Math.atan2(baseY-ay,baseX-ax),a+2*pi,k);
      const reach=mix(Math.hypot(baseX-ax,baseY-ay),43*scale,k)-12*sin(pi*k);
      x=ax+cos(ang)*reach;y=ay+sin(ang)*reach;
    }
    const dx=x-ax,dy=y-ay;
    const d=max(.1,Math.hypot(dx,dy));
    const bend=side*min(14,Math.sqrt(max(16,26*26-d*d*.25))*.77);
    const ex=ax+dx*.43+dy*bend/d,ey=ay+dy*.43-dx*bend/d;
    const u=Math.atan2(ey-ay,ex-ax)-pi*.5,v=Math.atan2(y-ey,x-ex)-pi*.5;
    const w=far?.84:1;
    // 上臂与小臂顺着两段骨骼转动，肘部互相压住。
    at(ax,ay,u,-side*w,Math.hypot(ey-ay,ex-ax)/21);
    p('M-11 -4 C-16 4 -13 15 -11 22 Q-3 30 8 24 L11 18 L10 19 Q14 11 12 1 L8 -6Z',far?dark:tone,1.9);
    p('M-11 -4 L-10 5 L-6 3 L-8 11 Q-6 17 4 22 L8 26 L-5 25 Q-11 16 -11 13Z',far?tone:warm);
    p('M10 1 L0 5 L1 10 L-4 9 Q1 17 8 17Z',far?ink:dark);
    end();
    at(ex,ey,v,-side*w,Math.hypot(y-ey,x-ex)/25);
    p('M10 22 Q1 26 -11 22 L-15 12 L-12 13 Q-16 7 -15 3 L-18 4 Q-17 -4 -9 -7 L-11 -9 Q-1 -10 6 -3 L9 -4 Q14 4 11 13 L14 12Z',far?'#422a28':tone,1.85);
    p('M-15 2 Q-9 -6 -2 -5 L2 -2 L-1 -3 L4 2 L1 0 L5 13 Q-2 6 -3 3 L-3 7 L-7 2 L-9 5 L-10 0Z',far?fur:warm);
    p('M-13 7 L-10 8 L-10 5 L-7 9 Q-3 10 0 15 L-3 13 L-3 17 L-9 13 L-8 16 L-13 11 L-10 12Z',far?'#992f26':red);
    p('M-11 9 L-7 11 L-8 9 L-4 12 L-5 13Z',scarlet);
    p('M-9 0 Q-5 -4 0 -2 L-3 -1 L-3 1 L-6 -1Z',far?russet:sand);
    p('M10 1 Q10 12 4 16 L3 13 L-1 18 L-11 16 L-9 21 L9 23 L13 14 L10 15Z',far?ink:dark);
    end();
    at(x,y,k*sin(v)*.92,-side*w,w); fist(far); end();
    at(ax,ay,side*.06+sin(u)*.10,-side*w,w);shoulder(far);end();
  }
  function torso(){
    at(sway,rise);
    p('M-27 -14 Q-27 -29 -14 -34 L-16 -37 L-6 -35 L-8 -39 Q10 -39 22 -26 Q35 -18 25 -2 L21 0 L22 3 L16 8 L14 13 L10 12 L3 16 L-7 14 L-7 16 L-19 13 L-17 11 Q-29 10 -27 -14Z',tone,2.1);
    p('M-20 -28 Q-4 -42 7 -29 L3 -23 L22 -21 L23 -8 L17 -1 L15 -4 L7 2 L0 1 L-8 -10Z',warm);
    p('M-13 -10 Q-6 -2 1 0 L1 -3 L6 1 L12 0 L11 4 L23 -3 L18 3 L11 7 L2 7 L2 9 L-8 3 L-7 9 L0 13 L10 11 L7 13 L1 15 L-11 11 L-17 12Z',dark);
    p('M-7 -13 Q-.3 -11 6 -8 L16 -11 L10 -6 L14 -6 L6 -.5 Q0 -5 -3 -8 L.5 -7Z','#862e20',.91);
    p('M-7 -13 Q-.3 -11 6 -8 L16 -11 L6 -4Z',scarlet);
    p('M-6 -12 L2 -8 L6 -4 L.2 -7Z M8 -6 L13 -9 L10 -6Z','#ffad57');
    p('M-6 2 Q-1 6 5 6 L1 7 L-2 5Z M5 9 L10 8 L8 10Z',warm);
    end()
  }
  function head(){
    const blink=!roar&&t%3.8>3.72;
    at(13.4+sway+bristle*.35,-26.9+rise+.78*bristle-roar*1.7,-.09*roar+.02*bristle);
    // 一圈银鬃沿耳根翻出，用琥珀色阴面与深色肩膀相接。
    at(0,0,.021*sin(t*3.8-1.4));
    p('M-8 -15 Q-14 -21 -25 -18 Q-24 -14 -20 -12 Q-25 -9 -31 -12 Q-30 -5 -23 -3 L-28 -1 Q-26 1 -21 2 Q-23 5 -27 5 Q-24 9 -18 8 L-20 13 Q-15 14 -10 12 L-14 17 Q-9 18 -4 15 L-2 19 L6 15 L13 17 L15 12 Q21 10 23 4 L20 3 L24 -1 L19 -2 Q24 -7 23 -12 L17 -10 Q16 -17 7 -19 L10 -23 Q5 -21 -1 -22 Q-4 -27 -12 -29 L-11 -23 Q-14 -26 -20 -26 Q-18 -20 -8 -15Z',ivory,2);
    p('M-29 -11 L-20 -12 L-13 -7 L-18 -7 L-14 -1 L-21 -3 L-17 1 L-24 -2 L-21 -3Z M-19 5 L-10 6 L-13 2 L-3 8 L16 6 L14 11 L8 13 L2 16 L1 12 L-10 15 L-8 11 L-17 12 L-15 8 L-23 6Z',ash);
    p('M-23 -17 Q-17 -18 -11 -15 L-15 -22 L-8 -18 L-10 -27 Q-6 -26 -3 -21 L-3 -20 Q1 -20 6 -21 L4 -17 L12 -15 L14 -10 L-2 -5 L-15 -8 L-10 -9Z M-21 3 Q-14 6 -13 2 L-8 8Z M14 -6 L21 -10 L18 -4Z',white);
    end();
    // 耳与面部
    p('M12 -9 Q17 -19 22 -13 Q25 -7 16 -4Z',ivory,1.65);
    p('M15 -10 Q20 -15 20 -11 Q20 -8 16 -7Z','#ad5d49');
    p('M-10 -7 Q-6 -15 5 -12 Q15 -15 18 -5 L17 1 L20 5 Q20 13 10 15 L3 15 Q-3 13 -6 7Z','#bc7b51',1.75);
    p('M-9 -7 C-14 -17 -24 -9 -19 -2 Q-15 3 -10 0Z',ivory,1.9);
    p('M-12 -6 Q-16 -11 -18 -7 Q-19 -3 -15 -2 Q-16 -5 -13 -4Z','#b95035',.8);
    p('M-9 -7 L-12 -10 Q-10 .2 -18 .5 Q-15 4 -10 4 L-12 8 Q-8 10 -5 9 L-4 13 L3 13 L0 5Z',white,1.25);
    p('M-11 1 Q-7 2 -4 -1 L0 1 L-8 6 L-7 3 L-13 3Z','#b74428');
    p('M-8 -7 Q-2 -11 7 -6 Q12 -10 17 -8 L17 -1 L14 3 L9 2 L5 3 L-2 3 L-7 0Z','#542b26');
    p('M-8 -9 Q-1 -7 6 -5 L17 -10 Q18 -1 13 1 L7 0 Q0 4 -6 -2Z',ink);
    if(!blink){
      p('M-4.5 -6.1 Q1 -5.5 6 -2.8 Q-.2 3 -4.5 -6.1Z M9 -3 L15.5 -7 Q16.8 2 9 -1.4Z',scarlet);
      p('M-2.5 -5.6 L5.2 -3 Q.4 .7 -2.5 -5.6Z M10 -3 L14.9 -5.8 Q15 -.5 11.4 -1.5Z','#fff39c');
      p('M1 -4.6 Q.3 -.9 2.8 -.65 Q4 -1.4 3.9 -3.8Z M12 -4.5 Q12 -1 13.3 -1.1 Q14.5 -2 13.9 -5.4Z',ink);
      p('M1.4 -3.9 L2.9 -3.2 L1.7 -2.4 L.98 -3.3Z M12.35 -4.1 L13.1 -4.6 L13.5 -3.7 L12.7 -3.2Z',white);
    }else p('M-2 -3 L5 -2 M10 -2 L15 -4',null,.8,scarlet);
    p('M-11 -11 Q-8 -9 -5 -10 Q1 -10 6 -5 L5.6 -3.7 C-.5 -6 -7 -5 -8 -8 L-7 -8 Q-10 -9 -11 -11Z M10 -6 Q15 -9 17 -13 Q19 -8 14 -6 L15 -7 L10 -4Z',white,1.15);
    p('M-8 -20 Q-4 -17 3 -17 L1 -20 L5 -18 L8 -19 L7.5 -17 L12 -15.9 L9 -14 L7 -10 L-3 -13 L.5 -14 Q-4 -15 -8 -20Z',red);
    p('M-1 -15 L5 -12 L7 -14 L4 -14Z',scarlet);
    // 颌骨随嘶吼下沉，保留短獠牙
    at(0,6.5*roar);
    p('M-1 7 Q-2 14 5 15.5 L13 15 Q19 14 19 8 L14 5Z','#c4926c',1.6);
    p('M2 11 L8 13 L15 11 L12 14 L6 14Z','#f7d49a');
    end();
    at(0,6,0,1,.47+1.03*roar);
    p('M-2 -1 Q8 -5 18 0 L17 3 Q13 8 9 7 Q2 7 -2 -1Z',ink,1.1);
    p('M2 2 Q10 -.4 16 2 Q16 5 10 6 Q4 5 2 2Z','#892529');
    if(roar>.14)p('M6 5 Q9 2 14 4 Q10 7 6 5Z',scarlet);
    end();
    p('M-2 5 L3 5 Q2 8 3 11 Q0 10 -2 5Z M13 5 L18 5 Q17 10 14 11 Z',white,1);
    p('M-3 5 Q0 -1 6 -.6 L9 -.6 Q16 -2 19 5 L16 6 Q9 4 5 6 L1 6Z','#dfb679',1.3);
    p('M3 .6 Q8 -2 13 .7 L11 3 L8 4 L5 3Z',dark,.6);
    p('M4 1 Q7 .7 7 3 L5 2.4Z M9 3 Q9 1 12 1 L11 2.7Z',ink);
    p('M1 2 L-1 4 L3 3 M14 2 L15 4 L17 4Z','#fce6af');
    end();
  }
  const forward=chest&&s.arm2&&s.arm2[2]>.28;
  if(!forward) arm(true);
  leg(12,20,-1); leg(-10,25,1);
  torso();
  if(forward)arm(true);
  const raised=s.arm&&s.arm[2]>.08&&s.arm[0]<.7&&!chest&&!howl;
  if(!raised)arm(false);
  head();
  if(raised)arm(false);
  c.restore();
}

function bZhuyan(s, t) { if(MYTH_INK)return trialZhuyan(c,s,t);  c.save(); c.scale((s.face || 1) * 2.7, 2.7); c.translate(0, -3); mApe({ d: '#2a1c18', m: '#5a3a2c', hd: '#efe6d3', face: '#cdbb9a', earc: '#efe6d3', foot: '#b3392b', hot: 1, fang: 1, grin: 1 }, s.st === 'idle' ? t * .7 : t * 1.4);
  if(MYTH_INK) {
    c.globalCompositeOperation = 'source-atop';
    c.translate(0,-Math.abs(Math.sin(t*(s.st==='idle'?.7:1.4)*9))*.7);
    poly([-5,-6,-1,-4,2,-4.6,-.5,-2.5,1,-2.3,-2,0,-4,-3,-3,-2.9], '#a04731');
    mythBrush(-5,-5,-3,-2,-1,-1,1.9,'#eb8a57');
    poly([5.2,-12.5,6.3,-13.7,9.3,-13,7.4,-12.7,7.6,-12,5.9,-12.6], '#af3626');
    mythBrush(3,-10.5,3.5,-8,6.8,-7.4, -2.2,'#a2492f');
  }
  c.restore() }
function bZhuhuai(s, t) {if(MYTH_INK)return mx4.ox(s,t); c.save(); c.scale((s.face || 1) * 2.8, 2.8); c.translate(0, -3); mQuad({ head: 'ox', d: '#1c1915', m: '#4a3a30', horn: 4, hornc: '#cdbb92', earc: '#6a4a40', hot: 1, tail: 'whip', ttip: '#1c1915', L: 13, H: 8, lw: 4.4, lg: 7.5, muz: '#6a5a4c', stripe: 'rgba(179,57,43,.5)' }, s.st === 'idle' ? t * .6 : t * 1.3);
  if(MYTH_INK) mythQuad(s.st==='idle'? t*.6 : t*1.3,'zhuhuai');
  c.restore() }

/* —— 人物：小人，高约 30 —— */
const SKIN = '#e9d3b4';
function heroBase(o, t, mv) {
  const run = mv ? Math.sin(t * 14) : 0, bob = mv ? -Math.abs(run) * 1.2 : Math.sin(t * 2.4) * .5, sw = run * 4; c.lineCap = 'round';
  if (!o.noleg) { stroke2(-2.6, 7, -2.6 - sw * .5, 11, -2.6 - sw, 15, 3.3, 2.3, o.leg || INK); stroke2(2.6, 7, 2.6 + sw * .5, 11, 2.6 + sw, 15, 3.3, 2.3, o.leg || INK) }
  c.save(); c.translate(0, bob); if (o.back) o.back(t, run);
  c.fillStyle = lgrad(0, -6, 0, 9, [[0, o.c1], [1, o.c2]]); c.beginPath(); c.moveTo(-5.6, -5); c.quadraticCurveTo(0, -7.4, 5.6, -5); c.lineTo(6.8 + (o.wide || 0), 8); c.quadraticCurveTo(0, 10.4, -6.8 - (o.wide || 0), 8); c.closePath(); c.fill();
  if (o.belt !== 0) { c.fillStyle = o.belt || GOLD; c.fillRect(-6.2, 2.2, 12.4, 1.8) }
  if (o.body) o.body(t, run);
  if (!o.nohead) { dot(0, -11, 5.3, o.skin || SKIN); c.fillStyle = o.hair || INK; c.beginPath(); c.arc(0, -12, 5.5, Math.PI * 1.02, Math.PI * 1.98); c.quadraticCurveTo(3, -12.6, -5.4, -10.4); c.fill(); c.fillStyle = INK; c.fillRect(1.3, -11.4, 1.3, 1.9); c.fillRect(3.7, -11.4, 1.1, 1.9); c.fillStyle = 'rgba(200,90,70,.35)'; c.fillRect(2.6, -8.9, 2.2, .9) }
  if (o.head) o.head(t, run); if (o.arms) o.arms(t, run); c.restore();
}
const HART = {
  houyi(t, mv, st) {
    heroBase({
      c1: '#7a3020', c2: '#3a1810', back() { stroke2(-4, -5, -7, 1, -6, 7, 3.6, 2.6, '#4a3a2a'); for (let i = 0; i < 3; i++) stroke2(-5 - i, -6, -6 - i, -9, -6.6 - i, -11, .9, .9, '#cdbb92') },
      head(t) { c.fillStyle = RED; c.fillRect(-5.5, -13.4, 11, 1.7); const w = Math.sin(t * 6) * 1.5; brushP(qPts(-5, -12.6, -9, -12 + w, -12.5, -9.5 + w, 6), W_TAPER(2, .5), RED); brushP(qPts(-5, -12.6, -8.5, -14 - w, -11.5, -14.5, 6), W_TAPER(1.8, .5), RED); dot(-1, -17, 2.2, INK) },
      arms(t, run) { stroke2(2, -3.6, 6, -3, 9.5, -3.4, 2.6, 2, '#7a3020'); c.strokeStyle = '#8a5a2c'; c.lineWidth = 1.8; c.beginPath(); c.arc(7, -3.4, 8.6, -1.15, 1.15); c.stroke(); c.strokeStyle = 'rgba(244,236,214,.8)'; c.lineWidth = .6; c.beginPath(); c.moveTo(10.5, -11.2); c.lineTo(8.4, -3.4); c.lineTo(10.5, 4.4); c.stroke(); stroke2(-3, -3.6, 2, -1, 7.5, -3.4, 2.4, 1.8, '#7a3020'); c.strokeStyle = '#cdbb92'; c.lineWidth = .9; c.beginPath(); c.moveTo(5, -3.4); c.lineTo(17, -3.4); c.stroke(); poly([17, -4.8, 20, -3.4, 17, -2], '#b9c0c0') },
    }, t, mv);
  },
  xingtian(t, mv, st) {
    const sw = st && st.sw > 0 ? 1 - st.sw / .2 : -1;
    heroBase({
      c1: '#8a5a3c', c2: '#5a3220', nohead: 1, wide: 1, belt: RED, leg: '#3a2418',
      body() { c.fillStyle = '#5a3220'; c.beginPath(); c.ellipse(0, -6.4, 4.6, 1.8, 0, 0, TAU); c.fill(); dot(0, -6.6, 1.4, '#7a1a14'); mEye(-2.6, -2.4, 2.4, 1.6, .2, 1); mEye(2.6, -2.4, 2.4, 1.6, -.2, 1); c.fillStyle = '#3a0c0a'; c.beginPath(); c.moveTo(-3, 5.6); c.quadraticCurveTo(0, 8.4, 3, 5.6); c.quadraticCurveTo(0, 6.4, -3, 5.6); c.fill(); fangs([-1.4, 0, 1.4], 5.9, 1.3) },
      arms(t, run) { stroke2(-5, -4, -9, -1, -9, 3, 3.4, 2.6, '#8a5a3c'); ell(-10, 3, 4.4, 5.6, '#3a1810'); c.strokeStyle = GOLD; c.lineWidth = 1; c.beginPath(); c.ellipse(-10, 3, 3.2, 4.4, 0, 0, TAU); c.stroke(); dot(-10, 3, 1.2, RED); c.save(); c.translate(5, -4); c.rotate(sw >= 0 ? -2.2 + sw * 3.4 : -.9 + Math.sin(t * 3) * .08); stroke2(0, 0, 3, -1, 6, -3, 3.4, 2.6, '#8a5a3c'); c.strokeStyle = '#6a4a2c'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(4, 1); c.lineTo(11, -13); c.stroke(); c.fillStyle = '#b9c0c0'; c.beginPath(); c.moveTo(9, -9); c.quadraticCurveTo(17, -11, 15, -19); c.quadraticCurveTo(12, -16, 11, -13); c.closePath(); c.fill(); c.strokeStyle = GOLD; c.lineWidth = .8; c.beginPath(); c.moveTo(10, -10.5); c.quadraticCurveTo(15, -12, 14, -17); c.stroke(); c.restore() },
    }, t, mv);
  },
  kuafu(t, mv) {
    heroBase({
      c1: '#b07a4c', c2: '#7a4a2c', skin: '#b07a4c', belt: '#3f8f6b', leg: '#7a4a2c', hair: '#2a1a12',
      back(t) { for (let i = 0; i < 6; i++) tuft(-5 + i * 2, -14, -2.4 + i * .3 + Math.sin(t * 5 + i) * .1, 6, 2.6, '#2a1a12', .2) },
      body() { for (let i = 0; i < 6; i++) poly([-6 + i * 2.2, 4, -5 + i * 2.2, 9.6, -3.8 + i * 2.2, 4], i % 2 ? '#3f8f6b' : '#2a6a4a'); c.strokeStyle = 'rgba(179,57,43,.8)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-3, -3); c.lineTo(0, -1); c.lineTo(3, -3); c.stroke() },
      head(t) { for (const s of [-1, 1]) { c.strokeStyle = '#d9a514'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(s * 5, -10.5); c.quadraticCurveTo(s * 7.5, -8 + Math.sin(t * 4 + s) * .8, s * 6, -5.5); c.stroke() } },
      arms(t, run) { stroke2(3, -3.6, 7, -1, 8.5, 2 + run, 3, 2.2, '#b07a4c'); c.strokeStyle = '#6a3a1c'; c.lineWidth = 2; c.beginPath(); c.moveTo(9, -15); c.lineTo(8, 13); c.stroke(); dot(9, -15, 2.2, '#b3392b'); stroke2(-4, -3.6, -7, 0, -7.5, 4 - run, 3, 2.2, '#b07a4c') },
    }, t, mv);
  },
  nvba(t, mv) {
    heroBase({
      c1: '#2f6f6f', c2: '#173a40', belt: '#c8452d', leg: '#173a40', wide: 1.4,
      back(t) { const w = Math.sin(t * 3); brushP(cPts(-3, -13, -9, -8, -8 + w, 2, -11 + w * 2, 9, 12), W_TAPER(6, 1), '#141010'); brushP(cPts(3, -13, 8, -7, 6 - w, 3, 9 - w * 2, 8, 12), W_TAPER(5, 1), '#141010') },
      body() { c.strokeStyle = 'rgba(217,165,20,.7)'; c.lineWidth = .8; c.beginPath(); c.moveTo(-2.4, -5.6); c.lineTo(.6, 2); c.moveTo(3, -5.6); c.lineTo(.6, -.5); c.stroke() },
      head(t) { dot(0, -17.4, 2.4, '#141010'); c.strokeStyle = GOLD; c.lineWidth = 1; c.beginPath(); c.moveTo(-4, -17.4); c.lineTo(4, -17.4); c.stroke(); dot(4.4, -17.4, 1, RED); glow(0, -4, 20, 'rgba(224,117,45,.18)') },
      arms(t) { const w = Math.sin(t * 2.6) * 1.2; stroke2(4, -3.6, 8, -2, 11, -5 + w, 3.4, 4.4, '#2f6f6f'); stroke2(-4, -3.6, -8, -2, -11, -5 - w, 3.4, 4.4, '#2f6f6f'); dot(11.6, -6.4 + w, 1.4, SKIN); dot(-11.6, -6.4 - w, 1.4, SKIN) },
    }, t, mv);
  },
  jingwei(t, mv) {
    heroBase({
      c1: '#efe6d3', c2: '#b8ae98', belt: '#c8452d', leg: '#c8452d', hair: '#1c1915',
      back(t) { const fl = Math.sin(t * (mv ? 16 : 5)); mWing(-2, -4, fl, 1, '#1c1915', .95, '#efe6d3'); c.save(); c.scale(-1, 1); mWing(-2, -4, fl, .8, '#2a2420', .8, '#cdbb9a'); c.restore() },
      body() { for (let i = 0; i < 4; i++) dot(-3.6 + i * 2.4, 6.4, .9, '#1c1915') },
      head() { dot(-2.4, -16, 2, '#1c1915'); dot(2.4, -16, 2, '#1c1915'); poly([-1, -18.4, 0, -22, 1.4, -18.2], '#efe6d3'); c.fillStyle = RED; c.fillRect(-3.4, -15.4, 2, 1); c.fillRect(1.6, -15.4, 2, 1) },
      arms(t, run) { stroke2(4, -3.6, 7, -1, 8, 2 + run, 2.6, 2, '#efe6d3'); dot(8.6, 3 + run, 2.2, '#5a4a3a') },
    }, t, mv);
  },
  shennong(t, mv, st) {
    heroBase({
      c1: '#5a7a3a', c2: '#2a4420', belt: '#8a5a2c', leg: '#3a2a1c', hair: '#efe6d3',
      back() { for (let i = 0; i < 5; i++) brushP(qPts(-5 + i * 2.5, -5, -6.5 + i * 3, 1, -7 + i * 3.4, 6, 6), W_LEAF(3.6), i % 2 ? '#3f6a2a' : '#5a8a3a') },
      head() { stroke2(-3.4, -15, -6, -18, -5, -21, 2.2, .4, '#cdbb92'); stroke2(3.4, -15, 6, -18, 5, -21, 2.2, .4, '#cdbb92'); for (let i = 0; i < 4; i++) tuft(1 + i * .8, -7.4, 1.4 + i * .15, 4 + i, 1.4, '#efe6d3', .1) },
      arms(t, run) { stroke2(-4, -3.6, -7, 0, -7, 4, 2.8, 2.2, '#5a7a3a'); ell(-8, 6, 3.4, 2.6, '#8a5a2c'); dot(-9, 4.4, 1.2, '#4f8f4a'); dot(-7, 4, 1.3, '#c8452d'); stroke2(3, -3.6, 7, -3, 9, -6, 2.8, 2.2, '#5a7a3a'); const w = Math.sin(t * 5) * 2; brushP(cPts(9, -6, 14, -12, 17, -4 + w, 20, -9 + w, 12), W_TAPER(1.6, .4), '#a8402d') },
    }, t, mv);
  },
};

/* —— 契兽：既是图标，也是战场上的召唤物 —— */
function sunDisc(r) { glow(0, 0, r * 1.9, 'rgba(240,160,50,.35)'); c.fillStyle = rgrad(-r * .3, -r * .3, r * .1, r, [[0, '#ffe9a8'], [.6, '#f0a030'], [1, '#c8452d']]); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill() }
function cloudPuff(w, col, col2) { c.fillStyle = col; for (const [x, y, r] of [[-w * .5, 2, w * .3], [-w * .15, -3, w * .36], [w * .25, -1, w * .34], [w * .55, 3, w * .26], [0, 4, w * .4]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill() } if (col2) { c.fillStyle = col2; c.beginPath(); c.ellipse(0, 6, w * .7, w * .16, 0, 0, TAU); c.fill() } }
const WART = {
  fenghuang(t) { mBird({ d: '#8a2a18', m: '#e0752d', belly: '#f0c060', bk: '#d9a514', crest: '#d9a514', tn: 5, tl: 20, tw: 4.6, tsp: .2, ta: .25, tcs: ['#c8452d', '#d9a514', '#3f8f6b', '#2f6f8f', '#c8452d'], wc: '#c8452d', wtip: '#f0c060', wc2: '#8a2a18', fs: 8 }, t) },
  jinwu(t) { sunDisc(11); c.save(); c.scale(.82, .82); mBird({ d: '#141010', m: '#2a1c14', bk: '#d9a514', fly: 0, legs: 3, lc: '#141010', hot: 1, fs: 6, tl: 8 }, t); c.restore() },
  huodou(t) { glow(0, 0, 18, 'rgba(224,117,45,.22)'); mQuad({ head: 'dog', d: '#141010', m: '#3a1c14', mane: '#e0752d', tail: 'bushy', tc: '#c8452d', ttip: '#f0c060', hot: 1, fang: 1, belly: 'rgba(224,117,45,.5)' }, t); for (let i = 0; i < 3; i++) tuft(-6 + i * 5, -6, -1.6 + Math.sin(t * 9 + i) * .3, 5 + (i % 2) * 2, 2.6, i % 2 ? '#f0c060' : '#e0752d', .2) },
  zhulong(t) { glow(8, -4, 16, 'rgba(240,160,50,.3)'); mSnake({ d: '#7a1a14', m: '#c8452d', hc: '#8a2018', horn: '#f0c060', whisker: '#f0c060', mane: '#f0a030', L: 34, w: 7, rise: 7, hot: 1, pat: 'rgba(240,192,96,.7)', notongue: 1 }, t * .5) },
  leishen(t) { mSnake({ d: '#1f3a6a', m: '#4a6fc0', hc: SKIN, mane: '#1c1915', L: 30, w: 7.5, rise: 6, pat: 'rgba(200,220,255,.6)', notongue: 1, amp: 2.5 }, t * .5); ell(-2, 1, 5.4, 5.4, '#8a5a2c'); ell(-2, 1, 3.8, 3.8, '#e9d3b4'); c.strokeStyle = RED; c.lineWidth = 1; c.beginPath(); c.arc(-2, 1, 4.6, 0, TAU); c.stroke() },
  yingzhao(t) { mQuad({ head: 'horse', d: '#1f3a6a', m: '#6a8fd0', hd: '#cdbb9a', stripe: 'rgba(10,10,30,.75)', tail: 'horse', tc: '#1c1915', wing: '#3a5a9a', wtip: '#cfe0ff', lg: 9, hoof: '#141010', mane: '#1c1915' }, t) },
  yinglong(t) { mSnake({ d: '#7a5a14', m: '#d9a514', hc: '#8a6a18', horn: '#efe6d3', whisker: '#efe6d3', mane: '#c8452d', wing: [4], wc: '#8a6a18', wtip: '#f4ecd9', wsc: 1, L: 34, w: 6.5, rise: 5, hot: 1, pat: 'rgba(255,240,200,.6)', notongue: 1, legs: 1 }, t * .6) },
  jimeng(t) { cloudPuff(22, '#3a4660', '#1f2a40'); c.save(); c.translate(-2, -5); c.scale(1.5, 1.5); c.fillStyle = '#1f3a6a'; c.beginPath(); c.moveTo(-4, -3); c.quadraticCurveTo(3, -5, 7, 0); c.quadraticCurveTo(3, 3.6, -4, 3); c.fill(); stroke2(-1, -3, -3, -7, -6, -8, 1.6, .3, '#efe6d3'); stroke2(1.5, -3.4, .5, -7, -1.5, -9, 1.6, .3, '#efe6d3'); mEye(2, -.6, 1.8, 1.1, 0, 0); c.restore(); c.strokeStyle = '#cfe0ff'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(4, 7); c.lineTo(1, 12); c.lineTo(5, 12); c.lineTo(2, 17); c.stroke() },
  qinyuan(t) { c.save(); c.scale(1.5, 1.5); mBug({ a: '#d9a514' }, t); c.restore() },
  bashe(t) { mSnake({ d: '#17301c', m: '#3f8f4a', L: 36, w: 8, rise: 6, hot: 1, pat: 'rgba(217,165,20,.6)', amp: 4.4 }, t * .7) },
  zhen(t) { mBird({ d: '#2a1a3a', m: '#5a3a6a', belly: '#3f8f4a', bk: '#c8452d', bl: 2, crest: '#3f8f4a', wtip: '#3f8f4a', tl: 12, hot: 1, fs: 12 }, t) },
  qizhong(t) { glow(0, 0, 17, 'rgba(79,143,74,.3)'); mBird({ d: '#3a3a24', m: '#7a7a44', belly: '#9aa05a', bk: '#8a5a2c', hook: 1, fly: 0, legs: 1, lc: '#5a4a2c', hr: 4.6, hface: '#cdbb9a', tn: 1, tl: 7, tc: '#c08a7a', fs: 5 }, t) },
  feilian(t) { mBird({ d: '#2a4a4a', m: '#6aaaa8', belly: '#cfe8e0', bk: '#efe6d3', antler: '#efe6d3', wtip: '#cfe8e0', tl: 14, tn: 4, tc: '#3f9a98', fs: 12 }, t) },
  luan(t) { mBird({ d: '#1f4a6a', m: '#3f9a98', belly: '#d9a514', bk: '#c8452d', crest: '#c8452d', tn: 5, tl: 17, tw: 4, tcs: ['#3f9a98', '#d9a514', '#c8452d', '#2f6f8f', '#efe6d3'], wc: '#2f6f8f', wtip: '#7ad0c0', fs: 10 }, t) },
  dafeng(t) { c.save(); c.scale(1.25, 1.25); mBird({ d: '#141a1c', m: '#3a4a50', bk: '#d9a514', hook: 1, hot: 1, wsc: 1.5, wtip: '#8aa0a8', wc2: '#2a3438', tl: 12, tn: 5, fs: 7, crest: '#3f9a98' }, t); c.restore() },
  yuqiang(t) { for (let i = 0; i < 5; i++) { const y = 10 - i * 5.5, w = 4 + i * 3.2, o = Math.sin(t * 6 + i * 1.3) * 3; brushP(qPts(-w + o, y, o, y - 3, w + o, y, 8), W_LEAF(3.2 + i * .5), i % 2 ? 'rgba(63,154,152,.9)' : 'rgba(180,220,214,.9)') } c.save(); c.translate(0, -18); c.scale(.7, .7); mBird({ d: '#1c2a3a', m: '#3a5a6a', hc: SKIN, bk: 0, crest: '#1c1915', wtip: '#8ac0c0', fs: 9 }, t); c.restore() },
};
/* 灵物图标 */
function orbIcon(col, glyph) { glow(0, 0, 15, col + '55'); c.fillStyle = rgrad(-3, -3, 1, 10, [[0, '#fff6dc'], [.5, col], [1, '#1c1915']]); c.beginPath(); c.arc(0, 0, 9, 0, TAU); c.fill(); c.strokeStyle = GOLD; c.lineWidth = 1; c.beginPath(); c.arc(0, 0, 10.6, 0, TAU); c.stroke() }
const RART = {
  huojing() { orbIcon('#c8452d'); for (let i = 0; i < 3; i++) tuft(-3 + i * 3, 2, -1.57 + (i - 1) * .3, 7, 3, '#f0c060', .2) },
  leizhu() { orbIcon('#4a6fc0'); c.strokeStyle = '#eaf2ff'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(2, -6); c.lineTo(-2, 0); c.lineTo(2, 0); c.lineTo(-2, 6); c.stroke() },
  zhangyu() { orbIcon('#4f8f4a'); dot(-2, 1, 2, '#cfe8b0'); dot(2.6, -2, 1.3, '#cfe8b0'); dot(1, 4, 1, '#cfe8b0') },
  fengling() { glow(0, 0, 14, 'rgba(63,154,152,.3)'); brushP(cPts(-8, 9, -4, 0, 2, -6, 9, -10, 12), W_LEAF(8), lgrad(-8, 9, 9, -10, [[0, '#1f4a4a'], [.6, '#3f9a98'], [1, '#cfe8e0']])); c.strokeStyle = '#efe6d3'; c.lineWidth = .8; c.beginPath(); c.moveTo(-8, 9); c.quadraticCurveTo(0, -2, 9, -10); c.stroke() },
  yugao() { ell(0, 4, 10, 4.6, '#3a2a1c'); ell(0, 2.6, 9, 3.6, '#f4ecd9'); ell(0, 2.2, 6.4, 2.2, '#fffaf0'); c.fillStyle = '#5a3a24'; c.beginPath(); c.moveTo(-10, 4); c.quadraticCurveTo(0, 14, 10, 4); c.quadraticCurveTo(0, 9, -10, 4); c.fill(); glow(0, 0, 12, 'rgba(255,250,230,.35)') },
  pincao() { for (let i = 0; i < 5; i++) brushP(qPts(0, 10, (i - 2) * 3, 0, (i - 2) * 5.5, -9 + Math.abs(i - 2) * 2, 8), W_LEAF(3), i % 2 ? '#3f6a2a' : '#5a8a3a'); dot(0, -9, 2, '#d9a514') },
  zhuyu() { for (let i = 0; i < 5; i++) brushP(qPts(0, 10, (i - 2) * 2, 2, (i - 2) * 5, -6, 8), W_LEAF(2), '#3f6a2a'); for (const [x, y] of [[-5, -8], [0, -10], [5, -8]]) { dot(x, y, 2.4, '#2f6f8f'); dot(x, y, 1, '#cfe0ff') } },
  migu() { stroke2(0, 11, -1, 2, 0, -4, 3.4, 2, '#141010'); stroke2(0, 0, -5, -4, -8, -7, 2, .8, '#141010'); stroke2(0, -2, 5, -6, 8, -8, 2, .8, '#141010'); for (const [x, y] of [[-8, -8], [8, -9], [0, -8], [-4, -2], [5, -3]]) { glow(x, y, 6, 'rgba(255,230,150,.6)'); dot(x, y, 1.6, '#fff0b0') } },
  jinyu() { c.fillStyle = rgrad(-3, -3, 1, 11, [[0, '#eaf6ea'], [.6, '#7ab08a'], [1, '#2a5a3a']]); c.beginPath(); c.arc(0, 0, 10, 0, TAU); c.arc(0, 0, 3.4, 0, TAU, true); c.fill(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = .8; c.beginPath(); c.arc(0, 0, 7, -2.6, -.6); c.stroke() },
  shatang() { stroke2(-9, 6, -2, 2, 8, -6, 2.2, .8, '#3a2a1c'); for (const [x, y, r] of [[-3, 5, 3.6], [3, 1, 3.2], [7, -2, 2.6]]) { dot(x, y, r, '#c8452d'); dot(x - 1, y - 1, r * .3, '#f0a080') } brushP(qPts(-2, 1, -5, -5, -2, -9, 6), W_LEAF(3.4), '#d9a514') },
  jianmu() { stroke2(0, 11, 0, 0, 0, -7, 4, 2.4, '#3a2a1c'); for (let i = 0; i < 7; i++) { const a = -Math.PI + i * Math.PI / 6; dot(Math.cos(a) * 7, -6 + Math.sin(a) * 5, 3.6, i % 2 ? '#2a5a3a' : '#3f8f6b') } dot(0, -8, 4.4, '#3f8f6b') },
  ditaiqi() { for (const [x, y, col] of [[-6, 3, '#c8452d'], [0, -3, '#d9a514'], [6, 3, '#2f6f8f'], [-2, 6, '#3f8f6b'], [3, 0, '#efe6d3']]) { ell(x, y + 1, 4.4, 3, 'rgba(0,0,0,.3)'); ell(x, y, 4.4, 3.2, col); ell(x - 1, y - 1, 1.6, .9, 'rgba(255,255,255,.5)') } },
};
/* 掉落物 */
const PART = {
  chest(t) { glow(0, 0, 20, 'rgba(217,165,20,.35)'); c.fillStyle = '#6a1a14'; c.fillRect(-10, -3, 20, 11); c.fillStyle = lgrad(0, -9, 0, -2, [[0, '#c8452d'], [1, '#8a2018']]); c.beginPath(); c.moveTo(-11, -2); c.quadraticCurveTo(0, -13, 11, -2); c.closePath(); c.fill(); c.fillStyle = GOLD; c.fillRect(-11, -3.4, 22, 2); c.fillRect(-2, -5, 4, 6); c.strokeStyle = GOLD; c.lineWidth = 1; c.strokeRect(-9.5, -.5, 19, 8) },
  heal() { glow(0, 0, 13, 'rgba(240,140,140,.4)'); c.fillStyle = rgrad(-2, -1, 1, 9, [[0, '#ffd0c0'], [1, '#e0607a']]); c.beginPath(); c.moveTo(0, 8); c.bezierCurveTo(-11, 2, -6, -8, 0, -4); c.bezierCurveTo(6, -8, 11, 2, 0, 8); c.fill(); brushP(qPts(0, -4, 4, -8, 8, -7, 5), W_LEAF(3.4), '#3f8f4a') },
  vac(t) { glow(0, 0, 14, 'rgba(47,111,143,.45)'); dot(0, 0, 7, '#2f6f8f'); c.strokeStyle = '#cfe8ff'; c.lineWidth = 1.2; c.beginPath(); for (let a = 0; a < 9; a += .3) { const r = a * .7; c.lineTo(Math.cos(a) * r, Math.sin(a) * r) } c.stroke() },
  nuke() { glow(0, 0, 14, 'rgba(217,165,20,.45)'); c.fillStyle = '#e8c860'; c.fillRect(-5, -9, 10, 18); c.strokeStyle = RED; c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, -7); c.lineTo(0, 7); c.moveTo(-3, -4); c.lineTo(3, -4); c.moveTo(-3, 0); c.quadraticCurveTo(0, 3, 3, 0); c.moveTo(-3, 4); c.lineTo(3, 4); c.stroke() },
};

/* ================= 第二版新增的画像：六个新人物、十二只新契兽、灵物图标 ================= */
function shade(hex, k = .6) { const n = parseInt(hex.slice(1), 16); return 'rgb(' + ((n >> 16) * k | 0) + ',' + (((n >> 8) & 255) * k | 0) + ',' + ((n & 255) * k | 0) + ')' }

Object.assign(HART, {
  // 大禹：斗笠蓑衣，手执耒耜
  dayu(t, mv) {
    heroBase({
      c1: '#4a6a8a', c2: '#243a54', belt: '#8a5a2c', leg: '#2a2218', hair: '#1c1915',
      back() { for (let i = 0; i < 6; i++) brushP(qPts(-6 + i * 2.4, -5, -7 + i * 2.8, 1, -7.5 + i * 3, 7, 6), W_LEAF(3), i % 2 ? '#8a7a4a' : '#a8965a') },
      head() { poly([-9.5, -13.4, 0, -20.5, 9.5, -13.4], '#b89a5a'); c.strokeStyle = '#6a5428'; c.lineWidth = .7; c.beginPath(); c.moveTo(-9.5, -13.4); c.lineTo(9.5, -13.4); c.moveTo(-5, -16.6); c.lineTo(5, -16.6); c.stroke() },
      arms(t, run) { stroke2(3, -3.6, 7, -1, 8.6, 2 + run, 3, 2.2, '#4a6a8a'); c.strokeStyle = '#6a4a2c'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(9.5, -14); c.lineTo(8.2, 12); c.stroke(); poly([6.4, 10, 10.2, 10, 9.6, 16.5, 7, 16.5], '#b9c0c0'); stroke2(-4, -3.6, -7, 0, -7.5, 4 - run, 3, 2.2, '#4a6a8a') },
    }, t, mv);
  },
  // 嫦娥：素衣披帛，怀抱玉兔
  change(t, mv) {
    heroBase({
      c1: '#f4f6fa', c2: '#b4c8e0', belt: '#c8452d', leg: '#b4c8e0', wide: 1.6, hair: '#141018',
      back(t) { glow(0, -8, 22, 'rgba(240,244,255,.22)'); const w = Math.sin(t * 3) * 2; brushP(cPts(-5, -4, -12, -10 + w, -15, 0 - w, -11, 10 + w, 12), W_TAPER(3.4, .8), 'rgba(140,190,225,.9)'); brushP(cPts(5, -4, 12, -11 - w, 16, -1 + w, 12, 9 - w, 12), W_TAPER(3.4, .8), 'rgba(140,190,225,.9)') },
      head() { dot(-2.4, -17.6, 2.6, '#141018'); dot(2.6, -17.8, 2.6, '#141018'); c.strokeStyle = GOLD; c.lineWidth = .9; c.beginPath(); c.moveTo(-5, -15.6); c.lineTo(5.4, -15.8); c.stroke(); dot(0, -15.8, 1.1, '#c8452d') },
      arms(t) { const w = Math.sin(t * 2.4); stroke2(4, -3.6, 8, -2, 10, 1 + w, 3.2, 4, '#f4f6fa'); stroke2(-4, -3.6, -8, -2, -10, 1 - w, 3.2, 4, '#f4f6fa'); ell(10.6, 3.4 + w, 2.8, 2.1, '#ffffff'); stroke2(10.2, 2 + w, 10, 0 + w, 9.6, -1.6 + w, 1.1, .6, '#ffffff'); stroke2(11.4, 2 + w, 11.8, 0 + w, 12, -1.4 + w, 1.1, .6, '#ffffff'); dot(11.8, 3 + w, .45, '#c8452d') },
    }, t, mv);
  },
  // 黄帝：冕旒黄袍，轩辕剑
  huangdi(t, mv) {
    heroBase({
      c1: '#e0b030', c2: '#8a6a18', belt: RED, leg: '#3a2a1c', wide: 1.2,
      back() { c.fillStyle = '#7a1a14'; c.beginPath(); c.moveTo(-5, -5); c.quadraticCurveTo(-12, 2, -10, 11); c.lineTo(-3, 8); c.closePath(); c.fill() },
      body() { c.strokeStyle = 'rgba(122,26,20,.85)'; c.lineWidth = .9; c.beginPath(); c.moveTo(-3, -4.6); c.lineTo(0, 1.6); c.lineTo(3, -4.6); c.stroke(); dot(0, 6, 1.2, '#7a1a14') },
      head() { c.fillStyle = '#141010'; c.fillRect(-7.4, -17.6, 14.8, 1.6); c.fillRect(-3, -17, 6, 3); c.strokeStyle = GOLD; c.lineWidth = .6; for (const x of [-6.4, -4.4, 4.4, 6.4]) { c.beginPath(); c.moveTo(x, -16); c.lineTo(x, -12.6); c.stroke(); dot(x, -12.4, .6, '#c8452d') } },
      arms(t, run) { stroke2(-4, -3.6, -7, 0, -7.5, 4 - run, 3, 2.2, '#e0b030'); stroke2(3, -3.6, 7, -3, 9.5, -5, 3, 2.2, '#e0b030'); glow(13, -12, 7, 'rgba(240,210,120,.35)'); c.strokeStyle = '#eef2f2'; c.lineWidth = 1.7; c.beginPath(); c.moveTo(9.5, -4); c.lineTo(15.5, -17); c.stroke(); c.strokeStyle = GOLD; c.lineWidth = 2.2; c.beginPath(); c.moveTo(7.6, -6); c.lineTo(11.6, -4); c.stroke() },
    }, t, mv);
  },
  // 西王母：蓬发戴胜，豹尾虎齿
  xiwangmu(t, mv) {
    heroBase({
      c1: '#9a2a3a', c2: '#3a1018', belt: GOLD, leg: '#3a1018', wide: 1.3, hair: '#f0ece0',
      back(t) { const w = Math.sin(t * 4) * 2; brushP(cPts(-4, 6, -11, 8, -15, 0 + w, -12, -8 + w, 12), W_TAPER(3.2, 1.6), '#d9a514'); for (const [x, y] of [[-8, 7.4], [-12.4, 4], [-13.6, -1 + w * .5], [-12.6, -6 + w]]) dot(x, y, .9, '#141010'); for (let i = 0; i < 7; i++) tuft(-5 + i * 1.7, -13, -2.6 + i * .34 + Math.sin(t * 5 + i) * .08, 6.5, 2.6, '#f0ece0', .2) },
      head() { c.fillStyle = GOLD; c.fillRect(-4.4, -17.2, 8.8, 1.3); poly([-4.6, -17.8, -6.8, -16.6, -4.6, -15.4], '#3f9a98'); poly([4.6, -17.8, 6.8, -16.6, 4.6, -15.4], '#3f9a98'); dot(0, -16.6, 1.2, '#3f9a98'); fangs([2, 3.6], -8.6, 1.4) },
      arms(t) { const w = Math.sin(t * 2.6) * 1.2; stroke2(4, -3.6, 8, -2.4, 10.6, -5 + w, 3.2, 3.6, '#9a2a3a'); stroke2(-4, -3.6, -7.6, -1, -8.6, 3, 3.2, 3.6, '#9a2a3a'); for (let k = 0; k < 3; k++) stroke2(10.6, -5.6 + w, 12 + k * .6, -7.4 + w + k * 1.3, 13.4 + k * .4, -8.2 + w + k * 1.9, .9, .3, '#efe6d3') },
    }, t, mv);
  },
  // 女娲：人身蛇尾，手托五色石
  nvwa(t, mv) {
    heroBase({
      c1: '#4f9a78', c2: '#1f4a3a', belt: '#d9a514', noleg: 1, wide: .6, hair: '#141018',
      back(t) { const w = Math.sin(t * (mv ? 12 : 4)) * 2.4; brushP(cPts(0, 6, 6, 14 + w * .3, -8, 14 - w * .4, -14, 8 + w, 14), W_TAPER(6.6, 1.2), lgrad(0, 6, -13, 9, [[0, '#2a6a4a'], [1, '#12301f']])); for (let i = 0; i < 5; i++) dot(-1 - i * 2.4, 13 - (i > 2 ? (i - 2) * 1.4 : 0), .8, 'rgba(217,165,20,.75)'); brushP(cPts(-3, -13, -9, -8, -8, 0, -10, 6, 10), W_TAPER(4.6, 1), '#141018') },
      head() { c.strokeStyle = GOLD; c.lineWidth = .9; c.beginPath(); c.arc(0, -12, 5.8, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); dot(0, -17.6, 1.3, '#c8452d') },
      arms(t) { const w = Math.sin(t * 2.4) * 1.2; stroke2(-4, -3.6, -7.6, -1, -8.6, 3, 2.8, 2.2, '#4f9a78'); stroke2(4, -3.6, 8, -5, 9.6, -9 + w, 2.8, 2.2, '#4f9a78'); glow(10, -12 + w, 8, 'rgba(255,240,200,.4)'); for (const [dx, dy, col] of [[0, 0, '#c8452d'], [-1.8, -1.4, '#d9a514'], [1.8, -1.2, '#3f8f6b'], [-.8, -3, '#2f6f8f'], [1.2, -3, '#f4ecd9']]) dot(10 + dx, -11 + dy + w, 1.3, col) },
    }, t, mv);
  },
  // 蓐收：白毛虎耳，执钺
  rushou(t, mv) {
    heroBase({
      c1: '#f4f0e4', c2: '#b8ae98', belt: GOLD, leg: '#8a7a5a', hair: '#f4f0e4', skin: '#efdcc0',
      back(t) { const w = Math.sin(t * 3); brushP(cPts(-3, -13, -8, -9, -8 + w, -2, -10 + w, 4, 10), W_TAPER(4.4, 1), '#e8e2d0') },
      body() { c.strokeStyle = 'rgba(195,154,58,.9)'; c.lineWidth = .8; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-4 + i * 4, 4.6); c.lineTo(-4 + i * 4, 8.4); c.stroke() } },
      head() { poly([-5, -14.6, -5.6, -18.8, -2, -16.2], '#e8e2d0'); poly([5, -14.6, 5.6, -18.8, 2, -16.2], '#e8e2d0'); c.strokeStyle = '#141010'; c.lineWidth = .6; c.beginPath(); c.moveTo(-1.4, -15.9); c.lineTo(1.4, -15.9); c.moveTo(-1, -14.7); c.lineTo(1, -14.7); c.stroke() },
      arms(t, run) { stroke2(-4, -3.6, -7, 0, -7.5, 4 - run, 3, 2.2, '#f4f0e4'); stroke2(3, -3.6, 7, -2, 9, 1, 3, 2.2, '#f4f0e4'); c.strokeStyle = '#6a4a2c'; c.lineWidth = 1.7; c.beginPath(); c.moveTo(9.6, -15); c.lineTo(8.6, 12); c.stroke(); c.fillStyle = '#e8c860'; c.beginPath(); c.moveTo(9.4, -14); c.quadraticCurveTo(17.5, -15.5, 16.4, -7.6); c.quadraticCurveTo(12.6, -9.4, 9.2, -8.4); c.closePath(); c.fill(); c.strokeStyle = '#8a6a18'; c.lineWidth = .7; c.beginPath(); c.moveTo(10.4, -12.6); c.quadraticCurveTo(15, -13, 15, -9); c.stroke() },
    }, t, mv);
  },
});

Object.assign(WART, {
  // —— 冰 ——
  bingyi(t) { glow(8, -4, 15, 'rgba(160,210,240,.35)'); mSnake({ d: '#3a6a8a', m: '#bfe0ee', hc: '#4a7a9a', horn: '#f4faff', whisker: '#f4faff', mane: '#eaf6ff', L: 34, w: 6.5, rise: 7, pat: 'rgba(255,255,255,.75)', notongue: 1 }, t * .5) },
  xuanniao(t) { mBird({ d: '#10141c', m: '#2a3a50', belly: '#dfeaf2', bk: '#8ac4e0', tn: 2, tl: 16, tsp: .5, tw: 3, wtip: '#8ac4e0', wc2: '#1a2434', fs: 13 }, t) },
  tianwu(t) { mQuad({ d: '#2f5a7a', m: '#d9c060', stripe: 'rgba(16,24,40,.75)', tail: 'bushy', tn: 4, tc: '#3f7a9a', ttip: '#eaf6ff', tw: 3.6, fang: 1, hot: 1, belly: 'rgba(240,230,170,.6)', earc: '#2f5a7a' }, t); for (const [x, y] of [[4.6, -9.6], [7.6, -11.6]]) { dot(x, y, 2.4, '#2f5a7a'); dot(x + .9, y - .3, .6, '#ffd24a') } },
  xuanming(t) { cloudPuff(21, '#dfeaf2', '#9ab8cc'); c.strokeStyle = '#f4fbff'; c.lineWidth = 1; for (const [x, y, r] of [[-8, 11, 3.4], [2, 14, 4.2], [10, 10, 3]]) for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3 + .3; c.beginPath(); c.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.stroke() } mEye(-4, -4, 2.8, 1.6, 0, 0); mEye(4, -4, 2.8, 1.6, 0, 0) },
  // —— 土 ——
  zheng(t) { mQuad({ d: '#8a2a18', m: '#c8452d', spot: '#141010', tail: 'bushy', tn: 5, tc: '#c8452d', ttip: '#f0c060', tw: 3, horn: 1, hornc: '#efe6d3', fang: 1, hot: 1, earc: '#8a2a18' }, t) },
  luwu(t) { mQuad({ d: '#b8742a', m: '#e8b860', stripe: 'rgba(20,16,12,.8)', tail: 'bushy', tn: 9, tc: '#c8862a', ttip: '#f4ecd9', tw: 2.6, tl: 15, fang: 1, hot: 1, earc: '#b8742a', L: 12, H: 6.6 }, t) },
  kaiming(t) { mQuad({ d: '#e8e0cc', m: '#b8a888', stripe: 'rgba(40,30,20,.6)', tail: 'whip', tc: '#b8a888', ttip: '#d9a514', fang: 1, hot: 1, earc: '#e8e0cc', L: 12, H: 6.6, mane: '#d9a514' }, t); for (const [x, y, r] of [[3.4, -10.6, 2.5], [6.6, -12.4, 2.5], [10, -12.2, 2.3]]) { dot(x, y, r, '#e8e0cc'); dot(x + .9, y - .2, .6, '#c8452d') } },
  xuanwu(t) { mTurtle({ sh: '#2a4a44', hot: 1 }, t); brushP(cPts(-10, -2, -4, -13, 6, -12, 10, -3, 12), W_TAPER(2.6, 1.4), '#1c2a24'); dot(10.6, -2.4, 1.8, '#1c2a24'); dot(11.2, -2.8, .5, '#ffd24a') },
  // —— 异兽 ——
  dangkang(t) { mQuad({ head: 'pig', d: '#4a5a3a', m: '#8a9a5a', muz: '#b08a6a', earc: '#4a5a3a', tail: 'whip', tc: '#4a5a3a', quill: '#2a3420', L: 11, H: 7, lg: 6, lw: 3.6, belly: 'rgba(217,165,20,.45)' }, t) },
  chenghuang(t) { mQuad({ head: 'fox', d: '#c8922a', m: '#f0d080', muz: '#f4ecd9', earc: '#c8922a', tail: 'bushy', tc: '#d9a514', ttip: '#f4ecd9', fin: '#efe6d3', lg: 9, L: 11 }, t) },
  zouwu(t) { mQuad({ d: '#e8e0cc', m: '#c8b890', stripe: 'rgba(20,16,12,.8)', tail: 'bushy', tn: 1, tl: 26, tw: 4.4, tc: '#c8452d', ttip: '#3f8f6b', fang: 1, earc: '#e8e0cc', L: 12, H: 6, lg: 9, belly: 'rgba(63,154,152,.45)', spot: '#d9a514' }, t) },
  baize(t) { glow(0, 0, 18, 'rgba(255,250,235,.3)'); mQuad({ head: 'goat', d: '#f8f4ea', m: '#d8d0bc', hd: '#f8f4ea', beard: '#e8e0cc', horn: 2, hornc: '#d9a514', mane: '#e8e0cc', tail: 'bushy', tc: '#f8f4ea', ttip: '#d9a514', lg: 8.5, hoof: '#8a6a18' }, t); mEye(-3, -1, 2.2, 1.3, 0, 1); mEye(2.6, -2.4, 1.8, 1.1, 0, 1) },
});

/* 灵物图标：十二种形状，各自上色 */
const IART = {
  grass(col) { for (let i = 0; i < 5; i++) brushP(qPts(0, 10, (i - 2) * 3, 0, (i - 2) * 5.5, -9 + Math.abs(i - 2) * 2, 8), W_LEAF(3), i % 2 ? col : shade(col)); dot(0, -9, 1.8, '#f4ecd9') },
  fruit(col) { stroke2(-8, 7, -2, 2, 6, -7, 2, .8, '#3a2a1c'); for (const [x, y, r] of [[-3, 4, 4.6], [4, 0, 3.8]]) { dot(x, y, r, col); dot(x - 1.2, y - 1.2, r * .3, 'rgba(255,255,255,.6)') } brushP(qPts(0, -2, -4, -7, -1, -10, 6), W_LEAF(3.4), '#3f8f4a') },
  stone(col) { poly([-8, 3, -5, -6, 2, -8, 8, -3, 7, 5, -2, 8], col); poly([-5, -6, 2, -8, 0, -1, -6, 1], 'rgba(255,255,255,.28)'); c.strokeStyle = 'rgba(20,16,12,.55)'; c.lineWidth = .8; c.beginPath(); c.moveTo(-8, 3); c.lineTo(-5, -6); c.lineTo(2, -8); c.lineTo(8, -3); c.lineTo(7, 5); c.lineTo(-2, 8); c.closePath(); c.stroke() },
  orb(col) { orbIcon(col) },
  shell(col) { c.fillStyle = lgrad(0, -8, 0, 6, [[0, col], [1, '#141a16']]); c.beginPath(); c.moveTo(-10, 5); c.bezierCurveTo(-10, -9, 10, -9, 10, 5); c.closePath(); c.fill(); c.strokeStyle = 'rgba(244,236,214,.6)'; c.lineWidth = .8; c.beginPath(); c.moveTo(-5, 4.4); c.lineTo(-3, -4); c.lineTo(3, -4); c.lineTo(5, 4.4); c.moveTo(-3, -4); c.lineTo(-6.6, -2); c.moveTo(3, -4); c.lineTo(6.6, -2); c.moveTo(0, -4); c.lineTo(0, 4.6); c.stroke() },
  feather(col) { brushP(cPts(-8, 9, -4, 0, 2, -6, 9, -10, 12), W_LEAF(8), lgrad(-8, 9, 9, -10, [[0, '#2a2420'], [.5, col], [1, '#fff8e8']])); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = .8; c.beginPath(); c.moveTo(-8, 9); c.quadraticCurveTo(0, -2, 9, -10); c.stroke() },
  tree(col) { stroke2(0, 11, 0, 0, 0, -6, 3.6, 2.2, '#3a2a1c'); stroke2(0, -1, -5, -4, -7, -7, 1.8, .8, '#3a2a1c'); stroke2(0, -3, 5, -6, 7, -8, 1.8, .8, '#3a2a1c'); for (let i = 0; i < 7; i++) { const a = -Math.PI + i * Math.PI / 6; dot(Math.cos(a) * 7, -7 + Math.sin(a) * 4.6, 3.2, i % 2 ? col : shade(col)) } },
  hide(col) { c.fillStyle = col; c.beginPath(); c.moveTo(-9, -7); c.quadraticCurveTo(-4, -4, 0, -8); c.quadraticCurveTo(4, -4, 9, -7); c.quadraticCurveTo(6, 0, 10, 7); c.quadraticCurveTo(4, 5, 0, 9); c.quadraticCurveTo(-4, 5, -10, 7); c.quadraticCurveTo(-6, 0, -9, -7); c.fill(); c.strokeStyle = 'rgba(20,16,12,.5)'; c.lineWidth = .7; c.stroke(); for (const [x, y] of [[-3, -2], [3, 0], [-1, 4], [4, -4]]) dot(x, y, 1.1, 'rgba(20,16,12,.45)') },
  fang(col) { c.fillStyle = lgrad(0, -10, 0, 10, [[0, col], [1, '#8a7a5a']]); c.beginPath(); c.moveTo(-5, -9); c.quadraticCurveTo(6, -8, 5, 0); c.quadraticCurveTo(4, 7, -3, 10); c.quadraticCurveTo(1, 2, -5, -9); c.fill(); c.strokeStyle = 'rgba(20,16,12,.5)'; c.lineWidth = .7; c.stroke() },
  jade(col) { c.fillStyle = rgrad(-3, -3, 1, 11, [[0, '#ffffff'], [.6, col], [1, shade(col)]]); c.beginPath(); c.arc(0, 0, 10, 0, TAU); c.arc(0, 0, 3.4, 0, TAU, true); c.fill(); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = .8; c.beginPath(); c.arc(0, 0, 7, -2.6, -.6); c.stroke() },
  drum(col) { ell(0, 5, 9, 3.4, '#3a1810'); c.fillStyle = col; c.fillRect(-9, -4, 18, 9); ell(0, -4, 9, 3.4, '#e8d8b0'); c.strokeStyle = GOLD; c.lineWidth = .8; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-8 + i * 4, -2); c.lineTo(-6 + i * 4, 6); c.stroke() } stroke2(4, -10, 7, -7, 9, -4, 1.4, 1, '#6a4a2c'); dot(4, -10, 1.6, '#c8452d') },
  bird(col) { c.save(); c.scale(.95, .95); c.translate(-3, 2); mBird({ d: col, m: shade(col), belly: '#efe6d3', bk: '#c8452d', tl: 10, fs: 10 }, .3); c.restore() },
};
/* 十六项属性的小图标（集市、升级用） */
const SART = {
  mhp() { c.fillStyle = '#c8452d'; c.beginPath(); c.moveTo(0, 8); c.bezierCurveTo(-12, 1, -6, -9, 0, -3); c.bezierCurveTo(6, -9, 12, 1, 0, 8); c.fill() },
  regen() { IART.grass('#4f8f4a') },
  leech() { IART.fang('#e0607a') },
  dmg() { poly([-2, -10, 3, -10, 1, -2, 6, -2, -3, 10, -1, 1, -6, 1], '#c8452d') },
  wu() { c.strokeStyle = '#3a2a1c'; c.lineWidth = 2; c.beginPath(); c.moveTo(-7, 8); c.lineTo(5, -6); c.stroke(); c.fillStyle = '#b9c0c0'; c.beginPath(); c.moveTo(2, -3); c.quadraticCurveTo(11, -3, 9, -11); c.quadraticCurveTo(5, -9, 2, -3); c.fill() },
  she() { c.strokeStyle = '#8a5a2c'; c.lineWidth = 1.8; c.beginPath(); c.arc(-3, 0, 9, -1.2, 1.2); c.stroke(); c.strokeStyle = '#3a2a1c'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-6, 0); c.lineTo(8, 0); c.stroke(); poly([7, -2.6, 11, 0, 7, 2.6], '#b9c0c0') },
  fa() { glow(0, 0, 11, 'rgba(74,111,192,.4)'); dot(0, 0, 6, '#4a6fc0'); c.strokeStyle = '#eaf2ff'; c.lineWidth = 1.2; c.beginPath(); c.arc(0, 0, 8.6, 0, TAU); c.stroke(); dot(-1.6, -1.6, 1.6, '#eaf2ff') },
  yu() { c.fillStyle = '#d9a514'; c.beginPath(); c.moveTo(-6, 5); c.quadraticCurveTo(-7, -7, 0, -8); c.quadraticCurveTo(7, -7, 6, 5); c.closePath(); c.fill(); dot(0, 7, 2, '#8a6a18'); c.strokeStyle = '#8a6a18'; c.lineWidth = 1; c.beginPath(); c.moveTo(-7, 5); c.lineTo(7, 5); c.stroke() },
  aspd() { for (let i = 0; i < 3; i++) poly([-9 + i * 5, -6, -3 + i * 5, 0, -9 + i * 5, 6, -6 + i * 5, 0], i === 2 ? '#3f9a98' : 'rgba(63,154,152,.55)') },
  crit() { for (let i = 0; i < 8; i++) { const a = i * TAU / 8; poly([Math.cos(a - .2) * 3, Math.sin(a - .2) * 3, Math.cos(a) * (i % 2 ? 7 : 10.5), Math.sin(a) * (i % 2 ? 7 : 10.5), Math.cos(a + .2) * 3, Math.sin(a + .2) * 3], '#d9a514') } dot(0, 0, 3.4, '#ffe9a8') },
  range() { c.strokeStyle = '#3f8f6b'; c.lineWidth = 1.4; for (const r of [4, 7.5, 11]) { c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke() } dot(0, 0, 1.6, '#3f8f6b') },
  armor() { c.fillStyle = '#5a6a7a'; c.beginPath(); c.moveTo(0, -10); c.lineTo(8, -6); c.quadraticCurveTo(8, 5, 0, 10); c.quadraticCurveTo(-8, 5, -8, -6); c.closePath(); c.fill(); c.strokeStyle = '#cdd6de'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, -7); c.lineTo(0, 7); c.stroke() },
  dodge() { IART.feather('#3f9a98') },
  spd() { c.fillStyle = '#8a5a2c'; c.beginPath(); c.moveTo(-8, 6); c.lineTo(-6, -6); c.lineTo(-1, -6); c.lineTo(0, 0); c.quadraticCurveTo(8, 1, 9, 6); c.closePath(); c.fill(); c.strokeStyle = '#3a2a1c'; c.lineWidth = 1; c.beginPath(); c.moveTo(-9, 7.4); c.lineTo(10, 7.4); c.stroke() },
  luck() { for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + .78; ell(Math.cos(a) * 4.6, Math.sin(a) * 4.6, 4.4, 3.4, '#3f8f4a', a) } stroke2(0, 0, 3, 6, 5, 10, 1.4, .8, '#2a5a2a') },
  harvest() { poly([0, -9, 6, 0, 0, 9, -6, 0], '#2f8f8a'); poly([0, -9, 6, 0, 0, 0], '#bff0e6') },
};

/* 十二件本命兵器的小图标 */
const SGART = {
  houyi() { c.strokeStyle = '#8a5a2c'; c.lineWidth = 2.2; c.lineCap = 'round'; c.beginPath(); c.arc(-4, 0, 10, -1.15, 1.15); c.stroke(); c.strokeStyle = 'rgba(60,40,30,.8)'; c.lineWidth = .7; c.beginPath(); c.moveTo(.2, -9.2); c.lineTo(-3, 0); c.lineTo(.2, 9.2); c.stroke(); c.strokeStyle = '#3a2a1c'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(-6, 0); c.lineTo(9, 0); c.stroke(); poly([8, -2.6, 12.5, 0, 8, 2.6], '#b3392b') },
  xingtian() { ell(-4, 3, 6, 7.4, '#3a1810'); c.strokeStyle = GOLD; c.lineWidth = 1; c.beginPath(); c.ellipse(-4, 3, 4.4, 5.8, 0, 0, TAU); c.stroke(); dot(-4, 3, 1.5, RED); c.strokeStyle = '#6a4a2c'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(1, 10); c.lineTo(7, -8); c.stroke(); c.fillStyle = '#b9c0c0'; c.beginPath(); c.moveTo(4.4, -5); c.quadraticCurveTo(14, -7, 12, -13.5); c.quadraticCurveTo(7.4, -11.5, 5.6, -8.4); c.closePath(); c.fill() },
  kuafu() { c.save(); c.translate(2, -4); sunDisc(5.6); c.restore(); for (const [x, y] of [[-6, 6], [3, 9]]) { ell(x, y, 2.8, 4, '#7a2a18', .3); for (let k = 0; k < 3; k++) dot(x - 2.4 + k * 2.2, y - 5.2, .9, '#7a2a18') } },
  shennong() { brushP(cPts(-9, 8, -2, -9, 6, 6, 11, -8, 14), W_TAPER(2.6, .6), '#a8402d'); stroke2(-9, 8, -10, 10, -11, 12, 3.2, 2.6, '#6a4a2c'); for (const [x, y] of [[1, -3], [8, 1]]) brushP(qPts(x, y, x + 2, y - 4, x + 5, y - 5, 5), W_LEAF(2.8), '#4f8f4a') },
  nvba() { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; tuft(Math.cos(a) * 7.6, Math.sin(a) * 7.6, a, 5, 2.4, '#e0752d', .2) } sunDisc(6.4) },
  jingwei() { c.save(); c.translate(-3, -3); c.scale(.6, .6); mBird({ d: '#1c1915', m: '#3a2e26', bk: '#efe6d3', belly: '#efe6d3', crest: '#efe6d3', fs: 14 }, .2); c.restore(); poly([2, 8, 4, 4.4, 8, 4, 10.4, 8, 7, 11.4, 3, 11], '#5a4a3a'); poly([4, 4.4, 8, 4, 6, 7.4], '#8a7a66') },
  dayu() { c.strokeStyle = '#6a4a2c'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(-8, -10); c.lineTo(1, 5); c.stroke(); poly([-2, 4, 4, 2, 6, 10, 1, 11.4], '#b9c0c0'); for (let k = 0; k < 2; k++) brushP(qPts(-1 + k * 4, -6 + k * 5, 6 + k * 3, -10 + k * 5, 12, -3 + k * 5, 6), W_LEAF(2.8), k ? 'rgba(60,120,170,.85)' : '#8ac4e0') },
  change() { glow(0, 0, 13, 'rgba(210,230,255,.6)'); c.fillStyle = '#eef4fb'; c.beginPath(); c.arc(0, 0, 9.4, .7, 5.6); c.arc(4.4, 0, 7.6, 5.05, 1.24, true); c.closePath(); c.fill(); c.strokeStyle = '#9ab8d8'; c.lineWidth = .8; c.stroke(); dot(8, -7, 1, '#ffffff'); dot(9.5, 5, .7, '#ffffff') },
  huangdi() { glow(3, -5, 8, 'rgba(240,210,120,.35)'); c.save(); c.rotate(.75); poly([-1.9, 6, -1.5, -10, 0, -13.4, 1.5, -10, 1.9, 6], '#dfe6e6'); poly([-1.9, 6, -1.5, -10, 0, -13.4, 0, 6], '#ffffff'); c.fillStyle = GOLD; c.fillRect(-5, 6, 10, 2.2); c.fillStyle = '#7a1a14'; c.fillRect(-1.4, 8.2, 2.8, 5); c.restore() },
  xiwangmu() { for (let k = 0; k < 3; k++) brushP(qPts(-9 + k * 5.4, -9, -5 + k * 5.4, 0, -6 + k * 5.4, 9.5, 7), W_LEAF(3.4), k === 1 ? '#c8452d' : '#7a1a14') },
  nvwa() { [[0, -6.4], [-6.2, -1.4], [6.2, -1.4], [-3.8, 6], [3.8, 6]].forEach(([x, y], i) => { dot(x, y, 3.7, STONE5[i]); c.strokeStyle = 'rgba(20,16,12,.45)'; c.lineWidth = .6; c.beginPath(); c.arc(x, y, 3.7, 0, TAU); c.stroke(); dot(x - 1, y - 1, 1.1, 'rgba(255,255,255,.5)') }) },
  rushou() { c.strokeStyle = '#6a4a2c'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(-6, 11); c.lineTo(2, -10); c.stroke(); c.fillStyle = '#e8c860'; c.beginPath(); c.moveTo(0, -8.4); c.quadraticCurveTo(13.4, -12.4, 12, 2.4); c.quadraticCurveTo(6, -3, 1.6, -3); c.closePath(); c.fill(); c.strokeStyle = '#8a6a18'; c.lineWidth = .9; c.stroke() },
};

/* ================= 2.3 的画像：五座新山的妖物和凶兽，炼狱的尸毒染色 ================= */
/* —— 几副新骨架 —— */
// 多首的鸟：先画一只鸟，再在脖子上多长几个头（鵸䳜三首、鯈鱼四首、鸓两首）
function mMulti(p, t) {
  mBird(p, t); const D = p.hc || p.d || INK, fl = p.fly === 0 ? 0 : Math.sin(t * (p.fs || 14)) * -1.2, hs = p.heads || [[4.5, -10.5], [11.5, -1]];
  c.save(); c.translate(0, fl);
  for (const [x, y] of hs) { stroke2(5, -3, (5 + x) / 2, (y - 3) / 2 - 1, x, y, 2.6, 2, p.d || INK); dot(x, y, 3.1, D); if (wildInk) wildBirdHead(x,y,3.1); c.fillStyle = p.bk || '#d9a514'; c.beginPath(); c.moveTo(x + 2.4, y - 1.3); c.lineTo(x + 6.2, y + .2); c.lineTo(x + 2.4, y + 1.4); c.fill(); if (wildInk) wildBill(x+2.4,y); mEye(x + .7, y - .6, 1.6, 1.1, 0, p.hot, false) }
  c.restore();
}
// 前后都有头（并封）
function mTwin(p, t) {
  mQuad(p, t); const L = p.L || 11, H = p.H || 6, run = p.still ? 0 : Math.sin(t * 10);
  c.save(); c.translate(0, -Math.abs(run) * .8); c.scale(-1, 1); c.translate(L * .88, -H * .55); qHead(p, t); c.restore();
}
// 蟹
function mCrab(p, t) {
  const D = p.d || '#5a1a14', M = p.m || '#b3392b', w = Math.sin(t * 9), op = .25 + Math.abs(Math.sin(t * 3)) * .5; c.lineCap = 'round';
  for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const x = s * (5 + k * 2.4), ph = Math.sin(t * 9 + k * 1.6 + (s > 0 ? 1.5 : 0)) * 1.8; stroke2(x, 2, x + s * (5 + k), -1 + ph, x + s * (8 + k * 1.6), 8 + ph * .5, 2.2, 1, D); if (wildInk) wildHair(.59); }
  for (const s of [-1, 1]) { c.save(); c.translate(s * 11, -6 + w * .6); c.scale(s, 1); stroke2(-4, 5, -1, 1, 2, -1, 3, 2.6, D); if (wildInk) wildHair(.71); c.rotate(-.5); ell(6, -2, 6.4, 4.2, M); if (wildInk) wildClaw(); c.fillStyle = D; c.beginPath(); c.moveTo(8, -4.6); c.lineTo(15.5, -5 - op * 3.5); c.lineTo(11, -1.6); c.fill(); if (wildInk) wildHair(.81); c.beginPath(); c.moveTo(8, .6); c.lineTo(15, 1.6 + op * 2.5); c.lineTo(10, -1.4); c.fill(); if (wildInk) wildHair(.81); c.restore() }
  c.fillStyle = lgrad(0, -7, 0, 7, [[0, M], [1, D]]); c.beginPath(); c.moveTo(-12, 0); c.bezierCurveTo(-12, -9, 12, -9, 12, 0); c.bezierCurveTo(10, 7.5, -10, 7.5, -12, 0); c.fill(); if (wildInk) wildCrab();
  c.strokeStyle = 'rgba(250,220,180,.45)'; c.lineWidth = .8; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(-5 + i * 5, -1, 3.4, 3.6, 5.8); c.stroke() }
  for (const s of [-1, 1]) { stroke2(s * 3, -6, s * 3.4, -9, s * 3.8, -11, 1.2, 1, D); dot(s * 3.8, -11.6, 1.7, '#f4ecd9'); if (wildInk) wildHair(.74); dot(s * 3.8, -11.6, .9, p.hot ? RED : '#0a0806') }
}

/* —— 妖物：每只用哪副骨架、换什么零件 —— */
Object.assign(MART, {
  // 昆仑
  tiangou: [mQuad, { head: 'cat', d: '#3a2c20', m: '#8a6a44', hd: '#f4ecd9', earc: '#f4ecd9', tail: 'whip', L: 10, H: 5, spot: 'rgba(10,8,6,.6)', fang: 1 }],
  shengyu: [mBird, { d: '#8a1f18', m: '#d9483a', belly: '#e9a07a', bk: '#d9a514', tl: 13, tn: 4, tc: '#b3392b', fs: 18, crest: '#d9a514' }, .8],
  huan: [mQuad, { head: 'cat', d: '#4a3a2c', m: '#9a7a5a', tail: 'bushy', tn: 3, tl: 12, tw: 4, tc: '#4a3a2c', ttip: '#efe6d3', L: 9.5, H: 5, hot: 1, muz: '#efe6d3' }],
  jufu: [mApe, { d: '#3a2a1c', m: '#7a5a3a', pat: 'rgba(239,230,211,.75)', face: '#b08a66', earc: '#3a2a1c', foot: '#3a2a1c' }],
  qitu: [mMulti, { d: '#16141a', m: '#3a3644', bk: '#d9a514', tl: 12, tn: 6, tsp: .16, tc: '#16141a', wtip: '#5a5670', fs: 16, hot: 1 }, .85],
  aoye: [mQuad, { head: 'ox', d: '#b8b0a0', m: '#f4ecd9', hd: '#e8e0d0', horn: 4, hornc: '#3a2a1c', quill: '#efe6d3', tail: 'whip', tc: '#8a8474', L: 12.5, H: 7.4, lw: 4, lg: 6.5, muz: '#8a6a5c', hot: 1 }],
  // 大泽
  huashe: [mQuad, { head: 'dog', d: '#3a3a2a', m: '#7a7a4a', wing: '#4a4a34', wtip: '#aab090', tail: 'snake', tc: '#3a4a2a', L: 10.5, H: 5.4, fang: 1, muz: '#5a5a3a' }],
  jiegou: [mBird, { d: '#3a4a3a', m: '#7a8a6a', belly: '#b0b890', bk: '#d9a514', bl: 2, tl: 13, tn: 1, tw: 1.5, tc: '#5a4a40', fs: 18 }, .78],
  geyu: [mFish, { d: '#8a5a14', m: '#d9a53a', legs: 1, fin: '#8a5a14', scale: 'rgba(250,230,170,.5)', hop: 1 }],
  yu: [mQuad, { head: 'fox', d: '#4a4034', m: '#8a7a5a', tail: 'short', lg: 4, L: 8, H: 4.6, muz: '#d9c9a0', hs: 1.05 }, .85],
  suanyu: [mSnake, { d: '#4a2a3a', m: '#8a5a6a', wing: [3, 5, 8, 10], wc: '#5a3a4a', wtip: '#d0a0b0', legs: 1, L: 24, w: 4.6, pat: 'rgba(240,220,120,.6)', hot: 1 }],
  bingfeng: [mTwin, { head: 'pig', d: '#141010', m: '#3a302c', L: 12, H: 7.2, lw: 4, lg: 6, muz: '#6a4a40', hot: 1 }],
  // 令丘
  yiji: [mQuad, { head: 'dog', d: '#4a2a1c', m: '#9a5a3a', muz: '#c8452d', tail: 'bushy', tl: 10, tc: '#f4ecd9', hot: 1, L: 10.5, H: 5.4, fang: 1 }],
  bibi: [mQuad, { head: 'fox', d: '#8a3a18', m: '#d9703a', wing: '#b05a2a', wtip: '#f4d9a0', tail: 'bushy', tc: '#d9703a', ttip: '#efe6d3', muz: '#efe6d3', L: 9.5, H: 4.8, lg: 6 }, .9],
  shangao: [mQuad, { head: 'pig', d: '#8a1f14', m: '#d9482d', tail: 'whip', tc: '#8a1f14', L: 11.5, H: 7, lw: 3.8, lg: 6, muz: '#e9a084', hot: 1 }],
  chishu: [mBird, { d: '#5a4a40', m: '#8a7a6a', fly: 0, bk: '#d9a514', crest: '#c8452d', tl: 9, tn: 3, tc: '#6a5a4a', pat: 'rgba(40,30,24,.6)', lc: '#c88a2d', hot: 1 }, .85],
  yonghe: [mApe, { d: '#8a6a14', m: '#d9b53a', hd: '#d9b53a', face: '#c8452d', earc: '#8a6a14', hot: 1, fang: 1, grin: 1, foot: '#5a4a14' }],
  // 幽都
  xuanshe: [mSnake, { d: '#141218', m: '#3a3440', L: 28, w: 5, pat: 'rgba(120,110,150,.5)', hot: 1 }],
  xuanhu: [mQuad, { head: 'fox', d: '#141218', m: '#3a3440', tail: 'bushy', tl: 15, tw: 7, tc: '#1c1a22', ttip: '#6a6478', L: 9, H: 4.6, lg: 6, hot: 1 }, .85],
  qique: [mBird, { d: '#3a3038', m: '#6a5a66', hc: '#f4ecd9', fly: 0, bk: '#c8452d', hook: 1, tl: 9, tn: 3, lc: '#c88a2d', crest: '#b3392b', hot: 1 }],
  xuanbao: [mQuad, { head: 'cat', d: '#141218', m: '#3a3440', spot: 'rgba(110,100,140,.7)', tail: 'whip', L: 11, H: 5.2, fang: 1, hot: 1 }],
  heju: [mQuad, { head: 'dog', d: '#2a2a30', m: '#5a5a66', hd: '#b3392b', earc: '#b3392b', tail: 'bushy', tl: 10, tc: '#2a2a30', L: 10.5, H: 5.4, fang: 1, muz: '#7a2a20' }],
  xuanhuT: [mQuad, { head: 'cat', d: '#101014', m: '#34303c', stripe: 'rgba(130,120,160,.6)', tail: 'whip', L: 12.5, H: 7, lw: 4, lg: 7, fang: 1, hot: 1, mane: '#101014' }],
  // 北冥
  ranyi: [mFish, { d: '#2a4a3a', m: '#5a9a7a', legs: 1, fin: '#2a4a3a', scale: 'rgba(200,240,220,.4)', hot: 1 }],
  xixi: [mFish, { d: '#3a3a5a', m: '#8a8ab0', wing: '#5a5a8a', wtip: '#e0e0f4', fin: '#3a3a5a' }, .78],
  tiaoyu: [mMulti, { d: '#8a1f18', m: '#d9483a', fly: 0, bk: '#d9a514', tl: 10, tn: 3, tc: '#b3392b', lc: '#c88a2d', legs: 2, heads: [[3.5, -10.5], [12, -1], [12.5, -9.5]], hot: 1 }, .85],
  lingyu: [mFish, { d: '#3a5a6a', m: '#7ab0c0', legs: 1, fin: '#3a5a6a', scale: 'rgba(220,240,250,.45)', pearl: '#cfe0e0' }],
  shuima: [mQuad, { head: 'horse', d: '#2a4a5a', m: '#7ab0c0', hd: '#5a8a9a', stripe: 'rgba(240,250,250,.6)', tail: 'whip', tc: '#2a4a5a', ttip: '#2a4a5a', lg: 9, hoof: '#1c2a30', mane: '#e0f0f4' }],
  longgui: [mTurtle, { sh: '#2a5a6a', d: '#1c2a30', hot: 1 }],
});

/* —— 凶兽 —— */
// 把一副妖物骨架放大成凶兽：k 放大倍数，dy 往上提多少；p 可以是函数（按当下的动作换零件）
function big(fn, p, k = 2.7, dy = -3, id) {
  return (s, t) => {
    c.save(); c.scale((s.face || 1) * k, k); c.translate(0, dy);
    const body = typeof p === 'function' ? p(s) : p, tt = s.st === 'idle' ? t * .7 : t * 1.3;
    fn(body,tt);
    if (MYTH_INK) {
      if (fn===mBird || fn===mMulti) mythRaptor(Math.sin(tt * body.fs),id);
      else if (fn===mSnake) mythSerpent(tt,body,id);
      else if (fn===mQuad) mythQuad(tt,id);
      else if (fn===mCrab) mythCrab(tt);
    }
    c.restore();
  }
}
