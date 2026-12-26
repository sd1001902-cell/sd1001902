'use strict';
// node tests/keystone-bridge-test.cjs [index.html]
// 与 keystone-star-input-test 共用 @napi-rs/canvas。只在内存画布检查正式包，不读写存档。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
// 原生画布退出进程后才完整归还内存。每张图的六条路线逐条运行，保留全量采样。
const path=require('node:path');
const file=process.argv[2]||path.resolve(path.dirname(process.argv[1]),'../index.html');
const districts=['xiong','xuangong','liubo','tiangui'];
const routes=[3,4,5].flatMap(a=>[9,10].map(b=>[a,b]));
const selected=process.env.KH_BRIDGE_ROUTE;
if(!selected){
  const {execFileSync}=require('node:child_process');
  const totals={n:0,total:0,covered:0,deck:0,holes:0};
  for(const id of districts){
    const before=totals.covered;
    for(const [a,b] of routes){
      const row=JSON.parse(execFileSync(process.execPath,[__filename,file],
        {env:{...process.env,KH_BRIDGE_ROUTE:JSON.stringify([id,a,b])},encoding:'utf8'}));
      assert.equal(row.n,12);assert(row.total>0&&row.deck>0);
      for(const k in totals)totals[k]+=row[k];
    }
    console.log(id,'平台可走区被桥侧覆盖',totals.covered-before);
  }
  const {n,total,covered,deck,holes}=totals;
  assert.equal(n,288);
  console.log('桥头',2*n,'平台采样',total,'异常',covered,'桥中线采样',deck,'断点',holes);
  process.exit(0);
}
const route=JSON.parse(selected);
assert(districts.includes(route[0])&&routes.some(([a,b])=>a===route[1]&&b===route[2]));
const {createCanvas,Path2D,loadImage}=require('@napi-rs/canvas');
const js=fs.readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(js,'未找到 05 程序');

async function check(){
  let n=0,covered=0,total=0,holes=0,deck=0;
  const errors=[];
  // 给原图分层标色。红色是海、悬崖和桥两侧的背景，绿色是陆地，蓝色是桥面。
  // 走正式的贴图烘焙、转弯切片与图层合成，覆盖所有支路两岸，包括第二块同名平台。
  function art(id){
    const floor=mkCv(256,128),sheet=mkCv(1024,512),c=sheet.getContext('2d');
    const p=floor.getContext('2d');p.fillStyle='#0f0';p.fillRect(0,0,256,128);
    c.fillStyle='#f00';c.fillRect(0,0,1024,512);
    for(const [i,k] of twSkin[id].deck.entries()){
      const w=k*500;
      c.fillStyle='#00f';c.fillRect(512*i+256-w/2,0,w,256)
    }
    return twPaintRealm(id,[...Array(8).fill(floor),sheet])
  }
  const [id,a,b]=route;
  twRealm=id;twRealmArt=await twFreezeSpans(art(id));
  twConfigure(a,b);
  const g={dgId:id,pull:false,tw:{front:10,last:ribbon.length-1}};
  assert.equal(twRoads.length,12);assert.equal(twPlates.length,13);
  // 仅缩小采样画布，保留图内世界坐标、走位边界及烘焙尺寸。
  const L=SX-2200,T=SY-560,step=4;
  const view=mkCv(4400/step,12000/step),c=view.getContext('2d');
  c.scale(1/step,1/step);c.translate(-L,-T);
  twRealmGround(c,g,L,T,L+4400,T+12000);
  const pixels=c.getImageData(0,0,view.width,view.height).data;
  const index=(x,y)=>4*(Math.floor((y-T)/step)*view.width+Math.floor((x-L)/step));
  for(const p of twPlates){
    const j=footprints.findIndex(f=>f.l===p.x-p.w/2&&f.a===p.y-p.h/2&&f.v.length===8);
    assert(j>=0,'缺平台碰撞 '+[id,a,b,p.zone]);
    const f=footprints[j];let failed=0;
    // 离边线四像素以上的可走区不应出现海水和深渊，容许图块取整和边缘抗锯齿。
    for(let y=f.a+5;y<f.b-4;y+=step)for(let x=f.l+5;x<f.r-4;x+=step){
      if(!twIn(j,x-4,y-4)||!twIn(j,x+4,y-4)||!twIn(j,x-4,y+4)||!twIn(j,x+4,y+4))continue;
      const i=index(x,y);total++;
      if(pixels[i]>32||pixels[i+3]<240){
        if(!failed&&errors.length<6)errors.push([id,a,b,p.zone,x,y]);
        failed++;covered++
      }
    }
  }
  for(const r of twRoads){
    n++;
    for(let j=1;j<r.points.length;j++){
      const [x,y]=r.points[j-1],[X,Y]=r.points[j],m=Math.ceil(Math.hypot(X-x,Y-y)/step);
      for(let k=0;k<=m;k++){
        const u=x+(X-x)*k/m,v=y+(Y-y)*k/m,i=index(u,v);
        assert(twFind(g,u,v)>=0,'桥中心不通 '+[id,a,b,u,v]);
        deck++;
        if(pixels[i+1]+pixels[i+2]<100||pixels[i+3]<240)holes++;
      }
    }
  }
  assert.equal(covered,0,'桥侧背景覆盖平台 '+JSON.stringify(errors));
  assert.equal(holes,0,'桥面中线应连续');
  return {n,total,covered,deck,holes};
}
let run;
const env={route,start:f=>{run=f},createImageBitmap:c=>loadImage(c.toBuffer("image/png")),assert,console,performance,Path2D,window:{addEventListener(){}},setInterval(){},
 document:{hidden:true,querySelectorAll(){return []},head:{insertAdjacentHTML(){}},createElement(){return createCanvas(1,1)}}};
new vm.Script(js.replace('/* party05-end */',()=>';start('+check.toString()+');'),{filename:file}).runInNewContext(env,{timeout:120000});
run().then(v=>console.log(JSON.stringify(v))).catch(err=>{console.error(err);process.exitCode=1});
