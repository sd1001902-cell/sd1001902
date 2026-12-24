/* 猎人、刺客的橙装画面：折返箭、远程飞刃、三影处决。随后是十种小触发共用的画法。 */
{
  const ink='#1a192a';
  KH_OR_ART.arrow=[96,34,(c,P)=>{
    P('M-40 -1.6H26V1.6H-40Z','#e9dcc0',ink,2.4);
    P('M22 -8L46 0L22 8L28 0Z','#cfe9df',ink,2.6);P('M24 -5L43 -.5L28 0Z','#ffffff');
    for(const k of [-1,1]){P('M-44 0L-38 '+k*11+'L-22 '+k*9+'L-14 0Z','#5f8f86',ink,2.2);P('M-40 '+k*2+'L-35 '+k*9+'L-23 '+k*7.5+'L-18 '+k*2+'Z','#eaf7ee');P('M-36 '+k*2+'L-32 '+k*8+'M-29 '+k*2+'L-25 '+k*8,null,'#8fbfb0',1.3)}
  }];
  // 青丘飞刃：弯刃加一截粉缨
  KH_OR_ART.knife=[84,58,(c,P)=>{
    P('M-14 -3Q-30 -13 -39 -4Q-31 -3 -30 3Q-37 6 -36 14Q-23 13 -14 4Z','#e89ab0',ink,2.2);P('M-15 -1Q-28 -8 -35 -4Q-27 -1 -26 3Q-22 4 -15 2Z','#ffdfe0');
    P('M-15 -5L-4 -5L-4 5L-15 5Z','#c99a4e',ink,2.2);
    P('M-6 -9L-1 -9L-1 9L-6 9Z','#f0d9a0',ink,2);
    P('M-1 -6Q22 -10 40 -24Q38 4 10 11Q2 11 -1 7Z','#a9b9cf',ink,2.8);P('M1 -4Q22 -8 38 -20Q26 -4 1 2Z','#f6fbff');P('M12 7Q30 1 37 -14Q34 -2 12 7Z','#6f819e')
  }];
  // 一记刀光，两头尖
  KH_OR_ART.cut=[168,40,(c,P)=>{P('M-80 6Q-10 -20 80 -8Q0 2 -80 6Z','#f0a9bd','#4a1f33',3);P('M-66 3Q-6 -14 74 -8Q0 -3 -66 3Z','#fffaf6')}];
  KH_OR_ART.shade=[104,100,(c,P)=>{
    c.scale(1.08,1.08);const hue='#b9a2e8';
    P('M24 3Q4 16 36 27L30 17L18 10L42 7L26 2Z','#7d7aa0',hue,1.5);
    P('M-11 -9L15 -12L22 2L15 10L21 19L33 30L16 28L3 18L-22 31L-35 31L-20 20L-16 10L-43 16L-31 3L-40 3Z',ink,hue,2);
    P('M-17 6L-32 11L-10 -5L10 -4L-3 8L5 12L-15 25L-6 11Z','#6b4f8c');
    P('M-25 4L-11 -15L-7 -28L6 -36L22 -31L30 -15L23 -3L11 1L-3 -4Z','#3a2f5c',hue,2.2);P('M-15 -3L-6 -19L7 -32L16 -30L3 -23L3 -9Z','#6f5a9c');
    P('M3 -17L18 -27L28 -16L23 -6L14 -3L5 -6Z',ink,hue,1.6);P('M8 -16L18 -13L16 -10L10 -11ZM25 -16L20 -13L21 -10L25 -12Z','#fff3c8');
    P('M-24 25L-4 4L4 1L13 6L25 4L16 13L7 10L-15 22Z','#6d6690',hue,1.7);
    P('M12 4L42 -10L29 4L17 10Z','#d9ccff',ink,2);P('M17 5L42 -10L32 -1Z','#ffffff')
  }];
}
// 折返箭：出手、绕过目标、从另一侧回到手里，走一个扁长的圈
KH_OR_DRAW.return=[.8,(c,g,q,Z,t,low,glow)=>{
  const [a,b0]=W2S(q.fx,q.fy),[x,y0]=W2S(q.x,q.y),b=b0-36*Z,y=y0-Math.min(56,khOrHigh(g,q))*Z,dx=x-a,dy=y-b,d=Math.hypot(dx,dy)||1,R=Math.atan2(dy,dx);
  const A=(d+74*Z)/2,B=Math.min(58*Z,d*.3)*(dx<0?1:-1),f=khOr01((.78-t)*8);
  // 先快后慢：0.2 秒到目标身后，再兜回来
  const go=t=>khOr01(t<.24?t/.24*.5:.5+(t-.24)/.42*.5),at=u=>{const th=u*TAU,l=A*(1-Math.cos(th)),h=B*Math.sin(th);return [a+Math.cos(R)*l-Math.sin(R)*h,b+Math.sin(R)*l+Math.cos(R)*h]};
  const u=go(t);
  c.save();c.lineCap='round';
  const n=low?5:12;
  for(let i=n;i>0;i--){
    const p=go(t-i*.017),r=go(t-(i-1)*.017);if(r<=p)continue;
    c.globalAlpha=f*(1-i/(n+1));c.beginPath();c.moveTo(...at(p));c.lineTo(...at(r));
    c.strokeStyle='#3f7d70';c.lineWidth=(7-5*i/n)*Z;c.stroke();if(!low){c.strokeStyle='#e4fff2';c.lineWidth=(3-2.4*i/n)*Z;c.stroke()}
  }
  c.restore();
  if(u<1){
    const [X,Y]=at(u),[X1,Y1]=at(Math.min(1,u+.012)),[X0,Y0]=at(Math.max(0,u-.012));
    khOrStamp(c,'arrow',X,Y,Z*.92,f*khOr01(t*30),Math.atan2(Y1-Y0,X1-X0));glow(X,Y,40*Z,'cyan',.5*f)
  }
  khOrGlint(c,x,y,Z*1.7,(t-.13)/.24,.5);khOrGlint(c,x,y,Z*1.2,(t-.33)/.2,.1)
}];
// 远程处决：飞刃打着转甩过去，拖三条狐尾，落点划开一刀
KH_OR_DRAW.knife=[.66,(c,g,q,Z,t,low,glow)=>{
  const [a,b0]=W2S(q.fx,q.fy),[x,y0]=W2S(q.x,q.y),b=b0-38*Z,y=y0-khOrHigh(g,q)*Z,dx=x-a,dy=y-b,rad=Math.atan2(dy,dx),dir=dx<0?-1:1,fly=.15,k=khOr01(t/fly);
  const fade=khOr01((.42-t)*4);
  c.save();c.lineCap='round';
  for(let i=0;i<(low?1:3);i++){
    const h=(i-1)*17*Z,m=Math.max(0,k-.62),tail=khOr01((t-.09)/.3);
    if(tail>=k)break;
    const at=u=>{const w=Math.sin(u*Math.PI*2+i*2)*h*.35+h*Math.sin(u*Math.PI);return [a+dx*u-Math.sin(rad)*w,b+dy*u+Math.cos(rad)*w]};
    for(const [col,w] of [['#8e3f5c',8],['#f2a7bb',4.6],['#fff1ec',1.6]]){
      c.strokeStyle=col;c.globalAlpha=fade*(i===1?.95:.6);c.lineWidth=w*Z*(i===1?1:.66);
      c.beginPath();c.moveTo(...at(tail));for(let j=1;j<=8;j++)c.lineTo(...at(tail+(k-tail)*j/8));c.stroke();if(low&&w>5)break
    }
  }
  c.restore();
  if(t<fly+.03)khOrStamp(c,'knife',a+dx*k,b+dy*k,Z*1.02,1,rad*0+dir*t*34,dir);
  const v=(t-fly)/.36;if(v<0||v>1)return;
  const w=khOrOut(v);
  khOrStamp(c,'cut',x,y,Z*(.7+.55*w),1.2-v,rad-.72*dir,1,1-.6*v);khOrStamp(c,'cut',x,y,Z*(.55+.6*w),(1.1-v)*khOr01(v*9-.6),rad+.75*dir,-1,1-.6*v);
  khOrBeat(q,v,2.6,8,'red',140,40);khOrGlint(c,x,y,Z*2,v*1.4,.3);glow(x,y,86*Z,'red',.5*(1-v))
}];
// 影步后的处决：三个影子从三面扑到一处，交错三刀
KH_OR_DRAW.shadow=[.8,(c,g,q,Z,t,low,glow)=>{
  const [x,y0]=W2S(q.x,q.y),y=y0-Math.min(54,khOrHigh(g,q))*Z,k=khOr01((t-.05)/.24),d=(112*(1-k*k)-8)*Z,a=khOr01(t*16)*khOr01((.44-t)*7),v=(t-.27)/.48;
  for(let i=0;i<3;i++){
    const r=-Math.PI/2+i*TAU/3,s=Math.cos(r)>.1?-1:1;
    if(a>0){
      if(!low&&k<1)khOrStamp(c,'shade',x+Math.cos(r)*(d+26*Z),y+Math.sin(r)*(d+26*Z)*.8,Z*.78,a*.35,-.2*s,s);
      khOrStamp(c,'shade',x+Math.cos(r)*d,y+Math.sin(r)*d*.8,Z*.84,a,-.2*s,s)
    }
    const w=v-i*.09;if(w>0&&w<.62){const p=khOrOut(w/.3);khOrStamp(c,'gash',x,y,Z*(.6+.6*p),1.3-w*2.1,-.62+i*1.05,i%2?-1:1,1-w)}
  }
  if(v>0&&v<1){khOrBeat(q,v,3,10,'violet',160,40);khOrGlint(c,x,y,Z*2.6,v*1.5,.2);glow(x,y,104*Z,'violet',.7*(1-v))}
}];
