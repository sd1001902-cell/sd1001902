'use strict';
// node tests/suit-icons-test.cjs [index.html] [可选预览.png]，只读离屏绘制，不读写存档。
const {readFileSync,writeFileSync}=require('node:fs');
const {Script}=require('node:vm');
const {createCanvas,Path2D}=require('@napi-rs/canvas');
const check=require('node:assert/strict');
const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
function draw(){
  initGlow();
  const all=new Set(),N=64,slots=['head','shoulder','chest','hands','legs','feet'];
  const cv=makeCanvas(18*N+24,6*N),ctx=cv.getContext('2d');
  ctx.fillStyle='#14111c';ctx.fillRect(0,0,cv.width,cv.height);
  function render(id){
    const tile=makeCanvas(N,N),c=tile.getContext('2d');
    c.translate(N/2,N/2);c.scale(2.4,2.4);ICO.item(c,ITEM[id]);
    const q=c.getImageData(0,0,N,N).data;
    let filled=0,edges=0;
    for(let i=0;i<N*N;i++)if(q[4*i+3]>164){
      filled++;
      if(i<N||i>=N*(N-1)||i%N===0||i%N===N-1)edges++;
    }
    check.ok(filled>380,id+' 图标太小');check.equal(edges,0,id+' 边缘被裁');
    return tile
  }
  CLS_LIST.forEach((cls,i)=>{
    for(let t=1;t<=3;t++)slots.forEach((slot,j)=>{
      const id='set'+t+'_'+cls+'_'+slot,a=render(id),b=render(khHeroItemId(id));
      const sign=a.toBuffer('image/png').toString('base64');
      check.equal(sign,b.toBuffer('image/png').toString('base64'),id+' 英雄应沿用同款');
      check.ok(!all.has(sign),id+' 不能重复');all.add(sign);
      const x=(6*N+12)*(t-1)+j*N,y=i*N;
      ctx.fillStyle='#2b2336';ctx.fillRect(x+1,y+1,N-2,N-2);ctx.drawImage(a,x,y)
    })
  });
  check.equal(all.size,108);return cv
}
let seed=572;const math=Object.create(Math);math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const rows=[],env={check,Path2D,makeCanvas:createCanvas,rows,Uint8Array,Math:math,console,Date:class extends Date{static now(){return 1788015100000}},
  localStorage:{getItem(){return null},setItem(){},removeItem(){},clear(){}},window:{addEventListener(){}},setInterval(){},
  document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}},createElement(){return createCanvas(1,1)}}};
new Script(js.replace('/* party05-end */',()=>'globalThis.run='+draw.toString()+';')+'\nglobalThis.result=run();',{filename:file}).runInNewContext(env,{timeout:120000});
if(process.argv[3])writeFileSync(process.argv[3],env.result.toBuffer('image/png'));
console.log('通过 · 6 职业 3 档 6 部位共 108 张图标，英雄复用，尺寸、裁切、去重合格');
