'use strict';
// 每个图集单位烘焙成 6 像素。12×12 切片与总览同源，所有落脚点均从 habitat.js 采样。
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const dir=path.join(__dirname,'dist','land'),src=path.join(__dirname,'art');
const {field,rocks}=vm.compileFunction(fs.readFileSync(path.join(__dirname,'habitat.js'),'utf8')+
  '\nreturn {field:tgField,rocks:tgRocks}')();
const W=2048,H=2048,M=6,T=1024,F=W*M,G=H*M,N=W+1;
const sheet=createCanvas(F,G),c=sheet.getContext('2d');
const clamp=v=>Math.max(0,Math.min(1,v)),smooth=t=>t*t*(3-2*t),sat=t=>smooth(clamp(t));
let seed=3711229;
function random(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const load=n=>loadImage(path.join(src,n+'.webp'));
async function texture(name){
  const a=createCanvas(1536,1024),b=a.getContext('2d');
  b.drawImage(await load(name),0,0,1536,1024);
  return b.getImageData(0,0,1536,1024).data
}
const mirror=(i,w)=>{const n=Math.abs(i|0)%(w*2);return n>=w?2*w-n-1:n};
const at=(x,y)=>4*(mirror(x,1536)+1536*mirror(y,1024));
function sample(d,k,x,y){return (d[k]*(1-x)+d[k+1]*x)*(1-y)+(d[k+N]*(1-x)+d[k+N+1]*x)*y}
function gradient(x,y,X,Y,cols){
  const g=c.createLinearGradient(x,y,X,Y);
  cols.forEach((col,i)=>g.addColorStop(i/(cols.length-1),col));return g
}
function line(points,color,width){
  c.beginPath();for(const [x,y] of points)c.lineTo(x,y);
  c.strokeStyle=color;c.lineWidth=width;c.stroke()
}
function dot(x,y,w,h,color){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill()
}
function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function shade(x,y,w,h,color='#10091dee'){
  c.save();c.translate(x,y);c.scale(w,h);
  const g=c.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,color);g.addColorStop(1,'#14102600');dot(0,0,1,1,g);c.restore()
}
async function terrain(){
  const [rock,ore,river,pit]=await Promise.all(['slate','mine','river','pit'].map(texture));
  c.imageSmoothingQuality='high';
  c.drawImage(await load('pit'),-214*M/.54,-94*M/.405,1536*M/.54,1024*M/.405);
  const d=new Float32Array(N*(H+1)),fall=new Float32Array(d.length),depth=new Float32Array(d.length);
  for(let x=0;x<=W;x++){
    let prev=-500;
    const drop=104+Math.sin(x*.07)*32+Math.cos(x*.162)*17+Math.sin(x*.37)*10+random()*5;
    for(let y=0;y<=H;y++){
      const k=y*N+x;
      let s=field(x,y);
      // 吊桥与下方的谷底分层。沿岸崖壁不从木板下方垂直生长。
      if(x>=799&&x<=1249&&Math.abs(y-175)<=41)s=Math.min(x-800,1248-x);
      if(y>1129&&y<1391&&Math.abs(x-726)<52)s=Math.min(y-1130,1390-y);
      d[k]=s;
      if(s<=0)prev=y;
      const h=y-prev;
      depth[k]=h;
      fall[k]=sat(1.38-h/drop)*(1-sat((s-h*.68-11)/18))
    }
  }
  const wave=Float32Array.from({length:F+G+1},(_,i)=>11*Math.sin(i*.0041)+4*Math.sin(i*.0099)+
     2.8*Math.cos(i*.034)+1.2*Math.sin(i*.087)+.5*Math.cos(i*.15));
  for(let row=0;row<G/T;row++){
    const im=c.getImageData(0,row*T,F,T),rgb=im.data;
    let j=0;
    for(let v=row*T;v<(row+1)*T;v++){
      const y=v/M,iy=y|0,ry=y-iy,vy=wave[v];
      for(let u=0;u<F;u++){
        const x=u/M,ix=x|0,k=iy*N+ix,rx=x-ix;
        const grit=random()-.5,ripple=wave[u]*.22+vy*.23+wave[u+v]*.21;
        const s=sample(d,k,rx,ry)+grit*.43;
        const west=sat((646-x-y*-.065+5*ripple)/301);
        const east=sat((x-1370+y*.21+4*ripple)/345);
        const mine=1-west-east,streak=wave[(u+(v>>5))%F];
        const b=at(u*.78+vy+ripple+v*.365,v*.84+wave[u]+ripple-u*.143);
        const g=at(u*.421+vy,v*.42+wave[u]+u*.13);
        let R=rgb[j]*.74+6,L=rgb[j+1]*.74+3,B=rgb[j+2]*.74+11;
        if(s<0){
          const tint=.81+.08*sat(-s/13)+ripple*.013;
          const a=(rock[b]*.69+rock[g]*.31)*tint;
          const m=(rock[b+1]*.69+rock[g+1]*.31)*tint;
          const n=(rock[b+2]*.69+rock[g+2]*.31)*tint;
          // 左岸红枫暖石，晶矿过渡为青紫岩，暗河一侧以孔雀青铜和绿锈为主。
          R=a*(.83+.41*west+.13*east)+mine*9+west*10;
          L=m*(.78+.29*west+.24*east)+east*7;
          B=n*(1-.21*west-.07*east)+mine*12;
          const lip=sat(1+(s+ripple*.27)/6.1);
          const bevel=1-.22*sat(1+s*.98);
          R=(R+lip*(48+21*west))*bevel;
          L=(L+lip*(42+23*east))*bevel;
          B=(B+lip*(44+16*mine))*bevel;
          if(y>763){
            // 南缘的赭石、古树苔痕和风蚀车道。两翼向坑心冷青色的石阶过渡。
            const plaza=sat((y-863+ripple)/240),temple=sat((368-x+ripple)/116);
            const center=sat((y-763)/136)*sat((1335-y)/136)*sat((Math.min(x,2048-x)-626)/216);
            const gold=sat((y-1410)/260);
            R+=((a*(1.17-.38*temple)+7+gold*13)-R)*plaza*.86;
            L+=((m*(1.03+.05*temple)+3+gold*8)-L)*plaza*.87;
            B+=((n*(.98-.2*temple)-7)-B)*plaza*.79;
            R+=(a*.56-R)*center;L+=(m*.86-L)*center;B+=(n+14-B)*center;
          }
        }else{
          const reach=1-((x-1509)/340)**2-((y-424)/317)**2;
          if(reach>0){
            const w=at(u*.76+vy+v*.03,v*.81-wave[u]-.06*u);
            const strength=sat(reach*2.46)*(.85+.08*sat(1-s/29));
            R+=(river[w]*.71-R)*strength;L+=(river[w+1]*.78-L)*strength;B+=(river[w+2]*.88+8-B)*strength
          }
          if(fall[k]>0||fall[k+N]>0||fall[k+1]>0){
            const h=sample(depth,k,rx,ry),alpha=sample(fall,k,rx,ry);
            const face=at(u*1.25+vy*.53+h*.57,v*.22+wave[u]*.49);
            const m=(pit[face+1]*.39+rock[face]*.36+ore[b+2]*.25)*(.4+streak*.012)*(.61+sat(h/8)*.55);
            R+=(m*(1+west*.2)-R)*alpha;
            L+=(m*(.98+east*.24)+4-L)*alpha;
            B+=(m*(1.4-.43*west)+8-B)*alpha
          }
        }
        const noise=grit*(s<0?8:3);
        rgb[j++]=R+noise;rgb[j++]=L+noise;rgb[j++]=B+noise;rgb[j++]=255
      }
    }
    c.putImageData(im,0,row*T)
  }
}
async function plate(name,cx,cy,w,h){
  const a=createCanvas(1536,1024),b=a.getContext('2d');
  b.drawImage(await load(name),0,0,1536,1024);
  const buf=b.getImageData(0,0,1536,1024),d=buf.data;
  for(let j=0;j<1024;j++)for(let i=0;i<1536;i++){
    const x=i/1536-.5,y=j/1024-.5,m=(j*1536+i)*4;
    const s=field(cx+x*w,cy+y*h);
    const r=Math.hypot(x*2,y*2),n=.025*Math.sin(i*.027+j*.014)+.016*Math.sin(j*.061-i*.037);
    const edge=Math.min((.5-Math.abs(x))*12,(.5-Math.abs(y))*14,(1.245+n-r)*5,(4-s)*.08);
    d[m+3]=255*sat(edge)
  }
  b.putImageData(buf,0,0);c.drawImage(a,cx-w/2,cy-h/2,w,h)
}
// 矿车轨枕沿路线方向铺设。碎石与铁轨只作地面细节，给晶母和并封留够走位面。
function tram(points){
  const rails=[[],[]];c.save();c.lineJoin='round';
  for(let i=0;i<points.length;i++){
    const [x,y]=points[i],p=points[Math.max(i-1,0)],q=points[Math.min(points.length-1,i+1)];
    const a=Math.atan2(q[1]-p[1],q[0]-p[0]);
    const fade=Math.min(1,i/24,(points.length-1-i)/22);
    c.globalAlpha=.82*fade;
    if(i%5===1){
      c.save();c.translate(x,y);c.rotate(a+random()*.08-.04);
      rect(-1.6,-10,3.6,21,'#201725');rect(-1.7,-10.5,3,20.7,'#63504a');
      rect(-1.6,-10.5,.52,20.7,'#917658');
      for(let j=0;j<9;j++)rect(random()*2-1,random()*17-9,.28,random()*3,'#362729ab');
      c.restore()
    }
    for(const s of [-1,1]){
      const track=rails[s===-1?0:1],v=[x-Math.sin(a)*6*s,y+Math.cos(a)*6*s];
      if(i){
        const l=[track[i-1],v];
        line(l,'#261d2a',2.2);line(l,'#887562',1.21);line(l,'#e2c799',.32)
      }
      track.push(v)
    }
  }
  c.restore()
}
function ropeBridge(deck,prop){
  const l=791,len=466;
  c.save();c.lineCap='round';c.lineJoin='round';
  // 桥下悬索可见，但不能把桥面误画得比可行区宽。
  for(const sag of [19,34]){
    const pts=[];
    for(let j=0;j<=72;j++){
      const k=j/72;pts.push([l+len*k,216+sag*4*k*(1-k)])
    }
    line(pts,'#160e20',3.2);line(pts,'#806042',1.82);line(pts,'#d79c58',.48)
  }
  for(let i=0;i<=16;i++){
    const k=i/16,x=l+k*len;
    line([[x,214],[x,216+34*4*k*(1-k)]],'#281b21',1.95);
    line([[x-.33,214],[x-.33,216+34*4*k*(1-k)]],'#bb8757',.55)
  }
  rect(l,134,len,86,'#2a1b1b');
  rect(l,216,len,4.4,gradient(0,216,0,220,['#714522','#241819']));
  for(let i=0;i<4;i++)for(const flip of [0,1]){
    const start=flip?1024+60+i*43.25:l+i*43.25;
    c.drawImage(deck,i%2?982:0,0,554,1024,start,135,43.6,80)
  }
  c.drawImage(deck,0,0,1536,1024,964,135,120,80);
  rect(l,135,len,80,gradient(0,135,0,215,['#1a0a20a7','#2b14351c','#6546312b','#361b221e','#20182eb0']));
  for(const y of [134,216]){
    rect(l,y-1.15,len,2.7,'#1c1522');
    rect(l,y-1.3,len,1.25,'#ac7649');
    for(let j=0;j<8;j++){
      const x=l+j*len/8,z=y===134?16:10;
      const pts=[];
      for(let i=0;i<=40;i++){
        const t=i/40;pts.push([x+t*len/8,y-z+26*t*(1-t)])
      }
      line(pts,'#221623',2.3);line(pts,'#b5844f',1.42);
      for(let k=0;k<39;k+=2){
        const [a,b]=pts[k];line([[a,b-.74],[a+.63,b+.54]],'#f4c678',.46)
      }
    }
    for(let j=0;j<=8;j++){
      const x=l+j*len/8,h=y===134?19:13;
      rect(x-2.35,y-h,4.7,h+2,gradient(x-2.35,0,x+2.35,0,['#41232a','#a36737','#221a24']));
      for(const a of [1,4,h-2]){
        rect(x-3,y-h+a,6,1.66,'#171220');rect(x-3,y-h+a,6,.64,'#bc9463')
      }
      dot(x,y-h,2.8,1.24,'#ba8c4d');
      if(y===134&&j%2===0)prop(3,x,y,17,0)
    }
  }
  c.restore()
}
async function bake(){
  fs.mkdirSync(dir,{recursive:true});
  await terrain();c.scale(M,M);
  await plate('nest',275,612,444,330);
  await plate('gate',515,811,330,227);
  await plate('landing',578,388,281,191);
  await plate('mine',960,514,346,232);
  await plate('steps',1533,808,359,242);
  await plate('pen',1773,607,437,309);
  const arc=(a,b,c,d,n)=>Array.from({length:n},(_,i)=>{
    const t=i/(n-1),u=1-t;
    return a.map((x,j)=>x*u**3+b[j]*3*u*u*t+c[j]*3*u*t*t+d[j]*t**3)
  });
  tram(arc([644,399],[718,402],[747,492],[839,500],128));
  tram(arc([1070,505],[1137,498],[1157,514],[1230,458],106));
  tram(arc([1230,458],[1284,417],[1340,404],[1423,405],129));
  const props=await load('props');
  const south=await require('./south.cjs')({
    c,load,plate,shade,gradient,line,rect,dot,random,sat,createCanvas
  });
  const box=[[5,0,500,490],[531,1,456,470],[1025,47,511,385],
    [74,494,417,530],[556,471,425,553],[1015,531,506,473]];
  const sprites=box.map(([x,y,w,h])=>{
    const a=createCanvas(w,h),b=a.getContext('2d');
    b.drawImage(props,x,y,w,h,0,0,w,h);
    const buf=b.getImageData(0,0,w,h),d=buf.data;
    for(let i=3;i<d.length;i+=4)d[i]=255*sat((d[i]-32)/198);
    b.putImageData(buf,0,0);return a
  });
  function prop(k,x,y,w,flip=0){
    if(k>=6)return south.sprite(k-6,x,y,w,flip);
    const a=sprites[k],h=w*a.height/a.width;
    c.save();c.translate(x,y);if(flip)c.scale(-1,1);
    shade(1,0,w*.56,w*.155);
    const off=[.41,.5,.5,.4,.36,.51][k];
    c.drawImage(a,-w*off,-h*.886,w,h);c.restore()
  }
  // 真实障碍在脚点处加阴影，外崖上的装饰留在行走区域外侧。
  const details=[],kinds=[0,0,3,1,5,3,0,4,0,0,2, 1,2,1,1,3,4, 1,5,1,1,1,5,1, 4,5,4,2,3,2,4,4,2,4];
  kinds.push(10,10,7,7,10,10, 9,9,3,6,6,3, 2,6,6,3,6,4, 3,9,3,4,2,3, 11,6,3,11,2,9,11,0,4,2);
  if(rocks.length!==kinds.length)throw Error('请核对地面障碍与装饰数量');
  rocks.forEach(([x,y,w],i)=>{
    const k=kinds[i];
    details.push([k,x,y,w*[3.9,2.64,2.48,2.07,2.55,2.77,4.12,3.57,4.4,2.91,1.96,3.65][k],random()<.5])
  });
  for(let i=0;i<74000;i++){
    const x=random()*W,y=random()*H;
    if(x>772&&x<1276&&Math.abs(y-175)<70||Math.abs(x-1205)<60&&Math.abs(y-473)<42)continue;
    if(y>1080&&y<1440&&Math.abs(x-726)<75||y>698&&y<942&&Math.abs(x-1024)<185)continue;
    const s=field(x,y),west=x<535||x<713&&y>580,outer=y>950&&!(y<1305&&x>750&&x<1298);
    const inner=y>720&&y<1270&&x>770&&x<1278;
    if(s>0&&s<4.6){
      if(y>925&&y<1010&&Math.abs(x-1024)<126||y>1470&&y<1780&&Math.abs(x-1024)<126)continue;
      const r=random(),k=inner?2:
        outer?(r<.24||x<316&&r<.64?6:r<.32?0:2):west&&r<.41?0:r<.48&&x>469&&x<1560?1:2;
      const w=k===0||k===6?32+random()*41:k===1?13+random()*24:k===10?21:6+random()*16;
      if(details.some(([,a,b,z])=>Math.abs(a-x)<(z+w)*.38&&Math.abs(b-y)<(z+w)*.24))continue;
      details.push([k,x,y,w,random()<.5])
    }else if(s<0&&(s>-10||west&&random()<.21)){
      const w=.32+random()*1.47;
      const leaf=(west||outer)&&random()<.65;
      if(leaf){
        c.save();c.translate(x,y);c.rotate(random()*Math.PI);
        dot(0,.35,w,w*.48,'#3520326b');dot(0,0,w,w*.44,outer?(random()<.62?'#d19b32':'#ffd150'):random()<.51?'#bb4a23':'#e28739');c.restore()
      }else{
        dot(x+.35,y+.4,w*1.2,w*.68,'#130c2377');dot(x,y,w,w*.64,'#534657');
        dot(x-.1,y-w*.23,w*.86,w*.33,x>1300?'#8a9389':'#928492')
      }
    }
  }
  details.push(...south.trim);
  details.sort((a,b)=>a[2]-b[2]).forEach(a=>prop(...a));
  ropeBridge(await load('deck'),prop);
  const tile=createCanvas(T,T),canvas=tile.getContext('2d');
  let bytes=0;
  for(let j=0;j<G/T;j++)for(let i=0;i<F/T;i++){
    canvas.drawImage(sheet,i*T,j*T,T,T,0,0,T,T);
    const data=tile.toBuffer('image/webp',88);bytes+=data.length;
    fs.writeFileSync(path.join(dir,i+'-'+j+'.webp'),data)
  }
  const flat=createCanvas(W,H),m=flat.getContext('2d');
  m.imageSmoothingQuality='high';m.drawImage(sheet,0,0,W,H);
  fs.writeFileSync(path.join(dir,'flat.webp'),flat.toBuffer('image/webp',92));
  console.log('星陨地表',F,G,'分块',F*G/T/T,'字节',bytes,'近景',details.length)
}
bake().catch(err=>{console.error(err);process.exitCode=1});
