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
function bQiongqi(s,t){const f=s.face||1,sw=s.st==='sw'||s.st==='swW',fl=Math.sin(t*(sw?15:4.2)),fx=s.flinch>0,st=s.st==='stun';
 const D=fx?'#5a1a12':INK,M=fx?'#9a3020':'#3d2e22',Lt=fx?'#c4523a':'#7a5e44';c.save();c.scale(f,1);c.lineCap='round';
 const ext=sw?1:st?.2:.55+Math.sin(t*2.2)*.12;
 qWing(-2,-16,fl,t,.62,.86,D,M,fx);
 // 尾：从臀后甩出去再翘起
 const tw=Math.sin(t*2.6)*7;brushP(cPts(-40,-2,-66,2+tw,-80,-22,-70,-40+tw*.5,18),W_TAPER(9,2.5),D);for(let i=0;i<5;i++)tuft(-70,-40+tw*.5,-1.7-i*.32+Math.sin(t*3)*.1,7+i*1.5,3,D);
 // 远侧前后腿
 tigerLeg(14,2,26+ext*8,14,34+ext*14,22-ext*4,D,9);tigerLeg(-30,2,-40-ext*6,14,-50-ext*12,20+ext*2,D,10);
 // 身子：肩高、腰收、臀圆
 c.fillStyle=lgrad(0,-24,0,14,[[0,D],[.5,M],[1,Lt]]);c.beginPath();c.moveTo(-44,-4);c.bezierCurveTo(-44,-14,-30,-16,-18,-14);c.bezierCurveTo(-6,-14,2,-24,14,-22);c.bezierCurveTo(26,-20,32,-10,30,0);c.bezierCurveTo(28,8,20,11,12,10);c.bezierCurveTo(2,8,-6,6,-14,7);c.bezierCurveTo(-26,9,-38,10,-43,5);c.bezierCurveTo(-46,2,-46,-1,-44,-4);c.fill();
 c.fillStyle='rgba(230,205,170,.18)';c.beginPath();c.moveTo(24,2);c.bezierCurveTo(16,10,0,8,-14,7);c.bezierCurveTo(0,4,14,4,24,2);c.fill();
 // 虎纹：顺着身子弯
 for(const[x,y,L,w]of[[-38,-9,13,3.6],[-30,-12,15,3.8],[-22,-13,16,4],[-13,-14,15,3.6],[-4,-17,16,4],[6,-21,18,4.2],[16,-21,15,3.8]]){brushP(qPts(x,y,x+5,y+L*.5,x+1,y+L,8),W_LEAF(w,.9),'rgba(8,6,5,.88)')}
 // 猬毛：肩上最长，参差
 for(let i=0;i<16;i++){const u=i/15,x=-40+u*58,y=-12-Math.sin(u*Math.PI*.9+.2)*10,len=6+Math.sin(u*Math.PI*.9+.2)*12+((i*7)%4)*2,a=-2.05+u*.5+Math.sin(t*5+i)*.06;tuft(x,y,a,len,3,D,.1)}
 for(let i=0;i<8;i++){const u=i/7;tuft(-32+u*44,-14-Math.sin(u*Math.PI)*9,-2.1+u*.45,5+(i%3)*2,1.2,'rgba(235,220,195,.35)',.1)}
 // 近侧前后腿
 tigerLeg(20,2,32+ext*8,12,42+ext*14,18-ext*6,D,11);tigerLeg(-34,0,-44-ext*6,12,-56-ext*12,16+ext*2,D,12);
 // 颈毛
 for(let i=0;i<10;i++){const a=-2.5+i*.4;tuft(30+Math.cos(a)*8,-10+Math.sin(a)*9,a,9+(i%2)*5,4.2,D,.15)}
 // 头
 c.fillStyle=lgrad(32,-24,32,4,[[0,D],[.7,M],[1,Lt]]);c.beginPath();c.moveTo(24,-10);c.bezierCurveTo(24,-24,40,-26,46,-17);c.bezierCurveTo(51,-13,55,-9,55,-5);c.bezierCurveTo(50,-3,44,-2,41,-1);c.bezierCurveTo(35,6,25,4,24,-10);c.fill();
 c.fillStyle=D;c.beginPath();c.moveTo(29,-20);c.lineTo(27,-31);c.lineTo(36,-23);c.fill();c.fillStyle=fx?'#e07a5a':'#8a3a2c';c.beginPath();c.moveTo(30,-21);c.lineTo(29,-28);c.lineTo(33.5,-23);c.fill();
 brushP(qPts(30,-17,34,-15,33,-11,6),W_LEAF(2.4),'rgba(8,6,5,.85)');brushP(qPts(36,-22,38,-18,37,-15,6),W_LEAF(2,.9),'rgba(8,6,5,.85)');
 const op=sw?6:2.5+Math.sin(t*2)*1;c.fillStyle='#7a1a14';c.beginPath();c.moveTo(40,-2);c.quadraticCurveTo(49,-1+op,55,-4);c.lineTo(54,-1+op*.6);c.quadraticCurveTo(47,5+op,40,0);c.fill();
 c.fillStyle='#f4ecd9';c.beginPath();c.moveTo(49,-4);c.lineTo(50.5,2+op*.45);c.lineTo(52,-4);c.moveTo(43,-2.5);c.lineTo(44,1.5);c.lineTo(45.5,-2.5);c.fill();
 c.fillStyle='#1a1210';c.beginPath();c.ellipse(54.5,-6.5,1.6,1.2,0,0,TAU);c.fill();
 eyeAlmond(43,-14,4.4,2.5,-.25,st?'#d8d0c0':'#f0b83c','#1a1410',!st);brushP(qPts(37,-18.5,43,-21,50,-16,6),W_LEAF(2.4),RED);
 c.strokeStyle='rgba(240,230,210,.45)';c.lineWidth=.7;for(const k of[-1,1]){c.beginPath();c.moveTo(51,-6);c.quadraticCurveTo(59,-7+k*3,67,-6+k*5);c.stroke()}
 qWing(4,-17,fl,t,1,1.05,D,M,fx);
 c.restore();if(st)stunStars(f*34,-42,t)}
function tigerLeg(x0,y0,kx,ky,px,py,col,w){brushP(qPts(x0,y0,kx,ky,px,py,10),u=>w*(1-u*.5)+(u>.85?2:0),col);c.fillStyle=col;c.beginPath();c.ellipse(px+1.5,py,4.6,3,0,0,TAU);c.fill();
 c.fillStyle='#efe6d3';for(let k=0;k<3;k++){c.beginPath();c.moveTo(px+3+k*1.6,py-1.5+k*1.2);c.lineTo(px+7+k*1.4,py+.5+k*1.2);c.lineTo(px+3.5+k*1.6,py+.5+k*1.2);c.fill()}}
function qWing(x,y,fl,t,al,sc,D,M,fx){c.save();c.translate(x,y);c.scale(sc,sc);c.globalAlpha*=al;const aw=-1.95+fl*.38,wx=Math.cos(aw)*26,wy=Math.sin(aw)*26;
 const tip=fx?'#d8805a':'#a38a6a';
 // 羽：次级羽沿着臂、初级羽从腕部甩出去
 for(let j=8;j>=0;j--){const u=Math.min(1,j/4),bx=wx*u,by=wy*u,a=aw-.95-(j<=4?(4-j)*.12:-(j-4)*.2),L=j<=4?22+j*3:34+(j-4)*7,ex=bx+Math.cos(a)*L,ey=by+Math.sin(a)*L,nx=-Math.sin(a),ny=Math.cos(a);
  brushP(qPts(bx,by,(bx+ex)/2+nx*3,(by+ey)/2+ny*3,ex,ey,10),W_PLUME(j<=4?10:9),lgrad(bx,by,ex,ey,[[0,D],[.55,M],[1,tip]]));
  c.strokeStyle='rgba(245,232,210,.3)';c.lineWidth=.7;c.beginPath();c.moveTo(bx+(ex-bx)*.15,by+(ey-by)*.15);c.lineTo(bx+(ex-bx)*.95,by+(ey-by)*.95);c.stroke()}
 for(let j=0;j<6;j++){const u=j/5,bx=wx*u*.9,by=wy*u*.9,a=aw-1.1-u*.2;brushP(qPts(bx,by,bx+Math.cos(a)*6,by+Math.sin(a)*6,bx+Math.cos(a)*13,by+Math.sin(a)*13,6),W_PLUME(8),D)}
 brushP(qPts(0,0,wx*.5-3,wy*.5,wx,wy,8),W_TAPER(8,4),D);
 c.fillStyle=RED;for(let j=5;j<9;j++){const a=aw-.95+(j-4)*.2,L=34+(j-4)*7;c.beginPath();c.arc(wx+Math.cos(a)*L*.9,wy+Math.sin(a)*L*.9,1.2,0,TAU);c.fill()}c.restore()}
function bFox(s,t){const f=s.face||1,fx=s.flinch>0,ill=!!s.ill,n=Math.max(0,s.tails??9),st=s.st==='stun';
 c.save();c.scale(1.15,1.15);const D=fx?'#5a1a1e':ill?'#3e5a58':'#241a20',M=fx?'#a03030':ill?'#6f9a94':'#55394a',Lt=ill?'#d9efe9':'#f3e8dc',FIRE=ill?'rgba(150,240,220,.95)':'rgba(140,235,210,.95)';
 c.save();c.scale(f,1);
 // 九尾：从尾根扇开，像一捧火
 for(let i=8;i>=0;i--){const cut=i>=n,a=-2.95+i*.21+Math.sin(t*1.8+i*.7)*.07,L=cut?14:52+Math.sin(i*1.9)*7,bx=-16,by=2,ex=bx+Math.cos(a)*L,ey=by+Math.sin(a)*L,nx=-Math.sin(a),ny=Math.cos(a),wv=Math.sin(t*2.4+i)*7;
  if(cut){brushP(qPts(bx,by,bx+Math.cos(a)*7,by+Math.sin(a)*7,ex,ey,6),W_TAPER(7,6),'rgba(40,28,34,.55)');c.fillStyle=RED;c.beginPath();c.arc(ex,ey,3,0,TAU);c.fill();continue}
  const pts=cPts(bx,by,bx+Math.cos(a)*L*.35+nx*wv,by+Math.sin(a)*L*.35+ny*wv,bx+Math.cos(a)*L*.7-nx*wv,by+Math.sin(a)*L*.7-ny*wv,ex,ey,18);
  brushP(pts,W_PLUME(18),lgrad(bx,by,ex,ey,[[0,D],[.55,M],[.85,Lt],[1,Lt]]));
  c.strokeStyle='rgba(255,245,235,.25)';c.lineWidth=.8;c.beginPath();c.moveTo(pts[4][0],pts[4][1]);for(let k=5;k<17;k++)c.lineTo(pts[k][0],pts[k][1]);c.stroke();
  glow(ex,ey,9,FIRE);c.fillStyle=ill?'#e8fff8':'#f4fff9';c.beginPath();c.arc(ex,ey,2,0,TAU);c.fill()}
 // 后腿、前腿（细长）
 const lk=Math.sin(t*3)*2;stroke2(-12,8,-16,18,-12,27+lk,7,3,D);stroke2(10,8,14,18,12,27-lk,6,3,D);
 // 身子：细腰
 c.fillStyle=lgrad(0,-12,0,14,[[0,D],[.6,M],[1,M]]);c.beginPath();c.moveTo(-22,2);c.bezierCurveTo(-22,-10,-6,-12,6,-10);c.bezierCurveTo(16,-10,22,-8,24,-2);c.bezierCurveTo(24,8,16,12,8,11);c.bezierCurveTo(-4,13,-20,12,-22,2);c.fill();
 stroke2(-6,13,-4,20,-4,27+lk,6,3,M);stroke2(16,9,20,18,19,27-lk,6,3,M);
 // 胸前白毛
 c.fillStyle=Lt;c.beginPath();c.moveTo(18,-6);c.quadraticCurveTo(28,2,22,12);c.quadraticCurveTo(18,6,14,2);c.fill();for(let i=0;i<4;i++)tuft(20+i*1.5,4+i*2,1.9,6,2,Lt,.2);
 // 头：尖吻长耳
 c.fillStyle=lgrad(24,-26,24,0,[[0,D],[1,M]]);c.beginPath();c.moveTo(16,-8);c.bezierCurveTo(16,-20,26,-24,32,-20);c.bezierCurveTo(37,-17,41,-13,45,-10);c.bezierCurveTo(40,-6,35,-3,30,-2);c.bezierCurveTo(22,0,16,-2,16,-8);c.fill();
 c.fillStyle=Lt;c.beginPath();c.moveTo(30,-8);c.bezierCurveTo(36,-8,41,-9,45,-10);c.bezierCurveTo(40,-5,35,-2,28,-3);c.fill();
 c.fillStyle='#1a1214';c.beginPath();c.arc(44.6,-10,1.5,0,TAU);c.fill();
 for(const[ex0,ey0,ex1,ey1]of[[20,-17,17,-36],[27,-20,29,-38]]){c.fillStyle=D;c.beginPath();c.moveTo(ex0-4,ey0);c.quadraticCurveTo(ex1-3,ey1+8,ex1,ey1);c.quadraticCurveTo(ex1+4,ey1+10,ex0+5,ey0+1);c.fill();c.fillStyle=ill?'#9fd8cc':'#c9707e';c.beginPath();c.moveTo(ex0-1.5,ey0-1);c.quadraticCurveTo(ex1,ey1+10,ex1+.5,ey1+5);c.quadraticCurveTo(ex1+2,ey1+11,ex0+2,ey0-1);c.fill()}
 // 眼：狐眼上挑，朱砂眼线，额上一点火纹
 eyeAlmond(33,-14,4.2,2,-.42,st?'#d8d0c0':ill?'#a8fff0':'#f2c24a','#140e10',true);brushP(qPts(29,-12,35,-15,40,-19,8),W_TAPER(1.6,.2),RED);
 brushP(qPts(25,-20,27,-25,26,-29,6),W_LEAF(3),RED);
 c.restore();c.restore();if(st)stunStars(f*24,-50,t)}
function bTaowu(s,t){const b=s.b||boss||{armor:0},f=s.face||1,fx=s.flinch>0,st=s.st==='stun',run=s.st==='run'||s.st==='charge';
 const D=fx?'#5a1a12':'#1d1813',M=fx?'#9a3020':'#3f342a',Lt=fx?'#c05a40':'#6b5a48';c.save();c.scale(f,1);
 // 长尾
 const tw=Math.sin(t*2)*8;brushP(cPts(-46,-6,-74,-4+tw,-92,-30,-80,-52+tw*.6,18),W_TAPER(11,3),D);for(let i=0;i<6;i++)tuft(-80,-52+tw*.6,-1.9-i*.3,10+i,3.5,D);
 // 远侧腿
 const k=run?Math.sin(t*22)*7:0;stroke2(18,10,22,24,20+k,38,15,9,D);stroke2(-30,8,-36,22,-32-k,38,16,9,D);
 // 身子：前高后低，压人的块头
 c.fillStyle=lgrad(0,-34,0,22,[[0,D],[.5,M],[1,Lt]]);c.beginPath();c.moveTo(-52,-2);c.bezierCurveTo(-52,-22,-30,-30,-8,-30);c.bezierCurveTo(14,-34,34,-30,42,-16);c.bezierCurveTo(48,-4,42,14,28,18);c.bezierCurveTo(8,24,-24,22,-40,16);c.bezierCurveTo(-52,12,-54,6,-52,-2);c.fill();
 // 长毛
 for(let i=0;i<14;i++){const u=i/13,x=-46+u*80,y=15+Math.sin(u*Math.PI)*6;tuft(x,y,1.4+Math.sin(t*3+i)*.08,10+(i%3)*4,5,D,.12)}
 for(let i=0;i<10;i++){const u=i/9;tuft(-50+u*20,-4-u*14,-2.4+u*.3,10,4,D,.12)}
 // 石甲
 const ar=b.armor??0;for(let i=0;i<4;i++){const x=-34+i*17,y=-31-Math.sin((i+.5)/4*Math.PI)*4;
  if(i<ar){c.fillStyle=lgrad(x,y-10,x,y+14,[[0,'#9a9086'],[.5,'#6e655b'],[1,'#3e3832']]);c.beginPath();c.moveTo(x-9,y+10);c.lineTo(x-10,y-4);c.lineTo(x-3,y-11);c.lineTo(x+7,y-9);c.lineTo(x+10,y+2);c.lineTo(x+8,y+12);c.closePath();c.fill();
   c.strokeStyle=INK;c.lineWidth=1.3;c.stroke();c.strokeStyle='rgba(20,16,12,.7)';c.lineWidth=.9;c.beginPath();c.moveTo(x-4,y-8);c.lineTo(x-1,y);c.lineTo(x-5,y+6);c.moveTo(x-1,y);c.lineTo(x+5,y+3);c.stroke();
   c.fillStyle='rgba(240,230,210,.25)';c.beginPath();c.moveTo(x-8,y-4);c.lineTo(x-3,y-10);c.lineTo(x+2,y-9);c.lineTo(x-4,y-3);c.fill()}
  else{c.fillStyle='rgba(120,30,20,.55)';c.beginPath();c.ellipse(x,y+4,7,4,0,0,TAU);c.fill();c.strokeStyle='rgba(30,25,20,.6)';c.lineWidth=1;c.beginPath();c.moveTo(x-6,y+2);c.lineTo(x-2,y+6);c.lineTo(x+3,y+1);c.lineTo(x+6,y+5);c.stroke()}}
 // 近侧腿 + 蹄爪
 stroke2(30,8,36,24,34-k,38,16,10,D);stroke2(-40,6,-48,22,-44+k,38,17,10,D);c.fillStyle='#e9dfcc';for(const x of[34-k,-44+k])for(let j=0;j<3;j++){c.beginPath();c.moveTo(x-4+j*4,37);c.lineTo(x-2+j*4,42);c.lineTo(x-0.5+j*4,37);c.fill()}
 // 鬃毛围着脸
 for(let i=0;i<13;i++){const a=-2.9+i*.36+Math.sin(t*4+i)*.05;tuft(44+Math.cos(a)*14,-12+Math.sin(a)*15,a,13+(i%3)*4,6,D,.15)}
 // 人脸：苍白、浓眉、深眼、獠牙
 c.fillStyle=fx?'#e0a088':'#d6c7ad';c.beginPath();c.moveTo(40,-26);c.bezierCurveTo(52,-30,62,-22,62,-10);c.bezierCurveTo(62,2,56,10,48,10);c.bezierCurveTo(40,10,36,2,36,-10);c.bezierCurveTo(36,-18,36,-24,40,-26);c.fill();
 c.fillStyle='rgba(60,45,35,.25)';c.beginPath();c.moveTo(36,-10);c.bezierCurveTo(38,4,44,10,48,10);c.bezierCurveTo(42,6,40,-2,40,-10);c.fill();
 brushP(qPts(39,-23,46,-23,53,-17,8),W_LEAF(4.2),D);brushP(qPts(55,-17,58,-21,62,-22,6),W_LEAF(3.4),D);
 c.fillStyle='#2a1612';c.beginPath();c.ellipse(48,-15,3.8,2,.15,0,TAU);c.ellipse(58.5,-15,2.6,1.8,-.15,0,TAU);c.fill();
 c.fillStyle=st?'#d8d0c0':RED;c.beginPath();c.arc(48.6,-15,1.5,0,TAU);c.arc(58.8,-15,1.2,0,TAU);c.fill();
 c.strokeStyle='rgba(50,36,28,.7)';c.lineWidth=1.2;c.beginPath();c.moveTo(55,-13);c.quadraticCurveTo(57,-7,54,-5);c.stroke();
 c.fillStyle='#3a1612';c.beginPath();c.moveTo(43,3);c.quadraticCurveTo(51,-3,60,2);c.quadraticCurveTo(51,0,43,3);c.fill();c.strokeStyle='#3a1612';c.lineWidth=1.8;c.beginPath();c.moveTo(43,3);c.quadraticCurveTo(51,-2.5,60,2);c.stroke();
 for(const[x0,y0,dx]of[[45,3,-1],[59,2,1]]){const p=qPts(x0,y0,x0+dx*11,y0+4,x0+dx*9,y0-15,12);brushP(p,W_TAPER(7,1),'#3a2a20');brushP(p,W_TAPER(5,.5),'#f2ead8')}
 brushP(qPts(38,-6,40,-2,42,2,6),W_LEAF(2.2),RED);brushP(qPts(61,-7,60,-3,59,0,6),W_LEAF(1.8),RED);
 c.restore();if(st)stunStars(f*42,-50,t,3,16)}
function yNeck(x0,y0,ax,ay,bx,by,x1,y1,kind,dim){const fire=kind==='fire',p=cPts(x0,y0,ax,ay,bx,by,x1,y1,22);c.globalAlpha*=dim?.4:1;
 brushP(p,W_TAPER(19,10),lgrad(x0,y0,x1,y1,fire?[[0,'#1c100d'],[1,'#5a1e16']]:[[0,'#0e1a18'],[1,'#24463f']]));
 brushP(p.slice(2),u=>(1-u)*5+3,fire?'rgba(210,120,70,.35)':'rgba(150,210,190,.3)');
 c.strokeStyle=fire?'rgba(20,8,6,.35)':'rgba(5,14,12,.35)';c.lineWidth=.8;for(let i=3;i<p.length-1;i+=3){const a=p[i-1],b=p[i+1],dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1,w=8-i*.2;c.beginPath();c.moveTo(p[i][0]-dy/d*w,p[i][1]+dx/d*w);c.quadraticCurveTo(p[i][0]+dx/d*3,p[i][1]+dy/d*3,p[i][0]+dy/d*w,p[i][1]-dx/d*w);c.stroke()}
 c.globalAlpha/=dim?.4:1}
function bHead(h,t){const fire=h.kind==='fire',op=h.st==='spit'||h.st==='aim'||h.st==='jet',fx=h.flinch>0,a=h.ang??0;c.save();c.rotate(a);c.scale(1.22,1.22);if(Math.cos(a)<0)c.scale(1,-1);
 const D=fire?'#2a0f0b':'#0f1f1c',M=fire?'#7a2618':'#2f5a50',Lt=fire?'#c8603a':'#7fb3a3';
 // 冠：火焰 / 鳍
 if(fire){for(let i=0;i<5;i++){const x=-12+i*5,fl=Math.sin(t*14+i*1.7)*3;brushP(qPts(x,-6,x-4,-16-fl,x-1,-22-i%2*4-fl,8),W_LEAF(5,.7),i%2?'#e8862e':'#c8402a')}glow(-2,-10,16,'rgba(240,140,60,.35)')}
 else{for(let i=0;i<4;i++){const x=-14+i*6;brushP(qPts(x,-5,x-5,-14,x-8,-17-i%2*3,8),W_LEAF(6,.7),'rgba(120,190,170,.75)');c.strokeStyle='rgba(20,50,44,.6)';c.lineWidth=.7;c.beginPath();c.moveTo(x,-5);c.lineTo(x-7,-15);c.stroke()}}
 // 上颚 + 下颚（张嘴）
 const jo=op?6+Math.sin(t*20)*1.5:1.5;c.fillStyle=lgrad(0,10,0,0,[[0,M],[1,D]]);c.beginPath();c.moveTo(-14,2);c.quadraticCurveTo(-2,6+jo,22,4+jo*.6);c.lineTo(20,6+jo);c.quadraticCurveTo(0,12+jo,-12,7);c.fill();
 c.fillStyle=lgrad(0,-10,0,4,[[0,D],[1,M]]);c.beginPath();c.moveTo(-16,2);c.bezierCurveTo(-16,-9,-2,-11,8,-7);c.bezierCurveTo(16,-5,24,-2,26,1);c.bezierCurveTo(14,3,0,4,-16,2);c.fill();
 c.fillStyle=op?(fire?'#ffb050':'#bff4ea'):'#5a1410';c.beginPath();c.moveTo(-4,3);c.quadraticCurveTo(10,4+jo*.6,24,2);c.quadraticCurveTo(10,7+jo,-4,4);c.fill();
 c.fillStyle='#f0e8d4';for(const x of[6,12,18]){c.beginPath();c.moveTo(x,2.4);c.lineTo(x+1,5+jo*.2);c.lineTo(x+2,2.2);c.fill()}
 c.strokeStyle=Lt;c.globalAlpha*=.5;c.lineWidth=.8;for(let i=0;i<3;i++){c.beginPath();c.arc(-8+i*6,-4,3,Math.PI*1.1,Math.PI*1.9);c.stroke()}c.globalAlpha*=2;
 // 角
 brushP(qPts(-6,-7,-14,-14,-22,-12,8),W_TAPER(4,.4),fire?'#d8c0a0':'#c9d6cf');
 // 眼
 eyeAlmond(6,-4,3.6,1.8,-.15,fire?'#ffcf5a':'#c8fff4',D,true);
 if(op){glow(26,3,10+Math.sin(t*20)*2,fire?'rgba(255,170,70,.9)':'rgba(170,240,230,.9)')}
 if(fx){c.fillStyle='rgba(180,40,30,.35)';c.beginPath();c.ellipse(4,0,20,11,0,0,TAU);c.fill()}
 c.restore()}
