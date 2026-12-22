/* 关卡镜头与战斗共用世界坐标，图片没有角色或预警。分区进入视野才解码。 */
const NT_PLATES=[null,
  'data:image/webp;base64,@@base64(art/nt/01.webp)@@',
  'data:image/webp;base64,@@base64(art/nt/02.webp)@@',
  'data:image/webp;base64,@@base64(art/nt/03.webp)@@',
  'data:image/webp;base64,@@base64(art/nt/04.webp)@@',
  'data:image/webp;base64,@@base64(art/nt/05.webp)@@',
  'data:image/webp;base64,@@base64(art/nt/06.webp)@@',
  'data:image/webp;base64,@@base64(art/nt/07.webp)@@',
  'data:image/webp;base64,@@base64(art/nt/08.webp)@@',
  'data:image/webp;base64,@@base64(art/nt/09.webp)@@',
  'data:image/webp;base64,@@base64(art/nt/10.webp)@@',
  'data:image/webp;base64,@@base64(art/nt/11.webp)@@',
  'data:image/webp;base64,@@base64(art/nt/12.webp)@@',
  'data:image/webp;base64,@@base64(art/nt/13.webp)@@',
  'data:image/webp;base64,@@base64(art/nt/14.webp)@@',
  'data:image/webp;base64,@@base64(art/nt/15.webp)@@',
  'data:image/webp;base64,@@base64(art/nt/16.webp)@@',
  'data:image/webp;base64,@@base64(art/nt/17.webp)@@',
];
// 核心画幅宽、高，纵向偏移和铺地取样点。保留原本的战斗缩放和俯视角。
// 视野走到两端时延用该街区的石板、草地或地毯，不重复地标和建筑。
const NT_FRAME=[null,
  [1430,1060,110,710,467],[1750,1170,32],[1630,1180,0,713,481],[1170,896,8,690,517],
  [1170,905,56,710,374],[1350,1080,-152,710,570],[1370,1110,58,661,477],[1200,930,44,720,415],[1440,1150,60,720,417],
  [1240,955,81,728,394],[1500,1190,20,720,404],[1430,1160,20,714,354],[1220,1030,0,722,330],[1280,1080,42,722,372],
  [1350,1040,2,714,349],[1470,1190,41,720,431],[1990,1500,35,690,328]];
