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
