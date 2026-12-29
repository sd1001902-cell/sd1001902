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
function tgField(x,y){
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
  [1656,769,13,8],[1694,851,15,9],[1474,893,14,9]
];
