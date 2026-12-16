function bQiongqi(s,t){if(MYTH_INK)return mx4.tiger(s,t);const f=s.face||1,sw=s.st==='sw'||s.st==='swW',fl=Math.sin(t*(sw?15:4.2)),fx=s.flinch>0,st=s.st==='stun';
 const D=fx?'#5a1a12':INK,M=fx?'#9a3020':'#3d2e22',Lt=fx?'#c4523a':'#7a5e44';c.save();c.scale(f,1);c.lineCap='round';
 const ext=sw?1:st?.2:.55+Math.sin(t*2.2)*.12;
 qWing(-2,-16,fl,t,.62,.86,D,M,fx);
 // 尾：从臀后甩出去再翘起
 const tw=Math.sin(t*2.6)*7;brushP(cPts(-40,-2,-66,2+tw,-80,-22,-70,-40+tw*.5,18),W_TAPER(9,2.5),D);for(let i=0;i<5;i++)tuft(-70,-40+tw*.5,-1.7-i*.32+Math.sin(t*3)*.1,7+i*1.5,3,D);
 // 远侧前后腿
 tigerLeg(14,2,26+ext*8,14,34+ext*14,22-ext*4,D,9);tigerLeg(-30,2,-40-ext*6,14,-50-ext*12,20+ext*2,D,10);
 // 身子：肩高、腰收、臀圆
 c.fillStyle=lgrad(0,-24,0,14,[[0,D],[.5,M],[1,Lt]]);c.beginPath();c.moveTo(-44,-4);c.bezierCurveTo(-44,-14,-30,-16,-18,-14);c.bezierCurveTo(-6,-14,2,-24,14,-22);c.bezierCurveTo(26,-20,32,-10,30,0);c.bezierCurveTo(28,8,20,11,12,10);c.bezierCurveTo(2,8,-6,6,-14,7);c.bezierCurveTo(-26,9,-38,10,-43,5);c.bezierCurveTo(-46,2,-46,-1,-44,-4);c.fill();
 if (MYTH_INK) {
   c.save(); c.clip(); c.globalCompositeOperation = 'source-atop';
   mythEdge(D, 1.7);
   mythBrush(-41,1, -36,-18, -17,-12, 8, Lt);
   mythBrush(3,-12, 16,-23, 24,-7, 7, Lt);
   mythBrush(-28,5, -2,0, 15,7, 5, 'rgba(232,204,166,.35)');
   c.restore();
 }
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
 if (MYTH_INK) {
   c.save(); c.clip(); c.globalCompositeOperation = 'source-atop';
   mythEdge(D, 1.4);
   poly([27,-15, 36,-10, 41,-11, 38,-7, 43,-6, 35,0, 29,-5, 34,-5], Lt);
   poly([36,-16, 46,-18, 49,-11, 44,-9, 38,-10, 32,-14], D);
   poly([36,-8, 46,-10, 53,-8, 52,-5, 41,-3, 45,-6], '#d4b185');
   poly([28,-10, 36,-7, 32,-6, 36,-3, 29,-5], D);
   c.restore();
 }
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
 if (MYTH_INK) {
   c.save(); c.globalCompositeOperation = 'source-atop';
   if (w > 10) {
     mythBrush(x0,y0-2, kx,ky-3, px,py, 5, 'rgba(204,167,122,.4)');
     mythBrush(px-3,py, px+1,py-4, px+5,py-1, -2, '#8d7056');
   }
   c.restore();
 }
 c.fillStyle='#efe6d3';for(let k=0;k<3;k++){c.beginPath();c.moveTo(px+3+k*1.6,py-1.5+k*1.2);c.lineTo(px+7+k*1.4,py+.5+k*1.2);c.lineTo(px+3.5+k*1.6,py+.5+k*1.2);c.fill()}}
function qWing(x,y,fl,t,al,sc,D,M,fx){c.save();c.translate(x,y);c.scale(sc,sc);c.globalAlpha*=al;const aw=-1.95+fl*.38,wx=Math.cos(aw)*26,wy=Math.sin(aw)*26;
 const tip=fx?'#d8805a':'#a38a6a';
 // 羽：次级羽沿着臂、初级羽从腕部甩出去
 for(let j=8;j>=0;j--){const u=Math.min(1,j/4),bx=wx*u,by=wy*u,a=aw-.95-(j<=4?(4-j)*.12:-(j-4)*.2),L=j<=4?22+j*3:34+(j-4)*7,ex=bx+Math.cos(a)*L,ey=by+Math.sin(a)*L,nx=-Math.sin(a),ny=Math.cos(a);
  brushP(qPts(bx,by,(bx+ex)/2+nx*3,(by+ey)/2+ny*3,ex,ey,10),W_PLUME(j<=4?10:9),lgrad(bx,by,ex,ey,[[0,D],[.55,M],[1,tip]]));
 if (MYTH_INK) {
   c.save(); c.clip(); c.globalCompositeOperation = 'source-atop';
    if (al === 1) {
      mythEdge('rgba(25,17,13,.8)', 1);
      const dx=ex-bx, dy=ey-by;
      poly([bx+dx*.44+nx*4, by+dy*.44+ny*4, bx+dx*.74+nx, by+dy*.74+ny,
            bx+dx*.5-nx, by+dy*.5-ny, bx+dx*.59+nx, by+dy*.59+ny], tip);
    }
   c.restore();
 }
  c.strokeStyle='rgba(245,232,210,.3)';c.lineWidth=.7;c.beginPath();c.moveTo(bx+(ex-bx)*.15,by+(ey-by)*.15);c.lineTo(bx+(ex-bx)*.95,by+(ey-by)*.95);c.stroke()}
 for(let j=0;j<6;j++){const u=j/5,bx=wx*u*.9,by=wy*u*.9,a=aw-1.1-u*.2;brushP(qPts(bx,by,bx+Math.cos(a)*6,by+Math.sin(a)*6,bx+Math.cos(a)*13,by+Math.sin(a)*13,6),W_PLUME(8),D)}
 brushP(qPts(0,0,wx*.5-3,wy*.5,wx,wy,8),W_TAPER(8,4),D);
 c.fillStyle=RED;for(let j=5;j<9;j++){const a=aw-.95+(j-4)*.2,L=34+(j-4)*7;c.beginPath();c.arc(wx+Math.cos(a)*L*.9,wy+Math.sin(a)*L*.9,1.2,0,TAU);c.fill()}c.restore()}
