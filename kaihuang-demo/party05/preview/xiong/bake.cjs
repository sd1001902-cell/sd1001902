'use strict';
// 生成可离线携带的地形资源。每格 1024 个实景像素覆盖 171 个区域图像素。
// 先渲染连通的河岸、滩地及植被，再按同一原点分块。全图由完成的实景缩制。
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const dest=path.join(__dirname,'dist','land');
const {wet,edge,props,rect,paint}=vm.runInNewContext(fs.readFileSync(path.join(__dirname,'habitat.js'),'utf8')+
  '\n;({wet:xiongWater,edge:xiongEdge,props:xiongProps,rect:xiongGroveRects,paint:xiongPaint})');
let seed=382491;
const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const W=1536,H=1024,m=6,tile=1024,bounds=n=>Math.max(0,Math.min(1,n));
const buf=(w,h)=>createCanvas(w,h);
const art=file=>loadImage(path.resolve(__dirname,file+'.webp'));
async function texture(file,a,b,w,h){
 const v=buf(w,h),c=v.getContext('2d');
 c.drawImage(await art('../../art/'+file),-a,-b);
 return {w,h,px:c.getImageData(0,0,w,h).data}
}
function ping(n,l){const v=n%(2*l);return v<l?v:l*2-1-v}
function get(t,x,y){return (ping(y,t.h)*t.w+ping(x,t.w))*4}
function nearLandmark(x,y,r=1){
 return paint.some(([,a,b,w,h])=>x>a+w*.055-r&&y>b+h*.04-r&&x<a+w*.945+r&&y<b+h*.94+r)
}
async function field(ctx){
 const [meadow,dirt,teal,deep,lava,rock]=await Promise.all([
   texture('deer',675,341,313,238),texture('bamboo',747,347,358,198),
   texture('bay',475,323,689,335),texture('pool',413,275,652,317),
   texture('../preview/xiong/art/land-01',270,157,678,314),
   texture('fog',503,346,671,175)
 ]);
 const n=W+1,water=new Float32Array(n*(H+1)),tracks=new Float32Array(water.length);
 // 古道在渡口和崖间若隐若现。它们只是地表颜色，路径搜索不会给道路额外权重。
 for(let y=0;y<=H;y++)for(let x=0;x<=W;x++){
   const i=y*n+x,s=Math.sin;
   water[i]=wet(x,y);
   tracks[i]=Math.min(
    Math.abs(y-(511+58*s(x/109)+.45*(829-x)))-14,
    Math.abs(y-(662+43*s(x/72)-.51*(x-717)))-12,
    Math.abs(x-(376+37*s(y/39)+y*.17))-9,
    Math.abs(x-(816+43*s(y/59)-y*.15))-10,
    Math.abs(y-(364+52*s(x/89)+20*s(x/43)))-10,
    Math.abs(y-(924+27*s(x/81)))-10
   );
 }
 const off=new Float32Array(W*m+1);
 for(let j=0;j<off.length;j++)off[j]=Math.sin(j/139)*8+Math.cos(j/39)*3.2+Math.sin(j/8)*1.4;
 function sample(v,i,a,b){return (v[i]*(1-a)+v[i+1]*a)*(1-b)+(v[i+n]*(1-a)+v[i+n+1]*a)*b}
 for(let row=0;row<6;row++){
   const out=ctx.createImageData(W*m,tile),d=out.data;
   let p=0;
   for(let v=row*tile;v<(row+1)*tile;v++){
     const y=v/m,iy=y|0;
     for(let u=0;u<W*m;u++){
       const x=u/m,ix=x|0,i=iy*n+ix;
       const jitter=(rnd()-.5),noise=(off[v]+off[u]+off[((u+v)*.43)|0])*.24+jitter*1.4;
       const dist=sample(water,i,x-ix,y-iy);
       const road=sample(tracks,i,x-ix,y-iy)+noise*.66;
       const xx=(u+36+off[v]+noise)|0,yy=(v+23+off[u]+noise)|0;
       let t1,t2,f=0,l=1,R=1,G=1,B=1,accent=0;
       if(dist<0){
         t1=teal;t2=deep;f=bounds(-dist/96);
         const glow=1/(1-dist*.125);
         l=1.04+glow*.56;
         if(dist>-.85)l+=.26;
         R=1.15+glow*2.9;G=1;B=1;
       }else{
         const ripple=noise*.037+off[(u+v*2)%9000]*.024+off[(v*3+u*2)%9000]*.014;
         const heat=((x-225)/286)**2+((y-295)/215)**2+ripple,cliff=((x-1283)/270)**2+((y-282)/190)**2+ripple;
         const k=(Math.sin(x/65+y/72)+Math.cos(x/35-y/63))*.5;
         t1=meadow;t2=dirt;f=Math.max(bounds(1.1-dist/18),bounds(.59-road/15));
         l=.88+k*.085;R=.84+.1*k;G=.98;B=1.22+.17*Math.sin(x/124);
         // 斑驳岩层在干燥地面渐入，保留完整的沙岸，不把水色盖上石台。
         accent=bounds((1.42-Math.min(heat,cliff))*.96)*bounds((dist-10)/37);
         l=l*(1-f)+(1.08+.12*bounds((18-dist)/15))*f;
         R=R*(1-f)+1.13*f;G=G*(1-f)+1.02*f;B=B*(1-f)+.9*f;
         if(dist<1.5)l*=.73+.18*dist;
       }
       const a=get(t1,xx,yy),b=get(t2,xx+95,yy+37),j=jitter*8+noise*1.1,A=t1.px,C=t2.px;
       let red=(A[a]*(1-f)+C[b]*f)*l*R,green=(A[a+1]*(1-f)+C[b+1]*f)*l*G,blue=(A[a+2]*(1-f)+C[b+2]*f)*l*B;
       if(accent>0){
         const f=x<766,mat=f?lava:rock,q=get(mat,xx,yy),cold=mat.px;
         red+=(cold[q]*(f?1.28:1.24)-red)*accent;
         green+=(cold[q+1]*(f?1.08:1.19)-green)*accent;
         blue+=(cold[q+2]*(f?1.03:1.28)-blue)*accent;
       }
       d[p++]=red+j;d[p++]=green+j;d[p++]=blue+j;
       d[p++]=255
     }
   }
   ctx.putImageData(out,0,row*tile)
 }
}
// 以真实的地标像素覆盖战斗场。只取原地表上岩面和水波的明暗，保留地标自己的色彩和光向。
async function place(ctx,file,x,y,w,h){
 const artImg=await art(file),v=buf(w*m,h*m),c=v.getContext('2d');
 c.imageSmoothingQuality='high';c.drawImage(artImg,0,0,v.width,v.height);
 const out=c.getImageData(0,0,v.width,v.height),d=out.data;
 const dry=file==='art/fire'||file==='art/twins',pool=file==='art/hydra';
 const groundPx=ctx.getImageData(x*m,y*m,v.width,v.height).data;
 const lum=new Float32Array(v.width*v.height);
 for(let p=0;p<lum.length;p++)lum[p]=(d[p*4]+d[p*4+1]*2+d[p*4+2])*.25;
 const stride=v.width;
 for(let j=0;j<v.height;j++)for(let i=0;i<v.width;i++){
   const a=i/v.width,b=j/v.height,p=j*stride+i,q=p*4;
   if(dry&&wet(x+w*a,y+h*b)<0)throw Error('干地地标不能覆盖溪水 '+file);
   // 两侧和下沿沿天然岩脉断续过渡，让石台的接缝从外圈延伸进来。
   // 瀑壁两侧的龙首要保持实色；仅在外沿接山，水下潭纹仍渐隐到原河床。
   const side=pool?6+15*bounds((.53-b)/.16):6;
   const border=Math.min(a*side,(1-a)*side,b*(pool?17:10),(1-b)*(dry?3.35:4.4));
   const warp=.058*Math.sin(i*.025+j*.044)+.047*Math.sin(j*.012-i*.032)+
     (dry?.12*Math.sin(i*.012+j*.017)+.064*Math.sin(i*.04-j*.029):0);
   const k=bounds(border+Math.min(1,border)*warp);
   d[q+3]=255*k*k*(3-2*k);
   if(i<6||i>=stride-6||j<6||j>=v.height-6)continue;
   // 相邻一个及五个像素分别对应轮廓与岩片。只增强明度，高反差物件限制增量以免白边。
   const edge=lum[p]-.25*(lum[p-1]+lum[p+1]+lum[p-stride]+lum[p+stride]);
   const ridge=lum[p]-.25*(lum[p-5]+lum[p+5]+lum[p-5*stride]+lum[p+5*stride]);
   const g=q+1;
   const grain=groundPx[g]-.25*(groundPx[g-20]+groundPx[g+20]+groundPx[g-20*stride]+groundPx[g+20*stride]);
   const floor=bounds((b-.25)*6);
   const relief=Math.max(-13,Math.min(13,edge*1.06+ridge*.46))+
     Math.max(-9,Math.min(9,grain))*(dry?.76:pool?.45:.15)*floor;
   d[q]+=relief;d[q+1]+=relief;d[q+2]+=relief
 }
 c.putImageData(out,0,0);ctx.drawImage(v,x,y,w,h)
}
// 沿裸岩纹理落几片风化石屑与细裂隙。巢前的预警和角色脚下保持明净。
function weather(ctx){
 let seed=73;
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 // 不把暗影画成独立的黑点。石屑朝同一侧受光，越小越贴地。
 function flake(x,y,size,warm){
   const t=.4+r()*.34,cut=r()*.55;
   ctx.save();ctx.translate(x,y);ctx.scale(size,size*t);ctx.rotate((r()-.5)*.68);
   ctx.fillStyle='#1c151952';ctx.beginPath();ctx.ellipse(.16,.26,1.22,.87,0,0,2*Math.PI);ctx.fill();
   ctx.fillStyle=warm?'#543838':'#655e5c';
   ctx.beginPath();ctx.moveTo(-1,.1);ctx.lineTo(-.52,-.83);ctx.lineTo(.38,-1.05);
   ctx.lineTo(1,-.19);ctx.lineTo(.66,.53);ctx.lineTo(-.24,.72);ctx.closePath();ctx.fill();
   ctx.fillStyle=warm?(r()<.34?'#aa6544':'#896051'):(r()<.46?'#b1a998':'#99989a');
   ctx.beginPath();ctx.moveTo(-.94,.05);ctx.lineTo(-.48,-.87);ctx.lineTo(.31,-1.03);
   ctx.lineTo(.82,-.2);ctx.lineTo(.05+cut,.12);ctx.lineTo(-.32,.33);ctx.fill();
   ctx.strokeStyle=warm?'#ffd7a279':'#fffbdf9e';ctx.lineWidth=.23;
   ctx.beginPath();ctx.moveTo(-.87,-.1);ctx.lineTo(-.43,-.8);ctx.lineTo(.25,-.94);ctx.stroke();
   ctx.restore()
 }
 function crack(x,y,v,n,branch,warm){
   const points=[[x,y]];
   for(let i=0;i<n;i++){
     const a=v+(r()-.5)*1.43,step=1.2+r()*3.9;
     x+=step*Math.cos(a);y+=step*Math.sin(a)*.65;
     points.push([x,y]);
     if(branch&&i>2&&i<n-1&&r()<.19)crack(x,y,a+(r()<.5?-1:1)*1.14,3+Math.floor(r()*5),false,warm);
   }
   const k=branch?.28:.14;
   for(const [color,d,w] of [[warm?'#fec28850':'#ffffd55a',.29,k],['#251d2279',0,k]]){
     ctx.beginPath();
     points.forEach(([a,b],i)=>ctx[i?'lineTo':'moveTo'](a,b+d));
     ctx.lineWidth=w;ctx.strokeStyle=color;ctx.stroke()
   }
 }
 ctx.save();ctx.lineJoin=ctx.lineCap='round';
 for(const [name,x,y,w,h] of paint){
   if(name==='hydra'){
     // 潭中青铜纹样在水下。以断续的波峰连接外围河面，中心仅留零星反光。
     for(let i=0;i<275;i++){
       const a=x+w*(.03+.94*r()),b=y+h*(.33+.66*r());
       if(wet(a,b)>-10)continue;
       const outer=Math.hypot((a-766)/90,(b-192)/45);
       if(outer<1.04&&r()<.74)continue;
       ctx.globalAlpha=.28+r()*.48;
       const length=1.35+r()**2*7;
       for(let j=0;j<2+r()*2;j++){
         const u=a+j*1.6+(r()-.5)*length,d=b+j*.87,v=length*(.54+r()*.46);
         ctx.strokeStyle=j?'#5dcac07a':'#b6f6dcad';ctx.lineWidth=.13+r()*.19;
         ctx.beginPath();ctx.moveTo(u-v*.46,d+.17);ctx.quadraticCurveTo(u,d-.31,u+v*.54,d);ctx.stroke()
       }
       ctx.globalAlpha=1
     }
     continue
   }
   if(name!=='twins'&&name!=='fire')continue;
   const warm=name==='fire';
   for(let i=0;i<136;i++){
     const k=r(),t=.34+r()*.72,a=x+(.02+k*.96)*w,b=y+h*t;
     if(wet(a,b)<16)continue;
     const clear=Math.hypot((k-.5)*4,(t-.58)*4)<.88;
     if(clear&&r()<.52)continue;
     if(i%6===0&&!clear)crack(a,b,(r()-.5)*1.42+(k>.5?Math.PI:0),5+Math.floor(r()*7),true,warm);
     const slope=(r()-.5)*.78,span=4+r()*13;
     for(let j=0;j<10;j++){
       const dx=(r()+r()-1)*span,u=a+dx,v=b+(r()+r()-1)*4+slope*dx;
       if(wet(u,v)<6)continue;
       flake(u,v,(.17+r()**3*1.46)*(clear?.56:1),warm)
     }
     // 火巢边散落冷却的炭片和几点残火，暖色控制在枯枝大小，不与预警争色。
     if(warm&&!clear&&i%3===1){
       ctx.save();ctx.translate(a,b);ctx.rotate(slope);
       for(let j=0;j<4;j++){
         const u=r()*9-4,v=r()*3,h=.24+r()*.51;
         ctx.fillStyle='#35262998';ctx.fillRect(u,v,h*4.5,h);
         ctx.fillStyle=j?'#dc814593':'#ffc366d6';ctx.fillRect(u,v,h*1.88,h*.65)
       }
       ctx.restore()
     }
   }
 }
 // 余烬坡的层理顺着风吹向坡顶。坡面延用巢边的炭屑和石片，枯草只长在土层间隙。
 for(let i=0;i<820;i++){
   const x=24+r()*456,y=70+r()*380;
   const heat=((x-225)/247)**2+((y-295)/182)**2;
   if(heat>1.05||wet(x,y)<20||x>100&&x<431&&y>264&&y<418)continue;
   if(i%8===0)crack(x,y,-.62+r()*.26,6+Math.floor(r()*6),true,true);
   for(let j=0;j<12;j++){
     const dx=(r()+r()-1)*13;
     flake(x+dx,y-dx*.42+(r()+r()-1)*3,.2+r()**3*(j?1.33:2.7),true)
   }
   if(i%5!==0)continue;
   ctx.save();ctx.translate(x,y);ctx.scale(.59+r()*.68,.57+r()*.54);
   ctx.fillStyle='#29191670';ctx.beginPath();ctx.ellipse(0,.09,3.3,.76,-.12,0,2*Math.PI);ctx.fill();
   for(let j=0;j<13;j++){
     const dx=(r()-.5)*7,h=1.1+r()*4.3,base=dx*.38;
     ctx.fillStyle=['#311f1b','#66402b','#925633','#c88a46','#ffc581'][j%5];
     ctx.beginPath();ctx.moveTo(base-.25,0);ctx.quadraticCurveTo(base-.1,-h*.7,dx+1,-h);
     ctx.quadraticCurveTo(base+.3,-h*.68,base+.27,-.1);ctx.fill()
   }
   ctx.restore()
 }
 ctx.restore()
}
// 边界林带和瀑布背后的第二排也在战斗镜头内。谷底缺土时只留岩脊，
// 不能靠前一棵树或瀑布半透明的边缘去遮树根。只替换原位置，不重抽随机数。
function bankType(t,x,y,w){
 if(t>2||y>H+w*.15||x< -w*.3||x>W+w*.3)return t;
 const r=w*[.166,.13,.29][t];
 for(const dx of [-r,0,r])for(const dy of [-w*.08,0,w*.08]){
   if(wet(x+dx,y+dy)<0)return t===2||w>48?4:5
 }
 return t
}
function scatter(ctx,sheet){
 function plant(t,x,y,w,flip=false,alpha=1){
   // 山口斜边的法线会把外侧的陪景推回瀑口。这里把出水口留给石雕原画。
   if(w>=26&&x>601&&x<935&&y<157)return;
   // 草丛的随机偏移也可能跨过岸线。按最终落点过滤，保留浅滩香蒲和水生植被。
   if(t>=7&&t<=10&&wet(x,y)<0)return;
   // 火烧过的坡地让出焦土，崖石上只在风化缝中留些耐旱植物。
   if((t>=7||t===5&&w<8)&&wet(x,y)>12){
     const rim=Math.sin(x*.14+y*.09)*.092+Math.sin(y*.21-x*.055)*.076;
     const heat=((x-225)/243)**2+((y-295)/179)**2+rim;
     const cliff=((x-1248)/211)**2+((y-287)/144)**2-rim;
     if((heat<.96&&t!==11)||(cliff<.91&&t!==11&&t!==10))return;
     if(Math.min(heat,cliff)<1.2)alpha*=.74
   }
   const a=rect[t],h=w*a[3]/a[2];
   ctx.save();ctx.translate(x,y);if(flip)ctx.scale(-1,1);
   if(w<16)oval(.12*w,.016*w,w*.44,w*.11,'#211b183d');
   if(w>=26&&wet(x,y)<-2){
     // 和前景礁石一样保留半透明水下石脚，打破岸边石阵笔直的底边。
     ctx.globalAlpha=.32;ctx.drawImage(sheet,...a,-w/2,-h*.9,w,h);
     const wave=u=>.54*Math.sin(x+u*1.3)+.29*Math.cos(u*.82)-4*(u/w)**2;
     ctx.beginPath();ctx.moveTo(-w/2,-h);
     for(let j=-24;j<=24;j++)ctx.lineTo(w*j/48,wave(w*j/48));
     ctx.lineTo(w/2,-h);ctx.closePath();ctx.clip()
   }
   ctx.globalAlpha=alpha;ctx.drawImage(sheet,...a,-w/2,-h*.9,w,h);ctx.restore()
 }
 function oval(x,y,a,b,fill){
   ctx.fillStyle=fill;ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fill()
 }
 const flora=[];
 for(let i=0;i<16700;i++){
   const x=rnd()*W,y=rnd()*H,water=wet(x,y),edge=Math.abs(water);
   if(nearLandmark(x,y,1))continue;
   if(water< -8){
     if(rnd()<.085){
       const z=.9+rnd()*2.7;
       // 荷叶有缺口、叶脉与浮在水线上的反光。莲花中心留出花蕊。
       const angle=x*.37+y*.51,flower=rnd()<.21;
       // 石雕背后的深潭属于烘焙远景，浮叶不能盖在崖壁上。
       if(y<148&&x>545&&x<977)continue;
       ctx.save();ctx.translate(x,y);ctx.scale(z*1.25,z*.77);
       oval(.06,.14,1.08,1.07,'#083e49b3');
       ctx.beginPath();ctx.arc(0,0,1.25,.22,2.6);
       ctx.strokeStyle='#b6eee199';ctx.lineWidth=.066;ctx.stroke();
       const g=ctx.createLinearGradient(.28,1,-.35,-.92);
       g.addColorStop(0,'#2a5835');g.addColorStop(.53,'#688e38');g.addColorStop(1,'#abc656');
       ctx.rotate(angle);ctx.beginPath();ctx.moveTo(.05,0);ctx.arc(0,0,1,.15,6.1);
       ctx.closePath();ctx.fillStyle=g;ctx.fill();ctx.lineWidth=.062;ctx.strokeStyle='#304d2e';ctx.stroke();
       for(let k=1;k<=8;k++){
         ctx.rotate(Math.PI/4);ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(.5,-.09,.93,0);
         ctx.strokeStyle='#d5e68570';ctx.lineWidth=.038;ctx.stroke()
       }
       ctx.restore();
       if(flower){
         ctx.save();ctx.translate(x,y-.4);ctx.scale(.9,.68);ctx.fillStyle='#fff6da';ctx.strokeStyle='#a69163';ctx.lineWidth=.14;
         for(let j=-3;j<4;j++){
           ctx.save();ctx.rotate(j*.42);ctx.beginPath();ctx.moveTo(0,0);
           ctx.quadraticCurveTo(-1,-1.18,0,-2.69);ctx.quadraticCurveTo(.95,-1.27,0,0);ctx.fill();ctx.stroke();ctx.restore()
         }
         oval(0,-.68,.68,.47,'#e7a72e');ctx.restore()
       }
     }
   }else if(water>-2&&water<12&&rnd()<.84){
     const k=rnd();flora.push([k<.39?11:k<.8?5:10,x,y,4+rnd()**1.5*(k<.39?20:13),rnd()<.5]);
   }else if(water>0&&rnd()<.29){
     const k=rnd(),forest=x>437||y>485;
     if(k<.55&&forest)flora.push([[7,8,9,10,11][Math.floor(rnd()*5)],x,y,4+rnd()**2*9,rnd()<.5]);
     else if(k<.69)flora.push([5,x,y,2+rnd()*5,rnd()<.5]);
     else{
       for(let j=0;j<2+rnd()*4;j++){
         const a=x+rnd()*6,b=y+rnd()*4,r=.36+rnd()*1.24;
         if(((a-225)/245)**2+((b-295)/180)**2<.98)continue;
         oval(a,b+.31,r,r*.53,'#30271b51');oval(a,b,r,r*.49,'#dfcba977')
       }
     }
   }
 }
 for(const p of props){
   if(p.wet){
     // 岩脚的投影没在水下，退到石后的短波纹和前沿反光不能漂成一圈光标。
     ctx.save();ctx.translate(p.x,p.y);ctx.scale(p.rx,p.ry);
     const shadow=ctx.createRadialGradient(0,.1,.2,0,.1,1.53);
     shadow.addColorStop(0,'#092d34c2');shadow.addColorStop(.68,'#10454b72');shadow.addColorStop(1,'#10454b00');
     oval(0,.1,1.55,1.55,shadow);ctx.restore();
     for(let k=0;k<5;k++){
       const a=k*1.31+p.y*.7,X=p.x+Math.cos(a)*p.rx*1.1,Y=p.y+Math.sin(a)*p.ry*.89;
       oval(X,Y,1.4,.9,'#123d4283');oval(X-.15,Y-.36,1.17,.63,'#58938a8c')
     }
   }else oval(p.x,p.y,p.w*.36,p.w*.083,'#161d184a');
   // 保留原来的随机序列，避免调整一处让全图的地被换位。
   for(let k=0;k<5;k++){
     const plant=[k%2?8:10,p.x+(rnd()-.5)*p.w*.96,p.y+3*rnd(),5+rnd()*7,rnd()<.5];
     if(!p.wet&&wet(plant[1],plant[2])>=0)flora.push(plant)
   }
 }
 for(let i=0;i<edge.length;i++){
   const [x,y]=edge[i],[a,b]=edge[(i+1)%edge.length],len=Math.hypot(a-x,b-y);
   for(let j=0;j<len;j+=9+rnd()*11){
     const dx=x+(a-x)*j/len,dy=y+(b-y)*j/len;
     if(dx>600&&dx<932&&dy<160){
       // 九首石雕上沿接林冠，避免横排岩石截断龙首。
       continue
     }
     for(let k=0;k<2;k++){
       const t=k?(i%3):(rnd()<.62?4:5),w=26+rnd()*42,h=w*rect[t][3]/rect[t][2];
       const [px,py]=require('../palace/fringe.cjs').bank(dx,dy,a-x,b-y,w,h,.9,k*19);
       flora.push([bankType(t,px,py,w),px,py,w,rnd()<.5])
     }
   }
 }
 // 河岸细碎石与沉积物分组放置，每一簇仅用相邻的自然材质。
 for(let i=0;i<7500;i++){
   const x=rnd()*W,y=rnd()*H,d=wet(x,y);
   if(nearLandmark(x,y,1)||d<-.15||d>27)continue;
   for(let j=0;j<6;j++){
     const a=x+rnd()*8-4,b=y+rnd()*5-2,z=.43+rnd()*1.65;
     const sub=wet(a,b)<0;
     oval(a,b+.44,z,z*.59,sub?'#24514977':'#372d1b88');
     oval(a,b,z,z*.56,sub?'#6a998eae':'#ad9779');
     oval(a-.29,b-.36,z*.72,z*.31,sub?'#adcdc690':'#ead9ae')
   }
 }
 for(let i=0;i<1600;i++){
   const x=rnd()*W,y=rnd()*H;
   if(nearLandmark(x,y,0)||wet(x,y)<10)continue;
   const t=rnd()<.54?10:rnd()<.63?8:9;
   for(let k=0;k<3;k++)flora.push([t,x+(rnd()-.5)*23,y+(rnd()-.5)*7,3+rnd()*6,rnd()<.5])
 }
 flora.sort((a,b)=>a[2]-b[2]).forEach(p=>plant(...p))
}
async function bake(){
 fs.mkdirSync(dest,{recursive:true});
 const canvas=buf(W*m,H*m),c=canvas.getContext('2d'),sheet=await art('../../art/land/grove');
 await field(c); c.scale(m,m);

 // 瀑布背后的岩层先画，让石雕和出水口压住山脚。
 for(let i=0;i<24;i++){
   const size=52+Math.sin(3.4*i)*11,left=565+i*15,foot=125+Math.cos(i)*10;
   const height=size*rect[4][3]/rect[4][2];
   c.drawImage(sheet,...rect[4],left,foot-height,size,height);
 }
 for(const [name,...a] of paint)await place(c,'art/'+name,...a);
 weather(c);scatter(c,sheet);
 await require('../palace/fringe.cjs')(c,dest);
 const part=buf(tile,tile),p=part.getContext('2d');
 let bytes=0;
 for(let j=0;j<6;j++)for(let i=0;i<9;i++){
   p.drawImage(canvas,i*tile,j*tile,tile,tile,0,0,tile,tile);
   const data=part.toBuffer('image/webp',90);bytes+=data.length;
   fs.writeFileSync(path.join(dest,i+'-'+j+'.webp'),data)
 }
 for(const a of props){const r=rect[a.t];c.save();c.translate(a.x,a.y);if(a.flip)c.scale(-1,1);c.drawImage(sheet,...r,-a.w/2,-a.h*.9,a.w,a.h);c.restore()}
 const mini=buf(W,H);mini.getContext('2d').drawImage(canvas,0,0,W,H);
 fs.writeFileSync(path.join(dest,'flat.webp'),mini.toBuffer('image/webp',92));
 console.log('凶水泽地形烘焙完成',W*m,H*m,'54 块',bytes,'字节')
}
if(require.main===module)bake().catch(e=>{console.error(e);process.exitCode=1});
module.exports={bankType};
