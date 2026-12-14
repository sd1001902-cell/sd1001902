/* ================= 副本的场景（帮手「丙」，2026-12-15） =================
   原来副本每一关都是同一个方厅（31_scene.js 的 bakeHall，四种样子），这里给每一关画一张像样的场景。
   · 怎么选：关卡数据里写 scene: '名字' 优先；没写的查 STAGE_MAP[副本][第几关]；都没有就照旧（sceneSeal / sceneHall）。
     sceneHall / sceneSeal 开头一行先问 sceneStage(G)，所以 70_main.js 不用改。
   · 按 G.bounds 的大小画（{t:'r', w, h} 长方形 / {t:'c', r} 圆），团本场地放大了也能用；能走的范围、柱子、门的位置都不动，只换画。
   · 每一套三层：地面（按世界坐标画，竖直方向压 KY）、北边的立面（不压扁，正中留出口）、两边和南边站着的景物（SCENE.props，都放在能走的范围以外）。
   · 画法跟人物、妖物、扶桑营一个路子：墨线 #17110d 勾边、平涂、亮面在左上暗面在右下，点一点金和朱红；地面暗、静，别抢人和红圈。
   · 底图一张好几兆像素，只留当前这一张（STAGE_G），不进 spr 的缓存。
   烤图时的坐标：c.setTransform(BS, 0, 0, BS, ox*BS, oy*KY*BS)，x 照世界坐标，地面上的 y 要自己乘 KY（k.Y(y)）；站着的东西往上是负。这样墨线粗细处处一样。 */
const ST_INK = '#17110d';
/* —— 画画的小工具（绑在一张 2d 环境上） —— */
function stKit(c, R) {
  const K = ST_INK;
  const pth = (a, cl) => { c.beginPath(); c.moveTo(a[0], a[1]); for (let i = 2; i < a.length; i += 2) c.lineTo(a[i], a[i + 1]); if (cl) c.closePath() };
  const fs = (fill, lw, st) => { if (fill) { c.fillStyle = fill; c.fill() } if (lw) { c.strokeStyle = st || K; c.lineWidth = lw; c.stroke() } };
  const k = {
    c, R, K, pth, fs, Y: y => y * KY,
    rnd: (a, b) => a + R() * (b - a),
    poly: (a, fill, lw, st) => { pth(a, 1); fs(fill, lw, st) },
    line: (a, col, lw) => { pth(a); c.strokeStyle = col || K; c.lineWidth = lw || 1.6; c.stroke() },
    ell: (x, y, rx, ry, fill, lw, st, rot) => { c.beginPath(); c.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), rot || 0, 0, TAU); fs(fill, lw, st) },
    /* 一道带墨边的粗线（树枝、根、绳） */
    limb: (a, w, col, hi) => { pth(a); c.strokeStyle = K; c.lineWidth = w + 3; c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke(); if (hi) { c.save(); c.translate(-w * .22, -w * .2); pth(a); c.strokeStyle = hi; c.lineWidth = Math.max(.8, w * .32); c.stroke(); c.restore() } },
    /* 一块：平涂，左上压一道亮面、右下压一道暗面，再勾墨线。pf() 只负责描路径 */
    shade: (pf, base, hi, lo, o, lw) => {
      o = o || 3; c.save(); pf(); c.fillStyle = lo; c.fill(); c.clip();
      c.save(); c.translate(-o, -o); pf(); c.restore(); c.fillStyle = hi; c.fill();
      c.save(); c.translate(-o, -o); pf(); c.restore(); c.clip(); c.save(); c.translate(o * .6, o * .6); pf(); c.restore(); c.fillStyle = base; c.fill(); c.restore();
      if (lw !== 0) { pf(); c.strokeStyle = K; c.lineWidth = lw || 1.8; c.stroke() }
    },
    /* 地上一团淡淡的颜色（软边，按地面压扁） */
    blob: (x, y, r, rgb, a, sy) => { c.save(); c.translate(x, y); c.scale(1, sy || KY); const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); g.addColorStop(.55, 'rgba(' + rgb + ',' + a * .5 + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.restore() },
    glow: (x, y, r, rgb, a, sy) => { c.save(); c.globalCompositeOperation = 'lighter'; k.blob(x, y, r, rgb, a, sy); c.restore() },
    at: (x, y, fn, s, rot) => { c.save(); c.translate(x, y); if (rot) c.rotate(rot); if (s && s !== 1) c.scale(s, s); fn(); c.restore() },
    /* 竖直方向的渐变（天、雾） */
    vgrad: (x, y0, w, y1, stops) => { const g = c.createLinearGradient(0, y0, 0, y1); for (const [p, col] of stops) g.addColorStop(p, col); c.fillStyle = g; c.fillRect(x, Math.min(y0, y1), w, Math.abs(y1 - y0)) },
  };
  return k;
}
/* —— 站着的东西：都画在原点（脚底），往上是负 —— */
/* 石头：上半圈抖一抖的多边形，亮面暗面，两道裂纹 */
function stRock(k, s, pal, n, moss) {
  const { c, R } = k; pal = pal || ['#4a4640', '#6a655c', '#2c2925']; n = n || 7;
  k.ell(4 * s, 1 * s, 32 * s, 8 * s, 'rgba(0,0,0,.42)', 0);
  const pts = []; for (let i = 0; i < n; i++) { const a = PI + i / (n - 1) * PI, r = (17 + R() * 10) * s; pts.push(Math.cos(a) * r * 1.25, Math.min(0, Math.sin(a) * r * (1 + R() * .6))) }
  const pf = () => { c.beginPath(); c.moveTo(pts[0], 2 * s); for (let i = 0; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.lineTo(pts[pts.length - 2], 2 * s); c.closePath() };
  k.shade(pf, pal[0], pal[1], pal[2], 4.5 * s, 1.8);
  for (let i = 0; i < 2; i++) { const x = (R() - .5) * 22 * s, y = -(4 + R() * 12) * s; k.line([x, y, x + (R() - .5) * 8 * s, y + 5 * s, x + (R() - .5) * 6 * s, y + 9 * s], 'rgba(23,17,13,.55)', 1.1) }
  if (moss) for (let i = 0; i < 4; i++) k.ell((R() - .5) * 26 * s, -(6 + R() * 14) * s, (3 + R() * 5) * s, (2 + R() * 2.4) * s, moss, 0);
}
/* 尖石柱（崖边、潭边的那种），h 高 */
function stSpire(k, h, w, pal, tilt) {
  const { c, R } = k; pal = pal || ['#3c444a', '#58636a', '#22282c']; tilt = tilt || 0;
  k.ell(5, 2, w * 1.5, w * .4, 'rgba(0,0,0,.42)', 0);
  const a = [-w, 2]; let y = 0; for (let i = 1; i <= 4; i++) { y = -h * i / 4.6; a.push(-w * (1 - i * .19) + tilt * i * 4 + (R() - .5) * 5, y) }
  a.push(tilt * 20 + (R() - .5) * 6, -h); for (let i = 4; i >= 1; i--) a.push(w * (1 - i * .19) + tilt * i * 4 + (R() - .5) * 5, -h * i / 4.6); a.push(w, 2);
  k.shade(() => k.pth(a, 1), pal[0], pal[1], pal[2], w * .3, 1.9);
  for (let i = 1; i < 5; i++) { const yy = -h * i / 5.4 + (R() - .5) * 8; k.line([-w * .8 + i * 2, yy, -w * .1, yy + 3, w * .5, yy - 1], 'rgba(23,17,13,.45)', 1.1) }
  k.line([-w * .2, -h * .15, -w * .05, -h * .5, w * .12, -h * .7], 'rgba(23,17,13,.4)', 1.1);
}
/* 烧焦的树：断了头，枝子光秃秃的，树皮裂缝里还有火星 */
function stBurnt(k, h, lean, ember) {
  const { c, R } = k, w0 = 9 + R() * 4, w1 = 3 + R() * 2, tx = lean * h;
  k.ell(4, 2, 30, 8, 'rgba(0,0,0,.42)', 0);
  for (const sx of [-1, 1]) k.limb([sx * w0 * .5, -7, sx * (w0 + 5), -1.5, sx * (w0 + 14), 2], 3.2, '#2a221d');
  const br = []; for (let i = 0; i < 2 + (R() < .5 ? 1 : 0); i++) { const hb = h * (.45 + R() * .35), sx = i % 2 ? 1 : -1, l = 18 + R() * 22, x0 = tx * hb / h; br.push([x0, -hb, x0 + sx * l * .6, -hb - l * .5, x0 + sx * l, -hb - l * (.6 + R() * .5)]) }
  for (const b of br) k.limb(b, 2.6, '#2e2520', '#4a3c32');
  const top = []; for (let x = -w1; x <= w1; x += 1.6 + R() * 2) top.push(tx + x, -h + (R() - .3) * 12);
  const pf = () => { c.beginPath(); c.moveTo(-w0, 2); c.quadraticCurveTo(-w0 * .55 + tx * .4, -h * .5, tx - w1, -h + 4); for (let i = 0; i < top.length; i += 2) c.lineTo(top[i], top[i + 1]); c.lineTo(tx + w1, -h + 4); c.quadraticCurveTo(w0 * .55 + tx * .4, -h * .5, w0, 2); c.closePath() };
  k.shade(pf, '#2b231e', '#4e4036', '#161210', 3.4, 2);
  c.save(); pf(); c.clip(); for (let i = 0; i < 9; i++) { const y = -R() * h * .9, x = tx * -y / h + (R() - .5) * w0; k.line([x - 2.6, y, x + 2.6, y + 1], 'rgba(10,8,6,.6)', 1.1) } c.restore();
  if (ember) for (let i = 0; i < 2; i++) { const y = -(6 + R() * h * .35), x = tx * -y / h + (R() - .5) * w0 * .8, a = [x, y, x + 2, y - 4, x - 1, y - 8, x + 1.5, y - 12]; k.line(a, 'rgba(255,110,40,.45)', 3.6); k.line(a, '#ffa04a', 1.2) }
}
/* 树桩、倒木 */
function stStump(k, s, ember) {
  const { c, R } = k; k.ell(3 * s, 1, 20 * s, 6 * s, 'rgba(0,0,0,.42)', 0);
  for (const sx of [-1, 1]) k.limb([sx * 6 * s, -5 * s, sx * 13 * s, 0, sx * 18 * s, 2], 2.6 * s, '#2a221d');
  const top = []; for (let x = -10; x <= 10; x += 2 + R() * 2) top.push(x * s, (-16 - R() * 9) * s);
  k.shade(() => { c.beginPath(); c.moveTo(-11 * s, 2); for (let i = 0; i < top.length; i += 2) c.lineTo(top[i], top[i + 1]); c.lineTo(11 * s, 2); c.closePath() }, '#2b231e', '#4e4036', '#161210', 3 * s, 1.8);
  if (ember) { k.ell(0, -14 * s, 6 * s, 2.4 * s, '#d8602a', 0); k.ell(-1 * s, -14.4 * s, 3 * s, 1.2 * s, '#ffc070', 0) }
}
function stLog(k, len, s, ang) {
  const { c } = k; k.at(0, 0, () => {
    k.ell(4, 4, len * .55, 9 * s, 'rgba(0,0,0,.4)', 0);
    k.shade(() => { c.beginPath(); c.moveTo(-len / 2, -8 * s); c.lineTo(len / 2, -9 * s); c.quadraticCurveTo(len / 2 + 6 * s, 0, len / 2, 6 * s); c.lineTo(-len / 2, 6 * s); c.closePath() }, '#2b231e', '#4e4036', '#161210', 3 * s, 1.8);
    k.ell(-len / 2, -1 * s, 5 * s, 7 * s, '#3e3029', 1.6); k.ell(-len / 2, -1 * s, 2.4 * s, 3.6 * s, '#1c1612', 0);
    for (let i = 1; i < 5; i++) k.line([-len / 2 + len * i / 5, -8 * s, -len / 2 + len * i / 5 + 3, -4 * s], 'rgba(10,8,6,.6)', 1.1);
  }, 1, ang || 0);
}
/* 松：歪着长在石头上，墨线勾一团团针叶 */
function stPine(k, s, dir) {
  const { c, R } = k; dir = dir || 1;
  const tr = [0, 0, -4 * dir * s, -26 * s, 6 * dir * s, -52 * s, 22 * dir * s, -70 * s, 40 * dir * s, -78 * s];
  k.limb(tr, 7 * s, '#4a3426', '#6e5038'); k.limb([4 * dir * s, -44 * s, -16 * dir * s, -58 * s, -30 * dir * s, -60 * s], 3.4 * s, '#4a3426');
  const pads = [[40 * dir, -82, 22], [12 * dir, -74, 17], [-28 * dir, -64, 16], [-6 * dir, -92, 14], [30 * dir, -98, 12]];
  for (const [x, y, r] of pads) { const pf = () => { c.beginPath(); c.ellipse(x * s, y * s, r * 1.5 * s, r * .55 * s, 0, 0, TAU) }; k.shade(pf, '#2c4a3a', '#46705a', '#1a2e26', 3 * s, 1.7); for (let i = -2; i <= 2; i++) k.line([x * s + i * r * .4 * s, y * s + r * .2 * s, x * s + i * r * .45 * s + 2, y * s - r * .25 * s], 'rgba(23,17,13,.4)', 1) }
}
/* 一根羽毛（躺在地上）：杆、两边的羽片，c1 羽色 c2 斑 */
function stFeather(k, x, y, a, s, c1, c2, c3, q) {
  k.at(x, y, () => {
    const { c } = k; c.scale(1, KY * 1.3);
    const pf = () => { c.beginPath(); c.moveTo(0, -14); c.quadraticCurveTo(5.6, -6, 3.4, 8); c.lineTo(0, 12); c.lineTo(-3.4, 8); c.quadraticCurveTo(-5.6, -6, 0, -14); c.closePath() };
    k.shade(pf, c1, c3 || c1, 'rgba(0,0,0,.3)', 1.6, 1.3);
    if (c2) for (const [px, py] of [[-1.6, -4], [1.8, 1], [-1.2, 5]]) k.ell(px, py, 1.2, 1.6, c2, 0);
    k.line([0, -13, 0, 15], q || '#efe6d0', 1);
  }, s, a);
}
/* 骨头（躺在地上） */
function stBone(k, x, y, a, s) { k.at(x, y, () => { k.c.scale(1, KY * 1.4); k.line([-7, 0, 7, 0], ST_INK, 4.6); k.line([-7, 0, 7, 0], '#ddd2b8', 2.6); for (const sx of [-1, 1]) { k.ell(sx * 8, -1.6, 2.2, 2.2, '#ddd2b8', 1.1); k.ell(sx * 8, 1.6, 2.2, 2.2, '#ddd2b8', 1.1) } }, s, a) }

/* —— 地面：外面一层、里面一层（能走的范围，边上抖一抖）、四周往黑里压 ——
   o = { out: 外面底色, outTex: [[rgb, a]...], base: 里面底色, tex: [[rgb, a]...], n: 斑块数, edge: [往外推, 抖多少], rim: 边线墨色透明度, decor(k) 在里面那层（已 clip）画的东西 } */
function stGround(k, o) {
  const { c, R, hw, hh, X0, X1, YT, YB } = k, Y = k.Y;
  c.fillStyle = o.out; c.fillRect(X0, YT, X1 - X0, YB - YT);
  for (let i = 0; i < 140; i++) { const t = o.outTex[i % o.outTex.length]; k.blob(k.rnd(X0, X1), k.rnd(-hh * KY - 40, YB), 24 + R() * 70, t[0], t[1]) }
  if (o.outer) o.outer(k);
  const E = stEdge(k, o.edge[0], o.edge[1]);
  k.pth(E, 1); c.fillStyle = o.base; c.fill(); c.save(); k.pth(E, 1); c.clip();
  const n = o.n || 300; for (let i = 0; i < n; i++) { const t = o.tex[i % o.tex.length], x = k.rnd(-hw - 40, hw + 40), y = k.rnd(-hh - 40, hh + 40); k.blob(x, Y(y), 14 + R() * 56, t[0], t[1]) }
  if (o.decor) o.decor(k);
  c.lineWidth = 38; c.strokeStyle = 'rgba(0,0,0,.22)'; k.pth(E, 1); c.stroke();
  c.restore();
  /* 边：外面一道软影子，再一道断断续续的墨线 */
  c.save(); c.beginPath(); c.rect(X0, YT, X1 - X0, YB - YT); k.pth(E, 1); c.clip('evenodd'); c.lineWidth = 26; c.strokeStyle = 'rgba(0,0,0,.4)'; k.pth(E, 1); c.stroke(); c.restore();
  if (o.rim) { c.lineWidth = 1.6; for (let i = 0; i < E.length; i += 2) { const j = (i + 2) % E.length; c.strokeStyle = 'rgba(23,17,13,' + (o.rim * (.5 + R() * .5)) + ')'; c.beginPath(); c.moveTo(E[i], E[i + 1]); c.lineTo(E[j], E[j + 1]); c.stroke() } }
  return E;
}
/* 能走的范围往外一圈不规则的边（压过 KY 的坐标）：长方形沿四条边每隔一段往外抖，圆沿着圈抖 */
function stEdge(k, out, jit) {
  const { R, hw, hh, round } = k, a = [], push = (x, y, nx, ny) => { const d = out + R() * jit; a.push(x + nx * d, (y + ny * d) * KY) };
  if (round) { const n = Math.ceil(TAU * hw / 40); for (let i = 0; i < n; i++) { const t = i / n * TAU; push(Math.cos(t) * hw, Math.sin(t) * hh, Math.cos(t), Math.sin(t)) } return a }
  const st = 42;
  for (let x = -hw; x < hw; x += st) push(x, -hh, 0, -1); push(hw, -hh, .7, -.7);
  for (let y = -hh + st; y < hh; y += st) push(hw, y, 1, 0); push(hw, hh, .7, .7);
  for (let x = hw - st; x > -hw; x -= st) push(x, hh, 0, 1); push(-hw, hh, -.7, .7);
  for (let y = hh - st; y > -hh; y -= st) push(-hw, y, -1, 0); push(-hw, -hh, -.7, -.7);
  return a;
}
/* 四周往黑里压（镜头走到边上不突兀） */
function stVignette(k, dark) {
  const { c, hw, hh, X0, X1, YT, YB } = k, d = dark || 'rgba(6,6,7,', H0 = -hh * KY;
  for (const [x0, x1] of [[-hw - 20, X0], [hw + 20, X1]]) { const g = c.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, d + '0)'); g.addColorStop(.55, d + '.72)'); g.addColorStop(1, d + '1)'); c.fillStyle = g; c.fillRect(Math.min(x0, x1), YT, Math.abs(x1 - x0), YB - YT) }
  { const g = c.createLinearGradient(0, hh * KY + 10, 0, YB); g.addColorStop(0, d + '0)'); g.addColorStop(.6, d + '.7)'); g.addColorStop(1, d + '1)'); c.fillStyle = g; c.fillRect(X0, hh * KY + 10, X1 - X0, YB - hh * KY - 10) }
  { const g = c.createLinearGradient(0, H0 - 120, 0, YT); g.addColorStop(0, d + '0)'); g.addColorStop(1, d + '.85)'); c.fillStyle = g; c.fillRect(X0, YT, X1 - X0, H0 - 120 - YT) }
}
/* 北边的崖壁：天际线高低起伏，一列列石块，每块再横着断成两三截，各有亮面暗面和层理；墙脚堆一溜碎石。
   gap > 0：正中留一道这么宽的口子（不画石头）；opt.moss 苔的颜色；opt.rub 墙脚碎石的配色（不写就用 pal） */