function bFox(s,t){if(MYTH_INK)return mx4.fox(s,t);const f=s.face||1,fx=s.flinch>0,ill=!!s.ill,n=Math.max(0,s.tails??9),st=s.st==='stun';
 c.save();c.scale(1.15,1.15);const D=fx?'#5a1a1e':ill?'#3e5a58':'#241a20',M=fx?'#a03030':ill?'#6f9a94':'#55394a',Lt=ill?'#d9efe9':'#f3e8dc',FIRE=ill?'rgba(150,240,220,.95)':'rgba(140,235,210,.95)';
 c.save();c.scale(f,1);
 // 九尾：从尾根扇开，像一捧火
 for(let i=8;i>=0;i--){const cut=i>=n,a=-2.95+i*.21+Math.sin(t*1.8+i*.7)*.07,L=cut?14:52+Math.sin(i*1.9)*7,bx=-16,by=2,ex=bx+Math.cos(a)*L,ey=by+Math.sin(a)*L,nx=-Math.sin(a),ny=Math.cos(a),wv=Math.sin(t*2.4+i)*7;
  if(cut){brushP(qPts(bx,by,bx+Math.cos(a)*7,by+Math.sin(a)*7,ex,ey,6),W_TAPER(7,6),'rgba(40,28,34,.55)');c.fillStyle=RED;c.beginPath();c.arc(ex,ey,3,0,TAU);c.fill();continue}
  const pts=cPts(bx,by,bx+Math.cos(a)*L*.35+nx*wv,by+Math.sin(a)*L*.35+ny*wv,bx+Math.cos(a)*L*.7-nx*wv,by+Math.sin(a)*L*.7-ny*wv,ex,ey,18);
  brushP(pts,W_PLUME(18),lgrad(bx,by,ex,ey,[[0,D],[.55,M],[.85,Lt],[1,Lt]]));
 if (MYTH_INK) {
   c.save(); c.clip(); c.globalCompositeOperation = 'source-atop';
    // 白尾尖的三股分毫沿原样条走，不改变九尾开合。
    mythEdge('rgba(39,22,36,.66)', 1.2);
    const a0=pts[10], a1=pts[13], a2=pts[16];
    poly([a0[0]+nx*4,a0[1]+ny*4, a1[0]+nx,a1[1]+ny, a0[0]-nx*2,a0[1]-ny*2,
          a1[0]-nx*2.7,a1[1]-ny*2.7, a2[0],a2[1], a1[0]+nx*4,a1[1]+ny*4], Lt);
    mythBrush(pts[4][0], pts[4][1], pts[7][0]+nx*6, pts[7][1]+ny*6, a1[0], a1[1], 4, 'rgba(251,211,223,.36)');
   c.restore();
 }
  c.strokeStyle='rgba(255,245,235,.25)';c.lineWidth=.8;c.beginPath();c.moveTo(pts[4][0],pts[4][1]);for(let k=5;k<17;k++)c.lineTo(pts[k][0],pts[k][1]);c.stroke();
  glow(ex,ey,9,FIRE);c.fillStyle=ill?'#e8fff8':'#f4fff9';c.beginPath();c.arc(ex,ey,2,0,TAU);c.fill()}
 // 后腿、前腿（细长）
 const lk=Math.sin(t*3)*2;stroke2(-12,8,-16,18,-12,27+lk,7,3,D);stroke2(10,8,14,18,12,27-lk,6,3,D);
 // 身子：细腰
 c.fillStyle=lgrad(0,-12,0,14,[[0,D],[.6,M],[1,M]]);c.beginPath();c.moveTo(-22,2);c.bezierCurveTo(-22,-10,-6,-12,6,-10);c.bezierCurveTo(16,-10,22,-8,24,-2);c.bezierCurveTo(24,8,16,12,8,11);c.bezierCurveTo(-4,13,-20,12,-22,2);c.fill();
 if (MYTH_INK) {
   c.save(); c.clip(); c.globalCompositeOperation = 'source-atop';
   mythEdge(D, 1.2);
   mythBrush(-20,-1, -12,-12, 8,-8, 6, ill?'#8dbdb6':'#a66c7e');
   mythBrush(-15,0, -8,7, 13,7, 7, 'rgba(243,232,220,.6)');
   poly([-14,6, -6,7, -10,4, 5,8, 14,5, 6,10, -5,10], Lt);
   c.restore();
 }
 stroke2(-6,13,-4,20,-4,27+lk,6,3,M);stroke2(16,9,20,18,19,27-lk,6,3,M);
 if (MYTH_INK) {
   c.save(); c.globalCompositeOperation = 'source-atop';
   mythBrush(-5.2,19+lk*.24, -4.2,22+lk*.5, -4,27+lk, 1.6, D);
   mythBrush(18.5,19-lk*.4, 19,23-lk*.65, 19,27-lk, 1.6,D);
   c.restore();
 }
 // 胸前白毛
 c.fillStyle=Lt;c.beginPath();c.moveTo(18,-6);c.quadraticCurveTo(28,2,22,12);c.quadraticCurveTo(18,6,14,2);c.fill();for(let i=0;i<4;i++)tuft(20+i*1.5,4+i*2,1.9,6,2,Lt,.2);
 // 头：尖吻长耳
 c.fillStyle=lgrad(24,-26,24,0,[[0,D],[1,M]]);c.beginPath();c.moveTo(16,-8);c.bezierCurveTo(16,-20,26,-24,32,-20);c.bezierCurveTo(37,-17,41,-13,45,-10);c.bezierCurveTo(40,-6,35,-3,30,-2);c.bezierCurveTo(22,0,16,-2,16,-8);c.fill();
 if (MYTH_INK) {
   c.save(); c.clip(); c.globalCompositeOperation = 'source-atop';
   mythEdge(D, 1.1);
   poly([18,-11, 25,-8, 23,-12, 33,-8, 39,-8, 32,-4, 23,-3, 20,-5, 26,-5], Lt);
   poly([24,-18, 30,-16, 35,-18, 39,-14, 31,-11], D);
   mythBrush(21,-13,25,-10,31,-10,3,ill?'#a8fff0':RED);
   c.restore();
 }
 c.fillStyle=Lt;c.beginPath();c.moveTo(30,-8);c.bezierCurveTo(36,-8,41,-9,45,-10);c.bezierCurveTo(40,-5,35,-2,28,-3);c.fill();
 c.fillStyle='#1a1214';c.beginPath();c.arc(44.6,-10,1.5,0,TAU);c.fill();
 for(const[ex0,ey0,ex1,ey1]of[[20,-17,17,-36],[27,-20,29,-38]]){c.fillStyle=D;c.beginPath();c.moveTo(ex0-4,ey0);c.quadraticCurveTo(ex1-3,ey1+8,ex1,ey1);c.quadraticCurveTo(ex1+4,ey1+10,ex0+5,ey0+1);c.fill();c.fillStyle=ill?'#9fd8cc':'#c9707e';c.beginPath();c.moveTo(ex0-1.5,ey0-1);c.quadraticCurveTo(ex1,ey1+10,ex1+.5,ey1+5);c.quadraticCurveTo(ex1+2,ey1+11,ex0+2,ey0-1);c.fill()}
 // 眼：狐眼上挑，朱砂眼线，额上一点火纹
 eyeAlmond(33,-14,4.2,2,-.42,st?'#d8d0c0':ill?'#a8fff0':'#f2c24a','#140e10',true);brushP(qPts(29,-12,35,-15,40,-19,8),W_TAPER(1.6,.2),RED);
 brushP(qPts(25,-20,27,-25,26,-29,6),W_LEAF(3),RED);
 c.restore();c.restore();if(st)stunStars(f*24,-50,t)}
