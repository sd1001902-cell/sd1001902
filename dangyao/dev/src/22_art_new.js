/* ================= 新画像：妖物骨架（四足 / 猿 / 鸟 / 蛇 / 鱼 / 龟 / 虫 / 人形）+ 人物 + 契兽 + 灵物 + 掉落物 =================
   和上面的首领画像同一套笔触：墨色从背到腹由浓转淡，只点一点朱砂、金、石青；眼睛小而发光。
   所有画法都以 (0,0) 为身体中心、朝右。 */
function ell(x, y, rx, ry, col, rot = 0) { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill() }
function dot(x, y, r, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill() }
function poly(pts, col) { c.fillStyle = col; c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); c.fill() }
function mWing(x, y, fl, al, col, sc = 1, tip) { c.save(); c.translate(x, y); c.scale(sc, sc); c.globalAlpha *= al; const a = -2.15 + fl * .6; for (let j = 0; j < 5; j++) { const aa = a + j * .2, L = 14 - j * 2; brushP(qPts(0, 0, Math.cos(aa) * L * .5 - 1.5, Math.sin(aa) * L * .5, Math.cos(aa) * L, Math.sin(aa) * L, 7), W_PLUME(4.4), tip ? lgrad(0, 0, Math.cos(aa) * L, Math.sin(aa) * L, [[0, col], [1, tip]]) : col) } c.restore() }

