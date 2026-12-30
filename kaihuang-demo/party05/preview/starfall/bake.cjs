'use strict';
// 每个图集单位烘焙成 6 像素。12×12 切片与总览同源，所有落脚点均从 habitat.js 采样。
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const dir=path.join(__dirname,'dist','land'),src=path.join(__dirname,'art');
const scenery=require('./scenery.cjs');
const {field,seat,stands,feet,sprite}=vm.compileFunction(fs.readFileSync(path.join(__dirname,'habitat.js'),'utf8')+
  '\nreturn {field:tgField,seat:tgStoneSeat,stands:tgStands,feet:tgFeet,sprite:tgSprite}')();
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
  const d=new Float32Array(N*(H+1)),fall=new Float32Array(d.length);
  for(let x=0;x<=W;x++){
    let prev=-500;
    const drop=104+Math.sin(x*.07)*32+Math.cos(x*.162)*17+Math.sin(x*.37)*10+random()*5;
    for(let y=0;y<=H;y++){
      const k=y*N+x;
      // 两座桥单独架在谷地上，崖面只由实体陆地及星台石托产生。
      const s=seat(x,y);d[k]=s;
      if(s<=0)prev=y;
      const h=y-prev;
      fall[k]=sat(1.28-h/drop)*(1-sat((h-56)/90))
    }
  }
  const wave=Float32Array.from({length:F+G+1},(_,i)=>11*Math.sin(i*.0041)+4*Math.sin(i*.0099)+
     2.8*Math.cos(i*.034)+1.2*Math.sin(i*.087)+.5*Math.cos(i*.15));
  const cliff=require('./shore.cjs')({rock,ore,pit,at,sat,wave,d,N,fall});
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
        const mine=1-west-east;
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
            const w=at(u*.76+vy+v*.03+798,v*.52-wave[u]-.06*u+124);
            const strength=sat(reach*2.46)*(.85+.08*sat(1-s/29));
            R+=(river[w]*.71-R)*strength;L+=(river[w+1]*.78-L)*strength;B+=(river[w+2]*.88+8-B)*strength
          }

        }
        const noise=grit*(s<0?8:3);
        rgb[j++]=R+noise;rgb[j++]=L+noise;rgb[j++]=B+noise;rgb[j++]=255;
        if(s>-10)cliff(rgb,j-4,x,y,u,v,s,west,east,ripple)
      }
    }
    c.putImageData(im,0,row*T)
  }
}
const renderPlate=require('./plates.cjs');
const plate=(...args)=>renderPlate({c,load,createCanvas,field,sat},...args);
// 矿车轨枕沿路线方向铺设。碎石与铁轨只作地面细节，给晶母和并封留够走位面。
function tram(points,wood,broken=false){
  const rails=[[],[]];c.save();c.lineJoin='round';
  for(let i=0;i<points.length;i++){
    const [x,y]=points[i],p=points[Math.max(i-1,0)],q=points[Math.min(points.length-1,i+1)];
    const a=Math.atan2(q[1]-p[1],q[0]-p[0]);
    const fade=Math.min(1,broken?i/7:(points.length-1-i)/7);
    c.globalAlpha=.82*fade;
    if(i%13===1){
      c.save();c.translate(x,y);c.rotate(a+random()*.08-.04);
      rect(-3.2,-9,6.6,18.5,'#1e1621');
      c.drawImage(wood,225+Math.floor(random()*1110),56,60,218,-2.85,-8.65,5.7,17.4);
      rect(-2.85,-8.63,.48,17.08,'#b0a09087');
      for(const y of [-7.15,7.15]){
        dot(0,y,.81,.68,'#201820');dot(-.16,y-.17,.55,.51,'#ae9471')
      }
      c.restore()
    }
    for(const s of [-1,1])rails[s===-1?0:1].push([x-Math.sin(a)*5.45*s,y+Math.cos(a)*5.45*s])
  }
  // 枕木先铺，通长的铁轨再压上去，不让每一节木板切断反光。
  c.globalAlpha=.93;
  for(const track of rails){
    line(track,'#201928',3.59);line(track,'#554547',2.64);line(track,'#788287',1.74);
    for(let i=3;i<track.length-1;i+=17)line(track.slice(i,i+4),'#91664a99',1.66);
    line(track.map(([x,y])=>[x,y-.59]),'#ddbb94',.41)
  }
  c.restore()
}
// 西矿口是装卸端。横枕搭在双轨上方，两个斜楔夹住端头。
function railStop(wood){
  c.save();c.translate(644,399);c.rotate(.083);
  shade(2,1,13,16,'#191528c0');
  for(let i=1;i<37;i++){
    const x=8*Math.sin(i*2.69)+1,y=8*Math.cos(i*1.91)+(i%2?5:-5);
    const a=.29+.43*(1+Math.cos(i*1.39));
    dot(x,y+.3,a,a*.8,'#312331');dot(x,y,a,a*.62,i%3?'#7e6f65':'#655f66')
  }
  for(const y of [-5.45,5.45]){
    line([[0,y+1],[8,y]],'#221c25',4.1);
    line([[0,y-3],[8,y]],'#573e2a',3.2);
    line([[0,y-4.1],[8,y-.77]],'#b3936d',.68)
  }
  rect(-3.3,-11.7,6.3,23.1,'#1b1219');
  c.drawImage(wood,412,162,56,229,-2.94,-11.3,5.45,22);
  line([[-2.95,10.6],[-2.95,-11.5],[2.4,-11.5]],'#d6b387',.41);
  for(const y of [-8.1,7.6]){
    rect(-3.25,y-1.9,6.1,3.4,'#343340');
    rect(-3,y-1.7,5.56,.5,'#b4a893');
    dot(-.7,y,.85,.84,'#191521');dot(-.8,y-.26,.52,.44,'#d3ab75')
  }
  c.restore()
}
// 东矿道轨尾一条枕木已经松脱，碎道砟从接缝向暗河一侧散开。
function brokenRail(wood){
  c.save();c.translate(1421,405);
  shade(2,1,16,11,'#201524b5');
  // 固定石屑分布，不影响其他地块的烘焙顺序。
  for(let i=0;i<83;i++){
    const x=4+Math.cos(i*2.4)*(2+i*.17)+i*.073,y=Math.sin(i*2.4)*(.45+i*.14);
    const r=.37+.75*(1+Math.cos(i*1.29))*(1-i*.009);
    dot(x+.22,y+.2,r*1.2,r*.75,'#190e2287');
    dot(x,y,r,r*.68,['#574f51','#6a5e5a','#73665f','#4c474b'][i%4]);
    line([[x-r*.62,y],[x-r*.24,y-r*.42],[x+r*.29,y-r*.41]],'#aea29491',.19)
  }
  for(const [x,y,h,a] of [[7,-2,16,-.24],[15,5,8,.56]]){
    c.save();c.translate(x,y);c.rotate(a);
    rect(-1.95,-h/2,4.2,h+.58,'#241720');c.drawImage(wood,358,68,49,168,-1.8,-h/2,3.6,h);
    line([[-1.71,h/2],[-1.71,-h/2],[1.7,-h/2]],'#c29b718e',.31);c.restore()
  }
  for(const s of [-1,1]){
    const y=s*5.45,p=s<0?12:7,q=y+s*(s<0?1.8:1);
    for(const [w,color] of [[3.59,'#201928'],[2.64,'#594445'],[1.74,'#96785c']])
      line([[1.3,y],[3,y],[p,q]],color,w);
    line([[1.3,y-.56],[3,y-.56],[p-.31,q-.6]],'#d6b28e',.36);
    dot(1,y,.69,.52,'#372121');dot(.9,y-.19,.4,.25,'#e0bf88')
  }
  c.restore()
}
function ropeBridge(deck){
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

    }
  }
  c.restore()
}
async function bake(){
  fs.mkdirSync(dir,{recursive:true});
  console.log('景物底座最小陆地余量',scenery.verify({stands,feet,seat}));
  await terrain();c.scale(M,M);
  // 地面碎屑先于原画绘制，岩屑和落叶不会跑上石狮肩膀、台阶或屋檐。
  for(let i=0;i<55500;i++){
    const x=random()*W,y=random()*H;
    if(x>772&&x<1276&&Math.abs(y-175)<67||Math.abs(x-1205)<60&&Math.abs(y-473)<42)continue;
    if(y>1080&&y<1440&&Math.abs(x-726)<75||y>698&&y<1030&&Math.abs(x-1024)<185)continue;
    const edge=field(x,y,true),grove=x<467&&y>290||y>965&&(x<653||y>1590||x>1690);
    if(edge>-2.6||edge< -14&&(!grove||random()>.14))continue;
    const w=.34+random()*.89;
    c.save();c.translate(x,y);c.rotate(random()*Math.PI*2);c.scale(w,w);
    if(grove&&random()<.73){
      c.globalAlpha=.68;
      dot(.15,.23,1.18,.69,'#341f2880');
      c.beginPath();for(const p of [[-1.4,0],[-.43,-.29],[-.32,-.89],[.21,-.45],[.97,-.55],[.59,-.08],[1.36,.37],[.16,.47],[-.35,.98],[-.43,.32]])c.lineTo(...p);
      c.fillStyle=y>965?(random()<.46?'#ba6f24':'#eba438'):random()<.48?'#b34b25':'#da6b35';c.fill();
      line([[-1.53,.04],[.52,0]],'#ffbf6d9c',.14)
    }else{
      dot(.22,.27,1.12,.72,'#1a132386');dot(0,0,1,.65,'#564758');
      dot(-.09,-.2,.85,.33,x>1300?'#838882':'#807674')
    }
    c.restore()
  }
  await plate('nest',275,612,444,330);
  await plate('gate',515,811,330,227);
  await plate('landing',578,388,281,191);
  await plate('pen',1773,607,437,309);
  await plate('steps',1533,808,359,242);
  const arc=(a,b,c,d,n)=>Array.from({length:n},(_,i)=>{
    const t=i/(n-1),u=1-t;
    return a.map((x,j)=>x*u**3+b[j]*3*u*u*t+c[j]*3*u*t*t+d[j]*t**3)
  });
  // 两端按原画的轨距和切线进入矿区。断墙两边共用一段轨道，不在接缝处两次淡出。
  const wood=await load('deck');
  tram([...arc([644,399],[716,405],[737,487],[792,495],104).slice(0,-1),
    ...arc([792,495],[799,496],[811,498],[818,500],15)],wood);
  tram([...arc([1101,500],[1155,502],[1180,494],[1230,458],82).slice(0,-1),
    ...arc([1230,458],[1284,418],[1340,404],[1423,405],118)],wood,true);
  railStop(wood);brokenRail(wood);
  await plate('mine',960,514,346,232);
  await require('./south.cjs')({c,load,plate,field,M,gradient,line,rect,dot,sat,createCanvas});
  ropeBridge(await load('deck'));
  const overview=await scenery.paint({c,load,shade,createCanvas,sat,dir,stands,feet,seat,sprite});
  const tile=createCanvas(T,T),canvas=tile.getContext('2d');
  let bytes=0;
  for(let j=0;j<G/T;j++)for(let i=0;i<F/T;i++){
    canvas.drawImage(sheet,i*T,j*T,T,T,0,0,T,T);
    const data=tile.toBuffer('image/webp',88);bytes+=data.length;
    fs.writeFileSync(path.join(dir,i+'-'+j+'.webp'),data)
  }
  const flat=createCanvas(W,H),m=flat.getContext('2d');
  m.imageSmoothingQuality='high';m.drawImage(sheet,0,0,W,H);
  fs.writeFileSync(path.join(dir,'ground.webp'),flat.toBuffer('image/webp',81));
  overview(m);
  fs.writeFileSync(path.join(dir,'flat.webp'),flat.toBuffer('image/webp',92));
  console.log('星陨地表',F,G,'分块',F*G/T/T,'字节',bytes,'近景',stands.length)
}
bake().catch(err=>{console.error(err);process.exitCode=1});
