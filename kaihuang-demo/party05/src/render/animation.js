/* ================= 妖物的攻击动作（画面·续）：黑水玄宫、幽都山、幽都狱、涿鹿之野 =================
   甲加的。写法全照 41_anim.js（己）：一个动作 = AN[名字] = { R 收招多长, pose 姿势, under 地上的, over 身上的, hit 打在人身上的 }，
   全是「抬手后过了 t 秒」的函数——没有状态、不用内核的随机数，所以样板图能把时间拨到任何一拍去截。哪一招用哪个动作写在 16_anim.js 的 anSet 行里。
   这里的新动作：
     獠牙   梼杌：低头把獠牙别到一边，猛一甩头，两道象牙白的弧从下往上扫过去，带起碎石
     吞吸   饕餮：后仰张嘴，再压低身子贴着地一直吸（风线、尘土往嘴里卷），完了一口吞下、肚子一鼓
     坍缩   浑沌：身子鼓起来，墨点往里聚，猛地一缩，一圈圈暗紫的圈往里收（被点的人脚下也收一圈）
     旋舞   浑沌：一拍一跳、一拍一转身，两条丹红的舞带绕着身子；最后整个转一圈
     唤群   蜂君：悬起来浑身发颤，金黑的小蜂从身上涌出来，打着旋飞散
     嗡鸣   蜂君：越振越快、越抖越凶，金点往身子里聚；读完全身一震，金圈荡开
     翘尾   蜂君：尾针朝天一翘一抖，毒针往上射出去，再从天上扎进圈里（圈到点的特效 needle）
     盾冲   戍魁：大盾顶在前面，低头刨地，冲出去；撞到头盾上一颗星
     投戈   戍魁：往后一仰、举起短戈，扔出去，戈划着弧扎进圈里
     戈刺   戍魁的普通攻击：往后一收，长戈直直捅出去
     扇翅   穷奇：人立起来张翅，猛往下一扇，一道道风弧往前荡
     腾跃   穷奇的腾空：伏低，一扇翅膀跳上狱墙
     潜入   猰貐的潜渊：昂头，一头扎进弱水（身子往下缩没了）；到点从圈里破水而出、张嘴就咬
     幻身   九尾狐：化烟落地，身子打着转显出来，九点狐火绕身一圈再炸开
     尾扫   九尾狐的狐尾扫：拧身一转，三道尾弧只扫面前那片扇形，弧边一线青绿狐火
     飞扑   乌鬣的猛扑：伏低、屁股扭两下，整个腾空扑过去，落地一爪
     啃食   洪彘的啖尸：低头一下一下啃地上的尸骨，碎骨渣崩起来，身上冒绿点；读完抬头
     叼起   蛊雕的掠食：一探身叼住人，扇着翅膀悬到半空（被叼的人画在 45_mech4.js）
     抖羽   蛊雕的角羽：张翅浑身一抖，带角的黑羽往天上射出去（落下来的那部分画在 45_mech4.js）
     落地   （内部用）蛊雕松口或摔人以后从半空落回来
   —— 幽都狱第二步（乙 0.9.7 的三只新首领、饕餮三阶段）——
     翻泥   鼍的沉泥：打个滚，泥浆溅一圈
     喷泥   鼍的喷泥：头转过去、肚子一鼓一鼓越胀越大、嘴边冒泥泡（5 秒），到点一股泥浆顺着线冲出去
     擂鼓   鼍的鼍鼓：人立起来，砸下去敲一下肚皮（一圈声浪）；还有下一下就再立起来
     双啄   鸓的双首齐啄：两个头一起往后缩、越抖越急，一起啄出去，人身上两颗星
     四目   颙的四目：浮起来，脸上四只金眼一点点睁开，到点一闪、金光往前射
   —— 天倾墟（寅的第二个团本；这三个由 45_mech7.js 的 mech7Events 直接 anStart）——
     刨地   犀渠的抵角：预警那几秒低头、前蹄一下一下刨地（土往后扬），鼻子喷白气，越刨越急
     猛扇   鲲鹏的坠海：两只翅膀张开，接着一下一下猛扇（画像自己的翅膀，把它的钟拨快），风浪往下压、海水溅起来
     齐啸   相柳的九首齐啸：先往下一缩，九个头一点点仰起来（整个往上拉长），到点九处一起叫
   另外三处小接头（都是外面包一层，不改 41_anim.js）：
   - anTick：「饥饿」的事件不带招式名，按 k 认；掠食松口 / 摔人时从半空落回来；只带 ids 的点名招，动作对准头一个被点的人。
   - anZone：多一种圈到点的特效 needle（螫雨的毒针）。
   - anIdle：穷奇蹲在狱墙上的时候（内核一直给它一点晕好让它不动）不画转星星，画蹲着；鼍躺在泥里（mudIn）的时候半陷下去。
   - anPose：鼍躺在泥里时，不管在做什么动作都压低、压扁一点（半陷在泥里）。
   - 幽都狱第二步的事件：鼍鼓每一下（ydBeat）、吃小鼍（ydEat）、喷泥到点（ydSludgeBoom，把喷的方向对准泥浆线）、饕餮换阶段（ydPhase，招式名是一组）、泉眼冒出来（ydSprings，颙的大旱一声）都按 k 认。 */
const AN2C = { ivory: '#efe2c0', bronze: '#b8894a', shaft: '#7a5a34', voidD: '#3a2244', voidL: '#9a6ac0', fox: '#8fe8d0', foxV: '#b8a8e8', water: '#4f8fb8', waterL: '#bfe4f4', bee: '#d9a514', wind: '#d4e2cc', wind2: '#9ab8a0', heal: '#cfe8b0', ribbon: '#c8452d' };
/* 正脸画的（嘴在脸正中、不朝一边）：头的位置补进 AN_HEAD；吞吸不再叠一张侧脸的嘴，改在它自己的嘴前画旋涡，风线从四面八方往里收 */
const AN_FRONT = { taotieB: 1 }; Object.assign(AN_HEAD, { taotieB: [.5, .2], yong: [.74, .54] });
const AN_EYE_AT = { taotieB: [.5, .74] };      /* 别的首领借四目：四只金眼长在哪儿（饕餮的嘴是 AN_HEAD，眼要画在额头上） */
const AN_EYES = { yong: [[2.4, -1.9], [-.5, -.5], [-2.9, 1.2], [1.4, 1.6]] };      /* 颙脸上四只眼（以头为中心、按眼的大小算，朝左时的样子） */
const AN_GRAB_H = 92;      /* 掠食：叼起人以后悬多高（世界里的距离），正好让 45_mech4.js 画的爪子和被叼的人挂在它脚下 */

