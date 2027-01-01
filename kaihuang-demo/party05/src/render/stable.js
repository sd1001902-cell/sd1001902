// 本地样板。北侧厩舍贴近无头骑士封场，两翼是从街道入场的留口。
// 缩放和构图按距离连续过渡，行走、场地描边与冲锋预警读取相同的拐点。
function ntYardWeight(g,x,y){
  if(g.dgId!=='night'||y<=0)return 0;
  const e=clamp(Math.min(x-970,3200-x,y,1920-y)/395,0,1);
  return e*e*(3-2*e)
}
// 窄屏远端风筝时，东南角的玩家和首领之间必须容下两侧按钮的安全距离。
function ntYardScale(g,x,y){
  if(g.night?.type!=='nt_rider')return lerp(.5,.59,clamp((Math.abs(x-2100)-330)/340,0,1));
  const b=g.boss;
  if(!b?.alive)return .514;
  const gap=HUD.btn[5].x-HUD.btn[5].r-58-(HUD.basic.x+HUD.basic.w+60);
  // 当猎人在河岸、首领还靠近北侧马厩时，下方给自己多留一步，收住镜头上沿。
  const north=(y-b.y)*KY+Math.max(206,khBossHeight(b));
  const scaleY=(Math.min(LH-125,HUD.vitals.y-79)-80)/Math.max(1,north);
  return clamp(Math.min(scaleY,gap/Math.max(1,Math.abs(x-b.x))),.33,.514)
}
function ntYardView(g,x,y,fx,fy,k,z){
  const battle=g.night?.type==='nt_rider';
  const eye=clamp(2100-x,-240,240);
  const px=clamp(x+eye*.94+clamp(1-Math.abs(x-2100)/650,0,1)*43,1480,2720);
  // 入场时顺着队列向前看，开战后保证远程和冲锋目标都留在按钮上沿。
  let target=battle?lerp(2100,fx,.115):px;
  // 左侧避开十人队框与统计，右侧留出整套技能盘以及镜头追随时的余量。
  if(battle){
    const minX=Math.min(LW*.43,HUD.basic.x+HUD.basic.w+47);
    const maxX=Math.max(LW*.57,HUD.btn[5].x-HUD.btn[5].r-58);
    if(g.boss?.alive)target=clamp(target,g.boss.x-(maxX-LW/2)/z,g.boss.x+(LW/2-minX-13)/z);
    target=clamp(target,x-(maxX-LW/2)/z,x+(LW/2-minX)/z)
  }
  let cy=battle?lerp(947,fy,.28):clamp(.87*y+152,y-146,y+145);
  cy=clamp(cy,y-(LH*.5-146)/(z*KY),y+(LH*.5-113)/(z*KY));
  if(battle){
    const b=g.boss,anchor=y-(LH*.5-162)/(z*KY);
    cy=Math.max(cy,anchor);
    if(b?.alive){
      const s=z*KY,base=b.y+(LH*.5-80-Math.max(206,khBossHeight(b))*z)/s;
      const lo=y-(Math.min(LH-125,HUD.vitals.y-79)-LH*.5)/s;
      cy=Math.max(lo,Math.min(cy,base))
    }
  }
  return [lerp(fx,target,k),lerp(fy,cy,k)]
}
const NT_YARD_ART=[
 // 道具、落脚点、宽度。与十人队按脚底排序。两侧主通路与封场均不放立柱。
 [10,1238,218,218],[14,1447,156,236],[10,1510,188,148],
 [0,1302,304,218],[9,1116,413,92],[1,1176,436,141],[8,1280,538,102,1],
 [6,1048,643,135],[18,1528,594,112],[4,1583,579,133],[2,1683,652,158],
 [17,1427,677,81],[22,1639,716,99],[9,1765,570,80],
 [17,1184,1217,78],[19,1278,1201,133],[5,1414,1243,130],[6,1337,1327,118],
 [20,1218,1373,236],[14,1452,1491,254],[15,1518,1397,92],[21,1442,1721,270],
 // 临河灯与草石只占石沿和堤顶。弯处按物件底座的宽度向内退，空出泄水洞。
 [17,1554,1260,78],[7,1724,1321,68],[15,1658,1296,70],[22,1805,1277,56],[22,1508,1211,48],[15,1465,1190,62],
 [17,1998,1259,74],[22,1880,1255,49],[22,2380,1396,52],[15,1941,1251,59],[15,2274,1419,83],[17,2334,1425,78],
 [15,2550,1285,92],[22,2611,1285,50],[7,2666,1274,74],[14,2776,1494,242,1],
 [4,2738,554,122,1],[1,2860,581,148,1],[12,2497,572,156],[15,2445,587,68],
 [17,2659,644,75],[22,2541,592,68],[3,2285,629,150],[4,2225,630,110],
 [10,2824,415,262],[14,2701,298,245,1],[10,2752,1677,216],[10,1390,1819,203],
 [18,2359,589,94],[22,2127,563,76],[22,2624,616,64]
];
function ntYardCast(g,list,vis){
  for(const [tile,x,y,w,flip] of NT_YARD_ART){
    if(vis(x,y,w+55))list.push([y,37,{yard:tile,x,y,w,flip}])
  }
}
function ntYardSprite(c,g,o,Z){
  const art=khVistaPic(g,o.yard>=12?'course':'stock');
  if(!art)return;
  const [x,y]=W2S(o.x,o.y),i=o.yard%12,w=o.w*Z,v=art.naturalWidth/4,h=art.naturalHeight/3;
  const t=g.t*2.4+o.x;
  const fade=g.party.some(p=>p.alive&&Math.abs(p.x-o.x)<o.w*.48&&o.y-p.y<o.w*1.53&&p.y<o.y+12);
  c.save();c.translate(x,y);if(o.flip)c.scale(-1,1);
  const shadow=c.createRadialGradient(0,0,1,0,0,w*.56);
  shadow.addColorStop(0,'#0a0615bb');shadow.addColorStop(1,'#04051700');
  c.save();c.scale(1,.34);c.fillStyle=shadow;c.fillRect(-w*.6,-w*.6,w*1.2,w*1.2);c.restore();
  c.globalAlpha=g.crown?ntStreetAlpha(g,o,o.w*.48,o.w*.95):fade?.28:1;
  if(o.yard===15||o.yard===22){
    c.fillStyle='#0e0b1c94';c.beginPath();c.ellipse(w*.025,-w*.014,w*.41,w*.076,0,0,TAU);c.fill()
  }
  // 白马的图格在蹄下多留了约一成半的透明区。让落蹄点和脚下的投影重合。
  const col=i%4,row=Math.floor(i/4),dy=o.yard===8?.851:o.yard===12?.99:o.yard===22?.8:i===11?.73:.91;
  if(o.yard===8){
    for(const [dx,dy] of [[-.31,-.04],[-.12,-.02],[.13,-.04],[.28,-.02]]){
      c.beginPath();c.ellipse(dx*w,dy*w,w*.094,w*.033,0,0,TAU);
      c.fillStyle='#0b0812a8';c.fill()
    }
  }
  c.drawImage(art,col*v+2,row*h+1,v-4,h-4,-w*.5,-w*dy,w,w);
  if((o.yard===7||o.yard===0||o.yard===17)&&!FX.low){
    const f=w*(.56+.045*Math.sin(t*4)),yy=-w*(o.yard===17?.63:i===7?.67:.46);
    const glow=c.createRadialGradient(0,yy,0,0,yy,f);
    glow.addColorStop(0,o.yard===17||i===7?'#ffb141a9':'#ffaf341f');glow.addColorStop(1,'#ff942000');
    c.fillStyle=glow;c.fillRect(-f,yy-f,2*f,2*f)
  }
  c.restore()
}
// 两侧街面沿原画的石缝交错收边。路肩属于马场底图，与原来两侧石地共用一层。
// 原图坐标按 900 × 900 标定，泥地一段跟随西侧路缘，不再另外铺一块小砖。
function ntYardVerge(c){
  const ends=[[81,-6],[86,84],[107,99],[104,119],[129,124],[127,152],[98,156],[93,210],
    [115,219],[112,268],[79,273],[79,316],[92,320],[89,350],[118,359],[108,394],
    [111,406],[104,431],[73,437],[71,449],[90,453],[87,484],[80,501],[58,500],
    [52,535],[74,538],[85,554],[84,579],[113,581],[111,606],[78,609],[76,652],
    [104,657],[99,706],[78,723],[48,771],[39,802],[40,842],[14,884],[9,904]];
  const rng=mkRng(273);
  for(const s of [1,-1]){
    c.save();c.translate(s===1?950:3250,0);c.scale(s*1151/900,1920/900);
    // 东西两翼的砖面一大一小，沿实图的缺口保留几颗碎石和漏下的干草。
    c.beginPath();c.moveTo(-2,-6);
    for(const [x,y] of ends)c.lineTo(x,y);
    c.lineTo(-2,904);c.closePath();
    c.globalCompositeOperation='destination-out';c.fillStyle='#000';c.fill();
    c.lineJoin='round';for(const w of [43,24,13])khVistaLine(c,'#00000034',w);
    c.globalCompositeOperation='source-over';
    c.beginPath();for(const [x,y] of ends)c.lineTo(x,y);
    c.lineJoin='round';khVistaLine(c,'#15122021',23);khVistaLine(c,'#17142444',2);
    for(let i=1;i<ends.length;i++){
      const [x1,y1]=ends[i-1],[x2,y2]=ends[i];
      for(let j=0;j<Math.hypot(x2-x1,y2-y1)*.47;j++){
        const t=rng(),x=x1+(x2-x1)*t+(rng()+rng()-1)*33,y=y1+(y2-y1)*t;
        if(x<4)continue;
        const d=rng()**3*3.7+.45;
        c.fillStyle='#10142185';c.beginPath();c.ellipse(x,y+.7,d,d*.55,0,0,TAU);c.fill();
        c.fillStyle=rng()<.72?'#686066a2':s===1?'#bb8a4a88':'#74774791';
        c.beginPath();c.ellipse(x,y,d*.87,d*.45,0,0,TAU);c.fill();
        if(d>3){c.fillStyle='#f1dab458';c.fillRect(x-2,y-1,3,.7)}
      }
    }
    c.restore()
  }
}
// 水域侧壁只使用现有的两个陆水边。岸石落在陆侧，河里的深浅带和反光裁在水内。
function ntYardShore(c,brook,a){
  const rim=a.water.rim,rng=mkRng(7711),u=brook.naturalWidth/900,v=brook.naturalHeight/450;
  const rocks=[
    [25,385,126,64,[[0,42],[30,8],[67,4],[90,0],[119,18],[126,42],[105,55],[68,62],[8,54]]],
    [183,378,159,72,[[0,51],[36,29],[64,10],[104,3],[130,6],[155,25],[125,43],[103,69],[50,61]]],
    [494,380,140,70,[[1,59],[35,24],[61,3],[87,8],[99,22],[120,19],[139,36],[119,59],[64,68],[28,64]]],
    [712,368,173,81,[[2,56],[18,30],[68,23],[104,5],[119,3],[167,28],[173,59],[157,72],[71,78],[31,75]]]
  ];
  for(const s of [1,-1]){
    const [x1,y1]=rim[s===1?7:0], [x2,y2]=rim[s===1?8:9];
    const x=a.x+x1,y=a.y+y1,dx=(x2-x1)/(y2-y1),h=y2-y1;
    c.save();c.beginPath();ntArenaPath(c,a.water,a.x,a.y,1,1);c.clip();
    c.transform(s,0,dx,1,x,y);
    const dye=c.createLinearGradient(0,0,114,0);
    dye.addColorStop(0,'#061328cb');dye.addColorStop(.29,'#1d62657e');
    dye.addColorStop(.64,'#64989221');dye.addColorStop(1,'#8ecbbc00');
    c.fillStyle=dye;c.fillRect(0,0,114,h);
    for(let i=0;i<105;i++){
      const py=rng()*h,px=rng()**2*38;
      c.fillStyle=i%3?'#9cf9db50':'#90baa844';
      c.beginPath();c.ellipse(px,py,2+rng()*9,.8+rng(),-.21,0,TAU);c.fill()
    }
    c.restore();
    c.save();c.translate(x,y);c.scale(s,1);
    const edge=Y=>Y*dx*s;
    c.save();c.transform(1,0,dx*s,1,0,0);
    const shore=c.createLinearGradient(-95,0,17,0);
    for(const [where,shade] of [[0,'#2e2b2400'],[.54,'#48452bd5'],[.83,'#35302be3'],[.91,'#27363ec2'],[1,'#13223200']])shore.addColorStop(where,shade);
    c.fillStyle=shore;c.fillRect(-95,0,112,h);
    c.restore();
    for(let py=21,i=0;py<h+54;i++){
      const px=edge(py),w=46+rng()*50,H=w*(.81+rng()*.46),l=px-w+7+rng()*9;
      c.save();c.translate(px-w*.34,py+8);c.scale(w*.9,H*.96);
      const shade=c.createRadialGradient(0,0,0,0,0,1);
      shade.addColorStop(0,'#0d1929ea');shade.addColorStop(1,'#0e172400');c.fillStyle=shade;
      c.fillRect(-1,-1,2,2);c.restore();
      const [rx,ry,rw,rh,corners]=rocks[(i+(s===1?0:2))%rocks.length];
      c.save();c.translate(l,py-H*.5);c.scale(w/rw,H/rh);
      c.beginPath();for(const [a,b] of corners)c.lineTo(a,b);c.closePath();c.clip();
      c.drawImage(brook,rx*u,ry*v,rw*u,rh*v,0,0,rw,rh);
      c.fillStyle=khVistaBand(c,0,0,0,rh,'#58442452','#1c182395');c.fillRect(0,0,rw,rh);c.restore();
      for(let j=0;j<17;j++){
        const axis=l+9+rng()*28,base=py+rng()*26;
        const dx=(rng()-.5)*41,dy=14+rng()*28;
        c.beginPath();c.moveTo(axis-1,base);c.quadraticCurveTo(axis+dx*.25,base-dy*.65,axis+dx,base-dy);
        c.lineTo(axis+4,base-3);c.fillStyle=j%2?'#a6a14e91':'#545d23bd';c.fill()
      }
      for(let j=0;j<5;j++){
        const left=px+2+rng()*13,Y=py+H*.14+rng()*14;
        c.fillStyle=j%2?'#77c8b899':'#abe1c248';c.fillRect(left,Y,4+rng()*14,.9+rng()*2)
      }
      for(let j=0;j<13;j++){
        const X=px-rng()*w-20,Y=py+H*(.24-rng()*.21),r=1+rng()**2*5;
        c.beginPath();c.ellipse(X,Y,r,r*.75,0,0,TAU);c.fillStyle='#1b1624a7';c.fill();
        c.fillStyle=j%3?'#70804da9':'#98918a9e';c.fillRect(X-r*.6,Y-r*.67,r*1.35,r*.55)
      }
      py+=H*(.51+rng()*.26)
    }
    c.restore()
  }
}
// 两个街口的石板和跑马场单独铺装。打断东西两侧围栏，骑兵与队伍走中间。
function ntYardBake(art,road,stock,brook,a){
  const w=2300,h=1920,q=1.25,cv=mkCv(w*q,h*q*KY),c=cv.getContext('2d');
  c.scale(q,q*KY);c.translate(-950,0);
  c.drawImage(road,950,0,1151,h);
  c.save();c.translate(4200,0);c.scale(-1,1);c.drawImage(road,950,0,1151,h);c.restore();
  c.fillStyle='#08112842';c.fillRect(950,0,w,h);
  ntYardVerge(c);
  const left=1512,width=1176,wall=543;
  // 从北墙背后露出的树冠。按屋脊遮挡，不参加前景人物的绘制排序。
  const sw=stock.naturalWidth/4,sh=stock.naturalHeight/3;
  c.save();
  c.fillStyle='#10192b';c.fillRect(1530,0,1140,245);
  for(const [x,y,w] of [[1565,-7,253],[1708,-24,305],[1904,3,241],[2073,-48,286],[2262,-20,261],[2434,-41,312],[2627,1,257]]){
    c.save();c.translate(x,y);if(x%2)c.scale(-1,1);
    c.drawImage(stock,2*sw+2,2*sh+1,sw-4,sh*.62,-w/2,0,w,w);c.restore()
  }
  c.fillStyle=khVistaBand(c,0,0,0,263,'#08152cae','#15152d63');c.fillRect(1492,0,1200,245);
  c.restore();
  // 画幅上沿保留横向屋脊，下沿只做石栏和土路的过渡。
  const A=art.naturalWidth,B=art.naturalHeight,split=Math.round(.39*B);
  c.save();c.beginPath();
  c.moveTo(left,wall);c.lineTo(left,221);c.lineTo(1530,199);c.lineTo(1680,195);
  c.lineTo(2099,175);c.lineTo(2470,190);c.lineTo(2660,190);c.lineTo(2688,236);
  c.lineTo(2688,wall);c.closePath();c.clip();
  c.drawImage(art,0,0,A,split,left,165,width,wall-164);
  c.restore();
  c.fillStyle=khVistaBand(c,0,202,0,wall,'#101c374d','#18132a11');c.fillRect(left,177,width,wall-177);
  ntYardCourse(c,art,brook,a);
  c.globalCompositeOperation='destination-out';
  for(const [x,y,u,v] of [[0,1920,0,1890],[0,0,0,58]]){
    c.fillStyle=khVistaBand(c,x,y,u,v,'#000','#0000');
    c.fillRect(950,0,w,h)
  }
  return cv
}
function ntYardGround(c,g,S){
  const art=khVistaPic(g,'yard'),road=khVistaPic(g,'road');
  const stock=khVistaPic(g,'stock'),brook=khVistaPic(g,'brook'),a=g.map.arenas.find(v=>v.boss==='nt_rider');
    if(!road||!art||!stock||!brook||!a?.water)return false;
  if(!S.yard)S.yard=ntYardBake(art,road,stock,brook,a);
  c.drawImage(S.yard,950,0,2300,1920);
  if(!FX.low){
    c.save();c.beginPath();ntArenaPath(c,a.water,a.x,a.y,1,1);c.clip();
    for(let n=0;n<39;n++){
      const x=1550+(n*239+g.t*24)%1110,y=1320+(n*91%565),w=7+7*Math.sin(g.t*1.4+n*1.9);
      c.fillStyle='rgba(176,240,242,'+(.1+.3*w/14)+')';c.beginPath();c.ellipse(x,y,w,1.8,.1,0,TAU);c.fill()
    }
    c.restore();
    // 灯火映到石沿，尘粒只在北侧檐下飘动。场地中心留给冲锋与安全区。
    for(const i of [0,1,2,3,4,5,6]){
      const x=1512+1176*[.101,.175,.255,.5,.746,.824,.899][i];
      const k=72+Math.sin(g.t*2+i)*7,y=i===3?327:397;
      const v=c.createRadialGradient(x,y,1,x,y,k);
      v.addColorStop(0,'#ffd4777e');v.addColorStop(1,'#ffc04b00');
      c.fillStyle=v;c.fillRect(x-k,y-k,k*2,k*2)
    }
    const ran=mkRng(1577);
    for(let n=0;n<48;n++){
      const x=1030+ran()*1820,t=(g.t*(.08+ran()*.035)+ran())%1,yy=440+ran()*150;
      c.fillStyle='rgba(255,212,115,'+(.65*Math.sin(t*PI))+')';
      c.beginPath();c.ellipse(x+12*Math.sin(t*7+n),yy-180*t,1.4,2.7,t*2,0,TAU);c.fill()
    }
  }
  return true
}
// 马厩檐下及河堤仍沿封场。两处通街口只铺砂砾，路肩叠在原石道上。
function ntYardSand(c,pt){
  c.beginPath();
  for(let i=0;i<=8;i++)c.lineTo(...pt(i));
  for(let i=14;i<=21;i++)c.lineTo(...pt(i));
  c.closePath()
}
function ntYardSoil(c,art,side=0){
  const w=art.naturalWidth,h=art.naturalHeight;
  const surface=()=>c.drawImage(art,w*.207,h*.50,w*.586,h*.34,1290,541,1550,1000);
  surface();
  // 只在压进街道的薄砂处沿画幅边缘折返取样，避免拉长场地纹理。
  if(side){
    c.save();c.translate(2*(side>0?1290:2840),0);c.scale(-1,1);surface();c.restore()
  }
  const earth=c.createLinearGradient(1657,564,2489,1486);
  earth.addColorStop(0,'#121c3c86');earth.addColorStop(.43,'#22182b48');earth.addColorStop(.9,'#1f1d3291');
  c.fillStyle=earth;c.fillRect(975,541,2250,1000)
}
// 车道的砂石厚度由蹄印方向、地砖缺口和砂粒三种尺度决定。只在首次铺地时生成。
// 烘焙小片不读回主画布，也不保留在场景缓存内。
function ntYardAprons(c,art,pt){
  const rng=mkRng(8331),noise=new Float32Array(64*64);
  for(let i=0;i<noise.length;i++)noise[i]=rng()-.5;
  function grain(x,y){
    const u=x|0,v=y|0,t=(u&63)+(v&63)*64;
    return lerp(lerp(noise[t],noise[(t+1)&4095],x-u),
      lerp(noise[(t+64)&4095],noise[(t+65)&4095],x-u),y-v)
  }
  for(const s of [1,-1]){
    const east=s<0,[x,y]=pt(east?8:0),[u,v]=pt(east?14:21);
    const l=east?x-12:1020,w=east?3180-l:u+12-l,h=Math.round((v-y)*KY);
    const sheet=mkCv(w,h),brush=sheet.getContext('2d');
    const mw=Math.ceil(w/2),mh=Math.ceil(h/2),mask=mkCv(mw,mh),m=mask.getContext('2d'),field=m.createImageData(mw,mh);
    for(let j=0;j<mh;j++){
      const f=(j+.5)/mh,wy=lerp(y,v,f),lip=lerp(x,u,f),k=4*f*(1-f);
      const lane=(wy-(east?1023:946))/136,run=1/(1+lane**4);
      const reach=k*(96+241*run),fall=Math.max(3,k*(95+185*run));
      for(let i=0;i<mw;i++){
        const depth=(l+i*2-lip)*s;
        const grit=grain(i/26,j/13.5)*118+grain(i/7,j/4.5)*67+grain(i/1.95,j/1.55)*38+(rng()-.5)*26;
        const t=clamp((depth+reach+grit*k)/fall,0,1);
        field.data[(j*mw+i)*4+3]=255*Math.max(t*t*(3-2*t),clamp(1+depth/27,0,1))
      }
    }
    m.putImageData(field,0,0);
    brush.save();brush.scale(1,h/(v-y));brush.translate(-l,-y);ntYardSoil(brush,art,s);brush.restore();
    brush.globalCompositeOperation='destination-in';brush.drawImage(mask,0,0,w,h);
    c.drawImage(sheet,l,y,w,v-y);
    sheet.width=mask.width=1;
  }
}
function ntYardWear(c){
  const rng=mkRng(1953);
  for(const s of [1,-1]){
    const east=s<0;
    c.save();c.translate(east?3200:1000,east?1033:953);c.scale(s,1);
    const road=x=>Math.sin(x*.007)*-16+(east?-76:13)*x/835;
    // 辙印被蹄印和石块打断，顺着车道逐段压深、摊薄。
    for(const side of [-1,1]){
      let x=90+rng()*85;
      while(x<718){
        const d=17+rng()*55,fade=Math.sin(PI*x/800);
        const yy=t=>road(t)+side*(39+Math.sin(t*.018)*3)+(rng()-.5)*5;
        const a=yy(x),b=yy(x+d);
        c.save();c.globalAlpha=fade*(.42+rng()*.55);
        c.beginPath();c.moveTo(x,a);c.quadraticCurveTo(x+d*.55,(a+b)*.5-4,x+d,b);
        c.quadraticCurveTo(x+d*.54,(a+b)*.5+4+rng()*11,x,a);
        c.fillStyle='#3b232755';c.fill();
        c.beginPath();c.moveTo(x,a-2);c.lineTo(x+d*.69,b-2);
        khVistaLine(c,'#dbad7354',1.5);c.restore();
        x+=d+rng()*19-7
      }
    }
    // 薄砂里露出砾石的破口和向光的上缘，不照着入场边界排成一列。
    for(let j=0;j<73;j++){
      const X=137+rng()*436,Y=road(X)+(rng()+rng()-1)*226;
      const big=Math.abs(Y-road(X))>80&&j%3===0;
      for(let i=0;i<10;i++){
        const x=X+75*(rng()+rng()-1),y=Y+63*(rng()+rng()-1);
        const r=big&&!i?8+rng()*12:1+Math.pow(rng(),3)*5,stone=rng()<.47||big;
        c.save();c.translate(x,y);c.rotate((rng()-.5)*.7);
        c.beginPath();c.moveTo(-r,0);c.lineTo(-r*.37,-r*.78);c.lineTo(r*.74,-r*.51);
        c.lineTo(r,r*.3);c.lineTo(-r*.68,r*.56);c.closePath();
        c.fillStyle=stone?'#211c25b0':'#583b3092';c.fill();
        c.translate(0,-r*.23);c.beginPath();c.moveTo(-r,0);c.lineTo(-r*.37,-r*.78);
        c.lineTo(r*.74,-r*.51);c.lineTo(r,r*.11);c.lineTo(-r*.63,r*.27);c.closePath();
        c.fillStyle=stone?'#625964cc':'#b58d639c';c.fill();
        c.beginPath();c.moveTo(-r*.52,-r*.53);c.lineTo(-r*.34,-r*.74);c.lineTo(r*.48,-r*.56);
        khVistaLine(c,stone?'#beb1a972':'#ffd18954',1.2);
        c.restore()
      }
    }
    c.restore()
  }
}
// 演武场实线收在厩前和岸边，两侧是开放的车道。
function ntYardCourse(c,art,brook,a){
  const rand=mkRng(1972),X=a.x,Y=a.y;
  const pt=i=>[X+a.rim[i][0],Y+a.rim[i][1]];
  const path=(room,dy=0)=>{c.beginPath();ntArenaPath(c,room,X,Y+dy,1,1)};
  c.save();c.lineJoin='round';c.lineCap='round';
  c.save();path(a.water);c.clip();
  c.drawImage(brook,1497,1165,1238,803);c.fillStyle='#08193750';c.fillRect(1497,1165,1238,803);
  c.restore();
  ntYardShore(c,brook,a);
  // 从石台落到河面的暗部，迎水面做出块石和拱洞。
  for(let i=14;i<21;i++){
    const [x,y]=pt(i),[x2,y2]=pt(i+1),u=x2-x,v=y2-y,d=Math.hypot(u,v);
    c.save();c.transform(u/d,v/d,0,1,x,y);
    c.fillStyle='#08142695';c.fillRect(0,0,d+1,95);
    c.fillStyle=khVistaBand(c,0,0,0,82,'#433937','#132339');c.fillRect(0,0,d+1,82);
    const n=Math.round(d/44),w=d/n;
    for(let j=0;j<n;j++){
      c.fillStyle=j%2?'#bba99820':'#312f3f6d';c.fillRect(j*w,13,w-2,65);
      c.fillStyle='#090e2038';c.fillRect(j*w+3,38,w-6,3);
      if(j===1||j===n-1){
        c.fillStyle='#0b1423';c.beginPath();c.arc((j+.5)*w,54,w*.34,PI,TAU);c.lineTo((j+.84)*w,81);c.lineTo((j+.16)*w,81);c.fill()
      }
    }
    c.fillStyle='#61cecf54';c.fillRect(0,84,d,3);c.restore()
  }
  ntYardAprons(c,art,pt);
  ntYardSand(c,pt);
  c.save();c.clip();
  ntYardSoil(c,art);
  // 追马弯道和蹄印仍然沿用原路线。
  const track=()=>{
    c.beginPath();
    for(let i=0;i<=112;i++){
      const p=ntYardTrack(a,i/112);if(i)c.lineTo(p.x,p.y);else c.moveTo(p.x,p.y)
    }
    c.closePath()
  };
  track();
  for(let i=0;i<7;i++)khVistaLine(c,'#eec17a0a',152-i*19);
  khVistaLine(c,'#592c201a',34);
  khVistaLine(c,'#74513a36',7,[18,10,119,40,60,55]);
  for(let i=0;i<189;i++){
    const {x,y,f}=ntYardTrack(a,(i+rand()*.65)/189);
    c.save();c.translate(x,y);c.rotate(f);c.translate(0,(i%2?-1:1)*(4+rand()*19));
    c.rotate(rand()*.46-.23);c.beginPath();c.arc(0,0,3+rand()*2,-2.45,2.45);
    khVistaLine(c,rand()<.5?'#4a281e72':'#47241c4c',1.7+rand()*1.4);c.restore()
  }
  // 栏边有被马蹄带进来的枫叶，中心尽量干净。
  for(let i=0;i<235;i++){
    const x=1420+rand()*1340,y=620+rand()*847;
    if(Math.min(Math.hypot(x-1600,y-1260),Math.hypot(x-2630,y-1190),Math.hypot(x-1560,y-747))>235)continue;
    c.save();c.translate(x,y);c.rotate(rand()*TAU);
    c.fillStyle=['#dca148aa','#e4b64ba8','#88402188','#975226aa'][i%4];
    c.beginPath();c.moveTo(-6,0);c.lineTo(1,-4);c.lineTo(5,-1);c.lineTo(3,3);c.closePath();c.fill();c.restore()
  }
  c.beginPath();
  for(let i=0;i<=8;i++)c.lineTo(...pt(i));
  c.moveTo(...pt(14));
  for(let i=15;i<=21;i++)c.lineTo(...pt(i));
  for(let i=0;i<7;i++)khVistaLine(c,'#1e152925',14+i*10);
  c.restore();
  ntYardWear(c);
  // 入口只留蹄印和土路。石沿跟随两段真实边界，北侧木栏落在石沿上。
  for(let i=0;i<a.rim.length;i++){
    if(i>=8&&i<14||i>=21)continue;
    const [x,y]=pt(i),[x2,y2]=pt((i+1)%a.rim.length),u=x2-x,v=y2-y,d=Math.hypot(u,v);
    const n=Math.ceil(d/34),step=d/n;
    c.save();c.translate(x,y);c.rotate(Math.atan2(v,u));
    c.fillStyle='#181626';c.fillRect(-2,-14,d+4,25);
    for(let j=0;j<n;j++){
      const t=j*step,b=17+rand()*6;
      c.fillStyle=['#69606a','#615a66','#726569','#514f60'][Math.floor(rand()*4)];
      c.fillRect(t,-12,step-1.8,b);
      c.fillStyle='#caba9777';c.fillRect(t+1,b-16,step-4,2.5);
      c.fillStyle='#e6ac6526';c.fillRect(t+1,-10,step-6,4);
    }
    for(let j=0;j<d*.35;j++){
      const t=rand()*d,o=rand()*rand()*67+7;
      c.fillStyle=rand()<.3?'#d79f5378':'#301b2260';
      c.beginPath();c.ellipse(t,o,1+rand()*3,1+rand(),rand()*PI,0,TAU);c.fill();
    }
    c.restore();
    if(i<8){
      const posts=Math.ceil(d/96);
      c.save();c.transform(u/d,v/d,0,1,x,y);
      c.fillStyle='#1913216b';c.fillRect(0,5,d,14);
      for(let j=0;j<=posts;j++)c.fillRect(j*d/posts-6,5,12,23);
      for(let j=0;j<2;j++){
        const t=-19-j*19;
        c.fillStyle='#221825';c.fillRect(0,t,d,12);c.fillStyle='#71452d';c.fillRect(0,t+1,d,7);
        c.fillStyle='#d59755';c.fillRect(0,t+1,d,2)
      }
      c.restore();
      for(let j=0;j<=posts;j++){
        const xx=x+u*j/posts,yy=y+v*j/posts;
        c.fillStyle='#2a1c25';c.fillRect(xx-6,yy-51,13,54);c.fillStyle='#925b39';c.fillRect(xx-4,yy-48,7,48);
        c.fillStyle='#f2bf6c';c.fillRect(xx-5,yy-48,10,4);c.fillRect(xx-5,yy-15,10,2)
      }
    }
  }
  c.restore()
}
