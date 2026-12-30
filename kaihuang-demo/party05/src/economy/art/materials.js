// 物料没有通用底牌，背包和拍卖行可在各自底色上使用。主色、暗面、受光面、局部点色。
const hues={
  mine:[['#dc7847','#893f34','#ffc27c','#593e49'],['#5b9d99','#345365','#a7e5cd','#3e475e'],
        ['#68c9f6','#3b68ad','#cffcfe','#565188'],['#ffa734','#b64622','#fff199','#803134']],
  herb:[['#78af4a','#2d633c','#daed7c','#ff6152'],['#50ad88','#245258','#a1e3a1','#ba9bf0'],
        ['#71c8b6','#315576','#e3fdff','#ff8077'],['#588f68','#22474c','#ffc34c','#f64b42']],
  skin:[['#b97849','#733f33','#efb672','#fbd49d'],['#905340','#542639','#cd8a55','#e7bd7d'],
        ['#b2cfe7','#506790','#f3fdff','#99ebed'],['#d95636','#752536','#fe9b45','#ffdc71']],
  wood:[['#b67343','#693937','#ffd48b','#69ac50'],['#928256','#534035','#f4d994','#97d880'],
        ['#7390a3','#364966','#ffe2b1','#d7fcff'],['#d35932','#7d2932','#ffcb68','#ffb83e']],
  fish:[['#8fb6c3','#3e6581','#fff9dd','#f2b169'],['#56ab9d','#274565','#bcebc5','#70d4b2'],
        ['#65c3ea','#37488e','#ddfcff','#eda8bf'],['#ff9445','#ba342f','#ffe9a2','#fe4a2f']]
};
function stone(c,p){
  const [mid,dark,light,rock]=p;
  paint(c,'M-30 -5L-11 -16L9 -12L18 -20L36 -10L44 12L31 25L4 31L-25 25L-44 10Z',rock);
  flat(c,'M-41 9L-30 -3L-7 -10L-14 4L-30 11L-26 22Z M10 24L32 3L42 11L29 18Z',dark);
  flat(c,'M-36 6L-27 -2L-20 -1L-29 5Z M25 -14L34 -9L35 -3Z',light)
}
function crystal(c,p,x,y,a,k){
  const [mid,dark,light]=p;
  c.save();c.translate(x,y);c.rotate(a);c.scale(k,k);
  paint(c,'M-13 9L-16 -20L-3 -38L12 -29L16 -12L10 12L0 18Z',mid,ink,4);
  flat(c,'M-14 -19L-3 -36L10 -28L2 -17L-6 -12Z',light);
  flat(c,'M-6 -12L2 -17L1 14L-10 8Z',mid);
  flat(c,'M2 -17L10 -27L14 -11L9 11L1 15Z',dark);
  flat(c,'M-14 -17L-7 -11L-9 6L-11 5Z M2 -17L5 -20L2 6Z',light);
  stroke(c,'M-10 -21L-4 -30L-1 -32',ivory,2.6);
  c.restore()
}
function ore(c,i){
  const p=hues.mine[i],[mid,dark,light,rock]=p;
  if(i>=2){
    crystal(c,p,-19,6,-.59,.89);crystal(c,p,21,9,.61,.79);
    crystal(c,p,0,-3,.08,1.09);
    paint(c,'M-37 13L-21 5L-6 11L6 4L18 10L28 8L40 19L35 30L8 39L-25 33L-41 24Z',rock);
    flat(c,'M-36 16L-22 9L-6 16L7 9L18 14L30 12L14 24L0 20L-10 26Z',dark);
    flat(c,'M-29 16L-20 12L-11 15L-21 19Z M-12 29L9 17L17 20L4 29L-3 31Z M22 21L29 15L34 21L26 24Z',mid);
    flat(c,'M-10 28L8 18L12 19L-1 26Z M24 20L29 16L32 18Z',light);
    if(i===3){crystal(c,p,-21,18,-.75,.48);star(c,21,-18,10,ivory)}
    return
  }
  c.save();c.translate(0,6);c.scale(1,1.12);stone(c,p);c.restore();
  if(i===0){
    paint(c,'M-35 8L-32 -17L-14 -34L10 -37L24 -21L17 0L-11 13Z',mid);
    flat(c,'M-31 -16L-13 -32L9 -34L-2 -23L-16 -12Z M-33 4L-30 -13L-24 -11Z',light);
    flat(c,'M-16 -12L-2 -23L9 -34L22 -20L12 -20L-4 -7L-9 10Z',dark);
    stroke(c,'M-22 -22L-13 -30L-3 -32',ivory,2.3)
  }else{
    paint(c,'M-40 5L-37 -18L-2 -36L20 -29L21 -12L-15 8Z',mid);
    flat(c,'M-35 -17L-2 -34L18 -28L-12 -14Z',light);
    flat(c,'M-12 -14L18 -27L19 -12L-12 4Z',dark);
    stroke(c,'M-31 -16L-4 -29M-35 -8L-16 -5',ivory,2.1)
  }
  paint(c,'M-13 16L-7 -5L16 -19L34 -14L40 6L25 20L5 24Z',mid);
  flat(c,'M-5 -4L16 -17L32 -13L12 -1Z M-10 14L-6 -1L-1 1L-5 15Z',light);
  flat(c,'M12 -1L32 -12L38 6L24 18L4 21Z',dark);
  flat(c,'M-26 19L-13 24L-21 29L-31 25Z M18 9L31 -4L33 2L27 9Z M10 29L21 26L17 31Z',mid);
  stroke(c,'M1 -5L15 -13L21 -13',ivory,2.3)
}
function leaf(c,p,x,y,r,k){
  c.save();c.translate(x,y);c.rotate(r);c.scale(k,k);
  paint(c,'M0 2Q-18 -7 -9 -23Q-9 -16 -6 -16Q-7 -28 3 -39Q4 -29 11 -22L9 -22Q18 -8 0 2Z',p[0],ink,3.2);
  flat(c,'M0 0Q5 -13 0 -25Q11 -15 9 -8Q7 -3 0 0Z',p[1]);
  flat(c,'M-3 -5Q-10 -13 -3 -23L1 -31Q-3 -22 -3 -5Z',p[2]);c.restore()
}
function blossom(c,x,y,i,s){
  const frost=i===2;
  c.save();c.translate(x,y);c.scale(s,s);
  for(let k=0;k<5;k++){
    c.rotate(tau/5);
    paint(c,'M0 4Q-13 -7 -5 -17L0 -14L5 -18Q12 -4 0 4Z',frost?'#eeffff':i===1?'#c587e8':'#fe5540',ink,2.5);
    flat(c,'M0 2L-4 -11L0 -7L5 -13L4 -3Z',frost?'#8ccfe2':i===1?'#8547b4':'#a92442')
  }
  oval(c,0,0,6,6,ink);oval(c,0,0,4.5,4.5,brass);oval(c,-1,-1,2,2,ivory);c.restore()
}
function berries(c,x,y){
  for(const [a,b] of [[-7,-2],[3,-7],[6,4],[-3,7]]){
    oval(c,x+a,y+b,6.7,6.7,ink);oval(c,x+a,y+b,5,5,'#e6493c');oval(c,x+a-1,y+b-2,2,1.7,'#ffdc94')
  }
}
function herb(c,i,root){
  const p=hues.herb[i];
  if(i===2&&root){
    paint(c,'M-7 -1L7 -6Q13 0 9 11L23 15L33 27L19 20L10 21L15 30L9 40L6 28L0 23L-8 35L-26 43L-15 30L-11 17L-18 21L-32 21L-17 13Z','#ffe7ac');
    flat(c,'M-5 2L7 1L5 10L-6 14L5 14L-4 22L-13 29L-8 15Z','#c08459')
  }else{
    stroke(c,'M-14 40Q-2 19 2 -12',ink,9);
    stroke(c,'M-14 40Q-2 19 2 -12','#a39b4c',4)
  }
  c.save();
  if(i===2&&root){c.translate(0,-13);c.scale(.87,.71)}
  leaf(c,p,-3,16,-1.55,.98);leaf(c,p,1,10,1.49,1.08);
  leaf(c,p,-3,10,-.83,1.2);
  if(i===0)leaf(c,p,-3,3,-.1,1.19);
  leaf(c,p,1,8,.87,1.15);
  if(i===1){
    stroke(c,'M0 12Q6 -10 13 -33',p[1],4);
    blossom(c,15,-32,i,.63);blossom(c,2,-22,i,.72);blossom(c,13,-10,i,.84)
  }else if(i===2)blossom(c,1,-22,i,1.16);
  else if(i===3){blossom(c,2,-17,i,1.38);star(c,2,-17,12,'#ffda67')}
  else berries(c,5,-11);
  if(i!==2||!root){leaf(c,p,-6,18,2.04,.83);leaf(c,p,-6,19,-1.96,.73)}
  c.restore()
}
function hide(c,i){
  const [mid,dark,light,trim]=hues.skin[i];
  const d='M-14 -39Q0 -33 14 -39L25 -28L37 -32L41 -15L29 -10L23 7L39 25L24 38L12 29L0 39L-13 29L-25 38L-40 24L-25 7L-29 -11L-42 -16L-38 -32L-25 -28Z';
  paint(c,d,i===2?light:dark);
  flat(c,'M-13 -36Q0 -31 13 -36L22 -24L35 -28L37 -17L25 -13L19 7L31 24L23 29L11 20L-1 29L-16 21L-26 30L-36 24L-20 6L-26 -15L-36 -19L-35 -27L-24 -24Z',mid);
  if(i===3){
    for(let y=-19;y<=17;y+=13)for(let k=-1;k<=1;k++){
      c.save();c.translate(k*13,y-(k?4:0));c.scale(k?.88:1,1);
      paint(c,'M-7 -4L0 -7L7 -4L5 5L0 10L-6 4Z',mid,dark,2.3);
      flat(c,'M-6 -3L0 -6L6 -3L0 -1L-4 5Z',light);
      stroke(c,'M-5 -2L0 -5',trim,1.8);c.restore()
    }
  }else if(i===2){
    flat(c,'M-24 -18L-10 -23L-17 -14L-4 -22L0 -34L7 -21L19 -22L15 -17L23 -18L15 -4L17 5L8 0L9 12L2 7L0 24L-7 13L-8 19L-15 7L-14 -1L-20 4L-16 -9Z',light);
    flat(c,'M-22 -15L-11 -8L-17 -8L-15 -1Z M-1 -24L6 -10L1 -14L-3 -7Z M19 -12L15 0L9 -12L13 -8Z M4 9L0 16L-5 2L0 7Z',dark)
  }else{
    flat(c,'M-30 -23L-21 -20L-10 -31L3 -28L-9 -17L-16 -1L-17 11L-27 22L-22 11L-21 -11Z',light);
    if(i===1){
      stroke(c,'M-14 10Q-8 -4 9 -7L16 -17 M-10 21Q-7 8 12 3',dark,4.5);
      stroke(c,'M-11 10L-3 4M-4 16L5 9',light,2);
      for(let a=-15;a<=9;a+=6)stroke(c,'M'+a+' -27l4 2',trim,2)
    }else stroke(c,'M-14 18L-5 10L1 12L14 -4',dark,3)
  }
}
function sprig(c,i){
  if(i===1){
    paint(c,'M0 2Q13 -16 27 -15Q14 -12 9 -1Q19 -9 29 -6Q22 -6 11 7L-2 9Z','#91c65e',ink,2.6);
    flat(c,'M2 2Q9 -8 16 -10L5 2Z','#e0f28f')
  }else if(i===3){
    paint(c,'M-3 4L-7 -13L3 -8L11 -21L13 -9L23 -14L17 -2L24 3L9 8Z','#f36635',ink,2.8);
    flat(c,'M0 4L9 -11L8 -2L15 -4L9 4Z','#ffdf5b')
  }else{
    paint(c,'M-3 5L3 -14L6 -6L23 -21L17 -9L25 -12L17 0L26 -2L7 7Z',i===2?'#c9f2ff':'#78ae48',ink,2.7);
    flat(c,'M2 5L14 -10L12 -3L20 -7L10 3Z',i===2?'#68a0b9':'#376136')
  }
}
function rings(c,p){
  oval(c,0,0,19,17,ink);oval(c,0,0,16,14,p[2]);
  stroke(c,'M-8 9C-19 -5 -2 -17 8 -8C19 2 3 15 -5 6C-10 0 -1 -7 5 -2L2 2',p[0],2.4);
  stroke(c,'M9 11L6 6M-13 -8L-10 -6',p[1],2.2)
}
function timber(c,i){
  const p=hues.wood[i];
  c.save();c.translate(-10,-14);c.rotate(-1.33);sprig(c,i);c.restore();
  paint(c,'M-32 2L9 -32C27 -44 50 -15 38 1L-8 34Z',p[0]);
  flat(c,'M-11 20L38 -11L36 0L-9 32Z M-25 4L10 -25L22 -29L6 -16Z',p[1]);
  stroke(c,'M-28 2L9 -28L17 -31M-3 6L10 -4',p[2],3);
  stroke(c,'M27 -10L15 -2L9 8M18 6L26 2',p[1],2.9);
  c.save();c.translate(-21,18);c.rotate(.36);c.scale(1,1.16);rings(c,p);c.restore();
  if(i===2)flat(c,'M-27 -3L11 -33L26 -33L18 -28L6 -26L-1 -16L-7 -16L-18 -5Z',p[3]);
  if(i===3){stroke(c,'M2 5Q13 -8 18 -9L28 -20',brass,3.2);star(c,23,-15,7,ivory)}
}
function fish(c,i){
  const [mid,dark,light,fin]=hues.fish[i];
  c.save();c.rotate(-.55);c.scale(.93,.95);
  paint(c,'M-24 -10Q-13 -18 -4 -32L4 -26L15 -27L26 -14L-8 2Z',fin,ink,3);
  paint(c,'M-30 -3Q-39 -20 -50 -21L-46 -4L-50 14Q-38 14 -28 5L-21 3Z',fin);
  flat(c,'M-46 -15L-32 -2L-44 -6Z M-47 10L-33 3L-42 10Z',light);
  paint(c,'M-28 2Q-1 34 17 26L10 5Z',fin,ink,3);
  paint(c,'M-35 -2C-7 -32 32 -26 45 -7L41 -3L46 1C25 27 -6 16 -35 4Z',mid);
  flat(c,'M-30 -3Q-11 -21 12 -20L27 -16Q-4 -11 -13 -2Z',dark);
  flat(c,'M-25 4Q0 10 19 5L39 1Q19 24 -25 4Z',light);
  if(i===1)flat(c,'M-21 -7L-15 -12L-16 1Z M-10 -12L-3 -16L-4 -1Z M3 -16L9 -17L7 -5Z',dark);
  if(i===2){
    stroke(c,'M-24 2Q-1 -7 12 -4',fin,4);
    for(const x of [-15,-5,5])oval(c,x,-10,2,2,light)
  }
  if(i===3)flat(c,'M-20 1Q-9 -14 -4 -11L1 -3L6 -6L13 -1L9 5L-9 7Z M20 -16L33 -11L21 -7Z',light);
  stroke(c,'M18 -14Q9 -3 20 8',dark,3.1);
  paint(c,'M11 -1Q11 12 -5 16L0 6Z',fin,ink,2.4);
  oval(c,30,-7,5.6,5.6,light);oval(c,30,-7,3.9,3.9,ink);oval(c,29,-8,1.4,1.4,ivory);
  stroke(c,'M38 -3L42 -4',ink,2.2);
  if(i===3)stroke(c,'M38 1Q41 13 33 12','#fbc868',2.4);c.restore()
}
function material(c,m){
  const i=m.tier-1;
  switch(m.skill){
    case 'mine':return ore(c,i);
    case 'herb':return herb(c,i,true);
    case 'wood':return timber(c,i);
    case 'fish':return fish(c,i);
    case 'skin':return hide(c,i)
  }
}
function showIcon(c,m){tile(c,tiles,m.id,material,m)}
