/* 关卡镜头与战斗共用世界坐标，图片没有角色或预警。分区进入视野才解码。 */
const NT_PLATES=[null,
  '@@base64(art/nt/01.webp)@@',
  '@@base64(art/nt/02.webp)@@',
  '@@base64(art/nt/03.webp)@@',
  '@@base64(art/nt/04.webp)@@',
  '@@base64(art/nt/05.webp)@@',
  '@@base64(art/nt/06.webp)@@',
  '@@base64(art/nt/07.webp)@@',
  '@@base64(art/nt/08.webp)@@',
  '@@base64(art/nt/09.webp)@@',
  '@@base64(art/nt/10.webp)@@',
  '@@base64(art/nt/11.webp)@@',
  '@@base64(art/nt/12.webp)@@',
  '@@base64(art/nt/13.webp)@@',
  '@@base64(art/nt/14.webp)@@',
  '@@base64(art/nt/15.webp)@@',
  '@@base64(art/nt/16.webp)@@',
  '@@base64(art/nt/17.webp)@@',
];
// 原画的喷泉与单块石板用于城内地标及分区图加载失败时的本地回退。
function ntRelicArt(S,id){
  if(typeof Image!=='function')return null;
  let img=S.panels.get(id);
  if(!img){
    img=new Image();img.decoding='async';img.src=NT_PLATES[id];
    if(S.panels.size>=6)S.panels.delete(S.panels.keys().next().value);
    S.panels.set(id,img)
  }
  return img.complete&&img.naturalWidth?img:null
}
function ntCourtSigns(c,g,x0,y0,x1,y1){
  const f=ntLifeFlags(g);
  function sign(x,y,text,hue='#efd296'){
    if(x<x0-120||x>x1+120||y<y0-40||y>y1+145||g.seal)return;
    c.save();c.translate(x,y);c.scale(1,1/KY);
    c.strokeStyle='#191623';c.lineWidth=3;c.fillStyle=hue;
    c.beginPath();c.moveTo(0,-26);c.lineTo(6,-17);c.lineTo(0,-8);c.lineTo(-6,-17);c.closePath();c.fill();c.stroke();
    if(len2(x-g.player.x,y-g.player.y)<445)txt(c,text,0,-40,'bold 14px '+FONT,hue,'center',4);
    c.restore();
  }
  if(!f.tax&&!f.taxActive)sign(-1440,1320,'地下当铺');
  if(!f.vault&&!f.vaultActive)sign(1450,-1610,'王室宝库');
  if(!f.stele)sign(-3950,-1650,'旧王碑');
  if(!f.count&&!g.ntLife.groups.cellar?.some(e=>e.alive))sign(-1230,-1450,'后厨小门');
  if(f.king&&g.district===16){
    c.save();c.translate(2625,-1450);c.strokeStyle='#130e21d9';c.lineWidth=7;
    for(let i=0;i<9;i++){
      c.beginPath();c.moveTo(0,0);c.lineTo(Math.sin(i*2.3)*98,Math.cos(i*2.3)*90);
      c.lineTo(Math.sin(i*2.3+.29)*180,Math.cos(i*2.3+.29)*160);c.stroke();
    }
    c.restore();
  }
}
// NPC 与玩家共用外观、朝向和深度队列。商车、守墓人和宴会宾客不进入仇恨列表。
const NT_FOLK={
  keeper:['plain','human','cap2'],porter:['plain','human','scout3'],
  clerk:['priest','human','shop'],lady:['priest','elf','shop2'],
  guest:['warrior','human','cap3'],maid:['priest','human','shop3'],
  knight:['warrior','human','cap'],graver:['plain','dwarf','scout']
};
function ntDistrictCast(g,list,vis){
  if(g.rideDemo&&rqHere(g)){
    rqScenery(g,list,vis);
    if(g.rideQuest&&g.rideQuest.phase!=='yard')return
  }
  ntYardCast(g,list,vis);
  // 实景街巷沿用同一组碰撞与绘制坐标。追骑、塌陷和落地阶段由上面的专用场景接管。
  khVistaDetails(g,list,vis);
  // 水池的立柱按脚点再合到北侧队员的小腿之前。底座、角色头顶和预警仍在各自图层。
  if(g.crown)for(const p of g.map.islands){
    if(p.prop!=null||p.reg===3||!vis(p.x,p.y,390))continue;
    const behind=u=>u&&u.y<p.y-p.r*.8&&u.y>p.y-2*p.r&&Math.abs(u.x-p.x)<102;
    if(g.party.some(u=>u.alive&&(behind(u)||behind(u.pet))))list.push([p.y,37,{crest:p}])
  }
  const f=ntLifeFlags(g),t=g.t;
  function add(id,x,y,dir=1,move=0){
    if(vis(x,y,155))list.push([y,37,{id,x,y,dir,move}]);
  }
  function cart(x,y,move,dir=1,id='wine'){
    add(id,x,y,dir,move);add(id==='coffin'?'graver':'porter',x+dir*81,y+5,dir,move);
  }
  if(!f.gargoyle){
    cart(-6360,1150,0);cart(-6570,1290,0);
    if(!f.rescued&&!f.alarm)add('clerk',-6015,1115);
  }else{
    const start=t-g.ntCross;
    for(let i=0;i<2;i++){
      const x=-5200+start*135-i*245;
      if(x<-3530&&x>-5490)cart(x,1050,1);
    }
  }
  if(f.wolf){
    add('keeper',-660,1050,-1);
    if(f.rescued){if(!g.crown)add('stall',-1250,510);add('clerk',-1260,452)}
    if(f.tax){add('stall',-1440,1320);add('keeper',-1440,1262)}
    else if(!f.taxActive)add('sign',-1440,1320);
    if(!f.count){
      const a=(t%22)/22,k=1-Math.abs(2*a-1),x=-1500+1280*k,y=1250+40*Math.sin(PI*k),d=a<.5?1:-1;
      cart(x,y,1,d);
      if(!f.rider){add('knight',x+158*d,y-50,d,1);add('knight',x-98*d,y+53,d,1)}
    }else cart(-408,1230,0,-1,'empty');
    if(!f.witch)add('illusion',-1075,858,1);
    if(!f.rider)add('porter',480,1160,-1);
    if(!f.count&&!g.seal){
      for(let j=0;j<3;j++)add(j===1?'lady':'guest',-2290+j*206,-1240,j===2?-1:1);
      add('maid',-2150+Math.sin(t*.55)*240,-1085,Math.cos(t*.55)>0?1:-1,1);
    }
    if(!f.count&&!g.ntLife.groups.cellar?.some(e=>e.alive))add('sign',-1230,-1450);
  }
  if(!f.rider&&!g.seal)add('porter',1168+Math.sin(t*.52)*64,552,Math.cos(t*.52)>0?1:-1,1);
  if(f.count)add('stone',-3950,-1650);
  if(f.rider){
    const v=ntCoffin(g);
    cart(v.x,v.y,v.moving?1:0,1,'coffin');
    add('keeper',3210,900,-1);
  }
  if(f.witch&&f.siren&&!f.vaultActive)add(f.vault?'chest':'vault',1450,-1610);
}
// 在脚点投影里算遮挡。落在景物前的角色已靠排序露出，交界处留出半步给脚圈。
function ntStreetAlpha(g,o,half,height){
  let alpha=1;
  function cover(p,r){
    const dy=(o.y-p.y)*KY;
    if(dy < -15||dy>height+8)return;
    const reach=Math.min(half+r-Math.abs(p.x-o.x),height+8-dy,dy+15);
    if(reach>0)alpha=Math.min(alpha,1-.81*Math.min(1,reach/15));
  }
  for(const p of g.party)if(p.alive){
    cover(p,Math.max(20,p.r||0));
    if(p.pet)cover(p.pet,19);
  }
  if(alpha>.3&&(g.zones?.length||g.night?.marks?.length)){
    const h=height/(2*KY),y=o.y-h,r=Math.hypot(half,h);
    for(const z of g.zones||[])if(z.team===0&&inZone(z,o.x,y,r))return .3;
    if(g.night?.marks?.some(m=>m.active&&len2(m.x-o.x,m.y-y)<=m.r+r))return .3;
  }
  return alpha
}
// 王庭 4×3 图集每格 362 像素。按底座、车轮、帐篷下沿取接地点，烛台取毯面中心。
// 第二列是可见宽度占比，后面给出灯、火盆与玻璃的发光中心。
const NT_STREET_ART=[
  [328,.86,82,248,'#ffae41'],null,[333,.89],[315,.88,114,173,'#ffad4e'],
  [309,.91],[258,.87,181,70,'#ffae44'],[336,.90],[316,.59,181,144,'#bf77ed'],
  [321,.96],[327,.93,154,263,'#85eaff'],[348,.73,181,175,'#70c2fa'],[344,.78]
];
const ntStreetTiles=new WeakMap();
function ntStreetTile(img,i){
  let tiles=ntStreetTiles.get(img);
  if(!tiles)ntStreetTiles.set(img,tiles=[]);
  if(tiles[i])return tiles[i];
  const u=img.naturalWidth/4,v=img.naturalHeight/3,cv=mkCv(u,v),ctx=cv.getContext('2d');
  // 每个可见图块只处理一次。压掉透明区残色，保留枝叶和烛光的软边，缩小时不串入相邻格。
  const layer=()=>ctx.drawImage(img,i%4*u,Math.floor(i/4)*v,u,v,0,0,u,v);
  layer();layer();ctx.globalCompositeOperation='destination-in';layer();
  return tiles[i]=cv
}
function ntStreetProp(c,g,o,Z){
  const i=o.prop,[foot,body,lx,ly,col]=NT_STREET_ART[i],R=o.r;
  // 追骑结束后，桥头的墓碑恢复实心碰撞。碑身收进原半径，前后都给脚圈留空。
  const pier=i===9&&o.reg===3&&o.x>3800&&o.x<4160&&Math.abs(rqRoadY(o.x)-o.y)<165;
  const w=o.width||(pier?2.02:[0,5,7,10,11].includes(i)?3.2:2.75)*R,h=w*foot/362;
  const img=khVistaPic(g,'props'),[x,y]=W2S(o.x,o.y);
  c.save();c.translate(x,y);c.scale(Z*(o.flip?-1:1),Z);
  const alpha=ntStreetAlpha(g,o,pier?R+8:w*body*.5,h);
  c.globalAlpha*=Math.min(g.seal?.closed?.58:1,alpha);
  if(i===2){
    // 树根下是碎岩和土坡，投影贴住根部，不能像独立的圆台。
    c.save();c.scale(R*1.19,R*.39);
    const root=c.createRadialGradient(0,0,.18,0,0,1);root.addColorStop(0,'#0e0e1cdf');root.addColorStop(1,'#040b1700');
    c.fillStyle=root;c.fillRect(-1,-1,2,2);c.restore();c.translate(0,R*.074)
  }else{
    c.fillStyle='#07091b67';c.beginPath();c.ellipse(0,1,R*1.05,R*.40,0,0,TAU);c.fill()
  }
  if(pier&&img){
    // 取原碑同一块青石的碎面和根边苔草。底座压低到嵌石内，留出两侧绕行线。
    const tex=ntStreetTile(img,i),u=tex.width/362,v=tex.height/362;
    c.save();c.scale(R/48,R*KY/48);
    for(const y of [3,-2,-7]){
      c.beginPath();c.moveTo(-47,y-6);c.lineTo(-38,y-24);c.lineTo(-11,y-39);
      c.lineTo(32,y-30);c.lineTo(46,y-13);c.lineTo(43,y+17);
      c.lineTo(13,y+36);c.lineTo(-23,y+31);c.lineTo(-41,y+19);c.closePath();
      c.fillStyle=y===3?'#101023':y===-2?'#6c625b':'#353644';c.fill()
    }
    c.clip();c.globalAlpha*=.47;
    c.drawImage(tex,165*u,222*v,38*u,37*v,-48,-48,96,88);
    c.restore();c.translate(0,-4)
  }
  if(img){
    if(i!==2){c.fillStyle='#0705128c';c.beginPath();c.ellipse(0,0,R*.9,R*.17,0,0,TAU);c.fill()}
    c.drawImage(ntStreetTile(img,i),-w*.5,-h,w,w);
    if(pier){
      const tex=ntStreetTile(img,i),u=tex.width/362,v=tex.height/362;
      c.save();c.translate(-4,2);
      c.save();c.beginPath();c.ellipse(19,8,24,10,-.21,0,TAU);c.clip();
      c.drawImage(tex,190*u,272*v,167*u,72*v,-2,-7,47,28);c.restore();
      c.scale(-1,1);c.beginPath();c.ellipse(17,8,23,9,-.18,0,TAU);c.clip();
      c.drawImage(tex,199*u,277*v,154*u,66*v,-5,-4,45,25);
      c.restore()
    }
    if(col&&!FX.low){
      const cx=(lx/362-.5)*w,cy=(ly-foot)*w/362,r=w*(.35+.04*Math.sin(g.t*3+o.x));
      const a=c.createRadialGradient(cx,cy,0,cx,cy,r);
      a.addColorStop(0,col+'4c');a.addColorStop(1,col+'00');
      c.fillStyle=a;c.fillRect(cx-r,cy-r,2*r,2*r)
    }
  }else{
    c.strokeStyle='#be9769';c.lineWidth=3;c.stroke();
  }
  c.restore()
}
// 主角在团队镜头会被额外描一次轮廓。按同一脚点补回泉柱与靴子相交的局部，
// 留出身体、战斗提示和随后绘制的本人标环。普通队员和猎宠仍由深度队列负责。
function ntPondFore(c,g){
  if((g.district!==4&&g.district!==7)||g.crownTransfer||!g.player.alive)return;
  const u=g.player,p=g.map.islands.find(p=>p.prop==null&&p.reg===(g.district===4?1:2));
  if(!p)return;
  const coverage=Math.min(95-Math.abs(u.x-p.x),p.y-u.y-.8*p.r,2*p.r-(p.y-u.y));
  if(coverage<=0)return;
  const [x,y]=W2S(u.x,u.y),z=VIEW.z;
  c.save();c.globalAlpha*=rqSoft(coverage/24);
  c.beginPath();c.ellipse(x,y+4*z,38*z,29*z,0,0,TAU);c.clip();
  ntDrawCitizen(c,g,{crest:p},z,g.t);c.restore()
}
let ntCitizenLayer;
function ntDrawCitizen(c,g,o,Z,t){
  if(o.crest){
    const p=o.crest,r=p.r,[x,y]=W2S(p.x,p.y);
    c.save();c.translate(x,y);c.scale(Z,Z*KY);c.globalAlpha*=.78;
    if(p.reg===1){
      const img=khVistaPic(g,'market01');
      if(img){
        c.scale(r/70,r/39);c.translate(-321,-171);
        c.beginPath();for(const [a,b] of CROWN_JET)c.lineTo(a,b);
        c.closePath();c.clip();c.drawImage(img,0,0,640,317)
      }
    }else{
      c.beginPath();c.rect(-r*.395,-r*1.64,r*.79,r*.64);c.clip();
      c.translate(-p.x,-p.y);ntSpireIsland(c,g,p)
    }
    c.restore();return
  }
  if(o.yard!=null)return ntYardSprite(c,g,o,Z);
  if(o.prop!=null)return g.crown&&NT_STREET_ART[o.prop]?ntStreetProp(c,g,o,Z):khVistaDetail(c,g,o,Z);
  const [x,y]=W2S(o.x,o.y),id=o.id;
  const cart=id==='wine'||id==='empty'||id==='coffin',folk=NT_FOLK[id]||id==='illusion';
  const half=cart?69:id==='knight'?54:folk?22:id==='stall'?62:42;
  const alpha=ntStreetAlpha(g,o,half,id==='knight'?99:cart||folk?72:id==='stall'?96:59);
  if(alpha===1)return ntCitizenBody(c,g,o,Z,t,x,y);
  // 马车与人物由许多重叠笔画组成。只在发生遮挡时合成一次，避免单笔透明叠回实色。
  if(cart&&c===CX){
    c.save();c.globalAlpha*=alpha;const ok=ntWagonStamp(c,g,o,Z,x,y);c.restore();
    if(ok)return
  }
  const s=Math.min(PXS,2),W=Math.ceil(192*Z*s),H=Math.ceil(160*Z*s);
  if(!ntCitizenLayer||ntCitizenLayer.width<W||ntCitizenLayer.height<H)
    ntCitizenLayer=mkCv(Math.ceil(W/64)*64,Math.ceil(H/64)*64);
  const a=ntCitizenLayer.getContext('2d');
  a.clearRect(0,0,W,H);a.save();a.scale(s,s);
  ntCitizenBody(a,g,o,Z,t,W/(2*s),H/s-22*Z);a.restore();
  c.save();c.globalAlpha*=alpha;
  c.drawImage(ntCitizenLayer,0,0,W,H,x-W/(2*s),y-H/s+22*Z,W/s,H/s);c.restore()
}
function ntCitizenBody(c,g,o,Z,t,x,y){
  const id=o.id;
  c.save();
  if(id==='wine'||id==='empty'||id==='coffin'){
    if(c!==CX||!ntWagonStamp(c,g,o,Z,x,y)){
      c.translate(x,y);c.scale(Z*.59*o.dir,Z*.59);
      ntWagon(c,0,0,g.t,id==='wine',o.move,id==='coffin')
    }
  }else if(NT_FOLK[id]||id==='illusion'){
    const [cls,race,key]=NT_FOLK[id]||NT_FOLK.keeper,looks=SCENE.tiles.looks;
    const L=looks[id]||(looks[id]={...mkLook(cls,race,'seal',id==='knight'?2:0,key),G:{}});
    const pose={s:Z*(id==='knight'?.76:.94),dir:o.dir,t,ph:o.x*.04,walk:t*9,mv:o.move};
    if(id==='knight')khDrawRider(c,x,y,L,pose,'horse');
    else{
      if(id==='illusion')c.globalAlpha=.35+Math.sin(t*2)*.12;
      c.fillStyle='#07091b78';c.beginPath();c.ellipse(x,y+Z,17*Z,5*Z,0,0,TAU);c.fill();
      // 街上的人只站着或走动，跟主城路人一样用小图。
      if(!khBrush4(c,x,y,L,{...pose,passive:true}))FIG.draw(c,x,y,L,pose);
    }
  }else{
    c.translate(x,y);c.scale(Z,Z);
    const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
    c.fillStyle='#08081578';c.beginPath();c.ellipse(0,0,47,12,0,0,TAU);c.fill();
    const stallArt=g.crown&&id==='stall'&&khVistaPic(g,'props');
    if(stallArt){
      c.drawImage(ntStreetTile(stallArt,3),-59,-99,118,118)
    }else if(id==='stone'){
      box(-29,-65,58,65,'#222035');box(-24,-61,48,56,'#57556a');box(-31,-64,62,7,'#837882');
      box(-35,-6,70,9,'#393749');box(-3,-47,6,29,'#c2aa78');box(-11,-41,22,5,'#c2aa78');
    }else if(id==='sign'){
      box(-6,-49,12,49,'#432932');box(-29,-51,58,31,'#221925');box(-26,-48,52,25,'#73463a');
      box(-24,-45,48,2,'#c99963');box(-7,-41,14,12,'#c99963');
    }else{
      const stall=id==='stall',w=stall?62:42;
      box(-w,-34,w*2,34,'#231b25');box(-w+3,-30,2*w-6,25,'#744539');
      box(-w,-37,w*2,9,'#ab7c53');
      for(const i of [-1,1])box(i*(w-10)-3,-36,6,33,'#4a4551');
      if(stall){
        for(let i=-3;i<=3;i++){box(i*14-6,-41,12,5,i%2?'#d3a36a':'#a06e55');box(i*14-4,-49,8,9,i%3?'#922d41':'#a2a0a9')}
      }else{
        if(id==='chest'){box(-w+2,-57,w*2-4,22,'#523141');box(-w+4,-47,w*2-8,4,'#e1b45d')}
        box(-8,-31,16,16,'#e0ac59');box(-2,-28,4,10,'#331f30');
      }
    }
  }
  c.restore();
}
// Local origin at the ground line. Draw the driver at x + 134 after drawing the cart.
// 一辆车五百多笔。每种车存一张小图，走着每秒画三十次（车轮转得快），停着每秒十次。
const ntWagonTiles=new Map();
function ntWagonDrop(){for(const T of ntWagonTiles.values())T.cv.width=T.cv.height=1;ntWagonTiles.clear()}
function ntWagonStamp(c,g,o,Z,x,y){
  if(typeof document==='undefined'||NOW<khPilotRetry||bpAngle(g))return false;
  const s=Z*PXS,key=o.id+(o.dir<0?'-':'+')+(o.move?1:0),w=Math.ceil(216*s),h=Math.ceil(168*s);
  let T=ntWagonTiles.get(key);
  if(!T||T.cv.width!==w||T.cv.height!==h||T.q.isContextLost?.()){
    if(T)T.cv.width=T.cv.height=1;
    const cv=mkCv(w,h),q=cv.getContext('2d');
    if(!q){khPilotRetry=NOW+1;ntWagonTiles.delete(key);return false}
    T={cv,q,at:-9};ntWagonTiles.set(key,T)
  }
  const ax=Math.round(w/2),ay=Math.round(h-26*s);
  if(NOW<T.at||NOW-T.at>=(o.move?.03:.1)){
    const q=T.q;q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,w,h);
    q.setTransform(s*.59*o.dir,0,0,s*.59,ax,ay);
    q.save();try{ntWagon(q,0,0,g.t,o.id==='wine',o.move,o.id==='coffin')}finally{q.restore()}
    T.at=NOW
  }
  c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(T.cv,Math.round(x*PXS)-ax,Math.round(y*PXS)-ay);c.restore();
  return true
}
function ntWagon(c, x, y, t, full, moving, coffin) {
  const ink = '#241827', brass = '#e2a34c', lit = '#ffe59b', iron = '#454159';
  const tau = Math.PI * 2, turn = moving ? t * 140 / 21 : .2;
  function paint(fill, edge, w) {
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (edge) { c.strokeStyle = edge; c.lineWidth = w || 1; c.stroke(); }
  }
  function poly(pts, fill, edge, w) {
    c.beginPath(); c.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
    if (fill) c.closePath();
    paint(fill, edge, w);
  }
  function oval(a, b, rx, ry, f, e, w) {
    c.beginPath(); c.ellipse(a, b, rx, ry, 0, 0, tau); paint(f, e, w);
  }
  function fade(a, b, d, e, cols) {
    const g = c.createLinearGradient(a,b,d,e);
    cols.forEach((v,i) => g.addColorStop(i / (cols.length - 1), v));
    return g;
  }
  function bolt(a,b,r) {
    oval(a,b,r,r,brass,ink,.85);
    oval(a-r*.25,b-r*.35,r*.5,r*.36,lit);
  }
  function wheel(a,b) {
    c.save(); c.translate(a,b);
    oval(2,0,17.5,17.5,null,ink,6.5);
    c.save(); c.rotate(turn);
    for (let j = 0; j < 8; j++) {
      c.rotate(tau / 8);
      poly([-1.6,-17,1.6,-17,2.6,-4,-2.6,-4],'#b16834',ink,1.35);
      poly([-1,-15,-1.4,-6],null,'#f5b761',1);
    }
    c.restore();
    oval(0,0,17.6,17.6,null,ink,7.4);
    oval(0,0,17.4,17.4,null,fade(0,-20,0,20,['#eba759','#874322','#bb7138']),4);
    oval(0,0,19.9,19.9,null,fade(-10,-17,10,18,['#cfc6b1','#53475f','#272538','#948691']),1.8);
    c.save(); c.rotate(turn);
    for(let j = 0; j < 8; j++) {
      c.rotate(tau/8); bolt(0,-17.5,1.25);
    }
    c.restore();
    oval(0,0,7.2,7.2,iron,ink,1.6);
    oval(0,0,5,5,brass,ink,1.1);
    oval(0,0,2.6,2.6,'#67546a',ink,.85);
    oval(-1,-1,1.25,1,'#ffe9cf');
    c.restore();
  }
  function keg(a,b,s) {
    c.save(); c.translate(a,b); c.scale(s,s);
    // Splayed staves. Their seams follow the same curve as the two iron hoops.
    c.beginPath(); c.moveTo(-20,-58); c.bezierCurveTo(-26,-41,-26,-20,-20,-3);
    c.bezierCurveTo(-13,4,13,4,20,-3);
    c.bezierCurveTo(26,-20,26,-41,20,-58); c.closePath();
    paint(fade(-24,0,24,0,['#723625','#d28441','#b45b30','#80432b','#512333']), ink, 2.1);
    for (let j = -3; j <= 3; j++) {
      const q = j*5.65;
      c.beginPath(); c.moveTo(q,-55); c.quadraticCurveTo(q*1.43,-32,q,-2);
      paint(null,'#522332',1.15);
      c.beginPath(); c.moveTo(q+1,-55); c.quadraticCurveTo(q*1.43+1,-32,q+1,-4);
      paint(null,'rgba(255,201,110,.53)',.75);
    }
    poly([-10,-26,-9,-36,-10,-39,-11,-30], '#a0452e');
    poly([10,-40,9,-35,10,-27],null,'#6d2a25',1);
    poly([-16,-39,-16.5,-30,-15,-27],null,'#f2a259',1);
    for (const h of [-51,-20]) {
      const r = h === -51 ? 22.7 : 23.7;
      c.beginPath(); c.moveTo(-r,h); c.bezierCurveTo(-13,h+8,13,h+8,r,h);
      c.lineTo(r,h+6); c.bezierCurveTo(13,h+14,-13,h+14,-r,h+6); c.closePath();
      paint(fade(-r,0,r,0,['#393349','#a49999','#555069','#333047','#65526a']), ink,1.4);
      c.beginPath(); c.moveTo(-r+1,h+1); c.bezierCurveTo(-12,h+9,12,h+9,r-1,h+1);
      paint(null,'#d2b598',.9);
      for(const j of [-17,-4,12]) bolt(j,h+9-.01*j*j,1.45);
    }
    oval(0,-58,20.6,7.9,'#e8a455',ink,2);
    oval(0,-58,17.7,5.7,fade(0,-64,0,-52,['#6c3527','#bd693b','#e79e52']),'#532725',1.4);
    for(let j = -1; j <= 1; j++)poly([-15,j*2.5-58,15,j*2.5-58],null,'#8c492c',.85);
    oval(7,-57,3.9,2,'#965331',ink,1);
    oval(7,-58,3.7,1.5,'#ffcf85','#693423',.85);
    c.restore();
  }
  c.save(); c.translate(x,y); c.lineJoin = 'round'; c.lineCap = 'round';
  oval(-1,-5,89,10,'rgba(29,18,39,.29)');
  oval(-2,-6,70,7,'rgba(30,13,30,.32)');
  for(const ax of [-48,43]) oval(ax,-.3,18,2.7,'rgba(18,11,27,.36)');
  c.save(); c.translate(1,-12); c.scale(.97,.94);
  wheel(-48,-21); wheel(43,-21);
  c.restore();
  c.save();
  if(moving)c.translate(0,.65*Math.sin(4*turn));
  // Two shafts, each with a leather-bound grip.
  for(const h of [-10,0]) {
    poly([56,-34+h,118,-49+h,119,-43+h,56,-26+h],'#a76438',ink,1.9);
    poly([67,-35+h,116,-47+h],null,'#ffbf62',1.6);
    poly([99,-45+h,117,-49+h,119,-43+h,100,-39+h],'#703b31',ink,1.5);
    for(const j of [100,105,110,115])poly([j,-44+h-(j-100)*.23,j+1,-40+h-(j-100)*.23],null,j===100||j===115?brass:'#bd7650',1.8);
  }
  poly([-67,-42,64,-42,61,-24,-62,-24],'#633323',ink,2);
  poly([-65,-30,63,-30,61,-25,-62,-25],'#462632',ink,1.2);
  // The raised back rail is visible through the empty cart.
  poly([-71,-73,66,-73,66,-53,-71,-53],fade(0,-73,0,-53,['#b6713d','#583024']),ink,2);
  poly([-70,-72,65,-72],null,'#efb567',1.4);
  poly([-69,-64,65,-64],null,'#462228',1.5);
  for (const a of [-67,-21,22,62]) poly([a-3,-77,a+3,-77,a+3,-53,a-3,-53],iron,ink,1.3);
  poly([-80,-38,-71,-55,66,-55,75,-38],fade(0,-55,0,-38,['#7a3a29','#cf854d','#f5ba72']),ink,2);
  for(let a=-60;a<=60;a+=15)poly([a,-54,a*1.1,-39],null,'#633127',1.15);
  for(let a=-54;a<=53;a+=30)poly([a,-52,a*1.07,-45,a*1.03+2,-49],null,'#f4ad61',1.2);
  if(coffin){
    poly([-67,-45,-67,-86,-45,-97,51,-97,67,-85,67,-45],'#372539',ink,4);
    poly([-65,-83,65,-83],null,'#b69763',3);
    for(const i of [-43,38])poly([i,-95,i,-52],null,'#856748',6);
    poly([-4,-92,3,-92,3,-85,-4,-85],'#e9c382');
  }
  if(full) {
    oval(-2,-46,70,7,'rgba(41,13,24,.58)');
    keg(-47,-49,.94); keg(43,-49,.94); keg(-2,-42,1.12);
  }
  for(const a of [-79,70]) {
    poly([a,-57,a+(a<0?8:-5),-73,a+(a<0?8:-5),-54,a,-39],'#995233',ink,1.7);
    poly([a,-57,a+(a<0?8:-5),-73],null,'#f9ba69',1.5);
  }
  poly([-81,-57,74,-57,74,-33,-81,-33],fade(0,-57,0,-33,['#ca7c3e','#8c442c','#ad6031','#773326']),ink,2.1);
  for(const q of [-56,-44]){
    poly([-79,q,72,q],null,'#fbb967',1.5);
    poly([-80,q+10,73,q+10],null,'#4f2420',1.7);
    for(const a of [-64,-37,9,35]) {
      poly([a,q+5,a+11,q+4,a+23,q+6,a+9,q+5],null,'#743322',.9);
    }
  }
  for(const a of [-75,-28,23,68]) {
    poly([a-4,-60,a+4,-60,a+4,-30,a-4,-30],fade(a-4,0,a+4,0,['#7a6d7e','#444157','#312d41']),ink,1.75);
    poly([a-3,-59,a+3,-59],null,'#e1c390',1.4);
    bolt(a,-52,2); bolt(a,-39,2);
  }
  if(full) {
    // A vintner's pennant hangs from the middle of the near side.
    c.save(); c.translate(-2,-61);
    if(moving)c.transform(1,0,-.08+.045*Math.sin(2*turn),1,0,0);
    poly([-18,0,18,0,17,31,0,42,-17,31],fade(-16,0,16,0,['#901631','#d33546','#9d193a','#681b39']),ink,2);
    poly([-15,1,-14,29,0,38,14,29,15,1],null,'#ffd177',1.6);
    poly([-17,0,17,0,17,4,-17,4],brass,ink,1.3);
    poly([0,13,-3,8,-10,8,-6,13,0,14,5,9,10,10,6,14,0,14],'#b7ca60','#442029',1.1);
    for(let j = 0; j < 3; j++) for(let i = j-2; i <= 2-j; i+=2){
      const bx=i*3.35,by=17+j*5.9;
      oval(bx,by,3.65,3.65,'#7d468b',lit,1.1);
      oval(bx-1,by-1,1.2,1.15,'#f6d4ed');
    }
    c.restore();
  }
  c.restore();
  wheel(-48,-21); wheel(43,-21);
  c.restore();
}
