  function hood4(B,O,x,y,r,t) {
    const h=O.helm,c1=O.c1,c2=O.c2,c3=O.c3,k=B.style4,red=B.style4==='bandit'&&c3==='#b8482a';
    if(!['hood','band','witch','zhou','antler','guan'].includes(h))return false;
    at4(x,y,r/12);
    if(h==='hood'){
      const cult=k==='cultist',blade=O.wp==='dao',crest=red||cult;
      form4(cult?'M-11 10Q-18 6 -14 -7L-19 -16L-9 -13L-3 -18L3 -14L11 -10L14 -3L15 9L10 12Q13 4 10 -2Q6 -6 .7 -6L-4 -4Q-6 4 -5 10L-8 9Z':'M-13 9L-16 6L-15 -3L-19 -4L-13 -9L-14 -12Q6 -19 13 -5L13 -1Q3 -8 -5 -4Q-9 .7 -5 9L-10 7L-11 12Z',c1,1.21);
      shape(cult?'M-17 -14L-10 -10L-7 -10L-12 -6L-11 -2L-9 -4L-12 7L-13 4L-13 -6Z M-6 -11L-2 -16L-2 -13L2 -10Z M10 -7L13 -3L11 1Z':'M-11 -11Q-5 -14 6 -10L-2 -10L-.4 -9L-9 -7L-8 -9L-13 -6Z','rgba(255,250,220,.2)');
      shape('M-13 4L-11 2L-12 7L-9 6Q-10 -4 -5 -6L-7 -6L-.4 -10L8 -8L12 -2Q5 -7 -1 -5L-5 -4L-6 6L-11 5L-12 8Z',shadeInk);
      line4('M-7 6Q-10 -3 -3 -5Q5 -8 12 -3',crest?c3:'#c78b57',1.12);
      if(cult) {
        spark4(2.9,-7.57,blade?.94:1.12,c3);
        if(!blade){
          form4('M-15 -6L-20 -9L-17 -.48L-13 2Z',c3,.9);
          form4('M11 -8L15 -11L14 -5L12 -4Z',c3,.8);
          line4('M-12 .5L-12 7L-10 11',c3,.84);
          ell(-10,10.4,1.4,1.6,c3,.73)
        }
      }else{
        form4('M-13 -3L-10 -5L-9 -2L-10 1Z',red?sun4:c3,.86);
        if(red)crest4(-8,-11,.98,red4,'#f5c38c',t);
        else line4('M-9 -10L-7 -7M-6 -11L-4 -8',sun4,.63)
      }
    } else if(h==='band'){
      const cap=c3==='#7a3a2a'?red4:c3;
      at4(-10,-5,1,.14*Math.sin(2.24*t));
      form4('M2 0Q-6 2 -12 7L-6 6L-13 13Q-6 12 3 2Z',cap,.94);
      shape('M-8 10Q-3 7 -.3 4L-4 9Z',shadeInk);c.restore();
      form4('M-12 -7Q0 -10 11 -7L11.2 -4L7 -4.5L4 -3L2.5 -4.5Q-5 -6 -11 -2Z',cap,1);
      shape('M-11 -6Q-3 -9 3 -7L-6 -5.9L-5 -6.9Z',litSteel);
      form4('M-12 -6L-10 -5L-10 -2L-13 -2Z',cap,.85);
      form4('M3 -8L5.8 -6.2L4 -3.6L1.67 -5.2Z',sun4,.67)
    } else if(h==='witch'){
      const swamp=c1==='#26341e';
      at4(-1,-9,1,Math.sin(1.87*t)*.044);
      form4(swamp?'M-11 3L-6 -6L-13 -4L-11 -10L-19 -12L-9 -17L-7 -24L1 -18L6 -20L5 -12L12 -7L9 -6L14 4Z':'M-12 3Q-10 -5 -4 -11Q-2 -16 -13 -19L-18 -16Q-13 -26 -4 -23L-4 -26Q5 -22 6 -12L10 -9L8 -6L13 4Z',c1,1.24);
      shape(swamp?'M-8 -21L-7 -15L-16 -13L-9 -11L-4 -12L-10 -6L-.56 -9L-7 0L-11 2L1 1L2 -13Z':'M-15 -19L-12 -21L-7 -22L-1 -18L-2 -11L-6 -6L-.01 -9L-6 2L-10 2L-7 -6L-4 -10L-3 -16L-10 -19Z',c2);
      line4(swamp?'M-5 -20L0 -14L-2 -10L6 -7':'M-9 -21Q3 -20 2 -9L6 -7','rgba(255,248,207,.39)',1.08);
      form4('M-9 -2Q.1 .65 10 -2L12 4L-12 4Z',c3,.91);
      spark4(2,-5,1.08,c3);c.restore();
      form4('M-22 -3Q-19 -9 -11 -9Q-2 -6 10 -9L19 -7L21 -4Q11 -2 4 -4L-5 -3Q-14 .4 -22 -3Z',c1,1.29);
      shape('M-21 -3Q-13 -5 -.8 -6L-6 -4L-10 -2Z',litCloth);
      line4('M-18 -3L-8 -4L4 -6L12 -5',c3,.94);
      if(swamp){
        for(const side of [-1,1]){
          at4(side*12,-5,side,0,1);
          form4('M-1 -1Q5 -4 8 -14Q12 -8 8 -6L10 -7L5 -.1L1 1Z','#c8cc7c',1);
          line4('M4 -1L7 -5',ivory4,.78);c.restore()
        }
        ell(-16,-2,2,1.9,c3,.79);line4('M-16 -1L-16 4',c3,.82);
        form4('M-16 1L-14 5L-16 7L-18 4Z',c3,.83)
      }else{spark4(-13,-3.9,.8,sun4);spark4(-17.4,-2,.45,ivory4)}
    } else if(h==='zhou'){
      const general=B.snake,chief=O.wp==='yue';
      crest4(-3,-15.44,general?1.56:1.18,'#cf3521','#ff9c52',t);
      form4('M-10 9L-16 7L-14 1L-15 -6Q-12 -14 -3 -13Q10 -14 13 -5L13 -2L7 -4L4 -3L-4 -4Q-7 1 -5 9Z',c1,1.29);
      shape('M-12 -6L-8 -11Q-5 -12 1 -11L-4 -9L-3 -7L-8 -8Z M-12 -3L-11 2L-13 5L-14 4Z',litSteel);
      form4('M-13 -2Q-4 -8 12 -4L13 -2L4 -3L-5 -2.5L-6 6L-13 6Z',c2,.94);
      line4('M-12 -1Q-1 -7 12 -3M-12 2L-7 3M-13 4L-7 5',c3,1.03);
      form4('M-5 -13L-1 -14L4 -9L7 -11L7 -6L4 -2L0 -6Z',general?sun4:c3,.97);
      form4('M4 -9L5.84 -6L4 -4L2 -6Z',ivory4,.72);
      if(general||chief){
        for(const a of [-1,1]){
          at4(a*9,-6,a,0,1);
          form4(general?'M-3 -1Q9 -4 9 -18Q14 -11 9 -5L11 -6L6 1L3 2Z':'M0 1L1 -3L7 -6L6 -4L11 -6L4 3Z','#d69c4a',1.03);
          line4(general?'M2 -1Q8 -6 9.5 -13':'M2 .4L6.4 -3',ivory4,.8);
          c.restore()
        }
      }
      if(!general&&c1!=='#3a3430'){
        form4('M-6 4L3 5L6 3L12 3L12 8L7 12L-1 10Z',c1,1.16);
        line4('M-.4 5L-.4 8M3 6L3 9M6 5L6 10M9 5L9 8',edge4,1.18)
      }
    }else if(h==='antler'){
      for(const a of [-1,1]){
        at4(a*5,-7,a,0,1);
        form4('M-1 1Q5 -7 3 -12L-1 -18L0 -19L4 -16L7 -22L9 -21L7 -15L8 -12L15 -17L16 -16L11 -10L7 -8L3 1Z','#d6a550',1.03);
        shape('M2 0Q6 -5 6 -12L5 -15L7 -20L6 -14L7 -11L14 -15L6 -8Z',ivory4);
        form4('M0 -1Q-6 -10 -4 -20L-1 -18L1 -10L3 -12L2 -2Z',a===-1?red4:c3,1.02);
        line4('M-3 -17L1 -3',ivory4,.83);c.restore()
      }
      form4('M-12 -7Q1 -12 11 -7L11 -4Q0 -7 -11 -3Z',c2,1.1);
      line4('M-9 -7Q3 -9 11 -6',sun4,.8);
      spark4(3.73,-6.57,1.1,c3);
      ell(-9,-4,2.16,2.12,sun4,.8);
      line4('M-9 -2L-10 8',edge4,1.42);line4('M-9 -2L-10 8',c2,.58);
      ell(-9.6,2,1.19,1.3,c3,.64);ell(-10,7,1.62,1.74,sun4,.77)
    }else if(h==='guan'){
      form4('M-9 -10L-7 -27L-2 -25L3 -27L5 -9Z',c2,1.24);
      form4('M-4 -10L-3.6 -24L.5 -25L2 -10Z',c3,.92);
      line4('M-15 -18L11 -18',edge4,2.92);line4('M-15 -18L11 -18',sun4,1.27);
      spark4(-1.1,-18,.94,c3);
      ell(11,-18,1.84,1.89,c3,.84);
      for(const a of [-1,1]){
        at4(a<0?-9:4,-16,a,.043*Math.sin(t*3),1);
        form4('M-1 0L2 -1L10 12L8 13L12 24L8 22L6 23L4 8Z',c2,.94);
        line4('M.1 1L6 11L8 17',c3,.77);c.restore()
      }
      form4('M-12 -9Q0 -13 11 -8L11 -5L4 -6L1 -4L-2 -6L-10 -5Z',sun4,.94)
    }
    c.restore();return true
  }
  function coat4(B,O,t,flut,mv){
    const k=B.style4, w=B.sw/11,h=B.torso/17, y=-B.leg-B.torso, c1=O.c1,c2=O.c2,c3=O.c3;
    if(O.body==='hanfu'||O.body==='robe'){
      const tall=O.hi>1,swirl=flut*.14+Math.sin(t*2.12)*.055+mv*.07;
      for(const side of [-1,1]){
        at4(side*4,-B.leg-1,side*B.hw/7,side*swirl,B.leg/15);
        form4('M-3 -3L2 -1Q4 6 10 10L6 10L6 12L.4 11L-3 8Z',c2,.98);
        shape('M-2 -.2L3 7L.1 6L5 10L1 9L-1 7Z',shadeInk);
        line4('M-.6 .5Q1 6 7 9L4 9L4 10L.5 9',c3,.86);c.restore()
      }
      at4(0,y,w,0,h);
      form4('M-10 2L-1 4L10 1L7 8L1 9L-7 6Z',c2,.92);
      line4('M-8 4L1 7L8 4',tall?sun4:c3,.89);
      form4('M-8 13L6 12L7 17L-6 18Z',c2,.77);
      line4('M-7 14L6 13M-6 16L5 15',tall?sun4:c3,.69);
      spark4(.4,6,.98,c3);
      form4('M-2.5 14L1 12L3.5 14.5L1 17Z',tall?sun4:c3,.82);c.restore();
      at4(0,-B.leg,B.hw/7,swirl*.67,B.leg/15);
      form4('M-2 1L2 .67L5 11L.57 14L-3 12Z',c1,.8);
      line4('M-1 2L-1.5 11L.31 12L3.28 10',c3,.8);
      if(tall)spark4(.66,7,.75,c3);
      c.restore()
    }else if(O.body==='lamellar'){
      at4(0,y,w,0,h);
      form4('M-9 2L-1 5L8 2L8 6L3 11L.1 14L-2 12L-8 10Z',c2,1.01);
      form4('M-8 3L0 7L8 3L6 7L.3 10L-7 7Z',c1,.82);
      line4('M-6 5L0 8L6 5',c3,.89);
      form4('M-3 7L0 6L3 7L2 11L-.7 12L-2 10Z',sun4,.7);
      shape('M-1 8L2 7L.3 11Z',c2);
      for(const side of [-1,1]){
        at4(side*6,13,side);
        form4('M-2 0L1 1L4 6L5 10L-2 8Z',c1,.88);
        line4('M0 4L2 5M0 6L4 8',c3,.86);c.restore()
      }
      form4('M-7 13L7 13L7 16L-7 16Z',c2,.9);line4('M-6 14L6 14',c3,.75);
      form4('M-2 14L0 11L3 14L1 17Z',sun4,.8);
      c.restore()
    }else{
      at4(0,y,w,0,h);
      if(O.wp){
        form4('M-11 2L-6 -1L.4 3L8 1L8 5L-2 7L-7 5L-12 6Z',k==='brute'?'#835036':c2,1.14);
        line4('M-10 2L-.4 5L6.8 3',k==='brute'?sun4:c3,1.14);
        if(k==='brute') {
          form4('M-11 5L-6 1L-1 4L0 9L-6 12L-12 8Z','#554040',1.05);
          line4('M-10 5L-6 3L-3 5L-5 8L-8 8L-7 6',sun4,1.01);
          ell(-6,6,1.1,1.14,'#dd723b',.6);
          line4('M-6 11L-4 15L-1 17L1 16L2 10L4 7','#34262a',2.23);
          for(let i=0;i<5;i++)ell(-6+2.2*i,10.5+Math.sin(i*.87)*4.07,1.1,1.35,'#aaa196',.82);
        }else{
          form4('M-10 4L-7 1L-2 4L-3 8L-11 10Z',c1,.98);
          line4('M-8 4L-4 5L-9 7',c3,.76);
          line4('M-4 6L6 14',edge4,2.77);line4('M-4 6L6 14',c3,1.23);
          form4('M-8 12L-4 14L-5 19L-10 17Z','#6a422b',.8);ell(-7.1,15,1,1,sun4,.63)
        }
      }else{
        form4('M-7 1L6 10L4 12L-8 4Z',c3,.85);
        form4('M8 1L-2 15L-6 14L5 1Z','#d5bb8b',.85);
        form4('M-10 6L-8 2L-4 6L-5 10L-9 11Z',c2,.88);line4('M-8 5L-6 7','#d9b578',.64)
      }
      form4('M-8 13L7 13L7 16L-7 16Z',c2,.91);line4('M-6 14L6 14',c3,.8);
      form4('M-2 13L2 12L3 15L-.8 17Z',sun4,.84);c.restore()
    }
  }
  function boot4(B,O,P,boot,pants,far){
    const lim=B.lim,f=.88,steel=O.body==='lamellar'||B.style4==='brute';
    limb([P[0],P[1],P[2],P[3],P[4],P[5]-2.65*lim],4.6*lim,far?sh(hex(pants),.74):pants);
    at4(P[4],P[5],lim);
    form4('M-3 -7L2 -6L2.7 -3.5L5.1 -2.5L5.68 -.42L4.19 .27L-2.86 .28Z',far?'#281a1d':boot,1.08);
    shape('M-2.1 -4L1.48 -4.5L2.5 -2.83L-2 -3Z M2.8 -2.4L4.5 -1.75L3.7 -1.25Z',litCloth);
    line4('M-2 -.74L5 -.84',O.c3,.55);
    if(steel){
      form4('M-3.2 -8L1 -8.5L3.48 -6L1.95 -3L-2.4 -4Z',O.c1,.78);
      line4('M-2 -6L2 -5',O.c3,.7)
    }
    c.restore()
  }
  function cuff4(B,O,A){
    const heavy=B.style4==='brute'||O.body==='lamellar',s=B.lim;
    at4(A[2],A[3],s,Math.atan2(A[5]-A[3],A[4]-A[2])-PI*.5);
    form4('M-3.2 .5L3.2 -.61L2.6 5.1L-2.34 5.4Z',heavy?'#514646':O.c2,.92);
    line4('M-2.5 1L2.55 .7M-2.23 4L2.13 3.67',O.c3,.76);
    if(heavy)form4('M-1.36 1L1.24 .58L1.11 3.33L0 4.73L-1.21 3Z','#998970',.63);
    c.restore();
    at4(A[0]-1.39,A[1]+1,s);
    if(heavy) {
      form4('M-5.56 2L-5.18 -2L-.13 -4.33L4.56 -2.16L5.22 2.79L2.38 5L-.94 3.44L-5 4Z',O.c1,1);
      shape('M-4.6 -.32L-.9 -3.4L2.78 -1.93L-1 -1.96Z',litSteel);
      line4('M-4 2L-.72 .96L3 3L4 2',O.c3,.87);
    }
    c.restore()
  }
  function fist4(H,s,col){
    at4(H[0],H[1],s);
    form4('M-2.8 -1.5L-1.5 -2.72L1.1 -2.81L3 -.61L2.5 1.7L.45 2.69L-2.31 1.92Z',col,1);
    shape('M-2.2 .1L.56 1L2.1 .27L2.1 1.6L.2 2.18L-1.8 1.61Z',shadeInk);
    line4('M-2.5 -1.3L-.37 -1.59L.31 -.35L-1.78 -.33',edge4,.57);c.restore()
  }
  function sigil4(k,O,t,g) {
    const a=O.c3;
    if(k==='dao'||k==='sword'){
      form4(k==='dao'?'M-2 -4L-2.4 -18L-.8 -25L4.24 -31L3.38 -23L3 -17L2 -4Z':'M-2 -4L-2 -25L0 -30L2 -25L2 -4Z',O.fx==='shadow'?'#b7afd4':'#e2e5e4',1.12);
      shape(k==='dao'?'M-1 -4L-1.7 -17L.1 -24L3 -29L.58 -21L1.46 -18L.7 -4Z':'M-1.63 -4L-1.69 -24L0 -29L-.04 -4Z','#7f8795');
      line4('M1.4 -5L1.93 -17',ivory4,.8);
      form4('M-5 -5L-1 -4.5L.3 -7L2 -4.8L6 -5L5 -2.6L0 -2L-4.68 -3Z',a,.83);
      ell(.1,-4.09,1.15,1.09,sun4,.6)
    }else if(k==='staff'){
      for(const side of [-1,1]){
        at4(0,-24,side,0,1);
        form4('M0 3L4 1L6 -4L5 -8L9 -5L7 -.4L7 1L2 4L2 6L-1 5Z',a,.92);
        line4('M3 2L6 .2L7 -4',ivory4,.68);c.restore()
      }
      spark4(0,-27.2,(O.hi?1.44:1.16)+g*.17,a);
      line4('M-.45 -17L-.54 -7',a,.84)
    }else if(k==='yue'||k==='hammer'){
      if(k==='yue'&&O.body==='tunic') {
        form4('M0 -28L-4 -30Q-14 -30 -10 -20L-7 -17Q-9 -24 -5 -24L.5 -21Z','#c0cdd3',1.14);
        shape('M-1 -27L-7 -28L-4 -27L-9 -26L-5 -25L-.22 -23Z','#676477')
      }
      form4('M-2.52 -27L1.97 -28L3 -22L0 -18L-3 -23Z',a,1.06);
      line4('M-1.4 -26L1 -25L1.8 -22',ivory4,.74);
      ell(0,-23,1.3,1.57,'#823127',.71);
      line4('M-.18 -16L.14 -7',sun4,.71)
    }else if(k==='bow'||k==='jiaogong'){
      for(const side of [1,-1]){
        at4(-.87,0,1,0,side);
        form4('M-.8 16L1.6 11L5 8L4.1 13L1.4 19L-.9 20Z',a,.96);
        line4('M-.27 18L3.38 12',sun4,.85);c.restore()
      }
      form4('M-1 -2.5L4 -2L6 1L-1 2.5Z','#876042',.75)
    } else if(k==='bell'||k==='fuchen'||k==='sunstaff') {
      if(k==='bell')spark4(0,-25,.89,a);
      if(k==='fuchen'){
        form4('M-1 -20Q-11 -23 -10 -9L-8 -12L-7 -5L-2 -17Z',ivory4,.97);
        line4('M-8 -12Q-8 -18 -3 -19','#c0a893',.8);
        form4('M-3 -21L2.4 -23L1.8 -17L-1 -16Z',sun4,.82);
      }
      form4('M-.3 -17L2.07 -16L1 -12L-1 -11L-2 -15Z',a,.81);
      line4('M.1 -16L.7 -14',ivory4,.74)
    }
  }
  // 小尺幅人形敌人复用不动的胸口和衣带。流苏、行走、出招、下摆仍逐帧绘制。
  const breast4=new Map();
  function npcTorso4(B,O,t,mv,ph,flut) {
    const sw=B.sw,hw=B.hw,wy=-B.leg-1,sy=-B.leg-B.torso,long=O.body==='robe'||O.body==='hanfu',
     drift=Math.sin(ph)*mv*1.72+Math.sin(t*2.1)*.36;
    if(long){
      const f=hw*1.73+flut*2.3;
      c.beginPath();c.moveTo(-hw,wy-1);c.quadraticCurveTo(-hw*1.22,wy*.45,-f+drift,-3.9-flut);
      c.quadraticCurveTo(-2,-1,f+drift,-3.72-flut);c.quadraticCurveTo(hw*1.14,wy*.47,hw,wy-1);fs(O.c1,1.2);
      c.beginPath();c.moveTo(-f+drift,-4.36-flut);c.quadraticCurveTo(0,-1.26,f+drift,-4.77-flut);fs(null,1.24,O.c3)
    }else{
      at4(0,wy,hw/8,drift*.045,B.leg/15);
      form4('M-7 -1L7 -.75L9 7L2 7L.3 3L-.8 8L-9 8Z',O.c1,1.05);
      shape('M-7 1L-1 3L-3 5.8L-7 7Z M.4 1L4.4 2L7 6L2.4 6Z',shadeInk);c.restore()
    }
    if(long||typeof document==='undefined'){
      at4(0,sy,sw/11,0,B.torso/17);
      form4('M-9 2Q-.3 -1 9 2L6 17L-7.5 17Z',O.c1,1.21);
      shape('M-8 2L-3 1L-5.4 13L-6.58 14Z',shadeInk);c.restore();
      coat4(B,O,t,flut,mv);return
    }
    let tile=breast4.get(B.key4);
    if(!tile){
      const out=c;tile=document.createElement('canvas');tile.width=112;tile.height=144;
      try{
        c=tile.getContext('2d');
        if(!c){c=out;torso(B,O,O.hi||0,-B.leg,sy,sw,hw,t,flut,mv,ph,B.leg);coat4(B,O,t,flut,mv);return}
        c.setTransform(2.5,0,0,2.5,56,132);
        at4(0,sy,sw/11,0,B.torso/17);
        form4('M-9 2Q-.3 -1 9 2L6 17L-7.5 17Z',O.c1,1.21);
        shape('M-8 2L-3 1L-5.4 13L-6.58 14Z',shadeInk);c.restore();
        coat4(B,O,0,0,0)
      }finally{c=out}
      if(breast4.size>=24)breast4.delete(breast4.keys().next().value);
      breast4.set(B.key4,tile)
    }
    c.drawImage(tile,-22.4,-52.8,44.8,57.6)
  }

  function draw(ctx, x, y, L, o) {
    const sample=trialKind(L);
    if(sample===1) return trialFox(ctx,x,y,L,o);
    if(sample===2) return trialDwarf(ctx,x,y,L,o);
    c = ctx; const B = brush ? body4(L) : L.B, O = L.O, G = L.G || null, WR = G ? FIG.wear : null, hi = G ? G.hi : (O.hi || 0), wpK = G ? G.wpK : O.wp, offK = G ? G.offK : O.off, t = o.t || 0, mv = o.mv || 0, ph = o.ph || 0, S = o.s || 1, dir = o.dir || 1, lim = B.lim;
    const act = o.act && o.act.k ? o.act.k : '', p = act ? cl(o.act.p, 0, 1) : 0;
    const leg = B.leg, hipY = -leg, shY = hipY - B.torso, sw = B.sw, hw = B.hw, hd = B.hd;
    const bob = Math.sin(t * 2.1 + (L.seed || 0)) * .45 * (1 - mv) + Math.abs(Math.sin(ph)) * -1.1 * mv;
    let lean = mv * .08, lunge = 0, th1 = .2 + Math.sin(ph) * .55 * mv, b1 = .35 + mv * .3, th2 = .05 - Math.sin(ph) * .55 * mv, b2 = .3 + mv * .3, wa = .5, flut = 0, cast = 0, draw_ = 0, trail = 0, rel = 0, orb = 0;
    const body = G ? G.body : O.body, longRobe = body === 'robe' || body === 'hanfu';
    if (STAFFY[wpK]) { th1 = .55 + Math.sin(ph) * .12 * mv; b1 = .9; wa = wpK === 'fuchen' ? .5 : .08 }
    if (wpK === 'bow' || wpK === 'jiaogong') { th1 = .1 + Math.sin(ph) * .5 * mv; b1 = .4; th2 = .62 - Math.sin(ph) * .15 * mv; b2 = .75 }
    if (offK === 'dagger') { th2 = .45 - Math.sin(ph) * .4 * mv; b2 = .7 } else if (offK) { th2 = .75; b2 = 1.1 }
    if (o.hit) lean -= .3 * o.hit;
    if (act === 'slash') {
      if (p < .32) { const k = ease(p / .32); th1 = lerp(th1, -2.5, k); b1 = lerp(b1, -.5, k); wa = lerp(wa, -1.5, k); lean = lerp(lean, -.1, k) }
      else if (p < .52) { const k = ease((p - .32) / .2); th1 = lerp(-2.5, 1.5, k); b1 = lerp(-.5, .3, k); wa = lerp(-1.5, 2.3, k); lean = lerp(-.1, .22, k); lunge = k * 4; trail = k }
      else { const k = ease((p - .52) / .48); th1 = lerp(1.5, th1, k); b1 = lerp(.3, b1, k); wa = lerp(2.3, wa, k); lean = lerp(.22, lean, k); lunge = (1 - k) * 4; trail = 1 - k * 2.2 }
    } else if (act === 'shoot') {
      const up = ease(cl(p / .18, 0, 1)), dn = ease(cl((p - .72) / .28, 0, 1)), k = up * (1 - dn); th2 = lerp(th2, 1.52, k); b2 = lerp(b2, .04, k); draw_ = p < .5 ? ease(cl((p - .14) / .36, 0, 1)) : 0; rel = p >= .5 ? cl((p - .5) / .22, 0, 1) : 0;
      th1 = lerp(th1, 1.45, k); b1 = lerp(b1, .1 + (p < .5 ? draw_ * 1.9 : (1 - rel) * .2 + .9 * (1 - dn)), k); lean = lerp(lean, -.06, k);
    } else if (act === 'cast') {
      const up = ease(cl(p / .22, 0, 1)), dn = ease(cl((p - .8) / .2, 0, 1)), k = up * (1 - dn); cast = k; orb = p < .62 ? ease(cl(p / .6, 0, 1)) : 0; rel = p >= .62 ? cl((p - .62) / .2, 0, 1) : 0; flut = k;
      th1 = lerp(th1, 2.2 + Math.sin(t * 9) * .04, k); b1 = lerp(b1, .5, k); wa = lerp(wa, -.25, k); th2 = lerp(th2, p < .62 ? 1.25 : 1.7, k); b2 = lerp(b2, .25, k); lean = lerp(lean, p >= .62 && p < .8 ? .12 : -.05, k); lunge = p >= .62 ? (1 - dn) * 1.5 : 0;
    }
    const pose4=brush ? stance4(B,wpK,offK,t,mv,ph,act,p,cast,rel,draw_,o.hit||0) : null;
    if(pose4){ lean=pose4.lean; lunge=pose4.dx; wa=pose4.wa }
    if(o.riding){lunge*=.3;lean+=.046+mv*.09}
    c.save(); c.translate(x, y); c.scale(dir * S, S);
    /* 脚下：影子、施法的阵 */
    if (!o.noShadow) { c.fillStyle = 'rgba(0,0,0,.42)'; c.beginPath(); c.ellipse(0, 1, sw * 1.5, sw * .42, 0, 0, TAU); c.fill() }
    if (cast > .02) castRing(G && G.fx || O.fx, cast, t, sw, o.riding);
    c.translate(lunge, bob); if(brush)c.translate(0,hipY); c.rotate(lean); if(brush)c.translate(0,-hipY);
    const hip1 = [hw * .5, hipY], hip2 = [-hw * .52, hipY], a1 = Math.sin(ph) * .62 * mv + .13 * (1 - mv), a2 = -Math.sin(ph) * .62 * mv - .15 * (1 - mv);
    const legPts = (h, a) => {
      if(o.riding)return [0,hipY,leg*.57,hipY+leg*.15,leg*.21,hipY+leg*.69];
      if(brush)return foot4(h,h===hip1?1:-1,B,pose4,bob); const kx = h[0] + Math.sin(a) * leg * .5 + (a < 0 ? 0 : 1.2 * mv), ky = h[1] + Math.cos(a) * leg * .5, lift = a < -.1 ? -a * 3.2 * mv : 0; return [h[0], h[1], kx, ky, h[0] + Math.sin(a) * leg * .96, -bob - lift] };
    const SH1 = brush?pose4.a1.slice(0,2):[sw * .5, shY + 2.4], SH2 = brush?pose4.a2.slice(0,2):[-sw * .6, shY + 2.6], A1 = brush?pose4.a1:arm(SH1, th1, b1, B.arm), A2 = brush?pose4.a2:arm(SH2, th2, b2, B.arm), H1 = [A1[4], A1[5]], H2 = [A2[4], A2[5]];
    const hx = (brush?.56:1.6) + (act === 'cast' ? cast * .6 : 0), hy = shY - hd * (brush?.84:.76), skin = B.skin, skinD = sh(B.skin, .82), c1 = O.c1, c2 = O.c2, c3 = O.c3;
    const sleeve = body === 'hanfu' ? c1 : body === 'robe' ? c1 : body === 'plate' ? c1 : body === 'lamellar' ? c2 : body === 'tunic' ? c1 : c1, hand = body === 'plate' ? sh(c1.length === 7 ? c1 : '#8d98a6', .8) : skin;

    /* 1 身后：披风、尾巴、长发、背着的东西 */
    if (brush && B.tail) tail4(B,t,mv,ph,cast,hi); else if (B.tail) { for (let i = hi; i >= 0; i--) { const w = Math.sin(t * 2 + i * 1.3) * 1.8, bx = -hw * .6, by = hipY + 2, tx = bx - 17 - i * 4 + w, ty = by - 9 - i * 9; c.beginPath(); c.moveTo(bx, by - 3); c.bezierCurveTo(bx - 7, by - 9 - i * 3, tx + 5, ty - 6, tx, ty - 5); c.bezierCurveTo(tx - 6, ty + 2, tx - 3, by + 6, bx, by + 2.5); c.closePath(); fs(i % 2 ? sh(hex(B.hair), .92) : B.hair, 1.2); c.beginPath(); c.moveTo(tx + 3.4, ty - 4.6); c.quadraticCurveTo(tx + .4, ty - 6.5, tx - 2.4, ty - 2.2); c.quadraticCurveTo(tx + .5, ty - 2.6, tx + 3.4, ty - 4.6); c.closePath(); c.fillStyle = '#d8604a'; c.fill() } }
    /* 按一身具体装备画（L.G）：各段交给 FIG.wear（29b_wear.js）；没有 L.G 就是原来按档次的画法 */
    const K = G ? { B, O, G, t, mv, ph, riding:!!o.riding, lim, leg, hipY, shY, sw, hw, hd, flut, cast, bob, act, p } : null; if (G) { WR.ctx(c, !!(o.battle && typeof FX !== 'undefined' && FX.low), !!(brush && o.battle && S<=2.5)); WR.back(K) } else {
    if (O.cape) { const w = Math.sin(t * 2.4) * 1.6 + mv * 3 + flut * 2.5; c.beginPath(); c.moveTo(-sw * .78, shY + 1); c.lineTo(sw * .3, shY + 1); c.lineTo(hw * .2, hipY + 2); c.quadraticCurveTo(-hw - 3 - w, -leg * .45, -hw - 6 - w * 1.6, -3 - flut * 3); c.quadraticCurveTo(-sw - 5 - w * .6, hipY, -sw * .78, shY + 1); c.closePath(); fs(O.cape, 1.3); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-sw * .5, shY + 6); c.quadraticCurveTo(-hw - 2 - w, -leg * .6, -hw - 4 - w * 1.4, -5); c.stroke(); if (hi) { c.strokeStyle = c3; c.lineWidth = 1.1; c.beginPath(); c.moveTo(hw * .2, hipY + 2); c.quadraticCurveTo(-hw - 3 - w, -leg * .45, -hw - 6 - w * 1.6, -3 - flut * 3); c.stroke() } }
    if (hi > 1 && body === 'hanfu') { const w = Math.sin(t * 1.8) * 2; c.beginPath(); c.moveTo(-sw * .6, shY + 3); c.bezierCurveTo(-sw - 12 - w, shY - 10 - flut * 5, -sw - 16 + w, shY + 14, -sw - 7 - w, hipY + 12); c.strokeStyle = INK; c.lineWidth = 4.4; c.stroke(); c.strokeStyle = c2; c.lineWidth = 2.6; c.stroke(); c.strokeStyle = c3; c.lineWidth = .8; c.stroke() }
    }
    hairBack(B, G ? G.hairO : O, hx, hy, hd, t, flut, mv);
    if (G) WR.quiver(K); else if (O.wp === 'bow' || O.wp === 'jiaogong') { c.save(); c.translate(-sw * .7, shY + 6); c.rotate(-.35); poly([-2.4, -9, 2.4, -9, 1.8, 7, -1.8, 7], hi ? c3 : '#5a3a26', 1.1); for (const dx of [-1.5, 0, 1.5]) { limb([dx, -9, dx * 1.4, -13], .8, '#d8ccb0'); poly([dx * 1.4 - 1.3, -13, dx * 1.4, -16.5, dx * 1.4 + 1.3, -13], dx ? '#b8321f' : '#f4ecd8', .6) } c.restore() }
    /* 2 远侧的手臂（拿盾、拿弓、掐诀） */
    if (G) { WR.arm(K, A2, 1); WR.hand(K, A2, 1) } else {
    limb(A2, 4.3 * lim, sleeve === c1 ? sh(hex(c1), .78) : sh(hex(sleeve), .85));
    if (longRobe) sleeveCuff(A2, lim, body, sh(hex(c1), .78), c3, flut, t);
    ell(H2[0], H2[1], 2.5 * lim, 2.5 * lim, hand === skin ? skinD : hand, 1.1);
    }
    /* 3 腿 */
    const pants = body === 'plate' ? c2 : body === 'lamellar' ? '#2a2420' : body === 'leather' ? c2 : body === 'duanda' ? c2 : body === 'tunic' ? c2 : sh(hex(c1), .6), boot = body === 'plate' ? c1 : body === 'lamellar' ? '#1c1814' : '#3a2a1e';
    for (const [h, a, far] of [[hip2, a2, 1], [hip1, a1, 0]]) { if(o.riding&&far)continue; const P = legPts(h, a); if (G) { WR.leg(K, P, far); continue } if(brush){boot4(B,O,P,boot,pants,far);continue} limb(P, 4.5 * lim, far ? sh(hex(pants), .8) : pants); const fx = P[4], fy = P[5]; c.beginPath(); c.moveTo(fx - 2.6 * lim, fy - 3.4); c.lineTo(fx + 2.6 * lim, fy - 3.6); c.quadraticCurveTo(fx + 6.2 * lim, fy - 2.6, fx + 6 * lim, fy); c.lineTo(fx - 2.8 * lim, fy); c.closePath(); fs(far ? sh(hex(boot), .8) : boot, 1.2); if (body === 'plate' || body === 'lamellar') limb([P[2], P[3] + 1, lerp(P[2], P[4], .75), lerp(P[3], P[5], .75) - 2], 4.9 * lim, far ? sh(hex(boot), .8) : boot) }
    /* 4 躯干和下摆 */
    if (G) WR.torso(K); else if(brush && o.battle && S<=2.5) npcTorso4(B,O,t,mv,ph,flut); else { torso(B, O, hi, hipY, shY, sw, hw, t, flut, mv, ph, leg); if(brush)coat4(B,O,t,flut,mv) }
    /* 衣袖压在前襟，施法时仍能看到另一只手抬起来。 */
    if(brush && cast>.03 && STAFFY[wpK]){
      if(G) {WR.arm(K,A2,1); WR.hand(K,A2,1)}
      else {limb(A2,4.3*lim,c1);if(longRobe)sleeveCuff(A2,lim,body,c1,c3,flut,t);fist4(H2,lim*.91,skin)}
    }
    /* 5 头 */
    if(brush){c.save(); c.translate(hx,hy); c.rotate(.023*Math.sin(t*2.2)+.028*pose4.step-.06*pose4.up+.066*pose4.down-.04*cast); c.translate(-hx,-hy)}
    head(B, O, hi, hx, hy, hd, t, G, o.battle && S <= 3.25, o.portrait, act ? ease(cl(p * 4, 0, 1)) * ease(cl((1 - p) * 3, 0, 1)) : 0);
    if(brush)c.restore();
    /* 6 近侧的手臂和兵器 */
    if (G) WR.front(K, A1, A2, SH1, wa, act === 'shoot' ? cl(p / .18, 0, 1) * (1 - cl((p - .72) / .28, 0, 1)) : 0, draw_, act === 'cast' ? cast : act === 'slash' ? cl(trail, 0, 1) : 0); else {
    if (O.off === 'dagger') { c.save(); c.translate(H2[0], H2[1]); c.rotate(brush?-.91:.9); weapon('dagger', O, hi, t, 0); c.restore(); ell(H2[0], H2[1], 2.4 * lim, 2.4 * lim, hand, 1.1) } else if (O.off) { c.save(); c.translate(H2[0] + 3.5, H2[1] - 1); shield(O.off, O, hi); c.restore() }
    if (O.wp === 'bow' || O.wp === 'jiaogong') { c.save(); c.translate(H2[0], H2[1]); c.rotate(lerp(.32, 0, act === 'shoot' ? cl(p / .18, 0, 1) * (1 - cl((p - .72) / .28, 0, 1)) : 0)); weapon(O.wp, O, hi, t, draw_); c.restore() }
    if (O.wp === 'bow' || O.wp === 'jiaogong') ell(H2[0], H2[1], 2.4 * lim, 2.4 * lim, hand, 1.1);
    limb(A1, 4.6 * lim, sleeve);
    if (brush) { if(!o.battle||S>2.5)cuffPlane(A1,lim); cuff4(B,O,A1) }
    if (!brush && (body === 'plate' || body === 'lamellar')) { const px = SH1[0] - 2.2, py = SH1[1] + 1.6, rx = (hi ? 5.4 : 4.6) * lim, ry = (hi ? 4 : 3.4) * lim; if (hi > 1 && body === 'plate') poly([px - 3, py - 2, px - 9, py - 8, px + 1, py - 3.4], c1, 1.1); ell(px, py, rx, ry, c1, 1.2);
      if(brush) {
        c.save(); c.clip(); c.translate(px,py); c.scale(rx,ry);
        shape('M-1 -.66Q-.51 .55 .47 .46L.97 .04Q.92 1.41 -.96 1.08Z',shadeInk);
        shape('M-.6 -.32Q-.4 -.64 .21 -.58L-.068 -.47L-.015 -.32L-.312 -.3Z',litSteel);
        c.restore()
      } c.beginPath(); c.ellipse(px, py, rx - 1.1, ry - 1.1, 0, PI, TAU); c.strokeStyle = c3; c.lineWidth = 1; c.stroke(); if (hi > 1 && body === 'lamellar') { ell(px - 1.8, py - .6, .9, .8, '#fff', .5); ell(px + 1.6, py - .6, .9, .8, '#fff', .5); poly([px - 2.4, py + 1.4, px - .2, py + 3.2, px + 2, py + 1.4], '#f4ecd8', .6) } }
    if (longRobe) sleeveCuff(A1, lim, body, c1, c3, flut, t);
    c.save(); c.translate(H1[0], H1[1]); c.rotate(wa + (act === 'slash' ? 0 : 0));
    if (O.wp && O.wp !== 'bow' && O.wp !== 'jiaogong') weapon(O.wp, O, hi, t, act === 'cast' ? cast : act === 'slash' ? cl(trail, 0, 1) : 0);
    c.restore();
    if(brush)fist4(H1,lim,hand);else ell(H1[0], H1[1], 2.7 * lim, 2.7 * lim, hand, 1.1);
    }
    /* 7 动作的光：刀光、箭、法术 */
    const fhi = G ? G.wpHi : hi, fxK = G && G.fx || O.fx;
    if (act === 'slash' && trail > .02) slashFx(fxK, SH1, B.arm, cl(trail, 0, 1), p, fhi);
    if (act === 'shoot' && rel > 0 && rel < 1) { const ax = H2[0] + 8 + rel * 70, ay = H2[1]; c.save(); c.globalAlpha = 1 - rel * .6; c.strokeStyle = fhi ? 'rgba(255,220,140,.9)' : 'rgba(240,236,220,.85)'; c.lineWidth = fhi ? 2.2 : 1.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(ax - 26, ay); c.lineTo(ax, ay); c.stroke(); poly([ax, ay - 2, ax + 5, ay, ax, ay + 2], '#f4f0e0', .6); if (fhi) glow(ax, ay, 9, 'rgba(255,200,110,.9)', .8); c.restore() }
    if (act === 'cast') castFx(fxK, H2, orb, rel, t, fhi);
    c.restore();
  }
  const hex = v => v && v[0] === '#' && v.length === 7 ? v : '#808080';

  function sleeveCuff(A, lim, body, col, trim, flut, t) { const ex = A[2], ey = A[3], hx = A[4], hy = A[5], dx = hx - ex, dy = hy - ey, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, w = body === 'hanfu' ? 6.6 : 4.2, sag = body === 'hanfu' ? 7 + Math.sin(t * 2.6) * 1 - flut * 3 : 2.5; c.beginPath(); c.moveTo(ex + nx * 2.6 * lim, ey + ny * 2.6 * lim); c.lineTo(hx + nx * w * .5, hy + ny * w * .5); c.quadraticCurveTo(hx + 1, hy + sag * .7, hx - nx * 2 - 1.5, hy + sag); c.quadraticCurveTo(ex - nx * 4, ey + sag * .5, ex - nx * 2.6 * lim, ey - ny * 2.6 * lim); c.closePath(); fs(col, 1.2); c.beginPath(); c.moveTo(hx + nx * w * .5, hy + ny * w * .5); c.quadraticCurveTo(hx + 1, hy + sag * .7, hx - nx * 2 - 1.5, hy + sag); c.strokeStyle = trim; c.lineWidth = 1.3; c.stroke() }

  function torso(B, O, hi, hipY, shY, sw, hw, t, flut, mv, ph, leg) {
    const body = O.body, c1 = O.c1, c2 = O.c2, c3 = O.c3, xs = [-sw * .82, sw * .66], wy = hipY - 1;
    const shape = () => { c.beginPath(); c.moveTo(xs[0], shY + 1.5); c.quadraticCurveTo(-sw * .2, shY - 1.2, xs[1], shY + 1.2); c.quadraticCurveTo(sw * .82, (shY + wy) / 2, hw * .82, wy); c.lineTo(-hw * .86, wy); c.quadraticCurveTo(-sw * .96, (shY + wy) / 2, xs[0], shY + 1.5); c.closePath() };
    if (body === 'robe' || body === 'hanfu') {
      const sway = Math.sin(ph) * 2.4 * mv + Math.sin(t * 2) * .6, hemY = -2.2 + flut * -1.5, fl = flut * 3;
      c.beginPath(); c.moveTo(-hw * .9, wy - 2); c.lineTo(hw * .86, wy - 2); c.quadraticCurveTo(hw * 1.5 + fl, -leg * .5, hw * 1.7 + sway + fl, hemY); c.quadraticCurveTo(0, hemY + 2.4, -hw * 1.8 + sway - fl, hemY - .4); c.quadraticCurveTo(-hw * 1.5 - fl, -leg * .5, -hw * .9, wy - 2); c.closePath(); fs(body === 'hanfu' ? c1 : c1, 1.3);
      if (brush) {
        c.save(); c.clip();
        poly([-hw*.8,wy,-hw*1.91+sway-fl,hemY,-hw*.89+sway,hemY-.82,-hw*.4,wy+1],shadeInk,0);
        poly([hw*.27,wy+.74,hw*1.03+sway+fl,hemY-1.94,hw*.49+sway,hemY-1.1],litCloth,0);
        poly([hw*.41,wy+.57,hw*.28+sway,hemY-2.34,-hw*.21+sway,hemY-.94],shadeInk,0);
        c.restore()
      }
      c.strokeStyle = 'rgba(0,0,0,.22)'; c.lineWidth = 1; for (const k of [-.5, .1, .7]) { c.beginPath(); c.moveTo(hw * k * .8, wy + 1); c.quadraticCurveTo(hw * k * 1.2 + sway * .4, -leg * .5, hw * k * 1.5 + sway, hemY - 1); c.stroke() }
      c.beginPath(); c.moveTo(hw * 1.7 + sway + fl, hemY); c.quadraticCurveTo(0, hemY + 2.4, -hw * 1.8 + sway - fl, hemY - .4); c.strokeStyle = body === 'hanfu' ? c2 : c3; c.lineWidth = body === 'hanfu' ? 2.6 : 1.4; c.stroke();
      if (hi > 1 && body === 'robe') for (let i = 0; i < 5; i++) { const sx = -hw + i * hw * .55 + Math.sin(i * 2.1) * 1.5, sy = -leg * (.25 + (i % 3) * .2); poly([sx, sy - 1.6, sx + .5, sy - .5, sx + 1.6, sy, sx + .5, sy + .5, sx, sy + 1.6, sx - .5, sy + .5, sx - 1.6, sy, sx - .5, sy - .5], '#f0d070', 0) }
      if (hi > 1 && body === 'hanfu') { c.strokeStyle = c3; c.lineWidth = .9; for (const [ox, oy] of [[-hw * .6, -leg * .5], [hw * .5, -leg * .32]]) { c.beginPath(); c.arc(ox, oy, 2, 0, PI * 1.5); c.stroke(); c.beginPath(); c.moveTo(ox + 2, oy); c.quadraticCurveTo(ox + 4.5, oy + 1.5, ox + 6, oy - .5); c.stroke() } }
    }
    shape(); fs(body === 'plate' ? c1 : body === 'lamellar' ? c1 : body === 'leather' ? c1 : body === 'duanda' ? c1 : c1, 1.3);
    c.save(); shape(); c.clip();
    c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(-sw * 1.2, shY - 2, sw * .75, 60);      // 背光的那一侧压暗
    if (brush) {
      poly([-sw,shY+1,sw,shY+2.72,sw*.18,shY+7,-sw,shY+4],shadeInk,0);
      poly([sw*.55,wy-.23,sw*.75,shY+6,sw*.06,shY+7.6,sw*.49,shY+7.3],litCloth,0);
      if(body==='lamellar') for(let y=shY+6;y<wy-2;y+=3.4) for(let i=-1;i<2;i++) {
        const u=sw*.46*i;poly([u,y-1.15,u+.82,y-1.41,u+.79,y+.86,u+.13,y+1.98],litSteel,0)
      }
    }
    if (body === 'plate') { c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.ellipse(sw * .12, shY + 5.5, sw * .34, 3, -.2, 0, TAU); c.fill(); c.strokeStyle = c3; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-sw, wy - 4.5); c.lineTo(sw, wy - 4.5); c.stroke(); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = .9; c.beginPath(); c.moveTo(sw * .02, shY + 2); c.lineTo(sw * .06, wy - 5); c.stroke(); if (hi > 1) { poly([sw * .05, shY + 5, sw * .05 + 2.4, shY + 8, sw * .05, shY + 11, sw * .05 - 2.4, shY + 8], '#7fd0ff', .7); glow(sw * .05, shY + 8, 6, 'rgba(120,200,255,.8)', .7) } }
    else if (body === 'lamellar') { c.strokeStyle = 'rgba(0,0,0,.42)'; c.lineWidth = .8; for (let yy = shY + 5; yy < wy; yy += 3.4) { c.beginPath(); c.moveTo(-sw, yy); c.lineTo(sw, yy); c.stroke(); for (let xx = -sw + (((yy - shY) / 3.4 | 0) % 2 ? 1.6 : 0); xx < sw; xx += 3.2) { c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx, yy + 3.4); c.stroke() } } c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(sw * .05, shY, sw * .3, 60); c.fillStyle = c2; c.fillRect(-sw, shY - 1, sw * 2, 4.4); c.strokeStyle = c3; c.lineWidth = 1; c.beginPath(); c.moveTo(-sw, shY + 3.6); c.lineTo(sw, shY + 3.6); c.stroke() }
    else if (body === 'hanfu' || body === 'duanda' || body === 'tunic') { /* 交领右衽：领口一个“y” */ const cc = body === 'hanfu' ? c2 : body === 'duanda' ? c3 : c3; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(-sw * .5, shY); c.lineTo(sw * .3, wy - 5); c.moveTo(sw * .58, shY); c.lineTo(sw * .02, shY + 6.5); c.stroke(); c.strokeStyle = cc; c.lineWidth = 2.4; c.stroke(); c.fillStyle = '#f4ecd8'; c.beginPath(); c.moveTo(sw * .02, shY - 1); c.lineTo(sw * .4, shY - 1); c.lineTo(sw * .1, shY + 4); c.closePath(); c.fill() }
    else if (body === 'robe') { c.strokeStyle = c3; c.lineWidth = 1.3; c.beginPath(); c.moveTo(sw * .1, shY + 1); c.lineTo(sw * .14, wy); c.stroke(); c.fillStyle = sh(hex(c1), .7); c.beginPath(); c.moveTo(-sw, shY - 1); c.lineTo(sw, shY - 1); c.lineTo(sw * .6, shY + 5); c.quadraticCurveTo(0, shY + 7.5, -sw * .7, shY + 5); c.closePath(); c.fill(); c.strokeStyle = c3; c.lineWidth = 1; c.stroke() }
    else if (body === 'leather') { c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 1; c.beginPath(); c.moveTo(sw * .1, shY + 2); c.lineTo(sw * .12, wy); c.stroke(); for (let yy = shY + 6; yy < wy - 3; yy += 3.6) { c.beginPath(); c.moveTo(sw * .1 - 2, yy); c.lineTo(sw * .1 + 2.2, yy + 1.4); c.stroke() } c.strokeStyle = O.c3; c.lineWidth = 2; c.beginPath(); c.moveTo(-sw * .9, shY + 2); c.lineTo(sw * .7, wy - 4); c.stroke() }
    c.restore(); shape(); fs(null, 1.3);
    /* 腰带、裙甲 */
    const bw = hw * .9; c.beginPath(); c.moveTo(-bw, wy - 2.4); c.lineTo(bw * .96, wy - 2.4); c.lineTo(bw, wy + 1); c.lineTo(-bw - .4, wy + 1); c.closePath(); fs(body === 'hanfu' ? c3 : body === 'lamellar' ? '#b8321f' : body === 'plate' ? c2 : '#3a2a1e', 1.1); if (body !== 'hanfu' && body !== 'lamellar') ell(hw * .2, wy - .7, 1.8, 1.8, c3, .9);
    if (body === 'hanfu') { limb([hw * .25, wy + 1, hw * .3 + Math.sin(t * 2.3) * .8, wy + 7], 1, '#b8321f'); ell(hw * .3 + Math.sin(t * 2.3) * .8, wy + 8.6, 1.9, 1.9, hi ? '#8fe0c0' : '#bfe0d0', .8) }
    if (body === 'lamellar') { limb([hw * .1, wy + 1, hw * .1 - 1 + Math.sin(t * 2.3), wy + 8], 2.4, '#b8321f') }
    if (body === 'plate' || body === 'lamellar' || body === 'leather' || body === 'duanda' || body === 'tunic') { const n = body === 'plate' ? 3 : body === 'lamellar' ? 4 : 2, sk = body === 'plate' ? c1 : body === 'lamellar' ? c1 : body === 'tunic' ? c1 : body === 'duanda' ? (hi > 1 ? '#c88a2a' : c1) : c1, len = (body === 'plate' ? .42 : body === 'lamellar' ? .56 : .5) * leg; for (let i = 0; i < n; i++) { const x0 = lerp(-hw * .95, hw * .95, i / n), x1 = lerp(-hw * .95, hw * .95, (i + 1) / n), sw_ = Math.sin(ph + i) * mv * 1.2; c.beginPath(); c.moveTo(x0, wy + .6); c.lineTo(x1, wy + .6); c.lineTo(x1 + (i - n / 2 + .5) * .9 + sw_, wy + len); c.lineTo(x0 + (i - n / 2 + .5) * .9 + sw_, wy + len + (body === 'plate' ? 1.5 : 0)); c.closePath(); fs(i % 2 && body !== 'tunic' ? sh(hex(sk), .86) : sk, 1.1);
        if (brush) {
          c.save(); c.clip(); const x=x0+(i-n/2+.5)*.9+sw_;
          poly([x0-.4,wy,x1,wy,x1,wy+2.48,x+.77,wy+len+.51,x-1,wy+len+.42],shadeInk,0);
          poly([x1-.81,wy+1.64,x+x1-x0-.78,wy+len-1.02,x+.9,wy+len-1.1],litCloth,0);
          c.restore()
        } if (body === 'lamellar' || body === 'plate') { c.strokeStyle = c3; c.lineWidth = .9; c.beginPath(); c.moveTo(x0 + (i - n / 2 + .5) * .9 + sw_, wy + len); c.lineTo(x1 + (i - n / 2 + .5) * .9 + sw_, wy + len); c.stroke() } if (body === 'duanda' && hi > 1) { c.strokeStyle = 'rgba(20,14,10,.75)'; c.lineWidth = 1; for (let k = 1; k < 4; k++) { c.beginPath(); c.moveTo(lerp(x0, x1, .2), wy + len * k / 4); c.lineTo(lerp(x0, x1, .8), wy + len * k / 4 - 1); c.stroke() } } } }
    if (body === 'leather' && hi) { /* 毛皮披肩 */ c.beginPath(); for (let i = 0; i <= 8; i++) { const xx = lerp(-sw * .95, sw * .8, i / 8), yy = shY + 2.5 + (i % 2 ? 3.2 : .6) + Math.sin(i) * .5; i ? c.lineTo(xx, yy) : c.moveTo(xx, yy) } c.lineTo(sw * .8, shY - 1.5); c.lineTo(-sw * .95, shY - 1.5); c.closePath(); fs('#cdbb9a', 1.1) }
    if (body === 'duanda') { /* 兽皮斜披 */ c.beginPath(); c.moveTo(-sw * .86, shY + 1); c.lineTo(-sw * .1, shY - .5); c.lineTo(-sw * .5, shY + 9); c.lineTo(-sw * .95, shY + 8); c.closePath(); fs(hi > 1 ? '#d8a040' : '#8a6a44', 1.1); if (hi > 1) { c.strokeStyle = 'rgba(20,14,10,.8)'; c.lineWidth = 1; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(-sw * .82, shY + 2.5 + k * 2.2); c.lineTo(-sw * .4, shY + 2 + k * 2.2); c.stroke() } } }
  }

  function hairBack(B, O, hx, hy, r, t, flut, mv) {
    if(brush)return back4(B,O,hx,hy,r,t,flut,mv);
    const col = B.hair, st = O.helm === 'band' && B.style !== 'long' && B.style !== 'wild' ? 'pony' : B.style, w = Math.sin(t * 2.2) * 1.4 + mv * 2.5 + flut * 3;
    if (st === 'long') { c.beginPath(); c.moveTo(hx - r * .9, hy - r * .2); c.quadraticCurveTo(hx - r * 1.5 - w * .5, hy + r * .9, hx - r * 1.1 - w, hy + r * 2.5 - flut * 4); c.quadraticCurveTo(hx - r * .5, hy + r * 2.1, hx - r * .1, hy + r * 1.1); c.lineTo(hx + r * .2, hy - r * .2); c.closePath(); fs(sh(hex(col), .88), 1.2)
      if (brush) {
        c.save(); c.clip(); c.translate(hx,hy); c.scale(r,r);
        const dx = -1.1 - w / r, dy = 2.5 - flut * 4 / r;
        c.beginPath(); c.moveTo(-.91,.11); c.quadraticCurveTo(-1.22 - w*.5/r,1.28,dx,dy); c.quadraticCurveTo(-.36,2.3,.04,.8); c.closePath(); fs('rgba(70,42,40,.22)',0);
        c.beginPath(); c.moveTo(-.98,.48); c.quadraticCurveTo(-1.21-w*.4/r,1.1,dx,dy); c.quadraticCurveTo(-.965-w*.45/r,1.18,-.98,.48); fs('rgba(255,254,231,.74)',0); c.restore();
      }
    }
    else if (st === 'wild') { c.beginPath(); c.moveTo(hx - r * .9, hy - r * .4); for (let i = 0; i < 5; i++) { const a = PI * .62 + i * .22, rr = r * (1.5 + (i % 2) * .34) + w * .3; c.lineTo(hx + Math.cos(a) * rr - w * .3, hy + Math.sin(a) * rr * 1.05 + r * .5); c.lineTo(hx + Math.cos(a + .11) * r * 1.1, hy + Math.sin(a + .11) * r * 1.1 + r * .5) } c.lineTo(hx, hy + r * .6); c.closePath(); fs(sh(hex(col), .9), 1.2) }
    else if (st === 'pony' || st === 'knot') { if (st === 'pony' || O.helm === 'band') { c.beginPath(); c.moveTo(hx - r * .85, hy - r * .5); c.quadraticCurveTo(hx - r * 1.9 - w, hy - r * .1, hx - r * 1.5 - w * 1.3, hy + r * 1.5 - flut * 3); c.quadraticCurveTo(hx - r * 1.2 - w * .5, hy + r * .5, hx - r * .7, hy + r * .1); c.closePath(); fs(col, 1.2) } }
    else if (st === 'braid') { for (const dx of [-.75]) { let px = hx + r * dx, py = hy + r * .3; for (let i = 0; i < 4; i++) { ell(px - i * .5 - w * .15 * i, py + i * 3.6, 2.5 - i * .25, 2.2, i === 3 ? '#c8a04a' : col, 1) } } }
  }

  /* 副本的面部细化。以头半径为单位，纸样只解析一次。保持原来的头部轮廓、眼位、眨眼时钟及前后遮挡。 */
  const brush = typeof KH_DETAIL === 'undefined' || KH_DETAIL;
  const paper = new Map();
  function shape(d, fill, stroke, w) {
    let a = paper.get(d); if (!a) { a = new Path2D(d); paper.set(d, a) }
    if (fill) { c.fillStyle = fill; c.fill(a) }
    if (stroke) { c.lineCap = c.lineJoin = 'round'; c.strokeStyle = stroke; c.lineWidth = w; c.stroke(a) }
  }
  /* 小尺寸实战复用眉眼、脸和额发。耳蛇、发髻、头饰仍按原时钟独立画，高分辨率立绘直接画矢量。
     限存 48 张 168×212，约 6.6 MiB 的 RGBA 像素。缓存只保存画布，不持有角色或装备对象。 */
  const heads = new Map(), faceLevels = [0,.5,1];
  function inkHead(B, O, G, helm, hx, hy, r, blink, focus) {
    const mask = O.mask ? (G ? G.maskCol : O.c2) : '', mood = blink ? 0 : Math.round(focus*2);
    const key = B.key4+'|'+helm+'|'+mask+'|'+(blink?'b':mood);
    let tile = heads.get(key);
    if (!tile) {
      const out = c;
      tile = document.createElement('canvas'); tile.width = 168; tile.height = 212;
      try {
        c = tile.getContext('2d');
        if (!c) return false;
        c.setTransform(4,0,0,4,84,96); c.lineJoin = c.lineCap = 'round';
        headPaper(B,O,0,0,r,helm,blink,faceLevels[mood],G);
      } finally { c = out }
      if (heads.size >= 48) heads.delete(heads.keys().next().value);
      heads.set(key, tile);
    }
    c.drawImage(tile,hx-21,hy-24,42,53); return true;
  }
  function headPaper(B,O,hx,hy,r,helm,blink,focus,G) {
    if(brush)return visage4(B,O,hx,hy,r,helm,blink,focus,G);
    const skin = B.skin, col = B.hair;
    const ex1 = hx + r * .12, ex2 = hx + r * .64, ey = hy + r * .16, eyeC = B.eye || (B.ear === 'fox' ? '#b8321f' : B.ear === 'elf' ? '#2a6a5a' : '#2a1a12');
    /* 脸 */
    c.beginPath(); c.moveTo(hx - r * .92, hy - r * .1); c.bezierCurveTo(hx - r * .95, hy - r * 1.12, hx + r * .98, hy - r * 1.12, hx + r * .96, hy - r * .05); c.bezierCurveTo(hx + r * .98, hy + r * .62, hx + r * .5, hy + r * .98, hx + r * .08, hy + r * .98); c.bezierCurveTo(hx - r * .5, hy + r * .98, hx - r * .9, hy + r * .6, hx - r * .92, hy - r * .1); c.closePath(); fs(skin, 1.3);
    {
    c.save(); c.clip(); c.fillStyle = 'rgba(120,60,30,.14)'; c.fillRect(hx - r * 1.1, hy - r * 1.2, r * .62, r * 2.4); c.restore();
    if (B.ear !== 'elf' && B.ear !== 'fox' && helm !== 'hood') ell(hx - r * .62, hy + r * .16, r * .2, r * .26, skin, 1.1);
    /* 五官 */
    if (blink) { c.strokeStyle = INK; c.lineWidth = 1.1; c.beginPath(); c.moveTo(ex1 - r * .13, ey); c.lineTo(ex1 + r * .13, ey); c.moveTo(ex2 - r * .1, ey); c.lineTo(ex2 + r * .1, ey); c.stroke() }
    else { for (const [ex, rx] of [[ex1, r * .125], [ex2, r * .1]]) { c.beginPath(); c.ellipse(ex, ey, rx, r * .2, 0, 0, TAU); c.fillStyle = eyeC; c.fill(); c.strokeStyle = INK; c.lineWidth = .9; c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(ex + rx * .25, ey - r * .09, rx * .42, 0, TAU); c.fill() } c.strokeStyle = INK; c.lineWidth = 1.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(ex1 - r * .17, ey - r * .2); c.quadraticCurveTo(ex1, ey - r * .27, ex1 + r * .16, ey - r * .2); c.moveTo(ex2 - r * .12, ey - r * .2); c.quadraticCurveTo(ex2, ey - r * .27, ex2 + r * .13, ey - r * .2); c.stroke() }
    const bw = (B.brow || 1) * 1.2; c.strokeStyle = sh(hex(col === '#f4f0ea' ? '#8a8078' : col), .8); c.lineWidth = bw; c.beginPath(); c.moveTo(ex1 - r * .2, ey - r * .42); c.lineTo(ex1 + r * .18, ey - r * (B.brow ? .36 : .44)); c.moveTo(ex2 - r * .13, ey - r * (B.brow ? .36 : .44)); c.lineTo(ex2 + r * .15, ey - r * .42); c.stroke();
    c.fillStyle = 'rgba(232,120,100,.32)'; c.beginPath(); c.ellipse(ex1 - r * .1, ey + r * .34, r * .17, r * .1, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(ex2 + r * .12, ey + r * .34, r * .13, r * .1, 0, 0, TAU); c.fill();
    if (!B.beard) { c.strokeStyle = '#7a3a2a'; c.lineWidth = 1; c.beginPath(); c.moveTo(hx + r * .3, hy + r * .6); c.quadraticCurveTo(hx + r * .42, hy + r * .68, hx + r * .54, hy + r * .59); c.stroke() }
    }
    if (B.snake) { c.strokeStyle = '#b8321f'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(ex1 - r * .25, ey + r * .5); c.lineTo(ex1 + r * .1, ey + r * .58); c.moveTo(ex1 - r * .2, ey + r * .68); c.lineTo(ex1 + r * .06, ey + r * .74); c.stroke() }
    if (B.ear === 'fox') { c.fillStyle = '#b8321f'; c.beginPath(); c.moveTo(ex1 - r * .2, ey + r * .02); c.lineTo(ex1 - r * .34, ey - r * .12); c.lineTo(ex1 - r * .14, ey - r * .08); c.closePath(); c.fill(); poly([hx + r * .36, hy - r * .5, hx + r * .44, hy - r * .34, hx + r * .36, hy - r * .22, hx + r * .28, hy - r * .34], '#b8321f', 0) }
    if (B.beard) { /* 矮人的大胡子，辫两条 */ c.beginPath(); c.moveTo(hx - r * .8, hy + r * .3); c.quadraticCurveTo(hx - r * .2, hy + r * .5, hx + r * .32, hy + r * .42); c.quadraticCurveTo(hx + r * .7, hy + r * .5, hx + r * .98, hy + r * .3); c.quadraticCurveTo(hx + r * 1.1, hy + r * 1.3, hx + r * .5, hy + r * 2); c.lineTo(hx + r * .3, hy + r * 1.5); c.lineTo(hx + r * .05, hy + r * 2.1); c.quadraticCurveTo(hx - r * .8, hy + r * 1.4, hx - r * .8, hy + r * .3); c.closePath(); fs(col, 1.2); c.strokeStyle = sh(hex(col), .7); c.lineWidth = .9; for (const k of [-.3, .1, .55]) { c.beginPath(); c.moveTo(hx + r * k, hy + r * .7); c.quadraticCurveTo(hx + r * k * 1.1, hy + r * 1.2, hx + r * (k * .8 + .1), hy + r * 1.7); c.stroke() } ell(hx + r * .06, hy + r * 1.95, 1.6, 1.3, '#c8a04a', .8); ell(hx + r * .5, hy + r * 1.86, 1.6, 1.3, '#c8a04a', .8); ell(hx + r * .5, hy + r * .42, r * .16, r * .12, sh(hex(skin), .9), .9) }
    if (O.mask) { /* 蒙面：鼻梁以下一块布 */ c.beginPath(); c.moveTo(hx - r * .7, hy + r * .34); c.quadraticCurveTo(hx + r * .2, hy + r * .5, hx + r * .97, hy + r * .3); c.bezierCurveTo(hx + r * .96, hy + r * .7, hx + r * .5, hy + r * 1.02, hx + r * .08, hy + r * 1.02); c.bezierCurveTo(hx - r * .4, hy + r * 1.02, hx - r * .7, hy + r * .76, hx - r * .7, hy + r * .34); c.closePath(); fs(G ? G.maskCol : O.c2, 1.2);
      if (brush) {
        c.save(); c.clip(); c.translate(hx,hy); c.scale(r,r);
        shape('M-.72 .35Q-.47 .691 .409 .758L.028 .772L.529 .895Q-.748 1.306 -.72 .35Z','rgba(20,9,12,.29)');
        shape('M.158 .496L.84 .406Q.61 .526 .158 .496Z','rgba(255,244,213,.25)'); c.restore()
      }
      c.strokeStyle = 'rgba(255,255,255,.14)'; c.lineWidth = 1; c.beginPath(); c.moveTo(hx - r * .3, hy + r * .62); c.quadraticCurveTo(hx + r * .3, hy + r * .76, hx + r * .8, hy + r * .58); c.stroke() }
    /* 头发（盖在额头上） */
    const st = B.style, hc = col;
    {
    if (helm !== 'helm' && helm !== 'zhou' && helm !== 'hood' && st !== 'bald') { c.beginPath(); c.moveTo(hx - r * .98, hy + r * .2); c.bezierCurveTo(hx - r * 1.16, hy - r * 1.26, hx + r * 1.1, hy - r * 1.3, hx + r * 1, hy - r * .14); c.quadraticCurveTo(hx + r * .78, hy - r * .52, hx + r * .52, hy - r * .58); c.lineTo(hx + r * .42, hy - r * .3); c.lineTo(hx + r * .16, hy - r * .62); c.lineTo(hx - r * .02, hy - r * .34); c.quadraticCurveTo(hx - r * .3, hy - r * .6, hx - r * .5, hy - r * .46); c.quadraticCurveTo(hx - r * .6, hy - r * .1, hx - r * .66, hy + r * .3); c.closePath(); fs(hc, 1.3); c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 1.2; c.beginPath(); c.arc(hx - r * .05, hy - r * .1, r * .86, PI * 1.2, PI * 1.62); c.stroke() }
    if (B.ear === 'fox') { for (const [dx, k] of [[-.62, 1], [.42, .86]]) { poly([hx + r * (dx - .32), hy - r * .78, hx + r * (dx - .08), hy - r * (1.72 * k), hx + r * (dx + .34), hy - r * .86], hc, 1.2); poly([hx + r * (dx - .16), hy - r * .9, hx + r * (dx - .04), hy - r * (1.44 * k), hx + r * (dx + .18), hy - r * .94], '#e8a090', 0) } }
    }
  }
  function head(B, O, hi, hx, hy, r, t, G, battle, portrait, focus) {
    const skin = B.skin, col = B.hair, helm = G ? G.hairO.helm : O.helm, blink = !(brush && portrait) && (t * .37 + (B.leg * .13)) % 1 > .955, c1 = O.c1, c2 = O.c2, c3 = O.c3;
    const st = B.style, hc = col;
    /* 耳朵（在头后面那侧） */
    if (brush && B.ear === 'elf') { elf4(hx,hy,r,skin); }
    else if (B.ear === 'elf') { poly([hx - r * .55, hy - r * .05, hx - r * 1.62, hy - r * .62, hx - r * .62, hy + r * .42], skin, 1.2); c.strokeStyle = sh(hex(skin), .75); c.lineWidth = .8; c.beginPath(); c.moveTo(hx - r * .7, hy + r * .1); c.lineTo(hx - r * 1.3, hy - r * .42); c.stroke() }
    if (brush && B.snake)snake4(hx,hy,r,t);else if (B.snake) { /* 夸父：耳上挂两条黄蛇 */ const sx = hx - r * .62, sy = hy + r * .3, w = Math.sin(t * 3) * 1.2; c.beginPath(); c.moveTo(sx, sy); c.bezierCurveTo(sx - 4 + w, sy + 4, sx + 3 + w, sy + 8, sx - 2 - w, sy + 12); c.strokeStyle = INK; c.lineWidth = 3.4; c.lineCap = 'round'; c.stroke(); c.strokeStyle = '#e0b030'; c.lineWidth = 1.8; c.stroke(); ell(sx - 2 - w, sy + 12.4, 1.7, 1.4, '#e0b030', .9) }
    if (!(brush && battle && typeof document !== 'undefined' && inkHead(B,O,G,helm,hx,hy,r,blink,focus)))
      headPaper(B,O,hx,hy,r,helm,blink,focus,G);
    /* 头上戴的 */
    if (G) { if (brush && G.bun && st === 'knot') { knot4(hx,hy,r,!G.head); } else if (G.bun && st === 'knot') { ell(hx - r * .14, hy - r * 1.22, r * .36, r * .34, hc, 1.2); if (brush) { c.save(); c.translate(hx,hy); c.scale(r,r); shape('M-.417 -1.261Q-.309 -1.605 .048 -1.374Q-.195 -1.409 -.249 -1.321L-.219 -1.391Z','rgba(255,242,203,.31)'); c.restore() } if (!G.head) limb([hx - r * .66, hy - r * 1.26, hx + r * .38, hy - r * 1.26], 1.2, '#8a6a44') } if (G.head) FIG.wear.head(G.head, B, hx, hy, r, t); return }
    if (brush && hood4(B,O,hx,hy,r,t))return;
    if (helm === 'helm') { c.beginPath(); c.moveTo(hx - r * 1.04, hy + r * .34); c.bezierCurveTo(hx - r * 1.2, hy - r * 1.36, hx + r * 1.16, hy - r * 1.36, hx + r * 1.04, hy - r * .16); c.lineTo(hx + r * .52, hy - r * .44); c.lineTo(hx + r * .4, hy - r * .12); c.lineTo(hx + r * .26, hy - r * .46); c.lineTo(hx - r * .56, hy - r * .4); c.lineTo(hx - r * .5, hy + r * .5); c.closePath(); fs(c1, 1.3); if (brush) capWash(hx,hy,r,'helm'); c.strokeStyle = c3; c.lineWidth = 1.3; c.beginPath(); c.moveTo(hx - r * .56, hy - r * .4); c.lineTo(hx + r * .26, hy - r * .46); c.lineTo(hx + r * .4, hy - r * .12); c.lineTo(hx + r * .52, hy - r * .44); c.lineTo(hx + r * 1.04, hy - r * .16); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 1.4; c.beginPath(); c.arc(hx - r * .05, hy - r * .1, r * .9, PI * 1.22, PI * 1.56); c.stroke(); /* 盔缨 */ const w = Math.sin(t * 2.6) * 1.5; c.beginPath(); c.moveTo(hx - r * .1, hy - r * 1.12); c.bezierCurveTo(hx - r * .3, hy - r * (hi ? 2.3 : 1.9), hx - r * 1.5 + w, hy - r * (hi ? 2.1 : 1.7), hx - r * 1.5 + w, hy - r * .5); c.bezierCurveTo(hx - r * 1.1, hy - r * 1.2, hx - r * .7, hy - r * 1.3, hx + r * .16, hy - r * 1.1); c.closePath(); fs(O.cape || '#2e4878', 1.2); if (hi > 1) { poly([hx + r * .5, hy - r * 1, hx + r * 1.5, hy - r * 1.7, hx + r * .9, hy - r * .7], c3, 1.1) } }
    else if (helm === 'zhou') { c.beginPath(); c.moveTo(hx - r * 1.08, hy + r * .5); c.bezierCurveTo(hx - r * 1.2, hy - r * 1.3, hx + r * 1.16, hy - r * 1.34, hx + r * 1.06, hy - r * .26); c.lineTo(hx - r * .5, hy - r * .42); c.lineTo(hx - r * .52, hy + r * .62); c.closePath(); fs(hi ? c1 : c2, 1.3); if (brush) capWash(hx,hy,r,'zhou'); c.strokeStyle = c3; c.lineWidth = 1.5; c.beginPath(); c.moveTo(hx - r * .5, hy - r * .42); c.lineTo(hx + r * 1.06, hy - r * .3); c.stroke(); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = .8; for (const k of [-.7, -.2, .3, .75]) { c.beginPath(); c.moveTo(hx + r * k, hy - r * .3); c.lineTo(hx + r * k * .6, hy - r * 1.05); c.stroke() } ell(hx + r * .3, hy - r * .37, r * .18, r * .14, c3, 1); ell(hx - r * .02, hy - r * 1.14, r * .22, r * .18, c3, 1); /* 红缨 */ const w = Math.sin(t * 2.8) * 1.6; c.beginPath(); c.moveTo(hx - r * .1, hy - r * 1.24); c.quadraticCurveTo(hx - r * .2, hy - r * (hi ? 2.5 : 2), hx - r * (hi ? 1.2 : .8) + w, hy - r * (hi ? 2 : 1.6)); c.quadraticCurveTo(hx - r * .4, hy - r * 1.5, hx + r * .1, hy - r * 1.24); c.closePath(); fs('#c8321f', 1.2); if (hi > 1) { for (const s of [-1, 1]) { c.beginPath(); c.moveTo(hx + r * (.3 + s * .5), hy - r * .8); c.quadraticCurveTo(hx + r * (.3 + s * 1.1), hy - r * 1.5, hx + r * (.3 + s * .9), hy - r * 2.1); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); c.strokeStyle = c3; c.lineWidth = 1.5; c.stroke() } } }
    else if (helm === 'witch') { const w = Math.sin(t * 1.8) * 1; c.beginPath(); c.moveTo(hx - r * .9, hy - r * .5); c.quadraticCurveTo(hx - r * .5, hy - r * 2, hx - r * .9 + w, hy - r * 2.9); c.quadraticCurveTo(hx + r * .2, hy - r * 2, hx + r * .92, hy - r * .58); c.closePath(); fs(c1, 1.3); if (brush) capWash(hx,hy,r,'witch'); if (hi > 1) { for (const [sx, sy] of [[-.3, -1.1], [.2, -1.5], [-.5, -1.9]]) poly([hx + r * sx, hy + r * sy - 1.6, hx + r * sx + .5, hy + r * sy - .5, hx + r * sx + 1.6, hy + r * sy, hx + r * sx + .5, hy + r * sy + .5, hx + r * sx, hy + r * sy + 1.6, hx + r * sx - .5, hy + r * sy + .5, hx + r * sx - 1.6, hy + r * sy, hx + r * sx - .5, hy + r * sy - .5], '#f0d070', 0) } c.beginPath(); c.ellipse(hx + r * .04, hy - r * .56, r * 1.62, r * .34, -.06, 0, TAU); fs(sh(hex(c1), .86), 1.3); c.beginPath(); c.moveTo(hx - r * .86, hy - r * .78); c.quadraticCurveTo(hx, hy - r * .58, hx + r * .88, hy - r * .82); c.strokeStyle = c3; c.lineWidth = 2; c.stroke() }
    else if (helm === 'hood') { c.beginPath(); c.moveTo(hx - r * 1.12, hy + r * .9); c.bezierCurveTo(hx - r * 1.4, hy - r * 1.5, hx + r * 1.3, hy - r * 1.5, hx + r * 1.08, hy - r * .1); c.quadraticCurveTo(hx + r * .5, hy - r * .78, hx - r * .26, hy - r * .5); c.quadraticCurveTo(hx - r * .62, hy + r * .1, hx - r * .5, hy + r * .96); c.closePath(); fs(O.cape || c1, 1.3); if (brush) capWash(hx,hy,r,'hood'); if (brush) {
        c.save();c.translate(hx,hy);c.scale(r,r);
        shape('M-1.11 -.49Q-1.1 -.91 -1.49 -1.39Q-.73 -1.34 -.43 -.807',O.cape||c1,INK,.098);
        shape('M-1.31 -1.24Q-.82 -1.1 -.764 -.756L-1.042 -.827Z',shadeInk);c.restore()
      } else poly([hx - r * 1.05, hy - r * .9, hx - r * 1.5, hy - r * 1.4, hx - r * .7, hy - r * 1.2], O.cape || c1, 1.2); if (hi) { c.beginPath(); c.moveTo(hx + r * 1.08, hy - r * .1); c.quadraticCurveTo(hx + r * .5, hy - r * .78, hx - r * .26, hy - r * .5); c.quadraticCurveTo(hx - r * .62, hy + r * .1, hx - r * .5, hy + r * .96); c.strokeStyle = c3; c.lineWidth = 1.3; c.stroke() } if (hi > 1 && O.wp === 'bow') { c.beginPath(); c.moveTo(hx + r * .3, hy - r * 1.1); c.quadraticCurveTo(hx + r * .1, hy - r * 2.2, hx - r * 1.2, hy - r * 2.5); c.quadraticCurveTo(hx - r * .9, hy - r * 1.5, hx + r * .3, hy - r * 1.1); c.closePath(); fs('#f4ecd8', 1.1); c.beginPath(); c.moveTo(hx + r * .3, hy - r * 1.1); c.quadraticCurveTo(hx - r * .3, hy - r * 1.9, hx - r * 1.2, hy - r * 2.5); c.strokeStyle = '#c8321f'; c.lineWidth = 1; c.stroke() } c.beginPath(); c.moveTo(hx - r * .26, hy - r * .5); c.lineTo(hx - r * .1, hy - r * .2); c.lineTo(hx + r * .2, hy - r * .56); c.lineTo(hx + r * .5, hy - r * .34); c.lineTo(hx + r * .7, hy - r * .66); c.closePath(); c.fillStyle = B.hair; c.fill() }
    else if (helm === 'douli') { /* 斗笠 */ c.beginPath(); c.moveTo(hx + r * .04, hy - r * 1.66); c.quadraticCurveTo(hx + r * 1.1, hy - r * 1.1, hx + r * 1.86, hy - r * .44); c.quadraticCurveTo(hx + r * .1, hy - r * .78, hx - r * 1.8, hy - r * .5); c.quadraticCurveTo(hx - r * 1, hy - r * 1.16, hx + r * .04, hy - r * 1.66); c.closePath(); fs(hi > 1 ? '#3a3440' : hi ? '#8a7a4a' : '#b89a5a', 1.3); if (brush) capWash(hx,hy,r,'douli'); c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = .8; for (const k of [-1.3, -.7, -.1, .6, 1.3]) { c.beginPath(); c.moveTo(hx + r * .04, hy - r * 1.6); c.lineTo(hx + r * k, hy - r * (.56 + Math.abs(k) * .02)); c.stroke() } if (hi) { c.beginPath(); c.moveTo(hx + r * 1.86, hy - r * .44); c.quadraticCurveTo(hx + r * .1, hy - r * .78, hx - r * 1.8, hy - r * .5); c.strokeStyle = c3; c.lineWidth = 1.3; c.stroke() } }
    else if (helm === 'antler') { /* 巫祝：鹿角羽冠 */ for (const s of [-1, 1]) { const bx = hx + r * (.06 + s * .5), by = hy - r * .96; c.beginPath(); c.moveTo(bx, by); c.quadraticCurveTo(bx + s * r * .5, by - r * .7, bx + s * r * .34, by - r * 1.44); c.moveTo(bx + s * r * .36, by - r * .62); c.lineTo(bx + s * r * .9, by - r * .98); c.moveTo(bx + s * r * .4, by - r * 1.02); c.lineTo(bx + s * r * .02, by - r * 1.3); c.strokeStyle = INK; c.lineWidth = 3.4; c.lineCap = 'round'; c.stroke(); c.strokeStyle = hi > 1 ? '#f0d070' : '#e4d8bc'; c.lineWidth = 1.7; c.stroke() } for (const [k, col] of [[-.3, '#c8321f'], [.06, '#f4ecd8'], [.42, '#c8321f']]) { const w = Math.sin(t * 2.4 + k * 4) * .8; c.beginPath(); c.moveTo(hx + r * k, hy - r * .84); c.quadraticCurveTo(hx + r * (k - .2) + w, hy - r * 1.5, hx + r * k + w, hy - r * (hi ? 2.1 : 1.8)); c.quadraticCurveTo(hx + r * (k + .2) + w, hy - r * 1.5, hx + r * k, hy - r * .84); c.closePath(); fs(col, 1) } c.beginPath(); c.moveTo(hx - r * .98, hy - r * .5); c.quadraticCurveTo(hx, hy - r * .8, hx + r * 1, hy - r * .46); c.strokeStyle = INK; c.lineWidth = 4.4; c.stroke(); c.strokeStyle = c2; c.lineWidth = 2.8; c.stroke(); for (const k of [-.5, 0, .5]) ell(hx + r * k, hy - r * (.7 - Math.abs(k) * .12), 1.3, 1.3, '#f4ecd8', .7); limb([hx + r * .44, hy + r * .5, hx + r * .78, hy + r * .42], 1.2, '#c8321f') }
    else if (helm === 'guan' || (st === 'knot' && helm !== 'band')) { /* 束髻，戴冠插簪 */ ell(hx - r * .14, hy - r * 1.22, r * .36, r * .34, hc, 1.2); if (helm === 'guan') { c.beginPath(); c.moveTo(hx - r * .52, hy - r * 1.04); c.lineTo(hx - r * .44, hy - r * (hi ? 2.05 : 1.74)); c.quadraticCurveTo(hx - r * .14, hy - r * (hi ? 2.3 : 1.96), hx + r * .16, hy - r * (hi ? 2.05 : 1.74)); c.lineTo(hx + r * .24, hy - r * 1.04); c.closePath(); fs(hi ? c3 : c2, 1.2); limb([hx - r * .9, hy - r * 1.38, hx + r * .62, hy - r * 1.38], 1.3, hi ? '#f4ecd8' : c3); if (hi > 1) { for (const s of [-1, 1]) { const w = Math.sin(t * 2.2 + s) * 1.2; limb([hx - r * .14 + s * r * .46, hy - r * 1.36, hx - r * .3 + s * r * .5 - 3 - w, hy - r * .2], 1.2, '#b8321f') } } } else limb([hx - r * .66, hy - r * 1.26, hx + r * .38, hy - r * 1.26], 1.2, '#8a6a44') }
    if (helm === 'circlet') { c.beginPath(); c.moveTo(hx - r * .96, hy - r * .46); c.quadraticCurveTo(hx, hy - r * .76, hx + r * 1, hy - r * .42); c.strokeStyle = INK; c.lineWidth = 3.4; c.stroke(); c.strokeStyle = hi ? '#ffd870' : '#c8a04a'; c.lineWidth = 1.9; c.stroke(); poly([hx + r * .4, hy - r * .82, hx + r * .56, hy - r * .6, hx + r * .4, hy - r * .4, hx + r * .24, hy - r * .6], hi > 1 ? '#7fd0ff' : '#f4ecd8', .8) }
    if (helm === 'band') { c.beginPath(); c.moveTo(hx - r * .98, hy - r * .44); c.quadraticCurveTo(hx, hy - r * .74, hx + r * 1, hy - r * .4); c.strokeStyle = INK; c.lineWidth = 4.2; c.stroke(); c.strokeStyle = hi ? '#e8c060' : '#b8321f'; c.lineWidth = 2.6; c.stroke(); const w = Math.sin(t * 2.6) * 1.5; for (const k of [0, 1]) limb([hx - r * .96, hy - r * .42, hx - r * 1.5 - w - k * 2, hy + r * (.1 + k * .5)], 1.6, hi ? '#e8c060' : '#b8321f'); if (hi > 1) ell(hx + r * .4, hy - r * .58, r * .16, r * .16, '#b8321f', .9); if (st === 'knot' || st === 'short') ell(hx - r * .5, hy - r * 1.1, r * .3, r * .28, hc, 1.2) }
  }

  /* —— 动作的光 —— */
  function castRing(fx, k, t, sw, riding) {
    // 法阵仍在判定中心，手上的光和动作随骑手走。
    const E = fx === 'talisman', col = FXC[fx] || FXC.arcane; c.save(); if(riding)c.translate(riding.x,riding.y); c.globalAlpha = k * .9; c.globalCompositeOperation = 'lighter'; c.scale(1, .36); for (const [r, a, n] of [[sw * 2.5, t * 1.6, E ? 8 : 6], [sw * 1.75, -t * 2.3, E ? 0 : 3]]) { c.strokeStyle = 'rgba(' + col + ',.9)'; c.lineWidth = 1.6; c.beginPath(); c.arc(0, 2, r, 0, TAU); c.stroke(); for (let i = 0; i < n; i++) { const b = a + i * TAU / n; if (E) { c.save(); c.translate(Math.cos(b) * r, 2 + Math.sin(b) * r); c.rotate(b + PI / 2); c.strokeRect(-2.2, -3, 4.4, 6); c.restore() } else { c.beginPath(); c.moveTo(Math.cos(b) * r, 2 + Math.sin(b) * r); c.lineTo(Math.cos(b + TAU / n * (n === 3 ? 1 : 2)) * r, 2 + Math.sin(b + TAU / n * (n === 3 ? 1 : 2)) * r); c.stroke() } } } const g = c.createRadialGradient(0, 2, 0, 0, 2, sw * 2.6); g.addColorStop(0, 'rgba(' + col + ',.35)'); g.addColorStop(1, 'rgba(' + col + ',0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 2, sw * 2.6, 0, TAU); c.fill(); c.restore(); c.save(); c.globalAlpha = k; for (let i = 0; i < 7; i++) { const b = i * 1.7 + 1, u = (t * .9 + i * .37) % 1, px = Math.cos(b) * sw * (2.2 - u * .8), py = -u * 34; glow(px, py, 2.6, 'rgba(' + col + ',1)', (1 - u) * .9) } c.restore() }
  function castFx(fx, H, orb, rel, t, hi) {
    const E = fx === 'talisman', x = H[0] + 6, y = H[1] - 1, CC = fx === 'arcane' && hi > 1 ? '200,150,255' : (FXC[fx] || FXC.arcane);
    if (orb > 0) { if (E) { /* 掐诀，指尖前面悬一张符，朱砂字一笔笔亮起来 */ c.save(); c.translate(x + 4, y - 4 - orb * 3); c.rotate(Math.sin(t * 5) * .08); glow(0, 0, 9 + orb * 9, 'rgba(255,150,60,.9)', .35 + orb * .5); c.beginPath(); c.rect(-3.4, -7.5, 6.8, 15); fs('#f0dc9a', 1); c.strokeStyle = '#c8321f'; c.lineWidth = 1.2; c.lineCap = 'round'; c.beginPath(); const n = Math.ceil(orb * 5); const st = [[-2, -5.5, 2, -5.5], [0, -5.5, 0, -1], [-2.2, -2.5, 2.2, -2.5], [-2, 1, 2, 1, -2, 4.5], [2, 1, 2, 5.5]]; for (let i = 0; i < n; i++) { const s = st[i]; c.moveTo(s[0], s[1]); for (let j = 2; j < s.length; j += 2) c.lineTo(s[j], s[j + 1]) } c.stroke(); c.restore() }
      else { const r = 2 + orb * 5.5; glow(x + 3, y - 2, r * 3.2, 'rgba(' + CC + ',.9)', .5 + orb * .5); ell(x + 3, y - 2, r, r, '#f4faff', 0); for (let i = 0; i < 6; i++) { const a = t * 6 + i * TAU / 6, d = (1 - orb) * 16 + 7; glow(x + 3 + Math.cos(a) * d, y - 2 + Math.sin(a) * d * .7, 2.2, 'rgba(' + CC + ',1)', .9) } } }
    if (rel > 0 && rel < 1) { const d = rel * 82, bx = x + 6 + d, a = 1 - rel * .5; c.save(); c.globalAlpha = a; if (E) { /* 符化成一道火飞出去 */ for (let i = 0; i < 5; i++) glow(bx - i * 7, y - 6 + Math.sin(t * 20 + i) * 1.5, 9 - i * 1.3, i < 2 ? 'rgba(255,230,150,1)' : 'rgba(255,110,40,1)', .9 - i * .14); c.save(); c.translate(bx, y - 6); c.rotate(PI / 2); c.beginPath(); c.rect(-3, -6, 6, 12); fs('#fff2c0', .8, '#c8321f'); c.restore() }
      else { const g = c.createLinearGradient(bx - 40, 0, bx, 0); g.addColorStop(0, 'rgba(' + CC + ',0)'); g.addColorStop(1, 'rgba(' + CC + ',.95)'); c.strokeStyle = g; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(bx - 40, y - 2); c.lineTo(bx, y - 2); c.stroke(); glow(bx, y - 2, 13, 'rgba(' + CC + ',1)', 1); poly([bx + 7, y - 2, bx, y - 6, bx - 5, y - 2, bx, y + 2], '#f4faff', 0) } c.restore(); if (rel < .3) glow(x + 4, y - 3, 22, E ? 'rgba(255,200,120,1)' : 'rgba(' + CC + ',1)', 1 - rel / .3) }
  }
  function slashFx(fx, SH, len, k, p, hi) {
    const R = len + 24, cx = SH[0], cy = SH[1], a0 = -2.25, a1 = lerp(a0, .95, p < .52 ? k : 1), E = fx === 'ink';
    c.save(); c.globalAlpha = Math.min(1, k * 1.3);
    if (E) { /* 一笔墨痕带金边 */ c.beginPath(); c.arc(cx, cy, R, a0, a1); c.arc(cx + 3, cy + 2, R - 9, a1, a0, true); c.closePath(); const g = c.createLinearGradient(cx - R, cy - R, cx + R, cy + R * .6); g.addColorStop(0, 'rgba(20,14,10,0)'); g.addColorStop(.5, 'rgba(20,14,10,.85)'); g.addColorStop(1, hi ? 'rgba(200,50,30,.95)' : 'rgba(20,14,10,.95)'); c.fillStyle = g; c.fill(); c.beginPath(); c.arc(cx, cy, R + .5, a0 + .5, a1); c.strokeStyle = hi ? 'rgba(255,220,130,.95)' : 'rgba(240,230,210,.8)'; c.lineWidth = 1.3; c.stroke(); for (let i = 0; i < 4; i++) { const a = a1 - i * .12, rr = R + 3 + i * 2.5; ell(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, 1.6 - i * .3, 1.6 - i * .3, 'rgba(20,14,10,.9)', 0) } }
    else { const SC = fx === 'holy' ? '255,214,120' : fx === 'shadow' ? '190,120,255' : hi > 1 ? '150,210,255' : '230,240,255'; c.globalCompositeOperation = 'lighter'; c.beginPath(); c.arc(cx, cy, R, a0, a1); c.arc(cx + 4, cy + 2, R - 10, a1, a0, true); c.closePath(); const g = c.createLinearGradient(cx - R, cy - R, cx + R, cy + R * .6); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.6, 'rgba(' + SC + ',.7)'); g.addColorStop(1, 'rgba(255,255,255,.98)'); c.fillStyle = g; c.fill(); c.beginPath(); c.arc(cx, cy, R + .5, a0 + .6, a1); c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 1.4; c.stroke() }
    c.restore();
  }
  /* h：给 29b_wear.js 用的画笔；wear：按一身具体装备画的那一套（29b_wear.js 装上来） */
