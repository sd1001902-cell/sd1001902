'use strict';
// 原图像素坐标。整组柱、灯与凤鸟保持实体，只有地面可以淡入山坡。
// 冰窟边缘的半副象骨、岸边半条船和螭蟠台被切掉的龙头不再与独立摆件重叠。
const W=1536,H=1024;
const pillars=[
  [12,10,81,57,57,13,111,55,139,103,158,108,145,83,153,74,141,49,174,61,197,56,
    199,67,182,69,179,100,204,137,195,177,213,191,205,362,224,561,236,688,201,802,
    157,827,164,850,143,890,76,883,74,850,83,824,64,793,55,693,69,598,86,560,
    85,431,53,539,29,659,16,624,26,563,65,446,5,535,15,486,70,402,86,321,
    5,402,26,339,68,241,61,201,106,158,86,151,126,134,59,139,90,123,33,102,65,90,24,83,
    5,47,45,68,82,78,24,49]
];
const parapet=[
  [88,338,86,281,101,267,99,243,117,219,133,215,154,252,149,268,173,262,221,230,220,187,
    252,171,270,179,330,164,285,159,304,140,250,143,279,129,225,116,251,111,
    208,91,193,52,197,11,214,47,230,54,218,10,238,43,258,61,266,46,292,74,347,88,388,85,423,104,467,101,497,76,476,59,451,63,488,48,
    444,45,480,37,428,21,439,10,500,18,544,13,530,24,503,45,529,72,563,66,565,53,
    591,47,602,62,679,55,676,34,699,29,706,37,708,54,740,48,741,20,761,13,768,2,
    780,445,170,528,130,369]
];
function mask(b,loops){
  for(const points of loops){
    for(const sign of [1,-1]){
      b.beginPath();
      for(let k=0;k<points.length;k+=2){
        const x=points[k];
        b.lineTo(sign>0?x:W-x,points[k+1])
      }
      b.fill()
    }
  }
}
// 北缘栏脚放在峰顶外圈，保持九凤 215 × 150 的机制椭圆完整。
// 分段投影只拉伸栏前空地，正中徽记与队伍进场处仍对准原坐标。
const bands=[[0,24],[326,143],[450,216],[1024,393.5]];
function summitY(y){
  const k=y<326?0:y<450?1:2,[j,a]=bands[k],[n,z]=bands[k+1];
  return a+(z-a)*(y-j)/(n-j)
}
function blend(name,x,y){
  const side=Math.min(x,W-x),bottom=H-y;
  switch(name){
    case 'ice':
      return Math.min((side-102)/150,bottom/135,(y-166)/110,(x+y-591)/176);
    case 'jade':
      return (1.084-Math.hypot((x-740)/635,(y-511)/448))/.081;
    case 'phoenix':
      return Math.min((side-9)/58,bottom/62,(y-417+Math.min(282,side*.93))/45);
    case 'heaven':
      return Math.min((side-130)/152,y/66,bottom/83);
    case 'shore':
      return Math.min((side-393)/158,y/148,bottom/121);
    default:throw Error('缺少天柜地标边界 '+name)
  }
}
module.exports=async function arena({c,createCanvas,load,field,sat,water},name,cx,cy,w,h){
  // 两座凤柱及前灯均压在实地，保留中路的战斗与预警空间。
  if(name==='heaven'){cx=1133;cy=393;w=212;h=159}
  if(name==='jade'){cx+=7;w=391;h=282}
  const sheet=createCanvas(W,H),b=sheet.getContext('2d');
  if(name==='heaven')mask(b,pillars);
  if(name==='phoenix')mask(b,parapet);
  const cover=b.getImageData(0,0,W,H).data;
  const art=await load(name);
  b.drawImage(art,0,0,W,H);
  // 原画左右立柱相差数像素，成对的火盆与绸带都按左侧轮廓取景，保留原有石阶光照。
  if(name==='heaven'||name==='phoenix'){
    const [w,h]=name==='heaven'?[228,894]:[174,377];
    b.save();b.translate(W,0);b.scale(-1,1);
    b.drawImage(art,0,0,w,h,0,0,w,h);b.restore()
  }
  const raw=b.getImageData(0,0,W,H),d=raw.data,light=new Uint8Array(W*H);
  for(let k=0;k<light.length;k++)light[k]=d[k*4+1];
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){
    const k=j*W+i,m=k*4,front=cover[m+3],u=blend(name,i,j);
    if(u<=0&&!front){d[m+3]=0;continue}
    const x=cx+w*(i/W-.5),y=name==='phoenix'?summitY(j):cy+h*(j/H-.5);
    const rim=Math.min(-field(x,y),name==='shore'?water(x,y):Infinity);
    const noise=u<1 ? .085*Math.sin(i*.027+j*.014)+.065*Math.sin(j*.061-i*.037):0;
    d[m+3]=Math.max(front,255*sat(Math.min(1.4*u,u+noise,rim/9)));
    if(name==='phoenix'&&((j<241&&Math.min(i,W-i)<159)||(j<25&&Math.abs(i-768)<29))){
      d[m+3]*=sat((d[m]-d[m+2]-13)/60)
    }
    if(i&&j&&i<W-1&&j<H-1){
      const avg=(light[k-W]+light[k-1]+light[k+1]+light[k+W])*.25;
      const detail=Math.max(-8,Math.min(8,(light[k]-avg)*.42));
      d[m]+=detail;d[m+1]+=detail;d[m+2]+=detail
    }
  }
  b.putImageData(raw,0,0);
  if(name==='phoenix'){
    for(let i=1;i<bands.length;i++){
      const [j,a]=bands[i-1],[n,z]=bands[i];
      c.drawImage(sheet,0,j,W,n-j,cx-w/2,a,w,z-a)
    }
  }else{
    if(name==='heaven')for(const sign of [-1,1]){
      c.save();c.translate(cx+sign*89,cy+56);c.scale(20,8);
      const g=c.createRadialGradient(0,0,0,0,0,1);
      g.addColorStop(0,'#0d1b2dd1');g.addColorStop(1,'#0b1c3000');
      c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
    }
    c.drawImage(sheet,cx-w/2,cy-h/2,w,h)
  }
};
