// 图集中心对齐世界原点。地图脚点是投影平面坐标，战斗、撞墙和引冲撞用世界坐标。
const XSCALE=3.7,XW=2048*XSCALE,XH=1024*XSCALE,XL=SX-1024*XSCALE,XT=SY-512*XSCALE;
const tgXY=(x,y)=>[XL+x*XSCALE,XT+y*XSCALE];
const tgUV=(x,y)=>[(x-XL)/XSCALE,(y-XT)/XSCALE];
const tgArt=new Image();
tgArt.src='data:image/webp;base64,@@TG_MAP@@';
function tgWallGeometry(){
  return {...unproj(...tgXY(1205,473)),nx:.8,ny:-.6,half:220}
}
const tgGate=tgWallGeometry();
let tgWallOpen=false;
function tgSolid(X,Y){
  const x=(X-XL)/XSCALE,y=(Y-XT)/XSCALE;
  if(tgField(x,y)>0)return true;
  if(Math.abs(x-1205)<45&&Math.abs(y-473)<37){
    const w=tgGate,a=X-SX-w.x,b=(Y-SY)/KY-w.y;
    const side=Math.abs(a*w.ny-b*w.nx);
    if(Math.abs(a*w.nx+b*w.ny)<=12&&side<=w.half&&(!tgWallOpen||side>=w.half*.66))return true
  }
  for(const [a,b,w,h] of tgRocks)
    if(Math.abs(x-a)<w&&Math.abs(y-b)<h&&((x-a)/w)**2+((y-b)/h)**2<1)return true;
  return false
}

// 地标中心、五人重整位置。地下矿道在数组首位，原本的分区号和组别保留。
const tgSites=[
  [8,'地下矿道',580,390,580,390],
  [6,'残破山门',515,810,494,859],
  [7,'朱厌巢穴',275,612,273,713],
  [10,'矿坑吊桥',1024,175,752,175],
  [9,'水晶矿洞',970,516,958,562],
  [11,'地下暗河',1490,390,1542,411],
  [12,'诸怀兽栏',1773,612,1777,713],
  [13,'登星长阶',1533,810,1547,864]
];
function tgZone(x,y){
  const east=x>1024,u=east?2048-x:x;
  if(y<270&&u>605||y<227&&u>545)return 10;
  // 在东侧贴墙也属于暗河，闭墙时不能通过重整回到断壁另一面。
  if(x>741&&x<=1253&&y>317&&y<667){
    const w=tgGate,[X,Y]=tgXY(x,y);
    return (X-SX-w.x)*w.nx+((Y-SY)/KY-w.y)*w.ny<=0?9:11
  }
  if(tgOval(u,y,275,612,222,169)<=0||u<370&&y>399&&y<765)return east?12:7;
  if(y>593)return east?13:6;
  return east?11:8
}
const tgRoomIds=new Map(tgSites.map(([zone],i)=>[zone,i]));
twRoom=function(p){
  return tgRoomIds.get(tgZone(...tgUV(...plane(p))))
};
twBind=function(g){
  twRealm='ruins';twMapButtons=[];tgInitNav();
  rooms=tgSites.map(([zone,name,x,y,a,b],gate)=>({zone,name,center:tgXY(x,y),at:tgXY(a,b),gate}));
  groups=[];
  function pack(zone,x,y,percent,mobs,...via){
    const room=tgRoomIds.get(zone),pt=tgXY(x,y);
    const row=[room,...pt,percent*100,mobs];
    row.pack=groups.filter(s=>s[0]===room).length;
    if(via.length)row.patrol=[pt,...via.map(p=>tgXY(...p))];
    groups.push(row);
    return row
  }
  // 3 层原组别，两条过坑路径各算 15%。没有外城分路，地下暗河保留完整驻防。
  pack(8,429,316,5,'shard shard shard acolyte');
  pack(8,667,391,5,'zealot zealot shard shard');
  pack(6,363,848,5,'zealot zealot acolyte acolyte');
  pack(6,603,775,5,'hook zealot zealot zealot acolyte');
  pack(7,275,612,0,'badger');
  // 两端驻点避让桥口，桥面一队整组来回巡逻。
  pack(10,676,141,5,'zealot zealot zealot acolyte');
  pack(10,910,175,5,'zealot greymane zealot zealot',[1138,175]);
  pack(10,1366,182,5,'zealot zealot acolyte acolyte');
  pack(9,904,497,7,'shardmom shard shard shard');
  pack(9,1147,500,8,'zealot cboar zealot');
  pack(11,1408,368,7,'shard shard shard acolyte');
  pack(11,1639,350,7,'zealot zealot zealot acolyte shard');
  pack(12,1773,612,0,'tusk');
  pack(13,1446,755,7,'zealot zealot acolyte acolyte');
  pack(13,1627,825,8,'shard shard shard hpriest');
  pack(13,1381,821,5,'zealot zealot acolyte').extra=true;
  pack(13,1636,893,5,'shard shard shard acolyte').extra=true;
  g.tw={a:0,b:9,last:0,where:0,next:0,beaten:groups.map(()=>false),skipped:groups.map(()=>false),discovered:new Set([0])};
};
const tgPlace=twPlaceParty;
twPlaceParty=function(g,i){
  const q=g.tw;
  q.destination=null;q.aim=null;q.interest=null;g.five.walk=g.five.order=false;
  tgPlace(g,i)
};
