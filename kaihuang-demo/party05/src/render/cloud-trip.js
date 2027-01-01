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
  // 舟艏借腾蛇、尾帆用云渡台的金羽。船壳、甲板、缆带各自随风起落。
  function ship(c,g,t,p,i,art){
    c.save();c.translate((p-.5)*35,5+Math.sin(t*2.45)*4-7*Math.sin(PI*p));c.rotate(.014*Math.cos(t*2.4));
    const col=accent[i],timber='#462b26',gold='#f1c467';
    bloom(c,-35,72,182,53,col+'8a');
    for(let j=0;j<13;j++){
      const h=(t*1.6+j*.127)%1;
      const x=-72-h*209,y=50+(j%6)*4+Math.sin(h*5+j)*5;
      c.globalAlpha=(1-h)*.64;
      line(c,col,1+j%3,x,y,x-56,y+Math.sin(h*7+j)*6)
    }
    c.globalAlpha=1;
    for(const sign of [-1,1]){
      const x=sign*133,Y=34;
      c.save();c.translate(x,Y);c.rotate(.36+.14*Math.sin(5*t+sign));
      line(c,'#ffc56a',1.4,0,0,0,29);bolt(c,0,26,4,'#c3351c');
      for(let r=-2;r<=2;r++)line(c,r%2?'#ea5325':'#8e2019',2,r,30,r*1.8+3,49-r*r);
      c.restore()
    }
    c.beginPath();c.moveTo(-173,-1);c.quadraticCurveTo(-153,60,-79,69);c.quadraticCurveTo(76,83,128,54);
    c.quadraticCurveTo(162,33,174,-12);c.lineTo(0,-37);c.closePath();
    c.fillStyle=grad(c,-7,74,'#74472d','#321c16','#733719','#2c151b');c.fill();c.lineWidth=3;c.strokeStyle='#26191b';c.stroke();
    for(let n=0;n<3;n++){
      const h=50+8*n;
      line(c,n===1?'#381820':'#b87937',n===1?5:2,-160,16,-112,h-9,-62,h,63,h,113,h-9,159,12)
    }
    // 后舷，金羽和双股飘带。
    c.save();c.translate(-135,0);c.rotate(.08*Math.sin(t*2.3));
    for(const sign of [-1,1]){
      for(let k=0;k<22;k++){
        const x=-(k+1)*5,y=-53+k*.56+Math.sin(k*.37-5*t+sign)*7+sign*6;
        line(c,sign>0?'#942b20':'#d14824',5-k*.15,x,y,x+6,y-1+Math.sin(k*.37-5*t+sign-PI/2)*2.5)
      }
    }
    if(art.prop){
      c.scale(-1,1);
      line(c,'#5e3418',8,-1,-29,0,-13,17,-17,26,-32);
      line(c,gold,2,-2,-29,0,-13,17,-17,26,-32);
      c.drawImage(art.prop,1088,2,358,222,-43,-123,151,94)
    }
    c.restore();
    line(c,timber,6,-134,-22,-99,-54,100,-54,134,-22);
    line(c,gold,1.6,-134,-25,-99,-56,100,-56,134,-25);
    for(let j=-2;j<=2;j++){
      const x=j*48;
      line(c,timber,6,x,-34,x,-56);bolt(c,x,-56,3.4,gold)
    }
    c.save();c.beginPath();c.moveTo(-163,0);c.lineTo(-103,-43);c.lineTo(102,-43);
    c.lineTo(161,-2);c.lineTo(113,43);c.lineTo(-112,43);c.closePath();
    c.fillStyle='#855739';c.fill();c.lineWidth=9;c.strokeStyle='#452621';c.stroke();c.lineWidth=4;c.strokeStyle=gold;c.stroke();
    c.clip();
    if(art.wood)c.drawImage(art.wood,90,art.wood.naturalHeight*.39,1057,285,-164,-43,328,88);
    else for(let j=-4;j<=4;j++)line(c,timber,1,-164,j*11,164,j*11);
    c.restore();
    for(const x of [-135,134]){
      line(c,'#593424',8,x,17,x,-30);line(c,gold,1.6,x-2,17,x-2,-30);
      bolt(c,x,-32,7,col);bloom(c,x,-32,18,19,col+'ad')
    }
    passengers(c,g,t);
    // 舷侧的镶边与龙首始终在最前，契兽贴着木栏内侧落脚。
    for(const [k,z] of [['#3c241c',10],[gold,6],['#733524',3]])
      line(c,k,z,-164,-2,-117,42,-58,46,56,46,118,42,161,-4);
    for(let j=-3;j<=3;j++){
      const x=j*32,y=58-Math.abs(j*j)*.7;
      line(c,'#87572c',5,x-9,y+8,x-15,y-4,x-5,y-4,x,y+3,x+5,y-4,x+15,y-4,x+9,y+8);
      bolt(c,x,y,j?3.4:8,j?gold:col)
    }
    if(art.prop){
      c.save();c.translate(135,-22);c.beginPath();c.moveTo(-17,9);c.lineTo(-5,-50);c.lineTo(89,-50);
      c.lineTo(89,33);c.lineTo(18,34);c.lineTo(6,20);c.closePath();c.clip();
      c.drawImage(art.prop,364,364,357,298,-27,-50,111,92);c.restore();
      line(c,'#533220',13,129,24,142,9,163,10,172,-2);
      line(c,gold,2.6,129,23,142,9,163,10,172,-2);
      line(c,'#874527',8,152,9,146,-4,126,-10);
      line(c,gold,1.5,152,9,146,-4,126,-10);
      bolt(c,146,-4,5,col)
    }
    bloom(c,1,59,25,17,col+'b0');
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
