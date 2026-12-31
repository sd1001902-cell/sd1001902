// 幽都狱的背景、石桥、牢殿和角色共用原版 W2S。世界坐标 y 在画面中只压缩一次。
const YD_APRON=24;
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
// 原画上不含墙、灯、牢笼的地板区域。按房间实际边界对齐，上下墙体保留原比例。
const ydPaving={
 gate:  [.065,.438,.899,.681],
 plague:[.073,.342,.918,.844],
 court: [.058,.348,.791,.851],
 hall:  [.105,.400,.895,.946],
 pen:   [.080,.452,.919,.914], pool:  [.085,.416,.916,.91],
 winch: [.078,.387,.915,.921], nest:  [.075,.384,.932,.912],
 post:  [.093,.496,.897,.913], raven: [.085,.490,.912,.93],
 workshop:[.09,.497,.91,.928], dance: [.076,.465,.920,.939],
 store: [.10,.458,.916,.93],   dry:   [.08,.452,.93,.921],
 caravan:[.091,.465,.92,.915], banquet:[.095,.463,.905,.930]
};
function ydPaintHall(h){
 const img=ydArt[h.key],w=img.width,v=img.height,[l,t,r,b]=h.box;
 const [u0,v0,u1,v1]=ydPaving[h.key],pad=YD_APRON;
 const width=(r-l+2*pad)/(u1-u0),k=width/w;
 const roof=Math.round(v0*v*k),floor=Math.round((b-t+2*pad)*KY),foot=Math.round((1-v1)*v*k);
 const cv=document.createElement('canvas');
 cv.width=Math.round(width);cv.height=roof+floor+foot;
 const c=cv.getContext('2d');
 if(ydStudios[h.key])ydStudioFloor(c,h,img,-l+pad+u0*width,roof+(pad-t)*KY);
 else for(const [y,Y,from,len] of [[0,v0,0,roof],[v0,v1,roof,floor],[v1,1,roof+floor,foot]]){
  c.drawImage(img,0,v*y,w,v*(Y-y),0,from,cv.width,len);
  // 狱门和刑场的原画保留墙脚、侧崖和南沿。独立地坪按可行走区铺开，不纵向拉伸门前的一窄条。
  const ground=h.key==='gate'?ydArt.slate:ydArt.dust;
  if(y===v0&&ground){
   c.save();c.translate((u0+u1)*width/2,0);
   ydPavedInset(c,ground,0,1,r-l+2*pad,from,from+len,.057,.065);
   c.restore()
  }
 }
 // 只在原画最外缘（不可站立区域）收暗。房间内不挖孔，不让桥栏或深渊透出。
 c.globalCompositeOperation='destination-in';
 for(const [x,y,lo,hi] of [[cv.width,0,.052,.05],[0,cv.height,.09,.059]]){
  const a=c.createLinearGradient(0,0,x,y);
  a.addColorStop(0,'transparent');a.addColorStop(lo,'black');a.addColorStop(1-hi,'black');a.addColorStop(1,'transparent');
  c.fillStyle=a;c.fillRect(0,0,cv.width,cv.height)
 }
 const x=h.x+l-pad-u0*width,y=h.y+t-pad-roof/KY,height=cv.height/KY;
 // 只在相连的道路上收掉原画的外墙；过渡带始终在实心石面之上。
 // 在小画布生成一次距离遮罩，既不按每个出口手绘，也不在走动时重算。
 const mw=384,mh=Math.round(384*height*KY/width);
 const mask=document.createElement('canvas');mask.width=mw;mask.height=mh;
 const mc=mask.getContext('2d'),pixels=mc.createImageData(mw,mh);
 const local=ydWays.filter(w=>Math.min(w.x,w.X)<x+width+400&&Math.max(w.x,w.X)>x-400&&Math.min(w.y,w.Y)<y+height+400&&Math.max(w.y,w.Y)>y-400);
 // 道路上方绝不留墙体。遮罩取样的羽化仅用于路肩与室内过渡，不能用来判定通行。
 c.save();c.translate(-x,-y*KY);c.scale(1,KY);
 c.beginPath();c.rect(x,y,width,height);c.rect(h.x+l-3,h.y+t-3,r-l+6,b-t+6);c.clip('evenodd');
 ydDeckPath(c,8,0,local,ydRooms.filter(q=>q!==h));c.globalCompositeOperation='destination-out';c.fillStyle='#000';c.fill();
 c.restore();
 const ramp=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
 for(let j=0;j<mh;j++)for(let i=0;i<mw;i++){
  const wx=x+(i+.5)*width/mw,wy=y+(j+.5)*height/mh;
  const sx=Math.max(h.x+l-wx,wx-h.x-r),sy=Math.max(h.y+t-wy,wy-h.y-b),edge=Math.max(sx,sy);
  if(edge< -100)continue;
  let d=Infinity;
  for(const w of local){
   const vx=wx-w.x,vy=wy-w.y,a=clamp((vx*w.dx+vy*w.dy)/(w.l*w.l),0,1);
   const dx=vx-w.dx*a,dy=vy-w.dy*a;
   d=Math.min(d,Math.sqrt(dx*dx+dy*dy)-w.r)
  }
  const fade=ramp((edge+100)/100)*(1-ramp((d-35)/50));
  pixels.data[(j*mw+i)*4+3]=Math.round(255*fade)
 }
 mc.putImageData(pixels,0,0);c.globalCompositeOperation='destination-out';
 c.drawImage(mask,0,0,cv.width,cv.height);
 return {cv,x,y,w:width,h:height}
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
function ydMasonry(c,x,y,X,Y){
 const rooms=ydRooms.filter(h=>h.x+h.w*.7>x&&h.x-h.w*.7<X&&h.y+1300>y&&h.y-1450<Y);
 const roads=ydWays.filter(w=>Math.min(w.x,w.X)<X+340&&Math.max(w.x,w.X)>x-340&&Math.min(w.y,w.Y)<Y+340&&Math.max(w.y,w.Y)>y-430);
 const fill=(pad,offset,tint,boxes=[])=>{
  ydDeckPath(c,pad,offset,roads,boxes);c.fillStyle=tint;c.fill()
 };
 // 结构厚度、桥沿与装饰都先画在整块地面的下方。
 for(const [p,d,col] of [[59,124,'#080b14'],[58,93,'#211e29'],[58,82,'#37333d'],[58,76,'#1a1922']])fill(p,d,col,rooms);
 const art=rooms.filter(h=>ydArt[h.key]).map(ydRoomArt);
 for(const [p,d,col] of [[56,52,'#100f19'],[56,0,'#0e1119'],[52,0,'#59505a'],[47,0,'#302c36'],[40,0,'#615549'],[37,0,'#302b33'],[29,0,'#8a7961']])fill(p,d,col);
 for(const w of roads)ydTrim(c,w);
 // 连续、不透明的行走层。挡住所有内侧栏杆、房间外沿和转角重合部分。
 fill(YD_APRON+3,0,'#171720');
 const tex=ydArt.cobble||(ydArt.cobble=ydCobble());
 if(!ydArt.paving){
  ydArt.paving=c.createPattern(tex,'repeat');
  ydArt.paving.setTransform({a:338/556,b:0,c:0,d:936/1536,e:0,f:0})
 }
 fill(YD_APRON,0,ydArt.paving,rooms);
 ydLayRoads(c,x,y,X,Y,roads,rooms);
 // 色温在闸口渐变。只影响新区域的桥面与井壁，不叠到人物、预警和房间原画上。
 if(y< -2350){
  const wind=c.createLinearGradient(0,-3900,0,-2350);
  wind.addColorStop(0,'rgba(15,106,122,.156)');wind.addColorStop(1,'rgba(15,106,122,0)');
  c.fillStyle=wind;c.fillRect(x,y,X-x,Y-y)
 }
 if(X>3050){
  const tint=c.createLinearGradient(0,-4050,0,-930);
  tint.addColorStop(0,'rgba(61,18,73,.30)');tint.addColorStop(.53,'rgba(81,33,54,.16)');tint.addColorStop(1,'rgba(168,67,18,.21)');
  c.save();c.fillStyle=tint;
  for(let i=0;i<12;i++){c.globalAlpha=(i+.5)/12;c.fillRect(3050+50*i,y,50,Y-y)}
  c.globalAlpha=1;c.fillRect(3650,y,Math.max(0,X-3650),Y-y);c.restore()
 }
 for(const a of art)c.drawImage(a.cv,a.x,a.y,a.w,a.h);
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
function ydFixtures(c,x,y,X,Y){
 const tile=ydArt.sconce||(ydArt.sconce=ydSconce());
 const post=(px,py)=>{
  py*=KY;
  if(px<x-110||px>X+110||py<y-80||py>Y+150)return;
  ydGlow(c,px,py-30,107,'243,122,41',.17);
  c.drawImage(tile,px-23,py-53,46,59);
  ydGlow(c,px,py-32,37,'255,180,77',.20)
 };
 for(const w of ydWays){
  if(w.hide||w.l<410||Math.max(w.x,w.X)<x-400||Math.min(w.x,w.X)>X+400||Math.max(w.y,w.Y)*KY<y-300||Math.min(w.y,w.Y)*KY>Y+340)continue;
  const count=Math.max(1,Math.round(w.l/535));
  for(let n=0;n<count;n++)for(const side of [-1,1]){
   const k=(n+.5)/count,m=side*(w.r+39)/w.l;
   const px=w.x+k*w.dx+m*w.dy,py=w.y+k*w.dy-m*w.dx;
   if(ydInside(px,py,-35)||ydInside(px,py-50,-30)||ydInside(px,py-94,-27))continue;
   post(px,py)
  }
 }
 // 铁殿转角外侧的两处落柱。
 post(2431,-1125);post(2747,-1000)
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
 for(const gate of ydLocks)ydLockArt(c,g,gate,hw,hh);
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
function ydLockArt(c,g,gate,hw,hh){
 const {reg,x,y}=gate;
 if(Math.abs(CAM.x-x)>hw+450||Math.abs(CAM.y-y)>hh+500)return;
 const open=!!g.gates[reg],east=reg===2;
 const age=open&&g.ydDoorTimes?.[reg]!=null?g.t-g.ydDoorTimes[reg]:2;
 const f=open?clamp(age/1.25,0,1):0;
 const ids=RAID_BOSS.slice(2*reg-2,2*reg);
 c.save();c.translate(x,y*KY);
 if(east){
  // 东闸横向通行，门柱锚在上下两岸；铁栅开启后完全让出桥面。
  for(const side of [-1,1]){
   const y0=side*216*KY,idx=side<0?0:1;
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
   c.save();c.translate(0,y0-15);c.beginPath();for(const [a,b] of [[-27,-46],[27,-46],[36,-37],[31,29],[35,42],[-35,42],[-31,29],[-36,-37]])c.lineTo(a,b);c.closePath();c.clip();c.drawImage(ydArt.hall,103,6,112,300,-36,-46,72,89);c.restore();
   ydSealStone(c,0,y0-16,ids[idx],lit);
  }
  c.restore();return
 }
 for(const s of [-1,1]){
  c.save();c.scale(s,1);
  if(reg===3)c.translate(0,95);
  c.save();
  // 裁掉柱子旁边的背景，用同一根石柱的横梁压住切口。
  c.beginPath();c.moveTo(170,-164);c.lineTo(177,-176);c.lineTo(230,-176);c.lineTo(238,-164);
  c.lineTo(235,0);c.lineTo(240,9);c.lineTo(240,16);c.lineTo(169,16);c.lineTo(169,8);c.lineTo(174,0);c.closePath();c.clip();
  c.drawImage(ydArt.hall,103,0,112,306,169,-172,71,188);
  c.drawImage(ydArt.hall,103,190,112,63,169,-176,71,33);
  c.restore();
  ydBrazier(c,200,8,.78);c.restore();
  if(f===1)continue;
  // 南向进宴门时，从北岸接近，封闭的门体留在脚点前方。
  c.save();c.translate(s*(91+f*197),reg===3?96:0);if(reg===3)c.scale(1,.57);c.globalAlpha=1-f;
  const metal=c.createLinearGradient(-90,0,90,0);metal.addColorStop(0,'#161721');metal.addColorStop(.41,'#524841');metal.addColorStop(1,'#12151d');
  for(let i=0;i<8;i++){let x=i*24-89;c.fillStyle='#08080b';c.fillRect(x,-157,14,155);c.fillStyle=metal;c.fillRect(x+1,-157,9,155)}
  for(let y of [-165,-90,-16]){c.fillStyle='#090c15';c.fillRect(-93,y-1,186,20);c.fillStyle=metal;c.fillRect(-93,y+1,186,14);c.fillStyle='#99744b';c.fillRect(-93,y+1,186,2)}
  const id=ids[s<0?0:1];
  if(reg===3)c.scale(1,1/.57);
  ydSealStone(c,0,reg===3?-47:-83,id,open||g.ydKills.includes(id));c.restore()
 }
 c.restore()
}
function ydSealStone(c,x,y,id,lit){
 c.save();c.translate(x,y);c.rotate(Math.PI*.25);
 c.fillStyle='#191720';c.strokeStyle=lit?'#89f7e5':'#e4a057';c.lineWidth=3;c.fillRect(-20,-20,40,40);c.strokeRect(-20,-20,40,40);
 ydGlow(c,0,0,43,lit?'82,228,221':'243,127,41',.6);c.rotate(-Math.PI*.25);
 txt(c,MOB[id].n.split(' · ').pop()[0],0,0,'700 18px '+FONTS,lit?'#bafffa':'#ffd795','center',2);c.restore()
}
