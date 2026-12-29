// 近景保留石庭原始密度，每格 160 × 160 逻辑单位。相邻格同舍入，行走时预解码。
const jadeLand=(()=>{
 const ground=xiongTiles(@@TILES@@),columns=12,rows=8,grid=XW/columns;
 function image(src){
   const im=new Image();im.decoding='async';im.src='data:image/webp;base64,'+src;return im
 }
 const plan=image('@@MAP@@'),images=[image('@@RUINS@@'),image('@@GARDEN@@')];
 const fringe=image('@@FRINGE@@');
 function each(x,y,w,h,fn){
   const i=Math.max(0,Math.floor(x/grid)),j=Math.max(0,Math.floor(y/grid));
   for(let b=j;b<rows&&b*grid<y+h;b++)for(let a=i;a<columns&&a*grid<x+w;a++)fn(a,b)
 }
 async function load(){
   const tasks=[plan,fringe,...images].map(im=>im.decode());
   tasks.push(ground.load());
   const [x,y]=xiongXY(jadeSites[0][4],jadeSites[0][5]);
   each(x-XL-1030,y-XT-620,2060,1240,(i,j)=>tasks.push(ground.prime(j*columns+i)));
   await Promise.all(tasks)
 }
 // 水光只在负水深生成，不在每帧遍历整张地图求河床。
 const sparks=[];
 for(let i=0;i<3200;i++){
   const x=1920*((i*.618033989)%1),y=1280*((i*.414213562)%1);
   if(xiongWater(x,y)<-12&&jadeInside(x,y))sparks.push([x,y,i*.147])
 }
 function draw(c,g,ox,oy,z,t){
   const d=c.getTransform().a||1,s=n=>Math.round(n*d)/d;
   const x=-ox/z,y=-oy/z,w=LW/z,h=LH/z;
   xiongFringe(c,fringe,ox,oy,z);
   each(x-355,y-355,w+710,h+710,(i,j)=>ground.near(j*columns+i));
   each(x,y,w,h,(i,j)=>{
     const a=s(ox+i*grid*z),b=s(oy+j*grid*z);
     const r=s(ox+(i+1)*grid*z),bottom=s(oy+(j+1)*grid*z);
     c.drawImage(ground.tiles[j*columns+i],a,b,r-a,bottom-b)
   });
   const f=XSCALE*z;
   c.save();c.translate(ox,oy);c.scale(f,f);
   const seen=(x,y,rx,ry=rx)=>x*f+ox>=-rx*f&&x*f+ox<=LW+rx*f&&y*f+oy>=-ry*f&&y*f+oy<=LH+ry*f;
   c.save();c.lineCap='round';
   for(const [x,y,phase] of sparks){
     if(!seen(x,y,8))continue;
     const k=(t*.49+phase)%1;
     c.globalAlpha=.43*Math.sin(k*PI);c.strokeStyle='#b8f9fa';c.lineWidth=.44;
     c.beginPath();c.moveTo(x-5*k,y);c.lineTo(x+k*4,y-.27);c.stroke()
   }
   c.restore();
   // 地面保留水光、灯晕和飘叶。树冠、立柱、断墙和地标稍后按脚点插入战斗队列。
   palaceRelics.collect(images,seen);
   for(const p of jadeDecor){
     if(!seen(p.x,p.y-p.h/2,p.w/2+3,p.h/2+3))continue;
     if(p.t===4){
       const ly=p.y-p.h*.6;
       const l=c.createRadialGradient(p.x,ly,0,p.x,ly,15);
       l.addColorStop(0,p.warm?'#ffbf4abd':'#61fff9bd');l.addColorStop(1,p.warm?'#ec761b00':'#04dbc200');
       c.globalAlpha=.65+.15*Math.sin(t*2.4+p.x);c.fillStyle=l;c.fillRect(p.x-15,ly-15,30,30)
     }
     if(p.t===5){
       for(let i=0;i<8;i++){
         const k=(i*.618+t*.16+p.x)%1;
         const X=p.x+Math.cos(66.7*i)*p.w*.48+k*18+4*Math.sin(8*k+i);
         const Y=p.y-p.h*.78+p.h*k*.95;
         c.globalAlpha=(g.pull?.27:.77)*Math.sin(k*PI);c.fillStyle=i%3?'#e98533':'#a43b1b';
         c.beginPath();c.ellipse(X,Y,1.68,.8,6*k+i,0,TAU);c.fill()
       }
     }
   }
   c.restore()
 }
 return {plan,load,draw}
})();
