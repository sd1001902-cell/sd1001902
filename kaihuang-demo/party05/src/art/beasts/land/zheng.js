// 术士的狰。脚下为 (0,0)，右向，头心 (108,-96)，出牙在扑身的 0.60 左右。
// 复用陆兽画笔。只有静态轮廓进 path 缓存，关节和尾弧按当前姿态直接画。
const drawZheng=(()=>{
 const wine='#741f39', shadow='#a82636', red='#da3328', fire='#ff602d', sun='#ffa448',
       gold='#ffce62', light='#fff3c8', silk='#f4be88', ash='#a66165', black='#381934', plum='#592139';

 // 五根尾各有一条从尾根到黑环的曲线，尾梢的朝向跟随曲线末端。
 const tails=[
  [-51,-161,-39,-153, .96, .95],
  [-101,-133,-83,-158, .22, .974],
  [-121,-106,-118,-147,-.46,.99],
  [-120,-85,-136,-112,-1.14,.876],
  [-100,-97,-130,-69,-2.24,.835]
 ];
 function tuft(){
  o(wine,'M-7 7 Q-22 -11 -13 -27 L-19 -22 Q-16 -44 6 -49 Q17 -51 19 -58 Q22 -45 11 -34 L17 -37 Q19 -18 5 -10 L11 -11 L7 6Z',7);
  f(fire,'M-7 3 Q-18 -10 -10 -29 L-16 -25 Q-11 -42 5 -47 Q15 -49 19 -56 C18 -40 -2 -39 4 -21 L1 -16 L14 -32 Q13 -19 1 -10 L3 -15 Q-6 -9 -7 3');
  f(gold,'M-14 -28 Q-9 -41 6 -47 Q15 -49 19 -56 Q17 -47 6 -39 Q-5 -33 -3 -23 L-6 -26 L-13 -14 L-9 -32Z');
  f(light,'M-10 -32 Q-6 -42 7 -47 L17 -52 Q11 -46 5 -44 Q-2 -41 -10 -32');
  f(black,'M-9 6 L-10 -7 L-5 -3 L0 -10 L5 -6 L10 -11 L8 6 L2 11Z');
  f(sun,'M-7 1 Q1 -4 8 -3 L7 0 Q-1 0 -7 4Z');
 }
 function train(v){
  tails.forEach(([bx,by,x,y,a,size],i)=>{
   const {q,run,fall,leap,load,tip}=v;
   const sway=S(q-i*.67)*(1+run*.52),cast=tip*(.65+i*.09);
   // 扑身收尾，倒地时从尾根向尾梢依次卸力。
   const drop=smooth((fall-.07*i)/(.98-.07*i));
   const u=mix(x+sway*4+cast*(i===4?8:-58+21*i)+load*(4+i),-107-6*i,drop);
   const w=mix(y+K(q-i*.67)*5+cast*(i===4?-5:24-i*10)-load*2,-53+8*i,drop);
   const r=mix(a+.14*sway-.18*cast,-1.08-.23*i,drop);
   const h=mix(bx+sway*3-10*leap,-112,drop),k=mix(by-8*leap,-23+i,drop);
   const dx=-67+v.back,dy=-92+v.hip;
   function curve(color,width,offset){
    g.beginPath();g.moveTo(dx,dy+offset);
    g.bezierCurveTo(h-10,k+offset,u-25*S(r),w+25*K(r)+offset,u,w+offset);
    g.strokeStyle=color;g.lineWidth=width;g.stroke();
   }
   curve(ink,22,0);curve(wine,16,0);curve(red,12,-1);curve(fire,5,-4);
   layer(u,w,r,size,tuft);
  });
 }

 function rosette(x,y,r,s){
  layer(x,y,r,s,()=>{
   f(plum,'M-11 3 Q-12 -9 -2 -10 Q9 -11 11 -1 Q7 -5 3 -4 L6 -2 Q-5 -6 -8 6Z M-6 5 Q1 9 10 -2 Q12 12 0 10Z');
   f(wine,'M-4 1 Q-3 -5 4 -2 Q5 4 -2 4Z');
  });
 }
 function body(){
  o(shadow,'M-95 -75 Q-104 -104 -81 -116 C-58 -132 -34 -112 -3 -119 Q20 -124 27 -135 L27 -126 Q47 -148 83 -129 L119 -98 Q123 -57 88 -40 L90 -50 Q65 -32 43 -43 L48 -37 C17 -41 -10 -69 -44 -53 Q-84 -36 -95 -75Z',8);
  f(wine,'M-84 -68 Q-59 -92 -21 -80 Q26 -61 76 -109 L111 -94 Q107 -56 88 -45 L89 -54 Q61 -31 33 -51 L45 -42 Q6 -60 -24 -60 L-70 -59Z');
  f(silk,'M-46 -60 Q-22 -86 12 -69 L4 -76 Q24 -73 49 -66 L46 -49 L34 -54 L40 -47 Q-3 -71 -46 -60');
  f(red,'M-93 -81 Q-92 -134 -34 -117 Q11 -109 24 -131 L21 -121 Q50 -141 72 -128 L26 -83 Q-29 -101 -56 -74Z');
  f(fire,'M-95 -90 C-74 -148 -29 -93 24 -131 L18 -121 L38 -126 Q18 -110 -1 -108 L10 -105 Q-10 -100 -38 -107 Q-70 -116 -95 -90');
  f(sun,'M-81 -113 Q-66 -125 -32 -116 L-45 -113 Q-64 -117 -81 -107Z M-20 -114 Q-2 -115 17 -124 Q5 -113 -20 -114');
  rosette(-29,-103,.23,.85);rosette(-8,-92,-.44,1.01);rosette(12,-108,-.2,.84);
  f(plum,'M-31 -89 Q-22 -94 -21 -85 Q-24 -80 -31 -89 M-10 -118 L-5 -108 L-1 -118 M-2 -77 Q8 -86 11 -76Z');
  // 后颈的鬃毛与前肩交叠，低头时仍能看见逆向的火纹。
  o(wine,'M81 -140 Q65 -138 56 -148 L55 -140 Q34 -148 23 -140 L33 -135 Q3 -131 -7 -143 Q-8 -120 16 -114 L7 -111 Q14 -99 39 -99 L31 -89 Q59 -66 92 -76 L105 -120Z',6);
  f(red,'M78 -134 L59 -134 L58 -143 L56 -135 Q38 -145 28 -140 Q42 -137 47 -128 Q14 -121 -4 -138 Q5 -117 29 -115 L16 -110 Q37 -109 56 -97 L72 -107Z');
  f(fire,'M58 -134 Q37 -143 31 -140 Q45 -135 48 -126 Q20 -120 0 -133 Q13 -118 39 -120 L34 -116 Q55 -112 59 -102 Q67 -121 58 -134');
  f(sun,'M19 -125 Q38 -122 48 -127 L44 -123 Q34 -120 19 -125');
 }

 function face(v){
  // 远耳、颅骨和下颌。咬合时上犬齿盖住下唇。
  o(black,'M0 -29 Q8 -58 29 -60 Q40 -51 29 -26Z',7);
  f(fire,'M11 -38 Q18 -50 28 -55 L26 -40Z');
  o(wine,'M-59 7 Q-47 -14 -37 -18 L-59 -20 Q-51 -33 -26 -37 Q-6 -54 21 -41 Q47 -33 48 -9 L62 10 Q57 26 37 29 L5 24 L-7 44 L-13 34 L-45 45 L-39 27 L-62 27Z',8);
  f(red,'M-52 -19 L-39 -26 L-22 -27 Q7 -62 36 -26 L44 -5 L27 17 L-27 25 L-48 23 L-27 -5Z');
  f(fire,'M-32 -34 Q-9 -50 12 -41 L17 -30 Q7 -35 1 -32 L10 -23 L-18 -23Z');
  at(9,15,v.jaw*.67,()=>{
   o(black,'M-12 -10 Q13 -19 43 -7 Q41 14 32 18 Q22 28 8 24 L-9 14Z',6);
   f('#be3b45','M-3 9 Q4 -1 15 5 Q30 4 35 12 L18 20 L2 15Z');
   f('#ff8a73','M8 5 Q22 5 30 10 Q24 10 18 14Z');
   o(light,'M29 13 L40 0 L37 16Z',3);
   f(silk,'M-1 12 Q17 22 37 13 Q33 22 20 24 L22 22 Q9 24 -1 12');
  });
  // 颊毛沿眼角向后分叉，下缘的浅色月牙保留在小图中。
  o(wine,'M-8 -15 Q-31 -28 -52 -11 L-39 -11 Q-61 -6 -68 19 L-56 13 L-63 31 Q-52 20 -33 24 L-44 37 L-26 33 L-32 49 Q-13 28 8 30 L17 13Z',6);
  f(red,'M-6 -14 Q-25 -24 -45 -13 L-29 -11 Q-55 -5 -63 13 Q-38 -1 -29 8 L-18 3 L6 11Z');
  f(fire,'M-12 -16 L-43 -13 L-27 -10 Q-49 -6 -57 6 Q-39 -4 -16 0 L-29 -4Z');
  f(silk,'M4 8 Q-17 -2 -32 6 L-26 8 Q-45 7 -56 22 Q-31 13 -19 21 L-37 32 L-18 27 L-24 39 Q-4 23 11 26Z');
  f(light,'M1 9 Q-12 2 -25 6 L-18 10 Q-35 7 -52 20 Q-21 11 -9 18 L-22 24 Q-8 20 5 22 L-2 16Z');
  f(black,'M-34 0 Q-7 -7 8 10 Q-15 1 -22 5 L-18 1Z M-15 12 Q2 11 11 18 Q-1 14 -19 16Z');
  // 近耳，圆耳缘与向前的一根长角错开。
  at(-25,-28,v.ear,()=>{
   o(black,'M20 9 Q4 -27 -25 -29 Q-41 -14 -18 10 L-8 16 L-10 8Z',7);
   f(shadow,'M12 2 Q-1 -23 -25 -26 Q-37 -10 -17 9 L-20 -3Z');
   f(silk,'M8 3 Q-10 -2 -15 3 L-15 -4 L-22 -3 Q-27 -9 -23 -21 Q-5 -17 8 3');
   f(light,'M-22 -21 Q-10 -17 2 -4 L-12 -9 L-8 -5 Q-19 -6 -22 -21');
   f(fire,'M-15 10 Q6 6 20 13 Q13 0 -8 -1 L0 5Z');
  });
  // 角根金环，角尖向前上方弯出。
  o('#be6537','M6 -35 C25 -51 16 -74 67 -96 Q44 -73 43 -58 Q42 -37 30 -22 Q13 -21 6 -35Z',8);
  f(gold,'M8 -35 C25 -52 19 -75 64 -94 Q42 -78 38 -56 Q32 -36 17 -28Z');
  f(light,'M19 -49 Q23 -74 65 -94 Q39 -76 34 -55 L29 -49 L31 -62Z');
  f(ash,'M13 -42 Q21 -35 37 -34 L33 -29 Q15 -31 13 -42 M23 -53 Q31 -47 40 -47 L39 -44 Q28 -45 23 -53');
  o(gold,'M3 -34 L10 -41 Q18 -30 36 -29 L31 -21 Q10 -22 3 -34',4);
  f(light,'M6 -34 L10 -39 L18 -31 L12 -29Z');
  // 眼眶、眉骨和鼻梁。
  f(black,'M-23 -21 Q-2 -21 15 -10 L26 -3 L23 5 L12 10 Q6 -1 -6 1 L-2 -3 L-22 -7 L-12 -9Z M41 -17 Q40 -9 33 -3 L39 3 L49 4Z');
  if(!v.shut){
   o('#ffab25','M-4 -11 L21 -2 Q13 5 4 1 Q-2 -2 -4 -11',4);
   f('#fff691','M-2 -9 L18 -1 Q3 4 -2 -9 M43 -11 L45 -2 L38 -2Z');
   f(ink,'M8 -8 L14 -4 L13 2 Q8 0 8 -8');oval('#fff',7,-4,2,1.8);
  }else f(wine,'M-10 -9 Q7 -1 21 -2 L12 -16 L-10 -18Z');
  f(fire,'M-15 -24 Q7 -28 23 -7 L4 -17 L12 -11Z M26 -4 L17 -22 L29 -18 L33 -13Z');
  f(sun,'M-9 -22 Q7 -24 18 -12 L4 -19Z M29 -6 L25 -17 L30 -14Z');
  o(silk,'M14 15 L30 16 Q27 28 21 33 Q20 23 14 15 M45 18 L54 15 L49 27Z',4);
  f(light,'M19 17 L27 17 L22 28Z');
  o(silk,'M1 16 Q10 4 26 6 L37 0 L58 3 L63 10 Q61 22 46 23 L41 20 Q29 24 21 18 Q15 14 1 16',5);
  f(light,'M5 14 Q18 3 34 9 L44 14 L41 18 Q30 22 23 15 L26 14 Q18 11 5 14 M48 19 L54 11 L61 10 Q58 19 48 19');
  f(red,'M22 6 L29 -5 L41 -6 L56 3 L46 12 Q38 6 22 6');
  f(sun,'M28 5 L33 -1 L49 4Z');
  o(black,'M39 6 Q51 2 64 5 Q64 13 54 16 Q43 13 39 6',4);
  f(ash,'M44 6 L60 6 L51 9Z');
  f(black,'M52 13 L54 14 Q53 22 44 22Z M25 10 L30 11 L28 13Z M34 13 L38 13 L36 16Z');
 }

 function paw(near){
  o(near?plum:ink,'M-15 0 Q-18 -9 -12 -15 Q-10 -24 -3 -23 Q6 -27 13 -21 Q25 -22 28 -6 L28 -2 L20 -2 L16 1 L5 0 L0 2Z',6);
  if(near){
   f(wine,'M-13 -5 Q-13 -21 0 -22 L11 -20 Q22 -22 26 -9 L17 -11 L10 -7 L-6 -9Z');
   f(red,'M-13 -8 Q-12 -20 0 -22 L12 -20 L5 -18 L10 -13 Q-2 -21 -13 -8 M15 -19 Q22 -20 24 -14Z');
  }
  else{
   f(plum,'M-14 -4 Q-15 -25 1 -22 L10 -20 Q22 -23 26 -9 L17 -11 L10 -7 L-6 -9Z');
   f(wine,'M-11 -11 Q-8 -20 0 -21 L9 -19 L1 -17 L5 -15 Q-1 -18 -11 -11');
  }
  for(let j=0;j<3;j++)at(16-j*10,-2+j,0,()=>{
   f(ink,'M-5 1 Q-8 -12 -1 -17 Q-5 -8 1 0Z');
   o(near?silk:'#cd8780','M0 -7 Q9 -15 12 4 Q6 -2 2 -1Z',3);
   if(near)f(light,'M2 -7 Q8 -10 11 1Z');
  });
 }
 function leg(v,front,near){
  const {p,run,leap,load,land,fall}=v;
  // 支撑半步向后蹬，摆动半步离地。两对对角足错相，落脚点与肩胯分开解算。
  const u=(p+(front===near?0:.5)+(front?0:.09))%1;
  const stride=run*(u<.5?1-4*u:-K((u-.5)*T));
  const lift=run*(u>.5?S((u-.5)*T):0);
  const x=(front?(near?48:65):(near?-64:-51))+v.back;
  const y=(front?-84+v.shoulder:-89+v.hip)+(near?0:-8);
  const end=front?(near?79:125):(near?-94:-28);
  const px=end+37*stride+(front?(near?62:62):-12)*leap+(front?18:-6)*land+(front?17:-18)*fall;
  const py=(near?0:-11)-lift*33-(front?(near?33:46):25)*leap;
  const roll=(front?-.19:.49)*lift+(front?-.12:.47)*leap;
  // 腕、跗先跟随脚掌，肘随蓄力后折。大臂盖住接缝。
  const ax=px+15*S(roll)-5,ay=py-15*K(roll);
  const jx=mix(x,ax,.46)-(front?17:near?13:6)-load*8-11*fall+leap*(front?21:1);
  const jy=mix(y,ay,.56)+(front?6:10)+6*load-5*leap-6*fall;
  const angle=atan2(jy-y,jx-x)-PI/2;
  const dist=hypot(jx-x,jy-y);
  part(jx,jy,atan2(ay-jy,ax-jx)-PI/2,near?1:.86,hypot(ax-jx,ay-jy)/35,()=>{
   o(near?wine:black,'M-14 -3 Q-16 14 -10 33 L-12 39 L10 40 Q8 25 17 12 Q18 -8 8 -10Z',7);
   if(!near){
    f(plum,'M-13 3 Q-8 15 -8 32 L3 24 L2 30 L11 14 L15 0Z');
    f(wine,'M-7 4 L8 4 L-4 17Z');
   }else{
    f(red,'M-10 6 L13 0 Q15 14 6 24 L8 18 L-5 30Z');
    f(fire,'M-8 10 L0 12 L-4 22Z');
    f(black,'M-8 20 L-3 27 L8 21 L8 26 L-4 32Z');
   }
  });
  at(px,py,roll,()=>paw(near));
  // 肩和大腿。弯腿时短缩臂骨，保持关节厚度。
  part(x,y,angle,near?1:.84,max(.58,dist/49),()=>{
   o(near?shadow:plum,'M-25 -4 Q-30 19 -20 33 L-22 38 L-15 36 Q-12 52 1 59 Q17 57 19 32 Q38 14 27 -9 Q14 -30 -12 -23Z',6);
   if(!near){
    f(wine,'M-18 6 Q3 -10 24 -1 L11 29 L9 21 L1 34 L-11 20Z');
   }else{
    f(wine,'M-22 2 Q-4 28 20 21 L11 30 L17 30 Q14 47 -1 59 L2 48 L-6 52 L-8 39 L-14 43Z');
    f(red,'M-9 8 L22 8 Q18 27 5 35 L-3 31 L1 40 L-12 34Z');
    f(fire,'M-11 14 L1 23 L-6 25 L0 35 L-12 26Z');
   }
  });
  if(!near)return;
  at(x,y,front?v.pitch:-.13*stride,()=>{
   f(shadow,'M-31 -8 Q-29 -34 4 -32 Q34 -28 30 7 L13 20 L-16 23Z');
   f(red,'M-33 -3 Q-27 -37 4 -31 Q31 -29 31 -1 Q25 -9 15 -7 L19 -1 Q-5 -9 -18 11 L-23 4 L-28 13Z');
   f(fire,'M-31 -4 Q-23 -37 7 -30 Q19 -28 24 -20 Q11 -25 3 -20 L8 -18 Q-14 -16 -24 0 L-24 -8Z');
   f(sun,'M-26 -13 Q-15 -31 3 -29 Q-17 -24 -26 -13');
   f(wine,'M-31 -9 Q-28 -28 -6 -32 Q-23 -25 -31 -9 M-24 6 Q-11 -13 8 -7 Q-9 -6 -15 10Z');
   if(front){
    f(black,'M-29 -1 Q-8 -16 3 -11 Q-11 -19 -22 -13 Q-13 -24 8 -20 L2 -25 Q26 -22 31 4 Q19 -7 8 -7 L15 -2 Q3 -7 -9 1 L-3 -6Z');
    f(gold,'M-11 -17 Q12 -23 22 -10 L9 -14 L14 -11 L2 -12 Q5 -15 -11 -17Z');
    rosette(4,9,.52,.74);
   }else{
    rosette(-11,-14,-.6,.87);rosette(8,-8,.3,1);rosette(-14,6,.5,.63);
    f(plum,'M10 11 L22 4 Q22 17 10 11 M-1 -28 L7 -24 L3 -20Z');
   }
  });
 }

 return function drawZheng(action,p,weight){
  const run=action==='move'?cl(weight):0,idle=action==='idle',q=idle||run?p*T:0;
  const t=action==='attack'?p:-1,d=action==='death'?p:-1;
  const load=wave(t,0,.4,.56),leap=wave(t,.4,.594,.79),land=wave(t,.64,.8,1);
  const tip=wave(t,.43,.67,.98),flinch=wave(d,0,.16,.36),fall=smooth((d-.14)/.82);
  const drop=smooth((d-.15)/.55),head=smooth((d-.27)/.48);
  const back=-10*load+34*leap+7*land-7*flinch;
  const hip=3*S(q)+run*5*S(2*q)+3*load-10*leap+3*land+37*drop;
  const shoulder=4*S(q)+run*7*S(2*q+.7)+16*load-19*leap+13*land+38*drop-9*flinch;
  const pitch=atan2(shoulder-hip,110);
  const v={p,q,run,load,leap,land,tip,fall,back,hip,shoulder,pitch,
   jaw:.05+.045*S(q)+.9*wave(t,.34,.555,.64)+.14*wave(t,.61,.69,.83)+.3*flinch,
   ear:.08*S(q)-.26*load-.43*leap-.31*drop,shut:d>.34||idle&&p>.63&&p<.70};
  train(v);leg(v,false,false);leg(v,true,false);
  at(back,(hip+shoulder)/2-85,pitch,()=>at(0,85,0,body));
  leg(v,false,true);leg(v,true,true);
  at(108+back+6*leap-6*load,-96+shoulder+2*S(q)+5*head+5*land,
     .032*S(q)+.1*load-.082*leap+.1*land+.16*head-.1*flinch,()=>face(v));
 };
})();
