/* 兵主·蚩尤。沿用原有八臂、五兵、青铜牛角和朱红披风。
   BART 中的尺寸和落脚点照旧，动作只由绘制的时间轴驱动。 */
function trialChiyou(c,s,t) {
  const st=s.st||'idle', run=!!s.move||st==='run'||st==='charge'||st==='rush'||st==='wind',
        hit=s.flinch>0, dead=st==='dead', stun=st==='stun'||st==='dazed',
        raise=st==='weapons'||st==='cast'||st==='roar', rush=st==='ram'||run;
  const ink='#1a1311', deep=hit?'#5e221d':'#282328', dark=hit?'#91372a':'#39353a', 
        iron=hit?'#bb5940':'#524c48', glint=hit?'#efb888':'#94866b',
        umber=hit?'#853322':'#6b4227', copper=hit?'#d37b3f':'#a77136', gold=hit?'#ffca78':'#dcac5b', 
        light=hit?'#fff0ae':'#ffe2a0', red=hit?'#e6472d':'#ad2d22', scarlet=hit?'#ff7441':'#dc4930',
        wine='#671d1c', white='#fff3d8', steel='#a0b3b4';
  const cache=trialChiyou.paths||(trialChiyou.paths=new Map());
  function p(d,fill,w=0,line=ink) {
    let a=cache.get(d);if(!a){a=new Path2D(d);cache.set(d,a)}
    if(fill){c.fillStyle=fill;c.fill(a)}
    if(w){c.strokeStyle=line;c.lineWidth=w;c.stroke(a)}
  }
  function oval(x,y,rx,ry,color,w=0){
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();
    if(w){c.strokeStyle=ink;c.lineWidth=w;c.stroke()}
  }
  const voice=dead?0:Math.max(0,Math.min(1,s.mouth||0)), chest=s.gesture==='捶胸', twin=!!(s.arm&&s.arm2),
        active=Math.max(s.arm?(s.arm[2]??1):0,s.arm2?(s.arm2[2]??1):0);
  // 小尺寸实战只复用局部不变的盔片、甲片和小臂，动作骨架与脸上的表情始终按原帧绘制。
  const mat=typeof document!=='undefined'&&typeof c.getTransform==='function'?c.getTransform():null;
  const useTile=mat&&[mat.a,mat.b,mat.c,mat.d].every(Number.isFinite)&&Math.max(Math.hypot(mat.a,mat.b),Math.hypot(mat.c,mat.d))<=2.5;
  const tiles=trialChiyou.tiles||(trialChiyou.tiles=new Map());
  function rigid(name,x,y,w,h,draw){
    if(!useTile)return draw();
    const id=hit?'f'+name:name;
    let img=tiles.get(id);
    if(!img){
      const out=c;
      img=document.createElement('canvas');img.width=w*3;img.height=h*3;
      const ctx=img.getContext('2d');if(!ctx)return draw();
      c=ctx;
      try{
        c.scale(3,3);c.translate(-x,-y);c.lineJoin=c.lineCap='round';draw();
      }finally{c=out}
      tiles.set(id,img);
    }
    c.drawImage(img,x,y,w,h)
  }
  const breathe=dead?0:Math.sin(t*2.9)*1.32, beat=run?Math.sin(t*20):0,
        bob=dead?7:stun?3.6:breathe+(rush?4+2.2*Math.abs(beat):raise?-2.5:0),
        wave=Math.sin(t*4.6), twist=Math.sin(t*2.9-.75);
  function mirror(fn){for(const a of [-1,1]){c.save();c.scale(a,1);fn(a);c.restore()}}
  c.save();c.scale((s.face||1)*.975,1);c.lineJoin=c.lineCap='round';

  // 肩后的旧战旗按风向分成三缕
  c.save(); c.translate(0,bob*.45);c.rotate(.023*wave+.038*beat);
  p('M-24 -31 Q-42 1 -64 8 L-50 8 Q-54 19 -68 21 Q-57 25 -47 22 L-56 30 Q-39 29 -23 24 L23 27 Q31 29 43 27 L35 20 Q47 22 53 18 Q39 8 30 -23Z', wine,2.1);
  p('M-24 -29 Q-42 4 -59 7 L-45 6 Q-45 18 -63 21 Q-39 20 -24 9Z M-28 7 L-52 27 Q-40 27 -28 21Z',red);
  p('M-34 5 Q-44 16 -54 17 Q-42 12 -40 4Z M31 -15 Q39 7 50 17 L40 13Z',scarlet);c.restore();

  // 支撑腿与迈步腿。膝甲随胫骨转，脚跟落在同一基线上。
  mirror(a=>{
    const lift=run?Math.max(0,-beat*a)*8:0;
    c.translate(11+beat*4+(a===1?1:0),10-lift*.11);c.rotate((a>0?.015:-.025)+.055*beat*a);c.scale(a===1?1.08:.95,(a===1?1:.945)-lift/43);
    rigid('leg',-8,-10,38,50,()=>{
    p('M-6 -6 L10 -8 21 7 17 21 19 28 7 32 3 19 -6 9Z',deep,2.4);
    p('M-3 3 L9 1 15 9 10 14 3 11Z',iron);
    p('M4 19 L20 15 19 30 Q27 32 27 37 L4 37Z',dark,2.1);
    p('M5 21 L19 17 19 21 12 24 5 24Z',copper);
    p('M6 27 L17 24 11 30 6 31Z',iron);
    p('M4 30 L13 28 20 28 26 32 27 36 3 36Z',deep,1.8);
    p('M11 30 L18 28 23 31 17 31 15 34 7 34Z',iron);
    p('M5 35 L26 35 M19 29 L20 32 19 35',null,1.5);
    p('M1 10 L12 5 22 9 19 18 10 22 3 18Z',copper,1.9);
    p('M2 11 L12 6 21 9 14 10 8 13 5 17Z',gold);
    p('M5 12 L14 8 19 11 17 16 11 20Z',deep);
    p('M8 12 L14 9 17 12 11 16Z',iron);
    oval(13,12,1.6,1.5,gold);
    });
  });

  c.save();c.translate(rush?4:0,bob);c.rotate(.022+twist*.005);
  // 角后雾绦，藏入远侧肩甲，略作延迟。
  c.save();c.translate(-14,-48);c.rotate(.048*Math.sin(t*3.65-.7)-beat*.1);
  p('M0 -10 Q-28 -8 -30 6 C-34 38 -45 49 -60 49 Q-58 49 -49 46 L-60 45 C-42 41 -41 21 -37 6 Q-33 -11 -2 -15Z',wine,1.4);
  p('M-2 -14 Q-32 -10 -36 6 C-39 24 -45 42 -56 45 C-34 41 -39 18 -31 5 Q-25 -8 -2 -11Z',scarlet);
  c.restore();
  // 后侧六臂以各自肩肘摇动。靠近面具的金色留给牛角。
  function banner(j,k) {
    p('M-1.6 10 V-24 H1.6 V10Z','#713d25',1.4);
    p('M-1 -20 V-10',null,.85,gold);
    if(j===0) {
      p(k<0?'M0 -39 L5 -28 3 -22 0 -19 -4 -25Z':'M0 -39 L4 -28 3 -26 10 -28 8 -23 3 -22 0 -19 -4 -25Z',steel,1.8);
      p('M0 -38 L0 -21 -3 -26Z',white);
      p('M0 -34 L3 -27 0 -23Z',iron);
    }else if(j===1) {
      p(k<0?'M0 -38 L3 -34 3 -24 6 -23 5 -20 -5 -20 -6 -23 -3 -24 -3 -34Z':'M-6 -26 L12 -30 9 -24 2 -22 -4 -22Z',steel,1.75);
      p(k<0?'M0 -37 V-24 L-2 -25 -2 -34Z':'M-4 -25 L10 -29 7 -26Z',white);
    }else{
      p(k<0?'M-5 -24 L1 -27 Q6 -27 10 -34 Q17 -24 10 -15 Q6 -21 -4 -20Z':'M-4 -24 Q9 -26 10 -32 Q16 -23 11 -15 Q6 -20 -4 -20Z',steel,1.9);
      p('M10 -30 Q15 -23 11 -17 L9 -20 Q12 -24 10 -30',white);
      p('M1 -23 L8 -26 7 -21Z',iron);
    }
    p('M-2.6 -22 H2.6 V-17 H-2.6Z',copper,1.2);
    p('M-2 -21 H2 V-20 H-2Z',light);
    p('M-2 -17 H2 V-14 H-2Z',red,.9);
  }
  function tier(a,j,x,y,r) {
    const phi=t*2.72+j*1.4+(a<0?.22:0);
    c.save();c.translate(22,-26);
    c.rotate(Math.sin(phi)*.07 + (raise?-.105:stun?.16:0)+active*.09*(j-1) + beat*.065*a);
    c.save();c.rotate(Math.atan2(y+26,x-22));c.scale(Math.hypot(y+26,x-22)/32,1);
    rigid('wrist',-7,-8,41,17,()=>{
    p('M-5 -5 Q6 -4 14 -3 L22 -6 31 -5 31 4 17 7 1 5Z',deep,2);
    p('M4 -4 L18 -4 16 2 3 1Z',iron);
    p('M13 -5 L23 -6 25 4 15 6Z',iron,1.4);
    p('M14 -5 L22 -5 21 -3 15 1Z',glint);
    p('M22 -6 L26 -6 28 4 24 5Z',copper,1.15);
    });
    c.restore();c.translate(x-22,y+26);
    c.rotate(r+Math.sin(phi+.4)*.06+(raise?-.115:0));
    c.scale(1,j===0?1:j===1?.935:.87);
    rigid('fan'+a+':'+j,-8,-42,26,55,()=>{
    banner(j,a);
    p('M-5 -3 L-1 -6 4 -4 5 2 2 5 -5 4Z',iron,1.85);
    p('M-4 -3 L0 -4 3 -3 3 0 -2 0Z',glint);
    p('M-2 -4 L-1 1 3 1 M1 -4 L2 0',null,1.15);
    });
    c.restore()
  }
  mirror(a=>{tier(a,0,38,-50+a*2,.41+a*.07);tier(a,1,49,-33+a*3,.91+a*.095);tier(a,2,50,-9+a*3,1.57+a*.15)});

  // 腰下叶甲分片，中央朱色蔽膝
  mirror(a=>{
    c.save(); c.rotate(.03*twist+.045*a*beat);
    p('M4 -2 L21 -3 32 14 24 24 8 19Z',dark,2.1);
    p('M10 1 L22 2 28 13 23 20 17 19Z',iron);
    p('M11 6 L26 6 M12 12 L28 12 M16 18 L25 18',null,1.9);
    p('M11 4 L24 4 M13 10 L27 10 M16 16 L27 16',null,1.25,copper);
    p('M7 2 L15 3 21 20 14 23 5 16Z',deep,1.45);c.restore();
  });
  c.save();c.rotate(wave*.046+(run?.22:0));
  p('M-10 0 H10 L12 20 2 29 -11 23Z',red,1.8);
  p('M-9 3 L4 3 -1 21 2 28 -10 23Z',wine);
  p('M-10 6 L0 11 10 6 10 10 4 14 1 22 -4 14 -10 10Z',copper);
  p('M-8 7 L0 10 8 7 0 14Z',gold);
  p('M-9 20 L2 26 10 20',null,1.6,gold);c.restore();
  // 玄甲。铜色兽面顺锁骨线向中间收，避开面甲
  rigid('chest',-36,-46,72,58,()=>{
  p('M-31 -33 Q-28 -40 -11 -39 L15 -39 Q34 -40 32 -24 L24 -10 19 3 -18 3 -22 -9 -32 -23Z',iron,2.4);
  p('M-28 -34 L-18 -34 0 -20 22 -34 30 -28 23 -10 17 3 -18 2 -22 -12Z',deep);
  mirror(a=>{
    p('M1 -20 L9 -28 25 -35 28 -22 19 -14 4 -10Z',copper,1.6);
    p('M2 -19 L16 -31 25 -33 19 -26 10 -23 5 -14Z',gold);
    p('M6 -17 L13 -24 22 -27 18 -19 11 -15Z',ink);
    p('M11 -19 L19 -24 16 -19Z',scarlet);
    p('M0 -8 L20 -15 18 -9 0 -3Z',iron,1.4);
    p('M5 -9 L19 -14 17 -12 6 -7Z',glint);
  });
  p('M0 -25 L7 -17 4 -11 0 -8 -4 -11 -7 -17Z',gold,1.75);
  p('M0 -21 L4 -16 0 -11 -3 -16Z',umber);
  p('M-20 -6 Q0 -1 20 -6 L21 2 Q0 8 -21 2Z',red,1.8);
  p('M-19 -5 L-7 -3 -7 0 -19 -2Z M9 -3 L18 -5 19 -2 9 0Z',scarlet);
  p('M0 -8 L9 -2 6 5 0 8 -7 5 -9 -2Z',gold,1.7);
  p('M0 -5 L6 -1 0 5 -6 -1Z',deep);
  p('M0 -2 L2 0 0 2 -2 0Z',scarlet);
  p('M-8 -2 L0 -8 6 -4 0 -6Z', light);

  });
  // 近侧的两臂。肩甲、前臂、拳套分三关节。
  function mainArm(a){
    const bounce=Math.sin(t*2.9-.85+a*.48);
    const arm=a===1?s.arm:s.arm2;
    const k=arm?Math.min(1,Math.max(0,arm[2]??1)):0;
    const idle=(a>0?.07:-.185)+bounce*.08+(raise?.43:0)-beat*a*.23+(a>0&&s.arm2&&!s.arm ? .43*active:0);
    let elbow=.983+idle,wrist=Math.PI*.5+idle+(a>0?.01:.4)+.13*Math.sin(t*2.9-1.6+a*.36)+(raise?.56:0);
    let span=18.03,fore=16,bulk=1;
    if(k>0) {
      const raw=arm[0], ext=arm[1], mix=(u,v)=>u+(v-u)*k;
      let angle=raw,reach=ext*48;
      // 蓄势时让拳停在角外，捶胸交替收拳，左右抡动沿战斗原来的方向和时钟。
      if(chest){
        angle=2.76+raw*.62;reach=21-raw*10;
      }else if(twin){
        angle=Math.max(-1.27,Math.min(1.56,raw*.76+.15));
        reach=ext*(44+Math.max(0,Math.sin(angle))*13);
      }else if(a<0){
        angle=Math.PI-raw; reach=ext*(37+Math.max(0,Math.cos(raw))*22);
      }else {
        angle=raw<-.55?-.55+(raw+.55)*.34:raw;
        reach=ext*(43+Math.max(0,Math.sin(angle))*10);
      }
      const bend=chest?-.94:(a<0&&!twin?-.34:-.42);
      const ex=Math.cos(angle+bend)*reach*.52, ey=Math.sin(angle+bend)*reach*.52;
      const wx=Math.cos(angle)*reach-ex,wy=Math.sin(angle)*reach-ey;
      elbow=mix(elbow,angle+bend); const aim=Math.atan2(wy,wx);wrist=mix(wrist,aim< -2?aim+Math.PI*2:aim);
      span=mix(span,reach*.52); fore=mix(fore,Math.hypot(wx,wy));bulk=mix(1,chest?1.14:1.22);
    }
    c.save(); c.translate(28,-26); c.save(); c.rotate(elbow-.983); c.scale(1+(span/18.03-1)*.45,1+(span/18.03-1)*.71);
    p('M-4 -4 Q15 -4 17 15 L13 26 1 22 -5 9Z',deep,2.1);
    p('M2 0 L13 5 15 15 8 13Z',iron);
    if(k>.4) p('M-1 6 L8 2 14 7 9 7 1 11Z',glint);
    c.restore();
    c.translate(span*Math.cos(elbow),span*Math.sin(elbow));c.rotate(wrist-Math.PI*.5);
    c.save();c.scale(bulk,fore/16);
    rigid('bracer',-14,-12,29,30,()=>{
    p('M-8 -6 L5 -9 12 -3 7 14 -9 14 -11 2Z',iron,2.05);
    p('M-9 -2 L-3 -5 1 12 -8 11Z',deep);
    p('M-10 -3 L-4 -8 7 -9 12 -4 10 0 6 -3 -4 -2 -10 3Z',copper,1.4);
    p('M-7 -5 L-3 -8 7 -8 5 -6Z M1 0 L6 -2 8 0 2 6Z',gold);
    p('M-9 7 L7 5 8 11 -8 15Z',copper,1.4);
    p('M-7 8 L6 6 0 9 -6 11Z',light);
    });
    c.restore();c.translate(0,fore);c.scale(bulk,bulk);c.translate(0,-16);
    p('M-8 12 L7 10 9 17 6 22 -5 22 -10 17Z',dark,1.9);
    p('M-4 11 L4 11 6 16 -3 16Z',iron);
    p('M-4 12 L4 11 4 14 3 13 -2 14Z M2 -2 L6 -2 8 0 5 1Z',glint);
    p('M-4 17 L6 16 M-3 16 L-2 21 M2 16 L3 21',null,1.35);
    p('M-10 11 L-5 13 -5 18 -9 17Z',iron,1.4);c.restore();
  }
  const order=s.arm2&&!s.arm?-1:1;
  mirror(a=>{c.scale(order,1);mainArm(order*a)});
  mirror(a=>{
    c.save();c.translate(26,-27);c.rotate(.022*twist);
    rigid('pauldron',-12,-16,35,31,()=>{
    p('M-9 -4 Q-6 -15 7 -12 L13 -9 20 1 9 10 -4 5Z',deep,2);
    p('M-7 -5 Q-3 -14 7 -11 L12 -8 18 1 9 7 -3 3Z',iron);
    p('M-8 -4 L-1 -10 8 -10 14 -5 4 -7 -5 -1Z',glint);
    p('M-4 -4 L4 -7 11 -3 11 3 6 6 1 3Z',copper,1.45);
    p('M0 -4 L5 -6 10 -3 5 -2 2 1Z',gold);
    p('M1 -2 L8 -3 6 2 4 2Z',deep);oval(5,-.8,1.35,1.14,scarlet);
    p('M-3 0 L8 6 19 -1 20 4 10 11 -2 6Z',copper,1.7);
    p('M-3 0 L8 6 19 -1 15 4 8 8 -2 4Z',gold);
    p('M-2 1 L6 5 3 5Z M8 -10 L13 -7 15 -4Z',light);
    });
    c.restore();
  });
  // 牛角、鬃毛与重盔使用不同的呼吸节拍
  c.save(); c.translate(2+(run?3:0),-51+breathe*.41-voice*1.55+(hit?1:0)+(dead?7:0));c.rotate(run?.12:stun?.08:dead?.22:-.065+.025*twist);
  mirror(a=>{
    c.save();c.rotate(.05*twist);
    p('M0 -13 Q14 -22 29 -14 L25 -11 Q32 -5 30 5 L27 2 31 11 24 10 25 19 14 15 12 25 5 19 1 20Z',wine,1.9);
    p('M15 -13 Q25 -14 26 -8 L24 -8 29 2 24 0 25 6 17 3Z M15 15 L20 4 25 12 21 12 22 16Z',red);
    c.restore();
    rigid('horn',9,-47,31,56,()=>{
    p('M12 -11 C24 -20 31 -22 26 -44 Q43 -26 30 -10 L21 1Z',copper,2.2);
    p('M15 -11 C25 -18 32 -25 27 -42 Q36 -25 28 -16 L19 -7Z',gold);
    p('M26 -43 Q34 -28 29 -22 L29 -27Z M21 -15 Q25 -18 27 -22 L25 -16 20 -12Z',light);
    p('M18 -6 Q34 -16 34 -28 Q37 -17 24 -8 L21 -3Z',umber);
    p('M30 -16 L33 -13 M32 -22 L35 -20 M28 -30 L31 -28',null,1.05,umber);
    p('M12 -13 L18 -17 28 -7 22 -2Z',red,1.7);
    p('M17 -16 L19 -17 27 -8 25 -6Z',scarlet);
    p('M16 -12 L23 -5',null,1.25,wine);
    p('M13 -11 L18 -14 25 -6 22 1 16 5Z',dark,1.6);
    oval(20,-6,3.8,4.6,copper,1.3);oval(20,-6,1.5,2.4,deep);
    });
  });
  // 额前小冠呼应天倾墟掉落的铁额兽盔
  rigid(dead?'silent':'helm',-25,-38,50,63,()=>{
  p('M-12 -16 L-16 -25 -10 -22 -8 -30 -4 -25 0 -35 5 -24 9 -29 10 -22 16 -25 12 -16Z',iron,2);
  p('M0 -34 V-20 L-4 -22Z M-8 -29 L-7 -22 -9 -21Z M9 -28 L8 -21 6 -22Z',gold);
  p('M-18 -15 Q0 -27 18 -15 L19 6 16 15 5 22 -6 22 -17 15 -20 4Z',copper,2.35);
  p('M-16 2 L-18 -15 Q0 -24 17 -15 L14 -12 0 -9 -8 -10Z',gold);
  p('M-14 -14 Q0 -20 12 -15 L2 -16 -4 -14Z',light);
  p('M-17 3 L-5 6 3 4 18 -1 16 14 5 21 -6 21 -15 14Z',umber);
  p('M-19 -14 Q0 -21 19 -14 L20 -7 11 -4 0 -7 -11 -4 -20 -7Z',dark,1.9);
  p('M-18 -12 Q-7 -17 15 -14 L9 -12 -2 -11 -14 -8 -18 -9Z',iron);
  p('M-18 -13 Q-6 -17 11 -15 L-4 -14 -16 -11Z',glint);
  mirror(a=>{
    oval(12,-10,1.45,1.35,gold,.8);
    p('M1 -2 L16 -9 19 -3 16 6 6 8 2 4Z',ink);
    if(!dead){
      p('M3 .5 L17 -4 14 2 8 4 4 3Z',red);
      p('M4 1 L15 -2 13 2 8 3Z','#ff6736');
      p('M6 .4 L14 -1 11 1.5 8 2Z','#ffe887');
      p('M9 -1 L12 -2 10 3Z',white);
    }
    p('M0 -6 L14 -8 18 -11 19 -6 16 -4 8 -2 2 1Z',copper,1.25);
    p('M1 -6 L13 -8 17 -10 16 -7 8 -5 4 -3Z',light);
    p('M19 -3 L22 3 18 13 11 17 9 10 4 6 9 5 15 3Z',copper,1.65);
    p('M20 -1 L18 5 9 9 6 7 12 5Z',gold);
    p('M17 7 L13 10 14 13Z',deep);
    p('M11 8 L20 0 19 4 17 5 18 3Z',light);
    p('M4 -9 L9 -12 9 -9 7 -9',null,.92,copper);
  });
  p('M-6 -10 L0 -18 6 -10 2 -3 4 6 0 9 -4 6 -2 -3Z',gold,1.65);
  p('M0 -17 L5 -10 1 -4 3 6 0 8Z',umber);
  p('M0 -15 L3 -10 0 -7 -3 -10Z',red,1.1);
  p('M-1 -6 L-.3 5 -3 4Z',light);
  });
  c.save();c.translate(0,10);c.scale(1,1+voice*.33);c.translate(0,-10);
  p('M-13 12 L-9 8 -3 8 0 10 3 8 9 8 13 12 9 19 3 23 -5 22 -9 20Z',deep,1.45);
  p('M-10 12 L-5 11 0 13 6 11 10 12 6 16 0 18 -7 16Z',dead?ink:red);
  if(!dead)p('M-8 12 L-2 14 6 12 3 15 -1 16Z','#ff6d39');
  c.restore();
  p('M-11 10 Q-10 15 -6 18 L-6 11Z M11 10 Q10 15 6 18 L6 11Z',white,1.15);
  p('M-9 8 L-5 4 0 6 5 4 9 8 6 11 0 12 -6 11Z',copper,1.65);
  p('M-8 8 L-5 5 1 7 5 5 7 7 -2 9Z',gold);
  p('M-6 8 L-2 9 -2 11 -5 10Z M6 8 L2 9 2 11 5 10Z',ink);
  c.translate(0,voice*3.9);
  p('M-6 18 L0 20 7 17 4 23 -1 25 -5 23Z',copper,1.45);
  p('M-5 19 L0 20 5 18 0 22Z',gold);c.restore();
  if(stun)for(let j=0;j<3;j++){let a=t*4+j*Math.PI*2/3;oval(Math.cos(a)*16,-90+4*Math.sin(a),2.5,2.5,light,.95)}
  c.restore();c.restore();
}

