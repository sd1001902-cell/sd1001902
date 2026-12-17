/* ================= 东方的器物（团本的祭坛大殿、野外的东土营地都用） ================= */
const BRZ3 = ['#3f6a5b', '#5d917c', '#2a4a41'], VERM3 = ['#a8382a', '#cc5a40', '#74221a'], GOLD2 = ['#dcae4c', '#b5802a'];
/* 青铜鼎：三足两耳，腹上一道饕餮纹。口沿在 -41（当 'brazier' 用时火正好从鼎口冒出来） */
function stDing(k, fire) {
  const { c } = k;
  k.ell(3, 2, 30, 8, 'rgba(0,0,0,.45)', 0);
  for (const [x, w] of [[0, 4], [-15, 5], [15, 5]]) k.shade(() => k.pth([x - w, -18, x + w, -18, x + w * .6, 0, x - w * .6, 0], 1), BRZ3[0], BRZ3[1], BRZ3[2], 1.6, 1.5);
  const body = () => { c.beginPath(); c.moveTo(-22, -38); c.lineTo(22, -38); c.bezierCurveTo(24, -24, 18, -15, 10, -14); c.lineTo(-10, -14); c.bezierCurveTo(-18, -15, -24, -24, -22, -38); c.closePath() };
  k.shade(body, BRZ3[0], BRZ3[1], BRZ3[2], 3, 1.8);
  c.save(); body(); c.clip(); c.fillStyle = '#28443c'; c.fillRect(-24, -34, 48, 8); c.strokeStyle = '#8fc0a4'; c.lineWidth = .9; for (const sx of [-1, 1]) { c.strokeRect(sx * 7 - 3, -32.6, 6, 5); c.strokeRect(sx * 16 - 3, -32.6, 6, 5) } k.ell(-7, -30.2, 1.2, 1.2, GOLD2[0], 0); k.ell(7, -30.2, 1.2, 1.2, GOLD2[0], 0); k.line([-24, -34, 24, -34], ST_INK, .9); k.line([-24, -26, 24, -26], ST_INK, .9); c.restore();
  for (const sx of [-1, 1]) { k.pth([sx * 12, -41, sx * 12, -50, sx * 19, -50, sx * 19, -41]); c.strokeStyle = ST_INK; c.lineWidth = 4.6; c.stroke(); c.strokeStyle = BRZ3[0]; c.lineWidth = 2.4; c.stroke() }
  k.shade(() => k.pth([-24, -42.5, 24, -42.5, 24, -38, -24, -38], 1), BRZ3[0], BRZ3[1], BRZ3[2], 1.2, 1.6);
  k.ell(0, -42.2, 19, 2.6, '#1a1210', 0); if (fire !== 0) k.ell(0, -42, 14, 1.8, 'rgba(255,170,70,.6)', 0);
}
/* 豆形的青铜灯：一根柱子托着一只浅盘（口沿在 -41，当 'brazier' 用） */
function stLamp(k) {
  k.ell(2, 1, 14, 4.4, 'rgba(0,0,0,.45)', 0);
  k.shade(() => k.pth([-12, 0, 12, 0, 8, -6, -8, -6], 1), BRZ3[0], BRZ3[1], BRZ3[2], 1.4, 1.5);
  k.limb([0, -6, 0, -34], 3.2, BRZ3[0], BRZ3[1]); k.ell(0, -20, 4, 2, BRZ3[0], 1.2);
  k.shade(() => { const c = k.c; c.beginPath(); c.moveTo(-13, -42); c.lineTo(13, -42); c.quadraticCurveTo(10, -34, 0, -33.5); c.quadraticCurveTo(-10, -34, -13, -42); c.closePath() }, BRZ3[0], BRZ3[1], BRZ3[2], 1.6, 1.6);
  k.ell(0, -42, 13, 2, '#1a1210', 1.2); k.ell(0, -41.8, 9, 1.2, 'rgba(255,170,70,.6)', 0);
}
/* 朱漆的大柱：石础、金箍、柱头一组斗拱 */
function stColumn(k, h) {
  const { c } = k; k.ell(4, 2, 30, 8, 'rgba(0,0,0,.45)', 0);
  k.shade(() => k.pth([-20, 2, 20, 2, 17, -14, -17, -14], 1), '#5a5650', '#7a766e', '#3a3632', 2.4, 1.8);
  k.shade(() => k.pth([-12, -14, 12, -14, 11, -h, -11, -h], 1), VERM3[0], VERM3[1], VERM3[2], 4, 1.9);
  for (const y of [-22, -h + 20]) k.shade(() => k.pth([-12.5, y, 12.5, y, 12.5, y - 5, -12.5, y - 5], 1), GOLD2[0], '#f2d080', GOLD2[1], 1.2, 1.3);
  k.shade(() => k.pth([-26, -h, 26, -h, 22, -h - 10, -22, -h - 10], 1), '#2f5a58', '#4a807a', '#1e3c3a', 2, 1.6);
  k.shade(() => k.pth([-14, -h - 10, 14, -h - 10, 12, -h - 22, -12, -h - 22], 1), '#5a3626', '#7a5034', '#3a2216', 2, 1.6);
  k.shade(() => k.pth([-34, -h - 22, 34, -h - 22, 30, -h - 30, -30, -h - 30], 1), '#2f5a58', '#4a807a', '#1e3c3a', 2, 1.6);
  for (const x of [-22, 0, 22]) k.ell(x, -h - 26, 2.2, 1.6, GOLD2[0], 0);
}
/* 燕尾旗：竖长一幅，杆顶一颗金珠，旗上一轮金日 */
function stBanner(k, h, col, col2) {
  const { c } = k; k.ell(2, 1, 10, 3.6, 'rgba(0,0,0,.4)', 0);
  k.limb([0, 4, 0, -h], 2.4, '#4e3222', '#6e4a32'); k.ell(0, -h - 3, 3, 3, GOLD2[0], 1.2);
  k.limb([-1, -h + 5, 28, -h + 6.5], 1.4, GOLD2[0]);
  k.shade(() => k.pth([2, -h + 7, 27, -h + 8, 26, -h + 62, 14.5, -h + 52, 3, -h + 64], 1), col[0], col[1], col[2], 2.4, 1.6);
  k.poly([2, -h + 7, 8, -h + 7.3, 8, -h + 58, 3, -h + 64], col2, 0);
  k.ell(15, -h + 26, 6.4, 6.4, GOLD2[0], 1.3); k.ell(15, -h + 26, 2.6, 2.6, col2, 0); k.line([9, -h + 42, 21, -h + 42], GOLD2[0], 1.4);
}

/* ================= 团本用的四套（按 G.bounds 的大小铺，场地多大都行） ================= */
/* —— 祭坛大殿：方石板地、正中一圈青铜回纹；两边朱漆大柱、青铜灯；北边三层石阶的祭台、朱门金钉、两尊大鼎 —— */
STAGE_SCENE.jitan = { n: '祭坛大殿', seed: 606,
  bake(k) {
    const { c, R, hw, hh, X0, X1, YT, round } = k, Y = k.Y, H0 = -hh * KY;
    stGround(k, { out: '#121110', outTex: [['30,28,24', .4], ['4,4,3', .5]], base: '#2c2e2a', edge: [4, 0], rim: .8, n: 80,
      tex: [['10,10,8', .18], ['70,74,64', .06]],
      decor(k) {
        const G = 100; for (let y = -hh - G; y < hh + G; y += G) for (let x = -hw - G; x < hw + G; x += G) { const v = R() * 10 - 5 | 0, q = [x + 2, Y(y + 2), x + G - 2, Y(y + 2), x + G - 2, Y(y + G - 2), x + 2, Y(y + G - 2)]; k.shade(() => k.pth(q, 1), 'rgb(' + (44 + v) + ',' + (46 + v) + ',' + (42 + v) + ')', 'rgb(' + (60 + v) + ',' + (62 + v) + ',' + (56 + v) + ')', 'rgb(' + (30 + v) + ',' + (31 + v) + ',' + (28 + v) + ')', 3, 1.3); if (R() < .1) stCracks(k, 1, .5, x + 10, x + G - 10, y + 10, y + G - 10) }
        /* 正中一道石板路（亮一点）通到祭台 */
        k.poly([-60, Y(-hh), 60, Y(-hh), 60, Y(hh + 40), -60, Y(hh + 40)], 'rgba(150,140,120,.07)', 0);
        /* 正中一圈青铜回纹（青绿，不用金色，免得跟分摊的金圈混） */
        const r0 = Math.min(hw, hh) * .5, r1 = r0 + 34; c.strokeStyle = 'rgba(23,17,13,.7)'; c.lineWidth = 2; for (const r of [r0, r1]) { c.beginPath(); c.ellipse(0, 0, r, r * KY, 0, 0, TAU); c.stroke() }
        c.strokeStyle = 'rgba(95,150,124,.4)'; c.lineWidth = 1.6; const n = Math.round(TAU * r0 / 34); for (let i = 0; i < n; i++) { const a = i / n * TAU, rm = (r0 + r1) / 2, px = Math.cos(a) * rm, py = Math.sin(a) * rm * KY; c.save(); c.translate(px, py); c.scale(1, KY); c.rotate(a + PI / 2); c.strokeRect(-8, -8, 16, 16); c.strokeRect(-3.4, -3.4, 6.8, 6.8); c.restore() }
        k.ell(0, 0, r0 * .3, r0 * .3 * KY, null, 1.6, 'rgba(95,150,124,.35)');
      } });
    /* 北边：屋檐、后墙、正中的朱门，三层石阶上两尊大鼎 */
    k.vgrad(X0, YT, X1 - X0, H0, [[0, '#070606'], [1, '#1c1814']]);
    const WT = H0 - 150; c.fillStyle = '#2a201a'; c.fillRect(X0, WT, X1 - X0, H0 - WT); for (let x = X0; x < X1; x += 64) { k.line([x, WT, x, H0], 'rgba(23,17,13,.6)', 1.4); k.poly([x + 6, WT + 14, x + 58, WT + 14, x + 58, H0 - 60, x + 6, H0 - 60], 'rgba(60,44,32,.5)', 1, 'rgba(23,17,13,.5)') }
    for (let x = X0 + 30; x < X1; x += 220) { if (Math.abs(x) < 160) continue; k.at(x, H0 - 30, () => stBanner(k, 110, ['#24465a', '#3a6a82', '#16303e'], GOLD2[0]), .9) }
    /* 屋檐（瓦垄、檐口朱红） */
    k.poly([X0, WT - 30, X1, WT - 30, X1, WT + 4, X0, WT + 4], '#2a3438', 1.8); c.save(); k.pth([X0, WT - 30, X1, WT - 30, X1, WT + 4, X0, WT + 4], 1); c.clip(); for (let x = X0; x < X1; x += 10) k.line([x, WT - 30, x, WT + 4], 'rgba(8,12,14,.5)', 1.1); c.fillStyle = 'rgba(255,222,170,.08)'; c.fillRect(X0, WT - 30, X1 - X0, 10); c.restore(); k.line([X0, WT + 3, X1, WT + 3], VERM3[0], 2.6);
    for (let x = X0 + 110; x < X1; x += 220) k.at(x, WT + 6, () => { k.line([0, 0, 0, 10], ST_INK, 1.2); k.ell(0, 18, 7, 8, '#c8482e', 1.4); k.ell(-1.6, 17, 3, 5, '#f08a52', 0); k.glow(0, 18, 30, '255,170,90', .3, 1) });
    /* 朱门 */
    k.shade(() => k.pth([-70, H0, -70, H0 - 128, 70, H0 - 128, 70, H0], 1), '#3a2a20', '#54402e', '#241a12', 3, 2);
    for (const sx of [-1, 1]) { k.shade(() => k.pth([sx * 4, H0, sx * 4, H0 - 120, sx * 62, H0 - 120, sx * 62, H0], 1), VERM3[0], VERM3[1], VERM3[2], 4, 1.8); for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) k.ell(sx * (14 + i * 13), H0 - 108 + j * 15, 2, 2, GOLD2[0], .8); k.ell(sx * 12, H0 - 60, 5, 5, null, 2.2, GOLD2[0]) }
    /* 三层石阶 */
    for (let i = 0; i < 3; i++) { const w = 260 - i * 50, y = H0 + 6 - i * 10; k.shade(() => k.pth([-w, y, w, y, w - 8, y - 10, -w + 8, y - 10], 1), '#4a4640', '#625e56', '#322f2a', 2, 1.6); k.line([-w + 8, y - 10, w - 8, y - 10], VERM3[0], 1.4) }
    for (const sx of [-1, 1]) k.at(sx * 170, H0 - 20, () => { stDing(k, 1); k.glow(0, -46, 60, '255,150,60', .35, 1); for (let i = 0; i < 3; i++) k.blob((i - 1) * 8, -48 - i * 3, 12, '255,170,80', .55, 1.4) }, 1.6);
    stVignette(k);
  },
  props(k, add, B) {
    const { hw, hh } = B, col = stSpr('jt_c', 80, 280, 40, 266, k => stColumn(k, 220), 611), lp = stSpr('jt_l', 40, 60, 20, 52, k => stLamp(k), 612);
    for (const sx of [-1, 1]) { for (let y = -hh + 60, i = 0; y < hh + 60; y += 220, i++) { add('tree', sx * (hw + 56), y, col); if (y + 110 < hh + 40) add('brazier', sx * (hw + 30), y + 110, lp, { ph: i * 2 + sx }) } }
  } };
