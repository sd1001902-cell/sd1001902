'use strict';
// node preview/palace/ground-test.cjs。逐一解码烘焙分片，用地表原始像素查验接缝、亮度和纹理变化。
const assert=require('node:assert/strict'),{createCanvas,loadImage}=require('@napi-rs/canvas');
const {readFileSync}=require('node:fs'),{join}=require('node:path'),vm=require('node:vm');
const read=p=>readFileSync(join(__dirname,p),'utf8');
const {sites,walk,wet,bridge}=vm.runInNewContext(read('habitat.js')+'\n'+read('terrain.js').split('twRoom=')[0]+
 '\n;({sites:jadeSites,walk:(x,y)=>!jadeBlocked(x,y),wet:xiongWater,bridge:palaceBridge})',{SX:0,SY:0});
async function test(){
 const S=6,B=960,W=B*12,H=B*8;
 const image=p=>loadImage(join(__dirname,'dist','land',p+'.webp'));
 const plane=new Uint8Array(W*H),ctx=createCanvas(B,B).getContext('2d');
 const samples=sites.map(([,name,x,y])=>({name,x,y,r:0,g:0,b:0,n:0,detail:0}));
 for(let n=0;n<96;n++){
   const im=await image(n),x0=(n%12)*B,y0=Math.floor(n/12)*B;
   assert.deepEqual([im.width,im.height],[B,B],'分片 '+n);
   ctx.drawImage(im,0,0);
   const px=ctx.getImageData(0,0,B,B).data;
   for(let y=0;y<B;y++)for(let x=0,i=(y0+y)*W+x0,k=4*y*B;x<B;x++,i++,k+=4)plane[i]=px[k+1];
   for(const p of samples){
     const left=Math.max(1,(p.x-72)*S-x0),top=Math.max(1,(p.y-40)*S-y0);
     for(let y=top;y<Math.min(B,(p.y+40)*S-y0);y+=12)for(let x=left;x<Math.min(B,(p.x+72)*S-x0);x+=12){
       if(!walk((x+x0)/S,(y+y0)/S))continue;
       const k=(y*B+x)*4;
       p.r+=px[k];p.g+=px[k+1];p.b+=px[k+2];p.n++;
       p.detail+=(Math.abs(px[k+1]-px[k-3])+Math.abs(px[k+1]-px[k+1-4*B]))/2
     }
   }
 }
 assert.equal(samples.length,12);
 for(const p of samples){
   const rgb=[p.r,p.g,p.b].map(v=>Math.round(v/p.n)),detail=p.detail/p.n;
   console.log(p.name,rgb.join(','),detail.toFixed(2));
   assert(p.n>500&&detail>1.2,p.name+' 可活动的地面过于平滑')
 }
 const [a,b,w,h]=bridge;
 for(let y=b+12;y<=b+h-12;y++)for(let x=a-6;x<a+w+6;x++){
   assert(walk(x,y)&&wet(x,y)>=0,'桥面或两岸断开 '+[x,y]);
 }
 // 外缘和四个角必须接到与战斗场同一原点、同等密度的林带。
 const tile=await image('fringe'),size=240*S;
 assert.deepEqual([tile.width,tile.height],[size,size]);
 const forest=createCanvas(size,size).getContext('2d');
 forest.drawImage(tile,0,0);
 const data=forest.getImageData(0,0,size,size).data;
 let sum=0,total=0;
 function compare(x,y){
   sum+=Math.abs(plane[y*W+x]-data[(y%size*size+x%size)*4+1]);total++
 }
 for(let y=0;y<H;y++){compare(0,y);compare(W-1,y)}
 for(let x=0;x<W;x++){compare(x,0);compare(x,H-1)}
 console.log('四边与林带的平均色差', (sum/total).toFixed(2));
 assert(sum/total<5,'边缘林带的相位或缩放不一致');
 // 左右相邻、上下相邻的地砖不应整块镜像。用高频明暗差排除区域色调的影响。
 for(const [step,length,span,gap] of [[1,W,H,240*S],[W,H,W,160*S]]){
   const hp=i=>plane[i]*2-plane[i-step]-plane[i+step];
   let ab=0,aa=0,bb=0;
   for(let x=gap;x<length;x+=gap)for(let y=1;y<span;y+=7){
     const j=x*step+(step===1?y*W:y);
     for(let d=10;d<=205;d+=7){
       const a=hp(j+d*step),b=hp(j-(d+1)*step);
       ab+=a*b;aa+=a*a;bb+=b*b
     }
   }
   const correlation=ab/Math.sqrt(aa*bb);
   console.log('地砖镜像相关系数',correlation.toFixed(3));
   assert(Math.abs(correlation)<.02,'地砖出现镜像重复');
   let seam=0,ref=0;
   for(let x=B;x<length;x+=B)for(let y=0;y<span;y++){
     const i=x*step+(step===1?y*W:y);
     seam+=Math.abs(plane[i]-plane[i-step]);
     for(const s of [-7,-2,3,8])ref+=Math.abs(plane[i+s*step]-plane[i+(s-1)*step]);
   }
   console.log('切片交界与相邻地面的梯度比', (seam*4/ref).toFixed(2));
   assert(seam*4<ref*1.35,'地表分片接缝突变')
 }
}
test().catch(e=>{console.error(e);process.exitCode=1});
