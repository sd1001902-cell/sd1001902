/* ================= 活人感（二）：聊天、公会、主城里走动的人——页面（帮手「癸」，2026-12-15） =================
   数据和模拟在 26_social.js。这里只管画和点：
   - 主城：左下角「聊天」「公会」两个键（跟右边那排一样的样子，同一排），上面一条很淡的最新消息，点开是聊天页；
     画面上几个在线的模拟玩家走来走去、站着发呆，头上有名字，点一下看资料卡；公会 3 级起主城里挂公会旗。
   - 聊天页 #s-soc：世界 / 公会两页。世界页是频道 + 一排点一下就发的短语 + 自己打字；公会页是会徽、成员（头像、职业、等级、在不在线）、公会频道、今天来申请的人。
   - 战斗界面：野外左边一条很淡的最新两条（左边那个小气泡点了看全部）；副本、竞技场里默认收起，只留小气泡（竞技场里点气泡是展开 / 收起，不暂停）。
   挂进旧流程的地方（每处单独一行）：60_ui.js buildCity → socialCity()；60_ui.js showRoll → socialLoot(rolls, boss)；
   70_main.js enterDungeon → socialParty(G)；70_main.js onDown → chatDown(p)；70_main.js frame → drawChatHud(CX, G)；32_city.js paintCity → cityFolk(c, fac, t)。
   样式、页面元素都是这里用代码加进去的，没动 index.tpl.html。 */