/* —— 熔岩地窟：六角的玄武岩柱头铺成地，缝里透红；四周是结了壳的熔岩；北边岩壁上两道熔岩瀑 —— */
STAGE_SCENE.rongyan = { n: '熔岩地窟', seed: 707,
  bake(k) {
    const { c, R, hw, hh, X0, X1, YT } = k, Y = k.Y, H0 = -hh * KY;
    stGround(k, { out: '#1a0c08', outTex: [['120,40,14', .35], ['10,4,2', .6], ['60,18,8', .4]], base: '#232124', edge: [16, 26], rim: .8, n: 60,
      tex: [['8,8,10', .2], ['60,56,64', .06]],
      outer(k) {
        /* 熔岩：结了壳的黑块，缝里透亮 */
        c.fillStyle = '#7a2a10'; c.fillRect(X0, H0 - 20, X1 - X0, k.YB - H0 + 20); c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 50; i++) k.blob(k.rnd(X0, X1), k.rnd(H0, k.YB), 30 + R() * 50, '255,140,50', .25, .5); c.restore();
        for (let i = 0; i < 120; i++) { const x = k.rnd(X0, X1), y = k.rnd(H0 - 20, k.YB), r = 26 + R() * 46, a = []; for (let j = 0; j < 7; j++) { const t = j / 7 * TAU; a.push(x + Math.cos(t) * r * (.7 + R() * .3), y + Math.sin(t) * r * .45 * (.7 + R() * .3)) } k.shade(() => k.pth(a, 1), '#24120c', '#3a2016', '#140906', 2.4, 1.4) }
              },
      decor(k) {
        const r = 34, dx = r * 1.5, dy = r * Math.sqrt(3);
        for (let i = 0, x = -hw - 60; x < hw + 60; x += dx, i++) for (let y = -hh - 60 + (i % 2) * dy / 2; y < hh + 60; y += dy) { const v = R() * 12 - 6 | 0, q = []; for (let j = 0; j < 6; j++) { const t = j / 6 * TAU; q.push(x + Math.cos(t) * (r - 2.5), Y(y + Math.sin(t) * (r - 2.5))) } k.shade(() => k.pth(q, 1), 'rgb(' + (38 + v) + ',' + (36 + v) + ',' + (42 + v) + ')', 'rgb(' + (56 + v) + ',' + (54 + v) + ',' + (62 + v) + ')', 'rgb(' + (22 + v) + ',' + (21 + v) + ',' + (25 + v) + ')', 3, 1.3); if (R() < .05) { c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(255,110,40,.4)'; c.lineWidth = 1.4; k.pth(q, 1); c.stroke(); c.restore() } }
        stPebbles(k, 30, ['#3a3840', '#2c2a30'], -hw, hw, -hh, hh, 2, 4);
      } });
    /* 北边：黑岩壁、两道熔岩瀑、正中一个洞，顶上垂着钟乳石 */
    k.vgrad(X0, YT, X1 - X0, H0, [[0, '#060404'], [1, '#1e100c']]);
    stCliff(k, X0, X1, H0 + 2, 156, ['#2a2628', '#423c40', '#171416'], 0, { rub: ['#2a2628', '#423c40', '#171416'] });
    for (const x of [-hw * .55, hw * .5]) { const pf = () => { k.c.beginPath(); k.c.moveTo(x - 10, H0 - 158); k.c.lineTo(x + 10, H0 - 158); k.c.quadraticCurveTo(x + 22, H0 - 60, x + 30, H0 + 4); k.c.lineTo(x - 26, H0 + 4); k.c.quadraticCurveTo(x - 16, H0 - 60, x - 10, H0 - 158); k.c.closePath() }; k.shade(pf, '#e8642a', '#ffc070', '#a8341a', 5, 1.8); c.save(); pf(); c.clip(); for (let i = 0; i < 8; i++) { const xx = x + (R() - .5) * 30; k.line([xx, H0 - 158, xx + (xx - x) * .6, H0 + 4], 'rgba(60,14,6,.45)', 1.6) } c.restore(); k.glow(x, H0 - 10, 120, '255,110,40', .35, .6) }
    const cave = () => { c.beginPath(); c.moveTo(-60, H0 + 3); c.lineTo(-56, H0 - 60); c.quadraticCurveTo(-30, H0 - 100, 0, H0 - 102); c.quadraticCurveTo(32, H0 - 98, 58, H0 - 58); c.lineTo(62, H0 + 3); c.closePath() };
    cave(); c.fillStyle = '#080404'; c.fill(); c.save(); cave(); c.clip(); k.glow(0, H0, 80, '255,100,40', .3, 1); c.restore(); cave(); c.strokeStyle = ST_INK; c.lineWidth = 2.4; c.stroke();
    for (let x = X0 + 20; x < X1; x += 30 + R() * 40) { const l = 16 + R() * 34, y0 = YT + 6 + R() * 10; k.poly([x - 6, y0, x + 6, y0, x + 1, y0 + l, x, y0 + l + 4], '#241f22', 1.4) }
    stVignette(k);
  },
  props(k, add, B) {
    const { hw, hh } = B, ob = i => stSpr('ry_o' + i, 90, 130, 45, 120, k => stObsidian(k, 70 + i * 30), 701 + i), vt = stSpr('ry_v', 60, 40, 30, 30, k => { stRock(k, .7, ['#2a2628', '#423c40', '#171416'], 6); k.ell(0, -12, 7, 2.6, '#e8642a', 1.2) }, 711);
    for (const sx of [-1, 1]) for (let y = -hh + 40, i = 0; y < hh + 60; y += 170, i++) { add('p', sx * (hw + 50 + (i % 2) * 30), y, ob(i % 3)); if (i % 2) add('p', sx * (hw + 30), y + 80, vt, { glow: ['fire', 14, 40, .45], ph: i }) }
  } };
/* 黑曜石的尖：亮面带一点青紫的反光 */
function stObsidian(k, h) {
  const { R } = k; k.ell(4, 2, 34, 9, 'rgba(0,0,0,.45)', 0);
  for (const [x, hh, w, t] of [[-16, h * .55, 10, -.3], [14, h * .7, 11, .25], [0, h, 13, 0], [-4, h * .35, 9, -.6]]) { const a = [x - w, 2, x + t * hh * .3 - 1, -hh, x + w, 2]; k.shade(() => k.pth(a, 1), '#1c1a24', '#5a5478', '#0c0b10', 3, 1.7); k.line([x + t * hh * .3 - 1, -hh + 6, x - w * .3, -4], 'rgba(150,140,200,.35)', 1) }
}
/* —— 星骸穹顶：磨亮的黑石地上刻着一张星图；北墙嵌着一块还在发光的星骸，墙上开着看得见夜空的窗 —— */
STAGE_SCENE.xinghai = { n: '星骸穹顶', seed: 808,
  bake(k) {
    const { c, R, hw, hh, X0, X1, YT } = k, Y = k.Y, H0 = -hh * KY;
    stGround(k, { out: '#0a0a10', outTex: [['20,22,40', .5], ['2,2,4', .5]], base: '#1c1e2a', edge: [4, 0], rim: .8, n: 100,
      tex: [['6,6,10', .2], ['50,60,100', .07]],
      decor(k) {
        /* 一圈圈的石板，按半径分格 */
        const RM = Math.hypot(hw, hh) + 60; for (let r = 90, i = 0; r < RM; r += 110, i++) { const n = Math.max(6, Math.round(TAU * r / 120)), off = R() * TAU; c.strokeStyle = 'rgba(23,17,13,.8)'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(0, 0, r, r * KY, 0, 0, TAU); c.stroke(); for (let j = 0; j < n; j++) { const a = off + j / n * TAU; k.line([Math.cos(a) * r, Math.sin(a) * r * KY, Math.cos(a) * (r + 110), Math.sin(a) * (r + 110) * KY], 'rgba(23,17,13,.7)', 1.4) } c.strokeStyle = 'rgba(160,170,220,.06)'; c.lineWidth = 3; c.beginPath(); c.ellipse(0, -2, r + 3, (r + 3) * KY, 0, PI * 1.05, PI * 1.6); c.stroke() }
        /* 星图：几组星座，淡金的线连着星点（很淡，别抢机制的圈） */
        for (let g = 0; g < 9; g++) { const cx = k.rnd(-hw + 80, hw - 80), cy = k.rnd(-hh + 80, hh - 80), pts = []; for (let i = 0; i < 4 + (R() * 3 | 0); i++) pts.push([cx + (R() - .5) * 220, cy + (R() - .5) * 160]); for (let i = 1; i < pts.length; i++) k.line([pts[i - 1][0], Y(pts[i - 1][1]), pts[i][0], Y(pts[i][1])], 'rgba(220,190,120,.16)', 1.2); for (const p of pts) { k.ell(p[0], Y(p[1]), 3.4, 2.2, 'rgba(240,220,160,.4)', 0); k.ell(p[0], Y(p[1]), 1.4, 1, '#fff4d0', 0) } }
        c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 160; i++) k.ell(k.rnd(-hw, hw), Y(k.rnd(-hh, hh)), .8 + R(), .6, 'rgba(170,200,255,' + (.2 + R() * .4) + ')', 0); c.restore();
      } });
    /* 北墙：拱窗里是夜空，正中嵌着一块发光的星骸 */
    k.vgrad(X0, YT, X1 - X0, H0, [[0, '#06060a'], [1, '#161828']]);
    c.fillStyle = '#20222e'; c.fillRect(X0, H0 - 160, X1 - X0, 164); for (let y = H0 - 150; y < H0; y += 26) k.line([X0, y, X1, y], 'rgba(23,17,13,.5)', 1.1);
    for (let x = X0 + 60; x < X1; x += 150) { if (Math.abs(x) < 150) continue; const win = () => { c.beginPath(); c.moveTo(x - 30, H0 - 30); c.lineTo(x - 30, H0 - 110); c.quadraticCurveTo(x, H0 - 150, x + 30, H0 - 110); c.lineTo(x + 30, H0 - 30); c.closePath() }; win(); const g = c.createLinearGradient(0, H0 - 150, 0, H0 - 30); g.addColorStop(0, '#0c1230'); g.addColorStop(1, '#2a3060'); c.fillStyle = g; c.fill(); c.save(); win(); c.clip(); for (let i = 0; i < 14; i++) k.ell(x + (R() - .5) * 56, H0 - 40 - R() * 100, .8 + R(), .8 + R(), '#e8f0ff', 0); c.restore(); win(); c.strokeStyle = ST_INK; c.lineWidth = 4.4; c.stroke(); c.strokeStyle = '#5a5e72'; c.lineWidth = 2.2; c.stroke() }
    k.shade(() => k.pth([-58, H0 + 2, -58, H0 - 70, 58, H0 - 70, 58, H0 + 2], 1), '#0a0a12', '#141624', '#050508', 3, 2.2);
    k.at(0, H0 - 112, () => { k.glow(0, 0, 120, '110,205,255', .45, 1); k.ell(0, 0, 40, 38, '#2c3454', 2); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + .3; k.poly([Math.cos(a) * 10, Math.sin(a) * 10, Math.cos(a + .25) * 38, Math.sin(a + .25) * 36, Math.cos(a - .1) * 44, Math.sin(a - .1) * 42], i % 2 ? '#8fe2ff' : '#5a8ae0', 1.3) } k.ell(0, 0, 13, 13, '#e8fbff', 1.6); k.glow(0, 0, 40, '220,245,255', .5, 1) });
    for (const sx of [-1, 1]) k.limb([sx * 50, H0 - 160, sx * 64, H0 - 112, sx * 50, H0 - 66], 5, '#5a5e72', '#7a7e94');
    stVignette(k, 'rgba(4,4,8,');
  },
  props(k, add, B) {
    const { hw, hh } = B, sh = i => stSpr('xh_s' + i, 70, 150, 35, 140, k => stStarShard(k, .8 + i * .25), 801 + i);
    for (const sx of [-1, 1]) for (let y = -hh + 80, i = 0; y < hh + 60; y += 200, i++) add('p', sx * (hw + 50 + (i % 2) * 24), y, sh(i % 3), { glow: ['cyan', 70 + (i % 3) * 18, 60, .45], ph: i * 1.7 });
  } };
