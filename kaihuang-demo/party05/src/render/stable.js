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
 [10,1055,270,282],[14,1447,156,236],[10,1281,143,166],
 [0,1050,299,222],[9,1116,413,92],[1,1176,436,141],[8,1280,538,102,1],
 [6,1048,643,135],[18,1528,594,112],[4,1583,579,133],[2,1683,652,158],
 [17,1427,677,81],[22,1639,716,99],[9,1765,570,80],
 [17,1471,965,78],[19,1512,1109,133],[5,1414,1243,130],[6,1337,1327,118],
 [20,1218,1373,236],[14,1452,1491,254],[15,1549,1432,120],[21,1442,1721,270],
 [17,1554,1260,78],[7,1724,1359,68],[15,1739,1473,91],[22,1805,1319,67],[22,1591,1137,48],[15,1471,1139,62],
 [17,1998,1267,74],[22,1902,1277,58],[22,2373,1442,59],[15,1965,1374,77],[15,2287,1531,134],[17,2334,1466,78],
 [15,2566,1384,131],[22,2590,1337,84],[7,2666,1274,74],[14,2776,1494,242,1],
 [4,2660,584,127,1],[1,2790,709,150,1],[12,2641,964,204],[15,2604,993,79],
 [17,2705,1040,75],[22,2684,979,88],[3,2285,629,150],[4,2225,630,110],
 [10,2824,415,262],[14,2701,298,245,1],[10,2752,1677,216],[10,1390,1819,203],
 [18,2359,589,94],[22,2127,563,76],[22,2462,559,79]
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
  c.globalAlpha=fade?.28:1;
  const col=i%4,row=Math.floor(i/4),dy=o.yard===12?.99:o.yard===22?.8:i===11?.73:.91;
  c.drawImage(art,col*v+2,row*h+1,v-4,h-4,-w*.5,-w*dy,w,w);
  if((o.yard===7||o.yard===0||o.yard===17)&&!FX.low){
    const f=w*(.56+.045*Math.sin(t*4)),yy=-w*(o.yard===17?.63:i===7?.67:.46);
    const glow=c.createRadialGradient(0,yy,0,0,yy,f);
    glow.addColorStop(0,o.yard===17||i===7?'#ffb141a9':'#ffaf341f');glow.addColorStop(1,'#ff942000');
    c.fillStyle=glow;c.fillRect(-f,yy-f,2*f,2*f)
  }
  c.restore()
}
// 两个街口的石板和跑马场单独铺装。打断东西两侧围栏，骑兵与队伍走中间。
function ntYardBake(art,road,stock,brook,a){
  const w=2300,h=1920,q=1.25,cv=mkCv(w*q,h*q*KY),c=cv.getContext('2d');
  c.scale(q,q*KY);c.translate(-950,0);
  c.drawImage(road,950,0,1151,h);
  c.save();c.translate(4200,0);c.scale(-1,1);c.drawImage(road,950,0,1151,h);c.restore();
  c.fillStyle='#08112842';c.fillRect(950,0,w,h);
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
  for(const [x,y,u,v] of [[950,0,1140,0],[3250,0,3060,0],[0,1920,0,1890],[0,0,0,58]]){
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
// 按演武场的真实轮廓铺装。西侧为通道，东弯内侧为马像，南边的崖壁垂向河面。
function ntYardCourse(c,art,brook,a){
  const rand=mkRng(1972),X=a.x,Y=a.y;
  const pt=i=>[X+a.rim[i][0],Y+a.rim[i][1]];
  const path=(room,dy=0)=>{c.beginPath();ntArenaPath(c,room,X,Y+dy,1,1)};
  c.save();c.lineJoin='round';c.lineCap='round';
  c.save();path(a.water);c.clip();
  c.drawImage(brook,1497,1165,1238,803);c.fillStyle='#08193750';c.fillRect(1497,1165,1238,803);
  path(a.water);khVistaLine(c,'#0715238f',76);khVistaLine(c,'#152134',19);c.restore();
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
  // 取原画砂土中段，避免把旧的椭圆车辙、边框或直线栅栏贴进弯道。
  const w=art.naturalWidth,h=art.naturalHeight;
  c.save();path(a);c.clip();
  c.drawImage(art,w*.207,h*.50,w*.586,h*.34,1370,541,1445,1000);
  const earth=c.createLinearGradient(1657,564,2489,1486);
  earth.addColorStop(0,'#121c3c86');earth.addColorStop(.43,'#22182b48');earth.addColorStop(.9,'#1f1d3291');
  c.fillStyle=earth;c.fillRect(1370,541,1445,1000);
  // 斜向入场的小路和追马弯道沿同一条蹄印汇合。
  const road=()=>{c.beginPath();c.moveTo(1335,740);c.bezierCurveTo(1561,800,1606,863,1830,971)};
  const track=()=>{
    c.beginPath();
    for(let i=0;i<=112;i++){
      const p=ntYardTrack(a,i/112);if(i)c.lineTo(p.x,p.y);else c.moveTo(p.x,p.y)
    }
    c.closePath()
  };
  for(const curve of [road,track]){
    curve();
    for(let i=0;i<7;i++)khVistaLine(c,'#eec17a0a',152-i*19);
    khVistaLine(c,'#592c201a',34);
    khVistaLine(c,'#74513a36',7,[18,10,119,40,60,55]);
  }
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
  path(a);for(let i=0;i<7;i++)khVistaLine(c,'#1e15292a',14+i*10);
  c.restore();
  // 各段的石块与木栏按边线方向扭转，赛道入口和东南出口留空。
  for(let i=0;i<a.rim.length;i++){
    const [x,y]=pt(i),[x2,y2]=pt((i+1)%a.rim.length),u=x2-x,v=y2-y,d=Math.hypot(u,v);
    const open=i===24||i===25||i===12||i===13,n=Math.ceil(d/34),step=d/n;
    c.save();c.translate(x,y);c.rotate(Math.atan2(v,u));
    if(!open){
      c.fillStyle='#181626';c.fillRect(-2,-14,d+4,25);
      for(let j=0;j<n;j++){
        const t=j*step,b=17+rand()*6;
        c.fillStyle=['#69606a','#615a66','#726569','#514f60'][Math.floor(rand()*4)];
        c.fillRect(t,-12,step-1.8,b);
        c.fillStyle='#caba9777';c.fillRect(t+1,b-16,step-4,2.5);
        c.fillStyle='#e6ac6526';c.fillRect(t+1,-10,step-6,4);
      }
    }else{
      for(let j=0;j<9;j++){
        c.fillStyle='#f1cb855c';c.fillRect(j*d/9,0,d/16,3)
      }
    }
    for(let j=0;j<d*.35;j++){
      const t=rand()*d,o=rand()*rand()*67+7;
      c.fillStyle=rand()<.3?'#d79f5378':'#301b2260';
      c.beginPath();c.ellipse(t,o,1+rand()*3,1+rand(),rand()*PI,0,TAU);c.fill();
    }
    c.restore();
    if([0,1,2,3,4,5,6,7,8,9,10,11,21,22,23].includes(i)){
      const posts=Math.ceil(d/96);
      c.save();c.transform(u/d,v/d,0,1,x,y);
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
