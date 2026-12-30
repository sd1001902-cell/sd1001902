/* 六件套图形只在首次用到时生成 2 倍小图。配色偏冷，地面大红留给敌方预警。 */
const khSuArt=new Map();
function khSuSprite(id){
  if(khSuArt.has(id))return khSuArt.get(id);
  const size=128,im=mkCv(size*2,size*2),c=im.getContext('2d');
  c.scale(2,2);c.translate(64,64);c.lineJoin=c.lineCap='round';
  const ivory='#fff3c0',gold='#e4a64d',ink='#221929',mint='#c7ffe9',ice='#cefdff',pink='#fbd6ff';
  function path(d,f,b=ink,w=2){
    const p=new Path2D(d);
    if(f){c.fillStyle=f;c.fill(p)}
    if(b){c.strokeStyle=b;c.lineWidth=w;c.stroke(p)}
  }
  const line=(d,b,w)=>path(d,null,b,w);
  function disk(x,y,r,f,b,w=2){
    c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=f;c.fill();
    if(b){c.strokeStyle=b;c.lineWidth=w;c.stroke()}
  }
  function shine(col,r=58,x=0,y=0){
    const a=c.createRadialGradient(x,y,0,x,y,r);
    a.addColorStop(0,col+'cf');a.addColorStop(.52,col+'62');a.addColorStop(1,col+'00');
    c.fillStyle=a;c.fillRect(x-r,y-r,r*2,r*2)
  }
  function radial(n,f){
    c.save();for(let i=0;i<n;i++){f(i);c.rotate(TAU/n)}c.restore()
  }
  switch(id){
    case 'gate':
      path('M-49 50V-39L-56 -52L-22 -45L0 -56L23 -45L56 -52L49 -39V50Z','#312538','#bc935c',3);
      path('M-43 47V-33H43V47ZM-54 -43L0 -52L54 -43L45 -30H-45Z','#783c34','#dca966');
      for(const x of [-36,-24,-12,0,12,24,36])line('M'+x+' -28v73',ink,x?3:5);
      for(const y of [-18,6,30]){
        c.fillStyle='#2c2a36';c.fillRect(-46,y-5,92,10);
        for(const x of [-39,-19,19,39]){shine('#ee4823',12,x,y);disk(x,y,3.5,'#de542f','#ffa568',1.3)}
      }
      path('M0 -51L11 -40L0 -29L-11 -40Z','#f08539',ivory,2);
      break;
    case 'pillar':
      path('M-20 -46L-9 -56L-6 -42L8 -57L20 -49V48L8 43L-4 53L-20 49Z','#798692');
      path('M-20 -46L-9 -56L-8 20L-12 51L-20 49Z','#b7c7c4',null);
      path('M8 -57L20 -49V48L8 43V18L2 12L10 -4Z','#49556b',null);
      path('M-25 -29H25V-17H-25ZM-26 20H26V34H-26Z','#936339',ivory);
      line('M-20 -24H19M-19 28H20',gold,3);
      line('M-6 -47L0 -37L-3 -30M-18 13L-3 1L-10 -3L1 -14M12 14L-3 1M-10 46L-5 36','#263546',3);
      line('M-13 10L0 1L-7 -3L1 -12M0 1L9 10','#fceca7',2);
      break;
    case 'crack':
      c.scale(1,.52);
      radial(7,(i)=>{const p=i%2?'M0 0L16 8L25 3L55 10M17 8L22 24':'M0 0L11 -2L18 4L41 -7';line(p,ink,6);line(p,gold,2)});
      break;
    case 'arm':
      path('M-55 23Q-47 -2 -32 -6L-37 -18L-18 -10L-25 -25L-3 -15L12 -34L19 -15L7 -3L-13 1L-32 17Z','#711f35','#f38d62');
      path('M-11 -13L8 -21L19 -5L5 5Z','#bb4943',gold);
      path('M10 -17L18 -29L33 -28L39 -18L31 -10L21 -6Z','#ac4236','#fda37f');
      path('M27 -28L27 -39L55 -53L37 -25Z','#f2946b',ivory);
      line('M20 -27L23 -18M26 -27L29 -19M-43 5L-26 0','#f3bf79',2.5);break;
    case 'flare':
      shine('#ffa949',42);radial(6,()=>path('M0 2L-2 -9L1 -50L3 -11Z',ivory,null));break;
    case 'lamp':
      shine('#ffc02e');
      path('M0 -55V-38M0 32V54',null,gold,7);
      path('M-28 -23L0 -40L28 -23L22 23L0 35L-22 23Z','#f38e27','#77422e',4);
      path('M0 -30L14 -17L11 17L0 28L-11 17L-14 -17Z','#fff4ae','#ffda6e');
      line('M-28 -22H28M-20 23H22','#7e3e29',6);
      line('M-29 -25H29M-22 21H22',ivory,3);break;
    case 'dawn':
    case 'wheel':
      shine('#ffbf39');radial(8,()=>path('M-5 -28L0 -59L6 -28L0 -17Z','#ec9027',ivory,2.5));
      disk(0,0,33,'#ffc13555',gold,5);disk(0,0,29,id==='dawn'?'#ffb735':'#58383635',ivory,3);
      if(id==='dawn'){disk(0,0,21,'#ffed89');disk(-3,-5,12,'#fff8ce')}
      else radial(8,()=>path('M0 -37L4 -31L0 -25L-4 -31Z',ivory,null));
      break;
    case 'ray':
      path('M-17 -58H17L4 50L0 59L-4 50Z','#f5b24566',null);
      line('M-9 -48L-5 34M9 -48L5 34M0 -60L0 48',ivory,2);
      shine('#ffe274',25,0,32);break;
    case 'fan':
      path('M-51 -54Q47 -47 57 0Q47 47 -51 54Q13 38 19 0Q13 -38 -51 -54Z','#ffdf6980',null);
      line('M-25 -50Q74 0 -25 50M-12 -30Q46 0 -12 30',ivory,4);
      for(const i of [-1,0,1])path('M-23 0L39 '+(i*24)+'L-8 '+(i*4)+'Z',gold,null);break;
    case 'arrow':
      path('M-63 -1L23 -6L2 -21L62 0L2 21L23 6L-63 1Z','#f79c31',ivory,2);
      path('M-60 0L31 -3L46 0L31 3Z',ivory,null);
      shine('#ffe068',22,32,0);break;
    case 'boar': case 'hound': case 'steed': case 'baize':
      {
        const white=id==='baize',boar=id==='boar',horse=id==='steed',body=white?'#8bdfb5':boar?'#e29355':horse?'#93acd8':'#6fc1c0',rim=white?mint:boar?ivory:ice;
        const torso=boar?'M-40 5Q-38 -36 5 -29L-2 -37L26 -17L43 -9L55 -10L53 7L40 8Q27 21 -29 14Z':
          horse?'M-42 3Q-35 -16 1 -9L18 -37L42 -40L54 -13L47 -8L30 -21L22 8Q14 21 -29 11Z':
          'M-39 3Q-37 -17 -5 -12L22 -27L28 -39L36 -25L44 -30L44 -17L58 -15L48 -6L35 -4Q29 15 -4 8L-28 12Z';
        path('M-29 -3Q-50 0 -58 -24Q-31 -18 -32 -9L-41 -18L-24 -12Z',body,rim);
        path('M-37 0L-45 20L-56 29L-52 33L-33 24L-17 4M13 -3L28 10L53 15L53 8L34 2L26 -8','#608189',rim);
        path(torso,body,rim);
        path('M-22 -7L-8 3L-26 17L-23 33L-29 32L-36 14L-27 9M4 1L23 1L34 19L30 30L24 28L26 22L7 16',body,rim);
        if(horse||white){
          path(white?'M1 -6Q-12 -19 16 -31L6 -38Q33 -36 33 -15L16 15L17 5L2 14L7 0Z':'M17 -37L27 -42L14 -22L7 -2L2 -15L-18 -11L-8 -20L-24 -26L-2 -30L-7 -36Z',white?'#eaffdf':'#6b7daf',rim);
          line(white?'M35 -24L32 -40L41 -53M32 -40L22 -50':'M36 -39L46 -54',ivory,4)
        } else if(boar)path('M39 4Q56 7 59 -23Q56 -10 40 -7Z',ivory,ink,1);
        else line('M4 -8L13 -20L3 -17M15 -16L26 -31',ivory,3);
        path('M-32 -6L-12 -6L-20 2L-15 6L-24 10L-26 18L-32 15L-24 6Z',rim,null);
        if(white)path('M-4 -4L13 -19L6 -9L20 -11L8 0L20 -3L14 6L9 3L0 9L2 3Z','#58ac8d',null);
        if(boar)path('M9 -16L17 -30L24 -20L17 -14L26 -11L10 -6L5 -12L0 -22L-11 -17L-21 -20L-6 -25Z','#92503e',null);
        disk(boar?39:41,horse?-28:boar?-8:-17,3.1,ink,ivory,1);
        line('M-20 -3Q-8 4 -1 0M-53 5H-39M-55 11H-49',rim,2.3);
      }break;
    case 'mist':
      for(let k=0;k<7;k++){const a=k*TAU/7;shine('#92cc5b',25,Math.cos(a)*37,Math.sin(a)*23)}
      line('M-55 10Q-23 41 -9 22Q-1 14 -10 12M20 27Q49 21 49 7Q43 -9 27 -1','#d8ff81',3);
      break;
    case 'venom': case 'spark': case 'soul':
      {
        const type=id==='spark'?'#ff891c':id==='soul'?'#c997fa':'#b0ea51';
        path('M-57 0Q-34 -1 14 -10Q52 -22 58 0Q55 21 17 13Z',type,null);
        line('M-44 0Q10 -1 41 0',ivory,4);
        shine(type,23,37,0);disk(37,0,8,ivory);
      }break;
    case 'shade':
      path('M5 -53L31 -43L18 -25L27 -12L13 -11L30 2L53 -4L28 13L10 9L39 41L18 36L-5 19L-27 38L-56 46L-32 11L-42 21L-47 8L-16 -12L-56 -7L-20 -30L-32 -45Z','#251c38','#9660b8');
      path('M-45 -11L-15 -31L-21 -41L0 -48L-12 -36L-4 -34L-17 -20ZM-25 -4L-10 -13L11 -7L-3 -4L10 8L-11 4L-33 23Z','#684990',null);
      line('M-15 -9L6 -10L-2 0M-23 17L-10 8M-33 23L-27 17','#ad7cce',2);
      line('M5 -33L19 -36','#fb8468',4);break;
    case 'kill':
      path('M-62 -3L21 -10L62 -8L45 1L-45 12L-29 4Z','#21152c','#aa7eca',2);line('M-60 5L55 -6','#f8969f',1.5);break;
    case 'eyes':
      for(const x of [-21,21]){shine('#ff241e',25,x,0);disk(x,0,8,'#ff3721');disk(x,0,4,ivory)}
      break;
    case 'snake':
      line('M-12 54Q18 30 -5 8Q-39 -26 0 -38','#284327',15);
      line('M-12 54Q18 30 -5 8Q-39 -26 0 -38','#76b375',10);
      line('M-12 54Q18 30 -5 8Q-39 -26 0 -38','#b3e592',4);
      path('M-14 -30L-21 -51L1 -48L19 -38L12 -28L-1 -27Z','#6aba72','#27432d',3);
      path('M-16 -42L-9 -39L-12 -45L-4 -40L-5 -48L4 -41L0 -31L-8 -30Z','#32795c',null);
      line('M-7 -22L-1 -20L-4 -15M0 -5L5 -3L4 2M5 18L9 21L6 26M-4 34L0 38L-4 40','#51825d',2.5);
      line('M11 -27Q23 -18 9 -14L6 -11M9 -14L15 -10','#e79473',1.7);
      line('M8 -27V-20M15 -29V-23',ivory,2.8);disk(7,-39,4,'#ffe159',ink);break;
    case 'veil':
      path('M-57 37Q-57 -42 0 -46Q57 -42 57 37L31 4L15 22L0 5L-15 22L-31 4Z','#55cfe55c','#aefaff',2.4);
      line('M-54 12Q-32 -31 0 -33Q32 -31 54 12M-43 19Q-29 -18 0 -4Q29 -18 43 19',ice,2.8);
      path('M0 -42L11 -29L0 -15L-11 -29Z',ice,null);break;
    case 'banner':
      line('M-18 57V-51M-30 -39H36',ink,6);line('M-18 57V-51M-30 -39H36',gold,3);
      path('M-10 -39Q9 -28 39 -38L33 -24L41 21L31 18L27 35L11 15L-7 19Z','#5c327c','#efbffa',2.5);
      line('M-5 -32Q17 -24 30 -31L34 9L1 11ZM10 -24L26 -12L13 3L5 -10L12 -15L17 -10',pink,2.6);
      path('M-18 -59L-13 -48L-18 -38L-23 -48Z',ivory,gold);break;
    case 'wing':
      path('M-52 22Q-19 -24 21 -22L60 -55Q55 -28 41 -17L59 -23Q52 -3 22 7L42 3Q27 29 2 24L14 33Q-6 53 -52 22Z','#9e3b2e','#ffbc55',2);
      path('M-51 23Q-23 -10 9 -12L50 -42L33 -15L-5 2L47 -11L12 8L22 11L-13 20L-2 26L-26 31Z','#ff8c2e',null);
      line('M-48 22Q-30 -1 6 -6L39 -31M-38 19L2 6M-39 24L-18 23',ivory,3);break;
    case 'dragon':
      {
        const body='M-60 18Q-42 -30 -17 4T17 2L27 -6';
        path('M-57 17L-51 -2L-46 0L-38 -17L-35 -10L-20 -21L-23 -10L-14 -12L-15 -3L-19 -1L-27 -4L-38 -4L-45 4Z','#4d92bc','#bdecff',1.4);
        line(body,'#3975a8',19);line(body,'#87dcf8',14);line(body,ice,3);
        line('M-44 7L-40 1L-38 -8M-34 1L-29 -3L-28 -10M-22 4L-17 1L-13 -7M-10 15L-4 10L1 1M4 19L9 13L11 6','#3c86aa',2);
        path('M17 7L-3 -10L14 -7L5 -29L28 -18L39 -27L41 -15L56 -12L60 0L44 4L49 10L35 11L27 5L6 21Z','#7ccfeb',ice);
        line('M23 -16L5 -33L1 -41M5 -33L-13 -37M37 8Q51 26 59 13M31 5Q32 23 18 28',ivory,2);
        path('M10 -23L35 -8L23 -7L12 -12L23 -3L11 2L24 2L14 9L32 5L26 13L38 4L28 -3L36 -6L42 -17L34 -14Z','#488aba',null);
        path('M27 -16L46 -9L38 -8L42 -4L34 -8Z',ice,null);
        line('M45 3L46 8L48 3M53 1L54 5L56 0',ice,2);
        disk(42,-9,3.4,ink);disk(43,-10,1.4,ivory);
        line('M40 0L57 -2M55 -8L53 -7','#33729f',2)
      }break;
    case 'drum':
      path('M-36 -31L17 -36Q58 -5 37 24L-18 42L-43 20Z','#703855',gold,4);
      disk(10,-5,35,'#ead9b9','#b28551',4);
      disk(10,-5,30,'#7054a3',pink,2);c.save();c.translate(10,-5);
      radial(10,()=>disk(0,-35,2.7,ivory));
      path('M7 -25L-14 1L-1 2L-8 24L16 -5L4 -5Z',ivory,null);c.restore();
      line('M-54 -36L-30 3M44 -29L52 -54',gold,6);disk(-54,-37,7,ivory);disk(52,-54,7,ivory);
      break;
    case 'thunder':
      c.scale(1,.57);line('M-55 -4L-40 -32L-16 -33L-12 -44L26 -37L33 -28L49 -32L55 6L48 16L43 33L4 44L2 37L-22 44L-36 21L-50 24Z','#cab0fa',3.5);
      radial(6,()=>line('M1 -45L6 -54L3 -58',pink,3));break;
  }
  khWlSuitArt(id,c,path,line,disk,shine);
  khSuArt.set(id,im);
  return im
}
