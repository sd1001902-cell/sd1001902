// 分区铺地。输入是场景的世界坐标，沿用 ydMasonry 的一次 KY 投影。
// 所有路面均裁在桥栏以内；纹理与磨损随地图分块缓存，行走时不重新掷随机数。
const ydRoadStamps=new Map();
function ydEastTint(c){
 const tint=c.createLinearGradient(0,-4050,0,-930);
 tint.addColorStop(0,'rgba(61,18,73,.30)');tint.addColorStop(.53,'rgba(81,33,54,.16)');tint.addColorStop(1,'rgba(168,67,18,.21)');
 return tint
}
// 面具工坊与木桥共用同一张木面，按相同的世界横坐标和投影深度采样。
function ydFloorboards(){
 if(ydRoadStamps.has('boards'))return ydRoadStamps.get('boards');
 const cv=ydSurface(1136,313),c=cv.getContext('2d');
 const src=ydArt.workshop,cut=ydSurface(1184,337),g=cut.getContext('2d');
 g.drawImage(src,140,414,1480,417,0,0,1184,337);
 g.globalCompositeOperation='destination-in';
 for(const [x,y] of [[1184,0],[0,337]]){
  const a=g.createLinearGradient(0,0,x,y);
  a.addColorStop(x?cv.width/x:cv.height/y,'black');a.addColorStop(1,'transparent');
  g.fillStyle=a;g.fillRect(0,0,1184,337)
 }
 for(const dx of [0,-cv.width])for(const dy of [0,-cv.height])c.drawImage(cut,dx,dy);
 ydRoadStamps.set('boards',cv);
 return cv
}
// 路面和墙脚共用的承台。南北口能看见石阶立面，东西口只看见顺水平方向砌的错缝石。
// 坐标为已经投影的地面像素，避免把台阶立面转成竖墙，也不二次压扁脚下石材。
// 门口的地坪与地砖用相同的投影。本函数接到的 w 已经是画面方向的宽度。
function ydLanding(c,x,w,vertical,inside,reg,gate=false,h=null){
 if(w<45)return;
 const key=h&&h.key,wood=reg===3&&!gate;
 const bridge=['','span','pool','workshop','store'][reg];
 // 选地面净区，保留门外桥面色和门内原石的肌理。断风闸西石东木，宴门北木南砖。
 const yard=gate?(reg===2?'span':'workshop'):key||bridge;
 const road=gate&&reg===3?'pool':bridge;
 const samples={
   span:[302,309,398,376],hall:[512,465,659,160],plague:[506,401,650,237],
   pool:[328,349,596,147],nest:[358,299,519,155],workshop:[213,477,1152,271],
   store:[377,483,912,273],court:[540,485,575,131],pen:[468,467,796,187],
   winch:[466,457,750,237],post:[557,523,614,149],raven:[371,358,494,143],
   dance:[345,326,475,146],dry:[336,290,561,146],caravan:[373,378,499,116],
   banquet:[604,485,510,151]
 };
 c.save();c.translate(x,0);
 if(vertical)c.rotate(-Math.PI/2);
 // 端面和踏面取同一块石材，凹口、崩角和砌缝随块宽变化，不把原画暗边拉成直条。
 function block(left,top,b,d,rise,tone,mix,i){
   const z=Math.min(3,b*.09,d*.14),chip=(i*13%19)*.11;
   const right=left+b,y=top+d;
   const shape=depth=>{
     c.beginPath();c.moveTo(left,top+z);c.lineTo(left+z+chip,top);
     c.lineTo(right-z,top);c.lineTo(right,top+z*.8);
     c.lineTo(right,y+depth-z);c.lineTo(right-z-chip,y+depth);
     c.lineTo(left+z,y+depth);c.lineTo(left,y+depth-z);c.closePath()
   };
   const lay=(k,alpha)=>{
     if(!samples[k]||!ydArt[k])k='span';
     const src=ydArt[k],[u,v,W,H]=samples[k],sx=Math.min(W,b*1.4),sy=Math.min(H,(d+rise)*1.6);
     const a=u+(W-sx)*(i*37%67)/67,q=v+(H-sy)*(i*29%43)/43;
     const opacity=c.globalAlpha;c.globalAlpha=opacity*alpha;
     c.drawImage(src,a,q,sx,sy,left,top,b,d+rise);
     c.globalAlpha=opacity
   };
   c.save();shape(rise);c.clip();
   lay(tone,1);if(mix)lay(mix[0],mix[1]);
   if((reg===2||gate)&&tone==='pool'){
     c.fillStyle='#09404448';c.fillRect(left,top,b,d+rise)
   }
   if(rise>0){
     c.fillStyle='#0d0e1894';c.fillRect(left,y,b,rise);
     c.fillStyle='#17131ac2';c.fillRect(left,y+rise-1,b,1)
   }
   c.beginPath();c.moveTo(left+z,top+1);c.lineTo(right-z,top+1);
   c.strokeStyle='#efe4c42b';c.lineWidth=1.2;c.stroke();
   c.beginPath();c.moveTo(left+z,y-1);c.lineTo(right-z-chip,y-1);
   c.strokeStyle='#100e1772';c.lineWidth=1.4;c.stroke();
   c.restore();
   shape(rise);c.strokeStyle=rise<1?'#0a0b1450':'#0a0b1490';c.lineWidth=.95;c.stroke()
 }
 if(vertical){
   // 侧向通道不画立阶。沿各行延伸不同长度的原色砌块，短缝在相邻行互相错开。
   const sign=gate?1:-inside,rows=Math.max(3,Math.round(w/(wood?23:key==='plague'?39:32)));
   const pitch=w/rows;
   for(let j=0;j<rows;j++){
     const end=j===0||j===rows-1;
     const put=(a,b,k,other,i)=>block(sign>0?a:-b,j*pitch,b-a,pitch,end?1.75:.65,k,other,i);
     if(key==='workshop'){
       // 这里的桥板和室内本就同高同向，保持完整板纹，只有两根边梁入墙。
       if(end)put(-YD_LEDGE,67,'workshop',['hall',.24],j+3);
       continue
     }
     const out=gate?[73,55,69,81,60][j%5]:end?YD_LEDGE:[32,23,34,27,31][j%5];
     const back=gate?[66,94,55,87,75][j%5]:[95,72,104,79,91][j%5];
     // 每道接口都有整块石材跨在拼缝上。依两侧实际材料确定咬入深度。
     const seam=gate?[-17,18,-11,5,-24,11][j%6]:[14,39,22,47,16,31][j%6];
     if(end){
       put(-out,back,gate||wood?'workshop':road,[yard,.27],j+3);
     }else{
       put(-out,seam,road,[yard,gate?.14:.31],j+1);
       put(seam,back,yard,[road,gate?.08:.21],j+17)
     }
   }
 }else{
   // 分层缓阶，入口只抬高几像素。北口向殿内砌、南口向殿内退，让立面留在台基内。
   const rise=wood?2:3,d=wood?14:17;
   const top=gate?-d:inside>0?-7:-2*d-rise;
   const up=gate?(reg===2?'pool':'workshop'):inside>0?road:yard;
   const down=gate?(reg===2?'span':'store'):inside>0?yard:road;
   const n=Math.max(2,Math.round(w/(wood?154:106))),pitch=w/n;
   // 上下接缝以整砖咬入各自地面，避开踏面以下的立墙。
   for(const side of [-1,1]){
     if(!gate&&side!==inside)continue;
     for(let j=0;j<n;j++){
       const len=[13,25,18,29,16][(j+(side>0?3:0))%5];
       const y=side<0?top-len:top+d*2+rise;
       c.save();c.globalAlpha=.58;
       block(j*pitch,y,pitch,len,.8,side<0?up:down,null,j+13);
       c.restore()
     }
   }
   for(let row=0;row<2;row++){
     for(let j=0;j<n+row;j++){
       const a=Math.max(0,(j-row*.48)*pitch),b=Math.min(w,(j+1-row*.48)*pitch);
       block(a,top+d*row,b-a,d,rise,row?down:up,[row?up:down,.24],j+row*7+5)
     }
   }
 }
 c.restore()
}
// 用炉箅旋转后的完整外框检查台阶、门楣、三岔口，避免只剩半块铜框在门外。
function ydVentSeat(w,k,side){
 const dx=w.dx/w.l,dy=w.dy/w.l,off=side*(w.r+YD_APRON-39.5);
 const x=w.x+(k+48)*dx+off*dy,y=w.y+(k+48)*dy-off*dx;
 const rx=48*Math.abs(dx)+32.5*Math.abs(dy),ry=32.5*Math.abs(dx)+48*Math.abs(dy);
 if(x-rx<3340||y-ry< -2360||ydFixtureOverlap(x,y,rx,ry))return false;
 for(const h of ydRooms){
   const [l,t,r,b]=h.box;
   if(x+rx>h.x+l-40&&x-rx<h.x+r+40&&y+ry>h.y+t-61/KY&&y-ry<h.y+b+61/KY)return false
 }
 for(const v of ydWays){
   if(w===v)continue;
   const a=clamp(((x-v.x)*v.dx+(y-v.y)*v.dy)/(v.l*v.l),0,1);
   if((x-v.x-a*v.dx)**2+(y-v.y-a*v.dy)**2<(v.r+50)**2)return false
 }
 return true
}
// 同一组灯座是静态布景。按投影后的底座和灯身留空，取样不随相机与地砖改变。
function ydFixtureOverlap(x,y,rx,ry){
 for(const lamp of ydArt.lamps||=ydLampSites()){
   if(Math.abs(lamp.x-x)>rx+35)continue;
   const d=(y-lamp.y)*KY;
   if(d>=-56-ry*KY&&d<=19+ry*KY)return true
 }
 return false
}
// 沿栏石外侧测量实边。岔路切走边栏时，内侧水槽和木压条也应在岔口前终止。
const ydEdgingCache=new WeakMap();
function ydEdging(w,side){
 let saved=ydEdgingCache.get(w);
 if(!saved)ydEdgingCache.set(w,saved={});
 if(saved[side])return saved[side];
 const reg=ydRegion(w.x,w.y);
 // 跨区短桥由整座门台承接。两侧重复绘制会被分区裁掉一半，留下孤箅。
 if(reg!==ydRegion(w.X,w.Y))return saved[side]=[];
 const spans=[],dx=w.dx/w.l,dy=w.dy/w.l,r=side*(w.r+YD_APRON+4);
 // 只探桥栏外侧会漏掉斜穿石阶的沟内缘。按铜槽全宽，绕开门台、桥灯和石肩。
 const free=(x,y)=>{
   if(ydInside(x,y,-YD_APRON))return false;
   if(reg!==2)return true;
   const u=x-30*side*dy,v=y+30*side*dx;
   const rx=19*Math.abs(dy),ry=19*Math.abs(dx);
   for(const h of ydRooms){
     const [l,t,r,b]=h.box;
     if(u+rx>h.x+l-66&&u-rx<h.x+r+66&&v+ry>h.y+t-76/KY&&v-ry<h.y+b+76/KY)return false
   }
   return !ydFixtureOverlap(u,v,rx,ry)
 };
 let start=null;
 for(let t=176;t<w.l-176+8;t+=8){
   const x=w.x+t*dx+r*dy,y=w.y+t*dy-r*dx;
   if(t<w.l-176&&free(x,y)){
     if(start===null)start=t;
   }else if(start!==null){
     if(t-start>=196)spans.push([start+14,t-20]);
     start=null
   }
 }
 return saved[side]=spans
}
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
  if(region===3)return ydFloorboards();
  const [src,w,h]=region===2?['pool',691,194]:['store',738,177];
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
   strip(c,0,0,W,H,region===2?'#0a242e42':'#1c151740')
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
 // 运鼎长廊原画左侧炉口有透视，左下还压着一角红布。按行还原炉条与侧边，
 // 四边各取完整的铸铁件。先做成平面，桥向旋转和纵深投影只由外层执行一次。
 function grate(){
  return bake('grate',152,144,(c,W,H)=>{
   const img=ydArt.caravan;
   strip(c,0,0,W,H,'#180f10');
   for(let j=0;j<60;j++){
    const f=j/59,srcY=295+j,lo=85-42*f,hi=151-31*f;
    c.drawImage(img,lo,srcY,hi-lo,1,22,18+j*1.8,108,1.95)
   }
   for(const side of [-1,1]){
    c.save();
    if(side<0){c.translate(W,0);c.scale(-1,1)}
    for(let j=0;j<49;j++){
     c.drawImage(img,150-j*.515,303+j,16,1,W-24,20+j*2.12,21,2.3)
    }
    c.restore()
   }
   c.drawImage(img,86,288,65,7,19,2,114,17);
   c.drawImage(img,55,358,51,13,19,H-19,114,17);
   // 外框的内口压住炉条，四角嵌原画锁块，避免侧沿与横梁断开。
   for(const x of [21,W-25])strip(c,x,17,4,H-34,'#241613');
   for(const y of [17,H-20])strip(c,21,y,W-42,3,'#241613');
   for(const x of [3,W-27])for(const y of [3,H-26]){
    c.drawImage(img,156,290,18,11,x,y,24,23);
    pin(c,x+12,y+11)
   }
  })
 }
 // 两端独立收口，留出所有分岔通路。无面廊横梁的钉条与木板对齐。
 function lane(c,w,region){
  const r=w.r+YD_APRON,d=w.l,a=176,b=d-176;
  if(b-a<110)return;
  c.save();c.translate(w.x,w.y);c.rotate(Math.atan2(w.dy,w.dx));
  const edge=c.createLinearGradient(0,-r,0,r);
  for(const [k,t] of [[0,.52],[.17,.06],[.38,0],[.64,0],[.87,.07],[1,.54]])edge.addColorStop(k,'rgba(17,11,16,'+t+')');
  // 无面廊木面由 surface 在世界坐标铺设，只有两侧抱箍跟着桥走。
  // 各支路都沿同一横向排板，避免木纹与横梁在分岔处构成相反的坡面。
  if(region===4){
   const n=Math.ceil((b-a)/1070),width=(b-a+92*(n-1))/n;
   for(let i=0;i<n;i++)c.drawImage(ruts(),a+i*(width-92),-r,width,2*r)
  }
  // 栏侧的接触阴影在梁尾收窄，不把两段矩形暗斑叠在交叉口中央。
  const feather=Math.min(84,(b-a)*.5);
  strip(c,a+feather,-r,b-a-2*feather,r*2,edge);
  c.save();
  for(let i=0;i<12;i++){
    c.globalAlpha=(i+.5)/12;
    const t=feather/12;
    strip(c,a+i*t,-r,t,r*2,edge);strip(c,b-(i+1)*t,-r,t,r*2,edge)
  }
  c.restore();
  for(const side of [-1,1]){
   c.save();c.scale(1,side);
   if(region===2||region===3)for(const [lo,hi] of ydEdging(w,side)){
    if(region===3){
     const bar=binder(),n=Math.max(1,Math.round((hi-lo-38)/200)),step=(hi-lo-38)/n;
     for(let i=0;i<n;i++){
       const u=lo+step*i;
       c.drawImage(bar,0,0,38,48,u,-r,38,48);
       c.drawImage(bar,38,0,162,48,u+38,-r,step-38+.25,48)
     }
     c.drawImage(bar,0,0,38,48,hi-38,-r,38,48)
    }else{
     // 转角以成对的铜箅下泄，保留整块四边框，不切半截夹板。
     const water=runnel(),n=Math.max(1,Math.round((hi-lo-50)/216)),step=(hi-lo-50)/n;
     for(let i=0;i<n;i++)c.drawImage(water,53,0,163,78,lo+50+step*i,-r,step+.25,78);
     for(let i=0;i<=n;i++){
       const at=lo+i*step;
       strip(c,at,6-r,51,41,'#191817');
       c.drawImage(water,0,6,51,41,at,6-r,51,41);
       for(const edge of [at,at+45]){
        strip(c,edge,8-r,6,37,'#766549');pin(c,edge+3,14-r);pin(c,edge+3,39-r)
       }
     }
    }
   }
   if(region===4&&ydArt.caravan&&d>920){
    for(let k=a+(side>0?335:102);k<b-92;k+=655){
     if(!ydVentSeat(w,k,side))continue;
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
   // 岔口大炉箅嵌在承重石的凹槽里。等比例铺设，避免再次压扁。
   const rim=grate();
   c.drawImage(ydArt.store,342,358,155,26,-86,-80,172,11);
   c.drawImage(ydArt.store,342,383,155,26,-86,69,172,11);
   for(const x of [-86,75])c.drawImage(ydArt.store,556,343,24,108,x,-69,11,138);
   strip(c,-79,-74,158,150,'#180d13');
   c.drawImage(rim,-76,-72)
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
 function sill(c,x,y,upright,reg){
  c.save();c.translate(x,y);c.scale(1,1/KY);
  if(upright)c.rotate(Math.PI/2);
  const w=upright?400*KY:394;
  ydLanding(c,-w/2,w,upright,0,reg,true);
  c.restore()
 }
 return function(c,x,y,X,Y,roads){
  if(!roads.length||x>=X||y>=Y||X<=3340&&y>=-2250)return;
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
  if(x<206&&X>-206&&y< -2250&&Y> -2470)sill(c,0,-2360,false,2);
  if(x<3420&&X>3260&&y< -5890&&Y> -6310)sill(c,3340,-6100,true,3);
  if(x<8440&&X>8020&&y< -2250&&Y> -2470)sill(c,8230,-2360,false,4);
  c.restore()
 }
})();
function ydLayRoads(c,x,y,X,Y,roads,rooms){
 ydCauseway(c,x,y,X,Y,roads)
}