/* 悬在石座上的星骸碎块 */
function stStarShard(k, s) {
  k.ell(3, 2, 22, 6, 'rgba(0,0,0,.45)', 0);
  k.shade(() => k.pth([-16, 2, 16, 2, 12, -16, -12, -16], 1), '#3a3c4c', '#565a6e', '#22242e', 2, 1.6); k.line([-12, -10, 12, -10], 'rgba(23,17,13,.5)', 1);
  k.at(0, -60 * s, () => { for (const [x, y, h, w] of [[0, 0, 40, 11], [-10, 8, 22, 7], [10, 6, 26, 7]]) { const a = [x - w, y + 8, x, y - h, x + w, y + 8, x, y + 18]; k.shade(() => k.pth(a, 1), '#6aa8f0', '#c8f0ff', '#3a5ab0', 2.4, 1.6) } k.ell(0, 30, 10, 3, 'rgba(140,220,255,.3)', 0) }, s);
}
/* —— 古木根洞：苔地，四周是粗得像墙的老根；北边是神木的根脚，正中一个树洞；发光的菌子 —— */
STAGE_SCENE.gumu = { n: '古木根洞', seed: 909,
  bake(k) {
    const { c, R, hw, hh, X0, X1, YT, YB } = k, Y = k.Y, H0 = -hh * KY;
    const root = (a, w) => { k.limb(a, w, '#4a3626', '#6a4e36'); c.save(); k.pth(a); c.strokeStyle = 'rgba(23,17,13,.35)'; c.lineWidth = w * .25; c.setLineDash([6, 9]); c.stroke(); c.restore() };
    stGround(k, { out: '#10120c', outTex: [['30,36,22', .5], ['4,4,2', .5]], base: '#262a1e', edge: [16, 34], rim: .6,
      tex: [['8,10,6', .2], ['60,80,44', .1], ['70,56,36', .08]],
      outer(k) { for (let i = 0; i < 30; i++) { const sx = R() < .5 ? -1 : 1, y = k.rnd(H0, YB), x0 = sx * (hw + 30 + R() * 60), a = [x0, y]; let x = x0, yy = y; for (let j = 0; j < 4; j++) { x += sx * (30 + R() * 50); yy += (R() - .5) * 40; a.push(x, yy) } root(a, 10 + R() * 14) } },
      decor(k) {
        for (let i = 0; i < 90; i++) { const x = k.rnd(-hw, hw), y = Y(k.rnd(-hh, hh)); k.ell(x, y, 8 + R() * 22, 3 + R() * 7, 'rgba(70,100,50,' + (.2 + R() * .2) + ')', 0, null, (R() - .5) * .5) }
        /* 贴着地皮爬的细根（边上多，中间少） */
        for (let i = 0; i < 26; i++) { const sx = i % 2 ? 1 : -1, y0 = k.rnd(-hh, hh), a = [sx * (hw + 30), Y(y0)]; let x = sx * (hw + 30), y = y0; const n = 3 + (R() * 3 | 0); for (let j = 0; j < n; j++) { x -= sx * (30 + R() * 40); y += (R() - .5) * 50; a.push(x, Y(y)) } root(a, 3 + R() * 4) }
        for (let i = 0; i < 80; i++) k.ell(k.rnd(-hw, hw), Y(k.rnd(-hh, hh)), 2 + R() * 2.4, 1.2 + R(), ['#8a5a2a', '#a8743a', '#6a4a26'][i % 3], .8, null, R() * PI);
        c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 26; i++) { const x = k.rnd(-hw, hw), y = Y(k.rnd(-hh, hh)); k.blob(x, y, 24, '120,235,150', .1); k.ell(x, y, 2, 1.2, 'rgba(160,255,180,.6)', 0) } c.restore();
      } });
    /* 北边：神木的根脚，一根根粗根像墙，正中一个树洞 */
    k.vgrad(X0, YT, X1 - X0, H0, [[0, '#050604'], [1, '#141a10']]);
    c.fillStyle = '#2a1f16'; c.fillRect(X0, H0 - 170, X1 - X0, 174); for (let x = X0; x < X1; x += 14 + R() * 18) k.line([x, H0 - 170, x + (R() - .5) * 20, H0 - 90, x + (R() - .5) * 30, H0], 'rgba(23,17,13,.4)', 1.2);
    { const g = c.createLinearGradient(0, H0 - 170, 0, H0 - 60); g.addColorStop(0, 'rgba(5,6,4,.9)'); g.addColorStop(1, 'rgba(5,6,4,0)'); c.fillStyle = g; c.fillRect(X0, H0 - 172, X1 - X0, 112) }
    const buttress = (xt, xb, wt, wb, top) => k.shade(() => { c.beginPath(); c.moveTo(xt - wt, top); c.quadraticCurveTo(xt - wt * 1.6, (top + H0) / 2 + 10, xb - wb, H0 + 4); c.lineTo(xb + wb, H0 + 4); c.quadraticCurveTo(xt + wt * 2.2, (top + H0) / 2 - 10, xt + wt, top); c.closePath() }, '#4a3626', '#6a4e36', '#2c2016', 5, 1.9);
    for (const sx of [-1, 1]) for (let i = 6; i >= 0; i--) { const xt = sx * (100 + i * 70 + R() * 20), xb = xt + sx * (40 + i * 18), top = H0 - 150 + i * 6 - R() * 20; if (Math.abs(xt) > X1 + 60) continue; buttress(xt, xb, 12 + R() * 6, 18 + R() * 10, top); k.line([xt, top + 14, (xt + xb) / 2, (top + H0) / 2, xb - sx * 4, H0 - 4], 'rgba(23,17,13,.45)', 1.2) }
    k.poly([-88, H0 + 4, -70, H0 - 110, -30, H0 - 150, 30, H0 - 150, 72, H0 - 110, 90, H0 + 4], '#3e2e20', 2);
    const hole = () => { c.beginPath(); c.moveTo(-50, H0 + 3); c.quadraticCurveTo(-56, H0 - 70, -20, H0 - 104); c.quadraticCurveTo(0, H0 - 112, 22, H0 - 102); c.quadraticCurveTo(56, H0 - 70, 50, H0 + 3); c.closePath() };
    hole(); c.fillStyle = '#070805'; c.fill(); c.save(); hole(); c.clip(); k.glow(0, H0 - 10, 70, '120,235,150', .22, 1); c.restore(); hole(); c.strokeStyle = ST_INK; c.lineWidth = 2.4; c.stroke();
    for (let x = X0 + 20; x < X1; x += 40 + R() * 50) { const l = 20 + R() * 50; k.limb([x, H0 - 150, x + (R() - .5) * 8, H0 - 150 + l * .5, x + (R() - .5) * 6, H0 - 150 + l], 1.8, '#3e5a30') }
    for (let i = 0; i < 14; i++) { const x = k.rnd(X0, X1), y = H0 - k.rnd(20, 120); k.at(x, y, () => { k.ell(0, 0, 10, 3.4, '#9ad8a0', 1.2); k.ell(-2, -1, 5, 1.4, '#e0ffe4', 0) }); k.glow(x, y, 26, '120,235,150', .3, 1) }
    stVignette(k, 'rgba(4,5,3,');
  },
  props(k, add, B) {
    const { hw, hh } = B, ra = i => stSpr('gm_r' + i, 160, 190, 80, 176, k => stRootArch(k, i ? -1 : 1), 901 + i), mu = i => stSpr('gm_m' + i, 50, 44, 25, 36, k => stMushroom(k, 1 + i * .3), 911 + i);
    for (const sx of [-1, 1]) for (let y = -hh + 60, i = 0; y < hh + 60; y += 190, i++) { add('tree', sx * (hw + 70), y, ra(sx > 0 ? 1 : 0)); add('p', sx * (hw + 26), y + 95, mu(i % 2), { glow: ['green', 14, 40, .42], ph: i * 1.3 }) }
  } };
