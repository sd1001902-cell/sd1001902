// 沿用青岚泽的 QSwim 骨骼、踏水、划水与水花。这里只提供世界坐标转换和本图河床。
const tgFlying=new Set(['tg_mingshe','tg_luoyu','tg_suanyu','tg_shengyu','tg_qitu','tg_jiufeng']);
function tgDepth(g,u,wx,wy){
 if(!g?.tw||g.dgId!=='tiangui'||tgFlying.has(u.mob))return 0;
 return tgDepthAt(...tgUV(wx+SX,wy*KY+SY))
}
function tgPetDepth(g,u,x,y){
 // 契兽传来的是插值后的屏幕位置。反算到地图脚点，避免刚上岸仍在划水。
 const X=CAM.x+SX+(x-LW/2-CAM.sx)/VIEW.z;
 const Y=CAM.y*KY+SY+(y-LH/2-CAM.sy)/VIEW.z;
 return g?.tw&&g.dgId==='tiangui'?tgDepthAt(...tgUV(X,Y)):0
}
function tgDraft(u,dep,wx,wy){
 if(u.team===1){
   return dep===2?9:4
 }
 // 保留原版两套动作，岸边逐渐没过脚背，深水逐渐没到腰腹。
 const d=-tgWater(...tgUV(wx+SX,wy*KY+SY));
 return 5+Math.min(1,d/9)*4+clamp((d-9)/22,0,1)*16
}
// 固定水域的局部裁片复用。只裁水花，不裁人物、技能、预警或血条。
const tgFoamMask=new Map();
function tgClipFoam(c,x,y,z){
 const X=CAM.x+SX+(x-LW/2-CAM.sx)/z,Y=CAM.y*KY+SY+(y-LH/2-CAM.sy)/z;
 const [a,b]=tgUV(X,Y),k=XSCALE*z;
 const left=Math.floor(a/40)*40-32,top=Math.floor(b/40)*40-20,id=left+top*2048;
 let path=tgFoamMask.get(id);
 if(!path){
   path=new Path2D();
   for(let j=top;j<top+80;j++){
     let start=null;
     for(let i=left;i<=left+104;i++){
       if(i<left+104&&tgDepthAt(i+.5,j+.5)>0){
         if(start===null)start=i
       }else if(start!==null){
         path.rect(start,j,i-start,1);start=null
       }
     }
   }
   if(tgFoamMask.size>=32)tgFoamMask.delete(tgFoamMask.keys().next().value);
   tgFoamMask.set(id,path)
 }
 const saved=c.getTransform();
 c.translate(x-a*k,y-b*k);c.scale(k,k);c.clip(path);c.setTransform(saved)
}
// 不改角色的坐骑选择。水中暂时收起，上岸恢复。移动和显示都按各自的脚点判断。
const tgDrySpeed=khRideSpeed,tgMountAvailable=khMountAvailable;
khRideSpeed=function(g,u){
 if(g.khRide&&u.team===0&&tgDepth(g,u,u.x,u.y))return 1;
 return tgDrySpeed(g,u)
};
khMountAvailable=function(g){
 return tgMountAvailable(g)&&!tgDepth(g,g.player,g.player.x,g.player.y)
};
