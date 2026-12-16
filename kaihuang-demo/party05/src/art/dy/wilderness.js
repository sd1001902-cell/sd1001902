
const bQinpi = big(mBird, s => ({ d: '#1c1915', m: '#4a4038', hc: '#f4ecd9', hook: 1, bk: '#c8452d', pat: 'rgba(10,8,6,.8)', hot: 1, tl: 13, tn: 5, wsc: 1.3, wtip: '#8a7a66', belly: '#8a7a66', fs: s.st === 'sw' ? 22 : 9 }), 2.7, 0, 'qinpi');
const bGu = big(mBird, s => ({ d: '#5a4a1c', m: '#b08a2a', hc: '#f4ecd9', bk: '#3a2a1c', bl: 3, pat: 'rgba(217,165,20,.9)', hot: 1, tl: 12, tn: 4, wsc: 1.25, wtip: '#d9a514', crest: '#c8452d', belly: '#d9c070', fs: s.st === 'sw' ? 22 : 9 }), 2.8, 0, 'gu');
const bYayu = big(mSnake, { d: '#7a1f14', m: '#c8452d', hc: '#8a2418', horn: '#cdbb92', whisker: '#efe6d3', mane: '#1c1915', legs: 1, L: 36, w: 7.4, pat: 'rgba(240,200,120,.6)', hot: 1, rise: 7, amp: 4.5 }, 3, 0, 'yayu');
const bDashe = big(mSnake, { d: '#e8e0d0', m: '#a8a090', hc: '#b3392b', L: 36, w: 8.4, pat: 'rgba(179,57,43,.55)', hot: 1, rise: 6, amp: 4.5 }, 2.8, 0, 'dashe');
const bTuo = big(mSnake, { d: '#2a3a24', m: '#5a6a44', hc: '#2a3a24', legs: 1, L: 36, w: 10, amp: 1.8, pat: 'rgba(16,26,12,.65)', mane: '#16220f', hot: 1, notongue: 1 }, 2.6, 2, 'tuo');      // 鼍：一条长着四条短腿的大鳄
const bXiqu = big(mQuad, { head: 'ox', d: '#1c2a34', m: '#4a6a7a', horn: 1, hornc: '#cdbb92', tail: 'whip', ttip: '#1c2a34', L: 13.5, H: 8, lw: 4.4, lg: 7, muz: '#5a6a70', hot: 1, earc: '#3a4a54' }, 2.8, -3, 'xiqu');
const bLongchi = big(mQuad, { head: 'pig', d: '#2a2024', m: '#5a4a50', horn: 2, hornc: '#cdbb92', quill: '#1c1915', tail: 'short', L: 13, H: 8, lw: 4.4, lg: 6.5, muz: '#7a5a60', hot: 1 }, 2.8, -3, 'longchi');
const bLei2 = big(mMulti, s => ({ d: '#1c1915', m: '#8a1f18', belly: '#c8452d', bk: '#d9a514', tl: 13, tn: 3, tc: '#1c1915', wtip: '#c8452d', hot: 1, wsc: 1.25, heads: [[5, -11]], fs: s.st === 'sw' ? 22 : 9 }), 2.8, 0, 'lei2');
const bDaxie = big(mCrab, { d: '#5a1a14', m: '#b3392b', hot: 1 }, 3, 1, 'daxie');
// 颙：枭，四只眼，有耳
function bYong(s, t) { c.save(); c.scale((s.face || 1) * 2.8, 2.8); const tt = s.st === 'idle' ? t * .7 : t * 1.3, fl = Math.sin(tt * (s.st === 'sw' ? 22 : 9)) * -1.2; mBird({ d: '#3a2c20', m: '#7a5a3a', belly: '#b09a70', hr: 5, hc: '#5a4630', hook: 1, bk: '#d9a514', pat: 'rgba(20,14,10,.7)', hot: 1, tl: 8, tn: 3, wsc: 1.3, wtip: '#b09a70', fs: s.st === 'sw' ? 22 : 9 }, tt); c.translate(0, fl); poly([4.6, -8.6, 4, -13.5, 7, -9.6], '#5a4630'); poly([8.6, -9.8, 10.6, -14, 11.4, -9], '#5a4630');
  if(MYTH_INK) {
    c.save(); c.globalCompositeOperation = 'source-atop';
    poly([4.4,-9.5, 7,-9, 8.1,-7.3, 9.2,-9, 11.5,-8.3, 9.4,-7.3, 8.2,-7.4, 6.8,-4.9], '#b99865');
    poly([4.8,-5.2, 6.9,-4.7, 8.8,-4.1, 11.6,-4.8, 10.3,-2.3, 8.9,-2.9, 6,-1.8], '#302016');
    mythBrush(4.7,-4,5.9,-1,8.4,-1.1,-2.7,'#e1caa2');
    mythBrush(7.8,-8.3,10,-8.7,11.5,-6.8, 1.9, '#e1caa2');
    c.restore();
  }
  mEye(6.2, -7.2, 1.7, 1.2, 0, 1, false); mEye(10.8, -3.8, 1.5, 1.1, 0, 1, false); mEye(7, -3.6, 1.4, 1, 0, 1, false); c.restore() }