function bChiyou(s,t){ if(MYTH_INK)return trialChiyou(c,s,t); const f=s.face||1,fx=s.flinch>0,st=s.st,run=st==='run'||st==='charge'||st==='rush'||st==='wind',dead=st==='dead',cl=s.clone;const AR=fx?'#7a2a1a':'#2a2622',AR2=fx?'#b04a30':'#4a4238',BZ=fx?'#e0a060':'#a8823e';
 c.save();c.scale(f,1);c.lineCap='round';const k=run?Math.sin(t*20)*7:0;
 c.fillStyle='#7a1f17';c.beginPath();c.moveTo(-14,-40);c.quadraticCurveTo(-36,-10,-30+Math.sin(t*4)*4,30);c.lineTo(-8,24);c.closePath();c.fill();
 const W5=[['ge',-2.6],['mao',-2.2],['ji',-1.8],['fu',-2.95]];
 for(let i=0;i<4;i++){const a=W5[i][1]+Math.sin(t*2+i)*.06+(st==='weapons'?-.3:0),sx=-12,sy=-34,hx=sx+Math.cos(a)*30,hy=sy+Math.sin(a)*30;stroke2(sx,sy,(sx+hx)/2,(sy+hy)/2+4,hx,hy,6,4.5,AR2);cyWeapon(hx,hy,a,W5[i][0])}
 stroke2(-10,22,-14-k,36,-16-k*1.4,46,10,7,AR);stroke2(10,22,14+k,36,16+k*1.4,46,10,7,AR);c.fillStyle=INK;for(const x of[-16-k*1.4,16+k*1.4]){c.beginPath();c.ellipse(x+3,47,8,3.4,0,0,TAU);c.fill()}
 c.fillStyle=lgrad(0,-44,0,24,[[0,AR2],[1,AR]]);c.beginPath();c.moveTo(-20,-40);c.quadraticCurveTo(0,-48,20,-40);c.lineTo(16,22);c.lineTo(-16,22);c.closePath();c.fill();
 if (MYTH_INK) {
   c.save(); c.clip(); c.globalCompositeOperation = 'source-atop';
   mythEdge('#130e0b',2);
   poly([-19,-39, -16,-29, 0,-18, 16,-29, 19,-39, 8,-42, 0,-35, -8,-42], AR);
   for(const sd of [-1,1]) {
     c.save(); c.scale(sd,1);
     poly([1,-33,9,-39,17,-36,13,-30,1,-22], BZ);
     poly([3,-32,10,-37,15,-35,7,-33,6,-28], AR);
     poly([2,-18,15,-26,15,-21,2,-14], AR2);
     poly([2,-9,15,-17,15,-12,2,-5], AR2);
     poly([2,0,15,-8,15,-3,2,4], AR2);
     c.restore();
   }
   c.restore();
 }
 c.strokeStyle='rgba(200,170,110,.45)';c.lineWidth=1;for(let r=0;r<5;r++)for(let i=0;i<4;i++){c.beginPath();c.rect(-14+i*7,-34+r*10,6,8);c.stroke()}
 c.fillStyle='#7a281e';c.fillRect(-17,8,34,6);
 if (MYTH_INK) {
   c.save(); c.globalCompositeOperation = 'source-atop';
   poly([-5,7, 0,4, 5,7, 5,13, 0,17, -5,13], BZ);
   poly([-3,10, 0,7, 3,10, 0,14], AR);
   c.restore();
 }
 for(let i=0;i<4;i++){const a=-.9+i*.38+Math.sin(t*2+i+2)*.06+(st==='weapons'?-.3:0),sx=12,sy=-34,hx=sx+Math.cos(a)*30,hy=sy+Math.sin(a)*30;stroke2(sx,sy,(sx+hx)/2,(sy+hy)/2+4,hx,hy,6,4.5,AR);cyWeapon(hx,hy,a,['jian','mao','ge','fu'][i])}
 c.save();c.translate(2,-58);c.rotate(run?.2:0);
 for(const sd of[-1,1]){c.strokeStyle=BZ;c.lineWidth=5;c.beginPath();c.moveTo(sd*9,-8);c.quadraticCurveTo(sd*26,-16,sd*22,-32);c.stroke();c.strokeStyle='rgba(60,40,20,.6)';c.lineWidth=1;c.stroke()}
 c.fillStyle=lgrad(0,-16,0,16,[[0,'#d8b878'],[.5,BZ],[1,'#5e4420']]);c.beginPath();c.moveTo(-13,-12);c.quadraticCurveTo(0,-18,13,-12);c.lineTo(14,6);c.quadraticCurveTo(8,16,0,17);c.quadraticCurveTo(-8,16,-14,6);c.closePath();c.fill();
 c.fillStyle='#3a3a3a';c.beginPath();c.moveTo(-13,-12);c.quadraticCurveTo(0,-18,13,-12);c.lineTo(13,-5);c.quadraticCurveTo(0,-9,-13,-5);c.closePath();c.fill();c.fillStyle='rgba(200,200,200,.5)';for(const x of[-8,0,8]){c.beginPath();c.arc(x,-9,1.2,0,TAU);c.fill()}
 if (MYTH_INK) {
   c.save(); c.globalCompositeOperation = 'source-atop';
   for(const sd of [-1,1]) {
     c.save(); c.scale(sd,1);
     poly([1,-6,12,-5,11,3,2,3], '#211913');
     poly([1,-7,13,-6,11,-3,2,-1], '#e0bd74');
     poly([3,4, 13,1, 11,7, 7,10, 9,5], '#47301a');
     c.restore();
   }
   poly([0,-10,-3,-6,0,6,3,-6], '#d8b878');
   c.restore();
 }
 if(!dead){mEye(-5,-1,3,1.7,.2,true);mEye(6,-1,3,1.7,-.2,true)}c.fillStyle='#2a1408';c.beginPath();c.ellipse(1,9,6,run?3:1.6,0,0,TAU);c.fill();fangs([-3,5],8,4,'#efe6d3');
 c.strokeStyle='rgba(60,40,20,.7)';c.lineWidth=1;huiWen(-4,3,.5);c.restore();
 if(st==='stun')stunStars(2,-84,t);c.restore()}
