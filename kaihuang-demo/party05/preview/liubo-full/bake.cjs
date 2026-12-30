'use strict';
// 流波海墟全境。延续 ../liubo/bake.cjs 的章二材质采样与珊瑚、草簇、船肋画法。
// 先画唯一的一张海床，再按实际水深分别给退潮、满潮上色。以 6 倍输出，不在运行时生成贴图。
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const file=name=>path.resolve(__dirname,name);
const h=vm.runInNewContext(fs.readFileSync(file('habitat.js'),'utf8')+
 '\n;({wet:xiongWater,field:liuboField,beds:liuboBeds,ranges:liuboRanges,W:LIUBO_W,H:LIUBO_H,sites:seaSites,props:jadeProps,walls:jadeWalls,swim:XIONG_SWIM})');
const {W,H}=h,S=6,T=160,B=T*S,NX=W*S,NY=H*S,COLS=W/T,ROWS=H/T,TAU=2*Math.PI;
const {kui:[kx,ky],daxie:[cx,cy],kun:[ax,ay]}=h.sites;
const [wallX,wallY,wallW,wallH]=h.walls[0],ribX=wallX+wallW-14,ribY=wallY+wallH*.5;
const {sin,cos,min,max,abs,PI,floor,hypot}=Math;
let seed=380250;
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const pick=v=>v[floor(rand()*v.length)],lerp=(a,b,f)=>a+(b-a)*f;
const sat=x=>min(1,max(0,x)),smooth=x=>x*x*(3-2*x);
const noiseGrid=Float32Array.from({length:65536},()=>rand()*2-1);
function noise(x,y){
 const i=floor(x),j=floor(y),k=i&255,l=(i+1)&255,u=(j&255)<<8,v=((j+1)&255)<<8;
 const a=smooth(x-i),b=smooth(y-j);
 return lerp(lerp(noiseGrid[u+k],noiseGrid[u+l],a),lerp(noiseGrid[v+k],noiseGrid[v+l],a),b)
}
const rock=(x,y)=>noise(x*.023+y*.014,y*.038)*.54+noise(x*.058,y*.082-x*.029)*.29+noise(x*.19,y*.37)*.17;
const zone=(x,y,u,v,w,r)=>max(0,1-((x-u)/w)**2-((y-v)/r)**2);
const basin=(x,y)=>zone(x,y,907,870,241,151);
const basalt=(x,y)=>zone(x,y,kx-30,ky-33,382,296);
const shelf=(x,y)=>zone(x,y,cx+25,cy+14,251,178);
const trench=(x,y)=>zone(x,y,ax+42,ay+3,336,290);
const open=(x,y)=>min(x,y,W-x,H-y)<24||zone(x,y,187,904,32,19)||zone(x,y,249,809,48,32)
 ||zone(x,y,wallX+wallW*.5,ribY,111,47)
 ||zone(x,y,kx,ky,80,52)||zone(x,y,cx,cy,56,37)||zone(x,y,ax,ay,145,105);
