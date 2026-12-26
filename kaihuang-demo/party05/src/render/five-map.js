/* 五人本沿用各地原画。战斗以所在区为原点，镜头和小地图按整条路的位置取景。
   底图跟着 SCENE.g 释放，桥面只按跨度烤一次。走到桥心时只移坐标，不重置镜头。 */
/* @include render/star-route.js */
const FIVE_INLAY = {
  ruins: ['#68605a','#b8955e','248,185,88'],
  xiong: ['#64493c','#ca7551','255,129,62'],
  xuangong: ['#394c50','#69a595','117,229,201'],
  liubo: ['#394658','#6d9cb4','115,205,247'],
  tiangui: ['#4d4758','#a59ac7','189,167,255']
};
function sceneFiveMap(G) {
  if(G.tw){twScene(G);return}
  const M=G.five, rooms=M.regions, first=rooms[0], last=rooms[rooms.length-1];
  const y=rooms[G.stageI].y, w=Math.max(...rooms.map(r=>r.hw))+90;
  STAGE_G=null;
  SCENE.kind='five'; SCENE.key='five_'+G.dgId;
  SCENE.g={tiles:new Map(), bridges:new Map(), props:new Set(), pal:FIVE_INLAY[G.dgId]||FIVE_INLAY.ruins};
  SCENE.props=[];
  SCENE.lim={x0:-w,x1:w,y0:last.y-y-last.hh-250,y1:first.y-y+first.hh+110};
}
function fiveShiftView(G,e) {
  if(SCENE.kind!=='five')return;
  const dy=e.dy, L=SCENE.lim;
  CAM.y+=dy; L.y0+=dy; L.y1+=dy;
  for(const list of [SCENE.props,FX.parts,FX.texts,FX.decals,FX.rings]) for(const p of list) p.y+=dy;
  for(const b of FX.beams){ b.a[1]+=dy; b.b[1]+=dy }
  for(const p of G.proj){ const a=khLaunchPins.get(p); if(a)a.y+=dy }
  banner(G.stage.n, G.cleared?'#afe4bb':'#f5d89a',1.35);
}
function fiveStageName(G,r) {
  return stageSceneName({stage:r.stage,stageI:r.i,dgId:G.dgId});
}
function fiveScenery(G,r,dy) {
  // 秘境道具已进分区原画，机制石柱和踏板仍由战斗层绘制。
  if(G.ks?.star)return;
  const n=fiveStageName(G,r), sb=sceneBS()[1], M=G.five;
  const add=p=>{
    // 南北门的石桥上不放原来的断柱和树。
    if(Math.abs(p.x)<M.half+43 && (r.i>0 && p.y>r.hh-60 || r.i<M.regions.length-1 && p.y<60-r.hh))return;
    p.y+=dy; SCENE.props.push(p);
  };
  if(n)STAGE_SCENE[n].props(null,(k,x,y,sp,o)=>add(Object.assign({k,x,y,sp},o)),r,r.stage);
  else for(const p of r.round?sceneSealProps(sb):sceneHallProps((r.stage.th??r.i)%4,sb))add(p);
}
function fiveFloor(G,r) {
  // 双幅常规地面合计不超过旧高画质一幅的像素预算。圆台外沿较宽，另限倍率。
  const bs=Math.min(sceneBS()[0],r.round?(FX.low ? .72 : .8):(FX.low ? .86 : 1.11));
  const n=fiveStageName(G,r), M=G.five, S=SCENE.g;
  // 只在南边补齐半座桥需要的余量，不改旧图坐标和绘画区域。
  const extra=r.i ? Math.max(0,M.gap/2-r.hh-170+3) : 0;
  const tile=n ? bakeStage(n,r,bs,r.stage,extra) :
    r.round ? {cv:bakeGround(bs),ox:WORLD_E,oy:WORLD_E,bs} : bakeHall((r.stage.th??r.i)%4,bs,extra);
  // 把两端的桥分别烘进底图。接缝留两像素压边，移动时无需重叠整层雾与桥面。
  const c=tile.cv.getContext('2d');
  c.setTransform(bs,0,0,bs,tile.ox*bs,tile.oy*bs*KY);
  c.globalAlpha=1; c.globalCompositeOperation='source-over';
  for(const i of [r.i-1,r.i]){
    const a=M.regions[i], b=M.regions[i+1];
    if(!a || !b)continue;
    const y=b.y+b.hh, h=a.y-a.hh-y;
    if(!S.bridges.has(h))S.bridges.set(h,bakeFiveBridge(M.half,h*KY,S.pal));
    const br=S.bridges.get(h);
    c.drawImage(br.cv,-br.ox,(y-r.y)*KY-br.oy,br.cv.width/br.bs,br.cv.height/br.bs);
  }
  return tile;
}
function fiveTrim(S,regions,focus,reach,limit) {
  for(const [i,tile] of S.tiles)if(S.tiles.size>limit && Math.abs(regions[i].y-focus)>reach){
    tile.cv.width=tile.cv.height=1;
    S.tiles.delete(i);
  }
}
// 清场等分装、自动前进的空档提前画下一块。离开副本、折返或下一块已入镜时不重复画。
function fiveWarm(g,S,r) {
  if(!r || S.warming || S.tiles.has(r.i))return;
  const warm=()=>{
    S.warming=false;
    if(G!==g || S!==SCENE.g || !g.cleared || g.stageI+1!==r.i || S.tiles.has(r.i))return;
    const {regions,gap}=g.five, reach=gap/2+LH/2/(VIEW.z*KY)+8;
    fiveTrim(S,regions,regions[g.stageI].y+CAM.y,reach,1);
    if(S.tiles.size<2)S.tiles.set(r.i,fiveFloor(g,r));
  };
  S.warming=true;
  if(window.requestIdleCallback)window.requestIdleCallback(warm,{timeout:140});
  else window.setTimeout?.(warm,20);
}
function drawFiveGround(c,G,hw,hh) {
  if(G.tw)return twGround(c,G);
  const {regions,half,gap,done}=G.five, S=SCENE.g, origin=regions[G.stageI].y;
  const focus=origin+CAM.y, reach=hh+gap/2+8;
  if(S.tiles.size>2)fiveTrim(S,regions,focus,reach,2);
  for(const r of regions){
    const dist=Math.abs(r.y-focus);
    if(!S.props.has(r.i) && dist<reach+420){
      fiveScenery(G,r,r.y-origin);
      S.props.add(r.i);
    }
    if(dist>reach)continue;
    if(!S.tiles.has(r.i)){
      // 保留回头路，直到镜头需要下一块。接缝不重复烤图。
      if(S.tiles.size>=2)fiveTrim(S,regions,focus,reach,1);
      S.tiles.set(r.i,fiveFloor(G,r));
    }
    drawRoomGround(c,S.tiles.get(r.i),hw,hh,r.y-origin,r.i===regions.length-1?-Infinity:-gap/2-2,r.i?gap/2+2:Infinity);
    if(G.ks?.star&&typeof ksDistrictPlate==='function'){
      ksDistrictPlate(c,G,r,r.y-origin);
      if(r.stage.fork)ksDistrictEdges(c,S.tiles.get(r.i),r.stage.fork,r.y-origin);
    }
  }
  if(G.stage.fork)ksStarOverlay(c,G);
  if(G.cleared)fiveWarm(G,S,regions[G.stageI+1]);
  for(let i=0;i<regions.length-1;i++){
    const a=regions[i], b=regions[i+1], north=b.y+b.hh, south=a.y-a.hh;
    if(north>focus+hh+140 || south<focus-hh-30)continue;
    const h=south-north;
    const [x,y]=W2S(0,north-origin), z=VIEW.z;
    c.save(); c.translate(x,y); c.scale(z,z);
    if(i>=done)fiveBarrier(c,h*KY,half);
    else if(i+1===G.stageI && G.pull && !G.cleared)fiveBarrier(c,0,half);
    else {
      // 朝未清区域的引路纹，站在桥心也能辨认方向。
      c.strokeStyle='#ffe6a2'; c.lineWidth=3; c.lineJoin='round';
      for(let j=0;j<3;j++){
        const y=h*KY*.5+(j-1)*13;
        c.globalAlpha=.58+.3*Math.sin(4*NOW+j*1.6);
        c.beginPath(); c.moveTo(-17,y+5); c.lineTo(0,y-4); c.lineTo(17,y+5); c.stroke();
      }
    }
    c.restore();
  }
}
function fiveBarrier(c,y,w) {
  c.save(); c.translate(0,y);
  const k=stKit(c), warm='#f1b972';
  k.vgrad(-w,-43,2*w,0,[[0,'rgba(158,59,45,0)'],[1,'rgba(154,47,22,.65)']]);
  for(const h of [-4,-10])k.line([-w,h,w,h],warm,1.3);
  k.poly([0,-36,21,-18,0,1,-21,-18],'#722f20',2,warm);
  txt(c,'封',0,-12,'700 16px '+FONTS,'#ffe5ab','center');
  c.restore();
}
/* 桥身的石缝、铜边、望柱、引路灯与各本的嵌色。墨雾渐隐于两岸原画。 */
function bakeFiveBridge(w,h,pal) {
  const bs=FX.low ? .8 : 1, ox=730, oy=70;
  const cv=mkCv(ox*2*bs,(oy+h+18)*bs), c=cv.getContext('2d'), k=stKit(c,mkRng(520)), {R}=k;
  const [stone,accent,light]=pal;
  c.setTransform(bs,0,0,bs,ox*bs,oy*bs); c.lineCap=c.lineJoin='round';
  k.vgrad(-ox,0,ox*2,h,[[0,'rgba(9,11,16,0)'],[.3,'#0e1017'],[.55,'#13171e'],[1,'rgba(9,11,16,0)']]);
  for(let i=0;i<85;i++){
    const x=(R()-.5)*ox*1.8,y=h*(.26+R()*.41);
    k.blob(x,y,30+R()*70,light,.03+R()*.04,.11);
  }
  const slab=(x,y,b,d,col)=>k.shade(()=>{c.beginPath();c.rect(x,y,b,d)},col,'rgba(180,174,140,.30)','#262627',2.3,1.5);
  const steps=Math.round(h/26), pace=(h+16)/steps;
  for(let i=0;i<steps;i++){
    const y=i*pace-8;
    for(let j=0;j<4;j++){
      const x=-w+j*w/2;
      slab(x,y,w/2,pace,stone);
      c.fillStyle='rgba(18,13,9,'+(.09+R()*.25)+')'; c.fillRect(x+2,y+2,w/2-4,pace-4);
      if(R()<.35)k.line([x+14,y,x+21,y+6,x+19,y+10,x+27,y+14],'rgba(15,14,14,.5)',1);
    }
  }
  const center=h/2;
  k.ell(0,center,62,38,'#282628',3);
  for(const r of [57,47])k.ell(0,center,r,r*KY,null,1.6,accent);
  for(let i=0;i<16;i++){
    const a=i*TAU/16, x=Math.cos(a), y=Math.sin(a)*KY;
    k.line([x*49,center+y*49,x*55,center+y*55],accent,i%2?1:4);
  }
  for(const side of [-1,1]){
    c.save(); c.scale(side,1);
    slab(w-24,-8,24,h+16,'#313037');
    for(const x of [w-21,w-4])k.line([x,0,x,h],accent,1.4);
    for(let y=10;y<h-4;y+=22)k.line([w-12,y-5,w-7,y,w-12,y+5,w-17,y,w-12,y-5],accent,1.4);
    k.limb([w+12,0,w+12,h],16,'#37343a','#615951');
    k.limb([w+12,-16,w+12,h-16],10,stone,accent);
    for(const y of [0,h/2,h]){
      const x=w+12;
      slab(x-17,y-9,34,16,'#353035');
      slab(x-12,y-39,24,34,stone);
      slab(x-17,y-43,34,9,'#5c5044');
      k.ell(x,y-45,10,5,accent,1.6);
      k.glow(x,y-51,46,light,.42,1);
      k.poly([x-7,y-48,x,y-64,x+7,y-48,x,y-42],'#ffeaaa',1.4,accent);
    }
    c.restore();
  }
  return {cv,ox,oy,bs};
}

