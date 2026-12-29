// 扑水与绞身的判定在墙脚截止。用同一套网格射线裁掉墙后的红区，不影响其他预警。
const jadeWarnMasks=new WeakMap();
function jadeWarnClip(c,g,z){
 if(!z.jadeMask)return;
 let entry=jadeWarnMasks.get(z);
 if(!entry||entry.x!==z.x||entry.y!==z.y){
   const r=Math.hypot(z.len||z.r||0,(z.w||0)/2)+6;
   const path=new Path2D();
   for(let i=0;i<240;i++){
     const a=TAU*i/240,d=jadeLine(g,z,a,r);
     const x=d*dcos(a),y=d*dsin(a)*KY;
     if(i===0)path.moveTo(x,y);else path.lineTo(x,y)
   }
   path.closePath();entry={x:z.x,y:z.y,path};jadeWarnMasks.set(z,entry)
 }
 const transform=c.getTransform();
 c.save();c.translate(...W2S(z.x,z.y));c.scale(VIEW.z,VIEW.z);
 c.clip(entry.path);c.setTransform(transform)
}
