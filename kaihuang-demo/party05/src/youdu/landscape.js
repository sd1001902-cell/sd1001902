// 幽都狱的背景、石桥、牢殿和角色共用原版 W2S。世界坐标 y 在画面中只压缩一次。
const YD_APRON=24,YD_OUTER=56;
// 贴着前角进入的斜桥和台基共用顶边、底边两个锚点。用外缘与侧肩的交点算出收口量，
// 在一块压边石的长度内接回原斜率。只补实体边梁，较高的侧门保留原高度。
function ydBeamJoints(){
 const joints=[];
 for(const h of ydRooms)for(const side of [-1,1]){
   const {left,right,bottom}=ydStructure(h),x=h.x+(side<0?left:right),y=h.y+bottom/KY;
   for(const w of ydWays){
     if(Math.abs(w.dx)<w.l*.65)continue;
     const offset=(w.r+YD_OUTER)*w.l/Math.abs(w.dx);
     const t=(x-w.x)/w.dx,end=(x+side*144-w.x)/w.dx;
     if(Math.min(t,end)<0||Math.max(t,end)>1)continue;
     const delta=y-(w.y+t*w.dy+offset);
     if(delta>0&&delta*KY<=YD_LEDGE*.5){
       joints.push({h,w,x,y,side,delta,endY:w.y+end*w.dy+offset})
     }
   }
 }
 return joints
}
function ydBeamEdge(c,j,pad,dy){
 const k=(YD_OUTER-pad)*j.w.l/Math.abs(j.w.dx);
 const y=j.y+dy-k;
 c.moveTo(j.x,y);
 if(j.side<0)c.lineTo(j.x-144,j.endY+dy-k);
 c.lineTo(j.x,y-j.delta-1);
 if(j.side>0)c.lineTo(j.x+144,j.endY+dy-k);
 c.closePath()
}
// 近台一段边石从墙角的端点出发，在下一块边石处回到桥的走向。
function ydJointStone(c,j){
 const rise=(j.endY-j.y)/144,d=YD_OUTER-YD_APRON;
 c.save();c.translate(j.x,j.y);c.transform(j.side,rise,0,1,0,0);
 c.fillStyle='#18151e';c.beginPath();c.moveTo(0,-d-j.delta);
 c.lineTo(144,-d);c.lineTo(144,0);c.lineTo(0,0);c.fill();
 c.rotate(-Math.PI/2);
 c.drawImage(ydArt.span,876,333,68,243,2,0,d-3,144);
 c.restore()
}
// 同向子路径按 nonzero 取并集，重叠的房间、T 字路口与圆角不会被挖空。
// pad 只在边界外加实心石肩。pad=0 与 ydInside 的可行走范围相同。
function ydDeckPath(c,pad=0,dy=0,roads=ydWays,rooms=ydRooms){
 c.beginPath();
 for(const h of rooms){
  const [l,t,r,b]=h.box;
  c.rect(h.x+l-pad,h.y+t-pad+dy,r-l+pad*2,b-t+pad*2)
 }
 for(const w of roads){
  const a=Math.atan2(w.dy,w.dx)-Math.PI/2,r=w.r+pad;
  c.moveTo(w.x+w.dy*r/w.l,w.y-w.dx*r/w.l+dy);
  c.arc(w.X,w.Y+dy,r,a,a+Math.PI);
  c.arc(w.x,w.y+dy,r,a+Math.PI,a+TAU);
  c.closePath()
 }
}
// 画幅只覆盖实际殿台与柱顶。室内和外桥各自有确定边界，台基单独在桥腹和桥面之间合成。
function ydHallFrame(h){
 const [l,t,r,b]=h.box,roof=ydStudios[h.key][2]+44,margin=YD_LEDGE+6;
 return {x:h.x+l-margin,y:h.y+t-roof/KY,w:r-l+2*margin,h:b-t+(roof+YD_DEPTH)/KY,roof}
}
function ydPaintHall(h){
 const img=ydArt[h.key],[,t,,b]=h.box;
 const {x,y,w:width,h:height,roof}=ydHallFrame(h);
 const local=ydWays.filter(w=>Math.min(w.x,w.X)<x+width+400&&Math.max(w.x,w.X)>x-400&&Math.min(w.y,w.Y)<y+height+400&&Math.max(w.y,w.Y)>y-400);
 const sides=ydPortals(h,local),joins=ydJoins(h,sides);
 const apron=joins.some(j=>j.dy<0)?Math.ceil(40*KY)+1:6;
 const cv=ydSurface(width,Math.ceil(roof+(b-t)*KY)+apron),c=cv.getContext('2d');
 const cx=h.x-x,cy=roof-t*KY;
 c.save();c.beginPath();
 ydRim(c,h,joins,cx,cy,1);c.clip();
 ydStudioFloor(c,h,img,cx,cy);
 c.translate(cx,cy);
 ydPatina(c,h);
 c.restore();
 c.save();c.translate(cx,cy);
 if(!sides[0].mouths.length)ydBackWall(c,h,img,cv.width);
 ydThresholds(c,h,sides,joins);
 c.restore();
 return {cv,x,y,w:width,h:height,base:ydFoundation(h),room:h,joins,returns:ydWallReturns(h,sides)}
}
function ydWallReturns(h,sides){
 const {left,right,bottom}=ydStructure(h);
 return [-1,1].filter(sign=>{
   const x=h.x+(sign<0?left:right),y=h.y+bottom/KY+1;
   const runs=sides[sign<0?2:3].mouths;
   if(!runs.some(([v,w])=>Math.abs(v+w-bottom)<.01))return false;
   if(!ydInside(x,y,-YD_OUTER))return false;
   for(let i=0;i<=160;i+=8)if(ydInside(x-sign*i,y))return false;
   return true
 })
}
// 深井是固定的世界背景，不随屏幕尺寸、时间或角色位置单独漂移。
function ydWellBackdrop(){
 // 纵向只做暗部衔接，牢窗和悬笼一直向下，不随经过地图中线而倒置。
 const img=ydArt.abyss,cv=document.createElement('canvas');
 const w=cv.width=img.width,h=cv.height=img.height,c=cv.getContext('2d');
 c.drawImage(img,0,0);c.globalCompositeOperation='destination-in';
 const a=c.createLinearGradient(0,0,0,h);
 a.addColorStop(0,'transparent');a.addColorStop(.18,'#000');a.addColorStop(.72,'#000');a.addColorStop(1,'transparent');
 c.fillStyle=a;c.fillRect(0,0,w,h);return cv
}
function ydWell(c,x,y,X,Y){
 const w=2076,h=960,step=810,base=-405;
 const well=ydArt.well||(ydArt.well=ydWellBackdrop());
 c.fillStyle='#0a1020';c.fillRect(x,y,X-x,Y-y);
 c.save();c.globalAlpha=.52;
 for(let i=Math.floor(x/w);i*w<X;i++){
  const sx=i&1?-1:1;
  c.save();c.translate((sx<0?i+1:i)*w,base);c.scale(sx,1);
  for(let j=Math.floor((y-base-h)/step)+1;base+j*step<Y;j++){
   c.drawImage(well,0,j*step,w+.25,h)
  }
  c.restore()
 }
 c.restore()
}
function ydCobble(){
 const tex=document.createElement('canvas'),img=ydArt.span;
 // 桥面沿用 338 × 936 世界尺寸，先保留原画采样，避免铺桥前就把砖边压糊。
 const w=556,h=1536;tex.width=w*2;tex.height=h;
 const c=tex.getContext('2d');
 // 只用石桥中央无灯、无栏杆的一段石板，左右对接，接缝藏在砖缝中。
 c.drawImage(img,234,0,556,1536,0,0,w,h);
 c.translate(2*w,0);c.scale(-1,1);
 c.drawImage(img,234,0,556,1536,0,0,w,h);
 return tex
}
// 截取雕花压边石，只铺在石肩以外。按固定长度排布，绝不把火盆横放在地上。
function ydRail(){
 const cv=document.createElement('canvas');cv.width=68;cv.height=243;
 cv.getContext('2d').drawImage(ydArt.span,876,333,68,243,0,0,68,243);return cv
}
// 各道路端点的外包圆只铺一次。保留两根切线之间露在外面的圆弧，
// 以弧长取样同一块雕花栏石。内侧交汇和直轨的重叠由后画的桥面收走。
function ydRailArcs(){
 const arcs=[];
 for(const [key,[x,y]] of Object.entries(ydNodes)){
   const legs=ydWays.filter(w=>w.a===key||w.b===key);
   if(!legs.length||ydRooms.some(h=>h.key===key))continue;
   const r=Math.max(...legs.map(w=>w.r));
   const angles=legs.filter(w=>w.r===r).map(w=>Math.atan2(w.a===key?w.dy:-w.dy,w.a===key?w.dx:-w.dx)).sort((a,b)=>a-b);
   for(let i=0;i<angles.length;i++){
     const start=angles[i]+Math.PI/2,end=(angles[i+1]??angles[0]+TAU)-Math.PI/2;
     if(end>start+.001)arcs.push({key,x,y,r,start,end})
   }
 }
 return arcs
}
function ydCurveStones(c,roads){
 const img=ydArt.rail||(ydArt.rail=ydRail());
 for(const a of ydArt.railArcs||=ydRailArcs()){
   if(!roads.some(w=>w.r===a.r&&(w.a===a.key||w.b===a.key)))continue;
   const angle=a.end-a.start,arc=(a.r+39)*angle,blocks=Math.max(1,Math.round(arc/162));
   const parts=Math.ceil(arc/(blocks*9)),step=angle/(blocks*parts),width=(a.r+53)*step;
   // 纹样跟着弧线转弯，分片在内外缘都有搭接，避免径向透出底色。
   c.save();c.translate(a.x,a.y);c.rotate(a.start+step*.5);
   for(let k=0;k<blocks*parts;k++){
     c.drawImage(img,0,k%parts*243/parts,68,243/parts,a.r+YD_APRON-1,-width*.5-.38,28,width+.76);
     c.rotate(step)
   }
   c.restore()
 }
}
function ydTrim(c,w){
 const img=ydArt.rail||(ydArt.rail=ydRail()),n=Math.max(1,Math.round(w.l/162)),d=w.l/n;
 c.save();c.translate(w.x,w.y);c.rotate(-Math.atan2(w.dx,w.dy));
 for(const s of [-1,1]){
  c.save();c.scale(s,1);
  for(let i=0;i<n;i++){
   c.drawImage(img,w.r+YD_APRON-1,i*d,28,d+.5)
  }
  c.restore()
 }
 c.restore()
}
// 滚动游玩只保留附近的原画合成层，十六间房不需要全部常驻显存。
const ydRoomCache=new Map();
function ydRoomArt(h){
 let a=ydRoomCache.get(h.key);
 if(a)ydRoomCache.delete(h.key);
 else a=ydPaintHall(h);
 ydRoomCache.set(h.key,a);
 if(ydRoomCache.size>5)ydRoomCache.delete(ydRoomCache.keys().next().value);
 return a
}
function ydWindLight(c){
 const wind=c.createLinearGradient(0,-3900,0,-2350);
 wind.addColorStop(0,'rgba(15,106,122,.156)');wind.addColorStop(1,'rgba(15,106,122,0)');
 return wind
}
function ydMasonry(c,x,y,X,Y){
 const rooms=ydRooms.filter(h=>{
   if(!ydArt[h.key])return h.x+h.w*.7>x&&h.x-h.w*.7<X&&h.y+1500>y&&h.y-1950<Y;
   const a=ydRoomCache.get(h.key)||ydHallFrame(h);
   return a.x+a.w+3>x&&a.x-3<X&&a.y+a.h+4>y&&a.y-4<Y
 });
 const roads=ydWays.filter(w=>Math.min(w.x,w.X)<X+340&&Math.max(w.x,w.X)>x-340&&Math.min(w.y,w.Y)<Y+340&&Math.max(w.y,w.Y)>y-430);
 const joints=(ydArt.joints||=ydBeamJoints()).filter(j=>j.x+145>x&&j.x-145<X&&j.y+340>y&&j.y-340<Y);
 const fill=(pad,offset,tint,boxes=[])=>{
  ydDeckPath(c,pad,offset,roads,boxes);
  if(pad>YD_APRON+3)for(const j of joints)ydBeamEdge(c,j,pad,offset);
  c.fillStyle=tint;c.fill()
 };
 // 桥腹先伸进承台，桥面再接上地坪。避免让埋进殿内的斜梁投影割开南侧整道墙。
 const art=rooms.filter(h=>ydArt[h.key]).map(ydRoomArt);
 for(const [d,col] of [[YD_DEPTH/KY,'#080b14'],[93,'#211e29'],[82,'#37333d'],[76,'#1a1922']])fill(YD_OUTER,d,col);
 if(!ydArt.soffit){
   const wall=ydSurface(267,144),d=wall.getContext('2d');
   d.drawImage(ydArt.hall,100,0,332,276,0,0,267,144);
   d.fillStyle='#0a0c19bc';d.fillRect(0,0,267,144);
   ydArt.soffit=c.createPattern(wall,'repeat')
 }
 fill(YD_OUTER,72,ydArt.soffit);
 fill(56,52,'#100f19');
 c.save();c.scale(1,1/KY);
 for(const a of art)ydDrawFoundation(c,a.room,a.base);
 c.restore();
 for(const [p,d,col] of [[YD_OUTER,0,'#0e1119'],[52,0,'#59505a'],[47,0,'#302c36'],[40,0,'#615549'],[37,0,'#302b33'],[29,0,'#8a7961']])fill(p,d,col);
 // 交汇处的栏石限在路基轮廓内，圆角补齐，不在路中留下斜切的残片。
 c.save();ydDeckPath(c,54,0,roads,[]);c.clip();
 ydCurveStones(c,roads);
 for(const w of roads)ydTrim(c,w);
 c.restore();
 for(const j of joints)ydJointStone(c,j);
 // 连续、不透明的行走层。挡住所有内侧栏杆、房间外沿和转角重合部分。
 fill(YD_APRON+3,0,'#171720');
 const tex=ydArt.cobble||(ydArt.cobble=ydCobble());
 if(!ydArt.paving){
  ydArt.paving=c.createPattern(tex,'repeat');
  ydArt.paving.setTransform({a:338/556,b:0,c:0,d:936/1536,e:0,f:0})
 }
 fill(YD_APRON,0,ydArt.paving,rooms.filter(h=>!ydArt[h.key]));
 // 保留碰撞使用的完整路径，渲染时让路面纹理、边沟与铁箍止于室外。
 c.save();c.beginPath();c.rect(x-1,y-1,X-x+2,Y-y+2);
 for(const a of art)ydRim(c,a.room,a.joins,a.room.x,a.room.y,1/KY);
 c.clip('evenodd');
 ydLayRoads(c,x,y,X,Y,roads,rooms);
 if(roads.length){
  c.save();ydDeckPath(c,YD_APRON-1,0,roads,[]);
  c.scale(1,1/KY);c.fillStyle=ydStoneGrain(c);c.fill();c.restore()
 }
 c.restore();
 // 桥面伸到前墙角但可行走面已收回时，按墙前脸的实际宽度终止斜栏。
 // 只复用被桥肩压住的那段原墙，贴角通路本身始终保留。
 for(const a of art)for(const end of a.returns){
   const {left,right,bottom}=ydStructure(a.room),wall=a.base.front;
   const offset=end<0?0:right-left-161;
   c.drawImage(wall,offset,0,161,wall.height,a.room.x+left+offset,a.room.y+(bottom-1)/KY,161,(YD_DEPTH+1)/KY)
 }
 // 色温在闸口渐变。只影响新区域的桥面与井壁，不叠到人物、预警和房间原画上。
 if(y< -2350){
  c.fillStyle=ydWindLight(c);c.fillRect(x,y,X-x,Y-y)
 }
 if(X>3050){
  const tint=ydEastTint(c);
  c.save();c.fillStyle=tint;
  for(let i=0;i<12;i++){c.globalAlpha=(i+.5)/12;c.fillRect(3050+50*i,y,50,Y-y)}
  c.globalAlpha=1;c.fillRect(3650,y,Math.max(0,X-3650),Y-y);c.restore()
 }
 for(const a of art)c.drawImage(a.cv,a.x,a.y,a.w,a.cv.height/KY);
}
// 取原石桥上的火盆，固定在桥头及转弯外沿，始终竖直。火盆与光照都不再左右摇摆。
function ydSconce(){
 const cv=document.createElement('canvas');cv.width=94;cv.height=120;
 const c=cv.getContext('2d');
 c.beginPath();
 for(const [x,y] of [[5,116],[3,50],[11,47],[13,38],[23,42],[29,27],[37,30],[43,11],[51,6],[58,32],[65,31],[72,44],[82,42],[81,51],[90,52],[91,117]])c.lineTo(x,y);
 c.closePath();c.clip();c.drawImage(ydArt.span,860,193,94,120,0,0,94,120);
 return cv
}
function ydLampSites(){
 const sites=[];
 const post=(px,py,dx,dy)=>{
  if(ydInside(px,py,-32)||ydInside(px,py-50,-29)||ydInside(px,py-94,-24))return;
  if(ydLocks.some(a=>Math.abs(a.x-px)<290&&Math.abs(a.y-py)<282))return;
  if(ydRooms.some(h=>px>h.x+h.box[0]-99&&px<h.x+h.box[2]+99&&py>h.y+h.box[1]-(h.key==='gate'?200:115)&&py<h.y+h.box[3]+136))return;
  if(sites.some(a=>Math.hypot(a.x-px,(a.y-py)*KY)<172))return;
  if(ydPierList.some(a=>Math.abs(a.x-px)<a.w*.6+43&&Math.abs(a.y-py)*KY<a.h+50))return;
  sites.push({x:px,y:py,dx,dy})
 };
 ydPierList||=ydPiers();
 for(const w of ydWays){
  if(w.hide||w.l<410||w.a==='entry')continue; // 狱门原画已有成对柱灯
  const count=Math.max(1,Math.round(w.l/535));
  for(let n=0;n<count;n++)for(const side of [-1,1]){
   const k=(n+.5)/count,m=side*(w.r+39)/w.l;
   const px=w.x+k*w.dx+m*w.dy,py=w.y+k*w.dy-m*w.dx;
   post(px,py,side*w.dy/w.l,-side*w.dx/w.l)
  }
 }
 return sites
}
function ydFixtures(c,x,y,X,Y){
 const tile=ydArt.sconce||(ydArt.sconce=ydSconce());
 for(const a of ydArt.lamps||=ydLampSites()){
  const px=a.x,py=a.y*KY;
  if(px<x-110||px>X+110||py<y-82||py>Y+140)continue;
  c.save();c.translate(px,py);
  ydLampBase(c,a);
  ydGlow(c,0,-30,107,'243,122,41',.17);
  c.drawImage(tile,-23,-53,46,59);
  ydGlow(c,0,-32,37,'255,180,77',.20);
  c.restore()
 }
}
function ydTerrain(c,x,y,X,Y){
 ydWell(c,x,y,X,Y);
 ydDistance(c,x,y,X,Y);ydPosts(c,x,y,X,Y);
 c.save();c.scale(1,KY);ydMasonry(c,x,y/KY,X,Y/KY);c.restore();
 ydFixtures(c,x,y,X,Y)
}
// 静态地形按世界分块复用。每块四边多画两像素，覆盖非整数镜头位置的采样边界。
// 不逐帧烘焙地砖和遮罩，也不在手机上分配整张大地图的画布。
const ydTiles=new Map();
function ydDrawTiles(c,x,y,X,Y,clip,lights,limit=16){
 const w=640,h=448,bleed=2,scale=1.25;
 const left=Math.floor(x/w),top=Math.floor(y/h),cols=Math.ceil(X/w)-left,rows=Math.ceil(Y/h)-top;
 // 极宽屏或首领远镜时整帧直接画一次，避免可见区大于缓存后反复驱逐同一批图块。
 if(cols*rows>16)return ydTerrain(c,x,y,X,Y);
 for(let j=top;j<top+rows;j++)for(let i=left;i<left+cols;i++){
  const a=i*w-bleed,b=j*h-bleed,W=w+2*bleed,H=h+2*bleed,base=i+','+j;
  // 仅与光场相交的图块增加照明键。使用同一 16 块上限，素材重载与退本仍由 ydTiles 统一回收。
  let mask=0;
  if(lights)for(const q of lights)if(q.x<a+W&&q.X>a&&q.y<b+H&&q.Y>b)mask|=q.bit;
  const id=mask?base+':'+mask+(khFloorWash.dim?'d':''):base;
  let tile=ydTiles.get(id);
  if(tile)ydTiles.delete(id);
  else{
   if(ydTiles.size>=limit){
    const oldest=ydTiles.keys().next().value;
    tile=ydTiles.get(oldest);ydTiles.delete(oldest)
   }else{
    tile=document.createElement('canvas');tile.width=W*scale;tile.height=H*scale
   }
   const ctx=tile.getContext('2d');
   ctx.setTransform(scale,0,0,scale,-a*scale,-b*scale);
   const original=mask&&ydTiles.get(base);
   if(original){
    // 首次接战时复用刚走过的普通地形，不重做道路、遮罩与砖面。
    ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(original,0,0);ctx.restore()
   }else ydTerrain(ctx,a,b,a+W,b+H);
   if(mask)khFloorWash.tile(ctx,mask)
  }
  ydTiles.set(id,tile);
  if(clip){
   const dx=W/tile.width,dy=H/tile.height;
   const l=Math.max(0,Math.floor((clip[0]-a)/dx)),t=Math.max(0,Math.floor((clip[1]-b)/dy));
   const w=Math.min(tile.width,Math.ceil((clip[2]-a)/dx))-l,h=Math.min(tile.height,Math.ceil((clip[3]-b)/dy))-t;
   if(w>0&&h>0)c.drawImage(tile,l,t,w,h,a+l*dx,b+t*dy,w*dx,h*dy)
  }else c.drawImage(tile,a,b,W,H)
 }
 if(lights)khFloorWash.pack=true
}
// 仅入口群怪复用已经合成光照的地砖。缓冲从原 16 块地砖的像素预算中扣除。
// 转场、画布改变或地砖覆盖范围过大时，归还本场景占用的槽位。
function ydDeckDrop(){
 const r=khPilotSheets[0];
 if(r.src!==ydTiles)return;
 if(r.cv)r.cv.width=r.cv.height=1;
 khPilotSheets[0]={}
}
function ydDeck(c,clip,lights){
 const m=c.getTransform?.(),pad=48;
 const sw=c.canvas.width+2*pad,sh=c.canvas.height+2*pad;
 const l=Math.floor(clip[0]/640),t=Math.floor(clip[1]/448);
 const R=Math.ceil(clip[2]/640),B=Math.ceil(clip[3]/448);
 const limit=16-Math.ceil(sw*sh/(805*565));
 if(!m||m.b||m.c||!(m.a>0&&m.d>0)||limit<12||(R-l)*(B-t)>limit){
  ydDeckDrop();return ydDrawTiles(c,...clip,clip,lights)
 }
 let mask=0;
 for(const q of lights)mask|=q.bit;
 if(khFloorWash.dim)mask=~mask;
 const r=khPilotSheets[0];
 // 先让原路径预热一次。边缘仅使用已经参与该帧绘制的地砖，避免为缓存预读新砖。
 const stable=r.src===ydTiles&&ydTiles.size&&r.sw===sw&&r.sh===sh&&
  r.l===l&&r.t===t&&r.R===R&&r.B===B&&r.mask===mask&&
  Math.abs(m.a/r.a-1)*sw<.12&&Math.abs(m.d/r.d-1)*sh<.12;
 if(!stable){
  if(r.cv&&(r.cv.width!==sw||r.cv.height!==sh)){
   r.cv.width=r.cv.height=1;r.cv=r.buf=null
  }
  Object.assign(r,{src:ydTiles,sw,sh,l,t,R,B,mask,a:m.a,d:m.d,ready:false});
  return ydDrawTiles(c,...clip,clip,lights,r.cv?limit:16)
 }
 let dx=Math.round(m.e-r.x+(sw/2-pad-r.x)*(m.a/r.a-1));
 let dy=Math.round(m.f-r.y+(sh/2-pad-r.y)*(m.d/r.d-1));
 if(!r.ready||Math.abs(dx)>pad-3||Math.abs(dy)>pad-3){
  while(ydTiles.size>limit){
   const id=ydTiles.keys().next().value,tile=ydTiles.get(id);
   tile.width=tile.height=1;ydTiles.delete(id)
  }
  if(!r.cv){const layer=khTryLayer(sw,sh);r.cv=layer?.cv;r.buf=layer?.ctx}
  const b=r.buf;
  if(!b){ydDeckDrop();return ydDrawTiles(c,...clip,clip,lights)}
  const box=[Math.max(l*640,(-m.e-pad-2)/m.a),Math.max(t*448,(-m.f-pad-2)/m.d),
   Math.min(R*640,(sw-pad-m.e+2)/m.a),Math.min(B*448,(sh-pad-m.f+2)/m.d)];
  b.save();b.setTransform(1,0,0,1,0,0);b.clearRect(0,0,sw,sh);
  b.setTransform(m.a,0,0,m.d,m.e+pad,m.f+pad);
  ydDrawTiles(b,...box,box,lights,limit);b.restore();
  Object.assign(r,{x:m.e,y:m.f,a:m.a,d:m.d,ready:true});dx=dy=0
 }
 c.save();c.setTransform(1,0,0,1,0,0);
 c.drawImage(r.cv,dx-pad,dy-pad);c.restore();
 khFloorWash.pack=true
}
function ydGround(c,g,hw,hh){
 khFloorWash.pack=false;
 if(SCENE.props?.at(-1)?.k==='ydDoor')SCENE.props.pop();
 if(NOW>=ydNextLoad)ydLoadArt();
 if(ydRefreshAt!==Infinity&&(!ydPending.size||NOW>=ydRefreshAt)){ydDeckDrop();for(const tile of ydTiles.values())khPilotFree(tile);ydTiles.clear();ydRefreshAt=Infinity}
 if(!ydArt.abyss||!ydArt.hall||!ydArt.span)return ydBareGround(c,g);
 const z=VIEW.z,[X,Y]=W2S(0,0);
 c.save();c.translate(X,Y);c.scale(z,z);
 // 按震屏后的可见区域取整到原图像素，保留接缝与边缘采样余量。
 if(g.ydRaid&&!bpAngle(g)){
  const clip=[(-X-4)/z,(-Y-4)/z,(LW-X+4)/z,(LH-Y+4)/z];
  // 首领战侧光压暗一档。两档各有自己的地砖键，开战那一刻换一次，之后照样不用逐帧叠光。
  khFloorWash.dim=!!g.boss?.combat;
  ydDeck(c,clip,khFloorWash.visible(hw,hh))
 }else{
  ydDeckDrop();
  ydDrawTiles(c,CAM.x-hw-48,(CAM.y-hh)*KY-48,CAM.x+hw+48,(CAM.y+hh)*KY+48)
 }
 for(const gate of ydLocks)ydDoorLayer(c,g,gate,hw,hh);
 c.restore()
}
function ydGlow(c,x,y,r,rgb,k){
 const grad=c.createRadialGradient(x,y,0,x,y,r);
 grad.addColorStop(0,'rgba('+rgb+','+k+')');grad.addColorStop(1,'rgba('+rgb+',0)');
 c.fillStyle=grad;c.fillRect(x-r,y-r,2*r,2*r)
}
function ydBrazier(c,x,y,s){
 c.save();c.translate(x,y);c.scale(s,s);
 c.fillStyle='#090f19a8';c.beginPath();c.ellipse(2,2,29,12,0,0,TAU);c.fill();
 const tile=ydArt.span;
 c.drawImage(tile,tile.width*.071,tile.height*.086,tile.width*.093,tile.height*.132,-24,-94,48,96);
 c.globalCompositeOperation='lighter';
 ydGlow(c,0,-74,65,'245,110,27',.29+.04*Math.cos(x+NOW*9));c.restore()
}
// 门柱和铁栅用人物已有的脚点排序。只缓存当前闸门大小的一块，不占全屏层。
function ydDoorLayer(c,g,gate,hw,hh){
 const {reg,x,y}=gate;
 if(Math.abs(CAM.x-x)>hw+450||Math.abs(CAM.y-y)>hh+500)return;
 const east=reg===2,ax=east?80:266,ay=east?430:213,w=ax*2,h=ay+(east?104:48);
 const foot=y+(east?216:0);
 if(!SCENE.props)return ydLockArt(c,g,gate);
 // 北柱的脚点在整条通路以北，必须先于所有骑手与契兽落笔。
 // 南柱和启闭中的铁栅继续走前景排序，避免把两柱当成一整块前景。
 if(east){
   const id=RAID_BOSS[2*reg-2];
   c.save();c.translate(x,y*KY);
   ydEndPost(c,-1,id,g.gates[reg]||g.ydKills.includes(id));c.restore()
 }
 let art=ydArt.doorLayer;
 if(!art||art.reg!==reg){
   const cv=ydSurface(w*1.5,h*1.5);
   art=ydArt.doorLayer={reg,x,y:foot,k:'ydDoor',sp:{cv,ax,ay,w,h}}
 }
 const open=g.gates[reg],moving=open&&g.t-g.ydDoorTimes?.[reg]<1.25;
 // 东闸以南柱脚点排序，沿桥北侧通行的队员也要进入避让范围。
 const near=u=>u.y<=foot&&u.y>=(east?y-216:foot-188/KY)&&Math.abs(u.x-x)<ax+30;
 // 无遮挡的静止闸门复用上帧。开合、点亮封印和有人经过时及时更新。
 const key=moving||g.party.some(u=>near(u)||u.pet&&near(u.pet))?null:
   (open?16:0)+g.ydKills.length;
 if(key!==null&&key===art.key){SCENE.props.push(art);return}
 art.key=key;
 const d=art.sp.cv.getContext('2d');
 d.setTransform(1.5,0,0,1.5,0,0);d.clearRect(0,0,w,h);
 d.save();d.translate(ax-x,ay-foot*KY);
 ydLockArt(d,g,gate,east);
 // 从背面贴闸时局部让出人物和契兽。两侧封印仍然可见。
 const reveal=u=>{
   if(!near(u))return;
   const px=u.x,py=u.y*KY-36;
   const mask=d.createRadialGradient(px,py,17,px,py,67);
   mask.addColorStop(0,'rgba(0,0,0,.79)');mask.addColorStop(1,'transparent');
   d.fillStyle=mask;d.fillRect(px-68,py-68,136,136)
 };
 // 东闸两枚印分别落在北侧高柱、南侧桥腹上。铁栅不可被密集队员反复擦空。
 if(!east&&reg!==3){
   d.globalCompositeOperation='destination-out';
   for(const u of g.party){reveal(u);if(u.pet&&u.alive)reveal(u.pet)}
 }
 d.restore();SCENE.props.push(art)
}
// 断风闸沿桥肩起柱，北印悬在短挑梁上，南印嵌在桥腹前脸。
// 南北两端同时为桥面和栏石留出宽度，不让印记占据通行面。
function ydEndPost(c,side,id,lit){
 const north=side<0,seat=side*216*KY,top=north?seat-106:seat-11;
 const h=north?105:YD_DEPTH+3;
 c.save();c.translate(0,top);
 c.drawImage(ydArt.hall,103,5,112,295,-35,0,70,h);
 c.drawImage(ydArt.hall,103,190,112,60,-42,h-17,84,19);
 c.save();c.translate(0,north?h-3:4);
 ydStoneSeat(c,0,1,-14,13,51,8,north?8:12);
 c.restore();
 if(north){
   // 短梁收在立柱上，吊环和斜撑都以梁端为基准，避免字牌正好位于骑手头顶。
   c.save();c.translate(-33,53);c.rotate(-.93);
   c.drawImage(ydArt.hall,103,191,112,51,-5,-41,11,55);c.restore();
   ydCourse(c,-98,-3,137,13);
   c.drawImage(ydArt.hall,103,190,112,54,-97,6,68,10);
   c.drawImage(ydArt.hall,104,191,112,51,-38,8,76,16)
   for(const x of [-80,-56])c.drawImage(ydArt.hall,105,6,68,156,x,12,5,26)
 }
 ydSealStone(c,north?-67:0,north?47:19,id,lit,north?.92:.77);
 c.restore()
}
function ydLockArt(c,g,gate,northDrawn=false){
 const {reg,x,y}=gate;
 const open=!!g.gates[reg],east=reg===2;
 const age=open&&g.ydDoorTimes?.[reg]!=null?g.t-g.ydDoorTimes[reg]:2;
 const f=open?clamp(age/1.25,0,1):0;
 const ids=RAID_BOSS.slice(2*reg-2,2*reg);
 c.save();c.translate(x,y*KY);
 if(east){
  // 东闸横向通行，门柱锚在上下两岸；铁栅开启后完全让出桥面。
  for(const side of [-1,1]){
   const idx=side<0?0:1;
   const lit=open||g.ydKills.includes(ids[idx]);
   if(f<1){
    c.save();c.scale(1,side);
    c.fillStyle='#0f101a';c.fillRect(-13,f*125,26,(1-f)*125);
    c.fillStyle='#5b524a';c.fillRect(-8,f*125,16,(1-f)*125);
    for(let i=0;i<6;i++){
     const at=i*22+f*125;
     if(at<122){c.fillStyle='#a58a5d';c.fillRect(-11,at,22,4)}
    }
    c.restore()
   }
   if(side>0||!northDrawn)ydEndPost(c,side,ids[idx],lit);
  }
  c.restore();return
 }
 for(const s of [-1,1]){
  c.save();c.scale(s,1);
  c.save();c.translate(205,2);
  ydStoneSeat(c,1,0,-38,44,42,10,21);c.restore();
  c.save();
  // 裁掉柱子旁边的背景，用同一根石柱的横梁压住切口。
  c.beginPath();c.moveTo(170,-164);c.lineTo(177,-176);c.lineTo(230,-176);c.lineTo(238,-164);
  c.lineTo(235,0);c.lineTo(240,9);c.lineTo(240,16);c.lineTo(169,16);c.lineTo(169,8);c.lineTo(174,0);c.closePath();c.clip();
  c.drawImage(ydArt.hall,103,0,112,306,169,-172,71,188);
  c.drawImage(ydArt.hall,103,190,112,63,169,-176,71,33);
  c.restore();
  ydBrazier(c,200,8,.78);c.restore();
  if(f===1)continue;
  // 门底对齐实际止步线。向南的宴门保留两枚封印，避免横梁压住整队。
  c.save();c.translate(s*(91+f*197),0);if(reg===3)c.scale(1,.30);c.globalAlpha=(1-f)*(reg===3?.84:1);
  const metal=c.createLinearGradient(-90,0,90,0);metal.addColorStop(0,'#161721');metal.addColorStop(.41,'#524841');metal.addColorStop(1,'#12151d');
  for(let i=0;i<8;i++){let x=i*24-89;c.fillStyle='#08080b';c.fillRect(x,-157,14,155);c.fillStyle=metal;c.fillRect(x+1,-157,9,155)}
  for(let y of [-165,-90,-16]){c.fillStyle='#090c15';c.fillRect(-93,y-1,186,20);c.fillStyle=metal;c.fillRect(-93,y+1,186,14);c.fillStyle='#99744b';c.fillRect(-93,y+1,186,2)}
  const id=ids[s<0?0:1];
  if(reg!==3)ydSealStone(c,0,-83,id,open||g.ydKills.includes(id));c.restore();
  // 南向闸门的人物在栅后，印记嵌在两侧实柱，留出门心的通行视野。
  if(reg===3)ydSealStone(c,s*204,-111,id,g.ydKills.includes(id))
 }
 c.restore()
}
function ydSealStone(c,x,y,id,lit,size=1){
 c.save();c.translate(x,y);c.rotate(Math.PI*.25);
 const r=20*size;
 c.fillStyle='#191720';c.strokeStyle=lit?'#89f7e5':'#e4a057';c.lineWidth=3;c.fillRect(-r,-r,2*r,2*r);c.strokeRect(-r,-r,2*r,2*r);
 ydGlow(c,0,0,43,lit?'82,228,221':'243,127,41',.6);c.rotate(-Math.PI*.25);
 txt(c,MOB[id].n.split(' · ').pop()[0],0,0,'700 18px '+FONTS,lit?'#bafffa':'#ffd795','center',2);c.restore()
}
