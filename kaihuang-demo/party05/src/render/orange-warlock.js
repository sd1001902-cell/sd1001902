/* 术士三件橙装。骨笛：几缕笛声飘向爆发键。禹鼎：脚下压出一只鼎影，攻速提高期间淡淡留着。
   腰牌：护体期间脚边亮起两盏引路灯。留着的那两样画在人物脚下（khWlCanvas.ground），这里只画触发的一下。 */
KH_OR_ART.wlNote=[34,40,(c,P)=>{
  P('M0 -17Q11 -17 11 -5Q11 4 7 8L9 15L3 11L0 17L-4 11L-9 14L-7 7Q-11 3 -11 -5Q-11 -17 0 -17Z','#c9a6ff','#2a1548',2.2);
  P('M-7 -6Q-4 -10 -1 -5Q-4 -1 -7 -6ZM7 -6Q4 -10 1 -5Q4 -1 7 -6Z','#2a1548');P('M-6 -13Q0 -16 6 -12Q-1 -13 -8 -4Z','#ffffff')
}];
KH_OR_ART.wlDing=[132,112,(c,P)=>{
  // 三足两耳，腹上一张兽面
  P('M-44 -20H44L38 18Q22 32 0 32Q-22 32 -38 18Z','#4f7a64','#14261f',4);
  P('M-34 20L-28 50H-18L-16 28ZM34 20L28 50H18L16 28ZM-6 32L-5 52H5L6 32Z','#3a5c4c','#14261f',3.4);
  P('M-34 -24V-46H-14V-24H-20V-39H-28V-24ZM34 -24V-46H14V-24H20V-39H28V-24Z','#5f8f76','#14261f',3);
  P('M-50 -28H50V-18H-50Z','#d8b062','#14261f',3);
  P('M-26 -8Q-14 -14 -6 -4Q-14 4 -24 0ZM26 -8Q14 -14 6 -4Q14 4 24 0Z','#ffb04a','#14261f',2);
  P('M0 -12L5 6L0 12L-5 6ZM-22 10Q0 20 22 10L18 18Q0 24 -18 18Z','#d8b062','#14261f',1.8);
  P('M-34 -10V4M34 -10V4M-40 -23H40',null,'#fff0c0',2)
}];
KH_OR_ART.wlGuide=[52,74,(c,P)=>{
  const g=c.createRadialGradient(0,2,2,0,2,26);g.addColorStop(0,'#5cf5b8b0');g.addColorStop(1,'#5cf5b800');c.fillStyle=g;c.fillRect(-26,-26,52,56);
  P('M0 -30V-20M-12 -16L-7 -22H7L12 -16Z','#c9a873','#17110f',2.6);
  P('M-11 -14H11L9 14L5 19H-5L-9 14Z','#17493b','#17110f',2.6);
  P('M0 12Q-9 10 -6 0Q-4 -5 1 -10Q3 -5 6 0Q9 10 0 12Z','#5cf5b8');P('M0 10Q-4 6 0 -2Q5 5 0 10Z','#f4fff4');
  P('M-10 14H10L6 21H-6Z','#c9a873','#17110f',2.2);P('M0 21V31',null,'#d8342a',2.6)
}];
KH_OR_DRAW.flute=[.7,(c,g,q,Z,t,low)=>{
  const [x0,y0]=khOrSelf(g,q),x=x0,y=y0-46*Z,b=typeof HUD!=='undefined'&&HUD.buff,dx=(b?.x??LW)-x,dy=(b?.y??LH)-y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,a=Math.atan2(dy,dx);
  const alpha=c.globalAlpha,go=Math.min(d*.62,150*Z);
  c.save();c.lineCap='round';
  // 三道弧形音波先张开，再朝爆发键收拢
  for(let i=0,n=low?1:3;i<n;i++){
    const k=khOr01((t-i*.09)/.5);if(!k||k>=1)continue;
    c.globalAlpha=alpha*Math.sin(k*PI)*.6;c.strokeStyle='#cbb0ff';c.lineWidth=(2.6-1.4*k)*Z;c.beginPath();c.arc(x+ux*go*k,y+uy*go*k,(24-15*k)*Z,a-.8,a+.8);c.stroke()
  }
  c.restore();
  for(let i=0,n=low?1:2;i<n;i++){const k=khOr01((t-.05-i*.12)/.5);if(k>0&&k<1)khOrStamp(c,'wlNote',x+ux*go*k-uy*Math.sin(k*7+i*2)*9*Z,y+uy*go*k+ux*Math.sin(k*7+i*2)*9*Z,Z*(.56-.22*k),.85*Math.sin(k*PI))}
},'small'];
KH_OR_DRAW.cauldron=[.9,(c,g,q,Z,t,low,glow)=>{
  if(!q.kept){q.kept=1;khWlCanvas.keep('ding',g.t+(q.dur>0?q.dur:.9))}
  const [x,y]=khOrSelf(g,{t:g.player.id}),f=khOr01((.8-t)*3);      // 事件报的是挨打的怪，鼎影在主人脚下
  khOrRing(c,x,y,(20+50*khOrOut(t/.5))*Z,(5-3.6*khOrOut(t/.24))*Z,'#ffce7a',1-khOr01(t/.55));
  if(!low)khOrGlint(c,x+46*Z,y-34*Z,Z*.8,(t-.1)/.4,.3);glow(x,y-30*Z,60*Z,'gold',.4*f)
},'small'];
KH_OR_DRAW.nightpass=[.8,(c,g,q,Z,t,low,glow)=>{
  if(!q.kept){q.kept=1;khWlCanvas.keep('guide',g.t+(q.dur>0?q.dur:KH_WL.shell.dur))}
  const [x,y]=khOrSelf(g,{t:g.player.id}),k=khOrOut(t/.4);
  khOrRing(c,x,y,(14+30*k)*Z,(4-2.6*k)*Z,'#8dffce',1-khOr01(t/.6));glow(x,y-20*Z,56*Z,'green',.35*khOr01((.6-t)*3))
},'small'];
