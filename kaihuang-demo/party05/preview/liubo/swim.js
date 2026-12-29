// 青岚泽 QSwim 使用插值后的脚点。雷翅蠃鱼贴海飞行，潮沫由首领技能自行绘制。
const xiongFlying=new Set(['lb_luo','lb_pao']);
function xiongDepth(g,u,wx,wy){
 if(!g?.tw||g.dgId!=='liubo'||xiongFlying.has(u.mob))return 0;
 return xiongDepthAt(...xiongUV(wx+SX,wy*KY+SY),g.t)
}
function liuboScreenPoint(x,y,z){
 return xiongUV(CAM.x+SX+(x-LW/2-CAM.sx)/z,CAM.y*KY+SY+(y-LH/2-CAM.sy)/z)
}
function xiongPetDepth(g,u,x,y){
 return g?.tw&&g.dgId==='liubo'?xiongDepthAt(...liuboScreenPoint(x,y,VIEW.z),g.t):0
}
// 水线按脚点连续升降，动作切换由原骨骼决定。龟甲和鱼鳍各有吃水深度。
const liuboDrafts={lb_gui:15,lb_zhu:10,lb_ge:13,lb_ran:10,lb_jiao:11,lb_chi:11,kui:25,daxie:29,kun:43};
function xiongDraft(u,dep,wx,wy){
 const depth=-xiongWater(...xiongUV(wx+SX,wy*KY+SY));
 const wade=clamp(depth/8,0,1),swim=clamp((depth-8)/(XIONG_SWIM+1),0,1);
 if(u.team===1){
   // 新原画把鱼的水面悬浮也标为 fly。只抵消实际原画的离地量，旧画不重复下移。
   const beast=khBeastMotion.pick(u);
   const lift=beast?khBeastMotion.lift(u,beast):0;
   return lift+(liuboDrafts[u.mob]||10)*(.35+.2*wade+.45*swim)
 }
 return 4+4*wade+16*swim
}