function bTaowu(s,t){if(MYTH_INK)return mx4.stone(s,t);const b=s.b||boss||{armor:0},f=s.face||1,fx=s.flinch>0,st=s.st==='stun',run=s.st==='run'||s.st==='charge';
 const D=fx?'#5a1a12':'#1d1813',M=fx?'#9a3020':'#3f342a',Lt=fx?'#c05a40':'#6b5a48';c.save();c.scale(f,1);
 // 长尾
 const tw=Math.sin(t*2)*8;brushP(cPts(-46,-6,-74,-4+tw,-92,-30,-80,-52+tw*.6,18),W_TAPER(11,3),D);for(let i=0;i<6;i++)tuft(-80,-52+tw*.6,-1.9-i*.3,10+i,3.5,D);
 // 远侧腿
 const k=run?Math.sin(t*22)*7:0;stroke2(18,10,22,24,20+k,38,15,9,D);stroke2(-30,8,-36,22,-32-k,38,16,9,D);
 // 身子：前高后低，压人的块头
 c.fillStyle=lgrad(0,-34,0,22,[[0,D],[.5,M],[1,Lt]]);c.beginPath();c.moveTo(-52,-2);c.bezierCurveTo(-52,-22,-30,-30,-8,-30);c.bezierCurveTo(14,-34,34,-30,42,-16);c.bezierCurveTo(48,-4,42,14,28,18);c.bezierCurveTo(8,24,-24,22,-40,16);c.bezierCurveTo(-52,12,-54,6,-52,-2);c.fill();
 if (MYTH_INK) {
   c.save(); c.clip(); c.globalCompositeOperation = 'source-atop';
   mythEdge(D, 2);
   poly([-44,-9, -32,-20, 18,-23, 30,-17, 4,-16, -5,-9, -4,-14, -22,-8, -18,-13], D);
   for (let i=0;i<6;i++) {
     const x=-41+i*11;
     mythBrush(x,-12, x+8,-1, x+3,13-(i%2)*6, 9, i%2 ? Lt : D);
     mythBrush(x+2,-4, x+6,3, x+4,12, 3, 'rgba(224,197,156,.38)');
   }
   c.restore();
 }
 // 长毛
 for(let i=0;i<14;i++){const u=i/13,x=-46+u*80,y=15+Math.sin(u*Math.PI)*6;tuft(x,y,1.4+Math.sin(t*3+i)*.08,10+(i%3)*4,5,D,.12)}
 for(let i=0;i<10;i++){const u=i/9;tuft(-50+u*20,-4-u*14,-2.4+u*.3,10,4,D,.12)}
 // 石甲
 const ar=b.armor??0;for(let i=0;i<4;i++){const x=-34+i*17,y=-31-Math.sin((i+.5)/4*Math.PI)*4;
  if(i<ar){c.fillStyle=lgrad(x,y-10,x,y+14,[[0,'#9a9086'],[.5,'#6e655b'],[1,'#3e3832']]);c.beginPath();c.moveTo(x-9,y+10);c.lineTo(x-10,y-4);c.lineTo(x-3,y-11);c.lineTo(x+7,y-9);c.lineTo(x+10,y+2);c.lineTo(x+8,y+12);c.closePath();c.fill();
   c.strokeStyle=INK;c.lineWidth=1.3;c.stroke();
 if (MYTH_INK) {
   c.save(); c.clip(); c.globalCompositeOperation = 'source-atop';
     poly([x-8,y-4, x-3,y-10, x+6,y-8, x+1,y-4, x-7,y-1], '#b6ad9f');
     poly([x+6,y-8, x+9,y+1, x+7,y+11, x-8,y+9, x+3,y+4], '#3e3832');
   c.restore();
 }
   c.strokeStyle='rgba(20,16,12,.7)';c.lineWidth=.9;c.beginPath();c.moveTo(x-4,y-8);c.lineTo(x-1,y);c.lineTo(x-5,y+6);c.moveTo(x-1,y);c.lineTo(x+5,y+3);c.stroke();
   c.fillStyle='rgba(240,230,210,.25)';c.beginPath();c.moveTo(x-8,y-4);c.lineTo(x-3,y-10);c.lineTo(x+2,y-9);c.lineTo(x-4,y-3);c.fill()}
  else{c.fillStyle='rgba(120,30,20,.55)';c.beginPath();c.ellipse(x,y+4,7,4,0,0,TAU);c.fill();c.strokeStyle='rgba(30,25,20,.6)';c.lineWidth=1;c.beginPath();c.moveTo(x-6,y+2);c.lineTo(x-2,y+6);c.lineTo(x+3,y+1);c.lineTo(x+6,y+5);c.stroke()}}
 // 近侧腿 + 蹄爪
 stroke2(30,8,36,24,34-k,38,16,10,D);stroke2(-40,6,-48,22,-44+k,38,17,10,D);c.fillStyle='#e9dfcc';for(const x of[34-k,-44+k])for(let j=0;j<3;j++){c.beginPath();c.moveTo(x-4+j*4,37);c.lineTo(x-2+j*4,42);c.lineTo(x-0.5+j*4,37);c.fill()}
 // 鬃毛围着脸
 for(let i=0;i<13;i++){const a=-2.9+i*.36+Math.sin(t*4+i)*.05;tuft(44+Math.cos(a)*14,-12+Math.sin(a)*15,a,13+(i%3)*4,6,D,.15)}
 // 人脸：苍白、浓眉、深眼、獠牙
 c.fillStyle=fx?'#e0a088':'#d6c7ad';c.beginPath();c.moveTo(40,-26);c.bezierCurveTo(52,-30,62,-22,62,-10);c.bezierCurveTo(62,2,56,10,48,10);c.bezierCurveTo(40,10,36,2,36,-10);c.bezierCurveTo(36,-18,36,-24,40,-26);c.fill();
 if (MYTH_INK) {
   c.save(); c.clip(); c.globalCompositeOperation = 'source-atop';
   mythEdge(D, 1.2);
   poly([38,-20, 46,-19, 54,-16, 51,-11, 53,-6, 45,-10, 39,-10, 43,-13], '#8d7158');
   poly([42,-24, 52,-25, 57,-21, 52,-23, 52,-19], RED);
   poly([41,-18, 50,-19, 54,-16, 50,-14], D);
   poly([43,-7, 48,-9, 46,-5, 52,-2, 44,-3], '#a58971');
   c.restore();
 }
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
 if (MYTH_INK) {
   c.save(); c.clip(); c.globalCompositeOperation = 'source-atop';
   mythEdge(fire?'#291410':'#0b1413', 1.8);
   c.strokeStyle = fire?'#ad6544':'#559689'; c.lineWidth = 1.35; c.beginPath();
   for (let i=4;i<20;i+=4) {
     const [x,y]=p[i], [u,v]=p[i+1], k=4/(Math.hypot(v-y,u-x)||1);
     c.moveTo(x+(v-y)*k,y-(u-x)*k); c.lineTo(u,v); c.lineTo(x-(v-y)*k,y+(u-x)*k);
   }
   c.stroke();
   c.restore();
 }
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
 if (MYTH_INK) {
   c.save(); c.clip(); c.globalCompositeOperation = 'source-atop';
   poly([-14,-1, -11,-5, 1,-6, -5,-2, 2,1, -11,1, -6,-1], Lt);
   poly([-4,-5, 3,-8, 12,-5, 9,-1, 4,0], D);
   mythBrush(9,-5,18,-1,24,1, -3, Lt);
   dot(19,-.5,1.2,D);
   mythBrush(1,8+jo*.64, 9,7+jo, 20,5+jo, 2.8, Lt);
   c.restore();
 }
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
function bTaotie(s,t){if(MYTH_INK)return mx4.feast(s,t);const b=s.b||boss||{mouth:.2},m=b.mouth??.2,fx=s.flinch>0,st=s.st==='stun';
 const B0=fx?'#5a2a1c':'#24302a',B1=fx?'#9a4a30':'#4c5f50',B2=fx?'#c87a50':'#7d8c6e',G='#c9a55a';
 // 双角：盘曲的大角
 for(const sd of[-1,1]){c.save();c.scale(sd,1);brushP(cPts(14,-38,40,-80,96,-70,84,-34,20),W_TAPER(18,6),lgrad(20,-70,90,-40,[[0,B0],[.6,B1],[1,B2]]));
 if (MYTH_INK) {
   c.save(); c.clip(); c.globalCompositeOperation = 'source-atop';
    mythEdge('#181e19', 1.6);
    for (let i=0;i<4;i++) {
      const x=40+i*11;
      poly([x,-72, x+6,-63, x+1,-48, x+9,-57, x+9,-69], B0);
    }
   c.restore();
 }
  c.strokeStyle=G;c.globalAlpha=.55;c.lineWidth=1.2;const p=cPts(16,-40,40,-76,90,-68,82,-36,16);c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]-3):c.moveTo(q[0],q[1]-3));c.stroke();c.globalAlpha=1;
  c.fillStyle=B1;c.beginPath();c.arc(80,-36,8,0,TAU);c.fill();c.strokeStyle=B0;c.lineWidth=1.4;c.beginPath();c.arc(80,-36,5,0,Math.PI*1.6);c.stroke();c.restore()}
 // 面
 c.fillStyle=lgrad(0,-56,0,30,[[0,B0],[.45,B1],[1,B0]]);c.beginPath();c.moveTo(-66,-30);c.quadraticCurveTo(-40,-62,0,-60);c.quadraticCurveTo(40,-62,66,-30);c.lineTo(70,-6);c.quadraticCurveTo(64,6,54,8);c.lineTo(48,24);c.quadraticCurveTo(0,30,-48,24);c.lineTo(-54,8);c.quadraticCurveTo(-64,6,-70,-6);c.closePath();c.fill();
 c.strokeStyle=G;c.lineWidth=1.6;c.globalAlpha=.7;c.stroke();c.globalAlpha=1;
 if (MYTH_INK) {
   c.save(); c.clip(); c.globalCompositeOperation = 'source-atop';
   for(const sd of [-1,1]) {
     c.save(); c.scale(sd,1);
     poly([6,-55, 28,-50, 53,-39, 60,-27, 47,-33, 24,-38, 14,-27], B2);
     poly([9,-36, 29,-44, 49,-35, 51,-22, 36,-14, 13,-17], '#16211c');
     poly([15,-20, 38,-15, 54,-23, 46,-14, 24,-10], B2);
     poly([6,-33, 12,-21, 11,-11, 24,-8, 19,-1, 7,0], B2);
     poly([26,-9, 43,-13, 59,-17, 50,-6, 55,1, 43,-3, 40,-7], B0);
     poly([9,-6, 20,-4, 17,0, 9,-1], '#151812');
     c.restore();
   }
   c.restore();
 }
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
 if (MYTH_INK) {
   c.save(); c.globalCompositeOperation = 'source-atop';
   c.save(); c.clip();
   mythBrush(-43,8,0,-6,43,8, -11, '#1b0a08');
   mythBrush(-31,8+mh*.8,0,4+mh*.7,32,7+mh*.8,-9, '#a03022');
   c.restore();
   c.restore();
 }
 c.fillStyle='#ece2c8';for(let i=-4;i<=4;i++){const x=i*10,L=(i===-3||i===3)?14:7;c.beginPath();c.moveTo(x-3.5,5);c.lineTo(x,5+L);c.lineTo(x+3.5,5);c.fill()}
 for(let i=-3;i<=3;i++){const x=i*11,y=12+mh,L=(i===-2||i===2)?10:5;c.beginPath();c.moveTo(x-3,y);c.lineTo(x,y-L);c.lineTo(x+3,y);c.fill()}
 if (MYTH_INK) {
   c.save(); c.globalCompositeOperation = 'source-atop';
   for (let i=-4;i<=4;i++) {
     const x=i*10;
     poly([x-3.5,5, x,5, x,Math.abs(i)===3?19:12], '#b59872');
   }
   c.restore();
 }
 // 两腮卷云
 for(const sd of[-1,1]){c.strokeStyle=G;c.globalAlpha=.6;c.lineWidth=1.4;c.beginPath();c.arc(sd*60,6,7,sd<0?.2:Math.PI*.8,sd<0?Math.PI*1.6:Math.PI*2.2,sd<0);c.stroke();c.globalAlpha=1}
 if(st)stunStars(0,-78,t,4,40)}
