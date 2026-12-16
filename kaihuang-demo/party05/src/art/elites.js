// 荒原与幽都山的精英。足底与关节分开，用较少的画层保持远景可读。
(()=>{
 const {add,p,oval,at,end,tile,gem,shine,line,glow,ink,gold,ivory,white,pairs}=khBestiary;
 const {sin,cos,max,abs,PI}=Math;
 const night='#25243b',deep='#111322',grey='#485170',ice='#a9d4e7',scarlet='#b83036',fire='#ff6c37',amber='#ffba32',brass='#aa5730',plum='#79323f',blue='#53d5fc';
 function stride(o,d){return o.mv*sin(o.walk+d*PI)}
 function paw(o,fore,far,cat){
   const step=stride(o,fore^far), lunge=fore?o.bite*7:0;
   at((fore?25:-34)+(far?13:0)+lunge,-41-(far?4:0)-max(0,step)*5,-step*.36-(fore?1:-1)*.08,cat?1.06:1,far?.92:1);
   tile('paw'+fore+far,-23,-18,54,62,()=>{
     const c=far?night:cat?'#373852':'#586177';
     p(fore?'M-10 -10L13 -12L10 9L6 13L9 28L20 30L23 38L-5 39L-12 13L-15 15Z':
       'M-17 -5Q-13 -20 6 -12L19 8L5 20L4 29L15 31L18 38L-9 39L-14 23L-18 20L-6 8Z',c,3);
     p(fore?'M4 -7L10 -8L6 6L0 10L6 26L-1 24L-7 5Z':'M-4 -10L4 -9L13 7L4 11L6 5L-9 -2Z',cat?ice:'#899dad');
     p('M-10 22L6 19L7 25L-5 28Z',cat?'#cbdceb':brass,1.4);
     for(let i=0;i<3;i++)p(['M-4 32L3 40L-5 39Z','M4 31L11 40L2 39Z','M12 31L21 40L12 39Z'][i],ivory,1.4)
   });end()
 }
 function beast(o,cat){
   const {t,bite,cast}=o,breath=sin(t*3)*1.5-abs(stride(o,0))*3;
   at(-48,-46+breath,sin(t*3)*.12-.12*cast);
   tile('tail',-56,-61,67,83,()=>{
     if(cat){
       p('M0 8C-32 5 -57 -29 -31 -50Q-14 -62 -10 -43Q-11 -30 -25 -38C-42 -33 -27 -10 6 -9Z',night,3);
       p('M-38 -29L-30 -21L-40 -21ZM-35 -42L-26 -37L-32 -47ZM-31 -5L-27 -16L-22 -12Z',ice)
     }else{
       p('M2 13Q-31 18 -46 -10L-35 -7Q-50 -22 -50 -46L-39 -36L-38 -52Q-24 -31 -11 -30L-14 -39Q6 -24 6 1Z',grey,3);
       p('M-50 -46L-38 -35L-38 -52L-16 -29L-24 -29L-14 -14L-29 -22L-24 -11Q-43 -23 -50 -46Z','#d5e5ec');
       p('M-28 -5L-12 0L-16 -10L0 -4L-1 9Z',night)
     }
   });end();
   paw(o,0,1,cat);paw(o,1,1,cat);
   at(0,-55+breath,.05*bite-.06*cast);
   tile('haunch',-66,-36,117,65,()=>{
     p('M-59 8Q-67 -30 -39 -27Q-14 -23 -3 -27L30 -29L43 10L13 25L-22 13L-27 20Z',cat?night:grey,3);
     p('M-57 -12Q-48 -32 -30 -24L3 -24L-8 -17L-17 -9L-39 -16Z',cat?grey:'#9aaabe');
     p('M-49 4L-29 0L-12 7L17 5L10 21L-26 10Z',cat?'#b9cedd':night);
     if(cat)p('M-59 -12L-38 -17L-53 -5ZM-40 -26L-28 -7L-31 -25ZM-22 -23L-13 -1L-12 -22ZM-2 -24L0 -7L8 -27Z',ice)
   });end();
   paw(o,0,0,cat);paw(o,1,0,cat);
   at(25+4*bite,-64+breath-4*cast,.08*sin(t*2)-cast*.11);
   tile('ruff',-56,-50,113,96,()=>{
     p('M33 -32L-1 -46L5 -33L-31 -43L-21 -29L-47 -33L-33 -18L-52 -14L-24 -4L-43 8L-21 11L-34 26L-9 21L-8 37L5 26L16 40L26 22L43 26L39 9L51 2Z',cat?deep:'#8799ae',3);
     p('M12 -31L-20 -38L-6 -23L-36 -27L-15 -12L-36 -11L-10 0L-20 10L11 6Z',cat?'#4c4d68':'#d6e6e7');
     p('M-29 4L-5 7L-10 15L5 11L5 23L14 14L20 32L29 13L10 0Z',cat?'#7686a4':'#e1ece8');
     p('M-41 -30L-23 -20L-30 -21ZM-48 -14L-22 -9L-34 -9ZM-18 26L-7 9L-6 16Z',ice)
   });end();
   at(47+8*bite,-69+breath-9*cast,.06*bite-.35*cast+.035*sin(t*2.4));
   at(6,8,.62*bite+.28*cast);
   tile('jaw',-21,-11,52,30,()=>{
     p('M-14 -7L27 -6L24 9L0 14L-18 3Z',deep,2.4);
     p('M-8 -3L21 -2L18 5L0 9Z','#ca4151');p('M-3 5L0 -7L5 6L16 4L20 -6L21 8L0 12Z',ivory,1.5)
   });end();
   tile('face',-39,-45,82,73,()=>{
     if(cat){
       for(const x of [-22,21]){oval(x,-22,11,11,grey,3);oval(x,-22,6,6,plum)}
       p('M-28 -11L-19 -24L0 -29L25 -20L30 -4L36 11L23 14L15 21L6 13L-9 21L-9 14L-29 16L-24 7L-35 1Z','#32344c',3);
       p('M-19 -19L12 -25L6 -14L16 -9L6 -8L8 4L19 3L30 -8L35 8L23 12L3 9L-8 16L-6 6L-23 9L-10 -2L3 -4L-10 -9Z','#c9e1e5');
       p('M4 -25L9 -12L15 -23ZM-21 -18L1 -16L-4 -11ZM-31 0L-8 -2L-23 5ZM21 -19L20 -10L26 -14Z',deep)
     }else{
       p('M-19 -8L-30 -40L-3 -24L14 -20L27 -34L26 -10L31 -3L40 1L32 11L5 12L-6 21L-5 12L-31 14L-22 2L-33 -6Z',scarlet,3);
       p('M-21 -31L-15 -13L-3 -18L-15 -20ZM-16 -5L7 3L-19 7L-11 0Z','#5d2137');
       p('M-15 -17L2 -22L17 -18L16 -6L7 -13L-7 -12Z',fire);
       p('M-23 10L2 -1L13 3L29 -4L36 7L27 11L4 9L-4 17L-2 8Z','#e5d4bc')
     }
     p('M-11 -10L8 -6L9 2L-2 0ZM28 -9L24 -1L19 -3Z',ink,2);
     p('M-6 -7L6 -5L7 -1L1 -2ZM25 -6L23 -2L21 -3Z',cat?'#70fcff':amber);
     p(cat?'M13 2L25 1L21 8L16 7Z':'M25 1L39 0L35 7L29 7Z',deep,1.5);
     p('M5 9L10 24L14 10ZM26 10L28 20L32 9Z',ivory,1.6)
   });
   if(!o.low)glow(3,-4,8+cast*5,cat?blue:fire,.43);
   end();
 }
 add('greymane',207,123,o=>beast(o,false));
 add('wulie',203,123,o=>beast(o,true));
 // 铁钩。压低的肩膀反向拉动铜索，长钩和披巾分拍回落。
 add('hook',185,158,o=>{
   const {t,bite,cast}=o,w=stride(o,0);
   for(const s of pairs){
     at(-12+s*(21+6*bite),-34-max(0,s*w)*7,s*(.1+w*.44));
     tile('boot',-21,-20,49,57,()=>{
       p('M-17 -16L11 -16L16 9L10 23L22 26L25 33L-15 33L-14 17L-18 14Z','#422939',3);
       p('M-18 3L13 1L12 12L-16 16Z',brass,2);line(-14,6,10,4,3,gold);
       p('M-13 26L4 21L12 24L0 25L-9 30Z','#855139')
     });end()
   }
   at(-12,-70+sin(t*3)*1.8-abs(w)*4,.14*bite-.08*cast);
   tile('coat',-57,-44,105,90,()=>{
     p('M-26 -37L32 -33L43 -6L27 20L32 37L-16 40L-50 33L-37 12L-52 -15Z','#673638',3);
     p('M-24 -30L34 -31L35 -7L20 21L-7 19L-38 -15Z','#bd7048',2);
     p('M-27 -32L26 9L17 18L-35 -24ZM27 -31L36 -22L-18 20L-32 13Z','#452334',2);
     p('M-39 10L31 9L32 23L-43 25Z',ink,3);
     for(let j=-29;j<30;j+=15)oval(j,17,3,3,gold);
     oval(5,17,10,10,brass,2);gem(5,17,7,amber)
   });
   at(-39,-20,.13*sin(t*2)-.27*bite);
   tile('glove',-24,-24,49,84,()=>{
     p('M-13 1L17 5L8 24L18 43L4 56L-13 52L-20 30Z','#a85738',3);
     p('M-21 3L-12 -18L10 -20L21 -2L12 11L-12 16Z',grey,3);
     p('M-20 3L-11 -15L7 -17L14 -9L-8 -5L-14 6Z',ice);
     p('M-20 28L10 22L15 33L-14 43Z',gold,3);
     for(let j=0;j<3;j++)line(-8+j*6,45-j*2,-4+j*6,50-j*2,3,plum)
   });end();
   at(2,-48,-.08+.18*bite);
   tile('captain',-70,-35,109,74,()=>{
     p('M-20 -18L-50 -25L-64 -18L-50 -16L-57 -5L-26 -9L-43 2L-25 9Z',scarlet,3);
     p('M-27 -16L18 -23L30 -10L27 2L34 9L25 28L1 34L-20 22L-29 8Z','#c6794e',3);
     p('M-24 -3L-12 4L-4 18L6 12L22 11L29 14L23 32L12 27L3 36L-15 27L-20 29Z','#3b1e23',2);
     p('M-32 -12L-19 -29L12 -30L31 -16L29 -8L-31 2Z',scarlet,3);
     p('M-22 -18L-7 -26L11 -24L24 -18L3 -20Z',fire);
     p('M-5 -1L11 1L4 9L-4 6ZM19 0L28 -5L26 4L21 6Z',ink,2);
     line(1,4,6,5,2.7,ivory);line(16,-9,29,5,3,ink);
     p('M13 2L21 9L11 10Z',gold);line(6,19,22,17,4,ivory);
     oval(-19,12,5,7,null,3,gold);gem(-3,-11,7,gold)
   });end();end();
   at(29+6*bite,-68-11*cast+4*bite,.52*bite-.24*cast+.045*sin(t*3));
   tile('bronze',-23,-62,72,94,()=>{
     p('M-3 24L-7 -18C-16 -49 17 -66 39 -44Q49 -26 29 -13L35 -30L23 -25Q32 -42 14 -38Q0 -35 8 -16L11 23Z',grey,3);
     p('M-7 -8Q-19 -52 18 -54L35 -46Q5 -53 0 -23L2 -9ZM26 -46L39 -40L41 -30L37 -23L36 -36Z',white);
     p('M-21 -2L-10 -12L15 -8L18 10L-4 21L-19 12Z',brass,3);
     line(-15,1,8,-2,4,gold);line(-12,10,9,7,4,gold)
   });end()
 });
 // 晶母的主晶、侧晶与四条步足独立。
 add('shardmom',172,145,o=>{
   const {t,bite,cast}=o,d=sin(t*3);
   for(const s of pairs)for(let k=0;k<2;k++){
     at(s*22,-30-k*8,.15*s*stride(o,k+Number(s>0)),s*(k?.73:1),1);
     tile('step',-8,-27,68,68,()=>{
       p('M-6 -7L30 -23L46 -17L56 33L35 8L34 -4L6 16Z',grey,3);
       p('M0 -5L31 -20L43 -15L32 -11L3 2ZM43 -9L49 17L41 6Z',ice);
       gem(35,-11,9,blue)
     });end()
   }
   at(0,-42+3*d-6*cast,0);
   for(const j of [-2,2,-1,1,0]){
     const i=abs(j);
     at(j*12,-5,j*(.4+.055*cast+.025*sin(t*2)),1-.14*i,1-i*.15);
     tile('ice',-27,-85,56,96,()=>{
       p('M0 -81L24 -53L18 -9L0 6L-19 -8L-24 -55Z','#3146ad',3);
       p('M0 -81L11 -48L0 -50L-23 -55Z',ice);
       p('M0 -81L23 -53L10 -48Z','#757fec');
       p('M-22 -53L-9 -46L-4 -6L-17 -15Z','#6bd8ff');
       p('M1 -50L11 -47L12 -20L0 -1Z','#567bf9');
       p('M-22 -55L-1 -77L-12 -54L-11 -27Z',white);
       p('M-7 -30L4 -39L-1 -26L-4 -19Z','#b4f9ff')
     });end()
   }
   tile('rock',-55,-40,112,74,()=>{
     p('M-51 -19L-32 -9L-21 -33L0 -23L23 -33L34 -7L51 -20L43 11L21 25L-8 29L-42 15Z',night,3);
     for(const s of pairs){at(0,0,0,s,1);p('M21 -30L31 -5L46 -15L37 1L17 10L12 -2Z',grey);p('M21 -28L26 -8L18 -13ZM29 4L42 -1L30 11L17 14Z',ice);end()}
     gem(4,1,20,fire);gem(4,1,12,amber)
   });
   if(!o.low)glow(4,2,32+6*d,fire,.6);
   shine(4,0,8+5*cast+4*bite);
   for(const s of pairs){
     at(37*s,-4,.17*s*sin(t*4)+.54*s*bite,s,1);
     tile('claw',-5,-26,50,54,()=>{
       p('M-3 -3L15 -20L32 -17L39 4L25 -3L22 -8L13 1L24 20L4 15Z',grey,3);
       p('M0 -3L15 -19L30 -16L13 -13Z',ice);gem(8,2,7,amber)
     });end()
   }end()
 });
 add('baishou',196,142,o=>{
   const {t,bite,cast}=o, breath=sin(t*3);
   for(const s of pairs){
     const step=stride(o,s<0?0:1);
     at(11+16*s,-38-(s<0?4:0)-max(0,step)*6,-step*.45);
     tile('talon',-16,-6,47,47,()=>{
       p('M-11 -3L9 0L4 20Q25 18 27 36Q18 28 13 30L17 37L-9 32L-14 37L-13 25L-6 20Z',brass,3);
       p('M-4 2L7 1L1 22L16 23L3 27L-6 25Z',gold);
       p('M7 28Q17 25 20 36L9 32L-3 36L0 28Z',ivory,2);
     });end()
   }
   at(0,-62+2*breath+6*bite-3*cast,.08*bite);
   tile('breast',-85,-40,141,81,()=>{
     p('M-15 -12Q28 -54 50 -13Q56 20 30 31L35 36L8 31L-5 36L-40 16L-80 23L-66 9L-81 5Z',night,3);
     p('M-70 6L-25 -3L-73 17L-56 6Z',grey);
     p('M-18 2Q14 15 49 -17L40 8L29 11L32 16L16 12L6 19Z',brass);
     p('M-8 5Q14 11 43 -13L29 8L20 5L12 13Z',gold)
   });
   at(24,-14,-.15+.065*breath+.39*cast-.29*bite);
   tile('wing',-112,-49,124,80,()=>{
     p('M5 3Q13 -21 -20 -21L-61 -42L-53 -28L-88 -44L-78 -24L-106 -31L-92 -11L-108 -10L-88 7L-98 11Q-45 36 -4 17Z',night,3);
     p('M-103 -29L-29 -2L-91 -13ZM-84 -41L-16 -7L-69 -20ZM-100 -8L-27 8L-79 4Z',grey);
     p('M0 -3L-54 -35L-38 -17L-75 -31L-52 -12L-88 -20L-55 -3L-78 -3L-47 10L-59 13Q-13 27 0 -3Z',brass,2);
     p('M-65 -25L-14 -7L-41 -8ZM-71 -14L-24 0L-46 -2ZM-65 1L-30 8L-46 10Z',gold);
     oval(-13,-4,20,16,night,2);gem(-12,-5,11,gold);gem(-12,-5,6,scarlet);
   });end();
   at(34+10*bite,-30+15*bite-.8*breath,.38*bite-.1*cast);
   tile('crown',-49,-43,97,81,()=>{
     p('M-9 1L-45 -37L-19 -29L-24 -40L10 -23Z',scarlet,3);
     p('M26 -6Q24 -37 -7 -26L-37 -26L-26 -17L-40 -9L-27 -8L-43 12L-28 8L-32 25L-13 20L-9 32L2 21L12 33L21 8Z',ice,3);
     p('M-33 -23Q14 -30 25 -11L17 6L10 21L5 13L-6 22L-6 9L-23 17L-15 1L-30 6L-13 -14Z',white);
     p('M14 -6Q46 -9 42 19L32 10L15 10L7 2Z',scarlet,3);
     p('M16 -5Q33 -5 39 8L24 3L12 4Z',fire);
     p('M-17 -15L21 -8L4 4L-2 -5Z',ink);
     oval(7,-5,4,3,amber);oval(8,-5,1,3,ink);
   });
   if(cast>.1)shine(8,-5,9*cast);
   end();end()
 });
 add('fengjun',195,148,o=>{
   const {t,bite,cast}=o, flap=.31*sin(t*24);
   at(1,-55+4*sin(t*4)-5*cast,.12*bite);
   for(const s of pairs){
     at(4,-13,.42*s+flap*(s<0?.5:1),s<0?1:.78,1);
     tile('wing',-75,-53,82,60,()=>{
       p('M0 2C-51 7 -93 -37 -62 -48Q-31 -59 2 -6Z','#8ccfdcce',3);
       p('M-2 -4L-60 -41Q-35 -48 -16 -23ZM-15 -5L-61 -24L-65 -38Z','#cbfff6');
       p('M0 0L-67 -38M-37 -21L-47 -48M-49 -27L-57 -16',null,1.7,'#375272')
     });end()
   }
   at(-10,-1,.08*sin(t*6)+.22*cast);
   tile('sting',-77,-28,88,60,()=>{
     p('M-39 -2L-72 26L-30 19Z',ivory,3);
     p('M0 -18Q-40 -38 -63 11Q-11 45 6 4Z',amber,3);
     p('M-62 11Q-23 20 1 -7L2 7Q-18 36 -62 11Z',brass);
     p('M-31 -20Q-42 5 -25 23L-38 21Q-50 9 -44 -14ZM-9 -20Q-20 4 -4 15L-17 21Q-32 8 -22 -23ZM-53 -5Q-58 5 -49 18L-62 11Z',night);
     oval(-29,-12,4,3,ivory)
   });end();
   for(let i=0;i<3;i++){
     at(-7+i*12,6,-.45*i+.42+.15*sin(t*5+i)-.51*bite);
     tile('foot',-8,-6,23,45,()=>{
       p('M-5 2L5 -1L10 19L-3 34L0 19Z',night,3);oval(5,17,4,4,gold,2)
     });end()
   }
   tile('thorax',-27,-28,61,53,()=>{
     oval(4,-1,25,22,night,3);
     p('M-19 -9L-11 -19L16 -20L23 -12L9 -15L3 -9L-5 -15Z',brass);
     p('M-22 -3L-2 5L17 -8L8 11L-3 17Z',amber,1.8);
     p('M-18 7L-3 19L6 15L3 19L-9 17Z',gold);
     gem(1,-1,9,scarlet);line(-9,-17,6,-19,2,ivory)
   });
   for(const s of pairs){
     at((s<0?42:51)+5*bite,16*s-4+sin(t*4+s)*2,-.14+.12*s-.08*cast+.22*bite,s<0?.9:1);
     tile('head',-44,-42,77,70,()=>{
       p('M-19 6L-38 -25L-21 -19L-21 -36L-5 -24L2 -37L11 -13Z',amber,3);
       p('M5 3Q30 5 26 23L15 17L10 24L-10 15Z',ivory,3);
       p('M26 -6Q25 -25 -2 -22Q-26 -20 -18 9L-27 13L-8 20L9 15L25 7Z',gold,3);
       p('M-16 7L4 14L-9 17L-23 12ZM-17 -14L21 -13L14 9L5 6Z',night);
       oval(3,-2,11,10,scarlet,3);oval(5,-3,6,6,fire);oval(7,-6,3,2,white);
       p('M-11 -17L17 -15L13 -8L-9 -12Z',ivory);
     });if(cast>.15)shine(6,-4,8*cast);end()
   }end()
 });
})();

