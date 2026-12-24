'use strict';
// node tests/orange-art-test.cjs [index.html] [可选预览.png]，只读离屏绘制，不读写存档。
const {readFileSync,writeFileSync}=require('node:fs');
const {Script}=require('node:vm');
const {createCanvas,Path2D}=require('@napi-rs/canvas');
const check=require('node:assert/strict');
const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
function draw(){
  initGlow();
  const ids=CLS_LIST.flatMap(cls=>[0,1,2].map(ti=>khOrangeId(cls,ti)).concat(khOrangeComId(cls)));
  check.equal(ids.length,24);
  const seen=new Set(),frame=makeCanvas(1320,660),ctx=frame.getContext('2d');
  ctx.fillStyle='#120f18';ctx.fillRect(0,0,1320,660);
  function tile(id,n,tier){
    const cv=makeCanvas(n,n),c=cv.getContext('2d');
    CH=tier?{cls:ITEM[id].setCls,khOrT:{[id]:tier}}:null;
    drawItemIcon(c,ITEM[id],n/2,n/2,n/28);
    const q=c.getImageData(0,0,n,n).data;
    let solid=0,cut=0;
    for(let k=0;k<n*n;k++)if(q[4*k+3]>170){
      solid++;if(k<n||k>=n*(n-1)||k%n===0||k%n===n-1)cut++;
    }
    check.ok(solid>n*n*.12,id+' 轮廓不够清晰');
    if(n>=64)check.equal(cut,0,id+' 边缘被裁');
    return cv
  }
  ids.forEach((id,i)=>{
    const before=JSON.stringify(ITEM[id]);
    for(const n of [20,64]){
      const home=tile(id,n,0).toBuffer('image/png').toString('base64');
      for(let t=1;t<=3;t++){
        const art=tile(id,n,t),key=art.toBuffer('image/png').toString('base64');
        if(t===1)check.equal(key,home,id+' 无角色时显示一阶');
        check.ok(!seen.has(key),id+' 重复');seen.add(key)
      }
      check.equal(tile(id,n,1).toBuffer('image/png').toString('base64'),home,id+' 切换角色后残留')
    }
    for(let t=1;t<=3;t++){
      const x=(t-1)*440+i%4*104+10,y=Math.floor(i/4)*108+5;
      ctx.fillStyle='#292233';ctx.fillRect(x+1,y+1,100,100);
      ctx.drawImage(tile(id,100,t),x+1,y+1)
    }
    check.equal(JSON.stringify(ITEM[id]),before,id+' 图标改动了装备')
  });
  check.equal(seen.size,144);
  // 同一块画布在衣橱重用，三阶动效不会留给另一个角色，低画质和减少动态效果均不播放。
  const id=ids[0],icon=makeCanvas(64,64),root={querySelectorAll:key=>key==='canvas[data-it]'?[icon]:[]};
  let starts=0,cancels=0;
  icon.dataset={it:id};icon.animate=(_,opts)=>{starts++;check.equal(opts.iterations,2);return {cancel(){cancels++}}};
  CH={cls:ITEM[id].setCls,khOrT:{[id]:3}};
  paintIcons(root);check.equal(starts,1);check.equal(cancels,0);
  CH={cls:ITEM[id].setCls};paintIcons(root);
  check.equal(starts,1);check.equal(cancels,1);
  check.equal(icon.toBuffer('image/png').toString('base64'),tile(id,64,1).toBuffer('image/png').toString('base64'));
  CH.khOrT[id]=3;SAVE.set.low=1;paintIcons(root);check.equal(starts,1);
  SAVE.set.low=0;SAVE.set.quality=2;paintIcons(root);check.equal(starts,1);
  SAVE.set.quality=0;FX.low=true;paintIcons(root);check.equal(starts,1);
  FX.low=false;window.matchMedia=()=>({matches:true});paintIcons(root);check.equal(starts,1);
  return frame
}
let seed=572;const math=Object.create(Math);math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const rows=[],env={check,Path2D,makeCanvas:createCanvas,rows,Uint8Array,Math:math,console,Date:class extends Date{static now(){return 1788015100000}},
  localStorage:{getItem(){return null},setItem(){},removeItem(){},clear(){}},window:{addEventListener(){}},setInterval(){},
  document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}},createElement(){return createCanvas(1,1)}}};
new Script(js.replace('/* party05-end */',()=>'globalThis.run='+draw.toString()+';')+'\nglobalThis.result=run();',{filename:file}).runInNewContext(env,{timeout:120000});
if(process.argv[3])writeFileSync(process.argv[3],env.result.toBuffer('image/png'));
console.log('通过 · 24 件橙装三阶图标，20 / 64px 均可区分，切换角色不串阶，装备表不变');
