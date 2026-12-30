'use strict';
// 流波海墟。先画唯一的一张海床，再按实际水深分别给退潮、满潮上色。以 6 倍输出，不在运行时生成贴图。
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const file=name=>path.resolve(__dirname,name);
const h=vm.runInNewContext(fs.readFileSync(file('habitat.js'),'utf8')+
 '\n;({wet:xiongWater,field:liuboField,beds:liuboBeds,ranges:liuboRanges,edge:xiongEdge,inside:jadeInside,props:jadeProps,walls:jadeWalls,swim:XIONG_SWIM})');
const W=960,H=640,S=6,B=960,NX=W*S,NY=H*S,TAU=2*Math.PI;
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
const basin=(x,y)=>max(0,1-((x-747)/223)**2-((y-339)/123)**2);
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
let grove,sand,grain,ridge,blue,teal,light,gleam;
async function sources(){
 grove=await loadImage(file('../../art/land/grove.webp'));
 const names=['preview/liubo/art/trail-2','preview/liubo/art/land-01','preview/liubo/art/land-04','art/pool','art/bay','art/shoal','art/deep/1'];
 const imgs=await Promise.all(names.map(n=>loadImage(file('../../'+n+'.webp'))));
 // 只取场景中间的贝砂、潮纹、水光。原画四边的围栏和水体不能带进来。
 [sand,grain,ridge,blue,teal,light,gleam]=[[190,119,448,213],[199,188,811,270],[220,168,781,261],
    [350,206,942,228],[240,248,954,396],[344,167,1119,565],[360,350,940,278]].map((q,k)=>tex(imgs[k],...q))
}
function bed(ctx=c,x0=0,y0=0){
 const {width,height}=ctx.canvas,image=ctx.createImageData(width,height),p=image.data;
 for(let j=y0;j<y0+height;j++)for(let i=x0;i<x0+width;i++){
   const x=i/S,y=j/S,m=rock(x,y),r=noise(x*.012,y*.017),t=noise(x*.0068+41,y*.01+3);
   const a=at(sand,i+floor(10*r+20),j+floor(17*t+21)),b=at(grain,floor(i*.75),floor(j*.86)),d=at(ridge,floor(i*.56+4),floor(j*.57+9));
   const l=(sand.px[a+1]-174)*1.32+(grain.px[b+1]-125)*.86+(ridge.px[d+1]-101)*.95+(rand()-.5)*12;
   const k=((j-y0)*width+i-x0)*4,v=l+m*26+r*8+t*4-32*sat((.1-m)*2);
   p[k]=215+v+t*8;p[k+1]=184+v*.94+r*5;p[k+2]=139+v*.81-r*3-t*4;p[k+3]=255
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
 const v=pick([['#443e33','#776451','#9e967b','#d2c2a2'],['#413e3c','#68615a','#9a9283','#c9beae'],['#4a483f','#65665e','#979c8b','#c8c9ae'],['#6b4d41','#ae8160','#cea17a','#f2d7aa']]);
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
 const clusters=[[125,439,.83,1],[235,479,.75,1],[82,493,1.22,1],[122,385,.79,1],[161,396,.78,0],
  [393,315,.66,0],[464,307,.64,0],[572,294,.73,0],[597,312,.64,0],[650,283,.83,0],[523,317,.67,0],
  [219,210,.72,0],[282,193,.66,0],[136,215,.87,0],[122,173,.86,0],[770,345,1.23,0],
  [696,337,1.12,0],[754,381,.89,0],[725,312,.88,0],[812,345,.91,0],[699,389,.99,0],
  [611,494,.88,0],[519,522,.91,0],[457,466,.8,0],[602,544,.84,1]];
 const open=(x,y)=>((x-175)/42)**2+((y-455)/27)**2<1||((x-474)/106)**2+((y-266)/48)**2<1;
 for(let i=0;i<730;i++){
   const x=rand()*W,y=rand()*H,z=h.wet(x,y,0),b=basin(x,y);
   if(open(x,y)||z< -48||rock(x,y)>.03+b*.41)continue;
   if(z>3&&!b&&rand()<.57)continue;
   const dry=z>6&&h.wet(x,y,24)>1;
   const r=(.39+rand()*.57)*(1+.35*b);
   clusters.push([x,y,r,dry])
 }
 for(const [x,y,w,b] of h.props){
   for(let j=0;j<6;j++){
     const a=(j+rand()*.41)*TAU/6;
     clusters.push([x+cos(a)*w*1.08,y+sin(a)*b,rand()*.58+.6,h.wet(x,y,24)>9])
   }
 }
 for(const [x,y,r,dry] of clusters.sort((a,b)=>a[1]-b[1]))colony(x,y,r,pick(corals),dry);
 // 散落的海草沿沉积带生长，开阔的深槽只显示海床斑驳。
 for(let i=0;i<1300;i++){
   const x=rand()*W,y=rand()*H,d=h.wet(x,y,0);
   if(d< -38||d>12||open(x,y)||rock(x,y)>.06)continue;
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
  [164,418,11,1],[137,485,9,1],[120,415,15,0],[142,410,15,1],[218,464,7,1]];
 for(let j=0;j<700;j++){
   const x=rand()*W,y=rand()*H;
   if(h.wet(x,y,24)<12||hypot(x-175,y-455)<62||rock(x,y)>.08)continue;
   shrubs.push([x,y,rand()*11+9,pick([0,1,1,1,2])]);
   if(rand()<.4)shrubs.push([x+rand()*12,y+3,rand()*8+6,1])
 }
 for(const [x,y,w,t] of shrubs.sort((a,b)=>a[1]-b[1])){
   if(h.wet(x,y,24)<2)continue;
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
}
function detail(){
 c.save();c.scale(S,S);c.lineCap='round';c.lineJoin='round';
 for(const [x,y,w,b] of h.walls)glow(x+w/2,y+b*.7,w*.79,'#62432fba',.28);
 for(const [x,y,w,b] of h.props)glow(x,y,w*2.1,'#3b2d23c8',b/w);
 for(let j=0;j<1600;j++){
   const x=rand()*W,y=rand()*H,d=-h.wet(x,y,0);
   if(d>43||d>12&&rand()<.42)continue;
   const coral=basin(x,y);
   const size=rand()*2+.65,rate=rand(),n=4+rand()*17;
   for(let i=0;i<n;i++){
     const X=x+(rand()-.5)*19,Y=y+(rand()-.5)*8,v=size*rand()**2+.29;
     if(v>1.11&&rate<.31)shell(X,Y,v,pick([0,0,2,2,1]));
     else if(v>1.11)stone(X,Y,v*.71);
     else oval(X,Y,v*.71,v*.41,pick(['#fff6d495','#6b4f399a','#35251b83','#d6a78894']))
   }
 }
 for(let i=0;i<47000;i++){
   const x=rand()*W,y=rand()*H,d=h.wet(x,y,0);
   if(d< -19||d>18&&rand()<.4)continue;
   const r=.18+rand()**2*.73;
   oval(x,y,r,r*.48,pick(['#8a543670','#5d3a256b','#fae3beab','#fff5cf86']),rand()*.78-.46)
 }
 ship();
 reef();shoreGrass();c.restore()
}
function sample(T,l,a,b,stride=481){
 return lerp(lerp(T[l],T[l+1],a),lerp(T[l+stride],T[l+stride+1],a),b)
}
function tide(base,high,ctx=c,x0=0,y0=0,beds=h.beds){
 const {width,height}=base,stride=width/(2*S)+1;
 const img=ctx.createImageData(width,height),p=img.data,o=base.data;
 p.set(o);
 for(let j=y0;j<y0+height;j++)for(let i=x0;i<x0+width;i++){
   const x=i/S,y=j/S,gx=(i-x0)/(2*S),gy=(j-y0)/(2*S),m=floor(gx),n=floor(gy),a=gx-m,b=gy-n,l=m+n*stride;
   const d=(high?sample(h.ranges,l,a,b):0)-sample(beds,l,a,b,stride);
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
   const hull=smooth(sat(1.44-((x-612)/78)**2-((y-292)/21)**2))*swim;
   const detail=hull*(o[k+1]-135)*.49;
   const R=detail*.61+(o[k]-200)*bed+(17+71*r+12*tint)*(1-.7*swim)-3*deep+luma*.87;
   const G=detail+(o[k+1]-173)*bed+144+43*r+11*tint-42*swim-41*deep+luma;
   const A=detail*.92+(o[k+2]-143)*bed+150+15*r+12*tint-18*swim-40*deep+luma*.91;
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
 for(let j=-1;j<=4;j++)for(let i=-1;i<=6;i++){
   if(i>=0&&i<6&&j>=0&&j<4)continue;
   for(let b=0;b<stride;b++)for(let a=0;a<stride;a++){
     const x=i*160+a*2,y=j*160+b*2,off=max(-x,x-W,-y,y-H,0);
     const [z,r]=h.field(x,y);
     if(r>0)throw Error('外海接触潮坪，请同步扩展涨潮图');
     beds[b*stride+a]=z-110*smooth(sat(off/94))
   }
   bed(ctx,i*B,j*B);
   tide(ctx.getImageData(0,0,B,B),false,ctx,i*B,j*B,beds);
   const out=part.toBuffer('image/webp',90);bytes+=out.length;
   fs.writeFileSync(path.join(dest,((j+1)*8+i+1)+'.webp'),out)
 }
 console.log('流波海墟 · 岸外延展 24 片',bytes,'bytes')
}
function save(high){
 const dest=file(high?'dist/land-high':'dist/land');
 fs.mkdirSync(dest,{recursive:true});
 const flat=createCanvas(W,H),pc=flat.getContext('2d');
 pc.imageSmoothingQuality='high';pc.drawImage(buf,0,0,W,H);
 fs.writeFileSync(path.join(dest,'flat.webp'),flat.toBuffer('image/webp',94));
 const part=createCanvas(B,B),ctx=part.getContext('2d');
 let bytes=0;
 for(let i=0;i<24;i++){
   ctx.drawImage(buf,i%6*B,floor(i/6)*B,B,B,0,0,B,B);
   const out=part.toBuffer('image/webp',93);bytes+=out.length;
   fs.writeFileSync(path.join(dest,i+'.webp'),out)
 }
 console.log('流波海墟',high?'满潮':'退潮',NX,NY,bytes,'bytes')
}
async function bake(){
 await sources();
 if(process.argv.includes('--rim'))return margin();
 bed();detail();
 const base=c.getImageData(0,0,NX,NY);
 for(const high of [false,true]){tide(base,high);save(high)}
 margin()
}
bake().catch(e=>{console.error(e);process.exitCode=1})