function cyWeapon(x,y,a,k){c.save();c.translate(x,y);c.rotate(a+Math.PI/2);c.strokeStyle='#3a2414';c.lineWidth=2;c.beginPath();c.moveTo(0,8);c.lineTo(0,-26);c.stroke();c.fillStyle='#b8c0c4';c.strokeStyle='rgba(28,25,21,.7)';c.lineWidth=.7;
 if(k==='mao'){c.beginPath();c.moveTo(0,-36);c.lineTo(3,-26);c.lineTo(-3,-26);c.closePath();c.fill();c.stroke()}
 else if(k==='ge'){c.beginPath();c.moveTo(0,-24);c.lineTo(12,-26);c.lineTo(12,-22);c.lineTo(0,-21);c.closePath();c.fill();c.stroke()}
 else if(k==='ji'){c.beginPath();c.moveTo(0,-34);c.lineTo(2.5,-26);c.lineTo(-2.5,-26);c.closePath();c.fill();c.beginPath();c.moveTo(0,-25);c.lineTo(10,-27);c.lineTo(10,-23);c.closePath();c.fill()}
 else if(k==='fu'){c.beginPath();c.moveTo(0,-26);c.quadraticCurveTo(10,-32,11,-22);c.quadraticCurveTo(8,-18,0,-20);c.closePath();c.fill();c.stroke()}
 else{c.fillRect(-1.5,-38,3,14);c.strokeRect(-1.5,-38,3,14)}c.restore()}