/* 拱起来的老根 */
function stRootArch(k, dir) {
  const { c } = k; k.ell(0, 2, 70, 13, 'rgba(0,0,0,.42)', 0);
  const band = (x0, x1, h, w0, w1) => { const pt = (t, off) => { const x = lerp(x0, x1, t), y = -Math.sin(t * PI) * h, w = lerp(w0, w1, t) * (1 - Math.sin(t * PI) * .25); return [x, y - off * w] }; const a = []; for (let i = 0; i <= 16; i++) a.push(...pt(i / 16, 1)); for (let i = 16; i >= 0; i--) a.push(...pt(i / 16, -.4)); return a };
  const a1 = band(-56 * dir, 52 * dir, 104, 26, 16), a2 = band(-26 * dir, 30 * dir, 52, 15, 10);
  k.shade(() => k.pth(a2, 1), '#54402c', '#745638', '#34261a', 3.4, 1.8);
  k.shade(() => k.pth(a1, 1), '#4a3626', '#6a4e36', '#2c2016', 4.4, 2);
  for (let i = 0; i < 6; i++) { const t = .2 + i * .1, x = lerp(-56 * dir, 52 * dir, t), y = -Math.sin(t * PI) * 104; k.line([x, y - 12, x + 4 * dir, y + 2], 'rgba(23,17,13,.45)', 1.1) }
  for (let i = 0; i < 5; i++) { const t = .3 + i * .09, x = lerp(-56 * dir, 52 * dir, t), y = -Math.sin(t * PI) * 104 - 20; k.limb([x, y + 4, x + 1, y + 18 + i * 3], 1.6, '#3e5a30') }
  k.ell(-10 * dir, -112, 22, 6, 'rgba(80,120,60,.8)', 1.2);
  for (const sx of [-1, 1]) k.limb([sx * 54 * dir, 0, sx * 66 * dir, 4, sx * 76 * dir, 2], 3, '#4a3626');
}
/* 发光的菌子 */
function stMushroom(k, s) {
  k.ell(2, 1, 16 * s, 4 * s, 'rgba(0,0,0,.4)', 0);
  for (const [x, h, r] of [[-7, 18, 8], [5, 26, 10], [12, 12, 6]]) { k.limb([x * s, 0, x * s, -h * s], 2.4 * s, '#d8e8d0'); k.shade(() => { const c = k.c; c.beginPath(); c.moveTo((x - r) * s, -h * s); c.quadraticCurveTo(x * s, (-h - r * 1.2) * s, (x + r) * s, -h * s); c.closePath() }, '#6ad8a0', '#c8ffe0', '#2a8a5a', 1.6 * s, 1.4); k.ell((x - r * .3) * s, (-h - r * .3) * s, 1.4 * s, 1 * s, '#f0fff4', 0) }
}

/* ================= 野外的东土营地（逐星）：毡帐、帷幄、竹棚、燕尾旗、篝火鼎、战鼓、兵器架，跟扶桑营一个味道 =================
   营地的人站在 (0,-40)（校尉 / 泽尉）、(-90,20)（货郎 / 渔娘）、(90,25)（猎手 / 寻踪），出生点在 (0,70)：这几处都空着。
   原来的大火盆压在校尉身上，挪到了西边，换成一尊青铜鼎（'brazier'，火从鼎口冒出来）。 */
