// 底板和两侧远景共用蒙版。路面伸到平台接缝处，两边的山水更早淡出。
function twBakeRoad(img,i){
 const w=1140,h=734,t=mkCv(w,h),c=t.getContext('2d');
 c.drawImage(img,0,0,w,h);
 c.globalCompositeOperation='destination-out';
 const band=(lo,hi,from,to)=>{
   const a=c.createLinearGradient(0,0,0,h);
   for(const [p,col] of [[0,'#000'],[from,'#000'],[to,'#0000'],[1-to,'#0000'],[1-from,'#000'],[1,'#000']])a.addColorStop(p,col);
   c.fillStyle=a;c.fillRect(lo,0,hi-lo,h)
 };
 const r=[.174,.17,.173][i-14];
 for(let x=0;x<w;x+=2){
  const edge=clamp((Math.abs(x-w/2)/w-r)/.09,0,1);
  band(x,x+2,.001+.105*edge,.117+.237*edge)
 }
 let a=c.createLinearGradient(0,0,w,0);
 for(const [p,col] of [[0,'#000'],[.085,'#0000'],[.915,'#0000'],[1,'#000']])a.addColorStop(p,col);
 c.fillStyle=a;c.fillRect(0,0,w,h);twTiles[i]=t
}
function twDress(c,g,L,T,R,B){
 for(const r of twRoads){
   let w=r.width/[.21,.219,.235][r.kind],x=r.x-w/2;
   if(r.top>B||r.bot<T||x>R||x+w<L)continue;
   if(r.bot===-2090&&g.tw.front<4||r.bot===-5820&&g.tw.front<8||r.bot===-7990&&g.tw.front<10)continue;
   c.drawImage(twTiles[14+r.kind],x,r.top,w,r.bot-r.top)
 }
 if(!FX.low){
 const sky=T<-6250,leaf=T>270&&twA===3,cave=T<-2090&&T>-5900;
 if(leaf||sky||cave){
   c.save();
   for(let i=0;i<36;i++){
     const a=NOW*(leaf?.45:.22)+i*1.9;
     const x=SX-748+i*263%1493+Math.cos(a)*(leaf?54:14);
     const y=T-46+((i*139+(leaf?27:-13)*NOW-T)%772+772)%772;
     if(x<L||x>R||y>B)continue;
     c.globalAlpha=(.34+.27*Math.sin(a*3))*(g.pull?.34:1);
     c.fillStyle=leaf?'#ffd479':sky?'#fff3c6':'#72ffed';c.beginPath();c.ellipse(x,y,leaf?5:1.9,leaf?2:1.2,a,0,TAU);c.fill()
   }c.restore()
 }
 }
}
