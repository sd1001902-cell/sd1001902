// 每幅地面约一屏。原始分区由相机附近的解码队列管理，云海按远景视差绘制。
// 位置参数用 05 标准视野的设计像素表示，只在这里和行走网格之间做一次换算。
const QLand=(()=>{
 const X=.85,Y=X*.62;
 const tiles=[
   ['pass',-1252,-133,864,486,[92,41,30,44]],
   ['ice',-432,-243,864,486,[23,42,44,39]],
   ['base',-3462,-661,864,402,[56,43,44,17]]
 ];
 const layers=new Map(),queue=new Map(),overlap=30;
 const yards={
   street:['street',-2200,820,864,402,[14,0,18,10]],
   forge:['forge',-680,820,864,402,[14,0,14,10]],
   wharf:['wharf',780,820,864,402,[16,0,14,18]]
 };
 const lip=i=>369+Math.sin(i*.038)*3+Math.sin(i*.113)*1.8+Math.cos(i*.29)-Math.max(0,i-753)*.31;
 // 原图在游戏运行时按自身分辨率做接边，不用总览图放大。
 function layer(im,rect){
   const [name,u,v,w,h,edges]=rect,target=document.createElement('canvas');
   target.width=im.naturalWidth;target.height=im.naturalHeight;
   const c=target.getContext('2d');
   c.scale(target.width/w,target.height/h);
   c.drawImage(im,0,0,w,h);
   c.globalCompositeOperation='destination-in';
   for(const [i,e] of edges.entries()){
     if(!e)continue;
     const x=i===2?w:0,y=i===3?h:0;
     const brush=c.createLinearGradient(x,y,x+(!i?e:i===2?-e:0),y+(i===1?e:i===3?-e:0));
     brush.addColorStop(0,'rgba(0,0,0,0)');brush.addColorStop(.48,'rgba(0,0,0,.55)');brush.addColorStop(1,'#000');
     c.fillStyle=brush;c.fillRect(0,0,w,h)
   }
   if(name==='wharf'){
     // 只羽化远山，木架和绳索一直延伸到云里。
     const fog=c.createLinearGradient(0,0,0,42);
     fog.addColorStop(0,'#0000');fog.addColorStop(.5,'#0009');fog.addColorStop(1,'#000');
     c.fillStyle=fog;c.fillRect(0,0,w,h);
     c.save();c.globalCompositeOperation='source-over';
     c.clip(new Path2D('M612 40L614 29L623 25L628 13L640 10L655 15L697 8L697 3L717 5L720 14L735 17L737 27L723 35L709 36L708 42L691 43L686 34L656 38L654 43L610 43Z M740 41L842 0H851L746 43Z M769 43L864 4V8L779 43Z'));
     c.drawImage(im,0,0,w,h);c.restore()
   }
   if(name==='street'){
     const ridge=c.createLinearGradient(0,0,0,16);
     ridge.addColorStop(0,'#0000');ridge.addColorStop(1,'#000');
     c.save();c.beginPath();c.rect(665,0,199,16);c.clip();
     c.fillStyle=ridge;c.fillRect(665,0,199,16);c.restore()
   }
   if(name==='ice'){
     // 只让远处的碎冰融入雪坡。绳栏穿过羽化区，绳与桩保持实色。
     c.save();c.globalCompositeOperation='source-over';
     c.clip(new Path2D('M274 48V26L286 24L286 13H298L303 26Q352 86 413 52L420 53Q468 79 525 36L525 27L538 23L549 27L551 35Q590 56 639 15L639 5L649 2L661 6L662 16L694 25L693 32L656 23V54H640L640 22Q596 62 549 41L550 58H524L525 43Q470 86 419 60L401 65Q347 93 300 33L288 37V48Z'));
     c.drawImage(im,0,0,w,h);c.restore()
   }
   if(name==='base'){
     // 西侧沿木台、栈柱和岩石抠出实际崖口，去掉原画角落里的那一小块湖水。
     c.globalCompositeOperation='destination-out';
     c.fillStyle='#000';c.beginPath();
     c.moveTo(-2,162);c.lineTo(58,190);c.lineTo(64,218);c.lineTo(78,222);
     c.lineTo(67,248);c.lineTo(33,272);c.lineTo(27,287);c.lineTo(58,280);
     c.lineTo(46,324);c.lineTo(0,351);c.closePath();c.fill();
     // 石台的边线跟着护栏转折，台下露出的部分由竖向山壁承接。
     c.beginPath();c.moveTo(0,h);
     for(let i=0;i<=w;i+=2)c.lineTo(i,lip(i));
     c.lineTo(w,h);c.closePath();c.fill();
     // 石沿下部的暗缝与积雪沿同一条轮廓收口，不把台面画到岩壁之外。
     c.globalCompositeOperation='source-atop';
     for(const [off,size,color] of [[0,5,'#392d3566'],[-2.4,1.2,'#f3e7db99']]){
       c.beginPath();
       for(let i=0;i<=w;i+=2)c.lineTo(i,lip(i)+off);
       c.lineWidth=size;c.strokeStyle=color;c.stroke()
     }
   }
   return target
 }
 let loadedFlight=false;
 function pull(k,op){
   if(IMAGES[k])return Promise.resolve(IMAGES[k]);
   if(!queue.has(k)){
     const im=new Image();im.decoding='async';
     const ready=SOURCES[k].startsWith('data:')?(im.src=SOURCES[k],im.decode()):
       new Promise((ok,no)=>ChapterArt.request(im,SOURCES[k],op,valid=>valid?ok():no(Error('缺少云上地图 '+k))));
     const waiting=ready.then(()=>{
       const area=yards[k]||tiles.find(t=>t[0]===k);
       if(area)layers.set(k,layer(im,area));
       if(k==='snow')layers.set(k,layer(im,[k,0,0,1260,710,[129,120,134,100]]));
       if(k==='massif')layers.set(k,layer(im,[k,0,0,1070,896,[20,3,60,235]]));
       if(k==='props')prepareBanks(im);
       if(k==='pass'&&!crane)prepareCable(im);
       IMAGES[k]=im;return im
     }).finally(()=>queue.delete(k));
     queue.set(k,waiting)
   }
   return queue.get(k)
 }
 async function load(op){
   // 山口与接篮台共用山壁。山口在湖边的飞行视野内，首屏就要备好山壁。
   const keys=['ice','air','hut','props','wheel','snow','massif','glider','pass'];
   // 实际网络有延迟。飞行中跨过无法落脚的云海前，务必备好另一侧的地面。
   if(op)keys.push('base');
   await Promise.all(keys.map(k=>pull(k,op)));
   loadedFlight=!!op
 }
 async function prepare(id,op){
   const keys=yards[id]?[id]:id==='s13'?['base']:['ice','pass'];
   await Promise.all(keys.map(k=>pull(k,op)));
 }
 // 过场淡出期间仍会绘制旧场景，切换活动区域后才释放上一幅底图。
 function releaseYards(id){
   for(const k of Object.keys(yards))if(k!==id){
     layers.delete(k);delete IMAGES[k]
   }
 }
 // 背风街巷的视野仍取 05 当前倍率。窄屏沿店面横移，走到两端时给操作键留出空间。
 function frame(g){
   const yard=yards[g.ridge.id];if(!yard)return;
   const [,x,y,w,h]=yard,z=VIEW.z/X,rx=LW*.5/z,ry=LH*.5/z;
   const p=g.player.x*X-x,q=g.player.y*Y-y;
   const u=rx*2>=w?w/2:clamp(CAM.x*X-x,rx,w-rx);
   const v=ry*2>=h?ry:clamp(CAM.y*Y-y,ry,h-ry);
   // 右下的技能环比左侧摇杆宽，东北坡还需露出骑手头顶的箭头。
   CAM.x=(x+clamp(u,p-(LW*.5-221)/z,p+(LW*.5-153)/z))/X;
   CAM.y=(y+clamp(v,q-(LH*.5-116)/z,q+(LH*.5-117)/z))/Y
 }
 function stream(u,half){
   if(loadedFlight)return;
   for(const [k,x,,w] of tiles){
     const distance=Math.max(x-u,u-x-w)-half;
     if(distance<1100&&!IMAGES[k]&&!queue.has(k))pull(k).catch(()=>toast('山路载入失败，请重试'));
     if(distance>1700&&IMAGES[k]){delete IMAGES[k];layers.delete(k)}
   }
 }
 // 图集中的雪松、界桩、信筐和石壁都以素材的落脚点放置。
 const samples=[[20,10,520,493,.49,.92],[550,10,399,490,.61,.92],[1040,113,489,327,.50,.90],
                [9,570,511,413,.54,.89],[590,521,358,492,.34,.93],[1037,509,478,510,.50,.91]];
 const objects=[];
 const roots=new Map();
 // 只让岸边装饰最下方的碎石融进山体。可碰撞的松树与道具沿用完整图集。
 function prepareBanks(im){
   for(const i of [0,3,5]){
     const [sx,sy,w,h]=samples[i],tile=document.createElement('canvas');
     tile.width=w;tile.height=h;
     const c=tile.getContext('2d');
     c.drawImage(im,sx,sy,w,h,0,0,w,h);
     const blend=c.createLinearGradient(0,h*.78,0,h*.98);
     blend.addColorStop(0,'#000');blend.addColorStop(.5,'#000d');blend.addColorStop(1,'#0000');
     c.globalCompositeOperation='destination-in';c.fillStyle=blend;
     c.fillRect(0,0,w,h);roots.set(i,tile);
   }
 }
 function piece(i,u,v,w,flip=1,solid=false,back=false){
   const [sx,sy,sw,sh,ax,ay]=samples[i];
   objects.push({i,u,v,w,h:w*sh/sw,ax,ay,sx,sy,sw,sh,flip,solid,back})
 }
 piece(0,229,145,109,1,true);
 piece(1,-887,234,62,1,true);
 piece(2,-2860,-349,67,1,true);
 // 用沿实际地形布置的岸石、灯柱和屋檐收口。画面外不参与排序。
 const banks=[
   [5,-498,-45,164],[3,-436,-21,115],[0,-462,3,118,-1],
   [3,-498,158,85,-1],[5,-422,205,144],[0,-332,219,161,-1],
   [3,-233,235,114],[5,-158,358,192,-1],[3,-61,280,145,-1],
   [3,90,273,109],[0,356,253,154],[5,475,124,178],
   [3,448,19,117,-1],[5,465,-71,137,-1],[3,402,-129,111],
   [3,-592,42,96],[5,-749,52,128,-1],
   [3,-589,-67,147],[5,-510,331,182],[0,-760,345,167],
   [3,-901,350,130],[3,-1071,332,123,-1],[5,-1152,304,124,-1],
   [3,-2600,-417,118],[0,-2619,-390,104,-1],
   [4,-2664,-324,72],[4,-1022,126,64,-1]
 ];
 for(const b of banks)piece(...b);
 // 北岸的松石在绳栏和渔棚之后，不进入角色前景队列。
 for(const [i,u,v,w,flip] of [
   [0,290,-205,122],[3,170,-231,129,-1],[5,19,-225,149],
   [3,-124,-232,165],[0,-245,-235,140],[5,-381,-212,141,-1]
 ])piece(i,u,v,w,flip,false,true);
 const visible=[];
 function add(list){for(const o of visible)list.push([(o.foot??o.v)/Y,54,o])}
 function stamp(c,o){
   const root=!o.solid&&roots.get(o.i);
   c.drawImage(root||IMAGES.props,root?0:o.sx,root?0:o.sy,o.sw,o.sh,-o.ax*o.w,-o.ay*o.h,o.w,o.h)
 }
 function prop(c,o){
   if(o.cutout){
     const [x,y]=W2S(o.u/X,o.v/Y);
     c.save();c.translate(x,y);c.scale(VIEW.z/X,VIEW.z/X);
     c.clip(o.cutout);c.drawImage(IMAGES[o.yard||'forge'],0,0,864,402);c.restore();return
   }
   const [sx,sy]=W2S(o.u/X,o.v/Y),z=VIEW.z/X;
   const x=G.player.x*X-o.u,y=G.player.y*Y-o.v;
   const behind=!Flight.active&&y<0&&y>-o.h-13&&Math.abs(x)<o.w*.48+11;
   const wanted=behind?.28:1;
   o.fade=lerp(o.fade??wanted,wanted,Math.min(1,FDT*14));
   c.save();c.translate(sx,sy);c.scale(z*o.flip,z);c.globalAlpha*=o.fade;
   stamp(c,o);
   c.restore()
 }
 // 湖面已有栈板、桩柱和渔网。只沿棚柱、木箱和桶底取上层，保留原栈台的水线。
 function shelter(c){
   c.save();c.translate(-432-29,-243-60);c.scale(.555,.555);
   softShadow(c,167,304,15,4);softShadow(c,232,307,25,5);softShadow(c,375,278,47,9);
   softShadow(c,465,277,25,5);softShadow(c,291,297,47,8);
   c.beginPath();
   for(const [x,y] of [[125,15],[565,15],[565,229],[480,228],[480,274],[464,281],[449,278],
     [407,270],[395,278],[372,283],[350,280],[329,272],[329,290],[290,305],[250,292],
     [249,308],[216,303],[216,271],[179,262],[179,305],[157,302],[157,275],[126,275]])c.lineTo(x,y);
   c.closePath();c.clip();c.drawImage(IMAGES.hut,0,0,710,444);c.restore()
 }
 function softShadow(c,x,y,w,h){
   c.fillStyle='#141c3544';c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill()
 }
 let oilTime=null;
 const turn=t=>.215*t+.08*Math.sin(.7*t)-.16+(oilTime==null?0:.19*(t-oilTime));
 function wheel(c,u,v,w,angle){
   c.save();c.translate(u,v);c.rotate(angle);
   c.drawImage(IMAGES.wheel,934,48,779,784,-w/2,-w/2,w,w);c.restore()
 }
 function mirror(c,t){
   // 湖上没有实体风轮。云隙打开时看见同一只轮子的逆向倒影。
   const alpha=.10+.19*(.5+.5*Math.cos(.56*t));
   c.save();c.translate(127,-24);c.scale(1,-.72);
   c.globalAlpha=alpha*.5;
   c.drawImage(IMAGES.wheel,42,37,882,804,94,12,156,134);
   c.globalAlpha=alpha;wheel(c,0,0,294,turn(t));c.restore();
   c.save();c.lineWidth=.9;
   for(let j=0;j<12;j++){
     const x=-27+((j*71)%306),y=-91+(j*29)%199;
     c.strokeStyle='rgba(213,242,253,'+(.08+.09*Math.sin(j+t))+')';
     c.beginPath();c.moveTo(x,y);c.lineTo(x+20+12*Math.cos(j+1),y-4);c.stroke()
   }
   c.restore()
 }
 function skyStation(c,t){
   // 轮后有实物支架，轮毂固定在轴心。亭门与可走台面相接。
   c.save();c.translate(-2962,-604);c.lineJoin='round';
   for(const s of [-1,1]){
     for(const [color,w] of [['#382621',15],['#7b5339',11],['#b38660',3]]){
       c.beginPath();c.moveTo(s*48,88);c.lineTo(0,0);c.lineWidth=w;c.strokeStyle=color;c.stroke()
     }
   }
   c.scale(1,.95);wheel(c,0,0,166,turn(t));c.restore();
   softShadow(c,-2760,-511,102,16);
   c.drawImage(IMAGES.wheel,42,37,882,804,-2859,-679,198,185)
 }
 function wind(c,t){
   c.save();c.translate(-1160,-65);
   const breeze=c.createRadialGradient(0,0,6,0,0,112);
   breeze.addColorStop(0,'#dff4fa66');breeze.addColorStop(1,'#defaff00');
   c.fillStyle=breeze;c.fillRect(-114,-114,228,228);
   for(let j=0;j<41;j++){
     const f=(j*.618+t*.42)%1,a=f*7.8+j*2.7,r=34+f*42+9*Math.sin(j*3);
     const x=r*Math.cos(a),y=86-f*204+19*Math.sin(a);
     c.globalAlpha=Math.sin(f*Math.PI)*.86;
     c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x-9*Math.sin(a),y-6,x-17*Math.sin(a),y-12);
     c.strokeStyle=j%6?'#fffefa':'#e5f6ff';c.lineWidth=j%4?1.3:2.6;c.stroke()
   }
   c.restore()
 }
 // 石台开孔、夹铁和风积雪。柱底不超出原台沿，指路牌的交互圈单独保留。
 function postFoot(c,x,y,snow){
   c.save();c.translate(x,y);
   softShadow(c,2,0,11,2.5);
   c.fillStyle='#3a3030';c.beginPath();c.moveTo(-7,1);c.lineTo(-6,-6);
   c.lineTo(6,-6);c.lineTo(7,1);c.lineTo(4,2.5);c.lineTo(-4,2.5);c.fill();
   c.fillStyle='#675650';c.fillRect(-5,-4,9,4);
   c.fillStyle='#b19978';c.fillRect(-6,-5.5,11,1.2);c.fillRect(-4,-3,1.6,1.7);
   if(snow){
     c.fillStyle='#acb5c7';c.beginPath();c.ellipse(-5,1,6,2.2,-.1,0,2*Math.PI);c.fill();
     c.fillStyle='#edf1f7';c.beginPath();c.ellipse(-6,.1,4.7,1.55,-.2,0,2*Math.PI);c.fill()
   }
   c.restore()
 }
 // 顺着台沿铺一段低护栏，避免把前方云海看成可走的石路。
 // 南栏脚座沿石沿内收四像素，转角与石台共用斜率，给内侧脚点留空。
 const southRail=[-3368,-3314,-3245,-3172,-3102,-3032,-2956,-2887,-2825,-2765,-2708,-2660]
   .map(x=>[x,lip(x+3462)-661-4]);
 function rail(c){
   const row=southRail;
   c.save();c.lineJoin='round';c.lineCap='round';
   for(const off of [6,14]){
     for(const [color,w] of [['#312632',7],['#86593f',5],['#c99568',1.4]]){
       c.beginPath();for(const [x,y] of row)c.lineTo(x,y-off);
       c.lineWidth=w;c.strokeStyle=color;c.stroke()
     }
   }
   for(const [x,y] of row){
     c.fillStyle='#352722';c.fillRect(x-5,y-20,10,22);
     c.fillStyle='#986848';c.fillRect(x-4,y-19,5,19);
     c.fillStyle='#543728';c.fillRect(x-7,y-19,14,5);
     postFoot(c,x,y,Math.abs(x)%3!==1);
     c.fillStyle='#ebedff';c.beginPath();c.ellipse(x,y-19,6,2.5,0,0,Math.PI*2);c.fill()
   }
   c.restore()
 }
 // 飞到湖岸时还能看见远处山脊。用错开的正向雪坡衔接云层，避免倒置的松树和山崖。
 const slopes=[[-846,-245,1100],[-874,153,1190],[244,130,1260],[334,-482,1340],[-630,-370,1260]];
 // 西索沿原画的两根缆延伸，远端逐渐隐入云海。台面离开视口后仍须绘制。
 function westCable(c){
   c.save();c.translate(-3462,-661);
   for(const [col,width] of [['#4c3829',3],['#dfc28b',1.1]]){
     const tint=c.createLinearGradient(-860,0,55,0);
     for(const [p,a] of [[0,'00'],[.37,'32'],[.78,'c4'],[.925,'ff'],[1,'00']])tint.addColorStop(p,col+a);
     c.lineWidth=width;c.strokeStyle=tint;
     for(const y of [110.6,121.3]){
       c.beginPath();c.moveTo(55,y-8.4);c.quadraticCurveTo(-392,y+60,-860,y-41);c.stroke()
     }
   }
   c.restore()
 }
 // 复用山口原画的木架和信篮。只留两块小图，山口原图释放后仍能绘制。
 let crane,basket;
 function cut(im,x,y,zoom,w,h,shape){
   const part=document.createElement('canvas');part.width=w;part.height=h;
   const c=part.getContext('2d');
   c.clip(shape,'evenodd');c.drawImage(im,-x*zoom,-y*zoom,864*zoom,486*zoom);
   return part
 }
 function prepareCable(im){
   // 木架按三倍坐标描边，留空撑木之间的三角。信篮的轮心在局部 (233,70)。
   const shape=new Path2D('M62 144V102Q65 89 94 89L97 74L113 72Q109 46 145 46Q181 47 176 80L220 85L229 94L357 105L359 87Q392 74 415 90L413 118L473 126L480 133V165L464 170L464 194Q482 199 479 227L483 236L464 242L467 290L453 290L457 242L439 235L445 207L456 194L457 170H444L402 213L398 294L405 326L447 408L461 416L438 428L403 421L372 426L335 421L301 429L273 437L239 428L218 421L260 325L180 175L167 174L163 183L127 186L102 174L84 168L77 159L62 156Z M241 159L310 261L339 195L321 161Z M265 429L280 397L272 428Z M398 185L417 167H402Z');
   crane=cut(im,300,40,3,525,489,shape);
   basket=cut(im,160,65,4,380,464,new Path2D(
     'M185 77Q184 33 222 30Q246 26 266 51Q296 87 249 112L242 137L244 157L282 194Q333 198 332 215L340 244L329 251L326 310L233 333L217 331Q207 383 189 396L176 437L166 414L130 440Q139 412 170 396Q199 371 205 327L193 324Q176 366 138 382L90 416L104 386L43 395Q73 363 124 366Q164 356 180 320L147 311L143 254L134 246L147 208L189 197L226 157L221 113Q193 107 185 77Z '+
     'M198 197L235 166L268 193Z M230 114L240 113L235 128Z'
   ))
 }
 const footing=[-2491,-283],size=.259;
 const terminal=[footing[0]+(350-69)*size,footing[1]+(155-420)*size];
 function eastCable(c){
   Flight.cable(c,terminal,basket);
   c.save();c.translate(...footing);
   // 按东侧小雪阶从右高到左低的走势压住两根木脚，树丛和山壁留在架后。
   c.save();c.translate(0,-6);c.rotate(-.30);softShadow(c,0,0,30,4);c.restore();
   c.clip(new Path2D('M-42 -125H88V-15H26L21 -13L15 -14L9 -10L5 -10L2 -7L-9 -5L-15 -2L-21 -1L-27 2L-38 5Z'));
   c.scale(-size,size);
   c.drawImage(crane,-350,-420);c.restore()
 }
 function mountain(c,u,v,hw,hh){
   const wall=layers.get('massif');
   if(u+hw>-1310&&u-hw< -311){
     // 山口下方的前崖和后脊连续延伸到雪坡下，近处松石有整面山岩承托。
     c.drawImage(wall,-1310,-158,999,948)
   }
   if(u+hw>-1040){
     const snow=layers.get('snow');
     for(const [x,y,w] of slopes){
       const h=w*snow.height/snow.width;
       if(u+hw<x||u-hw>x+w||v+hh<y||v-hh>y+h)continue;
       c.drawImage(snow,x,y,w,h)
     }
   }
   if(u-hw< -2356){
     westCable(c);
     c.drawImage(wall,-3495,-814,1139,896)
   }
 }
 // 过街口用本地木牌，点击区和可走脚点随原镜头同向投影。
 function signs(c,g){
   for(const a of QL.gates()){
     c.save();c.translate(a.x*X,a.y*Y);
     softShadow(c,0,1,22,5);
     c.beginPath();c.ellipse(0,0,22,8,0,0,Math.PI*2);
     c.strokeStyle='#fce89ec9';c.lineWidth=1.35;c.stroke();
     c.fillStyle='#3e291e';c.fillRect(-4,-29,8,29);c.fillStyle='#ad754c';c.fillRect(-2.5,-29,2.5,27);
     postFoot(c,0,0,g.ridge.id!=='forge');
     c.translate(0,-35);
     const d=a.id==='gateDeck'||a.id==='backStreet'?-1:1;
     c.scale(d,1);
     c.beginPath();c.moveTo(-42,-13);c.lineTo(33,-13);c.lineTo(46,0);c.lineTo(33,13);c.lineTo(-42,13);c.closePath();
     c.lineJoin='round';c.fillStyle='#593521';c.fill();c.lineWidth=3.5;c.strokeStyle='#291c15';c.stroke();
     c.lineWidth=1.2;c.strokeStyle='#dcb578';c.stroke();
     c.fillStyle='#f1f0f7';c.beginPath();c.ellipse(-19,-13,21,2.5,0,0,2*Math.PI);c.fill();
     c.scale(d,1);
     txt(c,a.n,-3*d,0,'bold 14px '+FONT,'#ffedb9','center',1.6);
     c.restore()
   }
 }
 function steam(c,x,y,w,t){
   c.save();c.translate(x,y);
   for(let i=0;i<10;i++){
     const f=(t*.47+i*.1)%1;
     const a=Math.sin(t*2.7+f*6+i*1.1)*w*.35+f*7;
     const r=w*(.18+f*.5);
     const fog=c.createRadialGradient(a,-f*46,0,a,-f*46,r);
     fog.addColorStop(0,'#fff9ec');fog.addColorStop(1,'#fffaf000');
     c.globalAlpha=Math.sin(f*Math.PI)*.37;c.fillStyle=fog;
     c.fillRect(a-r,-f*46-r,r*2,r*2)
   }
   c.restore()
 }
 function hearth(c,x,y,r,t){
   const k=r*(.96+Math.sin(9*t)*.035+Math.cos(14*t)*.02);
   c.save();c.translate(x,y);c.globalCompositeOperation='lighter';
   const fire=c.createRadialGradient(0,0,0,0,0,k);
   fire.addColorStop(0,'#ff780c46');fire.addColorStop(.55,'#f969041c');fire.addColorStop(1,'#fe450000');
   c.fillStyle=fire;c.fillRect(-k,-k,2*k,2*k);
   for(let i=0;i<14;i++){
     const f=(i*.317+t*(.5+(i%5)*.1))%1;
     c.globalAlpha=Math.sin(f*Math.PI)*.96;
     c.fillStyle='#ffda7d';
     c.fillRect(Math.cos(i*33+f*2)*k*.42,-f*k*.6,1.1,1.6+f*2)
   }
   c.restore()
 }
 // 前后脚点分开。走到橇后时只把轮廓内的部分放回人物前面，避免把雪地一起盖上去。
 const forgeProps=[
   [128,'M221 97L249 92L268 94L260 103L259 110L266 121L267 126L246 130L228 126L235 110Z'],
   [237,'M638 208L643 207L646 209L650 205L652 211L655 219L659 227L663 228L665 232L663 236L657 237L642 236L644 221L638 216Z'],
   [244,'M538 225Q541 216 550 215L553 219L550 223L557 225L563 209L574 204L599 199L609 203L614 218L621 225L622 231L625 235L573 246Q554 248 554 236Q535 238 538 225Z']
 ].map(([v,d])=>({u:yards.forge[1],v:yards.forge[2],foot:yards.forge[2]+v,cutout:new Path2D(d)}));
 // 05 的本人标记在人物层之后绘制。地圈避开前方实物，头标与山民面孔相交时让位。
 function clipRing(c,g){
   const props=g.ridge.id==='forge'?forgeProps:g.ridge.id==='wharf'?wharfProps:null;
   if(!props)return;
   for(const o of props){
     if(g.player.y*Y>=o.foot||g.player.y*Y<o.foot-78)continue;
     const [x,y]=W2S(o.u/X,o.v/Y),scale=VIEW.z/X;
     const keep=new Path2D();keep.rect(0,0,LW,LH);
     keep.addPath(o.cutout,new DOMMatrix([scale,0,0,scale,x,y]));
     c.clip(keep,'evenodd')
   }
 }
 function nearFace(g,hx,hy){
   if(!Flight.active&&QL.gates().some(a=>{
     const [x,y]=W2S(a.x,a.y);
     return Math.abs(x-hx)<50*VIEW.z/X&&Math.abs(y-35*VIEW.z/X-hy)<26
   }))return true;
   return !Flight.active&&g.npcs.some(n=>{
     const [x,y]=W2S(n.x,n.y);
     return Math.abs(hx-x)<15+17*VIEW.z&&Math.abs(hy-10-(y-44*VIEW.z))<12+21*VIEW.z
   })
 }
 function border(c,kind,a,b,r,flip=1){
   const [,,sw,sh,ax,ay]=samples[kind],height=r*sh/sw;
   c.save();c.translate(a,b);c.scale(flip,1);
   c.drawImage(roots.get(kind),-ax*r,-ay*height,r,height);c.restore()
 }
 // 沿店面瓦垄接上二层檐口。后山作背衬，踏步从檐间通向背坡。
 function upperLane(c,street,im){
   function roof(x,y,w){
     c.save();c.translate(x+w,y);c.scale(-w/325,w/325);c.translate(-33,-239);
     c.beginPath();c.rect(29,14,389,232);c.clip();
     c.drawImage(IMAGES.wheel,0,0,818,409);c.restore()
   }
   if(street){
     c.save();
     c.clip(new Path2D('M328 6L330 -53Q362 -77 400 -66L451 -37L439 7Z'));
     c.drawImage(im,5,-89,864,402);c.restore();
     border(c,5,298,27,145);border(c,3,443,31,116);
     border(c,0,708,9,174,-1);border(c,5,799,19,154);
     roof(6,6,260);roof(456,4,199);
     border(c,3,19,15,101,-1);
   }else{
     border(c,5,766,18,174);border(c,3,882,35,132);
     roof(4,5,238);roof(526,5,199);roof(190,6,395)
   }
 }
 // 绳栏只把原图上伸到脚面之上的部分提到前面，杆脚后方依然能看见玩家。
 const wharfProps=[
   [376,'M384 375V356Q386 341 403 343Q416 342 416 354V374Z'],
   [364,'M415 365Q458 365 484 350V340Q485 328 501 332Q510 332 511 341V359L483 366V355Q451 369 415 370Z'],
   [345,'M509 347Q559 348 582 331V320Q585 311 600 316L604 323V346L583 353V337Q553 352 509 351Z'],
   [333,'M605 329Q635 335 655 319V305Q661 292 675 298L679 308V332L654 339V325Q633 337 605 334Z'],
   [317,'M678 311Q709 319 734 296V287Q748 277 755 290V315L734 321V302Q708 320 678 316Z'],
   [299,'M754 294Q786 299 812 278V269Q827 259 833 273V289L812 304V285Q785 302 754 300Z']
 ].map(([v,d])=>({u:780,v:820,foot:820+v,yard:'wharf',cutout:new Path2D(d)}));
 function drawWharf(c,x,y,t){
   const im=layers.get('wharf');
   c.save();c.translate(x,y);
   const snow=layers.get('snow');
   c.drawImage(snow,-775,-275,1160,654);
   c.drawImage(snow,-534,264,1100,618);
   // 向街巷延伸相同石面。东口按栈板走向接长，过了绳栏便是云海。
   c.save();c.clip(new Path2D('M-198 169L28 162L30 301L-185 340Z'));
   c.drawImage(im,-312,0,864,402);c.restore();
   c.drawImage(layers.get('massif'),907,190,415,372);
   c.save();c.clip(new Path2D('M826 179L981 207L983 269L832 300Z'));
   // 只取木栈中间的板面。延长时避开岸边石缝和栏柱，接到东崖短栈。
   for(const [d,src] of [[842,756],[920,774]]){
     c.drawImage(im,src*im.width/864,193*im.height/402,75*im.width/864,75*im.height/402,d,184,80,117)
   }
   c.restore();
   c.save();c.lineCap='round';
   for(const [color,r,h] of [['#422c27',10,0],['#896749',6,0],['#dee8ef',3,-4]]){
     c.beginPath();c.moveTo(848,298+h);c.lineTo(971,271+h);c.strokeStyle=color;c.lineWidth=r;c.stroke()
   }
   c.restore();
   c.drawImage(im,0,0,864,402);
   for(const a of [[3,-33,170,164],[0,-129,299,147],[5,-27,380,178],[3,126,439,144],[5,280,466,139],[3,35,21,155],[0,245,8,157],[5,333,23,102],[0,967,272,119]])border(c,...a);
   // 同一对绞盘钢索向右上方消失。雾中那只篮子每趟接的都是山口那副双红绸。
   for(const y0 of [4,15]){
     const tint=c.createLinearGradient(844,0,1050,0);
     tint.addColorStop(0,'#624330');tint.addColorStop(1,'#604a3500');
     c.beginPath();c.moveTo(847,y0);c.lineTo(1050,y0-82);c.strokeStyle=tint;c.lineWidth=2;c.stroke()
   }
   hearth(c,735,137,23,t);
   const sent=CloudRun.herbs===2,elapsed=t-CloudRun.sentAt;
   if(CloudRun.herbs===1)packet(c,203,136);
   if(sent&&elapsed<6&&basket){
     const a=clamp(elapsed/5.8,0,1),p=a*a*(3-2*a),u=751+186*p;
     c.save();c.translate(u,55-74*p);c.rotate(.08*Math.sin(elapsed*4));
     c.globalAlpha=Math.min(1,elapsed*3,(1-a)*4);
     c.drawImage(basket,-233*.22,-70*.22,380*.22,464*.22);
     packet(c,3,37);c.restore()
   }
   visible.push(...wharfProps);c.restore()
 }
 function packet(c,x,y){
   c.save();c.translate(x,y);c.rotate(-.09);c.fillStyle='#ce9542';c.strokeStyle='#542f20';
   c.lineWidth=1.4;c.beginPath();c.roundRect(-11,-6,22,13,3);c.fill();c.stroke();
   c.fillStyle='#ffe0a3';c.fillRect(-10,-5,20,4);c.fillStyle='#98332a';c.fillRect(-2,-6,4,13);c.fillRect(-11,-1,22,2);
   c.restore()
 }
 function drawYard(c,yard,t){
   const [id,x,y,w,h]=yard,street=id==='street';
   if(id==='wharf')return drawWharf(c,x,y,t);
   c.save();c.translate(x,y);
   const snow=layers.get('snow');
   c.drawImage(snow,-716,-190,1400,788);
   if(!street)c.drawImage(snow,565,-240,1520,856);
   c.drawImage(snow,-302,220,1430,805);
   c.drawImage(snow,-234,-478,1370,772);
   const ground=layers.get(id);
   // 屏外仍然铺原尺寸石板，巷口的尽头藏在山石后。东口的橇辙沿坡延长。
   c.save();
   c.beginPath();c.rect(-167,165,185,165);c.clip();
   c.drawImage(ground,-389,0,w,h);c.restore();
   if(!street){
     c.save();c.clip(new Path2D('M826 191L903 198L964 217L989 277L958 322L874 322L831 295Z'));
     c.drawImage(ground,495,0,w,h);
     for(const i of [0,9]){
       c.beginPath();c.moveTo(853,281+i);c.quadraticCurveTo(902,296+i,969,290+i);
       c.strokeStyle='#d5e1ecac';c.lineWidth=3;c.setLineDash([4,2,9,1]);c.stroke()
     }
     c.restore()
   }
   // 南沿在碎雪下收成不规则石阶。底图、雪沿和前方岩壁连续相接。
   c.save();c.beginPath();c.moveTo(180,365);c.lineTo(639,365);
   for(let i=639;i>=180;i-=2)c.lineTo(i,422+Math.sin(i*.034)*4+Math.sin(i*.117)*2+Math.sin(i*.37)*1.1);
   c.closePath();c.clip();c.drawImage(ground,0,65,w,h);
   c.beginPath();
   for(let i=180;i<640;i+=2)c.lineTo(i,420+Math.sin(i*.034)*4+Math.sin(i*.117)*2+Math.sin(i*.37)*1.1);
   c.lineWidth=7;c.strokeStyle='#5147568a';c.stroke();
   c.lineWidth=3.5;c.strokeStyle='#eeeafa';c.stroke();c.restore();
   c.drawImage(ground,0,0,w,h);
   if(CAM.y*Y-LH*X/(2*VIEW.z)<y+36)upperLane(c,street,IMAGES[id]);
   if(!street)visible.push(...forgeProps);
   // 街角以同一批松石收边，画在可走路面外。窄屏与战术视野共用原尺寸。
   const fringe=street?
     [[5,-51,188,172],[3,-171,297,159],[0,-76,357,164],[5,31,461,170],[3,214,470,123],[5,573,490,177],[3,753,461,143]]:
     [[5,-51,187,171],[0,-69,303,152],[3,-35,411,175],[3,176,442,139],[5,661,482,178],[5,911,238,161],[0,1018,332,158],[3,881,414,185]];
   for(const args of fringe)border(c,...args);
   if(street){
     steam(c,583,93,22,t);steam(c,142,153,10,t+.7);hearth(c,138,177,20,t);
     if(CloudRun.letter===3){
       // 量过尺寸的手样压在布卷旁，门口挂上红拇指的样手套。
       c.save();c.translate(196,134);c.rotate(-.13);c.fillStyle='#f9dfac';
       c.fillRect(-13,-6,26,12);c.fillStyle='#8a5340';c.beginPath();c.ellipse(0,0,4,3,0,0,Math.PI*2);c.fill();
       for(let i=-2;i<3;i++)c.fillRect(i*2-1,-5+Math.abs(i),1,4);
       c.restore();
       c.save();c.translate(146,62);c.rotate(.08*Math.sin(t*2.1));
       c.strokeStyle='#5b301e';c.lineWidth=1.4;c.beginPath();c.moveTo(0,-6);c.lineTo(0,8);c.stroke();
       c.fillStyle='#f7dbb5';c.beginPath();c.roundRect(-7,7,14,22,6);c.fill();c.stroke();
       c.fillStyle='#c13225';c.fillRect(-8,6,16,6);
       c.beginPath();c.ellipse(8,19,4,7,.58,0,2*Math.PI);c.fill();c.stroke();c.restore()
     }
   }else{
     hearth(c,323,80,73,t);hearth(c,112,87,24,t+.4);steam(c,488,83,13,t);
     if(CloudRun.letter!==3)steam(c,368,103,8,t+.3);
     if(CloudRun.herbs===2)packet(c,599,222)
   }
   c.restore()
 }
 function draw(c,g){
   const z=VIEW.z/X,u=CAM.x*X,v=CAM.y*Y,hw=LW*.5/z+overlap,hh=LH*.5/z+overlap;
   const [x,y]=W2S(0,0);
   const yard=yards[g?.ridge?.id];
   if(!yard)stream(u,hw);
   c.save();
   const back=IMAGES.air,bw=Math.max(LW*1.62,LH*2.1),bh=bw*back.height/back.width;
   c.drawImage(back,(LW-bw)*clamp(.5+(u+1600)/5100,0,1),(LH-bh)*clamp(.52+(v+205)/1750,0,1),bw,bh);
   c.translate(x,y);c.scale(z,z);
   if(yard){
     visible.length=0;
     drawYard(c,yard,NOW);
     signs(c,g);c.restore();return
   }
   mountain(c,u,v,hw,hh);
   if(u-hw< -1190&&u+hw> -2520)eastCable(c);
   for(const o of objects)if(o.back&&Math.abs(u-o.u)<=hw+o.w){
     c.save();c.translate(o.u,o.v);c.scale(o.flip,1);stamp(c,o);c.restore()
   }
   for(const [id,x0,y0,w,h] of tiles){
     if(u+hw<x0||u-hw>x0+w||v+hh<y0||v-hh>y0+h)continue;
     const tile=layers.get(id);if(!tile)continue;
     c.drawImage(tile,x0,y0,w,h);
     if(id==='ice'){
       shelter(c);
       mirror(c,NOW)
     }
     if(id==='base'){skyStation(c,NOW);rail(c)}
   }
   if(Math.abs(u+1160)<hw+115&&Math.abs(v+65)<hh+135)wind(c,NOW);
   if(g?.ridge&&!Flight.active)signs(c,g);
   visible.length=0;
   for(const o of objects){
     if(o.back||Math.abs(u-o.u)>hw+o.w||o.v<v-hh-30||o.v>v+hh+o.h)continue;
     visible.push(o);
     if(o.solid)softShadow(c,o.u,o.v,o.w*.37,o.w*.12)
   }
   c.restore()
 }
 return {load,draw,frame,prepare,releaseYards,yards,clipRing,nearFace,prop,add,oil(){oilTime=NOW},select(){},loaded:()=>Array.from(layers.keys()),
   faded:()=>visible.filter(o=>o.solid&&o.fade<.5).length}
})();