const TILE3 = ['#34474d', '#4a6268', '#222d31'], WOOD3 = ['#6c4029', '#8c5a38', '#4a2a1a'], FELT3 = ['#c8ae84', '#e0caa0', '#987e5a'];
/* 起翘的瓦顶：两头翘，瓦垄，檐口一道朱红 */
function stRoof(k, w, h) {
  const { c } = k, hw = w / 2, rw = w * .26;
  const pf = () => { c.beginPath(); c.moveTo(-hw, -h * .34); c.quadraticCurveTo(-hw * .55, 1, 0, 1); c.quadraticCurveTo(hw * .55, 1, hw, -h * .34); c.quadraticCurveTo(hw * .6, -h * .4, rw, -h); c.lineTo(-rw, -h); c.quadraticCurveTo(-hw * .6, -h * .4, -hw, -h * .34); c.closePath() };
  k.shade(pf, TILE3[0], TILE3[1], TILE3[2], 3, 1.9);
  c.save(); pf(); c.clip(); for (let i = -7; i <= 7; i++) k.line([i * rw / 7.4, -h, i * hw / 6.6, 3], 'rgba(8,12,14,.42)', 1); c.restore();
  c.beginPath(); c.moveTo(-hw + 4, -h * .34 + 3.4); c.quadraticCurveTo(-hw * .55, 3.6, 0, 3.6); c.quadraticCurveTo(hw * .55, 3.6, hw - 4, -h * .34 + 3.4); c.strokeStyle = VERM3[0]; c.lineWidth = 2.4; c.stroke();
  k.poly([-rw - 8, -h - 7, -rw - 2, -h - 3.4, rw + 2, -h - 3.4, rw + 8, -h - 7, rw + 4, -h + 1.6, -rw - 4, -h + 1.6], TILE3[2], 1.5);
}
/* 帷幄：校尉的大帐，四根朱柱、起翘的瓦顶、两边帷帘挽起来，檐下挂两盏灯笼 */
function stPavilion(k) {
  const { c, R } = k; k.ell(6, 4, 96, 18, 'rgba(0,0,0,.42)', 0);
  k.shade(() => k.pth([-70, 0, 70, 0, 66, -10, -66, -10], 1), '#6e5a42', '#8a7254', '#4e3e2c', 2, 1.6);
  k.shade(() => k.pth([-56, -10, 56, -10, 56, -84, -56, -84], 1), '#a8865a', '#c4a272', '#7a5e3c', 4, 1.7);
  for (let x = -44; x <= 44; x += 14) k.line([x, -84, x, -10], 'rgba(23,17,13,.3)', 1);
  k.poly([-22, -10, 22, -10, 22, -70, -22, -70], '#2a1c14', 1.4); k.ell(0, -60, 9, 9, GOLD2[0], 1.3); k.ell(0, -60, 4, 4, VERM3[0], 0);
  for (const sx of [-1, 1]) { k.shade(() => k.pth([sx * 24, -84, sx * 52, -84, sx * 50, -10, sx * 40, -10, sx * 30, -40], 1), '#8a3a2a', '#a8503a', '#5e2418', 3, 1.6); k.limb([sx * 30, -42, sx * 44, -44], 1.4, GOLD2[0]) }
  for (const x of [-62, 62]) k.shade(() => k.pth([x - 4, -10, x + 4, -10, x + 4, -88, x - 4, -88], 1), VERM3[0], VERM3[1], VERM3[2], 2, 1.6);
  k.at(0, -86, () => stRoof(k, 168, 40));
  k.ell(0, -132, 3.4, 3.4, GOLD2[0], 1.2); k.line([0, -129, 0, -126], ST_INK, 1.4);
  for (const x of [-46, 46]) k.at(x, -78, () => { k.line([0, 0, 0, 6], ST_INK, 1.2); k.ell(0, 13, 6.6, 6.4, '#d2482e', 1.4); k.ell(-1.4, 12.4, 2.8, 4.6, '#f08a52', 0); k.line([0, 19.4, 0, 25], VERM3[0], 1.4) });
}
/* 毡帐：圆身圆顶，顶上一圈天窗，腰上一道朱红的花边，正门一块红门帘 */
function stYurt(k, s) {
  const { c, R } = k; k.at(0, 0, () => {
    k.ell(4, 3, 60, 13, 'rgba(0,0,0,.42)', 0);
    const wall = () => { c.beginPath(); c.moveTo(-50, 0); c.lineTo(-50, -34); c.lineTo(50, -34); c.lineTo(50, 0); c.quadraticCurveTo(0, 12, -50, 0); c.closePath() };
    k.shade(wall, FELT3[0], FELT3[1], FELT3[2], 5, 1.8);
    for (let x = -40; x <= 40; x += 13) k.line([x, -34, x - 4, 0 + Math.abs(x) * -.02 + 6], 'rgba(23,17,13,.25)', 1);
    const dome = () => { c.beginPath(); c.moveTo(-54, -32); c.quadraticCurveTo(-48, -76, 0, -80); c.quadraticCurveTo(48, -76, 54, -32); c.quadraticCurveTo(0, -24, -54, -32); c.closePath() };
    k.shade(dome, '#d8c096', '#eedcb4', '#a88e64', 5, 1.8);
    c.save(); dome(); c.clip(); for (let i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(i * 3, -80); c.quadraticCurveTo(i * 12, -60, i * 14, -28); c.strokeStyle = 'rgba(60,40,24,.35)'; c.lineWidth = 1.2; c.stroke() } c.restore();
    k.shade(() => { c.beginPath(); c.moveTo(-52, -34); c.quadraticCurveTo(0, -24, 52, -34); c.lineTo(51, -28); c.quadraticCurveTo(0, -18, -51, -28); c.closePath() }, VERM3[0], VERM3[1], VERM3[2], 1.4, 1.5);
    for (let x = -44; x <= 44; x += 11) k.ell(x, -27.5 + Math.abs(x) * .0 - (1 - (x / 50) ** 2) * 5, 1.6, 1.6, GOLD2[0], 0);
    k.ell(0, -78, 13, 4.4, '#6c4029', 1.5); k.ell(0, -79, 8, 2.4, '#2a1c14', 0);
    k.shade(() => { c.beginPath(); c.moveTo(-13, 6); c.lineTo(-13, -22); c.quadraticCurveTo(0, -30, 13, -22); c.lineTo(13, 6); c.quadraticCurveTo(0, 9, -13, 6); c.closePath() }, VERM3[0], VERM3[1], VERM3[2], 2.4, 1.6);
    k.line([-13, -14, 13, -14], GOLD2[0], 1.4); k.ell(0, -6, 3, 3, GOLD2[0], 1);
    for (const sx of [-1, 1]) k.line([sx * 50, -34, sx * 66, 4], 'rgba(60,40,24,.7)', 1.2);
  }, s);
}
/* 竹棚：四根竹竿撑一片草席顶，下面陶罐、挂着葫芦 */
function stShed(k) {
  const { c, R } = k; k.ell(4, 3, 54, 11, 'rgba(0,0,0,.4)', 0);
  const pole = (x, h) => { k.limb([x, 2, x, -h], 3, '#9aa04e', '#c0c470'); for (let y = -14; y > -h; y -= 16) k.line([x - 2.6, y, x + 2.6, y], ST_INK, 1.2) };
  pole(-40, 62); pole(36, 70);
  for (const [x, y, s, col] of [[-22, 0, 1.1, '#9a5a32'], [-4, 2, .9, '#7a4a2a'], [14, 0, 1.2, '#a8683a'], [28, 4, .8, '#6a5a48']]) k.at(x, y, () => { k.shade(() => { c.beginPath(); c.moveTo(-5, -20); c.lineTo(5, -20); c.quadraticCurveTo(12, -14, 10, -4); c.quadraticCurveTo(8, 1, 0, 1); c.quadraticCurveTo(-8, 1, -10, -4); c.quadraticCurveTo(-12, -14, -5, -20); c.closePath() }, col, '#c48a56', '#5a3420', 2, 1.5); k.ell(0, -20, 5, 1.6, '#2a1c14', 1.2); k.line([-9, -12, 9, -12], 'rgba(23,17,13,.45)', 1) }, s);
  k.shade(() => k.pth([-56, -54, 54, -66, 58, -58, -52, -44], 1), '#a88a52', '#c8aa6e', '#7a6038', 2.4, 1.7);
  c.save(); k.pth([-56, -54, 54, -66, 58, -58, -52, -44], 1); c.clip(); for (let x = -56; x < 60; x += 6) k.line([x, -70, x + 2, -40], 'rgba(60,40,20,.35)', 1); c.restore();
  for (const [x, l] of [[-20, 14], [0, 20], [24, 12]]) k.at(x, -50 + (x + 56) * -.1, () => { k.line([0, 0, 0, l], ST_INK, 1); k.shade(() => { c.beginPath(); c.arc(0, l + 4, 3.4, 0, TAU); c.moveTo(5.4, l + 12); c.arc(0, l + 12, 5.4, 0, TAU) }, '#d8a84a', '#f0cc70', '#a8782a', 1.2, 1.3); k.line([-2, l + 7.4, 2, l + 7.4], VERM3[0], 1.4) });
}
/* 战鼓：交叉的木架托着一面红鼓，金钉一圈 */
function stDrum(k) {
  const { c } = k; k.ell(3, 2, 28, 7, 'rgba(0,0,0,.42)', 0);
  k.limb([-20, 2, 14, -46], 3.4, WOOD3[0]); k.limb([20, 2, -14, -46], 3.4, WOOD3[0]);
  k.shade(() => { c.beginPath(); c.arc(0, -40, 25, 0, TAU) }, '#a8332a', '#c85040', '#74221a', 3, 1.8); k.ell(0, -40, 19.5, 19.5, '#ead9b2', 1.5); k.ell(-3, -43, 12, 12, '#f6ecd0', 0); k.ell(0, -40, 5, 5, VERM3[0], 1.2);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; k.ell(Math.cos(a) * 22.3, -40 + Math.sin(a) * 22.3, 1.5, 1.5, GOLD2[0], 0) }
  k.limb([22, -62, 34, -78], 2, WOOD3[1]); k.ell(21, -61, 3.4, 3.4, VERM3[0], 1.2);
}
/* 兵器架：戈、矛、钺 */
function stRack(k) {
  const { c } = k; k.ell(3, 2, 36, 7, 'rgba(0,0,0,.42)', 0);
  k.limb([-22, -6, 4, -86], 2.2, '#7a5236'); k.poly([4, -86, 0, -100, 5, -112, 9, -99], '#c8ccd0', 1.4); k.line([2, -84, -3, -74], VERM3[0], 2.6);
  k.limb([24, -6, 2, -92], 2.2, '#7a5236'); k.poly([4, -84, 22, -92, 24, -86, 6, -78], '#b9bec4', 1.4);
  k.limb([0, -4, 0, -96], 2.2, '#7a5236'); c.beginPath(); c.moveTo(-1, -82); c.quadraticCurveTo(-18, -78, -15, -96); c.quadraticCurveTo(-8, -90, -1, -92); c.closePath(); k.fs('#c8ccd0', 1.4);
  for (const sx of [-30, 30]) k.shade(() => k.pth([sx - 3, 2, sx + 3, 2, sx + 3, -46, sx - 3, -46], 1), WOOD3[0], WOOD3[1], WOOD3[2], 1.4, 1.5);
  for (const y of [-40, -14]) k.shade(() => k.pth([-34, y, 34, y, 34, y + 5.4, -34, y + 5.4], 1), WOOD3[1], '#a87a4e', WOOD3[0], 1.2, 1.5);
}
/* 一堆柴 */
function stWood(k) { k.ell(2, 2, 24, 6, 'rgba(0,0,0,.4)', 0); for (const [y, xs] of [[0, [-14, -5, 4, 13]], [-7, [-9, 0, 9]], [-14, [-4, 5]]]) for (const x of xs) { k.limb([x - 9, y, x + 9, y - 1], 4, '#7a5236', '#9a6e48'); k.ell(x + 9, y - 1, 2.6, 2.8, '#c8a070', 1) } }
/* 东土的营地：往 sceneField / sceneMarsh 的景物表里添东西。add(k, x, y, sp, o) 跟那两处的 add 一样 */
function campStar(add, cx, cy, zone) {
  const pv = stSpr('cp_pav', 210, 150, 105, 138, k => stPavilion(k), 1301), yt = stSpr('cp_yurt', 140, 100, 70, 88, k => stYurt(k, 1), 1302), sh = stSpr('cp_shed', 130, 100, 62, 86, k => stShed(k), 1303);
  const bn = stSpr('cp_ban', 50, 150, 14, 140, k => stBanner(k, 128, VERM3, '#5a1a14'), 1304), dg = stSpr('cp_ding', 70, 70, 35, 58, k => stDing(k), 1305), dr = stSpr('cp_drum', 70, 90, 35, 82, k => stDrum(k), 1306), rk = stSpr('cp_rack', 80, 120, 40, 110, k => stRack(k), 1307), wd = stSpr('cp_wood', 54, 30, 27, 22, k => stWood(k), 1308);
  add('p', cx + 10, cy - 175, pv); add('p', cx - 205, cy - 100, yt); add('p', cx + 210, cy - 92, yt);
  add('p', cx - 96, cy - 112, bn); add('p', cx + 112, cy - 106, bn);
  add('brazier', cx - 196, cy + 50, dg, { ph: 1, big: 1 }); add('p', cx - 160, cy + 74, wd);
  add('p', cx + 200, cy + 58, dr); add('p', cx - 285, cy - 18, rk); add('p', cx + 290, cy - 10, sh);
  if (zone === 'marsh') { const SB = sceneBS()[1], lan = spr('lantern', () => bakeLantern(SB)), bb = spr('bamboo1', () => bakeBamboo(741, Math.min(SB, 1.6))); add('p', cx - 250, cy + 70, lan, { glow: ['gold', 48, 64, .5], ph: 1 }); add('p', cx + 255, cy + 90, lan, { glow: ['gold', 48, 64, .5], ph: 3 }); add('tree', cx - 330, cy - 130, bb, { sc: .9 }); add('tree', cx + 340, cy - 140, bb, { sc: .9 }) }
  return true;
}

/* —— 景物的小图：按 key 缓存（key 里带烤图倍率，免得 FX.low 换倍率后拿到旧图） —— */
function stSpr(key, w, h, ax, ay, fn, sd) { const SB = sceneBS()[1]; return spr('st_' + key + '_' + SB, () => { const cv = mkCv(w * SB, h * SB), c = cv.getContext('2d'); c.scale(SB, SB); c.translate(ax, ay); c.lineJoin = 'round'; c.lineCap = 'round'; fn(stKit(c, mkRng(sd || 1))); return { cv, ax, ay, w, h } }) }

/* ================= 选场景、烤图 ================= */
const STAGE_MAP = { xiong: ['jiaolin', 'huochao', 'duanya', 'shuangqin', 'xiongtan'], ruins: ['qianting', 'yuanchao'] };      /* 没在关卡数据里写 scene 的副本按第几关查这张表；星陨遗迹后三关（晶廊、兽栏、封印大厅）本来就各有样子，照旧 */
let STAGE_G = null;
function stageSceneName(G) { const S = G.stage; if (!S) return ''; if (S.scene && STAGE_SCENE[S.scene]) return S.scene; const m = STAGE_MAP[G.dgId], n = m && m[G.stageI]; return n && STAGE_SCENE[n] ? n : '' }
function stageBounds(G) { const B = G.bounds || { t: 'r', w: HALL.w, h: HALL.h }; return B.t === 'c' ? { hw: B.r, hh: B.r, round: 1 } : { hw: B.w / 2, hh: B.h / 2, round: 0 } }
/* 整张底图：四边各留一圈（北边多留，画立面） */
function bakeStage(name, B, BS, S, extra=0) {
  const D = STAGE_SCENE[name], mx = 150, top = 260, bot = 170, ox = B.hw + mx, oy = B.hh + top, W = B.hw * 2 + mx * 2, H = B.hh * 2 + top + bot;
  const cv = mkCv(W * BS, (H + extra) * KY * BS), c = cv.getContext('2d'); c.fillStyle = '#060607'; c.fillRect(0, 0, cv.width, cv.height);
  c.setTransform(BS, 0, 0, BS, ox * BS, oy * KY * BS); c.lineJoin = 'round'; c.lineCap = 'round';
  const k = stKit(c, mkRng(D.seed || 7)); Object.assign(k, { hw: B.hw, hh: B.hh, round: B.round, X0: -ox, X1: W - ox, YT: -oy * KY, YB: (H - oy) * KY });
  D.bake(k, S || {});
  return { cv, ox, oy, bs: BS };
}
/* 换场地：有对得上的场景就画它，返回 true；没有返回 false（照旧走 sceneSeal / sceneHall） */
function sceneStage(G) {
  const n = stageSceneName(G); if (!n) { STAGE_G = null; return false }
  const B = stageBounds(G), [BS] = sceneBS(), key = 'st_' + n + '_' + B.hw + 'x' + B.hh + (B.round ? 'c' : '') + '_' + BS; if (SCENE.key === key) return true;
  SCENE.g = STAGE_G = null; SCENE.g = STAGE_G = bakeStage(n, B, BS, G.stage); SCENE.kind = 'room'; SCENE.key = key;
  SCENE.lim = { x0: -B.hw - 90, x1: B.hw + 90, y0: -B.hh - 250, y1: B.hh + 110 };
  const P = []; STAGE_SCENE[n].props(null, (k, x, y, sp, o) => P.push(Object.assign({ k, x, y, sp }, o)), B, G.stage); SCENE.props = P.sort((a, b) => a.y - b.y);
  return true;
}

