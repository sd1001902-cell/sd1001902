// 天倾墟独立画笔。石台和桥以 cragLayout 顶点为准，世界坐标烘焙，角色另按脚点排序。
// 台壁向下延伸。石肩、岩层取自本区原图，背光面错缝；只在换区或原图恢复时制作。
function khCragWall(c,z,pal,source){
  const {img,sx,sy,sw,sh,cut}=source,[l,t,r,b]=z.box;
  const rand=mkRng(3807+z.id),blocks=z.rim;
  c.save();
  khVistaOutline(c,z,0,-3);c.fillStyle=pal.wall;c.fill();
  // 正面和斜面共享上下两个端点，不能把相邻图的屋脊当成本区支撑。
  for(let j=3;j<=5;j++){
    const [x,y]=blocks[j],[X,Y]=blocks[j+1],n=Math.ceil(Math.hypot(X-x,Y-y)/92);
    c.save();c.transform((X-x)/n,(Y-y)/n,0,1,x,y);
    c.fillStyle='#121a24';c.fillRect(-.01,1,n+.02,109);
    for(let row=0;row<3;row++){
      const d=row*36+1;
      for(let a=row%2?-.48:0;a<n;a++){
        const u=Math.max(0,a),w=Math.min(n,a+1)-u;
        c.drawImage(img,sx+sw*(.05+.74*rand()),sy+cut+(sh-cut)*(.24+.55*rand()),sw*.095,48,u,d,w,36);
        c.fillStyle=row===0?'#211d2170':'#11182792';c.fillRect(u,d,w,36);
        c.fillStyle='#100f1899';c.fillRect(u,d,w,3);c.fillRect(u,d,.026,36);
        c.fillStyle=pal.brass+'42';c.fillRect(u+.028,d+3,w-.028,2)
      }
    }
    c.fillStyle=khVistaBand(c,0,10,0,112,'#13152420','#101827e6');c.fillRect(0,5,n,105);
    c.restore()
  }
  c.restore()
}
// 石沿是承重构件。护边分块、带缺口，北侧只留建筑入口的压石，门桥再压住收口。
function khCragCoping(c,z,pal,source){
  const rand=mkRng(6103+z.id),{img,sx,sy,sw,sh,cut}=source;
  for(const j of [2,3,4,5,6,7,1]){
    const [x,y]=z.rim[j],[X,Y]=z.rim[(j+1)%8],len=Math.hypot(X-x,Y-y);
    c.save();c.translate(x,y);c.rotate(Math.atan2(Y-y,X-x));
    const n=Math.ceil(len/84),size=len/n;
    c.fillStyle='#191921';c.fillRect(-7,-19,len+14,25);
    for(let i=0;i<n;i++){
      const u=i*size-(i?0:6),w=size+(i?0:6)+(i===n-1?6:0),h=4+rand()*3;
      c.drawImage(img,sx+sw*(.02+rand()*.84),sy+cut+(sh-cut)*(.26+rand()*.59),sw*.075,32,u,-18,w-1,h+18);
      c.fillStyle=pal.wall+'61';c.fillRect(u,-18,w-1,h+18);
      c.fillStyle=pal.brass+'95';c.fillRect(u+1,h-2,w-3,1.65);
      c.fillStyle='#090d16ac';c.fillRect(u+1,-17,w-2,4);
      c.fillStyle=pal.brass+'64';c.fillRect(u+3,-12,w-5,1.8);
      c.fillStyle='#111720a1';c.fillRect(u+2,-7,2+rand()*7,5);
      if(rand()<.29){c.fillStyle=pal.brass+'8f';c.fillRect(u+6,-6,3,3)}
    }
    c.restore()
  }
}
// 台口用所在房间的石材向内铺三阶。内层逐阶加宽，端石深入台面，压住原石肩的断口。
// 保持踏步沿纵深缩短、立面阴影落向屏幕下方。桥头紧靠削角时按实际轮廓裁短侧翼。
function khCragLandings(c,z,pal,source){
  const {img,sx,sy,sw,sh,cut}=source,rand=mkRng(986+z.id);
  // 每间只在一片净料内取样，按整幅图的比例标定，四联图回退也不会切到徽记或建筑。
  const [u,v,U,V]=[
    [.26,.62,.68,.91],[.015,.648,.151,.769],[.575,.683,.84,.79],[.413,.622,.526,.682],
    [.34,.47,.55,.67],[.018,.42,.142,.72],[.26,.622,.744,.814],[.022,.461,.205,.85],
    [.189,.395,.385,.776],[.364,.835,.679,.97],[.31,.377,.63,.78],[.046,.578,.132,.674],
    [.415,.493,.735,.66],[.027,.618,.22,.834],[.24,.399,.759,.862],[.024,.631,.139,.885]
  ][z.id-1];
  const rw=(U-u)*sw,rh=(V-v)*sh;
  c.save();khVistaOutline(c,z);c.clip();
  for(const w of z.bridges){
    const start=z.id===w.a,sign=start?1:-1;
    const ux=sign*w.dx/w.l,uy=sign*w.dy/w.l;
    c.save();c.translate((start?w.x:w.X)-z.x,(start?w.y:w.Y)-z.y);c.transform(ux,uy,-uy,ux,0,0);
    const rect=(x,y,b,h,col)=>{c.fillStyle=col;c.fillRect(x,y,b,h)};
    // 近端踏面压住远端接缝。东西向桥的阴面仍朝屏幕下方，避免整套梯级跟着桥翻面。
    const depth=uy?32:28;
    for(let j=0;j<3;j++){
      const row=uy<0?j:2-j,edge=w.r+row*12,n=(w.r>150?4:3)+row%2;
      const t=-12-(row+1)*depth,unit=2*edge/n;
      let b=-edge;
      for(let i=0;i<n;i++){
        const side=!i||i===n-1,step=row===2&&side?8:0;
        const end=i===n-1?edge:-edge+unit*(i+1+(rand()-.5)*.21);
        const d=depth-step,h=end-b;
        c.save();c.translate(t+step+d/2,b+h/2);c.transform(ux,-uy,uy,ux,0,0);
        const dw=ux?d:h,dh=ux?h:d,face=uy?6:4,x=-dw/2,y=-dh/2;
        const W=Math.min(rw,dw*sw/(2*z.box[2])),H=Math.min(rh,dh*(sh-cut)/(2*z.box[3]));
        rect(x+1,y+3,dw+1,dh+2,'#11131b53');
        rect(x,y,dw,dh,'#232129');
        c.drawImage(img,sx+u*sw+rand()*(rw-W),sy+v*sh+rand()*(rh-H),W,H,x+.65,y,dw-1.3,dh-1);
        rect(x,y,dw,dh,pal.stone+(side?'68':'41'));
        rect(x+1,y,dw-2,dh-face,khVistaBand(c,x,y,x+dw,y+dh,'#fff0c326','#14182719'));
        rect(x+1,dh/2-face,dw-2,face,khVistaBand(c,0,dh/2-face,0,dh/2,'#17172144','#0c1119ae'));
        rect(x+2,y,dw-5,1.8,'#eed9ad5e');
        rect(x+1,y+1,1.6,dh-face-1,'#e5d2af46');
        if(rand()<.45)rect(x+3+rand()*(dw-12),y,3+rand()*4,2.5,'#201b214e');
        c.restore();b=end
      }
    }
    // 翼石承接桥柱，阴面退入两侧的石肩。
    for(const dir of [-1,1]){
      c.save();c.scale(1,dir);c.translate(-9,w.r-7);
      c.beginPath();c.moveTo(9,0);c.lineTo(-53,21);c.lineTo(-62,37);c.lineTo(-40,37);c.lineTo(9,17);c.closePath();
      c.fillStyle=khVistaBand(c,0,0,0,33,pal.stone,pal.wall);c.fill();khVistaLine(c,'#161a1f',2.4);
      c.beginPath();c.moveTo(5,5);c.lineTo(-49,24);c.lineTo(-53,32);khVistaLine(c,pal.brass+'8a',2);
      c.restore()
    }
    c.restore()
  }
  c.restore()
}
function khCragDeck(c,g,w,pal,wood){
  // 木桥取断羽渡实木，渡水、熔庭、内环分别用当地的石材，避免放大舆图。缓存只保留附近三座。
  const id=wood?3:w.a<=8?7:w.a<=12?11:15;
  const cache=SCENE.tiles.cragDecks||(SCENE.tiles.cragDecks=new Map());
  let deck=cache.get(w);
  const img=!deck?.ready&&khVistaPic(g,'plate'+id);
  if(!deck||img){
    if(deck)khPilotFree(deck.cv);
    const cv=mkCv(Math.ceil(w.l)+52,2*w.r+124),q=cv.getContext('2d');
    q.translate(26,w.r+62);
    khCragFloor(q,w,pal,wood,img,id);
    deck={cv,ready:!!img}
  }
  cache.delete(w);cache.set(w,deck);
  while(cache.size>3){
    const key=cache.keys().next().value;
    khPilotFree(cache.get(key).cv);cache.delete(key)
  }
  c.save();c.translate(w.x,w.y);c.rotate(Math.atan2(w.dy,w.dx));
  c.drawImage(deck.cv,-26,-w.r-62);c.restore()
}
function khCragFloor(c,w,pal,wood,img,id){
  const r=w.r,L=w.l,rnd=mkRng(w.a*91+w.b),gold=pal.brass;
  const box=(x,y,a,b,col)=>{c.fillStyle=col;c.fillRect(x,y,a,b)};
  const line=(x,y,X,Y,width,color)=>{
    c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);khVistaLine(c,color,width)
  };
  const bolt=(x,y,size)=>{
    c.fillStyle='#101118';c.beginPath();c.arc(x,y,size+1.2,0,TAU);c.fill();
    c.fillStyle=gold;c.beginPath();c.arc(x-.6,y-.9,size,0,TAU);c.fill()
  };
  if(w.dx){
    const y=w.dx>0?r:-r-49;
    box(-4,y,L+8,49,pal.wall);
    for(let a=1;a<L;a+=58){box(a,y,4,49,'#141521b0');box(a+4,y,1.8,49,gold+'50')}
    box(-4,y,L+8,49,khVistaBand(c,0,y,0,y+49,w.dx>0?'#10111b22':'#10111bdd',w.dx>0?'#10111bdd':'#10111b22'))
  }
  box(-18,-r-11,L+36,r*2+22,'#12141b');
  box(-13,-r,L+26,r*2,wood?'#754e36':pal.stone);

  const ux=w.dx/L,uy=w.dy/L,W=img?.naturalWidth,H=img?.naturalHeight;
  // 材质加载前后用同一副梁架和板缝。原画补上纹理，不改变踏板尺寸和钉眼。
  if(wood){
    const n=Math.max(3,Math.round(L/({1:32,2:40,3:35,11:38}[w.a]||34)));
    // 断羽渡原图中避开铁箍和轨迹的板芯，逐板取料。纹理沿横梁走向。
    const strips=[[402,415],[424,436],[446,457],[471,482],[495,507],[529,540],[555,565],[577,590],[601,613]];
    const widths=Array.from({length:n},()=>.77+rnd()*.46),unit=L/widths.reduce((a,b)=>a+b);
    let x=0;
    for(let j=0;j<n;j++){
      const b=widths[j]*unit,[top,bottom]=strips[(j*5+w.a)%strips.length];
      const left=top>=529?260:rnd()<.5?268:688,right=top>=529?1050:left<600?574:1099;
      const span=Math.min(right-left,2*r*(.81+rnd()*.18)),start=left+rnd()*(right-left-span);
      c.save();c.translate(x,r);c.rotate(-Math.PI/2);
      box(0,0,2*r,b,khVistaBand(c,0,0,0,b,'#886244','#513829'));
      if(img){
        // 木料本身带有火光，保留底色，避免截在相邻板缝间形成一根亮柱。
        c.save();c.globalAlpha=.76;
        c.drawImage(img,start*W/1254,top*H/617,span*W/1254,(bottom-top)*H/617,0,0,2*r,b);
        c.restore()
      }
      box(0,0,2*r,b,rnd()<.5?'#231b2b32':'#87543322');
      for(let k=0;k<14;k++){
        const p=rnd()*1.65*r,t=3+rnd()*(b-7);
        line(p,t,p+12+rnd()*.26*r,t+rnd()*2-1,1+rnd(),k%3?'#2715143d':'#fbd99930')
      }
      const split=rnd()<.5?1:-1;
      line(r+split*(r-10),b*.6,r+split*(r-35-rnd()*26),b*.46,1.7,'#24161a86');
      c.restore();
      line(x,-r,x,r,2.6,'#1e1418ac');line(x+1.8,-r,x+1.8,r,1.4,'#e6bd7c6d');
      for(const side of [-1,1])bolt(x+b*(.46+rnd()*.08),side*(r-19-rnd()*5),2.2);
      x+=b
    }
    // 受力处设成对的纵向压条，首渡留素木。
    if(w.a!==1)for(const side of [-1,1]){
      const y=side*(r-(w.a===2?42:55));
      box(0,y-5,L,11,'#19131d99');box(0,y-4,L,6,w.a===11?'#795039':'#504342');
      box(0,y-4,L,1.6,gold+'87');
      for(let j=1;j<n;j+=3)bolt((j+.24)*L/n,y,1.7)
    }
  }else{
    const z=RAID_MAP.tianqing.zones[id-1],a=ux?L:2*r,b=ux?2*r:L;
    const [u,v,U,V]=id===7?[.26,.622,.744,.814]:id===11?[.31,.377,.63,.78]:[.24,.399,.759,.862];
    const rows=Math.max(1,Math.round(b/72)),dh=b/rows,cols=Math.max(1,Math.round(a/106));
    c.save();c.translate(L/2,0);c.transform(ux,-uy,uy,ux,0,0);c.translate(-a/2,-b/2);
    for(let j=0;j<rows;j++){
      const n=cols+(j%2&&a>156?1:0),y=j*dh;
      let x=0;
      for(let k=0;k<n;k++){
        const end=k===n-1?a:(k+1+(rnd()-.5)*.22)*a/n,dw=end-x;
        const fx=rnd(),fy=rnd();
        box(x,y,dw,dh,khVistaBand(c,x,y,x+dw,y+dh,pal.stone,pal.wall));
        if(img){
          const sw=Math.min((U-u)*W,dw*W/(2*z.box[2])),sh=Math.min((V-v)*H,dh*(H-KH_CRAG_HORIZON[id-1])/(2*z.box[3]));
          c.drawImage(img,u*W+fx*((U-u)*W-sw),v*H+fy*((V-v)*H-sh),sw,sh,x,y,dw,dh)
        }
        box(x,y,dw,dh,rnd()<.5?pal.wall+'48':pal.stone+'30');
        for(let m=0;m<18;m++){
          const px=x+2+rnd()*(dw-14),py=y+3+rnd()*(dh-6);
          line(px,py,px+2+rnd()*9,py+rnd()*2-1,1+rnd()*2,m%3?'#1518222e':'#dfc6a423')
        }
        box(x,y,dw,2.8,'#1714209a');box(x,y,2,dh,'#17142087');
        box(x+2,y+3,dw-5,1.8,'#eddabc58');box(x+2,y+3,1.4,dh-5,'#eddabc39');
        if(fy>.57){
          const p=x+dw*.61;
          line(p,y+2,p-7,y+9,1.6,'#1617238c');line(p-7,y+9,p-5,y+15,1.4,'#16172373')
        }
        x=end
      }
    }
    c.restore()
  }
  for(const side of [-1,1]){
    const y=r*side;
    box(-12,Math.min(y,y*.58),L+24,r*.42,khVistaBand(c,0,y,0,y*.58,'#0d0d19b0','#0d101900'));
    const metal=khVistaBand(c,0,y-10,0,y+10,gold,'#332728');
    box(-12,y-9,L+24,18,'#19181e');box(-12,y-8,L+24,12,metal);
    box(-12,y-5,L+24,6,wood?'#674530':pal.wall);
    const count=Math.ceil(L/129);
    for(let i=0;i<=count;i++){
      const x=i*L/count;
      if(i<count){
        const rope=offset=>{
          c.beginPath();c.moveTo(x,y+offset);c.quadraticCurveTo(x+L/count/2,y+offset+24*side,x+L/count,y+offset)
        };
        rope(side*5);khVistaLine(c,'#14151b',7);
        rope(side*5-1);khVistaLine(c,wood?'#be9761':gold,2.2)
      }
      box(x-10,y-13,20,26,'#171820');box(x-8,y-11,16,22,metal);box(x-6,y-8,12,16,pal.wall);bolt(x,y,3)
    }
  }
  // 与路灯同一锚点。桥缘下伸出挑梁，四角铆固的石座前沿统一向屏幕下方投影。
  if(!w.hide&&L>=260)for(const side of [-1,1]){
    const x=L*(w.gate ? .27 : .5);
    c.save();c.translate(x,side*(r+26));
    for(const i of [-1,1]){
      box(i*16-5,-26*side-1+Math.min(0,46*side),10,47,'#171924');
      box(i*16-3,-26*side-1+Math.min(0,46*side),6,47,gold+'89')
    }
    c.transform(ux,-uy,uy,ux,0,0);
    const a=ux?24:20,b=ux?20:24;
    box(-a,-b,2*a,2*b+11,'#141620');
    box(-a+2,b-2,2*a-4,11,khVistaBand(c,0,b-2,0,b+9,pal.wall,'#161620'));
    box(-a+1,-b+1,2*a-2,2*b-2,khVistaBand(c,-a,-b,a,b,pal.stone,pal.wall));
    box(-a+2,-b+1,2*a-4,2,gold+'a3');box(-a+2,b-3,2*a-4,2,gold+'5c');
    for(const i of [-1,1])for(const j of [-1,1])bolt(i*(a-5),j*(b-5),1.8);
    c.restore()
  }
  // 桥端整石枕横跨最后一块踏板。用完整的分块收尾，门槛两侧不留下半颗钉或一条窄砖。
  for(const x of [0,L]){
    const n=Math.max(3,Math.round((2*r-12)/81)),s=(2*r-12)/n;
    box(x-16,6-r,32,2*r-12,'#221d24');
    for(let j=0;j<n;j++){
      c.save();c.translate(x,6-r+s*(j+.5));c.transform(ux,-uy,uy,ux,0,0);
      const a=ux?15:(s-2)/2,b=ux?(s-2)/2:15;
      box(-a,-b,2*a,2*b,khVistaBand(c,-a,-b,a,b,pal.stone,pal.wall));
      box(-a+1,-b,2*a-2,2.2,'#f2d9a55f');box(-a,b-4,2*a,4,'#1b172066');
      box(-a,-b,1.8,2*b-2,'#d9cbab43');
      if(j===0||j===n-1)bolt(0,0,2.6);
      c.restore()
    }
  }
}
// 北壁原画按墙脚定位。檐瓦、炉身、崖石和水口各用自己的外形，台面仍沿碰撞轮廓收口。
function khCragSkyline(c,z,source,roof,pal){
  const {img,sx,sy,sw,sh,cut}=source,[l,t,r,b]=z.box,W=r-l,a=z.cut||0,id=z.id;
  const picture=(u,v,w,h,x,y,d,f)=>c.drawImage(img,sx+sw*u,sy+cut*v,sw*w,cut*h,x,y,d,f);
  const path=p=>{c.beginPath();for(const [x,y]of p)c.lineTo(x,y);c.closePath()};
  // 墙体到台面的横截面，x 为台宽的千分比，y 从上向下。石台上方的两角由立面接回削角。
  const ridges=[
    [[0,740],[16,582],[34,476],[37,349],[70,162],[82,48],[156,0],[332,0],[361,68],[438,19],[468,81],[504,42],[536,173],[575,252],[627,105],[720,22],[889,0],[924,94],[965,390],[1000,690]],
    [[0,837],[14,684],[43,628],[66,660],[87,535],[98,169],[109,64],[221,41],[208,239],[235,171],[269,261],[324,471],[379,352],[414,609],[446,401],[453,387],[454,283],[459,277],[461,154],[478,107],[491,121],[506,192],[506,279],[512,280],[512,397],[528,542],[553,488],[609,502],[616,451],[641,348],[655,242],[680,255],[696,49],[785,23],[779,251],[810,308],[837,579],[875,622],[898,713],[920,563],[921,272],[941,213],[959,241],[959,632],[986,658],[1000,861]],
    [[0,723],[40,427],[62,541],[63,52],[112,49],[112,397],[128,358],[154,142],[180,243],[195,256],[284,143],[332,207],[399,286],[456,424],[504,352],[548,455],[598,306],[667,221],[703,108],[763,202],[810,356],[850,165],[872,467],[889,371],[890,23],[937,23],[939,533],[960,428],[1000,718]],
    [[0,765],[49,525],[100,405],[144,179],[197,306],[253,208],[275,44],[408,12],[499,175],[585,132],[627,35],[757,48],[835,204],[887,301],[964,411],[1000,763]],
    [[0,900],[25,545],[87,387],[135,466],[183,184],[242,147],[299,391],[341,316],[383,132],[416,97],[511,42],[569,121],[609,235],[638,177],[675,46],[757,194],[802,396],[853,493],[883,306],[936,269],[978,530],[1000,775]],
    [[0,952],[28,638],[59,338],[132,93],[203,50],[290,132],[461,3],[705,5],[809,42],[911,203],[967,680],[1000,917]],
    [[0,898],[16,759],[30,685],[30,184],[77,184],[77,73],[304,73],[304,12],[706,12],[706,73],[930,73],[930,184],[965,184],[965,743],[1000,893]],
    [[0,744],[25,571],[26,389],[7,328],[22,180],[58,109],[130,56],[149,160],[224,12],[263,148],[328,50],[406,136],[431,0],[566,0],[612,101],[686,44],[730,131],[773,1],[841,160],[893,35],[974,121],[990,260],[969,396],[991,675],[1000,752]],
    [[0,955],[0,409],[19,409],[19,86],[166,86],[166,168],[189,168],[189,0],[811,0],[811,168],[834,168],[834,86],[981,86],[981,409],[1000,409],[1000,955]],
    [[0,933],[3,621],[21,523],[48,399],[74,233],[95,187],[112,144],[124,141],[166,182],[209,103],[243,47],[285,54],[361,18],[501,3],[649,19],[716,10],[774,116],[788,196],[816,215],[841,186],[854,197],[869,159],[878,121],[888,144],[911,157],[934,318],[952,401],[973,384],[991,494],[1000,580]],
    [[0,928],[0,580],[31,363],[50,396],[51,98],[59,0],[66,86],[88,97],[97,0],[103,99],[103,396],[122,290],[121,244],[207,147],[253,142],[295,186],[295,264],[267,278],[290,483],[336,288],[336,80],[342,0],[349,78],[373,88],[381,0],[388,84],[388,330],[406,314],[447,116],[452,92],[502,0],[559,103],[601,305],[624,319],[624,97],[633,0],[639,82],[666,73],[674,0],[681,90],[681,364],[705,401],[727,271],[722,167],[779,182],[891,272],[905,403],[905,98],[912,0],[919,88],[946,94],[954,0],[962,88],[962,437],[1000,558]],
    [[0,936],[0,642],[15,591],[19,64],[68,62],[89,0],[93,55],[139,58],[146,0],[157,39],[292,39],[292,0],[708,0],[708,39],[846,39],[856,3],[864,61],[894,56],[921,0],[925,71],[988,67],[988,580],[1000,665]],
    [[0,941],[8,615],[9,374],[32,311],[39,16],[73,93],[103,193],[139,257],[152,119],[195,58],[217,79],[225,143],[309,38],[329,164],[404,289],[491,426],[554,329],[639,121],[678,164],[762,13],[818,24],[875,165],[936,283],[989,372],[992,774],[1000,914]],
    [[0,941],[25,779],[63,685],[87,782],[129,584],[164,529],[194,685],[229,661],[249,468],[259,259],[272,171],[304,80],[323,141],[347,157],[375,25],[415,85],[438,263],[466,142],[500,0],[553,92],[572,216],[605,96],[619,86],[648,198],[682,163],[708,52],[726,0],[752,62],[780,206],[798,384],[862,692],[892,658],[924,799],[968,779],[1000,910]],
    [[0,918],[7,604],[20,482],[36,469],[57,432],[68,388],[68,54],[131,54],[131,0],[196,0],[196,26],[804,26],[804,0],[869,0],[869,54],[932,54],[932,388],[943,439],[964,469],[980,482],[993,604],[1000,918]],
    [[0,951],[24,827],[42,731],[66,765],[84,668],[116,609],[155,739],[180,818],[199,789],[237,704],[246,692],[277,680],[299,600],[329,583],[353,473],[373,338],[406,219],[437,191],[472,179],[533,97],[562,0],[744,0],[757,82],[769,167],[773,327],[770,494],[762,577],[793,667],[803,716],[827,670],[841,520],[861,367],[903,222],[917,205],[932,230],[956,338],[968,537],[985,571],[1000,728]]
  ][id-1];
  const p=[],random=mkRng(273+id),ragged=[1,4,5,6,8,10,13,16].includes(id);
  const crest=(id===8?roof*.27:id===2?roof*.17:[1,3,5,9,12,14,15].includes(id)?roof*.077:0);
  // 旧台南檐有厚度，北侧兵器、楼顶与火架要保留天空，不能共用上一层的底边。
  const inset=({1:37,3:48,4:32,5:8,6:17,13:81,14:82,16:49})[id]||0;
  const body=Math.max(1,roof-crest-inset);
  let X,Y;
  for(const [i,[u,v]]of ridges.entries()){
    const x=l+u*.001*W,y=t-body+v*.001*body;
    if(i&&ragged){
      const n=Math.ceil((x-X)/10);
      for(let j=1;j<n;j++)p.push([X+(x-X)*j/n,Math.max(t-body,Y+(y-Y)*j/n+(random()-.45)*(id===8?20:10))])
    }
    p.push([x,y]);X=x;Y=y
  }
  // 上墙、边坡、石台分开取样，桥上层不参与北墙裁切。
  c.save();path([...p,[r,t+a],[r-a,t+2],[l+a,t+2],[l,t+a]]);c.clip();
  const horizon=id===5?.274:0;
  c.drawImage(img,sx,sy+cut*horizon,sw,cut*(1-horizon),l,t-body,W,body+1);
  // 两侧退进的三角形是北墙的石基。石层贴削角落下，直至与护边相接。
  if(a)for(const sign of [1,-1]){
    c.save();c.scale(sign,1);c.translate(l,t);
    const n=Math.ceil(a/30);
    for(let i=0;i<n;i++){
      const h=a/n,y=i*h;
      c.drawImage(img,sx+sw*(.052+.015*(i%2)),sy+cut+(sh-cut)*(.396+.05*(i%4)),sw*.091,32,0,y,a+2,h+1);
      c.fillStyle=khVistaBand(c,0,y,0,y+h,pal.wall+'7e','#14101bc4');c.fillRect(0,y,a+2,h+1);
      c.fillStyle='#15131bc7';c.fillRect(0,y,a+2,2);c.fillRect(i%2?36:72,y,1.8,h)
    }
    c.restore()
  }
  c.restore();
  c.save();khVistaOutline(c,z);c.clip();
  c.drawImage(img,sx,sy+cut,sw,sh-cut,l,t,W,b-t);
  c.fillStyle=khVistaBand(c,0,t,0,b,'#070c1718','#0c10232d');c.fillRect(l,t,W,b-t);
  c.restore();
  // 断柱取同处断石的岩面作截面，斜柱的透视与原石环一致。
  if(id===2){
    for(const [x,w,k] of [[.166,.058,.10],[.741,.047,.064]]){
      c.save();c.translate(l+x*W,t-body+body*k);c.rotate(x<.5?.235:.188);
      c.scale(w*W,crest);
      path([[-1,.46],[-1.01,-.18],[-.82,-.51],[-.5,-.67],[.28,-.6],[.88,-.26],[1,.18],[.94,.49],[.36,.68],[-.66,.72]]);
      c.clip();picture(.254,.49,.08,.198,-1.03,-.68,2.05,1.52);c.restore()
    }
  }
  // 熔庭的两条熔流从黑岩口下泄，保留入池的完整边沿。
  if(id===10){
    for(const sign of [1,-1]){
      c.save();c.scale(sign,1);c.translate(l,t-body);c.scale(W,body);
      path([[.026,.47],[.034,.28],[.058,.26],[.088,.132],[.118,.058],[.134,.08],[.149,.013],[.17,.05],[.205,.22],[.193,.34],[.16,.36],[.143,.314],[.12,.319],[.113,.354],[.096,.391],[.086,.463],[.057,.478]]);
      c.clip();picture(.185,.376,.091,.386,.019,0,.19,.52);c.restore()
    }
  }
  // 原画的主殿上檐被图块上沿截去。取同院侧殿的完整瓦顶补回中央屋脊。
  if(id===8){
    c.save();c.translate(0,t-body);c.scale(W,crest);
    path([[-.102,.39],[-.092,.31],[-.09,.04],[-.074,.16],[-.018,-.63],[0,-1],[.018,-.63],[.075,.16],[.093,.04],[.09,.31],[.1,.39],[.071,.56],[.047,.66],[-.069,.57]]);
    c.clip();picture(.152,0,.144,.355,-.101,-1,.202,1.75);c.restore()
  }
  if(id===3){
    // 断羽渡两侧旗杆的横梁。
    for(const sign of [1,-1]){
      c.save();c.scale(sign,1);picture(.012,.856,.073,.067,l+.054*W,t-body-3,.066*W,14);c.restore()
    }
  }
  // 高炉、闸顶保留原有宽度，利用炉台与闸底同材质的压顶石收住立面。
  if(id===9||id===12||id===15){
    const ends=id===9?[.188,.812]:id===12?[.151,.849]:[.067,.933];
    const u=ends[0],d=ends[1]-u,y=t-body,h=Math.min(20,crest);
    c.save();c.translate(l+W*u,y);
    path([[-5,h*.23],[4,-h],[W*d-4,-h],[W*d+5,h*.23],[W*d+5,h*.57],[-5,h*.57]]);
    c.clip();picture(.02,.94,.87,.06,-5,-h,W*d+10,h*1.75);
    c.fillStyle=khVistaBand(c,0,-h,0,h*.55,'#10102124','#0c1016ab');
    c.fillRect(-6,-h,W*d+12,h*1.65);c.restore()
  }
  // 链尾入石墩。原画外侧第二条链的另一头超出图块，借同一闸上的锚座将它收在两侧。
  if(id===15){
    for(const sign of [1,-1]){
      c.save();c.scale(sign,1);c.translate(l,t-body);
      c.scale(W,body);
      // 同规格的后锚比前锚高一阶，链节按原来的斜率接进锚孔。
      path([[0,.892],[0,.65],[.007,.56],[.018,.469],[.039,.469],[.046,.492],[.052,.558],[.049,.6],[.056,.684],[.047,.747],[.029,.848]]);
      c.clip();
      picture(.033,.807,.045,.123,-.006,.632,.068,.287);
      picture(.033,.70,.068,.26,-.005,.446,.068,.26);c.restore()
    }
  }
}