function stCliff(k, x0, x1, yb, h, pal, gap, opt) {
  const { c, R } = k; opt = opt || {}; const p1 = R() * 9, p2 = R() * 9, p3 = R() * 9;
  const top = x => yb - h * (.74 + .13 * Math.sin(x * .0093 + p1) + .09 * Math.sin(x * .027 + p2) + .05 * Math.sin(x * .061 + p3));
  const col = (xa, xb) => {
    const xm = (xa + xb) / 2 + (R() - .5) * 14, ta = top(xa) + (R() - .5) * 10, tm = top(xm) - 4 - R() * 12, tb = top(xb) + (R() - .5) * 10;
    let y0a = ta, y0b = tb; const cuts = [], n = R() < .55 ? 1 : 2; for (let i = 1; i <= n; i++) cuts.push(i / (n + 1) + (R() - .5) * .16);
    const blocks = []; let prev = null;
    for (let i = 0; i <= n; i++) {
      const fa = i < n ? cuts[i] : 1, sl = (R() - .5) * 34, ya = i < n ? lerp(ta, yb, fa) + sl : yb + 3, yb2 = i < n ? lerp(tb, yb, fa) - sl : yb + 3, ins = i ? 2 + R() * 4 : 0;
      const q = i === 0 ? [xa, ya, xa + 1, y0a, xa + (xm - xa) * .45, (y0a + tm) / 2 - 3, xm, tm, xm + (xb - xm) * .55, (tm + y0b) / 2 - 2, xb - 1, y0b, xb, yb2] : [xa + ins, y0a, xb - ins * .5, y0b, xb, yb2, xa, ya];
      blocks.push(q); y0a = ya; y0b = yb2;
    }
    for (let i = 0; i < blocks.length; i++) { const q = blocks[i], v = (R() - .5) * .14; k.shade(() => k.pth(q, 1), pal[0], pal[1], pal[2], 5 + R() * 3, 1.8);
      c.save(); k.pth(q, 1); c.clip(); const ymin = Math.min(...q.filter((_, j) => j % 2)), ymax = Math.max(...q.filter((_, j) => j % 2));
      for (let y = ymin + 10 + R() * 8; y < ymax - 4; y += 9 + R() * 12) k.line([xa, y, xm, y + (R() - .5) * 5, xb, y + (R() - .5) * 6], 'rgba(23,17,13,.3)', 1);
      if (R() < .5) { const cx = k.rnd(xa + 8, xb - 8); k.line([cx, ymin + 2, cx + (R() - .5) * 12, (ymin + ymax) / 2, cx + (R() - .5) * 16, ymax - 2], 'rgba(23,17,13,.5)', 1.3) }
      if (v > 0) { c.fillStyle = 'rgba(0,0,0,' + v + ')'; c.fillRect(xa, ymin, xb - xa, ymax - ymin) }
      if (opt.moss && R() < .6) k.ell(k.rnd(xa, xb), ymin + 3 + R() * 6, 8 + R() * 12, 2.4 + R() * 2, opt.moss, 0);
      c.restore() }
  };
  let x = x0 - 20;
  while (x < x1 + 20) { const w = 44 + R() * 66, xa = x, xb = x + w; x = xb - 2;
    if (gap && xb > -gap && xa < gap) { if (xa < -gap) col(xa, -gap); if (xb > gap) col(gap, xb); continue }
    col(xa, xb) }
  /* 往上越来越暗，崖顶融进黑里 */
  { const g = c.createLinearGradient(0, yb - h * 1.1, 0, yb - h * .35); g.addColorStop(0, 'rgba(6,6,7,.75)'); g.addColorStop(1, 'rgba(6,6,7,0)'); c.fillStyle = g; c.fillRect(x0 - 30, yb - h * 1.3, x1 - x0 + 60, h * .95) }
  /* 墙脚的碎石 */
  const rp = opt.rub || pal; for (let i = 0; i < (x1 - x0) / 22; i++) { const xx = k.rnd(x0, x1); if (gap ? Math.abs(xx) < gap + 30 : Math.abs(xx) < 90) continue; k.at(xx, yb + 2 + R() * 3, () => stRock(k, .32 + R() * .3, rp, 6)) }
}
/* 小石子、碎渣：散在地上（压扁的坐标） */
function stPebbles(k, n, cols, x0, x1, y0, y1, r0, r1) {
  const { R } = k; for (let i = 0; i < n; i++) { const x = k.rnd(x0, x1), y = k.Y(k.rnd(y0, y1)), r = k.rnd(r0 || 2, r1 || 5); k.ell(x + 1.4, y + 1.4, r * 1.15, r * .7, 'rgba(0,0,0,.4)', 0); k.ell(x, y, r, r * .66, cols[i % cols.length], 1); k.ell(x - r * .25, y - r * .2, r * .45, r * .25, 'rgba(255,240,220,.16)', 0) }
}
/* 地上的裂缝（墨线，压扁的坐标） */
function stCracks(k, n, al, x0, x1, y0, y1) {
  const { c, R } = k; c.lineCap = 'round';
  for (let i = 0; i < n; i++) { let x = k.rnd(x0, x1), y = k.rnd(y0, y1), dir = R() * TAU; c.strokeStyle = 'rgba(23,17,13,' + (al * (.6 + R() * .4)) + ')'; c.lineWidth = .9 + R() * 1.1; c.beginPath(); c.moveTo(x, y * KY); for (let j = 0; j < 5; j++) { dir += (R() - .5) * 1.2; x += Math.cos(dir) * (9 + R() * 16); y += Math.sin(dir) * (9 + R() * 16); c.lineTo(x, y * KY) } c.stroke() }
}

