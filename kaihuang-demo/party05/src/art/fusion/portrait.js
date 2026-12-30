// 融合稿的眉眼比例用于同一角色的地图模型、试穿和头像。
function portrait(A,T,t,a){
 const {race,role}=A,zoom=role==='rogue'?.827:role==='mage'?.812:.842;
 const k=race==='dwarf'?1.15:race==='kuafu'||race==='brute'?.91:race==='qingqiu'?1.04:1;
 A.X(0,0,0,()=>features(A,role,T,t,a),zoom*(race==='dwarf'?.98:k)*(A.identity?.width||1),.85*k);
 if(A.silkDress){A.part('');crown(A)}
}
function features(A,role,T,t,a){
 const {c,P,L,E,G,R,X,race,look,east,identity:id}=A;
 const m=role==='mage'||role==='priest',z=role==='rogue'||look.cls==='robber',w=!m&&!z;
 const elf=race==='elf',fox=race==='qingqiu',brute=race==='brute'||race==='kuafu',cult=race==='cultist';
 const heavy=race==='dwarf'||brute,priest=role==='priest',hunt=role==='hunter',pal=role==='paladin';
 const wl=A.wl,fullHat=role==='mage'&&!east&&!A.silkDress&&!wl;
 const local=look.local,stern=local?.job==='cap'||cult||brute;
 const hero=id?.hero,female=id?.female;
 const openness=id?.open||1;
 const custom=wl?false:hero?female&&role==='warrior'&&!east&&!T:id&&!z&&!fullHat&&!cult&&(local||role==='npc'||!A.item('head')||A.stage('head')<3);
 const ink='#211927',wine='#522638',shade='#3b2834';
 const gold=G(-16,-41,6,22,'#f9dca0','#daa65b','#99502a','#ebbb6e','#603134');

 const metallic=G(-25,-50,42,-22,'#de8e3d','#ffe0a0','#b47232','#e9bd79','#96501f');
 const light='#fff4bf';
 const motion=Math.sin(Math.PI*a);
 const no=(d,f)=>P(d,f,null), brow=id?id.colors[3]:w?'#622820':z?'#1a203b':'#6b4d72';
 const gem=(x,y,r,col)=>X(x,y,0,()=>{
    P('M0 -12L9 0L0 12L-9 0Z',gold,ink,1.5);P('M0 -9L6 0L0 9L-6 0Z',col,shade,1.2);
    no('M-6 0L0 -9L-1 1L0 9Z','#ffffff99');no('M-1 1L6 0L0 9Z','#4e146b66');E(-2,-3,1.6,2.2,'#fff')
 },r/12);
 const fac=(x,y,s,q)=>X(x,y,q,()=>{
    no('M-1 -7L1 -1L5 0L1 1L0 7L-1 1L-6 0L-1 -1Z',light)
 },s);

 // 三种眼型拥有不同的眼眶、眉弓与瞳孔遮挡关系。
 function eye(x,y,far){
   const k=(t+(id?.delay||0)+(w?0:m?.78:1.5))%4.6;
   const focus=A.pose,attack=focus?focus.strike+.45*focus.wind:0;
   const b=hero&&(A.act||A.portrait)?1:Math.min(1,Math.abs(k-3.18)/.115);
   const tilt=id?id.tilt:pal?.012:hunt?.125:priest?-.055:heavy?.146:z?.098:w?.06:-.012;
   const iris=id?id.iris:cult?['#19203a','#16658d','#32acc4','#b0ffff']:
     fox||heavy?['#4a2534','#914130','#f18c42','#ffe08a']:
     hunt||priest?['#112b32','#206963','#67bca1','#f9f3b5']:m?['#2b2448','#65528e','#ad79d2','#f6c297']:w?['#192b3a','#295574','#5595b2','#99dbda']:['#162a38','#105756','#49a59d','#b1e4c7'];
   const d=m?'M-12 -2Q-7 -11 3 -9Q10 -8 11 1Q9 9 1 9Q-9 9 -12 -2Z':w?'M-12 -4Q-4 -9 9 -4L11 0Q8 7 1 7Q-9 8 -12 -4Z':'M-12 -4Q-5 -6 3 -3L11 -1Q8 5 1 5Q-9 5 -12 -4Z';
   const slope=tilt+.04*attack;
   X(x,y,far?-slope:slope,()=>{
    if(b<.12){L('M-11 -1Q-2 3 10 0',ink,2.2);return}
    X(0,0,0,()=>{
     P(d,G(0,-7,0,4,'#b29491','#f4eee9','#fffcf1'),ink,1.2);
     c.save();c.clip(path05(d));
     X((far?-1:1)*(hero?2.55+.9*attack:far?1.8:2.1),m?-.55:-1,0,()=>{
       const radius=m?7.38:w?6.65:5.98, height=m?9.0:w?7.67:6.08;
       E(0,0,radius,height,G(0,-height,0,height,...iris),ink,1.15);
       E(.3,-.8,radius*.61,height*.75,iris[0]);E(.2,-1.4,radius*.43,height*.58,ink);
       if(!z)L(m?'M-4 5Q-1 8 3 5':'M-4 4Q0 7 4 4',iris[3],1.14);
       E(far?2.65:-2.65,m?-3.8:w?-2.5:-1.35,m?2.2:w?1.85:1.49,m?2.19:w?1.75:1.45,'#fffbeb');
       if(m||hero)E(far?-4:4,2.6,1,1.16,'#ffefd3');
       if(hero&&!A.low)L('M-2 3.8Q.4 5.4 2.5 3.7',iris[2],1.52);
     });
     c.restore();
     no(m?'M-16 -8L-11 -6Q-5 -14 5 -10Q10 -8 12 -1Q9 -6 4 -7Q-6 -10 -11 1L-13 -3L-17 -4L-13 -5Z':w?'M-14 -6Q-7 -10 8 -5L12 0Q-2 -7 -11 -3L-10 1Z':'M-14 -7L-4 -6L11 -2L11 0L-5 -3L-11 -2Z',ink);
     if(female)no(m?'M-19 -11L-11 -7L-4 -10L-11 -2L-16 -3L-13 -5L-17 -5Z':'M-18 -9L-11 -6Q-2 -11 10 -3Q-4 -7 -11 -1L-16 -3L-13 -4Z',ink);
     if(w)L('M-7 8L-3 9L1 9','#b36b4b',1.05);
     if(m)L('M-4 10Q-1 11 2 10','#c6846e',.95);
    },1,b*openness*(1-.145*attack)*(heavy?.79:priest?.85:pal?.92:hunt?.87:1));
   },far?-.77:1,1);
   X(x,y-(m?14:w?12:9)+motion*.85+attack*.93,id?(far?-1:1)*(id.tilt+.11*attack):0,()=>{
    P(female?'M-14 1Q-9 -5 -3 -3L11 1L8 3L-6 -1Z':m&&!hero?'M-11 2Q-7 -4 3 -2L9 1Q-6 -1 -11 2Z':w||m?'M-15 -3L-9 -5L-3 -4L12 2L10 5L-6 0L-14 0Z':'M-13 -4L-3 -4L11 1L10 4L-3 -1L-12 -1Z',brow,ink,.78)
   },far?-.77:1,1);
 }
 // 后发与帽内阴影
 if(hero&&!A.silkDress)heroCrest(A,id,t);
 if(id)identityBack(A,id,t);
 if(female)heroLocks(A,id,t);
 if(w&&!id)P('M-38 -19Q-58 -5 -46 22L-53 29L-39 32L-40 43L-22 37L36 38L44 30L38 27Q53 2 40 -25Z','#542332',ink,3.2);
 if(!id&&(fullHat||fox||elf)){
  P('M-45 -37Q-63 -7 -54 27Q-47 50 -65 61Q-49 65 -45 56L-47 65L-19 49L21 44L50 55L47 47Q52 53 61 51Q48 42 52 15L51 -40Z',G(-57,-10,44,4,'#766798','#dedbf4','#9089b8','#51476b','#deddf1'),ink,2.8);
 }
 if(elf){
  P('M37 -14L66 -24Q62 -1 39 12Z','#f5bd98',ink,2.6);
  no('M43 0L60 -17L49 -1Z','#b86b66');
 }
 if(z&&!A.silkDress)P('M-48 -12Q-65 8 -50 31L-60 45Q-35 59 5 52L42 42L49 -16Z','#18162c',ink,3.2);
 const face=id?id.jaw:w?'M-40 -22C-32 -46 19 -57 38 -33Q49 -21 44 -1L45 14L40 28L24 43L8 45L-15 36L-30 24Z':'M-40 -22C-32 -46 19 -57 38 -33Q49 -21 44 -1L45 14Q43 29 21 42Q13 48 4 43Q-16 35 -30 25L-40 24Z';
 P(face,hero?G(-18,-18,13,41,m?'#cc8b74':'#b35f41',m?'#ffe1bb':'#f4b383',m?'#fff1d5':'#ffe0ae',female?'#f9b390':'#d99162'):brute||race==='bandit'?G(0,-20,9,38,'#9e5437',A.skin,'#eab277','#ba754e'):cult?G(0,-18,0,42,'#91829a',A.skin,'#e0d5c6'):G(-10,-18,15,38,m?'#f0c0a0':'#cc8261',m?'#f8d3ab':'#efb585',m?'#ffebcd':'#ffcf99',m?'#fcc89b':'#e59e70'),ink,2.5);
 no('M-39 -9Q-26 -29 -5 -22L30 -32Q44 -27 44 -6L40 -9L36 0L30 -16Q22 -8 18 -7L20 -17Q8 -6 -8 -2L-6 -10Q-13 0 -25 9L-20 29Q-12 39 18 43Q7 47 -14 37L-31 28Z','#bc56534d');
 if(hero){
   // 颧骨和下颌的暗面由侧后方转入面中，保留鼻尖的暖色亮点。
   c.save();c.clip(path05(face));
   no('M-37 -9Q-17 9 -24 18Q-17 36 12 42Q26 39 39 25L38 43L-8 55L-36 38Z','#b04d413d');
   no('M-17 14Q-8 20 2 14Q-3 20 -14 19Z','#bd645439');
   E(16.5,15,1.8,1.1,'#fff4d5');
   if(!A.low)L('M27 37Q39 29 42 19','#fff1bf',1.45);
   c.restore()
 }
 no('M16 5L22 16L24 18L19 20L15 18Z','#d5684d63');
 L('M16 18L19 20L22 19','#b36552',1.25);
 E(-19,23,11,6,R(-19,23,11,'#ee64453c','#f24a3d00'));
 E(37,21,7,5,R(37,21,7,'#ff724430','#ff784500'));
 if(!elf&&!fox){
   P('M-33 4Q-49 -4 -45 12Q-42 25 -30 24L-26 19',brute?A.skin:'#ffbf88',ink,2.25);
   L('M-40 9Q-37 6 -33 14L-37 15L-33 18','#aa5144',1.65);
 }
 eye(-5.3,z?7:8,false);eye(32,z?6.4:7.25,true);
 if(!z){
    if(A.pose&&A.act){
      // 发力时嘴角自然收紧，祝祷保留笑意。
      const tension=A.pose.energy*(A.mode==='mend'?.23:.68);
      X(12,29,-tension*.052,()=>{c.translate(-12,-29);L(id.mouth,wine,1.8+tension)},1,1-tension);
    }else L(id?id.mouth:stern?'M4 30Q13 26 21 29':local?.job==='shop'?'M3 27Q12 35 21 26':w?'M4 29Q13 31 21 27':'M6 29Q12 32 19 28',wine,1.8);
    L('M11 34L15 34','#ffeed4',1.2);
    if(!id&&(role==='warrior'||race==='bandit')){L('M-22 12L-17 24M-22 19L-18 17','#b04e45',1.25)}
    else if(m){L('M-23 21L-25 24M-18 21L-20 24M38 19L37 21','#d56f67',.8)}
 }
 if(custom)identityHair(A,id);
 else if(role==='warrior'&&!east&&!elf){
   const h=G(-17,-64,-5,18,'#d98a46','#994527','#7a2c26','#341c2b');
   P('M-34 14L-42 -3L-58 -14L-47 -17L-67 -40L-39 -37L-47 -53L-24 -51L-21 -65L-3 -56L6 -71L20 -58L41 -63L38 -52L56 -52L49 -40L61 -35L46 -23L47 -5L35 -15L22 -24Q12 -12 -5 -8L1 -20L-16 -9L-14 -19Q-28 -6 -27 13L-31 8L-30 19Z',h,ink,3);
   no('M-62 -37L-32 -33L-40 -47L-18 -43L-19 -61L-10 -50L-3 -48L6 -68L12 -51L37 -61L21 -39L-18 -31L-35 -18L-33 -28Z','#cd6b32');
   no('M-27 -10L-33 -17L-31 -11L-40 -13L-34 9L-32 4L-30 15Z','#51202b');
   P('M-38 -24Q-29 -42 -8 -40L-13 -51Q-4 -47 9 -45L33 -53L23 -42L43 -42L35 -38L47 -25L33 -30L31 -23L23 -26Q18 -17 1 -10L8 -23L-13 -11L-7 -27L-26 -15L-22 -23Z',G(1,-50,5,-12,'#d1793c','#934024','#5e1d23'),wine,1.6);
   no('M-26 -31L-11 -37L-12 -33L-2 -38L10 -38L-2 -30L-1 -34L-10 -29L-11 -31L-20 -27L-20 -31ZM29 -38L37 -34L30 -32Z','#ef9950');
   L('M-61 -39L-38 -36M-20 -62L-6 -57M6 -69L12 -57M-34 -25Q-27 -36 -15 -37','#ffcf7a',1.9);
   A.part('head');
   if(T&&!A.form.head){
     P('M-48 -8L-58 -42L-39 -52L-21 -62L9 -53L30 -60L46 -45L47 -25L40 -33L23 -33L-8 -38L-34 -26L-35 -6Z',G(-12,-55,0,-5,'#7087ad','#253354','#13192f','#536588'),ink,2.8);

     P('M-45 -16L-38 -30L-10 -42L12 -39L27 -46L43 -42L46 -32L31 -37L23 -25L12 -32L-9 -36L-32 -24L-37 -11Z',metallic,ink,2);
     P('M-48 -16L-60 -29L-51 -29L-65 -51L-46 -44L-49 -65L-32 -48L-27 -24L-34 -5Z',G(-51,-58,-37,-9,'#939db4','#566489','#28334c','#485571'),ink,2.65);
     no('M-59 -47L-44 -38L-39 -25ZM-46 -59L-35 -44L-35 -30Z','#adbbcb');
     L('M-62 -49L-47 -43M-48 -62L-35 -48L-29 -21L-37 -9',metallic,2.5);
     P('M-37 -24L-31 -18L-37 -12L-43 -18Z',gold,ink,1.65);
     P('M16 -39L20 -49L25 -63L32 -50L30 -36L23 -27Z',gold,ink,1.9);
     gem(24,-42,9,'#de5030');
   }
 }
 if(wl&&!A.form.head)wlHood(A,id,t,T,gem);
 if(fullHat){
   const hair=id?G(-40,-37,1,48,...id.colors):G(-40,-37,1,48,'#fbffff','#effaff','#d0cce8','#9c88b8','#786599');
   P('M-40 28Q-58 7 -48 -30L-30 -53L39 -47Q56 -27 45 9L36 -19L37 -9L21 -28Q17 -15 0 -8L4 -20Q-5 -5 -19 0L-17 -11Q-32 3 -22 24L-27 21L-22 34L-31 30L-33 35Z',hair,ink,2.65);
   no('M-48 -20L-36 -36L8 -34L-16 -19L-9 -28L-27 -15L-26 -23L-40 -14L-37 -24ZM15 -33L8 -15L17 -24L19 -23L22 -30L35 -17L27 -34Z',id?id.colors[1]:'#fffef7');
   L('M-39 -10Q-30 -23 -17 -26M-27 6Q-29 -5 -11 -19M0 -28L-9 -10M27 -30Q35 -19 37 -16','#74638f',1.1);
   if(!hero||female)X(-39,8,-.1+Math.sin(t*2)*.054-.14*motion,()=>{
     P('M-2 -12Q-4 15 -11 26Q-22 42 -11 57L-15 44Q-11 66 1 71Q-4 65 0 55Q12 47 8 32L12 39Q12 29 6 17Q1 6 10 -14',id?G(-9,-10,4,53,...id.colors):G(-9,-10,4,53,'#b4bbdf','#faf9ff','#c9c7ed','#8472ad'),ink,1.9);
     L('M1 1Q-10 30 -6 44M3 19Q9 34 0 46',id?id.colors[1]:'#fffcff',1.6);
   });
   A.part('head');
   if((!A.form.head||A.form.head===2)&&!T){
     P('M-78 -22Q-66 -36 -48 -51Q-45 -73 -71 -83L-59 -95Q-32 -99 -5 -83L28 -68L48 -43Q62 -38 65 -23Q36 -38 12 -31L-19 -35Z',G(-36,-89,-16,-28,'#8c9ad0','#385787','#152245','#374b7d'),ink,3.1);
     no('M-60 -90Q-26 -98 -4 -78L15 -58L-16 -69L-43 -57Q-35 -84 -60 -90Z','#738bc4');
     P('M-52 -53Q-7 -73 43 -51L49 -38Q-5 -60 -58 -38Z',gold,ink,2);
     P('M-83 -25Q-58 -49 -16 -49Q46 -51 65 -24Q59 -20 52 -22Q25 -35 4 -33Q-30 -33 -60 -15Q-77 -10 -83 -25Z',G(-54,-48,-47,-11,'#385584','#93a0d3','#283358','#131832'),ink,2.8);
     L('M-80 -26Q-52 -40 -27 -39M16 -41Q42 -39 59 -28','#f7c86e',2.25);
     gem(-36,-43,13,'#48b7ea');fac(-36,-44,1,0);
     L('M-69 -86L-75 -68','#a97742',2.1);fac(-75,-65,1.3,.15);
   }else{

     // 耳侧只留一枚月牙，银发在鬓角露出。
     P('M-53 -26Q-49 -53 -27 -60Q2 -75 27 -53Q42 -46 47 -23Q37 -39 26 -38L-22 -31Z',G(-39,-58,10,-17,'#fffae9','#dad6e7','#8c89ae','#c6c6de'),ink,2.64);
     no('M-41 -41Q-27 -64 -4 -59L-10 -56L5 -59L20 -52L8 -51L16 -44L-2 -50L-16 -45L-12 -51L-24 -47L-19 -53Z','#fffbed');
     L('M-44 -32Q-34 -46 -20 -51M7 -55Q20 -49 23 -41','#8a8199',1.49);
     P('M-54 -26L-39 -36L-7 -43L10 -40L24 -57L34 -41L43 -42L47 -30L37 -35L24 -23L9 -34L-8 -35L-30 -28L-47 -16Z','#4e365c',ink,2.18);
     L('M-46 -24L-30 -34L-8 -40L11 -37L23 -49L34 -38L43 -39',metallic,2.8);
     P('M-39 -13Q-57 -21 -49 -46Q-45 -30 -29 -33L-37 -48L-19 -31Q-25 -16 -39 -13Z',gold,ink,1.9);
     no('M-42 -25L-30 -25L-33 -21Z','#76402b');
     gem(24,-38,11,'#ff8f38');
   }
 }
 if(z&&A.form.head!==2){
   A.part('head');
   P('M-37 11Q-46 -5 -42 -24L-15 -44L23 -34Q39 -31 45 -5L38 -10L31 -6L27 -20Q19 -8 8 -2L12 -14L-10 -4L-6 -15Q-21 -8 -23 10L-29 6L-26 20Z',id?G(-37,-36,0,4,...id.colors):G(-37,-36,0,4,'#aca3ce','#686396','#303354','#14172d'),ink,2.6);
   no('M-20 -15L2 -33L19 -29L-5 -12L-2 -20L-12 -11L-10 -16ZM27 -27L38 -16L34 -16Z','#a19cca');
   // 潜行者保留职业面罩，随时装配色，收起原装兜帽。
   if(A.silkDress)A.part('chest');
   P('M-26 7L-9 18L7 21L20 16L34 21L45 15L43 33L21 50L-8 43L-30 26Z',G(0,13,10,47,T?'#544163':'#2d5553','#171a2d','#30223e'),ink,2.6);
   L('M-25 13L-6 22L8 25L19 20L34 25L43 20',T?'#8676a1':'#4c9a98',2);
   no('M15 25L18 43L22 25L29 29L20 36L9 30Z',T?'#6c5482':'#486570');
 }
 if(z&&A.form.head!==2&&!A.silkDress){
   const trim=T?'#8676a1':'#4c9a98';
   P('M-26 39L-48 45L-60 32L-53 31Q-72 8 -57 -36L-61 -49L-29 -48Q-8 -69 28 -61Q50 -55 51 -35L58 -25L49 10L40 -13L26 -23Q-15 -18 -29 -1Q-35 19 -26 39Z',G(-47,-53,10,25,T?'#807099':east?'#93575c':role==='npc'?'#946442':'#527c83',T?'#483e60':east?'#54314a':role==='npc'?'#624539':'#274754',T?'#352846':east?'#302538':'#152d38','#161324'),ink,3);
   no('M-53 -41L-36 -40L-47 -14L-52 15L-58 2ZM-27 -45L-7 -57L21 -57L-15 -43L-45 -22Z',T?'#75648e':'#526776');
   P('M-38 33Q-51 -1 -35 -14Q-25 -27 26 -33L47 -17L49 -1L39 -14L26 -20Q-13 -15 -26 1Q-32 12 -29 27Z',trim,ink,1.8);
   L('M-52 -44L-30 -44Q-9 -64 20 -59',T?'#d9b5f3':'#92b5ac',1.65);
   if(T){

     P('M-38 4L-52 -13L-43 -10L-65 -34L-49 -30L-58 -51L-32 -35L-24 -16Z',G(-57,-59,-34,-1,'#a59eca','#45445f','#26203c','#674598'),ink,2.5);
     L('M-54 -44L-34 -22L-52 -27M-46 -16L-34 -14',metallic,2);
     P('M-40 -13L-26 -26L-14 -19L-31 -6Z',gold,ink,1.9);
     gem(-29,-16,7,'#9765c1');
   }else{ P('M-43 -11L-33 -17L-27 -12L-37 -2Z','#ab8855',ink,1.8);E(-36,-10,1.8,1.8,'#efe2b1') }
 }
 if(z&&A.form.head===2)coiffure(A,T,gem,gold);
 if(!custom&&!z&&!fullHat&&!wl&&(role!=='warrior'||east||elf)){
   const hair=id||heroFaces[role]?.male[+east];
   if(A.silkDress&&hair)identityHair(A,hair);
   else coiffure(A,T,gem,gold)
 }
 A.part('');
 if(elf){
   P('M-28 8Q-43 5 -66 -10Q-62 10 -43 18Q-35 25 -26 19','#ffc499',ink,2.25);
   no('M-58 -2L-32 12L-39 16L-42 12L-40 11Z','#b3605c');L('M-63 -6L-43 5','#fff1b9',1.5);
   X(-37,18,.08*Math.sin(t*2.6),()=>{E(0,1,3,3,gold,ink,1.2);L('M0 3L0 11','#a96c30',1.9);gem(0,13,6,T?'#ff7443':'#48d8f1')});
 }
 if(female&&!fullHat&&!wl)heroFringe(A,id,t);
 if(hero)heroFinish(A,id,t);
 if(A.form.head)suitCrown(A,gem);
 heritage(A,T,t,gem);
 if(id)identityMark(A,id);
 if(look.local)insignia(A,gem);
 if(!A.form.head&&!wl)headPiece(A,gem)
}