function bHundun(s,t){if(MYTH_INK)return mx4.chaos(s,t);const fx=s.flinch>0,st=s.st==='stun',bo=s.st==='bouncing';c.save();c.scale(1.12,1.12);const sq=bo?1+Math.sin(t*30)*.08:1+Math.sin(t*3)*.02;
 glow(0,0,70,fx?'rgba(230,60,40,.35)':'rgba(255,150,60,.28)');
 // 四翼
 for(const sd of[-1,1])for(let k=0;k<2;k++){c.save();c.translate(sd*16,-12+k*6);c.scale(sd,1);c.rotate(-.75-k*.55+Math.sin(t*(bo?14:6)+k*1.3)*.28);
  const L=46-k*10;c.fillStyle=lgrad(0,0,L,0,[[0,'rgba(40,20,20,.85)'],[.7,'rgba(120,40,30,.55)'],[1,'rgba(220,90,50,.25)']]);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(L*.3,-14,L*.9,-12,L,0);c.bezierCurveTo(L*.8,6,L*.4,8,0,0);c.fill();
 if (MYTH_INK) {
   c.save(); c.clip(); c.globalCompositeOperation = 'source-atop';
    mythEdge('rgba(73,25,12,.7)', 1.2);
    mythBrush(5,-2, L*.54,-14, L*.93,-2, -5, 'rgba(255,202,143,.5)');
    mythBrush(6,0, L*.66,4, L*.88,-2, 4, 'rgba(92,33,15,.55)');
   c.restore();
 }
  c.strokeStyle='rgba(255,200,150,.35)';c.lineWidth=.8;for(let j=1;j<4;j++){c.beginPath();c.moveTo(2,0);c.quadraticCurveTo(L*.5,-6+j*2,L*.95,-3+j*1.6);c.stroke()}c.restore()}
 // 六足：细，两节，跳舞
 for(let i=0;i<6;i++){const x=-22+i*8.8,ph=t*(bo?18:7)+i*1.1,kx=Math.sin(ph)*5,ky=Math.cos(ph)*3;c.strokeStyle=fx?'#6a1a12':'#2a1410';c.lineCap='round';c.lineWidth=3.2;c.beginPath();c.moveTo(x*.8,20);c.lineTo(x+kx,30+ky);c.lineTo(x+kx*1.4+(x<0?-3:3),40);c.stroke();
  c.lineWidth=1.6;c.beginPath();c.moveTo(x+kx*1.4+(x<0?-3:3),40);c.lineTo(x+kx*1.4+(x<0?-6:6),41);c.stroke()}
 // 黄囊
 c.save();c.scale(sq,2-sq);c.fillStyle=rgrad(-8,-10,4,36,fx?[[0,'#ffb09a'],[.5,'#d84a30'],[1,'#6a1410']]:[[0,'#fff0a8'],[.35,'#ffc244'],[.75,'#e0542a'],[1,'#7a1a10']]);
 c.beginPath();c.moveTo(0,-32);c.bezierCurveTo(22,-32,34,-14,32,4);c.bezierCurveTo(30,22,16,30,0,30);c.bezierCurveTo(-16,30,-30,22,-32,4);c.bezierCurveTo(-34,-14,-22,-32,0,-32);c.fill();
 c.strokeStyle='rgba(60,15,8,.7)';c.lineWidth=2;c.stroke();
 if (MYTH_INK) {
   c.save(); c.clip(); c.globalCompositeOperation = 'source-atop';
   // 只画囊口和原有的墨旋，不给混沌添五官。
   for (const sd of [-1,1]) {
     c.save(); c.scale(sd,1);
     mythBrush(9,-29, 28,-20, 27,6, 7, 'rgba(114,35,14,.46)');
     mythBrush(3,-30, 16,-26, 19,-13, 4.5, 'rgba(124,45,16,.43)');
     mythBrush(8,-27, 19,-25, 21,-12, 3, 'rgba(255,231,159,.6)');
     mythBrush(28,8, 25,24, 2,27, 5, 'rgba(77,14,8,.5)');
     c.restore();
   }
   c.restore();
 }
 // 没有脸：只有一团慢慢转的墨旋
 c.save();c.rotate(t*.6);for(let k=0;k<2;k++){c.rotate(Math.PI);for(let j=0;j<3;j++)brushP(qPts(0,0,10+j*2,-12-j,22,-2+j*3,14),W_LEAF(6-j*1.5,.6),'rgba(70,18,10,'+(.22+j*.06)+')')}c.restore();
 if (MYTH_INK) {
   c.save(); c.globalCompositeOperation = 'source-atop';
   c.save(); c.rotate(t*.6);
   for (let i=0;i<2;i++) {
      c.rotate(Math.PI);
      mythBrush(-4,2, 15,-14, 23,4, 9, 'rgba(59,15,9,.8)');
      mythBrush(3,2, 22,-10, 20,10, 4, 'rgba(92,28,12,.62)');
   }
   c.restore();
   c.restore();
 }
 c.fillStyle=rgrad(0,0,0,9,[[0,'rgba(50,10,6,.55)'],[1,'rgba(50,10,6,0)']]);c.beginPath();c.arc(0,0,9,0,TAU);c.fill();
 c.fillStyle='rgba(255,255,230,.5)';c.beginPath();c.ellipse(-12,-18,7,4,-.6,0,TAU);c.fill();
 // 囊口的褶
 c.strokeStyle='rgba(80,20,10,.55)';c.lineWidth=1.2;for(let i=0;i<5;i++){c.beginPath();c.moveTo(-10+i*5,-31);c.quadraticCurveTo(-11+i*5,-36,-8+i*4,-40);c.stroke()}
 c.restore();c.restore();if(st)stunStars(0,-52,t,3,18)}
