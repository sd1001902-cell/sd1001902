// 图集坐标。地貌烘焙、远景图和实地脚点共用零等值线，负数可走或可游，正数为山涧。
// 此文件也会在 Node 中运行，不依赖页面或战斗状态。
function tgOval(x,y,a,b,w,h){
  const u=(x-a)/w,v=(y-b)/h;
  return (Math.sqrt(u*u+v*v)-1)*Math.min(w,h)
}
function tgJoin(a,b,r){
  const t=Math.max(0,r-Math.abs(a-b));
  return Math.min(a,b)-t*t/(4*r)
}
function tgWaist(x,y){
  const east=x>768,u=east?1536-x:x;
  // 双王需要完整的机制空地。只将洞壁和平台外沿向外突出。
  const hall=tgOval(u,y,267,445,207,162);
  const bank=tgOval(u,y,east?440:432,east?672:688,east?184:192,east?174:185);
  const side=tgOval(u,y,east?421:430,454,east?104:99,241);
  const elbow=tgOval(u,y,east?454:478,east?275:264,east?173:168,114);
  // 雪道顺山腹向北隆起，两边折回侧坡，谷心下方不可直行。
  const p=(u-768)/382,dy=y-(183+76*p*p+9*Math.sin(x*.013));
  const pass=tgOval(u,dy,768,0,401,83);
  const ridges=tgJoin(tgJoin(elbow,pass,62),side,58);
  const cliff=tgJoin(tgJoin(bank,ridges,52),hall,44);
  // 峭壁起伏只影响靠岸的地形，山洞与螭蟠台中央始终保留净空。
  const weather=9*Math.sin(x*.028+y*.041)+6*Math.sin(x*.057-y*.034)
    +3*Math.sin(x*.10+y*.079)+1.5*Math.sin(x*.189-y*.201);
  const land=Math.min(hall,cliff+weather);
  // 栈面从两处崖沿各嵌入 38。直边保留给栏杆，站在桥头两侧都可以等巡逻经过。
  const shore=Math.max(Math.min(u-585+(y-700)*(y-700)*.0012,y-460),land);
  const span=Math.max(547-u,Math.abs(y-700)-33);
  return Math.min(shore,span)
}

// 带圆端的坡道。u 是对折后的横坐标，东西两面在山脊两侧相接。
function tgSlope(u,y,a,b,c,d,r){
  const x=c-a,h=d-b,t=Math.max(0,Math.min(1,((u-a)*x+(y-b)*h)/(x*x+h*h)));
  const dx=u-a-x*t,dy=y-b-h*t;
  return Math.sqrt(dx*dx+dy*dy)-r
}
function tgField(x,y){
  const east=x>768,u=east?1536-x:x;
  let s=y>475&&y<1510?tgWaist(x,y-512):500;
  if(y>=890&&y<990)return s;
  const edge=7*Math.sin(x*.024+y*.035)+5*Math.sin(x*.062-y*.033)
    +3*Math.sin(x*.127+y*.064)+1.7*Math.sin(x*.179-y*.188);
  if(y<890){
    const summit=tgOval(x,y,768,220,228,163);
    const shoulder=tgOval(u,y,395,394,east?137:145,east?107:119);
    // 云台下有一道横谷。天门关不能直穿，需走风雪台或北极天阶。
    const ascent=tgSlope(u,y,388,372,587,233,east?57:63);
    const stair=tgSlope(u,y,423,426,694,487,east?57:68);
    const top=tgJoin(shoulder,Math.min(ascent,stair),36);
    const gate=tgOval(x,y,768,485,151,77);
    const pass=tgSlope(u,y,734,511,768,674,61);
    // 双王场的外侧坡道沿峡壁弯至天门关，也可由雪道中段上山。
    const outer=tgSlope(u,y,252,824,298,622,59);
    const spur=tgSlope(u,y,298,622,604,487,53);
    const hill=tgJoin(tgJoin(top,Math.min(gate,pass),36),Math.min(outer,spur),30);
    return tgJoin(s,Math.min(summit,hill+edge),32)
  }
  // 两侧岸脊背后有通向冰窟或石台的岔路，中路沿巨象遗骨分向两岸。
  const out=tgSlope(u,y,215,1063,154,1269,60);
  const shore=tgSlope(u,y,154,1269,285,1519,63);
  const bank=tgSlope(u,y,410,1289,340,1495,79);
  const ridge=tgSlope(u,y,488,1316,748,1526,61);
  const point=tgOval(u,y,300,1545,east?175:186,east?158:143);
  const spine=tgOval(x,y,768,1567,125,161);
  const flats=tgOval(x,y,768,1740,589,198);
  const inlet=tgOval(x,y,768,1854,337,160);
  const track=tgJoin(Math.min(out,shore),Math.min(bank,ridge),32);
  const coast=tgJoin(Math.min(point,spine),tgJoin(flats,inlet,57),48);
  return tgJoin(s,tgJoin(track,coast,40)+edge,43)
}