function yBody(x,y,rise,t){if(rise<=0)return;c.fillStyle=lgrad(x,y-30,x,y+20,[[0,'#16231f'],[1,'#0a1110']]);c.beginPath();c.ellipse(x,y+6,96*rise,30,0,Math.PI,TAU);c.fill();
 c.strokeStyle='rgba(200,230,225,.35)';c.lineWidth=1.2;for(let i=0;i<3;i++){const r=((t*14+i*22)%66);c.globalAlpha=.6*(1-r/66);c.beginPath();c.ellipse(x,y+4,(96+r)*rise,6+r*.12,0,Math.PI*1.05,Math.PI*1.95);c.stroke()}c.globalAlpha=1}
function leiwen(x,y,s,rot){c.save();c.translate(x,y);c.rotate(rot);c.beginPath();c.moveTo(-s,-s);c.lineTo(s,-s);c.lineTo(s,s);c.lineTo(-s*.6,s);c.lineTo(-s*.6,-s*.5);c.lineTo(s*.5,-s*.5);c.lineTo(s*.5,s*.5);c.lineTo(-s*.1,s*.5);c.stroke();c.restore()}
function bTaotie(s,t){const b=s.b||boss||{mouth:.2},m=b.mouth??.2,fx=s.flinch>0,st=s.st==='stun';
 const B0=fx?'#5a2a1c':'#24302a',B1=fx?'#9a4a30':'#4c5f50',B2=fx?'#c87a50':'#7d8c6e',G='#c9a55a';
 // 双角：盘曲的大角
 for(const sd of[-1,1]){c.save();c.scale(sd,1);brushP(cPts(14,-38,40,-80,96,-70,84,-34,20),W_TAPER(18,6),lgrad(20,-70,90,-40,[[0,B0],[.6,B1],[1,B2]]));
  c.strokeStyle=G;c.globalAlpha=.55;c.lineWidth=1.2;const p=cPts(16,-40,40,-76,90,-68,82,-36,16);c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]-3):c.moveTo(q[0],q[1]-3));c.stroke();c.globalAlpha=1;
  c.fillStyle=B1;c.beginPath();c.arc(80,-36,8,0,TAU);c.fill();c.strokeStyle=B0;c.lineWidth=1.4;c.beginPath();c.arc(80,-36,5,0,Math.PI*1.6);c.stroke();c.restore()}
 // 面
 c.fillStyle=lgrad(0,-56,0,30,[[0,B0],[.45,B1],[1,B0]]);c.beginPath();c.moveTo(-66,-30);c.quadraticCurveTo(-40,-62,0,-60);c.quadraticCurveTo(40,-62,66,-30);c.lineTo(70,-6);c.quadraticCurveTo(64,6,54,8);c.lineTo(48,24);c.quadraticCurveTo(0,30,-48,24);c.lineTo(-54,8);c.quadraticCurveTo(-64,6,-70,-6);c.closePath();c.fill();
 c.strokeStyle=G;c.lineWidth=1.6;c.globalAlpha=.7;c.stroke();c.globalAlpha=1;
 // 云雷纹
 c.strokeStyle='rgba(16,22,18,.75)';c.lineWidth=1.3;for(const sd of[-1,1]){for(const[x,y,sz]of[[54,-22,5],[44,-44,4.5],[26,-50,4],[58,-2,4.5],[40,16,4]])leiwen(sd*x,y,sz,sd<0?Math.PI/2:0)}
 c.strokeStyle='rgba(200,170,100,.35)';c.lineWidth=.8;for(const sd of[-1,1]){c.beginPath();c.moveTo(sd*8,-56);c.quadraticCurveTo(sd*40,-58,sd*62,-28);c.stroke()}
 // 鼻梁扉棱
 c.fillStyle=B0;c.beginPath();c.moveTo(-5,-60);c.lineTo(5,-60);c.lineTo(7,4);c.lineTo(-7,4);c.closePath();c.fill();c.fillStyle=G;for(let i=0;i<5;i++){c.fillRect(-6,-54+i*11,12,2)}
 // 眉
 for(const sd of[-1,1])brushP(qPts(sd*8,-40,sd*28,-50,sd*54,-36,10),W_TAPER(8,2),B0);
 // 臣字眼
 for(const sd of[-1,1]){c.save();c.translate(sd*30,-24);c.scale(sd,1);c.fillStyle='#14110c';c.beginPath();c.moveTo(-18,2);c.quadraticCurveTo(-4,-16,18,-4);c.quadraticCurveTo(12,8,-18,2);c.fill();
  c.strokeStyle=G;c.lineWidth=1.4;c.stroke();const ey=st?'#bbb3a0':'#f2b43c';glow(2,-3,14,st?'rgba(0,0,0,0)':'rgba(255,170,60,.45)');c.fillStyle=ey;c.beginPath();c.arc(2,-3,7,0,TAU);c.fill();c.fillStyle=st?'#6a6050':'#8a1a10';c.beginPath();c.arc(3,-3,3.4,0,TAU);c.fill();c.fillStyle='rgba(255,245,220,.8)';c.beginPath();c.arc(0,-5.5,1.4,0,TAU);c.fill();
  brushP(qPts(18,-4,26,-2,30,6,6),W_TAPER(3,.4),'#14110c');c.restore()}
 // 巨口
 const mh=6+m*30;c.fillStyle=rgrad(0,14,4,60,[[0,'#7a1a10'],[.6,'#2a0a06'],[1,'#0a0504']]);c.beginPath();c.moveTo(-46,6);c.quadraticCurveTo(0,0,46,6);c.quadraticCurveTo(40,10+mh,0,14+mh);c.quadraticCurveTo(-40,10+mh,-46,6);c.fill();
 c.fillStyle='#ece2c8';for(let i=-4;i<=4;i++){const x=i*10,L=(i===-3||i===3)?14:7;c.beginPath();c.moveTo(x-3.5,5);c.lineTo(x,5+L);c.lineTo(x+3.5,5);c.fill()}
 for(let i=-3;i<=3;i++){const x=i*11,y=12+mh,L=(i===-2||i===2)?10:5;c.beginPath();c.moveTo(x-3,y);c.lineTo(x,y-L);c.lineTo(x+3,y);c.fill()}
 // 两腮卷云
 for(const sd of[-1,1]){c.strokeStyle=G;c.globalAlpha=.6;c.lineWidth=1.4;c.beginPath();c.arc(sd*60,6,7,sd<0?.2:Math.PI*.8,sd<0?Math.PI*1.6:Math.PI*2.2,sd<0);c.stroke();c.globalAlpha=1}
 if(st)stunStars(0,-78,t,4,40)}
function bHundun(s,t){const fx=s.flinch>0,st=s.st==='stun',bo=s.st==='bouncing';c.save();c.scale(1.12,1.12);const sq=bo?1+Math.sin(t*30)*.08:1+Math.sin(t*3)*.02;
 glow(0,0,70,fx?'rgba(230,60,40,.35)':'rgba(255,150,60,.28)');
 // 四翼
 for(const sd of[-1,1])for(let k=0;k<2;k++){c.save();c.translate(sd*16,-12+k*6);c.scale(sd,1);c.rotate(-.75-k*.55+Math.sin(t*(bo?14:6)+k*1.3)*.28);
  const L=46-k*10;c.fillStyle=lgrad(0,0,L,0,[[0,'rgba(40,20,20,.85)'],[.7,'rgba(120,40,30,.55)'],[1,'rgba(220,90,50,.25)']]);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(L*.3,-14,L*.9,-12,L,0);c.bezierCurveTo(L*.8,6,L*.4,8,0,0);c.fill();
  c.strokeStyle='rgba(255,200,150,.35)';c.lineWidth=.8;for(let j=1;j<4;j++){c.beginPath();c.moveTo(2,0);c.quadraticCurveTo(L*.5,-6+j*2,L*.95,-3+j*1.6);c.stroke()}c.restore()}
 // 六足：细，两节，跳舞
 for(let i=0;i<6;i++){const x=-22+i*8.8,ph=t*(bo?18:7)+i*1.1,kx=Math.sin(ph)*5,ky=Math.cos(ph)*3;c.strokeStyle=fx?'#6a1a12':'#2a1410';c.lineCap='round';c.lineWidth=3.2;c.beginPath();c.moveTo(x*.8,20);c.lineTo(x+kx,30+ky);c.lineTo(x+kx*1.4+(x<0?-3:3),40);c.stroke();
  c.lineWidth=1.6;c.beginPath();c.moveTo(x+kx*1.4+(x<0?-3:3),40);c.lineTo(x+kx*1.4+(x<0?-6:6),41);c.stroke()}
 // 黄囊
 c.save();c.scale(sq,2-sq);c.fillStyle=rgrad(-8,-10,4,36,fx?[[0,'#ffb09a'],[.5,'#d84a30'],[1,'#6a1410']]:[[0,'#fff0a8'],[.35,'#ffc244'],[.75,'#e0542a'],[1,'#7a1a10']]);
 c.beginPath();c.moveTo(0,-32);c.bezierCurveTo(22,-32,34,-14,32,4);c.bezierCurveTo(30,22,16,30,0,30);c.bezierCurveTo(-16,30,-30,22,-32,4);c.bezierCurveTo(-34,-14,-22,-32,0,-32);c.fill();
 c.strokeStyle='rgba(60,15,8,.7)';c.lineWidth=2;c.stroke();
 // 没有脸：只有一团慢慢转的墨旋
 c.save();c.rotate(t*.6);for(let k=0;k<2;k++){c.rotate(Math.PI);for(let j=0;j<3;j++)brushP(qPts(0,0,10+j*2,-12-j,22,-2+j*3,14),W_LEAF(6-j*1.5,.6),'rgba(70,18,10,'+(.22+j*.06)+')')}c.restore();
 c.fillStyle=rgrad(0,0,0,9,[[0,'rgba(50,10,6,.55)'],[1,'rgba(50,10,6,0)']]);c.beginPath();c.arc(0,0,9,0,TAU);c.fill();
 c.fillStyle='rgba(255,255,230,.5)';c.beginPath();c.ellipse(-12,-18,7,4,-.6,0,TAU);c.fill();
 // 囊口的褶
 c.strokeStyle='rgba(80,20,10,.55)';c.lineWidth=1.2;for(let i=0;i<5;i++){c.beginPath();c.moveTo(-10+i*5,-31);c.quadraticCurveTo(-11+i*5,-36,-8+i*4,-40);c.stroke()}
 c.restore();c.restore();if(st)stunStars(0,-52,t,3,18)}
function huiWen(x,y,s){c.beginPath();let px=x,py=y,len=2.4*s,dir=0;c.moveTo(px,py);for(let i=0;i<8;i++){const d=[[1,0],[0,1],[-1,0],[0,-1]][dir];px+=d[0]*len;py+=d[1]*len;c.lineTo(px,py);dir=(dir+1)%4;if(i%2)len+=2.4*s}c.stroke()}
function bKui(s,t){const b=s.b||{},f=s.face||1,fx=s.flinch>0,el=(b.el||0)>.05,st=s.st,dead=st==='dead';
 const D=fx?'#5a1a12':'#1b2226',M=fx?'#9a3020':'#3a4a50',Lt=fx?'#c05a40':'#71878d';
 const bob=st==='idle'?-Math.abs(Math.sin(t*5.5))*7:st==='leap'||st==='charge'?6:st==='air'?-6:st==='tired'||st==='stun'?5:0,roar=st==='drum'||st==='charge'||st==='leap'||st==='intro'||st==='thunder';
 c.save();c.scale(f,1);c.lineCap='round';
 if(el)glow(0,-8,96,'rgba(150,200,255,.38)');
 // 独足：粗腿带膝
 const hy=10+bob,air=st==='air';if(air){brushP(qPts(6,hy,12,hy+18,4,hy+30),W_TAPER(26,14),D);c.fillStyle=INK;c.beginPath();c.ellipse(4,hy+32,12,4.5,0,0,TAU);c.fill()}
 else{brushP(cPts(4,hy-4,22,hy+8,16,(hy+44)/2+4,8,41),W_TAPER(27,14),D);c.fillStyle='rgba(120,140,145,.35)';c.beginPath();c.ellipse(15,(hy+42)/2,4,6,0,0,TAU);c.fill();
  c.fillStyle=INK;c.beginPath();c.ellipse(9,44,13,4.8,0,0,TAU);c.fill();c.strokeStyle='rgba(239,230,211,.45)';c.lineWidth=1.2;c.beginPath();c.moveTo(11,40);c.lineTo(11,48);c.stroke()}
 c.save();c.translate(0,bob);
 // 尾
 const tw=Math.sin(t*3)*6;brushP(qPts(-48,-10,-66,-2+tw,-60,18),W_TAPER(7,2),D);for(let i=0;i<5;i++)tuft(-60,18,1.1+i*.28,9,3,D);
 // 牛身：肩峰高，背往后斜
 c.fillStyle=lgrad(0,-46,0,20,[[0,D],[.45,M],[1,Lt]]);c.beginPath();c.moveTo(-52,-4);c.bezierCurveTo(-54,-24,-36,-32,-16,-32);c.bezierCurveTo(-2,-34,6,-48,22,-44);c.bezierCurveTo(36,-40,46,-26,44,-10);c.bezierCurveTo(44,4,34,16,20,18);c.bezierCurveTo(4,20,-22,20,-38,16);c.bezierCurveTo(-50,12,-54,6,-52,-4);c.fill();
 c.fillStyle='rgba(230,240,240,.12)';c.beginPath();c.moveTo(36,8);c.bezierCurveTo(20,17,0,17,-20,15);c.bezierCurveTo(0,11,20,9,36,8);c.fill();
 // 垂皮
 c.fillStyle=D;c.beginPath();c.moveTo(40,-8);c.quadraticCurveTo(44,10,30,18);c.quadraticCurveTo(36,6,34,-6);c.fill();
 // 夔纹：一条青铜纹带，回纹小而密
 const gc=el?'rgba(235,246,255,.95)':fx?'rgba(250,200,170,.8)':'rgba(214,176,96,.88)';c.strokeStyle=gc;c.lineWidth=1.3;
 c.beginPath();c.moveTo(-44,-20);c.quadraticCurveTo(-6,-27,34,-22);c.moveTo(-46,-4);c.quadraticCurveTo(-6,-10,36,-5);c.stroke();
 c.lineWidth=1.1;for(let i=0;i<8;i++){const x=-40+i*10,y=-15-Math.sin((i+.5)/8*Math.PI)*3;c.save();c.translate(x,y);if(i%2)c.scale(-1,1);huiWen(-2,-1,.55);c.restore()}
 c.fillStyle=gc;for(let i=0;i<8;i++){c.beginPath();c.arc(-38+i*10,3-Math.sin(i/7*Math.PI)*3,1.2,0,TAU);c.fill()}
 // 鬃：顺着肩峰往后倒
 for(let i=0;i<10;i++){const u=i/9,x=-30+u*58,y=-33-Math.sin(u*Math.PI)*10-(u>.5?(u-.5)*6:0);tuft(x,y,-2.55+u*.25+Math.sin(t*4+i)*.06,10+(i%2)*4,4,D,.3)}
 // 牛首无角，低垂往前
 c.save();c.translate(44,-14);c.rotate(roar?-.2:Math.sin(t*2)*.05);
 stroke2(-2,-10,-12,-18,-24,-13,8,2,D);stroke2(-1,-9,-9,-15,-17,-13,4,1.4,M);
 c.fillStyle=lgrad(0,-18,0,22,[[0,D],[.55,M],[1,Lt]]);c.beginPath();c.moveTo(-8,-14);c.bezierCurveTo(6,-21,20,-15,29,-3);c.bezierCurveTo(35,6,35,16,27,21);c.bezierCurveTo(16,25,4,21,-4,15);c.bezierCurveTo(-12,7,-14,-6,-8,-14);c.fill();
 c.fillStyle=fx?'#c05a40':'#a5b5b8';c.beginPath();c.moveTo(20,4);c.quadraticCurveTo(36,2,35,14);c.quadraticCurveTo(34,22,22,21);c.quadraticCurveTo(16,14,20,4);c.fill();
 c.fillStyle=INK;c.beginPath();c.ellipse(30,9,1.8,3,.5,0,TAU);c.ellipse(24,12,1.6,2.6,.5,0,TAU);c.fill();
 if(roar||dead){c.fillStyle='#3a0d08';c.beginPath();c.moveTo(10,18);c.quadraticCurveTo(20,34,31,21);c.quadraticCurveTo(20,25,10,18);c.fill();fangs([16,22],22,3)}
 else{c.strokeStyle=INK;c.lineWidth=1.4;c.beginPath();c.moveTo(11,19);c.quadraticCurveTo(20,23,30,20);c.stroke()}
 if(!dead){glow(7,-4,19,el?'rgba(190,225,255,.95)':'rgba(255,220,140,.9)');c.fillStyle=el?'#f4fbff':'#fff2c8';c.beginPath();c.arc(7,-4,4.6,0,TAU);c.fill();c.fillStyle=el?'#3a6a9a':'#b3392b';c.beginPath();c.arc(8.4,-4,2.1,0,TAU);c.fill()}
 else{c.strokeStyle=INK;c.lineWidth=2;c.beginPath();c.moveTo(3,-7);c.lineTo(11,-1);c.moveTo(11,-7);c.lineTo(3,-1);c.stroke()}
 c.strokeStyle=D;c.lineWidth=3.4;c.beginPath();c.moveTo(-3,-11);c.quadraticCurveTo(7,-16,17,-9);c.stroke();
 c.restore();
 if(b.beat>0){c.strokeStyle=`rgba(255,236,190,${b.beat/.3})`;c.lineWidth=2;for(let k=0;k<2;k++){c.beginPath();c.ellipse(-4,-6,30+k*10+(1-b.beat/.3)*10,20+k*6,0,0,TAU);c.stroke()}}
 c.restore();
 if(el)for(let k=0;k<5;k++){const r=rng(((t*18)|0)*7+k);c.strokeStyle=k%2?'rgba(255,255,255,.95)':'rgba(150,200,255,.9)';c.lineWidth=1.7;c.beginPath();let x=(r()-.5)*96,y=-44+r()*56;c.moveTo(x,y);for(let j=0;j<5;j++){x+=(r()-.5)*28;y+=(r()-.5)*24;c.lineTo(x,y)}c.stroke()}
 if(st==='stun'||st==='tired')stunStars(40,-58,t);
 c.restore()}
function bfWing(x,y,a,near,Q,Q2,t){c.save();c.translate(x,y);c.rotate(a);
 c.fillStyle=lgrad(0,0,58,0,[[0,near?Q2:Q],[1,near?'#7cbcac':Q2]]);c.beginPath();c.moveTo(0,-5);c.quadraticCurveTo(28,-17,60,-9);
 for(let i=0;i<5;i++){const u=i/4;c.lineTo(60-u*30+4,-9+u*16+6);c.lineTo(60-u*30-4,-9+u*16+2)}c.lineTo(0,6);c.closePath();c.fill();
 c.strokeStyle='#b3392b';c.lineWidth=1.6;for(let i=0;i<3;i++){c.beginPath();c.moveTo(10+i*12,-4+i);c.quadraticCurveTo(20+i*12,-10+i,28+i*12,-4+i*2);c.stroke()}
 for(let i=0;i<4;i++){const u=i/3,x2=62-u*28,y2=-7+u*14,h=9+Math.sin(t*12+i)*3;c.fillStyle='rgba(255,140,50,.85)';c.beginPath();c.moveTo(x2-3,y2);c.quadraticCurveTo(x2+h*.6,y2-3,x2+h,y2+1);c.quadraticCurveTo(x2+h*.5,y2+3,x2-3,y2+3);c.fill()}
 c.restore()}
function bBifang(s,t){const b=s.b||{},f=s.face||1,fx=s.flinch>0,st=s.st,dive=st==='diving'||st==='dive',land=st==='peck'||st==='stun',fl=Math.sin(t*(land?3:7));
 const Q=fx?'#9a3020':'#2f5f5a',Q2=fx?'#c05a40':'#4f8a7e',D='#16201e';c.save();c.scale(f,1);c.lineCap='round';
 if(st==='diving'&&b.sx!==undefined){const a=Math.atan2(b.sy-b.y,(b.sx-b.x)*f);c.rotate(clamp(a,-1.2,1.2)*.8)}
 glow(0,0,58,'rgba(255,140,60,.25)');
 bfWing(-4,-6,dive?-2.75:-2.05+fl*.55,0,Q,Q2,t);
 for(let i=0;i<5;i++){const a=Math.PI-.25+i*.13+Math.sin(t*4+i)*.08;tuft(-16,2,a,26+i*3,5,D,.2)}
 for(let i=0;i<3;i++){const a=Math.PI-.1+i*.15,x=-16+Math.cos(a)*36,y=2+Math.sin(a)*36,h=10+Math.sin(t*10+i)*3;c.save();c.translate(x,y);c.rotate(a+Math.PI/2);c.fillStyle='rgba(240,110,40,.85)';c.beginPath();c.moveTo(-3,0);c.quadraticCurveTo(-2,-h*.6,0,-h);c.quadraticCurveTo(2,-h*.6,3,0);c.fill();c.fillStyle='rgba(255,220,120,.9)';c.beginPath();c.moveTo(-1.4,0);c.quadraticCurveTo(0,-h*.5,1.4,0);c.fill();c.restore()}
 if(land){stroke2(0,10,4,26,1,40,4,2.5,D);c.strokeStyle=D;c.lineWidth=2;for(const a of[-.4,0,.5]){c.beginPath();c.moveTo(1,40);c.lineTo(1+Math.sin(a)*10+4,40+Math.cos(a)*3);c.stroke()}}
 else{stroke2(-2,9,-14,17,-28,15,3.2,2,D)}
 c.fillStyle=lgrad(0,-14,0,14,[[0,Q],[1,Q2]]);c.beginPath();c.ellipse(0,0,22,13,-.15,0,TAU);c.fill();
 c.strokeStyle='#b3392b';c.lineWidth=2;for(let i=0;i<3;i++){c.beginPath();c.arc(-8+i*9,-1,5,.3,2.6);c.stroke()}
 const hx=dive?34:22,hy=dive?-8:-32;brushP(cPts(14,-6,26,-14,8,-24,hx,hy,14),W_TAPER(8,6),Q);
 c.fillStyle=Q;c.beginPath();c.arc(hx,hy,7.5,0,TAU);c.fill();for(let i=0;i<4;i++)tuft(hx-3,hy-5,-2.4-i*.22+Math.sin(t*5)*.1,9+i*2,3,'#c0392b',.2);
 c.fillStyle='#f2efe6';c.beginPath();c.moveTo(hx+5,hy-3);c.lineTo(hx+(st==='peck'?30:32),hy+(st==='peck'?10:3));c.lineTo(hx+5,hy+3);c.closePath();c.fill();c.strokeStyle='rgba(28,25,21,.5)';c.lineWidth=.8;c.stroke();
 mEye(hx+2,hy-1.5,2.6,1.6,0,true);
 bfWing(4,-8,dive?-2.85:-1.9+fl*.6,1,Q,Q2,t);
 if(st==='stun')stunStars(hx,hy-16,t);c.restore()}
