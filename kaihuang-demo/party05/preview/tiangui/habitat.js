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
  const d=shore+7*Math.sin(x*.033+y*.047)+4*Math.sin(y*.087-x*.023)+2*Math.sin(x*.123+y*.109);
  // 内湾外围保留一道砾石岸脊。南侧海面一直延伸到图外，由外海浮冰提示尽头。
  return y<1790?Math.max(d,tgField(x,y)+18):d
}
function tgDepthAt(x,y){
  const d=tgWater(x,y);
  return d>=0?0:d> -25?1:2
}

// 绘制物底部占地 [中心 x, 中心 y, 横半径, 纵半径]，不以遮住天空的轮廓作碰撞。
const tgRocks=[
  [307,632,15,9],[274,688,15,10],[318,814,15,10],[376,763,14,9],
  [472,837,22,11],[525,780,12,9],[526,578,13,8],[444,564,10,7],
  [337,261,10,7],[393,222,16,10],[463,347,12,9],[524,204,10,7],
  [612,267,14,9],[655,144,14,8],[706,229,12,7],[825,122,15,8],
  [857,214,11,8],[948,261,15,10],[1009,209,11,8],[1092,338,12,9],
  [1170,246,16,8],[1090,562,12,8],[995,598,14,9],[1256,683,15,9],
  [1230,625,20,12],[1198,786,15,9],[1127,813,14,8],[1030,760,13,9]
].map(([x,y,w,h])=>[x,y+512,w,h]);
tgRocks.push(
  [333,366,13,9],[488,407,11,7],[555,307,12,8],
  [1193,422,13,8],[1093,327,13,10],[967,465,10,7],
  [679,510,12,8],[829,456,13,8],[252,652,12,8],[1269,673,12,8],
  [169,1305,11,8],[1337,1290,10,6],[269,1452,14,8],[1337,1458,14,9],
  [690,1613,15,9],[834,1530,14,10],[615,1464,11,8],[932,1423,10,6],
  [360,1745,12,9],[1169,1774,12,8],[675,1838,14,9],[864,1843,14,9]
);
