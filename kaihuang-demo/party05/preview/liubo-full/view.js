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
const seaBossZones=[7,12,15];
function seaDown(q,z){return q.beaten[q.bossGroups[z]]}
function seaReady(q){return seaDown(q,7)&&seaDown(q,12)}
function seaCount(q){
 return q.beaten.filter((v,i)=>v&&groups[i][3]).length
}
twHint=function(c,g){
 if(g.pull||HUD.mapBig||FX.banner||g.state!=='play')return;
 const q=g.tw,z=rooms[q.where].zone,awake=seaReady(q);
 let msg;
 if(seaDown(q,15)&&g.tk.sup<KS_NEED)msg='鲲已伏  ·  还差 '+(100-g.tk.sup/100)+'% 镇压';
 else if(z===15&&!seaDown(q,15))msg=awake?'点鲲唤醒  ·  镇压可稍后补齐':'鲲沉睡中  ·  可自由穿过蓝渊';
 else if(awake&&!seaDown(q,15)&&!q.aim&&!q.destination)msg='两王已伏  ·  可前往蓝渊唤醒鲲';
 else if(g.t<15&&!g.tk.go)msg='夔、大蟹任选先后  ·  深水可游  ·  M 海图';
 if(!msg)return;
 const w=Math.min(276,LW-330),y=50;if(w<225)return;
 c.save();rr(c,(LW-w)/2,y-16,w,24,9);c.fillStyle='#102122da';c.fill();
 txt(c,msg,LW/2,y,'600 12px '+FONTS,'#fff1cc','center',2);c.restore()
};

