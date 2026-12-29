// 960 × 640 美术布局。墙基的同一矩形供地表、场景遮挡、脚点、视线与寻路使用。
const jadeWalls=[
 [247,136,197,36],[412,172,32,207],[119,381,138,30],[639,84,32,109],
 [636,486,148,30],[241,540,39,36],[863,257,28,103]
];
const xiongEdge=[[172,63],[273,63],[273,86],[490,86],[490,57],[642,57],[668,76],[743,75],
 [768,124],[839,136],[856,176],[891,194],[882,247],[901,314],[885,389],[831,415],
 [819,482],[841,525],[776,566],[662,572],[578,592],[437,577],[366,584],[244,574],
 [177,532],[155,482],[120,464],[136,422],[109,399],[128,319],[111,245],[133,207],[113,154],[132,106]];
// 树根、山石与柱础，半径表示实际占地。冠叶另画，可遮让。
const jadeProps=[
 [150,174,19,14,0],[170,298,24,14,1],[286,236,12,10,2],[247,89,15,10,1],
 [513,210,19,12,0],[606,253,12,10,2],[788,230,20,14,1],[817,387,25,13,0],
 [270,475,21,13,0],[456,559,16,12,1],[690,550,16,11,1],[593,78,14,12,2],
 [214,519,12,11,2],[206,113,16,12,1]
];
function jadeInside(x,y){
 let ok=false;
 for(let i=0,j=xiongEdge.length-1;i<xiongEdge.length;j=i++){
   const a=xiongEdge[i],b=xiongEdge[j];
   if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])ok=!ok
 }
 return ok
}
function jadeBlocked(x,y){
 if(!jadeInside(x,y))return true;
 for(const [a,b,w,h] of jadeWalls)if(x>=a&&x<=a+w&&y>=b&&y<=b+h)return true;
 return jadeProps.some(([a,b,w,h])=>Math.abs(x-a)<w&&((x-a)/w)**2+((y-b)/h)**2<=1)
}
// 岸线向内为浅滩。东渠中央有可游的深槽，西岸汀步也能折返，不设水位开关。
const XIONG_SWIM=38;
function jadeBank(y){
 return 690+15*Math.sin(y*.032)+9*Math.cos(y*.071)-76*Math.exp(-(((y-399)/62)**2))+
   Math.max(0,y-443)*2.68+Math.max(0,134-y)*1.9
}
function xiongWater(x,y){
 const shore=jadeBank(y)-x;
 const east=x-843+11*Math.sin(y*.018);
 const island=32-Math.hypot(x-788,(y-230)*1.24);
 const point=39-Math.hypot(x-817,(y-387)*1.22);
 const west=Math.hypot((x-93)*.85,y-340)-61;
 return Math.min(Math.max(shore,east,island,point),west)
}
const xiongWet=(x,y)=>xiongWater(x,y)<0;
const xiongDepthAt=(x,y)=>{const d=xiongWater(x,y);return d>=0?0:d<=-XIONG_SWIM?2:1};
