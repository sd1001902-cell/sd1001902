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
  mage:'M-10 -6L-2 -4L0 -12L3 -4L10 -6L5 1L9 7L2 5L0 12L-3 5L-10 7L-5 0Z',
  warlock:'M0 -12Q9 -10 8 -1Q8 4 5 6L6 11L2 8L0 12L-2 8L-6 11L-5 6Q-8 4 -8 -1Q-9 -10 0 -12Z'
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
      P(badges[A.wl?'warlock':role],s.c4,trim,1.1);
      if(A.flare>.01){
        A.c.save();A.c.globalAlpha*=A.flare;
        L(edges[tier],s.c4,3.2);
        P(badges[A.wl?'warlock':role],'#fff6db',s.c4,1.2);A.c.restore()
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

// 橙装披风按最终展示的装备画。上半部让给套装背饰，尾片跟肩线摆动，骑乘时收至鞍后。
function orangeMantle(A){
  const b=A.item('back'),id=b?.id;
  if(id!=='khor_mage_0'&&id!=='khor_common_paladin'&&id!=='khor_warrior_0')return false;
  const {P,L,E,G,X,low,riding,move,time}=A;
  const ink='#211829',wind=Math.sin(time*2.1),gold='#ffd378',white='#fff4cb';
  A.part(b.vanityDye?'back':'');
  for(const side of [-1,1]){
    const far=side>0;
    X(side*24,-150,side*(-.02+.034*wind)-(far?.06:.15)*move,()=>{
      if(id==='khor_mage_0'){
        // 朱雀。三枚相叠的长翎在末端翻起，金色羽轴在小尺寸也保持连贯。
        P('M-18 12Q17 3 39 16L61 98L11 125L-10 62Z','#771934',ink,4);
        const flame=low?'#dc461e':G(24,4,94,102,'#8a1927','#ec4023','#ff8d22','#c42223');
        P('M-8 8C42 23 14 87 79 113L62 115L73 125Q16 118 4 78Z',flame,ink,3.5);
        P('M14 56Q36 99 62 110L49 109L60 118Q27 110 14 56Z',gold,null);
        P('M-9 4Q37 -7 55 33Q74 80 116 75L99 88L109 90Q71 110 41 78L45 91Q19 70 -9 4Z',flame,ink,4);
        P('M12 12Q60 21 55 56L48 43Q74 89 100 83Q71 101 42 66L45 77Z','#ffab36',null);
        P('M7 7Q43 -12 73 19Q90 37 107 27Q98 51 84 51L91 55Q62 63 46 44Z',flame,ink,3);
        L('M20 12Q39 18 48 41Q61 74 85 84M35 10Q55 8 68 26T95 36',white,3.4);
        if(!low){
          P('M55 9L69 4L82 -12L80 11L74 18Z',gold,ink,2);
          L('M44 81L55 89M65 93L79 95M45 32L37 19',white,2);
        }
      }else if(id==='khor_common_paladin'){
        // 曙光。金边月白双燕尾，一轮初日从披肩的金线中升起。
        const silk=low?'#f9e2ae':G(28,0,85,115,'#b18460','#fff0cb','#fffbe9','#ecc782');
        P('M-12 -7Q31 -14 55 26Q74 76 94 109L64 101L50 123L8 85Z','#995025',ink,4);
        P('M1 1Q32 6 49 39L83 103L60 93L49 113L22 77Z',silk,null);
        P('M33 21Q64 16 77 46Q93 82 109 90L91 88L94 106Q49 91 33 21Z',silk,ink,3);
        L('M69 47Q82 79 97 85L85 82L88 95Q73 86 66 69M32 83L47 102L59 84L72 91','#cb8632',3);
        X(80,42,0,()=>{
          P('M-9 -13L-6 -23L-2 -18L4 -35L9 -17L23 -25L19 -10L37 -13L25 -1L40 5L21 10L29 22L9 15L-5 21Z',gold,ink,3);
          E(3,1,17,17,'#f39627','#895029',3);
          E(3,0,12,12,white);
          P('M-17 10L25 1L16 12L-8 18Z','#e29e39',ink,2);
          if(!low)L('M-7 11L18 6M4 -15L5 -25M14 -11L20 -18M20 -5L28 -9',white,2.5);
        });
        L('M47 56L57 80L53 72L48 85L41 68',gold,3)
      }else{
        // 玄武。龟甲由大到小沿脊线叠压，甲缝透玉，末端露出海潮。
        const jade=low?'#33736c':G(-21,-18,20,27,'#1a393a','#4a856d','#193b3a');
        P('M-8 -3L47 0L75 24L93 107L65 99L58 124L16 104Z','#142c36',ink,4);
        L('M27 104Q32 84 51 99Q60 103 64 89L84 96M39 106L53 113L58 106','#74d5bb',4);
        for(let j=2;j>=0;j--){
          X(46+8*j,13+25*j,-.23,()=>{
            P('M-37 -9L-10 -25L18 -19L34 0L29 22L8 33L-21 25L-31 10Z',jade,ink,4);
            L('M-23 18L7 28L24 19L29 1L16 -14L-1 -18','#d8be76',3);
            P('M-11 -7L6 -14L20 0L14 15L-4 19L-17 6Z','#183638','#82ccaa',2.3);
            if(!low)L('M-7 11L5 12L12 1L3 -6L-8 -1L-3 6L2 4','#7fd1b0',3)
          },1-.075*j)
        }
      }
    },side*(far?.87:1)*(riding?.87:1),riding?.54:1)
  }
  A.part('');
  return true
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
