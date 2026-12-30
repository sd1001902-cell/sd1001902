// 蓝渊里的回流围着海床石纹打转。战斗时让出整片水面给潮墙和潮印。
function liuboUndertow(c,g,x0,y0,x1,y1){
 const [x,y]=seaSites.kun;
 if(g.tk?.lite&&(FX.low||khSamplePerf.step>=2))return;
 if(g.pull||x+202<x0||x-202>x1||y+135<y0||y-135>y1)return;
 c.save();
 liuboWetClip(c,x0,y0,x1,y1,g.t,-XIONG_SWIM);
 c.translate(x,y);c.scale(1,.69);
 const t=g.t;
 c.lineCap='round';
 for(let i=0;i<46;i++){
   const k=i*.61803399%1,a=t*(.095+k*.08)+i*2.17,b=77+106*k+7*Math.sin(i+t*.29);
   const u=Math.cos(a)*b,v=Math.sin(a)*b;
   c.beginPath();c.moveTo(u,v);
   c.quadraticCurveTo(u+v*.085,v-u*.085,u+v*.163-u*.019,v-u*.163-v*.016);
   c.strokeStyle='rgba(151,231,247,'+(.085+.063*Math.cos(a*2+t*.93))+')';c.lineWidth=.49+k*.62;c.stroke();
   if(i%3===0){
     const f=(i*.357+t*.17)%1;
     c.beginPath();c.ellipse(u+Math.sin(t+i)*1.3,v-f*24,.48+f*.65,.79+f,0,0,Math.PI*2);
     c.strokeStyle='rgba(181,241,255,'+(.38*Math.sin(f*Math.PI))+')';c.lineWidth=.38;c.stroke()
   }
 }
 c.restore()
}
