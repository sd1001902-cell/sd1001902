// 团本衣冠。原稿坐标与职业骨架共用，背饰随呼吸、骑行、跑动收放，肩甲与头盔分别跟随肩线和头部。
// 角色、背包和图鉴共用职业套装色板。染色仍然优先。
const suitCloth=Object.fromEntries(Object.entries(KH_PATTERN).map(([cls,rows])=>[cls,rows.map(row=>row[2].split(' ').map(c=>'#'+c))]));
const suitInk='#1a182a',suitPearl='#ffedc0',suitStar='M0 -11L3 -3 9 0 3 3 0 11 -3 3 -9 0 -3 -3Z';
function suitTone(role,id,spec){
  const [c1,c2,c3,c4]=suitCloth[role][id-1];
  return {c1,c2,c3,c4,vanityDye:'raid',v:spec.v}
}
function suitPaint(A,slot,id){
  const {G,low,item}=A;
  const spec=item(slot),[mid,dark,trim,gem]=suitCloth[A.role][id-1];
  A.part(spec?.vanityDye?slot:'');
  const mix=(x,y,u,v,a,b,c)=>low?b:G(x,y,u,v,a,b,c);
  const metal=mix(-14,-30,5,28,'#fff2c7',trim,'#976144');
  return {mid,dark,trim,gem,mix,metal}
}
function suitSpark(A,x,y,k,c){
  A.X(x,y,0,()=>A.P(suitStar,c,null),k);
}
function suitLantern(A,x,y,k,lit,trim){
  const {X,P,L,E}=A;
  X(x,y,0,()=>{
    P('M-17 -14L15 -14 14 11 1 17 -16 11Z','#493037',suitInk,2.5);
    P('M-12 -10L10 -10 9 8 -1 12 -12 8Z',lit?'#ffb83d':'#a65b39',null);
    if(lit)E(-1,-1,6,10,'#fff0a9');
    L('M-3 -12V11M-14 0H11','#915137',2.6);
    P('M-22 -10Q-5 -14 -3 -23Q3 -17 21 -16L14 -9 -16 -6Z',trim,suitInk,2);
    L('M-14 12L0 16 14 11M0 17V29',trim,3.3);
    E(-2,-23,4,4,trim,suitInk,1.5);
  },k)
}
function suitFeather(A,x,y,a,w,h,mid,shade,light){
  A.X(x,y,a,()=>{
    A.P('M0 0Q-21 8 -12 42L-5 56 -11 53Q-8 84 0 101Q13 72 12 48L7 55Q24 11 0 0Z',mid,suitInk,2.1);
    A.P('M0 6Q4 57 0 96L12 54 4 61Q21 19 0 6Z',shade,null);
    A.P('M-12 30Q-10 2 0 5L-7 46 -6 27Z',light,null);
    if(!A.low)A.L('M-2 6Q-5 31 0 88',light,1.6)
  },w,h)
}
function suitBack(A){
  if(A.wl)return wlSuitBack(A);
  const {role:r,mantle:n,P,G,X,E,L,time:t,look,riding,move,rank,low}=A;
  const key=r+n,full=rank===6,wear=A.specialCape&&!look.ksCape;
  const {mid,dark,trim,gem,metal,mix}=suitPaint(A,'back',n);
  const sway=Math.sin(t*2),air=.03*sway+.12*move,shrink=riding?.57:1;
  const gemLight=full?suitPearl:gem;
  const two=fn=>{for(const d of [-1,1])X(0,0,0,()=>fn(d),d,1)};
  // 背部披肩在上马后收进鞍后，上半部仍然张开。
  const drape=fn=>{
   if(!A.gait)return X(0,-155,air,()=>{A.c.translate(0,155);fn()},1,shrink);
   const g=A.gait,delay=Math.sin(g.phase-.78);
   const pitch=-(A.sx/A.sy)*Math.tan(A.pose.lean)+.012*delay;
   const sail=.066+.10*g.run+.021*delay;
   const lift=.046+.064*g.run+.012*Math.cos(2*g.phase-.86);
   X(0,-155,air*(1-move),()=>{
     A.c.transform(1,move*pitch,-move*sail,1-move*lift,0,0);
     A.c.translate(0,155);fn()
   })
  };
  switch(key){
    case 'warrior1':
      if(wear)drape(()=>two(()=>{
        P('M17 -150L48 -153 59 -44 42 -18 24 -56Z',mid);
        L('M44 -132L53 -46 42 -29 33 -51',trim,3);
        for(let j=0;j<7;j++)X(62+j*5,-134+j*19,-.22+.07*sway,()=>{
          const d=j%2?'M0 -12V11':'M-7 -5Q-7 -15 0 -14Q7 -15 7 -4V5Q7 14 0 13Q-7 14 -7 4Z';
          L(d,suitInk,9);L(d,full&&j===6?gem:'#96877e',4.6)
        });
      }));
      break;
    case 'warrior2':
      if(wear)drape(()=>two(()=>{
        P('M18 -134L47 -142 75 -78 65 -67 74 -55 47 -37 23 -71Z',dark);
        P('M39 -124L61 -121 69 -95 49 -81 28 -93Z M52 -78L72 -87 76 -64 53 -52Z',mix(30,-117,65,-66,'#99988e',mid,dark));
        L('M43 -116L56 -93 51 -84M63 -76L68 -67',gem,3)
      }));
      break;
    case 'warrior3':
      if(wear)drape(()=>two(()=>{
        P('M-1 -177Q37 -163 78 -198L63 -154Q82 -80 142 -37L109 -46 132 -13 86 -28 77 -11 41 -39 22 -19 -5 -51Z',mix(51,-146,110,-34,mid,'#34253c','#1b172b'));
        P('M32 -137Q76 -56 127 -21L86 -35 76 -17 49 -46 27 -26Z',mix(37,-55,114,-20,'#5c2536','#b73440','#e56a45'),null);
        P('M65 -125Q81 -80 125 -46L92 -59 94 -47Z','#4c405d',null);
        L('M14 -171Q50 -162 75 -191L65 -162',trim,4);
        if(full)for(let j=0;j<4;j++)suitSpark(A,84+j*14,-31-((t*24+17*j)%57),.38,'#ffac58')
      }));
      break;
    case 'paladin1':
      if(wear)drape(()=>two(()=>{
        P('M17 -148L43 -151Q49 -91 75 -40L40 -21 11 -55Z',dark);
        L('M50 -103L68 -42 42 -27',trim,4);
        L('M35 -165Q79 -185 99 -136L106 -99',suitInk,8);
        L('M35 -165Q79 -185 99 -136L106 -99',trim,3.3);
        X(106,-99,.14*sway,()=>suitLantern(A,0,19,1.15,full,trim))
      }));
      break;
    case 'paladin2':
      X(0,-189,0,()=>{
        for(let j=0;j<8;j++)X(0,0,j*Math.PI/4,()=>{
          P('M-14 -78L0 -130 14 -78Z',metal);
          P('M0 -120L-9 -84 0 -84Z',gemLight,null)
        });
        E(0,0,91,91,mix(0,-86,0,60,'#ec9550',mid,'#8f3425'),suitInk,5);
        E(0,0,86,86,null,trim,5);E(0,0,77,77,null,'#772d24',3);
        if(!low)for(let j=0;j<6;j++)X(0,0,j*Math.PI/3,()=>{
          L('M-20 -53Q4 -42 14 -67Q24 -56 35 -57',trim,4)
        });
        if(full)for(let i=0;i<4;i++)X(0,0,i*Math.PI/2+t*.75,()=>suitSpark(A,0,-86,.91,suitPearl))
      });
      break;
    case 'paladin3':
      if(wear)two(()=>{
        X(30,-157,.046*sway-.05*move,()=>{
          P('M-14 6C-4 -88 89 -71 85 -138C117 -104 121 -51 97 -14L111 -29Q117 8 78 56L91 48 55 102 31 80Z',mix(15,-73,115,-50,'#faf9ed','#ced4e6','#817fa9'));
          P('M87 -126Q120 -80 83 -29L55 -9Q100 -79 87 -126ZM97 -12Q98 14 76 29L61 24Z','#fffcec',null);
          L('M11 -10Q79 -48 84 -107Q76 -58 97 -69M20 20Q70 4 104 -22','#f4d197',4);
          for(let i=0;i<3;i++)suitFeather(A,50-i*11,-15+i*3,(i-1.6)*.25,.93,(i===1?1.41:1.14)*shrink,'#e7e2dc','#a29fc3','#fffbf3');
          if(full)suitSpark(A,96,-72+sway*11,.95,'#fffad4')
        },riding?.77:1,1);
        if(!riding)P('M18 -139L45 -128Q41 -54 66 -22L30 -12 7 -55Z','#efebe5',trim,3)
      });
      break;
    case 'hunter1':
      if(wear){
        drape(()=>{
          const tail='M-19 -93Q-44 -51 -79 -32C-149 5 -153 -67 -118 -73Q-106 -77 -99 -63';
          L(tail,suitInk,29);L(tail,'#c87c31',24);
          L('M-58 -67L-45 -46M-81 -48L-72 -26M-108 -35L-102 -13M-132 -45L-120 -31M-135 -62L-119 -55','#583333',9);
          E(-101,-66,10,10,'#f1d394')
        });
        two(()=>{for(let i=0;i<3;i++)suitFeather(A,40,-142-i*6,-.47-i*.37,1.13,.73+i*.08,'#a75531','#78312b',full?'#f3be69':'#d2934c')})
      }
      break;
    case 'hunter2':
      if(wear)drape(()=>two(()=>{
        for(let j=0;j<6;j++)suitFeather(A,24+j*3,-157,-.03-.134*j,1.65,1.56-.105*j,j%2?'#448784':'#426481','#273b56',full?'#d8f8df':'#91c7bb');
        P('M28 -166L109 -106 87 -112 66 -90 30 -116Z','#529698');
        L('M39 -152L91 -114 71 -120 66 -101',trim,3)
      }));
      break;
    case 'hunter3':
      if(wear){
        drape(()=>{
          P('M-16 -148Q-49 -54 -147 -43L-112 -30 -134 -12 -85 -21 -93 -7 -23 -17 36 -49 56 -105Z',mix(-136,-11,-30,-81,'#736799','#454970',dark));
          L('M-132 -41L-94 -33 -112 -19Q-51 -50 -38 -80M-90 -25L-60 -31',trim,3)
        });
        P('M57 -302C-95 -226 -108 -158 -28 -63C-164 -139 -116 -281 57 -302Z',mix(-22,-298,-64,-172,'#fff9eb','#a6b7d8','#46527a'));
        L('M28 -292Q-108 -256 -86 -148',trim,4);
        for(let j=0;j<3;j++)X(-78+j*14,-202-j*14,-.42+.13*j,()=>{
          L('M0 59V-48',suitInk,8);L('M0 59V-48','#ccc7c1',3);
          P('M0 -51L-10 -38 -9 -12 0 -17 9 -12 9 -37Z','#e8e3dc');
          L('M0 -46V-17','#998a82',2)
        });
        if(full)suitSpark(A,41,-295,1+.15*sway,'#f5ecce')
      }
      break;
    case 'rogue1':
      if(wear)drape(()=>{
        P('M22 -146Q-26 -180 -134 -146L-93 -141 -110 -127 -76 -132 -80 -118 -49 -121 -76 -77 -56 -88 -97 -20 -61 -41 -60 -28 -6 -54 42 -33 35 -96Z',mix(-77,-173,-80,-50,'#649a9a',mid,dark));
        L('M9 -142Q-59 -168 -104 -147M-48 -112L-25 -121 -68 -54M-27 -75L-29 -52',full?'#a5d9ca':'#6e9193',4);
        P('M14 -119L72 -94 48 -90 65 -34 25 -53Z',mid)
      });
      break;
    case 'rogue2':
      if(wear)for(let j=-4;j<=4;j++){
        const a=j*.475;
        X(3,-147,a+.03*Math.sin(t*2+j),()=>{
          const tape='M0 12C42 -45 -48 -71 1 -126';
          L(tape,suitInk,21);L(tape,'#316259',16);
          L('M4 0C25 -45 -40 -79 1 -124','#8dc99a',4);
          X(0,-123,-a-.24,()=>{
            P('M-10 5Q-3 -15 15 -8L32 4 31 10 13 7 2 9Z','#6bab86');
            P('M-4 3L18 -4 25 2 9 0Z','#a4d9ae',null);
            E(11,1,5,2.9,full?'#faca4a':'#bba76a',suitInk,1.8);
          },j<0?-1:1,1)
        },1,.95)
      }
      break;
    case 'rogue3':
      if(wear)drape(()=>{
        P('M-26 -158Q-86 -155 -153 -46L-118 -59 -132 -23 -60 -60 27 -96 37 -146Z',mid);
        for(let j=0;j<6;j++)suitFeather(A,-11-j*8,-148+j*2,.14+.12*j,1.65,1.5-j*.07,j%2?'#414771':'#373250','#25223d','#9d93c0');
        for(let j=0;j<3;j++)suitFeather(A,-23,-150,.45+j*.31,1.4,.98,'#454064','#302a43','#aea5dc');
      });
      if(full)X(-76,-188+sway*1.8,0,()=>{
        P('M-36 49L-22 17Q-19 -5 1 -3Q5 -34 25 -20L35 -11 21 -10Q27 17 7 19L11 28H1L-4 19Z','#242134','#9e91be',2.5);
        P('M-30 38L-13 7 9 -2 -4 18Z','#494572',null);
        E(18,-15,3,2.5,'#ff9a48');L('M23 -12L31 -11',trim,2)
      });
      break;
    case 'priest1':
      if(wear)drape(()=>two(()=>{
        X(61,-134,.06*sway,()=>{
          P('M-29 9L20 -4Q13 119 76 126Q32 142 -15 127Q-25 77 -17 45Z',mix(-21,2,29,45,'#738b82','#f1dfbf','#fff2d6'));
          P('M-11 13Q22 55 -2 107Q-11 120 24 128L-10 120Z','#97af98',null);
          L('M8 6Q-3 105 48 126Q18 130 0 124',mid,5);
          if(full)suitSpark(A,11,95,.98,'#fffbe7')
        })
      }));
      break;
    case 'priest2':
      if(wear)drape(()=>two(()=>{
        const s='M23 -155C66 -121 133 -121 102 -72S130 -32 105 -4';
        L(s,suitInk,23);L(s,'#6f9bb4',18);L(s,'#c4e9f7',7);
        P('M90 -46Q39 -22 88 0Q75 -19 92 -24Z','#c3e9f2');
        if(full)E(106,-7,6,7,'#72edff','#f9f6cf')
      }));
      break;
    case 'priest3':
      if(wear)drape(()=>two(()=>{
        P('M-1 -164L48 -178C81 -119 37 -68 145 -23Q114 -5 51 -11L4 -30Z',mix(23,-43,90,-68,'#9d6174','#d89c9f','#fff2dc'));
        P('M42 -84Q30 -34 87 -10L49 -20 13 -47Z','#f0d3bb',null);
        L('M43 -132Q63 -38 125 -22L83 -20',trim,4)
      }));
      X(1,-219,0,()=>{
        E(0,0,92,92,'#856083',suitInk,3);
        E(0,0,87,87,'#9d89ba',trim,5);
        for(let i=0;i<10;i++)X(0,0,i*Math.PI/5,()=>{
          P('M0 -84Q-33 -54 0 -20Q34 -54 0 -84Z',i%2?'#d48894':'#eab592','#ae6e56',2);
          if(!low)P('M0 -69L-8 -52 0 -32 8 -52Z','#ffdcad',null);
          if(full&&i%2===0)suitSpark(A,0,-90,.8+.25*sway,'#fff0c7')
        })
      });
      break;
    case 'mage1':
      if(wear)drape(()=>two(()=>{
        P('M0 -119L36 -111Q51 -78 111 -44L81 -42 92 -21 32 -16Z',mid);
        L('M37 -92Q59 -65 97 -47L72 -49 84 -26 52 -31',trim,3)
      }));
      if(full)two(d=>X(113,-187+d*7*sway,0,()=>{
        P('M-16 3L0 15 17 3 6 0 0 4 -7 0Z',metal);
        E(0,-9,15,19,'#ff9a352e');
        P('M0 0Q-14 -4 2 -28Q15 -6 0 0Z','#ff9b31','#9d442f',1.8);
        E(0,-7,3.7,6.3,'#fffed4')
      }));
      break;
    case 'mage2':
      if(wear)drape(()=>two(()=>{
        P('M13 -158Q39 -159 61 -105C89 -41 125 -96 97 -104Q88 -106 81 -96Q97 -141 126 -105C161 -38 91 -2 9 -15Z',mix(71,-101,50,-14,'#f1fcff','#5c93b5','#254168'));
        P('M58 -55Q124 -20 121 -89Q115 -59 90 -60C134 -65 112 -130 84 -97C96 -130 138 -121 130 -67Q127 -38 111 -43L114 -38 100 -38 90 -30Z','#d2ecf7',null);
        L('M32 -73Q65 2 116 -41',trim,3);
        if(full)for(let i=0;i<3;i++)E(89+i*17,-121-9*Math.sin(t*2+i),4,5,'#e0f5ff')
      }));
      break;
    case 'mage3':
      if(wear)drape(()=>two(()=>{
        P('M12 -162L54 -144C66 -73 104 -72 136 -26Q112 -2 25 -8L0 -71Z',mix(30,-113,100,-51,'#775aab','#3e3369','#251f45'));
        P('M27 -95Q75 -69 118 -22L58 -16Z','#271e43',null);
        L('M35 -139Q69 -73 125 -26Q94 -13 48 -14',trim,3.1);
        if(!low){
          L('M61 -63L83 -48 72 -30 99 -31','#958cca',1.4);
          for(const [x,y] of [[61,-63],[83,-48],[72,-30],[99,-31]])suitSpark(A,x,y,.38,suitPearl)
        }
      }));
      if(full){
        E(0,-130,130,26,null,'#ebba71',2.7);
        for(let i=0;i<4;i++)suitSpark(A,130*Math.cos(t+i*Math.PI/2),-130+26*Math.sin(t+i*Math.PI/2),.81,suitPearl)
      }
      break;
  }
  A.part('')
}
function suitPauldrons(A,x,y){
  if(A.wl)return wlSuitPauldrons(A,x,y);
  const {role,form,P,E,L,X,rank,low}=A,n=form.shoulder,k=role+n;
  const {mid,dark,trim,metal,gem,mix}=suitPaint(A,'shoulder',n);
  const lit=rank===6,scale=A.race==='dwarf'?1.04:1;
  for(const d of [-1,1])X(x+(d===1?34:-35),y+(role==='rogue'?41:53),.025*A.stride,()=>{
    switch(k){
      case 'warrior1':
        P('M-16 -16L30 -26 49 7 33 24 -12 19Z',dark);
        P('M-19 -18L34 -31 52 1 -3 12Z',metal);
        P('M-10 -14L31 -25 43 -3 0 5Z',mid);
        for(let i=0;i<3;i++)E(3+15*i,-6-3*i,4.2,4.2,trim,suitInk,1.5);
        break;
      case 'warrior2':
        if(d<0)X(21,-6,.46,()=>{
          P('M-32 0L-32 -100 -10 -123 5 -103 23 -109 37 -88 32 9Z',mix(-33,-50,34,-44,'#9ca7ad','#6d7a88','#394452'));
          P('M-30 -98L-9 -121 1 -54 -10 -37 -15 -19Z','#b6bdc2',null);
          P('M19 -80L24 -106 34 -88 31 -30 23 -16Z','#40495a',null);
          L('M-28 -56L-9 -79 9 -69 32 -84M-2 -75L9 -45',lit?'#95f2d3':'#78c5ba',5);
          P('M-41 -42L0 -53 37 -38 44 -14 0 -21 -39 -8Z',metal);
          L('M-33 -19L-34 -36 -19 -40 -15 -29 -24 -27M0 -28L-3 -43 26 -33 23 -27','#754833',4)
        });
        P('M-20 -11L8 -33 39 -20 49 -1 38 13 15 22 -9 9Z',mix(2,-23,16,13,'#c1c8cc',mid,dark));
        P('M-15 -10L2 -28 19 -18 35 -19 46 -4 15 -7Z','#8f9dac',null);
        L('M0 -1L20 -4 26 11',lit?'#99e3d5':trim,4);
        break;
      case 'warrior3':
        P('M-22 -20L2 -40 48 -32 63 9 40 28 17 21 11 30 -12 22Z',dark);
        P('M-21 -29L-10 -46 3 -46 4 -38 18 -40 19 -50 34 -48 32 -38 47 -33 51 -39 62 -34 59 -10 29 -19 -6 -15Z',mix(-10,-47,57,-26,'#a096a2','#655b6e','#383043'),trim,2.8);
        P('M-10 -14L21 -20 54 -12 59 7 20 -1 -15 9Z','#271d2b');
        for(let i=0;i<3;i++)X(2+18*i,i===1?-10:-5,0,()=>P('M-4 5L-4 -6 0 -11 4 -6 4 5Z',lit?'#ff843a':'#b94029','#80312d',1.4));
        P('M-19 10L22 -1 64 6 44 18 24 10 -10 22Z',metal);
        break;
      case 'paladin1':
        P('M-14 -9L14 -27 39 -15 48 7 15 21 -13 14Z',mid,trim,3);
        suitLantern(A,24,-14,1.06,lit,trim);
        break;
      case 'paladin2':case 'hunter1':case 'rogue3':
        for(let j=0;j<3;j++)suitFeather(A,j*8,-17-j*3,-.55-.43*j,.96,.53+j*.067,k==='paladin2'?trim:k==='hunter1'?'#bd673e':'#49425c',dark,trim);
        E(5,-4,11,11,metal,suitInk,3);E(5,-4,5,5,gem);
        break;
      case 'hunter3':case 'priest1':
        P('M-34 -14L16 -28 9 -16 54 -31 45 -11 65 -13 39 2 42 12 27 7 29 28 10 14 3 23 -24 10Z',mix(10,-15,15,24,'#fff8e4','#e1d9d6','#817da0'));
        P('M-17 3L0 -6 -2 4 20 -8 19 3 41 -8 29 -4 20 14 13 7 5 15Z','#a8a5b6',null);
        break;
      case 'mage2':
        P('M-25 -4Q5 -67 34 -49Q47 -43 32 -33Q41 -50 19 -41Q18 -19 55 -31L39 -20Q75 -20 28 9L17 26 6 6Z',mix(15,-47,4,8,'#d6f3f2','#6297b7',dark));
        L('M-11 -6Q6 -53 35 -43M4 0Q13 -18 33 -14Q49 -12 41 -8','#d6f7fc',3);
        break;
      case 'rogue2':case 'hunter2':
        for(let i=2;i>=0;i--)X(3*i,9*i,0,()=>{
          P('M-18 -17L20 -26 40 -14 35 3 20 -4 9 9 2 0 -13 3Z',i%2?dark:mid);
          L('M-8 1L1 -2 9 6 20 -7 34 1',i%2?trim:gem,2.8)
        });
        break;
      default:
        P('M-13 -19Q25 -25 48 9L28 7 17 20 -3 13Z',mix(17,-21,10,9,trim,mid,dark));
        L('M-8 6L17 16 26 3 38 5',trim,3.2);
        if(!low)suitSpark(A,16,-1,.76,gem);
    }
  },d*(d===1?.72:1)*scale,role==='priest'?.73:1);
  A.part('')
}
// 在 features 的局部坐标下画头饰。中心眼线约 y=7，上部作轮廓，下部留出发梢与耳缘。
function suitCrown(A,jewel){
  if(A.wl)return wlSuitCrown(A,jewel);
  const {X,L,P,E,role:r,form,low,rank}=A,n=form.head,key=r+n;
  const {mid,dark,trim,gem,mix,metal}=suitPaint(A,'head',n);
  const band='M-50 -21Q-12 -52 18 -36L36 -43 51 -19 25 -26 15 -17 5 -28Q-17 -34 -50 -8Z';
  const both=fn=>{for(let d of [-1,1])X(1,0,0,()=>fn(d),d,1)};
  switch(key){
    case 'warrior1':
      P('M-60 17L-56 -52 -25 -81 27 -76 52 -56 56 0 43 -9 -29 0 -37 18Z',mix(-36,-73,27,-4,'#897971','#524b51',dark));
      P('M-53 -51L-25 -77 -13 -55 -19 -22 -55 -15Z','#726057',null);
      P('M-26 -79L25 -76 40 -61 34 -41 -14 -45Z','#403840');
      L('M-49 -50L-26 -76 2 -75M-22 -78L-12 -51 -17 -22','#bca584',3);
      P('M-57 -23L45 -33 57 -10 -28 2 -27 29 -55 40Z',metal);
      P('M-49 -19L38 -27 48 -14 -30 -5 -33 22 -49 29Z',dark);
      for(let i=0;i<4;i++)E(-36+24*i,-12-3*i,4.6,4.6,trim);
      P('M-37 11L11 21 54 12 51 39 13 57 -39 39Z',mid);
      P('M-26 19L17 27 48 20 43 36 14 51 10 31 -25 26Z',dark,null);
      L('M-33 14L11 23 50 16',trim,2.8);
      break;
    case 'warrior2':
      both(()=>X(40,-37,0,()=>{
        P('M-19 -12L18 -21 32 -14 47 -32 35 -51 51 -45 50 -61 72 -32 59 1 26 15 13 25 -13 17Z',mix(33,-37,57,10,'#ece3c9','#ada79f','#514450'));
        P('M3 -9L31 -4 58 -22 45 -3 29 10 5 11Z','#716e78',null);
        L('M19 -15L26 -4 21 14M14 13L3 -16',trim,3)
      }));
      P(band,metal);
      jewel(11,-30,15,'#75dfcf');
      break;
    case 'warrior3':
      P('M-61 -6Q-77 -91 4 -80Q63 -80 51 -17L22 -35 -22 -18 -39 12Z',mix(-19,-76,37,-24,'#797889','#38374c','#191b2b'));
      both(()=>X(42,-33,0,()=>{
        P('M-4 -4Q41 -42 67 -93Q75 -52 54 -38L74 -47 48 -18 70 -22Q45 9 11 9L12 47 -9 65 -2 21 -21 5Z',mix(26,-72,36,7,'#fff4e3','#a6aec6','#474661'));
        P('M4 -5L60 -69 33 -24 52 -32 24 -6 47 -11 15 3Z','#e3e0de',null);
        L('M2 14L8 42 -4 55',trim,4)
      }));
      P('M-52 -20L-32 -47 4 -39 25 -65 48 -46 53 -17 25 -26 16 -12 -8 -32Z',metal);
      P('M-46 -24L-22 -31 6 -35 15 -20 5 -28Z',dark,null);
      jewel(22,-38,22,'#c63537');
      break;
    case 'paladin1':
      P('M-66 28L-58 -54 32 -59 57 -26 57 20 45 17 39 -21 -21 -7 -27 39Z',dark,trim,3);
      P('M-55 -19L-33 -16 -35 20 -57 11Z M43 -21L56 -17 54 8 48 5Z','#ffbc47');
      L('M-45 -17L-47 14M-54 -5L-32 0','#8a4327',3.8);
      P('M-89 -47C-49 -32 -36 -64 -7 -91Q28 -47 77 -62L61 -33 11 -18 -62 -23Z',mix(4,-85,22,-35,trim,'#62575e',dark),suitInk,4);
      L('M-83 -44Q-42 -24 -7 -87Q27 -46 70 -58M-6 -86L-15 -39 -53 -28M-5 -86L20 -49 43 -38',trim,5);
      E(-6,-92,9,8,metal,suitInk,3);
      P('M0 -41L26 -44 27 -18 3 -14Z',metal);
      L('M17 -22L9 -21 8 -34 21 -36 21 -26 15 -26',dark,3);
      break;
    case 'paladin2':
      both(()=>{for(let j=0;j<3;j++)suitFeather(A,39,-23,-2.61+j*.36,.6,.57-j*.087,trim,'#b46830','#ffea9b')});
      P(band,metal);E(14,-29,16,16,metal,suitInk,3);E(14,-29,9,9,'#ffc956','#854123',2);
      break;
    case 'paladin3':
      for(let j=-2;j<=2;j++)X(j*30,-73-Math.cos(j*1.9)*14,.05*j,()=>{
        P('M-17 0L17 0 4 13 4 27 0 36 -5 24 -5 13Z',metal);
        P('M-6 -22L6 -22 6 0 -6 0Z','#fff3d3');
        P('M-1 -45Q16 -27 0 -24Q-13 -24 -1 -45Z','#ffba4c','#bc5c2b',1.4);
        E(0,-32,3,6,'#fffccc')
      });
      P('M-62 -54Q-26 -48 -11 -66L1 -92 14 -64Q30 -55 63 -62L28 -33 15 -15 -8 -34 -35 -17Z',mix(-31,-55,40,-19,'#e5e9eb','#928ba3','#fcf2e2'));
      L('M-55 -51Q-18 -47 3 -75L17 -46 56 -55',trim,4);
      jewel(10,-44,19,'#f6b757');
      break;
    case 'hunter1':
      both(()=>{
        P('M27 -55Q37 -105 66 -76L54 -39Z','#c37c35');
        P('M38 -55Q53 -89 58 -67L48 -52Z','#683539',null)
      });
      P('M-62 -3C-87 -65 -28 -92 15 -78Q55 -75 73 -39L65 -19 47 -13 20 -19 -32 -6 -37 30 -64 17Z',mix(-12,-74,14,-7,'#eba84b','#c17837','#71412b'));
      P('M-46 -57L-17 -51 -36 -74 -7 -63 -2 -72 9 -51 25 -73 25 -53 45 -54 35 -46 15 -49 -2 -35 -22 -47Z M-61 -49L-32 -27 -64 -38 -53 -27 -65 -28Z','#382434',null);
      P('M-30 -55Q-5 -48 3 -37Q-23 -29 -30 -55ZM33 -45L50 -61Q57 -44 33 -45Z','#ffdb55');
      E(-14,-44,3.5,6,suitInk);E(44,-50,3,5,suitInk);
      P('M-15 -30Q8 -39 24 -31Q44 -49 67 -38L69 -22 59 -10 52 7 47 -16 24 -14 -5 -13 -27 14 -23 -12 -40 -14Z','#ffe4ad');
      P('M8 -36L41 -41 23 -23Z',dark);L('M23 -23L13 -17 -6 -21M23 -23L32 -19 48 -28',dark,2.5);
      break;
    case 'hunter2':
      for(let i=-1;i<2;i++)suitFeather(A,-6+i*11,-42,2.54-.47*i,.98,1.03-.23*Math.abs(i),i===-1?'#dad4bb':'#45858c',i===-1?'#a59074':'#24495e','#eceac4');
      P(band,metal);jewel(9,-36,16,'#40a7a6');
      break;
    case 'hunter3':
      P(band,metal);
      P('M-34 -76Q24 -8 46 -90C72 -12 -11 8 -34 -76Z',mix(-20,-71,16,-16,'#fbeede','#aebcd6','#7c84ac'));
      L('M-28 -63Q14 -14 45 -73',suitPearl,3);
      jewel(20,-39,14,'#535cb6');
      break;
    case 'rogue1':
      P('M-71 30Q-72 -46 -102 -102Q-37 -100 18 -77Q80 -59 59 23L27 -13 -16 -2 -39 45Z',mix(-69,-96,18,16,'#517981',mid,dark));
      P('M-93 -96Q-36 -81 -14 -41L-50 -28Q-57 -69 -93 -96Z','#426772',null);
      P('M-49 19Q-56 -26 13 -52Q61 -28 55 6L37 37 14 51 -27 41Z',dark,trim,3);
      P('M-32 7Q-21 -26 13 -39Q46 -23 49 2Q44 34 15 47Q-18 42 -32 7Z',mix(-26,-26,4,38,'#fff9e6','#ede8db','#a69a9a'));
      P('M-21 0Q-12 11 6 9Q-1 23 -21 0Z M42 -3Q36 6 22 9Q32 19 42 -3Z',dark,null);
      L('M13 -33L10 -16M13 21L16 38','#8c7372',2);
      jewel(12,-38,11,gem);
      break;
    case 'rogue2':
      P('M-52 -26Q-10 -39 35 -27L49 -35 39 -17 10 -26 -53 -15Z',metal);
      P('M-42 -18L-26 -75 -10 -51 3 -62 -6 -27Z',dark,trim,2.3);
      jewel(-16,-30,15,gem);
      P('M-41 5Q-1 26 17 16L51 8 45 40 9 54 -32 42Z',mix(-12,10,7,52,'#786587',mid,dark));
      L('M-28 24L4 40 29 32M-27 18L-17 26',trim,2.8);
      break;
    case 'rogue3':
      P('M-64 24L-77 -29 -41 -79 6 -71 52 -45 58 -4 16 -28 -34 -4 -41 26Z',dark);
      for(let i=0;i<5;i++)suitFeather(A,-29+i*13,-40-i*3,2.04+i*.21,.94,.92-i*.06,mid,dark,'#918699');
      P('M-59 -33L-15 -50 10 -41 26 -64 30 -39 55 -26 49 -9 20 -20 9 -8 -14 -24 -49 -8Z',metal);
      jewel(13,-30,17,gem);
      P('M-37 2Q-8 25 14 12L51 3 51 33 10 54 -27 42Z',dark);
      P('M0 24L17 10 38 20 25 54Z',mix(6,21,29,40,'#d1c8bd','#827e97','#474361'));
      L('M18 14L24 47','#d6ccc0',3);
      break;
    case 'priest1':
      P('M-38 -26Q-103 -57 -62 -114Q-68 -62 -8 -62Z',mix(-59,-88,-22,-40,'#fffae9','#ebd8b4','#ac8978'));
      L('M-71 -71L-51 -81M-58 -50L-37 -68',trim,3);
      P('M-58 0L-52 -23 -63 -17Q-59 -51 -30 -60L-32 -51Q-4 -71 29 -53L45 -61 55 -21 29 -30 9 -21 1 -31 -39 -24Z',mix(-32,-62,-6,-23,'#fff4e5','#ebe2d2','#bfb2a7'));
      L('M-52 -11Q-28 -42 11 -35L37 -44',trim,5);
      jewel(12,-35,16,'#4b9a85');
      break;
    case 'priest2':
      both(()=>X(52,-43,0,()=>{
        P('M-6 10L39 17Q34 70 56 109L32 99 34 112 -11 89Z',mix(19,23,12,102,'#8ce6e0','#7abfcf','#5b7da1'));
        L('M34 20Q33 73 48 101',suitPearl,3);
        L('M19 11L13 68',trim,2);
        jewel(13,70,11,gem)
      }));
      P('M-114 -14L-6 -110 114 -20Q5 -29 -114 -14Z',mix(-27,-97,9,-20,'#bdd2df','#5f94b4','#2d4468'));
      P('M-105 -20L-6 -109 3 -104 -30 -28Z','#84b2c9',null);
      L('M-108 -18Q-4 -43 112 -21M-68 -27L-5 -107 51 -31',trim,4);
      P('M-38 -82L-7 -119 33 -81 10 -90 -8 -83 -21 -87Z',metal);
      jewel(-8,-103,12,gem);
      break;
    case 'priest3':
      both(()=>P('M44 -47Q76 -38 75 15Q75 38 93 72L64 58 60 68 29 39Z',mix(58,-13,74,67,'#fff4d8','#efdbc9','#cc9aac')));
      P(band,metal);
      both(()=>P('M-5 -24Q40 -98 77 -76Q65 -37 18 -26L10 -16Z',mid,trim,3.5));
      both(()=>P('M14 -42Q32 -63 62 -71Q50 -53 14 -42Z','#ffdace',null));
      P('M-10 -49L7 -105 33 -49 12 -25Z',mix(-9,-80,25,-28,'#fff6cd','#ffc19a','#cd617e'),trim,4);
      jewel(11,-43,21,'#e35f8b');
      break;
    case 'mage1':
      P('M-47 -28C-98 -88 -20 -91 -52 -136C-15 -121 -45 -103 -7 -90Q36 -69 41 -28Z',mix(-34,-107,4,-29,'#a64e5a',mid,dark));
      P('M-49 -133C-16 -99 -63 -89 -52 -56C-47 -85 -24 -84 -8 -88C-37 -103 -11 -117 -49 -133Z','#9d4051',null);
      P('M-57 -44Q-15 -67 36 -53L45 -29 -56 -24Z',dark,trim,3.3);
      P('M-96 -31C-45 -28 -18 -66 21 -39Q40 -50 90 -61Q79 -30 43 -18Q31 -25 20 -14Q7 -31 -18 -19Q-72 -2 -96 -31Z',mix(-30,-43,-17,-6,'#a34d5b',mid,dark));
      L('M-94 -30C-58 -26 -8 -65 20 -27Q44 -50 86 -58',trim,3.6);
      L('M-49 -130Q-35 -110 -53 -96',trim,3);
      jewel(9,-47,18,'#d5423a');
      break;
    case 'mage2':
      both(()=>X(35,-26,0,()=>{
        P('M-13 -16Q12 -15 13 -82L27 -60 39 -102 38 -49Q59 -58 69 -83Q75 -45 48 -29L67 -28 85 -48Q78 -1 30 -9L8 13Z',mix(15,-72,28,-3,'#e6f7df','#8ecfcf','#3c779e'));
        L('M5 -5Q36 -31 32 -55M33 -33Q51 -28 62 -54',suitPearl,3);
        P('M-14 -13L0 -21 22 -3 17 16 -10 25Z',metal)
      }));
      P(band,metal);
      jewel(14,-33,17,'#45b4cd');
      break;
    case 'mage3':
      P('M-61 -21Q-58 -70 -34 -89L-43 -108 -97 -84Q-57 -159 -1 -120L37 -92 44 -67 58 -28Z',mix(-51,-117,-3,-38,'#8273a6',mid,dark));
      P('M-88 -92Q-53 -141 -18 -120L23 -93 -22 -100 -11 -78 -35 -88 -40 -110Z','#7161a1',null);
      L('M-55 -54Q6 -72 43 -57M-55 -63L-8 -83 24 -76',trim,3.2);
      P('M-128 -9Q-93 -43 -11 -50Q57 -58 117 -20Q66 -4 7 -19Q-94 13 -128 -9Z',mix(-39,-56,-26,0,'#74609c',mid,dark));
      L('M-125 -9Q-90 9 -2 -21Q76 -8 113 -21',trim,4);
      for(const [x,y,len] of [[-94,-88,28],[-92,-5,37],[96,-16,21]]){
        L('M'+x+' '+y+'v'+len,trim,2.4);
        suitSpark(A,x,y+len,1.15,suitPearl)
      }
      jewel(-31,-48,20,'#e29d54');
      if(!low)for(const [x,y] of [[28,-85],[16,-71],[-68,-20],[52,-32]])suitSpark(A,x,y,.56,suitPearl);
      break;
  }
  A.part('')
}
