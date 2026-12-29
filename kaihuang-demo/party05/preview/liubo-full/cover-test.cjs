'use strict';
// node preview/liubo-full/cover-test.cjs。使用正式投影、试玩导航和原图集。只在临时角色的内存环境运行。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {createCanvas,Path2D,loadImage}=require('@napi-rs/canvas');
const build=require('./build.cjs');
const read=n=>fs.readFileSync(path.join(__dirname,n),'utf8');
const world=read('../../tests/world-journey.cjs');
const {env}=new Function('require','__dirname','process',world.slice(0,world.indexOf('async function run(){'))+'\nreturn {env}')(require,path.resolve(__dirname,'../../tests'),{argv:[]});
const extra=[read('../jade/clip.js'),read('../jade/cover.js'),read('../liubo/swim.js'),read('land.js'),read('relief.js'),'('+coverTest.toString()+')()'].join('\n;');
const script=build(extra,true).split('<script>')[1].split('</script>')[0];
loadImage(path.join(__dirname,'../liubo/art/wreck.png')).then(atlasImage=>{
 Object.assign(env,{Path2D,createCanvas,atlasImage});
 vm.runInNewContext(script,env,{timeout:120000,filename:'liubo-cover.js'})
}).catch(e=>{console.error(e);process.exitCode=1});

function coverTest(){
 loadGame();LW=CSSW=1600;LH=CSSH=1120;PXS=1;
 sceneFiveMap=buildCity=paintLook=()=>{};jadeCharacter('mage');assert(ksStart());
 const g=G,p=g.player,old=document.createElement;
 document.createElement=tag=>tag==='canvas'?createCanvas(1,1):old(tag);
 VIEW.z=1/XSCALE;Object.assign(CAM,{x:0,y:0,sx:0,sy:0});
 const c=createCanvas(1600,1120).getContext('2d'),list=[];
 // 只看实际物件像素，不把近地阴影算成礁石。
 const fill=c.fillRect;c.fillRect=()=>{};g.pull=true;
 liuboDecor(c,g,atlasImage,0,0,1600,1120,false);
 const coast=c.getImageData(0,0,1600,1120).data;
 c.fillRect=fill;
 const walk=(x,y)=>twFind(g,...xiongXY(x,y))===0;
 let boundary=0;
 for(let y=0;y<1120;y++)for(let x=0;x<1600;x++)if(coast[(y*1600+x)*4+3]>120){
   assert(!walk(x+.5,y+.5),'外围陪景侵入可走区 '+[x,y]);boundary++
 }
 assert(boundary>1000);
 jadeOcclusion.queue(list);assert.equal(list.length,2*jadeWalls.length+jadeProps.length);
 // 画战术地图不能把大地图的可见队列替换进战斗。
 liuboDecor(c,g,atlasImage,0,0,120,120,true);
 const saved=[];jadeOcclusion.queue(saved);assert.deepEqual(saved,list);
 function frame(entry,actors=[]){
   c.clearRect(0,0,1600,1120);
   const [y,k,item]=entry;
   assert.equal(k,48);
   const sorted=[entry,...actors].sort((a,b)=>a[0]-b[0]);
   jadeOcclusion.paint(c,g,item,VIEW.z,1,sorted);
   return c.getImageData(0,0,1600,1120).data
 }
 let base=0;
 for(const entry of list){
   const {x,y,w,h,foot,span}=entry[2],px=frame(entry);
   let solids=0;
   // 单独立在沙滩上的桅杆用实际桅根，右侧悬空的旗尾不属于底座。
   for(let j=Math.ceil(y-h*.24-.5);j<y;j++)for(let i=Math.floor(x-w/2);i<x+w/2;i++){
     if(foot!==x&&span&&i+.5>foot+span*.56)continue;
     if(px[(j*1600+i)*4+3]<230)continue;
     assert(!walk(i+.5,j+.5),'底座踩空 '+[i,j,x,y]);
     solids++;base++
   }
   assert(solids>4,'物件没有实体底座 '+[x,y])
 }
 console.log('外围陪景 '+boundary+' 点、'+list.length+' 件立体物底部 '+base+' 点均避开通行区');
 const mast=list.find(([,k,o])=>o.i===1&&o.w>120);
 function actor(x,y){
   assert(walk(x,y));
   const [a,b]=xiongXY(x,y);p.px=p.x=a-SX;p.py=p.y=(b-SY)/KY;
   return [p.y,1,p]
 }
 const orig=frame(mast),front=frame(mast,[actor(668,594)]),back=frame(mast,[actor(668,536)]);
 const pin=g.tw.packs[0].map(u=>[u.y,1,u]);
 const guards=frame(mast,pin);
 let faded=0,untouched=0,clear=0;
 const [x,y]=xiongXY(668,525);
 g.zones=[{x:x-SX,y:(y-SY)/KY,kind:'circle',r:32}];
 const warn=frame(mast);
 for(let i=3;i<orig.length;i+=4){
   assert.equal(front[i],orig[i],'站在帆前不应改变物件');
   const a=(i>>2)%1600,b=Math.floor((i>>2)/1600);
   if(orig[i]<220)continue;
   if(orig[i]-back[i]>100)faded++;
   if(a>695&&back[i]>210&&guards[i]>210)untouched++;
   if(Math.hypot(a+.5-668,(b+.5-525)/KY)<9&&warn[i]<70)clear++
 }
 assert(faded>80&&untouched>120&&clear>50,'局部淡化、远端保真或预警失败 '+[faded,untouched,clear]);
 console.log('桅前无遮挡，桅后 '+faded+' 点局部让位，远端 '+untouched+' 点保持清晰，危险区 '+clear+' 点让位')
}