/* @include social/panels/hall.js */
const SOCU = { css: false, tab: 'w', gv: '', emb: { e: 0, c: 0 }, face: {}, card: -9, hud: null, arOpen: false, folk: null, folkHit: [], lineC: {}, saveT: 0, warm: {} };
const EMB_COL = ['#a23a2c', '#3f6a5b', '#2a4470', '#8f6c47', '#4a3a6a', '#2e2a26'];
const EMB_N = ['日', '月', '星', '山', '水', '火', '云', '剑', '弓', '羽', '角', '树'];
function socCss() {
  if (SOCU.css) return; SOCU.css = true; const st = document.createElement('style');
  st.textContent = `
#cbar .cb.socb{margin-right:0}#cbar .cb.socb2{margin-right:auto}
#soc-strip{position:absolute;left:calc(14px + var(--sl,0px));bottom:64px;max-width:min(34%,320px);min-width:170px;display:flex;flex-direction:column;gap:1px;padding:4px 10px 4px 7px;border-radius:3px;background:linear-gradient(90deg,rgba(10,9,8,.5),rgba(10,9,8,0));font-size:11.5px;line-height:1.38;color:rgba(232,224,206,.62);text-shadow:0 1px 2px #000;z-index:2;text-align:left}
#soc-strip .ln{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#soc-strip b{font-weight:600;color:rgba(240,220,168,.8)}#soc-strip .g b{color:rgba(150,224,140,.85)}#soc-strip .s{color:rgba(232,200,96,.8)}
#s-soc .pop.wide{padding:0}
#stabs{display:flex;align-items:center;border-bottom:1px solid #4a4136;padding:0 44px 0 6px;flex:0 0 auto}
#stabs .tab{position:relative}#stabs .on2{margin-left:auto;font-size:11.5px;color:#8a8272;display:flex;align-items:center;gap:5px}#stabs .on2 i{width:7px;height:7px;border-radius:50%;background:#6fd06a;box-shadow:0 0 5px #6fd06a}
#sx{position:absolute;right:4px;top:2px;width:38px;height:36px;font:300 26px/1 var(--serif);color:#a89f8c}
#sbody{flex:1;min-height:0;display:flex;flex-direction:column;padding:6px 12px 8px}
.slog{flex:1;min-height:0;overflow-y:auto;touch-action:pan-x pan-y;padding:2px 2px 4px;display:flex;flex-direction:column;gap:2px}
.sm{display:flex;align-items:flex-start;gap:6px;font-size:12.5px;line-height:1.45;padding:1px 2px}
.sm canvas{flex:0 0 auto;border-radius:50%;background:#1c1915;box-shadow:0 0 0 1px #3a342c;margin-top:1px}
.sm .tx{flex:1;min-width:0;color:#d8cfbd;word-break:break-all}.sm .tx b{font-weight:600;color:#e8c890;margin-right:2px}.sm .tx em{font-style:normal;font-size:10.5px;color:#7d766a;margin-right:4px}
.sm .tm{flex:0 0 auto;font:10px var(--num);color:#5e584e;margin-top:3px}
.sm.me .tx b{color:#ffd766}.sm.me{background:rgba(70,56,30,.22);border-radius:3px}
.sm.sys .tx{color:#e8c860}.sm.sys .tx b{color:#e8c860}
.sit{color:#7fb0ff}.sit.q1{color:#58c060}.sit.q3{color:#c080f0}.sm .at{color:#ffd766;font-weight:600}
.sm.gm .tx b{color:#9fe08a}
.sq{display:flex;gap:5px;flex-wrap:nowrap;overflow-x:auto;touch-action:pan-x pan-y;padding:5px 0 0;flex:0 0 auto}
.sq button{flex:0 0 auto;font-size:12px;padding:4px 10px;border:1px solid #5a4f3c;border-radius:12px;background:rgba(30,27,24,.9);color:#e0d6c0;white-space:nowrap}.sq button:active{filter:brightness(1.3)}
.sin{display:flex;gap:6px;padding-top:5px;flex:0 0 auto}.sin input{flex:1;width:auto;min-width:0;font-size:16px;padding:5px 8px}.sin .btn{padding:5px 16px;min-height:36px}
#slog{overflow-anchor:none}#slog .sm{flex-shrink:0}#slog [data-who]{cursor:pointer}
#sbody .sin button{flex:none;touch-action:manipulation}
#sbody .slfg span{display:flex;flex-wrap:wrap;column-gap:8px;min-width:0;line-height:1.5;max-height:4.5em;overflow:auto;touch-action:pan-x pan-y;overscroll-behavior:contain}
#sbody .slfg span i{font-style:normal;overflow-wrap:anywhere}
#sbody .slfg span b{color:#f7d895}
#sbody .slfg span em{margin-left:3px;color:#efa189;font-style:normal}
#sbody .slfg .tank{color:#94bbea}
#sbody .slfg .heal{color:#93d6ab}
#sbody .slfg small{white-space:nowrap}
#sbody .slfg button{flex:none;min-height:30px;padding:3px 10px;font-size:13px}
#sbody .gchat .slfg canvas{display:none}
#sbody .gchat .slfg span{font-size:11px}
#sbody .gchat .slfg{padding:3px 4px;gap:4px}
#sbody .gchat .sq button{padding:4px 8px}
#sbody .gchat .sin .btn{padding:4px 11px}
#sbody .slfg:empty{display:none}
#sbody .sm .tx em{margin-left:2px}
#sbody .sm .tx b{margin-right:4px}
#sbody #sin::placeholder{font-size:13px}
#sbody .sin input:focus{outline:1px solid #b4935e;outline-offset:-1px}
.slfg{display:flex;align-items:center;gap:8px;padding:4px 8px;margin-top:4px;border:1px solid #6a5a38;border-radius:3px;background:rgba(60,48,26,.45);font-size:12px;flex:0 0 auto}.slfg canvas{border-radius:50%;background:#1c1915}.slfg span{flex:1}
.ghead{display:flex;align-items:center;gap:10px;padding:2px 0 6px;border-bottom:1px solid rgba(90,79,60,.4);flex:0 0 auto}
.ghead h3{margin:0;font:700 19px var(--serif);letter-spacing:3px;color:#f0e4c4}.ghead .gl{font:700 13px var(--num);color:#ffd766}
.ghead .gp{flex:0 0 120px;height:7px;background:rgba(0,0,0,.6);border:1px solid #4a4136;border-radius:2px;position:relative;overflow:hidden}.ghead .gp i{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(#d8b464,#9a7a38)}
.ghead .gm{font-size:11.5px;color:#a89f8c}.ghead .btn{position:relative;margin-left:auto}
.gmain{display:flex;gap:10px;flex:1;min-height:0;padding-top:6px}
.gmem{flex:0 0 268px;overflow-y:auto;touch-action:pan-x pan-y;display:flex;flex-direction:column;gap:3px;padding-right:2px}
.gmr{display:flex;align-items:center;gap:7px;padding:3px 6px;border:1px solid #2e2a25;border-radius:3px;background:rgba(10,9,8,.45);font-size:11.5px;text-align:left}
.gmr canvas{border-radius:50%;background:#1c1915;flex:0 0 auto}.gmr b{font:600 12.5px var(--serif);color:#e8dcc0;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.gmr em{font-style:normal;color:#a89f8c;white-space:nowrap}.gmr u{text-decoration:none;font:600 12px var(--num);color:#f0e4c4;flex:0 0 22px;text-align:right}
.gmr .rp{flex:none;font:600 11px var(--num);font-style:normal;margin-left:4px;padding:0 3px;border:1px solid currentColor;border-radius:2px}.gmr .st{flex:0 0 52px;text-align:right;font-size:10.5px;color:#6a645a;white-space:nowrap}.gmr .st.on{color:#7fe08a}.gmr.me{border-color:#6a5a38;background:rgba(60,48,26,.4)}.gmr.off{opacity:.62}
.gchat{flex:1;min-width:0;display:flex;flex-direction:column}
.gapps{display:flex;gap:9px;justify-content:center;flex:1;min-height:0;align-items:stretch;padding-top:6px}
.gapp{flex:0 1 150px;min-width:0;display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 6px 7px;border:1px solid #5a4f3c;border-radius:4px;background:linear-gradient(rgba(34,30,26,.95),rgba(18,16,14,.95));text-align:center}
.gapp canvas{border-radius:3px;background:radial-gradient(ellipse at 50% 60%,#4a4236 0,#1c1a17 75%)}.gapp b{font:700 14px var(--serif);color:#f0e4c4;letter-spacing:1px}.gapp .cl{font-size:11px;color:#a89f8c}.gapp .il{font:600 11px var(--num);color:#d8b464}
.gapp p{margin:3px 0 0;font-size:11.5px;line-height:1.4;color:#cfc6b2;flex:1}.gapp .row2{display:flex;gap:6px;margin-top:4px}.gapp .row2 .btn{padding:4px 12px;font-size:12px}.gapp .row2 .ok{border-color:#8a7a48;color:#ffe9a8}
.gnew{display:flex;gap:18px;align-items:center;justify-content:center;flex:1;min-height:0}
.gnew .gpre{display:flex;flex-direction:column;align-items:center;gap:6px}.gnew .gpre b{font:700 17px var(--serif);letter-spacing:3px;color:#f0e4c4;min-height:22px}
.gnew .gr{display:flex;flex-direction:column;gap:8px;max-width:430px}.gnew .gr input{width:180px;font-size:14px}
.gembs{display:grid;grid-template-columns:repeat(6,1fr);gap:5px}.gembs button,.gcols button{border:1px solid #3a342c;border-radius:4px;background:rgba(10,9,8,.5);padding:2px;line-height:0}.gembs button.on,.gcols button.on{border-color:#ffd766;box-shadow:0 0 0 1px #ffd766}
.gcols{display:flex;gap:6px}.gcols button{width:30px;height:24px}
#soc-card{position:absolute;inset:0;display:none;align-items:center;justify-content:center;background:rgba(8,7,6,.55);pointer-events:auto;z-index:20}
#soc-card.on{display:flex}
#soc-card .pc{position:relative;display:flex;gap:14px;align-items:center;padding:12px 18px 12px 12px;border:1px solid #6a5a38;border-radius:5px;background:linear-gradient(rgba(36,32,27,.98),rgba(16,15,13,.98));box-shadow:0 10px 40px rgba(0,0,0,.6);min-width:360px}
#soc-card .pc canvas{border-radius:3px;background:radial-gradient(ellipse at 50% 62%,#4a4236 0,#1c1a17 75%)}
#soc-card h3{margin:0;font:700 21px var(--serif);letter-spacing:3px;color:#f0e4c4}#soc-card .fc{font-size:12px;margin:1px 0 6px}
#soc-card .rws{gap:5px 12px}#soc-card .sig{margin-top:7px;font-size:12px;color:#bdb4a0;font-style:italic}#soc-card .tg2{display:inline-block;font-size:11px;padding:1px 7px;border-radius:2px;background:#5a4f3c;color:#f0e4c4;margin-right:6px}
#soc-card .gd{display:flex;align-items:center;gap:6px;font-size:12px;color:#cfc6b2;margin-top:4px}
#soc-card .x{position:absolute;right:2px;top:0;width:32px;height:30px;font:300 22px/1 var(--serif);color:#a89f8c}
`;
  st.textContent += khSocHall.style;
  document.head.appendChild(st);
}
/* —— 小图标：聊天气泡、公会旗（照 drawUiIcon 的线条画法） —— */
function drawSocIcon(c, k, x, y, s, col) {
  c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 2; c.lineCap = 'round'; c.lineJoin = 'round';
  const soft = f => { c.globalAlpha *= .3; f(); c.fill(); c.globalAlpha /= .3; f(); c.stroke() };
  if (k === 'chat') { soft(() => { c.beginPath(); c.moveTo(-10, -8); c.quadraticCurveTo(-11, -11, -7, -11); c.lineTo(8, -11); c.quadraticCurveTo(11, -11, 11, -8); c.lineTo(11, 3); c.quadraticCurveTo(11, 6, 8, 6); c.lineTo(-1, 6); c.lineTo(-7, 11); c.lineTo(-6, 6); c.lineTo(-7, 6); c.quadraticCurveTo(-11, 6, -10, 3); c.closePath() }); for (const px of [-4.5, 0.5, 5.5]) { c.beginPath(); c.arc(px, -2.5, 1.5, 0, TAU); c.fill() } }
  else if (k === 'guild') { c.beginPath(); c.moveTo(-8, 12); c.lineTo(-8, -11); c.stroke(); soft(() => { c.beginPath(); c.moveTo(-8, -10); c.lineTo(9, -10); c.lineTo(9, 5); c.lineTo(.5, 1.5); c.lineTo(-8, 5); c.closePath() }); c.beginPath(); c.arc(.5, -3.5, 2.6, 0, TAU); c.fill() }
  c.restore();
}
function paintSocIcons(root) { for (const cv of root.querySelectorAll('canvas[data-soc]')) { const g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height); drawSocIcon(g, cv.dataset.soc, cv.width / 2, cv.height / 2, cv.width / 30, cv.dataset.col || '#d8cfbd') } }
/* ================= 会徽：盾形底 + 一个图案；边框跟着公会等级（1 素、2 铜、3 铜钉、4 银、5 银镶金、6 金带光） ================= */
function drawEmblem(c, x, y, r, e, col, lv) {
  const K = '#17110d', fc = lv >= 6 ? '#e8b85a' : lv >= 4 ? '#c8ccd4' : lv >= 2 ? '#b87a44' : '#6a5a44', u = r / 20;
  c.save(); c.translate(x, y); c.scale(u, u); c.lineJoin = 'round'; c.lineCap = 'round';
  const shield = k => { c.beginPath(); c.moveTo(-17 * k, -18 * k); c.quadraticCurveTo(0, -23 * k, 17 * k, -18 * k); c.lineTo(17 * k, 2 * k); c.quadraticCurveTo(15 * k, 15 * k, 0, 22 * k); c.quadraticCurveTo(-15 * k, 15 * k, -17 * k, 2 * k); c.closePath() };
  if (lv >= 6) { const g = c.createRadialGradient(0, 0, 8, 0, 0, 30); g.addColorStop(0, 'rgba(255,214,120,.45)'); g.addColorStop(1, 'rgba(255,214,120,0)'); c.fillStyle = g; c.fillRect(-32, -32, 64, 64) }
  shield(1.12); c.fillStyle = fc; c.fill(); c.strokeStyle = K; c.lineWidth = 1.8; c.stroke();
  if (lv >= 3) { c.fillStyle = lv >= 5 ? '#ffd766' : '#f0d6a8'; for (const [px, py] of [[-15, -15], [15, -15], [-15, 1], [15, 1], [0, 19]]) { c.beginPath(); c.arc(px, py, 1.4, 0, TAU); c.fill() } }
  shield(.9); const g = c.createLinearGradient(0, -20, 0, 20); g.addColorStop(0, col); g.addColorStop(1, socShade(col, -.35)); c.fillStyle = g; c.fill(); c.strokeStyle = K; c.lineWidth = 1.4; c.stroke();
  c.save(); shield(.9); c.clip(); c.fillStyle = 'rgba(255,240,210,.12)'; c.beginPath(); c.moveTo(-16, -18); c.lineTo(0, -18); c.lineTo(-16, 6); c.closePath(); c.fill(); c.restore();
  const P = '#f0e4c4', fs = (f, w) => { c.fillStyle = f || P; c.fill(); c.strokeStyle = K; c.lineWidth = w || 1.3; c.stroke() }, L = (...a) => { c.beginPath(); c.moveTo(a[0], a[1]); for (let i = 2; i < a.length; i += 2) c.lineTo(a[i], a[i + 1]) };
  c.translate(0, -1);
  switch (e) {
    case 0: for (let i = 0; i < 8; i++) { const a = i * PI / 4; L(Math.cos(a) * 7.5, Math.sin(a) * 7.5, Math.cos(a) * 11.5, Math.sin(a) * 11.5); c.strokeStyle = K; c.lineWidth = 3.6; c.stroke(); c.strokeStyle = '#f0c060'; c.lineWidth = 1.8; c.stroke() } c.beginPath(); c.arc(0, 0, 6.5, 0, TAU); fs('#f0c060'); break;
    case 1: c.beginPath(); c.arc(0, 0, 10, PI * .35, PI * 1.65); c.arc(4.5, 0, 8, PI * 1.55, PI * .45, true); c.closePath(); fs(); break;
    case 2: c.beginPath(); for (let i = 0; i < 8; i++) { const a = -PI / 2 + i * PI / 4, rr = i % 2 ? 3.4 : 11.5; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) } c.closePath(); fs('#bfe8ff'); c.beginPath(); c.arc(0, 0, 2, 0, TAU); c.fillStyle = '#fff'; c.fill(); break;
    case 3: L(-12, 9, -5, -3, -1, 3, 4, -9, 12, 9); c.closePath(); fs(); L(4, -9, 1.5, -5, 6.5, -5); c.closePath(); c.fillStyle = '#fff'; c.fill(); break;
    case 4: for (const yy of [-6, 0, 6]) { c.beginPath(); c.moveTo(-11, yy); c.bezierCurveTo(-7, yy - 4, -4, yy - 4, 0, yy); c.bezierCurveTo(4, yy + 4, 7, yy + 4, 11, yy); c.strokeStyle = K; c.lineWidth = 4; c.stroke(); c.strokeStyle = '#bfe8ff'; c.lineWidth = 2; c.stroke() } break;
    case 5: c.beginPath(); c.moveTo(0, -13); c.bezierCurveTo(8, -5, 10, 2, 7, 8); c.quadraticCurveTo(0, 13, -7, 8); c.bezierCurveTo(-10, 2, -6, -3, -3, -6); c.quadraticCurveTo(-2, -1, 0, -2); c.quadraticCurveTo(1, -7, 0, -13); fs('#f08a3c'); c.beginPath(); c.moveTo(0, -2); c.quadraticCurveTo(4, 3, 3, 7); c.quadraticCurveTo(0, 9, -3, 7); c.quadraticCurveTo(-3, 3, 0, -2); c.fillStyle = '#ffe08a'; c.fill(); break;
    case 6: c.beginPath(); c.arc(-5, 2, 5.5, PI * .5, PI * 1.6); c.arc(1, -3, 6, PI * 1.1, PI * 1.95); c.arc(7, 2, 5, PI * 1.4, PI * .5); c.closePath(); fs(); c.beginPath(); c.arc(1, 1.5, 2.6, PI, PI * 2.2); c.strokeStyle = K; c.lineWidth = 1.1; c.stroke(); break;
    case 7: L(0, -14, 2.6, -10, 2.6, 6, -2.6, 6, -2.6, -10); c.closePath(); fs('#dfe6ee'); L(-7, 6, 7, 6); c.strokeStyle = K; c.lineWidth = 4.4; c.stroke(); c.strokeStyle = '#e0b860'; c.lineWidth = 2.4; c.stroke(); L(0, 7, 0, 12); c.strokeStyle = K; c.lineWidth = 3.4; c.stroke(); c.strokeStyle = '#8c5a38'; c.lineWidth = 1.8; c.stroke(); break;
    case 8: c.beginPath(); c.arc(-4, 0, 12, -PI * .38, PI * .38); c.strokeStyle = K; c.lineWidth = 4.2; c.stroke(); c.strokeStyle = '#c89a5a'; c.lineWidth = 2.4; c.stroke(); L(-.3, -11.2, -.3, 11.2); c.strokeStyle = P; c.lineWidth = 1; c.stroke(); L(-9, 0, 11, 0); c.strokeStyle = K; c.lineWidth = 2.6; c.stroke(); c.strokeStyle = P; c.lineWidth = 1.2; c.stroke(); L(11, 0, 7, -2.6, 7, 2.6); c.closePath(); fs(); break;
    case 9: c.beginPath(); c.moveTo(-6, 11); c.quadraticCurveTo(-9, -2, 4, -13); c.quadraticCurveTo(10, -2, -6, 11); fs(); L(-6, 11, 3, -10); c.strokeStyle = K; c.lineWidth = 1.1; c.stroke(); for (const k of [.3, .5, .7]) { L(-6 + 9 * k, 11 - 21 * k, -2 + 9 * k - 5, 11 - 21 * k + 2); c.stroke() } break;
    case 10: c.beginPath(); c.moveTo(-9, 11); c.bezierCurveTo(-12, 0, -6, -10, 6, -12); c.bezierCurveTo(1, -8, -3, -2, -2, 10); c.closePath(); fs('#efe0c0'); for (const k of [.3, .55, .78]) { L(-9 + 3 * k, 11 - 20 * k, -2 + 4 * k, 10 - 20 * k); c.strokeStyle = K; c.lineWidth = 1; c.stroke() } break;
    case 11: L(0, 12, 0, 0); c.strokeStyle = K; c.lineWidth = 4.4; c.stroke(); c.strokeStyle = '#8c5a38'; c.lineWidth = 2.6; c.stroke(); for (const [px, py, rr] of [[0, -5, 7], [-6, -1, 5], [6, -1, 5]]) { c.beginPath(); c.arc(px, py, rr, 0, TAU); fs('#7fc070') } c.beginPath(); c.arc(0, -5, 7, PI * 1.1, PI * 1.6); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 1.2; c.stroke(); break;
  }
  c.restore();
}
function socShade(hex, k) { const n = parseInt(hex.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(v * (1 + k)))); return 'rgb(' + f(n >> 16) + ',' + f(n >> 8 & 255) + ',' + f(n & 255) + ')' }
function paintEmbs(root) { for (const cv of root.querySelectorAll('canvas[data-emb]')) { const [e, col, lv] = cv.dataset.emb.split('|').map(Number), g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height); drawEmblem(g, cv.width / 2, cv.height / 2, Math.min(cv.width, cv.height) * .42, e, EMB_COL[col] || EMB_COL[0], lv || 1) } }
/* ================= 头像：模拟玩家按他的职业、种族、等级、名字配一身（跟副本里补位时一个样），画一次存着 ================= */
function socLook(p, lv) { return heroLook({ kind: 'bot', cls: p.c, race: p.r, fac: p.f, lv: lv || 1, name: p.n }) }
function socFace(s, lv) {
  const W = SAVE.soc, p = s >= 0 && W ? W.P[s] : null, key = s < 0 ? 'me|' + (CH ? CH.cls + CH.race + CH.fac + JSON.stringify([CH.sex,CH.eq,CH.vanity]) : '') : s + '|' + (p?.n||'') + '|' + Math.floor((lv || 1) / 2);
  if (SOCU.face[key]) return SOCU.face[key]; const cv = document.createElement('canvas'); cv.width = cv.height = 48;
  if (s === -1 && CH) paintLook(cv, heroLook(CH), true); else if (p) paintLook(cv, socLook(p, lv), true);
  const n = Object.keys(SOCU.face); if (n.length > 400) SOCU.face = {}; return SOCU.face[key] = cv;
}
function paintFaces(root) { for (const cv of root.querySelectorAll('canvas[data-sf]')) { const [s, lv] = cv.dataset.sf.split('|').map(Number), g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height); if (s <= -2) { drawSocIcon(g, s === -3 ? 'guild' : 'chat', cv.width / 2, cv.height / 2, cv.width / 30, '#e8c860'); continue } g.drawImage(socFace(s, lv), 0, 0, cv.width, cv.height) } }
const khLookOf=(p,lv)=>p.c+'|'+p.r+'|'+p.f+'|b'+lv+':'+esc(p.n);      // 别的玩家的立绘，跟资料卡上画的是同一身
const socFaceCv = (s, lv, w) => '<canvas data-sf="' + s + '|' + (lv || 1) + '" width="' + w * 2 + '" height="' + w * 2 + '" style="width:' + w + 'px;height:' + w + 'px"></canvas>';
/* ================= 一条消息怎么显示 ================= */
function socWho(m) { const W = SAVE.soc; if (m.s === -1) return { n: CH ? CH.name : '你', lv: CH ? CH.lv : 1 }; if (m.s === -2) return { n: '系统', lv: 0 }; const p = W.P[m.s]; return p ? { n: p.n, lv: socLv(W, p, m.t), p } : { n: '？', lv: 1 } }
function socTxt(x,rich=false) {
  // 只在原文中着色，不能把名字替入 HTML 标记或已转义的字符。
  const own=CH?.name, text=t=>own?t.split(own).map(esc).join('<span class="at">'+esc(own)+'</span>'):esc(t);
  return String(x).split(/(【[^】]+】)/g).map(t=>{
    if(t.startsWith('【')&&t.endsWith('】')){
      const it=Object.values(ITEM).find(i=>i.n===t.slice(1,-1));
      if(it)return '<span class="sit q'+it.q+'">'+(rich?cvs('data-it="'+esc(it.id)+'"',18):'')+text(t)+'</span>';
    }
    return text(t);
  }).join('');
}
function socClock(t) { const d = new Date(t), n = new Date(socNow()), hm = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); return socDayN(t) === socDayN(+n) ? hm : socDayN(t) === socDayN(+n) - 1 ? '昨天 ' + hm : (d.getMonth() + 1) + '/' + d.getDate() }
function socRow(m, gk) {
  const w = socWho(m), sys = m.s === -2, g = gk && m.s >= 0 && CH && CH.guild;
  return '<div class="sm' + (m.s === -1 ? ' me' : sys ? ' sys' : '') + (g ? ' gm' : '') + '"' + (m.s >= 0 ? ' data-who="' + m.s + '"' : '') + '>' + socFaceCv(sys && gk ? -3 : m.s, w.lv, 28) + '<div class="tx">' + (sys ? '' : '<b>' + esc(w.n) + '</b><em>' + w.lv + '</em>') + socTxt(m.x,true) + '</div><span class="tm">' + socClock(m.t) + '</span></div>';
}
function socLastLine(m, gk) { const w = socWho(m); return '<div class="ln' + (gk ? ' g' : '') + (m.s === -2 ? ' s' : '') + '">' + (gk ? '[会] ' : '') + (m.s === -2 ? '' : '<b>' + esc(w.n) + '</b>：') + socTxt(m.x) + '</div>' }
/* 最新两条（世界 + 公会，按时间） */
function socLatest(n) { const W = SAVE.soc; if (!W || !CH) return []; const a = (W.log[CH.fac] || []).slice(-n).map(m => [m, 0]).concat(CH.guild ? CH.guild.log.slice(-n).map(m => [m, 1]) : []); a.sort((x, y) => x[0].t - y[0].t); return a.slice(-n) }
/* ================= 主城：左下角两个键 + 一条最新消息 + 点人看资料卡 ================= */
function socialCity() {
  // 世界推进出错时，聊天、好友、公会的入口也要照常出来。
  const step=fn=>{try{return fn()}catch(e){console.error(e)}};
  try {
    socCss(); step(socEnsure); const bar = $('#cbar'); if (!bar || !CH) return;
    const g = CH.guild, dot = khGuildAsks(g);
    const mk = (k, n, cls, dt) => { const b = document.createElement('button'); b.className = 'btn cb ' + cls + (dt ? ' dot' : ''); b.innerHTML = '<canvas data-soc="' + k + '" width="44" height="44" style="width:22px;height:22px"></canvas>' + n; b.onclick = () => { sfx('click'); openSoc(k === 'chat' ? 'w' : 'g') }; return b };
    for (const e of bar.querySelectorAll('.socb,.socb2')) e.remove();
    bar.insertBefore(mk('guild', '公会', 'socb2', dot), bar.firstChild); bar.insertBefore(mk('chat', '聊天', 'socb', 0), bar.firstChild); paintSocIcons(bar);
    let s = $('#soc-strip'); if (!s) { s = document.createElement('button'); s.id = 'soc-strip'; $('#s-city').appendChild(s); s.onclick = () => { sfx('click'); openSoc('w') } }
    step(()=>khRelTick(SAVE.soc,socNow()));
    khRelGate(bar);
    step(socStrip);
    const sc = $('#s-city'); if (!sc.dataset.soc) { sc.dataset.soc = '1'; sc.addEventListener('click', e => { if (e.target !== sc || khCityArt.tour.on) return; const p = toLog(e), h = SOCU.folkHit.find(f => p.x >= f.x0 && p.x <= f.x1 && p.y >= f.y0 && p.y <= f.y1); if (h) { sfx('click'); socCard(h.i) } }) }
  } catch (e) { console.error(e) }
}
function socStrip() { const s = $('#soc-strip'); if (!s) return; const a = socLatest(2); s.innerHTML = a.length ? a.map(([m, g]) => socLastLine(m, g)).join('') : '<div class="ln">……</div>' }
function socEnsure(){
  const W=socWorld();if(!W||!CH)return W;
  const d=socDayN(socNow());
  if(W.d<d)socDays(W,d);
  if(CH.guild&&CH.guild.gd<d)guildDays(W,CH,d);
  khLifeTick(W,socNow());
  // 同阵营共享世界频道。换角色时只更新本人的公会，不再插入一轮开场闲聊。
  if(!SOCU.warm[CH.fac]){SOCU.warm[CH.fac]=1;socWarm(W,CH.fac,12)}
  return W;
}
/* ================= 聊天页 ================= */
function socScr() {
  let e = $('#s-soc'); if (e) return e; e = document.createElement('div'); e.className = 'scr'; e.id = 's-soc'; e.innerHTML = '<div class="pop wide"><div id="stabs"></div><button id="sx" aria-label="关闭频道">×</button><div id="sbody"></div></div>'; $('#ui').appendChild(e);
  $('#sx').onclick = () => { sfx('click'); closeSoc() }; return e;
}
let SOC_BACK = '';
function openSoc(tab) {
  socCss(); socEnsure(); socScr(); SOCU.pendingMember=null; SOCU.tab = tab || SOCU.tab || 'w'; SOCU.gv = ''; SOC_BACK = SCREEN;
  if (G) { PAUSED = true; JOY.on = false; G.input.mx = G.input.my = 0; G.input.hold.fill(0) }
  uiShow('soc'); buildSoc(); sfx('open');
}
function closeSoc() { SOCU.pendingMember=null; socSaveQuiet(); if (G) { PAUSED = false; ACC = 0; uiShow('') } else { buildCity(); uiShow('city') } }
function buildSoc() {
  const W = socWorld(), now = socNow(), g = CH.guild, on = socOnlineList(W, CH.fac, now).length, gon = g ? socGuildOnline(W).length : 0, adot = khGuildAsks(g);
  $('#stabs').innerHTML = [['w', '世界', 'chat'], ['g', '公会', 'guild']].map(([k, n, ic]) => '<button class="tab' + (k === SOCU.tab ? ' on' : '') + (k === 'g' && adot ? ' dot' : '') + '" data-k="' + k + '"><canvas data-soc="' + ic + '" data-col="' + (k === SOCU.tab ? '#f0e4c4' : '#8a8272') + '" width="36" height="36" style="width:18px;height:18px"></canvas>' + n + '</button>').join('') +
    '<span class="on2"><i></i>' + (SOCU.tab === 'g' && g ? '公会在线 ' + (gon + 1) + ' / ' + (g.mem.length + 1) : FAC[CH.fac].n.split(' · ').pop() + ' 在线 ' + on + ' 人') + '</span>';
  for (const b of $$('#stabs .tab')) b.onclick = () => { sfx('click'); SOCU.pendingMember=null; SOCU.tab = b.dataset.k; SOCU.gv = ''; buildSoc() };
  if(!G){
    const b=document.createElement('button');
    b.className='tab'+(khRelUnread()?' dot':'');b.id='kh-knows';b.innerHTML=khMenuArt.icon('char')+'好友';
    b.onclick=()=>{sfx('click');khBondsOpen(null,'',()=>{uiShow('soc');buildSoc()})};
    $('#stabs').insertBefore(b,$('#stabs .on2'));
  }
  const B = $('#sbody'); let h = '';
  if (SOCU.tab === 'w') h = khSocHall.log(false) + socLfgHtml() + socQuickHtml('w') + socInHtml();
  else if (!g) h = socNewHtml();
  else if (SOCU.gv === 'app') h = socAppHtml();
  else if (SOCU.gv === 'auto') h=khAutoHtml(W,g);

  else h = socGuildHtml();
  B.innerHTML = h; paintSocIcons($('#s-soc')); paintEmbs(B); paintIcons(B); paintFaces(B);
  if ($('#slog')) socLogFill(true);
  socWire(B);khAutoWire(B);
}
// 频道满 90 条后会滚动淘汰。按消息对象确定增量，同毫秒同内容也不会丢。
function socLogFill(all, send=false) {
  const L=$('#slog');if(!L||!CH)return;
  const gk=SOCU.tab==='g', k=gk?'g':'w', log=gk?(CH.guild?.log||[]):SAVE.soc.log[CH.fac];
  const prev=L.khRows||[],tail=log[log.length-1];
  if(!all&&prev.length===log.length&&tail===prev[prev.length-1]&&prev[0]===log[0]){
    if(send)L.scrollTop=L.scrollHeight;
    return;
  }
  const near=send||all||L.scrollHeight-L.scrollTop-L.clientHeight<40;
  // 正常只追加新行。补记过往公会事件时，可能中途插入，才需重排。
  let removed=prev.length?prev.indexOf(log[0]):0;
  if(all||removed<0||prev.slice(removed).some((m,i)=>log[i]!==m)){
    L.innerHTML='';removed=prev.length;
  }else if(removed){
    const top=L.scrollTop,oldHeight=L.scrollHeight;
    for(let i=0;i<removed&&L.firstChild;i++)L.removeChild(L.firstChild);
    if(!near)L.scrollTop=Math.max(0,top-(oldHeight-L.scrollHeight));
  }
  const fresh=log.slice(prev.length-removed);
  if(fresh.length){
    const tmp=document.createElement('div');
    tmp.innerHTML=fresh.map(m=>socRow(m,gk)).join('');paintFaces(tmp);if(tmp.querySelector?.('canvas[data-it]'))paintIcons(tmp);
    for(const row of tmp.querySelectorAll('.sm[data-who]'))row.onclick=()=>{sfx('click');socCard(+row.dataset.who)};
    while(tmp.firstChild)L.appendChild(tmp.firstChild);
  }
  L.khRows=log.slice();SOC.seen[k]=tail?.t||0;
  if(near)L.scrollTop=L.scrollHeight;
}
function socDgPick() { const a = socDgs(CH.lv); return a.length ? a[a.length - 1] : DG_LIST[0] }
function socBragItem() { if (SOC.brag && ITEM[SOC.brag]) return SOC.brag; const b = CH.bag.concat(Object.values(CH.eq)).filter(id => ITEM[id] && ITEM[id].q >= 2); return b.length ? b[b.length - 1] : '' }
function socQuickHtml(chn) {
  const dg = DUNGEON[socDgPick()].n, it = socBragItem(), g = CH.guild;
  const a = chn === 'g' ? ['大家好', '开' + dg + ' 来人', '谢谢大家', '有人一起吗', socBye(socHour(socNow())), '哈哈哈'] : ['大家好', dg + '来人', '谢谢', '哈哈哈', '有人一起练级吗', g ? '【' + g.n + '】招人' : '求个公会'];
  if (it) a.splice(chn === 'g' ? 3 : 4, 0, '晒一下【' + ITEM[it].n + '】');
  return '<div class="sq">' + a.map((x,i) => '<button data-q="' + esc(x) + '">' + (i===1?khMenuArt.icon('skill'):x.startsWith('晒一下')?khMenuArt.icon('gear'):x==='求个公会'||x.endsWith('】招人')?khMenuArt.icon('mine'):'') + socTxt(x) + '</button>').join('') + '</div>';
}
const socInHtml = () => '<div class="sin"><input id="sin" aria-label="聊天消息" enterkeyhint="send" maxlength="60" placeholder="说点什么，点头像可 @ 对方" autocomplete="off"><button type="button" class="btn ktRed" id="ssend">发送</button></div>';
const socLfgHtml=()=>'<div id="soc-ready" class="slfg"></div>';
function socRefreshParty(){
  const bar=$('#soc-ready');if(!bar)return;
  const chn=SOCU.tab,L=khChatLfg(chn),W=SAVE.soc;
  const key=L?[chn,L.dg,L.ks?.lv,L.ks?.own,...L.ids,...L.roles,!!G].join('|'):'';
  if(bar.khKey===key)return;
  bar.khKey=key;
  const list=$('#slog'),near=list&&list.scrollHeight-list.scrollTop-list.clientHeight<40;
  if(!L){bar.innerHTML='';return}
  bar.innerHTML=L.ids.slice(0,3).map(i=>socFaceCv(i,socLv(W,W.P[i],socNow()),22)).join('')+
    '<span><b>'+(L.ks?'秘境 +'+L.ks.lv+' ':'')+DUNGEON[L.dg].n+' · 应约 '+L.ids.length+' 人</b>'+L.ids.map((i,j)=>'<i>'+esc(W.P[i].n)+'<em class="'+esc(L.roles[j])+'">'+ROLE_N[L.roles[j]]+'</em></i>').join('')+'</span>'+
    (G?'<small>回城组队</small>':'<button class="btn" id="slgo">去组队</button>');
  paintFaces(bar);
  const go=bar.querySelector('#slgo');if(go)go.onclick=()=>khChatGo(chn);
  if(near)list.scrollTop=list.scrollHeight;
}
function socSend(chn,x) {
  x=khPlain(x||'').trim().slice(0,60);if(!CH||!x||chn==='g'&&!CH.guild)return false;
  const W=socWorld();
  if(chn==='g')socGSay(CH.guild,-1,x);else socSay(W,CH.fac,-1,x);
  // 发送和回显不依赖 AI 是否接得上话。
  if(SCREEN==='soc'||$('#slog'))socLogFill(false,true);
  try{socHear(chn,x)}catch(err){console.error('频道回复',err)}
  socSaveQuiet();sfx('click',.6);
  if(SCREEN==='soc'){socLogFill(false,true);socRefreshParty()}
  return true;
}
const khDrafts=new WeakMap();
function socMention(e,p) {
  const row=e.querySelector('.kh-invite-actions');if(!row||p.f!==CH.fac)return;
  const b=document.createElement('button');b.textContent='@ 对话';b.className='btn sm';
  b.onclick=()=>{
    e.classList.remove('on');
    if(SCREEN!=='soc'||!$('#sin')||(SOCU.tab==='g'&&!khGuildOwn(CH,p)))openSoc(khGuildOwn(CH,p)?'g':'w');
    const f=$('#sin');if(!f)return;
    const draft=f.value.replace(/^[@＠][^\s]+\s*/,'');
    const next='@'+p.n+' '+draft;
    if(next.length<=f.maxLength){f.value=next;f.oninput()}
    else toast('草稿太长，请先删几个字');
    f.focus();f.setSelectionRange(f.value.length,f.value.length);
  };
  row.appendChild(b)
}
function socWire(B) {
  const inp = $('#sin'), chn = SOCU.tab === 'g' ? 'g' : 'w';
  if(inp){
    if(!khDrafts.has(CH))khDrafts.set(CH,{});
    const drafts=khDrafts.get(CH);let composing=false;
    // 只在切换点名对象时更新快捷问题，输入法选词期间不碰 DOM。
    const quick=B.querySelector?.('.sq'),base=quick?.innerHTML;let who='';
    const prompts=()=>{
      if(!quick||composing)return;
      const to=/^[@＠]([^\s]+)\s/.exec(inp.value)?.[1]||'';
      if(to===who)return;
      who=to;
      const d=DUNGEON[socDgPick()];
      const guide=SOC_MECH[d.stages.filter(s=>s.boss).at(-1)?.boss]?.qa?.[0]?.[0];
      const asks=['你能打什么位置？','你缺什么装备？','还记得上次打本吗？',guide].filter(Boolean);
      if(to&&CH.guild?.mem.some(m=>SAVE.soc.P[m.i]?.n===to))asks.unshift('上次公会团打得怎么样？','最近在忙什么？','你跟谁最熟？','在公会待得开心吗？');
      if(to&&CH.khReview)asks.unshift('上次团灭能复盘吗？');
      quick.innerHTML=to?asks.map(q=>'<button data-ask="'+esc(q)+'">'+esc(q)+'</button>').join(''):base;
      for(const b of quick.querySelectorAll('button'))b.onclick=()=>{
        if(!b.dataset.ask){socSend(chn,b.dataset.q);return}
        if(socSend(chn,'@'+to+' '+b.dataset.ask)&&inp.value.trim()==='@'+to){inp.value='';inp.oninput()}
      };
      quick.scrollLeft=0
    };
    inp.value=drafts[chn]||'';inp.oninput=()=>{drafts[chn]=inp.value;prompts()};prompts();
    inp.oncompositionstart=()=>{composing=true};inp.oncompositionend=()=>{composing=false;inp.oninput()};
    const go=()=>{if(socSend(chn,inp.value)){inp.value='';inp.oninput()}else inp.focus?.()};
    $('#ssend').onclick=go;
    inp.onkeydown=e=>{
      e.stopPropagation();
      if(e.key!=='Enter'||composing||e.isComposing||e.keyCode===229)return;
      e.preventDefault();if(!e.repeat)go()
    };
    socRefreshParty()
  }
  for (const b of B.querySelectorAll('[data-q]')) b.onclick = () => socSend(chn, b.dataset.q);
  const on = (id, f) => { const e = $(id); if (e) e.onclick = f };
  on('#gapp', () => { sfx('click'); SOCU.gv = 'app'; buildSoc() }); on('#gback', () => { sfx('click'); SOCU.gv = ''; buildSoc() });
  for (const b of B.querySelectorAll('[data-acc]')) b.onclick = () => { if(khInviteApprove(+b.dataset.acc))sfx('quest');buildSoc() };
  for (const b of B.querySelectorAll('[data-rej]')) b.onclick = () => { guildReject(CH, +b.dataset.rej); sfx('click'); socSaveQuiet(); buildSoc() };
  for (const b of B.querySelectorAll('.gmr[data-who]')) b.onclick = () => { sfx('click'); socCard(+b.dataset.who) };
  for (const b of B.querySelectorAll('.gembs button')) b.onclick = () => { sfx('click'); SOCU.emb.e = +b.dataset.e; socNewPaint() };
  for (const b of B.querySelectorAll('.gcols button')) b.onclick = () => { sfx('click'); SOCU.emb.c = +b.dataset.c; socNewPaint() };
  on('#gmk', () => { const n = ($('#gname').value || '').trim().slice(0, 8); if (!n) { $('#gname').focus(); sfx('fail'); return } guildNew(CH, n, SOCU.emb.e, SOCU.emb.c); sfx('quest'); socSaveQuiet(); buildSoc();
    const pending=SOCU.pendingMember;SOCU.pendingMember=null;
    if(pending?.ch===CH)khInviteAsk(pending.m,pending.after)
  });
  const gi = $('#gname'); if (gi) { gi.oninput = () => { const b = $('#gpn'); if (b) b.textContent = gi.value.trim() }; gi.onkeydown = e => e.stopPropagation() }
}
/* —— 公会：还没有 → 建一个（起名、选会徽图案和底色） —— */
const GUILD_NAMES = ['扶摇会', '长风', '星火', '不夜城', '山海客栈', '同舟', '烛照', '归墟', '青萍', '鸣镝'];
function socNewHtml() {
  const E = SOCU.emb, name=GUILD_NAMES[(CH.name.length+CH.lv)%GUILD_NAMES.length];
  return '<div class="gnew">'+khSocHall.scene('hall')+'<div class="gpre"><canvas id="gpv" data-emb="' + E.e + '|' + E.c + '|1" width="220" height="220" style="width:110px;height:110px"></canvas><b id="gpn">' + name + '</b></div><div class="gr">' +
    '<div class="rws"><label for="gname">公会名</label><input id="gname" maxlength="8" autocomplete="off" value="' + name + '"></div>' +
    '<div class="gembs">' + EMB_N.map((n, i) => '<button aria-label="会徽 · '+esc(n)+'" data-e="' + i + '"' + (i === E.e ? ' class="on"' : '') + '><canvas data-emb="' + i + '|' + E.c + '|1" width="76" height="76" style="width:38px;height:38px"></canvas></button>').join('') + '</div>' +
    '<div class="gcols">' + EMB_COL.map((c, i) => '<button aria-label="会徽底色 · '+['赤','青','蓝','棕','紫','墨'][i]+'" data-c="' + i + '"' + (i === E.c ? ' class="on"' : '') + ' style="background:' + c + '"></button>').join('') + '</div>' +
    '<div class="rws"><button class="big ktRed" id="gmk">建公会</button><span class="dim" style="font-size:12px">建会后，每天都有人来申请</span></div></div></div>';
}
function socNewPaint() { const E = SOCU.emb; for (const b of $$('.gembs button')) { b.classList.toggle('on', +b.dataset.e === E.e); const cv = b.querySelector('canvas'); cv.dataset.emb = b.dataset.e + '|' + E.c + '|1' } for (const b of $$('.gcols button')) b.classList.toggle('on', +b.dataset.c === E.c); $('#gpv').dataset.emb = E.e + '|' + E.c + '|1'; paintEmbs($('#sbody')); const n = $('#gname'); if (n) $('#gpn').textContent = n.value.trim() }
/* —— 公会：会徽、成员、公会频道 —— */
function socStatus(W, p, now) { const t = socLast(W, p, now); if (!t) return ['在线', 1]; const m = (now - t) / 60e3; return [m < 60 ? Math.max(1, Math.round(m)) + ' 分钟前' : m < 1440 ? Math.round(m / 60) + ' 小时前' : socDayN(now) - socDayN(t) === 1 ? '昨天' : (socDayN(now) - socDayN(t)) + ' 天前', 0] }
function socGuildHtml() {
  const W = SAVE.soc, g = CH.guild, now = socNow(), lv = guildLv(g), nx = GUILD_LV[lv] || 0, pv = GUILD_LV[lv - 1] || 0, app = g.app && g.app.d === socDayN(now) ? g.app.list.length : 0;
  const mem = guildMem(W, g).map(p => { const st = socStatus(W, p, now); return { p, lv: socLv(W, p, now), st, on: st[1], t: socLast(W, p, now) } }).sort((a, b) => b.on - a.on || b.t - a.t || b.lv - a.lv);
  const row = (s, nm, cls, rc, lvl, st, on, me) => { const rp = s >= 0 ? socRep(W.P[s]) : ''; return '<button class="gmr' + (me ? ' me' : on ? '' : ' off') + '"' + (s >= 0 ? ' data-who="' + s + '"' : '') + '>' + socFaceCv(s, lvl, 26) + '<b>' + esc(nm) + '</b>' + (rp === '很稳' || rp === '经常犯错' ? '<i class="rp" style="color:' + SOC_REP_COL[rp] + '">' + (rp === '很稳' ? '稳' : '坑') + '</i>' : '') + '<em>' + (s >= 0 && typeof botSpecN === 'function' ? botSpecN(cls, nm) + '·' : '') + clsN(cls, CH.fac) + '</em><u>' + lvl + '</u><span class="st' + (on ? ' on' : '') + '">' + st + '</span></button>' };
  return '<div class="ghead">'+khSocHall.scene('hall')+'<canvas data-emb="' + g.e + '|' + g.c + '|' + lv + '" width="96" height="96" style="width:48px;height:48px"></canvas><div><h3>' + esc(g.n) + '</h3><div class="rws"><span class="gl">' + lv + ' 级</span><span class="gp"><i style="width:' + (nx ? Math.min(100, (g.pts - pv) / (nx - pv) * 100) : 100).toFixed(1) + '%"></i></span><span class="gm">' + (g.mem.length + 1) + '/' + guildLimit(g) + ' 人 · 在线 ' + (mem.filter(m => m.on).length + 1) + '</span></div></div>' +
    khAutoButton(g)+'<button class="btn' + (app ? ' dot' : '') + '" id="gapp">' + socFaceCv(app ? g.app.list[0].i : -2, 1, 18) + ' 申请 ' + app + '</button></div>' +
    '<div class="gmain"><div class="gmem">' + row(-1, CH.name + '（会长）', CH.cls, CH.race, CH.lv, '在线', 1, 1) + mem.map(m => row(m.p.i, m.p.n, m.p.c, m.p.r, m.lv, m.st[0], m.on, 0)).join('') + '</div>' +
    '<div class="gchat">'+khSocHall.log(true) + socLfgHtml() + socQuickHtml('g') + socInHtml() + '</div></div>';
}
/* —— 今天来申请的人：一人一张资料卡，同意或拒绝 —— */
function socAppHtml() {
  const W = SAVE.soc, g = CH.guild, now = socNow(), list = g.app && g.app.d === socDayN(now) ? g.app.list : [];
  const full=guildFull(g),back='<div class="sc-return"><button class="btn ktPlank" id="gback">‹ 返回</button>入会申请'+(!full&&list.length?' · 今日 '+list.length+' 人':'')+'</div>';
  if(full||!list.length)return back+khSocHall.empty(g,full);
  return back+'<div class="gapps">'+list.map(a=>{
    const p=W.P[a.i],lv=socLv(W,p,now),rep=socRep(p);
    const backdrop=lv>=LV_CAP?'stone':lv>=20?'camp':'arch';
    return '<div class="gapp">'+khSocHall.scene(backdrop)+cvs('data-look="'+khLookOf(p,lv)+'" data-glow="1"',140,146)+
      '<div class="sc-app-desc scroll"><b>'+esc(p.n)+'</b><span class="cl">'+lv+' 级 '+RACE[p.r].n+clsN(p.c,p.f)+
      (typeof botSpecN==='function'?'·'+botSpecN(p.c,p.n):'')+'</span>'+
      '<span class="il">装等 '+khGuildDisplay(p,lv).il+'　<span style="color:'+SOC_REP_COL[rep]+'">'+rep+'</span></span>'+
      '<p>「'+esc(a.m)+'」</p></div><div class="row2"><button class="btn ktPlank" data-rej="'+a.i+'">拒绝</button>'+
      '<button class="btn ok ktRed" data-acc="'+a.i+'">同意</button></div></div>'
  }).join('')+'</div>';
}
/* ================= 资料卡：点频道里的名字、成员、主城里走动的人 ================= */
function socCard(i) {
  socCss(); const W = socWorld(), p = W && W.P[i]; if (!p) return; const now = socNow(), lv = socLv(W, p, now), st = socStatus(W, p, now), gd = socGuildOf(p), P = SOC_PERS[p.p], outfit=khGuildDisplay(p,lv);
  let e = $('#soc-card'); if (!e) { e = document.createElement('div'); e.id = 'soc-card'; $('#ui').appendChild(e); e.addEventListener('click', ev => { if (ev.target === e || ev.target.classList.contains('x')) { sfx('click'); e.classList.remove('on') } }) }
  e.innerHTML = '<div class="pc ktFrame"><button class="x" aria-label="关闭资料">×</button>'+
    '<figure class="sc-hero plPic pl-'+KhPlate.side(gd?.me?'hall':'arch')+'">'+cvs('data-look="'+khLookOf(p,lv)+'" data-glow="1"',154,184)+'</figure><div class="sc-info">' +
    '<h3>' + esc(p.n) + '</h3><div class="fc" style="color:' + FAC[p.f].col2 + '">' + FAC[p.f].n + '</div>' +
    '<div class="rws"><span class="rw">' + cvs('data-ui="char"', 18) + RACE[p.r].n + clsN(p.c, p.f) + (typeof botSpecN === 'function' ? '（' + botSpecN(p.c, p.n) + '系）' : '') + '</span><span class="rw">' + cvs('data-ui="xp"', 18) + lv + ' 级</span><span class="rw">' + cvs('data-ui="il"', 18) + '装等 ' + outfit.il + '</span></div>' +
    '<div class="gd">' + (gd && gd.me ? cvs('data-emb="' + CH.guild.e + '|' + CH.guild.c + '|' + guildLv(CH.guild) + '"', 22) : '<canvas data-soc="guild" data-col="#a89f8c" width="40" height="40" style="width:20px;height:20px"></canvas>') + (gd ? '【' + esc(gd.n) + '】' + (gd.me ? '<span class="ok">你的公会</span>' : '') : '<span class="dim">没有公会</span>') + '</div>' +
    '<div class="gd"><span class="'+(st[1]?'ok':'dim')+'">● '+(st[1]?'在线':'上次上线 '+st[0])+'</span></div></div></div>';
  paintIcons(e);paintEmbs(e);paintSocIcons(e);e.classList.add('on');khGuildCard(e,p,lv,outfit);
  khInviteCard(e,p);socMention(e,p);
  if(!G&&p.f===CH.fac&&p.n!==CH.name){
    const host=e.querySelector('.pc').lastElementChild,actions=document.createElement('div');
    actions.className='kh-invite-actions';host.appendChild(actions);
    const button=(x,fn)=>{const b=document.createElement('button');b.className='btn sm';b.textContent=x;b.onclick=fn;actions.appendChild(b)};
    if(!khPals().includes(i))button('＋加好友',()=>{if(khPalEdit(p))socCard(i)});
    button('发消息',()=>{e.classList.remove('on');khBondsOpen(i)});
    if(khGuildOwn(CH,p))button('请他离会',()=>{
      const screen=SCREEN,ch=CH,g=ch.guild;
      const refresh=()=>{if(CH!==ch||G)return;uiShow(screen);if(screen==='soc')buildSoc();else if(screen==='city')buildCity()};
      e.classList.remove('on');
      KhPlate.page('请他离会',{bg:'hall',look:khLookOf(p,lv),cap:p.n,seal:'离会'},'确认请 '+esc(p.n)+' 离开公会？14 天内他不会重新入会。好友和聊天记录保留。',[
        {t:'确认离会',fn:()=>{if(CH===ch&&g===ch.guild&&khGuildDismiss(g,p))toast(p.n+' 已离会');refresh()}},{t:'取消',fn:refresh}],'plEven');
    });
  }
  khSocHall.card(e);
}
/* ================= 每秒一下：跑模拟、刷新看得见的地方 ================= */
function socSaveQuiet() { if(typeof khWriteDisk==='function')return khWriteDisk() }      // 只写存档，不碰 CH.last（不然后台挂着也算在线，休息经验就没了）
function socUiTick() {
  if(KH_AUTO_BUSY||typeof KC!=='undefined'&&(KC.checking||KC.applying||KC.leaving))return;
  if (typeof document !== 'undefined' && document.hidden) return; if (!CH) return;
  // 跨日时先保留当前队伍占用，等回城再补日程，避免开团途中集中计算离线天数。
  if(G&&khTownBusy(G)&&SAVE.soc?.life&&SAVE.soc.d<socDayN(socNow())){khAutoOccupied(CH.guild,socNow());return}
  if (!SOCU.warm[CH.fac]) socEnsure(); socTick();
  if (SCREEN === 'soc' && $('#slog')) {socLogFill(false);socRefreshParty()}
  if(!G&&(SCREEN==='city'||SCREEN==='soc')){
    khRelTick(SAVE.soc,socNow());
    const gate=$(SCREEN==='city'?'#kh-friends':'#kh-knows');
    if(gate)gate.classList.toggle('dot',khRelUnread());
  }
  if (SCREEN === 'city') { socStrip(); const g = CH.guild, b = $('#cbar .socb2'); if (b) b.classList.toggle('dot', khGuildAsks(g)) }
  if ((SOCU.saveT = (SOCU.saveT || 0) + 1) % 30 === 0&&(!G||khTownBusy(G))) socSaveQuiet();
  if(SOCU.saveT%20===7&&(!G||khTownField(G)&&!khTownBusy(G)))khEco.get('market')?.wantCheck?.();      // 拍卖行的到货提醒
}
if (typeof window !== 'undefined') { setInterval(() => { try { socUiTick() } catch (e) { console.error(e) } }, 1000); window.addEventListener('keydown', e => { if (e.key === 'Escape' && SCREEN === 'soc') { const c = $('#soc-card'); if($('#kh-invite'))$('#kh-invite').remove();else if (c && c.classList.contains('on')) c.classList.remove('on'); else closeSoc() } }) }
/* ================= 战斗界面：左边一条很淡的最新消息 + 小气泡 ================= */
function drawChatHud(c, G) {
  if (!CH || !SAVE.soc) return; const x0 = SAFE.l + 10, by = LH - 176, bx = x0 + 12, open = G.kind === 'field' || (G.kind === 'arena' && SOCU.arOpen), a = socLatest(2), last = a.length ? a[a.length - 1][0].t : 0, unread = last > Math.max(SOC.seen.w || 0, SOC.seen.g || 0) && !open;
  SOCU.hud = { x: bx, y: by, r: 12 };
  c.save(); c.globalAlpha = open ? .55 : .7; c.beginPath(); c.arc(bx, by, 12, 0, TAU); c.fillStyle = 'rgba(14,13,12,.75)'; c.fill(); c.strokeStyle = 'rgba(200,180,130,.55)'; c.lineWidth = 1; c.stroke(); drawSocIcon(c, 'chat', bx, by + .5, .62, '#e8dcc0'); c.globalAlpha = 1;
  if (unread) { c.fillStyle = '#ffd766'; c.beginPath(); c.arc(bx + 9, by - 9, 3.2, 0, TAU); c.fill() }
  if (open && a.length) {
    const now = socNow(), maxW = Math.min(300, LW * .36); c.font = '11px ' + FONT; c.textAlign = 'left';
    a.forEach(([m, gk], k) => {
      const key = m.t + '|' + m.x + '|' + maxW; let s = SOCU.lineC[key]; if (!s) { const w = socWho(m), full = (gk ? '[会] ' : '') + (m.s === -2 ? '' : w.n + '：') + m.x; s = full; while (c.measureText(s).width > maxW && s.length > 4) s = s.slice(0, -2); if (s !== full) s += '…'; SOCU.lineC[key] = s; const ks = Object.keys(SOCU.lineC); if (ks.length > 60) delete SOCU.lineC[ks[0]] }
      const age = (now - m.t) / 1000, al = age < 25 ? .72 : age < 120 ? .5 : .34, y = by - 2 + (k - a.length + 1) * 14 + (a.length > 1 ? 7 : 0);
      c.globalAlpha = al; txt(c, s, x0 + 30, y + 4, '11px ' + FONT, m.s === -2 ? '#e8c860' : gk ? '#a8e89a' : '#ece2cc', 'left', 2.4);
    });
    c.globalAlpha = 1;
  }
  c.restore();
}
function chatDown(p) { const h = SOCU.hud; if (!h || !CH || Math.hypot(p.x - h.x, p.y - h.y) > h.r + 9) return false; if (G.kind === 'arena') { SOCU.arOpen = !SOCU.arOpen; sfx('click', .6) } else openSoc(CH.guild && SOC.seen.g < ((CH.guild.log[CH.guild.log.length - 1] || {}).t || 0) && SOCU.tab === 'g' ? 'g' : SOCU.tab || 'w'); return true }
/* ================= 主城里走动的人：几个在线的模拟玩家走来走去、站着发呆，头上有名字 ================= */
/* 站定的地方别让头上的名字被主城的热点（出城、副本、竞技场……）挡住：热点的框换成画面坐标，两秒量一次 */
let SOC_SPOTS = { t: -9, r: [] };
function socUnderSpot(x, y, u) {
  if (NOW - SOC_SPOTS.t > 2) { SOC_SPOTS = { t: NOW, r: [] }; const z = CITY_L.z; for (const e of $$('#s-city .spot')) { const b = e.getBoundingClientRect(); if (!b.width) continue; const a = toLog({ clientX: b.left, clientY: b.top }), c = toLog({ clientX: b.right, clientY: b.bottom }); SOC_SPOTS.r.push([Math.min(a.x, c.x) / z, Math.min(a.y, c.y) / z, Math.max(a.x, c.x) / z, Math.max(a.y, c.y) / z]) } }      /* 主城这页大屏另有换算（61_city.js 的 CITY_L.z） */
  const top = y - 78 * u, L = x - 34, R = x + 34; return SOC_SPOTS.r.some(([x0, y0, x1, y1]) => R > x0 && L < x1 && y > y0 - 4 && top < y1 + 4);
}
/* 走在哪：自己站的地方右边那一片空地（左下角是消息条和两个键、左边是商人，都让开） */
const socFolkX = r => { const b = CITY_L.folk || [.55, .97]; return b[0] + r * (b[1] - b[0]) };      /* 那片空地的左右边由主城排版定（61_city.js 的 cityLay） */
const SOC_CITY_SAY = ['有人打本吗', '嗨', '等人中…', '去哪练级好', '看看装备', '组{dg}', '挂机去了', '好热闹', '……', '哈哈', '谁有药水', '今晚刷{dg}', '晚上好', '来了来了'];
function socCityTalk(W,p,now){
  const h=socHour(now),lv=socLv(W,p,now),dg=socDgFor(lv,Math.random);
  const lines=SOC_CITY_SAY.concat(SOC_HI[socPart(h)]).filter(x=>
    (!x.includes('{dg}')||dg)&&socFits(x,{lv,h,dn:socDayN(now),g:!!socGuildOf(p)}));
  return socFill(socPick(lines,Math.random),p,W,{dg});
}
function cityFolk(c, fac, t) {
  if (!CH || !SAVE.soc || CH.fac !== fac) return; const W = SAVE.soc, S = CITY_SPOT[fac], Wd = CITY_L.w, Ht = CITY_L.h, now = socNow(), dt = Math.min(.1, FDT || .016), u = Math.min(Wd / 866, Ht / 400);
  const [rear,front]=CITY_L.folkY||[.75,.84];
  const row=r=>rear+r*(front-rear),size=f=>((KH_DETAIL ? .665 : 1.02)+clamp((f.y-rear)/Math.max(.01,front-rear),0,1)*(KH_DETAIL ? .25 : .22))*u;
  let F = SOCU.folk; if (!F || F.fac !== fac) F = SOCU.folk = { fac, list: [], nextSwap: 0, sayT: t + 4, chk: 0 };
  /* 隔一会儿换人：下线的走掉，新上线的从城门那边进来 */
  if (t > F.chk) {
    F.chk = t + 3; const on = socOnlineList(W, fac, now), want = Math.min(clamp(Math.round(on.length / 12), 3, 5), CITY_L.folkN || 5), have = new Set(F.list.map(f => f.i)), gx = S.gate[0];
    for (const f of F.list) if (!f.out && !socOnline(W, W.P[f.i], now)) { f.out = 1; f.tx = gx; f.ty = row(.18); f.st = 'walk' }
    if (t > F.nextSwap && F.list.length >= want && F.list.length) { const f = F.list.find(x => !x.out); if (f) { f.out = 1; f.tx = gx; f.ty = row(.18); f.st = 'walk' } F.nextSwap = t + 30 + Math.random() * 40 }
    const fresh = on.filter(p => !have.has(p.i)); while (F.list.filter(f => !f.out).length < want && fresh.length) { const p = fresh.splice(Math.floor(Math.random() * fresh.length), 1)[0], first = !F.inited; F.list.push({ i: p.i, x: first ? socFolkX(KH_DETAIL?(F.list.length+.25+Math.random()*.5)/want:Math.random()) : gx, y: first ? row(Math.random()) : row(.18), tx: 0, ty: 0, st: 'idle', tm: Math.random() * 3, dir: Math.random() < .5 ? 1 : -1, walk: 0, mv: 0, lv: socLv(W, p, now), say: null }) } F.inited = 1;
  }
  /* 公会旗：公会 3 级起挂在主城里（5 级起加流苏和金顶） */
  if (CH.guild && guildLv(CH.guild) >= 3) { const P = CITY_L.hero; socBanner(c, P ? P.x - 70 * u : Wd * (S.hero[0] - .09), P ? P.y - 20 * u : Ht * .86, u, t, CH.guild) }      /* 旗插在自己左后方 */
  SOCU.folkHit = [];
  for (const f of F.list) {      // 走一走、停一停
    if (f.st === 'idle') { f.tm -= dt; f.mv = Math.max(0, f.mv - dt * 6); if (f.tm <= 0) { f.st = 'walk'; for (let k = 0; k < 10; k++) { f.tx = socFolkX(Math.random()); f.ty = row(Math.random()); if(KH_DETAIL&&F.list.some(o=>o!==f&&Math.abs(o.x-f.tx)*Wd<34*u&&Math.abs(o.y-f.ty)*Ht<25*u))continue; if (!socUnderSpot(f.tx * Wd, f.ty * Ht, u)) break } } }
    else { const dx = (f.tx - f.x) * Wd, dy = (f.ty - f.y) * Ht, d = Math.hypot(dx, dy), sp = 46 * u * dt; f.mv = Math.min(1, f.mv + dt * 6); if (d <= sp) { f.x = f.tx; f.y = f.ty; f.st = 'idle'; f.tm = 2 + Math.random() * 7 } else { f.x += dx / d * sp / Wd; f.y += dy / d * sp / Ht; f.walk += sp * .11; if (Math.abs(dx) > 2) f.dir = dx > 0 ? 1 : -1 } }
  }
  F.list = F.list.filter(f => !(f.out && Math.abs(f.x - f.tx) < .01));
  if (t > F.sayT && F.list.length) { F.sayT = t + 7 + Math.random() * 10; const f = F.list[Math.floor(Math.random() * F.list.length)]; f.say = { x: socCityTalk(W,W.P[f.i],now), t: t + 3.6 } }
  const ord = F.list.slice().sort((a, b) => a.y - b.y), lab = [];
  for (const f of ord) { const p = W.P[f.i]; if (!p) continue; const X = Wd * f.x, Y = Ht * f.y, k = size(f), S = socFolkSpr(p, f.lv, 1.24 * u), gd = socGuildOf(p); lab.push({ f, X, Y, ny: Y - S.hh * k / (1.24 * u) - 5, n: p.n, g: gd ? '<' + gd.n + '>' : '' }) }
  const nm = cityNames(c, lab), NL = new Map(lab.map(o => [o.f, nm.get(o)]));      /* 名字不叠：挤的只留名字或不写（61_city.js） */
  for (const f of ord) {
    const p = W.P[f.i]; if (!p) continue; const X = Wd * f.x, Y = Ht * f.y, k = size(f), S = socFolkSpr(p, f.lv, 1.24 * u), sc = k / (1.24 * u), hh = S.hh * sc, nl = NL.get(f);
    c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(X, Y + 1, 15 * k, 4.5 * k, 0, 0, TAU); c.fill();
    { const fi = f.mv > .5 ? 1 + ((Math.floor(f.walk / (TAU / 8)) % 8) + 8) % 8 : 0, img = S.frames[fi] || socFolkBake(S, fi); c.save(); c.translate(X, Y); if (f.dir < 0) c.scale(-1, 1); c.drawImage(img, -S.bx * sc, -S.by * sc, S.w * sc, S.h * sc); c.restore() }
    const mine = CH.guild && CH.guild.mem.some(m => m.i === p.i), gd = socGuildOf(p), ny = Y - hh - 5;
    if (nl) txt(c, p.n, X, ny, '600 10.5px ' + FONT, mine ? '#9fe08a' : 'rgba(240,230,206,.92)', 'center', 2.6);
    if (gd && nl > 1) txt(c, '<' + gd.n + '>', X, ny + 11, '9px ' + FONT, mine ? 'rgba(160,224,140,.8)' : 'rgba(200,190,168,.7)', 'center', 2.2);
    if (f.say && f.say.t > t) { c.font = '11px ' + FONT; const w = c.measureText(f.say.x).width + 14, bx = X - w / 2, byy = ny - 30; c.globalAlpha = Math.min(1, (f.say.t - t) / .4); rr(c, bx, byy, w, 18, 6); c.fillStyle = 'rgba(244,236,216,.94)'; c.fill(); c.strokeStyle = '#17110d'; c.lineWidth = 1; c.stroke(); c.beginPath(); c.moveTo(X - 4, byy + 18); c.lineTo(X, byy + 23); c.lineTo(X + 4, byy + 18); c.fill(); txt(c, f.say.x, X, byy + 13, '11px ' + FONT, '#2a2218', 'center'); c.globalAlpha = 1 }
    { const z = CITY_L.z; SOCU.folkHit.push({ x0: (X - 16 * k) * z, x1: (X + 16 * k) * z, y0: (ny - 10) * z, y1: (Y + 4) * z, i: p.i }) }      /* 点人用全局界面坐标（toLog） */
  }
  SOCU.folkHit.reverse();      // 前面的人先点到
}
/* 走动的人画成小图存着（站着一张、走路八张，走路的按需要才画），每帧只贴图：五六个人每帧现画太慢 */
function socFolkSpr(p, lv, kmax) {
  const C = SOCU.spr || (SOCU.spr = {}), key = p.i + '|' + p.n + '|' + Math.floor(lv / 2) + '|' + kmax.toFixed(2) + '|' + PXS; if (C[key]) { C[key].used = NOW; return C[key] }
  const ks = Object.keys(C); if (ks.length > 9) { ks.sort((a, b) => C[a].used - C[b].used); delete C[ks[0]] }
  const L = socLook(p, lv), s = kmax * FIG_K, hh = (FIG.height(L.B) + FIG.top(L)) * s, w = Math.ceil((L.race==='kuafu'?84:70) * s), h = Math.ceil(hh + 12 * s);
  const S = C[key] = { L, s, w, h, bx: w / 2, by: h - 5 * s, hh, px: Math.min(PXS, 2), frames: [], used: NOW }; socFolkBake(S, 0); return S;
}
function socFolkBake(S, i) { const cv = mkCv(Math.ceil(S.w * S.px), Math.ceil(S.h * S.px)), g = cv.getContext('2d'); g.scale(S.px, S.px); FIG.draw(g, S.bx, S.by, S.L, { t: 1.2, s: S.s, dir: 1, mv: i ? 1 : 0, ph: i ? (i - 1) / 8 * TAU : 0, noShadow: 1 }); return S.frames[i] = cv }
function socBanner(c, x, y, u, t, g) {
  const lv = guildLv(g), h = 120 * u, w = 34 * u, sw = Math.sin(t * 1.6) * 2.2 * u, K = '#17110d';
  c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(x, y + 2, 14 * u, 4 * u, 0, 0, TAU); c.fill();
  c.strokeStyle = K; c.lineWidth = 5 * u; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - h); c.stroke(); c.strokeStyle = '#6c4029'; c.lineWidth = 2.6 * u; c.stroke();
  c.strokeStyle = K; c.lineWidth = 4 * u; c.beginPath(); c.moveTo(x - 3 * u, y - h + 6 * u); c.lineTo(x + w + 4 * u, y - h + 6 * u); c.stroke(); c.strokeStyle = lv >= 5 ? '#e8b85a' : '#8c5a38'; c.lineWidth = 2 * u; c.stroke();
  c.fillStyle = lv >= 5 ? '#ffd766' : '#b87a44'; c.beginPath(); c.arc(x, y - h - 3 * u, 3.4 * u, 0, TAU); c.fill(); c.strokeStyle = K; c.lineWidth = 1.2; c.stroke();
  const top = y - h + 8 * u, bot = top + 66 * u, L = x + 2 * u, R = x + w;
  c.beginPath(); c.moveTo(L, top); c.lineTo(R, top); c.quadraticCurveTo(R + sw, (top + bot) / 2, R + sw * 1.5, bot); c.lineTo((L + R) / 2 + sw * 1.2, bot - 10 * u); c.lineTo(L + sw * 1.5, bot); c.quadraticCurveTo(L + sw, (top + bot) / 2, L, top); c.closePath();
  c.fillStyle = EMB_COL[g.c] || EMB_COL[0]; c.fill(); c.strokeStyle = K; c.lineWidth = 1.6; c.stroke();
  c.strokeStyle = 'rgba(240,210,150,.6)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(L + 3 * u, top + 3 * u); c.lineTo(R - 3 * u, top + 3 * u); c.stroke();
  drawEmblem(c, (L + R) / 2 + sw * .5, top + 25 * u, 13 * u, g.e, socShade(EMB_COL[g.c] || EMB_COL[0], .25), lv);
  if (lv >= 5) { c.strokeStyle = '#e8b85a'; c.lineWidth = 1.4; for (const xx of [L + 3 * u, R - 3 * u]) { c.beginPath(); c.moveTo(xx + sw * 1.4, bot - 2 * u); c.lineTo(xx + sw * 1.6, bot + 9 * u); c.stroke(); c.fillStyle = '#e8b85a'; c.beginPath(); c.arc(xx + sw * 1.6, bot + 10 * u, 2 * u, 0, TAU); c.fill() } }
  txt(c, g.n, x + w / 2, y - h - 10 * u, '600 ' + Math.round(10 * u + 1) + 'px ' + FONTS, '#f0e4c4', 'center', 2.4);
}


