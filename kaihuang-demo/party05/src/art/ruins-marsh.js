// 星陨遗迹、凶水泽。从脚底起画，保留动作骨架的出手时机与特效锚点。
(()=>{
 const {p,oval,at,end,tile,gem,shine,line,glow}=khBestiary;
 const {sin,cos,max,min,abs,PI}=Math, signs=[-1,1];
 const ink='#171323',shade='#262237',night='#3e3548',auburn='#6b3033',rust='#96322c',red='#df3c23',flame='#ff8730',sun='#ffe271',cream='#fff3cb',snow='#fffff5',gold='#df9d38',copper='#91552d',pearl='#c5bec5',sea='#24758e',ice='#87fff0';
 // 碎星巨像。星骸托住几块浮岩，落拳先抬肩，较重的拳甲随后转动。
 function stoneCore(){
   p('M-31 -38L-9 -48L11 -46L36 -33L32 -11L25 10L9 22L-19 17L-33 -3L-39 -24Z',shade,3);
   p('M-32 -36L-17 -46L-7 -40L3 -43L19 -43L31 -32L22 -18L-17 7L-35 -14Z','#495370');
   p('M-28 -35L-35 -17L-17 -6L-21 -20L-2 -33Z','#8187a1');
   p('M-34 -30L-27 -38L-10 -35L-18 -32Z M-34 -24L-32 -15L-27 -14Z',pearl);
   for(const d of signs){
     at(0,0,0,d,1);
     p('M4 7L18 1L30 -14L24 4L6 14Z M5 16L23 8L18 18L6 21Z','#747591',2);
     p('M5 9L19 2L25 -4L20 4L5 11Z M6 17L20 11L17 14L6 19Z','#aad0ea');
     p('M11 -9L29 -28L40 -26L31 -14L31 -19L14 -4Z',copper,2);
     p('M13 -10L30 -26L37 -25L31 -23Z',sun);
     end()
   }
   p('M-18 -15L0 -35L17 -26L24 -12L11 2L-3 6Z',ink,2);
   p('M-12 -18L2 -30L18 -16L9 -4L0 2L-10 -8Z','#324c9f');
   p('M3 -34L9 -22L22 -16L10 -10L4 4L-3 -9L-16 -14L-3 -20Z',gold,2);
   p('M3 -30L7 -20L19 -16L8 -11L4 0L-1 -11L-12 -14L-1 -18Z','#528cf8',1.5);
   p('M3 -30L1 -14L-12 -14L-1 -18ZM19 -16L1 -14L4 0L8 -11Z',ice);
   p('M3 -24L6 -18L13 -16L6 -13L4 -7L1 -12L-6 -15L1 -17Z',snow)
 }
 function basalt(){
   p('M-25 -10L-25 -20L-12 -31L8 -32L21 -21L25 -7L16 7L12 19L-3 24L-14 14L-21 10Z','#373854',3);
   p('M-24 -17L-12 -29L8 -30L19 -20L3 -15L-10 -8Z','#a1a6bc');
   p('M-18 -21L-10 -29L6 -30L-8 -26Z M4 -16L13 -23L18 -20Z',snow);
   p('M-23 -16L-12 -8L-16 7L-21 3Z M-9 -7L3 -13L5 12L-12 9Z','#666d88');
   p('M5 -13L18 -18L24 -5L13 5Z',shade);
   p('M-2 -17L2 -6L14 -15L25 -13L25 -6L13 2L-8 -5Z',ink,1.4);
   p('M-3 -10L9 -5L10 -1L0 -4Z M22 -10L15 -4L16 -1L22 -6Z',ice);
   p('M-2 -11L8 -6L1 -7Z M18 -6L23 -11L20 -6Z',snow);
   p('M11 -32L17 -24L15 -16L10 -11L6 -21Z',gold,2);
   p('M11 -28L13 -21L10 -16L9 -21Z',ice);
   p('M8 -3L13 -8L16 5L13 10L6 6Z',pearl,1.5);
   p('M-9 0L2 9L9 11L19 5L16 15L5 21L-8 13Z','#63657c',2);
   p('M-8 2L5 13L14 10L9 15L4 16L-6 9Z',gold);
   p('M-20 -13L-11 -16L-8 -24L-3 -22L-2 -26L-2 -19L-6 -20L-8 -14L-18 -9Z','#27304d');
   p('M-15 -13L-9 -15L-7 -20L-8 -13Z',ice)
 }
 function quartz(x,y,k,a){
   at(x,y,a,k);
   p('M-6 -3L-5 -23L0 -35L6 -17L7 0L-2 3Z','#4e56b6',2);
   p('M-5 -22L0 -35L2 -12L-2 -4L-4 -17Z','#79c4ff');
   p('M-4 -14L0 -33L-5 -23Z M2 -15L3 -27L5 -17Z',snow);end()
 }
 function pauldron(){
   quartz(-8,-8,.87,-.11);quartz(6,-8,1.17,.32);quartz(17,-1,.84,.88);
   p('M-24 4L-19 -11L-6 -22L12 -20L28 -9L33 8L24 20L15 16L5 24L-19 15Z',shade,3);
   p('M-18 -9L-5 -20L12 -18L26 -8L6 -7Z','#aaaec5');
   p('M-20 -4L-19 -9L6 -6L24 -7L30 6L14 13L-5 13Z','#676c8a');
   p('M-23 3L-17 9L4 13L23 8L32 1L30 10L9 20L-15 17Z',copper,2);
   p('M-18 9L1 13L25 7L5 16L-12 13Z',sun);
   p('M-13 -11L-5 -19L6 -18L-3 -16Z M19 -7L25 -8L29 2Z','#ebf0fa');
   p('M-9 -14L3 -14L15 -1L7 12L-6 11L-15 0Z',shade,2);gem(0,-1,7,ice);
 }
 function gauntlet(){
   p('M-17 -21L-5 -24L14 -22L23 -11L21 20L9 28L-13 25L-24 16L-24 1Z','#3e3e5a',3);
   p('M-16 -19L-6 -23L9 -22L19 -16L-4 -11L-21 -1Z','#9fa8c6');
   p('M-22 1L-3 -9L17 -12L20 -7L0 -4L-24 9Z',gold,2);
   p('M-20 1L-2 -8L14 -11L0 -7Z',cream);
   p('M-17 -14L-1 -19L17 -16L-3 -14Z',ice);
   for(let i=-1;i<2;i++){
     at(i*11-3,14-4*i,-.08);
     p('M-6 -6L-1 -10L6 -9L6 5L3 10L-5 8Z','#636786',2);
     p('M-5 -6L-2 -9L5 -8L1 -5L-3 -1Z','#c6cfef');end()
   }
   p('M17 -3L26 1L25 14L15 19L8 12L8 5Z','#8584a1',2.3);
   p('M17 -1L23 1L14 7L11 6Z',pearl)
 }
 function boot(){
   p('M-14 -49L11 -53L16 -40L12 -18L23 -14L28 -2L-16 -2L-20 -14L-16 -27Z',shade,3);
   p('M-19 -16L-9 -24L7 -19L13 -27L14 -37L-13 -36Z','#696d83');
   p('M-15 -22L-11 -32L6 -29L14 -35L10 -26L1 -23Z','#b7c2ea');
   p('M-12 -13L5 -17L22 -13L25 -6L-9 -5Z','#555976',2);
   p('M-17 -14L3 -18L17 -15L8 -12L-8 -10Z','#a5a6c0');
   gem(-3,-31,5,ice)
 }
 khBestiary.add('golem',206,193,o=>{
   const {t,mv,walk,bite,cast,actor:u,dead,rage}=o,pulse=sin(t*2.5),sw=sin(walk*.55)*mv,q=u?.bc?.id;
   const charge=q==='summon'||q==='beam'?0:cast, color=rage?'#ff5125':'#57deff';
   for(const d of signs){
     at(21*d+sw*d*8,d>0?-5:0,d*sw*.14,1,d>0?.94:1);
     tile('boot',-24,-57,56,59,boot);end()
   }
   at(0,-60+dead*18,-.04*charge+.08*bite+.06*cast*(q==='beam'));
   tile('hip',-37,-30,74,54,()=>{
     p('M-30 -17L-3 -27L34 -19L31 3L12 19L-21 14L-33 4Z','#474967',3);
     p('M-33 -15L1 -12L33 -19L32 -8L4 -1L-30 -6Z',gold,2);
     p('M-33 -14L-11 -11L5 -11L-16 -9Z',cream);
     p('M-11 -9L6 -13L17 -8L10 13L1 22L-7 11Z',night,2);gem(3,2,8,ice)
   });
   at(0,-35+pulse*2+(q==='summon'?10:0));
   const sweep=u?.act==='cleave'?Math.max(0,sin(PI*min(1,(u.actT||0)/1.4))):0;
   const fist=(d,behind)=>{
     const lift=max(charge*(.88-.12*d),d<0?bite:0,.9*sweep);
     const angle=d*(-.1-.14*charge+.14*sin(t*2))+sw*.20;
     const forward=d<0&&bite>charge?bite:0;
     at(d*(47+7*charge),-18+pulse*d*2,angle,d,1);
     if(behind){tile('upper',-20,-14,45,55,()=>{
       p('M-17 9L2 -10L18 0L21 29L4 38L-14 30Z','#393b53',3);
       p('M-11 27L10 23L19 18L20 24L4 32Z','#97bde8')
     });
     end();return}
     at(11+5*charge-26*forward,50+3*sin(t*3+d)-lift*(55+22*charge),
        .11+lift*(2.7*charge+1.32*forward)+sweep*.85);

     tile('fist',-29,-29,61,62,gauntlet);end();end()
   };
   for(const d of signs)fist(d,true);
   tile('core',-46,-54,88,83,stoneCore);
   for(const d of signs){
     at(d*42,-25+sin(t*2.8+d)*2-charge*3,.09*d*pulse,d,1);
     tile('spines',-30,-57,72,85,pauldron);end()
   }
   at(5+3*bite,-57+sin(2*t)*1.5,.05*pulse+.13*bite-.13*charge);
   tile('mask',-29,-38,60,66,basalt);
if(G?.tw)twBossArt.eyes(o);
   if(rage)p('M-3 -10L9 -5L10 -1L0 -4Z M22 -10L15 -4L16 -1L22 -6Z',flame);end();
   if(G?.tw)twBossArt.pulse(o,color);else{glow(3,-16,27+cast*16,color,.3+.12*pulse+cast*.37);shine(3,-16,6+cast*12+2*sin(5*t),rage?sun:snow);}
   fist(1);fist(-1);
   if(charge>.05)for(const d of signs)glow(d*70,-40,22,color,charge*.28);
   if(!o.low)for(let i=0;i<4;i++){const a=t*(.74+cast)+1.57*i;at(89*sin(a),-30+33*cos(a),a,.25+.055*i);quartz(0,0,1,.4);end()}
   end();end()
 });
 // 朱厌。霜鬃、缠铜、赤掌。前后手跟随抡臂角，吼叫时下颚打开。
 function bracer(){
   p('M-16 -23L11 -25L18 -9L25 8L17 27L-13 28L-23 12L-18 4L-25 0Z','#682127',3);
   p('M-22 -15L-9 -25L13 -23L18 -7L8 -1L-18 3L-20 -5L-14 -13Z',shade,2);
   p('M-20 -13L-18 -19L-5 -22L8 -19L-8 -16L-11 -9Z',copper);
   p('M-20 -10L9 -18L15 -17L17 -9L-20 1Z',gold,2);
   p('M-19 -9L12 -17L-15 -6Z',cream);
   for(let j=0;j<3;j++){
     at(-11+11*j,16-2*j,.11);
     p('M-6 -8L1 -13L7 -10L7 8L-1 11L-6 7Z','#ae2f2b',1.8);
     p('M-5 -7L1 -11L6 -9L5 0L0 2L-5 1Z',red);
     p('M-5 -6L1 -10L5 -7L0 -7L-4 -4Z','#ff9263');end()
   }
   p('M18 -1L25 6L22 15L12 20L7 14L9 6Z',red,2);
   p('M10 7L18 0L21 6L16 4Z',flame)
 }
 function mane(){
   p('M-18 -12L-39 -27L-34 -12L-46 -16L-35 -5L-43 1L-29 4L-32 14L-21 11L-16 24L-10 19L-3 28L19 16L29 6L23 -4L32 -8L21 -19L24 -26L10 -23L8 -32L-4 -26L-26 -32Z','#c99875',3);
   p('M-23 -27L-7 -18L9 -29L8 -22L21 -24L12 -14L-5 3L-14 2L-9 12L-20 7L-23 10L-29 -1L-37 0L-30 -7L-37 -20L-19 -9Z',cream);
   p('M-26 -25L-2 -17L7 -27L4 -19L14 -22L11 -14L-8 -1L-18 -4L-27 -12L-15 -10Z',snow);
   p('M-19 2L-14 19L-9 11L-5 18L-2 14L8 21L2 27L-9 22L-14 25L-20 14L-26 22L-27 10L-33 12L-31 -3Z',cream,1.5);
   p('M-18 6L-17 15L-26 14L-23 9Z M-13 14L-3 19L-6 23L-14 19Z',snow);
   p('M-27 -29L-9 -21L-13 -26L1 -20L-9 -16Z',red);
   p('M-15 -11Q4 -24 17 -17L28 -7L23 2L30 6L25 10L15 8L5 17L-8 7L-19 3Z','#73362e',2.5);
   p('M-18 -14L1 -10L6 2L18 -14L26 -11L21 -6L24 2L7 14L-7 6L-8 -1Z',ink);
   p('M-8 -6L5 -2L2 2L-5 0Z M17 -4L22 -8L21 -3L16 0Z',sun);
   p('M-15 -15L3 -12L10 -2L-7 -8Z M10 -3L16 -15L23 -16L20 -11Z',red,1.5);
   p('M-15 -15L2 -12L5 -8L-5 -12Z M16 -13L23 -16L19 -12Z',flame);
   p('M-6 7L4 4L13 3L20 0L31 3L30 10L23 10L21 15L16 11L4 11L0 16Z','#f5985b',2);
   p('M10 6L16 2L23 1L29 5L25 9L14 10Z',ink);
   p('M-3 8L4 10L3 19Z M22 10L28 8L26 18Z',cream,1.3);
   p('M-14 -3Q-27 -14 -28 -3Q-26 6 -16 6Z',rust,2);
   p('M-22 1L-20 -3L-26 -4Z',flame);
   oval(-20,7,3.3,5,null,2,gold)
 }
 khBestiary.add('badger',202,154,o=>{
   const {t,bite,mv,walk,cast,bs}=o,s=sin(t*3.3),step=mv*sin(walk);
   for(const d of signs){
     at(d*21+step*d*9,-3-(1+d)*2-max(0,step*d*7),.12*step*d);
     tile('foot',-21,-48,50,52,()=>{
       p('M-15 -9L-16 -29L-12 -42L11 -41L17 -26L9 -12L23 -6L22 1L-11 2Z','#452433',2.5);
       p('M-14 -31L-1 -37L12 -26L-1 -26L-6 -19Z','#854532');
       p('M-13 -6L-2 -14L23 -9L26 -2L24 0L-10 1Z',red,2);
       p('M8 -11L13 -6L13 1L10 -5L4 -9Z M19 -8L21 1L16 -7Z',auburn)
     });end()
   }
   at(-5+step*3,-68+1.8*s-abs(step)*3,.025*sin(t*2.1)+.09*bite);
   const arm=d=>{
     const front=d<0,q=front?bs.arm:bs.arm2;
     let ang=d*(.29+.05*sin(3*t+d)+cast*.43)+.14*step;
     if(q){const theta=PI*.5-q[0]-ang;ang+=Math.atan2(sin(theta),cos(theta))*(q[2]??1)}
     if(bs.gesture==='捶胸')ang=-d*(1.3+.6*sin(22*t+d));
     at(d*39,-7,-ang,d,1);
     tile('arm',-26,-28,59,77,()=>{
       p('M-20 -9L-9 -22L11 -22L26 -9L29 14L23 13L27 25L18 24L22 34L-2 44L-16 27L-14 21L-21 23L-17 7L-24 6Z','#532838',3);
       p('M-20 -9L-8 -20L13 -17L20 -9L23 7L9 1L12 9L-4 4L-12 14L-11 4Z','#894333');
       p('M-18 -11L-9 -20L8 -20L19 -10L7 -14L1 -8L-5 -12L-7 -9Z','#cf7350');
       p('M20 -3L27 7L23 6L23 15L10 8L17 9Z',rust);
       p('M-9 -6L-7 1L-2 -3L-4 6L5 -1L4 4L15 -2L22 4L14 1L8 6L-1 12L-3 9L-12 12L-9 5L-15 6Z','#b95932');
     p('M-15 23L-1 15L-5 24L11 16L6 30L-4 34Z','#371f2a')
     });
     at(8,43-4*cast+1.7*s,.08+.22*bite);
     tile('wrist',-29,-28,60,61,bracer);end();end()
   };
   arm(1);
   tile('chest',-47,-49,95,97,()=>{
     p('M-35 -19L-40 -36L-22 -34L-13 -46L10 -39L25 -45L23 -34L42 -33L37 -16L32 21L22 43L-17 45L-34 20L-42 5Z','#442033',3);
     p('M-27 -16L-7 -30L15 -25L35 -8L27 19L12 35L-12 30L-20 8Z','#894838',2);
     p('M-20 -11L2 -12L9 3L20 -5L31 -3L26 10L12 9L9 16L-12 8Z','#d67847');
     p('M-18 11L-10 18L-15 16L-11 22L-22 18Z M27 12L18 22L23 22L18 26L27 21Z',copper);
     p('M-21 3L-8 8L2 6L4 -1L5 -5L11 7L17 4L29 -2L24 7L8 13L4 16L-1 11L-15 9Z','#bc613b');
     p('M-15 13L8 19L25 12L13 23L4 23Z','#48212c');
     p('M-34 -24L1 -1L31 -19L12 7L1 9Z',gold,2);gem(4,9,7,red)
   });
   arm(-1);
   at(18,-40+1.9*sin(2.4*t),-.12*cast-.09*bite+.04*s);
   at(4,6+7*bite,.42*bite);
   tile('jaw',-12,-9,44,33,()=>{
     p('M-6 -5L23 -3L25 12L18 20L4 21L-8 11Z','#3d1221',2);
     p('M-5 9L9 16L22 10L29 2L28 15L18 21L2 20Z','#e88658',2);
     p('M0 10L10 9L19 14L7 14Z','#e05451');
     p('M3 15L8 17L3 5Z M19 14L25 13L24 4Z',cream,1)
   });end();
   tile('face',-51,-37,89,70,mane);
if(G?.tw)twBossArt.gaze(o);
   if(o.rage)glow(6,-5,20,red,.46);end();end()
 });
 // 诸怀。两对不同曲线的牛角，鼻烟、摆尾及交错行步。
 function oxHead(){
   for(const d of signs){
     at(3,-8,0,d,1);
     p('M4 -8Q6 -30 15 -36L24 -55L23 -30L17 -9Z','#b98452',2.5);
     p('M7 -13L14 -33L21 -45L15 -23Z',cream);
     p('M14 -9Q37 -12 46 -36L42 -14L26 0L11 6Z',pearl,3);
     p('M22 -8L37 -20L44 -28L39 -15Z',cream);
     p('M17 -13L23 -13L26 -4L20 2L14 -2Z',gold,1.5);
     p('M18 3L35 -4Q34 13 18 13Z',auburn,2);
     p('M23 5L32 0L27 7Z',red);end()
   }
   p('M-30 -12L-19 -25L-16 -33L-2 -27L12 -34L10 -27L22 -24L29 -12L24 10L27 21L16 29L-7 29L-24 18L-35 23L-30 9L-39 10Z','#542837',3);
   p('M-32 -4L-16 -27L1 -22L14 -26L21 -15L5 -6L-1 9L-9 -4L-24 4L-20 -3Z','#965443');
   p('M-22 -17L-8 -28L3 -22L16 -29L4 -14L-1 -20Z','#d78c56');
   p('M-23 -5L3 3L13 3L26 -8L23 6L17 18L-10 17Z',ink);
   p('M-12 1L1 6L-8 8Z M23 1L18 9L14 7Z',sun,1,flame);
   p('M-28 -14L-8 -10L2 2L-15 -5L-12 -1L-23 -5Z M12 2L18 -12L28 -14L20 -4Z',red,1.5);
   p('M-22 -10L-8 -6L-4 -3Z M16 -5L20 -11L25 -12Z',flame);
   gem(6,-7,7,red);
   p('M-12 10L-3 14L6 0L16 10L23 12L27 20L23 28L10 31L-6 27L-15 19Z','#aa6a50',2.2);
   p('M-12 16L-3 14L10 11L21 12L25 20L7 16L-4 19L-11 22Z','#e2a76c');
   p('M-8 18L-2 17L5 23L-4 23Z M18 23L21 17L25 19L23 24Z',ink);
   oval(11,28,7,8,null,4,ink);oval(11,28,7,8,null,2.5,gold)
 }
 function oxLeg(){
   p('M-19 -57L11 -48L18 -37L14 -21L9 -18L10 -11L17 -4L15 1L-12 0L-10 -16L-16 -24L-15 -43Z',shade,3);
   p('M-15 -54L10 -45L13 -34L-2 -28L-11 -30L-9 -36Z','#804333');
   p('M-13 -23L10 -25L8 -17L-8 -13Z',copper,2);p('M-11 -23L8 -24L-4 -19Z',sun);
   p('M-8 -11L7 -14L16 -2L9 -3L1 -9L4 -4L-10 -3Z','#71506a')
 }
 khBestiary.add('tusk',248,157,o=>{
   const {t,bite,cast,walk,mv,actor:u}=o,sw=sin(walk*.85)*mv,anger=max(bite,cast),bob=sin(t*2.7)*1.8;
   for(const d of [1,-1]){
     for(const f of signs){
       const v=d*f*sw;
       at(f*43-14+d*13+v*12,-3-(d+1)*3-max(v,0)*6,.14*v,.94,1);
       tile('hoof',-22,-61,43,66,oxLeg);end()
     }
     if(d<0)break;
     at(-13,-73+bob+3*abs(sw),.05*sw+.13*anger);
     at(-48,-12,sin(t*3.5)*.35);
     tile('tail',-54,-39,57,63,()=>{
       p('M-2 -1Q-26 8 -40 -18Q-35 19 -1 6Z',auburn,2);
       p('M-35 -8L-48 -17L-47 -35L-40 -26L-36 -29L-31 -19Z',rust,2);
       p('M-34 -14L-42 -22L-46 -31L-37 -23Z',flame)
     });end();
     tile('bull',-69,-60,145,106,()=>{
       p('M-62 -12L-50 -26L-15 -29L-21 -48L-5 -41L1 -53L11 -47L22 -55L32 -43L51 -37L69 -21L65 13L55 31L44 41L30 32L-8 31L-42 21L-55 31L-61 8Z','#4f2b36',3);
       p('M-60 -9L-47 -25L-15 -27L-2 -17L-13 -38L5 -32L13 -43L28 -42L45 -36L41 -8L22 4L-31 6L-46 -3L-52 18Z','#935443');
       p('M-50 -22L-28 -25L-9 -15L-21 -19L-40 -18Z M-14 -42L3 -37L6 -45L17 -43L23 -53L31 -42L24 -45L14 -38Z','#d39967');
       p('M-23 -22L-15 -22L-4 -3L-14 -9L-15 -4L-21 -7L-13 11L-29 -9L-26 -10L-32 -17L-19 -12Z M-5 -32L2 -29L18 5L4 -3L9 16L-11 -13L-3 -9Z',red,1.6);
       p('M-22 -15L-14 -11L-21 -12L-20 -7Z M-6 -28L3 -21L14 0L5 -10Z',sun);
       p('M-51 10L-24 12L-6 24L25 19L36 35L15 30L-9 31Z',shade)
     });
     at(66,-8+6*anger,.15*sin(t*1.5)+.37*cast-.32*bite);
     tile('ox',-48,-67,106,109,oxHead);
     if(!o.low)for(const a of [-4,20]){
       const q=(t*1.4+a*.12+1)%1;
       oval(a+q*15,21+q*14,1+q*6,2+q*4,'rgba(239,196,129,'+(.43-.42*q)+')')
     }
     end();end()
   }
 });
 // 三只鸟共用关节，分别绘制翼骨、飞羽、冠羽与喙。近战的钦䲹收爪，鼓振翅甩出金翎。
 function quill(x,y,a,k,f,m,l,spots=false){
   at(x,y,a,k);
   p('M-2 -3Q14 -12 37 -1L29 0L34 2Q13 11 0 4Z',f,1.75);
   p('M0 -1Q13 -9 32 -2L18 -1L12 2L3 3Z',m);
   p('M3 -1L15 -4L29 -2L14 -2Z',l);
   if(spots){
     p('M15 1L23 -4L28 0L22 4Z',ink);
     p('M19 1L23 -2L26 0L22 2Z',red)
   }
   end()
 }
 const fireWing=['#125573','#30bbbf','#b7ffe9'],ashWing=['#3a2c45','#89666a','#ead4b4'],goldWing=['#9f3b21','#ee9a24','#ffef99'];
 function nearWing(k){
   const col=[fireWing,ashWing,goldWing][k];
   if(!k){
     p('M0 7Q-24 21 -55 15Q-38 9 -38 5L-75 0L-62 -4Q-85 -18 -85 -33L-71 -27Q-89 -40 -89 -57L-65 -41L-69 -58L-38 -43L-32 -50L-10 -31Q7 -22 0 7Z',red,3);
     p('M-48 9L-23 3L-65 -1L-52 -6L-80 -25L-60 -19L-85 -49L-57 -34L-66 -53L-27 -29L-7 -2Z',flame);
     p('M-30 4L-45 8L-19 5L-39 -5L-52 -6L-42 -10L-65 -24L-46 -19L-69 -38L-43 -26L-54 -39L-19 -24Z',sun);
     for(let j=0;j<5;j++)quill(-6,-1-j*4,PI+.28*j-.23,1.25+.3*sin(j*.83),...col);
     p('M-7 10L-36 11L-21 -1L-46 -8L-30 -13L-50 -31L-21 -22L-33 -36Q2 -29 5 1Z',col[0],2);
     p('M-3 2L-28 5L-18 -2L-35 -10L-20 -10L-43 -28L-15 -15L-22 -25L-8 -19L0 -12Z',col[1]);
     p('M-14 -20L-4 -10L-23 -18L-6 -4L-19 1L-2 0L-1 -11Z',col[2])
   }else{
     p('M0 5L-20 10L-51 -3L-75 -28L-59 -28L-74 -55L-52 -42L-51 -58L-40 -45L-20 -56L0 -24Z',col[0],3);
     if(k===1)for(let i=0;i<6;i++)quill(-15+2.9*i,-1-6*i,PI+.08+.22*i,1.72-.086*i,...col);
     else for(let i=0;i<5;i++)quill(-17+3*i,-2-5*i,PI+.14+.26*i,1.14+.67*sin(i*.87),...col,true);
     for(let i=0;i<4;i++)quill(-7+2*i,1-6*i,PI+.19+.29*i,1.03,...(k===1?['#694348','#b9a39a',cream]:goldWing));
     p('M3 6Q-20 13 -34 -4L-22 -4L-39 -19L-22 -16L-26 -33L-11 -26L-10 -40Q12 -27 6 -7Z',col[0],2.5);
     p('M5 1L-17 3L-27 -2L-12 -2L-27 -15L-15 -11L-20 -25L-8 -16L-6 -34L3 -18Z',col[1]);
     p('M-3 -25L1 -11L-15 -18L-5 -7L-15 -6L2 -3L3 -15Z',col[2]);
     if(k===1)p('M-11 -10L-3 -7L-8 -18L1 -14L-2 -20L5 -16L1 1L-16 0Z',red,1.5);
     else gem(-7,-9,7,red)
   }
 }
 function avianFace(k){
   if(!k){
     p('M-10 9Q-24 6 -35 -2L-27 -3Q-42 -10 -48 -29L-22 -16L-25 -27L-10 -22L-4 -31L9 -18L1 -10Z',rust,2.3);
     p('M-21 0L-37 -13L-28 -10L-44 -25L-13 -13L-19 -21L-8 -16L-4 -24L3 -13Z',flame);
     p('M-13 -4L-31 -15L-11 -10L-16 -15L-6 -12L-3 -20L-1 -6Z',sun);
     p('M-24 3Q-11 -18 2 -15L16 -9L17 2L24 8L10 10L4 19L-17 22L-9 15L-22 14L-14 6Z','#106477',2.5);
     p('M-19 2L-6 -11L11 -11L-4 -2L-14 3L-6 5L-16 11L-3 10L-8 17L7 10L9 -4Z','#85ffcb');
     p('M-13 -9L3 -12L12 -6L8 5Z',red,1.4);
     p('M8 1L14 -5L45 11L11 8Z',cream,2);
     p('M12 4L18 1L37 9Z',snow)
   }else if(k===1){
     p('M-9 -16L-28 -20L-20 -11L-36 -9L-26 0L-37 5L-25 10L-31 19L-15 19L-16 30L5 22L16 25L20 6L26 -3L13 -16L3 -21Z',pearl,3);
     p('M-29 -7L-16 -9L-21 -15L-6 -12L5 -17L14 -13L22 -3L10 -7L7 5L11 20L5 14L-10 23L-7 12L-25 16L-17 7L-30 5L-19 1Z',cream);
     p('M-22 -6L-8 -8L11 -12L16 -10L3 -6L3 3L-8 3L-19 10L-13 2Z',shade,1.5);
     p('M-24 -5L-7 -10L9 -7L14 -2L-3 -4L-12 -3Z',rust,1.5);
     p('M11 1Q42 -1 36 24Q28 15 22 16L11 12L6 7Z',rust,2.6);
     p('M10 5Q34 0 35 19L27 12L13 11Z',flame);
     p('M12 4L26 5L30 9L23 7L10 7Z',sun)
   }else{
     p('M-14 -4Q-32 -12 -35 -27L-16 -17L-20 -35L-6 -24L-2 -36L6 -16L14 -20L12 -7Z',red,2.5);
     p('M-12 -11L-27 -21L-10 -15L-16 -27L-4 -18L-2 -28L2 -9Z',sun);
     p('M-10 -11L6 -16L16 -11L23 -2L15 7L11 22L4 15L-4 26L-6 15L-25 16L-20 9L-32 3Z',copper,2);
     p('M-20 4L-9 -10L7 -13L18 -4L2 -5L10 13L3 10L-4 19L-4 12L-15 14L-10 5Z',cream);
     p('M-20 3L-8 -3L-13 -10L12 -5L7 3L-11 4Z',red,2);gem(4,-11,5,sun);
     p('M12 0L18 -4L40 5L17 8L11 12L6 7Z',ink,2);
     p('M15 1L18 -2L35 4L17 3Z',gold)
   }
   p('M-10 -5L9 -1L4 5L-4 4Z',ink,1.8);
   p('M-5 -2L6 0L2 3L-1 2Z',sun);
   oval(2,.6,1,1.65,ink);
   shine(0,0,1.5,snow)
 }
 function bird(k,o){
   const {t,cast,bs,bite,actor:u}=o,down=u?.down>0,armour=u?.guardK>0,flap=sin(t*(k?6.3:7)),sw=sin(t*2.9),dive=bs.st==='dive'||bs.st==='peck',col=[fireWing,ashWing,goldWing][k];
   const up=down?-.82:armour?-.39:cast*.68+flap*(k?.43:.36),y=k?-67+5*flap:-60+sw*2;
   at(k?10:7,y);
   at(8,-10,-up*.58-.08,-.86,.87);tile('wing',-96,-91,110,114,()=>nearWing(k));end();
   if(!k) {
     at(-9,8,.05*sw-.08*bite);
     tile('leg',-20,-3,56,58,()=>{
       p('M-7 0L5 0L-4 24L3 41L17 41L26 48L4 46L-6 50L-4 45L-15 46L-9 42L-3 41L-11 23Z',gold,2);
       p('M-4 2L1 3L-7 21Z M-7 26L1 41L-2 40Z',cream)
     });end()
   }else for(const d of signs){
     at(5+d*13,11+sin(t*3.4+d)*2,-.23-.28*bite,d===1?.8:.96);
     tile('claw',-17,-6,49,49,()=>{
       p('M-11 -3L6 0L7 14L18 16L27 24L26 31L16 24L10 24L15 31L12 36L7 29L0 26L-7 29L-11 36L-12 23L-6 16Z',gold,2);
       p('M-10 24L-5 21L-9 33Z M8 28L13 29L12 34Z M19 21L25 23L25 28Z',snow,1.2)
     });end()
   }
   at(-21,3,.1*sw+(k===2?-.13:0));
   tile('tail',-92,-29,100,76,()=>{
     if(k===2) {
       for(let i=0;i<3;i++){
         at(-6,1,.28-i*.27);
         p('M5 -7Q-58 -10 -81 22Q-41 17 -15 8L7 6Z',rust,2);
         p('M-2 -5Q-41 -6 -76 20L-31 9L2 1Z',flame);
         p('M-10 -2L-29 3L-69 18L-36 3Z',sun);gem(-57,13,5,red);end()
       }
     }else for(let i=0;i<4;i++)quill(-i*2,0,PI-.53+.26*i,1.35+.69*sin(i*.9),...(k?col:[red,flame,sun]),k===1)
   });end();
   tile('body',-46,-40,98,84,()=>{
     p('M-41 8Q-14 -24 14 -28L36 -35L46 -3L28 24L6 37L7 28L-13 30L-9 25Z',col[0],3);
     p('M-19 4L3 -20L34 -30L41 -2L29 18L12 30L14 21L-4 26L2 20Z',col[1]);
     p('M-5 -8L28 -15L30 5L18 22L18 12L5 16L9 8Z',col[2]);
     if(!k)p('M10 -13L25 -32L17 -9L8 -4L14 10L-12 -3Z',red,1.3);
     else p('M-2 2L9 4L26 -5L38 -14L29 6L17 17L10 11L0 12Z',cream,1.4);
     gem(10,16,6,k===1?red:ice)
   });
   at(40+8*bite,-24+sw*2+(dive?9:0),-.25*cast+.15*bite+.07*sw);
   at(12,8,.43*bite);
   tile('beak',-8,-8,49,26,()=>p(k===1?'M-6 -4L17 4L9 11L-3 5Z':k===2?'M-4 -2L25 -3L11 5L0 5Z':'M-4 -4L26 2L2 4Z',k?gold:cream,1.6));end();
   tile('face',-52,-41,104,77,()=>avianFace(k));end();
   at(-9,-4,(k===2?-.08:.07)+up*.75,1,1);
   tile('wing',-96,-91,110,114,()=>nearWing(k));
   if(!o.low&&k!==1)for(let i=0;i<3;i++)shine(-49-i*12,-29+12*sin(t*4+i*2),2+cast*2+sin(t*6+i),k?cream:sun);
   end();end()
 }
 khBestiary.add('bifang',228,168,o=>bird(0,o));
 khBestiary.add('qinpi',220,159,o=>bird(1,o));
 khBestiary.add('gu',224,161,o=>bird(2,o));
 // 九婴。水首和火首分色，颈部各有相位。九首连啼时向中央汇拢，水幕升起后收颈护心。
 const rivers=[['#142844','#24698a','#4bbebd','#94fffc'],['#5b1b36','#b32d29','#ff6d22','#ffdc6a'],['#302039','#7c5143','#dea744','#fff6a1']];
 function dragonHead(k){
   const [d,m,f,g]=rivers[k];
   p('M-13 10L-24 4L-16 1L-27 -7L-16 -8L-24 -20L-8 -14L-2 -24L4 -15L14 -16L13 -9L23 -4L24 2L17 6L9 4L-1 9L-6 15Z',m,2.4);
   p('M-14 5L-20 4L-9 1L-19 -5L-8 -6L-18 -16L-2 -11L4 -14L7 -6L18 -4L12 2L-4 4L-8 10Z',f);
   if(!k){
     p('M-12 -7L-26 -23L-12 -18L-6 -10L-9 -15L-2 -24L-2 -9Z',g,1.6);
     p('M-24 -21L-10 -14L-13 -14Z M-5 -16L-2 -21L-2 -13Z',snow)
   }else{
     p('M-9 -10Q-20 -12 -21 -27L-15 -20L-14 -24L-6 -17Q-8 -24 -4 -28L0 -21L-1 -14Z',k===2?gold:red,1.7);
     p('M-9 -12L-18 -22L-13 -19L-13 -21L-6 -14L-4 -23L-2 -18Z',g)
   }
   p('M-16 -4L-3 -10L6 -5L16 -6L10 0L3 -1L-6 4Z',ink,1.3);
   p('M-7 -7L4 -4L-1 -2L-4 -2Z',g);
   p('M-4 -6L3 -4L-1 -3Z',snow);
   p('M-18 -9L-3 -13L7 -6L-3 -9Z M10 -9L16 -8L23 -3L14 -5Z',g);
   p('M10 1L17 3L14 9Z M2 3L8 3L6 8Z M19 2L24 1L22 6Z',cream,1.1);
   oval(19,-2,1.7,1.2,ink);
   if(k===2)gem(5,-12,4,red)
 }
 function coil(k){
   const [d,m,f,g]=rivers[k];
   p('M-17 -1Q30 -24 -4 -54Q-22 -75 1 -98L14 -95Q-5 -70 11 -61Q51 -24 11 8L-9 14Z',d,3);
   p('M-8 3Q23 -19 7 -47L-2 -57L-9 -72L1 -91L10 -95Q-9 -73 7 -57L22 -46L26 -26L15 -2Z',m);
   p('M-4 -74L0 -87L-8 -72L-6 -57L-15 -65L-13 -52L-4 -39L-13 -44L-6 -29L6 -19L-4 -17L-15 -2L5 5L10 -21Z',d,1.75);
   p('M-7 -69L-9 -57L-2 -46L-11 -58L-4 -42L3 -37L-4 -34L4 -25L-4 -29L-2 -23L10 -15L5 -33Z',f);
   p('M6 -87L0 -76L2 -64L9 -59L15 -53L6 -59L-1 -64L-3 -74Z M11 -51L18 -49L24 -40L21 -30L18 -34Z M17 -31L21 -25L15 -14L15 -20Z M13 -20L11 -12L1 -6L4 -9Z',g);
   for(let i=0;i<3;i++){
     at(6+sin(i*1.5)*7,-58+i*18,-.65+i*.5);
     p('M-10 -5L0 1L11 -3L8 0L2 4L-6 2Z',d,1.5);p('M-8 -5L0 -1L7 -3L1 1Z',f);end()
   }
 }
 function brood(){
   p('M-85 2Q-89 -29 -54 -25L-13 -21L16 -24L70 -28Q94 -16 88 -3L67 7L28 9L0 7L-47 9L-66 8Z',shade,3);
   for(const d of signs){
     at(0,0,0,d,1);
     const col=rivers[d>0?1:0];
     p('M-8 -6L34 -17L67 -22L81 -16L50 -12L85 -8L74 3L50 7L18 2Z',col[1],2);
     p('M1 -11L29 -14L44 -21L66 -20L32 -10L75 -6L35 1L25 -6Z',col[2]);
     p('M7 -10L29 -15L43 -16L27 -11Z M50 3L72 -6L66 1Z',col[3]);
     p('M6 -40L26 -46L28 -34L49 -38L39 -23L50 -25L39 -11L8 3Z',col[0],2.5);
     p('M11 -35L26 -40L21 -26L43 -34L27 -15L40 -19L22 -7L7 -4Z',col[2]);
     p('M24 -35L17 -22L20 -32Z M19 -16L34 -28L25 -17Z',col[3]);end()
   }
   p('M-27 -35L-11 -32L0 -43L11 -32L28 -37L16 -8L0 8L-17 -6Z',shade,3);
   p('M-26 -33L-13 -28L0 -37L12 -28L25 -33L14 -15L11 -23L0 -31L-11 -23L-15 -15Z',gold);
   p('M0 -32L11 -15L0 1L-12 -15Z',copper,2);gem(0,-16,11,sun,snow)
 }
 khBestiary.add('jiuying',308,195,o=>{
   const {t,actor:u,cast,bite,bs}=o,wrap=u?.veil?1:0,roar=max(cast,bite,bs.st==='spit'?1:0);
   const heads=[];
   for(let i=0;i<9;i++){
     const d=i===8?1:i%2?1:-1,k=i===8?2:d===1?1:0,m=i===8?0:4-(i>>1),phase=t*2.6+i*1.77,pulse=sin(phase),q=sin(phase+.9);
     const x=([-9,48,81,108,119][m]+pulse*4-8*wrap-7*cast+bite*6)*d;
     const y=-[158,127,105,75,40][m]+q*4+12*wrap-4*cast;
     const a=13*m*d,b=-25-(4-m)*1.3,dx=x-a,dy=y-b,h=Math.hypot(dx,dy);
     at(a,b,Math.atan2(dx,-dy)-.05*d,d*(.84+.05*sin(phase)),h*.0103);
     tile('neck'+k,-23,-104,63,125,()=>coil(k));end();
     heads.push([x,y,d,k,q,pulse]);
   }
   at(0,-11);
   tile('heart',-98,-49,198,64,brood);
   if(!o.low)glow(0,-17,15+12*cast,wrap?ice:sun,.27+.09*sin(t*3)+cast*.24);end();
   for(const [x,y,d,k,q,pulse]of heads){
     const scale=k===2?1.19:.89,open=min(1,.18+.13*pulse+roar*(.85+.12*q));
     at(x,y,d*(q*.12-.17*cast),d*scale,scale);
     at(-3,3,.06+.59*open);
     tile('jaw'+k,-12,-6,42,23,()=>{
       p('M-6 -3L25 -1L24 8L6 11L-8 5Z',rivers[k][1],2);
       p('M-3 -2L22 1L19 5L3 5Z',ink);
       p('M4 6L7 1L10 7Z M14 5L18 -2L19 6Z',cream,1);
       p('M4 8L22 6L15 8Z',rivers[k][3])
     });end();
     tile('snout'+k,-31,-32,63,54,()=>dragonHead(k));
     if(roar>.2&&!o.low)shine(21,6,open*6,rivers[k][3]);end()
   }
 });
})();

