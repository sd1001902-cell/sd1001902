/* ================= 战斗画面：上下对阵，两排三列 =================
   敌方在上、我方在下，前排靠着中间的阵线；画面近大远小。下面是队伍栏和三块招式牌。
   grid.js 只管算，这里把 B.ev 里的事一件件演出来。
   每只异兽每个招都有自己的一段：身子怎么动（M 里的动作）+ 放什么特效（fx 开头的函数），排在 CH 表里。
   动作只动整只兽（位移、转、压扁拉长），不依赖兽是怎么画的，以后换成图片立绘也照用。 */
const FIGHT3 = (() => {
  let B, cv, g, W = 360, H = 480, K = 2, V = [], raf = 0, T = 0, last = 0, spd = 1, fast = false, tok = 0, bgCv = null, foe = null, team = null;
  let ctx = null, EF = [], NUM = [], banner = null, cut = null, hl = null, cur = -1, askU = null, selT = null, shake = 0, onPick = null, hitFx = null, killN = 0, actSide = -1, stop = 0, ultHit = 0;   // stop：顿帧还剩多久；ultHit：这一招大招顿过了没有
  // 战场上每只就是它自己那张卡片。四排从上到下：敌后、敌前、我前、我后；卡片多大按战场的高矮算
  let CWd = 60, CHt = 84, COLG = 96, MIDY = 300; const ROWY = [[0, 0], [0, 0]], TOPY = 80;   // ROWY[哪边][哪排]：这一排卡片的底边；TOPY：顶上让开标题和出手顺序
  function layout() { const bot = 8, use = H - TOPY - bot;   // 卡片只占一小半地方，四周和两排之间都留白；两边前排中间空得最多
    CHt = Math.max(46, Math.min(92, use * .158)); CWd = CHt * CARD_W / CARD_H; const rg = use * .06, mid = use * .12, hpb = 11;
    COLG = CWd + Math.max(26, Math.min(44, (W - 3 * CWd) * .22)); const y0 = TOPY + Math.max(0, (use - 4 * CHt - 2 * rg - mid - hpb) / 2) + hpb;
    ROWY[1][1] = y0 + CHt; ROWY[1][0] = ROWY[1][1] + rg + CHt; ROWY[0][0] = ROWY[1][0] + mid + CHt; ROWY[0][1] = ROWY[0][0] + rg + CHt; MIDY = ROWY[1][0] + mid / 2 - 4; }
  // 位置给的是「脚下」，卡片的中心在它上面三十：特效都是照「身子在脚上面三十几」算的，这样不用改
  const pos = (side, row, col) => [W / 2 + (col - 1) * COLG, ROWY[side][row] - CHt / 2 + 30, 1];
  // 战场用的小卡片：只留着这一场用得上的
  const bcard = u => cardCanvas3(u.k, { aw: u.aw, k: 1.7 });
  const bossS = u => u.boss ? (u.row === 0 ? 1.4 : 1.2) : 1, bossY = (u, y0, bs) => u.row === 0 ? y0 + (u.side ? 1 : -1) * (bs - 1) * CHt / 2 : y0;   // 守关首领的卡片大一截（用户：首领的卡片要大，才够耀眼）：前排的往两边中间那条空道长，不压到后排
  const cardBox = (v, pad = 0) => [v.x - v.cw / 2 - pad, v.y - 30 - v.ch / 2 - pad, v.cw + pad * 2, v.ch + pad * 2];
  const sleep = ms => fast ? Promise.resolve() : new Promise(r => setTimeout(r, ms / spd));
  const ease = k => 1 - Math.pow(1 - k, 3), rgba = (h, a) => `rgba(${parseInt(h.slice(1, 3), 16)},${parseInt(h.slice(3, 5), 16)},${parseInt(h.slice(5, 7), 16)},${a})`;
  // 体型：有大有小。没写的按 0.95
  const SIZE3X = { paoxiao: 1.06, gu: 1.1, jiufeng: 1.06, gonggong: 1.2 }, SIZE3 = { heluo: .98, suanyu: 1, feiyi: 1.02, feishu: .84, congcong: .9, lielie: 1.02, kuafu: 1.08, chiyou: 1.12, chenghuang: 1.04, jiliang: 1.02, jimeng: 1, haozhi: .98, menghuai: .92, jubishi: 1.04, bingyi: 1.08, yanwei: 1.06, leishen: 1.12, kaiming: 1.14, ershu: .84, wuluo: .98, lei: .86, hujiao: .98, xiniu: 1.02, xiaoyang: 1.04, bashe: 1.16, weichen: 1.04, erfu: 1.1, luoluo: 1, xiangliu: 1.2, shebishi: 1, tianwu: 1.05, yuqiang: 1.06, goumang: 1.04, luanniao: 1.02, qinggeng: .84, qiezhi: .9, shusi: .88, quru: .88, tianma: .94, yanhuo: 1, zaochi: 1.05, bingfeng: 1, xingtian: 1.05, zhurong: 1.1, rushou: 1.1, zouwu: 1.12, mengji: .95, jiao: .92, xibian: .88, bo: 1.04, shuima: .98, yingzhao: 1.08, zhuyan: 1, fuzhu: 1, wenyao: .86, dangkang: 1, baiyuan: .9, conglong: .92, changyou: .9, mafu: 1, jiaochong: 1.05, zhi: 1, tulou: 1, zhuhuai: 1.02, heyu: 1, yinglong: 1.14, kui: 1.1, luwu: 1.14, qiongqi: 1.12, zhulong: 1.14, xuangui: 1, fenghuang: 1, zheng: .92, gudiao: .9, jiuwei: .92, bifang: .82, dijiang: .8, lushu: 1.02, lili: 1, guanguan: .84, jingwei: .82, manman: .86, xingxing: .9, jufu: .9, huashe: .98, gonggong: 1.5, paoxiao: .98, huahuai: .9, fei: .98, jiufeng: .95, gu: .85 };
  const MELEE = { dun: 1, zhan: 1, xi: 1 }, INKC = 'rgba(27,21,17,.9)', FIVE = ['#d9482f', '#efd58c', '#3f9a78', '#3f93b4', '#f4ecd9'], PHX = [[0, '#9c2010'], [.38, '#e4492b'], [.72, '#f6c452'], [1, '#fff3d0']];

  function paintBg() {
    const [b, q] = mkCv(W, H, K); onC(q, () => {
      BG3.paint(foe && foe.scene, W, H);   // 在哪儿打画哪儿（bg3.js）：主线各章、不周山、归墟、秘境四处、相柳之渊、讨伐、演武场、山海游；炼狱罩一层暗红
      for (const side of [0, 1]) for (let row = 0; row < 2; row++) for (let col = 0; col < 3; col++) { const [x, y] = pos(side, row, col); c.fillStyle = side ? 'rgba(150,40,24,.08)' : 'rgba(31,100,128,.08)'; c.strokeStyle = side ? 'rgba(124,32,20,.3)' : 'rgba(22,66,86,.3)'; c.lineWidth = 1; c.setLineDash([3, 4]); rrect(c, x - CWd / 2, y - 30 - CHt / 2, CWd, CHt, CWd * .05); c.fill(); c.stroke(); c.setLineDash([]); }
      for (const [x, y, s, sd] of [[24, H * .4, 1.3, 1], [W - 20, H * .3, 1.1, 2], [20, H * .76, 1.4, 3], [W - 24, H * .93, 1.5, 4]]) yunduo(x, y, s, 'rgba(250,244,226,.8)', sd);
      const ly = MIDY; c.fillStyle = lgrad(0, ly - 16, 0, ly + 16, [[0, 'rgba(244,236,217,0)'], [.5, 'rgba(244,236,217,.5)'], [1, 'rgba(244,236,217,0)']]); c.fillRect(0, ly - 16, W, 32);
      for (let i = 0; i < 9; i++) yunqi(18 + i * 41, ly, 6.5, i % 2 ? 2 : -1.2, i % 2 ? -1 : 1, 'rgba(184,50,31,.6)', 1.5, 2.2);
      c.fillStyle = lgrad(0, 0, W, 0, [[0, 'rgba(30,16,6,.34)'], [.14, 'rgba(30,16,6,0)'], [.86, 'rgba(30,16,6,0)'], [1, 'rgba(30,16,6,.34)']]); c.fillRect(0, 0, W, H);
      c.fillStyle = lgrad(0, H * .88, 0, H, [[0, 'rgba(30,16,6,0)'], [1, 'rgba(30,16,6,.4)']]); c.fillRect(0, H * .88, W, H * .12);
    }); bgCv = b;
  }
  function num(v, txt, col, size = 15) { if (!fast) NUM.push({ x: v.x + (Math.random() - .5) * 22, y: v.y - 62 * v.sc - Math.random() * 10, txt, col, size, t: 0 }); }
  function pop(v, txt, col = H3.jinL) { if (!fast) NUM.push({ x: v.x, y: v.y - 84 * v.sc, txt, col, size: 15, t: 0, brush: 1 }); }

  /* ---------- 身子的动作：给一个 0 到 1 的进度，返回这一刻的位移、转角、压扁拉长、出招姿势 ---------- */
  const M = {
    // 冲撞：往后一缩、冲过去、顿住、收回来。四成处命中
    charge: (dx, dy) => u => u < .25 ? (k => ({ dx: -dx * .1 * k, dy: -dy * .1 * k, sx: 1 + .1 * k, sy: 1 - .1 * k }))(u / .25) : u < .4 ? (k => ({ dx: dx * (-.1 + 1.1 * k), dy: dy * (-.1 + 1.1 * k), sx: 1.12, sy: .92, atk: k }))(ease((u - .25) / .15)) : u < .62 ? { dx, dy, atk: 1 } : (k => ({ dx: dx * (1 - k), dy: dy * (1 - k), atk: 1 - k }))(ease((u - .62) / .38)),
    // 扑跃：蹲、跃起画一道弧、砸下去、跳回来。五成处命中
    leap: (dx, dy, h = 70) => u => u < .16 ? (k => ({ sy: 1 - .18 * k, sx: 1 + .1 * k }))(u / .16) : u < .5 ? (k => ({ dx: dx * k, dy: dy * k - Math.sin(k * Math.PI) * h, rot: (k - .5) * .5, atk: k }))((u - .16) / .34) : u < .66 ? { dx, dy, sy: .84, sx: 1.14, atk: 1 } : (k => ({ dx: dx * (1 - k), dy: dy * (1 - k) - Math.sin(k * Math.PI) * 26, atk: 1 - k }))(ease((u - .66) / .34)),
    // 俯冲：拔高、斜着扎下去、掠回来。五成处命中
    dive: (dx, dy) => u => u < .3 ? (k => ({ dy: -120 * k, dx: -dx * .1 * k, rot: -.25 * k }))(ease(u / .3)) : u < .5 ? (k => ({ dx: dx * k - dx * .1 * (1 - k), dy: -120 * (1 - k) + dy * k, rot: .5, atk: 1, sx: 1.1, sy: 1.1 }))(Math.pow((u - .3) / .2, 2)) : u < .64 ? { dx, dy, atk: 1 } : (k => ({ dx: dx * (1 - k), dy: dy * (1 - k) - Math.sin(k * Math.PI) * 60, atk: 1 - k }))(ease((u - .64) / .36)),
    // 旋身：上前、原地转一圈、退回。三成五处开始扫
    spin: (dx, dy) => u => u < .3 ? (k => ({ dx: dx * k, dy: dy * k, atk: k }))(ease(u / .3)) : u < .7 ? (k => ({ dx, dy, spinx: Math.cos(k * TAU) || .05, atk: 1 }))((u - .3) / .4) : (k => ({ dx: dx * (1 - k), dy: dy * (1 - k), atk: 1 - k }))(ease((u - .7) / .3)),
    // 施法：浮起来、身上一鼓一鼓、落下。七成处放出去
    cast: (dx, dy, h = 12) => u => u < .7 ? (k => ({ dy: -h * Math.sin(k * Math.PI * .5), sx: 1 + .07 * Math.sin(k * Math.PI * 3), sy: 1 + .07 * Math.sin(k * Math.PI * 3), atk: k }))(u / .7) : (k => ({ dy: -h * (1 - k), atk: 1 - k }))((u - .7) / .3),
    // 扬蹄：人立起来、砸下去。六成处落地
    rear: () => u => u < .45 ? (k => ({ rot: -.34 * k, dy: -12 * k, atk: k * .5 }))(ease(u / .45)) : u < .6 ? (k => ({ rot: -.34 + .46 * k, dy: -12 + 12 * k, atk: 1 }))((u - .45) / .15) : (k => ({ rot: .12 * (1 - k), sy: 1 - .12 * (1 - k), sx: 1 + .1 * (1 - k), atk: 1 - k }))((u - .6) / .4),
    // 蹦跳：踩着拍子跳几下
    hop: () => u => ({ dy: -Math.abs(Math.sin(u * Math.PI * 3)) * 13 * (1 - u), rot: Math.sin(u * Math.PI * 6) * .12, atk: Math.sin(u * Math.PI) }),
  };
  async function go(a, kind, d, p, at, ...ar) { a.mo = { t: 0, d, f: M[kind](p ? p[0] - a.x : 0, p ? p[1] - a.y : 0, ...ar) }; await sleep(d * at * 1000); }
  const cen = ts => [ts.reduce((s, t) => s + t.x, 0) / ts.length, ts.reduce((s, t) => s + t.y, 0) / ts.length];
  const near = (a, p, gap = 46) => { gap *= CHt / 64; const dx = p[0] - a.x, dy = p[1] - a.y, L = Math.hypot(dx, dy) || 1; return [p[0] - dx / L * gap, p[1] - dy / L * gap]; };   // 卡片比原来的兽大，停得远一点：撞上去压住对方小半张
  const bx = t => t.x, by = t => t.y - 34 * t.sc, fwd = v => v.u.side ? Math.PI / 2 : -Math.PI / 2, ang = (a, t) => Math.atan2(t.y - a.y, t.x - a.x);

  /* ---------- 特效：都是「持续多久 + 每一帧怎么画」；under 的画在兽的脚下 ---------- */
  const fx = (d, draw, under) => { if (!fast) EF.push({ t: 0, d, draw, under }); };
  // 大招用的几样（用户：出招要酷，但不要震屏、不要整屏闪）：一团只罩住一小块的光；迸出去的一圈细线；往身上收的细线；一圈圈荡开的波；一道从这里照到那里的光
  function fxBurst(x, y, R, col, d = .28) { fx(d, u => { c.globalAlpha = (1 - u) * .9; glow(x, y, R * (.55 + .55 * ease(u)), col); c.globalAlpha = 1; }); }
  function fxSpikes(x, y, col, n = 12, L = 54, d = .32) { const sd = Math.random() * 999 | 0; fx(d, u => { const r = rng(sd), k = ease(u); c.globalAlpha = 1 - u * u; c.lineCap = 'round'; for (let i = 0; i < n; i++) { const an = i / n * TAU + r() * .4, l0 = 12 + r() * 10 + L * .5 * k, l1 = l0 + (L * .35 + r() * L * .4) * (1 - k * .5); c.strokeStyle = i % 3 ? col : '#fff6da'; c.lineWidth = i % 3 ? 2.2 : 1.2; c.beginPath(); c.moveTo(x + Math.cos(an) * l0, y + Math.sin(an) * l0 * .8); c.lineTo(x + Math.cos(an) * l1, y + Math.sin(an) * l1 * .8); c.stroke(); } c.globalAlpha = 1; }); }
  function fxGather(x, y, col, d = .42) { const sd = Math.random() * 999 | 0; fx(d, u => { const r = rng(sd), k = ease(u); c.globalAlpha = u < .2 ? u / .2 : 1 - Math.max(0, u - .75) / .25; c.lineCap = 'round'; for (let i = 0; i < 16; i++) { const an = r() * TAU, l0 = (70 + r() * 44) * (1 - k) + 18, l1 = l0 + 12 + r() * 14; c.strokeStyle = i % 2 ? col : '#fff6da'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x + Math.cos(an) * l0, y + Math.sin(an) * l0); c.lineTo(x + Math.cos(an) * l1, y + Math.sin(an) * l1); c.stroke(); } c.globalAlpha = 1; }); }
  function fxShock(x, y, col, n = 3, R = 130, d = .62) { fx(d, u => { for (let i = 0; i < n; i++) { const q = u * 1.3 - i * .15; if (q <= 0 || q >= 1) continue; c.globalAlpha = (1 - q) * .9; c.strokeStyle = col; c.lineWidth = 3 * (1 - q) + .6; c.beginPath(); c.ellipse(x, y, R * ease(q), R * ease(q) * .42, 0, 0, TAU); c.stroke(); } c.globalAlpha = 1; }, 1); }
  function fxBeam(x0, y0, x1, y1, col, d = .45, w = 14) { fx(d, u => { const k = ease(Math.min(1, u / .3)), al = u < .3 ? 1 : 1 - (u - .3) / .7, ex = lerp(x0, x1, k), ey = lerp(y0, y1, k), an = Math.atan2(ey - y0, ex - x0) + Math.PI / 2, wx = Math.cos(an) * w, wy = Math.sin(an) * w; c.globalAlpha = al * .75; c.fillStyle = lgrad(x0, y0, ex, ey, [[0, rgba(col, .95)], [1, rgba(col, .12)]]); c.beginPath(); c.moveTo(x0, y0); c.lineTo(ex + wx, ey + wy); c.lineTo(ex - wx, ey - wy); c.closePath(); c.fill(); c.globalAlpha = 1; }); }
  // 金乌的太阳：一个小日头从这里飞到那里，后面拖一道光
  function fxSun(x0, y0, x1, y1, d = .24) { fx(d, u => { const k = u * u, x = lerp(x0, x1, k), y = lerp(y0, y1, k), k0 = Math.max(0, k - .32); c.globalAlpha = .8; c.strokeStyle = 'rgba(248,210,122,.75)'; c.lineWidth = 4.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(lerp(x0, x1, k0), lerp(y0, y1, k0)); c.lineTo(x, y); c.stroke(); c.globalAlpha = 1; glow(x, y, 17, 'rgba(250,180,80,.85)'); c.fillStyle = '#e4492b'; c.beginPath(); c.arc(x, y, 5.6, 0, TAU); c.fill(); c.fillStyle = '#f8d468'; c.beginPath(); c.arc(x - 1.2, y - 1.2, 3, 0, TAU); c.fill(); }); }
  function fxRing(x, y, col, R = 30) { fx(.3, u => { c.strokeStyle = col; c.globalAlpha = 1 - u; c.lineWidth = 2.5; c.beginPath(); c.arc(x, y, 14 + u * R, 0, TAU); c.stroke(); c.globalAlpha = 1; }); }
  function fxSlash(x, y, a, col) { fx(.3, u => { c.save(); c.translate(x, y); c.rotate(a); c.globalAlpha = 1 - u * u; brushP(qPts(-26, -8, 0, 6, -26 + 52 * Math.min(1, u * 2.4), -8, 10), W_LEAF(7), col); c.restore(); }); }
  function fxLink(x, y, x1, y1) { fx(.3, u => { c.strokeStyle = `rgba(232,212,138,${1 - u})`; c.lineWidth = 2; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(x, y); c.lineTo(x1, y1); c.stroke(); c.setLineDash([]); }); }
  function fxDim(d) { fx(d, u => { c.fillStyle = `rgba(12,9,7,${.22 * (u < .15 ? u / .15 : u > .8 ? (1 - u) / .2 : 1)})`; c.fillRect(-10, -10, W + 20, H + 20); }, 1); }
  function fxFlash() { }   // 整屏一闪：撤了。开场十二只连着放大招，整屏一明一暗最累眼；各招自己的画还在
  // 墨溅：一圈墨点往外迸
  function fxHit(x, y, col = INKC, s = 1) { const sd = Math.random() * 999 | 0; fx(.34, u => { const r = rng(sd); c.globalAlpha = 1 - u; for (let i = 0; i < 9; i++) { const an = r() * TAU, l = (10 + r() * 26) * s * (.4 + ease(u)); brushP(qPts(x + Math.cos(an) * 6, y + Math.sin(an) * 6, x + Math.cos(an) * l * .6, y + Math.sin(an) * l * .6, x + Math.cos(an) * l, y + Math.sin(an) * l, 5), W_TAPER(4 * s, .4), col); } c.strokeStyle = col; c.lineWidth = 2; c.beginPath(); c.arc(x, y, (8 + 26 * ease(u)) * s, 0, TAU); c.stroke(); c.globalAlpha = 1; }); }
  // 爪痕：几道并排的弧，墨里带一线亮
  function fxClaw(x, y, an, col, n = 3, L = 52, w = 6.5) { fx(.38, u => { c.save(); c.translate(x, y); c.rotate(an); c.globalAlpha = u < .5 ? 1 : 1 - (u - .5) / .5; const k = Math.min(1, u * 3); for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * 11, p = qPts(-L / 2, o - 8, 0, o + 8, -L / 2 + L * k, o - 8, 10); brushP(p, W_LEAF(w), i % 2 ? col : INKC); brushP(p, W_LEAF(w * .35), 'rgba(255,246,224,.9)'); } c.restore(); }); }
  // 横扫：n 道长弧从一头扫到另一头
  function fxSweep(y, s, cols, n, dirx) { for (let i = 0; i < n; i++) fx(.46 + i * .03, u => { const k = Math.min(1, u * 1.5 - i * .06); if (k <= 0) return; const x0 = dirx > 0 ? 8 : W - 8, x1 = x0 + dirx * (W - 16) * ease(k), oy = (i - (n - 1) / 2) * 7 * s; c.globalAlpha = u < .6 ? 1 : 1 - (u - .6) / .4; brushP(qPts(x0, y - 20 * s + oy, (x0 + x1) / 2, y - 64 * s + oy * 1.6, x1, y - 26 * s + oy, 14), W_PLUME(12 * s), cols[i % cols.length]); c.globalAlpha = 1; }); }
  // 裂地：一道裂缝长过去，蹦出石块
  function fxFissure(x0, y0, x1, y1, col) { const sd = Math.random() * 999 | 0; fx(.66, u => { const r = rng(sd), k = Math.min(1, u * 2.4), n = 9, p = []; for (let i = 0; i <= n * k; i++) p.push([lerp(x0, x1, i / n) + (i ? (r() - .5) * 24 : 0), lerp(y0, y1, i / n)]); if (p.length < 2) return; c.globalAlpha = 1 - Math.max(0, u - .6) / .4; inkLine(p, 6, INKC); inkLine(p, 2.2, col); for (const [px, py] of p) { const h = Math.sin(Math.min(1, u * 1.8) * Math.PI) * (16 + r() * 20), qx = px + (r() - .5) * 30; c.fillStyle = r() < .5 ? '#6b5a48' : '#9a8668'; c.beginPath(); c.moveTo(qx - 6, py - h); c.lineTo(qx + 5, py - h - 7); c.lineTo(qx + 8, py - h + 3); c.lineTo(qx, py - h + 7); c.fill(); } c.globalAlpha = 1; }, 1); }
  // 一柱火
  function fxFlame(x, y, s, c0, c1, delay = 0) { const D = .56 + delay; fx(D, u => { const k = (u * D - delay) / .56; if (k <= 0) return; const h = Math.sin(Math.min(1, k * 1.25) * Math.PI * .85) * 66 * s; c.globalAlpha = k < .6 ? 1 : 1 - (k - .6) / .4; glow(x, y - h * .45, 36 * s, rgba(c0, .55)); for (let i = 0; i < 5; i++) { const o = (i - 2) * 7 * s, hh = h * (1 - Math.abs(i - 2) * .22), w = Math.sin(k * 9 + i * 2) * 5; brushP(qPts(x + o, y, x + o + w, y - hh * .55, x + o * .5 - w, y - hh, 8), W_PLUME(11 * s), i % 2 ? c1 : c0); } brushP(qPts(x, y, x + 2, y - h * .4, x, y - h * .7, 6), W_PLUME(6 * s), '#fff3d0'); c.globalAlpha = 1; }); }
  // 从天上落下来一片（火羽）
  function fxRain(side, c0, c1, n = 18) { const sd = Math.random() * 999 | 0, y0 = side ? H * .24 : H * .6, y1 = side ? H * .52 : H * .9; fx(.86, u => { const r = rng(sd); for (let i = 0; i < n; i++) { const st = r() * .5, k = (u - st) / .34, tx = 20 + r() * (W - 40), ty = y0 + r() * (y1 - y0); if (k <= 0 || k >= 1.35) continue; if (k < 1) { const x = tx - 60 * (1 - k), y = ty - 160 * (1 - k); brushP(qPts(x - 24, y - 58, x - 8, y - 26, x, y, 6), W_TAPER(1, 8), c0); brushP(qPts(x - 10, y - 26, x - 4, y - 12, x, y, 5), W_TAPER(.6, 3.6), c1); } else { c.globalAlpha = 1 - (k - 1) / .35; glow(tx, ty, 28, rgba(c0, .75)); c.globalAlpha = 1; } } }); }
  // 一座山压下来。三成五处落地
  function fxMountain(side) { const cx = W / 2, yb = side ? H * .5 : H * .88, hh0 = 160; fx(1, u => { const k = u < .35 ? Math.pow(u / .35, 2) : 1, y = yb - (1 - k) * (H * .75), sq = u > .35 && u < .52 ? 1 - .14 * Math.sin((u - .35) / .17 * Math.PI) : 1; c.globalAlpha = (u < .75 ? 1 : 1 - (u - .75) / .25) * .94; c.save(); c.translate(cx, y); c.scale(1 + (1 - sq) * .6, sq);
      for (const [ox, ww, hh, t, b] of [[-78, 140, hh0 * .7, '#2f86a6', '#2f7f6a'], [80, 140, hh0 * .64, '#2a7c9c', '#2f7f6a'], [0, 190, hh0, '#2b7d9e', '#2c7a66']]) { c.fillStyle = lgrad(0, -hh, 0, 0, [[0, t], [1, b]]); c.beginPath(); c.moveTo(ox - ww / 2, 0); c.bezierCurveTo(ox - ww * .3, -hh * .35, ox - ww * .1, -hh * .75, ox, -hh); c.bezierCurveTo(ox + ww * .09, -hh * .8, ox + ww * .32, -hh * .4, ox + ww / 2, 0); c.fill(); c.strokeStyle = H3.jinL; c.lineWidth = 1.5; c.stroke(); }
      c.fillStyle = '#fbf3df'; c.beginPath(); c.moveTo(-22, -hh0 * .8); c.quadraticCurveTo(-6, -hh0 * .92, 0, -hh0); c.quadraticCurveTo(6, -hh0 * .9, 20, -hh0 * .8); c.quadraticCurveTo(0, -hh0 * .74, -22, -hh0 * .8); c.fill(); c.restore(); c.globalAlpha = 1;
      if (u > .35 && u < .75) { const q = (u - .35) / .4; c.strokeStyle = `rgba(244,236,217,${1 - q})`; c.lineWidth = 5; c.beginPath(); c.ellipse(cx, yb, 60 + 170 * q, 12 + 36 * q, 0, 0, TAU); c.stroke(); } }); }
  // 一团转着的云气
  function fxVortex(x, y, R, cols, d = .9) { fx(d, u => { c.globalAlpha = u < .2 ? u / .2 : u > .7 ? (1 - u) / .3 : 1; c.save(); c.translate(x, y); c.scale(1, .55); for (let i = 0; i < 11; i++) { const an = i / 11 * TAU + u * 7, rr = R * (.3 + .7 * ((i * 37 % 11) / 11)) * (.5 + .5 * ease(u)); yunqi(Math.cos(an) * rr, Math.sin(an) * rr, 8 + (i % 3) * 5, an + 1.6, 1, cols[i % cols.length], 3.2, 2.4); } c.restore(); c.globalAlpha = 1; }); }
  // 龟甲：几片六角的甲罩上来
  function fxShell(x, y, s) { fx(.62, u => { const R = 34 * s * (.7 + .3 * ease(Math.min(1, u * 3))); c.globalAlpha = u < .15 ? u / .15 : 1 - Math.max(0, u - .5) / .5; c.strokeStyle = H3.jinL; c.lineWidth = 2; c.fillStyle = 'rgba(63,147,180,.24)'; for (const [ox, oy] of [[0, -1], [-.87, .5], [.87, .5], [0, 0]]) { c.beginPath(); for (let i = 0; i < 6; i++) { const an = i / 6 * TAU + Math.PI / 6, px = x + ox * R * .9 + Math.cos(an) * R * .52, py = y + oy * R * .72 + Math.sin(an) * R * .42; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.closePath(); c.fill(); c.stroke(); } c.globalAlpha = 1; }); }
  // 声浪：一道道弧往外推
  function fxSound(x, y, an, col, n = 4, R = 120) { fx(.62, u => { c.strokeStyle = col; c.lineCap = 'round'; for (let i = 0; i < n; i++) { const k = u * 1.4 - i * .12; if (k <= 0 || k >= 1) continue; c.globalAlpha = 1 - k; c.lineWidth = 4.5 - i * .5; c.beginPath(); c.arc(x, y, 14 + R * k, an - .75, an + .75); c.stroke(); } c.globalAlpha = 1; }); }
  // 光柱：脚下一个圈，一柱光，光点往上飘
  function fxPillar(x, y, c0, s = 1, d = .7) { const sd = Math.random() * 999 | 0; fx(d, u => { const w = 26 * s * (.5 + .5 * Math.sin(Math.min(1, u * 2) * Math.PI / 2)), r = rng(sd); c.globalAlpha = u < .2 ? u / .2 : 1 - Math.max(0, u - .55) / .45; c.fillStyle = lgrad(x - w, 0, x + w, 0, [[0, rgba(c0, 0)], [.5, rgba(c0, .78)], [1, rgba(c0, 0)]]); c.fillRect(x - w, y - 150 * s, w * 2, 150 * s + 4); for (let i = 0; i < 8; i++) { c.fillStyle = '#fff6da'; c.beginPath(); c.arc(x + (r() - .5) * w * 1.6, y - ((u * 1.2 + r()) % 1) * 130 * s, 1.6 + r() * 1.4, 0, TAU); c.fill(); } c.strokeStyle = rgba(c0, .95); c.lineWidth = 2; c.beginPath(); c.ellipse(x, y, 30 * s * (.6 + .4 * u), 8 * s * (.6 + .4 * u), 0, 0, TAU); c.stroke(); c.globalAlpha = 1; }); }
  // 五彩的羽毛飘下来
  function fxFeathers(x, y, cols, n = 6) { const sd = Math.random() * 999 | 0; fx(.84, u => { const r = rng(sd); for (let i = 0; i < n; i++) { const st = r() * .35, k = (u - st) / .6, ox = (r() - .5) * 64, sw = Math.sin(k * 6 + i) * 8; if (k <= 0 || k >= 1) continue; c.save(); c.globalAlpha = k < .7 ? 1 : 1 - (k - .7) / .3; c.translate(x + ox + sw, y - 110 + 100 * k); c.rotate(.6 + sw * .05); brushP(qPts(0, -13, 3, 0, 0, 13, 6), W_LEAF(8), cols[i % cols.length]); brushP(qPts(0, -13, 1, 0, 0, 13, 4), W_LEAF(1), 'rgba(255,250,235,.85)'); c.restore(); } }); }
  // 一张大口合上来。四成处咬合
  function fxJaws(x, y, s, col = '#3a0c08') { fx(.58, u => { const k = u < .4 ? u / .4 : 1, gap = (1 - ease(k)) * 48 * s; c.globalAlpha = u < .7 ? 1 : 1 - (u - .7) / .3; for (const d of [-1, 1]) { c.save(); c.translate(x, y + d * (gap + 4 * s)); c.scale(s, d * s); c.fillStyle = col; c.beginPath(); c.moveTo(-46, -30); c.quadraticCurveTo(0, -54, 46, -30); c.lineTo(40, 0); c.lineTo(-40, 0); c.closePath(); c.fill(); c.fillStyle = '#f4ecd9'; for (let i = 0; i < 7; i++) { const tx = -36 + i * 12; c.beginPath(); c.moveTo(tx - 5, -1); c.lineTo(tx + 5, -1); c.lineTo(tx, 11 + (i % 2) * 5); c.fill(); } c.restore(); } if (u > .4 && u < .62) { c.fillStyle = `rgba(210,58,34,${(1 - (u - .4) / .22) * .6})`; c.beginPath(); c.arc(x, y, 52 * s, 0, TAU); c.fill(); } c.globalAlpha = 1; }); }
  // 一条尾巴抽过去
  function fxLash(x0, y0, x1, y1, c0, c1) { const bend = (Math.random() - .5) * 130; fx(.28, u => { const k = Math.min(1, u * 2.2), p = qPts(x0, y0, (x0 + x1) / 2 + bend, (y0 + y1) / 2, x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, 14); c.globalAlpha = u < .5 ? 1 : 1 - (u - .5) / .5; brushP(p, W_PLUME(14), c0); brushP(p, W_PLUME(5), c1); c.globalAlpha = 1; }); }
  // 脚下的阵：两道圈，一圈云气，慢慢转
  function fxCircle(x, y, s, col, d = .8) { fx(d, u => { c.save(); c.translate(x, y); c.scale(1, .3); c.rotate(u * 2.4); c.globalAlpha = u < .15 ? u / .15 : 1 - Math.max(0, u - .7) / .3; c.strokeStyle = col; c.lineWidth = 2.6; c.beginPath(); c.arc(0, 0, 48 * s, 0, TAU); c.stroke(); c.lineWidth = 1.2; c.beginPath(); c.arc(0, 0, 39 * s, 0, TAU); c.stroke(); for (let i = 0; i < 8; i++) { c.rotate(TAU / 8); yunqi(43.5 * s, 0, 4.5 * s, 0, 1, col, 1.7, 1.4); } c.restore(); }, 1); }
  // 身后展开一对大翼
  function fxWings(x, y, s, stops, d = 1.2) { fx(d, u => { const k = ease(Math.min(1, u / .45)); c.globalAlpha = u < .1 ? u / .1 : 1 - Math.max(0, u - .7) / .3; glow(x, y - 40, 160 * s, 'rgba(250,200,90,.42)'); for (const sx of [-1, 1]) { c.save(); c.translate(x, y - 30); c.scale(sx * s, s); featherFan(-8, 0, -1.75 - k * 1.05, -1.1 * k - .1, 9, 150, 22, stops, .2); c.restore(); } c.globalAlpha = 1; }, 1); }
  // 冲刺时身后的几道墨线
  function fxSpeed(x0, y0, x1, y1) { const nx = -(y1 - y0), ny = x1 - x0, L = Math.hypot(nx, ny) || 1; fx(.3, u => { c.globalAlpha = 1 - u; for (let i = -2; i <= 2; i++) { const ox = nx / L * i * 9, oy = ny / L * i * 9 - 22; brushP(qPts(x0 + ox, y0 + oy, (x0 + x1) / 2 + ox, (y0 + y1) / 2 + oy, x1 + ox, y1 + oy, 6), W_LEAF(3.2 - Math.abs(i) * .7), 'rgba(27,21,17,.5)'); } c.globalAlpha = 1; }, 1); }
  // 飞过去的东西：0 一颗光，1 一根羽，2 绕着飞的火
  function fxShot(x0, y0, x1, y1, c0, c1, d = .24, kind = 0, delay = 0) { const D = d + delay, at = k => [lerp(x0, x1, k) + (kind === 2 ? Math.sin(k * TAU) * 22 : 0), lerp(y0, y1, k) - Math.sin(k * Math.PI) * 16]; fx(D, u => { const k = (u * D - delay) / d; if (k <= 0) return; const [x, y] = at(k), [xp, yp] = at(Math.max(0, k - .28)), [xm, ym] = at(Math.max(0, k - .14)); glow(x, y, 17, rgba(c0, .8)); brushP(qPts(xp, yp, xm, ym, x, y, 6), W_TAPER(.6, kind === 1 ? 10 : 6.5), c0); brushP(qPts(xm, ym, x, y, x, y, 4), W_TAPER(.4, 3.2), c1); if (kind !== 1) { c.fillStyle = c1; c.beginPath(); c.arc(x, y, 3.6, 0, TAU); c.fill(); } }); }

  // 天黑下来：一层夜色、几点星
  function fxNight(d) { fx(d, u => { const al = u < .22 ? u / .22 : u > .84 ? (1 - u) / .16 : 1, r = rng(7); c.fillStyle = `rgba(6,10,26,${.34 * al})`; c.fillRect(-10, -10, W + 20, H + 20); c.fillStyle = `rgba(240,226,170,${al})`; for (let i = 0; i < 44; i++) { c.beginPath(); c.arc(r() * W, r() * H * .75, .5 + r() * 1.1, 0, TAU); c.fill(); } }, 1); }
  // 一只巨眼睁开
  function fxEye(x, y, s, d = 1) { fx(d, u => { const op = u < .35 ? ease(u / .35) : u > .8 ? 1 - (u - .8) / .2 : 1, w = 124 * s, h = 46 * s * op; if (h < 1) return; const lid = () => { c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x, y - h * 2, x + w, y); c.quadraticCurveTo(x, y + h * 2, x - w, y); }; c.save(); c.globalAlpha = Math.min(1, op * 1.4); glow(x, y, 170 * s, 'rgba(240,120,50,.55)'); c.fillStyle = '#fff3d0'; lid(); c.fill(); c.save(); lid(); c.clip(); c.fillStyle = rgrad(x, y, 4, 46 * s, [[0, '#ffe08a'], [.6, '#e8902a'], [1, '#a82414']]); c.beginPath(); c.arc(x, y, 46 * s, 0, TAU); c.fill(); c.fillStyle = '#140806'; c.beginPath(); c.ellipse(x, y, 9 * s, 42 * s, 0, 0, TAU); c.fill(); c.restore(); c.strokeStyle = '#7c2014'; c.lineWidth = 4.5 * s; lid(); c.stroke(); c.strokeStyle = H3.jinL; c.lineWidth = 1.2; lid(); c.stroke(); c.restore(); }); }
  // 一口气吹过去
  function fxBreath(x0, y0, x1, y1, c0, c1, d = .52) { const sd = Math.random() * 999 | 0; fx(d, u => { const k = Math.min(1, u * 2.2), xe = lerp(x0, x1, k), ye = lerp(y0, y1, k), r = rng(sd); c.globalAlpha = u < .6 ? 1 : 1 - (u - .6) / .4; brushP(qPts(x0, y0, (x0 + xe) / 2 + 8, (y0 + ye) / 2, xe, ye, 12), W_TAPER(6, 46), rgba(c0, .55)); brushP(qPts(x0, y0, (x0 + xe) / 2 + 4, (y0 + ye) / 2, xe, ye, 12), W_TAPER(3, 22), c1); for (let i = 0; i < 12; i++) { const q = r() * k; c.fillStyle = '#fff'; c.beginPath(); c.arc(lerp(x0, x1, q) + (r() - .5) * 34 * q, lerp(y0, y1, q) + (r() - .5) * 12, 1.4 + r() * 2, 0, TAU); c.fill(); } c.globalAlpha = 1; }); }

  /* ---------- 每只每招怎么演：a 出手的，ts 目标。函数返回的那一刻，后面的伤害数字开始跳 ---------- */
  const CH = {
    xuangui: [ // 旋龟：伸颈一啄；人立长鸣、龟甲罩身；玄水起阵、全队披甲
      async (a, ts) => { const t = ts[0]; await go(a, 'charge', .6, near(a, [t.x, t.y]), .4); fxHit(bx(t), by(t), '#2f86a6', 1.1); fxRing(bx(t), by(t), 'rgba(168,220,236,.95)'); },
      async a => { fxCircle(a.x, a.y, 1.2, H3.jinL); await go(a, 'rear', .76, null, .6); shake = .2; fxSound(a.x, a.y - 30, fwd(a), H3.jinL, 5, 180); fxShell(a.x, by(a), 1.25 * a.sc); },
      async (a, ts) => { fxDim(1.15); fxCircle(a.x, a.y, 1.6, '#4b9fbd', 1.15); await go(a, 'cast', .95, null, .7, 16); fxFlash('#a8dcec'); for (const t of ts) { fxShell(bx(t), by(t), 1.1 * t.sc); fxPillar(t.x, t.y, '#4b9fbd', .8, .62); } }],
    luwu: [ // 陆吾：扑上去三道金爪；旋身九尾横扫；人立一吼，昆仑从天上压下来
      async (a, ts) => { const t = ts[0]; await go(a, 'leap', .7, near(a, [t.x, t.y]), .5, 64); shake = .1; fxClaw(bx(t), by(t), ang(a, t) + 1.2, H3.jinL, 3, 58, 7.5); fxHit(bx(t), by(t), '#c9a24b', .9); },
      async (a, ts) => { await go(a, 'spin', .82, near(a, cen(ts), 64), .36); shake = .16; fxSweep(ts[0].y, ts[0].sc, ['#d9a94a', '#f4dc94', '#8a5a2a'], 9, a.x <= W / 2 ? 1 : -1); await sleep(140); },
      async (a, ts) => { fxDim(1.5); fxCircle(a.x, a.y, 1.8, H3.jinL, 1.5); await go(a, 'rear', 1, null, .5); fxSound(a.x, a.y - 40, fwd(a), H3.jinL, 6, 260); fxMountain(ts[0].u.side); await sleep(350); { const c0 = cen(ts); fxShock(c0[0], c0[1] + 6, 'rgba(244,220,148,.95)', 3, 175); for (const t of ts) fxSpikes(bx(t), by(t), '#c9a24b', 8, 40); } }],
    zheng: [ // 狰：低头猛撞；旋身五条赤尾横扫；人立砸地，一道裂缝贯过去
      async (a, ts) => { const t = ts[0], p = near(a, [t.x, t.y]); fxSpeed(a.x, a.y, p[0], p[1]); await go(a, 'charge', .56, p, .4); shake = .1; fxHit(bx(t), by(t), '#d9502f', 1.2); },
      async (a, ts) => { await go(a, 'spin', .78, near(a, cen(ts), 64), .36); shake = .14; fxSweep(ts[0].y, ts[0].sc, ['#d9502f', '#f09a5c', '#7c2014'], 5, a.x <= W / 2 ? 1 : -1); await sleep(120); },
      async (a, ts) => { fxDim(1.1); await go(a, 'rear', .84, null, .6); shake = .34; const f = ts[ts.length - 1], d = a.u.side ? 1 : -1; fxFissure(a.x, a.y + d * 24, f.x, f.y + d * 34, '#de5d3e'); fxHit(a.x, a.y, INKC, 1.5); await sleep(200); for (const t of ts) fxHit(bx(t), t.y, '#9a8668', 1.3); }],
    qiongqi: [ // 穷奇：冲上去一口；人立抖身，蝟毛成片射出去；高高扑起，一张巨口咬下来
      async (a, ts) => { const t = ts[0], p = near(a, [t.x, t.y]); fxSpeed(a.x, a.y, p[0], p[1]); await go(a, 'charge', .6, p, .4); fxJaws(bx(t), by(t), .62 * t.sc); await sleep(130); shake = .1; },
      async (a, ts) => { await go(a, 'rear', .74, null, .6); for (let i = 0; i < 14; i++) { const t = ts[i % ts.length]; fxShot(a.x + (i - 7) * 4, by(a) - 20, t.x + (Math.random() - .5) * 50, by(t) + (Math.random() - .5) * 24, '#3a2c28', '#efe2c4', .17, 1, i * .018); } await sleep(230); shake = .14; fxRing(a.x, by(a), 'rgba(239,226,196,.9)', 46); },
      async a => { fxDim(2.4); fxFlash('#7c2014', .3); let n = 0; hitFx = d => { const p = near(a, [d.x, d.y], 30), w = n ? 300 : 460; a.mo = { t: 0, d: n ? .6 : .92, f: M.leap(p[0] - a.x, p[1] - a.y, n ? 70 : 120) }; n++; setTimeout(() => { fxJaws(bx(d), by(d), 1.45 * d.sc); }, (w - 235) / spd); setTimeout(() => { fxHit(bx(d), by(d), '#d23a22', 2); fxSpikes(bx(d), by(d), '#d23a22', 14, 66); }, w / spd); return w; }; }],
    gudiao: [ // 蛊雕：拔高了斜着扎向后排；悬在半空一声婴啼；从天上扑下来双爪交错
      async (a, ts) => { const t = ts[0]; await go(a, 'dive', .8, near(a, [t.x, t.y], 30), .5); shake = .1; fxClaw(bx(t), by(t), ang(a, t) + .9, '#d9a94a', 2, 46, 7); fxHit(bx(t), by(t), INKC, .9); },
      async (a, ts) => { fxCircle(a.x, a.y, 1.1, '#b08ad0'); await go(a, 'cast', .84, null, .7, 46); shake = .16; fxSound(a.x, a.y - 76, fwd(a), '#b08ad0', 6, 280); await sleep(160); },
      async (a, ts) => { const t = ts[0]; fxDim(1.1); await go(a, 'dive', 1, near(a, [t.x, t.y], 24), .5); shake = .3; fxClaw(bx(t), by(t), .8, '#d9a94a', 3, 70, 9); fxClaw(bx(t), by(t), -.8 + Math.PI, '#d9a94a', 3, 70, 9); fxHit(bx(t), by(t), '#7c2014', 1.7); }],
    bifang: [ // 毕方：抖翅甩出一根火羽；单足一点，火沿着一列烧过去；振翅腾空，火羽漫天落下
      async (a, ts) => { const t = ts[0]; await go(a, 'hop', .5, null, .4); fxShot(a.x, by(a) - 10, bx(t), by(t), '#de5d3e', '#f8d27a', .22, 1); await sleep(220); fxFlame(t.x, t.y, .6 * t.sc, '#de5d3e', '#f2b25a'); },
      async (a, ts) => { fxCircle(a.x, a.y, 1.1, '#de5d3e'); await go(a, 'cast', .8, null, .7, 14); const f = ts[ts.length - 1]; fxShot(a.x, a.y - 8, f.x, f.y - 8, '#de5d3e', '#f8d27a', .3, 0); ts.forEach((t, i) => fxFlame(t.x, t.y, 1.15 * t.sc, '#de5d3e', '#f2b25a', .1 + i * .12)); await sleep(240); shake = .16; },
      async (a, ts) => { const sd = ts[0].u.side; fxDim(1.5); fxCircle(a.x, a.y, 1.7, '#de5d3e', 1.4); await go(a, 'cast', 1.05, null, .7, 34); fxFlash('#de5d3e', .3); fxRain(sd, '#de5d3e', '#f8d27a', 22); await sleep(400); shake = .36; ts.forEach((t, i) => fxFlame(t.x, t.y, .8 * t.sc, '#de5d3e', '#f2b25a', i * .04)); }],
    jiuwei: [ // 九尾狐：尾尖一甩，三团狐火绕着飞过去；媚眼一抛，粉色云气缠上去；九尾轮番抽过全场
      async (a, ts) => { const t = ts[0]; await go(a, 'hop', .5, null, .36); for (let i = 0; i < 3; i++) fxShot(a.x - 14, by(a) - 20, bx(t), by(t), '#f09a5c', '#fff3d0', .26, 2, i * .07); await sleep(330); fxFlame(t.x, t.y, .5 * t.sc, '#f09a5c', '#fff3d0'); },
      async (a, ts) => { const t = ts[0]; fxCircle(a.x, a.y, 1.2, '#e58ab0'); await go(a, 'cast', .8, null, .7, 12); fxShot(a.x, by(a), bx(t), by(t), '#e58ab0', '#fff0f6', .3, 2); await sleep(300); fxVortex(bx(t), by(t), 40, ['#e58ab0', '#f6c0d6', '#d06a9a'], .8); },
      async a => { fxDim(1.6); fxCircle(a.x, a.y, 1.8, '#f09a5c', 1.5); fxFlash('#f09a5c', .3); await go(a, 'spin', 1.3, null, .3); shake = .3; hitFx = d => fxLash(a.x - 10, by(a) - 10, bx(d), by(d), '#de5d3e', '#fff3d0'); }],
    fenghuang: [ // 凤皇：一根金羽射出去；自歌自舞，五彩的羽毛落在一排队友身上；展开一对大翼，火光里重生
      async (a, ts) => { const t = ts[0]; await go(a, 'hop', .5, null, .4); fxShot(a.x, by(a) - 10, bx(t), by(t), '#efd58c', '#fff6da', .22, 1); await sleep(220); fxHit(bx(t), by(t), '#c9a24b', .9); },
      async (a, ts) => { fxCircle(a.x, a.y, 1.2, H3.jinL); await go(a, 'hop', .84, null, .6); for (const t of ts) { fxFeathers(t.x, t.y - 16, FIVE, 7); fxRing(bx(t), by(t), 'rgba(127,224,168,.9)'); } await sleep(200); },
      async a => { fxDim(1.7); fxFlash('#f8d27a', .34); fxCircle(a.x, a.y, 1.9, H3.jinL, 1.6); fxWings(a.x, a.y - 12, 1.05, PHX, 1.5); await go(a, 'cast', 1.25, null, .62, 44); fxBurst(a.x, a.y - 30, 120, 'rgba(248,210,122,.7)', .55); fxSpikes(a.x, a.y - 30, '#f6c452', 16, 84, .45); for (const v of V) if (!v.u.side === !a.u.side && !v.dead) { fxPillar(v.x, v.y, '#f2b25a', .9, .8); fxFeathers(v.x, v.y - 16, ['#e4492b', '#f6c452', '#fff3d0'], 5); } }],
    dijiang: [ // 帝江：踩着拍子唱一声；转着圈舞，彩带绕身、队友脚下起风；浑沌一开，五色云气把对面卷进去
      async (a, ts) => { const t = ts[0]; await go(a, 'hop', .56, null, .45); fxSound(a.x, by(a), ang(a, t), '#f8d27a', 4, Math.hypot(t.x - a.x, t.y - a.y)); await sleep(180); fxHit(bx(t), by(t), '#e4492b', .9); },
      async (a, ts) => { fxCircle(a.x, a.y, 1.4, '#de5d3e', 1); await go(a, 'spin', .95, null, .4); fxVortex(a.x, by(a) + 10, 64, FIVE, .85); for (const t of ts) fxPillar(t.x, t.y, '#de5d3e', .7, .6); await sleep(200); },
      async (a, ts) => { const sd = ts[0].u.side; fxDim(1.6); fxCircle(a.x, a.y, 1.9, '#f8d27a', 1.5); await go(a, 'cast', 1.1, null, .62, 38); { const c0 = cen(ts); fxVortex(c0[0], c0[1] - 20, 165, FIVE.concat(['#1b1511']), 1.15); await sleep(380); fxShock(c0[0], c0[1] - 14, 'rgba(248,210,122,.9)', 4, 185, .8); ts.forEach((t, i) => fxSpikes(bx(t), by(t), FIVE[i % 5], 8, 38)); } }],
  };
  Object.assign(CH, {
    zhulong: [ // 烛龙：一口寒气贯穿一列；呼一口热风，对面全场起火；闭眼天黑，一只巨眼睁开，天亮，全场重伤
      async (a, ts) => { const f = ts[ts.length - 1]; await go(a, 'cast', .7, null, .6, 10); fxBreath(a.x + (a.u.side ? -18 : 18), by(a) - 30 * a.sc, f.x, by(f), '#a8dcec', '#f4fbff'); await sleep(210); for (const t of ts) fxHit(bx(t), by(t), '#4b9fbd', 1.1); },
      async (a, ts) => { const sd = ts[0].u.side, d = a.x <= W / 2 ? 1 : -1; fxCircle(a.x, a.y, 1.4, '#de5d3e', 1); await go(a, 'cast', .9, null, .7, 20); for (const row of [0, 1]) { const [, y, s] = pos(sd, row, 1); fxSweep(y, s, ['#de5d3e', '#f8d27a', '#f09a5c'], 4, d); } await sleep(260); shake = .2; ts.forEach((t, i) => fxFlame(t.x, t.y, .7 * t.sc, '#de5d3e', '#f2b25a', i * .03)); },
      async (a, ts) => { const sd = ts[0].u.side; fxNight(2.2); fxCircle(a.x, a.y, 2, '#de5d3e', 1.9); await go(a, 'cast', 1.6, null, .5, 50); { const c0 = cen(ts), ey = c0[1] - 30; fxEye(c0[0], ey, 1, 1.25); await sleep(500); fxSpikes(c0[0], ey, '#f8d27a', 18, 96, .45); for (const t of ts) { fxBeam(c0[0], ey, bx(t), by(t), '#f8d27a', .5, 15); fxHit(bx(t), by(t), '#f8d27a', 1.7); } } }],
    // 敌人里排过的几段，其余用默认的
    gonggong: [
      async (a, ts) => { const t = ts[0], p = near(a, [t.x, t.y], 60); fxSpeed(a.x, a.y, p[0], p[1]); await go(a, 'charge', .7, p, .4); shake = .2; fxHit(bx(t), by(t), '#3f93b4', 1.6); },
      async (a, ts) => { await go(a, 'rear', .8, null, .6); shake = .2; fxSweep(ts[0].y, ts[0].sc, ['#3f93b4', '#a8dcec', '#1f6480'], 7, a.x <= W / 2 ? 1 : -1); await sleep(160); },
      async (a, ts) => { fxDim(1.6); fxCircle(a.x, a.y, 2.2, '#4b9fbd', 1.5); await go(a, 'rear', 1.1, null, .5); fxMountain(ts[0].u.side); await sleep(350); shake = .5; fxFlash('#a8dcec', .35); }],
    fei: [null,
      async (a, ts) => { fxCircle(a.x, a.y, 1.1, '#7a9a3a'); await go(a, 'cast', .8, null, .7, 8); fxSweep(ts[0].y, ts[0].sc, ['#7a9a3a', '#b9d47a', '#4a6a2a'], 5, a.x <= W / 2 ? 1 : -1); await sleep(160); },
      async (a, ts) => { const sd = ts[0].u.side; fxDim(1.4); fxCircle(a.x, a.y, 1.6, '#7a9a3a', 1.3); await go(a, 'cast', 1, null, .65, 16); fxVortex(W / 2, H * (sd ? .4 : .76), 160, ['#7a9a3a', '#b9d47a', '#4a6a2a', '#1b1511'], 1.1); await sleep(350); shake = .3; }],
    paoxiao: [
      async (a, ts) => { const t = ts[0]; await go(a, 'charge', .62, near(a, [t.x, t.y]), .4); fxJaws(bx(t), by(t), .6 * t.sc); await sleep(130); shake = .1; }, null,
      async (a, ts) => { const p = cen(ts); fxDim(1.2); await go(a, 'leap', .9, near(a, p, 40), .5, 90); fxJaws(p[0], p[1] - 30, 2.2, '#2a1410'); await sleep(240); shake = .4; }],
    jiufeng: [null, null,
      async (a, ts) => { const sd = ts[0].u.side; fxDim(1.4); fxCircle(a.x, a.y, 1.6, '#de5d3e', 1.3); await go(a, 'cast', 1, null, .7, 30); fxFlash('#de5d3e', .3); fxRain(sd, '#de5d3e', '#f8d27a', 20); await sleep(400); shake = .3; }],
  });
  /* ---------- 后补九只的特效和招式 ---------- */
  // 之字形窜过去：一道折线残影
  function fxZig(x0, y0, x1, y1, col) { const nx = -(y1 - y0), ny = x1 - x0, L = Math.hypot(nx, ny) || 1, p = [[x0, y0]]; for (let i = 1; i < 5; i++) p.push([lerp(x0, x1, i / 5) + nx / L * (i % 2 ? 26 : -26), lerp(y0, y1, i / 5) + ny / L * (i % 2 ? 26 : -26)]); p.push([x1, y1]);
    fx(.36, u => { const n = Math.max(2, Math.ceil(Math.min(1, u * 2.6) * 5) + 1); c.globalAlpha = 1 - u; c.strokeStyle = col; c.lineWidth = 7 * (1 - u) + 1; c.lineJoin = 'round'; c.lineCap = 'round'; c.beginPath(); c.moveTo(p[0][0], p[0][1]); for (let i = 1; i < n; i++) c.lineTo(p[i][0], p[i][1]); c.stroke(); c.globalAlpha = 1; }); }
  // 一块石头抛过去：一道高弧，转着，落地一蓬土。h=0 就是直着掉下来
  function fxRock(x0, y0, x1, y1, s = 1, delay = 0, h = 90) { const d = .42, D = d + delay + .26, sd = Math.random() * 999 | 0; fx(D, u => { const k = (u * D - delay) / d; if (k <= 0) return;
    if (k < 1) { const kk = h ? k : k * k, x = lerp(x0, x1, kk), y = lerp(y0, y1, kk) - Math.sin(k * Math.PI) * h; c.save(); c.translate(x, y); c.rotate(k * 9); c.fillStyle = 'rgba(30,24,20,.5)'; c.beginPath(); c.arc(1, 1.5, 9.5 * s, 0, TAU); c.fill(); c.fillStyle = rgrad(-3 * s, -3 * s, 1, 11 * s, [[0, '#b8b0a2'], [.6, '#7c766c'], [1, '#4a453f']]); c.beginPath(); c.moveTo(-9 * s, 1); c.bezierCurveTo(-10 * s, -7 * s, -2 * s, -10 * s, 4 * s, -8.5 * s); c.bezierCurveTo(10 * s, -6 * s, 10 * s, 4 * s, 5 * s, 8 * s); c.bezierCurveTo(-1 * s, 10 * s, -8 * s, 7 * s, -9 * s, 1); c.fill(); c.restore(); }
    else { const q = Math.min(1, (k - 1) * d / .26), r = rng(sd); c.globalAlpha = 1 - q; for (let i = 0; i < 8; i++) { const an = -Math.PI * r(), l = (14 + r() * 26) * s * q; c.fillStyle = i % 2 ? '#8c6f44' : '#5a4a3a'; c.beginPath(); c.arc(x1 + Math.cos(an) * l, y1 + Math.sin(an) * l * .8, Math.max(.4, (3.4 - q * 2) * s), 0, TAU); c.fill(); } c.strokeStyle = 'rgba(140,111,68,.8)'; c.lineWidth = 3 * (1 - q) + .2; c.beginPath(); c.ellipse(x1, y1 + 8, (16 + 30 * q) * s, (4 + 8 * q) * s, 0, 0, TAU); c.stroke(); c.globalAlpha = 1; } }); }
  // 土墙：从地里拱起来一道，立一会儿，散掉。我方的立在身前（画在脚下那层），敌方的立在身前（盖在上面）
  function fxWall(x, y, s = 1, d = .9, side = 0, delay = 0) { const D = d + delay, yy = side ? y + 14 * s : y - 20 * s; fx(D, u => { const q = (u * D - delay) / d; if (q <= 0) return; const k = q < .25 ? ease(q / .25) : 1, al = q > .7 ? 1 - (q - .7) / .3 : 1, h = 40 * s * k, w = 66 * s, b = yy + 8; c.globalAlpha = al;
    c.fillStyle = lgrad(0, b - h, 0, b, [[0, '#b89060'], [.6, '#7a5a38'], [1, '#4a3420']]); c.beginPath(); c.moveTo(x - w / 2, b); c.lineTo(x - w / 2 + 5, b - h * .86); c.quadraticCurveTo(x - w * .2, b - h * 1.08, x, b - h); c.quadraticCurveTo(x + w * .24, b - h * 1.1, x + w / 2 - 4, b - h * .82); c.lineTo(x + w / 2, b); c.closePath(); c.fill(); c.strokeStyle = H3.jinL; c.lineWidth = 1.4; c.stroke();
    c.strokeStyle = 'rgba(40,26,14,.5)'; c.lineWidth = 1; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(x - w / 2 + 4, b - h * i / 4.4); c.lineTo(x + w / 2 - 4, b - h * i / 4.4 - 2); c.stroke(); } c.globalAlpha = 1; }, !side); }
  // 一轮弯月升起来，过一会儿被吞掉
  function fxMoon(x, y, s = 1, d = 1.2) { fx(d, u => { const k = ease(Math.min(1, u / .3)), al = u > .7 ? Math.max(0, 1 - (u - .7) / .08) : 1; if (al <= 0) return; c.globalAlpha = al; const my = y - 66 * s * k; glow(x, my, 56 * s, 'rgba(250,220,130,.5)'); c.save(); c.translate(x, my); c.rotate(-.5); c.fillStyle = '#f8e6a8'; c.beginPath(); c.arc(0, 0, 20 * s, .6, TAU - .6); c.arc(8 * s, 0, 15.4 * s, TAU - .92, .92, true); c.closePath(); c.fill(); c.restore(); c.globalAlpha = 1; }); }
  // 大水：几道浪从一边漫过对面半场
  function fxFlood(side, dirx, d = 1.1) { const y0 = side ? H * .24 : H * .6, y1 = side ? H * .54 : H * .9; fx(d, u => { const k = ease(Math.min(1, u / .6)), al = u > .7 ? 1 - (u - .7) / .3 : 1; c.globalAlpha = al * .85;
    for (let i = 0; i < 5; i++) { const y = lerp(y0, y1, (i + .5) / 5), kk = Math.max(.02, Math.min(1, k * 1.15 - i * .03)), xe = dirx > 0 ? -40 + (W + 80) * kk : W + 40 - (W + 80) * kk, xs = dirx > 0 ? -40 : W + 40, p = []; for (let j = 0; j <= 20; j++) { const x = lerp(xs, xe, j / 20); p.push([x, y + Math.sin(x * .045 + u * 14 + i * 1.7) * 7]); }
      brushP(p, v => 4 + 15 * Math.pow(v, 1.5), i % 2 ? '#4b9fbd' : '#2f86a6'); brushP(p, v => 1 + 4 * Math.pow(v, 2), 'rgba(244,251,255,.85)'); yunqi(xe - dirx * 4, y - 5, 9, dirx > 0 ? -1.2 : 2, dirx, 'rgba(244,251,255,.9)', 2.2, 1.2); } c.globalAlpha = 1; }); }
  // 歌谣：脚下一圈圈荡开，光点往上飘
  function fxSong(x, y, col, n = 6) { const sd = Math.random() * 999 | 0; fx(.9, u => { const r = rng(sd); for (let i = 0; i < 3; i++) { const k = u * 1.3 - i * .18; if (k <= 0 || k >= 1) continue; c.globalAlpha = 1 - k; c.strokeStyle = col; c.lineWidth = 2.4 * (1 - k) + .6; c.beginPath(); c.ellipse(x, y, 18 + 44 * k, (18 + 44 * k) * .36, 0, 0, TAU); c.stroke(); }
    for (let i = 0; i < n; i++) { const st = r() * .4, k = (u - st) / .55, ox = (r() - .5) * 60, wob = Math.sin(k * 7 + i) * 6; if (k <= 0 || k >= 1) continue; c.globalAlpha = k < .7 ? 1 : 1 - (k - .7) / .3; const px = x + ox + wob, py = y - 10 - 64 * k; glow(px, py, 8, col); c.fillStyle = '#fff'; c.beginPath(); c.arc(px, py, 1.6, 0, TAU); c.fill(); } c.globalAlpha = 1; }); }
  // 比翼：一青一赤两片翼在头顶合拢
  function fxPair(x, y, s = 1, d = .8, delay = 0) { const D = d + delay; fx(D, u => { const q = (u * D - delay) / d; if (q <= 0) return; const k = ease(Math.min(1, q / .45)), al = q > .7 ? 1 - (q - .7) / .3 : Math.min(1, q / .1); c.globalAlpha = al;
    for (const [sx, c0, c1] of [[-1, '#1f6a6a', '#4fb0a0'], [1, '#c0351f', '#e86a48']]) { c.save(); c.translate(x, y); c.scale(sx * s, s); for (let i = 5; i >= 0; i--) { const an = -Math.PI / 2 + .12 + (1 - k) * 1.2 + i * .2 * (.35 + .65 * k), L = 48 - i * 4, ex = Math.cos(an) * L + 3, ey = Math.sin(an) * L; brushP(qPts(3, 0, ex * .5 + 8, ey * .5, ex, ey, 8), W_PLUME(9.5), lgrad(0, 0, ex, ey, [[0, c0], [.7, c1], [1, '#f8f3e8']])); } c.restore(); } c.globalAlpha = 1; }); }
  // 巨石：一块大石头从天上砸到对面半场正中
  function fxBoulder(side) { const cx = W / 2, yb = side ? H * .4 : H * .76, R = 62; fx(1, u => { const k = u < .4 ? Math.pow(u / .4, 2) : 1, y = yb - (1 - k) * H * .7, al = u < .7 ? 1 : 1 - (u - .7) / .3; c.globalAlpha = al * .5; c.fillStyle = 'rgba(20,14,10,.5)'; c.beginPath(); c.ellipse(cx, yb + 30, R * (.4 + .6 * k), 12 * (.4 + .6 * k), 0, 0, TAU); c.fill(); c.globalAlpha = al; c.save(); c.translate(cx, y - 20); c.rotate(k * .7 - .7);
    c.fillStyle = rgrad(-18, -20, 6, R * 1.2, [[0, '#c4bcae'], [.55, '#7c766c'], [1, '#3e3a35']]); c.beginPath(); c.moveTo(-R, 6); c.bezierCurveTo(-R * 1.05, -R * .7, -R * .3, -R * 1.05, R * .3, -R * .9); c.bezierCurveTo(R * 1.05, -R * .7, R * 1.1, R * .3, R * .6, R * .78); c.bezierCurveTo(R * .1, R * 1.02, -R * .8, R * .8, -R, 6); c.fill(); c.strokeStyle = H3.jinL; c.lineWidth = 1.5; c.stroke();
    c.strokeStyle = 'rgba(30,26,22,.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-R * .5, -R * .5); c.lineTo(-R * .1, -R * .1); c.lineTo(-R * .3, R * .4); c.moveTo(R * .2, -R * .7); c.lineTo(R * .4, -R * .1); c.lineTo(R * .7, R * .1); c.stroke(); c.restore();
    if (u > .4 && u < .8) { const q = (u - .4) / .4; c.strokeStyle = `rgba(200,170,120,${1 - q})`; c.lineWidth = 6 * (1 - q) + 1; c.beginPath(); c.ellipse(cx, yb + 28, 60 + 170 * q, 12 + 36 * q, 0, 0, TAU); c.stroke(); } c.globalAlpha = 1; }); }
  const toC = (a, ts) => ts.length ? Math.atan2(cen(ts)[1] - a.y, cen(ts)[0] - a.x) || 0 : fwd(a), dirX = a => a.x <= W / 2 ? 1 : -1;
  Object.assign(CH, {
    xingxing: [ // 狌狌：之字形窜到后排一爪；贴上去左右连抓；伏地疾走，几道残影里一记扑杀
      async (a, ts) => { const t = ts[0], p = near(a, [t.x, t.y], 40); fxZig(a.x, a.y - 20, p[0], p[1] - 20, 'rgba(60,48,40,.7)'); await go(a, 'dive', .6, p, .5); fxClaw(bx(t), by(t), ang(a, t) + 1.2, '#efe6d3', 3, 44, 5.5); },
      async (a, ts) => { const t = ts[0], p = near(a, [t.x, t.y], 40); fxZig(a.x, a.y - 20, p[0], p[1] - 20, 'rgba(60,48,40,.7)'); await go(a, 'leap', .9, p, .5, 36); let n = 0; hitFx = d => { fxClaw(bx(d), by(d), ang(a, d) + (n++ % 2 ? -1.2 : 1.2), '#d8c8ff', 3, 50, 6); return 130; }; },
      async (a, ts) => { const t = ts[0], p = near(a, [t.x, t.y], 34); fxDim(1.1); for (let i = 0; i < 3; i++) fxZig(a.x + (i - 1) * 16, a.y - 20, p[0], p[1] - 20, `rgba(216,200,255,${.8 - i * .2})`); await go(a, 'dive', .76, p, .5); shake = .24; fxClaw(bx(t), by(t), ang(a, t) + 1.1, '#f4dc94', 4, 72, 8); fxClaw(bx(t), by(t), ang(a, t) - 1.1, '#f4dc94', 4, 72, 8); fxHit(bx(t), by(t), '#d8c8ff', 1.5); }],
    lushu: [ // 鹿蜀：冲过去一蹄；昂首唱一段，歌声荡过一排队友；人立长鸣，光点落满全队
      async (a, ts) => { const t = ts[0]; await go(a, 'charge', .58, near(a, [t.x, t.y]), .4); fxHit(bx(t), by(t), '#d9a94a', 1); fxRing(bx(t), by(t), 'rgba(244,220,148,.9)', 22); },
      async (a, ts) => { fxCircle(a.x, a.y, 1.2, '#7fe0a8'); await go(a, 'hop', .84, null, .5); fxSound(a.x, by(a) - 20, toC(a, ts), '#7fe0a8', 4, 140); for (const t of ts) fxSong(t.x, t.y - 6, '#7fe0a8', 5); await sleep(180); },
      async (a, ts) => { fxDim(1.3); fxCircle(a.x, a.y, 1.8, '#7fe0a8', 1.3); await go(a, 'rear', 1, null, .5); fxFlash('#bff0d4', .3); fxSound(a.x, by(a) - 30, -Math.PI / 2, '#bff0d4', 6, 260); for (const t of ts) { fxSong(t.x, t.y - 6, '#bff0d4', 7); fxPillar(t.x, t.y, '#63b59b', .8, .7); } await sleep(260); }],
    guanguan: [ // 灌灌：飞过去一啄；鼓胸一声「呵」，正撞在一个敌人脸上；振翅连呵，一排都被震住
      async (a, ts) => { const t = ts[0]; await go(a, 'dive', .62, near(a, [t.x, t.y], 34), .5); fxHit(bx(t), by(t), '#5f8799', .9); },
      async (a, ts) => { const t = ts[0]; fxCircle(a.x, a.y, 1.1, '#63b59b'); await go(a, 'cast', .7, null, .6, 10); fxSound(a.x, by(a), ang(a, t), '#b4ccd6', 5, Math.hypot(t.x - a.x, t.y - a.y) + 20); await sleep(200); shake = .12; fxRing(bx(t), by(t), 'rgba(244,240,220,.95)', 34); fxHit(bx(t), by(t), '#b4ccd6', 1.1); },
      async (a, ts) => { fxDim(1.2); fxCircle(a.x, a.y, 1.6, '#63b59b', 1.2); await go(a, 'cast', .95, null, .6, 26); for (const t of ts) fxSound(a.x, by(a) - 20, ang(a, t), '#f8f3e8', 5, Math.hypot(t.x - a.x, t.y - a.y) + 30); await sleep(220); shake = .2; fxSweep(ts[0].y, ts[0].sc, ['#b4ccd6', '#f8f3e8', '#5f8799'], 4, dirX(a)); for (const t of ts) fxRing(bx(t), by(t), 'rgba(244,240,220,.95)', 30); }],
    lili: [ // 狸力：低头一拱，带起一蓬土；拱出一道土墙挡在身前；一声吠，全队面前都立起土墙
      async (a, ts) => { const t = ts[0]; await go(a, 'charge', .62, near(a, [t.x, t.y]), .4); shake = .1; fxHit(bx(t), by(t), '#8c6f44', 1.2); fxHit(bx(t), t.y, '#5a4a3a', .9); },
      async a => { await go(a, 'rear', .7, null, .6); shake = .16; fxWall(a.x, a.y, 1.15 * a.sc, 1, a.u.side); fxHit(a.x, a.y, '#8c6f44', 1.2); fxShell(a.x, by(a), 1.1 * a.sc); },
      async (a, ts) => { fxDim(1.2); fxCircle(a.x, a.y, 1.7, '#c9a24b', 1.2); await go(a, 'rear', .9, null, .6); shake = .3; fxSound(a.x, by(a), fwd(a), '#c9a24b', 5, 200); ts.forEach((t, i) => fxWall(t.x, t.y, t.sc, 1.1, t.u.side, i * .05)); await sleep(240); for (const t of ts) fxShell(bx(t), by(t), t.sc); }],
    jufu: [ // 举父：抡圆了投一块石头（手顺了再补一块）；连投三块；举起一块巨石砸到对面正中
      async (a, ts) => { const t = ts[0]; await go(a, 'hop', .5, null, .4); fxRock(a.x, by(a) - 24, bx(t), t.y - 8, .8, 0, 80); await sleep(400); let n = 0; hitFx = d => { if (n++) { fxRock(a.x, by(a) - 24, bx(d), d.y - 8, .7, 0, 60); return 400; } }; },
      async a => { await go(a, 'hop', .7, null, .3); let n = 0; hitFx = d => { fxRock(a.x, by(a) - 24, bx(d), d.y - 8, .75, 0, 70 + (n++ % 2) * 30); return 400; }; },
      async (a, ts) => { const sd = ts[0].u.side; fxDim(1.5); fxCircle(a.x, a.y, 1.7, '#c9a24b', 1.3); await go(a, 'rear', 1, null, .55); fxBoulder(sd); await sleep(400); shake = .5; fxFlash('#c9b08a', .3); for (const t of ts) fxHit(bx(t), t.y, '#8c6f44', 1.3); }],
    manman: [ // 蛮蛮：并着飞过去一啄；比翼绕一圈，一青一赤两片翼在队友头上合拢；相得乃飞，红绿两道光把全队连起来
      async (a, ts) => { const t = ts[0]; await go(a, 'dive', .62, near(a, [t.x, t.y], 34), .5); fxHit(bx(t), by(t), '#c0351f', .8); fxHit(bx(t), by(t), '#1f6a6a', .8); },
      async (a, ts) => { fxCircle(a.x, a.y, 1.2, '#4fb0a0'); await go(a, 'spin', .9, null, .4); ts.forEach((t, i) => fxPair(t.x, by(t) - 14, .8 * t.sc, .8, i * .05)); await sleep(240); for (const t of ts) fxRing(bx(t), by(t), 'rgba(232,106,72,.9)'); },
      async (a, ts) => { fxDim(1.3); fxCircle(a.x, a.y, 1.8, '#e86a48', 1.3); await go(a, 'cast', 1, null, .6, 40); fxFlash('#f8f3e8', .25); fxPair(a.x, by(a) - 40, 1.7, 1.1); for (const t of ts) { fxLink(a.x, by(a), bx(t), by(t)); fxPillar(t.x, t.y, t.u.id % 2 ? '#4fb0a0' : '#e86a48', .8, .7); } await sleep(260); }],
    tiangou: [ // 天狗：扑上去一口；一声「榴榴」，声浪横扫一排；月亮升起来，跃起一口吞下，再咬在敌人身上
      async (a, ts) => { const t = ts[0]; await go(a, 'leap', .66, near(a, [t.x, t.y]), .5, 50); fxJaws(bx(t), by(t), .56 * t.sc, '#2c282a'); await sleep(120); shake = .1; },
      async (a, ts) => { await go(a, 'rear', .74, null, .6); shake = .16; fxSound(a.x, by(a), toC(a, ts), '#f8f3e8', 6, 220); fxSweep(ts[0].y, ts[0].sc, ['#dcd2c0', '#fcf7ee', '#5a5355'], 5, dirX(a)); await sleep(150); },
      async (a, ts) => { const t = ts[0], p = near(a, [t.x, t.y], 30); fxNight(1.8); fxMoon(t.x, by(t) - 10, 1.1, 1.3); await sleep(420); await go(a, 'leap', 1, p, .5, 120); fxJaws(t.x, by(t) - 10 - 72, 1.3, '#1c181a'); await sleep(200); fxFlash('#f8e6a8', .3); shake = .45; fxJaws(bx(t), by(t), .9 * t.sc, '#2c282a'); fxHit(bx(t), by(t), '#f8e6a8', 1.7); await sleep(120); }],
    jingwei: [ // 精卫：衔一粒石子丢下去；衔来木石，顺着一列砸过去；木石如雨，填到海平
      async (a, ts) => { const t = ts[0]; await go(a, 'hop', .5, null, .4); fxRock(a.x, by(a) - 20, bx(t), t.y - 8, .55, 0, 60); await sleep(400); },
      async (a, ts) => { fxCircle(a.x, a.y, 1.1, '#6a7cb0'); await go(a, 'cast', .8, null, .6, 30); ts.forEach((t, i) => fxRock(a.x, by(a) - 50, bx(t), t.y - 8, .8, i * .12, 70)); await sleep(420 + ts.length * 60); shake = .14; },
      async (a, ts) => { const sd = ts[0].u.side, r = rng(5); fxDim(1.6); fxCircle(a.x, a.y, 1.7, '#6a7cb0', 1.4); await go(a, 'cast', 1.05, null, .6, 44); for (let i = 0; i < 16; i++) { const t = ts[i % ts.length], ox = (r() - .5) * 60; fxRock(t.x + ox + 30, t.y - 320, t.x + ox, t.y - 6 + (r() - .5) * 20, .5 + r() * .5, i * .045, 0); } await sleep(560); shake = .36; fxFlood(sd, dirX(a), .8); await sleep(200); }],
    huashe: [ // 化蛇：吐一支水箭；一声叱呼，大水冲过一排；见则大水，几道浪漫过整个对面
      async (a, ts) => { const t = ts[0]; await go(a, 'hop', .5, null, .4); fxShot(a.x, by(a) - 10, bx(t), by(t), '#4b9fbd', '#f4fbff', .22, 1); await sleep(220); fxRing(bx(t), by(t), 'rgba(168,220,236,.95)'); },
      async (a, ts) => { fxCircle(a.x, a.y, 1.2, '#4b9fbd'); await go(a, 'cast', .8, null, .7, 12); fxSound(a.x, by(a), toC(a, ts), '#a8dcec', 4, 160); fxSweep(ts[0].y, ts[0].sc, ['#3f93b4', '#a8dcec', '#1f6480'], 7, dirX(a)); await sleep(200); shake = .16; },
      async (a, ts) => { const sd = ts[0].u.side; fxDim(1.6); fxCircle(a.x, a.y, 1.9, '#4b9fbd', 1.5); await go(a, 'cast', 1.1, null, .55, 30); fxFlash('#a8dcec', .3); fxFlood(sd, dirX(a), 1.2); await sleep(480); shake = .34; for (const t of ts) fxRing(bx(t), by(t), 'rgba(168,220,236,.95)', 36); }],
  });
  /* ---------- 应龙、夔 ---------- */
  // 一道雷从天上劈下来
  function fxBolt(x, y, s = 1, delay = 0, col = '#f4fbff') { const D = .34 + delay, sd = Math.random() * 999 | 0; fx(D, u => { const q = (u * D - delay) / .34; if (q <= 0) return; const r = rng(sd), x0 = x + (r() - .5) * 70, p = [[x0, y - 320]]; for (let i = 1; i < 8; i++) p.push([lerp(x0, x, i / 8) + (r() - .5) * 34, lerp(y - 320, y, i / 8)]); p.push([x, y]);
    c.globalAlpha = q < .3 ? 1 : 1 - (q - .3) / .7; c.lineJoin = 'round'; c.lineCap = 'round'; c.beginPath(); c.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) c.lineTo(p[i][0], p[i][1]); c.strokeStyle = 'rgba(150,185,255,.7)'; c.lineWidth = 9 * s; c.stroke(); c.strokeStyle = col; c.lineWidth = 3 * s; c.stroke(); glow(x, y, 42 * s, 'rgba(205,225,255,.85)'); c.globalAlpha = 1; }); }
  // 乌云压在对面半场上头，下雨
  // 鸩：一根紫绿的毒羽飘落到卡片上、身边泛一小团紫光（鸩毒烧的时候也是这个，不冒别的）；落羽是一根根毒羽飞过去；鸩酒是对面那一半罩一层紫绿的毒雾，过一会儿散掉
  function fxDu(v) { const x = bx(v), y = by(v), sd = Math.random() * 6; fx(.55, u => { const k = ease(u); c.globalAlpha = u < .8 ? 1 : (1 - u) / .2; glow(x, y + 6, 18 * (.6 + .5 * k), 'rgba(150,90,210,.32)'); c.save(); c.translate(x + Math.sin(u * 6 + sd) * 6, y - 30 + k * 26); c.rotate(.5 + Math.sin(u * 5 + sd) * .5); c.fillStyle = lgrad(0, -8, 0, 8, [[0, '#2a8a6c'], [.5, '#8a4ab0'], [1, '#f2fff0']]); c.beginPath(); c.ellipse(0, 0, 2.4, 8, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(18,10,38,.7)'; c.lineWidth = .8; c.beginPath(); c.moveTo(0, -8); c.lineTo(0, 9); c.stroke(); c.restore(); c.globalAlpha = 1; }); }
  function fxFeather(x0, y0, x1, y1, d = .32) { fx(d, u => { const k = ease(u), x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k - Math.sin(k * Math.PI) * 18; c.globalAlpha = u > .85 ? (1 - u) / .15 : 1; c.save(); c.translate(x, y); c.rotate(Math.atan2(y1 - y0, x1 - x0) + Math.PI / 2); c.fillStyle = lgrad(0, -9, 0, 9, [[0, '#2a8a6c'], [.6, '#8a4ab0'], [1, '#f2fff0']]); c.beginPath(); c.ellipse(0, 0, 2.6, 9, 0, 0, TAU); c.fill(); c.restore(); c.globalAlpha = 1; }); }
  function fxMiasma(side, d = 1.4) { const y0 = side ? H * .18 : H * .54, sd = Math.random() * 99; fx(d, u => { const al = u < .18 ? u / .18 : u > .7 ? (1 - u) / .3 : 1; c.globalAlpha = al * .85; c.fillStyle = lgrad(0, y0, 0, y0 + H * .3, [[0, 'rgba(60,30,90,0)'], [.35, 'rgba(70,40,110,.38)'], [.7, 'rgba(40,110,90,.3)'], [1, 'rgba(40,110,90,0)']]); c.fillRect(-10, y0, W + 20, H * .3); for (let i = 0; i < 7; i++) glow(20 + i * 56 + Math.sin(u * 2 + i + sd) * 10, y0 + H * (.08 + (i % 3) * .07), 34, i % 2 ? 'rgba(150,90,210,.35)' : 'rgba(60,170,130,.3)'); c.globalAlpha = 1; }); }
  function fxStorm(side, d = 1.5) { const y0 = side ? H * .2 : H * .56; fx(d, u => { const al = u < .15 ? u / .15 : u > .8 ? (1 - u) / .2 : 1; c.globalAlpha = al; c.fillStyle = lgrad(0, y0 - 10, 0, y0 + 70, [[0, 'rgba(20,30,46,.9)'], [1, 'rgba(20,30,46,0)']]); c.fillRect(-10, y0 - 10, W + 20, 80); for (let i = 0; i < 6; i++) yunduo(30 + i * 64 + Math.sin(u * 3 + i) * 8, y0 + 8 + (i % 2) * 10, 1.5, 'rgba(190,210,230,.85)', i + 3); c.globalAlpha = 1; }); fxRain(side, '#4b9fbd', '#f4fbff', 26); }
  Object.assign(CH, {
    yinglong: [ // 应龙：一道水柱贯穿一列；龙尾划地成江，冲过一排；乌云压顶大雨倾盆，带冰的应声碎开
      async (a, ts) => { const f = ts[ts.length - 1]; await go(a, 'cast', .7, null, .6, 12); fxBreath(a.x + (a.u.side ? -18 : 18), by(a) - 30 * a.sc, f.x, by(f), '#4b9fbd', '#f4fbff'); await sleep(210); for (const t of ts) { fxHit(bx(t), by(t), '#4b9fbd', 1.1); fxRing(bx(t), by(t), 'rgba(168,220,236,.95)'); } },
      async (a, ts) => { fxCircle(a.x, a.y, 1.3, '#4b9fbd', 1); await go(a, 'spin', .9, null, .4); shake = .16; fxSweep(ts[0].y, ts[0].sc, ['#2f86a6', '#a8dcec', '#f4fbff'], 9, dirX(a)); await sleep(180); for (const t of ts) fxRing(bx(t), by(t), 'rgba(244,251,255,.95)', 30); },
      async (a, ts) => { const sd = ts[0].u.side, seen = {}; fxDim(2); fxCircle(a.x, a.y, 2, '#4b9fbd', 1.8); await go(a, 'cast', 1.3, null, .5, 46); fxStorm(sd, 1.6); await sleep(520); fxFlash('#a8dcec', .35); shake = .45; hitFx = d => { if (seen[d.u.id]) { fxHit(bx(d), by(d), '#f4fbff', 1.5); fxRing(bx(d), by(d), 'rgba(244,251,255,.95)', 40); } seen[d.u.id] = 1; }; }],
    jinwu: [ // 金乌：飞过去啄一下；把小日头分给每个队友；十个太阳从天上一个个砸下来
      async (a, ts) => { const t = ts[0]; await go(a, 'dive', .64, near(a, [t.x, t.y], 30), .5); fxHit(bx(t), by(t), '#f09a3c', 1.1); fxRing(bx(t), by(t), 'rgba(248,212,104,.95)', 34); },
      async a => { fxCircle(a.x, a.y, 1.5, '#f8d468', 1.1); await go(a, 'cast', .9, null, .6, 30); for (const v of V) if (!v.dead && !v.u.side === !a.u.side && v !== a) fxSun(a.x, by(a) - 20, v.x, by(v) - 30, .34); await sleep(330); for (const v of V) if (!v.dead && !v.u.side === !a.u.side && v !== a) fxRing(v.x, by(v) - 30, 'rgba(248,212,104,.95)', 22); },
      async (a, ts) => { const sd = ts[0].u.side, c0 = cen(ts), top = Math.min(...ts.map(t => by(t))) - 86; fxDim(2.2); fxCircle(a.x, a.y, 1.9, '#f8d468', 1.8); fxGather(a.x, a.y - 30, '#f8d468', .5); await go(a, 'cast', 1.1, null, .6, 44); let n = 0; hitFx = d => { const i = n++, x0 = c0[0] + (i - 4.5) * 26; fxSun(x0, top, bx(d), by(d), .2); setTimeout(() => { fxBurst(bx(d), by(d), 46, 'rgba(250,190,90,.8)'); fxSpikes(bx(d), by(d), '#f09a3c', 8, 34, .26); }, 190 / spd); return 150; }; }],
    leishou: [ // 雷兽：一道雷劈下去；擂肚子上的鼓，一圈圈震开；雷泽翻起来，乌云压在对面头上，雷一道道劈遍全场
      async (a, ts) => { const t = ts[0]; fxCircle(a.x, a.y, 1, '#b0a0f0', .8); await go(a, 'cast', .6, null, .6, 10); fxBolt(bx(t), by(t), 1, 0); await sleep(150); fxHit(bx(t), by(t), '#d8d0ff', 1.1); },
      async a => { await go(a, 'cast', .7, null, .6, 16); fxShock(a.x, by(a), 'rgba(200,184,255,.85)', 3, 70, .6); fxRing(a.x, by(a), 'rgba(232,200,96,.95)', 40); await sleep(260); },
      async (a, ts) => { const sd = ts[0].u.side; fxDim(1.8); fxCircle(a.x, a.y, 1.9, '#9a88e8', 1.6); await go(a, 'cast', 1, null, .55, 36); fxShock(a.x, by(a), 'rgba(200,184,255,.8)', 3, 90, .7); fxStorm(sd, 1.5); await sleep(380); ts.forEach((t, i) => fxBolt(bx(t), by(t), 1.15, i * .07)); await sleep(240); }],
    kui: [ // 夔：一足跃起踏下去；落地一声雷，一排都被震晕；风雨大作，雷一道道劈遍全场
      async (a, ts) => { const t = ts[0]; await go(a, 'leap', .7, near(a, [t.x, t.y], 40), .5, 80); shake = .16; fxRing(bx(t), t.y, 'rgba(200,225,255,.95)', 44); fxHit(bx(t), by(t), '#bcd4ff', 1.3); },
      async (a, ts) => { fxCircle(a.x, a.y, 1.3, '#bcd4ff', 1); await go(a, 'leap', .8, null, .5, 60); shake = .3; fxSound(a.x, by(a), toC(a, ts), '#f4fbff', 6, 240); ts.forEach((t, i) => fxBolt(bx(t), t.y - 6, .9, i * .06)); await sleep(240); },
      async (a, ts) => { const sd = ts[0].u.side; fxNight(2); fxCircle(a.x, a.y, 2, '#bcd4ff', 1.8); await go(a, 'rear', 1.2, null, .5); fxStorm(sd, 1.4); fxShock(a.x, a.y, 'rgba(188,212,255,.95)', 3, 150); ts.forEach((t, i) => { fxBolt(bx(t), t.y - 6, 1.2, .15 + i * .09); setTimeout(() => { fxBurst(bx(t), t.y - 14, 60, 'rgba(238,246,255,.8)'); fxSpikes(bx(t), t.y - 10, '#bcd4ff', 8, 34); }, (450 + i * 90) / spd); }); await sleep(540 + ts.length * 60); }],
  });
  Object.assign(CH, {
    zhen: [ // 鸩：长颈一探，红嘴啄下去、毒羽飘落；振翅抖落一排毒羽飞过去；双翼张开、对面罩上一层紫绿的毒雾，每只身上落一根毒羽
      async (a, ts) => { const t = ts[0]; await go(a, 'dive', .6, near(a, [t.x, t.y], 32), .5); fxHit(bx(t), by(t), '#b070e0', 1.1); },
      async (a, ts) => { fxCircle(a.x, a.y, 1.2, '#2a8a6c', 1); await go(a, 'cast', .8, null, .55, 22); for (const t of ts) for (let i = 0; i < 3; i++) setTimeout(() => fxFeather(a.x + (i - 1) * 10, by(a) - 20, bx(t) + (i - 1) * 8, by(t)), i * 60 / spd); await sleep(330); for (const t of ts) fxRing(bx(t), by(t), 'rgba(176,112,224,.9)', 26); },
      async (a, ts) => { const sd = ts[0].u.side; fxDim(1.7); fxWings(a.x, a.y - 12, .85, [[0, '#120a26'], [.45, '#46287a'], [.8, '#2a8a6c'], [1, '#f2fff0']], 1.2); fxCircle(a.x, a.y, 1.8, '#8a4ab0', 1.6); await go(a, 'cast', 1, null, .55, 34); fxMiasma(sd, 1.5); await sleep(340); hitFx = d => { fxDu(d); }; }],
  });
  /* ---------- 第二批八只 ---------- */
  Object.assign(CH, {
    yingzhao: [ // 英招：振翅掠到后排，蹄子踏下去；贴着后排横掠一道金光；绕场一圈，扑杀最弱的，倒了再扑下一个
      async (a, ts) => { const t = ts[0], p = near(a, [t.x, t.y], 34); fxSpeed(a.x, a.y, p[0], p[1]); await go(a, 'dive', .62, p, .5); shake = .12; fxRing(bx(t), t.y, 'rgba(244,220,148,.95)', 36); fxHit(bx(t), by(t), '#d9a94a', 1.2); },
      async (a, ts) => { fxCircle(a.x, a.y, 1.2, H3.jinL); await go(a, 'dive', .8, near(a, cen(ts), 60), .5); shake = .16; fxSweep(ts[0].y, ts[0].sc, ['#d9a94a', '#fff3d0', '#96601c'], 6, dirX(a)); await sleep(130); },
      async (a, ts) => { const t = ts[0], p = near(a, [t.x, t.y], 30); let n = 0; fxDim(1.3); fxWings(a.x, a.y - 12, .8, [[0, '#6a4416'], [.5, '#dca03c'], [1, '#fff3d0']], 1); for (let i = 0; i < 3; i++) fxZig(a.x + (i - 1) * 18, a.y - 20, p[0], p[1] - 20, `rgba(244,220,148,${.85 - i * .2})`); await go(a, 'dive', .8, p, .5); shake = .3; fxClaw(bx(t), by(t), ang(a, t) + 1.1, '#f4dc94', 3, 70, 8); fxHit(bx(t), by(t), '#fff3d0', 1.6); hitFx = d => { if (n++) { fxZig(bx(t), by(t), bx(d), by(d), 'rgba(244,220,148,.9)'); fxClaw(bx(d), by(d), 1, '#f4dc94', 3, 60, 7); return 220; } }; }],
    zhuyan: [ // 朱厌：冲上去一拳；抡圆了长臂横扫一排；捶胸大吼，红光震过全场
      async (a, ts) => { const t = ts[0]; await go(a, 'charge', .58, near(a, [t.x, t.y]), .4); shake = .12; fxHit(bx(t), by(t), '#c8281a', 1.3); },
      async (a, ts) => { await go(a, 'spin', .8, near(a, cen(ts), 60), .36); shake = .16; fxSweep(ts[0].y, ts[0].sc, ['#c8281a', '#f08a3a', '#3e2c26'], 5, dirX(a)); await sleep(120); },
      async (a, ts) => { fxDim(1.4); fxCircle(a.x, a.y, 1.8, '#c8281a', 1.3); await go(a, 'rear', 1, null, .5); fxSound(a.x, by(a), fwd(a), '#f08a3a', 7, 300); fxFlash('#c8281a', .3); shake = .4; await sleep(200); for (const t of ts) fxHit(bx(t), by(t), '#c8281a', 1.3); for (const v of V) if (!v.dead && !v.u.side === !a.u.side) fxPillar(v.x, v.y, '#f08a3a', .7, .6); }],
    fuzhu: [ // 夫诸：低头一顶，角上带水；蹄下涌出一道水，顺着一列漫过去；大水漫过对面半场
      async (a, ts) => { const t = ts[0]; await go(a, 'charge', .58, near(a, [t.x, t.y]), .4); fxHit(bx(t), by(t), '#4b9fbd', 1); fxRing(bx(t), by(t), 'rgba(168,220,236,.95)', 26); },
      async (a, ts) => { const f = ts[ts.length - 1]; fxCircle(a.x, a.y, 1.2, '#4b9fbd'); await go(a, 'rear', .74, null, .6); fxBreath(a.x, a.y - 6, f.x, f.y - 6, '#4b9fbd', '#f4fbff'); await sleep(200); for (const t of ts) fxRing(bx(t), t.y, 'rgba(168,220,236,.95)', 30); },
      async (a, ts) => { const sd = ts[0].u.side; fxDim(1.4); fxCircle(a.x, a.y, 1.8, '#4b9fbd', 1.3); await go(a, 'rear', 1, null, .55); fxFlash('#a8dcec', .25); fxFlood(sd, dirX(a), 1.1); await sleep(440); shake = .3; }],
    wenyao: [ // 文鳐鱼：飞过去啄一口；夜里绕着全队飞一圈，留下一层光；跃起来一声鸾鸣，金光落满全队
      async (a, ts) => { const t = ts[0]; await go(a, 'dive', .62, near(a, [t.x, t.y], 34), .5); fxHit(bx(t), by(t), '#7ac0c8', .9); },
      async (a, ts) => { fxNight(1.1); fxCircle(a.x, a.y, 1.2, '#cfe8ee'); await go(a, 'spin', .9, null, .4); for (const t of ts) { fxShell(bx(t), by(t), t.sc); fxRing(bx(t), by(t), 'rgba(207,232,238,.95)'); } await sleep(200); },
      async (a, ts) => { fxDim(1.3); fxCircle(a.x, a.y, 1.8, H3.jinL, 1.3); await go(a, 'cast', 1, null, .6, 40); fxFlash('#f4dc94', .25); fxSound(a.x, by(a) - 30, -Math.PI / 2, '#f4dc94', 6, 260); for (const t of ts) { fxSong(t.x, t.y - 6, '#f4dc94', 7); fxPillar(t.x, t.y, '#e8b430', .8, .7); } await sleep(260); }],
    dangkang: [ // 当康：一牙挑上去；叫一声自己的名字，身前拱起土墙；穗子洒满全队
      async (a, ts) => { const t = ts[0]; await go(a, 'charge', .62, near(a, [t.x, t.y]), .4); shake = .1; fxHit(bx(t), by(t), '#e8b430', 1.2); },
      async a => { await go(a, 'rear', .7, null, .6); shake = .16; fxSound(a.x, by(a), fwd(a), '#f8dc8c', 4, 150); fxWall(a.x, a.y, 1.15 * a.sc, 1, a.u.side); fxShell(a.x, by(a), 1.1 * a.sc); },
      async (a, ts) => { fxDim(1.2); fxCircle(a.x, a.y, 1.7, '#e8b430', 1.2); await go(a, 'hop', .9, null, .6); fxFlash('#f8dc8c', .25); for (const t of ts) { fxFeathers(t.x, t.y - 16, ['#e8b430', '#f8dc6c', '#a87a1c'], 7); fxShell(bx(t), by(t), t.sc); } await sleep(240); }],
    baiyuan: [ // 白猿：一荡到后排抓一把；攀到头顶砸下来；几道白影里伸手一摘
      async (a, ts) => { const t = ts[0], p = near(a, [t.x, t.y], 40); fxZig(a.x, a.y - 20, p[0], p[1] - 20, 'rgba(250,246,236,.8)'); await go(a, 'dive', .6, p, .5); fxClaw(bx(t), by(t), ang(a, t) + 1.2, '#fbf5e9', 3, 44, 5.5); },
      async (a, ts) => { const t = ts[0]; await go(a, 'leap', .8, near(a, [t.x, t.y], 30), .5, 96); shake = .16; fxRing(bx(t), t.y, 'rgba(250,246,236,.95)', 36); fxHit(bx(t), by(t), '#b4aa9a', 1.3); },
      async (a, ts) => { const t = ts[0], p = near(a, [t.x, t.y], 34); fxDim(1); for (let i = 0; i < 3; i++) fxZig(a.x + (i - 1) * 16, a.y - 20, p[0], p[1] - 20, `rgba(250,246,236,${.85 - i * .2})`); await go(a, 'dive', .74, p, .5); shake = .22; fxClaw(bx(t), by(t), ang(a, t) + 1.1, '#fbf5e9', 4, 66, 7.5); fxClaw(bx(t), by(t), ang(a, t) - 1.1, '#fbf5e9', 4, 66, 7.5); }],
    conglong: [ // 葱聋：低头一顶；赤鬣竖起来；一路横冲过去
      async (a, ts) => { const t = ts[0]; await go(a, 'charge', .6, near(a, [t.x, t.y]), .4); shake = .1; fxHit(bx(t), by(t), '#d8402a', 1.1); },
      async a => { await go(a, 'rear', .7, null, .6); fxRing(a.x, by(a), 'rgba(216,64,42,.95)', 40); fxShell(a.x, by(a), 1.05 * a.sc); for (let i = 0; i < 5; i++) fxSlash(a.x - 20 + i * 10, by(a) - 16, -1.57 + (i - 2) * .25, 'rgba(240,138,58,.95)'); },
      async (a, ts) => { const p = near(a, cen(ts), 60); fxDim(1); fxSpeed(a.x, a.y, p[0], p[1]); await go(a, 'charge', .8, p, .4); shake = .22; fxSweep(ts[0].y, ts[0].sc, ['#d8402a', '#f4efe2', '#f08a3a'], 5, dirX(a)); await sleep(120); }],
    changyou: [ // 长右：一声长吟，水箭射出去；水漫过一排；四只耳朵一抖，大水漫过对面
      async (a, ts) => { const t = ts[0]; await go(a, 'hop', .5, null, .4); fxSound(a.x, by(a), ang(a, t), '#a8dcec', 3, 90); fxShot(a.x, by(a) - 10, bx(t), by(t), '#4b9fbd', '#f4fbff', .22, 1); await sleep(220); fxRing(bx(t), by(t), 'rgba(168,220,236,.95)'); },
      async (a, ts) => { fxCircle(a.x, a.y, 1.2, '#4b9fbd'); await go(a, 'cast', .8, null, .7, 12); fxSweep(ts[0].y, ts[0].sc, ['#3f93b4', '#a8dcec', '#1f6480'], 6, dirX(a)); await sleep(200); shake = .14; },
      async (a, ts) => { const sd = ts[0].u.side; fxDim(1.4); fxCircle(a.x, a.y, 1.8, '#4b9fbd', 1.3); await go(a, 'cast', 1, null, .55, 26); fxSound(a.x, by(a) - 20, fwd(a), '#a8dcec', 6, 260); fxFlood(sd, dirX(a), 1); await sleep(420); shake = .26; }],
  });
  /* ---------- 第三批八只 ---------- */
  Object.assign(CH, {
    zhurong: [ // 祝融：鬃上甩出一团火；火贴着地燎过一排；离火从天上落满对面
      async (a, ts) => { const t = ts[0]; await go(a, 'hop', .5, null, .4); fxShot(a.x, by(a) - 14, bx(t), by(t), '#de5d3e', '#fff0c0', .22, 1); await sleep(220); fxFlame(t.x, t.y, .7 * t.sc, '#de5d3e', '#f2b25a'); },
      async (a, ts) => { fxCircle(a.x, a.y, 1.3, '#de5d3e'); await go(a, 'cast', .8, null, .7, 14); fxSweep(ts[0].y, ts[0].sc, ['#de5d3e', '#f8d27a', '#7c1a0e'], 6, dirX(a)); await sleep(180); shake = .16; ts.forEach((t, i) => fxFlame(t.x, t.y, .9 * t.sc, '#de5d3e', '#f2b25a', i * .05)); },
      async (a, ts) => { const sd = ts[0].u.side; fxDim(1.6); fxCircle(a.x, a.y, 1.9, '#de5d3e', 1.5); await go(a, 'cast', 1.1, null, .65, 36); fxFlash('#f4a43c', .35); fxRain(sd, '#de5d3e', '#fff0c0', 26); await sleep(400); shake = .4; ts.forEach((t, i) => fxFlame(t.x, t.y, 1 * t.sc, '#de5d3e', '#f2b25a', i * .04)); }],
    rushou: [ // 蓐收：跃起一钺劈下；钺尖一指，一道金气顺着一列裂过去；横着一钺，白光斩过一排
      async (a, ts) => { const t = ts[0]; await go(a, 'leap', .68, near(a, [t.x, t.y]), .5, 60); shake = .14; fxClaw(bx(t), by(t), ang(a, t) + 1.57, '#f4f0e4', 1, 70, 11); fxHit(bx(t), by(t), '#c9a24b', 1.2); },
      async (a, ts) => { const f = ts[ts.length - 1], d = a.u.side ? 1 : -1; fxCircle(a.x, a.y, 1.2, H3.jinL); await go(a, 'rear', .76, null, .6); shake = .2; fxFissure(a.x, a.y + d * 24, f.x, f.y + d * 30, '#f4dc94'); await sleep(200); for (const t of ts) fxHit(bx(t), by(t), '#f4f0e4', 1.2); },
      async (a, ts) => { fxDim(1.3); fxCircle(a.x, a.y, 1.9, '#f4f0e4', 1.3); await go(a, 'spin', 1, near(a, cen(ts), 70), .36); fxFlash('#f4f0e4', .3); shake = .4; fxSweep(ts[0].y, ts[0].sc, ['#f4f0e4', '#c9a24b', '#ffffff'], 10, dirX(a)); await sleep(160); for (const t of ts) fxClaw(bx(t), by(t), 0, '#ffffff', 1, 80, 10); }],
    zouwu: [ // 驺吾：一阵风似的扑上去；长尾甩成一道五色的弧；绕场一圈再扑下来，全队脚下起风
      async (a, ts) => { const t = ts[0], p = near(a, [t.x, t.y]); fxSpeed(a.x, a.y, p[0], p[1]); await go(a, 'charge', .5, p, .4); shake = .1; fxHit(bx(t), by(t), '#f8d468', 1.2); },
      async (a, ts) => { await go(a, 'spin', .8, near(a, cen(ts), 64), .36); shake = .16; fxSweep(ts[0].y, ts[0].sc, FIVE, 8, dirX(a)); await sleep(130); },
      async (a, ts) => { const t = ts[0], p = near(a, [t.x, t.y], 30); fxDim(1.3); for (let i = 0; i < 4; i++) fxZig(a.x + (i - 1.5) * 14, a.y - 20, p[0], p[1] - 20, rgba(FIVE[i], .8)); await go(a, 'dive', .8, p, .5); shake = .34; fxClaw(bx(t), by(t), ang(a, t) + 1.1, '#f8d468', 4, 76, 8.5); fxHit(bx(t), by(t), '#ffffff', 1.6); for (const v of V) if (!v.dead && !v.u.side === !a.u.side) fxRing(v.x, v.y, 'rgba(63,154,120,.9)', 30); }],
    mengji: [ // 孟极：雪地里窜出来一爪；伏下身子，一阵雪扫过后排；从背后扑杀
      async (a, ts) => { const t = ts[0], p = near(a, [t.x, t.y], 40); fxZig(a.x, a.y - 20, p[0], p[1] - 20, 'rgba(226,236,240,.8)'); await go(a, 'dive', .6, p, .5); fxClaw(bx(t), by(t), ang(a, t) + 1.2, '#ffffff', 3, 46, 6); },
      async (a, ts) => { fxCircle(a.x, a.y, 1.1, '#a8dcec'); await go(a, 'cast', .76, null, .65, 6); fxSweep(ts[0].y, ts[0].sc, ['#ffffff', '#a8dcec', '#98a4ac'], 6, dirX(a)); await sleep(180); for (const t of ts) fxRing(bx(t), by(t), 'rgba(244,251,255,.95)', 28); },
      async (a, ts) => { const t = ts[0], p = near(a, [t.x, t.y], 34); fxDim(1); fxZig(a.x, a.y - 20, p[0], p[1] - 20, 'rgba(244,251,255,.9)'); await go(a, 'dive', .74, p, .5); shake = .24; fxClaw(bx(t), by(t), ang(a, t) + 1.1, '#ffffff', 4, 68, 8); fxClaw(bx(t), by(t), ang(a, t) - 1.1, '#a8dcec', 4, 68, 8); fxRing(bx(t), by(t), 'rgba(168,220,236,.95)', 40); }],
    jiao: [ // 狡：绕到后排咬一口；低头牛角一顶；追着最弱的一路咬过去
      async (a, ts) => { const t = ts[0]; await go(a, 'dive', .6, near(a, [t.x, t.y], 36), .5); fxJaws(bx(t), by(t), .5 * t.sc, '#6a4418'); await sleep(110); },
      async (a, ts) => { const t = ts[0], p = near(a, [t.x, t.y]); fxSpeed(a.x, a.y, p[0], p[1]); await go(a, 'charge', .6, p, .4); shake = .16; fxHit(bx(t), by(t), '#efe2c4', 1.4); fxRing(bx(t), by(t), 'rgba(239,226,196,.95)', 34); },
      async (a, ts) => { const t = ts[0], p = near(a, [t.x, t.y], 34); fxDim(1); fxZig(a.x, a.y - 20, p[0], p[1] - 20, 'rgba(232,192,120,.9)'); await go(a, 'dive', .74, p, .5); shake = .22; fxJaws(bx(t), by(t), .8 * t.sc, '#6a4418'); await sleep(120); fxHit(bx(t), by(t), '#e8c078', 1.4); }],
    xibian: [ // 溪边：扑上去一口；冲着一排狂吠；咬住了甩
      async (a, ts) => { const t = ts[0]; await go(a, 'leap', .62, near(a, [t.x, t.y]), .5, 40); fxJaws(bx(t), by(t), .5 * t.sc, '#3a2a20'); await sleep(110); },
      async (a, ts) => { await go(a, 'rear', .7, null, .6); shake = .12; fxSound(a.x, by(a), toC(a, ts), '#e8d8c0', 5, 200); for (const t of ts) fxRing(bx(t), by(t), 'rgba(232,216,192,.9)', 26); await sleep(140); },
      async (a, ts) => { const t = ts[0]; fxDim(.9); await go(a, 'leap', .8, near(a, [t.x, t.y], 30), .5, 70); shake = .24; fxJaws(bx(t), by(t), .85 * t.sc, '#3a2a20'); await sleep(130); fxHit(bx(t), by(t), '#c8281a', 1.4); }],
    bo: [ // 驳：独角直刺；一声如鼓，震过一排；盯上最凶的那个，扑上去一口
      async (a, ts) => { const t = ts[0], p = near(a, [t.x, t.y]); fxSpeed(a.x, a.y, p[0], p[1]); await go(a, 'charge', .56, p, .4); shake = .12; fxHit(bx(t), by(t), '#ecbc4c', 1.3); },
      async (a, ts) => { await go(a, 'rear', .76, null, .6); shake = .24; fxSound(a.x, by(a), toC(a, ts), '#ffffff', 6, 240); fxRing(a.x, a.y, 'rgba(255,255,255,.9)', 60); await sleep(140); for (const t of ts) fxHit(bx(t), by(t), '#e8e6e0', 1.1); },
      async (a, ts) => { const t = ts[0]; fxDim(1.2); fxLink(a.x, by(a), bx(t), by(t)); await sleep(160); await go(a, 'leap', .9, near(a, [t.x, t.y], 30), .5, 100); shake = .36; fxFlash('#ffffff', .25); fxJaws(bx(t), by(t), 1.1 * t.sc, '#1c1816'); await sleep(150); fxHit(bx(t), by(t), '#c8281a', 1.7); }],
    shuima: [ // 水马：踏着水冲上去；顺着一列奔过去，身后一道水；人立一声长呼，水漫一排
      async (a, ts) => { const t = ts[0]; await go(a, 'charge', .56, near(a, [t.x, t.y]), .4); fxHit(bx(t), by(t), '#4b9fbd', 1.1); fxRing(bx(t), t.y, 'rgba(168,220,236,.95)', 30); },
      async (a, ts) => { const f = ts[ts.length - 1], p = near(a, [ts[0].x, ts[0].y]); fxBreath(a.x, a.y - 6, f.x, f.y - 6, '#4b9fbd', '#f4fbff'); await go(a, 'charge', .7, p, .4); shake = .14; for (const t of ts) fxHit(bx(t), by(t), '#4b9fbd', 1); },
      async (a, ts) => { fxDim(1.1); fxCircle(a.x, a.y, 1.6, '#4b9fbd', 1.1); await go(a, 'rear', .9, null, .55); fxSound(a.x, by(a), toC(a, ts), '#a8dcec', 5, 220); fxSweep(ts[0].y, ts[0].sc, ['#3f93b4', '#a8dcec', '#1f6480'], 7, dirX(a)); await sleep(200); shake = .2; }],
  });
  /* ---------- 第四批八只 ---------- */
  Object.assign(CH, {
    yuqiang: [ // 禺强：一口寒风贯穿一列；风雪横扫一排；天黑下来，北海的风雪压满对面
      async (a, ts) => { const f = ts[ts.length - 1]; await go(a, 'cast', .7, null, .6, 14); fxBreath(a.x, by(a) - 20, f.x, by(f), '#a8dcec', '#f4fbff'); await sleep(200); for (const t of ts) fxRing(bx(t), by(t), 'rgba(244,251,255,.95)', 28); },
      async (a, ts) => { fxCircle(a.x, a.y, 1.3, '#a8dcec'); await go(a, 'cast', .8, null, .7, 20); fxSweep(ts[0].y, ts[0].sc, ['#f4fbff', '#a8dcec', '#3c5c80'], 9, dirX(a)); await sleep(190); shake = .18; },
      async (a, ts) => { const sd = ts[0].u.side; fxNight(1.9); fxCircle(a.x, a.y, 1.9, '#a8dcec', 1.6); await go(a, 'cast', 1.2, null, .55, 44); fxStorm(sd, 1.3); for (const row of [0, 1]) { const [, y, s] = pos(sd, row, 1); fxSweep(y, s, ['#f4fbff', '#a8dcec', '#3c5c80'], 6, dirX(a)); } await sleep(440); shake = .4; fxFlash('#f4fbff', .3); }],
    goumang: [ // 句芒：甩出一根藤；藤蔓从地里钻出来缠住最凶的；春风一过，全队脚下发绿
      async (a, ts) => { const t = ts[0]; await go(a, 'hop', .5, null, .4); fxLash(a.x, by(a), bx(t), by(t), '#4c9a5c', '#c8ecb0'); await sleep(160); fxHit(bx(t), by(t), '#4c9a5c', 1); },
      async (a, ts) => { const t = ts[0]; fxCircle(a.x, a.y, 1.2, '#7cc070'); await go(a, 'cast', .8, null, .65, 16); fxVortex(bx(t), by(t), 44, ['#4c9a5c', '#a8dc9c', '#1c4a30'], .8); fxFissure(a.x, a.y - 10, t.x, t.y, '#4c9a5c'); await sleep(260); shake = .14; },
      async (a, ts) => { fxDim(1.3); fxCircle(a.x, a.y, 1.9, '#7cc070', 1.3); await go(a, 'cast', 1, null, .6, 36); fxFlash('#c8ecb0', .25); for (const t of ts) { fxSong(t.x, t.y - 6, '#a8dc9c', 7); fxPillar(t.x, t.y, '#4c9a5c', .8, .7); } await sleep(260); }],
    luanniao: [ // 鸾鸟：一根彩羽射出去；绕着飞一圈，五色羽毛落在全队身上；展开双翼，全队罩上一层光
      async (a, ts) => { const t = ts[0]; await go(a, 'hop', .5, null, .4); fxShot(a.x, by(a) - 10, bx(t), by(t), '#9cd4e8', '#fff6da', .22, 1); await sleep(220); fxHit(bx(t), by(t), '#3c8cb8', .9); },
      async (a, ts) => { fxCircle(a.x, a.y, 1.3, '#9cd4e8'); await go(a, 'spin', .9, null, .4); for (const t of ts) { fxFeathers(t.x, t.y - 16, ['#3c8cb8', '#2f9a92', '#f8d468', '#e8552f', '#9a6ac8'], 6); fxRing(bx(t), by(t), 'rgba(248,212,104,.9)'); } await sleep(220); },
      async (a, ts) => { fxDim(1.6); fxFlash('#9cd4e8', .3); fxCircle(a.x, a.y, 1.9, H3.jinL, 1.5); fxWings(a.x, a.y - 12, 1, [[0, '#1c3c6c'], [.4, '#3c8cb8'], [.72, '#f8d468'], [1, '#fff3d0']], 1.4); await go(a, 'cast', 1.2, null, .62, 44); for (const t of ts) fxShell(bx(t), by(t), 1.15 * t.sc); await sleep(200); }],
    qinggeng: [ // 青耕：飞过去啄一口；绕着全队飞一圈，疫气散了；青羽落下来
      async (a, ts) => { const t = ts[0]; await go(a, 'dive', .6, near(a, [t.x, t.y], 34), .5); fxHit(bx(t), by(t), '#2c8a8a', .9); },
      async (a, ts) => { fxCircle(a.x, a.y, 1.1, '#7cc8c0'); await go(a, 'spin', .8, null, .4); for (const t of ts) fxRing(bx(t), by(t), 'rgba(124,200,192,.95)', 30); await sleep(180); },
      async (a, ts) => { fxDim(1.2); fxCircle(a.x, a.y, 1.7, '#7cc8c0', 1.2); await go(a, 'cast', .95, null, .6, 30); for (const t of ts) { fxFeathers(t.x, t.y - 16, ['#7cc8c0', '#2c8a8a', '#ffffff'], 6); fxPillar(t.x, t.y, '#2c8a8a', .7, .7); } await sleep(240); }],
    qiezhi: [ // 窃脂：啄一口，叼走一缕气；赤羽扫过一排；天一黑，摸到后排
      async (a, ts) => { const t = ts[0]; await go(a, 'dive', .6, near(a, [t.x, t.y], 34), .5); fxHit(bx(t), by(t), '#c8402a', .9); fxShot(bx(t), by(t), a.x, by(a), '#f8d27a', '#fff6da', .3, 2); },
      async (a, ts) => { fxCircle(a.x, a.y, 1.1, '#c8402a'); await go(a, 'cast', .76, null, .65, 12); fxSweep(ts[0].y, ts[0].sc, ['#c8402a', '#f08a5c', '#fbf7ee'], 5, dirX(a)); await sleep(180); },
      async (a, ts) => { fxNight(1.4); await go(a, 'dive', .9, near(a, cen(ts), 50), .5); shake = .2; fxSweep(ts[0].y, ts[0].sc, ['#c8402a', '#f8d27a', '#7a1c10'], 6, dirX(a)); for (const t of ts) fxShot(bx(t), by(t), a.x, by(a), '#f8d27a', '#fff6da', .34, 2, .1); await sleep(200); }],
    shusi: [ // 数斯：啄；一根根羽毛顺着一列落下去；夜里一声啼，对面都发了怵
      async (a, ts) => { const t = ts[0]; await go(a, 'hop', .5, null, .4); fxShot(a.x, by(a) - 10, bx(t), by(t), '#7a5c3c', '#e4cda4', .22, 1); await sleep(220); fxHit(bx(t), by(t), '#3c2a1c', .9); },
      async (a, ts) => { await go(a, 'cast', .76, null, .6, 24); ts.forEach((t, i) => fxShot(a.x, by(a) - 30, bx(t), by(t), '#7a5c3c', '#e4cda4', .22, 1, i * .1)); await sleep(240 + ts.length * 80); },
      async (a, ts) => { fxNight(1.3); fxCircle(a.x, a.y, 1.6, '#b89a74', 1.1); await go(a, 'cast', .95, null, .6, 20); fxSound(a.x, by(a) - 20, fwd(a), '#e4cda4', 7, 300); await sleep(220); shake = .2; for (const t of ts) fxRing(bx(t), by(t), 'rgba(228,205,164,.9)', 28); }],
    quru: [ // 瞿如：啄出一点火；三只脚轮着踏；叫一声自己的名字，对面全着了
      async (a, ts) => { const t = ts[0]; await go(a, 'hop', .5, null, .4); fxShot(a.x, by(a) - 10, bx(t), by(t), '#de5d3e', '#f8d27a', .22, 1); await sleep(220); fxFlame(t.x, t.y, .5 * t.sc, '#de5d3e', '#f2b25a'); },
      async a => { await go(a, 'hop', .8, null, .25); hitFx = d => { fxRing(bx(d), d.y, 'rgba(216,64,42,.95)', 30); fxHit(bx(d), by(d), '#d8402a', 1); return 170; }; },
      async (a, ts) => { fxDim(1.2); fxCircle(a.x, a.y, 1.6, '#de5d3e', 1.1); await go(a, 'cast', .95, null, .6, 20); fxSound(a.x, by(a) - 20, fwd(a), '#f8d27a', 6, 280); await sleep(220); shake = .24; ts.forEach((t, i) => fxFlame(t.x, t.y, .8 * t.sc, '#de5d3e', '#f2b25a', i * .04)); }],
    tianma: [ // 天马：一道白影扑到后排；贴着后排掠过去；飞上天，再一口咬下来
      async (a, ts) => { const t = ts[0], p = near(a, [t.x, t.y], 40); fxZig(a.x, a.y - 20, p[0], p[1] - 20, 'rgba(255,255,255,.85)'); await go(a, 'dive', .58, p, .5); fxClaw(bx(t), by(t), ang(a, t) + 1.2, '#ffffff', 3, 44, 5.5); },
      async (a, ts) => { await go(a, 'dive', .8, near(a, cen(ts), 60), .5); shake = .14; fxSweep(ts[0].y, ts[0].sc, ['#ffffff', '#eceae4', '#2a2624'], 5, dirX(a)); await sleep(130); },
      async (a, ts) => { const t = ts[0]; fxDim(1.1); fxFeathers(a.x, a.y - 16, ['#ffffff', '#eceae4'], 5); await go(a, 'leap', .95, near(a, [t.x, t.y], 30), .5, 130); shake = .3; fxJaws(bx(t), by(t), .85 * t.sc, '#0e0c0c'); await sleep(130); fxHit(bx(t), by(t), '#ffffff', 1.5); }],
  });
  /* ---------- 第五批五只 ---------- */
  Object.assign(CH, {
    kaiming: [ // 开明兽：虎爪；面朝东立住；九个头一齐吼
      async (a, ts) => { const t = ts[0]; await go(a, 'charge', .56, near(a, [t.x, t.y]), .4); shake = .12; fxClaw(bx(t), by(t), ang(a, t) + 1.2, '#fbe2a0', 3, 50, 7); },
      async a => { fxCircle(a.x, a.y, 1.5, H3.jinL, 1); await go(a, 'rear', .8, null, .6); shake = .2; fxShell(a.x, by(a), 1.4 * a.sc); fxRing(a.x, a.y, 'rgba(240,214,140,.95)', 60); await sleep(180); },
      async (a, ts) => { fxDim(1.5); fxCircle(a.x, a.y, 2, '#e0a23c', 1.4); await go(a, 'rear', 1.1, null, .55); fxFlash('#fbe2a0', .3); shake = .45; for (let i = 0; i < 3; i++) fxSound(a.x + (i - 1) * 30, by(a) - 10, fwd(a), '#fbe2a0', 6, 320); await sleep(260); for (const t of ts) fxHit(bx(t), by(t), '#e0a23c', 1.2); }],
    ershu: [ // 耳鼠：飞过去啃一口；张开尾巴绕一圈；全队脚下起一阵清气
      async (a, ts) => { const t = ts[0]; await go(a, 'dive', .56, near(a, [t.x, t.y], 34), .5); fxHit(bx(t), by(t), '#8a7860', .9); },
      async (a, ts) => { fxCircle(a.x, a.y, 1.1, '#c8e0d0'); await go(a, 'spin', .8, null, .4); for (const t of ts) { fxRing(bx(t), by(t), 'rgba(200,224,208,.95)', 30); fxShell(bx(t), by(t), .9 * t.sc); } await sleep(180); },
      async (a, ts) => { fxDim(1.2); fxCircle(a.x, a.y, 1.7, '#c8e0d0', 1.2); await go(a, 'cast', .95, null, .6, 30); for (const t of ts) { fxPillar(t.x, t.y, '#7ab890', .7, .7); fxSong(t.x, t.y - 6, '#c8e0d0', 6); } await sleep(240); }],
    wuluo: [ // 武罗：袖子一拂；一声玉响扫过一排；密都的门合上，盾全碎
      async (a, ts) => { const t = ts[0]; await go(a, 'hop', .5, null, .4); fxShot(a.x, by(a) - 10, bx(t), by(t), '#ecbc4c', '#fff6da', .22, 1); await sleep(220); fxHit(bx(t), by(t), '#c8962a', 1); },
      async (a, ts) => { fxCircle(a.x, a.y, 1.2, '#ecbc4c'); await go(a, 'cast', .8, null, .65, 14); fxSound(a.x, by(a), toC(a, ts), '#f8ecc0', 6, 240); fxSweep(ts[0].y, ts[0].sc, ['#ecbc4c', '#fff6da', '#2f9a92'], 6, dirX(a)); await sleep(190); shake = .14; },
      async (a, ts) => { fxDim(1.5); fxCircle(a.x, a.y, 1.9, '#ecbc4c', 1.4); await go(a, 'cast', 1.1, null, .6, 36); fxFlash('#f8ecc0', .3); shake = .36; ts.forEach((t, i) => { fxWall(t.x, t.y, .8 * t.sc, .8, t.u.side, i * .04); fxHit(bx(t), by(t), '#ecbc4c', 1.2); }); await sleep(240); }],
    lei: [ // 类：扑上去一爪；舔一舔；一身髦抖开
      async (a, ts) => { const t = ts[0]; await go(a, 'leap', .6, near(a, [t.x, t.y]), .5, 36); fxClaw(bx(t), by(t), ang(a, t) + 1.2, '#e8d0a8', 3, 40, 5.5); },
      async (a, ts) => { await go(a, 'hop', .7, null, .5); for (const t of ts) { fxSong(t.x, t.y - 6, '#f4dcb0', 5); fxRing(bx(t), by(t), 'rgba(110,190,120,.95)', 28); } await sleep(160); },
      async (a, ts) => { fxDim(1.1); fxCircle(a.x, a.y, 1.6, '#e8d0a8', 1.1); await go(a, 'cast', .9, null, .6, 24); for (const t of ts) { fxPillar(t.x, t.y, '#7ab890', .7, .7); fxRing(bx(t), by(t), 'rgba(222,93,62,.9)', 26); } await sleep(220); }],
    hujiao: [ // 虎蛟：咬一口，尾巴抽到后面；蛇尾横扫；顺着一列翻过去
      async (a, ts) => { const t = ts[0]; await go(a, 'leap', .62, near(a, [t.x, t.y]), .5, 30); fxJaws(bx(t), by(t), .55 * t.sc, '#6a3a10'); let n = 0; hitFx = d => { if (n++) { fxLash(a.x, by(a), bx(d), by(d), '#d8862a', '#f8cc7a'); return 120; } }; await sleep(110); },
      async (a, ts) => { await go(a, 'spin', .8, near(a, cen(ts), 64), .36); shake = .16; fxSweep(ts[0].y, ts[0].sc, ['#d8862a', '#f8cc7a', '#4b9fbd'], 7, dirX(a)); await sleep(130); },
      async (a, ts) => { const f = ts[ts.length - 1], p = near(a, [ts[0].x, ts[0].y]); fxDim(1.1); fxBreath(a.x, a.y - 6, f.x, f.y - 6, '#4b9fbd', '#f4fbff'); await go(a, 'charge', .8, p, .4); shake = .26; fxFlood(ts[0].u.side, dirX(a), .9); for (const t of ts) fxHit(bx(t), by(t), '#4b9fbd', 1.2); }],
  });
  /* ---------- 第六批五只 ---------- */
  Object.assign(CH, {
    chenghuang: [ // 乘黄：尾巴一扫；背上的角亮起来；驮着全队绕一圈
      async (a, ts) => { const t = ts[0]; await go(a, 'charge', .54, near(a, [t.x, t.y]), .4); fxSlash(bx(t), by(t), ang(a, t), '#f4d27a'); fxHit(bx(t), by(t), '#f4d27a', 1); },
      async (a, ts) => { fxCircle(a.x, a.y, 1.3, '#f4d27a'); await go(a, 'cast', .8, null, .65, 16); for (const t of ts) { fxPillar(t.x, t.y, '#f4d27a', .7, .7); fxRing(bx(t), by(t), 'rgba(222,93,62,.9)', 26); } await sleep(200); },
      async (a, ts) => { fxDim(1.5); fxFlash('#fff6dc', .3); fxCircle(a.x, a.y, 1.9, H3.jinL, 1.4); await go(a, 'cast', 1.1, null, .6, 40); for (const t of ts) { fxShell(bx(t), by(t), 1.1 * t.sc); fxSong(t.x, t.y - 6, '#f4d27a', 7); } await sleep(220); }],
    jiliang: [ // 吉量：踢一脚；驮起一个队友，一道红影；长嘶一声，全队脚下生风
      async (a, ts) => { const t = ts[0]; await go(a, 'charge', .54, near(a, [t.x, t.y]), .4); shake = .1; fxHit(bx(t), by(t), '#d8402a', 1); },
      async (a, ts) => { const L = ts.filter(v => v !== a), p = L.length ? L.reduce((x, y) => x.u.atk >= y.u.atk ? x : y) : a; fxSpeed(a.x, a.y, p.x, p.y); await go(a, 'charge', .6, near(a, [p.x, p.y], 30), .45); fxRing(p.x, p.y, 'rgba(222,93,62,.95)', 40); fxPillar(p.x, p.y, '#d8402a', .8, .6); await sleep(160); },
      async (a, ts) => { fxDim(1.2); fxCircle(a.x, a.y, 1.7, '#d8402a', 1.2); await go(a, 'rear', .95, null, .55); fxSound(a.x, by(a), -Math.PI / 2, '#fff6dc', 6, 260); for (const t of ts) { fxRing(t.x, t.y, 'rgba(236,188,76,.95)', 32); fxSong(t.x, t.y - 6, '#ecbc4c', 5); } await sleep(200); }],
    jimeng: [ // 计蒙：一阵风贯过去；抬手一场暴雨；漳渊的水翻上来
      async (a, ts) => { const f = ts[ts.length - 1]; await go(a, 'cast', .66, null, .6, 10); fxBreath(a.x, by(a) - 10, f.x, by(f), '#2f9a92', '#e8f4f0'); await sleep(190); for (const t of ts) fxHit(bx(t), by(t), '#2f9a92', .9); },
      async (a, ts) => { fxCircle(a.x, a.y, 1.3, '#4b9fbd'); await go(a, 'cast', .8, null, .65, 16); fxRain(ts[0].u.side, '#4b9fbd', '#f4fbff', 14); await sleep(300); shake = .14; for (const t of ts) fxRing(bx(t), by(t), 'rgba(244,251,255,.95)', 28); },
      async (a, ts) => { const sd = ts[0].u.side; fxDim(1.6); fxCircle(a.x, a.y, 1.9, '#2f9a92', 1.5); await go(a, 'cast', 1.15, null, .55, 40); fxStorm(sd, 1.2); fxFlood(sd, dirX(a), 1.1); await sleep(420); shake = .4; fxFlash('#a8dcec', .3); }],
    haozhi: [ // 豪彘：拱；毛全竖起来；一身硬毛射出去
      async (a, ts) => { const t = ts[0]; await go(a, 'charge', .56, near(a, [t.x, t.y]), .4); shake = .12; fxHit(bx(t), by(t), '#f4efe6', 1.1); },
      async a => { fxCircle(a.x, a.y, 1.3, '#f4efe6'); await go(a, 'rear', .7, null, .6); shake = .14; fxShell(a.x, by(a), 1.2 * a.sc); for (let i = 0; i < 8; i++) fxSlash(a.x + Math.cos(i * .785) * 26, by(a) + Math.sin(i * .785) * 20, i * .785, '#f4efe6'); await sleep(160); },
      async (a, ts) => { fxDim(1.2); await go(a, 'spin', .9, null, .4); shake = .3; ts.forEach((t, i) => fxShot(a.x, by(a), bx(t), by(t), '#f4efe6', '#1a1614', .2, 1, i * .05)); await sleep(300); for (const t of ts) fxHit(bx(t), by(t), '#f4efe6', 1); }],
    menghuai: [ // 孟槐：咬；赤豪竖起来；榴榴一叫，全队身上一层红光
      async (a, ts) => { const t = ts[0]; await go(a, 'leap', .6, near(a, [t.x, t.y]), .5, 30); fxJaws(bx(t), by(t), .5 * t.sc, '#2a211c'); await sleep(100); },
      async a => { fxCircle(a.x, a.y, 1.3, '#d8402a'); await go(a, 'rear', .7, null, .6); shake = .14; fxShell(a.x, by(a), 1.2 * a.sc); fxRing(a.x, a.y, 'rgba(216,64,42,.95)', 50); await sleep(160); },
      async (a, ts) => { fxDim(1.1); fxCircle(a.x, a.y, 1.7, '#d8402a', 1.1); await go(a, 'rear', .9, null, .55); fxSound(a.x, by(a), -Math.PI / 2, '#f4a43c', 5, 220); for (const t of ts) { fxShell(bx(t), by(t), 1 * t.sc); fxRing(bx(t), by(t), 'rgba(216,64,42,.9)', 26); } await sleep(200); }],
  });
  /* ---------- 第七批五只 ---------- */
  Object.assign(CH, {
    heluo: [ // 何罗鱼：三个身子轮着撞；一声吠，身子四散；十身齐出
      async a => { await go(a, 'hop', .6, null, .3); hitFx = d => { fxShot(a.x, by(a), bx(d), by(d), '#c8703a', '#f0c890', .16, 1); return 150; }; },
      async a => { fxCircle(a.x, a.y, 1.2, '#c8703a'); fxSound(a.x, by(a), fwd(a), '#f0c890', 4, 200); await go(a, 'hop', .7, null, .3); hitFx = d => { fxShot(a.x, by(a), bx(d), by(d), '#c8703a', '#f0c890', .16, 2); return 130; }; },
      async a => { fxDim(2.2); fxCircle(a.x, a.y, 1.9, '#c8703a', 1.8); fxFlash('#f0c890', .25); await go(a, 'spin', 1, null, .35); shake = .3; hitFx = d => { fxShot(a.x, by(a), bx(d), by(d), '#d8402a', '#f0c890', .14, 2); fxRing(bx(d), by(d), 'rgba(240,200,144,.9)', 22); return 110; }; }],
    feiyi: [ // 肥遗：吐一口旱气；六足踏过一列，地裂开；天下大旱
      async (a, ts) => { const t = ts[0]; await go(a, 'cast', .6, null, .6, 8); fxShot(a.x, by(a) - 10, bx(t), by(t), '#de5d3e', '#f8d27a', .22, 1); await sleep(220); fxFlame(t.x, t.y, .5 * t.sc, '#de5d3e', '#f2b25a'); },
      async (a, ts) => { const f = ts[ts.length - 1], d = a.u.side ? 1 : -1; await go(a, 'rear', .76, null, .6); shake = .2; fxFissure(a.x, a.y + d * 24, f.x, f.y + d * 30, '#f08a3a'); await sleep(200); ts.forEach((t, i) => fxFlame(t.x, t.y, .6 * t.sc, '#de5d3e', '#f2b25a', i * .05)); },
      async (a, ts) => { fxDim(1.5); fxFlash('#f8d27a', .35); fxCircle(a.x, a.y, 1.9, '#de5d3e', 1.4); await go(a, 'cast', 1.1, null, .6, 36); shake = .36; ts.forEach((t, i) => { fxFlame(t.x, t.y, .9 * t.sc, '#de5d3e', '#f2b25a', i * .04); fxFissure(t.x - 30, t.y + 4, t.x + 30, t.y + 6, '#f08a3a'); }); await sleep(260); }],
    suanyu: [ // 酸与：啄；六只眼睛一齐睁开；叫自己的名字，天黑了
      async (a, ts) => { const t = ts[0]; await go(a, 'dive', .6, near(a, [t.x, t.y], 34), .5); fxHit(bx(t), by(t), '#7a4ea8', .9); },
      async (a, ts) => { fxCircle(a.x, a.y, 1.2, '#7a4ea8'); await go(a, 'cast', .8, null, .65, 14); fxEye(cen(ts)[0], cen(ts)[1] - 30, .5, .8); await sleep(260); for (const t of ts) fxRing(bx(t), by(t), 'rgba(200,168,224,.95)', 28); },
      async (a, ts) => { fxNight(1.6); fxCircle(a.x, a.y, 1.9, '#7a4ea8', 1.4); await go(a, 'cast', 1.1, null, .6, 36); fxSound(a.x, by(a) - 20, fwd(a), '#c8a8e0', 7, 320); await sleep(260); shake = .3; for (const t of ts) fxHit(bx(t), by(t), '#c8a8e0', 1.1); }],
    feishu: [ // 飞鼠：滑过去咬一口；贴着后排滑过；从天上扑下来
      async (a, ts) => { const t = ts[0], p = near(a, [t.x, t.y], 36); fxZig(a.x, a.y - 20, p[0], p[1] - 20, 'rgba(232,220,200,.8)'); await go(a, 'dive', .56, p, .5); fxHit(bx(t), by(t), '#b09a7a', 1); },
      async (a, ts) => { await go(a, 'dive', .8, near(a, cen(ts), 60), .5); shake = .12; fxSweep(ts[0].y, ts[0].sc, ['#e8dcc8', '#b09a7a', '#6a563c'], 5, dirX(a)); await sleep(130); },
      async (a, ts) => { const t = ts[0]; fxDim(1); await go(a, 'leap', .9, near(a, [t.x, t.y], 30), .5, 120); shake = .26; fxClaw(bx(t), by(t), ang(a, t) + 1.1, '#e8dcc8', 3, 60, 7); fxHit(bx(t), by(t), '#ffffff', 1.4); }],
    congcong: [ // 从从：六条腿窜过去咬；绕着咬一圈；追着咬
      async (a, ts) => { const t = ts[0], p = near(a, [t.x, t.y], 36); fxSpeed(a.x, a.y, p[0], p[1]); await go(a, 'dive', .54, p, .5); fxJaws(bx(t), by(t), .45 * t.sc, '#4a3c2c'); await sleep(100); },
      async (a, ts) => { const t = ts[0]; fxVortex(bx(t), t.y, 34, ['#d8c8b0', '#9a8468', '#4a3c2c'], .6); await go(a, 'spin', .8, near(a, [t.x, t.y], 30), .36); shake = .14; fxClaw(bx(t), by(t), 0, '#d8c8b0', 3, 50, 6); await sleep(120); },
      async (a, ts) => { const t = ts[0], p = near(a, [t.x, t.y], 32); fxDim(.9); for (let i = 0; i < 3; i++) fxZig(a.x + (i - 1) * 12, a.y - 20, p[0], p[1] - 20, 'rgba(216,200,176,.8)'); await go(a, 'dive', .74, p, .5); shake = .22; fxJaws(bx(t), by(t), .8 * t.sc, '#4a3c2c'); await sleep(120); fxHit(bx(t), by(t), '#c8281a', 1.4); }],
  });
  // 没单独排过的：按类型给个像样的
  async function basic(a, ts, e) {
    if (e.ally || !ts.length) { fxCircle(a.x, a.y, 1.1, '#63b59b'); await go(a, 'cast', .7, null, .7); for (const t of ts) fxRing(bx(t), by(t), 'rgba(99,181,155,.9)'); return; }
    if (MELEE[a.u.ty] || e.charm) { const p = near(a, cen(ts)); fxSpeed(a.x, a.y, p[0], p[1]); await go(a, a.u.ty === 'xi' ? 'dive' : 'charge', .6, p, a.u.ty === 'xi' ? .5 : .4); for (const t of ts) fxHit(bx(t), by(t), e.charm ? '#d06a9a' : INKC); }
    else { const col = EL_COL[BK[a.u.k].mat] || EL_COL.fire; await go(a, 'cast', .6, null, .6); for (const t of ts.slice(0, 6)) fxShot(a.x, by(a), bx(t), by(t), col[0], col[1], .22); await sleep(220); }
  }

  /* ---------- 把一件事演出来 ---------- */
  async function handle(e) {
    const v = e.u != null ? V[e.u] : null;
    switch (e.e) {
      case 'turn': cur = e.u; hitFx = null; killN = 0; actSide = -1; for (const q of V) q.trail = null; drawOrder(e.av, e.u); drawPlates(V[e.u].u, -1); await sleep(140); break;
      case 'act': {
        const a = V[e.a], ts = e.ts.map(i => V[i]); a.rage = e.rage != null ? e.rage : a.rage; hitFx = null; killN = 0; actSide = a.u.side; drawPlates(a.u, e.m); drawTeam();
        const big = e.m === 2 && ((!a.u.side && a.u.r === 3 && !BK[a.u.k].foe) || a.u.boss);   // 大招特写只给神品和首领；别的只在头上挂个招名
        ultHit = 0; if (e.m === 2) a.trail = [];   // 大招：出手的那只带残影
        if (e.m === 2) { SND.play('ult'); if (big) { const col = (EL_COL[BK[a.u.k].mat] || EL_COL.fire)[1]; cut = { u: a.u, n: e.n, t: 0, d: 1.05 }; fxGather(a.x, a.y - 30, col); fxBurst(a.x, a.y - 30, 78, rgba(col, .5), .5); await sleep(380); } }   // 窄幅自己会收，不用等它
        banner = (e.m > 0 && !big) || e.charm ? { n: e.n, v: a, t: 0, ult: e.m === 2, charm: e.charm } : null;   // 普攻不报招名；特写里报过的不再报一遍
        hl = { sh: e.sh, ts, ally: e.ally, side: ts.length ? ts[0].u.side : a.u.side, t: 0 };
        if (!ts.length && !e.ally) break;
        await ((!e.charm && CH[a.u.k] && CH[a.u.k][e.m]) || basic)(a, ts, e); break; }
      case 'hit': {
        const d = V[e.d]; d.hp = e.hp; d.sh = e.sh; d.rage = e.rage; d.flash = .16; d.kick = .18;
        if (e.k === 'burn') { num(d, e.v, '#f08a3a', 12); fxFlame(d.x, d.y, .42 * d.sc, '#de5d3e', '#f2b25a'); }
        else if (e.k === 'boom') { num(d, e.v, '#ffb060', 20); fxFlame(d.x, d.y, .9 * d.sc, '#de5d3e', '#ffd27a'); fxBurst(bx(d), by(d), 60 * d.sc, 'rgba(240,120,50,.8)'); d.kick = .26; d.kickA = 9; if (!ultHit) { ultHit = 1; if (!fast) stop = .1; } } else if (e.k === 'psn') num(d, e.v, '#9ac84a', 12); else if (e.k === 'du') { num(d, e.v, '#c89ae8', 12); fxDu(d); } else if (e.k === 'thorn') num(d, e.v, '#d8b23a', 12); else if (e.k === 'guard') num(d, e.v, '#cfc4a8', 12);   // boom：祝融引爆，身上的火一口气烧完；du：鸩毒（紫的数字，卡片上飘下一根毒羽）
        else { if (hitFx) { const w = hitFx(d); if (w) await sleep(w); } if (e.ult) { const A0 = V[e.a], col = (A0 && EL_COL[BK[A0.u.k].mat] || EL_COL.fire)[1]; d.kick = .26; d.kickA = 9; fxBurst(bx(d), by(d), 56 * d.sc, rgba(col, .75)); if (!ultHit) { ultHit = 1; if (!fast) stop = .1; } } num(d, e.v, e.crit ? '#ffd76a' : d.u.side ? '#fff6e0' : '#ff8a70', e.crit ? 19 : 14); fxSlash(bx(d), by(d), Math.random() * 1.2 - .6, e.ult ? 'rgba(222,93,62,.95)' : INKC); if (e.crit) { shake = Math.max(shake, .14); fxHit(bx(d), by(d), '#ffd76a', 1.1); } }
        SND.play(e.crit ? 'crit' : 'hit'); drawTeam(); await sleep(e.k ? 70 : 55); break; }
      case 'heal': { const d = V[e.d]; d.hp = e.hp; num(d, '+' + e.v, '#7fe0a8', 15); fxRing(bx(d), by(d), 'rgba(127,224,168,.9)'); SND.play('heal'); drawTeam(); await sleep(70); break; }
      // 盾、中了什么状态、替人挡、出手提前推后：都不再往头上冒字（一场下来这几样冒的字比伤害数字还多）。盾看血条上面那道金线，状态看血条下面的小圆牌，提前推后看顶上的出手顺序
      case 'shield': V[e.d].sh = e.sh; await sleep(40); break;
      case 'st': if (e.on) { v.st[e.k] = e.n || 1; await sleep(50); } else delete v.st[e.k]; break;
      case 'guard': fxShell(bx(V[e.g]), by(V[e.g]), .8 * V[e.g].sc); fxLink(V[e.g].x, V[e.g].y - 30, V[e.d].x, V[e.d].y - 30); break;
      case 'sun': if (V[e.u]) V[e.u].sun = e.n; break;   // 金乌身上攒了几个日
      case 'sunfall': break;   // 十日并出：日从天上砸下来在金乌自己的出招（CH.jinwu）里一个个画，这里不再另画
      case 'bolt': { const d = V[e.d]; if (d && !fast) { for (let k = 0; k < 10 && d.mo; k++) await sleep(45); fxBolt(bx(d), by(d), e.big ? 1.05 : .72, 0, e.big ? '#f4f0ff' : '#e8e4ff'); await sleep(e.big ? 130 : 90); } break; }   // 雷兽还手：一道雷从天上劈到出手的那只身上，雷兽自己不动
      case 'follow': { const A0 = V[e.a], d = V[e.d]; if (A0 && d && !fast) { fxSun(A0.x, by(A0) - 22, bx(d), by(d), .2); await sleep(190); fxBurst(bx(d), by(d), 32, 'rgba(250,190,90,.75)'); } break; }   // 金乌补刀：一个小日头从它那儿飞到挨打的身上
      case 'talent': pop(v, e.n, H3.jinL); await sleep(160); break;
      case 'resist': pop(v, '不中招', '#7fe0a8'); await sleep(80); break;
      case 'pull': avSet(e.u, e.av); await sleep(40); break;
      case 'push': avSet(e.u, e.av); break;
      case 'rage': v.rage = e.v; drawTeam(); break;
      case 'skip': pop(v, '晕着', '#d8b23a'); await sleep(260); break;
      case 'die': v.dead = 1; avSet(e.u, -1); SND.play('die'); fxHit(bx(v), by(v), 'rgba(27,21,17,.85)', 1.8); if (actSide >= 0 && v.u.side !== actSide && ++killN >= 2 && !fast) NUM.push({ x: W / 2, y: H * .56, txt: `连破${cnNum(killN)}只`, col: '#ffd76a', size: 34, t: 0, brush: 1 }); drawTeam(); drawOrder(); await sleep(200); break;
      case 'revive': avSet(e.u, e.av); v.dead = 0; v.alpha = 1; v.hp = e.hp; v.st = {}; pop(v, '复生', '#ffd76a'); fxPillar(v.x, v.y, '#ffd76a', 1.2, .9); drawTeam(); await sleep(300); break;
      case 'end': await sleep(450); result(e.win); break;
    }
  }
  async function loop(my) {
    while (my === tok) {
      if (!B.ev.length) { if (B.over) break; if (B.wait != null) { if (fast || !S.set.manual) { B.manual = false; B.input(B.ai(B.units[B.wait])); continue; } await ask(B.units[B.wait]); continue; } B.manual = !!S.set.manual && !fast; B.step(); continue; }
      await handle(B.ev.shift());
    }
  }
  function ask(u) { askU = u; selT = null; drawPlates(u, -1, true); return new Promise(res => { onPick = mi => { if (!B.canUse(u, mi)) return; const lg = B.legal(u, mi); onPick = null; askU = null; const t = selT != null && lg.some(x => x.id === selT) ? selT : null; selT = null; B.input(mi, t); res(); }; }); }

  /* ---------- 画 ---------- */
  const runFx = (dt, under) => { EF = EF.filter(f => { if (!f.under !== !under) return true; f.t += dt; const u = f.t / f.d; if (u >= 1) return false; f.draw(u); return true; }); };
  function frame(now) {
    raf = requestAnimationFrame(frame); if (!cv || !cv.isConnected) return;
    const raw = Math.min(.05, (now - last) / 1000 || 0); let dt = raw * (fast ? 3 : spd); last = now; if (stop > 0) { stop -= raw; dt *= .08; } T += dt;   // 顿帧：大招砸中的那一下，画面慢到快停住，一眨眼再放开
    g.setTransform(K, 0, 0, K, 0, 0); shake = 0;   // 整个画面不再跟着抖（用户：一直抖来抖去，眼睛累）。各招里写的 shake 留着没删，这里不用它；挨打只动挨打的那张卡
    g.drawImage(bgCv, 0, 0, W, H);
    onC(g, () => {
      // 这一招打到哪一片
      if (hl) { hl.t += dt; const u = Math.min(1, hl.t / .16), al = hl.t < .5 ? 1 : Math.max(0, 1 - (hl.t - .5) / .25), col = hl.ally ? `rgba(63,160,128,${.3 * al})` : `rgba(206,62,36,${.3 * al})`, ts = hl.ts;
        if (al <= 0 || !ts.length) hl = null;
        else for (const t of ts) { if (t.dead) continue; const [bx0, by0, bw0, bh0] = cardBox(t, 5 + 5 * (1 - u)); c.fillStyle = col.replace(/[\d.]+\)$/, `${.16 * al})`); rrect(c, bx0, by0, bw0, bh0, 7); c.fill(); c.strokeStyle = col.replace(/[\d.]+\)$/, `${.95 * al})`); c.lineWidth = 2.2; c.stroke(); } }
      runFx(dt, 1);
      // 异兽：远的先画，正在出手的最后画
      for (const v of V.slice().sort((a, b) => (a.mo ? 1e4 : a.y) - (b.mo ? 1e4 : b.y))) {
        const u = v.u; if (v.dead) { v.alpha = Math.max(0, v.alpha - dt * 2.4); if (v.alpha <= 0) continue; }
        let x = v.x, y = v.y, atk = 0, rot = 0, sx = 1, sy = 1;
        if (v.mo) { v.mo.t += dt; const m = v.mo.f(Math.min(1, v.mo.t / v.mo.d)); x += m.dx || 0; y += m.dy || 0; atk = m.atk || 0; rot = m.rot || 0; sx = (m.sx || 1) * (m.spinx != null ? m.spinx : 1); sy = m.sy || 1; if (v.mo.t >= v.mo.d) v.mo = null; }
        if (v.kick > 0) { v.kick -= dt; y += (u.side ? -1 : 1) * (v.kickA || 3) * Math.min(1, Math.max(0, v.kick) / .18); if (v.kick <= 0) v.kickA = 0; } if (v.flash > 0) v.flash -= dt;   // 挨打：往后顿三个点，不压扁
        const dir = u.side ? -1 : 1, cw = v.cw, ch = v.ch;
        if (v.trail) { const L = v.trail, far = Math.hypot(x - v.x, y - v.y) > 24; while (L.length && now - L[0][3] > 110) L.shift(); if (v.mo && far) { const q = L[L.length - 1]; if (!q || Math.hypot(q[0] - x, q[1] - y) > 10) L.push([x, y, rot, now]); if (L.length > 4) L.shift(); }   // 残影：放大招的那只冲出去的时候，身后留几张淡的，只留一眨眼（按时间算，帧数低也不会拖长）；还在自己格子里的时候不留
          for (const q of L) { const age = (now - q[3]) / 110; if (age <= 0 || Math.hypot(q[0] - x, q[1] - y) < 10) continue; c.save(); c.globalAlpha = v.alpha * .2 * (1 - age); c.translate(q[0], q[1] - 30); c.rotate(q[2] * dir); c.drawImage(bcard(u), -cw / 2, -ch / 2, cw, ch); c.restore(); } }
        if (v.st.stun && !v.dead) rot += (u.id % 2 ? .07 : -.07);   // 晕着：歪着不动（原来一直晃；闲着的卡片也不再上下浮）
        c.save(); c.globalAlpha = v.alpha; c.translate(x, y - 30 - (u.id === cur && !v.dead && !v.mo ? 4 : 0)); c.rotate(rot * dir + atk * .1 * dir * (v.x < W / 2 ? 1 : v.x > W / 2 ? -1 : 0) + (v.dead ? (1 - v.alpha) * .5 * dir : 0)); c.scale(Math.abs(sx) * (1 + atk * .07), sy * (1 + atk * .07));
        c.fillStyle = 'rgba(20,10,4,.38)'; rrect(c, -cw / 2 + 2.5, -ch / 2 + 4.5, cw, ch, cw * .05); c.fill();   // 卡片底下的影子
        const god = u.r === 3 && !BK[u.k].foe && !v.dead;   // 神品：身后一团金光一呼一吸，卡面上一道流光扫过去
        if (god) glow(0, 0, ch * .78, 'rgba(255,196,90,.2)');
        if (u.boss && !v.dead) { glow(0, 0, ch * .86, 'rgba(206,60,34,.3)'); glow(0, 0, ch * .6, 'rgba(255,196,90,.16)'); }   // 首领：身后一团不动的红金光（不闪、不跑、不盖卡面）   // 身后一团不动的淡金光，在卡片后面
        if (u.id === cur && !v.dead) { c.shadowColor = 'rgba(255,224,140,.95)'; c.shadowBlur = 14 * K; }
        c.drawImage(bcard(u), -cw / 2, -ch / 2, cw, ch); c.shadowBlur = 0;
        if (god) { c.strokeStyle = 'rgba(239,213,140,.92)'; c.lineWidth = 1.4; rrect(c, -cw / 2 - 1.2, -ch / 2 - 1.2, cw + 2.4, ch + 2.4, cw * .06); c.stroke(); }   // 神品：卡面上什么都不盖、也没有会跑的光（用户说丑、费电），只在外面描一圈金线
        if (u.boss && !v.dead) { c.strokeStyle = 'rgba(239,213,140,.95)'; c.lineWidth = 2.2; rrect(c, -cw / 2 - 3.5, -ch / 2 - 3.5, cw + 7, ch + 7, cw * .06); c.stroke(); c.strokeStyle = 'rgba(206,60,34,.9)'; c.lineWidth = 1.2; rrect(c, -cw / 2 - 6.5, -ch / 2 - 6.5, cw + 13, ch + 13, cw * .07); c.stroke(); }   // 首领：外面再描一道金、一道朱
        if (u.side) { c.strokeStyle = 'rgba(214,66,40,.95)'; c.lineWidth = 1.6; rrect(c, -cw / 2 - .5, -ch / 2 - .5, cw + 1, ch + 1, cw * .05); c.stroke(); }   // 敌人：描一圈红
        if (u.id === cur && !v.dead) { c.strokeStyle = 'rgba(255,230,160,.95)'; c.lineWidth = 2; rrect(c, -cw / 2 - 1.5, -ch / 2 - 1.5, cw + 3, ch + 3, cw * .06); c.stroke(); }
        if (v.st.frz && !v.dead) { c.fillStyle = 'rgba(120,200,235,.34)'; rrect(c, -cw / 2, -ch / 2, cw, ch, cw * .05); c.fill(); }
        if (v.flash > 0) { c.globalAlpha = v.alpha * Math.min(1, v.flash / .16); c.strokeStyle = '#fff6e6'; c.lineWidth = 2.6; rrect(c, -cw / 2 - 1, -ch / 2 - 1, cw + 2, ch + 2, cw * .06); c.stroke(); c.globalAlpha = v.alpha; }   // 挨打：边上亮一圈，不往卡面上盖白
        if (v.dead) { c.globalAlpha = Math.min(1, (1 - v.alpha) * 1.4) * v.alpha; c.fillStyle = '#1b1511'; rrect(c, -cw / 2, -ch / 2, cw, ch, cw * .05); c.fill(); }
        c.restore();
        if (v.dead) continue; if (Math.hypot(x - v.x, y - v.y) > 26) continue;   // 冲出去了：血条和状态牌先不画，回到自己格子里再画（原来留在空格子上）
        const bw = cw - 6, hx = v.x - bw / 2, hy = v.y - 30 - ch / 2 - 9;
        c.fillStyle = 'rgba(12,9,7,.85)'; c.fillRect(hx - 1, hy - 1, bw + 2, 7); c.fillStyle = u.side ? '#d9482f' : '#4fb08a'; c.fillRect(hx, hy, bw * Math.max(0, v.hp / u.maxhp), 5);
        if (v.sh > 0) { c.fillStyle = 'rgba(239,213,140,.95)'; c.fillRect(hx, hy - 2.5, bw * Math.min(1, v.sh / u.maxhp * 2), 2); }
        let i = 0; for (const k in v.st) { if (i > 4) break; const qx = hx + 6 + i * 12.5; c.fillStyle = 'rgba(12,9,7,.8)'; c.beginPath(); c.arc(qx, hy + 15, 6.6, 0, TAU); c.fill(); c.fillStyle = ST3[k][1]; c.beginPath(); c.arc(qx, hy + 15, 5.6, 0, TAU); c.fill(); c.fillStyle = '#fff6e0'; c.font = `9px ${FT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(ST3[k][0], qx, hy + 15.5); if (v.st[k] > 1) { c.font = '700 8px Georgia,serif'; c.lineWidth = 2.4; c.strokeStyle = 'rgba(12,9,7,.95)'; c.strokeText(v.st[k], qx + 5, hy + 20); c.fillStyle = '#ffd27a'; c.fillText(v.st[k], qx + 5, hy + 20); } i++; }   // 灼烧叠了几层：右下角一个小数
        if (v.sun > 0) { const n = v.sun, r = 3.1, gap = Math.min(7.4, (cw - 6) / 9), y0 = v.y - 30 + ch / 2 + 9, x0 = v.x - (n - 1) * gap / 2; for (let j = 0; j < n; j++) { c.fillStyle = 'rgba(12,9,7,.85)'; c.beginPath(); c.arc(x0 + j * gap, y0, r + 1.2, 0, TAU); c.fill(); c.fillStyle = j === 8 ? '#fff0b0' : '#f2b04a'; c.beginPath(); c.arc(x0 + j * gap, y0, r, 0, TAU); c.fill(); } }   // 金乌攒的日：卡片底下一排小日头，不闪不动
        if (askU && u.side === 1 && u.id === selT) { c.fillStyle = H3.zhuL; c.beginPath(); c.moveTo(v.x - 7, hy - 16); c.lineTo(v.x + 7, hy - 16); c.lineTo(v.x, hy - 5); c.fill(); }
      }
      runFx(dt, 0);
      NUM = NUM.filter(n => { n.t += dt; const u = n.t / .85; if (u >= 1) return false; c.globalAlpha = u < .7 ? 1 : 1 - (u - .7) / .3; c.font = n.brush ? `${n.size}px ${FT}` : `700 ${n.size}px Georgia,"Times New Roman",serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; const y = n.y - 26 * (1 - Math.pow(1 - u, 2)); c.lineWidth = 3; c.strokeStyle = 'rgba(20,12,6,.9)'; c.strokeText(n.txt, n.x, y); c.fillStyle = n.col; c.fillText(n.txt, n.x, y); c.globalAlpha = 1; return true; });
      // 招名
      if (banner) { banner.t += dt; const u = banner.t / .8; if (u >= 1) banner = null; else { const v = banner.v, al = u < .1 ? u / .1 : u > .75 ? (1 - u) / .25 : 1, y = Math.max(TOPY + 16, v.y - 30 - v.ch / 2 - 26); c.globalAlpha = al; c.font = `19px ${FT}`; const tw = c.measureText(banner.n).width + 18, x = clamp(v.x, tw / 2 + 6, W - tw / 2 - 6);
          c.fillStyle = banner.charm ? '#b04a7a' : banner.ult ? H3.zhu : 'rgba(23,18,15,.92)'; c.fillRect(x - tw / 2, y - 14, tw, 28); c.strokeStyle = H3.jinL; c.lineWidth = 1; c.strokeRect(x - tw / 2 + 2, y - 12, tw - 4, 24); c.fillStyle = '#fff3d6'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(banner.n, x, y + 1); c.globalAlpha = 1; } }
      // 大招的招名（只有神品和首领有）：两边前排中间那条空道上滑出一条窄幅，一张小卡、一个招名，尾巴淡出去。不压暗、不挡卡片（用户：中间的横幅太抢眼，要有但别抢眼）
      if (cut) { cut.t += dt; const u = cut.t / cut.d; if (u >= 1) cut = null; else { const e = cut.u.side, lane = ROWY[0][0] - CHt - ROWY[1][0] - 12, hh = Math.max(26, Math.min(38, lane - 8)), yc = ROWY[1][0] + lane / 2, al = u < .1 ? u / .1 : u > .72 ? (1 - u) / .28 : 1, sl = (1 - ease(Math.min(1, u / .16))) * 70, LW = W * (cut.txt ? .96 : .64), sx = e ? -1 : 1;
        c.save(); c.translate(e ? W : 0, yc); c.scale(sx, 1); c.translate(-sl, 0); c.globalAlpha = al;
        c.fillStyle = lgrad(0, 0, LW, 0, [[0, 'rgba(23,18,15,.88)'], [.62, 'rgba(23,18,15,.8)'], [1, 'rgba(23,18,15,0)']]); c.fillRect(-10, -hh / 2, LW + 10, hh);
        c.fillStyle = lgrad(0, 0, LW, 0, [[0, 'rgba(239,213,140,.95)'], [.7, 'rgba(239,213,140,.6)'], [1, 'rgba(239,213,140,0)']]); c.fillRect(-10, -hh / 2, LW + 10, 1.2); c.fillRect(-10, hh / 2 - 1.2, LW + 10, 1.2);
        c.fillStyle = lgrad(0, 0, LW, 0, [[0, 'rgba(184,50,31,.9)'], [.5, 'rgba(184,50,31,.5)'], [1, 'rgba(184,50,31,0)']]); c.fillRect(-10, -hh / 2 + 3, LW * .8, 1.6);
        if (cut.txt) { c.save(); c.translate(14, 1); c.scale(sx, 1); c.font = `${Math.max(13, Math.round(hh * .44))}px ${FT}`; c.textAlign = e ? 'right' : 'left'; c.textBaseline = 'middle'; c.lineWidth = 3; c.strokeStyle = '#0c0907'; c.strokeText(cut.n, 0, 0); c.fillStyle = H3.jinL; c.fillText(cut.n, 0, 0); c.restore(); }
        else { const bh2 = hh + 12, bw2 = bh2 * CARD_W / CARD_H; c.save(); c.translate(12 + bw2 / 2, 0); c.scale(sx, 1); c.rotate(e ? .06 : -.06); c.fillStyle = 'rgba(0,0,0,.4)'; rrect(c, -bw2 / 2 + 2, -bh2 / 2 + 3, bw2, bh2, 3); c.fill(); c.drawImage(bcard(cut.u), -bw2 / 2, -bh2 / 2, bw2, bh2); c.restore();
          c.save(); c.translate(22 + bw2, 1); c.scale(sx, 1); c.font = `${Math.round(hh * .68)}px ${FT}`; c.textAlign = e ? 'right' : 'left'; c.textBaseline = 'middle'; c.lineWidth = 3; c.strokeStyle = '#0c0907'; c.strokeText(cut.n, 0, 0); c.fillStyle = H3.jinL; c.fillText(cut.n, 0, 0); c.restore(); }
        c.restore(); c.globalAlpha = 1; } }
    });
  }
  /* ---------- 下面的栏 ---------- */
  // 行动条（用户 12-07：「做个行动条出来，看起来舒服点」）：一条横轨，左端朱红的出手位，正在出手的那只放大站在上面；
  // 我方头像走轨道上半边、敌方走下半边，离左端越近越快轮到。只在每出一手、被拉条推条的时候一起滑一段，滑完就停，不一直动
  let AV = [], AVMAX = 12;
  function drawOrder(av, curId) {
    const el = $('#bt .order'); if (!el || !B) return;
    if (!el.querySelector('.abt')) { AVMAX = Math.max(...B.units.map(u => 1000 / u.spd)) * 1.04; el.innerHTML = '<i class="ab0"></i><div class="abt"></div>' + B.units.map(u => `<img class="at s${u.side ? 1 : 0}${u.boss ? ' bs' : ''}" data-u="${u.id}" src="${tokenURL3(u.k, u.side)}" alt="${u.name}">`).join(''); }
    if (av) AV = av.slice(); else if (!AV.length) AV = B.units.map(u => u.alive ? u.av : -1);
    const Wd = el.clientWidth || 360, x0 = 46, len = Wd - x0 - 26, lanes = [[], []];
    B.units.forEach(u => { const a = AV[u.id]; if (a >= 0 && u.id !== curId) lanes[u.side].push([u.id, x0 + Math.min(1, a / AVMAX) * len]); });
    for (const L of lanes) { L.sort((p, q) => p[1] - q[1]); for (let k = 1; k < L.length; k++) L[k][1] = Math.max(L[k][1], L[k - 1][1] + 15); const over = L.length ? L[L.length - 1][1] - (x0 + len) : 0; if (over > 0) for (let k = L.length - 1, lim = x0 + len; k >= 0; k--) { L[k][1] = Math.min(L[k][1], lim); lim = L[k][1] - 15; } }   // 同一边挨得太近的往后让一点，至少隔开 15，看得清谁在前
    const at = {}; lanes.forEach((L, sd) => L.forEach(([id, x]) => { at[id] = [x, sd ? 24 : 3]; }));
    for (const img of el.querySelectorAll('.at')) { const id = +img.dataset.u, a = AV[id], dead = a < 0;
      img.classList.toggle('dead', dead); img.classList.toggle('cur', id === curId);
      if (id === curId) img.style.transform = 'translate(4px,1px)'; else if (at[id]) img.style.transform = `translate(${at[id][0].toFixed(1)}px,${at[id][1]}px)`; }
  }
  function avSet(id, a) { if (AV.length) { AV[id] = a; drawOrder(null, cur); } }
  function drawTeam() { for (const v of V) { if (v.u.side) continue; const el = $(`#bt .tm[data-u="${v.u.id}"]`); if (!el) continue; el.classList.toggle('dead', !!v.dead); el.classList.toggle('cur', v.u.id === cur); el.querySelector('.hp i').style.width = Math.max(0, v.hp / v.u.maxhp * 100) + '%'; const rg = el.querySelector('.rg'); rg.firstChild.style.width = (v.rage || 0) + '%'; rg.classList.toggle('full', v.rage >= 100); } }
  function drawPlates(u, used, can) {
    const el = $('#bt .plates'); if (!el) return; const v = V[u.id];
    const mini = el.classList.contains('mini');   // 自动出招：只留一行招名（说明没人来得及看，手动的时候才用得上）
    el.innerHTML = `<div class="who"><span>${u.side ? '敌 · ' : ''}${u.name} · ${TYPES[u.ty][1]}${mini ? '' : ' · ' + u.kit.tal.n}</span><small>${can ? '点一招；先点敌人可以换目标' : mini ? '' : '手动'}</small></div>` + u.kit.mv.map((m, i) => { const ok = i === 0 || (i === 1 ? u.cd <= 0 : (v.rage || 0) >= 100);
      return `<button class="pl${i === 2 && (ok || used === 2) ? ' ult' : ''}${used === i ? ' use' : ''}${(can && !ok) || (!can && used >= 0 && used !== i) || (!can && used < 0 && !ok) ? ' off' : ''}" data-f="mv" data-i="${i}" ${can && ok ? '' : 'disabled'}>${shapeHTML(m.sh)}<b>${m.n}</b>${mini ? '' : `<small>${m.d}</small>${i === 1 && u.cd > 0 && used !== 1 ? `<em>还要${u.cd}回合</em>` : i === 2 && !ok && used !== 2 ? `<em>怒气${Math.round(v.rage || 0)}</em>` : ''}`}</button>`; }).join('');
  }
  function result(win) {
    SND.play(win ? 'win' : 'lose'); const ours = B.units.filter(u => u.side === 0), mx = Math.max(1, ...ours.map(u => u.dealt + u.healed)), ex = ctx && ctx.result ? ctx.result(win, B) : null;
    $('#res').innerHTML = `<div class="rs"><div class="big${win ? '' : ' lose'}">${ex && ex.big || (win ? '胜' : '负')}</div><h4>${ex && ex.h4 || (win ? '打赢了' : '没打过')} · 一共 ${B.turn} 手${ex ? '' : win ? ' · 换个阵再试试别的搭配' : ' · 换个站位，或者换一只上来'}</h4>${ex ? ex.html : ''}
      ${ours.slice().sort((a, b) => b.dealt + b.healed - a.dealt - a.healed).map((u, i) => `<div class="dm${i ? '' : ' top'}"><img src="${tokenURL3(u.k)}" alt=""><b>${u.name}</b><div class="b"><i style="width:${u.dealt / mx * 100}%"></i><u style="width:${u.healed / mx * 100}%"></u></div><span>${fmt(u.dealt)}${u.healed ? ' +' + fmt(u.healed) : ''}</span><em>${u.kills ? '斩' + u.kills : ''}</em></div>`).join('')}
      <div class="btns">${ex ? ex.btns : '<button class="btn" data-f="bz">换阵</button><button class="btn red" data-f="again">再打一次</button>'}</div></div>`;
    $('#res').classList.add('on');
  }
  function start() {
    tok++; fast = !!(ctx && ctx.auto && ctx.auto.skip); spd = [1, 1.5, 2].includes(S.set.spd) ? S.set.spd : S.set.spd > 2 ? 2 : 1;   // 倍速三档：1、1.5、2（老存档里的 3 倍收成 2 倍）
     EF = []; NUM = []; banner = cut = hl = null; cur = -1; askU = null; onPick = null; hitFx = null; $('#res').classList.remove('on');
    B = makeGrid(team.map(s => ({ ...s })), foe.team.map(s => ({ ...s, lv: foe.lv, mul: foe.mul, hpx: (s.hpx || 1) * (foe.hpx || 1) })), { manual: !!S.set.manual && !(ctx && ctx.auto), maxTurn: foe.maxTurn, raid: foe.raid, env: foe.env });
    const live = {}; for (const u of B.units) live[u.k + (u.aw ? 'a' : '') + (window.FONT_OK ? 'f' : '') + '@1.7'] = 1; for (const key in CARD3) if (key.endsWith('@1.7') && !live[key]) delete CARD3[key];   // 上一场的小卡片扔掉
    V = B.units.map(u => { const [x, y0] = pos(u.side, u.row, u.col), bs = bossS(u), sc = 1, y = bossY(u, y0, bs); return { u, x, y, sc, cw: CWd * bs, ch: CHt * bs, hp: u.hp, sh: 0, rage: u.rage, st: {}, alpha: 1, dead: 0, flash: 0, kick: 0, mo: null }; });
    $('#bt .plates').classList.toggle('mini', !(S.set.manual && !(ctx && ctx.auto))); $('#bt .team').innerHTML = V.filter(v => !v.u.side).map(v => `<div class="tm" data-u="${v.u.id}"><img src="${tokenURL3(v.u.k)}" alt="${v.u.name}"><div class="bars"><div class="hp"><i></i></div><div class="rg"><i></i></div></div></div>`).join('');
    drawPlates(B.units[B.order(1)[0]], -1); fit();   // 队伍条、招式牌都摆上以后再量画布：原来是空着量的，量出来比实际高，整个战场被压扁了一成半到两成
    { const bs = V.filter(v => v.u.bond && typeof BONDS !== 'undefined' && BONDS[v.u.k]).sort((a, b) => b.u.bond - a.u.bond || a.u.side - b.u.side); for (const v of bs.filter(v => v.u.bond === bs[0].u.bond)) pop(v, `${BONDS[v.u.k].n} ${v.u.bond}/5`); }   // 开场在神品头上报一声羁绊：只报最成型的那一套（辅助神品顶进来以后一队有两三套，全报太挤）
    for (const u of B.units) if (u.f.sun) V[u.id].sun = u.f.sun;   // 开场前发的事件不接，金乌开场带的九个日直接抄过来
    B.ev.length = 0; AV = []; { const oe = $('#bt .order'); if (oe) oe.innerHTML = ''; } drawTeam(); drawOrder(); drawPlates(B.units[B.order(1)[0]], -1); hud();
    if (foe.env && typeof HELL3 !== 'undefined' && !fast) { for (const u of B.units) if (u.side === 0) for (const k in u.st) V[u.id].st[k] = 1; cut = { txt: 1, u: { side: 1 }, n: HELL3[foe.env].n + ' · ' + HELL3[foe.env].rule, t: 0, d: 2.3 }; const my = tok; setTimeout(() => { if (my === tok) loop(my); }, 1250 / spd); }   // 炼狱：开打前窄幅上把这一处的规矩报一遍
    else loop(tok);
  }
  // 底下的招式牌：手动是三块带说明的大牌，自动只留一行招名，战场跟着高一截。换了以后画布和站位重新排一遍
  function fit() { const pl = $('#bt .plates'); if (!pl || !cv) return; pl.classList.toggle('mini', !(S.set.manual && !(ctx && ctx.auto)));
    const bw = cv.clientWidth || 360, bh = cv.clientHeight || 480; W = 360; H = Math.round(360 * bh / bw); K = Math.min(3, (window.devicePixelRatio || 1) * bw / 360); cv.width = Math.round(W * K); cv.height = Math.round(H * K); layout(); paintBg();
    for (const v of V) { const [x, y0] = pos(v.u.side, v.u.row, v.u.col), bs = bossS(v.u); v.x = x; v.y = bossY(v.u, y0, bs); v.cw = CWd * bs; v.ch = CHt * bs; } EF = []; }
  function hud() { const au = ctx && ctx.auto;   // 自动爬塔的时候：没有手动，多一个「停」；点了跳过就一路跳过
    $('#bt .hrow').innerHTML = `<h3>${foe.title || foe.n}</h3>${au ? `<button class="hb${au.stop ? ' on' : ''}" data-f="stop">${au.stop ? '打完就停' : '停'}</button>` : `<button class="hb${S.set.manual ? ' on' : ''}" data-f="mode">${S.set.manual ? '手动' : '自动'}</button>`}<button class="hb" data-f="spd">${spd}倍</button><button class="hb" data-f="skip">跳过</button><button class="hb" data-f="quit">撤</button>`; }
  function open(t, f, cx) {
    team = t; foe = f; ctx = cx || null; const el = $('#bt');
    el.innerHTML = `<div class="arena"><canvas></canvas><div class="hud"><div class="hrow"></div><div class="order"></div></div></div><div class="team"></div><div class="plates"></div><div id="res"></div>`; el.classList.add('on');
    cv = el.querySelector('canvas'); g = cv.getContext('2d'); V = []; if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } start();
  }
  function close() { tok++; cancelAnimationFrame(raf); raf = 0; cv = null; $('#bt').classList.remove('on'); $('#bt').innerHTML = ''; render(); }
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-f]');
    if (!el) { if (cv && e.target === cv && askU) { const b = cv.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * W, y = (e.clientY - b.top) / b.height * H; let best = null, bd = CHt * .62; for (const v of V) { if (v.dead || !v.u.side) continue; const d = Math.hypot(v.x - x, v.y - 34 * v.sc - y); if (d < bd) { bd = d; best = v; } } if (best) { selT = best.u.id; SND.play('tap'); } } return; }
    const f = el.dataset.f; SND.play('tap');
    if (f === 'mv') { if (onPick) onPick(+el.dataset.i); }
    else if (f === 'mode') { S.set.manual = S.set.manual ? 0 : 1; saveYB(); hud(); fit(); if (cur >= 0 && !onPick) drawPlates(B.units[cur], -1); if (!S.set.manual && onPick) { const u = askU; onPick = null; askU = null; B.manual = false; B.input(B.ai(u)); loop(tok); } }
    else if (f === 'spd') { spd = spd === 1 ? 1.5 : spd === 1.5 ? 2 : 1; S.set.spd = spd; saveYB(); hud(); }
    else if (f === 'stop') { if (ctx && ctx.auto) { ctx.auto.stop = ctx.auto.stop ? 0 : 1; hud(); } }
    else if (f === 'skip') { fast = true; if (ctx && ctx.auto) ctx.auto.skip = 1; EF = []; NUM = []; if (onPick) { const u = askU; onPick = null; askU = null; B.manual = false; B.input(B.ai(u)); loop(tok); } }
    else if (f === 'quit' || f === 'bz') { const cx = ctx; close(); if (cx && cx.quit) cx.quit(); }
    else if (f === 'again') start();
    else if (f === 'back') { const cx = ctx; close(); if (cx && cx.back) cx.back(); }
    else if (f === 'next') { const cx = ctx; close(); if (cx && cx.next) cx.next(); }
  });
  return { open, close, get B() { return B; }, get cut() { return cut; }, get asking() { return !!askU; } };
})();