// 故交入口沿用主城按钮和朱砂未读点，战斗中不弹窗也不改变操作焦点。
// 红点只留给要你办的事：约本、有人问分装或想离会、加好友和入会申请。晒装备、问好、公会日报都不亮（用户 2027-01-02 定）。
const khMailCalls=m=>!m.read&&!m.state&&!!(m.issue||m.dg&&socNow()-m.t<KH_MAIL_DAY);
function khRelUnread(){
  return !!(CH?.khRel?.mail.some(khMailCalls)||CH?.khPalAsk?.length);
}
const khGuildAsks=g=>!!(g?.app?.list.length&&g.app.d===socDayN(socNow()));
function khRelGate(bar){
  bar.querySelector('#kh-friends')?.remove();
  const b=document.createElement('button');
  b.className='btn cb'+(khRelUnread()?' dot':'');b.id='kh-friends';
  b.innerHTML='<canvas width="66" height="66" style="width:22px;height:22px"></canvas>好友';
  b.onclick=()=>{sfx('click');khBondsOpen()};
  bar.insertBefore(b,bar.querySelector('.socb2'));
  const c=b.querySelector('canvas').getContext('2d');
  c.scale(3,3);c.lineJoin='round';c.lineWidth=1.1;
  for(const [path,fill,stroke] of [
    ['M2 5L20 5L20 18L2 18Z','#c69251','#4d2917'],
    ['M2 18L11 10L20 18Z','#ebbe78','#7e4d24'],
    ['M2 5H20L11 13Z','#f4d69a','#85501c'],
    ['M8 10H14V16H8Z','#952d20','#f7d599']
  ]){
    const a=new Path2D(path);c.fillStyle=fill;c.fill(a);c.strokeStyle=stroke;c.stroke(a);
  }
  c.fillStyle='#eab564';c.fillRect(10.4,12,1.2,2);
}