function bFeiniu(s,t){const f=s.face||1,fx=s.flinch>0,st=s.st,run=st==='run'||st==='charge',tl=st==='tail',dead=st==='dead';
 const D=fx?'#5a1a12':'#1c2018',M=fx?'#9a3020':'#3d4434',Lt=fx?'#c05a40':'#6f7a60';c.save();c.scale(f,1);c.lineCap='round';
 glow(0,-6,90,'rgba(140,170,80,.22)');
 // 蛇尾：从臀后翘起，一节一节
 const tw=Math.sin(t*2.4)*8,ta=tl?1:0;const tp=cPts(-46,-8,-80,-10+tw-ta*30,-96+ta*30,-46-ta*20,-70+ta*60,-64-ta*10+tw*.5,22);
 brushP(tp,W_TAPER(13,3),'#2a3322');c.strokeStyle='rgba(160,180,120,.55)';c.lineWidth=1;for(let i=2;i<tp.length-2;i+=2){const p=tp[i];c.beginPath();c.arc(p[0],p[1],3.5,0,Math.PI);c.stroke()}
 {const e=tp[tp.length-1],e2=tp[tp.length-3],a=Math.atan2(e[1]-e2[1],e[0]-e2[0]);c.save();c.translate(e[0],e[1]);c.rotate(a);c.fillStyle='#2a3322';c.beginPath();c.ellipse(4,0,7,4.5,0,0,TAU);c.fill();c.fillStyle='#d9e06a';c.beginPath();c.arc(6,-1.5,1.3,0,TAU);c.fill();c.strokeStyle='#b3392b';c.lineWidth=1;c.beginPath();c.moveTo(10,0);c.lineTo(15,-2);c.moveTo(12,0);c.lineTo(15,2);c.stroke();c.restore()}
 const k=run?Math.sin(t*22)*7:0;stroke2(18,10,22,24,20+k,40,14,8,D);stroke2(-30,8,-36,22,-32-k,40,15,8,D);
 c.fillStyle=lgrad(0,-34,0,22,[[0,D],[.5,M],[1,Lt]]);c.beginPath();c.moveTo(-50,-2);c.bezierCurveTo(-52,-22,-30,-32,-8,-30);c.bezierCurveTo(14,-34,34,-30,42,-16);c.bezierCurveTo(48,-4,42,14,28,18);c.bezierCurveTo(8,24,-24,22,-40,16);c.bezierCurveTo(-52,12,-54,6,-50,-2);c.fill();
 c.fillStyle='rgba(120,140,90,.35)';for(let i=0;i<6;i++){c.beginPath();c.ellipse(-36+i*13,-8+(i%2)*10,5,3,0,0,TAU);c.fill()}
 stroke2(10,12,14,26,12-k,40,13,8,M);stroke2(-22,10,-26,24,-24+k,40,14,8,M);
 c.fillStyle=INK;for(const x of[12-k,20+k,-24+k,-32-k]){c.beginPath();c.ellipse(x+2,41,6,3,0,0,TAU);c.fill()}
 // 白首
 c.save();c.translate(44,-14);c.rotate(run?.25:tl?-.15:Math.sin(t*2)*.05);
 stroke2(-2,-12,-10,-30,4,-38,5,1.5,'#d8d2bc');stroke2(4,-12,0,-28,14,-34,4.5,1.4,'#cfc8b0');
 c.fillStyle=lgrad(0,-16,0,20,[[0,'#f2eee2'],[.6,'#d9d3c0'],[1,'#a8a290']]);c.beginPath();c.moveTo(-10,-12);c.bezierCurveTo(6,-20,22,-14,28,-2);c.bezierCurveTo(33,8,32,18,22,21);c.bezierCurveTo(12,24,2,18,-4,12);c.bezierCurveTo(-12,6,-14,-6,-10,-12);c.fill();
 c.fillStyle='#8a8676';c.beginPath();c.ellipse(26,12,4,5,.3,0,TAU);c.fill();c.fillStyle=INK;c.beginPath();c.ellipse(28,11,1.3,2,.3,0,TAU);c.fill();
 if(!dead){glow(10,-2,16,'rgba(200,220,90,.7)');c.fillStyle='#f4f0c0';c.beginPath();c.ellipse(10,-2,7,5.2,0,0,TAU);c.fill();c.fillStyle=st==='breath'?'#b3392b':'#6a7a20';c.beginPath();c.arc(11,-2,3.4,0,TAU);c.fill();c.fillStyle=INK;c.beginPath();c.ellipse(11.4,-2,1,2.8,0,0,TAU);c.fill()}
 else{c.strokeStyle=INK;c.lineWidth=2;c.beginPath();c.moveTo(5,-6);c.lineTo(15,2);c.moveTo(15,-6);c.lineTo(5,2);c.stroke()}
 c.strokeStyle='#6a6656';c.lineWidth=2.4;c.beginPath();c.moveTo(1,-9);c.quadraticCurveTo(10,-13,19,-7);c.stroke();
 if(st==='breath'){c.fillStyle='#2a1a12';c.beginPath();c.ellipse(22,19,6,3,0,0,TAU);c.fill();glow(30,18,14,'rgba(140,170,80,.6)')}
 c.restore();if(st==='stun')stunStars(40,-52,t);c.restore()}
function kunBody(t,k){c.fillStyle=lgrad(0,-26,0,26,[[0,'#16222c'],[.55,'#2c4452'],[1,'#c9d6dc']]);c.beginPath();c.moveTo(70,0);c.bezierCurveTo(64,-24,30,-30,-10,-26);c.bezierCurveTo(-40,-22,-60,-10,-70,-2);c.bezierCurveTo(-60,8,-40,22,-10,24);c.bezierCurveTo(30,26,62,20,70,0);c.fill();
 c.strokeStyle='rgba(200,220,230,.25)';c.lineWidth=1;for(let i=0;i<7;i++)for(let j=0;j<3;j++){c.beginPath();c.arc(-46+i*13+(j%2)*6,-14+j*9,6,-.6,.6);c.stroke()}
 const tw=Math.sin(t*3)*8;c.fillStyle='#16222c';c.beginPath();c.moveTo(-66,-2);c.quadraticCurveTo(-86,-14+tw,-100,-32+tw);c.quadraticCurveTo(-90,-4,-100,26+tw);c.quadraticCurveTo(-84,10+tw,-66,4);c.fill();
 c.beginPath();c.moveTo(-6,-25);c.quadraticCurveTo(4,-46,22,-40);c.quadraticCurveTo(14,-30,16,-24);c.fill();c.beginPath();c.moveTo(10,16);c.quadraticCurveTo(2,34+tw*.5,-12,36);c.quadraticCurveTo(-4,24,-2,18);c.fill();
 glow(46,-8,14,'rgba(255,220,140,.7)');c.fillStyle='#f6e6b0';c.beginPath();c.arc(46,-8,5,0,TAU);c.fill();c.fillStyle=INK;c.beginPath();c.arc(47.5,-8,2.4,0,TAU);c.fill();
 c.strokeStyle='#16222c';c.lineWidth=2.4;c.beginPath();c.moveTo(66,4);c.quadraticCurveTo(56,8,48,6);c.stroke();
 for(const sd of[-1,1]){const w=Math.sin(t*2+sd)*8;brushP(qPts(62,3,76,10+w,96,4+sd*12+w),W_TAPER(2.4,.6),'#16222c')}}
function pengWing(t,a,near){c.save();c.rotate(a);c.fillStyle=lgrad(0,0,110,0,[[0,near?'#2c4452':'#1c2c38'],[1,near?'#4e6a7a':'#2c4452']]);c.beginPath();c.moveTo(0,-8);c.quadraticCurveTo(50,-30,112,-14);
 for(let i=0;i<7;i++){const u=i/6;c.lineTo(112-u*60+6,-14+u*26+10);c.lineTo(112-u*60-6,-14+u*26+3)}c.lineTo(0,10);c.closePath();c.fill();
 c.strokeStyle='rgba(220,235,240,.35)';c.lineWidth=1.2;for(let i=0;i<6;i++){c.beginPath();c.moveTo(14+i*14,-6+i*2);c.quadraticCurveTo(30+i*14,-14+i*2,46+i*12,-6+i*3);c.stroke()}c.restore()}
function bKunpeng(s,t){const b=s.b||{form:'change',wt:1.3},f=s.face||1,fx=s.flinch>0,st=s.st;c.save();c.scale(f,1);c.lineCap='round';if(fx)c.filter='brightness(1.4) sepia(.4)';
 if(b.form==='kun'){c.rotate((b.ang||0));kunBody(t);if(st==='bite'||st==='flop'){c.fillStyle='#2a0a06';c.beginPath();c.moveTo(70,0);c.lineTo(52,-8);c.lineTo(52,8);c.fill();fangs([56,60,64],-4,4)}if(st==='flop')stunStars(40,-34,t);c.restore();return}
 const k=b.form==='change'?clamp(1-(b.wt||0)/2.6,0,1):1;
 if(k<1){c.save();c.globalAlpha*=1-k*.8;kunBody(t);c.restore()}
 const fl=Math.sin(t*(st==='diving'?2:3.2));const sc=.3+k*.7;c.save();c.scale(sc,sc);
 pengWing(t,-2.2+fl*.35,0);
 for(let i=0;i<6;i++)tuft(-24,6,Math.PI-.4+i*.16+Math.sin(t*3+i)*.06,40+i*4,7,'#16222c',.2);
 c.fillStyle=lgrad(0,-20,0,20,[[0,'#16222c'],[1,'#3a5464']]);c.beginPath();c.ellipse(0,0,34,18,-.12,0,TAU);c.fill();
 brushP(qPts(24,-8,40,-20,50,-22),W_TAPER(16,12),'#1c2c38');c.fillStyle='#1c2c38';c.beginPath();c.arc(52,-22,11,0,TAU);c.fill();for(let i=0;i<4;i++)tuft(48,-30,-2.5-i*.25,14+i*3,4,'#16222c',.2);
 c.fillStyle='#d9c48a';c.beginPath();c.moveTo(60,-26);c.quadraticCurveTo(76,-24,76,-14);c.quadraticCurveTo(70,-18,61,-17);c.closePath();c.fill();mEye(55,-25,3,1.8,0,st==='dive'||st==='diving');
 pengWing(t,-1.9+fl*.4,1);
 if(st==='stun')stunStars(52,-44,t);c.restore();c.restore()}
function bGonggong(s,t){const f=s.face||1,fx=s.flinch>0,st=s.st,rush=st==='rush'||st==='ram',dead=st==='dead';const SK=fx?'#c05a40':'#5e8590',SK2=fx?'#7a2a1a':'#3a5a66',SC='#1d3438';
 c.save();c.scale(f,1);c.lineCap='round';
 const co=[];for(let i=0;i<=34;i++){const u=i/34,a=Math.PI*.15+u*TAU*1.2,r=1-.42*u;co.push([-6+Math.cos(a)*50*r,32+Math.sin(a)*13*r+Math.sin(t*2+i*.4)*1.2])}co.reverse();
 brushP(qPts(-92,8+Math.sin(t*3)*4,-80,26,co[0][0],co[0][1]),W_TAPER(3,12),SC);brushP(co,u=>12+u*12,SC);brushP(co,u=>(12+u*12)*.35,'rgba(90,140,130,.45)');
 c.strokeStyle='rgba(180,220,210,.35)';c.lineWidth=1;for(let i=1;i<co.length-1;i+=3){const p=co[i];c.beginPath();c.arc(p[0],p[1],4,.2,2.8);c.stroke()}
 c.save();c.rotate(rush?.3:st==='spit'?-.1:Math.sin(t*1.6)*.04);
 brushP(cPts(0,14,-4,0,4,-20,0,-36,10),W_TAPER(26,22),SC);
 c.fillStyle=lgrad(-16,-56,16,-24,[[0,SK2],[.5,SK],[1,SK2]]);c.beginPath();c.moveTo(-18,-50);c.quadraticCurveTo(0,-58,18,-50);c.quadraticCurveTo(20,-36,10,-22);c.lineTo(-10,-22);c.quadraticCurveTo(-20,-36,-18,-50);c.fill();
 c.strokeStyle='rgba(20,40,44,.5)';c.lineWidth=1.2;c.beginPath();c.moveTo(-10,-42);c.quadraticCurveTo(0,-38,10,-42);c.moveTo(0,-38);c.lineTo(0,-26);c.stroke();
 const aw=st==='flood'||st==='flood2'?-1:st==='spit'?.3:0;stroke2(-16,-48,-30,-40+aw*20,-36,-26+aw*34,7,5,SK2);stroke2(16,-48,30,-40+aw*20,38,-28+aw*34,7,5,SK);
 if(st==='flood'||st==='flood2'){for(const x of[-36,38]){glow(x,-60,16,'rgba(120,190,220,.7)')}}
 c.fillStyle=lgrad(0,-82,0,-56,[[0,SK],[1,SK2]]);c.beginPath();c.ellipse(2,-68,11,13,0,0,TAU);c.fill();
 for(let i=0;i<9;i++){const a=-Math.PI/2+(i-4)*.32,w=Math.sin(t*6+i)*.18;tuft(2+Math.cos(a)*8,-72+Math.sin(a)*9,a-.9+w,18+(i%3)*7,5,i%2?'#c0392b':'#8a1f14',.3)}
 if(!dead){mEye(7,-70,3,1.7,0,true);mEye(-2,-70,2.6,1.5,0,true)}c.strokeStyle='#14262a';c.lineWidth=2;c.beginPath();c.moveTo(-5,-75);c.lineTo(2,-73);c.moveTo(4,-73);c.lineTo(11,-75);c.stroke();
 c.fillStyle='#14262a';c.beginPath();c.ellipse(5,-61,4,st==='spit'||rush?3:1.2,0,0,TAU);c.fill();
 c.restore();if(st==='dazed'||st==='stun')stunStars(2,-92,t);c.restore()}
function bChiyou(s,t){const f=s.face||1,fx=s.flinch>0,st=s.st,run=st==='run'||st==='charge'||st==='rush'||st==='wind',dead=st==='dead',cl=s.clone;const AR=fx?'#7a2a1a':'#2a2622',AR2=fx?'#b04a30':'#4a4238',BZ=fx?'#e0a060':'#a8823e';
 c.save();c.scale(f,1);c.lineCap='round';const k=run?Math.sin(t*20)*7:0;
 c.fillStyle='#7a1f17';c.beginPath();c.moveTo(-14,-40);c.quadraticCurveTo(-36,-10,-30+Math.sin(t*4)*4,30);c.lineTo(-8,24);c.closePath();c.fill();
 const W5=[['ge',-2.6],['mao',-2.2],['ji',-1.8],['fu',-2.95]];
 for(let i=0;i<4;i++){const a=W5[i][1]+Math.sin(t*2+i)*.06+(st==='weapons'?-.3:0),sx=-12,sy=-34,hx=sx+Math.cos(a)*30,hy=sy+Math.sin(a)*30;stroke2(sx,sy,(sx+hx)/2,(sy+hy)/2+4,hx,hy,6,4.5,AR2);cyWeapon(hx,hy,a,W5[i][0])}
 stroke2(-10,22,-14-k,36,-16-k*1.4,46,10,7,AR);stroke2(10,22,14+k,36,16+k*1.4,46,10,7,AR);c.fillStyle=INK;for(const x of[-16-k*1.4,16+k*1.4]){c.beginPath();c.ellipse(x+3,47,8,3.4,0,0,TAU);c.fill()}
 c.fillStyle=lgrad(0,-44,0,24,[[0,AR2],[1,AR]]);c.beginPath();c.moveTo(-20,-40);c.quadraticCurveTo(0,-48,20,-40);c.lineTo(16,22);c.lineTo(-16,22);c.closePath();c.fill();
 c.strokeStyle='rgba(200,170,110,.45)';c.lineWidth=1;for(let r=0;r<5;r++)for(let i=0;i<4;i++){c.beginPath();c.rect(-14+i*7,-34+r*10,6,8);c.stroke()}
 c.fillStyle='#7a281e';c.fillRect(-17,8,34,6);
 for(let i=0;i<4;i++){const a=-.9+i*.38+Math.sin(t*2+i+2)*.06+(st==='weapons'?-.3:0),sx=12,sy=-34,hx=sx+Math.cos(a)*30,hy=sy+Math.sin(a)*30;stroke2(sx,sy,(sx+hx)/2,(sy+hy)/2+4,hx,hy,6,4.5,AR);cyWeapon(hx,hy,a,['jian','mao','ge','fu'][i])}
 c.save();c.translate(2,-58);c.rotate(run?.2:0);
 for(const sd of[-1,1]){c.strokeStyle=BZ;c.lineWidth=5;c.beginPath();c.moveTo(sd*9,-8);c.quadraticCurveTo(sd*26,-16,sd*22,-32);c.stroke();c.strokeStyle='rgba(60,40,20,.6)';c.lineWidth=1;c.stroke()}
 c.fillStyle=lgrad(0,-16,0,16,[[0,'#d8b878'],[.5,BZ],[1,'#5e4420']]);c.beginPath();c.moveTo(-13,-12);c.quadraticCurveTo(0,-18,13,-12);c.lineTo(14,6);c.quadraticCurveTo(8,16,0,17);c.quadraticCurveTo(-8,16,-14,6);c.closePath();c.fill();
 c.fillStyle='#3a3a3a';c.beginPath();c.moveTo(-13,-12);c.quadraticCurveTo(0,-18,13,-12);c.lineTo(13,-5);c.quadraticCurveTo(0,-9,-13,-5);c.closePath();c.fill();c.fillStyle='rgba(200,200,200,.5)';for(const x of[-8,0,8]){c.beginPath();c.arc(x,-9,1.2,0,TAU);c.fill()}
 if(!dead){mEye(-5,-1,3,1.7,.2,true);mEye(6,-1,3,1.7,-.2,true)}c.fillStyle='#2a1408';c.beginPath();c.ellipse(1,9,6,run?3:1.6,0,0,TAU);c.fill();fangs([-3,5],8,4,'#efe6d3');
 c.strokeStyle='rgba(60,40,20,.7)';c.lineWidth=1;huiWen(-4,3,.5);c.restore();
 if(st==='stun')stunStars(2,-84,t);c.restore()}
function cyWeapon(x,y,a,k){c.save();c.translate(x,y);c.rotate(a+Math.PI/2);c.strokeStyle='#3a2414';c.lineWidth=2;c.beginPath();c.moveTo(0,8);c.lineTo(0,-26);c.stroke();c.fillStyle='#b8c0c4';c.strokeStyle='rgba(28,25,21,.7)';c.lineWidth=.7;
 if(k==='mao'){c.beginPath();c.moveTo(0,-36);c.lineTo(3,-26);c.lineTo(-3,-26);c.closePath();c.fill();c.stroke()}
 else if(k==='ge'){c.beginPath();c.moveTo(0,-24);c.lineTo(12,-26);c.lineTo(12,-22);c.lineTo(0,-21);c.closePath();c.fill();c.stroke()}
 else if(k==='ji'){c.beginPath();c.moveTo(0,-34);c.lineTo(2.5,-26);c.lineTo(-2.5,-26);c.closePath();c.fill();c.beginPath();c.moveTo(0,-25);c.lineTo(10,-27);c.lineTo(10,-23);c.closePath();c.fill()}
 else if(k==='fu'){c.beginPath();c.moveTo(0,-26);c.quadraticCurveTo(10,-32,11,-22);c.quadraticCurveTo(8,-18,0,-20);c.closePath();c.fill();c.stroke()}
 else{c.fillRect(-1.5,-38,3,14);c.strokeRect(-1.5,-38,3,14)}c.restore()}
function crow(x,y,sz,col,t){c.save();c.translate(x,y);c.scale(sz/10,sz/10);c.fillStyle=col;c.beginPath();c.ellipse(0,0,6,4,-.2,0,TAU);c.fill();c.beginPath();c.arc(5,-3,2.6,0,TAU);c.fill();c.beginPath();c.moveTo(7,-3.5);c.lineTo(10.5,-2.6);c.lineTo(7,-1.8);c.fill();
 const fl=Math.sin(t*8)*.4;c.beginPath();c.moveTo(-1,-2);c.quadraticCurveTo(-4,-10-fl*4,-9,-8-fl*3);c.quadraticCurveTo(-6,-4,-4,-1);c.fill();c.beginPath();c.moveTo(-5,0);c.lineTo(-10,3);c.lineTo(-6,2);c.fill();
 c.strokeStyle=col;c.lineWidth=.9;for(const k of[-2,0,2]){c.beginPath();c.moveTo(k,3);c.lineTo(k-1,8);c.stroke()}c.restore()}
function bHuoya(s,t){const f=s.face||1,dr=s.st==='drop',fl=Math.sin(t*10);c.save();c.scale(f,1);c.lineCap='round';glow(0,0,dr?28:18,'rgba(255,130,50,.45)');
 for(const sd of[-1,1]){c.save();c.translate(sd*2,-2);c.scale(sd,1);c.rotate(-.5-fl*.5);c.fillStyle='#1c1410';c.beginPath();c.moveTo(0,-2);c.quadraticCurveTo(12,-14,24,-10);c.lineTo(18,-5);c.lineTo(24,-2);c.lineTo(16,2);c.quadraticCurveTo(8,3,0,3);c.closePath();c.fill();
  c.strokeStyle='rgba(255,140,50,.9)';c.lineWidth=1.6;c.beginPath();c.moveTo(12,-12);c.quadraticCurveTo(20,-13,24,-10);c.lineTo(18,-5);c.stroke();c.restore()}
 c.fillStyle='#1c1410';c.beginPath();c.ellipse(0,0,8,6,-.2,0,TAU);c.fill();c.beginPath();c.arc(7,-5,4.5,0,TAU);c.fill();c.fillStyle='#3a2a20';c.beginPath();c.moveTo(10,-6);c.lineTo(16,-4);c.lineTo(10,-3);c.fill();
 for(let i=0;i<3;i++){const h=6+Math.sin(t*14+i)*2;c.fillStyle='rgba(255,150,50,.85)';c.beginPath();c.moveTo(-6,1+i*1.5);c.quadraticCurveTo(-10-h,i*2-2,-12-h,3+i*2);c.quadraticCurveTo(-9,4+i,-6,3+i*1.5);c.fill()}
 mEye(8,-5.5,1.8,1.2,0,true);if(dr){c.fillStyle='#ffd27a';c.beginPath();c.arc(0,9,3,0,TAU);c.fill()}c.restore()}
function bLeiniao(s,t){const f=s.face||1,call=s.st==='call',fl=call?-.9:Math.sin(t*9)*.45;c.save();c.scale(f,1);c.lineCap='round';
 if(call)glow(0,-6,30,'rgba(170,210,255,.6)');
 for(const sd of[-1,1]){c.save();c.translate(sd*3,-2);c.scale(sd,1);c.rotate(fl);c.fillStyle=lgrad(0,0,28,0,[[0,'#1b2226'],[1,'#4a5a66']]);c.beginPath();c.moveTo(0,-2);c.quadraticCurveTo(12,-16,28,-14);c.lineTo(22,-8);c.lineTo(30,-6);c.lineTo(22,-1);c.lineTo(27,3);c.quadraticCurveTo(12,4,0,4);c.closePath();c.fill();c.restore()}
 // 尾：折线如电
 c.strokeStyle=call?'#dff0ff':'#1b2226';c.lineWidth=2.4;for(const k of[-1,0,1]){c.beginPath();c.moveTo(-6,4);c.lineTo(-12+k*3,10);c.lineTo(-9+k*4,14);c.lineTo(-16+k*5,22);c.stroke()}
 c.fillStyle=lgrad(0,-10,0,8,[[0,'#1b2226'],[1,'#3d4c55']]);c.beginPath();c.ellipse(0,0,9,7,-.2,0,TAU);c.fill();
 c.beginPath();c.arc(8,-7,5.5,0,TAU);c.fill();c.fillStyle=GOLD;c.beginPath();c.moveTo(12,-8);c.lineTo(19,-6);c.lineTo(12,-4.5);c.fill();
 for(let i=0;i<3;i++)tuft(6+i*1.5,-11,-1.9-i*.25,7,2.4,'#1b2226',.2);
 mEye(9.5,-7.5,2,1.4,0,call);
 if(call)for(let k=0;k<3;k++){const r=rng(((t*20)|0)+k*13);c.strokeStyle='rgba(220,240,255,.95)';c.lineWidth=1.3;c.beginPath();let x=(r()-.5)*20,y=-20+r()*10;c.moveTo(x,y);for(let j=0;j<4;j++){x+=(r()-.5)*14;y+=r()*8;c.lineTo(x,y)}c.stroke()}
 c.restore()}
