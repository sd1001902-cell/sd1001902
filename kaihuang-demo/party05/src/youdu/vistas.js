// 器物坐在桥外独立的石墩上，不改碰撞。每条路按地名挑选，岔口先占位。
const ydRelicCrops=[
 [29,7,312,351],[390,11,310,345],[770,5,280,351],[1099,10,338,348],
 [45,364,273,355],[380,365,317,346],[730,370,349,348],[1090,363,350,352],
 [1,743,355,335],[384,719,314,362],[727,744,357,315],[1091,727,356,339]
];
function ydRelic(c,i,x,y,w,s=1){
 const img=ydArt.relics;
 if(!img)return;
 const [u,v,a,b]=ydRelicCrops[i],h=w*b/a;
 c.save();c.translate(x,y);c.scale(s,1);
 c.fillStyle='#070914a6';c.beginPath();c.ellipse(0,-4,w*.49,w*.089,0,0,TAU);c.fill();
 const glow=i===7||i===5?'192,114,254':i===3||i===0?'81,220,211':i===9||i===11?'250,103,24':null;
 if(glow)ydGlow(c,0,-h*.44,w*.93,glow,.25);
 c.globalAlpha*=.96;c.drawImage(img,u,v,a,b,-w*.5,-h,w,h);c.restore()
}
let ydPierList;
function ydPiers(){
 const docks=[];
 // 优先布置有名字的交汇处，一般路段留白让视野能读出前方敌群。
 const landmarks={wind:0,kennel:2,ridge:1,drain:3,gust:0,eye:0,flank:2,lung:1,gale:0,
 quill:6,perch:6,ink:4,blind:7,mirror:5,rope:6,veil:4,feastDoor:7,
 pantry:11,ladle:9,basin:9,kiln:11,chain:9,eastCart:11,rib:9};
 function tryPlace(x,y,i,w,theta,rmax=500){
  // 木车、供桌、鼓架和面具只在有地坪的室内陈设。井中托座承灯、铜兽及悬笼。
  if(i===1)i=0;
  if(i===4)i=7;
  if(i===8||i===10)i=9;
  for(let r=206;r<rmax;r+=16)for(const turn of [0,.38,-.38,.78,-.78,1.24,-1.24,1.64,-1.64,2.1,-2.1,2.7,-2.7,Math.PI]){
   const a=theta+turn,px=Math.round(x+Math.cos(a)*r),py=Math.round(y+Math.sin(a)*r),h=w*ydRelicCrops[i][3]/ydRelicCrops[i][2];
   if(docks.some(q=>Math.hypot(px-q.x,(py-q.y)*KY)<(i===q.i?760:322)))continue;
   if(ydLocks.some(q=>Math.abs(px-q.x)<396&&Math.abs(py-q.y)<490))continue;
   // 立柱与底盘都留在井内，避开墙座、桥肩和高处檐角。
   if(ydRooms.some(a=>px>a.x+a.box[0]-165&&px<a.x+a.box[2]+165&&py>a.y+a.box[1]-390&&py<a.y+a.box[3]+345))continue;
   // 留出投影后桥身的厚度。只检测底座会让路面切掉上方的器物。
   if(ydInside(px,py,-w*.47-61)||ydInside(px,py-h/KY*.55,-w*.48-64)||
      ydInside(px,py-(h+89)/KY,-w*.45-66))continue;
   docks.push({x:px,y:py,i,w,h});return
  }
 }
 for(const [key,i] of Object.entries(landmarks)){
  const [x,y]=ydNodes[key];
  tryPlace(x,y,i,[0,5,11].includes(i)?150:125,Math.PI*(key==='pantry'||key==='blind'?.98:1.68))
 }
 for(const [n,w] of ydWays.entries()){
   const reg=ydRegion((w.x+w.X)/2,(w.y+w.Y)/2);
   if(reg===1||w.l<745)continue;
   const set=[[2,3,1,0],[7,4,6,5],[8,9,11,10]][reg-2];
   for(const k of w.l>1480?[.28,.72]:[.47]){
    const x=w.x+w.dx*k,y=w.y+w.dy*k;
    if(ydRooms.some(a=>x>a.x+a.box[0]-145&&x<a.x+a.box[2]+145&&y>a.y+a.box[1]-145&&y<a.y+a.box[3]+145))continue;
    tryPlace(x,y,set[(n+(k>.5?1:0))%4],91+((n*17)%22),Math.atan2(w.dy,w.dx)+(n%2?1:-1)*Math.PI/2,306)
   }
 }
 return docks
}
function ydPierShaft(){
 const cv=ydSurface(152,460),c=cv.getContext('2d');
 for(const y of [0,215])c.drawImage(ydArt.hall,113,22,102,278,0,y,152,245);
 const dark=c.createLinearGradient(0,0,0,460);
 dark.addColorStop(0,'#0b0b1633');dark.addColorStop(.5,'#0a0d1bad');dark.addColorStop(1,'#0a0e1d');
 c.fillStyle=dark;c.fillRect(0,0,152,460);
 const mist=c.createLinearGradient(0,0,0,460);
 mist.addColorStop(.28,'black');mist.addColorStop(1,'transparent');
 c.globalCompositeOperation='destination-in';c.fillStyle=mist;c.fillRect(0,0,152,460);
 return cv
}
// 柱顶与桥灯共用原石承台。顶面与桥同俯角，侧面垂直落下。
// u 沿桥外法线，v 沿栏石，内侧嵌进桥肩。
function ydStoneSeat(c,nx,ny,u0,u1,r,cut,depth){
 const points=[[u0,-r+cut],[u0+cut,-r],[u1-cut,-r],[u1,-r+cut],
   [u1,r-cut],[u1-cut,r],[u0+cut,r],[u0,r-cut]]
   .map(([u,v])=>[u*nx-v*ny,(u*ny+v*nx)*KY]);
 // 只画朝镜头的侧面，斜面和正面分别取铁殿的石材与兽纹。
 for(let i=0;i<points.length;i++){
   const [x,y]=points[i],[a,b]=points[(i+1)%points.length],w=x-a;
   if(w<.35)continue;
   const slope=(y-b)/w;
   c.save();c.transform(1,slope,0,1,a,b);
   if(w>r*.88)c.drawImage(ydArt.hall,107,184,135,72,0,-.8,w+.2,depth+1);
   else c.drawImage(ydArt.hall,112,264,121,26,0,-.8,w+.2,depth+1);
   c.drawImage(ydArt.hall,112,264,121,26,0,-.6,w+.2,Math.max(2,depth*.29));
   c.fillStyle=slope>0?'#080b1a42':'#0709161c';
   c.fillRect(0,-.6,w,depth+1);
   c.restore()
 }
 c.save();c.beginPath();
 for(const [x,y] of points)c.lineTo(x,y);
 c.closePath();c.clip();
 c.transform(nx,ny*KY,-ny,nx*KY,0,0);
 c.drawImage(ydArt.span,337,303,197,126,u0-1,-r-1,u1-u0+2,r*2+2);
 c.restore()
}
function ydLampBase(c,a){
 const {dx,dy}=a;
 // 挑出的灯座由斜撑收回到桥腰。背向镜头的撑脚由桥身遮住。
 if(dy>-.52){
   const h=Math.min(1,(dy+.52)*1.9)*33;
   c.save();
   c.transform(1,0,-dx*.42,1,dx*12,dy*KY*12+5);
   c.beginPath();c.moveTo(-19,0);c.lineTo(19,0);
   c.lineTo(11,h);c.lineTo(-11,h);c.closePath();c.clip();
   c.drawImage(ydArt.hall,110,82,126,179,-20,0,40,h);
   c.fillStyle='#09091466';c.fillRect(-20,0,40,h);c.restore()
 }
 ydStoneSeat(c,dx,dy,-23,30,30,8,dy<-.52?7:14);
 c.save();c.fillStyle='#08081094';c.beginPath();c.ellipse(0,4,22,6,0,0,TAU);c.fill();c.restore()
}
function ydPosts(c,x,y,X,Y){
 const all=ydPierList||(ydPierList=ydPiers());
 const shaft=ydArt.shaft||(ydArt.shaft=ydPierShaft());
 for(const a of all){
  const wx=a.x,wy=a.y*KY;
  if(wx<x-152||wx>X+152||wy<y-461||wy>Y+240)continue;
  c.save();c.translate(wx,wy);
  const half=a.w*.47;
  // 石柱直抵冠石，托盘保留石板顶面和原殿柱的兽面雕纹。
  c.drawImage(shaft,-half,0,half*2,460);
  ydStoneSeat(c,0,1,-half*.53,half*.45,half+5,Math.max(9,half*.22),half*.33);
  // 以器物原画底部的实像素落在台面，扣除各自透明留边。
  const foot=[6,5,12,9,5,7,5,9,9,6,5,5][a.i]*a.w/ydRelicCrops[a.i][2];
  c.translate(0,foot);
  if(a.i===2){
    c.strokeStyle='#16131b';c.lineWidth=5;
    c.beginPath();c.moveTo(0,-a.h);c.lineTo(0,-a.h-23);c.lineTo(-half*.77,-a.h-23);c.lineTo(-half*.77,0);c.stroke()
  }
  ydRelic(c,a.i,0,0,a.w,wx%2===0?1:-1);c.restore()
 }
}
// 远处山体固定在世界坐标，三个区域取自全景中各自的山壁，不做视差或晃动。
function ydDistance(c,x,y,X,Y){
 const a=ydArt.scroll;if(!a)return;
 for(const [reg,sx,sy,sw,sh,ox,oy,w,h] of [
  [2,8,12,883,391,-3400,-5190,1413,626],
  [3,913,0,1007,393,3300,-5120,1611,629],
  [4,1040,339,877,474,3280,-1535,1403,758]
 ]){
  const xe=reg===2?3360:11100,ye=reg===4?2600:-1460;
  if(x>xe||X<ox||y>ye||Y<oy)continue;
  // 把每排首尾的透明边对齐分区边界。末排完整淡入井壁，闸门两侧不硬裁山景。
  const cols=Math.ceil((xe-ox)/w),rows=Math.ceil((ye-oy)/h);
  const dx=(xe-ox-w)/(cols-1),dy=(ye-oy-h)/(rows-1);
  const a0=ydArt['vista'+reg]||(ydArt['vista'+reg]=ydVista(a,sx,sy,sw,sh));
  c.save();c.globalAlpha=.45;
  for(let j=0;j<rows;j++){
   const ty=oy+j*dy;
   if(ty>Y||ty+h<y)continue;
   for(let i=0;i<cols;i++){
    const tx=ox+i*dx;
    if(tx>X||tx+w<x)continue;
    const flip=(i+j)%2;
    c.save();c.translate(tx+(flip?w:0),ty);c.scale(flip?-1:1,1);c.drawImage(a0,0,0,w,h);c.restore()
   }
  }
  c.restore()
 }
}
function ydVista(img,u,v,w,h){
 const cv=ydSurface(w,h),c=cv.getContext('2d');
 c.drawImage(img,u,v,w,h,0,0,w,h);
 c.globalCompositeOperation='destination-in';
 for(const [i,j] of [[w,0],[0,h]]){
  const alpha=c.createLinearGradient(0,0,i,j);
  for(const [t,a] of [[0,0],[.14,1],[.84,1],[1,0]])alpha.addColorStop(t,'rgba(0,0,0,'+a+')');
  c.fillStyle=alpha;c.fillRect(0,0,w,h)
 }
 return cv
}
