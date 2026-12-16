// 天倾墟 · 三祝与焚天台、断柱残基。身形以脚底为原点，施法手与视线相互独立。
;(() => {
 const {p,oval,at,end,tile,gem,shine,line,glow,ink,gold,ivory,white,pairs}=khBestiary;
 const {sin,cos,PI,max,min,abs}=Math;
 const deep='#14253e',jade='#32889b',sky='#71dfe6',frost='#dffff7',rust='#87452d',red='#c22c34',lava='#ff7130',sun='#ffe685',iron='#393b51',steel='#737d95',silver='#c1d7e1';
 function plate(d,f,col=gold){p(d,f,5);p(d,f,1.9,col)}
 function spark(x,y,r,t,co){glow(x,y,r*2.3,co,.35);shine(x,y,r*(.78+.24*sin(6*t)),ivory)}
 function fang(x,y,size=1){
   at(x,y,0,size);p('M-4 -2L3 -3Q4 3 1 10Q-3 6 -4 -2',ivory,1.6);end()
 }
 function flame(x,y,a,k,t,co=red,gl=gold){
   at(x,y,a+.083*sin(6*t),k,k*(1+.12*sin(7*t)));
   p('M0 2Q-12 1 -8 -15L-5 -10Q-9 -21 2 -29Q-1 -21 5 -17L7 -23Q14 -4 0 2Z',co,1.3,ink);
   p('M0 1Q-6 -1 -4 -9L-2 -7L1 -17L3 -5L6 -11Q6 -2 0 1Z',gl);end()
 }
 function knot(x,y,k,t,co){
   at(x,y,.15*sin(t*3),k);
   p('M0 -1L5 5L3 10L7 21L1 17L0 23L-6 20L-3 10L-5 5Z',co,1.7);
   p('M-4 4H4V8H-4Z',gold,1.1);end()
 }
 // 沉渊三祝。沉祝执沉锁，腥祝覆鲛骨雨伞，潮祝托珠起浪。
 function priest(id,w,h,base,mid,lit,light){
   const chen=id==='tq_chen',xing=id==='tq_xing';
   khBestiary.add(id,w,h,o=>{
     const {t,bite:b,cast:q,walk,mv,low}=o,step=mv*sin(walk),dy=2*sin(3*t)+2*abs(step)-4*q;
     if(!chen&&!xing){
       tile('tide',-54,-30,110,32,()=>{
         p('M-50 -3Q-28 -4 -34 -17Q-42 -21 -42 -12Q-49 -16 -42 -25Q-25 -29 -15 -14L13 -22L24 -13Q32 -30 45 -21Q55 -16 49 -10Q44 -19 38 -12Q35 -4 53 -3Q6 5 -50 -3Z',mid,2.6);
         p('M-46 -3Q-19 -3 -32 -20L-37 -24Q-21 -23 -19 -9L5 -16L-1 -7L31 -10L25 -5L42 -3L11 -1Z',lit);
         p('M-45 -17Q-41 -32 -29 -20Q-41 -24 -45 -17M30 -11Q35 -27 48 -17Q37 -21 30 -11',frost)
       })
     }
     at(b*3,-54+dy,.018*sin(t*3)+b*.05);
     if(!xing){
       at(0,-28,0,chen?1:1.12);
       tile('halo',-52,-50,104,104,()=>{
         if(chen){
           for(const i of pairs){
             at(0,0,0,i,1);
             p('M8 -24L23 -38L24 -19L44 -28L35 -4L49 -9L31 12L38 15L11 26L23 5Z',base,2.5);
             p('M23 -19L42 -25L29 -5L43 -6L18 11Z',mid);
             p('M25 -13L42 -25L33 -9L37 -18ZM25 5L43 -6L30 6Z',lit);
             end()
           }
         }else{
           oval(0,0,44,44,null,5);oval(0,0,44,44,null,2.2,gold);
           p('M-40 -18Q-35 20 -4 29Q28 27 43 -15Q45 32 6 43Q-40 46 -40 -18Z',lit,2.5);
           p('M-34 10Q-15 41 23 23Q-4 47 -34 10Z',white)
         }
       });end()
     }
     for(const i of pairs){
       at(12*i,-10,i*(.25+.12*sin(t*2+i)+.11*q)+step*.13,i,1);
       tile('veil',-4,-8,49,64,()=>{
         p('M-2 -4Q18 -6 21 22Q24 35 41 26Q33 48 19 42L21 51Q4 50 6 28Z',base,2.6);
         p('M1 -3Q19 -4 18 21Q22 40 36 32L29 38L16 35L13 25L14 39L9 32Z',mid);
         p('M6 1Q17 5 16 22L13 18L15 27Z',lit);
         p('M9 24L18 40L32 40M17 43L21 47',null,1.6,gold)
       });end()
     }
     tile('robes',-39,-29,81,83,()=>{
       p('M-15 -18L-26 -23L-32 -10L-15 2L-23 25L-34 39Q-11 51 8 47L17 51L34 37L23 23L18 2L33 -11L26 -22Z',base,3);
       p('M-24 -19L-3 -9L14 -18L3 1L-13 -2L-7 -2Z',lit);
       p('M-14 3L19 2L9 18L25 36L7 42L3 31L-10 41L-22 37Z',mid);
       p('M-26 26L-29 37L-9 43L2 37L16 46L29 37M-17 -3L2 9L20 -2',null,2,gold);
       plate('M-11 3L5 7L16 2L10 15L12 24L3 37L-4 24L-3 18Z',base);
       gem(4,19,4,lit);p('M-26 -14L-16 -10L-16 -5L-25 -9Z',gold);
       for(const i of pairs){at(20*i,-12,0,i,1);plate('M-9 -4L6 -11L14 -8L13 3L1 8L-6 4Z',mid);p('M-6 -3L6 -9L12 -7L4 -5L1 0Z',lit);end()}
     });
     at(3+3*b,-33,.04*sin(t*2+.5)-q*.085+b*.10);
     tile('face',-44,-50,88,74,()=>{
       p('M-26 -2L-18 -19L9 -20L25 -11L23 3L27 6L19 7L16 14L9 19L3 14L-8 12L-15 2L-16 18L-27 13L-31 -2Z',base,3);
       p('M-14 -12L15 -13L22 -5L19 4L13 13L7 16L-3 10L-12 6Z',chen?'#b0d7b9':xing?'#ffae84':frost,2.2);
       p('M-7 5L1 6L8 13L16 7L13 13L7 16L-4 11Z',mid);
       p('M-13 -7L-3 -6L5 -1L-2 4L-9 1ZM10 -1L23 -9L20 0L13 3Z',ink);
       p('M-9 -4L2 -1L-4 1ZM14 -1L20 -5L18 -1Z',light);
       p('M6 -5L10 3L6 5L7 2Z',rust);p('M1 7L8 8L15 5L10 10L6 10Z',ink);
       if(xing){fang(3,7,.4);fang(13,6,.4)}
       p('M-14 -2L-27 -14L-26 -2L-20 8L-15 3Z',gold,1.8);
       if(chen){
         plate('M-23 -4L-34 -27L-16 -17L-9 -29L0 -19L6 -45L15 -21L30 -31L23 -6L10 -10L4 -6L-10 -10Z',mid);
         p('M-24 -14L-31 -23L-15 -14L-8 -23L0 -13L6 -38L10 -12L19 -15L26 -25L20 -10L4 -12L-12 -13Z',lit)
       }else if(xing){
         p('M-32 -19L-28 2L-20 7L-15 -12L13 -16L25 -3L30 -22Z',ink,2)
       }else{
         p('M-23 -4Q-34 -31 -16 -28Q-21 -17 -11 -16Q-8 -37 8 -38L7 -27Q19 -31 22 -37Q35 -25 23 -8L8 -11L-8 -8Z',lit,2.8);
         p('M-23 -11L-18 -20L-12 -13L-9 -11L-3 -25L3 -22L1 -16L14 -28L12 -17L23 -23L20 -13Z',mid);
         p('M-24 -9L-8 -11L6 -8L22 -12',null,2.7,gold)
       }
       gem(6,-13,6,light)
     });
     if(xing){
       at(-2,-16,.04*sin(3*t));
       tile('rib',-65,-34,130,55,()=>{
         p('M-61 10Q-49 -13 -10 -19L0 -30L7 -20Q50 -14 60 6L39 4L32 9L8 2L-12 7L-29 5L-43 13Z',base,3.2);
         p('M-56 7Q-46 -8 -13 -16L-27 -9L-41 7L-34 -6L-49 6ZM-33 2L-9 -16L-13 1ZM-6 -17L11 -2L-7 1ZM3 -16L28 -12L54 2L39 0L23 -7L32 4Z',mid);
         p('M-57 8L-28 -7L-45 7M-27 4L-7 -15L-13 4M-2 -16L8 1L2 -14M14 -12L36 5L29 -9M34 -7L57 5',null,1.8,gold);
         p('M-5 -15L1 -28L5 -18L0 -11Z',ivory,1.5);gem(-1,-9,4,light)
       });end()
     }
     for(const i of pairs)knot((xing?43:19)*i,xing?-7:3,.95,t+i,lit);
     end();
     for(const i of pairs){
       const focus=i>0?b+q:0;
       at(19*i,-7,-i*(.76+.45*focus+.2*sin(t*2+i))+step*.19,i,1);
       tile('sleeve',-16,-8,34,47,()=>{
         p('M-9 -3Q4 -9 11 -1L9 12L16 30L8 36L-11 31L-6 10Z',base,2.6);
         p('M-4 0L6 -3L4 7L12 29L5 31L-1 16Z',mid);p('M2 -2L7 0L6 8L11 18L4 14Z',lit);
         p('M-8 25L7 30L14 27M-7 21L7 26L12 24',null,1.8,gold)
       });
       at(4,30,i*.75,i,1);
       oval(0,0,7,7,mid,2);
       if(i<0&&chen){
         at(0,3,-1.15,.70);for(let j=0;j<4;j++){at(-2,6,.12*sin(t*3+j*.8));oval(0,4,3.2,5,null,3,ink);oval(0,4,3.2,5,null,1.7,gold)}
         p('M-2 1L-10 11L-4 18L-16 14L0 27L14 14L4 17L9 10Z',lit,2.1);for(let j=0;j<5;j++)end()
       }
       if(i>0){
         if(xing){
           tile('knife',-10,-50,43,69,()=>{
             p('M-3 14L-5 -12L-8 -14L-3 -17L-2 -28L20 -45L14 -34L27 -37L11 -16L4 -14L3 12Z',silver,2.3);
             p('M0 -25L13 -38L7 -27L18 -31L5 -16Z',red);line(-7,-9,11,-11,4,gold)
           })
         }else{
           if(chen){
             line(0,25,0,-27,6,ink);line(-1,24,-1,-30,3.3,gold);
             p('M-2 -20L-13 -32L-11 -45L-5 -37L0 -46L5 -37L12 -46L10 -30Z',mid,2.5)
           }else{
             p('M-8 -2Q-20 -7 -14 -19L-6 -9L10 -14L17 -20Q20 -5 6 -1Z',mid,2.2)
           }
           const y=chen?-32:-23+3*sin(t*3);
           oval(0,y,chen?7:10,chen?7:10,lit,1.7,ivory);spark(-2,y-2,7+q*4,t,light)
         }
         oval(-2,0,7,5,mid,1.7);line(-5,-1,0,-2,2,lit)
       }
       end();end()
     }
     end();
     if(!low)for(let j=0;j<3;j++){
       const l=(t*.76+j/3)%1;
       if(xing){const x=(j===1?-1:1)*(43+j*7);oval(x,-86+l*64,1.55,3,lit,1,ink)}
       else oval((j%2?1:-1)*(40+6*sin(3*t+j)),-12-l*72,1+j,1+j,null,1.3,light)
     }
   })
 }
 priest('tq_chen',170,145,'#0e3035','#187765','#53d8ac','#c3ff8b');
 priest('tq_xing',152,145,'#441a3b','#b52e49','#fe695f','#fff69c');
 priest('tq_chao',140,144,'#1e2650','#3366ae','#8feaff','#befff6');

 // 火鬃如日轮。二龙沿身体交错，前爪和下颌在火鞭挥出时张开。
 khBestiary.add('tq_zhurong',246,172,o=>{
    const {t,bite:b,cast:q,mv,walk,low}=o,f=sin(t*3),step=mv*sin(walk),rise=1.8*f-3*abs(step);
    const umber='#501925',burn='#9c2423',hot='#e94820',lit='#ffab39';
    function dragon(x,y,z,angle,side){
      at(x,y,angle,side*z,z);
      tile('wyrm',-58,-31,108,69,()=>{
        p('M-54 0Q-27 42 -17 16Q-14 -7 -3 -8L-16 -26L2 -17L15 -12L19 -22L21 -11L30 -5L42 -2L37 10L18 12L6 5Q-1 40 -26 33Q-45 29 -54 0Z',hot,2.6);
        p('M-50 8Q-28 34 -21 22L-34 5L-19 12L-28 -3L-14 2L-26 -19L3 -5L19 -7L30 -3L18 4L7 2Q1 33 -17 29L-9 24Q-33 38 -50 8Z',burn);
        p('M-21 28Q-2 28 1 5L10 5Q2 29 -21 28ZM18 6L39 1L37 8L24 9Z',sun);
        p('M3 -8L21 -3L12 1Z',ivory,2);p('M7 -9L-6 -20L20 -9L30 -18L22 -5Z',lit,1.5);
        p('M32 -5L44 -3L38 4L33 2Z',ink);fang(31,8,.58);fang(23,9,.42)
      });end()
    }
    dragon(-62,-101+3*f,.98,-.34+.09*f,-1);
    at(-23,-73+rise);
    tile('flank',-67,-46,129,86,()=>{
      p('M-28 -29Q-46 -36 -57 -21L-52 -21L-64 -9L-53 -9L-61 10L-46 9L-33 25L-21 16L12 32L37 36L52 -20L5 -38Z',burn,3);
      p('M-60 3L-44 -17L-56 -11L-44 -25L-3 -28L26 -7L27 23L7 16L-11 8L-6 19L-36 6L-47 13L-41 -3Z',hot);
      p('M-41 -14L-28 -24L-8 -27L-13 -20L-29 -18L-14 0Z',lit);
      p('M-25 -20L2 -27L-6 -20L11 -19L-12 -10L-4 2Z',umber)
    });end();
    function leg(x,y,a,z){
      at(x,y,a,z);tile('paw',-25,-18,59,80,()=>{
        p('M-21 -4L-11 -14L8 -9L15 11L6 20L14 35L26 41L29 54L14 50L6 57L-17 53L-16 39L-11 31L-20 21Z',burn,2.8);
        p('M-17 -4L-7 -11L8 -5L12 8L3 18L5 29L-12 28L-6 17L-16 16Z',hot);
        plate('M-18 28L10 26L15 36L-4 39L-17 38Z',iron);
        p('M-10 0L-6 -6L0 3L8 5L-4 7Z',lit);gem(-1,33,4,lava);
        p('M-14 43L-5 40L16 40L23 48L13 46L9 52L2 46L-7 49Z',hot);
        for(let i=0;i<3;i++){at(-4+i*11,48-i,-.52,.91);fang(0,0,1.08);end()}
      });end()
    }
    leg(-33,-55,-.22-.29*step,.88);leg(34,-61,-.12+.3*step-.18*b,1);
    leg(-62,-56,.15+.26*step,.95);
    at(10,-79+rise,.04*f);
    tile('sun',-76,-82,152,152,()=>{
      for(let i=0;i<10;i++){
        at(0,-6,(i*.2+.1)*PI,i%2?.94:1);
        p('M-24 -26L-24 -60L-12 -47L0 -64L15 -30Z',burn,2.4);
        p('M-13 -34L-20 -53L-9 -43L-1 -58L4 -30Z',lit);end()
      }
      oval(0,-6,47,47,hot,4);oval(0,-6,45,45,null,2.8,sun);
      for(let i=0;i<8;i++){at(0,-6,i*PI/4);p('M0 -47L-10 -28L4 -12L14 -28Z',umber,1.5);p('M0 -42L-3 -29L4 -22L6 -29Z',lit);end()}
    });end();
    for(let i=0;i<3;i++)flame(-22+i*22,-108-6*(i%2),-.48,.98+i*.07+q*.19,t+i,hot,sun);
    leg(1+6*b,-58,-.16-.27*step-.66*b-.3*q,1.02);
    at(51+7*b,-92+rise+5*b-3*q,.05*f-.15*q+.11*b);
    tile('ruff',-70,-67,109,124,()=>{
      p('M-10 -39L-41 -52L-36 -36L-59 -38L-46 -20L-67 -16L-46 -6L-63 10L-40 8L-54 30L-32 19L-28 43L-16 37L3 52L25 20L30 -23Z',burn,3.1);
      p('M-26 -35L-36 -45L-11 -35L14 -28L7 22L3 39L-14 27L-20 36L-26 12L-43 21L-29 2L-52 6L-36 -8L-53 -16L-28 -16L-49 -31Z',hot);
      p('M-48 -28L-16 -17L-27 -14L-17 0L-35 -8L-24 -9ZM-30 5L-13 4L-10 18L-19 14ZM-14 23L-8 14L8 26L3 38Z',lit)
    });
    at(2,9,b*.39+.09*q+.032*f);
    tile('jaw',-13,-12,61,39,()=>{
      p('M-10 7L-7 -9L35 -7L43 10L38 21L12 24Z',burn,2.8);
      p('M-8 7L38 17L45 -2L-6 -7Z',ink);
      p('M6 6L25 4L38 14L18 11Z',red);p('M3 16L24 18L39 16L31 23L15 22Z',lit);
      p('M21 13L26 5L28 14L33 7L35 14Z',ivory,1.4)
    });end();
    tile('crown',-57,-76,114,108,()=>{
      p('M-20 -27L-10 -40L16 -34L35 -11L51 -6L46 4L32 7L20 4L7 14L-8 8L-10 15L-30 -2L-23 -6L-43 -27Z',lit,3.2);
      p('M-37 -23L-12 -12L-16 -2L-28 -7L-23 -10Z',umber);
      p('M-7 -34L28 -27L17 -19L0 -20L-9 -11L-1 2L-12 7L-8 1L-19 -3L-16 -19Z',hot);
      plate('M-5 -26L-36 -43L-46 -65L-21 -50L-5 -47L-12 -65L8 -50L14 -27L28 -19L12 -13Z',umber);
      p('M-39 -57L-20 -46L1 -41L-7 -35L-28 -43ZM-7 -56L5 -48L9 -35Z',lit);gem(5,-26,6,sun);
      p('M-4 -19L29 -12L21 -2L8 -2Z',ink,1.7);
      p('M1 -15L24 -11L19 -5L10 -6Z',sun);p('M15 -13L19 -12L17 -4Z',ink);
      p('M28 -8L41 -6L36 1L23 0L17 3L10 0Z',ivory);
      p('M36 -11L54 -7L49 1L40 0Z',ink);p('M41 -9L50 -7L45 -6Z',gold);
      fang(21,6,1.05);fang(31,7,.66);fang(40,6,1.22);
      p('M-16 2L7 4L-1 8L13 9L-5 17Z',sun,1.9)
    });
    spark(11,-10,3+q*4,t,sun);end();
    dragon(47,-35+f*3,.85,-.2+.14*sin(t*2.5),1);
    if(!low)for(let i=0;i<3;i++)shine(-85+60*i,-48-92*((.8*t+.31*i)%1),1.9,sun)
 });


 function greave(x,y,angle,size,fill,hl,light){
   at(x,y,angle,size);
   tile('foot',-22,-12,51,59,()=>{
     p('M-13 -8L9 -5L16 8L12 22L25 29L25 39L-10 41L-17 24L-19 7Z',fill,2.8);
     p('M-11 20L0 26L10 18L8 24L21 29L9 31L-3 29L-11 33Z',hl);
     p('M-13 25L-3 34L23 32M-7 40L-3 34M9 35L13 39M17 34L20 39',null,2,gold);
     plate('M-18 7L-6 -8L13 -3L16 10L3 23L-12 17Z',fill);
     p('M-14 6L-7 -5L11 -1L5 6L11 7L5 16L-4 15L-10 8L-4 10L1 8Z',hl);
     p('M-9 1L-5 -3L5 -1L0 0L-5 0Z',light);
     gem(2,9,3.8,light)
   });end()
 }
 function grip(x,y,a,scale,fill,shade,light){
   at(x,y,a,scale);
   tile('fist',-15,-14,31,30,()=>{
     p('M-11 -3L-4 -10L9 -7L12 1L6 11L-6 10L-11 2Z',fill,2.7);
     p('M-10 -5L-6 -10L9 -7L9 -1L0 -4L-4 0L-9 -2Z',shade);
     p('M-9 -5L-5 -9L1 -7L-4 -7L-6 -3Z',light);
     p('M-6 8L-8 2M-1 9L-2 1M5 9L5 1M11 -3L5 -4L-3 -2L-1 3L6 2L10 4',fill,1.7)
   });end()
 }
 // 叔戈的断戟插在前手，背旗与披风滞后，弩车破甲后露出下层战袍。
 khBestiary.add('tq_ge',230,177,o=>{
   const {t,cast:q,bite:b,mv,walk,actor}=o,step=sin(walk)*mv,h=sin(t*3)*1.5-abs(step)*2,arm=!!actor?.m7arm;
   at(-24,-70,-.33+sin(t*2)*.045);
   tile('banner',-60,-100,72,104,()=>{
     p('M-4 -74L-12 -84L-3 -96L4 -87L2 -75L4 -3L-1 0Z',steel,2.5);
     p('M-4 -74Q-33 -66 -50 -83L-43 -67L-56 -62L-45 -56L-50 -38L-28 -34L-25 -28L-20 -38L-16 -31L-4 -33Z','#74222b',2.6);
     p('M-4 -70L-27 -63L-43 -74L-36 -62L-45 -59L-14 -52L-4 -57Z',red);
     p('M-6 -69Q-19 -61 -37 -68M-6 -37L-14 -37L-21 -43L-32 -40L-43 -45M-20 -58L-13 -47L-23 -49L-23 -44L-34 -56L-29 -52L-29 -60',null,2.2,gold);
     gem(-3,-87,5,lava)
   });end();
   at(-10,-80,.18+.11*sin(3*t));
   tile('cloak',-81,-8,93,81,()=>{
     p('M6 1L2 60L-16 69L-27 58L-52 54L-41 46L-70 44L-77 27Q-56 27 -57 13L-62 7Q-33 21 -22 -5Z','#7e1e2d',2.6);
     p('M-17 -2L-20 31L-23 21L-43 35L-36 23L-65 32L-31 39L-39 46L-10 48L2 1Z',red);
     p('M-66 39L-33 40L-43 49L-20 53',null,2.1,lava)
   });end();
   greave(18,-42,-.21+.27*step,.95,iron,steel,lava);
   greave(-22,-43,.18-.32*step,1,iron,steel,lava);
   at(1+b*6,-73+h,b*.09);
   tile('torso',-43,-34,85,81,()=>{
      p('M-30 -21L-10 -29L10 -24L29 -17L22 3L26 15L37 31L24 37L10 33L1 42L-34 35L-22 8Z',iron,3);
      for(const i of pairs){
        at(8,2,0,i,1);
        p('M-2 0L16 2L20 14L12 13L26 24L5 26Z',steel,2);
        p('M1 10L14 7L18 12L3 15L19 17L19 19L3 23Z',ink);end()
      }
      plate('M-23 -21L14 -23L26 -9L19 7L-7 10L-19 -1Z',iron);
      p('M-14 -17L8 -8L19 -17L21 -9L10 2L7 0L-6 -6Z',lava);
      p('M-10 3L2 10L24 1L27 9L8 15L-16 10Z',rust,1.8);
      plate('M-3 12L11 9L18 24L6 37L-2 28Z','#7d2232');gem(6,10,6,sun)
   });
   at(28,-18,-.86-.19*b-.44*q);
   line(0,0,0,30,18);line(0,0,0,30,12,iron);
   at(0,29,1.17+.70*b-.02*q,.91);
   tile('ge',-22,-66,48,115,()=>{
     line(0,-39,0,42,8);line(0,-39,0,42,3.9,rust);
     plate('M-5 -16L-6 -40L-1 -60L2 -54L7 -57L4 -22L9 -18L4 -12L-4 -12Z',steel);
     p('M0 -33L15 -45L22 -56Q23 -27 4 -22L-14 -26L-18 -39L-10 -32Z',silver,2.8);
     p('M2 -30L15 -41L8 -29ZM-12 -26L-16 -35L-4 -29Z',iron);
     p('M10 -28L21 -50L18 -35Z',white);
     gem(1,-29,5.6,lava);
     p('M-4 32L4 32L4 38L0 46L-4 40Z',gold,2)
   });
   grip(0,0,0,.96,iron,steel,silver);end();end();
   for(const i of pairs){
     at(i*28,-18,arm?-.24*i:0,i*(arm?1.17:1),arm?1.22:1);
     tile('armour',-21,-27,51,52,()=>{
       plate('M-14 -4L-4 -17L12 -15L23 -24L19 -8L26 5L21 17L8 20L-7 13Z',iron);
       p('M-11 -4L-1 -14L13 -11L19 -18L15 -7L19 5L7 4L-3 1L6 0L0 -7Z',steel);
       p('M-10 -1L5 5L20 7L17 14L4 11L0 8L5 8Z',lava)
     });end()
   }
   at(7,-45,.025*sin(t*3)-.12*q+.14*b);
   tile('helm',-44,-40,85,76,()=>{
     p('M-14 4L-25 18L-34 30L-17 26L-21 32L-5 26L17 18L26 9L22 0Z','#472e35',2.7);
     p('M-14 0L7 0L24 -10L27 3L32 8L26 10L21 20L11 22L-5 16Z','#e99959',2.4);
     p('M-5 0L10 5L25 -4L25 1L14 8L6 5L-5 5Z',ink);
     p('M-3 3L12 6L7 11L1 10ZM16 6L27 0L24 8L18 10Z',white,1.6);oval(7,8,1.7,2.4,ink);oval(22,6,1.6,2.5,ink);
     p('M-7 6L-15 16L-7 14L-10 21L-1 18L12 34L24 28L26 20L16 22L4 18L17 17L26 21L31 19L24 14L14 12L3 15Z',ink);
     p('M7 19L17 16L21 18L14 20Z',ivory);
     plate('M-19 -15L-8 -30L14 -28L27 -14L36 -8L24 -9L11 0L-7 -5L-16 12L-33 15L-28 3L-39 4Z',iron);
     p('M-28 -4L-13 -16L-9 -25L5 -25L-3 -20L-10 -11L-21 7L-28 11Z',steel);
     p('M-22 -12L11 -6L27 -16L18 -25L9 -15L-8 -20Z',ink,1.8);
     p('M-18 -18L12 -9L25 -20L20 -21L11 -15Z',lava);gem(13,-10,6,sun);
     p('M-19 11L-18 1L-30 12Z',gold)
   });
   at(-2,-28,.03*sin(4*t));tile('plume',-53,-26,65,44,()=>{
     p('M-2 4Q-11 -13 -29 2L-45 15L-38 1L-51 7Q-31 -25 -13 -20Q0 -19 7 -1Z',red,3);
     p('M-6 -8Q-15 -23 -41 0Q-21 -25 -8 -13Z',lava);
     p('M-6 -4L5 -9L9 3L0 5Z',gold,2)
   });end();end();
   at(-36+19*b,5-9*q,-.09+.11*b);
   tile('buckler',-28,-27,55,57,()=>{
     oval(0,0,23,25,iron,3);oval(0,0,19,21,'#862929',2,gold);
     p('M-18 -17L-6 -10L0 -16L8 -10L18 -17L14 -1L9 12L1 18L-10 12L-15 3Z',iron,2.2);
     p('M-14 -8L-3 -4L0 0L4 -5L13 -8L9 0L3 2L8 8L2 6L1 10L-4 5L-9 9L-4 1L-11 0Z',gold,1.2);
     p('M-10 -6L-3 -3L-7 -1ZM4 -3L11 -6L8 -2Z',lava)
   });end();
   if(arm){glow(-34,-11,23,lava,.65);glow(34,-11,23,lava,.6)}
   end()
 });


 // 兵主。八臂分四列靠肩关节转动，前手亮出当轮持有的矛、斧或钺。
 khBestiary.add('tq_chiyou',258,192,o=>{
   const {t,walk,mv,bite:b,cast:q,actor,low}=o,step=sin(walk)*mv,wave=sin(t*3),stance=actor?.m7st?.i||0;
   const coal='#392036',cu='#a44b2b',bronze='#d87837',brass='#ffbc59',verdigris='#498e88';
   function staff(n){
     tile('weapon'+n,-30,-66,59,108,()=>{
       line(0,-48,0,36,7);line(0,-48,0,36,3.6,cu);line(-1,-44,-1,24,1,gold);
       for(let j=12;j<=24;j+=5)line(-3,j+2,3,j,2.2,ink);
       p('M-4 29L4 29L3 35L0 39L-4 35Z',gold,2);
       if(n===0||n===3||n===4){
         p('M0 -62L9 -36L2 -25L-3 -25L-8 -35Z',silver,2.6);
         p('M0 -57L6 -35L1 -30Z',iron);p('M-5 -37L0 -57L-2 -39Z',white);
         if(n===3)p('M4 -28L9 -37L16 -41L18 -53L25 -35L16 -26L3 -21Z',gold,2);
         if(n===4)p('M-6 -39Q13 -28 24 -42L16 -26L-6 -32Z',gold,2)
       }else if(n===1){
         p('M-9 -48L3 -44L17 -51L12 -59Q32 -44 21 -17L20 -12L10 -26L-8 -33Z',silver,2.8);
         p('M-4 -44L7 -39L18 -48L18 -25L10 -31L-4 -34Z',iron);p('M20 -49L24 -42L21 -23Z',white)
       }else{
         plate('M-23 -21L-15 -38L-22 -51L-9 -46L0 -57L10 -45L21 -50L15 -36L23 -21L7 -29L0 -22L-7 -30Z',cu);
         for(let i of pairs){at(0,0,0,i,1);p('M5 -40L17 -46L12 -36L18 -27L7 -32Z',brass);end()}
       }
       gem(0,n===2?-37:-32,5,lava);
       p('M-5 -27L5 -27L9 -13L3 -16L0 -9L-2 -18L-7 -12Z',red,1.7);
       line(-4,-27,4,-27,3,brass)
     })
   }
   greave(18,-43,-.33+.21*step,1.01,coal,cu,brass);
   greave(-23,-46,.25-.22*step,1.04,coal,cu,brass);
   at(4*b,-88+wave*1.8-3*abs(step),b*.041);
   for(const i of pairs){
     at(22*i,1,.14*sin(t*2+i),i,1);
     tile('cloak',-22,-41,91,110,()=>{
       p('M-17 -29Q17 -40 32 -19L43 -26L40 -3L53 10L45 9L64 36L47 36L56 47L28 46L41 61L4 53L-14 60Z','#75222f',3.1);
       p('M-8 -31L27 -16L36 -6L27 0L53 27L36 22L45 41L11 26L23 43L-7 36Z',red);
       p('M-5 42L26 54L15 40L43 43L35 36L55 34',null,2,gold)
     });end()
   }
   for(const i of pairs)for(let j=0;j<3;j++){
     const a=[-.55,-.12,.49][j]+.087*sin(t*2.6+i+j)+.21*i*b-.19*q;
     at(i*22,j*10-13,i*a,i,1);
     tile('arm',-12,-15,64,33,()=>{
       p('M-5 -11L20 -8L26 -11L42 -7L45 6L26 13L4 9Z',cu,2.8);
       p('M3 -9L11 -3L25 -5L14 2L6 2Z',bronze);
       plate('M19 -10L33 -9L35 8L21 13L16 1Z',iron);p('M21 -6L31 -7L32 -2L24 1Z',verdigris)
     });
     at(44,0,.8+j*.65+.08*wave,i<0?.83:.8);
     if(i<0||j!==2)staff(i<0?[3,0,1][j]:[4,2][j]);
     grip(0,0,-.1,1,coal,bronze,brass);end();end()
   }
   tile('chest',-50,-34,100,101,()=>{
     p('M-35 -26L35 -26L28 11L42 47L14 57L7 49L-1 63L-28 54L-42 46L-30 4Z',coal,3.5);
     for(const i of pairs){
       at(0,0,0,i,1);
       for(let j=0;j<3;j++){
         at(5+j*2,9+j*10);plate('M12 -5L24 -7L30 7L7 12L-1 1Z',cu);
         p('M13 -2L22 -4L26 2L17 0L12 5L4 3Z',bronze);end()
       }
       plate('M0 -16L17 -24L32 -15L27 3L7 10L-3 1Z',cu);
       p('M3 -10L20 -19L24 -15L15 -10L19 -4L22 -7L21 0L6 3Z',brass);
       end()
     }
     plate('M-12 24L4 13L17 20L9 54L-3 61L-13 48Z',red);
     p('M-11 27L-3 33L11 26L8 44L-3 55Z',coal);gem(-1,39,6,lava);
     plate('M-27 6L0 14L28 5L27 18L1 29L-24 20Z',iron);
     p('M-20 11L-9 15L-17 17ZM9 16L23 10L20 17Z',verdigris);gem(1,20,7,sun)
   });
   for(let i of pairs){
     at(i*37,-17,i*(.05*wave-.12*q),i,1);
     tile('mask',-22,-29,54,52,()=>{
       plate('M-17 -10L-1 -21L15 -13L28 -23L26 -7L19 2L21 11L1 19L-17 6Z',cu);
       p('M-13 -8L1 -16L15 -8L3 -9L-7 -2L-1 9L9 9L6 15L-10 6Z',brass);
       p('M-7 -5L0 3L15 -6L10 4L2 10Z',ink);p('M-2 3L9 0L2 6Z',sky)
     });end()
   }
   at(3+3*b,-40,.045*wave-.13*q+.12*b);
   tile('ox',-75,-48,150,80,()=>{
     for(const i of pairs){
       at(i*15,-5,i*.09,i,1);
       p('M-9 -11Q17 -2 30 -17Q36 -25 31 -39Q52 -25 42 -4Q25 20 -6 7Z',bronze,3.2);
       p('M2 -6Q24 -6 32 -18L35 -30L40 -16L33 -21L34 -9L25 -11L23 -3L9 1L3 -2Z',sun);
       p('M7 4Q31 4 43 -15L39 -5L27 4L15 7Z',rust);
       p('M10 -9L6 8L16 9L23 -8Z',iron,2.4);gem(14,0,4,sky);end()
     }
     p('M-34 -10L-19 -23L4 -29L25 -18L32 -3L26 14L16 17L10 28L-6 25L-17 19L-25 22L-28 7Z',coal,3);
     p('M-26 -11L-14 -18L4 -23L21 -16L28 -5L7 -1L-14 -4L-20 2L-25 0Z',bronze);
     p('M-20 -16L-9 -10L-22 -7L-16 -4L-7 -9L5 0L9 -7L23 -13L12 -16L11 -10L4 -6L1 -17L-9 -14Z',brass);
     p('M-21 -3L-9 3L5 4L-2 10L-13 6ZM9 4L27 -5L22 5L14 7Z',lava,1.7);
     p('M-11 3L1 5L-3 7ZM12 4L22 -1L18 5Z',ivory);
     p('M-26 3L-18 14L-6 14L-14 7L-8 13L1 13L-1 25L-12 20L-18 17L-23 19ZM17 9L28 1L24 11L15 17L12 24L4 25L6 16Z',bronze,1.4);
     p('M-15 3L-6 15L-11 18ZM19 15L24 4L14 14Z',ivory,1.4);
     plate('M0 12L5 2L12 10L6 16Z',cu);gem(5,-13,6,lava);
     p('M-3 18L9 18L5 22L0 22Z',ivory)
   });
   spark(4,-13,5+q*5,t,lava);end();
   for(let i of pairs){
     at(28*i,-6,-i*(.32+q*.46+b*.44),i,1);
     tile('guard',-18,-13,49,57,()=>{
       plate('M-14 -5L8 -10L15 3L25 18L24 33L5 40L-7 26L-13 9Z',iron);
       p('M-11 2L3 -5L7 7L15 18L10 11L3 17L2 29L-4 23Z',verdigris);
       p('M-8 -3L3 -7L11 5L2 1L-3 7Z',silver);p('M-1 10L4 12L15 6L9 14L6 21L3 15L-5 17Z',coal);p('M-5 27L20 19L21 26L-1 32Z',bronze,1.7);gem(9,25,4,sun)
     });
     at(14,35,1.14+.16*q+.89*b,1);
     if(i>0){
       staff(stance);
       const light=[sky,lava,sun][stance];
       if(!low){spark(0,-42,9+4*q,t,light);shine(0,-29,3.2+2.5*abs(wave),light)}
     }
     grip(0,0,0,1.17,cu,bronze,brass);end();end()
   }
   end()
 });


 // 怒触共工。青鳞蛇身盘旋托起双肩，赤发与涌浪逆向拍动。撞柱前低首，天倾时升起两层浪冠。
 khBestiary.add('tq_gonggong',246,184,o=>{
   const {t,actor,walk,mv,bite:b,cast:q,low}=o,ph=actor?.m7ph||1,ram=actor?.bc?.id==='m7ram'?q:0;
   const swell=sin(2.8*t),flow=sin(t*4),step=sin(walk)*mv,push=5*b+6*ram;
   const storm='#163955',blue='#29617c',abyss='#102637',foam='#b0fff5',aqua='#3dbbc8',wine='#6e1b34',copper='#c67d42';
   for(let i of pairs){
     at(31*i,-42+4*sin(3*t+i)-10*(ph-1),-.08*i*(1+flow+q),i*(.91+ph*.025),.86+.06*ph);
     tile('breaker',-15,-74,108,115,()=>{
       p('M-3 -25Q16 -16 40 -25C60 -44 44 -58 26 -47C31 -66 53 -69 68 -61L66 -70Q91 -56 87 -31L79 -38Q87 -27 73 -10L82 -10Q71 12 47 17L57 23L18 30L-11 13Z',storm,3.3);
       p('M4 -13Q49 -8 57 -37Q57 -52 40 -55L61 -58L75 -48L70 -35L75 -31Q67 -10 44 -4L63 -6Q47 8 12 10Z',blue);
       p('M3 -4Q63 -7 69 -37Q68 -15 55 -10L65 -11L42 4L32 3L42 -3L13 6ZM38 -55Q57 -67 72 -48L77 -54L85 -40L71 -48L75 -37L66 -45L66 -39Q54 -56 38 -55Z',aqua);
       p('M28 -49Q44 -73 66 -58L55 -60L68 -51L56 -54L61 -46Q48 -58 28 -49ZM70 -65Q85 -56 85 -39L82 -47L73 -52L77 -53Z',foam);
       p('M47 -6L60 -15L69 -30L66 -16L78 -21L62 -10L68 -10L48 -2Z',sky)
     });end()
   }
   at(-5+step*4,-22,.02*swell);
   tile('coil',-93,-38,184,62,()=>{
     p('M-88 3C-80 -34 9 -42 63 -25L77 -34Q89 -13 80 2Q67 23 5 19Q-66 20 -88 3Z',storm,3.3);
     p('M-84 2Q-50 -18 1 -15Q51 -12 65 -22L80 -26Q79 -7 53 1L64 2Q34 17 -18 11L-2 7Q-27 10 -50 6L-39 3Z',blue);
     p('M-78 3Q-56 -8 -23 -8L-36 -4L-24 3L-49 1L-44 -3L-54 -1ZM6 9L20 -1L38 -4L30 3L51 0L42 6Z',jade)
   });end();
   at(push,-80+2*swell+step*2-4*q,.026*flow+ram*.055);
   tile('body',-59,-37,118,108,()=>{
     p('M-53 -19L-15 -32L32 -23L50 -9L38 13L16 24L21 49L45 59L-38 64L-31 38L-23 16L-43 9Z',abyss,3);
     p('M-45 -13L-9 -23L23 -18L43 -8L21 11L13 9L4 19L-15 11L-14 6L-29 8Z',blue);
     for(const i of pairs){at(5,-9,0,i,1);
       p('M3 18L7 1L25 -10L33 -3L23 10L18 8L4 22Z',jade);
       p('M5 12L10 0L23 -6L19 1L27 -2L22 3L13 5Z',sky);end()}
     plate('M-24 10L3 24L30 8L25 22L9 38L22 56L-29 56L-18 32Z',storm);
     p('M-12 34L-8 31L0 38L11 33L7 41L-2 44L-13 41ZM-14 44L-2 49L9 45L17 51L1 56L-18 51Z',blue);
     p('M-22 26L-9 34L-9 41L-19 36ZM26 22L13 32L16 37L23 28Z',copper);p('M-20 43L-3 50L17 42L20 49L-3 55L-26 49Z',jade,1.7);gem(4,23,7,sky)
   });
   // 奔流卷过碎柱，柱上留赭石色烧痕。
   at(-40,4,.15*flow+.07*q);
   tile('pillar',-56,-95,67,125,()=>{
     plate('M-48 -69L-27 -90L-25 -82L-17 -84L6 16L-21 25L-36 -37L-38 -58Z','#814035',copper);
     p('M-40 -70L-30 -83L-31 -67L-21 -77L-6 -17L-19 -26L-27 -49L-33 -50Z',copper);
     p('M-23 -76L-16 -81L-15 -50L-8 -49L-2 -12L-8 -19Z',gold);
     p('M-49 -62L-15 -73L-11 -63L-45 -51Z',rust,2.5);
     p('M-45 -60L-18 -69L-22 -64L-42 -57Z',gold);
     p('M-25 -84L-32 -64L-22 -56L-29 -46L-23 -31L-23 -46L-17 -57L-27 -64Z',ink)
   });end();
   for(const i of pairs){
     at(32*i,-8,-i*(.35+.1*sin(t*3+i)+b*.59+q*.49),i,1);
     tile('bracer',-14,-13,54,73,()=>{
       p('M-12 -10L16 -8L22 10L35 18L23 45L5 50L1 33L-9 24Z',blue,3.2);
       p('M-4 -5L12 -6L17 15L4 8L8 18L-3 15Z',jade);
       plate('M-6 16L17 11L37 2L33 23L23 42L6 46L1 31Z',storm);
       p('M0 19L28 10L19 20L27 17L15 29L8 31L3 26L14 22Z',aqua);
       p('M7 37L17 33L26 25L25 33L15 42L3 41Z',copper);gem(15,35,5,sky)
     });
     at(17,48,.19*sin(t*3+i)-.39*b);
     tile('claw',-19,-12,46,35,()=>{
       p('M-13 -7L-4 -9L12 -8L20 0L16 9L0 7L-7 13L-16 8Z',jade,2.9);
       p('M-9 -6L8 -7L16 -1L7 1L-5 -1Z',aqua);
       for(let j=-1;j<=1;j++){at(2+j*10,5-j*2,-.35*j);fang(0,0,1.27);end()}
     });end();end()
   }
   for(let i of pairs){
     at(34*i,-19,i*(.07*flow-.16*q),i,1);
     tile('mantle',-28,-38,76,69,()=>{
       plate('M-21 -7L3 -22L17 -21L28 -32L28 -20L42 -29L33 -9L43 -9L22 14L13 9L6 19L-10 16Z',storm);
       p('M-14 -7L4 -19L14 -17L24 -23L22 -12L36 -21L23 -3L34 -6L22 5L10 2L-2 12L-8 5L8 -6L-2 -6Z',aqua);
       p('M-11 -8L5 -17L13 -15L4 -13L15 -9L4 -9ZM9 -1L21 -10L16 -3L22 -5L18 0Z',foam);
       gem(19,7,5.4,copper)
     });end()
   }
   at(4+push*.35,-36+ram*13+b*2+.7*flow,ram*.32+b*.08-q*.08);
   for(const i of pairs){
     at(-8*i,-10,i*(.055*sin(3.75*t+i)+.07*q),i,1);
     tile('mane',-21,-44,99,78,()=>{
       p('M-14 -9L4 -36L11 -24L26 -41L24 -22L42 -29L40 -17L62 -26L54 -7L73 -7L55 10L63 16L32 19L44 30L14 26L-8 13Z',wine,3.2);
       p('M8 -18L20 -33L16 -13L36 -23L34 -10L56 -20L40 -3L58 -7L46 5L59 1L46 13L24 13L30 22L11 15Z',red);
       p('M18 -26L12 -8L36 -18L25 -7L47 -10L38 -4L22 0L47 3L18 5L7 -3Z',lava)
     });end()
   }
   tile('face',-50,-53,101,101,()=>{
     p('M-29 0L-30 -24L-9 -38L25 -28L37 -4L29 14L18 21L11 27L-5 26L-20 16L-21 6Z',ink,3);
     p('M-20 -4L0 -26L26 -16L31 -6L25 8L16 11L5 7L-10 10Z',blue);
     p('M-18 3L-3 6L4 10L-5 16L-8 11L-13 15ZM19 11L29 0L28 8L20 15Z',sky);
     plate('M-37 -25L-20 -21L-24 -38L-4 -29L5 -48L15 -29L31 -35L29 -23L40 -27L31 -10L19 -9L8 -2L-9 -11L-22 -8Z',abyss);
     p('M-29 -21L-13 -15L-20 -32L-6 -22L-2 -15L-9 -17L0 -7L-17 -14L-23 -13ZM13 -18L24 -30L23 -18L32 -19L22 -12L16 -14Z',copper);
     gem(6,-23,8,sky);
     p('M-27 -13L-18 -10L-1 -7L5 1L-8 2L-18 -1ZM11 1L23 -9L37 -15L27 -2L16 3Z',ink,1.6);
     p('M-13 -4L2 0L-8 -1ZM14 1L25 -6L21 -1Z',sun,1.1,lava);
     p('M-32 -18L-16 -14L-2 -11L3 -4L-9 -8L-17 -7L-27 -9L-19 -9ZM13 -3L23 -13L40 -18L31 -10L26 -10Z',foam,1.9);
     p('M0 9L8 1L13 8L8 10Z',aqua,1.6);
     p('M-7 16L7 10L23 16L13 26L1 25Z',wine,2);
     p('M-7 16L8 13L22 16L18 20L12 17L2 17L-2 22Z',ivory);
     p('M-14 18L-6 22L5 20L19 24L23 20L20 32L15 28L10 44L4 37L-1 42L-6 30L-13 36Z',wine,2);
     p('M-9 23L-5 25L1 24L7 32L18 26L10 38L1 33L-3 36Z',red)
   });
   for(let i of pairs){
     at(7+5*i,9,-i*(.09*sin(3.75*t+i)+.18*b),i,1);
     tile('moustache',-5,-4,59,34,()=>{
       p('M-2 2Q9 -1 16 5L29 11L43 5L38 13L48 9Q29 28 13 13L18 18L1 7Z',red,2.4);
       p('M0 4L10 4L19 11L35 14L21 15L10 10L4 8Z',lava)
     });end()
   }
   spark(6,-23,5+ph+q*4,t,sky);end();end();
   at(4*sin(t*4)-step*7,-18+1.3*swell,.02*flow);
   tile('tail',-100,-30,200,49,()=>{
     p('M-95 -18Q-78 3 -34 -5L19 -18Q55 -25 86 -13L94 -26L95 -7Q76 13 38 10L49 13L-18 15Q-79 17 -95 -18Z',storm,3.4);
     p('M-91 -12Q-60 6 -20 -4L24 -16L61 -16L79 -10L91 -15L74 0L52 4L7 3L21 -4L-35 7L-55 6L-48 10L-72 5Z',jade);
     for(let j=0;j<6;j++){at(-46+j*19,2-j*1.6,-.13);p('M-10 0L-5 5L3 -1L-7 2Z',sky,1,deep);end()}
     p('M-86 -8Q-75 0 -54 1L-71 1ZM4 -9Q36 -23 68 -12L44 -14L51 -11L31 -13Z',foam)
   });end();
   if(!low)for(let i=0;i<6;i++){
     const l=(t*.8+i*.278)%1;
     oval((i%2?1:-1)*(73+l*32),-15-l*91,1.4+2*(1-l),1.2+3*(1-l),foam)
   }
 });

})();

