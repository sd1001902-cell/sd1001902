// 驻地用实际墙基和机制坐标定位。巫像是可重叠站位的药光源，石础可以通行。
const palaceRelics=(()=>{
 const img=new Image();img.src='data:image/webp;base64,@@RELICS@@';
 let art;
 const pieces=[...jadeDecor,...palaceMonuments];
 const cover=jadeCover((c,p)=>{
   if(p.type===undefined){
     c.save();c.translate(-p.x,-p.y);jadeDrawPiece(c,art,p);c.restore()
   }else{
     c.globalAlpha=p.alpha??1;
     c.drawImage(img,...palaceCells[p.type],-p.w/2,-p.h,p.w,p.h)
   }
 });
 function collect(images,seen){
   art=images;cover.begin();
   for(const p of pieces)if(seen(p.x,p.y-p.h/2,p.w/2+3,p.h/2+3))cover.add(p)
 }
 function stamp(c,type,x,y,w,h,alpha){
   if(x+w/2<0||x-w/2>LW||y<0||y-h>LH)return;
   c.globalAlpha=alpha;c.drawImage(img,...palaceCells[type],x-w/2,y-h,w,h)
 }
 function draw(c,g){
   const z=VIEW.z;
   c.save();
   const project=(x,y)=>W2S(XL-SX+x*XSCALE,(XT-SY+y*XSCALE)/KY);
   const [bx,by]=project(...palaceSites.bird);
   stamp(c,5,bx,by+132*z,375*z,264*z,g.pull?.42:.69);
   for(const p of palaceMarks(12)){
     const [x,y]=W2S(...p);
     stamp(c,4,x,y+39*z,112*z,78*z,g.pull?.50:.77)
   }
   for(const [i,p] of palaceMarks(15).entries()){
     const [x,y]=W2S(...p);
     if(x<-80*z||x>LW+80*z||y<-42*z||y>LH+120*z)continue;
     const on=g.m4?.beam?.i===i;
     c.globalAlpha=.45;c.fillStyle='#102020';c.beginPath();c.ellipse(x,y,34*z,11*z,0,0,TAU);c.fill();
     const [a,b]=xiongUV(p[0]+SX,p[1]*KY+SY);
     cover.add({x:a,y:b+8/XSCALE,w:60/XSCALE,h:104/XSCALE,type:3,alpha:on?1:.83});
     if(on){
       const r=(34+Math.sin(6*NOW)*5)*z;
       c.globalAlpha=.92;
       const light=c.createRadialGradient(x,y-58*z,0,x,y-58*z,r);
       light.addColorStop(0,'#fffcc0');light.addColorStop(.31,'#a9fb98bb');light.addColorStop(1,'#53ffee00');
       c.fillStyle=light;c.fillRect(x-r,y-58*z-r,r*2,r*2)
     }
   }
   c.restore()
 }
 return {draw,collect,cover,load:()=>img.decode()}
})();
const jadeOcclusion=palaceRelics.cover;
