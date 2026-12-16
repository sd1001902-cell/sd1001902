// 两阵营各四个营地。相同职业用同一套骨架，辖区配色与职务标记跟随 NPC 身份。
// 索引按陨星荒原、青岚泽、幽都山、涿鹿之野排列。任务页、对话、地图均传入原来的 NPC 编号。
const camps={
  seal:{
    cap:  ['#577596','#7a534c','#48795c','#674776'],
    shop: ['#8d5767','#569887','#915f4a','#8583aa'],
    scout:['#597341','#41716a','#677390','#896036']
  },
  star:{
    cap:  ['#99433a','#277981','#52638a','#744044'],
    shop: ['#4b8581','#5383a8','#965979','#619374'],
    scout:['#99613b','#4c734e','#4e6387','#a24e32']
  }
};
function local(look,fac,id){
  const job=id.replace(/\d+$/,''),zone=Number(id.slice(job.length))||1;
  const cloth=camps[fac]?.[job]?.[zone-1];
  if(!cloth)return look;
  const edge=['#e3b665','#9be3ba','#cee8ff','#ffbf73'][zone-1];
  // 只替换刚构造的外观副本，绝不改职业共用的调色板。
  look.O={...look.O,c1:cloth,c2:['#302d40','#18363b','#252841','#42252c'][zone-1],c3:edge};
  look.local={job,zone,cloth,edge};
  const number=(fac==='star'?12:0)+(zone-1)*3+(job==='cap'?0:job==='shop'?1:2);
  look.identity=campFaces[number];
  return look
}
// 顺序与两方的四张地图一致。即便不显示名字和装备，也保留各人的招牌轮廓。
const campFaces=[
  faceOf(0,0,0,0,0,'slash',2), faceOf(0,2,1,1,1,'glass',1),faceOf(2,4,0,3,4,'patch',3), // 海因 朵拉 老乔
  faceOf(3,4,0,3,1,'lines',0), faceOf(1,5,3,2,1,'spots',4),faceOf(0,3,0,1,0,'stud',2), // 贝恩 薇尔 铜须
  faceOf(0,1,0,0,4,'slash',0), faceOf(3,2,5,1,2,'spots',1),faceOf(3,4,0,0,5,'brow',0), // 奥尔文 莉莎 石锤
  faceOf(1,3,5,3,0,'rings',3), faceOf(2,1,5,2,3,'glass',4),faceOf(2,0,0,3,1,'lines',3), // 莱恩哈特 艾丝 铁砧
  faceOf(4,3,6,2,4,'knot',2), faceOf(5,2,4,1,2,'rings',1),faceOf(7,0,0,0,2,'slash',0), // 姜离 细枝 石肩
  faceOf(6,4,2,3,1,'lines',3), faceOf(6,5,1,2,0,'spots',4),faceOf(4,1,6,3,1,'patch',2), // 屈衡 阿蘅 大岳
  faceOf(2,5,6,3,5,'slash',0), faceOf(2,3,3,1,3,'tear',1),faceOf(7,4,0,1,5,'lines',3), // 燕北 阿雪 夸山
  faceOf(7,1,2,0,4,'lines',0), faceOf(4,1,5,2,1,'leaf',4),faceOf(0,0,2,0,0,'brow',2)  // 霍骁 白芨 夸铁
];
function insignia(A,gem){
  const {job,zone,edge,cloth}=A.look.local,{P,L,E,X,G,east}=A,ink='#29202f',ivory='#f9edcf';
  const metal=G(-45,-64,4,-18,'#fff4c8',edge,'#986042');
  function band(tone){
    P('M-48-31Q-1-53 45-37L47-25Q-4-35-44-16Z',tone,ink,2.2);
    L('M-43-22Q-7-40 42-30',edge,2)
  }
  function plume(x,y,r){
    X(x,y,r,()=>{
      P('M-2 8Q-22-8-18-40L-7-27L-8-36Q11-20 5 2Z',G(0,-34,0,1,edge,cloth,'#34283d'),ink,2);
      L('M-15-31L1 4M-9-14L-5-13L-5-20',edge,1.6);
      gem(0,1,10,cloth);
    })
  }
  function rosette(x,y){
    X(x,y,.14,()=>{
      for(let i=0;i<5;i++)X(0,0,i*2*Math.PI/5,()=>E(0,-9,5,8,edge,ink,1.3));
      E(0,0,5,5,cloth,ink,1.7);
    })
  }
  function fur(){
    P('M-53-33L-45-47L-37-45L-26-53L-16-50L-7-56L0-52L12-53L16-49L26-52L36-47L43-48L52-33L47-22L33-29L18-27L15-31L-5-30L-12-27L-17-29L-33-20L-36-23L-48-14Z',G(0,-56,0,-19,'#fffdf2',ivory,'#a3979e'),ink,2.3);
    L('M-44-28L-35-37L-32-34L-16-42L-13-39L-4-43M22-38L34-36','#c8ac9c',1.7)
  }
  if(job==='cap'){
    if(!east&&zone===3){
      P('M-22 23L-9 30L-8 26L6 35L18 33L30 26L29 32L42 22L37 37L18 50L6 48L-14 37Z',G(-6,24,11,49,'#d38853','#8b4932','#4d2530'),ink,1.6);
      L('M-7 33L-1 40M4 37L7 43M22 40L26 36','#f9bd79',1.5);
    }
    if(east&&zone===4||!east&&zone===2){
      P('M-2 30L12 35L22 32L17 48L12 55L5 45Z',A.identity.colors[3],ink,1.5);
      P('M16 23Q9 20 3 24L-8 30L0 31L15 26L27 29L38 26Q31 27 23 23Z',A.identity.colors[3],ink,1.1);
    }
    if(!east){
      if(zone===1){band(cloth);plume(-35,-26,-.29)}
      if(zone===2){
        band('#582e30');
        P('M-44-18L-57-45L-43-38L-46-59L-23-35L-14-45L-13-31Z',metal,ink,2.3);
        L('M-48-38L-39-32L-41-48L-28-34',ivory,2);
      }
      if(zone===3){
        P('M-49-27Q-40-72 9-67L33-58L48-30Z',cloth,ink,2.5);
        fur();gem(-34,-30,14,cloth);
      }
      if(zone===4){
        P('M-48-17L-58-56L-36-39L-28-63L-9-44L9-77L25-44L42-56L44-27L23-31L10-20L-5-31L-29-27Z',metal,ink,2.5);
        L('M-44-27L-46-36L-32-32L-26-48L-18-39M7-60L11-47',ivory,2);
        gem(10,-37,17,cloth);
      }
    }else{
      if(zone===1){band(cloth);plume(-41,-27,-.57);plume(-37,-29,.45)}
      if(zone===2){
        L('M-53-52L23-73',ink,6);L('M-53-52L23-73',edge,3);
        P('M-45-56L-28-45L-21-51L-9-46L8-61L5-49L-23-39Z',metal,ink,2);
        gem(-51,-53,9,cloth);
      }
      if(zone===3){
        P('M-42-19L-68-50L-47-45L-54-74L-25-44L-22-31Z',G(-53,-64,-19,-27,edge,cloth,'#252334'),ink,2.3);
        L('M-58-46L-41-39L-47-61L-33-41',ivory,2.3);
        gem(-36,-28,10,edge);
      }
      if(zone===4){
        band(cloth);
        P('M-41-60L-47-83L-32-73L-22-89L-10-75L4-82L2-64Z',metal,ink,2.5);
        P('M-10-30L8-54L28-34L8-21Z',metal,ink,2);
        gem(8,-35,11,cloth);
      }
    }
    return;
  }
  if(job==='shop'){
    if(zone===1){
      if(east){
        L('M-36-21L-49 16M-35-21L-54 8',ink,4);L('M-36-21L-49 16M-35-21L-54 8',edge,2);
        E(-49,16,5,6,metal,ink,1.7);E(-54,8,4,5,metal,ink,1.7)
      }else{
        P('M-46-25L-54-51Q-10-84 31-61L45-35Q-4-49-46-25Z',cloth,ink,2.4);
        L('M-45-33Q-4-54 41-41',ivory,2.8);
      }
      rosette(-35,-30)
    }
    if(zone===2){
      if(east){
        P('M-53-20Q-45-37-19-38L-24-27Q-32-16-53-20L-64-11L-62-29Z',metal,ink,1.9);
        E(-29,-31,2.1,2.1,ink);L('M-35-33L-39-24M-40-30L-44-24',cloth,1.5)
      }else{
        P('M-30-21Q-58-20-64-46Q-53-45-41-36L-46-59Q-31-51-30-37L-15-53Q-11-33-30-21Z','#618860',ink,2);
        L('M-57-41L-30-24L-39-51M-29-24L-19-44','#b8e29b',1.7);
        E(-34,-22,6,6,'#b53f3f',ink,2);E(-24,-26,5,5,'#e88b43',ink,1.7)
      }
    }
    if(zone===3){
      if(!east)P('M-50-38Q-66-67-27-71Q31-82 48-41Z',cloth,ink,2.6);
      fur();if(east)rosette(-34,-28);else plume(-33,-29,-.55)
    }
    if(zone===4){
      band(ivory);
      if(!east)P('M-46-34L-42-61L-14-72L27-65L42-37Q-9-53-46-34Z',ivory,ink,2.2);
      E(east?1:-8,east?-36:-52,12,12,ivory,ink,1.9);
      L(east?'M1-43V-29M-6-36H8':'M-8-59V-45M-15-52H-1','#ad4941',4.5)
    }
    return;
  }
  if(!east){
    if(zone===1){
      P('M-49-18Q-54-75 19-57L38-45L64-42L58-34Q-9-34-49-18Z',cloth,ink,2.5);
      L('M-45-28Q-23-41 38-42',edge,2.2);
      P('M16 23Q9 20 3 24L-8 30L0 31L15 26L27 29L38 26Q31 27 23 23Z','#a9a3a8',ink,1.3)
    }
    if(zone===2){
      band('#774434');
      for(const x of [-21,16]){
        E(x,-34,17,15,metal,ink,2.6);E(x,-34,13,11,'#375668',ink,1.8);
        X(x,-34,0,()=>L('M-7 0L-1-6M-4 4L3-4','#b8f3ed',2.3))
      }
    }
    if(zone===3){
      P('M-55 5L-51-42Q-34-71 8-70L41-56L51-16L22-26L-35-19L-44 5Z',cloth,ink,2.6);
      fur();E(-49,-4,12,16,ivory,ink,2);E(-49,-4,6,9,cloth,ink,1.6)
    }
    if(zone===4){
      band('#514439');
      P('M-41-15L-54-31L-47-50L-33-36L-25-51L-16-28Z',metal,ink,2.4);
      gem(-36,-28,10,cloth)
    }
  }else{
    if(zone===1){
      band(cloth);
      P('M-40-22L-45-30Q-69-42-64-66Q-54-49-33-46L-26-36Z',ivory,ink,2.6);
      L('M-49-37L-42-46M-45-33L-38-42',cloth,2.8);
    }
    if(zone===2){
      P('M-49-20L-79-42L-51-40L-63-21Z',cloth,ink,2.5);
      band(cloth);gem(-40,-23,12,edge)
    }
    if(zone===3){
      P('M-48-33Q-47-55-34-61L-19-53L8-65L34-53L44-59L48-35Z',cloth,ink,2.5);
      const antler='M-36-36L-57-52L-65-79M-61-61L-77-67M-53-51L-51-73M36-39L53-55L58-75M51-53L70-59M42-45L40-64';
      L(antler,ink,8);L(antler,ivory,4.5);fur()
    }
    if(zone===4){
      band(cloth);plume(-42,-29,-.6);
      P('M-42-23L-71-26L-60-14L-80 7L-51-1Z',cloth,ink,2.3);
      L('M-66-21L-54-14L-67-1',edge,2);
    }
  }
}
