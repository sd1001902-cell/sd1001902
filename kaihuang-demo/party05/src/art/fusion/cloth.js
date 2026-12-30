// 布甲。法师掌火、牧师祈福，均以肩肘带起手杖。坐骑上单独绘制前腿和收拢的袍摆。
// 中间四档的裁片固定复用。双烛、还魂歌、共工潮、甘霖各有自己的织纹。
const clothShoulder=[
 '', 'M-20 -176 -41 -178 -49 -155 -31 -144 -18 -157Z',
 'M-16 -175 -37 -185 -56 -171 -51 -149 -37 -155 -30 -144Z',
 'M-18 -162 Q-32 -167 -44 -187 L-44 -174 -52 -176 -44 -160 -50 -159 Q-37 -139 -18 -162Z',
 'M-18 -159 Q-35 -197 -48 -171 Q-42 -176 -38 -168 L-52 -153 Q-43 -141 -38 -153 L-33 -143Z'
];
const clothSigils=[
 '', 'M-8 -5 0 1 8 -5 0 8Z',
 'M-9 -5 -3 -3 0 -11 3 -3 9 -5 4 2 0 10 -4 2Z',
 'M-6 -11 Q-10 -4 -9 1 Q-7 10 -1 4 L-4 -3 -6 0Z M5 -9 Q4 -1 1 0 Q0 9 8 6 Q12 -2 5 -9Z',
 'M-12 3 Q-6 -11 1 -6 Q4 -4 1 0 Q-1 -4 -4 0 C0 2 5 6 12 -1 Q9 11 -3 5 Q-7 1 -12 3Z',
 'M0 -9 2 -2 8 0 2 2 0 9 -2 2 -8 0 -2 -2Z',
 'M-10 4 Q-6 -6 0 -9 Q-1 -5 3 -5 Q8 -6 9 0 Q7 4 1 1 L-1 9 -5 6 -4 0Z',
 'M0 -12 C-3 -6 -12 4 -4 8 Q5 13 7 4 Q7 -1 0 -12Z'
];
function mage(A,T,t,a,head){
 const {c,P,L,E,G,R,X}=A,s=Math.sin;
 const priest=A.role==='priest',east=A.east,ride=!!A.riding;
 const key=A.act==='cast'?A.skill:'';
 const staffForm=A.item('weapon')?.khForm,restingForm=!key&&staffForm;
 const frost=restingForm==='mage1'||key==='m_ice'||key==='m_frostbolt'||key==='m_ring'||key==='m_freeze'||key==='m_abyss';
 const storm=restingForm==='mage2'||key==='m_chain'||key==='m_storm',arcane=key==='m_blink'||key==='m_counter'||key==='m_wit';
 const sky=key==='wl_order'||key==='m_meteor'||key==='m_phoenix'||key==='m_abyss'||key==='m_storm';
 const flare=key==='m_pyro'||key==='m_firering'||key==='m_bolt'||key==='m_meteor'||key==='m_phoenix';
 const shadeCast=key==='p_drain'||key==='p_soulburn',strike=key==='p_smite'||shadeCast||key==='wl_drain'||key==='wl_bolt';
 const prayer=key==='p_pray'||key==='p_prayer'||key==='p_bloom',guard=key==='p_bell'||key==='p_ward';
 const mend=prayer||key==='p_hot'||key==='p_purify'||key==='p_mend';
 // 读条时收手，命中瞬间放出，再缓缓收势。只影响手势，不参与命中判定。
 const p=key&&Number.isFinite(A.p)?A.p:a,hold=key?.62:.5;
 const cast=s(Math.PI*.5*(p<hold?p/hold:(1-p)/(1-hold)))**2;
 const pulse=p>hold?s(Math.PI*(p-hold)/(1-hold))**2:0;
 const lift=(sky?.67:prayer?.53:frost?.17:guard?.28:arcane?.25:.42)*cast;
 const point=(strike?.58:frost?.43:sky?.46:mend?.06:storm?.33:.18)*pulse;
 const mv=ride?0:(A.move||0),stride=ride?0:(A.stride||0),swing=Math.cos(A.phase||0)*mv;
 // 玩家侧身时重心仍在两脚之间。法师送杖，牧师开掌，双肩和手腕在不同时间回到原位。
 const pose=A.pose,wind=s(1.53*t+.39),flow=s(2.01*t);
 const breath=pose?.breath||0,drawIn=pose?.wind||0,send=pose?.strike||0,settle=pose?.recover||0;
 const bless=priest&&!strike,reach=bless?.36:sky?.49:1;
 const bob=pose?-(priest?2.2:1.75)*breath+1.6*drawIn-3.1*send+.6*settle:s(1.92*t)*1.12-1.9*cast;
 const twist=pose?.033*stride-.037*drawIn+.046*send*reach-.012*settle:0;
 const trail=pose?.048*swing-.063*stride+.10*send-.046*settle:0;
 // 以腰线为固定点。里袍慢半拍，下摆在跨步时提起，腰带与领子不随布料变形。
 function sweep(under){
   if(A.gait){
    const delay=under?.72:.42;
    const tail=Math.sin(A.phase-delay)*mv;
    const dx=-(8+12*A.gait.run)*mv+(under?3:5)*tail+1.5*wind+2*drawIn-(under?4:8)*send-3*settle;
    const dy=-mv*(1.7+3*A.gait.run+(under?1.3:2.3)*Math.cos(2*(A.phase-delay)))-3*send;
    c.transform(1,0,dx/132,1+dy/132,dx,dy);return
   }
   const dx=(priest?-14:-18)*mv+(under?4*stride-3*swing:6*stride+3*swing)
     +1.5*wind+2*drawIn-(under?4:8)*send-3*settle;
   const dy=-(under?3:5)*mv-4*Math.abs(stride)-3*send;
   c.transform(1,0,dx/132,1+dy/132,dx,dy)
 }
 const shoulder=A.stage('shoulder'),chest=A.stage('chest'),cuff=A.stage('hands'),skirt=A.stage('legs');
 const heel=A.stage('feet'),mantle=A.stage('back'),staffRank=A.stage('weapon');
 const robe=A.rich('legs'),trim=A.rich('shoulder'),shoe=A.rich('feet'),wrists=A.rich('hands'),wand=A.rich('weapon');
 const cape=A.rich('back'),wearCape=!A.specialCape&&(cape||!!A.item('back')),skin=A.skin||'#f7d4ae';
 const ink='#211c29',draw=(d,f,w=2.45)=>P(d,f,ink,w),flat=(d,f)=>P(d,f,null);
 const cream='#fff2d4',linen='#e4ceab',fold='#b79f8e',shade='#746269';
 const darkest=priest?'#223448':T?'#22172f':'#28393d',night=priest?(T?'#214e55':'#314760'):T?'#3b254f':east?'#1f465f':'#283a69',
   cloth=priest?(T?'#378075':'#536f99'):T?'#63417d':east?'#397281':'#42609b',
   sun=priest?(T?'#98d3ae':'#8bb6ce'):T?'#956ead':east?'#7fb9bd':'#7895c4';
 const brass='#d49a54',light='#f6cf86',leather='#664433',wine='#9e3743';
 function stitch(rank,x,y,k=1){
   const shape=priest&&(rank===3||rank===4)?rank+3:Math.min(rank,5);
   c.save();c.translate(x,y);c.scale(k,k);
   P(clothSigils[shape],rank===4?'#c3edff':light,ink,1.35);
   c.restore()
 }
 // 半幅披肩在身后拂过，暗面与外袍合成一个轮廓。
 A.part('back');
 if(wearCape&&priest)X(-20,-145+bob,.045*wind+.09*cast+.13*mv+trail,()=>{
   draw('M12 -8 C-26 -3 -16 48 -74 58 Q-61 65 -46 64 L-56 75 Q-11 78 10 26Z',cream);
   flat('M-68 58 Q-35 58 -11 23 Q-29 57 -47 62Z M-47 71 Q-17 66 1 29 L-15 58 -39 73Z',fold);
   L('M-58 60 Q-47 62 -37 59 L-46 71 Q-15 67 -2 44',cloth,2.6);
   if(cape){
     draw('M-4 22 Q-18 74 -96 69 Q-76 85 -53 84 L-62 93 Q-13 92 8 49Z',cloth);
     flat('M-86 72 Q-43 87 -16 53 Q-37 80 -55 81Z',sun);
     L('M-69 78 -44 82 -51 89 Q-26 87 -9 67',light,2.3)
   }
   if(mantle>0&&mantle<5)L(mantle<3?'M-56 55 -43 59 -47 67':'M-56 55 -43 59 -47 67 M-50 52 -37 57 -41 65',brass,2)
 },ride?.75:1,ride?.47:.99);
 if(wearCape&&!priest)X(-18,-137+bob,.05*wind+.10*cast+.09*mv+trail,()=>{
   draw('M12 -3 C-33 -14 -27 46 -71 53 Q-96 55 -104 45 Q-102 69 -77 78 L-78 84 Q-47 89 -19 61Z',linen);
   flat('M-103 49 Q-90 70 -54 56 Q-42 51 -35 43 Q-43 72 -76 78 Q-96 69 -103 49Z',fold);
   flat('M-77 83 Q-55 83 -32 60 Q-47 69 -54 68 L-74 79Z',shade);
   flat('M-98 52 C-64 64 -46 41 -35 31 C-50 57 -83 70 -98 52Z',cream);
   flat('M-100 49 Q-94 65 -73 77 L-73 83 -70 83 -70 76 Q-87 65 -96 51Z',wine);
   L('M-94 54 Q-84 66 -66 74 L-66 82',brass,1.2);
   if(mantle>0&&mantle<5)L(mantle<3?'M-85 56 -63 70':'M-81 58 -62 67 -59 80 M-74 56 -57 64 -54 79',cloth,2.1)
 },ride?.77:cape?1:.74,ride?.52:cape?.98:.86);
 A.part('legs');
 if(!ride)X(0,0,0,()=>{
 if(pose)sweep(true);
 draw(robe&&!priest?'M-27 -141 C-38 -95 -50 -51 -87 -35 Q-68 -28 -61 -19 Q-25 -9 2 -16 Q34 -10 57 -24 Q71 -25 76 -32 Q51 -52 26 -131Z':
   'M-21 -137 Q-32 -76 -55 -45 Q-20 -24 6 -32 Q30 -25 54 -42 Q34 -66 19 -128Z',priest?night:robe?'#2e2537':'#463e3b');
 },1.07,.87);
 function boot(x,y,r,k){
   const T=shoe;
   X(x,y,r,()=>{
     draw('M-11 -74 11 -74 8 -44 Q10 -34 7 -22 Q7 -16 18 -12 Q25 -9 22 -3 L7 -1 -3 -3 -4 -1 -11 -1 -11 -10 -9 -18 -12 -21 -10 -25Z',T?'#41313a':'#624333');
     flat('M1 -66 9 -65 5 -44 7 -36 4 -23 -6 -21 -1 -17 -9 -14 -9 -10 8 -11 16 -9 7 -1 22 -3 22 -8 13 -13 6 -19 9 -40Z',T?'#292331':'#392c2d');
     flat('M-9 -55 -4 -50 -6 -32 -2 -27 -9 -23Z M-9 -10 Q1 -15 10 -12 L15 -10 4 -10 0 -7 -6 -7Z',T?'#725563':'#946346');
     L('M-10 -5 Q3 -4 6 -4 L22 -6 M-9 -26 -3 -27 M-7 -18 5 -21',ink,1.3);
     draw('M-10 -25 6 -24 7 -19 -10 -20Z',T?'#664742':'#99633f',1.4);
     L('M-7 -24 -4 -24 -4 -21 -7 -21Z',light,1.2);
     if(T)L('M-9 -15 L0 -11 8 -16',brass,1.95);
     if(heel===1)L('M-10 -17 7 -13',linen,2.4);
     else if(heel===2)draw('M-10 -10 Q2 -16 15 -12 L9 -7 -8 -7Z',sun,1.25);
     else if(heel===3||heel===4)L(heel===3?'M-9 -12 -4 -6 0 -9 8 -8':'M-8 -8 Q-2 -12 3 -9 T14 -9',light,1.65)
   },k)
 }
 A.part('feet');
 if(ride){
   boot(9,-31,-.22,.93);
   X(9,-31,-.22,()=>stirrup(A,6,-1),.93);
   A.part('legs');
   draw('M-22 -118 L16 -116 Q46 -103 51 -84 L29 -61 21 -50 -12 -62 -40 -82 -42 -100Z',priest?linen:cloth);
   flat('M-24 -108 Q-9 -79 34 -94 L9 -84 44 -82 19 -58 -15 -67 -36 -86Z',priest?fold:night);
   flat('M-5 -109 Q26 -102 38 -89 L15 -94Z',priest?cream:sun);
   L('M-33 -82 Q-4 -69 19 -58 L40 -78',robe?light:priest?cloth:linen,2.5);
   draw('M-9 -113 8 -114 30 -94 17 -74 5 -76 12 -93Z',priest?cloth:robe?wine:linen,1.9);
   L('M9 -80 16 -78 26 -94',brass,1.6)
   if(skirt>0&&skirt<5)stitch(skirt,-6,-83,.8)
 }else if(pose){
   // 支撑脚按地面坐标落脚，另一只脚先提踵再向前送。步态过渡不切换腿长。
   const span=priest?36:40,stance=(priest?18:23)-(pose.female?1.5:0);
   for(let d=1;d>=-1;d-=2){
     const step=stride*d,high=Math.max(0,swing*d);
     const fx=4+d*stance*(1-mv*.84)+span*step*(.81+.19*step*step);
     const fy=(d>0?-4:-.6)-high*(priest?20:24);
     if(A.gait){
      const sh=heroFoot(A,d),blend=mv;
      const [ix,iy]=pose.foot(4+d*stance,d>0?-4:-.6);
      c.save();
      turnJoint(c,ix+(sh.x-ix)*blend,iy+(sh.y-iy)*blend,
        sh.angle*blend-(pose.lean+(d>0?.025:0))*(1-blend),sh.ratio);
      boot(0,0,0,sh.scale);c.restore();continue
     }
     const [tx,ty]=pose.foot(fx,fy);
     boot(tx,ty,high*(.19-.49*step)-pose.lean-(d>0?.025:0),d>0?1:1.08)
   }
 }else if(mv>.025){
   // 偏相半个周期，摆动腿抬脚，着地段鞋底锁在地面。
   for(let d=1;d>=-1;d-=2){
     const high=Math.max(0,swing*d),x=(d>0?24:-15)*(1-mv*.78)+stride*d*39;
     X(x,(d>0?-4:-.4)-high*21,high*(.22-stride*d*.34),()=>{
       boot(0,0,0,d>0?1:1.08)
     },1,1-high*.22)
   }
 }else{
   boot(24,-4,-.03,1);boot(-15,-.4,.01,1.08)
 }
 // 外袍自腰线垂下。右腿前伸，裙摆偏向背风一侧。
 if(!ride)X(0,0,0,()=>{
   A.part('legs');
   const T=robe;
   if(pose)sweep(false);
   else if(mv>.025)c.transform(1,0,-mv*.085+.06*stride,1,-mv*11+8*stride,0);
   if(priest){
     draw('M-20 -136 C-36 -88 -34 -66 -65 -38 Q-48 -34 -40 -27 Q0 -16 43 -29 L63 -36 Q38 -61 21 -137Z',linen);
     flat('M-23 -110 Q-25 -73 -54 -42 L-27 -58 -36 -32 Q-23 -33 -18 -54 L-12 -43 -6 -75 2 -69 13 -118Z',fold);
     flat('M24 -112 Q32 -64 51 -42 L39 -48 36 -34 17 -50Z',fold);
     flat('M-8 -127 Q-28 -80 -19 -48 L-14 -68 10 -32 35 -38 20 -120Z',cream);
     L('M-54 -40 Q-22 -26 -4 -30 Q33 -27 53 -39',cloth,5);
     L('M-46 -37 Q-14 -24 3 -28 Q31 -25 48 -35',light,1.6);
     draw('M-19 -132 Q-24 -92 -46 -67 Q-30 -66 -17 -71 Q-15 -59 8 -50 L29 -66 44 -72 Q26 -106 22 -134Z',cloth);
     flat('M-19 -126 Q-16 -97 -36 -74 L-18 -82 8 -59 1 -115Z',sun);
     flat('M19 -122 Q20 -86 36 -74 L24 -72 8 -55 5 -116Z',night);
     L('M-38 -71 -16 -78 Q-12 -67 8 -56 L26 -71 37 -74',light,2.2);
     if(T){
       draw('M-30 -97 Q-37 -57 -68 -33 L-51 -30 -45 -20 Q-20 -53 -17 -105Z',cream,2);
       L('M-57 -35 -49 -34 -45 -27 Q-31 -48 -29 -53',brass,2)
     }
   }else if(T){
     draw('M-20 -132 C-35 -91 -25 -73 -65 -34 Q-42 -25 -9 -30 Q13 -22 41 -33 L47 -39 Q36 -91 20 -132Z',linen);
     flat('M-24 -106 -1 -90 -30 -43 -8 -48 -3 -67 6 -56 3 -31 -7 -32 Q-24 -26 -54 -35Z',fold);
     flat('M11 -95 Q22 -70 31 -45 L21 -51 13 -39 6 -39Z',cream);
     flat('M23 -85 44 -43 35 -32 Q39 -54 23 -85Z',shade);
     L('M-43 -36 Q-25 -31 -10 -36 Q19 -29 41 -40',wine,2.2);
     draw('M17 -135 Q39 -114 41 -84 Q43 -48 69 -31 L51 -25 46 -16 Q22 -38 16 -91Z',night);
     flat('M26 -107 Q30 -66 54 -35 L48 -27 Q36 -39 29 -58Z',cloth);
     flat('M40 -68 Q44 -46 65 -32 L55 -31Z',sun);
     L('M27 -66 Q36 -38 47 -24 L50 -29 61 -33',brass,1.95);
     draw('M-20 -135 Q-32 -119 -34 -92 Q-37 -48 -89 -36 Q-83 -30 -65 -28 L-69 -20 Q-35 -12 -15 -27 Q-5 -47 0 -63 L7 -73 14 -124Z',G(-53,-117,-13,-25,sun,cloth,night));
     flat('M-10 -116 Q-15 -76 -48 -43 L-32 -47 Q-47 -31 -72 -32 L-62 -30 -66 -22 Q-44 -19 -20 -31 L-5 -66Z',night);
     flat('M-18 -91 C-33 -59 -26 -46 -72 -36 Q-30 -36 -18 -91Z',sun);
     flat('M-8 -83 Q-7 -55 -26 -32 Q-17 -37 -13 -43 L-16 -31 Q-34 -21 -53 -22 Q-18 -36 -8 -83Z',darkest);
     L('M-75 -35 -58 -33 -62 -24 Q-36 -19 -18 -32',brass,2.05);
     flat('M-60 -25 Q-46 -20 -35 -27 L-45 -25 -53 -27 -54 -24Z',light);
     draw('M-14 -135 12 -90 Q8 -60 5 -34 L-1 -21 -15 -26 -34 -32 Q-10 -74 -14 -135Z',cloth,1.7);
     flat('M-12 -108 Q-6 -64 -27 -37 L-16 -37 Q-2 -62 -12 -108Z',sun);
     flat('M-3 -112 Q6 -69 -8 -26 L-1 -23 Q8 -37 11 -97Z',night);
     L('M-18 -70 Q-22 -48 -30 -34 L-3 -25',brass,1.8);
     draw('M-26 -47 -20 -44 -16 -52 -16 -42 -7 -40 -18 -39 -22 -29 -22 -40Z',light,1);
     draw('M-6 -132 Q-1 -106 9 -88 Q10 -57 0 -26 Q17 -46 19 -78 Q22 -116 16 -134Z',wine,1.4);
     flat('M-4 -129 Q1 -106 12 -94 L13 -75 15 -88 14 -129Z','#ea5941');
     L('M14 -93 Q17 -56 7 -38',brass,1.75)
   }else{
     draw('M-19 -134 Q-28 -78 -48 -40 Q-33 -30 -8 -32 Q14 -23 39 -34 L48 -39 Q34 -65 21 -136Z',linen);
     flat('M-24 -99 -5 -101 -22 -47 -14 -52 -14 -38 Q1 -34 11 -37 Q-6 -42 4 -81 L23 -106 28 -65 Q40 -44 45 -39 L36 -34 27 -59 26 -37 18 -61 15 -31 Q1 -29 -8 -34 Q-29 -32 -45 -41Z',fold);
     flat('M14 -73 22 -50 17 -45Z M-7 -55 -11 -40 1 -37 -4 -45Z',cream);
     L('M-39 -41 Q-24 -34 -9 -38 Q15 -29 42 -41','#917564',1.2);
     draw('M-23 -132 Q-34 -81 -57 -56 Q-31 -40 -7 -48 Q-3 -71 5 -91 Q11 -69 16 -59 Q40 -55 52 -65 Q36 -75 22 -137Z',cloth);
     flat('M-32 -94 -6 -104 -36 -58 -29 -61 Q-21 -69 -16 -71 L-28 -52 Q-20 -54 -14 -65 L-14 -54 -7 -56 -3 -75 8 -100 17 -66 35 -63 24 -80 45 -65 30 -94 17 -130 -21 -122Z',night);
     flat('M-24 -96 -38 -60 -46 -58Z M-10 -105 -2 -100 -16 -85Z M18 -112 Q27 -83 38 -75 Q28 -79 25 -75Z',sun);
     L('M5 -82 Q19 -67 10 -43 L5 -38 -2 -44',sun,1.6);
     L('M-48 -56 Q-31 -48 -11 -53 L2 -93 M11 -90 19 -63 Q37 -60 44 -66','#c1b998',1.55);
   }
   if(skirt>0&&skirt<5){
     if(skirt===1)L('M-39 -45 Q-28 -35 -9 -40 M21 -41 39 -46',light,2.8);
     else if(skirt===2)draw('M-39 -64 -22 -53 -15 -34 -30 -38 -43 -26Z',night,1.7);
     else if(skirt===3)draw('M-29 -94 Q-35 -49 -62 -33 L-40 -37 -45 -20 Q-22 -38 -20 -88Z',cloth,2);
     else draw('M-32 -86 Q-46 -55 -70 -54 Q-57 -42 -40 -48 L-49 -32 Q-23 -33 -15 -79Z',cloth,1.95);
     stitch(skirt,skirt>2?-34:-29,skirt>2?-49:-45,.96)
   }
 },1.07,.87-bob/132);

  function orb(x,y,r){
    const T=wand;
    X(x,y,0,()=>{
      E(0,0,11,11,R(-3,-5,17,...(T?['#fffacf','#ffad39','#e33615','#7e1443']:['#f8ffff','#67f4ff','#367ae2','#253588'])),ink,2);
      E(-3,-5,3.4,2.1,'#ffffff');
      L('M7 1 Q5 7 1 8',T?'#ffcf54':'#8effee',1.8)
    },r/11)
  }

 // 圣职的日轮与烛火，东土的玉环、莲瓣和流苏。只有正在装备的法杖参与绘制。
 function votive(){
   const gold=G(-24,-105,24,-86,'#9c5a31','#ffecae','#d6994b','#ffe998');
   const jade=priest?(wand?'#73eacf':'#8accff'):wand?'#ff964d':'#7ededd';
   draw('M-5 -61 -2 -74 5 -61 3 91 0 109 -4 92Z',wand?cream:leather,2.35);
   L('M-1 -56 0 88',wand?fold:'#ba8458',1.6);
   draw('M-5 78 4 75 3 89 0 109 -4 91Z M-5 -34 4 -37 4 -29 -5 -26Z',brass,1.7);
   if(east){
     X(-9,-76,-.2+.1*flow+.31*cast,()=>{
       L('M0 0 -3 16',light,1.8);
       draw('M-4 9 -1 13 -3 17 0 34 -10 32 -6 17 -8 13Z',priest?cloth:wine,1.5);
       L('M-8 17 -2 17',brass,2)
     })
   }
   X(0,-94,0,()=>{
     if(wand){
       draw('M-27 -6 -17 -13 -10 -10 -4 -19 0 -37 5 -20 14 -10 30 -11 20 2 6 13 0 29 -9 12Z',gold,2);
       flat('M-17 -7 0 -25 14 -7 6 10 -8 8Z',night)
     }
     if(east){
       E(0,-6,17,17,null,ink,10);
       E(0,-6,17,17,null,wand?jade:cream,5.7);
       E(0,-6,17,17,null,light,1.1);
       draw('M-19 4 Q-17 -8 -28 -16 Q-31 3 -19 13 L0 22 20 10 Q30 0 28 -14 Q19 -9 17 5 Q10 4 7 6 L0 11 -7 6Z',gold,2);
     }else{
       E(0,-4,17,17,null,ink,7);E(0,-4,17,17,null,gold,3.8);
       draw('M0 -23 4 -7 14 -4 4 0 0 16 -4 0 -14 -4 -4 -7Z',cream,1.8);
       draw('M-7 18 Q-25 10 -27 -4 L-17 2 -20 -5 Q-10 -3 -4 7 L0 12 7 3 21 -5 18 1 26 -3 Q19 15 8 18Z',cream);
       L('M-24 1 -14 8 -9 8 M10 9 15 8 23 0',brass,1.55)
     }
     draw('M-13 11 0 17 14 11 6 22 0 39 -6 23Z',gold,2);
     flat('M-5 19 4 18 0 28Z',night);
     X(0,-4+flow,0,()=>{
       draw('M0 -11 Q-11 0 0 7 Q11 0 0 -11Z',jade,1.6);
       flat('M0 4 Q-4 2 0 -6 Q3 0 0 4Z',cream);
       if(!A.low)E(0,-1,19,19,R(0,-1,19,jade+'cb',jade+'00'))
     },1+.23*cast)
   },wand?1:.78);
 }
 // 暮星杖。细金环和月牙承托一颗暖橙色晶核。
 function staff(){
   A.part('weapon');
   if(!A.unarmed&&!A.specialWeapon(0,0,0,1)){
    if(A.wl){const n=wlSetStaffOf(A.item('weapon'));if(n)wlSetStaff(A,n,cast);else wlStaff(A,wand,flow,cast)}
    else if(priest||east)votive();
    else starStaff();
    // 有自带画稿的专属杖走独立外观，这里的饰带只给普通杖。
    if(!A.wl&&staffRank===1)L('M-4 -41 3 -36 M-4 -36 3 -31 M-4 -31 3 -26',light,2);
    else if(!A.wl&&staffRank>=2&&staffRank<=4){
      draw(staffRank===2?'M-11 -61 -3 -52 10 -62 6 -46 0 -40 -7 -48Z':'M-17 -66 -4 -53 2 -61 16 -68 7 -46 0 -38 -12 -50Z',cloth,1.9);
      stitch(staffRank,0,-49,.72)
    }
   }
   A.part('');
   draw('M-10 6 Q-14 1 -9 -6 L-5 -10 4 -9 Q10 -9 8 -4 Q10 -1 7 0 Q9 3 6 4 Q6 7 2 8 L-6 9Z',skin,1.9);
   flat('M-11 1 -3 -1 2 -4 0 1 2 6 5 6 -2 7 -6 6Z','#ae7767');
   L('M8 -5 2 -5 M7 -1 2 -1 M6 3 3 3','#795052',1.05);
   draw('M-11 1 Q-9 -10 -6 -11 Q1 -11 2 -7 L-4 -5 -5 0',skin,1.4)
 }
 function starStaff(){
   const T=wand,bronze=G(-9,-98,12,-91,'#9d5831','#ffe094','#c5813e','#ffe698');
   if(T){
     draw('M-4 -69 4 -69 2 95 0 112 -3 95Z',G(-5,0,4,0,'#955252','#53283e',darkest),2.4);
     L('M-2 -36 -1 91 M-4 78 3 76 M-4 82 3 80',brass,1.4);
     draw('M-6 -32 4 -36 4 -28 -4 -25Z M-5 24 5 21 4 27 -5 30Z',brass,1.6);
     draw('M-1 -45 -7 -70 -15 -82 0 -76 15 -83 6 -66Z',bronze,2);
     flat('M-5 -73 0 -69 8 -76 0 -53Z',night);
     L('M-4 -63 0 -60 4 -64',light,1.2);
     X(0,-99,0,()=>{
       E(0,0,21,21,null,ink,4);E(0,0,21,21,null,brass,1.9);
       draw('M-1 28 C-35 24 -36 -25 8 -32 C-18 -23 -24 14 18 13 Q14 23 4 25 L1 31Z',bronze);
       flat('M-24 -3 C-18 16 -6 17 15 15 Q3 22 -8 21 Q-22 17 -24 -3Z','#ab5d33');
       L('M-23 -5 Q-22 -20 -5 -26 M-12 18 Q-7 21 1 20','#fff2c2',1.7);
       X(5,-4+flow,0,()=>{
         orb(0,0,10);
         flat('M0 -8 1 -2 6 0 1 1 0 7 -2 1 -6 0 -2 -1Z','#fff9cd');
         E(0,0,20,20,R(0,1,20,'#ffb22b70','#fc722428','#e95d1300'));
       },1+.2*cast)
     });
   }else{
     draw('M-4 103 -4 55 -5 29 -3 -29 -6 -59 Q-6 -74 -16 -88 C-21 -110 1 -123 14 -108 Q22 -99 13 -85 L8 -90 C17 -110 -11 -111 -6 -94 Q-6 -79 4 -76 L4 -61 2 -38 1 33 3 82 0 110Z','#955633');
     flat('M-6 -61 -4 -84 1 -77 1 -42 -2 -15 -2 103 1 92 0 -74 -13 -89Z','#50303a');
     L('M-3 -20 -4 -62 M-4 34 -3 8 M-15 -90 Q-17 -105 -4 -110 M7 -110 10 -108','#eab478',1.6);
     orb(4,-91,8.5);
     draw('M-11 -84 -1 -79 17 -91 6 -73 -2 -65Z',bronze,1.9);
     draw('M-8 -72 5 -71 4 -59 -7 -60Z',cloth,1.8);
     L('M-7 -69 4 -69 M-7 -64 4 -64',linen,1.2);
     L('M-3 92 2 91 M-3 -17 1 -16',brass,2.2)
   }
 }
 X(0,bob,0,()=>{
   if(twist){c.translate(0,-111);c.rotate(twist);c.translate(0,111)}
   A.part('chest');
   if(!A.work){
   draw('M14 -155 Q32 -169 39 -151 L50 -121 47 -104 26 -103 17 -127Z',night);
   // 图中 (33,-18) 是掌心。先绕肘抬前臂，再绕掌心转杖，所有杖形都沿用同一握点。
   const arm=pose?(priest?-.16:-.07)-.065*breath+(A.gait?.13:.18)*stride
     -(.31+(sky?.18:0))*drawIn-(sky?.46:bless?.51:.13)*send+.11*settle:0;
   function staffSleeve(){
     draw('M-10 -10 24 -22 32 -9 Q10 17 11 39 L-5 23 -15 22Z',T?cloth:linen);
     flat('M-5 -4 24 -14 19 -7 3 4 6 11 -3 4 -9 9Z',T?sun:cream);
     flat('M-10 7 0 5 8 11 23 -7 Q11 15 10 34 L-4 19 -13 17Z',T?night:fold);
     A.part('hands');
     draw('M17 -22 27 -25 36 -12 25 -2Z',wrists?linen:night,1.9);
     L('M19 -19 26 -7',wrists?brass:sun,1.45);
     if(cuff>0&&cuff<5&&!A.low)L('M21 -23 30 -10',brass,cuff<3?1.6:3);
     // 抬杖时腕部回正，杖头错开脸和帽檐。
     // 长颈坐骑上收腕立杖，握把仍在同一只手里。
     const tilt=(!priest&&staffForm&&!ride) ? .155 : 0;
     const wrist=pose?(priest?.17:.28)+tilt-arm+.028*flow+.048*stride-(A.gait?.039+.034*A.gait.run:priest?.062:.125)*mv+.046*drawIn
       +(sky?-.022:bless?.035:frost?.55:.47)*send+(bless?.083:.18)*settle:
       .225+tilt+lift-.015*flow-.05*stride-.66*point-(ride?.21*(A.saddle?.clearance||.4)+.25*point:0);
     X(33,-18,wrist,staff,1.05,1.02)
   }
   // 游泳章在原手肘支点注入划水转角，陆上玩家另算送杖距离。
   if(pose)X(42-3*drawIn+7*reach*send-2*stride,-112+2*stride-5*mv-3*send,arm,staffSleeve);
   else X(42,-112,-lift+.035*flow+.12*stride+point,staffSleeve);
   }
   X(0,0,0,()=>{
   A.part('chest');
   // 交叠领口，贴身腰封。
   draw('M-11 -187 14 -188 Q30 -182 29 -170 Q38 -159 26 -149 L20 -135 23 -124 Q4 -117 -22 -129 L-19 -152 -34 -174Z',T?cloth:linen);
   flat('M-20 -160 -9 -145 Q9 -145 24 -156 L15 -123 -19 -128Z',T?night:fold);
   flat('M-14 -173 8 -150 Q21 -157 19 -179Z',T?cream:'#f1e5cc');
   A.part('');
   draw('M-7 -208 12 -208 11 -191 16 -185 8 -166 -9 -184Z',skin,1.65);
   flat('M-6 -190 -5 -201 10 -201 11 -191 5 -181Z','#b77966');
   A.part('chest');
   draw('M-32 -185 -13 -193 Q-10 -180 21 -152 L17 -143 -16 -161Z',T?night:cloth,1.55);
   draw('M12 -186 23 -181 Q25 -158 -8 -130 L-20 -137 Q17 -161 12 -186Z',T?night:cloth,1.5);
   L('M-12 -189 Q-9 -180 6 -168 M17 -182 Q23 -161 -12 -135',T?brass:sun,1.45);
   if(priest){
     draw('M-21 -155 Q0 -144 21 -154 L23 -128 Q4 -113 -22 -128Z',cream,1.8);
     draw('M-24 -137 Q0 -130 22 -139 L24 -127 7 -119 -24 -126Z',night,1.7);
     L('M-20 -132 0 -128 15 -131',brass,2)
   }else if(T){
     draw('M-23 -144 -2 -132 23 -138 22 -122 Q-4 -114 -24 -131Z',darkest);
     L('M-18 -130 Q-5 -124 18 -127','#9b6d55',1.2);
     draw('M-6 -132 16 -135 16 -128 -5 -126Z',brass,1.35);
     L('M0 -130 12 -131',light,1.1)
   }else{
     draw('M-21 -139 Q-1 -132 22 -137 L23 -127 Q4 -122 -22 -130Z',leather);
     P('M3 -135 15 -135 15 -126 3 -125Z',null,brass,2);
     L('M10 -131 15 -131',light,1.2);
     draw('M23 -179 Q19 -151 -28 -114 L-32 -122 Q10 -156 16 -183Z','#8a573f',1.75);
     L('M13 -164 Q5 -154 -19 -131','#cf9561',1.1);
     X(-28,-119,.11+.05*flow,()=>{
       draw('M-13 -5 Q-2 -9 13 -5 L16 24 Q3 30 -15 23Z',leather);
       draw('M-13 -6 Q1 -11 14 -5 L14 8 Q0 17 -14 8Z','#9f6747',1.8);
       L('M-10 -3 Q-5 -5 8 -4','#d49f68',1.45);
       draw('M-2 5 3 6 3 17 -2 17Z',leather,1.4);
       E(1,10,2,1.9,light,ink,1)
     })
   }
   if(chest>0&&chest<5){
     if(chest===1)draw('M-21 -125 Q-6 -121 18 -128 L18 -121 -8 -112 -19 -117Z',leather,1.65);
     else if(chest===2)draw('M-15 -154 8 -144 24 -151 19 -130 3 -124 -11 -132Z',night,1.7);
     else if(chest===3)draw('M-17 -148 2 -142 22 -148 16 -129 9 -112 0 -120 -8 -115Z',night,1.95);
     else draw('M-17 -155 Q7 -131 22 -153 Q18 -117 1 -112 L-8 -126 -11 -119Z',cloth,1.95);
     if(chest===1)E(-4,-123,2,2,light);
     else if(chest===2)L('M-10 -144 5 -134 19 -142',brass,2.05);
     else L(chest===3?'M-14 -144 -2 -129 4 -134 11 -130 20 -143':'M-13 -143 Q7 -121 19 -144 Q12 -124 1 -120',light,1.8)
   }
   if(!A.work){
   draw('M-18 -178 Q-28 -190 -37 -170 Q-44 -145 -53 -129 L-42 -111 Q-25 -127 -19 -149Z',cloth);
   flat('M-30 -167 Q-37 -140 -43 -136 L-31 -142 -26 -158Z',sun);
   flat('M-20 -161 -35 -132 -44 -126 -44 -118 -26 -133Z',night);
   }
   },1.10,.87);

   if(east){
     X(-16,-110,.12*wind+.13*stride+trail,()=>{
       draw('M-9 -5 5 -1 -2 33 -16 45 -11 23Z',priest?linen:wine,1.7);
       E(-3,4,6,6,priest?'#4a927f':'#7fbbab',ink,1.6);
       E(-3,4,2,2,cream);
       L('M-7 11 -12 29 M-4 12 -7 25',light,1.25)
     })
   }
   // 牧师举掌祝祷，法师掌心托起一星明火。抬掌从手肘展开。
   if(!A.work){
   const turnPalm=pose?.057*breath-.29*stride+.14*drawIn+(bless?.48:sky?.37:.13)*send-.10*settle:0;
   if(pose){c.save();c.translate(4*drawIn-(bless?6:4)*send+5*stride,(priest?-4:-3)*send)}
   if(priest)X(-55,-111,.05*flow+(pose?turnPalm:(prayer?.37:guard?.08:strike?-.20:.29)*cast-.16*stride),()=>{
     draw('M27 -22 Q-5 8 -11 -18 L-28 -16 Q-38 8 -24 32 L-10 31 -2 42 Q18 29 27 -22Z',cream);
     flat('M-29 0 Q-17 16 9 -3 L6 11 -11 18 -19 12 -20 25Z',linen);
     flat('M0 33 -16 21 -5 24 10 10Z',fold);
     L('M-27 18 -19 26 -10 23 -2 34 7 24',cloth,5.1);
     L('M-27 20 -21 29 -10 26 -2 37 6 28',brass,1.5);
     A.part('hands');
     draw('M-32 -19 -14 -28 -7 -14 -27 -3Z',wrists?cloth:night,2);
     L('M-30 -14 -12 -22',light,2);
     if(wrists)L('M-27 -9 -10 -18',brass,1.8);
     if(cuff===1||cuff===2)E(-20,-16,cuff+1,cuff+1,light,ink,1.2);
     else if(cuff===3||cuff===4)draw(cuff===3?'M-31 -16 -35 -5 -23 -11 -18 -6 -11 -17Z':'M-30 -19 Q-26 2 -11 -14 L-22 -12Z',light,1.5);
     A.part('');
     X(-23,-22,pose?-.18*drawIn+(strike?.42:-.65)*send+.13*stride:(strike?.62:prayer?-.51:-.22)*cast,()=>{
       draw('M-6 6 Q-15 -4 -9 -11 L-8 -18 Q-7 -24 -4 -21 L-3 -12 -1 -21 Q3 -25 3 -18 L2 -8 Q8 -11 10 -7 L7 -2 4 4Z',skin,2.1);
       flat('M-10 -6 -6 -9 -3 -7 3 -8 6 -5 1 1Z','#be7d63');
       L('M-3 -13 -4 -6 M-10 -4 -6 -3 M1 -4 5 -8','#87544d',1.35);
       if(cast>.001)X(-4,-33,-.36*cast,()=>{
         c.save();c.globalAlpha*=cast;
         const hue=shadeCast?'#cf87ff':mend?'#7bf1ae':'#ffda6b';
         if(!A.low)E(0,0,29,29,R(0,0,29,'#fffcaaae',hue+'99',hue+'00'));
         if(guard)P('M0 -16 Q4 -11 14 -12 Q15 7 0 17 Q-15 7 -14 -12 Q-4 -11 0 -16Z',hue+'6d',cream,2);
         else if(strike)flat('M0 -23 6 -7 13 -10 8 0 0 19 -7 0 -12 -11 -5 -7Z',hue);
         else E(0,0,13,13,null,hue,2.8);
         if(mend)flat('M-4 -12 4 -12 4 -4 11 -4 11 4 4 4 4 12 -4 12 -4 4 -11 4 -11 -4 -4 -4Z','#ebfff4');
         else flat('M0 -18 3 -4 14 0 3 4 0 18 -3 4 -14 0 -3 -4Z',shadeCast?'#f7deff':'#fffad6');
         c.restore()
       },.45+cast*(prayer?.87:.6))
     })
   });
   else X(-44,-114,.05*flow+(pose?turnPalm:(sky?.51:frost?-.12:storm?.43:arcane?.14:.32)*cast-.14*stride),()=>{
     draw('M19 -20 6 -4 -18 -19 -33 -12 Q-30 11 -36 25 L-27 24 -33 37 Q1 30 10 7Z',G(-17,-20,-5,23,sun,cloth,night));
     flat('M5 -3 13 -9 Q6 2 -9 2 L-23 -4 -14 6 Q2 10 -4 11 Q-13 17 -24 18 L-26 27 Q0 19 6 7Z',night);
     flat('M-26 -2 -20 7 -27 16Z',sun);
     L('M-30 21 -21 19 -26 31 Q-6 26 1 18',T?light:linen,1.8);
     A.part('hands');
     draw('M-29 -26 -12 -13 -20 5 -32 -3 -38 -14Z',wrists?wine:linen,2);
     L('M-27 -21 -18 -13 -23 -3',wrists?light:fold,1.65);
     if(cuff===1||cuff===2)E(-24,-10,cuff+1,cuff+1,light,ink,1.2);
     else if(cuff===3||cuff===4)draw(cuff===3?'M-30 -15 -25 -2 -12 3 -17 -6 -12 -14Z':'M-29 -12 Q-13 3 -11 -16 Q-14 -10 -29 -12Z',light,1.45);
     // 绕真实腕口转动，掌心和浮火一起移动，避免抬手时袖口与手指错开。
     X(pose?-26:19,pose?-14:-25,pose?-.61*turnPalm+(frost?.12:-.09)*send:(frost?.22:sky?-.28:-.16)*cast,()=>{
      if(pose)c.translate(45,-11);
      A.part('');
      P('M-45 6 Q-48 -4 -52 -6 Q-58 -6 -54 2 L-64 -1 Q-69 -8 -72 -5 L-72 -2 Q-81 -7 -78 1 L-68 11 Q-62 15 -55 16Z',A.low?skin:G(-66,-6,-65,15,'#fff2d0',skin,'#d3826b'),ink,2.2);
      L('M-72 -2 -65 5 -60 5 M-64 -1 -61 1 M-55 2 Q-52 2 -51 5','#b06161',1.4);
      A.part('hands');
      P('M-57 16 -46 0 -41 5 -52 21Z',wrists?G(-50,3,-53,19,cream,brass,light):leather,ink,1.9);
      A.part('');

       X(-65,-18+1.7*wind-7*cast,.025*flow,()=>{
         const ember=flare||restingForm==='mage0'||(!key&&T&&!restingForm);
         const soul=A.wl&&[,['#17805f','#5cf5b8','#effff4'],['#2f86c8','#9fecff','#ffffff'],['#f0641e','#ffcb4e','#fffbe2']][A.form.chest]||['#1f7a5a','#4fe79a','#eaffd8'];
         const fire=A.wl?soul[1]:ember?'#fc681a':arcane||storm?'#bc90ff':'#4aabfa';
         if(!A.low)E(0,0,25,25,R(0,1,25,fire+'9a',fire+'42',fire+'00'));
         if(frost){
           P('M0 -19 9 -3 0 11 -8 -3Z','#80cde9','#dbf8ff',1.5);
           flat('M0 -18 0 3 -7 -3Z M7 -3 0 11 0 2Z','#f2ffff');
           if(key!=='m_ice')E(0,-2,15,6,null,'#a0efff',1.8);
           return
         }
         if(arcane||storm){
           if(storm)P('M5 -20 -10 0 -2 -1 -6 14 11 -6 2 -5Z','#f3ecff','#b89cf4',1.5);
           else{E(0,-3,11,11,null,'#e3bfff',2);L('M-7 -3 0 -11 7 -3 0 5Z','#f9eaff',2)}
           return
         }
         flat('M0 10 C-13 10 -8 0 -10 -9 Q-5 -7 -5 -3 C-2 -11 -4 -10 0 -19 Q1 -14 5 -10 L8 -12 Q7 -7 10 0 Q11 8 0 10Z',
           A.wl?G(0,-14,0,10,...soul):ember?G(0,-14,0,10,'#ec4250','#ff6a16','#ffe26a'):G(0,-14,0,10,'#6c72e5','#449cf4','#83fff6'));
         if(key==='m_meteor')E(0,0,7.5,7.5,'#9f372f','#ffb643',1.5);
         flat('M0 7 Q-4 7 -6 0 L-2 2 0 -8 2 -1 5 -3 Q7 5 0 7Z','#fff7d9');
         if(cast>.001&&!A.low){
           c.save();c.globalAlpha*=cast;
           for(let i=0;i<3;i++){
             const q=(t*.8+i*.35)%1;
             E((i%2?1:-1)*(10+q*5),-17*q-3,1.4,2.6,ember&&!A.wl?'#ffc856':'#abf7ff')
           }
           c.restore()
         }
       },(T?.78:.57)+cast*(sky||key==='m_pyro'?.82:.65))
     })
   });
   if(pose)c.restore();
   }
   X(0,0,0,()=>{
   A.part('shoulder');
   const T=trim;
   // 飘肩短斗篷。衣领下只留一枚月形别针。
   if(priest){
     // 双垂带只有下端受步伐影响，肩扣留在原位。
     X(-7,-165,.065*wind+.13*mv+trail,()=>{
       draw('M-14 -3 -1 0 -3 45 -11 101 -27 95 -18 49Z',cloth,1.7);
       flat('M-11 2 -5 11 -16 91 -23 89Z',sun);
       L('M-24 88 -12 93 M-22 83 -12 87',light,2.2)
     },1,ride?.59:1);
     X(17,-164,.035*wind+.075*mv+.71*trail,()=>{
       draw('M-5 0 8 -2 12 36 9 83 6 107 -3 113 -10 105 -2 40Z',night,1.9);
       flat('M0 8 6 9 8 44 3 98 -6 102 1 50Z',cloth);
       L('M-8 101 -3 106 5 101 M-8 96 -3 101 6 95',light,1.7);
       flat('M1 65 3 78 8 81 2 83 0 93 -2 84 -6 81 -1 78Z',light)
     },1,ride?.63:1);
     draw('M-9 -197 Q-27 -194 -41 -182 L-50 -150 -24 -146 -7 -153 11 -145 26 -156 43 -154 Q39 -188 14 -195 L11 -181 -5 -178Z',cream);
     flat('M-38 -180 -47 -156 -36 -159 -28 -180 -31 -162 -10 -171 -14 -186Z M23 -170 35 -160 26 -181Z',linen);
     draw('M-14 -194 Q-14 -179 9 -167 L19 -191 27 -184 12 -152 Q-18 -163 -27 -190Z',cloth,1.8);
     L('M-21 -187 Q-15 -172 11 -159 L21 -181 M-43 -153 -30 -151 -23 -155 M28 -160 38 -159',brass,2.3);
     if(T){
       draw('M-20 -172 Q-36 -168 -46 -184 Q-46 -177 -42 -171 L-55 -174 Q-51 -163 -39 -160 L-46 -155 Q-28 -149 -20 -172Z',cream,2);
       L('M-47 -169 -34 -163 -26 -165',brass,1.5);
       E(10,-163,8,8,light,ink,1.7)
     }
     E(10,-163,5,5,T?'#78dcbc':'#9dc8ec',ink,1.6);
     E(8,-165,1.6,1.6,cream)
   }else if(T){
     draw('M-11 -198 Q-26 -189 -34 -186 Q-43 -180 -48 -157 L-54 -150 Q-24 -148 -17 -154 Q1 -143 15 -151 L35 -160 39 -157 Q38 -188 15 -191 L10 -182 Q-4 -177 -11 -198Z',cream);
     flat('M-10 -192 Q0 -163 25 -167 L17 -158 Q2 -158 -11 -166 L-20 -174 -23 -185Z',linen);
     flat('M-36 -176 -47 -153 -23 -159 -30 -159 -18 -179Z',linen);
     flat('M-27 -184 Q-24 -160 8 -155 Q-24 -158 -27 -184Z M-13 -191 Q12 -180 16 -191 L23 -184 12 -176Z',fold);
     draw('M-11 -198 Q-27 -195 -29 -187 Q-16 -156 15 -163 Q-4 -174 -11 -198Z',cream,1.65);
     flat('M-24 -187 Q-13 -169 1 -167 L-7 -174Z',linen);
     L('M-19 -158 Q-5 -149 9 -153 M18 -155 34 -165 M-41 -154 -30 -156',brass,1.85);
     E(13,-162,7.4,8,brass,ink,1.9);
     E(13,-162,5.4,6,wine,ink,1);
     P('M14 -166 Q7 -161 15 -159 Q9 -157 9 -162 Q9 -166 14 -166Z',light,null)
   }else{
     draw('M-8 -195 Q-26 -198 -39 -176 L-45 -154 Q-23 -153 -17 -158 Q0 -173 7 -169 L35 -167 Q35 -184 17 -190 L14 -180 Q0 -178 -8 -195Z',cloth);
     flat('M-36 -174 -40 -162 -31 -166 -19 -184Z',sun);
     flat('M-10 -188 Q-3 -177 13 -178 L27 -173 6 -173 -11 -177 -32 -158 -29 -166Z',night);
     draw('M-8 -198 Q-23 -196 -29 -183 Q-13 -174 10 -172 Q-7 -182 -8 -198Z',sun,1.8);
     L('M-23 -185 Q-17 -181 -7 -181 M-39 -157 -26 -160',linen,1.85);
     E(10,-173,4,4,brass,ink,1.55)
   }

   if(shoulder>0&&shoulder<5){
     draw(clothShoulder[shoulder],shoulder===4?sun:cloth,2);
     stitch(shoulder,shoulder<3?-37:-34,-163,.81)
   }
   },1.10,.87)
 });
 A.part('');
 if(pose){
   const gaze=(priest?.014:-.012)+.018*breath+.058*drawIn+(sky?-.098:bless?.068:-.037)*send-.021*settle;
   head(2+93*s(twist),-204+bob,gaze+.32*twist-.027*stride)
 }else head(2,-204+bob,.012*wind+(prayer?.14:sky?-.105:strike?-.035:.055)*cast);
}