/* ================= 凶水泽五关 ================= */
const STAGE_SCENE = {};
/* —— 一 · 焦林：毕方烧过的林子。灰黑的焦土、倒木、余烬；北边一排烧焦的树干，正中一条小路通进烟里 —— */
STAGE_SCENE.jiaolin = { n: '焦林', seed: 101,
  bake(k) {
    const { c, R, hw, hh, X0, X1, YT } = k, Y = k.Y, H0 = -hh * KY;
    stGround(k, { out: '#15110e', outTex: [['36,26,20', .5], ['4,3,2', .5], ['60,30,18', .14]], base: '#2a231e', edge: [14, 30], rim: .55,
      tex: [['74,64,56', .1], ['10,8,6', .24], ['96,56,30', .07], ['54,46,40', .12]],
      decor(k) {
        /* 踩出来的小路：从南边进来，通到北边的出口 */
        c.save(); c.globalAlpha = .5; for (let y = hh + 40; y > -hh - 40; y -= 26) k.blob(Math.sin(y * .006) * 40, Y(y), 90, '92,80,68', .16); c.restore();
        stCracks(k, 60, .45, -hw, hw, -hh, hh);
        /* 烧剩下的草茬 */
        c.lineCap = 'round'; for (let i = 0; i < 260; i++) { const x = k.rnd(-hw - 20, hw + 20), y = Y(k.rnd(-hh - 20, hh + 20)); if (Math.abs(x - Math.sin(y / KY * .006) * 40) < 70) continue; c.strokeStyle = 'rgba(14,11,9,.7)'; c.lineWidth = 1.1; for (let j = -1; j <= 1; j++) { c.beginPath(); c.moveTo(x + j * 2, y); c.lineTo(x + j * 3.4, y - 3 - R() * 5); c.stroke() } }
        /* 灰：一片片浅色的飞灰 */
        for (let i = 0; i < 120; i++) k.ell(k.rnd(-hw, hw), Y(k.rnd(-hh, hh)), 1.6 + R() * 3, .9 + R() * 1.2, 'rgba(150,140,128,' + (.1 + R() * .14) + ')', 0, null, R() * PI);
        /* 炭块：黑的，一边还红着 */
        for (let i = 0; i < 46; i++) { const x = k.rnd(-hw, hw), y = Y(k.rnd(-hh, hh)), r = 3 + R() * 5, a = [x - r, y, x - r * .4, y - r * .7, x + r * .6, y - r * .5, x + r, y + r * .1, x + r * .2, y + r * .5]; k.ell(x + 1.5, y + 2, r * 1.1, r * .5, 'rgba(0,0,0,.4)', 0); k.poly(a, '#1d1916', 1.1); if (i % 3 === 0) k.line([x - r * .4, y - r * .7, x + r * .6, y - r * .5], '#c8562a', 1.3) }
        /* 余烬：小火星，亮一点（叠加） */
        c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 70; i++) { const x = k.rnd(-hw, hw), y = Y(k.rnd(-hh, hh)); k.ell(x, y, 1 + R() * 1.4, .7, 'rgba(255,' + (100 + R() * 80 | 0) + ',40,.8)', 0); if (i % 4 === 0) k.blob(x, y, 16, '255,110,40', .16) } c.restore();
        /* 贴边躺着的几根倒木（矮，不挡人） */
        for (const [x, y, l, a] of [[-hw + 70, -hh + 120, 130, .3], [hw - 80, -hh + 260, 150, -.25], [-hw + 60, hh - 140, 110, -.15], [hw - 110, hh - 70, 120, .2]]) k.at(x, Y(y), () => stLog(k, l, 1, a));
      } });
    /* 北边：烟里一排烧焦的树干，正中一条小路通出去 */
    k.vgrad(X0, YT, X1 - X0, H0 + 6, [[0, '#0c0807'], [.55, '#2a1712'], [1, '#4a2a1c']]);
    for (let i = 0; i < 18; i++) k.blob(k.rnd(X0, X1), H0 - k.rnd(30, 130), 60 + R() * 90, i % 2 ? '70,44,34' : '20,12,10', .45, .5);
    k.glow(0, H0 - 40, 150, '255,120,50', .22, .6);
    for (let i = 0; i < 30; i++) { const x = k.rnd(X0, X1), w = 3 + R() * 5, h = 90 + R() * 70; if (Math.abs(x) < 60) continue; k.poly([x - w, H0 - 16, x - w * .4, H0 - h, x + w * .4, H0 - h - 4, x + w, H0 - 16], 'rgba(36,24,20,.85)', 0) }
    c.fillStyle = '#211a16'; k.pth([X0, H0 + 4, X0, H0 - 20, -70, H0 - 14, -30, H0 - 6, 30, H0 - 6, 70, H0 - 14, X1, H0 - 22, X1, H0 + 4], 1); c.fill();
    for (let x = X0 + 20; x < X1; x += 50 + R() * 40) { if (Math.abs(x) < 95) continue; k.at(x, H0 - 6 - R() * 8, () => stBurnt(k, 96 + R() * 50, (R() - .5) * .16, R() < .35), .95 + R() * .2) }
    k.poly([-34, H0 + 2, -16, H0 - 60, 16, H0 - 60, 34, H0 + 2], 'rgba(120,96,76,.22)', 0);
    stVignette(k);
  },
  props(k, add, B) {
    const { hw, hh } = B, sp = (i, lean, em) => stSpr('jl_t' + i, 120, 190, 60, 178, k => stBurnt(k, 130 + i * 12, lean, em), 211 + i), st = (i, em) => stSpr('jl_s' + i, 50, 40, 25, 32, k => stStump(k, 1, em), 231 + i);
    for (const sx of [-1, 1]) for (let y = -hh + 30, i = 0; y < hh + 80; y += 140, i++) add('tree', sx * (hw + 60 + (i % 2) * 40), y, sp((i + (sx > 0 ? 1 : 0)) % 3, sx * -.05, i % 2 === 0), {});
    for (const [x, y, em] of [[-hw - 30, -hh + 210, 1], [hw + 28, 40, 1], [-hw - 20, hh - 40, 0], [hw + 36, hh + 30, 0], [-260, hh + 60, 0], [300, hh + 70, 1]]) add('p', x, y, st(em ? 1 : 0, em), em ? { glow: ['fire', 14, 30, .42] } : {});
  } };
