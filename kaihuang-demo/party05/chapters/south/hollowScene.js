// 井口、埠头和渡船的环境反馈。图层在战斗角色与预警之下。
const HollowScene=(()=>{
 function lamp(c,x,y,r,color){
   const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'#ffdb7900');
   c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
 }
 let harbor;
 function well(c,d){
   if(!Hollow.unlocked(d.state)||d.nativeArt.battle)return;
   const {x,y}=Hollow.rim(),t=d.t;
   if(Math.abs(d.p.x-x)>380||Math.abs(d.p.y-y)>230)return;
   if(dDist(d.p,{x,y})>26)DArt.bubble(c,'沿井壁下去',x,y-55+Math.sin(t*2),8,'#ebdbb1')
 }
 function boat(c,d){
   // 船的同一段航线也可从桥面观察。
   const v=d.voyage,t=d.t;
   if(v){HollowLand.boat(c,v.x,v.y,v.end==='port');return}
   const t0=t/23%2,left=t0>1;
   const q=Hollow.boatAt(left?2-t0:t0);
   HollowLand.boat(c,q.x,q.y+Math.sin(2.4*t)*1.5,left);
   if(d.state.hollow.boat){
     const lag=(t-(d.launchAt??-13))/18%2;
     const a=Hollow.boatAt(Math.abs(1-lag));
     c.save();c.translate(a.x,a.y+2);c.scale(.58,.58);HollowLand.boat(c,0,0,lag<1);c.restore()
   }
 }
 function details(c,d,follow){
   const h=d.state.hollow,p=d.p,P=DT.maps.hollow.points,t=d.t;
   if(d.voyage||d.nativeArt.battle)return;
   const around=a=>Math.abs(p.x-a.x)<310&&Math.abs(p.y-a.y)<175;
   if(follow&&dDist(p,follow)>5){
     const f=d.story.companion();
     if(f)PineRender.resident(d,{...follow,...f},true,false)
   }
   const mark=(a,name)=>{
     if(!around(a))return;
     if(dDist(p,a)<=19)return;
     const y=a.y-7+1.7*Math.sin(t*2);
     lamp(c,a.x,y,12,'#ffe6a7ac');
     DArt.bubble(c,'◆',a.x,y,8,'#ffe49d');
     if(dDist(p,a)>23)DArt.bubble(c,name,a.x,y-10,7.6,'#ffedbc')
   };
   mark(P.well,'井梯 · 返回荒原');
   if(!h.bridge){mark(P.bones,'骨桥绞盘');mark(Hollow.winch,'骨桥绞盘')}
   if(around(P.well)){
     const ripple=Math.max(d.hollowEcho-t,0);
     if(ripple>0)lamp(c,671,869,12+7*Math.sin(t*5),'#ffd279a1');
     if(ripple>0)for(const [x,y] of [[590,812],[947,812]]){
       c.strokeStyle='#fff9d4bb';c.lineWidth=1.2;c.beginPath();
       c.ellipse(x,y,6+26*(1-ripple%1),4+7*(1-ripple%1),0,0,TAU);c.stroke()
     }
     // 井口的星光被木桶击碎，绳影随木桶缓缓升回。
     const a=t%16;
     if(a<10){
       const y=810-Math.max(0,Math.abs(a-5)-1)*27;
       c.save();c.translate(590,y);c.strokeStyle='#947758';c.lineWidth=.79;
       c.beginPath();c.moveTo(0,-128);c.lineTo(0,-9);c.stroke();
       const g=c.createLinearGradient(-6,0,6,0);g.addColorStop(0,'#45372c');g.addColorStop(.45,'#b7946c');g.addColorStop(1,'#514437');
       c.fillStyle=g;c.fillRect(-5,-9,10,10);DArt.oval(c,0,-8,5.5,2,'#403530','#e6cd9d');
       c.fillStyle='#453328';c.fillRect(-5,-4,10,.85);c.restore();
       if(a>=4&&a<=6)DArt.oval(c,590,811,(a-4)*17,3+(a-4)*4,'#c8dad91c','#edf3d79c')
     }
   }
   if(around(P.port)){
     mark(P.port,h.boat?'去缺尾湾':h.basket?'守灯人':'升起灯篮');
     PineRender.resident(d,{x:385,y:326,cls:'priest',race:'human',name:'守灯人'},true,false);
     const y=h.basket?313:357+Math.sin(t)*1.4;
     c.save();c.strokeStyle='#8a7359';c.lineWidth=1.1;c.beginPath();c.moveTo(450,246);c.lineTo(450,y-33);c.stroke();
     if(!harbor)harbor=new Image();
     ChapterArt.background(harbor,'art/meteor/harbor.webp');
     if(harbor.naturalWidth)c.drawImage(harbor,...MeteorAtlas.harbor[4],437,y-44,32,44);
     lamp(c,450,y-10,14,'#ffda8769');c.restore();
     if(h.basket)PineRender.resident(d,{x:428,y:307,cls:'hunter',race:'elf',name:'提灯的孩子'},true,false)
   }
   if(around(P.salt)){
     mark(P.salt,h.mirror?'映星盐镜':'转动盐镜');
     if(h.mirror){
       c.save();c.lineWidth=1.6;c.strokeStyle='#fff8be90';c.beginPath();
       lamp(c,1283,325,29,'#e2e0b676');
       c.globalAlpha=.41+.12*Math.sin(t*2);c.moveTo(1283,331);c.lineTo(1246,477);c.lineTo(1231,655);c.stroke();c.restore()
     }
   }
   if(around(P.bay)){
     mark(P.bay,h.boat?'去千灯埠':'小船缆绳');
     if(!h.boat){
       const x=1064-7*(2-d.rope),y=747+Math.sin(2*t);
       c.save();c.translate(x,y);c.scale(-1,1);
       DArt.oval(c,0,0,12,5,'#d6f6ff','#6c95ae');
       DArt.oval(c,7,-1,1,1,'#172e48');
       c.translate(-13-(2-d.rope)*8,0);c.fillStyle='#edf8ff';c.beginPath();
       c.moveTo(1,0);c.lineTo(-8,-6);c.lineTo(-8,6);c.fill();c.restore();
       if(d.rope===2)lamp(c,x,y,25,'#fff4aecc')
     }
   }
   if(around(P.court)&&d.starLight>t){
     c.save();c.translate(768,123);c.strokeStyle=d.state.story.i>=20?'#b4d3d4':'#f8dfba';c.lineWidth=2;
     c.beginPath();c.moveTo(-75,0);c.bezierCurveTo(-28,20,28,-15,80,0);c.stroke();
     for(let i=0;i<3;i++)c.fillRect(i*45-45,-6,4,15);c.restore()
   }
 }
 return {well,details,boat}
})();
