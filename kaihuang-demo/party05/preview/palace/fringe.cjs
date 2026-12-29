'use strict';
// 四周的山林与试玩地砖共用原点。只在美术烘焙时运行，不改变边界和脚点。
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const {writeFileSync}=require('node:fs'),{join}=require('node:path');
const S=6,N=240;
const cells=[[55,5,260,350],[406,5,280,347],[723,8,358,344],[5,371,353,347],[371,431,343,240]];
async function forest(){
 const grove=await loadImage(join(__dirname,'../../art/land/grove.webp'));
 const tile=createCanvas(N*S,N*S),g=tile.getContext('2d'),pieces=[];
 let seed=38427;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 // 跨边的树冠连同树干投到邻格。先按投影后的脚点排序，再画林下的阴影与前排山石。
 for(let j=0;j<12;j++)for(let i=0;i<10;i++){
   const t=[0,0,1,2,2,2,3,3,3,4][Math.floor(rand()*10)];
   const w=44+rand()*41,h=w*cells[t][3]/cells[t][2];
   const x=(i+rand())*24,y=(j+rand())*20,flip=rand()<.5;
   for(let X of [x-N,x,x+N])for(let Y of [y,y+N]){
     if(X+w/2<0||X-w/2>N||Y-h>N)continue;
     pieces.push({t,x:X,y:Y,w,h,flip})
   }
 }
 g.scale(S,S);g.fillStyle='#193043';g.fillRect(0,0,N,N);
 for(const p of pieces.sort((a,b)=>a.y-b.y)){
   g.save();g.translate(p.x,p.y);if(p.flip)g.scale(-1,1);
   g.drawImage(grove,...cells[p.t],-p.w/2,-p.h,p.w,p.h);g.restore()
 }
 g.fillStyle='#0b223c86';g.fillRect(0,0,N,N);
 return tile
}

module.exports=async function fringe(c,dest){
 const tile=await forest(),n=N*S,m=28*S,W=c.canvas.width,H=c.canvas.height;
 writeFileSync(join(dest,'fringe.webp'),tile.toBuffer('image/webp',92));
 // 从同一张连续山林中取上下左右四条窄带。边缘最外侧保持全实，林带向原画内渐隐。
 c.save();c.resetTransform();
 for(const vertical of [false,true])for(const far of [false,true]){
   const span=vertical?H:W,start=far?(vertical?W:H)-m:0;
   const strip=createCanvas(vertical?m:n,vertical?n:m),g=strip.getContext('2d');
   const from=far?m:0,to=m-from;
   const fade=g.createLinearGradient(...(vertical?[from,0,to,0]:[0,from,0,to]));
   fade.addColorStop(0,'#000');fade.addColorStop(.19,'#000');
   fade.addColorStop(.88,'#00000012');fade.addColorStop(1,'#0000');
   const offset=start%n;
   for(const v of [-offset,n-offset])g.drawImage(tile,vertical?v:0,vertical?0:v);
   g.globalCompositeOperation='destination-in';g.fillStyle=fade;
   g.fillRect(0,0,strip.width,strip.height);
   for(let u=0;u<span;u+=n)c.drawImage(strip,vertical?start:u,vertical?u:start)
 }
 c.restore()
};

// 地图边界均按屏幕顺时针排列。沿外法线推开整块岩壁，保留两格以内的不规则岸缘。
// 贴图锚点在底边时 anchor=1，凶水泽的原画脚点在九成高处。
module.exports.bank=(x,y,dx,dy,w,h,anchor=1,gap=0)=>{
 const len=Math.hypot(dx,dy),nx=dy/len,ny=-dx/len;
 const d=Math.max(0,(Math.abs(nx)*w+Math.abs(ny)*h)*.46-1.5)+gap;
 return [x+nx*d,y+ny*d+h*(anchor-.5)]
};

// 高物退到墙外，脚下用窄而不规则的碎石和苔叶接合，不能把通行多边形直接描在画面上。
module.exports.shore=(c,h,piece)=>{
 let seed=4721;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 c.save();
 for(let i=0;i<h.edge.length;i++){
   const [x,y]=h.edge[i],[X,Y]=h.edge[(i+1)%h.edge.length],d=Math.hypot(X-x,Y-y);
   for(let t=0;t<d;t+=1.3+rand()*1.7){
     const a=x+(X-x)*t/d,b=y+(Y-y)*t/d,w=5+rand()*6;
     const f=(rand()-.5)*1.6,px=a+(Y-y)/d*f,py=b-(X-x)/d*f;
     const wet=h.wet(a,b)<0;
     c.fillStyle=wet?'#183f48a8':'#2e291cb8';c.beginPath();
     c.ellipse(px,py,w*.64,w*.34,Math.atan2(Y-y,X-x),0,Math.PI*2);c.fill();
     piece(16,px,py+w*.35,w,rand()<.5);
     if(!wet&&rand()<.26)piece(rand()<.72?21:20,px,py+2,3+rand()*5,rand()<.5)
   }
 }
 c.restore()
};
