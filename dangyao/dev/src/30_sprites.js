/* ================= 预先画好的小图：妖物几帧、招式特效、掉落、地面 ================= */
const SS = 3.2;                          // 小图每个世界单位多少像素
const SPR = { mon: {}, fx: {}, pick: {}, gem: [], decal: [], ground: {}, decor: {}, wicon: {}, iicon: {}, sicon: {}, gicon: {}, eb: {} };
function mkCv(w, h) { const cv = document.createElement('canvas'); cv.width = Math.max(1, Math.ceil(w)); cv.height = Math.max(1, Math.ceil(h)); return cv }
// 画一张小图：w,h 是世界单位，原点在正中
function bake(w, h, fn, ss = SS) { const cv = mkCv(w * ss, h * ss), g = cv.getContext('2d'); g.translate(w * ss / 2, h * ss / 2); g.scale(ss, ss); withCtx(g, fn); return { cv, w, h } }
function tintWhite(sp, col) { const cv = mkCv(sp.cv.width, sp.cv.height), g = cv.getContext('2d'); g.drawImage(sp.cv, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = col || 'rgba(255,246,225,.82)'; g.fillRect(0, 0, cv.width, cv.height); return { cv, w: sp.w, h: sp.h } }
function monScale(id) { const a = MART[id]; return (a[2] || 1) * (ENEMIES[id].r >= 13 ? 1.18 : 1) }
// hell：炼狱里染了尸毒的样子（另存一套）
function bakeMonster(id, hell) {
  const key = hell ? id + '~' : id; if (SPR.mon[key]) return SPR.mon[key]; const [fn, p0] = MART[id], p = hell ? Object.assign({}, p0, { hot: 1 }) : p0, s = monScale(id), W = 54, H = 50, f = [];
  for (let i = 0; i < 4; i++) { const sp = bake(W, H, () => { c.scale(s, s); fn(p, i / 4 * (TAU / 10) + .01) }); f.push(hell ? tintHell(sp, id.length * 7 + id.charCodeAt(0)) : sp) }
  return SPR.mon[key] = { f, fl: tintWhite(f[0]), w: W, h: H };
}
const EB_COL = { ink: ['#1c1915', '#5a4a3a'], fire: ['#c8452d', '#f0c060'], water: ['#2f6f8f', '#bfe0ee'], poison: ['#3a6a2a', '#a8d070'], thunder: ['#3a4fa0', '#dfe8ff'], fox: ['#6a3a8a', '#e0b0f0'], quill: ['#3a2a1c', '#efe6d3'] };

function bakeAll() {
  // 魂玉三色
  for (const [a, b] of [['#2f8f8a', '#bff0e6'], ['#c8452d', '#ffc0a0'], ['#d9a514', '#fff2b0']]) SPR.gem.push(bake(10, 12, () => { glow(0, 0, 5.5, a + '55'); poly([0, -4.6, 3.2, 0, 0, 4.6, -3.2, 0], a); poly([0, -4.6, 3.2, 0, 0, 0], b); c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(-1, -2.4, 1, 1.6) }));
  for (const k of ['chest', 'heal']) SPR.pick[k] = bake(44, 44, () => PART[k](0));
  // 墨渍（妖物死后留在地上）
  for (let v = 0; v < 4; v++) SPR.decal.push(bake(48, 48, () => { seed(77 + v * 31); c.fillStyle = 'rgba(24,20,16,.5)'; c.beginPath(); for (let i = 0; i <= 14; i++) { const a = i / 14 * TAU, r = 9 + rnd() * 7; i ? c.lineTo(Math.cos(a) * r, Math.sin(a) * r * .7) : c.moveTo(Math.cos(a) * r, Math.sin(a) * r * .7) } c.fill(); for (let i = 0; i < 9; i++) { const a = rnd() * TAU, r = 12 + rnd() * 10; dot(Math.cos(a) * r, Math.sin(a) * r * .7, .6 + rnd() * 1.8, 'rgba(24,20,16,.45)') } }));
  seed((Date.now() ^ 0x5bd1e995) >>> 0);
  const F = SPR.fx;
  // 弹道
  F.feather = bake(26, 12, () => { glow(2, 0, 7, 'rgba(240,150,50,.5)'); brushP(qPts(-11, 0, -2, -2, 11, 0, 10), W_LEAF(6), lgrad(-11, 0, 11, 0, [[0, 'rgba(200,69,45,0)'], [.4, '#c8452d'], [1, '#ffd070']])); c.strokeStyle = '#fff2c0'; c.lineWidth = .7; c.beginPath(); c.moveTo(-6, 0); c.lineTo(10, 0); c.stroke() });
  F.arrow = bake(26, 8, () => { c.strokeStyle = '#3a2a1c'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(-10, 0); c.lineTo(8, 0); c.stroke(); poly([7, -2.4, 12, 0, 7, 2.4], '#dfe4e4'); poly([-11, -2.2, -7, 0, -11, 2.2], '#b3392b'); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = .6; c.beginPath(); c.moveTo(-9, -.8); c.lineTo(-18, -.8); c.stroke() });
  F.sting = bake(18, 8, () => { glow(0, 0, 4.4, 'rgba(120,180,70,.5)'); brushP(qPts(-7, 0, 0, -1, 7, 0, 8), W_LEAF(3.2), lgrad(-7, 0, 7, 0, [[0, '#3a6a2a'], [1, '#d9e070']])); dot(-5, 0, 1.6, '#1c1915') });
  F.blade = bake(44, 44, () => { for (let i = 0; i < 3; i++) { c.save(); c.rotate(i * TAU / 3); brushP(cPts(2, -3, 10, -14, 18, -6, 17, 6, 12), W_LEAF(6), lgrad(2, -3, 17, 6, [[0, 'rgba(63,154,152,.2)'], [.5, '#3f9a98'], [1, '#e4f6f0']])); c.restore() } dot(0, 0, 3, '#e4f6f0') });
  F.stone = bake(14, 14, () => { poly([-5, 1, -3, -5, 3, -5.5, 6, -1, 4, 5, -2, 5.5], '#5a4a3a'); poly([-3, -5, 3, -5.5, 1, -1, -4, 0], '#8a7a66') });
  // 金乌、鸾羽、蜂、蛇身
  F.jinwu = bake(40, 40, () => { c.scale(.92, .92); WART.jinwu(0) });
  F.luan = bake(26, 12, () => { const cs = ['#3f9a98', '#d9a514', '#c8452d']; for (let i = 0; i < 3; i++) brushP(qPts(-11, 0, -2, (i - 1) * 3.4, 11, (i - 1) * 2, 10), W_LEAF(4), cs[i]); c.strokeStyle = '#fff'; c.lineWidth = .6; c.beginPath(); c.moveTo(-9, 0); c.lineTo(10, 0); c.stroke() });
  F.snakeSeg = bake(26, 26, () => { c.fillStyle = rgrad(-2, -2, 1, 11, [[0, '#5aa05a'], [.7, '#2a5a2e'], [1, '#12281a']]); c.beginPath(); c.arc(0, 0, 10, 0, TAU); c.fill(); dot(0, 0, 3, 'rgba(217,165,20,.75)') });
  F.snakeHead = bake(34, 30, () => { c.fillStyle = lgrad(0, -10, 0, 10, [[0, '#2a5a2e'], [1, '#12281a']]); c.beginPath(); c.moveTo(-9, -8); c.quadraticCurveTo(8, -12, 14, 0); c.quadraticCurveTo(8, 12, -9, 8); c.closePath(); c.fill(); mEye(4, -4.4, 3, 1.8, -.2, 1); mEye(4, 4.4, 3, 1.8, .2, 1); c.strokeStyle = RED; c.lineWidth = 1.2; c.beginPath(); c.moveTo(14, 0); c.lineTo(18, 0); c.lineTo(21, -2); c.moveTo(18, 0); c.lineTo(21, 2); c.stroke() });
  // 领域
  F.scorch = bake(110, 110, () => { c.fillStyle = rgrad(0, 0, 4, 52, [[0, 'rgba(255,214,120,.75)'], [.45, 'rgba(224,117,45,.6)'], [.85, 'rgba(160,40,24,.45)'], [1, 'rgba(120,24,16,0)']]); c.beginPath(); c.arc(0, 0, 52, 0, TAU); c.fill(); c.strokeStyle = 'rgba(140,30,20,.7)'; c.lineWidth = 2.2; c.beginPath(); c.arc(0, 0, 46, 0, TAU); c.stroke(); c.strokeStyle = 'rgba(255,230,160,.8)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-20, 0); c.quadraticCurveTo(0, -15, 20, 0); c.quadraticCurveTo(0, 15, -20, 0); c.stroke(); c.fillStyle = 'rgba(120,20,14,.9)'; c.beginPath(); c.ellipse(0, 0, 3, 9, 0, 0, TAU); c.fill() }, 2);
  F.ember = bake(50, 50, () => { c.fillStyle = rgrad(0, 0, 2, 23, [[0, 'rgba(255,220,130,.8)'], [.5, 'rgba(224,117,45,.6)'], [1, 'rgba(160,40,24,0)']]); c.beginPath(); c.arc(0, 0, 23, 0, TAU); c.fill() }, 2);
  F.pool = bake(104, 104, () => { c.fillStyle = rgrad(0, 0, 4, 50, [[0, 'rgba(150,200,90,.7)'], [.6, 'rgba(70,130,60,.6)'], [.9, 'rgba(40,80,40,.5)'], [1, 'rgba(30,60,30,0)']]); c.beginPath(); c.arc(0, 0, 50, 0, TAU); c.fill(); for (const [x, y, r] of [[-14, -8, 5], [10, 12, 4], [16, -14, 3], [-6, 18, 3.4], [0, -2, 2.6]]) { c.strokeStyle = 'rgba(210,240,160,.75)'; c.lineWidth = 1; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke() } }, 2);
  F.miasma = bake(128, 128, () => { c.fillStyle = rgrad(0, 0, 10, 62, [[0, 'rgba(110,160,70,0)'], [.55, 'rgba(90,150,70,.16)'], [.86, 'rgba(60,120,50,.4)'], [1, 'rgba(40,90,40,0)']]); c.beginPath(); c.arc(0, 0, 62, 0, TAU); c.fill(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; c.save(); c.rotate(a); brushP(qPts(50, -6, 57, 0, 52, 8, 6), W_LEAF(4), 'rgba(70,130,60,.55)'); c.restore() } }, 2);
  F.tornado = bake(110, 110, () => { for (let k = 0; k < 4; k++) { c.save(); c.rotate(k * TAU / 4); for (let j = 0; j < 3; j++) { const r0 = 10 + j * 13; brushP(cPts(r0, 0, r0 + 6, r0 * .9, -r0 * .4, r0 * 1.25, -r0 * 1.05, r0 * .5, 14), W_LEAF(5 + j * 1.5), j % 2 ? 'rgba(228,246,240,.6)' : 'rgba(63,154,152,.55)') } c.restore() } }, 2);
  F.cloud = bake(96, 56, () => { c.scale(1.9, 1.9); cloudPuff(20, 'rgba(48,58,84,.92)', 'rgba(24,32,52,.9)') });
  F.fire = bake(18, 22, () => { brushP(qPts(0, 8, -5, 0, 0, -9, 8), W_LEAF(8), '#c8452d'); brushP(qPts(0, 7, 2.6, 1, 0, -5, 8), W_LEAF(4.4), '#f0c060') });
  F.psn = bake(10, 10, () => { dot(0, 0, 3, 'rgba(110,170,70,.9)'); dot(-1, -1, 1, '#dff0b0') });
  // 刀光
  F.slash = bake(120, 120, () => { brushP(cPts(-42, -32, -8, -62, 46, -50, 54, 4, 20), W_LEAF(18, .7), lgrad(-42, -32, 54, 4, [[0, 'rgba(28,25,21,0)'], [.35, 'rgba(28,25,21,.85)'], [.8, 'rgba(28,25,21,.9)'], [1, 'rgba(28,25,21,0)']])); brushP(cPts(-30, -34, 0, -55, 40, -44, 50, -2, 20), W_LEAF(5, .7), 'rgba(244,236,214,.75)') }, 2);
  // 敌人的弹
  for (const k in EB_COL) SPR.eb[k] = bake(18, 18, () => { const [a, b] = EB_COL[k]; glow(0, 0, 8.5, a + '66'); dot(0, 0, 5.4, a); dot(0, 0, 3.4, b); dot(-1, -1.2, 1.2, 'rgba(255,255,255,.8)') });
  // 召唤物几帧
  F.hound = [0, 1, 2, 3].map(i => bake(54, 44, () => WART.huodou(i / 4 * TAU / 10)));
  F.zhen = [0, 1, 2, 3].map(i => bake(50, 44, () => WART.zhen(i / 4 * TAU / 12)));
  F.yz = [0, 1, 2, 3].map(i => bake(58, 50, () => WART.yingzhao(i / 4 * TAU / 10)));
  F.roc = [0, 1, 2, 3].map(i => bake(130, 120, () => { c.scale(3, 3); WART.dafeng(i / 4 * TAU / 7) }, 1.6));
  F.dragonHead = bake(40, 30, () => { c.fillStyle = lgrad(0, -9, 0, 9, [[0, '#8a6a18'], [1, '#d9a514']]); c.beginPath(); c.moveTo(-12, -7); c.quadraticCurveTo(8, -11, 16, 0); c.quadraticCurveTo(8, 10, -12, 7); c.closePath(); c.fill(); stroke2(-4, -7, -9, -11, -15, -12, 2.4, .4, '#f4ecd9'); stroke2(-4, 7, -9, 11, -15, 12, 2.4, .4, '#f4ecd9'); mEye(5, -4, 3, 1.8, -.2, 1); mEye(5, 4, 3, 1.8, .2, 1); c.strokeStyle = '#f4ecd9'; c.lineWidth = .9; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(14, k * 2); c.quadraticCurveTo(20, k * 5, 24, k * 10); c.stroke() } });
  for (const id in WART) SPR.wicon[id] = bake(60, 54, () => { c.scale(1.2, 1.2); WART[id](.4) }, 3);
  // —— 第二版新增 ——
  F.icicle = bake(26, 10, () => { glow(2, 0, 6, 'rgba(160,210,240,.5)'); poly([-11, 0, -3, -3.2, 12, 0, -3, 3.2], '#9ccfe8'); poly([-11, 0, -3, -3.2, 12, 0], '#f4fbff') });
  F.shard = bake(14, 8, () => { poly([-6, 0, -1, -2.4, 6, 0, -1, 2.4], '#dff0fa') });
  F.frost = bake(110, 110, () => { c.fillStyle = rgrad(0, 0, 4, 52, [[0, 'rgba(244,251,255,.7)'], [.5, 'rgba(160,205,232,.5)'], [.88, 'rgba(110,160,200,.4)'], [1, 'rgba(90,140,190,0)']]); c.beginPath(); c.arc(0, 0, 52, 0, TAU); c.fill(); c.strokeStyle = 'rgba(244,251,255,.85)'; c.lineWidth = 1.6; for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; c.beginPath(); c.moveTo(-Math.cos(a) * 34, -Math.sin(a) * 34); c.lineTo(Math.cos(a) * 34, Math.sin(a) * 34); c.stroke(); for (const sg of [-1, 1]) for (const d of [16, 26]) { const x = Math.cos(a) * d * sg, y = Math.sin(a) * d * sg; c.beginPath(); c.moveTo(x + Math.cos(a + 1) * 6 * sg, y + Math.sin(a + 1) * 6 * sg); c.lineTo(x, y); c.lineTo(x + Math.cos(a - 1) * 6 * sg, y + Math.sin(a - 1) * 6 * sg); c.stroke() } } c.strokeStyle = 'rgba(90,140,190,.6)'; c.lineWidth = 1.6; c.beginPath(); c.arc(0, 0, 47, 0, TAU); c.stroke() }, 2);
  F.aura = bake(128, 128, () => { c.fillStyle = rgrad(0, 0, 10, 62, [[0, 'rgba(255,250,230,0)'], [.6, 'rgba(255,244,210,.10)'], [.88, 'rgba(217,165,20,.28)'], [1, 'rgba(217,165,20,0)']]); c.beginPath(); c.arc(0, 0, 62, 0, TAU); c.fill(); for (let i = 0; i < 8; i++) { c.save(); c.rotate(i / 8 * TAU); c.translate(54, 0); c.rotate(Math.PI / 2); mEye(0, 0, 4.4, 2.4, 0, 1); c.restore() } }, 2);
  F.quake = bake(128, 128, () => { c.strokeStyle = 'rgba(122,90,44,.6)'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 58, 0, TAU); c.stroke(); c.lineWidth = 1.2; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, b = a + TAU / 6; c.beginPath(); c.moveTo(Math.cos(a) * 58, Math.sin(a) * 58); c.lineTo(Math.cos(a) * 30, Math.sin(a) * 30); c.lineTo(Math.cos(b) * 30, Math.sin(b) * 30); c.stroke() } }, 2);
  F.mark = bake(26, 26, () => { brushP(qPts(-8, -8, 0, -1, 8, 8, 8), W_LEAF(4.4), 'rgba(179,57,43,.92)'); brushP(qPts(8, -8, 1, 0, -8, 8, 8), W_LEAF(4.4), 'rgba(179,57,43,.92)') });
  F.xn = [0, 1, 2, 3].map(i => bake(50, 44, () => WART.xuanniao(i / 4 * TAU / 13)));
  F.ch = [0, 1, 2, 3].map(i => bake(58, 50, () => WART.chenghuang(i / 4 * TAU / 10)));
  F.tw = [0, 1, 2, 3].map(i => bake(58, 50, () => WART.tianwu(i / 4 * TAU / 10)));
  F.km = [0, 1, 2, 3].map(i => bake(58, 50, () => WART.kaiming(i / 4 * TAU / 10)));
  F.dk = [0, 1, 2, 3].map(i => bake(54, 46, () => WART.dangkang(i / 4 * TAU / 10)));
  F.zw = bake(86, 50, () => { c.translate(8, 0); WART.zouwu(.16) });
  F.heat = bake(128, 128, () => { c.fillStyle = rgrad(0, 0, 8, 62, [[0, 'rgba(255,200,110,0)'], [.5, 'rgba(240,150,60,.14)'], [.85, 'rgba(210,90,40,.42)'], [1, 'rgba(160,40,24,0)']]); c.beginPath(); c.arc(0, 0, 62, 0, TAU); c.fill(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; c.save(); c.rotate(a); tuft(52, 0, .5, 9, 4, 'rgba(255,190,90,.7)', .3); c.restore() } }, 2);
  F.jw = [0, 1, 2, 3].map(i => bake(40, 36, () => { c.scale(.7, .7); mBird({ d: '#1c1915', m: '#3a2e26', bk: '#efe6d3', belly: '#efe6d3', crest: '#efe6d3', fs: 14 }, i / 4 * TAU / 14) }));
  // —— 本命兵器 ——
  F.sword = bake(36, 14, () => { glow(4, 0, 7, 'rgba(240,210,120,.45)'); poly([-6, -1.8, 12, -1.3, 16, 0, 12, 1.3, -6, 1.8], '#dfe6e6'); poly([-6, -1.8, 12, -1.3, 16, 0, -6, 0], '#ffffff'); c.fillStyle = GOLD; c.fillRect(-8.4, -4.4, 2.4, 8.8); c.fillStyle = '#7a1a14'; c.fillRect(-14.4, -1.4, 6, 2.8) });
  F.axe = bake(40, 40, () => { glow(0, 0, 14, 'rgba(240,210,120,.35)'); c.strokeStyle = '#6a4a2c'; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(-11, 11); c.lineTo(6, -8); c.stroke(); c.fillStyle = '#e8c860'; c.beginPath(); c.moveTo(1, -12); c.quadraticCurveTo(17, -17, 15, 1); c.quadraticCurveTo(9, -4, 4, -2.6); c.closePath(); c.fill(); c.strokeStyle = '#8a6a18'; c.lineWidth = 1; c.stroke() });
  F.sunarrow = bake(52, 22, () => { glow(8, 0, 11, 'rgba(255,190,80,.7)'); brushP(qPts(-24, 0, -4, -3, 22, 0, 10), W_LEAF(10), lgrad(-24, 0, 22, 0, [[0, 'rgba(200,69,45,0)'], [.5, '#f0a030'], [1, '#fff2c0']])); c.strokeStyle = '#fff8e0'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-10, 0); c.lineTo(20, 0); c.stroke(); poly([18, -4.4, 25, 0, 18, 4.4], '#fff8e0') });
  F.moon = bake(40, 40, () => { glow(0, 0, 17, 'rgba(210,230,255,.55)'); c.fillStyle = rgrad(-3, -3, 1, 12, [[0, '#ffffff'], [.7, '#dfeaf6'], [1, '#9ab8d8']]); c.beginPath(); c.arc(0, 0, 10.5, 0, TAU); c.fill(); dot(3, -2, 3, 'rgba(120,150,190,.3)'); dot(-3.4, 3, 2, 'rgba(120,150,190,.3)') });
  F.wave = bake(70, 110, () => { for (let k = 0; k < 3; k++) { const x = 14 - k * 13; brushP(cPts(x - 6, -44 + k * 6, x + 12, -20, x + 12, 20, x - 6, 44 - k * 6, 14), W_LEAF(9 - k * 2), k === 0 ? 'rgba(234,246,252,.92)' : k === 1 ? 'rgba(120,180,220,.75)' : 'rgba(60,120,170,.5)') } }, 2);
  F.fireball = bake(28, 28, () => { glow(0, 0, 13, 'rgba(240,150,50,.6)'); dot(0, 0, 7, '#e0752d'); dot(-1, -1, 4, '#ffd070'); tuft(0, -5, -1.57, 7, 4, '#f0a030', .2) });
  STONE5.forEach((col, i) => { F['s5_' + i] = bake(20, 20, () => { glow(0, 0, 9, i === 4 ? 'rgba(40,36,30,.5)' : col + '88'); poly([-5, 1, -3, -5, 3, -5.5, 6, -1, 4, 5, -2, 5.5], col); poly([-3, -5, 3, -5.5, 1, -1, -4, 0], 'rgba(255,255,255,.38)'); c.strokeStyle = 'rgba(20,16,12,.5)'; c.lineWidth = .6; c.beginPath(); c.moveTo(-5, 1); c.lineTo(-3, -5); c.lineTo(3, -5.5); c.lineTo(6, -1); c.lineTo(4, 5); c.lineTo(-2, 5.5); c.closePath(); c.stroke() }) });
  for (const h in SGART) SPR.gicon[h] = bake(30, 30, () => SGART[h](), 3);
  for (const id in ITEMS) SPR.iicon[id] = bake(34, 34, () => { const ic = ITEMS[id].ic; IART[ic[0]](ic[1]) }, 3);
  for (const k in SART) SPR.sicon[k] = bake(28, 28, () => SART[k](), 3);
}

