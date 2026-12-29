'use strict';
// 同一套锚点供实景排序、地面接触影与全图使用。不再使用与门楼原画风格不同的独立狮像。
const fs=require('node:fs'),path=require('node:path');
const crops={
  maple:[0,5,0,500,490,.44,.868],ore:[0,531,1,456,470,.5,.866],
  scree:[0,1025,47,511,385,.5,.845],lamp:[0,74,494,417,530,.39,.918],
  standard:[0,556,471,425,553,.36,.905],skip:[0,1015,531,506,473,.51,.825],
  ginkgo:[1,0,0,520,505,.461,.868],armillary:[1,550,0,410,505,.51,.886],
  arch:[1,987,0,549,505,.51,.902],moon:[1,544,505,414,519,.533,.923],
  wagon:[1,976,505,560,519,.51,.835]
};
// 逐个检查支承面，不用中心点或碰撞椭圆代替树根和台座的轮廓。
function verify({stands,feet,seat}){
  const gaps=[],bounds=[];
  for(const [kind,x,y,w,flip] of stands){
    const [a,b]=feet[kind],crop=crops[kind],h=w*crop[4]/crop[3];
    const dx=w*(flip?1-crop[5]:crop[5]),dy=h*crop[6];
    const box=[x-dx,y-dy,x+w-dx,y+h-dy];
    for(const [name,X,Y,R,B] of bounds){
      const ow=Math.min(R,box[2])-Math.max(X,box[0]),oh=Math.min(B,box[3])-Math.max(Y,box[1]);
      if(ow>1&&oh>1)throw Error('景物相叠 '+name+' / '+kind+' '+x+','+y)
    }
    bounds.push([kind+' '+x+','+y,...box]);
    const cols=Math.ceil(a*w*4),rows=Math.ceil(b*w*4);
    let gap=Infinity;
    for(let i=0;i<=cols;i++)for(let j=0;j<=rows;j++){
      const u=x+(2*i/cols-1)*w*a,v=y+(2*j/rows-1)*w*b;
      gap=Math.min(gap,-seat(u,v))
    }
    if(gap<1)throw Error('底座越界 '+kind+' '+x+','+y+' 余量 '+gap);
    gaps.push(gap)
  }
  return Math.min(...gaps)
}
async function paint({c,load,shade,createCanvas,sat,dir,stands,feet,seat,sprite}){
  const data=await Promise.all(['props','relics'].map(load)),images={},meta={};
  const variants=new Map();
  for(const [kind,x,,width] of stands){
    const key=sprite(kind,x,width);
    variants.set(key,{kind,tone:x%3,size:Math.max(width,variants.get(key)?.size||0)})
  }
  for(const [key,{kind,tone,size}] of variants){
    const [sheet,x,y,w,h,u,v]=crops[kind];
    // 用统一的图集密度预采样，避免小灯和碎石比同处一景的主建筑锐利数倍。
    const W=Math.min(w,Math.ceil(size*4.6));
    const H=Math.round(W*h/w),a=createCanvas(W,H),b=a.getContext('2d');
    b.imageSmoothingQuality='high';b.drawImage(data[sheet],x,y,w,h,0,0,W,H);
    const buf=b.getImageData(0,0,W,H),d=buf.data;
    for(let i=0;i<d.length;i+=4){
      const foot=sat((i/(W*H*4)-.64)*3.2),k=.96-.09*foot;
      if(key!==kind&&tone&&foot<.5&&d[i]>d[i+2]*1.8){
        const leaf=sat((d[i]-d[i+2]-52)/80)*(1-foot*2);
        d[i]*=1-leaf*(tone===1?.14:.03);
        d[i+1]*=1+leaf*(tone===1?-.19:kind==='maple'?.51:.11)
      }
      d[i]=5+d[i]*k;d[i+1]=3+d[i+1]*k;d[i+2]=5+d[i+2]*k;
      d[i+3]=255*sat((d[i+3]-31)/201)
    }
    b.putImageData(buf,0,0);
    images[key]=a;
    meta[key]=[u,v,h/w,a.toBuffer('image/webp',90).toString('base64')]
  }
  fs.writeFileSync(path.join(dir,'stands.json'),JSON.stringify(meta));
  // 延续门楼的光向，落影偏右后侧。阴影只留在地表层，角色遮挡时仍保留接地点。
  const shadow={};
  for(const [kind,img] of Object.entries(images)){
    const tile=createCanvas(img.width,img.height),p=tile.getContext('2d');
    p.drawImage(img,0,0);p.globalCompositeOperation='source-in';
    p.fillStyle='#281a22';p.fillRect(0,0,tile.width,tile.height);shadow[kind]=tile
  }
  for(const [kind,x,y,w,flip] of stands){
    const key=sprite(kind,x,w),[a,b]=feet[kind],[u,v,r]=meta[key];
    if(y>275&&kind!=='moon'&&kind!=='armillary'&&seat(x+w*.57,y+w*.21)<-w*.22){
      c.save();c.translate(x,y);c.transform(flip?-1:1,0,-.32,-.21,0,0);
      c.globalAlpha=.14;c.drawImage(shadow[key],-u*w,-v*w*r,w,w*r);c.restore()
    }
    if(kind==='arch'){
      for(const s of [-1,1]){
        shade(x+w*s*.28,y,w*.16,w*.065,'#1d1723ef');
        shade(x+w*s*.28+w*.05,y+1,w*.24,w*.10,'#26172387')
      }
    }else{
      shade(x+w*.08,y+w*.012,w*(a+.14),w*(b+.07),'#24172d95');
      shade(x,y+w*.012,w*(a+.045),w*b,'#130f1aee')
    }
  }
  return function overview(ctx){
    for(const [kind,x,y,w,flip] of [...stands].sort((a,b)=>a[2]-b[2])){
      const key=sprite(kind,x,w),[u,v,aspect]=meta[key],h=w*aspect;
      ctx.save();ctx.translate(x,y);if(flip)ctx.scale(-1,1);
      ctx.drawImage(images[key],-u*w,-v*h,w,h);ctx.restore()
    }
  }
}
module.exports={verify,paint,crops};