function bXingtian(s,t){const b=s.b||{shield:1,axe:1},f=s.face||1,fx=s.flinch>0,st=s.st,dead=st==='dead';
 const D=fx?'#5a1a12':'#1d1611',SK=fx?'#c05a40':'#8e5c3a',SK2=fx?'#7a2a1a':'#5a3622';
 const run=st==='run',wind=st==='chop'||st==='throw',down=st==='chopped',air=st==='air'||st==='leap',stun=st==='stun',hasAxe=b.axe!==0&&!dead,hasSh=b.shield!==0;
 const sway=Math.sin(t*2.4)*2,lean=run?.18:down?.14:wind?-.1:0,rk=run?Math.sin(t*20):0;
 c.save();c.scale(f,1);c.lineCap='round';
 // 腿
 const lk=air?-8:0;stroke2(-9,20,-14+rk*6,34+lk,-16-rk*8,48+lk,13,9,D);stroke2(9,20,14-rk*6,34+lk,16+rk*8,48+lk,13,9,D);
 c.fillStyle=INK;for(const x of[-16-rk*8,16+rk*8]){c.beginPath();c.ellipse(x+3,49+lk,8,3.5,0,0,TAU);c.fill()}
 c.save();c.rotate(lean);
 // 远侧手臂和戚
 const aa=wind?-1.05:down?2.15:air?-.7:run?-.5:stun?.9:-.3+Math.sin(t*2)*.05;
 const shx=-24,shy=-34,hx=shx+Math.cos(aa-Math.PI/2)*30,hy=shy+Math.sin(aa-Math.PI/2)*30;
 stroke2(shx,shy,(shx+hx)/2-6,(shy+hy)/2+4,hx,hy,14,10,SK2);
 const axeFront=down;const drawAxe=()=>{if(hasAxe){c.save();c.translate(hx,hy);c.rotate(aa);qiAxe(52,1,false);c.restore()}c.fillStyle=SK2;c.beginPath();c.arc(hx,hy,5.5,0,TAU);c.fill()};if(!axeFront)drawAxe();
 // 腰下的裙甲
 const fl=Math.sin(t*5)*3;c.fillStyle=lgrad(0,16,0,36,[[0,'#3a2a1e'],[1,'#1a1410']]);c.beginPath();c.moveTo(-17,16);c.lineTo(17,16);c.lineTo(20+fl,36);c.lineTo(6,32);c.lineTo(0,38);c.lineTo(-6,32);c.lineTo(-20-fl,36);c.closePath();c.fill();
 c.strokeStyle='rgba(200,170,110,.5)';c.lineWidth=1;for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(i*6,18);c.lineTo(i*7.5,34);c.stroke()}
 // 躯干：赤膊，斜方肌连到断颈，肩宽腰收
 c.fillStyle=lgrad(-24,-46,24,20,[[0,SK2],[.45,SK],[1,SK2]]);c.beginPath();c.moveTo(-31,-35);c.bezierCurveTo(-24,-45,-12,-46,-9,-44);c.lineTo(9,-44);c.bezierCurveTo(12,-46,24,-45,31,-35);c.bezierCurveTo(35,-27,27,-15,20,-5);c.bezierCurveTo(16,5,16,12,17,18);c.lineTo(-17,18);c.bezierCurveTo(-16,12,-16,5,-20,-5);c.bezierCurveTo(-27,-15,-35,-27,-31,-35);c.fill();
 for(const sd of[-1,1]){c.fillStyle=sd>0?SK:SK2;c.beginPath();c.ellipse(sd*27,-33,9,10,sd*.35,0,TAU);c.fill()}
 c.strokeStyle='rgba(40,22,12,.6)';c.lineWidth=1.4;c.beginPath();c.moveTo(-21,-31);c.quadraticCurveTo(-13,-13,-1,-15);c.moveTo(21,-31);c.quadraticCurveTo(13,-13,1,-15);c.moveTo(-8,-8);c.quadraticCurveTo(-9,4,-7,13);c.moveTo(8,-8);c.quadraticCurveTo(9,4,7,13);c.stroke();
 c.lineWidth=1;c.beginPath();c.moveTo(-14,-42);c.quadraticCurveTo(-20,-38,-24,-34);c.moveTo(14,-42);c.quadraticCurveTo(20,-38,24,-34);c.stroke();
 // 腰带
 c.fillStyle='#7a281e';c.fillRect(-18,14,36,6);c.fillStyle=GOLD;c.beginPath();c.arc(0,17,3,0,TAU);c.fill();const sf=Math.sin(t*4)*4;stroke2(-14,18,-26,26+sf,-30,40+sf,4,1.4,'#7a281e');
 // 断颈：无首，红气往上冒
 c.fillStyle='#3a0d08';c.beginPath();c.ellipse(0,-43,11,4.5,0,0,TAU);c.fill();c.fillStyle='#b3392b';c.beginPath();c.ellipse(0,-43.5,8,2.8,0,0,TAU);c.fill();
 if(!dead)for(let i=0;i<3;i++){const k=(t*.45+i/3)%1,x0=(i-1)*5,sw=Math.sin(t*2+i*2)*7;c.globalAlpha=(1-k)*.7;brushP(qPts(x0,-46,x0+sw,-58-k*12,x0-sw*.7,-70-k*24),W_TAPER(4.5,.5),'#b3392b')}c.globalAlpha=1;
 // 以乳为目
 if(!dead){for(const x of[-10,10]){mEye(x,-22,6.4,3.4,0,true,false)}c.strokeStyle=D;c.lineWidth=2.6;c.beginPath();c.moveTo(-17,-31);c.lineTo(-4,-26);c.moveTo(17,-31);c.lineTo(4,-26);c.stroke()}
 else{c.strokeStyle=D;c.lineWidth=1.8;for(const x of[-10,10]){c.beginPath();c.moveTo(x-5,-24);c.lineTo(x+5,-20);c.moveTo(x+5,-24);c.lineTo(x-5,-20);c.stroke()}}
 // 以脐为口
 const mo=wind||air||st==='intro'?1:down||run?.6:.25+Math.abs(Math.sin(t*3))*.15;c.fillStyle='#2a0a06';c.beginPath();c.ellipse(0,3,7,2+mo*5,0,0,TAU);c.fill();c.fillStyle='#efe6d3';for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(i*2.6-1,3-2-mo*4);c.lineTo(i*2.6,3+.5-mo*2.5);c.lineTo(i*2.6+1,3-2-mo*4);c.fill();c.beginPath();c.moveTo(i*2.6-1,3+2+mo*4);c.lineTo(i*2.6,3-.5+mo*2.5);c.lineTo(i*2.6+1,3+2+mo*4);c.fill()}
 // 近侧手臂和干
 const sx2=26,sy2=-33,dropped=stun&&hasSh,hx2=run?38:stun?28:34,hy2=run?-14:stun?4:-8;stroke2(sx2,sy2,sx2+12,(sy2+hy2)/2,hx2,hy2,14,10,SK);
 if(hasSh&&!dropped){c.save();c.translate(hx2+8,hy2-4);c.rotate(run?.12:Math.sin(t*2)*.04);if(b.bonk>0)c.translate(-3,0);xtShield();c.restore()}
 c.fillStyle=SK;c.beginPath();c.arc(hx2,hy2,5.5,0,TAU);c.fill();
 if(axeFront)drawAxe();
 c.restore();
 if(dropped){c.save();c.translate(40,44);c.rotate(1.45);xtShield();c.restore()}
 if(stun)stunStars(0,-62,t);
 c.restore()}
function xtShield(){c.fillStyle=lgrad(-10,-24,10,24,[[0,'#3a2418'],[.5,'#241610'],[1,'#120c08']]);c.beginPath();c.moveTo(-9,-26);c.quadraticCurveTo(4,-30,12,-22);c.lineTo(14,20);c.quadraticCurveTo(4,30,-9,24);c.quadraticCurveTo(-13,0,-9,-26);c.fill();
 c.strokeStyle='#b3392b';c.lineWidth=2.4;c.stroke();c.fillStyle=GOLD;for(let i=0;i<5;i++){c.beginPath();c.arc(-7,-18+i*9.5,1.5,0,TAU);c.arc(11,-16+i*8.5,1.5,0,TAU);c.fill()}
 c.fillStyle='#b3392b';c.beginPath();c.arc(2,0,8,0,TAU);c.fill();c.strokeStyle=GOLD;c.lineWidth=1.3;huiWen(1,-1,.8)}
function qiAxe(L,s,fr){c.save();c.scale(s,s);c.lineCap='round';c.strokeStyle='#3a2414';c.lineWidth=4;c.beginPath();c.moveTo(0,12);c.lineTo(0,-L);c.stroke();c.strokeStyle='#b3392b';c.lineWidth=4.6;c.beginPath();c.moveTo(0,-L+20);c.lineTo(0,-L+26);c.stroke();
 c.fillStyle=fr?GOLD:lgrad(0,-L-18,30,-L+26,[[0,'#e2d09a'],[.5,'#a3864c'],[1,'#5c4626']]);c.beginPath();c.moveTo(1,-L-2);c.lineTo(12,-L-8);c.quadraticCurveTo(20,-L-14,25,-L-22);c.quadraticCurveTo(36,-L+2,25,-L+28);c.quadraticCurveTo(19,-L+20,12,-L+18);c.lineTo(1,-L+14);c.closePath();c.fill();
 c.strokeStyle='rgba(28,25,21,.9)';c.lineWidth=1.2;c.stroke();c.strokeStyle='rgba(255,248,225,.85)';c.lineWidth=1.6;c.beginPath();c.moveTo(25,-L-20);c.quadraticCurveTo(34,-L+2,25,-L+26);c.stroke();
 c.strokeStyle='rgba(28,25,21,.75)';c.lineWidth=1;c.beginPath();c.arc(13,-L+4,4.5,0,TAU);c.stroke();huiWen(12,-L+3,.7);
 c.strokeStyle='#b3392b';c.lineWidth=1.4;for(let i=0;i<3;i++){c.beginPath();c.moveTo(-1,-L+16);c.quadraticCurveTo(-6-i*2,-L+24,-4-i*3,-L+34+i*2);c.stroke()}c.restore()}
/* ================= 新画像：妖物骨架（四足 / 猿 / 鸟 / 蛇 / 鱼 / 龟 / 虫 / 人形）+ 人物 + 契兽 + 灵物 + 掉落物 =================
   和上面的首领画像同一套笔触：墨色从背到腹由浓转淡，只点一点朱砂、金、石青；眼睛小而发光。
   所有画法都以 (0,0) 为身体中心、朝右。 */
function ell(x, y, rx, ry, col, rot = 0) { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill() }
function dot(x, y, r, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill() }
function poly(pts, col) { c.fillStyle = col; c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); c.fill() }
function mWing(x, y, fl, al, col, sc = 1, tip) { c.save(); c.translate(x, y); c.scale(sc, sc); c.globalAlpha *= al; const a = -2.15 + fl * .6; for (let j = 0; j < 5; j++) { const aa = a + j * .2, L = 14 - j * 2; brushP(qPts(0, 0, Math.cos(aa) * L * .5 - 1.5, Math.sin(aa) * L * .5, Math.cos(aa) * L, Math.sin(aa) * L, 7), W_PLUME(4.4), tip ? lgrad(0, 0, Math.cos(aa) * L, Math.sin(aa) * L, [[0, col], [1, tip]]) : col) } c.restore() }

/* —— 四足 —— */
function qHead(p, t) {
  const D = p.hd || p.d || INK, k = p.head || 'cat', A = p.a || RED, hot = p.hot;
  if (p.mane) for (let i = 0; i < 7; i++) { const a = -2.6 + i * .42; tuft(-2 + Math.cos(a) * 3, Math.sin(a) * 3.5, a, 4.5 + (i % 2) * 2, 2.6, p.mane, .15) }
  if (k === 'horse' || k === 'deer' || k === 'goat') { c.fillStyle = D; c.beginPath(); c.moveTo(-4, -3.6); c.quadraticCurveTo(3, -6.2, 8.6, -.5); c.quadraticCurveTo(9.4, 2.6, 6.4, 3.6); c.quadraticCurveTo(0, 5, -4.5, 2.6); c.fill(); tuft(-1.5, -4, -1.95, 5, 2.4, D, .1); tuft(.6, -4.6, -1.6, 4.4, 2, D, .1); dot(8.2, 1, .6, '#0a0806'); if (k === 'goat') tuft(5.5, 3.6, 1.7, 4.5, 1.8, p.beard || D, .2); mEye(2.6, -1.6, 2, 1.2, -.25, hot) }
  else if (k === 'ox') { c.fillStyle = D; c.beginPath(); c.moveTo(-4.5, -4); c.quadraticCurveTo(2, -6.5, 7, -2.5); c.quadraticCurveTo(9.5, 1, 7.5, 4.2); c.quadraticCurveTo(1, 6, -4.5, 3); c.fill(); ell(7.2, 2.4, 2.6, 2, p.muz || '#5a4a3c'); dot(7.6, 1.8, .5, '#0a0806'); dot(8.2, 3, .5, '#0a0806'); tuft(-2.4, -3.4, -2.6, 4.4, 2.6, p.earc || D, .1); mEye(2.6, -1.6, 2.2, 1.3, -.15, hot) }
  else if (k === 'pig') { ell(1.5, 0, 6, 5, D); ell(7, 1.4, 2.4, 2.2, p.muz || '#6a4a40'); dot(6.6, 1, .5, '#0a0806'); dot(7.8, 1.8, .5, '#0a0806'); poly([-2.5, -4, -4.5, -8.5, .5, -5], p.earc || D); c.fillStyle = '#efe6d3'; c.beginPath(); c.moveTo(4.6, 3); c.quadraticCurveTo(6.5, 1.5, 6.6, -1.6); c.quadraticCurveTo(5.4, 1, 3.6, 2.2); c.fill(); mEye(2.2, -1.6, 2, 1.2, -.1, hot) }
  else if (k === 'fox' || k === 'dog' || k === 'rat') { c.fillStyle = D; c.beginPath(); c.moveTo(-4.4, -3.4); c.quadraticCurveTo(1, -6, 5, -2.4); c.lineTo(k === 'rat' ? 9 : 10, 1.2); c.quadraticCurveTo(4, 5, -4, 3.6); c.fill(); if (p.muz) poly([5, -1.4, 10, 1.2, 5.4, 3], p.muz); dot(9.6, 1, .7, '#0a0806'); const ec = p.earc || D; if (k === 'rat') { dot(-1.6, -4.6, 2.6, ec); dot(1.6, -5, 2.2, ec) } else { poly([-3.6, -3.4, -3.4, -10, .2, -4.8], ec); poly([-.4, -4.4, 1.6, -10, 3.4, -4], ec) } mEye(2.4, -1.4, 2, 1.25, -.2, hot); if (p.fang) fangs([6, 7.8], 2.4, 1.8) }
  else { ell(1.4, 0, 5.6, 4.9, D); poly([-2.8, -3.4, -3, -8.4, .8, -4.6], p.earc || D); poly([.6, -4.4, 2.6, -8.6, 4.6, -3.4], p.earc || D); ell(5.4, 1.6, 2.2, 1.7, p.muz || '#3a2e26'); dot(6.8, .8, .6, '#0a0806'); mEye(2.6, -1.2, 2.2, 1.35, -.2, hot); if (p.fang) fangs([4.8, 6.4], 2.6, 2) }
  const hc = p.hornc || '#cdbb92', hn = p.horn || 0;
  if (hn === 1) stroke2(2, -4.6, 4, -9.5, 8.5, -11.5, 2.6, .3, hc);
  if (hn >= 2) { stroke2(-1, -4.6, -4, -9.5, -1.5, -13, 2.6, .3, hc); stroke2(1.6, -4.8, 2.5, -10, 6.5, -12, 2.6, .3, hc) }
  if (hn >= 4) { stroke2(-2.4, -4, -7.5, -6.5, -8.5, -11, 2.2, .3, hc); stroke2(3.4, -4.2, 7, -7.5, 10.5, -8.5, 2.2, .3, hc) }
  if (hn === -2) { stroke2(-1.5, -4, -5.5, -5.5, -7.5, -9.5, 3, .4, hc); stroke2(2.5, -4.4, 6, -6.5, 9.5, -9.5, 3, .4, hc) }
  if (p.antler) for (const s of [-1, 1]) { const bx = .5 + s * 1.6; stroke2(bx, -4.6, bx + s * 2, -9, bx + s * 4.5, -12.5, 1.8, .5, hc); stroke2(bx + s * 1.6, -8.4, bx + s * 4, -8.6, bx + s * 5.5, -10, 1.3, .4, hc) }
}
function mQuad(p, t) {
  const D = p.d || INK, M = p.m || '#3b322a', L = p.L || 11, H = p.H || 6, lg = p.lg || 8, run = p.still ? 0 : Math.sin(t * 10), sw = run * 3.4, lw = p.lw || 3.2; c.lineCap = 'round'; c.save(); c.translate(0, -Math.abs(run) * .8);
  const tx = -L + 1.5, ty = -H * .35, tc = p.tc || D, tn = p.tn || 1;
  if (p.tail === 'bushy') for (let i = 0; i < tn; i++) { const a = Math.PI + .55 - (i - (tn - 1) / 2) * .26 + Math.sin(t * 4 + i) * .08, l = p.tl || L * 1.25; brushP(qPts(tx, ty, tx + Math.cos(a) * l * .55, ty + Math.sin(a) * l * .55 - 3, tx + Math.cos(a - .5) * l, ty + Math.sin(a - .5) * l, 8), W_PLUME(p.tw || 5.5), p.ttip ? lgrad(tx, ty, tx - l, ty - l * .6, [[0, tc], [.75, tc], [1, p.ttip]]) : tc) }
  else if (p.tail === 'whip') { brushP(cPts(tx, ty, tx - 7, ty + 2, tx - 11, ty - 7 + sw * .5, tx - 8, ty - 13, 10), W_TAPER(2.6, .9), tc); if (p.ttip) for (let k = 0; k < 4; k++) tuft(tx - 8, ty - 13, -1.9 - k * .35, 4.5, 2, p.ttip) }
  else if (p.tail === 'snake') { brushP(cPts(tx, ty, tx - 8, ty - 9, tx - 13, ty + 3 + sw, tx - 17, ty - 6, 12), W_TAPER(3, 1.4), tc); dot(tx - 17.5, ty - 6.5, 1.6, tc) }
  else if (p.tail === 'horse') for (let k = 0; k < 4; k++) brushP(qPts(tx, ty, tx - 6 - k, ty + 3 + sw * .4, tx - 5 - k * 1.5, ty + 11 - k, 8), W_PLUME(2.6), tc);
  else tuft(tx, ty, 2.7, 4.5, 3, tc);
  const leg = (x, s, far) => { stroke2(x, H * .5, x + s * .5, H + lg * .45, x + s, H + lg, lw, lw * .55, far ? M : D); if (p.hoof) dot(x + s, H + lg, lw * .5, p.hoof) };
  leg(-L * .55, -sw, 1); leg(L * .52, sw, 1);
  c.fillStyle = lgrad(0, -H, 0, H, [[0, D], [1, M]]); c.beginPath(); c.moveTo(-L, -1); c.bezierCurveTo(-L, -H * 1.15, -L * .3, -H * 1.02, 0, -H); c.bezierCurveTo(L * .5, -H * 1.2, L, -H * .9, L, 0); c.bezierCurveTo(L, H * .9, L * .3, H, 0, H * .95); c.bezierCurveTo(-L * .5, H * 1.02, -L, H * .8, -L, -1); c.fill();
  if (p.belly) { c.fillStyle = p.belly; c.beginPath(); c.moveTo(-L * .7, H * .5); c.quadraticCurveTo(0, H * 1.1, L * .8, H * .4); c.quadraticCurveTo(0, H * .7, -L * .7, H * .5); c.fill() }
  if (p.stripe) for (let i = 0; i < 5; i++) { const x = -L * .78 + i * L * .37; brushP(qPts(x, -H * .98, x + 1.6, -H * .2, x - .4, H * .45, 6), W_LEAF(2, .9), p.stripe) }
  if (p.spot) for (let i = 0; i < 7; i++) dot(-L * .7 + (i * 7 % 11) / 11 * L * 1.4, -H * .5 + (i * 5 % 7) / 7 * H * .9, 1.1, p.spot);
  if (p.quill) for (let i = 0; i < 10; i++) { const u = i / 9, x = -L * .85 + u * L * 1.6; tuft(x, -H * .9, -2 + u * .55 + Math.sin(t * 6 + i) * .05, 5.5 + ((i * 5) % 3) * 2.2, 1.7, p.quill, .08); if (p.qtip) { const a = -2 + u * .55, l = 5.5 + ((i * 5) % 3) * 2.2; dot(x + Math.cos(a) * l, -H * .9 + Math.sin(a) * l, .8, p.qtip) } }
  if (p.fin) for (let i = 0; i < 4; i++) { const x = -L * .5 + i * L * .33; poly([x - 2, -H * .9, x + .5, -H * 1.9 - (i % 2), x + 2.6, -H * .9], p.fin) }
  leg(-L * .72, sw, 0); leg(L * .68, -sw, 0);
  if (p.wing) { const fl = Math.sin(t * 9); mWing(-1, -H * .8, fl, 1, p.wing, p.wsc || .95, p.wtip) }
  c.translate(L * .88, -H * .55 - (p.neck || 0)); if (p.hs) c.scale(p.hs, p.hs); qHead(p, t); c.restore();
}
/* —— 猿 —— */
function mApe(p, t) {
  const D = p.d || INK, M = p.m || '#3b322a', run = Math.sin(t * 9), sw = run * 3; c.lineCap = 'round'; c.save(); c.translate(0, -Math.abs(run) * .7);
  stroke2(-4, 4, -5 - sw * .4, 9, -4 - sw, 13, 3.8, 2.2, M); stroke2(-2, -6, -8, 0 - run, -8 - sw * .6, 9, 3, 2, M);
  c.fillStyle = lgrad(0, -11, 0, 8, [[0, D], [1, M]]); c.beginPath(); c.moveTo(-8, 5); c.bezierCurveTo(-11.5, -6, -4, -13.5, 3, -11.5); c.bezierCurveTo(9.5, -9.5, 9, 0, 6, 6); c.bezierCurveTo(2, 9.5, -5, 9.5, -8, 5); c.fill();
  if (p.pat) for (let i = 0; i < 5; i++) brushP(qPts(-6 + i * 2.6, -8 + (i % 2) * 2, -5 + i * 2.6, -3, -6.4 + i * 2.6, 2, 5), W_LEAF(1.4), p.pat);
  stroke2(3, 5, 4 + sw * .4, 9, 3 + sw, 13, 3.8, 2.2, D); if (p.foot) { dot(3 + sw, 13.4, 2, p.foot); dot(-4 - sw, 13.4, 2, p.foot) }
  stroke2(5, -5, 11, 1 + run, 9.5 + sw * .6, 10.5, 3.4, 2.4, D); dot(9.5 + sw * .6, 11, 1.9, D);
  ell(7, -10.5, 5.2, 4.8, p.hd || D); ell(8.8, -9.6, 3.1, 3, p.face || '#7a5e48'); const ec = p.earc || D; dot(3.2, -12.4, 2.3, ec); if (p.ear4) { dot(4.6, -15, 2, ec); dot(7.6, -15.6, 1.8, ec) } else dot(6, -15, 1.6, ec);
  mEye(8, -10.8, 1.9, 1.1, -.1, p.hot); mEye(10.6, -10.6, 1.5, 1, .1, p.hot); c.fillStyle = '#5a1410'; c.beginPath(); c.moveTo(7.4, -8); c.quadraticCurveTo(9.4, -6.4 + (p.grin ? 1.4 : 0), 11.4, -8); c.quadraticCurveTo(9.4, -7.4, 7.4, -8); c.fill(); if (p.fang) fangs([8.4, 10.4], -7.9, 1.6);
  c.restore();
}
/* —— 鸟 —— */
function mBird(p, t) {
  const D = p.d || INK, M = p.m || '#3b322a', fl = Math.sin(t * (p.fs || 14)), tn = p.tn || 3, tl = p.tl || 11; c.lineCap = 'round'; c.save(); c.translate(0, p.fly === 0 ? 0 : fl * -1.2);
  for (let i = 0; i < tn; i++) { const a = Math.PI + (i - (tn - 1) / 2) * (p.tsp || .22) + fl * .04 + (p.ta || 0); brushP(qPts(-5, 1, -5 + Math.cos(a) * tl * .55, 1 + Math.sin(a) * tl * .55 + 2, -5 + Math.cos(a) * tl, 1 + Math.sin(a) * tl + 1, 7), W_PLUME(p.tw || 3.6), p.tcs ? p.tcs[i % p.tcs.length] : (p.tc || D)) }
  mWing(-1, -2, fl, .65, p.wc2 || M, p.wsc || 1);
  if (p.fly === 0) for (let k = 0; k < (p.legs || 2); k++) { const x = -1 + k * 3 - (p.legs === 1 ? -1.5 : 0); stroke2(x, 4.5, x + .5, 8, x + 1, 11, 1.4, 1, p.lc || '#8a5a2c'); c.strokeStyle = p.lc || '#8a5a2c'; c.lineWidth = .8; c.beginPath(); c.moveTo(x - 1, 11.4); c.lineTo(x + 3, 11.4); c.stroke() }
  c.fillStyle = lgrad(0, -6, 0, 6, [[0, D], [1, M]]); c.beginPath(); c.moveTo(-6, 0); c.bezierCurveTo(-5, -6, 3, -7, 7, -3); c.bezierCurveTo(8, 2, 3, 6, -2, 5); c.bezierCurveTo(-5, 4, -6, 2, -6, 0); c.fill();
  if (p.belly) { c.fillStyle = p.belly; c.beginPath(); c.moveTo(-3, 3.6); c.quadraticCurveTo(2, 6.6, 6.6, 0); c.quadraticCurveTo(2, 3.6, -3, 3.6); c.fill() }
  if (p.pat) for (let i = 0; i < 3; i++) brushP(qPts(-3 + i * 2.6, -3.6, -2 + i * 2.6, -.5, -3.2 + i * 2.6, 2.4, 5), W_LEAF(1.2), p.pat);
  dot(8, -5, p.hr || 3.9, p.hc || D); if (p.hface) ell(9, -4.6, 2.6, 2.6, p.hface);
  if (p.bk !== 0) { c.fillStyle = p.bk || '#d9a514'; c.beginPath(); c.moveTo(11, -6.6); if (p.hook) { c.quadraticCurveTo(16.5, -6.5, 15.5, -2.6); c.lineTo(11, -3.6) } else { c.lineTo(15.5 + (p.bl || 0), -4.6); c.lineTo(11, -3.5) } c.fill() }
  if (p.crest) for (let k = 0; k < 3; k++) tuft(7.4 - k, -8, -1.9 - k * .28, 4 + k * 1.2, 1.7, p.crest, .15);
  if (p.horn) stroke2(8.4, -8.4, 9, -13, 12.5, -15.5, 2.4, .3, p.horn);
  if (p.antler) for (const s of [-1, 1]) { stroke2(8, -8.4, 8 + s * 2, -12, 8 + s * 4, -15, 1.5, .4, p.antler); stroke2(8 + s * 1.5, -11.4, 8 + s * 3.6, -11.2, 8 + s * 4.6, -12.4, 1.1, .3, p.antler) }
  mEye(8.8, -5.6, 1.9, 1.25, 0, p.hot, false);
  mWing(.5, -3, fl, 1, p.wc || D, p.wsc || 1, p.wtip); c.restore();
}
/* —— 蛇 —— */
function mSnake(p, t) {
  const D = p.d || INK, n = 18, L = p.L || 30, amp = p.amp || 3.5, pts = []; for (let i = 0; i <= n; i++) { const u = i / n; pts.push([L / 2 - u * L, Math.sin(t * 8 - u * 7) * amp * (.35 + u * .85) + (p.rise ? -p.rise * Math.pow(1 - u, 3) : 0)]) }
  c.lineCap = 'round'; const W = p.w || 5.5, hx = pts[0][0], hy = pts[0][1];
  if (p.wing) { const fl = Math.sin(t * 12); for (const i of p.wing) mWing(pts[i][0], pts[i][1] - 1, fl, 1, p.wc || '#4a3e34', p.wsc || .6, p.wtip) }
  if (p.legs) for (let i = 3; i < 13; i += 3) { const s = Math.sin(t * 10 + i) * 1.5; stroke2(pts[i][0], pts[i][1] + 1, pts[i][0] + s * .5, pts[i][1] + 4, pts[i][0] + s, pts[i][1] + 6.5, 1.6, .9, D) }
  brushP(pts, u => W * (u < .1 ? .8 + u * 2 : 1 - u * .82), lgrad(L / 2, 0, -L / 2, 0, [[0, D], [1, p.m || '#3b322a']]));
  if (p.pat) for (let i = 2; i < n - 2; i += 2) dot(pts[i][0], pts[i][1] + .6, W * .16 * (1 - i / n * .7), p.pat);
  if (p.mane) for (let i = 1; i < n - 3; i += 1) tuft(pts[i][0], pts[i][1] - W * .32, -1.9 + Math.sin(t * 5 + i) * .1, 3.2 + (i % 3), 1.4, p.mane, .1);
  c.fillStyle = p.hc || D; c.beginPath(); c.moveTo(hx - 3, hy - W * .62); c.quadraticCurveTo(hx + 4.5, hy - W * .85, hx + 7.5, hy - .5); c.quadraticCurveTo(hx + 4, hy + W * .65, hx - 3, hy + W * .55); c.fill();
  if (p.horn) { stroke2(hx + .5, hy - W * .6, hx - 1.5, hy - W * 1.2, hx - 4.5, hy - W * 1.6, 1.8, .3, p.horn); stroke2(hx + 2.5, hy - W * .6, hx + 1.5, hy - W * 1.3, hx - .5, hy - W * 1.9, 1.8, .3, p.horn) }
  if (p.whisker) { c.strokeStyle = p.whisker; c.lineWidth = .8; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(hx + 6, hy); c.quadraticCurveTo(hx + 10, hy + k * 2, hx + 12, hy + k * 5 + Math.sin(t * 4) * 1.5); c.stroke() } }
  mEye(hx + 1.8, hy - W * .25, 2, 1.25, -.1, p.hot); if (!p.notongue) { c.strokeStyle = RED; c.lineWidth = .8; c.beginPath(); c.moveTo(hx + 7, hy); c.lineTo(hx + 10, hy + .5); c.lineTo(hx + 12, hy - 1); c.moveTo(hx + 10, hy + .5); c.lineTo(hx + 12, hy + 2); c.stroke() }
}
/* —— 鱼 —— */
function mFish(p, t) {
  const D = p.d || '#5a1a14', M = p.m || '#c8452d', wv = Math.sin(t * 10), nb = p.bodies || 1; c.lineCap = 'round'; c.save(); c.translate(0, p.hop ? -Math.abs(Math.sin(t * 6.3)) * 5 : wv * .6);
  for (let i = 0; i < nb; i++) { c.save(); c.rotate((i - (nb - 1) / 2) * .2 + (nb > 1 ? Math.sin(t * 7 + i) * .05 : 0)); const bx = nb > 1 ? -2 : 0; brushP(qPts(bx - 8, 0, bx - 12, -2 + wv * 2, bx - 15, -5.5 + wv * 3, 6), W_PLUME(4.2), D); brushP(qPts(bx - 8, 0, bx - 12, 2 + wv * 2, bx - 15, 5.5 + wv * 3, 6), W_PLUME(4.2), D); c.fillStyle = lgrad(0, -5, 0, 5, [[0, D], [1, M]]); c.beginPath(); c.moveTo(bx - 9, 0); c.quadraticCurveTo(bx - 3, -6.4, 4, -4); c.lineTo(4, 4); c.quadraticCurveTo(bx - 3, 6, bx - 9, 0); c.fill(); c.restore() }
  c.fillStyle = lgrad(0, -6, 0, 6, [[0, D], [1, M]]); c.beginPath(); c.moveTo(-2, -5.4); c.quadraticCurveTo(7, -7, 10.5, -.5); c.quadraticCurveTo(7, 6.4, -2, 5.2); c.closePath(); c.fill();
  if (p.scale) { c.strokeStyle = p.scale; c.lineWidth = .7; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(-4 + i * 3.4, 0, 3, -1, 1); c.stroke() } }
  brushP(qPts(0, -5, -1, -9, -5, -9.5, 6), W_PLUME(3.4), p.fin || D);
  if (p.wing) { const fl = Math.sin(t * 13); mWing(0, -3, fl, 1, p.wing, .8, p.wtip) }
  if (p.legs) for (let k = 0; k < 3; k++) { const s = Math.sin(t * 10 + k * 2) * 1.5; stroke2(-4 + k * 4, 4.6, -4 + k * 4 + s * .5, 7, -4 + k * 4 + s, 9, 1.4, .8, D); if (p.pearl) dot(-4 + k * 4 + s, 9.6, 1.2, p.pearl) }
  if (p.face) { ell(7, -.6, 3, 3.4, p.face); } mEye(7, -1.6, 2, 1.3, 0, p.hot, false); c.fillStyle = '#5a1410'; c.beginPath(); c.moveTo(8.4, 2); c.quadraticCurveTo(10, 2.6, 10.4, 1); c.quadraticCurveTo(9.4, 1.4, 8.4, 2); c.fill();
  c.restore();
}
/* —— 龟 —— */
function mTurtle(p, t) {
  const run = Math.sin(t * 6), D = p.d || INK; c.lineCap = 'round';
  for (const [x, ph] of [[-6, 1], [5, -1]]) stroke2(x, 4, x + ph * run * 1.5, 7, x + ph * run * 2.5, 9.5, 4.2, 2.8, D);
  brushP(cPts(-9, 2, -14, 1, -15, -5 + run, -19, -3, 8), W_TAPER(2.8, .7), D);
  c.fillStyle = lgrad(0, -9, 0, 5, [[0, p.sh || '#31443a'], [1, '#141a16']]); c.beginPath(); c.moveTo(-11, 4); c.bezierCurveTo(-11, -9, 11, -9, 11, 4); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(195,154,58,.6)'; c.lineWidth = .8; c.beginPath(); c.moveTo(-6, 3.4); c.lineTo(-3.4, -4.4); c.lineTo(3.4, -4.4); c.lineTo(6, 3.4); c.moveTo(-3.4, -4.4); c.lineTo(-7, -2.6); c.moveTo(3.4, -4.4); c.lineTo(7, -2.6); c.moveTo(-1, -4.4); c.lineTo(-1, 3.6); c.moveTo(2, -4.4); c.lineTo(2, 3.6); c.stroke();
  stroke2(9, 1, 13, -2, 13.5, -6.5, 3.4, 2.6, D); dot(14, -8, 3.1, D); poly([16.4, -9.4, 20, -7.6, 16.4, -6.6], '#d9a514'); mEye(14.6, -8.4, 1.7, 1.1, 0, p.hot, false);
}
/* —— 虫 —— */
function mBug(p, t) {
  const fl = Math.sin(t * 42), D = p.d || INK, A = p.a || '#d9a514'; c.save(); c.translate(0, Math.sin(t * 9) * 1.2);
  c.fillStyle = 'rgba(244,236,214,.6)'; for (const s of [-1, 1]) { c.save(); c.translate(0, -2); c.rotate(-.5 + s * (.45 + fl * .25)); c.beginPath(); c.ellipse(-1, -6, 2.8, 7, 0, 0, TAU); c.fill(); c.restore() }
  ell(-4.5, 1, 5.4, 3.7, A); c.fillStyle = D; for (let i = 0; i < 3; i++) c.fillRect(-8 + i * 2.8, -2.6, 1.3, 7.2); stroke2(-9.5, 1, -11.5, 1.6, -14, 2.4, 1.8, .3, D);
  dot(1.6, 0, 3.5, D); const hs = p.heads || 1; for (let h = 0; h < hs; h++) { const hy = hs > 1 ? (h ? 2.6 : -2.6) : 0; dot(5.8, hy, 2.7, D); mEye(6.6, hy - .4, 1.5, 1, 0, 1, false) } c.strokeStyle = D; c.lineWidth = .7; c.beginPath(); c.moveTo(6, -2.4); c.quadraticCurveTo(8, -6, 10.5, -6.4); c.stroke();
  c.restore();
}
/* —— 人形（凿齿） —— */
function mHuman(p, t) {
  const run = Math.sin(t * 8), sw = run * 3, D = p.d || INK, M = '#4a3a2e'; c.lineCap = 'round'; c.save(); c.translate(0, -Math.abs(run) * .8);
  stroke2(-2.6, 6, -2.6 - sw * .5, 10, -2.6 - sw, 14, 3.6, 2.4, D); stroke2(2.6, 6, 2.6 + sw * .5, 10, 2.6 + sw, 14, 3.6, 2.4, D);
  stroke2(-5, -4, -8, 2, -9, -10, 1.3, 1.3, '#6a4a2c'); poly([-10.4, -10, -9, -15, -7.6, -10], '#b9c0c0');
  c.fillStyle = lgrad(0, -7, 0, 8, [[0, '#5a3a2a'], [1, D]]); c.beginPath(); c.moveTo(-6.4, -6); c.quadraticCurveTo(0, -8.4, 6.4, -6); c.lineTo(5.6, 7.4); c.quadraticCurveTo(0, 9, -5.6, 7.4); c.closePath(); c.fill();
  dot(0, -11.4, 5, '#6a4a3a'); c.fillStyle = D; c.beginPath(); c.arc(0, -12.4, 5.2, Math.PI, TAU); c.fill(); for (let i = 0; i < 5; i++) tuft(-4 + i * 2, -16, -1.57 + (i - 2) * .25, 3.5, 1.6, D);
  mEye(1.6, -11.6, 1.8, 1.1, 0, p.hot); mEye(4, -11.6, 1.3, 1, 0, p.hot); poly([1.4, -9, 2.6, -1.5, 3.8, -9], '#efe6d3');
  ell(6.6, 0, 4.6, 6.6, '#3a2a1c'); c.strokeStyle = GOLD; c.lineWidth = 1; c.beginPath(); c.ellipse(6.6, 0, 3.4, 5.2, 0, 0, TAU); c.stroke(); dot(6.6, 0, 1.2, RED);
  c.restore();
}

