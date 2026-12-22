// 在融合画稿坐标下按族群分别设定横向、纵向缩放，独立于战斗碰撞和原始属性。
const builds={
  human:[.204,.205], dwarf:[.225,.168], elf:[.195,.219],
  zhong:[.201,.206], kuafu:[.262,.257], qingqiu:[.181,.186],
  brute:[.256,.232],bandit:[.199,.199],cultist:[.196,.208]
};
// 与职业脸共用坐标。耳、尾和胡须的大小不随防具品级改变。
function foxTails(A,t){
  const {P,L,G,X}=A;
  X(-21,-87+(A.riding?-9:0),-.04*A.stride+.073*Math.sin(t*2),()=>{
    for(const k of [-1,1,0]){
      X(0,0,k*.45,()=>{
        P('M1 -9Q-29 -48 -69 -39Q-110 -30 -123 -57C-118 0 -79 13 -52 6Q-29 -2 -8 15Z',G(-83,-56,-68,12,'#fffcee','#eae2d8','#cac0d5','#706184'),'#322333',3);
        P('M-119 -48Q-107 -30 -70 -36L-85 -24L-67 -22L-87 -16L-77 -10Q-110 -12 -119 -48Z','#fff9dc',null);
        if(!A.low)L('M-80 -28Q-38 -42 -17 -10M-52 -6Q-31 -16 -13 -1','#fff2ed',2);
      },k?.82:1)
    }
  })
}
function heritage(A,T,t,gem){
  const {P,L,E,X,G,race,role}=A,ink='#211927',gold='#dfaa57';
  if(race==='qingqiu'){
    for(const sign of [1,-1])X(sign*34,-37,sign*.15+.035*Math.sin(t*2+sign),()=>{
      P('M-17 0Q-11 -34 19 -56Q27 -27 13 9L6 3L7 13Z',G(6,-53,-3,5,'#564252','#efe4d9','#fff8ed','#c9bcd3'),ink,2.7);
      P('M-6 -3Q2 -24 15 -38Q17 -20 9 -5L6 -10L3 1Z','#bd706e','#753f51',1.4);
      L('M-6 0L-1 -9L-1 -3L5 -5M10 -32L13 -37','#fff4dc',2.1)
    },sign,1);
    L('M-24 18L-14 21L-23 22M38 16L43 14','#b9493e',2);
    if(role!=='rogue')gem(-38,-14,7,'#cb5557');
  }
  if(race==='dwarf'&&role==='priest'){
    // 军需官朵拉的双辫从兜帽两侧垂下。
    for(const sign of [1,-1])X(sign*41,13,sign*.18,()=>{
      P('M-6-8Q-14 1-7 12Q-12 25-5 31L-10 46L4 50L10 43L5 32Q14 23 7 10L9-7Z',G(-11,0,9,0,'#873930','#ed9250','#7b3029'),ink,2);
      L('M-6 9L6 14L-6 20L7 26','#7e362c',2);L('M-6 33H6',gold,5)
    });
  }else if(race==='dwarf'||race==='brute'){
    const rust=race==='dwarf',braid=rust?'#ba5829':'#492d2b',gleam=rust?'#f09547':'#895548';
    P('M-35 7L-21 14L-12 25L1 31L18 35L33 28L42 21L40 43L34 41L26 60L21 54L9 71L-2 58L-7 63L-18 48L-23 54L-36 36Z',G(-13,19,1,64,gleam,braid,'#55212b','#38202c'),ink,2.6);
    L('M-17 34L-10 51M2 42L9 61M25 36L21 48',gleam,2.3);
    if(rust){
      for(const x of [-24,33])X(x,38,x>0?.1:-.19,()=>{
        P('M-8 -12Q0 -17 8 -11L6 13L10 20L4 35L-9 27L-5 15Z',braid,ink,2.1);
        L('M-5 -7L6 0L-4 7L5 11M-2 22L1 28',gleam,2.3);
        P('M-8 10L7 10L7 18L-8 19Z',gold,ink,1.8)
      },x>0?.75:1)
    }
    if(role!=='rogue')P('M13 23Q-1 18 -9 27L-21 28L-14 36Q1 40 14 29Q28 38 39 30L42 24Q34 29 29 23Q21 19 13 23Z',G(0,21,0,36,gleam,braid,'#652c27'),ink,1.9);
  }
  if(race==='kuafu'){
    for(const x of [-5,32])X(x,-4,x>0?-.12:.12,()=>P('M-14 -6L-10 -9L13 -4L12 2L-5 -1Z','#38212a',ink,1.4),x>0?-.86:1,1);
    L('M-23 10L-17 23L-11 20L-8 27M34 18L42 14','#963f31',2.8);
    X(-35,18,.12*Math.sin(2*t),()=>{
      L('M1 -5C-24 4 -6 27 0 17S-18 7 -11 29','#36242c',8);
      L('M1 -5C-24 4 -6 27 0 17S-18 7 -11 29','#5fab89',4);
      P('M-16 27L-10 23L-4 30L-8 38L-14 37Z','#6cb291',ink,2);
      E(-9,30,1.6,1.9,gold)
    });
  }
}
function coiffure(A,T,gem,gold){
  const {role,race,look,east,P,L,G,X,E}=A,ink='#211927';
  const fox=race==='qingqiu',elf=race==='elf',giant=race==='kuafu',dwarf=race==='dwarf',cult=race==='cultist';
  const priest=role==='priest',knight=role==='paladin',hunt=role==='hunter';
  const dark=giant||race==='zhong'||race==='brute'||race==='bandit'||(role==='npc'&&!elf&&!dwarf&&!fox);
  const [shine,light,mid,shade]=fox?['#fff9e8','#f0e6da','#d2bed1','#6b5c7e']:
    dark?['#968189','#584458','#38293b','#181829']:
    dwarf?['#ffc283','#ce702b','#9c4226','#481f27']:
    elf?['#fff9dc','#eedcb5','#cda67b','#7c5260']:
    hunt?['#ffbe6e','#ba6034','#78322a','#3c1e2b']:['#fff0ac','#e4b76a','#b67e44','#66303a'];
  if(race==='zhong'||(east&&role==='mage'&&!fox)){
    X(-13,-60,-.14,()=>{
      P('M-15 12C-41 -18 -3 -34 18 -19Q31 -5 12 12Z',G(2,-23,0,8,light,mid,shade),ink,2.5);
      L('M-19 -10L-9 -16L-6 -13L0 -17L10 -13',shine,1.8);
      P('M-19 1L18 -4L15 9L-19 12Z',gold,ink,2);
      L('M-29 6L31 -6','#f3c671',3.2);gem(-28,6,7,'#60b6ab')
    });
  }
  if(giant){
    P('M-49 -2L-72 -19L-63 -21L-76 -46L-58 -41L-66 -60L-25 -44L-28 -71L-12 -66L-4 -79L11 -57L43 -67L42 -54L64 -56L51 -36L62 -28L35 -12Z',G(-7,-70,0,-15,light,mid,shade),ink,3);
    L('M-65 -42L-50 -37L-53 -48M-2 -69L7 -55',shine,2);
  }
  if(race==='brute'){
    P('M-42 5Q-57 -53 -10 -57Q35 -62 44 -18L40 -10Q20 -23 -4 -18L-20 -3L-19 -10L-30 12Z',G(-6,-56,0,-5,'#e5aa70','#ba805f','#714032'),ink,2.6);
  }else{
    P('M-34 19Q-51 0 -51 -22Q-45 -55 -22 -54Q7 -70 34 -48L38 -52Q54 -34 44 -4L35 -21L34 -12L22 -27Q11 -9 -1 -6L6 -23L-18 -5L-16 -16Q-31 -6 -26 19L-32 12L-29 28Z',G(-29,-56,3,9,light,mid,shade),ink,2.8);
    P('M-42 -22Q-37 -41 -18 -46L-24 -39L-4 -45L-9 -37L12 -40L5 -33L-18 -31L-14 -35L-33 -26L-27 -33Z',light,null);
    L('M-38 -32Q-33 -40 -20 -43M-12 -46L-1 -50L-3 -46L6 -48M-25 -10Q-20 -21 -12 -25',shine,1.7)
  }
  A.part('head');
  if(A.form.head){A.part('');return}
  const gemTone=A.item('head')?.tone||(east?'#55c7ad':knight?'#68b8eb':T?'#55c9a6':'#70aacc');
  if(cult||priest){
    const hi=look.cls==='hpriest',outer=cult?'#291f39':T?'#20505d':'#394567',cloth=cult?'#654472':'#fff3d6';
    P('M-37 32L-54 50L-51 19L-62 31Q-56 3 -61 -25Q-52 -61 -20 -62L8 -70Q43 -58 51 -38L54 11L45 -9L26 -32Q-10 -33 -32 -13L-30 1L-39 0Z',G(-46,-58,-13,27,cloth,cult?'#442d58':'#e8d4b5',outer),ink,2.9);
    P('M-40 12L-45 -18Q-29 -44 23 -45L45 -30L48 -15L24 -30Q-12 -29 -34 -10Z',outer,ink,2);
    L('M-41 -1L-41 -17Q-24 -41 21 -42L42 -28',gold,3);
    if(T||hi||east)P('M-22 -35L-41 -64L-17 -53L-14 -72L3 -50L24 -70L22 -38L7 -24Z',gold,ink,2.1);
    gem(8,-38,hi||T?15:11,cult?look.O.c3:gemTone);
    if(priest&&east&&!fox)for(const sign of [-1,1])X(sign*33,-33,sign*.2,()=>{
      const horn='M0 0Q19 -18 19 -47M15 -25L30 -38M8 -12L26 -18M17 -30L10 -42';
      L(horn,ink,7);L(horn,'#e7bc77',4)
    },sign,1);
    if(priest)L('M-47 -17L-46 14L-52 31','#fff7d3',2.6);
  }else if(knight||hunt||east||race==='bandit'||look.cls==='badger'||T){
    const band=hunt?'#304e41':east?'#35455a':knight?'#554660':'#85372c';
    P('M-46 -23Q-10 -48 22 -44L44 -39L45 -28L21 -33Q-12 -31 -42 -10Z',G(2,-46,5,-17,T?'#eac587':band,band,'#2b2230'),ink,2.4);
    L('M-41 -18Q-6 -37 20 -39L43 -35',knight||east||T?gold:'#d39e65',2.6);
    if(knight||role==='mage'){
      P('M-23 -34L0 -45L11 -64L22 -47L31 -53L29 -37L12 -21L4 -32Z',gold,ink,2);
      gem(12,-36,11,gemTone);
      P('M-37 12L-57 -9L-47 -7L-64 -32L-46 -27L-56 -52L-32 -36L-26 -17Z',G(-36,-49,-31,0,'#fffad9','#d5bb80','#6c5864'),ink,2.3);
      L('M-50 -41L-35 -24L-49 -28L-37 -13',gold,2);
    }else if(hunt){
      P('M-34 -15Q-57 -22 -69 -63L-48 -48L-51 -55Q-26 -36 -34 -15Z',G(-64,-60,-33,-17,'#ffffca','#94b97e','#2d635e'),ink,2.3);
      L('M-64 -57L-33 -14',gold,1.7);gem(-34,-16,10,gemTone)
    }else if(east)gem(-34,-19,10,gemTone)
  }
  A.part('');
}
