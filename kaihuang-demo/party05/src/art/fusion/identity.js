// 身份只属于画稿。眼神、发式、脸型与职业装备独立，换装、重进地图时仍能相认。
const locks=[
  ['#ffda8b','#e19651','#a34b2b','#542531'], // 赤铜
  ['#fffadc','#ebcc87','#bf8849','#634036'],
  ['#fffaf1','#e3ded9','#a0a3af','#534a5c'],
  ['#e4ad84','#a15e44','#67352e','#361e28'],
  ['#a0a1bf','#5e5973','#37344e','#1b192a'],
  ['#ffeac9','#f0cecd','#bc898e','#593951'],
  ['#c7e2dc','#779997','#436266','#223040'],
  ['#d09e8b','#79555a','#47333b','#261c2e']
];
const gazes=[
  ['#192b3a','#295574','#5595b2','#99dbda'],['#112b32','#206963','#67bca1','#f9f3b5'],
  ['#4a2534','#914130','#f18c42','#ffe08a'],['#271d40','#634975','#9f7ab7','#fbcfe1'],
  ['#3f2532','#6d3926','#b36c34','#ffd284'],['#1f2130','#5b5f78','#9597b6','#dfecfc']
];
const jaws=[
 'M-40-22C-32-46 19-57 38-33Q49-21 44-1L45 14L40 29L26 44L5 45L-15 36L-30 24Z',
 'M-40-22C-32-46 19-57 38-33Q49-21 44-1L46 14Q45 36 23 42Q-7 49-33 24Z',
 'M-40-22C-32-46 19-57 38-33Q49-21 44-1L45 14Q42 27 20 43Q13 48 6 43L-30 25L-40 24Z',
 'M-40-22C-32-46 19-57 38-33Q49-21 44-1L45 17L36 34L21 48L9 48L-12 39L-32 21Z'
];
const smiles=['M4 30Q12 26 22 29','M4 27Q12 35 22 26','M4 29L17 29L23 26','M5 30L20 29','M5 27Q11 33 19 28'];
const widths=[1.05,1.025,.956,.976], openEyes=[.84,1.06,.93,.76,.97], slopes=[.15,-.05,.06,.015,-.025];
function faceOf(hair,cut,back,jaw,eyes,mark,mood){
  return {colors:locks[hair],cut,back,jaw:jaws[jaw],width:widths[jaw],iris:gazes[eyes],mark,
    mouth:smiles[mood],open:openEyes[mood],tilt:slopes[mood],delay:(back+cut*7+hair*3+eyes*5)%31*.137}
}
const wildFaces=Object.assign(Object.create(null),{
  plain:faceOf(3,1,0,1,4,'spots',4), robber:faceOf(4,0,0,2,2,'stitch',0),
  xbow:faceOf(7,0,2,3,4,'patch',2),zealot:faceOf(4,0,0,3,3,'rune',0),
  acolyte:faceOf(6,3,3,2,0,'tear',3),hpriest:faceOf(2,1,5,3,3,'horn',3),
  hook:faceOf(7,4,2,0,2,'slash',0),badger:faceOf(2,0,1,1,4,'brow',2)
});
const names05=new WeakMap();
const marks05=['spots','slash','stud','rings','tear','brow','leaf','glass','lines','knot'];
function companion(look,name){
  if(!look||!name||look.local||look.identity)return look;
  let names=names05.get(look);
  if(!names)names05.set(look,names=new Map());
  if(names.has(name))return names.get(name);
  let h=2166136261;
  for(let i=0;i<name.length;i++)h=Math.imul(h^name.charCodeAt(i),16777619);
  h=(h^(h>>>16))>>>0;
  const identity=faceOf(h%8,(h>>>3)%6,(h>>>7)%7,(h>>>10)%4,(h>>>12)%6,marks05[(h>>>16)%marks05.length],(h>>>22)%5);
  const result={...look,identity};
  if(names.size>=64)names.delete(names.keys().next().value);
  names.set(name,result);
  return result
}
// 短发、翘辫、束发、波浪长发、双髻、披肩发与高马尾。头骨轮廓随脸型同步缩放。
function identityBack(A,id,t){
  const {P,G,L,X}=A,[shine,light,mid,shade]=id.colors,ink='#211927';
  const color=G(-50,-65,-8,47,light,mid,shade);
  P('M-44-26Q-60-8-47 17L-54 28L-42 27L-41 42L-23 34L29 36L47 31L41 25Q54-6 42-22Z',color,ink,2.6);
  switch(id.back){
    case 1:
      P('M-24-38C-74-87-73-17-60-14L-70-13Q-49 7-28-18Z',color,ink,2.5);
      L('M-59-35Q-53-54-43-43M-59-28L-56-21',shine,2);
      break;
    case 2:
      P('M-29-43C-67-83-17-99 4-81Q22-65 5-49Z',color,ink,2.8);
      L('M-36-68Q-32-84-16-82L-19-78L-8-81',shine,2);
      P('M-39-66L4-73L6-61L-32-52Z','#b4753d',ink,2);L('M-36-63L2-69','#ffd47e',2);
      break;
    case 3: case 5:
      P(id.back===3?'M-43-31C-72-3-42 6-61 30Q-71 44-60 59L-56 48Q-53 66-35 70L-37 58L-26 61L-20 34L24 31L35 47L51 63L46 50Q57 58 65 48Q47 39 52 15Q59-23 37-39Z':'M-47-28Q-55-7-53 14Q-47 48-64 72L-51 67L-41 74L-24 59L-22 33L25 32L39 56L57 69Q50 42 54 14L43-26Z',color,ink,2.6);
      if(!A.low)L('M-48 15Q-46 36-54 49M-37 41L-42 56M44 34L48 49',light,1.6);
      break;
    case 4:
      P('M-38-20C-87-31-62-80-28-55L29-51C68-78 75-27 38-22Z',color,ink,2.6);
      L('M-57-43Q-54-55-45-54M44-52L52-50',shine,2.2);
      break;
    case 6:
      X(-36,-40,.044*Math.sin(t*2),()=>{
        P('M9-8Q-31-33-38 10L-30 2Q-16 21-39 52L-29 48L-32 59Q-10 51-7 26L-4 38L10 12Z',G(-37,-12,-18,55,light,mid,shade),ink,2.5);
        L('M-30 0Q-26-10-20-9M-23 6Q-14 19-22 33',light,2);
      });
  }
}
const bangs05=[
  'M-34 16L-38-2L-53-12L-46-18L-64-40L-38-36L-45-54L-18-50L-13-68L2-58L26-72L25-56L52-56L45-40L61-36L48-22L46-4L24-25L-1-9L6-23L-18-11L-14-24L-28-11L-28 15Z',
  'M-34 17Q-60-14-46-41Q-34-59-19-55C-1-74 35-62 49-40L44-42Q55-23 45-2L34-22L35-11L24-29Q-3-10-21-9L-14-16Q-32-8-27 20Z',
  'M-37 32C-69-54-19-69 5-59Q55-64 48-1L36-20L36-10L26-21L23-14L8-14L6-23L1-13L-19-13L-17-21Q-31-3-21 28L-30 22L-27 36Z',
  'M-34 25Q-60 2-50-24L-61-17Q-53-57-23-54Q-7-70 21-55Q54-48 46-2L34-20L36-7L24-23L19-11L9-19Q-2-3-17-1L-9-15Q-30-6-26 16L-34 11L-28 30Z',
  'M-34 20Q-50-2-49-28Q-45-59-8-59L11-66L10-57Q49-56 46-4L33-18L35-9L25-26L13-19L9-26L-9-17L-6-25Q-28-18-27 4L-32 0L-29 20Z',
  'M-35 26Q-56 2-49-27L-56-20Q-51-61-12-57C5-75 47-56 48-30L45-3L35-23L37-10L21-32Q14-14-6-7L-3-15Q-34 3-22 35L-33 19L-30 40Z'
];
const partings05=[
 'M-42-29L-19-38L-24-44L-3-38L12-52L10-40L32-46L24-34L-4-28L1-34L-23-27L-22-31Z',
 'M-34-20Q-4-32 7-50L5-41L14-45Q8-35-9-30L-3-36Z',
 'M-36-29L-32-39L-23-42L-25-37L-16-43L-2-43L-7-37L12-41L17-32L-3-34L-13-30L-14-35Z',
 'M-41-28Q-20-47 1-45L-9-39L8-42L-8-32L-13-34L-28-26L-23-33Z',
 'M-37-27L-31-37L-18-46L-22-39L2-48L-6-40L12-44L-2-37L-16-35L-15-39Z',
 'M-40-24Q-32-42-6-48L-14-41L12-45L-4-37L-11-38L-27-27L-23-35Z'
];
function identityHair(A,id){
  const {P,G,L}=A,[shine,light,mid,shade]=id.colors;
  P(bangs05[id.cut],G(-22,-60,-2,15,light,mid,shade),'#211927',2.8);
  P(partings05[id.cut],light,null);
  if(!A.low){
    L('M-37-36Q-32-42-23-44M-18-47L-11-50L-13-47L-6-49',shine,1.8);
    L(id.cut===2?'M-19-36L-21-22M-7-36L-8-18M18-38L21-21':'M-36-9Q-31-23-13-29M18-43L34-35L30-36L42-26',shade,1.3);
  }
}
function identityMark(A,id){
  const {P,L,E}=A,ink='#261c2b',bronze='#d79a54',wine='#a4413c';
  switch(id.mark){
    case 'spots':
      E(-17,19,1.5,1.5,'#b0684e');E(-13,22,1.45,1.45,'#b0684e');
      E(-9,18,1,1,'#b0684e');E(37,18,1.1,1.1,'#b0684e');break;
    case 'slash':
      L('M-20-8L-16 5M-14 12L-10 27M-17 20L-10 17',wine,2);
      L('M-12 12L-9 22','#fff0ba',1);break;
    case 'stud':
      E(-36,21,5,5,bronze,ink,1.7);E(-37,20,2,2,'#fff0c8');break;
    case 'rings':
      E(-35,23,4,8,null,ink,5);E(-35,23,4,8,null,bronze,2.5);
      E(-42,18,3.1,4,null,bronze,2);break;
    case 'tear':
      P('M-14 13L-10 19L-11 28L-17 19Z',A.race==='cultist'?A.look.O.c3:'#5d658f',ink,1.2);break;
    case 'brow':L('M-20 4L-16 12M-17 2L-13 10','#f6d099',2.6);break;
    case 'leaf':
      P('M-36 20Q-48 26-40 43Q-28 36-36 20Z','#579488',ink,1.8);
      L('M-36 24L-39 39','#ffe684',1.6);break;
    case 'glass':
      L('M-32 2L-21 7M10 8Q17 5 21 8M43 6L46 1',ink,2.5);
      E(-5,9,15,13,'#b4e8fc28',ink,3);E(32,8,11,12,'#b4e8fc28',ink,3);
      L('M-18 11Q-14 24 1 20M24 16L29 19L35 19',bronze,1.7);
      L('M-16 6L-11 1M25 6L29 1','#fffbe1',2.4);break;
    case 'lines':
      L('M-19 14L-24 14M-17 17L-21 20M38 15L42 13M0 23L-4 29M28 22L30 27','#aa5a4b',1.6);break;
    case 'knot':
      L('M-34 21L-42 46M-34 22L-29 40',wine,3);
      P('M-35 16L-27 24L-35 33L-44 24Z',bronze,ink,1.9);E(-35,24,4,4,wine);break;
    case 'patch':
      L('M-34-14L14 8L43-16',ink,5);
      P('M-21 0L-4-3L11 2L8 14Q-1 22-18 15Z','#48313a',ink,2.2);
      L('M-18 3L-5 0L7 4',bronze,1.7);break;
    case 'stitch':L('M-43-42L-53-30M-38-36L-46-25M-34-29L-39-20','#c4995c',3);break;
    case 'rune':P('M-13 17L4 24L-12 30L-6 24Z',A.look.O.c3,ink,1.3);break;
    case 'horn':
      P('M-32-24Q-66-33-59-74L-44-53L-44-62L-26-39ZM32-39L52-67L49-52L62-64L56-35L43-26Z','#b69568',ink,2.3);
      L('M-55-60L-47-42L-36-34M46-37L55-49','#f9e6b8',2.4);
  }
}
