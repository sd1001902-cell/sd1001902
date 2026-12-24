/* 朱雀翎羽、玄冥寒髓、九霄雷环。轮廓先描深色边，再叠两三层平色，低画质也认得出。 */
{
  // 一根焰羽：从根部往 +x 长，尖端往上勾。rows 是由外到内的几层颜色
  const plume=(c,len,wid,hook,fill,edge,lw)=>{
    c.beginPath();c.moveTo(0,-wid*.2);
    c.bezierCurveTo(len*.26,-wid,len*.7,-wid-hook*.25,len,-hook);
    c.bezierCurveTo(len*.84,wid*.1-hook*.35,len*.46,wid*.85,0,wid*.45);
    c.closePath();c.fillStyle=fill;c.fill();
    if(edge){c.strokeStyle=edge;c.lineWidth=lw;c.stroke()}
  };
  const mix=(a,b,k)=>a+(b-a)*k;
  // 展翅的朱雀，正面。翼尖八根、前臂七根，三层由红到金
  KH_OR_ART.phoenix=[292,244,(c,P)=>{
    const ink='#2a0c13';
    c.translate(0,5);
    // 尾羽三根，末端有眼斑
    for(const [x,rot,len,bend] of [[-7,2.12,86,-16],[7,1.02,86,16],[0,1.571,86,7]]){
      c.save();c.translate(x,24);c.rotate(rot);
      plume(c,len,12,bend,'#8d2520',ink,3);plume(c,len*.86,7.5,bend*.8,'#e0672c');plume(c,len*.62,3.6,bend*.4,'#ffcf6d');
      c.beginPath();c.ellipse(len*.83,-bend*.7,8.5,6,0,0,TAU);c.fillStyle='#ffcf6d';c.fill();c.strokeStyle=ink;c.lineWidth=1.6;c.stroke();
      c.beginPath();c.ellipse(len*.85,-bend*.72,4,3,0,0,TAU);c.fillStyle='#a3271f';c.fill();c.restore()
    }
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      const wing=(k,wid,fill,edge,lw)=>{
        for(let i=0;i<7;i++){
          const u=i/6;c.save();c.translate(mix(10,62,u),mix(-12,-44,u));c.rotate(mix(1.32,.5,u));
          plume(c,mix(46,62,u)*k,wid,7*k,fill,edge,lw);c.restore()
        }
        for(let i=7;i>=0;i--){
          const u=i/7;c.save();c.translate(62,-46);c.rotate(mix(-1.28,.42,u));
          plume(c,(58+30*Math.sin((u*.72+.22)*Math.PI))*k,wid,10*k,fill,edge,lw);c.restore()
        }
      };
      wing(1,11,'#8d2520',ink,3);wing(.8,8.4,'#cc4526','#6d1c1b',1.2);wing(.57,7,'#f28a35','#a5321f',1);wing(.34,5.6,'#ffcf6d');
      P('M5 -2Q18 -34 42 -44Q55 -52 68 -50Q72 -44 62 -40Q40 -34 24 -8Q14 4 6 10Z','#ffe39a',ink,2.4);
      P('M9 -4Q22 -30 44 -39Q54 -44 61 -45Q42 -36 24 -14Z','#fff6d2');
      c.restore()
    }
    P('M0 -30C-17 -20 -18 4 -10 24L0 44L10 24C18 4 17 -20 0 -30Z','#c43d25',ink,3);
    P('M0 -22C-11 -14 -12 4 -6 19L0 33L6 19C12 4 11 -14 0 -22Z','#f59a3d');
    P('M0 -12L-5 4L0 21L5 4Z','#fff0b4');
    // 冠羽和头，朝右
    for(const [rot,len] of [[-2.55,30],[-2.1,35],[-1.66,31]]){
      c.save();c.translate(-3,-57);c.rotate(rot);plume(c,len,5.5,-4,'#cc4526',ink,2.2);plume(c,len*.72,3,-3,'#ffcf6d');c.restore()
    }
    P('M-9 -24Q-15 -44 -9 -57Q-3 -69 8 -66Q16 -63 16 -55L29 -51L16 -47Q9 -46 9 -38Q10 -30 9 -24Z','#d9512a',ink,2.8);
    P('M-5 -25Q-10 -44 -4 -56Q2 -63 9 -60Q4 -52 4 -42Q4 -32 4 -25Z','#ffbf56');
    P('M14 -56L31 -51L15 -46Q19 -51 14 -56Z','#ffe9ae',ink,1.8);
    P('M3 -57L12 -55L7 -51Z','#fffdf0',ink,1.4)
  }];
  // 俯冲的朱雀，头朝 +x，双翼后掠
  KH_OR_ART.dive=[200,124,(c,P)=>{
    const ink='#2a0c13';
    c.translate(30,16);
    for(const [y,rot,len,bend] of [[6,2.93,90,10],[-2,3.3,96,-10],[2,3.12,112,-6]]){
      c.save();c.translate(-16,y);c.rotate(rot);plume(c,len,9,bend,'#8d2520',ink,2.8);plume(c,len*.8,5.6,bend*.7,'#ee7c31');plume(c,len*.5,2.8,0,'#ffd67a');c.restore()
    }
    const wing=(k,wid,fill,edge,lw,near)=>{
      for(let i=0;i<7;i++){
        const u=i/6;c.save();c.translate(near?mix(-12,8,u):mix(0,14,u),near?mix(-4,-16,u):6);c.rotate(near?mix(3.3,4.02,u):mix(2.86,2.2,u));
        plume(c,(near?mix(58,76,Math.sin(u*2.6)):mix(38,44,u))*k,wid,near?9:-6,fill,edge,lw);c.restore()
      }
    };
    wing(1,8.5,'#6f1b1c',ink,2.4);wing(.72,6,'#a93422');
    P('M36 -8Q20 -18 0 -14Q-24 -8 -34 3Q-14 17 10 14Q28 11 38 2Z','#c43d25',ink,3);
    P('M32 -4Q16 -10 -2 -6Q-18 -2 -26 4Q-6 11 10 8Q26 5 32 -4Z','#f59a3d');
    P('M28 -1Q12 -4 -10 4Q8 8 20 5Z','#fff0b4');
    wing(1,11,'#8d2520',ink,3,1);wing(.78,8.4,'#d5502a','#7a201c',1.1,1);wing(.52,6.4,'#ffb64c',0,0,1);
    P('M16 -15Q4 -24 -10 -9Q0 -4 14 -8Z','#ffe39a',ink,2);
    for(const [rot,len] of [[3.42,30],[3.76,27],[4.1,21]]){c.save();c.translate(42,-12);c.rotate(rot);plume(c,len,5,-3,'#e8692d',ink,2.1);c.restore()}
    P('M29 -9Q35 -20 47 -17L55 -11L71 -4L54 1Q44 8 33 3Z','#dd552b',ink,2.8);
    P('M53 -11L73 -4L53 1Q57 -5 53 -11Z','#ffe9ae',ink,1.8);
    P('M42 -12L52 -9L45 -6Z','#fffdf0',ink,1.2)
  }];
  // 炸开的一团火：一圈往外卷的火舌，四层
  KH_OR_ART.blast=[244,226,(c)=>{
    const tongue=(r0,r1,fill,edge,lw)=>{
      const n=13;c.beginPath();
      for(let i=0;i<n;i++){
        const a=i*TAU/n,w=TAU/n*.5,r=r1*(.8+.2*Math.cos(i*2.39)),pt=(ang,d)=>[Math.cos(ang)*d,Math.sin(ang)*d*.93];
        if(!i)c.moveTo(...pt(a-w,r0));
        c.quadraticCurveTo(...pt(a-w*.45,r*.74),...pt(a+.26,r));c.quadraticCurveTo(...pt(a+w*.72,r*.62),...pt(a+w,r0))
      }
      c.closePath();c.fillStyle=fill;c.fill();
      if(edge){c.strokeStyle=edge;c.lineWidth=lw;c.stroke()}
    };
    tongue(60,118,'#7d1f1e','#2a0c13',3.6);tongue(52,103,'#c94426');tongue(41,83,'#f28a35');tongue(28,61,'#ffcf6d');tongue(16,38,'#fff6d6')
  }];
  KH_OR_ART.ember=[34,18,(c)=>{plume(c,16,7,3,'#8d2520','#2a0c13',2);c.translate(-14,0);plume(c,30,6.5,4,'#d5502a','#2a0c13',1.8);plume(c,22,3.4,2,'#ffc65f')}];
  // 大冰凌，尖头朝 +x，断口在后。先暗面，再亮面，最后描棱线
  KH_OR_ART.ice=[286,112,(c,P)=>{
    const ink='#14263c';
    c.translate(134,0);
    for(const k of [-1,1]){
      c.save();c.scale(1,k);
      P('M-150 -14L-206 -40L-262 -50L-226 -31L-252 -26L-176 -6Z','#3d6787',ink,3);P('M-150 -14L-206 -40L-262 -50L-196 -22Z','#a9d3e4');
      P('M-196 -12L-240 -20L-270 -12L-236 -2Z','#33597a',ink,2.6);P('M-196 -12L-240 -20L-270 -12L-222 -10Z','#86b6cf');
      P('M-66 -17L-102 -41L-142 -46L-112 -28Z','#3d6787',ink,2.6);P('M-66 -17L-102 -41L-142 -46L-104 -30Z','#bfe2ee');
      c.restore()
    }
    P('M0 0L-44 -13L-150 -31L-196 -26L-232 -11L-214 2L-238 13L-190 29L-138 30L-46 13Z','#2c5376',ink,4.4);
    P('M0 0L-44 -13L-150 -31L-196 -26L-168 -8Z','#cfeaf3');
    P('M0 0L-168 -8L-196 -26L-232 -11L-214 2Z','#82b9d4');
    P('M0 0L-214 2L-238 13L-190 29L-150 12Z','#4f86ab');
    P('M0 0L-150 12L-190 29L-138 30L-46 13Z','#2f5c84');
    P('M-6 0L-100 -9L-176 -12L-120 -1Z','#f3fcff');
    P('M-20 3L-126 9L-160 17L-104 14Z','#79aecb');
    P('M0 0L-168 -8L-196 -26M-168 -8L-214 2M0 0L-150 12L-190 29M-60 -14L-92 -5M-128 -27L-140 -9M-92 9L-110 23',null,'#eefaff',1.3)
  }];
  // 路上顶起来的冰棱，底边在贴图下沿
  KH_OR_ART.thorn=[64,72,(c,P)=>{
    const ink='#14263c';
    c.translate(0,34);
    P('M-26 0L-24 -20L-14 -34L-10 0Z','#3d6787',ink,2.6);P('M-24 -20L-14 -34L-15 -6Z','#b7dcea');
    P('M8 0L15 -28L24 -40L26 0Z','#33597a',ink,2.6);P('M8 0L15 -28L24 -40L17 -4Z','#9ccbe0');
    P('M-14 0L-9 -46L3 -66L13 -38L14 0Z','#3f7097',ink,3);P('M-9 -46L3 -66L1 -8L-12 -2Z','#d9f1f8');P('M3 -66L13 -38L12 -2L1 -8Z','#5f97ba');
    P('M-30 1Q0 -9 30 1Q0 7 -30 1Z','#8dbfd6',ink,1.8)
  }];
  // 雷球：雷鼓上的涡纹，五瓣往里旋，外沿迸着电
  KH_OR_ART.orb=[108,108,(c,P)=>{
    const ink='#170d2b';
    for(let i=0;i<4;i++){c.save();c.rotate(i*TAU/4+.5);P('M28 -9L40 -12L37 -4L52 -3L38 5L41 11L28 9Z','#b99bf2',ink,2.4);P('M30 -5L38 -8L36 -2L46 -2L34 4Z','#f3ebff');c.restore()}
    c.beginPath();c.arc(0,0,35,0,TAU);c.fillStyle='#33205f';c.fill();c.strokeStyle=ink;c.lineWidth=4.4;c.stroke();
    for(let i=0;i<5;i++){
      c.save();c.rotate(i*TAU/5);
      P('M31 4A32 32 0 0 0 20 -24Q12 -16 14 -8Q20 -4 21 4Q25 8 31 4Z','#7a55c6');P('M29 -4A30 30 0 0 0 20 -21Q15 -14 17 -9Q24 -8 29 -4Z','#b595f3');c.restore()
    }
    c.beginPath();c.arc(0,0,14.5,0,TAU);c.fillStyle='#cdb4fb';c.fill();c.strokeStyle='#4a2f86';c.lineWidth=2.4;c.stroke();
    c.beginPath();c.arc(-1.5,-1.5,9,0,TAU);c.fillStyle='#fffdf4';c.fill()
  }];
  KH_OR_ART.chip=[34,16,(c,P)=>{P('M-15 1L-7 -6L15 0L-6 6Z','#45759a','#14263c',1.8);P('M-15 1L-7 -6L15 0L-5 -1Z','#d3ecf4')}];
  KH_OR_ART.star=[64,64,(c,P)=>{const d='M0 -30Q3 -4 26 0Q3 4 0 30Q-3 4 -26 0Q-3 -4 0 -30Z';P(d,'rgba(255,255,255,.34)');c.scale(.84,.84);P(d,'rgba(255,255,255,.5)');c.scale(.74,.74);P(d,'#ffffff')}];
}
KH_OR_DRAW.phoenix=[1.02,(c,g,q,Z,t,low,glow)=>{
  const [x,y0]=W2S(q.x,q.y),[a,b0]=W2S(q.px,q.py),h=khOrHigh(g,q),y=y0-h*Z,dir=x>=a?1:-1,S=1.02*Z;
  // 飞过来的炎爆已经画成火凤时直接炸开，否则先从施法者那边高处俯冲下来
  const crash=q.flown?.02:.17,v=t-crash;
  if(v<.05&&!q.flown){
    const f=khOr01(t/crash),k=f*f,X=x-dir*Math.min(250*Z,Math.hypot(x-a,y-b0)+60*Z)*(1-k),Y=y-104*Z*(1-k)**1.6;
    khOrStamp(c,'dive',X,Y,S*(.62+.42*k),khOr01(t*22)*khOr01((.05-v)*20),dir*(.5-.2*k),dir);
    glow(X,Y,64*Z,'fire',.8*khOr01(t*14))
  }
  if(v<0)return;
  khOrBeat(q,v,5,20,'fire',230,120,h);
  // 地上一圈气浪
  const w=khOrOut(v/.42);
  khOrRing(c,x,y0,(34+134*w)*Z,(8-6*w)*Z,'#ffa452',.85*(1-w));
  if(v<.5){
    const k=khOrOut(v/.3);
    khOrStamp(c,'blast',x,y,S*(.5+.86*k),khOr01((.5-v)*4),-.25+.4*k);
    khOrGlint(c,x,y,Z*4.2,v/.2,.4);glow(x,y,160*Z,'fire',.95*khOr01((.42-v)*3))
  }
  // 火里展翅升起，边升边散
  const f=khOr01(v/.82),open=khOrOut(v/.24);
  khOrStamp(c,'phoenix',x,y-(6+62*khOrOut(f))*Z,S*(.5+.5*open+.14*f),khOr01(v*18)*khOr01((.82-v)*2.5),0,dir*(.7+.3*open),.82+.18*open-.05*Math.sin(v*16));
  for(let i=0,n=low?4:10;i<n;i++){
    const r=i*2.39996+.4,d=(28+118*khOrOut(v/.8))*(.75+.25*Math.sin(i*5));
    khOrStamp(c,'ember',x+Math.cos(r)*d*Z,y+(Math.sin(r)*d*.72+60*v*v)*Z,Z*(1.1-.5*f),khOr01((.82-v)*2.6),r+v*2.6)
  }
}];
// 射线从施法位置出发，朝原方向一直到 640 码。画面里先把纵深压扁，再转角度
function khOrRay(q,Z,len=640,lift=36){
  const fx=q.fx??q.px,fy=q.fy??q.py,[x,y]=W2S(fx,fy),dx=q.x-fx,dy=(q.y-fy)*KY,d=Math.hypot(dx,dy);
  const flat=Math.hypot(dx,q.y-fy),rad=d>1?Math.atan2(dy,dx):q.face||0;
  return {x,y:y-lift*Z,rad,cos:Math.cos(rad),sin:Math.sin(rad),d:d*Z,end:(d>1?len*d/flat:len)*Z}
}
KH_OR_DRAW.spike=[1.62,(c,g,q,Z,t,low,glow)=>{
  // 跟内核里那一下走得一样快：目标三分之一秒内挨上，再穿到 640 码外
  const far=Math.hypot(q.x-q.fx,q.y-q.fy),speed=Math.max(720,Math.min(far,640)/.33),r=khOrRay(q,Z);
  const fly=790/speed,k=khOr01(t/fly),tip=k*(r.end+150*Z),L=262*Z,grow=Math.max(.12,Math.min(1,(tip-14*Z)/L));
  const at=(d,h=0)=>[r.x+r.cos*d,r.y+r.sin*d+h];
  // 冰凌过去，地上接连顶起冰棱，随后碎开
  const n=low?4:8;
  for(let i=0;i<n;i++){
    const d=r.end*(i+.75)/n,born=fly*d/(r.end+150*Z)+.02,v=t-born;if(v<0)continue;
    const side=i%2?1:-1,[X,Y]=at(d,36*Z+side*(9+i%3*4)*Z),up=khOrOut(v/.13),gone=khOr01((v-.42-.03*i)/.16);
    if(gone<1)khOrStamp(c,'thorn',X,Y-34*Z*up*(1-gone*.4),Z*(.82+.2*(i%3)),(1-gone),0,side,up*(1-gone*.4));
    if(gone>0&&gone<1||v<.2&&!low)for(let j=0;j<(low?1:3);j++){
      const w=gone>0?gone:v/.2,a=j*2.1+i;
      khOrStamp(c,'chip',X+Math.cos(a)*(10+30*w)*Z,Y-(20+34*Math.sin(w*2.4))*Z+Math.sin(a)*12*w*Z,Z*.8,1-w*.8,a+w*3)
    }
  }
  if(t<fly+.1){
    const a=khOr01(t*30)*khOr01((fly+.1-t)*12),[X,Y]=at(tip-L*.5*grow);
    // 身后拖白线
    c.save();c.lineCap='round';
    for(let i=0;i<(low?2:4);i++){
      const h=[-15,13,-4,24][i]*Z,b=Math.max(0,tip-L-(120+40*i)*Z*k),e=Math.max(b,tip-L*.8);
      c.strokeStyle='rgba(214,240,250,'+a*(.75-.13*i)+')';c.lineWidth=(3-i*.5)*Z;
      c.beginPath();c.moveTo(r.x+r.cos*b-r.sin*h,r.y+r.sin*b+r.cos*h);c.lineTo(r.x+r.cos*e-r.sin*h,r.y+r.sin*e+r.cos*h);c.stroke()
    }
    c.restore();
    khOrStamp(c,'ice',X,Y,Z,a,r.rad,grow,.3+.7*grow);
    glow(...at(tip-L*.4),95*Z,'ice',.5*a)
  }
  // 扎穿目标那一下
  const v=t-fly*r.d/(r.end+150*Z);
  if(v>=0&&v<.34){
    const w=khOrOut(v/.34),[X,Y]=at(r.d);
    khOrBeat(q,v,3.6,14,'ice',190,70);khOrGlint(c,X,Y,Z*3.4,v/.34,.5);glow(X,Y,120*Z,'ice',.8*(1-w));
    for(let i=0;i<(low?3:9);i++){const b=i*2.4;khOrStamp(c,'chip',X+Math.cos(b)*(16+62*w)*Z,Y+Math.sin(b)*(12+44*w)*Z,Z*1.1,1.1-w,b+w)}
  }
}];
// 小鲲衔着一根细冰凌，沿原来的路再游一遍
KH_OR_DRAW.echo=[.62,(c,g,q,Z,t,low)=>{
  const r=khOrRay(q,Z),k=khOr01(t/.5),a=khOr01(t*18)*khOr01((.6-t)*8),d=k*(r.end+30*Z);
  const at=(d,h=0)=>[r.x+r.cos*d-r.sin*h,r.y+r.sin*d+r.cos*h],hop=u=>-Math.sin(u*Math.PI*2.5)*11*Z;
  if(!low)for(let i=1;i<6;i++){
    const u=k-i*.034;if(u<0)continue;
    const [X,Y]=at(u*(r.end+30*Z),hop(u)+(i%2?7:-6)*Z);khOrStamp(c,'chip',X,Y,Z*(.95-.12*i),a*(.9-.13*i),r.rad+i)
  }
  const [X,Y]=at(d,hop(k)),rad=r.rad-Math.cos(k*Math.PI*2.5)*.22;
  khOrStamp(c,'ice',X+r.cos*70*Z,Y+r.sin*70*Z,Z*.46,a,rad,1,.62);
  const w=74*Z,flip=r.cos<0?-1:1;
  c.save();c.globalAlpha*=a;c.translate(X,Y);c.rotate(rad);c.scale(1,flip);c.drawImage(khOrSprite('mage1',3),-w/2,-w/2,w,w);c.restore()
}];
// 一道折线电光，外紫内白。seed 每隔几帧换一次，看着在跳
function khOrBolt(c,x,y,X,Y,seed,w,a=1){
  const n=6,dx=X-x,dy=Y-y,L=Math.hypot(dx,dy)||1,p=[];
  for(let i=0;i<=n;i++){
    const u=i/n,j=i&&i<n?Math.sin(seed*12.9+i*78.2)*Math.min(15*w,L*.13):0;
    p.push([x+dx*u-dy/L*j,y+dy*u+dx/L*j])
  }
  c.save();c.globalAlpha*=a;c.lineJoin='miter';
  for(const [col,k] of [['#2a1650',3.4],['#a57cf0',2.1],['#fbf5ff',.9]]){
    c.strokeStyle=col;c.lineWidth=k*w;c.beginPath();c.moveTo(...p[0]);for(const v of p)c.lineTo(...v);c.stroke()
  }
  c.restore()
}
// 雷球直线飞过，擦到近处的敌人就跳一道电
KH_OR_DRAW.orb=[.86,(c,g,q,Z,t,low,glow)=>{
  const r=khOrRay(q,Z),k=khOr01(t/.7),d=22*Z+k*(r.end-22*Z),a=khOr01(t*18)*khOr01((.84-t)*7),beat=Math.floor(t*22);
  const at=d=>[r.x+r.cos*d,r.y+r.sin*d],[X,Y]=at(d),S=Z*(.62+.34*khOr01(t*7));
  for(let i=low?1:4;i>0;i--){const [u,v]=at(Math.max(0,d-i*27*Z));khOrStamp(c,'orb',u,v,S*(1-.17*i),a*(.42-.08*i),-t*9+i)}
  khOrBolt(c,...at(Math.max(0,d-(low?90:170)*Z)),X,Y,beat,2.1*Z,a*.85);
  // 脚下一道影子，看得出它贴着地走
  c.fillStyle='rgba(20,10,36,'+.34*a+')';c.beginPath();c.ellipse(X,Y+36*Z,27*Z,27*Z*KY,0,0,TAU);c.fill();
  khOrStamp(c,'orb',X,Y,S,a,t*7);
  const near=[];
  for(const e of g.units){
    if(!khOrFoe(e))continue;
    const [ex,ey]=W2S(e.x,e.y),h=Math.min(60,utop(e)*.45)*Z,l=Math.hypot(ex-X,ey-h-Y);
    if(l<118*Z+e.r*Z)near.push([l,ex,ey-h])
  }
  near.sort((m,n)=>m[0]-n[0]);
  for(const [,ex,ey] of near.slice(0,low?1:3)){khOrBolt(c,X,Y,ex,ey,beat+ex,1.7*Z,a);if(!low)khOrStamp(c,'star',ex,ey,Z*(.55+.25*Math.sin(t*50)),a,beat)}
  glow(X,Y,96*Z,'violet',.48*a)
}];
