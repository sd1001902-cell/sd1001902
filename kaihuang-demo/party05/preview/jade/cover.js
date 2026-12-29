// 一帧只登记当前镜头内的立体物。x、y 为图面底边中点，w、h 为图面尺寸，z 可单独指定排序脚点。
// sprite 在已对齐物件底边的局部坐标内绘制。地面、近地阴影和战术地图不进队列。
function jadeCover(sprite){
 const visible=[];
 let layer;
 const worldY=y=>(XT+y*XSCALE-SY)/KY;
 const ground={begin(){visible.length=0},add(item){visible.push(item)}};
 ground.queue=list=>{for(const item of visible)list.push([worldY(item.z??item.y),48,item])};
 // 只在有交叠时复用一张小画布。以输出像素绘制，避免把低精度的地图贴回战斗画面。
 ground.paint=(c,g,item,z,al,list)=>{
   const {w,h,x,y}=item,f=z*XSCALE,depth=worldY(y),order=worldY(item.z??y);
   const [X,Y]=W2S(XL+x*XSCALE-SX,depth);
   // 与主画布对齐到同一设备像素，局部让位时避免整件物体二次插值。
   const unit=PXS*f,left=Math.floor(X*PXS-unit*w/2),top=Math.floor(Y*PXS-unit*h);
   const width=Math.ceil(X*PXS+unit*w/2)-left,height=Math.ceil(Y*PXS)-top;
   let m;
   function prepare(){
     if(m)return;
     if(!layer||layer.canvas.width<width||layer.canvas.height<height){
       const cv=layer?.canvas||document.createElement('canvas');
       cv.width=Math.max(cv.width,Math.ceil(width/128)*128+2);
       cv.height=Math.max(cv.height,Math.ceil(height/128)*128+2);
       layer=cv.getContext('2d')
     }
     m=layer;m.save();m.clearRect(0,0,width+2,height+2);
     m.setTransform(unit,0,0,unit,X*PXS-left,Y*PXS-top);
     sprite(m,item,g);
     m.globalCompositeOperation='destination-out'
   }
   // 跟随本帧人物、坐骑和契兽，只有挡住轮廓的局部会淡化。透明部分不会使整件物体变淡。
   for(const [wy,k,u] of list){
     if(wy>=order)break;
     if(k!==1&&k!==6||k===1&&!u.alive)continue;
     const dx=((k===6?u.x:lerp(u.px,u.x,al))+SX-XL)/XSCALE-x,dy=(wy-depth)*KY/XSCALE;
     const riding=k===1&&u.team===0&&rs(u).rise;
     const rx=riding?25:Math.max(15,(u.r||14)*.68),ry=riding?26:k===6?14:22;
     if(Math.abs(dx)>w/2+rx||dy< -h-ry*.5)continue;
     prepare();m.save();m.translate(dx,dy-ry*.55);m.scale(rx,ry);
     const veil=m.createRadialGradient(0,0,0,0,0,1);
     veil.addColorStop(0,'#000e');veil.addColorStop(.62,'#000c');veil.addColorStop(1,'#0000');
     m.fillStyle=veil;m.fillRect(-1,-1,2,2);m.restore()
   }
   // 用原预警轮廓给危险区让位，保留遇障碍截止的红圈和线形预警。
   for(const a of g.zones){
     const [ax,ay]=W2S(a.x,a.y),r=Math.hypot(a.r||a.len||0,a.w||0)*z+8;
     if(Math.abs(ax-X)>w*f/2+r||ay<Y-h*f-r||ay>Y+r)continue;
     prepare();m.save();m.scale(1/f,1/f);m.translate(-X,-Y);
     const masked=a.jadeMask&&typeof jadeWarnClip==='function';
     if(masked)jadeWarnClip(m,g,a);
     zonePath(m,a,1);m.strokeStyle='#000';m.lineWidth=6;m.stroke();
     m.clip();m.clearRect(ax-r,ay-r,r*2,r*2);
     if(masked)m.restore();
     m.restore()
   }
   if(m){
     m.restore();c.drawImage(m.canvas,0,0,width,height,left/PXS,top/PXS,width/PXS,height/PXS)
   }else{
     c.save();c.translate(X,Y);c.scale(f,f);sprite(c,item,g);c.restore()
   }
 };
 return ground
}
