'use strict';
// 在 party05 运行 node preview/youdu/land-test.cjs。需 Playwright 和 Chrome，或用 CHROMIUM 指定浏览器。
// 仅离屏绘制试玩源码和本地素材，不启动游戏。预解码后固定缓存，加载时序另由 rim-test.cjs 实测。
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8');

function instrument(){
  let land=read('land.js');
  function replace(from,to){
    assert.equal(land.split(from).length,2,'请复核地形观测位置 '+from);
    land=land.replace(from,to);
  }
  replace('if(!yard)stream(u,hw);','');
  replace('return {load,draw,frame,','return {X,Y,layers,tiles,objects,lip,roots,get crane(){return crane},footing,pull,load,draw,frame,');
  return `
    const IMAGES={},SOURCES={},VIEW={},CAM={},Flight={active:true,cable(){}},G={},NOW=0;
    const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
    let LW,LH;
    const W2S=(x,y)=>[(x-CAM.x)*VIEW.z+LW/2,(y-CAM.y)*VIEW.z*.62+LH/2];
    ${read('geo.js')}
    ${land}
  `;
}

async function measure({sources,slices}){
  const {X,Y,layers,tiles,objects,lip,roots,pull}=QLand;
  Object.assign(SOURCES,sources);
  await Promise.all(Object.keys(sources).map(pull));
  // 羽化若只填局部，destination-in 会清掉填充区外的地面。直接核验所有街巷的可走区。
  let yardFeet=0;
  for(const [id,x,y,w,h] of Object.values(QLand.yards)){
    const layer=layers.get(id),ctx=layer.getContext('2d'),W=layer.width,H=layer.height;
    const pixels=ctx.getImageData(0,0,W,H).data;
    for(let u=0;u<w;u++)for(let v=0;v<h;v++){
      if(!QGeo.free((x+u)/X,(y+v)/Y))continue;
      const a=pixels[4*(Math.floor(v*H/h)*W+Math.floor(u*W/w))+3];
      if(a<243)throw Error(id+' 街巷可走区露底 '+[u,v,a]);
      yardFeet++
    }
  }
  const ids=new Map(Array.from(layers,([id,im])=>[im,id]));
  const plates=new Set(tiles.map(t=>t[0]));
  for(const id of plates)if(!layers.has(id))throw Error('地面未解码 '+id);
  function context(w,h){
    const canvas=document.createElement('canvas');
    canvas.width=w;canvas.height=h;
    return canvas.getContext('2d',{willReadFrequently:true});
  }
  // 只转绘真实地块。索道、雾、道具、影子、画在平台贴图上的天空都不能给山崖外侧的树石提供支撑。
  const points=QGeo.outlines.slice(0,2).flat().concat(objects.map(o=>[o.u,o.v]));
  const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]),pad=Math.ceil(Math.max(...objects.map(o=>o.w)))+32;
  const x0=Math.floor(Math.min(...xs))-pad,y0=Math.floor(Math.min(...ys))-pad;
  const w=Math.ceil(Math.max(...xs))-x0+pad,h=Math.ceil(Math.max(...ys))-y0+pad;
  const c=context(1,1),ground=context(w,h),rock=context(w,h);
  const reference=new Map(),seen=new Set(),margin=[Infinity,Infinity,Infinity,Infinity];
  const banks=new Set(roots.values()),order=[];
  let end,beam;
  Flight.cable=(ctx,point)=>{if(full){order.push('索');end=point}};
  let full=true,air=false;
  c.drawImage=function(im,...args){
    if(full){
      if(im===layers.get('massif'))order.push('崖');
      if(im===QLand.crane){order.push('架');beam=c.getTransform().translate(...args)}
      if(banks.has(im))order.push('岸');
      if(im===layers.get('ice'))order.push('湖');
      if(im===IMAGES.hut)order.push('棚');
    }
    if(im===IMAGES.air){
      air=true;
      if(!full){
        const [x,y,bw,bh]=args;
        [-x,-y,x+bw-LW,y+bh-LH].forEach((d,i)=>margin[i]=Math.min(margin[i],d));
      }
      return;
    }
    const id=ids.get(im);
    if(!id)return;
    const key=id+','+args.join(',');
    if(!full){seen.add(key);return}
    const m=c.getTransform(),[x,y,width,height]=args.slice(-4);
    reference.set(key,[x0+x*m.a+m.e,y0+y*m.d+m.f,width*m.a,height*m.d]);
    for(const out of plates.has(id)?[ground]:[ground,rock]){
      out.setTransform(m);out.globalAlpha=c.globalAlpha;out.drawImage(im,...args);
    }
  };
  function draw(u,v,width,height,zoom){
    CAM.x=u/X;CAM.y=v/Y;LW=width;LH=height;VIEW.z=zoom;
    seen.clear();air=false;QLand.draw(c,G);
    if(!air)throw Error('远景漏绘 '+[u,v]);
  }
  draw(x0+w/2,y0+h/2,w,h,X);
  full=false;
  const all=ground.getImageData(0,0,w,h).data,cliffs=rock.getImageData(0,0,w,h).data;
  const alpha=(data,u,v)=>data[((Math.round(v)-y0)*w+Math.round(u)-x0)*4+3];
  let steps=0,minFloor=255,minRoot=255;
  for(const [index,ring] of QGeo.outlines.entries()){
    const yard=Object.values(QLand.yards)[index-2];
    let pixels;
    if(yard){
      const [id,,,width,height]=yard,im=layers.get(id);
      if(im.width<2*width||im.height<2*height)throw Error(id+' 地面原图不足两倍分辨率');
      const local=context(width,height);
      local.drawImage(im,0,0,width,height);
      pixels=local.getImageData(0,0,width,height).data
    }
    const xs=ring.map(p=>p[0]),ys=ring.map(p=>p[1]),right=Math.max(...xs),bottom=Math.max(...ys);
    for(let u=Math.ceil(Math.min(...xs));u<=right;u++)for(let v=Math.ceil(Math.min(...ys));v<=bottom;v++){
      if(!QGeo.free(u/X,v/Y))continue;
      const a=yard?pixels[((v-yard[2])*yard[3]+u-yard[1])*4+3]:alpha(all,u,v);
      if(!(a>=250))throw Error('可走处透底 '+[u,v]+' alpha='+a);
      minFloor=Math.min(minFloor,a);steps++;
    }
  }
  const issues=[];
  // 岩壁本身不透明，但不能把它当成可放前景道具的平台。北岸须在栈板后，双索须在崖前。
  const sorted=order.join('');
  if(!/崖+索架岸+湖棚/.test(sorted))throw Error('绘制顺序异常 '+sorted);
  const fore=[];QLand.add(fore);
  for(const [,,o] of fore){
    if(o.back)throw Error('岸石重复进入前景 '+[o.u,o.v]);
    if(o.u+o.w*.5>-409&&o.u-o.w*.5<220&&o.v>-307&&o.v-o.ay*o.h< -145)
      throw Error('前景压住棚顶或绳栏 '+[o.u,o.v]);
  }
  const [,deckX,deckY,deckW]=tiles.find(t=>t[0]==='base');
  for(const {i,u,v,w:width} of objects){
    if(u>=deckX&&u<=deckX+deckW&&v>deckY+lip(u-deckX))issues.push('景物落在台沿下 '+[u,v]);
    // 抽取根部中心和左右各 16% 宽度，逐行核验足部到下方 28 像素，防止只靠一条窄边悬空。
    const radius=Math.round(width*.16);
    for(let y=0;y<=28;y++){
      let sum=0,center=0,low=255;
      for(let x=-radius;x<=radius;x++){
        const a=u+x,b=v+y;
        const layer=QGeo.overground(a/X,b/Y)?all:cliffs;
        const value=alpha(layer,a,b)??0;
        if(!x)center=value;
        sum+=value;low=Math.min(low,value);
      }
      // 中心和整行平均都应有九成以上承托。根部两侧允许小片羽化，最薄处也要约八成。
      const mean=sum/(2*radius+1);
      if(center<235||mean<235||low<205){
        issues.push('图块 '+i+' 落脚 '+[u,v]+' 下方 '+y+' 像素，中心/平均/最低 alpha '+[center,Math.round(mean),low]);
        break;
      }
      minRoot=Math.min(minRoot,low);
    }
  }
  // 从实际绘制变换反算双索在横梁小图内的落点，避免挪动木架后只剩线头插进崖壁。
  const part=QLand.crane.getContext('2d'),inverse=beam.inverse();
  for(const offset of [0,-9.6]){
    const p=inverse.transformPoint({x:end[0]-x0,y:end[1]-y0+offset});
    if(Math.abs(p.x-69)>4||part.getImageData(p.x,p.y,1,1).data[3]<235)
      issues.push('索端未接横梁 '+[p.x,p.y]);
  }
  for(const [dx,dy] of [[-19,0],[19,-13]]){
    const [x,y]=QLand.footing;
    for(let i=0;i<=20;i++)if(!(alpha(cliffs,x+dx,y+dy+i)>=245))throw Error('木脚下方露底 '+[dx,dy,i]);
  }
  if(issues.length)throw Error(issues.join('\n'));
  // 全景实绘给出每张纹理的覆盖范围。变换相机后重新裁切，核对所有与视口相交的图块。
  let views=0,intersections=0;
  for(const aspect of [1,4/3,1.6,16/9,19.5/9,21/9,32/9,48/9]){
    const k=Math.min(1/400,aspect/640);
    for(const [x,n,s] of slices)for(const y of [n,s])for(const z of [0,.25,.5,.75,1]){
      for(const [dx,dy] of [[0,0],[-40,-40],[40,40],[-40,40],[40,-40]]){
        const u=x+dx,v=y+dy-Y*(16+z*128);
        draw(u,v,aspect/k,1/k,.87-.335*z);views++;
        const halfW=LW*X/(2*VIEW.z),halfH=LH*X/(2*VIEW.z);
        for(const [key,[a,b,r,t]] of reference){
          if(a>=u+halfW||b>=v+halfH||a+r<=u-halfW||b+t<=v-halfH)continue;
          if(!seen.has(key))throw Error('镜头 '+[u,v,aspect,z]+' 漏绘 '+key);
          intersections++;
        }
      }
    }
  }
  if(!(Math.min(...margin)>=0))throw Error('远景露底 '+margin);
  return {steps,yardFeet,minFloor,props:objects.length,minRoot,sorted,views,intersections,margin:margin.map(n=>n.toFixed(1))};
}

async function main(){
  const dir=path.join(__dirname,'art'),sources={};
  for(const name of fs.readdirSync(dir).filter(f=>f.endsWith('.webp'))){
    sources[path.basename(name,'.webp')]='data:image/webp;base64,'+fs.readFileSync(path.join(dir,name),'base64');
  }
  const browser=await chromium.launch(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{channel:'chrome'});
  try{
    const page=await browser.newPage({offline:true,serviceWorkers:'block'});
    await page.addScriptTag({content:instrument()});
    const result=await page.evaluate(measure,{sources,slices:require('./airspace.cjs')().slices});
    assert.ok(result.views&&result.steps&&result.props&&result.intersections);
    console.log('离屏地形核验通过',result);
  }finally{await browser.close()}
}
main().catch(error=>{console.error(error);process.exitCode=1});