// 青岚泽的古兽和逐鹿古战场的守将。骨架以肩胛、前掌和喉部为活动支点。
(()=>{
 const {add,p,oval,at,end,tile,gem,shine,line,glow,ink,gold,ivory,white,pairs}=khBestiary;
 const {sin,cos,PI}=Math,teal='#216370',sky='#83eff2',brass='#b5733f',shade='#44223a',wine='#8e2737',rust='#cf5e29',orange='#ffae43',coral='#ff6142';
 function trot(o,x,y,key,col,toe,far=0,front=0,paw=0){
   const a=o.walk+(far!==front?PI:0),step=o.mv*sin(a);
   at(x+step*3,y-Math.max(0,cos(a))*o.mv*6,.38*step+o.bite*(front?.47:-.18));
   tile(key+far,-15,-7,38,43,()=>{
     p('M-11 -4L9 -3L6 12L10 25L-7 25L-10 12Z',col,3);
     p('M-10 -4L3 3L-5 13L3 19L-8 21L-10 12Z',ink);
     p('M-7 17L6 14L9 18L-8 22Z',toe,1.8);
     p('M-7 22L6 18L14 21L18 30L-8 30Z',far?ink:shade,2.8);
     p(paw?'M-5 29L-2 23L2 29L4 23L9 29L10 23L16 29Z':'M-3 29L-3 23L7 20L11 28L4 26L3 22L3 29Z',far?brass:ivory,1.2);
   });end()
 }
 function turtle(o,sea){
   const {t,cast,bite}=o,up=sin(t*2.6)*1.4-5*cast,light=sea?sky:gold,dark=sea?'#153e64':'#2d5342',jade=sea?'#238ba1':'#63a656',rim=sea?'#cbfcff':'#e8ee8a';
   at(-2,-1);
   at(-48,-30+up,sin(t*3)*.18);
   tile('tail',-52,-37,57,51,()=>{
     p('M3 -10C-20 4 -19 -37 -47 -20Q-34 -21 -32 -10C-30 8 -5 17 2 9Z',dark,3);
     p('M-2 -6Q-16 1 -25 -14Q-17 9 0 4Z',jade);
     if(sea)p('M-34 -17L-48 -33L-32 -27L-27 -33L-22 -11Z',sky,2)
   });end();
   for(const f of [1,0])for(const a of pairs)trot(o,-9+a*31+(f?9:0),-31,'foot',dark,light,f,+(a===1),1);
   at(29,-44+up,-.08+.06*sin(t*3)-.24*cast+.35*bite);
   tile('neck',-13,-25,63,49,()=>{
     p('M-8 22L-9 -10L39 -21L40 4L22 19Z',dark,3);p('M22 1L37 -5L27 13L12 19L19 9L13 11Z',light,2)
   });
   at(34+7*bite,-13,.07*sin(t*3)-.12*bite);
   at(3,2,.56*bite+.19*cast);
   p('M0 2L33 7L11 16L-2 11Z',light,2.5);p('M3 4L24 8L7 10Z',wine);end();
   tile('head',-40,-45,82,65,()=>{
     if(sea){
       p('M-13 2L-35 -16L-22 -15L-33 -33L-12 -24L-13 -41L3 -18Z',teal,3);
       p('M-29 -28L-7 -11L-18 -24L-12 -23L-13 -34L0 -13Z',sky)
     }
     p('M-24 4L-25 -15L-9 -28L9 -24L23 -9L34 -6L38 6L7 6L-6 12Z',jade,3);
     p('M-21 -14L-9 -25L6 -22L-3 -17Z',rim);
     p('M-20 -9L-6 -3L-14 8L-4 4L-6 14L-27 5Z',dark,1.7);
     p('M-7 -14L18 -6L6 1L-2 -4Z',ink);p('M-3 -11L10 -7L5 -4Z',sea?coral:ivory);
     p(sea?'M17 -7L31 -7L37 5L28 1L26 10L22 2L9 4Z':'M15 -8Q35 -11 39 11L32 4L10 5Z',sea?sky:gold,2.6);
     p('M20 -5L31 -5L28 -1Z',ink)
   });end();end();
   at(-10,-36+up,0,1,1-.07*o.cast);
   tile('shield',-66,-74,141,96,()=>{
     if(sea){
       p('M-56 3L-64 -39L-41 -31L-47 -62L-19 -43L-10 -68L10 -49L25 -66L31 -38L55 -51L52 4Z',teal,3.5);
       p('M-59 -33L-40 -16L-42 -55L-11 -27L-10 -62L9 -38L21 -58L19 -24L50 -45L44 -11Z',sky)
     }
     p('M-55 2L-48 -26L-27 -42L-3 -46L33 -38L53 -17L59 3L52 13L-43 12Z',dark,4);
     p('M-49 -4L-43 -24L-23 -38L-11 -23L-20 -10ZM17 -13L26 -33L42 -25L53 -7Z',jade,2);
     p('M-22 -41L-3 -44L27 -36L7 -27Z',rim);
     p('M-56 -3L-20 0L22 -3L59 -9L64 6L13 14L-37 12L-59 7Z',light,3);
     p('M-20 1L-32 -19L-11 -43L14 -36L26 -12L13 6L-8 11Z',jade,3);
     p('M-12 -39L7 -33L13 -26L-11 -32L-23 -16L-12 -6L1 -5L7 -14L-7 -20L-11 -14L-2 -13L-3 -10L-16 -11L-17 -19L-7 -26L15 -17L4 1L-15 0L-28 -18Z',dark,1.5);
     p('M-25 -17L-10 -36L6 -32L-9 -31L-21 -16L-12 -7L1 -6L5 -13L-3 -18L-9 -17L-6 -15L-1 -14L-9 -13L-13 -18L-7 -22L10 -15L2 -1L-13 -2Z',rim);
     if(!sea){
       p('M-18 -39L-29 -65L-8 -54L-2 -73L8 -53L23 -64L19 -37L-2 -42Z',gold,3);
       gem(-2,-53,7,coral)
     }
   });
   if(cast>.01){glow(-5,-15,35,light,.44*cast);shine(-4,-16,10*cast,rim)}end();end()
 }
 add('panmu',226,119,o=>turtle(o,0));add('zhenyuan',233,117,o=>turtle(o,1));
 function wild(o,k){
   const bull=k===0,pig=k===1,tiger=k===2,t=o.t,b=o.bite,s=o.cast;
   const body=[ivory,'#b34c30','#ed792e'][k],hi=['#fffaf1',orange,'#ffca5a'][k],mid=['#ae8078','#6f2942','#973435'][k];
   at(-7,-1);
   for(const far of [1,0]){
     for(const j of pairs)trot(o,29*j+(far?6:0),-31,'leg',mid,pig?gold:hi,far,+(j>0),tiger);
     if(!far)break;
     at(-38,-47,.19*sin(t*2.6));
     tile('tail',-50,-49,63,65,()=>{
       p('M8 3C-36 9 -38 -29 -29 -34C-34 -12 -17 -1 7 -8Z',body,3);
       p('M-32 -27L-40 -30L-38 -45L-29 -39L-24 -45L-25 -34Z',tiger?ink:hi,2)
     });end()
   }
   at(0,-52+sin(t*3)*1.8,-.06*s+.07*b);
   tile('body',-58,-52,103,87,()=>{
     p('M-44 23L-53 -4L-38 -20L-50 -28L-18 -29L-23 -42L18 -30L36 -16L39 14L23 30L8 21L-1 26L-31 18L-36 27Z',body,3.5);
     p('M-46 -11L-35 -22L-21 -21L-31 -15L-23 9L-39 2L-43 14Z',hi);
     p('M-48 -3L-31 8L6 14L21 3L35 -14L33 12L21 25L7 16L-1 22L-26 16L-35 20Z',mid);
     if(bull){
       p('M-46 -16L-51 -43L-30 -25L-35 -46L-13 -30L-14 -50L14 -29L18 -46L35 -17L31 19L17 9L9 25L3 1L-8 15L-10 -5L-21 20L-26 -4L-37 6Z',ivory,2.7);
       p('M-44 -22L-36 -7L-39 -26L-20 -11L-24 -30L-4 -16L-7 -39L12 -16L19 -39L28 -9L14 0L3 -13L-6 3L-10 -15L-19 4L-25 -14L-35 1Z',white)
     }else if(pig){
       p('M-44 -17L-40 -36L-25 -30L-23 -43L-8 -37L2 -49L16 -24L4 0L-22 6L-32 -9Z',brass,3);
       p('M-42 -15L-32 -23L-9 -28L5 -20L6 -2L-21 8L-44 1Z',shade,2.7);
       p('M-41 -16L-15 -24L2 -20L-18 -18L-37 -11ZM-40 -5L0 -15L2 -10L-37 0Z',gold);gem(-18,-12,7,coral)
     }else{
       p('M-39 -19L-24 -27L-15 -5L-30 -15L-27 -8ZM-17 -33L-5 -28L-1 4ZM1 -29L17 -25L9 -12L13 -22L3 -4Z',ink);
       p('M-48 2L-29 5L-11 -6L-15 6L18 -6L8 15L-10 19L-11 13L-31 17Z',ivory,1.8)
     }
   });
   end();
   at(39+b*6,-60+3*sin(t*3+.4)+s*10,-.05+.22*s-.15*b);
   at(4,5,.69*b+.15*s);p('M-3 3L37 5L24 21L3 19Z',mid,3);p('M6 3L31 4L24 13L6 16Z',wine);
   p('M13 15L16 7L20 14L28 12L35 3L31 16Z',ivory,1.5);end();
   tile('face',-46,-63,96,102,()=>{
     if(bull)p('M-13 -21L-26 -47L-1 -31L5 -54L10 -31Q27 -33 39 -46Q40 -26 18 -16Z',ink,3);
     p('M-22 32L-26 12L-43 11L-30 -7L-41 -31L-16 -22L-8 -39L4 -31L22 -35L32 -11L35 6L14 13L0 9L-4 25L-14 17Z',body,3.4);
     p('M-38 -26L-18 -18L-7 -32L-4 -13L3 -15L8 -6L-4 13L-13 6L-19 19L-24 -2L-36 4L-26 -9Z',hi,1.7);
     p('M-2 -8L-5 -24L8 -26L22 -21L28 -8L30 0L14 6L2 3Z',mid,2);
     p('M-2 -22L16 -26L21 -17L6 -15L2 -12Z',hi);
     p('M-6 -18L17 -10L7 -3L1 -6ZM20 -10L25 -15L29 -6Z',ink);
     p('M1 -13L11 -10L6 -8ZM23 -10L25 -12L26 -8Z',tiger?sky:ivory);
     if(bull){
       p('M-10 -16Q-33 -16 -38 -57L-26 -40L-5 -29L2 -23Z M18 -26Q36 -37 36 -54Q45 -37 30 -19Z',shade,3);
       p('M-34 -46L-25 -34L-8 -26L-8 -22L-25 -28ZM29 -32L36 -44L35 -36L31 -28Z',ivory);
       p('M9 7L17 -5L33 -6L40 5L32 12L21 10Z','#c89882',2.8);
       oval(26,3,3,4,ink);oval(35,2,2,3,ink);
       p('M-22 8L-16 18L-8 5L-10 20L-19 24Z',white,1)
     }else if(pig){
       p('M10 3L20 -7L35 -7L45 1L42 12L21 14Z','#f4896d',3);
       oval(30,4,3,5,shade);oval(40,4,2,4,shade);
       p('M14 10Q-6 16 -9 -8L3 -2L15 -4L13 3ZM41 -6L45 -16L46 -4Z',ivory,2.4);
       p('M-15 -19L-24 -44L-5 -33L8 -51L15 -32L31 -39L26 -22L10 -28Z',gold,2.8);gem(7,-31,6,coral)
     }else{
       p('M-7 -24L-21 -42L-11 -46L1 -35L16 -33L26 -46L34 -40L28 -23L13 -27L8 -20Z',ink,2);
       p('M-15 -38L-8 -41L-1 -30ZM23 -35L28 -42L29 -35Z','#f69066');
       p('M-21 -17L-4 -11L-12 -6L-15 -11ZM-25 -1L4 -4L-17 10ZM-28 -26L-9 -22L-17 -19Z',ink);
       p('M-6 2L15 -6L30 -5L40 3L30 9L26 19L21 9L11 11L6 22L1 8Z',ivory,2.5);
       p('M16 -4L31 -6L28 1L23 4Z',ink);gem(11,-29,6,sky)
     }
   });
   if(o.rage||s){glow(8,-11,16,coral,.4);shine(8,-10,6,white)}
   end();end()
 }
 add('baisuo',209,131,o=>wild(o,0));add('e_heyu',199,126,o=>wild(o,1));add('e_mafu',202,124,o=>wild(o,2));
 add('e_shukui',178,176,o=>{
   const t=o.t,b=o.bite,s=o.cast,br=1.4*sin(2.9*t);
   at(-5,-2);
   for(const j of pairs){
     at(j*15,-40+j*o.mv*sin(o.walk)*5,-j*.18+o.mv*cos(o.walk)*.4);
     tile('greave',-14,-8,40,48,()=>{
       p('M-12 -6L8 -6L7 19L19 28L20 35L-10 35L-8 22Z',shade,3);
       p('M-10 6L7 0L11 13L-6 21Z',brass,2.4);p('M-8 6L9 1L5 5L-9 11ZM-8 28L5 22L14 27L-5 32Z',gold);
     });end()
   }
   at(-4,-76+br+4*b,-.09*s+.12*b);
   at(-26,-3,.04*sin(t*3)+b*.8-.35*s);
   tile('glaive',-27,-86,51,155,()=>{
     line(-11,-63,1,61,8,ink);line(-11,-63,1,61,4,brass);
     p('M-24 -44L-14 -81L-4 -59L-6 -46L19 -48L8 -35L-12 -28Z',sky,3);
     p('M-14 -74L-11 -43L-22 -45Z',white);gem(-11,-40,8,coral);
     p('M-17 -32Q-11 -40 -3 -34L-7 -18L-17 -9L-15 -23L-24 -14Z',wine,2);
     oval(-8,2,11,12,brass,3);line(-18,-1,0,-3,3,gold)
   });end();
   tile('plastron',-47,-39,84,88,()=>{
     p('M-25 -18L-4 -26L21 -19L18 12L31 38L12 36L0 44L-22 34L-38 37L-25 11Z',shade,3.5);
     p('M-23 -14L2 -21L22 -12L19 5L-7 12L-25 5Z',wine,2);
     p('M-23 -13L-4 -5L19 -14L16 -7L-5 4L-19 -3Z',gold);
     p('M-39 -4L-43 -21L-29 -32L-7 -26L-12 -8L-30 2Z',brass,3);
     p('M-41 -20L-28 -29L-11 -25L-24 -23L-40 -13ZM-23 15L12 6L15 13L-27 21Z',gold);
     p('M-25 24L-7 19L-6 33L-31 30ZM-3 18L15 15L22 32L1 36Z',rust,1.6);
     gem(-26,-16,7,coral)
   });
   at(4,-41,.05*sin(t*2.9)-.18*s+.18*b);
   tile('helmet',-46,-54,86,84,()=>{
     p('M-24 -9L-18 -27L5 -30L21 -18L30 3L19 21L8 27L-15 18L-31 20Z',ink,3);
     p('M-15 -10L20 -13L26 6L17 16L4 16L-11 8Z','#a44535',2);
     p('M-11 -8L9 -3L21 -10L18 2L10 4L6 2L-3 4Z',ink);
     p('M-6 -6L6 -2L1 0ZM13 -3L18 -6L18 -2Z',ivory);
     p('M-3 8L1 -1L5 10L12 13L19 7L24 0L24 16L7 21L0 17Z',ivory,1.9);
     p('M-29 -1L-40 -37L-18 -28L-3 -49L10 -31L25 -39L27 -12L12 -7L1 -13L-14 -10L-13 10L-25 16Z',brass,3);
     p('M-37 -33L-22 -18L-16 -27L-7 -22L-4 -43L6 -29L5 -19L20 -32L22 -21L8 -12L-9 -18L-22 -10Z',gold);
     gem(2,-24,7,coral)
   });end();
   at(33+15*b,-1-s*7,.16-.27*b);
   tile('tower',-30,-43,67,97,()=>{
     p('M-26 -24L6 -39L33 -21L31 16L6 47L-23 18Z',gold,3.5);
     p('M-21 -20L6 -32L28 -17L25 13L6 39L-17 14Z',wine,2.6);
     p('M-15 -18L6 -28L23 -15L6 -10L-11 4L-3 14L7 10L13 2L5 -4L0 0L5 5L11 2L6 9L-2 8L-6 2L0 -9L12 -11L20 -1L19 13L6 30L3 18L-13 12Z',brass,1.5);
     gem(6,0,12,coral)
   });
   if(s)shine(5,1,13*s);end();end();end()
 });
})();

