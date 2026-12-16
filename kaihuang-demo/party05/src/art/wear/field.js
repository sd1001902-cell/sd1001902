  /* ================= 蓝装逐件、高档绿装（帮手「卯」第二轮，2026-12-15） =================
     DECO：在通用画法上面再叠一层（不替换）——蓝装按 id（WEAR_U 写 dk: id），十档以上的绿装按档次（dk 自动是 'gh'）。
     一件的装饰按部位分：head 头、chest 胸（ph 0 胸口、1 外面）、paul 近侧肩、back 身后、arm 手臂、hand 手（拳头上面）、leg 腿、flap 腰下的裙甲、pan 长袍里的下裳、skirt 袍子下摆、boot 鞋、wp 兵器、shd 盾。
     挂进旧流程的地方都是一行 deco(…)（搜「deco(」）。头盔和兵器这种最显眼的，跟紫装一样整件单独画（UHEAD / UWP，u 写 id）。
     蓝装比紫装低一档：没有紫晶，嵌的是一粒青蓝的星骸（bgem）；轮廓小一圈，没有大披风。 */
  const DECO = {};
  const deco = (s, k, ...a) => { const D = s && s.dk && DECO[s.dk]; if (D && D[k]) D[k](...a) };
  const bgem = (x, y, r, far) => { if (!far) glow(x, y, r * 2.6, 'rgba(120,210,255,.85)', .35); poly([x, y - r * 1.35, x + r, y, x, y + r * 1.35, x - r, y], far ? '#4a7aa0' : '#7fd0ff', .6); if (!far) poly([x, y - r * 1.35, x + r * .45, y - r * .35, x, y - r * .1], 'rgba(255,255,255,.8)', 0) };
  const dirP = (x0, y0, x1, y1) => { const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1; return { ux: dx / l, uy: dy / l, nx: -dy / l, ny: dx / l } };

  /* ===== 十档以上的绿装：一档添一样东西 ——十 寒（白毛、霜点）｜十一 玄（银钉）｜十二 雪（白羽）｜十三 幽（青绿鬼火）｜十四 寒星（星晶、星光） ===== */
  const GLv = s => Math.max(1, Math.min(5, (s.gt || 10) - 9));
  const snow = (x, y, w, h, n, sd) => { for (let i = 0; i < n; i++) { const a = Math.sin(i * 12.9 + sd) * 43758.5, b = Math.sin(i * 7.3 + sd * 3.1) * 24634.6; spark(x + (a - Math.floor(a)) * w, y + (b - Math.floor(b)) * h, i % 2 ? .9 : 1.3, i % 3 ? '#f4fbff' : '#bfe8ff') } };
  const wisp = (x, y, h, t) => { const w = Math.sin(t * 4 + x) * .8; glow(x, y - h * .4, h * 1.4, 'rgba(110,240,200,.9)', .35); c.beginPath(); c.moveTo(x - h * .35, y); c.quadraticCurveTo(x - h * .5 + w, y - h * .6, x + w * 1.4, y - h); c.quadraticCurveTo(x + h * .25, y - h * .5, x + h * .35, y); c.closePath(); fs('#7ae8d0', .6); c.beginPath(); c.moveTo(x - h * .14, y); c.quadraticCurveTo(x - h * .15 + w * .5, y - h * .4, x + w, y - h * .66); c.quadraticCurveTo(x + h * .1, y - h * .3, x + h * .14, y); c.closePath(); c.fillStyle = '#e8fff6'; c.fill() };
  const star5 = (x, y, r, t) => { glow(x, y, r * 3, 'rgba(200,230,255,.9)', .35 + .2 * Math.sin(t * 2.6 + x)); poly([x, y - r * 1.5, x + r * .4, y - r * .4, x + r * 1.5, y, x + r * .4, y + r * .4, x, y + r * 1.5, x - r * .4, y + r * .4, x - r * 1.5, y, x - r * .4, y - r * .4], '#e8f6ff', .6); ell(x, y, r * .3, r * .3, '#ffffff', 0) };
  DECO.gh = {
    head(s, t, B, r) { const L = GLv(s);
      if (L >= 3) { const a = Math.sin(t * 2.2) * .06; feather(X(-.78), Y(-.78), -1.05 + a, r * 1.25, 2.1, '#f4f6f8', '#bcd4e8') }
      fur(X(-1.02), Y(-.3), X(-.7), Y(-.86), 3, 2.2, '#f2f4f6', -1, -.2, .8);
      if (L >= 2) for (const x of [.08, .38, .68]) dot(x, -.5 - x * .04, .7, '#dfe4ec', .5);
      if (L >= 4) wisp(X(-1.06), Y(-.86), r * .4, t);      /* 鬼火别在脑后，不放头顶（免得像任务标记） */
      if (L >= 5) star5(X(.4), Y(-.82), 1.3, t);
    },
    chest(s, K, wy, ph) { const L = GLv(s);
      if (!ph) { snow(X(-.9), Y(.1), KX * 1.7, KY * .8, 3 + L, s.gt); if (L >= 2) for (const v of [.28, .48, .68]) dot(.12, v, .7, '#dfe4ec', .5); if (L >= 4) { c.beginPath(); c.arc(X(-.42), Y(.5), 2.4, 0, TAU); c.strokeStyle = 'rgba(122,232,208,.8)'; c.lineWidth = .8; c.stroke(); glow(X(-.42), Y(.5), 5, 'rgba(110,240,200,.8)', .3 + .15 * Math.sin(K.t * 2)) } if (L >= 5) star5(X(.12), Y(.36), 1.6, K.t); return }
      const { sw, shY } = K; fur(-sw * .9, shY + 1.4, sw * .7, shY + 1.2, 7, 2.4, '#f2f4f6', 0, 1, .8);
    },
    paul(ch, K, px, py) { const L = GLv(ch), lim = K.lim; fur(px - 4.6 * lim, py + 2.6, px + 4.4 * lim, py + 2.8, 5, 2.4, '#f2f4f6', 0, 1, .8); if (L >= 3) { feather(px - 2.6, py - 1.4, -1.25 + Math.sin(K.t * 2.3) * .05, 7.5 * lim, 1.8, '#f4f6f8', '#bcd4e8') } if (L >= 2) ell(px + 1.6, py - .4, .8, .8, '#dfe4ec', .5); if (L >= 5) star5(px, py - .6, 1.2, K.t) },
    hand(s, K, A, far, r, only) { if (only) return; const L = GLv(s), d = dirA(A), q = along(A, .5), w = 2.8 * K.lim; fur(q[0] - d.nx * w, q[1] - d.ny * w, q[0] + d.nx * w, q[1] + d.ny * w, 4, 2.2, far ? '#c0c6cc' : '#f2f4f6', -d.ux, -d.uy, .8); if (L >= 2 && !far) ell(A[4] - d.ux * .4, A[5] - d.uy * .4, .7, .7, '#dfe4ec', .4); if (L >= 5 && !far) star5(A[4], A[5], .9, K.t) },
    flap(lg, K, wy, len) { const L = GLv(lg), { hw } = K; if (L >= 2) for (const x of [-.6, 0, .6]) ell(hw * x, wy + 2, .7, .7, '#dfe4ec', .5); if (L >= 3) feather(-hw * .95, wy + 1, PI + .55, len * .9, 1.8, '#f4f6f8', '#bcd4e8'); if (L >= 4) wisp(hw * .3, wy + len * .7, 3.4, K.t); if (L >= 5) star5(0, wy + len * .5, 1.2, K.t) },
    pan(lg, K, px, py) { const L = GLv(lg); snow(px(.1, .1), py(.1), px(.9, .1) - px(.1, .1), py(.9) - py(.1), 2 + L, lg.gt); if (L >= 4) wisp(px(.5, .7), py(.7), 3.6, K.t); if (L >= 5) star5(px(.5, .35), py(.35), 1.3, K.t) },
    boot(ft, K, P, far, H) { const L = GLv(ft), kx = P[2], ky = P[3], fx = P[4], fy = P[5], x = lerp(kx, fx, .58), y = lerp(ky, fy, .58); fur(x - 2.8 * K.lim, y, x + 2.8 * K.lim, y, 4, 2.2, far ? '#c0c6cc' : '#f2f4f6', 0, 1, .8); if (L >= 2 && !far) ell(fx + 2 * K.lim, fy - 2.2, .7, .7, '#dfe4ec', .4); if (L >= 5 && !far) star5(x, y + 2.4, .9, K.t) },
    wp(s, t, g, off) { const L = GLv(s); snow(-2.4, -26, 4.8, 18, 2 + L, s.gt + (off ? 3 : 0)); if (L >= 2) { lineC(-2, -2, 2, -1.6, INK, 2.6); lineC(-2, -2, 2, -1.6, '#dfe4ec', 1.3) } if (L >= 3 && !off) { const w = Math.sin(t * 2.6) * .15; feather(0, 3.4, PI + .25 + w, 6, 1.5, '#f4f6f8', '#bcd4e8') } if (L >= 4) wisp(0, -27, 4.4, t); if (L >= 5) { const a = t * 2.2; star5(Math.cos(a) * 5, -20 + Math.sin(a) * 2, 1, t) } },
    shd(s, t) { const L = GLv(s); if (L >= 2) for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + .5; ell(Math.cos(a) * 6.6, Math.sin(a) * 7.4, .6, .6, '#dfe4ec', .4) } if (L >= 5) star5(0, 0, 1.6, t); else snow(-5, -6, 10, 12, 4, 3) },
  };
  /* ===== 十五档以上的绿装（涿鹿之野，30–40 级）：古战场的味道，一档添一样，前面的都留着 ——
     十五 赤缨、铜钉｜十六 铜护心镜｜十七 金云飘带｜十八 背上一面小令旗｜十九 金焰（护心镜也亮起来）。十到十四档那层（霜、银钉、白羽、鬼火、星晶）不再叠。 */
  const ZLv = s => Math.max(1, Math.min(5, (s.gt || 15) - 14));
  const BRZ = '#c8964a', BRZL = '#ecc47a', TAS = '#d8322a', ZG = '#f2c452';
  const tassel = (x, y, ang, l, t, far) => { const w = Math.sin(t * 3 + x * .7) * .12; c.save(); c.translate(x, y); c.rotate(ang + w); c.beginPath(); c.moveTo(-l * .2, 0); c.quadraticCurveTo(-l * .38, l * .62, -l * .14, l); c.lineTo(0, l * .84); c.lineTo(l * .14, l); c.quadraticCurveTo(l * .38, l * .62, l * .2, 0); c.closePath(); fs(far ? dk(TAS, .7) : TAS, .8); if (!far) { c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = .6; c.beginPath(); c.moveTo(-l * .06, l * .25); c.lineTo(-l * .1, l * .86); c.moveTo(l * .08, l * .25); c.lineTo(l * .1, l * .86); c.stroke() } ell(0, 0, l * .2, l * .16, BRZ, .7); c.restore() };      // 一束红缨：一颗铜珠下面一簇红丝（ang = 0 往下垂）
  const stud = (x, y, r, far) => { ell(x, y, r, r, far ? dk(BRZ, .7) : BRZ, .5); if (!far) ell(x - r * .3, y - r * .3, r * .35, r * .35, BRZL, 0) };      // 铜钉
  const mirror = (x, y, r, t, L) => { if (L >= 5) { glow(x, y, r * 3, 'rgba(255,210,110,.9)', .35 + .15 * Math.sin(t * 2.4)); for (let i = 0; i < 8; i++) { const a = i * PI / 4 + t * .3; lineC(x + Math.cos(a) * r * 1.15, y + Math.sin(a) * r * 1.15, x + Math.cos(a) * r * 1.55, y + Math.sin(a) * r * 1.55, ZG, .7) } } ell(x, y, r, r, BRZ, 1); ell(x, y, r * .7, r * .7, L >= 5 ? '#fff0c0' : '#dfe6e4', .6); c.beginPath(); c.arc(x - r * .12, y - r * .12, r * .42, PI * 1.05, PI * 1.6); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = .8; c.stroke(); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; stud(x + Math.cos(a) * r * .86, y + Math.sin(a) * r * .86, r * .13) } };      // 铜护心镜
  const banner = (x, y, h, t, lim, lean) => { const w = Math.sin(t * 2.6) * 1.4, tx = x - lean, ty = y - h; lineC(x, y, tx, ty, INK, 2.6); lineC(x, y, tx, ty, '#6a4424', 1.2); const fy = ty + 1.2; c.beginPath(); c.moveTo(tx, fy); c.quadraticCurveTo(tx - 4.6 * lim, fy + 1.4 + w * .4, tx - 9.6 * lim - w, fy + 3.6 + w * .5); c.lineTo(tx + .6, fy + 8 * lim); c.closePath(); fs(TAS, .9); c.beginPath(); c.moveTo(tx - .3, fy + 1.2); c.lineTo(tx - 6.4 * lim - w * .6, fy + 3.7 + w * .3); c.lineTo(tx + .2, fy + 6.2 * lim); c.strokeStyle = ZG; c.lineWidth = .8; c.stroke(); ell(tx, ty - 1, 1.1, 1.1, ZG, .6) };      // 背上一面小令旗：旗杆往后斜，红三角旗、金边、顶上一颗金珠（斜出去，帽子、头盔挡不住）
  const zflame = (x, y, h, t) => { glow(x, y - h * .4, h * 1.4, 'rgba(255,190,80,.9)', .35 + .15 * Math.sin(t * 5 + x)); flameT(x, y, h * (1 + .08 * Math.sin(t * 7 + x)), '#ffb43a', '#fff0b0') };      // 金焰
  DECO.gz = {
    head(s, t, B, r) { const L = ZLv(s);
      if (L >= 2) for (const x of [-.1, .3, .7]) dot(x, -.52 - x * .04, .62, BRZ, .5);
      tassel(X(-.6), Y(-.92), 2.3, r * .55, t);      /* 红缨别在脑后上方，贴着头，不浮在头顶 */
    },
    chest(s, K, wy, ph) { const L = ZLv(s);
      if (!ph) { for (const v of L >= 2 ? [.22, .76] : [.28, .5, .72]) stud(X(.12), Y(v), 1); if (L >= 2) mirror(X(.12), Y(.48), Math.min(3.2, KX * .36), K.t, L); return }
    },
    paul(ch, K, px, py) { const L = ZLv(ch), lim = K.lim; tassel(px - 2.2 * lim, py + 2.6 * lim, .25, 5.4 * lim, K.t); stud(px + .4, py - .6, 1); if (L >= 2) stud(px + 2.6 * lim, py + .4, .8); if (L >= 5) zflame(px + 1.6, py - 2.4, 3, K.t) },
    back(ch, K) { const L = ZLv(ch), { sw, hw, hipY, shY, t, lim } = K; if (L >= 4) { const hd = K.hd || 12.2, x = -sw * .6, top = shY - 2.1 * hd, lean = hd * .95; banner(x, hipY - 1, hipY - 1 - top, t, lim, lean); if (L >= 5) zflame(x - lean, top - 1.8, 3.6, t) } if (L >= 3) { ribbonP(-hw * .5, hipY + 1, 13 * lim, 2.6, t, ZG, '#b5802a', 0, .5, -.25); ribbonP(-hw * .3, hipY + 1.6, 10 * lim, 2.2, t, ZG, '#b5802a', 1.4, .62, -.05) } },
    hand(s, K, A, far, r, only) { if (only) return; const L = ZLv(s); cuffBand(A, .42, 2.7 * K.lim, far ? dk(TAS, .7) : TAS, 1.3); if (L >= 2) { const q = along(A, .56); stud(q[0], q[1], .8, far) } },
    flap(lg, K, wy, len) { const L = ZLv(lg), { hw } = K; for (const x of [-.6, -.2, .2, .6]) stud(hw * x, wy + 1.8, .75); if (L >= 3) tassel(hw * .45, wy + 2.4, 0, len * .62, K.t) },
    pan(lg, K, px, py) { const L = ZLv(lg); for (const u of [.2, .5, .8]) stud(px(u, .12), py(.12), .8); if (L >= 3) tassel(px(.5, .14), py(.14), 0, (py(.9) - py(.1)) * .5, K.t) },
    boot(ft, K, P, far, H) { const L = ZLv(ft), kx = P[2], ky = P[3], fx = P[4], fy = P[5], x = lerp(kx, fx, .45), y = lerp(ky, fy, .45); lineC(x - 2.8 * K.lim, y, x + 2.8 * K.lim, y, far ? dk(BRZ, .7) : BRZ, 1.3); if (L >= 2) stud(x, y, .8, far); if (L >= 5 && !far) zflame(fx - 1.2 * K.lim, fy - 1, 2.6, K.t) },
    wp(s, t, g, off) { const L = ZLv(s); tassel(1.2, 1.6, -.35, 6.4, t); if (L >= 2) { lineC(-1.9, 4.2, 1.9, 4.2, INK, 2.6); lineC(-1.9, 4.2, 1.9, 4.2, BRZ, 1.3) } if (L >= 3 && !off) ribbonP(-.6, 1.2, 9, 1.8, t, ZG, '#b5802a', .6, .4, -.6); if (L >= 5) zflame(0, -24, 4.6, t) },
    shd(s, t) { const L = ZLv(s); for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + .4; stud(Math.cos(a) * 6.4, Math.sin(a) * 7.2, .6) } if (L >= 2) mirror(0, 0, 2.8, t, L) },
  };

  /* ===== 蓝装的配色和装饰 ===== */
  const BFX = { fire: '#e0452e', ember: '#ff8a3a', teal: '#2f9a8e', jet: '#2a2630', gold: '#e8b83a', fox: '#7ae8c8', moon: '#f4f0e6', bone: '#e8e0cc', ink: '#1a1614' };
  Object.assign(WEAR_U, {
    /* 凶水泽 · 毕方（独足火鸟：青羽红斑、一只脚） */
    e1_hands: { dk: 'e1_hands', pal: ['#2f9a8e', '#1e6a62', '#e0452e', '#ffb040'] }, e1_feet: { dk: 'e1_feet', pal: ['#2a7a70', '#1a524c', '#e0452e', '#3a2a20'] }, e1_legs: { dk: 'e1_legs', pal: ['#4a4440', '#2c2826', '#ff8a3a', '#e0452e'] },
    e1_feet2: { dk: 'e1_feet2', pal: ['#3a3230', '#241e1c', '#e8642e', '#2f9a8e'] }, e1_hands2: { dk: 'e1_hands2', pal: ['#2f8a80', '#1e5c56', '#e0452e', '#f2c452'] }, e1_feet3: { dk: 'e1_feet3', pal: ['#5a5450', '#38322e', '#ff7a2a', '#e0452e'] },
    /* 凶水泽 · 钦䲹与鼓（黑羽黄斑的大鹗） */
    e2_legs: { dk: 'e2_legs', pal: ['#2a2630', '#18161c', '#e8b83a', '#e8b83a'] }, e2_chest: { dk: 'e2_chest', pal: ['#2e2a30', '#1a181c', '#e8b83a', '#c88a2a'] }, e2_hands: { dk: 'e2_hands', pal: ['#4a4650', '#2e2c34', '#e8b83a', '#f4e4a0'] },
    e2_chest2: { dk: 'e2_chest2', pal: ['#2a2630', '#18161c', '#e8b83a', '#e8b83a'] }, e2_legs2: { dk: 'e2_legs2', pal: ['#3a3036', '#221c20', '#e8b83a', '#c83a2a'] }, e2_chest3: { dk: 'e2_chest3', pal: ['#5a5866', '#3a3844', '#e8b83a', '#2a2630'] },
    /* 黑水玄宫 · 蛊雕、九尾狐、窫窳 */
    x1_head: { u: 'x1_head', pal: ['#4a3628', '#2e2018', '#f2c452', '#8a6a4a'] }, x1_feet: { dk: 'x1_feet', pal: ['#1e3a40', '#12262a', '#d8ccb0', '#3a2a20'] }, x1_hands: { dk: 'x1_hands', pal: ['#5a5a60', '#3a3a40', '#c08a40', '#1e1a1c'] },
    x2_chest: { dk: 'x2_chest', pal: ['#3a8a8a', '#26605e', '#f4f0e6', '#7ae8c8'] }, x2_legs: { dk: 'x2_legs', pal: ['#8a3a26', '#5c2418', '#7ae8c8', '#f4f0e6'] }, x2_chest2: { dk: 'x2_chest2', pal: ['#d4dce4', '#9aa6b4', '#e8442e', '#f4f0e6'] },
    x3_legs: { dk: 'x3_legs', pal: ['#1e4a52', '#123238', '#bfe8f0', '#4a8a7a'] }, x3_head: { u: 'x3_head', pal: ['#c8402a', '#8a2418', '#1a1614', '#f4ecd8'] }, x3_feet: { dk: 'x3_feet', pal: ['#7a6a3a', '#4e4426', '#c8322a', '#b89a5a'] },
    /* 幽都山 · 乌鬣（玄虎：黑底白纹、颈上一圈竖着的黑鬣）——精英任务给的五把兵器 */
    b_y8_staff: { u: 'b_y8_staff', pal: [BFX.bone, '#2a2622', '#f2ece0', '#c8a050'] }, b_y8_bow: { u: 'b_y8_bow', pal: ['#2a2622', '#141210', '#f2ece0', '#c8a050'] }, b_y8_dagger: { u: 'b_y8_dagger', pal: ['#f2ece0', '#2a2622', '#cdbf9e', '#c8a050'] },
    b_y8_sword: { u: 'b_y8_sword', pal: ['#c8ccd2', '#2a2622', '#f2ece0', '#c8a050'] }, b_y8_mace: { u: 'b_y8_mace', pal: ['#2a2622', '#141210', '#f2ece0', '#c8a050'] },
    /* 流波海墟 · 夔（独足苍牛、雷、鼓）、大蟹、鲲 */
    l1_head: { u: 'l1_head', pal: ['#8a8c88', '#5c5e5a', '#c8322a', '#b8864a'] }, l1_chest: { dk: 'l1_chest', pal: ['#1e3038', '#121e24', '#f2c452', '#c8c8c0'] }, l1_hands: { dk: 'l1_hands', pal: ['#5a6068', '#3a4048', '#e8dcc0', '#c8864a'] }, l1_feet: { dk: 'l1_feet', pal: ['#2a5a78', '#1a3a50', '#c8864a', '#c8c8c0'] },
    l2_chest: { dk: 'l2_chest', pal: ['#8a2a22', '#5a1a16', '#f4ecd8', '#d8a050'] }, l2_legs: { dk: 'l2_legs', pal: ['#2a7a7a', '#1a5252', '#f4f8fa', '#bfe8f0'] }, l2_feet: { dk: 'l2_feet', pal: ['#c83a2a', '#8a2418', '#f4c070', '#5a1a16'] }, l2_hands: { dk: 'l2_hands', pal: ['#a8302a', '#6a1e1a', '#f4ecd8', '#5a5a5a'] },
    l3_staff: { u: 'l3_staff', pal: ['#1e3a6a', '#122648', '#7fd0ff', '#f4f4f0'] }, l3_bow: { u: 'l3_bow', pal: ['#dfe8e4', '#9ab4b4', '#5ab8f0', '#f4f4f0'] }, l3_dagger: { u: 'l3_dagger', pal: ['#f0f4f0', '#1a1a1e', '#7fd0ff', '#f4ece0'] },
    l3_sword: { u: 'l3_sword', pal: ['#2a4a58', '#d8e4ec', '#7fd0ff', '#c8b060'] }, l3_mace: { u: 'l3_mace', pal: ['#9a7a3a', '#6a5226', '#4ac0d8', '#c8b080'] },
    l3_head: { u: 'l3_head', pal: ['#1e4a5a', '#12303c', '#d8e4ec', '#f4f4f0'] }, l3_head2: { u: 'l3_head2', pal: ['#6a8090', '#44586a', '#b8c8d4', '#2a3a48'] }, l3_head3: { u: 'l3_head3', pal: ['#1e3a6a', '#122648', '#d8e4ec', '#7fd0ff'] },
  });
  Object.assign(UHM, { x1_head: ['helm', 1.95], x3_head: ['helm', 2.05], l1_head: ['band', 2], l3_head: ['band', 2.25], l3_head2: ['helm', 2.05], l3_head3: ['helm', 2.25] });

  /* —— 凶水泽 · 毕方 —— */
  DECO.e1_hands = { hand(s, K, A, far, r, only) { if (only || far) return; const hx = A[4], hy = A[5]; flameT(hx - .4, hy + .9, 3.4, BFX.ember, '#ffe08a'); cuffBand(A, .5, 2.6 * K.lim, s.c3, 1.4) } };      // 毕方翎手套：青布手套，袖口两根青羽红梢（主题自带），手背绣一团火
  DECO.e1_feet = { boot(ft, K, P, far) { const L = K.lim, fx = P[4], fy = P[5]; for (let i = 0; i < 3; i++) clawP(fx + (4.4 + i * .9) * L, fy - 2 + i * .6, .55 + i * .14, 2.6 * L, far ? '#1a1410' : '#2a2018', .7); if (!far) feather(lerp(P[2], fx, .4) - 2, lerp(P[3], fy, .4), PI + .9, 6, 1.6, BFX.teal, BFX.fire) } };      // 独足皮靴：青皮靴，靴头三只鸟爪，脚腕插一根青羽
  DECO.e1_legs = { leg(lg, K, P, far) { if (far) return; const k = .4, x = lerp(P[0], P[2], k), y = lerp(P[1], P[3], k); c.strokeStyle = BFX.ember; c.lineWidth = .8; c.beginPath(); c.moveTo(x - 1.6, y - 2); c.lineTo(x + .2, y); c.lineTo(x - .8, y + 2); c.stroke(); glow(x, y, 4, 'rgba(255,140,60,.8)', .35) }, flap(lg, K, wy, len) { const { hw } = K; c.strokeStyle = BFX.ember; c.lineWidth = .8; for (const x of [-.55, .1, .65]) { c.beginPath(); c.moveTo(hw * x, wy + 2); c.lineTo(hw * x + 1.2, wy + len * .45); c.lineTo(hw * x - .4, wy + len * .7); c.stroke() } glow(0, wy + len * .5, 8, 'rgba(255,140,60,.8)', .25) } };      // 焚林腿甲：焦黑的板甲，甲面裂开透着余烬
  DECO.e1_feet2 = { boot(ft, K, P, far) { if (far) return; const x = lerp(P[2], P[4], .72), y = lerp(P[3], P[5], .72); for (const [dx, a] of [[-1.2, -.5], [.8, -.1]]) feather(x + dx, y, a + Math.sin(K.t * 3 + dx) * .1, 6, 1.6, '#2a2220', BFX.ember) } };      // 焦羽布鞋：黑褐布鞋，脚腕插两根烧焦的羽毛、梢上还带着火
  DECO.e1_hands2 = { hand(s, K, A, far, r) { const hx = A[4], hy = A[5], d = dirA(A); c.save(); c.translate(hx + d.ux * r * .4, hy + d.uy * r * .4); c.rotate(d.a); poly([-1.2, -2.2, 5.4, -.4, -1.2, 1.4], far ? dk(s.c3, .7) : s.c3, .9); poly([-1, -2, 4.4, -.7, 1.2, -.6], 'rgba(255,240,200,.45)', 0); c.restore() } };      // 啄火护手：拳面一只朱红的鸟喙
  DECO.e1_feet3 = { boot(ft, K, P, far) { const L = K.lim, fx = P[4], fy = P[5]; lineC(fx - 2.6 * L, fy - .6, fx + 6 * L, fy - .6, BFX.ember, 1.6); if (!far) { glow(fx + 1.6 * L, fy - .6, 7, 'rgba(255,120,40,.85)', .45 + .15 * Math.sin(K.t * 5 + fx)); ell(fx + 4.6 * L, fy - 2.4, 1.4 * L, 1.2, BFX.fire, .6) } } };      // 踏烬战靴：鞋底一线烧红的余烬，靴头烧得发红

  /* —— 凶水泽 · 钦䲹与鼓 —— */
  DECO.e2_legs = { pan(lg, K, px, py) { for (const sg of [0, 1]) { const u0 = sg ? .62 : .32; for (let i = 0; i < 3; i++) feather(px(u0, .2 + i * .12), py(.2 + i * .12), PI + (sg ? .35 : -.35), 4.2 - i * .6, 1.3, BFX.gold, null) } }, leg(lg, K, P, far) { if (!far) feather(lerp(P[0], P[2], .5) - 2, lerp(P[1], P[3], .5), PI + .6, 5, 1.4, BFX.gold, null) } };      // 鼓翼长裤：黑裤，两边绣一对黄羽的翅膀
  DECO.e2_chest = { chest(s, K, wy, ph) { if (ph) return; for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) { const x = -.8 + i * .4 + (j % 2) * .2, y = .2 + j * .2; c.beginPath(); c.arc(X(x), Y(y), KX * .16, .2, PI - .2); c.strokeStyle = j % 2 ? 'rgba(232,184,58,.7)' : 'rgba(0,0,0,.4)'; c.lineWidth = .9; c.stroke() } } };      // 钦䲹羽甲：黑皮甲上一层层鳞一样叠的羽，黄羽一排隔一排（肩上的羽是主题自带）
  DECO.e2_hands = { hand(s, K, A, far, r) { const hx = A[4], hy = A[5], d = dirA(A); for (const k of [-1.2, 0, 1.2]) clawP(hx + d.ux * r * .5 + d.nx * k * 1.3, hy + d.uy * r * .5 + d.ny * k * 1.3, d.a + k * .1, 4 * K.lim, far ? dk(BFX.gold, .7) : BFX.gold, .8) } };      // 大鹗爪甲：铁手甲的指尖是三只黄爪
  DECO.e2_chest2 = { chest(s, K, wy, ph) { if (ph) return; for (let i = 0; i < 7; i++) feather(X(-.9 + i * .3), Y(-.05), PI + (i - 3) * .06, KY * (.34 + (i % 2) * .08), 2, i % 2 ? BFX.gold : '#3a3440', i % 2 ? null : BFX.gold) }, paul(ch, K, px, py) { for (const [dx, a, l] of [[-1.6, -2.4, 7], [0, -2, 8], [1.6, -1.7, 6.5]]) feather(px + dx, py, a, l * K.lim, 1.9, l === 8 ? BFX.gold : '#3a3440', l === 8 ? null : BFX.gold) } };      // 钟山羽袍：黑袍，领下一圈黄黑相间的羽披，肩上一簇羽
  DECO.e2_legs2 = { flap(lg, K, wy, len) { const { hw, t } = K; for (let i = 0; i < 4; i++) feather(lerp(-hw * .9, hw * .85, i / 3), wy + .5, PI + (i - 1.5) * .12 + Math.sin(t * 2.4 + i) * .05, len * .8, 1.9, i % 2 ? BFX.gold : '#c83a2a', null) } };      // 鵕羽皮裤：腰下一圈黄红相间的鵕羽
  DECO.e2_chest3 = { chest(s, K, wy, ph) { if (ph) return; const x = X(.1), y = Y(.4); for (const sg of [-1, 1]) for (let i = 0; i < 4; i++) feather(x + sg * 1.2, y, sg * (1.1 + i * .28) - PI * 0, (7 - i * .8) * K.lim, 1.6, i % 2 ? '#c8962a' : BFX.gold, null); ell(x, y, 2, 2.2, '#2a2630', .8); bgem(x, y, 1.2) }, paul(ch, K, px, py) { const lim = K.lim; for (let i = 0; i < 4; i++) feather(px - 3 + i * 1.6, py + 3.4, PI - .5 + i * .3, 5 * lim, 1.6, i % 2 ? BFX.gold : '#3a3440', null) } };      // 崖风胸甲：胸口一只展翅的金鹗，肩甲下沿垂一排羽

  /* —— 黑水玄宫 · 蛊雕 —— */
  DECO.x1_feet = { boot(ft, K, P, far) { const L = K.lim, kx = P[2], ky = P[3], fx = P[4], fy = P[5]; for (let i = 0; i < 4; i++) { const k = .45 + i * .1; clawP(lerp(kx, fx, k) - 2.6 * L, lerp(ky, fy, k), PI + .3, 2.8 * L, far ? '#a89a80' : ft.c3, .7) } } };      // 啼渊皮靴：青黑兽皮靴，靴筒后沿一排雕爪、爪尖朝后
  DECO.x1_hands = { hand(s, K, A, far, r) { const hx = A[4], hy = A[5], d = dirA(A); for (const k of [-1.4, -.5, .5, 1.4]) clawP(hx + d.ux * r * .5 + d.nx * k * 1.2, hy + d.uy * r * .5 + d.ny * k * 1.2, d.a + k * .08, 3.6 * K.lim, far ? '#3a3a40' : '#2a2a30', .75); if (!far) { const m = along(A, .62); ell(m[0], m[1], 2.6 * K.lim, 1.9 * K.lim, s.c3, .8, d.a); for (const k of [-1, 0, 1]) feather(m[0] + d.nx * k * 1.2, m[1] + d.ny * k * 1.2, d.a + PI / 2, 2.6, .9, '#1e1a1c', null); const q = along(A, .3); taper([q[0], q[1], q[0] - d.nx * 2, q[1] - d.ny * 2, q[0] - d.nx * 4 - d.ux * 2, q[1] - d.ny * 4 - d.uy * 2, q[0] - d.nx * 5 - d.ux * 4, q[1] - d.ny * 5 - d.uy * 4], 1, .2, '#e8dcc0', .8) } } };      // 独角雕爪甲：指尖弯钩雕爪，手背一片黑羽纹的铜甲，护腕翘一支短角
  /* —— 黑水玄宫 · 九尾狐 —— */
  const foxfire = (x, y, h, t, far) => { const w = Math.sin(t * 5 + x * .7) * .6; if (!far) glow(x, y - h * .4, h * 1.3, 'rgba(120,240,200,.85)', .3); c.beginPath(); c.moveTo(x - h * .35, y); c.quadraticCurveTo(x - h * .45, y - h * .55, x + w, y - h); c.quadraticCurveTo(x + h * .15, y - h * .45, x + h * .35, y); c.closePath(); fs(far ? '#4aa890' : BFX.fox, .6); c.beginPath(); c.moveTo(x - h * .12, y); c.quadraticCurveTo(x - h * .14, y - h * .3, x + w * .5, y - h * .6); c.quadraticCurveTo(x + h * .06, y - h * .25, x + h * .12, y); c.closePath(); c.fillStyle = '#e8fff6'; c.fill() };
  const foxTail = (x, y, ang, l, w, col, tip, t, ph) => { const sw = Math.sin(t * 2.2 + (ph || 0)) * .12; c.save(); c.translate(x, y); c.rotate(ang + sw); c.beginPath(); c.moveTo(0, -w * .4); c.bezierCurveTo(l * .3, -w * 1.2, l * .75, -w * 1.1, l, -w * .2); c.bezierCurveTo(l * .8, w * .9, l * .35, w * .8, 0, w * .4); c.closePath(); fs(col, 1); c.beginPath(); c.moveTo(l * .7, -w * .95); c.bezierCurveTo(l * .88, -w * .8, l * .98, -w * .5, l, -w * .2); c.bezierCurveTo(l * .9, w * .5, l * .78, w * .55, l * .68, w * .55); c.closePath(); c.fillStyle = tip; c.fill(); c.restore() };
  DECO.x2_chest = {
    chest(s, K, wy, ph) { if (ph) { const { sw, shY } = K; fur(-sw * .9, shY + 1.4, sw * .7, shY + 1.2, 7, 2.6, s.c3, 0, 1, .8); return } T('M-.9 .1Q.1 .3 .9 .1', 'rgba(255,255,255,.18)', 1.2) },
    back(ch, K) { const { hw, hipY, t } = K; for (let i = 2; i >= 0; i--) foxTail(-hw * .55, hipY + .5, PI + .5 + i * .34, 17 - i * 1.4, 2.8, i % 2 ? dk(ch.c3, .9) : ch.c3, BFX.fox, t, i) },
    skirt(ch, K, hem, sway, fl, hemY) { const { hw } = K; for (let i = 0; i < 6; i++) foxfire(lerp(-hw * 1.5, hw * 1.5, i / 5) + sway * .5, hemY - 1, 3.4 + (i % 2), K.t) },
  };      // 青丘狐裘：青绿长袍、月白狐毛领，后摆是四条摇着的狐尾（九尾里看得见的那几条），下摆一圈狐火
  DECO.x2_legs = { leg(lg, K, P, far) { for (const k of [.3, .62]) foxfire(lerp(P[0], P[2], k) - 2.4, lerp(P[1], P[3], k) + 2, 3.6, K.t, far) }, back(lg, K) { const { hw, hipY, t } = K; foxTail(-hw * .7, hipY + 1.5, PI - .5, 12, 3.4, '#c8784a', lg.c4, t, 0) } };      // 九尾皮裤：赤褐皮裤，两腿外侧一溜青绿狐火，腰后垂一截白尖的狐尾
  DECO.x2_chest2 = {
    chest(s, K, wy, ph) { if (ph) return; const x = X(.1), y = Y(.42), k = Math.min(K.sw / 8.6, 1.1); c.save(); c.translate(x, y); c.scale(k, k); poly([-4.6, -3, -2.6, -6, -1, -2.4, 1, -2.4, 2.6, -6, 4.6, -3, 3.4, 1.6, 0, 4.4, -3.4, 1.6], s.c2, .9); for (const sg of [-1, 1]) { c.beginPath(); c.moveTo(sg * .8, -.6); c.quadraticCurveTo(sg * 2, -1.4, sg * 3, -.8); c.strokeStyle = INK; c.lineWidth = 1; c.stroke(); lineC(sg * 3, -.8, sg * 3.6, -1.4, s.c3, 1.1) } ell(0, 3, .8, .6, INK, 0); c.restore() },
    paul(ch, K, px, py) { const L = K.lim; c.save(); c.translate(px, py - .2); c.scale(L, L); poly([-3.4, -.6, -2.6, -3.3, -1.2, -1.3, 1.2, -1.3, 2.6, -3.3, 3.4, -.6, 2.4, 1.6, 0, 2.9, -2.4, 1.6], ch.c2, .9); poly([-2.5, -1, -2.3, -2.4, -1.5, -1.3], '#f0b0a0', 0); poly([2.5, -1, 2.3, -2.4, 1.5, -1.3], '#f0b0a0', 0); for (const sg of [-1, 1]) lineC(sg * .5, -.1, sg * 1.8, -.5, ch.c3, .8); ell(0, 2.1, .5, .4, INK, 0); c.restore() },
    back(ch, K) { const { sw, shY, lim } = K, x = -sw * .9; for (const [dx, k] of [[-2.2, .8], [0, 1]]) { poly([x + dx - 2 * k, shY + 1, x + dx - 1.2 * k, shY - 7 * k * lim, x + dx + 2 * k, shY + .6], dk(ch.c1, .8), 1); poly([x + dx - 1 * k, shY, x + dx - .9 * k, shY - 4.6 * k * lim, x + dx + .9 * k, shY], '#c88a80', 0) } },
  };      // 狐面胸甲：银白板甲，胸口錾一张半闭眼的狐脸、眼角一抹朱红，两边肩甲是一对翘起的狐耳
  /* —— 黑水玄宫 · 窫窳 —— */
  DECO.x3_legs = { pan(lg, K, px, py) { for (let i = 0; i < 4; i++) { const u = .15 + i * .23, v = .55 + (i % 2) * .12; c.beginPath(); c.moveTo(px(u - .06, v), py(v)); c.quadraticCurveTo(px(u, v + .12), py(v + .12), px(u + .06, v), py(v)); c.strokeStyle = lg.c3; c.lineWidth = .9; c.stroke(); ell(px(u, v + .2), py(v + .2), .9, 1.2, 'rgba(191,232,240,.8)', .4) } c.save(); c.globalAlpha *= .35 + .15 * Math.sin(K.t * 2); lineC(px(.2, .1), py(.1), px(.3, .9), py(.9), '#ffffff', 1.4); c.restore(); poly([px(.6, .2), py(.2), px(.72, .26), py(.26), px(.66, .38), py(.38), px(.54, .32), py(.32)], lg.c4, .7) }, leg(lg, K, P, far) { if (!far) ell(lerp(P[2], P[4], .5), lerp(P[3], P[5], .5), 1, 1.4, 'rgba(191,232,240,.8)', .4) } };      // 弱水长裤：深青泛水光，裤脚一圈往下坠的水纹和水珠，一片龙鳞
  DECO.x3_feet = { boot(ft, K, P, far) { const L = K.lim, kx = P[2], ky = P[3], fx = P[4], fy = P[5], x = lerp(kx, fx, .5) - 2.8 * L, y = lerp(ky, fy, .5); ell(fx + 4.2 * L, fy - 2.4, 2.6 * L, 1.8, far ? dk(ft.c4, .7) : ft.c4, .8); if (far) return; limb([x + 1.2, y - 2, x, y], .6, '#3a2a1a'); c.beginPath(); c.moveTo(x - 1.4, y); c.quadraticCurveTo(x - 1.8, y + 3, x, y + 3.2); c.quadraticCurveTo(x + 1.8, y + 3, x + 1.4, y); c.closePath(); fs('#d8c8a0', .7); poly([x - 1, y - .6, x + 1, y - .6, x + .8, y + .4, x - .8, y + .4], ft.c3, .6); lineC(fx - 2 * L, fy - .8, fx + 5 * L, fy - .8, '#c8322a', .7) } };      // 不死药战靴：青铜包头，靴侧挂一只朱砂封口的小药罐，鞋底刻符

  /* —— 流波海墟 · 夔 —— */
  const zig = (x0, y0, x1, y1, n, amp, col, lw) => { c.beginPath(); for (let i = 0; i <= n; i++) { const k = i / n, x = lerp(x0, x1, k) + (i % 2 ? amp : -amp), y = lerp(y0, y1, k); i ? c.lineTo(x, y) : c.moveTo(x, y) } c.strokeStyle = INK; c.lineWidth = lw + 1.6; c.stroke(); c.strokeStyle = col; c.lineWidth = lw; c.stroke() };
  DECO.l1_chest = { chest(s, K, wy, ph) { if (ph) { const { sw, shY, hw } = K; fur(-sw * .9, shY + 1.2, sw * .7, shY + 1, 7, 2.4, s.c4, 0, 1, .8); ell(hw * .2, wy - .7, 2.2, 1.8, '#c8864a', .8); return } zig(X(-.7), Y(.1), X(-.1), Y(.95), 5, 1.6, s.c3, 1.1); zig(X(.35), Y(.1), X(.85), Y(.8), 4, 1.4, s.c3, 1) } };      // 流波雷纹甲：青黑短甲压着金色折线雷纹，领口一圈灰白兽毛，铜扣皮带
  DECO.l1_hands = { hand(s, K, A, far, r) { const hx = A[4], hy = A[5], d = dirA(A); for (const k of [-1.2, 0, 1.2]) { const x = hx + d.ux * r * .6 + d.nx * k * 1.2, y = hy + d.uy * r * .6 + d.ny * k * 1.2; ell(x, y, 1, .8, far ? '#b8ae98' : s.c3, .6, d.a) } if (far) return; const m = along(A, .5); for (let i = 0; i < 3; i++) cuffBand(A, .3 + i * .06, 2.9 * K.lim, s.c4, .6); spark(m[0] + d.nx * 2.6 + Math.sin(K.t * 9) * .6, m[1] + d.ny * 2.6, 1.2, '#bfe8ff') } };      // 雷骨护手：指节嵌兽骨，护腕缠铜丝、跳一点电火
  DECO.l1_feet = { boot(ft, K, P, far) { const L = K.lim, kx = P[2], ky = P[3], fx = P[4], fy = P[5]; lineC(fx - 2.6 * L, fy - .5, fx + 5.8 * L, fy - .5, ft.c3, 1.4); const x = lerp(kx, fx, .3), y = lerp(ky, fy, .3); fur(x - 2.6 * L, y, x + 2.6 * L, y, 3, 2.6, ft.c4, 0, 1, .8); if (!far) { const bx = lerp(kx, fx, .6), by = lerp(ky, fy, .6); c.beginPath(); c.moveTo(bx - 2, by + 1.4); c.quadraticCurveTo(bx, by, bx + 2, by + 1.4); c.strokeStyle = '#f4f8fa'; c.lineWidth = .8; c.stroke() } } };      // 独足踏浪靴：青布高靴绣浪头，靴底包铜，靴口垂两缕灰白牛毛
  /* —— 流波海墟 · 大蟹 —— */
  const pincer = (x, y, ang, l, col, far) => { c.save(); c.translate(x, y); c.rotate(ang); c.beginPath(); c.moveTo(0, -1.6); c.quadraticCurveTo(l * .5, -l * .45, l, -l * .12); c.lineTo(l * .52, -.2); c.quadraticCurveTo(l * .7, l * .1, l * .82, l * .32); c.quadraticCurveTo(l * .4, l * .34, 0, 1.6); c.closePath(); fs(col, 1); if (!far) { c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = .8; c.beginPath(); c.moveTo(l * .15, -1); c.quadraticCurveTo(l * .5, -l * .32, l * .9, -l * .14); c.stroke(); for (const k of [.3, .5]) lineC(l * k, -l * .1, l * k + .8, l * .1, 'rgba(0,0,0,.35)', .7) } c.restore() };
  const barn = (x, y, r) => { ell(x, y, r, r * .8, '#f4ecd8', .6); ell(x, y - r * .15, r * .4, r * .3, '#5a4a40', 0) };
  DECO.l2_chest = { chest(s, K, wy, ph) { if (ph) return; c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = .9; for (const v of [.35, .62]) { c.beginPath(); c.arc(X(.1), Y(v - .6), KX * (.9 + v), PI * .3, PI * .7); c.stroke() } for (const [x, y, r] of [[-.5, .3, 1.2], [.55, .55, 1], [-.2, .75, .9]]) barn(X(x), Y(y), r); c.fillStyle = '#f4ecd8'; for (let i = 0; i < 9; i++) { const x = X(-1 + i * .25); poly([x - .8, Y(1) - .2, x, Y(1) - 1.6, x + .8, Y(1) - .2], '#3a1a16', 0) } }, paul(ch, K, px, py) { pincer(px - 2.6, py - 1.4, -2.75, 7.5 * K.lim, ch.c1) }, back(ch, K) { const { sw, shY, lim } = K; pincer(-sw * .9, shY + 1, -1.9, 8.5 * lim, dk(ch.c1, .78), 1) } };      // 千里蟹甲：暗红蟹壳胸甲，壳边一圈锯齿，壳面几枚白藤壶，两边肩甲是一对翘起的大螯
  DECO.l2_legs = { pan(lg, K, px, py) { for (let i = 0; i < 5; i++) { const u = .1 + i * .2, v = .78 + (i % 2) * .08; c.beginPath(); c.arc(px(u, v), py(v), 2, PI * 1.1, PI * 1.9); c.strokeStyle = '#f4f8fa'; c.lineWidth = 1; c.stroke() } for (let i = 0; i < 6; i++) { const u = .08 + i * .17; ell(px(u, .95), py(.95) + 1.2, .9, .9, 'rgba(200,240,250,.85)', .5) } }, leg(lg, K, P, far) { if (!far) ell(lerp(P[2], P[4], .7), lerp(P[3], P[5], .7), .9, .9, 'rgba(200,240,250,.85)', .5) } };      // 潮沫长裙：海青长裙，下摆一圈翻卷的白浪、缀一颗颗透明琉璃珠
  DECO.l2_feet = { boot(ft, K, P, far) { const L = K.lim, kx = P[2], ky = P[3], fx = P[4], fy = P[5]; for (let i = 0; i < 3; i++) { const x = lerp(kx, fx, .55 + i * .12) - 2.6 * L, y = lerp(ky, fy, .55 + i * .12); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - 2.6, y + .4, x - 3, y + 2.4); c.strokeStyle = INK; c.lineWidth = 2.4; c.stroke(); c.strokeStyle = far ? dk(ft.c1, .7) : ft.c3; c.lineWidth = 1.1; c.stroke() } if (!far) pincer(fx + 5.4 * L, fy - 2.6, -.5, 3.4 * L, ft.c1, 1) } };      // 横行皮靴：朱红短靴，两侧三片蟹腿似的弯甲，靴尖翘成一只小钳子
  DECO.l2_hands = { hand(s, K, A, far, r) { const hx = A[4], hy = A[5], d = dirA(A); pincer(hx - d.ux * .6, hy - d.uy * .6, d.a, 7.2 * K.lim, far ? dk(s.c1, .75) : s.c1, far); if (!far) for (const k of [.4, .6]) cuffBand(A, k, 2.7 * K.lim, 'rgba(0,0,0,.35)', .7) } };      // 巨螯手甲：手套做成半只蟹螯，虎口一道锯齿，小臂一圈圈壳纹

  /* ===== 单独整件画的头盔 ===== */
  Object.assign(UHEAD, {
    /* 蛊雕翎帽（布）：黑褐翎羽一片片编的软帽，额前竖一支弯弯的短角、角尖包金，帽檐后头垂两根长翎 */
    x1_head(s, t, B, r) {
      for (const [dy, l, ph] of [[.1, 1.35, 1.2], [-.15, 1.55, 0]]) feather(X(-.86), Y(dy - .3), PI + .55 + Math.sin(t * 2.2 + ph) * .08, r * l, 2.2, ph ? s.c2 : s.c1, '#e8dcc0');
      S(CAP, s.c1, 1.3); inside(CAP, () => { if (FINE) capLight(); else dark(-1.3, -1.4, .62, 2, .18); for (let j = 0; j < 3; j++) for (let i = -3; i < 4; i++) { c.beginPath(); c.arc(X(i * .32 + (j % 2 ? .16 : 0)), Y(-1.18 + j * .24), KX * .16, .1, PI - .1); c.strokeStyle = j % 2 ? 'rgba(232,220,192,.35)' : 'rgba(0,0,0,.4)'; c.lineWidth = .8; c.stroke() } });
      S('M-1.05 -.12L-.58 -.38 -.54 .56 -.8 .7 -.98 .4Z', sh(s.c1, .86), 1.1); if (FINE) cheekLight(); TI('M-1.02 -.5Q0 -.86 1.02 -.44', s.c4, 1.4);
      taper([X(.34), Y(-.86), X(.42), Y(-1.3), X(.24), Y(-1.62), X(-.02), Y(-1.78)], r * .13, .3, '#e8dcc0', 1, [.4], 'rgba(0,0,0,.3)', s.c3); bgem(X(.36), Y(-.8), 1.1);
    },
    /* 窫窳龙首盔（皮）：朱红硬皮盔做成龙首——前沿是龙的上颚、一排白牙，两侧一只金眼，顶上两根短角、钉一枚骨符，脑后一圈黑鬃，嘴边垂两条白须 */
    x3_head(s, t, B, r) {
      const A = s.c1, w = Math.sin(t * 2.3) * .06;
      fur(X(-1.1), Y(-1.1), X(-.9), Y(.3), 5, 3.2, s.c3, -1, 0, .9);
      for (const [x, a, l] of [[-.5, -.7, .75], [-.05, -.4, .85]]) taper([X(x), Y(-1.1), X(x - .2), Y(-1.5), X(x - .5), Y(-1.7), X(x - .7), Y(-1.7 - l * .3)], r * .12, .3, s.c4, .9, [.5], 'rgba(0,0,0,.3)');
      const D = 'M-1.1 .5C-1.42 -1.7 1.2 -1.76 1.22 -.6L1.4 -.42 .9 -.36 .7 -.18 -.5 -.36 -.54 .6Z';
      S(D, A, 1.3); inside(D, () => { if (FINE) warHelmLight(s); else dark(-1.6, -1.8, .62, 2.6, .22); for (let j = 0; j < 3; j++) for (let i = -3; i < 3; i++) { c.beginPath(); c.arc(X(i * .34 + (j % 2 ? .17 : 0)), Y(-1.2 + j * .24), KX * .16, .2, PI - .2); c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = .7; c.stroke() } });
      for (const x of [.95, 1.12, 1.28]) poly([X(x - .06), Y(-.42), X(x), Y(-.26), X(x + .06), Y(-.42)], s.c4, .5);
      ell(X(.42), Y(-.98), r * .14, r * .1, '#f2c452', .7); ell(X(.44), Y(-.98), r * .04, r * .08, INK, 0);
      poly([X(-.16), Y(-1.42), X(.12), Y(-1.46), X(.1), Y(-1.18), X(-.14), Y(-1.14)], '#e8dcc0', .7); lineC(X(-.04), Y(-1.4), X(.0), Y(-1.2), '#c8322a', .8);
      for (const [dx, ph] of [[0, 0], [.12, 1]]) { c.beginPath(); c.moveTo(X(1.3 - dx), Y(-.36)); c.quadraticCurveTo(X(1.5 - dx) + Math.sin(t * 2.6 + ph), Y(.2), X(1.2 - dx) + Math.sin(t * 2.6 + ph) * 1.6, Y(.8)); c.strokeStyle = INK; c.lineWidth = 2.2; c.stroke(); c.strokeStyle = s.c4; c.lineWidth = 1; c.stroke() }
      bgem(X(-.7), Y(.1), 1);
    },
    /* 夔皮鼓冠（布）：苍灰夔皮蒙的一顶圆冠，冠顶绷得像一面小鼓、朱砂画一圈雷纹，冠沿上下两圈铜钉，脑后斜插一截白骨鼓槌 */
    l1_head(s, t, B, r) {
      limb([X(-1.15), Y(-2.05), X(-.2), Y(-.9)], 1.5, '#e8e0cc'); ell(X(-1.18), Y(-2.1), r * .12, r * .12, '#e8e0cc', .9);
      TI('M-1.02 -.5Q0 -.86 1.02 -.44', s.c2, 1.8);
      const sideP = 'M-.86 -.62L-.8 -1.5Q0 -1.66 .78 -1.5L.86 -.6Q0 -.8 -.86 -.62Z'; S(sideP, s.c1, 1.2); inside(sideP, () => { if (FINE) tallHatLight(); else dark(-1, -1.7, .5, 1.2, .2); lite(.3, -1.7, .2, 1.2, .14) });
      c.beginPath(); c.ellipse(X(-.01), Y(-1.5), KX * .8, KX * .2, 0, 0, TAU); fs('#d8d2c2', 1.1); swirlP(X(-.01), Y(-1.5), KX * .32, s.c3, 1, t * .3);
      for (let i = 0; i < 6; i++) { const u = -.7 + i * .28; ell(X(u), Y(-.72 - (1 - Math.abs(u)) * .06), .7, .7, s.c4, .4); ell(X(u), Y(-1.42 + Math.abs(u) * .02), .6, .6, s.c4, .4) }
      bgem(X(.02), Y(-1.08), 1.05);
    },
    /* 归墟水冠（布）：深青的高冠，冠身一圈往里卷的银色漩涡纹，冠顶起伏像浪，冠前垂一串细细的珍珠帘子 */
    l3_head(s, t, B, r) {
      const G_ = 'M-.86 -.56L-.78 -1.86Q-.5 -2.02 -.3 -1.86Q-.05 -2.1 .2 -1.88Q.48 -2.04 .74 -1.86L.86 -.56Q0 -.76 -.86 -.56Z';
      S(G_, s.c1, 1.2); inside(G_, () => { if (FINE) tallHatLight(); else dark(-1, -2.2, .5, 2, .2); swirlP(X(-.2), Y(-1.24), KX * .36, s.c3, 1.1, t * .4); swirlP(X(.44), Y(-1.36), KX * .2, s.c3, .8, -t * .3) });
      TI('M-.86 -.56Q0 -.76 .86 -.56', s.c3, 1.3);
      for (let i = 0; i < 5; i++) { const x = .05 + i * .19, sw_ = Math.sin(t * 2 + i) * .02; for (let j = 0; j < 2; j++) ell(X(x + sw_ * j), Y(-.5 + j * .11), r * .05, r * .05, s.c4, .4) }
      bgem(X(.02), Y(-1.7), 1.1);
    },
    /* 鲲鳞皮盔（皮）：一片片青灰大鳞叠成的皮盔，盔顶立一道背鳍似的硬鬃，两颊各贴一片圆圆的鳃甲 */
    l3_head2(s, t, B, r) {
      const fin = 'M-.9 -1.04Q-.6 -1.9 .5 -1.62L.3 -1.2Z'; S(fin, s.c3, 1.1); inside(fin, () => { for (const k of [.25, .5, .75]) T('M' + (-.9 + k * 1.3) + ' ' + (-1.1 - k * .1) + 'L' + (-.85 + k * 1.2) + ' ' + (-1.5 - k * .2 + (k > .6 ? .2 : 0)), 'rgba(0,0,0,.3)', .7) });
      S(CAP, s.c1, 1.3); inside(CAP, () => { if (FINE) capLight(); else dark(-1.3, -1.4, .62, 2, .2); for (let j = 0; j < 3; j++) for (let i = -3; i < 4; i++) { c.beginPath(); c.arc(X(i * .4 + (j % 2 ? .2 : 0)), Y(-1.2 + j * .26), KX * .22, .15, PI - .15); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = .8; c.stroke(); c.beginPath(); c.arc(X(i * .4 + (j % 2 ? .2 : 0)), Y(-1.24 + j * .26), KX * .16, PI * 1.2, PI * 1.6); c.strokeStyle = 'rgba(255,255,255,.2)'; c.stroke() } });
      TI('M-1.02 -.5Q0 -.86 1.02 -.44', s.c4, 1.5); const GF = 'M-1.02 -.3L-.52 -.34Q-.44 .18 -.62 .66Q-.74 .5 -.84 .58Q-.9 .42 -1.02 .44Z'; S(GF, s.c2, 1); for (const k of [0, .5, 1]) T('M' + (-.56 - k * .02) + ' ' + (-.28 + k * .02) + 'L' + (-.66 - k * .26) + ' ' + (.6 - k * .1), s.c3, .7)
      bgem(X(.38), Y(-.64), 1);
    },
    /* 潮汐重盔（板）：深蓝整铸重盔，面甲盖到鼻子、开一道弯弯的鱼嘴形缝透着青光，盔顶一圈浪花形的银边，脑后拖一截鲲尾似的护颈 */
    l3_head3(s, t, B, r) {
      const w = Math.sin(t * 2.1) * .08; c.save(); c.translate(X(-.95), Y(.4)); c.rotate(.5 + w); poly([0, -2, -r * .6, -r * .5, -r * .3, 0, -r * .62, r * .5, 0, 2], s.c2, 1.1); lineC(-1, -.8, -r * .45, -r * .35, s.c3, .7); c.restore();
      const HM = 'M-1.1 .76C-1.5 -1.66 1.44 -1.74 1.16 -.3Q.8 -.46 .3 -.42L-.3 -.38Q-.4 .1 -.34 .5L-.5 .8Z'; S(HM, s.c1, 1.3);
      inside(HM, () => { if (FINE) warHelmLight(s); else dark(-1.6, -1.8, .64, 2.8, .26); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1.4; c.beginPath(); c.arc(X(.04), Y(-.4), KX * .8, PI * 1.24, PI * 1.56); c.stroke() });
      c.beginPath(); c.moveTo(X(-.3), Y(-.5)); c.quadraticCurveTo(X(.4), Y(-.34), X(1.1), Y(-.44)); c.strokeStyle = INK; c.lineWidth = 2.6; c.stroke(); c.strokeStyle = s.c4; c.lineWidth = 1.2; c.stroke(); glow(X(.5), Y(-.42), 6, 'rgba(120,210,255,.85)', .4 + .15 * Math.sin(t * 2.4));
      c.beginPath(); for (let i = 0; i <= 6; i++) { const a = PI * (1.12 + i * .13), x = Math.cos(a) * 1.18, y = -.36 + Math.sin(a) * 1.18; i ? c.quadraticCurveTo(X(x * 1.08), Y(y * 1.08 - .08), X(x), Y(y)) : c.moveTo(X(x), Y(y)) } c.strokeStyle = INK; c.lineWidth = 2.8; c.stroke(); c.strokeStyle = s.c3; c.lineWidth = 1.4; c.stroke();
      bgem(X(-.62), Y(-.2), 1.05);
    },
  });

  /* ===== 单独整件画的兵器 ===== */
  const stripes = (x0, y0, x1, y1, n, col) => { for (let i = 1; i <= n; i++) { const k = i / (n + 1), x = lerp(x0, x1, k), y = lerp(y0, y1, k); lineC(x - 1.4, y - .5, x + 1.2, y + .6, col, 1) } };
  Object.assign(UWP, {
    /* 乌鬣骨杖：白骨杖身一道道黑纹，杖头一只玄虎的头骨、两颗长牙，颈下一圈黑鬣 */
    b_y8_staff(s, t, g) {
      limb([0, 15, 0, -19], 2.1, s.c1); if (FINE) heldRod(-18, 15); stripes(0, 12, 0, -16, 5, s.c2);
      fur(-3.6, -18.4, 3.6, -18.4, 6, 3.2, s.c2, 0, 1, .9);
      c.save(); c.translate(0, -24); c.rotate(-.12); c.beginPath(); c.moveTo(-5, 1.4); c.quadraticCurveTo(-5.6, -5, 0, -5.4); c.quadraticCurveTo(5.4, -5.2, 6.6, -1); c.lineTo(5.6, 2.2); c.lineTo(-3.4, 3.4); c.closePath(); fs(s.c1, 1.2); if (FINE) heldMask(); ell(-1.2, -1.6, 1.7, 1.4, INK, 0); ell(2.6, -1.4, 1.3, 1.2, INK, 0); poly([-2.6, -4.6, -.4, -5.4, .6, -3.6], s.c2, 0); poly([1.6, -5, 3.6, -4.6, 2.4, -3.2], s.c2, 0); for (const x of [1.6, 4.4]) poly([x - .9, 2, x, 6.6, x + .9, 2], '#fff8e8', .7); glow(-1.2, -1.6, 3 + g * 7, 'rgba(255,210,120,.9)', .45 + g * .4); ell(-1.2, -1.6, .5, .5, '#ffe9a0', 0); c.restore();
    },
    /* 乌鬣筋弓：弓臂黑底白纹（虎纹），一道道缠着筋，握把裹一圈黑鬣 */
    b_y8_bow(s, t, d) {
      const h = 19, k = h / 17.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-1.5, -h); c.quadraticCurveTo(8 * k, -8 * k, 4, 0); c.quadraticCurveTo(8 * k, 8 * k, -1.5, h); c.strokeStyle = INK; c.lineWidth = 4.4; c.stroke(); c.strokeStyle = s.c1; c.lineWidth = 2.6; c.stroke();
      if (FINE) heldArc(h,8*k,8*k);
      for (const sg of [-1, 1]) for (const [x, y] of [[1.6, 15.4], [4.4, 11.6], [6, 7.6]]) lineC(x - 1.2, sg * y - .6 * sg, x + 1.2, sg * y + .6 * sg, s.c3, 1.2);
      fur(4.4, -3.6, 4.4, 3.6, 5, 2.8, s.c2, 1, 0, .9); limb([4, -3, 4, 3], 2.6, s.c2); if (FINE) heldWrap(4,3); lineC(2.8, 0, 5.2, .6, s.c4, 1);
      bowString(-1.5, h, d, 'rgba(232,220,192,.95)', '#f2ece0');
    },
    /* 乌鬣双牙：两颗弯弯的虎牙做刃，牙根一道黑纹，柄上缠一圈黑鬣 */
    b_y8_dagger(s, t, g, off) { c.beginPath(); c.moveTo(-2, -2.4); c.quadraticCurveTo(-3.2, -12, 2.6, -18.5); c.quadraticCurveTo(2.8, -9, 2, -2.4); c.closePath(); fs(s.c1, 1); if (FINE) heldFang(1.4); c.beginPath(); c.moveTo(.6, -3); c.quadraticCurveTo(1.6, -10, 2.4, -17); c.strokeStyle = s.c3; c.lineWidth = 1; c.stroke(); lineC(-2.2, -6, 1.8, -5.2, s.c2, 1.2); lineC(-2.4, -9, 1.8, -8.2, s.c2, 1); fur(-2.8, -2.2, 2.8, -2.2, 4, 2.4, s.c2, 0, -1, .8); limb([0, -1, 0, 3], 1.8, s.c2); lineC(-1, .8, 1, 1.4, s.c3, .8) },
    /* 乌鬣爪刃：直刃，刃背三只倒钩的虎爪，刃面一道道黑纹，护手一圈黑鬣；配一面玄虎皮的圆盾 */
    b_y8_sword(s, t, g) {
      const bl = () => { c.beginPath(); c.moveTo(-2.4, -3); c.lineTo(-2.4, -27); c.lineTo(0, -31); c.lineTo(2.4, -27); c.lineTo(2.4, -3); c.closePath() };
      for (const y of [-12, -18, -24]) { c.beginPath(); c.moveTo(-2.2, y + 2); c.quadraticCurveTo(-6, y, -5, y - 3.4); c.quadraticCurveTo(-4.4, y - .4, -2.2, y - 1.2); c.closePath(); fs(s.c3, .9) }
      bl(); fs(s.c1, 1.1); c.save(); bl(); c.clip(); if (FINE) heldCut(2.56,-28,-3.6,1.7); c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(0, -32, 3, 30); c.restore(); stripes(0, -4, 0, -27, 4, s.c2); bl(); fs(null, 1.1); sheen(bl, -3, -31, t, '255,255,255', 2.6);
      fur(-5.4, -2.6, 5.4, -2.6, 6, 3, s.c2, 0, -1, .9); poly([-5, -3.8, 5, -3.8, 4.2, -1.2, -4.2, -1.2], s.c4, 1); limb([0, -1, 0, 4.6], 2, s.c2); ell(0, 5.8, 1.9, 1.9, s.c4, 1);
    },
    /* 乌鬣首槌：槌头是一只玄虎的头——黑底白纹、圆耳、金眼、龇着牙；配玄虎皮圆盾 */
    b_y8_mace(s, t, g) {
      limb([0, 8, 0, -20], 2.1, '#4a3a2a'); if (FINE) heldRod(-19, 8); lineC(-1.6, -16, 1.6, -15.2, s.c4, 1.3); lineC(-1.6, -12.6, 1.6, -11.8, s.c4, 1.3);
      c.save(); c.translate(0, -25); for (const x of [-4.4, 1.6]) { ell(x, -5.2, 2.2, 2, s.c1, 1); ell(x, -5, 1, .9, '#c88a8a', 0) }
      c.beginPath(); c.moveTo(-6.4, 3); c.quadraticCurveTo(-7.4, -4, -2, -5.4); c.quadraticCurveTo(4, -5.6, 7, -1.6); c.lineTo(9.4, -.6); c.lineTo(9.4, 1.6); c.lineTo(4, 4.6); c.quadraticCurveTo(-2, 6.4, -6.4, 3); c.closePath(); fs(s.c1, 1.2);
      if (FINE) heldMask();
      c.strokeStyle = s.c3; c.lineWidth = 1; for (const [x0, y0, x1, y1] of [[-5, -2.4, -2.6, -1], [-5.4, .6, -2.4, 1.2], [-1, -4.6, .2, -2.4], [2, -4.4, 2.6, -2.4]]) { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke() }
      poly([3, -2.8, 5.6, -1.8, 3.2, -1], '#f2c452', .6); ell(4.2, -1.9, .4, .5, INK, 0); glow(4.2, -1.9, 3 + g * 5, 'rgba(255,210,90,.9)', .4 + g * .5); for (const [x, y, dy] of [[7, 1.6, 2], [8.4, 1.2, 1.6], [6.2, 3.8, -1.6]]) poly([x - .7, y, x, y + dy, x + .7, y], '#fff8e8', .6); c.restore(); ell(0, 9.4, 1.8, 1.8, s.c4, .9);
    },
    /* 北冥鲲鳍杖：深蓝长杖，杖头一片张开的大鳍、一根根鳍骨透着幽蓝的光，杖身缠一串白珠 */
    l3_staff(s, t, g) {
      limb([0, 15, 0, -19], 2.1, s.c1); if (FINE) heldRod(-18, 15); for (let i = 0; i < 7; i++) { const y = 10 - i * 4; ell(Math.sin(i * 1.3) * 1.4, y, 1, 1, s.c4, .5) }
      const w = Math.sin(t * 2) * .06; c.save(); c.translate(0, -20); c.rotate(w); c.beginPath(); c.moveTo(0, 0); for (let i = 0; i <= 6; i++) { const a = -PI / 2 - 1 + i * .34, l = 11 - Math.abs(i - 3) * .8; c.quadraticCurveTo(Math.cos(a - .17) * l * .9, Math.sin(a - .17) * l * .9, Math.cos(a) * l, Math.sin(a) * l) } c.closePath(); fs('rgba(30,70,120,.85)', 1.1); glow(0, -7, 10 + g * 8, 'rgba(120,210,255,.9)', .35 + g * .5);
      if (FINE) { poly([0,-.8,-4.4,-6,-3.3,-7.3],heldIce,0); poly([0,-.8,2.9,-7.9,4.6,-6.9],heldShade,0) }
      for (let i = 0; i <= 6; i++) { const a = -PI / 2 - 1 + i * .34, l = 11 - Math.abs(i - 3) * .8; lineC(0, 0, Math.cos(a) * l, Math.sin(a) * l, s.c3, .9) } c.restore(); ell(0, -20, 1.8, 1.8, s.c4, .8);
    },
    /* 归墟长弓：一根鲲的肋骨弯成的长弓，骨面泛青白光，两头弓梢雕成鱼尾，弦是一缕拧紧的海水 */
    l3_bow(s, t, d) {
      const h = 23, k = h / 17.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-1.5, -h); c.quadraticCurveTo(8 * k, -8 * k, 4, 0); c.quadraticCurveTo(8 * k, 8 * k, -1.5, h); c.strokeStyle = INK; c.lineWidth = 4.8; c.stroke(); c.strokeStyle = s.c1; c.lineWidth = 2.8; c.stroke(); c.strokeStyle = 'rgba(160,220,230,.6)'; c.lineWidth = .9; c.stroke();
      if (FINE) heldArc(h,8*k,8*k);
      for (const sg of [-1, 1]) poly([-1.5, sg * (h - .5), -4.6, sg * (h + 3.6), -1.2, sg * (h + 2), 1.6, sg * (h + 3.8)], s.c2, .9);
      limb([4, -3, 4, 3], 2.8, '#1a2a3a'); if (FINE) heldWrap(4,3); bgem(4.4, 0, 1.1);
      c.beginPath(); c.moveTo(-1.5, -h); c.lineTo(-1.5 - d * 9, 0); c.lineTo(-1.5, h); c.strokeStyle = 'rgba(90,184,240,.45)'; c.lineWidth = 2.6; c.stroke(); bowString(-1.5, h, d, '#bfe8ff', s.c3);
    },
    /* 鲲齿双匕：两枚磨利的鲲牙做的刃、刃口微微发蓝，柄缠黑鲨皮，柄尾拴一颗小白贝 */
    l3_dagger(s, t, g, off) { const bl = () => { c.beginPath(); c.moveTo(-2, -2.4); c.quadraticCurveTo(-2.6, -10, .4, -18); c.quadraticCurveTo(2.6, -10, 2, -2.4); c.closePath() }; bl(); fs(s.c1, 1); c.save(); bl(); c.clip(); if (FINE) heldCut(1.65,-16,-3.6,0.3); lineC(1.6, -3, .8, -17, s.c3, 1.4); c.restore(); bl(); fs(null, 1); sheen(bl, -2.4, -18, t + (off ? .8 : 0), '190,235,255', 2.4); poly([-3.2, -3, 3.2, -3, 2.6, -1.4, -2.6, -1.4], '#c8b080', .8); limb([0, -1, 0, 3], 1.9, s.c2); for (const y of [0, 1.6]) ell(0, y, .4, .4, '#4a4a50', 0); c.beginPath(); c.moveTo(0, 3.8); c.quadraticCurveTo(-2, 5, -1.4, 6.6); c.quadraticCurveTo(0, 7.4, 1.4, 6.6); c.quadraticCurveTo(2, 5, 0, 3.8); c.closePath(); fs(s.c4, .7) },
    /* 分潮之刃：又宽又长的直刀，刀身像被海水一分为二——一半青黑一半银白，护手铸成两道往两边卷开的浪；配一面浪纹圆盾 */
    l3_sword(s, t, g) {
      const bl = () => { c.beginPath(); c.moveTo(-2.8, -3.4); c.lineTo(-2.8, -30); c.lineTo(3.6, -34); c.lineTo(3.2, -3.4); c.closePath() };
      bl(); c.fillStyle = s.c2; c.fill(); c.save(); bl(); c.clip(); if (FINE) heldCut(2.65,-31,-3.6,0); c.beginPath(); c.moveTo(-4, -3); c.lineTo(.2, -3); for (let y = -6; y > -36; y -= 4) c.quadraticCurveTo(1.4, y + 2, .2, y); c.lineTo(-4, -36); c.closePath(); c.fillStyle = s.c1; c.fill(); c.restore(); bl(); fs(null, 1.2); sheen(bl, -3, -34, t, '200,240,255', 3);
      for (const sg of [-1, 1]) { c.beginPath(); c.moveTo(sg * 1, -2.6); c.quadraticCurveTo(sg * 5, -2, sg * 6.6, -5); c.quadraticCurveTo(sg * 7, -7.6, sg * 4.8, -7); c.quadraticCurveTo(sg * 6, -5.2, sg * 4.4, -4.4); c.strokeStyle = INK; c.lineWidth = 3.4; c.lineCap = 'round'; c.stroke(); c.strokeStyle = s.c4; c.lineWidth = 1.8; c.stroke() }
      limb([0, -1.4, 0, 4.6], 2.1, '#1a2a3a'); ell(0, 5.8, 1.9, 1.9, s.c4, 1); bgem(0, -2.4, .9);
    },
    /* 镇海潮槌：青铜槌头铸成一只盘起来的海螺，螺口朝外、螺纹里嵌蓝海玉；槌柄缠一圈粗麻绳 */
    l3_mace(s, t, g) {
      limb([0, 8, 0, -20], 2.2, '#5a4a32'); if (FINE) heldRod(-19, 8); c.strokeStyle = '#c8b080'; c.lineWidth = 1; for (let y = -16; y < -4; y += 1.6) { c.beginPath(); c.moveTo(-1.6, y); c.lineTo(1.6, y + 1); c.stroke() }
      c.save(); c.translate(0, -26); c.rotate(.3); c.beginPath(); c.moveTo(-6, 3); c.quadraticCurveTo(-7, -4, -1, -6); c.quadraticCurveTo(5, -6.6, 8.4, -1); c.quadraticCurveTo(9.6, 3.4, 6.6, 5); c.quadraticCurveTo(2, 6.4, -6, 3); c.closePath(); fs(s.c1, 1.3);
      if (FINE) heldMask();
      swirlP(-1.6, -.6, 4.6, s.c2, 1.2, 0); for (const [x, y] of [[-3.8, -2.4], [.6, -3.6], [1.6, 1.4]]) bgem(x, y, .8); poly([5, -4.6, 9.8, -2.8, 9.4, 3.4, 6, 3.8], '#f0d8b0', 1); ell(7.6, -.2, 1.4, 2.6, '#5a3a2a', 0); glow(7.6, 0, 6 + g * 6, 'rgba(90,200,230,.8)', .25 + g * .4);
      for (const a of [-2.4, -1.6, -.8]) poly([Math.cos(a) * 6 - 1, Math.sin(a) * 6 - .6, Math.cos(a) * 8 - 1, Math.sin(a) * 8 - .6, Math.cos(a + .2) * 6 - 1, Math.sin(a + .2) * 6 - .6], s.c1, .7); c.restore(); ell(0, 9.4, 1.8, 1.8, s.c4, .9);
    },
  });
  /* 盾：乌鬣两把配玄虎皮圆盾，分潮之刃配浪纹圆盾 */
  const tigerShield = (s, t) => { ell(0, 0, 8.6, 9.6, '#2a2622', 1.3); for (const [a, l] of [[-.6, 6], [.4, 6.6], [1.4, 5], [2.6, 6.4], [3.6, 5.6], [4.8, 6]]) { const x = Math.cos(a) * 7.6, y = Math.sin(a) * 8.6; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x * .6 + 1, y * .6, x * (1 - l / 9), y * (1 - l / 9)); c.strokeStyle = '#f2ece0'; c.lineWidth = 1.4; c.stroke() } c.beginPath(); c.ellipse(0, 0, 7.4, 8.4, 0, 0, TAU); c.strokeStyle = s.c4 || '#c8a050'; c.lineWidth = 1.1; c.stroke(); ell(0, 0, 2.2, 2.4, s.c4 || '#c8a050', .8) };
  USHD.b_y8_sword = tigerShield; USHD.b_y8_mace = tigerShield;
  USHD.l3_sword = (s, t) => { ell(0, 0, 8.8, 9.8, '#1e3a4a', 1.3); for (const r of [6.4, 4]) { c.beginPath(); c.ellipse(0, 0, r, r * 1.1, 0, 0, TAU); c.strokeStyle = '#d8e4ec'; c.lineWidth = .9; c.stroke() } for (let i = 0; i < 4; i++) { const y = -6 + i * 4; c.beginPath(); c.moveTo(-5, y); c.quadraticCurveTo(-2.5, y - 2, 0, y); c.quadraticCurveTo(2.5, y + 2, 5, y); c.strokeStyle = 'rgba(191,232,255,.6)'; c.lineWidth = .8; c.stroke() } c.beginPath(); c.ellipse(0, 0, 7.6, 8.6, 0, 0, TAU); c.strokeStyle = '#c8b060'; c.lineWidth = 1.2; c.stroke(); bgem(0, 0, 1.4) };


  /* ================= 涿鹿之野精英、北极天柜（帮手「卯」第三轮，2026-12-15） =================
     涿鹿之野：洪彘（合窳：人面彘身、黄身赤尾）的五把兵器整件单独画，配野猪皮圆盾；戍魁、洪彘、啼虎三件饰品只有图标（33_icon.js）。
     北极天柜（满级最好的蓝装）：一号巴蛇（白皮朱斑、食象——象皮、象骨）、二号龙螭（墨紫、暗铜、骨白角、暗红缝）、三号九凤（深蓝、金、火红、人面鸟）。
     比别的蓝装多一道细金线、多一处会动的东西；还是没有紫晶、没有大披风，比紫装低一档。 */
  const ZH = { tusk: '#f2e6c8', gold: '#d9a514', tail: '#b3392b', goldD: '#7a5a18', muz: '#e9c3a4' };
  const TG = { snow: '#ece6da', snowD: '#bdb4a2', spot: '#c8322a', ivory: '#f2ead6', ochre: '#9a5a2a', chi: '#3e2a4e', chiD: '#24182e', cop: '#7a5a3a', copD: '#4e3624', bone: '#ece4d0', blood: '#8a2420', moon: '#eef0f4', blue: '#1e3a7a', blueD: '#122656', gold: '#f2c452', fire: '#e8502a' };
  Object.assign(WEAR_U, {
    b_z9_staff: { u: 'b_z9_staff', pal: [ZH.tusk, ZH.gold, ZH.tail, ZH.goldD] }, b_z9_bow: { u: 'b_z9_bow', pal: [ZH.tusk, ZH.gold, ZH.tail, ZH.goldD] }, b_z9_dagger: { u: 'b_z9_dagger', pal: [ZH.tusk, ZH.gold, ZH.tail, ZH.goldD] },
    b_z9_sword: { u: 'b_z9_sword', pal: [ZH.tusk, ZH.gold, ZH.tail, ZH.goldD] }, b_z9_mace: { u: 'b_z9_mace', pal: [ZH.tusk, ZH.gold, ZH.tail, ZH.goldD] },
    tg1_chest: { dk: 'tg1_chest', pal: [TG.snow, TG.snowD, TG.spot, '#dfe8e4'] }, tg1_chest2: { dk: 'tg1_chest2', pal: ['#b8b2a8', '#8a847a', TG.spot, TG.ivory] }, tg1_chest3: { dk: 'tg1_chest3', pal: ['#e4e8ec', '#a8b0b8', TG.spot, TG.spot] },
    tg1_feet: { dk: 'tg1_feet', pal: [TG.snow, TG.snowD, TG.spot, '#dfe8e4'] }, tg1_feet2: { dk: 'tg1_feet2', pal: [TG.ochre, '#6a3a1a', TG.ivory, TG.spot] }, tg1_feet3: { dk: 'tg1_feet3', pal: ['#e4e8ec', '#a8b0b8', TG.spot, '#dfe8e4'] },
    tg2_legs: { dk: 'tg2_legs', pal: [TG.chi, TG.chiD, TG.gold, TG.spot] }, tg2_legs2: { dk: 'tg2_legs2', pal: ['#3a2a22', '#221812', TG.blood, '#5a4a40'] }, tg2_legs3: { dk: 'tg2_legs3', pal: [TG.cop, TG.copD, TG.bone, TG.blood] },
    tg2_hands: { dk: 'tg2_hands', pal: [TG.moon, '#c4c8d0', TG.spot, TG.chi] }, tg2_hands2: { dk: 'tg2_hands2', pal: ['#2a2626', '#161414', TG.bone, '#3a3434'] }, tg2_hands3: { dk: 'tg2_hands3', pal: [TG.cop, TG.copD, TG.bone, TG.blood] },
    tg3_staff: { u: 'tg3_staff', pal: [TG.blue, TG.blueD, TG.gold, '#4a7ad8'] }, tg3_bow: { u: 'tg3_bow', pal: [TG.blue, TG.blueD, TG.gold, '#f4f4f0'] }, tg3_dagger: { u: 'tg3_dagger', pal: [TG.blue, '#1a2440', TG.gold, '#4a7ad8'] },
    tg3_sword: { u: 'tg3_sword', pal: ['#18264e', TG.blueD, TG.gold, '#4a7ad8'] }, tg3_mace: { u: 'tg3_mace', pal: ['#5a2a20', TG.blueD, TG.gold, TG.fire] },
    tg3_head: { u: 'tg3_head', pal: [TG.blue, TG.blueD, TG.gold, '#4a7ad8'] }, tg3_head2: { u: 'tg3_head2', pal: ['#1e2a44', '#121a2c', TG.gold, '#3a5a9a'] }, tg3_head3: { u: 'tg3_head3', pal: ['#24407a', '#162a56', TG.gold, TG.fire] },
  });
  Object.assign(UHM, { tg3_head: ['band', 2.3], tg3_head2: ['helm', 2.05], tg3_head3: ['helm', 2.2] });

  /* —— 北极天柜 · 巴蛇 —— */
  const spotR = (x, y, r, far) => { ell(x, y, r, r, far ? '#8a2a22' : TG.spot, .5); if (!far) ell(x - r * .3, y - r * .3, r * .32, r * .32, '#f08a7a', 0) };      // 一枚朱红圆斑
  const tuskSeg = (x, y, ang, l, col) => { c.save(); c.translate(x, y); c.rotate(ang); c.beginPath(); c.moveTo(0, -1.3); c.quadraticCurveTo(l * .6, -1.6, l, l * .18); c.quadraticCurveTo(l * .55, .2, 0, 1.3); c.closePath(); fs(col || TG.ivory, .9); lineC(l * .22, -1, l * .22, 1, 'rgba(0,0,0,.25)', .6); c.restore() };      // 一截磨亮的象牙
  DECO.tg1_chest = {
    chest(s, K, wy, ph) { if (ph) { const { sw, shY } = K; poly([-sw * .42, shY + 1.6, -sw * .3, shY - 1.2, sw * .26, shY - 1, sw * .36, shY + 1.4], s.c1, .9); lineC(-sw * .3, shY - 1.1, sw * .26, shY - .9, s.c3, .7); return }
      for (let i = 0; i < 5; i++) spotR(X(.1 + (i % 2 ? .1 : -.06)), Y(.1 + i * .19), 1.35 - i * .08);
      for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(X(-.9 + i * .3), Y(.95), 1.1, .1, PI - .1); c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = .7; c.stroke() } },
    skirt(ch, K, hem, sway, fl, hemY) { const { hw } = K; for (const [u, r] of [[-.9, 1.2], [-.1, 1.4], [.7, 1.1]]) spotR(u * hw + sway * .5, hemY - 4 + Math.abs(u) * 1.4, r) },
    arm(ch, K, A, far) { if (far) return; const q = along(A, .82), d = dirA(A); for (let i = -1; i <= 1; i++) { c.beginPath(); c.arc(q[0] + d.nx * i * 1.3, q[1] + d.ny * i * 1.3, 1.3, d.a - PI / 2, d.a + PI / 2); c.strokeStyle = 'rgba(225,240,240,.9)'; c.lineWidth = 1; c.stroke() } },
  };      // 巴蛇蜕袍：白皮长袍，一溜朱红圆斑从领口排到下摆，袖口翻一圈半透明的鳞，领子立起来像蛇颈
  DECO.tg1_chest2 = {
    chest(s, K, wy, ph) { if (ph) return; for (const [a, b] of [[[-.7, .18], [.75, .86]], [[.75, .18], [-.7, .86]]]) { lineC(X(a[0]), Y(a[1]), X(b[0]), Y(b[1]), INK, 2.6); lineC(X(a[0]), Y(a[1]), X(b[0]), Y(b[1]), s.c3, 1.3) } const x = X(.02), y = Y(.52); ell(x, y, 1.3, 1.1, s.c3, .7); for (const dx of [-.9, .9]) poly([x + dx - .5, y + 1, x + dx, y + 3.6, x + dx + .5, y + 1], '#fff8e8', .5) },
    paul(ch, K, px, py) { tuskSeg(px - 1.2, py + 1, 2.6, 7 * K.lim, ch.c4) },
    back(ch, K) { const { sw, shY, lim } = K; tuskSeg(-sw * .9, shY + 1.6, 3.6, 6 * lim, dk(ch.c4, .85)) },
  };      // 食象皮甲：灰白象皮，肩头嵌一截象牙（往后、往下伸，不挡脸），胸口朱红蛇皮绳交叉捆紧、绳头坠两枚蛇牙
  DECO.tg1_chest3 = {
    chest(s, K, wy, ph) { if (ph) return; for (let i = 0; i < 4; i++) { const v = .12 + i * .24; c.beginPath(); c.moveTo(X(-1.1), Y(v + .14)); c.quadraticCurveTo(X(0), Y(v - .1), X(1.1), Y(v + .02)); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); c.strokeStyle = s.c1; c.lineWidth = 1.8; c.stroke(); c.beginPath(); c.moveTo(X(-1.1), Y(v + .2)); c.quadraticCurveTo(X(0), Y(v - .04), X(1.1), Y(v + .08)); c.strokeStyle = s.c3; c.lineWidth = .6; c.stroke() }
      const x = X(.12), y = Y(.46); ell(x, y, 1.8, 1.5, TG.spot, .8); ell(x, y, .45, 1.1, INK, 0); ell(x - .6, y - .5, .4, .3, '#ffb0a0', 0) },
  };      // 盘鳞胸甲：一圈圈白钢甲片绕着身子盘上去，片缘描朱红，正心一枚蛇眼似的红玛瑙
  DECO.tg1_feet = { boot(ft, K, P, far) { const L = K.lim, fx = P[4], fy = P[5]; lineC(fx - 2.6 * L, fy + .2, fx + 5.8 * L, fy + .2, '#dfe8e4', 1.6); if (far) return; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(fx - 1.6 * L + i * 2 * L, fy + .4, .9, 0, PI); c.strokeStyle = 'rgba(120,140,140,.7)'; c.lineWidth = .6; c.stroke() } swirlP(fx + 1.8 * L, fy - 2.2, 1.6 * L, TG.spot, .8, 0); ell(fx + 3 * L, fy - 2.9, .5, .4, TG.spot, 0) } };      // 伏听软履：软底白布鞋，鞋面绣一条盘起来的小红蛇，鞋底一层细鳞
  DECO.tg1_feet2 = { boot(ft, K, P, far) { const L = K.lim, kx = P[2], ky = P[3], fx = P[4], fy = P[5]; for (let i = 0; i < 3; i++) { const k = .3 + i * .17, x = lerp(kx, fx, k) - 2.4 * L, y = lerp(ky, fy, k); c.beginPath(); c.ellipse(x, y, .9 * L, 1.1 * L, 0, 0, TAU); c.strokeStyle = INK; c.lineWidth = 1.8; c.stroke(); c.strokeStyle = far ? '#b8ae98' : ft.c3; c.lineWidth = .9; c.stroke() } c.beginPath(); c.moveTo(fx + 3 * L, fy - 2.6); c.quadraticCurveTo(fx + 7 * L, fy - 2.4, fx + 6.4 * L, fy - .2); c.lineTo(fx + 3.4 * L, fy - .4); c.closePath(); fs(far ? '#b8ae98' : ft.c3, .8) } };      // 象骨皮靴：赭色长靴，靴筒外侧一排象骨小环，靴尖包一块弯弯的白骨
  DECO.tg1_feet3 = { boot(ft, K, P, far) { const L = K.lim, kx = P[2], ky = P[3], fx = P[4], fy = P[5]; for (let i = 0; i < 3; i++) { const k = .18 + i * .2, x = lerp(kx, fx, k), y = lerp(ky, fy, k); lineC(x - 2.8 * L, y + 1.2, x + 2.8 * L, y - 1, INK, 2.2); lineC(x - 2.8 * L, y + 1.2, x + 2.8 * L, y - 1, far ? dk(ft.c1, .8) : ft.c1, 1.1); lineC(x - 2.8 * L, y + 1.8, x + 2.8 * L, y - .4, ft.c3, .5) } if (!far) { c.beginPath(); c.moveTo(fx - 2.4 * L, fy - 1.6); c.quadraticCurveTo(fx - 5.4 * L, fy - 1.4, fx - 6.4 * L, fy - 4); c.quadraticCurveTo(fx - 4.2 * L, fy - 2.6, fx - 2.4 * L, fy - .4); c.closePath(); fs(TG.spot, .8) } } };      // 绞鳞战靴：白钢战靴，靴筒一圈圈螺旋鳞甲往上绕，鞋跟一只朱红的蛇尾尖
  /* —— 北极天柜 · 龙螭 —— */
  const chiLine = (pts, col, gold) => { c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i + 3 < pts.length; i += 4) c.quadraticCurveTo(pts[i], pts[i + 1], pts[i + 2], pts[i + 3]); c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 3.4; c.stroke(); c.strokeStyle = gold; c.lineWidth = 2.2; c.stroke(); c.strokeStyle = col; c.lineWidth = 1.1; c.stroke() };      // 一条金线勾边的螭身
  DECO.tg2_legs = {
    leg(lg, K, P, far) { if (far) return; const [hx, hy, kx, ky, fx, fy] = P, o = -2.2; chiLine([hx + o, hy + 2, kx + o - 2, lerp(hy, ky, .5), kx + o, ky, kx + o + 2, lerp(ky, fy, .5), fx + o, fy - 2.4], '#6a4a86', lg.c3); ell(hx + o, hy + 2, 1.4, 1.1, lg.c3, .7); ell(hx + o + .4, hy + 1.8, .3, .3, INK, 0); c.beginPath(); c.arc(fx + o + 1.2, fy - 2.6, 1.3, PI, TAU * 1.2); c.strokeStyle = lg.c3; c.lineWidth = 1; c.stroke() },
    pan(lg, K, px, py) { chiLine([px(.15, .08), py(.08), px(.05, .3), py(.3), px(.2, .5), py(.5), px(.35, .7), py(.7), px(.2, .9), py(.9)], '#6a4a86', lg.c3); ell(px(.15, .08), py(.08), 1.4, 1.1, lg.c3, .7); c.beginPath(); c.arc(px(.24, .9), py(.9), 1.3, PI, TAU * 1.2); c.strokeStyle = lg.c3; c.lineWidth = 1; c.stroke() },
  };      // 螭纹长裤：墨紫长裤，腿外侧一条金线勾边的无角螭往下爬，尾巴在脚踝卷一个圈
  DECO.tg2_legs2 = { leg(lg, K, P, far) { const [hx, hy, kx, ky, fx, fy] = P, L = K.lim; for (let i = 0; i < 6; i++) { const k = .1 + i * .15, x = k < .5 ? lerp(hx, kx, k * 2) : lerp(kx, fx, k * 2 - 1), y = k < .5 ? lerp(hy, ky, k * 2) : lerp(ky, fy, k * 2 - 1); poly([x - 2.4 * L, y - .6, x - 4.2 * L, y - 2.2 + Math.sin(K.t * 3 + i) * .4, x - 2 * L, y + .8], far ? dk(lg.c4, .7) : lg.c4, .6) } if (!far) lineC(kx - 1.8 * L, ky - 1.4, kx - 1.4 * L, ky + 1.6, lg.c3, 1.1) } };      // 翻鳞皮裤：黑褐硬皮裤，腿外侧缝满倒竖的尖鳞、一翻一翻，膝后一道暗红的缝
  DECO.tg2_legs3 = { leg(lg, K, P, far) { const [hx, hy, kx, ky, fx, fy] = P, L = K.lim, x = kx + .6, y = ky; lineC(lerp(kx, fx, .25) + .6, lerp(ky, fy, .25), lerp(kx, fx, .85) + .6, lerp(ky, fy, .85), far ? dk(lg.c4, .7) : lg.c4, .9);
      if (!far) for (const sg of [-1, 1]) { c.beginPath(); c.moveTo(x + sg * 1.2 * L, y - 1.4 * L); c.quadraticCurveTo(x + sg * 2.8 * L, y - 4 * L, x + sg * L - 1.6 * L, y - 4.6 * L); c.strokeStyle = INK; c.lineWidth = 2.6; c.stroke(); c.strokeStyle = lg.c3; c.lineWidth = 1.3; c.stroke() }
      ell(x, y, 2.6 * L, 2.3 * L, far ? dk(lg.c1, .8) : lg.c1, .9); if (!far) { ell(x + .9 * L, y - .5 * L, .7 * L, .5 * L, TG.gold, .4); ell(x + 1.1 * L, y + 1 * L, 1.1 * L, .6 * L, INK, 0); poly([x + .4 * L, y + .6 * L, x + .7 * L, y + 1.3 * L, x + 1 * L, y + .6 * L], lg.c3, 0) } } };      // 蟠螭腿铠：暗铜腿甲，护膝是一只蜷着的螭首、两只骨白弯角，接缝里一线暗红
  DECO.tg2_hands = { hand(s, K, A, far, r) { const hx = A[4], hy = A[5], d = dirA(A); ell(hx + d.ux * r * .55, hy + d.uy * r * .55, r * .38, r * .34, far ? dk(s.c4, .7) : s.c4, 0); if (far) return; const m = along(A, .72); poly([m[0] - 1, m[1] - 1, m[0] + 1, m[1] - 1, m[0] + 1, m[1] + 1, m[0] - 1, m[1] + 1], TG.gold, .6); const q = along(A, .5); c.strokeStyle = s.c3; c.lineWidth = .8; c.beginPath(); c.moveTo(q[0] - d.nx * 1.6, q[1] - d.ny * 1.6); c.lineTo(q[0] + d.nx * 1.6, q[1] + d.ny * 1.6); c.moveTo(q[0] - d.nx + d.ux * 1.2, q[1] - d.ny + d.uy * 1.2); c.lineTo(q[0] + d.nx + d.ux * .4, q[1] + d.ny + d.uy * .4); c.stroke() } };      // 镇符手套：月白绸手套，朱砂画一道镇龙符，手背一枚金色小印，指尖染墨紫
  DECO.tg2_hands2 = { hand(s, K, A, far, r) { const hx = A[4], hy = A[5], d = dirA(A); for (const k of [-1.3, -.45, .45, 1.3]) clawP(hx + d.ux * r * .5 + d.nx * k * 1.15, hy + d.uy * r * .5 + d.ny * k * 1.15, d.a + k * .08, 3.2 * K.lim, far ? '#b8ae98' : s.c3, .7); if (far) return; for (let i = 0; i < 4; i++) { const q = along(A, .35 + i * .12); poly([q[0] - d.ux * .8, q[1] - d.uy * .8, q[0] - d.nx * 2.6 * K.lim, q[1] - d.ny * 2.6 * K.lim, q[0] + d.ux * .8, q[1] + d.uy * .8], '#1a1616', .5) } } };      // 螭爪护手：黑皮护手，四指套骨白的弯爪尖，手背一溜竖起的黑刺
  DECO.tg2_hands3 = { hand(s, K, A, far, r) { const d = dirA(A), L = K.lim; cuffBand(A, .3, 3 * L, far ? dk(s.c2, .9) : s.c2, 1.5); if (far) return; const q = along(A, .3); for (let i = -1; i <= 1; i++) { c.beginPath(); c.arc(q[0] + d.nx * i * 1.4, q[1] + d.ny * i * 1.4, .9, d.a, d.a + PI); c.strokeStyle = s.c3; c.lineWidth = .6; c.stroke() }
      const m = along(A, .66); ell(m[0], m[1], 2.2 * L, 1.9 * L, s.c1, .8, d.a); ell(m[0] + d.ux * .6, m[1] + d.uy * .6, 1.1 * L, .7 * L, INK, 0, d.a); for (const sg of [-1, 1]) { ell(m[0] - d.ux * .5 + d.nx * sg * .9, m[1] - d.uy * .5 + d.ny * sg * .9, .35, .35, TG.gold, 0); poly([m[0] + d.ux * .2 + d.nx * sg * .5, m[1] + d.uy * .2 + d.ny * sg * .5, m[0] + d.ux * 1.1 + d.nx * sg * .4, m[1] + d.uy * 1.1 + d.ny * sg * .4, m[0] + d.ux * .3 + d.nx * sg * .1, m[1] + d.uy * .3 + d.ny * sg * .1], s.c3, 0) } } };      // 龙吟铁手：暗铜铁手甲，手背一张张着嘴的螭脸，护腕一圈细鳞

  /* —— 北极天柜 · 九凤：三顶头盔整件画 —— */
  Object.assign(UHEAD, {
    /* 九首羽冠（布）：深蓝布冠，冠顶插九支小小的金喙羽、正中一支最高，两边垂下蓝金长尾羽到肩 */
    tg3_head(s, t, B, r) {
      for (const [dx, ph] of [[-.82, 0], [-.6, 1.3]]) feather(X(dx), Y(-.9), PI + .2 + Math.sin(t * 2 + ph) * .06, r * 1.5, 2.3, ph ? s.c4 : s.c1, s.c3);
      TI('M-1.02 -.5Q0 -.86 1.02 -.44', s.c3, 1.6);
      const CR = 'M-.84 -.56L-.76 -1.36Q0 -1.5 .76 -1.36L.84 -.56Q0 -.76 -.84 -.56Z'; S(CR, s.c1, 1.2); inside(CR, () => { if (FINE) tallHatLight(); else dark(-1, -1.5, .5, 1.2, .22); lite(.3, -1.5, .2, 1, .12) }); TI('M-.8 -1.34Q0 -1.48 .78 -1.34', s.c3, 1.1);
      for (let i = 0; i < 9; i++) { const u = -.64 + i * .16, h = i === 4 ? .62 : .26 + (1 - Math.abs(i - 4) / 4) * .16, a = u * .35 + Math.sin(t * 2.6 + i) * .03; feather(X(u), Y(-1.4 + Math.abs(u) * .04), a, r * h, 1.5, s.c1, s.c3) }
      bgem(X(.02), Y(-.98), 1.1);
    },
    /* 人面鸟盔（皮）：蓝黑硬皮盔，额前一张小小的金色人面，盔顶往后梳一排短羽，像鸟的冠 */
    tg3_head2(s, t, B, r) {
      for (let i = 0; i < 7; i++) feather(X(.28 - i * .18), Y(-1.22 + i * .02), -.25 - i * .17 + Math.sin(t * 2.4 + i) * .04, r * (.72 - i * .03), 2, i % 2 ? s.c4 : s.c1, s.c3);      /* 盔顶往后梳的一排羽冠，先画、根压在盔下 */
      S(CAP, s.c1, 1.3); inside(CAP, () => { if (FINE) capLight(); else dark(-1.3, -1.4, .62, 2, .22); lite(.2, -1.4, .3, 1, .1); for (let j = 0; j < 2; j++) for (let i = -3; i < 3; i++) { c.beginPath(); c.arc(X(i * .34 + (j % 2 ? .17 : 0)), Y(-1.16 + j * .24), KX * .15, .2, PI - .2); c.strokeStyle = 'rgba(120,150,220,.35)'; c.lineWidth = .7; c.stroke() } });
      S('M-1.05 -.12L-.58 -.38 -.54 .56 -.8 .7 -.98 .4Z', sh(s.c1, .86), 1.1); if (FINE) cheekLight(); TI('M-1.02 -.5Q0 -.86 1.02 -.44', s.c4, 1.4);
      const mx = X(.34), my = Y(-.86), k = r * .24; ell(mx, my, k, k * 1.12, s.c3, .9); ell(mx, my + k * .08, k * .74, k * .82, '#ffe08a', 0); for (const sg of [-1, 1]) { ell(mx + sg * k * .36, my - k * .12, k * .15, k * .1, INK, 0); lineC(mx + sg * k * .14, my - k * .4, mx + sg * k * .58, my - k * .3, '#8a5a1a', .7); ell(mx + sg * k * .5, my + k * .25, k * .12, k * .08, '#e8502a', 0) } lineC(mx - k * .22, my + k * .5, mx + k * .22, my + k * .5, '#8a5a1a', .7); poly([mx - k * .2, my - k * 1.05, mx, my - k * 1.5, mx + k * .2, my - k * 1.05], s.c3, .6);
      bgem(X(-.62), Y(-.2), 1);
    },
    /* 火迹凤翼盔（板）：深蓝钢盔，两侧伸出一对金边的凤翼护颊（往后张，不挡脸），盔顶一枚火红的羽缨，盔沿一圈烧焦似的暗红纹 */
    tg3_head3(s, t, B, r) {
      for (const [a, l, col] of [[-.62, .8, '#b8281e'], [-.34, .95, s.c4], [-.06, .72, '#ffb43a']]) feather(X(-.12), Y(-1.24), a + Math.sin(t * 3 + a) * .05, r * l, 2.4, col, '#ffd870');
      const WG = 'M-.42 -.3Q-.9 -.62 -1.62 -.9Q-1.4 -.6 -1.6 -.46Q-1.3 -.3 -1.5 -.1Q-1.1 -.04 -1.24 .2Q-.8 .2 -.44 .36Z'; S(WG, s.c1, 1.1); TI('M-1.62 -.9Q-1.4 -.6 -1.6 -.46Q-1.3 -.3 -1.5 -.1Q-1.1 -.04 -1.24 .2', s.c3, .9); for (const v of [-.5, -.26, -.02]) TI('M-.5 ' + (v + .12) + 'L-1.3 ' + v, 'rgba(0,0,0,.3)', .6);
      const HM = 'M-1.1 .76C-1.5 -1.66 1.44 -1.74 1.16 -.3Q.8 -.46 .3 -.42L-.3 -.38Q-.4 .1 -.34 .5L-.5 .8Z'; S(HM, s.c1, 1.3); inside(HM, () => { if (FINE) warHelmLight(s); else dark(-1.6, -1.8, .64, 2.8, .26); c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 1.3; c.beginPath(); c.arc(X(.04), Y(-.4), KX * .8, PI * 1.24, PI * 1.56); c.stroke() });
      TI('M-.3 -.44Q.4 -.56 1.14 -.36', s.c3, 1.4); TI('M-.26 -.54Q-.1 -.62 .06 -.56Q.24 -.7 .42 -.6Q.58 -.66 .74 -.56Q.9 -.64 1.08 -.5', '#8a2418', 1.1); for (const [u, v] of [[-.02, -.68], [.36, -.74], [.7, -.68]]) dot(u, v, .55, 'rgba(60,20,16,.7)', 0);      /* 盔沿一道烧焦似的暗红波纹、几点焦痕 */
      ell(X(-.12), Y(-1.24), r * .13, r * .09, s.c3, .8);      /* 羽缨插在盔顶一只小金托里 */
      bgem(X(-.66), Y(-.2), 1.05);
    },
  });

  /* —— 兵器：洪彘五把、九凤五把 —— */
  Object.assign(UWP, {
    /* 洪彘骨杖：白骨杖身，杖头一只彘头骨（人脸似的平鼻、一对獠牙），颈下一圈黄鬃，垂一束赤尾毛 */
    b_z9_staff(s, t, g) {
      limb([0, 15, 0, -19], 2.1, s.c1); if (FINE) heldRod(-18, 15); fur(-3.4, -18.2, 3.4, -18.2, 6, 3, s.c2, 0, 1, .9); tassel(2, -17.4, -.3, 7, t);
      c.save(); c.translate(0, -24); c.rotate(-.1); c.beginPath(); c.moveTo(-5, 2); c.quadraticCurveTo(-6, -5, 0, -5.4); c.quadraticCurveTo(5.4, -5.4, 7.6, -1.6); c.lineTo(8.6, .4); c.lineTo(7, 2.4); c.lineTo(-2, 3.6); c.closePath(); fs(s.c1, 1.2);
      if (FINE) heldMask();
      ell(8, .8, 1.2, 1.4, '#d8c8a8', .8); ell(7.8, .4, .3, .3, INK, 0); ell(8.4, .9, .3, .3, INK, 0); ell(1.6, -1.8, 1.4, 1.2, INK, 0); glow(1.6, -1.8, 3 + g * 6, 'rgba(255,210,90,.9)', .4 + g * .4); ell(1.6, -1.8, .4, .4, '#ffe9a0', 0);
      c.beginPath(); c.moveTo(5, 2.2); c.quadraticCurveTo(5.6, 6, 2.6, 6.8); c.quadraticCurveTo(4.2, 5, 3.6, 2.4); c.closePath(); fs('#fff8e8', .8); c.restore();
    },
    /* 洪彘筋弓：黄褐弓臂缠着筋，两头弓梢是两枚獠牙，握把裹黄鬃，垂一束赤尾毛 */
    b_z9_bow(s, t, d) {
      const h = 19, k = h / 17.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-1.5, -h); c.quadraticCurveTo(8 * k, -8 * k, 4, 0); c.quadraticCurveTo(8 * k, 8 * k, -1.5, h); c.strokeStyle = INK; c.lineWidth = 4.4; c.stroke(); c.strokeStyle = s.c2; c.lineWidth = 2.6; c.stroke(); c.strokeStyle = s.c4; c.lineWidth = .7; c.stroke();
      if (FINE) heldArc(h,8*k,8*k);
      for (const sg of [-1, 1]) { c.beginPath(); c.moveTo(-1.5, sg * (h - 1)); c.quadraticCurveTo(-4.6, sg * (h + 1.6), -2.8, sg * (h + 4.6)); c.quadraticCurveTo(-2.6, sg * (h + 2), .4, sg * (h - .4)); c.closePath(); fs(s.c1, .8) }
      fur(4.4, -3.6, 4.4, 3.6, 5, 2.8, s.c2, 1, 0, .9); limb([4, -3, 4, 3], 2.6, s.c4); if (FINE) heldWrap(4,3); tassel(5.6, 2.8, -.2, 6, t); bowString(-1.5, h, d, 'rgba(232,220,192,.95)', '#f2ece0');
    },
    /* 洪彘双牙：两枚粗弯的彘牙做刃，牙根一圈黄鬃 */
    b_z9_dagger(s, t, g, off) { c.beginPath(); c.moveTo(-2.4, -2.4); c.quadraticCurveTo(-3.6, -11, 3.4, -17.5); c.quadraticCurveTo(1.2, -10, 2.4, -2.4); c.closePath(); fs(s.c1, 1.1); if (FINE) heldFang(1.2); c.beginPath(); c.moveTo(1.2, -3); c.quadraticCurveTo(.6, -10, 3, -16.4); c.strokeStyle = 'rgba(160,130,80,.55)'; c.lineWidth = 1.2; c.stroke(); for (const y of [-5, -8]) lineC(-2.4, y, 1.8, y + .6, 'rgba(120,90,50,.45)', .7); fur(-3, -2.2, 3, -2.2, 4, 2.6, s.c2, 0, -1, .8); limb([0, -1, 0, 3], 1.8, s.c4); ell(0, 3.8, 1.2, 1.2, s.c3, .7) },
    /* 洪彘獠刃：又宽又厚的砍刀，刀背一溜黄鬃，护手是两枚往上弯的獠牙，柄尾垂赤尾毛；配野猪皮圆盾 */
    b_z9_sword(s, t, g) {
      const bl = () => { c.beginPath(); c.moveTo(-2.6, -3); c.lineTo(-2.6, -24); c.quadraticCurveTo(-1, -30, 4.4, -30.4); c.lineTo(4, -3); c.closePath() };
      fur(-2.8, -25, -2.8, -8, 6, 2.4, s.c2, -1, 0, .8); bl(); fs('#d8d4c8', 1.2); c.save(); bl(); c.clip(); if (FINE) heldCut(2.56,-28,-3.6,0.7); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(1, -31, 4, 29); c.restore(); bl(); fs(null, 1.2); sheen(bl, -3, -30, t, '255,250,230', 2.8);
      for (const sg of [-1, 1]) { c.beginPath(); c.moveTo(sg * 1, -2.4); c.quadraticCurveTo(sg * 6, -2, sg * 6.4, -7.4); c.quadraticCurveTo(sg * 4.4, -4.4, sg * 1, -4.6); c.closePath(); fs(s.c1, .9) }
      poly([-3.6, -3.8, 3.6, -3.8, 3, -1.4, -3, -1.4], s.c4, 1); limb([0, -1, 0, 4.6], 2, s.c4); tassel(0, 4.8, 0, 5.4, t);
    },
    /* 洪彘首槌：槌头是一只洪彘的头——黄鬃、人脸似的平鼻、一枚獠牙、一只金眼；配野猪皮圆盾 */
    b_z9_mace(s, t, g) {
      limb([0, 8, 0, -20], 2.1, '#5a3a1a'); if (FINE) heldRod(-19, 8); lineC(-1.6, -16, 1.6, -15.2, s.c3, 1.3); tassel(1.4, -14.6, -.3, 5, t);
      c.save(); c.translate(0, -25); for (const x of [-4, 1]) poly([x - 1.6, -3.6, x, -8, x + 1.8, -3.8], s.c2, 1);
      c.beginPath(); c.moveTo(-6, 3); c.quadraticCurveTo(-7, -4.6, -1, -5); c.quadraticCurveTo(4.6, -5.2, 7, -1.4); c.lineTo(8.6, -.6); c.lineTo(8.6, 2.6); c.lineTo(4.4, 4.6); c.quadraticCurveTo(-2, 6, -6, 3); c.closePath(); fs(s.c2, 1.2); if (FINE) heldMask(); fur(-6.2, -2.4, -6.2, 3, 4, 2.4, s.c4, -1, 0, .8);
      ell(8.4, 1, 1.6, 1.8, ZH.muz, .9); ell(8.2, .4, .35, .4, INK, 0); ell(8.8, 1.4, .35, .4, INK, 0); ell(3.6, -1.8, .9, .7, '#fff8e8', .5); ell(3.8, -1.8, .4, .5, INK, 0); glow(3.8, -1.8, 2 + g * 4, 'rgba(255,220,120,.9)', .3 + g * .5); lineC(2.6, -3.2, 4.8, -2.8, INK, .8);
      c.beginPath(); c.moveTo(6.4, 3.4); c.quadraticCurveTo(7.4, 6.4, 5, 7.6); c.quadraticCurveTo(5.8, 5.6, 5.2, 3.8); c.closePath(); fs(s.c1, .8); c.restore(); ell(0, 9.4, 1.8, 1.8, s.c4, .9);
    },
    /* 九凤衔日杖：深蓝长杖，杖头九只小小的人面鸟首围成一圈、一起衔着正中一轮金日，杖身缠两根蓝金长尾羽 */
    tg3_staff(s, t, g) {
      limb([0, 15, 0, -19], 2.1, s.c1); if (FINE) heldRod(-18, 15); for (const [ph, col] of [[0, s.c4], [2.2, s.c3]]) { c.beginPath(); for (let i = 0; i <= 12; i++) { const y = 12 - i * 2.6, x = Math.sin(i * .9 + ph) * 1.8; i ? c.lineTo(x, y) : c.moveTo(x, y) } c.strokeStyle = col; c.lineWidth = .9; c.stroke() }
      c.save(); c.translate(0, -25.5); glow(0, 0, 9 + g * 8, 'rgba(255,200,90,.9)', .4 + g * .4);
      for (let i = 0; i < 9; i++) { const a = -PI / 2 + i * TAU / 9 + Math.sin(t * 1.4) * .04; c.save(); c.translate(Math.cos(a) * 6.2, Math.sin(a) * 6.2); c.rotate(a - PI / 2); ell(0, .4, 1.45, 1.6, s.c1, .7); ell(0, .5, .85, .95, '#f2d4b0', 0); poly([-.45, -.9, 0, -2.4, .45, -.9], s.c3, .4); c.restore() }
      ell(0, 0, 3.2, 3.2, s.c3, 1); if (FINE) heldOrb(0,0,3.2); ell(0, 0, 2, 2, '#fff0b0', 0); for (let i = 0; i < 8; i++) { const a = i * PI / 4 + t * .4; lineC(Math.cos(a) * 3.5, Math.sin(a) * 3.5, Math.cos(a) * 4.3, Math.sin(a) * 4.3, s.c3, .8) } c.restore(); ell(0, -19, 1.8, 1.8, s.c3, .8);
    },
    /* 天柜长弓：弓臂是一对张开的深蓝翅膀、羽尖描金，弦是金色的凤羽筋，弓把缠白云纹的布 */
    tg3_bow(s, t, d) {
      const h = 21, k = h / 17.5, Q = (u, sg) => { const a = 1 - u; return [a * a * 4 + 2 * a * u * 8 * k + u * u * -1.5, sg * (2 * a * u * 8 * k + u * u * h)] };
      for (const sg of [-1, 1]) for (let i = 4; i >= 0; i--) { const [x, y] = Q(.18 + i * .17, sg); heldPlume(x + .6, y, PI / 2 + sg * (.35 + i * .22) + Math.sin(t * 2.4 + i) * .04, 6.4 - i * .7, 2, i % 2 ? s.c2 : s.c1, s.c3) }
      c.lineCap = 'round'; c.beginPath(); c.moveTo(-1.5, -h); c.quadraticCurveTo(8 * k, -8 * k, 4, 0); c.quadraticCurveTo(8 * k, 8 * k, -1.5, h); c.strokeStyle = INK; c.lineWidth = 4.4; c.stroke(); c.strokeStyle = s.c1; c.lineWidth = 2.6; c.stroke(); c.strokeStyle = s.c3; c.lineWidth = .7; c.stroke();
      if (FINE) heldArc(h,8*k,8*k);
      limb([4, -3, 4, 3], 2.8, s.c4); if (FINE) heldWrap(4,3); for (const y of [-1.6, 1]) swirlP(4, y, 1, '#6a8ac8', .5, 0); bowString(-1.5, h, d, TG.gold, '#fff0b0');
    },
    /* 凤凰双翎：一对长翎样子的匕首，一把赤金（凤）一把青蓝（凰），柄尾各坠一枚小人面 */
    tg3_dagger(s, t, g, off) { const A = off ? '#3a7ad8' : '#e8a030', B2 = off ? '#bfe0ff' : '#ffe08a', bl = () => { c.beginPath(); c.moveTo(-1.8, -2.4); c.quadraticCurveTo(-2.8, -10, 0, -19); c.quadraticCurveTo(2.8, -10, 1.8, -2.4); c.closePath() };
      bl(); fs(A, 1); c.save(); bl(); c.clip(); if (FINE) heldCut(1.79,-17,-3.6,0.2); lineC(0, -3, 0, -18, B2, .8); for (let i = 0; i < 5; i++) { const y = -5 - i * 2.8; lineC(0, y, -2.4, y - 1.6, 'rgba(0,0,0,.25)', .6); lineC(0, y, 2.4, y - 1.6, 'rgba(255,255,255,.35)', .6) } c.restore(); bl(); fs(null, 1); sheen(bl, -2.4, -19, t + (off ? .8 : 0), '255,240,200', 2.4);
      poly([-3, -3, 3, -3, 2.4, -1.4, -2.4, -1.4], TG.gold, .8); limb([0, -1, 0, 3], 1.9, s.c2); ell(0, 4.6, 1.3, 1.4, '#f2d4b0', .7); ell(-.4, 4.4, .2, .2, INK, 0); ell(.4, 4.4, .2, .2, INK, 0) },
    /* 北极天剑：剑身深蓝像夜空，嵌一溜七颗金星，护手两片小金羽；配九凤展翼的盾 */
    tg3_sword(s, t, g) {
      const bl = () => { c.beginPath(); c.moveTo(-2.6, -3); c.lineTo(-2.6, -28); c.lineTo(0, -32.5); c.lineTo(2.6, -28); c.lineTo(2.6, -3); c.closePath() };
      bl(); fs(s.c1, 1.2); c.save(); bl(); c.clip(); if (FINE) heldCut(2.48,-29,-3.6,-.5); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(0, -33, 3, 31); c.restore(); for (let i = 0; i < 7; i++) spark(Math.sin(i * 1.7) * .9, -6 - i * 3.4, i === 3 ? 1.3 : .95, TG.gold); bl(); fs(null, 1.2); sheen(bl, -3, -32, t, '200,220,255', 2.8);
      for (const sg of [-1, 1]) feather(sg * 3.4, -2.6, sg * 1.25, 4, 1.5, s.c4, s.c3); poly([-4.4, -3.6, 4.4, -3.6, 3.6, -1.2, -3.6, -1.2], s.c3, 1); limb([0, -1, 0, 4.6], 2, '#1a2440'); ell(0, 5.8, 1.9, 1.9, s.c3, 1);
    },
    /* 涅槃火槌：槌头是一枚裂开一道缝的火茧，缝里透金红的火；配一面蓝金羽边的圆盾 */
    tg3_mace(s, t, g) {
      limb([0, 8, 0, -20], 2.1, '#3a2a40'); if (FINE) heldRod(-19, 8); for (const y of [-16, -12.6]) lineC(-1.6, y, 1.6, y + .8, s.c3, 1.2);
      c.save(); c.translate(0, -26); glow(0, 0, 8 + g * 7, 'rgba(255,150,60,.9)', .35 + g * .4); c.beginPath(); c.ellipse(0, 0, 5.2, 7, 0, 0, TAU); fs(s.c1, 1.3); if (FINE) heldOrb(0,0,5.2,7); c.save(); c.beginPath(); c.ellipse(0, 0, 5.2, 7, 0, 0, TAU); c.clip(); for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(0, -5 + i * 2.6, 6, 1.4, 0, 0, PI); c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = .8; c.stroke() } c.restore();
      const f = .5 + .5 * Math.sin(t * 4); c.beginPath(); c.moveTo(-.6, -6.6); c.lineTo(.8, -3); c.lineTo(-.6, -.4); c.lineTo(1, 2.6); c.lineTo(-.2, 6.6); c.strokeStyle = INK; c.lineWidth = 2.6; c.stroke(); c.strokeStyle = '#ffb43a'; c.lineWidth = 1.5; c.stroke(); c.strokeStyle = '#fff0b0'; c.lineWidth = .6; c.stroke(); glow(.4, 0, 4 + f * 2, 'rgba(255,200,90,.9)', .5); flameT(.4, -6.6, 2.6 + f, '#ffb43a', '#fff0b0'); c.restore(); ell(0, 9.4, 1.8, 1.8, s.c3, .9);
    },
  });
  const boarShield = (s, t) => { ell(0, 0, 8.6, 9.6, ZH.goldD, 1.3); for (let i = 0; i < 22; i++) { const a = i * TAU / 22; lineC(Math.cos(a) * 7, Math.sin(a) * 7.9, Math.cos(a) * 8.4, Math.sin(a) * 9.4, ZH.gold, .9) } ell(0, 0, 6.4, 7.2, '#a07a24', .8); for (const sg of [-1, 1]) { c.beginPath(); c.moveTo(sg * 1.4, 1.6); c.quadraticCurveTo(sg * 5, 2, sg * 4.6, -3.2); c.quadraticCurveTo(sg * 3.6, .4, sg * 1.2, -.2); c.closePath(); fs(ZH.tusk, .9) } ell(0, 1, 2, 2.2, ZH.muz, .9); ell(-.6, 1, .35, .45, INK, 0); ell(.6, 1, .35, .45, INK, 0) };      // 野猪皮圆盾：一圈黄鬃，正中一只平鼻、两枚獠牙
  USHD.b_z9_sword = boarShield; USHD.b_z9_mace = boarShield;
  USHD.tg3_sword = (s, t) => { ell(0, 0, 8.8, 9.8, TG.blue, 1.3); for (const sg of [-1, 1]) for (let i = 0; i < 5; i++) feather(sg * 1.4, 1.4, sg * (.45 + i * .3), 6.4 - i * .5, 1.9, i % 2 ? '#2a54a8' : '#3a6ac8', TG.gold); ell(0, 0, 2.6, 3, TG.gold, 1); ell(-.9, -.5, .35, .3, INK, 0); ell(.9, -.5, .35, .3, INK, 0); lineC(-.6, 1.2, .6, 1.2, '#8a5a1a', .6); c.beginPath(); c.ellipse(0, 0, 8, 9, 0, 0, TAU); c.strokeStyle = TG.gold; c.lineWidth = 1; c.stroke(); bgem(0, -6.6, 1.1) };      // 九凤展翼盾：深蓝底，一对张开的翅膀，正中一张金色人面
  USHD.tg3_mace = (s, t) => { for (let i = 0; i < 14; i++) { const a = i * TAU / 14; feather(Math.cos(a) * 6.6, Math.sin(a) * 7.4, a + PI / 2, 3.6, 1.6, i % 2 ? '#2a54a8' : TG.gold, i % 2 ? TG.gold : null) } ell(0, 0, 7.2, 8.2, TG.blue, 1.3); ell(0, 0, 4.6, 5.2, '#2a4a8a', .8); flameT(0, 2.4, 4.2, '#ff8a3a', '#ffe08a'); bgem(0, -4.6, 1.1) };      // 蓝金羽边圆盾，正中一团火
  /* 单画一件兵器（样板、图鉴用）：竖着，握把在 (x,y) */
  function weaponOnly(ctx, x, y, id, cls, fac, k, ang, time=1.2, focus=0, low=false, off=false, bow=null) {
    const s = typeof id === 'object' ? id : spec(id, cls, fac);
    if (!s || s.slot !== 'weapon' || (off && !s.off)) return false;
    const prev = c, px = FX, py = FY, kx = KX, ky = KY, prevFig = FIG.h.swapBrush(ctx), prevLow=smallBattle,prevFast=drFast,prevBow=heldBow;
    smallBattle=drFast=low; heldBow=bow;
    c = ctx; c.save();
    try {
      fr(0,0,1); c.translate(x, y); c.scale(k || 1, k || 1); c.rotate(ang || 0);
      if (off && s.off !== 'dagger') {
        shield(s, time); fr(0,0,1); deco(s, 'shd', s, time);
      } else weapon(s, time, focus, off);
      return true;
    } finally {
      c.restore(); c = prev; fr(px,py,kx,ky); FIG.h.swapBrush(prevFig); smallBattle=prevLow; drFast=prevFast; heldBow=prevBow;
    }
  }
  FIG.wear = { ctx: (x, low = false, compact = false) => { c = x; smallBattle = low; drFast = low || compact }, back, quiver, arm, hand, leg, torso, head, front };
