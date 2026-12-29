'use strict';
// 连续画好 5760 × 3840 的实景，再沿 960 像素的边分块。图集和角色水线读同一条河岸。
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const file=p=>path.resolve(__dirname,p),dest=file('dist/land');
const read=p=>fs.readFileSync(file(p),'utf8');
const h=vm.runInNewContext(read('habitat.js')+'\n'+read('relief.js')+
 '\n;({wet:xiongWater,inside:jadeInside,edge:xiongEdge,boxes:jadeBoxes,props:jadeProps,walls:jadeWalls,decor:jadeDecor,draw:jadeDrawPiece})');
let seed=7242;
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const {sin,cos,PI,min,max,round,floor,hypot}=Math,TAU=PI*2;
const W=960,H=640,S=6,B=960,buf=createCanvas(W*S,H*S),c=buf.getContext('2d');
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
function foundation(){
 c.save();c.scale(S,S);
 for(let i=0;i<4;i++)for(let j=0;j<4;j++){
   c.save();c.translate(i*240+(i%2?240:0),j*160+(j%2?160:0));
   c.scale(i%2?-1:1,j%2?-1:1);c.drawImage(ground,0,0,240,160);c.restore()
 }
 c.fillStyle='#14314837';c.fillRect(0,0,W,H);
 // 西廊沉蓝，东岸漆玉，南阶有枫色反光。
 glow(210,215,205,'#1227419c');glow(650,282,270,'#0862594a');glow(480,515,260,'#99312257');
 for(let i=0;i<480;i++)glow(rand()*W,rand()*H,rand()*48+8,pick(['#0d202f21','#b6c6a415','#a0bb8812','#19212f15']),.7);
 band(264,111,238);band(103,349,185);band(205,186,155,PI/2,.74);
 band(456,111,260,PI/2,.74);band(470,180,152);band(290,432,310);
 band(483,427,131,PI/2);band(307,571,261);band(541,93,92);
 stamp(545,285,144,.53);stamp(322,325,103,.47);stamp(209,350,36,.7);
 stamp(479,433,37,.81);stamp(535,181,28,.83);stamp(597,433,25,.84);stamp(290,432,22,.83);stamp(456,371,22,.83);stamp(456,111,21,.84);stamp(483,559,20,.74);stamp(622,180,21,.8);stamp(205,186,22,.83);stamp(288,349,19,.82);
 // 殿前的石阶与照壁。
 for(let i=0;i<6;i++){
   const x=317-i*2,y=84+i*4,w=130+4*i;
   c.fillStyle='#203441';c.fillRect(x,y,w,4);
   c.fillStyle=i%2?'#5d7477':'#677979';c.fillRect(x,y,w,3.3);
   c.fillStyle='#a8b1a2';c.fillRect(x,y,w,.52);
   for(let k=0;k<6;k++)c.fillRect(x+floor(rand()*w),y,.45,3.2)
 }
 for(const [x,y,w,z] of h.walls){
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
 const tile=c.getImageData(0,0,W*S,H*S),px=tile.data;
 const bank=new Float32Array((W+1)*(H+1)),u=W+1;
 for(let y=0;y<=H;y++)for(let x=0;x<=W;x++)bank[y*u+x]=h.wet(x,y);
 for(let j=0;j<H*S;j++)for(let i=0;i<W*S;i++){
   if(i>180*S&&i<590*S)continue;
   const x=floor(i/S),y=floor(j/S),a=i/S-x,b=j/S-y,l=y*u+x;
   const dep=-((bank[l]*(1-a)+bank[l+1]*a)*(1-b)+(bank[l+u]*(1-a)+bank[l+u+1]*a)*b);
   if(dep<-9)continue;
   const k=(j*W*S+i)*4;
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
 c.putImageData(tile,0,0)
}
function micro(){
 c.save();c.scale(S,S);
 for(let i=0;i<270;i++){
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
 // 岸边细碎的石屑、苔斑与水沫只贴近实际岸线。角色落水点仍由同一河床定义。
 for(let i=0;i<56000;i++){
   const X=575+rand()*310,Y=102+rand()*381,d=h.wet(X,Y);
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
 // 让进出水的坡口保留大块净空，荷叶与芦花留在河床边缘。
 for(let j=0;j<180;j++){
   const x=600+rand()*260,y=105+rand()*387,d=-h.wet(x,y);
   if(d<5||d>49)continue;
   if(j%7===0&&d>14)piece(9,x,y,rand()*11+14,rand()<.5,.87);
   else{
     const w=2+rand()*8;line([[x-w,y],[x,y-.7],[x+w,y]],'#b8e6cd80',.44)
   }
 }
 for(let i=0;i<60;i++){
   const y=277+i*2.1,x=93+Math.sqrt(max(0,61*61-(y-340)**2))/.85;
   if(rand()>.46)piece(pick([16,8]),x+1,y+3,rand()*13+6)
 }
 for(const [a,b,r] of [[788,230,32],[817,387,39]]){
   for(let i=0;i<27;i++){
     const x=a+cos(i*TAU/27)*r,y=b+sin(i*TAU/27)*r*.8;
     if(h.wet(x,y)<4)piece(pick([16,16,8,21]),x,y+4,9+rand()*15)
   }
 }
 for(let y=111;y<521;y+=4){
   for(const side of [0,1]){
     const X=side?860:599;let x=X;
     while(x>550&&x<892&&h.wet(x,y)>0)x+=side?-1:1;
     if(x<=550||x>=892||rand()>.59)continue;
     x+=side?6:-6;
     if(h.wet(x,y)<1)continue;
     if(rand()>.45)piece(16,x,y+2,6+rand()*14,rand()<.5);
     if(rand()>.69)piece(8,x,y+3,rand()*15+11,rand()<.5)
   }
 }
 for(const [x,y,a,b,t] of h.props){
   glow(x,y,a*2.3,'#051628a7',.53);
   piece(7,x+2,y+11,a*2.6);
   for(let n=0;n<3;n++)piece(pick([16,19,20,21]),x+(rand()-.5)*a*2.1,y+6,rand()*15+8,rand()<.5)
 }
 for(const [x,y,w,b] of h.walls){
   const n=round((w+b)/15);
   for(let i=0;i<n;i++){
     const X=w>b?x+rand()*w:x+(i%2?w+2:-2),Y=w>b?y+b+3:y+rand()*b;
     piece(pick([21,20,19,16,16]),X,Y,rand()*9+6,rand()<.5)
   }
 }
 for(const [x,y,w] of [[270,470,107],[457,551,95],[322,318,79],[161,194,82],[666,566,109],[520,209,82],[810,390,126]]){
   for(let i=0;i<172;i++){
     const k=rand()**1.5*w,a=rand()*TAU,X=x+cos(a)*k,Y=y+sin(a)*k*.72;
     if(h.wet(X,Y)<0)continue;
     c.save();c.translate(X,Y);c.scale(1,.68);c.rotate(rand()*TAU);
     const r=rand()**2*1.85+.52;c.scale(r,r);
     c.beginPath();c.moveTo(0,-1.4);c.lineTo(.46,-.33);c.lineTo(1.1,-.6);c.lineTo(.6,.52);c.lineTo(0,1);c.lineTo(-1.2,.18);c.lineTo(-.39,-.32);c.closePath();
     c.fillStyle=pick(['#ae4c28bd','#e08035d8','#df9637b6','#aa3e2ace','#edb748da']);c.fill();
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
 for(let i=0;i<1300;i++){
   const x=rand()*(W+100)-50,y=rand()*(H+140)-40,t=pick([4,4,4,15,15,6,6,6,5,7,11]);
   if(!h.inside(x,y))assets.push([t,x,y,rand()*87+50])
 }
 for(const [t,x,y,w] of assets.sort((a,b)=>a[2]-b[2]))piece(t===4?15:t,x,y,w,x<440);
 c.fillStyle='#0e243c60';c.fillRect(0,0,W,H);
 c.restore();
 require('../palace/fringe.cjs').shore(c,h,piece);
 for(let i=0;i<h.edge.length;i++){
   const [x,y]=h.edge[i],[X,Y]=h.edge[(i+1)%h.edge.length],n=Math.ceil(hypot(X-x,Y-y)/10);
   for(let j=0;j<n;j++){
     const a=x+j*(X-x)/n,b=y+j*(Y-y)/n;
     if(a>270&&a<492&&b<105)continue;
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
   if(p.t===4)glow(p.x,p.y-3,23,'#43f8ca8c',.7);
   if(p.t===0)glow(p.x,p.y-3,p.w*.5,'#ffab4a68',.55)
 }
 c.restore()
}
async function bake(){
 const load=p=>loadImage(file(p));
 let pool,bay;
 [ground,ruins,garden,grove,pool,bay]=await Promise.all(['art/floor.webp','art/ruins.webp','art/garden.webp','../../art/land/grove.webp','../../art/pool.webp','../../art/bay.webp'].map(load));
 deep=texture(pool,413,275,652,317);teal=texture(bay,475,323,689,335);
 fs.mkdirSync(dest,{recursive:true});foundation();water();micro();fringe();
 await require('../palace/fringe.cjs')(c,dest);
 let bytes=0;
 for(let i=0;i<24;i++){
   const part=createCanvas(B,B);
   part.getContext('2d').drawImage(buf,i%6*B,floor(i/6)*B,B,B,0,0,B,B);
   const out=part.toBuffer('image/webp',91);bytes+=out.length;
   fs.writeFileSync(path.join(dest,i+'.webp'),out)
 }
 const plan=createCanvas(W*2,H*2),pc=plan.getContext('2d');
 pc.scale(2,2);pc.drawImage(buf,0,0,W,H);
 for(const p of h.decor)h.draw(pc,[ruins,garden],p);
 fs.writeFileSync(path.join(dest,'flat.webp'),plan.toBuffer('image/webp',91));
 console.log('漆玉石庭',buf.width,buf.height,bytes,'bytes')
}
bake().catch(e=>{console.error(e);process.exitCode=1})
