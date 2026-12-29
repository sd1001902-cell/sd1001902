// 九凤云台中央对齐 05 世界原点，沿用原版的纵向投影比例与战斗单位。
const XSCALE=3.7,XW=1536*XSCALE,XH=2048*XSCALE,XL=SX-768*XSCALE,XT=SY-220*XSCALE;
const tgXY=(x,y)=>[XL+x*XSCALE,XT+y*XSCALE];
const tgUV=(x,y)=>[(x-XL)/XSCALE,(y-XT)/XSCALE];
const tgArt=new Image();
tgArt.src='data:image/webp;base64,@@TG_MAP@@';
function tgSolid(X,Y){
  const x=(X-XL)/XSCALE,y=(Y-XT)/XSCALE;
  if(tgField(x,y)>0)return true;
  for(const [a,b,w,h] of tgRocks)
    if(Math.abs(x-a)<w&&Math.abs(y-b)<h&&((x-a)/w)**2+((y-b)/h)**2<1)return true;
  return false
}

// 分区号与原天柜一致。地标中心用于地图和区域判断，最后两列是避开巡逻全程的重整点。
const tgSites=[
  [2,'冰川谷口',768,1860,768,1860],
  [3,'寒泉渡',1236,1545,1113,1530],
  [4,'巨象径',768,1530,760,1595],
  [5,'伏波巢',300,1545,404,1563],
  [6,'冰脊关',456,1187,415,1302],
  [7,'巴蛇冰窟',267,957,302,1068],
  [8,'云巅雪道',768,702,771,736],
  [9,'悬链栈',768,1212,768,1212],
  [10,'风鸣台',1080,1187,1113,1263],
  [11,'天门关',768,485,767,542],
  [12,'螭蟠台',1269,957,1231,1068],
  [13,'风雪台',395,394,444,463],
  [14,'北极天阶',1141,394,1190,374],
  [15,'九凤云台',768,220,768,319]
];
function tgZone(x,y){
  const east=x>768,u=east?1536-x:x;
  if(y>=1725)return 2;
  // 南麓三路在滩头分开。沿外崖直上首领场时不经过内侧的两处桥头。
  if(y>1368||y>=1270&&u<330)return u>=530+Math.max(0,y-1540)*.6?4:east?3:5;
  if(y<=600){
    // 云台外沿与 habitat.js 使用同一椭圆。两条登顶坡越过西、东切线后也属于云台。
    if(tgOval(x,y,768,220,228,163)<=0||u>=540&&y<=320)return 15;
    if(y>=380&&u>=565||y>490)return 11;
    return east?14:13
  }
  if(u>=480+Math.max(0,y-1212)&&y>=1119&&y<=1278)return 9;
  if(y<818&&(u>348||y<790)||y<899&&u>473)return 8;
  if(u<330||u<475&&y<1112&&(u<362||y<1025))return east?12:7;
  return east?10:6
}
twRoom=function(p){
  return tgZone(...tgUV(...plane(p)))-2
};
twBind=function(g){
  twRealm='tiangui';twMapButtons=[];tgInitNav();
  rooms=tgSites.map(([zone,name,x,y,a,b],gate)=>({zone,name,center:tgXY(x,y),at:tgXY(a,b),gate}));
  groups=[];
  function pack(zone,x,y,percent,mobs,...via){
    const room=rooms.findIndex(r=>r.zone===zone),pt=tgXY(x,y);
    const row=[room,...pt,percent*100,mobs];
    row.pack=groups.filter(s=>s[0]===room).length;
    if(via.length)row.patrol=[pt,...via.map(p=>tgXY(...p))];
    groups.push(row)
  }
  // 海口三路。潮音和伏听分别放在东西两岸，中央象骨脊留有绕开老龟的宽坡。
  pack(2,768,1812,14,'tg_lingyu tg_luoyu tg_lingyu tg_luoyu');
  pack(2,927,1765,10,'tg_lingyu tg_luoyu');
  pack(3,1198,1485,20,'tg_lingyu tg_chiru tg_luoyu tg_lingyu');
  pack(3,1303,1597,10,'tg_luoyu tg_lingyu');
  pack(4,764,1500,20,'tg_lingyu tg_gui tg_luoyu tg_lingyu');
  pack(4,695,1639,10,'tg_lingyu tg_luoyu');
  pack(5,333,1493,20,'tg_lingyu tg_changshe tg_lingyu');
  pack(5,222,1581,10,'tg_luoyu tg_lingyu');
  // 伏波长蛇和翻鳞肥遗各示范一场首领机制，不进首领的作战区域。
  pack(6,362,1218,10,'tg_mingshe tg_shengyu',[414,1178],[390,1132]);
  pack(6,405,1077,14,'tg_mingshe tg_changshe tg_qitu');
  pack(7,267,957,0,'tg_dashe');
  // 北坡沿线分成三片，中央的巡逻不到左右两队的警戒位置。
  pack(8,496,796,10,'tg_mingshe tg_shengyu tg_mingshe');
  pack(8,725,654,10,'tg_qitu tg_mingshe',[774,665],[823,683]);
  pack(8,1037,796,10,'tg_shengyu tg_suanyu tg_mingshe');
  // 两队巡逻都在桥头横穿，轮流退入北侧与南侧肩台，桥面不驻怪。
  pack(9,541,1139,16,'tg_mingshe tg_suanyu tg_shengyu',[546,1210],[494,1249]);
  pack(9,990,1252,10,'tg_shengyu tg_mingshe',[985,1206],[1008,1154]);
  pack(10,1164,1191,10,'tg_shengyu tg_mingshe',[1113,1176],[1138,1126]);
  pack(10,1136,1059,14,'tg_mingshe tg_feiyi tg_shengyu');
  pack(11,695,468,14,'tg_mingshe tg_qitu tg_shengyu');
  pack(11,846,507,10,'tg_mingshe tg_suanyu');
  pack(12,1269,957,0,'tg_longchi');
  // 峰顶双路各留一组 16%，九凤倒下后仍可折返补足镇压。
  pack(13,473,397,16,'tg_mingshe tg_shengyu tg_qitu',[411,347],[360,420]);
  pack(13,529,282,10,'tg_shengyu tg_mingshe');
  pack(14,1093,389,16,'tg_mingshe tg_feiyi tg_shengyu');
  pack(14,1018,288,10,'tg_mingshe tg_suanyu');
  pack(15,768,220,0,'tg_jiufeng');
  g.tw={a:3,b:9,last:0,where:0,next:0,beaten:groups.map(()=>false),skipped:groups.map(()=>false),discovered:new Set([0])};
};
const tgPlace=twPlaceParty;
twPlaceParty=function(g,i){
  const q=g.tw;
  q.destination=null;q.aim=null;q.interest=null;g.five.walk=g.five.order=false;
  tgPlace(g,i)
};