/* ================= 第四个小副本「流波海墟」的五套场景（帮手「丑」，2026-12-15） =================
   照丙的 34_stage.js 的做法加在 STAGE_SCENE 里（关卡数据写 scene: 'lb_…'），用丙的零件（stKit、stGround、stCliff、stRock、stSpire、stPebbles、stCracks、stBone、stLamp、stBanner、stSpr），
   另加几样海边的零件（礁石、珊瑚、海带、贝壳、浪花、雷鼓、鲸骨），都在这个文件里，没改丙的场景。
   东海的味道：湿沙、礁石、海带、贝壳、青白的雷光、深蓝的海；墨线 #17110d 勾边、平涂、亮面左上暗面右下，点一点金和朱红。 */
const LB_ROCK = ['#3a4448', '#56666c', '#20282c'], LB_SAND = ['#5a5446', '#786e5a', '#3a3428'];
/* —— 零件（都画在原点，往上是负） —— */
function lbCoral(k, s, col, hi) {      // 一丛分叉的珊瑚
  const { R } = k; const br = (x, y, a, l, w, d) => { if (d > 3 || l < 4) return; const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l; k.limb([x, y, (x + x2) / 2 + (R() - .5) * 3, (y + y2) / 2, x2, y2], w, col, hi); br(x2, y2, a - .45 - R() * .3, l * .72, w * .72, d + 1); br(x2, y2, a + .4 + R() * .3, l * .68, w * .7, d + 1) };
  k.ell(2 * s, 1, 20 * s, 5 * s, 'rgba(0,0,0,.4)', 0); for (const a of [-1.9, -1.55, -1.2]) br(0, 0, a + (R() - .5) * .2, (13 + R() * 6) * s, 3.6 * s, 0);
}
function lbKelp(k, h, dir, col) {      // 几条海带，从地上往上飘
  const { R } = k; for (let i = 0; i < 4; i++) { const x0 = (i - 1.5) * 5, a = [x0, 0]; let x = x0, y = 0; for (let j = 0; j < 6; j++) { y -= h / 6; x += dir * (2 + R() * 4) + Math.sin(j * 1.3 + i) * 4; a.push(x, y) } k.limb(a, 3.4 - i * .3, col || '#2e5a3a', '#4e8a5a') }
}
function lbShell(k, x, y, s, a, col) {      // 地上一枚扇贝（压扁）
  k.at(x, y, () => { const { c } = k; c.scale(1, KY * 1.3); c.beginPath(); c.moveTo(0, 4); c.lineTo(-8, -3); c.quadraticCurveTo(0, -10, 8, -3); c.closePath(); k.fs(col || '#d8c0a0', 1.2); for (const dx of [-4, 0, 4]) k.line([0, 4, dx, -6], 'rgba(23,17,13,.5)', .9) }, s, a);
}
function lbConch(k, s) {      // 一只大海螺（站着的景物）
  const { c } = k; k.ell(3 * s, 1, 18 * s, 5 * s, 'rgba(0,0,0,.4)', 0);
  k.shade(() => { c.beginPath(); c.moveTo(-14 * s, 0); c.quadraticCurveTo(-16 * s, -18 * s, 0, -26 * s); c.quadraticCurveTo(10 * s, -16 * s, 14 * s, 0); c.closePath() }, '#c89a6a', '#e8c8a0', '#8a6040', 3 * s, 1.6);
  for (let i = 1; i < 4; i++) k.line([-14 * s + i * 4 * s, -2 * s, -8 * s + i * 4 * s, -20 * s + i * 4 * s], 'rgba(23,17,13,.5)', 1.1);
  k.ell(6 * s, -4 * s, 5 * s, 3 * s, '#f0d8c0', 1.2);
}
function lbFoam(k, x, y, w, a) {      // 一道白浪（压扁的坐标）
  const { R } = k, p = [x - w / 2, y]; for (let i = 1; i <= 6; i++) p.push(x - w / 2 + w * i / 6, y - (i % 2 ? 3 + R() * 3 : 0)); k.line(p, 'rgba(230,245,250,' + (a || .5) + ')', 1.6);
}
function lbSea(k, x0, x1, y0, y1, deep) {      // 一片海：竖着的渐变，一道道浪
  const { R } = k; k.vgrad(x0, y0, x1 - x0, y1, [[0, deep ? '#06101a' : '#0c1c2a'], [1, deep ? '#123048' : '#1e4058']]);
  for (let i = 0; i < 46; i++) lbFoam(k, k.rnd(x0, x1), k.rnd(Math.min(y0, y1), Math.max(y0, y1)), 30 + R() * 60, .12 + R() * .2);
}
function lbDrum(k, s) {      // 雷鼓：夔皮蒙的大鼓，架在两根朱漆柱子中间，鼓面一圈雷纹，旁边斜插一根骨槌
  const { c } = k, L = ST_INK;
  for (const sx of [-1, 1]) { k.shade(() => k.pth([sx * 62 * s, 0, sx * 70 * s, 0, sx * 70 * s, -118 * s, sx * 62 * s, -118 * s], 1), '#a8382a', '#cc5a40', '#74221a', 2.5 * s, 1.8); k.ell(sx * 66 * s, -120 * s, 7 * s, 3 * s, '#dcae4c', 1.4) }
  k.shade(() => { c.beginPath(); c.ellipse(0, -68 * s, 56 * s, 50 * s, 0, 0, TAU) }, '#3e4a4c', '#5a6a6c', '#232c2e', 5 * s, 2.2);      // 鼓身（苍灰的夔皮）
  k.ell(0, -68 * s, 44 * s, 40 * s, '#5a6862', 1.6); k.ell(-6 * s, -74 * s, 30 * s, 22 * s, 'rgba(255,255,255,.07)', 0);
  c.save(); c.strokeStyle = '#8fd8ff'; c.lineWidth = 2 * s; c.beginPath(); for (let i = 0; i < 12; i++) { const a = i * TAU / 12, r1 = 30 * s, r2 = 38 * s; c.moveTo(Math.cos(a) * r1, -68 * s + Math.sin(a) * r1); c.lineTo(Math.cos(a + .2) * r2, -68 * s + Math.sin(a + .2) * r2); c.lineTo(Math.cos(a + .35) * r1, -68 * s + Math.sin(a + .35) * r1) } c.stroke(); c.restore();      // 一圈折线雷纹
  for (let i = 0; i < 16; i++) { const a = i * TAU / 16; k.ell(Math.cos(a) * 52 * s, -68 * s + Math.sin(a) * 47 * s, 2.2 * s, 2.2 * s, '#dcae4c', 1) }      // 鼓钉
  k.limb([40 * s, -20 * s, 70 * s, -96 * s], 4 * s, '#e8dcc0', '#fff6e0'); k.ell(70 * s, -98 * s, 6 * s, 6 * s, '#e8dcc0', 1.4);      // 骨槌
  k.line([-70 * s, -60 * s, 70 * s, -60 * s], L, 0);
}
function lbRib(k, h, dir) {      // 一根大鱼骨（肋骨）弯着插在地上
  k.ell(0, 2, 16, 4, 'rgba(0,0,0,.4)', 0); k.limb([0, 0, dir * 10, -h * .45, dir * 34, -h * .8, dir * 60, -h], 8, '#d8cfb8', '#f2ead6'); k.limb([0, 0, dir * 10, -h * .45, dir * 34, -h * .8, dir * 60, -h], 2, 'rgba(23,17,13,.25)');
}
function lbReefRock(k, s, coral) { stRock(k, s, LB_ROCK, 8, 'rgba(70,110,90,.6)'); const { R } = k; for (let i = 0; i < 5; i++) k.ell((R() - .5) * 26 * s, -(4 + R() * 16) * s, 2.2 * s, 1.8 * s, '#e8e0d0', 1); if (coral) k.at((k.R() - .5) * 10 * s, -16 * s, () => lbCoral(k, .7 * s, coral, '#f0a080')) }
/* 地上通用的海边装饰：水洼、贝壳、海带、碎石 */
function lbBeach(k, o) {
  const { c, R, hw, hh } = k, Y = k.Y; o = o || {};
  for (let i = 0; i < (o.pools || 12); i++) { const x = k.rnd(-hw + 50, hw - 50), y = Y(k.rnd(-hh + 50, hh - 50)), r = 18 + R() * 34; k.ell(x, y, r, r * .42, 'rgba(30,70,90,.6)', 1.1, 'rgba(23,17,13,.5)'); k.ell(x + r * .2, y + r * .05, r * .55, r * .18, 'rgba(110,170,190,.2)', 0); c.strokeStyle = 'rgba(200,235,245,.3)'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(x - r * .1, y - r * .05, r * .7, r * .25, 0, PI * 1.1, PI * 1.7); c.stroke() }
  for (let i = 0; i < (o.shells || 26); i++) lbShell(k, k.rnd(-hw, hw), Y(k.rnd(-hh, hh)), .7 + R() * .6, R() * TAU, ['#d8c0a0', '#e8b0a0', '#c8c8d0', '#b8a080'][i % 4]);
  c.lineCap = 'round'; for (let i = 0; i < (o.weed || 40); i++) { const x = k.rnd(-hw, hw), y = Y(k.rnd(-hh, hh)), a = R() * TAU; k.line([x, y, x + Math.cos(a) * 9, y + Math.sin(a) * 4, x + Math.cos(a + .6) * 16, y + Math.sin(a + .6) * 6], 'rgba(40,90,60,.55)', 2) }
  stPebbles(k, o.peb || 40, o.pebc || ['#4a5458', '#3c464c', '#5a666c'], -hw, hw, -hh, hh, 2, 5);
}
/* —— 一 · 碎礁滩：湿黑的沙滩，水洼、贝壳、海带；北边是被星骸砸断的礁崖，崖脚白浪拍上来 —— */
STAGE_SCENE.lb_jiao = { n: '碎礁滩', seed: 701,
  bake(k) {
    const { c, R, hw, hh, X0, X1, YT } = k, Y = k.Y, H0 = -hh * KY;
    stGround(k, { out: '#0e161a', outTex: [['20,40,52', .5], ['4,6,8', .5]], base: '#33332c', edge: [14, 26], rim: .55,
      tex: [['20,22,20', .22], ['90,86,70', .1], ['40,60,60', .14]],
      decor(k) { stCracks(k, 20, .3, -hw, hw, -hh, hh); for (let i = 0; i < 30; i++) k.blob(k.rnd(-hw, hw), Y(k.rnd(-hh, hh)), 40 + R() * 50, '20,30,34', .25); lbBeach(k, { pools: 14, shells: 30, weed: 46 });
        for (const [x, y] of [[-hw + 90, -hh + 150], [hw - 120, -60], [-hw + 140, hh - 90], [hw - 90, hh - 120]]) k.at(x, Y(y), () => lbReefRock(k, .7, '#c85a4a')) } });
    k.vgrad(X0, YT, X1 - X0, H0, [[0, '#05080c'], [1, '#14222c']]);
    for (let i = 0; i < 3; i++) { const x = k.rnd(-hw, hw); c.save(); c.globalCompositeOperation = 'lighter'; k.line([x, YT + 20, x + 14, YT + 70, x - 6, YT + 110], 'rgba(160,220,255,.25)', 2); c.restore() }      // 远处海上的雷
    stCliff(k, X0, X1, H0 + 2, 150, ['#323c40', '#4c5a60', '#1a2226'], 70, { moss: 'rgba(60,100,80,.5)' });
    k.poly([-70, H0 + 3, -46, H0 - 90, 46, H0 - 96, 70, H0 + 3], '#0a1420', 1.8);      // 崖上砸开的豁口，透出夜海
    lbSea(k, -46, 46, H0 - 90, H0, 1); k.glow(0, H0 - 50, 60, '120,200,255', .25, 1);
    for (let i = 0; i < 26; i++) lbFoam(k, k.rnd(X0, X1), H0 + 2 + R() * 6, 40 + R() * 50, .5 + R() * .3);      // 崖脚的白浪
    stVignette(k);
  },
  props(k, add, B) {
    const { hw, hh } = B, rk = i => stSpr('lbj_r' + i, 100, 90, 50, 74, k => lbReefRock(k, 1 + i * .25, i % 2 ? '#c85a4a' : '#d89060'), 711 + i), kp = i => stSpr('lbj_k' + i, 60, 110, 30, 102, k => lbKelp(k, 80 + i * 14, i ? 1 : -1), 721 + i);
    for (const sx of [-1, 1]) { add('p', sx * (hw + 50), -hh + 90, rk(0)); add('tree', sx * (hw + 40), -hh + 250, kp(sx > 0 ? 1 : 0)); add('p', sx * (hw + 60), 40, rk(1)); add('tree', sx * (hw + 30), hh - 150, kp(sx > 0 ? 0 : 1)); add('p', sx * (hw + 44), hh + 20, rk(2)) }
    add('p', -220, hh + 70, rk(1)); add('p', 240, hh + 66, rk(0));
  } };