/* —— 妖物名录：每只用哪副骨架、换什么零件 —— */
const MART = {
  xingxing: [mApe, { d: '#2a211a', m: '#5a4636', earc: '#efe6d3', face: '#8a6a50' }],
  guanguan: [mBird, { d: '#4a4038', m: '#8a7a66', belly: '#cdbb9a', bk: '#c8452d', fs: 18 }, .78],
  chiru: [mFish, { d: '#7a1f18', m: '#d9603a', face: '#e9d3b4', hop: 1, fin: '#7a1f18', scale: 'rgba(250,220,170,.5)' }],
  lushu: [mQuad, { head: 'horse', hd: '#efe6d3', d: '#2a211a', m: '#6a5038', stripe: 'rgba(10,8,6,.85)', tail: 'horse', tc: '#b3392b', lg: 9, hoof: '#0a0806' }],
  xuangui: [mTurtle, {}],
  lei: [mQuad, { head: 'cat', d: '#3a2a20', m: '#7a5a3c', mane: '#1c1915', tail: 'whip', spot: 'rgba(10,8,6,.7)', L: 10, H: 5, fang: 1 }],
  xianyang: [mQuad, { head: 'goat', d: '#3a3630', m: '#8a8474', horn: 2, tail: 'horse', tc: '#1c1915', beard: '#cdbb9a', L: 10 }],
  feiyi: [mSnake, { d: '#3a4a2a', m: '#6a7a3a', wing: [4, 9], wc: '#5a4a34', legs: 1, L: 26, w: 4.6, pat: 'rgba(217,165,20,.6)' }],
  haozhi: [mQuad, { head: 'pig', d: '#2a2420', m: '#5a4c40', quill: '#efe6d3', qtip: '#0a0806', tail: 'short', lg: 6, L: 10.5, H: 6.5 }],
  tulou: [mQuad, { head: 'goat', d: '#3a2018', m: '#7a3a28', horn: 4, hornc: '#1c1915', hot: 1, tail: 'short', beard: '#1c1915', fang: 1 }],
  min: [mBird, { d: '#1f5a5a', m: '#3f9a98', belly: '#7ac0b0', bk: '#c8452d', fs: 18, tl: 8 }, .78],
  jiao: [mQuad, { head: 'dog', d: '#3a2c1c', m: '#8a6a3a', spot: 'rgba(10,8,6,.8)', horn: -2, tail: 'whip', L: 11.5, H: 6.6, fang: 1, muz: '#5a4630' }],
  menghuai: [mQuad, { head: 'dog', d: '#2a2420', m: '#4a3c34', quill: '#b3392b', tail: 'short', lg: 6, L: 10, H: 6 }],
  ershu: [mQuad, { head: 'rat', d: '#4a4038', m: '#8a7a66', earc: '#8a7a66', tail: 'bushy', tl: 15, tw: 6, tc: '#6a5a4a', lg: 5, L: 8, H: 4.6, hs: .9 }, .8],
  zhujian: [mQuad, { head: 'cat', d: '#3a2c1c', m: '#9a7a3a', spot: 'rgba(10,8,6,.8)', tail: 'whip', ttip: '#1c1915', hot: 1, earc: '#5a4630', fang: 1, L: 11.5 }],
  changshe: [mSnake, { d: '#2a2a22', m: '#5a5a40', mane: '#1c1915', L: 32, w: 5.2, pat: 'rgba(179,57,43,.6)' }],
  youyan: [mApe, { d: '#3a2a3a', m: '#6a4a5a', pat: 'rgba(239,230,211,.7)', face: '#cdbb9a', grin: 1, hot: 1 }],
  nafu: [mQuad, { head: 'ox', d: '#2a2420', m: '#5a4a3c', horn: -2, tail: 'whip', tc: '#efe6d3', ttip: '#efe6d3', L: 12.5, H: 7.4, lw: 4, lg: 7 }],
  heluo: [mFish, { d: '#1f3a4a', m: '#3f7a8a', bodies: 5, fin: '#1f3a4a', scale: 'rgba(200,230,230,.4)' }],
  heluo_s: [mFish, { d: '#1f3a4a', m: '#3f7a8a', fin: '#1f3a4a' }, .62],
  zhubie: [mFish, { d: '#5a3a4a', m: '#b07a8a', legs: 1, pearl: '#f4ecd9', fin: '#5a3a4a', scale: 'rgba(250,230,230,.4)' }],
  zhuru: [mQuad, { head: 'fox', d: '#7a2a18', m: '#c8602d', fin: '#2f6f8f', tail: 'bushy', tc: '#c8602d', ttip: '#efe6d3', muz: '#efe6d3', L: 10, H: 5 }],
  heyu: [mQuad, { head: 'pig', d: '#7a5a18', m: '#d9a514', tail: 'whip', tc: '#b3392b', L: 12, H: 7.4, lw: 4, lg: 6.5, muz: '#e9c3a4', hot: 1 }],
  luoyu: [mFish, { d: '#2a4a5a', m: '#6a9aaa', wing: '#4a6a7a', wtip: '#cfe0e0', fin: '#2a4a5a' }, .8],
  qiuyu: [mQuad, { head: 'rat', d: '#4a4034', m: '#9a8a6a', earc: '#9a8a6a', tail: 'snake', tc: '#3a4a2a', muz: '#d9a514', lg: 6, L: 9.5, H: 6, hot: 1 }],
  zaochi: [mHuman, { hot: 1 }],
  mafu: [mQuad, { head: 'cat', d: '#5a3a14', m: '#c88a2d', stripe: 'rgba(10,8,6,.85)', tail: 'whip', hd: '#cdbb9a', earc: '#c88a2d', fang: 1, muz: '#efe6d3' }],
  mingshe: [mSnake, { d: '#3a3a4a', m: '#6a6a8a', wing: [3, 7], wc: '#4a4a6a', wtip: '#aab0d0', L: 26, w: 4.8, pat: 'rgba(240,230,200,.5)' }],
  fuzhu: [mQuad, { head: 'deer', d: '#9a9488', m: '#efe6d3', hd: '#d8d0c0', horn: 4, hornc: '#8a5a2c', tail: 'short', lg: 9.5, hoof: '#3a2a1c', L: 10.5 }],
  jiaochong: [mBug, { heads: 2 }, .8],
  juru: [mQuad, { head: 'rat', d: '#2a2420', m: '#5a4c40', earc: '#efe6d3', muz: '#efe6d3', tail: 'whip', lg: 5, L: 8.5, H: 5, hot: 1 }, .85],
};
/* 新画的三只凶兽 */
function bGudiao(s, t) { c.save(); c.scale((s.face || 1) * 2.7, 2.7); mBird({ d: '#1c1915', m: '#4a3a2a', horn: '#cdbb92', hook: 1, bk: '#d9a514', hot: 1, crest: '#b3392b', wtip: '#8a6a4a', tl: 13, tn: 5, fs: s.st === 'sw' ? 22 : 9, belly: '#6a5a44', wsc: 1.25 }, t); c.restore() }
function bZhuyan(s, t) { c.save(); c.scale((s.face || 1) * 2.7, 2.7); c.translate(0, -3); mApe({ d: '#2a1c18', m: '#5a3a2c', hd: '#efe6d3', face: '#cdbb9a', earc: '#efe6d3', foot: '#b3392b', hot: 1, fang: 1, grin: 1 }, s.st === 'idle' ? t * .7 : t * 1.4); c.restore() }
function bZhuhuai(s, t) { c.save(); c.scale((s.face || 1) * 2.8, 2.8); c.translate(0, -3); mQuad({ head: 'ox', d: '#1c1915', m: '#4a3a30', horn: 4, hornc: '#cdbb92', earc: '#6a4a40', hot: 1, tail: 'whip', ttip: '#1c1915', L: 13, H: 8, lw: 4.4, lg: 7.5, muz: '#6a5a4c', stripe: 'rgba(179,57,43,.5)' }, s.st === 'idle' ? t * .6 : t * 1.3); c.restore() }