// 相柳：九首蛇身，九条颈子从一团盘着的身子里伸出来
function bXiangliu(s, t) {
  c.save(); c.scale((s.face || 1) * 2.4, 2.4); const P = { d: '#1f3a24', m: '#4a7a3a', L: 24, w: 4.6, pat: 'rgba(200,220,90,.55)', hot: 1, amp: 2.4 };
  ell(0, 9, 17, 8, '#16281a'); ell(-3, 6, 13, 6.5, '#2a4a2c');
  for (let i = 0; i < 9; i++) { const k = [4, 0, 8, 2, 6, 1, 7, 3, 5][i], a = -2.75 + k * .3 + Math.sin(t * 1.6 + k) * .07, sc = k % 2 ? .82 : 1; c.save(); c.translate(-2 + (k - 4) * 1.6, 6); c.rotate(a); c.scale(sc, k < 4 ? -sc : sc); c.translate(P.L / 2 - 2, 0); mSnake(P, t * (s.st === 'idle' ? .5 : 1) + k * .7); c.restore() }
  ell(1, 11, 15, 6, '#1f3a24'); c.strokeStyle = 'rgba(200,220,90,.5)'; c.lineWidth = 1; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(-9 + i * 6, 11, 4, 3.5, 5.9); c.stroke() }
 if (MYTH_INK) {
   c.save(); c.globalCompositeOperation = 'source-atop';
    // 相柳盘身交叠，压住九条颈根。
    mythBrush(-13,11,-3,16,15,10,-5, '#112817');
    mythBrush(-12,10,0,13,14,9,-3,'#629050');
    for(let i=0;i<4;i++) {
      const x=-9+i*6;
      poly([x-2,9.3,x,8,x+2,9.3,x,11.6], '#88a352');
      poly([x-1.3,9.6,x,9.1,x+1.3,9.6,x,10.6], '#314a24');
    }
   c.restore();
 }
  c.restore();
}
// 祝融：火鬃的巨兽，身边盘着两条火龙
function bZhurong(s, t) {
  c.save(); c.scale((s.face || 1) * 2.8, 2.8); c.translate(0, -3); const tt = s.st === 'idle' ? t * .6 : t * 1.3, DR = { d: '#c8452d', m: '#f0a030', horn: '#ffe9a8', whisker: '#ffe9a8', L: 20, w: 3.2, hot: 1, notongue: 1, amp: 2.6 };
  c.save(); c.translate(-10 + Math.sin(t * 1.3) * 3, -15 + Math.cos(t * 1.7) * 2); c.rotate(-.25); c.globalAlpha *= .9; mSnake(DR, t * .8); c.restore();
  glow(0, 0, 26, 'rgba(240,150,50,.22)');
  mQuad({ head: 'cat', d: '#7a1f14', m: '#d9603a', mane: '#f0a030', tail: 'bushy', tn: 3, tc: '#f0a030', ttip: '#ffe9a8', L: 13, H: 7.6, lw: 4.4, lg: 7.5, fang: 1, hot: 1, horn: 2, hornc: '#ffe9a8', stripe: 'rgba(60,10,6,.6)', muz: '#5a1410' }, tt);
 if (MYTH_INK) {
    mythQuad(tt,'zhurong');
 }
  c.save(); c.translate(6 + Math.cos(t * 1.5) * 3, 13 + Math.sin(t * 1.9) * 1.5); c.rotate(.15); mSnake(DR, t * .8 + 2); c.restore();
  c.restore();
}
// 九凤：九首的大鸟，玄身金喙，尾羽很长
function bJiufeng(s, t) {
  c.save(); c.scale((s.face || 1) * 2.9, 2.9); const tt = s.st === 'idle' ? t * .7 : t * 1.3, fs = s.st === 'sw' ? 22 : 9, fl = Math.sin(tt * fs) * -1.2;
  mBird({ d: '#141a34', m: '#3a4f90', belly: '#7a8ac0', bk: '#d9a514', hook: 1, tl: 17, tn: 7, tsp: .17, tcs: ['#141a34', '#3a4f90', '#d9a514'], tw: 4.2, wsc: 1.35, wtip: '#7a8ac0', crest: '#d9a514', hot: 1, fs }, tt);
  c.translate(0, fl); const D = '#141a34';
 if (MYTH_INK) {
    c.save(); c.globalCompositeOperation = 'source-atop';
    mythPlumes(-fl/1.2,7,17,.17,'#bccad9','#434e84');
    c.restore();
 }
  for (let i = 0; i < 8; i++) { const a = -2.5 + i * .33 + Math.sin(t * 2 + i) * .05, r = 10.5 + (i % 2) * 3.2, x = 6 + Math.cos(a) * r, y = -4 + Math.sin(a) * r; stroke2(5, -3, 5.5 + Math.cos(a) * r * .5, -3.5 + Math.sin(a) * r * .5 - 1, x, y, 2.2, 1.6, D);
    if(MYTH_INK) {
      c.save(); c.clip(); c.globalCompositeOperation = 'source-atop';
      mythBrush(5,-3,5.5+Math.cos(a)*r*.5,-4.7+Math.sin(a)*r*.5,x,y,-1.7,'#677bb7');
      c.restore();
    }
    dot(x, y, 2.5, D);
    if(MYTH_INK) {
      c.save(); c.clip(); c.globalCompositeOperation = 'source-atop';
      mythBrush(x-2,y-.2,x-1.7,y+2.2,x+1.9,y+.9,-2.3,'#839bcd');
      poly([x-1.8,y-1.6, x,y-2, x+1.5,y-1.4, x-.6,y-1.3], '#e9bc48');
      c.restore();
    }
     c.fillStyle = '#d9a514'; c.beginPath(); c.moveTo(x + 1.8, y - 1.1); c.lineTo(x + 5.2, y + .3); c.lineTo(x + 1.8, y + 1.2); c.fill(); mEye(x + .5, y - .5, 1.4, 1, 0, 1, false); tuft(x - .6, y - 2.2, -1.9, 2.6, 1.2, '#d9a514', .15) }
  c.restore();
}
// 鲲：北冥的巨鱼。血掉到一半，背上生出翅膀（化而为鸟，其名为鹏）
function bKun(s, t) {
  c.save(); c.scale((s.face || 1) * 3.1, 3.1); const wv = Math.sin(t * (s.st === 'idle' ? 2.2 : 5)), D = '#12283c', M = '#2f6f8f', half = s.b && s.b.mhp && s.b.hp < s.b.mhp * .5; c.lineCap = 'round'; c.translate(0, wv * 1.2);
  glow(0, 2, 30, 'rgba(60,130,170,.18)');
  if (half) { const fl = Math.sin(t * 7); mWing(-2, -7, fl, .7, '#1c3a54', 2.1, '#9ac4d8') }
  for (const k of [-1, 1]) brushP(qPts(-15, 0, -21, k * 3 + wv * 2.5, -27, k * 9.5 + wv * 5, 8), W_PLUME(7), lgrad(-15, 0, -27, k * 9, [[0, D], [1, '#3f8aa8']]));
  c.fillStyle = lgrad(0, -11, 0, 11, [[0, D], [.55, M], [1, '#cfe4ea']]); c.beginPath(); c.moveTo(-17, 0); c.bezierCurveTo(-11, -9.5, 4, -13, 15, -6.5); c.bezierCurveTo(21, -3, 21, 4, 15, 7.5); c.bezierCurveTo(4, 12, -11, 8, -17, 0); c.fill();
 if (MYTH_INK) {
   c.save(); c.clip(); c.globalCompositeOperation = 'source-atop';
    mythEdge(D, .85);
    mythBrush(-16,-1,-5,-11,10,-8, -4, '#498eae');
    mythBrush(-13,2,-4,8,13,6, -4.5,'#d1e5ee');
    mythBrush(6,-7,12,-2,6,5, 4, '#12283c');
    mythBrush(6,-7,10,-2,5,5, 1.5, '#9ac4d8');
    poly([9,-2, 12,-5.7, 17,-4.5, 18,-1, 14,1], D);
    mythBrush(8,-6,13,-7,17,-4.5,-2,'#a7cfda');
   c.restore();
 }
  c.strokeStyle = 'rgba(200,230,240,.35)'; c.lineWidth = .8; for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(-11 + i * 4.2 + r * 2, -3 + r * 4.4, 3, -1.1, 1.1); c.stroke() }
  brushP(qPts(-2, -10.5, -5, -17, -11, -17.5, 7), W_PLUME(5.6), D); brushP(qPts(4, 6, 1, 12 + wv * 1.5, -5, 13 + wv * 2, 7), W_PLUME(4.6), '#1c4a64');
 if (MYTH_INK) {
   c.save(); c.globalCompositeOperation = 'source-atop';
    mythBrush(-3,-11,-6,-16,-10,-17,-1.8,'#6294a8');
    mythBrush(3,6,1,10+wv*1.5,-4,12.6+wv*2,-2.5,'#6294a8');
   c.restore();
 }
  c.strokeStyle = '#0a1620'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(20.4, 1.2); c.quadraticCurveTo(15, 5.4 + (s.b ? s.b.mouth * 2 : .6), 9.5, 3.4); c.stroke();
  c.strokeStyle = 'rgba(240,250,250,.7)'; c.lineWidth = .8; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(19.5, 2.4); c.quadraticCurveTo(24, 3 + k * 2.5, 27, 2 + k * 5 + wv); c.stroke() }
  mEye(13.5, -2.6, 3.2, 2.2, -.05, 1, false);
  if (half) { const fl = Math.sin(t * 7); mWing(1, -8, fl, 1, '#1c3a54', 2.2, '#cfe4ea') }
  c.restore();
}
// 登记表（50_render.js 里并进 BART）：画法、放多大、往上提多少
const BART3 = {
  qinpi: [MYTH_INK ? tx4.qinpi : bQinpi, .95, 0], gu: [MYTH_INK ? tx4.gu : bGu, .95, 0], yayu: [MYTH_INK ? tx4.yayu : bYayu, .8, 4], dashe: [MYTH_INK ? tx4.dashe : bDashe, .8, 4], tuo: [MYTH_INK ? tx4.tuo : bTuo, .95, 6], xiangliu: [MYTH_INK ? tx4.xiangliu : bXiangliu, .95, 0],
  yong: [MYTH_INK ? tx4.yong : bYong, .95, 0], lei2: [MYTH_INK ? tx4.lei2 : bLei2, .95, 0], zhurong: [MYTH_INK ? tx4.zhurong : bZhurong, .95, 6], xiqu: [MYTH_INK ? tx4.xiqu : bXiqu, .95, 7], longchi: [MYTH_INK ? tx4.longchi : bLongchi, .95, 7], jiufeng: [MYTH_INK ? tx4.jiufeng : bJiufeng, .95, 0],
  daxie: [MYTH_INK ? tx4.daxie : bDaxie, .95, 4], kun: [MYTH_INK ? tx4.kun : bKun, .8, 0],
};