function fiveHint(c,G) {
  if(G.tw)return twHint(c,G);
  if(HUD.mapBig || FX.banner || !G.player.alive || G.state!=='play' || G.pull && !G.cleared)return;
  const F=G.five, next=F.regions[G.stageI+1];
  let s='';
  if(G.stage.fork&&!G.cleared){
    const k=G.ks,i=G.stageI,plan=G.stage.fork.lanes[k.star.plan[i]];
    s=ksStarArmed(k,i)?'出口守卫 · 镇压 20%':
      G.stage.fork.wall&&!k.star.open&&ksStarComplete(k,i,1,0)?'断壁未开，沿左侧外回廊前进':
      (k.star.order?'坦克带队 · ':G.auto?'前往':'点小地图选路 · ')+plan.n+' · '+ksDistrictTip(k,i,k.star.plan[i]);
  }
  else if(G.ks?.star&&G.stageI===0&&G.cleared&&G.ks.star.relay!=null)
    s=G.dg.stages[2].n+' · '+ksStarRelay(G.ks,2).n;
  else if(F.walk)s='自动寻路中 · 推动摇杆可接手';
  else if(G.cleared && next && !G.auto)s='向北过桥 · '+next.n;
  else if(!G.cleared && !G.auto){
    if(F.order)s='坦克正在接近敌人';
    else if(khCanOrderTank(G))s='点「坦克开怪」让队友先上';
    else if(G.player.y>330)s='向北进入'+G.stage.n;
    else s='靠近敌人或先出手开怪';
  }
  if(s)txt(c,s,LW/2,74,'600 13px '+FONT,'#f0dfb4','center',3);
}
// 竖向缩略图保持上北下南。放大后显示队伍、守敌和每道封印，不改变战斗节奏。
function drawFiveMap(c,G,big) {
  if(G.tw)return twMini(c,G,big);
  if(G.ks?.star)return ksStarMap(c,G,big);
  const M=G.five, rooms=M.regions, n=rooms.length;
  const m=big?{x:LW/2-172,y:LH/2-172,w:344,h:344}:HUD.map;
  const w=m.w,h=m.h, X=big?w/2:20, top=big?44:16, dy=(h-top-(big?34:3))/n;
  const f=(big?84:30)/1160, k=dy/M.gap, y0=top+dy*(n-.5);
  c.save();
  if(big){c.fillStyle='rgba(7,6,5,.55)'; c.fillRect(0,0,LW,LH)}
  c.translate(m.x,m.y);
  rr(c,0,0,w,h,big?10:5); c.fillStyle=big?'#191916':'rgba(16,16,15,.89)'; c.fill();
  c.lineWidth=1; c.strokeStyle='#93744a'; c.stroke();
  const title=big?'700 18px '+FONTS:'600 11px '+FONTS;
  txt(c,G.dg.n,big?18:6,big?28:12,title,'#ffe4a3');
  txt(c,M.done+' / '+n,w-(big?19:6),big?28:12,(big?'700 15px ':'600 10px ')+FONTN,'#eed4a5','right');
  if(big){
    c.fillStyle='#57482f'; c.fillRect(14,37,w-28,1); c.fillRect(14,h-31,w-28,1);
    txt(c,'向北过桥，击败守敌解除封印',17,h-11,'12px '+FONT,'#cec5ae');
    txt(c,'轻点收起',w-18,h-11,'12px '+FONT,'#d6b46e','right');
  }
  for(const r of rooms){
    const y=y0+r.y*k, here=r.i===G.stageI, done=r.i<M.done, open=r.i<=M.done;
    const a=r.hw*f, b=r.hh*k, stage=r.stage, ink=here?'#ffe0a0':done?'#9dd2a3':open?'#f2e1c2':'#ada89b';
    if(here){
      c.fillStyle='rgba(255,211,117,.12)'; rr(c,3,y-dy/2,w-6,dy,3); c.fill();
    }
    if(r.i<n-1){
      c.fillStyle=done?'#91b791':'#54473e'; c.fillRect(X-M.half*f,y-dy+b,M.half*2*f,dy-2*b+1);
      if(!done){c.fillStyle='#af5b45'; c.fillRect(X-M.half*f,y-dy/2-1,M.half*2*f,2)}
    }
    if(r.round){c.beginPath(); c.ellipse(X,y,a,b,0,0,TAU)}
    else rr(c,X-a,y-b,2*a,2*b,big?4:1.5);
    c.fillStyle=done?'#314838':open?'#52432e':'#302f2c'; c.fill();
    c.strokeStyle=here?'#fac269':done?'#6c9f82':'#706455'; c.lineWidth=here?1.3:.7; c.stroke();
    if(big && r.i!==G.stageI){
      if(done){
        c.strokeStyle='#92cfa2'; c.lineWidth=2; c.beginPath();
        c.moveTo(X-6,y); c.lineTo(X-2,y+4); c.lineTo(X+6,y-5); c.stroke();
      }else if(stage.boss)drawUiIcon(c,'skull',X,y,.76,open?'#e0966d':'#74665b');
    }
    if(big)txt(c,(r.i+1)+'   '+r.n,18,y+5,'600 14px '+FONTS,ink);
    else txt(c,r.n,41,y+3.5,'600 10px '+FONT,ink);
    if(big){
      const foe=stage.boss?(stage.bn||MOB[stage.boss].n.split(' · ').pop()):'守卫';
      const status=done?'已清理':!open?'未开放':here && G.pull?'交战中':'待挑战';
      txt(c,foe,w-18,y-2,'600 13px '+FONT,ink,'right');
      txt(c,status,w-18,y+13,'11px '+FONT,done?'#9dd2a3':open?'#f3b373':'#ada89b','right');
    }
  }
  const dot=(p,color,size)=>{
    const x=X+p.x*f, y=y0+(rooms[G.stageI].y+p.y)*k;
    c.beginPath(); c.arc(x,y,size,0,TAU); c.fillStyle=color; c.fill();
    c.lineWidth=1; c.strokeStyle='#161616'; c.stroke();
  };
  if(big)for(const u of G.units)if(u.alive && u!==G.player)dot(u,u.team?'#fb7c62':'#7cdbe6',u.kind==='boss'?4.5:2.7);
  dot(G.player,'#ffe793',big?4:2.7);
  c.restore();
}
