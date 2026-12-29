// 世界地形只看房间、道路和画材。墙、台、器物的支脚始终位于可行走矩形外。
// 原画最后一个立体物的下沿 / 墙宽 / 墙高 / 无立体物的石板取样 / 柱间器物。
const ydStudios={
 plague: [.337,943,168,[.26,.46,.46,.28],[3,2]],
 hall:   [.359,1012,185,[.32,.50,.35,.24],[2,9]],
 pen:    [.405,930,190,null,[2,2]],
 pool:   [.517,935,225,[.33,.54,.34,.21],[3,1]],
 winch:  [.393,925,179,null,[0,0]],
 nest:   [.415,1050,203,[.32,.46,.36,.24],[0,1]],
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
function ydPavedInset(c,img,v0,v1,w,y,bottom,edge=.07,top=0){
 const h=Math.round(bottom-y),cv=ydSurface(w,h),d=cv.getContext('2d');
 d.drawImage(img,0,img.height*v0,img.width,img.height*(v1-v0),0,0,w,h);
 d.globalCompositeOperation='destination-in';
 for(const [x,Y,p,q] of [[w,0,edge,edge],[0,h,top,.064]]){
   const a=d.createLinearGradient(0,0,x,Y);
   if(p)a.addColorStop(0,'transparent');
   a.addColorStop(p,'black');a.addColorStop(1-q,'black');a.addColorStop(1,'transparent');
   d.fillStyle=a;d.fillRect(0,0,w,h)
 }
 c.drawImage(cv,-w*.5,y)
}
function ydStudioFloor(c,h,img,cx,cy){
 const [rim,W,,patch]=ydStudios[h.key];
 const cw=c.canvas.width,ch=c.canvas.height;
 const [l,t,r,z]=h.box,n=t*KY,s=z*KY;
 if(!patch){
   // 独立画幅的地面从墙脚连续铺到南沿。压边在外墙下，不对称复制木结、爪印和裂缝。
   c.drawImage(img,0,img.height*rim,img.width,img.height*(1-rim),0,cy+n-8,cw,s-n+16)
 }else{
   // 带水渠、铜圈等嵌饰的大厅，只用同材质的净地面补齐四周。相邻块用原图淡边搭接。
   const [u,v,du,dv]=patch,w=Math.round(du*W),b=Math.round(dv*W*img.height/img.width);
   const tile=ydSurface(w,b),tc=tile.getContext('2d');
   tc.drawImage(img,img.width*u,img.height*v,img.width*du,img.height*dv,0,0,w,b);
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
 if(h.key==='pool'){
   // 水口与石渠来自同一张画，分界处在两排鼓架最下沿，石渠随地板铺开。
   ydPavedInset(c,img,rim,1,W,n-6,s+5,.038)
 }else if(h.key==='nest'){
   ydPavedInset(c,img,rim,1,W,n-6,s+5,.066)
 }else if(h.key==='hall'){
   ydPavedInset(c,img,rim,1,1190,n-6,s+6,.085)
 }else if(h.key==='plague'){
   ydPavedInset(c,img,rim,.973,1290,n-6,s+4,.086)
 }else ydInlay(c,h);
 ydGrilles(c,h);
 const tone=c.createRadialGradient(0,0,152,0,0,Math.max(cw*.42,563));
 tone.addColorStop(0,'#090f1906');tone.addColorStop(.65,'#0c122016');tone.addColorStop(1,'#090c1895');
 c.fillStyle=tone;c.fillRect(-cx,-cy,cw,ch);
 c.restore();
 // 立面只画在界外。相连的道路在后续室外遮罩中统一让出，不为队员实时挖孔。
 c.save();c.translate(cx,cy);
 c.beginPath();c.rect(-cx,-cy,cw,ch);c.rect(l-4,n-6,r-l+8,s-n+12);c.clip('evenodd');
 ydExterior(c,h,img,cx,cy,cw,ch);
 c.restore()
}
function ydExterior(c,h,img,cx,cy,cw,ch){
 const [rim,W,H,,items]=ydStudios[h.key];
 const [l,t,r,z]=h.box,top=t*KY-6,bottom=z*KY+6;
 const cut=img.height*rim;
 const vista=ydArt.scroll||ydArt.abyss;
 const [left,v,span]=[[0,.50,.59],[.02,.10,.59],[.31,.20,.63],[.39,.62,.58]][h.reg-1];
 const dw=vista.width*span,margin=cy+top,dh=Math.min(vista.height*(1-v),dw*margin/cw);
 c.fillStyle='#101523';c.fillRect(-cx,-cy,cw,margin);
 c.save();c.globalAlpha=.65;c.drawImage(vista,vista.width*left,vista.height*v,dw,dh,-cx,-cy,cw,margin);c.restore();
 const rail=ydArt.hall;
 // 让出北向通道，把完整的面具、壁炉和绞盘放在可见的内侧实墙上。
 const offset=({dance:-220,store:0,caravan:65,banquet:-35,winch:-125,post:95})[h.key]||0;
 c.save();c.translate(offset,top-H);
 for(const side of [-1,1]){
   c.save();c.scale(side,1);
   const src=side===1?.792:0;
   for(let x=W/2;x<cw*.5+Math.abs(offset);x+=212){
     c.save();c.translate(x+212,0);c.scale(-1,1);
     c.drawImage(img,img.width*src,0,img.width*.208,cut,-1,0,214,H+1);
     c.restore();
   }
   c.restore()
 }
 c.drawImage(img,0,0,img.width,cut,-W/2,0,W,H+1);
 for(const side of [-1,1]){
   for(let x=W/2;x<cw*.5+Math.abs(offset);x+=212){
     c.drawImage(rail,105,0,110,305,side*x-23,-5,46,H+6)
   }
 }
 for(let x=-cx-offset;x<cw-cx-offset;x+=80)c.drawImage(rail,105,200,110,43,x,-11,80.5,13);
 for(let i=0;i<2;i++){
   const side=i?1:-1,w=i?124:135;
   const x=side*(W*.5+106);
   ydRelic(c,items[i],x,H-1,w,-side)
 }
 c.restore();
 // 东西两翼石肩和南面沿墙压边。南沿器物完整落在墙外的托座，不占脚点。
 for(const side of [-1,1]){
   c.save();c.translate(side<0?l-4:r+4,0);c.scale(side,1);
   const shadow=c.createLinearGradient(0,0,124,0);
   shadow.addColorStop(0,'#0b0d19');shadow.addColorStop(1,'#111421a8');
   c.fillStyle=shadow;c.fillRect(0,top,250,bottom-top);
   for(let y=top;y<bottom;y+=159)c.drawImage(ydArt.span,876,333,68,243,0,y,29,159.5);
   for(const y of [top+75,18,bottom-84]){
     c.drawImage(rail,103,0,112,306,34,y-53,66,127);
     c.drawImage(rail,103,190,112,63,31,y-60,73,27);
   }
   c.restore()
 }
 c.save();c.translate(0,bottom);
 c.fillStyle='#0e0e18';c.fillRect(-cx,0,cw,200);
 for(let x=-cx;x<cw-cx;x+=244)c.drawImage(rail,2,6,470,298,x,1,245,151);
 const dusk=c.createLinearGradient(0,0,0,112);
 dusk.addColorStop(0,'#14141e55');dusk.addColorStop(1,'#080d17e8');
 c.fillStyle=dusk;c.fillRect(-cx,0,cw,200);
 for(let x=-cx;x<cw-cx;x+=88)c.drawImage(rail,105,200,110,43,x,0,88.5,17);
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
   c.transform(1,0,dir*.19,1,0,0);c.translate(-w/2,-b/2);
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