function ntPanel(S,z){
  if(typeof Image!=='function')return null;
  const cache=S.panels;
  let entry=cache.get(z.id);
  if(!entry){
    const img=new Image();
    entry={img};img.decoding='async';img.src=NT_PLATES[z.id];
    if(cache.size>=6)cache.delete(cache.keys().next().value);
  }else cache.delete(z.id);
  cache.set(z.id,entry);
  if(entry.cv)return entry.cv;
  const img=entry.img;
  if(!img.complete||!(img.naturalWidth||img.width))return null;
  // 只在首次解码后柔化边缘，给相邻街道留出过渡，战斗帧不做全屏混合。
  const w=img.naturalWidth||img.width,h=img.naturalHeight||img.height,cv=mkCv(w,h),c=cv.getContext('2d');
  c.drawImage(img,0,0,w,h);
  c.globalCompositeOperation='destination-in';
  for(const vertical of [false,true]){
    const mask=c.createLinearGradient(0,0,vertical?0:w,vertical?h:0);
    const fade=vertical?.068:z.id===2?.022:.09;
    mask.addColorStop(0,'#0000');mask.addColorStop(fade,'#000');
    mask.addColorStop(1-fade,'#000');mask.addColorStop(1,'#0000');
    c.fillStyle=mask;c.fillRect(0,0,w,h);
  }
  c.globalCompositeOperation='source-over';
  const [dw,dh,dy,sx,sy]=NT_FRAME[z.id];
  entry.img=null;
  if(!sx){entry.cv=cv;return cv}
  // 在进视野时合成一次，远离中央道路后压暗；保持相邻区之间柔和的过渡。
  const span=z.w+96,scaled=mkCv(Math.ceil(span),1188),b=scaled.getContext('2d');
  b.scale(1,1188/z.h);
  const tw=dw*340/w,th=dh*152/h;
  for(let i=0;i*tw<span;i++){
    for(let j=0;j*th<z.h;j++){
      b.save();b.translate((i+i%2)*tw,(j+j%2)*th);b.scale(i%2?-1:1,j%2?-1:1);
      b.drawImage(img,sx,sy,340,152,0,0,tw+.4,th+.8);b.restore();
    }
  }
  b.fillStyle='#0c101e47';b.fillRect(0,0,span,z.h);
  b.drawImage(cv,(span-dw)/2,(z.h-dh)/2+dy,dw,dh);
  b.globalCompositeOperation='destination-in';
  for(const vertical of [false,true]){
    const fade=vertical?.062:.065;
    const mask=b.createLinearGradient(0,0,vertical?0:span,vertical?z.h:0);
    mask.addColorStop(0,'#0000');mask.addColorStop(fade,'#000');
    mask.addColorStop(1-fade,'#000');mask.addColorStop(1,'#0000');
    b.fillStyle=mask;b.fillRect(0,0,span,z.h);
  }
  entry.cv=scaled;return scaled;
}
function ntDrawBridge(c,g,d){
  const {x0,x1,y,half:h}=d;
  const k=g.ntLower==null?0:clamp((g.t-g.ntLower)/1.1,0,1);
  c.save();c.translate(x0,y);
  c.fillStyle='#141321';c.fillRect(0,-h,x1-x0,h*2);
  const width=(x1-x0-90)*k+90;
  c.beginPath();c.rect(0,-h,width,2*h);c.clip();
  for(let i=0;i<width;i+=48){
    c.fillStyle=i%96?'#644b48':'#5c4445';c.fillRect(i,-h,46,h*2);
    c.fillStyle='#bc86674d';c.fillRect(i,-h,3,h*2);
    for(const s of [-1,1]){
      c.fillStyle='#332531';c.fillRect(i,s*(h-48),48,11);
      c.fillStyle='#c68d61';c.fillRect(i+22,s*(h-48)+1,5,5);
    }
  }
  c.restore();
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
    if(f.rescued){add('stall',-1250,510);add('clerk',-1260,475)}
    if(f.tax){add('stall',-1440,1320);add('keeper',-1440,1282)}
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
  if(f.count)add('stone',-3950,-1650);
  if(f.rider){
    const v=ntCoffin(g);
    cart(v.x,v.y,v.moving?1:0,1,'coffin');
    add('keeper',3210,900,-1);
  }
  if(f.witch&&f.siren&&!f.vaultActive)add(f.vault?'chest':'vault',1450,-1610);
}
function ntDrawCitizen(c,g,o,Z,t){
  const [x,y]=W2S(o.x,o.y),id=o.id;
  c.save();
  if(id==='wine'||id==='empty'||id==='coffin'){
    c.translate(x,y);c.scale(Z*.59*o.dir,Z*.59);
    ntWagon(c,0,0,g.t,id==='wine',o.move,id==='coffin');
  }else if(NT_FOLK[id]||id==='illusion'){
    const [cls,race,key]=NT_FOLK[id]||NT_FOLK.keeper,looks=SCENE.tiles.looks;
    const L=looks[id]||(looks[id]={...mkLook(cls,race,'seal',id==='knight'?2:0,key),G:{}});
    const pose={s:Z*(id==='knight'?.76:.94),dir:o.dir,t,ph:o.x*.04,walk:t*9,mv:o.move};
    if(id==='knight')khDrawRider(c,x,y,L,pose,'horse');
    else{
      if(id==='illusion')c.globalAlpha=.35+Math.sin(t*2)*.12;
      FIG.draw(c,x,y,L,pose);
    }
  }else{
    c.translate(x,y);c.scale(Z,Z);
    const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
    c.fillStyle='#08081578';c.beginPath();c.ellipse(0,0,47,12,0,0,TAU);c.fill();
    if(id==='stone'){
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