/* —— 人物：小人，高约 30 —— */
const SKIN = '#e9d3b4';
function heroBase(o, t, mv) {
  const run = mv ? Math.sin(t * 14) : 0, bob = mv ? -Math.abs(run) * 1.2 : Math.sin(t * 2.4) * .5, sw = run * 4; c.lineCap = 'round';
  if (!o.noleg) { stroke2(-2.6, 7, -2.6 - sw * .5, 11, -2.6 - sw, 15, 3.3, 2.3, o.leg || INK); stroke2(2.6, 7, 2.6 + sw * .5, 11, 2.6 + sw, 15, 3.3, 2.3, o.leg || INK) }
  c.save(); c.translate(0, bob); if (o.back) o.back(t, run);
  c.fillStyle = lgrad(0, -6, 0, 9, [[0, o.c1], [1, o.c2]]); c.beginPath(); c.moveTo(-5.6, -5); c.quadraticCurveTo(0, -7.4, 5.6, -5); c.lineTo(6.8 + (o.wide || 0), 8); c.quadraticCurveTo(0, 10.4, -6.8 - (o.wide || 0), 8); c.closePath(); c.fill();
  if (o.belt !== 0) { c.fillStyle = o.belt || GOLD; c.fillRect(-6.2, 2.2, 12.4, 1.8) }
  if (o.body) o.body(t, run);
  if (!o.nohead) { dot(0, -11, 5.3, o.skin || SKIN); c.fillStyle = o.hair || INK; c.beginPath(); c.arc(0, -12, 5.5, Math.PI * 1.02, Math.PI * 1.98); c.quadraticCurveTo(3, -12.6, -5.4, -10.4); c.fill(); c.fillStyle = INK; c.fillRect(1.3, -11.4, 1.3, 1.9); c.fillRect(3.7, -11.4, 1.1, 1.9); c.fillStyle = 'rgba(200,90,70,.35)'; c.fillRect(2.6, -8.9, 2.2, .9) }
  if (o.head) o.head(t, run); if (o.arms) o.arms(t, run); c.restore();
}
const HART = {
  houyi(t, mv, st) {
    heroBase({
      c1: '#7a3020', c2: '#3a1810', back() { stroke2(-4, -5, -7, 1, -6, 7, 3.6, 2.6, '#4a3a2a'); for (let i = 0; i < 3; i++) stroke2(-5 - i, -6, -6 - i, -9, -6.6 - i, -11, .9, .9, '#cdbb92') },
      head(t) { c.fillStyle = RED; c.fillRect(-5.5, -13.4, 11, 1.7); const w = Math.sin(t * 6) * 1.5; brushP(qPts(-5, -12.6, -9, -12 + w, -12.5, -9.5 + w, 6), W_TAPER(2, .5), RED); brushP(qPts(-5, -12.6, -8.5, -14 - w, -11.5, -14.5, 6), W_TAPER(1.8, .5), RED); dot(-1, -17, 2.2, INK) },
      arms(t, run) { stroke2(2, -3.6, 6, -3, 9.5, -3.4, 2.6, 2, '#7a3020'); c.strokeStyle = '#8a5a2c'; c.lineWidth = 1.8; c.beginPath(); c.arc(7, -3.4, 8.6, -1.15, 1.15); c.stroke(); c.strokeStyle = 'rgba(244,236,214,.8)'; c.lineWidth = .6; c.beginPath(); c.moveTo(10.5, -11.2); c.lineTo(8.4, -3.4); c.lineTo(10.5, 4.4); c.stroke(); stroke2(-3, -3.6, 2, -1, 7.5, -3.4, 2.4, 1.8, '#7a3020'); c.strokeStyle = '#cdbb92'; c.lineWidth = .9; c.beginPath(); c.moveTo(5, -3.4); c.lineTo(17, -3.4); c.stroke(); poly([17, -4.8, 20, -3.4, 17, -2], '#b9c0c0') },
    }, t, mv);
  },
  xingtian(t, mv, st) {
    const sw = st && st.sw > 0 ? 1 - st.sw / .2 : -1;
    heroBase({
      c1: '#8a5a3c', c2: '#5a3220', nohead: 1, wide: 1, belt: RED, leg: '#3a2418',
      body() { c.fillStyle = '#5a3220'; c.beginPath(); c.ellipse(0, -6.4, 4.6, 1.8, 0, 0, TAU); c.fill(); dot(0, -6.6, 1.4, '#7a1a14'); mEye(-2.6, -2.4, 2.4, 1.6, .2, 1); mEye(2.6, -2.4, 2.4, 1.6, -.2, 1); c.fillStyle = '#3a0c0a'; c.beginPath(); c.moveTo(-3, 5.6); c.quadraticCurveTo(0, 8.4, 3, 5.6); c.quadraticCurveTo(0, 6.4, -3, 5.6); c.fill(); fangs([-1.4, 0, 1.4], 5.9, 1.3) },
      arms(t, run) { stroke2(-5, -4, -9, -1, -9, 3, 3.4, 2.6, '#8a5a3c'); ell(-10, 3, 4.4, 5.6, '#3a1810'); c.strokeStyle = GOLD; c.lineWidth = 1; c.beginPath(); c.ellipse(-10, 3, 3.2, 4.4, 0, 0, TAU); c.stroke(); dot(-10, 3, 1.2, RED); c.save(); c.translate(5, -4); c.rotate(sw >= 0 ? -2.2 + sw * 3.4 : -.9 + Math.sin(t * 3) * .08); stroke2(0, 0, 3, -1, 6, -3, 3.4, 2.6, '#8a5a3c'); c.strokeStyle = '#6a4a2c'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(4, 1); c.lineTo(11, -13); c.stroke(); c.fillStyle = '#b9c0c0'; c.beginPath(); c.moveTo(9, -9); c.quadraticCurveTo(17, -11, 15, -19); c.quadraticCurveTo(12, -16, 11, -13); c.closePath(); c.fill(); c.strokeStyle = GOLD; c.lineWidth = .8; c.beginPath(); c.moveTo(10, -10.5); c.quadraticCurveTo(15, -12, 14, -17); c.stroke(); c.restore() },
    }, t, mv);
  },
  kuafu(t, mv) {
    heroBase({
      c1: '#b07a4c', c2: '#7a4a2c', skin: '#b07a4c', belt: '#3f8f6b', leg: '#7a4a2c', hair: '#2a1a12',
      back(t) { for (let i = 0; i < 6; i++) tuft(-5 + i * 2, -14, -2.4 + i * .3 + Math.sin(t * 5 + i) * .1, 6, 2.6, '#2a1a12', .2) },
      body() { for (let i = 0; i < 6; i++) poly([-6 + i * 2.2, 4, -5 + i * 2.2, 9.6, -3.8 + i * 2.2, 4], i % 2 ? '#3f8f6b' : '#2a6a4a'); c.strokeStyle = 'rgba(179,57,43,.8)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-3, -3); c.lineTo(0, -1); c.lineTo(3, -3); c.stroke() },
      head(t) { for (const s of [-1, 1]) { c.strokeStyle = '#d9a514'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(s * 5, -10.5); c.quadraticCurveTo(s * 7.5, -8 + Math.sin(t * 4 + s) * .8, s * 6, -5.5); c.stroke() } },
      arms(t, run) { stroke2(3, -3.6, 7, -1, 8.5, 2 + run, 3, 2.2, '#b07a4c'); c.strokeStyle = '#6a3a1c'; c.lineWidth = 2; c.beginPath(); c.moveTo(9, -15); c.lineTo(8, 13); c.stroke(); dot(9, -15, 2.2, '#b3392b'); stroke2(-4, -3.6, -7, 0, -7.5, 4 - run, 3, 2.2, '#b07a4c') },
    }, t, mv);
  },
  nvba(t, mv) {
    heroBase({
      c1: '#2f6f6f', c2: '#173a40', belt: '#c8452d', leg: '#173a40', wide: 1.4,
      back(t) { const w = Math.sin(t * 3); brushP(cPts(-3, -13, -9, -8, -8 + w, 2, -11 + w * 2, 9, 12), W_TAPER(6, 1), '#141010'); brushP(cPts(3, -13, 8, -7, 6 - w, 3, 9 - w * 2, 8, 12), W_TAPER(5, 1), '#141010') },
      body() { c.strokeStyle = 'rgba(217,165,20,.7)'; c.lineWidth = .8; c.beginPath(); c.moveTo(-2.4, -5.6); c.lineTo(.6, 2); c.moveTo(3, -5.6); c.lineTo(.6, -.5); c.stroke() },
      head(t) { dot(0, -17.4, 2.4, '#141010'); c.strokeStyle = GOLD; c.lineWidth = 1; c.beginPath(); c.moveTo(-4, -17.4); c.lineTo(4, -17.4); c.stroke(); dot(4.4, -17.4, 1, RED); glow(0, -4, 20, 'rgba(224,117,45,.18)') },
      arms(t) { const w = Math.sin(t * 2.6) * 1.2; stroke2(4, -3.6, 8, -2, 11, -5 + w, 3.4, 4.4, '#2f6f6f'); stroke2(-4, -3.6, -8, -2, -11, -5 - w, 3.4, 4.4, '#2f6f6f'); dot(11.6, -6.4 + w, 1.4, SKIN); dot(-11.6, -6.4 - w, 1.4, SKIN) },
    }, t, mv);
  },
  jingwei(t, mv) {
    heroBase({
      c1: '#efe6d3', c2: '#b8ae98', belt: '#c8452d', leg: '#c8452d', hair: '#1c1915',
      back(t) { const fl = Math.sin(t * (mv ? 16 : 5)); mWing(-2, -4, fl, 1, '#1c1915', .95, '#efe6d3'); c.save(); c.scale(-1, 1); mWing(-2, -4, fl, .8, '#2a2420', .8, '#cdbb9a'); c.restore() },
      body() { for (let i = 0; i < 4; i++) dot(-3.6 + i * 2.4, 6.4, .9, '#1c1915') },
      head() { dot(-2.4, -16, 2, '#1c1915'); dot(2.4, -16, 2, '#1c1915'); poly([-1, -18.4, 0, -22, 1.4, -18.2], '#efe6d3'); c.fillStyle = RED; c.fillRect(-3.4, -15.4, 2, 1); c.fillRect(1.6, -15.4, 2, 1) },
      arms(t, run) { stroke2(4, -3.6, 7, -1, 8, 2 + run, 2.6, 2, '#efe6d3'); dot(8.6, 3 + run, 2.2, '#5a4a3a') },
    }, t, mv);
  },
  shennong(t, mv, st) {
    heroBase({
      c1: '#5a7a3a', c2: '#2a4420', belt: '#8a5a2c', leg: '#3a2a1c', hair: '#efe6d3',
      back() { for (let i = 0; i < 5; i++) brushP(qPts(-5 + i * 2.5, -5, -6.5 + i * 3, 1, -7 + i * 3.4, 6, 6), W_LEAF(3.6), i % 2 ? '#3f6a2a' : '#5a8a3a') },
      head() { stroke2(-3.4, -15, -6, -18, -5, -21, 2.2, .4, '#cdbb92'); stroke2(3.4, -15, 6, -18, 5, -21, 2.2, .4, '#cdbb92'); for (let i = 0; i < 4; i++) tuft(1 + i * .8, -7.4, 1.4 + i * .15, 4 + i, 1.4, '#efe6d3', .1) },
      arms(t, run) { stroke2(-4, -3.6, -7, 0, -7, 4, 2.8, 2.2, '#5a7a3a'); ell(-8, 6, 3.4, 2.6, '#8a5a2c'); dot(-9, 4.4, 1.2, '#4f8f4a'); dot(-7, 4, 1.3, '#c8452d'); stroke2(3, -3.6, 7, -3, 9, -6, 2.8, 2.2, '#5a7a3a'); const w = Math.sin(t * 5) * 2; brushP(cPts(9, -6, 14, -12, 17, -4 + w, 20, -9 + w, 12), W_TAPER(1.6, .4), '#a8402d') },
    }, t, mv);
  },
};

/* —— 契兽：既是图标，也是战场上的召唤物 —— */
function sunDisc(r) { glow(0, 0, r * 1.9, 'rgba(240,160,50,.35)'); c.fillStyle = rgrad(-r * .3, -r * .3, r * .1, r, [[0, '#ffe9a8'], [.6, '#f0a030'], [1, '#c8452d']]); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill() }
function cloudPuff(w, col, col2) { c.fillStyle = col; for (const [x, y, r] of [[-w * .5, 2, w * .3], [-w * .15, -3, w * .36], [w * .25, -1, w * .34], [w * .55, 3, w * .26], [0, 4, w * .4]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill() } if (col2) { c.fillStyle = col2; c.beginPath(); c.ellipse(0, 6, w * .7, w * .16, 0, 0, TAU); c.fill() } }
const WART = {
  fenghuang(t) { mBird({ d: '#8a2a18', m: '#e0752d', belly: '#f0c060', bk: '#d9a514', crest: '#d9a514', tn: 5, tl: 20, tw: 4.6, tsp: .2, ta: .25, tcs: ['#c8452d', '#d9a514', '#3f8f6b', '#2f6f8f', '#c8452d'], wc: '#c8452d', wtip: '#f0c060', wc2: '#8a2a18', fs: 8 }, t) },
  jinwu(t) { sunDisc(11); c.save(); c.scale(.82, .82); mBird({ d: '#141010', m: '#2a1c14', bk: '#d9a514', fly: 0, legs: 3, lc: '#141010', hot: 1, fs: 6, tl: 8 }, t); c.restore() },
  huodou(t) { glow(0, 0, 18, 'rgba(224,117,45,.22)'); mQuad({ head: 'dog', d: '#141010', m: '#3a1c14', mane: '#e0752d', tail: 'bushy', tc: '#c8452d', ttip: '#f0c060', hot: 1, fang: 1, belly: 'rgba(224,117,45,.5)' }, t); for (let i = 0; i < 3; i++) tuft(-6 + i * 5, -6, -1.6 + Math.sin(t * 9 + i) * .3, 5 + (i % 2) * 2, 2.6, i % 2 ? '#f0c060' : '#e0752d', .2) },
  zhulong(t) { glow(8, -4, 16, 'rgba(240,160,50,.3)'); mSnake({ d: '#7a1a14', m: '#c8452d', hc: '#8a2018', horn: '#f0c060', whisker: '#f0c060', mane: '#f0a030', L: 34, w: 7, rise: 7, hot: 1, pat: 'rgba(240,192,96,.7)', notongue: 1 }, t * .5) },
  leishen(t) { mSnake({ d: '#1f3a6a', m: '#4a6fc0', hc: SKIN, mane: '#1c1915', L: 30, w: 7.5, rise: 6, pat: 'rgba(200,220,255,.6)', notongue: 1, amp: 2.5 }, t * .5); ell(-2, 1, 5.4, 5.4, '#8a5a2c'); ell(-2, 1, 3.8, 3.8, '#e9d3b4'); c.strokeStyle = RED; c.lineWidth = 1; c.beginPath(); c.arc(-2, 1, 4.6, 0, TAU); c.stroke() },
  yingzhao(t) { mQuad({ head: 'horse', d: '#1f3a6a', m: '#6a8fd0', hd: '#cdbb9a', stripe: 'rgba(10,10,30,.75)', tail: 'horse', tc: '#1c1915', wing: '#3a5a9a', wtip: '#cfe0ff', lg: 9, hoof: '#141010', mane: '#1c1915' }, t) },
  yinglong(t) { mSnake({ d: '#7a5a14', m: '#d9a514', hc: '#8a6a18', horn: '#efe6d3', whisker: '#efe6d3', mane: '#c8452d', wing: [4], wc: '#8a6a18', wtip: '#f4ecd9', wsc: 1, L: 34, w: 6.5, rise: 5, hot: 1, pat: 'rgba(255,240,200,.6)', notongue: 1, legs: 1 }, t * .6) },
  jimeng(t) { cloudPuff(22, '#3a4660', '#1f2a40'); c.save(); c.translate(-2, -5); c.scale(1.5, 1.5); c.fillStyle = '#1f3a6a'; c.beginPath(); c.moveTo(-4, -3); c.quadraticCurveTo(3, -5, 7, 0); c.quadraticCurveTo(3, 3.6, -4, 3); c.fill(); stroke2(-1, -3, -3, -7, -6, -8, 1.6, .3, '#efe6d3'); stroke2(1.5, -3.4, .5, -7, -1.5, -9, 1.6, .3, '#efe6d3'); mEye(2, -.6, 1.8, 1.1, 0, 0); c.restore(); c.strokeStyle = '#cfe0ff'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(4, 7); c.lineTo(1, 12); c.lineTo(5, 12); c.lineTo(2, 17); c.stroke() },
  qinyuan(t) { c.save(); c.scale(1.5, 1.5); mBug({ a: '#d9a514' }, t); c.restore() },
  bashe(t) { mSnake({ d: '#17301c', m: '#3f8f4a', L: 36, w: 8, rise: 6, hot: 1, pat: 'rgba(217,165,20,.6)', amp: 4.4 }, t * .7) },
  zhen(t) { mBird({ d: '#2a1a3a', m: '#5a3a6a', belly: '#3f8f4a', bk: '#c8452d', bl: 2, crest: '#3f8f4a', wtip: '#3f8f4a', tl: 12, hot: 1, fs: 12 }, t) },
  qizhong(t) { glow(0, 0, 17, 'rgba(79,143,74,.3)'); mBird({ d: '#3a3a24', m: '#7a7a44', belly: '#9aa05a', bk: '#8a5a2c', hook: 1, fly: 0, legs: 1, lc: '#5a4a2c', hr: 4.6, hface: '#cdbb9a', tn: 1, tl: 7, tc: '#c08a7a', fs: 5 }, t) },
  feilian(t) { mBird({ d: '#2a4a4a', m: '#6aaaa8', belly: '#cfe8e0', bk: '#efe6d3', antler: '#efe6d3', wtip: '#cfe8e0', tl: 14, tn: 4, tc: '#3f9a98', fs: 12 }, t) },
  luan(t) { mBird({ d: '#1f4a6a', m: '#3f9a98', belly: '#d9a514', bk: '#c8452d', crest: '#c8452d', tn: 5, tl: 17, tw: 4, tcs: ['#3f9a98', '#d9a514', '#c8452d', '#2f6f8f', '#efe6d3'], wc: '#2f6f8f', wtip: '#7ad0c0', fs: 10 }, t) },
  dafeng(t) { c.save(); c.scale(1.25, 1.25); mBird({ d: '#141a1c', m: '#3a4a50', bk: '#d9a514', hook: 1, hot: 1, wsc: 1.5, wtip: '#8aa0a8', wc2: '#2a3438', tl: 12, tn: 5, fs: 7, crest: '#3f9a98' }, t); c.restore() },
  yuqiang(t) { for (let i = 0; i < 5; i++) { const y = 10 - i * 5.5, w = 4 + i * 3.2, o = Math.sin(t * 6 + i * 1.3) * 3; brushP(qPts(-w + o, y, o, y - 3, w + o, y, 8), W_LEAF(3.2 + i * .5), i % 2 ? 'rgba(63,154,152,.9)' : 'rgba(180,220,214,.9)') } c.save(); c.translate(0, -18); c.scale(.7, .7); mBird({ d: '#1c2a3a', m: '#3a5a6a', hc: SKIN, bk: 0, crest: '#1c1915', wtip: '#8ac0c0', fs: 9 }, t); c.restore() },
};
/* 灵物图标 */
function orbIcon(col, glyph) { glow(0, 0, 15, col + '55'); c.fillStyle = rgrad(-3, -3, 1, 10, [[0, '#fff6dc'], [.5, col], [1, '#1c1915']]); c.beginPath(); c.arc(0, 0, 9, 0, TAU); c.fill(); c.strokeStyle = GOLD; c.lineWidth = 1; c.beginPath(); c.arc(0, 0, 10.6, 0, TAU); c.stroke() }
const RART = {
  huojing() { orbIcon('#c8452d'); for (let i = 0; i < 3; i++) tuft(-3 + i * 3, 2, -1.57 + (i - 1) * .3, 7, 3, '#f0c060', .2) },
  leizhu() { orbIcon('#4a6fc0'); c.strokeStyle = '#eaf2ff'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(2, -6); c.lineTo(-2, 0); c.lineTo(2, 0); c.lineTo(-2, 6); c.stroke() },
  zhangyu() { orbIcon('#4f8f4a'); dot(-2, 1, 2, '#cfe8b0'); dot(2.6, -2, 1.3, '#cfe8b0'); dot(1, 4, 1, '#cfe8b0') },
  fengling() { glow(0, 0, 14, 'rgba(63,154,152,.3)'); brushP(cPts(-8, 9, -4, 0, 2, -6, 9, -10, 12), W_LEAF(8), lgrad(-8, 9, 9, -10, [[0, '#1f4a4a'], [.6, '#3f9a98'], [1, '#cfe8e0']])); c.strokeStyle = '#efe6d3'; c.lineWidth = .8; c.beginPath(); c.moveTo(-8, 9); c.quadraticCurveTo(0, -2, 9, -10); c.stroke() },
  yugao() { ell(0, 4, 10, 4.6, '#3a2a1c'); ell(0, 2.6, 9, 3.6, '#f4ecd9'); ell(0, 2.2, 6.4, 2.2, '#fffaf0'); c.fillStyle = '#5a3a24'; c.beginPath(); c.moveTo(-10, 4); c.quadraticCurveTo(0, 14, 10, 4); c.quadraticCurveTo(0, 9, -10, 4); c.fill(); glow(0, 0, 12, 'rgba(255,250,230,.35)') },
  pincao() { for (let i = 0; i < 5; i++) brushP(qPts(0, 10, (i - 2) * 3, 0, (i - 2) * 5.5, -9 + Math.abs(i - 2) * 2, 8), W_LEAF(3), i % 2 ? '#3f6a2a' : '#5a8a3a'); dot(0, -9, 2, '#d9a514') },
  zhuyu() { for (let i = 0; i < 5; i++) brushP(qPts(0, 10, (i - 2) * 2, 2, (i - 2) * 5, -6, 8), W_LEAF(2), '#3f6a2a'); for (const [x, y] of [[-5, -8], [0, -10], [5, -8]]) { dot(x, y, 2.4, '#2f6f8f'); dot(x, y, 1, '#cfe0ff') } },
  migu() { stroke2(0, 11, -1, 2, 0, -4, 3.4, 2, '#141010'); stroke2(0, 0, -5, -4, -8, -7, 2, .8, '#141010'); stroke2(0, -2, 5, -6, 8, -8, 2, .8, '#141010'); for (const [x, y] of [[-8, -8], [8, -9], [0, -8], [-4, -2], [5, -3]]) { glow(x, y, 6, 'rgba(255,230,150,.6)'); dot(x, y, 1.6, '#fff0b0') } },
  jinyu() { c.fillStyle = rgrad(-3, -3, 1, 11, [[0, '#eaf6ea'], [.6, '#7ab08a'], [1, '#2a5a3a']]); c.beginPath(); c.arc(0, 0, 10, 0, TAU); c.arc(0, 0, 3.4, 0, TAU, true); c.fill(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = .8; c.beginPath(); c.arc(0, 0, 7, -2.6, -.6); c.stroke() },
  shatang() { stroke2(-9, 6, -2, 2, 8, -6, 2.2, .8, '#3a2a1c'); for (const [x, y, r] of [[-3, 5, 3.6], [3, 1, 3.2], [7, -2, 2.6]]) { dot(x, y, r, '#c8452d'); dot(x - 1, y - 1, r * .3, '#f0a080') } brushP(qPts(-2, 1, -5, -5, -2, -9, 6), W_LEAF(3.4), '#d9a514') },
  jianmu() { stroke2(0, 11, 0, 0, 0, -7, 4, 2.4, '#3a2a1c'); for (let i = 0; i < 7; i++) { const a = -Math.PI + i * Math.PI / 6; dot(Math.cos(a) * 7, -6 + Math.sin(a) * 5, 3.6, i % 2 ? '#2a5a3a' : '#3f8f6b') } dot(0, -8, 4.4, '#3f8f6b') },
  ditaiqi() { for (const [x, y, col] of [[-6, 3, '#c8452d'], [0, -3, '#d9a514'], [6, 3, '#2f6f8f'], [-2, 6, '#3f8f6b'], [3, 0, '#efe6d3']]) { ell(x, y + 1, 4.4, 3, 'rgba(0,0,0,.3)'); ell(x, y, 4.4, 3.2, col); ell(x - 1, y - 1, 1.6, .9, 'rgba(255,255,255,.5)') } },
};
/* 掉落物 */
const PART = {
  chest(t) { glow(0, 0, 20, 'rgba(217,165,20,.35)'); c.fillStyle = '#6a1a14'; c.fillRect(-10, -3, 20, 11); c.fillStyle = lgrad(0, -9, 0, -2, [[0, '#c8452d'], [1, '#8a2018']]); c.beginPath(); c.moveTo(-11, -2); c.quadraticCurveTo(0, -13, 11, -2); c.closePath(); c.fill(); c.fillStyle = GOLD; c.fillRect(-11, -3.4, 22, 2); c.fillRect(-2, -5, 4, 6); c.strokeStyle = GOLD; c.lineWidth = 1; c.strokeRect(-9.5, -.5, 19, 8) },
  heal() { glow(0, 0, 13, 'rgba(240,140,140,.4)'); c.fillStyle = rgrad(-2, -1, 1, 9, [[0, '#ffd0c0'], [1, '#e0607a']]); c.beginPath(); c.moveTo(0, 8); c.bezierCurveTo(-11, 2, -6, -8, 0, -4); c.bezierCurveTo(6, -8, 11, 2, 0, 8); c.fill(); brushP(qPts(0, -4, 4, -8, 8, -7, 5), W_LEAF(3.4), '#3f8f4a') },
  vac(t) { glow(0, 0, 14, 'rgba(47,111,143,.45)'); dot(0, 0, 7, '#2f6f8f'); c.strokeStyle = '#cfe8ff'; c.lineWidth = 1.2; c.beginPath(); for (let a = 0; a < 9; a += .3) { const r = a * .7; c.lineTo(Math.cos(a) * r, Math.sin(a) * r) } c.stroke() },
  nuke() { glow(0, 0, 14, 'rgba(217,165,20,.45)'); c.fillStyle = '#e8c860'; c.fillRect(-5, -9, 10, 18); c.strokeStyle = RED; c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, -7); c.lineTo(0, 7); c.moveTo(-3, -4); c.lineTo(3, -4); c.moveTo(-3, 0); c.quadraticCurveTo(0, 3, 3, 0); c.moveTo(-3, 4); c.lineTo(3, 4); c.stroke() },
};

/* ================= 第二版新增的画像：六个新人物、十二只新契兽、灵物图标 ================= */
function shade(hex, k = .6) { const n = parseInt(hex.slice(1), 16); return 'rgb(' + ((n >> 16) * k | 0) + ',' + (((n >> 8) & 255) * k | 0) + ',' + ((n & 255) * k | 0) + ')' }

Object.assign(HART, {
  // 大禹：斗笠蓑衣，手执耒耜
  dayu(t, mv) {
    heroBase({
      c1: '#4a6a8a', c2: '#243a54', belt: '#8a5a2c', leg: '#2a2218', hair: '#1c1915',
      back() { for (let i = 0; i < 6; i++) brushP(qPts(-6 + i * 2.4, -5, -7 + i * 2.8, 1, -7.5 + i * 3, 7, 6), W_LEAF(3), i % 2 ? '#8a7a4a' : '#a8965a') },
      head() { poly([-9.5, -13.4, 0, -20.5, 9.5, -13.4], '#b89a5a'); c.strokeStyle = '#6a5428'; c.lineWidth = .7; c.beginPath(); c.moveTo(-9.5, -13.4); c.lineTo(9.5, -13.4); c.moveTo(-5, -16.6); c.lineTo(5, -16.6); c.stroke() },
      arms(t, run) { stroke2(3, -3.6, 7, -1, 8.6, 2 + run, 3, 2.2, '#4a6a8a'); c.strokeStyle = '#6a4a2c'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(9.5, -14); c.lineTo(8.2, 12); c.stroke(); poly([6.4, 10, 10.2, 10, 9.6, 16.5, 7, 16.5], '#b9c0c0'); stroke2(-4, -3.6, -7, 0, -7.5, 4 - run, 3, 2.2, '#4a6a8a') },
    }, t, mv);
  },
  // 嫦娥：素衣披帛，怀抱玉兔
  change(t, mv) {
    heroBase({
      c1: '#f4f6fa', c2: '#b4c8e0', belt: '#c8452d', leg: '#b4c8e0', wide: 1.6, hair: '#141018',
      back(t) { glow(0, -8, 22, 'rgba(240,244,255,.22)'); const w = Math.sin(t * 3) * 2; brushP(cPts(-5, -4, -12, -10 + w, -15, 0 - w, -11, 10 + w, 12), W_TAPER(3.4, .8), 'rgba(140,190,225,.9)'); brushP(cPts(5, -4, 12, -11 - w, 16, -1 + w, 12, 9 - w, 12), W_TAPER(3.4, .8), 'rgba(140,190,225,.9)') },
      head() { dot(-2.4, -17.6, 2.6, '#141018'); dot(2.6, -17.8, 2.6, '#141018'); c.strokeStyle = GOLD; c.lineWidth = .9; c.beginPath(); c.moveTo(-5, -15.6); c.lineTo(5.4, -15.8); c.stroke(); dot(0, -15.8, 1.1, '#c8452d') },
      arms(t) { const w = Math.sin(t * 2.4); stroke2(4, -3.6, 8, -2, 10, 1 + w, 3.2, 4, '#f4f6fa'); stroke2(-4, -3.6, -8, -2, -10, 1 - w, 3.2, 4, '#f4f6fa'); ell(10.6, 3.4 + w, 2.8, 2.1, '#ffffff'); stroke2(10.2, 2 + w, 10, 0 + w, 9.6, -1.6 + w, 1.1, .6, '#ffffff'); stroke2(11.4, 2 + w, 11.8, 0 + w, 12, -1.4 + w, 1.1, .6, '#ffffff'); dot(11.8, 3 + w, .45, '#c8452d') },
    }, t, mv);
  },
  // 黄帝：冕旒黄袍，轩辕剑
  huangdi(t, mv) {
    heroBase({
      c1: '#e0b030', c2: '#8a6a18', belt: RED, leg: '#3a2a1c', wide: 1.2,
      back() { c.fillStyle = '#7a1a14'; c.beginPath(); c.moveTo(-5, -5); c.quadraticCurveTo(-12, 2, -10, 11); c.lineTo(-3, 8); c.closePath(); c.fill() },
      body() { c.strokeStyle = 'rgba(122,26,20,.85)'; c.lineWidth = .9; c.beginPath(); c.moveTo(-3, -4.6); c.lineTo(0, 1.6); c.lineTo(3, -4.6); c.stroke(); dot(0, 6, 1.2, '#7a1a14') },
      head() { c.fillStyle = '#141010'; c.fillRect(-7.4, -17.6, 14.8, 1.6); c.fillRect(-3, -17, 6, 3); c.strokeStyle = GOLD; c.lineWidth = .6; for (const x of [-6.4, -4.4, 4.4, 6.4]) { c.beginPath(); c.moveTo(x, -16); c.lineTo(x, -12.6); c.stroke(); dot(x, -12.4, .6, '#c8452d') } },
      arms(t, run) { stroke2(-4, -3.6, -7, 0, -7.5, 4 - run, 3, 2.2, '#e0b030'); stroke2(3, -3.6, 7, -3, 9.5, -5, 3, 2.2, '#e0b030'); glow(13, -12, 7, 'rgba(240,210,120,.35)'); c.strokeStyle = '#eef2f2'; c.lineWidth = 1.7; c.beginPath(); c.moveTo(9.5, -4); c.lineTo(15.5, -17); c.stroke(); c.strokeStyle = GOLD; c.lineWidth = 2.2; c.beginPath(); c.moveTo(7.6, -6); c.lineTo(11.6, -4); c.stroke() },
    }, t, mv);
  },
  // 西王母：蓬发戴胜，豹尾虎齿
  xiwangmu(t, mv) {
    heroBase({
      c1: '#9a2a3a', c2: '#3a1018', belt: GOLD, leg: '#3a1018', wide: 1.3, hair: '#f0ece0',
      back(t) { const w = Math.sin(t * 4) * 2; brushP(cPts(-4, 6, -11, 8, -15, 0 + w, -12, -8 + w, 12), W_TAPER(3.2, 1.6), '#d9a514'); for (const [x, y] of [[-8, 7.4], [-12.4, 4], [-13.6, -1 + w * .5], [-12.6, -6 + w]]) dot(x, y, .9, '#141010'); for (let i = 0; i < 7; i++) tuft(-5 + i * 1.7, -13, -2.6 + i * .34 + Math.sin(t * 5 + i) * .08, 6.5, 2.6, '#f0ece0', .2) },
      head() { c.fillStyle = GOLD; c.fillRect(-4.4, -17.2, 8.8, 1.3); poly([-4.6, -17.8, -6.8, -16.6, -4.6, -15.4], '#3f9a98'); poly([4.6, -17.8, 6.8, -16.6, 4.6, -15.4], '#3f9a98'); dot(0, -16.6, 1.2, '#3f9a98'); fangs([2, 3.6], -8.6, 1.4) },
      arms(t) { const w = Math.sin(t * 2.6) * 1.2; stroke2(4, -3.6, 8, -2.4, 10.6, -5 + w, 3.2, 3.6, '#9a2a3a'); stroke2(-4, -3.6, -7.6, -1, -8.6, 3, 3.2, 3.6, '#9a2a3a'); for (let k = 0; k < 3; k++) stroke2(10.6, -5.6 + w, 12 + k * .6, -7.4 + w + k * 1.3, 13.4 + k * .4, -8.2 + w + k * 1.9, .9, .3, '#efe6d3') },
    }, t, mv);
  },
  // 女娲：人身蛇尾，手托五色石
  nvwa(t, mv) {
    heroBase({
      c1: '#4f9a78', c2: '#1f4a3a', belt: '#d9a514', noleg: 1, wide: .6, hair: '#141018',
      back(t) { const w = Math.sin(t * (mv ? 12 : 4)) * 2.4; brushP(cPts(0, 6, 6, 14 + w * .3, -8, 14 - w * .4, -14, 8 + w, 14), W_TAPER(6.6, 1.2), lgrad(0, 6, -13, 9, [[0, '#2a6a4a'], [1, '#12301f']])); for (let i = 0; i < 5; i++) dot(-1 - i * 2.4, 13 - (i > 2 ? (i - 2) * 1.4 : 0), .8, 'rgba(217,165,20,.75)'); brushP(cPts(-3, -13, -9, -8, -8, 0, -10, 6, 10), W_TAPER(4.6, 1), '#141018') },
      head() { c.strokeStyle = GOLD; c.lineWidth = .9; c.beginPath(); c.arc(0, -12, 5.8, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); dot(0, -17.6, 1.3, '#c8452d') },
      arms(t) { const w = Math.sin(t * 2.4) * 1.2; stroke2(-4, -3.6, -7.6, -1, -8.6, 3, 2.8, 2.2, '#4f9a78'); stroke2(4, -3.6, 8, -5, 9.6, -9 + w, 2.8, 2.2, '#4f9a78'); glow(10, -12 + w, 8, 'rgba(255,240,200,.4)'); for (const [dx, dy, col] of [[0, 0, '#c8452d'], [-1.8, -1.4, '#d9a514'], [1.8, -1.2, '#3f8f6b'], [-.8, -3, '#2f6f8f'], [1.2, -3, '#f4ecd9']]) dot(10 + dx, -11 + dy + w, 1.3, col) },
    }, t, mv);
  },
  // 蓐收：白毛虎耳，执钺
  rushou(t, mv) {
    heroBase({
      c1: '#f4f0e4', c2: '#b8ae98', belt: GOLD, leg: '#8a7a5a', hair: '#f4f0e4', skin: '#efdcc0',
      back(t) { const w = Math.sin(t * 3); brushP(cPts(-3, -13, -8, -9, -8 + w, -2, -10 + w, 4, 10), W_TAPER(4.4, 1), '#e8e2d0') },
      body() { c.strokeStyle = 'rgba(195,154,58,.9)'; c.lineWidth = .8; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-4 + i * 4, 4.6); c.lineTo(-4 + i * 4, 8.4); c.stroke() } },
      head() { poly([-5, -14.6, -5.6, -18.8, -2, -16.2], '#e8e2d0'); poly([5, -14.6, 5.6, -18.8, 2, -16.2], '#e8e2d0'); c.strokeStyle = '#141010'; c.lineWidth = .6; c.beginPath(); c.moveTo(-1.4, -15.9); c.lineTo(1.4, -15.9); c.moveTo(-1, -14.7); c.lineTo(1, -14.7); c.stroke() },
      arms(t, run) { stroke2(-4, -3.6, -7, 0, -7.5, 4 - run, 3, 2.2, '#f4f0e4'); stroke2(3, -3.6, 7, -2, 9, 1, 3, 2.2, '#f4f0e4'); c.strokeStyle = '#6a4a2c'; c.lineWidth = 1.7; c.beginPath(); c.moveTo(9.6, -15); c.lineTo(8.6, 12); c.stroke(); c.fillStyle = '#e8c860'; c.beginPath(); c.moveTo(9.4, -14); c.quadraticCurveTo(17.5, -15.5, 16.4, -7.6); c.quadraticCurveTo(12.6, -9.4, 9.2, -8.4); c.closePath(); c.fill(); c.strokeStyle = '#8a6a18'; c.lineWidth = .7; c.beginPath(); c.moveTo(10.4, -12.6); c.quadraticCurveTo(15, -13, 15, -9); c.stroke() },
    }, t, mv);
  },
});

