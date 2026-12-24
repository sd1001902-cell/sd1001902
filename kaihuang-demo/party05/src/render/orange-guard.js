/* 战士、圣骑士、牧师的橙装画面：血刃横扫、圣光锤弹跳、免死光盾、灵体与青莲、圣击回光、魂灯。 */
{
  const ink='#2a1a14',deep='#2b0a12';
  // 血浪：一道朝 +x 的大弯月，外沿翻着五朵浪头，顺着挥刀的方向卷
  KH_OR_ART.wave=[224,308,(c,P)=>{
    c.translate(-44,0);
    const at=(a,r)=>[Math.cos(a)*r,Math.sin(a)*r],end=1.72;
    const body=(R,thick,fill,edge,lw,hook)=>{
      c.beginPath();c.moveTo(...at(-end,R-4));
      const n=5;
      for(let i=0;i<n;i++){
        const a=-end+2*end*(i+.12)/n,b=-end+2*end*(i+1)/n,k=.62+.38*Math.sin((i+.7)/n*Math.PI);
        c.quadraticCurveTo(...at(a,R+3),...at(a+.16,R+hook*k*.5));
        // 浪头：往外拱起，尖端往回卷一个小钩
        c.bezierCurveTo(...at(a+.24,R+hook*k*1.12),...at(a+.46,R+hook*k*1.22),...at(a+.54,R+hook*k*.62));
        c.quadraticCurveTo(...at(a+.44,R+hook*k*.86),...at(a+.36,R+hook*k*.5));
        c.quadraticCurveTo(...at(a+.4,R+2),...at(b,R))
      }
      for(let i=0;i<=22;i++){const a=end-2*end*i/22;c.lineTo(...at(a,R-thick*Math.cos(a/end*Math.PI/2)**.75))}
      c.closePath();c.fillStyle=fill;c.fill();
      if(edge){c.strokeStyle=edge;c.lineWidth=lw;c.stroke()}
    };
    body(112,58,'#7a1526',deep,5,34);body(110,42,'#b92433',0,0,27);body(108,25,'#e8504a',0,0,18);
    const line=(R,a,b,col,lw)=>{c.beginPath();c.arc(0,0,R,a,b);c.strokeStyle=col;c.lineWidth=lw;c.stroke()};
    line(107,-1.32,1.36,'#ffc7ad',4.2);line(107,-1.05,1.08,'#fff4e6',1.9);
    line(80,-1.0,.7,'#e8504a',2.6);line(68,-.62,.9,'#b92433',2.6)
  }];
  KH_OR_ART.blood=[30,22,(c,P)=>{P('M13 0Q6 -8 -4 -6Q-13 -3 -13 1Q-12 8 -3 7Q6 6 13 0Z','#b92433',deep,2.4);P('M4 -2Q-4 -5 -9 0Q-3 -1 4 -2Z','#ff9b84')}];
  // 圣光锤，锤头居中，转起来不偏
  KH_OR_ART.hammer=[100,100,(c,P)=>{
    c.rotate(-.42);
    P('M-5 8L-6 40L0 44L6 40L5 8Z','#8a5a2c',ink,3);P('M-5 18L5 23M-5 27L5 32',null,'#e7bb67',2.4);
    P('M-31 -22L31 -22L31 8L-31 8Z','#64758f',ink,3.6);P('M-31 -22L31 -22L31 -13L-31 -13Z','#b9cbdb');P('M-31 1L31 1L31 8L-31 8Z','#43526b');
    P('M-41 -27L-27 -27L-27 13L-41 13Z','#d9a040',ink,3.2);P('M27 -27L41 -27L41 13L27 13Z','#d9a040',ink,3.2);
    P('M-39 -25L-29 -25L-29 -15L-39 -15ZM29 -25L39 -25L39 -15L29 -15Z','#ffe7a4');
    P('M0 -21L10 -7L0 7L-10 -7Z','#fff3c4',ink,2.2);P('M0 -15L5 -7L0 1L-5 -7Z','#ffb63c')
  }];
  // 曙光盾：半轮日头从盾心升起
  KH_OR_ART.aegis=[140,168,(c,P)=>{
    const rim='M0 -76Q30 -60 60 -62Q64 8 0 76Q-64 8 -60 -62Q-30 -60 0 -76Z';
    P(rim,'#c98a2c',ink,5);
    P('M0 -66Q28 -52 51 -53Q53 6 0 64Q-53 6 -51 -53Q-28 -52 0 -66Z','#fff0b0');
    P('M0 -60Q26 -47 46 -47Q48 4 0 57Q-48 4 -46 -47Q-26 -47 0 -60Z','#e8a83c');
    c.save();c.clip(new Path2D('M0 -60Q26 -47 46 -47Q48 4 0 57Q-48 4 -46 -47Q-26 -47 0 -60Z'));
    for(let i=0;i<9;i++){const a=Math.PI+(i+.5)*Math.PI/9;c.beginPath();c.moveTo(0,8);c.lineTo(Math.cos(a-.09)*90,8+Math.sin(a-.09)*90);c.lineTo(Math.cos(a+.09)*90,8+Math.sin(a+.09)*90);c.closePath();c.fillStyle='#fff0b0';c.fill()}
    P('M-60 8H60V70H-60Z','#a8651f');P('M-44 16H44M-34 27H34M-22 38H22',null,'#ffd77a',3);
    c.beginPath();c.arc(0,8,23,Math.PI,0);c.closePath();c.fillStyle='#fffdf0';c.fill();c.strokeStyle=ink;c.lineWidth=2.6;c.stroke();
    c.beginPath();c.arc(0,8,15,Math.PI,0);c.closePath();c.fillStyle='#ffc552';c.fill();c.restore();
    P('M-52 -52Q-28 -51 -6 -63',null,'#fffef4',4);
    P('M0 -76L9 -64L0 -52L-9 -64Z','#fffef4',ink,2.6)
  }];
  KH_OR_ART.shard=[44,40,(c,P)=>{P('M-18 8L-4 -17L19 -6L6 16Z','#e8a83c',ink,2.8);P('M-18 8L-4 -17L19 -6L-2 -1Z','#fff0b0');P('M-2 -1L19 -6L6 16Z','#c07c26')}];
  KH_OR_ART.rays=[300,300,(c)=>{
    for(let i=0;i<14;i++){
      const a=i*TAU/14,l=i%2?104:146,w=i%2?.05:.075;c.beginPath();c.moveTo(Math.cos(a-w*2.2)*18,Math.sin(a-w*2.2)*18);c.lineTo(Math.cos(a)*l,Math.sin(a)*l);c.lineTo(Math.cos(a+w*2.2)*18,Math.sin(a+w*2.2)*18);
      c.closePath();c.fillStyle=i%2?'#ffe08a':'#fff6d4';c.fill()
    }
  }];
  // 青莲：外圈八瓣、内圈五瓣、莲心。dim 是没点亮的底子
  const lotus=(P,dim)=>{
    const o=dim?'#142a2a':'#12302e',a=dim?'#2f4a48':'#2f8d7b',b=dim?'#3f5f5b':'#63c6a4',d=dim?'#567774':'#c9f5dc';
    for(const k of [-1,1]){
      P('M0 24Q'+k*40+' 30 '+k*60+' 8Q'+k*34+' 2 0 24Z',a,o,3);P('M0 24Q'+k*34+' 22 '+k*60+' 8Q'+k*36+' 28 0 24Z',b);
      P('M0 24Q'+k*48+' 14 '+k*48+' -20Q'+k*14+' -10 0 24Z',a,o,3);P('M0 24Q'+k*34+' 6 '+k*48+' -20Q'+k*46+' 12 0 24Z',b);
    }
    for(const k of [-1,1]){P('M0 24Q'+k*36+' -2 '+k*24+' -38Q'+k*-2+' -20 0 24Z',b,o,3);P('M0 24Q'+k*24+' -6 '+k*24+' -38Q'+k*34+' -2 0 24Z',dim?'#4b6d68':'#9be6c6')}
    P('M0 25Q-24 -10 0 -48Q24 -10 0 25Z',b,o,3);P('M0 25Q-6 -10 0 -48Q24 -10 0 25Z',dim?'#567774':'#dcfbe8');
    P('M-24 25Q0 35 24 25Q14 40 0 41Q-14 40 -24 25Z',a,o,2.6)
  };
  KH_OR_ART.lotus=[132,104,(c,P)=>{c.translate(0,4);lotus(P,0);P('M0 -14Q-8 2 0 14Q8 2 0 -14Z','#fff3b8','#c98a2c',1.8)}];
  KH_OR_ART.bud=[132,104,(c,P)=>{c.translate(0,4);lotus(P,1)}];
  KH_OR_ART.petal=[26,18,(c,P)=>{P('M-11 0Q-2 -9 12 -2Q3 8 -11 0Z','#63c6a4','#12302e',2);P('M-9 0Q0 -5 10 -2Q0 1 -9 0Z','#dcfbe8')}];
  // 光柱：左右往里亮，往上淡掉
  KH_OR_ART.pillar=[96,300,(c)=>{
    const g=c.createLinearGradient(-48,0,48,0);
    for(const [k,a] of [[0,0],[.2,.16],[.36,.62],[.5,.95],[.64,.62],[.8,.16],[1,0]])g.addColorStop(k,'rgba(214,255,232,'+a+')');
    c.fillStyle=g;c.fillRect(-48,-150,96,300);
    c.globalCompositeOperation='destination-out';
    const v=c.createLinearGradient(0,-150,0,150);v.addColorStop(0,'rgba(0,0,0,1)');v.addColorStop(.55,'rgba(0,0,0,.12)');v.addColorStop(.94,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.8)');
    c.fillStyle=v;c.fillRect(-48,-150,96,300)
  }];
  KH_OR_ART.lamp=[80,124,(c,P)=>{
    P('M-24 -20L-12 -31L0 -44L12 -31L24 -20L19 26L0 39L-19 26Z','#453452','#dbae65',3);
    P('M-30 -12Q-12 -31 0 -29Q12 -31 30 -12L19 -15H-19Z M-24 30L-18 22H18L24 30Z','#70517c','#dbae65',2);
    P('M0 18Q-21 8 -5 -1L-7 7L5 -9Q18 13 0 18Z','#e6c9ff','#fff0ff',2);P('M0 34V57M-9 35L-11 47M9 35L11 47',null,'#dbae65',3)
  }];
  KH_OR_ART.soul=[62,84,(c,P)=>{P('M-27 9Q-28 -6 3 -39Q0 -17 26 -11Q38 20 2 37Z','#85658c','#33203f',3);P('M-11 13L-2 -12L12 11L2 25Z','#f0d6ee')}];
}
KH_OR_DRAW.wave=[.62,(c,g,q,Z,t,low,glow)=>{
  const [x,y]=W2S(q.px,q.py),a=len2(q.x-q.px,q.y-q.py)>6?Math.atan2(q.y-q.py,q.x-q.px):q.face||0,k=khOrOut(t/.3),fade=khOr01((.6-t)*4.2)*khOr01(t*30);
  khOrBeat(q,t-.09,3,8,'red',150,60);
  c.save();c.translate(x,y-30*Z);c.scale(Z,Z*.74);c.rotate(a);
  const R=.78+.5*k,turn=-1.15+1.5*k;
  const arc=(ang,s,al)=>{c.save();c.rotate(ang);khOrStamp(c,'wave',44*s,0,s,al);c.restore()};
  if(!low){arc(turn-.62*(1-k*.6),R*.94,fade*.26);arc(turn-.3*(1-k*.6),R*.97,fade*.45)}
  arc(turn,R,fade);
  for(let i=0,n=low?4:10;i<n;i++){
    const b=-1.2+2.4*(i+.5)/n,v=khOr01((t-.05-.012*i)/.42);if(!v)continue;
    const d=118*R+(26+i*7%30)*khOrOut(v);khOrStamp(c,'blood',Math.cos(b)*d,Math.sin(b)*d+26*v*v,1.15-.5*v,(1-v)*1.4,b+.9)
  }
  c.restore();
  glow(x+Math.cos(a)*70*Z,y-30*Z+Math.sin(a)*50*Z,120*Z,'red',.5*fade)
}];
// 圣光锤一跳一跳地砸过去。path 每一站记着几时出发、几时到（见 khOrCanvas.pulse）
KH_OR_DRAW.bounce=[1.5,(c,g,q,Z,t,low,glow)=>{
  const P=q.path,pos=P.map(p=>{const [x,y]=W2S(p.x,p.y);return [x,y-p.h*Z]});
  const spot=(i,f)=>{const [x,y]=pos[i-1],[X,Y]=pos[i],l=Math.hypot(X-x,Y-y);return [x+(X-x)*f,y+(Y-y)*f-Math.sin(f*Math.PI)*Math.min(46*Z,l*.3)]};
  let head=null;
  c.save();c.lineJoin=c.lineCap='round';
  // 走过的折线慢慢淡掉
  for(let i=1;i<P.length;i++){
    const f=khOr01((t-P[i].s)/(P[i].e-P[i].s)),a=khOr01(1-(t-P[i].e)/.42);
    if(f>0&&(t<P[i].e||i===P.length-1))head=[...spot(i,f),f,pos[i][0]>=pos[i-1][0]?1:-1];
    if(!f||!a)continue;
    for(const [col,w] of [['#7a4a16',6],['#ffd25e',3.4],['#fffbe2',1.3]]){
      c.globalAlpha=a*.9;c.strokeStyle=col;c.lineWidth=w*Z;c.beginPath();c.moveTo(...spot(i,0));
      for(let j=1;j<=8;j++)c.lineTo(...spot(i,f*j/8));c.stroke();if(low)break
    }
  }
  c.restore();
  for(let i=1;i<P.length;i++){
    const v=(t-P[i].e)/.34;if(v<0||v>1)continue;const [x,y]=pos[i],w=khOrOut(v);
    khOrGlint(c,x,y,Z*1.9,v,.4);khOrRing(c,x,y+P[i].h*Z,(16+46*w)*Z,3*(1-w)+.6,'#ffdf8a',1-w);glow(x,y,80*Z,'gold',.7*(1-v));
    if(!low)for(let j=0;j<4;j++){const b=j*1.57+i;khOrStamp(c,'shard',x+Math.cos(b)*(12+38*w)*Z,y+Math.sin(b)*(9+28*w)*Z,Z*.42,1-w,b+w*4)}
  }
  if(head&&t<q.end+.16)khOrStamp(c,'hammer',head[0],head[1],Z*(.72+.12*Math.sin(head[2]*Math.PI)),khOr01((q.end+.16-t)*9),head[3]*t*21,head[3])
}];
KH_OR_DRAW.dawn=[1.12,(c,g,q,Z,t,low,glow)=>{
  const pop=.26,v=t-pop;
  if(v<0){q.x=g.player.x;q.y=g.player.y}      // 炸开之前护着人走，炸开后留在原地
  const [x,y]=v<0?khOrSelf(g,q):W2S(q.x,q.y),Y=y-40*Z;
  khOrStamp(c,'rays',x,Y,Z*(.5+.75*khOrOut(t/.5)),.62*khOr01(t*14)*khOr01((.8-t)*2.4),t*.5);
  glow(x,Y,150*Z,'gold',.55*khOr01((.72-t)*2.4));
  if(v<.13){
    const k=khOrOut(t/.13),w=khOr01(v/.13);
    khOrStamp(c,'aegis',x,Y,Z*((1.62-.62*k)+.42*w),khOr01(t*16)*(1-w));
    if(t>.12&&t<pop+.08){
      // 盾上裂开几道光
      c.save();c.translate(x,Y);c.scale(Z,Z);c.globalAlpha*=khOr01((t-.12)*12);c.strokeStyle='#fffef0';c.lineWidth=3.2;c.lineJoin='miter';
      c.beginPath();c.moveTo(-4,-60);c.lineTo(8,-32);c.lineTo(-7,-10);c.lineTo(10,16);c.lineTo(-2,56);c.moveTo(8,-32);c.lineTo(38,-40);c.moveTo(-7,-10);c.lineTo(-42,-2);c.moveTo(10,16);c.lineTo(34,24);c.stroke();c.restore()
    }
  }
  if(v<0)return;
  khOrBeat(q,v,4.6,18,'gold',210,90,40);
  const k=khOrOut(v/.6),f=1-khOr01(v/.8);
  khOrRing(c,x,y,(24+138*k)*Z,(9-7*k)*Z,'#ffd66e',f);khOrRing(c,x,y,(16+96*k)*Z,(4-3*k)*Z,'#fff8d8',f);
  khOrGlint(c,x,Y,Z*3.8,v/.32);khOrGlint(c,x,Y,Z*1.9,v/.32,.785);
  for(let i=0,n=low?6:14;i<n;i++){
    const a=i*2.39996,d=(18+(92+i%4*17)*k),s=.66+.12*(i%4);
    khOrStamp(c,'shard',x+Math.cos(a)*d*Z,Y+(Math.sin(a)*d*.78+74*v*v)*Z,Z*s*(1-.35*k),f*1.5,a+v*(i%2?7:-6))
  }
}];
// 化成灵体那一下：脚下青莲绽开，几瓣往上飘。之后的样子见 khOrGhost
KH_OR_DRAW.spirit=[.95,(c,g,q,Z,t,low,glow)=>{
  const [x,y]=W2S(q.x,q.y),k=khOrOut(t/.4),f=khOr01((.92-t)*2.6);
  khOrRing(c,x,y,(12+92*k)*Z,(6-4*k)*Z,'#8ff0cc',1-k*.9);
  khOrStamp(c,'lotus',x,y-10*Z,Z*(.4+.72*k),f,0,1,.62);
  khOrStamp(c,'pillar',x,y-104*Z,Z*.72,.7*khOr01(t*10)*khOr01((.55-t)*3),0,.9);
  glow(x,y-34*Z,110*Z,'green',.6*khOr01((.7-t)*2));
  for(let i=0,n=low?3:8;i<n;i++){const a=i*TAU/n+t*1.6,d=(30+34*k)*Z;khOrStamp(c,'petal',x+Math.cos(a)*d,y-(14+70*t+i%3*9)*Z+Math.sin(a)*d*.5,Z*.95,f,a+t*3)}
}];
// 站起来：一道光柱从脚下冲上去
KH_OR_DRAW.rise=[1.25,(c,g,q,Z,t,low,glow)=>{
  const [x,y]=W2S(q.x,q.y),k=khOrOut(t/.22),f=khOr01((1.2-t)*1.7),w=.55+.75*k-.35*khOr01((t-.5)/.7);
  khOrBeat(q,t-.04,2.4,14,'green',110,150);
  khOrRing(c,x,y,(14+120*khOrOut(t/.6))*Z,(8-6*khOrOut(t/.6))*Z,'#a8f7d8',1-khOr01(t/.7));
  khOrStamp(c,'lotus',x,y-4*Z,Z*(.7+.55*k),f,0,1,.5);
  khOrStamp(c,'pillar',x,y-(150*k-6)*Z*1.1,Z*1.1,f,0,w*1.25,k);khOrStamp(c,'pillar',x,y-(150*k-6)*Z*1.1,Z*1.1,f*.9,0,w*.5,k);
  glow(x,y-60*Z,150*Z,'green',.55*f);glow(x,y-30*Z,90*Z,'white',.5*khOr01((.5-t)*2.4));
  c.save();c.globalAlpha*=f;c.strokeStyle='#f4fff6';c.lineCap='round';
  for(let i=0;i<(low?3:7);i++){const u=(t*1.5+i*.37)%1,X=x+Math.sin(i*2.4)*26*Z*w,Y=y-(10+240*u)*Z;c.globalAlpha=f*Math.sin(u*Math.PI);c.lineWidth=(1.4+i%3*.7)*Z;c.beginPath();c.moveTo(X,Y);c.lineTo(X,Y-(22+i%3*12)*Z);c.stroke()}
  c.restore();
  for(let i=0,n=low?4:10;i<n;i++){const a=i*2.4+t*2,u=khOr01(t/1.1);khOrStamp(c,'petal',x+Math.cos(a)*(20+46*u)*Z,y-(8+(90+i%4*30)*u)*Z+Math.sin(a)*12*Z,Z*1.05,f,a+t*4)}
}];
// 圣击打中，几道细光飞回队友身上
KH_OR_DRAW.atone=[.74,(c,g,q,Z,t,low,glow)=>{
  const [a,b0]=W2S(q.path[0].x,q.path[0].y),b=b0-q.path[0].h*Z,f=khOr01(t/.44),tail=khOr01((t-.16)/.44);
  c.save();c.lineCap='round';
  for(let i=1;i<q.path.length;i++){
    const p=q.path[i],u=g.byId?.[p.t],[x,y0]=W2S(u?.alive?u.x:p.x,u?.alive?u.y:p.y),y=y0-38*Z,mx=(a+x)/2,my=Math.min(b,y)-(46+i%3*20)*Z;
    const at=k=>[(1-k)**2*a+2*k*(1-k)*mx+k*k*x,(1-k)**2*b+2*k*(1-k)*my+k*k*y];
    if(tail<1)for(const [col,w] of [['#a8741f',3.6],['#ffe9a6',1.7]]){
      c.strokeStyle=col;c.lineWidth=w*Z;c.globalAlpha=.9;c.beginPath();c.moveTo(...at(tail));for(let j=1;j<=9;j++)c.lineTo(...at(tail+(f-tail)*j/9));c.stroke();if(low)break
    }
    c.globalAlpha=1;
    if(f<1)khOrStamp(c,'star',...at(f),Z*.32,1,t*9);
    const v=(t-.42)/.3;if(v>=0&&v<1){khOrGlint(c,x,y,Z*.8,v,.785*v);khOrRing(c,x,y0,(10+18*v)*Z,1.8*Z,'#ffe08a',1-v);glow(x,y,34*Z,'gold',.6*(1-v))}
  }
  c.restore()
}];
KH_OR_DRAW.lamp=[1.08,(c,g,q,Z,t,low,glow)=>{
  const [x,y0]=W2S(q.x,q.y),y=y0-(khOrHigh(g,q)+22)*Z,k=khOr01((t-.28)/.78);
  if(t<.62)khOrStamp(c,'lamp',x,y-12*khOrOut(t/.3)*Z,Z*(.72+.3*khOrOut(t/.45)),khOr01((.62-t)*4)*khOr01(t*14),.18*Math.sin(t*20));
  glow(x,y,96*Z,'violet',.7*khOr01((.6-t)*2.4));
  if(t<.28)return;
  khOrBeat(q,t-.28,2.6,10,'violet',150,50,(khOrHigh(g,q)+22));khOrGlint(c,x,y,Z*2.8,k*1.9,.3);
  for(let i=0,n=low?3:7;i<n;i++){const a=TAU*i/n+k*.5;khOrStamp(c,'soul',x+Math.cos(a)*(20+78*k)*Z,y+(Math.sin(a)*(14+42*k)-14*k)*Z,Z*(.56-.16*k),(1-k)*1.8,a+1.57)}
}];
/* 牧师的灵体：人变淡、头顶一朵青莲、脚下一圈光，直到站起来或时间到。青莲由下往上亮，亮满就能站起来，脚下的圈是剩余时间。
   剩几秒、攒了几成读 u.khOr 和那件的 hud，读不到就按事件报来的那一刻算。队友化成灵体只把人画淡。 */
