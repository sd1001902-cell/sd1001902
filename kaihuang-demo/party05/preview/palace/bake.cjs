'use strict';
// 连续画好 11520 × 7680 的实景，再沿 960 像素的边分块。图集和角色水线读同一条河岸。
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const file=p=>path.resolve(__dirname,p),dest=file('dist/land');
const read=p=>fs.readFileSync(file(p),'utf8');
const h=vm.runInNewContext(read('habitat.js')+'\n'+read('relief.js')+
 '\n;({boss:palaceSites,bridge:palaceBridge,shoal:palaceShoal,wet:xiongWater,inside:jadeInside,edge:xiongEdge,boxes:jadeBoxes,props:jadeProps,walls:jadeWalls,decor:jadeDecor,draw:jadeDrawPiece,monuments:palaceMonuments,cells:palaceCells})');
let seed=7242;
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const {sin,cos,PI,min,max,round,floor,hypot}=Math,TAU=PI*2;
const W=1920,H=1280,S=6,B=960,buf=createCanvas(W*S,H*S),c=buf.getContext('2d');
const poly=(g,pts)=>{g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath()};
const groveRects=[[55,5,260,350],[406,5,280,347],[723,8,358,344],[1096,10,342,344],[5,371,353,347],[371,431,343,240],[727,409,353,280],[1096,373,342,340],[4,727,340,345],[372,736,330,335],[727,743,342,318],[1100,731,335,340]];
let ruins,garden,grove,ground,deep,teal;
const pick=v=>v[floor(rand()*v.length)];
function piece(t,x,y,w,flip=false,alpha=1){
 const a=t<11?h.boxes[t]:groveRects[t-11],im=t<11?garden:grove;
 c.save();c.translate(x,y);if(flip)c.scale(-1,1);
 const b=w*a[3]/a[2];c.globalAlpha*=alpha;c.drawImage(im,...a,-w/2,-b,w,b);c.restore()
}
function glow(x,y,r,col,ratio=1){
 c.save();c.translate(x,y);c.scale(1,ratio);
 const g=c.createRadialGradient(0,0,0,0,0,r);
 g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);c.restore()
}
function line(pts,col,w){
 c.beginPath();for(const [x,y] of pts)c.lineTo(x,y);
 c.lineWidth=w;c.strokeStyle=col;c.stroke()
}
function stamp(x,y,w,r=.9){
 c.save();c.translate(x,y);c.scale(1,.74);
 c.globalAlpha=r;
 c.fillStyle='#122225';c.beginPath();c.arc(0,0,w*.465,0,TAU);c.fill();
 c.drawImage(garden,...h.boxes[10],-w/2,-w/2,w,w);c.restore()
}
function band(x,y,length,angle=0,wide=1){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(1,wide);
 c.fillStyle='#132d38aa';c.fillRect(0,-5,length,10);
 for(let i=-1;i<=1;i+=2){
   line([[0,i*5.4],[length,i*5.4]],'#bfac8395',.74);
   line([[0,i*3.8],[length,i*3.8]],'#b3a2829d',.45);
 }
 for(let j=1;j+10<length;j+=11){
   line([[j,2.4],[j,-2.35],[j+8,-2.35],[j+8,.42],[j+3,.42],[j+3,2.4],[j+10,2.4],[j+10,-2.35]],'#cdb38099',.64)
 }
 c.restore()
}

