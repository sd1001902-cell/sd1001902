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
  for(let j=2;j<=6;j++){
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
  c.save();khVistaOutline(c,z);c.clip();
  for(const w of z.bridges){
    const start=z.id===w.a,sign=start?1:-1;
    const ux=sign*w.dx/w.l,uy=sign*w.dy/w.l;
    c.save();c.translate((start?w.x:w.X)-z.x,(start?w.y:w.Y)-z.y);c.transform(ux,uy,-uy,ux,0,0);
    const rect=(x,y,b,h,col)=>{c.fillStyle=col;c.fillRect(x,y,b,h)};
    for(let row=2;row>=0;row--){
      const n=5+row%2,edge=w.r+row*12,depth=uy?28:24;
      const t=-12-(row+1)*depth;
      const h=edge*2/n;
      for(let i=0;i<n;i++){
        const side=!i||i===n-1,step=row===2&&side?8:0;
        const a=t+step,b=-edge+h*i,d=depth-step+1;
        rect(a+ux*3,b-uy*4,d+3,h+2,'#10151c73');
        rect(a,b,d,h,'#191a20');
        const W=Math.max(14,Math.round((ux?d:h)*sw/(2*z.box[2]))),H=Math.max(13,Math.round((ux?h:d)*(sh-cut)/(2*z.box[3])));
        c.save();c.translate(a+d*.5,b+h*.5);c.transform(ux,-uy,uy,ux,0,0);
        const dw=(ux?d:h)-2,dh=(ux?h:d)-2;
        c.drawImage(img,sx+(.14+rand()*.63)*sw,sy+cut+(.35+rand()*.41)*(sh-cut),W,H,-dw/2,-dh/2,dw,dh);
        rect(-dw/2,-dh/2,dw,dh,pal.stone+(side?'86':'51'));
        rect(-dw/2,-dh/2,dw,2,'#e8d3a974');
        rect(-dw/2,dh/2-4,dw,4,'#11131b86');
        rect(-dw/2,-dh/2,1.7,dh,'#d6c8a234');
        c.restore()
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
// 木桥取断羽渡实木，渡水、熔庭、内环分别用当地的石材，避免放大舆图。缓存只保留附近三座。
function khCragDeck(c,g,w,pal,wood){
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
  if(img){
    const W=img.naturalWidth,H=img.naturalHeight;
    // 依据台面世界宽高换算源图取样框，短桥不能把一整片石坪压进几十步。
    if(wood){
      c.save();c.translate(0,r);c.rotate(-Math.PI/2);
      c.drawImage(img,W*.34,H*.50,2*r*1.12,L*.73,0,0,2*r,L);c.restore()
    }else{
      const z=RAID_MAP.tianqing.zones[id-1];
      const a=w.dx?L:2*r,b=w.dx?2*r:L;
      const u=a*W/(z.box[2]*2),v=b*(H-KH_CRAG_HORIZON[id-1])/(z.box[3]*2);
      c.save();c.translate(L/2,0);c.rotate(-Math.atan2(w.dy,w.dx));
      c.drawImage(img,(W-u)*.5,H*.68-v*.5,u,v,-a/2,-b/2,a,b);c.restore()
    }
    box(0,-r,L,2*r,pal.wall+'48')
  }
  const n=Math.max(3,Math.round(L/(wood?28:68)));
  for(let j=0;j<n;j++){
    const x=j*L/n,s=L/n;
    box(x,-r,s,2*r,rnd()<.5?'#2114221e':'#ffeabe0b');
    if(wood||!img){
      line(x,-r,x,r,2.5,'#110e15b2');line(x+1.6,-r,x+1.6,r,1,'#f9dc8b88');
      for(const side of [-1,1])bolt(x+s*.51,side*(r-21),2.1)
    }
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
  // 两端铆钉和踏步越过台沿。最外一条石缝留在桥外，避免横线切断桥面。
  for(const x of [0,L]){
    c.save();c.translate(x,0);if(x)c.scale(-1,1);
    box(-23,-r+6,42,2*r-12,khVistaBand(c,-23,0,19,0,'#11162300','#11162399'));
    box(-16,-r+5,30,2*r-10,'#1c1920');
    for(let a=-r+7;a<r-7;a+=61){
      const h=Math.min(r-7-a,59);
      box(-14,a,26,h,khVistaBand(c,-14,0,12,0,pal.stone,pal.wall));
      box(-13,a,2,h,gold+'a8');box(-10,a+1,20,2,gold+'60');
      if(h>21)bolt(-1,a+11,2.7)
    }
    c.restore()
  }
}
// 每个摆件都依附石肩直段。北面靠墙，南面以实际脚底加入人物队列，通道和削角不摆东西。
// 行为 [相对区心横坐标, 北/南, 图格, 画宽, 镜向]，台面宽度、桥位不同，逐处留出空隙。
const KH_CRAG_DRESS=[
  [[327,1,10,113,1]],                         // 伐木营的营房和原木已在北景
  [[-352,1,1,154],[417,-1,1,96,1]],
  [[349,1,3,117]],                            // 津渡信物，给绞盘留位
  [[-351,-1,3,101,1]],
  [[-365,1,4,128]],
  [[345,1,5,133,1]],
  [[391,-1,6,106]],
  [[-327,1,6,114]],
  [[311,1,8,106,1]],
  [],
  [[-249,-1,10,98,1]],                         // 弩车本体在南边互动位
  [[342,-1,11,116]],
  [[-537,1,10,127]],
  [[436,1,11,122]],
  [[375,1,6,92]],
  [[-536,1,1,174],[570,-1,11,131,1]]
];
function khCragDetails(g,list,vis){
  if(g.bp?.id==='tq_gonggong')for(const q of g.bp.cols){
    if(vis(q.x,q.y,185))list.push([q.y,37,{x:q.x,y:q.y,prop:'pillar',q}])
  }
  for(const z of g.map.zones){
    for(const [dx,side,prop,width,flip] of KH_CRAG_DRESS[z.id-1]){
      if(z.id===13&&g.khLand?.flags.volley)continue;
      const x=z.x+dx,y=z.y+side*(z.box[3]-5);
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
  c.fillStyle='#0a0e1985';c.beginPath();c.ellipse(0,2,51,14,0,0,TAU);c.fill();
  if(wheel&&img){
    khCragSluice(c,img,key==='sluice',open)
  }else if(key==='volley'&&img){
    const a=img.naturalWidth/4,b=img.naturalHeight/3;
    c.scale(done?-1:1,1);c.drawImage(img,a+2,b*2+2,a-4,b-4,-58,-107,116,116)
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
