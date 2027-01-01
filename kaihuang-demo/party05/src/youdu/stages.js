// 世界地形只看房间、道路和画材。墙、台、器物的支脚始终位于可行走矩形外。
// 原画最后一个立体物的下沿 / 墙宽 / 墙高 / 无立体物的石板取样 / 柱间器物。
const ydStudios={
 gate:   [.432,1650,310],
 court:  [.357,1426,283],
 plague: [.337,943,168,[.26,.46,.46,.28],[3,2]],
 hall:   [.359,1012,185,[.32,.50,.35,.24],[2,9]],
 pen:    [.405,930,190,null,[2,2]],
 pool:   [.517,1110,284,[.33,.54,.34,.21],[3,1]],
 winch:  [.393,925,179,null,[0,0]],
 nest:   [.415,1180,243,[.32,.46,.36,.24],[0,1]],
 post:   [.461,885,178,null,[6,7]],
 raven:  [.484,970,207,[.34,.49,.31,.25],[6,6]],
 workshop:[.426,905,181,null,[4,7]],
 dance:  [.464,967,194,[.31,.54,.32,.22],[4,5]],
 store:  [.449,906,173,null,[8,8]],
 dry:    [.452,980,190,[.32,.56,.34,.25],[11,9]],
 caravan:[.486,915,189,[.33,.52,.34,.23],[8,11]],
 banquet:[.391,1038,208,null,[10,9]]
};
function ydSurface(w,h){
 const cv=document.createElement('canvas');cv.width=Math.round(w);cv.height=Math.round(h);
 return cv
}
// 只铺可踏的平面部分。使用窄边羽化使铜渠、风篦、踏石与四周同材质的地坪相接。
function ydPavedInset(c,img,v0,v1,w,y,bottom,edge=.07,top=0,round=false){
 const h=Math.round(bottom-y),cv=ydSurface(w,h),d=cv.getContext('2d');
 d.drawImage(img,0,img.height*v0,img.width,img.height*(v1-v0),0,0,w,h);
 d.globalCompositeOperation='destination-in';
 for(const [x,Y,p,q] of [[w,0,edge,edge],[0,h,top,.064]]){
   const a=d.createLinearGradient(0,0,x,Y);
   if(p)a.addColorStop(0,'transparent');
   a.addColorStop(p,'black');a.addColorStop(1-q,'black');a.addColorStop(1,'transparent');
   d.fillStyle=a;d.fillRect(0,0,w,h)
 }
 if(round){
   // 沿圆渠和风巢的弧线裁去原画两角自带的暗影。
   d.save();d.scale(w*.5,h*.56);d.translate(1,.79);
   const rim=d.createRadialGradient(0,0,.94,0,0,1.04);
   rim.addColorStop(0,'black');rim.addColorStop(1,'transparent');
   d.beginPath();d.rect(-1,0,2,1.1);d.clip();
   d.fillStyle=rim;d.fillRect(-1,0,2,1.1);d.restore()
 }
 c.drawImage(cv,-w*.5,y)
}
// 固定的石面凹痕与砂粒只烘一次。地面和桥面共用世界坐标，不使用战斗随机流。
function ydStoneGrain(c){
 if(!ydArt.grain){
   const cv=ydSurface(467,283),d=cv.getContext('2d'),rnd=mkRng(8187);
   for(let i=0;i<4800;i++){
     const x=rnd()*cv.width,y=rnd()*cv.height,w=.6+rnd()**3*2.6;
     d.fillStyle=i%3?'#0608103b':'#f1dec324';d.fillRect(x,y,w,.65+rnd()*.65);
     if(w>2.3){d.fillStyle='#ffeece26';d.fillRect(x,y+1.2,w*.74,.72)}
   }
   ydArt.grain=c.createPattern(cv,'repeat')
 }
 return ydArt.grain
}
function ydPatina(c,h){
 const [l,t,r,b]=h.box,n=t*KY,s=b*KY;
 c.save();c.beginPath();c.rect(l,n,r-l,s-n);c.clip();
 c.save();c.translate(-h.x,-h.y*KY);c.fillStyle=ydStoneGrain(c);
 c.fillRect(h.x+l,h.y*KY+n,r-l,s-n);c.restore();
 // 拐角积灰、碎屑和墙脚接触影。桥口不撒碎石，中间留作战斗读图。
 const rnd=mkRng(1847+ydRooms.indexOf(h));
 for(const side of [-1,1])for(const end of [-1,1]){
   const x=side<0?l:r,y=end<0?n:s;
   if(ydInside(h.x+x+side*10,h.y+y/KY+end*10)||
      ydInside(h.x+x+side*12,h.y+(y-end*68)/KY)||
      ydInside(h.x+x-side*82,h.y+y/KY+end*12))continue;
   const fog=c.createRadialGradient(x,y,0,x,y,168);
   fog.addColorStop(0,'#07071273');fog.addColorStop(1,'#07071200');
   c.fillStyle=fog;c.fillRect(x-168,y-168,336,336);
   for(let i=0;i<48;i++){
     const px=x-side*(6+196*rnd()**2),py=y-end*(4+94*rnd()**2);
     if(ydInside(h.x+x+side*21,h.y+py/KY)||ydInside(h.x+px,h.y+(y+end*20)/KY))continue;
     const w=1+rnd()**3*7;
     c.fillStyle='#09091598';c.beginPath();c.ellipse(px,py+1,w,w*.48,0,0,TAU);c.fill();
     c.fillStyle=h.reg===4?'#8e6248':'#776e64';c.fillRect(px-w*.78,py-w*.32,w*1.16,w*.36);
     c.fillStyle='#ceb58c81';c.fillRect(px-w*.63,py-w*.34,w*.73,.9)
   }
 }
 c.restore()
}
// 从实际道路的胶囊轮廓取四边开口。多路交汇只铺一次门槛，不改任何通行数据。
function ydPortals(h,roads){
 const [l,t,r,b]=h.box;
 const sides=[];
 for(const [vertical,edge,start,end,sign] of [[0,t,l,r,-1],[0,b,l,r,1],[1,l,t,b,-1],[1,r,t,b,1]]){
   const at=edge+sign*8,k=vertical?KY:1;
   const hits=v=>roads.some(w=>{
     const a=vertical?w.x-h.x:w.y-h.y,b=vertical?w.X-h.x:w.Y-h.y;
     // 路中心在墙外的贴角弯道也可能切到实地坪，按桥宽核验。
     if(Math.max((a-edge)*sign,(b-edge)*sign)<52||Math.min((a-edge)*sign,(b-edge)*sign)>w.r)return false;
     const x=h.x+(vertical?at:v)-w.x,y=h.y+(vertical?v:at)-w.y;
     const u=clamp((x*w.dx+y*w.dy)/(w.l*w.l),0,1);
     return (x-w.dx*u)**2+(y-w.dy*u)**2<=(w.r+31)**2
   });
   const mouths=[];
   let from=null;
   for(let v=start;v<=end+4;v+=4){
     if(v<end&&hits(v)){if(from===null)from=v;continue}
     if(from===null)continue;
     let x=from*k,stop=Math.min(end,v)*k;
     // 石肩以内放不下一块完整端石，贴角的桥口直接与转角共用端点。
     if(x-start*k<YD_LEDGE)x=start*k;
     if(end*k-stop<YD_LEDGE)stop=end*k;
     const w=stop-x;
     from=null;if(w<40)continue;
     mouths.push([x,w]);
   }
   sides.push({vertical,edge,sign,mouths})
 }
 return sides
}
// 一座斜桥占据相邻两条边时，把两处开口还原成同一个跨桥断面。
// 地面、路面、门槛共享两条桥栏与地坪边界的交点。
function ydJoins(h,sides){
 const [l,t,r,b]=h.box,joins=[];
 for(const i of [0,1])for(const k of [2,3]){
   const x=k===2?l:r,y=(i===0?t:b)*KY;
   const row=sides[i].mouths.find(([u,w])=>Math.abs(x-u-(k===2?0:w))<.01);
   const col=sides[k].mouths.find(([v,d])=>Math.abs(y-v-(i===0?0:d))<.01);
   if(!row||!col)continue;
   joins.push({row,col,x,y,dx:(k===2?1:-1)*row[1],dy:(i===0?1:-1)*col[1]})
 }
 return joins
}
function ydRim(c,h,joins,cx,cy,scale){
 const [l,t,r,b]=h.box;
 let first=true;
 const point=(x,y)=>{
   if(first)c.moveTo(cx+x,cy+y*scale);
   else c.lineTo(cx+x,cy+y*scale);
   first=false
 };
 for(const [x,y,flip] of [[l,t*KY,0],[r,t*KY,1],[r,b*KY,0],[l,b*KY,1]]){
   const j=joins.find(q=>q.x===x&&q.y===y);
   if(!j)point(x,y);
   else{
     point(x+(flip?j.dx:0),y+(flip?0:j.dy));
     point(x+(flip?0:j.dx),y+(flip?j.dy:0))
   }
 }
 c.closePath()
}
function ydCrossSill(c,h,turn){
 const {x,y,dx,dy}=turn;
 c.save();c.translate(x,y);
 c.scale(Math.sign(dx),Math.sign(dy));
 const w=Math.abs(dx),d=Math.abs(dy)/KY,len=Math.hypot(w,d);
 // 先在世界平面砌砖，再与桥面一起投影。两端嵌进岸石，桥口不另立门柱。
 c.scale(1,KY);
 c.translate(0,d);c.rotate(-Math.atan2(d,w));
 const n=Math.max(3,Math.round(len/92)),step=len/n;
 // 端石与压边同轴收口。用未旋转的房间矩形裁切会削掉两端的铜边。
 c.fillStyle='#15141e';c.fillRect(0,-36,len,72);
 for(let i=0;i<n;i++){
   const at=i*step;
   c.drawImage(ydArt.span,338+(i%2)*145,312,134,55,at+1,-33,step-1,66);
   c.fillStyle=['','#382f2940','#0c33364d','#37283e4b','#5c271f55'][h.reg];c.fillRect(at+1,-33,step-1,66);
   c.fillStyle='#d7ba8b67';c.fillRect(at+1,-31,1.7,62);
   c.fillStyle='#17172568';c.fillRect(at+step-2,-29,2,60);
   c.fillStyle='#120f19a0';c.fillRect(at,-.7,step,1.4);
   for(const v of [-29,21]){
     c.fillStyle='#241d21';c.fillRect(at-6,v,12,9);
     c.fillStyle='#866848';c.fillRect(at-4,v+1,8,7);
     c.fillStyle='#ccb780';c.fillRect(at-2,v+2,4,3)
   }
 }
 for(const v of [-32,29]){
   c.fillStyle='#19151d';c.fillRect(0,v-2,len,6);
   c.fillStyle='#ad8453';c.fillRect(0,v,len,2)
 }
 for(const u of [-15,len-34]){
   c.fillStyle='#15141e';c.fillRect(u,-36,49,72);
   c.drawImage(ydArt.span,880,342,61,103,u+2,-33,45,66);
   c.fillStyle='#a58b66';c.fillRect(u+3,-32,43,2);
   c.fillStyle='#2e2524';c.fillRect(u+3,30,43,2)
 }
 c.restore()
}
function ydThresholds(c,h,sides,joins){
 for(const {vertical,edge,sign,mouths} of sides){
   c.save();
   if(vertical){c.translate(edge,0);c.rotate(Math.PI/2)}
   else c.translate(0,edge*KY);
   const spans=mouths.filter(m=>!joins.some(j=>j.row===m||j.col===m));
   if(!vertical&&sign<0&&mouths.length){
     ydPorch(c,h,mouths,spans)
   }else if(h.key!=='gate'){
     for(const [x,w] of spans)ydLanding(c,x,w,vertical,vertical?sign:-sign,h.reg,false,h)
   }
   c.restore()
 }
 for(const j of joins)ydCrossSill(c,h,j)
}
// 外桥止于门外的承台，门内保留完整地坪。井口在墙墩之间透出，不把斜桥画到立墙上。
function ydPorch(c,h,mouths,spans){
 const [l,t,r]=h.box;
 c.clearRect(-c.canvas.width,-c.canvas.height,c.canvas.width*2,c.canvas.height-1);
 let edge=l;
 for(const [x,width] of mouths){
   ydWallPier(c,h,edge,x);
   edge=x+width
 }
 ydWallPier(c,h,edge,r);
 for(const [x,w] of spans)ydLanding(c,x,w,false,1,h.reg,false,h);
 for(const [x,w] of mouths)for(const side of [-1,1]){
   // 竖直门柱只占实墙与桥肩，转角连通处不立柱。
   let p=side<0?x:x+w;
   if(p<=l+22||p>=r-22)continue;
   const clear=at=>[15,37,64].every(y=>!ydInside(h.x+at,h.y+t-y/KY,-17));
   let d=0;while(d<=48&&!clear(p+side*d))d+=4;
   if(d>48)continue;
   p+=side*d;
   c.save();c.translate(p,-3);
   c.fillStyle='#0b091575';c.beginPath();c.ellipse(4,1,25,8,0,0,TAU);c.fill();
   c.drawImage(ydArt.hall,103,0,112,306,-14,-58,28,59);
   for(const v of [-59,-11])c.drawImage(ydArt.hall,103,190,112,60,-17,v,34,15);
   c.drawImage(ydArt.span,347,305,168,65,-16,-68,32,11);
   c.fillStyle='#c09d62b0';c.fillRect(-16,-58,32,1.5);
   if(h.key==='gate'){
     const light=ydArt.sconce||(ydArt.sconce=ydSconce());
     ydGlow(c,0,-93,82,'242,151,49',.23);
     c.drawImage(light,-17,-109,34,43)
   }
   c.restore()
 }
}
// 纵向量取立面内的桥缘，柱脚和檐头须同时避开两侧的通路。
function ydWallPier(c,h,l,r){
 if(r-l<28)return;
 const rail=ydArt.hall,main=l>h.box[0]&&r<h.box[2],shop=h.key==='workshop';
 const [rim,W,H]=ydStudios[h.key],height=shop?(main?177:111):H;
 let a=l,b=r;
 for(let y=19;y<=height+6;y+=8){
  const wy=h.y+h.box[1]-y/KY;
  while(b-a>2&&ydInside(h.x+a,wy,-27))a+=2;
  while(b-a>2&&ydInside(h.x+b,wy,-27))b-=2
 }
 // 整段实墙在同一道承重台上。上层承住门柱，前脸贴地，砌缝错开。
 const L=l===h.box[0]?l-YD_LEDGE:l,R=r===h.box[2]?r+YD_LEDGE:r;
 c.fillStyle='#100d19';c.fillRect(L,-28,R-L,34);
 ydCourse(c,L,-28,R-L,17,.5);
 ydCourse(c,L,-11,R-L,17);
 c.fillStyle='#0a091580';c.fillRect(L,5,R-L,3);
 if(b-a<68)return;
 if(h.key==='gate'){
   // 原石狮夹着入口，火光来自桥头两座灯。将原画里没有通路的装饰木桥换成牢窗。
   const left=r<h.box[2],width=R-L,unit=Math.min(406,width);
   c.save();c.translate(L,-H-15);
   if(width>unit)c.drawImage(rail,104,1,435,291,unit-8,0,width-unit+8,H);
   c.drawImage(ydArt.gate,left?0:852,0,left?457:324,359,0,0,unit,H);
   for(const px of [0,width-40,...(width>unit?[unit-21]:[])])c.drawImage(rail,104,3,111,299,px,-4,40,H+8);
   ydLintel(c,0,-9,width);ydCourse(c,0,H-6,width,13);
   c.restore();return
 }
 const w=Math.min(b-a-32,shop?(main?121:218):W+110),x=(a+b-w)*.5;
 const shade=c.createRadialGradient(x+w*.5,0,2,x+w*.5,0,w*.82);
 shade.addColorStop(0,'#090713df');shade.addColorStop(1,'#09071300');
 c.save();c.scale(1,.32);c.fillStyle=shade;c.fillRect(x-w*.33,-w*.84,w*1.66,w*1.68);c.restore();
 if(shop&&main&&ydArt.relics){
   // 上缘露出桥外的井壁，紫绶挂在实木横梁上，给两个桥头留出同高的地面参照。
   c.save();c.translate(x+w*.5,0);
   c.drawImage(rail,104,185,112,64,-36,-32,72,33);
   c.drawImage(rail,107,3,98,281,-10,-height+20,20,height-43);
   c.drawImage(rail,107,202,110,39,-w*.45,-height+21,w*.9,11);
   ydRelic(c,4,0,-17,w,1);
   c.restore();return
 }
 c.save();c.translate(x,-height-14);
 c.fillStyle='#0c0914';c.fillRect(0,0,w,height);
 if(shop){
   if(main)c.drawImage(ydArt.workshop,722,0,334,346,8,0,w-16,height-6);
   else c.drawImage(ydArt.workshop,0,0,529,334,7,0,w-14,height-5)
 }else{
   const img=ydArt[h.key],mask=h.key==='dance';
   const sw=img.width*Math.min(mask&&!main?.205:1,w/W);
   const margin=mask?0:.22;
   const frac=main?.5:l===h.box[0]?margin:1-margin;
   c.drawImage(img,(img.width-sw)*frac,0,sw,img.height*(mask?(main?.381:.274):rim),0,0,w,height)
 }
 const pw=shop?19:Math.min(49,w*.18);
 for(const px of [-8,w+8-pw])c.drawImage(rail,103,7,112,281,px,0,pw,height);
 for(const y of [-5,height-21])ydLintel(c,-15,y,w+30);
 // 可见的顶面和朝前的基石，分别承住檐头与面具。
 c.beginPath();c.moveTo(-15,-5);c.lineTo(-7,-18);c.lineTo(w+7,-18);c.lineTo(w+15,-5);
 c.closePath();c.save();c.clip();
 c.drawImage(ydArt.span,348,305,168,65,-15,-18,w+30,14);c.restore();
 c.strokeStyle='#997753';c.lineWidth=1.4;c.stroke();
 ydCourse(c,-13,height-6,w+26,13,.5);
 c.restore()
}
function ydStudioFloor(c,h,img,cx,cy){
 const [rim,W,,patch]=ydStudios[h.key];
 const cw=c.canvas.width,ch=c.canvas.height;
 const [l,t,r,z]=h.box,n=t*KY,s=z*KY;
 // 先按可踏地坪铺地，外侧不留半透明地砖或矩形阴影。
 c.save();c.beginPath();c.rect(cx+l-.8,cy+n-.8,r-l+1.6,s-n+1.6);c.clip();
 if(h.key==='gate'){
   // 狱门南沿与东西贯通的栈道共用石板，牢门前再嵌入原来的磨痕。
   const tex=ydArt.cobble||(ydArt.cobble=ydCobble());
   c.save();c.translate(cx-h.x,cy-h.y*KY);c.scale(338/556,936/1536*KY);
   c.fillStyle=c.createPattern(tex,'repeat');
   c.fillRect((h.x+l-2)*556/338,(h.y+t-2)*1536/936,(r-l+4)*556/338,(z-t+4)*1536/936);
   c.restore()
 }else if(h.key==='court'){
   const ground=ydArt.dust;
   if(ground)c.drawImage(ground,0,0,ground.width,ground.height,cx+l-2,cy+n-2,r-l+4,s-n+4);
   else c.drawImage(img,img.width*.21,img.height*.51,img.width*.54,img.height*.15,cx+l-2,cy+n-2,r-l+4,s-n+4)
 }else if(h.key==='workshop'){
   c.save();c.translate(cx-h.x,cy-h.y*KY);
   c.fillStyle=c.createPattern(ydFloorboards(),'repeat');
   c.fillRect(h.x+l-14,h.y*KY+n-7,r-l+28,s-n+14);
   c.restore()
 }else if(!patch){
   // 独立画幅的地面从墙脚连续铺到南沿。压边在外墙下，不对称复制木结、爪印和裂缝。
   c.drawImage(img,0,img.height*rim,img.width,img.height*(1-rim),0,cy+n-8,cw,s-n+16)
 }else{
   // 带水渠、铜圈等嵌饰的大厅，只用同材质的净地面补齐四周。相邻块用原图淡边搭接。
   // 周围的石板沿用中央铺面的砖距，避免小块反复铺成密集格子。
   const [u,v,du,dv]=patch,scale=({plague:1290,hall:1190,nest:1230})[h.key]||W;
   const w=Math.round(du*scale),b=Math.round(dv*scale*img.height/img.width);
   const tile=ydSurface(w,b),tc=tile.getContext('2d');
   if(h.key==='pool'){
     // 圆池外石坪去掉取样自带的消失点，使重复砖行与桥面共用平行投影。
     for(let j=0;j<b;j++){
       const f=j/b,sw=img.width*du*(.82+.37*f);
       tc.drawImage(img,(img.width-sw)*.5,img.height*(v+dv*f),sw,img.height*dv/b,0,j,w,1)
     }
   }else tc.drawImage(img,img.width*u,img.height*v,img.width*du,img.height*dv,0,0,w,b);
   tc.globalCompositeOperation='destination-in';
   for(const [x,y] of [[w,0],[0,b]]){
     const edge=tc.createLinearGradient(0,0,x,y);
     edge.addColorStop(.83,'black');edge.addColorStop(1,'transparent');
     tc.fillStyle=edge;tc.fillRect(0,0,w,b)
   }
   const base=ydSurface(Math.floor(w*.83),Math.floor(b*.83)),g=base.getContext('2d');
   for(const x of [0,-base.width])for(const y of [0,-base.height])g.drawImage(tile,x,y);
   c.fillStyle=c.createPattern(base,'repeat');c.fillRect(0,0,cw,ch)
 }
 c.save();c.translate(cx,cy);
 if(h.key==='gate'&&ydArt.slate){
   ydPavedInset(c,ydArt.slate,0,1,r-l-165,n,s-79,.17,.16)
 }else if(h.key==='pool'){
   // 石渠和兽口使用同一原画比例。留出水槽，后半场沿用相同砖距的地坪。
   ydPavedInset(c,img,rim,1,W,n-1,n+img.height*(1-rim)*W/img.width,.042,0,true)
 }else if(h.key==='nest'){
   ydPavedInset(c,img,rim,.973,W,n-1,n+img.height*(.973-rim)*W/img.width,.04,0,true)
 }else if(h.key==='hall'){
   ydPavedInset(c,img,rim,1,1190,n-6,s+6,.085)
 }else if(h.key==='plague'){
   ydPavedInset(c,img,rim,.973,1290,n-6,s+4,.086)
 }else ydInlay(c,h);
 ydGrilles(c,h);
 const tone=c.createRadialGradient(0,0,152,0,0,Math.max(cw*.42,563));
 tone.addColorStop(0,'#090f1906');tone.addColorStop(.65,'#0c122016');tone.addColorStop(1,'#090c1895');
 if(h.key==='workshop'){
   c.save();c.translate(-h.x,-h.y*KY);c.scale(1,KY);
   c.fillStyle=ydWindLight(c);c.fillRect(h.x+l-4,h.y+t-9,r-l+8,z-t+18);
   c.fillStyle=ydEastTint(c);c.fillRect(h.x+l-4,h.y+t-9,r-l+8,z-t+18);
   c.restore()
 }else if(h.key!=='gate'){
   // 过门两侧共享外界照明，地板不在台阶前突然变暗。
   c.save();c.globalAlpha=h.reg===1?.28:.65;
   c.fillStyle=tone;c.fillRect(-cx,-cy,cw,ch);c.restore()
 }
 c.restore();
 c.restore()
}
function ydBackWall(c,h,img,cw){
 const [rim,W,H,,items]=ydStudios[h.key];
 const [l,t,r]=h.box,top=t*KY;
 const rail=ydArt.hall;
 const cut=img.height*rim;
 if(h.key==='court'){
   // 侧桥与刑场原画的吊笼占了同一个位置。整座囚车收回北台，侧桥下只留深井。
   const {left,right}=ydStructure(h);
   c.drawImage(img,0,0,1670,cut,left,top-H,right-left,H);
   for(const x of [left,right-45])c.drawImage(rail,102,1,112,302,x,top-H,45,H);
   ydCourse(c,left,top-H-11,right-left,18,.5);
   ydCourse(c,left,top-14,right-left,19);
   return
 }
 // 远景直接沿用世界深井，不在墙外重复叠加局部山景。
 // 让出北向通道，把完整的面具、壁炉和绞盘放在可见的内侧实墙上。
 c.save();c.beginPath();c.rect(l-34,top-H-14,r-l+68,H+16);c.clip();
 c.translate(0,top-H);
 for(const side of [-1,1]){
   c.save();c.scale(side,1);
   const src=side===1?.792:0;
   for(let x=W/2,j=0;x<cw*.5;x+=212,j++){
     c.save();c.translate(x+212,0);c.scale(-1,1);
     // 侧翼交替砌入暗龛和原画墙面，避免连续复制同一簇面具、灯笼和粮袋。
     if(j%2===0){
       c.drawImage(rail,119,0,304,290,-1,0,214,H+1);
       c.fillStyle='#090b15a6';c.fillRect(-1,0,214,H+1)
     }else c.drawImage(img,img.width*src,0,img.width*.208,cut,-1,0,214,H+1);
     c.restore();
   }
   c.restore()
 }
 c.drawImage(img,0,0,img.width,cut,-W/2,0,W,H+1);
 for(const side of [-1,1]){
   for(let x=W/2;x<cw*.5;x+=212){
     c.drawImage(rail,105,0,110,305,side*x-23,-5,46,H+6)
   }
 }
 ydLintel(c,l-YD_LEDGE,-15,r-l+YD_LEDGE*2);
 for(let i=0;i<2;i++){
   const side=i?1:-1,w=i?124:135;
   const x=side*(W*.5+106);
   const wx=h.x+x;
   if(wx-w*.5<h.x+l||wx+w*.5>h.x+r)continue;
   if([-32,-91,-145].some(v=>ydInside(wx,h.y+(top+v)/KY,-20)))continue;
   c.drawImage(rail,103,190,112,57,x-w*.53,H-14,w*1.06,14);
   ydRelic(c,items[i],x,H-7,w,-side)
 }
 c.restore();
 for(const x of [l-4,r+4])c.drawImage(rail,103,0,112,306,x-30,top-H-10,60,H+11);
 if(h.key==='pool'||h.key==='nest'){
   ydCourse(c,l-YD_LEDGE,top-9,-l+YD_LEDGE-W*.5+19,14);
   ydCourse(c,W*.5-19,top-9,r+YD_LEDGE-W*.5+19,14)
 }else ydCourse(c,l-YD_LEDGE,top-9,r-l+YD_LEDGE*2,14);
 c.save();c.translate(0,top-H);
 ydCourse(c,l-YD_LEDGE,-13,r-l+YD_LEDGE*2,16,.5);
 c.restore()
}
// 门梁以铁殿整条铜边石为底，包角扣在梁上，不连续平铺带缺口的柱头。
function ydLintel(c,x,y,w){
 c.fillStyle='#18131b';c.fillRect(x,y,w,19);
 const n=Math.ceil(w/352),d=w/n;
 for(let j=0;j<n;j++)c.drawImage(ydArt.hall,649,248,470,26,x+j*d,y,d,18);
 for(const a of [x,x+w-35])c.drawImage(ydArt.hall,111,196,115,51,a,y,35,18)
}
// 侧肩、前墙和承台用同一圈外轮廓。
const YD_LEDGE=34,YD_DEPTH=80;
function ydStructure(h){
 const [l,t,r,b]=h.box;
 return {left:l-YD_LEDGE,right:r+YD_LEDGE,top:t*KY,bottom:b*KY}
}
// 从铁殿柱脚截取整块素石，按墙长等分。靠上为台面，下一层错缝，暗面在下方。
function ydCourse(c,x,y,w,d,offset=0){
 if(w<=0)return;
 const n=Math.max(1,Math.ceil(w/111)),step=w/n;
 c.fillStyle='#15141d';c.fillRect(x,y,w,d);
 for(let i=0;i<n+(offset?1:0);i++){
   const a=Math.max(0,i-offset)*step,b=Math.min(n,i+1-offset)*step;
   c.drawImage(ydArt.hall,112,265,123,27,x+a,y,b-a,d);
   c.fillStyle='#0b0b146b';c.fillRect(x+a,y,1.8,d);
   c.fillStyle='#d3b38a66';c.fillRect(x+a+1.5,y,b-a-1.5,1.1)
 }
}
function ydFoundation(h){
 const {left,right,top,bottom}=ydStructure(h),w=right-left;
 const front=ydSurface(w,105),side=ydSurface(YD_LEDGE+1,Math.ceil(bottom-top)+2);
 const c=front.getContext('2d'),s=side.getContext('2d');
 // 两翼是完整的雕花卧石。柱帽嵌进石肩，边石间距按实际边长等分。
 const n=Math.ceil(side.height/171),d=side.height/n;
 s.fillStyle='#151620';s.fillRect(0,0,side.width,side.height);
 for(let i=0;i<n;i++){
   s.drawImage(ydArt.span,873,336,68,196,1,i*d,YD_LEDGE-2,d+.5);
   const y=i*d+6;
   s.drawImage(ydArt.span,868,318,79,71,1,y,YD_LEDGE-2,26)
 }
 s.fillStyle='#b5977080';s.fillRect(2,0,1.5,side.height);
 s.fillStyle='#070810ba';s.fillRect(YD_LEDGE-4,0,3,side.height);
 // 前墙有完整的顶石、两道石砌立面和收进的下沿，角石始终在侧墙投影以内。
 c.fillStyle='#100e19';c.fillRect(0,0,w,front.height);
 ydCourse(c,0,14,w,24);
 ydCourse(c,0,38,w,26,.5);
 ydCourse(c,0,64,w,23);
 const count=Math.ceil(w/307);
 for(let j=0;j<=count;j++){
   const x=(w-54)*j/count;
   c.drawImage(ydArt.hall,103,12,114,265,x,5,54,85);
   c.drawImage(ydArt.hall,103,189,116,61,x,8,54,23);
   c.drawImage(ydArt.hall,109,264,126,41,x,88,54,12)
 }
 const shade=c.createLinearGradient(0,12,0,front.height);
 for(const [t,col] of [[0,'#0c0c1675'],[.16,'#0b0b1525'],[.66,'#080919a8'],[1,'#080b15ef']])shade.addColorStop(t,col);
 c.fillStyle=shade;c.fillRect(0,12,w,front.height-20);
 c.fillStyle='#0e101d';c.fillRect(0,front.height-9,w,9);
 ydCourse(c,0,0,w,15,.5);
 c.fillStyle='#c5a26377';c.fillRect(0,3,w,1.5);
 c.fillStyle='#0e0b14aa';c.fillRect(0,14,w,3);
 return {front,side}
}
function ydDrawFoundation(c,h,base){
 const {left,right,top,bottom}=ydStructure(h);
 c.save();c.translate(h.x,h.y*KY);
 c.drawImage(base.side,left,top-1);
 c.save();c.translate(right,top-1);c.scale(-1,1);c.drawImage(base.side,0,0);c.restore();
 c.drawImage(base.front,left,bottom-1,right-left,YD_DEPTH+1);
 c.restore()
}