/* —— 地面：每座山一种纸色、墨渍和点缀 —— */
const GROUND = {
  qingqiu: { base: '#cfc8a0', blot: ['rgba(110,130,70,.10)', 'rgba(250,240,200,.14)', 'rgba(90,110,60,.08)'], ink: 'rgba(60,80,40,.5)', deco: ['grass', 'grass', 'grass', 'flower', 'bush', 'rock'] },
  guishan: { base: '#c9c2b4', blot: ['rgba(90,84,76,.12)', 'rgba(240,236,226,.16)', 'rgba(120,100,80,.08)'], ink: 'rgba(60,54,48,.5)', deco: ['rock', 'rock', 'crag', 'deadtree', 'bone', 'grass'] },
  gouwu: { base: '#dde2e2', blot: ['rgba(140,160,180,.13)', 'rgba(255,255,255,.3)', 'rgba(100,120,150,.07)'], ink: 'rgba(70,84,100,.45)', deco: ['snow', 'snow', 'deadtree', 'rock', 'ice', 'snow'] },
  donghai: { base: '#d2cba8', blot: ['rgba(70,130,140,.11)', 'rgba(250,244,210,.16)', 'rgba(60,110,120,.08)'], ink: 'rgba(50,90,100,.5)', deco: ['pool', 'shell', 'reed', 'pool', 'rock', 'shell'] },
  buzhou: { base: '#c2a68a', blot: ['rgba(120,50,30,.12)', 'rgba(240,210,170,.14)', 'rgba(40,24,20,.1)'], ink: 'rgba(70,34,24,.55)', deco: ['crack', 'pillar', 'rock', 'ember', 'crack', 'bone'] },
  kunlun: { base: '#e2e6dc', blot: ['rgba(90,150,120,.12)', 'rgba(255,255,255,.3)', 'rgba(120,140,150,.08)'], ink: 'rgba(60,96,84,.5)', deco: ['snow', 'jade', 'crag', 'ice', 'jade', 'rock'] },
  daze: { base: '#b4bd9c', blot: ['rgba(40,80,70,.16)', 'rgba(220,230,190,.12)', 'rgba(60,70,40,.12)'], ink: 'rgba(40,64,48,.55)', deco: ['pool', 'reed', 'reed', 'pool', 'deadtree', 'bone'] },
  lingqiu: { base: '#cf9c76', blot: ['rgba(150,40,20,.16)', 'rgba(250,200,140,.14)', 'rgba(30,16,12,.14)'], ink: 'rgba(80,30,18,.6)', deco: ['ember', 'crack', 'ember', 'rock', 'deadtree', 'crack'] },
  youdu: { base: '#a8a2a6', blot: ['rgba(20,16,26,.2)', 'rgba(230,226,236,.1)', 'rgba(60,50,80,.12)'], ink: 'rgba(24,20,30,.65)', deco: ['crag', 'bone', 'deadtree', 'pillar', 'bone', 'rock'] },
  beiming: { base: '#cddce4', blot: ['rgba(40,90,130,.15)', 'rgba(255,255,255,.3)', 'rgba(30,60,100,.1)'], ink: 'rgba(40,76,110,.5)', deco: ['ice', 'snow', 'pool', 'ice', 'shell', 'ice'] },
};
const DECO = {
  jade(col) { for (let k = 0; k < 3; k++) { const x = -7 + k * 6 + rr(-1, 1), h = rr(6, 12); poly([x - 2.6, 5, x - .6, -h, x + 2.6, 5], 'rgba(70,150,120,.75)'); poly([x - .6, -h, x + 2.6, 5, x + .4, 5], 'rgba(200,240,220,.55)') } ell(0, 6, 10, 2.4, 'rgba(60,96,84,.25)') },
  grass(col) { for (let i = 0; i < 6; i++) tuft(rr(-5, 5), 4, -1.57 + rr(-.6, .6), rr(5, 11), 1.6, col, rr(-.3, .3)) },
  flower(col) { for (let i = 0; i < 4; i++) tuft(rr(-4, 4), 5, -1.57 + rr(-.5, .5), rr(5, 9), 1.4, col); for (let i = 0; i < 3; i++) { const x = rr(-6, 6), y = rr(-8, -2); dot(x, y, 2, 'rgba(200,90,90,.8)'); dot(x, y, .8, '#f4e0a0') } },
  bush(col) { for (let i = 0; i < 5; i++) dot(rr(-8, 8), rr(-4, 3), rr(4, 7), i % 2 ? 'rgba(80,110,60,.5)' : 'rgba(60,90,50,.45)'); for (let i = 0; i < 4; i++) dot(rr(-8, 8), rr(-5, 2), 1.2, 'rgba(180,60,50,.7)') },
  rock(col) { const w = rr(7, 13); poly([-w, 4, -w * .6, -w * .5, 0, -w * .8, w * .7, -w * .4, w, 4], 'rgba(60,56,50,.55)'); poly([-w * .6, -w * .5, 0, -w * .8, w * .2, -w * .1, -w * .4, 0], 'rgba(240,236,226,.35)'); c.strokeStyle = col; c.lineWidth = .9; c.beginPath(); c.moveTo(-w, 4); c.lineTo(-w * .6, -w * .5); c.lineTo(0, -w * .8); c.lineTo(w * .7, -w * .4); c.lineTo(w, 4); c.stroke() },
  crag(col) { for (let k = 0; k < 3; k++) { const x = -10 + k * 9, h = rr(12, 22); poly([x - 5, 6, x - 1, -h, x + 5, 6], 'rgba(70,64,58,.6)'); poly([x - 1, -h, x + 1.5, -h * .2, x - 2, 2], 'rgba(240,236,226,.3)') } },
  deadtree(col) { stroke2(0, 8, 1, -2, -1, -12, 3.4, 1.4, 'rgba(30,26,22,.8)'); stroke2(0, -4, -6, -9, -9, -14, 1.8, .5, 'rgba(30,26,22,.8)'); stroke2(0, -7, 5, -11, 8, -17, 1.8, .5, 'rgba(30,26,22,.8)'); stroke2(5, -11, 9, -11, 12, -13, 1.1, .4, 'rgba(30,26,22,.8)') },
  bone(col) { c.strokeStyle = 'rgba(244,238,220,.9)'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(-7, 2); c.lineTo(7, -2); c.stroke(); for (const [x, y] of [[-8, 1], [-7, 3.4], [8, -1], [7, -3.4]]) dot(x, y, 1.7, 'rgba(244,238,220,.9)'); for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(-2 + i * 4, 4, 5, Math.PI * 1.1, Math.PI * 1.9); c.stroke() } },
  snow(col) { ell(0, 2, rr(9, 15), rr(4, 6), 'rgba(255,255,255,.75)'); ell(2, 4, 10, 2.4, 'rgba(120,140,170,.25)') },
  ice(col) { for (let k = 0; k < 3; k++) { const x = -7 + k * 7, h = rr(8, 15); poly([x - 3, 5, x, -h, x + 3, 5], 'rgba(170,205,225,.7)'); poly([x, -h, x + 3, 5, x + .6, 5], 'rgba(255,255,255,.6)') } },
  pool(col) { ell(0, 0, rr(12, 20), rr(6, 9), 'rgba(70,130,140,.38)'); c.strokeStyle = 'rgba(240,250,250,.6)'; c.lineWidth = .8; c.beginPath(); c.ellipse(-2, -1, 7, 2.6, 0, 3.4, 5.6); c.stroke() },
  shell(col) { c.fillStyle = 'rgba(244,232,214,.9)'; c.beginPath(); c.arc(0, 2, 5, Math.PI, TAU); c.fill(); c.strokeStyle = 'rgba(160,110,90,.8)'; c.lineWidth = .6; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(0, 2); c.lineTo(Math.cos(Math.PI + i * Math.PI / 4) * 5, 2 + Math.sin(Math.PI + i * Math.PI / 4) * 5); c.stroke() } dot(9, 3, 1.4, 'rgba(244,232,214,.8)') },
  reed(col) { for (let i = 0; i < 5; i++) { const x = rr(-6, 6); stroke2(x, 6, x + rr(-2, 2), -4, x + rr(-5, 5), -14, 1.3, .5, 'rgba(70,100,70,.8)'); if (i % 2) ell(x + 1, -13, 1.3, 3, 'rgba(120,90,60,.8)', .3) } },
  crack(col) { c.strokeStyle = 'rgba(40,22,16,.6)'; c.lineWidth = 1.3; c.beginPath(); let x = -14, y = rr(-3, 3); c.moveTo(x, y); for (let i = 0; i < 6; i++) { x += rr(3, 7); y += rr(-5, 5); c.lineTo(x, y); if (i % 2) { c.lineTo(x + rr(-3, 3), y + rr(4, 8)); c.moveTo(x, y) } } c.stroke() },
  pillar(col) { poly([-6, 8, -5, -12, 2, -15, 6, -8, 6, 8], 'rgba(90,70,56,.7)'); poly([-5, -12, 2, -15, 1, 0, -5.5, 2], 'rgba(230,200,170,.3)'); c.strokeStyle = 'rgba(40,24,18,.6)'; c.lineWidth = .8; c.beginPath(); c.moveTo(-5.6, -4); c.lineTo(6, -3); c.moveTo(-5.8, 3); c.lineTo(6, 4); c.stroke(); poly([8, 8, 11, 2, 15, 8], 'rgba(90,70,56,.6)') },
  ember(col) { glow(0, 0, 12, 'rgba(224,117,45,.25)'); for (let i = 0; i < 4; i++) dot(rr(-6, 6), rr(-4, 4), rr(.8, 1.8), 'rgba(240,150,60,.85)'); ell(0, 2, 8, 3, 'rgba(30,18,14,.4)') },
};
const GT = 256;                         // 地面图案一格多少世界单位
function bakeGround(id, hell) {
  const key = hell ? id + '~' : id; if (SPR.ground[key]) return SPR.ground[key]; const P = GROUND[id], px = 2, cv = mkCv(GT * px, GT * px), g = cv.getContext('2d'); g.scale(px, px); seed(4242 + id.length * 97 + id.charCodeAt(0));
  g.fillStyle = P.base; g.fillRect(0, 0, GT, GT);
  // 大块墨渍（接缝处画九宫，保证能平铺）
  for (let i = 0; i < 26; i++) { const x = rnd() * GT, y = rnd() * GT, r = 18 + rnd() * 46, col = P.blot[i % 3]; for (let ox = -1; ox <= 1; ox++) for (let oy = -1; oy <= 1; oy++) { const gx = x + ox * GT, gy = y + oy * GT; if (gx < -r || gx > GT + r || gy < -r || gy > GT + r) continue; const gr = g.createRadialGradient(gx, gy, 0, gx, gy, r); gr.addColorStop(0, col); gr.addColorStop(1, col.replace(/[\d.]+\)$/, '0)')); g.fillStyle = gr; g.beginPath(); g.arc(gx, gy, r, 0, TAU); g.fill() } }
  // 纸的纤维、细点
  for (let i = 0; i < 900; i++) { g.fillStyle = i % 3 ? 'rgba(60,50,40,.07)' : 'rgba(255,255,255,.13)'; g.fillRect(rnd() * GT, rnd() * GT, .6 + rnd() * 1.6, .5) }
  for (let i = 0; i < 46; i++) { const x = 6 + rnd() * (GT - 12), y = 6 + rnd() * (GT - 12); g.strokeStyle = P.ink.replace(/[\d.]+\)$/, '.16)'); g.lineWidth = .8; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 2, y - 4, x + rnd() * 4, y - 5 - rnd() * 3); g.stroke() }
  // 炼狱：整片地发暗发青，渗着一滩滩尸水
  if (hell) { g.fillStyle = 'rgba(26,42,30,.5)'; g.fillRect(0, 0, GT, GT); for (let i = 0; i < 16; i++) { const x = rnd() * GT, y = rnd() * GT, r = 12 + rnd() * 30; for (let ox = -1; ox <= 1; ox++) for (let oy = -1; oy <= 1; oy++) { const gx = x + ox * GT, gy = y + oy * GT; if (gx < -r || gx > GT + r || gy < -r || gy > GT + r) continue; const gr = g.createRadialGradient(gx, gy, 0, gx, gy, r); gr.addColorStop(0, i % 4 ? 'rgba(46,92,40,.5)' : 'rgba(10,16,10,.5)'); gr.addColorStop(1, 'rgba(46,92,40,0)'); g.fillStyle = gr; g.beginPath(); g.arc(gx, gy, r, 0, TAU); g.fill() } } for (let i = 0; i < 90; i++) { g.fillStyle = 'rgba(160,210,90,.3)'; g.fillRect(rnd() * GT, rnd() * GT, 1 + rnd() * 1.4, 1) } }
  const pat = { cv, deco: {} };
  for (const k of new Set(P.deco)) pat.deco[k] = [0, 1, 2].map(v => { seed(900 + v * 13 + k.length * 7 + k.charCodeAt(1)); const sp = bake(46, 46, () => DECO[k](P.ink), 2); return hell ? tintWhite(sp, 'rgba(24,44,28,.55)') : sp });
  seed((Date.now() ^ 0x1234567) >>> 0);
  return SPR.ground[key] = pat;
}
function hash2(x, y) { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296 }
