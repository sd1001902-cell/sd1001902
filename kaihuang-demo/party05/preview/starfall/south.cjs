'use strict';
// 南缘三路、废车道与坑心的地表。所有尺寸沿用 habitat.js 的图集坐标。
module.exports=async function south({c,load,plate,shade,gradient,line,rect,dot,random,sat,createCanvas}){
  const relics=await load('relics');
  const stamps=[[0,0,520,505],[550,0,410,505],[987,0,549,505],
    [55,505,405,519],[544,505,414,519],[976,505,560,519]].map(([x,y,w,h])=>{
    const a=createCanvas(w,h),b=a.getContext('2d');
    b.drawImage(relics,x,y,w,h,0,0,w,h);
    const im=b.getImageData(0,0,w,h),d=im.data;
    for(let i=3;i<d.length;i+=4)d[i]=255*sat((d[i]-30)/200);
    b.putImageData(im,0,0);return a
  });
  function sprite(k,x,y,w,flip=0){
    const pic=stamps[k],h=w*pic.height/pic.width;
    c.save();c.translate(x,y);if(flip)c.scale(-1,1);
    shade(1,0,w*.55,w*.14,'#0b0f1cd9');
    c.drawImage(pic,-w*[.41,.51,.5,.5,.54,.59][k],-h*[.888,.895,.893,.89,.91,.853][k],w,h);
    c.restore()
  }
  // 沿遗迹原路按弧长采样，每点保留朝向。三条路各有不同的脚下参照物。
  function road(nodes){
    const pts=[];let d=0,px=nodes[0][0],py=nodes[0][1];
    for(let i=0;i<nodes.length-1;i++){
      const a=nodes[i-1]||nodes[i],b=nodes[i],z=nodes[i+1],e=nodes[i+2]||z;
      const curve=(j,t)=>b[j]+.5*t*((z[j]-a[j])+t*(2*a[j]-5*b[j]+4*z[j]-e[j]+t*(-a[j]+3*b[j]-3*z[j]+e[j])));
      const count=Math.ceil(Math.hypot(z[0]-b[0],z[1]-b[1])*2);
      for(let n=0;n<count;n++){
        const t=n/count,x=curve(0,t),y=curve(1,t);
        d+=Math.hypot(x-px,y-py);
        if(d>=pts.length){
          const th=Math.atan2(curve(1,t+.01)-y,curve(0,t+.01)-x);
          pts.push([x,y,Math.sin(th),-Math.cos(th)])
        }
        px=x;py=y
      }
    }
    return pts
  }
  const avenue=road([[466,922],[447,1118],[448,1249],[495,1427],[624,1537],[847,1702]]);
  const oldRoad=road([[1240,1750],[1498,1717],[1625,1617],[1764,1488],[1791,1334],[1812,1163],[1748,1044],[1647,900]]);
  const shrine=road([[833,1811],[524,1788],[368,1693],[234,1577],[190,1310],[220,1087],[380,863]]);
  // 断续的车辙、石径。分多次低透明度描边，边缘的光照跟随日照。
  function ruts(points,ix,intensity,width){
    c.save();c.lineJoin='round';c.lineCap='round';
    for(const [offset,w,col,alpha] of [[0,width*1.9,'#412535',.12],[0,width,'#482e2b',.34],
      [-.38,width*.4,'#231f28',.5],[.55,width*.17,'#ffe7a6',.63]]){
      for(let i=0;i<points.length-1;i+=4){
        const dim=sat(i/46)*sat((points.length-i)/46)*(.6+.3*Math.sin(i*.034)+.19*random());
        c.globalAlpha=alpha*dim*intensity;
        const seg=points.slice(i,i+5).map(([x,y,n,m],j)=>{
          const r=ix+offset*width+Math.sin((i+j)*.096)*.43+Math.cos((i+j)*.031)*1.2;
          return [x+n*r,y+m*r]
        });
        line(seg,col,w)
      }
    }
    c.restore()
  }
  for(const r of [-10.5,10.5])ruts(oldRoad,r,1,2.2);
  for(const r of [-6.5,6.5])ruts(avenue,r,.6,1.6);
  for(const [i,[x,y,n,m]] of shrine.entries()){
    if(i%6!==0||random()<.13)continue;
    c.save();c.translate(x,y);c.rotate(Math.atan2(m,n)+.09*random()-.045);
    c.globalAlpha=.51*sat(i/107)*sat((shrine.length-i)/98);
    const dx=random()*6-3;
    for(let k=-1;k<=1;k++){
      if(random()<.09)continue;
      const a=dx+k*11;
      rect(a-5.5,-2.7,11,6,'#271e25');rect(a-5.3,-2.4,10.5,5.2,random()>.4?'#766851':'#797363');
      rect(a-5.2,-2.3,10,.65,'#a49a7f')
    }
    c.restore()
  }
  const pavement=await load('avenue');
  for(const [i,[x,y,n,m]] of avenue.entries()){
    c.save();c.translate(x,y);c.rotate(Math.atan2(m,n));
    const t=i%184,source=t<92?t:183-t,sz=pavement.height/92;
    c.globalAlpha=.76*sat(i/84)*sat((avenue.length-i)/95);
    c.drawImage(pavement,0,source*sz,pavement.width,sz,-59,-.7,118,1.55);
    c.restore()
  }
  for(const r of [-46.5,46.5])ruts(avenue,r,.84,2.2);
  // 星台上留出四晶与光束的完整机制面。平台外圈以刻度与镶嵌星点标示位置。
  await plate('waystation',1789,1320,275,236);
  await plate('hall',1024,1114,416,285);
  await plate('plaza',1024,1796,570,353);
  await plate('altar',190,1305,273,256);
  const deck=await load('deck');
  c.save();
  // 临崖栈道是纵向铺板，桥墩和垂索都在通行线外。
  for(const x of [669,777]){
    rect(x,1127,7,265,'#251d26');
    for(let y=1135;y<=1395;y+=42){
      rect(x-5,y,18,5,'#211829');rect(x-5,y+.33,18,3.2,'#664437');
      line([[x-5,y+.58],[x+13,y+.58]],'#9f7953',.49);
      for(const r of [-3,11])dot(x+r,y+1.67,.6,.5,'#211624')
    }
  }
  for(let j=0;j<2;j++){
    c.save();c.translate(676,1260+j*130);c.rotate(-Math.PI/2);
    c.drawImage(deck,0,0,130,100);c.restore()
  }
  rect(676,1130,100,260,gradient(676,0,776,0,['#22152599','#43223710','#2013357e']));
  for(const x of [675,777]){
    rect(x-2,1129,4,262,'#362125');rect(x-1,1129,1,262,'#cd8d56');
    for(let j=0;j<=6;j++){
      const y=1130+260*j/6;
      if(j<6){
        line([[x,y-12],[x,y+32]],'#2e1820',3.8);
        line([[x-.42,y-12],[x-.42,y+32]],'#b78954',1.4)
      }
      rect(x-3.2,y-16,6.4,17,'#2e1c23');rect(x-2.35,y-16,3,16,'#875132');
      for(const a of [5,9,14]){
        rect(x-3.6,y-a,7.2,1.5,'#2b1923');rect(x-3.4,y-a-.23,6.9,.77,'#bc9564')
      }
      dot(x,y-16,4,2.5,'#39212b');dot(x,y-17,3,2,'#dfae65');
      dot(x,y-18,1.3,.83,'#ffe198')
    }
  }
  c.restore();
  // 观星殿前向北的石阶，每级接缝留出一枚铜钉。
  const stone=await load('slate');
  for(let i=0;i<17;i++){
    const y=922+i*5.75,w=47+i*.38;
    c.drawImage(stone,52+24*i,112+46*i,930,45,1024-w,y,w*2,6);
    rect(1024-w,y,w*2,6,gradient(0,y,0,y+6,['#a7c4c8b0','#27516577','#182d465a','#11101ad6']));
    line([[1024-w,y+.34],[1024+w,y+.34]],'#aaa685ba',.33);
    for(let j=0;j<4;j++){
      const a=1024-w+7+((i*3+j*23)%77);
      line([[a,y],[a-.5,y+2],[a+.4,y+2.4],[a-1.1,y+5.9]],'#16172790',.45)
    }
    for(const sign of [-1,1]){
      const a=1024+sign*16,b=1024+sign*19;
      line([[a,y],[b,y+2.88],[a,y+5.75]],'#ccb77d',.39);
      dot(a,y+2.88,.67,.53,'#f1c865')
    }
    for(const x of [1024-w+1,1024+w-4]){
      rect(x,y,3,5.75,'#594744');rect(x+.7,y,1.1,5.3,'#cca56b')
    }
    if(i%2)dot(1024,y+2,1.45,.84,'#b29666')
  }
  await plate('seal',1024,835,325,199);
  c.save();c.translate(1024,835);c.scale(1,.62);
  function orbit(r,color,width){
    c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.lineWidth=width;c.strokeStyle=color;c.stroke()
  }
  orbit(138,'#15172e',8);orbit(138,'#70563c',6.8);orbit(137,'#9fa1ac',.6);orbit(141,'#efc275',1.16);
  orbit(135,'#e7b85b',.98);orbit(133.4,'#362842',1.13);orbit(130.1,'#78cde891',.7);
  for(let i=0;i<120;i++){
    c.rotate(Math.PI/60);
    const key=i%5===4;
    rect(-.46,136,.92,key?4.4:2,key?'#fff9bd':'#c69c6d');
    if(!key)continue;
    dot(0,137,3.8,3.8,'#3d3041');dot(0,137,2.8,2.8,'#cea560');dot(0,137,1.7,1.7,'#4791b2')
  }
  c.restore();
  // 浑仪下的悬臂底座与星环相接，星台战斗圈的范围仍由导航与机制决定。
  for(const x of [902,1146]){
    for(let h=0;h<15;h+=3){
      dot(x,805-h,21,11,h%2?'#77654d':'#34374b');
      dot(x,804-h,21,11,h%2?'#534a45':'#242638')
    }
    dot(x,790,20.5,10.6,'#c6a05d');dot(x,790,19.1,9.4,'#353048')
  }
  // 遗迹剪影布在外沿，禁止在场地中央布置大型遮挡物。
  const trim=[
    [8,1024,1566,150],[9,959,1586,42],[9,1090,1586,42,1],
    [3,929,1947,27],[3,1119,1947,27],[6,974,1968,80],[6,1087,1947,70,1],
    [3,675,1130,22],[3,777,1130,22],[3,675,1390,22],[3,777,1390,22],
    [10,970,999,24],[10,1078,999,24],[10,971,928,22],[10,1077,928,22],
    [7,902,795,49],[7,1146,795,49,1],[10,883,843,25],[10,1165,843,25],
    [6,124,1199,121],[6,268,1187,88,1],[9,361,1257,42],[9,534,1220,42,1],
    [8,464,985,100],[6,1409,1822,78],[9,1695,1230,41]
  ];
  return {sprite,trim}
};
