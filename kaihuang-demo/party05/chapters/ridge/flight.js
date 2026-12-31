// 所有移动都写入同一个野外玩家，镜头、雷达、落点判定和怪物共用世界坐标。
const Flight=(()=>{
 // 起飞台，滑翔只能从这七处走（用户 2026-12-31 定，原来全地图都能飞）。飞起来以后落哪儿照旧随意。
 const pads={s03:[540,207],s04:[432,294],s07:[279,212],s11:[511,232],s12:[585,262],s16:[432,206],s17:[308,233]};
 const routes={
  s03:[['s03',755,213,'对岸雪坡',87]],
  s04:[['s05',430,210,'翻车坳',295],['s06',445,187,'鹿蹄溪',295]],
  s07:[['s07',517,246,'黑石滩',114]],
  s11:[['s12',393,216,'蜂崖',280]],
  s12:[['s08',470,250,'风炉镇',200]],
  s16:[['s17',367,208,'雪驿前院',170],['s17',594,253,'侧台',158]],
  s17:[['s13',416,226,'云梯村',280]]
 };
 const unit=n=>Math.min(1,Math.max(0,n)),soft=n=>(n=unit(n),n*n*(3-2*n)),rng=n=>((Math.sin(n*403.33+8)*73558)%1+1)%1;
 const dist=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y);
 let f=null;
 function targets(id){
  return (routes[id]||[]).map(([area,x,y,label,r],i)=>({...QL.smooth(area,x,y),id:area,label,r,choice:i?'right':'left'}))
 }
 const at=id=>({id,...QXY(id,...pads[id])});
 // 脚下的起飞台，不在台上返回空。
 function here(){const p=G?.player;return p&&Object.keys(pads).find(id=>dist(p,at(id))<90)||''}
 function closest(p){return Object.keys(pads).map(at).reduce((a,b)=>dist(a,p)<=dist(b,p)?a:b)}
 // 台面借飞雪台那块刻着羽翼的石坪，缩小了铺在地上。飞雪台和试风崖原画里就有台子，只插牌子。
 let slab=null;
 function stone(){
  const im=IMAGES.s16;
  if(slab||!im?.naturalWidth)return slab;
  const k=im.naturalWidth/1024,w=300,h=218,cv=document.createElement('canvas');cv.width=w;cv.height=h;
  const c=cv.getContext('2d');
  c.drawImage(im,(514-252)*k,(247-183)*k,504*k,366*k,0,0,w,h);
  c.globalCompositeOperation='destination-in';c.save();c.scale(1,h/w);
  const g=c.createRadialGradient(w/2,w/2,w*.46,w/2,w/2,w*.5);g.addColorStop(0,'#000');g.addColorStop(1,'#0000');
  c.fillStyle=g;c.fillRect(0,0,w,w);c.restore();
  return slab=cv
 }
 function stands(c){
  for(const id of Object.keys(pads)){
   const a=at(id),[x,y]=W2S(a.x,a.y),k=VIEW.z/.85;
   if(x<-120||x>LW+120||y<-90||y>LH+110)continue;
   const im=id!=='s16'&&id!=='s03'&&stone();
   if(im)c.drawImage(im,x-72*k,y-52*k,144*k,104*k);
   // 木牌插在台子左后方
   const u=x-(id==='s03'?64:78)*k,v=y-(id==='s03'?6:26)*k;
   c.save();c.lineWidth=3;c.strokeStyle='#73482a';c.beginPath();c.moveTo(u,v);c.lineTo(u,v-29);c.stroke();
   rr(c,u-29,v-46,58,23,4);c.fillStyle='#673527';c.fill();c.strokeStyle='#ebc887';c.lineWidth=1;c.stroke();
   txt(c,'起飞台',u,v-35,'bold 12px '+FONT,'#ffebbe','center',2);c.restore()
  }
 }
 function start(){
  const g=G,p=g?.player;
  if(f||!g?.ridge||g.ridge.id[0]!=='s'||!p?.alive||QL.locked())return false;
  QL.cancel();QL.save();khReleaseControls();
  const t=QL.active(),goal=Posts.wing(),source=here();
  if(!source)return false;
  // 有要飞的任务就先指它的落点。
  const aims=targets(source).filter(a=>!goal||dist(a,goal)>260);
  if(goal)aims.unshift(goal);
  if(!aims.length&&t)aims.push({...t,r:55,label:t.title});
  const a=aims[0];
  f={id:source,t:0,x:p.x,y:p.y,vx:0,vy:0,b:0,z:0,oldZ:0,dir:a&&a.x<p.x?-1:1,
     steer:false,brake:null,aims,aim:a,auto:!!(a&&(goal||dist(a,p)>40)),trail:[],warn:0,rest:0};
  p.px=p.x;p.py=p.y;p.target=p.pick=0;p.mx=p.my=0;p.dash=p.chase=null;
  HUD.mark=HUD.ctxOn=null;HUD.track=[];
  f.audio=airSound(4.5);
  return true
 }
 function announce(){if(f){HUD.ctxOn=HUD.mark=null;HUD.track=[]}}
 function valid(x,y){return QGeo.free(x,y,false,4)&&QGeo.landing(x,y)}
 function touchDown(){
  if(!f||f.brake)return;
  const p=G.player;
  if(!valid(p.x,p.y)){f.warn=1.8;return}
  f.brake={t:0,z:f.z};f.vx=f.vy=0;f.auto=false
 }
 function stop(g){
  const a=f,p=g.player,q=g.ridge;f=null;
  try{a.audio?.stop()}catch{}
  khReleaseControls();
  p.px=p.x;p.py=p.y;p.mx=p.my=0;p.face=a.dir>0?0:Math.PI;
  // 同伴在实地重新集合。玩家落在自己选中的原位，不换场景、不重建战斗。
  const place=(o,dx,dy)=>{if(!o)return;const at=QGeo.snap(p.x+dx,p.y+dy);o.x=o.px=at.x;o.y=o.py=at.y};
  place(q.ally,-50,38);place(p.pet,44,28);
  q.id=QNear(p.x,p.y).id;q.safe=QL.spawn(q.id);q.anchor=q.id;
  if(q.wild)q.wild.quiet=g.t+2;
  QL.discover(q.id);
  if(g.auto)autoAnchor();
  QL.status();QL.save();if(!Posts.landed(a))toast('落在'+QPts[q.id].n)
 }
 function tick(g,dt){
  const a=f,p=g.player,q=g.ridge;
  a.t+=dt;a.warn=Math.max(0,a.warn-dt);g.tick++;g.t+=dt;g.calm+=dt;QL.state.clock+=dt;
  p.px=p.x;p.py=p.y;a.oldZ=a.z;
  // 地面的野怪照常巡逻、刷新；飞行高度使玩家脱离近身警戒。
  if(q.wild)q.wild.quiet=g.t+1;
  for(const u of g.units){
    if(u.team!==1)continue;
    u.px=u.x;u.py=u.y;
    if(!u.alive){u.deadT+=dt;continue}
    if(!u.wildPoint||u.combat||dist(u,p)>1240)continue;
    if(QWild.idle(g,u)){
     const r=QGeo.move(u.x,u.y,u.mx*u.spd*dt,u.my*u.spd*dt);
     u.x=r.x;u.y=r.y;u.moving=!!(u.mx||u.my);
     if(u.moving){u.face=Math.atan2(u.my,u.mx);u.walk+=dt*5}
    }
  }
  QWild.tick(g,dt);
  if(a.brake){
    a.brake.t+=dt;a.z=a.brake.z*(1-soft(a.brake.t/.52));if(a.brake.t>=.52)stop(g);return
  }
  const {mx,my}=g.input,held=Math.hypot(mx,my)>.06;
  if(held){a.auto=false;a.steer=true;a.warn=0}
  const aim=a.aim;
  let x=0,y=0;
  if(held){x=mx;y=my/KY}
  else if(a.auto&&aim){
    const dx=aim.x-p.x,dy=aim.y-p.y,D=Math.hypot(dx,dy*KY);
    const speed=Math.min(1,D/((a.id==='s03'||a.id==='s07')&&a.aims.includes(aim)?158:120));
    // 任务的落点飞到了就自己收翼，别处照旧悬着等玩家按降落。
    if(D<4){a.auto=false;if(aim.quest)touchDown()}
    else {x=dx/D*speed;y=dy/D*speed}
  }
  const speed=(held?385:(a.id==='s03'||a.id==='s07')&&a.aims.includes(aim)?166:315)*(.18+.82*soft(a.t/.72));
  const k=1-Math.exp(-dt*(held?7.5:a.auto?6.6:9));
  const old=a.vx;a.vx+=(x*speed-a.vx)*k;a.vy+=(y*speed-a.vy)*k;
  if(Math.abs(a.vx)>14)a.dir=a.vx<0?-1:1;
  a.b+=(clamp((a.vx-old)*.014+a.vx*.00078,-.45,.45)-a.b)*dt*5;
  a.z=soft(a.t/.92);
  p.x=clamp(p.x+a.vx*dt,-QW/2+30,QW/2-30);
  p.y=clamp(p.y+a.vy*dt,-QH/2+30,QH/2-30);
  if(a.z>.5&&dist(a,p)>12)a.flown=true;
  // 全自动时松开摇杆两秒，接着往任务的落点飞。
  const goal=a.aims.includes(aim)&&a.aims.find(o=>o.quest);
  a.rest=held||a.auto||!g.auto||!goal?0:a.rest+dt;
  if(a.rest>2){a.aim=goal;a.auto=true;a.steer=false;a.rest=0}
  if(a.aims.length>1&&a.steer)a.aim=a.aims.reduce((v,w)=>dist(p,v)<dist(p,w)?v:w);
  if(g.tick%2===0){q.id=QNear(p.x,p.y).id;a.trail.unshift({x:p.x,y:p.y,z:a.z});a.trail.length=Math.min(10,a.trail.length)}
 }
 function zoom(){return .87-.335*f.z}
 function focus(px,py){
   // 小范围向前看。边缘显示地形延展，避免角色飞出镜头。
   return [px+f.vx*.105,py-16-f.z*128+f.vy*.10]
 }
 function snow(c,t,wind=0){
   c.save();c.fillStyle='#fff';
   for(let i=0;i<73;i++){
    let k=.4+rng(i+87)*.97,x=((rng(i)*LW-t*15*k+Math.sin(i+t*.67)*16)%(LW+42)+LW+42)%(LW+42)-16;
    const y=(rng(i+111)*LH+t*(10+11*k))%(LH+16)-8;
    c.globalAlpha=.24+k*.35;c.beginPath();c.ellipse(x,y,k*(1.15+wind*.7),k*.86,-.24,0,Math.PI*2);c.fill()
   }
   c.restore()
 }
 function floor(c,g){
   const p=g.player;
   c.save();
   for(const goal of f.aims){
    const [x,y]=W2S(goal.x,goal.y),k=goal===f.aim;
    if(x< -50||y< -30||x>LW+50||y>LH+48)continue;
    c.beginPath();c.ellipse(x,y,29+Math.sin(NOW*4)*3,12,0,0,TAU);
    c.lineWidth=4;c.strokeStyle='#453818b3';c.stroke();c.lineWidth=2;c.strokeStyle='#ffda73';c.stroke();
    c.fillStyle='#ffce4a44';c.fill();
    if(dist(p,goal)>65)txt(c,goal.label,x,y+24,'600 12px '+FONT,'#ffe4a6','center',3)
   }
   c.restore()
 }
 function draw(c,g,al){
   const a=f,p=g.player,z=lerp(a.oldZ,a.z,al),t=NOW,dir=a.dir;
   const [sx,sy]=W2S(lerp(p.px,p.x,al),lerp(p.py,p.y,al)),x=sx,y=sy-z*(68+3*Math.sin(t*2.1)),good=valid(p.x,p.y);
   c.save();
   c.fillStyle='#10243f64';c.beginPath();c.ellipse(sx,sy,19+z*18,7+z*4,0,0,TAU);c.fill();
   if(z>.18){
    c.beginPath();c.ellipse(sx,sy,18,7,0,0,TAU);c.strokeStyle='#0d223c';c.lineWidth=4;c.stroke();c.strokeStyle=good?'#91ffeb':'#ff805e';c.lineWidth=2;c.stroke();
    c.strokeStyle='#ffffffaa';c.lineWidth=1;c.setLineDash([3,5]);c.beginPath();c.moveTo(sx,sy-9);c.lineTo(x,y+3);c.stroke();c.setLineDash([])
   }
   const scale=.87+.06*z,wing=soft(z*3),bank=a.b+.034*z*Math.sin(t*2.5),span=91*scale*wing;
   if(Math.hypot(a.vx,a.vy)>45&&z>.65){
    for(let j of [-1,1]){
     c.beginPath();c.moveTo(x+j*span,y-63+j*span*bank);
     for(let i=1;i<a.trail.length;i++){
      const h=a.trail[i],[xx,yy]=W2S(h.x,h.y);c.lineTo(xx+j*span,yy-63-68*h.z+j*span*bank+3*Math.sin(i*.65+t*6))
     }
     c.strokeStyle='#f3faffb3';c.lineWidth=1.35;c.stroke()
    }
   }
   c.translate(x,y-38);c.rotate(bank);c.scale(scale,scale);
   if(wing>.02){
    c.save();c.scale(wing,.34+.66*wing);
    c.drawImage(IMAGES.glider,-98,-55,196,66);
    for(const j of [-1,1]){
     c.beginPath();c.moveTo(j*34,-19);c.lineTo(j*9,15);c.strokeStyle='#493721';c.lineWidth=1.5;c.stroke();
     c.strokeStyle='#b0361e';c.lineWidth=2.1;c.beginPath();c.moveTo(j*87,-32);c.quadraticCurveTo(j*86-12*dir,-15,j*87-28*dir,-19+Math.sin(t*8+j)*6);c.stroke()
    }
    c.restore()
   }
   c.rotate(dir*.16*z);
   drawHuman(c,0,43,heroLook(p),{a:dir>0?0:PI,dir,s:.95,t,noShadow:true,mv:z*.5,walk:1.9+.4*Math.sin(t*3.7),act:''});
   c.restore();snow(c,t,z)
 }
 function landBtn(){return {x:LW-SAFE.r-71,y:LH-Math.max(0,SAFE.b-8)-65,r:37}}
 function guideBtn(){const b=landBtn();return{x:b.x-95,y:b.y,r:29}}
 function press(p,e){
   const a=f;
   if(dist(p,landBtn())<46){touchDown();return}
   if(a.aim&&dist(p,guideBtn())<37){a.auto=!a.auto;return}
   const m=HUD.map;
   if(p.x>=m.x-4&&p.x<=m.x+m.w+6&&p.y<m.y+m.h+9){QL.panel('map');return}
   if(!JOY.on&&khJoyZone(p))startJoy(e.pointerId,p)
 }
 function overlay(c,g){
   const a=f,p=g.player,b=landBtn(),q=guideBtn(),m=HUD.map,free=valid(p.x,p.y);
   c.save();c.globalAlpha=1;c.textBaseline='alphabetic';
   QL.mini(c,m);
   const label=(s,x,y,w,col='#fff1cf')=>{rr(c,x-w/2,y-14,w,28,7);c.fillStyle='#0b2534cd';c.fill();txt(c,s,x,y,'600 13px '+FONT,col,'center',1)};
   label('御风  ·  '+QPts[g.ridge.id].n,SAFE.l+74,24,130);
   const on=JOY.on,J=on?{x:JOY.ox,y:JOY.oy}:HUD.joy;
   c.fillStyle='#0b283d44';c.strokeStyle='#faf7e685';c.lineWidth=1.5;c.beginPath();c.arc(J.x,J.y,46,0,TAU);c.fill();c.stroke();
   c.fillStyle='#f7fffccc';c.beginPath();c.arc(J.x+(on?JOY.kx:0),J.y+(on?JOY.ky:0),16,0,TAU);c.fill();
   if(a.aim){
    const goal=a.aim,[gx,gy]=W2S(goal.x,goal.y),dx=gx-LW*.5,dy=gy-LH*.5;
    if(gx<50||gx>LW-50||gy<45||gy>LH-60){
     const th=Math.atan2(dy,dx),xx=LW*.5+Math.cos(th)*Math.min(225,LW*.31),yy=LH*.5+Math.sin(th)*LH*.31;
     c.save();c.translate(xx,yy);c.rotate(th);c.beginPath();c.moveTo(10,0);c.lineTo(-7,-7);c.lineTo(-3,0);c.lineTo(-7,7);c.closePath();c.fillStyle='#ffdc85';c.strokeStyle='#261d11';c.lineWidth=3;c.stroke();c.fill();c.restore();
     txt(c,goal.label,xx,yy+20,'600 12px '+FONT,'#ffe6a6','center',3)
    }
    txt(c,goal.label+'  '+Math.round(dist(p,goal)/10)+'米',m.x+m.w/2,m.y+m.h+14,'600 12px '+FONT,'#fff2c6','center',3)
   }
   const disc=(b,s,fill,stroke)=>{c.beginPath();c.arc(b.x,b.y,b.r,0,TAU);c.fillStyle=fill;c.fill();c.lineWidth=2.2;c.strokeStyle=stroke;c.stroke();txt(c,s,b.x,b.y,'bold 15px '+FONT,'#fff9df','center',2)};
   if(a.aim)disc(q,a.auto?'停住':'跟风','#0c3446e8','#bbdbdf');
   disc(b,a.brake?'收翼':free?'降落':'受阻',free?'#17675eef':'#703b33e6',free?'#ffdd90':'#e1a18d');
   const info=a.brake?'收翼着陆':a.aim?.quest?task(a,p,free):!free?'下方有障碍，移到空地再降落':a.t<5?'摇杆转向，松手悬停，点降落收翼':a.t<11?'点右上地图，可飞往雪山任意位置':a.aim&&dist(p,a.aim)<a.aim.r?'已到'+a.aim.label+'，可以降落':'自由飞行  ·  绿色落点可降落';
   label(info,LW/2,LH-36-Math.max(0,SAFE.b-8),Math.max(165,info.length*13+26),free?'#f8f7dd':'#ffccb1');
   c.restore()
 }
 const task=(a,p,free)=>a.auto?'正飞往'+a.aim.label+'，推摇杆可以自己飞':dist(p,a.aim)>=a.aim.r?'飞到'+a.aim.label+'的金圈旁降落就算':free?'到'+a.aim.label+'了，点降落':'下方有障碍，挪一挪再降落';
 function cancel(){if(!f)return;try{f.audio?.stop()}catch{}f=null}
 return {cancel,get active(){return !!f},get data(){return f},pads,here,closest,stands,start,tick,draw,overlay,press,touchDown,zoom,focus,floor,snow,announce,targets}
})();