// 同一块刻石铺出三处不同的驻地。内环减低对比，给角羽、真假幻身与药光留出舞台。
function court([x,y],tint,accent,n){
 c.save();c.translate(x,y);c.scale(1,.73);
 // 旧铜纹在通往水岸与游廊的位置自然中断，保留任意方向横穿的视觉空间。
 const offset=n===24?.15:n===36?-.08:0;
 const open=j=>{
   const k=j%(n/4),m=(j-k)/(n/4);
   return k===0||k===n/4-1||m%2===0&&k===1
 };
 const arc=(r,col,w)=>{
   c.beginPath();c.arc(0,0,r,-PI/2,-PI/2+TAU/n+.001);c.lineWidth=w;c.strokeStyle=col;c.stroke()
 };
 glow(0,0,250,tint);
 // 巫坛的卷云纹与幻殿的莲瓣只用石材色差，避开预警配色与技能符号。
 if(n!==24){
   const count=n===36?12:6;
   c.save();c.rotate(PI/count);
   for(let j=0;j<count;j++){
     c.rotate(TAU/count);
     const w=count===12?20:47;
     c.beginPath();c.moveTo(0,-21);
     c.bezierCurveTo(-w,-46,-w,-65,0,-111);
     c.bezierCurveTo(w,-65,w,-46,0,-21);
     c.fillStyle=n===36?'#51262e15':'#2644412d';c.fill();
     c.lineWidth=2.35;c.strokeStyle='#14262b34';c.stroke();
     c.lineWidth=.6;c.strokeStyle=accent+'52';c.stroke();
     for(const side of [-1,1]){
       c.beginPath();c.moveTo(0,-94);
       c.quadraticCurveTo(side*w*.44,-63,0,-38);
       c.strokeStyle=accent+'37';c.stroke()
     }
   }
   c.restore();
 }
 c.rotate(offset);
 for(let j=0;j<n;j++){
   if(open(j))continue;
   c.save();c.rotate(j*TAU/n);
   const a=TAU/n,L=170;
   arc(178,'#1427327e',16);arc(173,accent+'79',.87);
   arc(163,'#23344379',1.1);arc(185,'#171f2490',2.7);arc(186,accent+'77',.8);
   arc(181,accent+'89',.68);arc(157,accent+'6e',.63);
   // 分块的石榫，两层磨损的铜边。
   line([[0,-157],[0,-187]],'#293538a0',1.35);
   line([[1,-157],[1,-187]],'#e7d8b73d',.7);
   c.rotate(a/2);
   const w=166*Math.sin(a*.5);
   line([[-w,-162],[-w*.53,-169],[0,-169],[w*.53,-169],[w,-162]],accent+'79',.82);
   const barb=n===24?6:n===36?2.6:4;
   for(const side of [-1,1])line([[0,-152],[side*barb,-164],[0,-169]],accent+'8b',.85);
   if(j%(n/4)===floor(n/8)){
     c.save();c.translate(0,-L-6);c.rotate(PI/4);
     c.fillStyle='#13252ec4';c.fillRect(-5,-5,10,10);
     c.strokeStyle=accent+'aa';c.lineWidth=.9;c.strokeRect(-4,-4,8,8);
     c.fillStyle=accent+'7d';c.fillRect(-2,-2,4,4);c.restore()
   }
   c.restore()
 }
 c.restore()
}
// 从原画完整石缝取砖，同一排保留连续的自然纹路，下一排换一个起点。
// 各地标沿用同一石料。另设局部随机序列，避免铺地变化挪动落叶与岸草。
const rows=[
 [0,53,142,1392],[53,109,204,1318],[109,165,145,1439],
 [165,222,87,1335],[222,276,142,1406],[276,330,60,1321],
 [330,386,106,1446],[386,440,200,1350],[440,495,152,1447],
 [495,550,215,1387],[550,606,143,1410],[606,661,61,1339],
 [661,715,137,1415],[715,770,205,1343],[770,824,139,1422],
 [824,879,64,1371],[879,934,146,1417],[934,990,225,1352]
];
function paving(){
 let state=981706;
 const next=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
 c.fillStyle='#353f3c';c.fillRect(0,0,W,H);
 for(let Y=0;Y<H*S;Y+=52){
   let previous=-1;
   for(let X=-floor(next()*840);X<W*S;){
     let i=floor(next()*rows.length);
     if(i===previous)i=(i+5)%rows.length;
     previous=i;
     const [a,b,l,r]=rows[i],w=round((r-l)*(.91+next()*.064));
     c.drawImage(ground,l,a,r-l,b-a,X/S,Y/S,w/S,52/S);
     c.fillStyle='#15262770';c.fillRect(X/S,Y/S,.33,52/S);
     X+=w
   }
 }
}
// 石阶侧面的磨损和桥缘取原画不带金饰的石面。栏杆阴影落在桥面内部。
function dressedStone(x,y,w,b,key){
 const sx=68+(key*111)%565,sy=443+(key%2)*112;
 c.drawImage(ground,sx,sy,Math.min(840,round(w*6)),43,x,y,w,b);
 const g=c.createLinearGradient(0,y,0,y+b);
 g.addColorStop(0,'#ffefd840');g.addColorStop(.22,'#ffecc310');
 g.addColorStop(.8,'#0c1a241c');g.addColorStop(1,'#11252c77');
 c.fillStyle=g;c.fillRect(x,y,w,b)
}
function stair(cx,y,w,n,rose=false){
 glow(cx,y+n*4,w*.74,'#102224c5',.14);
 for(let i=0;i<n;i++){
   const x=cx-w*.5-i*1.5,z=y+i*4,a=w+i*3;
   c.fillStyle='#203441';c.fillRect(x,z,a,4);
   dressedStone(x,z,a,3.55,i);
   c.fillStyle=rose?'#995a372e':'#375c7244';c.fillRect(x,z,a,3.4);
   c.fillStyle=rose?'#e7c68fa3':'#bad4c091';c.fillRect(x,z,a,.35);
   for(let k=0;k<6;k++){
     const X=x+a*(k+.27+rand()*.46)/6;
     c.fillStyle='#c4c1a37a';c.fillRect(X,z,.45,3.3);
     c.fillStyle='#1c323178';c.fillRect(X+.5,z,.35,3)
   }
   for(const u of [x,x+a-4]){c.fillStyle='#404d51';c.fillRect(u,z,4,4);c.fillStyle='#b9a26d';c.fillRect(u,z,1.35,3.9)}
 }
}
function foundation(){
 c.save();c.scale(S,S);
 paving();
 c.fillStyle='#14314837';c.fillRect(0,0,W,H);
 // 西井靛蓝，石庭漆玉，东南偏绛紫。北部回廊青灯逐渐过渡到长明殿烛火。
 for(const g of [[320,271,451,'#122859b1'],[200,655,346,'#104b4b6b'],[500,827,268,'#08625955'],
   [987,571,443,'#0d363d98'],[285,1080,319,'#84331c64'],[885,1043,300,'#904d2067'],
   [1499,922,456,'#8e344491'],[1490,573,320,'#0b565c66'],[1433,240,351,'#c6833679'],
   [803,211,291,'#112844a3'],[1198,310,300,'#552d1565']])glow(...g);
 for(let i=0;i<2150;i++)glow(rand()*W,rand()*H,rand()*46+8,pick(['#0d202f29','#b6c6a417','#a0bb8814','#19212f19']),.72);
 // 不连续的旧地砖缀线，断墙内外都能穿行。
 const strips=[
  [170,1005,271],[184,1119,208],[242,894,79,1],[239,895,228],[393,921,115,1],
  [286,618,183,1],[373,566,237,1],[463,704,76],[155,801,123],[145,529,219],[230,595,94,1],
  [180,432,241],[389,439,106,1],[576,284,95],[614,110,259],[618,325,112,1],
  [619,365,479],[827,141,181,1],[993,137,120],[1085,165,145,1],[1098,325,131],
  [1143,190,186],[1225,236,168,1],[1327,149,212],[1422,318,132],[1549,138,180,1],
  [1626,194,122,1],[1627,396,142],[1732,504,105,1],[1683,609,91],
  [1237,395,149,1],[1194,653,88],[1197,551,112,1],[758,407,189],[816,407,62,1],
  [660,700,119],[819,770,279],[1111,787,113,1],[887,820,98,1],[861,916,257],
  [1199,772,46],[1262,784,125,1],[1329,1112,270],[1721,856,176,1],[1399,774,248],
  [1747,1046,77],[1637,1090,95]
 ];
 for(const [x,y,len,v] of strips){
   band(x,y,len,v?PI/2:0,v?.76:.95);
   for(const u of [0,len])stamp(x+(v?0:u),y+(v?u:0),16+rand()*8,.76)
 }
 for(const [x,y,r,a] of [[277,1047,96,.69],[232,700,99,.49],[438,794,73,.45],[315,480,56,.6],
   [983,238,122,.47],[1358,223,65,.53],[1470,230,111,.53],[1621,351,44,.58],[1711,696,65,.48],
   [1041,393,59,.6],[835,873,42,.51],[1256,1015,42,.44],[1345,801,63,.42],[507,375,37,.36],
   [610,260,38,.64],[626,416,41,.51],[450,867,29,.64],[370,948,43,.42],[665,789,39,.55]])stamp(x,y,r,a);
 court(h.boss.bird,'#25375bac','#bfcce8',24);
 court(h.boss.fox,'#70334579','#ffbc9e',36);
 court(h.boss.altar,'#194f479b','#e2ca8c',48);
 stair(1427,68,113,7,true);stair(272,1121,82,7,true);stair(950,745,99,5);
 stair(950,469,121,4);stair(1533,1055,137,5,true);stair(361,411,101,4);
 for(const [x,y,w,z] of h.walls){
   if(z===10)continue;
   glow(x+w/2,y+z*.72,w*.8+6,'#08191caa',max(.52,z*.97/w));
   c.fillStyle='#192e31';c.fillRect(x-.6,y-.6,w+1.2,z+1.2);
   c.strokeStyle='#a39975';c.lineWidth=1.3;c.strokeRect(x,y,w,z);
   c.fillStyle='#101c2bab';c.fillRect(x+1,y+z-3,w+1,4)
 }
 c.restore()
}
function texture(im,sx,sy,w,b){
 const cv=createCanvas(w,b),ctx=cv.getContext('2d');ctx.drawImage(im,-sx,-sy);
 return {w,b,data:ctx.getImageData(0,0,w,b).data}
}
const fold=(n,l)=>{const j=n%(l*2);return j<l?j:2*l-1-j};
const at=(t,x,y)=>4*(fold(x,t.w)+fold(y,t.b)*t.w);
function water(){
 // 河床在逻辑像素采样，逐带读取大画布以限制峰值内存。
 const u=W+1,bank=new Float32Array(u*(H+1));
 for(let y=0;y<=H;y++)for(let x=0;x<=W;x++)bank[y*u+x]=h.wet(x,y);
 for(let top=0;top<H*S;top+=B/2){
   const tile=c.getImageData(0,top,W*S,B/2),px=tile.data;
   // 靛蓝和药青叠色容易盖住石纹。按每块石面自身的局部明暗补回凿痕，水面和高反差铜边不加重。
   const width=W*S,source=c.getImageData(0,top-2,width,B/2+4).data;
   for(let j=top;j<top+B/2;j++)for(let i=0;i<W*S;i++){
     const x=floor(i/S),y=floor(j/S),l=y*u+x;
     const k=((j-top)*W*S+i)*4;
     if(bank[l]>5&&i>1&&i<width-2){
       const center=k+8*width+1;
       const relief=source[center]-(source[center-8]+source[center+8]+source[k+1]+source[center+8*width])*.25;
       const amount=max(0,min(.81,(115-px[k+1])*.015))*max(-9,min(9,relief));
       px[k]+=amount;px[k+1]+=amount;px[k+2]+=amount
     }
     if(bank[l]>14)continue;
     const a=i/S-x,b=j/S-y;
     const dep=-((bank[l]*(1-a)+bank[l+1]*a)*(1-b)+(bank[l+u]*(1-a)+bank[l+u+1]*a)*b);
     if(dep<-9)continue;
     if(dep<=0){
       const shade=1-(1+dep/9)*.36;
       px[k]*=shade;px[k+1]*=shade;px[k+2]*=shade;continue
     }
     const ix=floor(i*.78),iy=floor(j*.85),aD=at(deep,ix,iy),aT=at(teal,ix,iy);
     const mix=min(1,max(0,(dep-22)/30)),rim=max(0,1-dep/3);
     const shore=max(0,1-dep/25)*.49;
     for(let n=0;n<3;n++){
       const t=teal.data[aT+n]*(1-mix)+deep.data[aD+n]*mix;
       px[k+n]=min(255,px[k+n]*shore+t*(1-shore)+rim*(45+20*sin(i*.13+j*.03)))
     }
   }
   c.putImageData(tile,0,top)
 }
}

