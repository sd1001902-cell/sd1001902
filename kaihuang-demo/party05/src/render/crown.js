// 实景固定在场景坐标，摄影机只追随战斗。相邻场景叠边只烘焙一次。
const CROWN_PLATE={2:'span01',3:'hunt01',4:'market01',6:'banquet01',9:'mirror01',13:'crypt',14:'choir01',16:'royal01'};
const crownSheets=new WeakMap();
// 复用原画的湿石板与金色灯影。中岛单独按碰撞圈落地，不把水柱烘进路面。
function crownMarketRoad(c,img,w,h){
  c.save();c.scale(w/1950,h/1920);
  const rng=mkRng(444);
  // 以原图单块石料的像素密度砌路。街灯只沿着水沟投下一份光，不把成组的金光镜像平铺。
  const brick=(x,y,a,b,n)=>{
    const u=img.naturalWidth/1254,v=img.naturalHeight/621;
    const l=n===0?334+rng()*99:888+rng()*103,t=329+rng()*65;
    c.drawImage(img,l*u,t*v,17*u,8*v,x,y,a+1,b+1);
    c.fillStyle='#0b132789';c.fillRect(x,y,a,2.1);c.fillRect(x,y,1.6,b);
    c.fillStyle='#a1b7ce52';c.fillRect(x+2,y+2.2,a-5,1.15)
  };
  c.fillStyle='#243043';c.fillRect(0,0,1950,1920);
  for(let j=0;j<64;j++){
    const y=j*30;
    let x=-rng()*32;
    while(x<1950){
      const a=27+Math.floor(rng()*11);
      brick(x,y,a,30,rng()<.41?0:1);x+=a
    }
  }
  for(const [x,y] of [[162,365],[517,308],[799,50],[1260,211],[1747,450],[406,1666],[1390,1554],[1664,1855]]){
    c.save();c.translate(x,y);c.scale(1,3.5);
    const g=c.createRadialGradient(0,0,0,0,0,130);
    g.addColorStop(0,'#efb35e6a');g.addColorStop(.36,'#fdab412b');g.addColorStop(1,'#e6833000');
    c.fillStyle=g;c.fillRect(-130,-130,260,260);c.restore();
    for(let j=0;j<142;j++){
      const a=x+(rng()+rng()-1)*87,b=y+(rng()+rng()-1)*408;
      c.fillStyle=j%4?'#ffcb7561':'#fdf6b38e';c.fillRect(a,b,rng()*20+2,rng()*3+1)
    }
  }
  // 石路三段边线与花形角钉通往北门，打散左右灯影的镜像。
  c.save();c.translate(1110,0);
  for(const s of [-1,1]){
    c.save();c.scale(s,1);
    for(const d of [145,161]){
      c.beginPath();c.moveTo(d,0);c.bezierCurveTo(d,252,d-290,322,d-106,632);
      khVistaLine(c,'#140f228c',9);khVistaLine(c,'#c6884e8c',2)
    }
    c.restore()
  }
  c.restore();
  const shade=c.createRadialGradient(975,902,120,975,902,1250);
  shade.addColorStop(0,'#0d132343');shade.addColorStop(.44,'#131c2d05');shade.addColorStop(1,'#100c24bf');
  c.fillStyle=shade;c.fillRect(0,0,1950,1920);
  c.translate(975,902);
  for(const r of [218,225,278,283]){
    c.beginPath();c.arc(0,0,r,0,TAU);khVistaLine(c,'#16101fcc',6);khVistaLine(c,'#ddb573a0',2)
  }
  for(let i=0;i<40;i++){
    c.rotate(TAU/40);c.fillStyle='#11142588';c.fillRect(225,-2,52,4);
    if(i%5===0){
      c.save();c.translate(251,0);c.rotate(Math.PI/4);
      c.fillStyle='#222432';c.fillRect(-15,-15,30,30);c.strokeStyle='#bc9256';c.lineWidth=2;
      c.strokeRect(-12,-12,24,24);c.fillStyle='#f4cd83';c.fillRect(-4,-4,8,8);c.restore()
    }
  }
  c.restore()
}
// 桥口由 ntSpan 收成桥面，两岸不可站立的护墙不横在斜坡上。
function crownBridgeMouths(c,img,w,h){
  c.save();c.scale(w/1950,h/2640);c.translate(975,1240);
  for(const s of [-1,1]){
    c.save();c.scale(s,1);c.beginPath();c.moveTo(655,-367);c.lineTo(875,-1120);
    c.lineTo(975,-1120);c.lineTo(975,1120);c.lineTo(875,1120);c.lineTo(655,367);c.clip();
    for(let k=-2;k<=2;k++)c.drawImage(img,w*.38,h*.36,w*.17,h*.215,650,k*520-260,328,522);
    c.restore()
  }
  c.restore()
}
// 营地搬到北岸后，以原画里同一草甸的几种土层向两侧延展。裸岩、溪汊和过河踏石保持世界坐标。
function crownMeadow(c,img,w,h){
  const u=img.naturalWidth/640,v=img.naturalHeight/317;
  const rng=mkRng(2393);
  c.save();c.scale(w/1950,h/1920);
  const soil=[[82,152],[120,146],[386,151],[435,140],[513,143],[448,154],[534,134],[132,152]];
  for(let j=-1;j<12;j++)for(let i=-1;i<13;i++){
    const [l,t]=soil[Math.floor(rng()*soil.length)],x=i*156+(j%2?77:0),y=j*172;
    c.drawImage(img,l*u,t*v,55*u,29*v,x,y,158,174)
  }
  // 打散地块边缘。只有林下明暗随坡变化，石子、草叶与泥斑不倒转。
  const brush=soil.map(([l,t])=>{
    const cv=mkCv(110,64),p=cv.getContext('2d');
    p.drawImage(img,l*u,t*v,53*u,29*v,0,0,110,64);
    p.globalCompositeOperation='destination-in';p.scale(55,32);
    const g=p.createRadialGradient(1,1,0,1,1,1);
    g.addColorStop(0,'#000');g.addColorStop(.52,'#000');g.addColorStop(1,'#0000');
    p.fillStyle=g;p.fillRect(0,0,2,2);return cv
  });
  function tuft(x,y,r){
    c.drawImage(brush[Math.floor(rng()*brush.length)],x-r*1.18,y-r,r*2.36,r*2)
  }
  for(let j=0;j<=24;j++)for(let i=0;i<=24;i++)tuft(i*82+rng()*26,j*82+rng()*26,79+rng()*24);
  // 贴着溪岸走，一直保留原图里的岩石与浅滩。保留的地表中不包含远树或营帐。
  const pts=[[0,142],[65,145],[92,139],[142,146],[229,153],[292,146],[316,141],[354,124],[395,112],[434,107],
    [480,96],[545,102],[591,110],[640,106],[640,148],[582,151],[515,162],[463,165],[396,185],[382,203],[360,221],
    [319,229],[275,228],[235,224],[204,220],[133,239],[80,263],[59,301],[0,317]];
  c.save();c.scale(1950/640,1920/317);c.beginPath();
  for(let i=0;i<pts.length;i++){
    const [x,y]=pts[i],[a,b]=pts[(i+1)%pts.length],n=Math.max(1,Math.ceil(Math.abs(x-a)/3));
    for(let j=0;j<n;j++)c.lineTo(x+(a-x)*j/n,y+(b-y)*j/n+(rng()-.5)*4)
  }
  c.closePath();c.clip();c.drawImage(img,0,0,640,317);c.restore();
  for(let i=0;i<pts.length-1;i++){
    const [x,y]=pts[i],[a,b]=pts[i+1],n=Math.ceil(Math.abs(x-a)/9);
    if(x<80&&y>245||x>390&&y<126)continue;
    for(let j=0;j<n;j++)tuft((x+(a-x)*j/n)*1950/640,(y+(b-y)*j/n)*1920/317,42+rng()*19)
  }
  for(const p of brush)khPilotFree(p);
  const shade=c.createLinearGradient(0,0,0,1920);
  for(const [t,col] of [[0,'#0d1427d1'],[.27,'#15223742'],[.51,'#171c2604'],[.73,'#17203128'],[1,'#0d1224b9']])shade.addColorStop(t,col);
  c.fillStyle=shade;c.fillRect(0,0,1950,1920);
  for(let i=0;i<2700;i++){
    const x=rng()*1950,y=rng()*1920;
    if(Math.abs(x/1950+y/1920-1)<.117||y>1220&&x<514)continue;
    if(i%9===0){
      const k=3+rng()*11;c.beginPath();c.moveTo(x-5,y);c.lineTo(x-9,y-k);c.lineTo(x,y-2);
      c.lineTo(x+2,y-1.4*k);c.lineTo(x+3,y-3);c.lineTo(x+12,y-k);c.lineTo(x+5,y+1);
      c.fillStyle=i%2?'#536334af':'#142621ac';c.fill()
    }
    c.fillStyle=i%3?'#15261c8c':'#babe8185';c.fillRect(x,y,1+rng()*4,1+rng()*2)
  }
  c.restore()
}
// 可走地面从完整石材逐排砌筑。天窗的影子只用窄色光，不放大原画里的水面、窗棂或长椅。
// 入口延伸段与室内连续织面。底料只保留淡淡的纤维明暗，避免取样到的横砖缝贯穿绒毯。
function crownVelvet(c,y,rng){
  c.fillStyle=khVistaBand(c,-98,0,98,0,'#3f182bea','#72283cde');
  c.fillRect(-99,y,198,73);
  for(let i=0;i<104;i++){
    c.fillStyle=i%2?'#24122956':'#e6a66d3e';
    c.fillRect(rng()*144-72,y+rng()*72,1+rng()*7,1.3)
  }
}
function crownStone(c,img,w,h,church){
  const rng=mkRng(church?585:653),W=church?1730:1900,H=1920;
  const u=img.naturalWidth/640,v=img.naturalHeight/317;
  const patch=(l,t,a,b,x,y,dx,dy)=>c.drawImage(img,l*u,t*v,a*u,b*v,x,y,dx,dy);
  const fill=(x,y,a,b,col)=>{c.fillStyle=col;c.fillRect(x,y,a,b)};
  const line=(pts,col,s)=>{
    c.beginPath();c.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);
    khVistaLine(c,col,s)
  };
  c.save();c.scale(w/W,h/H);c.translate(W/2,960);
  const stone=church?[[191,201],[214,217],[237,205],[244,236],[390,201],[370,224],[226,225],[249,206]]:
    [[143,124],[174,149],[190,178],[163,208],[400,211],[456,144],[366,234],[211,245]];
  fill(-W/2,-960,W,H,'#101424');
  for(let j=-10;j<10;j++){
    const y=j*96;
    for(let i=-10;i<=10;i++){
      const x=i*96-48+(j%2?48:0);
      const [l,t]=stone[Math.floor(rng()*stone.length)];
      const sx=l+rng()*6,sy=t+rng()*3;
      c.save();c.translate(x+48,y+48);
      if(rng()<.5)c.scale(-1,1);
      patch(sx,sy,28,15,-48,-48,96.7,97);c.restore();
      fill(x,y,96,96,rng()>.62?'#111d3137':'#10142616');
      fill(x,y,96,2.5,'#111525ad');fill(x,y,1.55,96,'#0c1021b3');
      fill(x+3,y+2.3,90,1.7,'#b6d5ea48');fill(x+2,y+4,1,86,'#e7e3cd52');
      if(rng()<.54){
        const a=x+12+rng()*70;
        line([[a,y],[a+8,y+3],[a+4,y+8],[a+14,y+14],[a+11,y+24]],'#0f112669',1.25);
        fill(a,y+1,8,3,'#151c2b80')
      }
      for(let k=0;k<11;k++)fill(x+rng()*93,y+rng()*94,1+rng()*3,1+rng()*2,k%2?'#c2def534':'#0b122646')
    }
  }
  const glow=(x,y,a,b,col)=>{
    c.save();c.translate(x,y);c.scale(a,b);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');fill(-1,-1,2,2,g);c.restore()
  };
  for(const s of [-1,1]){
    glow(s*680,0,460,1680,'#080e2290');
    for(const [px,py] of [[234,-891],[490,-552],[402,483],[628,891]]){
      const x=px*s;
      glow(x,py,148,371,church?'#209ebe58':'#e49a5d4d');
      glow(x,py,52,274,church?'#78d6f240':'#ffcc8159');
      for(let k=0;k<119;k++){
        const y=py+(rng()-.5)*449,l=x+(rng()+rng()-1)*61;
        fill(l,y,rng()*9+1,rng()*2.4+.4,k%3===0?'#ffdea36e':church?'#85f8fd70':'#fac17551')
      }
    }
  }
  // 毯面与石板同一投影。锦边压住裁口，十字交汇处共用黄铜花心。
  function runner(length){
    fill(-104,-length,211,length+5,'#0608189e');
    for(let y=-length;y<0;y+=72){
      if(church)patch(98+rng()*91,175,51,13,-98,y,196,73);
      else{
        // 保留绣纹原来的织线尺度，中间用暗色绒面，不横向放大一条金边。
        patch(303,102,33,16,-98,y,196,73);
        if((y+length)%288!==72){
          fill(-98,y,196,73,khVistaBand(c,-94,0,92,0,'#381227f6','#6e1927ec'));
          for(let k=0;k<58;k++)fill(rng()*146-73,y+rng()*72,1+rng()*9,1,'#d48e7d24')
        }
      }
      if(church)crownVelvet(c,y,rng);
      else fill(-99,y,198,73,'#57172851')
    }
    for(const s of [-1,1]){
      c.save();c.scale(s,1);fill(74,-length,25,length,'#391c2b');
      for(const [x,t] of [[73,3],[80,1],[94,3]])fill(x,-length,t,length,'#b68a50');
      c.beginPath();
      for(let y=-length;y<0;y+=32){
        c.moveTo(87,y);c.lineTo(93,y+16);c.lineTo(87,y+32);c.lineTo(81,y+16);c.closePath();
        if(y%96===0)fill(84,y+13,6,6,'#e4bf79')
      }
      khVistaLine(c,'#c38947',1.4);c.restore()
    }
  }
  for(let k=0;k<(church?4:1);k++){
    c.save();c.rotate(k*Math.PI/2);runner(k%2?W/2:960);c.restore()
  }
  if(church){
    patch(290,169,60,24,-87,-87,174,174);
    for(let j=0;j<4;j++){
      c.rotate(Math.PI/2);
      line([[-101,-92],[-84,-84],[-73,-62],[-49,-51],[-55,-33],[-76,-44],[-82,-29]],'#ce9a59',2.3);
      line([[0,-177],[-11,-146],[0,-129],[11,-146],[0,-177]],'#bd8644',2);
      line([[0,-129],[0,-69]],'#b88955',2.5);
      for(const s of [-1,1]){
        c.save();c.scale(s,1);c.beginPath();c.moveTo(0,-82);
        c.bezierCurveTo(16,-127,41,-61,18,-57);c.bezierCurveTo(0,-53,12,-84,21,-72);
        khVistaLine(c,'#e5b467',1.8);c.restore()
      }
    }
  }else{
    c.save();c.beginPath();c.arc(0,0,268,0,TAU);c.clip();
    patch(245,119,150,96,-276,-276,552,552);c.restore();
    for(const r of [263,269,312]){
      c.beginPath();c.arc(0,0,r,0,TAU);khVistaLine(c,'#201726',5);khVistaLine(c,'#b99059',2)
    }
    for(let i=0;i<32;i++){
      c.rotate(TAU/32);line([[-19,273],[0,i%4?295:334],[19,273]],'#a67740',2.4);
      if(!(i%4))fill(-2,309,4,52,'#c9974f')
    }
  }
  // 立面的阴影只压到墙根；底下两层整石承接窗台。
  fill(-W/2,-960,W,169,khVistaBand(c,0,-960,0,-791,'#080d1ec4','#080d1e00'));
  for(let i=-10;i<10;i++){
    const x=i*104;
    if(i===-1||i===0)continue;
    patch(church?222:178,207,36,12,x,-959,104,43);
    fill(x,-960,104,41,'#2320395a');fill(x,-927,104,10,'#0b1021b8');
    fill(x+1,-930,102,2,'#af9569');fill(x,-960,2,42,'#161324')
  }
  c.restore()
}
function crownTile(img,id){
  if(crownSheets.has(img))return crownSheets.get(img);
  const w=img.naturalWidth,srcH=[3,4,6,9,14].includes(id)?Math.max(992,img.naturalHeight):img.naturalHeight;
  const cv=mkCv(w,srcH),c=cv.getContext('2d'),h=srcH;
  // 分块重采样的半像素空隙不能透出上一帧。仅在最终渐隐范围内允许透明。
  c.fillStyle=id===6?'#401a29':'#2a3243';c.fillRect(0,0,w,h);
  // 画幅内按原图 640×317 参照点取景。立面另绘在可走地面以外，底图只烘焙一次。
  const strip=(x,y,r,b,t=0,end=1)=>c.drawImage(img,x*w/640,y*img.naturalHeight/317,(r-x)*w/640,(b-y)*img.naturalHeight/317,0,t*h,w,(end-t)*h+.5);
  if(id===4){
    crownMarketRoad(c,img,w,h)
  }else if(id===3){
    crownMeadow(c,img,w,h)
  }else if(id===6){
    strip(11,85,629,280);
    // 顺大理石纹路开缝，楼板与厅外阶石在同一尺度。
    c.save();c.scale(w/1730,h/1920);
    for(let j=0;j<16;j++)for(let i=-1;i<14;i++){
      const x=i*134+(j%2)*67,y=j*120;
      c.fillStyle='#1a101d73';c.fillRect(x,y,134,2);c.fillRect(x,y,1.6,120);
      c.fillStyle='#b8807645';c.fillRect(x,y+2,134,1.4);c.fillRect(x+2,y,1,120)
    }
    c.restore()
  }else if(id===9){
    // 镜厅只有北面一排真镜。走廊上以透光紫晶地砖承托，不把镜子、石柱和断崖铺在脚下。
    const rng=mkRng(413),u=w/640,v=img.naturalHeight/317;
    c.save();c.scale(w/1730,h/1920);
    for(let j=0;j<24;j++)for(let i=-1;i<22;i++){
      const x=i*80+25+(j%2)*40,y=j*80;
      const s=[158,199,233,330][Math.floor(rng()*4)];
      c.drawImage(img,(s+rng()*28)*u,(146+rng()*10)*v,36*u,20*v,x,y,81,81);
      c.fillStyle=rng()<.4?'#231c53bb':'#1c2049bf';c.fillRect(x,y,81,81);
      c.fillStyle='#16122cbb';c.fillRect(x,y,80,3);c.fillRect(x,y,2,80);
      c.fillStyle='#c0afe572';c.fillRect(x+3,y+3,74,1.5);c.fillRect(x+2,y+4,1.4,70)
    }
    // 镜道的原画花盘、星光与曲线桥面继续贯通。外缘切成花瓣状石缝，承接玻璃通行层。
    c.save();c.translate(865,960);
    c.beginPath();
    for(let i=0;i<120;i++){
      const a=TAU*i/120,k=1+.071*Math.cos(6*a);
      c.lineTo(Math.cos(a)*704*k,Math.sin(a)*523*k)
    }
    c.closePath();khVistaLine(c,'#19172d',28);khVistaLine(c,'#af9aca',15);khVistaLine(c,'#3e335f',9);
    c.clip();c.drawImage(img,35*u,66*v,548*u,190*v,-776,-563,1552,1126);
    c.restore();
    // 镜厅东口。用弧面紫晶石承接实际通道，左端伸入镜砖下，右端压入两级侧槛。
    c.save();c.translate(865,960);
    c.beginPath();c.moveTo(376,-161);
    c.quadraticCurveTo(479,-112,686,-191);
    c.lineTo(726,-189);c.lineTo(726,211);
    c.quadraticCurveTo(555,180,374,284);
    c.quadraticCurveTo(478,42,376,-161);c.closePath();
    khVistaLine(c,'#1a113779',13);
    khVistaLine(c,'#281c4b',8);khVistaLine(c,'#b6a6d2',3);c.clip();
    c.fillStyle='#686184';c.fillRect(357,-198,376,489);
    for(let j=0;j<6;j++)for(let i=-1;i<4;i++){
      const x=363+99*i+(j%2)*49,y=j*87-210;
      const [l,t]=[[171,151],[238,150],[337,152],[356,151]][Math.floor(rng()*4)];
      c.drawImage(img,l*u,t*v,30*u,18*v,x,y,101,89);
      c.fillStyle=j%2?'#49387565':'#3f366869';c.fillRect(x,y,100,88);
      c.fillStyle='#201c4899';c.fillRect(x,y,99,3);c.fillRect(x,y,2,87);
      c.fillStyle='#dad6ff7d';c.fillRect(x+3,y+3,94,1.5);c.fillRect(x+2,y+4,1.5,81)
    }
    for(const side of [-1,1]){
      c.beginPath();
      if(side>0){c.moveTo(376,267);c.quadraticCurveTo(555,166,726,194)}
      else{c.moveTo(376,-147);c.quadraticCurveTo(479,-98,686,-177)}
      khVistaLine(c,'#3b2a56ab',5);khVistaLine(c,'#d6cae5af',1.9)
    }
    c.restore();
    c.restore()
  }else if(id===13||id===14){
    crownStone(c,img,w,h,id===14)
  }else{
    c.drawImage(img,0,0);
    if(id===2){
      crownBridgeMouths(c,img,w,h)
    }else if(id===16){
      crownRoyalFloor(c,img,w,h)
    }
    if(id===2||id===16){
      c.fillStyle=id===2?'#12193024':'#15112624';c.fillRect(0,0,w,h)
    }
  }
  c.globalCompositeOperation='destination-in';
  const gr=c.createLinearGradient(0,0,w,0);
  // 王座西面与向外延伸的弧台共用原石纹，不让铆钉穿进柱脚和大理石。
  for(const [p,a] of [[0,0],[.035,.4],[.082,1],[.918,1],[.965,.4],[1,0]]){
    const solid=(id===9||id===16)&&p<.5||(id===14||id===6)&&p>.5;
    gr.addColorStop(p,'rgba(0,0,0,'+(solid?1:a)+')')
  }
  c.fillStyle=gr;c.fillRect(0,0,w,h);crownSheets.set(img,cv);return cv
}
function crownCustom(g,u){
  if(u.mob==='nt_witch')return crownWitchHidden(g,u);
  if(u.pk?.life==='bridge'&&!crownBridgeOpen(g))return true;
  return (u.mob==='nt_dragon'||u.mob==='nt_jaw_scale'||u.mob==='nt_wing_joint'||u.mob==='nt_clutch')&&!!khVistaPic(g,'wyrm');
}
// 整幅原画左右各有 8.2% 的渐隐边，中段不透明，再往西画到 -7000 为止。
// 返回下面那一层街区还露得出来的一条 [左, 右]。null 是整屏都要画，左不小于右就是完全看不见。
function crownGap(g,x0,y0,x1,y1){
  for(const z of g.map.zones){
    const key=z.id!==13&&CROWN_PLATE[z.id];
    if(!key||y0<z.y-960||y1>z.y+960)continue;
    const half=(z.w+(z.id<=4?200:330))*.417,l=Math.max(z.x-half,-7000),r=Math.min(z.x+half,7000);
    if(x0>=r||x1<=l||x0<l&&x1>r||!khVistaPic(g,key))continue;
    return x0<l?[x0,l+1]:[r-1,x1]
  }
  return null
}
const CROWN_FACADE_CUT={3:137,4:121,6:85,9:78,13:104,14:124};
// 教堂北端是原琴台与石柱的承台。沿用原画的柱心和阶脚，仅画分区墙原来占用的高度。
const crownApseTrim=new WeakMap();
function crownChoirBase(c,img,z,height){
  const cut=CROWN_FACADE_CUT[14],u=z.w/1254,v=(height+1)/(621*cut/317);
  const y0=(height-83)/v,y1=(height+28)/v;
  const old=crownApseTrim.get(img);
  if(old){c.drawImage(old,0,-83,z.w,111);return}
  const out=c,cv=mkCv(1400,76);
  c=cv.getContext('2d');c.scale(cv.width/z.w,cv.height/111);c.translate(0,83-height);c.scale(u,v);
  const ink=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
  function base(points,col,stroke,width){
    c.beginPath();for(const [x,y] of points)c.lineTo(x,y);c.closePath();
    if(col){c.fillStyle=col;c.fill()}
    if(stroke)khVistaLine(c,stroke,width)
  }
  const shadow=(x,y,w,h,col)=>{
    c.save();c.translate(x,y);c.scale(w,h);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
    ink(-1,-1,2,2,g);c.restore()
  };
  const pic=(x,t,w,h,X,Y,W,H)=>c.drawImage(img,x,t,w,h,X,Y,W,H);
  // 在后退的凹位延续石地，避免水面和新地砖横向硬切。
  const tex=crownTile(img,14);
  c.drawImage(tex,tex.width*165/1730,tex.height*87/1920,tex.width*1400/1730,tex.height*(y1-y0)*v/1920,
    0,y0,1254,y1-y0);
  ink(0,y0,1254,y1-y0,khVistaBand(c,0,y0,0,y1,'#101e2ddd','#0f1b2b10'));
  for(const s of [-1,1]){
    const x=s>0?952:278;
    shadow(x,223,190,52,'#100d18ef');
    shadow(s>0?1160:105,221,94,49,'#0d7c9c73')
  }
  // 后廊烛光落到石地，前景沿琴管、柱座、烛台的真实轮廓压住反光。
  for(let i=0;i<13;i++){
    const y=210+i*3.2;
    c.save();c.globalAlpha*=1-(i/12)**1.17;pic(0,y,1254,3.6,0,y,1254,3.6);c.restore()
  }
  pic(0,0,1254,211,0,0,1254,211);
  function silhouette(pts){
    c.save();base(pts);c.clip();pic(0,0,1254,254,0,0,1254,254);c.restore()
  }
  silhouette([[0,205],[183,205],[226,207],[275,211],[291,229],[256,223],[224,221],[192,256],[160,253],[142,224],[101,211],[37,234],[0,261]]);
  silhouette([[406,194],[861,194],[855,212],[857,236],[836,242],[811,238],[809,231],[799,230],[779,226],[767,241],[472,241],[467,231],[449,229],[448,237],[425,243],[402,237]]);
  silhouette([[1093,179],[1254,179],[1254,259],[1237,252],[1237,229],[1181,211],[1181,204],[1157,207],[1140,205],[1131,225],[1094,222]]);
  const lip=(x,y,w,lit)=>{
    shadow(x,y+4,w*1.63,9,'#0a0f1bdf');
    const dark='#191921',metal=lit?'#958366':'#948574';
    base([[x-w+5,y-3],[x+w-5,y-3],[x+w,y],[x+w,y+4],[x+w*.25,y+8],[x-w*.67,y+6],[x-w,y+3]],'#353546',dark,.65);
    base([[x-w+4,y],[x+w-4,y],[x+w*.23,y+4],[x-w*.66,y+3]],metal);
    pic(811,226,42,14,x-w+3,y-3,w*2-6,8);ink(x-w*.66,y+4,w*.9,.8,'#161422');
  };
  lip(834,239,29,true);lip(425,239,27,true);
  shadow(999,244,121,21,'#071021f5');
  shadow(998,245,88,8,'#0a0b12fe');
  for(let j=0;j<3;j++){
    c.beginPath();c.ellipse(999,230-j*4,68-j*4,19-j*2,0,0,TAU);
    c.fillStyle=khVistaBand(c,930,0,1070,0,'#2a2935','#564941');c.fill();
    khVistaLine(c,j===0?'#15111b':'#8f785c',1)
  }
  const bowl=[[954,184],[1094,184],[1094,253],[1104,263],[1102,271],[1085,277],[1061,275],[1049,282],[1020,282],[1017,277],[984,276],[952,269],[934,261],[929,246],[939,242],[941,213],[959,213]];
  c.save();c.translate(0,196);c.scale(1,.62);c.translate(0,-196);base(bowl);c.clip();
  pic(921,184,188,100,921,184,188,100);c.restore();
  for(const [x,y] of [[892,219],[946,221],[1033,235],[1110,211],[254,218]]){
    shadow(x,y,22,16,'#ffc26665');shadow(x,y+17,9,21,'#f7c58630')
  }
  // 琴台石阶只占据乐器自身宽度。地毯铺在阶面上，阶侧由烛光照亮。
  for(let i=0;i<3;i++){
    const x=487-i*9,y=229+i*8,w=1254-2*x;
    shadow(627,y+10,w*.86,13,'#080a14db');
    base([[x+6,y-3],[x+w-6,y-3],[x+w,y+3],[x+w,y+9],[x,y+9],[x,y+3]],'#212133','#151626',1);
    for(let j=0;j<9;j++)pic(j%2?430:765,408,43,12,x+w*j/9,y,w/9,7);
    ink(x,y+4,w,4.5,'#141321b0');ink(x,y+3,w,.9,'#c8aa78ab');
    // 把厅内同一幅毯纹引到踏步，保持宽度和织边相位。
    c.drawImage(tex,tex.width*765/1730,tex.height*(71+i*14)/1920,tex.width*200/1730,tex.height*15/1920,627-100/u,y-1,200/u,10);
    ink(627-100/u,y+4,200/u,4,'#2310247d')
  }
  c.drawImage(tex,tex.width*765/1730,tex.height*114/1920,tex.width*200/1730,tex.height*11/1920,627-100/u,253,200/u,6);
  crownApseTrim.set(img,cv);
  out.drawImage(cv,0,-83,z.w,111)
}
function crownWallArt(c,g,z,img){
  const cut=CROWN_FACADE_CUT[z.id],edge=z.y-960;
  if(!img||!cut||CAM.y<=edge-60)return;
  // 安息堂铺装按返程石桥中心分布，廊内祭台也与这条中线同心。
  if(z.id===13)z={...z,x:4720,w:1760};
  const left=z.x-z.w/2,height=Math.min(486,z.w*cut/(640*KY));
  const wall=g.map.walls.find(w=>w.a==='h'&&edge===w.at&&Math.abs(w.gate.c-z.x)<z.w/2);
  c.save();c.translate(left,edge);
  // 酒庄方向按门洞真实宽度收边，保留穿过北门的队友。
  if(wall){
    const m=wall.gate.c-left,b=wall.gate.w/2;
    c.beginPath();c.moveTo(0,0);c.lineTo(m-b,0);c.lineTo(m-b-59,-height);c.lineTo(0,-height);
    c.moveTo(m+b,0);c.lineTo(z.w,0);c.lineTo(z.w,-height);c.lineTo(m+b+59,-height);c.clip()
  }
  c.globalAlpha=rqSoft((CAM.y-edge+60)/(wall?245:158));
  c.drawImage(img,0,0,img.naturalWidth,img.naturalHeight*cut/317,0,-height,z.w,height+1);
  c.fillStyle=khVistaBand(c,0,-height,0,-height*.58,'#080e21c7','#080e2100');
  c.fillRect(0,-height,z.w,height);
  // 当前 c 已有斜裁剪和随站位变化的 alpha，严格保持门宽与通行；垛头压在现有花柱后。
  if(z.id===4&&wall){
    const m=wall.gate.c-left,b=wall.gate.w/2;
    const u=img.naturalWidth/640,v=img.naturalHeight/317;
    for(const s of [-1,1]){
      c.save();
      c.transform(s,0,-s*59/height,1,m+s*b,0);
      c.fillStyle=khVistaBand(c,22,0,97,0,'#0f102690','#0f102600');
      c.fillRect(22,-height,75,height);
      c.fillStyle='#1d1c28';c.fillRect(0,-height,37,height);
      const N=Math.ceil(height/54);
      for(let j=0;j<N;j++){
        const Y=-height+j*height/N,w=33+((j+1)%3)*3;
        c.drawImage(img,(486+(j%2)*5)*u,(39+(j%3)*11)*v,14*u,12*v,1,Y,w,height/N+1);
        c.fillStyle='#191521b0';c.fillRect(0,Y,w,3);
        c.fillStyle='#cab1989a';c.fillRect(1,Y+3,w-2,1.8)
      }
      c.restore()
    }
  }
  if(z.id===14)crownChoirBase(c,img,z,height);
  if(z.id===13){
    // 前三级台阶接在烛台内侧，和地面的星光长毯共用一幅织纹。
    const tex=crownTile(img,13);
    for(let j=0;j<3;j++){
      const x=678-j*17,y=-48+24*j,w=z.w-2*x;
      c.fillStyle='#100c1ead';c.fillRect(x-3,y,w+6,34);
      c.drawImage(img,716,228,339,53,x,y,w,23);
      c.drawImage(tex,tex.width*850/1900,tex.height*(53+j*24)/1920,tex.width*200/1900,tex.height*25/1920,z.w/2-100,y,200,25);
      c.fillStyle='#15152b73';c.fillRect(x,y+14,w,10);
      c.fillStyle='#fcc57564';c.fillRect(x,y+12,w,2)
    }
  }
  if(z.id===9){
    // 北部镜廊沿墙铺弧形进深，既有紫晶桥在两排短石阶上落地。
    const rng=mkRng(791);
    for(let j=0;j<2;j++){
      const n=j?23:22;
      for(let k=0;k<n;k++){
        const x=z.w*k/n,w=z.w/n,y=13*j+12*Math.sin(Math.PI*x/350);
        c.fillStyle='#14112bbb';c.fillRect(x,y-31,w+1,66);
        c.drawImage(img,Math.floor(400+rng()*72),300,47,20,x,y-27,w+1,49);
        c.fillStyle='#36235b66';c.fillRect(x,y-27,w+1,49);
        c.fillStyle='#e0cffe99';c.fillRect(x,y+17,w,2)
      }
    }
    // 共用北廊尽头的原立柱与基座，让拱脚落到第一层台阶外沿。
    const u=img.naturalWidth/640,v=img.naturalHeight/317;
    c.save();c.beginPath();
    for(const p of [[-66,-height],[6,-height],[9,-44],[16,-26],[16,7],[-25,25],[-80,8],[-80,-22],[-67,-43]])c.lineTo(...p);
    c.closePath();c.clip();
    c.drawImage(img,592*u,0,47*u,126*v,-87,-height,108,height+28);
    c.fillStyle=khVistaBand(c,-84,0,10,0,'#120c21be','#2115340a');c.fillRect(-88,-height,111,height+29);
    c.restore()
  }
  c.restore()
}
// 街面到外缘不直接截止在云层上。沿用关卡的立面石材，按世界位置分段，不随镜头平移。
function crownCoping(c,g,x0,y0,x1,y1){
  const img=khVistaPic(g,'gateWall');
  if(!img)return;
  const edge=(x,y,angle,start,end)=>{
    if(start>=end)return;
    c.save();c.translate(x,y);c.rotate(angle);
    c.beginPath();c.rect(start,-8,end-start,185);c.clip();
    for(let i=Math.floor(start/190);i<end/190;i++){
      const a=i*190;
      c.drawImage(img,473,23,151,221,a,0,191,180);
      c.fillStyle='#12192f67';c.fillRect(a,0,190,180);
      c.drawImage(img,478,216,104,31,a,-6,191,25);
      c.fillStyle='#121226cd';c.fillRect(a,18,190,6);
      c.fillStyle='#b39260';c.fillRect(a,4,190,2)
    }
    c.fillStyle=khVistaBand(c,0,22,0,175,'#0b0d200f','#0a0d22ed');
    c.fillRect(start,22,end-start,155);c.restore()
  };
  if(y1>=1912){
    for(const [l,r] of [[-7176,-5250],[-3500,1450],[2780,7000]])edge(0,1920,0,Math.max(l,x0-12),Math.min(r,x1+12))
  }
  if(x0<-6974&&y1>=1908){
    // 城垣在西南角压住两边的券脚，避免露出下层的矩形天幕。
    const x=-7067;
    c.drawImage(img,473,23,151,221,x-42,1908,109,185);
    c.fillStyle=khVistaBand(c,0,1927,0,2093,'#1718313a','#060924e8');c.fillRect(x-42,1908,109,185);
    c.drawImage(img,478,216,104,31,x-46,1897,117,35)
  }
  if(x1>6940&&y1>-488){
    const wall=khVistaPic(g,'choir01');
    if(!wall)edge(7000,0,-Math.PI/2,-Math.min(1920,y1+12),-Math.max(0,y0-12));
    else{
      // 东角沿立柱转入侧廊，封住北立面与东墙外的天幕缺口。
      const w=wall.naturalWidth/1254,h=wall.naturalHeight/621;
      c.save();c.beginPath();c.rect(6940,-490,Math.max(4,x1-6940),2590);c.clip();
      c.fillStyle='#0d1221';c.fillRect(6999,-490,x1-6998,2590);
      const tex=crownTile(wall,14);
      c.drawImage(tex,tex.width*1564/1730,0,tex.width*166/1730,tex.height,6999,0,166,1920);
      c.fillStyle=khVistaBand(c,6999,0,7140,0,'#0d112335','#070917');c.fillRect(6999,-490,222,2410);
      // 东侧以连续的暗廊连接。只在壁龛内取完整券拱，灯、藤蔓和柱座不沿切线重复。
      for(let j=0;j<5;j++){
        const y=j*474+12;
        if(y<y0-80||y-512>y1)continue;
        c.save();c.translate(6999,y);
        c.beginPath();c.moveTo(75,-42);c.lineTo(75,-285);
        c.bezierCurveTo(75,-377,122,-391,158,-421);
        c.quadraticCurveTo(239,-363,239,-287);c.lineTo(239,-42);c.closePath();c.clip();
        c.drawImage(wall,1094*w,0,157*w,228*h,61,-427,190,388);
        c.fillStyle=khVistaBand(c,58,0,230,0,'#06132a52','#07081bd9');c.fillRect(53,-429,198,402);c.restore();
        // 转角以全柱压住北立面最右半柱，柱脚外沿沿石座裁，不让半截烛台悬在柱上。
        c.save();c.translate(j===0?6944:6999,y+(j===0?26:0));
        if(j===0)c.scale(1.42,1);
        c.beginPath();
        for(const [x,t] of [[12,-500],[81,-500],[81,-340],[93,-305],[89,-237],[79,-230],[79,-56],[91,-43],[95,-22],[86,-10],[52,-3],[15,-8],[11,-42],[21,-58],[21,-214],[7,-253],[6,-295],[12,-310]])c.lineTo(x,t);
        c.closePath();c.clip();
        c.drawImage(wall,1034*w,0,70*w,278*h,0,-500,96,500);
        c.fillStyle=khVistaBand(c,0,-326,0,-19,'#0c102647',j%2?'#0a1024a9':'#2f120b37');
        c.fillRect(0,-500,96,500);c.restore()
      }
      c.restore()
    }
  }
  if(x0<-6992&&y0<0){
    edge(-7000,0,Math.PI/2,Math.max(-1920,y0-12),Math.min(0,y1+12));
    // 镜宫角柱沿外墙向上接拱券，墙角没有第二面悬空的镜子。
    const mirror=y0<-1840&&khVistaPic(g,'mirror01');
    if(mirror){
      const u=mirror.naturalWidth/640,v=mirror.naturalHeight/317;
      c.drawImage(mirror,544*u,0,96*u,108*v,-7186,-2240,186,322);
      c.fillStyle=khVistaBand(c,-7186,0,-7000,0,'#110e24cd','#160e2100');
      c.fillRect(-7186,-2240,186,322)
    }
  }
}
// 花园的门口按实物脚点砌筑。工坊的收边是嵌铜扇石，宴厅以酒红大理石出挑。
// 主通路不中断，侧台向蔷薇拱延出，小拱始终用原物件队列的唯一一份。
const crownRoseSteps=new WeakMap();
function crownGardenPaving(img,west,ax,ay,sprigs){
  let pair=crownRoseSteps.get(img);
  if(!pair)crownRoseSteps.set(img,pair=[]);
  const id=+west;
  if(pair[id]&&pair[id].sprigs===sprigs)return pair[id].cv;
  const cv=mkCv(666,1320),c=cv.getContext('2d'),rng=mkRng(954+id);
  if(!c)return null;
  c.scale(1,1320/1920);c.translate(242,960);c.lineJoin='round';
  const u=img.naturalWidth/1080,v=img.naturalHeight/720;
  const image=(x,y,w,h,l,t,a,b)=>c.drawImage(img,x*u,y*v,w*u,h*v,l,t,a,b);
  const path=pts=>{c.beginPath();for(const [x,y] of pts)c.lineTo(x,y);c.closePath()};
  const edge=(pts,col,d)=>{c.beginPath();for(const [x,y] of pts)c.lineTo(x,y);c.strokeStyle=col;c.lineWidth=d;c.stroke()};
  function block(pts,mask,depth=4){
    const x=pts.map(a=>a[0]),y=pts.map(a=>a[1]),l=Math.min(...x),t=Math.min(...y);
    const w=Math.max(...x)-l,h=Math.max(...y)-t;
    c.save();c.translate(2,depth+2);path(pts);c.fillStyle='#0c0b1c9c';c.fill();c.restore();
    if(depth>4){
      c.save();c.translate(0,depth);path(pts);c.fillStyle='#252132';c.fill();c.restore()
    }
    c.save();path(pts);c.clip();
    const k=[506,535,564,591][Math.floor(rng()*4)];
    image(k,611,24,20,l,t,w,h);
    c.fillStyle=mask;c.fillRect(l,t,w,h);
    c.fillStyle=rng()<.55?'#110f1f26':'#d4b38815';c.fillRect(l,t,w,h);
    for(let j=0;j<(w+h)/5;j++){
      c.fillStyle=j%2?'#e6e6ff32':'#0d0d2144';c.fillRect(l+rng()*w,t+rng()*h,1+rng()*3,1+rng()*3)
    }
    c.restore();edge([pts[3],pts[0],pts[1]],'#e3d9c14f',2.7);
    edge([pts[1],pts[2],pts[3]],'#101226a6',2.4)
  }
  const ink=west?'#241d304e':'#4a2b3943';
  const curb=west?'#8b695238':'#a5786043';
  const center=y=>-2+Math.sin(y*.011+id)*22+Math.sin(y*.005)*17;
  // 石缝沿着玫瑰花圃弯曲，向两种地材各咬入半块。行人能在任意一段侧路穿过。
  for(let i=0;i<33;i++){
    const a=i*60-978,b=a+61;
    const row=y=>{const d=center(y);return [-89+Math.min(0,d),d-30,d+39,104+Math.max(0,d)]};
    const A=row(a),B=row(b);
    for(let k=0;k<3;k++){
      const j=k===1?0:rng()*17*(k-1);
      const m=k===2?j:0,n=k===0?j:0;
      block([[A[k]+n,a],[A[k+1]+m,a],[B[k+1]+m,b],[B[k]+n,b]],k===1?ink:'#18172a43')
    }
  }
  // 门柱分别落在压石上，压石与花园中原有的石列同宽，不再用长方砖台遮住两边地面。
  const side=Math.sign(ay);
  for(const dir of [-1,1]){
    const x=ax+dir*35,y=ay+4;
    const corners=(w,h,d)=>[[x-w+d,y-h],[x+w-d,y-h],[x+w,y-h+d],[x+w,y+h-d],[x+w-d,y+h],[x-w+d,y+h],[x-w,y+h-d],[x-w,y-h+d]];
    for(const [w,h,d,col] of [[34,38,13,ink],[29,33,8,'#3327354a']]){
      const cut=corners(w,h,d);
      c.save();path(cut);c.clip();image(dir<0?535:564,611,24,20,x-w,y-h,w*2,h*2);
      c.fillStyle=col;c.fill();c.restore();
      edge(cut.slice(2,7),'#181422a3',5);
      edge([...cut.slice(6),...cut.slice(0,3)],'#c9bfb869',2)
    }
  }
  // 门斗横向伸入庭院。分段的弧形石楔与金泉同心纹呼应，内外阶只给朝南的面投影。
  const fan=(r,a)=>[-135+r*Math.cos(a),r*Math.sin(a)];
  const max=west?304:278;
  const levels=[0,92,165,max-57,max];
  for(let i=3;i>=0;i--){
    const R=levels[i+1],r=levels[i],n=[3,5,8,13][i];
    for(let j=0;j<n;j++){
      const size=west?2.92:2.65;
      const a=(j/n-.5)*size,b=((j+1)/n-.5)*size;
      const pts=[fan(r,a),fan(R,a),fan(R,b),fan(r,b)];
      block(pts,i===3?curb:ink,i===3?5:4)
    }
  }
  // 西门沿木拼花的收边镶一圈细铜，避免门槛横压人字木纹。东门按宴厅绒毯的织法收口。
  if(west){
    for(const r of [87,94,147]){
      const pts=[];
      for(let j=-16;j<=16;j++)pts.push(fan(r,j*1.448/16));
      edge(pts,'#22182bc9',5);
      edge(pts,r===87?'#c09b68':'#8c6a51',2)
    }
    for(let i=-2;i<=2;i++){
      const a=.584*i;
      const line=[fan(22,a),fan(119,a-.053),fan(141,a),fan(119,a+.053),fan(22,a)];
      path(line);c.fillStyle='#593b38bb';c.fill();edge(line,'#d6a567ba',1.6)
    }
    for(const d of [-1,1]){
      edge([[-139,d*301],[-141,d*110],[-142,d*12]],'#171327',6);
      edge([[-139,d*301],[-141,d*110],[-142,d*12]],'#99704c',2)
    }
  }else{
    const cloth=[[-231,-96],[-215,-113],[8,-113],[61,-52],[61,52],[8,113],[-215,113],[-231,96],[-231,-96]];
    path(cloth);c.fillStyle=khVistaBand(c,0,-113,0,113,'#641d2e','#3a1427');c.fill();
    edge(cloth,'#1a1020ae',7);
    edge([[-219,-91],[-208,-103],[4,-103],[51,-46],[51,46],[4,103],[-208,103],[-219,91],[-219,-91]],'#be8754',3);
    for(let i=0;i<1760;i++){
      c.fillStyle=i%2?'#24091e3e':'#e479552f';c.fillRect(-207+rng()*210,-97+rng()*194,1+rng()*11,1.8)
    }
    for(let i=-85;i<=85;i+=6){
      c.fillStyle=i%3?'#ca975c':'#814321';c.fillRect(-236-rng()*4,i,10,3)
    }
    c.save();c.scale(1,1.02);
    c.fillStyle='#ba714b2e';
    for(let i=0;i<188;i++)c.fillRect(-205+i*1.1,-76,.5,152);
    c.restore();
    for(const d of [-1,1]){
      for(let x=-196;x<-10;x+=23){
        const y=d*91;
        edge([[x,y],[x+10,d*85],[x+21,y],[x+10,d*97],[x,y]],'#b87743b3',1.6)
      }
      edge([[-203,d*79],[-9,d*79],[33,d*35]],'#e4a2538e',2);
      edge([[-209,d*74],[-207,d*4]],'#c88451bd',2);
      c.save();c.scale(1,d);
      for(let i=0;i<3;i++){
        const x=-198+i*29;
        c.beginPath();c.moveTo(x,8);c.bezierCurveTo(x-12,62,x+44,74,x+27,17);
        c.bezierCurveTo(x+23,8,x+9,8,x+13,29);c.strokeStyle='#ca8a5180';c.lineWidth=2;c.stroke();
        path([[x+15,57],[x+21,64],[x+15,70],[x+9,64]]);
        c.fillStyle='#b5724a9d';c.fill()
      }
      c.restore()
    }
    c.save();c.translate(-33,0);c.strokeStyle='#d4a568bd';c.lineWidth=1.9;
    for(const r of [60,66]){c.beginPath();c.arc(0,0,r,0,TAU);c.stroke()}
    for(let j=0;j<8;j++){
      c.beginPath();c.moveTo(0,-9);c.bezierCurveTo(-35,-50,-7,-36,0,-56);
      c.bezierCurveTo(7,-36,35,-50,0,-9);c.closePath();c.fillStyle='#b15d3f60';c.fill();c.stroke();
      c.beginPath();c.moveTo(0,-20);c.lineTo(0,-39);c.stroke();
      c.rotate(TAU/8)
    }
    c.beginPath();c.arc(0,0,10,0,TAU);c.fillStyle='#9e472e';c.fill();c.stroke();
    c.restore()
  }
  // 沿着现有拱座长出的侧枝。叶团取自门廊下的暗叶，花朵取原玫瑰头，保留地面的弯折轮廓。
  function sprig(x,y,len,dir){
    c.save();c.translate(x,y);c.scale(dir,1);
    const light=c.createRadialGradient(0,7,4,0,7,len*.68);
    light.addColorStop(0,'#090d18bd');light.addColorStop(1,'#10132700');
    c.fillStyle=light;c.fillRect(-len,7-len,len*2,len*2);
    // 根茎藏在石块接缝里，离开主枝后叶片随枝梢收细。
    for(const d of [-1,1]){
      const bend=(rng()-.5)*43,reach=len*(.55+rng()*.36);
      const point=t=>[bend*t+Math.sin(t*6)*14,d*t*reach];
      for(let i=2;i<=10;i++){
        const [X,Y]=point(i/10);
        edge([point((i-1)/10),[X,Y]],'#27351b',2.5);
        c.save();c.translate(X,Y);c.rotate(i%2?.6:-.6);
        const r=(13-i)*1.2;c.scale(d*r,d*r);
        path([[0,0],[-.7,.3],[0,1.8],[.65,1],[.6,.3]]);
        c.fillStyle=i%3?'#27361d':'#4c531c';c.fill();
        edge([[0,0],[0,1.3]],'#78954e96',.19);c.restore()
      }
    }
    const k=rng()>.5?1:-1;
    c.save();c.rotate((rng()-.5)*.74);
    if(sprigs){
      // 只取原拱门外缘的枝叶，等比铺在石沿上，不烘焙第二座拱。
      c.scale(k,1.28);c.translate(-42,-len*.48);
      const h=Math.min(164,len*.98),w=h*.85;
      c.scale(w/148,h/169);
      path([[0,4],[145,0],[145,44],[106,79],[136,94],[142,148],[114,167],[91,154],[63,169],[12,152]]);
      c.clip();c.drawImage(sprigs,15,8,148,169,0,0,148,169)
    }else{
      c.beginPath();c.ellipse(0,0,24,len*.43,0,0,TAU);c.clip();
      image(388,57,51,103,-24,-len*.43,48,len*.86)
    }
    c.restore();
    for(let i=0;i<8;i++){
      const X=(rng()-.5)*214,Y=(rng()-.5)*len*1.5;
      c.beginPath();c.ellipse(X,Y,2+rng()*3,2+rng()*3,rng()*TAU,0,TAU);
      c.fillStyle=i%3?'#821636':'#bb2546';c.fill()
    }
    c.restore()
  }
  for(const s of [-1,1]){
    const foot=s===side;
    sprig(-69,s*242,84,s);
    for(const y of [418,693,860]){
      if(rng()<.24&&y!==418)continue;
      sprig(center(s*y)+s*(rng()*60-18),s*y,86+rng()*56,s)
    }
    if(!foot)sprig(65,s*299,112,-s)
  }
  pair[id]={cv,sprigs};return cv
}
function crownGardenJoin(c,g,x0,y0,x1,y1){
  if(y0>=0||y1<=-1920||x1<-4442||x0>-2652)return;
  for(const x of [-4200,-2894]){
    if(x<x0-424||x>x1+424)continue;
    const img=khVistaPic(g,'roses');if(!img)continue;
    const west=x===-4200,k=west?1:-1;
    const arch=g.map.islands.find(p=>p.prop===6&&Math.abs(p.x-x)<400);
    if(!arch)continue;
    const props=khVistaPic(g,'props');
    const cv=crownGardenPaving(img,west,(arch.x-x)*k,arch.y+960,props&&ntStreetTile(props,6));if(!cv)continue;
    c.save();c.translate(x,-1920);c.scale(k,1);c.drawImage(cv,-242,0,666,1920);c.restore()
  }
}
// 过街道口直接在原材质上切石。取样跟着实际世界坐标，不随镜头移动。
const crownCrossings=new Map();
// 石路按街区原有行号向林中收窄。林侧的半块旧砖、碎土和草丛落在同一地面，不另画一层竖排砖墙。
const crownVerge=new WeakMap();
// 用林道同一块原画取苔石、草籽与散碎土。只烘在路肩，石面不跨入人物脚下的主通道。
function crownRoadShoulder(c,img,x,y,w,kind){
  if(!img)return;
  const [l,t,dx,dy]=[[89,178,93,39],[376,192,77,27],[482,124,71,24],[150,115,66,32],[188,157,68,19]][kind];
  const W=Math.ceil(dx*2),H=Math.ceil(dy*2),cv=mkCv(W,H),p=cv.getContext('2d');
  p.drawImage(img,l*img.naturalWidth/640,t*img.naturalHeight/317,dx*img.naturalWidth/640,dy*img.naturalHeight/317,0,0,W,H);
  p.globalCompositeOperation='destination-in';p.scale(W*.5,H*.5);
  const fade=p.createRadialGradient(1,1,.1,1,1,1);
  fade.addColorStop(0,'#000');fade.addColorStop(.61,'#000');fade.addColorStop(1,'#0000');
  p.fillStyle=fade;p.fillRect(0,0,2,2);
  const h=w*dy/(dx*KY);c.drawImage(cv,x-w/2,y-h/2,w,h);khPilotFree(cv)
}
function crownMarketEdge(c,img,x,ground){
  let edge=crownVerge.get(img);
  if(!edge||edge.ground!==ground){
    if(edge)khPilotFree(edge);
    const rng=mkRng(328),tile=crownTile(img,4);
    const a=tile.width/1950,b=tile.height/1920;
    edge=mkCv(352,1200);
    const p=edge.getContext('2d');if(!p)return;
    p.scale(1,.625);p.translate(240,0);
    // 门前沿缓坡扇形展开。按街面的行高咬合，朝荒地的几块石板崩边，下层露出土色。
    const trace=y=>-31-104*Math.exp(-Math.pow((y-962)/204,2))
      +26*Math.sin(.011*y)+15*Math.sin(.026*y+.5);
    const poly=pts=>{p.beginPath();for(const [l,t] of pts)p.lineTo(l,t);p.closePath()};
    const fill=(pts,t)=>{poly(pts);p.fillStyle=t;p.fill()};
    const tooth=[];
    for(let j=0;j<64;j++){
      const y=j*30,L=trace(y+15)-rng()*19,R=58+rng()*39;
      tooth.push([L,y]);
      const contour=[[L+9,y-.5],[R,y-.5],[R,y+31],[L+3,y+31],
        [L-2,y+24],[L+5,y+14],[L+2,y+6]];
      fill(contour.map(([l,t])=>[l-5,t+5]),'#171a20b4');
      p.save();poly(contour);p.clip();
      const width=R-L+4;
      p.drawImage(tile,(392+L)*a,y*b,width*a,30*b,L-4,y,width,31);
      // 先画出岩层再落影。湿地砖的最后一行与集市同标高，坡脚短草沿真实边缘生长。
      const soil=p.createLinearGradient(L-4,y,L+60,y);
      soil.addColorStop(0,'#3a362bbf');soil.addColorStop(.57,'#352c234e');soil.addColorStop(1,'#20241a00');
      p.fillStyle=soil;p.fillRect(L-4,y,65,31);
      p.restore()
    }
    for(const [L,y] of tooth){
      // 石屑成簇堆于坡下，只给迎光的一边留短亮面。
      if(rng()<.44){
        const X=L-8-rng()*31;
        for(let i=0;i<5;i++){
          const l=X+(rng()-.5)*24,t=y+rng()*27,w=2+rng()*7,h=2+rng()*5;
          fill([[l-w,t],[l+w,t-1],[l+w*.45,t+h+3],[l-w*.7,t+h]],'#141a22a2');
          fill([[l-w,t],[l-w*.22,t-h*.66],[l+w*.78,t-h*.3],[l+w,t+1],[l,t+h*.43]],i%2?'#595c54':'#424647');
          p.fillStyle='#b6ae8a72';p.fillRect(l-w*.56,t-h*.5,w*.83,1.4)
        }
      }
      const center=L-30+rng()*49;
      if(rng()<.46)for(let i=0;i<7;i++){
        const l=center+rng()*27-13,t=y+rng()*32,h=5+rng()*14,k=(rng()-.5)*19;
        fill([[l-2,t+1],[l+k*.25,t-h*.61],[l+k,t-h],[l+2,t]],i%3?'#29341fe8':'#56602ee3');
        p.fillStyle='#8da25289';p.fillRect(l+k*.44-1,t-h*.65,1.5,2.5)
      }
    }
    for(const [y,k,w] of [[107,3,148],[305,1,110],[355,2,77],[489,0,143],[610,2,89],[745,1,125],[958,4,99],[1151,3,128],[1191,1,54],[1464,0,129],[1489,2,79],[1778,1,150]]){
      const X=trace(y)-28;
      crownRoadShoulder(p,ground,Math.max(-238+w/2,X),y,w,k)
    }
    if(ground){
      p.fillStyle=khVistaBand(p,0,0,0,441,'#080f2c68','#080f2c00');p.globalCompositeOperation='source-atop';p.fillRect(-240,0,352,441)
    }
    edge.ground=ground;crownVerge.set(img,edge)
  }
  c.drawImage(edge,x-240,0,352,1920)
}
function crownStreetJoin(c,g,x0,y0,x1,y1){
  if(y1<0||y0>1920)return;
  for(const [key,x] of [['hunt',-1750],['crypt',3844]]){
    if(x1<x-240||x0>x+(key==='crypt'?514:240))continue;
    const tomb=key==='crypt',wild=key==='hunt';
    if(tomb&&g.rideQuest?.phase!=='crypt'&&!ntLifeFlags(g).rider)continue;
    const img=khVistaPic(g,tomb?'crypt':'market01');
    if(wild){
      if(img)crownMarketEdge(c,img,x,khVistaPic(g,'hunt01'));
      continue
    }
    if(!img)continue;
    let hit=crownCrossings.get(key);
    if(hit?.img!==img){
      const cv=mkCv(754,1200),p=cv.getContext('2d'),rng=mkRng(x+9671);
      p.scale(1,.625);p.translate(240,960);
      const u=img.naturalWidth/640,v=img.naturalHeight/317;
      if(tomb){
        // 安息堂出口在墓园湿石与蓝砖之间。把整砖交错咬入两边，沿原来的桥面中线开两股路。
        const samples=[[143,124],[174,149],[190,178],[163,208],[400,211],[456,144],[366,234],[211,245]];
        function fill(l,t,w,h,color){p.fillStyle=color;p.fillRect(l,t,w,h)}
        function stone(l,t,w,h,lip=false){
          const [a,b]=samples[Math.floor(rng()*samples.length)];
          const moss=clamp((107-l)/300,0,1);
          p.save();p.translate(l+w*.5,t+h*.5);if(rng()>.5)p.scale(-1,1);
          p.drawImage(img,(a+rng()*4)*u,(b+rng()*2)*v,28*u,15*v,-w*.5,-h*.5,w+.5,h+.5);p.restore();
          fill(l,t,w,h,rng()<.52?'#101c3325':'#1a1a333e');
          p.save();p.globalAlpha=moss;fill(l,t,w,h,'#26383c91');p.restore();
          if(lip)fill(l,t,w,h,'#9585685e');
          fill(l,t,w,2,'#0c1323aa');fill(l,t,1.9,h,'#101027d0');
          fill(l+3,t+2,w-5,1.8,lip?'#e6d7af85':'#b6c5d75c');
          fill(l+2,t+5,1,h-6,'#f7e8bc40');fill(l,t+h-(lip?6:2),w,lip?6:2,'#0c0f1d9e');
          for(let j=0;j<18;j++){
            const X=l+3+rng()*(w-6),Y=t+4+rng()*(h-10);
            fill(X,Y,1+rng()*4,.8+rng()*2,j%2?'#ebc79938':'#0713234a')
          }
          if(rng()>.54){
            const X=l+w*.27,Y=t+h*.36;
            p.beginPath();p.moveTo(X,t);p.lineTo(X+6,Y-8);p.lineTo(X+3,Y-6);p.lineTo(X+12,Y);
            khVistaLine(p,'#111724a9',1.55)
          }
        }
        function lichen(x,y){
          for(let k=0;k<23;k++){
            const a=x+22*(rng()+rng()-1),b=y+24*(rng()+rng()-1);
            p.fillStyle=['#1c261cb0','#454e27c7','#67723e99','#918a585e'][k%4];
            p.beginPath();p.ellipse(a,b,1+rng()*8,1+rng()*4.5,rng()*TAU,0,TAU);p.fill()
          }
        }
        // 与厅内 96 见方的石板共用砖缝，外缘逐块变为不规则的苔石，避免竖向整幅切线。
        for(let j=-10;j<10;j++){
          const x0=-36+(j%2?48:0),t=j*96;
          const start=x0-96-(rng()<.3?39:0);
          stone(start,t,x0-start,96);
          if(rng()<.8)lichen(start,t+11);
          stone(x0,t,96,96);
          if(rng()<.6)lichen(x0,t+72);
          if(rng()>.52)stone(x0+96,t,96,96)
        }
        // 这层只在安息堂落地后出现。上一排苔石已和 crownStone 共用 96 的砖缝，
        // 桥面在追骑阶段由 rqBridge 绘制，不再把六排 55 高的小砖、两条桥沿铺进厅内。
        const m=g.map.islands.find(a=>a.prop===9&&a.x>3800&&a.x<4160);
        if(m){
          // 碑身仍由 ntStreetProp 排序。底层只嵌一块有完整石心的旧青石，随地面投影。
          const r=m.r,R=r+10;
          p.save();p.translate(m.x-x,m.y-960);
          const disk=(a,y,col)=>{
            p.beginPath();p.arc(0,y,a,0,TAU);p.fillStyle=col;p.fill()
          };
          disk(R+1,2,'#090e234d');disk(R,0,'#172031');
          p.save();p.clip();
          p.drawImage(img,174*u,149*v,28*u,15*v,-R,-R,2*R,2*R);
          fill(-R,-R,2*R,2*R,khVistaBand(p,0,-R,0,R,'#a5b0ad32','#12182c54'));
          // 石心的浅裂隙随旧砖纹延伸，碑隐去时不会露出纯黑圆洞。
          p.beginPath();p.moveTo(-r,-r*.44);p.lineTo(-r*.55,-r*.22);
          p.lineTo(-r*.47,-r*.25);p.lineTo(-r*.26,-r*.11);
          khVistaLine(p,'#131a2b9e',1.5);
          p.restore();
          // 外圈沿原半径砌入路面，留住中央石材，不加立面、障碍或高亮提示。
          for(let i=0;i<10;i++){
            const a=i*TAU/10-.23,b=a+TAU/10;
            const [sx,sy]=samples[(i*3+1)%samples.length];
            p.save();p.beginPath();p.arc(0,0,R,a,b);p.arc(0,0,r-6,b,a,true);p.closePath();
            p.save();p.clip();p.rotate((a+b)*.5);
            p.drawImage(img,sx*u,sy*v,20*u,9*v,r-12,-R*.36,24,R*.72);
            fill(r-12,-R*.36,24,R*.72,i%3?'#b2a47d38':'#736e6046');
            p.restore();khVistaLine(p,'#171a2b91',1.45);p.restore()
          }
          p.beginPath();p.arc(0,0,R-2,Math.PI*1.08,Math.PI*1.89);
          khVistaLine(p,'#d5c29763',1.5);p.restore()
        }
      }
      hit={img,cv};crownCrossings.set(key,hit);
      if(crownCrossings.size>2){
        const old=crownCrossings.keys().next().value;
        khPilotFree(crownCrossings.get(old).cv);crownCrossings.delete(old)
      }
    }
    c.drawImage(hit.cv,x-240,0,hit.cv.width,1920)
  }
}
function crownGround(c,g,S,x0,y0,x1,y1){
  // 黑龙平台上方的不透明天幕能完全覆盖王庭远景时，只绘制上层。保留震屏与边界余量。
  const hiddenSky=x0>=3500&&y1<=-32&&khSampleMode(g)==='dragon'&&
    Math.abs(CAM.x-4940)*.106+32<(x1-x0)*.12&&Math.abs(CAM.y+960)*.15+32<(y1-y0)*.11&&
    KH_VISTA_MATERIALS.night.sky==='maps/3838282610319bb3a8d8.webp'&&khVistaPic(g,'sky');
  const gap=hiddenSky?[1,0]:crownGap(g,x0,y0,x1,y1);
  if(!gap)ntSpireGround(c,g,S,x0,y0,x1,y1);
  else if(gap[0]<gap[1]){
    // 只露出一窄条，就只画这一条
    c.save();c.beginPath();c.rect(gap[0],y0-9,gap[1]-gap[0],y1-y0+18);c.clip();
    ntSpireGround(c,g,S,gap[0],y0,gap[1],y1);c.restore()
  }
  if(x1>3400&&y0<0)crownHorizon(c,g,x0,y0,x1,y1);
  for(const z of g.map.zones){
    const key=CROWN_PLATE[z.id];
    if(!key||z.y-960>=y1||z.y+960<=y0)continue;
    const left=z.id===13?3770:z.x-z.w/2-200,right=z.id===13?5670:z.x+z.w/2+200;
    if(right<x0||left>x1)continue;
    const img=khVistaPic(g,key);
    c.save();c.beginPath();c.rect(-7000,z.y-960,14000,1920);c.clip();
    if(z.id===13){
      // 跨出追骑任务范围只结束事件，不切换底图和光照。
      if(img&&(g.rideQuest?.phase==='crypt'||ntLifeFlags(g).rider)){
        c.drawImage(crownTile(img,z.id),3770,0,1900,1920);
        rqCryptLights(c,g)
      }
    }else{
      let w=z.w+(z.id<=4?200:330),h=z.id===2?2640:1920;
      let top=z.y+(z.id===2?-1240:-960);
      if(img&&z.id===16){
        // 上半部包含栏杆、墙体与三道台阶。把台阶底部以下的实心地坪铺到桥头。
        const tex=crownTile(img,z.id),cut=Math.round(tex.height*.58),line=CROWN_HALL.line-z.y;
        c.drawImage(tex,0,0,tex.width,cut,z.x-w/2,z.y-960,w,960+line+.6);
        c.drawImage(tex,0,cut,tex.width,tex.height-cut,z.x-w/2,z.y+line,w,960-line);
      }else if(img){
        const tex=crownTile(img,z.id),x=z.x-w/2;
        // 邻区重叠时沿用分区裁切。仅复用视口中心的静态图，前景与事件始终实时绘制。
        const centered=Math.abs(CAM.x-z.x)<z.w/2&&Math.abs(CAM.y-z.y)<960;
        if(!centered||khSampleMode(g)==='dragon'||!khPilotPan(c,0,tex,x,top,w,h))c.drawImage(tex,x,top,w,h)
      }
      if(z.id<=4)crownOuter(c,g,z,x0,y0,x1,y1);
      else crownPalace(c,g,z,x0,y0,x1,y1)
    }
    c.restore();
  }
  crownStreetJoin(c,g,x0,y0,x1,y1);
  crownGardenJoin(c,g,x0,y0,x1,y1);
  crownPalaceJoins(c,g,x0,y0,x1,y1);
  crownBridgeLandings(c,g,x0,y0,x1,y1);
  if(y1>=1912||x0<-6992||x1>6992)crownCoping(c,g,x0,y0,x1,y1);
  // 楼身只画在可走地面以外。
  for(const z of g.map.zones){
    if(!CROWN_FACADE_CUT[z.id]||(z.id===13?3840:z.x-z.w/2)>=x1||z.x+z.w/2<=x0||z.y-960<=y0||z.y-1470>y1)continue;
    if(z.id===13&&g.rideQuest?.phase!=='crypt'&&!ntLifeFlags(g).rider)continue;
    crownWallArt(c,g,z,khVistaPic(g,CROWN_PLATE[z.id]))
  }
  // 南排门楼最后画，否则北排实景会透过城墙。过门仍按原门洞让出通路。
  if(y0<0&&CAM.y>-60)for(const z of g.map.zones){
    if(z.y<0||z.x-z.w/2>=x1||z.x+z.w/2<=x0)continue;
    if(NT_SPIRE_PANELS[z.id])ntSpireFacade(c,g,z,ntSpirePanel(g,z));
    if(z.id===2){
      // 长桥靠关卡一侧的云层延展到门楼高度，挡住北排工坊的木地板。
      const bridge=khVistaPic(g,'span01');
      if(!bridge)continue;
      c.save();c.globalAlpha=clamp((CAM.y+60)/60,0,1);
      c.drawImage(bridge,0,0,bridge.naturalWidth,bridge.naturalHeight*280/2640,z.x-z.w/2,-470,z.w,471);
      c.fillStyle=khVistaBand(c,0,-470,0,0,'#0d1229eb','#12193024');c.fillRect(z.x-z.w/2,-470,z.w,471);
      c.restore()
    }
  }
}
function crownZoom(g,x,y,z,near){
  if(rqHere(g)&&g.rideQuest?.phase!=='crypt')return z;
  const bridge=y>0?rqSoft((1050-Math.abs(x+4375))/530):0;
  const top=y<0?rqSoft((x-3230)/1000):0;
  const cross=g.ntLower!=null&&g.t-g.ntLower<2.3&&x>1600&&x<3700&&y<0;
  const hall=y<0&&Math.abs(x-2625)<920;
  const scale=hall?(g.crownKing?.phase==='ready'||!g.crownKing ? .463 : .425):(near?.515:.49);
  if(crownAerie.active(g))return crownAerie.camera(g,x,y)[2];
  if(y<0&&x>4250&&crownSiege.active(g)){
    // 板面和前爪在相同投影下，要留出血条、团队框和摇杆的空间。
    const p=rqSoft((x-4250)/950),q=g.crownClimb;
    const wide=q.phase==='waiting'?0:rqSoft((q.time-2.1)/2);
    return lerp(Math.min(z,.438),Math.min(.373+.025*wide,LW/1900,LH/995),p);
  }
  return Math.min(z,lerp(scale,cross?.39:.438,Math.max(bridge,top,cross?1:0)),LW/1360)
}
function crownFocus(g,x,y,fx,fy,z){
  if(rqHere(g)&&g.rideQuest?.phase!=='crypt')return [fx,fy];
  const west=y<0&&x<0,sky=y<0&&x>4800;
  const a=g.map.arenas.find(a=>a.reg===regionAt(g.map,x,y)?.id&&Math.abs(a.x-x)<a.w+220);
  if(a){
    const k=rqSoft((a.w+210-Math.abs(x-a.x))/400);
    const off=a.zone===2?136:a.zone===3?95:a.zone===17?124:115;
    fx=lerp(fx,lerp(x,a.x,sky?.82:.58),k);
    fy=lerp(fy,a.y-off+(y-a.y)*.27,k);
    if(a.zone===16){
      const q=g.crownKing;
      const hold=q&&q.phase!=='ready';
      // 入场把梯顶和队伍同框。开战后重心下移到大厅。
      const step=hold?rqSoft(((g.byId[q.id]?.y??q.from)-q.from)/(q.to-q.from)):1;
      const mid=lerp(-1190,-909,step);
      fx=lerp(fx,a.x,.32*k);
      fy=lerp(fy,mid+(y-a.y)*(hold?.11:.37),k);
      if(hold)fy=Math.max(fy,y-110/(z*KY));
    }
  }else if(!g.boss)fx+=west?-50:50;
  fx=clamp(fx,x-LW*.19/z,x+LW*.215/z);
  const holding=a?.zone===16&&g.crownKing&&g.crownKing.phase!=='ready';
  fy=clamp(fy,y-(holding?110:92)/(z*KY),y+95/(z*KY));
  if(g.ntLower!=null&&x>1700&&x<3700&&y<0&&g.t-g.ntLower<2.85){
    const age=g.t-g.ntLower;
    fx=lerp(fx,Math.min(x+LW*.39/z,3620),rqSoft(age/.52)*rqSoft((2.85-age)/.72));
  }
  if(crownAerie.active(g))return crownAerie.camera(g,x,y);
  if(y<0&&x>4300&&crownSiege.active(g)){
    const p=rqSoft((x-4300)/1090),q=g.crownClimb;
    const rise=q.phase==='waiting'?0:rqSoft((q.time-.68)/2.86);
    fx=lerp(fx,clamp(5850+(x-5850)*.21,x-LW*.193/z,x+LW*.21/z),p);
    const mid=-1025-rise*115+(y+925)*.12;
    fy=lerp(fy,Math.max(mid,y-(LH*.265)/(z*KY)),p)
  }
  return [clamp(fx,-6890,6100),clamp(fy,-1470,1450)]
}