Object.assign(WART, {
  // —— 冰 ——
  bingyi(t) { glow(8, -4, 15, 'rgba(160,210,240,.35)'); mSnake({ d: '#3a6a8a', m: '#bfe0ee', hc: '#4a7a9a', horn: '#f4faff', whisker: '#f4faff', mane: '#eaf6ff', L: 34, w: 6.5, rise: 7, pat: 'rgba(255,255,255,.75)', notongue: 1 }, t * .5) },
  xuanniao(t) { mBird({ d: '#10141c', m: '#2a3a50', belly: '#dfeaf2', bk: '#8ac4e0', tn: 2, tl: 16, tsp: .5, tw: 3, wtip: '#8ac4e0', wc2: '#1a2434', fs: 13 }, t) },
  tianwu(t) { mQuad({ d: '#2f5a7a', m: '#d9c060', stripe: 'rgba(16,24,40,.75)', tail: 'bushy', tn: 4, tc: '#3f7a9a', ttip: '#eaf6ff', tw: 3.6, fang: 1, hot: 1, belly: 'rgba(240,230,170,.6)', earc: '#2f5a7a' }, t); for (const [x, y] of [[4.6, -9.6], [7.6, -11.6]]) { dot(x, y, 2.4, '#2f5a7a'); dot(x + .9, y - .3, .6, '#ffd24a') } },
  xuanming(t) { cloudPuff(21, '#dfeaf2', '#9ab8cc'); c.strokeStyle = '#f4fbff'; c.lineWidth = 1; for (const [x, y, r] of [[-8, 11, 3.4], [2, 14, 4.2], [10, 10, 3]]) for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3 + .3; c.beginPath(); c.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.stroke() } mEye(-4, -4, 2.8, 1.6, 0, 0); mEye(4, -4, 2.8, 1.6, 0, 0) },
  // —— 土 ——
  zheng(t) { mQuad({ d: '#8a2a18', m: '#c8452d', spot: '#141010', tail: 'bushy', tn: 5, tc: '#c8452d', ttip: '#f0c060', tw: 3, horn: 1, hornc: '#efe6d3', fang: 1, hot: 1, earc: '#8a2a18' }, t) },
  luwu(t) { mQuad({ d: '#b8742a', m: '#e8b860', stripe: 'rgba(20,16,12,.8)', tail: 'bushy', tn: 9, tc: '#c8862a', ttip: '#f4ecd9', tw: 2.6, tl: 15, fang: 1, hot: 1, earc: '#b8742a', L: 12, H: 6.6 }, t) },
  kaiming(t) { mQuad({ d: '#e8e0cc', m: '#b8a888', stripe: 'rgba(40,30,20,.6)', tail: 'whip', tc: '#b8a888', ttip: '#d9a514', fang: 1, hot: 1, earc: '#e8e0cc', L: 12, H: 6.6, mane: '#d9a514' }, t); for (const [x, y, r] of [[3.4, -10.6, 2.5], [6.6, -12.4, 2.5], [10, -12.2, 2.3]]) { dot(x, y, r, '#e8e0cc'); dot(x + .9, y - .2, .6, '#c8452d') } },
  xuanwu(t) { mTurtle({ sh: '#2a4a44', hot: 1 }, t); brushP(cPts(-10, -2, -4, -13, 6, -12, 10, -3, 12), W_TAPER(2.6, 1.4), '#1c2a24'); dot(10.6, -2.4, 1.8, '#1c2a24'); dot(11.2, -2.8, .5, '#ffd24a') },
  // —— 异兽 ——
  dangkang(t) { mQuad({ head: 'pig', d: '#4a5a3a', m: '#8a9a5a', muz: '#b08a6a', earc: '#4a5a3a', tail: 'whip', tc: '#4a5a3a', quill: '#2a3420', L: 11, H: 7, lg: 6, lw: 3.6, belly: 'rgba(217,165,20,.45)' }, t) },
  chenghuang(t) { mQuad({ head: 'fox', d: '#c8922a', m: '#f0d080', muz: '#f4ecd9', earc: '#c8922a', tail: 'bushy', tc: '#d9a514', ttip: '#f4ecd9', fin: '#efe6d3', lg: 9, L: 11 }, t) },
  zouwu(t) { mQuad({ d: '#e8e0cc', m: '#c8b890', stripe: 'rgba(20,16,12,.8)', tail: 'bushy', tn: 1, tl: 26, tw: 4.4, tc: '#c8452d', ttip: '#3f8f6b', fang: 1, earc: '#e8e0cc', L: 12, H: 6, lg: 9, belly: 'rgba(63,154,152,.45)', spot: '#d9a514' }, t) },
  baize(t) { glow(0, 0, 18, 'rgba(255,250,235,.3)'); mQuad({ head: 'goat', d: '#f8f4ea', m: '#d8d0bc', hd: '#f8f4ea', beard: '#e8e0cc', horn: 2, hornc: '#d9a514', mane: '#e8e0cc', tail: 'bushy', tc: '#f8f4ea', ttip: '#d9a514', lg: 8.5, hoof: '#8a6a18' }, t); mEye(-3, -1, 2.2, 1.3, 0, 1); mEye(2.6, -2.4, 1.8, 1.1, 0, 1) },
});

/* 灵物图标：十二种形状，各自上色 */
const IART = {
  grass(col) { for (let i = 0; i < 5; i++) brushP(qPts(0, 10, (i - 2) * 3, 0, (i - 2) * 5.5, -9 + Math.abs(i - 2) * 2, 8), W_LEAF(3), i % 2 ? col : shade(col)); dot(0, -9, 1.8, '#f4ecd9') },
  fruit(col) { stroke2(-8, 7, -2, 2, 6, -7, 2, .8, '#3a2a1c'); for (const [x, y, r] of [[-3, 4, 4.6], [4, 0, 3.8]]) { dot(x, y, r, col); dot(x - 1.2, y - 1.2, r * .3, 'rgba(255,255,255,.6)') } brushP(qPts(0, -2, -4, -7, -1, -10, 6), W_LEAF(3.4), '#3f8f4a') },
  stone(col) { poly([-8, 3, -5, -6, 2, -8, 8, -3, 7, 5, -2, 8], col); poly([-5, -6, 2, -8, 0, -1, -6, 1], 'rgba(255,255,255,.28)'); c.strokeStyle = 'rgba(20,16,12,.55)'; c.lineWidth = .8; c.beginPath(); c.moveTo(-8, 3); c.lineTo(-5, -6); c.lineTo(2, -8); c.lineTo(8, -3); c.lineTo(7, 5); c.lineTo(-2, 8); c.closePath(); c.stroke() },
  orb(col) { orbIcon(col) },
  shell(col) { c.fillStyle = lgrad(0, -8, 0, 6, [[0, col], [1, '#141a16']]); c.beginPath(); c.moveTo(-10, 5); c.bezierCurveTo(-10, -9, 10, -9, 10, 5); c.closePath(); c.fill(); c.strokeStyle = 'rgba(244,236,214,.6)'; c.lineWidth = .8; c.beginPath(); c.moveTo(-5, 4.4); c.lineTo(-3, -4); c.lineTo(3, -4); c.lineTo(5, 4.4); c.moveTo(-3, -4); c.lineTo(-6.6, -2); c.moveTo(3, -4); c.lineTo(6.6, -2); c.moveTo(0, -4); c.lineTo(0, 4.6); c.stroke() },
  feather(col) { brushP(cPts(-8, 9, -4, 0, 2, -6, 9, -10, 12), W_LEAF(8), lgrad(-8, 9, 9, -10, [[0, '#2a2420'], [.5, col], [1, '#fff8e8']])); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = .8; c.beginPath(); c.moveTo(-8, 9); c.quadraticCurveTo(0, -2, 9, -10); c.stroke() },
  tree(col) { stroke2(0, 11, 0, 0, 0, -6, 3.6, 2.2, '#3a2a1c'); stroke2(0, -1, -5, -4, -7, -7, 1.8, .8, '#3a2a1c'); stroke2(0, -3, 5, -6, 7, -8, 1.8, .8, '#3a2a1c'); for (let i = 0; i < 7; i++) { const a = -Math.PI + i * Math.PI / 6; dot(Math.cos(a) * 7, -7 + Math.sin(a) * 4.6, 3.2, i % 2 ? col : shade(col)) } },
  hide(col) { c.fillStyle = col; c.beginPath(); c.moveTo(-9, -7); c.quadraticCurveTo(-4, -4, 0, -8); c.quadraticCurveTo(4, -4, 9, -7); c.quadraticCurveTo(6, 0, 10, 7); c.quadraticCurveTo(4, 5, 0, 9); c.quadraticCurveTo(-4, 5, -10, 7); c.quadraticCurveTo(-6, 0, -9, -7); c.fill(); c.strokeStyle = 'rgba(20,16,12,.5)'; c.lineWidth = .7; c.stroke(); for (const [x, y] of [[-3, -2], [3, 0], [-1, 4], [4, -4]]) dot(x, y, 1.1, 'rgba(20,16,12,.45)') },
  fang(col) { c.fillStyle = lgrad(0, -10, 0, 10, [[0, col], [1, '#8a7a5a']]); c.beginPath(); c.moveTo(-5, -9); c.quadraticCurveTo(6, -8, 5, 0); c.quadraticCurveTo(4, 7, -3, 10); c.quadraticCurveTo(1, 2, -5, -9); c.fill(); c.strokeStyle = 'rgba(20,16,12,.5)'; c.lineWidth = .7; c.stroke() },
  jade(col) { c.fillStyle = rgrad(-3, -3, 1, 11, [[0, '#ffffff'], [.6, col], [1, shade(col)]]); c.beginPath(); c.arc(0, 0, 10, 0, TAU); c.arc(0, 0, 3.4, 0, TAU, true); c.fill(); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = .8; c.beginPath(); c.arc(0, 0, 7, -2.6, -.6); c.stroke() },
  drum(col) { ell(0, 5, 9, 3.4, '#3a1810'); c.fillStyle = col; c.fillRect(-9, -4, 18, 9); ell(0, -4, 9, 3.4, '#e8d8b0'); c.strokeStyle = GOLD; c.lineWidth = .8; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-8 + i * 4, -2); c.lineTo(-6 + i * 4, 6); c.stroke() } stroke2(4, -10, 7, -7, 9, -4, 1.4, 1, '#6a4a2c'); dot(4, -10, 1.6, '#c8452d') },
  bird(col) { c.save(); c.scale(.95, .95); c.translate(-3, 2); mBird({ d: col, m: shade(col), belly: '#efe6d3', bk: '#c8452d', tl: 10, fs: 10 }, .3); c.restore() },
};
/* 十六项属性的小图标（集市、升级用） */
const SART = {
  mhp() { c.fillStyle = '#c8452d'; c.beginPath(); c.moveTo(0, 8); c.bezierCurveTo(-12, 1, -6, -9, 0, -3); c.bezierCurveTo(6, -9, 12, 1, 0, 8); c.fill() },
  regen() { IART.grass('#4f8f4a') },
  leech() { IART.fang('#e0607a') },
  dmg() { poly([-2, -10, 3, -10, 1, -2, 6, -2, -3, 10, -1, 1, -6, 1], '#c8452d') },
  wu() { c.strokeStyle = '#3a2a1c'; c.lineWidth = 2; c.beginPath(); c.moveTo(-7, 8); c.lineTo(5, -6); c.stroke(); c.fillStyle = '#b9c0c0'; c.beginPath(); c.moveTo(2, -3); c.quadraticCurveTo(11, -3, 9, -11); c.quadraticCurveTo(5, -9, 2, -3); c.fill() },
  she() { c.strokeStyle = '#8a5a2c'; c.lineWidth = 1.8; c.beginPath(); c.arc(-3, 0, 9, -1.2, 1.2); c.stroke(); c.strokeStyle = '#3a2a1c'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-6, 0); c.lineTo(8, 0); c.stroke(); poly([7, -2.6, 11, 0, 7, 2.6], '#b9c0c0') },
  fa() { glow(0, 0, 11, 'rgba(74,111,192,.4)'); dot(0, 0, 6, '#4a6fc0'); c.strokeStyle = '#eaf2ff'; c.lineWidth = 1.2; c.beginPath(); c.arc(0, 0, 8.6, 0, TAU); c.stroke(); dot(-1.6, -1.6, 1.6, '#eaf2ff') },
  yu() { c.fillStyle = '#d9a514'; c.beginPath(); c.moveTo(-6, 5); c.quadraticCurveTo(-7, -7, 0, -8); c.quadraticCurveTo(7, -7, 6, 5); c.closePath(); c.fill(); dot(0, 7, 2, '#8a6a18'); c.strokeStyle = '#8a6a18'; c.lineWidth = 1; c.beginPath(); c.moveTo(-7, 5); c.lineTo(7, 5); c.stroke() },
  aspd() { for (let i = 0; i < 3; i++) poly([-9 + i * 5, -6, -3 + i * 5, 0, -9 + i * 5, 6, -6 + i * 5, 0], i === 2 ? '#3f9a98' : 'rgba(63,154,152,.55)') },
  crit() { for (let i = 0; i < 8; i++) { const a = i * TAU / 8; poly([Math.cos(a - .2) * 3, Math.sin(a - .2) * 3, Math.cos(a) * (i % 2 ? 7 : 10.5), Math.sin(a) * (i % 2 ? 7 : 10.5), Math.cos(a + .2) * 3, Math.sin(a + .2) * 3], '#d9a514') } dot(0, 0, 3.4, '#ffe9a8') },
  range() { c.strokeStyle = '#3f8f6b'; c.lineWidth = 1.4; for (const r of [4, 7.5, 11]) { c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke() } dot(0, 0, 1.6, '#3f8f6b') },
  armor() { c.fillStyle = '#5a6a7a'; c.beginPath(); c.moveTo(0, -10); c.lineTo(8, -6); c.quadraticCurveTo(8, 5, 0, 10); c.quadraticCurveTo(-8, 5, -8, -6); c.closePath(); c.fill(); c.strokeStyle = '#cdd6de'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, -7); c.lineTo(0, 7); c.stroke() },
  dodge() { IART.feather('#3f9a98') },
  spd() { c.fillStyle = '#8a5a2c'; c.beginPath(); c.moveTo(-8, 6); c.lineTo(-6, -6); c.lineTo(-1, -6); c.lineTo(0, 0); c.quadraticCurveTo(8, 1, 9, 6); c.closePath(); c.fill(); c.strokeStyle = '#3a2a1c'; c.lineWidth = 1; c.beginPath(); c.moveTo(-9, 7.4); c.lineTo(10, 7.4); c.stroke() },
  luck() { for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + .78; ell(Math.cos(a) * 4.6, Math.sin(a) * 4.6, 4.4, 3.4, '#3f8f4a', a) } stroke2(0, 0, 3, 6, 5, 10, 1.4, .8, '#2a5a2a') },
  harvest() { poly([0, -9, 6, 0, 0, 9, -6, 0], '#2f8f8a'); poly([0, -9, 6, 0, 0, 0], '#bff0e6') },
};

/* 十二件本命兵器的小图标 */
const SGART = {
  houyi() { c.strokeStyle = '#8a5a2c'; c.lineWidth = 2.2; c.lineCap = 'round'; c.beginPath(); c.arc(-4, 0, 10, -1.15, 1.15); c.stroke(); c.strokeStyle = 'rgba(60,40,30,.8)'; c.lineWidth = .7; c.beginPath(); c.moveTo(.2, -9.2); c.lineTo(-3, 0); c.lineTo(.2, 9.2); c.stroke(); c.strokeStyle = '#3a2a1c'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(-6, 0); c.lineTo(9, 0); c.stroke(); poly([8, -2.6, 12.5, 0, 8, 2.6], '#b3392b') },
  xingtian() { ell(-4, 3, 6, 7.4, '#3a1810'); c.strokeStyle = GOLD; c.lineWidth = 1; c.beginPath(); c.ellipse(-4, 3, 4.4, 5.8, 0, 0, TAU); c.stroke(); dot(-4, 3, 1.5, RED); c.strokeStyle = '#6a4a2c'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(1, 10); c.lineTo(7, -8); c.stroke(); c.fillStyle = '#b9c0c0'; c.beginPath(); c.moveTo(4.4, -5); c.quadraticCurveTo(14, -7, 12, -13.5); c.quadraticCurveTo(7.4, -11.5, 5.6, -8.4); c.closePath(); c.fill() },
  kuafu() { c.save(); c.translate(2, -4); sunDisc(5.6); c.restore(); for (const [x, y] of [[-6, 6], [3, 9]]) { ell(x, y, 2.8, 4, '#7a2a18', .3); for (let k = 0; k < 3; k++) dot(x - 2.4 + k * 2.2, y - 5.2, .9, '#7a2a18') } },
  shennong() { brushP(cPts(-9, 8, -2, -9, 6, 6, 11, -8, 14), W_TAPER(2.6, .6), '#a8402d'); stroke2(-9, 8, -10, 10, -11, 12, 3.2, 2.6, '#6a4a2c'); for (const [x, y] of [[1, -3], [8, 1]]) brushP(qPts(x, y, x + 2, y - 4, x + 5, y - 5, 5), W_LEAF(2.8), '#4f8f4a') },
  nvba() { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; tuft(Math.cos(a) * 7.6, Math.sin(a) * 7.6, a, 5, 2.4, '#e0752d', .2) } sunDisc(6.4) },
  jingwei() { c.save(); c.translate(-3, -3); c.scale(.6, .6); mBird({ d: '#1c1915', m: '#3a2e26', bk: '#efe6d3', belly: '#efe6d3', crest: '#efe6d3', fs: 14 }, .2); c.restore(); poly([2, 8, 4, 4.4, 8, 4, 10.4, 8, 7, 11.4, 3, 11], '#5a4a3a'); poly([4, 4.4, 8, 4, 6, 7.4], '#8a7a66') },
  dayu() { c.strokeStyle = '#6a4a2c'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(-8, -10); c.lineTo(1, 5); c.stroke(); poly([-2, 4, 4, 2, 6, 10, 1, 11.4], '#b9c0c0'); for (let k = 0; k < 2; k++) brushP(qPts(-1 + k * 4, -6 + k * 5, 6 + k * 3, -10 + k * 5, 12, -3 + k * 5, 6), W_LEAF(2.8), k ? 'rgba(60,120,170,.85)' : '#8ac4e0') },
  change() { glow(0, 0, 13, 'rgba(210,230,255,.6)'); c.fillStyle = '#eef4fb'; c.beginPath(); c.arc(0, 0, 9.4, .7, 5.6); c.arc(4.4, 0, 7.6, 5.05, 1.24, true); c.closePath(); c.fill(); c.strokeStyle = '#9ab8d8'; c.lineWidth = .8; c.stroke(); dot(8, -7, 1, '#ffffff'); dot(9.5, 5, .7, '#ffffff') },
  huangdi() { glow(3, -5, 8, 'rgba(240,210,120,.35)'); c.save(); c.rotate(.75); poly([-1.9, 6, -1.5, -10, 0, -13.4, 1.5, -10, 1.9, 6], '#dfe6e6'); poly([-1.9, 6, -1.5, -10, 0, -13.4, 0, 6], '#ffffff'); c.fillStyle = GOLD; c.fillRect(-5, 6, 10, 2.2); c.fillStyle = '#7a1a14'; c.fillRect(-1.4, 8.2, 2.8, 5); c.restore() },
  xiwangmu() { for (let k = 0; k < 3; k++) brushP(qPts(-9 + k * 5.4, -9, -5 + k * 5.4, 0, -6 + k * 5.4, 9.5, 7), W_LEAF(3.4), k === 1 ? '#c8452d' : '#7a1a14') },
  nvwa() { [[0, -6.4], [-6.2, -1.4], [6.2, -1.4], [-3.8, 6], [3.8, 6]].forEach(([x, y], i) => { dot(x, y, 3.7, STONE5[i]); c.strokeStyle = 'rgba(20,16,12,.45)'; c.lineWidth = .6; c.beginPath(); c.arc(x, y, 3.7, 0, TAU); c.stroke(); dot(x - 1, y - 1, 1.1, 'rgba(255,255,255,.5)') }) },
  rushou() { c.strokeStyle = '#6a4a2c'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(-6, 11); c.lineTo(2, -10); c.stroke(); c.fillStyle = '#e8c860'; c.beginPath(); c.moveTo(0, -8.4); c.quadraticCurveTo(13.4, -12.4, 12, 2.4); c.quadraticCurveTo(6, -3, 1.6, -3); c.closePath(); c.fill(); c.strokeStyle = '#8a6a18'; c.lineWidth = .9; c.stroke() },
};