/* —— 二 · 雷鼓台：流波山顶的石台，地上一大圈雷纹，石缝里透着青白的电；北边雷云压顶，正中架着夔皮蒙的雷鼓 —— */
STAGE_SCENE.lb_gu = { n: '雷鼓台', seed: 702,
  bake(k) {
    const { c, R, hw, hh, X0, X1, YT } = k, Y = k.Y, H0 = -hh * KY;
    stGround(k, { out: '#0c1014', outTex: [['24,32,40', .5], ['4,4,6', .5]], base: '#3a4044', edge: [10, 18], rim: .6,
      tex: [['16,18,20', .2], ['90,100,110', .07]],
      decor(k) {
        const G = 96, P = []; for (let j = -6; j <= 6; j++) for (let i = -8; i <= 8; i++) P.push([i * G + (R() - .5) * 20, j * G + (R() - .5) * 20]);      // 方石板
        for (const [x, y] of P) { const v = R() * 10 - 5, q = [x + 3, Y(y + 3), x + G - 3, Y(y + 3), x + G - 3, Y(y + G - 3), x + 3, Y(y + G - 3)]; k.shade(() => k.pth(q, 1), 'rgb(' + (56 + v | 0) + ',' + (62 + v | 0) + ',' + (66 + v | 0) + ')', 'rgb(' + (74 + v | 0) + ',' + (80 + v | 0) + ',' + (84 + v | 0) + ')', 'rgb(' + (38 + v | 0) + ',' + (42 + v | 0) + ',' + (46 + v | 0) + ')', 3, 1.3) }
        c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 18; i++) { const x = k.rnd(-hw, hw), y = k.rnd(-hh, hh), a = [x, Y(y)]; let xx = x, yy = y; for (let j = 0; j < 4; j++) { xx += (R() - .5) * 60; yy += (R() - .5) * 40; a.push(xx, Y(yy)) } k.line(a, 'rgba(120,200,255,.35)', 3); k.line(a, 'rgba(220,245,255,.6)', 1) } c.restore();      // 石缝里的电
        const cy = -140; for (const r of [150, 205, 260]) { c.strokeStyle = 'rgba(120,190,230,.22)'; c.lineWidth = 3; c.beginPath(); c.ellipse(0, Y(cy), r, r * KY, 0, 0, TAU); c.stroke() }      // 夔站的那一圈：三道刻出来的雷纹圈
        c.strokeStyle = 'rgba(140,210,240,.25)'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 24; i++) { const a = i * TAU / 24, r1 = 170, r2 = 190; c.moveTo(Math.cos(a) * r1, Y(cy + Math.sin(a) * r1)); c.lineTo(Math.cos(a + .1) * r2, Y(cy + Math.sin(a + .1) * r2)); c.lineTo(Math.cos(a + .2) * r1, Y(cy + Math.sin(a + .2) * r1)) } c.stroke();
        stCracks(k, 26, .4, -hw, hw, -hh, hh); stPebbles(k, 30, ['#4a5054', '#5a6064', '#3a4044'], -hw, hw, -hh, hh, 2, 4);
      } });
    k.vgrad(X0, YT, X1 - X0, H0, [[0, '#04060a'], [.6, '#141c28'], [1, '#2a3444']]);
    for (let i = 0; i < 26; i++) k.blob(k.rnd(X0, X1), H0 - k.rnd(40, 200), 70 + R() * 110, i % 2 ? '50,60,80' : '14,18,26', .55, .45);      // 雷云
    c.save(); c.globalCompositeOperation = 'lighter'; for (const x of [-hw * .7, -hw * .25, hw * .45, hw * .8]) { let xx = x, yy = YT + 30; const a = [xx, yy]; for (let j = 0; j < 6; j++) { xx += (R() - .5) * 40; yy += 26; a.push(xx, yy) } k.line(a, 'rgba(140,210,255,.3)', 5); k.line(a, 'rgba(240,250,255,.8)', 1.6) } c.restore();
    k.poly([X0, H0 + 4, X0, H0 - 30, -120, H0 - 40, -90, H0 - 8, 90, H0 - 8, 120, H0 - 40, X1, H0 - 34, X1, H0 + 4], '#20262c', 1.8);      // 台子北沿
    for (let i = 0; i < 5; i++) { const y = H0 - i * 8, w = 120 - i * 10; k.poly([-w, y, w, y, w - 4, y - 7, -w + 4, y - 7], i % 2 ? '#404850' : '#4a525a', 1.3) }      // 石阶
    k.at(0, H0 - 14, () => lbDrum(k, .8)); k.glow(0, H0 - 70, 110, '140,210,255', .22, 1);
    for (const sx of [-1, 1]) k.at(sx * (hw * .55), H0 - 6, () => stBanner(k, 120, '#2a5a7a', '#8fd8ff'));
    stVignette(k);
  },
  props(k, add, B) {
    const { hw, hh } = B, lp = stSpr('lbg_l', 40, 90, 20, 82, k => stLamp(k), 731), rk = i => stSpr('lbg_r' + i, 100, 80, 50, 66, k => stRock(k, 1 + i * .25, ['#3a4246', '#566066', '#20262a']), 741 + i), bn = i => stSpr('lbg_b' + i, 60, 170, 30, 160, k => stBanner(k, 140, i ? '#2a5a7a' : '#7a2a24', '#dcae4c'), 751 + i);
    for (const sx of [-1, 1]) { add('p', sx * (hw + 36), -hh + 70, lp, { glow: ['cyan', 60, 50, .5], ph: sx }); add('p', sx * (hw + 60), -hh + 240, bn(sx > 0 ? 1 : 0)); add('p', sx * (hw + 40), 30, rk(0)); add('p', sx * (hw + 36), hh - 120, lp, { glow: ['cyan', 60, 50, .5], ph: sx * 2 }); add('p', sx * (hw + 56), hh + 30, rk(1)) }
  } };
/* —— 三 · 潮音洞：海蚀洞，湿黑的石头、浅浅的水、发蓝光的海藻；北边洞壁上一个大口子透着海水的光，顶上垂着钟乳石 —— */
STAGE_SCENE.lb_dong = { n: '潮音洞', seed: 703,
  bake(k) {
    const { c, R, hw, hh, X0, X1, YT } = k, Y = k.Y, H0 = -hh * KY;
    stGround(k, { out: '#080c10', outTex: [['16,26,34', .5], ['2,4,6', .5]], base: '#262c30', edge: [16, 30], rim: .6,
      tex: [['8,10,12', .25], ['60,80,90', .08], ['30,60,60', .12]],
      decor(k) { for (let i = 0; i < 30; i++) { const x = k.rnd(-hw, hw), y = k.rnd(-hh, hh), a = [x, Y(y)]; let xx = x, yy = y; for (let j = 0; j < 5; j++) { xx += 30 + R() * 40; yy += (R() - .5) * 20; a.push(xx, Y(yy)) } k.line(a, 'rgba(23,17,13,.35)', 1.2) }
        lbBeach(k, { pools: 20, shells: 12, weed: 30, pebc: ['#3a4448', '#2c3438', '#4a565c'] });
        c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 60; i++) { const x = k.rnd(-hw, hw), y = Y(k.rnd(-hh, hh)); k.ell(x, y, 1.4 + R() * 1.6, 1, 'rgba(120,230,220,.7)', 0); if (i % 3 === 0) k.blob(x, y, 18, '90,220,210', .14) } c.restore();      // 发光的海藻
      } });
    k.vgrad(X0, YT, X1 - X0, H0, [[0, '#020304'], [1, '#0e161c']]);
    stCliff(k, X0, X1, H0 + 2, 170, ['#262e34', '#3a464e', '#12181c'], 0, { moss: 'rgba(50,110,100,.45)' });
    const hole = () => { c.beginPath(); c.moveTo(-90, H0 + 3); c.quadraticCurveTo(-96, H0 - 90, -20, H0 - 128); c.quadraticCurveTo(50, H0 - 130, 92, H0 - 70); c.lineTo(96, H0 + 3); c.closePath() };
    hole(); c.fillStyle = '#081a28'; c.fill(); c.save(); hole(); c.clip(); lbSea(k, -100, 100, H0 - 130, H0 + 3, 0); k.glow(0, H0 - 40, 120, '90,200,230', .35, 1); c.restore(); hole(); c.strokeStyle = ST_INK; c.lineWidth = 2.4; c.stroke();
    for (let i = 0; i < 16; i++) { const x = k.rnd(X0, X1), h = 30 + R() * 70, w = 5 + R() * 8; if (Math.abs(x) < 110) continue; k.shade(() => k.pth([x - w, YT + 40 + R() * 20, x + w, YT + 40, x + R() * 2, YT + 40 + h], 1), '#2c343a', '#44505a', '#161c20', 2, 1.4) }      // 钟乳石
    stVignette(k, 'rgba(2,3,4,');
  },
  props(k, add, B) {
    const { hw, hh } = B, sp = i => stSpr('lbd_s' + i, 80, 180, 40, 170, k => { stSpire(k, 110 + i * 30, 18 + i * 4, ['#2c343a', '#44505a', '#161c20'], i ? .2 : -.2); k.glow(0, -20, 30, '90,220,210', .3) }, 761 + i), co = i => stSpr('lbd_c' + i, 60, 60, 30, 52, k => lbCoral(k, 1.1, i ? '#3aa8a0' : '#6a8ad0', '#c8f0f0'), 771 + i);
    for (const sx of [-1, 1]) { add('p', sx * (hw + 50), -hh + 80, sp(0)); add('p', sx * (hw + 40), -hh + 260, co(sx > 0 ? 1 : 0), { glow: ['cyan', 20, 40, .35] }); add('p', sx * (hw + 64), 80, sp(1)); add('p', sx * (hw + 40), hh - 80, co(sx > 0 ? 0 : 1), { glow: ['cyan', 20, 40, .35] }); add('p', sx * (hw + 30), hh + 40, sp(0)) }
  } };
