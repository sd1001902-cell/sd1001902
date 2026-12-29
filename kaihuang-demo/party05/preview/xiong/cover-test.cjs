'use strict';
// 独立绘制每一件树和石的实色足部，用真实通行网格检查能否踩入。冠叶不计入树干。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const read=name=>fs.readFileSync(path.join(__dirname,name+'.js'),'utf8');
const world=vm.runInNewContext([read('habitat'),read('terrain'),read('geometry'),
 'xiongInitNav();({props:xiongProps,rect:xiongGroveRects,solid:(x,y)=>twFind(null,...xiongXY(x,y))!==0})'
].join('\n'),{SX:0,SY:0,Image:class{},twPlaceParty(){}});

async function test(){
 const atlas=await loadImage(path.join(__dirname,'../../art/land/grove.webp'));
 const c=createCanvas(108,115).getContext('2d');
 let count=0;
 for(const p of world.props){
   const {x,y,t,w,h,flip}=p;
   assert(world.solid(x,y),'中心可走 '+[x,y]);
   c.clearRect(0,0,108,115);c.save();c.translate(54,96);
   if(flip)c.scale(-1,1);
   c.drawImage(atlas,...world.rect[t],-w/2,-h*.9,w,h);c.restore();
   const px=c.getImageData(0,0,108,115).data;
   // 前两种树的低枝伸到图高 92% 处，其余从 90% 的树根与石脚开始检查。
   for(let j=96+Math.ceil(h*(t<2?.018:0));j<96+Math.ceil(h*.1);j++)for(let i=0;i<108;i++){
     if(px[4*(j*108+i)+3]<220)continue;
     const a=x+i-54+.5,b=y+j-96+.5;
     assert(world.solid(a,b),'可进入树根或岩脚 '+[a,b]);count++
   }
 }
 assert(count>4000);
 console.log('凶水泽',world.props.length,'件树石，实色足部',count,'点均避开通行区')
}
test().catch(e=>{console.error(e);process.exitCode=1});
