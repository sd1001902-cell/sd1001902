// 每 160 单位一片，低潮与满潮用同一海床。只在可见潮间带做水深过渡，不淡入整块海滩。
const jadeLand=(()=>{
 const highSources=@@HIGH@@;
 const low=xiongTiles(@@TILES@@),high=xiongTiles(highSources),rim=xiongTiles(@@RIM@@);
 function image(data){
   const im=new Image();im.decoding='async';im.src='data:image/'+(data.startsWith('iVBOR')?'png':'webp')+';base64,'+data;return im
 }
 const plan=image('@@MAP@@'),flood=image('@@HIGHMAP@@'),sprites=image('@@WRECK@@');
 const outside=new Path2D();
 outside.rect(-160,-160,LIUBO_W+320,LIUBO_H+320);xiongEdge.forEach(([x,y],i)=>i?outside.lineTo(x,y):outside.moveTo(x,y));outside.closePath();
 // 外缘的雾只随离岸距离增加，不在战斗画面上画出多边形边框。
 const mist=document.createElement('canvas');mist.width=LIUBO_W+320;mist.height=LIUBO_H+320;
 {
   const mc=mist.getContext('2d');
   mc.translate(160,160);
   mc.fillStyle='#123450a6';mc.fill(outside,'evenodd');
   mc.globalCompositeOperation='destination-out';mc.lineJoin='round';
   const edge=new Path2D();xiongEdge.forEach(([x,y],i)=>i?edge.lineTo(x,y):edge.moveTo(x,y));edge.closePath();
   for(let i=1;i<=40;i++){
     mc.lineWidth=i*2.65;mc.strokeStyle='rgba(0,0,0,'+(1/i)+')';mc.stroke(edge)
   }
 }
 const cols=LIUBO_W/160,rows=LIUBO_H/160;
 function each(x0,y0,x1,y1,fn){
   for(let j=Math.max(-1,Math.floor(y0/160));j<=rows&&j*160<y1;j++)
    for(let i=Math.max(-1,Math.floor(x0/160));i<=cols&&i*160<x1;i++){
      const outer=i<0||i>=cols||j<0||j>=rows;
      fn(i,j,outer?(j+1)*(cols+2)+i+1:j*cols+i,outer)
    }
 }
 async function load(){
   const tasks=[plan,flood,sprites].map(im=>im.decode());
   tasks.push(low.load(),high.load(),rim.load());
   const [,,, ,x,y]=jadeSites[0];
   each(x-210,y-115,x+210,y+115,(i,j,n,out)=>{
     if(out)tasks.push(rim.prime(n));else tasks.push(low.prime(n),high.prime(n))
   });
   await Promise.all(tasks)
 }
 // 以海床插值得到逐点水色。仅把可见潮带的浅水补亮，避免涨潮时水线内侧突然出现深海。
 const stride=LIUBO_W/2+1;
 const wash=document.createElement('canvas'),wc=wash.getContext('2d');
 wash.width=LIUBO_W;wash.height=LIUBO_H;
 const data=wc.createImageData(LIUBO_W,LIUBO_H),pixel=data.data;
 let prev=null;
 function tint(c,k,x0,y0,x1,y1){
   const a=Math.max(0,Math.floor(x0-1)),b=Math.max(0,Math.floor(y0-1)),w=Math.min(LIUBO_W,Math.ceil(x1+1))-a,h=Math.min(LIUBO_H,Math.ceil(y1+1))-b;
   if(w<1||h<1)return;
   if(!prev||prev.k!==k||prev.a>a||prev.b>b||prev.right<a+w||prev.bottom<b+h){
     for(let y=b;y<b+h;y++){
       const j=(y>>1)*stride,t=(y&1)*.5+.25;
       for(let x=a,p=(y*LIUBO_W+a)*4;x<a+w;x++,p+=4){
         const i=j+(x>>1),s=(x&1)*.5+.25;
         const r=(liuboRanges[i]*(1-s)+liuboRanges[i+1]*s)*(1-t)+(liuboRanges[i+stride]*(1-s)+liuboRanges[i+stride+1]*s)*t;
         if(r<.1){pixel[p+3]=0;continue}
         const z=(liuboBeds[i]*(1-s)+liuboBeds[i+1]*s)*(1-t)+(liuboBeds[i+stride]*(1-s)+liuboBeds[i+stride+1]*s)*t;
         const d=k*r-z;
         if(d>34||d< -1){pixel[p+3]=0;continue}
         const rim=Math.max(0,1-Math.abs(.7-d)*.7);
         pixel[p]=48+rim*161;pixel[p+1]=193+rim*48;pixel[p+2]=179+rim*54;
         pixel[p+3]=(110+rim*92)*Math.min(1,r*k*.38,r*(1-k)*.18,Math.max(0,(34-d)*.058))
       }
     }
     wc.putImageData(data,0,0,a,b,w,h);prev={a,b,right:a+w,bottom:b+h,k}
   }
   c.drawImage(wash,a,b,w,h,a,b,w,h)
 }
 function draw(c,g,ox,oy,z,t,atlas=false){
   const f=XSCALE*z,x0=-ox/f,y0=-oy/f,x1=x0+LW/f,y1=y0+LH/f,k=liuboTide(g.t);
   const d=c.getTransform().a*f||1;
   function tiles(level){
     if(atlas){c.drawImage(level?flood:plan,0,0,LIUBO_W,LIUBO_H);return}
     each(x0,y0,x1,y1,(i,j,n,out)=>{
       // 满潮只存有变化的图块。共用海床已由低潮层画好，不能再用缩略图覆盖。
       if(level&&(out||!highSources[n]))return;
       const im=(out?rim:level?high:low).tiles[n];
       if(!im)return;
       const round=(n,off)=>(Math.round((off+n*f)*d/f)*f/d-off)/f;
       const x=round(i*160,ox),y=round(j*160,oy);
       const w=round((i+1)*160,ox)-x,h=round((j+1)*160,oy)-y;
       c.drawImage(im,x,y,w,h)
     })
   }
   if(!atlas)each(x0-70,y0-50,x1+70,y1+50,(i,j,n,out)=>{
     if(out)rim.near(n);else{low.near(n);high.near(n)}
   });
   c.save();c.translate(ox,oy);c.scale(f,f);
   tiles(0);
   if(k>.0001){
     c.save();liuboWetClip(c,x0,y0,x1,y1,g.t);
     c.globalAlpha=Math.min(1,.47+.54*k);
     tiles(1);c.globalAlpha=1;
     if(!atlas&&k<.9999)tint(c,k,x0,y0,x1,y1);
     c.restore()
   }
   if(!atlas)liuboWaves(c,g,t,x0,y0,x1,y1);
   liuboDecor(c,g,sprites,x0,y0,x1,y1,atlas);
   if(atlas){c.fillStyle='#08233899';c.fill(outside,'evenodd')}
   else c.drawImage(mist,-160,-160);
   c.restore();
 }
 // 战术地图低频重绘。两张原图同裁片，低滩和硬障碍与脚点同步。
 const map=document.createElement('canvas');map.width=LIUBO_W;map.height=LIUBO_H;
 const mc=map.getContext('2d');let last=-1;
 function atlas(c,g,ox,oy,w,h){
   if(last<0||Math.abs(g.t-last)>.20){
     last=g.t;mc.clearRect(0,0,LIUBO_W,LIUBO_H);
     const sc=Math.min(1,LW/LIUBO_W,LH/LIUBO_H);
     mc.save();mc.scale(1/sc,1/sc);draw(mc,g,0,0,sc/XSCALE,g.t,true);mc.restore()
   }
   c.drawImage(map,ox,oy,w,h)
 }
 return {plan,draw,load,atlas}
})();
