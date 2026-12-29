'use strict';
// 地表每单位 6 像素，整张 9216 × 12288。坡脚、崖壁、桥面与导航共用 habitat.js。
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const dir=path.join(__dirname,'dist','full-land'),src=path.join(__dirname,'art');
const {field,stands,water}=vm.compileFunction(fs.readFileSync(path.join(__dirname,'habitat.js'),'utf8')+
  '\nreturn {field:tgField,stands:tgStands,water:tgWater}')();
const W=1536,H=1024,AH=2048,M=6,T=1024,F=W*M,G=AH*M;
const sheet=createCanvas(F,G),c=sheet.getContext('2d');
const clamp=n=>Math.min(1,Math.max(0,n)),smooth=t=>t*t*(3-2*t),sat=n=>smooth(clamp(n));
let seed=122939;
function random(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const load=n=>loadImage(path.join(src,n+'.webp'));
async function texture(n){
  const img=await load(n),a=createCanvas(W,H),b=a.getContext('2d');
  b.drawImage(img,0,0,W,H);return b.getImageData(0,0,W,H).data
}
const mirror=(i,w)=>{const a=Math.abs(i|0)%(2*w);return a>=w?2*w-a-1:a};
const at=(x,y)=>4*(mirror(x,W)+mirror(y,H)*W);
function sample(d,k,x,y){const n=W+1;return (d[k]*(1-x)+d[k+1]*x)*(1-y)+(d[k+n]*(1-x)+d[k+n+1]*x)*y}
function dot(x,y,w,h,color){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill()
}
function line(points,color,width){
  c.beginPath();for(const [x,y] of points)c.lineTo(x,y);
  c.strokeStyle=color;c.lineWidth=width;c.stroke()
}
function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
const gradient=(...args)=>gradientFor(c,...args);
function gradientFor(ctx,x,y,X,Y,cols){
  const grad=ctx.createLinearGradient(x,y,X,Y);cols.forEach((col,i)=>grad.addColorStop(i/(cols.length-1),col));return grad
}
function shadow(x,y,w,h){
  c.save();c.translate(x,y);c.scale(w,h);
  const g=c.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,'#0b1e2dd1');g.addColorStop(1,'#0b1c3000');dot(0,0,1,1,g);c.restore()
}
async function bake(){
  fs.mkdirSync(dir,{recursive:true});
  const env={c,createCanvas,load,field,water,sat,texture,mirror,at,sample,W,H,AH,M,T,F,G,clamp,smooth,random,
    dot,line,rect,gradient,gradientFor,shadow,stands,dir};
  const scenery=require('./scenery.cjs');
  const arena=(...a)=>require('./plates.cjs')(env,...a);
  console.log('景物支承面最小余量',scenery.inspect(env));
  await require('./shore.cjs')(env);
  const {stonework,threshold,bridge}=await require('./roads.cjs')(env);
  c.scale(M,M);stonework();
  threshold();
  await arena('ice',267,957,412,327);
  await arena('jade',1269,957,395,288);
  await arena('phoenix',768,235,475,317);
  await arena('heaven',1141,394,260,188);
  await arena('shore',768,1847,270,180);
  c.save();c.translate(0,512);bridge(null,await load('deck'));c.restore();
  const overview=await scenery.paint(env);
  const tile=createCanvas(T,T),canvas=tile.getContext('2d');
  let bytes=0;
  for(let j=0;j<G/T;j++)for(let i=0;i<9;i++){
    canvas.drawImage(sheet,i*T,j*T,T,T,0,0,T,T);
    const data=tile.toBuffer('image/webp',87);bytes+=data.length;
    fs.writeFileSync(path.join(dir,i+'-'+j+'.webp'),data)
  }
  const flat=createCanvas(W,AH);flat.getContext('2d').drawImage(sheet,0,0,W,AH);
  fs.writeFileSync(path.join(dir,'ground.webp'),flat.toBuffer('image/webp',83));
  overview(flat.getContext('2d'));
  fs.writeFileSync(path.join(dir,'flat.webp'),flat.toBuffer('image/webp',93));
  console.log('天柜五区地表',F,G,'分块 108，字节',bytes,'近景',stands.length)
}
bake().catch(err=>{console.error(err);process.exitCode=1});