/* —— 四足 —— */
function qHead(p, t) {
  const D = p.hd || p.d || INK, k = p.head || 'cat', A = p.a || RED, hot = p.hot;
  if (p.mane) for (let i = 0; i < 7; i++) { const a = -2.6 + i * .42; tuft(-2 + Math.cos(a) * 3, Math.sin(a) * 3.5, a, 4.5 + (i % 2) * 2, 2.6, p.mane, .15) }
  if (k === 'horse' || k === 'deer' || k === 'goat') { c.fillStyle = D; c.beginPath(); c.moveTo(-4, -3.6); c.quadraticCurveTo(3, -6.2, 8.6, -.5); c.quadraticCurveTo(9.4, 2.6, 6.4, 3.6); c.quadraticCurveTo(0, 5, -4.5, 2.6); c.fill(); tuft(-1.5, -4, -1.95, 5, 2.4, D, .1); tuft(.6, -4.6, -1.6, 4.4, 2, D, .1); dot(8.2, 1, .6, '#0a0806'); if (k === 'goat') tuft(5.5, 3.6, 1.7, 4.5, 1.8, p.beard || D, .2); mEye(2.6, -1.6, 2, 1.2, -.25, hot) }
  else if (k === 'ox') { c.fillStyle = D; c.beginPath(); c.moveTo(-4.5, -4); c.quadraticCurveTo(2, -6.5, 7, -2.5); c.quadraticCurveTo(9.5, 1, 7.5, 4.2); c.quadraticCurveTo(1, 6, -4.5, 3); c.fill(); ell(7.2, 2.4, 2.6, 2, p.muz || '#5a4a3c'); dot(7.6, 1.8, .5, '#0a0806'); dot(8.2, 3, .5, '#0a0806'); tuft(-2.4, -3.4, -2.6, 4.4, 2.6, p.earc || D, .1); mEye(2.6, -1.6, 2.2, 1.3, -.15, hot) }
  else if (k === 'pig') { ell(1.5, 0, 6, 5, D); ell(7, 1.4, 2.4, 2.2, p.muz || '#6a4a40'); dot(6.6, 1, .5, '#0a0806'); dot(7.8, 1.8, .5, '#0a0806'); poly([-2.5, -4, -4.5, -8.5, .5, -5], p.earc || D); c.fillStyle = '#efe6d3'; c.beginPath(); c.moveTo(4.6, 3); c.quadraticCurveTo(6.5, 1.5, 6.6, -1.6); c.quadraticCurveTo(5.4, 1, 3.6, 2.2); c.fill(); mEye(2.2, -1.6, 2, 1.2, -.1, hot) }
  else if (k === 'fox' || k === 'dog' || k === 'rat') { c.fillStyle = D; c.beginPath(); c.moveTo(-4.4, -3.4); c.quadraticCurveTo(1, -6, 5, -2.4); c.lineTo(k === 'rat' ? 9 : 10, 1.2); c.quadraticCurveTo(4, 5, -4, 3.6); c.fill(); if (p.muz) poly([5, -1.4, 10, 1.2, 5.4, 3], p.muz); dot(9.6, 1, .7, '#0a0806'); const ec = p.earc || D; if (k === 'rat') { dot(-1.6, -4.6, 2.6, ec); dot(1.6, -5, 2.2, ec) } else { poly([-3.6, -3.4, -3.4, -10, .2, -4.8], ec); poly([-.4, -4.4, 1.6, -10, 3.4, -4], ec) } mEye(2.4, -1.4, 2, 1.25, -.2, hot); if (p.fang) fangs([6, 7.8], 2.4, 1.8) }
  else { ell(1.4, 0, 5.6, 4.9, D); poly([-2.8, -3.4, -3, -8.4, .8, -4.6], p.earc || D); poly([.6, -4.4, 2.6, -8.6, 4.6, -3.4], p.earc || D); ell(5.4, 1.6, 2.2, 1.7, p.muz || '#3a2e26'); dot(6.8, .8, .6, '#0a0806'); mEye(2.6, -1.2, 2.2, 1.35, -.2, hot); if (p.fang) fangs([4.8, 6.4], 2.6, 2) }
  const hc = p.hornc || '#cdbb92', hn = p.horn || 0;
  if (hn === 1) stroke2(2, -4.6, 4, -9.5, 8.5, -11.5, 2.6, .3, hc);
  if (hn >= 2) { stroke2(-1, -4.6, -4, -9.5, -1.5, -13, 2.6, .3, hc); stroke2(1.6, -4.8, 2.5, -10, 6.5, -12, 2.6, .3, hc) }
  if (hn >= 4) { stroke2(-2.4, -4, -7.5, -6.5, -8.5, -11, 2.2, .3, hc); stroke2(3.4, -4.2, 7, -7.5, 10.5, -8.5, 2.2, .3, hc) }
  if (hn === -2) { stroke2(-1.5, -4, -5.5, -5.5, -7.5, -9.5, 3, .4, hc); stroke2(2.5, -4.4, 6, -6.5, 9.5, -9.5, 3, .4, hc) }
  if (p.antler) for (const s of [-1, 1]) { const bx = .5 + s * 1.6; stroke2(bx, -4.6, bx + s * 2, -9, bx + s * 4.5, -12.5, 1.8, .5, hc); stroke2(bx + s * 1.6, -8.4, bx + s * 4, -8.6, bx + s * 5.5, -10, 1.3, .4, hc) }
}
function mQuad(p, t) {
  const D = p.d || INK, M = p.m || '#3b322a', L = p.L || 11, H = p.H || 6, lg = p.lg || 8, run = p.still ? 0 : Math.sin(t * 10), sw = run * 3.4, lw = p.lw || 3.2; c.lineCap = 'round'; c.save(); c.translate(0, -Math.abs(run) * .8);
  const tx = -L + 1.5, ty = -H * .35, tc = p.tc || D, tn = p.tn || 1;
  if (p.tail === 'bushy') for (let i = 0; i < tn; i++) { const a = Math.PI + .55 - (i - (tn - 1) / 2) * .26 + Math.sin(t * 4 + i) * .08, l = p.tl || L * 1.25; brushP(qPts(tx, ty, tx + Math.cos(a) * l * .55, ty + Math.sin(a) * l * .55 - 3, tx + Math.cos(a - .5) * l, ty + Math.sin(a - .5) * l, 8), W_PLUME(p.tw || 5.5), p.ttip ? lgrad(tx, ty, tx - l, ty - l * .6, [[0, tc], [.75, tc], [1, p.ttip]]) : tc) }
  else if (p.tail === 'whip') { brushP(cPts(tx, ty, tx - 7, ty + 2, tx - 11, ty - 7 + sw * .5, tx - 8, ty - 13, 10), W_TAPER(2.6, .9), tc); if (p.ttip) for (let k = 0; k < 4; k++) tuft(tx - 8, ty - 13, -1.9 - k * .35, 4.5, 2, p.ttip) }
  else if (p.tail === 'snake') { brushP(cPts(tx, ty, tx - 8, ty - 9, tx - 13, ty + 3 + sw, tx - 17, ty - 6, 12), W_TAPER(3, 1.4), tc); dot(tx - 17.5, ty - 6.5, 1.6, tc) }
  else if (p.tail === 'horse') for (let k = 0; k < 4; k++) brushP(qPts(tx, ty, tx - 6 - k, ty + 3 + sw * .4, tx - 5 - k * 1.5, ty + 11 - k, 8), W_PLUME(2.6), tc);
  else tuft(tx, ty, 2.7, 4.5, 3, tc);
  const leg = (x, s, far) => { stroke2(x, H * .5, x + s * .5, H + lg * .45, x + s, H + lg, lw, lw * .55, far ? M : D); if (p.hoof) dot(x + s, H + lg, lw * .5, p.hoof) };
  leg(-L * .55, -sw, 1); leg(L * .52, sw, 1);
  c.fillStyle = lgrad(0, -H, 0, H, [[0, D], [1, M]]); c.beginPath(); c.moveTo(-L, -1); c.bezierCurveTo(-L, -H * 1.15, -L * .3, -H * 1.02, 0, -H); c.bezierCurveTo(L * .5, -H * 1.2, L, -H * .9, L, 0); c.bezierCurveTo(L, H * .9, L * .3, H, 0, H * .95); c.bezierCurveTo(-L * .5, H * 1.02, -L, H * .8, -L, -1); c.fill();
  if (p.belly) { c.fillStyle = p.belly; c.beginPath(); c.moveTo(-L * .7, H * .5); c.quadraticCurveTo(0, H * 1.1, L * .8, H * .4); c.quadraticCurveTo(0, H * .7, -L * .7, H * .5); c.fill() }
  if (p.stripe) for (let i = 0; i < 5; i++) { const x = -L * .78 + i * L * .37; brushP(qPts(x, -H * .98, x + 1.6, -H * .2, x - .4, H * .45, 6), W_LEAF(2, .9), p.stripe) }
  if (p.spot) for (let i = 0; i < 7; i++) dot(-L * .7 + (i * 7 % 11) / 11 * L * 1.4, -H * .5 + (i * 5 % 7) / 7 * H * .9, 1.1, p.spot);
  if (p.quill) for (let i = 0; i < 10; i++) { const u = i / 9, x = -L * .85 + u * L * 1.6; tuft(x, -H * .9, -2 + u * .55 + Math.sin(t * 6 + i) * .05, 5.5 + ((i * 5) % 3) * 2.2, 1.7, p.quill, .08); if (p.qtip) { const a = -2 + u * .55, l = 5.5 + ((i * 5) % 3) * 2.2; dot(x + Math.cos(a) * l, -H * .9 + Math.sin(a) * l, .8, p.qtip) } }
  if (p.fin) for (let i = 0; i < 4; i++) { const x = -L * .5 + i * L * .33; poly([x - 2, -H * .9, x + .5, -H * 1.9 - (i % 2), x + 2.6, -H * .9], p.fin) }
  leg(-L * .72, sw, 0); leg(L * .68, -sw, 0);
  if (p.wing) { const fl = Math.sin(t * 9); mWing(-1, -H * .8, fl, 1, p.wing, p.wsc || .95, p.wtip) }
  c.translate(L * .88, -H * .55 - (p.neck || 0)); if (p.hs) c.scale(p.hs, p.hs); qHead(p, t); c.restore();
}
/* —— 猿 —— */
function mApe(p, t) {
  const D = p.d || INK, M = p.m || '#3b322a', run = Math.sin(t * 9), sw = run * 3; c.lineCap = 'round'; c.save(); c.translate(0, -Math.abs(run) * .7);
  stroke2(-4, 4, -5 - sw * .4, 9, -4 - sw, 13, 3.8, 2.2, M); stroke2(-2, -6, -8, 0 - run, -8 - sw * .6, 9, 3, 2, M);
  c.fillStyle = lgrad(0, -11, 0, 8, [[0, D], [1, M]]); c.beginPath(); c.moveTo(-8, 5); c.bezierCurveTo(-11.5, -6, -4, -13.5, 3, -11.5); c.bezierCurveTo(9.5, -9.5, 9, 0, 6, 6); c.bezierCurveTo(2, 9.5, -5, 9.5, -8, 5); c.fill();
  if (p.pat) for (let i = 0; i < 5; i++) brushP(qPts(-6 + i * 2.6, -8 + (i % 2) * 2, -5 + i * 2.6, -3, -6.4 + i * 2.6, 2, 5), W_LEAF(1.4), p.pat);
  stroke2(3, 5, 4 + sw * .4, 9, 3 + sw, 13, 3.8, 2.2, D); if (p.foot) { dot(3 + sw, 13.4, 2, p.foot); dot(-4 - sw, 13.4, 2, p.foot) }
  stroke2(5, -5, 11, 1 + run, 9.5 + sw * .6, 10.5, 3.4, 2.4, D); dot(9.5 + sw * .6, 11, 1.9, D);
  ell(7, -10.5, 5.2, 4.8, p.hd || D); ell(8.8, -9.6, 3.1, 3, p.face || '#7a5e48'); const ec = p.earc || D; dot(3.2, -12.4, 2.3, ec); if (p.ear4) { dot(4.6, -15, 2, ec); dot(7.6, -15.6, 1.8, ec) } else dot(6, -15, 1.6, ec);
  mEye(8, -10.8, 1.9, 1.1, -.1, p.hot); mEye(10.6, -10.6, 1.5, 1, .1, p.hot); c.fillStyle = '#5a1410'; c.beginPath(); c.moveTo(7.4, -8); c.quadraticCurveTo(9.4, -6.4 + (p.grin ? 1.4 : 0), 11.4, -8); c.quadraticCurveTo(9.4, -7.4, 7.4, -8); c.fill(); if (p.fang) fangs([8.4, 10.4], -7.9, 1.6);
  c.restore();
}
/* —— 鸟 —— */
function mBird(p, t) {
  const D = p.d || INK, M = p.m || '#3b322a', fl = Math.sin(t * (p.fs || 14)), tn = p.tn || 3, tl = p.tl || 11; c.lineCap = 'round'; c.save(); c.translate(0, p.fly === 0 ? 0 : fl * -1.2);
  for (let i = 0; i < tn; i++) { const a = Math.PI + (i - (tn - 1) / 2) * (p.tsp || .22) + fl * .04 + (p.ta || 0); brushP(qPts(-5, 1, -5 + Math.cos(a) * tl * .55, 1 + Math.sin(a) * tl * .55 + 2, -5 + Math.cos(a) * tl, 1 + Math.sin(a) * tl + 1, 7), W_PLUME(p.tw || 3.6), p.tcs ? p.tcs[i % p.tcs.length] : (p.tc || D)) }
  mWing(-1, -2, fl, .65, p.wc2 || M, p.wsc || 1);
  if (p.fly === 0) for (let k = 0; k < (p.legs || 2); k++) { const x = -1 + k * 3 - (p.legs === 1 ? -1.5 : 0); stroke2(x, 4.5, x + .5, 8, x + 1, 11, 1.4, 1, p.lc || '#8a5a2c'); c.strokeStyle = p.lc || '#8a5a2c'; c.lineWidth = .8; c.beginPath(); c.moveTo(x - 1, 11.4); c.lineTo(x + 3, 11.4); c.stroke() }
  c.fillStyle = lgrad(0, -6, 0, 6, [[0, D], [1, M]]); c.beginPath(); c.moveTo(-6, 0); c.bezierCurveTo(-5, -6, 3, -7, 7, -3); c.bezierCurveTo(8, 2, 3, 6, -2, 5); c.bezierCurveTo(-5, 4, -6, 2, -6, 0); c.fill();
  if (p.belly) { c.fillStyle = p.belly; c.beginPath(); c.moveTo(-3, 3.6); c.quadraticCurveTo(2, 6.6, 6.6, 0); c.quadraticCurveTo(2, 3.6, -3, 3.6); c.fill() }
  if (p.pat) for (let i = 0; i < 3; i++) brushP(qPts(-3 + i * 2.6, -3.6, -2 + i * 2.6, -.5, -3.2 + i * 2.6, 2.4, 5), W_LEAF(1.2), p.pat);
  dot(8, -5, p.hr || 3.9, p.hc || D); if (p.hface) ell(9, -4.6, 2.6, 2.6, p.hface);
  if (p.bk !== 0) { c.fillStyle = p.bk || '#d9a514'; c.beginPath(); c.moveTo(11, -6.6); if (p.hook) { c.quadraticCurveTo(16.5, -6.5, 15.5, -2.6); c.lineTo(11, -3.6) } else { c.lineTo(15.5 + (p.bl || 0), -4.6); c.lineTo(11, -3.5) } c.fill() }
  if (p.crest) for (let k = 0; k < 3; k++) tuft(7.4 - k, -8, -1.9 - k * .28, 4 + k * 1.2, 1.7, p.crest, .15);
  if (p.horn) stroke2(8.4, -8.4, 9, -13, 12.5, -15.5, 2.4, .3, p.horn);
  if (p.antler) for (const s of [-1, 1]) { stroke2(8, -8.4, 8 + s * 2, -12, 8 + s * 4, -15, 1.5, .4, p.antler); stroke2(8 + s * 1.5, -11.4, 8 + s * 3.6, -11.2, 8 + s * 4.6, -12.4, 1.1, .3, p.antler) }
  mEye(8.8, -5.6, 1.9, 1.25, 0, p.hot, false);
  mWing(.5, -3, fl, 1, p.wc || D, p.wsc || 1, p.wtip); c.restore();
}
/* —— 蛇 —— */
function mSnake(p, t) {
  const D = p.d || INK, n = 18, L = p.L || 30, amp = p.amp || 3.5, pts = []; for (let i = 0; i <= n; i++) { const u = i / n; pts.push([L / 2 - u * L, Math.sin(t * 8 - u * 7) * amp * (.35 + u * .85) + (p.rise ? -p.rise * Math.pow(1 - u, 3) : 0)]) }
  c.lineCap = 'round'; const W = p.w || 5.5, hx = pts[0][0], hy = pts[0][1];
  if (p.wing) { const fl = Math.sin(t * 12); for (const i of p.wing) mWing(pts[i][0], pts[i][1] - 1, fl, 1, p.wc || '#4a3e34', p.wsc || .6, p.wtip) }
  if (p.legs) for (let i = 3; i < 13; i += 3) { const s = Math.sin(t * 10 + i) * 1.5; stroke2(pts[i][0], pts[i][1] + 1, pts[i][0] + s * .5, pts[i][1] + 4, pts[i][0] + s, pts[i][1] + 6.5, 1.6, .9, D) }
  brushP(pts, u => W * (u < .1 ? .8 + u * 2 : 1 - u * .82), lgrad(L / 2, 0, -L / 2, 0, [[0, D], [1, p.m || '#3b322a']]));
  if (p.pat) for (let i = 2; i < n - 2; i += 2) dot(pts[i][0], pts[i][1] + .6, W * .16 * (1 - i / n * .7), p.pat);
  if (p.mane) for (let i = 1; i < n - 3; i += 1) tuft(pts[i][0], pts[i][1] - W * .32, -1.9 + Math.sin(t * 5 + i) * .1, 3.2 + (i % 3), 1.4, p.mane, .1);
  c.fillStyle = p.hc || D; c.beginPath(); c.moveTo(hx - 3, hy - W * .62); c.quadraticCurveTo(hx + 4.5, hy - W * .85, hx + 7.5, hy - .5); c.quadraticCurveTo(hx + 4, hy + W * .65, hx - 3, hy + W * .55); c.fill();
  if (p.horn) { stroke2(hx + .5, hy - W * .6, hx - 1.5, hy - W * 1.2, hx - 4.5, hy - W * 1.6, 1.8, .3, p.horn); stroke2(hx + 2.5, hy - W * .6, hx + 1.5, hy - W * 1.3, hx - .5, hy - W * 1.9, 1.8, .3, p.horn) }
  if (p.whisker) { c.strokeStyle = p.whisker; c.lineWidth = .8; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(hx + 6, hy); c.quadraticCurveTo(hx + 10, hy + k * 2, hx + 12, hy + k * 5 + Math.sin(t * 4) * 1.5); c.stroke() } }
  mEye(hx + 1.8, hy - W * .25, 2, 1.25, -.1, p.hot); if (!p.notongue) { c.strokeStyle = RED; c.lineWidth = .8; c.beginPath(); c.moveTo(hx + 7, hy); c.lineTo(hx + 10, hy + .5); c.lineTo(hx + 12, hy - 1); c.moveTo(hx + 10, hy + .5); c.lineTo(hx + 12, hy + 2); c.stroke() }
}
/* —— 鱼 —— */
function mFish(p, t) {
  const D = p.d || '#5a1a14', M = p.m || '#c8452d', wv = Math.sin(t * 10), nb = p.bodies || 1; c.lineCap = 'round'; c.save(); c.translate(0, p.hop ? -Math.abs(Math.sin(t * 6.3)) * 5 : wv * .6);
  for (let i = 0; i < nb; i++) { c.save(); c.rotate((i - (nb - 1) / 2) * .2 + (nb > 1 ? Math.sin(t * 7 + i) * .05 : 0)); const bx = nb > 1 ? -2 : 0; brushP(qPts(bx - 8, 0, bx - 12, -2 + wv * 2, bx - 15, -5.5 + wv * 3, 6), W_PLUME(4.2), D); brushP(qPts(bx - 8, 0, bx - 12, 2 + wv * 2, bx - 15, 5.5 + wv * 3, 6), W_PLUME(4.2), D); c.fillStyle = lgrad(0, -5, 0, 5, [[0, D], [1, M]]); c.beginPath(); c.moveTo(bx - 9, 0); c.quadraticCurveTo(bx - 3, -6.4, 4, -4); c.lineTo(4, 4); c.quadraticCurveTo(bx - 3, 6, bx - 9, 0); c.fill(); c.restore() }
  c.fillStyle = lgrad(0, -6, 0, 6, [[0, D], [1, M]]); c.beginPath(); c.moveTo(-2, -5.4); c.quadraticCurveTo(7, -7, 10.5, -.5); c.quadraticCurveTo(7, 6.4, -2, 5.2); c.closePath(); c.fill();
  if (p.scale) { c.strokeStyle = p.scale; c.lineWidth = .7; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(-4 + i * 3.4, 0, 3, -1, 1); c.stroke() } }
  brushP(qPts(0, -5, -1, -9, -5, -9.5, 6), W_PLUME(3.4), p.fin || D);
  if (p.wing) { const fl = Math.sin(t * 13); mWing(0, -3, fl, 1, p.wing, .8, p.wtip) }
  if (p.legs) for (let k = 0; k < 3; k++) { const s = Math.sin(t * 10 + k * 2) * 1.5; stroke2(-4 + k * 4, 4.6, -4 + k * 4 + s * .5, 7, -4 + k * 4 + s, 9, 1.4, .8, D); if (p.pearl) dot(-4 + k * 4 + s, 9.6, 1.2, p.pearl) }
  if (p.face) { ell(7, -.6, 3, 3.4, p.face); } mEye(7, -1.6, 2, 1.3, 0, p.hot, false); c.fillStyle = '#5a1410'; c.beginPath(); c.moveTo(8.4, 2); c.quadraticCurveTo(10, 2.6, 10.4, 1); c.quadraticCurveTo(9.4, 1.4, 8.4, 2); c.fill();
  c.restore();
}
/* —— 龟 —— */
function mTurtle(p, t) {
  const run = Math.sin(t * 6), D = p.d || INK; c.lineCap = 'round';
  for (const [x, ph] of [[-6, 1], [5, -1]]) stroke2(x, 4, x + ph * run * 1.5, 7, x + ph * run * 2.5, 9.5, 4.2, 2.8, D);
  brushP(cPts(-9, 2, -14, 1, -15, -5 + run, -19, -3, 8), W_TAPER(2.8, .7), D);
  c.fillStyle = lgrad(0, -9, 0, 5, [[0, p.sh || '#31443a'], [1, '#141a16']]); c.beginPath(); c.moveTo(-11, 4); c.bezierCurveTo(-11, -9, 11, -9, 11, 4); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(195,154,58,.6)'; c.lineWidth = .8; c.beginPath(); c.moveTo(-6, 3.4); c.lineTo(-3.4, -4.4); c.lineTo(3.4, -4.4); c.lineTo(6, 3.4); c.moveTo(-3.4, -4.4); c.lineTo(-7, -2.6); c.moveTo(3.4, -4.4); c.lineTo(7, -2.6); c.moveTo(-1, -4.4); c.lineTo(-1, 3.6); c.moveTo(2, -4.4); c.lineTo(2, 3.6); c.stroke();
  stroke2(9, 1, 13, -2, 13.5, -6.5, 3.4, 2.6, D); dot(14, -8, 3.1, D); poly([16.4, -9.4, 20, -7.6, 16.4, -6.6], '#d9a514'); mEye(14.6, -8.4, 1.7, 1.1, 0, p.hot, false);
}
/* —— 虫 —— */
function mBug(p, t) {
  const fl = Math.sin(t * 42), D = p.d || INK, A = p.a || '#d9a514'; c.save(); c.translate(0, Math.sin(t * 9) * 1.2);
  c.fillStyle = 'rgba(244,236,214,.6)'; for (const s of [-1, 1]) { c.save(); c.translate(0, -2); c.rotate(-.5 + s * (.45 + fl * .25)); c.beginPath(); c.ellipse(-1, -6, 2.8, 7, 0, 0, TAU); c.fill(); c.restore() }
  ell(-4.5, 1, 5.4, 3.7, A); c.fillStyle = D; for (let i = 0; i < 3; i++) c.fillRect(-8 + i * 2.8, -2.6, 1.3, 7.2); stroke2(-9.5, 1, -11.5, 1.6, -14, 2.4, 1.8, .3, D);
  dot(1.6, 0, 3.5, D); const hs = p.heads || 1; for (let h = 0; h < hs; h++) { const hy = hs > 1 ? (h ? 2.6 : -2.6) : 0; dot(5.8, hy, 2.7, D); mEye(6.6, hy - .4, 1.5, 1, 0, 1, false) } c.strokeStyle = D; c.lineWidth = .7; c.beginPath(); c.moveTo(6, -2.4); c.quadraticCurveTo(8, -6, 10.5, -6.4); c.stroke();
  c.restore();
}
/* —— 人形（凿齿） —— */
function mHuman(p, t) {
  const run = Math.sin(t * 8), sw = run * 3, D = p.d || INK, M = '#4a3a2e'; c.lineCap = 'round'; c.save(); c.translate(0, -Math.abs(run) * .8);
  stroke2(-2.6, 6, -2.6 - sw * .5, 10, -2.6 - sw, 14, 3.6, 2.4, D); stroke2(2.6, 6, 2.6 + sw * .5, 10, 2.6 + sw, 14, 3.6, 2.4, D);
  stroke2(-5, -4, -8, 2, -9, -10, 1.3, 1.3, '#6a4a2c'); poly([-10.4, -10, -9, -15, -7.6, -10], '#b9c0c0');
  c.fillStyle = lgrad(0, -7, 0, 8, [[0, '#5a3a2a'], [1, D]]); c.beginPath(); c.moveTo(-6.4, -6); c.quadraticCurveTo(0, -8.4, 6.4, -6); c.lineTo(5.6, 7.4); c.quadraticCurveTo(0, 9, -5.6, 7.4); c.closePath(); c.fill();
  dot(0, -11.4, 5, '#6a4a3a'); c.fillStyle = D; c.beginPath(); c.arc(0, -12.4, 5.2, Math.PI, TAU); c.fill(); for (let i = 0; i < 5; i++) tuft(-4 + i * 2, -16, -1.57 + (i - 2) * .25, 3.5, 1.6, D);
  mEye(1.6, -11.6, 1.8, 1.1, 0, p.hot); mEye(4, -11.6, 1.3, 1, 0, p.hot); poly([1.4, -9, 2.6, -1.5, 3.8, -9], '#efe6d3');
  ell(6.6, 0, 4.6, 6.6, '#3a2a1c'); c.strokeStyle = GOLD; c.lineWidth = 1; c.beginPath(); c.ellipse(6.6, 0, 3.4, 5.2, 0, 0, TAU); c.stroke(); dot(6.6, 0, 1.2, RED);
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
function bGudiao(s, t) { c.save(); c.scale((s.face || 1) * 2.7, 2.7); mBird({ d: '#1c1915', m: '#4a3a2a', horn: '#cdbb92', hook: 1, bk: '#d9a514', hot: 1, crest: '#b3392b', wtip: '#8a6a4a', tl: 13, tn: 5, fs: s.st === 'sw' ? 22 : 9, belly: '#6a5a44', wsc: 1.25 }, t); c.restore() }
function bZhuyan(s, t) { c.save(); c.scale((s.face || 1) * 2.7, 2.7); c.translate(0, -3); mApe({ d: '#2a1c18', m: '#5a3a2c', hd: '#efe6d3', face: '#cdbb9a', earc: '#efe6d3', foot: '#b3392b', hot: 1, fang: 1, grin: 1 }, s.st === 'idle' ? t * .7 : t * 1.4); c.restore() }
function bZhuhuai(s, t) { c.save(); c.scale((s.face || 1) * 2.8, 2.8); c.translate(0, -3); mQuad({ head: 'ox', d: '#1c1915', m: '#4a3a30', horn: 4, hornc: '#cdbb92', earc: '#6a4a40', hot: 1, tail: 'whip', ttip: '#1c1915', L: 13, H: 8, lw: 4.4, lg: 7.5, muz: '#6a5a4c', stripe: 'rgba(179,57,43,.5)' }, s.st === 'idle' ? t * .6 : t * 1.3); c.restore() }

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
