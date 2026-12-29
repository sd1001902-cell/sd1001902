'use strict';
// 南缘三路、废车道与坑心的地表。所有尺寸沿用 habitat.js 的图集坐标。
module.exports=async function south({c,load,plate,field,M,gradient,line,rect,dot,sat,createCanvas}){
  await require('./roads.cjs')({c,load,field,M,sat,createCanvas});
  // 星台上留出四晶与光束的完整机制面。平台外圈以刻度与镶嵌星点标示位置。
  await plate('waystation',1789,1320,275,236);
  await plate('hall',1024,1114,416,285);
  await plate('plaza',1024,1796,570,353);
  await plate('altar',190,1305,273,256);
  const deck=await load('deck');
  c.save();
  // 左岸比右岸退得远。木板须压住两岸的实地，完整盖住通行带，不从桥下长出崖壁。
  const top=1082,bottom=1420,span=bottom-top,step=(span-6)/8;
  rect(676,top-5,100,6,gradient(0,top-5,0,top,['#1d152100','#1d1521c0']));
  rect(676,bottom,100,7,gradient(0,bottom,0,bottom+7,['#1d1521cf','#1d152100']));
  for(const x of [670,776]){
    for(let j=0;j<8;j++)c.drawImage(deck,350,8,77,291,x,top+step*j,6,step+1);
    rect(x,top,6,span,gradient(x,0,x+6,0,['#130f1ae8','#27131fba','#160e16dc']));
    for(let j=1;j<8;j++){
      const y=top+1+j*step;
      rect(x-5,y,16,5,'#211829');
      c.drawImage(deck,232,489,230,61,x-5,y+.28,16,3.45);
      line([[x-5,y+.58],[x+11,y+.58]],'#9f7953',.49);
      for(const r of [-3,9])dot(x+r,y+1.67,.6,.5,'#211624')
    }
  }
  // 保留中央星徽。两头取原画外侧的旧木板，铆钉带在桥口收边。
  c.save();c.translate(676,bottom);c.rotate(-Math.PI/2);
  let along=0;
  for(const [x,w,len] of [[0,531,47],[951,495,47],[84,1362,span-188],[84,447,47],[1038,498,47]]){
    c.drawImage(deck,x,0,w,1024,along,0,len,100);along+=len
  }
  c.restore();
  rect(676,top,100,span,gradient(676,0,776,0,['#22152599','#43223710','#2013357e']));
  for(const y of [top,bottom-5])c.drawImage(deck,0,300,1536,60,676,y,100,5);
  for(const x of [676,776]){
    rect(x-2,top,4,span,'#362125');rect(x-1,top,1,span,'#cd8d56');
    for(let j=0;j<=8;j++){
      const y=top+3+j*step;
      if(j<8){
        line([[x,y-12],[x,y+step-12]],'#2e1820',3.8);
        c.drawImage(deck,263,0,68,293,x-1.2,y-12,2.4,step)
      }
      rect(x-3.2,y-16,6.4,17,'#2e1c23');
      c.drawImage(deck,263,0,74,290,x-2.8,y-16,5.6,16);
      for(const a of [5,9,14])c.drawImage(deck,777,305,106,46,x-3.6,y-a,7.2,1.8);
      dot(x,y-16,4,2.5,'#241927');
      c.save();c.beginPath();c.ellipse(x,y-17,3.5,2.2,0,0,Math.PI*2);c.clip();
      c.drawImage(deck,140,317,23,23,x-3.5,y-19.2,7,4.4);c.restore()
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
};
