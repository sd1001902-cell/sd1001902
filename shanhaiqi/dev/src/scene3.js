/* ================= 挑战各处的画：一处一幅小帛画 =================
   不周山、归墟、悬赏、秘境的四个洞门、相柳之渊、讨伐凶神、演武场、山海游。和首页的山海图一个画法：
   夜蓝的天、石青石绿的山勾金线、云气、朱砂的日。挑战页的八块牌子、各玩法页顶上的横幅都用它。
   SCN3.url(哪一处, 宽, 高, 参数) 给一张图的地址；画过的存着。进度（爬到哪、走到第几场）是画在图上的。 */
const SCN3 = (() => {
  const cache = {}; let W = 180, H = 140, KK = 2.5, u = 1, SILK = null;
  const G = 'rgba(239,213,140,.9)', G2 = 'rgba(239,213,140,.6)';
  const ha = (hex, a) => `rgba(${parseInt(hex.slice(1, 3), 16)},${parseInt(hex.slice(3, 5), 16)},${parseInt(hex.slice(5, 7), 16)},${a})`;
  // 一座山：两笔弧线收到尖上，勾金线，再顺着山势描几道皴
  function pk(x, by, w, h, top, bot, line, lean = 0) {
    const ax = x + lean, ay = by - h; c.fillStyle = lgrad(0, ay, 0, by, [[0, top], [1, bot]]);
    c.beginPath(); c.moveTo(x - w / 2, by); c.bezierCurveTo(x - w * .3, by - h * .35, ax - w * .1, ay + h * .25, ax, ay); c.bezierCurveTo(ax + w * .09, ay + h * .2, x + w * .32, by - h * .4, x + w / 2, by); c.closePath(); c.fill();
    if (line) { c.strokeStyle = line; c.lineWidth = 1; c.stroke(); for (let i = 1; i <= 3; i++) { const sg = i % 2 ? -1 : 1, q = i / 4; c.globalAlpha = .6 - q * .2; c.beginPath(); c.moveTo(ax + sg * w * .02 * i, ay + h * q * .5); c.bezierCurveTo(ax + sg * w * (.08 + q * .1), ay + h * (q * .5 + .14), ax + sg * w * (.1 + q * .16), by - h * .22, x + sg * w * (.16 + q * .14), by); c.stroke(); } c.globalAlpha = 1; }
    return [ax, ay];
  }
  // 一排云头
  function bank(y, yb, amp, top, bot, seed, line = 'rgba(150,108,50,.85)') {
    const r = rng(seed), xs = []; c.beginPath(); c.moveTo(-12, yb); c.lineTo(-12, y); let x = -12;
    while (x < W + 12) { const w = (30 + r() * 26) * u, h = amp * (.6 + r() * .6); c.bezierCurveTo(x + w * .1, y - h * 1.25, x + w * .9, y - h * 1.25, x + w, y); xs.push([x + w * .5, h]); x += w; }
    c.lineTo(W + 12, yb); c.closePath(); c.fillStyle = lgrad(0, y - amp, 0, yb, [[0, top], [1, bot]]); c.fill(); c.strokeStyle = line; c.lineWidth = 1; c.stroke();
    for (const [mx, h] of xs) yunqi(mx, y - h * .2, Math.min(7 * u, h * .52), -1.4, 1, line, 1.1 * u, 1.5);
  }
  // 缠在山腰的一带云
  function belt(y, s, seed, a = .34) {
    c.fillStyle = lgrad(0, y - 5 * u, 0, y + 5 * u, [[0, 'rgba(252,238,204,0)'], [.5, `rgba(252,238,204,${a})`], [1, 'rgba(252,238,204,0)']]); c.fillRect(0, y - 5 * u, W, 10 * u);
    const r = rng(seed); for (let x = W * .06; x < W; x += W * .2) yunqi(x + r() * 12 * u, y + (r() - .5) * 4 * u, s * (.8 + r() * .5), -1.4, r() < .5 ? 1 : -1, 'rgba(170,124,60,.7)', 1.1 * u, 2);
  }
  function stars(n, yMax, seed) { const r = rng(seed); for (let i = 0; i < n; i++) { c.fillStyle = `rgba(240,216,150,${.2 + r() * .55})`; c.beginPath(); c.arc(r() * W, r() * yMax, (.4 + r() * .8) * u, 0, TAU); c.fill(); } }
  function sun(x, y, r, a = .5) { glow(x, y, r * 3.2, `rgba(244,116,52,${a})`); c.fillStyle = rgrad(x - r * .25, y - r * .25, r * .1, r * 1.2, [[0, '#f6804a'], [.7, '#d03e24'], [1, '#a62816']]); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.strokeStyle = H3.jinL; c.lineWidth = Math.max(1, r * .07); c.stroke(); }
  function moon(x, y, r) { glow(x, y, r * 2.6, 'rgba(232,228,200,.3)'); c.fillStyle = '#efe7cb'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.strokeStyle = 'rgba(201,162,75,.8)'; c.lineWidth = 1; c.stroke(); }
  // 把一只兽画进来：和卡面上一样勾一圈墨线、垫影子。s = 1 差不多是卡面上那么大
  function beast(k, x, y, s, flip, rad = .9, clip) { if (!ART[k]) return; const f = ART_FRAME[k] || [0, 0, 1.2], sc = f[2] * s, S = inkSprite(() => { c.translate(x - f[0] * sc * (flip ? -1 : 1), y - f[1] * sc); c.scale(flip ? -sc : sc, sc); ART[k]({}, 1.3); }, W, H, KK); c.save(); if (clip) { c.beginPath(); c.rect(...clip); c.clip(); } drawInk(c, S, 0, 0, rad); c.restore(); }
  const silk = () => SILK || (SILK = silkTex(220, 220, 5));
  // 一面小旗
  function flag(x, y, s, col = H3.zhu) { c.strokeStyle = '#1b1511'; c.lineWidth = 1.2 * s; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 13 * s); c.stroke(); c.fillStyle = col; c.beginPath(); c.moveTo(x, y - 13 * s); c.lineTo(x + 9 * s, y - 10 * s); c.lineTo(x, y - 7 * s); c.closePath(); c.fill(); c.strokeStyle = H3.jinL; c.lineWidth = .7 * s; c.stroke(); }
  // 四种材料的记号：火、冰、雷、风
  function emblem(mk, x, y, s) {
    if (mk === 'fire') { for (const [dx, a, L, col] of [[-7, -1.75, 20, '#d9502f'], [7, -1.4, 19, '#d9502f'], [0, -1.57, 27, '#e8672f'], [0, -1.57, 17, '#f0a04a'], [0, -1.57, 9, '#fff0c0']]) tuft(x + dx * s, y + 13 * s, a, L * s, L * .36 * s, col, .18); }
    else if (mk === 'ice') { for (const [dx, h, w, rot] of [[-8, 20, 6, -.25], [8, 17, 5.4, .28], [0, 28, 8, 0]]) { c.save(); c.translate(x + dx * s, y + 13 * s); c.rotate(rot); c.fillStyle = lgrad(0, -h * s, 0, 0, [[0, '#eaf8fc'], [.5, '#a8dcec'], [1, '#3f93b4']]); c.beginPath(); c.moveTo(0, -h * s); c.lineTo(w * .5 * s, -h * .3 * s); c.lineTo(w * .32 * s, 0); c.lineTo(-w * .32 * s, 0); c.lineTo(-w * .5 * s, -h * .3 * s); c.closePath(); c.fill(); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = .8; c.stroke(); c.beginPath(); c.moveTo(0, -h * s); c.lineTo(0, 0); c.stroke(); c.restore(); } }
    else if (mk === 'thunder') { c.save(); c.lineWidth = 2; const z = (pts, col, lw) => { c.strokeStyle = col; c.lineWidth = lw * s; c.lineJoin = 'miter'; c.beginPath(); pts.forEach(([px, py], i) => i ? c.lineTo(x + px * s, y + py * s) : c.moveTo(x + px * s, y + py * s)); c.stroke(); }; const P = [[4, -18], [-5, -4], [3, -3], [-6, 13]]; z(P, 'rgba(160,140,240,.9)', 5.5); z(P, '#f6e9a8', 2.4); z([[11, -10], [6, -1], [10, 0], [5, 9]], '#d9c06a', 1.6); c.restore(); }
    else { yunqi(x - 2 * s, y - 2 * s, 9.5 * s, -1.2, 1, '#b9dc9a', 2.4 * s, 2.6); yunqi(x + 7 * s, y + 8 * s, 5.5 * s, -.4, -1, '#7fc79f', 1.8 * s, 2.2); yunqi(x - 9 * s, y + 9 * s, 4 * s, -1.9, 1, '#d7efc0', 1.4 * s, 1.8); }
  }
  // 一枚御魂：玉璧一样的圆
  function bi(x, y, r, col) { glow(x, y, r * 2.5, ha(col, .45)); c.fillStyle = rgrad(x, y - r * .1, r * .1, r, [[0, '#30241c'], [.6, '#30241c'], [.66, col], [.93, col], [1, '#120d0a']]); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.strokeStyle = H3.jinL; c.lineWidth = .9; c.stroke(); c.strokeStyle = ha('#efd58c', .5); c.beginPath(); c.arc(x, y, r * .6, 0, TAU); c.stroke(); }

  const P = {
    // 不周山：天柱折了，山尖断在一边；山腰缠云，一条山路从脚下盘到顶，爬到哪插一面旗
    tower(o) {
      c.fillStyle = lgrad(0, 0, 0, H, [[0, '#07131d'], [.42, '#16425a'], [.8, '#a8744a'], [1, '#e6bf88']]); c.fillRect(0, 0, W, H); stars(46, H * .5, 3);
      const cx = W * .5, by = H * 1.03, w = Math.min(W * .74, 150 * u), h = H * .97, ty = by - h, r = rng(17);
      sun(cx + w * .34, H * .2, 12 * u);
      c.globalAlpha = .8; for (let x = -10; x < W + 40; x += 36 * u) pk(x + r() * 12 * u, H * .88, (58 + r() * 26) * u, H * (.2 + r() * .14), '#28596a', '#4a8088', null, (r() - .5) * 12 * u); c.globalAlpha = 1;
      const path = () => { c.beginPath(); c.moveTo(cx - w / 2, by); c.bezierCurveTo(cx - w * .3, by - h * .35, cx - w * .13, ty + h * .3, cx - w * .085, ty + h * .05); c.lineTo(cx - w * .05, ty); c.lineTo(cx - w * .012, ty + h * .075); c.lineTo(cx + w * .03, ty + h * .035); c.lineTo(cx + w * .07, ty + h * .115); c.bezierCurveTo(cx + w * .12, ty + h * .32, cx + w * .32, by - h * .4, cx + w / 2, by); c.closePath(); };
      path(); c.fillStyle = lgrad(0, ty, 0, by, [[0, '#3791b0'], [.5, '#2a7a8a'], [1, '#1f5f52']]); c.fill(); c.strokeStyle = G; c.lineWidth = 1.1; c.stroke();
      c.save(); path(); c.clip(); c.strokeStyle = G2; c.lineWidth = .8;
      for (let i = 0; i < 6; i++) { const sg = i % 2 ? 1 : -1, q = (i + 1) / 7; c.beginPath(); c.moveTo(cx + sg * w * .02, ty + h * (.1 + q * .12)); c.bezierCurveTo(cx + sg * w * (.06 + q * .1), ty + h * (.25 + q * .2), cx + sg * w * (.1 + q * .16), by - h * .3, cx + sg * w * (.14 + q * .22), by); c.stroke(); }
      c.strokeStyle = 'rgba(246,128,74,.9)'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(cx - w * .012, ty + h * .075); c.lineTo(cx - w * .03, ty + h * .14); c.lineTo(cx, ty + h * .19); c.lineTo(cx - w * .02, ty + h * .26); c.stroke(); c.restore();
      // 断下来的山尖
      c.save(); c.translate(cx + w * .2, ty + h * .03); c.rotate(.6); c.fillStyle = lgrad(0, -11 * u, 0, 8 * u, [[0, '#4aa3c0'], [1, '#256a7a']]); c.beginPath(); c.moveTo(0, -12 * u); c.lineTo(7 * u, 6 * u); c.lineTo(2 * u, 3 * u); c.lineTo(-3 * u, 7 * u); c.lineTo(-6 * u, 2 * u); c.closePath(); c.fill(); c.strokeStyle = G; c.lineWidth = .9; c.stroke(); c.restore();
      c.strokeStyle = 'rgba(239,213,140,.45)'; c.lineWidth = .7; for (const d of [0, 5, 10]) { c.beginPath(); c.moveTo(cx + w * .12 + d * u, ty + h * .02 + d * .4 * u); c.lineTo(cx + w * .15 + d * u, ty - h * .02 + d * .4 * u); c.stroke(); }
      belt(H * .6, 5 * u, 41); belt(H * .37, 4 * u, 42, .26);
      // 山路：十个点，一个点三十层
      const N = 10, pt = i => { const q = (i + .5) / N, y = by - h * (.1 + q * .76), hw = w * .5 * Math.pow(1 - (by - y) / h, .8); return [cx + (i % 2 ? 1 : -1) * hw * .34, y]; }, done = o.p == null ? -1 : o.p * N;
      c.setLineDash([2.4 * u, 2.4 * u]); c.strokeStyle = 'rgba(239,213,140,.75)'; c.lineWidth = 1 * u; c.beginPath(); for (let i = 0; i < N; i++) { const [x, y] = pt(i); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); c.setLineDash([]);
      for (let i = 0; i < N; i++) { const [x, y] = pt(i), ok = i < Math.floor(done); if (ok) glow(x, y, 6 * u, 'rgba(239,213,140,.6)'); c.fillStyle = ok ? H3.jinL : '#17120f'; c.beginPath(); c.arc(x, y, (i === N - 1 ? 3.4 : 2.5) * u, 0, TAU); c.fill(); c.strokeStyle = i === N - 1 ? H3.zhuL : H3.jinL; c.lineWidth = 1; c.stroke(); }
      if (o.p != null) { const i = Math.min(N - 1, Math.floor(done)), [x, y] = pt(i); glow(x, y - 6 * u, 12 * u, 'rgba(240,110,50,.6)'); flag(x, y, 1.15 * u); }
      for (const [fx, fh, fw, ln] of [[-.02, .2, 100, 6], [.3, .12, 96, -4], [.72, .13, 100, 4], [1.02, .22, 104, -6]]) pk(W * fx, H * 1.04, fw * u, H * fh, '#2a7a66', '#12382f', G2, ln * u);
    },
    // 归墟：海中间一个大漩涡，没有底；四周几座神山
    abyss(o) {
      c.fillStyle = lgrad(0, 0, 0, H * .22, [[0, '#07131d'], [1, '#2a6a80']]); c.fillRect(0, 0, W, H * .22); stars(22, H * .16, 9); moon(W * .16, H * .1, 7 * u);
      for (const [fx, fh, fw, ln] of [[.06, .12, 40, 3], [.3, .09, 34, -2], [.52, .13, 44, 0], [.75, .1, 36, 3], [.95, .12, 42, -3]]) pk(W * fx, H * .225, fw * u, H * fh, '#2f86a6', '#2f7f6a', G, ln * u);
      c.fillStyle = lgrad(0, H * .21, 0, H, [[0, '#1f6474'], [.35, '#12414e'], [1, '#06151b']]); c.fillRect(0, H * .215, W, H);
      const cx = W * .5, cy = H * .62, rx = Math.min(W * .47, 128 * u), ry = rx * .44;
      for (let i = 0; i < 9; i++) { const q = i / 9, a0 = i * 1.9, pts = []; for (let j = 0; j <= 30; j++) { const an = a0 + j / 30 * TAU * .84, rr = 1 - q * .88 - j / 30 * .1; pts.push([cx + Math.cos(an) * rx * rr, cy + Math.sin(an) * ry * rr]); } brushP(pts, W_LEAF((3.6 - q * 2.4) * u, .6), i % 2 ? `rgba(120,200,210,${.55 - q * .3})` : `rgba(239,213,140,${.5 - q * .25})`); }
      c.save(); c.translate(cx, cy); c.scale(1, ry / rx); c.fillStyle = rgrad(0, 0, 0, rx * .36, [[0, '#000'], [.55, 'rgba(2,8,10,.92)'], [1, 'rgba(2,8,10,0)']]); c.beginPath(); c.arc(0, 0, rx * .36, 0, TAU); c.fill(); c.restore(); glow(cx, cy, 8 * u, 'rgba(120,220,230,.35)');
      for (const [fx, fy, s, d] of [[.07, .44, 6, 1], [.93, .5, 7, -1], [.1, .92, 6, -1], [.9, .93, 5.5, 1], [.5, .97, 5, 1]]) yunqi(W * fx, H * fy, s * u, -1.3, d, 'rgba(110,190,200,.6)', 1.3 * u, 2.4);
      // 下到哪了：一叶小舟顺着水往里转
      if (o.p != null) { const an = 2.4 + o.p * 7, rr = 1 - Math.min(.82, o.p * .82), x = cx + Math.cos(an) * rx * rr * .93, y = cy + Math.sin(an) * ry * rr * .93; glow(x, y - 3 * u, 11 * u, 'rgba(240,186,84,.6)'); c.fillStyle = '#1b1511'; c.beginPath(); c.moveTo(x - 6 * u, y - 1 * u); c.quadraticCurveTo(x, y + 4 * u, x + 6 * u, y - 1 * u); c.closePath(); c.fill(); c.strokeStyle = H3.jinL; c.lineWidth = .8; c.stroke(); flag(x, y - 1 * u, .8 * u); }
    },
    // 悬赏：梁上挂着三轴帛，画着今天榜上的三个首领
    bounty(o) {
      c.fillStyle = lgrad(0, 0, 0, H, [[0, '#2c1b12'], [1, '#15100c']]); c.fillRect(0, 0, W, H); const r = rng(8); for (let i = 0; i < 7; i++) yunqi(r() * W, H * (.2 + r() * .8), (8 + r() * 10) * u, r() * TAU, r() < .5 ? 1 : -1, i % 2 ? 'rgba(184,50,31,.2)' : 'rgba(201,162,75,.14)', 1.6 * u);
      glow(W * .5, H * .05, H * 1.05, 'rgba(240,170,80,.26)');
      c.fillStyle = lgrad(0, H * .05, 0, H * .13, [[0, '#5a3820'], [1, '#2a180c']]); c.fillRect(0, H * .05, W, H * .08); c.strokeStyle = G2; c.lineWidth = 1; c.beginPath(); c.moveTo(0, H * .05); c.lineTo(W, H * .05); c.moveTo(0, H * .13); c.lineTo(W, H * .13); c.stroke(); leiwen(4 * u, H * .07, W - 8 * u, H * .04, 'rgba(239,213,140,.4)', .8);
      const ks = o.ks || [], dn = o.done || [], sw = Math.min(W * .27, 62 * u), top = H * .13, sh = H * .78;
      [.18, .5, .82].forEach((fx, i) => { const x = W * fx, x0 = x - sw / 2, y0 = top + 9 * u, hh = sh - 20 * u;
        c.strokeStyle = '#8a6a2a'; c.lineWidth = 1; c.beginPath(); c.moveTo(x - sw * .3, y0 - 3 * u); c.lineTo(x, top - 1); c.lineTo(x + sw * .3, y0 - 3 * u); c.stroke();
        c.save(); c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 6 * u; c.shadowOffsetY = 2 * u; c.fillStyle = H3.bo; c.fillRect(x0, y0, sw, hh); c.restore();
        c.save(); c.beginPath(); c.rect(x0, y0, sw, hh); c.clip(); c.drawImage(silk(), x0, y0, sw, hh); glow(x, y0 + hh * .42, sw * .7, 'rgba(240,186,84,.3)'); c.restore();
        if (ks[i]) beast(ks[i], x, y0 + hh * .47, sw / 62 * .4 * 1.0, 0, .6, [x0 + 2 * u, y0 + 2 * u, sw - 4 * u, hh - 4 * u]);
        c.strokeStyle = 'rgba(138,106,42,.9)'; c.lineWidth = 1; c.strokeRect(x0 + 2 * u, y0 + 2 * u, sw - 4 * u, hh - 4 * u);
        for (const yy of [y0 - 3 * u, y0 + hh]) { c.fillStyle = '#1b1511'; c.fillRect(x0 - 3 * u, yy, sw + 6 * u, 3.4 * u); c.fillStyle = H3.jin; c.fillRect(x0 - 4.5 * u, yy - .4 * u, 2.4 * u, 4.2 * u); c.fillRect(x0 + sw + 2.1 * u, yy - .4 * u, 2.4 * u, 4.2 * u); }
        const sz = 12 * u; c.fillStyle = dn[i] ? '#5a4a3a' : H3.zhu; c.fillRect(x0 + sw - sz - 3.5 * u, y0 + hh - sz - 3.5 * u, sz, sz); c.fillStyle = H3.bai; c.font = `${9.5 * u}px ${FT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(['易', '中', '难'][i], x0 + sw - sz / 2 - 3.5 * u, y0 + hh - sz / 2 - 3 * u);
        c.strokeStyle = H3.zhu; c.lineWidth = 1.2 * u; c.beginPath(); c.moveTo(x, y0 + hh + 3.4 * u); c.lineTo(x, y0 + hh + 9 * u); c.stroke(); c.fillStyle = H3.zhuL; c.beginPath(); c.arc(x, y0 + hh + 10 * u, 1.8 * u, 0, TAU); c.fill();
        if (dn[i]) { c.fillStyle = 'rgba(18,13,10,.55)'; c.fillRect(x0, y0, sw, hh); }
      });
    },
    // 秘境：崖壁上的洞门，一个门一种材料。o.mk 给了就只画那一个门
    land(o) {
      const hl = !!o.hell;   // 炼狱：天是暗红的，山和崖都压黑，崖上有火星
      c.fillStyle = lgrad(0, 0, 0, H * .5, hl ? [[0, '#140505'], [1, '#7a2a18']] : [[0, '#07131d'], [1, '#2a6a80']]); c.fillRect(0, 0, W, H); if (!hl) stars(24, H * .2, 4);
      const r = rng(23), ks = o.mk ? [o.mk] : MAT_K, one = ks.length === 1;
      c.globalAlpha = .85; for (let x = -10; x < W + 30; x += 40 * u) pk(x + r() * 14 * u, H * .42, (60 + r() * 24) * u, H * (.16 + r() * .12), hl ? '#4a1810' : '#28596a', hl ? '#8a3a22' : '#4a8088', null, (r() - .5) * 10 * u); c.globalAlpha = 1;
      // 崖
      c.beginPath(); c.moveTo(-2, H * .34); let x = -2; while (x < W + 2) { const dx = (16 + r() * 22) * u; c.lineTo(x + dx * .5, H * (.26 + r() * .1)); c.lineTo(x + dx, H * (.3 + r() * .08)); x += dx; } c.lineTo(W + 2, H + 2); c.lineTo(-2, H + 2); c.closePath();
      c.fillStyle = lgrad(0, H * .26, 0, H, hl ? [[0, '#3a211c'], [.45, '#221411'], [1, '#0e0807']] : [[0, '#3f5750'], [.45, '#27352f'], [1, '#121815']]); c.fill(); c.strokeStyle = G2; c.lineWidth = 1; c.stroke();
      if (hl) { const r2 = rng(61); for (let i = 0; i < 22; i++) { c.fillStyle = `rgba(${240 - (i % 3) * 20},${120 + (i % 4) * 22},60,${.35 + r2() * .5})`; c.beginPath(); c.arc(r2() * W, H * (.08 + r2() * .78), (.5 + r2() * 1.1) * u, 0, TAU); c.fill(); } }
      c.strokeStyle = 'rgba(239,213,140,.16)'; c.lineWidth = .8; for (let i = 0; i < 16; i++) { const sx = r() * W, sy = H * (.4 + r() * .5); c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + (10 + r() * 16) * u, sy + (r() - .3) * 6 * u); c.stroke(); }
      const by = H * .93, gw = (one ? 70 : Math.min(34, W / u * .2)) * u, gh = (one ? 92 : 62) * u;
      ks.forEach((mk, i) => { const gx = W * (one ? .5 : .14 + i * .24), col = MAT_C[mk], arch = () => { c.beginPath(); c.moveTo(gx - gw / 2, by); c.lineTo(gx - gw / 2, by - gh * .55); c.bezierCurveTo(gx - gw / 2, by - gh * 1.08, gx + gw / 2, by - gh * 1.08, gx + gw / 2, by - gh * .55); c.lineTo(gx + gw / 2, by); c.closePath(); };
        glow(gx, by - gh * .5, gh * 1.05, ha(col, .42)); arch(); c.fillStyle = '#080605'; c.fill();
        c.save(); arch(); c.clip(); glow(gx, by - gh * .3, gh * .85, ha(col, .95)); glow(gx, by - gh * .1, gh * .5, 'rgba(255,240,200,.35)'); emblem(mk, gx, by - gh * .42, gh / (one ? 60 : 58)); c.restore();
        arch(); c.strokeStyle = G; c.lineWidth = 1.3; c.stroke(); c.strokeStyle = ha(col, .9); c.lineWidth = 2.4 * u; c.beginPath(); c.moveTo(gx - gw / 2 - 2 * u, by); c.lineTo(gx - gw / 2 - 2 * u, by - gh * .55); c.bezierCurveTo(gx - gw / 2 - 2 * u, by - gh * 1.12, gx + gw / 2 + 2 * u, by - gh * 1.12, gx + gw / 2 + 2 * u, by - gh * .55); c.lineTo(gx + gw / 2 + 2 * u, by); c.stroke(); });
      c.fillStyle = lgrad(0, by, 0, H, [[0, '#cdb486'], [1, '#8c6f44']]); c.fillRect(0, by, W, H - by); c.strokeStyle = 'rgba(60,42,24,.5)'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, by); c.lineTo(W, by); c.stroke();
    },
    // 相柳之渊：泽里盘着九首的相柳，瘴气里浮着几枚御魂
    soul() {
      c.fillStyle = lgrad(0, 0, 0, H, [[0, '#040b09'], [.5, '#0f3026'], [1, '#1c5443']]); c.fillRect(0, 0, W, H);
      const r = rng(31); for (let x = -10; x < W + 30; x += 44 * u) pk(x + r() * 16 * u, H * .74, (64 + r() * 26) * u, H * (.3 + r() * .2), '#0c2219', '#17392e', 'rgba(140,200,160,.22)', (r() - .5) * 14 * u);
      glow(W * .5, H * .52, H * .78, 'rgba(120,210,140,.3)');
      c.fillStyle = lgrad(0, H * .72, 0, H, [[0, 'rgba(26,84,66,.92)'], [1, '#050f0c']]); c.fillRect(0, H * .72, W, H);
      c.strokeStyle = 'rgba(160,220,180,.35)'; c.lineWidth = .8; for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(W * .5, H * (.8 + i * .035), W * (.18 + i * .07), 3 * u + i * 1.2 * u, 0, 0, TAU); c.stroke(); }
      for (let i = 0; i < 6; i++) yunqi(W * (.08 + r() * .84), H * (.14 + r() * .5), (6 + r() * 7) * u, r() * TAU, r() < .5 ? 1 : -1, 'rgba(140,200,160,.3)', 1.4 * u, 2.4);
      beast('xiangliu', W * .5, H * .56, .98 * u, 0);
      for (const [fx, fy, rr, col] of [[.12, .24, 9.5, '#c8402a'], [.88, .2, 9, '#3f9fc4'], [.15, .6, 7.5, '#d6b21e'], [.86, .58, 8, '#9a6ad4']]) bi(W * (W > 260 ? (fx < .5 ? fx + .1 : fx - .1) : fx), H * fy, rr * u, col);
      for (let i = 0; i < 9; i++) { const bx = W * (.15 + r() * .7), b2 = H * (.78 + r() * .18), br = (1 + r() * 1.8) * u; c.strokeStyle = 'rgba(170,230,190,.5)'; c.lineWidth = .7; c.beginPath(); c.arc(bx, b2, br, 0, TAU); c.stroke(); }
      c.fillStyle = lgrad(0, H * .86, 0, H, [[0, 'rgba(190,230,200,0)'], [1, 'rgba(190,230,200,.22)']]); c.fillRect(0, H * .86, W, H * .14);
    },
    // 讨伐凶神：血色的天，蚀了的日头前面立着今天的凶神，头上九点命火
    raid(o) {
      c.fillStyle = lgrad(0, 0, 0, H, [[0, '#100403'], [.5, '#4a110d'], [1, '#a53a1c']]); c.fillRect(0, 0, W, H);
      const cx = W * .5, cy = H * .46, R = H * .36, r = rng(13);
      glow(cx, cy, H * .9, 'rgba(240,90,40,.5)'); c.fillStyle = rgrad(cx - R * .2, cy - R * .2, R * .1, R * 1.1, [[0, '#e0522c'], [.7, '#a02414'], [1, '#5c100a']]); c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.fill(); c.strokeStyle = H3.jinL; c.lineWidth = 1.4; c.stroke(); c.strokeStyle = 'rgba(239,213,140,.4)'; c.lineWidth = .8; c.beginPath(); c.arc(cx, cy, R + 4 * u, 0, TAU); c.stroke();
      for (let i = 0; i < 8; i++) yunqi(W * (.04 + r() * .92), H * (.08 + r() * .5), (6 + r() * 8) * u, r() * TAU, r() < .5 ? 1 : -1, i % 2 ? 'rgba(239,150,90,.35)' : 'rgba(20,6,4,.5)', 1.6 * u, 2.4);
      for (let x = -10; x < W + 30; x += 30 * u) pk(x + r() * 12 * u, H * 1.02, (44 + r() * 26) * u, H * (.16 + r() * .2), '#1c0a08', '#080403', 'rgba(239,150,90,.4)', (r() - .5) * 16 * u);
      if (o.k) beast(o.k, cx, H * .66, .8 * u, 1);
      for (let i = 0; i < 9; i++) { const an = Math.PI * (1.12 + i / 8 * .76), fx = cx + Math.cos(an) * (R + 13 * u) * 1.12, fy = cy + Math.sin(an) * (R + 11 * u); glow(fx, fy - 2 * u, 6 * u, 'rgba(255,190,90,.6)'); tuft(fx, fy + 3 * u, -1.57, 8 * u, 2.9 * u, '#f0a04a', .2); tuft(fx, fy + 2.4 * u, -1.57, 4.6 * u, 1.6 * u, '#fff0c0', .2); }
      c.strokeStyle = '#080403'; c.lineCap = 'round'; for (const [fx, a, L] of [[.1, -1.25, 30], [.2, -1.75, 22], [.84, -1.85, 28], [.93, -1.3, 20]]) { const x0 = W * fx, y0 = H * .99; c.lineWidth = 1.6 * u; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 + Math.cos(a) * L * u, y0 + Math.sin(a) * L * u); c.stroke(); }
    },
    // 演武场：一座台，台上一面鼓，两边两杆旗，一朱一青
    // 契斗：一张漆案，上面扇开三张牌（金乌、烛龙、夔），左右两摞牌背
    duel() {
      c.fillStyle = lgrad(0, 0, 0, H, [[0, '#1a0e08'], [1, '#3a1a10']]); c.fillRect(0, 0, W, H); glow(W * .5, H * .55, H * .9, 'rgba(184,50,31,.35)');
      c.strokeStyle = 'rgba(239,213,140,.35)'; c.lineWidth = 1; c.strokeRect(6, 6, W - 12, H - 12);
      const ch = H * .74, cw = ch * CARD_W / CARD_H; [['zhulong', -1], ['jinwu', 0], ['kui', 1]].forEach(([k, i]) => { c.save(); c.translate(W * .5 + i * cw * .62, H * .6); c.rotate(i * .2); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 12; c.drawImage(cardCanvas3(k), -cw / 2, -ch / 2, cw, ch); c.restore(); });
      for (const sd of [-1, 1]) for (let j = 0; j < 4; j++) { const x = W * .5 + sd * (W * .36) - cw * .3, y = H * .36 - j * 2; c.fillStyle = lgrad(x, y, x + cw * .6, y + ch * .6, [[0, '#7c2014'], [1, '#3a0e08']]); c.fillRect(x, y, cw * .6, ch * .6); c.strokeStyle = '#c9a24b'; c.strokeRect(x + .5, y + .5, cw * .6 - 1, ch * .6 - 1); }
    },
    arena() {
      c.fillStyle = lgrad(0, 0, 0, H, [[0, '#0e2733'], [.34, '#2a6a80'], [.62, '#d9b27a'], [1, '#f0dcae']]); c.fillRect(0, 0, W, H); stars(16, H * .2, 6);
      const cx = W * .5, r = rng(41), tw = Math.min(W * .47, 122 * u), y0 = H * .62, y1 = H * .8;
      sun(cx, H * .25, 13 * u, .4);
      c.globalAlpha = .85; for (let x = -10; x < W + 30; x += 38 * u) pk(x + r() * 12 * u, H * .6, (58 + r() * 26) * u, H * (.16 + r() * .14), '#28596a', '#4a8088', null, (r() - .5) * 10 * u); c.globalAlpha = 1;
      pk(W * .1, H * .62, 84 * u, H * .3, '#2f86a6', '#2f7f6a', G, -5 * u); pk(W * .9, H * .62, 90 * u, H * .27, '#2a7c9c', '#2f7f6a', G, 5 * u);
      bank(H * .6, H, 9 * u, '#fcf2da', '#d6bf92', 22);
      // 台面、台身、台阶
      c.fillStyle = lgrad(0, y0, 0, y1, [[0, '#b99a66'], [1, '#d8c092']]); c.beginPath(); c.moveTo(cx - tw * .82, y0); c.lineTo(cx + tw * .82, y0); c.lineTo(cx + tw, y1); c.lineTo(cx - tw, y1); c.closePath(); c.fill(); c.strokeStyle = 'rgba(60,42,24,.55)'; c.lineWidth = 1; c.stroke();
      c.strokeStyle = 'rgba(60,42,24,.22)'; for (let i = 1; i < 6; i++) { const q = i / 6; c.beginPath(); c.moveTo(cx - tw * (.82 + q * .18) + 0, y0 + (y1 - y0) * q); c.lineTo(cx + tw * (.82 + q * .18), y0 + (y1 - y0) * q); c.stroke(); }
      c.fillStyle = lgrad(0, y1, 0, H, [[0, '#c23a24'], [1, '#6e1a10']]); c.fillRect(cx - tw, y1, tw * 2, H - y1 + 2); c.strokeStyle = H3.jinL; c.lineWidth = 1.1; c.beginPath(); c.moveTo(cx - tw, y1); c.lineTo(cx + tw, y1); c.stroke(); leiwen(cx - tw + 4 * u, y1 + 4 * u, tw * 2 - 8 * u, 6 * u, 'rgba(239,213,140,.65)', .9);
      for (let i = 0; i < 3; i++) { const sw = tw * (.34 + i * .07), sy = y1 + (H - y1) * (.42 + i * .2); c.fillStyle = ['#e6d6b2', '#d2bd92', '#b89b6c'][i]; c.fillRect(cx - sw / 2, sy, sw, (H - y1) * .22); c.strokeStyle = 'rgba(60,42,24,.5)'; c.lineWidth = .8; c.strokeRect(cx - sw / 2, sy, sw, (H - y1) * .22); }
      // 旗
      const pole = (px, dir, col, col2) => { const top = H * .1, base = y0 + 5 * u; c.strokeStyle = '#1b1511'; c.lineWidth = 2.2 * u; c.beginPath(); c.moveTo(px, base); c.lineTo(px, top); c.stroke(); c.fillStyle = H3.jinL; c.beginPath(); c.arc(px, top, 2.4 * u, 0, TAU); c.fill();
        const L = 44 * u, fh = 34 * u; c.fillStyle = lgrad(px, 0, px + dir * L, 0, [[0, col], [1, col2]]); c.beginPath(); c.moveTo(px, top + 3 * u); c.bezierCurveTo(px + dir * L * .35, top - 2 * u, px + dir * L * .7, top + 9 * u, px + dir * L, top + 4 * u); c.lineTo(px + dir * L * .78, top + fh * .5); c.lineTo(px + dir * L * .96, top + fh); c.bezierCurveTo(px + dir * L * .6, top + fh + 5 * u, px + dir * L * .3, top + fh - 5 * u, px, top + fh); c.closePath(); c.fill(); c.strokeStyle = H3.jinL; c.lineWidth = 1; c.stroke();
        yunqi(px + dir * L * .42, top + fh * .5, 7 * u, dir > 0 ? -1.2 : -1.9, dir, 'rgba(239,213,140,.85)', 1.5 * u, 2.2); };
      pole(cx - tw * .7, 1, '#c23a24', '#8a2114'); pole(cx + tw * .7, -1, '#2a7c9c', '#123c4e');
      // 鼓
      const dy = y0 + 2 * u, dr = 17 * u; c.strokeStyle = '#1b1511'; c.lineWidth = 2.4 * u; c.beginPath(); c.moveTo(cx - dr * .9, dy + 9 * u); c.lineTo(cx - dr * .5, dy - dr * .4); c.moveTo(cx + dr * .9, dy + 9 * u); c.lineTo(cx + dr * .5, dy - dr * .4); c.stroke();
      c.fillStyle = rgrad(cx, dy - dr, 2, dr * 1.25, [[0, '#d0452c'], [1, '#7c2014']]); c.beginPath(); c.arc(cx, dy - dr, dr * 1.12, 0, TAU); c.fill(); c.strokeStyle = H3.jinL; c.lineWidth = 1.2; c.stroke();
      c.fillStyle = rgrad(cx - dr * .2, dy - dr * 1.2, 1, dr, [[0, '#f6ecd0'], [1, '#cdb486']]); c.beginPath(); c.arc(cx, dy - dr, dr * .82, 0, TAU); c.fill(); c.strokeStyle = 'rgba(60,42,24,.6)'; c.lineWidth = .9; c.stroke();
      c.fillStyle = H3.jinL; for (let i = 0; i < 14; i++) { const an = i / 14 * TAU; c.beginPath(); c.arc(cx + Math.cos(an) * dr * .97, dy - dr + Math.sin(an) * dr * .97, 1.05 * u, 0, TAU); c.fill(); }
      yunqi(cx, dy - dr, dr * .42, -1.2, 1, 'rgba(184,50,31,.85)', 1.8 * u, 2);
    },
    // 山海游：一张帛图，山、海、日、月，十二个点连成一条路；走到哪亮到哪
    rogue(o) {
      c.fillStyle = H3.bo; c.fillRect(0, 0, W, H); c.drawImage(silk(), 0, 0, W, H); c.fillStyle = rgrad(W * .5, H * .5, H * .3, Math.max(W, H) * .75, [[0, 'rgba(120,84,40,0)'], [1, 'rgba(90,60,28,.5)']]); c.fillRect(0, 0, W, H);
      const r = rng(57);
      // 海：右下一角
      c.beginPath(); c.moveTo(W * .46, H + 2); c.bezierCurveTo(W * .58, H * .82, W * .8, H * .9, W + 2, H * .6); c.lineTo(W + 2, H + 2); c.closePath(); c.fillStyle = lgrad(0, H * .6, 0, H, [[0, '#4b9fbd'], [1, '#123c4e']]); c.fill(); c.strokeStyle = 'rgba(18,60,78,.8)'; c.lineWidth = 1; c.stroke();
      for (const [fx, fy, s] of [[.66, .93, 4.5], [.8, .86, 5], [.92, .76, 4.5], [.9, .94, 4]]) yunqi(W * fx, H * fy, s * u, -1.3, 1, 'rgba(230,246,250,.8)', 1.1 * u, 2.2);
      sun(W * .1, H * .14, 8 * u, .35); moon(W * .9, H * .13, 6.5 * u);
      for (const [fx, fy, fw, fh, ln] of [[.2, .46, 46, .26, -3], [.34, .52, 40, .2, 3], [.62, .34, 50, .25, 0], [.76, .38, 38, .18, 4], [.08, .7, 38, .18, 2], [.46, .3, 34, .16, -2]]) pk(W * fx, H * fy, fw * u, H * fh, r() < .5 ? '#2f86a6' : '#3791b0', '#2f7f6a', 'rgba(239,213,140,.95)', ln * u);
      for (const [fx, fy] of [[.32, .2], [.72, .64], [.52, .12]]) yunduo(W * fx, H * fy, .7 * u, 'rgba(150,108,50,.6)', 3);
      // 路
      const N = ROGUE_N, n = o.n == null ? -1 : o.n, pt = i => { const q = i / (N - 1); return [W * (.08 + .84 * q), H * (.84 - .6 * q) + Math.sin(q * TAU * 1.5 + .4) * H * .1]; };
      c.setLineDash([3 * u, 2.6 * u]); c.strokeStyle = 'rgba(40,26,14,.8)'; c.lineWidth = 1.3 * u; c.beginPath(); for (let i = 0; i < N; i++) { const [x, y] = pt(i); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); c.setLineDash([]);
      for (let i = 0; i < N; i++) { const [x, y] = pt(i), big = i === N - 1, el = i === 3 || i === 7, rr = (big ? 5.4 : el ? 4.2 : 3.1) * u, ok = i < n;
        if (i === n) glow(x, y, 13 * u, 'rgba(240,150,60,.75)');
        c.fillStyle = ok ? H3.zhu : big ? '#3a1410' : el ? '#3a2c22' : H3.bai; c.beginPath(); if (el) { c.moveTo(x, y - rr); c.lineTo(x + rr, y); c.lineTo(x, y + rr); c.lineTo(x - rr, y); c.closePath(); } else c.arc(x, y, rr, 0, TAU); c.fill(); c.strokeStyle = big ? H3.zhuL : ok ? H3.jinL : '#2a1a10'; c.lineWidth = 1.1 * u; c.stroke();
        if (big) { c.strokeStyle = '#2a1a10'; c.lineWidth = 1.3 * u; c.beginPath(); c.moveTo(x - 3 * u, y - 4.5 * u); c.lineTo(x - 5.5 * u, y - 9 * u); c.moveTo(x + 3 * u, y - 4.5 * u); c.lineTo(x + 5.5 * u, y - 9 * u); c.stroke(); } }
      if (n >= 0 && n < N) { const [x, y] = pt(n); flag(x, y - 3 * u, 1.1 * u); }
    },
  };
  // 主线每一章的底子：[天顶, 天边, 地（近天）, 地（近脚下）, 山顶, 山脚, 地貌, 日还是月]
  const TH = [['#0e2733', '#2a6a80', '#e6d6b2', '#c9b184', '#2f86a6', '#2f7f6a', 'land', 'sun'], ['#2a1410', '#9a5230', '#e2c394', '#b88a58', '#c05a34', '#7c3a20', 'land', 'sun'], ['#0a1620', '#3a5a70', '#eef2f2', '#b4c6ce', '#bcd8e2', '#4a7088', 'snow', 'moon'],
    ['#102838', '#d08a50', '#e6d6b2', '#c2a570', '#3791b0', '#35896f', 'sea', 'sun'], ['#0e2a24', '#3a7a60', '#dfe0b0', '#a8b070', '#3f9a78', '#1c4f43', 'land', 'sun'], ['#2a0e08', '#b84a20', '#e4b888', '#a86838', '#c8502a', '#6c2410', 'sea', 'sun'],
    ['#201408', '#a87838', '#ead4a0', '#c09850', '#b88a48', '#7c5a28', 'sand', 'sun'], ['#060d0c', '#1c4a40', '#a4b8a8', '#4a6a5a', '#2a5a4a', '#0f2a22', 'swamp', 'moon'], ['#14283a', '#e0a060', '#e6d6b2', '#c2a570', '#3791b0', '#2f7f6a', 'sea', 'sun'],
    ['#0a1a12', '#2a6a48', '#ccd4a4', '#7a9060', '#2f8a5a', '#124030', 'swamp', 'sun'], ['#0a1420', '#4a80a0', '#f2f2ea', '#c0c8c8', '#fbf3df', '#7ab0c0', 'snow', 'sun'], ['#100a18', '#3a2a58', '#b8b0c8', '#5a4a70', '#6a55b0', '#2c1848', 'ghost', 'moon'],
    ['#050505', '#2a1a14', '#948474', '#3a2c22', '#4a382c', '#120d0a', 'ghost', 'moon'], ['#0e2030', '#e08a50', '#e6d6b2', '#c2a570', '#2f86a6', '#2f7f6a', 'sea', 'sun'], ['#1a0e10', '#a04a30', '#dcbc94', '#8c6f44', '#3791b0', '#256a7a', 'land', 'sun']];
  // 主线的图：上面一条天，下面是地；十关的路从脚下盘上去，山让在路的另一边。关卡的点是页面上的按钮，不画在图里
  P.chap = o => {
    const T = TH[o.ci % TH.length], v = W / 370, r = rng(o.ci * 13 + 7), sk = H * .17, pts = o.pts, dark = T[6] === 'ghost' || T[6] === 'swamp';
    c.fillStyle = lgrad(0, 0, 0, sk, [[0, T[0]], [1, T[1]]]); c.fillRect(0, 0, W, sk + 2); u = v; stars(26, sk * .8, o.ci + 3);
    if (T[7] === 'sun') sun(W * .5, sk * .45, 11 * v, .45); else moon(W * .5, sk * .42, 9 * v);
    c.globalAlpha = .85; for (let x = -10; x < W + 30; x += 42 * v) pk(x + r() * 14 * v, sk + 2, (62 + r() * 26) * v, sk * (.5 + r() * .4), T[4], T[5], null, (r() - .5) * 10 * v); c.globalAlpha = 1;
    c.fillStyle = lgrad(0, sk, 0, H, [[0, T[2]], [1, T[3]]]); c.fillRect(0, sk, W, H - sk); c.globalAlpha = .5; c.drawImage(silk(), 0, sk, W, H - sk); c.globalAlpha = 1;
    c.strokeStyle = 'rgba(60,42,24,.5)'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, sk); c.lineTo(W, sk); c.stroke();
    // 地貌
    const side = j => pts[j][0] < .5 ? 1 : -1;
    if (T[6] === 'sea') for (const j of [1, 4, 7]) { const s = side(j), x0 = s > 0 ? W + 4 : -4, y = pts[j][1] * H; c.beginPath(); c.moveTo(x0, y - 70 * v); c.bezierCurveTo(x0 - s * 120 * v, y - 60 * v, x0 - s * 150 * v, y + 20 * v, x0 - s * 60 * v, y + 60 * v); c.lineTo(x0, y + 70 * v); c.closePath(); c.fillStyle = lgrad(0, y - 70 * v, 0, y + 70 * v, [[0, '#4b9fbd'], [1, '#123c4e']]); c.fill(); c.strokeStyle = 'rgba(18,60,78,.8)'; c.stroke(); for (let i = 0; i < 4; i++) yunqi(x0 - s * (24 + r() * 80) * v, y - 40 * v + r() * 80 * v, (4 + r() * 2) * v, -1.3, s, 'rgba(230,246,250,.75)', 1.1 * v, 2.2); }
    if (T[6] === 'swamp') for (let i = 0; i < 7; i++) { const x = r() * W, y = sk + 30 * v + r() * (H - sk - 50 * v), rx = (26 + r() * 30) * v; c.fillStyle = 'rgba(14,48,40,.55)'; c.beginPath(); c.ellipse(x, y, rx, rx * .36, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(160,220,180,.3)'; c.lineWidth = .8; c.beginPath(); c.ellipse(x, y, rx * .7, rx * .24, 0, 0, TAU); c.stroke(); }
    if (T[6] === 'sand') for (let i = 0; i < 9; i++) { const y = sk + 24 * v + i * (H - sk) / 9, x = r() * W * .5; brushP(qPts(x, y, x + 70 * v, y - 12 * v, x + 150 * v, y + 4 * v, 12), W_LEAF(2.4 * v, .6), 'rgba(124,90,40,.35)'); }
    if (T[6] === 'snow') for (let i = 0; i < 8; i++) { const y = sk + 30 * v + i * (H - sk) / 8, x = r() * W * .6; brushP(qPts(x, y, x + 60 * v, y - 8 * v, x + 130 * v, y + 3 * v, 12), W_LEAF(3 * v, .6), 'rgba(255,255,255,.7)'); }
    if (T[6] === 'ghost') for (let i = 0; i < 12; i++) yunqi(r() * W, sk + 20 * v + r() * (H - sk - 30 * v), (7 + r() * 9) * v, r() * TAU, r() < .5 ? 1 : -1, o.ci === 12 ? 'rgba(20,12,8,.4)' : 'rgba(90,70,150,.35)', 1.6 * v, 2.4);
    // 山：从远到近，一关配一座，让在路的另一边
    for (let j = 9; j >= 0; j--) { const s = side(j), x = (pts[j][0] + s * (.3 + r() * .08)) * W, y = pts[j][1] * H + 16 * v, w = (64 + r() * 34) * v, h = (52 + r() * 38) * v; pk(x, y, w, h, T[4], T[5], dark ? 'rgba(239,213,140,.45)' : G, s * -4 * v); if (r() < .6) pk(x + s * w * .52, y + 4 * v, w * .62, h * .6, T[4], T[5], dark ? 'rgba(239,213,140,.35)' : G2, s * 3 * v); }
    for (let i = 0; i < 4; i++) yunduo(W * (.12 + r() * .76), sk + 30 * v + r() * (H - sk - 60 * v), (.8 + r() * .4) * v, dark ? 'rgba(200,220,210,.35)' : 'rgba(150,108,50,.5)', i + 2);
    // 路
    c.setLineDash([4 * v, 3.4 * v]); c.strokeStyle = dark ? 'rgba(239,213,140,.8)' : 'rgba(40,26,14,.8)'; c.lineWidth = 1.6 * v; c.lineJoin = 'round'; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x * W, y * H) : c.moveTo(x * W, y * H)); c.stroke(); c.setLineDash([]);
    c.fillStyle = rgrad(W * .5, H * .55, H * .3, Math.max(W, H) * .8, [[0, 'rgba(20,12,6,0)'], [1, 'rgba(20,12,6,.42)']]); c.fillRect(0, 0, W, H);
    if (o.hell) { c.fillStyle = lgrad(0, 0, 0, H, [[0, 'rgba(96,12,6,.7)'], [.5, 'rgba(52,9,5,.66)'], [1, 'rgba(18,5,3,.78)']]); c.fillRect(0, 0, W, H); const r2 = rng(o.ci * 7 + 61); for (let i = 0; i < 34; i++) { c.fillStyle = `rgba(${240 - (i % 3) * 20},${120 + (i % 4) * 22},60,${.3 + r2() * .5})`; c.beginPath(); c.arc(r2() * W, r2() * H, (.5 + r2() * 1.2) * v, 0, TAU); c.fill(); } }   // 主线炼狱
  };
  function url(k, w, h, o = {}) {
    const key = [k, w, h, JSON.stringify(o), window.FONT_OK ? 1 : 0].join('|'); if (cache[key]) return cache[key];
    W = w; H = h; u = h / 140; KK = Math.min(3, Math.max(2, 460 / w)); const [cv, g] = mkCv(w, h, KK);
    onC(g, () => { c.save(); P[k](o); c.restore(); c.globalAlpha = .1; c.drawImage(silk(), 0, 0, w, h); c.globalAlpha = 1; });
    return cache[key] = cv.toDataURL('image/jpeg', .9);
  }
  return { url, TH, clear() { for (const q in cache) delete cache[q]; } };
})();