function huiWen(x,y,s){c.beginPath();let px=x,py=y,len=2.4*s,dir=0;c.moveTo(px,py);for(let i=0;i<8;i++){const d=[[1,0],[0,1],[-1,0],[0,-1]][dir];px+=d[0]*len;py+=d[1]*len;c.lineTo(px,py);dir=(dir+1)%4;if(i%2)len+=2.4*s}c.stroke()}
function bKui(s,t){if(MYTH_INK)return mx4.drum(s,t);const b=s.b||{},f=s.face||1,fx=s.flinch>0,el=(b.el||0)>.05,st=s.st,dead=st==='dead';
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
 if (MYTH_INK) {
   c.save(); c.clip(); c.globalCompositeOperation = 'source-atop';
   mythEdge(D, 2);
   poly([-49,-6,-44,-19,-20,-26,31,-24,39,-14,33,-5,-7,-9], 'rgba(13,25,30,.65)');
   mythBrush(-41,-20, -37,-33, -8,-31, 6,Lt);
   mythBrush(-19,-29, 13,-48, 24,-35, 8,Lt);
   mythBrush(-42,-1, -2,11, 32,-4, -7, 'rgba(23,37,45,.42)');
   mythBrush(37,3,5,18,-36,8,-4,'rgba(227,241,234,.3)');
   c.restore();
 }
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
 if (MYTH_INK) {
   c.save(); c.clip(); c.globalCompositeOperation = 'source-atop';
   mythEdge(D, 1.6);
   poly([-8,-9, 3,-12, 17,-8, 10,2, 2,3, -4,0], D);
   poly([-6,0, 6,4, 12,1, 5,8, 15,7, 15,12, 1,11], Lt);
   poly([7,6, 17,-8, 24,-6, 26,3, 21,-2, 16,12, 11,14], M);
   mythBrush(17,-10,23,-4,24,3, -4,Lt);
   c.restore();
 }
 c.fillStyle=fx?'#c05a40':'#a5b5b8';c.beginPath();c.moveTo(20,4);c.quadraticCurveTo(36,2,35,14);c.quadraticCurveTo(34,22,22,21);c.quadraticCurveTo(16,14,20,4);c.fill();
 if (MYTH_INK) {
   c.save(); c.clip(); c.globalCompositeOperation = 'source-atop';
   mythEdge(D, 1.3);
   mythBrush(21,6,28,3,33,7,-4,'rgba(252,240,217,.5)');
   c.restore();
 }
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
 if (MYTH_INK) {
   c.save(); c.clip(); c.globalCompositeOperation = 'source-atop';
   mythEdge(Q, 1.4);
   poly([1,0, 24,-6, 48,-9, 64,-3, 43,9, 33,6, 21,10, 2,6], near ? Q2 : Q);
   for (let j=0;j<5;j++) {
     const x=64-j*7.5, y=-3+j*4;
     mythBrush(x-28,y-5,x-13,y-8,x,y, 7,near?'#94cdba':Q2);
     mythBrush(x-25,y-4,x-13,y,x-1,y, -4,Q);
   }
   mythBrush(1,-3,24,-18,52,-9, -6,'rgba(221,229,195,.48)');
   c.restore();
 }
 c.strokeStyle='#b3392b';c.lineWidth=1.6;for(let i=0;i<3;i++){c.beginPath();c.moveTo(10+i*12,-4+i);c.quadraticCurveTo(20+i*12,-10+i,28+i*12,-4+i*2);c.stroke()}
 for(let i=0;i<4;i++){const u=i/3,x2=62-u*28,y2=-7+u*14,h=9+Math.sin(t*12+i)*3;c.fillStyle='rgba(255,140,50,.85)';c.beginPath();c.moveTo(x2-3,y2);c.quadraticCurveTo(x2+h*.6,y2-3,x2+h,y2+1);c.quadraticCurveTo(x2+h*.5,y2+3,x2-3,y2+3);c.fill()}
 c.restore()}