/* —— 四 · 千里蟹渊：海沟底的沙地，满地碎贝壳、蟹爪划出的深沟、蜕下来的蟹腿；北边海沟的崖壁上嵌着一大块旧蟹壳，海带像林子一样往上飘 —— */
STAGE_SCENE.lb_xie = { n: '千里蟹渊', seed: 704,
  bake(k) {
    const { c, R, hw, hh, X0, X1, YT } = k, Y = k.Y, H0 = -hh * KY;
    stGround(k, { out: '#0c0f12', outTex: [['30,34,36', .5], ['4,4,6', .5]], base: '#4a4638', edge: [14, 26], rim: .55,
      tex: [['30,28,22', .2], ['110,100,80', .1], ['60,70,70', .12]],
      decor(k) {
        for (let i = 0; i < 40; i++) { const x = k.rnd(-hw, hw), y = Y(k.rnd(-hh, hh)), l = 50 + R() * 80; k.line([x, y, x + l, y - l * .1 + (R() - .5) * 10], 'rgba(150,140,110,.08)', 4) }      // 沙纹
        for (let i = 0; i < 7; i++) { const x = k.rnd(-hw + 80, hw - 80), y = k.rnd(-hh + 60, hh - 60), a = R() * PI; for (let j = -1; j <= 1; j++) { const ox = Math.cos(a + 1.57) * j * 12, oy = Math.sin(a + 1.57) * j * 12; k.line([x + ox, Y(y + oy), x + ox + Math.cos(a) * 120, Y(y + oy + Math.sin(a) * 120)], 'rgba(23,17,13,.5)', 3); k.line([x + ox + 1, Y(y + oy) + 2, x + ox + Math.cos(a) * 120 + 1, Y(y + oy + Math.sin(a) * 120) + 2], 'rgba(160,150,120,.15)', 1.2) } }      // 蟹爪划的沟
        lbBeach(k, { pools: 6, shells: 60, weed: 20, pebc: ['#6a6250', '#5a5244', '#7a7260'] });
        for (let i = 0; i < 10; i++) { const x = k.rnd(-hw, hw), y = Y(k.rnd(-hh, hh)), a = R() * TAU; k.limb([x, y, x + Math.cos(a) * 18, y + Math.sin(a) * 8, x + Math.cos(a + .5) * 34, y + Math.sin(a + .5) * 14], 3.4, '#a8483a', '#c86a50') }      // 蜕下来的蟹腿
        for (let i = 0; i < 14; i++) { const x = k.rnd(-hw, hw), y = Y(k.rnd(-hh, hh)); k.ell(x, y, 5, 3, '#2a1c2a', 1); for (let j = 0; j < 8; j++) { const a = j * TAU / 8; k.line([x, y, x + Math.cos(a) * 8, y + Math.sin(a) * 5], '#3a2a3a', 1) } }      // 海胆
      } });
    lbSea(k, X0, X1, YT, H0, 1);
    for (let i = 0; i < 24; i++) { const x = k.rnd(X0, X1); k.at(x, H0 - 30 - R() * 40, () => lbKelp(k, 120 + R() * 60, R() < .5 ? 1 : -1, '#1e3a2c'), 1.2) }      // 海带林
    stCliff(k, X0, X1, H0 + 2, 120, ['#3a3a36', '#54544c', '#1e1e1c'], 90, { moss: 'rgba(70,90,70,.5)' });
    k.at(0, H0 - 10, () => { k.shade(() => { c.beginPath(); c.moveTo(-130, 0); c.quadraticCurveTo(-120, -110, 0, -120); c.quadraticCurveTo(120, -110, 130, 0); c.closePath() }, '#5a3028', '#7a4436', '#2e1610', 8, 2.4); for (let i = 0; i < 9; i++) { const x = -110 + i * 27; k.poly([x - 7, -2, x, -22, x + 7, -2], '#3a1a14', 1.2) } for (let i = 0; i < 10; i++) k.ell(k.rnd(-90, 90), -k.rnd(20, 100), 4, 3, '#a8a090', 1) }, .8);      // 嵌在崖里的旧蟹壳
    stVignette(k);
  },
  props(k, add, B) {
    const { hw, hh } = B, cl = i => stSpr('lbx_c' + i, 120, 110, 60, 96, k => { k.ell(4, 2, 40, 9, 'rgba(0,0,0,.4)', 0); k.shade(() => { const c = k.c; c.beginPath(); c.moveTo(-40, 0); c.quadraticCurveTo(-50, -60, -10, -84); c.lineTo(6, -60); c.quadraticCurveTo(-14, -40, 10, -20); c.lineTo(36, 0); c.closePath() }, '#9a3e2e', '#c8644a', '#5a2018', 4, 2); k.poly([-10, -84, 14, -90, 8, -62], '#b8503a', 1.6) }, 781 + i), cn = stSpr('lbx_n', 50, 40, 25, 32, k => lbConch(k, 1.2), 791), kp = i => stSpr('lbx_k' + i, 60, 140, 30, 132, k => lbKelp(k, 110 + i * 12, i ? 1 : -1, '#244a34'), 795 + i);
    for (const sx of [-1, 1]) { add('p', sx * (hw + 60), -hh + 100, cl(sx > 0 ? 1 : 0)); add('tree', sx * (hw + 36), -hh + 280, kp(0)); add('p', sx * (hw + 40), 60, cn); add('tree', sx * (hw + 50), hh - 140, kp(1)); add('p', sx * (hw + 70), hh + 30, cl(0)) }
  } };
/* —— 五 · 归墟：众水归一的大壑。黑石地上刻着往正中卷的漩涡纹（就是涨潮时能站的那一圈的圆心）；北边是往下转的大漩涡，四周插着巨鱼的肋骨 —— */
STAGE_SCENE.lb_guixu = { n: '归墟', seed: 705,
  bake(k, S) {
    const { c, R, hw, hh, X0, X1, YT } = k, Y = k.Y, H0 = -hh * KY, ta = (S && S.tideAt) || [0, -40];
    stGround(k, { out: '#04080e', outTex: [['10,24,40', .5], ['2,3,6', .5]], base: '#1e262e', edge: [12, 24], rim: .6,
      tex: [['6,8,12', .25], ['40,70,100', .08], ['20,40,60', .12]],
      decor(k) {
        c.lineCap = 'round'; for (let j = 0; j < 5; j++) { const a0 = j * TAU / 5, p = []; for (let i = 0; i <= 80; i++) { const a = a0 + i * .09, r = 30 + i * 9; p.push(ta[0] + Math.cos(a) * r, Y(ta[1] + Math.sin(a) * r)) } k.line(p, 'rgba(23,17,13,.55)', 4); k.line(p.map((v, i) => i % 2 ? v - 2 : v), 'rgba(110,170,220,.12)', 1.6) }      // 往正中卷的漩涡纹
        for (const r of [170, 230, 300]) { c.strokeStyle = 'rgba(120,180,230,.1)'; c.lineWidth = 2; c.setLineDash([10, 12]); c.beginPath(); c.ellipse(ta[0], Y(ta[1]), r, r * KY, 0, 0, TAU); c.stroke(); c.setLineDash([]) }
        lbBeach(k, { pools: 10, shells: 14, weed: 16, pebc: ['#2a343c', '#202830', '#3a4650'] });
        for (let i = 0; i < 8; i++) stBone(k, k.rnd(-hw + 40, hw - 40), Y(k.rnd(-hh + 40, hh - 40)), R() * PI, 1.2 + R() * .6);
      } });
    k.vgrad(X0, YT, X1 - X0, H0, [[0, '#010204'], [1, '#081422']]);
    const vx = 0, vy = H0 - 80; for (let i = 14; i >= 1; i--) { const rx = i * 30, ry = i * 9, a = .35 + i * .03; k.ell(vx, vy, rx, ry, i % 2 ? 'rgba(14,40,70,' + a + ')' : 'rgba(8,26,48,' + a + ')', 0); c.strokeStyle = 'rgba(190,230,250,' + (.08 + .3 / i) + ')'; c.lineWidth = 1.4; c.beginPath(); c.ellipse(vx, vy, rx, ry, 0, i * .7, i * .7 + 3.6); c.stroke() }      // 往下转的大漩涡
    k.ell(vx, vy, 26, 8, '#000', 0); k.glow(vx, vy, 140, '70,150,220', .25, .4);
    stCliff(k, X0, -330, H0 + 2, 140, ['#1c242a', '#2e3a44', '#0c1014'], 0); stCliff(k, 330, X1, H0 + 2, 140, ['#1c242a', '#2e3a44', '#0c1014'], 0);
    for (let i = 0; i < 20; i++) lbFoam(k, k.rnd(-320, 320), H0 - k.rnd(0, 30), 30 + R() * 40, .35);
    for (const sx of [-1, 1]) k.at(sx * 250, H0 + 2, () => lbRib(k, 150, -sx));
    stVignette(k, 'rgba(2,3,6,');
  },
  props(k, add, B) {
    const { hw, hh } = B, rb = i => stSpr('lbg_rb' + i, 110, 200, i ? 20 : 90, 190, k => lbRib(k, 150 + i * 20, i ? 1 : -1), 801 + i), sp = stSpr('lbg_sp', 80, 180, 40, 170, k => stSpire(k, 130, 20, ['#1c242a', '#2e3a44', '#0c1014'], .2), 811);
    for (const sx of [-1, 1]) { add('p', sx * (hw + 40), -hh + 120, rb(sx > 0 ? 1 : 0)); add('p', sx * (hw + 60), 20, sp); add('p', sx * (hw + 40), hh - 60, rb(sx > 0 ? 1 : 0)) }
  } };

