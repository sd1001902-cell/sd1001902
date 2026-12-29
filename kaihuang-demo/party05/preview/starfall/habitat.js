// 图集单位。烘焙地表与实地行走使用同一条边界。负值为陆地，正值为陨坑或暗河。
// 断壁与石柱由实时碰撞另算。此文件不读取页面、战斗状态和角色存档。
function tgOval(x,y,a,b,w,h){
  const u=(x-a)/w,v=(y-b)/h;
  return (Math.sqrt(u*u+v*v)-1)*Math.min(w,h)
}
function tgJoin(a,b,r){
  const t=Math.max(0,r-Math.abs(a-b));
  return Math.min(a,b)-t*t/(4*r)
}
function tgSlope(u,y,a,b,c,d,r){
  const x=c-a,h=d-b,t=Math.max(0,Math.min(1,((u-a)*x+(y-b)*h)/(x*x+h*h)));
  const dx=u-a-x*t,dy=y-b-h*t;
  return Math.sqrt(dx*dx+dy*dy)-r
}
// 两岸各有外圈首领场和内侧通路，中间挖空一条地缝。入口沿崖错位，不能直穿地缝。
function tgBank(x,y,u,east){
  const hall=tgOval(u,y,275,612,222,169);
  const gate=tgOval(u,y,515,810,east?193:167,east?133:122);
  const upper=east
    ?Math.min(tgSlope(u,y,227,508,274,324,71),tgSlope(u,y,274,324,538,387,66))
    :Math.min(tgSlope(u,y,181,515,321,315,68),tgSlope(u,y,321,315,511,343,73));
  const lower=east
    ?Math.min(tgSlope(u,y,281,734,366,842,62),tgSlope(u,y,366,842,525,796,70))
    :Math.min(tgSlope(u,y,223,708,294,818,68),tgSlope(u,y,294,818,466,844,65));
  const bypass=east
    ?Math.min(tgSlope(u,y,535,444,642,602,66),tgSlope(u,y,642,602,576,755,56))
    :Math.min(tgSlope(u,y,539,430,658,548,56),tgSlope(u,y,658,548,628,733,60));
  const outer=tgJoin(tgJoin(upper,lower,50),gate,58);
  const head=tgOval(u,y,east?558:580,375,east?180:151,east?118:115);
  const ascent=east
    ?Math.min(tgSlope(u,y,511,335,562,180,65),tgSlope(u,y,562,180,721,168,77))
    :Math.min(tgSlope(u,y,581,301,665,163,69),tgSlope(u,y,665,163,737,179,73));
  const lookout=tgOval(u,y,742,175,94,98);
  const terrace=tgJoin(tgJoin(ascent,lookout,42),head,42);
  const cliff=tgJoin(tgJoin(outer,bypass,42),terrace,42);
  const weather=8*Math.sin(x*.028+y*.041)+5*Math.sin(x*.057-y*.034)
    +3*Math.sin(x*.10+y*.079)+1.6*Math.sin(x*.189-y*.201);
  // 保留完整的双王机制场和等候台。吊桥在两岸各压进 25，边界沿桥头截直。
  const land=Math.min(hall,tgJoin(hall,cliff,38)+weather);
  return Math.max(land,u-800)
}
function tgNorth(x,y){
  const east=x>1024,u=east?2048-x:x;
  let s=u<870?tgBank(x,y,u,east):400;
  if(y<325)return Math.min(s,Math.max(775-u,Math.abs(y-175)-40));
  if(x<520||x>1520||y>705)return s;
  // 浅色车辙折入矿场。东侧洞口逐渐收窄，肩部留给引冲撞的坦克。
  const shaft=tgSlope(x,y,676,419,894,523,61);
  const cavern=tgOval(x,y,961,516,165,119);
  const neck=tgSlope(x,y,1081,529,1310,424,40);
  const mouth=tgSlope(x,y,1310,424,1454,404,50);
  const edge=6*Math.sin(x*.041-y*.028)+4*Math.sin(x*.058+y*.037)+2*Math.sin(y*.16-x*.095);
  const inner=tgJoin(tgJoin(shaft,cavern,39),tgJoin(neck,mouth,38),45);
  // 洞口按游戏世界中断壁的切线收边，断壁法向为 (.8,-.6)，两端嵌入坑壁。
  const a=(x-1205)*.8-(y-473)*.6/.62,b=(x-1205)*.6+(y-473)*.8/.62;
  const rim=30-Math.abs(a),trim=Math.abs(b)-54-Math.max(0,-rim)*1.35;
  return tgJoin(s,Math.max(inner+edge,trim*.62),32)
}
// 坑心高台与两翼只通过观星殿相连。星台的世界半径 500 外留一圈站位余量。
function tgObservatory(x,y,u){
  const seal=tgOval(x,y,1024,835,545/3.7,545*.62/3.7);
  const hall=tgOval(x,y,1024,1120,208,144);
  const stair=tgSlope(x,y,1024,891,1024,1073,60);
  const spur=Math.min(tgSlope(u,y,582,809,749,880,62),tgSlope(u,y,749,880,887,1075,60));
  const edge=4*Math.sin(x*.043+y*.022)+3*Math.sin(y*.067-x*.059);
  return tgJoin(seal,tgJoin(tgJoin(hall,spur,28)+edge,stair,32),19)
}
// 祭坛贴外崖，车马大道穿过旧城中段，悬崖栈道贴陨坑。三路只在广场与山门汇合。
function tgOuter(x,y){
  const edge=7*Math.sin(x*.027-y*.043)+5*Math.sin(x*.052+y*.037)+2*Math.sin(x*.127-y*.095);
  const square=tgOval(x,y,1024,1760,332,210);
  const cart=Math.min(tgSlope(x,y,1210,1760,1510,1715,89),tgSlope(x,y,1510,1715,1765,1490,82),
    tgSlope(x,y,1765,1490,1812,1160,77),tgSlope(x,y,1812,1160,1650,871,79));
  const stop=tgOval(x,y,1789,1325,131,180);
  const east=tgJoin(cart,stop,37);
  if(x>1100)return tgJoin(square,east,54)+edge;
  const roots=Math.min(tgSlope(x,y,822,1810,510,1790,71),tgSlope(x,y,510,1790,230,1580,73),
    tgSlope(x,y,230,1580,190,1310,76),tgSlope(x,y,190,1310,221,1080,68),tgSlope(x,y,221,1080,380,861,67));
  const temple=tgJoin(roots,tgOval(x,y,190,1310,126,165),42);
  const avenue=Math.min(tgSlope(x,y,844,1700,486,1430,91),tgSlope(x,y,486,1430,441,1230,90),
    tgSlope(x,y,441,1230,472,890,87));
  // 笔直的临崖木栈留出两侧栏杆。两个端台向山门与广场各伸出一截。
  const top=tgSlope(x,y,726,1080,608,874,56);
  const bottom=tgSlope(x,y,726,1440,921,1620,66);
  const ramp=Math.max(Math.min(top,bottom)+edge,Math.min(y-1130,1390-y));
  const deck=Math.max(Math.abs(x-726)-50,1080-y,y-1440);
  const land=tgJoin(square,Math.min(temple,avenue),38)+edge;
  // 两条内路在南端以极小夹角汇入广场，保留最后一段楔形沟槽，防止中途斜切。
  const split=Math.min(y-1390,1576-y,24-Math.abs(x-605-(y-1400)*1.03));
  return Math.max(Math.min(tgJoin(land,ramp,28),deck),split)
}
function tgField(x,y){
  const north=y<1020?tgNorth(x,y):400;
  if(y<684)return north;
  const u=x>1024?2048-x:x;
  const center=y<1480&&u>475?tgObservatory(x,y,u):400;
  const outer=y>760?tgOuter(x,y):400;
  return tgJoin(north,Math.min(center,outer),30)
}
// 占地只按岩石脚下的椭圆计。左环、两桥头、露天晶矿、右环。
const tgRocks=[
  [265,339,16,10],[402,367,18,11],[480,302,12,8],[628,312,16,10],
  [478,423,12,8],[633,584,14,8],[671,696,13,9],[362,803,12,8],
  [466,735,18,10],[566,887,15,9],[367,884,14,9],
  [619,194,11,8],[713,111,17,8],[767,248,14,9],
  [1290,117,13,9],[1346,244,16,9],[1477,142,14,8],
  [766,417,12,9],[812,517,14,9],[934,436,17,10],[1011,593,15,10],
  [1031,446,13,8],[1072,559,11,7],[1344,452,13,8],
  [1478,313,15,9],[1613,391,13,9],[1688,320,19,10],[1779,363,16,9],
  [1383,568,12,8],[1433,691,13,9],[1547,723,11,7],
  [1656,769,13,8],[1694,851,15,9],[1474,893,14,9],
  // 观星殿的石阶、南门废墟、祭坛外圈、大道和车道边缘。三处首领场始终留空。
  [705,814,14,9],[1347,820,14,8],[854,1090,12,8],[1191,1082,15,9],
  [1002,1235,14,9],[1083,1227,12,8],[833,1850,17,10],[1199,1886,15,8],
  [784,1704,14,10],[1142,1642,15,9],[655,1830,13,9],[504,1744,13,8],
  [283,1674,12,8],[197,1527,14,9],[114,1287,19,10],[276,1256,15,9],
  [186,1118,11,7],[292,1060,11,8],[443,1024,14,8],[508,1165,16,10],
  [401,1318,14,9],[543,1410,12,8],[655,1499,13,8],[902,1549,13,8],
  [1322,1690,12,9],[1462,1775,16,10],[1603,1687,13,9],[1659,1514,12,8],
  [1779,1510,14,9],[1866,1372,15,9],[1713,1280,16,10],[1856,1145,15,8],
  [1693,1045,14,8],[1750,971,13,8]
];
