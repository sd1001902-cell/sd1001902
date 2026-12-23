
  function weapon(s, t, g, off) { if(FINE||s.khForm) { forge4.paint(s,t,g,off);return } (s.u && UWP[s.u] || WP[s.k] || WP.sword)(s, t, g, off); deco(s, 'wp', s, t, g, off) }
  /* 一只带棱的角：根在原点，朝上长 l，往 bend 那边弯 */
  function horn(l, w, bend, col) { c.beginPath(); c.moveTo(-w, 0); c.quadraticCurveTo(-w * .9 + bend * .3, -l * .6, bend, -l); c.quadraticCurveTo(w * .7 + bend * .5, -l * .5, w, 0); c.closePath(); fs(col, 1.1); if (FINE) heldHorn(l,w,bend); c.strokeStyle = 'rgba(90,70,40,.45)'; c.lineWidth = .7; for (const k of [.18, .38, .58, .76]) { c.beginPath(); c.moveTo(-w * (1 - k) + bend * k * k, -l * k); c.lineTo(w * (1 - k) + bend * k * k * 1.1, -l * k - .6); c.stroke() } }
  /* 一条蛇颈一只头：从原点朝 ang 伸出 l */
  function snake(ang, l, col, eye) { c.save(); c.rotate(ang); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-2.2, -l * .5, 0, -l); c.strokeStyle = INK; c.lineWidth = 3.6; c.lineCap = 'round'; c.stroke(); c.strokeStyle = col; c.lineWidth = 1.9; c.stroke(); poly([-2.1, -l + .6, -1.7, -l - 2.2, 0, -l - 4.2, 1.7, -l - 2.2, 2.1, -l + .6], col, 1); ell(0, -l - 1.5, .7, .7, eye, 0); c.restore() }
  /* 盾跟着手里那件兵器走（剑和盾、槌和盾是一件装备） */
  function shield(s, t) {
    if(FINE||s.khForm) return forge4.guard(s,t);
    heldBaseShield(s, t);
    if (FINE) heldShield(s);
  }
  function heldBaseShield(s, t) {
    const e = s.se, k = s.off, c3 = s.c3, u = s.u;
    const kite = () => { c.beginPath(); c.moveTo(-6.4, -8.5); c.quadraticCurveTo(0, -10.5, 6.4, -8.5); c.quadraticCurveTo(7, 2, 0, 10.5); c.quadraticCurveTo(-7, 2, -6.4, -8.5); c.closePath() };
    if (USHD[u]) { USHD[u](s, t); return }      /* 团本紫装（卯）：兽面盾 */
    if (u === 'golemblade') { /* 一块石板，中间嵌着青晶 */ poly([-6.6, -8, -1, -10.4, 6.4, -8.4, 7.4, .6, 2, 10.4, -5.4, 6.4, -7.4, -1], s.c1, 1.3); T('M-6.6 -8L-2 -3 -5.4 6.4M6.4 -8.4L3 -3 7.4 .6', 'rgba(0,0,0,.4)', .9); fr(0, 0, 1); gem(.4, .4, 2.6, 3.6, s.c3, .8); glow(.4, .4, 8, 'rgba(120,220,255,.8)', .5 + .15 * Math.sin(t * 2.2)); return }
    if (u === 'riftsword' || u === 'wolfmace') { /* 蒙着灰狼皮的圆盾，三道爪痕 */ fr(0, 0, 1); ell(0, 0, 8.4, 9.4, s.c4, 1.3); c.beginPath(); c.ellipse(0, 0, 7, 8, 0, 0, TAU); c.strokeStyle = u === 'wolfmace' ? s.c3 : '#5a5f66'; c.lineWidth = 1.2; c.stroke(); for (const dx of [-2.6, 0, 2.6]) { T('M' + (dx - 1) + ' -4.6Q' + (dx + .6) + ' 0 ' + (dx + 1) + ' 4.6', INK, 2.2); T('M' + (dx - 1) + ' -4.6Q' + (dx + .6) + ' 0 ' + (dx + 1) + ' 4.6', u === 'wolfmace' ? '#ffe070' : '#e8e0d0', .9) } return }
    if (u === 'sealmace') { ell(0, 0, 8.4, 9.4, s.c1, 1.3); c.beginPath(); c.ellipse(0, 0, 7, 8, 0, 0, TAU); c.strokeStyle = s.c3; c.lineWidth = 1.3; c.stroke(); poly([-1.9, -8.6, 1.9, -8.6, 1.9, 8.6, -1.9, 8.6], s.c4, .9); for (const y of [-5.4, -2.7, 0, 2.7, 5.4]) lineC(-1, y, 1, y, s.c3, .8); return }
    if (s.th && (u || s.q >= 2)) { /* 首领味道的盾：底色和纹用它的两种颜色 */ const A = s.th.a, B = s.th.b; ell(0, 0, 8.4, 9.4, s.thk === 'baisuo' ? '#7a5230' : dk(A, .7), 1.3); c.beginPath(); c.ellipse(0, 0, 7, 8, 0, 0, TAU); c.strokeStyle = '#f2c452'; c.lineWidth = 1.2; c.stroke(); if (s.thk === 'baisuo') { c.save(); c.translate(-1.6, 5); c.rotate(.2); horn(10.5, 2.2, 3.4, A); c.restore() } else { c.save(); c.beginPath(); c.ellipse(0, 0, 6.4, 7.4, 0, -PI / 2, PI / 2); c.closePath(); c.fillStyle = B; c.fill(); c.restore(); lineC(0, -7.4, 0, 7.4, '#fff6e0', .9); ell(-2.8, 0, 1.2, 1.2, '#dff4ff', .5); ell(2.8, 0, 1.2, 1.2, '#ffd870', .5) } return }
    if (k === 'kite') {
      if (e <= 0) { ell(0, 0, 7.4, 8.2, '#8a6e50', 1.3); for (const x of [-3.4, 0, 3.4]) lineC(x, -7.4, x, 7.4, 'rgba(0,0,0,.28)', .8); lineC(-7, -2.6, 7, -2.6, '#6a7078', 1.4); ell(0, 0, 2.2, 2.4, '#8a9098', 1); return }
      kite(); fs(e === 1 ? '#8a6a48' : s.c4, 1.3); c.save(); c.clip(); c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(-7, -11, 6, 22); if (e === 1) { c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = .8; for (const x of [-3, 0, 3]) { c.beginPath(); c.moveTo(x, -11); c.lineTo(x, 11); c.stroke() } } if (e === 2) { c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(-1.6, -11, 3.2, 22) } c.restore();
      kite(); c.strokeStyle = e >= 3 ? c3 : e === 2 ? mix(c3, '#7a8088', .5) : '#7a8088'; c.lineWidth = 1.1; c.stroke(); c.strokeStyle = INK; c.lineWidth = .5; c.stroke();
      if (e === 1) ell(0, -1, 2, 2.2, '#8a9098', .9); else if (e >= 3) { poly([0, -5.5, 1.5, -1.5, 5, 0, 1.5, 1.5, 0, 6, -1.5, 1.5, -5, 0, -1.5, -1.5], e >= 4 ? '#fff4c8' : c3, .7); if (e >= 5) glow(0, 0, 7, 'rgba(' + wglow(s) + ',.8)', .5) }
    } else if (k === 'sun') {
      if (e <= 0) { ell(0, 0, 7.4, 8.2, '#8a6e50', 1.3); for (const x of [-3.4, 0, 3.4]) lineC(x, -7.4, x, 7.4, 'rgba(0,0,0,.28)', .8); ell(0, 0, 2.2, 2.4, '#8a9098', 1); return }
      ell(0, 0, 8.2, 9.2, e >= 4 ? '#f4ecd8' : e === 1 ? '#a8a498' : '#cfc8b4', 1.3); c.beginPath(); c.ellipse(0, 0, 7, 8, 0, 0, TAU); c.strokeStyle = e >= 2 ? c3 : '#7a8088', c.lineWidth = 1.1; c.stroke();
      const n = e === 1 ? 0 : e === 2 ? 4 : 8; for (let i = 0; i < n; i++) { const a = i * TAU / n; limb([Math.cos(a) * 3.4, Math.sin(a) * 3.8, Math.cos(a) * 5.6, Math.sin(a) * 6.4], 1, c3) }
      ell(0, 0, 2.6, 2.9, e >= 4 ? '#ffd870' : e === 1 ? '#8a9098' : c3, .8); if (e >= 5) glow(0, 0, 8, 'rgba(' + wglow(s) + ',.8)', .5);
    } else {
      if (e <= 0) { /* 藤牌 */ ell(0, 0, 7.6, 8.6, '#b0985e', 1.3); c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = .8; for (const r of [2, 4, 6]) { c.beginPath(); c.ellipse(0, 0, r, r * 1.14, 0, 0, TAU); c.stroke() } return }
      ell(0, 0, 8.4, 9.4, e >= 5 ? '#7a1c18' : e === 1 ? '#6a4a34' : '#4a2a20', 1.3); c.beginPath(); c.ellipse(0, 0, 7.2, 8.2, 0, 0, TAU); c.strokeStyle = e >= 3 ? c3 : e === 2 ? mix(c3, '#6a5a48', .5) : '#8a8478'; c.lineWidth = 1.1; c.stroke();
      if (e <= 2) { ell(0, 0, 2.4, 2.7, e === 2 ? mix(c3, '#8a8478', .5) : '#8a8478', .9); if (e === 2) for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; ell(Math.cos(a) * 4.8, Math.sin(a) * 5.4, .8, .8, '#8a8478', 0) } return }
      ell(-2.6, -1.6, 1.5, 1.1, '#f4dc8c', .6); ell(2.6, -1.6, 1.5, 1.1, '#f4dc8c', .6); ell(-2.6, -1.6, .5, .8, INK, 0); ell(2.6, -1.6, .5, .8, INK, 0);
      if (e >= 4) { c.beginPath(); c.moveTo(-4.4, 2.6); c.quadraticCurveTo(0, 5.4, 4.4, 2.6); c.strokeStyle = c3; c.lineWidth = 1.2; c.stroke(); poly([-2.6, 3.4, -1.8, 5.6, -1, 3.8], '#f4ecd8', .5); poly([2.6, 3.4, 1.8, 5.6, 1, 3.8], '#f4ecd8', .5); c.beginPath(); c.moveTo(-3, -4.6); c.quadraticCurveTo(0, -3, 3, -4.6); c.strokeStyle = c3; c.lineWidth = 1; c.stroke() } else lineC(-2.4, 3.4, 2.4, 3.4, c3, 1.2);
      if (e >= 5) { glow(-2.6, -1.6, 3.4, 'rgba(255,210,90,.9)', .7); glow(2.6, -1.6, 3.4, 'rgba(255,210,90,.9)', .7) }
    }
  }
  /* 近侧的手臂、盾、弓、兵器 */
  function front(K, A1, A2, SH1, wa, bowK, draw_, gk) {
    const { G, t } = K, wp = G.wp, H1 = [A1[4], A1[5]], H2 = [A2[4], A2[5]], isBow = wp && (wp.k === 'bow' || wp.k === 'jiaogong');
    if (wp && wp.off === 'dagger') { c.save(); c.translate(H2[0], H2[1]); c.rotate(FINE && K.B.rig4 ? -.91 : .9); weapon(wp, t, 0, 1); c.restore(); hand(K, A2, 1, 1) }
    else if (wp && wp.off) { c.save(); c.translate(H2[0] + 3.5, H2[1] - 1); fr(0, 0, 1); shield(wp, t); fr(0, 0, 1); deco(wp, 'shd', wp, t); c.restore() }
    if (isBow) { c.save(); c.translate(H2[0], H2[1]); c.rotate(lerp(.32, 0, bowK)); weapon(wp, t, draw_); c.restore(); hand(K, A2, 1, 1) }
    arm(K, A1, 0); pauldron(K, SH1); if(!G.shoulder)deco(G.chest, 'paul', G.chest, K, SH1[0] - 2.2, SH1[1] + 1.6);
    if (wp && !isBow) { c.save(); c.translate(H1[0], H1[1]); c.rotate(wa); weapon(wp, t, gk); c.restore() }
    hand(K, A1, 0);
  }
  /* ================= 团本紫装（帮手「卯」，2026-12-15） =================
     幽都狱四凶（梼杌、穷奇、浑沌、饕餮）掉的紫装，一件一种画法（画法名 u 就写装备 id）。样子照 15_raid.js 里每件的 d 和 RAID_THEME（主题色、标志物）；
     背包图标在 33_icon.js 的 ITEM_ART 末尾「团本紫装」一段，两处一套颜色、一套标志物。
     比蓝装华丽一档：轮廓更大（獠牙、兽角、小翼、大披风、飘带）、层次更多（叠片、描金、回纹）、带一点会动的光（刃上走过一道流光、紫晶一明一暗、飘带和羽毛飘）。
     穿齐了是一套：每件都有「幽都」的两样东西——一道描金、一粒会呼吸的紫晶（ygem）；不管四凶哪一只掉的，凑一身都对得上。
     东土的人穿：剑是青铜大刀、盾是圆的，胸甲是札甲，袍子是交领、肩上是云肩（s.E 为 1）。
     挂进旧流程的地方都是单独一行（搜「团本紫装（卯）」）：spec、headMeta、hand、leg、boot、flaps、skirt（下裳、下摆）、back（披风、远侧肩）、arm、pauldron、shield。
     给以后的团本紫装加设计：WEAR_U 加一行 id: { u: id, pal: [主, 暗, 饰, 第四色], x: {盖掉算出来的几项，比如 cape 披风、acc 披风色} }，再按部位往下面同名的表里加画法：
       头 UHEAD + UHM（盖不盖头发、头顶留多高）｜胸 UCH（ph 0 胸口、1 外面）+ UPAUL 肩 + UBACK 远侧肩 + UCAPE 披风 + UARM 袖口 + USKIRT 袍子下摆
       手 UHAND（小臂）+ UHAND2（拳头上面）｜腿 ULEG（腿）+ UFLAP（腰下的裙甲）+ UPAN（长袍里的下裳）｜鞋 UBOOT｜兵器 UWP + USHD（盾） */
  const YG = '#f2c452', YGD = '#a8782a', VIO = '#c58cff';
  const TWC = { iron: '#5d636b', ironD: '#3b4047', rust: '#a8442a', tusk: '#ecdcae', tuskD: '#bba070', link: '#4a4f57', linkF: '#2a2d32', hide: '#b0652e', hideD: '#6e3a1a', stripe: '#1c1816', hemp: '#8e887c', hempD: '#5e5950', ochre: '#7a4628', fur: '#ecd6a4' };      // 梼杌：铁灰、锈红；獠牙、虎足、断开的狱门铁链
  const QQC = { bk: '#263644', bkD: '#151f29', bkL: '#4a6880', wh: '#eef4f4', teal: '#58a0b0' };                                                                       // 穷奇：青黑、风白；翼羽、硬毛、旋风纹
  const HDC = { red: '#d03a24', redD: '#82180f', redL: '#ff8a50', ink: '#18151c', inkL: '#3a3542' };                                                                   // 浑沌：丹红、墨黑；无面的圆团、四只小翼、飘带
  const TTC = { horn: '#6a9878', brz: '#4f7d62', brzD: '#2c4a3a', brzL: '#86b894', blood: '#b01c1c', bloodL: '#e2452e', gilt: '#c09a50', giltL: '#ecd08a', tooth: '#f4ecd8', hide: '#2f4a38' };      // 饕餮：青铜绿、血红；兽面纹、巨口獠牙、鼎
  Object.assign(WEAR_U, {
    r1_hands: { u: 'r1_hands', pal: [TWC.hemp, TWC.hempD, YG, TWC.rust] }, r1_hands2: { u: 'r1_hands2', pal: [TWC.hide, TWC.hideD, YG, TWC.rust] }, r1_hands3: { u: 'r1_hands3', pal: [TWC.iron, TWC.ironD, YG, TWC.rust] },
    r1_feet: { u: 'r1_feet', pal: [TWC.ochre, '#4a2a16', YG, TWC.rust] }, r1_feet2: { u: 'r1_feet2', pal: [TWC.hide, TWC.hideD, YG, TWC.rust] }, r1_feet3: { u: 'r1_feet3', pal: [TWC.iron, TWC.ironD, YG, TWC.rust] },
    r2_legs: { u: 'r2_legs', pal: [QQC.bk, QQC.bkD, QQC.wh, QQC.teal] }, r2_legs2: { u: 'r2_legs2', pal: [QQC.bk, QQC.bkD, QQC.wh, QQC.teal] }, r2_legs3: { u: 'r2_legs3', pal: [QQC.bk, QQC.bkD, QQC.wh, YG], x: { pants: QQC.bkD, pantsF: '#10171e' } },
    r2_bow: { u: 'r2_bow', pal: [QQC.bk, QQC.bkD, QQC.wh, YG] }, r2_dagger: { u: 'r2_dagger', pal: ['#3c5062', QQC.bkD, QQC.wh, QQC.teal] },
    r3_head: { u: 'r3_head', pal: [HDC.red, HDC.redD, YG, HDC.ink] }, r3_head2: { u: 'r3_head2', pal: [HDC.red, HDC.redD, YG, HDC.ink] }, r3_head3: { u: 'r3_head3', pal: [HDC.ink, HDC.inkL, HDC.red, YG] },
    r3_staff: { u: 'r3_staff', pal: [HDC.red, HDC.redD, YG, HDC.ink] },
    r4_chest: { u: 'r4_chest', pal: [TTC.brz, TTC.brzD, TTC.blood, TTC.gilt], x: s => ({ cape: s.E ? 0 : 3, acc: TTC.blood }) },
    r4_chest2: { u: 'r4_chest2', pal: [TTC.hide, '#1a2c20', TTC.gilt, TTC.blood], x: { acc: TTC.blood } },
    r4_chest3: { u: 'r4_chest3', pal: [TTC.brz, TTC.brzD, TTC.gilt, TTC.blood], x: { cape: 3, acc: TTC.blood } },
    r4_sword: { u: 'r4_sword', pal: [TTC.brz, TTC.brzD, TTC.gilt, TTC.blood] }, r4_mace: { u: 'r4_mace', pal: [TTC.brz, TTC.brzD, TTC.gilt, TTC.blood] },
  });

  /* —— 紫装用的小零件 —— */
  const frac = v => v - Math.floor(v);
  const dirA = A => { const dx = A[4] - A[2], dy = A[5] - A[3], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l; return { ux, uy, nx: -uy, ny: ux, a: Math.atan2(uy, ux) } };
  /* 幽都紫晶：每件团本紫装都嵌一粒，一明一暗地呼吸 */
  function ygem(x, y, r, t, far) { const b = .5 + .5 * Math.sin(t * 2.3 + x * .21 + y * .13); if (!far) glow(x, y, r * 3.4, 'rgba(190,120,255,.9)', .22 + .3 * b); poly([x, y - r * 1.35, x + r, y, x, y + r * 1.35, x - r, y], far ? '#7a52a8' : VIO, .7); if (!far) poly([x, y - r * 1.35, x + r * .45, y - r * .35, x, y - r * .1, x - r * .45, y - r * .3], 'rgba(255,255,255,' + (.45 + .35 * b).toFixed(2) + ')', 0) }
  /* 走过刃面的一道流光：path() 描出刃的形状，斜斜的一道光从 y0 走到 y1，两秒多一趟 */
  function sheen(path, y0, y1, t, rgb, w) { const k = frac(t * .38 + .2) * 1.6; if (k > 1) return; const y = lerp(y0, y1, k), a = Math.sin(k * PI); c.save(); path(); c.clip(); c.transform(1, -.32, 0, 1, 0, 0); const g = c.createLinearGradient(0, y - w, 0, y + w); g.addColorStop(0, 'rgba(' + rgb + ',0)'); g.addColorStop(.5, 'rgba(' + rgb + ',' + (.85 * a).toFixed(2) + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(-40, y - w, 80, w * 2); c.restore() }
  /* 一节一节的铁链：从 (x,y) 朝 ang 排 n 节；broken：最后一节崩断，断口锈红、冒一点火星 */
  function chainL(x, y, ang, n, col, rust, broken, far, t, k) {
    k = k || 1; const ux = Math.cos(ang), uy = Math.sin(ang), st = 2.45 * k; c.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const cx = x + ux * st * (i + .5), cy = y + uy * st * (i + .5), last = broken && i === n - 1;
      c.save(); c.translate(cx, cy); c.rotate(ang); c.scale(k, k);
      if (i % 2 && !last) { c.beginPath(); c.moveTo(-1.8, 0); c.lineTo(1.8, 0); c.strokeStyle = INK; c.lineWidth = 2.6; c.stroke(); c.strokeStyle = col; c.lineWidth = 1.2; c.stroke() }
      else { c.beginPath(); c.ellipse(0, 0, 1.9, 1.3, 0, last ? .8 : 0, last ? TAU - .25 : TAU); c.strokeStyle = INK; c.lineWidth = 2.4; c.stroke(); c.strokeStyle = col; c.lineWidth = 1.05; c.stroke(); if (!far && !last) { c.fillStyle = rust; c.beginPath(); c.arc(-.9, .7, .55, 0, TAU); c.fill() } }
      if (last) { c.fillStyle = rust; c.beginPath(); c.arc(1.5, .85, .85, 0, TAU); c.fill(); if (!far) glow(1.6, .9, 3.4, 'rgba(255,110,50,.9)', .3 + .25 * Math.sin(t * 5 + x)) }
      c.restore();
    }
  }
  /* 一颗弯獠牙：根在 (x,y)，朝 ang 长 l，根宽 w；bend 1 往（朝 ang 看的）左手边弯，-1 往右 */
  function tuskP(x, y, ang, l, w, col, colD, bend) {
    const b = bend === undefined ? 1 : bend, out = () => { c.beginPath(); c.moveTo(0, -w); c.quadraticCurveTo(l * .6, -w * .8 - b * l * .1, l, -b * l * .3); c.quadraticCurveTo(l * .5, w * .6 - b * l * .06, 0, w); c.closePath() };
    c.save(); c.translate(x, y); c.rotate(ang); out(); c.fillStyle = col; c.fill();
    if (colD) { c.beginPath(); c.moveTo(0, w * .2); c.quadraticCurveTo(l * .55, w * .3 - b * l * .08, l * .96, -b * l * .29); c.quadraticCurveTo(l * .5, w * .6 - b * l * .06, 0, w); c.closePath(); c.fillStyle = colD; c.fill() }
    out(); fs(null, .85); c.restore();
  }
  /* 一只弯爪：根在 (x,y)，朝 ang，爪尖往下勾 */
  function clawP(x, y, ang, l, col, w) { w = w || 1.1; c.save(); c.translate(x, y); c.rotate(ang); c.beginPath(); c.moveTo(0, -w); c.quadraticCurveTo(l * .75, -w * 1.1, l, l * .38); c.quadraticCurveTo(l * .55, w * .3, 0, w); c.closePath(); fs(col, .8); c.restore() }
  /* 一根硬毛：根在 (x,y)，朝 ang 长 l */
  function quillP(x, y, ang, l, col, w) { w = w || .75; const ux = Math.cos(ang), uy = Math.sin(ang); poly([x - uy * w, y + ux * w, x + ux * l, y + uy * l, x + uy * w, y - ux * w], col, .6) }
  /* 一只小翼：几片羽从 (x,y) 呈扇形朝 ang 展开，长 l；flap 让它扇 */
  function wingP(x, y, ang, l, col, edge, n, t, flap) {
    n = n || 3; c.save(); c.translate(x, y); c.rotate(ang + (flap ? Math.sin(t * 5.2 + x * .3) * .13 : 0));
    for (let i = n - 1; i >= 0; i--) { const m = (n - 1) * .5, a = (i - m) * .36, ll = l * (1 - Math.abs(i - m) * .2); c.save(); c.rotate(a); c.beginPath(); c.moveTo(0, -1.3); c.quadraticCurveTo(ll * .55, -ll * .24, ll, 0); c.quadraticCurveTo(ll * .6, ll * .14, 0, 1.3); c.closePath(); fs(i % 2 ? dk(col, .78) : col, .85); if (edge) { c.beginPath(); c.moveTo(ll * .42, -ll * .15); c.quadraticCurveTo(ll * .8, -ll * .08, ll, 0); c.strokeStyle = edge; c.lineWidth = .8; c.stroke() } c.restore() }
    c.restore();
  }
  /* 旋风纹：一个往里收的小涡卷 */
  function swirlP(x, y, r, col, lw, rot) { c.save(); c.translate(x, y); c.rotate(rot || 0); c.beginPath(); for (let i = 0; i <= 20; i++) { const a = i * .42, rr = r * (1 - i / 24); i ? c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : c.moveTo(Math.cos(a) * rr, Math.sin(a) * rr) } c.strokeStyle = col; c.lineWidth = lw || .8; c.lineCap = 'round'; c.stroke(); c.restore() }
  /* 飘带：根在 (x,y)，往后（-x，转 ang）飘出 l，宽 w；ph 错开相位，droop 往下垂多少。返回带尾的位置 */
  function ribbonP(x, y, l, w, t, col, edge, ph, droop, ang) {
    const n = 9, Q = [], dr = droop === undefined ? .45 : droop, ca = Math.cos(ang || 0), sa = Math.sin(ang || 0);
    for (let i = 0; i <= n; i++) { const k = i / n, lx = -l * k, ly = dr * l * k * k + Math.sin(t * 3.1 - k * 4.4 + (ph || 0)) * 2.4 * k; Q.push([x + lx * ca - ly * sa, y + lx * sa + ly * ca]) }
    const W = i => w * (1 - i / n * .35) / 2, N = i => { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(n, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l2 = Math.hypot(dx, dy) || 1; return [-dy / l2, dx / l2] };
    c.beginPath(); for (let i = 0; i <= n; i++) { const [nx, ny] = N(i), h = W(i); i ? c.lineTo(Q[i][0] + nx * h, Q[i][1] + ny * h) : c.moveTo(Q[i][0] + nx * h, Q[i][1] + ny * h) } for (let i = n; i >= 0; i--) { const [nx, ny] = N(i), h = W(i); c.lineTo(Q[i][0] - nx * h, Q[i][1] - ny * h) } c.closePath(); fs(col, .9);
    if (edge) { c.beginPath(); Q.forEach(([px, py], i) => i ? c.lineTo(px, py) : c.moveTo(px, py)); c.strokeStyle = edge; c.lineWidth = .7; c.stroke() }
    return Q[n];
  }
  /* 一根两头粗细不同的弯东西（兽角）：沿三次曲线 p = [x0,y0, c1x,c1y, c2x,c2y, x1,y1] 从 w0 收到 w1；rings 在哪几处描一道箍 */
  function taper(p, w0, w1, col, lw, rings, rcol, tip) {
    const n = 16, L = [], R = [];
    for (let i = 0; i <= n; i++) { const k = i / n, a = 1 - k, x = a * a * a * p[0] + 3 * a * a * k * p[2] + 3 * a * k * k * p[4] + k * k * k * p[6], y = a * a * a * p[1] + 3 * a * a * k * p[3] + 3 * a * k * k * p[5] + k * k * k * p[7], dx = 3 * a * a * (p[2] - p[0]) + 6 * a * k * (p[4] - p[2]) + 3 * k * k * (p[6] - p[4]), dy = 3 * a * a * (p[3] - p[1]) + 6 * a * k * (p[5] - p[3]) + 3 * k * k * (p[7] - p[5]), l = Math.hypot(dx, dy) || 1, w = lerp(w0, w1, k); L.push([x - dy / l * w, y + dx / l * w]); R.push([x + dy / l * w, y - dx / l * w]) }
    const out = () => { c.beginPath(); L.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); for (let i = n; i >= 0; i--) c.lineTo(R[i][0], R[i][1]); c.closePath() };
    out(); c.fillStyle = col; c.fill();
    if (tip) { const i0 = Math.round(n * .68); c.beginPath(); for (let i = i0; i <= n; i++) i > i0 ? c.lineTo(L[i][0], L[i][1]) : c.moveTo(L[i][0], L[i][1]); for (let i = n; i >= i0; i--) c.lineTo(R[i][0], R[i][1]); c.closePath(); c.fillStyle = tip; c.fill() }
    c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = .8; c.beginPath(); for (let i = 1; i < n - 2; i++) { const mx = L[i][0] * .7 + R[i][0] * .3, my = L[i][1] * .7 + R[i][1] * .3; i > 1 ? c.lineTo(mx, my) : c.moveTo(mx, my) } c.stroke();
    if (rings) for (const k of rings) { const i = Math.round(k * n); lineC(L[i][0], L[i][1], R[i][0], R[i][1], rcol || 'rgba(0,0,0,.35)', .9) }
    out(); fs(null, lw === undefined ? 1.1 : lw);
  }
  /* 一排回纹（云雷纹）：从 x0 到 x1、在 y 上，每格 h */
  function leiwen(x0, x1, y, h, col, lw) { c.strokeStyle = col; c.lineWidth = lw || .7; c.lineCap = 'butt'; for (let x = x0; x + h <= x1 + .01; x += h) { const q = h * .38, m = x + h * .5; c.beginPath(); c.moveTo(m - q, y + q); c.lineTo(m - q, y - q); c.lineTo(m + q, y - q); c.lineTo(m + q, y + q * .35); c.lineTo(m - q * .15, y + q * .35); c.lineTo(m - q * .15, y - q * .1); c.stroke() } c.lineCap = 'round' }
  /* 盘成一圈的兽角（像羊角那样卷）：圈心 (x,y)、外圈半径 R、根宽 w0；从后下方起，翻过顶、在前面往里卷；rcol 一道道角棱 */
  function coilHorn(x, y, R, w0, col, rcol) {
    const n = 30, L = [], Q = [];
    for (let i = 0; i <= n; i++) { const k = i / n, a = PI * .8 + k * PI * 1.75, rr = R * (1 - k * .6), w = w0 * (1 - k * .8); L.push([x + Math.cos(a) * (rr + w), y + Math.sin(a) * (rr + w)]); Q.push([x + Math.cos(a) * (rr - w), y + Math.sin(a) * (rr - w)]) }
    c.beginPath(); L.forEach(([px, py], i) => i ? c.lineTo(px, py) : c.moveTo(px, py)); for (let i = n; i >= 0; i--) c.lineTo(Q[i][0], Q[i][1]); c.closePath(); fs(col, 1.2);
    c.strokeStyle = rcol; c.lineWidth = .8; for (let i = 3; i < n - 2; i += 3) { c.beginPath(); c.moveTo(L[i][0], L[i][1]); c.lineTo(Q[i][0], Q[i][1]); c.stroke() }
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = .9; c.beginPath(); for (let i = 2; i < n * .6; i++) { const mx = L[i][0] * .68 + Q[i][0] * .32, my = L[i][1] * .68 + Q[i][1] * .32; i > 2 ? c.lineTo(mx, my) : c.moveTo(mx, my) } c.stroke();
  }
  /* 饕餮面：正面的兽面纹，中心 (x,y)、k 倍（宽约 ±6.6k、高约 -5.6k～6k）。o：base 底、line 卷角和鼻梁、eye 眼、pupil 眼珠、open 张着嘴（口里一线血红 red、两排牙 tooth） */
  function ttMask(x, y, k, o, t) {
    c.save(); c.translate(x, y); c.scale(k, k); const lw = 1 / k;
    if (o.base) { c.beginPath(); c.moveTo(-6.2, -3.4); c.quadraticCurveTo(0, -5.8, 6.2, -3.4); c.quadraticCurveTo(7, 1.4, 4.6, 4.8); c.quadraticCurveTo(0, 7.4, -4.6, 4.8); c.quadraticCurveTo(-7, 1.4, -6.2, -3.4); c.closePath(); fs(o.base, 1.1 * lw) }
    for (const sg of [-1, 1]) { c.beginPath(); c.moveTo(sg * .9, -2.8); c.bezierCurveTo(sg * 2.6, -5.8, sg * 6.8, -5.6, sg * 6.5, -2.4); c.bezierCurveTo(sg * 6.3, -.3, sg * 3.7, -.7, sg * 4.1, -2.4); c.bezierCurveTo(sg * 4.4, -3.4, sg * 5.6, -3.1, sg * 5.3, -2.2); c.strokeStyle = INK; c.lineWidth = 2.7 * lw; c.lineCap = 'round'; c.stroke(); c.strokeStyle = o.line; c.lineWidth = 1.3 * lw; c.stroke() }
    for (const sg of [-1, 1]) { c.beginPath(); c.moveTo(sg * 1.1, -.7); c.quadraticCurveTo(sg * 2.5, -2.3, sg * 3.9, -.5); c.quadraticCurveTo(sg * 2.5, .5, sg * 1.1, -.7); c.closePath(); fs(o.eye, .9 * lw); ell(sg * 2.55, -.8, .62, .78, o.pupil || INK, 0); ell(sg * 2.55 + .25, -1.05, .22, .22, '#fff', 0) }
    poly([-.75, -3.3, .75, -3.3, 1.1, .8, 0, 1.5, -1.1, .8], o.line, .9 * lw);
    if (o.open) {
      const mouth = () => { c.beginPath(); c.moveTo(-4.9, 1.7); c.quadraticCurveTo(0, .5, 4.9, 1.7); c.quadraticCurveTo(4.2, 6, 0, 6.2); c.quadraticCurveTo(-4.2, 6, -4.9, 1.7); c.closePath() };
      mouth(); fs(o.maw || '#2a0606', 1.1 * lw); c.save(); mouth(); c.clip();
      c.beginPath(); c.moveTo(-3.9, 3.8); c.quadraticCurveTo(0, 4.7, 3.9, 3.8); c.strokeStyle = o.red; c.lineWidth = 1.5 * lw; c.stroke(); glow(0, 4, 4.6, 'rgba(255,60,40,.9)', .3 + .2 * Math.sin((t || 0) * 3));
      for (let i = 0; i < 5; i++) { const x0 = -3.6 + i * 1.8, yt = 1.1 + .025 * x0 * x0, yb = 6.1 - .12 * x0 * x0; poly([x0 - .65, yt - .2, x0, yt + 1.5, x0 + .65, yt - .2], o.tooth, .45 * lw); if (i < 4) poly([x0 + .9 - .6, yb + .2, x0 + .9, yb - 1.3, x0 + .9 + .6, yb + .2], o.tooth, .45 * lw) }
      c.restore(); mouth(); fs(null, 1.1 * lw);
      for (const sg of [-1, 1]) poly([sg * 3.5, 1.3, sg * 4.5, 1.6, sg * 3.9, 4.8], o.tooth, .7 * lw);
    } else { c.beginPath(); c.moveTo(-4.4, 2.4); c.quadraticCurveTo(0, 4, 4.4, 2.4); c.strokeStyle = INK; c.lineWidth = 2.4 * lw; c.stroke(); c.strokeStyle = o.line; c.lineWidth = 1.1 * lw; c.stroke(); for (const sg of [-1, 1]) poly([sg * 2.8, 2.9, sg * 3.6, 2.6, sg * 3.3, 4.6], o.tooth || '#f4ecd8', .6 * lw) }
    c.restore();
  }
  /* 大披风：外面 col、翻过来的里子 lin、下摆一道描金带回纹 trim；len 1 拖到脚跟；teeth：下摆一排白牙 */
  function bigCape(ch, K, col, lin, trim, len, teeth) {
    const { t, mv, flut, sw, hw, hipY, shY } = K, w = Math.sin(t * 2.4) * 1.7 + mv * 3.2 + flut * 2.6;
    const Ax = -hw * .1 - w * .3, Ay = lerp(hipY + 4, -2.2, len) - flut * 2, Bx = -hw - 6 - 4 * len - w * (1.2 + .6 * len), By = lerp(hipY + 3, -1.2, len) - flut * 4 * len, Mx = (Ax + Bx) / 2, My = Math.max(Ay, By) + 1.8;
    const path = () => { c.beginPath(); c.moveTo(-sw * .82, shY + 1); c.lineTo(sw * .32, shY + 1); c.quadraticCurveTo(hw * .3, lerp(shY, hipY, .6), Ax, Ay); c.quadraticCurveTo(Mx, My, Bx, By); c.quadraticCurveTo(-sw - 6 - w * .7, lerp(shY + 8, hipY, len), -sw * .82, shY + 1); c.closePath() };
    path(); fs(col, 1.3); c.save(); path(); c.clip();
    if (FINE) capeLight(sw, shY, Bx, By, w);
    c.beginPath(); c.moveTo(-sw * .82, shY + 1); c.quadraticCurveTo(-sw - 6 - w * .7, lerp(shY + 8, hipY, len), Bx, By); c.lineTo(Bx + 1.8, By - .6); c.quadraticCurveTo(-sw - 4.6 - w * .65, lerp(shY + 9, hipY, len), -sw * .72, shY + 2.4); c.closePath(); c.fillStyle = lin; c.fill();
    c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 1; for (const k of [.35, .68]) { c.beginPath(); c.moveTo(lerp(-sw * .6, sw * .1, k), shY + 5); c.quadraticCurveTo(lerp(-sw - 3 - w, -hw, k), lerp(shY + 12, hipY + 5, len), lerp(Bx, Ax, k), lerp(By, Ay, k) - 2); c.stroke() }
    c.beginPath(); c.moveTo(Ax, Ay); c.quadraticCurveTo(Mx, My, Bx, By); c.strokeStyle = INK; c.lineWidth = 6.4; c.stroke(); c.strokeStyle = trim; c.lineWidth = 4.6; c.stroke();
    c.strokeStyle = dk(col, .55); c.lineWidth = .6; for (let i = 1; i < 9; i++) { const k = i / 9, a = 1 - k, x = a * a * Ax + 2 * a * k * Mx + k * k * Bx, y = a * a * Ay + 2 * a * k * My + k * k * By - 1.15; c.strokeRect(x - .55, y - .55, 1.1, 1.1) }
    c.restore(); path(); fs(null, 1.3);
    if (teeth) for (let i = 1; i < 6; i++) { const k = i / 6, a = 1 - k, x = a * a * Ax + 2 * a * k * Mx + k * k * Bx, y = a * a * Ay + 2 * a * k * My + k * k * By; poly([x - .9, y - .2, x, y + 2.2, x + .9, y - .2], TTC.tooth, .6) }
  }

  /* ================= 梼杌：手、鞋 ================= */
  Object.assign(UHAND, {
    /* 断锁缠手（布）：灰麻布一圈圈缠到小臂，腕口一道金箍嵌紫晶；腕上拴着一截狱门断链垂下来，断口锈红、冒一点火星 */
    r1_hands(s, K, A, far, q) {
      const lim = K.lim, hx = A[4], hy = A[5], d = dirA(A), p0 = along(A, .1), w = 2.6 * lim;
      limb([p0[0], p0[1], hx, hy], 5.2 * lim, far ? s.caf : s.ca);
      c.strokeStyle = far ? 'rgba(0,0,0,.35)' : s.c2; c.lineWidth = .9; c.lineCap = 'round';
      for (let i = 1; i < 7; i++) { const k = i / 7.4, x = lerp(p0[0], hx, k), y = lerp(p0[1], hy, k); c.beginPath(); c.moveTo(x - d.nx * w - d.ux * 1.3, y - d.ny * w - d.uy * 1.3); c.lineTo(x + d.nx * w + d.ux * .7, y + d.ny * w + d.uy * .7); c.stroke() }
      cuffBand(A, .13, 3 * lim, INK, 3.6); cuffBand(A, .13, 2.9 * lim, s.c3, 1.9);
      if (!far) { const m = along(A, .13); ygem(m[0], m[1], .8, K.t, 1) }
      const m2 = along(A, .72); chainL(m2[0] - d.nx * w * .5, m2[1] - d.ny * w * .5, PI / 2 + .15 + Math.sin(K.t * 2.4 + (far ? 1.3 : 0)) * .3, far ? 3 : 4, far ? TWC.linkF : TWC.link, s.c4, 1, far, K.t);
    },
    /* 虎足护手（皮）：锈黄的虎皮带黑纹，袖口翻一圈虎毛，腕上一圈锈红铆钉；指尖是弯弯的黑爪、手背嵌紫晶（UHAND2） */
    r1_hands2(s, K, A, far, q) {
      const lim = K.lim, hx = A[4], hy = A[5], d = dirA(A), p0 = along(A, .2);
      limb([p0[0], p0[1], hx, hy], 5.3 * lim, far ? s.caf : s.ca);
      c.strokeStyle = TWC.stripe; c.lineWidth = 1.3; c.lineCap = 'round';
      for (const k of [.36, .55, .74]) { const x = lerp(p0[0], hx, k), y = lerp(p0[1], hy, k), w = 2.7 * lim; c.beginPath(); c.moveTo(x - d.nx * w, y - d.ny * w); c.quadraticCurveTo(x - d.nx * w * .2 + d.ux * 1.6, y - d.ny * w * .2 + d.uy * 1.6, x + d.nx * w * .25, y + d.ny * w * .25); c.stroke() }
      fur(p0[0] - d.nx * 3.3 * lim, p0[1] - d.ny * 3.3 * lim, p0[0] + d.nx * 3.3 * lim, p0[1] + d.ny * 3.3 * lim, 5, 2.8, far ? '#a88a5a' : TWC.fur, -d.ux, -d.uy, .9);
      cuffBand(A, .88, 2.8 * lim, INK, 3.4); cuffBand(A, .88, 2.75 * lim, s.c4, 2);
      if (!far) { const m = along(A, .88); for (const sg of [-1, 0, 1]) ell(m[0] + d.nx * sg * 1.8 * lim, m[1] + d.ny * sg * 1.8 * lim, .55, .55, s.c3, 0) }
    },
    /* 猪牙铁拳（板）：铁灰的喇叭口护腕，两层叠片，外层刻一溜锁链纹，金沿、锈红铆钉、嵌紫晶；指节上并排四颗发黄的猪獠牙（UHAND2） */
    r1_hands3(s, K, A, far, q) {
      const lim = K.lim, hx = A[4], hy = A[5], d = dirA(A), w0 = 4.8 * lim, w1 = 2.8 * lim, P2 = (p, w) => [p[0] - d.nx * w, p[1] - d.ny * w, p[0] + d.nx * w, p[1] + d.ny * w];
      const a0 = P2(along(A, .26), w0), a1 = P2([hx, hy], w1); poly([a0[0], a0[1], a0[2], a0[3], a1[2], a1[3], a1[0], a1[1]], far ? s.caf : s.ca, 1.2);
      const b0 = P2(along(A, .58), lerp(w0, w1, .42)); poly([b0[0], b0[1], b0[2], b0[3], a1[2], a1[3], a1[0], a1[1]], far ? dk(s.c1, .7) : lt(s.c1, .1), 1);
      if (!far) { c.strokeStyle = s.c2; c.lineWidth = .9; for (const k of [.68, .8]) { const m = along(A, k); c.save(); c.translate(m[0], m[1]); c.rotate(d.a + (k > .7 ? PI / 2 : 0)); c.beginPath(); c.ellipse(0, 0, 1.6, .85, 0, 0, TAU); c.stroke(); c.restore() } }
      lineC(a0[0], a0[1], a0[2], a0[3], INK, 3.4); lineC(a0[0], a0[1], a0[2], a0[3], s.c3, 1.8);
      if (!far) { const m = along(A, .3); for (const sg of [-1, 1]) ell(m[0] + d.nx * sg * 3.1 * lim, m[1] + d.ny * sg * 3.1 * lim, .65, .65, s.c4, .5); const g = along(A, .42); ygem(g[0], g[1], .85, K.t, 1) }
    },
  });
  const UHAND2 = {
    r1_hands(s, K, A, far, r) { const hx = A[4], hy = A[5], d = dirA(A); lineC(hx - d.nx * r * .95 - d.ux * .6, hy - d.ny * r * .95 - d.uy * .6, hx + d.nx * r * .95 + d.ux * .9, hy + d.ny * r * .95 + d.uy * .9, far ? 'rgba(0,0,0,.35)' : s.c2, 1.1); if (!far) { c.save(); c.translate(hx - d.ux * .3, hy - d.uy * .3); c.rotate(d.a + PI / 2); c.beginPath(); c.ellipse(0, 0, 1.8, 1.15, 0, 0, TAU); c.strokeStyle = INK; c.lineWidth = 2.3; c.stroke(); c.strokeStyle = '#6a7078'; c.lineWidth = 1; c.stroke(); c.restore() } },
    r1_hands2(s, K, A, far, r) { const hx = A[4], hy = A[5], d = dirA(A); for (const k of [-1.2, -.4, .4, 1.2]) clawP(hx + d.ux * r * .55 + d.nx * k * 1.25, hy + d.uy * r * .55 + d.ny * k * 1.25, d.a + k * .12, 4.2 * K.lim, far ? '#141110' : TWC.stripe, .85); if (!far) { lineC(hx - d.nx * r * .7, hy - d.ny * r * .7, hx - d.nx * r * .1 + d.ux, hy - d.ny * r * .1 + d.uy, TWC.stripe, 1.1); ygem(hx - d.ux * .6 + d.nx * .8, hy - d.uy * .6 + d.ny * .8, .75, K.t, 1) } },
    r1_hands3(s, K, A, far, r) { const hx = A[4], hy = A[5], d = dirA(A); for (const k of [-1.35, -.45, .45, 1.35]) tuskP(hx + d.ux * r * .45 + d.nx * k * 1.3, hy + d.uy * r * .45 + d.ny * k * 1.3, d.a - .25 + k * .1, 5.4 * K.lim, .95, far ? dk(TWC.tusk, .75) : TWC.tusk, far ? null : TWC.tuskD, 1) },
  };
  const UBOOT = {
    /* 傲狠布履（布）：暗赭厚布鞋、翘头、厚底描金；鞋头绣一张龇獠牙的兽面；鞋帮后头拖着一小段断链；脚腕金箍嵌紫晶 */
    r1_feet(s, K, P, far, H) {
      const L = K.lim, fx = P[4], fy = P[5], ca = far ? s.caf : s.ca, t = K.t;
      chainL(lerp(P[2], fx, .8) - 2 * L, lerp(P[3], fy, .8), PI * .72 + Math.sin(t * 2.8 + fx * .07) * .2, 2, far ? TWC.linkF : TWC.link, s.c4, 1, far, t, .72);
      H.shaft(.72, .88, 4.9, ca); H.toe(ca, .5, 1);
      poly([fx - 3 * L, fy - 1.5, fx + 5.6 * L, fy - 1.5, fx + 6 * L, fy + .4, fx - 3.2 * L, fy + .4], '#2a1a10', 1); lineC(fx - 2.6 * L, fy - 1.6, fx + 5.4 * L, fy - 1.6, s.c3, .8);
      H.ring(.78, 2.6, INK, 3); H.ring(.78, 2.5, s.c3, 1.5);
      if (!far) { const bx = fx + 3.4 * L, by = fy - 3.1; ell(bx - .9, by, .8, .62, '#f0c860', .5); ell(bx + .9, by - .2, .7, .55, '#f0c860', .5); ell(bx - .8, by, .3, .4, INK, 0); ell(bx + 1, by - .2, .28, .36, INK, 0); lineC(bx - 1.9, by - 1.1, bx - .2, by - .9, s.c4, .8); for (const dx of [-.8, 1]) poly([bx + dx - .5, fy - 1.6, bx + dx, fy - 3.6, bx + dx + .5, fy - 1.6], TWC.tusk, .5) }
    },
    /* 难训皮靴（皮）：虎纹高筒皮靴、靴口翻毛；靴底做成兽足——靴头伸出三只黑爪；后跟翘一根短獠牙；脚腕一圈锈红铆钉嵌紫晶 */
    r1_feet2(s, K, P, far, H) {
      const L = K.lim, kx = P[2], ky = P[3], fx = P[4], fy = P[5], ca = far ? s.caf : s.ca, t = K.t, dx = fx - kx, dy = fy - ky, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
      tuskP(fx - 2.4 * L, fy - 2.6, PI + .75, 5.4 * L, 1.05, far ? dk(TWC.tusk, .75) : TWC.tusk, far ? null : TWC.tuskD, -1);
      H.shaft(.36, .82, 5.2, ca); H.toe(ca, .7);
      c.strokeStyle = TWC.stripe; c.lineWidth = 1.2; c.lineCap = 'round'; for (const k of [.48, .6]) { const x = lerp(kx, fx, k), y = lerp(ky, fy, k), w = 2.6 * L; c.beginPath(); c.moveTo(x - nx * w, y - ny * w); c.quadraticCurveTo(x + dx / l * 1.4, y + dy / l * 1.4, x + nx * w * .3, y + ny * w * .3); c.stroke() }
      { const x = fx + 1 * L, y = fy - 2.4; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 1.2, y - .7, x + 2.4, y + .1); c.stroke() }
      { const x = lerp(kx, fx, .36), y = lerp(ky, fy, .36); fur(x - nx * 3.1 * L, y - ny * 3.1 * L, x + nx * 3.1 * L, y + ny * 3.1 * L, 5, 2.6, far ? '#a88a5a' : TWC.fur, -dx / l, -dy / l, .9) }
      H.ring(.7, 2.6, INK, 3.2); H.ring(.7, 2.55, s.c4, 1.8);
      for (let i = 0; i < 3; i++) clawP(fx + (4.3 + i * .95) * L, fy - 2 + i * .6, .5 + i * .14, 2.9 * L, far ? '#141110' : TWC.stripe, .75);
      if (!far) { const x = lerp(kx, fx, .7), y = lerp(ky, fy, .7); for (const sg of [-1, 0, 1]) ell(x + nx * sg * 1.8 * L, y + ny * sg * 1.8 * L, .5, .5, s.c3, 0) }
    },
    /* 镇狱战靴（板）：铁灰重靴、金沿；靴面铸成虎足——三个趾节、三只短爪；脚踝锁着一圈狱门铁链，崩断的那头垂下来、断口锈红 */
    r1_feet3(s, K, P, far, H) {
      const L = K.lim, kx = P[2], ky = P[3], fx = P[4], fy = P[5], m = far ? s.caf : s.ca, t = K.t;
      H.shaft(0, .76, 5.7, m); H.toe(m, 1.1);
      H.ring(.06, 2.95, INK, 3.4); H.ring(.06, 2.9, s.c3, 1.9); H.ring(.32, 2.8, 'rgba(0,0,0,.35)', .8);
      for (let i = 0; i < 3; i++) { const x = fx + (2.5 + i * 1.6) * L, y = fy - 2.3 + i * .4; ell(x, y, 1.15 * L, 1.5, far ? dk(s.c1, .7) : lt(s.c1, .14), .8); clawP(x + .8 * L, fy - .9, .8, 2.3 * L, far ? '#1c1e22' : '#2a2d32', .7) }
      const ax = lerp(kx, fx, .56), ay = lerp(ky, fy, .56);
      lineC(ax - 3.1 * L, ay, ax + 3.1 * L, ay + .3, INK, 3.2); lineC(ax - 3.1 * L, ay, ax + 3.1 * L, ay + .3, far ? '#22252a' : '#30343a', 2);
      if (!far) { c.strokeStyle = '#7a8088'; c.lineWidth = .7; for (const dx of [-2, 0, 2]) { c.beginPath(); c.ellipse(ax + dx * L, ay + .15, .9 * L, .55, 0, 0, TAU); c.stroke() } }
      chainL(ax - 3 * L, ay + .3, PI * .62 + Math.sin(t * 2.6 + fx * .05) * .25, 2, far ? TWC.linkF : TWC.link, s.c4, 1, far, t, .6);
      if (!far) for (const k of [.2, .42]) ell(lerp(kx, fx, k) + 1.6 * L, lerp(ky, fy, k), .55, .55, s.c4, .4);
    },
  };

  /* ================= 穷奇：腿 ================= */
  const ULEG = {
    /* 逐风长裤（布）不穿长袍时：小腿上裁成一片片羽，羽尖一抹白 */
    r2_legs(s, K, P, far) { const kx = P[2], ky = P[3], fx = P[4], fy = P[5]; for (let i = 0; i < 3; i++) feather(lerp(kx, fx, .5) - 1.8 + i * 1.8, lerp(ky, fy, .5), PI + (i - 1) * .3 + Math.sin(K.t * 3 + i) * .1, 6.5, 1.7, far ? s.c2 : s.c1, s.c3) },
    /* 猬毛皮裤（皮）：青黑兽皮，膝上一簇白硬毛朝前上炸开，大腿后沿一排白毛朝后；膝上一枚金钉 */
    r2_legs2(s, K, P, far) {
      const lim = K.lim, kx = P[2], ky = P[3], W = far ? '#94a4a8' : s.c3;
      for (const k of [.2, .42, .64]) quillP(lerp(P[0], kx, k) - 2.3 * lim, lerp(P[1], ky, k), PI * .8, 3.8 * lim, W, .7);
      ell(kx + .5, ky, 2.9 * lim, 2.7 * lim, far ? '#0e151b' : s.c2, 1);
      for (let i = 0; i < 5; i++) quillP(kx + 1.2, ky - .4, -1.3 + i * .37, (5.2 - Math.abs(i - 2) * .7) * lim, W, .75);
      if (!far) ell(kx + .5, ky, .9, .9, YG, .5);
    },
    /* 翼虎腿甲（板）：青黑钢的大腿甲刻白旋风纹；膝甲是一对收拢的小翅，底下一块描金的膝盖嵌紫晶 */
    r2_legs3(s, K, P, far) {
      const lim = K.lim, kx = P[2], ky = P[3];
      limb([P[0], P[1] + 2, lerp(P[0], kx, .84), lerp(P[1], ky, .84)], 5.4 * lim, far ? s.c1f : s.c1);
      if (!far) swirlP(lerp(P[0], kx, .42) + .4, lerp(P[1], ky, .42), 1.9, s.c3, .7, 0);
      wingP(kx - .2, ky - .4, PI + .7, 6.8 * lim, far ? dk(s.c1, .7) : s.c1, far ? null : s.c3, 3, K.t);
      wingP(kx + .2, ky - .8, -PI / 2 - .5, 5.4 * lim, far ? dk(s.c1, .6) : lt(s.c1, .1), far ? null : s.c3, 3, K.t);
      ell(kx + .6, ky, 3.1 * lim, 2.9 * lim, far ? dk(s.c1, .75) : lt(s.c1, .12), 1.1);
      if (!far) { c.beginPath(); c.arc(kx + .6, ky, 2.1 * lim, PI * 1.05, PI * 1.95); c.strokeStyle = s.c4; c.lineWidth = 1; c.stroke(); ell(kx + .6, ky + .3, .8, .8, s.c4, .5) }
    },
  };
  const UFLAP = {
    /* 逐风长裤不穿长袍时：腰下一圈羽 */
    r2_legs(s, K, wy) { const { hw, leg } = K; for (let i = 0; i < 4; i++) feather(lerp(-hw * .9, hw * .8, i / 3), wy + .5, PI + (i - 1.5) * .14 + Math.sin(K.t * 2.6 + i) * .06, leg * .42, 2.1, i % 2 ? s.c2 : s.c1, s.c3) },
    /* 猬毛皮裤：两片青黑兽皮的护裙，下沿一排白硬毛朝下，金铆钉 */
    r2_legs2(s, K, wy) {
      const { hw, leg, ph, mv } = K, len = .44 * leg;
      for (let i = 0; i < 2; i++) { const x0 = lerp(-hw * .95, hw * .95, i / 2), x1 = lerp(-hw * .95, hw * .95, (i + 1) / 2), off = (i - .5) * .9 + Math.sin(ph + i) * mv * 1.2, y1 = wy + len;
        poly([x0, wy + .6, x1, wy + .6, x1 + off, y1, x0 + off, y1], i ? dk(s.c1, .86) : s.c1, 1.1); if (FINE) panelLight(x0, x1, off, wy + .6, y1, false);
        for (let j = 0; j < 4; j++) quillP(lerp(x0 + off, x1 + off, (j + .5) / 4), y1 - .4, PI / 2 + (j - 1.5) * .14, 3.3, s.c3, .7);
        ell((x0 + x1) / 2 + off * .5, wy + len * .4, .7, .7, YG, .5) }
    },
    /* 翼虎腿甲：三片青黑钢的裙甲，下沿收成羽尖、描白边，刻旋风纹；身后一片羽形的长甲；腰上描金、正中嵌紫晶。东土穿是札甲片、白绳编 */
    r2_legs3(s, K, wy) {
      const { hw, leg, ph, mv, t } = K, n = 3, len = .54 * leg, lam = s.k === 'lamellar';
      feather(-hw * .9, wy + 1, PI + .5 + Math.sin(ph) * mv * .1 + Math.sin(t * 2.2) * .04, len * 1.15, 2.6, s.c2, s.c3);
      for (let i = 0; i < n; i++) {
        const x0 = lerp(-hw, hw, i / n), x1 = lerp(-hw, hw, (i + 1) / n), off = (i - 1) + Math.sin(ph + i) * mv * 1.2, y1 = wy + len, xm = (x0 + x1) / 2 + off;
        poly([x0, wy + .6, x1, wy + .6, x1 + off, y1 - 2.4, xm, y1 + 1.2, x0 + off, y1 - 2.4], i % 2 ? dk(s.c1, .8) : s.c1, 1.1); if (FINE) panelLight(x0, x1, off, wy + .6, y1 - 2.4, true);
        c.strokeStyle = s.c3; c.lineWidth = .9; c.beginPath(); c.moveTo(x1 + off - .6, y1 - 2.6); c.lineTo(xm, y1 - .1); c.lineTo(x0 + off + .6, y1 - 2.6); c.stroke();
        if (lam) { c.strokeStyle = 'rgba(238,244,244,.7)'; c.lineWidth = .7; for (const v of [.3, .55]) { c.beginPath(); c.moveTo(lerp(x0, x0 + off, v) + .4, wy + len * v); c.lineTo(lerp(x1, x1 + off, v) - .4, wy + len * v); c.stroke() } }
        else swirlP(xm - off * .4, wy + len * .4, 1.5, 'rgba(238,244,244,.85)', .6, i);
      }
      lineC(-hw, wy + .9, hw, wy + .9, s.c4, 1.1); ell(0, wy + len * .28, .9, .9, s.c4, .5);
    },
  };
  const UPAN = {
    /* 逐风长裤（布）穿在长袍里：前襟里的下裳青黑，绣两个白旋风；下半截裁成一片片羽，羽尖一抹白，跟着走路飘 */
    r2_legs(s, K, px, py, wy, hemY) {
      swirlP(px(.45, .26), py(.26), 2.6, s.c3, .8, K.t * .6); swirlP(px(.64, .42), py(.42), 1.8, 'rgba(238,244,244,.7)', .7, -K.t * .5);
      for (let i = 0; i < 6; i++) { const u = (i + .5) / 6; feather(px(u, .48), py(.48), PI + (u - .5) * .3 + Math.sin(K.t * 3.2 + i * 1.3) * .08, (py(1) - py(.48)) * 1.08, 1.9, i % 2 ? s.c2 : lt(s.c1, .1), s.c3) }
    },
  };

  /* ================= 浑沌：头 ================= */
  const UHM = { r3_head: ['hood', 1.85], r3_head2: ['helm', 1.95], r3_head3: ['helm', 2.45] };
  const flameT = (x, y, h, col, core) => { c.beginPath(); c.moveTo(x - h * .42, y + h * .2); c.quadraticCurveTo(x - h * .5, y - h * .45, x - h * .05, y - h); c.quadraticCurveTo(x + .1 * h, y - h * .4, x + h * .42, y + h * .18); c.closePath(); fs(col, .6); if (core) { c.beginPath(); c.moveTo(x - h * .18, y + h * .1); c.quadraticCurveTo(x - h * .2, y - h * .3, x - h * .03, y - h * .58); c.quadraticCurveTo(x + h * .06, y - h * .2, x + h * .18, y + h * .1); c.closePath(); c.fillStyle = core; c.fill() } };
  /* 一团丹红透光的圆球（浑沌）：没有五官，一道亮旋 */
  function hdOrb(x, y, r, t, D) { glow(x, y, r * 2.8, 'rgba(255,110,50,.9)', .3 + .15 * Math.sin(t * 2.4)); const g = c.createRadialGradient(x - r * .3, y - r * .35, r * .1, x, y, r); g.addColorStop(0, '#ffd08a'); g.addColorStop(.5, '#f05a2e'); g.addColorStop(1, D || HDC.redD); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = g; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.2; c.stroke(); c.strokeStyle = 'rgba(255,240,210,.85)'; c.lineWidth = Math.max(.7, r * .18); c.beginPath(); c.arc(x - r * .1, y - r * .07, r * .58, PI * .8, PI * 1.7); c.stroke() }
  Object.assign(UHEAD, {
    /* 无面兜帽（布）：丹红兜帽，帽尖软软地往后垂，帽沿描金；帽檐的影子压着额头，鼻梁以下蒙一层光滑的墨黑面纱（金边、下面坠一颗丹红小珠）；额前一枚金焰扣嵌紫晶；帽后垂两条会飘的舞带 */
    r3_head(s, t, B, r) {
      const A = s.c1, hx = X(0), hy = Y(0);
      for (const [dy, l, w, col, ph] of [[.14, 1.45, 3.4, s.c2, 1.6], [-.2, 1.8, 4.2, A, 0]]) { const e = ribbonP(hx - r * .92, hy + r * dy, r * l, w, t, col, ph ? null : YG, ph, .32, -.95); ell(e[0], e[1], 1.3, 1.3, YG, .7); limb([e[0], e[1] + 1, e[0] - .4, e[1] + 3.8], .9, s.c2) }
      fr(hx, hy, r);
      S('M-.92 -.72Q-1.34 -.86 -1.42 -.48Q-1.34 -.28 -1.16 -.2Z', A, 1.1);
      S(HOOD, A, 1.3); inside(HOOD, () => { if (FINE) hoodLight(); else dark(-1.5, -1.5, .7, 2.6, .2); c.strokeStyle = 'rgba(255,190,120,.4)'; c.lineWidth = 1; c.beginPath(); c.arc(X(.05), Y(-.25), KX * 1.08, PI * 1.12, PI * 1.62); c.stroke() });
      c.fillStyle = 'rgba(30,8,4,.3)'; P('M1.08 -.1Q.5 -.78 -.26 -.5Q-.36 -.24 -.3 -.06Q.4 -.36 1.04 .1Z'); c.fill();
      const V = 'M-.72 .36Q.2 .5 .98 .3C.97 .7 .5 1.04 .08 1.04C-.4 1.04 -.72 .78 -.72 .36Z';
      S(V, s.c4, 1.1); inside(V, () => { if (FINE) veilLight(); c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 1.2; c.beginPath(); c.arc(X(.3), Y(.92), KX * .5, PI * 1.25, PI * 1.6); c.stroke() }); T('M-.72 .36Q.2 .5 .98 .3', YG, .9);
      limb([X(.2), Y(1.04), X(.2), Y(1.22)], .7, YG); ell(X(.2), Y(1.3), r * .09, r * .09, HDC.red, .7); glow(X(.2), Y(1.3), 3, 'rgba(255,110,50,.9)', .4);
      TI(HOODRIM, YG, 1.4);
      S('M.3 -.62Q.24 -.98 .46 -1.24Q.5 -.98 .66 -.9Q.72 -.7 .56 -.58Z', YG, .9); ygem(X(.47), Y(-.78), 1.1, t);
    },
    /* 帝江皮盔（皮）：圆鼓鼓的丹红皮盔，没有眼孔，盔面一道浑沌身上那样的亮旋；盔沿描金嵌紫晶；两侧各伸出一对墨黑小翼、翼边丹红（远侧那对从盔顶后面露出来） */
    r3_head2(s, t, B, r) {
      const A = s.c1, Kc = HDC.inkL;
      wingP(X(-.3), Y(-1.1), -PI / 2 - .85, r * .9, Kc, A, 3, t + .9, 1); wingP(X(-.56), Y(-.9), -PI / 2 - 1.3, r * .78, Kc, A, 3, t + 1.4, 1);
      const D2 = 'M-1.12 .52C-1.48 -1.74 1.42 -1.8 1.16 -.26Q1.08 -.1 .96 -.06Q.6 -.36 .1 -.4L-.5 -.36 -.54 .62Z';
      S(D2, A, 1.3);
      inside(D2, () => { if (FINE) warHelmLight(s); else dark(-1.6, -1.9, .72, 2.7, .24); c.strokeStyle = 'rgba(255,214,160,.65)'; c.lineWidth = 1.8; c.beginPath(); c.arc(X(.12), Y(-.84), KX * .55, PI * .85, PI * 1.95); c.stroke(); c.strokeStyle = 'rgba(255,244,220,.9)'; c.lineWidth = 1.1; c.beginPath(); c.arc(X(.32), Y(-1.02), KX * .22, PI * 1.1, PI * 1.85); c.stroke(); c.strokeStyle = 'rgba(120,20,10,.45)'; c.lineWidth = 1.4; c.beginPath(); c.arc(X(.05), Y(-.7), KX * .72, PI * .1, PI * .6); c.stroke() });
      TI('M-.52 -.36L.1 -.4Q.6 -.36 .96 -.06', YG, 1.6); ygem(X(.34), Y(-.42), 1.1, t);
      wingP(X(-.82), Y(-.34), PI + .78, r * 1.08, Kc, A, 3, t, 1); wingP(X(-.86), Y(-.02), PI + .24, r * .88, Kc, A, 3, t + .6, 1);
    },
    /* 浑敦面盔（板）：一整块光滑的墨黑圆盔，盔面不铸眼、不铸纹，只有两道高光；眉沿一圈丹红火纹，护颊垂到下巴；两耳各两片小翼；盔顶托着一团丹红透光的小圆球（浑沌），球边也有一对小翼 */
    r3_head3(s, t, B, r) {
      const Kc = s.c1, R = s.c3, Wc = HDC.inkL;
      wingP(X(-.44), Y(-.9), -PI / 2 - 1.15, r * .84, Wc, R, 3, t + .9, 1);
      const ox = X(-.06), oy = Y(-1.66), orr = r * .26;
      wingP(ox - orr * .7, oy + 1, PI + .35, r * .52, Wc, R, 3, t + .3, 1); wingP(ox + orr * .7, oy + 1, -.35, r * .52, Wc, R, 3, t + .7, 1);
      poly([X(-.24), Y(-1.18), X(.12), Y(-1.18), X(.06), oy + orr * .7, X(-.18), oy + orr * .7], YG, .9);
      hdOrb(ox, oy, orr, t);
      const HM = 'M-1.12 .82C-1.48 -1.7 1.42 -1.76 1.14 -.2Q.6 -.5 -.1 -.46L-.46 -.4Q-.34 .3 -.5 .86Z', RIM = 'M1.14 -.2Q.6 -.5 -.1 -.46L-.46 -.4Q-.34 .3 -.5 .86';
      S(HM, Kc, 1.3);
      inside(HM, () => { if (FINE) warHelmLight(s); else dark(-1.6, -1.8, .62, 2.8, .32); c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 1.7; c.beginPath(); c.arc(X(.06), Y(-.42), KX * .78, PI * 1.22, PI * 1.6); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = 1; c.beginPath(); c.arc(X(.08), Y(-.38), KX * .6, PI * 1.7, PI * 1.92); c.stroke(); c.strokeStyle = 'rgba(208,58,36,.5)'; c.lineWidth = 1.2; c.beginPath(); c.arc(X(-.1), Y(-.5), KX * .82, PI * .55, PI * .9); c.stroke() });
      for (const [x, y, h] of [[.88, -.32, 2.1], [.52, -.46, 2.7], [.16, -.5, 2.3], [-.2, -.48, 2.7]]) flameT(X(x), Y(y) + .4, h, R, '#ffb060');
      TI(RIM, R, 1.8);
      wingP(X(-.84), Y(-.12), PI + .8, r * 1.05, Wc, R, 3, t, 1); wingP(X(-.88), Y(.22), PI + .3, r * .84, Wc, R, 3, t + .6, 1); ygem(X(-.66), Y(.06), 1.1, t);
    },
  });

  /* ================= 蜚（乙正在加的首领，2026-12-15 先照乙工作区里的 d 画好；主题：枯白、疫绿；独眼、蛇尾、枯草） ================= */
  const FEC = { bone: '#e8e2cc', boneD: '#b4ab92', boneL: '#f8f4e8', grn: '#8ee04a', grnD: '#3e8a2a', straw: '#c8b070', strawD: '#8a7444', patch: '#8a7a64' };
  Object.assign(WEAR_U, { r0_head: { u: 'r0_head', pal: [FEC.bone, FEC.boneD, FEC.grn, YG] }, r0_head2: { u: 'r0_head2', pal: [FEC.bone, FEC.boneD, FEC.grn, YG] }, r0_head3: { u: 'r0_head3', pal: [FEC.bone, FEC.boneD, FEC.grn, YG] } });
  Object.assign(UHM, { r0_head: ['hood', 1.75], r0_head2: ['helm', 1.7], r0_head3: ['helm', 2.45] });
  /* 疫目：一只碧绿的独眼，竖瞳，隔一会儿眨一下，带一圈绿光 */
  function plagueEye(x, y, w, h, t) { const b = .5 + .5 * Math.sin(t * 1.7), bl = frac(t * .23 + x * .01) > .955 ? .14 : 1; glow(x, y, w * 2.8, 'rgba(150,240,90,.9)', .3 + .25 * b); c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x, y - h * 1.6 * bl, x + w, y); c.quadraticCurveTo(x, y + h * 1.6 * bl, x - w, y); c.closePath(); fs('#eaffd2', .8); if (bl === 1) { ell(x, y, w * .46, h * .88, FEC.grn, 0); ell(x, y, w * .13, h * .78, '#0e1c06', 0); ell(x + w * .16, y - h * .3, w * .1, w * .1, '#fff', 0) } }
  Object.assign(UHEAD, {
    /* 疫目兜帽（布）：枯白麻布兜帽、针脚粗粗的，帽沿描金；额前缝一只碧绿的独眼；帽尾拖一条蛇尾似的布带，带梢一点疫绿 */
    r0_head(s, t, B, r) {
      const A = s.c1, hx = X(0), hy = Y(0), e = ribbonP(hx - r * .9, hy - r * .3, r * 2, 3.8, t, A, s.c2, 0, .5, -1.05);
      poly([e[0] - 1.6, e[1] - 1, e[0] - 4.2, e[1] + 1.6, e[0] + .4, e[1] + 1.4], FEC.grn, .8);
      fr(hx, hy, r); S('M-.92 -.72Q-1.34 -.86 -1.42 -.48Q-1.34 -.28 -1.16 -.2Z', A, 1.1); S(HOOD, A, 1.3);
      inside(HOOD, () => { if (FINE) hoodLight(); else dark(-1.5, -1.5, .7, 2.6, .18); c.setLineDash([1.2, 1.4]); T('M-1.1 -.9Q-.2 -1.5 .9 -.8', 'rgba(90,80,60,.6)', .8); T('M-1.2 .2Q-1 -.6 -.5 -1.2', 'rgba(90,80,60,.6)', .8); c.setLineDash([]); poly([X(-.95), Y(-.4), X(-.6), Y(-.5), X(-.62), Y(-.1), X(-.96), Y(-.02)], 'rgba(120,110,90,.35)', .6) });
      TI(HOODRIM, YG, 1.3);
      plagueEye(X(.42), Y(-.84), r * .27, r * .13, t); for (const [a, b] of [[.08, -.98], [.18, -1.08], [.66, -1.06], [.76, -.96]]) T('M' + a + ' ' + b + 'L' + (a + (a < .4 ? -.08 : .08)) + ' ' + (b - .1), 'rgba(60,50,30,.7)', .7);
      ygem(X(-.52), Y(.52), .95, t); fringe(B);
    },
    /* 独目皮盔（皮）：白牛皮盔，几块牛皮斑，盔沿描金；正中嵌一颗独眼形的疫绿宝石；两侧垂着枯草编的流苏，拿朱绳扎着 */
    r0_head2(s, t, B, r) {
      const A = s.c1;
      for (let i = 0; i < 6; i++) { const x = X(-1.02 + i * .07), y = Y(-.2), w = Math.sin(t * 2.4 + i) * .9; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - 1 + w * .5, y + r * .5, x - 1.4 + w, y + r * (.95 + (i % 2) * .15)); c.strokeStyle = INK; c.lineWidth = 2.2; c.stroke(); c.strokeStyle = i % 2 ? FEC.strawD : FEC.straw; c.lineWidth = 1.1; c.stroke() }
      S(CAP, A, 1.3); inside(CAP, () => { if (FINE) capLight(); else dark(-1.3, -1.4, .62, 2, .16); for (const [x, y, a, b] of [[-.5, -1.06, .3, .18], [.55, -1.12, .22, .14], [-.1, -.7, .18, .12]]) { c.fillStyle = FEC.patch; c.beginPath(); c.ellipse(X(x), Y(y), KX * a, KX * b, .3, 0, TAU); c.fill() } });
      S('M-1.05 -.12L-.58 -.38 -.54 .56 -.8 .7 -.98 .4Z', sh(A, .86), 1.1); if (FINE) cheekLight(); limb([X(-.86), Y(.1), X(-.7), Y(.06)], 1.2, RED);
      TI('M-1.02 -.5Q0 -.86 1.02 -.44', YG, 1.7);
      plagueEye(X(.38), Y(-.84), r * .3, r * .15, t); ygem(X(-.78), Y(.3), .9, t);
    },
    /* 蜚角重盔（板）：骨白色的重盔，顶上一对往外往上弯的牛角；面甲一直盖到鼻子，正中一道独眼形的绿缝透着光；盔沿描金、铆钉 */
    r0_head3(s, t, B, r) {
      const A = s.c1, D = s.c2;
      taper([X(.2), Y(-1.2), X(.6), Y(-1.7), X(1.2), Y(-1.8), X(1.1), Y(-2.42)], r * .22, .35, dk(A, .82), 1, [.3, .55], dk(D, .8), FEC.boneD);
      const HM = 'M-1.1 .76C-1.46 -1.66 1.42 -1.74 1.12 .02Q1.06 .34 .9 .5L-.44 .54L-.5 .8Z';
      S(HM, A, 1.3); inside(HM, () => { if (FINE) warHelmLight(s); else dark(-1.6, -1.8, .66, 2.8, .2); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1.4; c.beginPath(); c.arc(X(.06), Y(-.4), KX * .8, PI * 1.24, PI * 1.58); c.stroke(); T('M-.44 -.42Q.3 -.52 1.1 -.26', 'rgba(0,0,0,.3)', 1); T('M-.44 .54L-.46 -.42', 'rgba(0,0,0,.3)', 1) });
      T('M1.12 .02Q1.06 .34 .9 .5L-.44 .54', YG, 1.3); for (const [x, y] of [[-.3, .36], [.9, .3], [-.3, -.2]]) dot(x, y, .55, YG, .4);
      plagueEye(X(.42), Y(.06), r * .34, r * .1, t);
      taper([X(-.66), Y(-.9), X(-1.4), Y(-1.04), X(-1.9), Y(-1.5), X(-1.6), Y(-2.2)], r * .25, .35, A, 1.1, [.3, .55], D, FEC.boneD);
      ygem(X(-.64), Y(.14), 1.05, t);
    },
  });

  /* ================= 饕餮：胸（连肩、披风、袖口、下摆） ================= */
  const ttK = (K, wy) => Math.min(K.sw / 8.4, (wy - K.shY) / 15);
  Object.assign(UCH, {
    /* 饕餮纹袍（布）：青铜绿长袍，胸前一大张血红的饕餮兽面纹（描金的卷角、金眼）；领口描金；东土是交领。袖口滚鼎耳边（UARM）、下摆描金回纹（USKIRT）、肩上（UPAUL）、西陆带血红大披风 */
    r4_chest(s, K, wy, ph) {
      if (ph) { ygem(K.hw * .2, wy - .8, 1, K.t); return }
      box(-1.3, -.3, 2.6, 1.6, s.c1); dark(-1.3, -.3, .62, 1.6, .2); lite(.3, -.3, .28, 1.6, .08);
      T('M.1 .4L.14 1', TTC.gilt, 1.2); for (const v of [.62, .8]) T('M-1 ' + v + 'Q0 ' + (v + .05) + ' 1 ' + v, 'rgba(176,28,28,.55)', .9);
      const yk = s.E ? 'M-1.2 -.2L1.2 -.2 1.2 .3Q.95 .5 .7 .36Q.45 .56 .2 .38Q0 .6 -.2 .4Q-.45 .56 -.7 .38Q-.95 .52 -1.2 .32Z' : 'M-1.2 -.2L1.2 -.2 1.2 .34L.84 .48 .56 .34 .3 .54 .05 .36 -.2 .54 -.46 .36 -.72 .52 -1.2 .34Z';
      S(yk, TTC.blood, 1.1); inside(yk, () => { c.save(); c.translate(0, -2.2); P(yk); c.strokeStyle = TTC.gilt; c.lineWidth = 1; c.stroke(); c.restore() });
      ttMask(X(.06), Y(.16), ttK(K, wy) * .56, { line: TTC.giltL, eye: TTC.giltL, pupil: INK, tooth: TTC.tooth }, K.t);
      if (s.E) collarY(s, K, wy, TTC.gilt, 2);
    },
    /* 兽面皮甲（皮）：深绿兽皮甲，两条交叉的皮带钉青铜钉；前胸钉一块青铜饕餮面，两根獠牙从面下伸出来、盖过腰带（ph 1） */
    r4_chest2(s, K, wy, ph) {
      const k = ttK(K, wy);
      if (ph) { for (const sg of [-1, 1]) tuskP(X(.1) + sg * 2.2 * k, Y(.56), PI / 2 - sg * .18, 7.4 * k, 1.15 * k, TTC.tooth, '#cdbf9e', sg); return }
      box(-1.3, -.3, 2.6, 1.6, s.c1); dark(-1.3, -.3, .62, 1.6, .22);
      T('M.1 .12L.12 1', 'rgba(0,0,0,.4)', 1);
      for (const d of ['M-.92 .08L.82 .92', 'M.74 .06L-.86 .94']) { T(d, INK, 3.4); T(d, '#3e2a1c', 2) }
      for (const [x, y] of [[-.6, .23], [-.25, .4], [.45, .72], [.4, .23], [-.4, .78]]) dot(x, y, .7, TTC.giltL, .4);
      ttMask(X(.1), Y(.38), k * .64, { base: TTC.brz, line: TTC.giltL, eye: TTC.giltL, pupil: TTC.blood, tooth: TTC.tooth }, K.t);
      ygem(X(.1), Y(.14), .9, K.t);
    },
    /* 吞天胸甲（板）：青铜重甲，整片胸甲铸成张开的饕餮巨口——一对卷角、两只金眼、口里一线血红、两排白牙；领口一道描金护颈，腰上兽面扣嵌紫晶（ph 1）。东土穿是札甲：一排排甲片、朱绳 */
    r4_chest3(s, K, wy, ph) {
      const { sw, shY, hw } = K;
      if (ph) { c.beginPath(); c.moveTo(-sw * .62, shY + 1.4); c.quadraticCurveTo(0, shY + 4.8, sw * .56, shY + 1.2); c.strokeStyle = INK; c.lineWidth = 3.8; c.stroke(); c.strokeStyle = TTC.gilt; c.lineWidth = 2.1; c.stroke(); ell(hw * .2, wy - .7, 2.6, 2.3, s.c2, 1); ygem(hw * .2, wy - .8, 1, K.t); return }
      box(-1.3, -.3, 2.6, 1.6, s.c1); dark(-1.3, -.3, .62, 1.6, .24); lite(.28, -.3, .3, 1.6, .1);
      if (s.E) { const y0 = shY + 2.5; c.strokeStyle = 'rgba(0,0,0,.42)'; c.lineWidth = .8; for (let yy = y0; yy < wy; yy += 3.4) { c.beginPath(); c.moveTo(-sw, yy); c.lineTo(sw, yy); c.stroke(); for (let xx = -sw + (((yy - y0) / 3.4 | 0) % 2 ? 1.6 : 0); xx < sw; xx += 3.2) { c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx, yy + 3.4); c.stroke() } } for (const x of [-.78, .74]) T('M' + x + ' .1L' + x + ' 1', '#b8321f', 1.1) }
      else { T('M-1 .84Q0 .92 1 .84', 'rgba(0,0,0,.45)', .9); T('M-1 .94Q0 1.02 1 .94', s.c3, .9) }
      ttMask(X(.08), Y(.44), ttK(K, wy), { base: s.c2, line: TTC.giltL, eye: TTC.giltL, pupil: s.c4, open: 1, red: TTC.bloodL, tooth: TTC.tooth }, K.t);
    },
  });
  const UPAUL = {
    /* 饕餮纹袍：胸前那片血红的兽面纹披领搭到肩上——描金边，下沿一瓣瓣（东土是如意云头，西陆是尖角），肩头一枚金饰 */
    r4_chest(ch, K, px, py) {
      const lim = K.lim, d = ch.E ? 'M-5.6 -3.2Q0 -5.8 5.2 -3.6L5.8 1Q4.4 3.4 2.6 1.8Q1.4 4.6 -.4 2.6Q-2 4.8 -3.4 2.4Q-5 3.6 -5.9 1.2Z' : 'M-5.6 -3.2Q0 -5.8 5.2 -3.6L5.8 1.2 3.8 2.8 2.4 1.4 .6 3.6 -1.2 1.6 -3 3.4 -4.4 1.6 -5.9 2.2Z';
      fr(px, py + .6, lim); S(d, TTC.blood, 1.2);
      if (FINE) {
        S('M-4.7 -2Q-2 -.7 -.3 -.52L-2 1.8 -4.7 .27Z', seamShade, 0);
        S('M.75 -3.65Q3 -3.87 4.8 -2.9L2.45 -2.4Z', foldLight, 0);
      } fr(px, py, lim * .82); T(d, TTC.gilt, .9);
      fr(px, py, lim); dot(0, -1.4, 1.5, TTC.giltL, .7); dot(0, -1.4, .6, TTC.blood, 0);
    },
    /* 兽面皮甲：肩上一圈黑兽毛，压一块皮肩甲、一枚青铜圆片，圆片上翘一根金尖角 */
    r4_chest2(ch, K, px, py) {
      const lim = K.lim;
      fur(px - 5.2 * lim, py - .6, px + 4 * lim, py - 1.8, 6, 2.8, '#2e2620', 0, -1, .9);
      ell(px, py, 4.6 * lim, 3.5 * lim, ch.c2, 1.2); if (FINE) curvedLight(px, py, 4.6 * lim, 3.5 * lim, ch.mat === 'plate');
      taper([px - .6, py - 1.2, px - 1.4, py - 4.6 * lim, px - 3.6 * lim, py - 6.8 * lim, px - 5.4 * lim, py - 8.4 * lim], 1.5 * lim, .25, TTC.giltL, 1, [.3], YGD);
      ell(px - .2, py - .1, 2.8 * lim, 2.4 * lim, TTC.brz, 1); c.beginPath(); c.arc(px - .2, py - .1, 1.9 * lim, PI * 1.05, PI * 1.9); c.strokeStyle = TTC.giltL; c.lineWidth = .8; c.stroke(); ell(px - .2, py - .1, .8, .8, TTC.giltL, .5);
    },
    /* 吞天胸甲：肩甲上长出一只饕餮那样的兽角——从肩后头往后上方拱出去、角尖往下卷成一个圈；底下压两层描金、刻回纹的青铜肩甲 */
    r4_chest3(ch, K, px, py) {
      const L = K.lim;
      taper([px - 2.6 * L, py - .6, px - 7 * L, py - 3.6 * L, px - 12 * L, py - 2.4 * L, px - 15.6 * L, py - 7.4 * L], 2.8 * L, .35, TTC.horn, 1.2, [.22, .42], TTC.brzD, TTC.giltL);
      ell(px + .6, py + 3.4, 5.2 * L, 3.2 * L, ch.c2, 1.1); c.beginPath(); c.ellipse(px + .6, py + 3.4, 5.2 * L - 1.1, 3.2 * L - 1, 0, .1, PI - .1); c.strokeStyle = TTC.gilt; c.lineWidth = .9; c.stroke();
      ell(px, py + .4, 6.4 * L, 4.4 * L, ch.c1, 1.3); if (FINE) curvedLight(px, py + .4, 6.4 * L, 4.4 * L, ch.mat === 'plate'); c.beginPath(); c.ellipse(px, py + .4, 6.4 * L - 1.2, 4.4 * L - 1.2, 0, PI, TAU); c.strokeStyle = TTC.gilt; c.lineWidth = 1.3; c.stroke();
      leiwen(px - 4.6 * L, px + 4.6 * L, py + 2.2, 1.85, 'rgba(236,208,138,.8)', .6); ttMask(px + .2, py - .6, .3 * L, { base: TTC.brzD, line: TTC.giltL, eye: TTC.giltL, pupil: TTC.blood }, K.t);
    },
  };
  const UBACK = {
    /* 吞天胸甲：远侧肩上那只兽角从身后往上翘、角尖卷成圈，露在头后面 */
    r4_chest3(ch, K) { const { sw, shY, lim } = K, L = lim, bx = -sw * .86, by = shY + 1.5; taper([bx + 1, by + 1, bx - 1.4 * L, by - 6.5 * L, bx - 7.4 * L, by - 8.6 * L, bx - 8.6 * L, by - 15.4 * L], 2.6 * L, .35, dk(TTC.horn, .8), 1.1, [.22, .42], TTC.brzD, dk(TTC.giltL, .85)) },
    /* 兽面皮甲：远侧肩上一根短金角 */
    r4_chest2(ch, K) { const { sw, shY, lim } = K, bx = -sw * .86, by = shY + 1.5; taper([bx, by, bx - 1.4, by - 4 * lim, bx - 4 * lim, by - 6 * lim, bx - 6 * lim, by - 7.4 * lim], 1.4 * lim, .25, dk(TTC.giltL, .8), 1) },
  };
  const UCAPE = {
    r4_chest(ch, K) { bigCape(ch, K, TTC.blood, TTC.brz, TTC.gilt, 1, 0) },
    r4_chest2(ch, K) { bigCape(ch, K, TTC.blood, TTC.hide, TTC.gilt, .62, 1) },
    r4_chest3(ch, K) { bigCape(ch, K, TTC.blood, TTC.brz, TTC.gilt, 1, 0) },
  };
  const UARM = {
    /* 饕餮纹袍：袖口滚一道描金的鼎耳边（两只小立耳） */
    r4_chest(ch, K, A, far) {
      const body = K.G.body; if (body !== 'robe' && body !== 'hanfu') return;
      const hx = A[4], hy = A[5], d = dirA(A), E = body === 'hanfu', sag = E ? 7 + Math.sin(K.t * 2.6) - K.flut * 3 : 2.5, w = E ? 6.6 : 4.2, x0 = hx + d.nx * w * .5, y0 = hy + d.ny * w * .5, x1 = hx - d.nx * 2 - 1.5, y1 = hy + sag;
      c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(hx + 1, hy + sag * .7, x1, y1); c.strokeStyle = INK; c.lineWidth = 3.8; c.stroke(); c.strokeStyle = far ? dk(TTC.gilt, .75) : TTC.gilt; c.lineWidth = 2.1; c.stroke();
      if (!far) for (const k of [.3, .72]) { const x = lerp(lerp(x0, hx + 1, k), lerp(hx + 1, x1, k), k), y = lerp(lerp(y0, hy + sag * .7, k), lerp(hy + sag * .7, y1, k), k); c.beginPath(); c.moveTo(x - 1, y + .4); c.lineTo(x - 1, y + 2.4); c.lineTo(x + 1, y + 2.4); c.lineTo(x + 1, y + .4); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); c.strokeStyle = TTC.giltL; c.lineWidth = .9; c.stroke() }
    },
    /* 吞天胸甲：没戴手套时小臂上一截描金的青铜护腕 */
    r4_chest3(ch, K, A, far) { if (K.G.hands) return; cuffBand(A, .55, 2.9 * K.lim, INK, 3); cuffBand(A, .55, 2.8 * K.lim, TTC.gilt, 1.6) },
  };
  const USKIRT = {
    /* 饕餮纹袍：下摆上面一道描金、一排回纹 */
    r4_chest(ch, K, hem) { c.save(); c.translate(0, -4.2); hem(INK, 2.2); hem(TTC.gilt, 1.1); c.restore(); c.save(); c.translate(0, -2.2); c.setLineDash([1.3, 1.1]); hem(TTC.giltL, 1.4); c.setLineDash([]); c.restore() },
  };

  /* ================= 兵器 ================= */
  Object.assign(UWP, {
    /* 饕餮之刃：青铜阔剑（东土是青铜大刀），一道血槽，刃根一排回纹，刃上走一道流光；剑格是饕餮的一对往外往上卷的弯角，格心一张小兽面嵌紫晶；盾在 USHD */
    r4_sword(s, t, g) {
      const E = s.E, A = s.c1, D = s.c2;
      const blade = E ? () => { c.beginPath(); c.moveTo(-2.4, -3.6); c.lineTo(-2.6, -25); c.quadraticCurveTo(-1.8, -34, 5.4, -36.5); c.quadraticCurveTo(3.8, -26, 3.4, -3.6); c.closePath() } : () => { c.beginPath(); c.moveTo(-3.3, -3.6); c.lineTo(-3.3, -28); c.lineTo(0, -38); c.lineTo(3.3, -28); c.lineTo(3.3, -3.6); c.closePath() };
      blade(); c.fillStyle = A; c.fill(); c.save(); blade(); c.clip(); c.fillStyle = D; c.fillRect(E ? 1.2 : 0, -40, 10, 40); c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(E ? -2.6 : -3.3, -40, 1.2, 40); if (FINE) heldCut(2.76,-32,-5,E ? 1.2 : 0); c.restore();
      if (E) { c.beginPath(); c.moveTo(.4, -7); c.quadraticCurveTo(.7, -24, 2.8, -31); c.strokeStyle = INK; c.lineWidth = 2.4; c.stroke(); c.strokeStyle = s.c4; c.lineWidth = 1.2; c.stroke() } else { lineC(0, -8, 0, -30, INK, 2.4); lineC(0, -8, 0, -30, s.c4, 1.2) }
      leiwen(E ? -2.2 : -3, E ? 3 : 3, -5.3, 1.95, TTC.giltL, .6);
      blade(); fs(null, 1.2); sheen(blade, -3, -38, t, '255,236,190', 3.4);
      for (const sg of [-1, 1]) { taper([sg * 1.4, -3.4, sg * 4.6, -3, sg * 8.4, -4.4, sg * 7.8, -9], 1.5, .65, s.c3, 1); taper([sg * 7.8, -9, sg * 7.6, -11.2, sg * 5.4, -11.6, sg * 5.6, -9.6], .65, .2, s.c3, .8) }
      ell(0, -3.4, 2.8, 2.3, A, 1.1); ell(-1.1, -3.9, .55, .42, TTC.giltL, 0); ell(1.1, -3.9, .55, .42, TTC.giltL, 0); ygem(0, -2.5, .9, t);
      limb([0, -1, 0, 5], 2.2, '#2a1a12'); for (const y of [.4, 2.2, 4]) lineC(-1.1, y, 1.1, y + .5, s.c4, .8); ell(0, 6.6, 2.2, 2.2, s.c3, 1.1); ell(0, 6.6, .8, .8, s.c4, 0);
      glow(0, -20, 14, 'rgba(255,200,120,.6)', .12 + g * .5);
    },
    /* 吞天战槌：槌头是一只青铜小鼎——圆腹、两只立耳、三只鼎足，鼎口往前歪着、像要吞人：口沿描金、口里透红光、一排白牙往外龇；鼎腹铸兽面纹；柄上两道金箍、拴一缕血红的穗 */
    r4_mace(s, t, g) {
      const A = s.c1, D = s.c2, G_ = s.c3;
      limb([0, 9, 0, -21], 2.3, '#2a1a12'); if (FINE) heldRod(-20, 9); for (const y of [-16.5, -11]) { lineC(-1.8, y, 1.8, y + .6, INK, 2.6); lineC(-1.8, y, 1.8, y + .6, G_, 1.3) }
      { const w = Math.sin(t * 3) * 1.4; limb([0, -18, -2.5 + w, -10.4], 1.3, s.c4); poly([-3.7 + w, -10.6, -1.3 + w, -10.6, -2.5 + w * 1.2, -6.4], s.c4, .8) }
      c.save(); c.translate(0, -27); c.rotate(.42);
      for (const x of [-4.2, 4.2, 0]) { limb([x * .8, 3.4, x * 1.1, 7.6], 1.8, x ? D : dk(D, .8)); ell(x * 1.1, 8.2, 1.4, .9, x ? D : dk(D, .8), .8) }
      const belly = () => { c.beginPath(); c.moveTo(-6.8, -3.4); c.lineTo(6.8, -3.4); c.quadraticCurveTo(7.4, 4.8, 0, 5.6); c.quadraticCurveTo(-7.4, 4.8, -6.8, -3.4); c.closePath() };
      belly(); fs(A, 1.3); c.save(); belly(); c.clip(); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(1.5, -4, 8, 10); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(-6.4, -4, 2.2, 10); if (FINE) heldMask(); c.restore();
      for (const sg of [-1, 1]) { c.beginPath(); c.moveTo(sg * .9, -1.2); c.bezierCurveTo(sg * 2.4, -3, sg * 5.6, -2.4, sg * 5.2, .2); c.bezierCurveTo(sg * 5, 1.8, sg * 3.2, 1.4, sg * 3.6, .2); c.strokeStyle = TTC.giltL; c.lineWidth = .9; c.stroke(); ell(sg * 2.3, .9, 1.15, .75, TTC.giltL, .6); ell(sg * 2.3, .9, .38, .5, s.c4, 0) }
      lineC(0, -2.2, 0, 3.6, TTC.giltL, 1); lineC(-6.6, 3.2, 6.6, 3.2, 'rgba(236,208,138,.5)', .7);
      for (const sg of [-1, 1]) { poly([sg * 4, -4.6, sg * 4, -9.6, sg * 6.8, -9.6, sg * 6.8, -4.6], G_, 1); poly([sg * 4.8, -5.2, sg * 4.8, -8.8, sg * 6, -8.8, sg * 6, -5.2], D, 0) }
      glow(0, -6.4, 8.5, 'rgba(230,60,40,.9)', .3 + .2 * Math.sin(t * 3) + g * .4);
      ell(0, -4.4, 6.4, 1.5, '#2a0606', 1);
      for (let i = 0; i < 6; i++) { const x = -5 + i * 2; poly([x - .7, -4.4, x, -6.6 - (i % 2) * .5, x + .7, -4.4], TTC.tooth, .5) }
      poly([-7.8, -4.4, 7.8, -4.4, 7.2, -2.8, -7.2, -2.8], D, 1.1); lineC(-7.4, -3.6, 7.4, -3.6, G_, 1.1);
      sheen(belly, -4, 6, t, '255,240,200', 2.2);
      c.restore();
      ygem(0, -19.4, 1.1, t); ell(0, 10.2, 1.9, 1.9, G_, 1);
    },
    /* 穷奇翼弓：弓臂是一对张开的青黑翅膀——每边七片羽往外展，靠弓梢的朝上（下）、靠握把的朝前，外缘几片羽尖一抹白；弓梢各挂一根白羽；握把描金嵌紫晶；弦上缠着旋风纹的银丝 */
    r2_bow(s, t, d) {
      const h = 23, A = s.c1, D = s.c2, W = s.c3, q = (k, sg) => { const a = 1 - k; return [a * a * -1.5 + 2 * a * k * 8 + k * k * 4, sg * (a * a * h + 2 * a * k * 9)] };
      for (const sg of [-1, 1]) for (let i = 6; i >= 0; i--) { const k = .06 + i * .125, p = q(k, sg), dir = sg < 0 ? lerp(-PI / 2 - .12, -.3, k) : lerp(PI / 2 + .12, .3, k), l = 13 - i * 1.05 + (i % 2) * .9, fl = Math.sin(t * 3 + i * .7 + sg) * .06; heldPlume(p[0] + .6, p[1], dir + PI / 2 + fl, l, 2.7, i % 2 ? QQC.bkL : A, i < 4 ? W : null) }
      c.lineCap = 'round'; c.beginPath(); c.moveTo(-1.5, -h); c.quadraticCurveTo(8, -9, 4, 0); c.quadraticCurveTo(8, 9, -1.5, h); c.strokeStyle = INK; c.lineWidth = 4.6; c.stroke(); c.strokeStyle = D; c.lineWidth = 2.6; c.stroke(); c.strokeStyle = YG; c.lineWidth = .7; c.stroke();
      if (FINE) heldArc(h,8,9);
      for (const sg of [-1, 1]) feather(-1.5, sg * h, PI + .55 + Math.sin(t * 2.6 + sg) * .15, 6.2, 1.6, W, null);
      limb([4, -3.2, 4, 3.2], 2.9, YG); if (FINE) heldWrap(4,3.2); ygem(4.5, 0, 1.15, t);
      bowString(-1.5, h, d, 'rgba(236,244,246,.95)', W);
      if (d < .05) for (let y = -h + 3.2; y < h - 2; y += 3.6) lineC(-2.3, y, -.7, y + 1.5, 'rgba(190,215,225,.9)', .6);
    },
    /* 噬义双爪：一对弯得像虎爪的匕首，青黑刃、白刃口，刀背一溜白色短硬毛，刃上走一道流光；柄尾各缀一根青羽，主手那把护手嵌紫晶 */
    r2_dagger(s, t, g, off) {
      const bz = k => { const a = 1 - k; return [a * a * a * -1.9 + 3 * a * a * k * -3.8 + 3 * a * k * k * -2.8 + k * k * k * 3.4, a * a * a * -2.4 + 3 * a * a * k * -8 + 3 * a * k * k * -14.5 + k * k * k * -19.5] };
      for (let i = 0; i < 5; i++) { const k = .22 + i * .14, p = bz(k); quillP(p[0] - .2, p[1], PI + .3 + k * .8, 2.9, s.c3, .55) }
      const blade = () => { c.beginPath(); c.moveTo(-1.9, -2.4); c.bezierCurveTo(-3.8, -8, -2.8, -14.5, 3.4, -19.5); c.bezierCurveTo(.6, -14, 1.6, -8, 1.9, -2.4); c.closePath() };
      blade(); c.fillStyle = s.c1; c.fill(); c.save(); blade(); c.clip(); if (FINE) heldCut(2.1,-18,-3.6,0.75); c.beginPath(); c.moveTo(3.4, -19.5); c.bezierCurveTo(.6, -14, 1.6, -8, 1.9, -2.4); c.strokeStyle = s.c3; c.lineWidth = 2.2; c.stroke(); c.restore();
      blade(); fs(null, 1); sheen(blade, -2.4, -19.5, t + (off ? .9 : 0), '230,245,255', 2.6);
      poly([-3.8, -3.2, 3.8, -3.2, 3, -1.2, -3, -1.2], YG, .9); limb([0, -1, 0, 3], 1.9, '#1a2430');
      feather(0, 3.4, PI + .3 + Math.sin(t * 3 + (off ? 1.5 : 0)) * .25, 6.6, 1.6, s.c4, s.c3);
      if (!off) ygem(0, -2.2, .85, t);
      if (g > .05) glow(0, -10, 9, 'rgba(180,230,255,.8)', g * .5);
    },
    /* 歌舞之杖：墨黑漆杖缠着丹红的带子；杖头金托上一团没有五官的丹红圆球、透着光、一道亮旋，四片墨黑小翼绕着它转，托下飘两条飘带；东土的再挂两只金铃 */
    r3_staff(s, t, g) {
      const A = s.c1, D = s.c2, Kc = s.c4, oy = -29.5;
      limb([0, 15, 0, -21], 2.3, Kc); if (FINE) heldRod(-20, 15); c.strokeStyle = A; c.lineWidth = 1.2; for (let y = 12; y > -18; y -= 4.2) { c.beginPath(); c.moveTo(-1.6, y); c.lineTo(1.6, y - 2.2); c.stroke() }
      for (const [ph, col, l] of [[1.7, D, 12], [0, A, 15]]) { const e = ribbonP(0, -21.5, l, 2.4, t, col, ph ? null : YG, ph, -.35, -PI / 2); ell(e[0], e[1], 1, 1, YG, .6) }
      if (s.E) for (const sg of [-1, 1]) { const w = Math.sin(t * 4 + sg) * .8; limb([sg * 2.4, -23, sg * 3.4 + w, -19.4], .8, A); ell(sg * 3.4 + w, -18.4, 1.4, 1.7, '#ffd86a', .8) }
      poly([-3.4, -22, 3.4, -22, 2.6, -25, -2.6, -25], YG, 1); ygem(0, -21.6, 1.1, t);
      const wings = [0, 1, 2, 3].map(i => { const a = t * 1.7 + i * PI / 2; return { x: Math.cos(a) * 8.6, y: oy + Math.sin(a) * 2.2 - 1, z: Math.sin(a) } });
      const wing = w => wingP(w.x, w.y, w.x < 0 ? PI + .35 : -.35, 4.8 * (.86 + .14 * w.z), w.z < 0 ? HDC.inkL : Kc, A, 3, t, 1);
      for (const w of wings) if (w.z < 0) wing(w);
      glow(0, oy, 13 + g * 9, 'rgba(255,110,50,.9)', .3 + .15 * Math.sin(t * 2.4) + g * .4);
      const grd = c.createRadialGradient(-1.8, oy - 2, .5, 0, oy, 6); grd.addColorStop(0, '#ffd08a'); grd.addColorStop(.5, '#f05a2e'); grd.addColorStop(1, D); c.beginPath(); c.arc(0, oy, 5.9, 0, TAU); c.fillStyle = grd; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.3; c.stroke();
      if (FINE) heldOrb(0,oy,5.9);
      c.strokeStyle = 'rgba(255,240,210,.85)'; c.lineWidth = 1.1; c.beginPath(); c.arc(-.6, oy - .4, 3.4, PI * .8, PI * 1.7); c.stroke(); c.beginPath(); c.arc(.8, oy + .6, 2.4, PI * 1.9, PI * 2.6); c.stroke();
      for (const w of wings) if (w.z >= 0) wing(w);
    },
  });
  /* 兽面盾（饕餮之刃、吞天战槌配的盾）：青铜盾、描金沿、一圈金钉；盾心一张饕餮巨口，口里一线血红；顶上嵌紫晶。西陆的剑盾是鸢形，别的是圆盾 */
  function ttShield(s, t, kite) {
    const sh_ = kite ? () => { c.beginPath(); c.moveTo(-7.8, -9.8); c.quadraticCurveTo(0, -12.2, 7.8, -9.8); c.quadraticCurveTo(8.4, 2.4, 0, 12.4); c.quadraticCurveTo(-8.4, 2.4, -7.8, -9.8); c.closePath() } : () => { c.beginPath(); c.ellipse(0, 0, 9.4, 10.4, 0, 0, TAU) };
    sh_(); fs(s.c1, 1.4); c.save(); sh_(); c.clip(); c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(-10, -13, 6, 26); c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(3.4, -13, 7, 26); c.restore();
    c.save(); c.scale(.84, .84); sh_(); c.restore(); c.strokeStyle = INK; c.lineWidth = 2.6; c.stroke(); c.strokeStyle = s.c3; c.lineWidth = 1.3; c.stroke();
    for (let i = 0; i < 10; i++) { const a = i * TAU / 10 + .3; ell(Math.cos(a) * 8.6 * (kite ? .86 : 1), Math.sin(a) * (kite ? 9.4 : 9.6) + (kite && Math.sin(a) > 0 ? 1 : 0), .55, .55, TTC.giltL, .4) }
    ttMask(0, kite ? -.8 : .3, .86, { base: s.c2, line: TTC.giltL, eye: TTC.giltL, pupil: s.c4, open: 1, red: TTC.bloodL, tooth: TTC.tooth }, t);
    ygem(0, kite ? -9.4 : -9.6, 1, t);
  }
  const USHD = { r4_sword(s, t) { ttShield(s, t, !s.E) }, r4_mace(s, t) { ttShield(s, t, 0) } };