// 与海床相同的 2×2 网格。全干和全湿块快速跳过，潮变块只在当前潮相首次绘制时重算。
// 采样点之间按边上线性插值拼成连续岸线，海面、浪花和人物尾波共用同一裁片。
const liuboWetClip=(()=>{
 const blocks=[],size=40,stride=LIUBO_W/2+1,cols=LIUBO_W/size,rows=LIUBO_H/size;
 for(let y=0;y<LIUBO_H;y+=size)for(let x=0;x<LIUBO_W;x+=size){
   let min=Infinity,max=-Infinity,rise=0;
   for(let j=y/2;j<=(y+size)/2;j++)for(let i=x/2+j*stride,n=i+size/2;i<=n;i++){
     min=Math.min(min,liuboBeds[i]);max=Math.max(max,liuboBeds[i]);rise=Math.max(rise,liuboRanges[i])
   }
   blocks.push({x,y,min,max,rise,cache:new Map()})
 }
 // 邻格共享一条边的交点。顺时针串成闭合轮廓，避免每格一个子路径拖慢手机裁剪。
 const side=size/2,N=side+1,corner=N*N*2;
 const next=new Int16Array(corner+4),depth=new Float64Array(N*N);
 function shape(block,k,limit){
   const {x,y,cache}=block,previous=cache.get(limit);
   if(previous?.k===k)return previous.path;
   next.fill(-1);
   for(let j=0,n=0;j<N;j++){
     let i=(y/2+j)*stride+x/2;
     for(let u=0;u<N;u++,i++)depth[n++]=liuboBeds[i]-liuboRanges[i]*k-limit
   }
   // 每个采样点的右边和下边分别编号 2i 和 2i+1。
   for(let j=0;j<side;j++)for(let u=0;u<side;u++){
     const i=j*N+u,a=depth[i],b=depth[i+1],d=depth[i+N+1],f=depth[i+N];
     const top=i*2,right=top+3,bot=top+N*2,left=top+1;
     switch((a<0?1:0)|(b<0?2:0)|(d<0?4:0)|(f<0?8:0)){
       case 1:next[top]=left;break;
       case 2:next[right]=top;break;
       case 3:next[right]=left;break;
       case 4:next[bot]=right;break;
       case 5:if(a*d>b*f){next[top]=right;next[bot]=left}else{next[top]=left;next[bot]=right}break;
       case 6:next[bot]=top;break;
       case 7:next[bot]=left;break;
       case 8:next[left]=bot;break;
       case 9:next[top]=bot;break;
       case 10:if(b*f>a*d){next[right]=bot;next[left]=top}else{next[right]=top;next[left]=bot}break;
       case 11:next[right]=bot;break;
       case 12:next[left]=right;break;
       case 13:next[top]=right;break;
       case 14:next[left]=top;break;
     }
   }
   // 沿块边界补回水下部分，保留跨块水域和反向绕行的岛屿。
   function edge(i,delta,start,end){
     let from=start;
     for(let j=0;j<side;j++,i+=delta){
       if((depth[i]<0)===(depth[i+delta]<0))continue;
       const id=2*Math.min(i,i+delta)+(Math.abs(delta)===N?1:0);
       if(depth[i]<0)next[from]=id;
       else from=id
     }
     if(depth[i]<0)next[from]=end
   }
   edge(0,1,corner,corner+1);edge(side,N,corner+1,corner+2);
   edge(N*N-1,-1,corner+2,corner+3);edge(N*side,-N,corner+3,corner);
   const path=new Path2D();
   // 空子路径隔开相邻图块，兼容离线画布将 addPath 首段接到上个端点的行为。
   path.moveTo(x,y);path.closePath();
   for(let start=0;start<next.length;start++){
     let id=start,pu,pv;
     if(next[id]<0)continue;
     do{
       let u,v;
       if(id>=corner){
         u=(id===corner+1||id===corner+2)?x+size:x;
         v=id>=corner+2?y+size:y
       }else{
         const i=id>>1,down=id&1;
         const d=2*depth[i]/(depth[i]-depth[i+(down?N:1)]);
         u=x+(i%N)*2+(down?0:d);v=y+Math.floor(i/N)*2+(down?d:0)
       }
       if(id===start)path.moveTo(u,v);
       else{
         // 两条水坡在单格内相交时，直连边上的交点会切平海沟的拐角。
         // 取双线性海床的等深线中点，只有弯曲明显的格子才多画一段。
         if(u!==pu&&v!==pv){
           const mx=(u+pu)/2,my=(v+pv)/2;
           const l=Math.floor((mx-x)/2),r=Math.floor((my-y)/2),i=l+r*N;
           const a=depth[i],b=depth[i+1],f=depth[i+N],d=depth[i+N+1],cross=a+d-b-f;
           if(Math.abs(cross*(u-pu)*(v-pv))>1.6){
             const X=(mx-x)*.5-l,Y=(my-y)*.5-r;
             const dx=b-a+cross*Y,dy=f-a+cross*X;
             const err=a+X*dx+(f-a)*Y;
             if(Math.abs(dx)>Math.abs(dy))path.lineTo(mx-2*err/dx,my);
             else if(dy)path.lineTo(mx,my-2*err/dy)
           }
         }
         path.lineTo(u,v)
       }
       pu=u;pv=v;
       const old=id;id=next[id];next[old]=-1
     }while(id!==start&&id>=0);
     path.closePath()
   }
   cache.set(limit,{k,path});return path
 }
 return function liuboWetClip(c,x0,y0,x1,y1,t=liuboNow(),limit=0){
   const k=liuboTide(t),path=new Path2D();
   for(let y=Math.max(0,Math.floor(y0/size));y<rows&&y*size<y1;y++){
     for(let x=Math.max(0,Math.floor(x0/size));x<cols&&x*size<x1;x++){
       const block=blocks[x+y*cols];
       if(block.min-k*block.rise>=limit)continue;
       if(block.max<limit)path.rect(block.x,block.y,size,size);
       else{path.moveTo(block.x,block.y);path.addPath(shape(block,block.rise?k:0,limit))}
     }
   }
   c.clip(path)
 }
})();
function xiongClipFoam(c,x,y,z){
 const [a,b]=liuboScreenPoint(x,y,z),k=XSCALE*z;
 const saved=c.getTransform();
 c.translate(x-a*k,y-b*k);c.scale(k,k);
 liuboWetClip(c,a-36,b-24,a+36,b+24);
 c.setTransform(saved)
}
// 逐个单位收骑和恢复，保留玩家选中的坐骑。
const xiongDrySpeed=khRideSpeed,xiongMountAvailable=khMountAvailable;
khRideSpeed=function(g,u){
 if(g.khRide&&u.team===0&&xiongDepth(g,u,u.x,u.y))return 1;
 return xiongDrySpeed(g,u)
};
khMountAvailable=function(g){
 return xiongMountAvailable(g)&&!xiongDepth(g,g.player,g.player.x,g.player.y)
};
