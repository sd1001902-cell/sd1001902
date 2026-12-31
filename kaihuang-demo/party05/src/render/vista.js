// 战场图由实际房间和通路投影。每次进本独立持有图片，异步请求不写入存档或战斗状态。
const KH_VISTA_MATERIALS={
  night:{
    gateWall:'@@base64(art/lands/spire/gatewall.webp)@@',
    cellar:'@@base64(art/lands/spire/cellar.webp)@@',
    roses:'@@base64(art/lands/spire/roses.webp)@@',
    atelier:'@@base64(art/lands/spire/atelier.webp)@@',
    barracks:'@@base64(art/lands/spire/barracks.webp)@@',
    memorial:'@@base64(art/lands/spire/memorial.webp)@@',
    sentinel:'@@base64(art/lands/spire/sentinel.webp)@@',
    span01:'@@base64(art/lands/spire/span01.webp)@@',
    hunt01:'@@base64(art/lands/spire/hunt01.webp)@@',
    market01:'@@base64(art/lands/spire/market01.webp)@@',
    canal01:'@@base64(art/lands/spire/canal01.webp)@@',
    banquet01:'@@base64(art/lands/spire/banquet01.webp)@@',
    mirror01:'@@base64(art/lands/spire/mirror01.webp)@@',
    choir01:'@@base64(art/lands/spire/choir01.webp)@@',
    royal01:'@@base64(art/lands/spire/royal01.webp)@@',
    dome:'@@base64(art/lands/spire/dome.webp)@@',
    sky:'@@base64(art/lands/spire/sky.webp)@@',
    maw:'@@base64(art/lands/spire/maw.webp)@@',
    grasp:'@@base64(art/lands/spire/grasp.webp)@@',
    citadel:'@@base64(art/lands/spire/citadel.webp)@@',
    torn:'@@base64(art/lands/spire/torn.webp)@@',
    wyrm:'@@base64(art/lands/spire/wyrm.webp)@@',
    grave:'@@base64(art/lands/spire/grave.webp)@@',
    street:'@@base64(art/lands/spire/street.webp)@@',
    crypt:'@@base64(art/lands/spire/crypt.webp)@@',
    shaft:'@@base64(art/lands/spire/shaft.webp)@@',

    yard:'@@base64(art/lands/spire/yard.webp)@@',
    brook:'@@base64(art/lands/spire/brook.webp)@@',
    course:'@@base64(art/lands/spire/course.webp)@@',
    stock:'@@base64(art/lands/spire/stock.webp)@@',
    road:'@@base64(art/lands/spire/road.webp)@@',
    props:'@@base64(art/lands/spire/props.webp)@@',
    atlas:'@@base64(art/lands/spire/atlas.webp)@@',
    1:'@@base64(art/lands/spire/gate.webp)@@',
    2:'@@base64(art/lands/spire/manor.webp)@@',
    3:'@@base64(art/lands/spire/chapel.webp)@@',
    4:'@@base64(art/lands/spire/throne.webp)@@',
    5:'@@base64(art/lands/spire/dragon.webp)@@'
  },
  tianqing:{
    plate1:'@@base64(art/lands/crag/terrace01.webp)@@',
    plate2:'@@base64(art/lands/crag/terrace02.webp)@@',
    plate3:'@@base64(art/lands/crag/terrace03.webp)@@',
    plate4:'@@base64(art/lands/crag/terrace04.webp)@@',
    plate5:'@@base64(art/lands/crag/terrace05.webp)@@',
    plate6:'@@base64(art/lands/crag/terrace06.webp)@@',
    plate7:'@@base64(art/lands/crag/terrace07.webp)@@',
    plate8:'@@base64(art/lands/crag/terrace08.webp)@@',
    plate9:'@@base64(art/lands/crag/terrace09.webp)@@',
    plate10:'@@base64(art/lands/crag/terrace10.webp)@@',
    plate11:'@@base64(art/lands/crag/terrace11.webp)@@',
    plate12:'@@base64(art/lands/crag/terrace12.webp)@@',
    plate13:'@@base64(art/lands/crag/terrace13.webp)@@',
    plate14:'@@base64(art/lands/crag/terrace14.webp)@@',
    plate15:'@@base64(art/lands/crag/terrace15.webp)@@',
    plate16:'@@base64(art/lands/crag/terrace16.webp)@@',
    props:'@@base64(art/lands/crag/props.webp)@@',
    atlas:'@@base64(art/lands/crag/atlas.webp)@@',
    void:'@@base64(art/lands/crag/void.webp)@@',
    1:'@@base64(art/lands/crag/forest.webp)@@',
    2:'@@base64(art/lands/crag/river.webp)@@',
    3:'@@base64(art/lands/crag/forge.webp)@@',
    4:'@@base64(art/lands/crag/flood.webp)@@'
  }
};
const khVistaBooks=new WeakMap();
function khVistaPic(g,key){
  const url=KH_VISTA_MATERIALS[g.dgId]?.[key];
  if(!url||typeof Image!=='function')return null;
  let bank=khVistaBooks.get(g);
  if(!bank){bank={};khVistaBooks.set(g,bank)}
  let page=bank[key];
  if(!page||page.retry&&NOW>=page.retry){
    const img=new Image();
    page=bank[key]={img};
    img.decoding='async';img.onerror=()=>page.retry=NOW+15;img.src=url;
  }
  return page.img.complete&&page.img.naturalWidth?page.img:null
}
// 悬崖背后的云层移得比石桥慢。镜像接片，避开远山的接缝。
// 压暗的一层提前合进图里，每帧少铺两遍整屏。云海图不透明，铺满以后底色也用不上。
const khVistaNight=new WeakMap();
function khVistaDusk(img){
  let cv=khVistaNight.get(img);
  if(!cv){
    cv=mkCv(img.naturalWidth,img.naturalHeight);
    const g=cv.getContext('2d');if(!g)return null;
    g.drawImage(img,0,0);g.fillStyle='rgba(5,14,28,.34)';g.fillRect(0,0,cv.width,cv.height);
    khVistaNight.set(img,cv)
  }
  return cv
}
function khVistaDepth(c,g,padX=0,padY=0){
  const img=khVistaPic(g,'void'),dusk=img&&khVistaDusk(img);
  if(!dusk){c.fillStyle='#102233';c.fillRect(-padX,-padY,LW+2*padX,LH+2*padY)}
  if(!img)return;
  const k=VIEW.z*.35+.64,w=1240*k,h=img.naturalHeight/img.naturalWidth*w;
  const X=LW/2-CAM.x*k*.37,Y=LH/2-CAM.y*k*KY*.37;
  for(let i=Math.floor((-X-padX)/w);X+i*w<LW+padX;i++)for(let j=Math.floor((-Y-padY)/h);Y+j*h<LH+padY;j++){
    c.save();c.translate(X+(i+(i&1))*w,Y+(j+(j&1))*h);
    c.scale((i&1)?-1:1,(j&1)?-1:1);
    c.drawImage(dusk||img,-.5,-.5,w+1,h+1);c.restore();
  }
  if(!dusk){c.fillStyle='rgba(5,14,28,.34)';c.fillRect(-padX,-padY,LW+2*padX,LH+2*padY)}
}
function khVistaOutline(c,z,dy=0,inset=0){
  const sx=1-inset/z.box[2],sy=1-inset/z.box[3];
  c.beginPath();
  for(const [x,y] of z.rim)c.lineTo(x*sx,y*sy+dy);
  c.closePath();
}
function khVistaLine(c,color,width,dots=[]){
  c.strokeStyle=color;c.lineWidth=width;c.setLineDash(dots);c.stroke();c.setLineDash([])
}
function khVistaBand(c,x,y,X,Y,a,b){
  const v=c.createLinearGradient(x,y,X,Y);
  v.addColorStop(0,a);v.addColorStop(1,b);return v
}
// 饰面、石肩和崖壁只在接近房间时烘焙。衬石前沿沿实际顶点垂落，厚度不占可行走区域。
function khVistaFoot(c,z,pal){
  const [l,t,r,b]=z.box;
  khVistaOutline(c,z,142,-12);c.fillStyle='#0612236e';c.fill();
  khVistaOutline(c,z,102,-12);c.fillStyle=khVistaBand(c,0,b+10,0,b+105,pal.wall,'#0c1623');c.fill();
  khVistaLine(c,'#070e18',5);
  for(let i=0;i<2;i++){
    khVistaOutline(c,z,75-i*45,-14-i*3);
    c.fillStyle=pal.wall;c.fill();khVistaLine(c,'#0e1622',9);khVistaLine(c,pal.brass+'66',3);
  }
  for(let x=l+z.cut;x<r-z.cut;x+=76){
    c.fillStyle='#0a111c80';c.fillRect(x,b+31,5,60);
    c.fillStyle=pal.brass+'66';c.fillRect(x+5,b+33,3,55)
  }
  khVistaOutline(c,z,10,-17);c.fillStyle=pal.stone;c.fill();khVistaLine(c,'#121a22',5);
  khVistaOutline(c,z,0,-17);khVistaLine(c,pal.brass,3);
}
const KH_CRAG_PAL=[
  {stone:'#645848',wall:'#3e3530',brass:'#c8ad7b',floor:'#5c5441',glow:'#ffcb74'},
  {stone:'#465f60',wall:'#223f47',brass:'#a3ba93',floor:'#334b47',glow:'#7dffdd'},
  {stone:'#5d4945',wall:'#382a2a',brass:'#d19865',floor:'#51413b',glow:'#ff962d'},
  {stone:'#48525d',wall:'#243445',brass:'#d6b37e',floor:'#344457',glow:'#8fe8ff'}
];
// 以各景的墙脚为顶边。上层建筑按比例向可行区外展开，北桥穿过时由桥面覆盖通行带。
const KH_CRAG_TOP=[.294,.277,.263,.244,.30,.29,.28,.30,.30,.29,.30,.29,.29,.263,.29,.254];
// 独图的墙脚像素。分区和附近地图复用同一取样框，不把屋顶画成可行地面。
const KH_CRAG_HORIZON=[151,146,187,141,162,155,141,145,290,270,258,267,238,216,236,183];
function khCragSource(g,z,atlas=false){
  const id=z.id,key='plate'+id,bank=khVistaBooks.get(g);
  // 打开地图时只复用已经在看的原画。远端区域使用四联图，不预取整本独图。
  const img=(!atlas||bank?.[key])&&khVistaPic(g,key);
  if(img)return {img,sx:0,sy:0,sw:img.naturalWidth,sh:img.naturalHeight,cut:KH_CRAG_HORIZON[id-1]};
  // 请求进行中沿用已解码的区域图。失败后转用原四联图，加载器定时重试。
  if(!atlas&&!bank?.[z.reg]&&bank?.[key]&&!bank[key].retry)return null;
  const sheet=khVistaPic(g,z.reg);
  if(!sheet)return null;
  const j=(id-1)%4,w=sheet.naturalWidth/2,h=sheet.naturalHeight/2;
  return {img:sheet,sx:j%2*w+4,sy:(j>>1)*h+4,sw:w-8,sh:h-8,cut:Math.floor((h-8)*KH_CRAG_TOP[id-1])}
}
// 先远后近。上方场地的南沿限制远景高度，桥面最后铺上，碰撞点保持原位。
function khCragLayers(m){
  return m.zones.map(z=>{
    const [l,t,r]=z.box;
    let sky=440;
    for(const k of m.zones){
      if(k.y>=z.y||k.x+k.box[2]<z.x+l||k.x+k.box[0]>z.x+r)continue;
      sky=Math.min(sky,z.y+t-(k.y+k.box[3])-16)
    }
    return {z,sky:Math.max(1,sky)}
  }).sort((a,b)=>a.z.y-b.z.y)
}
function khVistaBake(z,pal,source,sky,lit){
  const [l,t,r,b]=z.box,margin=27,front=155;
  const {img,sx,sy,sw,sh,cut}=source;
  const roof=Math.min(sky,Math.round((r-l)*cut/sw/KY));
  // 地面横、纵向各保留原图像素。画质档位只影响最终合成，不改变烘焙精度。
  const scale=sw/(r-l),scaleY=(sh-cut)/(b-t);
  // 高处的散射光可能超出屋顶，只留额外透明边，屋顶和地面锚点保持不变。
  const top=lit?Math.ceil(Math.max(0,(b-t)*.245-roof+3)*scaleY)/scaleY:0;
  const w=r-l+2*margin,h=b-t+front+roof+2+top;
  const cv=mkCv(Math.ceil(w*scale),Math.ceil(h*scaleY)),c=cv.getContext('2d');
  c.scale(scale,scaleY);c.translate(margin-l,roof-t+1+top);
  c.lineJoin='round';
  khVistaFoot(c,z,pal);
  c.save();
  const a=z.cut||0;
  c.beginPath();c.moveTo(l+a,t-roof);
  c.lineTo(r-a,t-roof);c.lineTo(r,t+a);c.lineTo(r,b-a);
  c.lineTo(r-a,b);c.lineTo(l+a,b);c.lineTo(l,b-a);c.lineTo(l,t+a);c.closePath();c.clip();
  c.drawImage(img,sx,sy,sw,cut,l,t-roof,r-l,roof+1);
  c.drawImage(img,sx,sy+cut,sw,sh-cut,l,t,r-l,b-t);
  c.fillStyle=khVistaBand(c,0,t,0,b,'#070c1718','#0c10232d');c.fillRect(l,t,r-l,b-t);
  // 外沿淡出到远景。避免截断屋顶处出现方形贴片。
  c.globalCompositeOperation='destination-out';
  c.fillStyle=khVistaBand(c,0,t-roof,0,t-roof*.52,'#000','#0000');
  c.fillRect(l,t-roof,r-l,roof+2);
  for(const sign of [-1,1]){
    c.fillStyle=khVistaBand(c,sign*r,t,sign*r*.79,t,'#000','#0000');
    c.fillRect(l,t-roof,r-l,roof);
  }
  c.restore();
  khVistaOutline(c,z,0,2);khVistaLine(c,'#0e1821a6',7);khVistaLine(c,pal.brass+'bb',2.3);
  khVistaOutline(c,z,0,9);khVistaLine(c,pal.wall+'bb',3);
  khVistaOutline(c,z,0,15);khVistaLine(c,pal.brass+'70',1.5,[34,7,5,7]);
  // 灯台基座嵌在每个削角，给边缘留出视觉参照。
  for(const [x,y] of z.rim){
    c.save();c.translate(x,y);c.rotate(Math.PI/4);
    c.fillStyle=pal.wall;c.fillRect(-10,-10,20,20);c.strokeStyle=pal.brass;c.lineWidth=2;
    c.strokeRect(-10,-10,20,20);c.fillStyle=pal.brass;c.fillRect(-4,-4,8,8);c.restore();
  }
  if(lit)khFloorWash.plate(c,z);
  return {cv,img,x:l-margin,y:t-roof-1-top,w:cv.width/scale,h:cv.height/scaleY}
}
// 共工断柱后石台会倾斜。只复用投影矩阵稳定后的可见部分。
// 倾角、缩放改变时仍用原图。矩阵带着震屏平移量，角色与机制独立逐帧绘制。
function khGongPlate(c,plate){
  if(!c.getTransform)return false;
  const m=c.getTransform(),pad=76,sw=c.canvas.width+2*pad,sh=c.canvas.height+2*pad;
  if(!m.b||!m.c||sw*sh>2000000)return false;
  const r=khPilotSheets[0],src=plate.cv;
  const steady=r.src===src&&r.sw===sw&&r.sh===sh&&r.turn&&
     (Math.abs(m.a-r.turn.a)+Math.abs(m.b-r.turn.b))*plate.w+
     (Math.abs(m.c-r.turn.c)+Math.abs(m.d-r.turn.d))*plate.h<.28;
  if(!steady){
    if(r.cv&&(r.cv.width!==sw||r.cv.height!==sh||r.buf?.isContextLost?.())){
      khPilotFree(r.cv);r.cv=r.buf=null
    }
    Object.assign(r,{src,sw,sh,turn:m,w:0,h:0,ready:false});return false
  }
  let dx=Math.round(m.e-r.turn.e),dy=Math.round(m.f-r.turn.f);
  if(!r.ready||Math.abs(dx)>pad-3||Math.abs(dy)>pad-3){
    if(!r.cv){
      const layer=khTryLayer(sw,sh);
      if(!layer)return false;
      r.cv=layer.cv;r.buf=layer.ctx
    }
    const b=r.buf;
    b.save();b.setTransform(1,0,0,1,0,0);b.clearRect(0,0,sw,sh);
    b.setTransform(m.a,m.b,m.c,m.d,m.e+pad,m.f+pad);
    b.drawImage(src,plate.x,plate.y,plate.w,plate.h);b.restore();
    r.turn=m;r.ready=true;dx=dy=0
  }
  c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(r.cv,dx-pad,dy-pad);c.restore();
  return true
}
function khVistaRoom(c,g,z,pal,source,sky,windowBox){
  const cache=SCENE.tiles.vista||(SCENE.tiles.vista=new Map());
  const lit=z.id===16&&g.boss?.combat&&khSampleMode(g)==='gong';
  const key=lit?'lit:16':z.id;
  let plate=cache.get(key);
  c.save();c.translate(z.x,z.y);
  if(plate||source){
    if(!plate||source&&plate.img!==source.img){
      if(plate)khPilotFree(plate.cv);
      plate=khVistaBake(z,pal,source,sky,lit)
    }
    if(lit)khFloorWash.gong=true;
    cache.delete(key);cache.set(key,plate);
    // 同一时刻只为镜头中心的石台保留一份当前分辨率的底图，接缝另一侧按原图裁切。
    const center=Math.abs(CAM.x-z.x)<z.w*.5&&Math.abs(CAM.y-z.y)<z.h*.5;
    if(windowBox?(lit||center)&&khPilotPan(c,0,plate.cv,plate.x,plate.y,plate.w,plate.h):lit&&khGongPlate(c,plate)){
      // 平台与天幕分处不同副本，可复用同一个可见区缓冲。
    }else if(windowBox){
      // 保留原始烘焙精度，连同采样余量按源像素裁掉屏外区域。
      const dx=plate.w/plate.cv.width,dy=plate.h/plate.cv.height;
      const l=Math.max(0,Math.floor((windowBox[0]-z.x-plate.x)/dx));
      const t=Math.max(0,Math.floor((windowBox[1]-z.y-plate.y)/dy));
      const w=Math.min(plate.cv.width,Math.ceil((windowBox[2]-z.x-plate.x)/dx))-l;
      const h=Math.min(plate.cv.height,Math.ceil((windowBox[3]-z.y-plate.y)/dy))-t;
      if(w>0&&h>0)c.drawImage(plate.cv,l,t,w,h,plate.x+l*dx,plate.y+t*dy,w*dx,h*dy)
    }else c.drawImage(plate.cv,plate.x,plate.y,plate.w,plate.h);
  }else{
    khVistaFoot(c,z,pal);khVistaOutline(c,z);c.fillStyle=pal.floor;c.fill();
    c.save();c.clip();
    const [l,t,r,b]=z.box;
    for(let j=0,y=t;y<b;j++,y+=54)for(let x=l-60*(j%2);x<r;x+=120){
      c.strokeStyle='#0b111f44';c.lineWidth=3;c.strokeRect(x,y,120,54);
      c.strokeStyle='#f7ebce25';c.lineWidth=1;c.strokeRect(x+2,y+2,116,50);
    }
    c.restore();khVistaOutline(c,z);khVistaLine(c,pal.brass,3)
  }
  c.restore();
}
// 桥的纵坐标从一端到另一端。楼梯、木板和铜钉以局部坐标计算，两端留过渡压边。
function khVistaSpan(c,w,pal,wood){
  const r=w.r,len=w.l,along=!!w.dx;
  c.save();c.translate(w.x,w.y);c.rotate(Math.atan2(w.dy,w.dx));
  c.lineCap='round';c.lineJoin='round';
  const rect=(x,y,a,b,f)=>{c.fillStyle=f;c.fillRect(x,y,a,b)};
  const stroke=(pts,col,thick)=>{
    c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
    khVistaLine(c,col,thick);
  };
  const ink='#0a111c',metal=pal.brass,grain=wood?'#865335':pal.stone;
  // 桥底在南侧加厚。边栏不伸进可走的面。
  if(along)rect(0,w.dx>0?r:-r-50,len,50,pal.wall);
  rect(-15,-r-14,len+30,r*2+28,ink);
  const n=Math.ceil(len/(wood?23:along?51:46)),size=len/n;
  rect(0,-r,len,2*r,grain);
  // 按两端分区固定板缝与磨痕。矢量层随镜头缩放，不依赖相邻房间的图片和解码时机。
  if(typeof Path2D==='function'&&Path2D.prototype.rect){
    const cache=khVistaSpan.surfaces||(khVistaSpan.surfaces=new WeakMap());
    let face=cache.get(w);
    if(!face){
      const rand=mkRng(7039+257*w.a+w.b);
      const warm=new Path2D(),cool=new Path2D(),joint=new Path2D(),lip=new Path2D();
      const dark=new Path2D(),light=new Path2D();
      for(let i=0,x=0;i<n;i++){
        const end=i===n-1?len:(i+1+.22*(rand()-.5))*size,width=end-x;
        const rows=wood?1:3+(i%2);
        for(let j=0,y=-r;j<rows;j++){
          const bottom=j===rows-1?r:-r+2*r*(j+1+.26*(rand()-.5))/rows,h=bottom-y;
          const tone=rand();
          if(tone<.72)(tone<.34?warm:cool).rect(x,y,width,h);
          if(j){
            joint.rect(x,y,width,1.9);lip.rect(x+2,y+2,width-3,1.3)
          }
          // 木丝顺纹收短，石面错缝留小缺口。起止点都在这一块板内。
          if(wood){
            for(let k=0;k<7;k++){
              const path=k%2?light:dark,u=x+width*(.16+.11*k);
              const span=(.1+.28*rand())*h,v=y+6+(h-span-12)*rand();
              path.moveTo(u,v);path.quadraticCurveTo(u+rand()*5-2.5,v+span*.55,u,v+span)
            }
            for(const v of [-r+33,r-33]){
              const u=x+width*.5;
              joint.rect(u-2.5,v-2.5,5,5);lip.rect(u-1.5,v-1.5,3,2)
            }
          }else{
            const u=x+width*(.2+.44*rand()),v=y+h*(.18+.55*rand());
            light.moveTo(u,v);light.lineTo(u+width*.19,v-2);
            if(rand()<.52){
              dark.moveTo(x+1,v);dark.lineTo(x+width*.18,v+4);
              dark.lineTo(x+width*.24,v+2);dark.lineTo(x+width*.32,v+7)
            }
          }
          y=bottom
        }
        joint.rect(x,-r,wood?2.4:1.9,2*r);lip.rect(x+2.4,-r,1.5,2*r);
        x=end
      }
      face={warm,cool,joint,lip,dark,light};cache.set(w,face)
    }
    c.fillStyle='#e1c19426';c.fill(face.warm);c.fillStyle='#070f192a';c.fill(face.cool);
    c.fillStyle=wood?'#211719ca':'#1016239e';c.fill(face.joint);
    c.fillStyle=wood?'#ffe2b744':'#fff2d340';c.fill(face.lip);
    c.lineWidth=1.35;c.strokeStyle=wood?'#1d130f59':'#11172269';c.stroke(face.dark);
    c.strokeStyle='#ffe6c331';c.stroke(face.light)
  }else{
    for(let i=0;i<n;i++)rect(i*size,-r,2,2*r,'#1016239e')
  }
  rect(0,-r,len,r*2,khVistaBand(c,0,-r,0,0,'#0b0f1b7c','#0b0f1b00'));
  rect(0,0,len,r,khVistaBand(c,0,0,0,r,'#0b0f1b00','#0b0f1b85'));
  for(const d of [-1,1]){
    const y=r*d;
    rect(-12,y-9,len+24,18,pal.wall);
    rect(-12,y-5,len+24,10,wood?'#a77648':metal);
    stroke([0,y-d*21,len,y-d*21],ink,7);stroke([0,y-d*21,len,y-d*21],metal,2);
    for(let x=12;x<len;x+=38){c.fillStyle=metal;c.beginPath();c.arc(x,y-21*d,2.6,0,TAU);c.fill()}
    // 端柱间的悬索有下垂量，无碰撞的绳子始终靠外。
    const k=Math.ceil(len/168);
    for(let i=0;i<=k;i++){
      const x=len*i/k;
      if(i<k){
        c.beginPath();c.moveTo(x,y+d*6);c.quadraticCurveTo(x+len/k*.5,y+d*26,x+len/k,y+d*6);
        khVistaLine(c,ink,8);khVistaLine(c,metal,3)
      }
      rect(x-10,y-13,20,26,ink);rect(x-8,y-11,16,22,metal);
      rect(x-5,y-8,10,16,pal.wall);rect(x-3,y-5,6,10,metal)
    }
  }
  for(const x of [0,len]){
    rect(x-16,-r,32,2*r,ink);rect(x-14,-r,28,2*r,pal.wall);
    for(const d of [-11,11])rect(x+d-1.5,-r,3,2*r,metal);
    for(let j=-2;j<=2;j++)stroke([x,j*r*.33-7,x+5,j*r*.33,x,j*r*.33+7,x-5,j*r*.33,x,j*r*.33-7],metal,2)
  }
  c.restore()
}
function khVistaGate(c,x,y,r,horizontal,open,pal){
  const glow=open?'#7ad8ca':'#ff8353',color=pal.brass;
  c.save();c.translate(x,y);
  if(!horizontal)c.rotate(Math.PI/2);
  if(!open){
    c.fillStyle='#361920';c.fillRect(-r,-12,2*r,24);
    c.fillStyle='#a64632';c.fillRect(-r,-9,2*r,13);
    for(const y of [-10,8]){c.fillStyle=color;c.fillRect(-r,y,2*r,2)}
    for(let i=-4;i<=4;i++){
      c.fillStyle='#eeb565';c.beginPath();c.arc(i*r/5,-2,3.5,0,TAU);c.fill()
    }
    c.save();c.rotate(Math.PI/4);c.fillStyle='#351f24';c.fillRect(-19,-19,38,38);
    c.strokeStyle='#efbd7c';c.lineWidth=3;c.strokeRect(-19,-19,38,38);
    c.fillStyle=glow;c.fillRect(-8,-8,16,16);c.restore()
  }
  for(const d of [-1,1]){
    c.fillStyle='#151621';c.fillRect(d*r-17,-21,34,42);
    c.fillStyle=color;c.fillRect(d*r-13,-17,26,34);
    c.fillStyle=pal.wall;c.fillRect(d*r-10,-15,20,30);
    c.fillStyle=glow;c.fillRect(d*r-6,-10,12,20)
  }
  c.restore()
}
function khVistaAir(c,g,z,pal){
  if(FX.low||khRaidPressure(g))return;
  const sand=z.reg===3,leaves=z.reg===1&&z.id<4,r=mkRng(749+z.id),t=NOW;
  const [l,a,b]=z.box;
  c.save();c.translate(z.x,z.y);
  for(let i=0;i<17;i++){
    const k=r(),p=t*(.038+.05*r())+r(),h=p%1;
    const x=l+2*b*k+Math.sin(t*.55+i)*15,y=a+45+(leaves?h:1-h)*(-a*1.48);
    c.globalAlpha=(sand?.65:.39)*Math.sin(h*Math.PI);
    c.fillStyle=leaves?'#eed08a':pal.glow;
    c.beginPath();c.ellipse(x,y,leaves?5:1.7,leaves?2.6:3,Math.sin(t+i),0,TAU);c.fill()
  }
  c.restore()
}
function khVistaGround(c,g,hw,hh){
  khFloorWash.gong=false;
  const m=g.map,Z=VIEW.z,tilt=bpAngle(g);
  // 共工断柱时整幅画面绕屏幕中心倾斜。先按屏幕像素扩边，再换算世界纵坐标。
  const turn=Math.abs(Math.sin(tilt));
  const padX=turn?Math.ceil(LH*turn/2)+2:0,padY=turn?Math.ceil(LW*turn/2)+2:0;
  if(tilt){
    hw=Math.max(hw,(LW/2+padX+Math.abs(CAM.sx))/Z);
    hh=Math.max(hh,(LH/2+padY+Math.abs(CAM.sy))/(Z*KY))
  }
  // 镜头所在的不透明石台完全铺满可见区时，省去下一层云海及暗幕。原来只有共工那座这么省，2027-01-01 起每间都省。
  // 倾斜、震屏、裁角、贴图尚未就绪或换图时，按原路径绘制。
  const room=!tilt&&g.dgId==='tianqing'&&m.zones.find(z=>z.rim&&z.box&&CAM.x>z.x+z.box[0]&&CAM.x<z.x+z.box[2]&&CAM.y>z.y+z.box[1]&&CAM.y<z.y+z.box[3]);
  let opaque=false,edge=null;
  if(room&&khCragSource(g,room)){
    const [l,t,r,b]=room.box;
    const ax=CAM.x-room.x,ay=CAM.y-room.y;
    const gapX=Math.min(ax-l,r-ax)-hw-(Math.abs(CAM.sx)+9)/Z;
    const gapY=Math.min(ay-t,b-ay)-hh-(Math.abs(CAM.sy)+9)/(Z*KY);
    opaque=gapX>0&&gapY>0&&gapX+gapY>room.cut+8;
    if(!opaque){
      // 石台只能挡住部分云海时，用内接矩形裁掉确定不可见的区域，保留削角。
      const pad=room.cut*.5+9;
      const [x,y]=W2S(room.x+l+pad,room.y+t+pad),[X,Y]=W2S(room.x+r-pad,room.y+b-pad);
      // 对齐到设备像素，四周分成最多四条直边来画，不用带洞的裁剪
      const near=(v,f)=>f(v*PXS)/PXS,a=Math.max(0,near(x,Math.ceil)),b1=Math.max(0,near(y,Math.ceil)),A=Math.min(LW,near(X,Math.floor)),B=Math.min(LH,near(Y,Math.floor));
      if(A>a&&B>b1)edge=[[0,0,LW,b1],[0,B,LW,LH-B],[0,b1,a,B-b1],[A,b1,LW-A,B-b1]]
    }
  }
  if(!opaque){
    if(!edge)khVistaDepth(c,g,padX,padY);
    else for(const q of edge)if(q[2]>0&&q[3]>0){c.save();c.beginPath();c.rect(...q);c.clip();khVistaDepth(c,g,padX,padY);c.restore()}
  }
  const [ox,oy]=W2S(0,0);
  const windowBox=!tilt?[(-ox-4)/Z,(-oy-4)/(Z*KY),(LW-ox+4)/Z,(LH-oy+4)/(Z*KY)]:null;
  c.save();c.translate(ox,oy);c.scale(Z,Z*KY);c.lineJoin='round';
  const S=SCENE.tiles,layers=S.cragLayers||(S.cragLayers=khCragLayers(m));
  let count=0,visible=0;
  for(const {z,sky} of layers){
    if(Math.abs(z.x-CAM.x)>hw+z.box[2]+40||z.y+z.box[1]-CAM.y>hh+sky+8||CAM.y-z.y>hh+z.box[3]+163)continue;
    const pal=KH_CRAG_PAL[z.reg-1];
    khVistaRoom(c,g,z,pal,khCragSource(g,z),sky,windowBox);
    khVistaAir(c,g,z,pal);
    count++;visible|=1<<z.id
  }
  // 移动到下一屏再回收，避免宽屏同时看见多块时逐帧相互淘汰。
  const cache=S.vista,book=khVistaBooks.get(g);
  while(cache?.size>Math.max(6,count)){
    const key=cache.keys().next().value;
    khPilotFree(cache.get(key).cv);cache.delete(key);S.cragVisible=0
  }
  if(book&&S.cragVisible!==visible){
    S.cragVisible=visible;
    for(const {z} of layers){
      if(!(visible&(1<<z.id))&&!cache?.has(z.id)&&!(z.id===16&&cache?.has('lit:16')))delete book['plate'+z.id]
    }
  }
  for(const w of m.cragWays){
    if(Math.abs((w.x+w.X)/2-CAM.x)>hw+Math.abs(w.dx)/2+w.r+45||
       Math.abs((w.y+w.Y)/2-CAM.y)>hh+Math.abs(w.dy)/2+w.r+60)continue;
    if(windowBox&&!w.gate){
      const padx=w.dx?23:w.r+60,pady=w.dy?23:w.r+60;
      if(Math.max(w.x,w.X)+padx<windowBox[0]||Math.min(w.x,w.X)-padx>windowBox[2]||
         Math.max(w.y,w.Y)+pady<windowBox[1]||Math.min(w.y,w.Y)-pady>windowBox[3])continue
    }
    const pal=KH_CRAG_PAL[m.zones[w.a-1].reg-1];
    khVistaSpan(c,w,pal,w.a<=3||w.a===11);
    if(w.gate){
      const d=m.walls.find(d=>d.gate?.r===w.gate);
      const h=d.a==='h';
      khVistaGate(c,h?d.gate.c:d.at,h?d.at:d.gate.c,w.r,h,!!g.gates[w.gate],pal)
    }
  }
  c.restore();
  if(g.dgId==='tianqing')khLandAmbience(c,g,hw,hh);
  khLandSigns(c,g)
}
// 前景按落脚点排入角色队列。玩家走到物件背后时让出视野，首领施法期间减淡近景。
function khVistaDetail(c,g,o,Z){
  const img=khVistaPic(g,'props'),[x,y]=W2S(o.x,o.y),R=o.r;
  const i=o.prop,night=g.dgId==='night',w=o.width||(night&&[0,5,7,10,11].includes(i)?3.2:2.75)*R;
  c.save();c.translate(x,y);c.scale(Z*(o.flip?-1:1),Z);
  if(!night||i===1){
    // 悬崖边缘的立柱与门楼有各自的承台，石墩落在桥栏外侧。
    const r=w*(i===1&&night?.29:.50);
    for(const [offset,body,rim] of [[28,'#181924','#0c1118'],[18,'#39323a','#6a5240'],[5,'#534a40','#ba9363']]){
      c.beginPath();
      for(let j=0;j<8;j++){
        const a=(j+.5)*Math.PI/4;
        c.lineTo(Math.cos(a)*r,Math.sin(a)*r*.42+offset)
      }
      c.closePath();c.fillStyle=body;c.fill();khVistaLine(c,rim,2)
    }
  }
  c.fillStyle='#090d1863';c.beginPath();c.ellipse(0,2,R,R*KY,0,0,TAU);c.fill();
  if(!img){
    if(night){
      c.strokeStyle='#be9769';c.lineWidth=3;c.stroke();
      c.fillStyle='#485061';c.beginPath();c.ellipse(0,-12,R*.88,R*KY*.86,0,0,TAU);c.fill();c.stroke()
    }
  }else{
    const u=img.naturalWidth/4,v=img.naturalHeight/3;
    const under=g.party.some(p=>p.alive&&p.y<=o.y+12&&o.y-p.y<w/KY&&Math.abs(p.x-o.x)<w*.51);
    const dim=under ? .23 : g.seal?.closed ? .58 : 1;
    c.globalAlpha=dim;
    c.drawImage(img,(i%4)*u+1,Math.floor(i/4)*v+1,u-2,v-2,-w*.5,-w*.859,w,w);
    const col=night?['#ffae41',null,null,'#ffad4e',null,'#ffae44',null,'#bf77ed',null,'#85eaff','#70c2fa',null][i]:
      ['#ffc578',null,null,'#f4c678','#6aecf8','#88ef77','#6eeabd',null,'#ff8b38',null,null,'#75deef'][i];
    if(col&&!FX.low){
      const cx=night&&i===0?-w*.21:0,cy=-w*(night&&i===0?.19:.41),r=w*(.41+.05*Math.sin(g.t*3+o.x));
      const a=c.createRadialGradient(cx,cy,0,cx,cy,r);
      a.addColorStop(0,col+'4c');a.addColorStop(1,col+'00');
      c.fillStyle=a;c.fillRect(cx-r,cy-r,r*2,r*2)
    }
  }
  c.restore()
}
function khVistaDetails(g,list,vis){
  const m=g.map,add=(x,y,r,prop,flip=false,width)=>{
    if(vis(x,y,Math.max(230,width||0)))list.push([y,37,{x,y,r,prop,flip,width}])
  };
  if(g.dgId==='night'){
    for(const a of m.islands)if(a.prop!=null&&vis(a.x,a.y,250))list.push([a.y,37,a]);
    if(g.crown)return; // 实景长桥已有自己的桥栏与支柱。
    const d=m.decks[0];
    for(const x of [d.x0+328,d.x1-328])for(const y of [-1,1])add(x,d.y+y*(d.half+49),43,1,x>d.x0+500,155);
    return
  }
  // 仅占用石肩与切角。桥、地标和冲锋用的可破坏掩体各有自己独立的碰撞定义。
  const pieces=[[0,1],[1,1],[2,1],[3,3],[4,4],[5,5],[6,6],[7,7],[8,8],[8,8],[9,10],[10,9],[10,10],[10,10],[11,11],[1,11]];
  for(const z of m.zones){
    if(!vis(z.x,z.y,z.box[2]+360))continue;
    const [a,b]=pieces[z.id-1],u=z.box[2],h=z.box[3];
    for(const side of [-1,1]){
      const x=z.x+side*(u-14),y=z.y-h+12;
      add(x,y,42,side===1?b:a,side===1,z.boss?157:189);
      add(x,z.y+h-8,37,side===1?a:b,side===1,125);
    }
    if(z.id===1)add(z.x+u+31,z.y-64,52,0,true,207);
  }
}
