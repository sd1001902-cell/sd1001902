/* 幽都狱、天倾墟 17–27。沿用 05 原画的矢量曲线和配色。所有位移相对足底，不含舞台位移。 */
(()=>{
 'use strict';
 const {sin,cos,min,max,abs,PI}=Math,TAU=2*PI;
 const clips={
   t_fei:['骨面蛇尾 · 蜚',1.54,65,-86,133,-90,68],
   t_taowu:['獠牙锁链 · 梼杌',1.42,73,-92,144,-64,76],
   t_tuo:['铜鼓鳞甲 · 鼍',1.23,57,-77,155,-42,60],
   t_qiongqi:['苍翼虎 · 穷奇',1.42,78,-81,145,-44,83],
   t_lei:['赤墨双首 · 鸓',1.54,67,-102,131,-47,null],
   t_hundun:['六足四翼 · 浑沌',1.45,9,-74,102,-53,52],
   t_yong:['四目旱枭 · 颙',1.54,12,-103,31,-99,null],
   t_taotie:['青铜鼎兽 · 饕餮',1.32,3,-83,136,-50,53],
   tq_xiqu:['披甲巨角 · 犀渠',1.36,68,-88,155,-82,66],
   tq_kunpeng:['鲲尾长翎 · 鲲鹏',1.29,84,-105,146,-97,null],
   tq_xiangliu:['九首异蛇 · 相柳',1.33,1,-133,160,-47,64]
 };
 const widths=[218,235,274,238,220,237,218,258,250,268,250],meta={};
 for(const [i,[id,[type,k,x,y,u,v,w]]] of Object.entries(clips).entries()){
    meta[id]={type,head:[x*k,y*k],hit:[u*k,v*k],...(w?{stride:w/widths[i]}:{})};
 }
 const s=(a,b,t)=>{let k=max(0,min(1,(t-a)/(b-a)));return k*k*(3-2*k)};
 const pulse=(a,b,d,e,f)=>s(a,b,f)-s(d,e,f);
 const book=Object.create(null),paths=new Map();
 let c,R;
 function stamp(id,action,f,gain) {
   let loop=action==='move'||action==='idle',death=action==='death',attack=action==='attack';
   let mv=action==='move'?gain:0,step=loop&&f!==1?f:0,walk=step*TAU;
   let ease=action==='move'?gain:1,
       wind=attack?pulse(.01,.382,.416,.574,f):0,
       bite=attack?pulse(.437,.6,.612,.825,f):0,
       stun=death?pulse(.01,.145,.18,.385,f):0,
       settle=attack?pulse(.62,.727,.74,.995,f):0,
       fall=death?s(.16,.62,f):0,
       bump=death?pulse(.6,.694,.702,.814,f):0,
       tip=death?s(.31,.756,f):0,
       late=death?s(.44,.87,f):0,
       cast=wind,
       flex=attack?pulse(.27,.506,.51,.624,f):0,
       eye=death?s(.37,.54,f):loop?pulse(.63,.674,.682,.744,step)*ease:0;
   const stroke=sin(walk)*mv, heel=cos(walk)*mv, bob=sin(walk*2)*mv,
         tail=sin(walk-.71)*mv, pad=abs(stroke),
         t=1.18+(loop?.51*sin(walk)*ease:attack?sin(f*TAU)*.24:sin(f*PI*4)*.16*(1-fall));
   const arch=10*wind-4*bite+3*settle-10*stun+22*fall-4*bump-4*pad;
   const lean=-8*wind+9*bite-5*settle-10*stun+4*fall;
   const sweep=.032*stroke+.072*wind+.044*bite-.13*stun+.085*fall;
   return {id,t,mv,step,walk,bite,cast,stun,settle,fall,bump,tip,late,flex,eye,stroke,heel,bob,tail,pad,arch,lean,sweep,death,f,attack,
     bs:{},actor:null,rage:0,low:true,dead:fall,hit:0};
 }
 // 每轮前半段着地，脚掌相对角色匀速后移。摆动段脚尖朝下，落地收平。
 function foot(phase) {
   const u=(R.step+phase+2)%1,m=R.mv,w=clips[R.id][6];
   const z=u<.5?0:sin((u-.5)*TAU);
   return {x:(u<.5?.25-u:s(.5,1,u)*.5-.25)*w*m,up:z*z*m,roll:z*cos((u-.5)*TAU)*m};
 }
 function upper(x,y,roll=0,k=1){at(x+R.lean,y+R.arch,roll+R.sweep,k)}
 function neckRoot(x,y,a=0){
   let {lean,arch,cast,bite,stun,settle,fall,bump,tip,stroke}=R;
   at(x+lean-4*cast+7*bite+10*tip, y+arch*.70-6*stun+3*settle+3*stroke-2*bump, a-.18*stun+.22*tip);
 }
 function droop(x,y,a=0) {
   at(x+R.lean*.84,y+R.arch*.68,a+.31*R.tail-.21*R.stun-.31*R.bite+.16*R.cast-.95*R.late+.11*R.bump);
 }
 function fold(x,y,a=0,sx=1,sy=sx){at(x,y,a,sx,sy);c.translate(-x,-y)}
 function lid(d){
   if(!R.eye)return;
   c.save();c.globalAlpha*=R.eye;p(d,'#191724',1.8);c.restore()
 }
 function tile(_k,_x,_y,_w,_h,paint){c.save();paint();c.restore()}
 function draw(ctx,id,action,phase,weight=1) {
   if(!book[id])throw Error('未找到首领 '+id);
   R=stamp(id,action,phase,weight);c=ctx;
   c.save();const k=clips[id][1];c.scale(k,k);c.lineJoin=c.lineCap='round';
   try {book[id].painter(R)} finally {c.restore();c=null;R=null}
 }

  const ink='#161421',gold='#ebb866',ivory='#ffedc2',white='#fffaf0',pairs=[-1,1];
  const add=(id,w,h,painter)=>{book[id]={id,w,h,painter}};
  function p(d,fill,width=0,col=ink){
    let path=paths.get(d);
    if(!path){
      path=new Path2D(d);
      if(paths.size>=1750)paths.delete(paths.keys().next().value);
      paths.set(d,path)
    }
    if(fill){c.fillStyle=fill;c.fill(path)}
    if(width){c.lineWidth=width;c.strokeStyle=col;c.stroke(path)}
  }
  function oval(x,y,rx,ry,f,w=0,col=ink){
    c.beginPath();c.ellipse(x,y,rx,ry,0,0,PI*2);
    if(f){c.fillStyle=f;c.fill()}
    if(w){c.lineWidth=w;c.strokeStyle=col;c.stroke()}
  }
  function at(x,y,a=0,w=1,h=w){c.save();c.translate(x,y);if(a)c.rotate(a);if(w!==1||h!==1)c.scale(w,h)}
  function end(){c.restore()}
  function line(x,y,u,v,w,col=ink){
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=w;c.strokeStyle=col;c.stroke();
  }
  function gem(x,y,r,col,light=ivory){
    at(x,y,0,r*.1);
    p('M0 -13L9 0L0 13L-9 0Z',col,2.8);
    p('M0 -12L8 0L0 -3L-8 0Z',light);p('M0 12L8 0L0 -3Z','#1f16365c');end();
  }
  function shine(x,y,r,col=ivory){
    at(x,y,0,r*.1);p('M0 -12Q1 -1 9 0Q1 1 0 12Q-1 1 -9 0Q-1 -1 0 -12Z',col);end()
  }
  function glow(x,y,r,col,alpha=.5){
    if(!(r>0&&alpha>0))return;
    const grad=c.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,col);grad.addColorStop(1,'transparent');
    c.save();c.globalAlpha*=min(1,alpha);c.fillStyle=grad;c.fillRect(x-r,y-r,2*r,2*r);c.restore()
  }
 const khBestiary={p,oval,at,end,tile,gem,shine,line,glow,ink,gold,ivory,white,pairs,add};
// 幽都狱。青铜构件、嵌玉与甲片分层绘制，面部和四肢使用独立的局部关节。
(()=>{
 const {p,oval,at,end,tile,gem,shine,line,glow,ink,gold,ivory,white,pairs}=khBestiary;
 const {sin,cos,PI,max,min,abs}=Math;
 const black='#0d0c19',ochre='#ac6137',rust='#73313c',red='#e33935',fire='#ff8339',amber='#ffd35b',cream='#ffe3ae',
       steel='#52617b',silver='#a5b7cc',jade='#48bba8',teal='#176363',aqua='#92ffdf',cobalt='#29354f';
 function crest(scale,fill=gold){
   at(0,0,0,scale);
   p('M-12 -3L-4 -8L8 -4L8 5L-4 5L-4 -2L2 -2L2 1',null,2.3,fill);end()
 }
 // 兽足。攻击时重心向前压；迈步时前后脚反相。
 function paw(o,x,y,s,phase,base,lit,hoof=false){
   const F=foot(phase/PI*.5),{cast,bite,flex,stun,fall,tip,bump,settle}=o;
   const front=x>0, side=front?1:-1,near=y>-5,claw=front&&near&&o.id==='t_qiongqi';
   const drop=min(1,fall*(front?1:1.24));
   const spread=(front?1.5:-1.29)*(drop*.83+tip*.17);
   const lift=F.up*(hoof?11:15)+(front?flex*(claw?24:14):0)+stun*(front?14:0);
   const dx=F.x+side*(2*cast+3*bite+4*settle+6*stun)+(!front?-4*flex:claw?115*bite+14*flex:11*bite);
   const reach=dx+side*(near?32:24)*drop;
   const bend=-.019*(F.x-o.lean*.42)+.24*F.roll-.25*flex*side-(claw?1.01:.22)*bite*side-spread;
   const ground=y-lift-(near?23:16)*drop-3*bump;
   if(claw&&bite+flex>.04) {
     at(x+o.lean,y+o.arch-41,-1.28*bite-.42*flex,1,.9+bite*.67);
     p('M-14 -12Q8 -21 14 -1L15 33L-8 43L-17 23Z',base,3);
     p('M-9 -10Q-2 -17 11 -5L3 10L-6 14Z',lit);end()
   }
   at(x+reach,ground-abs(sin(bend))*11*(1-drop),bend,s);
   tile('paw'+base,-22,-46,51,50,()=>{
     p('M-14 -31L-16 -19L-10 -21L-14 -13L-9 -15L-12 -6L-9 -1L20 -1L21 -7L13 -14L10 -31L17 -36L10 -42L-9 -40L-18 -35Z',base,3);
     p('M-12 -35L-1 -37L-4 -21L-7 -25L-12 -22L-10 -30L-15 -31Z',lit);
     p('M1 -34L11 -36L7 -19L-4 -16L-1 -27L1 -25Z','#10112166');
     p('M-10 -22L1 -18L12 -22L12 -14L1 -10L-10 -13Z',gold,2);
     p('M-7 -20L1 -17L9 -20L9 -17L0 -14L-7 -16Z',ochre);
     if(hoof){
       p('M-12 -1L-8 -13L10 -12L20 -1H9L4 -7L5 -1Z',steel,2);
       p('M-7 -3L-4 -11L0 -10L-2 -3ZM11 -4L8 -9L15 -4Z',silver);
     }else{
       p('M-9 -4L-7 -12L5 -15L16 -11L20 -5L10 -7L9 -4Z',lit);
       for(let i=0;i<3;i++){at(-3+i*10,-5-2*i);p('M-4 -4Q2 -8 9 4L-3 2Z',cream,2);end()}
     }
   });end()
 }
 // 贪食。鼎足与鼎耳互相咬合，双层獠牙随上颚张合。转阶段唤醒额心。
 khBestiary.add('t_taotie',270,179,o=>{
   const {t,bite,cast,actor,rage}=o,ph=actor?.ph3||1,v=sin(t*2.55),j=max(bite,cast*.8),heat=ph>=3||rage>.5;
   for(const d of pairs){
     const F=foot(d>0?0:.5);
     at(84*d+F.x*.95+(d<0?34:17)*R.fall,-2-16*F.up-(d<0?49:17)*R.fall-8*R.stun,d*(v*.025-bite*.1+.57*R.fall)-.012*F.x,d,1);
     tile('leg',-27,-72,64,76,()=>{
       p('M-19 -54L-9 -31L-14 -14L-21 -8L-22 -1L17 0L23 -5L18 -16L21 -38L29 -52L4 -67Z','#1b3e40',3);
       p('M10 -54L15 -42L11 -29L7 -37L-1 -34L0 -19L10 -4L-14 -5L-5 -13L-4 -47Z','#498b74');
       p('M-11 -31L3 -26L17 -32L17 -25L2 -18L-10 -22Z',gold,2);
       p('M-20 -2L-8 -8L16 -7L20 -2Z',ochre,2);
       line(-9,-6,7,-5,2,gold)
     });end()
   }
   at(R.lean,-3+v*.8-7*R.pad-13*R.stun-6*bite-3*R.bump-8*R.fall,-.065*R.stroke-.07*cast+.09*bite-.21*R.stun+.31*R.fall);
   at(0,0,0,1,1-.23*R.tip);
   tile('bowl',-103,-136,206,140,()=>{
     p('M-95 -93L-83 -32L-48 -9L-11 -8L0 -1L11 -8L48 -9L83 -32L95 -93L61 -125L-61 -125Z','#1b403e',4);
     p('M-82 -92L-67 -41L-39 -20L39 -20L67 -41L82 -92Z',black,6,rust);
     p('M-56 -48Q0 -10 56 -48L32 -22H-32Z','#a91c35');
     p('M-43 -32Q-24 -50 0 -37Q24 -50 43 -32L20 -23H-20Z',red);
     p('M-29 -38Q-19 -42 -10 -38L-21 -35Z',fire);
     for(const d of pairs){
       at(0,0,0,d,1);
       p('M11 -11L50 -18L76 -41L83 -35L48 -12L13 -8Z',gold,2);
       p('M44 -24Q60 -48 49 -73Q71 -55 58 -32L67 -35L46 -18Z',ivory,3);
       p('M48 -24Q58 -42 54 -59Q64 -42 55 -31Z','#c28758');
       p('M3 -21L11 -32L17 -22L29 -35L32 -25L41 -38L42 -20L15 -16Z',cream,2);
       p('M2 -9L19 -12L30 -17L11 -16Z',jade);end()
     }
     gem(0,-13,8,red)
   });end();
   if(!o.low)glow(0,-53,37,heat?fire:red,.3+j*.4);
   for(const d of pairs){
     at((87+4*j-5*R.tip)*d,-85+2*v+23*R.late,-d*(.11*j+.022*v-.51*R.stun-1.10*R.tip-.16*R.tail),d,1);
     tile('handle',-24,-67,67,116,()=>{
       p('M-12 -42L7 -62L36 -56L40 -17L24 5L-5 3L-16 -14Z','#234d4b',4);
       p('M-4 -39L8 -53L29 -49L32 -21L19 -4L2 -6L-6 -19Z',black,3,gold);
       p('M-9 -30L13 -42L23 -37L22 -21L9 -14L-6 -19L0 -28L15 -32L11 -25L17 -24L18 -34L7 -35L-10 -23Z','#599d88');
       p('M-10 2L11 -11L33 3L21 7L22 24L6 42L-10 24Z','#29645c',3);
       p('M6 31L-4 18L8 3L17 18Z',gold,2);gem(7,18,6,red);
       p('M5 -61L35 -55L37 -38L30 -49L8 -53L0 -47Z','#8dc7a4')
     });end()
   }
   at(14*bite-7*cast-10*R.stun+24*R.tip,-60-3*v-21*j-9*R.flex+12*R.tip-4*R.bump,.18*bite-.09*cast-.28*R.tip,1,1-.17*R.tip);
   // 左右阴刻云角；眼睛下移形成怒视。
   for(const d of pairs){
     at(0,0,0,d,1);
     tile('mask',-11,-99,128,151,()=>{
       p('M22 -43L19 -65L41 -73L77 -70L104 -87Q110 -47 80 -33L62 -17Z','#325a52',4);
       p('M23 -61L44 -70L77 -66L101 -82L91 -61L65 -53L39 -60Z','#7fbaa2');
       p('M59 -69L65 -52L72 -45L73 -55L66 -69Z',gold,1.7);
       p('M0 -58L23 -65L72 -52L85 -42L95 -14L81 9L88 24L64 19L49 8L16 11L-5 2L-4 -51Z','#204b49',3);
       p('M6 -47L28 -54L83 -40L67 -37L41 -45L2 -31Z',jade);
       p('M7 -26L26 -44L83 -32L68 -13L38 -6L11 -11Z',black,2.5,gold);
       p('M12 -19Q33 -45 69 -29Q57 -11 26 -13Z','#ffbe53');
       p('M0 -37L20 -60L46 -58L98 -46L82 -35L44 -45L22 -40L10 -26Z',gold,3);
       p('M14 -44L27 -55L43 -53L69 -46L39 -48L23 -44Z',ivory);
       p('M24 -8L59 -12L79 -25L72 -5L59 4L37 -1L23 5Z','#67a385');
       p('M12 1L29 1L17 22ZM30 0L43 -3L34 16Z',cream,2.2);
       p('M56 0L75 -14Q73 31 57 39L61 17Z',ivory,3);
       p('M69 -4L72 -9L69 12L62 27L66 10Z','#c89759');
       at(81,-4,-.41,.8);crest(1);end()
     });
     at(38-5*j,-23,0,1,(1-.19*j)*(1-.95*R.eye));
     oval(0,0,10,9,heat?red:rust,2);p('M0 -8L4 0L0 8L-4 0Z',black);oval(-3,-4,2.8,2.8,white);end();
     if(R.eye)lid('M14 -20Q33 -47 68 -29Q46 -8 24 -13Z');
     p('M8 -32L31 -43L72 -38L51 -34L20 -21L15 -17Z',teal,2.1);
     p('M14 -31L32 -41L63 -37L37 -36L17 -26Z',gold);
     p('M24 -35L36 -40L48 -38L32 -36Z',cream);
     if(ph>=2){at(47,-63,0,1,1+.17*v);p('M-9 0Q-17 -20 0 -30Q-5 -16 7 -10L12 -20Q20 -8 8 0Z',heat?fire:jade,2);end()}
     end()
   }
   tile('boss',-37,-84,74,105,()=>{
     p('M0 -79L23 -55L12 -24L28 -4L15 10L0 6L-15 10L-28 -4L-12 -24L-23 -55Z','#2e625c',3);
     p('M0 -74L17 -53L0 -32L-17 -53Z',gold,2);
     p('M-10 -28L0 -21L10 -28L14 -20L0 -12L-14 -20Z',gold,2);
     p('M-21 -4L0 -10L21 -4L11 3L0 1L-11 3Z',black,2);
     line(-14,-4,-8,-2,2,jade);line(14,-4,8,-2,2,jade)
   });
   gem(0,-53,11,ph>1?fire:red);shine(-2,-57,3+j*3);
   end();end()
 });
 // 蜚。枯白面骨、翡翠瞳仁，尾蛇朝另一个方向搜索猎物。
 khBestiary.add('t_fei',244,165,o=>{
   const {t,bite,cast}=o,v=sin(t*2.7),hide='#27514e',lit='#558a7c',green='#abfc70';
   droop(-66,-67,.08*sin(t*2.5));
   tile('snake',-49,-73,68,84,()=>{
     p('M0 4C-32 -3 -45 -24 -32 -47Q-22 -59 -30 -64Q-4 -55 -20 -36Q-31 -16 12 -13Z',hide,3);
     p('M-3 -3Q-44 -10 -31 -44Q-36 -23 -19 -18Z','#69a591');
     p('M-32 -49L-19 -42L-20 -37L-34 -41ZM-37 -35L-21 -31L-21 -28L-37 -29ZM-37 -22L-20 -24L-19 -21L-35 -18Z',gold,1)
   });
   at(-24,-56,-.2*sin(t*3.4)+.48*R.stroke+.29*cast-.55*bite-.8*R.tip);
   tile('snakehead',-25,-20,43,32,()=>{
     p('M6 2L-5 -1L-21 5L-19 -4L-8 -15L11 -16L5 -10L12 -7Z',jade,2.5);
     p('M-16 -6L-2 -13L-4 -5Z',green,1.6);oval(-8,-8,1.8,3,black)
   });
   line(-17,3,-21,9+sin(t*5)*3,1.5,red);end();end();
   for(const x of [-39,50])paw(o,x,-8,.94,x<0?PI:0,'#182a32','#405c62',true);
   upper(0,-63+v*2);
   tile('body',-98,-59,180,97,()=>{
     p('M-83 12L-91 -6L-80 -31L-62 -41L-20 -42L-9 -54L-5 -44L9 -55L18 -42L38 -48L62 -32L75 -9L59 24L13 30L-43 22L-76 33Z',hide,4);
     p('M-83 -3L-75 -25L-56 -35L-19 -34L-4 -41L-19 -24L-57 -26L-51 -16L-72 -9Z',lit);
     p('M-76 -24L-56 -37L-36 -34L-55 -31Z',aqua);
     p('M-45 -9L-29 -17L-36 -4L-21 -9L-39 14L-45 3L-57 10Z','#173638');
     p('M-50 13L-34 8L-6 17L3 -3L16 -23L43 -4L30 28L3 28Z','#182e32');
     p('M-11 -33L6 -46L3 -32L30 -41L44 -31L8 -6L-13 0L-4 -14L-21 -8Z','#e5d5ad',2);
     p('M-13 -13L-2 -20L2 -37L8 -28L24 -35L13 -20L3 -16L-13 -2Z','#908167');
     for(let i=0;i<3;i++){
       at(-40+i*15,-13+(i%2)*14,-.2,.88,.88*(1-.93*R.eye));
       p('M-9 0Q0 -10 10 0Q0 9 -9 0Z',green,2);oval(0,0,2,4,ink);end()
     }
   });end();
   paw(o,-65,0,1.1,0,hide,lit,true);paw(o,18,-1,1.22,PI,hide,lit,true);
   neckRoot(57+5*bite+8*R.tip,-75+v*2+6*bite+5*R.tip,-.09+.19*bite-.26*cast+.17*R.flex+1.29*R.tip);
   for(const d of pairs){
     at(0,0,-.29*R.tip*d,d===1?.86:-1.08,1-.36*R.tip);
     tile('horn',-5,-77,69,78,()=>{
       p('M14 -12Q28 -28 40 -35Q55 -46 51 -71Q69 -40 42 -21L27 -6Z','#d8c39c',3);
       p('M21 -14L46 -35L55 -50Q55 -30 28 -9Z','#957155');
       p('M26 -32L37 -14L48 -22L35 -37Z',gold,2);
       p('M38 -29L41 -25L38 -22L34 -26Z',green);
       p('M15 -13L54 -12L38 1L20 -2Z',lit,2)
     });end()
   }
   at(25,34,.21*bite+.17*R.flex+.08*R.tip);
   tile('jaw',-24,-12,50,38,()=>{
     p('M-19 -4L20 -6L17 13L10 21L-10 18Z',hide,2.5);
     p('M-10 9L17 6L7 14L-5 13Z',lit)
   });end();
   tile('skull',-51,-55,102,105,()=>{
     p('M-39 -19L-45 -42L-17 -38L-3 -49L11 -39L21 -43L40 -25L43 4L32 12L41 28L15 45L-4 32L-27 30L-22 12L-41 16L-30 0L-43 3Z','#bca782',3);
     p('M-35 -35L-18 -32L-2 -43L4 -34L7 -36L36 -24L40 -4L31 6L27 -1L29 15L36 25L14 35L6 18L-5 16L-13 3L-27 5L-18 -5L-30 -5Z',ivory);
     p('M-22 -22L4 -36L33 -21L36 -8L17 13L-1 10L-24 -6Z',black,2);
     p('M-38 -35L-12 -31L-18 -27L-4 -15L-24 -18Z',white);
     p('M-11 10L-2 25L-15 20L-22 24Z','#785944');
     p('M7 29L26 20L45 21L45 34L34 42L13 41Z',steel,3);
     oval(20,32,4.5,5,black);oval(37,28,4,5,black);line(24,25,30,23,2,ivory)
   });
   at(8,-11,0,1,(.91+.09*v+cast*.15)*(1-.985*R.eye));
   oval(0,0,18,16,green,2);oval(1,0,11,15,'#43bf83');p('M2 -14L8 0L3 14L-4 0Z',black);
   oval(-6,-7,5,4,white);shine(10,5,3);end();
   if(cast)glow(8,-11,40,green,.5*cast);
   end()
 });
 // 梼杌。巨颚铁面，断锁随昂首动作摇摆。
 khBestiary.add('t_taowu',266,162,o=>{
   const {t,bite,cast}=o,v=sin(3*t),chest='#664551',top='#ac5951';
   droop(-79,-65,-.13*cos(2*t));
   tile('tail',-52,-55,71,71,()=>{
     p('M14 6Q-28 12 -35 -23L-43 -22L-43 -48L-24 -35L-29 -27Q-19 1 15 -10Z',cobalt,3);
     p('M-39 -40L-29 -33L-35 -29Z',red,1)
   });end();
   paw(o,-49,-10,1.04,PI,black,steel);paw(o,68,-7,1.16,0,black,steel);
   upper(-14,-68+2*v+6*R.tip,-.08*R.tip);
   tile('spine',-95,-69,171,108,()=>{
     p('M-76 20L-86 -11L-74 -30L-48 -40L-35 -52L-8 -42L22 -59L41 -34L69 -11L49 28L-8 26L-47 12L-67 32Z',chest,4);
     for(let i=0;i<4;i++){
       at(-64+26*i,-20-5*i,-.3+i*.09-.47*R.late+.07*R.stroke,1+i*.04);
       p('M-7 27L-17 0L-24 -19L-8 -22L10 -11L16 10L2 0L1 17L-6 12Z',steel,3);
       p('M-6 10L-13 -6L-18 -17L-9 -20L8 -9L-6 -11L-3 0Z',silver);
       p('M-16 -5L-4 4L-7 12L-9 0Z',red);
       end()
     }
     p('M-72 1L-58 9L-53 21L-67 23L-74 14ZM-39 4L-10 15L-2 8L2 23L-19 18Z',top)
   });end();
   paw(o,-81,-2,1.25,0,chest,top);paw(o,15,-1,1.42,PI,chest,top);
   neckRoot(51+15*bite,-78+v*2-8*cast+7*R.flex+4*R.tip,.24*bite-.31*cast+.07*R.stroke+.86*R.tip);
   at(-4*R.tip,7*R.tip,-.91*R.tip,1,1-.21*R.tip);
   tile('mane',-76,-75,139,132,()=>{
     p('M-57 -20L-67 -51L-38 -42L-34 -63L-7 -54L6 -68L22 -47L49 -57L45 -30L56 -27L44 25L11 47L-19 34L-14 51L-40 41L-54 28L-72 33L-60 12L-71 4L-49 -4Z','#782536',4);
     p('M-58 -43L-32 -32L-35 -52L-8 -42L6 -60L14 -29L-39 18L-55 23L-38 -4Z','#ce4332');
     p('M-45 -13L-39 -5L-38 -24L-28 -16L-24 -39L-12 -35L-19 -3L-37 11Z',fire);
     p('M-48 17L-34 25L-15 14L-18 30L-39 34Z',red);
   });end();
   at(25,19+10*R.flex+4*bite,.36*R.flex-.07*bite+.11*R.tip);
   tile('fang',-43,-32,78,70,()=>{
     p('M-37 -7L18 -18L28 -3L16 23L-3 31L-26 20Z','#492333',3);
     p('M-8 14L14 5L23 -5L20 12L-2 24Z',red);
     p('M-39 8L-18 4L-4 17L28 4L20 27L-4 34L-27 26Z',steel,3);
     p('M-21 11L-5 19L21 13L11 21L-8 24Z',silver);
     p('M-7 11L0 -1L6 10L12 -3L19 10Z',ivory,1.5)
   });end();
   tile('mask',-45,-63,112,104,()=>{
     p('M-39 -16L-28 -45L7 -55L40 -49L49 -27L55 0L46 13L20 8L-8 26L-32 16L-19 8L-37 2Z',steel,3.5);
     p('M-17 -6L-5 -28L20 -36L44 -27L51 -1L14 10L6 0L-13 18Z',cream);
     p('M-30 -37L-1 -32L27 -45L49 -37L29 -33L27 -21L14 -30L-14 -29L-6 -18L-25 -22Z',silver);
     p('M-16 -29L10 -23L23 -14L14 -6L-1 -8ZM29 -17L43 -36L44 -17L36 -10Z',ink,2);
     p('M-2 -20L15 -14L4 -11ZM36 -16L42 -28L41 -16Z',fire,1);
     p('M5 -39L17 -45L32 -40L22 -33L22 -22L11 -34Z',red,1.7);
     p('M11 4L23 -12L40 -10L46 -2L36 9L20 7Z',black,2);
     p('M16 -1L25 -8L36 -7L29 -1Z',silver);
     p('M3 9Q-9 36 -37 17Q-20 43 -4 33L10 21ZM40 10Q66 4 61 -23Q54 -3 38 -2Z',cream,3);
     p('M-27 26Q-6 34 3 16L-3 29L-16 31Z',ochre)
   });
   for(const d of pairs)shine(24+17*d,-15,(3+cast*2)*(1-R.eye),white);
   lid('M-4 -21L17 -14L4 -9ZM35 -15L43 -30L43 -15Z');
   end();
   at(3+R.lean,-79+v+R.arch,-.22+.15*v+.56*bite-.45*cast+.42*R.tail-.63*R.settle+.96*R.late);
   for(let i=0;i<4;i++){
     at(.6*i*i*R.tail,15*i,.08*i*(R.stroke+bite-cast-R.tip),i%2?.56:1,1);
     tile('link',-11,-6,22,27,()=>{
       p('M-6 1L0 -2L6 1L6 12L0 16L-6 12Z',null,7,ink);
       p('M-6 1L0 -2L6 1L6 12L0 16L-6 12Z',null,3.8,silver);line(6,4,6,11,4,steel)
     });end()
   }
   end()
 });
 // 鼍鼓。卧姿以腹鼓为重心，读条时鼓皮震动，上下颚分别转动。
 khBestiary.add('t_tuo',282,126,o=>{
   const {t,bite,cast}=o,v=sin(t*3),a=.21*bite+1.46*R.flex+.24*cast+.34*R.tip,grass='#737848',moss='#384634',fern='#bbc67d';
   droop(-65,-38,.07*sin(2*t)+.66*R.late);
   tile('tail',-72,-43,103,65,()=>{
     p('M19 -38Q-28 -21 -69 2L-39 10L13 8L27 -28Z',moss,3);
     p('M-60 2L-36 -12L-36 -20L-26 -15L-10 -32L-2 -27L9 -40L13 -12L-23 1Z',grass,2);
     p('M-56 2L-34 -8L-24 -6L-7 -19L-25 0Z',fern)
   });end();
   paw(o,60,-6,.87,0,moss,'#525737');paw(o,-59,-8,.84,PI,moss,'#525737');
   at(-17+R.lean,-42+v*2+.53*R.arch,.65*R.sweep);
   tile('scales',-77,-57,148,89,()=>{
     p('M-73 -4Q-65 -45 -17 -42Q27 -43 64 -21L60 4L33 23L-19 29L-57 14Z',moss,3);
     p('M-66 -4L-44 8L-27 10L-14 20L44 0L33 18L-16 26L-54 12Z','#e5b875');
     for(let i=0;i<5;i++){
       at(-54+i*21,abs(2-i)*5-34,i*.1-.29);
       p('M-14 3L-13 -5L-5 -18L9 -2L14 9L5 19L-7 16Z',grass,2.5);
       p('M-11 2L-5 -14L-6 -3L8 1L-3 6L-8 14Z',fern);
       p('M-5 10L7 4L12 9L5 16L-3 14Z',moss);end()
     }
     for(let i=0;i<4;i++){
       at(-59+i*29,abs(1-i)*5-8);
       p('M-10 -3L-3 -12L12 -8L16 3L-1 9Z',grass,2.4);
       p('M-6 -4L-3 -10L10 -7L-1 -4Z',fern);end()
     }
   });end();
   paw(o,-81,-1,1.05,0,moss,grass);paw(o,38,-2,1.18,PI,moss,grass);
   at(-28+R.lean,-40+v+.45*R.arch,.02*v+.17*R.stroke+.08*bite+.62*R.tip,1,1+.05*cast*sin(t*27));
   tile('hide',-42,-40,84,79,()=>{
     oval(0,0,36,33,rust,3);oval(0,0,30,27,'#c38042',2);
     oval(0,0,25,22,cream,2);
     for(let i=0;i<10;i++){
       at(0,0,i*PI/5);line(1,-23,3,-34,2.8,gold);end()
     }
     p('M-18 -7Q-5 -21 14 -8Q23 -2 8 11Q-8 19 -12 5Q-13 -6 3 -6Q12 -5 6 4L1 0Q-7 -1 -6 4Q-2 13 10 3Q16 -12 -10 -7Z',ochre);
     p('M-20 -4L-11 -7L-17 3L-11 10L-21 4Z',ochre)
   });
   if(cast>.1){let r=26+9*abs(sin(t*12));oval(0,0,r,r*.95,null,1.8,'#ffedc280')}
   end();
   neckRoot(34+12*bite,-55+v*1.5-14*R.flex+4*bite,.025*v-.12*cast+.085*bite-.08*R.tip);
   at(16,3,.22*a);
   tile('jaw',-20,-19,110,52,()=>{
     p('M-10 6L59 -12L78 -15L83 0Q70 29 14 27L-11 21Z','#421f2a',3);
     p('M28 16L73 1Q59 24 27 20Z',red);
     p('M7 15L21 1L29 11L38 -4L43 7L53 -7L59 2L69 -12L73 0L82 -13L82 5L59 19L22 23Z',ivory,2.4);
     p('M-13 9L22 20L61 12L82 1Q76 23 35 27L-4 26Z',grass,3);
     p('M10 21L38 22L66 15L52 22L29 26Z',fern)
   });end();
   at(8,-3,-.22*a);
   tile('face',-28,-48,129,79,()=>{
     p('M-22 -9L-18 -28L-26 -41L-2 -37L14 -44L33 -29L40 -24L68 -24L84 -36L94 -29L95 -11L46 -2L8 5L-5 26L-15 13Z',grass,3.5);
     p('M12 3L19 -9L79 -19L94 -13L83 -7L76 5L68 -4L61 6L54 -1L43 9L35 1L26 13Z',cream,2);
     p('M70 -23L84 -33L89 -29L83 -28L77 -19L36 -13L28 -9L34 -21Z',fern);
     p('M-13 -30L12 -40L32 -28L12 -10L0 -12Z',moss,2);
     p('M-9 -28L27 -26L18 -16L7 -16Z',amber,2);oval(14,-22,2.5,5,ink);
     p('M-20 -38L9 -33L29 -36L40 -29L19 -30L6 -24Z',fern,2);
     p('M-15 -10L-2 -8L3 -1L-11 7L-6 -1Z',moss);
     p('M-11 8L-5 5L-7 12L-2 17L-7 21Z',fern);
     oval(86,-22,4.7,3.2,ink);
     line(41,-11,50,-12,2,moss);line(57,-14,61,-15,2,moss)
   });
   shine(11,-24,(3+cast*2)*(1-R.eye));lid('M-9 -28L27 -26L18 -16L7 -16Z');end();end()
 });
 // 穷奇。翼根和末端羽片分开翻转；腾空时提高振幅，露出风白色内翎。
 function galeWing(){
   tile('wing',-114,-88,134,125,()=>{
     p('M8 26Q-21 28 -47 19L-33 12Q-60 13 -81 -4L-59 -3Q-84 -11 -97 -31L-73 -23Q-95 -41 -108 -80L-77 -58L-80 -76L-48 -53L-50 -67L-19 -42L-4 -49L13 -12Z',cobalt,3.6);
     p('M-102 -71L-74 -54L-43 -27L-77 -39ZM-90 -26L-45 -15L-27 0L-61 -10ZM-68 0L-35 3L-16 14L-44 9Z','#bbf3ef');
     p('M-75 -68L-45 -47L-44 -57L-14 -32L-4 -39L9 -14L1 6L-28 1L-32 -18L-52 -22L-45 -28L-64 -37L-56 -39Z','#317f89',2.5);
     p('M-66 -58L-46 -45L-40 -32L-52 -38ZM-41 -51L-25 -37L-22 -24L-30 -29ZM-4 -33L6 -16L-3 -14Z','#72d2cc');
     p('M-39 -25L-23 -20L-9 -21L7 -8L3 17L-16 13L-30 -1L-20 -3Z','#1f3b52',2);
     at(-8,-3,.65,1.08);crest(1);end()
   })
 }
 khBestiary.add('t_qiongqi',275,188,o=>{
   const {t,bite,cast,actor}=o,flying=actor?.fly||o.bs.st==='fly',v=sin(t*3),flap=sin(t*(flying?7:3.2)),body='#203452',hl='#367b8e';
   droop(-68,-53,.19*sin(t*2.3));
   tile('tail',-57,-57,82,69,()=>{
     p('M21 -19Q-24 4 -39 -27L-33 -34L-53 -50L-48 -24L-44 -24Q-30 21 16 5Z',body,3);
     p('M-47 -43L-38 -35L-46 -32ZM-29 -6L-20 -4L-21 2L-26 -1ZM-11 1L-3 -2L-1 6L-7 6Z',ivory)
   });end();
   paw(o,-47,-9,1,PI,black,steel);paw(o,76,-8,1.13,0,black,steel);
   at(29+R.lean,-78+.75*R.arch,.08*flap+.23*cast-.49*R.tail+.51*bite+.95*R.tip,-.86,.91-.25*R.tip);galeWing();end();
   upper(-3,-61+2*v);
   tile('body',-85,-55,163,91,()=>{
     p('M-77 18L-78 -14L-65 -33L-40 -37L10 -39L26 -47L49 -29L69 -15L63 24L17 29L-25 21L-49 13Z',hl,3);
     p('M-65 -22L-45 -17L-52 -36L-42 -34L-34 -10L-37 3L-66 -8L-49 -9ZM-27 -31L-13 -28L-12 -11L-8 4L-22 -6Z',body);
     p('M-75 -13L-63 -32L-55 -31L-58 -25ZM-45 4L-18 9L-4 22L-28 17Z',ivory);
     p('M5 16L23 -8L58 -10L53 27L19 28Z','#557981')
   });end();
   paw(o,-71,-2,1.12,0,body,hl);paw(o,22,-1,1.35,PI,body,hl);
   at(2+R.lean,-78+v*2+.84*R.arch,.06+flap*.12+.28*cast-.42*bite+.38*R.stroke-.83*R.tip+.12*R.bump,1,.98-.34*R.tip);galeWing();end();
   neckRoot(63+8*bite,-69+v*2-5*R.tip-21*bite,-.09+.17*bite-.21*cast+.04*R.stroke+.61*R.late);
   at(13,27,.22*bite+.36*R.flex);
   tile('chin',-32,-22,80,64,()=>{
     p('M-23 -19L41 -7L26 30L3 32L-13 23Z',ink,3);
     p('M-6 13Q5 1 28 12L18 27L1 23Z',red);
     p('M3 24L10 11L16 20L26 9L23 25Z',ivory,1.5);
     p('M-24 9L1 20L14 28L36 17L27 31L-3 37L-28 25Z','#ade1db',3)
   });end();
   tile('face',-59,-72,118,111,()=>{
     p('M-33 -10L-49 -58L-28 -55L-13 -39L16 -45L35 -60L48 -44L44 -21L53 -4L48 13L21 10L-1 24L-18 35L-29 20L-46 21L-37 8L-54 -10Z',hl,3.5);
     p('M-42 -51L-29 -48L-19 -27L-34 -27ZM25 -41L34 -54L42 -40L37 -29Z',body,2);
     p('M-21 -28L8 -22L0 -37L23 -40L16 -25L31 -30L22 -19L-3 -14Z',body);
     p('M-36 -11L-6 2L-15 9L8 6L12 18L-12 29L-20 12L-36 15L-27 3ZM17 -15L31 -19L39 -7L51 -5L54 9L30 18L17 9L3 12L-1 1Z','#d7efde',2);
     p('M-32 -24L-9 -19L-12 -12L5 -8L13 3L-3 1L-24 -10L-17 -11Z',body);
     p('M-15 -18L17 -10L13 0L-8 -4ZM28 -13L43 -24L38 -9L32 -6Z',black,2);
     p('M-7 -13L12 -9L7 -5L-2 -7ZM33 -12L39 -17L37 -10Z',amber);
     p('M27 0L46 -2L40 6L32 6Z',ink);
     p('M0 10L14 13L10 32ZM38 14L45 12L40 25Z',ivory,2);
     p('M-24 1L-4 7L-13 10ZM-18 14L-3 12L-10 20Z',body);
     p('M-9 -28L-4 -34L-24 -48L-18 -34Z',aqua)
   });
   shine(5,-9,2.7*(1-R.eye),white);lid('M-8 -15L13 -10L8 -4L-2 -7ZM32 -12L40 -19L38 -10Z');end()
 });
 function talon(x,y,a,s){
   at(x,y,a,s);tile('toe',-17,-13,34,32,()=>{
     p('M-9 -10L6 -8L3 0Q16 -2 14 12L8 7Q10 11 4 16L2 8L-4 6L-10 11L-8 3L-3 0Z',ochre,2.5);
     p('M-4 -7L3 -7L-2 4L-5 1ZM3 1Q11 0 12 7L4 3L6 8L-1 5Z',amber)
   });end()
 }
 // 赤黑鸓。两头各有自己的颈椎、额羽和啄击偏移，四足在拍翅时向后收拢。
 function emberWing(){
   tile('plume',-84,-103,99,120,()=>{
     p('M10 -1Q-33 10 -68 -31L-48 -27Q-75 -48 -80 -78L-57 -63L-61 -98L-36 -73L-31 -97L-12 -53L0 -68L11 -25Z',ink,3);
     p('M-36 -57L-51 -54L-74 -70L-50 -39L-19 -26ZM-56 -87L-50 -58L-32 -37L-22 -52ZM-30 -82L-20 -43L-7 -22L1 -34Z','#ae192c');
     p('M-54 -82L-40 -64L-37 -52L-47 -57ZM-67 -64L-46 -50L-41 -40ZM-29 -77L-16 -55L-18 -44Z',fire);
     p('M8 -4L-15 -6L-29 -16L-48 -16L-39 -23L-53 -39L-23 -28L-29 -45L-6 -29L-5 -44L9 -24Z','#662337',2);
     p('M-42 -32L-23 -23L-7 -13L-24 -17ZM-22 -31L-4 -25L0 -14Z',red);gem(-10,-23,4,amber)
   })
 }
 khBestiary.add('t_lei',244,186,o=>{
   const {t,bite,cast}=o,flap=sin(t*5),bob=flap*2;
   at(R.lean,-R.pad*5-7*R.stroke-10*cast+10*bite-12*R.stun+4*R.fall-4*R.bump,.032*R.tail-.09*cast+.09*bite-.12*R.stun+.06*R.fall);
   at(-27,-60,-.35+.08*sin(4*t)-.32*R.tail+.33*bite-.27*cast-.31*R.tip);
   tile('tails',-84,-27,104,58,()=>{
     p('M6 -20L-54 -24L-74 -14L-36 -10L-78 1L-48 7L-61 21L-28 22L15 -1Z',ink,2);
     for(let i=0;i<3;i++){
       at(-62+i*6,-16+i*15,.18-i*.28);
       p('M-5 0L5 -5L55 0L7 5Z',red);p('M1 0L10 -3L23 0L8 2Z',amber);end()
     }
   });end();
   at(1,-62+bob,.84+.19*flap+.38*cast-.65*R.stroke+.52*bite+.95*R.late,-.81,.72-.22*R.tip);
   tile('back',-86,-104,95,115,()=>{
     p('M-3 5L-32 -6L-69 -17L-53 -24L-81 -49L-61 -44L-77 -80L-49 -57L-49 -75L-33 -57L-32 -88L-11 -56L4 -17Z',ink,3);
     p('M-71 -69L-53 -52L-39 -36L-58 -47ZM-44 -64L-34 -49L-29 -31L-42 -47ZM-30 -76L-17 -55L-15 -36L-26 -54Z','#96303c');
     p('M-69 -44L-22 -21L-37 -21ZM-56 -17L-19 -12L-30 -9Z',red);
     p('M-17 -54L-15 -35L-20 -44Z',fire)
   });end();
   for(let i=0;i<4;i++)talon(-24+i*15-8*R.mv+5*bite,-24+(i%2)*6+bob-14*R.mv-16*R.fall-5*bite,.4*flap+.5*cast+.85*R.mv+.42*R.tip-.64*bite,.78+(i%2)*.22);
   at(-9,-58+bob);
   tile('bust',-58,-51,107,91,()=>{
     p('M-50 -7L-41 -26Q-25 -45 20 -33L27 -45L28 -35L44 -33L39 -18L44 -7L33 -9Q29 19 7 31L-12 24L-41 16Z','#8e2031',3);
     p('M-48 -6L-4 -5L-19 13L-29 5L-36 9Z',ink);
     p('M-21 3L-3 16L3 4L9 7L25 -21L38 -24L27 -2L33 -5L22 9L8 21Z',red);
     p('M-12 -4L5 3L14 -8L15 5L5 13Z',ochre,1.8);gem(5,6,4,fire);
     p('M-2 18L10 21L20 13L8 28Z',fire);
     p('M10 11L24 -9L23 1Z',fire)
   });end();
   for(let d=0;d<2;d++){
     const near=!!d,b=max(0,bite*(near?1:1.1));
     const yaw=(near?.51:.49)*bite+(near?-.14:-.23)*cast+
       (near?.12*R.tail:-.16*R.stroke)+(near?.94*R.tip:-2.05*R.late)-.31*R.stun;
     fold(near?19:5,-75+bob,yaw);
     at(near?19:5,-75+bob,near?.32-b*.11:-.26+.08*flap-b*.1);
     tile(near?'neck1':'neck2',-19,-68,57,79,()=>{
       p('M-15 7Q-8 -43 17 -60L34 -37L10 -5L-3 4L-1 -9Z',near?'#3e273d':'#a02131',2.7);
       p('M-9 -11L-3 -31L13 -51L19 -43L9 -37L13 -33Z',near?steel:red);
       p('M4 -9L17 -29L23 -30L12 -15Z',near?red:ink)
     });end();
     at((near?67:22)+b*8,(near?-102:-140)+bob+b*8+3*sin(t*3+d*2),.05*sin(t*3+d)-.1*cast+.16*b-.42*yaw+(near?0:1.43*R.late),near?1:.91);
     at(10,6,.21*b+.56*R.flex+.15*R.tip);
     tile('mandible',-8,-6,41,27,()=>{
       p('M-5 -3L30 -1L-1 13Z',ochre,2.5);
       p('M1 2L20 0L3 8Z',gold)
     });end();
     tile(near?'dark':'hot',-53,-41,97,76,()=>{
       p('M-15 2L-48 -5L-28 -12L-49 -33L-14 -23L-21 -36L6 -29L25 -10L17 7L4 14L0 23L-11 17L-23 29L-20 12L-35 8Z',near?cobalt:'#b52334',3);
       p('M-40 -27L-3 -17L-11 -30L4 -25L21 -10L-17 -14Z',near?'#7b7190':fire);
       p('M-25 -11L10 -12L17 -7L13 5L-2 7Z',black,2);
       p('M-14 -7L10 -9L6 2L-2 3Z',amber);
       oval(3,-4,3,5,ink);oval(1,-6,2,2,white);
       p('M14 -10L41 -4L11 10Z',fire,2.7);p('M16 -7L33 -4L16 -1Z',cream);
       p('M-26 7L-2 12L-13 14L-19 21L-16 11Z',near?red:cream)
     });lid('M-14 -7L10 -9L6 2L-2 3Z');end();end()
   }
   at(-27,-62+bob,.08+flap*.19+cast*.32+.64*R.stroke-.61*bite-.79*R.late+.18*R.bump,1,1-.32*R.tip);emberWing();end();end()
 });
 // 颙。四目蓄力时虹膜发光，两层眼睑同时抬起。
 function duskWing(){
   tile('ruff',-10,-74,101,111,()=>{
     p('M-7 7L5 -28L20 -66L26 -43L46 -70L44 -46L71 -62L60 -37L86 -40L65 -19L80 -20L49 1L58 5L34 16L39 23L5 30Z','#65323b',3);
     p('M7 -28L19 -51L20 -21L32 -40L33 -13L57 -24L33 10L9 21Z','#bd5734');
     p('M33 -43L41 -58L36 -34L27 -22ZM50 -43L63 -52L43 -22ZM60 -34L77 -36L49 -15Z',gold);
     p('M4 -13L11 -31L15 -18L27 -30L20 -6L35 -11L28 7L7 15Z','#894039',2);
     p('M12 -4L17 -14L15 2L25 -6L21 5L8 10Z',amber)
   })
 }
 khBestiary.add('t_yong',227,183,o=>{
   const {t,bite,cast,actor}=o,v=sin(t*3),flap=sin(t*4),eye=actor?.bc?.id==='gaze'?1:cast;
   at(R.lean,-8*R.stroke-8*cast-3*bite-14*R.stun+12*R.fall-6*R.bump,.04*R.tail-.16*R.stun+.17*R.fall);
   at(-4,-43,-.12+.07*v+.27*R.tail+.44*cast-.48*R.late);
   tile('tail',-55,-23,97,65,()=>{
     p('M-47 17L-31 -17L26 -17L36 24L14 20L-3 37L-19 17Z',rust,3);
     p('M-6 31L-12 -10L9 -9L9 18ZM15 12L20 1L30 19ZM-39 12L-24 -8L-19 5Z',gold)
   });end();
   for(const d of pairs){
     talon(23*d,-30+flap*4-9*R.mv-14*R.fall,.25*d-.4*bite+.71*R.mv+.76*R.tip,d*1.06);
     at(20*d,-76+v*2,-d*(.06+.26*flap+.36*cast+.65*R.stroke-.34*bite-.82*R.tip+.12*R.bump),d*(.98-.25*R.tip),1-.19*R.late);duskWing();end()
   }
   at(0,-71+v*2);
   tile('breast',-45,-46,89,90,()=>{
     p('M-39 -25L-30 -41L36 -34L40 -15L35 15L20 13L3 39L-30 14L-39 23Z','#d07d39',3.4);
     p('M-34 -24L-24 -12L-22 -20L-8 -7L-4 -19L27 -15L23 9L4 28L-17 14Z',cream);
     p('M-18 -4L1 3L25 -6L4 12ZM-10 12L3 16L15 10L4 22Z',ochre)
   });end();
   at(7+13*bite-3*cast+21*R.tip,-102+2*v+5*bite+29*R.tip-4*R.bump,.085*sin(1.6*t)-.14*cast+.14*bite+.08*R.tail+1.05*R.late);
   tile('face',-66,-76,135,130,()=>{
     p('M-46 -1L-62 -52L-39 -38L-28 -63L-2 -45L31 -63L36 -37L58 -55L48 -7L55 13L35 15L36 27L6 48L-26 28L-36 28L-33 11L-52 18Z',ochre,3.5);
     p('M-55 -44L-33 -28L-25 -52L-12 -29L5 -43L16 -27L26 -51L35 -22L52 -44L44 -10L10 30L-17 14L-38 -13Z',gold);
     p('M-37 -26L-13 -30L4 -20L23 -30L41 -22L44 -3L31 18L5 33L-26 16L-39 -4Z',cream,3);
     p('M-31 -25L-12 2L-25 -9L-33 -3L-37 -15ZM12 -15L30 -24L23 -9L7 -3L12 2L5 10L-4 0Z','#a6663e');
     p('M-11 23L4 35L30 18L7 42Z',gold);gem(3,-31,8,fire)
   });
   for(const d of pairs)for(let i=0;i<2;i++){
     at(5+d*(i?15:21),i?8:-11,d*(i?-.2:-.29),d*(i?.78:1),((i?.72:.9)+.21*eye)*(1-.88*R.eye));
     oval(0,0,14,10,ink);oval(0,0,10,7.6,i?amber:fire);oval(2,0,5,6,black);oval(0,-3,2,2,white);
     if(eye>.1){glow(1,0,18,amber,.8*eye);shine(2,-2,5*eye)}
     end()
   }
   at(7,13,.1,1,1+.48*max(bite,cast));
   p('M-9 -4L1 -10L11 -2L1 15Z',ink,2);
   p('M-5 0L8 0L2 11Z',red);
   at(1,-4,0,1,1-.44*max(bite,cast));p('M-8 1L1 -7L9 1L-1 13Z',gold,2);p('M-6 0L1 -5L2 -2L0 2Z',cream);end();end();
   for(const d of pairs){
     at(4,-11,0,d,1);p('M0 -4L12 -10L32 -16L11 -2L4 2Z',ochre,1.7);end()
   }
   end();end()
 });
 // 浑沌。光滑的无面兽，朱漆外壳内嵌旋转的墨玉。六足与两对翅膀交错舞动。
 khBestiary.add('t_hundun',254,164,o=>{
   const {t,cast,bite,mv,walk}=o,sw=sin(3*t),orb=sin(4*t),a=max(cast,bite);
   for(const d of pairs){
     at(-2*d+R.lean,-75+R.arch*.64,0,d,1);
     at(37,-12,.1*orb+.2*a+.35*R.tail+.56*R.tip);
     tile('ribbon',-7,-54,95,128,()=>{
       p('M-3 2Q10 -28 47 -29C84 -31 97 27 57 49L63 65L39 54L44 33L48 44C80 36 86 -13 50 -19Q32 -23 10 10Z','#c42336',2.3);
       p('M30 -25Q70 -36 77 2Q65 -24 47 -21ZM41 52L46 42L46 49L59 59Z',gold)
     });end();
     for(let j=0;j<2;j++){
       at(j?41:45,j?2:-14,(j?.7:-.26)-.21*sin(5*t+j*.8)-.47*cast+.56*bite+
        .46*mv*sin(walk+j*.8)+(.85-.61*j)*R.late,(j?.82:.94)-.28*R.tip);
       tile('wing',-17,-54,91,86,()=>{
         p('M-10 11L12 -24L37 -43L30 -28L69 -48L47 -18L64 -20L39 0L55 -2L30 12L37 16L14 26L-10 22Z','#77343b',3);
         p('M9 -12L25 -30L20 -17L58 -40L43 -22L19 -11L44 -15L33 -5L17 -1L31 1L17 8Z',cream);
         p('M2 -7L16 -15L10 -3L23 -4L19 7L33 6L18 18L5 16L-1 22Z','#ab392e',2);
         p('M9 -2L16 -1L10 10L19 8L12 15L3 12Z',gold)
       });end()
     }
     for(let j=0;j<3;j++){
       const F=foot(j*.33+(d>0?.5:0));
       at(17+j*19+d*(F.x-R.lean),39-j*3+9*R.mv-15*F.up-16*R.fall,.23+.24*sin(t*3.8+d+j*2)-.017*d*F.x-.86*R.fall+.24*F.roll,.86+j*.06);
       tile('paw',-18,-10,28,46,()=>{
         p('M-12 -7L7 -2L4 16L-1 27L-11 30L-16 23L-10 12Z',cobalt,2.6);
         p('M-10 12L4 14L2 21L-13 17Z',gold,1.5)
       });end()
     }
     end()
   }
   at(R.lean+12*bite,-73+sw*3+.61*R.arch-8*R.fall,.08*sw+.12*R.stroke-.12*cast+.18*bite-.33*R.stun-1.48*R.fall+.11*R.bump,1-.22*R.fall,1.0);
   tile('shell',-77,-83,154,144,()=>{
     p('M-32 -47L-37 -67L-16 -60L0 -78L16 -61L35 -67L32 -42Z',gold,3);
     p('M-18 -59L-2 -48L14 -58L0 -71Z',red,1.8);
     oval(0,0,68,55,'#5c1c37',4);
     oval(0,-5,67,52,'#c3233c',1.7);
     p('M-56 13Q-82 -39 -14 -55Q34 -65 57 -27Q-4 -50 -56 13Z','#f05a3a');
     p('M-52 -21Q-46 -43 -7 -50Q-37 -37 -37 -30L-34 -34Z',gold);
     p('M-62 7Q-21 47 48 18Q30 51 -31 43L-48 30L-36 38Q-56 27 -62 7Z','#902037');
     p('M-60 0L-46 6L-40 0L-28 15L-39 11L-43 16L-51 13Z',ochre);
     oval(9,-1,42,44,gold,2.4);
     oval(9,-1,37,40,black,2);
     oval(12,1,31,32,'#201832');
     p('M-16 -13Q0 -44 30 -24Q7 -30 -16 -13Z','#53344d');
     p('M-16 16Q14 36 34 16Q11 47 -16 16Z','#4b2845');
     p('M-22 -16Q-19 -27 -7 -30L-10 -24Z',ivory);
     p('M57 -12L64 -9L54 13Z',fire)
   });
   at(9,-1,t*.43+R.walk*2*R.mv+(R.attack?PI*4*s(.15,.91,R.f):0)+R.tip*PI*1.2,1+.17*cast+.12*bite);
   for(let i=0;i<4;i++){
     at(0,0,i*PI/2);gem(0,-42,4.6,red);end()
   }
   if(a>.15){
     p('M-21 -1Q-6 -28 17 -9Q0 -18 -9 3Q-1 18 16 8Q-2 28 -20 11Q5 36 27 -3Q24 20 8 25Q-28 33 -21 -1Z',red);
     glow(0,0,27,red,.45*a)
   }
   end();end()
 });
})();

// 北极天柜、天倾墟。角、羽和鳞片的支点都落在各自的躯干上。
(()=>{
 const {p,oval,at,end,tile,gem,shine,line,glow,ink,gold,ivory,white,pairs}=khBestiary;
 const {sin,cos,PI,max,min,abs}=Math, copper='#a15839', ember='#ff5239',sun='#ffcc59',jade='#87ff8c',ice='#adffff';
 function eye(x,y,k,hue,blink=0){
   at(x,y,.06,k,k*(1-.89*blink));
   p('M-12 -5L-5 -4L10 -6Q7 6 0 6Q-5 6 -12 -5Z',hue,2.1);
   p('M0 -4L3 -4L1 4L-1 1Z',ink);oval(-2,-1,2.7,1.7,white);end()
 }
 function fang(x,y,ang,k){
   at(x,y,ang,k);
   p('M-5 0L5 -1Q3 10 -5 16Q0 8 -5 0Z',ivory,1.65);
   p('M-5 0L3 0L-1 2L-1 7Z','#c48965');end()
 }
 const flick=(t,f=1)=>max(0,(cos((t+1)*f*1.61)-.994)*166);
 function feet(x,y,q,back,hoof,far,strike=0){
   const pale=hoof?'#7cb9bc':'#c18a80', skin=hoof?'#345066':'#744452',golden=hoof?'#d1a468':'#e86d46';
   const F=foot((back===far)?.5:0);
   const a=(back?.04:-.08)-(far?.22:0),drift=(back?-1:1),rot=-F.x/46+.14*F.roll-.31*strike-.39*R.flex+
      (back?.1:-.13)*R.stun-drift*1.17*R.fall;
   at(x+.42*F.x+R.lean*.35+drift*4*R.tip,y-6*F.up-4*strike-8*R.flex+5*R.cast-7*R.stun+22*R.fall,
      a+rot,back?.93:1,far?.89:1);
   at(back?-6:1,23,-rot*.81+.41*F.roll-.3*strike-.85*R.fall*drift);
   tile('ankle',-26,-22,59,56,()=>{
     p('M-12 -13L10 -16L16 -6L12 4L22 18L25 29L-13 29L-16 11L-21 8Z',far?'#312f42':'#322738',3);
     p('M-12 -15L13 -15L19 0L11 7L-2 3L-22 1Z',skin,2.5);
     p('M-15 -8L1 -13L13 -11L17 -3L1 -7L-6 0Z',pale);
     p('M-16 7L-6 10L13 6L15 12L-6 15L-14 12Z',golden,1.7);
     if(hoof){
       p('M-12 16L2 16L7 27L2 30L-14 28Z M5 15L17 13L28 24L26 29L11 29Z','#1e1c2e',2);
       p('M-8 18L-2 18L1 24L-6 23Z M9 17L17 15L24 22L16 20Z',pale)
     }else for(let j=0;j<3;j++) fang(0+j*9,21,-.86,.77);
   });end();
   tile('leg',-32,-29,64,62,()=>{
     p('M-26 -12L-10 -26L10 -22L21 -11L26 2L21 5L22 15L7 26L-10 24L-15 15L-23 17L-20 8L-29 1Z',skin,3);
     p('M-22 -9L0 -21L17 -10L18 1L5 -4L-14 6L-11 -4Z',pale);
     p('M-24 -6L-8 -17L6 -16L-7 -12L-15 -6Z',ivory);
     p('M-20 10L-3 13L15 2L16 14L3 22L-11 19Z','#302738');
     p('M-10 11L1 -1L14 1L19 13L9 18L0 14Z',golden,2);p('M0 7L7 1L12 5L10 12Z',skin)
   });
   end()
 }
 // 犀渠：披着碎木年轮的青黑牛，肩甲的裂纹与鼻端的独角一起亮起。
 khBestiary.add('tq_xiqu',270,167,({t,mv,walk,bite,bs,cast,actor,rage,low})=>{
   const q=sin(walk)*mv,breath=sin(2.2*t),charge=bs.gesture==='冲撞'||actor?.bc?.id==='gore'?1:0;
   const rush=charge||bite,angry=actor?.hpMax&&actor.hp/actor.hpMax<.3?1:rage;
   feet(-27,-50,-q,true,true,true);feet(46,-50,q,false,true,true);
   droop(-68,-80,-.1-.23*sin(4*t+.3)+.18*R.late);
   tile('tail',-57,-30,80,89,()=>{
     p('M19 -4Q-22 -34 -29 22L-21 32L-43 48L-44 37L-52 41L-46 24L-37 16Q-27 -44 19 -18Z','#21384b',3.2);
     p('M-34 22L-40 26L-47 39L-43 30L-37 32Z','#47767d');
     p('M-22 -11L-10 -20L-1 -19L-16 -8L-21 9L-28 8Z',gold)
   });end();
   upper(-7,-78+breath*2,.044*rush-.014*breath);
   tile('back',-91,-69,165,113,()=>{
     p('M-80 -23L-67 -40L-32 -41L-12 -57L-7 -46L12 -64L15 -54L34 -65L29 -54L49 -47L70 -15L53 10L26 27L7 37L-24 30L-55 35L-82 14Z','#1c263b',4);
     p('M-76 -20L-65 -35L-29 -35L-19 -42L22 -48L26 6L-15 20L-46 13L-77 23Z','#365765',2.4);
     p('M-76 -21L-65 -34L-39 -37L-19 -32L-42 -25L-55 -25L-62 -15Z M-16 -35L-13 -48L-8 -39L8 -55L9 -46L23 -57L23 -47Z','#82b5b6');
     p('M-77 -12L-43 -21L-23 -18L-24 -10L-40 -6L-46 -11L-57 -7L-66 -9Z M-32 -2L-5 -14L-2 -3L20 -8L11 8L-22 17Z','#283b51');
     p('M-35 6L-23 12L-5 6L-19 16Z M-65 -36L-35 -39L-40 -34L-57 -33Z',gold)
   });
   end();
   feet(-57,-52,q,true,true,false);feet(20,-53,-q,false,true,false,bite);
   upper(0,-87+breath*3+2*rush,.04*q-.075*rush+.1*R.tip);
   tile('bark',-55,-55,107,98,()=>{
     p('M-38 -8L-50 -25L-33 -26L-41 -40L-18 -36L-16 -49L6 -43L15 -51L30 -35L41 -38L40 -19L48 -8L38 8L39 22L12 37L-17 31L-27 19L-48 13Z','#173144',3);
     p('M-45 -23L-18 -24L-34 -36L-12 -31L-13 -45L-4 -39L3 -44L4 -22L-22 -8Z','#74acb1');
     p('M-20 -27L3 -35L27 -26L32 -12L27 4L28 12L10 25L-16 20L-34 7L-35 -12Z','#834738',3);
     p('M-15 -25L3 -30L24 -24L27 -15L6 -21L-14 -15L-25 -3L-34 1L-31 -13Z','#e7a95a');
     p('M11 -5L1 -11L-11 -4L-7 3L-2 0M18 8L23 -2L18 -13L3 -18L-12 -14L-24 -4L-15 9L-5 10L11 3L9 -1M-23 11L-11 16L2 18L12 14M9 -29L4 -20L9 -14L3 -9L11 -19L9 -19L13 -28Z',null,2.5,'#402635');
     p('M-32 7L-24 4L-14 8L-4 5L-13 12L-25 7Z M4 23L12 11L18 7L16 15L10 24Z',sun);
     gem(0,-3,7,'#ff9e39')
   });
   if(!low){
     glow(0,-3,19,'#ffbc3a',.15+.3*angry+.26*rush);
     for(let i=0;i<3;i++){
       const r=(.51*t+i*.33)%1;
       shine(-19+9*sin(i*2+t)-27*r,-9-51*r,(1.95+1.9*rush)*sin(r*PI),sun)
     }
   }
   end();
   neckRoot(62+11*rush+6*R.tip,-80+3.1*breath+10*cast-4*bite+4*R.tip,.04*breath+.31*cast-.15*bite+.06*R.stroke+1.13*R.tip);
   tile('mane',-50,-66,77,105,()=>{
     p('M11 -25L-8 -55L-8 -44L-25 -61L-25 -47L-45 -53L-36 -32L-47 -31L-38 -15L-45 0L-31 -6L-33 17L-20 9L-19 28L-6 18L1 34L17 13Z','#233049',3.6);
     p('M-39 -47L-20 -39L-22 -52L-8 -40L-2 -22L-13 -24L-18 -11L-22 -23L-37 -17L-26 -34Z','#3d6479');
     p('M-43 -51L-26 -43L-30 -40Z M-24 -55L-14 -44L-21 -47Z M-37 -25L-32 -21L-37 -16Z',ice)
   });
   at(-4,8,.32*bite+.14*cast);
   tile('jaw',-14,-8,71,51,()=>{
     p('M-10 0L50 8L36 30L11 36L-7 25L-2 17Z','#223143',3);
     p('M-4 6L24 13L42 10L42 20L18 23Z','#b95941');
     p('M-1 15L17 23L39 21L36 26L17 30L1 23Z','#7f9b96')
   });end();
   tile('horn',-48,-79,116,129,()=>{
     p('M-14 -30L-36 -40L-25 -17L-18 -12L-33 -3L-22 5L-29 19L-12 15L-16 30L1 36L4 30L22 34L42 23L52 4L37 -9L20 -36L0 -43Z','#35526b',3.3);
     p('M-29 -35L-12 -28L0 -35L-11 -17L-21 -19Z M-7 -33L3 -39L17 -33L32 -12L17 -17L2 -26Z M-26 -1L-11 -11L-4 -1L-19 12L-15 4Z','#80b6bb');
     p('M-18 -9L4 -16L24 -9L18 8L-2 9L-7 21L-14 11L-4 3Z','#172239');
     p('M-17 -19L-8 -29L3 -32L20 -21L25 -6L3 -16L-10 -14Z','#36586e',2.1);
     p('M-13 -22L2 -30L16 -19L2 -23L-4 -19Z',gold);
     p('M17 -2Q33 -28 59 -70Q66 -30 38 6Z','#fff1cf',3.4);
     p('M58 -64Q56 -30 26 -4L35 4Q60 -21 58 -64Z','#bd8d61');
     p('M19 -9L40 -3L37 8L15 5Z','#9e693e',2.5);p('M23 -7L36 -4L25 -3L21 3Z',ivory);
     p('M6 15L23 1L41 -1L51 5L54 16L41 26L22 26Z','#627a82',3);
     p('M10 14L26 5L40 3L45 7L22 10L17 16Z','#9eb8b5');
     oval(31,15,5,4,ink);oval(46,13,3.6,5,ink);
     p('M7 16L-13 21L-1 27L17 26Z','#223346');
     p('M29 17C19 41 54 44 46 17',null,6.8);p('M29 17C19 41 54 44 46 17',null,3.7,gold);
     line(27,24,29,28,1.5,ivory);
   });
   eye(6,-6,.94,angry?ember:sun,max(flick(t,.74),R.eye));if(angry||rush>.54)shine(6,-6,4,sun);end()
 });
 const deep='#102844',sea='#21558b',turq='#45b5c9',sky='#e7fff6';
 // 鲲鹏。鲲尾扬起时露出鱼鳞，翼根则将同一种鳞纹过渡成覆羽与长飞羽。
 function pengWing(t,up,far,cast){
   const k=far?.73:1;
   at(far?-7:-4,far?-75:-62,(far?-.63+up*.16:-.05+up*.204)+
      (far?-1:1)*(.56*R.stroke+.27*cast-.51*R.bite-.59*R.tip+.14*R.bump),far?-k:k,k*(1-.33*R.tip));
   // 翼尖随翼腕略微滞后，依次打开。
   at(-48,-49,-.064+.085*sin(t+.95)+.056*cast+.25*R.tail+.24*R.flex-.36*R.late);
   for(let i=6;i>=0;i--){
     const l=1-i*.055;
     at(6-i*2,9+i*5,.72-i*.195+.042*sin(t-.32*i)+R.mv*.11*sin(R.walk-.14*i)+i*.095*R.late,l,l);
     tile(i%2?'plumeB':'plumeA',-79,-18,111,39,()=>{
       p('M25 -3C-1 -7 -47 -1 -74 -13Q-54 16 1 16L24 13Z',i%2?sea:'#37698f',3.4);
       p('M-69 -9Q-46 -1 -23 -2L10 1L-41 3L-34 7Q-57 2 -69 -9Z',i%2?'#a6e1ed':sky);
       p('M-62 -2Q-39 8 -8 5L-18 9L7 10L-3 14Q-37 12 -62 -2Z',deep);
       p('M-20 2L-8 3L-23 7L-29 6Z',gold)
     });
     end()
   }
   end();
   tile('wing',-97,-89,115,116,()=>{
     p('M5 20L-23 14L-48 2L-66 -11L-69 -23L-85 -38L-79 -48L-91 -65L-67 -56L-79 -80L-53 -65L-51 -77L-23 -58L-3 -27L13 -5Z',sea,3.6);
     p('M-86 -60L-61 -53L-68 -71L-49 -57L-48 -68L-23 -52L-7 -26L-12 -27L-19 -32L-21 -38L-40 -42L-37 -34L-60 -45L-55 -37L-78 -42Z',turq);
     p('M-69 -69L-48 -54L-47 -65L-24 -47L-9 -25L-23 -35L-31 -45L-44 -47L-43 -40Z',sky);
     p('M-78 -50L-56 -35L-60 -31L-32 -13L-35 -20L-19 -16L-8 -7L-3 5L-27 -6L-21 0L-46 -9L-55 -20L-58 -16L-65 -26Z',deep);
     for(let i=0;i<4;i++){
       at(-49+i*11,-38+i*10,-.27+i*.12,1-i*.07,1);
       p('M-10 -14L12 -4L9 10L2 15L-7 2Z',sea,1.8);p('M-7 -10L8 -3L4 3L1 9L-2 -3Z',turq);
       p('M-4 -5L3 1L1 3Z',ice);end()
     }
     p('M-73 -5L-54 -6L-28 4L-8 4L-18 13L-38 11Z',sea,2.8);
     p('M-64 -4Q-34 4 -17 8L-30 9Z',gold)
   });
   end()
 }
 khBestiary.add('tq_kunpeng',313,195,({t,cast,mv,bite,bs,actor,low})=>{
   const beat=bs.gesture==='猛扇',wing=bs.gesture==='振翅';
   const ph=t*(beat?19:wing?9:3.3)+.095*mv*sin(t*11),up=sin(ph),wind=cast||bite;
   at(6+R.lean,-3-4*up+1.5*sin(2.1*t)-11*R.stroke-7*cast+6*bite-10*R.stun+13*R.fall-3*R.bump,.049*R.tail-.071*cast+.075*bite-.09*R.stun+.034*R.fall);
   pengWing(ph,up,true,cast);
   at(-43,-42,.033-.16*sin(ph-.84)+.21*R.tail+.18*bite-.22*R.tip);
   tile('fluke',-103,-37,131,79,()=>{
     p('M16 -19L-25 -11L-52 -26L-94 -31L-73 -17L-84 -16L-54 -3L-46 8L-57 18L-86 30L-62 29L-72 36Q-46 39 -20 19L6 14Z',sea,3.3);
     p('M-84 -29L-54 -23L-37 -11L-53 -17L-45 -9L-65 -17L-61 -14Z M-61 33L-33 12L-44 27L-23 17Z',turq);
     p('M-71 -27L-45 -16L-58 -19Z M-64 28L-42 19L-46 23Z',sky);
     p('M-32 -13L-8 -7L-14 3L-31 8L-38 17L-37 0L-52 -10L-37 -6Z',deep);
     p('M-38 -4L-27 1L-30 10L-23 2L-10 -3L-24 -3Z',gold)
   });end();
   for(const j of pairs){
     at(3+17*j,-35+3*j-9*R.mv-13*R.fall,.12*up-.42*bite+.74*R.mv+.78*R.tip,.77,.77);
     tile('claw',-16,-11,44,48,()=>{
       p('M-4 -8L13 -3L8 10L21 13L25 22L15 19L16 29L7 20L2 31L-3 19L-12 22L-5 10Z','#d59649',3);
       p('M-2 -5L8 -3L4 7L0 12L11 15L-2 15Z',ivory);
     });end()
   }
   tile('keel',-80,-100,164,84,()=>{
     p('M-73 -46L-47 -72L-8 -84L27 -80L64 -95L59 -85L76 -83L62 -65L63 -50L48 -42L44 -37L30 -32L15 -21L-12 -26L-29 -24L-42 -32L-60 -32Z',sea,3.6);
     p('M-70 -40L-40 -50L6 -52L33 -58L54 -80L46 -67L58 -71L43 -53L61 -61L50 -45L41 -44L43 -41L18 -29L-14 -32L-36 -30Z','#95c4d1');
     p('M-17 -37L14 -45L3 -45L32 -56L48 -70L35 -52L52 -62L36 -43L27 -41L31 -38L7 -33Z',sky);
     for(let i=0;i<5;i++){
       at(-58+i*19,-46-sin(.3*i)*13,-.42+.06*i);
       p('M-14 -3L-2 -17L9 -15L4 0L-5 7Z',deep,1.85);
       p('M-10 -3L0 -13L6 -12L1 -3L-5 2Z',i%2?turq:'#68a9c6');
       p('M-8 -4L0 -12L-3 -6L-2 -3Z',ice);end()
     }
     p('M-57 -39Q-36 -45 -8 -43L9 -50L-10 -35L-30 -39Z',gold);
     p('M27 -75L48 -86L39 -73L31 -71L39 -69L28 -64Z',turq)
   });
   at(69+11*bite+9*R.tip,-92+4*sin(ph-.6)+8*bite+38*R.tip-3*R.bump,-.07+.043*up-.26*cast+.22*bite+.28*R.tip+.075*R.tail);
   at(11,5,bite*.42+.24*cast);
   tile('beak',-17,-14,62,36,()=>{
     p('M-10 1L38 -6L35 7L20 14L-7 17Z','#ce7440',2.5);p('M-6 1L34 -3L28 3L14 7Z','#721e39');
   });end();
   tile('crest',-65,-57,129,101,()=>{
     p('M-51 34L-34 9L-48 7L-30 -6L-54 -26L-20 -19L-42 -47L-3 -31L-11 -51L20 -28L33 -12L30 2L9 16L-20 34L-18 24Z',sea,3.4);
     p('M-32 -39L2 -22L-3 -41L19 -23L27 -15L2 -19L-16 -24Z',ice);
     p('M-44 -21L-21 -18L-8 -12L-20 -11L-26 -5Z',gold);
     p('M-33 6L-8 -14L20 -18L30 -7L20 5L-20 22L-10 11Z',deep);
     p('M-26 8L-5 -9L15 -10L4 0L17 1L-5 17L-4 10L-37 26Z',sky);
     p('M-14 -20L6 -17L22 -21L29 -12L11 -10Z',gold,1.7);
     p('M21 -9L39 -11Q67 -4 53 19Q50 9 43 7L13 5Z','#e79747',2.9);
     p('M21 -7Q46 -15 54 5Q45 -4 32 -2L22 0Z',ivory);
     p('M25 -5L34 -6L28 -3Z',ink)
   });
   eye(9,-6,.88,sun,max(R.eye,flick(t,.89)));end();
   pengWing(ph,up,false,cast);
   if(!low){
     shine(-39,-100,2+max(0,up*3),ice);
     if(wind>.1)for(let j=0;j<2;j++){
       const s=(t*1.53+j*.5)%1;
       at(-18-s*91,-26-12*j-28*s,-.51+s,wind*(1-s)*.8);
       p('M-18 9Q3 -9 19 -2L7 3L-1 2L-2 5L-15 8Z',sky,1,deep);end()
     }
   }
   end()
 });
 // 相柳的画面九首属于同一本体，战斗场地上生出的独立目标仍由副本内核控制。
 const swamp='#17283a',moss='#315855',leaf='#5a9b5c',acid='#bde955',red='#ff3a55';
 function venomHead(t,main,jaw,cast){
   at(-6,4,.13+.55*jaw);
   tile('chine',-8,-6,35,23,()=>{
     p('M-5 -2L22 -3L23 6L8 10L-4 5Z',leaf,2.1);
     p('M-1 0L19 -1L18 3L6 4Z','#782641');
     p('M7 8L20 4L16 7Z',jade)
   });
   at(16,0,.09*sin(t*7),(.83+.21*sin(t*5))*(1-.93*R.tip),.7);
   p('M-10 1L7 -1L15 -5L12 0L16 3L5 2L-8 4Z',red,1);end();
   end();
   tile(main?'alpha':'fang',-27,-28,55,50,()=>{
     p('M-23 -19L-7 -12L-10 -20L3 -14L10 -14L17 -4L22 -3L21 4L12 7L3 4L-6 12L-20 16L-17 7L-25 6L-15 -2Z',main?'#618c4f':moss,2.5);
     p('M-18 -15L-7 -9L-5 -14L5 -8L-7 -5L-9 -2Z M-16 6L-10 2L-4 5L-13 11Z',leaf);
     p('M-11 -3L-5 -8L12 -10L16 -3L7 1L-3 1L-8 6L-13 6Z',ink);
     p('M-14 -7L-6 -12L7 -11L10 -13L17 -5L12 -7L2 -5L-6 -5Z',main?gold:acid,1.3);
     p('M1 3L12 1L20 -1L23 2L17 6L11 6L9 8Z',main?ivory:'#b7c77c',1.5);
     p('M14 -1L19 -2L17 1Z',ink);
     if(main){
       p('M-6 -8L-12 -11L-17 -24L-3 -15Z M3 -14L7 -23L11 -12Z',gold,1.8);
       p('M-14 -20L-7 -14L-9 -14Z',ivory);
       gem(-10,5,3,red)
     }else p('M-12 -8L-17 -16L-6 -10Z','#75cb74');
     fang(15,5,-.06,.48);fang(8,5,.18,.42);
   });
   eye(7,-3,.47,cast?red:jade,max(flick(t,1.28),R.eye));
 }
 const fan=[[106,-62,.83,.08],[95,-95,.82,-.06],[61,-123,.84,-.26],[45,-74,.84,-.1]];
 function neck(i,j,t,sing,bite,low){
   const main=i===4, h=main?1.39:fan[i][2],ph=t*1.8+j*.72+i*2.74;
   const a=main?0:Math.atan2(fan[i][0]-16,-fan[i][1]-25);
   const length=main?108:Math.hypot(fan[i][0]-16,-fan[i][1]-25);
   const f=R.death?s(.125+i*.061+(j<0?.05:0),.592+i*.062+(j<0?.067:0),R.f):0;
   const swing=.155*R.mv*sin(R.walk+i*1.05+j);
   const strike=main?1.28*bite:j>0?.17*bite:-.14*bite;
   const rise=.048*sin(ph)+a-(main?.37:.21)*R.cast+strike+swing-.18*R.stun;
   const turn=(1-f)*rise+f*(1.57-(main?.072:(i*.097+.04)))+.095*R.bump*(1-f),
         lift=(1+.026*cos(ph*1.19)+.057*sing+(main?.23*bite:0)+
             .048*R.mv*sin(R.walk+i))*(1-(main?0:.07*i)*f);
   const k=main?1.52:1;
   at(j*(main?1:16),-25,j*turn,j*k,length*lift/100);
   tile(main?'neckMain':'neck',-27,-107,47,117,()=>{
     p('M-14 6Q-25 -25 -13 -51Q-3 -73 -10 -98L6 -102Q19 -85 7 -43Q0 -28 12 0Z',swamp,2.7);
     p('M-17 -6Q-20 -25 -9 -49Q-2 -69 -7 -95L5 -95Q12 -75 2 -45Q-2 -24 7 -6L-9 -16Z',moss);
     p('M-10 -13Q-14 -32 -4 -50Q3 -72 -4 -95L4 -95Q9 -70 0 -49Q-5 -27 2 -13Z',leaf);
     p('M-1 -90Q5 -68 -4 -45L-6 -32Q-8 -51 -5 -53Q0 -69 -1 -90Z',main?gold:acid);
     for(let l=0;l<4;l++){
       at(-3-l*.7,-39-l*13,.06*l);
       p('M-6 -4L3 -1L7 -5L6 -2L3 0Z',swamp);end()
     }
     if(main){
       p('M-7 -76L-17 -88L-14 -72L-20 -75L-10 -53Z M10 -81L14 -86L13 -68L9 -58Z','#8baf3e',1.9);
       p('M-9 -62L0 -54L8 -59L7 -45L-4 -34L-12 -48Z',swamp,1.6);
       gem(-2,-48,6,red)
     }
   });
   end();
   const x=j*((main?1:16)+sin(turn)*length*lift),y=-25-cos(turn)*length*lift;
   at(x,y,j*((main?0:fan[i][3])+.068*sin(ph*1.1)-sing*.36+bite*.19+.17*f+.09*swing),j*h,h);
   venomHead(t+i+j,main,max(sing,R.flex*(main?1:.64),bite*(main?.29:.62),.17*R.tip),sing);
   if(!low&&main)glow(7,-3,9,sing?'#ff5454':'#c8ff3c',.32);
   end();
   if(!low&&!main&&i<2){
     const dr=(t*.97+i*.53+(j>0?.5:0))%1;
     oval(x+13*j,y+8+dr*dr*28,1.5*(1-dr),3*(1-dr*dr),red)
   }
 }
 khBestiary.add('tq_xiangliu',284,177,({t,bite,cast,actor,bs,low})=>{
   const sing=cast*.71;
   at(-7*cast+6*bite+R.stroke*5,-R.pad*3,0,1+.073*R.stroke+.16*R.fall,1-.28*R.fall);
   tile('den',-90,-58,181,60,()=>{
     p('M-76 -32Q-39 -63 12 -47Q68 -59 84 -34Q84 -14 34 -10Q-87 -1 -76 -32Z',swamp,3);
     p('M-72 -32L-34 -45L-14 -43L-26 -38L-4 -33L-41 -28Z M37 -36L59 -44L81 -36L66 -31Z',moss)
   });
   end();
   at(-7*cast+6*bite+R.stroke*5,3*R.fall-4*R.pad);
   for(const i of [2,1,0,3])for(const j of pairs)neck(i,j,t,sing,bite,low);
   neck(4,1,t,sing,bite,low);end();
   at(6*R.tail+4*bite,0,0,1-.085*R.stroke+.12*R.fall,1+.09*R.tail-.28*R.fall);
   tile('coils',-86,-61,170,65,()=>{
     p('M-77 -35C-65 -68 -30 -32 -2 -29Q31 -44 51 -51Q82 -54 74 -24Q69 -7 2 -2C-36 1 -91 -5 -77 -35Z',swamp,3.3);
     p('M-72 -36Q-66 -55 -37 -39L-48 -37L-31 -29L7 -22L-24 -15Z',moss);
     p('M-72 -37Q-56 -48 -35 -34L-55 -37L-33 -24Z',leaf);
     p('M-71 -34Q-50 -14 -15 -22Q31 -44 49 -48Q68 -51 72 -38Q61 -15 22 -16Q-49 7 -71 -26Z',moss,2.4);
     p('M-64 -30Q-27 -15 5 -31Q37 -47 55 -48L70 -42L51 -42L27 -30L42 -29Q-18 -5 -64 -30Z',leaf);
     p('M-12 -8L30 -18L20 -12L63 -21Q50 -8 -12 -8Z','#47754f');
     for(let i=0;i<6;i++){
       const q=i-2;
       at(q*18,-17-abs(q*4.2),q<0?.18:-.35);
       p('M-10 -1L-2 -9L8 -3L-2 4Z',swamp,1.5);
       p('M-7 -2L-2 -7L5 -3L-3 0Z',i===3?red:acid);end()
     }
   });
   end()
 });
})();


 khRigBank.middle={draw,meta};
})();
;