/* —— 二 · 火巢：毕方的巢。黑石板地，缝里透着火；正中一大圈焦枝搭的巢，巢里散着青底红斑的羽毛；北边崖壁上一个透着火光的洞 —— */
STAGE_SCENE.huochao = { n: '火巢', seed: 202,
  bake(k, S) {
    const { c, R, hw, hh, X0, X1, YT } = k, Y = k.Y, H0 = -hh * KY, NX = 0, NY = -155;
    stGround(k, { out: '#16110f', outTex: [['40,24,18', .5], ['4,3,2', .5]], base: '#2b2522', edge: [10, 22], rim: .6,
      tex: [['10,8,6', .22], ['70,50,40', .08]],
      decor(k) {
        /* 黑石板：抖过的格子，缝里一道道墨线，几条缝里透着火 */
        const G = 92, cols = Math.ceil(hw * 2 / G) + 3, rows = Math.ceil(hh * 2 / G) + 3, P = [];
        for (let j = 0; j < rows; j++) { P.push([]); for (let i = 0; i < cols; i++) P[j].push([-hw - G + i * G + (R() - .5) * 34, -hh - G + j * G + (R() - .5) * 34]) }
        const hot = [];
        for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols - 1; i++) {
          const q = [P[j][i], P[j][i + 1], P[j + 1][i + 1], P[j + 1][i]].map(p => [p[0], Y(p[1])]), v = R() * 10 - 5, col = 'rgb(' + (44 + v | 0) + ',' + (38 + v | 0) + ',' + (35 + v | 0) + ')';
          const inset = q.map(p => { const cx = (q[0][0] + q[2][0]) / 2, cy = (q[0][1] + q[2][1]) / 2; return [p[0] + (cx - p[0]) * .06, p[1] + (cy - p[1]) * .06] });
          k.shade(() => k.pth(inset.flat(), 1), col, 'rgb(' + (62 + v | 0) + ',' + (54 + v | 0) + ',' + (48 + v | 0) + ')', 'rgb(' + (30 + v | 0) + ',' + (25 + v | 0) + ',' + (23 + v | 0) + ')', 3, 1.4);
          if (R() < .16) hot.push(q[R() < .5 ? 1 : 3], q[2]);
        }
        c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < hot.length; i += 2) { const a = hot[i], b = hot[i + 1]; c.strokeStyle = 'rgba(255,96,30,.3)'; c.lineWidth = 5; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); c.strokeStyle = 'rgba(255,170,80,.55)'; c.lineWidth = 1.3; c.stroke() } c.restore();
        /* 石柱脚下：烧黑的一圈、碎石 */
        for (const p of (S && S.pillars) || []) { k.blob(p[0], Y(p[1]), 80, '0,0,0', .5); stPebbles(k, 9, ['#4a4440', '#5c5650', '#3a3532'], p[0] - 60, p[0] + 60, p[1] - 34, p[1] + 40, 2, 5) }
        /* 巢：一大圈焦枝，横七竖八地搭着 */
        k.blob(NX, Y(NY), 250, '0,0,0', .35); k.blob(NX, Y(NY), 130, '120,110,100', .12);
        for (let i = 0; i < 300; i++) { const a = R() * TAU, r = 132 + Math.sqrt(R()) * 84, x = NX + Math.cos(a) * r, y = NY + Math.sin(a) * r, d = a + PI / 2 + (R() - .5) * 1.1, l = 26 + R() * 34, dx = Math.cos(d) * l / 2, dy = Math.sin(d) * l / 2; k.limb([x - dx, Y(y - dy), x + dx * .2 + (R() - .5) * 4, Y(y + dy * .2), x + dx, Y(y + dy)], 1.6 + R() * 1.6, ['#3e2c20', '#2e221a', '#54402e', '#22190f'][i % 4]) }
        for (let i = 0; i < 40; i++) { const a = R() * TAU, r = 120 + R() * 110; k.line([NX + Math.cos(a) * r, Y(NY + Math.sin(a) * r), NX + Math.cos(a) * r + 4, Y(NY + Math.sin(a) * r) - 2], 'rgba(255,150,70,.6)', 1.2) }
        /* 巢里和巢边：毕方的羽毛（青底、红斑、白羽根） */
        for (let i = 0; i < 16; i++) { const a = R() * TAU, r = i < 7 ? R() * 110 : 180 + R() * 260; stFeather(k, NX + Math.cos(a) * r, Y(NY + Math.sin(a) * r * .8), R() * TAU, .8 + R() * .5, '#2f6f78', '#c8402c', '#4a9aa0') }
        /* 地上的焦痕 */
        for (let i = 0; i < 10; i++) { const x = k.rnd(-hw, hw), y = k.rnd(-hh, hh); k.blob(x, Y(y), 40 + R() * 50, '0,0,0', .3) }
      } });
    /* 北边：深红褐的崖壁，正中一个洞，洞里透火光；洞口上方熏黑了 */
    k.vgrad(X0, YT, X1 - X0, H0, [[0, '#0b0706'], [1, '#2a1610']]);
    stCliff(k, X0, X1, H0 + 2, 150, ['#3c2c26', '#5c443a', '#221815'], 0);
    c.save(); c.globalCompositeOperation = 'multiply'; for (let i = 0; i < 6; i++) k.blob((R() - .5) * 70, H0 - 90 - i * 14, 60 + i * 6, '40,30,28', .7, 1.2); c.restore();
    const cave = () => { c.beginPath(); c.moveTo(-64, H0 + 3); c.lineTo(-60, H0 - 60); c.quadraticCurveTo(-40, H0 - 112, 0, H0 - 116); c.quadraticCurveTo(42, H0 - 110, 60, H0 - 62); c.lineTo(66, H0 + 3); c.closePath() };
    cave(); c.fillStyle = '#0a0605'; c.fill(); c.save(); cave(); c.clip(); k.glow(0, H0 - 10, 110, '255,120,40', .5, 1); k.glow(0, H0, 50, '255,200,120', .35, 1); c.restore(); cave(); c.strokeStyle = ST_INK; c.lineWidth = 2.4; c.stroke();
    for (const sx of [-1, 1]) for (let i = 0; i < 5; i++) k.limb([sx * (40 + i * 6), H0 - 96 + i * 18, sx * (56 + i * 5), H0 - 80 + i * 18, sx * (70 + i * 4), H0 - 66 + i * 16], 1.8, '#3e2c20');
    c.save(); c.globalCompositeOperation = 'lighter'; for (const x of [-420, -250, 230, 400]) { const a = [x, H0 - 120, x + 6, H0 - 90, x - 4, H0 - 60, x + 3, H0 - 30]; k.line(a, 'rgba(255,100,40,.35)', 4.4); k.line(a, 'rgba(255,170,90,.6)', 1.3) } c.restore();
    stVignette(k);
  },
  props(k, add, B) {
    const { hw, hh } = B, rk = i => stSpr('hc_r' + i, 90, 70, 45, 58, k => stRock(k, 1.05 + i * .2, ['#3e322c', '#5e4c42', '#241b17']), 241 + i), em = i => stSpr('hc_e' + i, 60, 34, 30, 24, k => { stStump(k, .8, 1); }, 251 + i), sn = i => stSpr('hc_t' + i, 120, 190, 60, 178, k => stBurnt(k, 120 + i * 20, (i - .5) * .12, 1), 261 + i);
    for (const sx of [-1, 1]) { add('p', sx * (hw + 40), -hh + 80, rk(0)); add('tree', sx * (hw + 70), -hh + 300, sn(sx > 0 ? 1 : 0)); add('p', sx * (hw + 34), 120, rk(1), { glow: ['fire', 6, 46, .3], ph: sx }); add('p', sx * (hw + 60), hh - 60, rk(2)); add('p', sx * (hw + 26), hh + 40, em(0), { glow: ['fire', 12, 32, .45], ph: sx * 3 }) }
    for (const x of [-200, 210]) add('p', x, hh + 70, rk(0));
  } };
