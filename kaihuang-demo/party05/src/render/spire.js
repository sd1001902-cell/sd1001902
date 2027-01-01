// 王庭实景。四宫格取样以墙脚为分界，地标画在建筑带，桥面、封场、穹顶各自沿战斗边界裁切。
const KH_SPIRE_TOP=[.30,.266,.26,.285,.30,.305,.30,.275,.25,.27,.29,.30,.26,.28,.30,.29,.22];
const KH_SPIRE_TRIM=['','#a0bed0','#f1c578','#a8cfba','#daa464','#d6a278','#dda852','#ca9396','#b091cc',
  '#d2c5ff','#97bad1','#b8d8a2','#99bab0','#d3b37a','#8adbec','#d59b5d','#f0b661','#facc75'];
function ntSpireCrop(img,slot){
  const w=img.naturalWidth/2,h=img.naturalHeight/2;
  return [slot%2*w+5,(slot>>1)*h+5,w-10,h-10]
}
function ntSpireDraw(c,img,slot,x,y,w,h){
  if(img)c.drawImage(img,...ntSpireCrop(img,slot),x,y,w,h)
}
function ntSpireAir(c,g,z){
  if(FX.low)return;
  const petals=z.id>=5&&z.id<=7,cinders=z.id>=15,t=g.t;
  const R=mkRng(3139+z.id);
  c.save();c.translate(z.x,z.y);
  for(let i=0;i<36;i++){
    const v=(t*(.033+R()*.034)+R())%1,m=R(),s=R(),a=R()*6.28+t*1.2;
    const x=(m-.5)*z.w+Math.cos(a*.56)*28;
    const y=(petals?v-.5:.5-v)*(z.id===2?800:z.h)+15*Math.sin(a);
    c.globalAlpha=(.33+s*.4)*Math.sin(v*Math.PI);
    c.fillStyle=petals?(i%3?'#dd425e':'#f1a397'):cinders?'#ffaf43':KH_SPIRE_TRIM[z.id];
    c.beginPath();c.ellipse(x,y,petals?5:1.5+s,petals?1+Math.abs(Math.cos(a))*2:2+3*s,a,0,TAU);c.fill();
  }
  c.restore()
}
// 独立画幅以实际墙脚分层。四格图保留给旧场景和图片加载期间使用。
// 第三个数是入口石栏右缘，左边的城堡远景单独绘制。
const NT_SPIRE_PANELS={
  1:['gateWall',266,462],5:['cellar',225],7:['roses',238],8:['atelier',220],
  10:['barracks',220],12:['memorial',233],15:['sentinel',254]
};
function ntSpirePanel(g,z){
  const spec=g.crown&&NT_SPIRE_PANELS[z.id];
  if(spec){
    const pic=khVistaPic(g,spec[0]);
    if(pic)return pic
  }
  return khVistaPic(g,Math.ceil(z.id/4))
}
function ntSpireLayer(g,z,img){
  const spec=g.crown&&NT_SPIRE_PANELS[z.id];
  if(spec&&img===khVistaBooks.get(g)?.[spec[0]]?.img){
    const x=spec[2]||0;
    return [x,0,img.naturalWidth-x,img.naturalHeight,spec[1]]
  }
  const box=ntSpireCrop(img,(z.id-1)%4);
  return [...box,Math.ceil(box[3]*KH_SPIRE_TOP[z.id-1])]
}
// 缓存只烘焙一次原尺寸地面，避免小图先放大、再缩小。图源切换时替换同区旧缓存。
// 花园盘心对齐金泉，而非画幅中点。原图地面已带透视，复用它的石缝比例，
// 将多出的纵深留给南北两条苔石步道，避免把蔷薇圆纹拉成立面。
function ntRoseCourt(c,img,w,h,cy){
  const u=img.naturalWidth/875,v=img.naturalHeight/583;
  const pave=(x,y,sw,sh,l,t,a,b)=>c.drawImage(img,x*u,y*v,sw*u,sh*v,l,t,a,b);
  const scale=w/807,d=scale*1.21,top=cy-150*d,bottom=cy+150*d;
  const rng=mkRng(7207);
  {
    const start=0,end=h,rows=Math.ceil((end-start)/60),dy=(end-start)/rows;
    for(let j=0;j<rows;j++){
      const tile=46+Math.round(rng()*18),off=rng()*tile;
      for(let i=-off;i<w;i+=tile){
        const y=start+dy*j;
        const k=rng(),r=rng();
        if(r<.35)pave(410,495,21,18,i,y,tile+1,dy+1);
        else if(r<.71)pave(437,477,22,18,i,y,tile+1,dy+1);
        else pave(459,496,21,14,i,y,tile+1,dy+1);
        c.fillStyle='rgba(11,15,39,'+(.14+k*.17)+')';c.fillRect(i,y,tile+1,dy+1);
        c.fillStyle='#0c112679';c.fillRect(i,y,2,dy);c.fillRect(i,y,tile,2.4)
      }
    }
  }
  // 以同一扇形砌石工法围出花池，周边仍能读成连续的街道，不给地面加矩形边框。
  const R=scale*169;
  for(let i=0;i<46;i++){
    const a=rng()*TAU,r=R+55+rng()*498,x=w/2+Math.cos(a)*r,y=cy+Math.sin(a)*r;
    for(let j=0;j<18;j++){
      c.fillStyle=j<10?'#21362385':'#57662a66';
      c.beginPath();c.ellipse(x+(rng()-.5)*102,y+(rng()-.5)*56,3+rng()*8,3+rng()*5,rng()*3,0,TAU);c.fill()
    }
  }
  // 花瓣独立落在地缝和砖面，避开每次取样都带上一抹重复的红色。
  const petal=mkRng(2203);
  for(let i=0;i<31;i++){
    const x=petal()*w,y=petal()*h;
    if(Math.hypot(x-w/2,y-cy)<R+57)continue;
    c.save();c.translate(x,y);c.rotate(petal()*TAU);
    const s=9+petal()*11;
    c.beginPath();c.ellipse(0,0,s*.53,s*.44,0,0,TAU);c.clip();
    if(i%2)pave(464,511,14,13,-s*.55,-s*.47,s*1.1,s);
    else pave(440,524,13,13,-s*.55,-s*.47,s*1.1,s);
    c.restore()
  }
  c.save();c.translate(w/2,cy);c.fillStyle='#16152268';
  c.beginPath();c.arc(1,3,R+58,0,TAU);c.fill();
  for(let i=0;i<48;i++){
    c.save();c.rotate(i*TAU/48);
    c.beginPath();c.arc(0,0,R+55+rng()*6,0,.131);c.arc(0,0,R-12,.131,0,true);c.closePath();c.clip();
    const [l,t]=rng()<.5?[459,494]:[437,477];
    pave(l,t,21,15,R-15,-2,77,58);
    c.fillStyle=i%2?'#96837949':'#81625123';c.fillRect(R-15,-2,77,58);
    c.fillStyle='#141021cc';c.fillRect(R-15,0,77,2);
    c.restore()
  }
  c.beginPath();c.arc(0,0,R,0,TAU);c.clip();
  pave(33.5,142,807,300,-w/2,top-cy,w,bottom-top);
  c.fillStyle='#21213525';c.fillRect(-w/2,top-cy,w,bottom-top);c.restore()
}
// 直接以原图单块地砖的透视铺开纵深，保留中央完整徽章，不把装饰线拉到门外。
// 镜匠工坊的边区按斜向木条交错咬合，接缝在山形尖端，整排不再出现亮横线。
function ntAtelierBoards(c,img,w,h,u,v,rng,top,bottom){
  const step=w/21,depth=17;
  c.save();c.beginPath();c.rect(0,0,w,h);c.clip();
  c.fillStyle='#261b2b';c.fillRect(0,0,w,h);
  for(let i=0;i<21;i++){
    const x=i*step,dy=i%2?.87:-.87;
    c.save();c.transform(1,dy,0,1,x,dy<0?-step*dy:0);
    for(let j=-5;j<h/depth;j++){
      const y=j*depth;
      if(x>204&&x+step<w-204&&y>top&&y+depth+step<bottom)continue;
      const sx=71+rng()*68,sy=228+rng()*38;
      c.drawImage(img,sx*u,sy*v,27*u,4*v,0,y,step+.6,depth+.8);
      c.fillStyle=['#20152e56','#28183461','#17182f70','#5534442e'][Math.floor(rng()*4)];
      c.fillRect(0,y,step,depth);
      c.fillStyle='#130e2296';c.fillRect(0,y,step,1.8);
      c.fillStyle='#b8847129';c.fillRect(0,y+2,step,1);
      for(let k=0;k<3;k++){
        c.fillStyle=k%2?'#3d1b262d':'#dab99213';c.fillRect(rng()*step*.5,y+3+rng()*12,rng()*step*.48,1)
      }
    }
    c.restore()
  }
  for(const x of [w*.19,w*.26,w*.73,w*.82]){
    c.save();c.translate(x,-16);c.scale(138,640);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,x>w*.23&&x<w*.78?'#488be679':'#bf599d71');g.addColorStop(1,'#22143b00');
    c.fillStyle=g;c.fillRect(-1,0,2,1);c.restore()
  }
  c.restore()
}
function ntSpireFloor(c,img,id,w,h,sx,sy,sw,sh){
  const v=img.naturalHeight/360,u=img.naturalWidth/540;
  if(id===5||id===8){
    const shop=id===8,rng=mkRng(id*841);
    // 木拼花在转角收口。中部徽章按原画圆纹压入与脚圈相同的投影，远端补实际地板。
    // 原画 540×360 参考尺寸，徽章外圈 154×125。先还原平面圆，再交给场景 KY 统一投影。
    const inset=shop?204:112,from=shop?87:95,end=shop?322:307;
    const dy=shop?(w-inset*2)/498*154/125:w/540*.935;
    const line=h/2-(shop?192-from:106)*dy,span=(end-from)*dy;
    if(shop){
      ntAtelierBoards(c,img,w,h,u,v,rng,line,line+span);
    }else{
      // 酒庄外铺料与院内碎石同源。
      for(let j=0;j<24;j++)for(let i=-1;i<17;i++){
        const x=(i+(j%2)/2)*94,y=j*82;
        const turn=rng()>.5;
        c.save();c.translate(x+(turn?94:0),y);if(turn)c.scale(-1,1);
        c.drawImage(img,(133+rng()*7)*u,(145+rng()*23)*v,26*u,22*v,0,0,95,83);
        c.fillStyle='#32253540';c.fillRect(0,0,95,83);c.restore()
      }
    }
    c.drawImage(img,(shop?21:0)*u,from*v,(shop?498:540)*u,(end-from)*v,inset,line,w-inset*2,span);
    for(const y of [line,line+span]){
      c.fillStyle='#170f1d';c.fillRect(inset-2,y-6,w-inset*2+4,12);
      c.fillStyle=shop?'#956545':'#766051';c.fillRect(inset,y-4,w-inset*2,5)
    }
    for(const x of [inset,w-inset]){
      c.fillStyle='#1d1522';c.fillRect(x-7,line,14,span);
      c.fillStyle='#8f6b50';c.fillRect(x-4,line,4,span)
    }
    return
  }
  // 石板、苔石、禁卫铁板按原纹理高度接续。南墙换向只取无壁画的地面。
  if(id===15){
    // 禁卫区纵向接续的是铆接铁板。原画的火光和指向符号只属于北墙，不能在路中重复。
    const cols=15,rows=16,dx=w/cols,dy=h/rows,rng=mkRng(1546);
    const grid=[54,101,148,195,243,296,346,391,439,486];
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const k=j===0&&i===7?4:[0,1,2,3,5,6,7,8][Math.floor(rng()*8)];
      const src=j===0?89:rng()>.5?138:210;
      c.drawImage(img,grid[k]*u,src*v,(grid[k+1]-grid[k])*u,(j?72:49)*v,i*dx,j*dy,dx+1,dy+1)
    }
    return
  }
  const top=sy,body=sh;
  const H=Math.round(body*w/sw*1.12);
  c.drawImage(img,sx,top,sw,body,0,0,w,H+1);
  for(let y=H,j=0;y<h;j++){
    const size=Math.min(h-y,H*.75);
    const reflect=j%2===0;
    c.save();
    // 翻折的轴位于接缝，不可把下一段反画回上一段内部。
    c.translate(0,reflect?y+size:y);
    if(reflect)c.scale(1,-1);
    const sy=top+(reflect?body*(1-size/H):body*.25);
    c.drawImage(img,sx,sy,sw,body*size/H,0,-1,w,size+2);
    c.restore();y+=size
  }
}
function ntSpirePlate(S,g,z,img){
  const hit=S.streets.get(z.id);
  if(hit?.img===img){S.streets.delete(z.id);S.streets.set(z.id,hit);return hit.cv}
  const [sx,sy,sw,sh,cut]=ntSpireLayer(g,z,img);
  const spread=74,w=z.w+spread*2,h=z.h;
  const cv=mkCv(sw,sh-cut);
  const c=cv.getContext('2d');
  c.scale(cv.width/w,cv.height/h);
  if(g.crown){c.fillStyle=z.id===8?'#2d2230':'#242939';c.fillRect(0,0,w,h)}
  const pool=z.id===7&&g.crown&&img===khVistaBooks.get(g)?.roses?.img&&g.map.islands.find(p=>p.reg===2&&p.prop==null);
  if(pool)ntRoseCourt(c,img,w,h,pool.y-z.y+h/2);
  else if(g.crown&&sy===0&&NT_SPIRE_PANELS[z.id]&&z.id!==1)ntSpireFloor(c,img,z.id,w,h,sx,sy+cut,sw,sh-cut);
  else c.drawImage(img,sx,sy+cut,sw,sh-cut,0,0,w,h);
  const shade=c.createLinearGradient(0,0,0,h);
  shade.addColorStop(0,'#08091577');shade.addColorStop(.32,'#050a1c1a');
  shade.addColorStop(.68,'#090a1712');shade.addColorStop(1,'#0b0b1b75');
  c.fillStyle=shade;c.fillRect(0,0,w,h);
  c.globalCompositeOperation='destination-out';
  for(const dir of [1,-1]){
    // 同一排先画的街面托住后画的渐变边，不能两边都透出底色。
    // 横跨 x=0 的两排按区域编号先西后东，第二区内部则从东往西画。
    const edge=z.x-dir*z.w/2;
    if(g.crown&&(Math.abs(edge)===7000||g.map.zones.some(n=>n.id>z.id&&n.y===z.y&&n.x+dir*n.w/2===edge&&n.id!==2&&n.id!==17)))continue;
    const x=dir>0?0:w;
    c.fillStyle=khVistaBand(c,x,0,x+dir*spread*2,0,'#000','#0000');
    c.fillRect(dir>0?0:w-2*spread,0,2*spread,h)
  }
  S.streets.set(z.id,{img,cv});
  // 离开远处街区时连同独立原图一起释放，通用图集由其余街区共享。
  while(S.streets.size>6){
    const old=S.streets.keys().next().value,key=NT_SPIRE_PANELS[old]?.[0],book=khVistaBooks.get(g);
    if(key&&book?.[key]?.img===S.streets.get(old).img)delete book[key];
    S.streets.delete(old)
  }
  return cv
}
function ntSpireFacade(c,g,z,img){
  const left=z.x-z.w/2,edge=z.y-z.h/2;
  if(!img||CAM.y<edge-60)return;
  const [sx,sy,sw,sh,cut]=ntSpireLayer(g,z,img);
  const roof=Math.min(470,z.w*cut/sw/KY),gate=g.map.walls.find(w=>w.a==='h'&&edge===w.at&&Math.abs(w.gate.c-z.x)<z.w/2);
  c.save();c.translate(left,edge);
  if(gate){
    // 过门时抬起视野，看得见门内的同伴。
    const L=gate.gate.c-left,B=gate.gate.w/2+6;
    c.beginPath();c.moveTo(0,0);c.lineTo(L-B,0);c.lineTo(L-B-82,-roof);c.lineTo(0,-roof);
    c.moveTo(L+B,0);c.lineTo(z.w,0);c.lineTo(z.w,-roof);c.lineTo(L+B+82,-roof);c.clip();
  }
  c.globalAlpha=clamp((CAM.y-edge+60)/(gate?180:60),0,1);
  // 立面与地面采用同一横向采样比例，墙脚灯影不会错开。
  if(z.id===1&&g.crown&&sy===0){
    c.drawImage(img,0,0,462,cut,-610,-roof,611,roof+1)
  }
  const inset=sy===0?74:0;
  c.drawImage(img,sx+sw*inset/(z.w+2*inset),sy,sw*z.w/(z.w+2*inset),cut,0,-roof,z.w,roof+1);
  c.fillStyle=khVistaBand(c,0,-roof,0,-roof*.66,'#111327bb','#11132700');c.fillRect(0,-roof,z.w,roof);
  c.restore()
}
// 深渊上方的命令坐标覆盖两块宽度不同的桥台。坡道边线直接向 ntSpan 查询。
function ntSpireSpan(c,g,d,x0,x1,abyss){
  const L=d.x0,R=d.x1,y=d.y,h=d.half,royal=!!d.dome,W=R-L,ink='#0b101b';
  const tint=royal?'#d39859':'#ac9f80';
  const f=royal?(g.ntLower==null?0:clamp((g.t-g.ntLower)/1.1,0,1)):1;
  const end=royal?L+90+(W-90)*f:R;
  const edge=[L,Math.min(end,L+d.ramp)];
  if(!royal)edge.push(R-d.ramp);
  if(end>edge[edge.length-1])edge.push(end);
  c.save();c.translate(0,y);
  c.beginPath();c.rect(L,-960,W,1920);c.clip();
  c.beginPath();
  for(const x of edge)c.lineTo(x,-ntSpan(d,x));
  for(let i=edge.length-1;i>=0;i--)c.lineTo(edge[i],ntSpan(d,edge[i]));
  c.closePath();c.save();c.clip();
  c.fillStyle=royal?'#584134':'#3b4254';c.fillRect(L,-960,W,1920);
  if(royal){
    // 左端是王座的石阶，桥板按王座战结算的同一时刻放下。
    for(let x=L;x<R;x+=W/3)ntSpireDraw(c,abyss,2,x,-h-30,W/3+1,2*h+60);
    for(const k of [-1,1])for(let i=0;i<4;i++){
      c.fillStyle=i%2?'#54464a':'#473941';c.fillRect(L,k>0?h:-960,d.ramp-i*47,960-h);
    }
    if(!abyss)for(let x=L;x<R;x+=51){c.fillStyle=ink;c.fillRect(x,-h,3,h*2)}
  }else{
    const img=khVistaPic(g,1);
    if(img){
      const [sx,sy,sw,sh]=ntSpireCrop(img,1),top=sh*KH_SPIRE_TOP[1];
      for(const dir of [-1,1]){
        c.save();c.scale(1,dir);
        c.drawImage(img,sx,sy+top,sw,sh-top,L,h-1,W,960-h+1);c.restore()
      }
      c.drawImage(img,sx,sy+top,sw,sh-top,L,-h,W,h*2)
    }else for(let j=-8;j<8;j++)for(let i=0;i<16;i++){
      c.strokeStyle='#192131';c.lineWidth=3;c.strokeRect(L+i*128-(j%2?64:0),j*120,128,120)
    }
  }
  c.fillStyle=khVistaBand(c,0,-h,0,0,'#0b0a1650','#0b0a1610');c.fillRect(L,-960,W,1920);
  c.restore();
  for(const k of [-1,1]){
    c.save();c.scale(1,k);
    c.beginPath();for(const x of edge)c.lineTo(x,ntSpan(d,x));
    khVistaLine(c,ink,23);khVistaLine(c,tint,14);khVistaLine(c,'#403743',9);
    if(end>L+d.ramp){
      const a=L+d.ramp,b=royal?end:R-d.ramp,n=Math.ceil((b-a)/176);
      for(let i=0;i<=n;i++){
        const dx=(b-a)/n,x=a+dx*i;
        if(x<x0-250||x>x1+250)continue;
        if(i<n){
          c.beginPath();c.moveTo(x,h+22);c.quadraticCurveTo(x+dx/2,h+108,x+dx,h+22);
          khVistaLine(c,ink,14);khVistaLine(c,tint,6,[9,4]);khVistaLine(c,'#483b39',2);
        }
        c.fillStyle=ink;c.fillRect(x-23,h-10,46,58);
        c.fillStyle=tint;c.fillRect(x-19,h-7,38,51);
        c.fillStyle='#3a3442';c.fillRect(x-15,h-3,30,42);
        c.fillStyle=royal?'#ffbb67':'#a4d3e1';
        c.beginPath();c.ellipse(x,h+18,5,8,0,0,TAU);c.fill()
      }
    }
    c.restore()
  }
  if(royal&&f<1)khVistaGate(c,end,0,Math.min(950,ntSpan(d,end)),false,false,KH_CRAG_PAL[2]);
  c.restore()
}
function ntSpireDome(c,d,sky){
  const a=d.dome;
  c.save();c.translate(a.x,d.y);
  const x=d.x1-a.x,H=Math.sqrt(1-(x/a.w)**2)*a.h;
  c.beginPath();c.rect(x,-960,2100,1920);c.clip();
  function ring(y,add){
    c.beginPath();c.ellipse(0,y,a.w+add,a.h+add,0,0,TAU);
  }
  for(let i=6;i>=1;i--){
    ring(i*19,8);c.fillStyle=i%2?'#342436':'#1d1727';c.fill();
    khVistaLine(c,i===2?'#a66743':'#211a29',6)
  }
  ring(0,0);c.save();c.clip();
  c.fillStyle='#483641';c.fillRect(-a.w,-a.h,a.w*2,a.h*2);
  if(sky){
    const [sx,sy,sw,sh]=ntSpireCrop(sky,0),cut=sh*KH_SPIRE_TOP[16];
    c.drawImage(sky,sx,sy+cut,sw,sh-cut,-a.w,-a.h,2*a.w,2*a.h)
  }
  c.fillStyle='#140f2340';c.fillRect(-a.w,-a.h,2*a.w,2*a.h);c.restore();
  ring(0,-6);khVistaLine(c,'#201525',18);khVistaLine(c,'#e6ad66',5);
  ring(0,-23);khVistaLine(c,'#bf8d62',2,[43,8,7,8]);
  for(const k of [-1,1]){
    c.fillStyle='#d3a062';c.fillRect(x,k>0?d.half:-H,9,H-d.half);
  }
  c.restore()
}
// 三处碰撞岛都有实体。底座占地严格取自地图半径，集市水池与花园金泉取王庭原画中的单件。
function ntSpireIsland(c,g,p){
  const r=p.r,R=p.reg,market=R===1,shrine=R===3;
  c.save();c.translate(p.x,p.y);
  const circle=(x,y,rad,f,b,w=3)=>{
    c.beginPath();c.arc(x,y,rad,0,TAU);c.fillStyle=f;c.fill();
    if(b)khVistaLine(c,b,w)
  };
  // 王庭墓园使用同一组风化石碑和祭烛。基座与其余墓碑一样落在实体中心。
  const relic=g.crown&&shrine&&khVistaPic(g,'props');
  if(relic){
    const w=r*2.29;
    circle(2,4,r,'#12111c78');
    c.scale(1,1/KY);
    c.drawImage(ntStreetTile(relic,9),-w*.5,-w*.89,w,w);
    c.restore();return
  }
  circle(6,11,r+4,'#08091288');
  circle(0,0,r,'#31303b','#0c101b',5);
  circle(0,-4,r-5,shrine?'#252c34':market?'#357280':'#91502e','#d2ad75');
  if(shrine){
    const s=mkRng(2149);
    for(let i=0;i<24;i++){
      const a=s()*TAU,b=r*(.62+s()*.19);
      circle(Math.cos(a)*b,Math.sin(a)*b,6+s()*4,i%2?'#4d6557':'#354d46')
    }
    c.fillStyle='#1e1e2c';c.fillRect(-31,-77,62,99);circle(0,-75,31,'#1e1e2c');
    c.fillStyle='#727284';c.fillRect(-26,-74,52,76);circle(0,-74,26,'#777689');
    c.fillStyle='#403c45';c.fillRect(-5,-83,10,52);c.fillRect(-15,-68,30,8);
    c.fillStyle='#a39885';c.fillRect(-32,-7,64,8);c.fillStyle='#575462';c.fillRect(-32,1,64,15);
    for(const a of [-1,1]){
      const x=a*21;c.fillStyle='#edd6ac';c.fillRect(x-3,6,6,15);
      circle(x,0,4+Math.sin(8*g.t),'#ffb345');circle(x,-1,2,'#fffde2')
    }
  }else{
    const img=ntRelicArt(SCENE.tiles,market?4:7);
    if(img){
      const u=img.naturalWidth/445,x=market?224:209,y=market?74:86,b=market?37:35;
      c.save();c.scale(r,r);
      c.beginPath();c.ellipse(0,-.11,.993,1.05,0,0,TAU);
      if(market){
        c.moveTo(.09,-1.51);c.bezierCurveTo(-.2,-1.22,.03,-.65,.29,-.9);
        c.lineTo(.02,-.51);c.bezierCurveTo(-.40,-.55,-.33,-1.51,.09,-1.51)
      }else{
        c.moveTo(.38,-1.18);c.ellipse(0,-1.18,.38,.34,0,0,TAU);
        c.moveTo(.128,-1.45);c.ellipse(0,-1.45,.128,.155,0,0,TAU)
      }
      c.clip();
      c.drawImage(img,(x-b)*u,(y-39)*u,2*b*u,65*u,-1,-1.72,2,2.8);c.restore();
    }
    for(let i=0;i<3;i++){
      c.beginPath();
      const a=2*g.t+i*TAU/3;
      c.arc(0,-r*.23,r*(.58+i*.058),a,a+.34);
      khVistaLine(c,market?'#84faff77':'#ffea9787',2+i*.5)
    }
  }
  c.restore()
}
function ntSpireArena(c,g,a){
  c.save();c.beginPath();ntArenaPath(c,a,a.x,a.y,1,1);
  const col=KH_SPIRE_TRIM[a.zone];
  khVistaLine(c,'#15122155',7);khVistaLine(c,col+'99',2);
  c.beginPath();ntArenaPath(c,a,a.x,a.y,.98,.98);
  khVistaLine(c,col+'55',2,[28,5,3,5]);
  for(const [x,y] of a.rim){
    c.save();c.translate(x+a.x,y+a.y);c.rotate(Math.PI/4);
    c.fillStyle='#161421bc';c.fillRect(-8,-8,16,16);
    c.strokeStyle=col;c.lineWidth=1.6;c.strokeRect(-8,-8,16,16);
    c.fillStyle=col;c.fillRect(-3,-3,6,6);c.restore()
  }
  c.restore()
}
// 几块场地拼起来有没有把可见区盖满。场地互不重叠，按相交面积相加。盖满了，底下的天幕就不用画（用户 2027-01-01 反馈团本发烫）
function ntSpireFull(zones,x0,y0,x1,y1){
  let sum=0;
  for(const z of zones)sum+=Math.max(0,Math.min(x1,z.x+z.w/2)-Math.max(x0,z.x-z.w/2))*Math.max(0,Math.min(y1,z.y+960)-Math.max(y0,z.y-960));
  return sum>=(x1-x0)*(y1-y0)-1
}
function ntSpireGround(c,g,S,x0,y0,x1,y1){
  const m=g.map,sky=khVistaPic(g,5),zIn=z=>z.x-z.w/2<x1+80&&z.x+z.w/2>x0-80&&z.y+960>y0&&z.y-960<y1+470;
  // 外墙以外、桥下与穹顶外都留出天际。通关后整座王庭出现曙光。
  const seen=m.zones.filter(zIn),full=ntSpireFull(seen.filter(z=>z.id!==17&&z.id!==2),x0,y0,x1,y1);
  if(!full){c.fillStyle='#151729';c.fillRect(x0-8,y0-8,x1-x0+16,y1-y0+16)}
  if(sky&&!full){
    const w=Math.max(2150,x1-x0+72),h=Math.max(2200,y1-y0+72);
    const x=CAM.x-w/2,y=CAM.y-h/2;
    ntSpireDraw(c,sky,1,x,y,w,h);
    if(g.ntMorning!=null){
      c.save();c.globalAlpha=clamp((g.t-g.ntMorning)*.68,0,1);ntSpireDraw(c,sky,3,x,y,w,h);c.restore();
    }
    c.fillStyle='#0d102246';c.fillRect(x,y,w,h)
  }
  for(const z of seen)if(z.id!==17&&z.id!==2){
    // 镜头整个在这块地砖不透明的中段，底色也省掉
    if(full&&x0>=z.x-z.w/2+76&&x1<=z.x+z.w/2-76&&ntSpirePanel(g,z))continue;
    c.fillStyle=['','#2c3745','#382c38','#303348','#392935'][z.reg];
    c.fillRect(z.x-z.w/2,z.y-960,z.w,1920)
  }
  for(const z of seen){
    if(z.id===17||z.id===2)continue;
    const l=z.x-z.w/2,u=z.y-960;
    const sheet=Math.ceil(z.id/4),img=ntSpirePanel(g,z);

    if(img){
      c.drawImage(ntSpirePlate(S,g,z,img),l-74,u,z.w+148,1920);
      if(z.id===1&&g.crown&&x0<l&&img===khVistaBooks.get(g)?.gateWall?.img){
        // 石栏、云塔与门楼固定在同一世界坐标，远景不跟随镜头拉伸。
        const cut=NT_SPIRE_PANELS[1][1];
        c.drawImage(img,0,cut,462,img.naturalHeight-cut,l-610,u,611,1920);
        c.fillStyle='#08132c52';c.fillRect(l-610,u,611,1920)
      }
    }else{
      // 等待新分区原画时沿用本区底色；解码失败整区使用备用原画，避免街道铺满相同地砖。
      const stale=khVistaBooks.get(g)?.[sheet]?.retry&&ntRelicArt(S,z.id);
      if(stale){
        const h=stale.naturalHeight,w=stale.naturalWidth;
        const cut=Math.round(h*KH_SPIRE_TOP[z.id-1]);
        c.drawImage(stale,0,cut,w,h-cut,l,u,z.w,1920);
      }
      const light=c.createLinearGradient(l,u,l,u+1920);
      light.addColorStop(0,'#090c20a8');light.addColorStop(.5,KH_SPIRE_TRIM[z.id]+'1c');light.addColorStop(1,'#06081788');
      c.fillStyle=light;c.fillRect(l,u,z.w,1920);
    }
    c.fillStyle='#0d111d98';c.fillRect(l,u+1908,z.w,12);
    c.fillStyle=KH_SPIRE_TRIM[z.id]+'77';c.fillRect(l,u+1909,z.w,3)
  }
  for(const d of m.decks){
    if(y1<d.y-960||y0>d.y+960||g.crown&&d.dome)continue;
    if(x1>=d.x0&&x0<=d.x1)ntSpireSpan(c,g,d,x0,x1,sky);
    if(d.dome&&x1>=d.x1)ntSpireDome(c,d,sky)
  }
  const yard=x1>=950&&x0<=3250&&y1>0&&y0<1920&&ntYardGround(c,g,S);
  for(const z of seen){
    if(z.id===11&&yard)continue;
    if(z.id!==17&&z.id!==2&&z.y-960>y0&&!(g.crown&&(z.y>0&&NT_SPIRE_PANELS[z.id]||CROWN_FACADE_CUT[z.id]&&khVistaPic(g,CROWN_PLATE[z.id])))){
      ntSpireFacade(c,g,z,ntSpirePanel(g,z))
    }
    const a=m.arenas.find(a=>a.zone===z.id);
    if(a&&!g.crown)ntSpireArena(c,g,a);
    ntSpireAir(c,g,z)
  }
  for(const p of m.islands)if(p.prop==null&&p.x+p.r>=x0&&p.x-p.r<=x1&&p.y+2*p.r>=y0&&p.y-2*p.r<=y1)ntSpireIsland(c,g,p)
}
