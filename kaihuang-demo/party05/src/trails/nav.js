// 战场和导航共用 plane 坐标，以玩家为中心等比缩放，不随朝向转动。
let twMapButtons=[];
// 首领画像和地名分开命中。查看手册不取消已选目的地，已清理的房间仍可查。
function twGuidePin(g,zone,cx,cy,w=36,h=36){
 const boss=DUNGEON[g.dgId].stages[TW_BOSS_STAGE[zone]]?.boss;
 if(boss)twMapButtons.push({id:'guide',boss,x:cx-w/2,y:cy-h/2,w,h})
}
function twRadarProject(x,y,anchorX,anchorY,w,h){
 const k=Math.min(w/96,h/74)/21;
 return [(x-anchorX)*k,(y-anchorY)*k]
}
function twDisc(c,x,y,r,fill,edge,line=1){
 c.beginPath();c.arc(x,y,r,0,TAU);
 if(fill){c.fillStyle=fill;c.fill()}
 if(edge){c.strokeStyle=edge;c.lineWidth=line;c.stroke()}
}
function twRadar(c,g,x,y,w,h,big){
 const q=g.tw,[px,py]=plane(g.player),cx=x+w/2,cy=y+h/2,z=big?1.7:1;
 const point=([a,b])=>{
   const [dx,dy]=twRadarProject(a,b,px,py,w,h);
   return [cx+dx,cy+dy]
 };
 const [right,bottom]=twRadarProject(px+1,py+1,px,py,w,h);
 const rx=w/(2*right),ry=h/(2*bottom);
 c.save();rr(c,x+1,y+1,w-2,h-2,big?7:5);c.clip();
 // 先画轮廓再填色，重叠的行走多边形之间不显示内缝。
 const open=[],closed=[];
 for(let i=0;i<footprints.length;i++){
   const f=footprints[i];
   if(f.r<px-rx||f.l>px+rx||f.b<py-ry||f.a>py+ry)continue;
   (i<=q.last?open:closed).push(f.v.map(point))
 }
 for(const [list,edge,fill] of [[closed,'#46526a','#212d41'],[open,'#86b4b1','#284852']]){
   c.beginPath();
   for(const v of list){c.moveTo(...v[0]);for(let i=1;i<v.length;i++)c.lineTo(...v[i]);c.closePath()}
   c.strokeStyle=edge;c.lineWidth=1.55*z;c.stroke();c.fillStyle=fill;c.fill()
 }
 const guide=twHeading(g),gold='#ffcf71',ring='#101421';
 if(guide){
   const end=point([guide.tx,guide.ty]);
   twPath(c,[[cx,cy],end],null,'#18222f',3*z);
   twPath(c,[[cx,cy],end],null,gold,1.45*z)
 }
 // 怪组用实际刷新位置。已清掉的组不会重新标成目标。
 for(let i=0;i<groups.length;i++){
   const stage=groups[i][0],[u,v]=point(twPackPoint(g,i));
   if(u<x-5||u>x+w+5||v<y-5||v>y+h+5)continue;
   const done=q.beaten[i],boss=!!TW_BOSS_STAGE[rooms[stage].zone];
   if(big&&boss&&u>=x&&u<=x+w&&v>=y&&v<=y+h)twGuidePin(g,rooms[stage].zone,u,v,29,29);
   if(done){twDisc(c,u,v,1.4*z,'#6eafa6',ring,.55*z);continue}
   if(i===q.next&&guide)twDisc(c,u,v,4.15*z,'#2e2926',gold,.85*z);
   const col=i===q.next?'#ff9b6f':groups[i].extra?'#93e0cc':q.skipped[i]?'#d8ac6c':'#c8786b';
   if(boss){const d=3.1*z;twPath(c,[[u,v-d],[u+d,v],[u,v+d],[u-d,v]],col,ring,.7*z)}
   else twDisc(c,u,v,2.15*z,col,ring,.65*z)
 }
 if(guide&&guide.distance>4){
   // 小地图的尖端始终沿实际下一步的方向，转弯处不直接指向隔墙目标。
   const d=clamp(guide.distance*right/z-5,8,13)*z;
   c.save();c.translate(cx,cy);c.rotate(guide.angle);
   twPath(c,[[d+3*z,0],[d-2.7*z,3.5*z],[d-1.3*z,0],[d-2.7*z,-3.5*z]],'#ffe395',ring,.7*z);
   c.restore()
 }
 twDisc(c,cx,cy,3.8*z,ring,gold,.95*z);
 twDisc(c,cx,cy,2.1*z,'#fff9df');
 c.restore()
}
// 右侧只列本局的路线进度。方向由左侧实景图给出，选路仍用原来的按钮。
function twItinerary(c,g,x,y,w,h,next){
 const row=h/rooms.length,here=g.tw.where;
 for(let i=0;i<rooms.length;i++){
   const r=rooms[i],cy=y+(i+.5)*row,boss=!!TW_BOSS_STAGE[r.zone];
   const done=g.ks?groups.every((s,j)=>s[0]!==i||s.extra||g.tw.beaten[j]):twLevelDone(g,i),me=i===here;
   const col=me?'#fff0bf':done?'#86c8bf':boss?'#f4a387':'#b5c2d3';
   if(me){rr(c,x,cy-row*.47,w,row*.94,4);c.fillStyle='#354241';c.fill()}
   txt(c,String(i+1).padStart(2,'0'),x+18,cy+4,'600 11px '+FONT,me?'#f7d389':'#8598a8','center',0);
   if(boss){
     const bh=Math.min(row-1,28);
     rr(c,x+29,cy-bh/2,w-56,bh,4);c.fillStyle=done?'#233e43':'#422f31';c.fill();
     const name=twBossName(g.dgId,r.zone);
     txt(c,name,x+37,cy+4.5,'bold 13px '+FONTS,done?'#9ed9c9':'#ffcd9e','left',1);
     txt(c,'›',x+w-37,cy+4.5,'bold 17px '+FONT,'#f5cc94','center',1);
     twGuidePin(g,r.zone,x+w/2,cy,w,Math.max(35,row))
   }else txt(c,r.name,x+37,cy+4,(me?'bold ':'')+'13px '+FONTS,col,'left',1);
   if(done)twPath(c,[[x+w-21,cy],[x+w-18,cy+3],[x+w-12,cy-3]],null,'#7fd7b8',1.65);
   else if(i===next)twDisc(c,x+w-16,cy,3.25,'#e8bd70',null)
 }
}
function twMini(c,g,big){
 const m=HUD.map,q=g.tw;
 c.save();c.lineJoin=c.lineCap='round';
 if(!big){
   rr(c,m.x,m.y,m.w,m.h,6);c.fillStyle='#0e1523ee';c.fill();c.strokeStyle='#aa966d';c.lineWidth=1;c.stroke();
   twRadar(c,g,m.x,m.y,m.w,m.h,false);
   if(!g.ks){
     const label=rooms[q.where].name+'  '+g.five.done+'/'+groups.length;
     txt(c,label,m.x+m.w/2,m.y+m.h+14,'600 11px '+FONTS,'#ffebbf','center',3)
   }
   c.restore();return
 }
 const active=rooms.map(r=>r.zone),next=groups[q.next]?.[0]??active.length;
 const l=Math.max(10,SAFE.l||0),r=Math.max(10,SAFE.r||0),bottom=Math.max(10,SAFE.b||0);
 const w=Math.min(LW-l-r,840),h=Math.min(LH-10-bottom,Math.max(365,w*.42+90)),x=l+(LW-l-r-w)/2,y=10+(LH-10-bottom-h)/2;
 twMapButtons=[];c.fillStyle='#060a14ad';c.fillRect(0,0,LW,LH);
 rr(c,x,y,w,h,10);c.fillStyle='#101827fa';c.fill();c.strokeStyle='#aa966d';c.lineWidth=1;c.stroke();
 for(const [id,full,label,X] of [['near',false,'附近',x+9],['all',true,'全图',x+71]]){
   const on=full===!!q.overview;
   twMapButtons.push({id:on?'stay':'toggle',x:X,y:y+1,w:61,h:36});
   if(on){rr(c,X,y+6,60,26,4);c.fillStyle='#384342';c.fill();twPath(c,[[X+6,y+32],[X+54,y+32]],null,'#f6c77c',1.8)}
   txt(c,label,X+30,y+24,'bold 15px '+FONTS,on?'#ffe1a4':'#cdd5e0','center',1)
 }
 txt(c,(q.overview?twRealmName()+'  ·  ':'')+rooms[q.where].name,x+w/2,y+24,'bold 15px '+FONTS,'#fbedc6','center',1);
 txt(c,g.ks?'镇压 '+Math.round(g.ks.sup/100)+'%':'进度 '+g.five.done+'/'+groups.length,x+w-47,y+24,'600 14px '+FONT,'#71d3c7','right',1);
 twMapButtons.push({id:'close',x:x+w-38,y,w:38,h:36});
 for(const k of [-1,1])twPath(c,[[x+w-26,y+18-5*k],[x+w-16,y+18+5*k]],null,'#e6d8bc',1.85);
 for(const Y of [y+37,y+h-53])twPath(c,[[x+12,Y],[x+w-12,Y]],null,'#695939',.9);
 const side=clamp(w*.31,129,174),field=w-side-38;
 if(q.overview){
   const hits=twOverview(c,g,x+1,y+38,w-2,h-92);
   if(g.ks&&twCanChange(g))for(const a of hits)twMapButtons.push({...a,id:'room'});
 }else{
   rr(c,x+12,y+43,field,h-119,7);c.fillStyle='#0b1220';c.fill();c.strokeStyle='#334253';c.stroke();
   twRadar(c,g,x+12,y+43,field,h-119,true);
   twItinerary(c,g,x+w-side-13,y+42,side,h-117,next);
   txt(c,'点首领看攻略',x+w-side/2-13,y+h-60,'600 12px '+FONTS,'#ffcf93','center',1)
 }
 const button=(id,X,width,title,main)=>{
   const b={id,x:X,y:y+h-44,w:width,h:34};twMapButtons.push(b);
   rr(c,b.x,b.y,b.w,b.h,5);c.fillStyle=main?'#783827':'#273244';c.fill();c.strokeStyle=main?'#e0b47a':'#a49673';c.lineWidth=1;c.stroke();
   txt(c,title,b.x+b.w/2,b.y+22,'bold 14px '+FONTS,main?'#ffebbf':'#e3d5b5','center',1)
 };
 let note=q.overview?(w<660?'点首领看攻略':'点首领看攻略 · 点地名选路'):'跳怪不计镇压，二王后的两个区域可补 20%';
 if(!g.ks){
   const walk=twCanChange(g)&&!g.auto;
   note=g.pull?'交战中':next!==q.where?'下一站 · '+rooms[next].name:g.boss?'击败'+twBossName(g.dgId,active[next]):'清理守卫';
   const label=!walk?'返回':next!==q.where?'自动寻路':g.tank===g.player?'上前开怪':'坦克开怪';
   button(walk?'walk':'close',q.overview?x+w-147:x+w/2-67,134,label,walk)
 }else if(!twCanChange(g)){
   note=twBlast(g)?'等待炸开裂墙':g.pull?'交战中，脱战后可跳怪':'';
   button('close',q.overview?x+w-147:x+w/2-67,134,'返回',false)
 }else{
   const pick=q.overview?q.selectedRoom:null,valid=pick!=null&&twRoomGoal(g,pick)>=0;
   if(pick!=null){
     if(valid){
       const aim=twRoomGoal(g,pick),losing=groups.reduce((v,s,i)=>v+(i<aim&&!s.extra&&!q.beaten[i]&&!q.skipped[i]?s[3]:0),0);
       note='前往'+rooms[pick].name+(losing?' · 将绕过 '+losing/100+'% 镇压':' · '+(groups[aim].extra?'补足镇压':'沿路寻怪'))
     }else note=pick>q.front?twStatus(g):'此区域已清理'
   }else if(groups[q.next].extra||q.skipped[q.next]){
     note='镇压还差 '+(10000-g.ks.sup)/100+'% · '+(groups[q.next].extra?'前往侧翼补怪':'返回漏掉的怪组')
   }else if(twRequired(q.next))note=active[next]===9?'引并封撞开裂墙后通行':'首领战不可跳过';
   const opts=[];
   if(!twLocked(g,'b')||!twLocked(g,'a'))opts.push(['route',88,'选路线']);
   if(twCanSkip(g)&&pick==null)opts.push(['skip',93,'跳过这组']);
   const challenge=TW_BOSS_STAGE[active[next]]?'挑战'+twBossName(g.dgId,active[next]):groups[q.next].extra||q.skipped[q.next]?'前往补怪':'前往下一组';
   if(valid)opts.push(['walk',139,'前往'+rooms[pick].name,true]);
   else if(pick!=null)opts.push(['clear',119,'取消选择']);
   else if(!g.auto)opts.push(['walk',138,next===q.where?challenge:'前往'+rooms[next].name,true]);
   else opts.push(['close',109,'返回战斗',true]);
   const remaining=w-opts.reduce((v,t)=>v+t[1],0)-9*(opts.length-1);
   let left=x+(q.overview?remaining-13:remaining/2);
   for(const [id,width,title,main] of opts){button(id,left,width,title,main);left+=width+9}
 }
 if(q.overview&&!g.ks)note='点首领看攻略  ·  '+note;
 if(q.overview)txt(c,note,x+16,y+h-22,'600 13px '+FONTS,'#e6d9bd','left',1);
 else txt(c,note,x+w/2,y+h-60,'12px '+FONTS,'#d3cbb6','center',1);
 c.restore()
}
function twMapHit(p){
 return twMapButtons.find(b=>p.x>=b.x&&p.x<=b.x+b.w&&p.y>=b.y&&p.y<=b.y+b.h)
}
function twGuideUp(r,e){
 if(e.type!=='pointerup'||r.cancel||!G?.tw||!HUD.mapBig||!live())return;
 const p=toLog(e);
 if(Math.hypot(p.x-r.x,p.y-r.y)<=13&&twMapHit(p)?.boss===r.boss)khMapGuideOpen(G,r.boss)
}
function twMapTap(p,e){
 const b=twMapHit(p);
 if(!G)return false;
 if(b?.id==='guide'){
   if(!e)return khMapGuideOpen(G,b.boss);
   PT.set(e.pointerId,{role:'twGuide',x:p.x,y:p.y,boss:b.boss});
   try{CV.setPointerCapture(e.pointerId)}catch{}
   return true
 }
 twMapButtons=[];
 if(b?.id==='stay')return true;
 const q=G.tw,chosen=q.selectedRoom;q.selectedRoom=null;
 if(!b)return false;
 if(b.id==='toggle'){q.overview=!q.overview;return true}
 if(!twCanChange(G))return false;
 if(b.id==='room'){q.selectedRoom=chosen===b.room?null:b.room;return true}
 if(b.id==='clear')return true;
 if(b.id==='route'&&(!twLocked(G,'a')||!twLocked(G,'b')))twPanel('route');
 if(b.id==='skip')twSkip(G);
 if(b.id==='walk'){
   if(chosen!=null&&q.overview)twSelectRoom(G,chosen);
   else if(!G.auto)twAct()
 }
 return false
}