function crow(x,y,sz,col,t){c.save();c.translate(x,y);c.scale(sz/10,sz/10);c.fillStyle=col;c.beginPath();c.ellipse(0,0,6,4,-.2,0,TAU);c.fill();c.beginPath();c.arc(5,-3,2.6,0,TAU);c.fill();c.beginPath();c.moveTo(7,-3.5);c.lineTo(10.5,-2.6);c.lineTo(7,-1.8);c.fill();
 const fl=Math.sin(t*8)*.4;c.beginPath();c.moveTo(-1,-2);c.quadraticCurveTo(-4,-10-fl*4,-9,-8-fl*3);c.quadraticCurveTo(-6,-4,-4,-1);c.fill();c.beginPath();c.moveTo(-5,0);c.lineTo(-10,3);c.lineTo(-6,2);c.fill();
 c.strokeStyle=col;c.lineWidth=.9;for(const k of[-2,0,2]){c.beginPath();c.moveTo(k,3);c.lineTo(k-1,8);c.stroke()}c.restore()}
function bHuoya(s,t){const f=s.face||1,dr=s.st==='drop',fl=Math.sin(t*10);c.save();c.scale(f,1);c.lineCap='round';glow(0,0,dr?28:18,'rgba(255,130,50,.45)');
 for(const sd of[-1,1]){c.save();c.translate(sd*2,-2);c.scale(sd,1);c.rotate(-.5-fl*.5);c.fillStyle='#1c1410';c.beginPath();c.moveTo(0,-2);c.quadraticCurveTo(12,-14,24,-10);c.lineTo(18,-5);c.lineTo(24,-2);c.lineTo(16,2);c.quadraticCurveTo(8,3,0,3);c.closePath();c.fill();
  c.strokeStyle='rgba(255,140,50,.9)';c.lineWidth=1.6;c.beginPath();c.moveTo(12,-12);c.quadraticCurveTo(20,-13,24,-10);c.lineTo(18,-5);c.stroke();c.restore()}
 c.fillStyle='#1c1410';c.beginPath();c.ellipse(0,0,8,6,-.2,0,TAU);c.fill();c.beginPath();c.arc(7,-5,4.5,0,TAU);c.fill();c.fillStyle='#3a2a20';c.beginPath();c.moveTo(10,-6);c.lineTo(16,-4);c.lineTo(10,-3);c.fill();
 for(let i=0;i<3;i++){const h=6+Math.sin(t*14+i)*2;c.fillStyle='rgba(255,150,50,.85)';c.beginPath();c.moveTo(-6,1+i*1.5);c.quadraticCurveTo(-10-h,i*2-2,-12-h,3+i*2);c.quadraticCurveTo(-9,4+i,-6,3+i*1.5);c.fill()}
 mEye(8,-5.5,1.8,1.2,0,true);if(dr){c.fillStyle='#ffd27a';c.beginPath();c.arc(0,9,3,0,TAU);c.fill()}c.restore()}
