// 板甲共用承重与步态。每件装备独立选取材质，不将动作写入外观或存档。
function warrior(A,T,t,a,head){
  const c=A.c,pal=A.role==='paladin',east=A.east,ride=!!A.riding,low=A.low;
  // 小尺寸时保留底色、阴影与识别性徽记，省去几像素内的多重高光。
  const G=low?(x,y,u,v,light,base)=>base:A.G;
  const ink='#251e24',iron=pal?'#a5aeb5':east?'#885147':'#465775',dark=pal?'#454659':east?'#4f2b32':'#233049';
  const bronze=pal?'#dbaa57':'#d39d56',gold=pal?'#f4d38d':'#e0b870';
  const metal=A.item('weapon'),type=metal?.k||A.look?.O?.wp;
  const form=metal?.khForm,two=form==='warrior1'||form==='paladin2',dual=form==='warrior2',wand=form==='paladin1';
  const hammer=type==='hammer'||type==='gua'||type==='yue'||(!type&&pal);
  const rich=A.rich('weapon'),boot=A.rich('feet'),greave=A.rich('legs'),glove=A.rich('hands'),pad=A.rich('shoulder');
  const chest=A.stage('chest'),feet=A.stage('feet'),legs=A.stage('legs'),hands=A.stage('hands'),shoulders=A.stage('shoulder'),weapon=A.stage('weapon'),cape=A.stage('back');
  const bare=A.unarmed,skin=A.skin||'#f2bd8b',back=A.item('back');
  const ease=n=>{n=Math.max(0,Math.min(1,n));return n*n*(3-2*n)};
  const move=ride?0:A.move||0,phase=A.phase||0,stride=ride?0:A.stride||0;
  const p=A.p??a,sk=A.skill,cut=A.act==='slash',cast=A.act==='cast';
  const bash=sk==='w_bash'||sk==='w_charge',block=sk==='w_wall'||sk==='w_reflect'||sk==='w_mount'||sk==='pl_shield'||sk==='pl_ward';
  const quake=sk==='w_quake'||sk==='w_army'||sk==='pl_ground',judge=sk==='pl_judge'||sk==='pl_ray';
  const heal=sk==='pl_light'||sk==='pl_dawn'||sk==='pl_corona',heavy=sk==='w_slash'||sk==='w_cleave'||sk==='w_bloodblade'||sk==='pl_strike'||sk==='pl_hammer';
  // 收势蓄力，出手至命中帧，再慢慢归位。防守时不跟随通用挥击。
  const strike=!block&&!heal&&(cut||bash||quake||judge||heavy),impact=cast?.62:.5;
  const wind=heavy||quake||bash?.15:.2,release=strike?ease((p-impact+wind)/wind):0;
  const draw=strike?ease(p/(impact-wind))*(1-release):0;
  const hit=release*(1-ease((p-impact)/(1-impact)));
  const bless=!strike&&(cast||block||heal)?ease(p/.24)*(1-ease((p-.76)/.24)):0;
  const brace=block?bless:0,thrust=bash?hit:0,slam=quake?hit:0,pray=heal?bless:0;
  const salute=cast||cut?bless-brace:ease((a-.11)/.31)*(1-ease((a-.64)/.34));
  const ready=cut||cast?0:ease(a/.13)*(1-ease((a-.13)/.12));
  // 玩家重心由脚步和握持共同驱动。坐骑和同伴沿用原姿势。
  const pose=A.pose, charge=pose&&strike?pose.wind:0, land=pose&&strike?pose.strike:0;
  const settle=pose&&strike?pose.recover:0, rest=pose?(1-move)*(1-Math.max(draw,hit,bless)):0;
  // 圣疗先收锤至肩上，再顺着施法方向送出。仅改变握柄与盾臂，不额外生成弹道。
  const offer=pose&&heal?pose.strike-.52*pose.wind+.25*pose.recover:0;
  const sway=pose?pose.breath:Math.sin(t*2.21),ruffle=Math.sin(t*1.61-1);
  const breath=1.44*sway+2.8*ready-2.1*salute+(ride?0:4*brace+7*slam-3*draw)
    +(pose?(pal?-1.3:2.7)+1.3*sway+6*charge+3*settle-3*pray:0);
  const dx=1.5*salute-ready+(ride?0:hit*3+3*thrust-3*draw)
    +(pose?(pal?-1:3)+1.4*sway-4*charge+3*land+1.7*stride:0);
  const highlight=pal?'#f3f0e2':T?'#9eafc1':'#d5e2e3',linen=pal?'#a57a39':east?'#70332f':T?'#493b42':'#465676';
  const P=(d,f,w=0,s=ink)=>A.P(d,f,s,w);
  const L=(d,s=ink,w=1.2)=>A.L(d,s,w);
  const E=(x,y,w,h,f,r=0,s=ink)=>A.E(x,y,w,h,f,r?s:null,r);
  const at=(x,y,rot=0,sx=1,sy=sx)=>{c.save();c.translate(x,y);if(rot)c.rotate(rot);if(sx!==1||sy!==1)c.scale(sx,sy)};
  const pop=()=>c.restore();
  const patina=(x,y,u,v)=>low?bronze:G(x,y,u,v,'#a76639','#f2d388','#c78b43','#895032','#e2b468');
  const alloy=(x,y,u,v,h=T)=>low?(pal?'#c7cac7':h?iron:'#8496a8'):
    pal?G(x,y,u,v,'#fff5d6','#d9d9cb','#7a899a','#afb8c0'):
    h?G(x,y,u,v,'#91acbf','#445b7e','#222c40','#475b74'):G(x,y,u,v,'#dbe7eb','#9daebc','#526176','#78899a');
  function candle(k){
    at(0,0,0,k);
    P('M-5-8L5-8L5 11L-5 11Z','#fff3dc',1.6);
    P('M-4-12Q-11-19 1-30Q0-25 5-22Q10-17 3-12Z','#f8bd56',1.6);
    P('M-1-12Q-5-17 1-21Q4-15 1-12Z','#fff9ce');
    P('M-19-7Q-12 6 0 5Q12 6 19-7Q18 10 4 11L4 17L12 21L-12 21L-4 17L-4 11Q-18 10-19-7Z',gold,1.5);
    pop();
  }
  // 穿戴披风时始终使用披风材质。无披风时保留高阶胸甲的衬里。
  A.part(back?'back':'chest');
  if(!A.specialCape&&(T||back||(!A.gear&&A.look.O.cape&&A.look.local))){
    const flap=ride?.56:back&&cape<5?.7+.09*cape:1.13;
    at(0,-160+breath,.023*ruffle+.04*salute+.18*move+.09*hit-.06*draw,.96+.025*ruffle,flap);
    P('M26 2Q41 38 84 81L68 78Q80 91 76 109C52 96 41 115 22 117L-42 115Q-62 115-62 123Q-78 104-100 106L-91 99Q-119 100-130 86Q-99 84-87 49Q-69 1-24 0Z',pal?G(-86,38,74,108,'#f7de9d','#957347','#413044','#846238','#eeb655'):G(-86,38,74,108,'#cd2f32','#752335','#331934','#671b2d','#c32826'),2.5);
    P('M-22 4Q-75 20-83 65L-62 58L-87 84Q-69 79-58 84Q-86 85-104 96Q-116 93-123 88Q-102 91-84 48Q-64 4-22 4Z',pal?'#fbe1a9':'#e75b42');
    if(!low)P('M-27 12Q-70 68-115 87Q-90 88-51 70Q-68 93-89 99Q-66 103-64 114C-54 101-30 87-27 12Z',pal?'#b78a4a':'#9d2330');
    P('M-23 22Q-40 70-59 107L-34 102L-11 64L22 101L53 90L29 20Z',pal?'#463443':'#48132b');
    if(!low)P('M-54 100L-63 112Q-75 96-93 99Q-70 100-63 104Z',pal?'#dba456':'#d94a38');
    if(!low)L('M-121 89Q-108 97-94 95L-100 102L-89 101Q-69 103-62 116M50 101Q64 96 73 104L68 91',pal?'#fff1b8':'#de8548',2.5);
    pop();
  }
  // 落地脚支撑身体，另一条腿先抬膝再收足。骑行时膝在鞍前，仅画近腿。
  A.part('legs');
  at(0,0,0,1.06,.875);
  // 青岚泽在构建时接入原有腿部与腕部关节，陆上玩家单独驱动。
  if(!move&&!ride){
    if(!pose){
      P('M-27-113L30-112L44-71L41-46L19-46L12-76L5-81L-18-50L-45-54L-40-80Z',greave?'#3e3636':'#514237',2.3);
      if(!low)P('M-36-72L-28-81L-22-79L-32-68L-20-73L-24-63L-35-59ZM9-91L32-84L40-69L27-76L34-68L21-69Z','#30292b');
    }
  }
  for(let side=ride?-1:1;side>=-1;side-=2){
    let x=side===1?31:-34,y=side===1?-4:0,theta=0;
    let kneeX,kneeY,hip=ride?-11:side*15,hipY=-107;
    let shoePose,kneePose;
    const swing=side*stride,lift=Math.max(0,side*(pose?pose.swing:Math.cos(phase)*move));
    if(pose){
      // 支撑脚从前掌过渡到蹬地，摆动脚先屈膝再送出。按真实靴底宽度抵消转角。
      const lead=side>0, width=(pal?30:37)-(pose.female?2:0), drive=(bash?19:pal?10:15)*(1-move);
      const advance=lead?drive*hit:0, roll=lead?-.08:.13;
      const footX=side*(width*(1-move)+move*6)+(pal?42:47)*swing+advance;
      const pitch=roll*(1-move)-.29*swing+.62*lift+(lead?.10*charge:.19*land)+.09*brace;
      const toe=Math.sin(pitch)*(pitch>0?25:-9);
      const footY=(lead?-3:0)-toe-(pal?21:25)*lift-(lead?6*charge*(1-move):0);
      const foot=pose.foot(1.06*footX,.875*footY);
      x=foot[0]/1.06;y=foot[1]/.875;
      theta=pitch-pose.lean*1.06*A.sx/(.875*A.sy);
      kneeX=x+Math.sin(theta)*60;kneeY=y-Math.cos(theta)*60;
      hip+=dx/1.06;hipY+=breath/.875;
      if(A.gait){
        const sh=heroFoot(A,side);
        const neutral=pose.foot(1.06*(side*width+advance),.875*((lead?-3:0)-Math.sin(roll)*(lead?-9:25)));
        sh.x=sh.x*move+neutral[0]/1.06*(1-move);
        sh.y=sh.y*move+neutral[1]/.875*(1-move);
        sh.angle=sh.angle*move+(roll-pose.lean)*(1-move);
        hip+=(sh.x*.14-side*9)*move;
        shoePose=sh;
        kneePose=plateKnee(A,side,hip,hipY,sh);
        kneeX=kneePose.kneeX;kneeY=kneePose.kneeY
      }
    }else if(ride||move){
      const kx=ride?24:side*(31-20*move)+swing*19+14*lift;
      const ky=ride?-96:-62-16*lift+move*2;
      theta=ride?.38-.03*ruffle:-swing*.46+lift*.62;
      x=kx-Math.sin(theta)*60;y=ky+Math.cos(theta)*60;
      kneeX=kx;kneeY=ky;
    }
    if(kneeX!==undefined){
      const angle=Math.atan2(hip-kneeX,kneeY-hipY);
      A.part('legs');
      at(hip,hipY,angle,1,Math.hypot(hip-kneeX,kneeY-hipY)/45);
      P('M-17-2L17-2L13 48L-14 48Z',greave?'#403945':'#584339',2.3);
      P('M-15 6L-7 14L4 37L-7 29L-2 40L-13 38Z','#342c31');
      pop();
    }
    // 两次裁切复用护胫与鞋的原画，非徒步仍只绘制一次。
    for(let layer=0;layer<(shoePose?2:1);layer++){
      if(shoePose)placeGreave(c,shoePose,kneePose,layer===1);
      else if(pose)at(x,y,theta);
      else at(x,y,theta,side===1||ride||move>.32?1:-1,1);
      A.part('feet');
      P('M-12-58Q-13-41-8-32L-11-21L-11-5L-10-2L26-2Q31-5 26-11Q23-14 13-16L8-22Q8-27 11-31L15-56Z',boot?'#483a36':'#694d3b',2.1);
      if(!low)P('M-11-45L-7-31L-9-22L-8-10L-3-8L0-17L-3-23L4-26L-3-31L3-42Z','#362e2c');
      P('M-11-9L-1-8L5-6L28-7L27-2L-2-2L-3-4L-4-2L-11-2Z','#312a2c',1.5);
      if(!low)P('M2-14L10-19Q14-15 20-14L12-13L9-10Z','#967356');
      if(!low)L('M-7-19L3-22L9-20M-9-13L-1-15','#35282a',1.2);
      if(boot){
        P('M-16-55L14-59L10-24L4-16L-9-22Z',iron,1.9);
        P('M-13-54L8-53L4-20L-8-24Z',side===1?pal?'#8f938f':'#28344c':pal?'#b8b7a4':'#556883');
        if(!low)P('M-12-51L-1-49L-5-24L-9-26Z',side===1?pal?'#a3a69b':'#414d61':pal?'#e4e0cf':'#8397ab');
        P('M-16-65L-4-72L13-68L18-54L9-47L-8-49L-17-56Z',dark,2);
        P('M-14-63L-3-69L12-66L13-60L4-55L-12-58Z',side===1?pal?'#978a75':'#4c6383':pal?'#f2e3c6':'#62799c');
        if(!low)L('M-12-63L-3-69L7-67M-12-48L-9-30',highlight,1.3);
        L('M-8-51L8-50L15-55M-7-25L2-21L7-25',bronze,2.4);
        P('M2-12L8-18L20-15Q29-12 28-8L12-7Z',iron,1.6);
        if(!low)L('M10-16L14-11L24-10','#b9c7c7');
      }else{
        P('M-15-54L14-58L10-26L-3-21L-11-25Z',alloy(-14,-46,9,-30,boot),2);
        P('M-15-65L-1-69L15-65L15-52L1-47L-16-51Z',alloy(-9,-68,-5,-46,boot),2.4);
        if(!low)L('M-12-63L-1-66L11-62',highlight,1.8);
        P('M-12-36L11-39L10-32L-11-30Z','#764d36',1.4);
        if(!low)E(3,-34,1.9,1.9,'#d8a35e',1);
        P('M8-10L11-16L22-14L27-9L25-7Z',alloy(19,-16,22,-7,boot),1.5);
      }
      if(feet===1)P('M-13-50L14-53L16-45L-11-41Z','#bc9b6d',1.6);
      else if(feet===2)P('M-19-59L-1-68L17-60L2-42L-13-48Z',highlight,2);
      else if(feet===3)P('M-16-57L-9-69H10L17-55L9-45H-10ZM-8-39L9-41V-35L-7-33Z',bronze,1.6);
      else if(feet===4)P('M-14-56L-6-71L0-80L11-65L15-56L2-49L-1-22L-5-50Z',gold,1.8);
      else if(pal&&boot)P('M-7-45L5-39L0-25L-4-34Z',gold,1);
      if(ride)stirrup(A,8,-1);
      pop();
    }
  }
  pop();
  at(dx,breath);
  A.part('legs');
  at(0,0,0,1.03,.882);
  // 麻衣从腰甲下摆露出，板甲贴合肋部。
  P('M-28-128Q-32-97-45-79L-23-75L-7-79L8-73L24-77L44-83Q34-103 28-127Z',linen,2.1);
  if(!low)P('M-23-108L-25-78L-16-82L-13-100L-8-86L2-92L18-77L42-84L33-101L32-94L23-106Z',greave?pal?'#584131':'#363237':pal?'#765433':'#324260');
  at(7,-110,.07*stride+.14*move+(pose?.07*pose.swing+.12*land-.06*settle:0),1,ride?.57:1);
  c.translate(-7,110);
  P('M-4-114Q-3-89-9-68L7-63L18-68L21-93L17-112Z',greave?pal?'#916437':'#a73137':pal?'#c39349':'#304b73',1.55);
  if(!low)P('M-1-111L7-102L3-84L1-95L-5-74L-1-91Z',greave?pal?'#f7cb72':'#d04b41':pal?'#fbd88f':'#4c73a2');
  P('M10-110L20-92L16-70L11-68L13-77Z',greave?pal?'#614435':'#652036':pal?'#765134':'#1e304a');
  if(pal){
    if(!low)L('M-3-71L7-67L14-70','#f4d389',2.3);
    if(greave)P('M8-101L12-84L7-73L3-84Z','#fff2c4');
  }
  pop();
  if(legs===1)P('M-34-106L-21-103L-23-75L-40-78ZM27-104L35-108L42-85L31-80Z','#875843',1.8);
  if(greave){
    for(let i=-1;i<=1;i+=2){
      at(i===1?8:6,0,0,i===1?.83:-1,1);
      P(legs===2?'M9-113L32-114L41-91L17-87Z':legs===3?'M8-113H38L47-76H13Z':legs===4?'M8-113H36L50-86L32-68L13-81Z':'M8-113L36-115L45-86L31-79L12-86Z',iron,2.1);
      if(legs===2)L('M13-99L37-102',dark,4);
      else if(legs===3)P('M11-106H40L42-100H12ZM13-86H44L46-79H14Z',bronze,1.4);
      else if(legs===4)P('M12-99L31-87L44-98L32-73Z',gold,1.6);
      else P('M10-109L28-102L43-106L40-113L12-115ZM13-93L34-87L43-92L39-97L31-92L11-99Z',dark);
      if(!low&&legs>=5)L('M10-101L31-94L43-99M12-88L31-82L40-87','#8799b0');
      pop();
    }
  }
  A.part('chest');
  P('M-24-182Q-34-172-38-155L-31-130L-29-114L30-115L38-147Q38-176 23-183Z',T?dark:'#625b4d',2.1);
  P('M-31-152L34-149L31-130L8-121L-31-129Z',T?iron:'#8193a0',1.6);
  L('M-28-130L8-124L29-130',highlight,1);
  // 凸起的胸甲，用斜切反光表现磨钝的铁。
  P('M-26-182L-8-182L9-174L24-182L34-168L35-143L27-137L9-132L-26-139L-34-158Z',pal?G(-24,-173,0,-130,'#fff7da','#bcc6ce','#89939e'):east?G(-20,-174,0,-133,'#b47649','#682f34'):T?G(-21,-178,-5,-138,'#788fb0','#3d5574'):G(-23,-173,-10,-140,'#ced7d6','#768595'),2.15);
  P('M10-135L15-158L12-174L23-179L33-165L33-144L22-137Z',T?pal?'#69717b':'#303c57':pal?'#888d92':'#596475');
  P('M-27-159L-14-166L11-157L-4-159L2-156L-13-157Z',T?pal?'#fffbe9':'#839cb7':'#e6edf0');
  P('M-29-147L9-138L32-149L31-142L9-133L-27-140Z',T?pal?'#73604b':'#263344':pal?'#626267':'#465262');
  L('M-25-142L9-136L24-142M12-144L14-154',highlight,1.4);
  if(!low)L('M-5-151L-1-154M-1-149L5-154',T?pal?'#b8a681':'#343c46':'#646668',.9);
  // 绿装外加皮革护襟，蓝装为叠领。狱门守取门栓，照幽取提灯，二阶改用断柱和振羽。
  if(chest===1){
    P('M-29-175L6-153L29-175L31-164L7-143L-31-164Z','#946844',2);
    E(7,-151,4,4,gold,1.5);
  }else if(chest===2){
    P('M-29-173L7-164L30-174L27-153L9-140L-24-153Z',dark,2);
    L('M-24-166L8-154L27-165M-21-158L8-147L23-157',highlight,3);
  }else if(chest===3){
    P(pal?'M-8-164L7-172L23-164L18-145L7-137L-4-145Z':'M-14-164H26L24-139L-12-144Z',dark,2);
    P(pal?'M0-162H15L12-147L7-143L2-147Z':'M-7-166H-1V-143H-7ZM13-166H19V-141H13ZM-17-158H28V-151H-17Z',gold,1.4);
  }else if(chest===4){
    P(pal?'M-33-172L6-160L34-173L29-161L15-158L26-155L9-141L-14-154L0-156L-24-161Z':'M-15-168H28L25-160H16L15-154L0-149L12-150L16-139L1-137L-2-159L-13-160Z',gold,2);
    if(pal)E(8,-155,7,7,'#ba5832',1.7);
  }else if(east){
    P('M-26-173L9-166L28-173L27-164L11-159L-25-165Z',dark,1.8);
    L('M-28-155L9-149L33-156M-24-146L10-140L30-147',gold,1.75);
    if(!low)L('M-21-161L-20-145M-8-158L-7-143M6-157L6-139M19-159L19-144',ink,1.3);
  }else if(pal){
    P('M-21-174L7-167L29-176L19-163L10-159L7-144L4-159L-8-164Z',patina(-15,-171,17,-151),1.3);
    if(T)P('M7-171L14-163L7-153L0-163Z','#8ed6df',1.35);
  }else if(!T){
    P('M24-183L30-176L-27-123L-32-133Z','#634532',1.5);
    if(!low)L('M23-180L-27-133','#ac8762',1.4);
    P('M-1-160L9-151L2-144L-8-153Z',null,2,'#c0a06a');
  } else {
    P('M-19-174L9-165L27-175L23-166L10-154L-3-162Z',patina(-10,-172,18,-154),1.4);
    P('M8-171L15-163L8-153L1-163Z','#86212c',1.25);
    P('M8-170L13-163L8-161L3-163Z','#de4d33');
    P('M8-170L8-161L3-163Z','#ffb17a');
  }
  P('M-29-126L10-119L30-125L30-113L10-108L-32-113Z',T?'#46332c':'#654634',2.2);
  if(!low)L('M-27-123L9-117L28-122','#91684b',1.2);
  P('M-1-122L14-121L15-109L-2-109Z','#c49352',1.35);
  P('M2-119L11-118L11-112L1-112Z','#392d2a',1.0);
  if(!low)L('M8-115L15-115','#d1ac7e',1.8);
  if(!low)P('M-10-126L-6-125L-7-110L-11-111ZM20-121L24-122L24-111L20-110Z','#835c3c',1);
  // 夹在斗篷和领巾间的颈部。
  A.part('');
  P('M-13-210L12-210L13-189L21-183L11-173L-20-181L-11-194Z',skin,2);
  P('M-11-201L12-197L12-188L-8-184Z','#855039');
  A.part('chest');
  P('M-32-182L-22-193Q0-187 18-193L30-182L21-174L10-168L-3-171Q-20-178-32-182Z',T?pal?'#936a42':'#ac3938':pal?'#bc8949':'#274e7c',2);
  if(!low)P('M-21-190L4-184L19-187L-2-181Z',T?pal?'#eab966':'#d86347':pal?'#f3cb7b':'#7197bc');
  if(!low)P('M-20-180L7-178L24-182L10-170Z',T?pal?'#58402e':'#6c2331':pal?'#785536':'#19334f');
  if(!low)L('M-11-178L7-175L19-179',T?pal?'#bc9260':'#d7664a':pal?'#f0c683':'#446e93');
  // 上臂与护腕。致意时肘部略向身体收拢。
  const lift=salute+draw*(bash?.15:heavy||quake||judge?1.33:.93);
  const extend=hit-thrust;
  const clear=ride?(A.saddle?.clearance||.4):0;
  // 马上出招越过颈线。仍在原来的出手帧伸肘，避免锤面挡住坐骑的眼睛。
  const reach=ride?(17+23*clear)*extend+38*slam:0;
  const elbowX=47+3*lift+18*extend-5*stride-6*thrust,elbowY=-130-8*lift-15*extend+27*slam-8*brace-reach*.36;
  let armX=elbowX,armY=elbowY;
  let handX=two?42+21*extend-4*stride+15*draw:65+9*lift+31*extend-8*stride-12*thrust-8*pray,
    handY=two?-132-28*draw-7*extend+24*slam+3*stride-reach:-111-47*lift+4*ready-28*extend+5*stride+49*slam-20*brace-11*pray-reach;
  if(pose){
    // 重剑下切，锤端高举蓄势。持长柄时主手带动整柄，副手握距固定。
    const pump=A.gait?6:pal?6:9, weight=two?.60:1;
    handX+=weight*((pal?2:4)*rest+1.6*sway+3*charge+3*land-7*settle-pump*stride+12*offer);
    handY+=weight*((pal?-7:1)*rest-2*sway-(pal?9:4)*charge-5*land+13*settle
      -(A.gait?4+4*A.gait.run:pal?8:12)*move-(A.gait?2.4:6)*pose.swing-8*pray+19*offer);
    // 震地时躯干已有下压。单手剑锤从腕部扣回多出的下探量，长柄双刃保留握距。
    if(slam&&!two&&!dual&&!wand&&!bare)handY-=(rich&&!hammer?16:31)*slam;
    // 由肩与腕反求肘位，让护腕始终止于拳套，伸直时逐步收小肘弯。
    const vx=handX-36,vy=handY+167,d=Math.max(1,Math.hypot(vx,vy));
    const arc=Math.min(23,Math.sqrt(Math.max(0,36*36-d*d*.25))*.84)/d;
    armX=36+vx*.5-vy*arc;armY=-167+vy*.5+vx*arc;
  }
  const wx=handX*1.03,wy=handY*.882;
  // 长柄的两处握点随同一根柄旋转。主手先发力，副手拖后；双刃则反向交错。
  const angle=two?.88-.35*draw+.94*extend+.26*slam-.13*brace-.05*stride-(ride?.26:0)
    :wand?.28-.17*bless+.72*extend-.09*stride
    :dual?.55-.49*draw+1.63*extend-.13*stride
    :(rich?.49:.51)+.014*Math.sin(t*2.1+.23)+.035*ready-.442*salute
    -(bash?.17:hammer?.39:heavy||quake?.64:.52)*draw+(judge?.64:quake?(rich&&!hammer?1.49:1.73):heavy?1.52:1.34)*extend
    -.22*thrust-.27*brace+.11*pray-.12*stride
    -(ride?(.08+.28*clear)*(1-draw)*(1-extend)+(.53+.53*clear)*extend:0);
  // 在命中帧后让腕部带着刃尖继续走完一小段弧线，再回到防守位。
  const swingAngle=angle+(pose?(pal?-.215:-.11)*rest+.037*sway+(A.gait?.048+.044*A.gait.run:.15)*move-(A.gait?.022:.09)*stride
    +(quake||bash||judge?0:(pal?-.22:-.32)*land+.51*settle)-.045*charge-.025*pray+.33*offer:0);
  const shieldX=two?wx-49*Math.sin(swingAngle):dual?-57+14*stride-6*draw+51*hit:-58+2*salute+15*bless+12*stride-6*draw+7*hit+75*thrust+43*brace-10*pray;
  const shieldY=two?wy+49*Math.cos(swingAngle):dual?-98-12*draw-23*hit-6*stride:-94+.8*ruffle-13*salute-18*bless-10*draw+4*hit-4*stride-24*thrust-6*brace+19*pray;
  let offX=shieldX,offY=shieldY;
  if(pose&&!two){
    offX+=(dual?7:pal?3:6)*stride+3*sway-4*charge+(bash?14:-8)*land+3*settle-12*offer;
    offY+=-3*sway-(pal?5:10)*rest-(A.gait?6+4*A.gait.run:pal?8:13)*move+(A.gait?2:4)*pose.swing+3*settle-(bash?5:0)*land+6*offer;
  }
  function limb(ux,uy,vx,vy,fore){
    if(A.work)return;
    const x=vx-ux,y=vy-uy;
    at(ux,uy,Math.atan2(-x,y),1,Math.hypot(x,y)/35);
    A.part(fore?'hands':'chest');
    if(fore){
      P('M-11-4L9-6L11 4L7 31L-8 31L-13 12Z',glove?iron:'#754d38',2.2);
      if(!low)P('M-10 10L-4 5L0 28L-6 27Z',glove?'#859db8':'#967154');
      P('M-12 6L-8 0L11-1L11 4L-8 6L-12 12ZM-9 24L7 24L8 29L-8 31Z',glove?'#2e3b59':'#493329',1.3);
      if(!low)L('M-7 5L8 3M-6 26L5 26',glove?'#c59a64':'#ad8160',1.1);
      if(hands===1)P('M-13 4L11 16L10 22L-12 11Z','#ba8853',1.3);
      else if(hands===2)P('M-15 4L12 6L10 13L-14 11Z',highlight,1.5);
      else if(hands===3)P('M-16-3L12-4L13 7L-14 9ZM-13 12L11 10L11 15L-11 17Z',bronze,1.8);
      else if(hands===4)P('M-21-12L-3 3L14-9L11 9L0 25L-12 12Z',gold,1.9);
    }else{
      P('M-13-6Q3-14 12-7L13 17L10 26L13 29L10 40L-7 41L-12 29Z',linen,2.3);
      if(!low)P('M-10 0L7 8L10 26L-2 30L8 31L10 36L-7 35Z',T?'#353039':'#283956');
      if(T){
        P('M-12 3L12 2L13 27L1 23L-10 27Z',iron,1.5);
        P('M0 3L11 7L12 24L6 21Z',dark);
        if(!low)L('M-10 18L0 16L12 19',ink,1.4);
      }
    }
    pop();
  }
  limb(36,-167,armX,armY,false);
  limb(armX,armY,handX,handY,true);
  const bendX=two?-28+17*extend:-48+7*bless+6*stride+40*thrust+16*brace,bendY=two?-119-11*draw-19*extend:-134-7*draw;
  limb(-34,-165,bendX,bendY,false);
  if(bare||thrust||brace||two||dual||wand)limb(bendX,bendY,offX/1.03,offY/.882,true);
  A.part('shoulder');
  // 有重量感的肩头轮廓，左右受光不同。
  for(let i=1;i>=-1;i-=2){
    at(i===1?36:-36,-174+(pose?i*(2*stride-4*charge+3*settle):0),i===1?-.09-.15*lift+.11*extend:-.12+.24*(brace+thrust),i===1?.90:-1.05,1.06);
    P('M-14-2L15 0L20 21L6 18L-8 23Z',pad?dark:'#526177',2.3);
    if(!low)L('M-6 19L4 15L17 17',highlight,1.3);
    if(shoulders===1){
      P('M-17-6Q1-21 13-8L22 9L-7 13Z',alloy(-10,-10,5,12,false),2.3);
      P('M-4-12L5-12L14 11L5 12Z','#85593a',1.6);
    }else if(shoulders===2){
      P('M-16-8Q3-22 18-8L24 8L7 15L-10 13Z',alloy(-7,-16,3,14),2.4);
      P('M-13-5Q0-12 20-4L22 4L-10 5Z',highlight,1.6);
    }else if(shoulders===3){
      P(pal?'M-18-6L2-21L17-10L24 12L7 19L-9 13Z':'M-16-10L-7-17L20-15L27 12L-9 14Z',alloy(-7,-18,7,12),2.5);
      P(pal?'M-8-3L3-13L15-4L13 7L5 12L-5 7Z':'M-7-12L-2-12L2 12H-3ZM10-12H16L21 12H15ZM-12-5H24L25 1H-10Z',gold,1.6);
      if(pal)P('M0-3L4-8L10-3L6 6Z',dark,1.3);
    }else if(shoulders===4){
      P(pal?'M-17-4L10-14L32-27L24-11L34-14L25-2L31-2L16 14L-7 12Z':'M-16-7L-5-21L5-15L16-24L30 8L11 16L-7 12Z',alloy(-12,-14,8,15),2.4);
      P(pal?'M-8 4L23-15L14-3L23-5L6 10Z':'M-7-9L16-16L20-10L12-7L17 10L8 12L2-5L-5-3Z',gold,1.7);
    }else if(east){
      P('M-17-9Q-9-16 4-11L19-13L16-7L10-3L-11 0Z',patina(-8,-14,12,-2),2.1);
      P('M-12-1L11-5L19 14L-8 17Z',alloy(-10,-8,11,19,pad),2.3);
      if(!low)L('M-10 6L13 2M-9 13L15 10',gold,2);
      if(pad)L('M-2 0L1 13M7-1L10 12','#dd8853',1.7);
    }else if(pal){
      P('M-16-1Q-7-17 6-13Q15-11 21 6L14 14L0 15L-9 12Z',alloy(-12,-14,8,15,pad),2.3);
      P('M-11 5Q3 9 20 1L21 8Q4 17-9 12Z',patina(-8,0,12,14),1.6);
      if(pad)P('M-5 5L-4-7L16-21L12-11L21-15L14-5L19-7L10 3Z',patina(-6,-16,15,1),1.7);
      else E(4,-3,3.1,3.1,gold,1.6);
    }else if(pad){
      P('M-14 2L-3-12L17-20L14-10L27-12L19 5Z',patina(2,-20,18,0),2.2);
      P('M7-6L14-16L12-7L23-9L16 0Z',dark);
      P('M-17-6Q-11-20 8-12Q21-6 24 10L8 15L-8 14Z',patina(-12,-12,17,12),2.5);
      P('M-14-6Q-8-16 8-9Q17-4 20 7L7 10L-5 10Z',alloy(-7,-14,3,9,pad),1.6);
      L('M-10-7Q-4-12 7-7','#b1c7d4',1.8);
      E(5,2,2.6,2.6,'#c1935b',1.2);
    }else{
      P('M-22-9Q-6-22 10-13Q18-9 23 8L14 14L-4 13L-16 7Z',alloy(-12,-19,7,16,pad),2.45);
      P('M-17-7Q-5-19 9-11L14-5L-11-4Z','#d8e2e1');
      if(!low)L('M-13 4Q4 3 20 7','#4d5264',2.4);
      if(!low)L('M-10 7Q4 6 18 10','#c2d4d9',1.8);
      E(6,-1,2.8,2.8,'#d08b41',1.8);
    }
    pop();
  }
  pop();
  pop();
  A.part('');
  head(4+dx,-204+.35*sway+breath,-.024+.012*ruffle-.05*salute+.03*hit+.12*pray+.08*slam-.04*draw+(pose?-.036*sway-.035*pose.swing-.05*charge+.04*settle-.08*offer:0));
  if(A.work)return;
  at(dx,breath);
  A.part('weapon');
  const special=!bare&&A.specialWeapon(wx,wy,swingAngle,1);
  at(wx,wy,swingAngle);
  if(!bare&&!special){
    // 套装与传说由专属原画接管，普通武器改变刃幅和锤头。
    if(weapon===1)c.scale(1.15,1.06);
    else if(weapon===2)c.scale(.88,.88);
    else if(weapon===3)c.scale(1.13,.95);
    // 低持铁剑。窄亮边和磨痕用来区分两个刃面。
    P('M-3-18L4-18L4 22L-4 22Z','#4e362b',1.8);
    P('M-6 16L6 16L7 23L1 27L-6 23Z',rich?'#95704f':'#747470',1.9);
    if(!low)L('M-4 18L2 18L1 23',highlight);

    if(hammer){
      // 黎明之锤。东土以瓜棱收口，西陆为切角重槌。
      P('M-4-11L-5-79L5-79L4-11Z',metal?.c2||'#5d3930',2.2);
      P('M-2-17L-3-76L-1-75L1-18Z',gold);
      if(!low)P('M-6-28L6-28L6-21L-6-21ZM-7-73H7V-64H-7Z',patina(-5,-62,7,-41),1.7);
      at(0,rich?-88:-76,0,rich?1:.84);
      const face=patina(-26,-18,20,22);
      if(east){
        P('M-5-27Q-30-24-27-3Q-29 18-5 23L-3 29H5L7 22Q29 19 26-3Q28-22 5-27L1-35Z',face,2.7);
        P('M-17-19Q-11-25-6-24Q-16 3-4 21Q-17 20-19 3ZM1-24Q17-12 5 20Q17 17 19-2Q20-21 1-24Z',alloy(-8,-18,10,16,rich),1.7);
        if(!low)L('M-21-11Q-27 1-21 8M-7-25L-1-29','#fff5c9',1.8);
        P('M-7-24L-4-30L4-30L8-24ZM-9 20L9 20L7 26L-7 26Z',bronze,1.7);
      }else{
        P('M-34-16L-28-21L-13-17L-6-21L-6-28L6-28L7-21L14-17L28-21L34-16L34 16L28 21L14 17L5 20L-5 20L-14 17L-28 21L-34 16Z',face,2.8);
        P('M-30-14L-26-16L-12-13L-12 13L-26 16L-30 14ZM30-14L26-16L12-13L12 13L26 16L30 14Z',G(-10,-16,-6,15,'#fffbdb','#cbd5d9','#6c7680','#ece4bc'),1.8);
        P('M-12-17L0-24L12-17L12 14L0 23L-12 14Z',face,1.9);
        if(!low)L('M-28-13L-27 12M-9-15L-3-19','#fffbda',1.8);
        if(!low)L('M24-13V14M-17-11V11','#555367',1.5);
      }
      if(rich){
        P('M0-16L9 0L0 15L-9 0Z','#3f5263',1.6);
        P('M0-12L5-1L0 10L-5-1Z',metal?.c4||'#95d9dc');
        P('M0-12L0-1L-5-1Z','#f3ffff');
      }else E(0,0,6,6,iron,1.7);
      pop();
    }else if(east){
      // 将刀身的反曲和刀镡保留在剪影里。
      at(0,-14,0,rich?1:.86);
      P('M-8-2Q-6-72-24-110L-4-98Q11-66 9-2Z',G(-4,-98,11,-20,'#f6eed0','#96b5c1','#edf5fc','#778d9e'),2.6);
      P('M-5-3Q-3-65-19-104Q4-81 1-3Z',metal?.c2||'#41576c');
      if(!low)L('M-18-103Q-13-94-10-83M-7-61L-5-39','#fff9d8',1.7);
      P('M-21 2L-23-8L-16-6L0-11L16-6L23-8L21 2L0-1Z',patina(-17,-10,19,3),2.4);
      if(rich)P('M-6-6L0-31L6-6L0 3Z',gold,1.6);
      pop();
    }else if(rich){
      P('M-10-18L-14-41L-9-96L0-136L11-99L14-41L10-18Z',G(-13,-65,13,-65,'#fff9df','#9bb4c9','#f6e4ba'),2.8);
      P('M-7-21L-10-42L-6-93L0-128L8-97L11-41L8-20Z',G(-6,-118,4,-29,'#859fb3','#506889','#a7becd','#485874'),1.3);
      P('M0-128L8-97L11-41L8-20L0-28Z','#293951');
      if(!low)P('M-4-28L0-87L5-29L0-22Z','#25314a');
      if(!low)L('M0-71V-34','#97643f',1.2);
      L('M-8-90L-1-129M-10-75L-13-44','#fff9ea',1.5);
      P('M-27-33L-12-25L0-27L12-25L27-33L23-21L15-16L4-16L0-12L-4-16L-15-16L-23-21Z',patina(-9,-32,1,-15),2.5);
      if(!low)P('M-19-26L-6-21L-13-19ZM20-26L8-21L13-19Z','#55423a');
      P('M0-39L8-24L0-12L-8-24Z',patina(-6,-33,4,-19),1.9);
      P('M0-32L4-24L0-17L-4-24Z','#785137');
    }else{
      P('M-9-17L-9-52L-5-56L-9-57L-8-83L1-101L9-81L8-19Z',G(-8,-84,7,-20,'#fdfaf0','#c3d1dd','#fdfaf8','#8196ac'),2.6);
      P('M1-96L7-81L6-21L0-21Z',G(1,-75,4,-34,'#526985','#8295a8','#445978'));
      P('M0-46L2-37L2-18L-2-19L-2-36Z','#4d5767');
      if(!low)L('M-6-78L-7-59','#fff',1.7);
      P('M-20-12L-16-23L0-27L17-22L20-12L0-16Z',G(-19,-24,15,-15,'#924631','#ffcb64','#723b30'),2.6);
      E(0,-21,6,5.5,alloy(-5,-27,5,-15,rich),2);
    }
  }
  A.part('hands');
  function fist(){
    P('M-13-7L-9-12L4-12L13-7L14 3L10 11L-6 12L-14 5Z',glove?'#2d2834':'#80503e',2.8);
    P('M-12-8L-6-15L0-13L10-12L14-5L8 1L-1 1Z',glove?alloy(-13,-14,2,3,glove):'#e8a16c',2.3);
    P('M-12-9L-4-14L0-11L-1-5L7-4L8 1L-3 5L-13 0Z',glove?alloy(-10,-13,0,2,glove):skin,2.1);
    if(!low)L('M6-10L4-5M10-8L8-4',glove?'#a6c4de':'#854535',1.35);
    if(!low)P('M-5 7L10 4L7 10L-4 10Z',glove?'#6773a3':'#c88962');
    if(hands===1||hands===2)P('M-13-8L9-13L13-6L-11-1Z',hands===1?'#804b30':highlight,1.5);
    else if(hands===3||hands===4)P(hands===3?'M-11-10H9L13-3H-11Z':'M-11-7L1-15L11-7L0 0Z',gold,1.4);
  }
  fist();
  pop();
  if(bare||two||dual||wand){
    const offAngle=two?swingAngle:dual?-.59-.54*draw+2.01*hit+.12*stride:-.48+stride*.18;
    if(dual){
      A.part('weapon');
      A.specialWeapon(offX,offY,offAngle,1,true);
      A.part('hands');
    }
    at(offX,offY,offAngle);fist();pop();
    A.part('');pop();return;
  }
  const guard=-.13+.012*sway+.065*salute-.18*draw+.11*bless+.06*stride+.34*thrust+.16*brace+(pose?.05*sway+.08*stride-.09*charge+.12*land-.16*offer:0);
  A.part('weapon');
  if(A.specialWeapon(offX,offY,guard,1,true)){A.part('');pop();return}
  at(offX,offY,guard,weapon===1?.91:weapon===2?.84:rich?.96:1.04,weapon===1?1.09:weapon===2?.88:1.02);
  // 圆盾与方盾分别顺着阵营工艺处理，日落和烛台只在高阶出现。
  if(east){
    E(0,0,44,45,patina(-32,-33,22,38),2.9);
    E(0,0,38,39,G(-29,-23,36,29,hammer?'#96b1b8':'#8c3735',metal?.c2||'#352731'),2);
    E(0,0,33.5,34.5,null,1.4,bronze);
    if(!low)L('M-38-15Q-24-43 1-42M19-37L28-31','#fff1c2',1.5);
    if(!low)for(let k=0;k<8;k++)E(40*Math.sin(k*.7854),41*Math.cos(k*.7854),1.7,1.8,'#e3b264',.9);
    for(let k=0;k<4;k++){
      at(0,0,k*Math.PI/2);
      P('M-1-30Q-22-28-25-6Q-17-7-18-15L-21-13Q-16-24-7-24Q-14-22-11-18Q-3-18-1-30Z',gold);
      pop();
    }
    if(hammer&&rich)candle(.72);
    else{
      E(0,0,16,16,patina(-11,-14,11,13),1.8);
      E(0,0,10,10,rich?'#ae4530':iron,1.6);
      P('M-7-3Q-5-9 4-8L-4-1Z','#efdab4');
    }
  }else if(hammer){
    const form=rich?'M0-54Q18-40 39-39L39 13Q37 32 0 55Q-37 32-39 13L-39-39Q-18-40 0-54Z':
      'M-37-33L-29-40L29-40L37-33L37 30L22 44L-22 44L-37 30Z';
    P(form,rich?patina(-32,-42,31,37):alloy(-13,-40,33,40),2.7);
    at(0,0,0,.89,.90);
    P(form,G(-14,-39,29,28,rich?'#f1efda':'#788ca3',rich?'#a6bbbe':'#2c4761'),1.6);
    pop();
    if(rich){
      P('M0-43L23-28L21 20L0 45L-21 20L-23-28Z',G(0,-38,0,32,metal?.c2||'#405064','#304257'),2,bronze);
      if(!low)L('M-27-24L-26 16L-17 27M27-24L26 16L17 27','#97805d',2);
      candle(1.23);
    }else{
      P('M-8-36L8-36L8-12L33-12L33 2L8 2L8 38L-8 38L-8 2L-33 2L-33-12L-8-12Z','#eceadd',1.7);
      P('M0-23L14-5L0 14L-14-5Z',patina(-9,-14,13,6),2.2);
      P('M0-14L6-5L0 5L-6-5Z','#445a70',1.3);
    }
    if(!low)for(let j=-27;j<=27;j+=54)for(let y=-29;y<=22;y+=51)E(j,y,2.2,2.2,gold,1.2);
    if(!low)L('M-36-23L-36 3M-27-36L-13-38','#fff5db',1.7);
  }else if(rich){
    const form='M-46-39Q-23-40 1-49Q21-40 42-39L38 1Q35 33 2 58Q-32 32-38 4Z';
    P(form,patina(-28,-43,30,36),2.8);
    at(0,0,0,.91,.914);
    P(form,G(-32,-32,32,21,'#5a7296','#20314c'),1.25);
    pop();
    P('M0-44L37-36L32 6Q30 27 2 51Z','#262b3473');
    L('M-43-36Q-22-37 0-46Q19-37 38-36M-42-32L-39-17M-35 4Q-31 24-15 37','#f1d89d',1.6);
    if(!low)L('M35 4Q31 30 3 53','#dcb06a',1.3);
    P('M-25 1A23 23 0 0 1 21 1Z','#cf7439');
    P('M-25 1A23 23 0 0 1 0-22Q-16-16-20 1Z','#f6bd65');
    P('M-32 4L29 4L26 7L-28 7ZM-14 12L11 12L6 14L-10 14ZM-6 18L5 18L1 20Z','#d49e54');
    if(!low)L('M-16-13L-10-18M-6-2L-2-5M12-9L16-12','#644a40',.85);
    if(!low){
      for(let i=0;i<2;i++){
        E(i?30:-34,-30,1.7,1.8,'#c99958',1);
        E(i?27:-28,6,1.7,1.8,'#c99958',1);
      }
      E(1,41,1.7,1.8,'#c99958',1);
    }
    if(!low)L('M-26 23L-17 16M-23 22L-19 19M-28-19L-14-30M14 24L17 21','#808681',.95);
  } else {
    E(0,0,37,40,alloy(-22,-35,19,38,rich),2.8);
    E(.5,0,31,33,G(-21,-31,22,24,'#cf8848','#aa6130','#632e27'),2.3);
    L('M-20-24L-20 23M-5-32L-5 31M12-30L12 29','#472020',2);
    if(!low)L('M-17-24L-17-2M-2-29L-2 8M15-26L15 20','#d99550',1.9);
    for(let k=-1;k<=1;k+=2){
      at(0,0,0,1,k);
      P('M-34-14L-30-23L31-23L35-14Z',alloy(-25,-25,30,-16,rich),2.1);
      if(!low)for(let j=-25;j<=25;j+=50)E(j,-18,2.35,2.35,'#dfac60',1.4);
      pop();
    }
    E(0,0,16.5,17.5,'#412937',2);E(0,0,14,15,alloy(-8,-13,11,10,rich),2);
    P('M-11-3Q-7-14 4-11L-8 2Z','#fff6e1');
    if(!low)L('M-27-23Q-19-37 3-37','#fef5db',2.3);
  }
  A.part('');
  pop();pop();
}
