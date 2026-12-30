// 皮甲。西陆夜行装和猎装、东土短打和角弓共用关节纸样，各部件单独着色。
function rogue(A,T,t,a,head) {
 const {P,L,E,G,X}=A, hunter=A.role==='hunter',east=A.east,ride=A.riding;
 const armed=!A.unarmed,run=ride?0:(A.move||0),ph=A.phase||0,stride=A.gait?A.stride:Math.sin(ph)*run,small=A.low;
 const royal=A.rich('back'),armElite=A.rich('hands'),weaponElite=A.rich('weapon');
 const shoulder=A.rich('shoulder'),bootElite=A.rich('feet'),legElite=A.rich('legs');
 const chest=A.stage('chest'),pauldron=A.stage('shoulder'),bracer=A.stage('hands');
 const knee=A.stage('legs'),boot=A.stage('feet'),cape=A.stage('back');
 const sn=Math.sin,pi=Math.PI;
 const ease=u=>u<=0?0:u>=1?1:u*u*(3-2*u);
 const pulse=(l,r)=>a<=l||a>=r?0:sn((a-l)/(r-l)*pi)**2;
 const action=A.mode==='device'?0:A.act&&Number.isFinite(A.p)?A.p:a,skill=action?A.skill:'';
 const aim=skill==='h_aim'||skill==='h_pierce',snap=skill==='h_quick'||skill==='h_conc';
 const rain=skill==='h_rain'||skill==='h_locust';
 const quick=skill==='r_cut'||skill==='r_kick',finish=skill==='r_exec'||skill==='r_stab';
 const cross=skill==='r_phantom'||skill==='r_flurry'||skill==='r_poison';
 const up=ease(action/(snap?.1:.19))*(1-ease((action-(snap?.58:.72))/.28));
 const release=ease((action-.5)/(snap?.06:.1));
 const tension=ease((action-(aim?.1:snap?.29:.14))/(aim?.33:snap?.2:.36));
 const draw=tension*(snap?.68:rain?.87:1),pull=draw*(1-release);
 const strike=ease((action-(finish?.31:quick?.34:.26))/(finish?.18:quick?.13:.22))*(1-ease((action-.52)/(quick?.26:.48)));
 const opposite=cross?ease((action-.39)/.21)*(1-ease((action-.64)/.36)):strike;
 const bow=pulse(0,.39),flash=pulse(.21,.74),guard=pulse(.22,1);
 const pose=A.pose,wind=sn(t*2.1+.52),breathe=pose?pose.breath:sn(t*2.51);
 const prep=pose&&action?pose.wind:0,impact=pose&&action?pose.strike:0,settle=pose&&action?pose.recover:0;
 // 腰先蓄力，手和披巾稍后到位。弓手拉开胸廓，双刀成低姿前冲。
 const swing=pose?pose.step-(A.gait&&hunter?.09:.14)*pose.swing:0;
 const x=pose?1.6*breathe-2*swing+(hunter?-4*pull+2*settle:5-6*prep+6*impact-3*settle)
              :1.02*wind-3.4*bow+4.3*flash;
 const y=pose?2.5*breathe+(hunter?-7+4*prep-3*up:5+6*prep-4*impact+3*settle)
              :1.64*breathe+4.2*bow-4.7*flash-(hunter?6:0);
 const ink='#241d28',shine='#ffebbb',hem=hunter?(royal?'#a8e4e5':'#c0d594'):royal?'#c4a8eb':'#9de5cc';
 const cloth=hunter?(royal?'#367774':east?'#994537':'#577846'):royal?'#7759ac':east?'#92433f':'#328580';
 const tint=hunter?(royal?'#88bfaf':east?'#d68b59':'#91ab61'):royal?'#a68ad4':east?'#c67657':'#57b6a3';
 const shade=hunter?(royal?'#1c3e4b':east?'#532c30':'#254536'):royal?'#432f68':east?'#512532':'#1d535a';
 const soft=hunter?(T?'#32505a':'#425136'):T?'#393347':'#30434b';
 const fold=hunter?(T?'#172b3c':'#213431'):T?'#211c32':'#1b2a36',slate=hunter?'#6d8777':T?'#595773':'#586971';
 const hide=T?(hunter?'#4d3630':'#423649'):'#784b36',light=T?(hunter?'#8a6545':'#6d5b6d'):'#ac744c';
 const dark=T?(hunter?'#2d2630':'#281e34'):'#492e2b',edge=T?(hunter?'#ebc27e':'#b6a1ba'):'#e1af73';
 const steel=T?'#b8bac8':'#c39d6d';
 const p=(d,f,w=2.42)=>P(d,f,ink,w),patch=(d,f)=>P(d,f,null);
 const line=(d,f=ink,s=1.32)=>{if(!small||s>=1.7)L(d,f,s)};
 const bronze=(u,v,w,z)=>small?'#d3a46d':G(u,v,w,z,'#fbe3a4','#bc834a','#80523f','#dbac60');
 const mail=(u,v,w,z)=>small?'#8a8999':G(u,v,w,z,'#d7d8df','#8e91a6','#595269','#423749');
 const silk=(u,v,w,z)=>small?cloth:G(u,v,w,z,tint,cloth,shade);

 // 以同一片皮革上的铆带、包钢、兽面与羽鳞区分阶段。T3沿用定稿的月牙和鸦羽。
 function crest(stage,cx,cy,s,angle=0){
   if(!stage||stage===5||(small&&s<.85))return;
   X(cx,cy,angle,()=>{
     if(s<.85&&(stage===3||stage===4)){
       // 护腕与护腿呼应肩甲的切口和包边，不重复整枚面具。
       if(stage===3){
         p('M-14-8L-3-4 13-9 11 1 1 10-9 5Z',slate,2);
         line('M-10-4L-2 1 9-4',hunter?'#ebc67e':'#d5ccd1',2.7);
       }else{
         p('M-10-10L4-4 12-10 11 4 0 12-2 7-10 9Z',shade,1.8);
         patch('M-9-8L3-2 9-6 4 2Z M-6 1L7 4 1 7Z','#a7e8d0');
       }
     }else if(stage===1){
       p('M-14-5L-10-10 13 5 10 11Z',light,1.5);
       line('M-12 8L12-7',edge,3);
       E(0,0,3,3,steel,ink,1.25);
     }else if(stage===2){
       p('M-13-7L-5-11 10-10 14 2 3 11-10 8Z',mail(-5,-10,6,9),1.9);
       patch('M-11-6L-1-9-4 1-9 6Z',shine);
       line('M-4 0L3 5 10-2',ink,2);
     }else if(stage===3){
       if(hunter){
         p('M14-10Q-4-7-21-15L-13-4-21-6-11 4-15 4-3 12 11 2Z',slate,2);
         patch('M-18-12L10-7-4-3Z M-16-3L7 0-5 3Z','#ebc67e');
       }else{
         p('M-14-13L-2-8 13-12 11 4 0 14-10 6Z','#d5ccd1',2);
         patch('M-12-7L-2-2-3 1-10-1Z M2-2L11-8 9-1 3 1Z M1 3L8 1 1 10Z',fold);
       }
     }else if(stage===4){
       if(hunter){
         p('M13-8Q-3-5-22-17L-13-5-20-5-10 3-17 4Q-6 17 9 6Z','#c8e8dc',2);
         patch('M-14-8L7-2-2 0Z M-11 0L5 3-2 6Z',shade);
       }else{
         p('M-14-5L-3 0 13-7 10 5 0 14-11 7Z M-15-12L-1-8 14-14 10-3 0 5-12 0Z',slate,1.82);
         line('M-12-7L-1 0 10-7M-8 3L0 9 8 2','#a7e8d0',2.2);
       }
     }else{
       p('M0-15L5-5 15 0 4 5 0 14-6 5-15 0-5-4Z',bronze(-11,-7,9,6),1.65);
       patch('M0-7L5 0 0 7-5 0Z',fold);
     }
   },s);
 }
 function quill(u,v,tilt,k,wide=1) {
   X(u,v,tilt,()=>{
     p('M2-2Q-16-14-32-8L-26-6Q-46-8-62 2Q-51 0-36 6L-30 4-32 7Q-15 13 2 1Z',
       G(0,-9,0,10,'#81779b','#3f3756','#29233c','#514468'),2.3);
     patch('M-59 1Q-44-5-27-3L-31-1-17-2-10 2-34 1Z','#746594');
     line('M0 0Q-27-1-52 1M-19 0L-27-5M-25 0L-34 4','#a79acb',1.13);
     line('M-16-8L-25-8M-38-5Q-49-4-56-1','#b9adc7',1.45);
   },k,k*wide);
 }

 // 固定纸样绕肘、膝转动。循环里不生成新路径，也不依赖场景的随机数。
 function joint(x1,y1,x2,y2,r,draw){
   const dx=x2-x1,dy=y2-y1;
   X(x1,y1,Math.atan2(-dx,dy),draw,1,Math.sqrt(dx*dx+dy*dy)/r);
 }
 function crescent(u,v,s,ang,col){
   X(u,v,ang,()=>{
     p('M5-11Q-12-7-6 4Q-2 11 10 4Q5 14-6 10Q-19 6-13-7Q-7-15 5-11Z',col,1.45);
     patch('M0-3L1-1 5 0 1 1 0 5-1 1-4 0-1-1Z','#f3e7ba');
   },s);
 }
 function hunterBack(){
   A.part('back');
   if(!A.specialCape)X(-7+x,-150+y,.05*wind+.23*run+.11*up+.082*swing+.11*settle,()=>{
     p('M-19-9Q-35 30-52 52Q-72 78-97 86L-80 89-87 95Q-53 123-24 115L-26 110Q13 113 36 88Q19 50 23 1Z',silk(-49,16,-28,103));
     patch('M-13 1Q-42 57-78 85Q-57 93-31 60L-61 101Q-35 94-8 59L-28 103Q-12 98 8 82L18 35Z',shade);
     patch('M-29 22Q-44 69-81 83L-51 74-63 82Q-36 73-18 32Z',tint);
     line('M-83 94Q-68 106-49 108M-46 109L-35 109',hem,1.6);
     if(royal){
       line('M-78 91Q-60 104-39 103M-79 98L-64 99-65 90-73 98',edge,1.4);
       if(cape>=5)crescent(-55,84,.82,-.28,'#e8d69d');
     }
     crest(cape,-49,84,.91,-.31);
   },1,ride?.55:1);
   if(!armed)return;
   A.part('weapon');
   X(-39+x,-146+y,-.74+.032*wind-.14*run,()=>{
      for(let i=-1;i<2;i++)X(9*i,0,i*.075,()=>{
        const h=i===0?-54:-44;
        X(0,h,0,()=>{
          line('M0-1V65',ink,3.6);
          line('M0 0V54',edge,1.5);
          p('M-5 0L0 4 5 0 4 15 0 20-5 15Z',east?'#b74634':royal?'#9bbabb':'#cc8b52',1.65);
          line('M0 4V17',shine,1);
        });
      });
      p('M-17 0L17 0 12 64-13 64Z',G(-17,0,13,0,light,hide,dark));
      p('M-18-4L18-4 17 5-17 5Z',royal?bronze(-16,0,17,0):hide,1.82);
      line('M-15-1H8M-12 9L-10 34',edge,1.35);
      if(east)patch('M-15 7L14 14 14 20-14 14Z','#b84937');
   });
 }
 function mobileLeg(near){
   const sign=near?1:-1, sx=(ride?-9:near?-14:12)+(pose?x:0),sy=-86+y*.62;
   const phase=ph+(near?0:pi),stride=sn(phase),rise=Math.max(0,-Math.cos(phase));
   const side=hunter?26:42;
   // 青岚泽在这些关节上接入划水姿势，陆上另算脚端。
   const ax=ride?13:-sign*side*(1-run)+stride*45*run;
   const ay=ride?-39:-14-29*rise*rise*run;
   let footX=ax,footY=ay,tilt=0,shoePose;
   if(A.gait){
     // 皮靴原点位于踝关节，先求落点再反算膝盖。收步时逐渐回到职业站姿。
     const width=hunter?(pose.female?27:31):(pose.female?44:49);
     const [restX,restY]=pose.foot(-sign*width,near?-14:-17);
     shoePose=heroFoot(A,-sign);
     footX=restX+(shoePose.x-restX)*run;
     footY=restY+(shoePose.y-restY)*run;
     tilt=shoePose.angle*run-pose.lean*(1-run)
   }else if(pose){
     // 跑动中前摆时才抬脚。支撑阶段压平正弦步幅的中段，减少脚底向后打滑。
     const forward=sign*pose.step,air=Math.max(0,sign*pose.swing);
     const width=hunter?(pose.female?27:31):(pose.female?44:49);
     const reach=(hunter?49:55)*forward*(.82+.18*stride*stride);
     const arc=air*(hunter?33:40)*(1-.32*stride);
     [footX,footY]=pose.foot(reach-sign*width*(1-run),-14-arc-(near?0:3));
     tilt=air*(.37-.46*stride)-(A.skill==='h_roll'?0:pose.lean);
   }
   const dx=footX-sx,dy=footY-sy;
   const len=Math.sqrt(dx*dx+dy*dy)||1;
   const flex=45*45-.25*len*len;
   const bend=A.gait?Math.sqrt(.5*(flex+Math.hypot(flex,28))):Math.sqrt(Math.max(0,flex));
   // 站定和跑动沿用同一膝关节，近腿从外开逐渐转向前摆。
   const bias=pose?(near?(hunter?-.14:-.38):.84)*(1-run)+run:1;
   const kx=ride?38:hunter&&!run&&!pose?(near?-22:33):(sx+footX)*.5+dy*bend/len*bias;
   const ky=ride?-75:hunter&&!run&&!pose?-52:(sy+footY)*.5-dx*bend/len*bias;
   A.part('legs');
   joint(sx,sy,kx,ky,43,()=>{
     p('M-15-6L14-5 17 9 12 26 15 36 9 48-9 48-15 31-18 10Z',near?soft:fold);
     patch('M-15 3L-5 1-7 24-12 35-10 23Z',near?slate:soft);
     patch('M-8 30L12 24 8 32 14 35 3 33-9 41-4 35Z',fold);
     if(near){
       p('M-17 16L15 22 13 29-17 23Z',hide,1.52);
       line('M-14 18L5 22',edge,1.33);
       p('M-1 19L6 20 5 27-2 26Z',steel,1.23);
     }
   });
   A.part('feet');
   joint(kx,ky,footX,footY,43,()=>{
     p('M-13 0Q-19 11-13 25L-10 37-11 43Q0 49 10 44L12 19 13 3Z',near?hide:dark);
     patch('M-12 10L-5 11-9 31-13 23Z',light);
     patch('M6 9L12 8 8 38-4 40 4 27-1 28Z',dark);
     p('M-15 10L13 6 13 13-14 17Z',light,1.4);
     line('M-13 12L4 10M-8 30L9 34',edge,1.17);
     if(bootElite){
       p('M-11 17L7 12 4 34-5 38Z',mail(-12,15,5,28),1.5);
       patch('M-8 19L2 16-5 30Z',steel);
     }
   });
   function shoe(){
     p('M-11-5L10-4 15 1 25 5Q30 6 30 12L16 14 0 12-14 14-14 3Z',near?hide:dark);
     patch('M-13 8L-5 7 14 10 29 8 30 12 15 14 4 12-14 14Z',ink);
     line('M8-2L14 3 24 6',edge,1.42);
     line('M-8 1L4 3',dark,1.76);
     if(near)crest(boot,-1,-2,.51);
     if(ride)stirrup(A,6,14);
   }
   if(shoePose){
     A.c.save();turnJoint(A.c,footX,footY,tilt,shoePose.ratio);shoe();A.c.restore()
   }else if(pose)X(footX,footY,tilt,shoe);
   else X(ax,ay,ride?.1:rise*.53*run,shoe);
   A.part('legs');
   X(kx,ky,ride?.24:stride*.28*run,()=>{
     p('M-16-5L-2-13 13-7 12 7 1 13-14 8Z',legElite?mail(-10,-9,6,10):hide,1.9);
     patch('M-13-4L-3-11 8-7-3-5-10 3Z',legElite?steel:light);
     line('M-10 4L0 9 9 4',legElite?'#ebc788':edge,1.48);
     crest(knee,-1,-1,.78);
   });
 }
 function sleeve(sx,sy,ex,ey,hx,hy,far){
   A.part('chest');
   joint(sx,sy,ex,ey,39,()=>{
    p('M-12-3Q-16 2-14 18L-11 26-14 31-10 42 0 46 10 40 11 31 14 14 10-4Z',far?fold:soft);
    patch('M-12 6L-2 0-9 24-13 19Z',far?soft:slate);
    line('M-10 29L-1 26M-8 33L-3 31',ink,1.2);
   });
   A.part('hands');
   joint(ex,ey,hx,hy,36,()=>{
    p('M-10-2Q-3-7 11-1L8 34 0 39-10 34-12 17Z',hide,2.15);
    patch('M-9 4L-3 2-7 30-10 20Z',light);
    patch('M8 5L10 8 5 30-2 35 1 20Z',dark);
    p('M-13-1L-6-5 13-2 12 5-12 7Z',armElite?mail(-13,-2,9,4):light,1.6);
    p('M-11 22L10 18 10 23-11 28Z',light,1.44);
    line('M-10 2L-5-2 4 0M-8 24L2 22',edge,1.38);
    if(armElite){
      p('M-6 8L3 5 8 10 2 24-5 27Z',mail(-4,7,4,19),1.3);
      line('M-3 11L0 20 4 12',hem,1.34);
    }
    crest(bracer,0,12,.68,-.2);
   });
 }


 // 仰射、疾射和蓄力共享同一个弦心，角度变化时手、箭、弦一起转动。
 const recoil=release*up;
 const bowMetal=hunter&&A.item('weapon'),bowForm=bowMetal?.khForm,crossbow=bowForm==='hunter2';
 // 机弩由短弦轮拉到尾托的卡榫，后手扣在卡榫处。普通长弓则拉满至胸前。
 const drawLength=crossbow?56:97;
 const clear=ride?(A.saddle?.clearance||.4):0;
 // 先把弓弦接到手上，再向前推弓。满弓维持水平，松弦后腕部轻弹。
 const thrust=pose?up*draw:0;
 const angle=((crossbow?.11:.32)+.035*wind-.05*stride-.2*clear)*(1-up)+(rain?-.34:snap?.17:aim?-.04:0)*up-.065*recoil;
 const bx=70+(crossbow?17:bowForm?6:0)*(1-up)+(rain?29:snap?9:aim?24:20)*up-4*stride*(1-up)-3*recoil;
 const by=-104-(rain?43:snap?15:aim?32:26)*up+3*breathe*(1-up)-5*recoil-11*clear;
 const yaw=pose?((crossbow?.17:.38)+.043*breathe-(A.gait?.088:.13)*swing)*(1-up)+
   ((rain?-.42:snap?.1:aim?-.04:0)-pose.lean)*up-.105*pulse(.5,.73)+.055*settle:angle;
 const bowX=pose?70+(crossbow?17:bowForm?6:0)*(1-up)+10*swing*(1-up)+(rain?29:snap?15:aim?24:20)*thrust-7*recoil:bx;
 const bowY=pose?-104-(rain?45:snap?18:aim?33:29)*up+(3*breathe-7*swing-4*run)*(1-up)-5*recoil:by;
 let specialBow=false;
 function stringX(){return specialBow&&Number.isFinite(A.bowTipX)?A.bowTipX:-26}
 function nock(){return stringX()*(1-pull)-drawLength*pull}
 function drawString(){
   if(!pull&&!specialBow){
     L('M-26-79V79',ink,2.1);
     L('M-26-79V79','#f2dcaa',1);
     return;
   }
   const d=new Path2D();
   const endX=stringX();
   const endY=specialBow&&Number.isFinite(A.bowTipY)?Math.abs(A.bowTipY):79;
   d.moveTo(endX,-endY);d.lineTo(nock(),-2);d.lineTo(endX,endY);
   L(d,ink,2.05);L(d,bowForm?bowMetal.c4:'#f3dcaa',bowForm?1.4:.95);
 }
 function huntBow(){
   // 远手举起弓身，近手跟随弦的张力，松弦后短暂停留再放下。
   if(pose)sleeve(26,-136,(26+bowX)*.5-6*(1-up),(-136+bowY)*.5+22*(1-up)+5*up,bowX,bowY,true);
   else sleeve(26,-136,46+(rain?19:13)*up,-99-(rain?46:snap?18:34)*up,bowX,bowY,true);
   if(armed){
     A.part('weapon');
     specialBow=A.specialWeapon(bowX,bowY,yaw,1,false);
     X(bowX,bowY,yaw,()=>{
       if(!up)drawString();
       if(!specialBow){
         for(let side=-1;side<=1;side+=2)X(0,0,0,()=>{
           p(east?'M-6 6Q-4-13-12-29L-35-64-26-83-24-65Q-2-45 2-23L6 6Z':
             'M-6 6Q-6-39-20-56L-29-67-26-83-22-69Q7-44 6 6Z',
             weaponElite?G(-15,-72,6,-5,'#d0eef0','#458588','#245062','#152837'):'#895637',2.65);
           patch(east?'M-26-66L-11-49 0-27-3-15-10-36Z':'M-20-63Q0-46 2-13L-4-12Q-5-40-20-63Z',
             weaponElite?'#9cd7d3':'#d99951');
           if(weaponElite){
             p('M-11-25L-4-33 0-26 10-42 8-25 0-13-6-14Z',bronze(-4,-35,-1,-15),1.89);
             patch('M0-24L7-35 5-26 0-19Z','#245765');
             p('M-28-66L-26-85-20-73-17-57Z',mail(-28,-80,-18,-60),1.75);
           }
           line('M-6-15L5-17M-6-11L5-13',shine,1.8);
         },1,side);
         if(weaponElite)crescent(9,-18,.84,.67,'#ffe4a4');
         if(east){
           X(-24,64,.1*wind-.5*run,()=>{
             p('M0 0L4 14 2 26-2 22-5 25-3 12Z','#be4930',1.4);
             E(0,2,3.4,3.4,edge,ink,1.25);
           });
         }
       }
     },1,east?.94:1);
   }
   fist(bowX,bowY,yaw+pi*.5,false);
 }

 A.part('back');
 if(hunter)hunterBack();else if(!A.specialCape){
 // 后襟和两条错开起伏的披巾。
 X(x*.65-3,-90+y*.67,.035*wind+.11*flash,()=>{
   if(royal){
    p('M-20-19Q-32-1-54 11L-50 13-55 16Q-48 28-37 26L-52 35Q-20 41 10 24L35 29 51 11Q31 4 23-23Z',fold);
    patch('M-19-7Q-37 8-50 12L-47 13-52 17Q-40 23-34 19Q-25 18-19-7Z',cloth);
    patch('M-8-4Q-18 28-46 33L-18 33 7 2Z',shade);
    line('M-51 17L-45 20M-44 33L-36 31',hem);
    if(cape>=5)quill(-17,-4,-.42+.04*wind,.63,.9);
   }else{
    p('M-23-16Q-27 5-52 15L-38 17-45 21Q-20 28-2 22L33 12 22-10Z',shade);
    patch('M-27-4Q-29 5-47 14Q-26 13-19 8L-41 20-13 18-13-1Z',cloth);
   }
 });
 X(-13+x,-150+y,.054*wind+.18*guard+.08*run+.11*swing+.09*settle,()=>{
   X(-4,4,.105*sn(1.82*t+1),()=>{
     p('M0 0Q-28 22-55 14Q-85 6-112 35L-97 33-103 42Q-89 36-67 40Q-30 50 10 14Z',silk(-30,8,-36,45));
     patch('M-6 12Q-25 34-63 28Q-84 22-104 33Q-81 17-60 23Q-33 29-6 12Z',shade);
     line('M-105 30Q-86 14-67 15',hem,1.69);
   });
   X(0,0,.045*wind,()=>{
     p('M7 6Q-10-15-46-9Q-86-1-114-32L-91-27-103-41Q-73-25-46-34Q-13-44 10-13Z',
       silk(-67,-36,-70,-6));
     patch('M4-14Q-15-29-44-23Q-73-16-90-25Q-75-12-49-17Q-18-22 1-5Z',shade);
     patch('M-99-38Q-77-27-57-30L-36-34Q-66-21-92-31Z',tint);
     line('M-107-27Q-86-8-59-10M-61-30L-47-32M-41-33Q-24-38-9-32',hem,1.68);
     crest(cape,-67,-20,.68,.22);
     if(cape>=5)line('M-91-28L-73-18-59-22-74-24-68-19','#ddb777',1.6);
     else line('M-85-26L-78-13M-81-25L-74-12',hem,1.22);
   });
 });

 }
 if(ride||hunter||run>.025){
   if(!ride)mobileLeg(false);
   mobileLeg(true);
 }else if(pose){
   mobileLeg(false);mobileLeg(true);
 }else{
 A.part('legs');
 // 宽窄不同的靴面随两腿错开，远腿膝部转向画面右侧。
 p('M-11-89L19-95 50-72Q60-65 56-58L52-46 51-35 30-38 30-53 10-61-11-56-22-72Z',soft);
 patch('M-4-78Q29-70 45-63L39-60 52-62 47-55 52-57 44-42 32-43 30-54 9-61-12-58Z',fold);
 patch('M13-84Q41-73 50-65L37-70 18-73Z',G(16,-85,47,-66,slate,soft));
 line('M41-63L30-66M31-57L40-55');

 A.part('feet');
 p('M31-51Q44-48 56-55L55-43 50-25 56-16 67-11Q78-10 79-5L75-3 55-3 40-5 26-5 28-13 31-18 28-35Z',dark);
 patch('M44-45L54-49 49-25 54-15 66-10Q49-12 42-8L36-16 42-16 36-23Z',hide);
 patch('M31-34L36-41 33-20 40-14 32-17 29-11 34-11 32-7 50-6 55-3 27-5 30-14 32-18Z',ink);
 p('M29-51Q40-48 57-54L56-46 44-43 29-43Z',hide,1.4);
 line('M31-49Q41-47 54-52M52-16L60-12 71-10',light,1.6);
 p('M31-28L49-33 51-28 32-23Z',light,1.2);
 line('M28-8L41-8 54-6 77-6M36-20L49-22M35-18L43-18',ink,1.5);

 A.part('legs');
 if(legElite){
  p('M34-53L46-62 57-61 54-50 44-44Z',mail(39,-62,50,-44),1.65);
  patch('M44-49L47-60 56-59 51-52Z','#626580');
  line('M36-53L46-60 52-60',steel,1.45);
  line('M39-53L44-47 51-52','#e5bc76',1.45);
 }

 // 近腿。避免平铺花纹，只让绑带转折、布折与磨亮的皮面抢光。
 p('M-27-93L6-87 12-70-13-49-26-40-49-49-45-62Z',soft);
 patch('M-32-75L-9-71 9-77 9-69-12-55-28-48-36-53-21-57-35-58-19-63Z',fold);
 patch('M-45-56L-32-78-24-69-34-63-28-64Z',slate);
 p('M-37-72Q-28-63-7-61L-13-55Q-30-57-42-66Z',hide,1.4);
 line('M-39-68Q-31-62-19-59',light,1.55);
 p('M-24-63L-16-61-19-56-26-58Z',steel,1.2);
 patch('M-22-61L-18-60-19-58-24-58Z',dark);

 A.part('feet');
 p('M-47-52Q-36-43-22-43L-27-38-36-28-46-16-43-12Q-27-10-25-6L-26-3-43-1-61-4-71-4-71-11-62-19-57-35Z',hide);
 patch('M-33-42L-25-43-37-28-48-15-42-9-54-8-66-13-58-18-57-23-54-21Z',dark);
 patch('M-57-28L-51-41-42-38-50-31-49-33Z',light);
 p('M-55-39L-33-33-37-28-60-34Z',light,1.4);
 p('M-56-23L-42-26-44-21-58-18Z',dark,1.2);
 line('M-56-37L-45-34M-62-18L-67-13M-56-22L-49-23M-43-11L-34-9',edge,1.08);
 patch('M-71-8L-62-8-47-4-26-6-26-3-44-1-61-4-71-4Z',ink);
 line('M-60-18L-56-13-47-13M-58-11L-52-11M-70-8L-64-10-51-7-30-6',dark,1.46);

 A.part('legs');
 if(legElite){
   p('M-52-51L-46-58-30-54-27-47-36-38-51-43Z',mail(-49,-58,-39,-40),1.78);
   patch('M-50-50L-45-56-33-53-44-48-47-43Z','#8d8aa0');
   line('M-50-50L-45-56-37-54M-42-41L-36-39-32-43',steel,1.25);
   line('M-49-47L-42-42-33-45','#e1ba7a',1.53);

 }else{
   p('M-51-52Q-41-44-25-44L-28-38Q-43-38-55-45Z',light,1.8);
   line('M-49-48L-43-46M-35-43L-29-43',edge);
 }

 crest(knee,-40,-49,.8,.09);
 A.part('feet');crest(boot,-55,-28,.55,.21);if(bootElite)p('M-61-35L-51-33-60-22-63-19Z','#72738b',1.35);
 }
 const handMotion=run>.025||up>.001;
 // 交错出手时近手滞后，终结技先收肘再前探，疾攻的副手守在身前。
 const farX=68+(finish?27:cross?9:20)*strike+6*stride-(finish?13*bow:0);
 const farY=-107-(finish?4:cross?35:26)*strike+6*stride-(finish?23*bow:0)-24*clear*strike;
 const leadX=pose?64+(quick?36:finish?23:cross?14:28)*strike+16*swing*(1-up)-14*prep-4*settle:farX;
 const leadY=pose?-109-(finish?9:cross?26:24)*strike-9*swing*(1-up)-22*prep+7*settle+2*breathe:farY;
 let nearX=-49+(quick?17:finish?86:75)*opposite-13*stride;
 let nearY=-74-(quick?9:finish?57:37)*opposite-(finish?26:8)*bow-5*stride;
 if(pose){
   nearX=-53+(quick?7:finish?89:82)*opposite-22*swing*(1-up)-12*prep+8*settle;
   nearY=-81-(quick?7:finish?32:31)*opposite-(A.gait?6+5*A.gait.run:14)*run+8*swing*(1-up)-(finish?19:5)*prep-7*settle-2*breathe;
 }
 const elbow=-48+49*up-49*draw*up+stride*9*(1-up);
 const ready=pose&&hunter?ease(action/(snap?.1:.15))*(1-ease((action-(snap?.58:.72))/.28)):up;
 X(x,y,0,()=>{
   if(!A.work){
   if(hunter){
     huntBow();
     const anchor=stringX()*(1-draw)-drawLength*draw;
     if(pose){
       // 箭羽的局部坐标为 (nock(), -2)。连同东土弓的纵向缩放一起转换，放弦后手继续往后走。
       const dy=east?-1.88:-2;
       nearX=nearX*(1-ready)+(bowX+anchor*Math.cos(yaw)-dy*sn(yaw)-12*release)*ready;
       nearY=nearY*(1-ready)+(bowY+anchor*sn(yaw)+dy*Math.cos(yaw)-6*release)*ready;
     }else{
       nearX=(-39+12*stride)*(1-up)+(bowX+anchor*Math.cos(yaw)-9*release)*up;
       nearY=-74*(1-up)+(bowY+anchor*sn(yaw)-2+6*release)*up;
     }
   }
   else if(pose)sleeve(26,-136,(26+leadX)*.5-3,-107-(quick?24:14)*strike-16*prep-8*swing*(1-up),leadX,leadY,true);
   else if(handMotion)sleeve(26,-136,46+11*strike,-99-(finish?15:33)*strike,leadX,leadY,true);
   else{
     A.part('chest');
   // 远臂略屈，袖口用布条收紧。
   p('M20-148Q35-152 42-133L49-117 50-109 67-116 75-102 47-90Q35-88 29-109L18-125Z',soft);
   patch('M31-136L41-123 36-121 45-112 41-115 47-96 51-97 72-110 74-101 46-90 39-93 28-113Z',fold);
   line('M48-109L42-103M45-115L42-112M39-133L34-129',ink,1.22);

   A.part('hands');
   p('M43-105L64-115 73-100 51-92Z',hide,1.65);
   patch('M45-104L61-112 65-109 51-101Z',light);
   p('M57-112L62-114 68-99 63-97Z',armElite?mail(55,-111,66,-98):'#b49875',1.3);
   line('M47-104L54-107M58-111L61-112',edge);

   }
   }
   A.part('shoulder');
   if(shoulder){
     p('M25-147Q41-147 46-131L35-125 26-128Z',slate);
     patch('M40-140L43-132 36-128 33-132Z',soft);
     line('M37-141L42-137 44-132',hem);
   }

   A.part('chest');
   // 颈部与胸廓
   p('M2-172L25-172 22-156 30-147 14-133-4-145Z',A.skin||'#976851');
   patch('M2-169L21-169 22-155 6-145 1-154Z','#613e34');
   p('M-29-150L-5-159Q15-138 26-153Q37-142 35-125L29-113 22-93 21-82Q-5-73-30-87L-28-98-42-127Z',soft);
   patch('M-29-143L-2-136 4-120-11-109-24-119-21-112-7-102-17-100-29-96-33-119Z',fold);
   patch('M-5-132L27-140 33-127 15-125 3-123Z',slate);
   patch('M21-122L35-127 26-108 21-94-14-94-20-106 1-104-11-113 15-107 22-112 13-115Z',fold);

   if(hunter){
     p('M-22-136L11-149 33-142 35-127 20-115 7-106-14-120Z',G(-5,-145,15,-114,slate,soft,fold),1.8);
     patch('M-13-134L18-141 32-137 12-121Z',T?'#447676':'#798152');
     line('M-9-122L11-110 30-124M-15-128L5-115',edge,1.8);
     if(chest>=5)crescent(16,-127,.8,.5,'#f5dfaf');
     p('M-21-98Q-1-90 23-99L27-78 3-56-22-69-35-79Z',silk(0,-98,-18,-58));
     patch('M-11-88L12-91 22-79 5-66-10-72Z',shade);
     line('M-26-72L3-60 22-77M-1-68L16-81',edge,1.65);
   }else if(T){
     p('M-24-129L-6-144 32-139 36-127 26-119 9-115-5-117Z',G(-7,-144,14,-111,'#696180','#393147','#241f34'),1.8);
     patch('M-15-130L9-139 29-136 35-128 17-127 9-121Z','#645982');
     patch('M-22-129L6-120 31-123 26-119 7-116-5-118Z',fold);
     p('M-17-119L6-113 28-117 24-108 5-103-19-111Z','#4e405a',1.35);
     line('M-12-113L5-106 18-109M13-118L26-121',hem);
     line('M-17-117L1-113 19-117 29-122','#cfab70',1.94);
     p('M-14-96L-31-89-39-62-14-68 3-81Z',shade);
     patch('M-29-86L-35-65-25-76-13-76-4-89Z',cloth);
     line('M-34-65L-17-69-5-78',hem);
     line('M-32-74L-24-76-19-86','#b094d2',1.6);
   }

   if(east){
     p('M-22-143L-10-149 25-111 24-102Z',shade,1.43);
     line('M-16-143L23-108','#e5b964',1.71);
     X(7,-93,.22*wind+.42*run,()=>{
       p('M-4 0L5 1 3 14 9 30 1 26-4 33-4 15Z','#b84231',1.6);
       E(0,9,3.5,4.3,'#e9b954',ink,1.4);
     });
   }
   // 宽带斜跨，暗扣
   p('M18-148L28-142Q9-110-28-96L-30-106Q1-122 18-148Z',hide,1.55);
   line('M15-138Q4-121-25-106',light,1.42);
   p('M-1-126L6-119 0-113-9-120Z',T?bronze(-4,-127,3,-113):steel,1.24);
   patch('M-1-124L3-119 0-116-5-120Z',dark);
   crest(chest,17,-121,.91,-.13);
   // 腰带与挂包
   p('M-31-102Q-7-95 25-103L24-91Q-5-81-31-90Z',hide);
   line('M-28-99Q-9-94 18-99',light,1.8);
   p('M2-100L15-101 15-91 2-89Z',T?bronze(3,-100,12,-90):steel,1.52);
   patch('M5-97L13-98 13-93 5-92Z',dark);
   line('M1-95L9-95',steel,1.23);
   X(-22,-93,.06+.04*wind,()=>{
     p('M-9-5L9-6 10 11Q8 15-7 15L-10 12Z',hide,1.9);
     p('M-10-6L10-7 11 1 0 6-11 4Z',light,1.53);
     line('M-8-4L6-5',edge,1);
     E(2,3,1.6,1.6,steel,ink,.88);
   });

   if(!A.work){
   if(hunter){
     if(pose)sleeve(-28,-134,(-59-12*swing)*(1-ready)+(1-(crossbow?33:62)*draw)*ready,-109-(rain?3:aim?30:25)*ready-10*run,nearX,nearY,false);
     else sleeve(-28,-134,elbow,-105-(rain?10:aim?33:26)*up,nearX,nearY,false);
     if(!up)fist(nearX,nearY,0,true);
   }else if(pose){
     sleeve(-28,-134,-58+(quick?5:54)*opposite-12*swing*(1-up)-6*prep,-109-(finish?4:1)*opposite-7*run-8*prep,nearX,nearY,false);
   }else if(handMotion){
     sleeve(-28,-134,-48+(quick?8:35)*opposite-9*stride,-107+(finish?-9:3)*opposite,nearX,nearY,false);
   }else{
   A.part('chest');
   // 近臂。弯折处由袖口压住护腕，前臂随身体前倾。
   p('M-30-149Q-44-150-46-135L-56-118-52-111-59-106-59-87-54-73-40-76-37-103-27-119-18-128Z',soft);
   patch('M-40-135L-31-125-54-112-43-112-49-107-39-108-32-118-20-130Z',fold);
   patch('M-49-124L-41-133-40-126-52-116Z',slate);
   line('M-51-113L-45-116M-46-108L-54-107',ink,1.2);

   A.part('hands');
   p('M-58-107L-37-104-41-78-55-77Z',hide,1.8);
   patch('M-56-106L-47-103-52-80Z',light);
   patch('M-42-102L-37-104-41-79-51-78-45-85Z',dark);
   p('M-60-107L-51-109-36-104-36-99-60-101Z',armElite?mail(-53,-107,-45,-100):'#b39678',1.52);
   line('M-58-105L-51-106-46-104',T?'#eaecf5':'#ede2b6');
   p('M-57-89L-39-93-39-88-56-85Z',light,1.26);
   line('M-54-88L-46-89M-54-98L-54-94',edge,1.08);
   if(armElite){
     p('M-46-100L-36-96-40-85-49-83Z',mail(-49,-98,-42,-82),1.35);
     line('M-46-98L-48-86',hem);
   }
   crest(bracer,-48,-94,.68,.15);
   }
   }
   A.part('shoulder');
   if(hunter){
     p('M-14-146Q-34-159-52-143L-61-127-40-120-20-128Z',silk(-37,-149,-43,-122));
     if(shoulder){
       p('M-22-143Q-46-145-59-130L-49-132-55-123-38-115-24-129Z',mail(-45,-140,-37,-119),1.8);
       patch('M-26-138L-40-135-47-124-35-122Z','#305162');
       if(pauldron>=5)crescent(-38,-131,.72,-.31,'#ffe4b3');
     }else line('M-57-129L-40-124-26-130',edge,2.12);
   }else if(!shoulder){
     p('M-51-133Q-46-148-34-151L-17-144-27-132-37-126Z',G(-46,-142,-37,-120,light,hide,dark));
     patch('M-49-134L-42-144-30-146-41-135Z',light);
     line('M-47-135L-43-142M-47-132L-37-128-28-133',edge);
     E(-42,-133,1.84,1.84,steel,ink,1.24);
   }

   if(!hunter&&pauldron>0&&pauldron<5){
     p('M-22-146Q-47-162-63-138L-56-137-60-131-36-121-21-135Z',pauldron===1?hide:slate,2.2);
     line('M-56-135L-39-127-27-135',edge,1.91);
   }
   if(pauldron>=5&&!hunter){
     quill(-19,-148,.024+.043*wind,.98,1.03);
     quill(-17,-145,-.32+.033*wind+.06*guard,1.05,1.2);
     quill(-21,-144,-.697+.042*wind+.07*guard,.9,1.16);
     p('M-25-152Q-41-159-55-148L-62-143-52-141-60-135-42-127-23-137Z',mail(-46,-153,-42,-131),1.84);
     patch('M-48-147L-28-151-28-140-44-134-53-137-44-141-53-143Z',shade);
     line('M-55-136L-43-131-28-140M-51-146L-44-149','#efca86',1.87);
   }

   if(pauldron===4&&hunter)quill(-24,-146,.09+wind*.045,.98,.91);
   crest(pauldron,-41,-134,1.04,-.24);
   A.part('back');
   p('M-31-161L14-158 33-163 39-148Q29-137 15-131Q-8-133-31-145L-37-153Z',silk(-5,-159,-12,-130));
   patch('M-29-152Q2-138 33-150L18-144 29-145Q19-136 11-134L-17-140Z',shade);
   patch('M-31-156L-22-158Q-9-148 11-148L-8-145Z',tint);
   line('M-26-148Q-12-140 3-139M19-137L27-143',hem,1.65);

   A.part('shoulder');
   if(shoulder){
     E(-26,-142,5.2,5.2,bronze(-30,-147,-22,-138),ink,1.68);
     E(-26,-142,3,3,fold);line('M-30-141L-22-144','#ffdd97',1.43);
   }

 });
 if(hunter&&up){
   // 拉弓时手腕、箭羽依次移到前景，保持人物脸部可见。
   X(x,y,0,()=>{
     if(armed){
       A.part('weapon');
       X(bowX,bowY,yaw,()=>{
         drawString();
         if(action>=.15&&action<.5){
           X(nock(),-2,0,()=>{
             const tip=pose?(crossbow?124:110):crossbow?92+32*pull:53+57*pull;
             X(0,0,0,()=>{
               L('M0 0H80',ink,3.6);L('M0 0H80',shine,1.4);
             },tip/80,1);
             X(tip,0,0,()=>p('M-3-5L13 0-3 5 0 0Z',steel,1.3));
             p('M0 0L-5-6 9-5 16 0 9 5-5 6Z',cloth,1.15);
           });
         }
       },1,east?.94:1);
     }
     fist(nearX,nearY,.38*up,true);
   });
 }
 function fist(u,v,r,near){
   A.part('hands');
   X(u,v,r,()=>{
    p('M-10-6L-4-10 3-10 9-4 8 0 10 3 6 8 0 10-9 7-11-1Z',dark,2.26);
    patch('M-9-5L-4-9 3-9 7-5 4-3-3-3-4 1-9-1Z',light);
    patch('M-8 1L-2 3 7 0 6 5 1 8-7 6Z',hide);
    line('M-6-7L-1-8M1-8L4-6M5 1L2 2',armElite?'#b39fb7':'#ce956c',1.23);
    line('M-4 3L-4 6M1 2L1 7M-3-2L6-3',ink,1.23);
  },near?-1:1,1);
 }

 function dagger(u,v,r,near){
   if(A.work)return;
   if(armed){
     A.part('weapon');
     if(!A.specialWeapon(u,v,r+(near?-pi/2:pi/2),1,near)){
       X(u,v,r,()=>{
    if(weaponElite){
      p('M10-4L19-9 34-8 31-6Q54-4 69-14Q57-1 45 3L27 7 15 5Z',G(24,-8,26,6,'#dedff2','#a59ebe','#656484','#dad2ee'),2.23);
      patch('M15 1L36-2Q54-2 66-12Q51 4 17 5Z',G(24,-1,59,-6,'#554775','#9279c1','#c2b6d8'));
      patch('M18-5L30-6 23-2 52-5 19 0Z','#6c6685');
      line('M20-7L27-8M37-5Q54-4 65-11','#fcf4e9',1.5);
      line('M26 5Q43 3 54-2','#d0c9e7',1.46);
      p('M7-6L5-16 16-11 19-2 13 6 14 13 8 9Z',bronze(9,-12,19,8),1.81);
      patch('M9-12L14-9 17-2 12 0Z',dark);
    }else{
      p('M10-5L35-6 63-2 35 5 10 5Z',G(25,-6,25,5,'#f9f2db','#c6c9c9','#798399'),2.14);
      patch('M12 0L58-2 33 4 12 4Z','#727c8a');
      line('M18-4L34-5 55-2','#fff9df',1.36);
      p('M8-12L13-10 15 7 10 11 9 4Z',bronze(10,-8,14,7),1.93);
    }
    if(flash>.05){
      const u=19+33*(a-.21)/.53,v=weaponElite?-.004*(u-27)*(u-27)-4:-3;
      X(u,v,.08,()=>patch('M-6 0L1-1 4-.5-3 1Z','#fff7dc'),flash);
    }
    p('M-13-3L10-4 11 4-14 4Z',hide,1.8);
    p('M-16-4L-12-5-10 4-15 6Z',weaponElite?'#a89fb2':'#b69367',1.84);

       },near?-1:1,1);
     }
   }
   fist(u,v,r,near);
 }
 if(!hunter&&pose){
   // 前手从上向下划开，反握的后手错半拍扫回。收刀时腕部带动刀尖落回腰侧。
   dagger(leadX+x,leadY+y,-.68+.058*breathe-.39*prep+.19*swing*(1-up)+(finish?.38:cross?1.54:quick?.79:1.14)*strike-.24*settle,false);
   dagger(nearX+x,nearY+y,-.44-.053*wind+.24*prep+.25*swing*(1-up)-(quick?.24:finish?2.72:cross?3.38:2.91)*opposite-.27*settle,true);
 }else if(!hunter){
   dagger(leadX+x,leadY+y,-.68+.038*breathe+.25*bow-.45*guard+(finish?.92:cross?1.83:quick?1.35:1.11)*strike,false);
   dagger(nearX+x,nearY+y,-.535-.035*wind-.19*bow+.88*guard-(quick?.34:finish?3.16:cross?3.72:2.79)*opposite,true);
 }
 A.part('');
 if(pose)head((hunter?8:12)+x+3*run,-187+y-.8*breathe,.015+.019*breathe-.042*run+(rain?-.15:aim?.061:.015)*up-.085*impact+.042*prep);
 else head((hunter?8:12)+x,-187+y,.03+.015*breathe+.049*bow-.03*flash+(rain?-.11*up:aim?.05*draw:finish?.08*bow:0));
 }
