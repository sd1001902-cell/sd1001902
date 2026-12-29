// 图集坐标。地貌烘焙、远景图和实地脚点共用零等值线，负数为陆地，正数为山涧。
// 此文件也会在 Node 中运行，不依赖页面或战斗状态。
function tgOval(x,y,a,b,w,h){
  const u=(x-a)/w,v=(y-b)/h;
  return (Math.sqrt(u*u+v*v)-1)*Math.min(w,h)
}
function tgJoin(a,b,r){
  const t=Math.max(0,r-Math.abs(a-b));
  return Math.min(a,b)-t*t/(4*r)
}
function tgField(x,y){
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

// 绘制物底部占地 [中心 x, 中心 y, 横半径, 纵半径]，不以遮住天空的轮廓作碰撞。
const tgRocks=[
  [307,632,15,9],[274,688,15,10],[318,814,15,10],[376,763,14,9],
  [472,837,22,11],[525,780,12,9],[526,578,13,8],[444,564,10,7],
  [337,261,10,7],[393,222,16,10],[463,347,12,9],[524,204,10,7],
  [612,267,14,9],[655,144,14,8],[706,229,12,7],[825,122,15,8],
  [857,214,11,8],[948,261,15,10],[1009,209,11,8],[1092,338,12,9],
  [1170,246,16,8],[1090,562,12,8],[995,598,14,9],[1256,683,15,9],
  [1230,625,20,12],[1198,786,15,9],[1127,813,14,8],[1030,760,13,9]
];
