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