function khOrGhost(g,u){
  const s=u?.khOr;
  if(!u?.alive||s?.key!=='priest0')return null;
  const me=u===g.player,left=(Number.isFinite(s.until)?s.until:me?khOrCanvas.spirit():0)-g.t;
  if(!(left>0))return null;
  return {left,got:me?khOr01(+KH_ORX.priest0?.hud?.(g,u,s)?.fraction||0):0}
}
const khOrGhostA=q=>q.left<3?.62+.38*Math.cos(q.left*9):1;
function khOrGhostRing(c,g,p,Z,low){
  const q=khOrGhost(g,p);if(!q)return;
  const [x,y]=W2S(lerp(p.px??p.x,p.x,khOrAl),lerp(p.py??p.y,p.y,khOrAl)),a=khOrGhostA(q),t=g.t;
  c.save();c.globalAlpha*=.3*a;c.fillStyle='#4fc9a0';c.beginPath();c.ellipse(x,y,38*Z,38*Z*KY,0,0,TAU);c.fill();c.restore();
  khOrRing(c,x,y,38*Z,5.4*Z,'#17403a',.85*a);khOrRing(c,x,y,38*Z,2.8*Z,'#a6f7d6',a,-PI/2,-PI/2+TAU*khOr01(q.left/10));
  if(!low)for(let i=0;i<6;i++){const r=i*TAU/6+t*.9;khOrStamp(c,'petal',x+Math.cos(r)*47*Z,y+Math.sin(r)*47*Z*KY,Z*.62,.9*a,r+1.57)}
}
function khOrGhostLotus(c,g,p,Z,low){
  const q=khOrGhost(g,p);if(!q)return;
  const t=g.t,[x,y0]=W2S(lerp(p.px??p.x,p.x,khOrAl),lerp(p.py??p.y,p.y,khOrAl)),y=y0-(107+3*Math.sin(t*2.6))*Z,S=Z*.52,a=khOrGhostA(q),h=88*S*q.got;
  khOrStamp(c,'bud',x,y,S,.95*a);
  if(h>0){c.save();c.beginPath();c.rect(x-68*S,y+47*S-h,136*S,h);c.clip();khOrStamp(c,'lotus',x,y,S,a);c.restore()}
  if(low)return;
  LIGHTS.push({x,y,r:44*Z,c:'green',a:.3*a});
  for(let i=0;i<3;i++){const u=(t*.55+i/3)%1;khOrStamp(c,'petal',x+Math.sin(u*5+i*2)*17*Z,y0-(12+64*u)*Z,Z*.55,Math.sin(u*Math.PI)*.8*a,u*6+i)}
}
