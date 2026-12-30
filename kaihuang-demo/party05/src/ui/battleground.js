/* ================= 战场的画面和页面：主城的入口、进场前的地图页、裂星原的场景、战斗里多出来的记号、地图、结算 =================
   内核那一半在 23_bg.js。这里的东西都挂在几个小入口上（别的文件里各加一行）：
     60_ui.js   buildCity → bgSpot()                                  主城里的热点
     70_main.js onDown → bgDown(p)；metaEvents → bgMeta()；syncHero → bgSync()
     40_render.js render → drawBg()（地面：据点的圈、对面铺在地上的东西）、drawBgTop()（人头顶的名字和血条、烽火、倒计时）
     50_hud.js  drawHud → drawBgHud()（比分、三个据点、小地图、队友、击杀播报）；drawMap → drawBgMap()（点开的大地图）
   样式、热点按钮、进场前的页面都是这里用代码加进页面的，没动 index.tpl.html。
   颜色：自己人蓝绿、对面红、没主的灰。旗子上画的是阵营的颜色（西陆蓝、东土红）。 */
const BGUI = { css: false, sel: '', feed: [], map: null, cells: [], flags: null, pt: null, lab: {}, list: null, listT: 0 };
const BG_SPOT = { seal: [.19, .29], star: [.83, .71] };      // 主城画面上「战场」热点的位置（按画面宽高的比例）：钟塔城左上的空墙，扶桑营右下的空地
const BG_COL = { me: '#5fd0b4', meR: '95,208,180', foe: '#e0553e', foeR: '224,85,62', none: '#b8b0a0', noneR: '200,192,170' };
const BGE = 150;                                              // 场地外面多画一圈（世界坐标）
const BG_RD = [[[-1400, 0], [-1060, -190], [-700, -300], [-360, -60], [0, 140], [360, -60], [700, -300], [1060, -190], [1400, 0]],      // 北路：出生点 → 自家门口的点 → 正中 → 对面门口的点 → 对面出生点
  [[-1400, 0], [-980, 300], [-480, 420], [0, 140], [480, 420], [980, 300], [1400, 0]]];                                                // 南路：绕开两边的点，直通正中
const BG_TOWER = { que: [[-92, -112], [92, -112]], xing: [0, -128], feng: [0, -150] };      // 据点上的景物（相对据点中心）：石阙一对、星骸、烽燧台
function bgCss() {
  if (BGUI.css) return; BGUI.css = true; const st = document.createElement('style');
  st.textContent = `
#s-bg.on{flex-direction:column}
.bgv{display:flex;gap:12px;flex:1;min-height:0;padding:10px 0 4px;align-items:stretch}
.bgmap{flex:1 1 0;min-width:0;position:relative;border:1px solid #4a4136;border-radius:4px;background:#11100d;overflow:hidden}
.bgmap canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.bgside{flex:0 0 224px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;gap:6px;padding:2px 0}
.bgside h3{margin:0;font:700 22px var(--serif);letter-spacing:8px;color:#e8d8ac;text-shadow:0 2px 0 #000}
.bgsub{font:600 12px var(--serif);letter-spacing:2px;color:#b89a55;margin-top:-4px}
.bgtiles{display:grid;grid-template-columns:1fr 1fr;gap:5px;align-self:stretch}
.bgtiles .tile{background:rgba(10,9,8,.72)}
.bgside .big{padding:9px 46px 10px 49px;font-size:19px}
.bgbtn{display:flex;gap:8px}
#bgdet{flex:0 0 auto;min-height:30px;display:flex;align-items:center;gap:8px;padding:2px 2px 6px;font-size:12px;line-height:1.45;color:#cfc6b2;text-shadow:0 1px 3px #000}
#bghelp{flex:0 0 auto;width:24px;height:24px;border:1px solid #5a4f3c;border-radius:50%;background:rgba(20,18,16,.85);color:#b89a55;font:700 14px var(--serif)}
#s-pop .pop:has(.bgres){width:min(660px,100%)}
.bgres{display:flex;gap:12px;align-items:stretch;justify-content:center}
.bgc{position:relative;flex:1 1 0;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:3px;padding:12px 10px 10px;border:1px solid #7a5c38;border-radius:4px;background-size:cover;background-position:50% 30%;font-size:13px;color:#e6d8ba;text-shadow:0 1px 2px #000;overflow:hidden;isolation:isolate}
.bgc:before{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(#0b080659,#0b080699 40%,#0b0806ee 76%)}
.bgc.w{border-color:#ffd27c;box-shadow:0 0 0 1px #d99a3f inset,0 0 18px #e0a04a66}
.bgc.l{filter:saturate(.45) brightness(.86)}
.bgc .ktSeal{right:9px;top:8px;width:32px;height:32px;padding:0;font-size:17px}.bgc.l .ktSeal{background:#57504a;box-shadow:inset 0 0 0 1.5px #57504a,inset 0 0 0 2.5px #cfc6b2aa}
.bgc .rw{font-size:14px}
.bgc b{font:700 16px var(--serif);letter-spacing:2px;color:#ffe9bd}
.bgc .sc{font:700 40px/1.05 var(--num);color:#f0e4c4}.bgc.me .sc{color:#7fe0c8}.bgc.foe .sc{color:#f08a70}
.bgm{flex:0 0 160px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px}
.bgm canvas.apt{border-radius:50%;background:#1c1915;box-shadow:0 0 0 2px #b89a55}
.bgm .rw{font:600 15px var(--serif);color:#ecdcb8}.bgm .rw.gold{color:#ffd88c}
@container pop (max-width:690px){.bgres{gap:7px}.bgm{flex-basis:128px}.bgc .sc{font-size:32px}}`;
  document.head.appendChild(st);
}
/* —— 小图标：旗、战绩分、三个据点。跟主线界面小图标（33_icon.js 的 UIP）一个画法：墨线勾边、平涂、亮面暗面、点一点金；都画在 ±12.5 里。
   旗面的颜色用 col（阵营色）；col 传灰（#8a8272）就整个灰着画（没到等级时） —— */
