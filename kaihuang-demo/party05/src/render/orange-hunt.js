/* 猎人、刺客的橙装画面：折返箭、远程飞刃、三影处决。小触发共用的画法在 orange-marks.js。 */
{
  const ink='#1a192a';
  // 追风猎氅，箭簇上的鹰喙和两片可以分别合拢的风羽
  KH_OR_ART.arrow=[136,52,(c,P)=>{
    P('M-63 -1L-46 -5L-54 -13L-12 -5L-17 0L-12 5L-54 13L-46 5Z','#69cfbf',ink,2.7);
    P('M-58 0L-20 -3L-8 0L-20 3Z','#effffc');
    P('M-42 -4L24 -6L47 0L24 6L-42 4Z','#e9d08c',ink,2.4);
    P('M-33 1L28 -3L19 3Z','#b17028');
    P('M-24 0L-40 -9L3 -5Q18 -21 34 -12Q51 -13 59 0L39 3L33 12L6 10Z','#b9f6eb','#102f35',3);
    P('M-20 -2L-4 -5L10 -11L27 -9L12 -1L24 5L3 5Z','#287f85');
    P('M11 -1L26 -8L48 -10L26 -5L22 3Z','#fffce0');
    P('M39 -4Q63 -8 64 9L56 5L46 9L35 4Z','#f9be55','#492b18',2);
    P('M26 -3L39 -7L32 1Z',ink);P('M0 1L10 -3L3 5Z','#fff1c1')
  }];
  KH_OR_ART.windWing=[98,80,(c,P)=>{
    c.translate(28,36);
    const g=c.createLinearGradient(0,-72,0,0);
    g.addColorStop(0,'#fffeee');g.addColorStop(.46,'#b5fdea');g.addColorStop(1,'#23878c');
    P('M16 0L9 -29L-72 -70L-50 -42L-64 -46L-36 -24L-51 -26L-19 -10L-26 -4L-1 1Z',g,'#14383c',2.7);
    P('M5 -9L-51 -42L-29 -23L-45 -29L-18 -14L-20 -9Z','#218a8b');
    P('M16 -1Q15 -29 -8 -32L-57 -59L-33 -36L-50 -39L-23 -20L-30 -21L-18 -13Z',g,'#1f6269',2.3);
    P('M14 -4L-16 -26L5 -16L-11 -30Q8 -28 14 -4Z','#fff9de');
    P('M-6 -1L5 -6L-21 -12Z','#ffcf73','#81552e',1.5)
  }];
  // 青丘飞刃：刀镡是金色狐面，柄尾的三绺小缨与轨迹上的狐尾一一对应。
  KH_OR_ART.knife=[112,86,(c,P)=>{
    P('M-21 -5Q-31 -24 -51 -12L-33 -5L-53 2L-33 9L-46 23Q-25 21 -20 7Z','#d23c66',ink,2.6);
    P('M-23 -4L-44 -12L-30 -10ZM-21 0L-50 2L-35 -2ZM-21 6L-39 19L-28 8Z','#fff2e5');
    P('M-25 -5L-4 -5L-4 5L-25 5Z','#c99a4e',ink,2.2);
    P('M-22 -3L-17 3M-15 -3L-10 3',null,'#fff4cc',2);
    const edge=c.createLinearGradient(0,-34,0,14);
    edge.addColorStop(0,'#fffcdd');edge.addColorStop(.48,'#daedff');edge.addColorStop(.74,'#8479a2');edge.addColorStop(1,'#a5edff');
    P('M-1 -6Q29 -9 51 -36Q48 7 20 14L4 17L7 9L-4 10Z',edge,ink,3.1);
    P('M5 -5Q33 -11 47 -29Q33 -8 4 3Z','#f6fbff');P('M13 12Q34 5 46 -20Q37 7 13 12Z','#fff3cc');
    P('M-16 -15L-5 -9L6 -14L2 -3L6 6L-5 17L-16 7L-12 -2Z','#ffd272',ink,2.3);
    P('M-13 -9L-5 1L2 -9L-1 4L-5 10L-10 4Z','#fcf2eb');
    P('M-14 0L-8 2L-8 5L-12 4ZM3 0L-3 2L-3 5L1 4Z','#b11850')
  }];
  // 一记刀光，两头尖
  KH_OR_ART.cut=[168,40,(c,P)=>{P('M-80 6Q-10 -20 80 -8Q0 2 -80 6Z','#f0a9bd','#4a1f33',3);P('M-66 3Q-6 -14 74 -8Q0 -3 -66 3Z','#fffaf6')}];
  // 青丘影卫，蒙面、反握刃和飘带都朝同一个突进方向
  KH_OR_ART.shade=[148,110,(c,P)=>{
    const rim='#d5aeff',armor='#44306b';
    P('M5 -10Q-35 -20 -59 10L-45 5L-69 26L-36 19L-47 30L-2 18Z',ink,rim,2.6);
    P('M-5 -8Q-29 2 -53 18L-16 4L-20 15L9 8Z','#634bb7');
    P('M-9 4L23 2L35 24L50 36L27 36L9 22L-23 35L-45 35L-22 20Z','#261939',rim,2.5);
    P('M-28 31L-9 19L3 19L-14 27ZM18 21L30 20L39 32L28 30Z','#6e55a6');
    P('M-15 -12L12 -25L26 -12L17 6L-7 17L-19 6Z',armor,ink,3);
    P('M-3 -2L17 -5L12 1L1 1L-12 11Z','#ffc464');
    P('M21 -13C-7 -20 -26 -44 -65 -30Q-40 -34 -21 -15L-45 -20Q-25 -4 3 -4Z','#7837ba',rim,2.4);
    P('M-52 -30Q-31 -31 -11 -16L-32 -25Z','#ffbabf');
    P('M-21 -9L-2 -30L-5 -43L8 -38Q29 -46 40 -16L33 -1L19 2Z',armor,rim,2.8);
    P('M-11 -13L5 -31L1 -35L14 -33L26 -30L11 -27Z','#9162d6');
    P('M7 -14L25 -29L39 -17L34 -4L19 0L10 -5Z',ink,rim,1.7);
    P('M13 -17L27 -12L25 -8L17 -10ZM37 -16L30 -12L33 -9Z','#fff99b');
    P('M-28 -1L-16 -10L7 -3L19 6L34 1L42 10L20 18L1 11L-14 16Z','#362444',rim,2.5);
    P('M-23 1L-16 -6L-3 -1L-8 8ZM4 5L18 10L31 6L17 14Z','#9769ce');
    P('M26 6L30 10L53 3L63 -20L40 -3Z','#c3abff','#1e1828',2.5);
    P('M33 8L51 1L61 -16L42 1Z','#fff7fc');
    P('M15 7L45 -36L36 -5L19 13Z','#ad7cf6',ink,2);P('M19 5L44 -33L32 -4Z','#fff6ff');
    P('M12 1L27 16M24 -1L30 13',null,'#ffcd80',2.8)
  }];
  KH_OR_ART.mote=[40,22,(c,P)=>{
    P('M-18 2L2 -8L17 0L-8 7L-2 2Z','#8e50e2','#321b55',2.5);
    P('M-14 2L3 -6L15 0L2 -1Z','#ffe7ff')
  }];
}
// 折返箭的伤害在出手时结算，目标先亮一记小星。箭沿弧线掠过原来的落点，收翅转身再飞回。
KH_OR_DRAW.return=[.8,(c,g,q,Z,t,low,glow)=>{
  const [a,b0]=W2S(q.fx,q.fy),[x,y0]=W2S(q.x,q.y),b=b0-36*Z,y=y0-Math.min(56,khOrHigh(g,q))*Z;
  const dx=x-a,dy=y-b,d=Math.hypot(dx,dy),rot=Math.atan2(dy,dx),dir=dx<0?-1:1;
  const turn=Math.min(39*Z,Math.max(12*Z,d*.14)),fade=khOr01((.76-t)*7);
  const out=KH_OR_CONTACT.return,back=.35,end=.66;
  function at(sec){
    if(sec<out){
      const u=khOr01(sec/out);
      return [d*u,-dir*turn*12*u*(1-u)**2]
    }
    if(sec<back){
      const ang=(sec-out)/(back-out)*PI;
      return [d+turn*1.5*Math.sin(ang),dir*turn*(1-Math.cos(ang))]
    }
    const v=khOr01((sec-back)/(end-back));
    return [d*(1-v),dir*turn*(2-2*v*v*v)]
  }
  c.save();c.translate(a,b);c.rotate(rot);
  const n=low?5:12,alpha=c.globalAlpha;
  c.lineCap='round';
  for(let i=n;i>0;i--){
    const p=t-i*.013,r=p+.013;if(r<=0||p>end)continue;
    c.globalAlpha=alpha*fade*(1-i/(n+1));c.beginPath();c.moveTo(...at(p));c.lineTo(...at(r));
    c.strokeStyle='#145961';c.lineWidth=(8-5*i/n)*Z;c.stroke();
    c.strokeStyle='#beffed';c.lineWidth=(4-3*i/n)*Z;c.stroke()
  }
  c.globalAlpha=alpha;
  if(t<end){
    const [X,Y]=at(t),[X1,Y1]=at(t+.008),[X0,Y0]=at(t-.008),ang=Math.atan2(Y1-Y0,X1-X0);
    const bank=Math.sin(PI*khOr01((t-out)/(back-out))),f=khOr01(t*35)*khOr01((end-t)*10);
    const S=Z*(.87-.04*bank)*khOr01((end-t)*15+.34);
    for(const s of [-1,1]){
      const wing=.84+.11*Math.sin(24*t)-.26*s*bank*dir,w=ang+.14*s*Math.sin(29*t);
      // 绕肩胛扇动，贴图中鹰翼根部的坐标是 (+28,+36)
      khOrStamp(c,'windWing',X-S*(28*Math.cos(w)-s*36*wing*Math.sin(w)),Y-S*(28*Math.sin(w)+s*36*wing*Math.cos(w)),S,f,w,1,s*wing)
    }
    khOrStamp(c,'arrow',X,Y,S,f,ang,1,Math.cos(rot+ang)<0?-1:1)
  }
  c.restore();
  khOrGlint(c,x,y,Z*1.22,t/.21,.5);
  if(!low)khOrGlint(c,a,b,Z*.86,(t-.56)/.21,.2);
  glow(x,y,42*Z,'cyan',.48*khOr01((.27-t)*6))
}];
// 远程处决：飞刃打着转甩过去，拖三条狐尾，落点划开一刀
KH_OR_DRAW.knife=[.66,(c,g,q,Z,t,low,glow)=>{
  const [a,b0]=W2S(q.fx,q.fy),[x,y0]=W2S(q.x,q.y),b=b0-38*Z,y=y0-khOrHigh(g,q)*Z,dx=x-a,dy=y-b,rad=Math.atan2(dy,dx),dir=dx<0?-1:1,fly=KH_OR_CONTACT.knife,k=khOr01(t/fly);
  const fade=c.globalAlpha*khOr01((.42-t)*4);
  c.save();c.lineCap='round';
  for(let i=0;i<(low?1:3);i++){
    const h=(low?0:i-1)*17*Z,tail=khOr01((t-.09)/.3);
    if(tail>=k)break;
    const at=u=>{const w=(1+.35*Math.sin(u*TAU+i*2))*h*Math.sin(u*PI);return [a+dx*u-Math.sin(rad)*w,b+dy*u+Math.cos(rad)*w]};
    for(const [col,w] of [['#8e3f5c',8],['#f2a7bb',4.6],['#fff1ec',1.6]]){
      c.strokeStyle=col;c.globalAlpha=fade*(low||i===1?.95:.65);c.lineWidth=w*Z*(low||i===1?1:.7);
      c.beginPath();c.moveTo(...at(tail));for(let j=1;j<=8;j++)c.lineTo(...at(tail+(k-tail)*j/8));c.stroke();if(low&&w<5)break
    }
  }
  c.restore();
  if(t<fly+.03){
    if(!low)khOrStamp(c,'knife',a+dx*k*.82,b+dy*k*.82,Z*.63,.34,rad+dir*(k-.18)*TAU);
    khOrStamp(c,'knife',a+dx*k,b+dy*k,Z*.94,1,rad+dir*k*TAU)
  }
  const v=(t-fly)/.36;if(v<0||v>1)return;
  const w=khOrOut(v);
  khOrStamp(c,'cut',x,y,Z*(.7+.55*w),1.2-v,rad-.72*dir,1,1-.6*v);khOrStamp(c,'cut',x,y,Z*(.55+.6*w),(1.1-v)*khOr01(v*9-.6),rad+.75*dir,-1,1-.6*v);
  khOrBeat(q,v,2.6,8,'red',140,40);khOrGlint(c,x,y,Z*1.46,v*1.4,.3);glow(x,y,86*Z,'red',.5*(1-v))
}];
// 三路突进，先现形，交错拔刀，最后分身沿原来的刀痕消散。
KH_OR_DRAW.shadow=[.8,(c,g,q,Z,t,low,glow)=>{
  const [x,y0]=W2S(q.x,q.y),y=y0-Math.min(54,khOrHigh(g,q))*Z;
  const dive=khOrOut((t-.08)/.24),meet=khOr01((t-.31)/.17),fade=khOr01(t*17)*khOr01((.5-t)*7);
  const reach=(136-46*dive-74*meet*meet)*Z,beat=t-KH_OR_CONTACT.shadow;
  for(let i=0;i<3;i++){
    const r=-PI/2+i*TAU/3+.18*(1-dive),cs=Math.cos(r),sn=Math.sin(r),s=cs>.1?-1:1;
    const angle=i===0?1:(i===1?r:r-PI)*.65;
    if(fade>0){
      if(!low&&t<.25)khOrStamp(c,'shade',x+cs*(reach+23*Z),y+sn*(reach+23*Z)*.79,Z*.68,fade*.26*khOr01((.25-t)*10),angle,s);
      khOrStamp(c,'shade',x+cs*reach,y+sn*reach*.79,Z*(.71+.07*dive),fade,angle,s)
    }
    const f=khOr01((beat-.027*i)/.41);
    if(f>0&&f<1){
      const u=khOrOut(f/.43);
      khOrStamp(c,'gash',x+cs*(1-u)*43*Z,y+sn*(1-u)*34*Z,Z*(.68+.5*u),khOr01((1-f)*1.8),r+.16*(1-u),1,1.2-f);
      if(!low)for(let j=-1;j<=1;j+=2){
        const v=r+j*.24,d=Z*(20+102*khOrOut(f));
        khOrStamp(c,'mote',x+Math.cos(v)*d,y+Math.sin(v)*d*.8,Z*.64,(1-f)*1.22,v)
      }
    }
  }
  if(beat>0){khOrBeat(q,beat,3,9,'violet',160,40);khOrGlint(c,x,y,Z*1.55,beat/.34,.18);glow(x,y,88*Z,'violet',.58*khOr01(1-beat/.45))}
}];
