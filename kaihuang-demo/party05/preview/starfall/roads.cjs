'use strict';
// 以各折线的中点为连接处，二次曲线的切向在接缝处相同。d 为从路头量起的弧长。
function route(nodes){
  const path=[],mid=([x,y],[u,v])=>[(x+u)/2,(y+v)/2];
  for(let i=1;i<nodes.length-1;i++){
    const b=nodes[i],a=i===1?nodes[0]:mid(nodes[i-1],b);
    const z=i===nodes.length-2?nodes[i+1]:mid(b,nodes[i+1]);
    const steps=Math.ceil((Math.hypot(a[0]-b[0],a[1]-b[1])+Math.hypot(b[0]-z[0],b[1]-z[1]))/6);
    for(let j=i===1?0:1;j<=steps;j++){
      const t=j/steps,s=1-t;
      const pos=k=>s*s*a[k]+2*s*t*b[k]+t*t*z[k],dir=k=>s*(b[k]-a[k])+t*(z[k]-b[k]);
      const x=pos(0),y=pos(1),len=Math.hypot(dir(0),dir(1)),last=path.at(-1);
      const d=last?last.d+Math.hypot(x-last.x,y-last.y):0;
      path.push({x,y,tx:dir(0)/len,ty:dir(1)/len,d})
    }
  }
  return path
}

module.exports=async function roads({c,load,field,M,sat,createCanvas}){
  // 由地表像素反求中心线上的弧长与横向偏移。相邻段共用法线，内外弯均只画一次。
  function pave(nodes,art,{crop,radius,repeat,feather,strength,fadeIn,fadeOut,seam,anchor}){
    const path=route(nodes),length=path.at(-1).d;
    const origin=anchor?anchor(path):0;
    const w=Math.round(2*radius*M),h=repeat*M,overlap=Math.round(seam*M);
    const tex=createCanvas(w,h+overlap).getContext('2d');
    tex.imageSmoothingQuality='high';
    tex.drawImage(art,...crop,0,0,w,h+overlap);
    const paint=tex.getImageData(0,0,w,h+overlap).data;
    // 在石缝内拼接纹理，避免把同一条裂纹、落叶反向再印一次。车辙则从驿站两端向外延伸。
    for(let y=0;y<overlap;y++){
      const t=sat(y/overlap);
      for(let k=y*w*4;k<(y+1)*w*4;k++)paint[k]=paint[k]*t+paint[k+w*h*4]*(1-t)
    }
    // 按段切小画布，避免再开一张全图。崖边和门口先磨掉路肩，保留少量旧路的中心纹理。
    for(let start=0;start<path.length-1;start+=32){
      const part=path.slice(start,start+33);
      const xs=part.map(p=>p.x),ys=part.map(p=>p.y);
      const left=Math.floor(Math.min(...xs)-radius),top=Math.floor(Math.min(...ys)-radius);
      const cols=Math.ceil(Math.max(...xs)+radius)-left,rows=Math.ceil(Math.max(...ys)+radius)-top;
      const layer=createCanvas(cols*M,rows*M),ctx=layer.getContext('2d');
      const out=ctx.createImageData(layer.width,layer.height),rgba=out.data;
      const rim=new Uint8Array(cols*rows);
      for(let j=1;j<part.length;j++){
        const a=part[j-1],b=part[j];
        const x0=Math.floor((Math.min(a.x-Math.abs(a.ty)*radius,b.x-Math.abs(b.ty)*radius)-left)*M);
        const x1=Math.ceil((Math.max(a.x+Math.abs(a.ty)*radius,b.x+Math.abs(b.ty)*radius)-left)*M);
        const y0=Math.floor((Math.min(a.y-Math.abs(a.tx)*radius,b.y-Math.abs(b.tx)*radius)-top)*M);
        const y1=Math.ceil((Math.max(a.y+Math.abs(a.tx)*radius,b.y+Math.abs(b.tx)*radius)-top)*M);
        for(let v=y0;v<y1;v++){
          const y=top+(v+.5)/M;
          for(let u=x0;u<x1;u++){
            const x=left+(u+.5)/M;
            const lo=(x-a.x)*a.tx+(y-a.y)*a.ty,hi=(x-b.x)*b.tx+(y-b.y)*b.ty;
            if(lo<0||hi>=0)continue;
            const t=lo/(lo-hi),s=1-t,d=a.d*s+b.d*t;
            const r=((x-a.x)*a.ty-(y-a.y)*a.tx)*s+((x-b.x)*b.ty-(y-b.y)*b.tx)*t;
            const edge=radius-Math.abs(r);
            if(edge<=0)continue;
            const cell=(u/M|0)+(v/M|0)*cols;
            const land=rim[cell]||=1+Math.round(254*sat((-field(x|0,y|0)-4)/15));
            if(land===1)continue;
            const f=anchor?Math.abs(d-origin)%(repeat*2):(d+2.1*Math.sin(d*.054))%repeat;
            const i=Math.floor((r/radius*.5+.5)*w),k=Math.min(h-1,Math.floor(Math.min(f,2*repeat-f)*M));
            const src=(k*w+i)*4,dst=(v*layer.width+u)*4;
            const wear=.15*Math.sin(x*.26+y*.093)+.1*Math.cos(y*.39-x*.42)+.06*Math.sin(x*1.74+y*.81);
            const shoulder=sat(edge/feather*(1+wear+(paint[src+1]-110)*.002));
            const end=sat((d-Math.abs(r)*.68)/fadeIn)*sat((length-d-Math.abs(r)*.9)/fadeOut);
            rgba[dst]=paint[src];rgba[dst+1]=paint[src+1];rgba[dst+2]=paint[src+2];
            rgba[dst+3]=(land-1)*strength*shoulder*end*(.94+.06*Math.cos(d*.063-r*.041))
          }
        }
      }
      ctx.putImageData(out,0,0);
      c.drawImage(layer,left,top,cols,rows)
    }
  }
  // 大道顺山门南下，从广场西门的北侧绕入，留出石狮与火盆的落脚处。
  pave([[468,882],[478,1002],[430,1225],[482,1426],[646,1579],[739,1619],[828,1612],[891,1661]],
    await load('avenue'),{crop:[0,26,1536,982],radius:57,repeat:83,seam:1.8,feather:18,
      strength:.91,fadeIn:80,fadeOut:126});
  // 祭坛只取庭院两侧的碎石、苔缝与落叶，避开中央玉盘和树根。
  const altar=await load('altar');
  pave([[365,858],[204,1074],[261,1193]],altar,{crop:[901,344,341,504],radius:40,repeat:121,
    seam:11,feather:24,strength:.82,fadeIn:65,fadeOut:55});
  pave([[190,1374],[235,1572],[368,1695],[489,1790],[569,1802],[821,1809]],
    altar,{crop:[316,320,303,572],radius:40,repeat:148,seam:18,feather:24,
      strength:.79,fadeIn:59,fadeOut:86});
  // 直接延伸驿站原画里的两道车辙。驿站上下沿 y=1202、1438 都留在 x=1789 的直段上。
  const track=await load('waystation');
  pave([[1615,880],[1789,1102],[1789,1302],[1789,1384],[1789,1492],
    [1694,1531],[1511,1727],[1375,1767],[1231,1788]],
    track,{crop:[424,0,688,1024],radius:344*236/1536,repeat:236,seam:0,feather:34,
      strength:.96,fadeIn:81,fadeOut:84,
      anchor:path=>{const p=path.find(p=>p.y>=1202);return p.d-(p.y-1202)}})
};
