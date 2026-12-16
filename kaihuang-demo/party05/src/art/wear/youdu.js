  /* ================= 幽都狱新加的三个首领：鼍、鸓、颙（帮手「卯」第四轮，2026-12-15） =================
     跟前面五套一样：每件单独设计（u 写 id），描金、嵌一粒幽都紫晶（手套那粒不发光，鞋、裤不嵌），带一处会动的东西；比北极天柜的蓝装大一圈、多一层。
     鼍 苔绿、泥褐｜鼍鳞（屋瓦一样叠）、鼍鼓（鼓皮、铜钉、朱红鼓绳）、干裂的青泥、身后一条带鳞脊的鼍尾
     鸓 赤、黑各半｜两个背对背的鹊头、鸟爪、烧不着的黑羽（羽缘一线火红、羽梢发亮）
     颙 焦黄、赭｜人脸枭面、四只眼（一明一暗、会眨）、龟裂的旱地纹、枭羽 */
  const TDC = { moss: '#5e7a3e', mossD: '#36482a', mossL: '#8aa85a', mud: '#7a5634', mudD: '#4a321e', clay: '#8a9a80', clayD: '#56665a', hide: '#e6d2a4', hideD: '#b49c6c', rope: '#b8442a' };
  const LRC = { red: '#c8281e', redD: '#7a140e', redL: '#ff6a3a', blk: '#242024', blkL: '#4a3e44', ember: '#ff9a3a', beak: '#3a3236' };
  const YGC = { yel: '#d8a830', yelD: '#8a6418', yelL: '#f2d274', och: '#a8582a', ochD: '#6a3418', crack: '#3e2410', face: '#f2dcb4', cu: '#c8803e' };
  Object.assign(WEAR_U, {
    r5_chest3: { u: 'r5_chest3', pal: [TDC.moss, TDC.mossD, YG, TDC.mud] }, r5_feet2: { u: 'r5_feet2', pal: [TDC.mud, TDC.mudD, YG, TDC.mossL] }, r5_legs: { u: 'r5_legs', pal: [TDC.moss, TDC.mossD, YG, TDC.mud], x: { pants: TDC.moss, pantsF: TDC.mossD } },
    r6_staff: { u: 'r6_staff', pal: [LRC.blk, LRC.red, YG, LRC.ember] }, r6_hands3: { u: 'r6_hands3', pal: [LRC.red, LRC.blk, YG, LRC.ember] }, r6_legs2: { u: 'r6_legs2', pal: [LRC.red, LRC.blk, YG, LRC.ember], x: { pants: LRC.red, pantsF: LRC.blk } },
    r7_bow: { u: 'r7_bow', pal: [YGC.yel, YGC.yelD, YG, YGC.och] }, r7_hands2: { u: 'r7_hands2', pal: [YGC.och, YGC.ochD, YG, YGC.cu] }, r7_feet: { u: 'r7_feet', pal: [YGC.yel, YGC.yelD, YG, YGC.och] },
  });
  /* 小零件 */
  const cracks = (x, y, w, h, sd, col, lw) => { c.strokeStyle = col; c.lineWidth = lw || .7; c.lineCap = 'round'; for (let i = 0; i < 4; i++) { const a = Math.sin(sd * 3.1 + i * 2.7) * .5 + .5, b = Math.sin(sd * 1.7 + i * 4.3) * .5 + .5, x0 = x + a * w, y0 = y + b * h; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 + w * .16, y0 + h * .12); c.lineTo(x0 + w * .1, y0 + h * .3); c.moveTo(x0 + w * .16, y0 + h * .12); c.lineTo(x0 + w * .32, y0 + h * .06); c.stroke() } };      // 龟裂的旱地纹 / 干裂的泥
  const ropeZ = (x0, y0, x1, y1, n, col, lw) => { c.beginPath(); for (let i = 0; i <= n; i++) { const k = i / n, x = lerp(x0, x1, k), y = lerp(y0, y1, k) + (i % 2 ? 1.1 : -1.1); i ? c.lineTo(x, y) : c.moveTo(x, y) } c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = (lw || 1) + 1.4; c.stroke(); c.strokeStyle = col || TDC.rope; c.lineWidth = lw || 1; c.stroke() };      // 一道折来折去的鼓绳
  const drumFace = (x, y, R, t, far) => { ell(x, y, R, R * .94, far ? dk(TDC.hide, .7) : TDC.hide, 1.1); c.beginPath(); c.ellipse(x, y, R - .9, R * .94 - .9, 0, 0, TAU); c.strokeStyle = YG; c.lineWidth = 1; c.stroke(); for (let i = 0; i < 8; i++) { const a = i * PI / 4 + .2; ell(x + Math.cos(a) * (R - .5), y + Math.sin(a) * (R * .94 - .5), .5, .5, YG, .4) } if (far) return; swirlP(x, y, R * .42, TDC.mudD, .9, t * .2); const k = frac(t * .55); c.save(); c.globalAlpha *= 1 - k; c.beginPath(); c.ellipse(x, y, R * (.35 + k * .5), R * (.33 + k * .47), 0, 0, TAU); c.strokeStyle = TDC.mud; c.lineWidth = .8; c.stroke(); c.restore() };      // 正面看的一面鼓：鼓皮、金沿、八颗铜钉、鼓心泥褐水纹，一圈圈往外荡（像刚敲过）
  const scute = (x, y, h, col, lw) => poly([x - h * .42, y, x - h * .05, y - h, x + h * .42, y], col, lw || .8);      // 一片鳞脊（尖朝上）
  const magpie = (x, y, dir, R, col, eyeC, t, far) => { c.save(); c.translate(x, y); c.scale(dir, 1); ell(0, 0, R, R * .92, col, 1.1); if (!far) { c.beginPath(); c.arc(-R * .1, -R * .2, R * .62, PI * 1.1, PI * 1.6); c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = .9; c.stroke() } poly([R * .72, -R * .42, R * 2.5, R * .02, R * .72, R * .4], LRC.beak, .9); lineC(R * .8, 0, R * 2.1, .05, 'rgba(255,255,255,.25)', .5); ell(R * .3, -R * .2, R * .28, R * .28, eyeC, .5); ell(R * .36, -R * .2, R * .12, R * .14, INK, 0); poly([-R * .5, -R * .8, -R * 1.3, -R * 1.5, -R * .1, -R * .96], col, .7); c.restore() };      // 一只鹊头（dir 1 朝右、-1 朝左）
  const owlEye = (x, y, r, t, ph, far) => { const bl = frac(t * .21 + ph) > .94 ? .15 : 1; if (!far) glow(x, y, r * 2.6, 'rgba(255,150,40,.9)', .3 + .12 * Math.sin(t * 2.2 + ph * 6)); ell(x, y, r, r * bl, '#ffd25a', .55); if (bl > .5) ell(x, y, r * .45, r * .5, INK, 0) };      // 一只枭眼（会眨）

  /* —— 鼍 —— */
  Object.assign(UCH, {
    /* 鼍鳞胸甲（板）：苔绿重甲，胸前一片片鼍鳞像屋瓦一样叠着；腹甲正中绷一面小鼓皮——金沿、八颗铜钉、鼓心泥褐水纹，一圈圈往外荡；领口描金护颈、腰上嵌紫晶（ph 1）。肩上鳞甲加鳞脊（UPAUL），身后拖一条鼍尾（UBACK） */
    r5_chest3(s, K, wy, ph) {
      const { sw, shY, hw } = K;
      if (ph) { c.beginPath(); c.moveTo(-sw * .62, shY + 1.4); c.quadraticCurveTo(0, shY + 4.6, sw * .56, shY + 1.2); c.strokeStyle = INK; c.lineWidth = 3.8; c.stroke(); c.strokeStyle = YG; c.lineWidth = 2.1; c.stroke(); ell(hw * .2, wy - .7, 2.5, 2.2, TDC.mudD, 1); ygem(hw * .2, wy - .8, 1, K.t); return }
      box(-1.3, -.3, 2.6, 1.6, s.c1); dark(-1.3, -.3, .62, 1.6, .24); lite(.28, -.3, .3, 1.6, .1);
      for (let j = 0; j < 5; j++) { const v = .1 + j * .18; for (let i = -4; i <= 4; i++) { const u = i * .3 + (j % 2 ? .15 : 0); c.beginPath(); c.arc(X(u), Y(v), KX * .17, .15, PI - .15); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = .9; c.stroke(); c.beginPath(); c.arc(X(u), Y(v) - .7, KX * .12, PI * 1.15, PI * 1.55); c.strokeStyle = 'rgba(210,235,160,.35)'; c.lineWidth = .7; c.stroke() } }
      const R = Math.min(sw * .42, (wy - shY) * .27); drumFace(X(.1), Y(.56), R, K.t);
      ropeZ(X(.1) - R, Y(.56) - R * 1.05, X(.1) + R, Y(.56) - R * 1.05, 6, TDC.rope, .9);
    },
  });
  Object.assign(UPAUL, {
    /* 鼍鳞胸甲：肩上三片鳞甲往下叠、片缘描金；肩后一溜三片鳞脊往后上方立着（不挡脸） */
    r5_chest3(ch, K, px, py) {
      const L = K.lim;
      for (let i = 0; i < 3; i++) scute(px - 2.2 * L - i * 1.8 * L, py - 1.6 * L + i * .8 * L, (3.4 - i * .5) * L, i % 2 ? TDC.mossD : TDC.mossL, .9);
      ell(px + .9, py + 2.8 * L, 4.4 * L, 2.6 * L, ch.c2, 1.1); c.beginPath(); c.ellipse(px + .9, py + 2.8 * L, 4.4 * L - 1, 2.6 * L - 1, 0, .2, PI - .2); c.strokeStyle = YG; c.lineWidth = .8; c.stroke();
      ell(px, py, 5.4 * L, 3.9 * L, ch.c1, 1.2); if (FINE) curvedLight(px, py, 5.4 * L, 3.9 * L, ch.mat === 'plate');
      c.save(); c.beginPath(); c.ellipse(px, py, 5.4 * L - .6, 3.9 * L - .6, 0, 0, TAU); c.clip(); for (let j = 0; j < 3; j++) for (let i = -2; i <= 2; i++) { c.beginPath(); c.arc(px + i * 2.2 * L + (j % 2 ? 1.1 * L : 0), py - 2.4 * L + j * 1.9 * L, 1.3 * L, .15, PI - .15); c.strokeStyle = 'rgba(0,0,0,.38)'; c.lineWidth = .8; c.stroke() } c.restore();
      c.beginPath(); c.ellipse(px, py, 5.4 * L - 1.1, 3.9 * L - 1.1, 0, .1, PI - .1); c.strokeStyle = YG; c.lineWidth = 1.1; c.stroke();
      c.beginPath(); c.arc(px - .6, py - .8, 2.6 * L, PI * 1.1, PI * 1.55); c.strokeStyle = 'rgba(210,235,160,.5)'; c.lineWidth = .9; c.stroke();
    },
  });
  Object.assign(UBACK, {
    /* 鼍鳞胸甲：远侧肩上两片鳞脊；腰后拖一条鼍尾——从腰后垂到脚跟、尾梢往上翘，背上一溜鳞脊，根上一道金箍，走路一摆一摆 */
    r5_chest3(ch, K) {
      const { sw, shY, hw, hipY, leg, t, lim, mv, ph } = K, L = lim;
      for (let i = 0; i < 2; i++) scute(-sw * .86 - i * 1.8 * L, shY + 1.4 + i * .6, (3 - i * .5) * L, dk(TDC.mossL, .8), .8);
      const n = 12, len = (leg + 5) * 1.2, sw2 = Math.sin(t * 1.9) * .5 + Math.sin(ph) * mv * .6, Q = [];
      for (let i = 0; i <= n; i++) { const k = i / n; Q.push([-hw * .45 - k * len * .82, hipY + 1.5 + k * (leg - 3) - k * k * k * 5 + Math.sin(k * 3.4) * k * sw2 * 3]) }
      const W = i => (3.4 - i / n * 3) * L, Nn = i => { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(n, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l] };
      c.beginPath(); for (let i = 0; i <= n; i++) { const [nx, ny] = Nn(i), w = W(i); i ? c.lineTo(Q[i][0] + nx * w, Q[i][1] + ny * w) : c.moveTo(Q[i][0] + nx * w, Q[i][1] + ny * w) } for (let i = n; i >= 0; i--) { const [nx, ny] = Nn(i), w = W(i); c.lineTo(Q[i][0] - nx * w, Q[i][1] - ny * w) } c.closePath(); fs(TDC.mossD, 1.1);
      for (let i = 1; i < n; i += 1) { const [nx, ny] = Nn(i), w = W(i); const x = Q[i][0] - nx * w * .95, y = Q[i][1] - ny * w * .95, h = (2.2 - i / n * 1.4) * L; poly([x - 1.1 * L, y + .3, x - nx * h, y - ny * h, x + 1.1 * L, y + .3], i % 2 ? TDC.mossL : TDC.moss, .7) }
      for (let i = 2; i < n; i += 2) { const [nx, ny] = Nn(i), w = W(i); lineC(Q[i][0] - nx * w * .7, Q[i][1] - ny * w * .7, Q[i][0] + nx * w * .7, Q[i][1] + ny * w * .7, 'rgba(0,0,0,.3)', .7) }
      { const [nx, ny] = Nn(1), w = W(1) + .3; lineC(Q[1][0] - nx * w, Q[1][1] - ny * w, Q[1][0] + nx * w, Q[1][1] + ny * w, INK, 2.8); lineC(Q[1][0] - nx * w, Q[1][1] - ny * w, Q[1][0] + nx * w, Q[1][1] + ny * w, YG, 1.4) }
    },
  });
  Object.assign(UBOOT, {
    /* 沉渊皮靴（皮）：泥褐鼍皮短靴，靴面一排凸起的苔绿鳞脊；靴底糊着一层干裂的青泥；脚踝缠两圈朱红鼓绳，靴口描金 */
    r5_feet2(s, K, P, far, H) {
      const L = K.lim, kx = P[2], ky = P[3], fx = P[4], fy = P[5], ca = far ? s.caf : s.ca;
      H.shaft(.38, .84, 5.2, ca); H.toe(ca, .7);
      poly([fx - 3.2 * L, fy - 1.7, fx + 6.4 * L, fy - 1.9, fx + 6.9 * L, fy + .6, fx - 3.4 * L, fy + .6], far ? dk(TDC.clay, .7) : TDC.clay, 1); if (FINE && !far) lineC(fx - 2.4 * L, fy - .11, fx + 5.8 * L, fy - .2, seamShade, .9); if (!far) cracks(fx - 2.6 * L, fy - 1.6, 8.4 * L, 2, fx * .1, TDC.clayD, .6);
      for (let i = 0; i < 4; i++) scute(fx + (-.6 + i * 1.7) * L, fy - 3.3 - i * .1, (1.9 - i * .2) * L, far ? dk(s.c4, .7) : s.c4, .6);
      for (let i = 0; i < 4; i++) { const k = .44 + i * .1, x = lerp(kx, fx, k) - 2.6 * L, y = lerp(ky, fy, k); scute(x, y, 1.4 * L, far ? dk(s.c4, .7) : s.c4, .5) }
      for (const k of [.56, .66]) { const x = lerp(kx, fx, k), y = lerp(ky, fy, k); ropeZ(x - 2.8 * L, y, x + 2.8 * L, y + .3, 4, far ? dk(TDC.rope, .7) : TDC.rope, .9) }
      H.ring(.4, 2.7, INK, 3.2); H.ring(.4, 2.65, s.c3, 1.6);
    },
  });
  Object.assign(ULEG, {
    /* 鼓腹长裤（布）不穿长袍时：苔绿长裤，膝头一面圆鼓皮（金沿、铜钉、泥褐水纹），裤脚一圈泥褐的水纹 */
    r5_legs(s, K, P, far) {
      const lim = K.lim, kx = P[2], ky = P[3], fx = P[4], fy = P[5];
      const a = [lerp(kx, fx, .7), lerp(ky, fy, .7)], b = [lerp(kx, fx, .95), lerp(ky, fy, .95)]; limb([a[0], a[1], b[0], b[1]], 4.8 * lim, far ? dk(s.c4, .7) : s.c4);
      if (!far) { c.beginPath(); for (let i = 0; i <= 6; i++) { const x = a[0] - 2.4 * lim + i * .8 * lim, y = a[1] + (i % 2 ? .7 : -.4); i ? c.lineTo(x, y) : c.moveTo(x, y) } c.strokeStyle = TDC.clay; c.lineWidth = .8; c.stroke() }
      drumFace(kx + .6, ky, 2.9 * lim, K.t, far);
    },
  });
  Object.assign(UFLAP, {
    /* 鼓腹长裤：腰下两片苔绿布裙、下沿泥褐水纹，各缝一面小鼓皮 */
    r5_legs(s, K, wy) {
      const { hw, leg, ph, mv, t } = K, len = .4 * leg;
      for (let i = 0; i < 2; i++) { const x0 = lerp(-hw * .95, hw * .95, i / 2), x1 = lerp(-hw * .95, hw * .95, (i + 1) / 2), off = (i - .5) * .8 + Math.sin(ph + i) * mv, y1 = wy + len; poly([x0, wy + .6, x1, wy + .6, x1 + off, y1, x0 + off, y1], i ? s.c2 : s.c1, 1.1); if (FINE) panelLight(x0, x1, off, wy + .6, y1, false); c.beginPath(); for (let j = 0; j <= 6; j++) { const x = lerp(x0 + off, x1 + off, j / 6), y = y1 - 1.2 + (j % 2 ? .6 : -.3); j ? c.lineTo(x, y) : c.moveTo(x, y) } c.strokeStyle = s.c4; c.lineWidth = 1.1; c.stroke() }
      for (const x of [-hw * .5, hw * .45]) drumFace(x, wy + len * .42, 1.7, t, 0);      /* 两片布裙上各缝一面小鼓皮 */
      lineC(-hw, wy + .9, hw, wy + .9, YG, 1.1);
    },
  });
  Object.assign(UPAN, {
    /* 鼓腹长裤穿在长袍里：前襟里的下裳苔绿，正中一面鼓皮，下沿一圈泥褐水纹 */
    r5_legs(s, K, px, py) {
      drumFace(px(.5, .42), py(.42), Math.min(3.2, (py(1) - py(0)) * .2), K.t);
      for (const v of [.8, .9]) { c.beginPath(); for (let j = 0; j <= 10; j++) { const u = j / 10, x = px(u, v), y = py(v) + (j % 2 ? .7 : -.5); j ? c.lineTo(x, y) : c.moveTo(x, y) } c.strokeStyle = v < .85 ? TDC.mud : TDC.clay; c.lineWidth = 1.1; c.stroke() }
    },
  });

  /* —— 鸓 —— */
  const blackFeather = (x, y, ang, l, w, t, far) => { feather(x, y, ang, l * 1.04, w * 1.25, far ? dk(LRC.red, .7) : LRC.redL, null); feather(x, y, ang, l, w, LRC.blk, null); if (far) return; const tx = x + Math.sin(ang) * l, ty = y - Math.cos(ang) * l; glow(tx, ty, 2.4, 'rgba(255,140,40,.9)', .28 + .16 * Math.sin(t * 5 + x)); ell(tx, ty, .7, .7, LRC.ember, 0) };      // 烧不着的黑羽：羽缘一线火红、羽梢一点亮
  Object.assign(UHAND, {
    /* 两首铁爪（板）：近手赤铁、远手黑铁——喇叭口护腕叠成三层羽片，片尖朝手；腕口一道金箍、嵌一粒不发光的紫晶；拳上一只鹊头、四只爪（UHAND2） */
    r6_hands3(s, K, A, far, q) {
      const lim = K.lim, hx = A[4], hy = A[5], d = dirA(A), col = far ? LRC.blk : LRC.red, colD = far ? '#141114' : LRC.redD, P2 = (p, w) => [p[0] - d.nx * w, p[1] - d.ny * w, p[0] + d.nx * w, p[1] + d.ny * w];
      const a0 = P2(along(A, .1), 4.6 * lim), a1 = P2([hx, hy], 2.8 * lim); poly([a0[0], a0[1], a0[2], a0[3], a1[2], a1[3], a1[0], a1[1]], col, 1.2);
      for (let i = 0; i < 3; i++) { const k0 = .14 + i * .22, m = along(A, k0 + .18), b = P2(along(A, k0), lerp(4.4, 3.2, i / 2) * lim); poly([b[0], b[1], b[2], b[3], m[0], m[1]], i % 2 ? colD : col, .9); if (!far) lineC(b[2], b[3], m[0], m[1], i % 2 ? LRC.ember : 'rgba(255,200,160,.5)', .6) }
      lineC(a0[0], a0[1], a0[2], a0[3], INK, 2.8); lineC(a0[0], a0[1], a0[2], a0[3], s.c3, 1.4);
      for (const [k, w] of [[-1, 1], [0, .8], [1, 1]]) { const x = a0[0] + (a0[2] - a0[0]) * (k + 1) / 2, y = a0[1] + (a0[3] - a0[1]) * (k + 1) / 2; feather(x, y, Math.atan2(-d.ux, d.uy) + PI + k * .35, 5.6 * lim * w, 1.8, k ? col : colD, far ? null : LRC.ember) }      /* 腕口往肘后翘三根铁羽 */
      if (!far) { const g = along(A, .12); ygem(g[0], g[1], .75, K.t, 1) }
    },
    /* 枭爪护手（皮）：赭色皮护手，小臂上一道道龟裂纹，肘边一圈枭羽；腕口金箍；手上四颗铜眼钉、四只弯爪（UHAND2） */
    r7_hands2(s, K, A, far, q) {
      const lim = K.lim, hx = A[4], hy = A[5], d = dirA(A), p0 = along(A, .22);
      limb([p0[0], p0[1], hx, hy], 5.3 * lim, far ? s.caf : s.ca);
      if (!far) { const m = along(A, .5); cracks(m[0] - 2.6 * lim, m[1] - 2.4 * lim, 5 * lim, 4.4 * lim, hx * .07, YGC.crack, .6) }
      for (let i = 0; i < 5; i++) { const k = (i - 2) / 2, x = p0[0] + d.nx * k * 3 * lim, y = p0[1] + d.ny * k * 3 * lim; feather(x, y, Math.atan2(-d.ux, d.uy) + PI + k * .3, 4.4 * lim, 1.7, i % 2 ? YGC.och : YGC.yel, far ? null : YGC.yelL) }
      cuffBand(A, .86, 2.85 * lim, INK, 3.4); cuffBand(A, .86, 2.8 * lim, s.c3, 1.8);
      if (!far) { const m = along(A, .86); ygem(m[0], m[1], .75, K.t, 1) }
    },
  });
  Object.assign(UHAND2, {
    r6_hands3(s, K, A, far, r) { const hx = A[4], hy = A[5], d = dirA(A); for (const k of [-1.3, -.45, .45, 1.3]) { const x = hx + d.ux * r * .5 + d.nx * k * 1.2, y = hy + d.uy * r * .5 + d.ny * k * 1.2, l = 4 * K.lim, a = d.a + k * .1; clawP(x, y, a, l, far ? '#141114' : LRC.beak, .85); if (!far) ell(x + Math.cos(a) * l * .92, y + Math.sin(a) * l * .92, .55, .55, LRC.ember, 0) } magpie(hx - d.ux * .4, hy - d.uy * .4 - .6, d.ux >= 0 ? 1 : -1, r * .62, far ? LRC.redD : LRC.blk, YG, K.t, far) },
    r7_hands2(s, K, A, far, r) { const hx = A[4], hy = A[5], d = dirA(A); for (const k of [-1.3, -.45, .45, 1.3]) clawP(hx + d.ux * r * .55 + d.nx * k * 1.2, hy + d.uy * r * .55 + d.ny * k * 1.2, d.a + k * .14 + .25, 3.8 * K.lim, far ? '#2a1a0e' : '#3a2412', .8); if (!far) for (const [a, b] of [[-.45, -.4], [.45, -.4], [-.45, .4], [.45, .4]]) { const x = hx + d.nx * a * r + d.ux * b * r * .6, y = hy + d.ny * a * r + d.uy * b * r * .6; ell(x, y, .62, .62, YGC.cu, .4); ell(x, y, .25, .25, INK, 0) } },
  });
  Object.assign(ULEG, {
    /* 赤黑羽裤（皮）：近腿赤、远腿黑；大腿和小腿外侧一排短羽，羽梢像烧过一样一亮一亮；膝上一块描金的圆护膝（赤腿配黑、黑腿配赤） */
    r6_legs2(s, K, P, far) {
      const lim = K.lim, kx = P[2], ky = P[3], fx = P[4], fy = P[5], t = K.t;
      for (const [k0, k1, n] of [[.15, .85, 3]]) for (let i = 0; i < n; i++) { const k = lerp(k0, k1, i / (n - 1)), x = lerp(P[0], kx, k) - 2.2 * lim, y = lerp(P[1], ky, k); feather(x, y, PI + .55, 4.2 * lim, 1.6, i % 2 ? LRC.blkL : (far ? LRC.redD : LRC.red), LRC.ember) }
      for (let i = 0; i < 3; i++) { const k = .2 + i * .22, x = lerp(kx, fx, k) - 2.2 * lim, y = lerp(ky, fy, k); feather(x, y, PI + .45, 3.8 * lim, 1.5, i % 2 ? (far ? LRC.redD : LRC.red) : LRC.blkL, LRC.ember) }
      if (!far) for (let i = 0; i < 2; i++) { const k = .5, x = lerp(P[0], kx, k) - 2.2 * lim - 3.4 * lim * Math.sin(PI + .55), y = lerp(P[1], ky, k) + 3.4 * lim * Math.cos(PI + .55); glow(x, y, 2.6, 'rgba(255,140,40,.9)', .2 + .18 * Math.sin(t * 4 + i)) }
      ell(kx + .6, ky, 2.9 * lim, 2.7 * lim, far ? '#7a1a12' : LRC.blk, 1.1); c.beginPath(); c.arc(kx + .6, ky, 2 * lim, PI * 1.05, PI * 1.95); c.strokeStyle = YG; c.lineWidth = .9; c.stroke(); if (!far) ell(kx + .6, ky + .2, .7, .7, LRC.ember, 0);
    },
  });
  Object.assign(UFLAP, {
    /* 赤黑羽裤：腰下一圈赤黑相间的长羽，羽梢一亮一亮；金腰带一排金钉 */
    r6_legs2(s, K, wy) {
      const { hw, leg, ph, mv, t } = K;
      for (let i = 0; i < 7; i++) { const u = i / 6, x = lerp(-hw * .95, hw * .9, u), a = PI + (u - .5) * .5 + Math.sin(t * 2.4 + i) * .05 + Math.sin(ph + i) * mv * .08; blackFeather(x, wy + .6, a, leg * (.4 + (i % 2) * .06), 2.3, t, 0); if (i % 2) feather(x, wy + .6, a, leg * .44, 2.3, LRC.red, LRC.ember) }
      lineC(-hw * 1.02, wy + .9, hw * 1.02, wy + .9, INK, 2.8); lineC(-hw * 1.02, wy + .9, hw * 1.02, wy + .9, YG, 1.4); for (const u of [-.6, -.2, .2, .6]) ell(hw * u, wy + .9, .5, .5, YGC.yelL, 0);
    },
  });

  /* —— 兵器：鸓的杖、颙的弓 —— */
  Object.assign(UWP, {
    /* 御火羽杖：黑木长杖缠一道赤线；杖头金托上两只背对背的鹊头——左赤右黑，中间夹一根烧不着的黑羽、羽缘一线火红、羽梢一点亮，托上嵌紫晶 */
    r6_staff(s, t, g) {
      limb([0, 15, 0, -19], 2.2, LRC.blk); if (FINE) heldRod(-18, 15); c.strokeStyle = LRC.red; c.lineWidth = .9; c.beginPath(); for (let y = 13; y > -18; y -= 1) { const x = Math.sin(y * .55) * 1.1; y === 13 ? c.moveTo(x, y) : c.lineTo(x, y) } c.stroke();
      for (const y of [-16.4, -13]) { lineC(-1.9, y, 1.9, y + .6, INK, 2.4); lineC(-1.9, y, 1.9, y + .6, YG, 1.2) }
      const w = Math.sin(t * 2.2) * .05; glow(0, -32, 8 + g * 8, 'rgba(255,130,40,.9)', .25 + g * .45);
      blackFeather(0, -22, w, 15, 3.4, t, 0); flameT(Math.sin(w) * 15, -37.2, 2.4 + .6 * Math.sin(t * 6), LRC.ember, '#ffe0a0');
      if (FINE) {
        c.save(); c.translate(0,-22); c.rotate(w);
        poly([-.28,-4.5, -1.26,-8, -.65,-12.4, -.6,-8.7],heldWarm,0);
        poly([.3,-6, 1.4,-8.4, .45,-7.94],heldWarm,0); c.restore();
      }
      for (const sg of [-1, 1]) { c.beginPath(); c.moveTo(sg * .6, -20.5); c.quadraticCurveTo(sg * 2.6, -22, sg * 3.6, -25.4); c.strokeStyle = INK; c.lineWidth = 3.6; c.stroke(); c.strokeStyle = sg < 0 ? LRC.red : LRC.blk; c.lineWidth = 2.2; c.stroke(); magpie(sg * 3.8, -26.6, sg, 2.6, sg < 0 ? LRC.red : LRC.blk, sg < 0 ? '#ffd25a' : LRC.ember, t, 0) }
      poly([-3, -19, 3, -19, 2.2, -21.6, -2.2, -21.6], YG, 1); ygem(0, -20.3, 1.1, t);
    },
    /* 四目长弓：焦黄的弓臂一道道龟裂纹，弓梢各垂两根赭色枭羽；握把是一张人脸似的枭面——一圈赭羽的面盘、一对耳羽、四只眼一齐睁着（一明一暗、会眨）、额上嵌紫晶 */
    r7_bow(s, t, d) {
      const h = 23; c.lineCap = 'round'; c.beginPath(); c.moveTo(-1.5, -h); c.quadraticCurveTo(8, -9, 4, 0); c.quadraticCurveTo(8, 9, -1.5, h); c.strokeStyle = INK; c.lineWidth = 4.6; c.stroke(); c.strokeStyle = s.c1; c.lineWidth = 2.7; c.stroke(); c.strokeStyle = YGC.yelL; c.lineWidth = .7; c.stroke();
      if (FINE) heldArc(h,8,9);
      const q = (k, sg) => { const a = 1 - k; return [a * a * -1.5 + 2 * a * k * 8 + k * k * 4, sg * (a * a * h + 2 * a * k * 9)] };
      for (const sg of [-1, 1]) for (const k of [.15, .32, .62]) { const [x, y] = q(k, sg); lineC(x - .9, y - .4 * sg, x + .4, y + .6 * sg, YGC.crack, .7); lineC(x + .4, y + .6 * sg, x + 1.2, y + .2 * sg, YGC.crack, .6) }
      for (const sg of [-1, 1]) for (const [dx, l, col] of [[-.4, 7, YGC.och], [.6, 5.6, YGC.yel]]) feather(-1.5 + dx, sg * h, PI + .1 * sg + Math.sin(t * 2.6 + dx * 3 + sg) * .12, l, 1.8, col, YGC.ochD);
      bowString(-1.5, h, d, 'rgba(240,220,170,.95)', YGC.och);
      limb([4, -3, 4, 3], 2.8, YGC.ochD); for (const y of [-2, 0, 2]) lineC(3, y, 5, y + .6, YG, .6);
      const fx = 5.8, fy = -8.6; for (let i = 0; i < 14; i++) { const a = i * TAU / 14; feather(fx + Math.cos(a) * 4, fy + Math.sin(a) * 4.7, a + PI / 2, 3, 1.8, i % 2 ? YGC.och : YGC.ochD, null) }
      for (const sg of [-1, 1]) feather(fx + sg * 2.6, fy - 4.8, sg * .5, 5, 1.8, YGC.och, YGC.yelL);
      ell(fx, fy, 4.4, 5.3, YGC.face, 1.1); c.beginPath(); c.ellipse(fx, fy, 3.1, 3.9, 0, PI * 1.1, PI * 1.9); c.strokeStyle = 'rgba(160,90,40,.5)'; c.lineWidth = .7; c.stroke();
      for (const [ex, ey, r, ph] of [[-1.7, -1.6, 1.1, 0], [1.7, -1.6, 1.1, .3], [-1.5, 1.2, .85, .6], [1.5, 1.2, .85, .9]]) owlEye(fx + ex, fy + ey, r, t, ph, 0);
      for (const sg of [-1, 1]) lineC(fx + sg * .6, fy - 3, fx + sg * 2.8, fy - 2.6, YGC.ochD, .8); poly([fx - .7, fy + 2.8, fx + .7, fy + 2.8, fx, fy + 4.2], YGC.ochD, .5); ygem(fx, fy - 3.9, .95, t);
      poly([fx - 4.6, fy + 5, fx + 2.4, fy + 4.2, 4.6, -3.4], YGC.yelD, .8);
    },
  });

  /* —— 颙：鞋 —— */
  Object.assign(UBOOT, {
    /* 旱地布履（布）：焦黄翘头布鞋，鞋面绣龟裂的旱地纹；鞋头两只小小的赭色眼睛（一明一暗）；脚踝一圈枭羽，鞋底描金 */
    r7_feet(s, K, P, far, H) {
      const L = K.lim, kx = P[2], ky = P[3], fx = P[4], fy = P[5], ca = far ? s.caf : s.ca, t = K.t;
      H.shaft(.62, .86, 4.6, ca); H.toe(ca, .4, 1);
      if (!far) cracks(fx - 1.6 * L, fy - 3, 6 * L, 2.4, fx * .13, YGC.crack, .6);
      lineC(fx - 2.6 * L, fy - .5, fx + 5.8 * L, fy - .5, INK, 2.6); lineC(fx - 2.6 * L, fy - .5, fx + 5.8 * L, fy - .5, s.c3, 1.3); if (FINE && !far) lineC(fx + 2.8 * L, fy - .5, fx + 5.56 * L, fy - .5, armorGlint, .86);
      if (!far) for (const [dx, ph] of [[4.3, 0], [5.6, .4]]) owlEye(fx + dx * L, fy - 2.6 - (dx - 4.3) * .4, .55, t, ph, 1);
      const x = lerp(kx, fx, .6), y = lerp(ky, fy, .6); for (let i = 0; i < 5; i++) feather(x - 2.6 * L + i * 1.3 * L, y - .4, PI + (i - 2) * .22, 3.4 * L, 1.5, i % 2 ? YGC.och : YGC.yelD, far ? null : YGC.yelL);
    },
  });