// 南麓两股潮水从海口北注，漫过外围砾滩，中间象骨脊和出生石滩保留旱路。
// 图集有符号水深决定岸线和水中动作，负数为水，越过 25 的浅带才划游。
function tgWater(x,y){
  if(y<1360)return 200;
  const east=x>768,u=east?1536-x:x;
  const channel=tgOval(u+42*Math.sin(y*.016),y,east?515:538,1742,101,209);
  const pool=tgOval(u,y,east?279:235,east?1560:1620,east?117:96,east?104:88);
  const reach=tgSlope(u,y,east?326:280,east?1606:1650,508,1716,east?43:36);
  const sea=1925-y-82*Math.min(1,((768-u)/278)**2);
  const shore=tgJoin(Math.min(channel,sea),Math.min(pool,reach),36);
  // 退潮时海汊在砾滩上留出弯曲浅沟。陵鱼出生在水里，谷口重整点、遗骨和沉船留在干岸。
  let inlet=500;
  if(y>1710&&y<1850){
    const bend=tgJoin(tgSlope(x,y,567,1757,715,1810,16),tgSlope(x,y,715,1810,801,1803,21),18);
    inlet=tgJoin(bend,tgSlope(x,y,801,1803,847,1784,13),12)
  }else if(y>1410&&y<1695){
    if(x<455)inlet=tgJoin(tgSlope(x,y,254,1558,310,1498,19),tgOval(x,y,337,1490,57,22),15);
    if(x>=455&&x<915){
      const shelf=tgJoin(tgOval(x,y,744,1492,52,21),tgOval(x,y,793,1510,37,19),19);
      const creek=tgJoin(tgSlope(x,y,552,1668,648,1658,18),tgOval(x,y,674,1643,39,16),22);
      inlet=Math.min(shelf,creek)
    }
  }
  // 砾滩前出的守军与高层增援仍沿潮沟驻守。烘图与脚点共用支汊，干岸和重整点留空。
  if(y<1830){
    if(x<748){
      const fork=tgSlope(x,y,329,1496,490,1490,18);
      const southern=tgSlope(x,y,548,1650,675,1631,20);
      const northern=tgSlope(x,y,537,1390,634,1389,17);
      inlet=tgJoin(inlet,Math.min(fork,southern,northern),18)
    }else{
      const shelf=tgSlope(x,y,794,1504,917,1491,23);
      const run=tgSlope(x,y,814,1734,966,1740,22);
      inlet=tgJoin(inlet,Math.min(shelf,run),20)
    }
  }
  const d=tgJoin(shore,inlet,22)+7*Math.sin(x*.033+y*.047)+4*Math.sin(y*.087-x*.023)+2*Math.sin(x*.123+y*.109);
  // 内湾外围保留一道砾石岸脊。南侧海面一直延伸到图外，由外海浮冰提示尽头。
  return y<1790?Math.max(d,tgField(x,y)+18):d
}
function tgDepthAt(x,y){
  const d=tgWater(x,y);
  return d>=0?0:d> -25?1:2
}

// [物件，脚点 x/y，图宽，镜像，碰撞横纵半径]。积雪树、石堆、冰簇、灯、断柱、兽骨、
// 象头、凤柱、浮冰、沉船。冰湾外的碎浮冰在水面层单独绘制，不混入陆上障碍。
// 10 雪杉、11 伏松、12 翻船、13 斜冰、14 冰碛、15 倒柱、16 残基、17 雪岩。
const tgStands=[
  [2,307,1144,35,1,15,9],  [5,274,1200,45,1,20,7],  [10,318,1326,37,0,13,8],
  [1,376,1275,32,1,14,9],  [0,472,1349,64,0,22,11],  [17,525,1292,32,0,15,6],
  [13,526,1090,32,1,14,7],  [17,444,1076,36,1,16,7],  [1,337,773,23,0,10,7],
  [2,393,734,37,1,16,10],  [1,463,859,28,0,12,9],  [11,524,716,37,1,11,6],
  [1,612,779,32,1,14,9],  [10,655,656,36,0,13,8],  [17,706,741,33,1,15,6],
  [2,825,634,35,0,15,8],  [17,857,726,26,0,12,5],  [14,948,773,34,1,15,6],
  [0,1009,721,32,0,11,8],  [15,1092,850,44,0,20,8],  [4,1170,758,31,1,16,8],
  [16,1090,1074,25,0,11,7],  [1,995,1110,32,1,14,9],  [15,1250,1192,42,1,19,8],
  [0,1230,1137,58,0,20,12],  [17,1198,1298,37,1,17,7],  [11,1127,1325,47,0,14,7],
  [1,1030,1272,30,0,13,9],  [2,333,366,30,1,13,9],  [3,488,407,25,0,11,7],
  // 云台西南是发光的环形铺装，外沿留给上台的队伍。
  [7,679,510,65,0,12,8],
  [7,829,456,65,0,13,8],  [11,252,652,38,0,11,6],  [17,1269,673,32,0,15,6],
  [11,169,1305,40,1,12,6],  [1,1337,1290,23,1,10,6],  [6,269,1452,61,1,22,9],
  [17,1337,1458,38,1,17,7],  [6,681,1593,82,0,27,10],  [5,851,1547,30,0,14,5],
  [14,615,1464,27,1,12,6],  [10,932,1423,28,1,10,6],  [9,351,1760,45,1,20,9],
  [17,1169,1774,32,0,15,6],  [9,697,1851,55,1,24,9],  [12,846,1853,57,1,26,9],
  [13,275,779,31,0,14,7], [14,367,796,28,1,12,5],  [16,1244,767,31,0,14,7],
  [0,424,484,41,1,14,9],  [10,1162,1374,34,1,12,8]
];
const tgRocks=tgStands.map(([,x,y,,,a,b])=>[x,y,a,b]);
// 北极天阶只为原画的两组凤柱与底部台灯留出占地，台阶中段保持可通行。
tgRocks.push([1046,417,14,36],[1220,417,14,36],[1044,451,10,8],[1220,451,10,8]);