function bBifang(s,t){if(MYTH_INK)return mx4.crane(s,t);const b=s.b||{},f=s.face||1,fx=s.flinch>0,st=s.st,dive=st==='diving'||st==='dive',land=st==='peck'||st==='stun',fl=Math.sin(t*(land?3:7));
 const Q=fx?'#9a3020':'#2f5f5a',Q2=fx?'#c05a40':'#4f8a7e',D='#16201e';c.save();c.scale(f,1);c.lineCap='round';
 if(st==='diving'&&b.sx!==undefined){const a=Math.atan2(b.sy-b.y,(b.sx-b.x)*f);c.rotate(clamp(a,-1.2,1.2)*.8)}
 glow(0,0,58,'rgba(255,140,60,.25)');
 bfWing(-4,-6,dive?-2.75:-2.05+fl*.55,0,Q,Q2,t);
 for(let i=0;i<5;i++){const a=Math.PI-.25+i*.13+Math.sin(t*4+i)*.08;tuft(-16,2,a,26+i*3,5,D,.2)}
 for(let i=0;i<3;i++){const a=Math.PI-.1+i*.15,x=-16+Math.cos(a)*36,y=2+Math.sin(a)*36,h=10+Math.sin(t*10+i)*3;c.save();c.translate(x,y);c.rotate(a+Math.PI/2);c.fillStyle='rgba(240,110,40,.85)';c.beginPath();c.moveTo(-3,0);c.quadraticCurveTo(-2,-h*.6,0,-h);c.quadraticCurveTo(2,-h*.6,3,0);c.fill();c.fillStyle='rgba(255,220,120,.9)';c.beginPath();c.moveTo(-1.4,0);c.quadraticCurveTo(0,-h*.5,1.4,0);c.fill();c.restore()}
 if(land){stroke2(0,10,4,26,1,40,4,2.5,D);c.strokeStyle=D;c.lineWidth=2;for(const a of[-.4,0,.5]){c.beginPath();c.moveTo(1,40);c.lineTo(1+Math.sin(a)*10+4,40+Math.cos(a)*3);c.stroke()}}
 else{stroke2(-2,9,-14,17,-28,15,3.2,2,D)}
 c.fillStyle=lgrad(0,-14,0,14,[[0,Q],[1,Q2]]);c.beginPath();c.ellipse(0,0,22,13,-.15,0,TAU);c.fill();
 if (MYTH_INK) {
   c.save(); c.clip(); c.globalCompositeOperation = 'source-atop';
   mythEdge(D, 1.6);
   mythBrush(-19,3,-1,14,20,0,-7,'#9dbba4');
   c.restore();
 }
 c.strokeStyle='#b3392b';c.lineWidth=2;for(let i=0;i<3;i++){c.beginPath();c.arc(-8+i*9,-1,5,.3,2.6);c.stroke()}
 const hx=dive?34:22,hy=dive?-8:-32;brushP(cPts(14,-6,26,-14,8,-24,hx,hy,14),W_TAPER(8,6),Q);
 if (MYTH_INK) {
   c.save(); c.globalCompositeOperation = 'source-atop';
   brushP(cPts(14,-6,26,-14,8,-24,hx,hy,14),W_TAPER(2.8,1.6),'#a8d0ba');
   c.restore();
 }
 c.fillStyle=Q;c.beginPath();c.arc(hx,hy,7.5,0,TAU);c.fill();for(let i=0;i<4;i++)tuft(hx-3,hy-5,-2.4-i*.22+Math.sin(t*5)*.1,9+i*2,3,'#c0392b',.2);
 c.fillStyle='#f2efe6';c.beginPath();c.moveTo(hx+5,hy-3);c.lineTo(hx+(st==='peck'?30:32),hy+(st==='peck'?10:3));c.lineTo(hx+5,hy+3);c.closePath();c.fill();c.strokeStyle='rgba(28,25,21,.5)';c.lineWidth=.8;c.stroke();
 if (MYTH_INK) {
   c.save(); c.globalCompositeOperation = 'source-atop';
   poly([hx-6,hy-3, hx+4,hy-4, hx+5,hy, hx+1,hy+2], D);
   mythBrush(hx-5,hy+2,hx,hy+7,hx+5,hy+1,-5,'#c1d9c1');
   poly([hx+5,hy, hx+(st==='peck'?30:32),hy+(st==='peck'?10:3), hx+5,hy+3], '#968b70');
   c.restore();
 }
 mEye(hx+2,hy-1.5,2.6,1.6,0,true);
 bfWing(4,-8,dive?-2.85:-1.9+fl*.6,1,Q,Q2,t);
 if(st==='stun')stunStars(hx,hy-16,t);c.restore()}
function bFeiniu(s,t){if(MYTH_INK)return mx4.pest(s,t);const f=s.face||1,fx=s.flinch>0,st=s.st,run=st==='run'||st==='charge',tl=st==='tail',dead=st==='dead';
 const D=fx?'#5a1a12':'#1c2018',M=fx?'#9a3020':'#3d4434',Lt=fx?'#c05a40':'#6f7a60';c.save();c.scale(f,1);c.lineCap='round';
 glow(0,-6,90,'rgba(140,170,80,.22)');
 // 蛇尾：从臀后翘起，一节一节
 const tw=Math.sin(t*2.4)*8,ta=tl?1:0;const tp=cPts(-46,-8,-80,-10+tw-ta*30,-96+ta*30,-46-ta*20,-70+ta*60,-64-ta*10+tw*.5,22);
 brushP(tp,W_TAPER(13,3),'#2a3322');c.strokeStyle='rgba(160,180,120,.55)';c.lineWidth=1;for(let i=2;i<tp.length-2;i+=2){const p=tp[i];c.beginPath();c.arc(p[0],p[1],3.5,0,Math.PI);c.stroke()}
 {const e=tp[tp.length-1],e2=tp[tp.length-3],a=Math.atan2(e[1]-e2[1],e[0]-e2[0]);c.save();c.translate(e[0],e[1]);c.rotate(a);c.fillStyle='#2a3322';c.beginPath();c.ellipse(4,0,7,4.5,0,0,TAU);c.fill();c.fillStyle='#d9e06a';c.beginPath();c.arc(6,-1.5,1.3,0,TAU);c.fill();c.strokeStyle='#b3392b';c.lineWidth=1;c.beginPath();c.moveTo(10,0);c.lineTo(15,-2);c.moveTo(12,0);c.lineTo(15,2);c.stroke();c.restore()}
 const k=run?Math.sin(t*22)*7:0;stroke2(18,10,22,24,20+k,40,14,8,D);stroke2(-30,8,-36,22,-32-k,40,15,8,D);
 c.fillStyle=lgrad(0,-34,0,22,[[0,D],[.5,M],[1,Lt]]);c.beginPath();c.moveTo(-50,-2);c.bezierCurveTo(-52,-22,-30,-32,-8,-30);c.bezierCurveTo(14,-34,34,-30,42,-16);c.bezierCurveTo(48,-4,42,14,28,18);c.bezierCurveTo(8,24,-24,22,-40,16);c.bezierCurveTo(-52,12,-54,6,-50,-2);c.fill();
 if (MYTH_INK) {
   c.save(); c.clip(); c.globalCompositeOperation = 'source-atop';
   mythEdge(D, 2);
   mythBrush(-44,-14,-10,-36,34,-19, -13, 'rgba(117,138,90,.5)');
   poly([-41,-12,-30,-18,-20,-13,-9,-17,2,-12,17,-17,32,-14,18,-12,6,-6,-9,-12,-22,-7,-30,-12], D);
   mythBrush(-45,7,-14,12,30,5, -8, 'rgba(221,217,158,.34)');
   mythBrush(16,-23,40,-22,38,7, -14, D);
   c.restore();
 }
 c.fillStyle='rgba(120,140,90,.35)';for(let i=0;i<6;i++){c.beginPath();c.ellipse(-36+i*13,-8+(i%2)*10,5,3,0,0,TAU);c.fill()}
 if (MYTH_INK) {
   c.save(); c.globalCompositeOperation = 'source-atop';
   for (let i=0;i<6;i++) {
     const x=-36+i*13, y=-8+(i%2)*10;
     mythBrush(x-5,y,x,y-4,x+5,y, 3,'#8a965d');
     ell(x,y,2.6,1.5, D);
   }
   c.restore();
 }
 stroke2(10,12,14,26,12-k,40,13,8,M);stroke2(-22,10,-26,24,-24+k,40,14,8,M);
 c.fillStyle=INK;for(const x of[12-k,20+k,-24+k,-32-k]){c.beginPath();c.ellipse(x+2,41,6,3,0,0,TAU);c.fill()}
 // 白首
 c.save();c.translate(44,-14);c.rotate(run?.25:tl?-.15:Math.sin(t*2)*.05);
 stroke2(-2,-12,-10,-30,4,-38,5,1.5,'#d8d2bc');stroke2(4,-12,0,-28,14,-34,4.5,1.4,'#cfc8b0');
 c.fillStyle=lgrad(0,-16,0,20,[[0,'#f2eee2'],[.6,'#d9d3c0'],[1,'#a8a290']]);c.beginPath();c.moveTo(-10,-12);c.bezierCurveTo(6,-20,22,-14,28,-2);c.bezierCurveTo(33,8,32,18,22,21);c.bezierCurveTo(12,24,2,18,-4,12);c.bezierCurveTo(-12,6,-14,-6,-10,-12);c.fill();
 if (MYTH_INK) {
   c.save(); c.clip(); c.globalCompositeOperation = 'source-atop';
   mythEdge(D, 1.8);
   poly([-10,-8, 5,-12, 0,-5, 3,2, 11,6, 18,4, 13,10, 3,9, -5,3, 2,4], '#9b937e');
   poly([0,-4, 9,-10, 18,-6, 20,-2, 12,4, 6,4], D);
   mythBrush(1,11,12,14,21,10, -6, '#f2eee2');
   mythBrush(12,16,22,19,29,15,-3,'#584d3b');
   poly([20,-7,22,1,25,5,20,6], '#9d9682');
   c.restore();
 }
 c.fillStyle='#8a8676';c.beginPath();c.ellipse(26,12,4,5,.3,0,TAU);c.fill();c.fillStyle=INK;c.beginPath();c.ellipse(28,11,1.3,2,.3,0,TAU);c.fill();
 if(!dead){glow(10,-2,16,'rgba(200,220,90,.7)');c.fillStyle='#f4f0c0';c.beginPath();c.ellipse(10,-2,7,5.2,0,0,TAU);c.fill();c.fillStyle=st==='breath'?'#b3392b':'#6a7a20';c.beginPath();c.arc(11,-2,3.4,0,TAU);c.fill();c.fillStyle=INK;c.beginPath();c.ellipse(11.4,-2,1,2.8,0,0,TAU);c.fill()}
 else{c.strokeStyle=INK;c.lineWidth=2;c.beginPath();c.moveTo(5,-6);c.lineTo(15,2);c.moveTo(15,-6);c.lineTo(5,2);c.stroke()}
 c.strokeStyle='#6a6656';c.lineWidth=2.4;c.beginPath();c.moveTo(1,-9);c.quadraticCurveTo(10,-13,19,-7);c.stroke();
 if(st==='breath'){c.fillStyle='#2a1a12';c.beginPath();c.ellipse(22,19,6,3,0,0,TAU);c.fill();glow(30,18,14,'rgba(140,170,80,.6)')}
 c.restore();if(st==='stun')stunStars(40,-52,t);c.restore()}