const buf=createCanvas(NX,NY),c=buf.getContext('2d');
function tex(im,x,y,w,b){
 const p=createCanvas(w,b).getContext('2d');
 p.drawImage(im,-x,-y);
 return {w,b,px:p.getImageData(0,0,w,b).data}
}
function fold(n,size){
 const i=n<0?-n-1:n,k=i%(2*size);return k<size?k:2*size-1-k
}
const at=(im,i,j)=>4*(fold(i,im.w)+fold(j,im.b)*im.w);
let grove,sand,grain,ridge,blue,teal,light,gleam,lava,drum,whale;
async function sources(){
 grove=await loadImage(file('../../art/land/grove.webp'));
 [drum,whale]=await Promise.all([3,7].map(n=>loadImage(file('../../src/art/lands/trails/liubo/'+n+'.webp'))));
 // 旧图台心是低对比的灰色浅刻，取出石纹与刻线的亮度差再嵌回石砖。
 function engraving(im,contrast){
   const {width:w,height:b}=im,src=tex(im,0,0,w,b).px,p=createCanvas(w,b).getContext('2d');
   const img=p.createImageData(w,b),out=img.data;
   for(let k=4*w;k<src.length-4*w;k+=4){
     const i=k+1,light=src[i]-(src[i+4]+src[i-4]+src[i+4*w]+src[i-4*w])*.25;
     const relief=(src[i]-78)*contrast+light*1.62;
     out[k]=src[k]+relief;out[k+1]=src[k+1]+relief;out[k+2]=src[k+2]+relief;out[k+3]=255
   }
   p.putImageData(img,0,0);return p.canvas
 }
 drum=engraving(drum,.76);whale=engraving(whale,1.36);
 const names=['src/art/lands/trails/liubo/2','src/art/lands/liubo/01','src/art/lands/liubo/04','art/pool','art/bay','art/shoal','art/deep/1','src/art/lands/liubo/09'];
 const imgs=await Promise.all(names.map(n=>loadImage(file('../../'+n+'.webp'))));
 // 只取场景中间的贝砂、潮纹、水光。原画四边的围栏和水体不能带进来。
 [sand,grain,ridge,blue,teal,light,gleam,lava]=[[190,119,448,213],[199,188,811,270],[220,168,781,261],
    [350,206,942,228],[240,248,954,396],[344,167,1119,565],[360,350,940,278],[238,170,693,288]].map((q,k)=>tex(imgs[k],...q))
}
function bed(ctx=c,x0=0,y0=0){
 const {width,height}=ctx.canvas,image=ctx.createImageData(width,height),p=image.data;
 for(let j=y0;j<y0+height;j++)for(let i=x0;i<x0+width;i++){
   const x=i/S,y=j/S,m=rock(x,y),r=noise(x*.012,y*.017),t=noise(x*.0068+41,y*.01+3);
   const a=at(sand,i+floor(10*r+20),j+floor(17*t+21)),b=at(grain,floor(i*.75),floor(j*.86)),d=at(ridge,floor(i*.56+4),floor(j*.57+9));
   const l=(sand.px[a+1]-174)*1.32+(grain.px[b+1]-125)*.86+(ridge.px[d+1]-101)*.95+(rand()-.5)*12;
   const k=((j-y0)*width+i-x0)*4,v=l+m*26+r*8+t*4-32*sat((.1-m)*2);
   p[k]=215+v+t*8;p[k+1]=184+v*.94+r*5;p[k+2]=139+v*.81-r*3-t*4;p[k+3]=255;
   // 听雷礁向外逐渐混入贝砂。蟹渊的潮沟沿浅脊堆积成细弧。
   const shore=basalt(x,y),bank=shelf(x,y);
   if(shore>0){
     const mix=smooth(sat(shore*(1.93+.45*m+.67*r)));
     const a=at(lava,i+floor(11*r),j+floor(14*t));
     const l=(lava.px[a+1]-57)*1.23+v*.54+r*16;
     p[k]=lerp(p[k],84+l,mix);p[k+1]=lerp(p[k+1],86+l,mix);p[k+2]=lerp(p[k+2],92+l*1.04,mix)
   }else if(bank>0){
     const ridge=sin(y*1.23+x*.37+2*r+3*m+.0022*(x-cx)**2);
     const l=12*ridge*ridge-6;
     p[k]+=bank*(l+11);p[k+1]+=bank*(l-7);p[k+2]+=bank*(l-16)
   }
 }
 ctx.putImageData(image,0,0)
}
function line(points,col,w){
 c.beginPath();for(const p of points)c.lineTo(p[0],p[1]);
 c.lineWidth=w;c.strokeStyle=col;c.stroke()
}
function shape(pts,col,edge,w=.24){
 c.beginPath();for(const p of pts)c.lineTo(p[0],p[1]);c.closePath();
 c.fillStyle=col;c.fill();
 if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}
}
function oval(x,y,rx,ry,col,a=0){
 c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,a,0,TAU);c.fill()
}
function glow(x,y,r,col,scale=.72){
 c.save();c.translate(x,y);c.scale(1,scale);
 const g=c.createRadialGradient(0,0,0,0,0,r);
 g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
 c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);c.restore()
}
function stone(x,y,r){
 const v=basalt(x,y)>.35?pick([['#22202a','#414147','#616473','#979da8'],['#241e23','#443f41','#676063','#aea397']]):pick([['#443e33','#776451','#9e967b','#d2c2a2'],['#413e3c','#68615a','#9a9283','#c9beae'],['#4a483f','#65665e','#979c8b','#c8c9ae'],['#6b4d41','#ae8160','#cea17a','#f2d7aa']]);
 const f=rand()*.56+.27,a=rand()*.52+.22,b=rand()*.57+.1;
 c.save();c.translate(x,y);c.scale(r,r*(.7+rand()*.32));
 oval(.17,.1,1.2,.4,'#47373357');
 shape([[-1,.08],[-.88,-f*.68],[-a,-f],[.4,-f],[.89,-f*.5],[1,.1],[.52,.37],[-.5,.31]],v[1],v[0],min(.22,.21/r));
 shape([[-.94,-.03],[-.8,-f*.67],[-a,-f],[.4,-f],[.84,-f*.52],[b,-.08],[-.48,.01]],v[2]);
 line([[-.85,-f*.53],[-a,-f],[.3,-f*.92]],v[3],min(.26,.33/r));
 if(r>1.5)shape([[b,-.08],[.84,-f*.52],[.86,-f*.11],[.6,.16]],v[0]+'88');
 c.restore()
}
function shell(x,y,w,kind){
 c.save();c.translate(x,y);c.rotate((rand()-.5)*1.95);c.scale(w,w*.79);
 oval(.09,.18,1,.77,'#4f271a76');
 if(kind===1){
   const p=[],a=rand();
   for(let i=0;i<10;i++){const f=i*PI/5+a,r=i%2===0?1:.42;p.push([cos(f)*r,sin(f)*r])}
   shape(p,'#b9653e','#5c3324',.14);
   for(let i=0;i<10;i+=2){
     const [a,b]=p[i];shape([[a,b],[-b*.18,a*.18],[0,0]],'#f3a568');
     for(const k of [.23,.43,.63])oval(a*k,b*k,.048,.055,'#ffdc8a')
   }
   oval(0,0,.145,.155,'#f9bf74')
 }else if(kind===2){
   oval(0,0,.89,.87,'#6e4f39');oval(-.04,-.1,.81,.8,'#ffdca3');
   const pts=[];
   for(let i=0;i<60;i++){const a=i*.18;pts.push([cos(a)*i*.012,sin(a)*i*.012-.1])}
   line(pts,'#b17250',.13);line(pts.slice(8,28),'#7a4839',.08)
 }else{
   const pts=[[-.3,.77]];
   for(let j=0;j<17;j++){const a=j*.152-1.216,r=j%2===0?1.12:1.31;pts.push([sin(a)*r*.87,.45-cos(a)*r])}
   pts.push([.31,.77]);
   shape(pts,pick(['#fce8c8','#f4c09c','#ebc0a9','#fff0d9']),'#715445',.105);
   for(let j=1;j<=17;j+=2)line([[0,.56],pts[j]],'#a9765991',.09);
   line([[-.28,.7],[.25,.7]],'#fff6d8',.16)
 }
 c.restore()
}
// 礁坪从底石开始，海扇、海绵、海藻和层叠的盘珊瑚服从同一张海床。
// 配色保留橙红和绛紫，但面积、明度都压在技能提示以下。
function grass(x,y,r,dry=false){
 c.save();c.translate(x,y);c.scale(r,r);
 const a=dry?['#504124','#8c803c','#c6aa57','#ead188']:['#193e39','#246447','#6f9c55','#acc478'];
 const lean=rand()-.5;
 for(let i=0;i<10;i++){
   const v=rand(),u=(rand()-.5)*.6,w=.023+rand()*.09;
   const X=u*1.42+lean*.42+(rand()-.5)*.51,Y=-(.29+v*.7),q=rand()*.4-.2;
   const pts=[];
   for(let j=0;j<=8;j++){
     const t=j/8;
     pts.push([u*.47+X*t+q*sin(t*6.4)*t,Y*t])
   }
   line(pts,a[0],w*1.44);
   line(pts,a[1],w*1.1);
   line(pts.slice(3),a[2],w*.76);
   line(pts.slice(6),a[3],w*.45)
 }
 c.restore()
}
function fans(x,y,r,pal){
 const stems=[];
 function fork(u,v,t,len,w,n){
   const a=u+sin(t)*len*.51,b=v-cos(t)*len*.52,k=t+(rand()-.5)*.84;
   const d=a+sin(k)*len*.47,e=b-cos(k)*len*.49;
   stems.push({pts:[[u,v],[a,b],[d,e]],w,n});
   if(n>0){
     fork(d,e,k+(rand()-.58)*.68,len*(.71+rand()*.22),w*.74,n-1);
     if(rand()>.16)fork(a,b,t+(rand()<.5?-1:1)*(.54+rand()*.7),len*(.53+rand()*.32),w*.66,n-1)
   }
 }
 for(let i=0;i<4;i++)fork((rand()-.5)*.16,0,(i-1.5)*.5+(rand()-.5)*.44,.25+rand()*.21,.071+rand()*.046,3);
 c.save();c.translate(x,y);c.scale(r,r*.93);
 for(const s of stems)line(s.pts,pal[0],s.w+.045);
 for(const s of stems){
   line(s.pts,pal[1],s.w+.014);
   line(s.pts.slice(1),s.n>0?pal[2]:pal[3],s.w*.73);
   const [u,v]=s.pts[2];
   oval(u-.007,v-.006,s.w*.4,s.w*.45,pal[3])
 }
 c.restore()
}
function cup(x,y,r){
 for(let i=0;i<5;i++){
   const k=r*(rand()*.63+.59),a=x+(rand()-.5)*r*1.87,b=y-rand()*r*.63;
   const u=a+(rand()-.5)*k*.81,w=b-k*.79;
   line([[a,b],[u,w]],'#5d4234',k*.69);line([[a,b],[u,w]],'#d28d45',k*.58);
   line([[a-k*.17,b],[u-k*.17,w]],'#efb666',k*.13);
   oval(u,w,k*.32,k*.19,'#ffe6ab');oval(u,w,k*.2,k*.1,'#78422a')
 }
}
function plate(x,y,r,pal){
 c.save();c.translate(x,y);c.scale(r,r*.72);
 const v=[];
 for(let j=0;j<27;j++){
   const a=j*TAU/27,m=rand()*.21+.82;
   v.push([cos(a)*m,sin(a)*m*.79])
 }
 shape(v.map(([u,w])=>[u,w+.17]),pal[0],pal[0],.07);
 shape(v,pal[1],pal[3],.063);
 shape(v.map(([u,w])=>[u*.72,w*.66]),pal[2]);
 for(let i=0;i<46;i++){
   const a=rand()*TAU,f=rand()*.83;
   oval(cos(a)*f,sin(a)*f*.7,.025,.03,rand()>.52?pal[3]:pal[0]+'b0')
 }
 c.restore()
}
const corals=[
 ['#69352d','#ba483d','#ed7959','#ffba81'],['#50283b','#a74558','#dd6571','#fab699'],
 ['#4e3141','#885567','#b96e93','#f1bdba'],['#58402a','#aa6335','#d88745','#f6c66b']
];
function colony(x,y,scale,color,dry){
 c.save();c.translate(x,y);c.scale(scale,scale);
 glow(0,0,19,'#53372ab3',.53);
 const pieces=[];
 for(let j=0;j<16;j++){
   const a=rand()*TAU,r=rand()**.55;
   pieces.push([cos(a)*r*10,sin(a)*r*4.5,rand()**1.5*3.1+.46])
 }
 for(const [a,b,w] of pieces.sort((u,v)=>u[1]-v[1]))stone(a,b,w);
 if(dry){
   for(let j=0;j<4;j++)grass(rand()*11-5,rand()*3-1,rand()*6.5+1.5,true)
 }else{
   for(let j=0;j<3;j++)grass(rand()*15-7.5,rand()*3-2,rand()*5.3+3);
   const sign=rand()<.5?-1:1;
   if(rand()<.65)fans(2*sign,0,rand()*4+5.8,color);
   const a=rand();
   if(a<.68)for(let j=0;j<4;j++)plate((rand()*5.4+.5)*-sign,j*.71-1,rand()*1.95+1.45,color);
   if(a>.48)cup(-sign*3.5,1,rand()*2.5+1)
 }
 for(let j=0;j<5;j++){
   const x=rand()*14-7,y=rand()*2+1.8;
   if(rand()<.28)shell(x,y,rand()*.92+.74,0);else stone(x,y,rand()*1.58+.46)
 }
 c.restore()
}
function reef(){
 // 密度沿东侧浅脊、南侧珠贝滩和实际礁脚变化，给出发点和高舷两侧预留净空。
 const clusters=[[193,786,.86,1],[312,837,.74,1],[137,843,1.17,1],[210,739,.75,1],[273,755,.85,0],
  [ribX+29,ribY+18,.83,0],[ribX+67,ribY+13,.78,0],[ribX+108,ribY-13,.87,0],
  [824,836,1.02,0],[870,876,1.07,0],[918,894,1.21,0],[927,865,.92,0],[992,845,1.16,0],
  [939,823,1.07,0],[860,927,.91,0],[781,906,.9,0],[890,953,.94,0],[987,955,1.15,0]];
 for(let i=0;i<2130;i++){
   const x=rand()*W,y=rand()*H,z=h.wet(x,y,0),b=basin(x,y);
   if(open(x,y)||basalt(x,y)>.36||z< -48||rock(x,y)>.03+b*.41)continue;
   if(z>3&&!b&&rand()<.57)continue;
   const dry=z>1&&h.wet(x,y,24)>1;
   const r=(.39+rand()*.57)*(1+.35*b);
   clusters.push([x,y,r,dry])
 }
 for(const [x,y,w,b] of h.props){
   for(let j=0;j<6;j++){
     const a=(j+rand()*.41)*TAU/6;
     clusters.push([x+cos(a)*w*1.08,y+sin(a)*b,rand()*.58+.6,h.wet(x,y,24)>9])
   }
 }
 for(const [x,y,r,dry] of clusters.sort((a,b)=>a[1]-b[1])){
   if(basalt(x,y)>.37||open(x,y))continue;
   colony(x,y,r,pick(corals),dry||h.wet(x,y,24)>2)
 }
 // 散落的海草沿沉积带生长，开阔的深槽只显示海床斑驳。
 for(let i=0;i<3790;i++){
   const x=rand()*W,y=rand()*H,d=h.wet(x,y,0);
   if(d< -38||d>12||basalt(x,y)>.39||open(x,y)||rock(x,y)>.06)continue;
   const r=rand()*5+1.9;
   glow(x,y,r*1.3,'#55403175',.46);
   grass(x,y,r,d>3);
   for(let j=0;j<3;j++)stone(x+rand()*5-2.5,y+rand(),rand()*1.22+.43)
 }
}
// 只有常年干燥的礁滩才长岸草。沿用第二章草簇图集，出发地保留队伍站位。
function shoreGrass(){
 const cells=[[372,736,330,335],[727,743,342,318],[4,727,340,345]];
 const shrubs=[[135,439,20,1],[140,441,12,0],[151,484,15,0],[160,481,9,1],
  [208,431,14,1],[196,482,12,1],[216,481,16,0],[232,483,9,1],[234,437,10,1],
  [164,418,11,1],[137,485,9,1],[120,415,15,0],[142,410,15,1],[218,464,7,1]].map(([x,y,w,t])=>[x+74,y+354,w,t]);
 for(let j=0;j<1940;j++){
   const x=rand()*W,y=rand()*H;
   if(h.wet(x,y,24)<12||hypot(x-249,y-809)<62||open(x,y)||basalt(x,y)>.28||rock(x,y)>.08)continue;
   shrubs.push([x,y,rand()*11+9,pick([0,1,1,1,2])]);
   if(rand()<.4)shrubs.push([x+rand()*12,y+3,rand()*8+6,1])
 }
 for(const [x,y,w,t] of shrubs.sort((a,b)=>a[1]-b[1])){
   if(h.wet(x,y,24)<2||open(x,y))continue;
   glow(x,y,w*.81,'#6853298a',.38);
   c.save();c.translate(x,y);c.scale(rand()<.5?1:-1,1);
   c.drawImage(grove,...cells[t],-w/2,-w*.7,w,w*.81);
   c.restore()
 }
}
// 没入海床的残船。肋骨高低不齐，几段木条向东离散，既无碰撞也不另盖在角色上。
function timber(x,y,w,b,a,tint){
 const cols=tint?['#433b2f','#8c6b4e','#b48e60','#d4bb81']:['#322f2c','#624532','#926443','#b99669'];
 c.save();c.translate(x,y);c.rotate(a);
 const z=rand()*2;
 shape([[0,.14],[w-.86,-.2],[w+z,.5],[w-1.1,b-.1],[w-.51,b+.3],[.5,b+.45]],'#2a2727b7');
 shape([[0,-.37],[w-.86,-.52],[w+z,-.14],[w-1.1,b-.76],[w-.51,b-.4],[.5,b-.3]],cols[1],cols[0],.38);
 line([[.25,-.19],[w/2,-.41],[w-.3,-.29]],cols[3],.42);
 for(let j=0;j<8;j++){
   const f=rand()*(b-.5),r=rand()*w*.71;
   line([[r,f],[r+w*.18,f-.1],[min(w-1,r+rand()*w*.38),f+.16]],pick([cols[2],cols[3]+'99',cols[0]+'9a']),rand()*.24+.12)
 }
 for(const u of [1.5,w-1.8]){
   oval(u,b*.42,.33,.29,'#211d1b');oval(u-.12,b*.42-.11,.14,.11,'#d3b79a')
 }
 c.restore()
}
function ship(){
 c.save();c.translate(ribX-547,ribY-290);
 glow(597,293,91,'#51392c9a',.24);
 for(let j=-4;j<=4;j++){
   if(j===-1||j===1)continue;
   timber(547+rand()*6,290+j*2.5,43+rand()*45,2.3,.021+rand()*.04,j&1)
 }
 timber(547,290,110,3.3,.018,0);timber(655,292.4,25.7,2.4,-.014,1);
 for(let j=0;j<11;j++){
   const x=560+j*9.2,y=291+(x-560)*.017;
   for(const d of [-1,1]){
     if(j>5&&rand()<.25)continue;
     const w=(16.4-j*.77)*(j>2?.36+rand()*.9:1);
     timber(x,y,w,j>7?1.55:2.21,d*(1.51-j*.044),j%3===1)
   }
 }
 timber(615,316,24,2.1,-.31,1);timber(637,275,18,1.5,.173,0);
 timber(665,300,14,1.76,.27,0);timber(654,283,17,2.1,-.42,0);
 for(let j=0;j<63;j++){
   const x=560+rand()*114,y=291+(rand()<.5?-1:1)*(rand()*11+6);
   if(rand()<.2)shell(x,y,rand()*1.3+1,0);else stone(x,y,rand()*1.6+.47)
 }
 c.restore()
}
// 两处古港地砖只拓印旧图的石心，不留原场景栏杆。外圈碎石在同一片海床画完，
// 水下的缺口、脱落的铜钉都随水深隐去，属于脚下地面。
function court(im,x,y,u,v,rx,ry,r,ratio,sunken){
 c.save();c.translate(x,y);c.scale(1,ratio);
 glow(0,4,r*1.67,'#1e1116cc',1);
 const inner=r*.94,outer=r*1.38;
 const polar=(a,b)=>[cos(a)*b,sin(a)*b];
 for(let row=2;row>=0;row--){
   const n=28+row*8,base=inner+(outer-inner)*row/3,span=(outer-inner)/3;
   for(let i=0;i<n;i++){
     const z=i*TAU/n+row*.17,broken=(row===2||sunken&&row===1)&&rand()<.38;
     if(broken&&rand()<.59)continue;
     const a=z+.004,b=z+TAU/n-.004,m=base+span-.39;
     const p=[polar(a,base),polar(a+.007,m-1.2),polar(a+.016,m),polar(b-.016,m),polar(b,m-.92),polar(b,base+.35)];
     c.save();
     if(broken)c.translate(...polar(a,rand()*7));
     shape(p,pick(['#48484a','#575252','#4b5056','#565754','#4e4a4b']),'#29262b',.49);
     line(p.slice(1,4),pick(['#999286','#777779','#827e76']),.49);
     line([polar(a+.014,base+.73),polar(b-.015,base+.55)],row===0?'#ae905d':'#38322f',.49);
     if(row===0){
       const [xx,yy]=polar((a+b)*.5,base+span*.5);
       oval(xx,yy,1.48,1.46,'#29232a');oval(xx,yy-.48,1.06,1.06,'#b5945d');oval(xx-.27,yy-.82,.42,.48,'#e2cf9a')
     }
     c.restore()
   }
 }
 c.save();c.beginPath();c.arc(0,0,inner,0,TAU);c.clip();
 c.drawImage(im,u-rx,v-ry,2*rx,2*ry,-inner,-inner,2*inner,2*inner);c.restore();
 for(let i=0;i<680;i++){
   const a=rand()*TAU,rho=(.19+rand()**.47*1.29)*r;
   const [xx,yy]=polar(a,rho);
   oval(xx,yy,rand()*.56+.1,rand()*.35+.11,pick(['#15151945','#b7b09650','#d4c99c37']))
 }
 for(let i=0;i<13;i++){
   const a=i*TAU/13+rand()*.2;
   const crack=Array.from({length:8},(_,i)=>polar(a+.04*rand(),r*(.77+rand()*.1+i*.079)));
   line(crack,'#22202c72',.43)
 }
 c.restore()
}
function drumCourt(){
 // 柱状玄武岩露头与碎角。避开中场，让雷环的安全缺口保持清楚。
 for(let i=0;i<440;i++){
   const x=kx+rand()*611-326,y=ky+rand()*456-248;
   if(basalt(x,y)<.26||h.wet(x,y,0)<-10||open(x,y)||rock(x,y)>.07)continue;
   glow(x,y,24,'#201d2980',.5);
   for(let j=0;j<11;j++)stone(x+rand()*23-11,y+rand()*9-5,rand()**1.5*3.5+.5);
   if(rand()>.74)grass(x,y,rand()*3+2,true)
 }
 court(drum,kx,ky,419,213,219,135,56,.62,false)
}
function tidePool(){
 // 退潮留下两弯碎贝堤与排成扇形的蟹足浅痕。中间仅有潮沟与稀疏砾砂。
 for(let j=0;j<350;j++){
   const a=rand()*TAU,r=rand()*33+84+13*sin(a*3)+8*cos(a*8);
   const x=cx+r*cos(a),y=cy+.69*r*sin(a);
   if(rock(x,y)>.11)continue;
   glow(x,y,9,'#854c2f73',.54);
   for(let i=0;i<6;i++)shell(x+rand()*12-6,y+rand()*5-2.5,.56+rand()**2*2.15,pick([0,0,0,1,2]))
 }
 for(const [x0,y0,a] of [[-173,10,-.32],[-41,66,.24],[68,-59,-.44]]){
   c.save();c.translate(cx+x0,cy+y0);c.rotate(a);
   for(let i=0;i<18;i++){
     const x=i*6,y=sin(i*.27)*4;
     for(const d of [-1,1])for(let j=0;j<3;j++){
       const u=x+j*1.3,v=y+(j*.8+rand()+5)*d;
       oval(u,v+.48,1.13,.52,'#fde1ad98',.98*d);
       oval(u,v,1.05,.48,'#71452f9b',.98*d)
     }
   }
   c.restore()
 }
}
// 三道断裂石阶自蓝渊岸坡伸向鲲影。越靠深处缺阶越多，不另画高于水线的围栏。
function steps(x,y,a,n){
 c.save();c.translate(x,y);c.rotate(a);
 for(let i=0;i<n;i++){
   const u=i*5.4,w=19+rand()*2.8;
   glow(u,0,10,'#3c3230c0',3.2);
   for(let j=-2;j<=1;j++){
     const broken=rand()<.11+i*.003;
     if(broken&&rand()<.48)continue;
     c.save();c.translate(u,w*j/2);
     if(broken){c.rotate(rand()*.5-.25);c.translate(rand()*4-2,rand()*4-2)}
     const b=w/2;
     shape([[0,.32],[4.8,0],[5,b-.76],[4.42,b],[.6,b],[0,b-1]],pick(['#35353c','#464449','#565355']),'#131726',.46);
     line([[.56,.61],[.44,b-.85],[1.19,b-.7]],'#a7a19a',.61);
     for(let m=0;m<18;m++)oval(rand()*4.5+.14,rand()*(b-.2),rand()*.52+.08,rand()*.37+.08,pick(['#cea99755','#d6d1b745','#121523a3']));
     if(rand()<.39)line([[.3,b*.41],[2.71,b*.46],[2.02,b*.58],[4.86,b*.71]],'#292128a3',.41);
     line([[3.2,.84],[3.6,b-1.1]],'#665f5b',.38);
     if(j===-2||j===1){
       const t=j===-2?-.7:b+.7;
       line([[0,t],[5.1,t]],'#6a6261',3.3);
       line([[.5,t-.73],[4.99,t-.73]],'#c3b191',.56)
     }
     c.restore()
   }
 }
 c.restore()
}
function ruins(){
 steps(ax-216,ay-50,.24,24);
 steps(ax-156,ay+181,-.91,30);
 steps(ax+181,ay-72,2.84,19);
 court(whale,ax,ay,427,213,353,181,74,.58,true);
 for(const [x,y] of [[ax-215,ay-31],[ax-201,ay-62],[ax-173,ay-27],[ax-122,ay-9],[ax+165,ay-51],[ax-145,ay+168]]){
   for(let i=0;i<33;i++)stone(x+rand()*22-11,y+rand()*10-5,rand()**2*2.2+.5);
   colony(x,y,.61,pick(corals),h.wet(x,y,24)>0)
 }
}
// 只铺平贴地面的遗物。硬船舷、桅杆与立礁由 relief 按脚点另画。
function wrack(){
 for(const [x,y,a,s] of [[116,885,.31,1],[228,945,-.56,.68],[307,784,.08,.83],[165,724,-.23,.74]]){
   c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);
   glow(9,1,31,'#4622189c',.48);
   timber(-9,-5,41,3.6,.24,0);timber(-4,4,32,2.8,.37,1);
   timber(15,4,22,2.5,-.12,0);
   const sail=[[5,1],[32,4],[30,6],[25,6],[23,7],[28,8],[25,12],[21,10],[19,14],[11,10],[9,11],[6,6],[2,6]];
   shape(sail,'#a34532','#502923',.45);
   shape([[6,1],[11,2],[13,6],[18,9],[20,11],[17,10],[10,10]],'#602a26bd');
   line([[24,4],[18,6],[14,6],[12,8],[11,9]],'#d08956',1.1);
   line([[28,5],[21,5],[15,7]],'#632a22',.44);
   timber(-14,-3,53,2.7,.085,0);
   const rope=[];
   for(let i=0;i<85;i++){
     const a=i*.34,r=1.9+i*.062;
     rope.push([12+r*cos(a),-.8+r*.7*sin(a)])
   }
   rope.push([-2,-4],[-13,-3],[-19,-1],[-20,2],[-15,4],[-9,4]);
   line(rope,'#3d2a20',1.53);line(rope,'#b7834e',.95);
   for(let i=1;i<rope.length;i+=2)line(rope.slice(i-1,i+1),'#e7c788a8',.39);
   for(let j=0;j<27;j++)stone(rand()*55-19,rand()*14-2,rand()*1.63+.43);
   c.restore()
 }
 // 海流推至潮沟的半扇船舱，梁间仍看得见铜箍和斜栅。
 c.save();c.translate(967,602);c.rotate(.26);
 glow(0,0,80,'#4625189e',.39);
 for(let j=-6;j<=6;j++){
   if(j===-4||j===3)continue;
   timber(-46+rand()*17,j*2.72,42+rand()*45,2.38,.01*rand(),j%3)
 }
 for(const x of [-20,3,29])timber(x,-19,40-rand()*5,3.15,1.4+rand()*.07,0);
 for(let i=0;i<8;i++)timber(-16+i*2.42,-6,15,1.18,1.69,1);
 for(const y of [-7,7])timber(-21,y,26,2.5,.01,0);
 for(let i=0;i<8;i++)timber(rand()*89-55,rand()*40-19,6+rand()*11,1.76,rand()-.4,0);
 for(let i=0;i<27;i++)stone(rand()*94-43,rand()*46-21,rand()*1.8+.58);
 c.restore()
}
function nacre(){
 // 珠贝滩沿退水线分布碎壳、合拢的蚌和半开的珠母贝。避开南岸蕨叶，不做成一圈拾取图标。
 for(const [x,y,r,open] of [[547,952,2.3,0],[625,919,5,1],[651,934,2.7,0],[678,954,4.6,.62],
     [615,987,2,0],[578,925,2.8,.45],[563,988,2.1,0]]){
   const angle=rand()*.93-.4;
   c.save();c.translate(x,y);c.rotate(angle);c.scale(r,r);
   glow(0,.16,1.65,'#512919a3',.55);
   if(!open){
     oval(.15,.08,.92,.52,'#785437',-.24);
     oval(.08,.02,.9,.45,'#c9a687',-.24);
     for(let j=0;j<5;j++)line([[-.59+j*.23,.26],[-.49+j*.26,-.21-j*.03]],'#f9deb9a4',.09);
     c.restore();continue
   }
   c.save();c.scale(1,open);
   const lip=[];
   for(let i=0;i<=22;i++){
     const a=i*.12-1.32,k=i%2===0?.92:1.06;
     lip.push([sin(a)*k,-cos(a)*k*1.12])
   }
   shape([[0,.25],...lip],'#b68e72','#6b4e3b',.07);
   for(let i=1;i<22;i++)line([[-.03,.06],lip[i]],i%2?'#f2d3ae':'#926453',.046);
   c.restore();
   oval(.03,.17,.96,.4,'#704b3b');oval(0,.08,.95,.38,'#e7c7a3');oval(.02,.03,.76,.29,'#a48677');
   if(open>.6){
     oval(-.02,-.05,.255,.255,'#795746');oval(-.04,-.09,.23,.23,'#b5b1b2');
     oval(-.082,-.146,.18,.17,'#f4e6cd');oval(-.144,-.21,.067,.06,'#fff7dd')
   }
   for(let j=0;j<13;j++){
     const u=sin(j*5.69+x);
     oval(u,.39+.13*cos(j*3.4+y)-u*u*.21,.07+.085*cos(j)**2,.068,j%3?'#c3a677':'#877157')
   }
   c.restore()
 }
 for(let i=0;i<72;i++){
   const a=TAU*i/72,r=61+rand()*21,x=707+r*cos(a),y=208+r*sin(a)*.6;
   if(cos(a+.47)<-.79||rand()>.74)continue;
   glow(x,y,22,'#553434ad');
   for(let j=0;j<8;j++)stone(x+rand()*17-9,y+rand()*8-4,rand()**2*4+1);
   shell(x,y,rand()**2*7+1.9,2);
   if(rand()<.44)fans(x+5,y+1,rand()*6+5,pick(corals))
 }
}
function detail(){
 c.save();c.scale(S,S);c.lineCap='round';c.lineJoin='round';
 for(const [x,y,w,b] of h.walls)glow(x+w/2,y+b*.7,w*.79,'#62432fba',.28);
 for(const [x,y,w,b] of h.props)glow(x,y,w*2.1,'#3b2d23c8',b/w);
 for(let j=0;j<4720;j++){
   const x=rand()*W,y=rand()*H,d=-h.wet(x,y,0);
   if(d>43||d>12&&rand()<.42||open(x,y))continue;
   const size=rand()*2+.65,rate=rand(),n=4+rand()*17;
   for(let i=0;i<n;i++){
     const X=x+(rand()-.5)*19,Y=y+(rand()-.5)*8,v=size*rand()**2+.29;
     if(v>1.11&&rate<.31+.24*shelf(x,y)&&basalt(x,y)<.43)shell(X,Y,v,pick([0,0,2,2,1]));
     else if(v>1.11)stone(X,Y,v*.71);
     else oval(X,Y,v*.71,v*.41,pick(['#fff6d495','#6b4f399a','#35251b83','#d6a78894']))
   }
 }
 for(let i=0;i<137000;i++){
   const x=rand()*W,y=rand()*H,d=h.wet(x,y,0);
   if(d< -19||d>18&&rand()<.4||open(x,y))continue;
   const r=.18+rand()**2*.73;
   oval(x,y,r,r*.48,pick(['#8a543670','#5d3a256b','#fae3beab','#fff5cf86']),rand()*.78-.46)
 }
 ship();
 reef();shoreGrass();drumCourt();tidePool();ruins();wrack();nacre();c.restore()
}
function sample(T,l,a,b,stride){
 return lerp(lerp(T[l],T[l+1],a),lerp(T[l+stride],T[l+stride+1],a),b)
}
function tide(base,high,ctx=c,x0=0,y0=0,beds=h.beds){
 const {width,height}=base,stride=width/(2*S)+1;
 const img=ctx.createImageData(width,height),p=img.data,o=base.data;
 p.set(o);
 for(let j=y0;j<y0+height;j++)for(let i=x0;i<x0+width;i++){
   const x=i/S,y=j/S,gx=(i-x0)/(2*S),gy=(j-y0)/(2*S),m=floor(gx),n=floor(gy),a=gx-m,b=gy-n,l=m+n*stride;
   const d=(high?sample(h.ranges,l,a,b,stride):0)-sample(beds,l,a,b,stride);
   if(d< -14)continue;
   const k=((j-y0)*width+i-x0)*4;
   const s1=noise(x*.036+y*.054,y*.037),s2=noise(x*.24-y*.07,y*.38);
   const shore=1-sat(-d/13),wave=noise(x*1.2,y*1.43),white=(.92+.21*wave+.22*s2);
   if(d<=0){
     const r=sat(shore+.14*s2*shore*shore+.04*wave*shore),s=r*r;
     p[k]=o[k]*(1-s*.35);p[k+1]=o[k+1]*(1-s*.23);p[k+2]=o[k+2]*(1-s*.12);
     continue
   }
   const nx=floor(i*.89+s1*13+27),ny=floor(j*.91+s1*11+27);
   const tint=basin(x,y),r=1-sat(d/29),swim=smooth(sat((d-17)/(h.swim-14))),deep=sat((d-31)/54);
   const q=light.px[at(light,nx,ny)+1]-199;
   const shine=gleam.px[at(gleam,nx,ny)+1]-142;
   const u=blue.px[at(blue,i,j)+1]-83, v=teal.px[at(teal,i,j)+1]-121;
   const bed=(.23+.43*r)*(1-.62*swim),trans=.067+.933*sat(d/3);
   const luma=(q*.68+shine*.43)*(.78+r*.52)*(1-swim)+(.87*u+v*.31)*swim+(s1*9+s2*4);
   // 深水压暗底色。龙骨残段只留明暗轮廓，涨满仍能辨认同一处船骸。
   const hull=smooth(sat(1.44-((x-ribX-65)/78)**2-((y-ribY-2)/21)**2))*swim;
   const blueHole=trench(x,y)*swim,ruin=blueHole*blueHole;
   const inlet=zone(x,y,707,208,112,80),cabin=zone(x,y,967,602,72,36);
   const detail=hull*(o[k+1]-135)*.49+ruin*(o[k+1]-125)*.37
     +swim*(o[k+1]-151)*(.41*inlet+.34*cabin);
   const R=detail*.61+(o[k]-200)*bed+(17+71*r+12*tint)*(1-.7*swim)-3*deep+luma*.87+blueHole*12;
   const G=detail+(o[k+1]-173)*bed+144+43*r+11*tint-42*swim-41*deep+luma-13*blueHole;
   const A=detail*.92+(o[k+2]-143)*bed+150+15*r+12*tint-18*swim-40*deep+luma*.91+24*blueHole;
   const foam=white*sat(d/.34)*(1-sat(abs(d-.39)/.79))*83+white*(1-sat(abs(d-1.45-.54*s2)/.22))*28;
   p[k]=lerp(o[k]*.65,R,trans)+foam;
   p[k+1]=lerp(o[k+1]*.77,G,trans)+foam*.84;
   p[k+2]=lerp(o[k+2]*.88,A,trans)+foam*.75;
 }
 ctx.putImageData(img,0,0)
}
// 镜头会为摇杆和技能栏留位置，靠岸时能看见海图外。沿同一海床继续采样一圈，
// 这部分没有玩法、潮差或导航。远离沙脊后逐渐过渡到深海。
function margin(){
 const dest=file('dist/land-rim'),part=createCanvas(B,B),ctx=part.getContext('2d');
 fs.mkdirSync(dest,{recursive:true});seed=2193301;
 const stride=B/(2*S)+1,beds=new Float32Array(stride*stride);
 let bytes=0;
 for(let j=-1;j<=ROWS;j++)for(let i=-1;i<=COLS;i++){
   if(i>=0&&i<COLS&&j>=0&&j<ROWS)continue;
   for(let b=0;b<stride;b++)for(let a=0;a<stride;a++){
     const x=i*T+a*2,y=j*T+b*2,off=max(-x,x-W,-y,y-H,0);
     const [z,r]=h.field(x,y);
     if(r>0)throw Error('外海接触潮坪，请同步扩展涨潮图');
     beds[b*stride+a]=z-110*smooth(sat(off/94))
   }
   bed(ctx,i*B,j*B);
   tide(ctx.getImageData(0,0,B,B),false,ctx,i*B,j*B,beds);
   const out=part.toBuffer('image/webp',90);bytes+=out.length;
   fs.writeFileSync(path.join(dest,((j+1)*(COLS+2)+i+1)+'.webp'),out)
 }
 console.log('流波海墟 · 岸外延展',2*COLS+2*ROWS+4,'片',bytes,'bytes')
}
function save(high){
 const dest=file(high?'dist/land-high':'dist/land');
 fs.mkdirSync(dest,{recursive:true});
 const flat=createCanvas(W,H),pc=flat.getContext('2d');
 pc.imageSmoothingQuality='high';pc.drawImage(buf,0,0,W,H);
 fs.writeFileSync(path.join(dest,'flat.webp'),flat.toBuffer('image/webp',94));
 const part=createCanvas(B,B),ctx=part.getContext('2d');
 let bytes=0;
 for(let i=0;i<COLS*ROWS;i++){
   ctx.drawImage(buf,i%COLS*B,floor(i/COLS)*B,B,B,0,0,B,B);
   const out=part.toBuffer('image/webp',93);bytes+=out.length;
   fs.writeFileSync(path.join(dest,i+'.webp'),out)
 }
 console.log('流波海墟',high?'满潮':'退潮',NX,NY,bytes,'bytes')
}
async function bake(){
 await sources();
 if(process.argv.includes('--rim'))return margin();
 bed();seed=1708;detail();
 const base=c.getImageData(0,0,NX,NY);
 for(const high of [false,true]){tide(base,high);save(high)}
 margin()
}
bake().catch(e=>{console.error(e);process.exitCode=1})
