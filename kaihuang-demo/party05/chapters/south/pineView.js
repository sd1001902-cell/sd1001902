/* 地表按视口流式载入，按地图选择各自的图集和切片。树干与建筑按脚点排序。 */
const PineView=(()=>{
 const root='art/pine/', cache=new Map(), tileCache=new Map();
 let P=PineLayout,zone='pine',required=['flat','house','tree','prop','groves'];
 let cols=6,rows=4,regional=false,snags=[];
 const tinted=new Set(['tree','prop','house','waste','sun','bell','peach']);
 const PI2=2*Math.PI;
 let tick=0,prevTick=0;
 function pic(key){
   let a=cache.get(key);
   if(a)return ChapterArt.background(a,a.khFile);
   const tile=key.startsWith('flat')||/^p\d+-\d+(?:-open)?$/.test(key);
   if(MeteorAtlas[key]){a=new Image();a.khFile='art/meteor/'+key+'.webp';cache.set(key,a);return ChapterArt.background(a,a.khFile)}
   const prefix=regional&&tinted.has(key)?zone+'-':'';
   a=new Image();a.decoding='async';
   a.khFile=(tile?'art/'+zone+'/':root+prefix)+key+'.webp';
   cache.set(key,a);return ChapterArt.background(a,a.khFile,key==='flat')
 }
 function res(i,j){
   const alt=zone==='hollow'&&HollowLand.open&&i>=1&&i<=4&&j>=1&&j<=2;
   const key='p'+i+'-'+j+(alt?'-open':'');
   let node=tileCache.get(key);
   if(!node){node={key,i,j,img:pic(key)};tileCache.set(key,node)}
   node.tick=tick;return pic(key)
 }
 const valid=img=>img&&img.complete!==false&&img.naturalWidth>0;
 function prime(p,z=zone){
   if(z!==zone){
     clear();zone=z;P=z==='hollow'?HollowLand.layout:SouthLayouts.get(z,DT.maps[z].points);
     cols=DT.maps[z].w/256;rows=DT.maps[z].h/256;
     regional=z==='hollow'||z==='waste'||z==='sun'||z==='bell';
     snags=z==='waste'?P.objects.filter(o=>o.t==='wild'&&o.id===3||o.t==='rim'&&(o.id===3||o.id===5)):[];
     required=['flat',...new Set(P.objects.map(o=>o.t))]
   }
   DArt.preload(zone);
   for(let s of required)pic(s);
   if(p)for(let j=Math.max(0,Math.floor((p.y-124)/256));j<=Math.min(rows-1,Math.floor((p.y+104)/256));j++)
         for(let i=Math.max(0,Math.floor((p.x-236)/256));i<=Math.min(cols-1,Math.floor((p.x+236)/256));i++)res(i,j)
 }
 function ready(z=zone){prime(null,z);return valid(pic('flat'))}
 function percent(){return Math.floor(100*required.filter(k=>valid(pic(k))).length/required.length)}
 function clear(){tileCache.clear();cache.clear();fades=new WeakMap();group=null}
 // 沿用本图原画与异步缓存。只给低矮、可跨过的地面碎景取材，实体仍走 objects。
 function wayside(c,key,width){
   const split=key.search(/\d/),sheet=key.slice(0,split),id=Number(key.slice(split));
   const atlas=MeteorAtlas[sheet]||PineAtlas[sheet],box=atlas?.[id];
   if(!box)return;
   const img=pic(sheet);if(!valid(img))return;
   const [u,v,sw,sh]=box,h=width*sh/sw;
   c.drawImage(img,u,v,sw,sh,-width/2,-h,width,h)
 }
 function land(c,x,y,w,h){
   tick++;
   const lx=Math.max(0,Math.floor(x/256)),rx=Math.min(cols-1,Math.floor((x+w)/256)),ty=Math.max(0,Math.floor(y/256)),by=Math.min(rows-1,Math.floor((y+h)/256));
   const alt=zone==='hollow'&&HollowLand.open&&pic('flat-open');
   const flat=valid(alt)?alt:pic('flat');
   const m=c.getTransform(),sx=m.a,sy=m.d,ox=m.e,oy=m.f;
   // 在设备整像素上拼地块，不让运动中出现半透明细缝。
   c.save();c.setTransform(1,0,0,1,0,0);
   let missed=false;
   for(let j=ty;j<=by;j++)for(let i=lx;i<=rx;i++){
     const img=res(i,j),l=i*256-(i?0:96),r=(i+1)*256+(i===cols-1?96:0),t=j*256-(j?0:96),b=(j+1)*256+(j===rows-1?96:0);
     const left=Math.round(l*sx+ox),right=Math.round(r*sx+ox),top=Math.round(t*sy+oy),bottom=Math.round(b*sy+oy);
     if(valid(img))c.drawImage(img,left,top,right-left,bottom-top);
     else {
       missed=true;
       const u=flat.naturalWidth/cols,v=flat.naturalHeight/rows;
       const x0=Math.round(i*256*sx+ox),y0=Math.round(j*256*sy+oy);
       const x1=Math.round((i+1)*256*sx+ox),y1=Math.round((j+1)*256*sy+oy);
       c.drawImage(flat,i*u,j*v,u,v,x0,y0,x1-x0,y1-y0);
       // 高清切片在途时，仅给视口露出的外缘补色，坐标仍按原切片的地面边界计算。
       if(regional&&(left!==x0||right!==x1||top!==y0||bottom!==y1)){
         const l=left<x0&&x<0,r=right>x1&&x+w>cols*256;
         const t=top<y0&&y<0,b=bottom>y1&&y+h>rows*256;
         if(l||r)c.drawImage(flat,l?0:flat.naturalWidth-1,j*v,1,v,l?left:x1,y0,l?x0-left:right-x1,y1-y0);
         if(t||b)c.drawImage(flat,i*u,t?0:flat.naturalHeight-1,u,1,x0,t?top:y1,x1-x0,t?y0-top:bottom-y1);
         if((l||r)&&(t||b))c.drawImage(flat,l?0:flat.naturalWidth-1,t?0:flat.naturalHeight-1,1,1,l?left:x1,t?top:y1,l?x0-left:right-x1,t?y0-top:bottom-y1)
       }
     }
   }
   c.restore();
   if(typeof khEco!=='undefined'&&typeof G!=='undefined'&&G?.pine?.zone===zone)
     khEco.get('field14')?.ground?.(c,G,x,y,x+w,y+h,wayside);
   if(!missed&&tick-prevTick>6){
    prevTick=tick;
    // 骑行时把预取窗口移向实际移动方向，停步后恢复四周预取，缓存上限不变。
    const d=typeof G!=='undefined'&&G?.pine?.zone===zone?G.pine:null;
    const ahead=d?.p.moving?(d.ride?97:51):0;
    const dx=ahead*(d?.p.dirX||0),dy=ahead*(d?.p.dirY||0);
    const X=x-47+dx,Y=y-47+dy;
    for(let j=Math.max(0,Math.floor(Y/256));j<=Math.min(rows-1,Math.floor((y+h+47+dy)/256));j++)
    for(let i=Math.max(0,Math.floor(X/256));i<=Math.min(cols-1,Math.floor((x+w+47+dx)/256));i++)res(i,j)
   }
   if(tileCache.size>11)for(const a of [...tileCache.values()].sort((a,b)=>a.tick-b.tick)){
    if(a.tick===tick||tileCache.size<=11)break;
    cache.delete(a.key);tileCache.delete(a.key)
   }
 }
 const wheelState=new WeakMap();
 function wheel(c,d){
    const t=d.t, stage=d.state.story.i;
    let run=wheelState.get(d);
    if(!run){run={stage,release:stage>2?t-3:null};wheelState.set(d,run)}
    if(run.stage<=2&&stage>2)run.release=t;
    run.stage=stage;
    const progress=Math.min(1,Math.max(0,(t-(run.release??t))/2.6));
    const angle=stage<=2?.018*Math.sin(4*t):stage<20?Math.PI*progress*(2-progress):t*.57;
    const active=stage>=20||(stage>2&&progress<1);
    // 水车面朝右前方，沿斜轴旋转。叶片分别经过水线，飞溅朝下游。
    c.save();c.translate(683.6,460.6);c.scale(.68,1);
    const ring=(r,a,w)=>{c.beginPath();c.arc(0,0,r,0,PI2);c.strokeStyle=a;c.lineWidth=w;c.stroke()};
    const dot=(x,y,r,col)=>{c.beginPath();c.arc(x,y,r,0,PI2);c.fillStyle=col;c.fill()};
    dot(0,0,32.8,'#402418');dot(0,0,28.2,'#271b19');
    c.rotate(angle);
    for(let i=0;i<12;i++){
      c.rotate(PI2/12);
      c.fillStyle='#87461d';c.fillRect(4,-2,26,4);
      c.fillStyle='#ebb366';c.fillRect(6,-1.65,23,.88);
      c.fillStyle='#b16a32';c.fillRect(28,-7,4,14);
      c.fillStyle='#e7ad64';c.fillRect(31,-7,1,13);
      dot(30.1,0,.92,'#442518');
    }
    ring(26,'#bd753d',2.3);ring(28,'#623324',.85);ring(27,'#fdcb79',.65);
    dot(0,0,8,'#986036');ring(7.5,'#edb85e',1.1);dot(0,0,4.8,'#322423');dot(-1,-1,2.7,'#c99b55');c.restore();
    if(stage<=2&&d.ch.fac==='seal'){
      c.save();c.translate(683.6,460.6);
      pulse(c,0,0,11+Math.sin(t*3)*2,'#43e5ffeb');
      c.beginPath();c.moveTo(0,-5.1);c.lineTo(3.1,0);c.lineTo(0,4.6);c.lineTo(-3.1,0);c.closePath();
      c.fillStyle='#57deef';c.fill();c.strokeStyle='#e4ffff';c.lineWidth=.9;c.stroke();c.restore()
    }
    for(let k=0;k<(active?15:3);k++){
      let r=(t*1.25+k*.178)%1;
      c.fillStyle='rgba(219,255,255,'+(1-r)*.95+')';c.beginPath();c.arc(695+Math.sin(k*13)*4+r*(6+k),495-10*Math.sin(Math.PI*r)+r*8,.8+.42*Math.cos(k),0,PI2);c.fill()
    }
 }
 // 风痕跟随世界坐标，不跟随屏幕。只遍历视口内的风带，角色、施法提示始终画在上面。
 function ash(c,d,x,y,w,h){
    if(d.weak||d.nativeArt?.battle)return;
    const t=d.t;
    c.save();c.lineCap='round';c.strokeStyle='#e4ded1';c.lineWidth=.6;
    for(let row=Math.floor(y/83)-1;row<=Math.floor((y+h)/83);row++){
      const wind=t*(34+9*Math.sin(row*5.31));
      for(let col=Math.floor((x-wind)/138)-1;col<=Math.floor((x+w-wind)/138);col++){
        const seed=17.64*col+9.2*row;
        const xx=col*138+wind+64+53*Math.sin(seed),yy=row*83+44+31*Math.cos(2.3*seed)+3*Math.sin(t*1.2+seed);
        if(xx<x-18||xx>x+w+1||yy<y-3||yy>y+h+3||Math.abs(xx-d.p.x)<20&&Math.abs(yy-d.p.y+12)<22)continue;
        const len=7+5*Math.sin(3.4*seed);
        c.globalAlpha=.3+.16*Math.cos(t*2+seed);
        c.beginPath();c.moveTo(xx,yy);c.quadraticCurveTo(xx+len*.63,yy-.9,xx+len,yy+.27);c.stroke();
        c.fillStyle='#dbd8ce';c.fillRect(xx+len+2,yy-.6,1.4,.8)
      }
    }
    // 枯树根旁偶尔扬起的一小缕浮灰。与主角重合时让出脚下范围。
    c.fillStyle='#c7bfb2';
    for(const o of snags){
      if(o.x<x-69||o.x>x+w+17||o.y<y-7||o.y>y+h+18)continue;
      // 外延地形的枯树可以在负坐标。取小数部分，重进时也让相位处于 [0,1)。
      const age=t*.107+o.x*.0091+o.y*.035,phase=age-Math.floor(age);
      if(phase>.28)continue;
      const a=phase/.28,px=o.x+37*a+5,py=o.y-4*a;
      if(Math.abs(d.p.x-px)<30&&Math.abs(d.p.y-py)<23)continue;
      const alpha=.082*Math.sin(a*Math.PI);
      for(let i=0;i<3;i++){
        c.globalAlpha=alpha*(1-.16*i);c.beginPath();
        c.ellipse(px+i*5,py-i*a*2.7,6+9*a+i,1.5+2.1*a,-.07,0,PI2);c.fill()
      }
    }
    c.restore()
 }
 function runWater(c,d,x,y,w,h){
    if(zone!=='pine'){
      if(zone==='waste'){MeteorSurface.draw(c,d,x,y,w,h,pic);ash(c,d,x,y,w,h)}
      c.save();c.lineCap='round';c.strokeStyle=zone==='waste'?'#cbdae1':regional?'#d3ebeb':'#d3fffa';
      for(const {ax,pts,ford}of P.waters)if(!ford||zone!=='waste'||d.state.story.i>=20)for(let i=1;i<pts.length;i++){
        const [l,a,r,gap]=pts[i-1],[u,b,s]=pts[i];
        if(gap||(ax?x>u+5||x+w<l-5:y>u+5||y+h<l-5))continue;
        const n=Math.ceil((u-l)/(d.weak?7:3));
        for(let j=0;j<n;j++){
          const k=(j*.61803+d.t*.055)%1, v=l+(u-l)*k;
          const m=a+(b-a)*k+Math.sin(17*j+6*i)*(r+(s-r)*k-5),xx=ax?v:m,yy=ax?m:v;
          if(xx<x-4||yy<y-4||xx>x+w+4||yy>y+h+4)continue;
          c.globalAlpha=(.38+.35*Math.sin(j+d.t*3))*(zone==='waste'?.64:1);c.lineWidth=.4+(j%4)*.17;
          c.beginPath();c.moveTo(xx-3,yy);c.quadraticCurveTo(xx,yy-.94,xx+3,yy);c.stroke()
        }
      }
      c.restore();return
    }
    if(x+w<667||x>1150)return;
    const t=d.t,step=d.weak?11:6;
    c.save();c.lineCap='round';
    for(const ps of P.streams)for(let i=1;i<ps.length;i++){
      const [l,top,r,gap]=ps[i-1],[u,v,s]=ps[i];
      if(gap||top>y+h+10||v<y-10)continue;
      for(let k=0;k<(v-top)*2/step;k++){
       const phase=((t*.42+Math.sin(i*398+k*51)*8.4+12)%1);
       const yy=top+((phase*14+13.37*k)%(v-top)),p=(yy-top)/(v-top);
       const xx=l+(u-l)*p+Math.cos(i*14+k*30)*(r+(s-r)*p-5)+Math.sin(t*2+k)*2;
       if(xx<x-8||xx>x+w+8||yy<y-8||yy>y+h+8)continue;
       c.globalAlpha=.8*Math.sin(phase*Math.PI);c.strokeStyle=k%3?'#bafff3':'white';c.lineWidth=.56+k%3*.14;
       c.beginPath();c.moveTo(xx-2,yy);c.quadraticCurveTo(xx,yy-.8,xx+1+2*(k%3),yy);c.stroke()
      }
    }
    c.restore()
 }
 function pulse(c,x,y,r,color){
    const g=c.createRadialGradient(x,y,.1,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'#ffcc4b00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
 }
 function prop(c,o,d){
    const img=pic(o.t);if(!valid(img))return;
    if(MeteorAtlas[o.t])return MeteorSurface.prop(c,o,d,img);
    const {x,y,w,h,t,id,mirror}=o;
    let [l,u,m,n]=PineAtlas[t][id];
    if(mirror){c.save();c.translate(x,y);c.scale(-1,1);c.drawImage(img,l,u,m,n,-w/2,-h,w,h);c.restore()}
    else c.drawImage(img,l,u,m,n,x-w/2,y-h,w,h);
    if(t==='house'&&id===2)wheel(c,d);
    if(t==='waste'&&id===0&&!d.weak){
      const u=x-.055*w,v=y-h*.48;
      c.save();c.globalAlpha*=.2+.09*Math.cos(d.t*1.7+x);pulse(c,u,v,w*.31,'#98c6d1');c.restore()
    }
    if(t==='bell'&&id===4&&!d.weak){
      c.save(); c.fillStyle='#d8ffffcf';for(let j=0;j<16;j++){
       let a=(j*.37+d.t*.9)%1;c.beginPath();c.arc(x+Math.sign(j%2-.5)*(a*18+20),y-35+11*a*a-9*Math.sin(a*Math.PI),.65,0,PI2);c.fill()
      }c.restore()
    }
    if(t==='sun'&&id===1&&!d.weak){
      c.save();c.fillStyle='#eadcb9';
      for(let i=0;i<29;i++){
        const s=(d.t*.16+.157*i)%1;c.globalAlpha=.55*Math.sin(Math.PI*s);c.beginPath();
        c.ellipse(x+Math.cos(i*4.42)*w*.38+Math.sin(d.t+i)*12,y-h*(1-s)*.77,1.4,.7,s*7,0,PI2);c.fill()
      }
      c.restore()
    }
    if(!d.weak){
      if(t==='prop'&&id===3)pulse(c,x+6,y-25,8+Math.sin(d.t*4+y),'#ffe98fba');
      if(t==='prop'&&id===11)pulse(c,x,y-h*.4,16+Math.sin(d.t*2+y)*4,'#b3ffff80');
      if(t==='house'&&(id===5||id===2))for(let j=0;j<5;j++){
        const r=(d.t*.27+j*.2)%1;
        c.beginPath();c.arc(x+(id===5?.18:-.01)*w+14*r+Math.sin(d.t*1.7+r*7)*r*3,y-h*(id===5?.96:.94)-r*32,1.5+r*6,0,PI2);
        c.fillStyle='rgba(241,244,239,'+(.42*(1-r))+')';c.fill()
      }
    }
 }
 // 只查角色脚下到头顶的实际纹理，排除屋檐两侧的空白和相邻建筑。
 // 图集轮廓在打包前提取。逐帧既不读像素，也不在人物周围挖洞。
 let fades=new WeakMap(),group=null;
 function covers(o,a,riding){
    if(!a||a.y>=o.y||a.y<o.y-o.h-1||Math.abs(a.x-o.x)>o.w*.5+(riding?15:8))return false;
    const bits=(MeteorMasks[o.t]||PineMasks[o.t])[o.id],sx=64/o.w*(o.mirror?-1:1),sy=64/o.h;
    const cx=32+(a.x-o.x)*sx,cy=64+(a.y-o.y)*sy;
    let hit=0;
    for(let j=0;j<=(riding?36:27);j+=3){
       const v=Math.floor(cy-j*sy);
       if(v<0)break;
       if(v>=64)continue;
       const wide=riding&&j<18?15:j<6?6:8;
       for(let dx=-wide;dx<=wide;dx+=wide/2){
          const u=Math.floor(cx+dx*sx);
          if(u>=0&&u<64&&(bits[v*2+(u>>>5)]&(1<<(u&31)))&&(dx===0||++hit>=2))return true
       }
    }
    return false
 }
 function opacity(state,o,hit,now,initial,limit){
    let rec=state.get(o);
    if(!hit&&!rec)return 1;
    if(!rec){rec={v:initial?1:0,t:now,last:now};state.set(o,rec)}
    if(hit)rec.last=now;
    const dt=Math.max(0,now-rec.t);rec.t=now;
    // 离开后延迟两三帧再恢复，防止树叶间隙与贴边折返导致的闪烁。
    if(hit)rec.v=Math.min(1,rec.v+dt/.115);
    else if(now-rec.last>.055)rec.v=Math.max(0,rec.v-dt/.18);
    if(!rec.v&&!hit)state.delete(o);
    return 1-(1-limit)*rec.v*rec.v*(3-2*rec.v)
 }
 function translucent(c,o,d,alpha){
    c.save();c.globalAlpha*=alpha;
    // 单图直接绘制。仅有叠画的水车、烟囱、灯光需要先合成，防止轮轴或灯芯残留。
    const composite=o.t==='house'&&(o.id===2||o.id===5&&!d.weak)||
       o.t==='prop'&&!d.weak&&(o.id===3||o.id===11);
    if(!composite)prop(c,o,d);
    else {
      const k=d.weak?2:3,l=o.x-o.w/2-9,t=o.y-o.h-42,w=Math.ceil((o.w+20)*k),h=Math.ceil((o.h+52)*k);
      if(!group){group=document.createElement('canvas');group.width=552;group.height=564}
      const g=group.getContext('2d');
      g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);
      g.setTransform(k,0,0,k,-l*k,-t*k);prop(g,o,d);
      c.drawImage(group,0,0,w,h,l,t,w/k,h/k)
    }
    c.restore()
 }
 function objects(c,d,f,x,y,w,h){
    let state=fades.get(d);
    const first=!state;
    if(first){state=new Map();fades.set(d,state)}
    const target=f.target?.hp>0?f.target:null;
    const ally=f.units?.find(a=>a.villager&&a.ally&&a.hp>0);
    for(const o of P.objects){
      if(o.y<y-10||o.y-o.h>y+h+36||o.x+o.w*.5<x||o.x-o.w*.5>x+w){state.delete(o);continue}
      if(o.foot||o.h<18){prop(c,o,d);continue}
      const hit=covers(o,d.p,d.ride)||covers(o,target,false)||covers(o,ally,false);
      const a=opacity(state,o,hit,d.t,first,o.t==='house'?.29:o.t==='tree'?.28:.32);
      if(a===1)prop(c,o,d);else translucent(c,o,d,a)
    }
 }
 function wade(c,d,a){
    if(zone==='waste'&&d.state.story.i<20||!P.shallow(a.x,a.y)||a===d.p&&d.ride)return;
    const t=d.t,s=a.moving,amp=s?1:.45;
    c.save();c.translate(a.x,a.y);c.lineCap='round';
    c.fillStyle=zone==='waste'?'#a2b7bf55':'#76ddd858';c.beginPath();c.ellipse(0,-.5,8.5,2.4,0,0,PI2);c.fill();
    for(let i=0;i<(s?2:1);i++){
       let p=(t*(s?1.75:.68)+i*.5)%1,r=5.5+p*8;
       c.strokeStyle='rgba(217,255,255,'+amp*(1-p)+')';c.lineWidth=.86;
       c.beginPath();c.ellipse(0,0,r,r*.34,0,-.35,3.7);c.stroke()
    }
    if(s&&!d.weak)for(let i=0;i<5;i++){
       const p=(t*2.43+i*.37)%1;
       c.beginPath();c.arc((3+6*p)*(i%2?1:-1),-Math.sin(p*Math.PI)*(3+i*.8),.72-p*.35,0,PI2);
       c.fillStyle='#e2fffece';c.fill()
    }
    c.restore()
 }
 return {prime,percent,ready,land,runWater,objects,wade,covers,clear}
})();