function bgIcon(c, k, x, y, s, col) {
  const K = '#17110d', dim = col === '#8a8272', G = '#f2c452';
  const P = (d, fill, w) => { const p = new Path2D(d); if (fill) { c.fillStyle = fill; c.fill(p) } if (w) { c.strokeStyle = K; c.lineWidth = w; c.stroke(p) } };
  const star = (cx, cy, r, n, fill) => { let d = ''; for (let i = 0; i < n * 2; i++) { const a = -PI / 2 + i * PI / n, q = i % 2 ? r * .42 : r; d += (i ? 'L' : 'M') + (cx + Math.cos(a) * q).toFixed(2) + ' ' + (cy + Math.sin(a) * q).toFixed(2) } P(d + 'Z', fill, .8) };
  c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round';
  switch (k) {
    case 'flag': { const cl = dim ? '#6a645a' : col || '#c8442c';
      c.strokeStyle = K; c.lineWidth = 3.8; c.beginPath(); c.moveTo(-7, 12); c.lineTo(-7, -10); c.stroke(); c.strokeStyle = '#8a5a34'; c.lineWidth = 1.9; c.stroke();
      const d = 'M-6 -9.8C-1 -12.6 4 -7.2 10.6 -9.8V1.6C4 4.4 -1 -.8 -6 1.8Z'; P(d, cl, 0); P('M-6 -3.2C-1 -6 4 -.6 10.6 -3.2V1.6C4 4.4 -1 -.8 -6 1.8Z', 'rgba(0,0,0,.26)', 0); P('M-6 -9.8C-1 -12.6 4 -7.2 10.6 -9.8V-8C4 -5.6 -1 -10.6 -6 -8.2Z', 'rgba(255,255,255,.18)', 0); P(d, null, 1.5);
      star(2.2, -4.4, 3.2, 4, G); P('M-9 -11.2A2 2 0 1 0 -5 -11.2A2 2 0 1 0 -9 -11.2Z', G, 1.1) } break;
    case 'honor':
      P('M-6.4 -12L-1.4 -1.4L-4 -.2L-9.4 -10.4Z', '#b23a2a', 1.2); P('M6.4 -12L1.4 -1.4L4 -.2L9.4 -10.4Z', '#832920', 1.2);
      P('M-7.4 4.4A7.4 7.4 0 1 0 7.4 4.4A7.4 7.4 0 1 0 -7.4 4.4Z', G, 0); P('M0 -3A7.4 7.4 0 0 1 0 11.8A5 7.4 0 0 0 0 -3Z', '#b5802a', 0); P('M-7.4 4.4A7.4 7.4 0 1 0 7.4 4.4A7.4 7.4 0 1 0 -7.4 4.4Z', null, 1.5);
      star(0, 4.6, 4, 5, '#fff3b8'); break;
    case 'que':
      for (const sx of [-1, 1]) { const x0 = sx * 6.2; P('M' + (x0 - 3.6) + ' 11.6V-2.6H' + (x0 + 3.6) + 'V11.6Z', '#9aa2ac', 0); P('M' + x0 + ' 11.6V-2.6H' + (x0 + 3.6) + 'V11.6Z', '#6e747e', 0); P('M' + (x0 - 3.6) + ' 11.6V-2.6H' + (x0 + 3.6) + 'V11.6Z', null, 1.4);
        P('M' + (x0 - 6) + ' -2.4L' + (x0 - 3) + ' -8.2H' + (x0 + 3) + 'L' + (x0 + 6) + ' -2.4Z', '#3a3630', 1.3); P('M' + (x0 - 2.4) + ' -8.2L' + (x0 - 1.4) + ' -10.6H' + (x0 + 1.4) + 'L' + (x0 + 2.4) + ' -8.2Z', '#4e4a44', 1.1) }
      P('M-2.6 1H2.6V3.4H-2.6Z', '#8a5a34', 1); P('M-12 11.4H12', null, 1.4); break;
    case 'xing':
      P('M0 -12L7.4 -2.4L3.6 11.2H-3.6L-7.4 -2.4Z', '#8fd8ff', 0); P('M0 -12L7.4 -2.4L3.6 11.2H0Z', '#4a8ad0', 0); P('M0 -12L-7.4 -2.4H-2.6Z', '#e8f8ff', 0);
      P('M0 -12L7.4 -2.4L3.6 11.2H-3.6L-7.4 -2.4Z', null, 1.5); P('M-7.4 -2.4H7.4', null, .8); star(7.6, -9, 2.4, 4, '#fffbe8'); break;
    case 'feng':
      P('M-7.6 12L-4.8 -1.6H4.8L7.6 12Z', '#a8845a', 0); P('M0 -1.6H4.8L7.6 12H0Z', '#8f6c47', 0); c.strokeStyle = 'rgba(60,40,20,.55)'; c.lineWidth = .9; c.beginPath(); c.moveTo(-6.6, 4); c.lineTo(6.6, 4); c.moveTo(-7.2, 8); c.lineTo(7.2, 8); c.stroke(); P('M-7.6 12L-4.8 -1.6H4.8L7.6 12Z', null, 1.5);
      P('M-5.6 -1.6L-4.4 -4.4H4.4L5.6 -1.6Z', '#5a4434', 1.2); P('M0 -13C4.6 -9.6 5 -6.6 3.6 -4.4H-3.6C-5 -6.6 -3.6 -9.2 0 -13Z', '#f08a3c', 1.2); P('M0 -10.2C2 -8.4 2.2 -6.4 1.4 -4.6H-1.4C-2 -6.2 -1.4 -8 0 -10.2Z', '#ffe070', 0); break;
  }
  if (dim) { c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(24,22,20,.55)'; c.fillRect(-14, -14, 28, 28); c.globalCompositeOperation = 'source-over' }      // 灰着画：只在单独的小画布上用（主城热点没到等级）
  c.restore();
}
function bgPaint(root) { for (const cv of root.querySelectorAll('canvas[data-bgi]')) { const c = cv.getContext('2d'); c.clearRect(0, 0, cv.width, cv.height); bgIcon(c, cv.dataset.bgi, cv.width / 2, cv.height / 2, cv.width / 30, cv.dataset.col) } }
const bgTile = (k, label, val, col) => '<div class="tile">' + cvs('data-bgi="' + k + '"' + (col ? ' data-col="' + col + '"' : ''), 20) + '<span><small>' + label + '</small><b>' + val + '</b></span></div>';
/* —— 主城里的热点（buildCity 每次都叫一下）—— */
function bgSpot() {
  bgCss(); let e = $('#sp-bg');
  if (!e) { e = document.createElement('button'); e.id = 'sp-bg'; e.className = 'spot'; $('#s-city').insertBefore(e, $('#cbar')); e.onclick = () => { if (bgOpen(CH)) { sfx('click'); openBg() } else { sfx('fail'); e.querySelector('small').textContent = BG.minLv + ' 级以后能进（你现在 ' + CH.lv + ' 级）' } } }
  const p = BG_SPOT[CH.fac], open = bgOpen(CH), rec = bgRec(CH); e.style.left = p[0] * 100 + '%'; e.style.top = p[1] * 100 + '%'; e.className = 'spot' + (open ? '' : ' lock');
  e.innerHTML = cvs('data-bgi="flag"' + (open ? '' : ' data-col="#8a8272"'), 26) + '<span>战场<small>' + (open ? '八对八 · ' + (rec.n ? '战绩分 ' + rec.h : '还没打过') : BG.minLv + ' 级以后能进') + '</small></span>';
  bgPaint(e);
}
/* —— 进场前：左边一张地图（三个据点、两边的旗、你从哪边出来），右边战绩和「开始」—— */
function openBg() {
  bgCss(); if (!$('#s-bg')) { const d = document.createElement('div'); d.className = 'scr'; d.id = 's-bg'; $('#ui').appendChild(d) }
  uiShow('bg'); buildBg(); sfx('open');
}
function buildBg() {
  const rec = bgRec(CH), sel = BGUI.sel;
  $('#s-bg').innerHTML = '<div class="bgv"><div class="bgmap"><canvas id="bgthumb"></canvas></div><div class="bgside"><h3>战场</h3><span class="bgsub">裂星原 · 八对八</span>' +
    '<div class="bgtiles">' + tile('crit', '胜场', rec.w + (rec.n ? ' / ' + rec.n : '')) + bgTile('honor', '战绩分', rec.h) + tile('pow', '参与击杀', rec.k) + bgTile('flag', '占点', rec.c) + '</div>' +
    '<button class="big" id="bggo">开始</button><div class="bgbtn"><button class="btn sm" id="bgback">回主城</button></div></div></div>' +
    '<div id="bgdet"><button id="bghelp">？</button><span>' + (sel === '?' ? '两边各八个人（空位电脑补）。站在据点的圈里、圈里没有对面的人，就慢慢占下来；占下的据点每秒给分，先到 ' + BG.win + ' 分的赢，' + BG.time / 60 + ' 分钟到了分高的赢。死了 ' + BG.respawn + ' 秒后在出生点出来。生命是平时的两倍、治疗打折、不能喝药。赢了战绩分多，击杀和占点另有战绩分。' :
      '先到 ' + BG.win + ' 分的一边赢。点「？」看规矩。') + '</span></div>';
  paintIcons($('#s-bg')); bgPaint($('#s-bg')); bgThumb($('#bgthumb'));
  $('#bggo').onclick = () => { sfx('click'); enterBg() }; $('#bgback').onclick = () => { sfx('click'); buildCity(); uiShow('city') };
  $('#bghelp').onclick = () => { sfx('click'); BGUI.sel = sel === '?' ? '' : '?'; buildBg() };
}
/* 据点的牌子：一个圆，按归属上色（自己人蓝绿、对面红、没主的灰），里面是这个据点的图标；外面一圈是占了多少 */
function bgBadge(c, p, x, y, r, t, fight, id) {
  const own = p ? p.own : -1, rgb = own < 0 ? BG_COL.noneR : own === 0 ? BG_COL.meR : BG_COL.foeR, k = p ? Math.abs(p.v) : 0;
  c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = own < 0 ? 'rgba(30,28,24,.92)' : 'rgba(' + rgb + ',.32)'; c.fill(); c.strokeStyle = 'rgba(' + rgb + ',.95)'; c.lineWidth = 1.6; c.stroke();
  if (p && k > .01 && k < .999) { c.beginPath(); c.arc(x, y, r + 2.6, -PI / 2, -PI / 2 + TAU * k); c.strokeStyle = p.v > 0 ? BG_COL.me : BG_COL.foe; c.lineWidth = 2.6; c.stroke() }
  if (fight) { c.beginPath(); c.arc(x, y, r + 5, 0, TAU); c.strokeStyle = 'rgba(255,240,200,' + (.35 + .45 * (.5 + .5 * Math.sin(t * 9))) + ')'; c.lineWidth = 1.6; c.stroke() }
  bgIcon(c, id || BG.pts[p.i].id, x, y + .5, r / 15.5);
}
function bgThumb(cv) {
  const W = cv.clientWidth || 560, H = cv.clientHeight || 300; cv.width = W * 2; cv.height = H * 2; const c = cv.getContext('2d'); c.scale(2, 2);
  const ar = BG.w / BG.h, w = Math.min(W - 14, (H - 14) * ar), h = w / ar, x = (W - w) / 2, y = (H - h) / 2, M = bgMini('thumb'), b = M.bs, mp = (wx, wy) => [x + (wx + BG.w / 2) / BG.w * w, y + (wy + BG.h / 2) / BG.h * h];
  c.drawImage(M.cv, BGE * b, BGE * b, BG.w * b, BG.h * b, x, y, w, h); c.strokeStyle = '#5a4f3c'; c.lineWidth = 1.2; c.strokeRect(x - .5, y - .5, w + 1, h + 1);
  const k = w / 560;
  for (const f of ['seal', 'star']) {
    const [sx, sy] = mp(BG.spawn[f][0], BG.spawn[f][1]), me = f === CH.fac;
    c.beginPath(); c.arc(sx, sy, 30 * k, 0, TAU); c.fillStyle = 'rgba(' + (me ? BG_COL.meR : BG_COL.foeR) + ',.16)'; c.fill(); c.strokeStyle = me ? BG_COL.me : BG_COL.foe; c.lineWidth = 1.6; c.setLineDash([4, 4]); c.stroke(); c.setLineDash([]);
    bgIcon(c, 'flag', sx, sy - 4 * k, 1.5 * k, FAC[f].col); txt(c, me ? '你从这边出来' : '对面', sx, sy + 30 * k, '600 ' + (11 * Math.max(.9, k)).toFixed(1) + 'px ' + FONT, me ? '#bff5e6' : '#ffb8a8', 'center', 3);
    txt(c, FAC[f].n, sx, sy + 44 * k, (10 * Math.max(.9, k)).toFixed(1) + 'px ' + FONTS, 'rgba(232,216,172,.8)', 'center', 2.6);
  }
  BG.pts.forEach((p, i) => { const [px, py] = mp(p.x, p.y); bgBadge(c, null, px, py, 19 * k, 0, false, p.id); txt(c, p.n, px, py + 34 * k, '700 ' + (12.5 * Math.max(.9, k)).toFixed(1) + 'px ' + FONTS, '#f0e4c4', 'center', 3) });
}
/* —— 场地：一整张烤好的地皮（3500 × 2000 世界坐标）。西边青绿的草甸、东边赭红的土、正中星骸砸出来的焦坑；两条路；三个据点的台子；两边的营地 —— */
function bakeBgGround(BS, ky, lite) {
  const W = BG.w + 2 * BGE, H = BG.h + 2 * BGE, hw = BG.w / 2, hh = BG.h / 2, cv = mkCv(W * BS, H * ky * BS), c = cv.getContext('2d'), R = mkRng(919);
  c.setTransform(BS, 0, 0, BS * ky, W / 2 * BS, H / 2 * ky * BS);
  c.fillStyle = '#23211c'; c.fillRect(-W / 2, -H / 2, W, H);
  const blob = (x, y, r, col, a) => { const g = c.createRadialGradient(x, y, r * .1, x, y, r); g.addColorStop(0, 'rgba(' + col + ',' + a + ')'); g.addColorStop(.6, 'rgba(' + col + ',' + a * .5 + ')'); g.addColorStop(1, 'rgba(' + col + ',0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2) };
  for (let i = 0; i < 16; i++) blob(-hw - 100 + R() * hw * 1.05, (R() - .5) * BG.h * 1.1, 300 + R() * 320, '62,80,52', .36);      // 西边：草甸
  for (let i = 0; i < 16; i++) blob(hw + 100 - R() * hw * 1.05, (R() - .5) * BG.h * 1.1, 300 + R() * 320, '98,66,44', .34);      // 东边：红土
  for (let i = 0; i < 6; i++) blob((R() - .5) * 700, 140 + (R() - .5) * 500, 260 + R() * 200, '30,26,24', .5);                   // 正中：焦土
  const nb = lite ? 300 : 1500;
  for (let i = 0; i < nb; i++) { const x = (R() - .5) * W, y = (R() - .5) * H, r = 14 + R() * 60, e = x < 0 ? ['rgba(70,84,52,.12)', 'rgba(14,12,10,.2)', 'rgba(52,66,40,.14)', 'rgba(90,86,66,.06)'] : ['rgba(104,70,48,.12)', 'rgba(14,12,10,.2)', 'rgba(84,58,40,.13)', 'rgba(110,90,66,.06)']; c.fillStyle = e[i & 3]; c.beginPath(); c.ellipse(x, y, r, r * (.5 + R() * .5), R() * PI, 0, TAU); c.fill() }
  c.lineCap = 'round'; c.lineJoin = 'round';
  // 南边一道干了的河沟（碎石、几汪水）
  { const pts = []; for (let i = 0; i <= 16; i++) { const x = -W / 2 + i * W / 16; pts.push([x, 735 + Math.sin(i * 1.3) * 28 + (R() - .5) * 20]) }
    for (const [lw, col] of [[96, 'rgba(18,16,14,.55)'], [64, 'rgba(46,52,56,.5)'], [26, 'rgba(70,96,112,.35)']]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.quadraticCurveTo(pts[i - 1][0], pts[i - 1][1], (pts[i - 1][0] + pts[i][0]) / 2, (pts[i - 1][1] + pts[i][1]) / 2); c.stroke() }
    if (!lite) for (let i = 0; i < 160; i++) { const j = Math.floor(R() * 16), x = lerp(pts[j][0], pts[j + 1][0], R()), y = lerp(pts[j][1], pts[j + 1][1], .5) + (R() - .5) * 70, r = 2 + R() * 5; c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(x + 1.5, y + 2, r * 1.2, r * .9, 0, 0, TAU); c.fill(); c.fillStyle = i % 3 ? '#4a4844' : '#5e5a52'; c.beginPath(); c.ellipse(x, y, r, r * .8, R(), 0, TAU); c.fill() } }
  // 北边一道土梁：更暗，一排石头
  blob(0, -hh - 40, 1, '0,0,0', 0); { const g = c.createLinearGradient(0, -hh - BGE, 0, -hh + 160); g.addColorStop(0, 'rgba(10,9,8,.9)'); g.addColorStop(.55, 'rgba(18,16,13,.55)'); g.addColorStop(1, 'rgba(18,16,13,0)'); c.fillStyle = g; c.fillRect(-W / 2, -H / 2, W, BGE + 160 + hh - hh) }
  // 两条路
  for (const pts of BG_RD) for (const [lw, al] of [[150, .07], [96, .12], [62, .17]]) { c.strokeStyle = 'rgba(132,114,84,' + al + ')'; c.lineWidth = lw; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length - 1; i++) c.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2); c.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]); c.stroke() }
  if (!lite) for (const pts of BG_RD) for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < 26; k++) { const t = R(), x = lerp(pts[i][0], pts[i + 1][0], t) + (R() - .5) * 60, y = lerp(pts[i][1], pts[i + 1][1], t) + (R() - .5) * 40; c.fillStyle = 'rgba(20,16,12,.25)'; c.beginPath(); c.ellipse(x, y, 3 + R() * 6, 1.5 + R() * 2, R() * PI, 0, TAU); c.fill() }      // 车辙和脚印
  // 正中的焦坑：一圈翻起来的碎石，几道裂缝里透着星骸的冷光
  { const [cx, cy] = [BG.pts[1].x, BG.pts[1].y]; let g = c.createRadialGradient(cx, cy, 60, cx, cy, 330); g.addColorStop(0, 'rgba(12,12,16,.75)'); g.addColorStop(.7, 'rgba(16,14,14,.4)'); g.addColorStop(1, 'rgba(16,14,14,0)'); c.fillStyle = g; c.fillRect(cx - 330, cy - 330, 660, 660);
    c.strokeStyle = 'rgba(70,62,52,.45)'; c.lineWidth = 16; c.beginPath(); c.arc(cx, cy, 250, 0, TAU); c.stroke();
    if (!lite) for (let i = 0; i < 90; i++) { const a = R() * TAU, d = 230 + R() * 50, x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d, r = 3 + R() * 8; c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(x + 2, y + 2, r * 1.2, r * .9, 0, 0, TAU); c.fill(); c.fillStyle = i % 3 ? '#3e3a34' : '#57514a'; c.beginPath(); c.ellipse(x, y, r, r * .75, R(), 0, TAU); c.fill() }
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 9; i++) { let a = i / 9 * TAU + R() * .3, x = cx + Math.cos(a) * 140, y = cy + Math.sin(a) * 140; c.strokeStyle = 'rgba(90,170,255,.22)'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 5; k++) { a += (R() - .5) * .8; x += Math.cos(a) * (16 + R() * 18); y += Math.sin(a) * (16 + R() * 18); c.lineTo(x, y) } c.stroke() }
    g = c.createRadialGradient(cx, cy, 0, cx, cy, 200); g.addColorStop(0, 'rgba(90,160,255,.16)'); g.addColorStop(1, 'rgba(90,160,255,0)'); c.fillStyle = g; c.fillRect(cx - 200, cy - 200, 400, 400);
    c.globalCompositeOperation = 'source-over' }
  // 三个据点的台子：一圈一圈的石板；石阙偏青灰，星骸坑是黑石，烽燧台偏赭红
  BG.pts.forEach((p, pi) => {
    const base = [[60, 62, 60], [44, 44, 50], [74, 60, 50]][pi], rings = [0, 48, 94, BG.R + 14];
    c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.arc(p.x + 4, p.y + 8, BG.R + 20, 0, TAU); c.fill();
    for (let i = 0; i < rings.length - 1; i++) { const r0 = rings[i], r1 = rings[i + 1], n = i === 0 ? 1 : Math.max(6, Math.round(TAU * (r0 + r1) / 2 / 70)), off = R() * TAU;
      for (let j = 0; j < n; j++) { const a0 = off + j / n * TAU, a1 = off + (j + 1) / n * TAU, v = R() * 14 | 0; c.beginPath(); if (i === 0) c.arc(p.x, p.y, r1, 0, TAU); else { c.arc(p.x, p.y, r1, a0, a1); c.arc(p.x, p.y, r0, a1, a0, true); c.closePath() } c.fillStyle = 'rgb(' + (base[0] + v) + ',' + (base[1] + v) + ',' + (base[2] + v) + ')'; c.fill(); c.lineWidth = 2.6; c.strokeStyle = '#0e0d0c'; c.stroke();
        if (i > 0 && !lite) { c.strokeStyle = 'rgba(255,244,220,.07)'; c.lineWidth = 1.3; c.beginPath(); c.arc(p.x, p.y, r1 - 3, a0 + .02, a1 - .02); c.stroke() } } }
    c.strokeStyle = 'rgba(200,190,160,.28)'; c.lineWidth = 2; c.beginPath(); c.arc(p.x, p.y, 30, 0, TAU); c.stroke();
    if (pi === 1) { c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(110,190,255,.3)'; c.lineWidth = 2.4; for (let i = 0; i < 6; i++) { const a = i * PI / 3 + .3; c.beginPath(); c.moveTo(p.x + Math.cos(a) * 20, p.y + Math.sin(a) * 20); c.lineTo(p.x + Math.cos(a + .2) * 90, p.y + Math.sin(a + .2) * 90); c.stroke() } c.globalCompositeOperation = 'source-over' }
  });
  // 两边的营地：一块踩实的土场，石头围一圈
  for (const f of ['seal', 'star']) { const [sx, sy] = BG.spawn[f]; let g = c.createRadialGradient(sx, sy, 40, sx, sy, 260); g.addColorStop(0, 'rgba(120,100,72,.32)'); g.addColorStop(1, 'rgba(120,100,72,0)'); c.fillStyle = g; c.fillRect(sx - 260, sy - 260, 520, 520);
    if (!lite) for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, x = sx + Math.cos(a) * (BG.spR + 40), y = sy + Math.sin(a) * (BG.spR + 40), r = 6 + R() * 5; c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(x + 2, y + 2, r * 1.2, r * .9, 0, 0, TAU); c.fill(); c.fillStyle = f === 'seal' ? '#55555a' : '#6a5446'; c.beginPath(); c.ellipse(x, y, r, r * .8, R(), 0, TAU); c.fill() } }
  // 草：西边绿、东边枯黄
  if (!lite) for (let i = 0; i < 1100; i++) { const x = (R() - .5) * W, y = (R() - .5) * H, west = x < 0, g1 = west ? 52 + R() * 22 | 0 : 96 + R() * 20 | 0, g2 = west ? 70 + R() * 24 | 0 : 80 + R() * 18 | 0, b = west ? 38 : 44; c.strokeStyle = 'rgba(' + g1 + ',' + g2 + ',' + b + ',.55)'; c.lineWidth = 1.1; for (let k = -1; k <= 1; k++) { c.beginPath(); c.moveTo(x + k * 2, y); c.lineTo(x + k * 4.5, y - 7 - R() * 7); c.stroke() } }
  // 场地外面：四边暗下去
  for (const [x0, y0, x1, y1] of [[-hw - 20, 0, -hw - BGE, 0], [hw + 20, 0, hw + BGE, 0], [0, -hh - 20, 0, -hh - BGE], [0, hh - 40, 0, hh + BGE]]) { const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, 'rgba(6,6,7,0)'); g.addColorStop(1, '#060607'); c.fillStyle = g; if (y0 === 0 && y1 === 0) c.fillRect(x0 < 0 ? -W / 2 : x0, -H / 2, BGE + 20, H); else c.fillRect(-W / 2, y0 < 0 ? -H / 2 : y0, W, BGE + 60) }
  return cv;
}
const bgMini = k => spr('bgmini_' + k, () => { const bs = k === 'thumb' ? .34 : .09; return { cv: bakeBgGround(bs, 1, true), bs } });
/* 烽燧台：夯土和石块垒的高台，顶上一个铜火盆（火在 drawBgTop 里每帧描） */
function bakeBeacon(BS) {
  const W = 120, H = 200, cv = mkCv(W * BS, H * BS), c = cv.getContext('2d'); c.scale(BS, BS); const cx = W / 2, by = H - 10, top = by - 150; c.lineJoin = 'round'; c.strokeStyle = '#0c0b0a'; c.lineWidth = 1.6; const R = mkRng(77);
  c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.ellipse(cx + 5, by, 48, 14, 0, 0, TAU); c.fill();
  c.beginPath(); c.moveTo(cx - 40, by); c.lineTo(cx - 26, top); c.lineTo(cx + 26, top); c.lineTo(cx + 40, by); c.quadraticCurveTo(cx, by + 10, cx - 40, by); c.closePath(); c.fillStyle = '#7a5e46'; c.fill(); c.stroke();
  c.save(); c.clip(); c.fillStyle = '#93745a'; c.beginPath(); c.moveTo(cx - 40, by + 4); c.lineTo(cx - 26, top); c.lineTo(cx - 6, top); c.lineTo(cx - 10, by + 6); c.closePath(); c.fill(); c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.moveTo(cx + 12, by + 8); c.lineTo(cx + 10, top); c.lineTo(cx + 30, top); c.lineTo(cx + 44, by); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(12,11,10,.55)'; c.lineWidth = 1.1; for (let i = 1; i < 8; i++) { const y = by - i * 18.5, w0 = 40 - 14 * (i * 18.5) / 150; c.beginPath(); c.moveTo(cx - w0, y); c.lineTo(cx + w0, y + (R() - .5) * 2); c.stroke(); for (let k = 0; k < 4; k++) { const x = cx - w0 + (k + (i % 2) * .5) * w0 / 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 18.5); c.stroke() } } c.restore();
  c.fillStyle = '#5a4434'; c.beginPath(); c.rect(cx - 30, top - 8, 60, 8); c.fill(); c.stroke();
  for (const sx of [-1, 1]) { c.fillStyle = '#6a5240'; c.beginPath(); c.rect(cx + sx * 24 - 4, top - 18, 8, 10); c.fill(); c.stroke() }
  c.fillStyle = '#4a3a24'; c.beginPath(); c.moveTo(cx - 17, top - 8); c.lineTo(cx - 13, top - 24); c.lineTo(cx + 13, top - 24); c.lineTo(cx + 17, top - 8); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#b08a3c'; c.beginPath(); c.rect(cx - 13, top - 26, 26, 4); c.fill(); c.stroke(); c.fillStyle = '#c8442c'; c.beginPath(); c.arc(cx, top - 66, 4, 0, TAU); c.fill();
  c.fillStyle = '#c8442c'; c.beginPath(); c.moveTo(cx - 4, by - 70); c.lineTo(cx + 4, by - 70); c.lineTo(cx + 4, by - 40); c.lineTo(cx - 4, by - 40); c.closePath(); c.fill(); c.stroke();      // 一道朱红的封条
  return { cv, ax: cx, ay: by, w: W, h: H, top: 176 };
}
/* 石阙：一根方石柱，顶上压一层出檐的石瓦 */
function bakeQue(sd, BS) {
  const W = 84, H = 210, cv = mkCv(W * BS, H * BS), c = cv.getContext('2d'); c.scale(BS, BS); const cx = W / 2, by = H - 10, top = by - 160, R = mkRng(sd); c.lineJoin = 'round'; c.strokeStyle = '#0c0b0a'; c.lineWidth = 1.6;
  c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.ellipse(cx + 5, by, 32, 10, 0, 0, TAU); c.fill();
  c.fillStyle = '#3f3d38'; c.beginPath(); c.rect(cx - 24, by - 14, 48, 14); c.fill(); c.stroke();
  c.beginPath(); c.rect(cx - 18, top, 36, by - 14 - top); c.fillStyle = '#55524b'; c.fill(); c.stroke();
  c.save(); c.clip(); c.fillStyle = '#6e6a60'; c.fillRect(cx - 18, top, 11, 200); c.fillStyle = 'rgba(0,0,0,.32)'; c.fillRect(cx + 7, top, 12, 200); c.strokeStyle = 'rgba(8,7,6,.5)'; c.lineWidth = 1.1; for (let i = 1; i < 6; i++) { const y = top + i * 24 + (R() - .5) * 3; c.beginPath(); c.moveTo(cx - 18, y); c.lineTo(cx + 18, y); c.stroke() } c.restore();
  c.strokeStyle = 'rgba(200,180,120,.35)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(cx - 8, top + 30); c.lineTo(cx + 8, top + 30); c.moveTo(cx, top + 22); c.lineTo(cx, top + 52); c.moveTo(cx - 8, top + 44); c.lineTo(cx + 8, top + 44); c.stroke();      // 刻的字纹
  c.strokeStyle = '#0c0b0a'; c.lineWidth = 1.6; c.fillStyle = '#4a4740'; c.beginPath(); c.rect(cx - 22, top - 8, 44, 8); c.fill(); c.stroke();
  c.fillStyle = '#34322e'; c.beginPath(); c.moveTo(cx - 36, top - 6); c.quadraticCurveTo(cx - 20, top - 14, cx - 14, top - 30); c.lineTo(cx + 14, top - 30); c.quadraticCurveTo(cx + 20, top - 14, cx + 36, top - 6); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#4e4a44'; c.beginPath(); c.moveTo(cx - 14, top - 30); c.lineTo(cx - 8, top - 38); c.lineTo(cx + 8, top - 38); c.lineTo(cx + 14, top - 30); c.closePath(); c.fill(); c.stroke();
  return { cv, ax: cx, ay: by, w: W, h: H };
}
/* 营地后面一段木栅栏 */
function bakeFence(sd, BS) {
  const W = 130, H = 76, cv = mkCv(W * BS, H * BS), c = cv.getContext('2d'); c.scale(BS, BS); const by = H - 8, R = mkRng(sd); c.lineJoin = 'round'; c.strokeStyle = '#0c0b0a'; c.lineWidth = 1.4;
  c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(W / 2, by, 60, 7, 0, 0, TAU); c.fill();
  for (let i = 0; i < 9; i++) { const x = 9 + i * 14, h = 46 + R() * 10; c.beginPath(); c.moveTo(x - 5, by); c.lineTo(x - 5, by - h); c.lineTo(x, by - h - 8); c.lineTo(x + 5, by - h); c.lineTo(x + 5, by); c.closePath(); c.fillStyle = i % 2 ? '#5a4430' : '#6a5038'; c.fill(); c.stroke(); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x + 1, by - h, 4, h) }
  for (const y of [by - 14, by - 36]) { c.fillStyle = '#4a3828'; c.beginPath(); c.rect(4, y - 3, W - 8, 6); c.fill(); c.stroke() }
  return { cv, ax: W / 2, ay: by, w: W, h: H };
}
function bgOnRoad(x, y, d) { for (const pts of BG_RD) for (let i = 0; i < pts.length - 1; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1], vx = bx - ax, vy = by - ay, l2 = vx * vx + vy * vy, t = clamp(((x - ax) * vx + (y - ay) * vy) / l2, 0, 1); if (len2(x - ax - vx * t, y - ay - vy * t) < d) return true } return false }
function sceneBg() {
  if (SCENE.key === 'bg_map') return; const [BS0, SB] = sceneBS(), BS = Math.min(BS0, FX.low ? 1 : 1.25), R = mkRng(4401), hw = BG.w / 2, hh = BG.h / 2;
  SCENE.kind = 'room'; SCENE.key = 'bg_map'; SCENE.g = spr('g_bg', () => ({ cv: bakeBgGround(BS, KY, false), ox: hw + BGE, oy: hh + BGE, bs: BS })); SCENE.props = []; SCENE.lim = { x0: -hw - 70, x1: hw + 70, y0: -hh - 150, y1: hh + 70 };
  const P = SCENE.props, add = (k, x, y, sp, o) => P.push(Object.assign({ k, x, y, sp }, o)), TS = Math.min(SB, 1.6);
  const free = (x, y, d) => { for (const p of BG.pts) if (len2(x - p.x, y - p.y) < BG.R + d + 40) return false; for (const f of ['seal', 'star']) if (len2(x - BG.spawn[f][0], y - BG.spawn[f][1]) < BG.spR + d + 120) return false; return !bgOnRoad(x, y, 70 + d * .3) };
  const rocks = [0, 1, 2, 3, 4].map(i => spr('rock' + i, () => bakeRock(11 + i * 7, .7 + (i % 3) * .28, SB))), dead = [0, 1, 2, 3].map(i => spr('tree' + i, () => bakeTree(300 + i, TS)));
  const green = [0, 1, 2].map(i => spr('ltree_g' + i, () => bakeLeafTree(700 + i, i === 1 ? ['#1f4032', '#2f6044', '#4a8458'] : ['#24482c', '#3a6c3c', '#5c9450'], TS)));
  const maple = [0, 1, 2].map(i => spr('ltree_m' + i, () => bakeLeafTree(720 + i, i === 1 ? ['#7a3a1c', '#c4682c', '#e8a04a'] : ['#6e2418', '#b04428', '#e07040'], TS))), bamb = [0, 1, 2, 3].map(i => spr('bamboo' + i, () => bakeBamboo(740 + i, TS)));
  const tree = (x, y, sc) => { if (Math.abs(x) < 380) add('tree', x, y, dead[Math.floor(R() * 4)], { sc: sc * .9 }); else if (x < 0) add('tree', x, y, green[Math.floor(R() * 3)], { sc }); else add('tree', x, y, R() < .5 ? bamb[Math.floor(R() * 4)] : maple[Math.floor(R() * 3)], { sc }) };      // 西边绿树、东边竹子和红枫、正中枯树
  // 北边、南边各一排林子；场子里散着几丛树和石头
  for (let i = 0; i < 40; i++) { const x = -hw + 40 + i * (BG.w - 80) / 39 + (R() - .5) * 50; tree(x, -hh + 30 + R() * 60, .8 + R() * .2); if (R() < .6) tree(x + 30, -hh - 40 + R() * 40, .9) }
  for (let i = 0; i < 34; i++) { const x = -hw + 40 + i * (BG.w - 80) / 33 + (R() - .5) * 60; if (Math.abs(x) > 120) tree(x, hh - 50 - R() * 50, .85 + R() * .2) }
  for (let i = 0; i < 16; i++) { const x = (R() - .5) * (BG.w - 300), y = (R() - .5) * (BG.h - 360); if (free(x, y, 230) && Math.abs(y - 60) > 260) tree(x, y, .7 + R() * .2) }      // 场子里零星几棵，离据点和路远远的，免得挡住打架的人
  for (let i = 0; i < 64; i++) { const x = (R() - .5) * (BG.w - 100), y = (R() - .5) * (BG.h - 100); if (free(x, y, 20)) add('p', x, y, rocks[i % 5]) }
  for (let i = 0; i < 7; i++) { const a = PI + .3 + i / 6 * (PI - .6), d = 240 + R() * 80, x = BG.pts[1].x + Math.cos(a) * d, y = BG.pts[1].y + Math.sin(a) * d * .8, s = [.4, .5, .6][i % 3]; if (!bgOnRoad(x, y, 55)) add('crystal', x, y, spr('crs' + s, () => bakeCrystal(s, 520 + i % 3, SB)), { s, ph: R() * 9 }) }      // 焦坑北半边散落的星骸（南半边空着，别挡住圈里的人）
  // 据点上的景物
  const [q, x, f] = BG.pts;
  for (const [dx, dy] of BG_TOWER.que) add('p', q.x + dx, q.y + dy, spr('bg_que' + (dx < 0 ? 0 : 1), () => bakeQue(30 + (dx < 0 ? 0 : 1), SB)));
  add('crystal', x.x + BG_TOWER.xing[0], x.y + BG_TOWER.xing[1], spr('crs1.05', () => bakeCrystal(1.05, 531, SB)), { s: 1.05, ph: 2 });
  add('p', f.x + BG_TOWER.feng[0], f.y + BG_TOWER.feng[1], spr('bg_beacon', () => bakeBeacon(SB)), { glow: ['fire', 186, 150, .55], ph: 1 });
  BGUI.flags = BG.pts.map((p, i) => { const o = { k: 'p', x: p.x + (i === 1 ? 70 : 0), y: p.y - BG.R * .32, sp: bgFlagSp(-1, null) }; P.push(o); return o });      // 据点上的旗：谁占了插谁的旗（drawBg 每帧换）
  // 两边的营地：帐子在后面，旗在前面，火盆，木栅栏围后背
  const bz = spr('braz', () => bakeBrazier(SB)), cr = spr('crate', () => bakeCrate(SB)), fen = [0, 1].map(i => spr('bg_fence' + i, () => bakeFence(60 + i, SB)));
  for (const fc of ['seal', 'star']) { const [sx, sy] = BG.spawn[fc], b = sx < 0 ? -1 : 1, tn = spr('tent_' + fc, () => bakeTent(fc === 'seal' ? '#4a5a78' : '#7a4a36', SB)), bn = bgFlagSp(fc === 'seal' ? 0 : 1, fc);
    add('p', sx + b * 150, sy - 170, tn); add('p', sx + b * 215, sy - 10, tn); add('p', sx + b * 150, sy + 160, tn);
    add('p', sx - b * 150, sy - 120, bn); add('p', sx - b * 150, sy + 130, bn); add('brazier', sx - b * 120, sy - 30, bz, { ph: 1 }); add('brazier', sx - b * 120, sy + 50, bz, { ph: 3 }); add('p', sx + b * 70, sy - 200, cr); add('p', sx + b * 60, sy + 200, cr);
    for (let i = 0; i < 6; i++) { const a = (b > 0 ? 0 : PI) + (i - 2.5) * .36, d = BG.spR + 150; add('p', sx + Math.cos(a) * d, sy + Math.sin(a) * d * .9, fen[i % 2]) } }
  P.sort((a, b) => a.y - b.y);
}
/* 旗子的样子：没主的灰布；西陆蓝底金星；东土红底 */
function bgFlagSp(own, fac) { const f = own < 0 ? '' : fac; return f === 'seal' ? spr('ban_seal', () => bakeBanner('#3e5278', '#d8c070', sceneBS()[1])) : f === 'star' ? spr('ban_star', () => bakeBanner('#7a3a2c', '#f0c890', sceneBS()[1])) : spr('ban_none', () => bakeBanner('#5a564e', '#a8a090', sceneBS()[1])) }
/* —— 进场 —— */
function enterBg() {
  sndInit(); resetPlay(); const T = bgTeams(CH, MRND);
  G = newBg(T.a, T.b, Date.now() & 0xfffffff, {}); G.bar = CH.bar; khMountSync(G,CH); G.ev.length = 0;
  for (const u of G.units) if (u !== G.player) u.gear = Object.assign({}, u.gear, { eq: WEAR.botEq(u.cls, u.lv, u.nm, 1) });      // 电脑身上那一身按名字配（自己人的 name 是空的，不先配好的话同职业的会穿成一个样）
  for (const u of G.bg.sides[1]) LOOK['bg' + u.id] = heroLook(u);      // 对面的人按队伍 1 画：长相按它那一身装备
  BGUI.feed = []; BGUI.cells = []; BGUI.pt = null; BGUI.lab = {}; BGUI.list = null; sceneBg(); CAM.x = G.player.x; CAM.y = G.player.y - 40; hudMeta(); HUD.joyTip = 1; hudLayout(); khBeginControls(); uiShow('');
  banner('裂星原 · 先到 ' + BG.win + ' 分的赢', '#f0c890', 3);
}
function bgSync() { bgRefresh(G, bgStats(CH)) }
/* 战场里的点击：右上角的菜单键是「离开」；药水键不能用；点小地图放大；点左边队友的小格选加血目标。返回 true = 这一下已经处理了 */
function bgDown(p) {
  const hit = (b, m) => Math.hypot(p.x - b.x, p.y - b.y) <= b.r + m;
  if (hit(HUD.menu, 10)) { sfx('click'); if (G.state === 'play') bgAskQuit(); return true }
  if (hit(HUD.pot, 6)) { toast('战场里不能喝药', 'pot'); return true }
  const m = BGUI.map; if (m && p.x >= m.x - 6 && p.x <= m.x + m.w + 6 && p.y >= m.y - 4 && p.y <= m.y + m.h + 10) { HUD.mapBig = true; sfx('open'); return true }
  for (const b of BGUI.cells) if (p.x >= b.x - 2 && p.x <= b.x + b.w + 2 && p.y >= b.y - 2 && p.y <= b.y + b.h + 2) { const u = G.byId[b.id]; if (u && u.alive) { G.input.ftarget = b.id; BGUI.listT = -9; sfx('click', .6) } return true }
  return false;
}
function bgAskQuit() {
  PAUSED = true; JOY.on = false; G.input.mx = G.input.my = 0; G.input.hold.fill(0);
  KhPlate.page('离开战场吗', { view: 1, cap: '裂星原', seal: '离场' }, '<div class="note">中途离开算输一场，这一场的战绩分不给。</div>', [{ t: '接着打', big: 1, fn: () => { PAUSED = false; ACC = 0; uiShow('') } }, { t: '离开，回主城', fn: () => { bgDone(CH, G, true); saveGame(); enterCity() } }]);
}
/* —— 内核报上来的事（代替 metaEvents）：倒计时、开打、占点、拔点、击杀、复活、打完。
   顺手把交给 drainEvents 的事筛一遍：「倒下」由这里另说（不然每个队友倒下都弹一句）；离镜头远的伤害、出手、飞行物不放特效和声音 —— */