let seaMap=null;
// 同一金环用于海图和图例。外缘不超过原来的点选范围。
function seaPatrolRing(c,x,y,r){
 c.save();c.beginPath();c.arc(x,y,r,0,TAU);
 c.strokeStyle='#35230d';c.lineWidth=3.8;c.stroke();
 c.strokeStyle='#ffdf76';c.lineWidth=1.9;c.stroke();c.restore()
}
function seaAtlas(c,g,x,y,w,h,big){
 const q=g.tw,p=plane(g.player),k=big?w/XW:Math.min(w/1880,h/1250);
 const ox=big?x:x+w/2-clamp((p[0]-XL)*k,w/2,XW*k-w/2);
 const oy=big?y:y+h/2-clamp((p[1]-XT)*k,h/2,XH*k-h/2);
 const project=([X,Y])=>[ox+(X-XL)*k,oy+(Y-XT)*k];
 c.save();rr(c,x,y,w,h,6);c.clip();jadeLand.atlas(c,g,ox,oy,XW*k,XH*k);
 c.fillStyle=big?'#04131754':'#04131730';c.fillRect(x,y,w,h);
 function dot(x,y,r,col,edge='#152527'){
   c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=col;c.fill();c.strokeStyle=edge;c.lineWidth=1.3;c.stroke()
 }
 if(big){
   c.strokeStyle='#f1e6ba52';c.lineWidth=1.1;c.beginPath();
   xiongEdge.forEach(([a,b],i)=>c[i?'lineTo':'moveTo'](...project(xiongXY(a,b))));c.closePath();c.stroke()
 }
 const dest=q.destination||g.byId[q.aim]?.alive&&g.byId[q.aim];
 if(dest){
   const to=q.destination?[dest.x,dest.y]:plane(dest);
   if(big){
     const from=project(p);
     c.beginPath();c.moveTo(...from);
     for(const a of xiongRoute(...p,...to))c.lineTo(...project(a));
     c.strokeStyle='#ffefaf';c.lineWidth=1.4;c.setLineDash([4,4]);c.stroke();c.setLineDash([])
   }
   dot(...project(to),big?5:3,'#ffeb90')
 }
 const dots=[project(p)];
 for(const [i,s] of groups.entries()){
   if(!s[3])continue;
   const group=q.packs[i].filter(m=>m.alive);
   if(!group.length)continue;
   const color=group.some(m=>m.combat)?'#fff07d':s.patrol?'#ffae55':'#f87269';
   if(big){
     // 同组在总览上合并为一个点，取离中间最近的活怪。小地图仍显示每个实际脚点。
     const m=group[Math.floor(group.length/2)],a=project(plane(m));
     const gold=s.gold;
     dots.push(gold?[...a,3]:a);dot(...a,4.4,color,'#391415');
     if(gold)seaPatrolRing(c,...a,7.4);
     seaMap.hit.push([a,m])
   }else for(const m of group)dot(...project(plane(m)),2.1,color,'#4b1915')
 }
 for(const zone of seaBossZones){
   const i=q.bossGroups[zone],m=q.packs[i].find(e=>e.alive);
   if(!m)continue;
   const [a,b]=project(plane(m)),locked=zone===15&&!seaReady(q),r=big?8.6:5;
   dots.push([a,b]);if(big)seaMap.hit.push([[a,b],m]);
   c.save();c.translate(a,b);c.rotate(PI/4);
   c.fillStyle=locked?'#385659':m.combat?'#e43c2a':'#9f4125';c.fillRect(-r*.75,-r*.75,r*1.5,r*1.5);
   c.strokeStyle=locked?'#c9e3e5':'#ffe395';c.lineWidth=1.5;c.strokeRect(-r*.75,-r*.75,r*1.5,r*1.5);c.restore();
   dot(a,b,big?3.6:2,locked?'#b4d4d6':'#ffde89','#532518')
 }
 if(big){
   const labels=[],size=w>470?12:10;
   for(const [i,r] of rooms.entries()){
     const isBoss=TW_BOSS_STAGE[r.zone],cleared=isBoss&&seaDown(q,r.zone);
     const [a,b]=project(r.center),f=isBoss?size+1:size;
     const name=isBoss?twBossName('liubo',r.zone):r.name;
     const fits=dy=>b+dy>y+f&&b+dy<y+h-5&&
       ![...dots,...labels].some(([X,Y,pad=0])=>Math.abs(X-a)<f*2.8+pad&&Math.abs(Y-b-dy+f*.35)<f+3+pad);
     const off=(isBoss?[24,-18,37,-32]:[3,-12,22,-26,36]).find(fits)??-12;
     labels.push([a,b+off-f*.35]);
     txt(c,name,a,b+off,'600 '+f+'px '+FONTS,cleared?'#86dac3':isBoss?'#ffe29d':q.discovered.has(i)?'#fff2c2':'#e1e5d6','center',3.5)
   }
 }
 for(const u of g.party)if(u.alive&&u!==g.player)dot(...project(plane(u)),big?2.4:1.8,'#a3ede4');
 khMendBotDot(c,g,o=>project(plane(o)),big);
 dot(...project(p),big?5.5:4,'#48ebdf','#fffde2');
 c.restore();rr(c,x,y,w,h,6);c.strokeStyle='#cfba8c';c.lineWidth=1.2;c.stroke()
}
twMini=function(c,g,big){
 const m=HUD.map,q=g.tw;
 c.save();
 if(!big){
   seaAtlas(c,g,m.x,m.y,m.w,m.h,false);
   txt(c,liuboPhase(g),m.x+5,m.y+15,'bold 11px '+FONTS,'#cbf8ff','left',3);
   txt(c,rooms[q.where].name,m.x+m.w/2,m.y+m.h-5,'600 11px '+FONTS,'#fff5d3','center',3.5);
   c.restore();return
 }
 const side=166,gap=14,ratio=XW/XH,h=Math.min(LH-68,(LW-side-gap*4-SAFE.l-SAFE.r)/ratio),w=h*ratio;
 const x=(LW-w-side-gap)/2,y=(LH-h)/2+9,rx=x+w+gap;
 seaMap={x,y,w,h,rx,hit:[]};
 c.fillStyle='#051414c9';c.fillRect(0,0,LW,LH);
 rr(c,x-10,y-36,w+side+gap+20,h+50,11);c.fillStyle='#101e20fa';c.fill();c.strokeStyle='#998969';c.lineWidth=1.4;c.stroke();
 txt(c,'流波海墟',x+3,y-13,'bold 17px '+FONTS,'#f6dea8','left',1);
 txt(c,'已发现 '+q.discovered.size+' / '+rooms.length,x+85,y-13,'12px '+FONTS,'#c5d3c7','left',1);
 if(w>320)txt(c,liuboPhase(g)+'  ·  深水可游',x+w-3,y-13,'600 12px '+FONTS,'#9ee9f7','right',1);
 txt(c,g.tk.lite?'怎么走':'试玩说明',rx+4,y-13,'bold 13px '+FONTS,'#e7c98e','left',1);
 txt(c,'关闭  ×',rx+side-4,y-13,'bold 14px '+FONTS,'#f4e5c2','right',1);
 seaAtlas(c,g,x,y,w,h,true);
 const line=(s,Y,col='#d0dbd3',size=12)=>txt(c,s,rx+4,y+Y,'600 '+size+'px '+FONTS,col,'left',1);
 const small=h<281,dy=small?29:34,top=small?44:54;
 const lite=g.tk.lite,wins=seaBossZones.filter(z=>seaDown(q,z)).length;
 line(lite?'首领  '+wins+'/3':'镇压  '+g.tk.sup/100+'%',18,'#92ebca',15);
 txt(c,'已清 '+seaCount(q)+' 组',rx+side-5,y+17,'12px '+FONTS,'#c8d7cf','right',1);
 c.fillStyle='#334342';c.fillRect(rx+4,y+27,side-10,4);c.fillStyle='#77c5a0';c.fillRect(rx+4,y+27,(side-10)*(lite?wins/3:g.tk.sup/KS_NEED),4);
 for(const [j,z] of seaBossZones.entries()){
   const down=seaDown(q,z),lock=z===15&&!seaReady(q),Y=y+top+j*dy;
   rr(c,rx+1,Y-6,side-4,dy-4,5);c.fillStyle=down?'#1a3932':lock?'#233435':'#39372e';c.fill();
   line((down?'✓  ':'◆  ')+twBossName('liubo',z),Y-y+dy*.5-3,down?'#94d8bb':lock?'#b7c6c3':'#ffe0a0',13);
   txt(c,down?'已击败':lock?'沉睡中':q.activeBoss===q.bossGroups[z]?'交战中':'前往 ›',rx+side-10,Y+dy*.5-3,'12px '+FONTS,'#e2dcca','right',1)
 }
 seaMap.top=y+top-6;seaMap.dy=dy;
 const b=top+dy*3;
 const gold=g.tk.lv>=10,compact=gold&&h<b+108;
 line('●  驻守',b+12,'#ff958d');txt(c,'●  巡逻',rx+(compact?53:88),y+b+12,'600 12px '+FONTS,'#ffb980','left',1);
 if(gold){
   const X=rx+(compact?111:12),Y=y+b+(compact?8:29);
   seaPatrolRing(c,X,Y,5.6);
   txt(c,compact?'19%':'头领巡队  ·  镇压 19%',X+11,Y+4,'600 12px '+FONTS,'#ffdf76','left',1)
 }
 if(h>b+98)line((lite?'':'用时 '+ksMMSS(ksTime(g))+'   ')+'倒地 '+g.tk.deaths+' 次',b+(gold&&!compact?56:37));
 if(h>b+58)line(seaDown(q,15)?lite?'打通了':'清理附近怪群补足镇压':seaReady(q)?'主动出手唤醒鲲':'先胜夔、大蟹',h-27,'#fae9c3');
 if(h>b+35)line('点地寻路  ·  点怪出手',h-6,'#b0cbc1');c.restore()
};
twMapTap=function(p){
 const r=seaMap;
 HUD.mapBig=false;
 if(!r)return true;
 if(p.x>=r.rx-5&&p.x<r.rx+90&&p.y>=r.y-36&&p.y<r.y){jadeHelp();return true}
 const go=m=>{
   if(xiongCanPull(G,m))xiongTarget(m);
   else if(m.mob==='kun'&&!seaReady(G.tw))toast('先击败夔与大蟹，蓝渊可以穿过');
   else toast('请先结束当前首领战')
 };
 if(p.x>=r.rx&&p.x<=r.rx+166&&p.y>=r.top&&p.y<r.top+3*r.dy){
   const z=seaBossZones[Math.floor((p.y-r.top)/r.dy)];
   const i=G.tw.bossGroups[z],boss=G.tw.packs[i].find(m=>m.alive);
   if(boss)go(boss);else xiongWalkTo(G,groups[i][1],groups[i][2]);
 }else if(p.x>=r.x&&p.x<=r.x+r.w&&p.y>=r.y&&p.y<=r.y+r.h){
   let target,nearest=10;
   for(const [[x,y],m] of r.hit){
     const d=Math.hypot(p.x-x,p.y-y);
     if(d<nearest){nearest=d;target=m}
   }
   if(target?.alive)go(target);
   else xiongWalkTo(G,XL+(p.x-r.x)/r.w*XW,XT+(p.y-r.y)/r.h*XH)
 }
 return true
};