/* —— 三 · 断崖：湿漉漉的青石台，南边是悬崖，崖下全是水汽；北边崖壁上挂一道瀑布 —— */
STAGE_SCENE.duanya = { n: '断崖', seed: 303,
  bake(k) {
    const { c, R, hw, hh, X0, X1, YT, YB } = k, Y = k.Y, H0 = -hh * KY, S0 = hh * KY;
    stGround(k, { out: '#0f1417', outTex: [['30,40,46', .5], ['4,6,8', .5]], base: '#283035', edge: [12, 20], rim: .6,
      tex: [['10,14,16', .22], ['70,90,96', .08], ['40,70,56', .12]],
      outer(k) {
        /* 南边崖下：一层层往上冒的水汽 */
        k.vgrad(X0, S0 + 20, X1 - X0, YB, [[0, '#1a2228'], [1, '#56707a']]);
        for (let i = 0; i < 30; i++) k.blob(k.rnd(X0, X1), S0 + k.rnd(60, 130), 60 + R() * 90, '170,200,210', .2 + R() * .14, .4);
      },
      decor(k) {
        /* 层理：长长的、弯弯的几道 */
        for (let i = 0; i < 26; i++) { const y0 = k.rnd(-hh, hh), x0 = k.rnd(-hw - 40, hw - 200), a = [x0, Y(y0)]; let x = x0, y = y0; for (let j = 0; j < 6; j++) { x += 40 + R() * 50; y += (R() - .5) * 26; a.push(x, Y(y)) } k.line(a, 'rgba(23,17,13,' + (.28 + R() * .2) + ')', 1.2); k.line(a.map((v, i) => i % 2 ? v - 2.4 : v), 'rgba(150,180,190,.07)', 1.2) }
        stCracks(k, 34, .4, -hw, hw, -hh, hh);
        /* 苔：深青绿，贴着石缝 */
        for (let i = 0; i < 70; i++) { const x = k.rnd(-hw, hw), y = Y(k.rnd(-hh, hh)); k.ell(x, y, 6 + R() * 16, 2.6 + R() * 5, 'rgba(46,78,60,' + (.35 + R() * .25) + ')', 0, null, (R() - .5) * .6) }
        /* 水洼：深色，上沿一道亮边 */
        for (let i = 0; i < 16; i++) { const x = k.rnd(-hw + 40, hw - 40), y = Y(k.rnd(-hh + 40, hh - 40)), r = 14 + R() * 30; k.ell(x, y, r, r * .42, 'rgba(40,66,80,.55)', 1.1, 'rgba(23,17,13,.45)'); k.ell(x + r * .15, y + r * .06, r * .6, r * .2, 'rgba(90,130,150,.18)', 0); c.strokeStyle = 'rgba(170,210,225,.28)'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(x - r * .1, y - r * .06, r * .72, r * .26, 0, PI * 1.1, PI * 1.7); c.stroke() }
        stPebbles(k, 40, ['#4a545a', '#3c464c', '#5a666c'], -hw, hw, -hh, hh, 2, 5);
      } });
    /* 南边的崖沿：石头的断面往下掉 */
    { const a = [X0, S0 + 14]; for (let x = X0; x <= X1; x += 30) a.push(x, S0 + 12 + (R() - .5) * 10); a.push(X1, S0 + 14);
      const top = a.slice(2, -2); const pf = () => { c.beginPath(); c.moveTo(top[0], top[1]); for (let i = 2; i < top.length; i += 2) c.lineTo(top[i], top[i + 1]); for (let i = top.length - 2; i >= 0; i -= 2) c.lineTo(top[i] + 6, top[i + 1] + 40 + (i % 6) * 3); c.closePath() };
      k.shade(pf, '#2a3236', '#3e4a50', '#161c20', 5, 1.8); for (let i = 0; i < top.length; i += 6) k.line([top[i], top[i + 1] + 4, top[i] + 3, top[i + 1] + 34], 'rgba(23,17,13,.5)', 1.1);
      for (let i = 0; i < 16; i++) k.blob(k.rnd(X0, X1), S0 + 60 + R() * 30, 80 + R() * 60, '190,214,222', .22, .35) }
    /* 北边：青灰的崖壁，西边一道瀑布，正中一条石缝、几级石阶 */
    k.vgrad(X0, YT, X1 - X0, H0, [[0, '#06090b'], [1, '#1a2428']]);
    stCliff(k, X0, X1, H0 + 2, 158, ['#36414a', '#52606a', '#1e252b'], 0, { moss: 'rgba(52,90,66,.55)' });
    { const x = -hw * .58, w = 34; const pf = () => { c.beginPath(); c.moveTo(x - w * .6, H0 - 160); c.lineTo(x + w * .6, H0 - 160); c.lineTo(x + w, H0 + 4); c.lineTo(x - w, H0 + 4); c.closePath() };
      k.shade(pf, '#8eb6c8', '#d8f0f8', '#5a8aa0', 6, 1.8); c.save(); pf(); c.clip(); for (let i = 0; i < 12; i++) { const xx = x - w + R() * w * 2; k.line([xx, H0 - 160, xx + (xx - x) * .2, H0 + 4], i % 3 ? 'rgba(240,252,255,.5)' : 'rgba(40,80,100,.4)', 1.2 + R()) } c.restore();
      for (let i = 0; i < 6; i++) k.blob(x + (R() - .5) * 70, H0 + (R() - .3) * 16, 30 + R() * 24, '220,240,248', .16, .6) }
    k.poly([-30, H0 + 3, -16, H0 - 140, 14, H0 - 140, 30, H0 + 3], '#0a0e10', 1.8);
    for (let i = 0; i < 5; i++) { const y = H0 - i * 9, w = 30 - i * 3; k.poly([-w, y, w, y, w - 2, y - 7, -w + 2, y - 7], i % 2 ? '#3e4a52' : '#46525a', 1.3) }
    for (const [x, s, d] of [[-hw * .2, .7, 1], [hw * .42, .85, -1], [hw * .78, .6, 1]]) k.at(x, H0 - 130 - R() * 20, () => stPine(k, s, d));
    stVignette(k);
  },
  props(k, add, B) {
    const { hw, hh } = B, rk = i => stSpr('dy_r' + i, 100, 80, 50, 66, k => stRock(k, 1.1 + i * .25, ['#3a444a', '#56626a', '#20272c'], 7, 'rgba(52,90,66,.6)'), 271 + i), sp = i => stSpr('dy_s' + i, 80, 200, 40, 190, k => stSpire(k, 120 + i * 40, 20 + i * 4, ['#3a444a', '#56626a', '#20272c'], i ? .3 : -.3), 281 + i), pn = i => stSpr('dy_p' + i, 120, 130, 50, 118, k => { stRock(k, .9, ['#3a444a', '#56626a', '#20272c'], 6, 'rgba(52,90,66,.6)'); k.at(0, -14, () => stPine(k, .8, i ? -1 : 1)) }, 291 + i);
    for (const sx of [-1, 1]) { add('p', sx * (hw + 50), -hh + 60, sp(sx > 0 ? 1 : 0)); add('tree', sx * (hw + 64), -hh + 270, pn(sx > 0 ? 1 : 0)); add('p', sx * (hw + 40), 60, rk(sx > 0 ? 0 : 1)); add('p', sx * (hw + 70), hh - 100, sp(sx > 0 ? 0 : 1)); add('p', sx * (hw + 20), hh - 10, rk(2)) }
  } };
/* —— 四 · 双禽崖：崖顶。北边没有墙，是云海和远山；地上是被风刮秃的石头、干草、两只鸟的羽毛和吃剩的骨头；两个角上石柱顶着鸟巢 —— */
STAGE_SCENE.shuangqin = { n: '双禽崖', seed: 404,
  bake(k) {
    const { c, R, hw, hh, X0, X1, YT, YB } = k, Y = k.Y, H0 = -hh * KY, S0 = hh * KY;
    /* 天和云海先画（地面压在上面） */
    k.vgrad(X0, YT, X1 - X0, H0 + 30, [[0, '#141a26'], [.55, '#2e3240'], [1, '#5a5650']]);
    k.glow(hw * .45, H0 - 30, 220, '255,200,130', .2, .5);
    const ridge = (base, amp, col, sd) => { const Q = mkRng(sd), a = [X0, base + 40, X0, base]; for (let x = X0; x <= X1 + 40; x += 30 + Q() * 50) a.push(x, base - amp * (.3 + Q() * .7)); a.push(X1, base + 40); k.poly(a, col, 1.2, 'rgba(23,17,13,.5)') };
    ridge(H0 - 70, 70, '#3c3e4a', 7); ridge(H0 - 40, 50, '#30323c', 8);
    for (let i = 0; i < 22; i++) { const x = k.rnd(X0, X1), y = H0 - k.rnd(0, 60), w = 70 + R() * 140; k.poly([x - w, y, x - w * .6, y - 7, x + w * .3, y - 9, x + w, y], 'rgba(214,204,186,' + (.22 + R() * .2) + ')', 0) }
    ridge(H0 - 6, 22, '#26262e', 9);
    stGround(k, { out: 'rgba(0,0,0,0)', outTex: [['0,0,0', 0]], base: '#35302a', edge: [8, 16], rim: .6,
      tex: [['10,8,6', .2], ['110,96,70', .08], ['70,74,50', .1]],
      outer(k) { k.vgrad(X0, S0, X1 - X0, YB, [[0, '#2a2a30'], [1, '#8a8a8c']]); for (let i = 0; i < 26; i++) k.blob(k.rnd(X0, X1), S0 + k.rnd(50, 120), 70 + R() * 90, '210,206,196', .26, .35); c.fillStyle = '#141210'; c.fillRect(X0, H0 - 4, -hw - X0 - 6, S0 - H0 + 8); c.fillRect(hw + 6, H0 - 4, X1 - hw - 6, S0 - H0 + 8) },
      decor(k) {
        stCracks(k, 40, .4, -hw, hw, -hh, hh);
        /* 风刮出来的条纹 */
        for (let i = 0; i < 40; i++) { const x = k.rnd(-hw, hw), y = Y(k.rnd(-hh, hh)), l = 40 + R() * 90; k.line([x, y, x + l, y - l * .08], 'rgba(160,140,110,.07)', 3) }
        /* 干草一撮撮 */
        c.lineCap = 'round'; for (let i = 0; i < 150; i++) { const x = k.rnd(-hw - 20, hw + 20), y = Y(k.rnd(-hh - 10, hh + 10)), g = 120 + R() * 50 | 0; for (let j = -2; j <= 2; j++) { k.line([x + j * 1.6, y, x + j * 3 + 3, y - 5 - R() * 6], 'rgba(' + g + ',' + (g - 16) + ',70,.55)', 1.1) } }
        /* 爪痕 */
        for (let i = 0; i < 12; i++) { const x = k.rnd(-hw + 60, hw - 60), y = Y(k.rnd(-hh + 60, hh - 60)), a = R() * PI; for (let j = -1; j <= 1; j++) k.line([x + Math.cos(a + 1.6) * j * 5, y + Math.sin(a + 1.6) * j * 3, x + Math.cos(a) * 26 + Math.cos(a + 1.6) * j * 6, y + Math.sin(a) * 16 + Math.sin(a + 1.6) * j * 3], 'rgba(23,17,13,.55)', 1.3) }
        /* 羽毛：钦䲹的黑底白梢、鼓的黄纹白头；吃剩的骨头 */
        for (let i = 0; i < 18; i++) { const x = k.rnd(-hw, hw), y = Y(k.rnd(-hh, hh)); if (i % 2) stFeather(k, x, y, R() * TAU, .8 + R() * .5, '#2e2e34', '#a8a294', '#4a4a54', '#8a8478'); else stFeather(k, x, y, R() * TAU, .7 + R() * .5, '#a8843e', '#d8ccb0', '#c8a456', '#b8a888') }
        for (let i = 0; i < 12; i++) stBone(k, k.rnd(-hw + 40, hw - 40), Y(k.rnd(-hh + 40, hh - 40)), R() * PI, .8 + R() * .5);
        stPebbles(k, 34, ['#4c463e', '#5a544a', '#3c3630'], -hw, hw, -hh, hh, 2, 5);
      } });
    /* 北沿：一道石沿，正中一座天生的石桥伸进云里 */
    { const a = []; for (let x = -hw - 20; x <= hw + 20; x += 28) a.push(x, H0 - 3 + (R() - .5) * 6); k.line(a, ST_INK, 2.2) }
    { const pf = () => { c.beginPath(); c.moveTo(-40, H0 + 2); c.quadraticCurveTo(-30, H0 - 40, -10, H0 - 66); c.lineTo(12, H0 - 70); c.quadraticCurveTo(30, H0 - 40, 42, H0 + 2); c.closePath() }; k.shade(pf, '#3a352e', '#544c42', '#22201c', 5, 2); k.poly([-14, H0 - 64, -6, H0 - 92, 6, H0 - 96, 16, H0 - 70], '#2e2a24', 1.6); for (let i = 0; i < 4; i++) k.blob((R() - .5) * 120, H0 - 60 - R() * 30, 50, '220,214,200', .3, .4) }
    /* 两个角上：石柱顶着鸟巢 */
    for (const sx of [-1, 1]) k.at(sx * (hw - 150), H0 - 2, () => { stSpire(k, 104, 28, ['#3e3830', '#5a5246', '#24201a'], sx * .2); stNest(k, sx * 6, -104, 1.05, sx > 0 ? '#c8a04a' : '#2a2a30') });
    stVignette(k);
  },
  props(k, add, B) {
    const { hw, hh } = B, rk = i => stSpr('sq_r' + i, 100, 80, 50, 66, k => stRock(k, 1 + i * .25, ['#3e3830', '#5a5246', '#24201a']), 301 + i), ns = i => stSpr('sq_n' + i, 130, 190, 65, 180, k => { stSpire(k, 118 + i * 20, 24, ['#3e3830', '#5a5246', '#24201a'], i ? .25 : -.25); stNest(k, 0, -118 - i * 20, .85, i ? '#c8a04a' : '#2a2a30') }, 311 + i);
    for (const sx of [-1, 1]) { add('p', sx * (hw + 44), -hh + 170, rk(0)); add('p', sx * (hw + 60), 0, ns(sx > 0 ? 1 : 0)); add('p', sx * (hw + 40), hh - 120, rk(1)); add('p', sx * (hw + 30), hh + 40, rk(2)) }
  } };
