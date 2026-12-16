  /* ================= 天倾墟紫装（帮手「卯」第五轮，2026-12-15）：比幽都狱再高一档 =================
     轮廓更大、层次更多；每件嵌一粒「天倾晶」（qgem：幽都紫晶外面一圈慢慢转的金芒），金边上走一点流光（glint），会动的东西更讲究（落叶、蛇信、铃摆、旋风）。
     犀渠 青黑、骨白、一线暗金｜犀角、牛蹄、被踏碎的古木年轮（裂缝透暗金、一明一暗）、飘落的枯叶
     鲲鹏 深海蓝、云白、霜银｜鱼鳞一层层化成羽毛、垂天之翼、小旋风
     相柳 墨黑、毒绿、腥红｜九个蛇首、蛇颈、毒涎（会滴）、赭黄封土
     沉渊三祝 墨蓝、苍白、潮银｜三枚祝铃（会摆）、竖瞳（会眨）、往回卷的潮纹、锁链；人形祭司，带一点「咒」的味道 */
  const XQ = { blk: '#26363a', blkD: '#151e22', blkL: '#42585e', bone: '#eee6cc', boneD: '#b8ac8a', gold: '#c8a040', goldL: '#ffd870', wood: '#6a5236', woodL: '#a2825a', leaf: '#b08a3c', vine: '#4e5e2e' };
  const KP = { sea: '#1a3a6e', seaD: '#0f2448', seaL: '#3a64a4', cloud: '#eef2f8', cloudD: '#c2cad8', frost: '#cfe2f0', frostL: '#f6fbff' };
  const XL = { blk: '#1c1a22', blkL: '#363244', grn: '#62e050', grnD: '#2a8a2a', scale: '#24402a', red: '#c81e3a', redL: '#ff5a6a', clay: '#b8862a', clayD: '#7a561a' };
  const CZ = { blue: '#1e2a4a', blueD: '#121a30', blueL: '#3a4c78', pale: '#e8ecef', paleD: '#b8c0c8', silver: '#a8c0c8', silverL: '#e4f2f6', grn: '#6ae0b0' };
  Object.assign(WEAR_U, {
    q1_feet: { u: 'q1_feet', pal: [XQ.blk, XQ.blkD, XQ.gold, XQ.bone] }, q1_feet2: { u: 'q1_feet2', pal: [XQ.blk, XQ.blkD, XQ.gold, XQ.bone] }, q1_feet3: { u: 'q1_feet3', pal: [XQ.blkL, XQ.blkD, XQ.gold, XQ.bone] },
    q1_mace: { u: 'q1_mace', pal: [XQ.blk, XQ.blkD, XQ.gold, XQ.bone] },
    q2_legs: { u: 'q2_legs', pal: [KP.sea, KP.seaD, KP.frost, KP.cloud], x: { pants: KP.sea, pantsF: KP.seaD } }, q2_legs2: { u: 'q2_legs2', pal: [KP.sea, KP.seaD, KP.frost, KP.cloud], x: { pants: KP.seaD, pantsF: '#0a1830' } }, q2_legs3: { u: 'q2_legs3', pal: [KP.seaL, KP.seaD, KP.frost, KP.cloud], x: { pants: KP.seaD, pantsF: '#0a1830' } },
    q2_bow: { u: 'q2_bow', pal: [KP.sea, KP.seaD, KP.frost, KP.cloud] },
    q3_head: { u: 'q3_head', pal: [XL.blk, XL.scale, XL.grn, XL.red] }, q3_head2: { u: 'q3_head2', pal: [XL.scale, '#16281a', XL.grn, XL.red] }, q3_head3: { u: 'q3_head3', pal: [XL.blk, XL.blkL, XL.grn, XL.red] },
    q3_staff: { u: 'q3_staff', pal: [XL.blk, XL.blkL, XL.grn, XL.red] },
    q4_hands: { u: 'q4_hands', pal: [CZ.blue, CZ.blueD, CZ.silver, CZ.pale] }, q4_hands2: { u: 'q4_hands2', pal: [CZ.blueL, CZ.blueD, CZ.silver, CZ.pale] }, q4_hands3: { u: 'q4_hands3', pal: [CZ.blue, CZ.blueD, CZ.silver, CZ.pale] },
    q4_dagger: { u: 'q4_dagger', pal: [CZ.silver, CZ.blueD, CZ.silverL, CZ.blue] },
  });
  Object.assign(UHM, { q3_head: ['hood', 2.45], q3_head2: ['helm', 2.3], q3_head3: ['helm', 2.75] });

  /* —— 天倾墟的小零件 —— */
  const qgem = (x, y, r, t, far) => { if (!far) { glow(x, y, r * 4.2, 'rgba(255,214,120,.9)', .14); for (let i = 0; i < 4; i++) { const b = t * .5 + i * PI / 2; lineC(x + Math.cos(b) * r * 1.45, y + Math.sin(b) * r * 1.45, x + Math.cos(b) * r * 2.4, y + Math.sin(b) * r * 2.4, 'rgba(255,224,140,.9)', .6) } } ygem(x, y, r, t, far) };      // 天倾晶：紫晶外面一圈慢慢转的金芒
  const glint = (pts, t, sp, ph) => { const n = pts.length / 2 - 1, seg = []; let tot = 0; for (let i = 0; i < n; i++) { const l = Math.hypot(pts[i * 2 + 2] - pts[i * 2], pts[i * 2 + 3] - pts[i * 2 + 1]); seg.push(l); tot += l } let d = frac(t * sp + (ph || 0)) * tot * 1.8; if (d > tot) return; for (let i = 0; i < n; i++) { if (d <= seg[i]) { const k = d / (seg[i] || 1), x = lerp(pts[i * 2], pts[i * 2 + 2], k), y = lerp(pts[i * 2 + 1], pts[i * 2 + 3], k); glow(x, y, 3.4, 'rgba(255,244,210,.95)', .5); spark(x, y, 1.1, '#fffbe8'); return } d -= seg[i] } };      // 金边上走过一点流光
  const treeRings = (x, y, rx, ry, t, far) => { ell(x, y, rx, ry, far ? dk(XQ.wood, .7) : XQ.wood, .9); c.strokeStyle = far ? 'rgba(0,0,0,.3)' : XQ.woodL; c.lineWidth = .6; for (let i = 1; i <= 3; i++) { c.beginPath(); c.ellipse(x + i * .15, y, rx * (1 - i * .24), ry * (1 - i * .24), 0, .4, TAU - .3); c.stroke() } if (far) return; const g = .55 + .35 * Math.sin(t * 2.2 + x * .3); c.beginPath(); c.moveTo(x - rx * .1, y - ry); c.lineTo(x + rx * .25, y - ry * .3); c.lineTo(x - rx * .15, y + ry * .2); c.lineTo(x + rx * .1, y + ry); c.strokeStyle = INK; c.lineWidth = 1.7; c.stroke(); c.strokeStyle = 'rgba(255,206,96,' + g.toFixed(2) + ')'; c.lineWidth = .9; c.stroke(); glow(x, y, rx * 1.8, 'rgba(255,200,90,.85)', .16 * g) };      // 一块被踏碎的古木年轮，裂缝里透一线暗金
  const leafD = (x, y, t, ph, s) => { const k = frac(t * .32 + ph), lx = x - k * 8 * s, ly = y - Math.sin(k * PI) * 4.5 * s + k * 2; c.save(); c.globalAlpha *= Math.sin(k * PI); c.translate(lx, ly); c.rotate(k * 5 + ph * 6); c.beginPath(); c.moveTo(-1.7 * s, 0); c.quadraticCurveTo(0, -1.3 * s, 1.7 * s, 0); c.quadraticCurveTo(0, 1.3 * s, -1.7 * s, 0); c.closePath(); fs(XQ.leaf, .5); c.restore() };      // 一片飘起来的枯叶
  const snakeH = (x, y, ang, r, col, eye, open, far, t) => { c.save(); c.translate(x, y); c.rotate(ang); c.beginPath(); c.moveTo(-r * .7, -r * .5); c.quadraticCurveTo(r * .8, -r * .78, r * 1.5, -r * .14); if (open) { c.lineTo(r * .55, r * .06); c.lineTo(r * 1.35, r * .62) } else c.lineTo(r * 1.5, r * .12); c.quadraticCurveTo(r * .6, r * .62, -r * .7, r * .48); c.closePath(); fs(col, .9);
    if (open) { c.fillStyle = '#3a0a10'; c.beginPath(); c.moveTo(r * .55, r * .04); c.lineTo(r * 1.42, -r * .1); c.lineTo(r * 1.3, r * .52); c.closePath(); c.fill(); for (const [a, b] of [[1.2, -.1], [1.15, .48]]) poly([r * a - r * .1, r * b, r * a, r * b + (b < 0 ? r * .34 : -r * .34), r * a + r * .08, r * b], '#f4f0e0', 0) } else if (!far && t !== undefined && frac(t * .4 + x * .05) < .25) { lineC(r * 1.5, 0, r * 2.2, r * .05, XL.red, .5) }
    if (!far) glow(r * .5, -r * .28, r * .8, 'rgba(98,224,80,.9)', .35); ell(r * .5, -r * .28, r * .2, r * .15, far ? '#2a6a22' : XL.grn, 0); c.restore() };      // 一只蛇首（ang 是嘴朝的方向）；不张嘴的偶尔吐一下信子
  const bellP = (x, y, r, col, a, far) => { c.save(); c.translate(x, y); c.rotate(a || 0); lineC(0, -r * 1.45, 0, -r * .85, far ? '#3a4048' : CZ.silver, .7); c.beginPath(); c.moveTo(-r * .5, -r * .9); c.quadraticCurveTo(-r * .66, r * .15, -r, r * .62); c.lineTo(r, r * .62); c.quadraticCurveTo(r * .66, r * .15, r * .5, -r * .9); c.quadraticCurveTo(0, -r * 1.15, -r * .5, -r * .9); c.closePath(); fs(col, .7); if (!far) lineC(-r * .55, r * .22, r * .55, r * .22, 'rgba(255,255,255,.4)', .5); ell(0, r * .8, r * .2, r * .2, CZ.pale, .4); c.restore() };      // 一枚祝铃（a 摆的角度）
  const slitEye = (x, y, w, h, t, ph, far) => { const bl = frac(t * .19 + ph) > .93 ? .12 : 1; if (!far) glow(x, y, w * 2.4, 'rgba(106,224,176,.9)', .3); c.beginPath(); c.moveTo(x, y - h * bl); c.quadraticCurveTo(x + w, y, x, y + h * bl); c.quadraticCurveTo(x - w, y, x, y - h * bl); c.closePath(); fs(CZ.pale, .6); if (bl > .5) ell(x, y, w * .2, h * .74, far ? '#2a6a50' : CZ.grn, 0), ell(x, y, w * .07, h * .6, INK, 0) };      // 一只苍白的竖瞳（会眨）
  const tideCurl = (x, y, l, r, col, lw, dir) => { c.save(); c.translate(x, y); c.scale(dir || 1, 1); c.beginPath(); c.moveTo(-l, 0); c.quadraticCurveTo(-l * .4, -r * .6, 0, -r * .3); for (let i = 0; i <= 14; i++) { const a = -PI / 2 + i * .45, rr = r * (1 - i / 18); c.lineTo(Math.cos(a) * rr + r * .1, Math.sin(a) * rr + r * .7 - r) } c.strokeStyle = col; c.lineWidth = lw || .8; c.lineCap = 'round'; c.stroke(); c.restore() };      // 一道往回卷的潮纹
  const scaleRows = (x0, y0, x1, y1, rows, w, col, edge) => { for (let j = 0; j < rows; j++) { const k = (j + .5) / rows, cx = lerp(x0, x1, k), cy = lerp(y0, y1, k); for (const o of [-1, 0, 1]) { const xx = cx + o * w * .62 + (j % 2 ? w * .31 : 0); if (Math.abs(xx - cx) > w * 1.1) continue; c.beginPath(); c.arc(xx, cy, w * .34, .15, PI - .15); c.strokeStyle = col; c.lineWidth = .9; c.stroke(); if (edge) { c.beginPath(); c.arc(xx, cy + .3, w * .34, .3, PI - .3); c.strokeStyle = edge; c.lineWidth = .5; c.stroke() } } } };      // 沿腿一行行鱼鳞

  /* —— 犀渠：鞋 —— */
  Object.assign(UBOOT, {
    /* 撼林布履（布）：青黑厚布履，鞋头一枚弯弯的骨白犀角往上翘；鞋帮绣一圈碎裂的古木年轮、裂缝透暗金；鞋底描金、金边上走流光；走一步脚边飘起两片枯叶 */
    q1_feet(s, K, P, far, H) {
      const L = K.lim, fx = P[4], fy = P[5], ca = far ? s.caf : s.ca, t = K.t;
      H.shaft(.6, .86, 4.9, ca); H.toe(ca, .6);
      taper([fx + 4.6 * L, fy - 2.6, fx + 7.4 * L, fy - 3, fx + 9.4 * L, fy - 4.4, fx + 10.2 * L, fy - 7], 1.7 * L, .2, far ? dk(XQ.bone, .7) : XQ.bone, .9, [.3], 'rgba(120,100,60,.5)');
      treeRings(fx + .8 * L, fy - 2.1, 2.2 * L, 1.35, t, far);
      lineC(fx - 2.6 * L, fy - .5, fx + 5.8 * L, fy - .5, INK, 2.6); lineC(fx - 2.6 * L, fy - .5, fx + 5.8 * L, fy - .5, s.c3, 1.3); if (FINE && !far) lineC(fx + 2.8 * L, fy - .5, fx + 5.56 * L, fy - .5, armorGlint, .86);
      if (!far) { glint([fx - 2.6 * L, fy - .5, fx + 5.8 * L, fy - .5], t, .3, fx * .01); leafD(fx - 1, fy - 1.6, t, 0, L * .9); leafD(fx + 1.4, fy - .8, t, .5, L * .8) }
    },
    /* 渠蹄皮靴（皮）：青黑犀皮高靴，靴底做成分趾的牛蹄；踝上三道骨白皮绳、绳头各坠一截磨亮的断角（会晃）；靴筒外侧压一块年轮纹 */
    q1_feet2(s, K, P, far, H) {
      const L = K.lim, kx = P[2], ky = P[3], fx = P[4], fy = P[5], ca = far ? s.caf : s.ca, t = K.t;
      H.shaft(.24, .84, 5.4, ca); H.toe(ca, .7);
      poly([fx - 3.2 * L, fy - 1.4, fx + 6.6 * L, fy - 1.8, fx + 7 * L, fy + .6, fx - 3.4 * L, fy + .6], far ? '#0c1012' : XQ.blkD, 1); poly([fx + 3.4 * L, fy - 3.6, fx + 4.4 * L, fy + .6, fx + 3 * L, fy + .6], INK, 0); if (!far) lineC(fx - 3 * L, fy - 1.3, fx + 6.4 * L, fy - 1.7, s.c3, .7);
      treeRings(lerp(kx, fx, .38), lerp(ky, fy, .38), 2.2 * L, 2.6 * L, t, far);
      for (let i = 0; i < 3; i++) { const k = .62 + i * .08, x = lerp(kx, fx, k), y = lerp(ky, fy, k); lineC(x - 2.8 * L, y, x + 2.8 * L, y + .3, INK, 2); lineC(x - 2.8 * L, y, x + 2.8 * L, y + .3, far ? XQ.boneD : XQ.bone, 1); if (!far || i === 1) { const a = PI * .62 + Math.sin(t * 2.6 + i * 1.3) * .2; taper([x - 2.6 * L, y + .4, x - 2.6 * L + Math.cos(a) * 1.4, y + .4 + Math.sin(a) * 1.4, x - 2.6 * L + Math.cos(a) * 2.6, y + .4 + Math.sin(a) * 2.6, x - 2.6 * L + Math.cos(a) * 3.4 * L, y + .4 + Math.sin(a) * 3.4 * L], .9 * L, .15, far ? XQ.boneD : XQ.bone, .7) } }
      H.ring(.24, 2.9, INK, 3.2); H.ring(.24, 2.85, s.c3, 1.6);
    },
    /* 踏柱重靴（板）：乌青重靴，靴面一整块犀角磨的护甲、前端一根短角往前冲；护胫嵌一圈踏碎的古木年轮、碎缝透暗金；后跟两枚骨白蹄钉；靴口金边走流光 */
    q1_feet3(s, K, P, far, H) {
      const L = K.lim, kx = P[2], ky = P[3], fx = P[4], fy = P[5], m = far ? s.caf : s.ca, t = K.t;
      H.shaft(0, .78, 5.9, m); H.toe(m, 1.1);
      poly([fx - .8 * L, fy - 4, fx + 5 * L, fy - 3.7, fx + 6.6 * L, fy - 1.4, fx + .2 * L, fy - 1.2], far ? '#141c1e' : XQ.blkD, 1); if (!far) lineC(fx + .4 * L, fy - 3.4, fx + 4.6 * L, fy - 3.2, 'rgba(255,255,255,.25)', .8);
      taper([fx + 5.2 * L, fy - 2.8, fx + 7 * L, fy - 3.2, fx + 8.6 * L, fy - 4, fx + 9.8 * L, fy - 5.6], 1.5 * L, .2, far ? dk(XQ.bone, .7) : XQ.bone, .9, [.3], 'rgba(120,100,60,.5)');
      treeRings(lerp(kx, fx, .34) + .6 * L, lerp(ky, fy, .34), 2.6 * L, 3.1 * L, t, far);
      for (const dy of [-1.1, -2.9]) ell(fx - 3 * L, fy + dy, .75 * L, .75 * L, far ? XQ.boneD : XQ.bone, .5);
      H.ring(.05, 3.05, INK, 3.4); H.ring(.05, 3, s.c3, 1.9); H.ring(.62, 2.95, INK, 2.6); H.ring(.62, 2.9, s.c3, 1.2);
      if (!far) { const x = lerp(kx, fx, .05), y = lerp(ky, fy, .05) + (.05 < .1 ? 1 : 0); glint([x - 3 * L, y, x + 3 * L, y + .3], t, .28, kx * .01) }
    },
  });
  /* —— 鲲鹏：腿 —— */
  Object.assign(ULEG, {
    /* 化羽长裤（布）不穿长袍时：深海蓝长裤，小腿上一行行鱼鳞，往上一层层化成云白的羽毛；裤脚一圈霜银羽尖（会飘） */
    q2_legs(s, K, P, far) {
      const lim = K.lim, kx = P[2], ky = P[3], fx = P[4], fy = P[5], t = K.t;
      if (!far) scaleRows(lerp(kx, fx, .35), lerp(ky, fy, .35), lerp(kx, fx, .78), lerp(ky, fy, .78), 3, 4.6 * lim, 'rgba(0,0,0,.45)', KP.frost);
      for (let i = 0; i < 3; i++) { const k = .2 + i * .25, x = lerp(P[0], kx, k) - 1.8 * lim, y = lerp(P[1], ky, k); feather(x, y, PI + .55 + Math.sin(t * 2.6 + i) * .05, (4.6 - i * .3) * lim, 1.8, far ? KP.cloudD : KP.cloud, KP.frost) }
      for (let i = 0; i < 3; i++) feather(lerp(kx, fx, .86) - 2 * lim + i * 2 * lim, lerp(ky, fy, .86), PI + (i - 1) * .3 + Math.sin(t * 3 + i) * .1, 3.6 * lim, 1.5, far ? KP.cloudD : KP.cloud, KP.frostL);
    },
    /* 鲲鳞皮裤（皮）：深蓝鲲鳞缀的皮裤，每片鳞镶霜银边；膝上一片展开的云白小翼；外侧一道云白旋风纹卷到腰 */
    q2_legs2(s, K, P, far) {
      const lim = K.lim, kx = P[2], ky = P[3], fx = P[4], fy = P[5], t = K.t;
      limb([P[0], P[1] + 2, lerp(P[0], kx, .9), lerp(P[1], ky, .9)], 5 * lim, far ? KP.seaD : KP.sea);
      scaleRows(lerp(P[0], kx, .1), lerp(P[1], ky, .1) + 2, lerp(P[0], kx, .85), lerp(P[1], ky, .85), 3, 5 * lim, 'rgba(0,0,0,.45)', far ? null : KP.frost);
      if (!far) { c.beginPath(); c.moveTo(P[0] - 2.4 * lim, P[1] + 1); c.quadraticCurveTo(lerp(P[0], kx, .5) - 3.4 * lim, lerp(P[1], ky, .5), kx - 2.2 * lim, ky - 1); c.strokeStyle = KP.cloud; c.lineWidth = 1; c.stroke(); swirlP(kx - 2 * lim, ky - 1.6, 1.8, KP.cloud, .8, t * 1.4) }
      wingP(kx + .4, ky - .6, -PI / 2 - .2, 5.4 * lim, far ? KP.cloudD : KP.cloud, far ? null : KP.frost, 3, t, 1);
      ell(kx + .6, ky, 2.4 * lim, 2.2 * lim, far ? KP.seaD : KP.seaL, 1); if (!far) ell(kx + .6, ky, .8, .8, KP.frostL, .5);
    },
    /* 垂天腿甲（板）：深海蓝鳞甲，下半截一行行鱼鳞、往上化成羽片；膝甲是一对收拢的大鹏翅膀（云白、霜银边）；甲边一圈霜银流光 */
    q2_legs3(s, K, P, far) {
      const lim = K.lim, kx = P[2], ky = P[3], t = K.t, a = [P[0], P[1] + 2], b = [lerp(P[0], kx, .86), lerp(P[1], ky, .86)];
      limb([a[0], a[1], b[0], b[1]], 5.6 * lim, far ? KP.seaD : s.c1);
      scaleRows(lerp(a[0], b[0], .5), lerp(a[1], b[1], .5), b[0], b[1], 2, 5.4 * lim, 'rgba(0,0,0,.45)', far ? null : KP.frost);
      for (let i = 0; i < 3; i++) { const k = .1 + i * .14; feather(lerp(a[0], b[0], k) + (i - 1) * 1.6 * lim, lerp(a[1], b[1], k) - 1, PI + (i - 1) * .2, 4.6 * lim, 2, far ? KP.seaD : KP.seaL, far ? null : KP.frost) }
      for (const [ang, l, ph] of [[PI + .5, 9.6, 0], [-PI / 2 - .35, 7.6, .7]]) wingP(kx + .2, ky - .6, ang, l * lim, far ? KP.cloudD : KP.cloud, far ? null : KP.frost, 5, t + ph, 1);
      ell(kx + .6, ky, 3.1 * lim, 2.9 * lim, far ? KP.seaD : KP.seaL, 1.1);
      if (!far) { c.beginPath(); c.arc(kx + .6, ky, 2.1 * lim, PI * 1.05, PI * 1.95); c.strokeStyle = KP.frostL; c.lineWidth = 1; c.stroke(); glint([kx - 1.5 * lim, ky - 1.2, kx + .6, ky - 2.1 * lim, kx + 2.7 * lim, ky - 1.2], t, .35, kx * .01) }
    },
  });
  Object.assign(UFLAP, {
    /* 化羽长裤不穿长袍时：腰下一圈云白长羽像收拢的翅尖、羽尖霜银，腰上一道鳞纹带 */
    q2_legs(s, K, wy) { const { hw, leg, ph, mv, t } = K; for (let i = 0; i < 6; i++) { const u = i / 5; feather(lerp(-hw * .95, hw * .9, u), wy + .6, PI + (u - .5) * .45 + Math.sin(t * 2.6 + i) * .05 + Math.sin(ph + i) * mv * .08, leg * (.44 + (i % 2) * .06), 2.4, i % 2 ? KP.cloudD : KP.cloud, KP.frostL) } lineC(-hw * 1.02, wy + .9, hw * 1.02, wy + .9, INK, 3); lineC(-hw * 1.02, wy + .9, hw * 1.02, wy + .9, KP.sea, 1.8); for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(lerp(-hw * .8, hw * .8, i / 4), wy + .4, 1, .2, PI - .2); c.strokeStyle = KP.frost; c.lineWidth = .6; c.stroke() } },
    /* 鲲鳞皮裤：两片鲲鳞皮裙，鳞镶霜银边，下沿一排云白短羽；一道旋风纹 */
    q2_legs2(s, K, wy) { const { hw, leg, ph, mv, t } = K, len = .44 * leg; for (let i = 0; i < 2; i++) { const x0 = lerp(-hw * .95, hw * .95, i / 2), x1 = lerp(-hw * .95, hw * .95, (i + 1) / 2), off = (i - .5) * .9 + Math.sin(ph + i) * mv * 1.2, y1 = wy + len; poly([x0, wy + .6, x1, wy + .6, x1 + off, y1, x0 + off, y1], i ? KP.seaD : KP.sea, 1.1); if (FINE) panelLight(x0, x1, off, wy + .6, y1, false); scaleRows((x0 + x1) / 2, wy + 1.4, (x0 + x1) / 2 + off, y1 - 1, 3, (x1 - x0) * .9, 'rgba(0,0,0,.4)', KP.frost); for (let j = 0; j < 3; j++) feather(lerp(x0 + off, x1 + off, (j + .5) / 3), y1 - .6, PI + (j - 1) * .2 + Math.sin(t * 3 + j + i) * .06, 3.4, 1.4, KP.cloud, KP.frostL) } swirlP(hw * .35, wy + len * .4, 1.6, KP.cloud, .8, t * 1.4); lineC(-hw, wy + .9, hw, wy + .9, KP.frost, 1.1) },
    /* 垂天腿甲：三片深海蓝裙甲，下截鱼鳞、上截羽片，下沿收成羽尖描霜银；身后一片长羽甲；腰上霜银流光、嵌天倾晶 */
    q2_legs3(s, K, wy) {
      const { hw, leg, ph, mv, t } = K, n = 3, len = .4 * leg;
      feather(-hw * .9, wy + 1, PI + .5 + Math.sin(ph) * mv * .1 + Math.sin(t * 2.2) * .04, len * 1.2, 2.8, KP.cloud, KP.frostL);
      for (let i = 0; i < n; i++) { const x0 = lerp(-hw, hw, i / n), x1 = lerp(-hw, hw, (i + 1) / n), off = (i - 1) + Math.sin(ph + i) * mv * 1.2, y1 = wy + len, xm = (x0 + x1) / 2 + off;
        poly([x0, wy + .6, x1, wy + .6, x1 + off, y1 - 2.4, xm, y1 + 1.2, x0 + off, y1 - 2.4], i % 2 ? KP.seaD : s.c1, 1.1); if (FINE) panelLight(x0, x1, off, wy + .6, y1 - 2.4, true);
        scaleRows((x0 + x1) / 2 + off * .4, wy + len * .35, xm, y1 - 2, 2, (x1 - x0) * .9, 'rgba(0,0,0,.45)', null);
        c.strokeStyle = 'rgba(207,226,240,.75)'; c.lineWidth = .7; c.beginPath(); c.moveTo(x1 + off - .6, y1 - 2.6); c.lineTo(xm, y1 - .1); c.lineTo(x0 + off + .6, y1 - 2.6); c.stroke() }
      lineC(-hw, wy + .9, hw, wy + .9, INK, 3); lineC(-hw, wy + .9, hw, wy + .9, KP.frostL, 1.4); glint([-hw, wy + .9, hw, wy + .9], t, .3, .4); qgem(0, wy + len * .26, .9, t);
    },
  });
  Object.assign(UPAN, {
    /* 化羽长裤穿在长袍里：前襟里的下裳深海蓝，下半截一行行鱼鳞，往上化成云白的羽，羽尖霜银 */
    q2_legs(s, K, px, py) { for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) { const u = (i + .5 + (j % 2) * .5) / 6.4, v = .66 + j * .12; c.beginPath(); c.arc(px(u, v), py(v), 1.6, .15, PI - .15); c.strokeStyle = KP.frost; c.lineWidth = .7; c.stroke() } for (let i = 0; i < 6; i++) { const u = (i + .5) / 6; feather(px(u, .12), py(.12), PI + (u - .5) * .3 + Math.sin(K.t * 3 + i) * .06, (py(.6) - py(.12)), 1.9, i % 2 ? KP.cloudD : KP.cloud, KP.frostL) } },
  });

  /* —— 相柳：头 —— */
  Object.assign(UHEAD, {
    /* 九首兜帽（布）：墨黑兜帽，帽身一片片暗绿蛇鳞，帽檐一圈九个小蛇首往前探、眼睛一点毒绿；帽尖垂一滴凝住的腥红毒涎（隔一会儿滴下一滴）；帽前嵌天倾晶 */
    q3_head(s, t, B, r) {
      const A = s.c1, hx = X(0), hy = Y(0);
      S('M-.92 -.72Q-1.5 -.8 -1.62 -.2Q-1.4 -.1 -1.16 -.2Z', A, 1.1); { const tx = X(-1.58), ty = Y(-.14), k = frac(t * .4); ell(tx, ty + 1, r * .09, r * .12, XL.red, .6); if (k < .6) { ell(tx, ty + 2 + k * r * 1.6, r * .06, r * .09, XL.redL, 0) } }
      for (const [x0, a, l, open] of [[-.5, -1.95, 1.05, 0], [-.15, -1.62, 1.2, 1], [.2, -1.3, .95, 0]]) { const sx = X(x0), sy = Y(-1.12), sw = Math.sin(t * 1.9 + x0 * 5) * .05, ex = sx + Math.cos(a + sw) * r * l, ey = sy + Math.sin(a + sw) * r * l; taper([sx, sy + r * .1, sx + Math.cos(a) * r * l * .4 - r * .15, sy + Math.sin(a) * r * l * .45, ex - r * .12, ey + r * .15, ex, ey], r * .2, r * .1, A, 1, [.45], XL.red); snakeH(ex, ey, a + 1.15, r * .22, XL.blkL, XL.grn, open, 0, t + x0 * 3) }
      S(HOOD, A, 1.3); inside(HOOD, () => { if (FINE) hoodLight(); else dark(-1.5, -1.5, .7, 2.6, .2); for (let j = 0; j < 4; j++) for (let i = -3; i < 3; i++) { c.beginPath(); c.arc(X(i * .34 + (j % 2 ? .17 : 0)), Y(-1.2 + j * .26), KX * .15, .2, PI - .2); c.strokeStyle = 'rgba(80,160,70,.4)'; c.lineWidth = .8; c.stroke() } });
      c.fillStyle = 'rgba(10,20,10,.3)'; P('M1.08 -.1Q.5 -.78 -.26 -.5Q-.36 -.24 -.3 -.06Q.4 -.36 1.04 .1Z'); c.fill();
      TI(HOODRIM, YG, 2.2); TI(HOODRIM, XL.red, .7);
      const rim = [[1.06, -.12], [.86, -.36], [.62, -.54], [.36, -.62], [.1, -.6], [-.12, -.52], [-.28, -.36], [-.36, -.1], [-.4, .2]];
      rim.forEach(([u, v], i) => { const a = -.15 - i * .14 + Math.sin(t * 2.2 + i) * .05; snakeH(X(u) + Math.cos(a) * r * .12, Y(v) - r * .06, a, r * .2, i % 2 ? '#4a4658' : '#2c2a36', XL.grn, i === 4, 0, t + i) });
      qgem(X(.4), Y(-.92), 1.05, t);
    },
    /* 相柳皮盔（皮）：毒绿鳞皮盔，额前一只张口的蛇首当护额、獠牙垂到眉骨；脑后分出八条短蛇颈像散开的发辫，每条颈尖一点腥红（会轻轻摆） */
    q3_head2(s, t, B, r) {
      for (let i = 0; i < 8; i++) { const a0 = PI + .75 - i * .21, sw = Math.sin(t * 2 + i * .8) * .07, l = r * (1 + (i % 2) * .25), x0 = X(-.7), y0 = Y(-1 + i * .16), x3 = x0 + Math.cos(a0 + sw) * l, y3 = y0 + Math.sin(a0 + sw) * l; taper([x0, y0, x0 + Math.cos(a0) * l * .35, y0 + Math.sin(a0) * l * .35 + r * .1, x3 + r * .1, y3 - r * .1, x3, y3], r * .16, r * .08, i % 2 ? s.c2 : s.c1, .9, [.6], XL.red); snakeH(x3, y3, a0 + sw, r * .14, i % 2 ? s.c2 : s.c1, XL.grn, 0, 0, t + i) }
      S(CAP, s.c1, 1.3); inside(CAP, () => { if (FINE) capLight(); else dark(-1.3, -1.4, .62, 2, .24); for (let j = 0; j < 3; j++) for (let i = -3; i < 4; i++) { c.beginPath(); c.arc(X(i * .32 + (j % 2 ? .16 : 0)), Y(-1.16 + j * .24), KX * .15, .2, PI - .2); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = .8; c.stroke(); c.beginPath(); c.arc(X(i * .32 + (j % 2 ? .16 : 0)), Y(-1.2 + j * .24), KX * .1, PI * 1.2, PI * 1.6); c.strokeStyle = 'rgba(140,240,110,.35)'; c.lineWidth = .6; c.stroke() } });
      S('M-1.05 -.12L-.58 -.38 -.54 .56 -.8 .7 -.98 .4Z', sh(s.c1, .86), 1.1); if (FINE) cheekLight(); TI('M-1.02 -.5Q0 -.86 1.02 -.44', YG, 1.5); TI('M-1.02 -.5Q0 -.86 1.02 -.44', XL.red, .5);
      const mx = X(.36), my = Y(-.9), k = r * .42; c.save(); c.translate(mx, my); S2(); function S2() { c.beginPath(); c.moveTo(-k * 1.2, -k * .3); c.quadraticCurveTo(-k * .2, -k * 1.1, k * 1.1, -k * .4); c.lineTo(k * 1.5, k * .05); c.lineTo(k * .3, k * .15); c.lineTo(-k * .9, k * .25); c.closePath(); fs(s.c1, 1.1); c.fillStyle = '#3a0a10'; c.beginPath(); c.moveTo(-k * .6, k * .2); c.lineTo(k * 1.4, k * .05); c.lineTo(k * 1.1, k * .5); c.lineTo(-k * .4, k * .45); c.closePath(); c.fill(); for (const x of [.1, .9]) poly([x * k, k * .12, x * k + k * .12, k * .9, x * k + k * .24, k * .12], '#f4f0e0', .5); ell(k * .2, -k * .55, k * .16, k * .12, XL.grn, 0); glow(k * .2, -k * .55, k * .6, 'rgba(98,224,80,.9)', .35) } c.restore();
      qgem(X(-.6), Y(-.2), 1, t);
    },
    /* 九首重盔（板）：墨黑重盔，面甲是一只大蛇首张开的嘴（上颚压在额上、獠牙垂下、下颚护着下巴）；盔顶左右各四条蛇颈弯成一顶冠，九双眼都点毒绿；鳞边镶腥红，眉沿金线走流光 */
    q3_head3(s, t, B, r) {
      const A = s.c1;
      for (const j of [3, 2, 1, 0]) for (const side of [-1, 1]) { const i = j * 2 + (side > 0), sw = Math.sin(t * 1.8 + i * .9) * .05, x0 = X(-.12 + side * .14), y0 = Y(-1.12), ang = -PI / 2 + side * (.3 + j * .32), l = r * (1.15 - j * .14), x3 = x0 + Math.cos(ang + sw) * l, y3 = y0 + Math.sin(ang + sw) * l, bend = side * r * .25;
        taper([x0, y0, x0 + Math.cos(ang) * l * .35 - bend, y0 + Math.sin(ang) * l * .35, x3 - bend * .6, y3 + r * .12, x3, y3], r * .22, r * .1, j % 2 ? XL.blkL : A, 1, [.4, .7], XL.red);
        snakeH(x3, y3, ang + side * .9, r * .22, j % 2 ? XL.blkL : A, XL.grn, j === 0, 0, t + i) }
      const HM = 'M-1.12 .82C-1.48 -1.7 1.42 -1.76 1.18 -.46Q.7 -.66 .1 -.6L-.4 -.5Q-.34 .3 -.5 .86Z';
      S(HM, A, 1.3); inside(HM, () => { if (FINE) warHelmLight(s); else dark(-1.6, -1.8, .62, 2.8, .3); for (let j = 0; j < 4; j++) for (let i = -3; i < 3; i++) { c.beginPath(); c.arc(X(i * .36 + (j % 2 ? .18 : 0)), Y(-1.3 + j * .26), KX * .16, .2, PI - .2); c.strokeStyle = 'rgba(200,30,58,.45)'; c.lineWidth = .8; c.stroke() } c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 1.4; c.beginPath(); c.arc(X(.04), Y(-.42), KX * .8, PI * 1.24, PI * 1.56); c.stroke() });
      const J = 'M-.42 -.5Q.5 -.86 1.46 -.36L1.32 -.22Q.6 -.48 -.3 -.36Z'; S(J, XL.blkL, 1.1); for (const u of [.3, .7, 1.1]) poly([X(u - .06), Y(-.42 + (u - .3) * .1), X(u), Y(-.1 + (u - .3) * .1), X(u + .06), Y(-.42 + (u - .3) * .1)], '#f4f0e0', .5);
      for (const u of [.2, .62]) { ell(X(u), Y(-.72), r * .1, r * .07, XL.grn, 0); glow(X(u), Y(-.72), r * .3, 'rgba(98,224,80,.9)', .35) }
      S('M-.5 .86Q.2 1.06 .7 .84L.62 .7Q.1 .86 -.4 .66Z', XL.blkL, 1); TI('M-.42 -.5Q.5 -.86 1.46 -.36', s.c3 === XL.grn ? YG : YG, 1.1);
      glint([X(-.42), Y(-.5), X(.5), Y(-.72), X(1.46), Y(-.36)], t, .3, .2); qgem(X(-.66), Y(.04), 1.1, t);
    },
  });

  /* —— 沉渊三祝：手 —— */
  Object.assign(UHAND, {
    /* 沉祝缠手（布）：墨蓝长绢一圈圈斜缠到小臂，绢上苍白的祝纹；腕口潮银箍嵌天倾晶（不亮）；绢尾两条像水草一样飘（拳上三枚潮银小铃、指尖苍白，UHAND2） */
    q4_hands(s, K, A, far, q) {
      const lim = K.lim, hx = A[4], hy = A[5], d = dirA(A), p0 = along(A, .08), w = 2.7 * lim;
      for (const [ph, l] of [[0, 8], [1.7, 6.4]]) ribbonP(p0[0] + d.nx * .6, p0[1] + d.ny * .6, l * lim, 1.9, K.t + (far ? .8 : 0), far ? CZ.blueD : s.c1, far ? null : CZ.silver, ph, .7, Math.atan2(d.uy, d.ux) + .4);
      limb([p0[0], p0[1], hx, hy], 5 * lim, far ? s.caf : s.ca);
      c.strokeStyle = far ? 'rgba(0,0,0,.35)' : 'rgba(232,236,239,.55)'; c.lineWidth = .8; c.lineCap = 'round';
      for (let i = 1; i < 7; i++) { const k = i / 7.4, x = lerp(p0[0], hx, k), y = lerp(p0[1], hy, k); c.beginPath(); c.moveTo(x - d.nx * w - d.ux * 1.4, y - d.ny * w - d.uy * 1.4); c.lineTo(x + d.nx * w + d.ux * .7, y + d.ny * w + d.uy * .7); c.stroke() }
      if (!far) { const m = along(A, .5); c.strokeStyle = CZ.pale; c.lineWidth = .7; c.beginPath(); c.moveTo(m[0] - d.nx * 1.4, m[1] - d.ny * 1.4); c.lineTo(m[0] + d.nx * 1.4, m[1] + d.ny * 1.4); c.moveTo(m[0] - d.ux * 1.2, m[1] - d.uy * 1.2); c.lineTo(m[0] + d.ux * 1.2, m[1] + d.uy * 1.2); c.stroke(); c.beginPath(); c.arc(m[0], m[1], 1.1, 0, TAU); c.stroke() }
      cuffBand(A, .86, 2.85 * lim, INK, 3.2); cuffBand(A, .86, 2.8 * lim, s.c3, 1.7);
      if (!far) { const m = along(A, .86); qgem(m[0], m[1], .75, K.t, 1) }
    },
    /* 腥瞳护手（皮）：深蓝鱼皮护手，一片片细鳞；手背一只苍白的竖瞳（UHAND2）；腕上绕一截潮银细链；腕口嵌天倾晶（不亮） */
    q4_hands2(s, K, A, far, q) {
      const lim = K.lim, hx = A[4], hy = A[5], d = dirA(A), p0 = along(A, .2);
      limb([p0[0], p0[1], hx, hy], 5.3 * lim, far ? s.caf : s.ca);
      if (!far) for (let i = 1; i < 6; i++) { const k = i / 6, x = lerp(p0[0], hx, k), y = lerp(p0[1], hy, k); for (const o of [-1, 0, 1]) { c.beginPath(); c.arc(x + d.nx * o * 1.6 * lim, y + d.ny * o * 1.6 * lim, 1, d.a - PI / 2 + .3, d.a + PI / 2 - .3); c.strokeStyle = 'rgba(200,220,230,.35)'; c.lineWidth = .6; c.stroke() } }
      for (let i = 0; i < 6; i++) { const k = .72 + (i % 2) * .05, m = along(A, k), o = (i - 2.5) / 2.5; c.beginPath(); c.ellipse(m[0] + d.nx * o * 2.8 * lim, m[1] + d.ny * o * 2.8 * lim, .75, .5, d.a + (i % 2 ? PI / 2 : 0), 0, TAU); c.strokeStyle = far ? '#3a4a50' : CZ.silverL; c.lineWidth = .7; c.stroke() }
      cuffBand(A, .22, 2.9 * lim, INK, 3.2); cuffBand(A, .22, 2.85 * lim, s.c3, 1.6);
      if (!far) { const m = along(A, .22); qgem(m[0], m[1], .75, K.t, 1) }
    },
    /* 三祝铁掌（板）：墨蓝重手甲，喇叭口护腕两层，外层刻一道往回卷的潮银潮纹；腕口潮银边走流光、嵌天倾晶（不亮）；三片指甲铸成祝铃、指节链环拴一枚会摆的小铃（UHAND2） */
    q4_hands3(s, K, A, far, q) {
      const lim = K.lim, hx = A[4], hy = A[5], d = dirA(A), P2 = (p, w) => [p[0] - d.nx * w, p[1] - d.ny * w, p[0] + d.nx * w, p[1] + d.ny * w];
      const a0 = P2(along(A, .12), 4.8 * lim), a1 = P2([hx, hy], 2.8 * lim); poly([a0[0], a0[1], a0[2], a0[3], a1[2], a1[3], a1[0], a1[1]], far ? s.caf : s.ca, 1.2);
      const b0 = P2(along(A, .5), 4 * lim); poly([b0[0], b0[1], b0[2], b0[3], a1[2], a1[3], a1[0], a1[1]], far ? dk(s.c1, .7) : CZ.blueL, 1);
      if (!far) { const m = along(A, .3); c.save(); c.translate(m[0], m[1]); c.rotate(d.a + PI / 2); tideCurl(0, 0, 2.6 * lim, 1.6 * lim, CZ.silverL, .8, 1); c.restore() }
      lineC(a0[0], a0[1], a0[2], a0[3], INK, 3.2); lineC(a0[0], a0[1], a0[2], a0[3], s.c3, 1.7);
      if (!far) { glint([a0[0], a0[1], a0[2], a0[3]], K.t, .35, hx * .01); const g = along(A, .14); qgem(g[0], g[1], .8, K.t, 1) }
    },
  });
  Object.assign(UHAND2, {
    q4_hands(s, K, A, far, r) { const hx = A[4], hy = A[5], d = dirA(A); for (const k of [-1.2, -.4, .4, 1.2]) ell(hx + d.ux * r * .8 + d.nx * k * 1.1, hy + d.uy * r * .8 + d.ny * k * 1.1, .5, .5, far ? CZ.paleD : CZ.pale, 0); if (far) return; for (const [k, ph] of [[-1, 0], [0, .7], [1, 1.4]]) bellP(hx - d.ux * .4 + d.nx * k * 1.3, hy - d.uy * .4 + d.ny * k * 1.3 - .8, .8, CZ.silver, Math.sin(K.t * 4 + ph) * .3, 0) },
    q4_hands2(s, K, A, far, r) { const hx = A[4], hy = A[5]; slitEye(hx, hy - .2, r * .55, r * .78, K.t, hx * .01, far) },
    q4_hands3(s, K, A, far, r) { const hx = A[4], hy = A[5], d = dirA(A); for (const k of [-1, 0, 1]) { c.save(); c.translate(hx + d.ux * r * .75 + d.nx * k * 1.3, hy + d.uy * r * .75 + d.ny * k * 1.3); c.rotate(d.a + PI / 2); bellP(0, 0, .85, far ? CZ.blueD : CZ.silver, PI, far); c.restore() } if (far) return; c.beginPath(); c.ellipse(hx + d.nx * r * .6, hy + d.ny * r * .6 + .6, .9, .6, 0, 0, TAU); c.strokeStyle = CZ.silverL; c.lineWidth = .7; c.stroke(); bellP(hx + d.nx * r * .6, hy + d.ny * r * .6 + 2.6, .85, CZ.blue, Math.sin(K.t * 3.6 + hx * .1) * .35, 0) },
  });

  /* —— 兵器：犀渠角槌、扶摇长弓、腥涎之杖、逆潮双刺 —— */
  Object.assign(UWP, {
    /* 撼林角槌：槌头是一只完整的青黑犀渠头骨，一根骨白长角往前挺出、角根缠断藤，眼窝里一点暗金；柄上金箍、嵌天倾晶；配年轮纹圆木盾（USHD） */
    q1_mace(s, t, g) {
      limb([0, 8, 0, -21], 2.3, '#3a2a1e'); if (FINE) heldRod(-20, 8); c.strokeStyle = XQ.vine; c.lineWidth = .9; c.beginPath(); for (let y = 6; y > -19; y -= 1) { const x = Math.sin(y * .6) * 1.3; y === 6 ? c.moveTo(x, y) : c.lineTo(x, y) } c.stroke();
      for (const y of [-17.4, -13.4]) { lineC(-2, y, 2, y + .6, INK, 2.6); lineC(-2, y, 2, y + .6, XQ.gold, 1.3) }
      c.save(); c.translate(0, -27); glow(2, -1, 9 + g * 8, 'rgba(255,200,90,.85)', .12 + g * .4);
      taper([4.6, -3.4, 9, -6, 13.4, -9.6, 16.6, -14.6], 2.8, .3, XQ.bone, 1.1, [.12, .26], 'rgba(120,100,60,.5)'); c.strokeStyle = XQ.vine; c.lineWidth = 1.1; for (const k of [0, 1.6]) { c.beginPath(); c.arc(5.4 + k, -4.4 - k * .6, 1.7, PI * .1, PI * 1.3); c.stroke() }
      c.beginPath(); c.moveTo(-6.4, 2.6); c.quadraticCurveTo(-7.4, -4.8, -1.4, -5.8); c.quadraticCurveTo(4.6, -6.4, 7.6, -2.6); c.lineTo(9.6, -.6); c.lineTo(9.4, 2); c.lineTo(5, 3.2); c.lineTo(2, 5.4); c.lineTo(-2.6, 5); c.closePath(); fs(XQ.blk, 1.3);
      if (FINE) heldMask();
      c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 1.1; c.beginPath(); c.arc(-.6, -1, 4.2, PI * 1.1, PI * 1.6); c.stroke(); for (const [x, y] of [[-4, 1], [-2.4, 3], [6.6, 1.6]]) lineC(x, y, x + 1, y + .8, 'rgba(0,0,0,.4)', .7);
      ell(3, -2, 1.6, 1.3, '#0a0e10', .6); ell(3.2, -2, .55, .55, XQ.goldL, 0); glow(3.2, -2, 3, 'rgba(255,200,90,.9)', .4 + g * .4);
      for (const x of [6.8, 8.4]) poly([x - .5, 2.6, x, 4.4, x + .5, 2.4], XQ.bone, .5); taper([-2, -5.2, -3.6, -8.4, -5.8, -9.4, -7.6, -8.6], 1.4, .25, XQ.bone, .9);
      c.restore(); sheen(() => { c.beginPath(); c.moveTo(4.6, -30.4); c.lineTo(16.6, -41.6); c.lineTo(15, -40); c.closePath() }, -42, -30, t, '255,250,230', 2);
      qgem(0, -19.6, 1.1, t); ell(0, 9.6, 1.9, 1.9, XQ.gold, .9);
    },
    /* 扶摇长弓：弓身是一对张开的垂天之翼——外层云白长羽、内层深海蓝鳞羽（从鳞化成羽）；握把一节深蓝鲲鱼脊骨、嵌天倾晶；弓梢挂云白长羽；一拉弦，弦上卷起一缕霜银小旋风 */
    q2_bow(s, t, d) {
      const h = 24, q = (k, sg) => { const a = 1 - k; return [a * a * -1.5 + 2 * a * k * 8.4 + k * k * 4, sg * (a * a * h + 2 * a * k * 9.4)] };
      for (const sg of [-1, 1]) { for (let i = 6; i >= 0; i--) { const k = .04 + i * .13, p = q(k, sg), dir = sg < 0 ? lerp(-PI / 2 - .25, -.55, k) : lerp(PI / 2 + .25, .55, k), l = 14.4 - i * 1.2, fl = Math.sin(t * 2.8 + i * .6 + sg) * .04; heldPlume(p[0] + .8, p[1], dir + PI / 2 + fl, l, 4.2, i % 2 ? KP.cloudD : KP.cloud, KP.frostL) }
        for (let i = 5; i >= 0; i--) { const k = .12 + i * .14, p = q(k, sg), dir = sg < 0 ? lerp(-PI / 2, -.3, k) : lerp(PI / 2, .3, k); feather(p[0] + .4, p[1], dir + PI / 2, 7 - i * .5, 2.4, i % 2 ? KP.seaD : KP.sea, KP.frost); c.beginPath(); c.arc(p[0] + .2, p[1], 1, 0, PI); c.strokeStyle = 'rgba(207,226,240,.6)'; c.lineWidth = .5; c.stroke() } }
      c.lineCap = 'round'; c.beginPath(); c.moveTo(-1.5, -h); c.quadraticCurveTo(8.4, -9.4, 4, 0); c.quadraticCurveTo(8.4, 9.4, -1.5, h); c.strokeStyle = INK; c.lineWidth = 4.8; c.stroke(); c.strokeStyle = KP.seaD; c.lineWidth = 2.8; c.stroke(); c.strokeStyle = KP.frostL; c.lineWidth = .7; c.stroke();
      if (FINE) heldArc(h,8.4,9.4);
      for (const sg of [-1, 1]) for (const [dx, l, ph] of [[0, 9, 0], [1, 7, 1]]) heldPlume(-1.5 + dx, sg * h, PI + .4 * sg + Math.sin(t * 2.4 + ph + sg) * .14, l, 1.9, KP.cloud, KP.frostL);
      for (let i = -2; i <= 2; i++) { ell(4.3, i * 1.5, 1.6, .7, KP.sea, .7); poly([5.6, i * 1.5 - .3, 7.2, i * 1.5 - .6, 5.6, i * 1.5 + .3], KP.seaL, .4) } qgem(4.3, -4.3, 1.1, t);
      bowString(-1.5, h, d, 'rgba(230,242,250,.95)', KP.frostL);
      if (d > .1) { const x = -1.5 - d * 9; c.save(); c.globalAlpha *= Math.min(1, d * 2); swirlP(x - 1, 0, 3.4, KP.frostL, 1, t * 6); swirlP(x - 2.4, -1.4, 2, KP.frost, .7, -t * 5); c.restore() }
    },
    /* 腥涎之杖：杖身是一条盘绕上去的墨黑蛇颈（一节节鳞、一圈圈盘），杖头分出三个蛇首——中间那只衔一颗发毒绿光的珠子，左右两只张着嘴；杖尾隔一会儿滴一滴腥红涎；颈上镶腥红鳞边、嵌天倾晶 */
    q3_staff(s, t, g) {
      c.beginPath(); for (let y = 15; y >= -20; y -= .5) { const x = Math.sin(y * .32) * 1.4; y === 15 ? c.moveTo(x, y) : c.lineTo(x, y) } c.strokeStyle = INK; c.lineWidth = 5; c.lineCap = 'round'; c.stroke(); c.strokeStyle = XL.blk; c.lineWidth = 3.2; c.stroke();
      if (FINE) heldMark(heldWarm,.72);
      for (let y = 13; y > -19; y -= 2.4) { const x = Math.sin(y * .32) * 1.4; c.beginPath(); c.arc(x, y, 1.5, .3, PI - .3); c.strokeStyle = XL.red; c.lineWidth = .6; c.stroke() }
      { const k = frac(t * .35); ell(Math.sin(15 * .32) * 1.4, 16.4, .6, .8, XL.red, .4); if (k < .5) ell(Math.sin(15 * .32) * 1.4, 17.4 + k * 9, .4, .6, XL.redL, 0) }
      for (const [sg, ang, l] of [[-1, -PI / 2 - .7, 8], [1, -PI / 2 + .7, 8]]) { const x3 = Math.cos(ang) * l, y3 = -20 + Math.sin(ang) * l; taper([0, -19, sg * 1.4, -22, x3 - sg * 1, y3 + 2, x3, y3], 2.2, .7, XL.blkL, .9, [.5], XL.red); snakeH(x3, y3, ang + sg * .9, 2.6, XL.blk, XL.grn, 1, 0, t) }
      taper([0, -19, .6, -23, -.4, -26, 0, -29], 2.4, .8, XL.blk, 1); snakeH(0, -30, -PI / 2 + .1, 3, XL.blk, XL.grn, 0, 0, t);
      glow(.3, -34.4, 6 + g * 8, 'rgba(98,224,80,.9)', .4 + g * .4); ell(.3, -34.4, 1.8, 1.8, XL.grn, .9); ell(-.2, -35, .6, .5, '#eaffd8', 0);
      if (FINE) heldOrb(.3,-34.4,1.8);
      qgem(0, -18.6, 1.05, t);
    },
    /* 逆潮双刺：一对波浪形的潮银长刺，刃上一道道潮纹往回卷（像倒流的水），刃上走一道流光；护手是两道卷浪、嵌天倾晶；柄尾坠一枚会摆的墨蓝小铃 */
    q4_dagger(s, t, g, off) {
      const bl = () => { c.beginPath(); c.moveTo(-1.6, -2.4); for (let i = 0; i <= 6; i++) { const y = -2.4 - i * 2.6; c.quadraticCurveTo(-1.6 + (i % 2 ? -1.2 : .4), y - 1.3, -1.4 + (i % 2 ? .2 : -.6), y - 2.6) } c.lineTo(.3, -22); for (let i = 6; i >= 0; i--) { const y = -2.4 - i * 2.6; c.quadraticCurveTo(1.6 + (i % 2 ? 1.2 : -.4), y - 1.3, 1.4 + (i % 2 ? -.2 : .6), y) } c.closePath() };
      bl(); fs(s.c1, 1); c.save(); bl(); c.clip(); if (FINE) heldCut(2.1,-18,-3.6,0); for (let i = 0; i < 4; i++) tideCurl(.2, -5 - i * 4.4, 1.2, 1.2, 'rgba(240,250,255,.7)', .6, i % 2 ? 1 : -1); c.fillStyle = 'rgba(20,30,60,.2)'; c.fillRect(0, -23, 3, 21); c.restore(); bl(); fs(null, 1); sheen(bl, -2.4, -22, t + (off ? .8 : 0), '220,240,255', 2.6);
      for (const sg of [-1, 1]) { c.beginPath(); c.moveTo(0, -2.2); c.quadraticCurveTo(sg * 3.4, -1.6, sg * 3.8, -3.8); c.quadraticCurveTo(sg * 3.6, -5.4, sg * 2.4, -4.8); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); c.strokeStyle = s.c3; c.lineWidth = 1.6; c.stroke() }
      limb([0, -1.6, 0, 3.4], 1.9, s.c2); bellP(0, 5.6, 1.1, CZ.blue, Math.sin(t * 4.2 + (off ? 1 : 0)) * .35, 0); if (!off) qgem(0, -2.4, .85, t);
    },
  });
  USHD.q1_mace = (s, t) => { ell(0, 0, 8.8, 9.8, XQ.wood, 1.3); c.strokeStyle = XQ.woodL; c.lineWidth = .7; for (const k of [.8, .62, .44, .26]) { c.beginPath(); c.ellipse(.3, .2, 8.8 * k, 9.8 * k, 0, .3, TAU - .2); c.stroke() } c.beginPath(); c.moveTo(-1, -9.6); c.lineTo(1, -5); c.lineTo(-.6, -1); c.moveTo(1.4, 2); c.lineTo(-.4, 5.6); c.lineTo(1, 9.6); c.strokeStyle = INK; c.lineWidth = 1.4; c.stroke(); c.strokeStyle = 'rgba(255,206,96,.8)'; c.lineWidth = .7; c.stroke(); c.beginPath(); c.ellipse(0, 0, 8, 9, 0, 0, TAU); c.strokeStyle = XQ.gold; c.lineWidth = 1.1; c.stroke();
    const gl = .6 + .3 * Math.sin(t * 2.4); glow(0, .4, 6, 'rgba(255,200,90,.9)', .3 * gl); c.beginPath(); c.moveTo(-2.6, -2.6); c.quadraticCurveTo(-3.4, 2.8, 0, 3.4); c.quadraticCurveTo(3.4, 2.8, 2.6, -2.6); c.lineTo(1.4, -2.6); c.quadraticCurveTo(1.8, 1.8, 0, 2); c.quadraticCurveTo(-1.8, 1.8, -1.4, -2.6); c.closePath(); fs(XQ.goldL, .9); for (const [x, y] of [[-2, -1], [2, -1], [-1.4, 2], [1.4, 2]]) ell(x, y, .3, .3, INK, 0) };      // 年轮纹圆木盾：一圈圈年轮、一道裂缝透暗金，盾心一枚发暗金光的牛蹄铁

  /* ================= 天倾墟后四个首领的紫装（帮手「卯」第六轮，2026-12-15）：全游戏最高的一档 =================
     照第五轮的规格（天倾晶 qgem、金边流光 glint、更大的轮廓、讲究的会动的光）。
     祝融 赤金、焦黑、熔岩橙｜火焰鬃、烈日纹、熔岩裂纹（一明一暗）、火种
     烬甲·叔戈 乌铁、烬红、灰白｜断戟（月牙刃）、烧焦的军旗、甲片缝里的余火、虎符
     兵主·蚩尤 青铜、血红、乌金｜铜头铁额、牛角、五兵（戈矛戟斧钺）、血红的雾
     怒触·共工 深渊青、浪白、赭石｜折断的天柱、蛇尾（赤发）、倒灌的洪水（翻卷的浪）、往西北斜——三件胸甲是全游戏最帅的胸甲 */
  const ZR = { gold: '#e8a020', goldL: '#ffd060', goldD: '#9a6410', char: '#2a201c', charL: '#4a3a32', lava: '#ff7a1a', lavaL: '#ffc060' };
  const SG = { iron: '#3a3e44', ironD: '#22252a', ironL: '#5e646c', ember: '#e04a24', emberL: '#ff8a4a', ash: '#d8d4cc', ashD: '#a8a49a' };
  const CY = { brz: '#9a7a3a', brzL: '#c8a85a', brzD: '#5e4a22', blood: '#b8141e', bloodL: '#ff4a4a', wj: '#2a2420', wjL: '#4a4038' };
  const GG = { aby: '#123a44', abyD: '#0a242c', abyL: '#2a6070', foam: '#f0f6f6', foamD: '#b8d0d4', och: '#a8582e', ochD: '#6e3418', ochL: '#d08a58', hair: '#c8281e' };
  Object.assign(WEAR_U, {
    q5_hands: { u: 'q5_hands', pal: [ZR.char, ZR.charL, ZR.gold, ZR.lava] }, q5_hands2: { u: 'q5_hands2', pal: [ZR.gold, ZR.goldD, ZR.char, ZR.lava] }, q5_hands3: { u: 'q5_hands3', pal: [ZR.gold, ZR.goldD, ZR.goldL, ZR.lava] },
    q5_staff: { u: 'q5_staff', pal: [ZR.char, ZR.charL, ZR.gold, ZR.lava] },
    q6_feet: { u: 'q6_feet', pal: [SG.ash, SG.ashD, SG.iron, SG.ember] }, q6_feet2: { u: 'q6_feet2', pal: [SG.ironD, '#141618', SG.ember, SG.ash] }, q6_feet3: { u: 'q6_feet3', pal: [SG.iron, SG.ironD, SG.ember, SG.ash] },
    q6_sword: { u: 'q6_sword', pal: [SG.ironL, SG.ironD, SG.ember, SG.ash] },
    q7_head: { u: 'q7_head', pal: [CY.brz, CY.brzD, CY.blood, CY.brzL] }, q7_head2: { u: 'q7_head2', pal: [CY.wj, CY.wjL, CY.brz, CY.blood] }, q7_head3: { u: 'q7_head3', pal: [CY.brz, CY.brzD, CY.blood, CY.brzL] },
    q7_mace: { u: 'q7_mace', pal: [CY.brz, CY.brzD, CY.blood, CY.brzL] }, q7_dagger: { u: 'q7_dagger', pal: [CY.brz, CY.brzD, CY.blood, CY.brzL] }, q7_bow: { u: 'q7_bow', pal: [CY.brz, CY.brzD, CY.blood, CY.brzL] },
    q8_chest: { u: 'q8_chest', pal: [GG.aby, GG.abyD, GG.abyL, GG.och], x: { acc: GG.abyD } }, q8_chest2: { u: 'q8_chest2', pal: [GG.aby, GG.abyD, GG.foam, GG.och], x: { acc: GG.abyD } }, q8_chest3: { u: 'q8_chest3', pal: [GG.abyL, GG.aby, GG.foam, GG.och], x: { cape: 3, acc: GG.aby } },
  });
  Object.assign(UHM, { q7_head: ['band', 2.05], q7_head2: ['helm', 2.3], q7_head3: ['helm', 2.95] });

  /* —— 小零件 —— */
  const pulse = (t, ph) => .55 + .45 * Math.sin(t * 2.6 + (ph || 0));
  const lavaCrack = (x0, y0, x1, y1, t, ph, w) => { const n = 4, pts = []; for (let i = 0; i <= n; i++) { const k = i / n; pts.push(lerp(x0, x1, k) + (i % 2 ? 1.1 : -.9), lerp(y0, y1, k)) } c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = (w || 1) + 1.2; c.stroke(); const p = pulse(t, ph); c.strokeStyle = 'rgba(255,' + (120 + p * 80 | 0) + ',30,1)'; c.lineWidth = w || 1; c.stroke(); glow((x0 + x1) / 2, (y0 + y1) / 2, 4, 'rgba(255,140,40,.9)', .18 * p) };      // 一道发亮的熔岩裂纹
  const sunDisc = (x, y, r, t, fl) => { for (let i = 0; i < 8; i++) { const a = i * PI / 4 + t * .2, x1 = x + Math.cos(a) * r * 1.9, y1 = y + Math.sin(a) * r * 1.9; poly([x + Math.cos(a - .22) * r * 1.05, y + Math.sin(a - .22) * r * 1.05, x1, y1, x + Math.cos(a + .22) * r * 1.05, y + Math.sin(a + .22) * r * 1.05], ZR.gold, .6); if (fl) flameT(x1, y1 + .6, 1.6 + .5 * Math.sin(t * 7 + i), ZR.lava, ZR.lavaL) } ell(x, y, r, r, ZR.goldL, .8); ell(x, y, r * .55, r * .55, ZR.lava, 0) };      // 烈日纹（fl：日芒尖上冒火）
  const lavaCore = (x, y, r, t, ph) => { const p = pulse(t * 1.3, ph); glow(x, y, r * 3, 'rgba(255,140,40,.95)', .2 + .3 * p); ell(x, y, r, r, ZR.char, .6); ell(x, y, r * .62, r * .62, p > .6 ? ZR.lavaL : ZR.lava, 0) };      // 一颗熔岩核（一明一暗）
  const flameMane = (x, y, ang, l, t, ph) => { const w = Math.sin(t * 6 + ph) * .12; c.save(); c.translate(x, y); c.rotate(ang + w); c.beginPath(); c.moveTo(-1.4, 0); c.quadraticCurveTo(-1.6, -l * .5, .3, -l); c.quadraticCurveTo(.4, -l * .55, 1.4, 0); c.closePath(); fs(ZR.gold, .7); c.beginPath(); c.moveTo(-.6, -l * .35); c.quadraticCurveTo(-.4, -l * .7, .3, -l); c.quadraticCurveTo(.2, -l * .6, .7, -l * .35); c.closePath(); c.fillStyle = ZR.lava; c.fill(); c.restore() };      // 一绺火焰形的鬃
  const banner2 = (x, y, ang, l, w, t, col) => { const e = ribbonP(x, y, l, w, t, col || SG.ash, SG.ember, 0, .4, ang); c.save(); c.globalAlpha *= .8; glow(e[0], e[1], 3, 'rgba(255,120,50,.9)', .5); c.restore(); poly([e[0] - 1.2, e[1] - 1, e[0] + .2, e[1] + 1.6, e[0] + 1.2, e[1] - .6], SG.ironD, 0) };      // 一截烧焦的旗穗：灰白、边上烬红、梢头焦黑
  const crescent = (x, y, ang, r, col, edge) => { c.save(); c.translate(x, y); c.rotate(ang); c.beginPath(); c.arc(0, 0, r, -PI * .55, PI * .55); c.arc(-r * .35, 0, r * .82, PI * .5, -PI * .5, true); c.closePath(); fs(col, .9); c.beginPath(); c.arc(0, 0, r - .4, -PI * .45, PI * .45); c.strokeStyle = edge; c.lineWidth = .8; c.stroke(); c.restore() };      // 戟的月牙刃
  const tigerFace = (x, y, r, far) => { for (const sg of [-1, 1]) poly([x + sg * r * .5, y - r * .6, x + sg * r * .95, y - r * 1.2, x + sg * r * 1, y - r * .35], far ? SG.ironD : SG.iron, .6); ell(x, y, r, r * .9, far ? SG.ironD : SG.ironL, .9); if (far) return; for (const sg of [-1, 1]) { poly([x + sg * r * .2, y - r * .2, x + sg * r * .7, y - r * .35, x + sg * r * .62, y - r * .05], SG.ember, 0); lineC(x + sg * r * .5, y + r * .2, x + sg * r * .9, y + r * .1, SG.ash, .5) } lineC(x - r * .25, y - r * .7, x + r * .25, y - r * .7, SG.ash, .6); lineC(x, y - r * .7, x, y - r * .45, SG.ash, .6); poly([x - r * .3, y + r * .35, x + r * .3, y + r * .35, x, y + r * .7], SG.ironD, .4) };      // 破军的虎头
  const wuBing = (x, y, s, col, lw) => { const W = lw || .8; c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = W / s; c.lineCap = 'round';
    const pole = (a, f) => { c.save(); c.rotate(a); c.beginPath(); c.moveTo(0, 3); c.lineTo(0, -3.4); c.stroke(); f(); c.restore() };
    pole(-.7, () => { c.beginPath(); c.moveTo(0, -3.4); c.lineTo(1.4, -3); c.lineTo(0, -2.6); c.fill() });      // 戈
    pole(-.35, () => { c.beginPath(); c.moveTo(-.5, -3.2); c.lineTo(0, -4.4); c.lineTo(.5, -3.2); c.fill() });      // 矛
    pole(0, () => { c.beginPath(); c.moveTo(-.4, -3.4); c.lineTo(0, -4.4); c.lineTo(.4, -3.4); c.fill(); c.beginPath(); c.arc(.4, -2.6, .7, -PI / 2, PI / 2); c.stroke() });      // 戟
    pole(.35, () => { c.beginPath(); c.moveTo(0, -3.4); c.lineTo(1.3, -3.6); c.lineTo(1.3, -2.2); c.lineTo(0, -2.4); c.fill() });      // 斧
    pole(.7, () => { c.beginPath(); c.moveTo(0, -3.6); c.quadraticCurveTo(1.8, -3.4, 1.6, -2); c.lineTo(0, -2.2); c.fill() });      // 钺
    c.restore() };      // 五兵：戈矛戟斧钺五根并在一起（扇开）
  const oxHorn = (x, y, dir, l, w, col, tip, up, far) => { taper([x, y, x + dir * l * .35, y - l * .05 * up, x + dir * l * .75, y - l * .45 * up, x + dir * l * .55, y - l * .95 * up], w, .3, far ? dk(col, .75) : col, 1, [.18, .32], 'rgba(0,0,0,.3)', tip) };      // 一只牛角（dir 朝哪边，up 往上弯多少）
  const redMist = (x, y, r, t, ph) => { for (let i = 0; i < 3; i++) { const k = frac(t * .3 + i / 3 + (ph || 0)); c.save(); c.globalAlpha *= Math.sin(k * PI) * .55; c.beginPath(); c.ellipse(x - k * r * 1.2, y - k * r * .8, r * (.5 + k * .6), r * (.3 + k * .3), -.3, 0, TAU); c.fillStyle = 'rgba(200,30,40,.6)'; c.fill(); c.restore() } };      // 一缕缕往外飘的血雾
  const waveCrest = (x, y, w, h, col, edge, ph) => { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w * .2, y - h * 1.1, x + w * .62, y - h); c.quadraticCurveTo(x + w * .92, y - h * .92, x + w * .8, y - h * .5); c.quadraticCurveTo(x + w * .66, y - h * .62, x + w * .66, y - h * .38); c.quadraticCurveTo(x + w * .8, y - h * .12, x + w, y); c.closePath(); fs(col, .7); c.beginPath(); c.arc(x + w * .7, y - h * .58, h * .18, PI * 1.1, PI * 2.3); c.strokeStyle = edge; c.lineWidth = .7; c.stroke() };      // 一个翻卷的浪头（往右卷）
  const waveRows = (x0, x1, y, h, rows, t, colA, colB) => { for (let j = rows - 1; j >= 0; j--) { const n = Math.max(2, Math.round((x1 - x0) / (h * 2.2))), w = (x1 - x0) / n, yy = y - j * h * .85, off = Math.sin(t * 1.6 + j) * w * .18 + j * w * .3; for (let i = -1; i < n; i++) waveCrest(x0 + i * w + off, yy, w * 1.05, h, j % 2 ? colB : colA, GG.foamD, j) } };      // 一层层翻上来的浪（洪水倒灌）
  const brokenPillar = (x, y0, y1, w, t, tilt, far) => { c.save(); c.translate(x, y1); c.rotate(-(tilt || .18)); const h = y1 - y0, P = [-w / 2, 0, w / 2, 0, w / 2, -h * .78, w * .15, -h * .92, -w * .1, -h * .7, -w / 2, -h]; poly(P, far ? GG.ochD : GG.och, 1.1); if (!far) { c.save(); c.beginPath(); c.moveTo(P[0], P[1]); for (let i = 2; i < P.length; i += 2) c.lineTo(P[i], P[i + 1]); c.closePath(); c.clip(); c.fillStyle = GG.ochD; c.fillRect(w * .15, -h - 1, w, h + 2); for (const k of [-.22, .02, .26]) lineC(w * k, -1, w * k, -h, 'rgba(0,0,0,.3)', .6); lineC(-w * .3, -h * .3, w * .1, -h * .45, 'rgba(255,220,180,.35)', .7); c.restore(); lineC(-w * .1, -h * .7, w * .05, -h * .45, INK, .8); lineC(w * .05, -h * .45, -w * .15, -h * .3, INK, .7) } c.restore(); return [x + Math.sin(tilt || .18) * h * .85, y1 - Math.cos(tilt || .18) * h * .85] };      // 一根折断的赭石天柱（往西北斜）；返回断口的位置
  const waterBurst = (x, y, r, t, n) => { glow(x, y, r * 2, 'rgba(220,245,250,.9)', .3); for (let i = 0; i < (n || 5); i++) { const a = -PI / 2 + (i - ((n || 5) - 1) / 2) * .45, k = frac(t * .9 + i * .23), l = r * (.6 + k * .9); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * l * .6, y + Math.sin(a) * l * .9, x + Math.cos(a) * l, y + Math.sin(a) * l * .7 + k * r * .4); c.strokeStyle = INK; c.lineWidth = 2.2; c.lineCap = 'round'; c.stroke(); c.strokeStyle = GG.foam; c.lineWidth = 1.2; c.stroke(); ell(x + Math.cos(a) * l * 1.08, y + Math.sin(a) * l * .7 + k * r * .6, .55, .7, GG.foam, .4) } };      // 断口迸出来的水
  const snakeTail = (x0, y0, x1, y1, bend, w, t, hairDir, far) => { const sw = Math.sin(t * 2 + x0) * 1.2; taper([x0, y0, x0 + bend, y0 + (y1 - y0) * .3, x1 - bend * .6 + sw, y1 - (y1 - y0) * .25, x1 + sw, y1], w, .2, far ? GG.abyD : GG.aby, 1, [.3, .5, .7], GG.foamD); if (far) return; const hx = x1 + sw; for (let i = 0; i < 5; i++) { const a = hairDir + (i - 2) * .3 + Math.sin(t * 4 + i) * .1; c.beginPath(); c.moveTo(hx, y1); c.quadraticCurveTo(hx + Math.cos(a) * 2, y1 + Math.sin(a) * 2, hx + Math.cos(a) * 4, y1 + Math.sin(a) * 4 + 1); c.strokeStyle = INK; c.lineWidth = 1.8; c.stroke(); c.strokeStyle = GG.hair; c.lineWidth = .9; c.stroke() } };      // 一截蛇尾，梢上一撮赤发

  /* —— 祝融：手、杖 —— */
  Object.assign(UHAND, {
    /* 回禄缠手（布）：焦黑长绢一圈圈缠到肘弯，绢上一道道熔岩橙的裂纹一明一暗；腕口赤金箍嵌天倾晶（不亮）；指尖各挑一簇赤金小火苗、拖一道光尾（UHAND2） */
    q5_hands(s, K, A, far, q) {
      const lim = K.lim, hx = A[4], hy = A[5], d = dirA(A), p0 = along(A, .02), w = 2.8 * lim;
      limb([p0[0], p0[1], hx, hy], 5.2 * lim, far ? '#1a1412' : s.ca);
      c.strokeStyle = far ? 'rgba(0,0,0,.4)' : 'rgba(90,70,60,.8)'; c.lineWidth = .8; c.lineCap = 'round';
      for (let i = 1; i < 8; i++) { const k = i / 8.4, x = lerp(p0[0], hx, k), y = lerp(p0[1], hy, k); c.beginPath(); c.moveTo(x - d.nx * w - d.ux * 1.3, y - d.ny * w - d.uy * 1.3); c.lineTo(x + d.nx * w + d.ux * .7, y + d.ny * w + d.uy * .7); c.stroke() }
      if (!far) for (const [k, o] of [[.25, -.4], [.5, .3], [.72, -.2]]) { const m = along(A, k); lavaCrack(m[0] + d.nx * o * w - d.ux * 1.2, m[1] + d.ny * o * w - d.uy * 1.2, m[0] + d.nx * o * w + d.ux * 1.6, m[1] + d.ny * o * w + d.uy * 1.6, K.t, k * 4, .8) }
      cuffBand(A, .86, 2.9 * lim, INK, 3.4); cuffBand(A, .86, 2.85 * lim, s.c3, 1.8);
      if (!far) { const m = along(A, .86); qgem(m[0], m[1], .75, K.t, 1); glint([m[0] - d.nx * w, m[1] - d.ny * w, m[0] + d.nx * w, m[1] + d.ny * w], K.t, .4, hx * .01) }
    },
    /* 炎鬃护手（皮）：赤金兽皮护手，小臂背上竖一排火焰形的鬃（鬃尖熔岩橙、跟着火苗抖）；腕口一圈烧焦的黑边；手背烙一轮烈日纹（UHAND2） */
    q5_hands2(s, K, A, far, q) {
      const lim = K.lim, hx = A[4], hy = A[5], d = dirA(A), p0 = along(A, .16);
      const back = Math.atan2(-d.ux, d.uy) + PI;
      if (!far) for (let i = 0; i < 5; i++) { const m = along(A, .22 + i * .14); flameMane(m[0] - d.nx * 2.4 * lim, m[1] - d.ny * 2.4 * lim, back - .3, (4.2 + (i % 2) * 1.6) * lim, K.t, i) }
      limb([p0[0], p0[1], hx, hy], 5.3 * lim, far ? s.caf : s.ca);
      c.strokeStyle = far ? 'rgba(0,0,0,.3)' : 'rgba(255,230,160,.35)'; c.lineWidth = .9; c.beginPath(); c.moveTo(p0[0] + d.nx * 1.4, p0[1] + d.ny * 1.4); c.lineTo(hx + d.nx * 1.4, hy + d.ny * 1.4); c.stroke();
      cuffBand(A, .9, 2.85 * lim, INK, 3.6); cuffBand(A, .9, 2.8 * lim, ZR.char, 2.2); if (!far) { const m = along(A, .9); for (const sg of [-1, 1]) spark(m[0] + d.nx * sg * 2 * lim, m[1] + d.ny * sg * 2 * lim, .8, ZR.lava) }
      if (!far) { const m = along(A, .3); qgem(m[0], m[1], .75, K.t, 1) }
    },
    /* 熔铸火拳（板）：赤金重拳套，喇叭口护腕两层、金边走流光；外层手背一轮烈日纹、日芒尖上冒细火；腕口嵌天倾晶（不亮）；指节四颗熔岩核（UHAND2） */
    q5_hands3(s, K, A, far, q) {
      const lim = K.lim, hx = A[4], hy = A[5], d = dirA(A), P2 = (p, w) => [p[0] - d.nx * w, p[1] - d.ny * w, p[0] + d.nx * w, p[1] + d.ny * w];
      const a0 = P2(along(A, .1), 5 * lim), a1 = P2([hx, hy], 2.9 * lim); poly([a0[0], a0[1], a0[2], a0[3], a1[2], a1[3], a1[0], a1[1]], far ? s.caf : s.ca, 1.2);
      const b0 = P2(along(A, .48), 4.2 * lim); poly([b0[0], b0[1], b0[2], b0[3], a1[2], a1[3], a1[0], a1[1]], far ? dk(s.c1, .7) : lt(s.c1, .12), 1);
      lineC(a0[0], a0[1], a0[2], a0[3], INK, 3.4); lineC(a0[0], a0[1], a0[2], a0[3], s.c3, 1.8);
      if (!far) { const m = along(A, .66); sunDisc(m[0], m[1], 1.3 * lim, K.t, 1); glint([a0[0], a0[1], a0[2], a0[3]], K.t, .35, hx * .01); const g = along(A, .14); qgem(g[0], g[1], .8, K.t, 1) }
    },
  });
  Object.assign(UHAND2, {
    q5_hands(s, K, A, far, r) { if (far) return; const hx = A[4], hy = A[5], d = dirA(A); for (const k of [-1.3, -.45, .45, 1.3]) { const x = hx + d.ux * r * .85 + d.nx * k * 1.1, y = hy + d.uy * r * .85 + d.ny * k * 1.1; c.save(); c.globalAlpha *= .45; lineC(x, y, x - d.ux * 4 - 1.4, y - d.uy * 4 + .6, ZR.lavaL, 1.2); c.restore(); flameT(x, y, 2 + .6 * Math.sin(K.t * 8 + k * 3), ZR.gold, ZR.lavaL) } },
    q5_hands2(s, K, A, far, r) { if (far) return; sunDisc(A[4], A[5], r * .34, K.t, 0) },
    q5_hands3(s, K, A, far, r) { const hx = A[4], hy = A[5], d = dirA(A); for (const k of [-1.35, -.45, .45, 1.35]) lavaCore(hx + d.ux * r * .62 + d.nx * k * 1.15, hy + d.uy * r * .62 + d.ny * k * 1.15, .75, far ? 0 : K.t, k) },
  });

  /* —— 烬甲·叔戈：鞋 —— */
  Object.assign(UBOOT, {
    /* 烬行布履（布）：灰白麻布履，鞋面缝满乌铁小甲片、甲片缝里压一线烬红余火（一明一暗）；鞋跟拖一截烧焦的旗穗（会飘） */
    q6_feet(s, K, P, far, H) {
      const L = K.lim, fx = P[4], fy = P[5], ca = far ? s.caf : s.ca, t = K.t;
      if (!far) banner2(fx - 2.6 * L, fy - 2.6, 0, 9 * L, 2.4, t + fx * .02);
      H.shaft(.62, .86, 4.8, ca); H.toe(ca, .5);
      for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) { const x = fx - 1.4 * L + i * 1.8 * L + (j ? .9 * L : 0), y = fy - 3.2 + j * 1.3; poly([x - .8 * L, y - .6, x + .8 * L, y - .6, x + .8 * L, y + .5, x - .8 * L, y + .5], far ? SG.ironD : SG.iron, .5) }
      if (!far) { const p = pulse(t, fx * .1); lineC(fx - 2 * L, fy - 2.6, fx + 5.4 * L, fy - 2.6, 'rgba(255,' + (90 + p * 70 | 0) + ',40,.9)', .6); glow(fx + 1.6 * L, fy - 2.6, 4, 'rgba(255,110,50,.9)', .14 * p) }
      lineC(fx - 2.6 * L, fy - .5, fx + 5.8 * L, fy - .5, INK, 2.4); lineC(fx - 2.6 * L, fy - .5, fx + 5.8 * L, fy - .5, SG.iron, 1.2); if (FINE && !far) lineC(fx + 2.8 * L, fy - .5, fx + 5.56 * L, fy - .5, armorGlint, .86);
      if (!far) glint([fx - 2.6 * L, fy - .5, fx + 5.8 * L, fy - .5], t, .3, fx * .01);
    },
    /* 叛营皮靴（皮）：乌黑高靴，靴筒绑一截断戟的月牙刃当护胫（刃口烬红），两道皮带；靴底一圈烧焦的军旗纹 */
    q6_feet2(s, K, P, far, H) {
      const L = K.lim, kx = P[2], ky = P[3], fx = P[4], fy = P[5], ca = far ? s.caf : s.ca, t = K.t;
      H.shaft(.1, .84, 5.4, ca); H.toe(ca, .7);
      crescent(lerp(kx, fx, .42) + 2.4 * L, lerp(ky, fy, .42), 0, 4.2 * L, far ? SG.ironD : SG.ironL, far ? 'rgba(120,40,20,.6)' : SG.ember);
      for (const k of [.3, .58]) { const x = lerp(kx, fx, k), y = lerp(ky, fy, k); lineC(x - 2.8 * L, y, x + 2.8 * L, y + .3, INK, 2.2); lineC(x - 2.8 * L, y, x + 2.8 * L, y + .3, '#4a3a30', 1.1); if (FINE && !far) lineC(x - 1.16 * L, y + .08, x + .92 * L, y + .19, foldLight, .76) }
      poly([fx - 3.2 * L, fy - 1.5, fx + 6.6 * L, fy - 1.7, fx + 7 * L, fy + .6, fx - 3.4 * L, fy + .6], far ? '#3a3632' : SG.ashD, 1); if (!far) { c.beginPath(); for (let i = 0; i <= 8; i++) { const x = fx - 3 * L + i * 1.2 * L, y = fy - .5 + (i % 2 ? -.6 : .4); i ? c.lineTo(x, y) : c.moveTo(x, y) } c.strokeStyle = SG.ember; c.lineWidth = .6; c.stroke() }
      H.ring(.1, 2.9, INK, 3.2); H.ring(.1, 2.85, s.c3, 1.4); if (!far) { const x = lerp(kx, fx, .1); glint([x - 3 * L, lerp(ky, fy, .1) + 1, x + 3 * L, lerp(ky, fy, .1) + 1.3], t, .3, kx * .01) }
    },
    /* 烬甲战靴（板）：乌铁重靴，甲片一层层叠到膝下、每片边上透烬红的光（一明一暗）；膝甲一枚破军的虎头（虎眼烬红）；靴口嵌天倾晶 */
    q6_feet3(s, K, P, far, H) {
      const L = K.lim, kx = P[2], ky = P[3], fx = P[4], fy = P[5], m = far ? s.caf : s.ca, t = K.t;
      H.shaft(0, .8, 5.9, m); H.toe(m, 1.1);
      for (let i = 0; i < 5; i++) { const k = .1 + i * .15, x = lerp(kx, fx, k), y = lerp(ky, fy, k); lineC(x - 3 * L, y, x + 3 * L, y + .3, INK, 2.2); lineC(x - 3 * L, y, x + 3 * L, y + .3, far ? '#7a2a14' : 'rgba(255,' + (80 + pulse(t, i) * 80 | 0) + ',40,1)', .8) }
      if (!far) glow(lerp(kx, fx, .4), lerp(ky, fy, .4), 6, 'rgba(255,100,40,.85)', .12 + .08 * Math.sin(t * 2.6));
      poly([fx - .8 * L, fy - 3.8, fx + 5.2 * L, fy - 3.4, fx + 6.4 * L, fy - 1.4, fx, fy - 1.2], far ? SG.ironD : SG.ironL, 1); if (FINE && !far) poly([fx, fy - 3.1, fx + 3.9 * L, fy - 2.94, fx + 1.8 * L, fy - 1.8], armorGlint, 0);
      tigerFace(kx + .8, ky + .4, 2.9 * L, far);
      if (!far) qgem(lerp(kx, fx, .86) - 2.4 * L, lerp(ky, fy, .86) - .4, .8, t, 0);
    },
  });

  /* —— 兵主·蚩尤：头 —— */
  Object.assign(UHEAD, {
    /* 兵主迷雾冠（布）：青铜额箍立一对短牛角；额前垂一层半透明的血红雾纱（遮到眉下）、鼻梁以下再蒙一层，只露一双眼；纱上绣五兵纹；脑后一缕缕血雾往外飘 */
    q7_head(s, t, B, r) {
      const hx = X(0), hy = Y(0); redMist(X(-.9), Y(-.6), r * .5, t, 0);
      for (const [dx, dir] of [[-.42, -1], [.42, 1]]) oxHorn(X(dx), Y(-1.02), dir, r * .62, r * .14, s.c4, CY.wj, .9);
      c.save(); c.globalAlpha *= .5; S('M-.98 -.62Q0 -.96 1.06 -.58L1.1 -.42Q.4 -.56 -.3 -.48Q-.8 -.46 -.98 -.4Z', CY.blood, 0); c.restore();
      for (let i = 0; i < 7; i++) { const u = -.6 + i * .27, sw = Math.sin(t * 2 + i) * .02; TI('M' + u + ' -.62L' + (u + sw) + ' -.44', 'rgba(255,90,90,.55)', .6) }
      TI('M-1.02 -.62Q0 -.98 1.06 -.6', INK, 3.4); TI('M-1.02 -.62Q0 -.98 1.06 -.6', s.c1, 2.2); TI('M-1.02 -.66Q0 -1.02 1.06 -.64', s.c4, .6);
      const V = 'M-.72 .3Q.2 .46 1.02 .26C1 .7 .52 1.08 .08 1.08C-.42 1.08 -.74 .8 -.72 .3Z'; S(V, s.c3, 1.1); inside(V, () => { if (FINE) veilLight(); c.strokeStyle = 'rgba(255,200,200,.35)'; c.lineWidth = 1.1; c.beginPath(); c.arc(X(.3), Y(.96), KX * .5, PI * 1.25, PI * 1.6); c.stroke() }); wuBing(X(.2), Y(.74), r * .055, '#e8c890', .7); TI('M-.72 .3Q.2 .46 1.02 .26', s.c4, .9);
      qgem(X(.16), Y(-.8), 1.05, t);
    },
    /* 铜头盔（皮）：乌金皮盔外包一层青铜，额前铸一块方正的「铜头」（四颗铆钉、一道流光）；两侧一对往外往上弯的牛角，角根缠血红皮绳 */
    q7_head2(s, t, B, r) {
      oxHorn(X(-.7), Y(-1.02), -1, r * .95, r * .2, CY.brzL, '#f4e8c8', 1);
      S(CAP, s.c1, 1.3); inside(CAP, () => { if (FINE) capLight(); else dark(-1.3, -1.4, .62, 2, .22); c.fillStyle = 'rgba(154,122,58,.55)'; for (let j = 0; j < 2; j++) for (let i = -3; i < 3; i++) { c.beginPath(); c.rect(X(i * .36 + (j % 2 ? .18 : 0)), Y(-1.24 + j * .3), KX * .32, KY * .26); c.fill() } });
      S('M-1.05 -.12L-.58 -.38 -.54 .56 -.8 .7 -.98 .4Z', CY.brzD, 1.1); if (FINE) cheekLight();
      const F_ = 'M-.2 -1.22L.86 -1.1L.96 -.5L-.14 -.56Z'; S(F_, s.c3, 1.2); inside(F_, () => {
        if (FINE) {
          S('M-.21 -.91L.64 -.7 1 -.74 1 -.4 -.24 -.49Z', seamShade, 0);
          S('M-.09 -1.31L.36 -1.19 .65 -.75 .29 -.86Z', armorGlint, 0);
        } else lite(-.2, -1.3, .4, .9, .25)
      }); for (const [u, v] of [[-.08, -1.08], [.76, -1], [-.04, -.66], [.84, -.6]]) dot(u, v, .55, CY.brzL, .3); glint([X(-.2), Y(-1.22), X(.86), Y(-1.1)], t, .3, .1);
      TI('M-1.02 -.5Q0 -.86 1.02 -.44', s.c3, 1.6);
      oxHorn(X(.42), Y(-1.12), 1, r * .9, r * .19, CY.brzL, '#f4e8c8', 1); for (const [u, v] of [[.42, -1.12], [-.7, -1.02]]) { for (let i = 0; i < 3; i++) lineC(X(u) - r * .12, Y(v) - r * .04 + i * r * .07, X(u) + r * .12, Y(v) + i * r * .07, s.c4, .9) }
      qgem(X(-.62), Y(-.2), 1, t);
    },
    /* 铁额兽盔（板）：整块青铜铸的兽面重盔——铜头铁额，眉沿铸成一张兽面（两只血红的眼、一道透血光的口缝、一排獠牙）；一对巨大的牛角往后弯；盔顶插五片小兵刃当冠（戈矛戟斧钺）；脑后一缕缕血雾 */
    q7_head3(s, t, B, r) {
      redMist(X(-1), Y(-.9), r * .6, t, .3);
      const cx = X(-.05), cy = Y(-1.2); for (let i = 0; i < 5; i++) { const a = -PI / 2 + (i - 2) * .36, x = cx + Math.cos(a) * r * .1, y = cy + Math.sin(a) * r * .1; c.save(); c.translate(x, y); c.rotate(a + PI / 2); lineC(0, 0, 0, -r * .55, INK, 2); lineC(0, 0, 0, -r * .55, CY.wjL, 1); const h = r * .55; if (i === 0) poly([0, -h, r * .2, -h + r * .06, 0, -h + r * .14], s.c4, .5); else if (i === 1) poly([-r * .08, -h + r * .08, 0, -h - r * .14, r * .08, -h + r * .08], s.c4, .5); else if (i === 2) { poly([-r * .06, -h + r * .05, 0, -h - r * .12, r * .06, -h + r * .05], s.c4, .5); crescent(r * .06, -h + r * .14, 0, r * .1, s.c4, CY.blood) } else if (i === 3) poly([0, -h, r * .2, -h - r * .02, r * .2, -h + r * .2, 0, -h + r * .16], s.c4, .5); else poly([0, -h - r * .02, r * .22, -h + r * .02, r * .2, -h + r * .22, 0, -h + r * .16], s.c4, .5); c.restore() }
      oxHorn(X(-.55), Y(-.95), -1, r * 1.45, r * .26, CY.brzL, '#f4e8c8', -.35);
      const HM = 'M-1.12 .82C-1.48 -1.7 1.42 -1.76 1.18 -.36Q.7 -.56 .1 -.52L-.4 -.46Q-.34 .3 -.5 .86Z'; S(HM, s.c1, 1.3);
      inside(HM, () => { if (FINE) warHelmLight(s); else dark(-1.6, -1.8, .62, 2.8, .28); c.strokeStyle = 'rgba(255,240,200,.35)'; c.lineWidth = 1.5; c.beginPath(); c.arc(X(.04), Y(-.5), KX * .8, PI * 1.24, PI * 1.56); c.stroke(); leiwen(X(-1.1), X(1.1), Y(-1.36), KX * .16, 'rgba(60,40,10,.45)', .6) });
      const BR = 'M-.42 -.46Q.4 -.84 1.26 -.38L1.2 -.18Q.5 -.5 -.36 -.26Z'; S(BR, s.c2, 1.1);
      for (const u of [.18, .74]) { glow(X(u), Y(-.6), r * .35, 'rgba(255,60,60,.9)', .4 + .2 * Math.sin(t * 2.4 + u)); ell(X(u), Y(-.6), r * .1, r * .06, CY.bloodL, 0) }
      const p = .6 + .4 * Math.sin(t * 2.2); TI('M-.3 -.3Q.4 -.5 1.2 -.22', INK, 1.6); TI('M-.3 -.3Q.4 -.5 1.2 -.22', 'rgba(255,' + (40 + p * 60 | 0) + ',50,1)', .9); for (const u of [.05, .4, .75, 1.08]) poly([X(u - .05), Y(-.33 - u * .1), X(u), Y(-.18 - u * .1), X(u + .05), Y(-.33 - u * .1)], '#f4e8c8', .4);
      oxHorn(X(.5), Y(-1.18), 1, r * 1.35, r * .25, CY.brzL, '#f4e8c8', -.3);
      glint([X(-.42), Y(-.46), X(.4), Y(-.84), X(1.26), Y(-.38)], t, .3, .5); qgem(X(-.66), Y(.04), 1.1, t);
    },
  });

  /* —— 共工：胸 —— */
  const ggK = (K, wy) => Math.min(K.sw / 8.4, (wy - K.shY) / 15);
  /* 胸前那根天柱：底在腰前、往西北（身后上方）斜，ph 0 画柱身（在胸甲里面），ph 1 只画露出肩线的断头和迸出来的水 */
  const pillarChest = (K, wy, k, t, ph, w, top, burst) => {
    const bx = X(.05), by = Y(1.02), tx = X(-.62), ty = Y(top), dx = tx - bx, dy = ty - by, l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, nx = -uy, ny = ux, W = w * KX / 2;
    const Q = (s, o) => [bx + ux * l * s + nx * W * o, by + uy * l * s + ny * W * o];
    const col = () => { const a = Q(0, -1), b2 = Q(0, 1), c2 = Q(.94, 1), d2 = Q(.8, .2), e2 = Q(.98, -.3), f2 = Q(.86, -1); c.beginPath(); c.moveTo(a[0], a[1]); for (const p of [b2, c2, d2, e2, f2]) c.lineTo(p[0], p[1]); c.closePath() };
    if (ph === 1) { c.save(); c.beginPath(); c.rect(-200, -400, 400, Y(.06) + 400); c.clip() }
    col(); fs(GG.och, 1.2); c.save(); col(); c.clip(); for (const o of [-.45, 0, .45]) { const p0 = Q(0, o), p1 = Q(1, o); lineC(p0[0], p0[1], p1[0], p1[1], 'rgba(60,20,8,.4)', .8) } { const p0 = Q(0, .6), p1 = Q(1, .6); c.beginPath(); c.moveTo(p0[0], p0[1]); c.lineTo(p1[0], p1[1]); c.lineTo(p1[0] + nx * W, p1[1] + ny * W); c.lineTo(p0[0] + nx * W, p0[1] + ny * W); c.closePath(); c.fillStyle = 'rgba(60,20,8,.3)'; c.fill() } { const p0 = Q(.1, -.7), p1 = Q(.7, -.7); lineC(p0[0], p0[1], p1[0], p1[1], 'rgba(255,220,180,.35)', .8) } c.restore();
    { const p0 = Q(.56, -.2), p1 = Q(.7, .3), p2 = Q(.8, -.1); c.beginPath(); c.moveTo(p0[0], p0[1]); c.lineTo(p1[0], p1[1]); c.lineTo(p2[0], p2[1]); c.strokeStyle = INK; c.lineWidth = 1; c.stroke() }
    for (const s of [.08, .9]) { const p0 = Q(s, -1.12), p1 = Q(s, 1.12); lineC(p0[0], p0[1], p1[0], p1[1], INK, 2.6); lineC(p0[0], p0[1], p1[0], p1[1], GG.ochL, 1.2) }
    if (ph === 1) { c.restore(); const tp = Q(.96, 0); if (burst) waterBurst(tp[0], tp[1] - 1, burst * k, t, 7); glint([Q(.9, -1.12)[0], Q(.9, -1.12)[1], Q(.9, 1.12)[0], Q(.9, 1.12)[1]], t, .35, .3) }
  };
  Object.assign(UCH, {
    /* 怒触水袍（布）：深渊青长袍，领口一道浪白；胸前绣一根折断的赭石天柱（往西北斜、断口迸水）；下摆一层层翻卷的浪从下往上倒灌（USKIRT）；袖口拖蛇尾似的长带（UARM）；肩上一卷大浪头（UPAUL）；腰上嵌天倾晶 */
    q8_chest(s, K, wy, ph) {
      const { sw, shY, hw } = K, k = ggK(K, wy);
      if (ph) { pillarChest(K, wy, k, K.t, 1, .62, -.12, 2.6); ell(hw * .2, wy - .8, 2.4, 2, GG.ochD, 1); qgem(hw * .2, wy - .9, 1, K.t); return }
      box(-1.3, -.3, 2.6, 1.6, s.c1); dark(-1.3, -.3, .62, 1.6, .22); lite(.3, -.3, .26, 1.6, .08);
      for (let i = 0; i < 3; i++) TI('M-1 ' + (.3 + i * .22) + 'Q0 ' + (.24 + i * .22) + ' 1 ' + (.3 + i * .22), 'rgba(184,208,212,.22)', .8);
      pillarChest(K, wy, k, K.t, 0, .62, -.12, 0);
      if (s.E) collarY(s, K, wy, GG.foam, 2); else { c.beginPath(); c.moveTo(-sw * .55, shY + 1.4); c.quadraticCurveTo(0, shY + 4.2, sw * .5, shY + 1.2); c.strokeStyle = INK; c.lineWidth = 3.4; c.stroke(); c.strokeStyle = GG.foam; c.lineWidth = 1.9; c.stroke() }
    },
    /* 共工鳞甲（皮）：深青蛇鳞皮甲（鳞镶浪白边）；腰前一圈浪白的大漩涡，漩涡里斜插一截赭石断柱、柱头往西北顶出肩线；肩上盘一条赤发蛇尾（UPAUL），背后垂另一截（UBACK） */
    q8_chest2(s, K, wy, ph) {
      const { hw } = K, k = ggK(K, wy);
      if (ph) { pillarChest(K, wy, k, K.t, 1, .5, -.32, 2.4); ell(hw * .2, wy - .8, 2.3, 2, GG.ochD, 1); qgem(hw * .2, wy - .9, .95, K.t); return }
      box(-1.3, -.3, 2.6, 1.6, s.c1); dark(-1.3, -.3, .62, 1.6, .22);
      for (let j = 0; j < 5; j++) for (let i = -4; i <= 4; i++) { const u = i * .3 + (j % 2 ? .15 : 0), v = .1 + j * .19; c.beginPath(); c.arc(X(u), Y(v), KX * .16, .15, PI - .15); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = .9; c.stroke(); c.beginPath(); c.arc(X(u), Y(v) + .4, KX * .16, .3, PI - .3); c.strokeStyle = 'rgba(240,246,246,.3)'; c.lineWidth = .5; c.stroke() }
      const x = X(-.25), y = Y(.66); glow(x, y, 8 * k, 'rgba(220,245,250,.9)', .25); ell(x, y, 5.6 * k, 4.4 * k, GG.abyD, 0); for (let i = 0; i < 4; i++) swirlP(x, y, (5.4 - i * 1.2) * k, i % 2 ? GG.foamD : GG.foam, 1.4 - i * .2, K.t * (.8 + i * .3));
      pillarChest(K, wy, k, K.t, 0, .5, -.32, 0);
    },
    /* 不周断柱甲（板）：深渊青重甲，整片胸甲铸成一根折断的赭石天柱——柱身刻棱、两道描边的柱箍、往西北斜，断头顶出肩线、迸出浪白的水；领口浪白护颈；腰下一层浪；两肩各一只撞柱的大蛇首（UPAUL 近肩往前下方撞、UBACK 远肩从脑后昂起）；背后一道洪水披风（UCAPE）。东土穿是札甲 */
    q8_chest3(s, K, wy, ph) {
      const { sw, shY, hw } = K, k = ggK(K, wy);
      if (ph) { c.beginPath(); c.moveTo(-sw * .62, shY + 1.4); c.quadraticCurveTo(0, shY + 4.8, sw * .56, shY + 1.2); c.strokeStyle = INK; c.lineWidth = 3.8; c.stroke(); c.strokeStyle = GG.foam; c.lineWidth = 2.1; c.stroke(); pillarChest(K, wy, k, K.t, 1, .95, -.55, 4.4); ell(hw * .2, wy - .7, 2.6, 2.3, GG.ochD, 1); qgem(hw * .2, wy - .8, 1.05, K.t); return }
      box(-1.3, -.3, 2.6, 1.6, s.c1); dark(-1.3, -.3, .62, 1.6, .26); lite(.28, -.3, .3, 1.6, .1);
      if (s.E) { const y0 = shY + 2.5; c.strokeStyle = 'rgba(0,0,0,.42)'; c.lineWidth = .8; for (let yy = y0; yy < wy; yy += 3.4) { c.beginPath(); c.moveTo(-sw, yy); c.lineTo(sw, yy); c.stroke() } }
      pillarChest(K, wy, k, K.t, 0, .95, -.55, 0);
      waveRows(-sw * 1.1, sw * 1.1, wy - .4, 3 * k, 1, K.t, GG.foam, GG.foamD);
    },
  });
  Object.assign(USKIRT, {
    /* 怒触水袍：下摆一层层翻卷的浪从下往上倒灌（三层，浪白和浅青相间，慢慢往上涌） */
    q8_chest(ch, K, hem, sway, fl, hemY, wy) { const { hw, leg, t } = K; waveRows(-hw * 2.2 + sway, hw * 2.2 + sway, hemY + 1.2, 3.2, 3, t, GG.foam, GG.foamD); c.save(); c.globalAlpha *= .5; waveRows(-hw * 2 + sway, hw * 2 + sway, hemY - leg * .42, 2.2, 1, t + 1, GG.abyL, GG.abyL); c.restore() },
  });
  Object.assign(UARM, {
    /* 怒触水袍：袖口拖一条蛇尾似的长带（深渊青、浪白边、梢上一撮赤发） */
    q8_chest(ch, K, A, far) { const body = K.G.body; if (body !== 'robe' && body !== 'hanfu') return; const hx = A[4], hy = A[5], d = dirA(A), e = ribbonP(hx - d.ux * 1.6, hy - d.uy * 1.6 + 1, 9 * K.lim, 2.2, K.t + (far ? .9 : 0), far ? GG.abyD : GG.aby, far ? null : GG.abyL, far ? 1.3 : 0, .9, Math.atan2(d.uy, d.ux) + .6); if (!far) for (let i = 0; i < 3; i++) lineC(e[0], e[1], e[0] - 1 + i, e[1] + 2.6, GG.hair, .7) },
    q8_chest3(ch, K, A, far) { if (K.G.hands) return; cuffBand(A, .55, 2.9 * K.lim, INK, 3); cuffBand(A, .55, 2.8 * K.lim, GG.foam, 1.6) },
  });
  /* 一只撞柱的大蛇首（ang 嘴朝的方向，s 大小）：鳞镶浪白、眉骨隆起、赭红的眼、张着嘴、獠牙，信子一伸一缩 */
  const ggSnake = (x, y, ang, s, t, far) => { c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s);
    c.beginPath(); c.moveTo(-3.4, -2.2); c.quadraticCurveTo(1.4, -3.6, 5.4, -1.4); c.lineTo(6.4, -.6); c.lineTo(2.6, .2); c.lineTo(5.8, 1.4); c.quadraticCurveTo(1.6, 3, -3.4, 2.1); c.closePath(); fs(far ? GG.abyD : GG.aby, 1.2 / s);
    c.fillStyle = '#2a0a08'; c.beginPath(); c.moveTo(2.6, .1); c.lineTo(6.2, -.5); c.lineTo(5.6, 1.3); c.closePath(); c.fill();
    if (!far) { for (const [a, b] of [[5, -.6], [4.6, 1.2]]) poly([a - .35, b, a, b + (b < 0 ? 1 : -1), a + .35, b], '#f4f0e0', 0); if (frac(t * .5 + x * .03) < .3) { c.beginPath(); c.moveTo(4.2, .4); c.lineTo(7.4, .5); c.lineTo(8, .1); c.moveTo(7.4, .5); c.lineTo(8, .9); c.strokeStyle = GG.hair; c.lineWidth = .5 / s; c.stroke() }
      for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(-2.2 + i * 1.5, -.4, .9, PI * 1.1, PI * 1.9); c.strokeStyle = 'rgba(240,246,246,.5)'; c.lineWidth = .5 / s; c.stroke() }
      c.beginPath(); c.moveTo(-.4, -2.7); c.quadraticCurveTo(1.8, -3.6, 3.6, -2.2); c.strokeStyle = GG.abyL; c.lineWidth = 1 / s; c.stroke(); glow(1.4, -1.6, 2, 'rgba(255,150,80,.9)', .35); ell(1.4, -1.6, .75, .55, GG.ochL, .4 / s); ell(1.5, -1.6, .22, .45, INK, 0); ell(5.6, -1.4, .2, .2, INK, 0) }
    c.restore() };
  Object.assign(UPAUL, {
    /* 怒触水袍：肩上两层往后翻的大浪头（浪白、浅青），浪尖甩出几滴水，压一片深渊青的小肩甲 */
    q8_chest(ch, K, px, py) { const L = K.lim, t = K.t; ell(px + .4, py + .6, 4.8 * L, 3.3 * L, GG.abyL, 1.1); if (FINE) curvedLight(px + .4, py + .6, 4.8 * L, 3.3 * L, ch.mat === 'plate'); c.beginPath(); c.ellipse(px + .4, py + .6, 4.8 * L - 1, 3.3 * L - 1, 0, .2, PI - .2); c.strokeStyle = GG.och; c.lineWidth = .9; c.stroke(); for (const [dx, dy, s2, col] of [[2.6, 1.8, 1, GG.foamD], [3.4, .6, .8, GG.foam]]) { c.save(); c.translate(px + dx * L, py + dy * L); c.scale(-1, 1); waveCrest(-1, 0, 9 * L * s2, 5.6 * L * s2, col, GG.foamD, 0); c.restore() } for (let i = 0; i < 3; i++) { const k = frac(t * .7 + i * .33); ell(px - 5 * L - k * 3, py - 4 * L - Math.sin(k * PI) * 3, .55, .7, GG.foam, .4) } },
    /* 共工鳞甲：肩上一片镶浪白边的鳞甲，一条赤发蛇尾斜斜缠过肩头、尾梢往身后甩，梢上一撮赤发会飘 */
    q8_chest2(ch, K, px, py) { const L = K.lim; ell(px, py + .4, 5.2 * L, 3.7 * L, GG.abyL, 1.1); if (FINE) curvedLight(px, py + .4, 5.2 * L, 3.7 * L, ch.mat === 'plate'); c.save(); c.beginPath(); c.ellipse(px, py + .4, 5.2 * L - .6, 3.7 * L - .6, 0, 0, TAU); c.clip(); for (let j = 0; j < 3; j++) for (let i = -2; i <= 2; i++) { c.beginPath(); c.arc(px + i * 2.2 * L + (j % 2 ? 1.1 * L : 0), py - 2.2 * L + j * 1.8 * L, 1.2 * L, .15, PI - .15); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = .8; c.stroke() } c.restore(); c.beginPath(); c.ellipse(px, py + .4, 5.2 * L - 1.1, 3.7 * L - 1.1, 0, .1, PI - .1); c.strokeStyle = GG.foam; c.lineWidth = 1; c.stroke(); taper([px + 4.6 * L, py + 3 * L, px + 1 * L, py - 1.6 * L, px - 4 * L, py - 1 * L, px - 9 * L, py - 6 * L], 2 * L, .4, GG.aby, 1, [.3, .55, .8], GG.foamD); snakeTail(px - 9 * L, py - 6 * L, px - 13 * L, py - 9 * L, -1 * L, .9 * L, K.t, PI * 1.15, 0) },
    /* 不周断柱甲：近肩两层描浪白的重肩甲，肩前探出一只撞柱的大蛇首、往前下方顶（不挡脸） */
    q8_chest3(ch, K, px, py) {
      const L = K.lim;
      taper([px - 2 * L, py - 1, px + 1 * L, py + 1.6 * L, px + 3.6 * L, py + 3.4 * L, px + 5.6 * L, py + 5.6 * L], 3 * L, 2.2 * L, GG.aby, 1.1, [.35, .65], GG.foamD);
      ell(px + .6, py + 3.4, 5.4 * L, 3.3 * L, ch.c2, 1.1); c.beginPath(); c.ellipse(px + .6, py + 3.4, 5.4 * L - 1.1, 3.3 * L - 1, 0, .1, PI - .1); c.strokeStyle = GG.foam; c.lineWidth = .9; c.stroke();
      ell(px, py + .4, 6.6 * L, 4.6 * L, ch.c1, 1.3); if (FINE) curvedLight(px, py + .4, 6.6 * L, 4.6 * L, ch.mat === 'plate'); c.beginPath(); c.ellipse(px, py + .4, 6.6 * L - 1.2, 4.6 * L - 1.2, 0, PI, TAU); c.strokeStyle = GG.foam; c.lineWidth = 1.3; c.stroke();
      for (let i = -2; i <= 2; i++) { c.beginPath(); c.arc(px + i * 2.2 * L, py - .4, 1.3 * L, .2, PI - .2); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = .8; c.stroke() }
      ggSnake(px + 5 * L, py + 5 * L, .38 + Math.sin(K.t * 1.6) * .04, 1.3 * L, K.t, 0);
      glint([px - 5.4 * L, py + .4, px, py - 4.2 * L, px + 5.4 * L, py + .4], K.t, .3, .6);
    },
  });
  Object.assign(UBACK, {
    /* 共工鳞甲：背后垂另一截赤发蛇尾，一摆一摆 */
    q8_chest2(ch, K) { const { sw, shY, hipY, lim } = K; snakeTail(-sw * .6, shY + 2, -sw - 7 * lim, hipY + 9 * lim, -3 * lim, 2.2 * lim, K.t + 1, PI * .6, 0) },
    /* 怒触水袍：断柱迸出来的水在脑后冲起一道浪柱 */
    q8_chest(ch, K) { const { sw, shY, lim, t } = K; waterBurst(-sw * .9, shY - 2, 4.4 * lim, t, 5) },
    /* 不周断柱甲：远肩那只蛇首从脑后昂起（粗蛇颈一节节鳞、镶浪白），张口朝前上方；脑后断柱迸出的水冲起一道浪柱 */
    q8_chest3(ch, K) { const { sw, shY, lim, t } = K, L = lim, bx = -sw * .8, by = shY + 1.6, sw2 = Math.sin(t * 1.8) * .06; waterBurst(-sw * 1.05, shY - 4, 6 * L, t + .4, 7); taper([bx, by, bx - 4 * L, by - 4 * L, bx - 7.4 * L, by - 9 * L, bx - 6 * L, by - 14 * L], 3.2 * L, 2.2 * L, GG.abyD, 1.1, [.3, .55, .8], GG.foamD); ggSnake(bx - 6.2 * L, by - 14.6 * L, -1.15 + sw2, 1.3 * L, t, 0) },
  });
  const floodCape = (ch, K, len) => {
    const { t, mv, flut, sw, hw, hipY, shY } = K, w = Math.sin(t * 2.4) * 1.7 + mv * 3.2 + flut * 2.6;
    const Ax = -hw * .1 - w * .3, Ay = lerp(hipY + 4, -2.2, len) - flut * 2, Bx = -hw - 6 - 4 * len - w * (1.2 + .6 * len), By = lerp(hipY + 3, -1.2, len) - flut * 4 * len, Mx = (Ax + Bx) / 2, My = Math.max(Ay, By) + 1.8;
    const path = () => { c.beginPath(); c.moveTo(-sw * .82, shY + 1); c.lineTo(sw * .32, shY + 1); c.quadraticCurveTo(hw * .3, lerp(shY, hipY, .6), Ax, Ay); c.quadraticCurveTo(Mx, My, Bx, By); c.quadraticCurveTo(-sw - 6 - w * .7, lerp(shY + 8, hipY, len), -sw * .82, shY + 1); c.closePath() };
    path(); fs(GG.aby, 1.3); c.save(); path(); c.clip();
    if (FINE) capeLight(sw, shY, Bx, By, w);
    c.fillStyle = GG.abyD; c.beginPath(); c.moveTo(-sw * .82, shY + 1); c.quadraticCurveTo(-sw - 6 - w * .7, lerp(shY + 8, hipY, len), Bx, By); c.lineTo(Bx + 3, By - 1); c.quadraticCurveTo(-sw - 4 - w * .65, lerp(shY + 9, hipY, len), -sw * .7, shY + 2.6); c.closePath(); c.fill();
    for (let j = 0; j < 3; j++) { const k = .3 + j * .22; c.beginPath(); c.moveTo(lerp(-sw * .6, sw * .1, k), shY + 4 + j * 2); c.quadraticCurveTo(lerp(-sw - 3 - w, -hw, k), lerp(shY + 12, hipY + 5, len), lerp(Bx, Ax, k), lerp(By, Ay, k) - 3); c.strokeStyle = j % 2 ? 'rgba(184,208,212,.35)' : 'rgba(0,0,0,.25)'; c.lineWidth = 1; c.stroke() }
    for (let i = 0; i < 6; i++) { const k = i / 6, a = 1 - k, x = a * a * Ax + 2 * a * k * Mx + k * k * Bx, y = a * a * Ay + 2 * a * k * My + k * k * By, off = Math.sin(t * 2 + i) * .6; c.save(); c.translate(x + off, y + 1); c.scale(-1, 1); waveCrest(-2.4, 0, 6.4, 4.8 + (i % 2) * 1.2, i % 2 ? GG.foamD : GG.foam, GG.foamD, i); c.restore() }
    c.restore(); path(); fs(null, 1.3);
  };      // 洪水披风：深渊青、里子更深，下摆一排翻卷的浪头
  Object.assign(UCAPE, { q8_chest(ch, K) { floodCape(ch, K, .8) }, q8_chest2(ch, K) { floodCape(ch, K, .6) }, q8_chest3(ch, K) { floodCape(ch, K, 1) } });

  /* —— 兵器 —— */
  Object.assign(UWP, {
    /* 赤帝之杖：焦黑杖身一道道裂纹里透赤金的光；杖头一团盘成龙形的火焰（龙身两圈、龙首朝前、鬃是火），龙口衔一颗熔岩橙的火核；金托嵌天倾晶；杖尾燃一簇不灭的火 */
    q5_staff(s, t, g) {
      limb([0, 14, 0, -19], 2.3, ZR.char); if (FINE) heldRod(-18, 14); for (const [y0, y1, ph] of [[10, 4, 0], [1, -6, 1], [-9, -15, 2]]) lavaCrack(0, y0, 0, y1, t, ph, .7);
      flameT(0, 16.4, 3.4 + .6 * Math.sin(t * 7), ZR.lava, ZR.lavaL);
      c.save(); c.translate(0, -20); glow(1, -10, 11 + g * 9, 'rgba(255,150,40,.9)', .3 + g * .4); const sw = Math.sin(t * 2.4) * .6;
      const B = [0, 0, -7 + sw, -4, 6 - sw, -9, -1 + sw, -15]; for (let i = 0; i < 7; i++) { const k = .15 + i * .12, a = 1 - k, x = a * a * a * B[0] + 3 * a * a * k * B[2] + 3 * a * k * k * B[4] + k * k * k * B[6], y = a * a * a * B[1] + 3 * a * a * k * B[3] + 3 * a * k * k * B[5] + k * k * k * B[7]; flameT(x - 2.2, y + .4, 2.6 + .8 * Math.sin(t * 6 + i), ZR.lava, ZR.lavaL) }
      taper(B, 3.2, 1.6, ZR.gold, 1.1, [.25, .45, .65], ZR.goldD, null); c.strokeStyle = ZR.lavaL; c.lineWidth = .7; c.beginPath(); for (let i = 0; i <= 20; i++) { const k = i / 20, a = 1 - k, x = a * a * a * B[0] + 3 * a * a * k * B[2] + 3 * a * k * k * B[4] + k * k * k * B[6] + .8, y = a * a * a * B[1] + 3 * a * a * k * B[3] + 3 * a * k * k * B[5] + k * k * k * B[7]; i ? c.lineTo(x, y) : c.moveTo(x, y) } c.stroke();
      c.save(); c.translate(-1 + sw, -15.4); for (let i = 0; i < 4; i++) flameMane(-1.6 - i * .4, -1.2 + i * .5, -1.1 - i * .25, 4 - i * .5, t, i); c.beginPath(); c.moveTo(-2.4, 1.4); c.quadraticCurveTo(-2.4, -2.4, 1.6, -2.6); c.quadraticCurveTo(4.4, -2.6, 6.4, -1); c.lineTo(3.8, -.2); c.lineTo(6, 1); c.quadraticCurveTo(2.4, 2.6, -2.4, 1.4); c.closePath(); fs(ZR.gold, 1); if (FINE) poly([-1.8,.1, 2,.7, 4.8,.92, 1.2,1.46, -1.8,1],heldShade,0); ell(1.6, -1.4, .55, .45, INK, 0); ell(1.8, -1.5, .2, .2, ZR.lavaL, 0); taper([.4, -2.4, -.6, -4.6, -2.4, -5.6, -3.6, -5.2], .9, .2, ZR.goldL, .7); lavaCore(6.4, .1, 1.7, t, 0); c.restore(); c.restore();
      poly([-3, -19, 3, -19, 2.2, -21.6, -2.2, -21.6], ZR.gold, 1); qgem(0, -20.3, 1.1, t); glint([-3, -19, 3, -19], t, .4, .3);
    },
    /* 断戟改剑：一截断戟磨成的阔剑，剑身一侧留着戟的月牙刃、刃口烬红（一明一暗），断口还看得出原来的戟杆；护手一道乌铁箍嵌天倾晶；配一面乌铁盾，盾面是半面烧焦的军旗（USHD） */
    q6_sword(s, t, g) {
      const bl = () => { c.beginPath(); c.moveTo(-2.8, -3); c.lineTo(-2.8, -26); c.lineTo(-.4, -31); c.lineTo(2.8, -27.4); c.lineTo(2.8, -3); c.closePath() };
      crescent(3, -17, 0, 6.2, s.c1, 'rgba(255,' + (80 + pulse(t) * 80 | 0) + ',40,1)'); glow(7, -17, 6, 'rgba(255,100,40,.85)', .15 + g * .3);
      bl(); fs(s.c1, 1.2); c.save(); bl(); c.clip(); if (FINE) heldCut(2.4,-29,-3.6,1.6); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(0, -32, 3, 30); c.restore(); lineC(2.6, -4, 2.6, -26.6, 'rgba(255,' + (80 + pulse(t, 1) * 80 | 0) + ',40,1)', .9); bl(); fs(null, 1.2); sheen(bl, -3, -31, t, '255,200,160', 2.6);
      poly([-4.6, -3.6, 4.6, -3.6, 3.8, -1.2, -3.8, -1.2], SG.ironD, 1); lineC(-4.4, -2.4, 4.4, -2.4, SG.ember, .6); qgem(0, -2.4, .9, t); limb([0, -1, 0, 4.6], 2, '#3a2a22'); ell(0, 5.8, 1.9, 1.9, SG.ironL, 1);
    },
    /* 兵主铜槌：槌头一颗青铜铸的牛首（两角往前挺、额上铸五兵纹、眼里嵌血红珠子会亮），口里吐一缕血雾；柄上青铜箍、嵌天倾晶；配五兵交叉的乌金盾（USHD） */
    q7_mace(s, t, g) {
      limb([0, 8, 0, -20], 2.2, CY.wj); if (FINE) heldRod(-19, 8); for (const y of [-16, -12.6]) { lineC(-2, y, 2, y + .6, INK, 2.6); lineC(-2, y, 2, y + .6, s.c4, 1.3) }
      c.save(); c.translate(0, -26); redMist(7, 2, 3, t, 0);
      for (const sg of [-1, 1]) oxHorn(sg * 2.6 + 1.6, -4, 1, 9, 1.6, CY.brzL, '#f4e8c8', .55);
      c.beginPath(); c.moveTo(-5, 3); c.quadraticCurveTo(-6.4, -4.4, -1, -5.6); c.quadraticCurveTo(4.6, -6, 7, -2.4); c.lineTo(9.2, .6); c.lineTo(8.4, 3.4); c.lineTo(4, 4.6); c.quadraticCurveTo(-1, 6, -5, 3); c.closePath(); fs(s.c1, 1.3); c.save(); c.clip(); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(-6, 1.4, 16, 6); if (FINE) heldMask(); c.restore(); lineC(-3, -3.2, 3, -4.4, 'rgba(255,240,200,.35)', 1);
      wuBing(1.4, -1.8, .42, CY.brzD, .9);
      for (const x of [3.8]) { glow(x, -1.4, 3 + g * 4, 'rgba(255,60,60,.9)', .4 + g * .4); ell(x, -1.4, 1, .8, CY.blood, .5); ell(x - .2, -1.6, .3, .25, '#ffd0d0', 0) }
      ell(8.6, 1.8, 1, 1.2, CY.brzD, .6); for (const y of [1.2, 2.4]) ell(8.4, y, .25, .25, INK, 0);
      c.restore(); qgem(0, -19, 1.05, t); ell(0, 9.4, 1.8, 1.8, s.c4, .9);
    },
    /* 五兵短刃：一对青铜短刃——主手那把刃形是矛头、副手那把是钺口；柄缠血红绳；刃上走一道流光、一挥冒一缕青雾 */
    q7_dagger(s, t, g, off) {
      const bl = off ? () => { c.beginPath(); c.moveTo(-1.4, -2.4); c.lineTo(-1.4, -9); c.quadraticCurveTo(-4.8, -10, -5, -14.6); c.quadraticCurveTo(0, -17.6, 4.6, -14.4); c.quadraticCurveTo(4.4, -10, 1.4, -9); c.lineTo(1.4, -2.4); c.closePath() } : () => { c.beginPath(); c.moveTo(-1.2, -2.4); c.lineTo(-1.2, -8); c.lineTo(-3, -10); c.lineTo(0, -20); c.lineTo(3, -10); c.lineTo(1.2, -8); c.lineTo(1.2, -2.4); c.closePath() };
      bl(); fs(s.c1, 1.1); c.save(); bl(); c.clip(); if (FINE) heldCut(1.9,-18,-3.6,0); c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(0, -21, 6, 19); lineC(0, -3, 0, off ? -15 : -18, s.c4, .7); c.restore(); bl(); fs(null, 1.1); sheen(bl, -2.4, off ? -17 : -20, t + (off ? .8 : 0), '220,255,230', 2.4);
      c.save(); c.globalAlpha *= .4 + .3 * Math.sin(t * 3 + (off ? 1 : 0)); const k = frac(t * .5 + (off ? .5 : 0)); c.beginPath(); c.ellipse(-2 - k * 4, (off ? -14 : -16) + k * 3, 1.6 + k * 2, 1 + k, -.4, 0, TAU); c.fillStyle = 'rgba(150,220,190,.7)'; c.fill(); c.restore();
      poly([-3, -2.6, 3, -2.6, 2.4, -1, -2.4, -1], s.c2, .8); limb([0, -1, 0, 3.4], 1.9, CY.blood); for (const y of [0, 1.4, 2.8]) lineC(-1, y, 1, y + .6, '#6a0a10', .6); ell(0, 4.4, 1.2, 1.2, s.c4, .7); if (!off) qgem(0, -1.8, .8, t);
    },
    /* 涿野铜弓：青铜铸的弓臂，两头各一只往外弯的牛角；弓背刻五兵纹；握把乌金缠血红绳、嵌天倾晶；弓弦是血红的筋，拉满时弦上起一层薄雾 */
    q7_bow(s, t, d) {
      const h = 23; c.lineCap = 'round'; c.beginPath(); c.moveTo(-1.5, -h); c.quadraticCurveTo(8.4, -9.4, 4, 0); c.quadraticCurveTo(8.4, 9.4, -1.5, h); c.strokeStyle = INK; c.lineWidth = 5.2; c.stroke(); c.strokeStyle = s.c1; c.lineWidth = 3.4; c.stroke(); c.strokeStyle = s.c4; c.lineWidth = .8; c.stroke();
      if (FINE) heldArc(h,8.4,9.4);
      for (const sg of [-1, 1]) oxHorn(-1.5, sg * h, 1, 7, 1.5, CY.brzL, '#f4e8c8', sg * .9);
      for (const sg of [-1, 1]) wuBing(5.4, sg * 9, .38, CY.brzD, .8);
      limb([4, -3.4, 4, 3.4], 3, CY.wj); if (FINE) heldWrap(4,3.4); for (const y of [-2.4, -.8, .8, 2.4]) lineC(2.8, y, 5.2, y + .6, CY.blood, .7); qgem(4.6, 0, 1.1, t);
      bowString(-1.5, h, d, CY.blood, CY.bloodL);
      if (d > .1) { c.save(); c.globalAlpha *= Math.min(1, d * 1.6) * .6; for (let i = 0; i < 3; i++) { const y = (i - 1) * 7; c.beginPath(); c.ellipse(-1.5 - d * 9 * (1 - Math.abs(y) / h) - 1, y, 3, 1.6, 0, 0, TAU); c.fillStyle = 'rgba(230,200,200,.5)'; c.fill() } c.restore() }
      glint([-1.5, -h, 4, -h * .4, 4, 0], t, .3, .1);
    },
  });
  USHD.q6_sword = (s, t) => { ell(0, 0, 8.8, 9.8, SG.iron, 1.3); c.save(); c.beginPath(); c.ellipse(0, 0, 8.8, 9.8, 0, 0, TAU); c.clip(); const fl = Math.sin(t * 2.2) * .5; c.beginPath(); c.moveTo(-6, -6.4); c.lineTo(4.4 + fl, -5.6); c.lineTo(3, -2); c.lineTo(5.2 + fl, .6); c.lineTo(2, 2.4); c.lineTo(3.6, 5); c.lineTo(-.4, 6); c.lineTo(-6, 5.6); c.closePath(); fs(SG.ash, .9); c.beginPath(); c.moveTo(4.4 + fl, -5.6); c.lineTo(3, -2); c.lineTo(5.2 + fl, .6); c.lineTo(2, 2.4); c.lineTo(3.6, 5); c.lineTo(-.4, 6); c.strokeStyle = SG.ember; c.lineWidth = 1; c.stroke(); glow(3, 0, 5, 'rgba(255,100,40,.85)', .25 + .15 * Math.sin(t * 2.6)); c.strokeStyle = '#2a1a14'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(-4, -3.4); c.lineTo(-1, -3.4); c.moveTo(-2.5, -4.4); c.lineTo(-2.5, 3); c.moveTo(-4, 0); c.lineTo(-1, 0); c.moveTo(-4, 2.4); c.lineTo(-.6, 3.2); c.stroke(); lineC(-6, -6.4, -6, 8, '#4a3a2a', 1.4); c.restore(); c.beginPath(); c.ellipse(0, 0, 8, 9, 0, 0, TAU); c.strokeStyle = SG.ironL; c.lineWidth = 1.2; c.stroke(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + .4; ell(Math.cos(a) * 8, Math.sin(a) * 9, .55, .55, SG.ashD, .4) } qgem(0, -7.6, .95, t) };      // 乌铁盾，盾面半面烧焦的军旗（旗边烬红、旗上的字烧去一半）
  USHD.q7_mace = (s, t) => { ell(0, 0, 8.8, 9.8, CY.wj, 1.3); c.beginPath(); c.ellipse(0, 0, 7.4, 8.4, 0, 0, TAU); c.strokeStyle = CY.brz; c.lineWidth = 1.4; c.stroke(); leiwen(-6, 6, -8.4, 1.2, 'rgba(200,168,90,.5)', .5); glow(0, 1, 6, 'rgba(255,60,60,.8)', .2 + .12 * Math.sin(t * 2.4)); wuBing(0, 2.4, 1.2, CY.brzL, 1); ell(0, 2.4, 1.4, 1.4, CY.blood, .7); qgem(0, -6.6, 1, t) };      // 乌金盾，盾心五兵交叉——戈矛戟斧钺