function bLeiniao(s,t){const f=s.face||1,call=s.st==='call',fl=call?-.9:Math.sin(t*9)*.45;c.save();c.scale(f,1);c.lineCap='round';
 if(call)glow(0,-6,30,'rgba(170,210,255,.6)');
 for(const sd of[-1,1]){c.save();c.translate(sd*3,-2);c.scale(sd,1);c.rotate(fl);c.fillStyle=lgrad(0,0,28,0,[[0,'#1b2226'],[1,'#4a5a66']]);c.beginPath();c.moveTo(0,-2);c.quadraticCurveTo(12,-16,28,-14);c.lineTo(22,-8);c.lineTo(30,-6);c.lineTo(22,-1);c.lineTo(27,3);c.quadraticCurveTo(12,4,0,4);c.closePath();c.fill();c.restore()}
 // 尾：折线如电
 c.strokeStyle=call?'#dff0ff':'#1b2226';c.lineWidth=2.4;for(const k of[-1,0,1]){c.beginPath();c.moveTo(-6,4);c.lineTo(-12+k*3,10);c.lineTo(-9+k*4,14);c.lineTo(-16+k*5,22);c.stroke()}
 c.fillStyle=lgrad(0,-10,0,8,[[0,'#1b2226'],[1,'#3d4c55']]);c.beginPath();c.ellipse(0,0,9,7,-.2,0,TAU);c.fill();
 c.beginPath();c.arc(8,-7,5.5,0,TAU);c.fill();c.fillStyle=GOLD;c.beginPath();c.moveTo(12,-8);c.lineTo(19,-6);c.lineTo(12,-4.5);c.fill();
 for(let i=0;i<3;i++)tuft(6+i*1.5,-11,-1.9-i*.25,7,2.4,'#1b2226',.2);
 mEye(9.5,-7.5,2,1.4,0,call);
 if(call)for(let k=0;k<3;k++){const r=rng(((t*20)|0)+k*13);c.strokeStyle='rgba(220,240,255,.95)';c.lineWidth=1.3;c.beginPath();let x=(r()-.5)*20,y=-20+r()*10;c.moveTo(x,y);for(let j=0;j<4;j++){x+=(r()-.5)*14;y+=r()*8;c.lineTo(x,y)}c.stroke()}
 c.restore()}
