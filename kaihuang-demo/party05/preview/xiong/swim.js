// 沿用青岚泽的 QSwim 骨骼、踏水、划水与水花。这里只提供世界坐标转换和本图河床。
const xiongFlying=new Set(['bifang','qinpi','gu','shengyu','qitu']);
function xiongDepth(g,u,wx,wy){
 if(!g?.tw||g.dgId!=='xiong'||xiongFlying.has(u.mob))return 0;
 return xiongDepthAt(...xiongUV(wx+SX,wy*KY+SY))
}
function xiongPetDepth(g,u,x,y){
 // 契兽传来的是插值后的屏幕位置。反算到地图脚点，避免刚上岸仍在划水。
 const X=CAM.x+SX+(x-LW/2-CAM.sx)/VIEW.z;
 const Y=CAM.y*KY+SY+(y-LH/2-CAM.sy)/VIEW.z;
 return g?.tw&&g.dgId==='xiong'?xiongDepthAt(...xiongUV(X,Y)):0
}
function xiongDraft(u,dep,wx,wy){
 if(u.team===1){
   if(u.mob==='jiuying')return 18;
   if(u.mob==='d_shuima')return dep===2?13:8;
   return dep===2?8:4
 }
 // 保留原版两套动作，岸边逐渐没过脚背，深水逐渐没到腰腹。
 const d=-xiongWater(...xiongUV(wx+SX,wy*KY+SY));
 return 5+Math.min(1,d/9)*4+clamp((d-9)/(XIONG_SWIM+6),0,1)*16
}
// 固定水域的局部裁片复用。只裁水花，不裁人物、技能、预警或血条。
const xiongFoamMask=new Map();
function xiongClipFoam(c,x,y,z){
 const X=CAM.x+SX+(x-LW/2-CAM.sx)/z,Y=CAM.y*KY+SY+(y-LH/2-CAM.sy)/z;
 const [a,b]=xiongUV(X,Y),k=XSCALE*z;
 const left=Math.floor(a/40)*40-32,top=Math.floor(b/40)*40-20,id=left+top*2048;
 let path=xiongFoamMask.get(id);
 if(!path){
   path=new Path2D();
   for(let j=top;j<top+80;j++){
     let start=null;
     for(let i=left;i<=left+104;i++){
       if(i<left+104&&xiongWet(i+.5,j+.5)){
         if(start===null)start=i
       }else if(start!==null){
         path.rect(start,j,i-start,1);start=null
       }
     }
   }
   if(xiongFoamMask.size>=32)xiongFoamMask.delete(xiongFoamMask.keys().next().value);
   xiongFoamMask.set(id,path)
 }
 const saved=c.getTransform();
 c.translate(x-a*k,y-b*k);c.scale(k,k);c.clip(path);c.setTransform(saved)
}
// 不改角色的坐骑选择。水中暂时收起，上岸恢复。移动和显示都按各自的脚点判断。
const xiongDrySpeed=khRideSpeed,xiongMountAvailable=khMountAvailable;
khRideSpeed=function(g,u){
 if(g.khRide&&u.team===0&&xiongDepth(g,u,u.x,u.y))return 1;
 return xiongDrySpeed(g,u)
};
khMountAvailable=function(g){
 return xiongMountAvailable(g)&&!xiongDepth(g,g.player,g.player.x,g.player.y)
};