// 一屏大小的平面地纹。只烘入石材、嵌饰和落在石板上的光，所有坐标都相对房心。
function ydInlay(c,h){
 const key=h.key,img=ydArt[key];
 const sizes={
   caravan:[165,210,924,402,640,337],
   dance:[255,240,744,378,638,366],raven:[246,260,762,361,640,346],dry:[191,266,872,355,652,355]
 };
 const scene=sizes[key];if(!scene&&key!=='banquet')return;
 c.save();
 // 用渐变收边，横向图幅边缘与四周的旧石板无缝过渡。
 function stamp(src,u,v,w,d,x,y,W,D,fade,alpha=1){
   const cv=ydSurface(W,D),g=cv.getContext('2d');
   g.drawImage(src,u,v,w,d,0,0,W,D);
   g.globalCompositeOperation='destination-in';
   for(const [a,b] of [[W,0],[0,D]]){
     const f=Math.min(.48,fade/(a+b)),m=g.createLinearGradient(0,0,a,b);
     m.addColorStop(0,'transparent');m.addColorStop(f,'black');m.addColorStop(1-f,'black');m.addColorStop(1,'transparent');
     g.fillStyle=m;g.fillRect(0,0,W,D)
   }
   c.save();c.globalAlpha=alpha;c.drawImage(cv,x-W*.5,y-D*.5);c.restore()
 }
 if(scene){
   const [u,v,w,d,W,D]=scene;
   stamp(img,u,v,w,d,0,0,W,D,key==='dance'||key==='raven'?72:46)
 }
 // 右侧炉箅的完整铜框，按石板的透视投影；中央不铺亮色。
 const grate=(x,y,k)=>{
   if(!ydArt.caravan)return;
   c.save();c.translate(x,y);c.scale(k,k);
   c.beginPath();
   for(const [i,j] of [[1073,289],[1180,288],[1237,359],[1201,373],[1113,377]])c.lineTo(i-1155,j-332);
   c.closePath();c.clip();c.drawImage(ydArt.caravan,1070,286,174,96,-85,-46,174,96);c.restore();
   ydGlow(c,x,y+10,101*k,'223,108,38',.19)
 };
 for(const sign of [-1,1]){
   c.save();c.scale(sign,1);
   if(key==='banquet'){
     grate(276,-121,.96);grate(303,112,1.03);
     ydGlow(c,315,12,202,'176,88,34',.11)
   }else if(key==='caravan'){
     grate(311,-20,.78);
     stamp(img,234,216,451,119,437,145,304,62,30,.48)
   }else if(key==='dance'){
     // 只取镜池水纹、落花与镜片，无烛台和池壁。
     c.save();c.translate(301,-7);c.scale(.84,.98);
     c.beginPath();c.moveTo(-110,-30);c.bezierCurveTo(-126,-57,-41,-100,15,-72);
     c.bezierCurveTo(39,-60,21,-51,35,-38);c.bezierCurveTo(76,-10,123,3,93,37);
     c.bezierCurveTo(54,77,-37,75,-40,37);c.bezierCurveTo(-41,15,-100,-9,-110,-30);
     c.closePath();
     c.strokeStyle='#231524a6';c.lineWidth=6;c.stroke();
     c.strokeStyle='#8e6958b8';c.lineWidth=3;c.stroke();
     c.strokeStyle='#bc987e7c';c.lineWidth=1;c.stroke();
     c.clip();
     // 取面具背后完整的紫晶镜面作倒影，增加低亮水波，不再把角落 79 像素的水迹拉满整池。
     const water=c.createLinearGradient(0,-81,0,77);
     water.addColorStop(0,'#281430');water.addColorStop(1,'#713777');
     c.fillStyle=water;c.fillRect(-122,-84,236,165);
     if(ydArt.relics){
       c.globalAlpha=.53;c.drawImage(ydArt.relics,465,427,150,129,-120,-85,235,168);
     }
     c.globalAlpha=1;c.lineWidth=1;
     for(const [x,y,a] of [[-62,-35,24],[25,27,31],[54,-12,17]]){
       for(const r of [a,a*.62]){
         c.beginPath();c.ellipse(x*sign,y,r,r*.33,-.08,.16,4.62);
         c.strokeStyle='#e5b0ff88';c.stroke()
       }
     }
     c.restore();ydGlow(c,317,-1,132,'172,90,211',.14);
     stamp(img,344,493,171,95,458,123,139,71,26,.86)
   }else if(key==='raven'){
     // 鸦羽散落在原有圆形铜箅周围，红色灯光只从栅格透出。
     c.save();c.translate(313,-14);c.beginPath();c.ellipse(0,0,87,55,0,0,Math.PI*2);c.clip();
     c.globalAlpha=.77;c.drawImage(img,18,351,218,137,-87,-55,174,110);c.restore();
     stamp(img,212,465,206,107,457,94,140,87,22,.84);
     stamp(img,300,259,168,85,401,-93,170,85,18,.85)
   }else if(key==='dry'){
     stamp(img,184,272,198,89,257,-112,194,74,31,.88);
     stamp(img,185,484,184,79,286,102,186,71,28,.82);
     ydGlow(c,241,-109,138,'234,154,74',.19)
   }
   c.restore()
 }
 if(key==='dry'){
   // 旱庭原画的太阳纹嵌在碎石之间。
   stamp(img,532,0,193,151,0,-114,152,86,39,.54);
   stamp(img,532,0,193,151,0,142,152,86,39,.38)
 }
 c.restore()
}