/* 潜渊只留水纹，不能显示已经潜下的怪物。 */
function m4Swirl(c,X,Y,Z,t) {
  c.strokeStyle = 'rgba(120,180,230,.55)'; c.lineWidth = 2; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(X, Y, (16 + i * 13) * Z, (16 + i * 13) * Z * KY, 0, t * 3 + i * 2, t * 3 + i * 2 + 4.2); c.stroke() }
  if (typeof KH_DETAIL === 'undefined' || KH_DETAIL) {
    c.save(); c.translate(X,Y); c.scale(Z,Z*KY);
    c.fillStyle='rgba(28,66,106,.32)';
    c.beginPath(); c.ellipse(0,0,39,39,0,0,TAU); c.fill();
    for(let i=0;i<3;i++){
      const p=t*3+i*2, r=16+i*13;
      c.beginPath(); c.arc(0,0,r-1.8,p+.04,p+.74);
      c.lineWidth=2.4; c.strokeStyle='rgba(197,240,255,.73)'; c.stroke();
      c.beginPath(); c.arc(0,0,r-5,p+.94,p+1.54);
      c.lineWidth=1.7; c.strokeStyle='rgba(56,123,173,.72)'; c.stroke();
    }
    c.rotate(t*1.88);
    for(let j=0;j<3;j++){
      c.rotate(TAU/3);
      c.beginPath();c.moveTo(-8,-36);c.bezierCurveTo(38,-43,54,2,19,16);c.quadraticCurveTo(46,-6,23,-24);c.lineTo(28,-17);c.quadraticCurveTo(17,-33,-8,-36);c.fillStyle='rgba(118,202,233,.56)';c.fill();
      c.beginPath();c.moveTo(32,2);c.quadraticCurveTo(29,15,17,16);c.strokeStyle='#cdeffc';c.lineWidth=1.6;c.stroke();
      c.beginPath();c.arc(27,19,1.9,0,TAU);c.fillStyle='#8cdbfc';c.fill()
    }
    c.restore()
  }
}
