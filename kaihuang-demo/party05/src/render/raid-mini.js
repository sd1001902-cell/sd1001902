// 三团本的小地图与秘境共用读图顺序。只读取场景已经解码的图，丢图仍能看清房间、桥和闸。
// 大图的导航、选区、触控和战术图保持独立。桥梁和区域位置取自本局，绝不按图面反推定位。
function khRaidTile(g,key){
  const pic=khVistaBooks.get(g)?.[key]?.img;
  return pic?.complete&&pic.naturalWidth?pic:null
}
// 仅供两种地图取样。实景已改用分层台面，地图仍按原画中的地面范围映射。
const ydMapPaving={
 gate:  [.065,.438,.899,.681],
 plague:[.073,.342,.918,.844],
 court: [.058,.348,.791,.851],
 hall:  [.105,.400,.895,.946],
 pen:   [.080,.452,.919,.914], pool:  [.085,.416,.916,.91],
 winch: [.078,.387,.915,.921], nest:  [.075,.384,.932,.912],
 post:  [.093,.496,.897,.913], raven: [.085,.490,.912,.93],
 workshop:[.09,.497,.91,.928], dance: [.076,.465,.920,.939],
 store: [.10,.458,.916,.93],   dry:   [.08,.452,.93,.921],
 caravan:[.091,.465,.92,.915], banquet:[.095,.463,.905,.930]
};
function khRaidJailMini(c,g,{X,Y,sx,sy},m){
  c.save();c.translate(X(0),Y(0));c.scale(sx,sy);
  const lit=r=>r>=(g.ydStartReg||1)&&ydUnlocked(g,r);
  ydDeckPath(c,1/sx);c.fillStyle='#977e62';c.fill();
  ydDeckPath(c);c.fillStyle='#49525d';c.fill();
  for(const h of ydRooms){
    const [l,t,r,b]=h.box,x=h.x+l,y=h.y+t,w=r-l,d=b-t;
    if(X(x)>m.x+m.w||Y(y)>m.y+m.h||X(x+w)<m.x||Y(y+d)<m.y)continue;
    const img=ydArt[h.key],uv=ydMapPaving[h.key];
    if(img?.width&&uv){
      const [u,v,U,V]=uv;
      c.drawImage(img,u*img.width,v*img.height,(U-u)*img.width,(V-v)*img.height,x,y,w,d)
    }
    if(!lit(h.reg)){c.fillStyle='#0a1026ad';c.fillRect(x,y,w,d)}
  }
  c.restore();
  for(const gate of ydLocks)if(!lit(gate.reg+1)){
    const x=X(gate.x),y=Y(gate.y),h=gate.reg===2;
    c.fillStyle='#ed8c65';c.fillRect(x-(h?1:8),y-(h?6:1),h?2:16,h?12:2)
  }
}
function khRaidMapBase(c,g,m,pr,dot){
  if(g.ydRaid)return khRaidJailMini(c,g,pr,m);
  const {X,Y,sx,sy}=pr;
  if(g.khLand){
    pr.ground=z=>khCragSource(g,z,true,khRaidTile);
    return khCragTerrain(c,g,m,pr,0,true,dot)
  }
  const q=g.rideQuest;
  if(q?.phase==='crypt'||q?.phase==='fall'){
    const img=khRaidTile(g,'crypt');
    if(img)c.drawImage(img,X(3770),Y(150),1900*sx,1540*sy);
    else{c.fillStyle='#393447';c.fillRect(X(3770),Y(150),1900*sx,1540*sy)}
    return
  }
  pr.ground=(z,left,top,locked)=>{
    const spec=NT_SPIRE_PANELS[z.id];
    const img=(g.crown&&spec&&khRaidTile(g,spec[0]))||khRaidTile(g,Math.ceil(z.id/4));
    if(!img)return;
    const [u,v,w,h,cut]=ntSpireLayer(g,z,img);
    c.save();c.globalAlpha=locked?.4:.9;
    c.drawImage(img,u,v+cut,w,h-cut,left,top,z.w*sx,z.h*sy);c.restore()
  };
  khSpireTerrain(c,g,m,pr,0,true,dot);
  if(q&&q.phase!=='yard'&&SCENE.tiles?.rqBank)c.drawImage(SCENE.tiles.rqBank,X(2685),Y(-100),3220*sx,2260*sy)
}
function khRaidFieldMap(c,g,m){
  if(g.ydRaid){
    if(!HUD.mapBig&&g.ydAtlas){g.ydAtlas=null;g.ydMapMode=g.ydMapReg=g.ydMapHint=null}
  }else if(!HUD.miniStill)ntAtlasGuide(c,g);
  const {x,y,w,h}=m,p=g.player,here=g.ydRaid?null:ntAtlasHere(g),q=g.rideQuest;
  const sx=Math.min(w/2120,h/1390),sy=sx*KY;
  // 房间中央留一小段跟随缓冲，过桥时平滑回中，不在区界换图。
  const room=g.ydRaid&&ydRooms.find(a=>Math.abs(a.x-p.x)<230&&Math.abs(a.y-p.y)<230);
  const ease=d=>d*clamp((230-Math.abs(d))/160,0,1);
  // 入口的玩家靠近地图边缘，让进本方向多留一段路。
  const pad=(v,len,k)=>clamp(Math.abs(v)-(len/2-640),0,380)*Math.sign(v)*k;
  const px=x+w/2+(g.ydRaid?(room?ease(p.x-room.x)*sx:0):pad(p.x,g.map.w,sx));
  const py=y+(h-10)/2+(g.ydRaid?(room?ease(p.y-room.y)*sy:clamp(p.y-1530,0,450)*sy):pad(p.y,g.map.h,sy));
  const X=v=>px+(v-p.x)*sx,Y=v=>py+(v-p.y)*sy;
  const inside=(a,b)=>a>x+2&&a<x+w-2&&b>y+2&&b<y+h-11;
  const dot=(a,b,r,color,edge='#11232b',width=.9)=>{
    c.beginPath();c.arc(a,b,r,0,TAU);c.fillStyle=color;c.fill();c.lineWidth=width;c.strokeStyle=edge;c.stroke()
  };
  c.save();c.lineJoin=c.lineCap='round';c.textBaseline='middle';
  rr(c,x,y,w,h,6);c.clip();c.fillStyle='#111f2b';c.fillRect(x,y,w,h);
  const voidArt=g.ydRaid?ydArt.abyss:khRaidTile(g,g.khLand?'void':'sky');
  if(voidArt?.width){c.save();c.globalAlpha=.56;c.drawImage(voidArt,x,y,w,h);c.restore()}
  if(g.dgId==='night'&&g.crown){
    const wall=khRaidTile(g,'gateWall'),z=g.map.zones[0];
    if(wall&&X(z.x-z.w/2)>x)c.drawImage(wall,0,0,462,941,X(z.x-z.w/2-610),Y(z.y-z.h/2),611*sx,z.h*sy)
  }
  if(!khDistrict.miniature(c,g,{X,Y,sx,sy},m))khRaidMapBase(c,g,m,{X,Y,sx,sy},dot);
  c.fillStyle='rgba(6,23,26,.26)';c.fillRect(x,y,w,h);
  const dest=g.ntRoute,trail=g.ydPath||[];
  if(dest||trail.length||q?.phase==='run'){
    let a=px,b=py;
    c.beginPath();c.moveTo(a,b);
    const to=(u,v)=>c.lineTo(a=X(u),b=Y(v));
    if(q?.phase==='run'){
      for(let u=Math.max(2350,p.x);u<4720;u+=42)to(u,rqRoadY(u));
      to(4720,1000)
    }else if(trail.length){for(const k of trail)to(...ydNodes[k])}
    else to(dest.x,dest.y);
    c.lineWidth=2.7;c.strokeStyle='#3e321b';c.stroke();c.lineWidth=1.4;c.strokeStyle='#ffdc86';c.stroke();
    if(inside(a,b))dot(a,b,3,'#ffe49e')
  }
  // 同一小队挤在人物旁时留出自标和朝向。按像素间距合并同色小点。
  const marks=[];
  const unit=(u,party)=>{
    const a=X(u.x),b=Y(u.y);
    if(!inside(a,b)||(a-px)**2+(b-py)**2<49||marks.some(v=>(v[0]-a)**2+(v[1]-b)**2<12))return;
    marks.push([a,b]);dot(a,b,party?1.75:1.85,party?'#a3ede4':'#ff756b',party?'#193949':'#512f28')
  };
  for(const e of g.units)if(e.alive&&e.team===1&&!e.arena&&e.kind!=='boss'&&!e.reset&&!e.m7dd){
    if(g.ntLife&&e.pk?.after&&!g.ntLife.flags[e.pk.after])continue;
    if(g.ydRaid&&ydLockedMob(g,e))continue;
    unit(e,false)
  }
  for(const u of g.party)if(u.alive&&u!==p)unit(u,true);
  khMendBotDot(c,g,o=>[X(o.x),Y(o.y)],false,inside);
  khEco.get('corpse').dot(c,g,o=>[X(o.x),Y(o.y)],inside);
  for(const e of g.bossU)if(e.alive){
    const a=X(e.x),b=Y(e.y);
    if(!inside(a,b))continue;
    c.beginPath();c.moveTo(a,b-5);c.lineTo(a+5,b);c.lineTo(a,b+5);c.lineTo(a-5,b);c.closePath();
    c.fillStyle='#261e1d';c.fill();c.strokeStyle='#ffce75';c.lineWidth=1.6;c.stroke()
  }
  const face=p.face||0,angle=Math.atan2(Math.sin(face)*KY,Math.cos(face)),u=Math.cos(angle),v=Math.sin(angle);
  c.beginPath();c.moveTo(px+10*u,py+10*v);c.lineTo(px+3*u-4*v,py+3*v+4*u);c.lineTo(px+3*u+4*v,py+3*v-4*u);c.closePath();
  c.lineWidth=2;c.strokeStyle='#11232b';c.stroke();c.fillStyle='#fffde2';c.fill();
  dot(px,py,5.3,'#11232b');dot(px,py,4.5,'#56ece7','#fffde2',1.4);
  let name=g.ydRaid?(g.heroic?'英雄 · ':'')+ydRoomName(p):here?.n||g.region.n;
  if(q)name=q.phase==='run'?(p.x<2770?'马厩东门':p.x<3650?'王庭长街':p.x<4180?'渡魂石桥':'王室墓园'):
    ({yard:'马厩与演武场',crypt:'地下安息堂',fall:'墓园塌陷'}[q.phase]||'王室墓园');
  txt(c,name,x+w/2,y+h-7,'600 '+(name.length>8?9.5:11)+'px '+FONTS,'#fff5d3','center',3.5);
  c.restore();c.save();rr(c,x,y,w,h,6);c.strokeStyle='#cfba8c';c.lineWidth=1.25;c.stroke();c.restore()
}
