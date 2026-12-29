// 封印星台中心对齐世界原点。地图脚点是投影平面坐标，战斗、撞墙和引冲撞用世界坐标。
const XSCALE=3.7,XW=2048*XSCALE,XH=2048*XSCALE,XL=SX-1024*XSCALE,XT=SY-835*XSCALE;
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

// 地标中心、五人重整位置。从南缘广场出发，沿用正式版分区号。
const tgSites=[
  [2,'破碎广场',1024,1760,1024,1850],
  [3,'古树祭坛',190,1310,250,1380],
  [4,'星陨大道',455,1280,485,1390],
  [5,'悬崖栈道',726,1260,726,1360],
  [6,'残破山门',515,810,494,859],
  [7,'朱厌巢穴',275,612,273,713],
  [8,'地下矿道',580,390,580,390],
  [9,'水晶矿洞',970,516,958,562],
  [10,'矿坑吊桥',1024,175,752,175],
  [11,'地下暗河',1490,390,1542,411],
  [12,'诸怀兽栏',1773,612,1777,713],
  [13,'登星长阶',1533,810,1547,864],
  [14,'观星殿',1024,1120,1024,1188],
  [15,'封印星台',1024,835,1024,894]
];
function tgZone(x,y){
  const east=x>1024,u=east?2048-x:x;
  if(y<270&&u>605||y<227&&u>545)return 10;
  // 在东侧贴墙也属于暗河，闭墙时不能通过重整回到断壁另一面。
  if(x>741&&x<=1253&&y>317&&y<667){
    const w=tgGate,[X,Y]=tgXY(x,y);
    return (X-SX-w.x)*w.nx+((Y-SY)/KY-w.y)*w.ny<=0?9:11
  }
  // 山门与长阶的内侧绕道隔地缝通向矿区，切换地名时不把岩壁边缘误报成另一侧。
  const bank=Math.min(531,340+1.33*(y-411),405+1.35*(766-y));
  if(!east&&x<233&&y>=384&&y<410)return 7;
  if(y>=410&&y<775&&u<bank)return east?12:7;
  // 星台的战斗圆和下阶同属一处。靠近两翼的斜坡和门外三处出入口隔沟相望。
  if(y>685&&u>=873&&y<958)return 15;
  const spur=Math.max(716,719+.48*(y-938),y-274);
  if(y>785&&y<1320&&u>Math.min(800,spur))return 14;
  if(east&&y>=1320)return 2;
  if(!east&&y>=952){
    if(y>=1490&&x>882||y>=1576&&x>=691||y>=1650&&x>551)return 2;
    if(x>Math.max(575,605+(y-1400)*1.03))return 5;
    if(y>=1018)return x<Math.max(330,360-.3*(y-1018),360+(y-1440)*.91)?3:4
  }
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
    // 与正式星陨大道保持同一编制。组号和镇压不变，重整仍按出生键还原。
    if(zone===4&&g.ks.lv===20)mobs=mobs.replace(/^zealot /,'');
    const row=[room,...pt,percent*100,mobs];
    row.pack=groups.filter(s=>s[0]===room).length;
    if(via.length)row.patrol=[pt,...via.map(p=>tgXY(...p))];
    groups.push(row);
    return row
  }
  // 三条外城路各 15%。按正式 3 层的组次布置，栈道两端留给精英，木栈直段不驻怪。
  pack(2,968,1738,5,'zealot zealot zealot acolyte');
  pack(2,1135,1800,5,'shard shard shard zealot');
  pack(3,246,1582,5,'acolyte acolyte zealot zealot');
  pack(3,179,1310,5,'hpriest zealot zealot');
  pack(3,227,1086,5,'hpriest acolyte zealot zealot');
  pack(4,584,1502,5,'zealot zealot zealot zealot zealot acolyte');
  pack(4,449,1269,5,'zealot zealot zealot zealot shard shard');
  pack(4,452,1075,5,'zealot zealot zealot zealot acolyte acolyte');
  pack(5,798,1468,7,'greymane zealot zealot');
  pack(5,698,1066,8,'hook acolyte acolyte');
  pack(6,455,789,5,'zealot zealot acolyte acolyte');
  pack(6,624,830,5,'hook zealot zealot zealot acolyte');
  pack(7,275,612,0,'badger');
  pack(8,411,386,5,'shard shard shard acolyte');
  // 贴近矿洞实走线，避开景物碰撞，保留从岔道绕行的空间。
  pack(8,665,452,5,'zealot zealot shard shard');
  pack(9,902,488,7,'shardmom shard shard shard');
  pack(9,1147,500,8,'zealot cboar zealot');
  // 两端驻点避让桥口，桥面一队整组来回巡逻。
  pack(10,676,141,5,'zealot zealot zealot acolyte');
  pack(10,910,175,5,'zealot greymane zealot zealot',[1138,175]);
  pack(10,1366,182,5,'zealot zealot acolyte acolyte');
  // 暗河按完整编制起步。首次清路和接战时再根据本趟联动锁定守军。
  pack(11,1408,456,7,'shard shard shard acolyte');
  pack(11,1664,394,7,'zealot zealot zealot acolyte shard');
  pack(12,1773,612,0,'tusk');
  pack(13,1489,774,7,'zealot zealot acolyte acolyte');
  pack(13,1714,828,8,'shard shard shard hpriest');
  pack(13,1435,832,8,'zealot zealot acolyte hpriest').extra=true;
  pack(13,1728,939,5,'shard shard shard acolyte').extra=true;
  // 主守卫拦在星台前，殿后两翼各一组侧卫可供补足镇压。巨像复用原战斗世界坐标。
  pack(14,942,1000,5,'hook zealot zealot acolyte');
  pack(14,1104,1000,6,'shardmom shard shard hpriest');
  pack(14,905,1184,5,'zealot zealot hpriest').extra=true;
  pack(14,1144,1187,5,'acolyte zealot zealot shard').extra=true;
  pack(15,1024,835-70*KY/XSCALE,0,'golem');
  // 废车道接广场东口与长阶，四处车队各有一组护卫。可贴外壁绕过，不列入西行清路。
  pack(2,1356,1717,7,'zealot zealot acolyte shard').extra=true;
  pack(2,1600,1555,7,'shard shard shard acolyte').extra=true;
  pack(2,1722,1358,7,'greymane zealot zealot').extra=true;
  pack(13,1750,1115,7,'hook acolyte acolyte').extra=true;
  // 坑心两条斜坡的守卫。横穿观星殿去另一翼也能迎战，不影响双王解锁和星台机制圈。
  pack(14,813,941,9,'zealot zealot acolyte shard').extra=true;
  pack(14,1235,942,8,'zealot zealot acolyte shard').extra=true;
  // 山门绕王的岔口也通向矿洞，不经地下矿道北段。
  pack(8,680,545,6,'shard shard zealot acolyte').extra=true;
  // 山门内侧面对横穿观星殿的队伍。靠外侧进猿巢可以绕开。
  pack(6,570,761,9,'greymane zealot zealot acolyte').extra=true;
  g.tw={a:0,b:9,last:0,where:0,next:0,beaten:groups.map(()=>false),skipped:groups.map(()=>false),discovered:new Set([0])};
};
const tgPlace=twPlaceParty;
twPlaceParty=function(g,i){
  const q=g.tw;
  q.destination=null;q.aim=null;q.interest=null;g.five.walk=g.five.order=false;
  tgPlace(g,i)
};