function bXingtian(s,t){const b=s.b||{shield:1,axe:1},f=s.face||1,fx=s.flinch>0,st=s.st,dead=st==='dead';
 const D=fx?'#5a1a12':'#1d1611',SK=fx?'#c05a40':'#8e5c3a',SK2=fx?'#7a2a1a':'#5a3622';
 const run=st==='run',wind=st==='chop'||st==='throw',down=st==='chopped',air=st==='air'||st==='leap',stun=st==='stun',hasAxe=b.axe!==0&&!dead,hasSh=b.shield!==0;
 const sway=Math.sin(t*2.4)*2,lean=run?.18:down?.14:wind?-.1:0,rk=run?Math.sin(t*20):0;
 c.save();c.scale(f,1);c.lineCap='round';
 // 腿
 const lk=air?-8:0;stroke2(-9,20,-14+rk*6,34+lk,-16-rk*8,48+lk,13,9,D);stroke2(9,20,14-rk*6,34+lk,16+rk*8,48+lk,13,9,D);
 c.fillStyle=INK;for(const x of[-16-rk*8,16+rk*8]){c.beginPath();c.ellipse(x+3,49+lk,8,3.5,0,0,TAU);c.fill()}
 c.save();c.rotate(lean);
 // 远侧手臂和戚
 const aa=wind?-1.05:down?2.15:air?-.7:run?-.5:stun?.9:-.3+Math.sin(t*2)*.05;
 const shx=-24,shy=-34,hx=shx+Math.cos(aa-Math.PI/2)*30,hy=shy+Math.sin(aa-Math.PI/2)*30;
 stroke2(shx,shy,(shx+hx)/2-6,(shy+hy)/2+4,hx,hy,14,10,SK2);
 const axeFront=down;const drawAxe=()=>{if(hasAxe){c.save();c.translate(hx,hy);c.rotate(aa);qiAxe(52,1,false);c.restore()}c.fillStyle=SK2;c.beginPath();c.arc(hx,hy,5.5,0,TAU);c.fill()};if(!axeFront)drawAxe();
 // 腰下的裙甲
 const fl=Math.sin(t*5)*3;c.fillStyle=lgrad(0,16,0,36,[[0,'#3a2a1e'],[1,'#1a1410']]);c.beginPath();c.moveTo(-17,16);c.lineTo(17,16);c.lineTo(20+fl,36);c.lineTo(6,32);c.lineTo(0,38);c.lineTo(-6,32);c.lineTo(-20-fl,36);c.closePath();c.fill();
 c.strokeStyle='rgba(200,170,110,.5)';c.lineWidth=1;for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(i*6,18);c.lineTo(i*7.5,34);c.stroke()}
 // 躯干：赤膊，斜方肌连到断颈，肩宽腰收
 c.fillStyle=lgrad(-24,-46,24,20,[[0,SK2],[.45,SK],[1,SK2]]);c.beginPath();c.moveTo(-31,-35);c.bezierCurveTo(-24,-45,-12,-46,-9,-44);c.lineTo(9,-44);c.bezierCurveTo(12,-46,24,-45,31,-35);c.bezierCurveTo(35,-27,27,-15,20,-5);c.bezierCurveTo(16,5,16,12,17,18);c.lineTo(-17,18);c.bezierCurveTo(-16,12,-16,5,-20,-5);c.bezierCurveTo(-27,-15,-35,-27,-31,-35);c.fill();
 for(const sd of[-1,1]){c.fillStyle=sd>0?SK:SK2;c.beginPath();c.ellipse(sd*27,-33,9,10,sd*.35,0,TAU);c.fill()}
 c.strokeStyle='rgba(40,22,12,.6)';c.lineWidth=1.4;c.beginPath();c.moveTo(-21,-31);c.quadraticCurveTo(-13,-13,-1,-15);c.moveTo(21,-31);c.quadraticCurveTo(13,-13,1,-15);c.moveTo(-8,-8);c.quadraticCurveTo(-9,4,-7,13);c.moveTo(8,-8);c.quadraticCurveTo(9,4,7,13);c.stroke();
 c.lineWidth=1;c.beginPath();c.moveTo(-14,-42);c.quadraticCurveTo(-20,-38,-24,-34);c.moveTo(14,-42);c.quadraticCurveTo(20,-38,24,-34);c.stroke();
 // 腰带
 c.fillStyle='#7a281e';c.fillRect(-18,14,36,6);c.fillStyle=GOLD;c.beginPath();c.arc(0,17,3,0,TAU);c.fill();const sf=Math.sin(t*4)*4;stroke2(-14,18,-26,26+sf,-30,40+sf,4,1.4,'#7a281e');
 // 断颈：无首，红气往上冒
 c.fillStyle='#3a0d08';c.beginPath();c.ellipse(0,-43,11,4.5,0,0,TAU);c.fill();c.fillStyle='#b3392b';c.beginPath();c.ellipse(0,-43.5,8,2.8,0,0,TAU);c.fill();
 if(!dead)for(let i=0;i<3;i++){const k=(t*.45+i/3)%1,x0=(i-1)*5,sw=Math.sin(t*2+i*2)*7;c.globalAlpha=(1-k)*.7;brushP(qPts(x0,-46,x0+sw,-58-k*12,x0-sw*.7,-70-k*24),W_TAPER(4.5,.5),'#b3392b')}c.globalAlpha=1;
 // 以乳为目
 if(!dead){for(const x of[-10,10]){mEye(x,-22,6.4,3.4,0,true,false)}c.strokeStyle=D;c.lineWidth=2.6;c.beginPath();c.moveTo(-17,-31);c.lineTo(-4,-26);c.moveTo(17,-31);c.lineTo(4,-26);c.stroke()}
 else{c.strokeStyle=D;c.lineWidth=1.8;for(const x of[-10,10]){c.beginPath();c.moveTo(x-5,-24);c.lineTo(x+5,-20);c.moveTo(x+5,-24);c.lineTo(x-5,-20);c.stroke()}}
 // 以脐为口
 const mo=wind||air||st==='intro'?1:down||run?.6:.25+Math.abs(Math.sin(t*3))*.15;c.fillStyle='#2a0a06';c.beginPath();c.ellipse(0,3,7,2+mo*5,0,0,TAU);c.fill();c.fillStyle='#efe6d3';for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(i*2.6-1,3-2-mo*4);c.lineTo(i*2.6,3+.5-mo*2.5);c.lineTo(i*2.6+1,3-2-mo*4);c.fill();c.beginPath();c.moveTo(i*2.6-1,3+2+mo*4);c.lineTo(i*2.6,3-.5+mo*2.5);c.lineTo(i*2.6+1,3+2+mo*4);c.fill()}
 // 近侧手臂和干
 const sx2=26,sy2=-33,dropped=stun&&hasSh,hx2=run?38:stun?28:34,hy2=run?-14:stun?4:-8;stroke2(sx2,sy2,sx2+12,(sy2+hy2)/2,hx2,hy2,14,10,SK);
 if(hasSh&&!dropped){c.save();c.translate(hx2+8,hy2-4);c.rotate(run?.12:Math.sin(t*2)*.04);if(b.bonk>0)c.translate(-3,0);xtShield();c.restore()}
 c.fillStyle=SK;c.beginPath();c.arc(hx2,hy2,5.5,0,TAU);c.fill();
 if(axeFront)drawAxe();
 c.restore();
 if(dropped){c.save();c.translate(40,44);c.rotate(1.45);xtShield();c.restore()}
 if(stun)stunStars(0,-62,t);
 c.restore()}