/* 鸟巢：一圈枝子，里面一两枚蛋，挂着几根羽毛 */
function stNest(k, x, y, s, fc) {
  const { c, R } = k; k.at(x, y, () => {
    k.ell(0, 0, 40, 13, '#2a2018', 1.6);
    const tw = front => { for (let i = 0; i < 26; i++) { const a = R() * PI + (front ? 0 : PI), r = 30 + R() * 12, px = Math.cos(a) * r, py = Math.sin(a) * r * .32 + (front ? 2 : -2), d = a + PI / 2 + (R() - .5) * .9, l = 18 + R() * 16; k.limb([px - Math.cos(d) * l / 2, py - Math.sin(d) * l * .16, px + Math.cos(d) * l / 2, py + Math.sin(d) * l * .16], 1.6, ['#5a4430', '#3e2e20', '#6e5438'][i % 3]) } };
    tw(0); k.ell(9, -4, 4.6, 3.4, '#ddd4be', 1.2); k.ell(8, -5, 1.4, .8, 'rgba(255,255,255,.5)', 0); tw(1);
    for (const [px, a] of [[-30, -.6], [26, .8], [34, 1.4]]) stFeather(k, px, 6, a, .7, fc, '#f0ead8');
  }, s);
}
/* —— 五 · 凶水潭：九婴的水潭。浅浅一潭暗蓝的水，十字形的石堤正好落在两条可能的「水火分界」线上，正中一座圆石台；
       北边崖洞上刻着九个蛇头，左边淌水、右边渗火 —— */
STAGE_SCENE.xiongtan = { n: '凶水潭', seed: 505,
  bake(k) {
    const { c, R, hw, hh, X0, X1, YT } = k, Y = k.Y, H0 = -hh * KY;
    stGround(k, { out: '#081218', outTex: [['20,40,52', .5], ['2,4,6', .5]], base: '#13232b', edge: [6, 14], rim: .7,
      tex: [['30,60,74', .14], ['4,10,14', .26], ['40,70,70', .08]],
      outer(k) { for (let i = 0; i < 60; i++) { const x = k.rnd(X0, X1), y = k.Y(k.rnd(-hh - 60, hh + 260)), r = 20 + R() * 50; k.ell(x, y, r, r * .3, null, 1.1, 'rgba(110,170,200,' + (.08 + R() * .1) + ')') } },
      decor(k) {
        /* 水底的石头、水草，水面的波纹 */
        for (let i = 0; i < 50; i++) { const x = k.rnd(-hw, hw), y = Y(k.rnd(-hh, hh)), r = 6 + R() * 16; k.ell(x, y, r, r * .55, 'rgba(36,56,62,.55)', 0) }
        for (let i = 0; i < 60; i++) { const x = k.rnd(-hw, hw), y = Y(k.rnd(-hh, hh)); for (let j = 0; j < 3; j++) k.line([x + j * 4, y, x + j * 4 + (R() - .5) * 8, y - 8 - R() * 10], 'rgba(46,90,70,.5)', 1.2) }
        for (let i = 0; i < 90; i++) { const x = k.rnd(-hw, hw), y = Y(k.rnd(-hh, hh)), r = 10 + R() * 34; c.strokeStyle = 'rgba(140,200,220,' + (.07 + R() * .1) + ')'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(x, y, r, r * .3, 0, PI * (1 + R() * .3), PI * (1.6 + R() * .3)); c.stroke() }
        /* 十字石堤：一块块条石，比水亮一点（别太亮，分界线和红半场要跳得出来） */
        const W = 46, slab = (x0, y0, x1, y1, v) => k.shade(() => k.pth([x0, Y(y0), x1, Y(y0), x1, Y(y1), x0, Y(y1)], 1), 'rgb(' + (40 + v) + ',' + (46 + v) + ',' + (48 + v) + ')', 'rgb(' + (58 + v) + ',' + (66 + v) + ',' + (68 + v) + ')', 'rgb(' + (24 + v) + ',' + (28 + v) + ',' + (30 + v) + ')', 3, 1.5);
        for (let y = -hh - 30; y < hh + 30; y += 58) { if (Math.abs(y + 29) < 120) continue; const j = (R() - .5) * 6; slab(-W + j, y + 2, W + j, y + 56, R() * 8 | 0) }
        for (let x = -hw - 30; x < hw + 30; x += 74) { if (Math.abs(x + 37) < 130) continue; const j = (R() - .5) * 5; slab(x + 2, -W * 1.1 + j, x + 72, W * 1.1 + j, R() * 8 | 0) }
        /* 正中的圆石台：一圈条石，刻着一圈水纹、一圈火纹 */
        const ring = (r0, r1, n, v) => { for (let i = 0; i < n; i++) { const a0 = i / n * TAU + .02, a1 = (i + 1) / n * TAU - .02; k.shade(() => { c.beginPath(); c.ellipse(0, 0, r1, r1 * KY, 0, a0, a1); c.ellipse(0, 0, r0, r0 * KY, 0, a1, a0, true); c.closePath() }, 'rgb(' + (44 + v) + ',' + (50 + v) + ',' + (52 + v) + ')', 'rgb(' + (62 + v) + ',' + (70 + v) + ',' + (72 + v) + ')', 'rgb(' + (26 + v) + ',' + (30 + v) + ',' + (32 + v) + ')', 3, 1.5) } };
        k.ell(4, 6, 150, 150 * KY, 'rgba(0,0,0,.35)', 0); ring(70, 140, 16, 0); ring(0.1, 70, 1, 4);
        c.strokeStyle = 'rgba(23,17,13,.55)'; c.lineWidth = 1.3; for (const r of [52, 104]) { c.beginPath(); c.ellipse(0, 0, r, r * KY, 0, 0, TAU); c.stroke() }
        for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, r = 104; c.strokeStyle = i % 2 ? 'rgba(120,180,200,.35)' : 'rgba(220,120,70,.32)'; c.lineWidth = 1.4; c.beginPath(); c.arc(Math.cos(a) * r, Math.sin(a) * r * KY, 6, a + PI * .2, a + PI * 1.2); c.stroke() }
        /* 潭边漂着的枯枝、白骨 */
        for (let i = 0; i < 8; i++) stBone(k, k.rnd(-hw + 60, hw - 60), Y(k.rnd(-hh + 60, hh - 60)), R() * PI, .9);
      } });
    /* 北边：黑青的崖壁，正中一个洞，洞口上刻九个蛇头；洞里淌出水来，左边一道瀑布，右边崖缝里渗着火 */
    k.vgrad(X0, YT, X1 - X0, H0, [[0, '#05080a'], [1, '#141e26']]);
    stCliff(k, X0, X1, H0 + 2, 156, ['#28323a', '#3c4852', '#161c22'], 0);
    const cave = () => { c.beginPath(); c.moveTo(-74, H0 + 3); c.lineTo(-70, H0 - 56); c.quadraticCurveTo(-44, H0 - 104, 0, H0 - 108); c.quadraticCurveTo(46, H0 - 102, 70, H0 - 56); c.lineTo(76, H0 + 3); c.closePath() };
    cave(); c.fillStyle = '#04070a'; c.fill(); cave(); c.strokeStyle = ST_INK; c.lineWidth = 2.4; c.stroke();
    { const pf = () => { c.beginPath(); c.moveTo(-60, H0 + 4); c.quadraticCurveTo(-30, H0 - 14, 0, H0 - 16); c.quadraticCurveTo(30, H0 - 14, 60, H0 + 4); c.closePath() }; k.shade(pf, '#2a5a70', '#5a96aa', '#183848', 3, 1.6); for (let i = 0; i < 6; i++) k.line([-40 + i * 16, H0 - 4, -38 + i * 16, H0 - 12], 'rgba(200,236,248,.5)', 1.1) }
    for (let i = 0; i < 9; i++) { const a = PI + (i + .5) / 9 * PI, x = Math.cos(a) * 102, y = H0 - 36 + Math.sin(a) * 96; k.at(x, y, () => stSnakeHead(k, a + PI / 2), 1.25) }
    { const x = -hw * .62, w = 26; const pf = () => { c.beginPath(); c.moveTo(x - w * .5, H0 - 156); c.lineTo(x + w * .5, H0 - 156); c.lineTo(x + w, H0 + 4); c.lineTo(x - w, H0 + 4); c.closePath() }; k.shade(pf, '#6e9ab0', '#c8e6f0', '#40687e', 5, 1.8); c.save(); pf(); c.clip(); for (let i = 0; i < 9; i++) { const xx = x - w + R() * w * 2; k.line([xx, H0 - 156, xx, H0 + 4], 'rgba(230,248,255,.45)', 1.2) } c.restore(); for (let i = 0; i < 5; i++) k.blob(x + (R() - .5) * 60, H0, 32, '210,236,246', .15, .6) }
    c.save(); c.globalCompositeOperation = 'lighter'; { const x = hw * .6; for (let i = 0; i < 3; i++) { const xx = x + i * 26 - 26, a = [xx, H0 - 150 + i * 20, xx + 6, H0 - 110, xx - 3, H0 - 64, xx + 4, H0 - 20, xx, H0 + 2]; k.line(a, 'rgba(255,100,40,.32)', 6); k.line(a, 'rgba(255,180,90,.7)', 1.6) } k.blob(x, H0, 90, '255,110,40', .22, .5) } c.restore();
    stVignette(k, 'rgba(4,7,9,');
  },
  props(k, add, B) {
    const { hw, hh } = B, dt = i => stSpr('xt_d' + i, 130, 170, 60, 160, k => stDeadTree(k, 110 + i * 26, i ? 1 : -1), 321 + i), rd = i => stSpr('xt_r' + i, 70, 70, 35, 60, k => stReeds(k, 1 + i * .2), 331 + i), rk = i => stSpr('xt_k' + i, 100, 80, 50, 66, k => stRock(k, 1.1 + i * .2, ['#28323a', '#3c4852', '#161c22'], 7, 'rgba(46,90,70,.6)'), 341 + i);
    for (const sx of [-1, 1]) { add('tree', sx * (hw + 60), -hh + 120, dt(sx > 0 ? 1 : 0)); add('p', sx * (hw + 30), -hh + 40, rd(0)); add('p', sx * (hw + 40), 0, rk(0)); add('p', sx * (hw + 26), 60, rd(1)); add('tree', sx * (hw + 70), hh - 90, dt(sx > 0 ? 0 : 1)); add('p', sx * (hw + 36), hh + 30, rd(0)); add('p', sx * 220, hh + 60, rk(1)) }
  } };
