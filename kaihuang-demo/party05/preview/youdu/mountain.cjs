'use strict';
// 在独立试玩里接入幽都山地面画笔。沿用 05 的道路采样、植物脚点、地标和缓存生命周期。
module.exports=function mountain(ground){
  function swap(mark,value){
    const i=ground.indexOf(mark);
    if(i<0||i!==ground.lastIndexOf(mark))throw Error('请核对幽都山地面片段 '+mark);
    ground=ground.slice(0,i)+value+ground.slice(i+mark.length)
  }
  const result='return {k,snow,zones,lanes,plants,nav:dynamic};';
  swap(result,'if(snow)alpine.record(lanes,roads,plants);\n    '+result);
  const tile='function tile(world,i,j){';
  swap(tile,'const alpine=('+mountainPaint.toString()+')();\n  '+tile);
  const canvas='const a=checkout(tileCache,id,16,pxSide,pxSide).canvas;';
  swap(canvas,'if(world.snow)return alpine.tile(world,id,i,j);\n    '+canvas);
  const extent='u>l-463&&u<r+463&&v>t-231&&v<b+231';
  swap(extent,'(world.snow?u>l-516&&u<r+516&&v>t-265&&v<b+265:'+extent+')');
  const cutoff='p.v<t-42||p.u<l-124||p.u>r+124';
  swap(cutoff,'(world.snow?p.v<t-61||p.u<l-174||p.u>r+174:'+cutoff+')');
  const scene='c.drawImage(a.canvas,u-a.w*.5,v-a.h*.5,a.w,a.h);';
  swap(scene,scene+'\n        if(world.snow)alpine.threshold(c,p.id,u,v);');
  const roof="if(k==='s01'&&ready(IMAGES.s17)){";
  swap(roof,"if(k==='s17')alpine.sky(c,px,py,u,v);\n    if(k==='s16')alpine.pennant(c,px,py,u,v);\n    "+roof);
  const prop='const q=prop(p.t,world.snow);';
  const hero='const hero=region?null:g?.player;';
  swap(hero,hero+`
    const field=hero&&world.snow&&typeof khEco!=='undefined'?khEco.get('field23'):null;
    const actors=field?.sight?.(g);`);
  const canopy='if(ready(IMAGES.grove)){';
  swap(canopy,`if(actors?.length)c.globalAlpha=Math.min(c.globalAlpha,field.cover(actors,p));
      `+canopy);
  swap(prop,'if(world.snow&&alpine.grove(c,p)){c.restore();continue}\n        '+prop);
  const needle='b[i]=35+light*219;b[i+1]=43+light*218;b[i+2]=66+light*209;';
  swap(needle,`const evergreen=t<2?(1-highlight)*.46:0;
        b[i]=31+light*217+evergreen*(b[i]-72);
        b[i+1]=41+light*214+evergreen*(b[i+1]-58);
        b[i+2]=61+light*204+evergreen*(b[i+2]-80);`);
  return ground
};

