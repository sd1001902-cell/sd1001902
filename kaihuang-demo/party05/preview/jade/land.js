// 复用青岚泽分片预取与相邻边同舍入。缩略图只用于导航，不作为战斗地面。
const jadeLand=(()=>{
 const ground=xiongTiles(@@TILES@@),grid=XW/6;
 function image(src){
   const im=new Image();im.decoding='async';im.src='data:image/webp;base64,'+src;return im
 }
 const plan=image('@@MAP@@'),images=[image('@@RUINS@@'),image('@@GARDEN@@')];
 const fringe=image('@@FRINGE@@');
 function each(x,y,w,h,fn){
   const i=Math.max(0,Math.floor(x/grid)),j=Math.max(0,Math.floor(y/grid));
   for(let b=j;b<4&&b*grid<y+h;b++)for(let a=i;a<6&&a*grid<x+w;a++)fn(a,b)
 }
 async function load(){
   const tasks=[plan,fringe,...images].map(im=>im.decode());
   tasks.push(ground.load());
   const [x,y]=xiongXY(jadeSites[0][4],jadeSites[0][5]);
   each(x-XL-1030,y-XT-620,2060,1240,(i,j)=>tasks.push(ground.prime(j*6+i)));
   await Promise.all(tasks)
 }
 function draw(c,g,ox,oy,z,t){
   const d=c.getTransform().a||1,s=n=>Math.round(n*d)/d;
   const x=-ox/z,y=-oy/z,w=LW/z,h=LH/z;
   xiongFringe(c,fringe,ox,oy,z);
   each(x-380,y-380,w+760,h+760,(i,j)=>ground.near(j*6+i));
   each(x,y,w,h,(i,j)=>{
     const a=s(ox+i*grid*z),b=s(oy+j*grid*z);
     const r=s(ox+(i+1)*grid*z),bottom=s(oy+(j+1)*grid*z);
     c.drawImage(ground.tiles[j*6+i],a,b,r-a,bottom-b)
   });
   const f=XSCALE*z;
   c.save();c.translate(ox,oy);c.scale(f,f);
   const seen=(x,y,rx,ry=rx)=>x*f+ox>=-rx*f&&x*f+ox<=LW+rx*f&&y*f+oy>=-ry*f&&y*f+oy<=LH+ry*f;
   // 水光只落在水面。落叶在树下打旋，战斗时降低存在感。
   if(seen(742,294,190,270)){
     c.save();c.lineCap='round';
     for(let i=0;i<240;i++){
       const x=743+145*Math.sin(i*71.2),y=297+190*Math.cos(i*44.8),k=(t*.49+i*.147)%1;
       if(!seen(x,y,8)||xiongWater(x,y)>-12||!jadeInside(x,y))continue;
       c.globalAlpha=.43*Math.sin(k*PI);c.strokeStyle='#b8f9fa';c.lineWidth=.44;
       c.beginPath();c.moveTo(x-5*k,y);c.lineTo(x+k*4,y-.27);c.stroke()
     }
     c.restore()
   }
   cover.begin();
   for(const p of jadeDecor)if(seen(p.x,p.y-p.h/2,p.w/2+3,p.h/2+3))cover.add(p);
   c.restore()
 }
 const cover=jadeCover((c,p,g)=>{
   c.save();c.translate(-p.x,-p.y);jadeDrawPiece(c,images,p);
   if(p.t===4){
     const ly=p.y-p.h*.6,l=c.createRadialGradient(p.x,ly,0,p.x,ly,15);
     l.addColorStop(0,'#61fff9bd');l.addColorStop(1,'#04dbc200');
     c.globalAlpha=.65+.15*Math.sin(g.t*2.4+p.x);c.fillStyle=l;c.fillRect(p.x-15,ly-15,30,30)
   }
   if(p.t===5){
     for(let i=0;i<8;i++){
       const k=(i*.618+g.t*.16+p.x)%1;
       const X=p.x+Math.cos(66.7*i)*p.w*.48+k*18+4*Math.sin(8*k+i);
       const Y=p.y-p.h*.78+p.h*k*.95;
       c.globalAlpha=(g.pull?.27:.77)*Math.sin(k*PI);c.fillStyle=i%3?'#e98533':'#a43b1b';
       c.beginPath();c.ellipse(X,Y,1.68,.8,6*k+i,0,TAU);c.fill()
     }
   }
   c.restore()
 });
 return {plan,load,draw,cover}
})();
const jadeOcclusion=jadeLand.cover;
