twScene=function(g){
 STAGE_G=null;SCENE.kind='five';SCENE.key='five_xiong';SCENE.g={};SCENE.props=[];
 SCENE.lim={x0:XL-SX,x1:XL+XW-SX,y0:(XT-SY)/KY,y1:(XT+XH-SY)/KY}
};
function xiongRing(c,x,y,r,a,col){
 c.beginPath();c.ellipse(x,y,r,r*.48,0,0,TAU);
 c.strokeStyle=col;c.lineWidth=1.5;c.globalAlpha=a;c.stroke();c.globalAlpha=1
}
twGround=function(c,g){
 const z=VIEW.z,[ox,oy]=W2S(XL-SX,(XT-SY)/KY),s=z*XSCALE,t=NOW;
 c.save();c.fillStyle='#1d302e';c.fillRect(0,0,LW,LH);
 xiongLand.draw(c,g,ox,oy,z);
 c.translate(ox,oy);c.scale(s,s);
 c.fillStyle='rgba(19,28,34,.075)';c.fillRect(-ox/s,-oy/s,LW/s,LH/s);
 const inView=(x,y,w=30)=>x*s+ox>-w&&x*s+ox<LW+w&&y*s+oy>-w&&y*s+oy<LH+w;
 xiongDetails(c,g,inView,t);
 // 近水的细浪和涉水脚印。随镜头裁剪，不给整个地图建逐帧画布。
 c.lineCap='round';
 for(const [cx,cy,w,h] of [[770,194,246,97],[1310,688,114,53],[216,580,125,21]]){
   if(!inView(cx,cy,w*s))continue;
   for(let i=0;i<60;i++){
     const x=cx+w*Math.sin(i*93.7)*.94,y=cy+h*Math.cos(i*26.41)*.89;
     if(!inView(x,y)||!xiongWet(x,y)||xiongSolid(...xiongXY(x,y)))continue;
     const v=(t*.43+i*.376)%1;
     if(!xiongWet(x-v*6,y)||!xiongWet(x+v*7,y))continue;
     c.globalAlpha=.36*Math.sin(v*PI);c.strokeStyle='#d1fffd';c.lineWidth=.62;
     c.beginPath();c.moveTo(x-v*6,y);c.lineTo(x+v*7,y);c.stroke()
   }
 }
 c.globalAlpha=1;
 if(inView(204,346,285))for(let i=0;i<39;i++){
   const k=(t*.46+i*.379)%1;
   c.fillStyle=i%3?'#ffc271':'#ff6546';c.globalAlpha=Math.sin(k*PI)*.84;
   c.beginPath();c.arc(263+119*Math.cos(i*39.25)+k*26,311+55*Math.sin(i*31.2)-58*k,.86,0,TAU);c.fill()
 }
 c.globalAlpha=1;
 // 草籽、飞虫随风浮动，形成近景尺度。
 const cx=Math.floor(-ox/s/85),cy=Math.floor(-oy/s/77);
 for(let i=cx;i<=cx+LW/s/85+1;i++)for(let j=cy;j<=cy+LH/s/77+1;j++){
   const h=Math.sin(i*313.42+j*17.41)*651,k=(h+t*.26)%1;
   const x=i*85+35+30*Math.sin(h)+8*Math.sin(t+h),y=j*77+34+28*Math.cos(h*37)+k*8;
   c.globalAlpha=.5*Math.sin(PI*k)**2;c.fillStyle='#fff4bc';
   c.beginPath();c.ellipse(x,y,1.18,.44,Math.sin(t+h),0,TAU);c.fill()
 }
 c.globalAlpha=1;c.scale(1/XSCALE,1/XSCALE);
 const d=g.tw.destination;
 if(d){
   const x=d.x-XL,y=d.y-XT;
   xiongRing(c,x,y,23,.91,'#ffe69b');xiongRing(c,x,y,24+13*(t%1),1-t%1,'#fff5bb');
   c.fillStyle='#ffed9f';c.beginPath();c.moveTo(x,y-6);c.lineTo(x+6,y-14);c.lineTo(x,y-23);c.lineTo(x-6,y-14);c.fill()
 }
 c.restore()
};
twHint=function(c,g){
 if(g.pull||HUD.mapBig||FX.banner||g.state!=='play')return;
 const q=g.tw,b=q.bossGroups;
 let msg='';
 if(q.beaten[b[15]]&&g.tk.sup<KS_NEED)msg='九婴已倒  ·  再补 '+Math.ceil((KS_NEED-g.tk.sup)/100)+'% 镇压即可结算';
 else if(q.beaten[b[12]]&&q.beaten[b[7]])msg='封印已解  ·  九婴可以接战';
 else if(g.t<14&&!g.tk.go)msg=g.auto?'全自动寻怪  ·  点地或摇杆接手':'点地或点怪  ·  切全自动可寻怪';
 if(!msg)return;
 const w=Math.min(310,LW-330),y=53;
 if(w<180)return;
 c.save();rr(c,(LW-w)/2,y-16,w,24,9);c.fillStyle='#102122c7';c.fill();
 txt(c,msg,LW/2,y,'600 12px '+FONTS,'#fff1cc','center',2);c.restore()
};
let xiongMapRect=null;
function xiongMapDot(c,x,y,r,col,edge='#152527'){
 c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=col;c.fill();c.strokeStyle=edge;c.lineWidth=1.3;c.stroke()
}
function xiongAtlas(c,g,x,y,w,h,big){
 const q=g.tw,p=plane(g.player),k=big?w/XW:Math.min(w/1890,h/1300);
 const ox=big?x:x+w/2-clamp((p[0]-XL)*k,w/2,XW*k-w/2);
 const oy=big?y:y+h/2-clamp((p[1]-XT)*k,h/2,XH*k-h/2);
 const point=([X,Y])=>[ox+(X-XL)*k,oy+(Y-XT)*k];
 c.save();rr(c,x,y,w,h,6);c.clip();c.drawImage(xiongArt,ox,oy,XW*k,XH*k);
 c.fillStyle='rgba(6,23,26,.26)';c.fillRect(x,y,w,h);
 if(big){
   c.strokeStyle='#f1e6ba45';c.lineWidth=1.1;c.beginPath();
   xiongEdge.forEach(([a,b],i)=>c[i?'lineTo':'moveTo'](...point(xiongXY(a,b))));c.closePath();c.stroke();
   for(const [i,r] of rooms.entries()){
     if(TW_BOSS_STAGE[r.zone])continue;
     const [a,b]=point(r.center);
     txt(c,r.name,a,b+(q.where===i?-12:3),(q.discovered.has(i)?'bold ':'')+(w>460?13:11)+'px '+FONTS,q.discovered.has(i)?'#fff1bf':'#e1e5d6','center',3.5)
   }
 }
 if(q.destination){
   const d=q.destination;
   const [X,Y]=point([d.x,d.y]);
   xiongMapDot(c,X,Y,big?5:3,'#ffeb90');
 }
 for(const [i,s] of groups.entries()){
   const z=rooms[s[0]].zone,boss=TW_BOSS_STAGE[z],pack=q.packs[i];
   if(!boss){
     for(const e of pack){
       if(!e.alive)continue;
       const [X,Y]=point(plane(e));
       xiongMapDot(c,X,Y,big?2.75:1.85,e.combat?'#fff07d':s.patrol?'#ff9a60':'#ff6e66','#512f28')
     }
     continue
   }
   const [X,Y]=point([s[1],s[2]]),done=q.beaten[i],lock=z===15&&!(q.beaten[q.bossGroups[7]]&&q.beaten[q.bossGroups[12]]);
   const col=done?'#aeefd1':lock?'#c6d8df':'#ffce75',size=big?9:5;
   c.save();c.translate(X,Y);c.rotate(Math.PI/4);c.fillStyle='#261e1d';c.fillRect(-size,-size,size*2,size*2);
   c.strokeStyle=col;c.lineWidth=1.6;c.strokeRect(-size,-size,size*2,size*2);c.restore();
   if(big){
     txt(c,done?'✓':lock?'封':'王',X,Y+4,'bold 11px '+FONTS,col,'center',1);
     txt(c,z===7?'毕方':z===12?'双禽':'九婴',X,Y-19,'bold 14px '+FONTS,col,'center',4)
   }
 }
 for(const u of g.party)if(u.alive&&u!==g.player)xiongMapDot(c,...point(plane(u)),big?3:2,'#a3ede4');
 khMendBotDot(c,g,o=>point(plane(o)),big);
 const [px,py]=point(p);xiongMapDot(c,px,py,big?6:4,'#56ece7','#fffde2');
 c.restore();rr(c,x,y,w,h,6);c.strokeStyle='#cfba8c';c.lineWidth=1.25;c.stroke();
}
twMini=function(c,g,big){
 const m=HUD.map,q=g.tw;
 c.save();
 if(!big){
   xiongAtlas(c,g,m.x,m.y,m.w,m.h,false);
   txt(c,rooms[q.where].name,m.x+m.w/2,m.y+m.h-5,'600 11px '+FONTS,'#fff5d3','center',3.5);
   c.restore();return
 }
 const side=162,gap=14,h=Math.min(LH-68,(LW-side-gap*4-SAFE.l-SAFE.r)/1.5),w=h*1.5;
 const x=(LW-w-side-gap)/2,y=(LH-h)/2+9,rx=x+w+gap;
 xiongMapRect={x,y,w,h};
 c.fillStyle='#051414c9';c.fillRect(0,0,LW,LH);
 rr(c,x-10,y-36,w+side+gap+20,h+50,11);c.fillStyle='#101e20fa';c.fill();c.strokeStyle='#998969';c.lineWidth=1.4;c.stroke();
 txt(c,'凶水泽',x+3,y-13,'bold 17px '+FONTS,'#f6dea8','left',1);
 txt(c,'已发现 '+q.discovered.size+' / '+rooms.length,x+85,y-13,'12px '+FONTS,'#c5d3c7','left',1);
 const lite=g.tk.lite;
 txt(c,lite?'怎么走':'试玩说明',rx+4,y-13,'bold 13px '+FONTS,'#e7c98e','left',1);
 txt(c,'关闭  ×',rx+side-4,y-13,'bold 14px '+FONTS,'#f4e5c2','right',1);
 xiongAtlas(c,g,x,y,w,h,true);
 const line=(s,Y,col='#d0dbd3',size=12)=>txt(c,s,rx+4,y+Y,'600 '+size+'px '+FONTS,col,'left',1);
 const wins=[7,12,15].filter(z=>q.beaten[q.bossGroups[z]]).length;
 line(lite?'首领   '+wins+'/3':'镇压度   '+Math.floor(g.tk.sup/100)+'%',18,'#92ebca',15);
 c.fillStyle='#334342';c.fillRect(rx+4,y+27,side-10,4);c.fillStyle='#77c5a0';c.fillRect(rx+4,y+27,(side-10)*(lite?wins/3:g.tk.sup/KS_NEED),4);
 const b=q.bossGroups;
 [7,12,15].forEach((z,i)=>{
   const done=q.beaten[b[z]],locked=z===15&&!(q.beaten[b[7]]&&q.beaten[b[12]]);
   line(['毕方','双禽','九婴'][i],57+i*25,'#ffe1aa',14);
   lineAt(done?'已击败':locked?'需击败前两王':'可接战',57+i*25,done?'#98d9b3':locked?'#a9bdc0':'#f5c275')
 });
 function lineAt(s,Y,col){txt(c,s,rx+side-5,y+Y,'12px '+FONTS,col,'right',1)}
 line('●  你的位置',141,'#9bebe8');
 line('●  驻守怪群',163,'#ff958d');
 line('●  巡逻怪群',185,'#ffb980');
 if(h>277){line('倒地 '+g.tk.deaths+' 次',215);if(!lite)line('用时 '+ksMMSS(ksTime(g)),236)}
 line('轻点地图前往任意地点',h-25,'#fae9c3');
 line('摇杆或方向键随时接手',h-5,'#a6bab7');
 c.restore()
};
twMapTap=function(p){
 const r=xiongMapRect;
 HUD.mapBig=false;
 if(r&&p.x>=r.x+r.w+8&&p.x<r.x+r.w+96&&p.y>=r.y-36&&p.y<r.y){xiongHelp();return true}
 if(r&&p.x>=r.x&&p.x<=r.x+r.w&&p.y>=r.y&&p.y<=r.y+r.h)
   xiongWalkTo(G,XL+(p.x-r.x)/r.w*XW,XT+(p.y-r.y)/r.h*XH);
 return true
};