function mountainPaint(){
  // 从原画里取雪粉、页岩、浅冰。所有取样框与 05 的 brush 共用 864 × 400 坐标。
  Object.assign(sample,{
    chip:['s16',81,326,87,40],rubble:['s05',506,334,100,66],
    low:['s16',694,97,107,48],ore:['s07',775,280,89,89],
    drift:['s01',208,283,396,63],slope:['qpass',420,171,196,53],
    grit:['qpass',240,289,132,41],skate:['qice',275,97,405,151],
    sleet:['qsnow',300,116,93,25],dusting:['s04',232,185,298,81],
    cobble:['qstreet',106,194,393,140]
  });
  // 路网是 05 已经绕开岩壁的折线。不改采样点、不重跑寻路，不消耗植物的随机数。
  const routes=new WeakMap();
  // 逻辑回归和原版自动寻路无需画布。等到第一次绘制再生成道路并分配路径。
  const species=new WeakMap();
  function record(lanes,roads,plants){
    routes.set(lanes,{roads});
    // 山壁后缘用积雪断岩，旧版同一处山石一旦被画幅压住一半，红果和树尖就像飘在空中。
    const recent=[];
    for(const p of plants){
      const {u,v,t,w}=p,n=.5+.5*Math.sin(u*.11817+v*.18417+w*.421);
      const crag=n>.65?'slab':n>.33?'spur':'ridge';
      let key=t<2?(n>.69?'pine':''):p.back?crag:
        t===4?(n>.63?'stack':crag):w<52?(n>.51?'trio':'knob'):n<.32?crag:n<.63?'berry':'knob';
      if(!key)continue;
      while(recent.length&&recent[0].v<v-175)recent.shift();
      if(recent.some(a=>species.get(a)===key&&Math.abs(u-a.u)<214)){
        key=t<2?'':w<52?'trio':key===crag?(p.back?'ridge':'knob'):crag
      }
      if(key){species.set(p,key);recent.push(p)}
    }
  }
  const sledge=new Set(['01-02','02-03','03-04','04-05','05-06','06-07','07-08',
    '08-06','03-10','10-04','01-10','10-09','11-13','13-14','16-17','17-18']);
  function survey(lanes,roads,zones){
    const bins=new Map();
    function nearest([x,y]){
      let d=Infinity,id='';
      for(const p of zones){
        const r=(x-p.x*Z)**2+(y-p.y*T)**2;
        if(r<d){d=r;id=p.id.slice(1)}
      }
      return id
    }
    const inn=zones.find(p=>p.id==='s01');
    // 松雪驿原画两端是有积雪覆盖的旧车辙。顺着画内的切线收进新雪，不另开通道。
    const ends=[[-290,60,-368,63,-442,47,-514,25,-559,21],
      [306,13,371,8,434,13,486,25,534,47]].map(a=>{
      const pts=[];
      for(let i=0;i<a.length-2;i+=2)for(let n=0;n<4;n++){
        const t=n/4;
        pts.push([inn.x*Z+a[i]+(a[i+2]-a[i])*t,inn.y*T+a[i+1]+(a[i+3]-a[i+1])*t])
      }
      return pts
    });
    for(const line of roads.concat(ends)){
      if(line.length<2)continue;
      const tail=ends.includes(line),id=nearest(line[0])+'-'+nearest(line.at(-1)),main=tail||sledge.has(id);
      const rng=random(1637+line.length*433+Math.round(line[0][0]*31));
      // 法线先还原为俯视距离，再投影回雪面，使南北方向的两条辙不挤成一条。
      const pts=line.map(([x,y],n)=>{
        const [a,b]=line[Math.max(0,n-1)],[u,v]=line[Math.min(n+1,line.length-1)];
        const angle=Math.atan2((v-b)/.62,u-a);
        return {x,y,nx:-Math.sin(angle),ny:.62*Math.cos(angle),angle:Math.atan2(v-b,u-a)}
      });
      const cells=new Set();
      for(const p of pts){
        for(let j=Math.floor((p.y-140)/side);j<=Math.floor((p.y+140)/side);j++)
          for(let i=Math.floor((p.x-140)/side);i<=Math.floor((p.x+140)/side);i++)cells.add(i+128*j);
      }
      // 切成短横断面，投影后的暗辙、积雪脊和缺口共享同一条曲线。
      const tracks=main?[new Path2D(),new Path2D(),new Path2D()]:null;
      const marks=[],piles=[];
      for(let i=1;i<pts.length;i++){
        const a=pts[i-1],b=pts[i],angle=Math.atan2((b.y-a.y)/.62,b.x-a.x);
        const phase=Math.sin(i*.21)+Math.sin(i*.57),side=phase>0?1:-1;
        if(!tail&&rng()<(main?.46:.76)){
          const d=(main?30:0)+(i%2?5:-5)+Math.sin(i*.31)*4;
          marks.push([b.x+b.nx*d,b.y+b.ny*d,angle+(rng()-.5)*.29,12+rng()*7])
        }
        if(!main)continue;
        if(rng()<.76){
          const d=side*(15+rng()*7);
          piles.push([b.x+b.nx*d,b.y+b.ny*d,angle,rng()])
        }
        for(const sign of [-1,1]){
          const hi=[],lo=[],mid=[],n=10;
          for(let k=0;k<=n;k++){
            const t=k/n,x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t;
            const nx=a.nx+(b.nx-a.nx)*t,ny=a.ny+(b.ny-a.ny)*t;
            const d=sign*(8.4+phase*.6+rng()*.85)+Math.sin((x-y)*.026);
            const width=(2.5+.59*phase+rng()*1.65)*(tail?Math.min(1,(pts.length-i-t)/6):1);
            const point=w=>[x+nx*(d+w),y+ny*(d+w)];
            hi.push(point(-width));lo.push(point(width));mid.push(point(width*.15))
          }
          function strip(path,left,right){
            path.moveTo(...left[0]);
            for(const p of left)path.lineTo(...p);
            for(let j=right.length-1;j>=0;j--)path.lineTo(...right[j]);
            path.closePath()
          }
          strip(tracks[0],hi,lo);
          strip(tracks[1],hi,mid);
          strip(tracks[2],mid,lo);
        }
      }
      const road={pts,main,tracks,marks,piles};
      for(const h of cells){
        if(!bins.has(h))bins.set(h,[]);
        bins.get(h).push(road)
      }
    }
    routes.set(lanes,{bins});
    return bins
  }

  // 雪坡以世界坐标取样。相邻地块会重画越界的同一笔，消除旧版两格一轮的重复。
  function field(c,x,y,zones){
    for(let j=Math.floor((y-230)/88);j<=Math.floor((y+side+230)/88);j++)
      for(let i=Math.floor((x-230)/141);i<=Math.floor((x+side+230)/141);i++){
        const rng=random(Math.imul(j,383923)+Math.imul(i,197173)+3481);
        const u=(i+rng()*.77)*141,v=(j+rng()*.81)*88;
        if(u<x-230||u>x+side+230||v<y-230||v>y+side+230)continue;
        const rise=Math.sin(u*.0046+v*.003)+Math.cos(v*.0081-u*.0023);
        const key=rise<-.57?'shade':rise>1.15?'white':rng()>.58?'powder':'dusting';
        const flip=rng()<.5;
        stamp(c,key,u,v,284+rng()*111,158+rng()*68,(rng()-.5)*.5,flip,.97);
        let closest='',best=1;
        for(const p of zones){
          const r=((u-p.x*Z)/812)**2+((v-p.y*T)/498)**2;
          if(r<best){best=r;closest=p.id}
        }
        const ice=closest==='s10',hot=closest==='s07'||closest==='s08',
          camp=closest==='s13'||closest==='s18',rock=closest==='s12'||closest==='s14';
        const fleck=ice?'skate':hot?'coal':camp?'cobble':rock?'grit':rise<-.4?'sleet':'drift';
        const strength=ice?.98:hot?.55:camp?.27:rock?.57:.24;
        stamp(c,fleck,u,v,175+rng()*150,ice?180:54+rng()*76,(rng()-.5)*.46,!flip,
          closest?strength*(1-best*.78):strength*.68);
      }
  }
  function trails(c,roads,x,y){
    const within=(u,v)=>u>x-140&&u<x+side+140&&v>y-140&&v<y+side+140;
    for(const {pts,main} of roads)for(let i=1;i<pts.length;i+=2){
      const {x:u,y:v,angle,nx,ny}=pts[i];
      if(!within(u,v))continue;
      const wave=Math.sin(u*.033-v*.012),size=main?98:62;
      stamp(c,'shade',u,v,147,size+wave*16,angle,wave>0,.47);
      stamp(c,'dusting',u,v,127,size*.65+wave*8,angle,wave<0,.72);
      if(wave>.16){
        const bank=(Math.sin(u*.008+v*.003)>0?1:-1)*(size*.56+wave*10);
        stamp(c,'drift',u+nx*bank,v+ny*bank,109,24,angle,false,.82)
      }
    }
    for(const {tracks,marks,piles} of roads){
      c.save();
      if(tracks){
        c.save();c.translate(0,-.6);c.fillStyle='#7389ab86';c.fill(tracks[0]);c.restore();
        c.fillStyle='#768baaba';c.fill(tracks[1]);
        c.save();c.translate(.7,1.6);c.fillStyle='#f6faffb0';c.fill(tracks[2]);c.restore()
      }
      for(const [u,v,angle,t] of piles)if(within(u,v)){
        c.save();c.translate(u,v);c.scale(1,.62);c.rotate(angle);
        snowCap(c,t,0,0,19+24*t,9+8*t);c.restore()
      }
      for(const [u,v,r,w] of marks)if(within(u,v)){
        c.save();c.translate(u,v);c.scale(1,.62);c.rotate(r-.85);
        c.globalAlpha=tracks?.46:.72;
        c.drawImage(cut('print'),-w/2,-w/2,w,w);c.restore()
      }
      c.restore()
    }
  }

  // 只取原画里的蹄印和积雪块，不把原有的整片石板或路段盖在新路上。
  const cuts={
    print:['s04',625,143,26,23],
    bank:['s08',119,279,137,45],crumb:['s08',340,341,77,29],pile:['s08',419,236,71,26]
  };
  function cut(id){
    return texture(id,()=>{
      const [key,x,y,w,h]=cuts[id],a=surface(w*2,h*2),c=a.getContext('2d');
      crop(c,key,x,y,w,h,0,0,a.width,a.height);
      const pixels=c.getImageData(0,0,a.width,a.height),b=pixels.data;
      for(let i=0;i<b.length;i+=4){
        const light=.3*b[i]+.6*b[i+1]+.1*b[i+2];
        const k=id==='print'?(180-light)/48:(light-138)/44;
        b[i+3]*=Math.max(0,Math.min(1,k))
      }
      c.putImageData(pixels,0,0);
      return a
    })
  }
  function snowCap(c,t,x,y,w,h){
    const a=cut(t<.32?'bank':t>.68?'crumb':'pile');
    c.drawImage(a,x-w*.5,y-h*.5,w,h)
  }
  // 各石院沿自己的出口续铺。木栈台和悬冰桥外仍是雪坡，避免多画一条可走的桥。
  // 每组为地面取样框、院落外缘。取样只含地表，避免复制墙体和人物。
  const yards={
    s07:['s07',255,127,286,171,
      [[-324,45],[-209,6],[238,4],[226,174],[264,205],[218,251],[163,238],[129,203],[-78,191],[-207,174]]],
    s08:['s08',273,169,360,123,
      [[-474,8],[-432,-25],[382,-68],[510,-68],[541,-32],[514,34],[469,72],[444,122],[391,174],[165,191],[123,218],[50,218],[32,256],[-89,256],[-111,221],[-178,211],[-383,161],[-453,100]]],
    s09:['s09',235,265,365,92,
      [[-469,103],[-387,75],[397,81],[445,150],[376,186],[178,203],[81,237],[-37,235],[-66,270],[-208,269],[-253,221],[-359,212],[-468,159]]],
    s12:['s12',212,160,348,96,
      [[-459,47],[-360,-36],[304,-68],[464,-29],[489,28],[433,81],[150,134],[-135,203],[-260,175],[-348,134]]],
    s13:['s13',218,224,414,113,
      [[-509,6],[-438,-22],[359,-18],[450,11],[503,14],[523,55],[477,79],[414,99],[361,139],[196,198],[65,251],[-186,225],[-294,213],[-384,133],[-470,97],[-531,53]]],
    s17:['s17',199,268,455,92,
      [[-385,-48],[442,-38],[495,-16],[480,35],[409,83],[279,161],[189,197],[172,237],[59,245],[54,205],[-113,191],[-334,143],[-418,29]]],
    s18:['s18',275,200,310,96,
      [[-456,77],[-374,21],[-112,-47],[261,-32],[377,38],[424,115],[391,157],[176,216],[-232,223],[-417,170],[-522,137],[-518,108]]]
  };
  function porch(c,p){
    const [key,sx,sy,w,h,rim]=yards[p.id],path=new Path2D();
    c.save();c.translate(p.x*Z,p.y*T);
    const rng=random(983*p.x+41*p.y);
    for(let i=0;i<rim.length;i++){
      const [x,y]=rim[i],[X,Y]=rim[(i+1)%rim.length];
      if(!i)path.moveTo(x,y);
      const n=Math.ceil(Math.hypot(X-x,Y-y)/7);
      for(let k=1;k<=n;k++){
        path.lineTo(x+(X-x)*k/n+(rng()-.5)*5,y+(Y-y)*k/n+(rng()-.5)*5)
      }
    }
    path.closePath();
    c.lineJoin='round';c.lineWidth=11;c.strokeStyle='#7d90aa40';c.stroke(path);
    c.save();c.clip(path);
    for(let j=-1;j<3;j++)for(let i=-2;i<3;i++){
      const x=w*(i-(j%2)*.24),y=h*j;
      crop(c,key,sx,sy,w,h,x-1,y-1,w+2,h+2)
    }
    c.restore();
    for(let i=0;i<rim.length;i++){
      const [u,v]=rim[i],[x,y]=rim[(i+1)%rim.length];
      const d=Math.ceil(Math.hypot(x-u,y-v)/24);
      for(let n=0;n<d;n++){
        const X=u+(x-u)*n/d,Y=v+(y-v)*n/d;
        stamp(c,'drift',X,Y,56+rng()*58,34+rng()*21,(rng()-.5)*.55,rng()>.4,.54);
        if(rng()<.84)snowCap(c,rng(),X+(rng()-.5)*21,Y+(rng()-.5)*18,27+rng()*59,14+rng()*16)
      }
    }
    c.restore()
  }
  // 原图角落是深蓝的夜空。只在两翼墙头以外取掉蓝底，保留旗、檐、瓦当。
  function sky(c,px,py,u,v){
    const w=c.canvas.width,h=py+Math.ceil(98*v*400/474);
    const data=c.getImageData(0,0,w,h),b=data.data;
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      const x=(i-px)/u*1024/864,d=Math.min(x,1044-x),y=(j-py)/v*474/400;
      if(d>269||(d>211&&y>16))continue;
      if(y>33&&y<63&&d>176+Math.max(0,y-46)*2.1)continue;
      const k=(i+j*w)*4;
      const blue=Math.min(1,Math.max(0,(b[k+2]-b[k]-15)/14));
      const dark=Math.min(1,Math.max(0,(141-b[k+2])/32));
      b[k+3]*=1-blue*dark
    }
    c.putImageData(data,0,0)
  }
  function pennant(c,px,py,u,v){
    // 飞雪台顶边的旗杆和朱绸在山壁前，保留清晰轮廓。
    c.save();c.translate(px,py);c.scale(u*864/1024,v*400/474);
    c.beginPath();
    for(const pts of [
      [[275,0],[301,0],[301,11],[351,15],[397,36],[435,30],[450,41],[404,51],[443,66],[432,72],[395,57],[336,55],[294,33],[292,69],[275,69]],
      [[763,0],[788,0],[786,16],[832,23],[932,75],[934,85],[894,70],[905,102],[864,83],[817,62],[781,30],[770,97],[750,97]]
    ]){
      c.moveTo(...pts[0]);for(const p of pts)c.lineTo(...p);c.closePath()
    }
    c.clip();c.drawImage(IMAGES.s16,0,0,1024,474);c.restore()
  }
  // 后墙在原画上缘结束。沿建筑本身的宽度接瓦垄，石阶和门洞一律留空。
  // 在缓存内完成剪裁，飞过屋脊时仍然沿用原图的纹理密度。
  function roof(c,x,y,w){
    const a=texture('alpine-eave',()=>{
      const a=surface(640,100),b=a.getContext('2d');b.scale(2,2);
      b.beginPath();b.moveTo(5,10);b.quadraticCurveTo(160,19,315,10);
      b.lineTo(302,34);b.quadraticCurveTo(292,48,160,47);
      b.quadraticCurveTo(28,48,18,34);b.closePath();b.clip();
      b.fillStyle='#413132';b.fillRect(0,0,320,50);
      crop(b,'s09',272,0,320,33,0,10,320,33);
      return a
    });
    c.drawImage(foot(true),x-w*.07,y-8,w*1.14,28);
    c.drawImage(a,x,y-14,w,27);
    stamp(c,'drift',x+w*.44,y-10,w*1.13,23,0,false,.84);
    snowCap(c,.17,x+w*.26,y-8,w*.44,14);
    snowCap(c,.65,x+w*.78,y-8,w*.33,16)
  }
  // 断桥下的裂隙在南侧收进前岸。只取山口原画下方岩面，避开桥板与可走的雪岸。
  function nearBank(c){
    const a=texture('alpine-ravine',()=>{
      const a=surface(1032,196),b=a.getContext('2d');b.scale(2,2);
      b.beginPath();b.moveTo(0,57);
      for(const [x,y]of [[49,48],[85,35],[119,39],[153,28],[169,7],[200,4],
        [248,14],[283,9],[307,23],[327,21],[348,12],[377,18],[404,33],[463,28],[516,55],
        [516,98],[0,98]])b.lineTo(x,y);
      b.closePath();b.clip();crop(b,'qpass',195,307,516,93,0,0,516,98);
      b.globalCompositeOperation='destination-in';
      const g=b.createLinearGradient(0,0,0,98);
      g.addColorStop(.38,'#000');g.addColorStop(1,'#0000');
      b.fillStyle=g;b.fillRect(0,0,516,98);
      const sides=b.createLinearGradient(0,0,516,0);
      sides.addColorStop(0,'#0000');sides.addColorStop(.24,'#000');
      sides.addColorStop(.68,'#000');sides.addColorStop(1,'#0000');
      b.fillStyle=sides;b.fillRect(0,0,516,98);return a
    });
    stamp(c,'crack',368,399,125,60);
    c.drawImage(a,68,366,516,98);
    stamp(c,'drift',343,443,488,85,.03);
    snowCap(c,.25,244,384,89,25);snowCap(c,.64,389,402,96,22);
    stamp(c,'chip',540,416,89,41,.08)
  }
  // 缺口与框内可走带对齐。栈前补木阶，台后压积雪，均先于前景树石和人物绘制。
  function threshold(c,id,u,v){
    if(id!=='s11'&&id!=='s04'&&id!=='s07'&&id!=='s14'&&id!=='s08'&&id!=='s13'&&id!=='s15')return;
    c.save();c.translate(u-432,v-200);
    if(id==='s08'){
      roof(c,12,2,213);roof(c,406,1,240);roof(c,162,-4,302);
      stamp(c,'drift',663,-1,176,43,.11);snowCap(c,.1,699,0,89,22)
    }else if(id==='s13'){
      roof(c,171,1,133);roof(c,-24,9,251);
      roof(c,580,8,190);roof(c,655,3,220)
    }else if(id==='s15'){
      nearBank(c)
    }else if(id==='s11'){
      c.drawImage(foot(true),340,390,335,58);
      for(let i=0;i<5;i++){
        const x=378-i*2,y=350+i*13,w=247+i*4;
        c.fillStyle='#513827';c.fillRect(x-2,y-1,w+4,18);
        crop(c,'s11',225+i*34,206,264,18,x,y,w,10);
        c.fillStyle='#edd2a0';c.fillRect(x,y+9,w,1);
        c.fillStyle='#856047';c.fillRect(x,y+10,w,2);
        if(i===2||i===4)snowCap(c,.58,x+w*.87,y+2,67,14);
        if(i===1||i===4)snowCap(c,.11,x+26,y+5,54,19)
      }
      stamp(c,'drift',487,420,300,38,-.03,false,.59);
      stamp(c,'chip',620,421,93,39,0,true);
      stamp(c,'rubble',354,418,79,42)
    }else if(id==='s14'){
      stamp(c,'drift',558,-13,263,57,-.13);
      snowCap(c,.11,556,-3,86,29);snowCap(c,.71,613,-3,61,29);
      stamp(c,'chip',633,5,85,29,-.17,true);
      stamp(c,'chip',839,86,69,32,-.18)
    }else if(id==='s07'){
      // 炉管从雪下露出，管顶不盖住阀轮和灯笼。
      roof(c,-5,-2,167);
      for(const [x,y,w] of [[206,0,102],[291,-3,90],[384,-3,138],[467,-1,88],[623,-5,104],[726,-4,89]]){
        stamp(c,'drift',x,y-5,w*1.46,32,Math.sin(x)*.13,true);
        snowCap(c,.5+.48*Math.cos(x),x,y,w,21)
      }
      // 左岸的炉石从熔沟的上游延到雪沿，收住原画西边的平直切口。
      for(const [x,y,w,r] of [[-4,106,75,-.42],[7,147,60,-.1],[13,207,83,.19],
        [-6,243,58,.37],[9,272,67,-.4],[4,303,68,.5],[-9,343,57,.12],[-3,382,73,-.34]]){
        stamp(c,'ore',x,y,w,w*.99,r,r<0)
      }
      stamp(c,'chip',-23,180,80,36,.31,true);stamp(c,'chip',-19,329,65,34,-.26);
      snowCap(c,.39,12,171,57,18);snowCap(c,.75,-3,263,44,15)
    }else{
      // 寒松岭木台在原图中止于下画边。以弧形包边将断面收住，不向外铺设新路。
      c.save();c.beginPath();c.moveTo(278,386);
      c.quadraticCurveTo(431,288,584,386);
      c.quadraticCurveTo(431,426,278,386);c.closePath();c.clip();
      c.drawImage(IMAGES.s04,0,0,864,400);c.restore();
      c.beginPath();c.moveTo(278,386);
      c.quadraticCurveTo(431,426,584,386);
      c.lineJoin='round';c.strokeStyle='#524131';c.lineWidth=9;c.stroke();
      c.strokeStyle='#a98562';c.lineWidth=6;c.stroke();
      c.strokeStyle='#e4d4b6';c.lineWidth=1.8;c.stroke();
      snowCap(c,.3,311,397,84,24);snowCap(c,.8,544,397,68,21)
    }
    c.restore()
  }
  function tile(world,id,i,j){
    // 贴图按固定采样率复用同一批画布，移动与御风缩放不触发质量切换。
    const n=704,a=checkout(tileCache,id,20,n,n).canvas,c=a.getContext('2d');
    const x=i*side,y=j*side;
    c.imageSmoothingEnabled=true;
    c.fillStyle='#cbd5e8';c.fillRect(0,0,n,n);
    c.scale(n/side,n/side);c.translate(-x,-y);
    field(c,x,y,world.zones);
    const r=routes.get(world.lanes),bins=r.bins||survey(world.lanes,r.roads,world.zones);
    trails(c,bins.get(i+128*j)||[],x,y);
    for(const p of world.zones){
      const u=p.x*Z,v=p.y*T;
      if(u+667<x||u-667>x+side||v+380<y||v-380>y+side)continue;
      if(yards[p.id])porch(c,p);
      for(const [key,q] of banks[p.id]||[])shoreline(c,p,key,q,x,y)
    }
    return a
  }
  // 只替换树石的图像，根部仍锚在原来的俯视脚点。沿用 05 原来的前后排序和遮挡淡出。
  // art/snow 原图中的三块独立山石。沿雪冠和岩根裁切，接缝处没有背后的第二排山体。
  const contour={
    spur:[209,513,326,207,[[211,683],[231,636],[252,617],[272,612],[280,580],[299,562],[326,544],[359,539],[406,526],[433,518],[468,522],[509,525],[523,533],[528,552],[520,572],[517,600],[470,620],[455,636],[402,648],[382,672],[362,702],[331,719],[304,714],[281,708],[267,700],[275,666],[255,685],[226,693]]],
    ridge:[800,603,350,202,[[804,754],[818,724],[846,709],[850,677],[859,655],[891,637],[937,625],[978,616],[1012,615],[1057,607],[1091,613],[1121,612],[1138,621],[1145,672],[1134,685],[1081,694],[1069,734],[1014,756],[961,782],[916,804],[903,783],[882,774],[862,755],[842,773]]],
    slab:[494,352,177,119,[[496,462],[503,443],[541,409],[572,384],[618,363],[645,356],[659,364],[666,380],[670,427],[638,443],[603,456],[578,457],[543,471],[527,465]]]
  };
  // 林中松露出树根，崖边的矮松原画自带积雪，只续雪窝。和树同层绘制，
  // 让前方的屋墙、石壁仍能盖住树脚，人物经过时整个树根与树干一起淡出。
  function rootBank(variant){
    return texture('pine-bank-'+variant,()=>{
      const a=surface(204,60),c=a.getContext('2d'),rng=random(932+variant*1331);
      c.scale(2,2);c.translate(51,17);
      const side=variant%2?1:-1;
      const root=(x,y,dir,len,drop,r)=>{
        c.save();c.translate(x,y);c.scale(dir,1);
        // 根须向两侧渐细，在凸起的覆雪下消失。
        c.beginPath();c.moveTo(-2,-r);
        c.bezierCurveTo(len*.21,-r*.64,len*.21,drop*.57,len*.52,drop*.54);
        c.quadraticCurveTo(len*.75,drop*.51,len,drop);
        c.quadraticCurveTo(len*.85,drop-.4,len*.6,drop*.89);
        c.quadraticCurveTo(len*.24,drop*.95,-2,r*.54);
        c.fillStyle='#343746';c.fill();
        c.beginPath();c.moveTo(-1,-r*.65);c.quadraticCurveTo(len*.3,drop*.67,len*.63,drop*.64);
        c.lineWidth=.98;c.strokeStyle='#928e82';c.stroke();
        c.restore()
      };
      const drift=(x,y,w,t)=>{
        c.drawImage(foot(true),x-w*.62,y-w*.06,w*1.24,w*.32);
        snowCap(c,t,x,y,w,w*(.22+rng()*.11))
      };
      for(const d of [-1,1]){
        const len=7+rng()*12;
        root(d*8,-1.7,d,len,1+rng()*4,3.4);
        if(d===side)root(d*3,-.7,d,6+rng()*8,4+rng()*3,2.8);
        drift(d*(8+len*.79),2+rng()*4,17+rng()*16,rng())
      }
      if(variant%3!==0)root(-side*1.3,-.3,-side,4+rng()*3,3+rng()*3,2.6);
      drift(-side*(3+rng()*8),3,14+rng()*11,rng());
      drift(side*14,0,11+rng()*10,rng());
      if(variant<4)drift(side*4,5,13+rng()*10,rng());
      for(let j=0;j<11;j++){
        const x=(rng()-.5)*65,y=rng()*9+3;
        c.fillStyle=j%4?'#42455b80':'#f7faffce';
        c.beginPath();c.ellipse(x,y,.55+rng()*1.65,.32+rng()*.38,rng()-.5,0,Math.PI*2);c.fill()
      }
      return a
    })
  }
  function pineFoot(c,w,y,flip){
    // 雪上树冠投下的柔影比树干接触处浅且长，光向不随树的镜像改变。
    c.save();c.translate(0,y);if(flip)c.scale(-1,1);
    c.globalAlpha*=.62;
    c.drawImage(foot(true),-w*.47,-w*.22,w*1.32,w*.44);
    c.drawImage(foot(true),-w*.37,-w*.125,w*.78,w*.25);
    c.drawImage(foot(true),-w*.23,-w*.06,w*.46,w*.14);
    c.restore()
  }
  function grove(c,p){
    if(!ready(IMAGES.qprops))return false;
    const key=species.get(p);
    if(!key&&p.t<2){
      const {w,h,u,v}=p,q=prop(p.t,true),y=h*.039;
      pineFoot(c,w,y,p.flip);
      c.drawImage(q.a,q.sx,q.sy,q.w,q.h,-w*.5,-h*.95,w,h);
      const variant=Math.abs(Math.round(u+v*3))%8;
      c.drawImage(rootBank(variant),-w*.51,y-w*.17,w*1.02,w*.30);
      return true
    }
    if(!key)return false;
    const {u,v,w,h}=p,cliff=!!contour[key],tree=key==='pine';
    if(cliff&&!ready(IMAGES.qsnow))return false;
    if(key==='trio'||key==='knob'){
      const height=w*(key==='knob'?.55:.42),size=w*1.3;
      const a=brush(key==='knob'?'rubble':'chip');
      c.drawImage(a,-size*.5,-height*.78,size,height*1.11);
      return true
    }
    const width=tree?w*1.06:cliff?w*1.07:w*1.04,height=tree?h*.81:cliff?Math.min(h,w*.56):h;
    const a=texture('peak-'+key,()=>{
      const [x,y,sw,sh]=cliff?contour[key]:tree?[20,10,520,493]:
        key==='stack'?[1037,509,478,510]:[9,570,511,413];
      const out=surface(cliff?sw:tree?210:196,cliff?sh:tree?208:key==='stack'?205:155),ctx=out.getContext('2d');
      if(cliff){
        ctx.beginPath();
        for(const [X,Y] of contour[key][4])ctx.lineTo(X-x,Y-y);
        ctx.closePath();ctx.clip();
      }
      ctx.imageSmoothingQuality='high';
      ctx.drawImage(cliff?IMAGES.qsnow:IMAGES.qprops,x,y,sw,sh,0,0,out.width,out.height);
      return out
    });
    if(cliff){
      c.drawImage(brush('slope'),-width*.7,-height*.52,width*1.52,height*.97);
      c.drawImage(foot(true),-width*.57,-height*.41,width*1.2,height*.6)
    }
    if(tree)pineFoot(c,width,height*.017,p.flip);
    c.drawImage(a,-width*.5,-height*(tree?.94:.91),width,height);
    const t=.5+.5*Math.sin(u*.19+v*.3);
    if(tree){
      snowCap(c,t,width*(t-.5)*.26,height*.024,width*.38,width*.088);
      snowCap(c,1-t,width*(t<.5?.23:-.23),height*.004,width*.23,width*.059)
    }
    if(cliff){
      if(t<.5)c.drawImage(brush('rubble'),-width*.13,-height*.71,width*.84,height*.97);
      else c.drawImage(brush('low'),-width*.22,-height*.53,width*.92,height*.68);
      c.drawImage(brush('chip'),-width*.55,-height*.235,width*.51,height*.46)
    }
    if(!tree&&w>49)snowCap(c,t,w*(t-.5)*.46,h*.015,w*.49,w*.12);
    return true
  }
  return {record,tile,grove,threshold,sky,pennant}
}
