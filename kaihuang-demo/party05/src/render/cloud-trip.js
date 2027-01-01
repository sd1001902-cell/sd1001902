// 天倾墟 · 云渡。飞舟的队形和脚点在甲板局部坐标内，绘制不改单位或行军方向。
const khCloudTrip=(()=>{
  const ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
  const accent=['','','#7affee','#ffc258','#8ec7ff'];
  const grad=(c,y,Y,...colors)=>{
    const a=c.createLinearGradient(0,y,0,Y);
    colors.forEach((col,i)=>a.addColorStop(i/(colors.length-1),col));return a
  };
  const line=(c,col,w,...a)=>{
    c.beginPath();c.moveTo(a[0],a[1]);
    for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);
    c.strokeStyle=col;c.lineWidth=w;c.stroke()
  };
  const oval=(c,x,y,w,h,col)=>{
    c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);c.fillStyle=col;c.fill()
  };
  const bloom=(c,x,y,w,h,col)=>{
    c.save();c.translate(x,y);c.scale(w,h);
    const a=c.createRadialGradient(0,0,0,0,0,1);
    a.addColorStop(0,col);a.addColorStop(1,col.slice(0,7)+'00');
    c.fillStyle=a;c.fillRect(-1,-1,2,2);c.restore()
  };
  function sprite(c,img,id,x,y,w,flip=false){
    if(!img)return;
    const a=img.naturalWidth/4,b=img.naturalHeight/3;
    c.save();c.translate(x,y);if(flip)c.scale(-1,1);
    c.drawImage(img,id%4*a+2,(id>>2)*b+2,a-4,b-4,-w/2,-w*.942,w,w);c.restore()
  }
  // 云海下沉，石岛、瀑布、火星与近景残柱分别按景深经过镜头。
  function sky(c,w,t,p,i,art){
    c.fillStyle=grad(c,-200,200,'#254259','#4e7785','#162839');c.fillRect(-w,-200,w*2,400);
    if(art.sky){
      const width=Math.max(948,w*2+165);
      c.drawImage(art.sky,-width*.5+(p-.5)*-132,-262+24*p,width,580)
    }
    const high=['','','#113c4566','#8b2219cf','#201c47a6'][i];
    const low=['','','#17677149','#ff580544','#346b9e42'][i];
    c.fillStyle=grad(c,-200,200,high,low,'#10263485');c.fillRect(-w,-200,w*2,400);
    for(let j=-2;j<4;j++){
      const x=j*272-(p-.5)*346,y=-97+(j%2)*26;
      if(Math.abs(x)>w+180)continue;
      const hue=i===3?'#ff9b37':'#b0e2ff';
      bloom(c,x,y,172,100,hue+'45');
      c.save();c.globalAlpha=.42;
      sprite(c,art.prop,[6,0,7,i===4?6:1,0,6][j+2],x,y+53,103+17*(j%2),j%2===0);
      c.restore();
      bloom(c,x,y+54,165,38,i===3?'#e68a59a7':'#93bfcea8')
    }
    if(i===4){
      const glow=Math.max(0,1-Math.abs(t-3.18)*3.8)+.68*Math.max(0,1-Math.abs(t-3.49)*6);
      if(glow>0){
        c.save();c.globalAlpha=glow;const x=156-p*48;
        bloom(c,x,-142,214,150,'#91ddffa8');
        for(const [col,r] of [['#46abff70',10],['#dcfcff',2.3]]){
          line(c,col,r,x-28,-220,x-7,-172,x+21,-147,x+1,-143,x+25,-112,x+43,-54);
          line(c,col,r*.51,x+17,-145,x+42,-164,x+61,-168,x+78,-188)
        }
        c.restore()
      }
    }
  }
  function cascade(c,x,y,t,i,h,w){
    const hot=i===3;
    c.save();c.translate(x,y);c.scale(w*.025,(hot?1:-1)*h/240);
    const a=grad(c,0,232,...(hot?['#ffcf53','#ff5608','#e63b137c','#d8460800']:['#c0fffb','#4beddca6','#64b4ff65','#82ccff00']));
    for(let j=-6;j<=6;j++){
      const x=j*3.1,y=8*Math.sin(t*4+j*.51)-6;
      c.beginPath();c.moveTo(x*.55,y);
      c.bezierCurveTo(x*1.35,17,x*.72,85,x*1.4+6*Math.sin(j),234);
      c.strokeStyle=a;c.lineWidth=3+Math.cos(j*4+t)*1.4;c.stroke()
    }
    for(let n=0;n<42;n++){
      const k=(t*(.38+n%4*.037)+n*.741)%1,u=(n*13%41-20)*(.72+k*.93),v=k*210;
      c.globalAlpha=(1-k)*.84;
      line(c,n%2?'#fffee9':accent[i],.6+n%4*.48,u,v,u+u*.075,v+5+n%5*3)
    }
    c.restore();bloom(c,x,y,w*1.4,w*.55,accent[i]+'c0')
  }
  function island(c,x,y,s,t,i,j,art){
    c.save();c.translate(x,y+Math.sin(t*.75+j)*3);c.scale(s,s);
    const hot=i===3,hue=accent[i],mirror=j%2===0;
    if(mirror)c.scale(-1,1);
    const variant=(j+3)%4;
    // 碎岩从原图集的松根石簇取景，翻作下缘。岛顶为目的地的原地坪。
    oval(c,0,6,110,29,'#37343a');
    if(art.prop){
      for(const n of [-1,1,0]){
        c.save();c.translate(n*53,n?6:24);c.scale(1,-1);c.rotate(.15*n);
        c.drawImage(art.prop,364,220,358,140,-74,n?-42:-57,148,n?61:75);c.restore()
      }
    }
    bloom(c,0,62,172,85,hot?'#c95f347c':'#53718bdd');
    c.save();c.beginPath();c.ellipse(0,-6,124,27,0,0,TAU);c.clip();
    c.fillStyle='#31313a';c.fillRect(-125,-34,250,56);
    if(art.rock){
      const W=art.rock.naturalWidth,H=art.rock.naturalHeight;
      c.drawImage(art.rock,W*.08,H*.37,W*.84,H*.53,-125,-34,250,56)
    }
    c.restore();
    if(i===2){
      if(variant%2===0){
        sprite(c,art.prop,variant===2?6:7,3,-8,145);
        sprite(c,art.prop,1,64,12,86,true)
      }else{
        sprite(c,art.prop,variant===1?1:7,-44,-3,137,true);
        sprite(c,art.prop,4,49,18,142);
        cascade(c,46,-29,t,i,221,27)
      }
    }else if(hot){
      sprite(c,art.prop,[10,11,9,10][variant],38,-9,136);
      if(variant%2===0){
        sprite(c,art.prop,8,-43,8,138);
        bloom(c,-42,-83,97,82,'#ff7a1366')
      }else{
        sprite(c,art.prop,8,-27,-14,102);
        cascade(c,-28,12,t,i,218,32);
        oval(c,-28,9,21,4,'#ff9c1b');
        bloom(c,-28,0,76,55,'#ff5d1ead')
      }
    }else{
      sprite(c,art.prop,1,-22,4,163,variant===3);
      sprite(c,art.prop,[11,10,1,6][variant],61,10,variant===2?79:108,true);
      if(variant%2===0)sprite(c,art.prop,1,-65,8,81,true)
    }
    bloom(c,18,-8,87,28,hue+'3d');c.restore()
  }
  function spark(c,t,p,i,w){
    for(let j=0;j<57;j++){
      const k=(t*(.17+j%5*.012)+j*.618)%1;
      const x=((j*77.65+4800-1330*p)%(2*w+90))-w-45,y=205-k*435;
      c.globalAlpha=Math.sin(k*PI)*.82;
      if(i===3)oval(c,x,y,1.1+j%3*.4,1.8+j%5*.5,j%3?'#ff9d32':'#ffe7ae');
      else line(c,i===2?'#b6fff4':'#c6deff',1,x,y,x+2+j%4,y+(i===2?9:-9))
    }
    c.globalAlpha=1
  }
  const seats=[[-91,-19,1],[49,-18,-1],[-45,-16,1],[96,-15,-1],[4,-13,1],
    [-67,9,-1],[72,11,1],[-21,13,1],[26,18,-1],[-112,20,1]];
  function passengers(c,g,t){
    const crew=g.party.filter(u=>u!==g.player);
    crew.splice(7,0,g.player);
    for(const [i,u] of crew.entries()){
      const [x,y,dir]=seats[i];
      oval(c,x,y,17,5,'#110d13a8');
      if(u===g.player){
        c.beginPath();c.ellipse(x,y,17,6,0,0,TAU);c.lineWidth=1.8;c.strokeStyle='#ffe599';c.stroke()
      }
      drawHuman(c,x,y,heroLook(u),{s:.78,dir,mv:0,t:t+u.id*.43,passive:true,noShadow:true})
    }
    let j=0;
    function spot(){
      const x=[-69,72,-98,100,44,-37,4,119,-121,23][j++%10];
      oval(c,x,35,10,3,'#110d13a8');return x
    }
    for(const u of crew){
      if(u.pet)drawDy(c,spot(),35,'tiangou',{s:.47*(u.pet.sz||1),dir:1,t:t+j*.7});
      for(const a of u.wl?.beasts||[])if(a.k==='qi')khWlCanvas.still(c,spot(),35,u,a,.54,{dir:1,t:t+j*.7})
    }
  }
  function bolt(c,x,y,r,col){
    oval(c,x,y,r+1,r+1,'#271a1b');oval(c,x,y,r,r,'#bb8037');
    oval(c,x,y-1,r*.72,r*.72,col)
  }
  // 从同一条舷线放样。龙骨、舷板与两端的铜包角共用曲率，云纹金线嵌入木面。
  const paths=new Map();
  function pattern(d){
    if(!paths.has(d))paths.set(d,new Path2D(d));
    return paths.get(d)
  }
  function paint(c,d,f,edge,w=1){
    const a=pattern(d);
    if(f){c.fillStyle=f;c.fill(a)}
    if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke(a)}
  }
  function edging(c,d,w,brass){
    paint(c,d,null,'#301918',w+2.4);
    paint(c,d,null,brass,w);
    c.save();c.translate(0,-w*.28);paint(c,d,null,'#ffedacbe',.85);c.restore()
  }
  const sheer='M-191 -50 C-166 -36 -163 13 -113 33 C-64 52 68 52 113 32 C163 10 158 -56 215 -82';
  const keel=' C199 -65 210 -21 181 16 C143 67 83 77 5 79 C-105 81 -174 60 -191 -50';
  const deck='M-173 -20 Q-140 -52 -85 -46 Q-4 -43 86 -46 Q142 -49 177 -33 C164 23 108 50 0 50 C-95 50 -161 33 -173 -20Z';
  function planks(c,art,shape,y,h){
    c.save();c.clip(pattern(shape));
    c.fillStyle='#734634';c.fillRect(-216,y,435,h);
    if(art.wood){
      const a=art.wood;
      c.drawImage(a,76,a.naturalHeight*.39,1098,a.naturalHeight*.55,-216,y,435,h)
    }
    c.fillStyle=grad(c,y,y+h,'#2b0e0e99','#c3784019','#340f0b55');c.fillRect(-216,y,435,h);
    c.restore()
  }
  // 舟尾根座与金羽一起摇摆。双绶从铜箍内穿出。
  function tail(c,art,t,metal){
    c.save();c.translate(-164,-30);c.rotate(.048*Math.sin(t*2.3));
    for(const sign of [-1,1]){
      const y=k=>4-k*.08+Math.sin(k*.086-5*t+sign)*5+sign*(5+.05*k);
      c.beginPath();c.moveTo(6,y(0));
      for(let k=0;k<=88;k+=4)c.lineTo(-k,y(k)-3+k*.031);
      for(let k=88;k>=0;k-=4)c.lineTo(-k,y(k)+3-k*.031);
      c.closePath();c.fillStyle=sign>0?'#952b20':'#db4c27';c.fill()
    }
    if(art.prop){
      c.save();c.scale(-1,1);
      c.drawImage(art.prop,1088,2,358,222,-32,-78,112,70);
      c.restore()
    }
    paint(c,'M-30 -25 C-14 -10 -2 -20 11 -16 Q26 -11 17 3 L9 21 L-12 13Z',metal,'#392016',2);
    paint(c,'M-24 -17 C-6 -9 6 -20 15 -9 Q19 -4 14 2 L0 7 Q-21 -4 -24 -17Z','#285054','#fdde8a',1.5);
    cloud(c,-4,-6,.49,.16,metal);
    c.restore()
  }
  function bulwark(c,art,metal){
    const rail='M-168 -18 Q-149 -61 -90 -59 Q0 -55 93 -59 Q147 -62 173 -32';
    paint(c,'M-177 -32 Q-143 -60 -85 -43 Q70 -39 179 -48 L166 4 L-163 12Z','#392321');
    for(const x of [-135,-90,-45,0,45,90,135]){
      const y=Math.abs(x)>110?-51:-59;
      line(c,'#2c1814',8,x,y,x,1);line(c,'#8a4c2a',5,x,y,x,1);
      line(c,'#d4924f',1.1,x-2,y,x-2,0);
      bolt(c,x,y-1,4,'#ffd980')
    }
    edging(c,rail,5,metal);paint(c,rail,null,'#692e14',2.4);
    planks(c,art,deck,-52,105);
    paint(c,deck,null,metal,3);
    // 甲板后舷的绳栏垂度和柱脚一致。
    for(let x=-90;x<90;x+=45){
      c.save();c.translate(x,-56);paint(c,'M0 0 Q22 18 45 0',null,'#ae7d49',1.6);c.restore()
    }
  }
  function cloud(c,x,y,s,a,metal){
    c.save();c.translate(x,y);c.rotate(a);c.scale(s,Math.abs(s));
    const d='M-33 4 C-22 6 -21 -6 -10 -4 C-4 -17 15 -11 12 0 C9 8 -2 5 1 -1 Q3 -5 7 -2 M-26 7 C-12 6 -14 -4 -6 0 M9 6 Q16 4 16 -2 Q24 1 33 -7 Q26 6 9 6';
    paint(c,d,null,'#351a12',3.4);
    paint(c,d,null,metal,1.8);
    c.restore()
  }
  function clasp(c,x,y,r,col,metal){
    c.save();c.translate(x,y);c.scale(r/10,r/10);
    oval(c,0,0,12,12,'#261514');oval(c,0,0,11,11,metal);
    oval(c,0,0,8,8,'#45281b');oval(c,0,0,6.6,6.6,'#174043');
    oval(c,0,-1,5.6,5,col);oval(c,-1.8,-3,2,1.4,'#fffbd9');
    bloom(c,0,0,20,20,col+'65');c.restore()
  }
  function side(c,art,metal,col){
    // 同一块木壳沿船脊从尾羽底座一路收至艏尖。
    const shell=sheer+keel+'Z';
    planks(c,art,shell,-85,166);
    c.save();c.clip(pattern(shell));
    paint(c,shell,grad(c,-61,81,'#ffb54844','#57240d77','#ab511a55','#250e0ad9'));
    for(let n=0;n<5;n++){
      c.save();c.translate(0,n*6+6);c.scale(1-n*.023,1);
      paint(c,sheer,null,'#1f110eb5',1.8);c.translate(0,1.4);
      paint(c,sheer,null,'#ec934888',.85);c.restore()
    }
    c.restore();
    edging(c,'M215 -82'+keel,5,metal);
    edging(c,'M-169 3 C-140 63 -54 67 0 68 C68 69 142 60 177 9',1.2,metal);
    for(const sign of [1,-1]){
      c.save();c.scale(sign,1);
      paint(c,'M6 54 Q51 59 98 49 Q84 64 43 66 L13 66Z','#234141','#b6773b',1.2);
      cloud(c,49,59,.82,-.062,metal);
      for(const [x,y] of [[88,55],[108,49],[125,41]]){
        c.save();c.translate(x,y);c.rotate(-.39);
        edging(c,'M0 -10 Q-1 1 -6 9',3,metal);
        bolt(c,-1,0,2.2,'#f2cf74');c.restore()
      }
      c.restore()
    }
    // 铸铜包角贴在弧形木板上，内嵌青碧如意卷，端部收为上挑的金叶。
    const prow='M104 42 C163 22 157 -58 215 -82 C188 -59 215 -28 164 25 C142 46 122 48 104 42Z';
    paint(c,prow,metal,'#311a0d',1.9);
    paint(c,'M118 41 C174 12 158 -43 201 -69 C188 -53 198 -17 163 18 Q143 39 118 41Z',
      grad(c,-55,39,'#713014','#bc642f','#582714','#943e1e'),'#533017',1.6);
    paint(c,'M133 34 C171 10 163 -32 193 -57 C180 -30 201 -17 166 4 C173 -10 166 21 133 34Z','#21413e','#d8974d',1.4);
    cloud(c,178,-24,.91,-1.13,metal);
    paint(c,'M-183 -35 C-163 -10 -162 13 -128 35 C-158 35 -178 2 -183 -35Z','#345150',metal,2);
    edging(c,'M-179 -20 Q-174 -15 -167 -21',3,metal);
    cloud(c,-164,-4,-.64,.98,metal);
    edging(c,sheer,5,metal);
    paint(c,sheer,null,'#78351b',1.7);
    for(const [x,y,tilt] of [[150,19,-.72],[-149,19,.72],[0,62,0]]){
      c.save();c.translate(x,y);c.rotate(tilt);
      paint(c,'M-26 -2 Q-15 0 -11 -8 Q-10 -13 -5 -11 Q0 -17 5 -11 Q10 -13 11 -8 Q15 0 26 -2 Q14 6 10 5 Q8 10 4 10 L0 14 L-4 10 Q-8 10 -10 5 Q-14 6 -26 -2Z',metal,'#472615',1.5);
      for(const j of [-1,1])bolt(c,j*12,0,1.8,'#f7db8e');
      clasp(c,0,0,x?7:10,col,metal);c.restore()
    }
    paint(c,'M175 -41 Q199 -48 215 -82 C192 -71 175 -59 175 -41Z',metal,'#58361d',1.5);
    paint(c,'M178 -46 Q194 -65 207 -73 Q204 -62 178 -46Z','#845122','#fbedac');
    edging(c,'M179 -48 Q186 -42 196 -45',3.4,metal);
    bolt(c,188,-45,2.9,'#ffe699')
  }
  function ship(c,g,t,p,i,art){
    c.save();c.translate((p-.5)*35,5+Math.sin(t*2.45)*4-7*Math.sin(PI*p));c.rotate(.014*Math.cos(t*2.4));
    c.lineCap='round';c.lineJoin='round';
    const col=accent[i],metal=c.createLinearGradient(-193,-48,214,24);
    ['#8c4927','#eab763','#ad632b','#fbdd88','#965225','#eac46f','#9e5c2e','#ffe7a6','#be7638','#f9d680'].forEach((a,j)=>metal.addColorStop(j/9,a));
    bloom(c,-35,72,182,53,col+'8a');
    for(let j=0;j<13;j++){
      const h=(t*1.6+j*.127)%1,x=-72-h*209,y=50+(j%6)*4+Math.sin(h*5+j)*5;
      c.globalAlpha=(1-h)*.64;line(c,col,1+j%3,x,y,x-56,y+Math.sin(h*7+j)*6)
    }
    c.globalAlpha=1;
    for(const sign of [-1,1]){
      c.save();c.translate(sign*149,22);c.rotate(.2+.13*Math.sin(5*t+sign));
      line(c,'#ffc56a',1.4,0,0,0,43);bolt(c,0,42,4,'#c3351c');
      for(let r=-2;r<=2;r++)line(c,r%2?'#ea5325':'#8e2019',2,r,46,r*1.8+3,61-r*r);
      c.restore()
    }
    tail(c,art,t,metal);
    bulwark(c,art,metal);
    passengers(c,g,t);
    side(c,art,metal,col);
    c.restore()
  }
  function draw(c,g,al){
    const q=g.crownTransfer,i=q.dest.id,t=clamp(q.t+((al??1)-1)*TICK,0,q.duration);
    const p=ease((t-.9)/(q.duration-1.8)),edge=Math.min(t,q.duration-t);
    const art={prop:khVistaPic(g,'props'),sky:khVistaPic(g,'void'),wood:khVistaPic(g,'plate3'),
      rock:khVistaPic(g,'plate'+[,,5,9,16][i])};
    const s=LH/400,w=LW/s*.5;
    c.save();c.translate(LW*.5,LH*.5);c.scale(s,s);
    if(edge>.62){
      sky(c,w,t,p,i,art);
      for(let j=-2;j<=3;j++){
        const x=(j-.5)*433+(.5-p)*1338;
        if(Math.abs(x)<w+148)island(c,x,-35+Math.sin(j*8)*42,.74+Math.cos(j*3)*.14,t,i,j,art)
      }
      for(const k of [0,1]){
        const x=(k-p)*1950+(k?297:-297);
        if(Math.abs(x)<w+179)sprite(c,art.prop,2,x,108,321,!k)
      }
      spark(c,t,p,i,w);ship(c,g,t,p,i,art);
      for(let j=0;j<4;j++){
        const x=j*770+506-p*3330;
        if(Math.abs(x)<w+172){
          sprite(c,art.prop,[1,10,1,i===3?8:6][j],x,335,244,j%2===0);
          bloom(c,x,204,210,95,i===3?'#d44b225f':'#31769f56')
        }
      }
    }
    // 迁队时刻在完全遮镜区间内，避免旧岸残像、瞬移和重复队伍。
    const a=ease(edge/.41)*ease((.99-edge)/.37);
    if(a>0){
      c.globalAlpha=a;
      if(art.sky)c.drawImage(art.sky,-w-(1-a)*135,-280,2*w+144,592);
      else{c.fillStyle='#456c85';c.fillRect(-w,-201,2*w,402)}
      for(let j=-2;j<=2;j++)
        bloom(c,j*w*.57+(a-.5)*123,-47+Math.sin(j*7+t)*72,w*.68,169,'#a5dce886')
    }
    c.restore()
  }
  function map(c,g,m){
    const tr=g.crownTransfer,p=ease((tr.t-.9)/(tr.duration-1.8)),col=accent[tr.dest.id];
    const w=m.w+6,h=m.h+6,b=h-21;
    c.save();c.translate(m.x-3,m.y-3);
    c.beginPath();c.roundRect(0,0,w,h,6);c.fillStyle='#101828';c.fill();c.lineWidth=1.2;c.strokeStyle='#c5ac71';c.stroke();c.clip();
    const img=khVistaPic(g,'void');
    if(img)c.drawImage(img,1,1,w-2,b);
    const x=11+(w-22)*p,y=b*.62-11*Math.sin(p*PI);
    c.beginPath();
    for(let j=0;j<=16;j++)c.lineTo(11+(w-22)*j/16,b*.62-11*Math.sin(j*PI/16));
    c.setLineDash([3,3]);c.lineWidth=1.7;c.strokeStyle='#e9c784';c.stroke();c.setLineDash([]);
    for(const X of [11,w-11])bolt(c,X,b*.62,3.6,'#622f23');
    bolt(c,x,y,5.6,col);
    txt(c,tr.dest.n,w*.5,h-10,'700 11px '+FONTS,'#f1e6cd','center',2);c.restore()
  }
  return {draw,map}
})();
function cloudTripDraw(c,g,al){khCloudTrip.draw(c,g,al)}
function cloudTripMap(c,g,m){khCloudTrip.map(c,g,m)}
