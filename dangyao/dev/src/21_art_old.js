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