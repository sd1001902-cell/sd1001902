/* ================= 2.3 的画像：五座新山的妖物和凶兽，炼狱的尸毒染色 ================= */
/* —— 几副新骨架 —— */
// 多首的鸟：先画一只鸟，再在脖子上多长几个头（鵸䳜三首、鯈鱼四首、鸓两首）
function mMulti(p, t) {
  mBird(p, t); const D = p.hc || p.d || INK, fl = p.fly === 0 ? 0 : Math.sin(t * (p.fs || 14)) * -1.2, hs = p.heads || [[4.5, -10.5], [11.5, -1]];
  c.save(); c.translate(0, fl);
  for (const [x, y] of hs) { stroke2(5, -3, (5 + x) / 2, (y - 3) / 2 - 1, x, y, 2.6, 2, p.d || INK); dot(x, y, 3.1, D); c.fillStyle = p.bk || '#d9a514'; c.beginPath(); c.moveTo(x + 2.4, y - 1.3); c.lineTo(x + 6.2, y + .2); c.lineTo(x + 2.4, y + 1.4); c.fill(); mEye(x + .7, y - .6, 1.6, 1.1, 0, p.hot, false) }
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
  for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const x = s * (5 + k * 2.4), ph = Math.sin(t * 9 + k * 1.6 + (s > 0 ? 1.5 : 0)) * 1.8; stroke2(x, 2, x + s * (5 + k), -1 + ph, x + s * (8 + k * 1.6), 8 + ph * .5, 2.2, 1, D) }
  for (const s of [-1, 1]) { c.save(); c.translate(s * 11, -6 + w * .6); c.scale(s, 1); stroke2(-4, 5, -1, 1, 2, -1, 3, 2.6, D); c.rotate(-.5); ell(6, -2, 6.4, 4.2, M); c.fillStyle = D; c.beginPath(); c.moveTo(8, -4.6); c.lineTo(15.5, -5 - op * 3.5); c.lineTo(11, -1.6); c.fill(); c.beginPath(); c.moveTo(8, .6); c.lineTo(15, 1.6 + op * 2.5); c.lineTo(10, -1.4); c.fill(); c.restore() }
  c.fillStyle = lgrad(0, -7, 0, 7, [[0, M], [1, D]]); c.beginPath(); c.moveTo(-12, 0); c.bezierCurveTo(-12, -9, 12, -9, 12, 0); c.bezierCurveTo(10, 7.5, -10, 7.5, -12, 0); c.fill();
  c.strokeStyle = 'rgba(250,220,180,.45)'; c.lineWidth = .8; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(-5 + i * 5, -1, 3.4, 3.6, 5.8); c.stroke() }
  for (const s of [-1, 1]) { stroke2(s * 3, -6, s * 3.4, -9, s * 3.8, -11, 1.2, 1, D); dot(s * 3.8, -11.6, 1.7, '#f4ecd9'); dot(s * 3.8, -11.6, .9, p.hot ? RED : '#0a0806') }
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
function big(fn, p, k = 2.7, dy = -3) { return (s, t) => { c.save(); c.scale((s.face || 1) * k, k); c.translate(0, dy); fn(typeof p === 'function' ? p(s) : p, s.st === 'idle' ? t * .7 : t * 1.3); c.restore() } }
const bQinpi = big(mBird, s => ({ d: '#1c1915', m: '#4a4038', hc: '#f4ecd9', hook: 1, bk: '#c8452d', pat: 'rgba(10,8,6,.8)', hot: 1, tl: 13, tn: 5, wsc: 1.3, wtip: '#8a7a66', belly: '#8a7a66', fs: s.st === 'sw' ? 22 : 9 }), 2.7, 0);
const bGu = big(mBird, s => ({ d: '#5a4a1c', m: '#b08a2a', hc: '#f4ecd9', bk: '#3a2a1c', bl: 3, pat: 'rgba(217,165,20,.9)', hot: 1, tl: 12, tn: 4, wsc: 1.25, wtip: '#d9a514', crest: '#c8452d', belly: '#d9c070', fs: s.st === 'sw' ? 22 : 9 }), 2.8, 0);
const bYayu = big(mSnake, { d: '#7a1f14', m: '#c8452d', hc: '#8a2418', horn: '#cdbb92', whisker: '#efe6d3', mane: '#1c1915', legs: 1, L: 36, w: 7.4, pat: 'rgba(240,200,120,.6)', hot: 1, rise: 7, amp: 4.5 }, 3, 0);
const bDashe = big(mSnake, { d: '#e8e0d0', m: '#a8a090', hc: '#b3392b', L: 36, w: 8.4, pat: 'rgba(179,57,43,.55)', hot: 1, rise: 6, amp: 4.5 }, 2.8, 0);
const bTuo = big(mSnake, { d: '#2a3a24', m: '#5a6a44', hc: '#2a3a24', legs: 1, L: 36, w: 10, amp: 1.8, pat: 'rgba(16,26,12,.65)', mane: '#16220f', hot: 1, notongue: 1 }, 2.6, 2);      // 鼍：一条长着四条短腿的大鳄
const bXiqu = big(mQuad, { head: 'ox', d: '#1c2a34', m: '#4a6a7a', horn: 1, hornc: '#cdbb92', tail: 'whip', ttip: '#1c2a34', L: 13.5, H: 8, lw: 4.4, lg: 7, muz: '#5a6a70', hot: 1, earc: '#3a4a54' }, 2.8);
const bLongchi = big(mQuad, { head: 'pig', d: '#2a2024', m: '#5a4a50', horn: 2, hornc: '#cdbb92', quill: '#1c1915', tail: 'short', L: 13, H: 8, lw: 4.4, lg: 6.5, muz: '#7a5a60', hot: 1 }, 2.8);
const bLei2 = big(mMulti, s => ({ d: '#1c1915', m: '#8a1f18', belly: '#c8452d', bk: '#d9a514', tl: 13, tn: 3, tc: '#1c1915', wtip: '#c8452d', hot: 1, wsc: 1.25, heads: [[5, -11]], fs: s.st === 'sw' ? 22 : 9 }), 2.8, 0);
const bDaxie = big(mCrab, { d: '#5a1a14', m: '#b3392b', hot: 1 }, 3, 1);
// 颙：枭，四只眼，有耳
function bYong(s, t) { c.save(); c.scale((s.face || 1) * 2.8, 2.8); const tt = s.st === 'idle' ? t * .7 : t * 1.3, fl = Math.sin(tt * (s.st === 'sw' ? 22 : 9)) * -1.2; mBird({ d: '#3a2c20', m: '#7a5a3a', belly: '#b09a70', hr: 5, hc: '#5a4630', hook: 1, bk: '#d9a514', pat: 'rgba(20,14,10,.7)', hot: 1, tl: 8, tn: 3, wsc: 1.3, wtip: '#b09a70', fs: s.st === 'sw' ? 22 : 9 }, tt); c.translate(0, fl); poly([4.6, -8.6, 4, -13.5, 7, -9.6], '#5a4630'); poly([8.6, -9.8, 10.6, -14, 11.4, -9], '#5a4630'); mEye(6.2, -7.2, 1.7, 1.2, 0, 1, false); mEye(10.8, -3.8, 1.5, 1.1, 0, 1, false); mEye(7, -3.6, 1.4, 1, 0, 1, false); c.restore() }
// 相柳：九首蛇身，九条颈子从一团盘着的身子里伸出来
function bXiangliu(s, t) {
  c.save(); c.scale((s.face || 1) * 2.4, 2.4); const P = { d: '#1f3a24', m: '#4a7a3a', L: 24, w: 4.6, pat: 'rgba(200,220,90,.55)', hot: 1, amp: 2.4 };
  ell(0, 9, 17, 8, '#16281a'); ell(-3, 6, 13, 6.5, '#2a4a2c');
  for (let i = 0; i < 9; i++) { const k = [4, 0, 8, 2, 6, 1, 7, 3, 5][i], a = -2.75 + k * .3 + Math.sin(t * 1.6 + k) * .07, sc = k % 2 ? .82 : 1; c.save(); c.translate(-2 + (k - 4) * 1.6, 6); c.rotate(a); c.scale(sc, k < 4 ? -sc : sc); c.translate(P.L / 2 - 2, 0); mSnake(P, t * (s.st === 'idle' ? .5 : 1) + k * .7); c.restore() }
  ell(1, 11, 15, 6, '#1f3a24'); c.strokeStyle = 'rgba(200,220,90,.5)'; c.lineWidth = 1; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(-9 + i * 6, 11, 4, 3.5, 5.9); c.stroke() }
  c.restore();
}
// 祝融：火鬃的巨兽，身边盘着两条火龙
function bZhurong(s, t) {
  c.save(); c.scale((s.face || 1) * 2.8, 2.8); c.translate(0, -3); const tt = s.st === 'idle' ? t * .6 : t * 1.3, DR = { d: '#c8452d', m: '#f0a030', horn: '#ffe9a8', whisker: '#ffe9a8', L: 20, w: 3.2, hot: 1, notongue: 1, amp: 2.6 };
  c.save(); c.translate(-10 + Math.sin(t * 1.3) * 3, -15 + Math.cos(t * 1.7) * 2); c.rotate(-.25); c.globalAlpha *= .9; mSnake(DR, t * .8); c.restore();
  glow(0, 0, 26, 'rgba(240,150,50,.22)');
  mQuad({ head: 'cat', d: '#7a1f14', m: '#d9603a', mane: '#f0a030', tail: 'bushy', tn: 3, tc: '#f0a030', ttip: '#ffe9a8', L: 13, H: 7.6, lw: 4.4, lg: 7.5, fang: 1, hot: 1, horn: 2, hornc: '#ffe9a8', stripe: 'rgba(60,10,6,.6)', muz: '#5a1410' }, tt);
  c.save(); c.translate(6 + Math.cos(t * 1.5) * 3, 13 + Math.sin(t * 1.9) * 1.5); c.rotate(.15); mSnake(DR, t * .8 + 2); c.restore();
  c.restore();
}
// 九凤：九首的大鸟，玄身金喙，尾羽很长
function bJiufeng(s, t) {
  c.save(); c.scale((s.face || 1) * 2.9, 2.9); const tt = s.st === 'idle' ? t * .7 : t * 1.3, fs = s.st === 'sw' ? 22 : 9, fl = Math.sin(tt * fs) * -1.2;
  mBird({ d: '#141a34', m: '#3a4f90', belly: '#7a8ac0', bk: '#d9a514', hook: 1, tl: 17, tn: 7, tsp: .17, tcs: ['#141a34', '#3a4f90', '#d9a514'], tw: 4.2, wsc: 1.35, wtip: '#7a8ac0', crest: '#d9a514', hot: 1, fs }, tt);
  c.translate(0, fl); const D = '#141a34';
  for (let i = 0; i < 8; i++) { const a = -2.5 + i * .33 + Math.sin(t * 2 + i) * .05, r = 10.5 + (i % 2) * 3.2, x = 6 + Math.cos(a) * r, y = -4 + Math.sin(a) * r; stroke2(5, -3, 5.5 + Math.cos(a) * r * .5, -3.5 + Math.sin(a) * r * .5 - 1, x, y, 2.2, 1.6, D); dot(x, y, 2.5, D); c.fillStyle = '#d9a514'; c.beginPath(); c.moveTo(x + 1.8, y - 1.1); c.lineTo(x + 5.2, y + .3); c.lineTo(x + 1.8, y + 1.2); c.fill(); mEye(x + .5, y - .5, 1.4, 1, 0, 1, false); tuft(x - .6, y - 2.2, -1.9, 2.6, 1.2, '#d9a514', .15) }
  c.restore();
}
// 鲲：北冥的巨鱼。血掉到一半，背上生出翅膀（化而为鸟，其名为鹏）
function bKun(s, t) {
  c.save(); c.scale((s.face || 1) * 3.1, 3.1); const wv = Math.sin(t * (s.st === 'idle' ? 2.2 : 5)), D = '#12283c', M = '#2f6f8f', half = s.b && s.b.mhp && s.b.hp < s.b.mhp * .5; c.lineCap = 'round'; c.translate(0, wv * 1.2);
  glow(0, 2, 30, 'rgba(60,130,170,.18)');
  if (half) { const fl = Math.sin(t * 7); mWing(-2, -7, fl, .7, '#1c3a54', 2.1, '#9ac4d8') }
  for (const k of [-1, 1]) brushP(qPts(-15, 0, -21, k * 3 + wv * 2.5, -27, k * 9.5 + wv * 5, 8), W_PLUME(7), lgrad(-15, 0, -27, k * 9, [[0, D], [1, '#3f8aa8']]));
  c.fillStyle = lgrad(0, -11, 0, 11, [[0, D], [.55, M], [1, '#cfe4ea']]); c.beginPath(); c.moveTo(-17, 0); c.bezierCurveTo(-11, -9.5, 4, -13, 15, -6.5); c.bezierCurveTo(21, -3, 21, 4, 15, 7.5); c.bezierCurveTo(4, 12, -11, 8, -17, 0); c.fill();
  c.strokeStyle = 'rgba(200,230,240,.35)'; c.lineWidth = .8; for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(-11 + i * 4.2 + r * 2, -3 + r * 4.4, 3, -1.1, 1.1); c.stroke() }
  brushP(qPts(-2, -10.5, -5, -17, -11, -17.5, 7), W_PLUME(5.6), D); brushP(qPts(4, 6, 1, 12 + wv * 1.5, -5, 13 + wv * 2, 7), W_PLUME(4.6), '#1c4a64');
  c.strokeStyle = '#0a1620'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(20.4, 1.2); c.quadraticCurveTo(15, 5.4 + (s.b ? s.b.mouth * 2 : .6), 9.5, 3.4); c.stroke();
  c.strokeStyle = 'rgba(240,250,250,.7)'; c.lineWidth = .8; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(19.5, 2.4); c.quadraticCurveTo(24, 3 + k * 2.5, 27, 2 + k * 5 + wv); c.stroke() }
  mEye(13.5, -2.6, 3.2, 2.2, -.05, 1, false);
  if (half) { const fl = Math.sin(t * 7); mWing(1, -8, fl, 1, '#1c3a54', 2.2, '#cfe4ea') }
  c.restore();
}
// 登记表（50_render.js 里并进 BART）：画法、放多大、往上提多少
const BART3 = {
  qinpi: [bQinpi, .95, 0], gu: [bGu, .95, 0], yayu: [bYayu, .8, 4], dashe: [bDashe, .8, 4], tuo: [bTuo, .95, 6], xiangliu: [bXiangliu, .95, 0],
  yong: [bYong, .95, 0], lei2: [bLei2, .95, 0], zhurong: [bZhurong, .95, 6], xiqu: [bXiqu, .95, 7], longchi: [bLongchi, .95, 7], jiufeng: [bJiufeng, .95, 0],
  daxie: [bDaxie, .95, 4], kun: [bKun, .8, 0],
};

/* —— 炼狱：尸毒染色。把画好的小图整体压成发青发黑，再加几块烂斑，外面透一圈绿光 —— */
function tintHell(sp, sd) {
  const w = sp.cv.width, h = sp.cv.height, a = mkCv(w, h), g = a.getContext('2d'); g.drawImage(sp.cv, 0, 0);
  g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(34,62,34,.52)'; g.fillRect(0, 0, w, h);
  let x = sd * 97 + 13; const rn = () => (x = (x * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  for (let i = 0; i < 7; i++) { const px = w * (.25 + rn() * .5), py = h * (.25 + rn() * .5), r = w * (.03 + rn() * .05); g.fillStyle = i % 3 ? 'rgba(12,20,10,.55)' : 'rgba(150,200,70,.45)'; g.beginPath(); g.ellipse(px, py, r, r * .7, rn() * 3, 0, TAU); g.fill() }
  const b = mkCv(w, h), q = b.getContext('2d'); q.shadowColor = 'rgba(120,235,80,.85)'; q.shadowBlur = w * .035; q.drawImage(a, 0, 0); q.shadowBlur = 0; q.drawImage(a, 0, 0);
  return { cv: b, w: sp.w, h: sp.h };
}
