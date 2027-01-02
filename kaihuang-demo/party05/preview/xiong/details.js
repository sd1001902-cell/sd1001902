// 细节锚点以底图像素计。纹理只绘制一次，使用独立种子，绝不消耗战斗随机数。
const xiongDetails=(()=>{
 let atlas,tiles;
 const span=64,cols=24,pitch=144,unit=6;
 function prepare(){
  let seed=17501;
  const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  atlas=document.createElement('canvas');atlas.width=pitch*8;atlas.height=pitch*5;
  const a=atlas.getContext('2d');
  function oval(x,y,w,h,angle,fill){
   a.beginPath();a.ellipse(x,y,w,h,angle,0,Math.PI*2);a.fillStyle=fill;a.fill()
  }
  function blade(x,y,dx,h,w,fill){
   a.beginPath();a.moveTo(x-w,y);a.quadraticCurveTo(x+dx*.32-w,y-h*.72,x+dx,y-h);
   a.quadraticCurveTo(x+dx*.4+w,y-h*.65,x+w,y);a.fillStyle=fill;a.fill()
  }
  for(let i=0;i<40;i++){
   const kind=i>>3;
   a.setTransform(unit,0,0,unit,(i%8+.5)*pitch,(kind+.71)*pitch);
   if(kind===2||kind===4){
    for(let j=0;j<7;j++){
     const x=r()*12-6,y=r()*4-2,k=.22+r()*(j?1:1.85);
     oval(x-.5*k,y+.26*k,k*1.3,.58*k,-.18,'#282c2866');
     oval(x,y,k,k*.68,-.12,kind===2?'#696544':'#453730');
     oval(x+.09*k,y-.3*k,.86*k,.41*k,-.21,kind===2?'#baa478':'#a26946');
     oval(x+.03*k,y-.56*k,.54*k,.17*k,-.21,kind===2?'#e4d2a4':'#e79a59')
    }
    continue
   }
   const reed=kind===3;
   oval(-1,.24,4.9,1.18,-.12,'#2732143f');
   for(let j=0;j<13;j++){
    const x=r()*5-2.5,y=r()*1.6-.8,dx=x*1.25+r()*3-.8,h=(reed?4:1.2)+r()*(reed?6:3.25);
    blade(x,y,dx,h,.19+r()*.35,reed?['#6a622e','#b5a54a','#ffcf76'][j%3]:['#36491e','#566725','#8c993d','#c9be60'][j%4])
   }
   if(kind===0)continue;
   for(let j=0;j<(reed?5:3);j++){
    const x=r()*6-3,y=r()*2-1,dx=r()*4-1,h=(reed?7:2.9)+r()*(reed?4:2.7);
    blade(x,y,dx,h,.16,reed?'#967139':'#40531d');
    if(reed){
     oval(x+dx,y-h,.52,2.52,.44,'#b9914c');
     oval(x+dx+.23,y-h-.43,.38,1.97,.44,'#ffe0a1')
    }else{
     const color=i%4===1?'#ffd076':i%4===2?'#d9c3ff':'#fff6d2';
     for(let k=0;k<5;k++){
      const theta=k*Math.PI*.4;
      oval(x+dx+.61*Math.cos(theta),y-h+.47*Math.sin(theta),.5,.31,theta,color)
     }
     oval(x+dx,y-h,.4,.28,0,'#c88029')
    }
   }
  }
  tiles=Array.from({length:cols*16},()=>[]);
  function add(x,y,kind,size){
   if(x<0||x>=1536||y<0||y>=1024||xiongSolid(...xiongXY(x,y)))return;
   // 沉灯渡、龙首潭、火巢、双禽崖保留原画的地面，不在桥面和水上铺草皮。
   if(xiongPaint.some(([,a,b,w,h])=>x>a-3&&x<a+w+3&&y>b-3&&y<b+h+3))return;
   if(xiongWet(x,y))return;
   tiles[Math.floor(y/span)*cols+Math.floor(x/span)].push({x,y,i:kind*8+(r()*8|0),size,phase:r()*6.28})
  }
  for(let i=0;i<7100;i++){
   const x=r()*1536,y=r()*1024;
   const dry=(x<400&&y>224&&y<448),rock=(x>1080&&y>243&&y<437);
   if(xiongWet(x,y))continue;
   const kind=dry?4:rock||r()<.28?2:0;
   add(x,y,kind,.46+r()*.58);
   if(r()<.46)add(x+r()*17-8,y+r()*7-3,kind,.29+r()*.55)
  }
  // 贴着底图已有的花带与芦荡落点，留出角色和脚下预警的对比度。
  for(const [x,y,w,h,n] of [[599,715,25,14,16],[948,906,39,10,16],
    [647,901,47,8,16],[484,815,64,17,24],[827,710,95,21,38],[658,603,66,15,18],
    [906,820,30,13,11],[540,400,53,13,18],[1193,494,55,13,15],[395,691,47,18,18]]){
   for(let j=0;j<n;j++){
    const dx=(r()+r()-1)*w;
    add(x+dx,y+(r()+r()-1)*h-dx*.17,1,.37+r()*.5)
   }
  }
  for(const [x,y,w] of [[381,632,69],[1066,515,70],[1167,811,64],[1247,932,47],[870,351,61],
    [639,322,39],[390,204,65],[345,157,39],[51,536,61],[1340,584,89],[1167,231,52]]){
   for(let j=0;j<35;j++)add(x+(r()*2-1)*w,y+(r()+r()-1)*18,3,.54+r()*.91)
  }
 }
 // 草叶最多只偏一个像素，一秒重画八次就看不出停顿。整层先画进一张比屏幕略大的图，平时跟着镜头整张贴。
 const edge=56;let layer=null;
 const drop=()=>{if(layer)layer.cv.width=layer.cv.height=1;layer=null};
 function plants(c,inView,t,pad){
  c.globalAlpha=.78;
  for(let n=0;n<tiles.length;n++){
   if(!inView((n%cols+.5)*span,((n/cols|0)+.5)*span,270+pad))continue;
   for(const p of tiles[n]){
    if(!inView(p.x,p.y,94+pad))continue;
    const w=p.size*pitch/unit,k=p.i>>3;
    if(k===2||k===4){
     c.drawImage(atlas,p.i%8*pitch,k*pitch,pitch,pitch,p.x-w*.5,p.y-w*.71,w,w);
     continue
    }
    const swing=.054*Math.sin(t*2.2+p.x*.048+p.y*.07+p.phase*.32);
    c.save();c.transform(1,0,swing,1,p.x,p.y);
    c.drawImage(atlas,p.i%8*pitch,k*pitch,pitch,pitch,-w*.5,-w*.71,w,w);c.restore()
   }
  }
 }
 return function xiongDetails(c,g,inView,t){
  if(!atlas)prepare();
  c.save();
  const m=c===CX&&c.getTransform?.(),pad=edge*PXS;
  if(!m||m.b||m.c||typeof document==='undefined'){plants(c,inView,t,0);c.restore();return}
  const w=CV.width+2*Math.ceil(pad),h=CV.height+2*Math.ceil(pad);
  if(!layer||layer.cv.width!==w||layer.cv.height!==h||layer.g.isContextLost?.()){
   drop();khLayerDrops.add(drop);
   const cv=mkCv(w,h),g=cv.getContext('2d');
   layer=g?{cv,g,at:-9}:null
  }
  if(!layer){plants(c,inView,t,0);c.restore();return}
  const L=layer;let dx=Math.round(m.e-L.e),dy=Math.round(m.f-L.f);
  if(L.k!==m.a||!(t>=L.at&&t-L.at<.125)||Math.abs(dx)>=pad-2||Math.abs(dy)>=pad-2){
   L.g.setTransform(1,0,0,1,0,0);L.g.clearRect(0,0,w,h);
   L.g.setTransform(m.a,0,0,m.d,m.e+Math.ceil(pad),m.f+Math.ceil(pad));
   plants(L.g,inView,t,edge);
   Object.assign(L,{k:m.a,e:m.e,f:m.f,at:t});dx=dy=0
  }
  c.setTransform(1,0,0,1,0,0);c.drawImage(L.cv,dx-Math.ceil(pad),dy-Math.ceil(pad));
  c.restore()
 }
})();

