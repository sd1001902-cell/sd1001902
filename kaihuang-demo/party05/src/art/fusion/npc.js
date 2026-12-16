// 营地路人、山贼、力士、祭徒。直接取这一次的行头，天倾墟的同模人物仍穿自己的阵营色。
function npc(A,T,t,a,head){
  const {P,L,E,G,X,look,skin,low}=A, {O,cls}=look;
  const {c1:cloth,c2:deep,c3:edge,wp}=O, ink='#231b27';
  const robe=O.body==='robe', high=cls==='hpriest', brute=A.race==='brute',
        bow=wp==='bow', staff=wp==='staff', plain=!wp, heavy=wp==='hammer'||wp==='yue';
  const stride=A.riding?0:A.stride, step=A.riding?0:Math.cos(A.phase)*A.move;
  const wind=Math.sin(t*1.91), bob=wind*1.25, flow=Math.sin(t*2.53);
  const pulse=Math.sin(Math.PI*a)**2;
  const cast=A.act==='cast'?pulse:0, aim=bow?pulse:0, cut=A.act==='slash'?pulse:0;
  const fill=(d,f)=>P(d,f,null), draw=(d,f,w=2.4)=>P(d,f,ink,w);
  const light='#ffe8bb46', shadow='#150f216c', glint='#fff3d0';
  const brass=(x,y,u,v)=>G(x,y,u,v,'#e8be78','#a36838','#6d4130','#cd9054');
  const iron=(x,y,u,v)=>G(x,y,u,v,'#d0dee1','#7e8a98','#465062','#7b8da0');
  const leather=(x,y,u,v)=>G(x,y,u,v,'#ad7450','#7c4a36','#4a302d');
  const panel=(x,y,u,v)=>G(x,y,u,v,cloth,deep,cloth,deep);
  const tones=(x,y,u,v)=>G(x,y,u,v,skin,skin,'#925b49');
  // 披风随风抬起外侧，祭司内衬有一道对色。弓手背负短箭袋。
  if(O.cape||high) X(-17,-149+bob,.025*wind+.09*A.move,()=>{
    draw('M-10-8Q-46 20-52 64Q-56 85-84 99L-60 97L-67 108Q-46 118-30 112L-18 120Q6 112 41 119L57 106Q38 59 43-3Z',
      G(-80,112,20,70,O.cape||cloth,deep,ink));
    fill('M-73 96Q-51 81-45 58L-30 15Q-41 78-59 93L-49 90Z',light);
    if(robe)L('M-61 105Q-46 112-26 105L-17 112',edge,2.4);
  });
  if(bow) X(-33,-128,-.49,()=>{
    for(let i=-1;i<=1;i++) X(i*6,-26,.11*i,()=>{
      L('M0 29V-18','#af8151',3);
      draw('M0-32L-4-25V-12L0-9L4-12V-25Z',i?edge:'#c7b791',1.4);
    });
    draw('M-15-9H15L11 56Q-3 61-12 55Z',leather(-12,0,9,0));
    draw('M-17-14H17V-5H-17Z',brass(-16,-9,16,-9),1.8);
  });
  // 远腿先落，靴底独立于上身呼吸。袍下遮住的裤褶不用画。
  for(const s of [1,-1]){
    const foot=(robe?19:28)+(brute?3:0), lift=A.riding?14:Math.max(0,s*step)*13;
    const bootX=s*(foot+19*stride), bootY=-(s>0?4:0)-lift;
    const dx=bootX-s*15, dy=bootY+49;
    X(s*15,-88,-Math.atan2(dx,dy),()=>{
      draw('M-17 0H16L18 29L14 47L-13 50L-15 30L-22 16Z',deep);
      if(!robe&&!low)fill('M-15 9L6 16L-8 18L4 27L-11 23L-4 35L-12 34Z',light);
    },1,Math.hypot(dx,dy)/44);
    X(bootX,bootY,.048*step,()=>{
      draw('M-14-50H12L9-20L15-13Q30-11 27-3Q26-1 10-1L-12-2L-11-17L-14-21L-11-28Z',G(-11,-31,16,-8,'#644637','#3b2b2d','#694736'));
      fill('M-13-34L-8-22L-9-15L0-17L6-14L-3-9L-9-10L-9-6L22-6L26-4L24-2H-10Z',shadow);
      fill('M-7-17L-2-22L4-21L1-18ZM3-11L12-13L20-10L9-9Z',light);
      if(!robe) {
        draw('M-17-52Q-4-46 15-51L13-38L9-35L-16-40Z',brute?iron(-12,-49,15,-31):leather(-13,-41,11,-42),1.9);
        L('M-12-31L8-26M-10-23L9-30',brute?edge:'#bb8958',3);
      }
      if(!low)L('M-10-6H13L25-7',ink,1.6);
    },s,1);
  }
  // 肩、肘、腕三点。每段用局部坐标，走动时不生成新的路径。
  function joint(x,y,u,v,fn,k=1){
    X(x,y,Math.atan2(x-u,v-y),fn,k,Math.hypot(u-x,v-y)/32);
  }
  function arm(s,ex,ey,hx,hy){
    const bare=wp==='yue', front=s<0, size=brute?1.21:1;
    joint(31*s,-143,ex,ey,()=>{
      draw('M-13 0Q-9-14 9-8L15 6L11 16L14 27Q12 40-11 36L-15 22Z',bare?tones(-12,7,10,22):panel(-14,0,14,4));
      fill('M-9 10L-8 4L2 1L-1 6L6 15L-2 12L-5 26L-9 28Z',light);
    },size);
    joint(ex,ey,hx,hy,()=>{
      if(robe){
        draw('M-14-4Q-3-9 11-5L22 31L-16 27L-11 20Z',panel(-7,0,14,26));
        fill('M-8 3L-9 19L-5 15L-7 22L2 23Z',light);
        draw('M-16 20L19 24L23 33L-17 29Z',edge,1.8);
      }else{
        draw('M-13-2Q0-9 14-2L8 29L-9 31Z',plain?cloth:leather(-14,1,12,3));
        draw('M-15-3L14-1L13 6L-14 5Z',plain?deep:brute?iron(-12,-5,14,7):edge,1.8);
        if(!low)L('M-7 9L9 14M-8 19L7 23',light,2.7);
        draw('M-11 21H10L11 29H-11Z',deep,1.8);
      }
    },size);
    if(brute||high||(!robe&&front&&!plain)) X(s*34,-142,-.1*s,()=>{
      draw('M-18-6Q-15-19 5-19L17-15Q27-9 28 5L18 4L21 12L-10 9Z',
        brute?iron(-11,-18,0,12):G(-8,-17,4,13,edge,cloth,deep));
      fill('M-12-6Q-6-18 6-15L10-12L1-12L-1-9Z',brute?glint:light);
      L('M-9 2L11-1L25 3',edge,3);
      if(!low)E(10,-6,2.8,2.8,'#dbaf70',ink,1);
    },s,1);
  }
  function fist(x,y,r){
    X(x,y,r,()=>{
      draw('M-10-5Q-6-12 4-9L10-6Q13 1 9 6L4 10L-5 9L-11 4Z',plain||robe?tones(-4,-8,6,8):leather(-5,-8,3,8),2.2);
      L('M-9-4L-3-5L3-2L2 1H-5M4 6L9 3','#462630',1.5);
      if(!low)L('M-7-6L-4-7L1-5',light,2.6);
    },brute?1.17:1);
  }
  function prop(){
    if(staff){
      draw('M-4-92H4L3 93L0 103L-3 92Z',leather(-4,0,4,0));
      draw('M-6-83L-17-105L-13-116L-6-98L0-91L9-101L15-120L18-105L6-83L5-74H-5Z',brass(-15,-119,15,-83));
      draw('M-6 83H6L0 104Z',edge,2);
      L('M-5-70H5M-5-65H5',edge,2);
      if(high) {
        draw('M-22-122L-17-138L0-146L17-138L22-122L14-132L0-135L-14-132Z',brass(-22,-146,17,-121),2);
        L('M-13-120L0-139L13-120',edge,2);
      }
      draw('M0-132L10-114L0-96L-10-114Z',G(-9,-125,8,-107,'#fbf9f9',edge,deep));
      fill('M0-129L-7-113L0-116Z',glint);
      if(!low)E(0,-114,19+cast*7,21+cast*7,A.R(0,-114,21+cast*7,edge+'88',edge+'00'));
      return;
    }
    if(heavy){
      draw('M-4-98H5L4 36H-5Z',leather(-4,0,5,0));
      draw('M-7-62H7L5-50H-6ZM-7 29H7L6 38H-5Z',brass(-5,0,6,0),2);
      if(wp==='hammer'){
        draw('M-22-99L-13-94H15L24-100L31-96V-69L25-65L16-69H-14L-23-64L-29-68V-96Z',iron(-12,-98,-10,-67));
        draw('M-10-98H10L7-68H-9Z',brass(-9,-74,9,-74),1.8);
        L('M-24-93V-69M25-93V-72',glint,2.7);
        draw('M0-91L6-82L0-73L-6-82Z',deep,1.4);
      }else{
        draw('M-16-98L7-96Q25-93 34-108Q46-83 29-56Q20-74 5-72L-16-74L-10-83Z',iron(2,-102,13,-62));
        fill('M32-103Q37-81 26-66L30-60Q44-84 32-103Z','#eceddb');
        draw('M-7-100H7L6-68L-7-70Z',brass(-7,-90,7,-90),2);
        L('M0-93V-78',light,3.6);
      }
      return;
    }
    if(wp==='dao'){
      draw('M-6-17L-9-77Q-10-92 9-112L7-90L7-17Z',iron(-9,-93,8,-67));
      fill('M8-108L-3-82L-1-18H6L5-89Z','#f8ebcf');
      L('M-4-81L-2-34',shadow,2);
      draw('M-4-17H4V23H-4Z',deep,1.7);
      draw('M-17-25L-6-22H10L16-26L13-14L0-12L-13-15ZM-6 17H6L4 26H-5Z',brass(-7,-26,3,-10),2);
    }
  }
  // 远手与兵器。弓弦的两端固定在弓梢，弦中点跟随近手。
  X(0,bob,0,()=>{
    const right=plain?43-stride*14:bow?69+20*aim:staff?67+4*cast:62+6*cut;
    const wrist=plain?-84:bow?-108-27*aim:staff?-112-17*cast:-96-24*cut+flow*1.8;
    const pullX=bow?35-44*aim:0;
    arm(1,bow?55+8*aim:46-stride*3,bow?-111-25*aim:-111-9*cast-12*cut,right,wrist);
    if(bow) {
      X(right,wrist,0,()=>{
        for(const sign of [1,-1])X(0,0,0,()=>{
          joint(-18,-76,pullX-right,0,()=>L('M0 0V32','#e3c7a2',1.4));
          draw('M-19-80Q10-62 14-31L7-5L5 3H-4L6-29Q7-47-19-73Z',
            G(-7,-70,7,-5,'#b17d4b','#56352a','#9b6036'));
          draw('M-19-82L-5-69L-9-63L-21-75Z M6-39L15-37L15-29L6-31Z',brass(-12,-80,9,-25),1.7);
        },1,sign);
        draw('M-6-16H6V17H-6Z',deep,1.7);
      });
    }else if(wp) {
      const turn=staff ? .11+.18*cast : (heavy ? .235 : .36)+.025*wind+1.02*cut;
      // 横挥时略向景深方向出手，刀尖不会越过人物缓存。
      const depth=cut?Math.sqrt(Math.sin(Math.PI*cut)):0;
      const reach=1-(wp==='yue' ? .27 : .15)*depth;
      X(right,wrist,0,()=>X(0,0,turn,prop,1,staff?1:1-.52*cut),reach,1);
    }
    fist(right,wrist,bow?0:.17);
    // 衣摆、短打、交领与祭袍。左侧布片随迈步掀起。
    if(robe){
      X(0,-95,-.045*stride+.018*flow,()=>{
        draw('M-23-9Q-29 34-60 65L-45 64L-51 72Q-31 67-16 74L1 69L21 74L42 65L53 67Q26 32 24-8Z',
          panel(-42,30,37,44));
        fill('M-21 19L-26 51L-44 61Q-30 46-21 19ZM21 11L22 40L34 58L28 56L38 61L26 61Z',light);
        draw('M-12-8L9-5Q12 40 27 70L8 73L-16 79L-28 73Q-10 38-12-8Z',deep,1.9);
        fill('M-11 29L-16 70L-24 71ZM9 31L21 66L10 56L12 68L3 56Z',light);
        L('M-9 2Q-8 37-22 72L-14 74L3 69L19 70Q9 45 7 21',edge,2.6);
        if(high) {
          draw('M1 7L11 42L2 60L-9 42Z',edge,1.5);
          draw('M1 22L6 42L2 49L-4 42Z',deep,1.2);
          L('M-44 64L-34 62M32 62L43 60',edge,3);
        }
      });
    }else{
      draw('M-27-101L27-104L39-67L13-63L4-76L-4-61L-26-59L-41-69Z',panel(-29,-82,31,-78));
      fill('M-19-84L-30-68L-13-67L-25-64L-36-69ZM12-85L20-72L32-71L17-69Z',light);
      if(!low)L('M-36-73L-26-67L-7-69L4-82L15-68L35-72',edge,1.8);
    }
    draw('M-34-143L-25-161L6-168L29-156L36-135L28-119L27-95L-28-92L-32-117Z',
      G(-28,-154,27,-97,deep,cloth,cloth,deep));
    fill('M-27-137L-15-112L5-108L-12-106L-2-100L-25-102ZM12-117L29-125L22-119L26-115L15-110L21-115Z',shadow);
    fill('M-23-135L-6-124L28-131L14-124L-6-120Z',light);
    if(robe){
      draw('M-32-157L-22-165L29-162L36-149L12-131L3-108L-12-134L-31-140Z',panel(-20,-142,20,-130));
      L('M-29-145L-9-137L3-114L11-134L33-151',edge,3.1);
      if(high)L('M-21-141L-16-127L-4-118L3-107L13-124L18-136',edge,1.9);
      if(!low)L('M-16-148L0-145L12-148M-17-124L-11-114M19-131L13-119',light,2.2);
      draw('M2-148L10-138L2-128L-6-138Z',edge,1.7);
      fill('M2-145V-138L-3-137Z',glint);
    }else if(plain) {
      draw('M-30-154L-15-165L4-146L25-162L31-152L-15-101L-25-111L-5-134Z',edge,1.7);
      L('M-21-153L-4-136M-18-111L19-149',deep,1.65);
    }else{
      draw('M-28-144L-24-161L31-160L37-146L11-133L-11-135Z',edge,2.2);
      fill('M-24-148L-5-145L14-147L32-153L17-144L2-140Z',light);
      draw('M16-146L29-143L24-133L-23-98L-31-105Z',leather(-14,-137,5,-112),1.8);
      draw('M0-131L8-122L-4-112L-12-122Z',brass(-6,-131,2,-113),1.4);
      fill('M0-127L4-122L-4-116L-8-122Z',deep);
      if(brute)L('M-24-139L-10-130M12-116L26-107',edge,6);
    }
    draw('M-30-108Q-5-101 29-108V-94Q-4-89-30-95Z',leather(-24,-111,-24,-90),2);
    draw('M-5-106H13V-92H-5Z',brass(1,-105,1,-91),1.6);
    fill('M-1-102H9V-96H-1Z',deep);
    if(!robe)X(-21,-92,.14,()=>{
      draw('M-13-8H10L11 9L4 13L-12 10Z',leather(-7,-6,5,10),2);
      draw('M-13-8H10V-1L1 5L-12 2Z','#98613f',1.7);
      E(0,1,2,2,'#e4b372',ink,1);
    });
    // 近臂在胸口前。祭司托起灵火，刀手攥拳，拉弦时近肘后移。
    const hand=bow?pullX:staff?-70-9*cast:plain?-44+14*stride:-45-5*cut+stride*8;
    const y=bow?wrist:staff?-122-18*cast:plain?-86:-89-6*cut+wind*2;
    arm(-1,bow?-9-24*aim:staff?-52:-50,bow?-111-10*aim:staff?-99:-112,hand,y);
    if(bow&&aim>.05)X(0,wrist,0,()=>{
      X(pullX,0,0,()=>{
        L('M0 0H120',ink,4.4);
        L('M0 0H120','#f5d6a0',2);
      },(114-pullX)/120,1);
      draw('M124 0L110-5L112 0L110 5Z','#b9c7d2',1.6);
    });
    if(staff){
      X(hand,y,.05*flow,()=>{
        draw('M9-4L16 2L10 11L-1 7L-13 1L-21-9L-18-13L-7-5L0-3L-1-12L3-11Z',tones(-8,-6,6,8),2);
        L('M-12-5L-6 1L-1 2','#874835',1.6);
        X(-8,-22+flow*2,0,()=>{
          if(!low)E(0,0,24,24,A.R(0,0,24,edge,edge+'00'));
          draw('M0 4Q-14 0-7-12L-5-8L2-22L3-12L7-15Q13-1 0 4Z',edge,1.8);
          fill('M0 1Q-6-2 0-10L1-6L3-7Q5-2 0 1Z',glint);
        },.8+.45*cast);
      });
    }else fist(hand,y,bow?1.3:-.22);
  });
  // 领口在下颌后保留一小段脖颈，抬头时也不露出背景。
  X(0,bob,0,()=>{
    draw('M-12-182H14L17-158L4-152L-10-158Z',tones(-12,-179,4,-155),2);
    draw('M-24-166L3-157L21-166L24-156L2-148L-23-157Z',cloth,1.9);
    L('M-20-162L3-154L19-161',edge,2)
  });
  head(3,-202+bob,.016*wind+.046*cut-.03*cast);
}
