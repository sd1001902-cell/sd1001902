// 术士沿用法师的身形、步态和施法动作，另有自己的配色、兽骨兜帽、肩骨、魂灯和骨杖。
// 只认 look.wl，不碰其他职业的画法和缓存。玩家自己染过色的部位保留染色。
function wlDye(base,s){
  const cache=Object.create(null),turn=s?.v?((s.v%5)-2)*.05:0;
  return col=>{
    const from=base?base(col):col;
    if(typeof from!=='string'||from.length!==7||from[0]!=='#')return from;
    if(cache[from])return cache[from];
    const n=parseInt(from.slice(1),16),r=n>>16,g=(n>>8)&255,b=n&255,v=(r+2*g+b)/4;
    if(v<37)return cache[from]=from;
    const top=Math.max(r,g,b),sat=(top-Math.min(r,g,b))/top;
    let to;
    if(r>g*1.6&&r>b*1.2)to=[v*.52,v*1.42,v*1.02];            // 红绸换成幽绿
    else if(v>150&&(sat<.36||r>b))to=[v*1.0,v*.955,v*.83];      // 亮处是骨白
    else if(r>b+24)to=v>104?[v*.93,v*.98,v*.76]:[v*1.02,v*.84,v*1.12];  // 金边成旧骨，皮革成乌皮
    else to=[v*(.86+turn),v*.56,v*(1.36-turn)];               // 布面一律暗紫
    const mix=(x,y)=>Math.max(0,Math.min(255,Math.round(x*.85+y*.13)));
    return cache[from]='#'+(0x1000000+mix(to[0],r)*65536+mix(to[1],g)*256+mix(to[2],b)).toString(16).slice(1)
  }
}
// 兽骨兜帽。西陆是盘角，东土是立角加符纸。头部装备越好，角越长、骨面越全。
function wlHood(A,id,t,T,gem){
  const {P,L,E,G,X,east,low}=A,ink='#1c1526',rank=A.stage('head'),big=T?1:rank>0?.9:.78;
  const bone=low?'#e9dfc6':G(-30,-84,18,-20,'#fffbea','#efe4c8','#bfae92'),dim='#8c7d72';
  const cloth=low?'#4a3069':G(-58,-60,26,30,'#6f4c98','#4a3069','#271a3d'),deep='#1f1531';
  const sway=.02*Math.sin(t*1.7);
  A.part(A.item('head')?.vanityDye?'head':'');
  // 帽尖垂在脑后，跟着步子晃
  X(-46,-52,sway-.12*A.move,()=>{
    P('M16 -22Q-22 -30 -42 -8Q-58 10 -56 34Q-44 22 -32 24Q-38 44 -26 60Q-18 34 8 26Z',cloth,ink,2.8);
    if(!low)L('M-46 20Q-36 2 -10 -6M-30 44Q-24 26 -4 18','#8a68b4',1.6)
  });
  const horn=(x,y,k,flip,far)=>X(x,y,far?.12:0,()=>{
    if(east){
      P('M-9 6Q-20 -18 -12 -44Q-10 -58 -20 -72Q2 -62 4 -40Q4 -18 11 2Z',far?dim:bone,ink,2.6);
      P('M-13 -30Q-28 -36 -31 -52Q-20 -44 -10 -44Z',far?dim:bone,ink,2.2);
      if(!low)L('M-12 -20L1 -25M-10 -34L3 -38M-7 -48L1 -50',dim,1.7)
    }else{
      P('M8 6Q-6 -22 -34 -24Q-62 -22 -60 4Q-58 22 -40 22Q-50 12 -44 0Q-36 -10 -22 0Q-12 8 -8 14Z',far?dim:bone,ink,2.6);
      if(!low)L('M-14 -10L-19 2M-28 -18L-28 -4M-46 -16L-39 -4M-57 0L-45 2',dim,1.7)
    }
  },k*flip,k);
  horn(east?26:30,east?-52:-50,big*.86,east?-1:-.72,true);
  P('M-24 44L-46 49L-60 35Q-74 6 -62 -32Q-52 -64 -14 -70Q28 -76 48 -48Q56 -34 52 -14L48 10L41 -10L30 -22Q-8 -20 -27 -2Q-34 20 -24 44Z',cloth,ink,2.9);
  P('M-26 40Q-46 22 -38 -8Q-26 -28 26 -31L46 -14L48 4L39 -10L28 -19Q-10 -15 -26 0Q-31 20 -26 40Z',deep,ink,1.5);
  if(!low)L('M-55 24Q-64 0 -53 -28M-42 -48Q-18 -62 14 -61','#8f6dba',1.9);
  horn(east?-22:-30,east?-54:-48,big,1,false);
  // 骨面压在额前，眼窝里有一点幽火
  X(8,-40,.05,()=>{
    if(east){
      P('M-34 4Q-36 -14 -18 -20Q2 -26 24 -18Q40 -10 40 6L30 4L25 14L17 6L8 17L0 6L-9 13L-16 4L-26 10Z',bone,ink,2.4);
    }else{
      P('M-34 -2Q-32 -20 -8 -25Q18 -27 34 -12L56 2Q60 10 50 13L40 9L36 16L29 8L22 15L15 6Q-6 4 -20 10Z',bone,ink,2.4);
      if(!low)L('M36 -4L48 5M6 -23L2 -10',dim,1.6)
    }
    E(-9,-8,6.6,5.6,'#1b2a26',ink,1.2);E(east?18:16,-7,6.2,5.2,'#1b2a26',ink,1.2);
    E(-8.4,-7.6,3.3,3,'#8dffb4');E(east?18.6:16.6,-6.6,3,2.8,'#8dffb4');
    if(T||rank>2)gem(east?4:3,-19,east?9:8,'#57e092')
  });
  if(east)X(-37,-12,.08*Math.sin(t*2.2)-.16*A.move,()=>{
    P('M-7 0L6 -1L8 37L1 44L-6 37Z','#e9dfc6',ink,2);
    if(!low)L('M-1 6L0 33M-4 12L4 11M-4 21L5 20M-3 29L5 28','#2f8f63',1.9)
  });
  A.part('')
}
// 肩骨压在背向的一侧，魂灯挂在腰后。两样都离脸和武器手远。
function wlMarks(A,hx,hy){
  const {P,L,E,G,R,X,low,east}=A,t=A.time,ink='#1c1526',rank=A.stage('shoulder'),k=rank>2?1.06:rank?.94:.82;
  const bone=low?'#e4d9bf':G(-20,-22,8,18,'#fff6dc','#d9ccae','#9a8a76'),dim='#8c7d72',green='#7dffae';
  if(!A.form.shoulder)X(hx-37,hy+37,-.05+.03*(A.stride||0),()=>{
    if(east){
      P('M16 14Q-4 18 -22 6L-44 10L-34 -4L-54 -14L-34 -17L-44 -36L-20 -26L-16 -44L-2 -22Q14 -16 16 14Z',bone,ink,2.7);
      if(!low)L('M8 8Q-14 4 -40 -12M-2 -16L-30 -26',dim,1.8)
    }else{
      P('M18 12Q8 22 -8 17L-30 20Q-42 14 -40 2Q-48 -8 -38 -18Q-22 -32 0 -24Q18 -16 18 12Z',bone,ink,2.7);
      P('M-28 -20Q-50 -26 -52 -48Q-34 -40 -16 -28Z',bone,ink,2.4);
      P('M-6 -25Q-16 -44 -6 -60Q4 -42 10 -21Z',bone,ink,2.4);
      E(-24,-3,6.6,6.2,'#1b2a26',ink,1.2);E(-4,-5,5.8,5.6,'#1b2a26',ink,1.2);
      E(-23,-3,2.9,2.7,green);E(-3.4,-5,2.6,2.5,green);
      if(!low)L('M-34 13L-31 20M-26 13L-24 20M-18 12L-16 19',dim,1.7)
    }
  },k);
  // 腰灯的火跟着胸口那件套装换色
  const [glass,deep,flame,core]=[['#2c7a5c','#123c30',green,'#f4fff0'],['#2c7a5c','#0f2f2a',green,'#f4fff0'],['#2f6fa3','#10264a','#9fecff','#ffffff'],['#8a4a2a','#3a1430','#ffcb4e','#fffbe2']][A.form.chest||0];
  X(hx-31,hy+92,.12*Math.sin(t*2.1)-.24*A.move+.05*(A.stride||0),()=>{
    const pulse=.86+.14*Math.sin(t*4.3);
    L('M0 -10L0 7','#d9ccae',2.6);
    if(!low)E(0,26,31,31,R(0,26,31,flame+'88',flame+'30',flame+'00'));
    P('M-13 10L-6 4L7 4L14 10L11 40L5 46L-5 46L-11 40Z',low?glass:G(0,8,0,44,glass,deep),ink,2.5);
    P('M0 '+(12-3*pulse).toFixed(1)+'Q10 23 7 32Q4 39 0 39Q-5 39 -7 32Q-9 26 -3 22Z',flame,null);
    P('M0 25Q4 31 0 36Q-4 32 0 25Z',core,null);
    P('M-15 11L-7 2L8 2L16 11Z',bone,ink,2);P('M-11 40L11 40L7 47L0 53L-6 47Z',bone,ink,2);
    if(!low)L('M-7 11L-6 40M8 11L7 40','#d9ccae',1.5)
  },1.02)
}
// 骨杖。杖头是一只兽首骨，两角托着一团魂火。
function wlStaff(A,wand,flow,cast){
  A.part('');
  const {P,L,E,G,R,X,low,east}=A,ink='#1c1526';
  const bone=low?'#e4d9bf':G(-20,-118,18,-76,'#fff6dc','#dccfb2','#9c8b77'),wood=wand?'#42305c':'#4b3c4a',green='#7dffae';
  P('M-4 -70Q-8 -40 -3 -8Q-7 34 -3 70L-1 110L3 72Q0 34 4 -8Q0 -40 5 -70Z',wood,ink,2.4);
  if(!low)L('M-2 -58Q-4 -30 0 -8M-3 26Q-3 54 -1 86','#8a6fb0',1.5);
  P('M-7 -54L6 -58L7 -46L-5 -42ZM-6 18L6 15L6 23L-5 27Z',bone,ink,1.7);
  X(-1,-79,0,()=>{
    if(!low)E(1,-27+flow,27,27,R(1,-27+flow,27,'#7dffae77','#3fd08a33','#2f9f6c00'));
    P(east?'M-9 -4Q-28 -12 -27 -44Q-15 -34 -10 -20Z':'M-9 -4Q-34 -8 -32 -34Q-26 -50 -12 -48Q-22 -36 -17 -24Q-12 -16 -5 -16Z',bone,ink,2.2);
    P(east?'M9 -4Q28 -12 29 -44Q17 -34 10 -20Z':'M9 -4Q34 -8 33 -34Q27 -50 13 -48Q23 -36 18 -24Q13 -16 6 -16Z',bone,ink,2.2);
    P('M-12 -12Q0 -21 12 -12Q15 0 7 7L4 19L-4 19L-7 7Q-15 0 -12 -12Z',bone,ink,2.2);
    E(-5.4,-3,3.4,3.8,'#1b2a26');E(5.6,-3,3.4,3.8,'#1b2a26');
    E(-5.2,-3,1.5,1.7,green);E(5.8,-3,1.5,1.7,green);
    X(1,-28+flow,.05*flow,()=>{
      P('M0 13Q-12 11 -10 -2Q-8 -10 -3 -13Q-3 -20 2 -26Q3 -16 8 -11Q13 -3 10 5Q7 12 0 13Z',wand?'#4fe79a':'#58c994',ink,1.5);
      P('M0 9Q-6 5 -3 -3L1 -11Q7 -2 5 4Q3 9 0 9Z','#eafff0',null)
    },(wand?1:.82)+.26*cast)
  },wand?1.04:.9)
}