/* —— 炼狱：尸毒染色。把画好的小图整体压成发青发黑，再加几块烂斑，外面透一圈绿光 —— */
function tintHell(sp, sd) {
  const w = sp.cv.width, h = sp.cv.height, a = mkCv(w, h), g = a.getContext('2d'); g.drawImage(sp.cv, 0, 0);
  g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(34,62,34,.52)'; g.fillRect(0, 0, w, h);
  let x = sd * 97 + 13; const rn = () => (x = (x * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  for (let i = 0; i < 7; i++) { const px = w * (.25 + rn() * .5), py = h * (.25 + rn() * .5), r = w * (.03 + rn() * .05); g.fillStyle = i % 3 ? 'rgba(12,20,10,.55)' : 'rgba(150,200,70,.45)'; g.beginPath(); g.ellipse(px, py, r, r * .7, rn() * 3, 0, TAU); g.fill() }
  const b = mkCv(w, h), q = b.getContext('2d'); q.shadowColor = 'rgba(120,235,80,.85)'; q.shadowBlur = w * .035; q.drawImage(a, 0, 0); q.shadowBlur = 0; q.drawImage(a, 0, 0);
  return { cv: b, w: sp.w, h: sp.h };
}

function mkCv(w, h) { const cv = document.createElement('canvas'); cv.width = Math.max(1, Math.ceil(w)); cv.height = Math.max(1, Math.ceil(h)); return cv }
const BART = {
  gudiao: [bGudiao, .95, 0], bifang: [bBifang, .62, 6], jiuweihu: [bFox, .82, -6], zhuyan: [bZhuyan, 1, 0], taowu: [bTaowu, .62, -4], qiongqiB: [bQiongqi, .78, 0],
  zhuhuai: [bZhuhuai, .95, 7], jiuying: [null, .5, 0], taotieB: [bTaotie, .6, 0], fei: [bFeiniu, .62, -4], kui: [bKui, .6, -4], kunpengB: [bKunpeng, .62, 4],
  gonggong: [bGonggong, .52, 2], chiyou: [bChiyou, .52, -6], hundunB: [bHundun, .8, 0],
};
Object.assign(BART, BART3);      // 2.3 新加的凶兽（24_art_v3.js）
let HELLB = null;                // 炼狱里给凶兽染色用的离屏画布
function bBo(s, t) { c.save(); c.scale((s.face || 1) * 2.5, 2.5); c.translate(0, -3); mQuad({ head: 'horse', d: '#b8b0a0', m: '#f4ecd9', hd: '#efe6d3', horn: 1, hornc: '#d9a514', tail: 'horse', tc: '#141010', mane: '#141010', lg: 9.5, hoof: '#141010', fang: 1, hot: 1, L: 12, H: 6.6 }, t * 1.6); c.restore() }
const AART = { bo: [bBo, .95, 0], jiuwei: [bFox, .8, -6], qiongqi: [bQiongqi, .74, 0], taotie: [bTaotie, .5, 0], kunpeng: [bKunpeng, .56, 4], hundun: [bHundun, .7, 0] };
function drawJiuying(s, t) {if(MYTH_INK)return mx4.hydra(s,t); yBody(0, 60, 1, t); for (let i = 0; i < 9; i++) { const a = -Math.PI + .25 + i * (Math.PI - .5) / 8, hx = Math.cos(a) * 90 * (1 + (i % 2) * .25), hy = 60 + Math.sin(a) * 120 * (1 + (i % 2) * .2) + Math.sin(t * 2 + i) * 6, k = i % 2 ? 'fire' : 'water'; yNeck((i - 4) * 5, 62, (i - 4) * 5 + hx * .1 + (i % 2 ? 8 : -8), 30, hx * .7, hy + (62 - hy) * .4, hx, hy, k, false); c.save(); c.translate(hx, hy); bHead({ kind: k, st: s.st === 'spit' && i < 5 ? 'spit' : 'idle', ang: Math.atan2(hy - (hy + (62 - hy) * .4), hx - hx * .7), flinch: s.flinch }, t); c.restore() } }
function drawBossArt(id, s, t, tbl) { const B = (tbl || BART)[id]; c.save(); c.translate(0, B[2]); c.scale(B[1], B[1]); if (id === 'jiuying') { c.translate(0, -30); drawJiuying(s, t) } else B[0](s, t); c.restore() }

/* 开荒副本 · 山野生灵。猲狙、山膏、并封用手选配色，其他依原色。
   沿用原有动作、轮廓和眼光。野怪由 dySprite 烘焙四帧，凶兽随动作实时画。 */
const fieldFur = new Map();
if (typeof KH_DETAIL === 'undefined' || KH_DETAIL) {
  fieldFur.set(MART.heju[1], { wolf: true, ink: '#17171e', mid: '#444553', light: '#71727d', rim: '#aca9a7', jaw: '#7a2a20' });
  fieldFur.set(MART.shangao[1], { ink: '#50180f', mid: '#af3721', light: '#dc5733', rim: '#fb9661', jaw: '#6d1a12' });
  fieldFur.set(MART.bingfeng[1], { twin: true, ink: '#0e0c0e', mid: '#31292a', light: '#504246', rim: '#88736b', jaw: '#100d0f' });
}
// 山野生灵的个体配色。三兽沿用原笔，其余按原有皮毛色调和明暗。
const wildInk = typeof KH_DETAIL === 'undefined' || KH_DETAIL;
const wildD = 'rgba(17,12,16,.55)', wildL = 'rgba(255,243,212,.37)', wildS = 'rgba(29,15,18,.33)';
const wildPals = new Map();
function wildCoat(p) {
  const d = p.d || INK, m = p.m || '#3b322a', key = d + m;
  let f = wildPals.get(key);
  if (!f) {
    const tint = (a,b,r) => {
      const x = parseInt(a.slice(1),16), y = parseInt(b.slice(1),16);
      return 'rgb(' + [16,8,0].map(s => Math.round(((x>>s)&255)*(1-r)+((y>>s)&255)*r)).join(',') + ')';
    };
    f = { natural:true, ink:tint(d,'#130d10',.58), mid:tint(d,m,.61), light:tint(m,'#fff7d9',.14), rim:tint(m,'#fff7d9',.44) };
    wildPals.set(key,f);
  }
  return f;
}
function wildHair(w) {
  c.save(); c.clip(); c.globalCompositeOperation="source-atop";
  c.strokeStyle='rgba(24,17,17,.42)'; c.lineWidth=w; c.stroke(); c.restore();
}
function wildEar(x,y,r) {
  fieldClip(wildD,.78);
  ell(x+.12,y+.2,r*.61,r*.62,'rgba(96,35,23,.56)');
  stroke2(x-r*.8,y,x-r*.35,y-r*.96,x+r*.59,y-r*.51,.57,.1,wildL);
  c.restore();
}
function wildLid(x,y,w) {
  c.save(); c.translate(x,y); c.scale(w/2,1);
  poly([-3.17,-1.74,-.22,-1.15,2.49,-.09,.38,1.22,-1.28,.76], 'rgba(10,6,9,.85)');
  brushP(qPts(-4.35,-1.97,-1.1,-2.13,2.22,-.22), W_LEAF(.84),wildL);
  c.restore();
}
function wildMuzzle(k) {
  const x=k==='pig'?7:k==='ox'?7.2:5.4, y=k==='pig'?1.4:k==='ox'?2.4:1.6;
  fieldClip(wildD,.81);
  stroke2(x-2,y+.3,x,y+2.12,x+2.5,y+.3,1.65,.9,wildS);
  stroke2(x-1.77,y-.4,x-.44,y-2.3,x+1.57,y-.93,.72,.18,wildL);
  c.restore();
}
function wildFace(p,k) {
  const long = k==='horse'||k==='goat'||k==='deer', cat = k==='cat', rat = k==='rat', pig = k==='pig', ox=k==='ox';
  fieldClip('rgba(16,10,12,.65)',.86);
  if (long || ox) {
    // 宽额长吻，羊、鹿与牛的鼻梁和颌部
    poly([-4.7,-4.6,-2.7,-.48,-2.5,-1.8,-.4,1.71,2.3,2.86,7,2.91,5.2,4.7,-4.9,4.8],wildS);
    brushP(qPts(-3.9,-2.9,-1,-4.95,3.8,-3.54),W_LEAF(1.07),wildL);
    poly([3.4,-3.82,5.2,-3.28,8.7,-.45,8.3,.7,6.46,.04],wildL);
    stroke2(-1.6,-1.36,-.9,2.27,3.8,2.33,1.32,.21,wildD);
    stroke2(-1.45,-2.2,-.27,.89,1.8,1.26,.24,1.06,wildL);
    stroke2(3.3,1.12,5.36,3.1,8.74,1.66,.32,.93,wildD);
    if(k==='deer') for (let i=0;i<3;i++) dot(-3+i*.86,-1.6+(i%2)*1.1,.35,'#fff3d0');
  } else {
    // 额纹和颊鬃；白面、赤面与黑面保留各自的底色
    poly([-4.5,-3.74,-2.1,-1.3,-3,-1.32,.5,1.02,-1.46,.87,4.4,3.17,7,1.81,6.4,5,-4.6,5],wildS);
    stroke2(-3.81,.57,-.32,3.87,3.62,3.18,.82,.18,wildD);
    brushP(qPts(-4,-2.14,.8,-5.52,5.17,-2.36),W_LEAF(1.22),wildL);
    if (cat || pig) {
      stroke2(-2.9,-1.48,-1.64,.6,1.61,.99,1.04,.08,wildD);
      stroke2(-1.7,1.45,-.03,2.64,2.12,2.04,.4,.87,wildL);
      if(cat) {
        poly([-1.35,-4.93,.72,-4.98,1.62,-2.78],wildD);
        poly([1.82,-5.12,3.33,-4.77,3.28,-3.05],wildD);
      }
      stroke2(1.87,1.59,3.2,3.4,6.35,2.38,.17,1.02,wildD);
    } else {
      poly([-2,-.79,.4,.1,2.34,.4,5,-.9,5.68,.64,4.3,1.65,.1,1.6,1.32,1.27],wildL);
      if(rat) { dot(2,1.85,.32,wildD); dot(2.87,2.24,.26,wildD); dot(3.1,1.39,.25,wildD) }
      stroke2(3.1,.72,4.3,3,8.46,1.74,.96,.24,wildD);
    }
  }
  wildLid(pig?2.2:cat||ox||long?2.6:2.4, cat?-1.2:ox||pig||long?-1.6:-1.4, cat||ox?2.2:2);
  c.restore();
}
function wildFeather(a,L,j) {
  fieldClip(wildD,.71); c.rotate(a);
  poly([0,-1.94,L*.42,-1.84,L,-.08,L*.58,-.63,1,.37],j%2?'rgba(255,250,217,.13)':'rgba(255,250,217,.24)');
  stroke2(.25,.41,L*.51,.54,L-.51,.08,.66,.06,wildS);
  stroke2(1.27,-.1,L*.39,-.66,L*.85,-.23,.36,.04,wildL);
  c.restore();
}
function wildBush(x,y,a,L,w) {
  fieldClip(wildD,.77);
  const tipX=x+Math.cos(a-.5)*L, tipY=y+Math.sin(a-.5)*L;
  const bowX=x+Math.cos(a)*L*.55, bowY=y+Math.sin(a)*L*.55-3;
  brushP(qPts(x,y,bowX,bowY-w*.36,tipX,tipY),W_LEAF(w*.24),'rgba(255,243,210,.32)');
  brushP(qPts(x+.2,y,bowX,bowY+w*.41,tipX,tipY),W_LEAF(w*.22),'rgba(23,14,18,.42)');
  c.restore();
}
function wildPoint(x,y,b,h) {
  fieldClip(wildD,.96);
  poly([x,y,b-.22,h,b-2.16,h-.06],'rgba(194,103,76,.43)');
  stroke2(x,y+.15,b-.59,h-1.15,b+.22,h,.16,.68,'rgba(255,238,218,.35)');
  c.restore();
}


function wildMantle(p) {
  fieldClip(wildD,1.1);
  const f=wildCoat(p);
  poly([-10,-5,-6,-.2,-7,-1, -6.3,1, -3.7,4.3, -4.2,3, .8,5,6.8,1,6.1,8,-9,10], f.ink);
  stroke2(-8,4.5,-8.1,7.5,1,7,1.3,.18,f.light);
  c.beginPath(); c.moveTo(-6.8,-1.2); c.quadraticCurveTo(-5.6,-10.5,2,-10.5);
  c.lineTo(6.8,-3.25);c.lineTo(2.4,-4.1);c.lineTo(3.2,-2);c.lineTo(-1.6,-4.1);
  c.lineTo(-1,-2.8);c.lineTo(-4,-3.9);c.closePath();c.fillStyle=f.mid;c.fill();
  brushP(qPts(-7.3,-1.4,-4.5,-11.17,3.3,-10.1),W_LEAF(1.36),f.light);
  brushP(qPts(-5.2,-6.5,-3.8,-9.2,-.1,-10.1),W_LEAF(.69),f.rim);
  stroke2(6.7,-5.6, 1.88,-5.1, 4.82,1.8,1.45,.1,f.ink);
  stroke2(3.21,3.3,1.65,.82,-2.5,2.3,.9,.13,f.light);
  c.restore();
}
function wildApeHead() {
  fieldClip(wildD,.95);
  stroke2(2,-11.3,5.7,-14,9.6,-13.64,1.7,.17,wildL);
  poly([1.45,-12.4,4.4,-10.6,3.94,-11.87,6.52,-9.5,7.8,-5.6,2,-6.8],wildD);
  brushP(qPts(3.2,-8.8,4.2,-6.6,8.3,-6.6),W_LEAF(.97),wildL);
  c.restore();
}
function wildApeSnout() {
  fieldClip(wildD,.67);
  poly([5.6,-11.45,7.7,-12.48,9.24,-11.56,11.7,-12.2,12.1,-10.29,9.66,-9.4,8.8,-9.6,6,-10.17],wildD);
  stroke2(6.3,-10.3,5.8,-8.67,8.6,-7.78,.7,.13,wildL);
  poly([8.5,-9.28,10.26,-9.28,9.52,-8.6],'#341a14');
  c.restore();
}
function wildKnuckle(x,y) {
  fieldClip(wildD,.72);
  stroke2(x-1.48,y+.16,x-.8,y-2,x+1.1,y-.86,.65,.25,wildL);
  for(const k of [-.64,.12]) stroke2(x+k,y+.34,x+k+.16,y+.7,x+k-.13,y+1.71,.12,.6,wildD);
  c.restore();
}
function wildBreast() {
  fieldClip(wildD,.92);
  poly([-6.5,-1.6,-5.2,.42,-3.6,.16,-4,1.1,-.36,.2,-.98,1.86,3,.33, 8,-4.4,8,2,-.2,6,-6.2,5],wildS);
  brushP(qPts(-5.44,.73,-2.5,4.8,4.38,1.65),W_LEAF(.93),wildL);
  for(let i=0;i<3;i++) stroke2(3-i*2.1,-.62,2.35-i*2.1,.92,.47-i*2.1,1.3,.63,.1,wildL);
  c.restore();
}
function wildBirdHead(x,y,r) {
  fieldClip(wildD,.91); c.translate(x,y); c.scale(r/4,r/4);
  poly([-4.4,-1.23,-1,.1,-1.7,.39,.69,1.2,4,.39,4.3,3.14,-3.16,4.41],wildD);
  stroke2(-3.6,-.81,-1.92,-4.3,2.6,-2.72,1.27,.21,wildL);
  brushP(qPts(-2.1,1.18,.27,2.92,2.85,1.6),W_LEAF(.91),wildL);
  wildLid(.78,-.6,1.87); c.restore();
}
function wildBill(x,y) {
  fieldClip(wildD,.84);
  poly([x,y-.36,x+7,y+.41,x+5.6,y+2.6,x-.1,y+2],wildS);
  stroke2(x+.1,y-.84,x+2.6,y-.6,x+4.8,y+.03,.54,.05,wildL);
  c.restore();
}
function wildArm(run){
  fieldClip(wildD,.74);
  stroke2(4.48,-5.2,10.54,.62+run,9.37+run*1.8,10.22,1.2,.1,'rgba(255,232,175,.25)');
  stroke2(3.4,-2.73,5.98,-.95,7.29,-1.35,.4,.85,wildD);
  c.restore();
}
function wildLeg(sw){
  fieldClip(wildD,.67);
  stroke2(2.42,5.74,3.1+sw*.37,9,2.64+sw,12.66,1.39,.28,'rgba(255,232,175,.26)');
  c.restore();
}


function wildFishBody(x) {
  fieldClip(wildD,.9); c.translate(x,0);
  brushP(qPts(-8,.16,-3.1,-1.24,3,-.6), W_LEAF(2.2),wildS);
  brushP(qPts(-8,.35,-2.38,4.35,4,3.18), W_LEAF(1.28),wildL);
  brushP(qPts(-7.3,-1, -2.7,-5.11,3.1,-3.25),W_LEAF(1.1),wildL);
  for (let i=0;i<2;i++) for (let j=0;j<=i;j++){
    const a=-6.96+i*2.14, b=j*2.56-i*1.28;
    stroke2(a,b-1.46,a+2.16,b,a,b+1.4,.32,.76,wildD);
    stroke2(a+.49,b-.84,a+1.1,b,a,b+.77,.4,.05,wildL);
  }
  c.restore();
}
function wildGills() {
  fieldClip(wildD,0);
  brushP(qPts(-2,-5.28,7,-7,10.5,-.5),W_LEAF(1.58),wildD);
  brushP(qPts(-2,5.19,7,6.4,10.5,-.5),W_LEAF(1.56),wildD);
  poly([-3,.4,.14,1.08,4,.12,8.44,1.06,10.5,1.7,9.1,4.61,-1,6.38,-2.65,4.72],wildS);
  brushP(qPts(-3.43,1.93,3.88,6.7,9,1),W_LEAF(1.37),wildL);
  brushP(qPts(-2,-4.82,2.8,-6.2,8.72,-2.18),W_LEAF(1.19),wildL);
  brushP(qPts(4,-4.3,.78,1.7,5.4,4.24),W_LEAF(1.34),wildD);
  brushP(qPts(4.98,-3.5,2.4,.5,5.61,3.47),W_LEAF(.73),wildL);


  wildLid(7,-1.6,2);
  c.restore();
}
function wildScales(pts,w) {
  // 依原骨线合并成一层腹甲和一排鳞片；相柳的九个头也共用这套画法。
  c.save(); c.globalCompositeOperation = 'source-atop';
  const n=pts.length;
  c.beginPath();
  for(let i=1;i<n-1;i++) c.lineTo(pts[i][0], pts[i][1]+w*(1-i*.046)*.12);
  for(let i=n-2;i>0;i--) c.lineTo(pts[i][0], pts[i][1]+w*(1-i*.046)*.29);
  c.closePath(); c.fillStyle=wildS; c.fill();
  c.beginPath();
  for(let i=3;i<n-1;i+=2) {
    const a=pts[i-1],b=pts[i],d=pts[i+1], z=w*(1-i*.046);
    c.moveTo(a[0],a[1]-.09*z); c.lineTo(b[0],b[1]-.36*z);
    c.lineTo(d[0],d[1]-.09*z); c.lineTo(b[0],b[1]-.06*z); c.closePath();
  }
  c.fillStyle=wildL; c.fill(); c.restore();
}
function wildViper(x,y,W) {
  if(W<=4.6) {
    c.save(); c.translate(x,y); c.globalCompositeOperation='source-atop';
    poly([-2.82,-1.27,1.35,.68,5.93,.18,2.77,1.4,-2.17,.87],wildD);
    poly([-2.01,-2.31,1.41,-2.78,4.44,-1.62,.22,-2.07],wildL);
    c.restore();return;
  }
  fieldClip(wildD,.83); c.translate(x,y);
  poly([-3.1,-W*.53,-.89,-.18,-1.67,-.09,1.2,W*.24,7.4,-.51,5.83,W*.43,-3.2,W*.65],wildS);
  brushP(qPts(-3.44,-W*.52,.98,-W*.79,5.32,-W*.36),W_LEAF(1.03),wildL);
  brushP(qPts(-3.36,.78,-.47,W*.68,5.72,.91),W_LEAF(1.27),wildL);
  stroke2(-1.67,-.53,.68,W*.42,7,-.44,.29,1.1,wildD);
  poly([4.26,-W*.38,5.45,-1.1,3.77,-1.36],wildL);
  dot(5.49,-1,.36,wildD);
  wildLid(1.8,-W*.25,2); c.restore();
}
function wildTalon(x,run) {
  fieldClip(wildD,.8); c.translate(x,4);c.transform(1,0,run*.455,1,0,0);
  poly([-1.9,-.1,1.84,.22,.27,4.4,-1.6,4.94],wildL);
  stroke2(-1.6,1.26,-.57,2.12,1.52,2.15,.61,.08,wildD);
  stroke2(-1.45,2.46,-.11,3.47,1.3,3.31,.74,.21,wildD);
  c.restore();
}
function wildCarapace() {
  fieldClip(wildD,1.06);
  for(const s of [-1,1]){
    c.save(); c.scale(s,1);
    poly([3.86,-3.62,6.84,-2.83,9.93,.77,9.12,3.12,6.57,2.68],wildS);
    poly([4.41,-2.21,6.82,-1.95,8.96,1.44,6.75,.03,6.6,1.8],wildL);
    stroke2(1.71,-4.77,6.72,-5.07,10.31,1.4,.96,.1,wildL);
    c.restore();
  }
  for(const x of [-2.5,.48,3.38]) poly([x-1,-3.79,x+1.08,-3.85,x-1,1.71],wildL);
  poly([-11,2.28,10.48,2.2,10.36,3.36,-11,3.36],wildS);
  stroke2(-11,2.32,1,3.02,10.1,2.46,.41,.81,wildL); c.restore();
}
function wildNeck() {
  fieldClip(wildD,.78);
  stroke2(8.4,.84,12.29,-2,12.57,-6.93,1.23,.65,wildL);
  stroke2(10.18,1,13,-1.14,14.1,-6.12,.32,.62,wildL);
  c.restore();
}
function wildFilm() {
  fieldClip('rgba(94,69,24,.55)',.53);
  brushP(qPts(-1,1,-2.6,-6,.41,-13),W_LEAF(.71),'rgba(132,83,39,.57)');
  for (let i=0;i<3;i++) stroke2(-1.45,-3-i*2.14,.38,-3.69-i*2.5,1.19,-6-i*2.2,.39,.08,wildS);
  c.restore();
}
function wildThorax() {
  fieldClip(wildD,.78);
  brushP(qPts(-10,.22,-7,3.41,-.4,1.22),W_LEAF(2.63),wildS);
  brushP(qPts(-10,.3,-7,-3.46,-.4,-.4),W_LEAF(1.4),wildL); c.restore();
}
function wildFin(bx,wv,side) {
  fieldClip(wildD,.8);
  brushP(qPts(bx-8.7,0,bx-12.5,-.2+2*side+wv*2,bx-15, 5.5*side+wv*3),W_LEAF(.88),wildL);c.restore();
}
function wildBugJoint(){
  fieldClip(wildD,.75);
  brushP(qPts(-.98,-.7,.49,-3.85,4.46,-1.35),W_LEAF(.93),wildL);
  stroke2(-1.39,.17,.72,2.13,4.71,.97,1.12,.14,wildS); c.restore();
}


function wildTunic() {
  fieldClip('rgba(10,7,7,.83)',.96);
  poly([-6.2,-6,-2.9,-6.7,.28,-3.37,4.8,-5,5.4,-1.7,-.68,.36,-5.4,-2.19],wildL);
  poly([-6,-5.77,.08,-2.71,4.4,-4.1,5.17,-2.21,-1,-.49,-5.6,-2.79],wildD);
  poly([-5.75,-1.23,-2.24,-.22,-3.67,1.43,-4,5.68,-5.16,6.97],'#805434');
  poly([-3.36,3.04,-1.02,2.79,-1.61,7.62,-4.28,7.44],'#513622');
  poly([-.52,2.16,2.26,2.16,1.84,8.44,-.95,7.89],'#714530');
  poly([-6.22,.28,5.42,.6,5.77,2.7,-6.4,2.57],'#291714');
  poly([-6,.51,4,.92,5.64,2.17,-6,2.03], RED);
  poly([-2.6,1.39,-1.62,.11,-.59,1.31,-1.66,2.63],GOLD);
  stroke2(-5.91,6.27,-.4,7.38,4.6,6.63,.7,.25,wildL);
  c.restore();
}
function wildZaoFace() {
  fieldClip(wildD,.77);
  poly([-5,-11.5,-2,-10.28,-3,-11.42,1,-8.43,3,-8.68,1.2,-6.06,-4.48,-6.61],wildS);
  stroke2(-4.47,-11.76,-2.37,-8.6,.24,-8.33,1.61,.11,wildL);
  poly([-2.2,-12.7,2.6,-12.19,5,-12.8,4.66,-11.25,.92,-10.45],wildD);
  poly([-2.57,-10.72,.67,-9.58,-.82,-9.47],RED);
  c.restore();
}
function wildBangs() {
  fieldClip(wildD,.7);
  for (let k=0;k<3;k++) brushP(qPts(-5+k*2.23,-12.14,-4+k*2.18,-16.1,-1+k*1.5,-17.8),W_LEAF(1.02),wildL);
  c.restore();
}
function wildTooth() {
  fieldClip(wildD,.49);
  poly([1.2,-9,2.17,-9,2.81,-1.22,1.46,-3.11],'#c4a986'); c.restore();
}
function wildOval() {
  fieldClip(wildD,1.07);
  poly([6.74,-6.8,3.85,-1.3,8.83,-4.5,7.13,-1.2,10.14,.02,5.03,4.29,5.73,1.32,3.41,2.48,3.71,-5.6],wildL);
  poly([6.65,-3.92,8.61,0,6.69,3.38,4.38,.1],wildD);
  stroke2(3.1,-1.42,3.73,-5.18,7.14,-5.48,.8,.16,wildL);
  c.restore();
}
function wildClaw() {
  fieldClip(wildD,.98);
  poly([-.59,-3.04,2.62,-.02,2.8,-1.68,5.83,-.52,7.9,-2.27,12.8,-.41,11.2,2.29,.86,2.77],wildS);
  brushP(qPts(.6,-1.98,2.85,-6.2,7.9,-5.28),W_LEAF(1.46),wildL);
  brushP(qPts(1.24,-.85,3.16,-4.77,5.42,-3.51),W_LEAF(.68),wildL);
  stroke2(4.81,.74,7.88,-.11,8.65,-2.64,.2,1.04,wildD);
  c.restore();
}
function wildCrab() {
  fieldClip(wildD,1.17);
  poly([-12.7,-4.31,-10,-.68,-8,-1.11,-6,.12,-1,1.1,5,.28,8,-1.12,9,-.62,12,-3.49,11.68,5.37,1,6.49,-12,4.39],wildS);
  for (const s of [-1,1]) {
    c.save();c.scale(s,1);
    poly([.38,-5.9,6.2,-5.73,3,-4.71,8.61,-4.02,4.22,-3.91,1.2,-4.71],wildL);
    brushP(qPts(6.94,-4.97,11.48,-3.07,10.44,.09),W_LEAF(.92),wildL);
    stroke2(10.43,-1.51,8.78,2.85,.17,2.19,.96,.17,wildD);
    stroke2(8.8,1.77,4.05,3.98,.15,2.87,.17,.84,wildL);
    stroke2(6.36,4.06,2.66,4.98,0,4.26,.54,.11,wildL);
    c.restore();
  }
  c.restore();
}

// 在原路径内落笔，不让边线加宽剪影。
function fieldClip(ink, w) {
  c.save(); c.clip(); c.globalCompositeOperation = 'source-atop';
  if (w) { c.strokeStyle = ink; c.lineWidth = w; c.stroke() }
}
function fieldTail(f, t, sw, x, y) {
  fieldClip(f.ink, .75);
  if (f.wolf) {
    const a = Math.PI + .55 + Math.sin(t * 4) * .08;
    const xx = x + Math.cos(a - .5) * 10, yy = y + Math.sin(a - .5) * 10, crest = y + Math.sin(a) * 5.5 - 3;
    brushP(qPts(x, y, x - 5, crest, xx, yy, 8), W_PLUME(3), f.mid);
    stroke2(x - 2, y - 2, x - 5.5, crest - 1, xx + .9, yy - .7, .98, 0, f.light);
  } else {
    brushP(cPts(x, y, x - 7, y + 2, x - 11, y - 7 + sw * .5, x - 8, y - 13, 10), W_TAPER(1, .12), f.light);
  }
  c.restore();
}
function fieldLeg(f, x, s, far, H, lg, lw) {
  fieldClip(f.ink, .65);
  c.translate(x, H * .5);
  const len = H * .5 + lg;
  c.transform(1, 0, s / len, 1, 0, 0); c.scale(lw, len);
  if (far) poly([-1, 0, 1, 0, 1, .65, -1, .49], 'rgba(25,12,10,.44)');
  else {
    stroke2(-.23, .16, -.16, .56, .06, .85, .27, 0, f.mid);
    poly([-.27, .62, -.06, .71, -.15, .78], f.light);
  }
  poly([-.4, .79, .12, .86, .36, .8, .4, 1.1, -.45, 1.1], f.ink);
  poly([-.16, .9, -.02, .91, -.05, 1, -.18, 1], far ? f.mid : f.light);
  c.restore();
  if (far) return;
  // 画髋与前肩，跟脚步向前后偏转。只在身体和近侧腿的已有色块上着色。
  c.save(); c.globalCompositeOperation = 'source-atop'; c.translate(x, H * .5);
  c.transform(1, 0, s / len, 1, 0, 0); c.scale(lw, len);
  c.beginPath(); c.moveTo(-.48, .01); c.bezierCurveTo(-.56, -.42, .45, -.25, .44, .08);
  c.quadraticCurveTo(.32, .23, -.19, .56); c.quadraticCurveTo(-.41, .44, -.48, .01); c.fillStyle = f.mid; c.fill();
  c.beginPath(); c.moveTo(-.4, .08); c.quadraticCurveTo(-.34, -.18, .09, -.1);
  c.quadraticCurveTo(-.24, -.04, -.25, .36); c.closePath(); c.fillStyle = f.light; c.fill();
  c.restore();
}
function fieldBack(f, L, H) {
  fieldClip(f.ink, .91);
  c.scale(L / 11, H / 6);
  // 脊线和肚底的两大块墨色
  c.beginPath(); c.moveTo(-11, -.4); c.bezierCurveTo(-9, 1.7, -2, 4.8, 3.7, 2.4);
  c.lineTo(11, -.7); c.lineTo(11, 7); c.lineTo(-11, 7); c.closePath(); c.fillStyle = f.ink; c.fill();
  stroke2(-5.8, 2.1, -2.8, 3.9, 3, 2.8, 1.3, .24, f.light);
  for (const side of [-1, 1]) {
    c.save(); c.scale(side, 1);
    if (side === -1 && !f.twin) {
      // 残留墨痕顺着后胯转向
      c.beginPath(); c.moveTo(10.7, 2); c.quadraticCurveTo(10, -5.3, 4.2, -3.9);
      c.quadraticCurveTo(2.1, -.9, 5.9, 3.8); c.lineTo(9.5, 4.1); c.closePath(); c.fillStyle = f.mid; c.fill();
      stroke2(3.8, -2.6, 2.7, .6, 6, 3.5, .28, 1.4, f.ink);
      stroke2(6.6, 3.4, 4, -.2, 5.7, -2.4, 1.2, 0, f.light);
      brushP(qPts(10.3, -.9, 9.1, -5.2, .3, -4.2), W_LEAF(1.36), f.light);
      stroke2(8.5, -3.5, 7, -4.7, 4, -4.5, .54, .15, f.rim);
    } else {
      // 肩颈的毛朝胸腹收，双头并封左右对称
      c.beginPath(); c.moveTo(10, 4); c.lineTo(10, -4.9);
      c.quadraticCurveTo(5, -6.7, .25, -4.9); c.quadraticCurveTo(2.7, -4.4, 3.7, -3);
      c.lineTo(.8, -3.5); c.quadraticCurveTo(3.9, -1.6, 4.1, .6); c.lineTo(2.36, -.1);
      c.quadraticCurveTo(4.51, 3.1, 7, 4.2); c.closePath(); c.fillStyle = f.ink; c.fill();
      c.beginPath(); c.moveTo(9, 2.9); c.lineTo(6, -4.4); c.lineTo(2.1, -4.9);
      c.quadraticCurveTo(4.4, -3.7, 4.8, -1.8); c.lineTo(3, -2.5);
      c.quadraticCurveTo(5.7, .4, 5.5, 3.9); c.closePath(); c.fillStyle = f.mid; c.fill();
      brushP(qPts(2.1, -5, 4.3, -4, 5.78, -1.01), W_LEAF(.92), f.light);
      stroke2(5.5, -5.2, 3.5, -5.7, .55, -5.2, 1.1, 0, f.light);
    }
    c.restore();
  }
  c.restore();
}
function fieldHead(p, f) {
  const rust = f.twin ? f.light : '#df5733', deep = f.twin ? f.ink : '#581917';
  if (f.wolf) {
    // 猲狙赤首，留双耳、尖颌和两颗白牙
    c.fillStyle = p.hd; c.beginPath(); c.moveTo(-4.4, -3.4); c.quadraticCurveTo(1, -6, 5, -2.4);
    c.lineTo(10, 1.2); c.quadraticCurveTo(4, 5, -4, 3.6); c.fill();
    fieldClip(deep, .86);
    poly([-5, -3.3, -1.5, -1.5, -2.7, -1.3, .4, .2, -2, .1, 2.4, 2, 8.8, 1.2, 6.2, 4.8, -5, 5], deep);
    poly([-4.4, .5, -.2, 1.6, -1.4, 1.8, 3.5, 2.9, -.8, 3.1, -2.6, 2.2], '#8b2b21');
    poly([-2, -.8, .5, .1, 2.5, .1, 5, -.7, 6.5, .9, 4.4, 2.2, .1, 1.6, 1.1, 1.2], '#df6a40');
    stroke2(-1.8, -3.3, 2.4, -5.1, 5.4, -1.3, 1.8, .3, rust);
    stroke2(.3, -4, 2.1, -4.1, 3.6, -3.1, .64, 0, '#f69764');
    c.restore();
    poly([-.4, -4.4, 1.6, -10, 3.4, -4], p.earc);
    poly([-.14, -4.6, 1.58, -9.5, 2.95, -4.5], deep);
    poly([-3.6, -3.4, -3.4, -10, .2, -4.8], p.earc);
    poly([-3.25, -4.5, -3.18, -8.65, -.8, -5.2], deep);
    poly([-3.33, -3.9, -2.85, -6.5, -1.7, -4.28], rust);
    poly([5, -1.4, 10, 1.2, 5.4, 3], p.muz);
    poly([5, -1.4, 9.6, 1.1, 5.32, .72], rust);
    c.save(); c.globalCompositeOperation = 'source-atop';
    stroke2(3.2, .4, 5.1, 2.8, 9.5, 1.38, 1.15, .48, f.ink);
    c.restore();
    dot(9.6, 1, .7, '#0a0806'); dot(9.38, .8, .21, f.rim);
    fangs([6, 7.8], 2.4, 1.8);
    c.save(); c.globalCompositeOperation = 'source-atop';
    for (const x of [6, 7.8]) poly([x - .8, 2.4, x - .18, 2.4, x, 4.2], '#c3a487');
    c.restore();
  } else {
    // 山膏与并封的额脊、颊、鼻盘
    ell(1.5, 0, 6, 5, p.d);
    fieldClip(deep, .92);
    c.beginPath(); c.moveTo(-4.1, 2.8); c.quadraticCurveTo(-4.5, -5.7, 3.4, -4.4);
    c.quadraticCurveTo(7.2, -3.2, 7.4, .65); c.lineTo(4.3, 1); c.lineTo(1.9, .1);
    c.lineTo(-1, -.5); c.lineTo(-.3, .48); c.closePath(); c.fillStyle = f.mid; c.fill();
    stroke2(-2.5, -2.1, .5, -5.9, 5.6, -2.12, 1.4, .26, rust);
    stroke2(-1.8, -3.2, .7, -4.98, 3.6, -3.47, .55, 0, f.rim);
    poly([-5, -1.2, -3.1, .2, -3.5, -1.2, -.8, 1.6, 2, 2.85, 6, 1.2, 5.3, 5.4, -4, 5.9], f.jaw);
    stroke2(-3.8, -.1, -1, 4.8, 4.9, 3.5, .34, 1.55, f.mid);
    brushP(qPts(-2.54, .12, .6, .1, 4.5, 1.7), W_LEAF(.9), rust);
    stroke2(.7, 2.8, 3.1, 1.5, 6.5, 1.7, .35, 1.12, f.ink);
    c.restore();
    poly([-2.5, -4, -4.5, -8.5, .5, -5], p.d);
    poly([-2.18, -4.72, -3.89, -7.68, -.56, -5.26], f.ink);
    poly([-2.46, -4.36, -3.1, -6.42, -.8, -4.92], f.twin ? '#764035' : '#e0754a');
    ell(7, 1.4, 2.4, 2.2, p.muz);
    fieldClip(f.ink, .7);
    stroke2(4.7, .75, 7.1, 4.4, 9.7, 1.6, 2.3, 1.05, 'rgba(60,22,17,.56)');
    stroke2(5.4, .5, 7.2, -.99, 8.72, 1, .7, .14, f.twin ? '#b38878' : '#ffd7a8');
    c.restore();
    dot(6.6, 1, .5, '#0a0806'); dot(7.8, 1.8, .5, '#0a0806');
    c.fillStyle = PAPER; c.beginPath(); c.moveTo(4.6, 3); c.quadraticCurveTo(6.5, 1.5, 6.6, -1.6);
    c.quadraticCurveTo(5.4, 1, 3.6, 2.2); c.closePath(); c.fill();
    c.lineWidth = .28; c.strokeStyle = f.ink; c.stroke();
    poly([3.6, 2.2, 4.6, 3, 5.2, 1.9, 4.54, 1.39], '#c3a487');
  }
  // 原位置、原色、原半径的眼光，压深眉骨。
  const x = f.wolf ? 2.4 : 2.2, y = f.wolf ? -1.4 : -1.6, h = f.wolf ? 1.25 : 1.2;
  brushP(qPts(x - 4.6, y - 2.6, x - .2, y - .9, x + 2.4, y + .2), W_LEAF(1.5), deep);
  poly([x - 2.92, y - 1.35, x + .24, y - 1.11, x + 2.52, y + .23, x + .52, y + 1.1, x - 1.1, y + .9], f.ink);
  mEye(x, y, 2, h, f.wolf ? .21 : .14, p.hot);
}
/* 开荒副本 · 野外三兽 结束 */