// 嵌在石面的铜箅。下层的颜色透过格栅，铜边、铆钉和栅条与路面齐平。
function ydGrilles(c,h){
 const plans={
   plague:[276,-93,196,95,'125,162,47',.71,.03,.284,.304],
   hall:[422,-67,187,136,'234,139,36',.265,.02,.483,.25],
   pen:[313,-88,202,99,'241,135,56',.21,.04,.59,.32],
   winch:[333,65,212,134,'72,163,226',.712,.025,.28,.33],
   post:[350,-69,212,101,'248,148,48',.082,.02,.35,.392],
   raven:[409,134,209,77,'227,67,15',.37,.018,.26,.30],
   workshop:[300,-57,207,123,'200,172,123',.27,.12,.46,.34],
   dance:[326,-167,221,93,'171,111,251',.32,.02,.36,.32],
   store:[361,83,190,94,'232,102,43',.18,.08,.22,.36],
   dry:[322,28,221,110,'255,161,57',.3,.035,.4,.33],
   caravan:[512,44,198,126,'246,123,23',.32,.08,.36,.272],
   banquet:[505,-12,244,139,'252,115,24',.302,.012,.396,.292]
 };
 const plan=plans[h.key];if(!plan)return;
 const [x,y,w,b,tone,u,v,du,dv]=plan,img=ydArt[h.key],source=ydArt.hall;
 for(const dir of [-1,1]){
   c.save();c.translate(dir*x,y);
   c.translate(-w/2,-b/2);
   const bevel=(d,color)=>{
     const m=6+d*.2;
     c.beginPath();for(const [px,py] of [[m,d],[w-m,d],[w-d,m],[w-d,b-m],[w-m,b-d],[m,b-d],[d,b-m],[d,m]])c.lineTo(px,py);
     c.closePath();c.fillStyle=color;c.fill()
   };
   ydGlow(c,w/2,b/2,w*.9,tone,.175);
   bevel(-3,'#191315aa');bevel(-1,'#725845');bevel(1,'#241c1c');
   c.save();bevel(3,'#3f3732');c.clip();
   for(let i=0;i<w;i+=117)c.drawImage(source,105,199,110,43,i,0,118,12);
   for(let i=0;i<w;i+=117)c.drawImage(source,105,199,110,43,i,b-12,118,12);
   c.restore();
   c.save();c.beginPath();c.rect(10,10,w-20,b-20);c.clip();
   c.fillStyle='#090b15';c.fillRect(0,0,w,b);
   c.globalAlpha=.84;c.drawImage(img,img.width*u,img.height*v,img.width*du,img.height*dv,10,10,w-20,b-20);c.globalAlpha=1;
   const depth=c.createLinearGradient(0,9,0,b-9);
   depth.addColorStop(0,'#030308ed');depth.addColorStop(.29,'#0d0b1322');depth.addColorStop(.75,'#15101c33');depth.addColorStop(1,'#09060ba8');
   c.fillStyle=depth;c.fillRect(0,0,w,b);ydGlow(c,w*.5,b*.77,w*.44,tone,.25);
   const n=Math.round((w-20)/22);
   for(let i=1;i<n;i++){
     const px=Math.round(10+i*(w-20)/n);
     for(const [a,d,color] of [[-4,9,'#08091388'],[-3,6,'#141018'],[-2,2,'#5d4f48'],[-1,1,'#958570']]){
       c.fillStyle=color;c.fillRect(px+a,8,d,b-16)
     }
   }
   c.fillStyle='#141218';c.fillRect(3,b*.47,w-6,5);c.fillStyle='#746250';c.fillRect(5,b*.47,w-10,1);
   c.restore();
   for(const X of [6,w-6])for(const Y of [6,b-6]){
     c.fillStyle='#110f15';c.fillRect(X-3,Y-2,6,6);c.fillStyle='#a68d69';c.fillRect(X-2,Y-2,4,3)
   }
   c.restore()
 }
}