/* ================= 2.3 的画像：五座新山的妖物和凶兽，炼狱的尸毒染色 ================= */
/* —— 几副新骨架 —— */
// 多首的鸟：先画一只鸟，再在脖子上多长几个头（鵸䳜三首、鯈鱼四首、鸓两首）
function mMulti(p, t) {
  mBird(p, t); const D = p.hc || p.d || INK, fl = p.fly === 0 ? 0 : Math.sin(t * (p.fs || 14)) * -1.2, hs = p.heads || [[4.5, -10.5], [11.5, -1]];
  c.save(); c.translate(0, fl);
  for (const [x, y] of hs) { stroke2(5, -3, (5 + x) / 2, (y - 3) / 2 - 1, x, y, 2.6, 2, p.d || INK); dot(x, y, 3.1, D); c.fillStyle = p.bk || '#d9a514'; c.beginPath(); c.moveTo(x + 2.4, y - 1.3); c.lineTo(x + 6.2, y + .2); c.lineTo(x + 2.4, y + 1.4); c.fill(); mEye(x + .7, y - .6, 1.6, 1.1, 0, p.hot, false) }
  c.restore();
}
// 前后都有头（并封）
function mTwin(p, t) {
  mQuad(p, t); const L = p.L || 11, H = p.H || 6, run = p.still ? 0 : Math.sin(t * 10);
  c.save(); c.translate(0, -Math.abs(run) * .8); c.scale(-1, 1); c.translate(L * .88, -H * .55); qHead(p, t); c.restore();
}
// 蟹
function mCrab(p, t) {
  const D = p.d || '#5a1a14', M = p.m || '#b3392b', w = Math.sin(t * 9), op = .25 + Math.abs(Math.sin(t * 3)) * .5; c.lineCap = 'round';
  for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const x = s * (5 + k * 2.4), ph = Math.sin(t * 9 + k * 1.6 + (s > 0 ? 1.5 : 0)) * 1.8; stroke2(x, 2, x + s * (5 + k), -1 + ph, x + s * (8 + k * 1.6), 8 + ph * .5, 2.2, 1, D) }
  for (const s of [-1, 1]) { c.save(); c.translate(s * 11, -6 + w * .6); c.scale(s, 1); stroke2(-4, 5, -1, 1, 2, -1, 3, 2.6, D); c.rotate(-.5); ell(6, -2, 6.4, 4.2, M); c.fillStyle = D; c.beginPath(); c.moveTo(8, -4.6); c.lineTo(15.5, -5 - op * 3.5); c.lineTo(11, -1.6); c.fill(); c.beginPath(); c.moveTo(8, .6); c.lineTo(15, 1.6 + op * 2.5); c.lineTo(10, -1.4); c.fill(); c.restore() }
  c.fillStyle = lgrad(0, -7, 0, 7, [[0, M], [1, D]]); c.beginPath(); c.moveTo(-12, 0); c.bezierCurveTo(-12, -9, 12, -9, 12, 0); c.bezierCurveTo(10, 7.5, -10, 7.5, -12, 0); c.fill();
  c.strokeStyle = 'rgba(250,220,180,.45)'; c.lineWidth = .8; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(-5 + i * 5, -1, 3.4, 3.6, 5.8); c.stroke() }
  for (const s of [-1, 1]) { stroke2(s * 3, -6, s * 3.4, -9, s * 3.8, -11, 1.2, 1, D); dot(s * 3.8, -11.6, 1.7, '#f4ecd9'); dot(s * 3.8, -11.6, .9, p.hot ? RED : '#0a0806') }
}

/* —— 妖物：每只用哪副骨架、换什么零件 —— */
Object.assign(MART, {
  // 昆仑
  tiangou: [mQuad, { head: 'cat', d: '#3a2c20', m: '#8a6a44', hd: '#f4ecd9', earc: '#f4ecd9', tail: 'whip', L: 10, H: 5, spot: 'rgba(10,8,6,.6)', fang: 1 }],
  shengyu: [mBird, { d: '#8a1f18', m: '#d9483a', belly: '#e9a07a', bk: '#d9a514', tl: 13, tn: 4, tc: '#b3392b', fs: 18, crest: '#d9a514' }, .8],
  huan: [mQuad, { head: 'cat', d: '#4a3a2c', m: '#9a7a5a', tail: 'bushy', tn: 3, tl: 12, tw: 4, tc: '#4a3a2c', ttip: '#efe6d3', L: 9.5, H: 5, hot: 1, muz: '#efe6d3' }],
  jufu: [mApe, { d: '#3a2a1c', m: '#7a5a3a', pat: 'rgba(239,230,211,.75)', face: '#b08a66', earc: '#3a2a1c', foot: '#3a2a1c' }],
  qitu: [mMulti, { d: '#16141a', m: '#3a3644', bk: '#d9a514', tl: 12, tn: 6, tsp: .16, tc: '#16141a', wtip: '#5a5670', fs: 16, hot: 1 }, .85],
  aoye: [mQuad, { head: 'ox', d: '#b8b0a0', m: '#f4ecd9', hd: '#e8e0d0', horn: 4, hornc: '#3a2a1c', quill: '#efe6d3', tail: 'whip', tc: '#8a8474', L: 12.5, H: 7.4, lw: 4, lg: 6.5, muz: '#8a6a5c', hot: 1 }],
  // 大泽
  huashe: [mQuad, { head: 'dog', d: '#3a3a2a', m: '#7a7a4a', wing: '#4a4a34', wtip: '#aab090', tail: 'snake', tc: '#3a4a2a', L: 10.5, H: 5.4, fang: 1, muz: '#5a5a3a' }],
  jiegou: [mBird, { d: '#3a4a3a', m: '#7a8a6a', belly: '#b0b890', bk: '#d9a514', bl: 2, tl: 13, tn: 1, tw: 1.5, tc: '#5a4a40', fs: 18 }, .78],
  geyu: [mFish, { d: '#8a5a14', m: '#d9a53a', legs: 1, fin: '#8a5a14', scale: 'rgba(250,230,170,.5)', hop: 1 }],
  yu: [mQuad, { head: 'fox', d: '#4a4034', m: '#8a7a5a', tail: 'short', lg: 4, L: 8, H: 4.6, muz: '#d9c9a0', hs: 1.05 }, .85],
  suanyu: [mSnake, { d: '#4a2a3a', m: '#8a5a6a', wing: [3, 5, 8, 10], wc: '#5a3a4a', wtip: '#d0a0b0', legs: 1, L: 24, w: 4.6, pat: 'rgba(240,220,120,.6)', hot: 1 }],
  bingfeng: [mTwin, { head: 'pig', d: '#141010', m: '#3a302c', L: 12, H: 7.2, lw: 4, lg: 6, muz: '#6a4a40', hot: 1 }],
  // 令丘
  yiji: [mQuad, { head: 'dog', d: '#4a2a1c', m: '#9a5a3a', muz: '#c8452d', tail: 'bushy', tl: 10, tc: '#f4ecd9', hot: 1, L: 10.5, H: 5.4, fang: 1 }],
  bibi: [mQuad, { head: 'fox', d: '#8a3a18', m: '#d9703a', wing: '#b05a2a', wtip: '#f4d9a0', tail: 'bushy', tc: '#d9703a', ttip: '#efe6d3', muz: '#efe6d3', L: 9.5, H: 4.8, lg: 6 }, .9],
  shangao: [mQuad, { head: 'pig', d: '#8a1f14', m: '#d9482d', tail: 'whip', tc: '#8a1f14', L: 11.5, H: 7, lw: 3.8, lg: 6, muz: '#e9a084', hot: 1 }],
  chishu: [mBird, { d: '#5a4a40', m: '#8a7a6a', fly: 0, bk: '#d9a514', crest: '#c8452d', tl: 9, tn: 3, tc: '#6a5a4a', pat: 'rgba(40,30,24,.6)', lc: '#c88a2d', hot: 1 }, .85],
  yonghe: [mApe, { d: '#8a6a14', m: '#d9b53a', hd: '#d9b53a', face: '#c8452d', earc: '#8a6a14', hot: 1, fang: 1, grin: 1, foot: '#5a4a14' }],
  // 幽都
  xuanshe: [mSnake, { d: '#141218', m: '#3a3440', L: 28, w: 5, pat: 'rgba(120,110,150,.5)', hot: 1 }],
  xuanhu: [mQuad, { head: 'fox', d: '#141218', m: '#3a3440', tail: 'bushy', tl: 15, tw: 7, tc: '#1c1a22', ttip: '#6a6478', L: 9, H: 4.6, lg: 6, hot: 1 }, .85],
  qique: [mBird, { d: '#3a3038', m: '#6a5a66', hc: '#f4ecd9', fly: 0, bk: '#c8452d', hook: 1, tl: 9, tn: 3, lc: '#c88a2d', crest: '#b3392b', hot: 1 }],
  xuanbao: [mQuad, { head: 'cat', d: '#141218', m: '#3a3440', spot: 'rgba(110,100,140,.7)', tail: 'whip', L: 11, H: 5.2, fang: 1, hot: 1 }],
  heju: [mQuad, { head: 'dog', d: '#2a2a30', m: '#5a5a66', hd: '#b3392b', earc: '#b3392b', tail: 'bushy', tl: 10, tc: '#2a2a30', L: 10.5, H: 5.4, fang: 1, muz: '#7a2a20' }],
  xuanhuT: [mQuad, { head: 'cat', d: '#101014', m: '#34303c', stripe: 'rgba(130,120,160,.6)', tail: 'whip', L: 12.5, H: 7, lw: 4, lg: 7, fang: 1, hot: 1, mane: '#101014' }],
  // 北冥
  ranyi: [mFish, { d: '#2a4a3a', m: '#5a9a7a', legs: 1, fin: '#2a4a3a', scale: 'rgba(200,240,220,.4)', hot: 1 }],
  xixi: [mFish, { d: '#3a3a5a', m: '#8a8ab0', wing: '#5a5a8a', wtip: '#e0e0f4', fin: '#3a3a5a' }, .78],
  tiaoyu: [mMulti, { d: '#8a1f18', m: '#d9483a', fly: 0, bk: '#d9a514', tl: 10, tn: 3, tc: '#b3392b', lc: '#c88a2d', legs: 2, heads: [[3.5, -10.5], [12, -1], [12.5, -9.5]], hot: 1 }, .85],
  lingyu: [mFish, { d: '#3a5a6a', m: '#7ab0c0', legs: 1, fin: '#3a5a6a', scale: 'rgba(220,240,250,.45)', pearl: '#cfe0e0' }],
  shuima: [mQuad, { head: 'horse', d: '#2a4a5a', m: '#7ab0c0', hd: '#5a8a9a', stripe: 'rgba(240,250,250,.6)', tail: 'whip', tc: '#2a4a5a', ttip: '#2a4a5a', lg: 9, hoof: '#1c2a30', mane: '#e0f0f4' }],
  longgui: [mTurtle, { sh: '#2a5a6a', d: '#1c2a30', hot: 1 }],
});

/* —— 凶兽 —— */
// 把一副妖物骨架放大成凶兽：k 放大倍数，dy 往上提多少；p 可以是函数（按当下的动作换零件）
function big(fn, p, k = 2.7, dy = -3) { return (s, t) => { c.save(); c.scale((s.face || 1) * k, k); c.translate(0, dy); fn(typeof p === 'function' ? p(s) : p, s.st === 'idle' ? t * .7 : t * 1.3); c.restore() } }
const bQinpi = big(mBird, s => ({ d: '#1c1915', m: '#4a4038', hc: '#f4ecd9', hook: 1, bk: '#c8452d', pat: 'rgba(10,8,6,.8)', hot: 1, tl: 13, tn: 5, wsc: 1.3, wtip: '#8a7a66', belly: '#8a7a66', fs: s.st === 'sw' ? 22 : 9 }), 2.7, 0);
const bGu = big(mBird, s => ({ d: '#5a4a1c', m: '#b08a2a', hc: '#f4ecd9', bk: '#3a2a1c', bl: 3, pat: 'rgba(217,165,20,.9)', hot: 1, tl: 12, tn: 4, wsc: 1.25, wtip: '#d9a514', crest: '#c8452d', belly: '#d9c070', fs: s.st === 'sw' ? 22 : 9 }), 2.8, 0);
const bYayu = big(mSnake, { d: '#7a1f14', m: '#c8452d', hc: '#8a2418', horn: '#cdbb92', whisker: '#efe6d3', mane: '#1c1915', legs: 1, L: 36, w: 7.4, pat: 'rgba(240,200,120,.6)', hot: 1, rise: 7, amp: 4.5 }, 3, 0);
const bDashe = big(mSnake, { d: '#e8e0d0', m: '#a8a090', hc: '#b3392b', L: 36, w: 8.4, pat: 'rgba(179,57,43,.55)', hot: 1, rise: 6, amp: 4.5 }, 2.8, 0);
const bTuo = big(mSnake, { d: '#2a3a24', m: '#5a6a44', hc: '#2a3a24', legs: 1, L: 36, w: 10, amp: 1.8, pat: 'rgba(16,26,12,.65)', mane: '#16220f', hot: 1, notongue: 1 }, 2.6, 2);      // 鼍：一条长着四条短腿的大鳄
const bXiqu = big(mQuad, { head: 'ox', d: '#1c2a34', m: '#4a6a7a', horn: 1, hornc: '#cdbb92', tail: 'whip', ttip: '#1c2a34', L: 13.5, H: 8, lw: 4.4, lg: 7, muz: '#5a6a70', hot: 1, earc: '#3a4a54' }, 2.8);
const bLongchi = big(mQuad, { head: 'pig', d: '#2a2024', m: '#5a4a50', horn: 2, hornc: '#cdbb92', quill: '#1c1915', tail: 'short', L: 13, H: 8, lw: 4.4, lg: 6.5, muz: '#7a5a60', hot: 1 }, 2.8);
const bLei2 = big(mMulti, s => ({ d: '#1c1915', m: '#8a1f18', belly: '#c8452d', bk: '#d9a514', tl: 13, tn: 3, tc: '#1c1915', wtip: '#c8452d', hot: 1, wsc: 1.25, heads: [[5, -11]], fs: s.st === 'sw' ? 22 : 9 }), 2.8, 0);
const bDaxie = big(mCrab, { d: '#5a1a14', m: '#b3392b', hot: 1 }, 3, 1);
// 颙：枭，四只眼，有耳
function bYong(s, t) { c.save(); c.scale((s.face || 1) * 2.8, 2.8); const tt = s.st === 'idle' ? t * .7 : t * 1.3, fl = Math.sin(tt * (s.st === 'sw' ? 22 : 9)) * -1.2; mBird({ d: '#3a2c20', m: '#7a5a3a', belly: '#b09a70', hr: 5, hc: '#5a4630', hook: 1, bk: '#d9a514', pat: 'rgba(20,14,10,.7)', hot: 1, tl: 8, tn: 3, wsc: 1.3, wtip: '#b09a70', fs: s.st === 'sw' ? 22 : 9 }, tt); c.translate(0, fl); poly([4.6, -8.6, 4, -13.5, 7, -9.6], '#5a4630'); poly([8.6, -9.8, 10.6, -14, 11.4, -9], '#5a4630'); mEye(6.2, -7.2, 1.7, 1.2, 0, 1, false); mEye(10.8, -3.8, 1.5, 1.1, 0, 1, false); mEye(7, -3.6, 1.4, 1, 0, 1, false); c.restore() }
// 相柳：九首蛇身，九条颈子从一团盘着的身子里伸出来
function bXiangliu(s, t) {
  c.save(); c.scale((s.face || 1) * 2.4, 2.4); const P = { d: '#1f3a24', m: '#4a7a3a', L: 24, w: 4.6, pat: 'rgba(200,220,90,.55)', hot: 1, amp: 2.4 };
  ell(0, 9, 17, 8, '#16281a'); ell(-3, 6, 13, 6.5, '#2a4a2c');
  for (let i = 0; i < 9; i++) { const k = [4, 0, 8, 2, 6, 1, 7, 3, 5][i], a = -2.75 + k * .3 + Math.sin(t * 1.6 + k) * .07, sc = k % 2 ? .82 : 1; c.save(); c.translate(-2 + (k - 4) * 1.6, 6); c.rotate(a); c.scale(sc, k < 4 ? -sc : sc); c.translate(P.L / 2 - 2, 0); mSnake(P, t * (s.st === 'idle' ? .5 : 1) + k * .7); c.restore() }
  ell(1, 11, 15, 6, '#1f3a24'); c.strokeStyle = 'rgba(200,220,90,.5)'; c.lineWidth = 1; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(-9 + i * 6, 11, 4, 3.5, 5.9); c.stroke() }
  c.restore();
}
// 祝融：火鬃的巨兽，身边盘着两条火龙
function bZhurong(s, t) {
  c.save(); c.scale((s.face || 1) * 2.8, 2.8); c.translate(0, -3); const tt = s.st === 'idle' ? t * .6 : t * 1.3, DR = { d: '#c8452d', m: '#f0a030', horn: '#ffe9a8', whisker: '#ffe9a8', L: 20, w: 3.2, hot: 1, notongue: 1, amp: 2.6 };
  c.save(); c.translate(-10 + Math.sin(t * 1.3) * 3, -15 + Math.cos(t * 1.7) * 2); c.rotate(-.25); c.globalAlpha *= .9; mSnake(DR, t * .8); c.restore();
  glow(0, 0, 26, 'rgba(240,150,50,.22)');
  mQuad({ head: 'cat', d: '#7a1f14', m: '#d9603a', mane: '#f0a030', tail: 'bushy', tn: 3, tc: '#f0a030', ttip: '#ffe9a8', L: 13, H: 7.6, lw: 4.4, lg: 7.5, fang: 1, hot: 1, horn: 2, hornc: '#ffe9a8', stripe: 'rgba(60,10,6,.6)', muz: '#5a1410' }, tt);
  c.save(); c.translate(6 + Math.cos(t * 1.5) * 3, 13 + Math.sin(t * 1.9) * 1.5); c.rotate(.15); mSnake(DR, t * .8 + 2); c.restore();
  c.restore();
}
// 九凤：九首的大鸟，玄身金喙，尾羽很长
function bJiufeng(s, t) {
  c.save(); c.scale((s.face || 1) * 2.9, 2.9); const tt = s.st === 'idle' ? t * .7 : t * 1.3, fs = s.st === 'sw' ? 22 : 9, fl = Math.sin(tt * fs) * -1.2;
  mBird({ d: '#141a34', m: '#3a4f90', belly: '#7a8ac0', bk: '#d9a514', hook: 1, tl: 17, tn: 7, tsp: .17, tcs: ['#141a34', '#3a4f90', '#d9a514'], tw: 4.2, wsc: 1.35, wtip: '#7a8ac0', crest: '#d9a514', hot: 1, fs }, tt);
  c.translate(0, fl); const D = '#141a34';
  for (let i = 0; i < 8; i++) { const a = -2.5 + i * .33 + Math.sin(t * 2 + i) * .05, r = 10.5 + (i % 2) * 3.2, x = 6 + Math.cos(a) * r, y = -4 + Math.sin(a) * r; stroke2(5, -3, 5.5 + Math.cos(a) * r * .5, -3.5 + Math.sin(a) * r * .5 - 1, x, y, 2.2, 1.6, D); dot(x, y, 2.5, D); c.fillStyle = '#d9a514'; c.beginPath(); c.moveTo(x + 1.8, y - 1.1); c.lineTo(x + 5.2, y + .3); c.lineTo(x + 1.8, y + 1.2); c.fill(); mEye(x + .5, y - .5, 1.4, 1, 0, 1, false); tuft(x - .6, y - 2.2, -1.9, 2.6, 1.2, '#d9a514', .15) }
  c.restore();
}
// 鲲：北冥的巨鱼。血掉到一半，背上生出翅膀（化而为鸟，其名为鹏）
function bKun(s, t) {
  c.save(); c.scale((s.face || 1) * 3.1, 3.1); const wv = Math.sin(t * (s.st === 'idle' ? 2.2 : 5)), D = '#12283c', M = '#2f6f8f', half = s.b && s.b.mhp && s.b.hp < s.b.mhp * .5; c.lineCap = 'round'; c.translate(0, wv * 1.2);
  glow(0, 2, 30, 'rgba(60,130,170,.18)');
  if (half) { const fl = Math.sin(t * 7); mWing(-2, -7, fl, .7, '#1c3a54', 2.1, '#9ac4d8') }
  for (const k of [-1, 1]) brushP(qPts(-15, 0, -21, k * 3 + wv * 2.5, -27, k * 9.5 + wv * 5, 8), W_PLUME(7), lgrad(-15, 0, -27, k * 9, [[0, D], [1, '#3f8aa8']]));
  c.fillStyle = lgrad(0, -11, 0, 11, [[0, D], [.55, M], [1, '#cfe4ea']]); c.beginPath(); c.moveTo(-17, 0); c.bezierCurveTo(-11, -9.5, 4, -13, 15, -6.5); c.bezierCurveTo(21, -3, 21, 4, 15, 7.5); c.bezierCurveTo(4, 12, -11, 8, -17, 0); c.fill();
  c.strokeStyle = 'rgba(200,230,240,.35)'; c.lineWidth = .8; for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(-11 + i * 4.2 + r * 2, -3 + r * 4.4, 3, -1.1, 1.1); c.stroke() }
  brushP(qPts(-2, -10.5, -5, -17, -11, -17.5, 7), W_PLUME(5.6), D); brushP(qPts(4, 6, 1, 12 + wv * 1.5, -5, 13 + wv * 2, 7), W_PLUME(4.6), '#1c4a64');
  c.strokeStyle = '#0a1620'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(20.4, 1.2); c.quadraticCurveTo(15, 5.4 + (s.b ? s.b.mouth * 2 : .6), 9.5, 3.4); c.stroke();
  c.strokeStyle = 'rgba(240,250,250,.7)'; c.lineWidth = .8; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(19.5, 2.4); c.quadraticCurveTo(24, 3 + k * 2.5, 27, 2 + k * 5 + wv); c.stroke() }
  mEye(13.5, -2.6, 3.2, 2.2, -.05, 1, false);
  if (half) { const fl = Math.sin(t * 7); mWing(1, -8, fl, 1, '#1c3a54', 2.2, '#cfe4ea') }
  c.restore();
}
// 登记表（50_render.js 里并进 BART）：画法、放多大、往上提多少
const BART3 = {
  qinpi: [bQinpi, .95, 0], gu: [bGu, .95, 0], yayu: [bYayu, .8, 4], dashe: [bDashe, .8, 4], tuo: [bTuo, .95, 6], xiangliu: [bXiangliu, .95, 0],
  yong: [bYong, .95, 0], lei2: [bLei2, .95, 0], zhurong: [bZhurong, .95, 6], xiqu: [bXiqu, .95, 7], longchi: [bLongchi, .95, 7], jiufeng: [bJiufeng, .95, 0],
  daxie: [bDaxie, .95, 4], kun: [bKun, .8, 0],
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
function drawJiuying(s, t) { yBody(0, 60, 1, t); for (let i = 0; i < 9; i++) { const a = -Math.PI + .25 + i * (Math.PI - .5) / 8, hx = Math.cos(a) * 90 * (1 + (i % 2) * .25), hy = 60 + Math.sin(a) * 120 * (1 + (i % 2) * .2) + Math.sin(t * 2 + i) * 6, k = i % 2 ? 'fire' : 'water'; yNeck((i - 4) * 5, 62, (i - 4) * 5 + hx * .1 + (i % 2 ? 8 : -8), 30, hx * .7, hy + (62 - hy) * .4, hx, hy, k, false); c.save(); c.translate(hx, hy); bHead({ kind: k, st: s.st === 'spit' && i < 5 ? 'spit' : 'idle', ang: Math.atan2(hy - (hy + (62 - hy) * .4), hx - hx * .7), flinch: s.flinch }, t); c.restore() } }
function drawBossArt(id, s, t, tbl) { const B = (tbl || BART)[id]; c.save(); c.translate(0, B[2]); c.scale(B[1], B[1]); if (id === 'jiuying') { c.translate(0, -30); drawJiuying(s, t) } else B[0](s, t); c.restore() }


  const FAKE = { face: 1, st: 'idle', flinch: 0, b: { mouth: .4, armor: 4, heads: [] }, tails: 9 };
  return {
    /* 妖物：往 g 上画，原点在身子正中，朝右；t 是走路的相位 */
    mon(g, id, t) { const a = MART[id]; withCtx(g, () => { g.save(); const s = a[2] || 1; g.scale(s, s); a[0](a[1], t); g.restore() }) },
    /* 凶兽：st 可以带 { flinch, st } */
    boss(g, id, t, st) { withCtx(g, () => drawBossArt(id, st ? Object.assign({}, FAKE, st) : FAKE, t)) },
    has: id => !!MART[id], hasBoss: id => !!BART[id], ids: () => Object.keys(MART), bossIds: () => Object.keys(BART),
  };
})();
