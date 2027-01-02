/* @include render/ride-head.js */
// 永夜王庭 · 无头骑士本地样板。世界坐标与战斗共用，时间来自副本的固定步长。
function rqHere(g){
  return !!g.rideQuest||g.dgId==='night'&&g.player.x>1080&&g.player.x<2850&&g.player.y>0&&g.bossU.some(b=>b.mob==='nt_rider'&&b.alive)
}
function rqSoft(t){t=clamp(t,0,1);return t*t*(3-2*t)}
function rqZoom(g,z,x,y){
  const q=g.rideQuest,b=g.byId[q.b],age=g.t-q.at;
  if(q.phase==='yard')return z;
  if(q.phase==='run'){
    const s=clamp((LW-395)/(Math.abs(b.x-x)+265),.393,.543);
    return lerp(.515,s,rqSoft(age/1.5));
  }
  if(q.phase==='grave'){
    const a=rhHead(g);
    if(a&&b)return clamp((LW-385)/(Math.max(x,a.x,b.x)-Math.min(x,a.x,b.x)+150),.43,.506);
    return clamp((LW-385)/Math.max(1,Math.abs(x-(b?.x||4720))+185),.445,.506)
  }
  if(q.phase==='break')return .506+.134*rqSoft(age/2);
  if(q.phase==='fall')return .64-.11*rqSoft((age-.42)/.54);
  return .53
}
function rqFocus(g,x,y,fx,fy,z){
  const q=g.rideQuest,b=g.byId[q.b],age=g.t-q.at,h=LW/2;
  if(q.phase==='yard')return [fx,fy];
  if(q.phase==='run'){
    const bias=clamp(b.x-x,-190,375);
    const look=clamp(.59*bias+31,-145,Math.min((h-206)/z,275));
    const mx=clamp(x+look,1870,4750);
    const my=clamp(.37*y+.63*b.y-118,y-166,y+100);
    const turn=rqSoft(age/1.29);
    return [lerp(2070,mx,turn),lerp(932,my,turn)]
  }
  if(q.phase==='grave'){
    const a=rhHead(g);
    if(a&&b){
      // 断首在场时，身子、断首和自己都放进左右按键中间的空当，头不能藏在技能键下面。
      const xs=[x,a.x,b.x],ys=[y,a.y,b.y];
      return [(Math.min(...xs)+Math.max(...xs))/2+.083*LW/z,clamp((Math.min(...ys)+Math.max(...ys))/2-48,y-190,y+150)]
    }
    const x0=lerp(x,b?.x||4720,.43),y0=lerp(y,b?.y||1000,.38);
    return [clamp(lerp(x0,4740,.61),x-(h-207)/z,x+(h-225)/z),clamp(lerp(y0,859,.76),y-180,y+150)]
  }
  if(q.phase==='crypt')return [clamp(4720+(x-4720)*.57,x-291,x+282),clamp(922+(y-1000)*.66,y-165,y+142)];
  if(q.phase==='fall'){
    const p=q.landing[g.party.indexOf(g.player)],k=rqSoft((age-.56)/.58);
    return [4720+(p.x-4720)*.57*k,955+(-33+(p.y-1000)*.66)*k]
  }
  return [4720,955]
}
function rqGlow(c,x,y,r,col,a,s=1){
  c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=a;c.translate(x,y);c.scale(1,s);
  const v=c.createRadialGradient(0,0,0,0,0,r);
  v.addColorStop(0,col);v.addColorStop(1,col+'00');c.fillStyle=v;c.fillRect(-r,-r,r*2,r*2);c.restore()
}
function rqStamp(c,im,id,x,y,w,h=w){
  const a=im.naturalWidth/4,b=im.naturalHeight/3;
  c.drawImage(im,id%4*a+2,Math.floor(id/4)*b+3,a-4,b-6,x,y,w,h)
}
// 石桥两侧由河岸落入水面，桥脚伸向水中。前景矮墙在人物之后绘制。
function rqBridge(c,g,water,street){
  const X=3723,W=499,Y=745;
  const a=street.naturalWidth,b=street.naturalHeight,rng=mkRng(3820);
  // 原溪水画幅两侧就有石岸和水草。按河段的弯度逐段铺到岸上，保留完整水边。
  const bank=(side,y)=>side?
    X+W+Math.min(221,Math.max(0,590-y)*.25+Math.max(0,y-885)*.15):
    X-12+Math.min(0,1390-y)*.16+Math.sin((y-602)*.008)*20;
  const bend=(s,y)=>bank(s,y)+(s?1:-1)*(46+5*Math.sin(y*.078)+9*Math.cos(y*.032));
  c.save();c.beginPath();
  for(let y=-130;y<=2140;y+=7)c.lineTo(bend(0,y),y);
  for(let y=2140;y>=-130;y-=7)c.lineTo(bend(1,y),y);
  c.closePath();c.clip();
  c.rotate(PI/2);
  for(let y=-130;y<2140;y+=4){
    const l=bank(0,y)-62,r=bank(1,y)+62;
    c.drawImage(water,(y+130)*water.naturalWidth/2276,0,4.45*water.naturalWidth/2276,water.naturalHeight,y,-r,4.95,r-l)
  }
  c.fillStyle='#0518305f';c.fillRect(-130,-4710,2270,1620);
  c.fillStyle=khVistaBand(c,389,0,549,0,'#090e2500','#080d24ad');c.fillRect(389,-4560,167,1110);
  c.restore();
  // 临河屋角沿岸折回，柱台压住水边的坡石。两岸阴影落在水面。
  c.save();c.translate(X,Y);
  const chip=(x,y,w,h,depth=0)=>{
    c.drawImage(street,(.36+rng()*.18)*a,(.42+rng()*.05)*b,.049*a,.069*b,x,y,w,h);
    c.fillStyle=depth?'#1614256b':'#7c665827';c.fillRect(x,y,w,h);
    c.fillStyle='#b4a39376';c.fillRect(x+1,y,w-2,2);
    c.fillStyle='#0c0b1dab';c.fillRect(x,y+h-2,w,3);c.fillRect(x,y,1.8,h)
  };
  // 挡土墙沿真实河岸落脚，靠水一侧留出原画的睡莲与岩滩。
  for(const d of [-1,1]){
    const foot=y=>bank(d===1,y+Y)-(d===1?W:0)-X;
    c.save();c.translate(d<0?0:W,0);c.scale(d,1);
    for(let j=-18;j<-4;j++){
      const t=j*43,x=foot(t)*d,dx=(foot(t+43)*d-x)/43;
      c.save();c.translate(x,t);c.transform(1,0,dx,1,0,0);
      chip(12,0,49,44,1);chip(61,-7,22,44);
      c.fillStyle='#120c2399';c.fillRect(14,0,8,44);
      c.fillStyle='#b19b7770';c.fillRect(56,1,3,41);c.restore()
    }
    c.beginPath();c.moveTo(-75,205);c.lineTo(60,217);c.lineTo(54,371);c.lineTo(-29,427);c.lineTo(-71,402);c.closePath();
    c.fillStyle=khVistaBand(c,0,271,0,412,'#031021ba','#040e2000');c.fill();
    for(let i=0;i<5;i++){
      const x=-49+i*4,y=215+i*31;
      chip(x,y,98,34,1);
      chip(x-23,y+2,24,34,1)
    }
    c.restore()
  }
  // 桥拱与桥面共用街石。拱洞内侧留深度和倒影，在券石背后仍可见流动的河面。
  function arches(){
    c.beginPath();c.rect(-8,145,W+16,237);
    for(let i=0;i<3;i++){
      const x=W/6+i*W/3;
      c.moveTo(x-64,382);c.lineTo(x-64,336);c.arc(x,336,64,PI,TAU);c.lineTo(x+64,382);c.closePath()
    }
  }
  c.save();arches();c.clip('evenodd');
  for(let j=0;j<8;j++)for(let i=-1;i<11;i++)chip(i*51+j%2*25,150+j*31,51,31,1);
  c.fillStyle=khVistaBand(c,0,225,0,382,'#191125b3','#0b384684');c.fillRect(-8,145,W+16,237);c.restore();
  for(let i=0;i<3;i++){
    const x=W/6+i*W/3;
    c.save();c.translate(x,336);
    for(const d of [-1,1]){
      for(let j=0;j<2;j++)chip(d<0?-80:63,j*23,17,23,1);
      chip(d<0?-82:61,-5,21,10)
    }
    for(let j=0;j<13;j++){
      c.save();c.rotate(PI+(j+.5)*PI/13);
      c.beginPath();c.moveTo(62,-7);c.lineTo(81,-10);c.lineTo(81,10);c.lineTo(62,7);c.closePath();c.clip();
      chip(62,-10,20,20);c.restore()
    }
    c.fillStyle='#0a0c2090';c.beginPath();c.arc(0,0,64,PI,TAU);c.lineTo(64,45);
    c.lineTo(55,45);c.arc(0,17,56,TAU,PI,true);c.lineTo(-56,45);c.lineTo(-64,45);c.fill();c.restore()
  }
  // 拱脚落水后水纹沿墩脚被截开，微光只落在与水面接触的部位。
  for(let i=0;i<4;i++){
    const x=i*W/3;
    for(let j=0;j<13;j++){
      c.fillStyle=j%2?'#96daca42':'#06162587';
      c.fillRect(x-30+rng()*46,376+rng()*19,8+rng()*22,1.5+rng()*2)
    }
  }
  // 西口用原街画面同坐标接进桥面。东口朝墓园落下，石缝、砖面和两侧栏脚共用这一条曲线。
  const fall=x=>rqRoadY(X+x)-Y;
  const rim=t=>W+45+87*Math.cos(t*.009);
  c.save();c.beginPath();c.moveTo(-93,-149);
  for(let y=-152;y<=160;y+=4)c.lineTo(rim(y),y+fall(rim(y)));
  c.lineTo(-93,164);c.closePath();c.clip();
  for(let x=-93;x<170;x+=3){
    const u=(X+x-2685)/1310;
    const mid=.585-.16*rqSoft((u-.23)/.49)+.027*rqSoft((u-.79)/.133);
    const sy=(mid-159/1370)*b;
    c.save();c.translate(x,fall(x));c.transform(1,(fall(x+3)-fall(x))/3,0,1,0,0);
    c.drawImage(street,u*a,sy,3.46*a/1310,344*b/1370,0,-159,3.52,344);c.restore()
  }
  // 让砖缝一直顺到墓园，不在桥心镜像反转。沿竖砖缝错开半砖后换到上游同尺度石料。
  c.save();c.beginPath();
  for(let j=0;j<10;j++){
    const y=-170+j*40,x=140+(j%2?25:0);
    c.lineTo(x,y);c.lineTo(x,y+40)
  }
  c.lineTo(W+154,322);c.lineTo(W+154,-170);c.closePath();c.clip();
  for(let x=137;x<W+143;x+=3){
    const u=.415+(x-137)/1310;
    const mid=.585-.16*rqSoft((u-.23)/.49);
    c.save();c.translate(x,fall(x));c.transform(1,(fall(x+3)-fall(x))/3,0,1,0,0);
    c.drawImage(street,u*a,(mid-159/1370)*b,3.46*a/1310,344*b/1370,0,-159,3.52,344);c.restore()
  }
  c.restore();
  c.fillStyle=khVistaBand(c,-68,0,284,0,'#11142b00','#13132a50');c.fillRect(-69,-167,W+212,451);
  c.restore();
  // 墓园旧石与街砖间留一排扇形路肩。
  for(let i=-4;i<4;i++){
    const y=i*38,x=rim(y),u=rim(y+38);
    c.save();c.translate(x,y+fall(x));
    c.transform(1,(fall(x)-fall(x-18))/18,(u-x)/38,1+(fall(u)-fall(x))/38,0,0);
    chip(-13,0,22,39);c.restore()
  }
  // 沿同一段花栏取样，按栏板实有的曲线校平。两头以完整原柱收口。
  for(const dir of [-1,1]){
    const y=dir<0?-158:169;
    const L=dir<0?-75:-99,R=W+80;
    for(let x=L;x<R;x+=2){
      const k=(x-L)/(R-L),u=.256+.31*k;
      const sy=.683+.010*Math.sin((k+.05)*4.65)-.051*k*k;
      const f=fall(x)+(x<0&&dir>0?Math.min(81,-x*.84):0);
      const t=y+f-(dir<0?66:54);
      c.drawImage(street,u*a,sy*b,.31*2.45*a/(R-L),b*.136,x,t,2.65,106);
      c.fillStyle='#0d111dbd';c.fillRect(x,t+104,2.5,4);
      c.fillStyle='#0911215a';c.fillRect(x,t+108,2.5,6)
    }
    for(const x of [L+9,(L+R)*.5-3,R-7]){
      const t=y+fall(x)+(x<0&&dir>0?-x*.84:0)+(dir<0?-7:4);
      c.save();c.translate(x,t);c.beginPath();
      for(const [p,h] of [[-22,55],[-22,-27],[-11,-45],[-5,-69],[5,-69],[10,-45],[22,-28],[22,55]])c.lineTo(p,h);
      c.closePath();c.clip();c.drawImage(street,.244*a,.653*b,.037*a,.173*b,-27,-75,54,145);
      c.restore()
    }
  }
  c.restore()
}
function rqBakeBanks(g,street,grave,road,water,stock){
  const s=1.19,x0=2685,w=3220,y0=-100,h=2260,cn=mkCv(w*s,h*s*KY),c=cn.getContext('2d');
  c.scale(s,s*KY);c.translate(-x0,-y0);
  c.fillStyle='#141728';c.fillRect(x0,y0,w,h);
  // 顺着街道的纵向坡度将商铺退到路的北侧，窄巷步道弯入石桥。
  const a=street.naturalWidth,b=street.naturalHeight,wide=1310,high=1370;
  for(let i=0;i<wide;i+=3){
    const x=x0+i,k=i/wide,mid=.585-.16*rqSoft((k-.23)/.49);
    const y=rqRoadY(x)-mid*high;
    const cut=.185*b,roof=y+.185*high,top=Math.min(y,-62);
    c.drawImage(street,a*k,0,3.4*a/wide,cut,x,top,3.41,roof-top+1);
    c.drawImage(street,a*k,cut,3.4*a/wide,b*.815,x,roof,3.41,high*.815);
    c.drawImage(street,a*k,b*.842,3.4*a/wide,b*.158,x,y+high-1,3.41,y0+h-y-high+1)
  }
  c.fillStyle=khVistaBand(c,0,0,0,315,'#0609278c','#0b0d2500');c.fillRect(x0,y0,wide,315-y0);
  const gx=4000,gy=273,gw=1830,gh=1400;
  c.drawImage(grave,gx,gy,gw,gh);
  // 用同一片树冠、石墙和藤蔓衔接城郊边缘。
  c.save();c.translate(gx+gw,0);c.scale(-1,1);c.drawImage(grave,-gw,gy,gw,gh);c.restore();
  c.save();c.translate(0,gy+gh);c.scale(1,-1);c.drawImage(grave,gx,-gh,gw,gh);c.restore();
  c.save();c.translate(0,gy);c.scale(1,-1);c.drawImage(grave,gx,0,gw,gh);c.restore();
  c.fillStyle=khVistaBand(c,0,gy-90,0,gy+9,"#0a0d20","#100d2200");c.fillRect(gx,y0,gw,gy+9-y0);
  c.fillStyle='#100d2280';c.fillRect(gx,gy+gh,gw,h-gy-gh);
  c.fillStyle='#120e272f';c.fillRect(gx,gy,gw,gh);
  rqBridge(c,g,water,street);
  c.globalCompositeOperation='destination-out';
  c.fillStyle=khVistaBand(c,x0,0,2830,0,'#000','#0000');c.fillRect(x0,y0,146,h);
  return cn
}
function rqCryptLights(c,g){
  const glows=[[4348,508],[5101,508],[4720,277],[4027,695],[5440,695],[4720,980]];
  glows.forEach(([x,y],i)=>rqGlow(c,x,y,i===5?315:141,'#ffad53',.117+.037*Math.sin(g.t*4.3+i),1.5))
}
function rqLandscape(c,g,S,x0,y0,x1,y1){
  const q=g.rideQuest;
  const grave=khVistaPic(g,'grave'),street=khVistaPic(g,'street'),crypt=khVistaPic(g,'crypt'),road=khVistaPic(g,'road'),brook=khVistaPic(g,'brook'),stock=khVistaPic(g,'stock');
  khVistaPic(g,'course');khVistaPic(g,'shaft');
  c.save();
  if(q?.phase==='crypt'||q?.phase==='fall'){
    c.fillStyle='#121323';c.fillRect(x0,y0,x1-x0,y1-y0);
    if(crypt&&g.crown){
      // 坠落与落地共用同一块地坪，不在切换帧把背墙投回地面。
      c.drawImage(crownTile(crypt,13),3770,0,1900,1920);rqCryptLights(c,g)
    }else if(crypt){
      const w=1900,h=1540;
      for(const X of [-1,0,1])for(const Y of [-1,0,1]){
        const l=4720-w/2+X*w,t=150+Y*h;
        if(l>x1||l+w<x0||t>y1||t+h<y0)continue;
        c.save();c.translate(l+(X?w:0),t+(Y?h:0));c.scale(X?-1:1,Y?-1:1);
        c.drawImage(crypt,0,0,w,h);
        if(X||Y){c.fillStyle='#090c2299';c.fillRect(0,0,w,h)}
        c.restore()
      }
      c.fillStyle='#14133345';c.fillRect(4720-w/2,150,w,h);
      rqCryptLights(c,g)
    }
  }else if(grave&&street&&road&&brook&&stock){
    if(!S.rqBank)S.rqBank=rqBakeBanks(g,street,grave,road,brook,stock);
    if(x1>2685)c.drawImage(S.rqBank,2685,-100,3220,2260);
    for(const [x,y] of [[4885,565],[5118,565],[5425,952]]){
      rqGlow(c,x,y,113,'#0aeede',.3+.07*Math.sin(g.t*5+x),1.7)
    }
    if(x0<4160&&x1>3700){
      for(let i=0;i<50;i++){
        let y=(i*181+g.t*118)%1920;
        if(y>540&&y<1120)continue;
        const x=3804+Math.sin(i*.61+g.t*.8)*14+i*101%364;
        c.strokeStyle='rgba(114,244,255,'+(.24+.15*Math.sin(i+g.t*2))+')';c.lineWidth=2;c.beginPath();c.moveTo(x,y);c.lineTo(x+5,y-20);c.stroke()
      }
    }
  }else if(g.crown&&q&&x1>2685){
    // 个别岸景解码失败时仍让人看清原来的跑道和桥栏。备用画面不能进入正式的岸景缓存。
    const L=Math.max(2685,Math.floor(x0/40)*40),R=Math.min(5905,Math.ceil(x1/40)*40);
    if(L<R){
      const edge=(x,side)=>{
        const half=222+Math.max(0,2800-x)*7.5-57*clamp((x-3660)/140,0,1)+Math.max(0,x-4160)*4.5;
        return rqRoadY(x)+side*half
      };
      const trace=side=>{
        c.moveTo(L,edge(L,side));
        for(let x=L+20;x<R;x+=20)c.lineTo(x,edge(x,side));
        c.lineTo(R,edge(R,side))
      };
      if(brook){
        c.drawImage(brook,L,y0,R-L,y1-y0);
        c.fillStyle='#0b16336e';c.fillRect(L,y0,R-L,y1-y0)
      }
      c.save();c.beginPath();trace(-1);
      for(let x=R;x>L;x-=20)c.lineTo(x,edge(x,1));
      c.lineTo(L,edge(L,1));c.closePath();c.clip();
      c.fillStyle='#344359';c.fillRect(L,y0,R-L,y1-y0);
      const rock=road||grave;
      if(rock){
        for(let x=Math.floor(L/820)*820;x<R;x+=820)
          c.drawImage(rock,0,rock.naturalHeight*.4,rock.naturalWidth,rock.naturalHeight*.45,x,-70,821,2100)
      }
      c.restore();
      for(const side of [-1,1]){
        c.beginPath();trace(side);khVistaLine(c,'#141529',18);khVistaLine(c,'#bf9b6b',7)
      }
    }
  }
  c.restore()
}
// 道具使用画面脚点参与排序，弹片按开门、撞车和出土的真实发生时间计算。
function rqScenery(g,list,vis){
  const q=g.rideQuest;
  if(q?.phase==='fall'||q?.phase==='crypt'||q?.phase==='break'&&g.t-q.at>=1.65)return;
  function add(kind,x,y,w,id=0,t=0,flip=0){
    if(vis(x,y,Math.max(w,135)))list.push([y,41,{kind,x,y,w,id,t,flip}])
  }
  if(q&&q.phase==='run'&&g.player.x<3560)ntYardCast(g,list,vis);
  if(q?.phase==='run'){
    // 受惊的马从北厩跑出来，脚步与地面相对速度同步。
    for(let i=0;i<4;i++){
      const time=g.t-q.at-i*.34;
      if(time<0||time>6.4)continue;
      const x=1730+i*158+time*275;
      const y=570+(510+i%2*103)*rqSoft(time/2.3)+Math.sin(time*4+i)*9;
      add('horse',x,y,154-i*4,i,time)
    }
  }
  const age=v=>v==null?-1:g.t-v;
  add('gate',2800,1130,170,0,age(q?.gateAt));
  for(const [x,y,w,id,flip] of [
    [2795,904,92,17],[2808,1371,91,17],[2843,1511,283,14],[2803,702,225,10],
    [2964,863,92,9],[3107,1347,145,6],[3308,1251,90,17],[3566,569,107,1,1],
    [3665,586,160,14],[3890,555,96,4],[4068,555,66,17],[3886,962,69,17],[4056,962,69,17],[3655,1088,193,15],[4295,1154,192,15,1],
    [4340,1355,171,15],[3698,1201,223,10],[3490,549,192,14],[2999,855,206,10]
  ])add('stock',x,y,w,id,0,flip);
  add('wagon',3490,rqRoadY(3490),210,0,age(q?.cartAt));
  for(const x of [3723,4221])for(const y of [563,933])add('stock',x,y,y<700?111:86,17);
  for(const [x,y,w,id] of [[4248,595,169,2],[4226,980,115,10],[3670,1460,212,10],[4360,1510,135,9]])add('stone',x,y,w,id);
  for(const [i,p] of RQ_TOMBS.entries())add('tomb',p.x,p.y,119+(i%2)*11,i,age(q?.burstAt),i%2);
  if(q?.dismountAt&&g.t-q.dismountAt<1.9)add('wraith',4720+(g.t-q.dismountAt)*220,996-(g.t-q.dismountAt)*116,200,0,g.t-q.dismountAt)
}
function rqProp(c,g,o,z){
  const [x,y]=W2S(o.x,o.y),w=o.w,t=o.t;
  const stock=khVistaPic(g,'stock'),course=khVistaPic(g,'course');
  const fade=g.party.some(p=>p.alive&&Math.abs(o.x-p.x)<w*.49&&p.y<o.y+8&&p.y>o.y-w*1.47);
  c.save();c.translate(x,y);c.scale((o.flip?-1:1)*z,z);
  const keep=g.rideQuest?.phase==="break"?1-rqSoft((g.t-g.rideQuest.at-.68)/.97):1;
  if(o.kind==='stock'||o.kind==='stone'||o.kind==='tomb'&&t<0){
    const alpha=fade?.27:1;
    c.globalAlpha=alpha*keep;c.fillStyle='#0b061b73';c.beginPath();c.ellipse(0,0,w*.39,w*.106,0,0,TAU);c.fill();
    if(o.kind==='stock'){
      const im=o.id<12?stock:course;
      if(im)rqStamp(c,im,o.id%12,-w/2,-w*.927,w,w);
      if(o.id===17)rqGlow(c,0,-w*.645,w*.67,'#ffc644',.55+Math.sin(g.t*3+x)*.09);
    }else{
      rqShaftSprite(c,g,o.kind==='tomb'?9:o.id,-w/2,-w*.94,w,w);
      if(o.kind==='tomb'){
        const fire=g.rideQuest?.phase==='grave'?1:.31;
        rqGlow(c,0,-38,73,'#41fcdf',fire*(.58+.2*Math.sin(g.t*4+o.id)));
        for(let k=0;k<7;k++){
          const a=(g.t*.7+k/7)%1;c.fillStyle='rgba(113,255,247,'+(fire*(1-a))+')';c.beginPath();c.arc(Math.sin(k*4+a*3)*25,-12-a*97,1+3*(1-a),0,TAU);c.fill()
        }
      }
    }
  }else if(o.kind==='horse'||o.kind==='wraith'){
    if(o.kind==='wraith'){c.globalAlpha=.74*(1-rqSoft(t/1.65));c.globalCompositeOperation='lighter'}
    else c.globalAlpha=.9*rqSoft(t/.35)*(1-rqSoft((t-4.2)/2.1));
    khMountPortrait(c,'horse',0,-26,w*1.44,g.t,{walk:t*12+o.id*2,mv:1,dir:1});
  }else if(o.kind==='wagon'&&t<0){
    if(stock)rqStamp(c,stock,2,-110,-157,222,181);
  }else if(o.kind==='gate'){
    // 道闸沿街口南北排列，碰撞后每根横木以不同的轴翻出。
    c.scale(1,KY);
    for(let i=-4;i<=4;i++){
      const j=i+4,k=t<0?0:rqSoft(t/(.44+.07*(j%4)));
      c.save();c.translate(i*4+k*(83+32*Math.sin(i*3)),i*43+Math.sign(i||1)*k*(164-Math.abs(i)*22));
      c.rotate(-.05+k*(i>0?-1:1)*(.98+.6*Math.cos(j)));
      const height=103-82*k;
      c.fillStyle='#251722';c.fillRect(-14,-height,30,height+14);
      c.fillStyle=j%2?'#8a4b29':'#a06031';c.fillRect(-11,-height+3,20,height+9);
      c.fillStyle='#e6a25d';c.fillRect(-11,-height,4,height+8);
      c.fillStyle='#bd9255';c.fillRect(-13,-height,26,8);c.fillRect(-13,0,25,6);
      c.restore()
    }
    if(t<0){
      c.lineWidth=9;c.strokeStyle='#362337';c.beginPath();c.moveTo(-19,-221);c.lineTo(15,135);c.stroke();
      c.strokeStyle='#ecb96d';c.lineWidth=3;c.stroke();c.scale(1,1/KY);
      if(course)rqStamp(c,course,5,-45,-113,90,90)
    }
  }else if(o.kind==='tomb'&&t>=0){
    rqShaftSprite(c,g,8,-49,-29,87,58)
  }else if(o.kind==='wagon'&&t>=0&&stock){
    c.rotate(-.36);rqStamp(c,stock,9,-64,-39,96,67)
  }
  c.restore()
}
function rqHavoc(c,g,x,y,when,kind,index){
  if(when==null)return;
  const age=g.t-when;
  if(age<0||age>2.55)return;
  const [u,v]=W2S(x,y),z=VIEW.z,r=mkRng(260+index*133),stone=kind==='stone';
  c.save();c.translate(u,v);c.scale(z,z);
  const k=rqSoft(age/1.6);
  c.save();c.globalAlpha=Math.max(0,1-age/.5);c.strokeStyle=stone?'#4de8e4':'#ffd871';c.lineWidth=6;
  c.beginPath();c.ellipse(0,0,10+age*400,10+age*222,0,0,TAU);c.stroke();c.restore();
  for(let i=0;i<43;i++){
    const a=r()*TAU,power=55+r()*176,life=.48+r()*1.35;
    const t=clamp(age/life,0,1),s=1-(1-t)**2,dx=(Math.cos(a)*power+(stone?0:83))*s,dy=Math.sin(a)*power*KY*s;
    const high=4*t*(1-t)*(34+145*r());
    const size=5+r()*19;
    if(t>=1)continue;
    c.save();c.globalAlpha*=1-t*t;
    c.translate(dx,dy-high);c.rotate(6.2*r()+a*t*2);
    if(stone&&i<14){
      rqShaftSprite(c,g,8,-size,-size,size*2,size*2)
    }else if(i%3===0){
      c.fillStyle=stone?'#6ef9eb':i%2?'#ffce6d':'#d99b68';
      c.beginPath();c.ellipse(0,0,size*.17,2.6,0,0,TAU);c.fill()
    }else{
      c.fillStyle=stone?'#897b97':'#a8703b';c.fillRect(-size*.85,-4,size*1.7,9);
      c.fillStyle=stone?'#c4bde1':'#ecd78e';c.fillRect(-size*.85,-4,size*1.7,2)
    }
    c.restore()
  }
  if(!stone&&kind==='cart'){
    c.save();c.translate(184*k,133*k-180*Math.sin(k*PI));c.rotate(k*PI*3);
    c.strokeStyle='#54301b';c.lineWidth=8;c.globalAlpha=1-rqSoft((age-1)/1);
    c.beginPath();c.arc(0,0,39,0,TAU);c.stroke();c.lineWidth=4;c.strokeStyle='#bd844c';c.stroke();
    for(let j=0;j<4;j++){c.rotate(PI/4);c.beginPath();c.moveTo(-37,0);c.lineTo(37,0);c.stroke()}
    c.restore()
  }
  rqGlow(c,0,-42,190,stone?'#20ecca':'#ffad4b',.78*(1-rqSoft(age/.73)));
  c.restore()
}
// 音效按事件只播放一次。过桥后蹄音变亮，塌陷时改为短促的风声。
const rqCues=new WeakMap();
function rqSFX(g,q){
  if(!AC||!SND_ON||AC.state!=='running')return;
  let memo=rqCues.get(q);
  if(!memo){memo={};rqCues.set(q,memo)}
  const cue=(k,at,fx,vol,delay=0)=>{
    if(memo[k]||at==null||g.t<at+delay)return;
    memo[k]=1;
    if(g.t-at-delay<.33)sfx(fx,vol);
  };
  cue('gate',q.gateAt,'smash',1.45);cue('lock',q.gateAt,'clang',.55,.08);
  cue('cart',q.cartAt,'smash',1.5);cue('wood',q.cartAt,'hit',.58,.1);
  cue('foot',q.dismountAt,'shock',.72);cue('grave',q.burstAt,'quake',1.2);
  cue('break',q.breakAt,'quake',1.2,.55);cue('crack',q.breakAt,'smash',1.2,.94);
  cue('hole',q.breakAt,'quake',1.16,1.83);cue('slip',q.fallAt,'boom',1.44);
  cue('land',q.cryptAt,'quake',1.4);cue('tile',q.cryptAt,'smash',.85,.11);
  // 断首的几下：飞出、碎开、合体、愣神、撞人。
  const heard=q.fx?.at(-1);
  if(heard&&memo.fx!==heard){
    memo.fx=heard;
    const s={rise:['quake',.8],break:['smash',1.35],join:['boom',1.5],daze:['clang',.5],bump:['hit',.9]}[heard.k];
    if(s&&g.t-heard.t<.3)sfx(...s)
  }
  if(q.phase==='run'){
    const step=Math.floor((g.t-q.at)*2.63);
    if(memo.step!==step){
      memo.step=step;
      const b=g.byId[q.b],hard=b&&b.x>=2790;
      for(let i=0;i<3;i++){
        const d=[0,.093,.158][i],f=hard?955:490,vol=[.58,.41,.3][i];
        tone(hard?167:128,48,.122,'sine',.21*vol,d);
        noise(.086,.21*vol,f*(1.+Math.sin(step*4+i)*.18),1.9,d,'bandpass',290)
      }
    }
  }
  if(q.phase==='fall'&&!memo.wind){
    memo.wind=true;
    for(let j=0;j<3;j++)noise(.56,.24,350+j*145,.95,j*.29,'bandpass',130);
  }
}
function rqWorldFX(c,g){
  rqSFX(g,g.rideQuest);
  const q=g.rideQuest,b=g.byId[q.b],z=VIEW.z;
  if(q.phase==='run'&&b){
    // 幽骑经过后留下成对青色蹄火，沿实际弯道熄灭。
    for(let i=0;i<17;i++){
      const d=q.d-i*28;if(d<-q.stretch)continue;
      const p=d>=0?rqRoadPoint(d):{x:lerp(q.x,2650,1+d/q.stretch),y:lerp(q.y,1120,1+d/q.stretch)};
      const [x,y]=W2S(p.x,p.y+(i%2?1:-1)*36),k=1-i/17;
      rqGlow(c,x,y,72*z,'#10c9db',k*.45,.58);
      c.strokeStyle='rgba(144,253,239,'+k*.76+')';c.lineWidth=2;c.beginPath();c.ellipse(x,y,10*z,7*z,0,0,4.2);c.stroke()
    }
  }
}
function rqFront(c,g){
  const q=g.rideQuest,age=g.t-q.at;
  if(q.phase==='fall')return;
  if(q.phase==='run'||q.phase==='grave'){
    rqHavoc(c,g,2800,1130,q.gateAt,'gate',2);
    rqHavoc(c,g,3490,800,q.cartAt,'cart',3);
    rqHavoc(c,g,4720,1000,q.dismountAt,'stone',7);
    for(const [i,p] of q.tombs.entries())rqHavoc(c,g,p.x,p.y,q.burstAt,'stone',12+i)
  }
  const lower=q.phase==='crypt';
  const rand=mkRng(878);
  c.save();
  for(let i=0;i<(FX.low?34:98);i++){
    const speed=.065+rand()*.095,a=(g.t*speed+rand())%1;
    const x=rand()*LW+Math.sin(g.t*1.2+i)*13,y=(lower?1-a:a)*LH;
    const large=rand(),sz=large<.1?3.5:1.25;
    c.globalAlpha=Math.sin(PI*a)*.72;
    c.fillStyle=lower?'#ffd485':CAM.x>4100?large>.3?'#8ff5f4':'#e44148':'#ffb235';
    c.beginPath();c.ellipse(x,y,sz,sz*.58,g.t*2+i,0,TAU);c.fill()
  }
  c.restore()
}
function rqMap(c,g,m){
  const q=g.rideQuest,phase=q?.phase||'yard',p=g.player,b=q?g.byId[q.b]:g.bossU.find(a=>a.mob==='nt_rider');
  const label=phase==='run'?p.x<2770?'马厩东门':p.x<3650?'王庭长街':p.x<4180?'渡魂石桥':'王室墓园':phase==='crypt'?'地下安息堂':phase==='fall'?'墓园塌陷':phase==='yard'?'马厩与演武场':'王室墓园';
  const x=m.x-3,y=m.y-3,w=m.w+6,h=m.h+6;
  c.save();c.translate(x,y);c.beginPath();c.roundRect(0,0,w,h,6);c.fillStyle='#0d1625ee';c.fill();c.strokeStyle='#c7a96f';c.lineWidth=1.3;c.stroke();
  c.clip();const align=phase==='crypt'||phase==='fall';
  const dot=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()};
  const mp=(xx,yy)=>[align?51+(xx-4720)*.065:9+(xx-1500)*.0234,align?30+(yy-1000)*.04:5+yy*.025];
  c.fillStyle='#253545';c.fillRect(1,1,w-2,h-21);c.lineCap='round';
  if(!align){
    c.fillStyle='#19525e';c.fillRect(60,0,13,h-20);
    c.beginPath();c.moveTo(...mp(2100,956));for(let ix=2560;ix<4750;ix+=36)c.lineTo(...mp(ix,rqRoadY(ix)));
    c.strokeStyle='#87705c';c.lineWidth=7;c.stroke();
    c.setLineDash([2,3]);c.strokeStyle='#e9c884';c.lineWidth=1.4;c.stroke();c.setLineDash([]);
    for(const [x,y,r]of [[2100,960,12],[4740,945,13]]){
      const [a,b]=mp(x,y);
      dot(a,b,r,'#785549');c.strokeStyle='#b49771';c.lineWidth=1;c.stroke();
      if(x>3200){c.fillStyle='#493e50';c.beginPath();c.moveTo(a-5,b-11);c.lineTo(a,b-17);c.lineTo(a+5,b-11);c.lineTo(a+5,b-7);c.lineTo(a-5,b-7);c.closePath();c.fill();c.stroke()}
    }
  }else{
    const mid=w/2;
    for(let i=0;i<3;i++){
      c.strokeStyle=i===0?'#bda476':'#97784c';c.lineWidth=i===0?1.4:.6;
      const r=24-i*6;
      c.beginPath();for(let j=0;j<8;j++){const a=PI*(j+.5)*.25;c.lineTo(mid+Math.cos(a)*r*1.36,30+Math.sin(a)*r)}c.closePath();
      c.fillStyle=i===0?'#433448':'#20283a';c.fill();c.stroke()
    }
  }
  for(const u of g.party)if(u.alive)dot(...mp(u.x,u.y),1.4,'#a0ebd6');
  if(b?.alive)dot(...mp(b.x,b.y),3.3,'#ff684b');
  dot(...mp(p.x,p.y),3.1,'#fee8a2');dot(...mp(p.x,p.y),1.6,'#47270f');
  txt(c,label,w*.5,h-6,'700 10px '+FONT,'#ffe1a2','center',2);c.restore()
}