function bgName(u) { return u === G.player ? '你' : u.nm }
function bgMeta() {
  const S = G.bg, P = G.player, E = G.ev, far = id => { const u = G.byId[id]; return !u || len2(u.x - CAM.x, u.y - CAM.y) > 820 }; let j = 0;
  for (const e of E) {
    switch (e.k) {
      case 'bgCount': sfx('warn', .5); continue;
      case 'bgGo': sfx('pull', 1); banner('大门开了 · 去抢据点', '#f0e6d0', 1.8); continue;
      case 'bgCap': { const mine = e.s === 0, nm = BG.pts[e.i].n; banner((mine ? '我方占下「' : '对面占下「') + nm + '」', mine ? BG_COL.me : BG_COL.foe, 2.2); sfx(mine ? 'quest' : 'warn', mine ? .7 : .6); if (e.ids.indexOf(P.id) >= 0) { ftext(P.x, P.y, 90, '占点 +1', '#9ff0d8', 15, { vx: 0, life: 1.4 }) } } continue;
      case 'bgLost': if (e.s === 0) { banner('「' + BG.pts[e.i].n + '」被对面拔掉了', BG_COL.foe, 2); sfx('alarm', .45) } else toast('对面的「' + BG.pts[e.i].n + '」拔掉了，接着占', 'bglost'); continue;
      case 'bgKill': {
        const u = G.byId[e.u], k = G.byId[e.by]; if (!u) continue; const mine = u.side === 0;
        BGUI.feed.push({ a: k ? bgName(k) : '', ac: k ? (k.side ? BG_COL.foe : BG_COL.me) : '', b: bgName(u), bc: mine ? BG_COL.me : BG_COL.foe, t: NOW }); if (BGUI.feed.length > 4) BGUI.feed.shift();
        if (u === P) { banner('你倒下了 · ' + BG.respawn + ' 秒后在出生点出来', '#ff5a48', 2.6); sfx('die', 1) }
        else if (e.ids.indexOf(P.id) >= 0) { ftext(u.x, u.y, 80, e.by === P.id ? '击杀' : '参与击杀', '#ffd766', e.by === P.id ? 17 : 13, { vx: 0, life: 1.3 }); sfx('die', .7); if (e.by === P.id) sfx('coin', .4) }
        else if (!far(e.u)) sfx('die', .35);
      } continue;
      case 'bgSpawn': if (e.u === P.id) { CAM.x = P.x; CAM.y = P.y - 40; toast('回到出生点了') } continue;
      case 'bgCc': { const u = G.byId[e.t]; if (!u || far(e.t)) continue; if (e.cc === 'imm') ftext(u.x, u.y, 78, '免疫', '#c0d0e0', 12, { vx: 0 }); else if (u === P) sfx('fail', .6); else if (u.id === P.target) ftext(u.x, u.y, 78, e.cc === 'stun' ? '眩晕' : '定身', '#ffd766', 14, { vx: 0, life: 1.2 }) } continue;
      case 'bgEnd': banner(e.res === 'win' ? '赢了' : e.res === 'lose' ? '输了' : '平局', e.res === 'win' ? '#ffd766' : e.res === 'lose' ? '#ff5a48' : '#d8cfbd', 2.4); if (e.why === 'time') sfx('alarm', .7); PEND = { t: 2, fn: showBgResult }; continue;
      case 'die': continue;
      case 'dmg': case 'heal': if (e.s !== P.id && e.t !== P.id && far(e.t)) continue; break;
      case 'sk': case 'swing': case 'shoot': case 'cast': case 'cancel': case 'proc': case 'blink': if (e.u !== P.id && far(e.u)) continue; break;
      case 'hit': case 'miss': if (e.t !== P.id && far(e.t)) continue; break;
      case 'intr': if (e.by !== P.id && e.t !== P.id && far(e.t)) continue; if (e.t === P.id) toast('读条被打断了：要读条的技能锁 ' + BG.lock + ' 秒', 'lock'); break;
      case 'boom': case 'trap': if (len2(e.x - CAM.x, e.y - CAM.y) > 820) continue; break;
    }
    E[j++] = e;
  }
  E.length = j;
}
/* —— 结算：两边的比分、你的击杀和占点、战绩分 —— */
function showBgResult() {
  const S = G.bg, P = G.player, res = G.result, r = bgDone(CH, G, false), mm = Math.floor(S.t / 60) + ':' + ('0' + Math.floor(S.t % 60)).slice(-2);
  PAUSED = true; saveGame(); sfx(res === 'win' ? 'win' : 'lose'); if (r.honor) sfx('coin', .8);
  const side = s => { const f = S.fac[s], won = res !== 'draw' && (res === 'win') === (s === 0); let best = null; for (const u of S.sides[s]) if (!best || u.hk > best.hk || (u.hk === best.hk && u.kb > best.kb)) best = u;
    return '<div class="bgc plPic pl-arch-' + f + ' ' + (s ? 'foe' : 'me') + (won ? ' w' : res === 'draw' ? '' : ' l') + '">' + (res === 'draw' ? '' : '<i class="ktSeal">' + (won ? '胜' : '负') + '</i>') + cvs('data-bgi="flag" data-col="' + FAC[f].col + '"', 54) + '<b>' + (s ? '对面' : '我方') + ' · ' + FAC[f].n.split(' · ')[1] + '</b><span class="sc">' + Math.round(S.sc[s]) + '</span><span class="rws" style="justify-content:center"><span class="rw">' + cvs('data-ui="pow"', 14) + S.kills[s] + '</span><span class="rw">' + cvs('data-bgi="flag"', 14) + S.pts.filter(p => p.own === s).length + ' / 3</span></span>' + (best.hk ? '<span>最多击杀 ' + esc(bgName(best)) + ' ' + best.hk + '</span>' : '') + '</div>' };
  const html = '<div class="bgres">' + side(0) + '<div class="bgm"><canvas class="apt" width="152" height="152" style="width:76px;height:76px"></canvas><span class="rw">' + cvs('data-ui="pow"', 18) + '击杀 ' + P.hk + '</span><span class="rw">' + cvs('data-bgi="flag"', 18) + '占点 ' + P.caps + '</span><span class="rw">' + cvs('data-ui="skull"', 18) + '倒下 ' + P.dd + '</span><span class="rw gold">' + cvs('data-bgi="honor"', 18) + '战绩分 +' + r.honor + '</span></div>' + side(1) + '</div>' +
    '<div class="note dim">' + mm + (S.why === 'time' ? ' · 时间到了，按比分判' : '') + ' · 一共 ' + r.rec.n + ' 场，赢 ' + r.rec.w + ' 场，战绩分 ' + r.rec.h + '</div>';
  popup(res === 'win' ? '赢了' : res === 'lose' ? '输了' : '平局', html, [{ t: '再来一局', big: 1, fn: () => enterBg() }, { t: '回主城', fn: enterCity }], res === 'win' ? 'win' : res === 'lose' ? 'lose' : '');
  bgPaint($('#pbody')); paintLook($('#pbody canvas.apt'), heroLook(P), true);
}
/* —— 地面上：据点的圈（谁占了什么颜色，外圈是占了多少；两边都有人在闪）、两边出生点的圈、对面铺在地上的东西描红；据点上的旗换成占的那一边的 —— */
function drawBg(c, G, t) {
  const S = G.bg, Z = VIEW.z, pu = .5 + .5 * Math.sin(t * 7), ell = (x, y, r) => { const [X, Y] = W2S(x, y); c.beginPath(); c.ellipse(X, Y, r * Z, r * Z * KY, 0, 0, TAU) };
  for (const s of [0, 1]) { const sp = BG.spawn[S.fac[s]]; ell(sp[0], sp[1], BG.spR); c.fillStyle = 'rgba(' + (s ? BG_COL.foeR : BG_COL.meR) + ',.05)'; c.fill(); c.strokeStyle = 'rgba(' + (s ? BG_COL.foeR : BG_COL.meR) + ',.45)'; c.lineWidth = 2; c.setLineDash([12, 9]); c.stroke(); c.setLineDash([]) }
  for (const p of S.pts) {
    const rgb = p.own < 0 ? BG_COL.noneR : p.own === 0 ? BG_COL.meR : BG_COL.foeR, fight = p.n[0] > 0 && p.n[1] > 0, k = Math.abs(p.v);
    ell(p.x, p.y, BG.R); c.fillStyle = 'rgba(' + rgb + ',' + (p.own < 0 ? .05 : .11) + ')'; c.fill(); c.strokeStyle = 'rgba(' + rgb + ',.9)'; c.lineWidth = 2.6; c.stroke();
    if (k > .01 && k < .999) { const [X, Y] = W2S(p.x, p.y); c.beginPath(); c.ellipse(X, Y, (BG.R + 9) * Z, (BG.R + 9) * Z * KY, 0, -PI / 2, -PI / 2 + TAU * k); c.strokeStyle = p.v > 0 ? BG_COL.me : BG_COL.foe; c.lineWidth = 4.5; c.stroke() }
    if (fight) { ell(p.x, p.y, BG.R + 18); c.strokeStyle = 'rgba(255,240,200,' + (.3 + .45 * pu) + ')'; c.lineWidth = 2; c.setLineDash([7, 7]); c.stroke(); c.setLineDash([]) }
  }
  if (BGUI.flags) BGUI.flags.forEach((o, i) => { const own = S.pts[i].own; o.sp = bgFlagSp(own, own < 0 ? null : S.fac[own]) });
  const foe = id => { const u = G.byId[id]; return u && u.side === 1 };
  for (const f of G.fz) if (foe(f.by)) { ell(f.x, f.y, f.r); c.fillStyle = 'rgba(215,36,20,' + (.08 + .04 * pu) + ')'; c.fill(); c.strokeStyle = 'rgba(255,110,70,.85)'; c.lineWidth = 2; c.setLineDash([8, 6]); c.stroke(); c.setLineDash([]) }
  for (const tr of G.traps) if (foe(tr.by)) { ell(tr.x, tr.y, tr.r); c.strokeStyle = 'rgba(255,110,70,' + (.55 + .3 * pu) + ')'; c.lineWidth = 1.6; c.stroke() }
  for (const p of G.proj) if (p.k === 'meteor' && foe(p.s)) { ell(p.x, p.y, 95); c.fillStyle = 'rgba(215,36,20,' + (.18 + .08 * pu) + ')'; c.fill(); c.strokeStyle = 'rgba(255,120,70,.95)'; c.lineWidth = 2.4; c.stroke() }
}
/* 头顶的名字烤成一张小图存着（没显卡的时候描边字很费，一拍十几个名字） */
function bgLab(u) { const k = u.id + '|' + u.side, o = BGUI.lab[k]; if (o) return o; const sc = 3, w = Math.ceil(u.nm.length * 9.5 + 8), cv = mkCv(w * sc, 14 * sc), c = cv.getContext('2d'); c.scale(sc, sc); txt(c, u.nm, w / 2, 10, '600 9.5px ' + FONT, u.side ? '#ff9a84' : '#9ff0d8', 'center', 2.6); return BGUI.lab[k] = { cv, w } }
/* —— 人头顶：自己人蓝绿的名字和血条，对面红的名字（血条是原来那一条）；别人的契兽；烽燧台顶上的火；开局倒计时 —— */
function drawBgTop(c, G, t, al) {
  const S = G.bg, P = G.player, Z = VIEW.z;
  { const p = BG.pts[2], [X, Y] = W2S(p.x + BG_TOWER.feng[0], p.y + BG_TOWER.feng[1]); if (X > -80 && X < LW + 80 && Y > -40 && Y < LH + 260) { drawFlame(c, X, Y - 180 * Z, Z * 1.5, t, 2.3); LIGHTS.push({ x: X, y: Y - 190 * Z, r: 120 * Z, c: 'fire', a: .6 }) } }
  const lab = [], tg = G.byId[P.target], order = tg && tg.alive ? [tg].concat(G.units.filter(u => u !== tg)) : G.units;      // 名字挤在一起时后画的让开（目标的名字先画）
  for (const u of order) {
    if (u === P || !u.alive) continue; const [X, Y] = W2S(lerp(u.px, u.x, al), lerp(u.py, u.y, al)); if (X < -60 || X > LW + 60 || Y < -30 || Y > LH + 140) continue;
    if (u.pet) { const p = u.pet, [PX, PY] = W2S(lerp(p.px, p.x, al), lerp(p.py, p.y, al)); c.strokeStyle = u.side ? 'rgba(255,110,70,.7)' : 'rgba(110,220,190,.7)'; c.lineWidth = 1.4; c.beginPath(); c.ellipse(PX, PY, 13 * Z, 13 * Z * KY, 0, 0, TAU); c.stroke(); drawDy(c, PX, PY, 'tiangou', { s: Z * .82, dir: Math.cos(p.face) >= 0 ? 1 : -1, t, walk: p.walk, mv: p.mv, act: p.act, at: p.actT }) }
    const top = Y - 82 * Z;
    if (u.side === 0) { const w = 34, fr = Math.max(0, u.hp / u.hpMax); c.fillStyle = 'rgba(0,0,0,.7)'; c.fillRect(X - w / 2 - 1, top - 1, w + 2, 6); c.fillStyle = fr > .35 ? '#4fc0a2' : '#d8a040'; c.fillRect(X - w / 2, top, w * fr, 4); if (u.shield > 0) { c.fillStyle = 'rgba(255,240,190,.9)'; c.fillRect(X - w / 2, top, w * Math.min(1, u.shield / u.hpMax), 1.5) } }
    if (!lab.some(q => Math.abs(q[0] - X) < 34 && Math.abs(q[1] - top) < 12)) { lab.push([X, top]); const L = bgLab(u); c.drawImage(L.cv, X - L.w / 2, top - 13, L.w, 14) }
  }
  if (S.cd > 0 && G.state === 'play') { const n = Math.ceil(S.cd), k = S.cd - Math.floor(S.cd), sc = 1 + k * .35; c.globalAlpha = Math.min(1, .35 + k); txt(c, String(n), LW / 2, LH / 2 - 8, '700 ' + (62 * sc).toFixed(0) + 'px ' + FONTN, '#ffd766', 'center', 6); c.globalAlpha = 1 }
}
/* —— 界面上：顶上两条比分（自己在左）夹着目标血条，底下三个据点的牌子和剩下的时间；右上小地图；左边队友的小格；右边击杀播报 —— */
function drawBgHud(c, G, t) {
  const S = G.bg, P = G.player, R = LW - SAFE.r, L = SAFE.l;
  const mapW=Math.min(132,R-LW/2-154), m=BGUI.map={x:R-46-mapW,y:6,w:mapW,h:70*mapW/132}; drawBgMap(c, G, m, false, t);
  // 比分：屏幕宽就放在目标血条两边，窄就叠在它底下
  const wide = Math.min(160, LW / 2 - 110 - (L + 152), R - 186 - (LW / 2 + 110)) >= 84, bw = wide ? Math.min(160, LW / 2 - 110 - (L + 152), R - 186 - (LW / 2 + 110)) : 150;
  const bar = (s, x, y, w, flip) => { const f = S.fac[s], fr = Math.min(1, S.sc[s] / BG.win), col = s ? BG_COL.foe : BG_COL.me; rr(c, x - 2, y - 2, w + 4, 18, 3); c.fillStyle = 'rgba(14,13,12,.86)'; c.fill(); c.strokeStyle = s ? '#7a3a2c' : '#2f6a5c'; c.lineWidth = 1.2; c.stroke();
    c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(x, y, w, 14); c.fillStyle = col; c.globalAlpha = .85; if (flip) c.fillRect(x + w * (1 - fr), y, w * fr, 14); else c.fillRect(x, y, w * fr, 14); c.globalAlpha = 1; c.fillStyle = 'rgba(255,255,255,.12)'; if (flip) c.fillRect(x + w * (1 - fr), y, w * fr, 4); else c.fillRect(x, y, w * fr, 4);
    bgIcon(c, 'flag', flip ? x + w + 12 : x - 12, y + 7, .62, FAC[f].col); txt(c, Math.floor(S.sc[s]) + '', flip ? x + 5 : x + w - 5, y + 11, '700 11.5px ' + FONTN, '#fff', flip ? 'left' : 'right', 2.4) };
  let py;
  if (wide) { bar(0, LW / 2 - 110 - bw, 8, bw, false); bar(1, LW / 2 + 110, 8, bw, true); py = 44 } else { bar(0, LW / 2 - 75, 32, 150, false); bar(1, LW / 2 - 75, 52, 150, true); py = 84 }
  S.pts.forEach((p, i) => bgBadge(c, p, LW / 2 + (i - 1) * 34, py, 12, t, p.n[0] > 0 && p.n[1] > 0));
  { const left = Math.max(0, BG.time - S.t), s = Math.floor(left / 60) + ':' + ('0' + Math.floor(left % 60)).slice(-2); txt(c, s, LW / 2 + 58, py + 4, '700 12.5px ' + FONTN, left <= 60 ? '#ff8a70' : '#e8dcc0', 'left', 2.6) }
  // 左边：队友的小格（点了选他当加血目标）
  BGUI.cells = []; const mates = S.sides[0].filter(u => u !== P), lx = L + 8, ly = 42;
  mates.forEach((u, i) => BGUI.cells.push({ x: lx + (i % 2) * 67, y: ly + Math.floor(i / 2) * 19, w: 64, h: 17, id: u.id }));
  if (!BGUI.list || NOW - BGUI.listT > .2 || NOW < BGUI.listT) { BGUI.listT = NOW; const sc = Math.min(3, PXS), cv = BGUI.list && BGUI.list.width === Math.ceil(138 * sc) ? BGUI.list : mkCv(138 * sc, 82 * sc), lc = cv.getContext('2d'); lc.setTransform(sc, 0, 0, sc, 0, 0); lc.clearRect(0, 0, 138, 82); BGUI.list = cv; bgList(lc, mates, P) }      // 队友小格画在一张小图上，五分之一秒重画一次
  c.drawImage(BGUI.list, lx - 1, ly - 1, 138, 82);
  // 右边：谁打倒了谁
  { let y = m.y + m.h + 16; for (let i = BGUI.feed.length - 1; i >= 0; i--) if (NOW - BGUI.feed[i].t > 6) BGUI.feed.splice(i, 1);
    for (const f of BGUI.feed) { c.globalAlpha = Math.min(1, (6 - (NOW - f.t)) / .6); c.font = '600 10.5px ' + FONT; const wb = c.measureText(f.b).width, wa = f.a ? c.measureText(f.a + ' → ').width : 0; if (f.a) { txt(c, f.a, R - 8 - wb - wa, y, '600 10.5px ' + FONT, f.ac, 'left', 2.6); txt(c, '→', R - 8 - wb - c.measureText(' → ').width * .5, y, '10.5px ' + FONT, '#d8cfbd', 'center', 2.6) } txt(c, f.b, R - 8, y, '600 10.5px ' + FONT, f.bc, 'right', 2.6); y += 15 } c.globalAlpha = 1 }
  if (!P.alive && G.state === 'play') txt(c, Math.max(1, Math.ceil(P.resT)) + ' 秒后在出生点出来', LW / 2, LH / 2 - 14, '700 17px ' + FONTS, '#f0e4c4', 'center', 3.5);
  txt(c, '离开', HUD.menu.x, HUD.menu.y + 30, '9.5px ' + FONT, 'rgba(216,160,144,.9)', 'center', 2.4);
}
/* 左边队友的小格：职业位置的色条、名字、血条；倒下的写还要几秒出来 */
function bgList(c, mates, P) {
  mates.forEach((u, i) => {
    const x = 1 + (i % 2) * 67, y = 1 + Math.floor(i / 2) * 19, w = 64, h = 17, sel = P.ftarget === u.id, fr = u.alive ? Math.max(0, u.hp / u.hpMax) : 0;
    rr(c, x, y, w, h, 3); c.fillStyle = 'rgba(14,13,12,.8)'; c.fill(); c.strokeStyle = sel ? '#7fe08a' : 'rgba(61,56,50,.9)'; c.lineWidth = sel ? 1.6 : 1; c.stroke();
    c.fillStyle = ROLE_COL[u.role || CLS[u.cls].role]; c.fillRect(x + 1.5, y + 2, 2.5, h - 4);
    txt(c, u.nm, x + 7, y + 9, '9px ' + FONT, u.alive ? '#d8f0e8' : '#6a645a', 'left');
    if (u.alive) { c.fillStyle = '#0a0a0a'; c.fillRect(x + 6, y + 11, w - 10, 3.5); c.fillStyle = fr > .5 ? '#4fc0a2' : fr > .25 ? '#c89a30' : '#c0402e'; c.fillRect(x + 6, y + 11, (w - 10) * fr, 3.5) } else txt(c, Math.ceil(u.resT) + '', x + w - 5, y + 13, '700 10px ' + FONTN, '#8a7a6a', 'right');
  });
}
/* —— 地图：小的常驻右上角，点一下放大（HUD.mapBig，大的由 drawMap 转过来）。据点按归属上色，自己人蓝绿点、对面红点、你是白箭头 —— */
function drawBgMap(c, G, m, big, t) {
  const S = G.bg, P = G.player, M = bgMini(big ? 'thumb' : 'mini'), b = M.bs;
  if (big) { c.fillStyle = 'rgba(6,5,4,.6)'; c.fillRect(0, 0, LW, LH); const w = Math.min(LW - 80, (LH - 70) * BG.w / BG.h), h = w * BG.h / BG.w; m = { x: LW / 2 - w / 2, y: LH / 2 - h / 2 + 6, w, h } }
  const mp = (x, y) => [m.x + (x + BG.w / 2) / BG.w * m.w, m.y + (y + BG.h / 2) / BG.h * m.h], k = big ? Math.min(1.5, m.w / 132 * .5) : 1, br = big ? Math.min(19, m.w / 30) : 7.5;      // 大地图上的牌子和旗按地图大小放大，有个上限（平板上别把人点盖住）
  rr(c, m.x - 2, m.y - 2, m.w + 4, m.h + 4, 4); c.fillStyle = 'rgba(14,13,12,.94)'; c.fill(); c.strokeStyle = big ? '#b89a5a' : '#5a4f3c'; c.lineWidth = big ? 1.6 : 1; c.stroke();
  c.drawImage(M.cv, BGE * b, BGE * b, BG.w * b, BG.h * b, m.x, m.y, m.w, m.h);
  for (const s of [0, 1]) { const [x, y] = mp(BG.spawn[S.fac[s]][0], BG.spawn[S.fac[s]][1]); bgIcon(c, 'flag', x, y, .55 * k, FAC[S.fac[s]].col); if (big) txt(c, s ? '对面' : '我方', x, y + 9 + 12 * k, '600 11px ' + FONT, s ? '#ffb8a8' : '#bff5e6', 'center', 2.6) }
  S.pts.forEach(p => { const [x, y] = mp(p.x, p.y); bgBadge(c, p, x, y, br, t, p.n[0] > 0 && p.n[1] > 0); if (big) txt(c, BG.pts[p.i].n, x, y + br + 16, '700 12px ' + FONTS, '#f0e4c4', 'center', 3) });
  for (const u of G.units) if (u.alive && u !== P) { const [x, y] = mp(u.x, u.y); c.fillStyle = u.side ? '#f06048' : '#6fe0c4'; c.beginPath(); c.arc(x, y, big ? 3.4 : 1.9, 0, TAU); c.fill() }
  if (P.alive) { const [x, y] = mp(P.x, P.y), a = Math.atan2(Math.sin(P.face) * KY, Math.cos(P.face)); c.save(); c.translate(x, y); c.rotate(a); c.scale(big ? 1.5 : 1, big ? 1.5 : 1); c.fillStyle = '#fff'; c.strokeStyle = '#000'; c.lineWidth = 1; c.beginPath(); c.moveTo(5, 0); c.lineTo(-3.5, 3.5); c.lineTo(-1.5, 0); c.lineTo(-3.5, -3.5); c.closePath(); c.fill(); c.stroke(); c.restore(); if (big) txt(c, '你', x, y - 11, '600 11px ' + FONT, '#fff', 'center', 2.6) }
  if (big) { txt(c, '裂星原', m.x + 12, m.y + 22, '700 15px ' + FONTS, '#f0e4c4', 'left', 3); txt(c, Math.floor(S.sc[0]) + ' : ' + Math.floor(S.sc[1]), m.x + m.w / 2, m.y + 22, '700 15px ' + FONTN, '#f4ead4', 'center', 3); txt(c, '点一下收起', m.x + m.w - 10, m.y + m.h - 9, '10px ' + FONT, 'rgba(232,216,172,.7)', 'right', 2.4) }
}

