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
  // 巢穴树桩和兽栏残墙各有独立的北侧台地，入口分别绕过绳桩、铜墙。
  const rim=east?tgSlope(x,y,1634,425,1911,426,52):
    Math.min(tgSlope(x,y,91,451,123,494,52),tgSlope(x,y,180,425,388,410,52));
  const land=Math.min(hall,tgJoin(tgJoin(hall,cliff,38)+weather,rim+weather*.32,20));
  return Math.max(land,u-800)
}
function tgNorth(x,y,skipDeck){
  const east=x>1024,u=east?2048-x:x;
  let s=u<870?tgBank(x,y,u,east):400;
  if(y<325)return skipDeck?s:Math.min(s,Math.max(775-u,Math.abs(y-175)-40));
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
  // 西矿道与崖肩在旧接缝中留下了一个浅孔，补齐两块岩体接触的窄鞍部。
  const seam=tgJoin(s,Math.max(inner+edge,trim*.62),32);
  if(x>640&&x<740&&y>456&&y<543)
    return tgJoin(seam,tgOval(x,y,688,497,27,16),12);
  return seam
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
function tgOuter(x,y,skipDeck){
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
  const deck=skipDeck?400:Math.max(Math.abs(x-726)-50,1080-y,y-1440);
  const land=tgJoin(square,Math.min(temple,avenue),38)+edge;
  // 两条内路在南端以极小夹角汇入广场，保留最后一段楔形沟槽，防止中途斜切。
  const together=Math.min(tgJoin(land,ramp,28),deck);
  if(y<=1380||y>=1610)return together;
  // 用顺坡收窄的圆头沟，接入天然崖壁。避免在谷底生成水平截面和悬空投影。
  const offset=1.7*Math.sin(y*.13)+1.05*Math.cos(y*.29);
  const axis=605+(y-1400)*1.03+offset;
  const side=(x-axis)*.697;
  const beyond=Math.max(0,((x-770)*1.03+y-1560)*.697);
  const channel=17.5-Math.hypot(side,beyond);
  const r=Math.max(0,Math.min(1,(y-1380)/42));
  return together+r*r*(3-2*r)*Math.max(0,channel-together)
}
function tgField(x,y,skipDeck=false){
  const north=y<1020?tgNorth(x,y,skipDeck):400;
  if(y<684)return north;
  const u=x>1024?2048-x:x;
  const center=y<1480&&u>475?tgObservatory(x,y,u):400;
  const outer=y>760?tgOuter(x,y,skipDeck):400;
  return tgJoin(north,Math.min(center,outer),30)
}
// 景物、碰撞和烘焙投影用同一份底座。每项为 [类型, 足底中心 x, y, 图宽, 镜像]。
// 接地矩形按原画各自的支承面量取，旗尾、挑檐和树冠允许探出，根和石脚不能。
const tgFeet={
  wreck:[.43,.10],tools:[.45,.125],ridge:[.445,.116],
  // 各自按树根、矿石底缘或车身占地，横伸的枝叶不截断道路。
  youngMaple:[.215,.083],highMaple:[.255,.093],leanMaple:[.219,.076],
  silkGinkgo:[.289,.088],geode:[.46,.104],spill:[.465,.115],
  maple:[.40,.14],ore:[.47,.12],scree:[.47,.12],lamp:[.29,.12],
  standard:[.34,.13],skip:[.43,.14],ginkgo:[.45,.13],armillary:[.40,.13],
  arch:[.41,.08],moon:[.25,.115],wagon:[.48,.15]
};
const tgStands=[
  // 西岸只在林地和巢穴树根处植枫，山门只有一座，跨在过道上。
  // 西崖的幼枫贴近岩肩，主树在低处，老枫横枝向矿口舒展。
  ['youngMaple',268,324,30,1],['leanMaple',396,342,60,1],['scree',301,268,24],
  ['highMaple',328,354,73],['highMaple',267,808,61,1],
  ['standard',362,803,32,1],
  // 山门右侧接紫晶岩，南侧是完整的星纹砖，门前门后都留空。
  ['arch',515,739,132],
  ['lamp',633,584,30,1],['ore',693,547,24,1],
  // 北壁与暗河。避让原画矿车、两座桥台和可破墙的冲撞线。
  ['geode',620,191,32],['ridge',713,111,40],['ore',767,247,34,1],
  ['ore',1290,117,35],['lamp',1346,244,30,1],['standard',1477,142,36,1],
  ['tools',808,536,35],['ore',934,436,27],
  ['ore',1011,593,34,1],['geode',1030,462,31],
  ['ore',1344,452,31,1],['ore',1434,293,33],['geode',1339,364,26,1],
  // 东坡不在长阶原画的两列灯柱上再压旗帜。
  // 翻斗落在断开的东轨旁，路口留一根指路旗，矿区其余车只保留原画。
  ['spill',1465,408,40],['standard',1688,320,42,1],
  ['ridge',1779,363,34],['lamp',1383,568,28,1],['scree',1433,675,29],
  ['geode',1506,532,26],['ridge',1725,862,28],
  // 内殿。上层浑仪坐在与星台连成一体的石托上，不挤占首领战斗圆。
  ['moon',705,814,29],['moon',1347,820,29,1],['armillary',864,1090,45],
  ['armillary',1184,1090,45,1],['moon',975,1230,28],['moon',1073,1230,28,1],
  ['moon',966,999,21],['moon',1082,999,21,1],
  ['armillary',902,795,46],['armillary',1146,795,46,1],
  // 广场已有门楼石狮与火盆。让开铺砖中央的行走面。
  // 广场南缘的方砖连续铺到崖顶。野树只在北坡和西侧土路扎根。
  ['silkGinkgo',1010,1605,63,1],['youngMaple',655,1840,33],
  // 祭坛两侧已有烛龛。保留主干及檐下留白，树和石头均退到崖线内。
  ['silkGinkgo',512,1743,58],['scree',460,1694,22,1],['lamp',393,1753,25,1],
  ['scree',283,1674,26],['silkGinkgo',197,1527,48,1],['lamp',271,1430,24,1],
  ['ginkgo',210,1213,125,1],['leanMaple',140,1435,51,1],
  ['standard',281,1052,28,1],['scree',301,907,27],
  // 大道和栈道之间保留连续的崖面，不沿地缝两边成排复制树。
  ['lamp',393,1024,28,1],['lamp',386,1318,26,1],
  ['standard',558,1410,30,1],['ridge',655,1499,31],['lamp',902,1549,26,1],
  // 栈道南口紧邻狼群，保留原有散叶面，腾出转角和怪物血条的空间。
  ['scree',664,1054,26],
  // 驿站北侧已有车马与木箱，南侧仅留折轴残车。
  ['wagon',1338,1701,45],['silkGinkgo',1462,1775,44],['lamp',1603,1687,28,1],
  ['scree',1659,1514,26],['leanMaple',1799,1510,55],['wreck',1860,1372,60],
  ['youngMaple',1850,1145,36,1],['standard',1699,1045,34,1],
  ['scree',1750,971,26]
];
// 同一区域的秋叶在朱红、橙黄和深赭间错开。小树单独预采样，避免与地面锐度悬殊。
function tgSprite(kind,x,w){
  return kind==='maple'||kind==='ginkgo'?kind+'-'+(x%3)+'-'+(w<56?'s':'l'):kind
}
function tgStoneSeat(x,y){
  return tgJoin(tgField(x,y,true),Math.min(tgOval(x,y,902,795,24,13),tgOval(x,y,1146,795,24,13)),7)
}
// 画中石狮、门柱与火盆本身有占地，无需在上面再叠一层摆件。
const tgRocks=[
  [775,1736,22,20],[812,1722,13,10],[1269,1736,22,20],[1235,1722,13,10],
  [778,1712,19,23],[1268,1712,19,23],
  [799,1679,52,37],[1245,1679,52,37],[491,331,25,13],[1863,1269,29,16],
  [97,1290,15,12],[284,1290,15,12],
  // 长阶两侧的牛首柱、矿口木架和驿站残木箱，留出石阶正中和车辙。
  [1391,815,12,66],[1669,815,12,66],[454,342,11,18],[518,324,8,16],
  [681,340,23,10],[829,443,21,10],[1690,1366,14,11],
  // 巢穴西墙根、北面的绳桩与残木，兽栏的铜墙和挂锁。避开两座首领场的机制椭圆。
  [89,456,27,43],[87,488,22,20],[113,451,32,25],[104,431,24,19],
  [190,435,13,27],[217,425,28,15],[247,405,11,28],[270,413,28,33],
  [305,419,35,23],[337,405,40,25],[364,408,25,34],[382,420,30,17],
  [1644,421,22,22],[1679,422,24,23],[1722,419,29,23],[1773,422,36,24],
  [1825,422,38,25],[1850,421,19,23],[1863,445,10,13],
  // 古树祭坛右方的原画侧根伸出树座，绕开最粗的两条。
  [260,1233,13,21],[274,1257,8,12]
];
for(const [kind,x,y,w] of tgStands){
  if(kind==='arch'){
    for(const side of [-1,1])tgRocks.push([x+side*w*.28,y,w*.122,w*.065])
  }else if(kind!=='armillary'||y!==795){
    const [a,b]=tgFeet[kind];
    tgRocks.push([x,y,w*a*.93,Math.max(6,w*b*1.26)])
  }
}
