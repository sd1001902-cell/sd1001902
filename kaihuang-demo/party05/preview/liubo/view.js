function liuboPhase(g){const k=liuboTide(g.t);return k<.08?'低潮':k>.92?'满潮':g.t%48<24?'涨潮':'退潮'}
twScene=function(g){
 STAGE_G=null;SCENE.kind='five';SCENE.key='liubo_shore';SCENE.g={};SCENE.props=[];
 SCENE.lim={x0:XL-SX,x1:XL+XW-SX,y0:(XT-SY)/KY,y1:(XT+XH-SY)/KY}
};
twGround=function(c,g){
 const z=VIEW.z,[ox,oy]=W2S(XL-SX,(XT-SY)/KY);
 c.save();c.fillStyle='#142938';c.fillRect(0,0,LW,LH);
 jadeLand.draw(c,g,ox,oy,z,NOW);
 const d=g.tw.destination;
 if(d){
   const x=ox+(d.x-XL)*z,y=oy+(d.y-XT)*z;
   for(let k=0;k<2;k++){
     const r=(k?24+12*(NOW%1):22)*z;
     c.beginPath();c.ellipse(x,y,r,r*.5,0,0,TAU);
     c.strokeStyle='#ffe6a5';c.lineWidth=1.7;c.globalAlpha=k?1-NOW%1:1;c.stroke()
   }
 }
 c.restore()
};
twHint=function(c,g){
 if(g.pull||HUD.mapBig||FX.banner||g.state!=='play'||g.t>16||g.ks.go)return;
 const msg='深水可游  ·  退到船舷后引怪  ·  M 看地图';
 const w=Math.min(286,LW-330),y=52;if(w<235)return;
 c.save();rr(c,(LW-w)/2,y-16,w,24,9);c.fillStyle='#102122cb';c.fill();
 txt(c,msg,LW/2,y,'600 12px '+FONTS,'#fff1cc','center',2);c.restore()
};
let jadeMapRect=null;
function jadeMapDot(c,x,y,r,col,edge='#152527'){
 c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=col;c.fill();c.strokeStyle=edge;c.lineWidth=1.3;c.stroke()
}
function jadeAtlas(c,g,x,y,w,h,big){
 const q=g.tw,p=plane(g.player),k=big?w/XW:Math.min(w/1890,h/1300);
 const ox=big?x:x+w/2-clamp((p[0]-XL)*k,w/2,XW*k-w/2);
 const oy=big?y:y+h/2-clamp((p[1]-XT)*k,h/2,XH*k-h/2);
 const point=([X,Y])=>[ox+(X-XL)*k,oy+(Y-XT)*k];
 c.save();rr(c,x,y,w,h,6);c.clip();jadeLand.atlas(c,g,ox,oy,XW*k,XH*k);
 c.fillStyle='rgba(6,23,26,.26)';c.fillRect(x,y,w,h);
 if(big){
   c.strokeStyle='#f1e6ba45';c.lineWidth=1.1;c.beginPath();
   xiongEdge.forEach(([a,b],i)=>c[i?'lineTo':'moveTo'](...point(xiongXY(a,b))));c.closePath();c.stroke();
   const dots=g.units.filter(u=>u.alive).map(u=>point(plane(u)));
   for(const [i,r] of rooms.entries()){
     const [a,b]=point(r.center),size=w>460?13:11;
     // 潮间带的巡逻正好经过地名。先让出它的行走带，再避开实时队伍脚点。
     const home=b+(r.zone===13?23:q.where===i?-12:3);
     const offsets=[0,18,-18,32,-32];
     const d=offsets.find(d=>home+d>y+size&&home+d<y+h-5&&
       !dots.some(([X,Y])=>Math.abs(X-a)<size*2.5&&Math.abs(Y-home-d+size*.35)<size+1));
     txt(c,r.name,a,home+(d??0),(q.discovered.has(i)?'bold ':'')+size+'px '+FONTS,q.discovered.has(i)?'#fff1bf':'#e1e5d6','center',3.5)
   }
 }
 if(big&&q.destination){
   const [a,b]=point(p);
   c.beginPath();c.moveTo(a,b);
   for(const coord of xiongRoute(...p,q.destination.x,q.destination.y))c.lineTo(...point(coord));
   c.strokeStyle='#ffe49b';c.lineWidth=1.5;c.setLineDash([4,4]);c.stroke();c.setLineDash([])
 }
 if(q.destination){
   const d=q.destination;
   const [X,Y]=point([d.x,d.y]);
   jadeMapDot(c,X,Y,big?5:3,'#ffeb90');
 }
 for(const [i,s] of groups.entries()){
   for(const e of q.packs[i]){
     if(!e.alive)continue;
     const [X,Y]=point(plane(e));
     jadeMapDot(c,X,Y,big?3.2:2.1,e.combat?'#fff07d':s.patrol?'#ffab55':'#ff6966','#50201b')
   }
 }
 for(const u of g.party)if(u.alive&&u!==g.player)jadeMapDot(c,...point(plane(u)),big?3:2,'#a3ede4');
 const [px,py]=point(p);jadeMapDot(c,px,py,big?6:4,'#56ece7','#fffde2');
 c.restore();rr(c,x,y,w,h,6);c.strokeStyle='#cfba8c';c.lineWidth=1.25;c.stroke();
}
twMini=function(c,g,big){
 const m=HUD.map,q=g.tw;
 c.save();
 if(!big){
   jadeAtlas(c,g,m.x,m.y,m.w,m.h,false);
   txt(c,liuboPhase(g),m.x+5,m.y+15,'bold 11px '+FONTS,'#cbf8ff','left',3);
   txt(c,rooms[q.where].name,m.x+m.w/2,m.y+m.h-5,'600 11px '+FONTS,'#fff5d3','center',3.5);
   c.restore();return
 }
 const side=162,gap=14,h=Math.min(LH-68,(LW-side-gap*4-SAFE.l-SAFE.r)/1.5),w=h*1.5;
 const x=(LW-w-side-gap)/2,y=(LH-h)/2+9,rx=x+w+gap;
 jadeMapRect={x,y,w,h};
 c.fillStyle='#051414c9';c.fillRect(0,0,LW,LH);
 rr(c,x-10,y-36,w+side+gap+20,h+50,11);c.fillStyle='#101e20fa';c.fill();c.strokeStyle='#998969';c.lineWidth=1.4;c.stroke();
 txt(c,'流波海墟',x+3,y-13,'bold 17px '+FONTS,'#f6dea8','left',1);
 txt(c,'已发现 '+q.discovered.size+' / '+rooms.length,x+85,y-13,'12px '+FONTS,'#c5d3c7','left',1);
 txt(c,'试玩说明',rx+4,y-13,'bold 13px '+FONTS,'#e7c98e','left',1);
 txt(c,'关闭  ×',rx+side-4,y-13,'bold 14px '+FONTS,'#f4e5c2','right',1);
 jadeAtlas(c,g,x,y,w,h,true);
 const line=(s,Y,col='#d0dbd3',size=12)=>txt(c,s,rx+4,y+Y,'600 '+size+'px '+FONTS,col,'left',1);
 line('镇压度   '+Math.floor(g.ks.sup/100)+'%',18,'#92ebca',15);
 c.fillStyle='#334342';c.fillRect(rx+4,y+27,side-10,4);c.fillStyle='#77c5a0';c.fillRect(rx+4,y+27,(side-10)*g.ks.sup/KS_NEED,4);

 line('清理怪群    '+q.beaten.filter(Boolean).length+' / '+groups.length,57,'#ffe1aa',14);
 line('●  你的位置',83,'#9bebe8');
 line('●  驻守怪群',105,'#ff958d');
 line('●  巡逻怪群',127,'#ffb980');
 if(h>211){line(liuboPhase(g)+'　深水可游',151,'#9ee9f7');line('用时 '+ksMMSS(ksTime(g)),172)}
 if(h>262)line('退到船舷后可引鲛人绕行',201,'#e8dba8');
 line('轻点地图前往任意地点',h-25,'#fae9c3');
 line('摇杆或方向键随时接手',h-5,'#a6bab7');
 c.restore()
};
twMapTap=function(p){
 const r=jadeMapRect;
 HUD.mapBig=false;
 if(r&&p.x>=r.x+r.w+8&&p.x<r.x+r.w+96&&p.y>=r.y-36&&p.y<r.y){jadeHelp();return true}
 if(r&&p.x>=r.x&&p.x<=r.x+r.w&&p.y>=r.y&&p.y<=r.y+r.h){
   let target,nearest=11;
   for(const pack of G.tw.packs)for(const m of pack)if(xiongCanPull(G,m)){
     const [x,y]=plane(m);
     const gap=Math.hypot(p.x-r.x-(x-XL)/XW*r.w,p.y-r.y-(y-XT)/XH*r.h);
     if(gap<nearest){target=m;nearest=gap}
   }
   if(target)xiongTarget(target);
   else xiongWalkTo(G,XL+(p.x-r.x)/r.w*XW,XT+(p.y-r.y)/r.h*XH)
 }
 return true
};
