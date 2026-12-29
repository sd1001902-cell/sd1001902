// 分区铺地。输入是场景的世界坐标，沿用 ydMasonry 的一次 KY 投影。
// 所有路面均裁在桥栏以内；纹理与磨损随地图分块缓存，行走时不重新掷随机数。
const ydRoadStamps=new Map();
const ydCauseway=(()=>{
 const stamps=ydRoadStamps;
 function bake(key,w,h,paint){
  if(stamps.has(key))return stamps.get(key);
  const cv=document.createElement('canvas');cv.width=w;cv.height=h;
  paint(cv.getContext('2d'),w,h);stamps.set(key,cv);return cv
 }
 function random(seed){
  return ()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 }
 // 取各房间本身的石块、旧木和灰烬。交接处和岔道先铺连续底材，路口无重叠的断板。
 function surface(region){
  const [src,w,h]=region===2?['pool',691,194]:region===3?['workshop',727,173]:['store',738,177];
  const img=ydArt[src],top=ydStudios[src][0]+.04;
  const cutRect=region===2?[287,309,w,h]:[img.width*.08,img.height*top,img.width*.84,img.height*(.93-top)];
  // 在纹理自身边缘做环绕交叠，避免把同一块砖镜像成十字接缝。
  return bake('base'+region,w-40,h-19,(c,W,H)=>{
   const cut=document.createElement('canvas');cut.width=w;cut.height=h;
   const g=cut.getContext('2d');g.drawImage(img,...cutRect,0,0,w,h);
   g.globalCompositeOperation='destination-in';
   for(const [x,y] of [[w,0],[0,h]]){
    const a=g.createLinearGradient(0,0,x,y);a.addColorStop(x?W/w:H/h,'black');a.addColorStop(1,'transparent');
    strip(g,0,0,w,h,a)
   }
   for(const x of [0,-W])for(const y of [0,-H])c.drawImage(cut,x,y);
   strip(c,0,0,W,H,region===2?'#0a242e42':region===3?'#150d194c':'#1c151740')
  })
 }
 function pin(c,x,y){
  c.fillStyle='#0b0a0dbd';c.fillRect(x-2.8,y-2,5.6,5.8);
  c.fillStyle='#806550';c.fillRect(x-2,y-2,4,4);
  c.fillStyle='#d0a77e';c.fillRect(x-1.5,y-2,2.5,1)
 }
 function strip(c,x,y,w,h,col){
  c.fillStyle=col;c.fillRect(x,y,w,h)
 }
 // 铜槽尽量贴着两侧。夹板之间露出积水，留下细碎的水光和铜锈。
 function runnel(){
  return bake('canal',648,78,(c,W,H)=>{
   const rnd=random(714);
   const a=c.createLinearGradient(0,0,0,H);
   a.addColorStop(0,'#0c152888');a.addColorStop(.36,'#0d1c25b5');a.addColorStop(1,'#1a433e00');
   strip(c,0,0,W,H,a);
   strip(c,0,9,W,35,'#0a1219');
   for(let j=0;j<W;j+=36){
    c.save();c.translate(j,39);c.rotate(-Math.PI/2);
    c.drawImage(ydArt.pool,81,364,66,42,0,0,26,36.2);c.restore()
   }
   strip(c,0,13,W,26,'#0c414880');
   for(let i=0;i<200;i++)strip(c,rnd()*W,14+rnd()*22,1+12*rnd(),rnd()+.4,rnd()<.5?'#bbe0b462':'#4ac5c754');
   for(let y of [9,39]){
    strip(c,0,y,W,4,'#827254');strip(c,0,y,W,1,'#beb38c');strip(c,0,y+3,W,1,'#31322c')
   }
   for(let x=0;x<W;x+=216){
    for(let n=0;n<5;n++){
     const u=x+n*11;
     strip(c,u,10,7,31,'#191713');strip(c,u+1,10,4,30,'#69604c');strip(c,u+1,12,1.5,27,'#b09e75')
    }
    for(let dx of [0,51]){pin(c,x+dx+3,11);pin(c,x+dx+3,41)}
    for(let i=0;i<65;i++){
     const h=2+rnd()*7;
     strip(c,x+rnd()*72,45+rnd()*rnd()*29,h,h*.45,rnd()<.3?'#aa995478':'#83833280')
    }
   }
  })
 }
 // 每块横梁采用工坊木板上的实际磨痕，钉条沿长边，压缝铁皮间隔不等。
 function timber(){
  return bake('beam',720,434,(c,W,H)=>{
   const rnd=random(404);
   const img=ydArt.workshop,top=ydStudios.workshop[0]+.04;
   const cuts=Array.from({length:7},(_,i)=>img.height*(top+i*(.94-top)/6));
   for(let i=0;i<18;i++){
    const x=i*40,j=Math.floor(rnd()*(cuts.length-1));
    c.save();c.translate(x+40,0);c.rotate(Math.PI/2);
    c.drawImage(img,(.02+rnd()*.45)*img.width,cuts[j],img.width*.49,cuts[j+1]-cuts[j],0,0,H,40.5);
    c.restore();
    strip(c,x,0,1.9,H,'#140d13c9');strip(c,x+2,0,1,H,'#d2a07662');
    if(rnd()>.78)strip(c,x,0,40,H,'#180d1538');
    for(let k=0;k<7;k++)strip(c,x+3+rnd()*34,rnd()*H,1.25,rnd()*82,rnd()<.6?'#180d1530':'#eaa57520');
   }
  })
 }
 function binder(){
  return bake('iron',360,48,(c,W,H)=>{
   const sh=c.createLinearGradient(0,0,0,H);sh.addColorStop(0,'#0d0c12cd');sh.addColorStop(1,'#18111600');
   strip(c,0,0,W,H,sh);
   strip(c,0,11,W,17,'#0b0a10b8');strip(c,0,12,W,12,'#4b3933');
   strip(c,0,12,W,1.5,'#bb856985');strip(c,0,20,W,3,'#46332e');
   for(let x=20;x<W;x+=40)pin(c,x,18);
   for(const x of [20,220]){
    strip(c,x-14,2,28,31,'#110e15bd');strip(c,x-12,3,24,27,'#6b4b3b');
    strip(c,x-12,4,24,1,'#d8a07194');strip(c,x-10,7,20,20,'#2a2120');
    strip(c,x-8,9,16,16,'#5d4841');pin(c,x,16)
   }
  })
 }
 // 木炭碎屑和运粮车磨出的双辙，越靠近路口越淡。
 function ruts(){
  return bake('soot',1040,400,(c,W,H)=>{
   const rnd=random(390);
   for(const side of [-1,1]){
    const y=x=>H/2+side*71+Math.sin(x*Math.PI*2/W)*5+2*Math.sin(x*Math.PI*10/W);
    c.beginPath();for(let x=0;x<=W;x+=4)c.lineTo(x,y(x));
    for(const [w,color] of [[25,'#25181430'],[15,'#190e0a70'],[7,'#130b0759']]){
     c.strokeStyle=color;c.lineWidth=w;c.stroke()
    }
    for(let i=0;i<560;i++){
     const x=rnd()*W;
     strip(c,x,y(x)-8+17*rnd(),1+13*rnd(),.4+1.3*rnd(),rnd()<.58?'#db9a5e4c':'#1d1111b4')
    }
    for(let i=0;i<35;i++){
     const x=rnd()*W,v=H/2+side*(87+rnd()*94);
     for(let j=0;j<12;j++){
      const u=x+45*rnd(),b=v+rnd()*25,r=1+5*rnd()**2;
      c.fillStyle='#160e0dcc';c.beginPath();c.moveTo(u-r,b);c.lineTo(u-r*.3,b-r);c.lineTo(u+r,b-r*.46);
      c.lineTo(u+r*.64,b+r*.61);c.lineTo(u-r*.5,b+r*.6);c.closePath();c.fill();
      strip(c,u-r*.32,b-r*.66,r,r*.53,rnd()<.17?'#e46d288c':'#86766a7a')
     }
    }
   }
   const fade=c.createLinearGradient(0,0,W,0);
   fade.addColorStop(0,'transparent');fade.addColorStop(.11,'black');
   fade.addColorStop(.89,'black');fade.addColorStop(1,'transparent');
   c.globalCompositeOperation='destination-in';strip(c,0,0,W,H,fade)
  })
 }
 function grate(){
  return bake('grate',122,94,(c,W,H)=>{
   c.beginPath();c.moveTo(6,3);c.lineTo(117,3);c.lineTo(113,89);c.lineTo(7,85);c.closePath();c.clip();
   c.transform(1,0,.43,1,0,0);
   c.drawImage(ydArt.caravan,14,288,172,98,-58,0,172,98)
  })
 }
 function repeat(c,img,start,end,y,h){
  for(let x=start;x<end;x+=img.width){
   const w=Math.min(end-x,img.width);
   c.drawImage(img,0,0,w,img.height,x,y,w+.15,h)
  }
 }
 // 两端独立收口，留出所有分岔通路。无面廊横梁的钉条与木板对齐。
 function lane(c,w,region){
  const r=w.r+YD_APRON,d=w.l,a=176,b=d-176;
  if(b-a<110)return;
  c.save();c.translate(w.x,w.y);c.rotate(Math.atan2(w.dy,w.dx));
  const edge=c.createLinearGradient(0,-r,0,r);
  for(const [k,t] of [[0,.52],[.17,.06],[.38,0],[.64,0],[.87,.07],[1,.54]])edge.addColorStop(k,'rgba(17,11,16,'+t+')');
  if(region===3)repeat(c,timber(),a,b,-r,r*2);
  if(region===4){
   const n=Math.ceil((b-a)/1070),width=(b-a+92*(n-1))/n;
   for(let i=0;i<n;i++)c.drawImage(ruts(),a+i*(width-92),-r,width,2*r)
  }
  strip(c,a,-r,b-a,r*2,edge);
  if(region===3){
   for(const px of [a,b-9]){
    strip(c,px,-r,9,r*2,'#170e16');strip(c,px+2,-r,5,r*2,'#7a5341');
    strip(c,px+3,-r,1.4,r*2,'#cf987368')
   }
  }
  for(const side of [-1,1]){
   c.save();c.scale(1,side);
   if(region===2){
    repeat(c,runnel(),a,b,-r,78);
    for(const at of [a,b-7]){
     strip(c,at,8-r,7,37,'#241c18');strip(c,at+1,9-r,5,35,'#8d7753');
     pin(c,at+3,14-r);pin(c,at+3,39-r)
    }
   }
   if(region===3)repeat(c,binder(),a,b,-r,48);
   if(region===4&&ydArt.caravan&&d>920){
    for(let k=a+(side>0?335:102);k<b-92;k+=655){
     c.fillStyle='#18111696';c.fillRect(k,-r+9,96,65);
     c.drawImage(grate(),k,-r+7,96,65)
    }
   }
   c.restore()
  }
  c.restore()
 }
 function junction(c,key,region){
  if(region===4?!ydArt.caravan:!ydArt.raven)return;
  const [x,y]=ydNodes[key];
  c.save();c.translate(x,y);
  if(region===4){
   c.drawImage(grate(),-77,-66,154,132)
  }else{
   c.beginPath();c.arc(0,0,126,0,TAU);c.fillStyle='#100e15';c.fill();
   c.strokeStyle='#846849';c.lineWidth=3;c.stroke();
   c.beginPath();c.arc(0,0,124,0,TAU);c.clip();
   c.drawImage(ydArt.raven,16,349,218,139,-126,-126,252,252);
   if(region===2){
    c.beginPath();c.arc(0,0,97,0,TAU);c.strokeStyle='#291e1a';c.lineWidth=9;c.stroke();
    c.strokeStyle='#aa8659';c.lineWidth=5;c.stroke();c.clip();
    c.drawImage(ydArt.pool,532,35,187,161,-98,-98,196,196);
    strip(c,-98,-98,196,196,'#0a222860')
   }
  }
  c.restore()
 }
 // 分区边界是承重门槛，压住不同材质的接缝。风穴门槛在狱门一侧完全收住。
 function sill(c,x,y,upright){
  c.save();c.translate(x,y);if(upright)c.rotate(Math.PI/2);
  strip(c,-207,-17,414,34,'#17141b');
  for(const a of [-198,-66,66]){
   c.save();c.translate(a+132,-14);c.rotate(Math.PI/2);
   c.drawImage(bake('sill',68,243,g=>g.drawImage(ydArt.span,876,333,68,243,0,0,68,243)),0,0,28,132.5);c.restore()
  }
  for(const px of [-190,-66,66,190]){
   strip(c,px-9,-15,18,30,'#231e20');strip(c,px-7,-14,14,28,'#765d4c');
   pin(c,px,-8);pin(c,px,8)
  }
  c.restore()
 }
 return function(c,x,y,X,Y,roads){
  if(!roads.length||x>=X||y>=Y||X<=3340&&y>=-2360)return;
  c.save();ydDeckPath(c,YD_APRON-1,0,roads,[]);c.clip();
  for(const [region,left,top,right,bottom,landmark] of [[2,x,y,Math.min(X,3340),Math.min(Y,-2360),'eye'],
    [3,Math.max(x,3340),y,X,Math.min(Y,-2360),'mirror'],[4,Math.max(x,3340),Math.max(y,-2360),X,Y,'kiln']]){
   if(right<=left||bottom<=top)continue;
   // 分区画材未就绪时保留下层连续石面。
   if(region===2&&!ydArt.pool||region===3&&!ydArt.workshop||region===4&&!ydArt.store)continue;
   c.save();c.beginPath();c.rect(left,top,right-left,bottom-top);c.clip();
   const tex=surface(region),w=tex.width,h=tex.height/KY;
   for(let i=Math.floor(left/w)*w;i<right;i+=w)for(let j=Math.floor(top/h)*h;j<bottom;j+=h)c.drawImage(tex,i,j,w+.3,h+.3);
   for(const road of roads)lane(c,road,region);
   const [mx,my]=ydNodes[landmark];
   if(mx>left-144&&mx<right+144&&my>top-144&&my<bottom+144)junction(c,landmark,region);
   c.restore()
  }
  if(x<206&&X>-206&&y< -2360&&Y> -2394)sill(c,0,-2377,false);
  if(x<3357&&X>3323&&y< -5890&&Y> -6310)sill(c,3340,-6100,true);
  if(x<8440&&X>8020&&y< -2343&&Y> -2377)sill(c,8230,-2360,false);
  c.restore()
 }
})();
function ydLayRoads(c,x,y,X,Y,roads,rooms){
 ydCauseway(c,x,y,X,Y,roads)
}