/* ---------- 零件 ---------- */
/* 一支戈：木杆，头上一截青铜的直刃，再朝一边伸出一片横刃 */
function fxGe(c, x0, y0, x1, y1, Z) {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, px = -uy, py = ux, w = 1.9 * Z;
  c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = ANC.ink; c.lineWidth = w + 2.4; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1 - ux * 5 * Z, y1 - uy * 5 * Z); c.stroke(); c.strokeStyle = AN2C.shaft; c.lineWidth = w; c.stroke();
  const hx = x1 - ux * 9 * Z, hy = y1 - uy * 9 * Z; c.fillStyle = AN2C.bronze; c.strokeStyle = ANC.ink; c.lineWidth = 1.2;
  c.beginPath(); c.moveTo(x1 + ux * 3 * Z, y1 + uy * 3 * Z); c.lineTo(hx + px * 2.6 * Z, hy + py * 2.6 * Z); c.lineTo(hx - px * 2.6 * Z, hy - py * 2.6 * Z); c.closePath(); c.fill(); c.stroke();
  if (typeof KH_DETAIL === 'undefined' || KH_DETAIL) {
    c.save(); c.clip(); c.fillStyle='rgba(255,240,193,.52)';
    c.beginPath();c.moveTo(hx+px*2.6*Z,hy+py*2.6*Z);c.lineTo(x1+ux*3*Z,y1+uy*3*Z);c.lineTo(hx,hy);c.fill();c.restore()
  }
  c.beginPath(); c.moveTo(hx + px * 2 * Z + ux * 2 * Z, hy + py * 2 * Z + uy * 2 * Z); c.lineTo(hx + px * 10 * Z - ux * 1 * Z, hy + py * 10 * Z - uy * 1 * Z); c.lineTo(hx + px * 9 * Z - ux * 4.5 * Z, hy + py * 9 * Z - uy * 4.5 * Z); c.lineTo(hx + px * 2 * Z - ux * 3 * Z, hy + py * 2 * Z - uy * 3 * Z); c.closePath(); c.fill(); c.stroke();
}
/* 大盾：椭圆的木盾，一圈金边、两道兽面眉、一点朱红的盾心（照着凿齿画像上那面盾的颜色） */
function fxShield(c, x, y, s, dir, rot) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(dir, 1); c.lineJoin = 'round';
  c.beginPath(); c.ellipse(0, 0, s * .68, s, 0, 0, TAU); c.fillStyle = '#3a2a1c'; c.fill(); c.strokeStyle = ANC.ink; c.lineWidth = 2.2; c.stroke();
  if (typeof KH_DETAIL === 'undefined' || KH_DETAIL) {
    c.save(); c.clip(); c.scale(s,s);
    c.fillStyle='rgba(207,152,77,.28)';c.beginPath();c.moveTo(-.64,.87);c.lineTo(-.49,-.84);c.lineTo(-.31,-.86);c.lineTo(-.42,.31);c.lineTo(-.27,.85);c.fill();
    c.fillStyle='rgba(12,7,12,.38)';c.beginPath();c.moveTo(.35,-.91);c.quadraticCurveTo(.53,.32,-.37,.94);c.lineTo(.82,1);c.lineTo(.75,-1);c.fill();c.restore()
  }
  c.beginPath(); c.ellipse(0, 0, s * .52, s * .82, 0, 0, TAU); c.strokeStyle = ANC.gold; c.lineWidth = 1.7; c.stroke();
  c.strokeStyle = ANC.gold; c.lineWidth = 1.3; for (const sg of [-1, 1]) { c.beginPath(); c.moveTo(-s * .3, sg * s * .36); c.quadraticCurveTo(0, sg * s * .52, s * .3, sg * s * .36); c.stroke() }
  c.beginPath(); c.arc(0, 0, s * .17, 0, TAU); c.fillStyle = ANC.red; c.fill(); c.strokeStyle = ANC.ink; c.lineWidth = 1; c.stroke();
  c.beginPath(); c.ellipse(-s * .28, -s * .42, s * .09, s * .26, -.35, 0, TAU); c.fillStyle = 'rgba(239,230,211,.28)'; c.fill(); c.restore();
}
/* 小蜂：金身、一道墨纹、墨头，两片纸白的翅膀扇着 */
function fxBee(c, x, y, s, ang, t, i) {
  c.save(); c.translate(x, y); c.rotate(ang); const fl = Math.sin(t * 70 + i * 1.7) * .35;
  c.fillStyle = 'rgba(244,236,214,.8)'; c.beginPath(); c.ellipse(-s * .25, -s * .85, s * .42, s * (.8 + fl), -.45, 0, TAU); c.fill(); c.beginPath(); c.ellipse(s * .2, -s * .85, s * .42, s * (.8 - fl), .45, 0, TAU); c.fill();
  c.beginPath(); c.ellipse(0, 0, s * 1.15, s * .72, 0, 0, TAU); c.fillStyle = AN2C.bee; c.fill(); c.strokeStyle = ANC.ink; c.lineWidth = 1; c.stroke();
  if (typeof KH_DETAIL === 'undefined' || KH_DETAIL) {
    c.save();c.clip();c.fillStyle='rgba(90,37,8,.36)';c.beginPath();c.ellipse(0,s*.62,s*1.15,s*.43,0,0,TAU);c.fill();c.restore()
  }
  c.fillStyle = ANC.ink; c.fillRect(-s * .4, -s * .66, s * .32, s * 1.32); c.beginPath(); c.arc(s * 1.05, 0, s * .45, 0, TAU); c.fill(); c.restore();
}
/* 狐火：一朵往上飘的青绿火苗，心里一点白 */
function fxFoxFire(c, x, y, s, t, i, col) {
  const fl = 1 + Math.sin(t * 17 + i * 2.1) * .14; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(x, y - s * 1.9 * fl); c.quadraticCurveTo(x + s * 1.05, y - s * .3, x, y + s * .7); c.quadraticCurveTo(x - s * 1.05, y - s * .3, x, y - s * 1.9 * fl); c.closePath();
  c.fillStyle = col || AN2C.fox; c.fill(); c.strokeStyle = ANC.ink; c.lineWidth = 1; c.stroke(); c.beginPath(); c.arc(x, y, s * .36, 0, TAU); c.fillStyle = ANC.paper; c.fill();
}
/* 角羽：黑褐的一根羽毛，羽根上一截象牙白的弯角 */
function fxQuill(c, x, y, s, rot) {
  c.save(); c.translate(x, y); c.rotate(rot); c.lineJoin = 'round';
  c.beginPath(); c.moveTo(0, s * 1.2); c.lineTo(0, s * 2.6); c.strokeStyle = 'rgba(239,230,211,.55)'; c.lineWidth = 1.6; c.stroke();      /* 身后一道白的，飞起来看得见 */
  c.beginPath(); c.moveTo(0, s); c.quadraticCurveTo(-s * .34, 0, 0, -s); c.quadraticCurveTo(s * .34, 0, 0, s); c.closePath(); c.fillStyle = '#6a5446'; c.fill(); c.strokeStyle = ANC.ink; c.lineWidth = 1.2; c.stroke(); c.beginPath(); c.moveTo(0, s * .9); c.lineTo(0, -s * .8); c.strokeStyle = '#b5a990'; c.lineWidth = .9; c.stroke();
  c.beginPath(); c.moveTo(-s * .13, -s * .82); c.quadraticCurveTo(s * .2, -s * 1.2, 0, -s * 1.5); c.lineTo(s * .13, -s * .82); c.closePath(); c.fillStyle = AN2C.ivory; c.fill(); c.stroke(); c.restore();
}
/* 一根骨头：两头各两个圆疙瘩 */
function fxBone(c, x, y, s, rot) {
  c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = '#e8dcc0'; c.strokeStyle = ANC.ink; c.lineWidth = 1.1;
  c.beginPath(); c.rect(-s, -s * .16, s * 2, s * .32); c.fill(); c.stroke(); for (const sx of [-1, 1]) for (const sy of [-1, 1]) { c.beginPath(); c.arc(sx * s, sy * s * .2, s * .24, 0, TAU); c.fill(); c.stroke() }
  c.fillRect(-s * .92, -s * .13, s * 1.84, s * .26); c.restore();
}
/* 往上飘的小十字（回血的绿点） */
function fxMotes(c, x, y, t, n, R, up, col, sd) {
  if (FX.low) n = Math.ceil(n / 2); c.lineCap = 'round';
  for (let i = 0; i < n; i++) { const ph = (t * (.6 + hsh(i, sd) * .5) + hsh(i, sd + 3)) % 1, px = x + (hsh(i, sd + 5) - .5) * 2 * R, py = y - ph * up, s = (1 - ph) * 2.6 + 1.2; c.globalAlpha = Math.sin(ph * PI) * .95; c.beginPath(); c.moveTo(px - s, py); c.lineTo(px + s, py); c.moveTo(px, py - s); c.lineTo(px, py + s); c.strokeStyle = ANC.ink; c.lineWidth = 3; c.stroke(); c.strokeStyle = col; c.lineWidth = 1.5; c.stroke() }
  c.globalAlpha = 1;
}
/* 毒针（螫雨）：到点之前几根针从天上扎下来，到点插在地上抖一下 */
function fxNeedle(c, wx, wy, r, age, pre, LY) {
  const Z = VIEW.z, sd = Math.round(wx * .29 + wy * .13), L = 22 * Z, up = age >= 0;
  if (LY !== 2) { if (up && age <= .8) { fxRing(c, wx, wy, r * .2, r * 1.05, age, .4, '#c9d98a'); fxDust(c, wx, wy, age, { n: 6, sp: r * .8, r: 4.5, seed: sd, life: .4, col: '#a8b878' }) } return }
  if (up && age > .8) return; c.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * TAU + hsh(i, sd) * 2, d = i ? r * (.3 + hsh(i, sd + 1) * .35) : 0, h = up ? 0 : Math.pow(1 - pre, 1.5) * (220 + i * 36), p = anS(wx + Math.cos(a) * d, wy + Math.sin(a) * d, h), tilt = (hsh(i, sd + 3) - .5) * (up ? .5 + Math.sin(age * 40) * .15 * (1 - c01(age / .3)) : .2);
    c.globalAlpha = up ? (age > .5 ? 1 - (age - .5) / .3 : 1) : c01(pre * 4); const tx = p[0] + Math.sin(tilt) * L, ty = p[1] - Math.cos(tilt) * L;
    c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(tx, ty); c.strokeStyle = ANC.ink; c.lineWidth = 4; c.stroke(); c.strokeStyle = AN2C.bee; c.lineWidth = 2; c.stroke();
    c.beginPath(); c.arc(p[0], p[1], 2 * Z, 0, TAU); c.fillStyle = '#6f8a3c'; c.fill(); c.strokeStyle = ANC.ink; c.lineWidth = .9; c.stroke();
  }
  c.globalAlpha = 1;
}
/* 屏幕上一点身子中间（按包围盒比例） */
const anMid = (P, fy) => anPt(P, .5, fy === undefined ? .5 : fy);

