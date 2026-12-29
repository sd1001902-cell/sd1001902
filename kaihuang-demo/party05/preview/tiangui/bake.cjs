'use strict';
// 地表每单位 6 像素，整张 9216 × 12288。坡脚、崖壁、桥面与导航共用 habitat.js。
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const dir=path.join(__dirname,'dist','full-land'),src=path.join(__dirname,'art');
const {field,rocks,water}=vm.compileFunction(fs.readFileSync(path.join(__dirname,'habitat.js'),'utf8')+
  '\nreturn {field:tgField,rocks:tgRocks,water:tgWater}')();
const W=1536,H=1024,AH=2048,M=6,T=1024,F=W*M,G=AH*M;
const sheet=createCanvas(F,G),c=sheet.getContext('2d');
const clamp=n=>Math.min(1,Math.max(0,n)),smooth=t=>t*t*(3-2*t),sat=n=>smooth(clamp(n));
let seed=122939;
function random(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const load=n=>loadImage(path.join(src,n+'.webp'));
async function texture(n){
  const img=await load(n),a=createCanvas(W,H),b=a.getContext('2d');
  b.drawImage(img,0,0,W,H);return b.getImageData(0,0,W,H).data
}
const mirror=(i,w)=>{const a=Math.abs(i|0)%(2*w);return a>=w?2*w-a-1:a};
const at=(x,y)=>4*(mirror(x,W)+mirror(y,H)*W);
function sample(d,k,x,y){const n=W+1;return (d[k]*(1-x)+d[k+1]*x)*(1-y)+(d[k+n]*(1-x)+d[k+n+1]*x)*y}
async function terrain(){
  const [snow,abyss,sea]=await Promise.all([texture('snow'),texture('gorge'),texture('water')]);
  // 山谷先铺完整远景。栈道和雪道之间另取内峡，谷口向两侧淡出。
  const gorge=await load('gorge');
  c.imageSmoothingQuality='high';
  c.drawImage(gorge,-248*M/.69,-110*M/.39,W*M/.69,H*M/.39);
  const mid=createCanvas(552*M,780*M),m=mid.getContext('2d');
  m.imageSmoothingQuality='high';m.drawImage(gorge,0,0,mid.width,mid.height);
  m.globalCompositeOperation='destination-in';
  m.fillStyle=gradientFor(m,0,0,mid.width,0,['#0000','#000','#000','#000','#000','#000','#0000']);
  m.fillRect(0,0,mid.width,mid.height);
  m.fillStyle=gradientFor(m,0,0,0,mid.height,['#0000','#000','#000','#000','#000','#000','#0000']);
  m.fillRect(0,0,mid.width,mid.height);
  c.drawImage(mid,492*M,728*M);
  const N=W+1,d=new Float32Array(N*(AH+1)),shore=new Float32Array(d.length),fall=new Float32Array(d.length),depth=new Float32Array(d.length);
  // 桥下的岩壁从两端往下生长，桥身投在谷中的部分留空。
  for(let x=0;x<=W;x++){
    let prev=-500;
    const crags=91+26*Math.sin(x*.079)+21*Math.sin(x*.161+2)+13*Math.cos(x*.47)+random()*8;
    for(let y=0;y<=AH;y++){
      const k=y*N+x;
      let s=field(x,y);
      if(x>=571&&x<=965&&Math.abs(y-1212)<=40)s=Math.min(x-585,951-x)+(y-1212)**2*.0012;
      d[k]=s;shore[k]=y>1230?water(x,y):500;
      if(s<=0)prev=y;
      const h=y-prev;
      depth[k]=h;
      fall[k]=sat(1.35-h/crags)*(1-sat((s-h*.6-8)/16))
    }
  }
  const wave=Float32Array.from({length:F+G+1},(_,i)=>Math.sin(i*.0041)*11+Math.sin(i*.0099)*4+
      Math.cos(i*.034)*2.8+Math.sin(i*.087)*1.2+Math.cos(i*.15)*.5);
  for(let row=0;row<G/T;row++){
    const im=c.getImageData(0,row*T,F,T),rgb=im.data;
    let j=0;
    for(let v=row*T;v<(row+1)*T;v++){
      const y=v/M,iy=y|0,ry=y-iy,vy=wave[v],band=sat((y-752)/380);
      for(let u=0;u<F;u++){
        const x=u/M,ix=x|0,k=iy*N+ix,rx=x-ix;
        const grit=(random()-.5),ripple=(wave[u]*.22+vy*.23+wave[u+v]*.21);
        const dist=sample(d,k,rx,ry),s=dist+grit*.42;
        const b=at(u*.87+vy+18+ripple+v*.29,v*.87+wave[u]+ripple-u*.14);
        const g=at(u*.39+vy,v*.39+wave[u]);
        let R=rgb[j]*.79+2,B=rgb[j+2]*.88+10,L=rgb[j+1]*.84+4;
        if(s<0){
          // 同一坡面有裸岩、薄冰、积雪和磨出的灰白小路。山脊较亮，南麓偏冷。
          const turf=1-band*.13+ripple*.016;
          const m=turf*(.81+.05*Math.min(1,-s*.09));
          const mix=.23+band*.15,t=1-mix;
          R=m*(snow[b]*t+snow[g]*mix); L=m*(snow[b+1]*t+snow[g+1]*mix); B=m*(snow[b+2]*t+snow[g+2]*mix);
          const rime=sat(1+(s+ripple*.23)*.16);
          R+=rime*53;L+=rime*53;B+=rime*48;
          if(s>-.6){R*=.69;L*=.73;B*=.75}
        }else if(fall[k]>0||fall[k+N]>0||fall[k+1]>0){
          const h=sample(depth,k,rx,ry),alpha=sample(fall,k,rx,ry);
          const face=at(u*1.41+vy*.45+h*.86,v*.32+wave[u]*.28);
          const ice=at(u*.83+vy*.64,v*.68+31);
          const strut=.32+wave[(u+Math.floor(v/19))%F]*.008;
          const sh=(abyss[face+1]*.62+snow[ice]*.38)*strut*(.63+sat(h/10)*.42);
          R+=(sh*.78-R)*alpha;L+=(sh*1.14+6-L)*alpha;B+=(sh*1.36+10-B)*alpha
        }
        if(y>1232&&s<0){
          // 黑砾滩与回流的白沫共用同一条岸线。水下保留零星礁石，深处的倒影转为靛青。
          const z=sample(shore,k,rx,ry),beach=sat((y-1330+ripple*3)/310)*(.49+.18*sat(1-z*.02));
          const wet=sat(1-z*.07),tone=1-.48*beach-.21*wet;
          R*=tone;L*=tone+.012;B*=tone+.04;
          if(z<.5){
            const w=at((u+v*.068)*.95+vy*1.9+ripple,(v-u*.095)*.91+wave[u]+ripple);
            const deep=sat((-z-1)*.028),foam=sat(1-Math.abs(z+.9+ripple*.21)*.38),inner=sat(1-Math.abs(z+8+2*ripple)*.29);
            const opacity=(.56+.44*deep)*sat(.55-z*.32);
            const light=(1-deep)*.25,white=(.66*foam+.22*inner)*(.76+grit*.48),t=1-white;
            R=(R*(1-opacity)+(sea[w]*.81+light*91)*opacity)*t+white*208;
            L=(L*(1-opacity)+(sea[w+1]*.99+light*212)*opacity)*t+white*244;
            B=(B*(1-opacity)+(sea[w+2]*.98+light*141)*opacity)*t+white*253
          }
        }
        // 远海越过浮冰向南延伸，内湾外侧仍是山壁。最南一行和镜头外的海面共用纹理坐标。
        if(s>=0&&y>1790){
          const rim=sample(shore,k,rx,ry),alpha=sat((y-1790)/62)*sat((4-rim+ripple)/16);
          const w=at((u+v*.068)*.95+vy*1.9+ripple,(v-u*.095)*.91+wave[u]+ripple);
          const f=at(248+x*.69,110+(y-1536)*.69),fade=sat((y-2019)/29);
          const spray=sat(1-s*.25)*.66;
          R+=(((1-fade)*(sea[w]*.81+spray*204)+fade*sea[f])-R)*alpha;
          L+=(((1-fade)*(sea[w+1]*.99+spray*206)+fade*sea[f+1])-L)*alpha;
          B+=(((1-fade)*(sea[w+2]*.98+spray*201)+fade*sea[f+2])-B)*alpha
        }
        const noise=grit*(s<0?8:3);
        rgb[j++]=R+noise;rgb[j++]=L+noise;rgb[j++]=B+noise;rgb[j++]=255
      }
    }
    c.putImageData(im,0,row*T)
  }
}
async function arena(name,cx,cy,w,h){
  const img=await load(name),a=createCanvas(W,H),b=a.getContext('2d');
  b.drawImage(img,0,0,W,H);
  const buf=b.getImageData(0,0,W,H),d=buf.data;
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){
    const x=i/W-.5,y=j/H-.5;
    const fx=cx+x*w,fy=cy+y*h;
    // 场地外缘沿框内石缝同山坡融合，平台环与冰窟中央始终清楚。
    const ring=Math.hypot(x*2,y*2),n=Math.sin(i*.027+j*.014)*.012+Math.sin(j*.061-i*.037)*.009;
    const u=Math.min(name==='shore'?water(fx,fy)/16:1,(.5-Math.abs(x))*14,(.5-Math.abs(y))*15,((name==='heaven'||name==='shore'?1.38:1.21)-ring+n)*5,
      (5-field(fx,fy))*.083);
    d[(j*W+i)*4+3]=255*sat(u)
  }
  b.putImageData(buf,0,0);c.drawImage(a,cx-w/2,cy-h/2,w,h)
}
function dot(x,y,w,h,color){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill()
}
function line(points,color,width){
  c.beginPath();for(const [x,y] of points)c.lineTo(x,y);
  c.strokeStyle=color;c.lineWidth=width;c.stroke()
}
function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
const gradient=(...args)=>gradientFor(c,...args);
function gradientFor(ctx,x,y,X,Y,cols){
  const grad=ctx.createLinearGradient(x,y,X,Y);cols.forEach((col,i)=>grad.addColorStop(i/(cols.length-1),col));return grad
}
function shadow(x,y,w,h){
  c.save();c.translate(x,y);c.scale(w,h);
  const g=c.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,'#0b1e2dd1');g.addColorStop(1,'#0b1c3000');dot(0,0,1,1,g);c.restore()
}
function threshold(){
  // 雪道尽头的斜阶向两门柱之间收拢。石纹叠在雪上，路两边仍可绕行。
  c.save();c.translate(752,485);c.rotate(-.34);
  for(let i=-9;i<27;i++){
    const y=i*5.35,r=1-sat((i-8)/19);
    c.globalAlpha=.73*r*sat((i+10)/7);
    for(let j=-4;j<=4;j++){
      const x=12.9*j+(i%2?0:-6.4),w=12.6,h=4.96;
      const a=752+x*.94+y*.33,b=485-x*.33+y*.94;
      if(field(a,b)>-10||Math.abs(x)>48+r*17||random()<.1*(1-r))continue;
      rect(x-6.3,y,w,h+.42,'#1f313f');
      const slab=gradient(x,y,x,y+h,['#bec8c8','#64737b','#546677','#48575e']);
      rect(x-6.2,y,w,h-.28,slab);
      if(j===-4||j===4)rect(x-6.1,y+.23,w-.36,1.02,'#d6b071');
      for(let j=0;j<95;j++)rect(x-6+random()*12,y+.12+random()*4.4,.15+random()*.48,.08+random()*.33,random()<.5?'#efffff56':'#1b344457');
      if(random()<.27)line([[x-1,y],[x,y+1],[x-.3,y+1.9],[x+2,y+3.1]],'#344550',.24)
    }
  }
  c.restore()
}
function stonework(){
  c.save();c.translate(0,512);
  // 冰脊关的石阶和风鸣台的风化古道分别退入山腹。没有以平面纹理阻挡通行。
  for(const side of [-1,1]){
    for(let i=0;i<32;i++){
      const t=i/32,ang=1.45*t;
      const x=768+side*(190+140*Math.sin(ang)),y=700-144*(1-Math.cos(ang));
      c.save();c.translate(x,y);c.rotate(-side*ang);c.globalAlpha=.63*(1-sat((t-.54)*2.1));
      for(let j=-3;j<=3;j++){
        if(random()<.18+.42*t)continue;
        const w=5.6+random(),a=-w/2,b=j*9.3-4.4+(i%2)*3;
        const h=8+random()*1.6;
        rect(a-.3,b+.35,w+.6,h,'#445361bb');
        rect(a,b,w,h-.55,side<0?'#879dae':'#708d90');
        rect(a+.25,b,w-.4,.48,'#c4d3d9');
        for(let r=0;r<40;r++)rect(a+random()*w,b+random()*h,.25+random()*.59,.15+random()*.49,random()<.5?'#bbc9d934':'#18344938');
        if(random()<.35)line([[a,b+2],[a+1,b+3],[a+2.1,b+2.9],[a+2.6,b+4]],'#4c636b',.19)
      }
      c.restore()
    }
  }
  c.restore();
  for(let i=0;i<35500;i++){
    const x=random()*W,y=random()*AH,d=field(x,y);
    if(d>0||x>563&&x<973&&Math.abs(y-1212)<41||y>1230&&water(x,y)<0)continue;
    const edge=Math.abs(d)<10;
    if(!edge&&random()<.75)continue;
    const a=random()*(edge?2.35:.88)+.1;
    dot(x+.3,y+.24,a*1.1,a*.75,'#1a2e3e65');
    dot(x,y,a,a*.67,'#546e80');
    dot(x-a*.18,y-a*.25,a*.75,a*.35,edge?'#d1e1ec':'#9caebb')
  }
}
function bridge(prop,deck){
  const x0=574,len=388,y0=667;
  c.save();c.lineJoin='round';c.lineCap='round';
  rect(x0,669,len,70,'#1c2936');
  rect(x0,735,len,4,gradient(0,735,0,739,['#182635','#58483f','#211b1a']));
  // 悬链的下弧与主索相互独立，桥面按真实宽度绘出。铜箍、旧钉、薄雪随木板走向变化。
  function cable(y,sag,width){
    const points=[];
    for(let j=0;j<=60;j++){const t=j/60;points.push([x0+len*t,y+4*sag*t*(1-t)])}
    line(points,'#122231',width+1.1);line(points,'#6f6c62',width);
    line(points.map(([a,b])=>[a,b-width*.33]),'#a7afaf',.45)
  }
  cable(733,32,2.1);cable(733,25,1.25);
  for(let i=0;i<=16;i++){
    const x=x0+i*len/16,w=32*4*(i/16)*(1-i/16);
    line([[x,734],[x,733+w]],'#233343',1.37);line([[x-.4,734],[x-.4,733+w]],'#918776',.43)
  }
  // 正中凤纹标识短栈中点。两头只取窄木板，铜箍压在接缝上。
  for(let i=0;i<8;i++)c.drawImage(deck,i%2?1084:0,0,451,H,x0+i*len/8,y0,len/8+.15,66);
  c.drawImage(deck,0,0,W,H,x0+len/4,y0,len/2,66);
  rect(x0,667,len,66,gradient(0,667,0,733,['#0c13179e','#1a282b26','#63533620','#1d30471a','#0c1f3a91']));
  for(let i=0;i<=8;i++){
    if(i>2&&i<6)continue;
    const x=x0+i*len/8;
    rect(x-2,666,4,68,gradient(x-2,0,x+2,0,['#282c30','#887859','#47413c','#312d29']));
    for(let y=670;y<733;y+=8){dot(x,y,.63,.55,'#252222');dot(x-.1,y-.11,.44,.34,'#c6a26d')}
  }
  for(const y of [666,734]){
    rect(x0-1,y-1.4,len+2,2.6,'#172534');
    rect(x0,y-1.16,len,1.1,'#a08e6a');
    for(let j=0;j<8;j++){
      const base=x0+len*j/8;
      for(let k=0;k<=15;k++){
        const t=k/15,x=base+t*len/8,Y=y-(y===666?14:8)+4*t*(1-t)*(y===666?7:5);
        c.save();c.translate(x,Y);c.rotate((1-2*t)*.42);
        c.beginPath();c.ellipse(0,0,2.4,k%2?.55:1.4,0,0,Math.PI*2);c.lineWidth=1.45;c.strokeStyle='#1d2732';c.stroke();
        c.lineWidth=.56;c.strokeStyle=k%2?'#948068':'#c7b58e';c.stroke();c.restore()
      }
    }
    for(let j=0;j<=8;j++){
      const x=x0+len*j/8,h=y===666?18:11;
      rect(x-2.5,y-h,5,h+1,gradient(x-2.5,0,x+2.5,0,['#3f3128','#806556','#554139','#1f2430']));
      for(const off of [0,3,h-2]){rect(x-3,y-h+off,6,1.9,'#261d18');rect(x-2.8,y-h+off,5.6,1,'#a88a52')}
      dot(x,y-h,3,1.25,'#ccdce7');
      if(y===666&&j%2===0||y===734&&(j===8||j===0))prop(3,x,y,14);
    }
  }
  c.restore()
}
async function bake(){
  fs.mkdirSync(dir,{recursive:true});
  await terrain();c.scale(M,M);stonework();
  threshold();
  await arena('ice',267,957,412,327);
  await arena('jade',1269,957,395,288);
  await arena('phoenix',768,235,475,317);
  await arena('heaven',1141,394,260,188);
  await arena('shore',768,1847,270,180);
  const [props,relics]=await Promise.all([load('props'),load('relics')]);
  const box=[[16,25,485,450],[529,141,470,323],[1059,22,459,454],
    [84,515,347,489],[568,511,379,494],[1029,611,504,352],
    [23,120,788,378],[840,2,529,522],[9,639,748,335],[791,525,737,486]];
  const sprites=box.map(([x,y,w,h],i)=>{
    const a=createCanvas(w,h),b=a.getContext('2d');
    b.drawImage(i<6?props:relics,x,y,w,h,0,0,w,h);
    const pixels=b.getImageData(0,0,w,h),d=pixels.data;
    // 半透明雾边在密排时会叠白。让亮部和半透明边缘共用平滑的覆盖率。
    for(let n=3;n<d.length;n+=4)d[n]=Math.round(255*sat((d[n]-38)/192));
    b.putImageData(pixels,0,0);return a
  });
  function prop(k,x,y,w,flip){
    const img=sprites[k],h=w*img.height/img.width;
    c.save();c.translate(x,y);if(flip)c.scale(-1,1);
    const anchor=k===6?.32:k===7?.72:.5;
    shadow(1,0,w*(k===7?.3:.58),w*.15);
    c.drawImage(img,-w*anchor,-h*(k===6?.79:k===8?.43:.91),w,h);c.restore()
  }
  const details=[];
  for(let i=0;i<20800;i++){
    const x=random()*W,y=random()*AH,s=field(x,y);
    if(s>0||s< -5||x>550&&x<986&&Math.abs(y-1212)<59||y>1230&&water(x,y)<0)continue;
    const cold=x<450&&y>812&&y<1119,altar=x>1070&&y>818&&y<1080||y<345||y>1600;
    const roll=random();
    const k=cold&&roll<.63?2:roll<.21&&!altar?0:1;
    const w=k===0?32+random()*35:k===2?16+random()*27:5+random()*15;
    if(details.some(([t,a,b,size])=>Math.abs(a-x)<(w+size)*.36&&Math.abs(b-y)<(w+size)*.22))continue;
    details.push([k,x,y,w,random()<.45])
  }
  // 水上出现的一列碎浮冰标出外海，内侧的白沫可游过。岸边不摆阻挡物。
  for(let x=266;x<1280;x+=4+random()*7){
    let y=AH-1;
    while(y>1832&&field(x,y)>0)y--;
    if(y<=1832||water(x,y)>0)continue;
    details.push([8,x,y+5+random()*6,12+random()*19,random()<.5]);
    if(random()<.46)details.push([8,x+random()*15,y+17+random()*6,6+random()*9,random()<.5]);
    if(random()<.09)details.push([2,x,y+10,12+random()*12,random()<.5])
  }
  // 冰柱排列在不可走的山壁上，靠近崖内时仍能看见外沿。
  for(let j=0;j<30;j++){
    const a=2.62+j*.096,x=267+Math.cos(a)*203,y=957+Math.sin(a)*159;
    if(field(x,y)<-10)continue;
    details.push([j%4?2:1,x,y,18+random()*37,j%2])
  }
  for(const a of [[5,173,312,72],[2,121,349,31],[1,83,405,34],[4,1387,326,33],
      [4,1444,368,24],[4,1366,587,23],[1,1409,572,28]])details.push([a[0],a[1],a[2]+512,a[3]]);
  // 单个内场障碍必须与碰撞占地一一对应，内圈留足五人同屏空间。
  const kinds=[2,5,0,1,0,1,2,5,1,2,1,0,1,0,1,2,1,1,0,4,4,4,1,4,0,4,0,1,
    2,3,1,4,3,3,3,3,0,4, 0,1,5,4,5,5,2,0,1,4,3,3];
  // 门柱的底座和头骨落脚点不在图幅正中，用锚点对准实际碰撞。
  const relic=new Map([[34,[7,65,0]],[35,[7,65,1]],[42,[6,82,0]],[40,[6,61,1]],
    [46,[9,45,1]],[48,[9,61,0]],[49,[9,54,1]]]);
  rocks.forEach(([x,y,w],i)=>{
    if(relic.has(i)){
      const [k,size,flip]=relic.get(i);
      details.push([k,x,y,size,flip]);return
    }
    const k=kinds[i]??1;
    details.push([k,x,y,w*(k===0?2.92:k===4?1.91:k===5?2.8:2.3),random()<.5])
  });
  details.sort((a,b)=>a[2]-b[2]).forEach(a=>prop(...a));
  c.save();c.translate(0,512);bridge(prop,await load('deck'));c.restore();
  const tile=createCanvas(T,T),canvas=tile.getContext('2d');
  let bytes=0;
  for(let j=0;j<G/T;j++)for(let i=0;i<9;i++){
    canvas.drawImage(sheet,i*T,j*T,T,T,0,0,T,T);
    const data=tile.toBuffer('image/webp',87);bytes+=data.length;
    fs.writeFileSync(path.join(dir,i+'-'+j+'.webp'),data)
  }
  const flat=createCanvas(W,AH);flat.getContext('2d').drawImage(sheet,0,0,W,AH);
  fs.writeFileSync(path.join(dir,'flat.webp'),flat.toBuffer('image/webp',93));
  console.log('天柜五区地表',F,G,'分块 108，字节',bytes,'近景',details.length)
}
bake().catch(err=>{console.error(err);process.exitCode=1});