/* 刻在石头上的蛇头（九婴洞口那一圈） */
function stSnakeHead(k, a) {
  const { c } = k; k.at(0, 0, () => {
    k.limb([0, 16, -2, 8, 0, 0], 7, '#3c4852', '#56646e');
    k.shade(() => { c.beginPath(); c.moveTo(-7, 3); c.quadraticCurveTo(-10, -6, -4.6, -15); c.quadraticCurveTo(0, -19, 4.6, -15); c.quadraticCurveTo(10, -6, 7, 3); c.closePath() }, '#46525c', '#6a7882', '#2a323a', 2.4, 1.6);
    k.line([-5, -4, 0, -2, 5, -4], 'rgba(23,17,13,.6)', 1); k.ell(-3.2, -9, 1.5, 1.5, '#d8452e', .8); k.ell(3.2, -9, 1.5, 1.5, '#d8452e', .8); k.line([0, -18, 0, -21, -2, -23.6, 0, -21, 2, -23.6], '#b23a2a', 1.2);
  }, 1, a);
}
/* 水里的枯树：没有叶子，枝子像爪子 */
function stDeadTree(k, h, dir, dry) {
  const { c, R } = k; k.ell(0, 2, 36, 9, 'rgba(0,0,0,.4)', 0); if (!dry) { c.strokeStyle = 'rgba(140,190,210,.3)'; c.lineWidth = 1.2; for (const r of [22, 34]) { c.beginPath(); c.ellipse(0, 2, r, r * .28, 0, 0, TAU); c.stroke() } }
  const tr = [0, 2, dir * 6, -h * .35, -dir * 4, -h * .7, dir * 10, -h];
  for (let i = 0; i < 4; i++) { const hb = h * (.4 + i * .14), sx = i % 2 ? dir : -dir, l = 24 + R() * 20; k.limb([sx * 2, -hb, sx * l * .5, -hb - l * .5, sx * l, -hb - l * .4, sx * (l + 8), -hb - l * .7], 2.2, '#34322e', '#504c46') }
  k.limb(tr, 7, '#34322e', '#56524a');
}
/* 芦苇一丛 */
function stReeds(k, s) {
  const { c, R } = k; k.ell(0, 1, 22 * s, 6 * s, 'rgba(0,0,0,.35)', 0);
  for (let i = 0; i < 11; i++) { const x = (R() - .5) * 30 * s, h = (34 + R() * 30) * s, b = (R() - .5) * 14 * s; k.limb([x, 0, x + b * .4, -h * .5, x + b, -h], 1.1, i % 3 ? '#4e6a44' : '#6a8450'); if (i % 3 === 0) k.ell(x + b, -h - 4 * s, 2 * s, 6 * s, '#6a4a2e', 1) }
}

/* ================= 星陨遗迹：原来是同一个方厅的两关 ================= */
/* —— 前厅：塌了一半的星殿。大石板上嵌着青色的星纹，信徒在这里点了蜡烛、画了紫色的法阵；北边破墙上一道还亮着的拱门，墙头外是夜空 —— */
STAGE_SCENE.qianting = { n: '前厅', seed: 1101,
  bake(k) {
    const { c, R, hw, hh, X0, X1, YT } = k, Y = k.Y, H0 = -hh * KY;
    stGround(k, { out: '#121214', outTex: [['30,30,34', .4], ['4,4,5', .5], ['40,56,36', .2]], base: '#33312d', edge: [8, 20], rim: .7, n: 120,
      tex: [['10,10,8', .2], ['80,76,66', .06], ['50,70,44', .1]],
      decor(k) {
        /* 大石板：错缝铺，有的缺了角、塌了 */
        const G = 120; for (let j = 0, y = -hh - 40; y < hh + 40; y += G * .75, j++) for (let x = -hw - 60 + (j % 2) * G / 2; x < hw + 60; x += G) { const v = R() * 12 - 6 | 0, q = [x + 2, Y(y + 2), x + G - 2, Y(y + 2), x + G - 2, Y(y + G * .75 - 2), x + 2, Y(y + G * .75 - 2)]; if (R() < .06) { k.poly(q, '#1a1918', 1.4); stPebbles(k, 5, ['#4a4740', '#3a3833'], x + 10, x + G - 10, y + 10, y + G * .7, 2, 6); continue } k.shade(() => k.pth(q, 1), 'rgb(' + (54 + v) + ',' + (52 + v) + ',' + (47 + v) + ')', 'rgb(' + (70 + v) + ',' + (67 + v) + ',' + (60 + v) + ')', 'rgb(' + (36 + v) + ',' + (34 + v) + ',' + (31 + v) + ')', 3, 1.4) }
        stCracks(k, 50, .5, -hw, hw, -hh, hh);
        /* 嵌在地里的星纹：青色的细线，一颗颗星点（很淡） */
        c.save(); c.globalCompositeOperation = 'lighter'; for (let g = 0; g < 6; g++) { const cx = k.rnd(-hw + 100, hw - 100), cy = k.rnd(-hh + 100, hh - 100), pts = []; for (let i = 0; i < 4; i++) pts.push([cx + (R() - .5) * 240, cy + (R() - .5) * 160]); for (let i = 1; i < pts.length; i++) k.line([pts[i - 1][0], Y(pts[i - 1][1]), pts[i][0], Y(pts[i][1])], 'rgba(110,205,255,.14)', 1.4); for (const p of pts) k.blob(p[0], Y(p[1]), 12, '110,205,255', .3) } c.restore();
        /* 信徒画的法阵：紫色，两圈加一颗六角星（不用红、不用金） */
        k.at(-hw * .45, Y(hh * .2), () => { c.strokeStyle = 'rgba(160,110,220,.32)'; c.lineWidth = 2; for (const r of [70, 86]) { c.beginPath(); c.ellipse(0, 0, r, r * KY, 0, 0, TAU); c.stroke() } for (const o of [-PI / 2, PI / 2]) { c.beginPath(); for (let i = 0; i < 4; i++) { const a = o + i * TAU / 3; c.lineTo(Math.cos(a) * 70, Math.sin(a) * 70 * KY) } c.stroke() } });
        /* 苔、落叶、倒在地上的石像头 */
        for (let i = 0; i < 40; i++) k.ell(k.rnd(-hw, hw), Y(k.rnd(-hh, hh)), 6 + R() * 14, 2.4 + R() * 4, 'rgba(56,80,46,' + (.3 + R() * .2) + ')', 0, null, (R() - .5) * .5);
        k.at(hw - 120, Y(-hh + 140), () => { k.ell(4, 6, 40, 10, 'rgba(0,0,0,.4)', 0); k.shade(() => { c.beginPath(); c.ellipse(0, -10, 32, 22, -.3, 0, TAU) }, '#5a5650', '#76726a', '#3a3732', 4, 1.8); k.line([-14, -16, -4, -14], ST_INK, 1.6); k.line([6, -20, 14, -22], ST_INK, 1.6); k.line([-6, -2, 8, -6], ST_INK, 1.4); k.ell(-30, -14, 8, 10, '#5a5650', 1.6) });
      } });
    /* 北边：墙头外是夜空；破墙、正中一道亮着的拱门 */
    k.vgrad(X0, YT, X1 - X0, H0, [[0, '#070912'], [1, '#1a2034']]); for (let i = 0; i < 60; i++) k.ell(k.rnd(X0, X1), k.rnd(YT, H0 - 60), .8 + R(), .8 + R(), 'rgba(230,240,255,' + (.3 + R() * .5) + ')', 0);
    { const a = [X0, H0 + 4]; for (let x = X0; x <= X1; x += 30 + R() * 30) { const t = Math.abs(x) < 120 ? 150 : 70 + R() * 70 + (Math.sin(x * .01) + 1) * 20; a.push(x, H0 - t) } a.push(X1, H0 + 4); k.shade(() => k.pth(a, 1), '#3c3a36', '#56534c', '#24231f', 5, 1.9); c.save(); k.pth(a, 1); c.clip(); for (let y = H0 - 150; y < H0; y += 18) { k.line([X0, y, X1, y], 'rgba(23,17,13,.45)', 1.1); for (let x = X0 + (y / 18 % 2 ? 0 : 20); x < X1; x += 40) k.line([x, y, x, y + 18], 'rgba(23,17,13,.4)', 1.1) } for (let i = 0; i < 26; i++) k.ell(k.rnd(X0, X1), H0 - k.rnd(10, 120), 6 + R() * 16, 3 + R() * 6, 'rgba(56,80,46,.6)', 0); c.restore() }
    for (let i = 0; i < 16; i++) { const x = k.rnd(X0, X1); k.limb([x, H0 - 100 - R() * 40, x + (R() - .5) * 10, H0 - 60, x + (R() - .5) * 14, H0 - 20 - R() * 30], 1.6, '#3a5a34') }
    const arch = () => { c.beginPath(); c.moveTo(-54, H0 + 3); c.lineTo(-54, H0 - 66); c.quadraticCurveTo(0, H0 - 124, 54, H0 - 66); c.lineTo(54, H0 + 3); c.closePath() };
    arch(); c.fillStyle = '#06070a'; c.fill(); c.save(); arch(); c.clip(); k.glow(0, H0 - 30, 90, '110,205,255', .45, 1); c.restore(); arch(); c.strokeStyle = ST_INK; c.lineWidth = 7; c.stroke(); c.strokeStyle = '#6a675e'; c.lineWidth = 4; c.stroke();
    for (const sx of [-1, 1]) k.line([sx * 84, H0 - 116, sx * 78, H0 - 92, sx * 88, H0 - 80, sx * 80, H0 - 52], 'rgba(143,226,255,.8)', 1.8);
    stVignette(k);
  },
  props(k, add, B) {
    const { hw, hh } = B, pl = i => stSpr('qt_p' + i, 70, 190, 35, 178, k => stRuinPillar(k, [150, 90, 60][i], i > 0), 1111 + i), cd = stSpr('qt_c', 50, 40, 25, 32, k => stCandles(k), 1121), bn = stSpr('qt_b', 50, 140, 14, 130, k => stBanner(k, 120, ['#3a2f52', '#56467a', '#241c36'], '#c8b8e8'), 1122);
    for (const sx of [-1, 1]) for (let y = -hh + 70, i = 0; y < hh + 60; y += 190, i++) add('p', sx * (hw + 34), y, pl((i + (sx > 0 ? 1 : 0)) % 3));
    for (const [x, y] of [[-hw - 20, -hh + 170], [hw + 22, 40], [-hw - 26, hh - 70], [hw + 30, hh - 160]]) add('p', x, y, cd, { glow: ['gold', 18, 34, .45], ph: x });
    for (const sx of [-1, 1]) add('p', sx * (hw + 64), -hh + 260, bn);
  } };
