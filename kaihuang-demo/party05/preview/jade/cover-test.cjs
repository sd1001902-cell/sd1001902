'use strict';
// node preview/jade/cover-test.cjs。与黑水玄宫共用脚点、分段墙缝、遮挡与危险圈实绘检查。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {createCanvas,Path2D,loadImage}=require('@napi-rs/canvas');
if(require.main===module)run(false);
module.exports=run;
function run(palace){
 const folder=palace?'../palace/':'./';
 const build=require(folder+'build.cjs');
 const read=n=>fs.readFileSync(path.join(__dirname,n),'utf8');
 const world=read('../../tests/world-journey.cjs');
 const {env}=new Function('require','__dirname','process',world.slice(0,world.indexOf('async function run(){'))+'\nreturn {env}')(require,path.resolve(__dirname,'../../tests'),{argv:[]});
 const relics=palace?read(folder+'relics.js').replace(/const img=new Image\(\);img.src=.*;/,'const img=artSheets[2];'):`const jadeOcclusion=jadeCover((c,p)=>{
  c.save();c.translate(-p.x,-p.y);jadeDrawPiece(c,artSheets,p);c.restore()
 });`;
 const extra=[read('clip.js'),read('cover.js'),read(folder+'relief.js'),relics,'('+coverTest.toString()+')()'].join('\n;');
 const script=build(extra,true).split('<script>')[1].split('</script>')[0];
 const sheets=['art/ruins.webp','art/garden.webp'];
 if(palace)sheets.push(folder+'art/relics.webp');
 Promise.all(sheets.map(file=>loadImage(path.join(__dirname,file)))).then(artSheets=>{
  Object.assign(env,{Path2D,createCanvas,artSheets,palace});
  vm.runInNewContext(script,env,{timeout:60000,filename:palace?'palace-cover.js':'jade-cover.js'})
 }).catch(e=>{console.error(e);process.exitCode=1});
}

function coverTest(){
 loadGame();LW=CSSW=XW/XSCALE;LH=CSSH=XH/XSCALE;PXS=1;
 sceneFiveMap=buildCity=paintLook=()=>{};jadeCharacter('mage');assert(ksStart());
 const g=G,p=g.player,old=document.createElement;
 document.createElement=tag=>tag==='canvas'?createCanvas(1,1):old(tag);
 VIEW.z=1/XSCALE;Object.assign(CAM,{x:0,y:0,sx:0,sy:0});
 const c=createCanvas(LW,LH).getContext('2d'),list=[];
 const walk=(x,y)=>twFind(g,...xiongXY(x,y))===0;
 if(palace)palaceRelics.collect(artSheets,()=>true);
 else {jadeOcclusion.begin();for(const item of jadeDecor)jadeOcclusion.add(item)}
 jadeOcclusion.queue(list);
 assert.equal(list.length,palace?125:37);
 let points=0;
 for(const [order,k,item] of list){
   assert.equal(k,48);
   const {x,y,w,h}=item;
   assert.equal(order,(XT+(item.z??y)*XSCALE-SY)/KY);
   c.clearRect(x-w,y-h-3,w*2,h+8);jadeOcclusion.paint(c,g,item,VIEW.z,1,list);
   const x0=Math.floor(x-w/2),y0=Math.ceil(y-Math.min(7,h*.13)-.5),width=Math.ceil(x+w/2)-x0;
   const px=c.getImageData(x0,y0,width,Math.ceil(y)-y0).data;
   let n=0;
   for(let i=3;i<px.length;i+=4){
     if(px[i]<220)continue;
     const u=x0+((i>>2)%width)+.5,v=y0+Math.floor((i>>2)/width)+.5;
     assert(!walk(u,v),'可穿过的实体底座 '+[x,y,u,v]);points++;n++
   }
   assert(n>0,'装饰没有实体底部 '+[x,y])
 }
 let seams=0;
 for(const [x,y,w,h] of jadeWalls){
   if(h===10||w<=110||w<h*1.7)continue;
   const mid=x+w/2,base=y+h;
   c.clearRect(mid-5,y,10,h);
   for(const entry of list){
     const p=entry[2];
     if(p.t===1&&p.y===base&&Math.abs(p.x-mid)<w/2)jadeOcclusion.paint(c,g,p,VIEW.z,1,list)
   }
   const px=c.getImageData(Math.floor(mid)-2,Math.floor(y+h*.46),5,3).data;
   for(let i=3;i<px.length;i+=4)assert(px[i]>205,'横墙接缝透地 '+[mid,base]);
   seams++
 }
 assert(seams>0);
 console.log(palace?'全宫':'石庭','墙缝',seams,'处，',list.length,'件物体，共',points,'个实色底缘像素不占可走区');
 // 原关卡的巫像是可以重叠的机制点，不可给它补实体墙。
 let idols=0;
 if(palace){
   palaceRelics.draw(c,g);
   const full=[];jadeOcclusion.queue(full);
   const statues=full.filter(([,k,o])=>o.type===3);
   assert.equal(statues.length,palaceMarks(15).length);
   for(const [,k,o] of statues)assert(walk(o.x,o.y-8/XSCALE));
   idols=statues.length
 }
 const [tx,ty]=palace?[196,1054]:[270,475];
 const tree=list.find(([,k,o])=>o.t===5&&Math.abs(o.x-tx)<12);
 const item=tree[2];
 function paint(x,y,warning){
   const actors=[tree];
   if(x){
     assert(walk(x,y));
     const [a,b]=xiongXY(x,y);p.px=p.x=a-SX;p.py=p.y=(b-SY)/KY;
     if(warning)g.zones=[{x:p.x,y:p.y,jadeMask:true,...warning}];
     else actors.push([p.y,1,p])
   }
   c.clearRect(tx-100,ty-150,200,250);
   jadeOcclusion.paint(c,g,item,VIEW.z,1,actors.sort((a,b)=>a[0]-b[0]));
   return c.getImageData(tx-100,ty-150,200,250).data
 }
 const clear=paint(),front=paint(tx,ty+31),behind=paint(tx,ty-19);
 const warning=paint(tx,ty-27,{kind:'circle',r:44});
 const line=paint(tx-17,ty-27,{kind:'line',a:0,len:110,w:48});
 let faded=0,bright=0,open=0,strip=0;
 for(let i=3;i<clear.length;i+=4){
   assert.equal(clear[i],front[i]);
   if(clear[i]<220)continue;
   if(clear[i]-behind[i]>110)faded++;
   if(behind[i]>216)bright++;
   if(warning[i]<70)open++
   if(line[i]<70)strip++
 }
 assert(faded>40&&bright>300&&open>40&&strip>40,'前后遮挡或预警失效 '+[faded,bright,open,strip]);
 console.log('前景不受遮挡，树后局部淡化',faded,'点，亮部保持',bright,'点，圆形、线形预警让出',open,strip,'点，巫像可重叠',idols)
}