// 毕方撞柱仍由原版决定命中、碎裂和复原。按实际柱半径绘制铜箍和羽纹。
const xiongPillar=drawPillar;
drawPillar=function(c,p,t){
 xiongPillar(c,p,t);
 if(p.t>0)return;
 const [x,y]=W2S(p.x,p.y),k=VIEW.z*p.r/26;
 c.save();c.translate(x,y);c.scale(k,k);
 const g=c.createLinearGradient(-22,0,22,0);
 for(const [x,color] of [[0,'#513024'],[.3,'#bd8152'],[.44,'#f2c177'],[.67,'#a96738'],[1,'#3f211e']])g.addColorStop(x,color);
 for(const [y,w,h] of [[-91,25,8],[-77,21,3],[-18,21,3],[-10,24,10]]){
   c.beginPath();c.moveTo(-w,y);c.quadraticCurveTo(0,y+13,w,y);c.lineTo(w,y+h);
   c.quadraticCurveTo(0,y+h+15,-w,y+h);c.closePath();c.fillStyle=g;c.fill();
   c.lineWidth=1.4;c.strokeStyle='#361d14';c.stroke()
 }
 c.beginPath();c.moveTo(-13,-60);c.lineTo(0,-51);c.lineTo(13,-60);c.lineTo(10,-44);
 c.lineTo(5,-40);c.lineTo(0,-25);c.lineTo(-5,-40);c.lineTo(-10,-44);c.closePath();
 c.fillStyle='#782e23';c.fill();c.lineWidth=2;c.strokeStyle=g;c.stroke();
 c.fillStyle='#ffc66e';c.beginPath();c.moveTo(0,-48);c.lineTo(4,-44);c.lineTo(0,-36);c.lineTo(-4,-44);c.fill();
 c.restore()
};