/* ---------- 动作 ---------- */
Object.assign(AN, {
  /* 獠牙（梼杌的獠牙横扫）：低头、把獠牙别到一边，后腿刨着；猛一甩头，两道象牙白的弧从下往上扫过去，扫到头崩起碎石 */
  獠牙: { R: .55,
    pose(an, t, P) {
      const W = an.W, S = an.sz, L = Math.min(.15, W * .5);
      if (t < W - L) { const a = anAnt(t, W - L); P.rot = .2 * a; P.pv = 1; P.fx = -8 * S * a; P.sx = 1 - .08 * a; P.sy = 1 - .06 * a; P.jx = Math.sin(t * 46) * .9 * a * c01(t / W + .2) }
      else if (t < W) { const p = eOut((t - W + L) / L); P.rot = lerp(.2, -.24, p); P.pv = 2; P.fx = lerp(-8 * S, 14 * S, p); P.sx = lerp(.92, 1.14, p); P.sy = lerp(.94, 1.03, p); P.up = Math.sin(p * PI) * 4 * an.sq }
      else { const v = eIO(c01((t - W) / an.R)); P.rot = -.24 * (1 - v); P.pv = -1; P.fx = 14 * S * (1 - v); P.sx = lerp(1.14, 1, v); P.sy = lerp(1.03, 1, v) }
    },
    under(c, an, t) {
      const W = an.W, d = t - W, sd = an.n & 1 ? 1 : -1, half = (an.half || .9) * .94, R = (an.rr || an.r + 90) * .8, ea = an.ang + half * sd, ex = an.x0 + Math.cos(ea) * R, ey = an.y0 + Math.sin(ea) * R;
      if (d < 0) { const i = Math.floor(t / .3); fxDust(c, an.x0 - Math.cos(an.ang) * an.r * .7, an.y0 - Math.sin(an.ang) * an.r * .7, t - i * .3, { n: 2, sp: 22 * an.sz, ang: an.ang + PI, half: .5, r: 4 * an.sq, seed: i + an.n, life: .3, al: .6 }) }
      fxRocks(c, ex, ey, d - .04, { n: 8, sp: 70 * an.sq, vz: 200, r: 3.6 * an.sq, seed: an.n + 2, ang: ea + PI / 2 * sd, half: .8 }); fxDust(c, ex, ey, d - .04, { n: 6, sp: 50 * an.sq, r: 6 * an.sq, seed: an.n, ang: ea + PI / 2 * sd, half: .8 });
    },
    over(c, an, t, P) {
      const W = an.W, L = Math.min(.15, W * .5), sd = an.n & 1 ? 1 : -1, half = (an.half || .9) * .94, R = (an.rr || an.r + 90) * .86, Z = VIEW.z;
      fxSweep(c, an.x0, an.y0, R, an.ang - half * sd, an.ang + half * sd, (t - (W - L)) / (L + .06), c01((t - W - .07) / .26), 30 * an.sq * Z, 10 * an.sq, 2, { col: AN2C.ivory, edge: ANC.gold, tail: 1.6 });
    } },

  /* 吞吸（饕餮的吞噬）：后仰、吸一口气、嘴越张越大（内核预警那 1.2 秒）；然后压低身子嘴贴着地一直吸，风线和尘土往嘴里卷；吸完一口吞下，肚子一鼓 */
  吞吸: { R: .7,
    pose(an, t, P) {
      const W = an.W, S = an.sz, w0 = Math.min(1.2, W * .3);
      if (t < w0) { const a = anAnt(t, w0); P.rot = -.2 * a; P.pv = -1; P.fx = -9 * S * a; P.sy = 1 + .08 * a; P.sx = 1 - .04 * a; P.jx = Math.sin(t * 40) * .7 * (t / w0) }
      else if (t < W) { const k = eOut(c01((t - w0) / .25)), pul = Math.sin(t * 9) * .025; P.rot = lerp(-.2, .1, k); P.pv = 1; P.fx = lerp(-9, 5, k) * S; P.sx = 1.06 + pul; P.sy = .95 - pul; P.jx = Math.sin(t * 50) * 1.1 }
      else { const v = c01((t - W) / an.R), q = Math.sin(c01(v * 1.6) * PI); P.sx = 1 + .17 * q; P.sy = 1 + .1 * q; P.rot = .1 * (1 - c01(v * 2)); P.pv = 1; P.fx = 5 * S * (1 - v) }
    },
    under(c, an, t) {
      const W = an.W, w0 = Math.min(1.2, W * .3); if (t < w0 * .6 || t > W) return; const hx = an.x0 + Math.cos(an.ang) * an.r, hy = an.y0 + Math.sin(an.ang) * an.r, n = FX.low ? 6 : 12, R0 = an.r + 230, Z = VIEW.z;      /* 地上的尘土一团团往嘴前卷 */
      c.lineWidth = 1.1; c.strokeStyle = ANC.ink; c.fillStyle = ANC.dust;
      for (let i = 0; i < n; i++) { const ph = (t * .9 + hsh(i, an.n)) % 1, a = an.ang + (hsh(i, an.n + 2) - .5) * 2.6, r = lerp(R0, 0, eIn(ph)), p = anS(hx + Math.cos(a) * r, hy + Math.sin(a) * r, 4 + ph * 14), s = (2.5 + 4 * (1 - ph)) * Z * an.sq * .7; c.globalAlpha = Math.sin(ph * PI) * .85; c.beginPath(); c.arc(p[0], p[1], s, 0, TAU); c.fill(); c.stroke() }
      c.globalAlpha = 1; fxRing(c, hx, hy, 150, 30, (t - w0) % .7, .7, ANC.dust);
    },
    over(c, an, t, P, u) {
      const W = an.W, w0 = Math.min(1.2, W * .3), Z = VIEW.z, h = anHead(P, u), s = P.bh * .17, d = t - W;
      const open = t < w0 ? eOut(c01(t / w0)) : t < W ? 1 : 1 - eOut(c01(d / .12)), front = AN_FRONT[an.id];
      if (front) { if (open > .04) { c.lineCap = 'round'; for (let i = 0; i < 3; i++) { const r = s * (.5 + i * .4) * open, a0 = -t * (9 - i * 2) * P.dir + i * 2.1; c.beginPath(); c.ellipse(h[0], h[1], r, r * .55, 0, a0, a0 + 3.6); c.strokeStyle = ANC.ink; c.lineWidth = 5; c.stroke(); c.strokeStyle = i % 2 ? '#7a1612' : ANC.paper; c.lineWidth = 2; c.stroke() } } }      /* 自己的嘴前一个旋涡 */
      else if (open > .04) fxMaw(c, h[0], h[1], s, open, P.dir, P.th);
      if (t < w0 * .6 || t > W) return; const n = FX.low ? 7 : 14, R0 = (120 + 50 * an.sq) * Z; c.lineCap = 'round';      /* 风线：从四下往嘴里收 */
      for (let i = 0; i < n; i++) { const ph = (t * 1.7 + hsh(i, an.n + 5)) % 1, a = front ? (i + hsh(i, an.n + 6) * .6) / n * TAU : (P.dir > 0 ? 0 : PI) + (hsh(i, an.n + 6) - .5) * 2.8, r = R0 * (1 - eIn(ph)) + s * .6, l = (16 + 22 * (1 - ph)) * Z, x0 = h[0] + Math.cos(a) * r, y0 = h[1] + Math.sin(a) * r * .7, x1 = h[0] + Math.cos(a) * (r + l), y1 = h[1] + Math.sin(a) * (r + l) * .7;
        c.globalAlpha = Math.sin(ph * PI) * .9; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.strokeStyle = ANC.ink; c.lineWidth = 4; c.stroke(); c.strokeStyle = ANC.paper; c.lineWidth = 1.8; c.stroke() }
      c.globalAlpha = 1;
    } },

  /* 坍缩（浑沌）：身子一鼓一鼓地胀起来，墨点往身子里聚；猛地一缩，一圈圈暗紫的圈往里收；被点的那人脚下也收一圈（全团往那儿挤） */
  坍缩: { R: .6, W0: .3,
    pose(an, t, P) {
      const W = an.W; if (t < W) { const a = anAnt(t, W), u = t / W; P.sx = 1 + .12 * a + Math.sin(t * 26) * .02 * u; P.sy = 1 + .1 * a; P.up = 3 * a * an.sq; P.jx = Math.sin(t * 46) * u * 1.2 }
      else { const v = c01((t - W) / an.R), k = eOut(c01((t - W) / .1)), back = eIO(c01((v - .3) / .7)); P.sx = lerp(lerp(1.12, .8, k), 1, back); P.sy = lerp(lerp(1.1, .84, k), 1, back); P.jx = Math.sin(t * 60) * 2 * (1 - v) }
    },
    under(c, an, t) {
      const d = t - an.W, R = an.r + 170 * Math.min(an.sq, 1.6); fxRing(c, an.x0, an.y0, R, an.r * .4, d, .4, AN2C.voidL); fxRing(c, an.x0, an.y0, R * .8, an.r * .3, d - .1, .38, AN2C.voidD);
      if (an.tu) { const R2 = (an.a && an.a.r) || 110; fxRing(c, an.tu.x, an.tu.y, R2 * 1.5, R2 * .3, d - .05, .45, AN2C.voidL); fxRing(c, an.tu.x, an.tu.y, R2 * 1.2, R2 * .2, d - .18, .42, AN2C.voidD) }
    },
    over(c, an, t, P) {
      const m = anMid(P, .5), Z = VIEW.z, d = t - an.W; if (d < 0) fxGather(c, m[0], m[1], t / an.W, t, AN2C.voidD, 44 * an.sq * Z, 1.6); else fxStar(c, m[0], m[1], d, 34 * an.sq * Z, AN2C.voidL, .26);
    } },

  /* 旋舞（浑沌的乱舞）：「是识歌舞」——一拍一跳、一拍一转身，两条舞带绕着身子；读完整个转一圈，舞带扫成一个圈 */
  旋舞: { R: .55,
    pose(an, t, P) {
      const W = an.W, a = anAnt(t, Math.max(.3, W * .2));
      if (t < W - .3) { const n = Math.floor(t / .5), b = (t - n * .5) / .5, turn = eIO(c01((b - .55) / .45)), cs = Math.cos(PI * (n + turn)); P.sx = (cs < 0 ? -1 : 1) * Math.max(.24, Math.abs(cs)); P.up = Math.sin(b * PI) * 7 * an.sq * a; P.rot = Math.sin(t * PI * 2) * .07 * a; P.sy = 1 - .06 * Math.max(0, Math.cos(b * PI * 2)) * a }
      else if (t < W + .04) { const q = c01((t - W + .3) / .34), cs = Math.cos(q * TAU), n = Math.floor((W - .3) / .5); P.sx = (cs < 0 ? -1 : 1) * Math.max(.22, Math.abs(cs)) * (n % 2 ? -1 : 1); P.up = Math.sin(q * PI) * 9 * an.sq }
      else { const v = c01((t - W) / an.R), q = Math.sin(c01(v * 2) * PI); P.sx = 1 + .1 * q; P.sy = 1 - .12 * q }
    },
    under(c, an, t) {
      const W = an.W; if (t < W - .3) { const i = Math.floor(t / .5); fxDust(c, an.x0, an.y0, t - i * .5 - .48, { n: 4, sp: an.r + 16, r: 4.5 * an.sq, seed: i + an.n, life: .4, rise: .4, al: .7 }) }
      const d = t - W; fxRing(c, an.x0, an.y0, an.r, an.r + 120 * Math.min(an.sq, 1.5), d, .45, ANC.gold); fxRing(c, an.x0, an.y0, an.r * .8, an.r + 80, d - .1, .45, AN2C.ribbon);
    },
    over(c, an, t, P) {
      const W = an.W, Z = VIEW.z, m = anMid(P, .45), rx = P.bw * .62, ry = P.bh * .3, pt = (q, r) => [m[0] + Math.cos(q) * r, m[1] + Math.sin(q) * r * ry / rx];
      if (t < W - .3) { const s = t * 5.5 * P.dir; fxCres(c, pt, rx, s - 2.2, s, 1, 0, 9 * Z, { col: AN2C.ribbon, edge: ANC.gold, tail: 2.2, al: .9 }); fxCres(c, pt, rx * .85, s + PI - 2, s + PI, 1, 0, 7 * Z, { col: ANC.gold, edge: AN2C.ribbon, tail: 2, al: .9 }) }
      else { const d = t - W; fxSweep(c, an.x0, an.y0, an.r + 70, an.ang, an.ang + TAU * 1.02 * P.dir, (t - W + .3) / .34, c01((d - .05) / .25), 16 * an.sq * Z, 12, 0, { col: AN2C.ribbon, edge: ANC.gold, tail: 2.4 }) }
    } },

  /* 唤群（蜂君的唤蜂）：悬起来浑身发颤，小蜂从身上一只只钻出来绕着它转；读完一下子打着旋飞散 */
  唤群: { R: .8,
    pose(an, t, P) {
      const W = an.W; if (t < W) { const a = anAnt(t, W), u = t / W; P.up = (6 + 6 * u) * a * an.sq + Math.sin(t * 9) * 2 * a; P.jx = Math.sin(t * 64) * (.6 + 1.4 * u) * a; P.rot = -.08 * a; P.pv = -1; P.sy = 1 + .04 * Math.sin(t * 30) * a }
      else { const v = c01((t - W) / an.R), q = Math.sin(c01(v * 2) * PI); P.up = 12 * an.sq * (1 - eIO(v)); P.rot = -.08 - .12 * q; P.pv = -1; P.sy = 1 + .08 * q; P.jx = Math.sin(t * 64) * 1.5 * (1 - v) }
    },
    over(c, an, t, P) {
      const W = an.W, Z = VIEW.z, m = anMid(P, .5), n = FX.low ? 5 : 9, s = 2.8 * Z * Math.min(an.sq, 1.5), d = t - W;
      for (let i = 0; i < n; i++) {
        const born = W * .2 + i / n * W * .7; if (t < born) continue; const age = t - born, a0 = hsh(i, an.n) * TAU + age * (5 + hsh(i, 3) * 3) * (i % 2 ? 1 : -1);
        let r = Math.min(1, age / .3) * P.bw * (.45 + hsh(i, 5) * .25), al = 1; if (d > 0) { r += eOut(c01(d / an.R)) * 150 * Z * (.6 + hsh(i, 7) * .6); al = 1 - c01((d - an.R * .5) / (an.R * .5)) }
        if (al <= 0) continue; const x = m[0] + Math.cos(a0) * r, y = m[1] + Math.sin(a0) * r * .55 - (d > 0 ? d * 40 * Z : 0); c.globalAlpha = al; fxBee(c, x, y, s, (i % 2 ? 1 : -1) * .3 + (Math.cos(a0) < 0 ? PI : 0), t, i); c.globalAlpha = 1;
      }
      if (d >= 0) { fxWaves(c, m[0] + P.dir * P.bw * .3, m[1], P.dir > 0 ? 0 : PI, d, { n: 3, gap: .1, sp: 40 * Z, life: .4, half: .7, col: AN2C.bee }); fxWaves(c, m[0] - P.dir * P.bw * .3, m[1], P.dir > 0 ? PI : 0, d, { n: 3, gap: .1, sp: 40 * Z, life: .4, half: .7, col: AN2C.bee }) }
    } },

  /* 嗡鸣（蜂君）：悬着越振越快、越抖越凶，地上一圈圈越来越密，金点往身子里聚；读完全身一震，金圈荡开 */
  嗡鸣: { R: .6,
    pose(an, t, P) {
      const W = an.W; if (t < W) { const a = anAnt(t, W), u = t / W; P.up = (5 + 6 * u) * an.sq * a; P.jx = Math.sin(t * (40 + 70 * u)) * (.4 + 2.2 * u) * a; P.sy = 1 + Math.sin(t * 30) * .04 * a; P.sx = 1 - .04 * u }
      else { const v = c01((t - W) / an.R), q = Math.sin(c01(v * 2.2) * PI); P.up = 11 * an.sq * (1 - eOut(c01(v * 1.5))); P.sx = 1 + .16 * q; P.sy = 1 - .14 * q; P.jx = Math.sin(t * 80) * 2.5 * (1 - v) }
    },
    under(c, an, t) {
      const W = an.W, u = c01(t / W), d = t - W;
      if (d < 0) { const per = lerp(.55, .18, u), i = Math.floor(t / per); for (let j = Math.max(0, i - 1); j <= i; j++) fxRing(c, an.x0, an.y0, an.r * .6, an.r + 34 * an.sq, t - j * per, .4, AN2C.bee) }
      else { fxRing(c, an.x0, an.y0, an.r, an.r + 170, d, .5, ANC.gold); fxRing(c, an.x0, an.y0, an.r, an.r + 120, d - .1, .5, ANC.paper); fxDust(c, an.x0, an.y0, d, { n: 10, sp: an.r + 60, r: 5 * an.sq, seed: an.n }) }
    },
    over(c, an, t, P) {
      const m = anMid(P, .5), Z = VIEW.z, d = t - an.W; if (d < 0) fxGather(c, m[0], m[1], t / an.W, t, AN2C.bee, 40 * an.sq * Z, 1.3);
      else { fxStar(c, m[0], m[1], d, 30 * an.sq * Z, ANC.gold, .25); for (const sg of [-1, 1]) fxWaves(c, m[0], m[1], sg > 0 ? 0 : PI, d, { n: 4, gap: .08, sp: 90 * Z, life: .45, half: 1.1, col: ANC.gold, col2: ANC.paper }) }
    } },

  /* 翘尾（蜂君的螫雨）：尾针朝天一翘、一抖，毒针往上射出去；之后悬着等针从天上扎进圈里（扎下来的在 fxNeedle） */
  翘尾: { R: .45, zfx: 'needle',
    pose(an, t, P) {
      const W = an.W, TF = Math.min(.32, W * .3);
      if (t < TF) { const a = eOut(c01(t / TF)); P.rot = .3 * a; P.pv = 1; P.up = 5 * a * an.sq; P.jx = Math.sin(t * 60) * 1.4 * a; P.sy = 1 + .04 * a }
      else if (t < TF + .16) { const p = eOut((t - TF) / .16); P.rot = lerp(.3, .06, p); P.pv = 1; P.up = (5 + 6 * Math.sin(p * PI)) * an.sq }
      else if (t < W) { P.rot = .06; P.pv = 1; P.up = 5 * an.sq + Math.sin(t * 9) * 1.5; P.jx = Math.sin(t * 50) * .5 }
      else { const v = eIO(c01((t - W) / an.R)); P.rot = .06 * (1 - v); P.pv = 1; P.up = 5 * an.sq * (1 - v) }
    },
    over(c, an, t, P) {
      const TF = Math.min(.32, an.W * .3), Z = VIEW.z, tl = anPt(P, .06, .5); c.lineCap = 'round';
      for (let i = 0; i < 5; i++) { const age = t - TF - i * .035; if (age < 0 || age > .4) continue; const x = tl[0] + (i - 2) * 5 * Z + (i - 2) * age * 60 * Z, y = tl[1] - age * 620 * Z; c.globalAlpha = 1 - age / .4; c.beginPath(); c.moveTo(x, y); c.lineTo(x - (i - 2) * 2 * Z, y + 16 * Z); c.strokeStyle = ANC.ink; c.lineWidth = 3.6; c.stroke(); c.strokeStyle = AN2C.bee; c.lineWidth = 1.8; c.stroke() }
      c.globalAlpha = 1; if (t >= TF && t < TF + .2) fxStar(c, tl[0], tl[1], t - TF, 14 * Z * an.sq, '#6f8a3c', .18);
    } },

  /* 盾冲（戍魁）：大盾顶在前面、压低身子刨地（冲撞的身法），冲出去；撞到头盾上一颗星 */
  盾冲: { R: .55,
    pose(an, t, P, u) { AN.冲撞.pose(an, t, P, u) },
    under(c, an, t, u) { AN.冲撞.under(c, an, t, u) },
    over(c, an, t, P) {
      AN.冲撞.over(c, an, t, P); const W = an.W, t0 = W - .1, Z = VIEW.z, a = anAnt(t, t0), q = (t - t0) / .22, fwd = q < 0 ? a : 1 - c01((t - t0 - .3) / .25), p = anPt(P, .8 + .1 * fwd, .48 + .06 * fwd);
      fxShield(c, p[0], p[1], P.bh * (.24 + .06 * fwd), P.dir, P.th - .12 * fwd * P.dir);
      if (an.mv) { const h = anPt(P, 1, .5); fxStar(c, h[0], h[1], t - t0 - .2, 26 * an.sq * Z, ANC.gold, .25) }
    } },

  /* 投戈（戍魁）：往后一仰、把短戈举过头（蓄势）；甩手扔出去，戈划着弧落进圈里，到点正好扎进地里 */
  投戈: { R: .55,
    pose(an, t, P) {
      const W = an.W, F = clamp(W * .4, .25, .6), T = W - F;
      if (t < T) { const a = anAnt(t, T); P.rot = -.22 * a; P.pv = -1; P.fx = -5 * an.sz * a; P.sy = 1 + .04 * a; if (W > .8) P.jx = Math.sin(t * 40) * .5 * a }
      else if (t < T + .25) { const p = eOut((t - T) / .25); P.rot = lerp(-.22, .2, p); P.pv = 2; P.fx = lerp(-5, 7, p) * an.sz }
      else { const v = eIO(c01((t - T - .25) / .45)); P.rot = .2 * (1 - v); P.pv = 1; P.fx = 7 * an.sz * (1 - v) }
    },
    under(c, an, t) { const d = t - an.W; for (const z of an.zs.length ? an.zs : [{ x: an.tx, y: an.ty, r: an.tr || 50 }]) { if (z.x === undefined) continue; const R = z.r || 50, sd = Math.round(z.x * .3 + z.y * .7); fxCrack(c, z.x, z.y, R * .7, d, 1.1, sd, 6, 0); fxRing(c, z.x, z.y, R * .2, R * 1.05, d, .4, ANC.gold); fxRocks(c, z.x, z.y, d, { n: 7, sp: R * .9, vz: 180, seed: sd }); fxDust(c, z.x, z.y, d, { n: 7, sp: R, r: 6, seed: sd }) } },
    over(c, an, t, P) { const W = an.W, F = clamp(W * .4, .25, .6), T = W - F, Z = VIEW.z; if (t < T + .05) { const hd = anPt(P, .3, 1.02), tl = anPt(P, .62, .62); fxGe(c, tl[0], tl[1], hd[0] - P.dir * 4 * Z, hd[1] - 14 * Z, Z) } },      /* 举在头顶后面 */
    hit(c, an, t, P) {      /* 飞出去、扎在地上的戈：跟圈里的人一起排远近（人站在圈里也盖不住它） */
      const W = an.W, F = clamp(W * .4, .25, .6), T = W - F, Z = VIEW.z, zs = an.zs.length ? an.zs : an.tx !== undefined ? [{ x: an.tx, y: an.ty }] : []; if (t < T + .05 || t > W + an.R * .85) return;
      const pos = (z, k, i) => anS(lerp(an.x0, z.x, k) + i * 6, lerp(an.y0, z.y, k), lerp(56, 4, k) + Math.sin(k * PI) * (60 + Math.hypot(z.x - an.x0, z.y - an.y0) * .14)), L = 44 * Z;
      zs.forEach((z, i) => {
        const k = c01((t - T - i * .05) / F);
        if (k < 1) { const p = pos(z, k, i), q = pos(z, Math.min(1, k + .05), i), ux = q[0] - p[0], uy = q[1] - p[1], l = Math.hypot(ux, uy) || 1; fxGe(c, p[0] - ux / l * L * .6, p[1] - uy / l * L * .6, p[0] + ux / l * L * .4, p[1] + uy / l * L * .4, Z) }
        else { const g = anS(z.x, z.y), wob = Math.sin((t - T - F) * 46) * .16 * (1 - c01((t - T - F) / .35)), A = 1.1 + wob, sg = z.x >= an.x0 ? 1 : -1; c.globalAlpha = 1 - c01((t - W - an.R * .5) / (an.R * .35)); fxGe(c, g[0] - sg * Math.cos(A) * L, g[1] - Math.sin(A) * L, g[0], g[1] + 3 * Z, Z); c.globalAlpha = 1 }      /* 扎在地上：杆子朝扔过来的那边斜着，抖几下 */
      });
    } },

  /* 戈刺（戍魁的普通攻击）：往后一收，长戈直直捅出去，戈尖一颗星 */
  戈刺: { R: .4,
    pose(an, t, P) {
      const W = an.W, S = an.sz, L = Math.min(.1, W * .45), D = clamp((an.gap || 0) + 8, 6, 30);
      if (t < W - L) { const a = anAnt(t, W - L); P.fx = -5 * S * a; P.rot = -.09 * a; P.pv = -1 }
      else if (t < W) { const p = eOut((t - W + L) / L); P.fx = lerp(-5 * S, D, p); P.rot = lerp(-.09, .08, p); P.pv = 2; P.sx = 1 + .06 * p }
      else { const v = eIO(c01((t - W) / an.R)); P.fx = D * (1 - v); P.rot = .08 * (1 - v); P.pv = 1; P.sx = 1 + .06 * (1 - v) }
    },
    over(c, an, t, P) {
      const W = an.W, L = Math.min(.1, W * .45), Z = VIEW.z, b = anPt(P, .62, .55), tg = anTgt(an, 26, 14), dx = tg[0] - b[0], dy = tg[1] - b[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l;
      const reach = t < W - L ? lerp(.25, .05, anAnt(t, W - L)) : t < W ? lerp(.05, 1, eOut((t - W + L) / L)) : 1 - eIO(c01((t - W - .05) / (an.R * .8))) * .75, len = Math.min(l, 90 * Z) * reach + 26 * Z, tip = [b[0] + ux * len, b[1] + uy * len];
      if (t > W + an.R * .9) return; fxGe(c, b[0] - ux * 30 * Z, b[1] - uy * 30 * Z, tip[0], tip[1], Z);
      if (t > W - L && t < W + .1) fxSpeed(c, tip[0], tip[1], ux, uy, 30 * Z, 5 * Z, ANQ.now, 3, an.n);
    },
    hit(c, an, t) { const p = anTgt(an, 30, 10); fxStar(c, p[0], p[1], t - an.W, 15 * an.sq * VIEW.z, ANC.gold) } },

  /* 扇翅（穷奇的风旋）：人立起来张开翅膀（蓄势），猛往下一扇，一道道风弧往前荡、地上的土刮开 */
  扇翅: { R: .6,
    pose(an, t, P) {
      const W = an.W, L = Math.min(.18, W * .5);
      if (t < W - L) { const a = anAnt(t, W - L); P.rot = -.32 * a; P.pv = -1; P.up = 8 * a * an.sq; P.sy = 1 + .06 * a; P.jx = Math.sin(t * 40) * .8 * a * c01(t / W + .2); P.wing = .95 * a }
      else if (t < W) { const p = eIn((t - W + L) / L); P.rot = lerp(-.32, .15, p); P.pv = 2; P.up = 8 * an.sq * (1 - p); P.sx = lerp(1, 1.12, p); P.wing = lerp(.95, -1, p) }
      else { const v = c01((t - W) / an.R), q = Math.sin(c01(v * 2) * PI); P.rot = .15 * (1 - eIO(v)); P.pv = 1; P.sy = 1 - .12 * q; P.sx = 1.12 - .12 * eIO(v); P.wing = lerp(-1, 0, v) }
    },
    under(c, an, t) { const d = t - an.W; fxDust(c, an.x0 + Math.cos(an.ang) * an.r, an.y0 + Math.sin(an.ang) * an.r, d, { n: 12, sp: an.r + 110, ang: an.ang, half: 1.2, r: 6 * an.sq, seed: an.n, life: .6 }); fxRing(c, an.x0, an.y0, an.r, an.r + 150, d, .5, AN2C.wind) },
    over(c, an, t, P) {
      const W = an.W, L = Math.min(.18, W * .5), Z = VIEW.z, m = anMid(P, .55), d = t - W;
      if (d < 0 && t > W * .3) fxGather(c, m[0] + P.dir * P.bw * .1, m[1] - P.bh * .25, c01((t - W * .3) / (W * .7)), t, AN2C.wind2, 50 * an.sq * Z, 1);
      fxWaves(c, m[0] + P.dir * P.bw * .25, m[1], P.dir > 0 ? .15 : PI - .15, d + L * .3, { n: 5, gap: .07, sp: 150 * Z, life: .5, half: .85, col: AN2C.wind, col2: AN2C.wind2, r0: 20 });
      if (d > -.05 && d < .35) fxSpeed(c, m[0] + P.dir * P.bw * .6, m[1], P.dir, .1, 60 * Z, P.bh * .5, ANQ.now, 6, an.n, AN2C.wind);
    } },

  /* 腾跃（穷奇的腾空）：伏低、翅膀张开（蓄势），一扇跳起来，划一道高弧落到狱墙上（内核这 0.9 秒把它挪过去） */
  腾跃: { R: 1.2,
    pose(an, t, P) {
      const W = an.W; if (t < W) { const a = anAnt(t, W); P.sy = 1 - .2 * a; P.sx = 1 + .1 * a; P.rot = .1 * a; P.pv = 1; P.jx = Math.sin(t * 46) * a; P.wing = .9 * a }
      else if (t < W + .9) { const q = (t - W) / .9; P.up = Math.sin(q * PI) * 42 * an.sq; P.rot = lerp(-.35, .12, q); P.pv = 0; P.sx = 1.08; P.sy = q < .15 ? lerp(.8, 1.1, q / .15) : 1.05; P.wing = Math.sin(t * 22) }
      else { const v = c01((t - W - .9) / (an.R - .9)), q = Math.sin(c01(v * 2) * PI); P.sy = 1 - .18 * q; P.sx = 1 + .1 * q }
    },
    under(c, an, t, u) { const d = t - an.W; fxDust(c, an.x0, an.y0, d, { n: 8, sp: an.r + 60, r: 4.5 * an.sq, seed: an.n }); fxRing(c, an.x0, an.y0, an.r, an.r + 110, d, .45, AN2C.wind); fxDust(c, u.x, u.y, d - .9, { n: 7, sp: an.r + 40, r: 4.5 * an.sq, seed: an.n + 3 }) },
    over(c, an, t, P) { const d = t - an.W, Z = VIEW.z, m = anMid(P, .5); if (d >= 0 && d < .5) { fxWaves(c, m[0], P.Y, PI / 2, d, { n: 3, gap: .08, sp: 70 * Z, life: .4, half: 1.2, col: AN2C.wind, col2: AN2C.wind2 }); fxSpeed(c, m[0], m[1], 0, -1, 60 * Z, P.bw * .3, ANQ.now, 5, an.n, AN2C.wind) } } },

  /* 潜入（猰貐的潜渊）：昂头，一头扎进弱水，身子往下缩没了（溅起水花）；底下看不见的那几秒归 45_mech4.js 画漩涡；
     到点从圈里破水而出——水柱、水花、张嘴就咬。W 是从潜下去到冒出来的整段（内核给圈的时长） */
  潜入: { R: .9,
    pose(an, t, P) {
      const W = an.W, S0 = Math.min((an.a && an.a.sink) || .9, W * .5);
      if (t < .22) { const a = eOut(t / .22); P.rot = -.25 * a; P.pv = -1; P.up = 5 * a * an.sq; P.sy = 1 + .05 * a }
      else if (t < W) { const p = c01((t - .22) / (S0 - .22)); P.rot = lerp(-.25, .3, eIO(p)); P.pv = 1; P.sy = lerp(1.05, .12, eIn(p)); P.sx = 1 + .12 * p; P.up = 5 * an.sq * (1 - c01(p * 3)) }
      else { const d = t - W, v = c01(d / an.R), k = eOut(c01(d / .14)); P.sy = lerp(.2, 1.16, k) - .16 * eIO(c01((d - .14) / .3)); P.sx = lerp(.85, 1, k); P.up = Math.sin(c01(d / .5) * PI) * 16 * an.sq; P.rot = -.3 * (1 - eIO(c01(d / .6))); P.pv = -1; P.mouth = 1 - v }
    },
    under(c, an, t) {
      const W = an.W, S0 = Math.min((an.a && an.a.sink) || .9, W * .5), d1 = t - .4, R = an.r;
      fxRing(c, an.x0, an.y0, R * .5, R + 50, d1, .5, AN2C.waterL); fxRing(c, an.x0, an.y0, R * .3, R + 30, d1 - .18, .5, AN2C.water); fxRocks(c, an.x0, an.y0, d1, { n: 10, sp: R * 1.2, vz: 230, r: 3.2, seed: an.n, col: '#9fd0e8', col2: AN2C.waterL, life: .7 }); fxRocks(c, an.x0, an.y0, t - S0 + .1, { n: 6, sp: R * .7, vz: 150, r: 2.8, seed: an.n + 4, col: '#9fd0e8', col2: AN2C.waterL, life: .5 });
      if (an.tx === undefined) return; const tr = an.tr || 100, d = t - W;
      if (d < 0 && d > -.6) fxRing(c, an.tx, an.ty, tr * .95, tr * .25, d + .6, .6, AN2C.waterL);
      fxRing(c, an.tx, an.ty, tr * .2, tr * 1.1, d, .45, AN2C.waterL); fxRing(c, an.tx, an.ty, tr * .1, tr * .8, d - .1, .45, '#8fc6e0'); fxRocks(c, an.tx, an.ty, d, { n: 12, sp: tr * .9, vz: 280, r: 3.4, seed: an.n + 7, col: '#9fd0e8', col2: AN2C.waterL, life: .8 }); fxDust(c, an.tx, an.ty, d, { n: 8, sp: tr * .8, r: 6, seed: an.n + 2, col: AN2C.waterL });
    },
    over(c, an, t, P, u) { const d = t - an.W; if (d < -.02 || d > .4) return; const h = anHead(P, u); fxBite(c, h[0] + P.dir * 12 * VIEW.z, h[1] + 4 * VIEW.z, d - .08, 15 * an.sq * VIEW.z, P.dir) },
    hit(c, an, t) { if (an.tx !== undefined) fxGeyser(c, an.tx, an.ty, 64, t - an.W, 1, 2) } },

  /* 幻身（九尾狐的九尾幻身）：化烟落在新的地方（内核那一拍就挪过去了），身子打着转、从小到大显出来，九点狐火绕着转一圈再往外炸开 */
  幻身: { R: .7,
    pose(an, t, P) {
      const W = an.W; if (t < W) { const k = eOut(c01(t / W)), cs = Math.cos(k * TAU); P.sx = (cs < 0 ? -1 : 1) * Math.max(.24, Math.abs(cs)) * lerp(.6, 1, k); P.sy = lerp(.6, 1.04, k); P.up = Math.sin(k * PI) * 6 * an.sq }
      else { const v = c01((t - W) / an.R), q = Math.sin(c01(v * 2) * PI); P.rot = -.12 * q; P.pv = -1; P.sy = 1 + .05 * q; P.mouth = q }
    },
    under(c, an, t) { fxDust(c, an.x0, an.y0, t, { n: 10, sp: an.r + 50, r: 7 * an.sq, seed: an.n, life: .7, col: '#b8a8dc', rise: 1.6 }); fxRing(c, an.x0, an.y0, an.r * .6, an.r + 90, t - an.W, .5, AN2C.fox) },
    over(c, an, t, P) {
      const W = an.W, Z = VIEW.z, m = anMid(P, .45), d = t - W, n = 9, s = 4.2 * Z * Math.min(an.sq, 1.5);
      for (let i = 0; i < n; i++) { const a = i / n * TAU + t * 4.2, out = d > 0 ? eOut(c01(d / (an.R * .8))) : 0, r = P.bw * lerp(.3, .62, c01(t / W)) + out * 120 * Z, al = 1 - c01((d - an.R * .45) / (an.R * .4)); if (al <= 0) continue; c.globalAlpha = al; fxFoxFire(c, m[0] + Math.cos(a) * r, m[1] + Math.sin(a) * r * .4, s, t, i, i % 3 ? AN2C.fox : AN2C.foxV); c.globalAlpha = 1 }
    } },

  /* 尾扫（九尾狐的狐尾扫）：伏低拧身（蓄势），整个身子一转，三道尾弧只扫面前那片扇形，弧边一线青绿的狐火 */
  尾扫: { R: .5,
    pose(an, t, P, u) { AN.甩尾.pose(an, t, P, u) },
    under(c, an, t) { const W = an.W, L = Math.min(.26, W * .5), sd = an.n & 1 ? 1 : -1, half = (an.half || 1) * .94, R = (an.rr || an.r + 90) * .7, ea = an.ang + half * sd; fxDust(c, an.x0 + Math.cos(ea) * R, an.y0 + Math.sin(ea) * R, t - W, { n: 6, sp: 50, r: 5.5 * an.sq, seed: an.n, ang: ea, half: .8 }) },
    over(c, an, t, P) {
      const W = an.W, L = Math.min(.26, W * .5), sd = an.n & 1 ? 1 : -1, half = (an.half || 1) * .94, R = (an.rr || an.r + 90) * .86, Z = VIEW.z;
      fxSweep(c, an.x0, an.y0, R, an.ang - half * sd, an.ang + half * sd, (t - (W - L * .5)) / (L * .5 + .06), c01((t - W - .07) / .26), 24 * an.sq * Z, 8 * an.sq, 3, { col: ANC.paper, edge: '#2fb89a', tail: 1.8 });
    } },

  /* 飞扑（乌鬣的猛扑）：伏低、屁股扭两下（蓄势），整个腾空沿那条线扑过去，落地一爪（内核在出手那一拍把它挪到头，跟冲撞一样） */
  飞扑: { R: .5,
    pose(an, t, P, u) {
      const W = an.W, S = an.sz, t0 = W - .1, q = (t - t0) / .24;
      if (q < 0) { const a = anAnt(t, t0), k = c01((t - (t0 - .45)) / .4); P.rot = .1 * a; P.pv = 1; P.fx = -8 * S * a; P.sy = 1 - (.14 + .06 * k) * a; P.sx = 1 + .06 * a; P.jx = Math.sin(t * 24) * (.4 + 1.6 * k) * a }
      else if (q < 1 && (an.mv || t < W + .07)) { const e = anChargeEnd(an, u), sx = an.mv ? an.ox : an.x0, sy = an.mv ? an.oy : an.y0, L = Math.hypot(e[0] - sx, e[1] - sy); P.ax = lerp(sx, e[0], q); P.ay = lerp(sy, e[1], q); P.up = Math.sin(q * PI) * (18 + L * .08) * an.sq; P.rot = lerp(-.32, .26, q); P.pv = 0; P.sx = 1.2; P.sy = .9; P.run = 1 }
      else if (an.mv) { const v = c01((t - t0 - .24) / (an.R - .1)), b = Math.sin(c01(v * 2) * PI); P.rot = .2 * (1 - eOut(v)); P.pv = 1; P.sy = 1 - .16 * b; P.sx = 1 + .1 * b }
    },
    under(c, an, t, u) {
      const W = an.W, S = an.sz, t0 = W - .1, bx = an.x0 - Math.cos(an.ang) * an.r * .7, by = an.y0 - Math.sin(an.ang) * an.r * .7;
      if (t < t0) { const i = Math.floor(t / .35); fxDust(c, bx, by, t - i * .35, { n: 2, sp: 24 * S, ang: an.ang + PI, half: .5, r: 4.2 * an.sq, seed: i + an.n, life: .35, al: .6 }) }
      fxDust(c, an.x0, an.y0, t - t0, { n: 6, sp: 46 * S, ang: an.ang + PI, half: .9, r: 6 * an.sq, seed: an.n + 1 });
      if (!an.mv) return; const e = [u.x, u.y], d = t - t0 - .24; fxDust(c, e[0], e[1], d, { n: 9, sp: an.r + 40, r: 6.5 * an.sq, seed: an.n + 5 }); fxCrack(c, e[0] + Math.cos(an.ang) * an.r * .6, e[1] + Math.sin(an.ang) * an.r * .6, an.r * 1.2, d, 1, an.n, 6, 0);
    },
    over(c, an, t, P) { const q = (t - (an.W - .1)) / .24; if (q < 0 || q > 1.1) return; const ux = Math.cos(an.ang), uy = Math.sin(an.ang) * KY, l = Math.hypot(ux, uy) || 1; fxSpeed(c, P.X, P.Y - P.bh * .5, ux / l, uy / l, 54 * an.sq * VIEW.z, P.bh * .38, ANQ.now, 6, an.n) },
    hit(c, an, t, P, u) {
      if (!an.mv) return; const d = t - (an.W - .1) - .24; if (d < -.05 || d > .4) return; const Z = VIEW.z, p = anS(u.x + Math.cos(an.ang) * (an.r + 16), u.y + Math.sin(an.ang) * (an.r + 16), 22);
      fxClaw(c, p[0], p[1], 34 * an.sq * Z, P.dir, c01((d + .05) / .1), c01((d - .14) / .24)); fxStar(c, p[0], p[1], d - .02, 20 * an.sq * Z, ANC.red, .2);
    } },

  /* 啃食（洪彘的啖尸）：低头凑到地上那堆尸骨跟前，一下一下啃，碎骨渣崩起来、身上冒绿点（读条，能打断）；读完抬头，一圈绿光 */
  啃食: { R: .5,
    pose(an, t, P) {
      const W = an.W; if (t < W) { const a = anAnt(t, Math.min(.3, W * .3)), g = Math.max(0, Math.sin(t * 13)); P.rot = (.28 + .08 * g) * a; P.pv = 1; P.fx = 5 * an.sz * a; P.sy = 1 - .05 * a - .03 * g; P.jx = Math.sin(t * 13) * .7 * a }
      else { const v = c01((t - W) / an.R), k = eOut(c01(v * 3)), back = eIO(c01((v - .4) / .6)); P.rot = lerp(lerp(.3, -.14, k), 0, back); P.pv = -1; P.fx = 5 * an.sz * (1 - k); P.mouth = 1 - back }
    },
    under(c, an, t) {
      const W = an.W, bx = an.x0 + Math.cos(an.ang) * (an.r + 10), by = an.y0 + Math.sin(an.ang) * (an.r + 10), p = anS(bx, by), Z = VIEW.z, al = t < W ? c01(t / .2) : 1 - c01((t - W) / (an.R * .8));
      if (al > 0) { c.globalAlpha = al; fxBone(c, p[0] - 6 * Z, p[1] + 2 * Z, 9 * Z, .5); fxBone(c, p[0] + 5 * Z, p[1], 8 * Z, -.7); c.beginPath(); c.arc(p[0] + 1 * Z, p[1] - 4 * Z, 4.6 * Z, 0, TAU); c.fillStyle = '#e8dcc0'; c.fill(); c.strokeStyle = ANC.ink; c.lineWidth = 1.1; c.stroke(); c.fillStyle = ANC.ink; c.fillRect(p[0] - 1 * Z, p[1] - 5 * Z, 1.4 * Z, 1.4 * Z); c.fillRect(p[0] + 1.8 * Z, p[1] - 5 * Z, 1.4 * Z, 1.4 * Z); c.globalAlpha = 1 }
      if (t < W) { const per = 2 * PI / 13, i = Math.floor((t + per * .25) / per); fxRocks(c, bx, by, t - i * per + per * .25, { n: 4, sp: 30, vz: 110, r: 2.2, seed: i + an.n, col: '#e8dcc0', col2: '#b5a990', life: .4 }) }
      else fxRing(c, an.x0, an.y0, an.r * .6, an.r + 70, t - W, .5, AN2C.heal);
    },
    over(c, an, t, P) { const m = anMid(P, .7), Z = VIEW.z, d = t - an.W; if (d < 0 && t > .2) fxMotes(c, m[0], m[1], t, 7, P.bw * .4, 50 * Z, '#7ac070', an.n); else if (d >= 0) fxStar(c, m[0], m[1] - P.bh * .1, d, 24 * an.sq * Z, '#7ac070', .26) } },

  /* 叼起（蛊雕的掠食）：一探身叼住人（内核那一拍就叼住了），扇着翅膀悬到半空，一直扑腾着；松口或者摔人的时候由 anTick 接「落地」 */
  叼起: { R: 7.6,
    pose(an, t, P) {
      const W = an.W; if (t < W) { const p = eOut(c01(t / W)); P.fx = 16 * an.sz * p; P.rot = .2 * p; P.pv = 1; P.wing = -1; P.bs = { st: 'dive' } }
      else { const v = t - W, k = eOut(c01(v / .4)), fl = Math.sin(t * 13); P.fx = 16 * an.sz * (1 - k); P.up = AN_GRAB_H * k + fl * 3 * k; P.rot = lerp(.2, -.05, k); P.pv = 0; P.wing = fl }
    },
    under(c, an, t, u) { const v = t - an.W; if (v < .3) return; const i = Math.floor((v - .3) / .45); fxDust(c, u.x, u.y, v - .3 - i * .45, { n: 5, sp: an.r + 40, r: 5 * an.sq, seed: i + an.n, life: .45, rise: .3, al: .55 }) } },
  落地: { R: .5, stag: 1,
    pose(an, t, P) { if (t < .32) { const v = t / .32; P.up = (an.h0 || 0) * (1 - eIn(v)); P.wing = Math.sin(t * 30); P.rot = .1 * v; P.pv = 0 } else { const q = Math.sin(c01((t - .32) / .18) * PI); P.sy = 1 - .16 * q; P.sx = 1 + .1 * q } },
    under(c, an, t, u) { fxDust(c, u.x, u.y, t - .32, { n: 8, sp: an.r + 30, r: 5.5 * an.sq, seed: an.n, life: .5 }); fxRing(c, u.x, u.y, an.r * .5, an.r + 50, t - .32, .4) } },

  /* 抖羽（蛊雕的角羽）：张开翅膀、浑身一抖（蓄势），带角的黑羽一根根往天上射出去（落下来、插在地上的羽刺在 45_mech4.js） */
  抖羽: { R: .6,
    pose(an, t, P) {
      const W = an.W; if (t < W) { const a = anAnt(t, W); P.wing = .95 * a; P.up = 5 * a * an.sq; P.sy = 1 + .05 * a; P.rot = -.12 * a; P.pv = -1; P.jx = Math.sin(t * 60) * 1.6 * a }
      else { const v = c01((t - W) / an.R), k = 1 - v; P.jx = Math.sin(t * 70) * 2.6 * k; P.wing = Math.sin(t * 34) * .8 * k; P.sx = 1 + .06 * Math.sin(t * 40) * k; P.up = 5 * an.sq * k }
    },
    over(c, an, t, P) {
      const W = an.W, Z = VIEW.z, s = 11 * Z * Math.min(an.sq, 1.5);
      for (let i = 0; i < 6; i++) { const age = t - W - i * .05; if (age < 0 || age > .55) continue; const o = anPt(P, .3 + (i % 3) * .18, .62 + (i % 2) * .12), vx = (hsh(i, an.n) - .5) * 160 * Z, x = o[0] + vx * age, y = o[1] - (420 * age - 200 * age * age) * Z * 1.4; c.globalAlpha = 1 - c01((age - .35) / .2); fxQuill(c, x, y, s, Math.atan2(vx, 1) * .5 + Math.sin(age * 20 + i) * .3); c.globalAlpha = 1 }
      if (t >= W && t < W + .25) { const m = anMid(P, .55); fxStar(c, m[0], m[1], t - W, 26 * an.sq * Z, '#3a3038', .22) }
    } },

  /* 翻泥（鼍的沉泥）：就地打个滚，泥浆溅一圈（躺在泥里的样子在下面的 anIdle / anPose） */
  翻泥: { R: .5,
    pose(an, t, P, u) { AN.甩尾.pose(an, t, P, u); if (t > an.W) P.sy *= .92 },
    under(c, an, t) { const d = t - an.W + .05, R = (an.a && an.a.r) || 110; fxRing(c, an.x0, an.y0, an.r * .5, R, d, .5, '#a08458'); fxRocks(c, an.x0, an.y0, d, { n: 12, sp: R * 1.1, vz: 200, r: 3.6, seed: an.n, col: '#6a5030', col2: '#9a7a4a', life: .7 }); fxDust(c, an.x0, an.y0, d, { n: 10, sp: R, r: 6 * an.sq, seed: an.n + 2, col: '#8a6a40', rise: .4 }) },
    over(c, an, t, P, u) { AN.甩尾.over(c, an, t, P, u) } },

  /* 喷泥（鼍）：点了人以后那 5 秒是蓄势——头转过去，肚子一鼓一鼓越胀越大，嘴边冒泥泡；到点一股泥浆顺着线冲出去（方向在 ydSludgeBoom 那一拍对准内核算的泥浆线） */
  喷泥: { R: .7,
    pose(an, t, P) {
      const W = an.W, L = Math.min(.18, W * .4);
      if (t < W - L) { const a = anAnt(t, W - L), u = t / W, pul = Math.sin(t * (6 + 10 * u)) * .03 * u; P.sx = 1 + .1 * u * a + pul; P.sy = 1 + .08 * u * a - pul; P.rot = -.08 * a * u; P.pv = -1; P.fx = -5 * an.sz * a * u; P.jx = Math.sin(t * 46) * u * .9 }
      else if (t < W) { const p = eOut((t - W + L) / L); P.rot = lerp(-.08, .1, p); P.pv = 2; P.fx = lerp(-5, 8, p) * an.sz; P.sx = lerp(1.13, .96, p); P.sy = lerp(1.08, .97, p) }
      else { const v = c01((t - W) / an.R), e = eIO(c01((v - .5) / .5)); P.rot = .1 * (1 - e); P.pv = 1; P.fx = 8 * an.sz * (1 - e); P.jx = v < .5 ? Math.sin(t * 50) : 0 }
    },
    under(c, an, t) { const d = t - an.W; if (d < 0) return; const L = Math.min(an.len || 400, 560); for (let i = 1; i <= 7; i++) { const f = i / 7; fxDust(c, an.x0 + Math.cos(an.ang) * L * f, an.y0 + Math.sin(an.ang) * L * f, d - f * .25, { n: 4, sp: 34, r: 6 * an.sq, seed: i + an.n, col: '#8a6a40', life: .6 }) } },
    over(c, an, t, P, u) {
      const h = anHead(P, u), Z = VIEW.z, d = t - an.W;
      if (d < 0) { const k = c01(t / an.W), n = FX.low ? 3 : 6; c.strokeStyle = ANC.ink; c.lineWidth = 1; for (let i = 0; i < n; i++) { const ph = (t * (1.2 + k) + hsh(i, an.n)) % 1, r = (1.5 + 3.5 * ph) * Z * (.5 + k), x = h[0] + P.dir * (2 + hsh(i, 3) * 8) * Z, y = h[1] + (hsh(i, 5) - .5) * 10 * Z - ph * 8 * Z; c.globalAlpha = (1 - ph) * (.3 + .7 * k); c.fillStyle = i % 2 ? '#8a6a40' : '#b0905a'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.stroke() } c.globalAlpha = 1; return }      /* 嘴边冒泥泡，越到后面越多越大 */
      const Lw = Math.min(an.len || 400, 320), p = anS(u.x + Math.cos(an.ang) * Lw, u.y + Math.sin(an.ang) * Lw, 8); fxSpray(c, h[0], h[1], p[0], p[1], d + .04, { col: '#7a5a30', col2: '#b0905a', spread: 30 * an.sq, seed: an.n, dur: .5, fly: .45 });
    } },

  /* 擂鼓（鼍的鼍鼓）：人立起来（蓄势），砸下去敲一下肚皮——肚子一震、一圈声浪；还有下一下（more）就再慢慢立起来 */
  擂鼓: { R: 1,
    pose(an, t, P) {
      const W = an.W; if (t < W) { const a = anAnt(t, W); P.rot = -.2 * a; P.pv = -1; P.up = 6 * a * an.sq; P.sy = 1 + .06 * a; return }
      const d = t - W;
      if (d < .12) { const p = eIn(d / .12), r0 = W > 0 || an.more0 ? -.2 : -.05; P.rot = lerp(r0, .06, p); P.pv = 2; P.up = 6 * an.sq * (1 - p) * (r0 < -.1 ? 1 : 0); P.sy = lerp(1.04, .84, p); P.sx = lerp(1, 1.12, p) }
      else if (d < .45) { const q = 1 - eOut((d - .12) / .33); P.sy = 1 - .16 * q; P.sx = 1 + .12 * q; P.rot = .06 * q; P.pv = 1; P.jx = Math.sin(t * 60) * 1.5 * q }
      else if (an.more) { const a = eOut(c01((d - .45) / .4)); P.rot = -.2 * a; P.pv = -1; P.up = 6 * a * an.sq; P.sy = 1 + .06 * a }
    },
    under(c, an, t) { const d = t - an.W; fxRing(c, an.x0, an.y0, an.r * .6, an.r + 140, d, .5, '#c8a070'); fxRing(c, an.x0, an.y0, an.r * .5, an.r + 90, d - .08, .45, ANC.paper); fxDust(c, an.x0, an.y0, d, { n: 8, sp: an.r + 40, r: 5 * an.sq, seed: an.n, col: '#a08458' }) },
    over(c, an, t, P) { const d = t - an.W, m = anMid(P, .42), Z = VIEW.z; fxStar(c, m[0], m[1], d, 28 * an.sq * Z, '#c8a070', .22); for (const sg of [-1, 1]) fxWaves(c, m[0], m[1], sg > 0 ? 0 : PI, d, { n: 3, gap: .1, sp: 80 * Z, life: .4, half: .9, col: '#e8d0a0', col2: '#c8a070' }) } },

  /* 双啄（鸓的双首齐啄）：两个头一起往后缩、越抖越急（读条 2.2 秒），一起啄出去；被啄的人身上两颗星 */
  双啄: { R: .5,
    pose(an, t, P) {
      const W = an.W, S = an.sz, L = Math.min(.14, W * .45), D = clamp((an.gap || 0) + 14, 10, 50);
      if (t < W - L) { const a = anAnt(t, W - L), u = c01(t / (W - L)); P.fx = -12 * S * a; P.rot = -.28 * a; P.pv = -1; P.up = 5 * a * an.sq; P.wing = .95 * a; P.jx = Math.sin(t * 46) * (.4 + 1.4 * u) * a }
      else if (t < W) { const p = eOut((t - W + L) / L); P.fx = lerp(-12 * S, D, p); P.rot = lerp(-.28, .2, p); P.pv = 2; P.up = 5 * an.sq * (1 - p); P.wing = -1 }
      else { const v = c01((t - W) / an.R), e = eIO(c01((v - .3) / .7)); P.fx = D * (1 - e); P.rot = .2 * (1 - e); P.pv = 1; P.wing = lerp(-1, 0, e) }
    },
    over(c, an, t, P, u) {
      const W = an.W, L = Math.min(.14, W * .45), Z = VIEW.z, h = anHead(P, u), d = t - W, ux = Math.cos(an.ang), uy = Math.sin(an.ang) * KY, l = Math.hypot(ux, uy) || 1;
      for (const sg of [-1, 1]) { const y = h[1] + sg * P.bh * .1; if (d < -L) fxGather(c, h[0] + P.dir * 4 * Z, y, c01(t / (W - L)), t + sg, ANC.red, 18 * an.sq * Z, .8); else if (d < .12) fxSpeed(c, h[0], y, ux / l, uy / l, 40 * an.sq * Z, 6 * Z, ANQ.now, 3, an.n + sg, ANC.paper) }
    },
    hit(c, an, t) { const p = anTgt(an, 30, 10), Z = VIEW.z, d = t - an.W; fxStar(c, p[0] - 7 * Z, p[1] - 6 * Z, d, 18 * an.sq * Z, ANC.red); fxStar(c, p[0] + 7 * Z, p[1] + 6 * Z, d - .04, 18 * an.sq * Z, ANC.red) } },

  /* 四目（颙）：浮起来，脸上四只金眼一点点睁开（读条 2.6 秒）；到点一闪，金光朝前一大片射出去（背过身的人没事） */
  四目: { R: .6,
    pose(an, t, P) {
      const W = an.W; if (t < W) { const a = anAnt(t, W), u = t / W; P.up = 7 * a * an.sq; P.rot = -.08 * a; P.pv = -1; P.sy = 1 + .05 * a; P.jx = Math.sin(t * 40) * u * .8 }
      else { const v = c01((t - W) / an.R), q = Math.sin(c01(v * 2) * PI); P.up = 7 * an.sq * (1 - v); P.sx = 1 + .08 * q; P.rot = -.08 * (1 - v); P.pv = -1 }
    },
    over(c, an, t, P, u) {
      const W = an.W, Z = VIEW.z, ea = AN_EYE_AT[an.id], h = ea ? anPt(P, ea[0], ea[1]) : anHead(P, u), d = t - W, op = d < 0 ? eIO(c01(t / W * 1.15)) : 1 - c01((d - an.R * .5) / (an.R * .5)), s = Math.max(3, P.bh * .045);
      if (op > .03) for (let i = 0; i < 4; i++) {      /* 四只眼：颙的画像上那四只（斜着排的菱形）一只只亮成金的；别的妖物借这一招就是两排两只 */
        const E = AN_EYES[an.id], ex = E ? h[0] - P.dir * E[i][0] * s : h[0] - P.dir * s * 1.6 + ((i % 2) ? 1 : -1) * s * 1.5, ey = E ? h[1] + E[i][1] * s : h[1] + (i < 2 ? -1 : .6) * s * 1.3; c.beginPath(); c.ellipse(ex, ey, s * 1.1, s * .7 * op, 0, 0, TAU); c.fillStyle = ANC.gold; c.fill(); c.strokeStyle = ANC.ink; c.lineWidth = 1.4; c.stroke();
        if (op > .3) { c.beginPath(); c.arc(ex, ey, s * .32 * op, 0, TAU); c.fillStyle = ANC.ink; c.fill() } if (!FX.low && op > .5) LIGHTS.push({ x: ex, y: ey, r: s * 4, c: 'fire', a: .25 * op })
      }
      if (d >= 0 && d < .45) { const k = d / .45, n = 9, R0 = 20 * Z, R1 = (60 + 260 * eOut(k)) * Z, base = P.dir > 0 ? 0 : PI; fxStar(c, h[0], h[1], d, 34 * an.sq * Z, ANC.gold, .26); c.lineCap = 'round';      /* 金光：朝前一大片（左右各 75°） */
        for (let i = 0; i < n; i++) { const a = base + (i / (n - 1) - .5) * 2.6, x0 = h[0] + Math.cos(a) * R0, y0 = h[1] + Math.sin(a) * R0 * .7, x1 = h[0] + Math.cos(a) * R1, y1 = h[1] + Math.sin(a) * R1 * .7; c.globalAlpha = 1 - k; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.strokeStyle = ANC.ink; c.lineWidth = 6; c.stroke(); c.strokeStyle = ANC.gold; c.lineWidth = 3; c.stroke() } c.globalAlpha = 1 }
    } },

  /* 刨地（犀渠的抵角）：低头、压着身子，前蹄一下一下刨（每 0.45 秒一下，越到后面越急），土往后扬，鼻子喷白气；W 是预警秒数，之后的冲由「冲撞」接 */
  刨地: { R: .3,
    pose(an, t, P) {
      const W = an.W, a = anAnt(t, Math.min(.4, W * .3)), per = lerp(.45, .28, c01(t / W)), ph = (t % per) / per, st = Math.sin(ph * PI);
      P.rot = (.26 + .07 * st) * a; P.pv = 1; P.fx = (-8 - 6 * st) * an.sz * a; P.sx = 1 + .04 * st * a; P.sy = 1 - .05 * a; P.jx = Math.sin(t * 46) * (.3 + c01(t / W)) * a; if (t >= W) { const v = c01((t - W) / an.R); P.rot *= 1 - v; P.fx *= 1 - v }
    },
    under(c, an, t) {
      if (t > an.W) return; const per = lerp(.45, .28, c01(t / an.W)), i = Math.floor(t / per), fx = an.x0 + Math.cos(an.ang) * an.r * .85, fy = an.y0 + Math.sin(an.ang) * an.r * .85;
      for (let j = Math.max(0, i - 1); j <= i; j++) { fxDust(c, fx, fy, t - j * per - per * .5, { n: 5, sp: 70 * an.sq, ang: an.ang + PI, half: .5, r: 6 * an.sq, seed: j + an.n, life: .55 }); fxRocks(c, fx, fy, t - j * per - per * .5, { n: 5, sp: 90, vz: 150, r: 3.2, seed: j + an.n, ang: an.ang + PI, half: .5, life: .45 }) }
    },
    over(c, an, t, P, u) { if (t > an.W) return; const h = anHead(P, u), Z = VIEW.z, i = Math.floor(t / .7), age = t - i * .7; if (age < .45) { c.globalAlpha = (1 - age / .45) * .8; c.fillStyle = ANC.paper; c.strokeStyle = ANC.ink; c.lineWidth = 1; for (let k = 0; k < 2; k++) { const r = (3 + age * 14 + k * 2) * Z; c.beginPath(); c.arc(h[0] + P.dir * (4 + age * 26 + k * 5) * Z, h[1] + (4 - age * 6 - k * 3) * Z, r, 0, TAU); c.fill(); c.stroke() } c.globalAlpha = 1 } } },      /* 鼻子喷白气 */

  /* 猛扇（鲲鹏的坠海）：两只翅膀先张高（蓄势），接着一下一下猛扇——直接把画像自己的钟拨快，翅膀就扇得飞快；身子跟着一颠一颠，风浪往下压，海水溅起来 */
  猛扇: { R: 1.8,
    pose(an, t, P) {
      const W = an.W; if (t < W) { const a = anAnt(t, W); P.rot = -.14 * a; P.pv = -1; P.up = 6 * a * an.sq; P.sy = 1 + .05 * a; return }
      const d = t - W, k = 1 - c01((d - an.R * .7) / (an.R * .3)); P.bt = 1 + d * 7; P.up = (8 + Math.sin(d * 22) * 4) * an.sq * k; P.rot = (-.1 + Math.sin(d * 22) * .05) * k; P.pv = 0; P.sy = 1 + Math.sin(d * 22) * .04 * k;
    },
    under(c, an, t) {
      const d = t - an.W; if (d < 0) return; for (let i = 0; i < 4; i++) { const q = d - i * .3; fxRing(c, an.x0, an.y0, an.r * .6, an.r + 170, q, .45, i % 2 ? AN2C.waterL : AN2C.wind); fxRocks(c, an.x0, an.y0, q, { n: 8, sp: an.r + 120, vz: 220, r: 3, seed: an.n + i, col: '#9fd0e8', col2: AN2C.waterL, life: .6 }) }
      fxDust(c, an.x0, an.y0, d, { n: 12, sp: an.r + 150, r: 6 * an.sq, seed: an.n, col: AN2C.waterL, life: .9, rise: .3 });
    },
    over(c, an, t, P) { const d = t - an.W, Z = VIEW.z, m = anMid(P, .6); if (d < 0 || d > an.R * .85) return; const i = Math.floor(d / .29); fxWaves(c, m[0], P.Y - P.bh * .15, PI / 2, d - i * .29, { n: 2, gap: .08, sp: 90 * Z, life: .3, half: 1.3, col: AN2C.wind, col2: AN2C.waterL, r0: P.bw * .3 }) } },

  /* 齐啸（相柳的九首齐啸）：先往下一缩，九个头一点点仰起来（画法里的头不能一个个掰，就把整个往上拉长、往后仰），越到后面抖得越凶；到点九处一起叫 */
  齐啸: { R: .8,
    pose(an, t, P) {
      const W = an.W, L = Math.min(.3, W * .2);
      if (t < L) { const a = eOut(t / L); P.sy = 1 - .1 * a; P.sx = 1 + .05 * a }
      else if (t < W) { const u = eIO(c01((t - L) / (W - L))); P.sy = lerp(.9, 1.2, u); P.sx = lerp(1.05, .93, u); P.rot = -.06 * u; P.pv = 0; P.jx = Math.sin(t * 50) * u * 1.4; P.bt = t * 4 }
      else { const v = c01((t - W) / an.R), back = eIO(c01((v - .5) / .5)); P.sy = lerp(1.2, 1, back); P.sx = lerp(.93, 1, back); P.rot = -.06 * (1 - back); P.pv = 0; P.jx = Math.sin(t * 60) * 2 * (1 - back); P.mouth = 1 - back }
    },
    under(c, an, t) { const d = t - an.W; fxRing(c, an.x0, an.y0, an.r, an.r + 160, d, .5, '#c9d98a'); fxRing(c, an.x0, an.y0, an.r, an.r + 110, d - .12, .5, ANC.paper) },
    over(c, an, t, P) {
      const d = t - an.W, Z = VIEW.z; if (d < -.05 || d > an.R) return;
      for (let i = 0; i < 9; i++) { const f = (i + .5) / 9, p = anPt(P, .12 + f * .76, .78 + Math.sin(f * PI) * .2), up = -PI / 2 + (f - .5) * 2.2; fxWaves(c, p[0], p[1], up, d - (i % 3) * .03, { n: 3, gap: .09, sp: 70 * Z, life: .5, half: .55, col: '#c9d98a', col2: ANC.paper, r0: 6 }) }
    } },
});

/* ---------- 接头 ---------- */
/* anTick 外面再包一层（41_anim.js 里 drainEvents 是按名字叫 anTick 的，所以换掉这个名字就接上了） */
{
  const at0 = anTick;
  anTick = function (G) {
    at0(G);
    for (const e of G.ev) {
      if (e.k === 'hunger') { const u = G.byId[e.u], a = u && u.team === 1 && u.def.abil && u.def.abil.find(a => a.k === 'hunger'); if (a && a.an) anAbil(G, u, a) }      /* 饥饿：内核的事件不带招式名 */
      else if (e.k === 'm4free' || e.k === 'm4drop') { const u = G.byId[e.u], r = u && RS.get(u.id); if (r && r.an && r.an.k === '叼起') { r.an = null; anStart(G, u, '落地', { W: 0, h0: AN_GRAB_H }) } }      /* 掠食完了：从半空落回来 */
      else if (e.k === 'ydBeat') { const u = G.byId[e.u], r = u && RS.get(u.id), c = r && r.an; if (u && !(c && c.k === '擂鼓' && G.t - c.t0 <= c.W + .06)) { const D = G.yd && G.yd.drum; anStart(G, u, '擂鼓', { W: 0, more: D && D.left > 0 ? 1 : 0, more0: 1 }) } }      /* 鼍鼓：每敲一下（头一下就是「鼍鼓」那个动作自己砸下去的那一下） */
      else if (e.k === 'ydEat') { const u = G.byId[e.u], an = u && anStart(G, u, '扑咬', { W: .1 }); if (an) { an.tu = null; an.tx = e.x; an.ty = e.y; an.tr = 18; an.D = Math.hypot(e.x - u.x, e.y - u.y); if (an.D > 2) an.ang = Math.atan2(e.y - u.y, e.x - u.x) } }      /* 吃小鼍：朝它扑一口 */
      else if (e.k === 'ydSludgeBoom') { const u = G.byId[e.u], r = u && RS.get(u.id); if (r) for (const an of [r.an, r.bg]) if (an && an.k === '喷泥') { an.ang = e.a; an.len = e.len; an.tu = null; an.tx = u.x + Math.cos(e.a) * 200; an.ty = u.y + Math.sin(e.a) * 200; an.D = 200 } }      /* 喷泥到点：对准内核算的泥浆线 */
      else if (e.k === 'ydPhase' || e.k === 'ydSprings') { const kk = e.k === 'ydPhase' ? 'phase' : 'drought'; for (const u of G.units) if (u.team === 1 && u.alive && u.def.abil && (e.u === undefined || u.id === e.u)) { const a = u.def.abil.find(a => a.k === kk); if (a && a.an) anAbil(G, u, a) } }      /* 饕餮换阶段（招式名是一组）、泉眼冒出来（颙的大旱） */
      else if (e.ids && e.ids.length && e.u && e.n && e.t === undefined) {      /* 只带 ids 的点名招：对准头一个被点的人（喷吐往他那儿喷） */
        const u = G.byId[e.u], r = u && RS.get(u.id), an = r && r.an, t = G.byId[e.ids[0]];
        if (an && an.t0 === G.t && an.a && an.a.n === e.n && !an.zs.length && t && t !== u) { an.tu = t; an.tx = t.x; an.ty = t.y; an.tr = t.r; const dx = t.x - u.x, dy = t.y - u.y; an.D = Math.hypot(dx, dy); if (an.D > 2) an.ang = Math.atan2(dy, dx); an.gap = an.D - u.r - t.r }
      }
    }
  };
}
{ const az0 = anZone; anZone = function (c, k, x, y, r, age, pre, L) { if (k === 'needle') fxNeedle(c, x, y, r, age, pre, L); else az0(c, k, x, y, r, age, pre, L) } }
{ const ai0 = anIdle; anIdle = function (G, u, P, now) { if (u.fly && !u.fly.land) { P.rot = -.08; P.pv = -1; P.sy = .96 + Math.sin(now * 3) * .02; P.keep = 1; return true } if (ai0(G, u, P, now)) return true; if (u.mudIn) { P.sy = 1 + Math.sin(now * 2) * .015; P.keep = 1; return true } return false } }      /* 穷奇蹲在狱墙上：不画晕；鼍躺在泥里：给个姿势，好让下面压低 */
{ const ap0 = anPose; anPose = function (G, u, al) { const P = ap0(G, u, al); if (P && u.mudIn && !P.mud) { P.mud = 1; P.sy *= .86; P.sx *= 1.05; P.up -= 5 } return P } }      /* 鼍躺在泥里：半陷下去 */