function kunBody(t,k){c.fillStyle=lgrad(0,-26,0,26,[[0,'#16222c'],[.55,'#2c4452'],[1,'#c9d6dc']]);c.beginPath();c.moveTo(70,0);c.bezierCurveTo(64,-24,30,-30,-10,-26);c.bezierCurveTo(-40,-22,-60,-10,-70,-2);c.bezierCurveTo(-60,8,-40,22,-10,24);c.bezierCurveTo(30,26,62,20,70,0);c.fill();
 if (MYTH_INK) {
   c.save(); c.clip(); c.globalCompositeOperation = 'source-atop';
   mythEdge('#142432', 2.5);
   mythBrush(-64,-4,-19,-35,43,-20, -13, '#3c5b6a');
   mythBrush(-41,6,-10,13,39,11, -11, '#bccfd5');
   mythBrush(29,-22,53,-19,62,-9, -7, '#9cafbe');
   mythBrush(27,-19,50,-7,24,17, 15, '#111c26');
   mythBrush(27,-16,44,-4,22,15, 6, '#a1b7c3');
   c.restore();
 }
 c.strokeStyle='rgba(200,220,230,.25)';c.lineWidth=1;for(let i=0;i<7;i++)for(let j=0;j<3;j++){c.beginPath();c.arc(-46+i*13+(j%2)*6,-14+j*9,6,-.6,.6);c.stroke()}
 const tw=Math.sin(t*3)*8;c.fillStyle='#16222c';c.beginPath();c.moveTo(-66,-2);c.quadraticCurveTo(-86,-14+tw,-100,-32+tw);c.quadraticCurveTo(-90,-4,-100,26+tw);c.quadraticCurveTo(-84,10+tw,-66,4);c.fill();
 c.beginPath();c.moveTo(-6,-25);c.quadraticCurveTo(4,-46,22,-40);c.quadraticCurveTo(14,-30,16,-24);c.fill();c.beginPath();c.moveTo(10,16);c.quadraticCurveTo(2,34+tw*.5,-12,36);c.quadraticCurveTo(-4,24,-2,18);c.fill();
 glow(46,-8,14,'rgba(255,220,140,.7)');c.fillStyle='#f6e6b0';c.beginPath();c.arc(46,-8,5,0,TAU);c.fill();c.fillStyle=INK;c.beginPath();c.arc(47.5,-8,2.4,0,TAU);c.fill();
 c.strokeStyle='#16222c';c.lineWidth=2.4;c.beginPath();c.moveTo(66,4);c.quadraticCurveTo(56,8,48,6);c.stroke();
 for(const sd of[-1,1]){const w=Math.sin(t*2+sd)*8;brushP(qPts(62,3,76,10+w,96,4+sd*12+w),W_TAPER(2.4,.6),'#16222c')}}
function pengWing(t,a,near){c.save();c.rotate(a);c.fillStyle=lgrad(0,0,110,0,[[0,near?'#2c4452':'#1c2c38'],[1,near?'#4e6a7a':'#2c4452']]);c.beginPath();c.moveTo(0,-8);c.quadraticCurveTo(50,-30,112,-14);
 for(let i=0;i<7;i++){const u=i/6;c.lineTo(112-u*60+6,-14+u*26+10);c.lineTo(112-u*60-6,-14+u*26+3)}c.lineTo(0,10);c.closePath();c.fill();
 if (MYTH_INK) {
   c.save(); c.clip(); c.globalCompositeOperation = 'source-atop';
   mythEdge('#142432', 2);
   for (let i=0;i<7;i++) {
     const x=118-i*10,y=-4+i*4.3;
     mythBrush(x-51,y-12,x-21,y-13,x,y,11,near?'#7395a6':'#425e6a');
     mythBrush(x-51,y-12,x-22,y-1,x,y, -8,'#192d3c');
   }
   mythBrush(0,-6,46,-29,94,-16, -19,near?'#658696':'#385467');
   c.restore();
 }
 c.strokeStyle='rgba(220,235,240,.35)';c.lineWidth=1.2;for(let i=0;i<6;i++){c.beginPath();c.moveTo(14+i*14,-6+i*2);c.quadraticCurveTo(30+i*14,-14+i*2,46+i*12,-6+i*3);c.stroke()}c.restore()}
