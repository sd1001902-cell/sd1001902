const LIUBO_W=960, LIUBO_H=640;
// 图面坐标。露水船舷、大礁脚点恒定。潮汐只移动低潮坪的水线，不改寻路/视线。
const xiongEdge=[[66,178],[88,135],[159,97],[251,85],[343,61],[516,64],[658,81],[731,63],[831,108],[884,174],[883,246],[905,317],[883,420],[835,509],[738,555],[635,568],[529,578],[422,559],[284,587],[184,565],[99,522],[57,438],[75,368],[51,287]];
const jadeWalls=[[397,273,164,34],[158,185,93,21]];
const jadeProps=[
 [104,354,22,16,0],[249,401,17,12,1],[145,536,23,14,2],[98,247,18,13,0],
 [323,295,23,17,2],[351,141,18,14,1],[481,106,22,13,0],[622,181,22,15,2],
 [794,182,18,13,1],[853,304,20,16,0],[740,414,23,16,1],[637,461,15,12,2],
 [413,513,20,17,0],[522,411,16,12,2],[803,490,21,13,0]
];
function jadeInside(x,y){
 let inside=false;
 for(let i=0,j=xiongEdge.length-1;i<xiongEdge.length;j=i++){
   const a=xiongEdge[i],b=xiongEdge[j];
   if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])inside=!inside
 }
 return inside
}
function jadeBlocked(x,y){
 if(!jadeInside(x,y))return true;
 for(const [a,b,w,h] of jadeWalls)if(x>=a&&x<=a+w&&y>=b&&y<=b+h)return true;
 for(const [a,b,w,h] of jadeProps)if(Math.abs(x-a)<w&&((x-a)/w)**2+((y-b)/h)**2<=1)return true;
 return false
}
const XIONG_SWIM=30;
function liuboNow(){return typeof G!=='undefined'&&G?G.t||0:0}
function liuboTide(t=liuboNow()){return .5-.5*Math.cos(t*Math.PI/24)}
// 每个岛为一条椭圆形沙脊。低沙脊的最高点会没入水中，退潮后复现。岛礁不因涨潮开关。
const lbBanks=[
 [-32,558,286,221,-.38,118],[123,476,168,114,-.28,84],[193,433,124,62,-.58,40],[228,536,75,40,.23,19],
 [88,330,103,66,.64,31],[99,237,49,23,-.14,9],[199,194,111,42,-.23,24],
 [33,79,164,82,-.64,58],[270,81,81,23,-.43,13],[352,141,46,22,-.6,5],
 [336,295,79,42,-.22,23],[410,289,91,37,-.13,17],[482,288,77,30,0,9],
 [482,110,58,26,-.22,10],[619,181,43,24,-.37,6],[797,178,76,28,-.4,13],
 [917,146,88,67,-.1,18],[858,309,41,28,.36,5],[744,409,49,26,-.48,8],
 [812,495,59,24,-.2,14],[640,460,33,25,.52,6],[522,413,26,18,0,3],
 [653,351,140,44,-.38,7],[740,338,126,72,.47,-9],[603,282,110,28,.18,6],
 [342,410,96,41,-.45,11],[379,397,83,30,-.27,8],
 [597,581,154,51,.04,22],[456,537,134,47,.38,26],[925,603,151,88,-.59,47],
 [156,-14,199,40,.22,12],[581,-17,119,38,-.38,8],[561,64,43,18,0,-13],
 [342,200,35,16,0,-11],[282,205,35,19,.2,-6],[731,216,42,24,.7,-13],
 [419,619,88,38,-.4,5],[28,392,74,36,-.31,47]
].map(([x,y,w,h,a,z])=>({x,y,w,h,cs:Math.cos(a),sn:Math.sin(a),z}));
const lbTides=[[606,290,133,64,52],[683,356,148,77,37],[352,408,125,67,59],[260,230,99,59,44],[484,372,77,46,26],[516,510,119,57,36]];
function liuboField(x,y){
 const a=x+9*Math.sin(.042*y+.021*x)+4.3*Math.cos(.109*x-.079*y)+1.5*Math.sin(.34*y+.12*x);
 const b=y+6*Math.sin(.065*x-.028*y)+3*Math.sin(.113*x+.122*y)+1.1*Math.cos(.324*x-.198*y);
 let z=-160;
 for(const o of lbBanks){
   const u=a-o.x,v=b-o.y;
   if(Math.max(Math.abs(u),Math.abs(v))>o.w+o.h+160)continue;
   const dx=Math.abs(o.cs*u+o.sn*v),dy=Math.abs(o.cs*v-o.sn*u);
   const r=Math.sqrt((dx/o.w)**2+(dy/o.h)**2);
   z=Math.max(z,Math.min(dx<o.w?o.z:0,(1-r)*(r>1?o.h:o.z>0?o.z:o.h)+Math.min(o.z,0),o.w-dx))
 }
 let rise=0;
 for(const [cx,cy,rx,ry,mag] of lbTides){
   const k=1-((a-cx)/rx)**2-((b-cy+.18*(a-cx))/ry)**2;
   if(k>0)rise=Math.max(rise,k*(2-k)*mag)
 }
 return [z,rise]
}
// 采样一次后双线性插值，离线烘焙、动态岸线与战斗脚点完全共用。
const liuboBeds=new Float32Array(481*321),liuboRanges=new Float32Array(481*321);
for(let j=0,k=0;j<=320;j++)for(let i=0;i<=480;i++,k++){
 const [z,r]=liuboField(i*2,j*2);liuboBeds[k]=z;liuboRanges[k]=r
}
function xiongWater(x,y,t=liuboNow()){
 x=Math.min(479.9999,Math.max(0,x*.5));y=Math.min(319.9999,Math.max(0,y*.5));
 const a=x|0,b=y|0,i=a+b*481,v=x-a,w=y-b;
 const bank=arr=>(arr[i]+(arr[i+1]-arr[i])*v)*(1-w)+(arr[i+481]+(arr[i+482]-arr[i+481])*v)*w;
 return bank(liuboBeds)-bank(liuboRanges)*liuboTide(t)
}
const xiongWet=(x,y,t)=>xiongWater(x,y,t)<0;
function xiongDepthAt(x,y,t){const d=xiongWater(x,y,t);return d>=0?0:d<=-XIONG_SWIM?2:1}
