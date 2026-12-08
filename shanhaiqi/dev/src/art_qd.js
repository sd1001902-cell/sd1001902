/* ================= 契斗：御魂师人像（燧人、屏翳、伶伦、禹、羲和、巫咸、羿、伯益） =================
   人像在 130×130 的格子里画半身：脸在 (0,-14)，肩膀到 y≈60。圆形头像和选职业的竖卡都用这一份。 */
const QDART = (() => {
  const INKC = '#1c1915';
  // 脸：耳朵、脸、眉、眼、鼻、嘴、腮红
  function face(o = {}) {
    const x = o.x || 0, y = o.y != null ? o.y : -14, sk = o.sk || '#e6cfa8', sh = o.sh || '#c9a97c';
    c.fillStyle = sh; c.beginPath(); c.moveTo(x - 6.5, y + 10); c.lineTo(x - 7, y + 24); c.lineTo(x + 7, y + 24); c.lineTo(x + 6.5, y + 10); c.fill();
    c.beginPath(); c.ellipse(x - 13.4, y + 1, 2.8, 4.4, -.15, 0, TAU); c.ellipse(x + 13.4, y + 1, 2.8, 4.4, .15, 0, TAU); c.fill();
    c.fillStyle = lgrad(x - 10, y - 16, x + 12, y + 18, [[0, sk], [1, sh]]);
    c.beginPath(); c.moveTo(x - 13, y - 6); c.quadraticCurveTo(x - 14, y + 9, x - 6.5, y + 15 + (o.jaw || 0)); c.quadraticCurveTo(x, y + 19 + (o.jaw || 0), x + 6.5, y + 15 + (o.jaw || 0)); c.quadraticCurveTo(x + 14, y + 9, x + 13, y - 6); c.quadraticCurveTo(x + 12, y - 18, x, y - 18); c.quadraticCurveTo(x - 12, y - 18, x - 13, y - 6); c.fill();
    const bw = o.browW || 1.9, bu = o.browUp || 0;
    brushP(qPts(x - 10.5, y - 3 + (o.browIn || 0) * -1, x - 6.5, y - 6.2 - bu, x - 2.4, y - 4 + (o.browIn || 0), 6), W_LEAF(bw), o.brow || INKC);
    brushP(qPts(x + 2.4, y - 4 + (o.browIn || 0), x + 6.5, y - 6.2 - bu, x + 10.5, y - 3 + (o.browIn || 0) * -1, 6), W_LEAF(bw), o.brow || INKC);
    const ey = y + .6, ew = o.eyeW || 3.1, eh = o.eyeH || 1.45;
    for (const sx of [-1, 1]) { const ex = x + sx * 5.8;
      c.fillStyle = '#f6eedc'; c.beginPath(); c.moveTo(ex - ew, ey); c.quadraticCurveTo(ex, ey - eh * 1.9, ex + ew, ey); c.quadraticCurveTo(ex, ey + eh * 1.3, ex - ew, ey); c.fill();
      c.save(); c.clip(); c.fillStyle = o.eye || '#3a2414'; c.beginPath(); c.arc(ex + sx * .2, ey - .1, eh * 1.15, 0, TAU); c.fill(); c.fillStyle = '#0c0806'; c.beginPath(); c.arc(ex + sx * .2, ey - .1, eh * .55, 0, TAU); c.fill(); c.restore();
      c.fillStyle = 'rgba(255,250,235,.9)'; c.beginPath(); c.arc(ex - .6, ey - .7, .55, 0, TAU); c.fill();
      c.strokeStyle = '#1c1410'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(ex - ew - .2, ey + .2); c.quadraticCurveTo(ex, ey - eh * 1.9, ex + ew + .2, ey - .2 * sx); c.stroke(); }
    c.strokeStyle = 'rgba(90,56,36,.6)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x - .4, y + 2.5); c.quadraticCurveTo(x - 1.8, y + 7.4, x + .9, y + 8); c.stroke();
    c.fillStyle = 'rgba(200,110,80,.16)'; c.beginPath(); c.ellipse(x - 8.4, y + 6.5, 3.2, 2, 0, 0, TAU); c.ellipse(x + 8.4, y + 6.5, 3.2, 2, 0, 0, TAU); c.fill();
    if (!o.noMouth) { c.strokeStyle = o.lip || '#8a4232'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(x - 3.2, y + 11.4); c.quadraticCurveTo(x, y + 12.6, x + 3.2, y + 11.4); c.stroke(); }
    if (o.age) { c.strokeStyle = 'rgba(90,56,36,.35)'; c.lineWidth = .7; c.beginPath(); c.moveTo(x - 6, y - 9); c.lineTo(x + 6, y - 9); c.moveTo(x - 5, y - 11); c.lineTo(x + 5, y - 11); c.moveTo(x - 5, y + 6); c.quadraticCurveTo(x - 6.5, y + 10, x - 4.5, y + 12); c.moveTo(x + 5, y + 6); c.quadraticCurveTo(x + 6.5, y + 10, x + 4.5, y + 12); c.stroke(); }
  }
  // 交领长袍：左右两片、里衣一道白边
  function robe(o) {
    const col = o.col, dk = o.dk, inner = o.inner || '#efe6d3';
    c.fillStyle = lgrad(0, 10, 0, 64, [[0, col], [1, dk]]);
    c.beginPath(); c.moveTo(-46, 66); c.quadraticCurveTo(-44, 22, -26, 16); c.quadraticCurveTo(-12, 10, 0, 12); c.quadraticCurveTo(12, 10, 26, 16); c.quadraticCurveTo(44, 22, 46, 66); c.fill();
    c.fillStyle = inner; c.beginPath(); c.moveTo(-8, 10); c.lineTo(8, 10); c.lineTo(10, 16); c.lineTo(-4, 40); c.lineTo(-11, 15); c.fill();
    c.fillStyle = o.trim || dk; c.beginPath(); c.moveTo(-11, 13); c.lineTo(-6, 13); c.lineTo(5, 44); c.lineTo(0, 46); c.fill();
    c.beginPath(); c.moveTo(11, 13); c.lineTo(6, 13); c.lineTo(-3, 38); c.lineTo(1, 41); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-30, 30); c.quadraticCurveTo(-34, 46, -32, 64); c.moveTo(30, 30); c.quadraticCurveTo(34, 46, 32, 64); c.stroke();
  }
  // 云头卷：领口、背景用
  function curl(x, y, r, col, w = 1.4) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(x, y, r, Math.PI * .2, Math.PI * 1.9); c.arc(x + r * .35, y - r * .1, r * .45, Math.PI * 1.9, Math.PI * .9, true); c.stroke(); }

  const P = {};
  // 燧人：钻木取火。乱发、红布束额、短须，披兽皮，右手举着一根火钻，顶上一团火
  P.suiren = (t = 0) => {
    // 披的兽皮
    c.fillStyle = lgrad(0, 10, 0, 64, [[0, '#a8743a'], [1, '#6a4420']]);
    c.beginPath(); c.moveTo(-46, 66); c.quadraticCurveTo(-46, 24, -28, 16); c.lineTo(-16, 12); c.lineTo(-10, 20); c.lineTo(-4, 13); c.lineTo(2, 21); c.lineTo(8, 13); c.lineTo(14, 19); c.lineTo(22, 13); c.lineTo(30, 17); c.quadraticCurveTo(46, 26, 46, 66); c.fill();
    c.fillStyle = 'rgba(52,30,14,.75)'; [[-30, 30], [-18, 40], [-34, 50], [18, 34], [30, 44], [8, 52], [-6, 32], [24, 56], [-22, 58]].forEach(([x, y], i) => { c.beginPath(); c.ellipse(x, y, 3 + (i % 3), 2.2 + (i % 2), i, 0, TAU); c.fill(); });
    c.strokeStyle = '#3a2412'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(-38, 36); c.quadraticCurveTo(0, 46, 38, 32); c.stroke();
    c.fillStyle = '#c8442c'; c.beginPath(); c.arc(-2, 44, 3, 0, TAU); c.fill();
    // 右臂举火钻
    c.fillStyle = '#9a6634'; c.beginPath(); c.moveTo(26, 20); c.quadraticCurveTo(36, 24, 40, 40); c.lineTo(30, 44); c.quadraticCurveTo(26, 30, 22, 26); c.fill();
    c.strokeStyle = '#5a3a1c'; c.lineWidth = 3.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(38, 46); c.lineTo(31, -22); c.stroke();
    c.fillStyle = '#c99a6a'; c.beginPath(); c.ellipse(35, 28, 5, 6, -.2, 0, TAU); c.fill();
    glow(31, -30, 22, 'rgba(255,170,60,.5)');
    const fl = (s, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(31 - 7 * s, -22); c.quadraticCurveTo(31 - 9 * s, -32 * s - 2, 31 - 1 * s, -44 * s + 4 + Math.sin(t * 6) * 1.5); c.quadraticCurveTo(31 + 3 * s, -34 * s, 31 + 7 * s, -24); c.quadraticCurveTo(31, -18, 31 - 7 * s, -22); c.fill(); };
    fl(1.05, '#d8502a'); fl(.78, '#f09a3c'); fl(.5, '#fff0b0');
    c.save(); c.translate(0, -17); c.scale(1.14, 1.14);
    face({ y: 0, sk: '#d9b088', sh: '#ad8056', brow: '#2a1a10', browW: 2.6, browIn: 1, age: 1 });
    // 胡茬、短须
    c.fillStyle = 'rgba(40,24,14,.28)'; c.beginPath(); c.moveTo(-12, 4); c.quadraticCurveTo(-12, 16, 0, 19); c.quadraticCurveTo(12, 16, 12, 4); c.quadraticCurveTo(0, 14, -12, 4); c.fill();
    brushP(qPts(-6, 9.6, -2, 8.4, 0, 9.4, 5), W_TAPER(2.2, .6), '#2a1a10'); brushP(qPts(6, 9.6, 2, 8.4, 0, 9.4, 5), W_TAPER(2.2, .6), '#2a1a10');
    // 乱发
    c.fillStyle = '#231710';
    c.beginPath(); c.moveTo(-15, -2); c.quadraticCurveTo(-20, -22, -4, -30); c.quadraticCurveTo(12, -34, 17, -18); c.quadraticCurveTo(18, -8, 15, -2); c.quadraticCurveTo(13, -14, 0, -16); c.quadraticCurveTo(-12, -14, -15, -2); c.fill();
    [[-14, -10, -26, 0], [-16, -18, -28, -14], [-12, -26, -20, -36], [-2, -30, -4, -42], [8, -30, 14, -40], [15, -22, 26, -26], [16, -12, 26, -6], [-15, -4, -22, 12], [15, -4, 22, 12]].forEach(([x0, y0, x1, y1]) => tuft(x0, y0, Math.atan2(y1 - y0, x1 - x0), Math.hypot(x1 - x0, y1 - y0), 4.2, '#231710', .2));
    c.fillStyle = '#b8321f'; c.beginPath(); c.moveTo(-16, -12); c.quadraticCurveTo(0, -17, 16, -12); c.lineTo(16, -8.6); c.quadraticCurveTo(0, -13.4, -16, -8.6); c.fill();
    brushP(qPts(-16, -10, -22, -6, -24, 4, 6), W_TAPER(2.6, .8), '#b8321f'); brushP(qPts(-16, -10, -20, -2, -19, 8, 6), W_TAPER(2.2, .6), '#9a2814');
    c.restore();
  };
  // 屏翳：雨师。长发披肩、玉簪，深青长袍、云头领，左手托一朵雨云
  P.pingyi = (t = 0) => {
    c.fillStyle = '#16202e'; c.beginPath(); c.moveTo(-15, -6); c.quadraticCurveTo(-22, 20, -24, 40); c.lineTo(-12, 40); c.quadraticCurveTo(-12, 16, -10, 2); c.fill(); c.beginPath(); c.moveTo(15, -6); c.quadraticCurveTo(22, 20, 24, 40); c.lineTo(12, 40); c.quadraticCurveTo(12, 16, 10, 2); c.fill();
    robe({ col: '#2f5a8a', dk: '#15283e', trim: '#e8eef2', inner: '#d8e4ea' });
    for (let i = 0; i < 6; i++) curl(-34 + i * 13, 58 + (i % 2) * 3, 4, 'rgba(232,238,242,.55)');
    curl(-20, 26, 3.4, 'rgba(232,238,242,.8)'); curl(16, 26, 3.4, 'rgba(232,238,242,.8)');
    // 左手托云
    c.fillStyle = '#244a72'; c.beginPath(); c.moveTo(-28, 20); c.quadraticCurveTo(-42, 18, -40, 0); c.lineTo(-32, -2); c.quadraticCurveTo(-32, 12, -22, 18); c.fill();
    c.fillStyle = '#e8d4b0'; c.beginPath(); c.ellipse(-36, -3, 4.6, 3.4, -.4, 0, TAU); c.fill();
    const cy = -22 + Math.sin(t * 2) * 1;
    c.fillStyle = 'rgba(214,226,236,.95)'; [[-44, cy, 7], [-36, cy - 5, 8], [-27, cy - 1, 7], [-38, cy + 3, 7]].forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); });
    c.fillStyle = 'rgba(160,184,206,.9)'; c.beginPath(); c.ellipse(-36, cy + 6, 14, 3, 0, 0, TAU); c.fill();
    curl(-40, cy - 2, 3, 'rgba(120,150,180,.8)', 1.1); curl(-30, cy - 3, 2.6, 'rgba(120,150,180,.8)', 1.1);
    c.strokeStyle = 'rgba(150,190,220,.8)'; c.lineWidth = 1.1; for (let i = 0; i < 5; i++) { const x = -46 + i * 5, y0 = cy + 10 + (i % 2) * 3; c.beginPath(); c.moveTo(x, y0); c.lineTo(x - 2, y0 + 8); c.stroke(); }
    c.save(); c.translate(0, -17); c.scale(1.14, 1.14);
    face({ y: 0, sk: '#eedcc0', sh: '#cdb092', brow: '#1a1612', browW: 1.5, eyeH: 1.3, lip: '#9a4a3c' });
    // 头发：中分，前额两缕，头顶一髻、玉簪
    c.fillStyle = '#16202e';
    c.beginPath(); c.moveTo(-14.5, 2); c.quadraticCurveTo(-17, -20, 0, -21); c.quadraticCurveTo(17, -20, 14.5, 2); c.quadraticCurveTo(12, -10, 4, -14); c.quadraticCurveTo(0, -12, -4, -14); c.quadraticCurveTo(-12, -10, -14.5, 2); c.fill();
    c.beginPath(); c.ellipse(0, -26, 7, 6, 0, 0, TAU); c.fill();
    c.strokeStyle = '#6ab89a'; c.lineWidth = 2; c.beginPath(); c.moveTo(-14, -29); c.lineTo(14, -24); c.stroke(); c.fillStyle = '#8ad8b8'; c.beginPath(); c.arc(-14, -29, 2, 0, TAU); c.fill();
    brushP(qPts(-12, -8, -15, 4, -13, 14, 6), W_TAPER(2, .4), '#16202e'); brushP(qPts(12, -8, 15, 4, 13, 14, 6), W_TAPER(2, .4), '#16202e');
    c.restore();
  };
  // 伶伦：黄帝的乐官。高冠、紫袍金领，胸前插一束律管，右手举鼓槌，腰下一面小鼓
  P.linglun = (t = 0) => {
    robe({ col: '#5e3c8e', dk: '#2a1a44', trim: '#d8a84a', inner: '#efe6d3' });
    c.fillStyle = '#d8a84a'; c.fillRect(-44, 44, 88, 3);
    // 小鼓
    c.save(); c.translate(-28, 52); c.rotate(-.15);
    c.fillStyle = '#7c2014'; c.beginPath(); c.ellipse(0, 0, 13, 9, 0, 0, TAU); c.fill(); c.fillStyle = '#e8d8b0'; c.beginPath(); c.ellipse(0, -2, 12, 6.5, 0, 0, TAU); c.fill();
    c.fillStyle = '#d8a84a'; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; c.beginPath(); c.arc(Math.cos(a) * 12, -2 + Math.sin(a) * 6.5, .9, 0, TAU); c.fill(); }
    c.strokeStyle = '#7c2014'; c.lineWidth = 1.2; c.beginPath(); c.arc(0, -2, 3.6, 0, Math.PI * 1.6); c.stroke(); c.restore();
    // 律管
    for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? '#a8b860' : '#8a9a48'; c.fillRect(10 + i * 3.2, 18 - i * 2.4, 2.6, 26 + i * 2.4); c.fillStyle = '#5a6a28'; c.fillRect(10 + i * 3.2, 30, 2.6, 1); }
    c.fillStyle = '#7c2014'; c.fillRect(9, 36, 18, 3);
    // 右臂举鼓槌
    c.fillStyle = '#4a2e72'; c.beginPath(); c.moveTo(26, 18); c.quadraticCurveTo(42, 14, 42, -4); c.lineTo(34, -6); c.quadraticCurveTo(34, 8, 22, 12); c.fill();
    c.fillStyle = '#e6cfa8'; c.beginPath(); c.ellipse(38, -8, 4.4, 4, 0, 0, TAU); c.fill();
    c.strokeStyle = '#5a3a1c'; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(38, -6); c.lineTo(44, -34); c.stroke(); c.fillStyle = '#b8321f'; c.beginPath(); c.arc(44.6, -36, 4, 0, TAU); c.fill();
    c.save(); c.translate(0, -17); c.scale(1.14, 1.14);
    face({ y: 0, sk: '#ead6b4', sh: '#c9ab88', brow: '#1c1915', browW: 1.6, browUp: 1, age: 1 });
    // 八字胡、山羊须
    brushP(qPts(-1, 9.4, -5, 9, -9, 12.5, 6), W_TAPER(1.8, .3), '#1c1915'); brushP(qPts(1, 9.4, 5, 9, 9, 12.5, 6), W_TAPER(1.8, .3), '#1c1915');
    brushP(qPts(0, 14, -1, 20, 0, 26, 6), W_TAPER(3, .4), '#1c1915');
    // 发、高冠
    c.fillStyle = '#1c1915'; c.beginPath(); c.moveTo(-14, -2); c.quadraticCurveTo(-15, -18, 0, -19); c.quadraticCurveTo(15, -18, 14, -2); c.quadraticCurveTo(10, -13, 0, -13); c.quadraticCurveTo(-10, -13, -14, -2); c.fill();
    c.fillStyle = '#231c2c'; c.beginPath(); c.moveTo(-9, -17); c.lineTo(-11, -42); c.quadraticCurveTo(0, -48, 11, -42); c.lineTo(9, -17); c.fill();
    c.fillStyle = '#d8a84a'; c.fillRect(-10, -22, 20, 2.6); c.fillRect(-10.6, -38, 21.2, 1.8);
    c.strokeStyle = '#d8a84a'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-15, -30); c.lineTo(15, -30); c.stroke();
    c.strokeStyle = '#231c2c'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-9, -18); c.quadraticCurveTo(-14, 0, -12, 12); c.moveTo(9, -18); c.quadraticCurveTo(14, 0, 12, 12); c.stroke();
    c.restore();
  };
  // 禹：治水的人。斗笠、浓须，漆皮甲、金钉，右肩扛一把耒锸
  P.yu = (t = 0) => {
    robe({ col: '#6a4a2a', dk: '#3a2614', trim: '#2a1a10', inner: '#d8c8a0' });
    // 漆皮甲：一片片
    for (let r = 0; r < 4; r++) for (let i = -4; i <= 4; i++) { const x = i * 9 + (r % 2) * 4.5, y = 22 + r * 9; if (Math.abs(x) > 40 - r * 1) continue; c.fillStyle = r % 2 ? '#5a1810' : '#6e2014'; c.beginPath(); c.moveTo(x - 4.2, y); c.lineTo(x + 4.2, y); c.lineTo(x + 4.2, y + 7); c.quadraticCurveTo(x, y + 9.5, x - 4.2, y + 7); c.fill(); c.fillStyle = '#d8a84a'; c.beginPath(); c.arc(x, y + 2, .9, 0, TAU); c.fill(); }
    c.fillStyle = '#3a1a10'; c.beginPath(); c.moveTo(-40, 26); c.quadraticCurveTo(-30, 14, -18, 16); c.lineTo(-22, 26); c.fill(); c.beginPath(); c.moveTo(40, 26); c.quadraticCurveTo(30, 14, 18, 16); c.lineTo(22, 26); c.fill();
    // 耒锸
    c.strokeStyle = '#7a5428'; c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(-30, 62); c.lineTo(38, -30); c.stroke();
    c.save(); c.translate(40, -33); c.rotate(-.93); c.fillStyle = lgrad(-6, 0, 6, 0, [[0, '#8a7a4a'], [.5, '#d8c890'], [1, '#6a5a32']]); c.beginPath(); c.moveTo(-7, 0); c.lineTo(7, 0); c.lineTo(5.5, -15); c.quadraticCurveTo(0, -19, -5.5, -15); c.fill(); c.strokeStyle = '#4a3a1a'; c.lineWidth = .8; c.stroke(); c.restore();
    c.fillStyle = '#c49a6c'; c.beginPath(); c.ellipse(24, 0, 4.8, 4.2, -.5, 0, TAU); c.fill();
    c.save(); c.translate(0, -17); c.scale(1.14, 1.14);
    face({ y: 0, sk: '#d2a87c', sh: '#a87e54', brow: '#1a120c', browW: 2.8, browIn: 1.2, age: 1, jaw: 1, noMouth: 1 });
    // 浓须
    c.fillStyle = '#1e1610'; c.beginPath(); c.moveTo(-12, 4); c.quadraticCurveTo(-14, 22, -4, 28); c.quadraticCurveTo(0, 31, 4, 28); c.quadraticCurveTo(14, 22, 12, 4); c.quadraticCurveTo(8, 12, 4, 10); c.quadraticCurveTo(0, 9, -4, 10); c.quadraticCurveTo(-8, 12, -12, 4); c.fill();
    c.fillStyle = '#8a4232'; c.beginPath(); c.ellipse(0, 12.6, 2.8, 1, 0, 0, TAU); c.fill();
    for (let i = 0; i < 5; i++) { c.strokeStyle = 'rgba(80,60,40,.5)'; c.lineWidth = .6; c.beginPath(); c.moveTo(-6 + i * 3, 16); c.lineTo(-6.5 + i * 3.2, 25); c.stroke(); }
    // 斗笠
    c.fillStyle = '#1e1610'; c.beginPath(); c.moveTo(-14, -2); c.quadraticCurveTo(-15, -14, 0, -15); c.quadraticCurveTo(15, -14, 14, -2); c.quadraticCurveTo(8, -9, 0, -9); c.quadraticCurveTo(-8, -9, -14, -2); c.fill();
    c.fillStyle = lgrad(0, -36, 0, -10, [[0, '#d8bf7a'], [1, '#9a7a3a']]); c.beginPath(); c.moveTo(-36, -10); c.quadraticCurveTo(-12, -16, 0, -36); c.quadraticCurveTo(12, -16, 36, -10); c.quadraticCurveTo(0, -6, -36, -10); c.fill();
    c.strokeStyle = 'rgba(90,64,24,.6)'; c.lineWidth = .7; for (let i = -5; i <= 5; i++) { c.beginPath(); c.moveTo(0, -35); c.lineTo(i * 6.8, -9.6 + Math.abs(i) * -.2); c.stroke(); }
    c.strokeStyle = '#6a4a1a'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-36, -10); c.quadraticCurveTo(0, -5, 36, -10); c.stroke();
    c.strokeStyle = '#3a2614'; c.lineWidth = 1; c.beginPath(); c.moveTo(-12, -8); c.quadraticCurveTo(-14, 6, -6, 24); c.moveTo(12, -8); c.quadraticCurveTo(14, 6, 6, 24); c.stroke();
    c.restore();
  };

  // 一条蛇：沿一段波浪画，头在末端
  function snake(pts, w, col, dk) { brushP(pts, u => w * (0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, u * 0.92 + 0.08))), col);
    const n = pts.length, [hx, hy] = pts[n - 1], [px, py] = pts[n - 3], a = Math.atan2(hy - py, hx - px);
    c.save(); c.translate(hx, hy); c.rotate(a); c.fillStyle = col; c.beginPath(); c.ellipse(1.5, 0, 4.4, 3, 0, 0, TAU); c.fill();
    c.fillStyle = '#f6e6a0'; c.beginPath(); c.arc(2.6, -1.3, .9, 0, TAU); c.fill(); c.fillStyle = '#100a06'; c.beginPath(); c.arc(2.8, -1.3, .45, 0, TAU); c.fill();
    c.strokeStyle = '#b8321f'; c.lineWidth = .8; c.beginPath(); c.moveTo(5.6, 0); c.lineTo(9, 0); c.lineTo(10.4, -1.2); c.moveTo(9, 0); c.lineTo(10.4, 1.2); c.stroke();
    c.restore(); c.strokeStyle = dk; c.lineWidth = .7; for (let i = 3; i < n - 3; i += 2) { const [x, y] = pts[i]; c.beginPath(); c.arc(x, y, w * .28, 0, Math.PI); c.stroke(); } }
  const wave = (x0, y0, x1, y1, amp, k, n = 22) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n, nx = -(y1 - y0), ny = x1 - x0, L = Math.hypot(nx, ny) || 1, s = Math.sin(u * Math.PI * k) * amp; return [x0 + (x1 - x0) * u + nx / L * s, y0 + (y1 - y0) * u + ny / L * s]; });

  // 羲和：驭日的女神。背后一轮大日，双髻金簪、额前日形花钿，朱红长袍金云纹，披帛绕身，左手托一个小日
  P.xihe = (t = 0) => {
    glow(0, -26, 64, 'rgba(255,214,120,.55)');
    c.fillStyle = rgrad(0, -26, 4, 40, [[0, '#fff4c8'], [.55, '#f4b84a'], [1, '#d4682a']]); c.beginPath(); c.arc(0, -26, 39, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(255,240,190,.75)'; c.lineWidth = 1.4; c.lineCap = 'round';
    for (let i = 0; i < 18; i++) { const a = i / 18 * TAU + .09, r0 = 42, r1 = 47 + (i % 2) * 4; c.beginPath(); c.moveTo(Math.cos(a) * r0, -26 + Math.sin(a) * r0); c.lineTo(Math.cos(a) * r1, -26 + Math.sin(a) * r1); c.stroke(); }
    c.strokeStyle = 'rgba(200,90,30,.35)'; c.lineWidth = 1; c.beginPath(); c.arc(0, -26, 33, 0, TAU); c.stroke();
    // 披下来的长发
    c.fillStyle = '#1a100c'; c.beginPath(); c.moveTo(-15, -8); c.quadraticCurveTo(-24, 18, -22, 44); c.lineTo(-10, 40); c.quadraticCurveTo(-12, 14, -9, 0); c.fill();
    c.beginPath(); c.moveTo(15, -8); c.quadraticCurveTo(24, 18, 22, 44); c.lineTo(10, 40); c.quadraticCurveTo(12, 14, 9, 0); c.fill();
    robe({ col: '#c43a24', dk: '#6a160c', trim: '#e8c060', inner: '#f6e8c8' });
    c.globalAlpha = .7; for (let i = 0; i < 5; i++) curl(-30 + i * 15, 54 + (i % 2) * 4, 4, '#efd58c', 1.2); curl(-24, 30, 3.4, '#efd58c', 1.2); curl(22, 32, 3.4, '#efd58c', 1.2); c.globalAlpha = 1;
    c.fillStyle = '#e8c060'; c.fillRect(-40, 46, 80, 2.4);
    // 披帛：从右肩绕到左手，飘起来
    brushP(qPts(28, 18, 52, 6, 46, -20, 10), W_TAPER(4.2, 1.2), 'rgba(246,226,170,.92)');
    brushP(qPts(-26, 22, -48, 30, -52, 52, 10), W_TAPER(4, 1.4), 'rgba(246,226,170,.92)');
    // 左手托小日
    c.fillStyle = '#a82a18'; c.beginPath(); c.moveTo(-26, 22); c.quadraticCurveTo(-42, 20, -40, 4); c.lineTo(-31, 2); c.quadraticCurveTo(-32, 14, -20, 18); c.fill();
    c.fillStyle = '#f0dcc0'; c.beginPath(); c.ellipse(-36, 0, 4.6, 3.4, -.4, 0, TAU); c.fill();
    const sy = -12 + Math.sin(t * 2) * .8; glow(-38, sy, 14, 'rgba(255,200,90,.7)');
    c.fillStyle = rgrad(-38, sy, 1, 7, [[0, '#fffbe0'], [.6, '#f6c050'], [1, '#e07a2a']]); c.beginPath(); c.arc(-38, sy, 6.6, 0, TAU); c.fill();
    c.save(); c.translate(0, -17); c.scale(1.14, 1.14);
    face({ y: 0, sk: '#f2dec4', sh: '#d4b494', brow: '#1a1210', browW: 1.4, browUp: .6, eyeH: 1.35, lip: '#c03a2a' });
    // 额前日形花钿
    c.fillStyle = '#d8402a'; c.beginPath(); c.arc(0, -9.5, 1.5, 0, TAU); c.fill();
    c.strokeStyle = '#d8402a'; c.lineWidth = .7; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; c.beginPath(); c.moveTo(Math.cos(a) * 2.2, -9.5 + Math.sin(a) * 2.2); c.lineTo(Math.cos(a) * 3.4, -9.5 + Math.sin(a) * 3.4); c.stroke(); }
    // 发：中分，双髻、金簪
    c.fillStyle = '#1a100c';
    c.beginPath(); c.moveTo(-14.5, 3); c.quadraticCurveTo(-17, -20, 0, -21); c.quadraticCurveTo(17, -20, 14.5, 3); c.quadraticCurveTo(12, -9, 4, -14.5); c.quadraticCurveTo(0, -12.5, -4, -14.5); c.quadraticCurveTo(-12, -9, -14.5, 3); c.fill();
    c.beginPath(); c.ellipse(-9, -25, 6.4, 7, -.35, 0, TAU); c.ellipse(9, -25, 6.4, 7, .35, 0, TAU); c.fill();
    c.strokeStyle = '#e8c060'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-19, -30); c.lineTo(-1, -21); c.moveTo(19, -30); c.lineTo(1, -21); c.stroke();
    c.fillStyle = '#f6d070'; [[-19, -30], [19, -30]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 2.2, 0, TAU); c.fill(); });
    c.fillStyle = '#c43a24'; c.beginPath(); c.arc(0, -22, 2.4, 0, TAU); c.fill();
    brushP(qPts(-12.5, -7, -15.5, 4, -13, 15, 6), W_TAPER(2, .4), '#1a100c'); brushP(qPts(12.5, -7, 15.5, 4, 13, 15, 6), W_TAPER(2, .4), '#1a100c');
    c.restore();
  };
  // 巫咸：群巫之长。乱发插着五根羽毛，脸上朱砂纹，墨绿巫袍、兽牙项圈；右手操青蛇，左手操赤蛇
  P.wuxian = (t = 0) => {
    // 羽冠（在头后面）
    const fe = [['#b8321f', -48], ['#1c1915', -24], ['#e8dcc0', 0], ['#1c1915', 24], ['#b8321f', 48]];
    fe.forEach(([col, d]) => { const a = (-90 + d) * Math.PI / 180; c.save(); c.translate(0, -36); c.rotate(a + Math.PI / 2);
      c.fillStyle = col; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-6, -16, 0, -34); c.quadraticCurveTo(6, -16, 0, 0); c.fill();
      c.strokeStyle = col === '#e8dcc0' ? '#8a7a5a' : 'rgba(240,230,200,.55)'; c.lineWidth = .7; c.beginPath(); c.moveTo(0, -2); c.lineTo(0, -32); c.stroke(); c.restore(); });
    // 乱发披下
    c.fillStyle = '#16120e'; c.beginPath(); c.moveTo(-15, -8); c.quadraticCurveTo(-28, 16, -26, 40); c.lineTo(-12, 36); c.quadraticCurveTo(-13, 12, -9, 0); c.fill();
    c.beginPath(); c.moveTo(15, -8); c.quadraticCurveTo(28, 16, 26, 40); c.lineTo(12, 36); c.quadraticCurveTo(13, 12, 9, 0); c.fill();
    robe({ col: '#2e4a38', dk: '#0e1a12', trim: '#b8321f', inner: '#cfc0a0' });
    // 兽牙项圈
    c.strokeStyle = '#3a2412'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-20, 16); c.quadraticCurveTo(0, 30, 20, 16); c.stroke();
    c.fillStyle = '#efe6d0'; for (let i = 0; i < 9; i++) { const u = i / 8, x = -18 + u * 36, y = 16 + Math.sin(u * Math.PI) * 13; c.beginPath(); c.moveTo(x - 1.6, y); c.lineTo(x + 1.6, y); c.lineTo(x, y + 5 - Math.abs(u - .5) * 3); c.fill(); }
    c.strokeStyle = 'rgba(184,50,31,.7)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-34, 40); c.lineTo(-28, 46); c.lineTo(-34, 52); c.moveTo(34, 40); c.lineTo(28, 46); c.lineTo(34, 52); c.stroke();
    // 两只手、两条蛇（他的右手在画面左边，操青蛇；左手在右边，操赤蛇）
    c.fillStyle = '#243c2e'; c.beginPath(); c.moveTo(-26, 22); c.quadraticCurveTo(-44, 22, -42, 2); c.lineTo(-33, 0); c.quadraticCurveTo(-34, 14, -20, 18); c.fill();
    c.beginPath(); c.moveTo(26, 22); c.quadraticCurveTo(44, 22, 42, 2); c.lineTo(33, 0); c.quadraticCurveTo(34, 14, 20, 18); c.fill();
    const sw = Math.sin(t * 3) * 1.5;
    snake(wave(-40, 22, -44, -34 + sw, 4.5, 3), 4.2, '#4f8a52', '#2a5a30');
    snake(wave(40, 22, 44, -34 - sw, 4.5, 3), 4.2, '#b8402a', '#7a2014');
    c.fillStyle = '#c9a07a'; c.beginPath(); c.ellipse(-38, -1, 4.6, 3.8, -.3, 0, TAU); c.ellipse(38, -1, 4.6, 3.8, .3, 0, TAU); c.fill();
    c.save(); c.translate(0, -17); c.scale(1.14, 1.14);
    face({ y: 0, sk: '#cfa47c', sh: '#a47a52', brow: '#140e0a', browW: 2.4, browIn: 1.4, eyeH: 1.25, age: 1, lip: '#6a2a1c' });
    // 朱砂脸纹
    c.strokeStyle = '#c0301c'; c.lineWidth = 1.1; for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(sx * (4 + i * 2.2), 4.2); c.lineTo(sx * (3.4 + i * 2.2), 8.6); c.stroke(); }
    c.beginPath(); c.moveTo(0, -12); c.lineTo(0, -6.5); c.stroke();
    // 胡须几缕
    brushP(qPts(-3, 13.5, -4, 19, -2, 24, 6), W_TAPER(1.6, .3), '#16120e'); brushP(qPts(3, 13.5, 4, 19, 2, 24, 6), W_TAPER(1.6, .3), '#16120e');
    // 乱发、额上骨饰
    c.fillStyle = '#16120e';
    c.beginPath(); c.moveTo(-15, 2); c.quadraticCurveTo(-19, -20, 0, -21); c.quadraticCurveTo(19, -20, 15, 2); c.quadraticCurveTo(12, -11, 0, -13); c.quadraticCurveTo(-12, -11, -15, 2); c.fill();
    [[-14, -8, -22, 2], [-14, -16, -24, -14], [14, -8, 22, 2], [14, -16, 24, -14], [-8, -20, -12, -28], [8, -20, 12, -28]].forEach(([x0, y0, x1, y1]) => tuft(x0, y0, Math.atan2(y1 - y0, x1 - x0), Math.hypot(x1 - x0, y1 - y0), 3.6, '#16120e', .25));
    c.fillStyle = '#efe6d0'; c.beginPath(); c.ellipse(0, -16, 4, 2.4, 0, 0, TAU); c.fill(); c.fillStyle = '#16120e'; c.beginPath(); c.arc(-1.3, -16.2, .7, 0, TAU); c.arc(1.3, -16.2, .7, 0, TAU); c.fill();
    c.restore();
  };
  // 羿：射日的人。红抹额、发髻，短须，皮甲；左手持一张大弓，背后箭筒露出几支箭
  P.yi = (t = 0) => {
    // 背后箭筒
    c.save(); c.translate(26, 2); c.rotate(.42);
    c.fillStyle = '#5a3a1c'; c.fillRect(-6, -30, 12, 44); c.fillStyle = '#7c2014'; c.fillRect(-6, -30, 12, 4); c.fillRect(-6, 4, 12, 3);
    for (let i = 0; i < 4; i++) { const x = -4 + i * 2.7; c.strokeStyle = '#8a6a3a'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, -30); c.lineTo(x, -44 - (i % 2) * 3); c.stroke();
      c.fillStyle = i % 2 ? '#e8dcc0' : '#b8321f'; c.beginPath(); c.moveTo(x, -44 - (i % 2) * 3); c.lineTo(x - 1.8, -38 - (i % 2) * 3); c.lineTo(x, -40 - (i % 2) * 3); c.lineTo(x + 1.8, -38 - (i % 2) * 3); c.fill(); }
    c.restore();
    robe({ col: '#8a6238', dk: '#3e2612', trim: '#2a1a10', inner: '#d8c8a0' });
    // 皮甲：胸前护片、斜挎箭带
    c.fillStyle = '#5a3a1c'; c.beginPath(); c.moveTo(-20, 22); c.quadraticCurveTo(0, 18, 20, 22); c.lineTo(18, 40); c.quadraticCurveTo(0, 44, -18, 40); c.fill();
    c.strokeStyle = '#c9a24b'; c.lineWidth = .9; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-18, 27 + i * 5.5); c.quadraticCurveTo(0, 23 + i * 5.5, 18, 27 + i * 5.5); c.stroke(); }
    c.strokeStyle = '#2a1a10'; c.lineWidth = 3.2; c.beginPath(); c.moveTo(-26, 18); c.lineTo(22, 52); c.stroke();
    // 大弓（左手持，在画面左边）
    const bx = -40;
    c.strokeStyle = '#5a2a14'; c.lineWidth = 3.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(bx + 6, -46); c.quadraticCurveTo(bx - 20, 4, bx + 6, 56); c.stroke();
    c.strokeStyle = '#d8a84a'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(bx + 6, -46); c.quadraticCurveTo(bx - 20, 4, bx + 6, 56); c.stroke();
    c.strokeStyle = 'rgba(240,230,200,.9)'; c.lineWidth = .8; c.beginPath(); c.moveTo(bx + 6, -46); c.lineTo(bx + 6, 56); c.stroke();
    c.fillStyle = '#6e4826'; c.beginPath(); c.moveTo(-26, 22); c.quadraticCurveTo(-36, 18, -38, 8); c.lineTo(-30, 4); c.quadraticCurveTo(-30, 14, -20, 18); c.fill();
    c.fillStyle = '#c49a6c'; c.beginPath(); c.ellipse(-33, 4, 4.4, 4.6, 0, 0, TAU); c.fill();
    c.fillStyle = '#7c2014'; c.fillRect(-35.6, -1, 5, 3);
    c.save(); c.translate(0, -17); c.scale(1.14, 1.14);
    face({ y: 0, sk: '#d6aa7e', sh: '#aa7e54', brow: '#1a120c', browW: 2.5, browIn: 1.1, eyeH: 1.3, age: 1 });
    // 短须
    brushP(qPts(-1, 9.6, -5, 9, -8, 11.8, 6), W_TAPER(1.9, .4), '#1a120c'); brushP(qPts(1, 9.6, 5, 9, 8, 11.8, 6), W_TAPER(1.9, .4), '#1a120c');
    c.fillStyle = 'rgba(26,18,12,.75)'; c.beginPath(); c.moveTo(-5, 14); c.quadraticCurveTo(0, 22, 5, 14); c.quadraticCurveTo(0, 16.5, -5, 14); c.fill();
    // 发髻、红抹额（两条带子飘在脑后）
    c.fillStyle = '#1a120c';
    c.beginPath(); c.moveTo(-14.5, 1); c.quadraticCurveTo(-16, -19, 0, -20); c.quadraticCurveTo(16, -19, 14.5, 1); c.quadraticCurveTo(11, -11, 0, -12.5); c.quadraticCurveTo(-11, -11, -14.5, 1); c.fill();
    c.beginPath(); c.ellipse(0, -24.5, 5.8, 5.4, 0, 0, TAU); c.fill();
    c.fillStyle = '#b8321f'; c.beginPath(); c.moveTo(-15.5, -9); c.quadraticCurveTo(0, -15, 15.5, -9); c.lineTo(15.5, -5.6); c.quadraticCurveTo(0, -11.6, -15.5, -5.6); c.fill();
    brushP(qPts(15, -7.6, 24, -6, 30, 2, 6), W_TAPER(2.4, .8), '#b8321f'); brushP(qPts(15, -7.6, 22, -1, 24, 9, 6), W_TAPER(2, .6), '#9a2814');
    c.restore();
  };
  // 伯益：舜的虞官，掌山泽鸟兽。毛皮帽、兽皮披肩，草绿袍；右手拄一根挂着铃铛的木杖，左肩停着一只青鸟
  P.boyi = (t = 0) => {
    robe({ col: '#4a6a3a', dk: '#1c2a14', trim: '#c9a24b', inner: '#e0d4b4' });
    // 兽皮披肩（带斑）
    c.fillStyle = lgrad(0, 12, 0, 34, [[0, '#b08850'], [1, '#7a5a30']]);
    c.beginPath(); c.moveTo(-40, 32); c.quadraticCurveTo(-36, 16, -20, 13); c.quadraticCurveTo(0, 22, 20, 13); c.quadraticCurveTo(36, 16, 40, 32); c.lineTo(32, 30); c.lineTo(26, 36); c.lineTo(18, 30); c.lineTo(8, 36); c.lineTo(0, 30); c.lineTo(-8, 36); c.lineTo(-18, 30); c.lineTo(-26, 36); c.lineTo(-32, 30); c.fill();
    c.fillStyle = 'rgba(60,36,16,.7)'; [[-28, 22], [-14, 26], [12, 24], [28, 22], [0, 26], [-34, 28], [34, 27]].forEach(([x, y], i) => { c.beginPath(); c.ellipse(x, y, 2.4 + (i % 2), 1.7, i, 0, TAU); c.fill(); });
    // 木杖（右手，画面左边）
    c.strokeStyle = '#6a4a22'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(-36, 64); c.quadraticCurveTo(-40, 10, -36, -40); c.stroke();
    c.fillStyle = '#6a4a22'; [[-38, 30], [-38.4, 0], [-37.2, -24]].forEach(([x, y]) => { c.beginPath(); c.ellipse(x, y, 2.6, 1.8, 0, 0, TAU); c.fill(); });
    c.strokeStyle = '#c9a24b'; c.lineWidth = .8; c.beginPath(); c.moveTo(-36, -38); c.lineTo(-30, -30); c.stroke();
    c.fillStyle = '#d8a84a'; c.beginPath(); c.arc(-30, -28, 3, 0, TAU); c.fill(); c.fillStyle = '#5a3a14'; c.beginPath(); c.arc(-30, -26.6, .9, 0, TAU); c.fill();
    c.fillStyle = '#b8321f'; c.beginPath(); c.moveTo(-36, -36); c.quadraticCurveTo(-46, -30, -44, -18); c.quadraticCurveTo(-40, -28, -36, -32); c.fill();
    c.fillStyle = '#3a5a2a'; c.beginPath(); c.moveTo(-26, 22); c.quadraticCurveTo(-40, 22, -40, 8); c.lineTo(-32, 6); c.quadraticCurveTo(-32, 16, -20, 18); c.fill();
    c.fillStyle = '#d2ae84'; c.beginPath(); c.ellipse(-37, 6, 4.4, 4.2, 0, 0, TAU); c.fill();
    // 青鸟：停在他左肩（画面右边）
    const by = 4 + Math.sin(t * 2.4) * .6;
    c.fillStyle = '#2f6a8a'; c.beginPath(); c.moveTo(28, by + 10); c.quadraticCurveTo(48, by + 22, 54, by + 38); c.quadraticCurveTo(44, by + 28, 34, by + 18); c.fill();
    c.fillStyle = '#3a86a8'; c.beginPath(); c.ellipse(32, by, 10, 7, -.5, 0, TAU); c.fill();
    c.fillStyle = '#245a78'; c.beginPath(); c.ellipse(34, by + 2, 7, 4.4, -.3, 0, TAU); c.fill();
    c.fillStyle = '#3a86a8'; c.beginPath(); c.arc(25, by - 7, 5, 0, TAU); c.fill();
    c.fillStyle = '#c8442c'; c.beginPath(); c.moveTo(23, by - 11); c.quadraticCurveTo(22, by - 18, 27, by - 19); c.quadraticCurveTo(25, by - 14, 27, by - 11); c.fill();
    c.fillStyle = '#e8c060'; c.beginPath(); c.moveTo(20.6, by - 7.4); c.lineTo(15.6, by - 6); c.lineTo(20.6, by - 5); c.fill();
    c.fillStyle = '#f6eedc'; c.beginPath(); c.arc(24, by - 8, 1.4, 0, TAU); c.fill(); c.fillStyle = '#0c0806'; c.beginPath(); c.arc(23.8, by - 8, .7, 0, TAU); c.fill();
    c.save(); c.translate(0, -17); c.scale(1.14, 1.14);
    face({ y: 0, sk: '#dcb890', sh: '#b08a62', brow: '#2a1e14', browW: 2, browUp: .8, eyeH: 1.3, age: 1, noMouth: 1 });
    // 须：八字胡连着下巴一把
    c.fillStyle = '#3a2a1c'; c.beginPath(); c.moveTo(-9, 8); c.quadraticCurveTo(-10, 20, -2, 26); c.quadraticCurveTo(0, 27.5, 2, 26); c.quadraticCurveTo(10, 20, 9, 8); c.quadraticCurveTo(5, 12.4, 0, 11.4); c.quadraticCurveTo(-5, 12.4, -9, 8); c.fill();
    c.fillStyle = '#8a4232'; c.beginPath(); c.ellipse(0, 12.6, 2.6, .9, 0, 0, TAU); c.fill();
    // 毛皮帽
    c.fillStyle = '#2a1e14'; c.beginPath(); c.moveTo(-14, 0); c.quadraticCurveTo(-15, -12, 0, -13); c.quadraticCurveTo(15, -12, 14, 0); c.quadraticCurveTo(9, -8, 0, -8.5); c.quadraticCurveTo(-9, -8, -14, 0); c.fill();
    c.fillStyle = lgrad(0, -34, 0, -10, [[0, '#9a7448'], [1, '#6a4a28']]); c.beginPath(); c.moveTo(-16, -8); c.quadraticCurveTo(-18, -30, 0, -33); c.quadraticCurveTo(18, -30, 16, -8); c.quadraticCurveTo(0, -12, -16, -8); c.fill();
    c.fillStyle = '#efe2c4'; c.beginPath(); c.moveTo(-17.5, -6); c.quadraticCurveTo(0, -14, 17.5, -6); c.lineTo(17, -11); c.quadraticCurveTo(0, -18, -17, -11); c.fill();
    for (let i = 0; i < 9; i++) tuft(-16 + i * 4, -10 - Math.sin(i / 8 * Math.PI) * 3, -Math.PI / 2 + (i - 4) * .12, 3, 1.6, '#f6ecd4', .3);
    c.fillStyle = '#c8442c'; c.beginPath(); c.moveTo(4, -32); c.quadraticCurveTo(10, -44, 18, -42); c.quadraticCurveTo(12, -38, 8, -31); c.fill();
    c.restore();
  };

  const BG = { suiren: ['#f0a050', '#7c2014'], pingyi: ['#7ab0d8', '#16304e'], linglun: ['#b088d8', '#2e1a4e'], yu: ['#e0b870', '#5a3a14'], xihe: ['#f8d488', '#8a2a10'], wuxian: ['#8ab080', '#14241a'], yi: ['#e0b080', '#4a2610'], boyi: ['#b8cc8a', '#26361a'] };
  const cache = {};
  // shape: 'round' 圆头像（带金圈）；'card' 竖卡（3:4）
  function url(k, size = 96, shape = 'round') {
    const key = k + size + shape; if (cache[key]) return cache[key];
    const W = size, H = shape === 'card' ? Math.round(size * 4 / 3) : size, cv = document.createElement('canvas'); cv.width = W * 2; cv.height = H * 2;
    const g = cv.getContext('2d'), oc = c; c = g; g.scale(2, 2);
    const [l, d] = BG[k] || ['#a8967a', '#3a2c22'];
    g.save();
    if (shape === 'round') { g.beginPath(); g.arc(W / 2, H / 2, W / 2 - 2, 0, TAU); g.clip(); }
    g.fillStyle = rgrad(W / 2, H * .38, 0, Math.max(W, H) * .75, [[0, l], [1, d]]); g.fillRect(0, 0, W, H);
    g.globalAlpha = .18; for (let i = 0; i < 6; i++) curl(W * (.15 + (i % 3) * .35), H * (.2 + Math.floor(i / 3) * .5), W * .07, '#fff3d6', W * .012); g.globalAlpha = 1;
    g.translate(W / 2, shape === 'round' ? H * .63 : H * .52); const sc = (shape === 'round' ? W / 116 : W / 120); g.scale(sc, sc);
    (P[k] || P.yu)(0);
    g.restore();
    if (shape === 'round') { g.strokeStyle = '#efd58c'; g.lineWidth = 2; g.beginPath(); g.arc(W / 2, H / 2, W / 2 - 2, 0, TAU); g.stroke(); }
    else { g.strokeStyle = '#c9a24b'; g.lineWidth = 2; g.strokeRect(1, 1, W - 2, H - 2); }
    c = oc; return cache[key] = cv.toDataURL();
  }
  return { url, P, has: k => !!P[k] };
})();
