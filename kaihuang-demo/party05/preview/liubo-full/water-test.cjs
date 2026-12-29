'use strict';
// node preview/liubo-full/water-test.cjs，依赖与离线烘焙相同的 @napi-rs/canvas。
// 试玩的实际 QSwim 与单位绘制函数，临时角色、内存档和真实透明画布。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {createCanvas,Path2D}=require('@napi-rs/canvas');
const build=require('./build.cjs');
const read=n=>fs.readFileSync(path.join(__dirname,n),'utf8');
const world=read('../../tests/world-journey.cjs');
const {env}=new Function('require','__dirname','process',world.slice(0,world.indexOf('async function run(){'))+'\nreturn {env}')(require,path.resolve(__dirname,'../../tests'),{argv:[]});
const extra=[read('../liubo/swim.js'),read('../liubo/waves.js'),'('+waterTest.toString()+')()'].join('\n;');
const script=build(extra,true).split('<script>')[1].split('</script>')[0];
Object.assign(env,{Path2D,createCanvas});
vm.runInNewContext(script,env,{timeout:120000,filename:'liubo-water.js'});

function waterTest(){
 loadGame();LW=CSSW=880;LH=CSSH=420;
 sceneFiveMap=buildCity=paintLook=()=>{};
 jadeCharacter('mage');assert(ksStart());
 const g=G,p=g.player,mate=g.party.find(u=>u!==p);
 assert.equal(g.dgId,'liubo');
 const old=document.createElement;
 document.createElement=tag=>tag==='canvas'?createCanvas(64,64):old(tag);
 const place=(u,x,y)=>{
   const [a,b]=xiongXY(x,y);u.x=u.px=a-SX;u.y=u.py=(b-SY)/KY
 };
 const c=createCanvas(880,420).getContext('2d');
 VIEW.z=1.27;Object.assign(CAM,{sx:2.94,sy:-1.4});
 g.khRide='horse';g.calm=10;
 const pet={x:1,y:2,mv:.9,id:90};
 for(const [x,y] of [[460,656],[954,851],[1332,508],[833,253]]){
   place(p,x,y);place(mate,187,904);CAM.x=p.x;CAM.y=p.y;
   for(const [t,depth] of [[0,0],[8,1],[24,2],[40,1],[48,0]]){
     g.t=t;
     assert.equal(xiongDepth(g,p,p.x,p.y),depth);
     assert.equal(xiongDepth(g,mate,mate.x,mate.y),0);
     assert.equal(xiongPetDepth(g,pet,...W2S(p.x,p.y)),depth);
     assert.equal(xiongPetDepth(g,pet,...W2S(mate.x,mate.y)),0);
     assert.equal(khRideSpeed(g,p),depth?1:1.35);
     assert.equal(khRideSpeed(g,mate),1.35);
     assert.equal(g.khRide,'horse');
     assert.equal(xiongDepth(g,{mob:'lb_luo'},p.x,p.y),0);
     for(const m of ['lb_zhu','lb_gui','lb_jiao','lb_ran','lb_chi','lb_ge'])
       assert.equal(xiongDepth(g,{mob:m},p.x,p.y),depth);
     if(depth)assert.equal(khMountAvailable(g),false);
   }
 }
 console.log('四处潮坪 0→1→2→1→0，队友、宠物、七种海怪、坐骑分离判定通过');
 // 固定像素倍率，在真正进入人物画笔时采样。骑姿屈膝，不能用人马合计的外框量身高。
 const paint=drawHuman,dpr=PXS;
 try{
   PXS=1;
   for(const u of g.party){
     place(u,460,656);CAM.x=u.x;CAM.y=u.y;
     const scales=[];
     drawHuman=function(ctx,x,y,L,o){
       scales.push([o.s,!!o.riding]);
       return paint(ctx,x,y,L,o)
     };
     for(const [ride,t,calm] of [['',0,10],['horse',0,10],['horse',0,0],['horse',8,0],['horse',24,0],['horse',48,0],['',48,10]]){
       g.khRide=ride;g.t=t;g.calm=calm;
       const mark=u===p?khSampleMark(g,u.x,u.y):null;
       QSwim.unit(c,g,u,1,t,1/60,mark);
       assert.equal(khRideSpeed(g,u),ride&&calm?1.35:1);
     }
     const s=VIEW.z*(u===p?1.10:1);
     assert.deepEqual(scales,[false,true,true,false,false,true,false].map(riding=>[s,riding]),u.name+' 上下马、接战、涉水、游泳、上岸的比例或骑姿');
   }
 }finally{drawHuman=paint;PXS=dpr;g.calm=10}
 console.log('五人上下马、接战、入水与复骑各七帧，人物绘制比例均与步行一致');
 g.khRide='';place(p,460,656);CAM.x=p.x;CAM.y=p.y;
 const marks=[];
 for(const [t,moving] of [[0,false],[8,true],[24,true],[26,false],[48,false]]){
   g.t=t;p.moving=moving;p.mx=+moving;
   const mark=null;
   for(let i=0;i<10;i++){
     c.clearRect(0,0,880,420);p.walk=i*.66;NOW=t+i/20;
     QSwim.unit(c,g,p,1,NOW,1/20,mark);
   }
   const pixels=c.getImageData(0,0,880,420).data;
   let top=420,count=0;
   for(let i=3;i<pixels.length;i+=4)if(pixels[i]>185){top=Math.min(top,Math.floor(i/(880*4)));count++}
   assert.ok(count>200);marks.push([top,count]);
 }
 console.log('QSwim 法师陆地、涉水、游动、踩水、上岸的图顶及像素数',marks);

 assert(marks[0][0]<marks[2][0]-12&&marks[4][0]<marks[3][0]-12);
 assert(marks[1][0]<marks[2][0]-9&&marks[2][1]!==marks[3][1]);
 // 同画面中的天狗和队友各按自己的脚点运动。
 for(const t of [0,8,24]){
   g.t=t;place(mate,460,656);
   QSwim.unit(c,g,mate,1,t,1/60,null);
   QSwim.pet(c,g,pet,...W2S(p.x,p.y),{s:VIEW.z*.82,walk:.7,dir:1,t,mv:1});
 }
 const monsters=new Map(g.units.filter(e=>e.team===1).map(e=>[e.mob,e]));
 g.t=24;
 for(const [id,e] of monsters){
   place(e,460,656);
   const d=xiongDepth(g,e,e.x,e.y),art=khBeastMotion.pick(e);
   if(id.startsWith('lb_')&&id!=='lb_gui')assert(art&&khBeastMotion.lift(e,art)>0);
   c.clearRect(0,0,880,420);
   QSwim.unit(c,g,e,1,24,1/60,null);
   if(id==='lb_luo'){assert.equal(d,0);continue}
   assert.equal(d,2);
   const h=xiongDraft(e,d,e.x,e.y);
   assert.equal(h-(art?khBeastMotion.lift(e,art):0),liuboDrafts[id]);
 }
 console.log('逐个验证海怪视图与飞行偏移',monsters.size);
 const sea=createCanvas(1600,1120).getContext('2d');
 // 单像素落在陡岸时，抗锯齿会混合两侧。对有疑义的点用九倍画布检查同一中心点。
 const close=createCanvas(9,9).getContext('2d');
 function wetPixel(x,y,time,limit){
   close.clearRect(0,0,9,9);close.save();close.scale(9,9);close.translate(-x,-y);
   liuboWetClip(close,x,y,x+1,y+1,time,limit);
   close.fillRect(x,y,1,1);close.restore();
   return close.getImageData(4,4,1,1).data[3]>127
 }
 let checked=0;
 for(const time of [0,5,12,18,24,35,48])for(const limit of [0,-XIONG_SWIM]){
   sea.clearRect(0,0,1600,1120);sea.save();
   liuboWetClip(sea,0,0,1600,1120,time,limit);
   sea.fillRect(0,0,1600,1120);sea.restore();
   const px=sea.getImageData(0,0,1600,1120).data;
   let wrong=0;
   for(let y=0;y<1120;y+=3)for(let x=0;x<1600;x+=3){
     // 略去一像素覆盖到水线两侧的抗锯齿点。
     const d=xiongWater(x+.5,y+.5,time)-limit;
     if(Math.abs(d)<.5)continue;
     if((d<0)!==(px[(x+y*1600)*4+3]>127)){if((d<0)!==wetPixel(x,y,time,limit))wrong++}
     checked++
   }
   assert(wrong===0,'海面裁片和脚点不符 '+[time,limit,wrong])
 }
 console.log('7 个潮相全图浅、深水遮罩，抽检',checked,'点');

 // 高、低画质都不能把碎浪、水花或巡游留下的白沫画在陆地上。
 const patrol=g.units.find(u=>u.xgPath);
 assert(patrol);patrol.combat=false;
 for(const time of [0,8,24]){
   for(const low of [true,false]){
     FX.low=low;
     for(let j=0;j<=1;j++){
       g.t=time+j*.18;place(patrol,460+j*2,656);
       sea.clearRect(0,0,1600,1120);
       liuboWaves(sea,g,g.t,330,558,630,765)
     }
     const px=sea.getImageData(0,0,1600,1120).data;
     let count=0;
     for(let y=558;y<765;y++)for(let x=330;x<630;x++){
       if(px[(x+y*1600)*4+3]<25)continue;
       assert(xiongWater(x+.5,y+.5,g.t)<2,'浪花越岸');count++
     }
     assert(count>12)
   }
 }
 console.log('高低画质动态浪花与巡游尾迹不越岸');
}
