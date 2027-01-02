/* 十人团本 · 领队地图。地图只指定目的地，实际移动与跟随继续走 navTo，不写移动输入或目标。 */
const NT_ATLAS_INFO = [
  '', '盘查官与铁卫守在桥头。', '桥面狭窄，留意石翼的击退。', '穿过猎场，击败狼王后两翼开放。',
  '支线 · 地下当铺', '清掉西北酒窖的守军，可从后厨进入宴会厅。', '伯爵倒下后，沿花园前往工坊。',
  '支线 · 园丁藏起的旧王碑', '穿过工坊就是千镜宫。', '清掉西翼后可走近路。',
  '军营连接集市与马厩。', '躲开亮道，破门后松开摇杆跟骑过桥。', '靠近运棺车同行，可从侧门绕过守军。',
  '留意护卫身后的修女。', '清掉东翼后可走近路。', '支线 · 王室宝库', '在王座下方开打，击败伪王后等吊桥落稳。', '穿过吊桥，迎战永夜黑龙。'
];
const NT_ATLAS_SIDE = {
  4:['tax','去集市西南角的地下当铺，驱逐税吏。'],
  7:['stele','绕过喷泉，到花园西北角寻找旧王碑。'],
  15:['vault','到禁卫区东北角，挑战宝库守卫。']
};
const NT_ATLAS_PATHS = [[1,2,3,4],[4,5,6,7,8,9],[4,10,11,12,13,14],[5,15],[10,15,16,17]];
function khHasAtlas(g){return !!g&&(g.dgId==='night'||!!g.khLand||!!g.ydRaid)}
function ntAtlasHere(g){
  if(g.khLand)return khLandAt(g.map,g.player.x,g.player.y);
  return ntZoneAt(g.map,g.player.x,g.player.y);
}
function ntAtlasLock(g,z){
  if(g.khLand)return khLandLock(g,z);
  if(!ntRegionOpen(g,z.reg)){
    if(!g.gates[1])return '击败蚀月狼王，开放东西两翼';
    if(!g.gates[2]&&!g.gates[3])return '清完东西两翼，王宫才会开放';
    return '先清完'+(g.gates[2]?'东翼':'西翼')+'的首领';
  }
  const b=z.boss&&g.bossU.find(e=>e.alive&&e.mob===z.boss);
  if(b&&!ntUnlocked(g,b)){
    const prev=g.bossU.find(e=>e.alive&&e.arena.reg===z.reg&&e.arena.o<b.arena.o);
    return '先击败'+MOB[prev.mob].n+(z.id===17?'，放下吊桥':'');
  }
  for(const a of g.map.barriers){
    if(a.reg===z.reg&&(z.x-a.x)*a.dir>0&&g.bossU.some(e=>e.alive&&e.mob===a.boss))
      return '先击败'+MOB[a.boss].n;
  }
  return '';
}
function ntAtlasBusy(g){
  return !khHasAtlas(g)||!!g.crownTransfer||g.state!=='play'||!g.player.alive||g.player.swal>0||g.seal||raidFighting(g);
}
function ntAtlasClose(){
  HUD.mapBig=false;HUD.ntAtlas=null;
}
function ntAtlasStop(g,msg){
  if(!g?.ntRoute)return;
  g.ntRoute=null;
  g.player.mx=g.player.my=0;
  if(msg&&g===G)toast(msg,'ntRoute');
}
function ntAtlasGoal(g,z){
  const p=g.player,s=z.spot;
  const target=g.khLand&&s&&!khLandFlags(g)[s.key];
  const [x,y]=target?[s.x,s.y]:z.nav;
  const lock=ntAtlasLock(g,z);
  // 靠近首领时给玩家留出集合和手动开怪的距离。
  const boss=z.boss&&g.bossU.find(e=>e.alive&&e.mob===z.boss);
  const stop=target?110:boss?(g.map.cragWays?270:g.khLand?370:360):48;
  const near=len2(x-p.x,y-p.y)<=stop;
  const available=!near&&!lock&&!ntAtlasBusy(g)&&!g.input.pull&&!p.cast&&!p.dash&&!p.kb&&!(p.stun>0);
  return {x,y,stop,near,lock,available};
}
function ntAtlasStart(g,z){
  if(g.map?.zones?.[z.id-1]!==z)return false;
  const {x,y,stop,available}=ntAtlasGoal(g,z);
  if(!available)return false;
  g.ntRoute={zone:z,x,y,stop,fromX:g.player.x,fromY:g.player.y,check:g.t+1.5};
  return true;
}
function ntAtlasInput(g){
  if(!g.ntRoute&&!(g===G&&HUD.mapBig))return;
  const i=g.input;
  if(i.mx||i.my||i.press.length||i.pot||i.cycle||i.target||i.ftarget>=0||i.pull||
      g===G&&JOY.on||ntAtlasBusy(g)){
    ntAtlasStop(g);
    if(g===G&&HUD.mapBig)ntAtlasClose();
  }
}
function ntAtlasWalk(g){
  const r=g.ntRoute,p=g.player;
  if(g.map?.zones?.[r.zone.id-1]!==r.zone||ntAtlasBusy(g)||p.dash||p.kb||p.stun>0||p.cast){
    ntAtlasStop(g);return;
  }
  if(navTo(g,p,r.x,r.y,r.stop)){ntAtlasStop(g,'已抵达'+r.zone.n);return}
  // 只预警迎面接近的怪。玩家往回跑时，背后的怪物不能让撤离陷入反复中断。
  const reg=regionAt(g.map,p.x,p.y);
  for(const e of g.units){
    if(!e.pk||!e.alive||e.reset||e.pk.reg!==reg?.id)continue;
    const dx=e.x-p.x,dy=e.y-p.y;
    if(dx*p.mx+dy*p.my>0&&len2(dx,dy)<e.aggro+52&&(!e.pk.life||ntLifeCanEngage(g,e))&&(!e.pk.land||khLandCanEngage(g,e))){
      ntAtlasStop(g,'前方有敌人，已停下');return;
    }
  }
  if(g.t>=r.check){
    if(len2(p.x-r.fromX,p.y-r.fromY)<18){ntAtlasStop(g,'道路受阻，已停下');return}
    r.fromX=p.x;r.fromY=p.y;r.check=g.t+1.5;
  }
  g.khRegrouping=false;
}
function ntAtlasTick(g){
  if(!g.ntRoute&&!(g===G&&HUD.mapBig))return;
  if(ntAtlasBusy(g)){
    ntAtlasStop(g);
    if(g===G&&HUD.mapBig)ntAtlasClose();
  }
}
/* 整张图与触点共用同一套坐标。四片城区保持实际方位，小屏给每区至少约 48 × 80 的触摸区域。 */
function ntAtlasLayout(g){
  if(khDistrict.active(g))return khDistrict.layout(g);
  if(khAtlasSheet(g))return khAtlasViewport(g);
  if(g.khLand)return khLandChartLayout(g);
  const w=Math.min(954,LW-SAFE.l-SAFE.r-18),h=Math.min(468,LH-SAFE.b-16);
  const x=SAFE.l+(LW-SAFE.l-SAFE.r-w)/2,y=(LH-SAFE.b-h)/2;
  const top=y+46,bottom=y+h-81,left=x+9,span=w-18;
  const points=g.map.zones.map(z=>{
    const cx=left+(.5+z.x/g.map.w)*span;
    const dy=(bottom-top)/2,cy=top+(z.y<0?.5:1.5)*dy;
    const width=z.w/g.map.w*span;
    return {z,x:cx-width/2+1,y:cy-dy/2+4,w:width-2,h:dy-8,cx,cy:cy-12};
  });
  return {x,y,w,h,top,bottom,points,
    close:{x:x+w-49,y:y+1,w:47,h:43},
    action:{x:x+w-142,y:bottom+16,w:128,h:49}};
}
function ntAtlasOpen(g){
  if(ntAtlasBusy(g)){toast('脱战后可展开团本地图','ntMap');return}
  if(JOY.on)return;
  if(g.ydRaid){
    khReleaseControls();
    g.ydMapReg=g.ydMapMode=g.ydAtlas=g.ydMapHint=null;
  }
  khDistrict.reset(g);
  HUD.mapBig=true;
  HUD.ntAtlas=g.ydRaid?{yd:true}:{id:g.ntRoute?.zone.id||ntAtlasHere(g)?.id||1};
  if(g.ydRaid)g.ydMapMode="zone";else if(khAtlasSheet(g))HUD.ntAtlas.mode="region";
  sfx('open');
}
// 关闭叉下方是菜单，确认按钮下方是技能栏。只拦住相同位置的第二次点击，开战立即放行。
function ntAtlasRepeat(g,p){
  const q=g.ntAtlasTap;
  return q&&g.t<q.until&&Math.hypot(p.x-q.x,p.y-q.y)<24&&!ntAtlasBusy(g);
}
function ntAtlasHit(g,p){
  if(g.ydRaid)return ydAtlasHit(g,p);
  const m=ntAtlasLayout(g);
  if(m.district)return khDistrict.hit(m,p);
  const hit=b=>p.x>=b.x&&p.x<=b.x+b.w&&p.y>=b.y&&p.y<=b.y+b.h;
  if(hit(m.close)||!hit(m))return 'close';
  if(hit(m.action))return 'go';
  if(m.sheet)return khAtlasTarget(m,hit);
  const point=m.points.find(hit);
  if(!point)return;
  // 王冠和首领名查资料，点下面的地名（天倾为左半边）仍然直接选路。
  const {z,cx,cy}=point;
  const onBoss=g.khLand?Math.abs(p.y-cy)<=21&&p.x>=cx-7&&p.x<=cx+86:
    p.y>=cy-46&&p.y<=cy+15;
  return z.boss&&onBoss?'guide:'+z.id:z.id;
}
function ntAtlasDown(g,p,e){
  const hit=ntAtlasHit(g,p);
  for(const q of PT.values())if(q.role==='ntMap'){q.cancel=true;return}
  if(!hit||!HUD.ntAtlas)return;
  // 缩放期间地名和首领还未落定，只响应顶部换页或关闭。
  if(khDistrict.zooming(g)&&!['all','near','zone','close','view:region','view:all','view:near'].includes(hit))return;
  PT.set(e.pointerId,{role:'ntMap',x:p.x,y:p.y,hit,view:HUD.ntAtlas});
  try{CV.setPointerCapture(e.pointerId)}catch{}
}
function ntAtlasUp(r,e){
  if(!live()||!HUD.mapBig||!HUD.ntAtlas||r.view!==HUD.ntAtlas||r.cancel||
      e.type==='pointercancel'||e.type==='lostpointercapture'||!Number.isFinite(e.clientX))return;
  const p=toLog(e);
  if(Math.hypot(p.x-r.x,p.y-r.y)>13||ntAtlasHit(G,p)!==r.hit)return;
  if(ntAtlasBusy(G)){ntAtlasClose();return}
  if(khDistrict.active(G))khDistrict.turnPage(G,r.hit,p);
  if(G.ydRaid){
    ydAtlasDown(G,p);
    if(!HUD.mapBig){
      G.ntAtlasTap={x:p.x,y:p.y,until:G.t+.23};
      ntAtlasClose();sfx('click',.6)
    }
    return
  }
  if(typeof r.hit==='number'){HUD.ntAtlas={...r.view,id:r.hit};sfx('click',.5);return}
  if(r.hit.startsWith('view:')||r.hit.startsWith('region:')){
    khAtlasSwitch(G,r);sfx('click',.5);return
  }
  if(r.hit.startsWith('guide:')){
    const id=Number(r.hit.slice(6));
    HUD.ntAtlas={...r.view,id};
    return khMapGuideOpen(G,G.map.zones[id-1].boss)
  }
  if(r.hit==='go'){
    const z=G.map.zones[r.view.id-1];
    if(G.ntRoute?.zone===z)ntAtlasStop(G);
    else if(!ntAtlasStart(G,z))return;
  }
  G.ntAtlasTap={x:p.x,y:p.y,until:G.t+.23};
  ntAtlasClose();sfx('click',r.hit==='go'?.7:.6);
}
// 地图上的点是分区中心。总览按东西两翼的真实方位连线，缩略图直接投影世界坐标。
// 地上的指路光带跟着镜头走，每帧都要画，和右上角的小地图分开
function ntAtlasGuide(c,g){
  if(HUD.mapBig||g.ntRoute||g.dgId!=='night')return;
  const z=VIEW.z;
  c.save();c.textBaseline='middle';c.lineCap=c.lineJoin='round';c.translate(LW/2+CAM.sx-CAM.x*z,LH/2+CAM.sy-CAM.y*z*KY);c.scale(z,z*KY);
  ntCourt.guide(c,g);c.restore();
}
function ntAtlasDraw(c,g,m,big){
  const M=g.map,here=ntAtlasHere(g),p=g.player;
  const gold='#f1cd89',aqua='#80e3d3',cream='#f3e8d0',dim='#adb5c3';
  const alive=z=>z.boss&&g.bossU.some(e=>e.alive&&e.mob===z.boss);
  function box(x,y,w,h,r,color,edge,th=1){
    rr(c,x,y,w,h,r);c.fillStyle=color;c.fill();
    if(edge){c.strokeStyle=edge;c.lineWidth=th;c.stroke()}
  }
  function dot(x,y,r,color,edge,th=1){
    c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=color;c.fill();
    if(edge){c.strokeStyle=edge;c.lineWidth=th;c.stroke()}
  }
  function text(s,x,y,size,fill,align='center',limit=LW){
    c.fillStyle=fill;c.textAlign=align;c.font='600 '+size+'px '+FONT;c.fillText(s,x,y,limit);
  }
  c.save();c.textBaseline='middle';c.lineCap=c.lineJoin='round';
  if(!big&&!HUD.miniStill)ntAtlasGuide(c,g);
  if(khAtlasSheet(g)){
    khAtlasPaint(c,g,m,big,here,box,dot,text);
    c.restore();return
  }
  if(!big){
    const X=x=>m.x+3+(x/M.w+.5)*(m.w-6),Y=y=>m.y+2+(y/M.h+.5)*(m.h-16);
    box(m.x-3,m.y-3,m.w+6,m.h+6,4,'#0d1220f5','#927650',1.4);
    for(const r of M.regions){
      c.fillStyle=(g.khLand?(r.id===1||g.gates[r.id-1]):ntRegionOpen(g,r.id))?r.id===here?.reg?'#24414a':'#303644':'#191e2b';
      c.fillRect(X(r.x0),Y(r.y0),X(r.x1)-X(r.x0)-1,Y(r.y1)-Y(r.y0)-1);
    }
    if(g.khLand){
      for(const [a,b] of khLandLinks(g)){
        c.beginPath();c.moveTo(X(a.x),Y(a.y));c.lineTo(X(b.x),Y(b.y));
        c.strokeStyle='#7f735e';c.lineWidth=1.15;c.stroke();
      }
      for(const s of M.spots)if(!khLandFlags(g)[s.key]&&!khLandLock(g,M.zones[s.id-1]))
        dot(X(s.x),Y(s.y),2.2,gold,'#17121a');
    }else for(const path of M.roads){
      c.beginPath();for(const [x,y] of path)c.lineTo(X(x),Y(y));
      c.strokeStyle='#7f735e';c.lineWidth=1.35;c.stroke();
    }
    for(const w of M.walls){
      const a=w.gate;if(!a)continue;
      dot(X(w.a==='h'?a.c:w.at),Y(w.a==='h'?w.at:a.c),1.8,(g.khLand?g.gates[a.r]:ntGateOpen(g,a))?aqua:'#dd7761','#141827');
    }
    for(const a of M.arenas){
      const b=g.bossU.find(e=>e.alive&&e.arena===a);
      dot(X(a.x),Y(a.y),2.5,!b?'#628b82':(g.khLand?!khLandLock(g,M.zones.find(v=>v.boss===a.boss)):ntUnlocked(g,b))?'#ffac87':'#815965','#161626');
    }
    for(const u of g.party)if(u.alive&&u!==p)dot(X(u.x),Y(u.y),1,'#74d1b0');
    khMendBotDot(c,g,o=>[X(o.x),Y(o.y)]);
    if(g.ntRoute)dot(X(g.ntRoute.x),Y(g.ntRoute.y),3.7,'#6f5025',gold,1.4);
    dot(X(p.x),Y(p.y),3,'#fff6d9','#0f1826',1.4);
    text((g.heroic?'英雄 · ':'')+(here?.n||g.region.n),m.x+m.w/2,m.y+m.h-5,10,cream,'center',m.w-2);
    if(g.ntRoute){
      box(m.x-3,m.y+m.h+7,m.w+6,19,4,'#101d24eb','#597e76');
      text('前往 '+g.ntRoute.zone.n,m.x+m.w/2,m.y+m.h+17,10.5,aqua,'center',m.w-4);
    }
    c.restore();return;
  }
  if(g.khLand){khLandChart(c,g,here,box,dot,text);c.restore();return}
  const L=ntAtlasLayout(g),{x,y,w,h,top,bottom,points,action:A}=L;
  const focus=points[(HUD.ntAtlas?.id||here?.id||1)-1].z;
  const boss=focus.boss,target=g.ntRoute?.zone===focus;
  const {lock,near,available}=ntAtlasGoal(g,focus);
  const side=NT_ATLAS_SIDE[focus.id],flags=ntLifeFlags(g);
  c.fillStyle='#060810cd';c.fillRect(0,0,LW,LH);
  box(x,y,w,h,9,'#121723','#9f8056',1.6);
  box(x+1,top,w-2,bottom-top,0,'#0c101c');
  const half=x+w/2,mid=(top+bottom)/2;
  for(const [i,reg] of M.regions.entries()){
    const a=i<2?x+7:half+2,b=reg.y0<0?top+4:mid+2;
    box(a,b,w/2-9,mid-top-6,5,['#17262d','#291e2d','#1d2031','#2c2526'][i]);
  }
  text('永夜王庭',x+16,y+23,18,gold,'left');
  text((g.heroic?'英雄':'普通')+'  ·  首领 '+(8-g.bossU.filter(u=>u.alive).length)+'/8',x+106,y+24,13,cream,'left');
  if(w>=565){
    const hx=x+w/2-37,hy=y+24;
    c.beginPath();c.moveTo(hx-6,hy+4);c.lineTo(hx-8,hy-4);c.lineTo(hx-3,hy-1);
    c.lineTo(hx,hy-6);c.lineTo(hx+3,hy-1);c.lineTo(hx+8,hy-4);c.lineTo(hx+6,hy+4);c.closePath();
    c.fillStyle='#ffac7d';c.fill();
    text('点首领看攻略',hx+12,hy,12,cream,'left');if(w>=704){text('◆',hx+98,hy,12,gold);text('支线',hx+109,hy,12,dim,'left')}
  }
  text('所在  '+(here?.n||g.region.n),x+w-61,y+24,13,aqua,'right',w-305);
  const ex=x+w-25,ey=y+23;
  dot(ex,ey,14,'#282630','#7f694f');
  c.strokeStyle=cream;c.lineWidth=1.85;c.beginPath();
  for(const s of [-1,1]){c.moveTo(ex-5,ey-5*s);c.lineTo(ex+5,ey+5*s)}c.stroke();
  const locks=points.map(pt=>ntAtlasLock(g,pt.z));
  for(const path of NT_ATLAS_PATHS)for(let i=1;i<path.length;i++){
    const a=points[path[i-1]-1],b=points[path[i]-1],locked=locks[a.z.id-1]||locks[b.z.id-1];
    c.beginPath();c.moveTo(a.cx,a.cy);
    if(a.z.reg!==b.z.reg&&a.cy!==b.cy){
      // 门线错开本区名字，从两翼标志旁穿过。
      const bend=half+(a.z.x<0?-1:1)*6;
      c.lineTo(bend,a.cy-19);c.lineTo(bend,b.cy+17);
    }
    c.lineTo(b.cx,b.cy);c.lineWidth=locked?1.7:3.1;c.strokeStyle=locked?'#635963':'#b99d6c';
    if(locked)c.setLineDash([3.3,4]);c.stroke();c.setLineDash([]);
  }
  for(const pt of points){
    const {z,cx,cy}=pt,id=z.id,on=focus===z,me=id===here?.id,locked=locks[id-1];
    const fight=z.boss,quest=NT_ATLAS_SIDE[id],cleared=fight?!alive(z):quest&&flags[quest[0]];
    const col=me?aqua:locked?'#8790a4':cleared?'#96c6ac':fight?'#ffad8f':quest?gold:'#c3c8d9';
    const r=Math.min(15,pt.w*.29);
    if(on)box(pt.x+1,pt.y+2,pt.w-2,pt.h-4,7,'#ffda8014',gold,1.6);
    if(me)dot(cx,cy,r+4,'#173737',aqua,1.3);
    dot(cx,cy,r,me?'#1d504f':locked?'#232534':fight?'#4f2b32':'#252f42',col,on?2:1.3);
    text(cleared?'✓':String(id),cx,cy+.7,cleared?16:14,col);
    // 以王冠、菱形、锁区分首领、支线和阻挡，不靠红绿色差。
    if(fight&&!cleared){
      c.beginPath();c.moveTo(cx-6,cy-r);c.lineTo(cx-8,cy-r-7);c.lineTo(cx-3,cy-r-4);
      c.lineTo(cx,cy-r-9);c.lineTo(cx+3,cy-r-4);c.lineTo(cx+8,cy-r-7);c.lineTo(cx+6,cy-r);c.closePath();
      c.fillStyle=locked?'#ad8782':'#ffac7d';c.fill();
    }else if(quest&&!cleared)text('◆',cx,cy-r-5,12,locked?'#8b8273':gold);
    if(locked){
      const a=cx+r*.83,b=cy+r*.62;
      c.beginPath();c.arc(a,b-2,2.9,Math.PI,TAU);
      c.strokeStyle='#cdc5b8';c.lineWidth=1.65;c.stroke();
      box(a-4.6,b-2,9.2,7.7,1.8,'#cdc5b8','#232535');
    }
    if(fight)text(crewBossName(fight),cx,cy-r-20,12.5,cleared?'#96c6ac':locked?'#d7b6a6':'#ffbd92','center',pt.w-3);
    const split=z.n.length*12>pt.w-4;
    const lines=split?[z.n.slice(0,Math.floor(z.n.length/2)),z.n.slice(Math.floor(z.n.length/2))]:[z.n];
    const ly=cy+r+(split?10:14);
    lines.forEach((str,i)=>text(str,cx,ly+14*i,pt.w<57?11.5:12.5,on?gold:me?aqua:locked?dim:cream,'center',pt.w-3));
  }
  const right=w-178,s=x+17;
  const detail=boss?'首领 · '+MOB[boss].n+(!alive(focus)?'  已击败':''):
    side?NT_ATLAS_INFO[focus.id]+(flags[side[0]]?'  已完成':''):g.map.regions[focus.reg-1].n;
  text(focus.n+'   '+detail,s,bottom+26,15,cream,'left',right);
  const tip=lock||(target?'推摇杆可接管，遇敌自动停下。':
    side?(flags[side[0]]?'已完成本区支线。':side[1]):NT_ATLAS_INFO[focus.id]);
  text(tip,s,bottom+55,13,lock?'#efa48b':dim,'left',right);
  box(A.x,A.y,A.w,A.h,6,target?'#692e2b':available?'#27504a':'#222631',target?'#d8946a':available?'#91cabc':'#505565',1.5);
  text(target?'停止寻路':lock?'尚未解锁':near?'已抵达':available?'带队前往':'暂不可用',A.x+A.w/2,A.y+A.h/2,16,available||target?cream:dim);
  c.restore();
}

