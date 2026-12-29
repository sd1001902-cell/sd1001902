'use strict';
// 五区同源地表。只在烘焙时生成隆起的冰沿、风蚀岩柱和内海浪沫。
function gradientFor(ctx,x,y,X,Y,cols){
  const grad=ctx.createLinearGradient(x,y,X,Y);cols.forEach((col,i)=>grad.addColorStop(i/(cols.length-1),col));return grad
}
module.exports=async function terrain({c,createCanvas,load,field,water,sat,texture,at,sample,W,H,AH,M,T,F,G,random}){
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
  const N=W+1,d=new Float32Array(N*(AH+1)),shore=new Float32Array(d.length),fall=new Float32Array(d.length);
  // 桥下的岩壁从两端往下生长，桥身投在谷中的部分留空。
  for(let x=0;x<=W;x++){
    let prev=-500;
    const crags=91+26*Math.sin(x*.079)+21*Math.sin(x*.161+2)+13*Math.cos(x*.47)+random()*8;
    for(let y=0;y<=AH;y++){
      const k=y*N+x;
      let s=field(x,y);
      if(Math.abs(y-1212)<65&&Math.abs(x-768)<209){
        // tgWaist 的两侧桥台原曲线。排除桥面的距离带，防止白色冰沿长进悬索下方。
        const bank=Math.min(42,Math.min(x-585,951-x)+(y-1212)**2*.0012);
        s+=Math.max(0,bank-s)*sat((65-Math.abs(y-1212))/25)
      }
      d[k]=s;shore[k]=y>1230?water(x,y):500;
      if(s<=0)prev=y;
      const h=y-prev;
      fall[k]=sat(1.27-h/crags)*(1-sat((h-50)/89))
    }
  }
  // 错开的岩层。边线由相邻石块等距的折面生成，再按原画的纹理扰动。
  let seed=53813;
  function noise(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
  const sites=Float32Array.from({length:256*256*3},noise);
  let dx,dy,tone,gap;
  function block(x,y){
    let first=8,second=8;
    const ix=Math.floor(x),iy=Math.floor(y);
    for(let b=iy-1;b<=iy+1;b++)for(let a=ix-1;a<=ix+1;a++){
      const i=3*((a&255)+((b&255)<<8));
      const u=x-a-.14-sites[i]*.72,v=y-b-.14-sites[i+1]*.72;
      const r=u*u+v*v;
      if(r<first){
        second=first;first=r;dx=u;dy=v;tone=sites[i+2]
      }else if(r<second)second=r
    }
    gap=second-first
  }
  // 纵向投影沿侧壁向外渐隐。横向混合后再按岩层错位，桥头下面也留出犬牙交错的侧棱。
  const wall=new Uint8Array(fall.length);
  for(let j=0;j<fall.length;j+=N){
    for(let i=j+9;i<j+N-9;i++){
      let sum=0;
      for(let k=-9;k<=9;k++)sum+=fall[i+k]*(10-Math.abs(k));
      wall[i]=Math.round(sum*2.55)
    }
  }
  const wave=Float32Array.from({length:F+G+1},(_,i)=>Math.sin(i*.0041)*11+Math.sin(i*.0099)*4+
      Math.cos(i*.034)*2.8+Math.sin(i*.087)*1.2+Math.cos(i*.15)*.5);
  function surf(f,rx,ry){
    return (sea[f]*(1-rx)+sea[f+4]*rx)*(1-ry)+(sea[f+4*W]*(1-rx)+sea[f+4*W+4]*rx)*ry
  }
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
        const g=at(u*.57+vy-v*.13,v*.52+wave[u]+u*.16);
        let R=rgb[j]*.79+2,B=rgb[j+2]*.88+10,L=rgb[j+1]*.84+4;
        if(s<0){
          // 同一坡面有裸岩、薄冰、积雪和磨出的灰白小路。山脊较亮，南麓偏冷。
          const turf=1-band*.13+ripple*.016;
          const m=turf*(.81+.05*Math.min(1,-s*.09));
          // 镜像接缝处改用另一片斜切雪纹，避开对称的 V 形草痕。
          const px=(b>>2)%W,py=(b>>2)/W;
          const fold=1-sat(Math.min(px,W-px,py,H-py)/126);
          const mix=.20+band*.1+fold*.56,t=1-mix;
          R=m*(snow[b]*t+snow[g]*mix); L=m*(snow[b+1]*t+snow[g+1]*mix); B=m*(snow[b+2]*t+snow[g+2]*mix);
        }
        // 向南看见纵向断壁，背坡只露出薄雪。石柱在深处散入原画云雾。
        if(s>-9&&(s<26||wall[k]||wall[k-7]||wall[k+7])){
          const frost=(snow[b+1]-153)*.011+(snow[g]-143)*.009;
          const a=x+vy*.15+frost*.47,e=y+wave[u]*.14+frost*.25;
          const coast=sat((y-1340)/360);
          if(s>0){
            block((a+e*.14+ripple*.45)/17,(e-a*.31)/44);
            const face=at((tone>.5?1423:111)+dx*135+dy*34,32+(tone*2045)%954+dy*254);
            const sampleX=x+dx*4+vy*.15+ripple*.18,fx=sampleX-(sampleX|0);
            const air=sample(wall,iy*N+(sampleX|0),fx,ry)/255;
            const side=y<4||y>=AH-4?1:(d[k+4*N]-d[k-4*N])/8;
            const foot=(1-sat((s+dy*3.5+frost*.55-7)/8))*sat(.45+side*.84);
            const alpha=Math.max(air,foot),gapLight=.55+.45*sat(gap*18);
            const shadow=(.64+sat((s-3)/9)*.36)*(.72+.28*air);
            const gleam=sat(.42-dx*2.8-dy*.43);
            const m=(abyss[face+1]*.51+snow[b]*.17+10)*gapLight*shadow*(.55+gleam*.6+tone*.24);
            R+=(m*.69+5-R)*alpha;L+=(m*1.02+10-L)*alpha;B+=(m*1.19+18-B)*alpha
          }
          if(s<8){
            // 风积雪盖在碎岩上。海岸的积雪退成湿砾，暗线只出现在可见的侧缘。
            block((a-e*.31)/15,(e+a*.17)/8);
            const rim=s-1.18-.72*sat(.5+d[k+N]-d[k])-ripple*.091-frost*.29-Math.min(1,gap)*.54;
            const lip=sat((.4-rim)/.81)*sat((s+9)/7.9);
            const tint=(.74+tone*.17+.21*sat(.45-dx*.8-dy*.65))*(.78+.22*sat(gap*13));
            const rime=sat((rim+4)/3),light=1-sat(Math.abs(rim+.58)/.79);
            const l=(snow[b+1]*.46+51+rime*48+light*26+frost*7)*tint*(1-coast*.24);
            R+=(l*.87-R)*lip;L+=(l-L)*lip;B+=(l*1.07+5-B)*lip
          }
        }
        if(y>1232&&s<0){
          // 黑砾滩与回流的白沫共用同一条岸线。水下保留零星礁石，深处的倒影转为靛青。
          const z=sample(shore,k,rx,ry),beach=sat((y-1330+ripple*3)/310)*(.49+.18*sat(1-z*.02));
          const drift=(snow[g+1]-146)*.018+(snow[b]-138)*.011+ripple*.21;
          const wet=sat(1-(z+drift)*.09),tone=1-.43*beach-.21*wet;
          R*=tone;L*=tone+.012;B*=tone+.04;
          if(z<7){
            const w=at((u+v*.068)*.95+vy*1.9+ripple,(v-u*.095)*.91+wave[u]+ripple);
            const deep=sat((-z+.5)*.034),foam=sat(1-Math.abs(z+.62+drift)*.41);
            const inner=sat(1-Math.abs(z+6+drift*1.4+wave[u+v]*.16)*.4);
            const opacity=(.58+.42*deep)*sat((3-z-drift*.62)/6);
            const crest=sat((sea[w+1]-56)/54+grit*.37+drift*.12);
            const light=(1-deep)*.25,white=(foam*.6+inner*.27)*(.24+.73*crest+grit*.24),t=1-white;
            R=(R*(1-opacity)+(sea[w]*.81+light*91)*opacity)*t+white*208;
            L=(L*(1-opacity)+(sea[w+1]*.99+light*212)*opacity)*t+white*244;
            B=(B*(1-opacity)+(sea[w+2]*.98+light*141)*opacity)*t+white*253
          }
        }
        // 远海越过浮冰向南延伸，内湾外侧仍是山壁。最南一行和镜头外的海面共用纹理坐标。
        if(s>=0&&y>1790){
          const rim=sample(shore,k,rx,ry),alpha=sat((y-1790)/62)*sat((4-rim+ripple)/16);
          const w=at((u+v*.068)*.95+vy*1.9+ripple,(v-u*.095)*.91+wave[u]+ripple);
          const fx=248+x*.69,fy=110+(y-1536)*.69,f=at(fx,fy);
          const tx=fx-(fx|0),ty=fy-(fy|0),fade=sat((y-2019)/29);
          const spray=sat(1-s*.23)*(.036+.31*sat((sea[w+1]-69)/53+grit*.45+ripple*.1));
          R+=(((1-fade)*(sea[w]*.81+spray*204)+fade*surf(f,tx,ty))-R)*alpha;
          L+=(((1-fade)*(sea[w+1]*.99+spray*206)+fade*surf(f+1,tx,ty))-L)*alpha;
          B+=(((1-fade)*(sea[w+2]*.98+spray*201)+fade*surf(f+2,tx,ty))-B)*alpha
        }
        const noise=grit*(s<0?8:3);
        rgb[j++]=R+noise;rgb[j++]=L+noise;rgb[j++]=B+noise;rgb[j++]=255
      }
    }
    c.putImageData(im,0,row*T)
  }
};