function xtShield(){c.fillStyle=lgrad(-10,-24,10,24,[[0,'#3a2418'],[.5,'#241610'],[1,'#120c08']]);c.beginPath();c.moveTo(-9,-26);c.quadraticCurveTo(4,-30,12,-22);c.lineTo(14,20);c.quadraticCurveTo(4,30,-9,24);c.quadraticCurveTo(-13,0,-9,-26);c.fill();
 c.strokeStyle='#b3392b';c.lineWidth=2.4;c.stroke();c.fillStyle=GOLD;for(let i=0;i<5;i++){c.beginPath();c.arc(-7,-18+i*9.5,1.5,0,TAU);c.arc(11,-16+i*8.5,1.5,0,TAU);c.fill()}
 c.fillStyle='#b3392b';c.beginPath();c.arc(2,0,8,0,TAU);c.fill();c.strokeStyle=GOLD;c.lineWidth=1.3;huiWen(1,-1,.8)}
function qiAxe(L,s,fr){c.save();c.scale(s,s);c.lineCap='round';c.strokeStyle='#3a2414';c.lineWidth=4;c.beginPath();c.moveTo(0,12);c.lineTo(0,-L);c.stroke();c.strokeStyle='#b3392b';c.lineWidth=4.6;c.beginPath();c.moveTo(0,-L+20);c.lineTo(0,-L+26);c.stroke();
 c.fillStyle=fr?GOLD:lgrad(0,-L-18,30,-L+26,[[0,'#e2d09a'],[.5,'#a3864c'],[1,'#5c4626']]);c.beginPath();c.moveTo(1,-L-2);c.lineTo(12,-L-8);c.quadraticCurveTo(20,-L-14,25,-L-22);c.quadraticCurveTo(36,-L+2,25,-L+28);c.quadraticCurveTo(19,-L+20,12,-L+18);c.lineTo(1,-L+14);c.closePath();c.fill();
 c.strokeStyle='rgba(28,25,21,.9)';c.lineWidth=1.2;c.stroke();c.strokeStyle='rgba(255,248,225,.85)';c.lineWidth=1.6;c.beginPath();c.moveTo(25,-L-20);c.quadraticCurveTo(34,-L+2,25,-L+26);c.stroke();
 c.strokeStyle='rgba(28,25,21,.75)';c.lineWidth=1;c.beginPath();c.arc(13,-L+4,4.5,0,TAU);c.stroke();huiWen(12,-L+3,.7);
 c.strokeStyle='#b3392b';c.lineWidth=1.4;for(let i=0;i<3;i++){c.beginPath();c.moveTo(-1,-L+16);c.quadraticCurveTo(-6-i*2,-L+24,-4-i*3,-L+34+i*2);c.stroke()}c.restore()}