// 每个摆件都依附石肩直段。北面靠墙，南面以实际脚底加入人物队列，通道和削角不摆东西。
// 行为 [相对区心横坐标, 北/南, 图格, 画宽, 镜向]，台面宽度、桥位不同，逐处留出空隙。
const KH_CRAG_DRESS=[
  [[327,1,10,113,1]],                         // 伐木营的营房和原木已在北景
  [[-352,1,1,154],[417,-1,1,96,1]],
  [[349,1,3,117]],                            // 津渡信物，给绞盘留位
  [[-351,-1,3,101,1]],
  [[-395,1,4,131]],
  [[345,1,5,133,1]],
  [],
  [[-397,1,6,109]],
  [[311,1,8,106,1]],
  [],
  [[-249,-1,10,98,1]],                         // 弩车本体在南边互动位
  [[344,1,11,109]],
  [[-537,1,10,127]],
  [[472,1,10,102]],
  [],
  [[-536,1,1,174],[559,-1,1,107,1]]
];
function khCragDetails(g,list,vis){
  if(g.bp?.id==='tq_gonggong')for(const q of g.bp.cols){
    if(vis(q.x,q.y,185))list.push([q.y,37,{x:q.x,y:q.y,prop:'pillar',q}])
  }
  for(const z of g.map.zones){
    for(const [dx,side,prop,width,flip] of KH_CRAG_DRESS[z.id-1]){
      if(z.id===13&&g.khLand?.flags.volley)continue;
      const x=z.x+dx,y=z.y+side*(z.box[3]-(side>0?34:14));
      if(vis(x,y,width+45))list.push([y,37,{x,y,prop,width,flip,r:width*.33}])
    }
  }
}
function khCragDim(g,x,y,w){
  // 以脚底判断遮挡，前排和骑乘伙伴也要看得清。战斗预警优先于前景。
  let alpha=g.seal?.closed ? .48:1;
  for(const u of g.units){
    if(!u.alive||Math.abs(u.x-x)>w*.49+21||u.y>y+9||u.y<y-w/KY-22)continue;
    const edge=Math.max(0,Math.abs(u.x-x)-w*.37);
    alpha=Math.min(alpha,.18+.82*Math.min(1,edge/(w*.12+21)))
  }
  return alpha
}
function khCragProp(c,g,o,Z){
  if(o.prop==='pillar')return khCragPillar(c,g,o.q,Z);
  const img=khVistaPic(g,'props');if(!img)return;
  const [x,y]=W2S(o.x,o.y),w=o.width,i=o.prop;
  c.save();c.translate(x,y);c.scale(o.flip?-Z:Z,Z);
  c.globalAlpha*=khCragDim(g,o.x,o.y,w);
  const shadow=c.createRadialGradient(0,0,0,0,0,w*.51);
  shadow.addColorStop(0,'#10121bdc');shadow.addColorStop(1,'#10111b00');
  c.save();c.scale(1,.24);c.fillStyle=shadow;c.fillRect(-w*.52,-w*.53,w*1.04,w*1.06);c.restore();
  const a=img.naturalWidth/4,b=img.naturalHeight/3;
  if(i===4){
    // 泉水从岩隙涌出，剔除原图上方独立悬石。
    c.beginPath();c.moveTo(-w*.5,0);c.lineTo(-w*.5,-w*.37);c.lineTo(-w*.16,-w*.39);
    c.lineTo(-w*.077,-w*.56);c.lineTo(-w*.054,-w*.71);c.lineTo(w*.033,-w*.69);
    c.lineTo(w*.073,-w*.42);c.lineTo(w*.5,-w*.4);c.lineTo(w*.5,w*.1);c.lineTo(-w*.5,w*.1);
    c.closePath();c.clip()
  }
  c.drawImage(img,i%4*a+2,Math.floor(i/4)*b+2,a-4,b-4,-w*.5,-w*.923,w,w);
  c.restore()
}
// 互动点仍使用原坐标和状态。扭转弩车改变朝向，引水和断流共用闸板。
// 引水渠的铜轮嵌在地面导轨上。天河闸兽口接入左侧暗渠，前沿用格栅收水。
function khCragSluice(c,img,river,open){
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='medium';c.globalAlpha*=.94;
  const line=(x,y,X,Y,w,tint)=>{
    c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);khVistaLine(c,tint,w)
  };
  const trim=(verts,fill,edge)=>{
    c.beginPath();for(const p of verts)c.lineTo(...p);c.closePath();
    if(fill){c.fillStyle=fill;c.fill()}if(edge)khVistaLine(c,edge,1.4)
  };
  const art=(vertices,...coords)=>{
    c.save();trim(vertices);c.clip();c.drawImage(img,...coords);c.restore()
  };
  if(river){
    // 台面原图的导轨在机关下方偏左。铜轮、齿座与后方水工建筑同源。
    c.drawImage(img,136,201,73,32,-37,1,69,26);
    c.drawImage(img,59,130,100,39,-47,-10,94,26);
    art([[-45,-7],[-45,-26],[-40,-40],[-32,-52],[-17,-61],[6,-63],[24,-57],[36,-47],[44,-32],[46,-9]],
        33,21,178,120,-45,-65,93,60);
    c.drawImage(img,65,88,63,78,-30,-43,43,54);
    c.drawImage(img,64,130,73,29,-34,-8,53,20);
    line(-17,-14,4,-14,3,open?'#90f0db':'#b88040');
    if(open)for(let i=0;i<4;i++)line(-12+i*6,13,-13+i*6,20+Math.sin(i+NOW*3)*2,2,'#75e4dad9');
    return
  }
  // 左侧有原画中的纵向排水道。短的横槽向它汇入，铺面格栅仍可踩踏。
  trim([[-80,-4],[-25,-4],[-25,9],[-84,9]],'#122126','#536866');
  if(open)line(-81,3,-26,3,7,'#2e7c83');
  for(let i=0;i<7;i++)line(-77+7*i,-4,-80+7*i,9,3,'#51635f');
  trim([[-41,-9],[41,-9],[52,10],[46,17],[-46,17],[-52,10]],'#193437','#112326');
  c.drawImage(img,55,554,93,51,-50,-8,100,27);
  trim([[-30,-12],[30,-12],[36,10],[-36,10]],'#0b1f20','#6b7c67');
  art([[-58,-50],[-53,-68],[-37,-74],[-22,-73],[-14,-82],[13,-82],[23,-73],[40,-74],[55,-65],[58,-49],[46,-47],[38,-38],[36,-2],[-36,-2],[-39,-38],[-47,-47]],
      634,0,505,228,-59,-82,118,84);
  for(const sign of [-1,1])c.drawImage(img,1418,0,90,162,sign*40-10,-42,21,47);
  if(open){
    c.drawImage(img,813,156,147,73,-21,-19,42,26);
    for(let i=0;i<6;i++)line(i*6-15,-10,i*6-16,5+2*Math.sin(NOW*5+i),1.3,'#d0ffff8c')
  }else{
    c.drawImage(img,292,82,57,69,-21,-37,42,40);
    c.drawImage(img,72,383,76,36,-22,-24,44,20)
  }
  for(let i=-4;i<=4;i++)line(i*7,5,i*8,12,2.8,'#677669');
  line(-35,12,35,12,2.6,'#172929')
}
function khCragStation(c,g,s,Z,done,held,near,available){
  const [x,y]=W2S(s.x,s.y),key=s.key,dim=Math.max(.35,khCragDim(g,s.x,s.y,94));
  const wheel=key==='sluice'||key==='flood',open=key==='sluice'?done:!done;
  const img=khVistaPic(g,wheel?'plate'+s.id:key==='volley'?'props':'plate3');
  c.save();c.translate(x,y);c.scale(Z,Z);c.globalAlpha*=dim;
  if(key!=='volley'){
    c.fillStyle='#0a0e1985';c.beginPath();c.ellipse(0,2,51,14,0,0,TAU);c.fill()
  }
  if(wheel&&img){
    khCragSluice(c,img,key==='sluice',open)
  }else if(key==='volley'&&img){
    const a=img.naturalWidth/4,b=img.naturalHeight/3;
    c.scale(done?-1:1,1);
    c.save();c.scale(1,.29);
    const contact=c.createRadialGradient(-7,-10,4,-7,-10,59);
    contact.addColorStop(0,'#080811da');contact.addColorStop(1,'#07071100');
    c.fillStyle=contact;c.fillRect(-67,-69,119,119);c.restore();
    c.drawImage(img,a+2,b*2+2,a-4,b-4,-58,-102,116,116)
  }else{
    const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
    const metal=(x,w)=>khVistaBand(c,x,0,x+w,0,'#d1ac72','#40342b');
    rect(-43,-10,86,14,'#271e20');rect(-42,-10,84,2,'#b79665');
    for(const sign of [-1,1]){
      const x=sign*32;
      rect(x-9,-52,18,51,'#211c23');rect(x-7,-51,14,49,metal(x-7,14));
      for(const y of [-50,-15])rect(x-9,y,18,5,'#443d39')
    }
    if(!wheel){
      // 绞盘和身后的渡口使用同一卷缆纹理，外圈保留自己的支架。
      if(img)c.drawImage(img,297,81,65,50,-30,-48,60,37);
      else rect(-29,-46,58,32,'#8d704e');
      for(const sign of [-1,1]){
        c.save();c.scale(sign,1);c.beginPath();c.moveTo(10,-31);
        c.quadraticCurveTo(29,-9,done?74:31,done?0:-36);
        khVistaLine(c,'#241811',5);khVistaLine(c,'#c49e62',2);c.restore()
      }
    }else{
      rect(-27,-47,54,37,'#19282d');
      for(let i=0;i<6;i++){
        const a=8*i-24;
        rect(a,-46,6,open?13:35,metal(a,6));
        if(open)rect(a,-33,6,26+4*Math.sin(NOW*4+i),'#80dce6b8')
      }
      c.translate(0,-55);c.fillStyle='#2d2b27';c.beginPath();c.arc(0,0,25,0,TAU);c.fill();
      c.strokeStyle='#a88951';c.lineWidth=4;c.stroke();
      for(let i=0;i<8;i++){c.rotate(TAU/8);rect(-2,-29,4,29,metal(-2,4))}
      c.fillStyle='#c59a56';c.beginPath();c.arc(0,0,7,0,TAU);c.fill()
    }
  }
  c.restore();
  if(!near||g.seal||raidFighting(g))return;
  txt(c,done?'已'+s.label:available?s.label:'清除守卫',x,y-(key==='volley'?114:96)*Z-3*Math.sin(NOW*2),
    '700 12px '+FONT,done?'#a3dbbd':available?'#ffdb87':'#c5bcad','center',3)
}
// 共工断柱。底部的机制圈由首领脚本原样绘制；这里只画柱身和碎石，按人物脚点排序。
function khCragPillar(c,g,q,Z){
  const [x,y]=W2S(q.x,q.y);
  c.save();c.translate(x,y);c.scale(Z,Z);
  c.globalAlpha*=khCragDim(g,q.x,q.y,62);
  const poly=(points,fill,line='#171c28')=>{
    c.beginPath();for(const [a,b] of points)c.lineTo(a,b);
    c.closePath();c.fillStyle=fill;c.fill();c.strokeStyle=line;c.lineWidth=1.7;c.stroke()
  };
  const stone=khVistaBand(c,-19,0,19,0,'#a4a09a','#373d52');
  const bronze=khVistaBand(c,-21,0,21,0,'#f5d391','#735239');
  function band(d,w,h,tint){
    poly([[-w,d-h],[-w,d],[-w*.57,d+5],[w*.57,d+5],[w,d],[w,d-h]],tint);
    poly([[-w,d-h],[-w*.57,d-h-5],[w*.57,d-h-5],[w,d-h],[w*.57,d-h+5],[-w*.57,d-h+5]],tint)
  }
  band(-2,23,10,stone);band(-12,21,5,bronze);
  if(q.alive){
    poly([[-17,-17],[-17,-94],[-11,-100],[9,-99],[17,-93],[17,-17],[9,-13],[-9,-13]],stone);
    poly([[-9,-14],[-9,-91],[9,-91],[9,-14]],'#354757','#b89b66');
    c.beginPath();c.moveTo(0,-28);c.lineTo(0,-78);
    khVistaLine(c,'#c79e58',2);
    for(const i of [0,1,2]){
      const a=i===1?7:4,d=-33-i*20;
      poly([[0,d-a-2],[-a,d],[0,d+a+2],[a,d]],bronze)
    }
    poly([[-17,-79],[-7,-72],[-13,-57],[-10,-71]],'#201f28');
    band(-86,20,6,bronze);band(-94,23,9,stone);
    poly([[-18,-103],[-16,-112],[-9,-108],[0,-116],[6,-111],[11,-113],[17,-103],[8,-100],[-11,-100]],stone);
    poly([[-15,-108],[0,-116],[-5,-110],[9,-109],[3,-103],[-10,-104]],'#c1b29b')
  }else{
    for(const [a,d,w] of [[-10,-15,10],[10,-13,12],[-18,7,7],[17,10,5],[-1,12,5]]){
      poly([[a-w,d],[a-w*.52,d-w],[a+w*.45,d-w*.72],[a+w,d],[a,d+w*.36]],stone)
    }
  }
  c.restore()
}