function bridge(){
 const [x,y,w,b]=h.bridge;
 c.save();c.scale(S,S);
 // 水榭中的赤狐可以立足在石台，四面皆可涉水接近。
 const [cx,cy,rx,ry]=h.shoal;
 c.save();c.translate(cx,cy);c.scale(1,ry/rx);
 for(let i=0;i<7;i++){
   c.beginPath();c.arc(0,0,rx-i-.6,0,TAU);
   c.lineWidth=1.14;c.strokeStyle=['#152427','#514f45','#222e30','#27363b','#968564','#3f5452','#b1a282'][i];c.stroke()
 }
 for(let i=0;i<28;i++){
   c.rotate(TAU/28);line([[rx-6,0],[rx-1,0]],'#273b40bd',.72)
 }
 c.restore();
 stamp(cx,cy,53,.74);
 // 水榭墙脚和汀步的石质护岸。
 for(const [A,B,C,D] of [[1493,403,43,83],[1260,653,126,44],[1361,331,167,43]]){
   for(let i=0;i<3;i++){
     c.strokeStyle=['#172d32c7','#706f5de5','#aea185a4'][i];c.lineWidth=1.04;
     c.strokeRect(A+i+.5,B+i+.5,C-i*2-1,D-i*2-1)
   }
   for(let i=3;i<C-3;i+=9.5){
     line([[A+i,B+D-3],[A+i,B+D]],'#192f32a0',.75)
   }
 }
 // 抬高桥面，横向通行。桥体和沿边矮栏与地形数组相合。
 for(const v of [y-4,y+b+4])glow(x+w/2,v,w*.64,'#0c262dc9',.14);
 c.fillStyle='#263941';c.fillRect(x,y,w,b);
 for(let i=0;i<10;i++){
   const rise=2+6*sin(i*PI/9);
   c.drawImage(ground,53+i*78,131,75,282,x+13*i,y+10,12.7,b-20);
   c.fillStyle=i%2?'#75583636':'#65533128';c.fillRect(x+i*13,y+10,12.7,b-20);
   c.fillStyle='#d2c9a9ac';c.fillRect(x+(i<5?i*13:i*13+12),y+10,.51,b-20);
   c.fillStyle='#121e2f1a';c.fillRect(x+i*13,y+10,13,11-rise)
 }
 for(const v of [y+16,y+b-16])band(x,v,w,0,.75);
 stamp(x+w/2,y+b/2,30,.9);
 // 两端压入岸砖的桥槛。用同一块石板切出纵向接头，脚下无额外门槛判定。
 for(const X of [x-1.5,x+w-1.5]){
   c.save();c.translate(X+3,y+10);c.rotate(PI/2);
   dressedStone(0,0,b-20,3,6);c.restore()
 }
 for(const v of [y,y+b-10]){
   const X=x+w;
   c.fillStyle='#263c41';c.fillRect(x,v,w,10);
   dressedStone(x,v,w,8,2);
   c.fillStyle='#997e433d';c.fillRect(x,v,w,2);
   c.fillStyle='#142639b0';c.fillRect(x,v+2.6,w,4.4);
   c.fillStyle='#c7ba99';c.fillRect(x,v+.4,w,.52);
   for(let k=1;k<4;k++){
     const u=x+6+k*(w-12)/4;
     glow(u,v+7,11,'#0a191b99',.48)
   }
   for(let i=0;i<5;i++){
     const t=x+6+i*(w-12)/4;
     c.drawImage(ruins,...h.boxes[3],t-5,v-8,10,18)
   }
   line([[x,v+7],[X,v+7]],'#bb966f',.65)
 }
 c.restore()
}
// 整块宫砖直接截在水面会像悬浮的圆片。沿两座独立汀洲的等高线收边，
// 先铺湿石和压缝，再由岸草、碎石及落叶盖住部分接头。
function islets(){
 for(const [x,y,r,squash] of [[721,1029,23,1.6],[1434,595,44,1.32]]){
   c.save();c.translate(x,y);c.scale(1,1/squash);
   const count=round(TAU*r/10);
   for(let i=0;i<count;i++){
     const a=i*TAU/count,b=(i+1)*TAU/count;
     const arc=(radius,width,color)=>{
       c.strokeStyle=color;c.lineWidth=width;
       c.beginPath();c.arc(0,0,radius,a,b);c.stroke()
     };
     arc(r-2.8,5.6,'#182b2e');
     arc(r-2.25,3.9,['#475355','#5c6158','#585a50','#414f4e','#636559'][i%5]);
     arc(r-3.9,.47,'#b1a783');arc(r-.84,.77,'#1b3739');
     line([[(r-5)*cos(a),(r-5)*sin(a)],[r*cos(a),r*sin(a)]],'#15252a',.57)
   }
   c.restore();
   if(x===721)stamp(x,y,21,.78)
 }
}
function micro(){
 c.save();c.scale(S,S);
 for(let i=0;i<1450;i++){
   const x=rand()*W,y=rand()*H;
   if(h.wet(x,y)<2)continue;
   for(let j=0;j<14;j++){
     const X=x+rand()*16,Y=y+rand()*7;
     if(h.wet(X,Y)<1)continue;
     const r=rand()*1.7+.25;
     c.fillStyle=pick(['#33444997','#b8ad914d','#233739ad']);
     c.beginPath();c.ellipse(X,Y,r,r*.52,0,0,TAU);c.fill();
     line([[X-r*.65,Y-r*.21],[X+r*.42,Y-r*.32]],'#cccab38f',.28)
   }
 }
 islets();
 // 岸边石屑、青苔、浮沫与睡莲。所有地面和碎浪严格按同一条水线区分。
 for(let i=0;i<565000;i++){
   const X=rand()*W,Y=rand()*H,d=h.wet(X,Y);
   if(d< -3.4||d>6||!h.inside(X,Y))continue;
   if(d<0){
     const w=rand()*2.7+.3;
     if(h.wet(X-w,Y)>0||h.wet(X+w,Y)>0)continue;
     line([[X-w,Y],[X,Y-.28],[X+w,Y+.08]],pick(['#c1e8d0a1','#e5f9df67','#20494a8a']),.35)
   }else{
     const r=.2+rand()**2*1.24;
     c.fillStyle=pick(['#173938b0','#aca075ac','#71794ff0','#102b38ac']);
     c.beginPath();c.ellipse(X,Y,r*1.5,r,rand()*PI,0,TAU);c.fill();
     if(r>.65)line([[X-r*.6,Y-r*.52],[X+r*.37,Y-r*.8]],'#c8c4a58f',.34)
   }
 }
 for(let j=0;j<19500;j++){
   const x=rand()*W,y=rand()*H,d=-h.wet(x,y);
   if(x>550&&x<712&&y>601&&y<688)continue;
   if(d>8&&d<49){
     if(j%8===0&&d>16&&d<31)piece(9,x,y,rand()*11+14,rand()<.5,.87);
     else{
       const w=2+rand()*6;line([[x-w,y],[x,y-.7],[x+w,y]],'#b8e6cd80',.44)
     }
   }else if(d<0&&d>-7&&h.inside(x,y)){
     const side=x>1160;
     if(rand()>.28)piece(16,x,y+2,6+rand()*12,rand()<.5);
     if(rand()>.61)piece(pick([8,8,side?19:21]),x,y+3,rand()*15+8,rand()<.5)
   }
 }
 for(const [x,y,a,b,t] of h.props){
   glow(x,y,a*2.3,'#051628a7',.53);
   if(t>=3)continue;
   piece(7,x+2,y+11,a*2.6);
   for(let n=0;n<4;n++)piece(pick([16,19,20,21]),x+(rand()-.5)*a*2.1,y+6,rand()*15+8,rand()<.5)
 }
 for(const [x,y,w,b] of h.walls){
   if(b===10)continue;
   const n=round((w+b)/13);
   for(let i=0;i<n;i++){
     const X=w>b?x+rand()*w:x+(i%2?w+2:-2),Y=w>b?y+b+3:y+rand()*b;
     piece(pick([21,20,19,16,16]),X,Y,rand()*11+6,rand()<.5)
   }
 }
 // 枫叶从树下向空地吹落，狐殿混入浅红花瓣。
 for(const [x,y,a,b,t] of h.props){
   if(t!==0)continue;
   for(let i=0;i<206;i++){
     const k=rand()**1.5*(a*4.7+26),angle=rand()*TAU,X=x+cos(angle)*k,Y=y+sin(angle)*k*.72;
     if(h.wet(X,Y)<0)continue;
     c.save();c.translate(X,Y);c.scale(1,.68);c.rotate(rand()*TAU);
     const r=rand()**2*1.85+.52;c.scale(r,r);
     c.beginPath();c.moveTo(0,-1.4);c.lineTo(.46,-.33);c.lineTo(1.1,-.6);c.lineTo(.6,.52);c.lineTo(0,1);c.lineTo(-1.2,.18);c.lineTo(-.39,-.32);c.closePath();
     c.fillStyle=pick(['#ae4c28bd','#e08035d8','#df9637b6','#aa3e2ace',x>1300?'#ffccbcaa':'#edb748da']);c.fill();
     line([[0,-1],[0,1.38]],'#672e2a91',.28);c.restore()
   }
 }
 c.restore()
}
function fringe(){
 c.save();c.scale(S,S);
 c.beginPath();c.rect(-2,-2,W+4,H+4);for(let i=0;i<h.edge.length;i++){const [x,y]=h.edge[i];if(!i)c.moveTo(x,y);else c.lineTo(x,y)}c.closePath();
 c.fillStyle='#122538';c.fill('evenodd');
 c.save();c.clip('evenodd');
 const assets=[];
 for(let i=0;i<4800;i++){
   const x=rand()*(W+100)-50,y=rand()*(H+140)-40,t=pick([4,4,4,15,15,6,6,6,5,7,11]);
   if(!h.inside(x,y))assets.push([t,x,y,rand()*87+50])
 }
 for(const [t,x,y,w] of assets.sort((a,b)=>a[2]-b[2]))piece(t===4?15:x>1250&&y>700&&t===5?14:t,x,y,w,x<W/2);
 c.fillStyle='#0e243c60';c.fillRect(0,0,W,H);
 c.restore();
 require('../palace/fringe.cjs').shore(c,h,piece);
 for(let i=0;i<h.edge.length;i++){
   const [x,y]=h.edge[i],[X,Y]=h.edge[(i+1)%h.edge.length],n=Math.ceil(hypot(X-x,Y-y)/10);
   for(let j=0;j<n;j++){
     const a=x+j*(X-x)/n,b=y+j*(Y-y)/n;
     if(((a>1317&&a<1531&&b<86)||(a>193&&a<382&&b>=1153)))continue;
     const bankPiece=(t,w)=>{
       const box=t<11?h.boxes[t]:groveRects[t-11];
       const at=require('../palace/fringe.cjs').bank(a,b,X-x,Y-y,w,w*box[3]/box[2]);
       piece(t,...at,w,rand()<.5)
     };
     if(rand()>.53)bankPiece(7,rand()*19+19);
     else bankPiece(16,rand()*18+15);
     if(rand()>.5)bankPiece(pick([20,8,21]),rand()*14+12)
   }
 }
 for(const p of h.decor){
   if(p.t===4)glow(p.x,p.y-3,23,p.warm?'#ffb04886':'#43f8ca8c',.7);
   if(p.t===0)glow(p.x,p.y-3,p.w*.5,'#ffab4a68',.55)
 }
 c.restore()
}
async function bake(){
 const load=p=>loadImage(file(p));
 let pool,bay;
 [ground,ruins,garden,grove,pool,bay]=await Promise.all(['../jade/art/floor.webp','../jade/art/ruins.webp','../jade/art/garden.webp','../../art/land/grove.webp','../../art/pool.webp','../../art/bay.webp'].map(load));
 deep=texture(pool,413,275,652,317);teal=texture(bay,475,323,689,335);
 fs.mkdirSync(dest,{recursive:true});foundation();water();micro();bridge();fringe();
 await require('./fringe.cjs')(c,dest);
 let bytes=0;
 for(let i=0;i<96;i++){
   const part=createCanvas(B,B);
   part.getContext('2d').drawImage(buf,i%12*B,floor(i/12)*B,B,B,0,0,B,B);
   const out=part.toBuffer('image/webp',91);bytes+=out.length;
   fs.writeFileSync(path.join(dest,i+'.webp'),out)
 }
 const plan=createCanvas(W,H),pc=plan.getContext('2d');
 pc.drawImage(buf,0,0,W,H);
 for(const p of h.decor)h.draw(pc,[ruins,garden],p);
 const relics=await load('art/relics.webp');
 for(const m of h.monuments)pc.drawImage(relics,...h.cells[m.type],m.x-m.w/2,m.y-m.h,m.w,m.h);
 fs.writeFileSync(path.join(dest,'flat.webp'),plan.toBuffer('image/webp',91));
 console.log('黑水玄宫',buf.width,buf.height,bytes,'bytes')
}
bake().catch(e=>{console.error(e);process.exitCode=1})