// 两座古城共用带队操作。幽都狱四重院落，天倾墟外环沿三边上山，内圈另有四区。
// 四格院落横竖相通，跨区只显示真实门洞。大地图和小地图用同一组连接。
function khLandLinks(g){
  const m=g.map;
  if(m.landLinks)return m.landLinks;
  const links=[];
  for(const a of m.zones)for(const b of m.zones)
    if(a.id<b.id&&a.reg===b.reg&&((a.x===b.x&&Math.abs(a.y-b.y)===a.h)||(a.y===b.y&&Math.abs(a.x-b.x)===a.w)))links.push([a,b]);
  for(const w of m.walls)if(w.gate){
    const at=d=>w.a==='h'?khLandAt(m,w.gate.c,w.at+d):khLandAt(m,w.at+d,w.gate.c);
    const a=at(-3),b=at(3);if(a&&b)links.push([a,b]);
  }
  return m.landLinks=links;
}
function khLandChartLayout(g){
  const w=Math.min(970,LW-SAFE.l-SAFE.r-16),h=Math.min(480,LH-SAFE.b-12);
  const x=SAFE.l+(LW-SAFE.l-SAFE.r-w)/2,y=(LH-SAFE.b-h)/2;
  const top=y+41,bottom=y+h-69,span=w-20,tall=bottom-top;
  const points=g.map.zones.map(z=>{
    const group=g.map.zones.filter(v=>v.reg===z.reg);
    const ordered=axis=>group.slice().sort((a,b)=>a[axis]-b[axis]).indexOf(z);
    let u=0,v=0,a=1/4,b=1/4;
    if(g.dgId==='youdu'){
      u=(z.x>0?.5:0)+(ordered('x')>=2?.25:0);
      v=(z.y>0?.5:0)+(ordered('y')>=2?.25:0);
    }else{
      b=1/6;
      if(z.reg===1||z.reg===3){v=z.reg===1?5/6:0;u=ordered('x')/4}
      else if(z.reg===2){u=0;v=(1+ordered('y'))/6}
      else{a=3/8;b=2/6;u=1/4+(ordered('x')>=2?a:0);v=1/6+(ordered('y')>=2?b:0)}
    }
    const l=x+10+u*span,t=top+v*tall;
    return {z,x:l,y:t,w:a*span,h:b*tall,cx:l+a*span/2,cy:t+b*tall/2};
  });
  return {x,y,w,h,top,bottom,points,close:{x:x+w-49,y:y,w:47,h:41},action:{x:x+w-135,y:bottom+11,w:121,h:47}};
}
function khLandChart(c,g,here,box,dot,text){
  const {x,y,w,h,top,bottom,points,action:A}=khLandChartLayout(g),flags=khLandFlags(g);
  const focus=points[(HUD.ntAtlas?.id||here?.id||1)-1].z;
  const active=g.ntRoute?.zone===focus,{lock,near,available}=ntAtlasGoal(g,focus);
  const gold='#ebcc8c',dim='#a7b1c1',teal='#8de3cf',base='#121826',cream='#f2e9d9';
  const palette=g.dgId==='youdu'?['#31262c','#1d3031','#2d2237','#3d2824']:['#24302e','#182e3e','#392826','#282943'];
  c.fillStyle='#060812cd';c.fillRect(0,0,LW,LH);
  box(x,y,w,h,10,base,'#a28862',1.65);
  text(g.dg.n,x+14,y+21,17,gold,'left');
  const n=8-g.bossU.filter(b=>b.alive).length;
  text((g.heroic?'英雄':'普通')+'  ·  首领 '+n+'/8',x+86,y+21,13,cream,'left');
  const crown=(rx,cy,col)=>{
    c.fillStyle=col;c.beginPath();c.moveTo(rx-5,cy+4);c.lineTo(rx-6,cy-3);c.lineTo(rx-2,cy-1);
    c.lineTo(rx,cy-5);c.lineTo(rx+2,cy-1);c.lineTo(rx+6,cy-3);c.lineTo(rx+5,cy+4);c.closePath();c.fill();
  };
  if(w>565){
    if(w>=704)text('◆ 支线',x+w/2-77,y+21,12,gold);
    crown(x+w/2-37,y+21,'#ffb18d');text('点首领看攻略',x+w/2-25,y+21,12,cream,'left')
  }
  text('所在  '+(here?.n||g.stage.n),x+w-53,y+21,13,teal,'right',w-280);
  const close=x+w-25;
  dot(close,y+21,13,'#292530','#766550');c.beginPath();
  for(const j of [-1,1]){c.moveTo(close-5,y+21+j*5);c.lineTo(close+5,y+21-j*5)}
  c.strokeStyle=cream;c.lineWidth=1.5;c.stroke();
  box(x+2,top-2,w-4,bottom-top+4,0,'#080e17');
  const locked=points.map(p=>ntAtlasLock(g,p.z));
  const done=z=>z.boss?!!flags[z.boss]:z.spot?!!flags[z.spot.key]:false;
  for(const {z,x:l,y:t,w:a,h:b} of points){
    box(l+1,t+1,a-2,b-2,5,palette[z.reg-1]);
  }
  for(const [a,b] of khLandLinks(g)){
    const p=points[a.id-1],q=points[b.id-1],shut=locked[a.id-1]||locked[b.id-1];
    c.beginPath();c.moveTo(q.cx,q.cy);c.lineTo(p.cx,p.cy);c.lineWidth=1.7;
    c.strokeStyle=shut?'#565565':'#ad965f';c.setLineDash(shut?[3,4]:[]);c.stroke();
  }
  c.setLineDash([]);
  for(const p of points){
    const {z,cx,cy}=p,on=z===focus,me=z.id===here?.id,dimmed=locked[z.id-1],ok=done(z);
    const col=me?teal:dimmed?'#9096a7':ok?'#a2cda8':z.boss?'#ffb18d':z.spot?gold:cream;
    const bossName=z.boss&&crewBossName(z.boss);
    const title=bossName?z.n+' · '+bossName:z.n;
    const width=Math.min(p.w-10,Math.max(92,52+title.length*12)),hi=Math.min(35,p.h-7),u=cx-width/2;
    box(u,cy-hi/2,width,hi,6,me?'#183c3b':on?'#3c342a':dimmed?'#181d2a':'#1d2635',on?gold:me?teal:'#445062',on?1.75:1);
    dot(u+16,cy,10,z.boss&&!ok?'#4e3035':'#101923',col);
    text(ok?'✓':String(z.id),u+16,cy+.4,11.5,col);
    text(title,u+31,cy+.5,p.w<165?12:13,dimmed&&z.boss?'#cdb7ae':col,'left',width-49);
    const rx=u+width-11;
    if(dimmed){
      c.beginPath();c.arc(rx,cy-1,3,PI,TAU);c.lineWidth=1.4;c.strokeStyle=col;c.stroke();
      box(rx-4,cy-1,8,6,1,col);
    }else if(!ok&&z.spot)text('◆',rx,cy,11,gold);
    else if(!ok&&z.boss)crown(rx,cy,col);
  }
  const label=focus.boss?MOB[focus.boss].n:focus.spot?.label||g.map.regions[focus.reg-1].n;
  const title=focus.n+'  ·  '+label+(done(focus)?(focus.boss?'  已击败':'  已完成'):'');
  const tip=lock||(active?'推摇杆可接管，接近守军会停下。':focus.spot&&done(focus)&&focus.spot.done||focus.tip||'');
  text(title,x+15,bottom+22,14.5,cream,'left',w-166);
  text(tip,x+15,bottom+47,13,lock?'#efb59a':dim,'left',w-166);
  box(A.x,A.y,A.w,A.h,6,active?'#70322f':available?'#225148':'#242b37',active?'#e1a589':available?'#8dcdbe':'#576174');
  text(active?'停止寻路':lock?'尚未解锁':near?'已抵达':available?'带队前往':'暂不可用',A.x+A.w/2,A.y+A.h/2,15,available||active?cream:dim);
}