function bKunpeng(s,t){if(MYTH_INK)return mx4.peng(s,t);const b=s.b||{form:'change',wt:1.3},f=s.face||1,fx=s.flinch>0,st=s.st;c.save();c.scale(f,1);c.lineCap='round';if(fx)c.filter='brightness(1.4) sepia(.4)';
 if(b.form==='kun'){c.rotate((b.ang||0));kunBody(t);if(st==='bite'||st==='flop'){c.fillStyle='#2a0a06';c.beginPath();c.moveTo(70,0);c.lineTo(52,-8);c.lineTo(52,8);c.fill();fangs([56,60,64],-4,4)}if(st==='flop')stunStars(40,-34,t);c.restore();return}
 const k=b.form==='change'?clamp(1-(b.wt||0)/2.6,0,1):1;
 if(k<1){c.save();c.globalAlpha*=1-k*.8;kunBody(t);c.restore()}
 const fl=Math.sin(t*(st==='diving'?2:3.2));const sc=.3+k*.7;c.save();c.scale(sc,sc);
 pengWing(t,-2.2+fl*.35,0);
 for(let i=0;i<6;i++)tuft(-24,6,Math.PI-.4+i*.16+Math.sin(t*3+i)*.06,40+i*4,7,'#16222c',.2);
 c.fillStyle=lgrad(0,-20,0,20,[[0,'#16222c'],[1,'#3a5464']]);c.beginPath();c.ellipse(0,0,34,18,-.12,0,TAU);c.fill();
 if (MYTH_INK) {
   c.save(); c.clip(); c.globalCompositeOperation = 'source-atop';
   mythEdge('#16222c',2);
   for (let j=0;j<3;j++) mythBrush(20-j*9,3,9-j*9,14,-5-j*9,10,-7,'#7395a6');
   c.restore();
 }
 brushP(qPts(24,-8,40,-20,50,-22),W_TAPER(16,12),'#1c2c38');c.fillStyle='#1c2c38';c.beginPath();c.arc(52,-22,11,0,TAU);c.fill();for(let i=0;i<4;i++)tuft(48,-30,-2.5-i*.25,14+i*3,4,'#16222c',.2);
 if (MYTH_INK) {
   c.save(); c.globalCompositeOperation = 'source-atop';
   poly([42,-23, 53,-31, 60,-28, 61,-22, 56,-19, 40,-17, 50,-21], '#101a22');
   poly([26,-6, 40,-16, 56,-20, 48,-16, 53,-16, 47,-15, 52,-15, 39,-13], '#7395a6');
   mythBrush(42,-25,47,-31,60,-27,3,'#b2c4c4');
   c.restore();
 }
 c.fillStyle='#d9c48a';c.beginPath();c.moveTo(60,-26);c.quadraticCurveTo(76,-24,76,-14);c.quadraticCurveTo(70,-18,61,-17);c.closePath();c.fill();mEye(55,-25,3,1.8,0,st==='dive'||st==='diving');
 if (MYTH_INK) {
   c.save(); c.globalCompositeOperation = 'source-atop';
   poly([61,-22, 72,-21, 75,-16, 68,-18, 61,-17], '#96794b');
   c.restore();
 }
 pengWing(t,-1.9+fl*.4,1);
 if(st==='stun')stunStars(52,-44,t);c.restore();c.restore()}
function bGonggong(s,t){if(MYTH_INK)return mx4.storm(s,t);const f=s.face||1,fx=s.flinch>0,st=s.st,rush=st==='rush'||st==='ram',dead=st==='dead';const SK=fx?'#c05a40':'#5e8590',SK2=fx?'#7a2a1a':'#3a5a66',SC='#1d3438';
 c.save();c.scale(f,1);c.lineCap='round';
 const co=[];for(let i=0;i<=34;i++){const u=i/34,a=Math.PI*.15+u*TAU*1.2,r=1-.42*u;co.push([-6+Math.cos(a)*50*r,32+Math.sin(a)*13*r+Math.sin(t*2+i*.4)*1.2])}co.reverse();
 brushP(qPts(-92,8+Math.sin(t*3)*4,-80,26,co[0][0],co[0][1]),W_TAPER(3,12),SC);brushP(co,u=>12+u*12,SC);brushP(co,u=>(12+u*12)*.35,'rgba(90,140,130,.45)');
 if (MYTH_INK) {
   c.save(); c.globalCompositeOperation = 'source-atop';
   for(let i=3;i<co.length-1;i+=3) {
     const [x,y]=co[i], [u,v]=co[i+1], d=5/(Math.hypot(v-y,u-x)||1);
     const dx=(v-y)*d, dy=(x-u)*d;
     poly([x+dx,y+dy, u,v, x-dx,y-dy, x,y], '#688e8a');
   }
   c.restore();
 }
 c.strokeStyle='rgba(180,220,210,.35)';c.lineWidth=1;for(let i=1;i<co.length-1;i+=3){const p=co[i];c.beginPath();c.arc(p[0],p[1],4,.2,2.8);c.stroke()}
 c.save();c.rotate(rush?.3:st==='spit'?-.1:Math.sin(t*1.6)*.04);
 brushP(cPts(0,14,-4,0,4,-20,0,-36,10),W_TAPER(26,22),SC);
 if (MYTH_INK) {
   c.save(); c.clip(); c.globalCompositeOperation = 'source-atop';
   mythBrush(-9,9, -2,-6, -6,-27, 7, '#496c6e');
   for(let i=0;i<4;i++) {
     const y=-20+i*8;
     poly([-9,y, 0,y+3, 10,y, 0,y+6], '#42666b');
   }
   c.restore();
 }
 c.fillStyle=lgrad(-16,-56,16,-24,[[0,SK2],[.5,SK],[1,SK2]]);c.beginPath();c.moveTo(-18,-50);c.quadraticCurveTo(0,-58,18,-50);c.quadraticCurveTo(20,-36,10,-22);c.lineTo(-10,-22);c.quadraticCurveTo(-20,-36,-18,-50);c.fill();
 if (MYTH_INK) {
   c.save(); c.clip(); c.globalCompositeOperation = 'source-atop';
   mythEdge(SC,1.6);
   poly([-17,-45, -6,-40, 0,-40, 6,-40, 17,-45, 12,-38, 3,-37, 3,-30, 10,-34, 8,-25, -7,-25,-10,-34,-3,-30,-3,-37,-13,-38], SK2);
   mythBrush(-17,-49,-6,-53,0,-46, -7,'#8ab0b1');
   mythBrush(0,-46,6,-53,17,-49, -7,'#8ab0b1');
   c.restore();
 }
 c.strokeStyle='rgba(20,40,44,.5)';c.lineWidth=1.2;c.beginPath();c.moveTo(-10,-42);c.quadraticCurveTo(0,-38,10,-42);c.moveTo(0,-38);c.lineTo(0,-26);c.stroke();
 const aw=st==='flood'||st==='flood2'?-1:st==='spit'?.3:0;stroke2(-16,-48,-30,-40+aw*20,-36,-26+aw*34,7,5,SK2);stroke2(16,-48,30,-40+aw*20,38,-28+aw*34,7,5,SK);
 if (MYTH_INK) {
   c.save(); c.globalCompositeOperation = 'source-atop';
   stroke2(-16,-48,-30,-40+aw*20,-36,-26+aw*34,2.6,1.3, SK);
   stroke2(16,-48,30,-40+aw*20,38,-28+aw*34,2.5,1.3,'#8ab0b1');
   c.restore();
 }
 if(st==='flood'||st==='flood2'){for(const x of[-36,38]){glow(x,-60,16,'rgba(120,190,220,.7)')}}
 c.fillStyle=lgrad(0,-82,0,-56,[[0,SK],[1,SK2]]);c.beginPath();c.ellipse(2,-68,11,13,0,0,TAU);c.fill();
 if (MYTH_INK) {
   c.save(); c.clip(); c.globalCompositeOperation = 'source-atop';
   mythEdge(SC,1.6);
   poly([-7,-73, 2,-71, 11,-74, 11,-68, 7,-66, 3,-68,-2,-66,-7,-68], SC);
   poly([-6,-65, -1,-64, -4,-63, 1,-60, 0,-57], '#a5cac4');
   poly([3,-69,6,-65,2,-65], '#a5cac4');
   c.restore();
 }
 for(let i=0;i<9;i++){const a=-Math.PI/2+(i-4)*.32,w=Math.sin(t*6+i)*.18;tuft(2+Math.cos(a)*8,-72+Math.sin(a)*9,a-.9+w,18+(i%3)*7,5,i%2?'#c0392b':'#8a1f14',.3)}
 if(!dead){mEye(7,-70,3,1.7,0,true);mEye(-2,-70,2.6,1.5,0,true)}c.strokeStyle='#14262a';c.lineWidth=2;c.beginPath();c.moveTo(-5,-75);c.lineTo(2,-73);c.moveTo(4,-73);c.lineTo(11,-75);c.stroke();
 c.fillStyle='#14262a';c.beginPath();c.ellipse(5,-61,4,st==='spit'||rush?3:1.2,0,0,TAU);c.fill();
 c.restore();if(st==='dazed'||st==='stun')stunStars(2,-92,t);c.restore()}
