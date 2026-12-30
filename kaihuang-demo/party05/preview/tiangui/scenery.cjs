'use strict';
// 地面投影和实际画面共用图集。最后两列是相对于显示宽度的接地半宽与半高。
const fs=require('node:fs'),path=require('node:path');
const crops=[
 [16,25,485,450,.39,.903,.42,.115],[529,141,470,323,.50,.86,.49,.115],
 [1059,22,459,454,.50,.89,.49,.115],[84,515,347,489,.50,.91,.32,.15],
 [568,511,379,494,.50,.90,.415,.15],[0,560,506,284,.49,.839,.49,.117],
 [23,120,788,378,.39,.78,.61,.14],[840,2,529,522,.72,.917,.24,.09],
 [9,639,748,335,.50,.52,.48,.17],[791,525,737,486,.49,.84,.50,.116],
 [0,0,378,546,.49,.921,.36,.117],[512,0,493,349,.30,.866,.304,.081],
 [1024,0,504,292,.49,.838,.48,.119],
 [512,560,497,287,.49,.853,.48,.125],[1024,560,502,197,.5,.817,.48,.10],
 [33,180,447,228,.49,.713,.478,.204],[555,101,405,321,.5,.827,.436,.138],
 [1034,160,467,238,.50,.841,.473,.131]
];
function inspect({stands,field,water}){
  let min=Infinity;
  const errors=[],boxes=[];
  for(const [k,x,y,w,flip] of stands){
    const [,,W,H,u,v,rx,ry]=crops[k],h=H/W*w,dx=w*(flip?1-u:u);
    const l=x-dx,r=l+w,t=y-h*v,b=t+h;
    for(const [i,j,L,T,R,B] of boxes)
      if(Math.min(r,R)-Math.max(l,L)>1&&Math.min(b,B)-Math.max(t,T)>1)errors.push('叠放 '+[x,y,i,j]);
    boxes.push([x,y,l,t,r,b]);
    let gap=Infinity;
    const cols=Math.ceil(w*rx*4),rows=Math.ceil(w*ry*4);
    for(let i=0;i<=cols;i++)for(let j=0;j<=rows;j++){
      const X=x+w*rx*(2*i/cols-1),Y=y+w*ry*(2*j/rows-1);
      gap=Math.min(gap,-field(X,Y),water(X,Y))
    }
    if(gap<1)errors.push('底座越界 '+[x,y]+' '+gap.toFixed(2));
    min=Math.min(min,gap)
  }
  if(errors.length)throw Error(errors.join(' / '));
  return min
}
async function paint(env){
  const {c,stands,field,water,createCanvas,load,sat,dir,shadow,random}=env;
  const sources=await Promise.all(['props','relics','groves','weathered'].map(load));
  const images=[],atlas=[];
  for(const [k,[x,y,w,h,u,v]] of crops.entries()){
    const W=Math.min(w,Math.ceil(k===8?128:Math.max(...stands.filter(s=>s[0]===k).map(s=>s[3]))*4.55));
    const H=Math.round(W*h/w),a=createCanvas(W,H),b=a.getContext('2d');
    b.imageSmoothingQuality='high';b.drawImage(sources[k>=15?3:k<5?0:k>=6&&k<10?1:2],x,y,w,h,0,0,W,H);
    const pixels=b.getImageData(0,0,W,H),d=pixels.data;
    for(let i=0;i<d.length;i+=4){
      const base=sat((i/(4*W*H)-.64)*3.1);
      const cold=.96-.11*base;
      d[i]=d[i]*cold;d[i+1]=d[i+1]*cold+3;d[i+2]=d[i+2]*cold+8;
      const rim=Math.min((i/4%W+.5)/W,1-(i/4%W+.5)/W,(Math.floor(i/4/W)+.5)/H,1-(Math.floor(i/4/W)+.5)/H);
      d[i+3]=255*sat((d[i+3]-48)/175)*sat(rim/.032)
    }
    b.putImageData(pixels,0,0);images.push(a);
    atlas.push([u,v,h/w,a.toBuffer('image/webp',91).toString('base64')])
  }
  fs.writeFileSync(path.join(dir,'stands.json'),JSON.stringify(atlas));
  // 浮冰沿水流成簇漂移，簇间保留开水面。边界给出大致走向，避免把每片冰排成一线。
  for(let x=284;x<1258;){
    let edge=2047;
    while(edge>1815&&field(x,edge)>0)edge--;
    const count=2+Math.floor(random()*3),pitch=12+random()*6;
    const drift=(random()-.5)*.75,offset=random()*24-13;
    for(let j=0;j<count;j++){
      const X=x+j*pitch,Y=edge+offset+drift*pitch*j+(j%2?6:-3);
      const w=j===0?17+random()*9:6+random()*9;
      if(edge<=1815||Y+w*.5>=2046||water(X,Y)>-w*.65)continue;
      c.save();c.translate(X,Y);c.rotate(drift*.45+(random()-.5)*1.06);
      c.scale(random()>.5?-1:1,1);c.globalAlpha=.57+.32*random();
      c.drawImage(images[8],-w*.5,-w*.198,w,w*.439);c.restore()
    }
    x+=count*pitch+26+random()*41
  }
  const ordered=[...stands].sort((a,b)=>a[2]-b[2]);
  for(const [k,x,y,w] of ordered){
    const [,,,,,,a,b]=crops[k];
    shadow(x+1,y+1,w*(a+.13),w*(b+.055));shadow(x,y,w*a,w*b*.82)
  }
  return ctx=>{
    for(const [k,x,y,w,flip] of ordered){
      const [u,v,r]=atlas[k];
      ctx.save();ctx.translate(x,y);if(flip)ctx.scale(-1,1);
      ctx.drawImage(images[k],-u*w,-v*w*r,w,w*r);ctx.restore()
    }
  }
}
module.exports={inspect,paint,crops};
