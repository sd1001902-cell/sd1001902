/* ================= 卡面：一张小帛画 =================
   框按品质分（凡：墨框；灵：石青框、回纹；神：朱漆框、金云气），画心是帛，异兽勾一圈墨线，
   右上一块竖写的榜题，左下类型印，右下品质印。 */
const CARD_W = 150, CARD_H = 210, CARD_K = 2.5, CARD3 = {};
const EL_COL = { fire: ['#d9502f', '#f0a04a'], ice: ['#3f93b4', '#a8dcec'], thunder: ['#6a55b0', '#d9c06a'], wind: ['#3f9a78', '#b9dc9a'] };
const RAR_N = ['凡', '灵', '仙', '神'];
let SILK_SRC = null;
// 把一只兽画到单独一层，再描一圈墨线、垫一层影子
function inkSprite(draw, w, h, K) {
  const [sp, g] = mkCv(w, h, K); onC(g, draw);
  const W2 = sp.width, H2 = sp.height, a = g.getImageData(0, 0, W2, H2).data, [mk, q] = mkCv(W2, H2), md = q.createImageData(W2, H2), b = md.data;
  for (let i = 3; i < a.length; i += 4) if (a[i] > 150) { b[i - 3] = 27; b[i - 2] = 20; b[i - 1] = 15; b[i] = 240; }
  q.putImageData(md, 0, 0); return { sp, mk, w, h, K };
}
function drawInk(g, S, x, y, rad = 1, sh = 1) {
  if (sh) { g.save(); g.shadowColor = 'rgba(30,16,6,.5)'; g.shadowBlur = 7 * S.K; g.shadowOffsetY = 3 * S.K; g.shadowOffsetX = 1.5 * S.K; g.drawImage(S.mk, x, y, S.w, S.h); g.restore(); }
  for (let i = 0; i < 8; i++) { const an = i / 8 * TAU; g.drawImage(S.mk, x + Math.cos(an) * rad, y + Math.sin(an) * rad, S.w, S.h); }
  g.drawImage(S.sp, x, y, S.w, S.h);
}
function cardCanvas3(k, o = {}) {
  const KK = o.k || CARD_K, key = k + (o.aw ? 'a' : '') + (window.FONT_OK ? 'f' : '') + (o.k ? '@' + o.k : ''); if (CARD3[key]) return CARD3[key];   // o.k：按别的倍数画一份（战场上用小的，省内存）
  const b = BK[k], r = b.r, W = CARD_W, H = CARD_H, [cv, g] = mkCv(W, H, KK), el = EL_COL[b.mat] || EL_COL.fire, kit = KITS[k];
  SILK_SRC = SILK_SRC || silkTex(300, 420, 11);
  onC(g, () => {
    // 外框
    rrect(g, 0, 0, W, H, 7); c.fillStyle = lgrad(0, 0, W, H, r === 3 ? [[0, '#cf4a30'], [.5, '#a32a19'], [1, '#6c1a10']] : r === 2 ? [[0, '#7e56b0'], [.5, '#55327c'], [1, '#2c1848']] : r === 1 ? [[0, '#2f84a4'], [.5, '#1b5a74'], [1, '#0f3646']] : [[0, '#51463a'], [1, '#2a231c']]); c.fill();
    c.save(); rrect(g, 0, 0, W, H, 7); c.clip();
    if (r === 3) { for (let i = 0; i < 6; i++) { yunqi(14 + i * 24.5, 3.8, 2.3, i % 2 ? 2.2 : -1, i % 2 ? -1 : 1, 'rgba(244,220,150,.95)', .9, 2.4); yunqi(14 + i * 24.5, H - 3.6, 2.3, i % 2 ? -1 : 2.2, i % 2 ? 1 : -1, 'rgba(244,220,150,.95)', .9, 2.4); }
      for (let i = 0; i < 8; i++) { yunqi(3.7, 18 + i * 25, 2.2, 1.2, 1, 'rgba(244,220,150,.9)', .85, 2.2); yunqi(W - 3.7, 18 + i * 25, 2.2, -1.9, 1, 'rgba(244,220,150,.9)', .85, 2.2); } }
    else if (r >= 1) { leiwen(8, 1.6, W - 16, 4, 'rgba(206,236,244,.85)', .7); leiwen(8, H - 5.6, W - 16, 4, 'rgba(206,236,244,.85)', .7); c.fillStyle = 'rgba(206,236,244,.6)'; for (let y = 12; y < H - 10; y += 6) { c.fillRect(2.6, y, 1.6, 3); c.fillRect(W - 4.2, y, 1.6, 3); } }
    c.restore();
    c.strokeStyle = r === 3 ? H3.jinL : r === 2 ? '#dcc8f4' : r === 1 ? '#bfe4ee' : H3.bo3; c.lineWidth = .8; rrect(g, .6, .6, W - 1.2, H - 1.2, 6.5); c.stroke();
    const god = r === 3 && !b.foe, foil = (x0, y0, x1, y1) => lgrad(x0, y0, x1, y1, [[0, '#fff3c4'], [.3, '#efd58c'], [.55, '#c9902b'], [.78, '#f6e2a0'], [1, '#b8862a']]);
    if (god) { c.strokeStyle = foil(0, 0, W, H); c.lineWidth = 2.2; rrect(g, 1.1, 1.1, W - 2.2, H - 2.2, 6.2); c.stroke(); }
    // 画心
    const X0 = 7, Y0 = 7, WW = W - 14, HH = H - 14;
    c.save(); rrect(g, X0, Y0, WW, HH, 2.5); c.clip();
    c.drawImage(SILK_SRC, (b.i * 37) % 120, (b.i * 53) % 160, WW * 1.2, HH * 1.2, X0, Y0, WW, HH);
    c.fillStyle = r === 3 ? 'rgba(217,150,40,.17)' : r === 2 ? 'rgba(122,78,168,.14)' : r === 1 ? 'rgba(31,100,128,.11)' : 'rgba(90,70,40,.06)'; c.fillRect(X0, Y0, WW, HH);
    // 远山两抹
    c.fillStyle = 'rgba(70,90,80,.14)'; c.beginPath(); c.moveTo(X0, 150); c.bezierCurveTo(30, 118, 44, 140, 62, 126); c.bezierCurveTo(84, 108, 104, 140, W - 7, 122); c.lineTo(W - 7, 170); c.lineTo(X0, 170); c.fill();
    // 身后的圆光
    const cx = W / 2 - 4, cy = 97;
    if (r === 3) { glow(cx, cy, god ? 88 : 78, god ? 'rgba(248,196,84,.66)' : 'rgba(240,186,84,.6)'); c.strokeStyle = god ? 'rgba(201,140,40,.55)' : 'rgba(184,50,31,.3)'; c.lineWidth = god ? 1 : .8; c.save(); c.translate(cx, cy); for (let i = 0; i < (god ? 36 : 28); i++) { c.rotate(TAU / (god ? 36 : 28)); c.beginPath(); c.moveTo(50, 0); c.lineTo(i % 2 ? (god ? 84 : 76) : (god ? 118 : 96), 0); c.stroke(); } c.restore();
      if (god) { const rr = rng(b.i * 7 + 3); for (let i = 0; i < 46; i++) { const px = X0 + rr() * WW, py = Y0 + rr() * HH, ps = .35 + rr() * .9; c.fillStyle = `rgba(255,${226 + Math.floor(rr() * 24)},${150 + Math.floor(rr() * 60)},${.45 + rr() * .5})`; c.beginPath(); c.arc(px, py, ps, 0, TAU); c.fill(); if (ps > 1) { c.strokeStyle = 'rgba(255,244,200,.7)'; c.lineWidth = .4; c.beginPath(); c.moveTo(px - ps * 2.6, py); c.lineTo(px + ps * 2.6, py); c.moveTo(px, py - ps * 2.6); c.lineTo(px, py + ps * 2.6); c.stroke(); } } }
      c.fillStyle = 'rgba(250,226,160,.55)'; c.beginPath(); c.arc(cx, cy, 47, 0, TAU); c.fill(); c.strokeStyle = H3.zhu; c.lineWidth = 1.1; c.beginPath(); c.arc(cx, cy, 47, 0, TAU); c.stroke(); c.strokeStyle = 'rgba(201,162,75,.9)'; c.lineWidth = .7; c.beginPath(); c.arc(cx, cy, 43.5, 0, TAU); c.stroke(); }
    else if (r >= 1) { glow(cx, cy, 66, (r === 2 ? 'rgba(150,110,210,.4)' : 'rgba(75,159,189,.34)')); c.fillStyle = (r === 2 ? 'rgba(232,220,246,.45)' : 'rgba(214,236,236,.4)'); c.beginPath(); c.arc(cx, cy, 44, 0, TAU); c.fill(); c.strokeStyle = (r === 2 ? 'rgba(98,58,150,.75)' : 'rgba(31,100,128,.75)'); c.lineWidth = 1; c.beginPath(); c.arc(cx, cy, 44, 0, TAU); c.stroke(); }
    else { c.fillStyle = 'rgba(70,52,34,.09)'; c.beginPath(); c.arc(cx, cy, 42, 0, TAU); c.fill(); c.strokeStyle = 'rgba(70,52,34,.35)'; c.lineWidth = .7; c.beginPath(); c.arc(cx, cy, 42, 0, TAU); c.stroke(); }
    // 这一只的气：按它的属性上色的云气
    yunduo(30, 44, 1.15, el[0], b.i + 1); yunduo(W - 38, 152, 1.25, el[0], b.i + 2); yunduo(26, 160, .9, el[1], b.i + 3);
    c.globalAlpha = .55; yunduo(W - 30, 70, .8, el[1], b.i + 4); c.globalAlpha = 1;
    // 脚下一笔地
    brushP(qPts(22, 161, 70, 155, 128, 162, 14), W_LEAF(5, .5), 'rgba(60,42,24,.3)'); brushP(qPts(40, 166, 76, 163, 112, 167, 10), W_LEAF(2.4, .5), 'rgba(60,42,24,.26)');
    // 异兽
    const f = ART_FRAME[k] || [0, 0, 1.2], s = f[2] * 1.05, ox = cx + 2 - f[0] * s, oy = 106 - f[1] * s;
    const S = inkSprite(() => { c.translate(ox, oy); c.scale(s, s); ART[k]({ aw: !!o.aw }, 1.3); }, W, H, KK);
    if (o.aw) { c.save(); c.translate(ox, oy); c.scale(s, s); awAura(k, 1.3); c.restore(); }
    drawInk(c, S, 0, 0, .9);
    if (o.aw && ART_AW[k]) { c.save(); c.translate(ox, oy); c.scale(s, s); ART_AW[k](1.3); c.restore(); }
    // 底下压一点暗，四边一圈旧
    c.fillStyle = lgrad(0, 160, 0, H - 7, [[0, 'rgba(50,30,12,0)'], [1, 'rgba(50,30,12,.5)']]); c.fillRect(X0, 160, WW, HH);
    c.strokeStyle = 'rgba(50,30,12,.5)'; c.lineWidth = 2.4; rrect(g, X0, Y0, WW, HH, 2.5); c.stroke();
    c.restore();
    c.strokeStyle = r === 3 ? H3.jinL : r === 2 ? '#dcc8f4' : r === 1 ? '#bfe4ee' : H3.bo3; c.lineWidth = .7; rrect(g, X0 - .4, Y0 - .4, WW + .8, HH + .8, 2.8); c.stroke();
    // 神品：四个角各压一块金的火云角
    if (god) for (const [qx, qy, sx, sy] of [[0, 0, 1, 1], [W, 0, -1, 1], [0, H, 1, -1], [W, H, -1, -1]]) { c.save(); c.translate(qx, qy); c.scale(sx, sy); c.fillStyle = foil(0, 0, 26, 26); c.beginPath(); c.moveTo(1.2, 7); c.quadraticCurveTo(1.2, 1.2, 7, 1.2); c.lineTo(27, 1.2); c.quadraticCurveTo(21, 5.5, 19, 9.5); c.quadraticCurveTo(13, 10, 10, 13); c.quadraticCurveTo(9.5, 19, 5.5, 21); c.quadraticCurveTo(4.6, 24, 1.2, 27); c.closePath(); c.fill(); c.strokeStyle = 'rgba(124,32,20,.9)'; c.lineWidth = .6; c.stroke(); yunqi(8.2, 8.2, 3.3, .9, 1, 'rgba(140,30,16,.95)', 1, 1.4); c.restore(); }
    // 榜题
    const nm = b.n, bh = nm.length * 15.5 + 9, bx = W - 7 - 5 - 20, by = 12;
    c.fillStyle = god ? foil(bx, by, bx + 20, by + bh) : r === 3 ? H3.zhu : r === 2 ? '#55327c' : r === 1 ? H3.qingD : '#3a2f25'; c.fillRect(bx, by, 20, bh); c.strokeStyle = god ? H3.zhuD : r === 3 ? H3.jinL : 'rgba(244,236,217,.75)'; c.lineWidth = .8; c.strokeRect(bx + 1.6, by + 1.6, 16.8, bh - 3.2);
    c.fillStyle = god ? '#5c120a' : H3.bai; c.font = `15px ${FT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i = 0; i < nm.length; i++) c.fillText(nm[i], bx + 10, by + 12.5 + i * 15.5);
    // 出自哪一经
    const jn = (JING[b.jing] || b.jing); c.fillStyle = 'rgba(58,40,22,.72)'; c.font = `8.5px ${FB}`; for (let i = 0; i < jn.length; i++) c.fillText(jn[i], 14.5, 17 + i * 9.6);
    const zz = b.zz || (b.yuan.match(/其状如[^，；。]+/) || [''])[0]; if (zz) { c.font = `9.5px ${FB}`; c.fillStyle = 'rgba(20,12,6,.75)'; c.fillText(zz, W / 2 + .6, H - 21.4); c.fillStyle = 'rgba(250,240,214,.95)'; c.fillText(zz, W / 2, H - 22); }
    // 类型印
    const ty = TYPES[kit ? kit.ty : 'zhan']; c.fillStyle = H3.mo; c.beginPath(); c.arc(21.5, H - 22.5, 12.2, 0, TAU); c.fill(); c.fillStyle = ty[2]; c.beginPath(); c.arc(21.5, H - 22.5, 11, 0, TAU); c.fill(); c.strokeStyle = 'rgba(244,236,217,.85)'; c.lineWidth = .9; c.beginPath(); c.arc(21.5, H - 22.5, 9, 0, TAU); c.stroke();
    c.fillStyle = H3.bai; c.font = `13px ${FT}`; c.fillText(ty[0], 21.5, H - 22);
    // 品质印
    c.save(); c.translate(W - 21, H - 22); c.rotate(-.07); c.fillStyle = god ? foil(-10.5, -10.5, 10.5, 10.5) : r === 0 ? '#6b5846' : H3.zhu; c.fillRect(-10.5, -10.5, 21, 21); c.strokeStyle = god ? H3.zhuD : r === 3 ? H3.jinL : 'rgba(244,236,217,.8)'; c.lineWidth = .9; c.strokeRect(-8.6, -8.6, 17.2, 17.2);
    c.fillStyle = god ? '#5c120a' : H3.bai; c.font = `14px ${FT}`; c.fillText(b.foe ? (r >= 2 ? '首' : r === 1 ? '精' : '妖') : RAR_N[r], 0, .8); c.restore();
    if (o.aw) { c.fillStyle = H3.jin; c.beginPath(); c.arc(W - 44, H - 22, 8.5, 0, TAU); c.fill(); c.fillStyle = H3.zhuD; c.font = `11px ${FT}`; c.fillText('觉', W - 44, H - 21.6); }
  });
  return CARD3[key] = cv;
}
const CARDURL3 = {};
function cardURL3(k, o = {}) { const key = k + (o.aw ? 'a' : '') + (window.FONT_OK ? 'f' : ''); return CARDURL3[key] || (CARDURL3[key] = cardCanvas3(k, o).toDataURL()); }
// 圆头像：出手顺序、队伍栏、布阵用
const TOK3 = {};
function tokenURL3(k, foe) {
  const key = k + (foe ? 'e' : ''); if (TOK3[key]) return TOK3[key];
  const b = BK[k], S = 52, [cv, g] = mkCv(S, S, 3), f = ART_FRAME[k] || [0, 0, 1.2], s = f[2] * .5;
  onC(g, () => {
    c.fillStyle = H3.mo; c.beginPath(); c.arc(26, 26, 26, 0, TAU); c.fill();
    c.save(); c.beginPath(); c.arc(26, 26, 22.5, 0, TAU); c.clip(); c.fillStyle = foe ? '#cdb089' : H3.bo; c.fillRect(0, 0, S, S); glow(26, 26, 26, b.r === 3 ? 'rgba(240,186,84,.75)' : b.r === 2 ? 'rgba(150,110,210,.6)' : b.r === 1 ? 'rgba(75,159,189,.45)' : 'rgba(120,90,50,.2)');
    c.translate(26 - f[0] * s * (foe ? -1 : 1), 31 - f[1] * s); c.scale(foe ? -s : s, s); ART[k]({}, 1.3); c.restore();
    c.strokeStyle = b.r === 3 ? H3.jinL : b.r === 2 ? '#b894e8' : b.r === 1 ? H3.qingL : H3.bo3; c.lineWidth = 2.2; c.beginPath(); c.arc(26, 26, 23.6, 0, TAU); c.stroke();
    if (foe) { c.strokeStyle = H3.zhu; c.lineWidth = 1; c.beginPath(); c.arc(26, 26, 21.6, 0, TAU); c.stroke(); }
  });
  return TOK3[key] = cv.toDataURL();
}
// 招式范围小图：两排六个点，亮着的是打得到的（敌方的格子前排在下；我方的是青色）
function shapeHTML(sh) {
  const P = { one: [4], row: [3, 4, 5], col: [1, 4], back: [1], backrow: [0, 1, 2], low: [2], atk: [0], all: [0, 1, 2, 3, 4, 5], rand: [0, 4, 5], self: [1], allies: [0, 1, 2, 3, 4, 5], rowA: [0, 1, 2] }[sh] || [];
  return `<i class="shp${ALLY_SH[sh] ? ' al' : ''}">${Array.from({ length: 6 }, (_, i) => `<b${P.includes(i) ? ' class="on"' : ''}></b>`).join('')}</i>`;
}