/* 断了的石柱，缠着藤 */
function stRuinPillar(k, h, broken) {
  const { c, R } = k; k.ell(4, 2, 26, 7, 'rgba(0,0,0,.45)', 0);
  k.shade(() => k.pth([-18, 2, 18, 2, 16, -10, -16, -10], 1), '#4e4b45', '#6a675e', '#33312c', 2.4, 1.8);
  const top = []; if (broken) for (let x = -12; x <= 12; x += 3 + R() * 3) top.push(x, -h + (R() - .5) * 14); else top.push(-12, -h, 12, -h);
  k.shade(() => { c.beginPath(); c.moveTo(-12, -10); c.lineTo(-12, -h); for (let i = 0; i < top.length; i += 2) c.lineTo(top[i], top[i + 1]); c.lineTo(12, -h); c.lineTo(12, -10); c.closePath() }, '#5a5750', '#7a766c', '#3a3833', 4, 1.8);
  for (let x = -6; x <= 6; x += 6) k.line([x, -12, x, -h + 8], 'rgba(23,17,13,.35)', 1);
  if (!broken) { k.shade(() => k.pth([-17, -h, 17, -h, 15, -h - 10, -15, -h - 10], 1), '#5a5750', '#7a766c', '#3a3833', 2, 1.6) }
  k.limb([-12, -h * .2, 4, -h * .35, -10, -h * .55, 8, -h * .7], 1.6, '#3a5a34'); for (let i = 0; i < 6; i++) k.ell(k.rnd(-12, 12), -h * (.2 + R() * .55), 3, 2, '#4a7a40', .8);
}
/* 一簇蜡烛（信徒点的） */
function stCandles(k) {
  k.ell(0, 1, 18, 5, 'rgba(0,0,0,.4)', 0); k.ell(0, -1, 14, 4, 'rgba(200,190,170,.4)', 0);
  for (const [x, h] of [[-8, 12], [0, 18], [7, 10], [-2, 8]]) { k.shade(() => k.pth([x - 2.4, 0, x + 2.4, 0, x + 2.4, -h, x - 2.4, -h], 1), '#e8dcc0', '#fff6e0', '#b8aa8c', 1, 1.2); k.ell(x, -h - 3.4, 1.6, 3, '#ffd070', 0); k.ell(x, -h - 2.6, .8, 1.4, '#fff8e0', 0) }
}
/* —— 凶猿的巢：朱厌占了这一间。满地的土和碎石、乱草铺的窝、啃过的骨头、被扒开的木箱；北墙上一道道爪痕 —— */
STAGE_SCENE.yuanchao = { n: '凶猿的巢', seed: 1202,
  bake(k) {
    const { c, R, hw, hh, X0, X1, YT } = k, Y = k.Y, H0 = -hh * KY, NY = -150;
    stGround(k, { out: '#141210', outTex: [['36,30,22', .4], ['4,4,3', .5]], base: '#332b22', edge: [10, 26], rim: .6,
      tex: [['10,8,6', .22], ['90,74,50', .08], ['60,70,40', .08]],
      decor(k) {
        stCracks(k, 40, .45, -hw, hw, -hh, hh);
        /* 剩下的几块石板，大半被土埋了 */
        for (let i = 0; i < 18; i++) { const x = k.rnd(-hw, hw), y = k.rnd(-hh, hh), w = 50 + R() * 50, q = [x, Y(y), x + w, Y(y + (R() - .5) * 8), x + w - 4, Y(y + 40), x + 4, Y(y + 44)]; k.shade(() => k.pth(q, 1), '#3e3a34', '#4e4942', '#2c2924', 2, 1.2); k.blob(x + w * (R() < .5 ? .1 : .9), Y(y + 22), 34, '51,43,34', .9) }
        /* 乱草：一大片窝，正中偏北（首领站的地方），四边零零星星 */
        k.blob(0, Y(NY), 200, '120,96,50', .25);
        c.lineCap = 'round'; for (let i = 0; i < 900; i++) { const near = i < 650, a = R() * TAU, r = near ? Math.sqrt(R()) * 190 : 0, x = near ? Math.cos(a) * r : k.rnd(-hw, hw), y = near ? NY + Math.sin(a) * r * .8 : k.rnd(-hh, hh), b = R() * PI, l = 8 + R() * 12, g = 130 + R() * 60 | 0; if (!near && R() < .7) continue; k.line([x, Y(y), x + Math.cos(b) * l, Y(y) + Math.sin(b) * l * KY], 'rgba(' + g + ',' + (g - 26) + ',' + (60 + R() * 20 | 0) + ',.6)', 1.3) }
        for (let i = 0; i < 70; i++) { const a = R() * TAU, r = 150 + R() * 70, x = Math.cos(a) * r, y = NY + Math.sin(a) * r * .8, d = a + PI / 2 + (R() - .5), l = 24 + R() * 30; k.limb([x - Math.cos(d) * l / 2, Y(y - Math.sin(d) * l / 2), x + Math.cos(d) * l / 2, Y(y + Math.sin(d) * l / 2)], 2 + R() * 1.6, ['#4a3626', '#5c442e', '#3a2a1c'][i % 3]) }
        /* 啃过的骨头、白色的猿毛、果核 */
        for (let i = 0; i < 26; i++) { const near = i < 12, a = R() * TAU, r = near ? 160 + R() * 80 : 0; stBone(k, near ? Math.cos(a) * r : k.rnd(-hw + 40, hw - 40), Y(near ? NY + Math.sin(a) * r * .8 : k.rnd(-hh + 40, hh - 40)), R() * PI, .9 + R() * .5) }
        for (let i = 0; i < 30; i++) { const x = k.rnd(-hw, hw), y = Y(k.rnd(-hh, hh)); for (let j = 0; j < 3; j++) k.line([x + j * 2, y, x + j * 3 + 4, y - 3], 'rgba(236,228,210,.5)', 1) }
        /* 被扒开的木箱：碎木板散了一地 */
        for (const [x, y] of [[-hw + 110, hh - 120], [hw - 140, -hh + 120], [hw - 90, hh - 60]]) for (let i = 0; i < 6; i++) k.at(x + (R() - .5) * 70, Y(y + (R() - .5) * 50), () => { k.shade(() => k.pth([-14, -3, 14, -3, 14, 3, -14, 3], 1), '#6a5236', '#86693f', '#4a3a26', 1.4, 1.3); k.line([-8, -3, -8, 3], 'rgba(23,17,13,.5)', 1) }, 1, R() * PI);
        stPebbles(k, 60, ['#4a4640', '#5a564e', '#3a3732'], -hw, hw, -hh, hh, 2, 6);
      } });
    /* 北边：破石墙，上面一道道爪痕；墙头塌了几处，挂着藤 */
    k.vgrad(X0, YT, X1 - X0, H0, [[0, '#060606'], [1, '#1a1814']]);
    { const a = [X0, H0 + 4]; for (let x = X0; x <= X1; x += 34 + R() * 30) a.push(x, H0 - 120 - R() * 26 + (R() < .15 ? 40 : 0)); a.push(X1, H0 + 4); k.shade(() => k.pth(a, 1), '#3e3a34', '#58534a', '#26231f', 5, 1.9); c.save(); k.pth(a, 1); c.clip(); for (let y = H0 - 150; y < H0; y += 20) { k.line([X0, y, X1, y], 'rgba(23,17,13,.45)', 1.1); for (let x = X0 + (y / 20 % 2 ? 0 : 24); x < X1; x += 48) k.line([x, y, x, y + 20], 'rgba(23,17,13,.4)', 1.1) } c.restore() }
    for (let i = 0; i < 9; i++) { const x = k.rnd(X0 + 60, X1 - 60); if (Math.abs(x) < 90) continue; const y = H0 - 50 - R() * 50; for (let j = 0; j < 4; j++) k.line([x + j * 7, y - 20, x + j * 7 + 10, y + 24], 'rgba(23,17,13,.75)', 2); for (let j = 0; j < 4; j++) k.line([x + j * 7 + 1, y - 20, x + j * 7 + 11, y + 24], 'rgba(200,190,170,.18)', 1) }
    const gap = () => { c.beginPath(); c.moveTo(-50, H0 + 3); c.lineTo(-44, H0 - 80); c.lineTo(-20, H0 - 110); c.lineTo(10, H0 - 104); c.lineTo(40, H0 - 86); c.lineTo(52, H0 + 3); c.closePath() };
    gap(); c.fillStyle = '#070606'; c.fill(); gap(); c.strokeStyle = ST_INK; c.lineWidth = 2.4; c.stroke();
    for (let i = 0; i < 14; i++) { const x = k.rnd(X0, X1); k.limb([x, H0 - 130, x + (R() - .5) * 12, H0 - 90, x + (R() - .5) * 16, H0 - 40 - R() * 40], 1.8, '#3a5a34') }
    stVignette(k);
  },
  props(k, add, B) {
    const { hw, hh } = B, tr = i => stSpr('yc_t' + i, 130, 200, 65, 188, k => stDeadTree(k, 140 + i * 20, i ? -1 : 1, 1), 1211 + i), rk = i => stSpr('yc_r' + i, 100, 80, 50, 66, k => stRock(k, 1 + i * .25, ['#4a4640', '#625e56', '#2c2925'], 7, 'rgba(56,80,46,.6)'), 1221 + i), sk = stSpr('yc_s', 70, 40, 35, 30, k => { for (const [x, y, s] of [[-14, 0, 1], [10, 2, .9], [0, -10, 1.1], [18, -6, .8]]) k.at(x, y, () => { k.shade(() => { const c = k.c; c.beginPath(); c.ellipse(0, -6, 8, 7, 0, 0, TAU) }, '#e0d4ba', '#f6eedc', '#b0a488', 1.6, 1.4); k.ell(-3, -6, 1.8, 2, '#201612', 0); k.ell(3, -6, 1.8, 2, '#201612', 0) }, s) }, 1231);
    for (const sx of [-1, 1]) { add('tree', sx * (hw + 60), -hh + 120, tr(sx > 0 ? 1 : 0)); add('p', sx * (hw + 40), -hh + 300, rk(0)); add('p', sx * (hw + 30), 60, sk); add('tree', sx * (hw + 70), hh - 120, tr(sx > 0 ? 0 : 1)); add('p', sx * (hw + 34), hh + 30, rk(1)) }
    add('p', -200, hh + 70, rk(2)); add('p', 230, hh + 60, rk(0));
  } };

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
function bakeStage(name, B, BS, S) {
  const D = STAGE_SCENE[name], mx = 150, top = 260, bot = 170, ox = B.hw + mx, oy = B.hh + top, W = B.hw * 2 + mx * 2, H = B.hh * 2 + top + bot;
  const cv = mkCv(W * BS, H * KY * BS), c = cv.getContext('2d'); c.fillStyle = '#060607'; c.fillRect(0, 0, cv.width, cv.height);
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
