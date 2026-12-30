  /* 山海藏器。物品表跨角色共享，不在物品上写阶位。只复用路径，重画物品时按当前角色取色、点亮神纹。 */
  function orangeRelic(it){
    const [base,dark,trim,fire]=it.look.pal,tier=CH?.cls===it.setCls?khOrTier(CH,it.id):1;
    const lit=tier>=2,awake=tier===3,white='#fff9dd',ink='#150f1a',line=lit?fire:trim;
    c.scale(.236,.236);
    const grad=(x,y,a,b,...cols)=>{
      const g=c.createLinearGradient(x,y,a,b);
      cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g
    };
    const gold=grad(-32,-32,32,26,'#a35821',white,trim,'#9e541e',trim,'#9e541e');
    const enamel=grad(-22,-34,22,34,mix(base,1.5),base,dark,base,mix(dark,.7));
    const edge=grad(-36,-24,30,26,trim,white,'#d3934d',mix(trim,.64),trim);
    const light=grad(-20,-27,24,29,mix(fire,1.55),fire,mix(fire,.65),dark);
    const cut=grad(-22,-18,18,28,'#ffffffb0','#ffffff42','#ffffff00','#ffffff30');
    const both=fn=>{for(const side of [1,-1]){c.save();c.scale(side,1);fn();c.restore()}};
    const halo=(x,y,r,v,a)=>{
      const n=parseInt(v.slice(1),16);
      glow(x,y,r,[n>>16,n>>8&255,n&255].join(','),a)
    };
    const plate=(d,v=enamel,e=edge,w=2.8)=>{S(d,v,w+4.8,ink);L(d,e,w)};
    const gem=(x,y,r,col=fire)=>T(x,y,0,r/10,()=>{
      S('M0 -13L10 -4L8 6L0 13L-8 6L-10 -4Z',dark,3.6,ink);
      L('M0 -13L10 -4L8 6L0 13L-8 6L-10 -4Z',trim,1.9);
      F('M0 -10L8 -3L6 5L0 10L-6 5L-8 -3Z',mix(col,.65));
      F('M-8 -3L0 -10L8 -3L0 1Z',mix(col,1.55));
      F('M-8 -3L0 0L0 10L-6 5Z',col);
      F('M-5 -3L0 -7L5 -3L0 5Z',col);
      if(lit)halo(0,0,19,col,.54);
      F('M-6 -4L0 -9L-2 -4L-4 -2Z',white);
      if(awake)star4(-2,-3,6,white)
    });
    const chain=(drop=0)=>T(0,drop,0,1,()=>both(()=>{
      const d='M34 -38Q34 -13 0 5';LL(d,gold,6);
      L(d,trim,2);for(const [x,y] of [[33,-31],[29,-20],[21,-10],[11,-2]])E(x,y,3.1,3.4,trim,1.6)
    }));
    const hoop=()=>{
      E(0,8,29,33,ink,0);E(0,8,26,30,gold,0);E(0,9,19,21,base,2.5);
      E(0,12,16.5,17,ink,0);
      L('M-23 13Q-17 33 0 34Q18 34 24 13',trim,2.2);
      L('M-10 36L1 37L7 36',white,2.9)
    };
    const wing=(x,y,angle,k,col=gold)=>T(x,y,angle,k,()=>{
      S('M0 5Q17 3 32 -20L29 -6L40 -12Q31 9 6 12L16 15L-2 17Z',col,2.8);
      F('M2 9L30 -12L20 1L33 -5L15 6Z',mix(trim,1.56));
      L('M5 6L22 -6M26 -2L31 -6',white,1.3);
      L('M6 10Q21 7 29 1',dark,2)
    });
    const feather=(x,y,angle,k,col)=>T(x,y,angle,k,()=>{
      S('M-2 22Q-15 10 -9 -7L-7 -3Q-6 -15 3 -27Q14 -10 9 0L5 4L10 3Q8 15 -2 22Z',col,3.4);
      F('M-3 16Q-11 3 2 -21L-1 1Z',mix(trim,1.43));
      L('M-5 25Q3 1 3 -15',dark,2.8);L('M-4 24L1 5',trim,1.6)
    });
    const cuff=()=>{
      plate('M-28 -31Q0 -42 28 -31L22 26L0 40L-22 26Z');
      both(()=>{F('M20 -28L27 -29L20 24L11 30Z',gold);L('M16 -26L11 23',base,3)});
      plate('M-29 -28Q0 -37 29 -28L31 -36Q0 -48 -31 -36Z',gold,trim,1.6)
    };
    halo(0,0,55,fire,lit?.58:.28);
    if(lit)both(()=>{
      L('M-36 -26Q-50 -3 -39 18M-35 26L-30 32',fire,2.4);
      if(awake){
        F('M-40 -14L-50 -25L-42 3L-49 -1L-38 20L-30 23Z',light);
        L('M-47 -16L-39 4',white,1.7)
      }
    });
    switch(it.id){
      // 玄武古甲：碑形中央甲、六瓣甲片、下垂的海潮纹。
      case 'khor_warrior_0':
        both(()=>{
          S('M0 -34L28 -29L43 38L17 31L10 44L0 36Z',enamel,4);
          L('M29 -15L37 30L24 24L15 34',gold,3)
        });
        plate('M0 -43L29 -32L35 -5L26 18L0 35L-26 18L-35 -5L-29 -32Z',dark);
        both(()=>{
          plate('M2 -35L25 -28L29 -11L17 -7L2 -19Z',enamel,trim,1.9);
          plate('M29 -7L18 -3L15 9L23 15Z',light,trim,1.8);
          F('M3 18L13 11L20 17L3 27Z',base)
        });
        plate('M0 -22L16 -10L13 9L0 17L-13 9L-16 -10Z');
        F('M0 -21L-15 -10L-13 9L0 17Z',cut);
        L('M-8 1V-9L0 -14L8 -8V4L0 9V-3',line,4);
        both(()=>{L('M6 -29L20 -25L25 -14M21 18L7 26',base,2);E(16,-21,2.3,2.3,line,0)});
        L('M-33 -9L-29 -32L0 -43',white,2.2);
        if(awake)L('M-31 24Q-22 19 -16 26M31 24Q22 19 16 26',fire,3.5);
        break;
      // 刑天。干戚向两边展开，露出护腕上无首战神的火目。
      case 'khor_warrior_1':
        both(()=>{
          LL('M-27 36L27 -37',gold,6);
          plate('M4 -36L25 -44L24 -35L46 -28Q44 -10 31 -2L27 -21Z',gold,trim,1.6);
          F('M10 -36L21 -39L19 -32L40 -26L33 -14L31 -24Z',dark);
          L('M43 -26Q43 -16 33 -7',white,3.1)
        });
        T(0,8,0,.84,cuff);
        plate('M-27 -12L0 -3L27 -12L19 14L0 36L-19 14Z',dark);
        both(()=>{
          F('M3 3L22 -5L14 7L5 8Z',lit?white:fire);
          L('M7 15L14 12L11 18',trim,2.5)
        });
        F('M0 8L7 21L0 30L-7 21Z',light);
        if(awake)flame(0,-26,1.8,fire,trim,white);
        break;
      case 'khor_warrior_2':
        T(0,3,-.22,1,()=>{
          hoop();
          both(()=>{
            plate('M5 -4L20 -21Q32 -21 39 -41Q46 -13 23 -4L27 11L8 5Z',gold,trim,2);
            F('M19 -11Q34 -15 39 -29Q39 -14 22 -8L19 1Z',dark);
            if(awake)F('M18 -16L28 -39L29 -20Z',fire)
          });
          both(()=>L('M15 6L24 12L20 18M24 -19L34 -29',white,1.8));
          gem(0,-12,18);F('M0 -24Q-13 -6 0 -5Q11 -7 0 -24',lit?white:'#ffd18b');
          L('M-3 -16L-4 -11',white,2.1)
        });break;
      case 'khor_common_warrior':
        chain(-6);
        plate('M0 -10C-24 -41 -54 -7 -31 14L0 43L31 14C54 -7 24 -41 0 -10Z',dark,gold,4);
        both(()=>{
          F('M0 -3C22 -34 43 -6 27 10L0 35Z',light);
          F('M0 -2L19 -15L12 0L0 31Z','#da3119');
          F('M15 -10Q29 -22 32 -5L26 -8L19 0Z',cut);
          L('M8 26L26 10L28 4',trim,2.7)
        });
        S('M-12 -9Q-22 -15 -14 -29L-9 -19Q2 -26 0 -42Q12 -34 10 -19L17 -25Q19 -11 0 -3Z',light,2.6,dark);
        if(awake)flame(0,-16,2.4,fire,trim,white);
        both(()=>F('M4 2L20 -5L10 14L0 26Z',cut));
        star4(0,7,lit?15:12,white);
        L('M-33 -11Q-27 -22 -17 -20',white,2.6);
        break;
      // 守誓：正面的菱盾和两肩展开的金翅。
      case 'khor_paladin_0':
        T(0,0,.32,.97,()=>{
          plate('M-29 -30L29 -30L21 32Q0 45 -21 32Z',gold);
          E(0,-31,31,11,gold,3.4);E(0,-31,24,6,'#482d1b',1.6);
          L('M-19 -34Q0 -41 19 -34',white,2.4);
          plate('M-19 -15Q0 -9 19 -15L15 23Q0 33 -15 23Z','#825126');
          both(()=>wing(8,2,-.1,.99,awake?light:white));
          F('M0 -11L4 1L14 4L4 7L0 23L-4 7L-14 4L-4 1Z',lit?white:trim);
          L('M-18 29Q0 39 18 29',white,2.7)
        });
        break;
      case 'khor_paladin_1':
        burst(0,-6,44,24,12,gold,2.2);
        E(0,-1,25,34,gold,3.7);E(0,-2,21,30,grad(0,-32,0,29,white,'#ffd159','#ef7015','#9a380c'),0);
        halo(-2,-2,26,trim,.7);
        F('M-18 -6Q-13 -32 6 -29Q-10 -23 -18 -6Z',white);
        F('M-13 -7Q-1 0 0 -10Q-5 -18 8 -17L13 -11L7 -12L5 -4L17 -10L8 6L0 9L-8 15L-6 7Z',dark);
        E(5,-14,1.1,1.1,white,0);L('M-6 9L-11 18M0 9L-2 19M5 6L9 15',dark,2.3);
        both(()=>wing(0,26,-.27,.92));
        gem(0,33,7);
        if(awake)star4(-9,-18,10,white);
        break;
      case 'khor_paladin_2':
        T(0,-5,.21,.97,()=>{
          both(()=>{LL('M0 22L14 44',base,5);wing(18,-7,-.2,.71)});
          plate('M0 -43L14 -31L25 -31L25 19L0 37L-25 19V-31L-14 -31Z',gold);
          plate('M0 -34L16 -23V15L0 26L-16 15V-23Z','#762711',trim,1.8);
          L('M-11 -7L0 -19L11 -7M-4 -7H4M-9 0H10L1 9M-6 8L2 15',lit?white:trim,4.2);
          both(()=>L('M20 -23V14L8 23',dark,1.5));F('M-15 -22L0 -32L15 -22V-16L-15 0Z',cut);
          gem(0,-33,5);if(awake)both(()=>wing(15,9,.1,.76))
        });break;
      case 'khor_common_paladin':
        plate('M0 -34L23 -21Q25 8 42 36L20 31L12 45L0 36L-12 45L-20 31L-42 36Q-25 8 -23 -21Z',dark);
        both(()=>{
          F('M14 -5Q21 12 35 31L20 25L12 38L6 23Z',white);
          F('M12 13L20 25L12 36Z',gold);
          wing(4,-10,-.35,1.02,awake?light:gold)
        });
        burst(0,-17,26,15,9,gold,2.5);
        E(0,-17,15,15,'#ef8f19',2.5);E(0,-17,10,10,lit?white:trim,0);
        both(()=>wing(0,1,.12,.84,white));
        gem(0,9,8);if(awake)star4(0,-17,15,white);break;
      // 忘川骨笛：斜放的白骨短笛，紫魂从孔里钻出来绕着它走
      case 'khor_warlock_0':{
        const ribbon='M-34 30C-46 2 -14 6 -8 -12C-2 -30 -36 -34 -22 -44';
        L(ribbon,ink,13);L(ribbon,mix(fire,.62),8.6);L(ribbon,mix(fire,1.5),3);
        T(2,2,.72,1,()=>{
          S('M-8 -44Q-14 -50 -8 -54Q-1 -56 0 -49Q1 -56 8 -54Q14 -50 8 -44L7 40Q13 44 8 50Q2 53 0 47Q-2 53 -8 50Q-13 44 -7 40Z',grad(-9,0,10,0,'#fffdf0','#f1e4cb','#a58d7d'),4.2,ink);
          L('M-4 -40V36',white,2.6);
          for(const y of [-26,-10,6,22]){E(1,y,3.9,4.6,dark,1.6);if(lit)E(1,y,2.2,2.8,fire,0)}
          for(const y of [-36,32]){S('M-9 '+(y-4)+'H9V'+(y+4)+'H-9Z',gold,2.2);L('M-7 '+y+'H7',white,1.4)}
          L('M8 -36Q22 -32 18 -16',base,3);S('M14 -18L22 -18L24 0L18 6L13 0Z',light,2.4)
        });
        T(-17,-34,-.2,1,()=>{
          S('M0 -15Q12 -15 12 -3Q12 6 8 10L10 17L3 13L0 19L-4 13L-10 16L-8 9Q-12 5 -12 -3Q-12 -15 0 -15Z',grad(0,-15,0,18,white,mix(fire,1.5),fire),3.2);
          F('M-8 -4Q-4 -9 -1 -3Q-4 1 -8 -4ZM8 -4Q4 -9 1 -3Q4 1 8 -4Z',dark);E(0,5,2.4,3.4,dark,0)
        });
        L('M-30 36C6 44 34 34 36 8',mix(fire,.7),6);L('M-30 36C6 44 34 34 36 8',mix(fire,1.5),2.4);
        if(awake){star4(30,-30,11,white);star4(36,20,7,fire)}
        break
      }
      // 禹鼎残耳：青铜环上一张兽面，缺了一角，裂口里透着火
      case 'khor_warlock_1':
        E(0,10,33,33,ink,0);E(0,10,30,30,grad(-30,-20,30,40,mix(base,1.6),base,dark,base),0);E(0,12,18,18,ink,0);
        c.strokeStyle=trim;c.lineWidth=2.4;c.beginPath();c.arc(0,10,27,.5,2.64);c.stroke();
        for(const a of [.7,1.2,1.94,2.44]){const x=Math.cos(a)*24,y=10+Math.sin(a)*24;L('M'+(x-4)+' '+(y-3)+'H'+(x+3)+'V'+(y+3)+'H'+(x-1),trim,1.9)}
        both(()=>{plate('M9 -22L11 -44L21 -47L27 -36L25 -16Z',grad(9,-46,26,-16,mix(base,1.7),base,dark),trim,2);L('M13 -39H22M13 -32H23',dark,2.2)});
        T(0,-9,0,.74,()=>{
        plate('M-30 -20Q-26 -34 0 -34Q26 -34 30 -20L26 2L12 16L0 12L-12 16L-26 2Z',grad(0,-34,0,16,mix(base,1.6),base,mix(dark,1.3)),trim,2.6);
        both(()=>{
          F('M4 -14Q12 -24 25 -18Q20 -6 8 -7Z',dark);F('M9 -13Q14 -19 21 -15Q17 -9 10 -10Z',lit?white:fire);E(15,-13,1.9,2.6,ink,0);
          L('M4 -24Q14 -31 24 -25L22 -20',trim,2.4);S('M7 2L12 3L10 13Z',white,1.6)
        });
        S('M-5 -20H5L7 -4L0 1L-7 -4Z',gold,2);L('M-12 2Q0 7 12 2',ink,2.4);
        });
        S('M24 6L38 -2L36 12L26 20Z',ink,0);L('M22 4L27 12L22 18L28 26',fire,3.2);
        if(awake)both(()=>flame(20,-44,1.5,fire,trim,white));
        break;
      // 鬼市腰牌：黑木牌穿着绳，牌面一盏绿灯火
      case 'khor_common_warlock':
        L('M-15 -36Q0 -56 15 -36',ink,7);L('M-15 -36Q0 -56 15 -36',trim,3.4);
        both(()=>{L('M22 26Q34 32 32 46',ink,6.4);L('M22 26Q34 32 32 46',mix(fire,.6),3.4)});
        plate('M-20 -38H20L28 -28V28L16 42H-16L-28 28V-28Z',grad(-28,-38,28,42,mix(base,1.5),base,dark),gold,3.2);
        E(0,-31,4.4,4.4,ink,0);E(0,-31,4.4,4.4,null,1.6);
        S('M-19 -23H19L21 24L11 33H-11L-21 24Z',dark,2,trim);
        both(()=>{L('M23 -20V22',trim,2.2);L('M13 -20L18 -16V-8M13 28L17 22V14',mix(base,2.2),2)});
        halo(0,4,25,fire,.85);
        S('M0 26Q-15 23 -12 7Q-9 -3 -1 -9Q0 -20 6 -26Q7 -14 12 -6Q17 5 12 17Q8 26 0 26Z',mix(fire,.5),2.6);
        F('M0 23Q-9 20 -7 8Q-4 0 2 -6Q5 2 9 6Q10 20 0 23Z',fire);F('M0 20Q-5 15 -1 8L2 3Q7 14 0 20Z',white);
        if(lit)both(()=>star4(14,-14,6,fire));if(awake)star4(0,-31,9,white);
        break;
      case 'khor_hunter_0':
        T(-7,6,.55,.86,cuff);
        for(let i=-1;i<=1;i++)feather(2+i*17,-10+Math.abs(i)*5,.42+i*.65,i?1.14:1.32,light);
        plate('M-33 -7L-11 3L20 10L9 30L-38 13Z',dark);
        L('M-32 5L8 19',gold,4);gem(-10,11,10);
        if(awake)wing(-2,21,-.09,.97,light);
        break;
      case 'khor_hunter_1':
        both(()=>{
          plate('M-4 10Q31 -8 26 -39L42 -29Q42 6 11 24L-3 24Z');
          F('M23 6L29 -5L39 16L27 9L24 20Z',trim);
          for(const [x,y] of [[34,-24],[31,-11],[25,1]])E(x,y,3.5,3.5,gold,1.8);
          if(awake)S('M30 -15L45 -35L41 -12Z',fire,2)
        });
        T(0,18,-.15,1,()=>{
          E(0,3,20,20,gold,3);E(-5,-3,11,9,trim,0);
          E(0,7,5,5,ink,0);L('M0 7V23',ink,3);
          F('M-15 0L-7 -10L-1 -12L-8 1Z',white);
          both(()=>F('M6 17L15 6L9 6Z',base));LL('M-18 2H18',trim,3);gem(0,-17,8)
        });break;
      case 'khor_hunter_2':
        T(0,0,.22,1,()=>{
          plate('M-10 -27H10C5 -8 28 -11 28 13Q27 37 0 41Q-29 37 -28 11C-26 -9 -6 -8 -10 -27Z');
          F('M-22 6Q-15 12 -2 7Q13 2 21 6Q28 30 0 35Q-25 30 -22 6Z',light);
          L('M-21 9Q-23 22 -14 27M-17 -5L-12 -8',white,2.6);
          E(-11,16,4,4,white,0);E(0,22,3,3,white,0);
          LL('M-14 -28L14 -29',gold,7);S('M-8 -33L-10 -42H11L8 -33Z','#a05a34',2.6)
        });
        // 盘绕的蛇尾越过琉璃，回到密封的瓶口。
        const coil='M-20 34C33 34 48 -7 18 -10Q-12 -10 -16 -20Q-19 -29 -25 -24';
        LL(coil,trim,9);L(coil,base,5);
        plate('M-11 -20L-23 -31L-39 -21L-34 -5L-18 -12Z',base,trim,2);
        E(-28,-19,3.8,3.8,fire,1.3);if(awake)L('M-33 -5L-39 6L-46 9M-39 6L-36 13',fire,3);
        break;
      case 'khor_common_hunter':
        plate('M-3 -32L25 -24Q24 8 39 26L11 18L17 37L-11 25L-32 41L-28 26L-45 29Q-16 2 -16 -14Z');
        F('M9 -17Q11 10 26 19L7 13L12 29L-8 14L-24 31Q-9 13 9 -17Z',light);
        L('M-32 21Q-15 15 -8 -7M-6 17Q7 5 9 -7',trim,2.8);
        plate('M-22 -17Q-18 -46 7 -42L18 -33L37 -26L11 -22L4 -12Z',dark);
        F('M-15 -25Q-6 -45 5 -38L12 -31L27 -27L5 -27L-4 -31Z',base);
        L('M-14 -26Q-6 -37 1 -35',white,2.5);
        wing(0,-12,-.03,.9,white);gem(-6,-12,8);
        LL('M-36 -1C-28 13 12 7 38 -9',lit?white:fire,4);
        S('M-43 -10L-24 -5L-34 0L-40 9Z',lit?white:fire,2,ink);
        break;
      // 三影。两名分身分居高处，三对眼睛不重合。
      case 'khor_rogue_0': {
        const mask=(x,y,r,k,v)=>T(x,y,r,k,()=>{
          plate('M0 -19L19 -32L18 -8L22 3L11 26L0 33L-11 26L-22 3L-18 -8L-19 -32Z',v,trim,2.1);
          both(()=>{
            F('M1 2L20 -10L14 8L5 13Z',ink);
            F('M3 4L17 -5L13 6L5 9Z',lit?white:fire);
            L('M5 22L10 13',trim,2.5);
            F('M4 -2L18 -27L14 -9Z',light)
          })
        });
        both(()=>mask(24,-21,.22,.74,dark));
        mask(0,15,0,.94,enamel);gem(0,4,7.5);
        if(awake)both(()=>L('M19 36L31 19L28 30L36 25',fire,2.6));break
      }
      case 'khor_rogue_1':
        T(0,6,.27,.91,hoop);
        both(()=>{
          plate('M6 1C28 -28 30 -42 47 -37Q40 -24 42 -11L26 -6L35 1L29 18Q12 11 6 1Z',light,trim,2.2);
          L('M11 1L34 -22M15 2L28 10',dark,3.1);
          L('M4 -20Q7 -39 19 -41',gold,3.6);
          if(awake)star4(35,-32,6,white)
        });
        for(let i=0;i<4;i++)E(0,11-8*i,7+i,7,gold,2.3);
        both(()=>F('M6 1L24 -14L12 2L24 8L13 7Z',fire));
        gem(0,-16,9);E(0,-22,8.2,6,dark,2);
        both(()=>E(4,-22,2,2,fire,0));break;
      case 'khor_rogue_2':
        for(const side of [-1,1])T(side*15,7,side*.28,.93,()=>{
          plate('M-13 -18L8 -29L22 24L0 14L-19 31L-8 0Z',dark,mix(fire,.87),1.8)
        });
        plate('M-25 -12Q-15 -44 5 -43Q25 -33 27 -7Q8 -1 15 13L21 36L5 23L-7 45L-14 28L-32 41Q-6 1 -25 -12Z');
        F('M-23 -11Q-7 -45 3 -39L-1 -26Z',light);L('M10 -33L21 -18M-16 23L-22 32M6 17L12 25',base,2);
        F('M-19 -12Q-1 -28 18 -12L10 0L-1 10L-14 1Z',ink);
        both(()=>{F('M2 -5L13 -12L8 -4L2 -2Z',lit?white:fire);L('M0 14L21 1',trim,2.6)});
        gem(0,11,7.6);
        if(awake)both(()=>L('M24 -26Q38 -7 11 2',fire,3));break;
      case 'khor_common_rogue':
        T(-2,6,-.34,.88,cuff);
        both(()=>{
          plate('M7 10L37 -41L32 -11L23 11Z',gold,trim,2);
          if(awake)plate('M22 8L47 -18L40 4L20 17Z',light,trim,1.6)
        });
        plate('M0 -17L22 -32L17 -10L27 -2L11 5L0 24L-11 5L-27 -2L-17 -10L-22 -32Z',white,trim,2);
        both(()=>{
          F('M8 2L19 -2L9 9Z',fire);
          F('M4 -11L17 -24L13 -11L19 -5L3 5L9 -5Z',base);
          L('M3 -1L16 -7',dark,3)
        });
        S('M-5 11H5L0 16Z',dark,1.5);gem(0,-11,6);break;
      case 'khor_priest_0':
        chain(-3);
        both(()=>{
          for(let i=0;i<2;i++)T(0,26,1.35-i*.55,1,()=>{
            plate('M0 0Q-11 -19 -1 -45Q17 -18 0 0Z',i?enamel:base,trim,2.1);
            F('M0 -3Q-7 -24 -1 -41L3 -22Z',light)
          });
          if(awake)F('M2 30L33 25L45 12Q40 37 2 30',fire)
        });
        plate('M0 24Q-30 2 0 -27Q28 3 0 24Z',light,trim,2.5);
        F('M0 -22L-6 -1L0 11L7 -1Z',white);
        gem(0,6,10);gem(0,34,7);break;
      case 'khor_priest_1':
        T(0,0,.28,1,()=>{
          E(0,-34,9,9,gold,3.6);E(0,-34,4,4,ink,0);
          plate('M-39 25L-27 6Q-30 -28 -7 -29H8Q26 -26 26 -2L8 -9L13 7L-3 16L0 30Z',gold);
          F('M-31 16Q-23 4 -23 -7L-13 -19L-17 2L-26 15Z',white);
          LL('M-23 -14Q-1 -10 19 -15M-31 14L-8 18',dark,4.7);
          L('M-6 -7L-15 1L-8 7L-4 3',base,3);
          plate('M9 32L8 21L23 12L21 1L31 6L41 30Z',gold,trim,2);
          L('M17 23L34 20',base,4);E(-2,38,7,6,trim,2);
          if(awake)L('M12 -15L19 9L2 19L5 34',white,3.8)
        });break;
      case 'khor_priest_2':
        chain(0);LL('M0 18V40',trim,3.5);
        plate('M-24 -12L-19 21L0 32L19 21L24 -12Z',dark);
        F('M-18 -10L-14 15L0 26L14 15L18 -10Z',light);
        plate('M-32 -13L-17 -21L0 -36L17 -21L32 -13L0 -9Z',enamel);
        both(()=>{L('M7 -23L16 -15',trim,1.8);L('M23 -10L26 6',gold,2.2);E(26,7,2.6,4,fire,1)});
        F('M-16 -8L12 -8L-13 12Z',cut);
        gem(0,-25,6);flame(0,7,1.74,fire,white);
        both(()=>{L('M17 -8L12 16',trim,2.3);if(awake)flame(31,9,1.02,fire,trim)});
        gem(0,38,5.6);break;
      case 'khor_common_priest':
        T(0,3,-.16,.89,cuff);
        both(()=>{
          plate('M10 2Q48 4 34 -33L42 -40L28 -35Q24 -20 12 -24L18 -13L29 -16L8 -10Z',gold,trim,2.4);
          S('M5 -4L30 -12L23 1L28 7L7 17Z',trim,3.4);
          if(awake)star4(34,-25,9,white)
        });
        plate('M0 -35L10 -18L18 -12L11 10L0 21L-11 10L-18 -12L-10 -18Z',white,trim,2);
        both(()=>{F('M2 2L14 -5L10 4L4 5Z',dark);L('M15 1L22 -5M17 6L24 3',base,2.1)});
        L('M0 -28V-13',base,2.4);
        E(0,-10,6,8,base,2);E(0,-9,2,5,fire,0);
        L('M-4 12L0 15L4 12',dark,3);gem(0,25,7);break;
      case 'khor_mage_0':
        plate('M0 -35L21 -22Q13 0 32 43L0 25L-41 38Q-19 8 -22 -21Z');
        both(()=>{
          for(let i=0;i<3;i++)T(0,-4+i*6,.12+i*.24,1-i*.08,()=>{
            S('M3 5Q22 -2 43 -38Q43 -15 19 8L27 9Q17 16 6 12Z',i===1?gold:light,2.5);
            F('M5 6Q30 0 40 -24L23 -1L9 11Z','#d62f0a');
            F('M8 5Q30 -8 41 -32Q32 -7 8 5Z',i===1?white:trim)
          });
          if(awake)flame(32,31,1.25,fire,trim)
        });
        feather(-5,21,.14,.93,light);
        plate('M0 15Q-15 -1 -5 -19L-11 -35L5 -28L15 -19L6 -18Q2 -8 11 -5Z',gold,trim,2);
        L('M-15 22L-29 30M11 20L23 32',trim,2);
        F('M-2 -25L7 -22L3 -20Z',dark);gem(0,0,8);break;
      case 'khor_mage_1':
        chain(-3);
        // 冰珠与悬垂的寒髓。白色鱼腹和尾鳍藏在冰中。
        plate('M0 -24L21 -7L15 26L0 46L-15 26L-21 -7Z',light,trim,3);
        F('M0 -22L16 -6L0 40L-5 2Z',base);
        F('M-18 -6L0 -22L-6 1L0 39L-11 23Z',fire);
        F('M-12 6Q-4 -5 9 7L16 4Q9 1 13 -6L19 0L23 -6Q27 2 20 5Q6 23 -12 11Z',dark);
        F('M-12 9Q-4 14 11 9Q4 17 -12 11Z',white);E(-7,7,1.6,1.6,white,0);
        L('M-9 17L0 38L11 18M-14 -6L0 -17',white,1.6);
        for(const [x,y] of [[-34,-4],[-19,-21],[0,-31],[19,-21],[34,-4]]){
          E(x,y,8,8,gold,2);E(x,y,6,6,base,0);E(x-1,y-1,4.5,4.5,fire,0);
          E(x-2,y-3,2,2,white,0)
        }
        if(awake)both(()=>S('M24 7L39 15L20 34Z',light,2.2,trim));
        break;
      case 'khor_mage_2':
        T(0,4,.14,1,hoop);
        both(()=>{
          plate('M28 15Q49 -4 26 -25L37 -40L16 -32L9 -45L6 -24L15 -9L24 -13L30 -3Z',gold,trim,2);
          L('M28 -22L18 -25L16 -19',dark,3.8);
          E(20,-22,2.6,2.1,fire,0);
          if(awake)L('M36 -29L46 -11L40 -13L43 6L30 19',fire,3)
        });
        both(()=>L('M20 -11L26 -17L29 -9L36 -4M16 27L21 19',trim,2));
        E(0,-12,14,14,base,2);halo(0,-12,23,fire,.88);
        S('M3 -37L-16 -6H-5L-11 23L16 -14H5L11 -37Z',lit?white:fire,2.4,dark);break;
      case 'khor_common_mage':
        T(0,1,.59,1,cuff);
        E(0,0,32,32,gold,3.5);E(0,0,27,27,dark,2.5);
        for(let i=0;i<12;i++)T(0,0,i*TAU/12,1,()=>L(i%3?'M0 -25V-21':'M0 -25V-16',i%3?line:white,2.8));
        E(0,0,16,16,enamel,2);
        F('M-16 3Q-18 -17 5 -16L-8 11Z',cut);
        T(0,0,-.48,1,()=>{
          const orbit='M-41 -2C-36 -23 43 -18 43 0S-44 19 -41 -2';
          LL(orbit,fire,2.8);E(-41,-1,5,5,white,2);E(42,-2,5.5,5.5,trim,2)
        });
        LL('M0 -17V1L14 7',white,3.2);gem(0,0,6);
        if(awake)both(()=>F('M-34 -13L-43 -26L-27 -28Z',fire));break
    }
    if(lit){
      halo(-23,-23,17,fire,.62);
      star4(-23,-23,awake?9.2:6.2,white)
    }
    if(awake){
      star4(26,20,7.6,white);star4(34,14,3,fire);
      // 三颗倒悬的星钻，20px 的格子里也能辨认阶位。
      for(let i=-1;i<=1;i++)T(i*10,i?41:44,0,1,()=>S('M0 -6L5 0L0 6L-5 0Z',i?fire:white,1.8,ink))
    }
  }
