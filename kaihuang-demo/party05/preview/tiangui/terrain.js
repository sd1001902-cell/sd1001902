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
  [3,'寒泉渡',1236,1545,1118,1520],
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

// 谷口保留开场安全区。沿途驻军只在视线内接战，首领警戒范围不变。
function tgAlert(e){
  if(e.kind==='boss')return 128;
  return e.twIdx===0?106:162
}
twBind=function(g){
  twRealm='tiangui';twMapButtons=[];tgInitNav();
  rooms=tgSites.map(([zone,name,x,y,a,b],gate)=>({zone,name,center:tgXY(x,y),at:tgXY(a,b),gate}));
  groups=[];
  // 高层让驻军补齐远近搭配。原有单位和重整索引不变，巡逻沿原线往返。
  function pack(zone,x,y,percent,mobs,extra,...via){
    const lv=g.ks.lv;
    if(extra&&lv>=5)for(const name of extra.split(' ').slice(0,lv>=15?3:lv>=10?2:1))mobs+=' tg_'+name;
    const room=rooms.findIndex(r=>r.zone===zone),pt=tgXY(x,y);
    const row=[room,...pt,percent*100,mobs];
    row.pack=groups.filter(s=>s[0]===room).length;
    if(via.length)row.patrol=[pt,...via.map(p=>tgXY(...p))];
    groups.push(row)
  }
  // 入门层尚无增援，西侧小队前出守住沿崖的近路，避免少人队形在路边留下过宽缺口。
  const advance=g.ks.lv<5;
  // 海口三路。东岸和中央都有驻军，西岸绕行可避开谷口东坡头领。
  pack(2,768,1812,14,'tg_lingyu tg_luoyu tg_lingyu tg_luoyu','lingyu');
  pack(2,854,1730,12,'tg_lingyu tg_luoyu','lingyu gui lingyu');
  pack(3,1224,1508,24,'tg_lingyu tg_chiru tg_luoyu tg_lingyu','lingyu');
  pack(3,1010,1578,14,'tg_luoyu tg_lingyu','lingyu changshe gui');
  pack(4,873,1491,20,'tg_lingyu tg_gui tg_luoyu tg_lingyu','luoyu');
  pack(4,advance?568:660,advance?1628:1632,12,'tg_lingyu tg_luoyu','lingyu gui lingyu');
  pack(5,advance?424:333,advance?1496:1493,24,'tg_lingyu tg_changshe tg_lingyu','lingyu luoyu');
  pack(4,584,1386,12,'tg_luoyu tg_lingyu','lingyu luoyu gui');
  // 伏波长蛇和翻鳞肥遗各示范一场首领机制，不进首领的作战区域。
  pack(6,362,1218,12,'tg_mingshe tg_shengyu','qitu mingshe',[414,1178],[390,1172]);
  pack(6,423,1110,14,'tg_mingshe tg_changshe tg_qitu','mingshe shengyu');
  pack(7,267,957,0,'tg_dashe','');
  // 北坡沿线分成三片，中央的巡逻不到左右两队的警戒位置。
  pack(8,510,819,12,'tg_mingshe tg_shengyu tg_mingshe','mingshe qitu');
  pack(8,708,685,14,'tg_qitu tg_mingshe','mingshe shengyu qitu',[775,690],[822,690]);
  pack(8,1034,778,12,'tg_shengyu tg_suanyu tg_mingshe','feiyi mingshe');
  // 两队巡逻都在桥头横穿，轮流退入北侧与南侧肩台，桥面不驻怪。
  pack(9,541,1139,16,'tg_mingshe tg_suanyu tg_shengyu','mingshe qitu',[546,1210],[494,1249]);
  pack(9,990,1252,10,'tg_shengyu tg_mingshe','mingshe qitu',[985,1206],[1008,1154]);
  pack(10,1164,1191,12,'tg_shengyu tg_mingshe','mingshe qitu',[1113,1176],[1138,1126]);
  pack(10,1114,1080,14,'tg_mingshe tg_feiyi tg_shengyu','mingshe qitu');
  pack(11,695,468,14,'tg_mingshe tg_qitu tg_shengyu','mingshe qitu');
  pack(11,846,507,10,'tg_mingshe tg_suanyu','mingshe shengyu');
  pack(12,1269,957,0,'tg_longchi','');
  // 峰顶双路两侧各可获取 32% 镇压，九凤倒下后仍可折返补足镇压。
  pack(13,472,389,16,'tg_mingshe tg_shengyu tg_qitu','mingshe qitu',[411,349],[360,420]);
  pack(13,520,343,16,'tg_shengyu tg_mingshe','mingshe shengyu qitu');
  pack(14,advance?1068:1093,advance?401:389,16,'tg_mingshe tg_feiyi tg_shengyu','mingshe shengyu');
  pack(14,1013,344,16,'tg_mingshe tg_suanyu','mingshe qitu shengyu');
  pack(15,768,220,0,'tg_jiufeng','');
  g.tw={a:3,b:9,last:0,where:0,next:0,beaten:groups.map(()=>false),skipped:groups.map(()=>false),discovered:new Set([0])};
};
const tgPlace=twPlaceParty;
twPlaceParty=function(g,i){
  const q=g.tw;
  q.destination=null;q.aim=null;q.interest=null;g.five.walk=g.five.order=false;
  tgPlace(g,i)
};

// 谷口东坡、双王门前、过山雪道和两条登顶路都有独立的头领。沿用 05 的选人和技能规则。
const tgGuardIndex=twGuardIndex;
twGuardIndex=function(g,i){
  const s=groups[i];
  if(!g.tw||!g.ks||g.dgId!=='tiangui'||!s||g.ks.lv<5)return tgGuardIndex(g,i);
  const z=rooms[s[0]].zone;
  if(s.pack!==1||![2,8,10,13].includes(z))return tgGuardIndex(g,i);
  const ids=s[4].split(' ');
  return ids.findIndex(id=>MOB[id].elite||!MOB[id].ranged)
};

// 高层增援沿地图自己的曲线成长，只影响驻守小怪，保留 05 头领、词缀和技能时序。
const tgTuneBase=twTuneMob;
twTuneMob=function(g,e){
  tgTuneBase(g,e);
  if(g.dgId!=='tiangui'||!g.tw||!g.ks||g.raid||!e.ksKey||e.kind==='boss'||e.sumBy)return;
  // 谷口东坡、象骨脊是重装正面。沿两翼清岸边驻军的路线更长，选对支路能省下战斗时间。
  const row=groups[e.twIdx],zone=rooms[row[0]].zone;
  const ridge=(zone===2||zone===4)&&row.pack>0;
  const bank=(zone===3||zone===5)&&row.pack===0;
  const extra=(ridge ? .90 : bank ? .44 : .66)*clamp((g.ks.lv-10)/10,0,1);
  e.hp=e.hpMax=Math.round(e.hpMax*(1+extra))
};
