/* 玄冥寒髓、朱雀翎羽、九霄雷环。贴图按需生成一次，低画质也保留轮廓。
   冰刺使用非叠加的灰蓝切面，最多一个小范围辉光。所有尺寸都是游戏画布上的逻辑尺寸。 */
const khOrMagicDraw=(()=>{
  const art=new Map(),sat=x=>Math.max(0,Math.min(1,x));
  function sprite(id){
    if(art.has(id))return art.get(id);
    const dims={ice:[176,92],chip:[32,14],star:[28,30],mist:[180,86],wing:[96,88],bird:[92,144],head:[80,68],scale:[34,30]};
    const [w,h]=dims[id],cv=mkCv(w*2,h*2),c=cv.getContext('2d');
    c.scale(2,2);c.translate(w/2,h/2);c.lineJoin=c.lineCap='round';
    function poly(path,col,width,stroke){
      const p=new Path2D(path);
      if(col){c.fillStyle=col;c.fill(p)}
      if(width){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p)}
    }
    const ink='#1f2034';
    if(id==='ice'){
      c.translate(78,0);
      for(const dir of [-1,1]){
        c.save();c.scale(1,dir);
        poly('M-23 0L-86 -16L-145 -34L-116 -10L-150 -17L-124 -2Z','#496983',2,'#203549');
        poly('M-23 0L-86 -16L-145 -34L-93 -7Z','#82abc0',1.3,'#bcd6de');
        poly('M-145 -34L-116 -10L-94 -7Z','#58758e');
        poly('M-150 -17L-124 -2L-92 0Z','#90afbf',1,'#bed4df');
        c.restore()
      }
      poly('M0 0L-89 -23L-112 -18L-137 0L-113 18L-90 23Z','#355472',4,'#172d45');
      poly('M0 0L-89 -23L-112 -18L-137 0L-113 18L-90 23Z','#537c99',1.6,'#bfd6e2');
      poly('M0 0L-89 -23L-102 -9Z','#c1d6de');
      poly('M0 0L-102 -9L-84 0Z','#7bacc6');
      poly('M0 0L-84 0L-90 23Z','#476f94');
      poly('M0 0L-64 11L-90 23Z','#89b1c6');
      poly('M-89 -23L-102 -9L-112 -18L-137 0L-84 0L-102 -9Z','#335575');
      poly('M-89 -23L-112 -18L-102 -9Z','#78a0b8');
      poly('M-137 0L-113 18L-84 0Z','#2c4769');
      poly('M-113 18L-90 23L-84 0Z','#78a7bb');
      poly('M-107 -8L-81 -3L-10 0L-81 3L-107 8L-119 0Z','#a0c5d8');
      poly('M-122 0L-98 -3L0 0L-98 3Z','#d6e7ea');
      poly('M-112 -18L-84 0L-113 18M-89 -23L-84 0L-90 23M-138 0L0 0',null,1.05,'#d2e2e9')
    }else if(id==='chip'){
      poly('M-14 1L-7 -5L14 0L-6 5Z','#45688a',.8,'#aac7d5');
      poly('M-14 1L-7 -5L14 0L-5 -1Z','#c1d9e0');poly('M-5 -1L14 0L-6 5Z','#7daac3')
    }else if(id==='star'){
      poly('M0 -14L2 -2L10 0L2 2L0 14L-2 2L-10 0L-2 -2Z','#cee4ed')
    }else if(id==='mist'){
      c.scale(1,.47);const fog=c.createRadialGradient(0,0,0,0,0,89);
      fog.addColorStop(0,'rgba(140,182,201,.49)');fog.addColorStop(.53,'rgba(86,146,179,.24)');fog.addColorStop(1,'rgba(58,112,158,0)');
      c.fillStyle=fog;c.fillRect(-90,-90,180,180)
    }else if(id==='wing'){
      c.translate(-42,0);
      poly('M0 0Q17 -26 45 -23Q71 -23 85 -40Q80 -16 57 -9L73 -12Q66 0 46 3L59 5Q46 17 32 15L40 21Q21 23 8 13L3 24Z','#833340',3,ink);
      poly('M0 0Q24 -29 47 -23Q71 -23 85 -40Q79 -26 59 -19Q26 -13 9 6Z','#daa05d');
      poly('M9 1Q29 -15 71 -20Q45 -6 33 -7L53 -6Q29 7 22 5L38 9L22 14Z','#b9563a',1,'#602c3a');
      poly('M6 3Q24 -9 43 -11Q31 -6 21 0L30 1L15 11Z','#f4c67f');
      poly('M54 -4Q76 -5 80 -12M42 10L60 10M33 23L43 27',null,1.8,'#d29a66')
    }else if(id==='bird'){
      poly('M-5 0C-4 25 -38 36 -35 55C-29 42 -4 36 -8 62L-2 51L5 69Q15 53 13 29Q30 33 38 47Q36 26 7 4Z','#933c3a',2,ink);
      poly('M-9 2Q0 18 -26 38Q-8 34 -3 22L1 54Q16 29 3 6L25 29L7 0Z','#d9844a');
      poly('M-14 -12Q-6 2 -11 14L0 28L12 10L9 -17L15 -20L7 -28Q1 -36 -13 -29L-24 -38L-18 -23L-27 -26Z','#b4463d',2.5,ink);
      poly('M-8 -7L1 16L9 -10L0 -5L-5 -16Z','#f1be68');
      poly('M6 -27L23 -22L10 -18L6 -20Z','#f4c07a',1.6,ink);
      poly('M-17 -25L3 -27L13 -23L1 -24L-8 -18Z','#ecad5f');poly('M-7 -23L6 -23L0 -19Z',ink)
    }else if(id==='head'){
      poly('M-3 -13L-22 -31L-16 -17L-35 -25L-20 -8L-37 -6L-23 3L-32 14L-12 10L3 26L12 18L30 18L35 6L27 -1L11 -3L6 -16Z','#544275',2.8,ink);
      poly('M-13 -11L-34 -25L-20 -22L-26 -32L-4 -14L7 -13L14 -7L26 -6L14 0L3 -1L-7 -7L-20 -6Z','#dfbd80',1.7,ink);
      poly('M-32 -4L-5 -4L-18 1L-1 2L-18 8Z','#9b83bc');
      poly('M-3 -5L12 0L5 5L-3 2Z','#c5dbeb',1.6,ink);
      poly('M10 11L30 10L24 15L17 14L5 16L-3 8Z','#aea1c9',1.5,ink);
      poly('M21 5Q16 2 9 14Q4 30 -14 22',null,1.5,'#d5b889');
      poly('M24 1L31 4L25 6Z',ink)
    }else{
      poly('M-14 -5L-6 -3L-11 -13L14 -2L8 8L-8 12L-3 4Z','#645389',1.7,ink);
      poly('M-8 -4L11 -2L5 4L-3 5L3 0Z','#ac9bca')
    }
    art.set(id,cv);return cv
  }
  function draw(c,id,x,y,w,h,alpha=1,angle=0){
    if(alpha<=0||!w||!h)return;
    c.save();c.translate(x,y);if(angle)c.rotate(angle);c.scale(w,h);c.globalAlpha*=sat(alpha);
    c.drawImage(sprite(id),-.5,-.5,1,1);c.restore()
  }
  function ice(c,q,z,t,low){
    const echo=q.kind==='echo';
    const [x,y]=W2S(q.fx,q.fy),dx=q.x-q.fx,dy=q.y-q.fy;
    const d=Math.hypot(dx,dy*KY),angle=d>1?Math.atan2(dy*KY,dx):q.face||0;
    const end=640*(d>1?d/Math.hypot(dx,dy):1);
    c.save();c.translate(x,y-(echo?29:40)*z);c.rotate(angle);c.scale(z,z);
    // 补刺遵循小鲲的原射线，不追踪玩家后来选中的目标。
    if(echo){
      const f=sat(t/.59),tip=end*f;
      draw(c,'ice',tip-31,0,65,30,.8*sat((1-f)*6));
      if(!low)draw(c,'chip',tip-72,3,21,5,.8*(1-f));
      c.restore();return
    }
    const hit=.36,s=sat((t+.016)/.14),fly=sat((t-.125)/(hit-.125));
    const launch=Math.min(148,d*.57),L=Math.min(139,Math.max(91,d*.45));
    const tip=t<=hit?launch+(d-launch)*fly*(.35+.65*fly):Math.min(end,d+(t-hit)*1120);
    if(!low&&t<.36){
      const f=1-t/.36;
      draw(c,'mist',49,0,102,75,.66*f);
      for(let i=0;i<5;i++){
        const a=i*TAU/5+4*t;
        draw(c,'star',48+Math.cos(a)*25*f,Math.sin(a)*44*f,9+6*f,10+8*f,.84*f,a*.25)
      }
    }
    if(t<.8){
      const fade=sat((.80-t)/.24)*sat(s*2),start=Math.max(28,tip-L-210),to=tip-L*.63;
      if(to>start){
        c.save();c.globalAlpha*=fade;
        for(let i=0;i<(low?1:4);i++){
          const h=[0,-10,12,5][i],a=start+(to-start)*[0,.3,.55,.7][i];
          c.lineWidth=i?1.15:2.2;c.strokeStyle=i?'#89aabb':'#b6d0da';c.beginPath();c.moveTo(a,h*.62);c.lineTo(to,h);c.stroke();
          if(!low)draw(c,'chip',a,h*1.2,13+i,6,.82,.16*Math.sin(i))
        }
        c.restore()
      }
      const size=L/139;
      if(!low)draw(c,'mist',tip-L*.57,0,183,82,.55*fade);
      draw(c,'ice',tip-78*size,0,176*size,92*(.17+.83*s),.97*fade);
      if(!low)for(const sign of [-1,1])draw(c,'chip',tip-L*.96,sign*(26+6*Math.sin(15*t)),25,7,.8*fade,-.34*sign)
    }
    const f=(t-hit)/.68;
    if(f>=0&&f<1){
      const a=1-(1-f)**3;
      if(!low)draw(c,'mist',d,0,153,102,.75*(1-f)**4);
      draw(c,'star',d,0,44,85,.78*sat(1-4*f),-.26);
      for(let i=0;i<(low?4:12);i++){
        const r=i*2.39996,len=(35+43*(.5+.5*Math.cos(8.17*i)))*a;
        draw(c,'chip',d+Math.cos(r)*len+18*a,Math.sin(r)*len+96*f*f-22*a,r%4*4+12,5+i%4,.88*sat((.96-f-.13*(i%3))/.43),r+f*2)
      }
    }
    c.restore()
  }
  function phoenix(c,q,z,t,low){
    if(t>1.06)return;
    const [x,y]=W2S(q.x,q.y),open=sat(t/.27),lift=1-(1-t/1.06)**2;
    c.save();c.translate(x,y-(18+75*lift)*z);c.scale(z,z);c.globalAlpha*=sat(t*16)*sat((1.06-t)*3.5);
    for(const k of [-1,1]){
      c.save();c.scale(k,1);c.translate(4,-5);c.rotate(-.88+.65*open-.41*Math.cos(t*9));
      const w=44+open*52;
      draw(c,'wing',w*.43,0,w,75,.95);c.restore();
      if(!low)for(let j=0;j<3;j++){
        c.save();c.translate(k*(14+j*15)*lift,12+lift*j*26);c.rotate(k*(.6-t*1.4));
        c.fillStyle=j===1?'#cb7b49':'#b9513d';c.beginPath();c.moveTo(0,-15);c.quadraticCurveTo(11,2,0,14);c.quadraticCurveTo(-9,0,0,-15);c.fill();c.restore()
      }
    }
    draw(c,'bird',0,2,82,128,.98);c.restore()
  }
  function dragon(c,q,z,t,low){
    const awake=q.kind==='awake';
    if(t>.94)return;
    if(awake){
      const [x,y]=W2S(q.px,q.py);
      draw(c,'head',x,y-(53+24*t)*z,59*z,54*z,.82*sat((.94-t)*2),-.24);return
    }
    // 只访问触发帧上实际命中的三个落点，单体时龙头在原地盘旋三击。
    const chain=q.chain?.length?q.chain:[[q.x,q.y,35]],first=chain[0];
    const [x,y]=W2S(q.px,q.py),[ex,ey]=W2S(first[0],first[1]);
    const dx=ex-x,dy=ey-y+(42-first[2])*z,L=Math.hypot(dx,dy),angle=Math.atan2(dy,dx);
    const f=sat(t/.38),a=sat(t*18)*sat((.94-t)*3);
    c.save();c.translate(x,y-42*z);c.rotate(angle);c.globalAlpha*=a;
    const rise=u=>-z*(38+17*Math.sin(u*9-t*12))*Math.sin(u*PI);
    for(let i=low?4:8;i>0;i--){
      const u=Math.max(0,f-i*19*z/Math.max(L,170*z)*(low?2:1));
      if(!u)continue;
      draw(c,'scale',L*u,rise(u),(40-i*1.54)*z,(31-1.45*i)*z,.94,Math.atan2(rise(u+.02)-rise(u),.02*L))
    }
    draw(c,'head',L*f,rise(f),78*z,67*z,1,Math.sin(t*22)*.16);c.restore();
    if(t<.25)return;
    for(let i=0;i<chain.length;i++){
      const u=(t-.25-i*.14)/.28;if(u<0||u>1)continue;
      const tr=chain[i],fr=chain[Math.max(0,i-1)],[bx,by]=W2S(tr[0],tr[1]),[ax,ay]=W2S(fr[0],fr[1]);
      c.save();c.translate(bx,by-tr[2]*z);c.globalAlpha*=a*(1-u);
      const same=fr[0]===tr[0]&&fr[1]===tr[1],sx=same?(i-1)*35*z:ax-bx,sy=same?-80*z:ay-by+(tr[2]-fr[2])*z;
      c.beginPath();c.moveTo(sx,sy);c.lineTo(.63*sx-9*z,.52*sy);c.lineTo(.43*sx+9*z,.56*sy);c.lineTo(0,0);
      c.lineWidth=6*z;c.strokeStyle='#61477c';c.stroke();c.lineWidth=2*z;c.strokeStyle='#dfc8ee';c.stroke();c.restore()
    }
  }
  return (c,g,q,z,age,low)=>{
    if(q.kind==='spike'||q.kind==='echo')ice(c,q,z,age,low);
    else if(q.kind==='phoenix')phoenix(c,q,z,age,low);
    else if(q.kind==='dragon'||q.kind==='awake')dragon(c,q,z,age,low)
  }
})();
