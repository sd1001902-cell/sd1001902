/* 由 tools/port_dy.py 从 dangyao/dev/src 生成（山海荡妖录的妖物、凶兽画法）。别手改，改那边的源码再重新生成。 */
const DY = (() => {
/* ================= 基础工具（不碰画面，模拟脚本也用） ================= */
const TAU = Math.PI * 2;
let _seed = (Date.now() ^ 0x9e3779b9) >>> 0;
function seed(s) { _seed = s >>> 0 }
function rnd() { _seed = (_seed + 0x6D2B79F5) | 0; let t = Math.imul(_seed ^ (_seed >>> 15), 1 | _seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
function rr(a, b) { return a + (b - a) * rnd() }
function ri(a, b) { return a + Math.floor(rnd() * (b - a + 1)) }
function pick(a) { return a[Math.floor(rnd() * a.length)] }
function chance(p) { return rnd() < p }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v }
function lerp(a, b, u) { return a + (b - a) * u }
function dist2(ax, ay, bx, by) { const dx = ax - bx, dy = ay - by; return dx * dx + dy * dy }
function wpick(items, wf) { let s = 0; for (const it of items) s += wf(it); let r = rnd() * s; for (const it of items) { r -= wf(it); if (r <= 0) return it } return items[items.length - 1] }
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t } return a }
function fmtTime(t) { t = Math.max(0, Math.floor(t)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0') }
function fmtNum(n) { n = Math.round(n); return n >= 1e8 ? (n / 1e8).toFixed(1) + '亿' : n >= 1e4 ? (n / 1e4).toFixed(1) + '万' : String(n) }

/* 空间格子：每帧把妖物放进格子，招式按范围查 */
const CELL = 40;
const GR = { m: new Map(), used: [], n: 0 };
function grClear() { for (const a of GR.used) a.length = 0; GR.used.length = 0; if (++GR.n > 600) { GR.m.clear(); GR.n = 0 } }
function grKey(cx, cy) { return (cx + 4096) * 8192 + (cy + 4096) }
function grAdd(e) { const k = grKey(Math.floor(e.x / CELL), Math.floor(e.y / CELL)); let a = GR.m.get(k); if (!a) { a = []; GR.m.set(k, a) } if (!a.length) GR.used.push(a); a.push(e) }
// 对范围内每只活着的妖物调用 fn(e, 距离平方)
function forNear(x, y, r, fn) {
  const x0 = Math.floor((x - r - 30) / CELL), x1 = Math.floor((x + r + 30) / CELL), y0 = Math.floor((y - r - 30) / CELL), y1 = Math.floor((y + r + 30) / CELL);
  for (let cx = x0; cx <= x1; cx++) for (let cy = y0; cy <= y1; cy++) {
    const a = GR.m.get(grKey(cx, cy)); if (!a) continue;
    for (let i = 0; i < a.length; i++) { const e = a[i]; if (e.dead) continue; const dx = e.x - x, dy = e.y - y, rr2 = r + e.r, d2 = dx * dx + dy * dy; if (d2 <= rr2 * rr2) fn(e, d2) }
  }
}
function nearest(x, y, r, skip) { let best = null, bd = 1e18; forNear(x, y, r, (e, d2) => { if (d2 < bd && e !== skip && !(skip && skip.has && skip.has(e))) { bd = d2; best = e } }); return best }
function randNear(x, y, r) { let c = 0, got = null; forNear(x, y, r, e => { c++; if (rnd() * c < 1) got = e }); return got }
function countNear(x, y, r) { let c = 0; forNear(x, y, r, () => c++); return c }
// 找妖物最密的一处（抽样几只，数它周围的）
function densest(x, y, r, rr0 = 60) { let best = null, bc = -1; for (let i = 0; i < 6; i++) { const e = randNear(x, y, r); if (!e) break; const c = countNear(e.x, e.y, rr0); if (c > bc) { bc = c; best = e } } return best }

/* ================= 画像公共部分：当前画布 c、配色 ================= */
let c = null;                       // 所有画法都往 c 上画；用 withCtx 换画布
const INK = '#1c1915', RED = '#b3392b', GOLD = '#c39a3a', PAPER = '#efe6d3';
let boss = null;                    // 老画法里用到的占位
function withCtx(g, fn) { const o = c; c = g; try { fn() } finally { c = o } }
function rng(s) { return () => { s = (Math.imul(s, 1664525) + 1013904223) | 0; return (s >>> 0) / 4294967296 } }   // 老画法里画电光用的小随机数

/* ================= 首领画像（从一刀斩搬过来的水墨工笔笔触和十几只凶兽） ================= */
function qPts(x0,y0,cx,cy,x1,y1,n=12){const a=[];for(let i=0;i<=n;i++){const u=i/n,v=1-u;a.push([v*v*x0+2*v*u*cx+u*u*x1,v*v*y0+2*v*u*cy+u*u*y1])}return a}
function cPts(x0,y0,ax,ay,bx,by,x1,y1,n=16){const a=[];for(let i=0;i<=n;i++){const u=i/n,v=1-u;a.push([v*v*v*x0+3*v*v*u*ax+3*v*u*u*bx+u*u*u*x1,v*v*v*y0+3*v*v*u*ay+3*v*u*u*by+u*u*u*y1])}return a}
function brushP(p,wf,col){const n=p.length,L=[],R2=[];for(let i=0;i<n;i++){const a=p[Math.max(0,i-1)],b=p[Math.min(n-1,i+1)];let dx=b[0]-a[0],dy=b[1]-a[1];const d=Math.hypot(dx,dy)||1;dx/=d;dy/=d;const w=wf(i/(n-1))/2;L.push([p[i][0]-dy*w,p[i][1]+dx*w]);R2.push([p[i][0]+dy*w,p[i][1]-dx*w])}
 c.fillStyle=col;c.beginPath();c.moveTo(L[0][0],L[0][1]);for(let i=1;i<n;i++)c.lineTo(L[i][0],L[i][1]);for(let i=n-1;i>=0;i--)c.lineTo(R2[i][0],R2[i][1]);c.closePath();c.fill()}
const W_TAPER=(a,b)=>u=>a+(b-a)*u, W_LEAF=(m,p=.8)=>u=>m*Math.pow(Math.sin(Math.PI*Math.min(1,u*1.02)),p), W_PLUME=m=>u=>m*Math.pow(Math.sin(Math.PI*Math.min(.98,u)),.55)*(1-u*.35);
function stroke2(x0,y0,cx,cy,x1,y1,w0,w1,col){brushP(qPts(x0,y0,cx,cy,x1,y1),W_TAPER(w0,w1),col)}
function tuft(x,y,a,len,w,col,bend=.25){const ex=x+Math.cos(a)*len,ey=y+Math.sin(a)*len,mx=(x+ex)/2-Math.sin(a)*len*bend,my=(y+ey)/2+Math.cos(a)*len*bend;stroke2(x,y,mx,my,ex,ey,w,.3,col)}
function lgrad(x0,y0,x1,y1,stops){const g=c.createLinearGradient(x0,y0,x1,y1);stops.forEach((s,i)=>g.addColorStop(s[0],s[1]));return g}
function rgrad(x,y,r0,r1,stops){const g=c.createRadialGradient(x,y,r0,x,y,r1);stops.forEach(s=>g.addColorStop(s[0],s[1]));return g}
function glow(x,y,r,col){c.fillStyle=rgrad(x,y,0,r,[[0,col],[1,'rgba(0,0,0,0)']]);c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
function stunStars(x,y,t,n=3,rx=14){c.fillStyle=GOLD;for(let i=0;i<n;i++){const a=t*4+i*TAU/n;c.beginPath();c.arc(x+Math.cos(a)*rx,y+Math.sin(a)*4,2.4,0,TAU);c.fill()}}
function eyeAlmond(x,y,w,h,rot,iris,pupil,slit){c.save();c.translate(x,y);c.rotate(rot);c.fillStyle=iris;c.beginPath();c.moveTo(-w,0);c.quadraticCurveTo(0,-h*1.6,w,0);c.quadraticCurveTo(0,h*1.1,-w,0);c.fill();
 c.fillStyle=pupil;c.beginPath();if(slit)c.ellipse(w*.12,0,w*.16,h*.85,0,0,TAU);else c.arc(w*.1,0,h*.6,0,TAU);c.fill();c.fillStyle='rgba(255,250,235,.85)';c.beginPath();c.arc(-w*.25,-h*.35,Math.max(.6,h*.22),0,TAU);c.fill();c.restore()}
const EYE_Y='#f2c24a',EYE_R='#ff5a3a',GL_Y='rgba(240,190,70,.32)',GL_R='rgba(255,80,50,.5)';
function mEye(x,y,w,h,rot,hot,slit=true){glow(x,y,w*2.2,hot?GL_R:GL_Y);eyeAlmond(x,y,w,h,rot,hot?EYE_R:EYE_Y,'#140e0a',slit)}
function fangs(xs,y,L,col='#efe6d3'){c.fillStyle=col;for(const x of xs){c.beginPath();c.moveTo(x-.8,y);c.lineTo(x,y+L);c.lineTo(x+.8,y);c.fill()}}

/* 开荒副本 · 凶兽的内描线和衣纹。保留每种凶兽自己的外形、配色、出招和伤态。 */
const MYTH_INK = typeof KH_DETAIL === 'undefined' || KH_DETAIL;
// 在刚画完的形体内侧描线，不往外加粗。
function mythEdge(col, w) {
  c.strokeStyle = col; c.lineWidth = w * 2; c.stroke();
}
// 起笔宽、收笔尖的弧形色块，供眉骨、翎羽、鳞甲用。
function mythBrush(x, y, a, b, u, v, w, col) {
  const dx = v - y, dy = x - u, k = w / (Math.hypot(dx,dy) || 1);
  c.fillStyle = col; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(a, b, u, v);
  c.quadraticCurveTo(a + dx * k, b + dy * k, x, y); c.fill();
}

/* @include art/dy/mythic.js */
/* @include art/dy/beasts.js */
/* @include art/dy/chiyou.js */
/* @include art/dy/skeletons.js */
/* @include art/dy/titans.js */
/* @include art/dy/wilderness.js */
/* @include art/dy/sprites.js */

  const FAKE = { face: 1, st: 'idle', flinch: 0, b: { mouth: .4, armor: 4, heads: [] }, tails: 9 };
  return {
    /* 妖物：往 g 上画，原点在身子正中，朝右；t 是走路的相位 */
    variant: wild4.variant,
    mon(g, id, t, variant) { const a = MART[id]; withCtx(g, () => { g.save(); const s = a[2] || 1; g.scale(s, s); if (wildInk) wild4(id,a,t,s,variant); else a[0](a[1], t); g.restore() }) },
    /* 凶兽：st 可以带 { flinch, st } */
    boss(g, id, t, st) { withCtx(g, () => drawBossArt(id, st ? Object.assign({}, FAKE, st) : FAKE, t)) },
    has: id => !!MART[id], hasBoss: id => !!BART[id], ids: () => Object.keys(MART), bossIds: () => Object.keys(BART),
  };
})();

