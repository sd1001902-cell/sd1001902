// 湖底的真实位置以古城石盘为原点。场景、路网、人物和地图都用同一套坐标。
// 六区相连，①到④的侧渠只有从泉窟一侧抵达后才接通。
const QDeep=(()=>{
 const names=['芦根暗渠','沉船坞','水下旧街','倒悬钟楼','龙眠泉窟','北泽水闸'];
 const X=QPts.sub.x,Y=QPts.sub.y,D=1520,H=1440;
 const rooms=names.map((n,i)=>({i,n,x:X-D*(i<3?2-i:i-3),y:Y+(i<3?0:H)}));
 const lim={x0:X-2*D-876,y0:Y-684,x1:X+876,y1:Y+H+775};
 const open=()=>typeof QL==='undefined'||!QL.state?.depths||!!QL.state.depths[4];
 function at(x,y){
  const col=x<X-1.5*D?0:x<X-D*.5?1:2;
  return y<Y+H/2?col:5-col
 }
 // Wide central lanes for fights, narrower breaks between the ribs, banks and
 // foundations. Old Street can be circled on both sides of the flooded shops.
 function pass(x,y,r=0,shortcut=open()){
  const i=at(x,y),p=rooms[i],u=x-p.x,v=y-p.y,a=Math.abs(u),b=Math.abs(v);
  if(a<=742-r&&b<=118-r)return true;
  if(b<=118-r&&((u<0&&p.x>X-2*D)||(u>0&&p.x<X)))return true;
  if(i===2){
   if(v>0&&a<=112-r)return true;
   if(a>704-r||v< -485+r||v>538-r)return false;
   if(a<286-r&&b<278-r)return true;
   if(v<0&&a>290-r&&a<571+r&&b>127-r&&b<308+r)return false;
   if(v>0&&a>286-r&&a<572+r&&b>132-r&&b<322+r)return false;
   return true
  }
  if(i===3&&v<0&&a>=276+r&&a<=482-r)return true;
  if(i===3&&v< -460-r&&v>=-748+r&&a<423-r)return true;
  if(shortcut&&((i===1&&v>0)||(i===4&&v<0))&&a<104-r)return true;
  if(i===1&&v>0&&a<102-r&&v<600-r)return true;
  if(a>680-r)return false;
  const w=a+r;
  if(i===0)return v> -407+r+Math.max(0,w-325)*.65&&v<532-r-Math.max(0,w-240)*.76;
  if(i===1)return v> -321+r+Math.max(0,w-508)*.58&&v<552-r-Math.max(0,w-265)*.81;
  if(i===3)return v> -338+r&&v<544-r-Math.max(0,w-312)*.77;
  if(i===4)return v> -360+r+Math.max(0,w-336)*.46&&v<514-r-Math.max(0,w-239)*.69;
  return v> -410+r+Math.max(0,w-525)*.92&&v<531-r-Math.max(0,w-295)*.75
 }
 function free(x,y){return Number.isFinite(x)&&Number.isFinite(y)&&pass(x,y)}
 function point(i,dx=0,dy=0){
  const p=rooms[i]||rooms[2],x=p.x+dx,y=p.y+dy;
  return pass(x,y,13)?{x,y}:snap(x,y,13)
 }
 function snap(x,y,r=0){
  if(!Number.isFinite(x+y))return {x:X,y:Y};
  const o=rooms[at(x,y)];
  x=Math.max(o.x-D*.5,Math.min(o.x+D*.5,x));
  y=Math.max(o.y-H*.5,Math.min(o.y+H*.5,y));
  if(pass(x,y,r))return {x,y};
  for(let d=4;d<=630;d+=5){
   const n=Math.max(12,Math.ceil(d*.34));
   for(let a=0;a<n;a++){
    const t=2*Math.PI*a/n,u=x+Math.cos(t)*d,v=y+Math.sin(t)*d;
    if(pass(u,v,r)&&at(u,v)===o.i)return {x:u,y:v}
   }
  }
  return {x:o.x,y:o.y}
 }
 function move(x,y,dx,dy){
  if(!free(x,y))({x,y}=snap(x,y));
  if(!Number.isFinite(dx+dy))return {x,y};
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/4));
  dx/=n;dy/=n;
  for(let i=0;i<n;i++){
   if(pass(x+dx,y+dy)){x+=dx;y+=dy;continue}
   if(dx&&pass(x+dx,y)){x+=dx;continue}
   if(dy&&pass(x,y+dy)){y+=dy;continue}
   const m=Math.hypot(dx,dy);
   let stuck=true;
   for(let j=1;j<=3&&stuck;j++)for(const sign of [-1,1]){
    const a=Math.atan2(dy,dx)+j*sign*.35,v=m*Math.cos(j*.35),tx=x+v*Math.cos(a),ty=y+v*Math.sin(a);
    if(pass(tx,ty)){x=tx;y=ty;stuck=false;break}
   }
   if(stuck)break
  }
  return {x,y}
 }
 function visible(x,y,u,v,pad,shortcut){
  const dx=u-x,dy=v-y,n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/4));
  for(let j=0;j<=n;j++)if(!pass(x+dx*j/n,y+dy*j/n,pad?Math.min(j,n-j,pad):0,shortcut))return false;
  return true
 }
 const clear=(x,y,u,v)=>Number.isFinite(x+y+u+v)&&visible(x,y,u,v,0,open());
 // Reusable flood queue on a 32-unit grid. The final polyline is pulled tight
 // with a safety margin for the auto-walker's 6-unit handoff distance.
 const step=32,cols=145,rows=94,count=cols*rows,offsets=[1,-1,cols,-cols,cols+1,cols-1,1-cols,-cols-1];
 const tx=k=>X-2*D-768+k%cols*step,ty=k=>Y-768+Math.floor(k/cols)*step;
 const queue=new Int32Array(count),prev=new Int32Array(count),walk=new Uint8Array(count);
 let cached=null;
 function path(x,y,u,v){
  if(!free(x,y))return [];
  if(!free(u,v))({x:u,y:v}=snap(u,v));
  const shortcut=open();
  if(x===u&&y===v)return [];
  if(visible(x,y,u,v,9,shortcut))return [{x:u,y:v}];
  if(cached!==shortcut){
   for(let i=0;i<count;i++)walk[i]=+pass(tx(i),ty(i),11,shortcut);
   cached=shortcut
  }
  prev.fill(-2);
  let head=0,tail=0,last=-1;
  const sx=Math.round((x-tx(0))/step),sy=Math.round((y-ty(0))/step);
  for(let r=1;r<=4&&!tail;r++)for(let b=sy-r;b<=sy+r;b++)for(let a=sx-r;a<=sx+r;a++){
   const i=b*cols+a;
   if(a>=0&&a<cols&&walk[i]&&visible(x,y,tx(i),ty(i),7,shortcut)){queue[tail++]=i;prev[i]=-1}
  }
  while(head<tail){
   const k=queue[head++],ax=tx(k),ay=ty(k);
   if(Math.abs(ax-u)<105&&Math.abs(ay-v)<105&&visible(ax,ay,u,v,7,shortcut)){last=k;break}
   for(const d of offsets){
    const i=k+d;
    if(!walk[i]||prev[i]!==-2||Math.abs(i%cols-k%cols)>1)continue;
    if(!pass((tx(i)+ax)*.5,(ty(i)+ay)*.5,9,shortcut))continue;
    prev[i]=k;queue[tail++]=i
   }
  }
  if(last<0)return clear(x,y,u,v)?[{x:u,y:v}]:[];
  const raw=[{x:u,y:v}],out=[];
  for(let j=last;j!==-1;j=prev[j])raw.push({x:tx(j),y:ty(j)});
  for(let i=raw.length-1;i>=0;i--){
   while(i&&visible(x,y,raw[i-1].x,raw[i-1].y,8,shortcut))i--;
   const p=raw[i];if(p.x!==x||p.y!==y)out.push(p);x=p.x;y=p.y
  }
  return out
 }
 // Painted chambers overlap only in the short transit channels. Prepare the
 // two directional masks once at load, never on the animation thread per tick.
 const textures=[],small=[],masks=[],banks=[];
 let loading;
 // 贴近外沿时，镜头能比画幅多看到一段水域。沿旧街的光束和水闸的石床
 // 向外接到深水，前景藻叶穿过交界。只在载入贴图时画一次，避开可游的中线。
 function bank(i,img){
  const a=document.createElement('canvas'),c=a.getContext('2d');
  a.width=384;a.height=576;
  const west=i===0||i===5,green=i===0;
  if(!west){c.translate(a.width,0);c.scale(-1,1)}
  const water=c.createLinearGradient(0,0,a.width,0);
  water.addColorStop(0,'#08293500');water.addColorStop(.55,green?'#135349':'#0c4151');
  water.addColorStop(1,green?'#206359':'#155466');c.fillStyle=water;c.fillRect(0,0,384,576);
  // 从同一幅水底的暗部取样，避开灯、索和建筑。只露出岩床的碎面。
  const w=img.naturalWidth||img.width,h=img.naturalHeight||img.height;
  if(w&&h){
   c.save();c.globalAlpha=.39;
   c.drawImage(img,w*(west?.03:.75),h*.62,w*.22,h*.37,88,0,296,288);
   c.translate(0,576);c.scale(1,-1);
   c.drawImage(img,w*(west?.03:.75),h*.62,w*.22,h*.37,88,0,296,288);
   c.restore()
  }
  for(let j=0;j<3;j++){
   c.fillStyle=['#082b38a3','#082632cc','#061e29'][j];
   c.beginPath();c.moveTo(0,0);
   for(let y=0;y<=584;y+=8){
    const x=246-j*49+27*Math.sin(.018*y+i*2+j)+12*Math.cos(y*.082+j)+5*Math.sin(.37*y);
    c.lineTo(x,y)
   }
   c.lineTo(0,584);c.fill()
  }
  for(let n=0;n<9;n++){
   const u=191+43*Math.sin(n*23+i),v=57+n*64+16*Math.cos(n*2+i);
   for(let j=-3;j<=3;j++){
    const x=u+j*13+17,y=v-46-24*Math.sin(j*9+n*3)-n%3*11;
    c.fillStyle=j%2?'#10444a':'#072b35';
    c.beginPath();c.moveTo(u-4,v);
    c.bezierCurveTo(u+j*12,v-22,x-31,y+21,x,y);
    c.bezierCurveTo(x-14,y+20,u+j*14+11,v-24,u+3,v);c.fill();
    c.strokeStyle=green?'#90b85491':'#3a948a80';c.lineWidth=1;
    c.beginPath();c.moveTo(u,v);c.bezierCurveTo(u+j*13,v-21,x-22,y+22,x,y);c.stroke()
   }
  }
  c.globalCompositeOperation='destination-in';
  for(const horizontal of [false,true]){
   const g=c.createLinearGradient(0,0,horizontal?384:0,horizontal?0:576);
   g.addColorStop(0,'#0000');g.addColorStop(horizontal?.31:.13,'#000');
   g.addColorStop(horizontal?.59:.87,'#000');g.addColorStop(1,'#0000');
   c.fillStyle=g;c.fillRect(0,0,384,576)
  }
  return a
 }
 function surfaceLight(i){
  const a=document.createElement('canvas');a.width=880;a.height=200;
  const c=a.getContext('2d');
  for(let j=0;j<13;j++){
   const x=i===2&&j<6?69+j*30:99+(j*149+i*77)%655;
   c.save();c.translate(x,0);c.transform(1,0,.45,1,0,0);
   const g=c.createLinearGradient(-30,0,30,0);
   const col=i===0?'#76d6ac':'#43b6d4';
   g.addColorStop(0,col+'00');g.addColorStop(.5,col+(j%4?'39':'7a'));g.addColorStop(1,col+'00');
   c.fillStyle=g;c.fillRect(-30,0,60,200);c.restore()
  }
  c.globalCompositeOperation='destination-in';
  const g=c.createLinearGradient(0,0,0,200);
  g.addColorStop(0,'#0000');g.addColorStop(.52,'#000');g.addColorStop(1,'#0000');
  c.fillStyle=g;c.fillRect(0,0,880,200);return a
 }
 function bake(i,img){
  const tex=document.createElement('canvas'),w=tex.width=1704,h=tex.height=940;
  const c=tex.getContext('2d');
  c.drawImage(img,0,0,w,h);
  c.save();c.globalCompositeOperation='destination-in';
  const left=i===0||i===5,right=i===2||i===3,top=i<3;
  function feather(horizontal,lead,tail){
   const grad=c.createLinearGradient(0,0,horizontal?w:0,horizontal?0:h);
   grad.addColorStop(0,'#0000');grad.addColorStop(lead*.5,'#0008');
   grad.addColorStop(lead,'#000');grad.addColorStop(1-tail,'#000');
   grad.addColorStop(1,'#0000');c.fillStyle=grad;c.fillRect(0,0,w,h)
  }
  // 下一张须在上一张淡出前完全着色。横向叠 236/1756，纵向叠 150/1590。
  feather(true,left?.093:.112,right?.093:.018);
  feather(false,top?.106:.073,.019);c.restore();
  banks[i]={side:left||right?bank(i,img):null,light:top?surfaceLight(i):null};
  const t=document.createElement('canvas');t.width=160;t.height=95;
  t.getContext('2d').drawImage(tex,0,0,160,95);small[i]=t;
  textures[i]=tex;chart=null
 }
 async function load(op){
  if(typeof Image==='undefined'||typeof document==='undefined')return false;
  if(!loading)loading=Promise.all(rooms.map(({i})=>textures[i]||new Promise(ok=>{
   const img=new Image();img.decoding='async';
   ChapterArt.request(img,i===2?'art/sub.webp':'art/deep/'+i+'.webp',op,valid=>{
     try{if(valid)bake(i,img);ok(valid)}catch{ok(false)}
   })
  }))).then(a=>{if(a.every(Boolean))return true;loading=null;return false});
  return loading
 }
 // A narrow string of bronze lamps picks out both branching paths through the
 // bell tower. The light radius changes with the rescue and return signals.
 function lamp(c,x,y,z,t,on){
  const k=z/.85;
  if(x<-48||x>LW+48||y<-34||y>LH+78)return;
  c.save();c.translate(x,y);c.scale(k,k);
  const r=26+Math.sin(t*2.2)*3;
  c.fillStyle='rgba(2,14,29,.45)';c.beginPath();c.ellipse(0,1,9,3,0,0,Math.PI*2);c.fill();
  c.fillStyle='#082c35';c.fillRect(-6,-4,12,4);c.fillRect(-2,-18,4,16);
  c.fillStyle='#7fb9b0';c.fillRect(-5,-5,10,1);c.fillRect(-1,-14,1,9);
  if(on){
   const glow=c.createRadialGradient(0,-17,0,0,-17,r);
   glow.addColorStop(0,'#fff2aada');glow.addColorStop(.36,'#ffa44166');glow.addColorStop(1,'#ffc24a00');
   c.fillStyle=glow;c.fillRect(-r,-17-r,r*2,r*2)
  }
  c.fillStyle=on?'#cd6e20':'#17413d';c.fillRect(-6,-22,12,10);
  c.fillStyle=on?'#fff0b0':'#518d8b';c.fillRect(-4,-22,8,10);
  c.fillStyle=on?'#fffed7':'#204d56';c.fillRect(-2,-21,4,8);
  c.fillStyle='#0c3035';c.fillRect(-7,-13,14,2);
  c.beginPath();c.moveTo(-10,-21);c.lineTo(0,-28);c.lineTo(10,-21);c.closePath();c.fill();
  c.strokeStyle='#b6ae72';c.lineWidth=1;c.stroke();c.restore()
 }
 const lamps=[
  [0,658,-110],[0,658,110],[1,643,-110],[1,643,110],
  [2,-306,-129],[2,307,-129],[2,305,144],[2,-305,144],
  [2,-115,554],[2,115,554],[3,-254,-477],[3,254,-477],
  [3,-638,-110],[3,-638,110],[4,-640,-110],[4,-640,110],
  [1,-109,558],[1,109,558],[4,-108,-450],[4,108,-450]
 ];
 function draw(c,g){
  if(!loading)load();
  const z=VIEW.z,zy=z*KY,t=g.t||0;
  c.save();c.imageSmoothingEnabled=true;
  c.fillStyle='#082935';c.fillRect(0,0,LW,LH);
  const [l,h]=W2S(X-2*D-878,Y-692);
  const w=1756*z,a=1590*zy;
  if(h+174*zy>0&&h-380*zy<LH)for(let i=0;i<3;i++){
    const x=l+i*D*z,b=banks[i]?.light;
    if(b&&x<LW&&x+w>0)c.drawImage(b,x,h-380*zy,w,554*zy)
  }
  for(let row=0;row<2;row++)for(let col=0;col<3;col++){
    const x=l+col*D*z,y=h+row*H*zy,k=row?5-col:col;
    if(x>LW||x+w<0||y>LH||y+a<0||!textures[k])continue;
    c.drawImage(textures[k],x,y,w,a)
  }
  for(const k of [0,2,5,3]){
    const b=banks[k]?.side,left=k===0||k===5;
    const x=left?l-378*z:l+2*D*z+w-173*z,y=h+(k<3?0:H*zy);
    if(b&&x<LW&&x+551*z>0&&y<LH&&y+a>0)c.drawImage(b,x,y,551*z,a)
  }
  const side=open();
  // Debris at the blocked side canal is visibly gone after the first crossing.
  if(!side){
   const [x,y]=W2S(rooms[1].x,Y+616);
   if(x> -180&&x<LW+180&&y> -44&&y<LH+70){
    c.save();c.translate(x,y);c.scale(z,zy);
    c.lineWidth=5;c.strokeStyle='#112f33';c.fillStyle='#523e27';
    for(let j=0;j<3;j++){
     c.save();c.rotate(j===1?.145:-.155);
     c.fillRect(-119,j*22-27,238,19);c.strokeRect(-119,j*22-27,238,19);
     c.fillStyle='#ac8d54';c.fillRect(-116,j*22-25,232,3);c.restore()
    }
    for(let j=-96;j<=96;j+=48){
     c.strokeStyle='#a2966c';c.lineWidth=3;
     c.beginPath();c.moveTo(j-12,-49);c.lineTo(j+2,47);c.lineTo(j+12,-48);c.stroke()
    }
    c.restore()
   }
  }
  const phase=t%5,signal=phase<1||(phase>1.36&&phase<1.74)||(phase>2.1&&phase<2.46);
  for(let j=0;j<lamps.length;j++){
   const [i,dx,dy]=lamps[j],p=rooms[i],[x,y]=W2S(p.x+dx,p.y+dy);
   lamp(c,x,y,z,t+j,j>=16?side:j===5?signal:true)
  }
  // Veins of light foreshadow the current. Never cover combat indicators.
  c.strokeStyle='#bff9ed';c.lineWidth=.8;
  for(const i of [0,1,4]){
    const o=rooms[i],dir=i===4?-1:1;
    if(Math.abs(CAM.x-o.x)>LW/(2*z)+755||Math.abs(CAM.y-o.y)>LH/(2*zy)+510)continue;
    for(let j=0;j<16;j++){
     const f=(t*(.12+.016*(j%4))+j*.614)%1;
     const x=o.x+dir*(f-.5)*1220,y=o.y+(j*163%510)-205+Math.sin(8*f+j)*11;
     if(!pass(x,y))continue;
     const [u,v]=W2S(x,y);
     c.globalAlpha=Math.sin(Math.PI*f)*.24;
     c.beginPath();c.moveTo(u,v);c.quadraticCurveTo(u+dir*z*28,v+Math.sin(f*9+j)*7,u+dir*z*55,v+Math.cos(f*6)*6);c.stroke()
    }
  }
  c.restore()
 }
 function mini(c,cx,cy,kx,ky,p){
  c.save();
  c.translate(cx-p.x*kx,cy-p.y*ky);c.scale(kx,ky);
  for(const i of [0,1,2,5,4,3]){
   const a=rooms[i];if(small[i])c.drawImage(small[i],a.x-878,a.y-692,1756,1590)
  }
  const side=open();
  if(!masks[+side]){
   const map=document.createElement('canvas');
   map.width=290;map.height=188;
   const m=map.getContext('2d');
   m.fillStyle='#041621bc';
   for(let y=0;y<map.height;y++)for(let x=0;x<map.width;x++){
    if(!pass(tx(0)+x*16,ty(0)+y*16,0,side))m.fillRect(x,y,1,1)
   }
   masks[+side]=map
  }
  c.drawImage(masks[+side],tx(0),ty(0),4640,3008);
  c.restore()
 }
 // Use the same images, channel widths and lock state as actual movement.
 // Only one chart is cached. Opening the shortcut invalidates its coastal mask.
 let chart,chartSide;
 function atlas(){
   const side=open();
   if(chart&&side===chartSide)return chart;
   const w=lim.x1-lim.x0,h=lim.y1-lim.y0;
   const map=document.createElement('canvas');
   map.width=Math.ceil(w/3);map.height=Math.ceil(h/3);
   const c=map.getContext('2d');
   c.fillStyle='#05212e';c.fillRect(0,0,map.width,map.height);
   c.save();c.scale(map.width/w,map.height/h);c.translate(-lim.x0,-lim.y0);
   for(const i of [0,1,2,5,4,3]){
     const p=rooms[i];
     if(textures[i])c.drawImage(textures[i],p.x-878,p.y-692,1756,1590)
   }
   c.restore();
   const mask=document.createElement('canvas');
   const mw=mask.width=Math.ceil(w/6),mh=mask.height=Math.ceil(h/6);
   const m=mask.getContext('2d'),im=m.createImageData(mask.width,mask.height);
   const water=new Uint8Array(mw*mh);
   for(let b=0;b<mh;b++)for(let a=0;a<mw;a++){
     water[b*mw+a]=pass(lim.x0+(a+.5)*w/mw,lim.y0+(b+.5)*h/mh,0,side)
   }
   for(let i=0;i<water.length;i++){
     if(water[i])continue;
     const k=i*4,edge=water[i-1]||water[i+1]||water[i-mw]||water[i+mw];
     im.data[k]=edge?148:2;im.data[k+1]=edge?224:21;im.data[k+2]=edge?203:33;im.data[k+3]=edge?180:204
   }
   m.putImageData(im,0,0);c.drawImage(mask,0,0,map.width,map.height);
   chart=map;chartSide=side;
   return map
 }
 return {at,point,names,lim,load,draw,mini,free,snap,move,clear,path,atlas}
})();
