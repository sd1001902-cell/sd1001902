/* @include art/land-plates.js */
/* 两张团本和五个秘境沿用战斗世界坐标、视角及镜头。仅缓存镜头附近的地形，
   贴图解码期间仍有完整地面、障碍、互动、战斗提示。 */
function khLandscapeStart(g){
  const m=g.map;
  SCENE.kind='big';SCENE.key='atlas_'+g.dgId;
  SCENE.g=SCENE.tint=null;SCENE.props=[];
  SCENE.lim={x0:-m.w/2-90,x1:m.w/2+90,y0:-m.h/2-(m.cragWays?315:180),y1:m.h/2+120};
  SCENE.tiles={panels:new Map(),looks:{},ground:bakeRaidTile('jitan',.76)};
  if(m.cragWays){khVistaPic(g,"plate1");khVistaPic(g,"void");return}
  khLandScenery(g);
}
// 按分区布置近景，避开场地中心。开场路口和复活点有两侧的灯，队伍始终在两灯之间。
function khLandScenery(g){
  const m=g.map,prison=g.dgId==='youdu',cache={};
  const props={
    lamp:[42,63,k=>stLamp(k)],fire:[78,83,k=>stDing(k,1)],drum:[76,91,stDrum],
    arms:[86,120,stRack],wood:[57,34,stWood],camp:[139,108,stShed],reed:[83,77,k=>stReeds(k,1)],
    stone:[80,165,k=>stRuinPillar(k,130,true)],pillar:[80,200,k=>stColumn(k,155)],
    flag:[82,144,k=>stBanner(k,119,prison?'#723835':'#2b5063',prison?'#bb8056':'#8aa6ac')],
    bone:[70,48,k=>stBone(k,0,-8,-.19,1)],vow:[53,44,stCandles],slag:[95,120,k=>stObsidian(k,88)]
  };
  function add(id,x,y,sc=1){
    const [w,h,paint]=props[id];
    const sp=cache[id]||(cache[id]=stSpr('kh_land_'+g.dgId+id,w,h,w/2,h-10,paint,511+w));
    const glow=id==='lamp'||id==='fire'?['fire',39,52,.46]:null;
    SCENE.props.push({k:'tree',x,y,sp,sc,glow,ph:x/29});
  }
  const styles=prison?[
    'flag arms','reed bone','arms flag','pillar fire','wood bone','drum reed','flag wood','bone flag',
    'camp flag','fire slag','vow wood','pillar vow','camp wood','flag slag','fire wood','fire pillar'
  ]:[
    'camp wood','stone reed','wood flag','stone flag','reed stone','reed reed','pillar vow','vow pillar',
    'fire arms','slag fire','arms camp','drum flag','flag arms','arms drum','stone reed','pillar stone'
  ];
  for(const z of m.zones){
    const [a,b]=styles[z.id-1].split(' '),d=z.boss?475:378;
    const far=z.boss?-295:-146;
    add(a,z.x-d,z.y+far,.89);
    if(!z.spot||z.spot.dx<0)add(b,z.x+d-16,z.y+174,.92);
    if(z.id%2&&!z.spot)add(b,z.x-d-12,z.y+310,.88);
    if(z.id===1){
      const [x,y]=m.entry;
      if(prison){add('pillar',x-263,y-130);add('pillar',x+264,y-130);add('flag',x+213,y-110,.84)}
      else{add('camp',x-165,y-226);add('wood',x-88,y-188,1.1);add('flag',x+132,y-221)}
    }
  }
  for(const r of m.regions)for(const k of [-1,1])add('lamp',r.cp[0]+k*170,r.cp[1]+44);
  SCENE.props.sort((a,b)=>a.y-b.y);
}
function khPanel(cache,dg,id){
  const src=KH_LAND_PLATES[dg]?.[id];
  if(!src||typeof Image!=='function')return null;
  let e=cache.get(id);
  if(!e){
    const img=new Image();
    e={img};img.decoding='async';img.src=src;
  }else cache.delete(id);
  cache.set(id,e);
  if(e.cv)return e.cv;
  const a=e.img,w=a.naturalWidth||a.width,h=a.naturalHeight||a.height;
  if(!a.complete||!w||!h)return null;
  const cv=mkCv(w,h),c=cv.getContext('2d');
  c.drawImage(a,0,0);
  c.globalCompositeOperation='destination-in';
  for(const horiz of [true,false]){
    const grad=c.createLinearGradient(0,0,horiz?w:0,horiz?0:h);
    const f=horiz?.078:.068;
    grad.addColorStop(0,'#0000');grad.addColorStop(f,'#000');
    grad.addColorStop(1-f,'#000');grad.addColorStop(1,'#0000');
    c.fillStyle=grad;c.fillRect(0,0,w,h);
  }
  c.globalCompositeOperation='source-over';
  e.img=null;return e.cv=cv;
}
function khPaintPlate(c,cache,dg,id,x,y,w,h){
  const [a,b]=W2S(x-w/2,y-h/2),sw=w*VIEW.z,sh=h*VIEW.z*KY;
  if(a>LW+68||b>LH+54||a+sw< -68||b+sh< -54)return;
  const cv=khPanel(cache,dg,id);
  if(cv)c.drawImage(cv,a,b,sw,sh);
}
function khLandscapeGround(c,g,hw,hh){
  const m=g.map,S=SCENE.tiles,t=RM_TW,Z=VIEW.z;
  const [left,top]=W2S(-m.w/2,-m.h/2);
  c.save();
  for(let i=Math.floor((CAM.x-hw)/t);i<=(CAM.x+hw)/t;i++){
    for(let j=Math.floor((CAM.y-hh)/t);j<=(CAM.y+hh)/t;j++){
      const [x,y]=W2S(i*t,j*t);
      c.drawImage(S.ground,x,y,t*Z+1,t*Z*KY+1);
    }
  }
  // 石墙外保留压暗的城基。宽屏和切区第一帧都不露出黑边。
  c.fillStyle=g.dgId==='youdu'?'rgba(15,8,13,.68)':'rgba(9,18,29,.61)';
  c.fillRect(0,0,LW,Math.max(0,top));
  c.fillRect(0,top+m.h*Z*KY,LW,LH);
  c.fillRect(0,top,Math.max(0,left),m.h*Z*KY);
  c.fillRect(left+m.w*Z,top,LW,m.h*Z*KY);
  c.beginPath();c.rect(left,top,m.w*Z,m.h*Z*KY);c.clip();
  // 建筑收在各区远端，交界处只混合地表，前景交互物使用实际碰撞点。
  for(const z of m.zones)khPaintPlate(c,S.panels,g.dgId,z.id,z.x,z.y,z.w+116,z.h+92);
  while(S.panels.size>9)S.panels.delete(S.panels.keys().next().value);
  c.restore();
}
function ksDistrictPlate(c,g,r,dy){
  const S=SCENE.g,cache=S.panels||(S.panels=new Map()),z=VIEW.z;
  const [x,y]=W2S(0,dy);
  c.save();c.beginPath();
  if(r.round)c.ellipse(x,y,r.hw*z,r.hh*z*KY,0,0,TAU);
  else c.rect(x-r.hw*z,y-r.hh*z*KY,r.hw*2*z,r.hh*2*z*KY);
  c.clip();
  khPaintPlate(c,cache,g.dgId,r.i+1,0,dy,r.hw*2,r.hh*2);
  const f=r.stage.fork;
  if(f){
    // 两道岔路分别使用三、两幅地形，入口、汇合处共享本厅底图。石沿由障碍层覆盖。
    f.lanes.forEach((lane,i)=>{
      const wide=f.lanes.length===2&&g.dgId!=='ruins';
      khPaintPlate(c,cache,g.dgId,(r.i===0?6:9)+i,lane.x,dy,wide?985:704,720);
    });
  }
  c.restore();
  while(cache.size>7)cache.delete(cache.keys().next().value);
}
function khLandSigns(c,g){
  const Z=VIEW.z,[x,y]=W2S(g.door.x,g.door.y);
  if(x< -100||x>LW+100||y< -100||y>LH+100)return;
  c.save();c.translate(x,y);c.scale(Z,Z*KY);
  c.strokeStyle='rgba(234,202,137,.55)';c.lineWidth=2;
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2;
    c.beginPath();c.arc(0,0,68,a+.14,a+1.43);c.stroke();
    c.rotate(Math.PI/2);c.fillStyle='#caa867';c.fillRect(65,-3,6,6);
  }
  c.restore();
}
function khLandProps(g,list,vis){
  if(g.map.cragWays)khVistaDetails(g,list,vis);
  for(const s of g.map.spots)if(vis(s.x,s.y,144))list.push([s.y,38,s]);
  const f=khLandFlags(g),t=g.t;
  const add=(id,i,a,b,dir=1,move=0)=>{
    const z=g.map.zones[i-1],x=z.x+a,y=z.y+b;
    if(vis(x,y,164))list.push([y,37,{id,x,y,dir,move}]);
  };
  // 后勤队只走路肩，不参与引怪。支线完成后，囚徒离开牢笼、粮车停运、战壕撤军。
  if(g.dgId==='youdu'){
    if(f.freed){add('porter',5,-405,165);add('keeper',5,-457,187)}
    if(!f.supply){const x=t*46%1040-520;add('empty',15,x,325,1,1);add('porter',15,x+82,331,1,1)}
    else add('empty',13,-460,302,-1);
    if(!f.mask)add('illusion',11,306,-159,-1);
  }else{
    add('graver',1,368,-196,-1);
    if(f.ferry)add('porter',3,-345,-360);
    if(!f.volley)add('empty',13,580-t*36%1160,382,-1,1);
    if(f.sluice)add('graver',11,-439,244);
  }
}
// 八处地标随同一份周进度改变外观。守兵在场时不显示可用的金色提示。
function khLandProp(c,g,s,Z){
  const [x,y]=W2S(s.x,s.y),done=khLandFlags(g)[s.key],t=NOW,
    held=s.guards.some(id=>g.khLand.groups[id]?.some(u=>u.alive)),
    near=dist(g.player,s)<520,available=!held&&!done&&!khLandLock(g,g.map.zones[s.id-1]);
  const ink='#211c20',wood='#74432e',edge='#bc8651',brass='#d1a563',iron='#535867';
  const box=(x,y,w,h,fill)=>{
    c.fillStyle=fill;c.fillRect(x,y,w,h);c.strokeStyle=ink;c.lineWidth=2;c.strokeRect(x,y,w,h);
    c.fillStyle='rgba(255,231,184,.23)';c.fillRect(x+1,y+1,w-2,2);
  };
  const line=(col,w,...p)=>{
    c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(p[0],p[1]);
    for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.stroke();
  };
  const oval=(x,y,a,b,col)=>{
    c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,0,0,TAU);c.fill();c.strokeStyle=ink;c.lineWidth=2;c.stroke();
  };
  c.save();c.translate(x,y);c.scale(Z,Z);c.lineJoin='round';
  if(g.player.y<s.y&&Math.abs(s.x-g.player.x)<68&&s.y-g.player.y<150)c.globalAlpha=.48;
  oval(0,3,46,17,'rgba(0,0,0,.46)');
  box(-35,-15,70,21,wood);box(-38,-20,76,9,edge);
  if(s.key==='freed'){
    box(-28,-70,56,51,'#26242a');
    if(!done){oval(0,-37,13,15,'#6e5e51');oval(0,-51,9,10,'#c69874')}
    for(let i=-3;i<=3;i++)if(!done||Math.abs(i)>1)box(8*i-2,-68,5,50,iron);
    box(-33,-74,66,10,iron);
    if(!done)box(-6,-42,12,13,brass);
    else for(let i=0;i<3;i++)line(iron,4,11+i*5,-66,24+i*5,-21);
  }else if(s.key==='mask'){
    box(-9,-61,18,42,wood);box(-25,-63,50,8,edge);
    if(!done){
      oval(0,-52,19,25,'#dbcca3');
      for(const k of [-1,1]){line('#872f2b',4,k*14,-41,k*10,-33);line(ink,5,k*15,-58,k*4,-53)}
      line(ink,3,-6,-40,6,-40);
    }
  }else if(s.key==='supply'){
    for(const [a,b] of [[-18,-34],[18,-34],[0,-52]]){
      oval(a,b,18,16,'#ac8250');box(a-7,b-16,14,6,wood);
    }
    for(const k of [-1,1])line('#efd097',3,k*26,-5,k*21,done?-13:-47,k*(done?43:14),done?-3:-62);
  }else if(s.key==='volley'){
    c.save();c.translate(0,-38);c.rotate(done?-.8:.65);
    box(-5,-37,10,67,edge);
    line(ink,10,-45,-6,-28,-22,28,-22,45,-6);
    line(brass,5,-45,-6,-28,-22,28,-22,45,-6);
    line('#ecdbb9',2,-45,-6,0,done?-5:19,45,-6);
    if(!done){line(iron,4,0,-44,0,16);line('#bcd1d7',4,-6,-34,0,-45,6,-34)}
    c.restore();
  }else if(s.key==='ferry'){
    for(const k of [-1,1]){
      box(k*24-6,-56,12,48,wood);box(k*24-8,-59,16,9,brass);
      if(done)line('#d3bc8c',4,k*24,-43,k*55,-62,k*78,-69);
      else for(let i=0;i<4;i++)oval(k*24,-29-i*4,10,3,'#bd996a');
    }
    line('#c0a376',3,-26,-44,1,-34,26,-44);
  }else{
    const wind=s.key==='winch',open=s.key==='sluice'?done:!done;
    if(!wind){
      box(-31,-53,62,35,'#26323b');
      if(open)for(let i=-2;i<=2;i++)line('#76a8b9',4,i*11,-43,i*11,-12+5*Math.sin(t*4+i));
      else for(let i=-2;i<=2;i++)box(i*11-5,-49,10,30,iron);
    }
    box(-6,-69,12,51,wood);
    c.save();c.translate(0,-49);c.rotate(t*(wind?(done?-1:1):open?.65:0));
    oval(0,0,24,24,wood);oval(0,0,18,18,iron);
    for(let i=0;i<8;i++){c.rotate(TAU/8);box(-3,-29,6,29,edge)}
    oval(0,0,8,8,brass);c.restore();
    if(wind){const d=done?-1:1;line('#b55c45',7,0,-74,24*d,-73+4*Math.sin(t*3),40*d,-76)}
  }
  c.restore();
  if(!near||g.seal||raidFighting(g))return;
  const color=done?'#a3dbbd':available?'#ffdb87':'#c5bcad';
  txt(c,done?'已'+s.label:available?s.label:'清除守卫',x,y-90*Z-3*Math.sin(t*2),'700 12px '+FONT,color,'center',3);
}
