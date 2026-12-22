// 外观仅由实际穿着推导。武器可带同阶造型，但不占防具件数。
// 实穿累加决定徽记与常驻，外形与背饰则以幻化后的形制为准。
const dressSlots=['head','shoulder','chest','hands','legs','feet','back','weapon'];
function atelier(role,item,real){
  const levels=Object.create(null),counts=[0,0,0,0],palettes=[];
  let tier=0,pieces=0,mantle=0,visible=0;
  const form=Object.create(null),seen=[0,0,0,0];
  for(const slot of dressSlots){
    const part=item(slot),it=part?.id&&ITEM[part.id];
    const grade=it?.setTier||it?.legacyWeave||0;
    levels[slot]=!it?0:it.legend?6:grade?grade+2:Math.min(3,it.q||0);
    if(it?.setTier&&it.setCls===role&&it.slot===slot){
      form[slot]=it.setTier;
      const n=++seen[it.setTier];visible++;
      if(n>seen[mantle]||n===seen[mantle]&&it.setTier>mantle)mantle=it.setTier;
    }
    const worn=real?real[slot]:part,source=real?(worn?.id&&ITEM[worn.id]):it;
    const weave=source?.setTier||0;
    if(!weave||source.setCls!==role||source.slot!==slot||slot==='weapon'||slot==='back')continue;
    const n=++counts[weave];
    palettes[weave]=worn;
    if(n>pieces||n===pieces&&weave>tier){tier=weave;pieces=n}
  }
  pieces=counts[1]+counts[2]+counts[3];
  const rank=pieces-pieces%2;
  return {stage:slot=>levels[slot]||0,form,mantle:visible>=2?mantle:0,tier,pieces,rank,thread:palettes[tier]}
}
function progress(look){
  const {tier,pieces,rank}=style(look);
  return {tier,pieces,rank}
}
// 三座团本的纹样以铆边、回浪和燕尾区分，沿肩头向后垂下，不遮盖武器。
const guards=[
  null,
  'M-2 -3L-20 -15L-29 -11L-42 -18L-38 4L-27 16L-15 13L-16 23L-1 11Z',
  'M-2 -4Q-25 -27 -46 -16Q-39 -6 -36 -8Q-46 -5 -43 4Q-30 2 -17 23L-7 11Z',
  'M0 -4L-22 -17L-21 -10L-49 -20L-39 -2L-43 -2L-24 13L-25 21L-2 12Z'
];
const edges=[
  null,'M-37 -11L-34 2L-25 11L-13 7M-27 -7L-22 1L-11 1',
  'M-40 -14Q-15 -14 -13 3Q-23 -10 -28 0Q-27 8 -22 3M-38 0Q-25 2 -17 15',
  'M-43 -16L-32 -3L-11 4M-35 1L-20 10L-19 13'
];
// 六个职业的满套徽记，分别取城垛、日焰、弦月、鸦翎、花蕾和星芒。
const badges={
  warrior:'M-10 -8L-6 -8L-6 -4L-2 -4L-2 -9H2V-4H6V-8H10L8 3L0 11L-8 3Z',
  paladin:'M0 -12L3 -3L11 0L3 3L0 12L-3 3L-11 0L-3 -3Z',
  hunter:'M5 -10Q-4 -2 1 4Q5 8 11 3Q4 14 -6 8Q-14 -3 -4 -9Z',
  rogue:'M9 -11L6 -1L2 0L3 2L-5 7L-9 11L-6 2L-9 3L-5 -6Z',
  priest:'M0 -11Q7 -6 3 0L11 -4Q10 6 0 10Q-9 6 -11 -4L-3 0Q-7 -6 0 -11Z',
  mage:'M-10 -6L-2 -4L0 -12L3 -4L10 -6L5 1L9 7L2 5L0 12L-3 5L-10 7L-5 0Z'
};
function regalia(A,hx,hy){
  const {P,L,E,G,X,role,thread:s,rank,tier,low}=A;
  const leather=role==='hunter'||role==='rogue',cloth=role==='priest'||role==='mage';
  // 贴在衣领和远离武器的肩侧。动作时随肩线起伏，头部和前手仍然在最上层。
  const x=leather?hx-48:cloth?hx-36:hx-44,y=hy+(leather?56:cloth?59:60);
  X(x,y,.025*A.stride,()=>{
    const ink='#221c2c',trim=s.c3;
    if(rank>=4){
      P(guards[tier],low?s.c1:G(-20,-15,-24,17,s.c3,s.c1,s.c2),ink,2.7);
      L(edges[tier],trim,2.6);
      if(!low)P('M-12 9L-20 25L-18 32L-12 29L-5 9Z',s.c2,ink,1.8);
    }
    if(rank===6){
      P('M-16 -5L-7 -13L9 -12L16 -3L11 9L0 16L-12 9Z',s.c2,ink,3.6);
      L('M-13 -5L-6 -11L8 -10L13 -3L9 7L0 13L-10 8Z',trim,2.1);
      P(badges[role],s.c4,trim,1.1);
      if(A.flare>.01){
        A.c.save();A.c.globalAlpha*=A.flare;
        L(edges[tier],s.c4,3.2);
        P(badges[role],'#fff6db',s.c4,1.2);A.c.restore()
      }
    }else{
      P('M-11 -7L-3 -12L10 -6L9 5L-2 12L-11 5Z',s.c2,ink,2.3);
      P('M-8 -5L-2 -9L7 -5L6 4L-1 8L-8 4Z',s.c4,trim,2.1);
      if(!low)E(-3,-4,2.8,1.8,'#ffefbc')
    }
  },cloth?.89:1)
}
function headPiece(A,gem){
  const s=A.item('head'),n=A.stage('head');
  if(!n)return;
  const {P,L,G,X,low,role}=A,ink='#211927';
  // 留住初装头发与第三阶原稿的轮廓。二阶与一阶采用不同的护鬓结构。
  if(n===5&&(role==='warrior'||role==='rogue'||role==='mage')&&!A.east)return;
  X(-35,-22,-.22,()=>{
    if(n>=2){
      const seam=n===4?'M0 9C-10 3 -30 7 -24 -18Q-16 -35 1 -28Q-19 -7 6 -8Z':
        n===5?'M0 9L-18 -1L-27 -24L-10 -15L-12 -33L6 -15Z':
        n===3?'M-4 11L-19 0L-25 -22L-14 -16L-9 -28L6 -14Z':'M-8 6L-21 -17L-3 -13L4 -19L8 -6Z';
      P(seam,low?s.c1:G(-21,-25,-2,7,s.c3,s.c1,s.c2),ink,2.2);
      if(!low)L(n===4?'M-6 -25Q-28 -16 -9 -4':'M-18 -15L-9 -7L-6 -14L0 -8',s.c3,2)
    }
    P('M-14 -12L3 -6L9 -15L12 0L0 13L-12 4Z',low?s.c1:G(-9,-8,6,7,s.c3,s.c1,s.c2),ink,2);
    gem(0,1,n>=3?10:7,s.tone||s.c4)
  })
}
// 背部散件随品级增长，尾缀在身体后方随步伐摆动。
function streamers(A){
  const {X,P,L,G}=A,b=A.item('back'),n=A.stage('back');
  const wind=Math.sin(A.time*2.1);
  X(-25,-144,.055*wind+.15*A.move,()=>{
    const cloth=A.low?b.c1:G(-33,7,-65,108,b.c1,b.c2,b.c1);
    if(n>=2){
      P('M9 5Q-44 6 -64 44L-96 58L-76 61L-84 73Q-40 53 -5 47Z',cloth,'#231c27',2.8);
      L('M-5 11Q-37 11 -61 45L-82 55',b.c3,2)
    }
    P('M2 0Q-53 15 -65 58Q-74 91 -100 99L-78 100L-90 113Q-43 102 -32 70L2 32Z',cloth,'#231c27',2.6);
    L('M-7 7Q-51 30 -61 60Q-69 89 -87 96L-71 96L-78 105L-61 96',b.c3,2.5);
    if(n>=3)P('M-59 66L-56 83L-70 93L-65 76Z',b.c4,'#241c2a',1.8)
  },.80+.04*wind+.06*Math.min(3,n),A.riding?.62:.98)
}

// 星河垂野单独绘制，不覆盖已保存的染色和套装。
function ksMantle(A){
  const {X,P,L,E}=A,wind=Math.sin(A.time*2.1);
  X(-23,-143,.04*wind+.13*A.move,()=>{
    const cloth=A.low?'#294662':A.G(-39,21,-70,105,'#28516f','#24283f','#317485');
    P('M16 1Q-40 0 -70 55Q-85 78 -123 88L-102 94L-118 110L-87 106L-96 124Q-38 105 -9 72L8 28Z',cloth,'#191528',3);
    L('M-4 10Q-45 24 -65 60Q-78 81 -109 87L-94 93L-103 103L-81 99L-87 114Q-44 98 -15 69','#e8c185',3);
    L('M-26 29L-46 65L-72 78L-65 93L-36 72','#7ebbc7',1.7);
    for(const [x,y] of [[-26,29],[-72,78],[-65,93],[-36,72]])E(x,y,2.3,2.3,'#eaffe9');
    P('M-46 45L-42 60L-29 65L-42 70L-46 85L-50 70L-63 65L-50 60Z','#ffe2a3','#614326',1.5)
  },.87+.03*wind,A.riding?.62:.98)
}
