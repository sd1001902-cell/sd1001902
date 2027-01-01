/* 渡船、机械升降台、双扇吊桥。只取真实队伍的外观，坐骑留在码头。
   以 400 高的手机画幅构图，世界中的吊桥则完全按可行走的甲板坐标投影。 */
const crownTransitArt=(()=>{
  const sounds=new WeakMap();
  function sound(host,key,t,at,fx,v){
    if(!AC||!SND_ON||AC.state!=='running'||t<at||t-at>.2)return;
    let cues=sounds.get(host);
    if(!cues){cues={};sounds.set(host,cues)}
    if(!cues[key]){cues[key]=1;sfx(fx,v)}
  }
  const ease=k=>{k=clamp(k,0,1);return k*k*(3-2*k)};
  const grad=(c,a,b,...colors)=>{
    const g=c.createLinearGradient(0,a,0,b);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
    return g;
  };
  function path(c,col,w,...v){
    c.beginPath();c.moveTo(v[0],v[1]);
    for(let i=2;i<v.length;i+=2)c.lineTo(v[i],v[i+1]);
    c.strokeStyle=col;c.lineWidth=w;c.stroke()
  }
  function disc(c,x,y,r,col,h=r){
    c.beginPath();c.ellipse(x,y,r,h,0,0,TAU);c.fillStyle=col;c.fill()
  }
  function nail(c,x,y,r){
    disc(c,x,y,r,'#241c21');disc(c,x,y,r*.78,'#a06b37');
    disc(c,x-r*.17,y-r*.17,r*.49,'#ffd987')
  }
  function chain(c,x,y,X,Y,size,offset=0){
    const dx=X-x,dy=Y-y,len=Math.hypot(dx,dy);
    if(!len)return;
    c.save();c.translate(x,y);c.rotate(Math.atan2(-dx,dy));
    const n=Math.ceil(len/(size*1.6)),step=len/n;
    path(c,'#0a0912',size*.75,0,0,0,len);
    for(let i=0;i<n;i++){
      const at=(i+.5)*step;
      const w=size*((i+offset)%2?.25:.65);
      c.beginPath();c.ellipse(0,at,w,size,0,0,TAU);
      c.strokeStyle='#130f17';c.lineWidth=size*.72;c.stroke();
      c.strokeStyle='#815837';c.lineWidth=size*.39;c.stroke();
      path(c,'#e4b674',size*.17,-w,at,-w*.7,at-size*.7,0,at-size*.85)
    }
    c.restore()
  }
  function wheel(c,x,y,r,t){
    c.save();c.translate(x,y);c.rotate(t);c.scale(r,r);
    for(let i=0;i<18;i++){
      c.rotate(TAU/18);
      c.fillStyle='#110f1b';c.fillRect(-.12,-1.12,.24,.27);
      c.fillStyle='#95603a';c.fillRect(-.09,-1.085,.18,.21);
      c.fillStyle='#dbad66';c.fillRect(-.09,-1.085,.18,.045)
    }
    disc(c,0,0,1,'#271827');disc(c,0,0,.93,'#d59c57');
    disc(c,0,0,.9,'#5f3c2f');disc(c,0,0,.78,'#be8b53');disc(c,0,0,.75,'#151522');
    for(let i=0;i<6;i++){
      c.rotate(TAU/6);
      path(c,'#603e31',.19,0,0,0,.84);path(c,'#b78755',.06,.068,0,.068,.79);
      nail(c,0,.84,.067)
    }
    nail(c,0,0,.34);disc(c,0,0,.16,'#2e2530');nail(c,0,0,.095);c.restore()
  }
  function lamp(c,g,x,y,k,t){
    c.save();c.translate(x,y);c.scale(k,k);c.rotate(Math.sin(t*2+x)*.047);
    rqShaftSprite(c,g,7,-31,-1,62,81);
    rqGlow(c,0,49,57,'#ff8735',.37+.075*Math.sin(t*7+x));
    rqGlow(c,0,48,19,'#ffc34c',.69);c.restore()
  }
  function boards(c,x,y,w,h,n,dark=false){
    c.save();c.translate(x,y);
    const step=h/n;
    const colors=dark?['#71503b','#3a2630','#1b1826']:['#c28c58','#825032','#50302b'];
    c.fillStyle=grad(c,0,h,...colors);c.fillRect(0,0,w,h);
    for(let i=0;i<n;i++){
      const v=i*step;
      path(c,'#100e19bd',1.5,0,v,w,v);
      path(c,'#f6b46370',.8,0,v+1.15,w,v+1.15);
      for(let j=1;j<=Math.ceil(w/45);j++){
        const a=Math.abs(Math.sin(387*i+j*71))*(w-59),b=v+2+Math.abs(Math.sin(51*j+91*i))*(step-4);
        path(c,j%2?'#ffd88e36':'#210e1655',.8,a,b,a+24,b-.75,a+50,b+.35)
      }
      for(const a of [6,w-6])nail(c,a,v+step*.47,1.25)
    }
    c.restore()
  }
  // 保留船舷、吊链与契兽专用的空间，其余位置交错站立，队形随航向翻转。
  const berths=[[-49,-28,1],[51,-26,-1],[3,-20,1],[-103,-14,1],[101,-10,-1],
    [-68,8,-1],[70,11,1],[14,16,1],[-27,22,1],[112,25,-1]];
  function crew(c,g,t,dir){
    const heroes=g.party.filter(u=>u!==g.player);
    heroes.splice(7,0,g.player);
    for(const [i,u]of heroes.entries()){
      const [a,y,facing]=berths[i],x=dir*a;
      disc(c,x,y,18,'#120f18a6',6);
      if(u===g.player){
        c.beginPath();c.ellipse(x,y,17,6,0,0,TAU);c.strokeStyle='#ffda7f';c.lineWidth=1.9;c.stroke()
      }
      drawHuman(c,x,y,heroLook(u),{s:.745,dir:dir*facing,mv:0,t:t+u.id*.43,passive:true,noShadow:true})
    }
    let p=0;
    for(const u of heroes)if(u.pet){
      const x=dir*[-105,53,-70,91,-34,15,-87,-53,70,114][p%10],y=31+Math.floor(p/6)*4;
      disc(c,x,y,10,'#140e17a8',3.8);
      drawDy(c,x,y,'tiangou',{s:.47*(u.pet.sz||1),dir,t:t+p*.8});p++
    }
    // 术士只带主兽上船
    for(const u of heroes)for(const b of u.wl?.beasts||[])if(b.k==='qi'){
      const x=dir*[-105,53,-70,91,-34,15,-87,-53,70,114][p%10],y=31+Math.floor(p/6)*4;
      disc(c,x,y,11,'#140e17a8',3.8);khWlCanvas.still(c,x,y,u,b,.56,{dir,t:t+p*.8});p++
    }
  }
  function wake(c,t,speed){
    disc(c,-4,54,175,'#090f1db5',18);
    for(let i=0;i<65;i++){
      const v=(i*.617+t*.62)%1,x=(i%2?178:-129)-v*(105+speed*125),y=65+v*(32+i%33)+6*Math.sin(i*4.8);
      c.globalAlpha=(1-v)*(.15+speed*.65);
      path(c,i%3?'#a8fdff':'#f7ebc1',i%3?1:1.7,x,y,x-6-v*14,y+1,x-16-v*25,y)
    }
    for(let i=0;i<44;i++){
      const v=(i*.2469+t*1.3)%1,x=173-27*v-i%13,y=48-Math.sin(PI*v)*(9+i%11)+22*v;
      c.globalAlpha=speed*(1-v)*.83;
      disc(c,x,y,(1+i%3)*.6,'#bcffff')
    }
    c.globalAlpha=1
  }
  function prow(c,g,dir,t){
    c.save();c.translate(dir*159,1);c.scale(dir,1);
    path(c,'#170f17',8,-3,4,-4,-82,-19,-93,-39,-93);
    path(c,'#c18c48',2.8,-2,4,-3,-82,-18,-93,-39,-93);
    path(c,'#442227',4,-2,-82,-2,-112);
    c.beginPath();c.moveTo(-2,-110);c.quadraticCurveTo(-20,-116,-49,-103);c.lineTo(-31,-99);
    c.lineTo(-43,-94);c.quadraticCurveTo(-17,-103,-2,-98);c.closePath();
    c.fillStyle='#922b35';c.fill();c.strokeStyle='#c29958';c.lineWidth=1.5;c.stroke();
    nail(c,-2,-112,4);
    path(c,'#e6b261',1.8,-4,-59,-27,-92);
    nail(c,-4,-82,5);
    lamp(c,g,-32,-93,.8,t);
    c.scale(.72,.79);c.beginPath();c.moveTo(-56,56);c.bezierCurveTo(1,50,26,0,31,-36);
    c.bezierCurveTo(3,-32,35,-54,6,-60);c.lineTo(10,-49);
    c.bezierCurveTo(-11,-48,8,4,-42,15);c.closePath();
    c.fillStyle=grad(c,-59,45,'#f3c773','#724128','#282136');c.fill();
    c.strokeStyle='#180f1b';c.lineWidth=3;c.stroke();
    c.beginPath();c.moveTo(15,-39);c.quadraticCurveTo(24,7,-32,34);
    c.strokeStyle='#efb35d';c.lineWidth=4;c.stroke();nail(c,16,-31,6);
    for(let i=0;i<8;i++){
      const k=i/8;
      const x=10-k*k*43,y=-18+49*k;
      path(c,'#512c20',2.9,x-3,y+1,x,y-2,x+4,y-2);
      path(c,'#ffdd8f',1,x-4,y,x,y-3,x+3,y-3)
    }
    disc(c,16,-31,3,'#39c7c6');disc(c,15,-32,1.2,'#fffbe1');
    c.restore()
  }
  function paddle(c,side,t,speed){
    if(speed<=.02)return;
    c.save();c.globalAlpha*=ease(speed/.38);
    for(let j=0;j<2;j++){
      const x=-78+j*155,y=48*side,k=t*3.65;
      const a=.34+Math.sin(k)*.61;
      c.save();c.translate(x,y);c.rotate(side*a);
      const depth=29+8*Math.cos(k);
      path(c,'#27121d',6,0,0,0,side*depth);
      path(c,'#ba8143',2,0,0,0,side*depth);
      path(c,'#201320',8,0,side*(depth-6),0,side*(depth+11));
      path(c,'#a36535',5,0,side*(depth-6),0,side*(depth+10));
      nail(c,0,0,5);
      c.restore();
      if(side>0&&Math.cos(k)>.1){
        const X=x-Math.sin(a)*(depth+10),Y=y+Math.cos(a)*(depth+10);
        disc(c,X,Y,14,'#bfeef89b',1.35);
        disc(c,X-11,Y+3,9,'#bfeef871',1)
      }
    }
    c.restore()
  }
  function boat(c,g,t,dir,speed){
    c.save();c.scale(dir,1);
    wake(c,t,speed);
    // 船身、舷内地板和近侧围板分开，脚圈不会悬出甲板。
    c.save();c.beginPath();c.moveTo(-184,0);c.quadraticCurveTo(-169,-46,-108,-46);
    c.lineTo(111,-46);c.quadraticCurveTo(166,-46,182,0);
    c.lineTo(143,49);c.lineTo(-135,49);c.closePath();c.clip();
    boards(c,-184,-46,368,96,11);
    for(const x of [-143,139]){c.fillStyle='#211620';c.fillRect(x,-40,6,80)}
    c.restore();
    path(c,'#331923',9,-172,-10,-134,-46,132,-46,171,-10);
    path(c,'#845033',1.6,-172,-12,-134,-48,132,-48,171,-12);
    
    // 尾舵与船桨按划水周期转动，桨叶入水时带出涟漪。

    for(const sign of [-1,1])prow(c,g,sign,t);
    c.save();c.scale(dir,1);crew(c,g,t,dir);c.restore();
    c.save();c.translate(0,42);c.scale(1,.64);c.translate(0,-42);
    c.beginPath();c.moveTo(-180,-8);c.quadraticCurveTo(-152,46,-108,42);
    c.lineTo(110,42);c.quadraticCurveTo(157,44,181,-11);
    c.quadraticCurveTo(167,64,106,71);c.lineTo(-102,71);c.quadraticCurveTo(-153,70,-180,-8);
    c.fillStyle=grad(c,0,72,'#463342','#70432c','#171724');c.fill();
    c.strokeStyle='#140f19';c.lineWidth=4;c.stroke();
    for(const [h,col,w]of [[1,'#dfaa60',3.7],[6,'#7c4f32',1.4],[18,'#b8844c',2]]){
      c.beginPath();c.moveTo(-172,8+h);c.quadraticCurveTo(-147,43+h,-108,42+h);
      c.lineTo(110,42+h);c.quadraticCurveTo(149,42+h,174,8+h);
      c.strokeStyle=col;c.lineWidth=w;c.stroke()
    }
    for(let j=-4;j<=4;j++){
      const x=j*28;
      path(c,'#b9804a',1.6,x-13,52,x,46,x+13,52,x,58,x-13,52);nail(c,x,52,3.8)
    }
    c.restore();paddle(c,1,t,speed);
    for(const sign of [-1,1]){
      const x=sign*124;
      rqGlow(c,x,81,43,'#ff9241',.35,.37);
      for(let k=0;k<13;k++){
        const f=Math.sin(k*4.1+t*4);
        c.fillStyle=k%2?'#ffba5e91':'#ffffbf4f';
        c.fillRect(x+f*(3+.68*k)-9,79+k*4,17+6*f,1.8)
      }
    }
    c.restore()
  }
  function pier(c,g,x,t){
    c.save();c.translate(x,0);
    for(const k of [-85,82]){
      boards(c,k-10,26,20,133,6,true);nail(c,k,71,7);
      path(c,'#ca9766',5,k-12,80,k+11,80)
    }
    boards(c,-114,27,228,57,6);
    boards(c,-114,84,228,22,3,true);
    for(const k of [-86,84]){
      boards(c,k-9,-7,18,57,4,true);nail(c,k,13,6)
    }
    chain(c,-86,5,-2,23,4);chain(c,-2,23,84,5,4);
    const im=khVistaPic(g,'course');
    if(im)rqStamp(c,im,5,-56,-113,111,157);
    rqGlow(c,0,-75,64,'#ff9e4a',.36);
    c.restore()
  }
  function canal(c,g,t,dir,p,w){
    c.fillStyle='#102635';c.fillRect(-w,-200,w*2,400);
    const vista=khVistaPic(g,'canal01'),far=vista||khVistaPic(g,'street'),water=!vista&&khVistaPic(g,'brook');
    if(far){
      const span=Math.max(840,Math.round(400*far.width/far.height));
      const x=-(span*.5+dir*(p-.5)*580);
      for(let i=-2;i<=2;i++){
        if(x+i*span>w||x+(i+1)*span<-w)continue;
        c.save();c.translate(x+i*span,0);
        if(i%2){c.translate(span,0);c.scale(-1,1)}
        if(vista)c.drawImage(far,-1,-200,span+2,400);
        else c.drawImage(far,0,0,far.width,far.height*.31,-1,-200,span+2,195);
        c.restore()
      }
    }
    if(water){
      c.drawImage(water,-w,-9,w*2,244);
      c.fillStyle='#060f29a8';c.fillRect(-w,-9,w*2,215)
    }
    c.fillStyle=grad(c,-10,205,'#12234000','#0c243f60','#0f182db3');c.fillRect(-w,-10,w*2,215);
    for(let i=0;i<92;i++){
      const k=Math.sin(t*2+i),x=((i*67.79+9000-p*dir*820)%1500)-750,y=14+(i*27.1)%190;
      c.fillStyle=i%4?'#93e4ff38':'#ffce8057';
      c.fillRect(x+10*k,y,15+k*10,1+k*.55)
    }
    // 对岸的石拱、挂灯与近岸的系船柱各按独立景深移动。
    for(const offset of [-1,1]){
      const x=dir*(offset*1050-p*1560+780);
      if(Math.abs(x)>w+240)continue;
      c.save();c.translate(x,0);
      rqShaftSprite(c,g,0,-154,-293,308,335);
      lamp(c,g,-84,-171,.95,t);lamp(c,g,84,-171,.95,t);
      c.restore()
    }
    const speed=4*p*(1-p),phase=t*2.6;
    const dx=dir*(p-.5)*93;
    for(const end of [0,1]){
      const x=dx+dir*((end-p)*1930+(end?294:-294));
      if(Math.abs(x)<w+133)pier(c,g,x,t)
    }
    c.save();c.translate(dx,25+Math.sin(phase)*1.9+Math.sin(phase*.45));
    c.rotate(Math.sin(phase*.63)*(.011+speed*.012));
    boat(c,g,t,dir,speed);c.restore();
    // 近景只掠过船篷上方。单块拱券在图集约 358 像素，按原比例悬灯，防止把碎石放大到半屏。
    const x=dir*(.5-p)*2750;
    if(Math.abs(x)<w+210){
      c.save();c.translate(x,0);
      if(rqShaftSprite(c,g,3,-149,-364,320,320))lamp(c,g,0,-151,.78,t);
      c.restore()
    }
  }
  function shaft(c,g,t,p,w){
    const shift=p*1180,base=khVistaPic(g,'crypt');
    c.fillStyle='#100f22';c.fillRect(-w,-200,w*2,400);
    for(let i=-3;i<=1;i++){
      const y=i*360+shift*.68-182;
      if(y>200||y+360<-200)continue;
      if(base)c.drawImage(base,0,0,base.width,base.height*.54,-w,y,w*2,360);
      else{c.fillStyle='#312336';c.fillRect(-w,y,w*2,360)}
      c.fillStyle=grad(c,y,y+360,'#0a0c1aba','#090b2094','#0b0b1ef2');
      c.fillRect(-w,y,w*2,360);
      rqShaftSprite(c,g,i%2?1:2,-122,y+18,244,244);
      for(const sign of [-1,1]){
        rqShaftSprite(c,g,0,sign*246-122,y-31,244,325);
        lamp(c,g,sign*246,y+35,1.42,t)
      }
      for(let k=-2;k<2;k++)rqShaftSprite(c,g,3,k*262-9,y+272,282,127)
    }
    c.fillStyle=grad(c,-200,200,'#120c237e','#20163263','#070918bd');c.fillRect(-w,-200,w*2,400);
    for(const sign of [-1,1]){
      c.save();c.scale(sign,1);
      const x=288;
      c.fillStyle=grad(c,-200,200,'#292236','#14172b','#181425');c.fillRect(x-28,-200,w,400);
      for(let i=-6;i<=1;i++){
        const y=i*258+shift-212;
        if(y>240||y+280<-200)continue;
        rqShaftSprite(c,g,4,x-56,y-23,283,301);
        rqShaftSprite(c,g,5,x-117,y-76,194,176);
        lamp(c,g,x+26,y+54,1.46,t)
      }
      for(const xx of [x-24,x+14]){
        path(c,'#090812',18,xx,-205,xx,210);
        path(c,'#795133',8,xx,-205,xx,210);
        path(c,'#c69857',2,xx-3,-205,xx-3,210)
      }
      const counter=-440+shift;
      chain(c,x-5,-258+shift%36,x-5,245+shift%36,9);
      c.translate(x-5,counter);
      for(let j=-1;j<2;j++){
        c.fillStyle=grad(c,j*48-23,j*48+23,'#b5864b','#6d4736','#211826');
        c.fillRect(-33,j*48-23,66,46);
        nail(c,0,j*48,11)
      }
      c.restore()
    }
    for(let i=0;i<48;i++){
      const x=Math.cos(i*419)*278+9*Math.sin(t+i),y=(i*83.4+shift*.71-t*11+800)%400-200;
      disc(c,x,y,.55+i%3*.46,'#ffbc628c')
    }
    // 定滑轮与配重反向运动。平台本体只在起步、刹车时轻颤。
    const bob=Math.sin(t*18)*Math.exp(-Math.abs(t-1.1)*3)+Math.sin(t*17)*Math.exp(-Math.abs(t-5.75)*4);
    c.save();c.translate(0,28+4*bob);
    for(const s of [-1,1]){
      const x=s*165;
      chain(c,x,-249,x,-21,6);
      path(c,'#160e17',13,x,-29,x,39);path(c,'#ba8044',6,x,-29,x,39);
      wheel(c,x,-30,26,-s*shift/60);
      lamp(c,g,x+s*27,-122,1.1,t)
    }
    path(c,'#392331',9,-161,-65,161,-65);
    path(c,'#77472e',1.5,-161,-68,161,-68);
    for(let i=-5;i<=5;i++){
      path(c,'#211321',6,i*28,-65,i*28,-33);
      path(c,'#c8884f',2,i*28,-65,i*28,-33)
    }
    boards(c,-163,-40,326,86,10,true);
    c.fillStyle=grad(c,-40,46,'#6a1229','#9e2637','#4b1327');c.fillRect(-111,-40,222,86);
    for(const s of [-1,1]){
      path(c,'#be8c55',3,s*103,-40,s*103,46);
      path(c,'#eeb661',1,s*98,-40,s*98,46)
    }
    crew(c,g,t,1);
    boards(c,-173,45,346,33,4,true);
    path(c,'#dca162',3,-174,44,174,44);
    for(let i=-4;i<=4;i++)nail(c,i*31,58,5);
    for(const s of [-1,1]){
      chain(c,s*174,-245,s*174,52,8);
      wheel(c,s*174,47,29,-s*shift/29)
    }
    wheel(c,0,64,19,0);
    c.restore()
  }
  // 石座沿原通行坡道伸入门廊。只在切片里铺砌，预警与队伍仍按实战顺序绘制。
  const abutments=new WeakMap();
  // 东岸延用钟楼原画的平接石路和低对比度灰缝。桥下由塔基原有的拱廊支撑。
  function bellLanding(c,im,pier,h){
    const margin=40;
    let cv=abutments.get(im);
    if(!cv){
      cv=mkCv(pier+margin+2,2*h+108);
      const b=cv.getContext('2d'),W=im.naturalWidth,H=im.naturalHeight;
      b.translate(margin,h+6);
      for(let n=0;n<2;n++){
        b.drawImage(im,0,H*413/948,W*149/1659,H*86/948,pier-157-n*156,h-7,157,98)
      }
      b.fillStyle=grad(b,h,h+56,'#0b0924a0','#16172800');
      b.fillRect(-margin,h,pier+margin,56);
      b.save();b.beginPath();b.rect(-margin,-h,pier+margin,2*h);b.clip();
      const step=126;
      for(let j=-Math.ceil(h/step);j<Math.ceil(h/step);j++){
        b.save();b.transform(1,0,.103,1,0,j*step);
        b.drawImage(im,W*.209,H*.32,W*.096,H*.141,-margin-22,0,pier+margin+26,step+1);
        b.restore()
      }
      for(let j=-Math.ceil(h/53);j<Math.ceil(h/53);j++){
        const y=j*53,x=42+(j%2)*39;
        path(b,'#0b0d2169',2,-margin,y-7,x,y-1,pier,y+5);
        path(b,'#ffe2af35',1,-margin,y-5,x,y+1,pier,y+7);
        path(b,'#1414277d',1.5,x,y-1,x+12,y+54,x+14,y+54)
      }
      const shadow=b.createLinearGradient(0,0,pier,0);
      shadow.addColorStop(0,'#12101b00');shadow.addColorStop(.61,'#15112421');shadow.addColorStop(1,'#0c0d1e9f');
      b.fillStyle=shadow;b.fillRect(-margin,-h,pier+margin,2*h);
      b.restore();
      b.globalCompositeOperation='destination-in';
      // 钟楼原图止于 4906，向西 44 便是悬空处，拱顶须在那之前完全不透明。
      const blend=b.createLinearGradient(-margin,0,40,0);
      blend.addColorStop(0,'#ffffff00');blend.addColorStop(1,'#fff');
      b.fillStyle=blend;b.fillRect(-margin,-h-6,cv.width,cv.height);
      abutments.set(im,cv)
    }
    c.drawImage(cv,-margin,-h-6);
    for(const s of [-1,1]){
      const y=s*(h-13);
      path(c,'#5d452e',6,pier-62,y,pier,y);
      path(c,'#dcaa66',1.7,pier-62,y-1,pier,y-1);nail(c,pier-58,y,4)
    }
  }
  function landing(c,g,pier,h,west){
    const im=khVistaPic(g,west?'royal01':'dome');
    const height=west?1120*KY:h;
    if(!im){
      c.fillStyle='#272538';c.fillRect(0,-h,pier,2*h);return
    }
    if(!west){bellLanding(c,im,pier,h);return}
    let cv=abutments.get(im);
    const margin=78;
    if(!cv){
      // 与 crownGround 的上下两段同投影。王座原画从 1585 延至 3665，桥坡从 3500 起。
      // 右柱前是烛台的完整底脚，不能再把包边压在它和反光上。
      cv=mkCv(pier+margin+4,height+h+64);
      const b=cv.getContext('2d'),u=im.naturalWidth/1774,v=im.naturalHeight/887;
      const X=x=>x*2080/1774-1915;
      const Y=y=>(-80+(y-514)*(y<514?880/514:1040/373))*KY;
      const strip=(x,y,w,t,l,r,top=Y(y),end=Y(y+t))=>{
        b.drawImage(im,x*u,y*v,w*u,t*v,l,top,r-l,end-top+.5)
      };
      b.translate(margin,h+20);
      b.save();b.beginPath();
      b.moveTo(-margin,-h-12);b.lineTo(pier+1,-h-12);b.lineTo(pier+1,h);
      b.lineTo(0,height);b.lineTo(-margin,height);b.closePath();b.clip();
      // 在原图柱前收住烛台。反光有近宽远窄的轮廓，不用逐列叠画，防止出现竖直暗纹。
      strip(1560,330,110,184,X(1560),X(1670));
      strip(1560,514,93,373,X(1560),X(1653));
      strip(1653,514,17,31,X(1653),X(1670));
      const fade=(l,r,t,end)=>{
        const cut=b.createLinearGradient(X(l),0,X(r),0);
        cut.addColorStop(0,'#fff');cut.addColorStop(1,'#fff0');
        b.save();b.beginPath();b.rect(-margin,t,cv.width,end-t);b.clip();
        b.globalCompositeOperation='destination-in';b.fillStyle=cut;
        b.fillRect(-margin,t,cv.width,end-t);b.restore()
      };
      fade(1655,1670,-h-12,Y(545));
      fade(1631,1653,Y(545),height);
      // 向外还原被石柱挡去的半边光晕，远端始于下方铜线之后，保留原砖行和横缝。
      b.globalCompositeOperation='destination-over';
      for(let i=0;i<12;i++){
        b.globalAlpha=(i+.5)/12;
        strip(1629,588+i*2,24,2,X(1629),X(1682))
      }
      b.globalAlpha=1;strip(1629,612,24,275,X(1629),X(1682));
      fade(1641,1682,Y(588),height);
      // 用远离阶脚灯柱的同排地坪垫实桥口，阶前不重复取到第二道灯影。
      strip(1159,461,93,53,-9,pier+2,-h-12,Y(514));
      strip(1159,514,93,373,-9,pier+2);
      b.fillStyle='#17182a';b.fillRect(-margin,-h-12,pier+margin+2,height+h+12);
      b.globalCompositeOperation='source-over';
      b.fillStyle='#15112624';b.fillRect(-margin,-h-12,pier+margin+2,height+h+12);
      // 三条铜线各自经过原画第 1640 列上的交点，沿左边实测的斜率接到桥轴。
      const brass=b.createLinearGradient(X(1629),0,pier,0);
      brass.addColorStop(0,'#cfa26100');brass.addColorStop(.14,'#cfa261d5');brass.addColorStop(1,'#85634286');
      for(const [y,dy] of [[553.9,-.165],[578.1,.127],[581.5,.154]]){
        const y0=Y(y-11*dy),y1=Y(y+dy*((pier+1915)*1774/2080-1640));
        path(b,'#120e1c45',3.8,X(1629),y0,pier,y1);
        path(b,brass,2.2,X(1629),y0,pier,y1)
      }
      // 门楼坐在北面完整的低石阶上，地面只留落影，轴座不再向西铺出尖角。
      const ledge=-h+32;
      const cast=b.createRadialGradient(pier-46,ledge,14,pier-46,ledge,114);
      cast.addColorStop(0,'#060413bd');cast.addColorStop(1,'#08091a00');
      b.fillStyle=cast;b.fillRect(0,-h-12,pier,165);
      b.save();b.beginPath();
      b.moveTo(52,-h-12);b.lineTo(pier,-h-12);b.lineTo(pier,ledge+3);
      b.lineTo(69,ledge+3);b.lineTo(50,ledge-5);b.closePath();b.clip();
      strip(154,432,65,45,49,pier,-h-12,ledge+4);
      b.fillStyle='#1115286b';b.fillRect(48,-h-12,pier,52);
      b.restore();
      path(b,'#0b0a17cc',4,51,ledge-5,69,ledge+3,pier,ledge+3);
      path(b,'#dfbb7e72',1.5,51,ledge-9,69,ledge-1,pier,ledge-1);
      // 南沿承台与坡道同斜率，暗立面向下垂直投影，木板转轴贴着石面。
      const shade=b.createLinearGradient(pier-71,0,pier,0);
      shade.addColorStop(0,'#0a0a1600');shade.addColorStop(1,'#0a0919ba');
      b.fillStyle=shade;b.fillRect(pier-71,-h,73,height+h);
      b.restore();
      b.beginPath();b.moveTo(0,height);b.lineTo(pier,h-.75);b.lineTo(pier,h+28);b.lineTo(0,height+28);b.closePath();
      b.save();b.clip();
      strip(160,441,60,32,0,pier,h,height+28);
      b.fillStyle='#13132480';b.fillRect(0,h-1,pier,height-h+30);b.restore();
      b.globalCompositeOperation='destination-in';
      const blend=b.createLinearGradient(-margin,0,-26,0);
      blend.addColorStop(0,'#ffffff00');blend.addColorStop(1,'#fff');
      b.fillStyle=blend;b.fillRect(-margin,-h-20,cv.width,cv.height);
      const back=b.createLinearGradient(0,-h-12,0,-h+16);
      back.addColorStop(0,'#ffffff00');back.addColorStop(1,'#fff');
      b.save();b.beginPath();b.rect(-margin,-h-12,margin+49,31);b.clip();
      b.fillStyle=back;b.fillRect(-margin,-h-12,margin+49,31);b.restore();
      abutments.set(im,cv)
    }
    c.drawImage(cv,-margin,-h-20)
  }
  // 两扇沿用原版细木板、铆钉和内收铜线，仅缓存平放时的木面。开合仍绕原来的轴转动。
  let timber=null;
  function leaf(c,width,h,theta){
    const W=Math.ceil(width),H=Math.ceil(h*2+40);
    if(!timber||timber.width!==W||timber.height!==H){
      const cv=mkCv(W,H),b=cv.getContext('2d');
      b.translate(0,h);
      boards(b,0,h-4,width,44,4,true);
      for(let i=1;i<=8;i++){
        path(b,'#1e1724',7,(i-1)*width/8,h+36,i*width/8,h+1);
        path(b,'#956143',2,(i-1)*width/8,h+36,i*width/8,h+1)
      }
      b.save();b.translate(0,h);b.rotate(-PI/2);
      boards(b,0,0,h*2,width,Math.round(width/28),true);
      b.restore();
      for(const y of [-h+7,-h+41,h-41,h-7]){
        path(b,'#151323',13,0,y,width,y);
        path(b,'#966442',8,0,y,width,y);
        path(b,'#e5be81',2,0,y-3,width,y-3)
      }
      for(let i=0;i<6;i++){
        const x=i*width/6;
        for(const y of [-h+8,h-8]){
          nail(b,x+11,y,5);
          path(b,'#c89c5c',2,x+4,y>0?y-16:y+16,x+18,y>0?y-25:y+25,x+32,y>0?y-16:y+16)
        }
        if(i%2===0){
          b.fillStyle='#3327386b';b.fillRect(x+10,-h+52,25,h*2-104);
          for(const y of [-h+68,h-68])nail(b,x+22,y,6)
        }
      }
      timber=cv
    }
    c.save();c.transform(Math.cos(theta),-Math.sin(theta),0,1,0,0);
    c.drawImage(timber,0,-h);c.restore()
  }
  function bridge(c,g){
    const d=g.map.decks[1],z=VIEW.z,[x,y]=W2S(d.x0,d.y),w=d.x1-d.x0,h=d.half*KY;
    // 西桥座铺满王座东缘，按桥面半宽裁掉会使南边斜坡突然消失。
    if(x>LW+114*z||x+w*z<-80||y+Math.max(h,1120*KY+86)*z<-8||y-(w*.57+160)*z>LH)return;
    const t=g.ntLower==null?-1:g.t-g.ntLower;
    const pier=d.ramp,span=w*.5-pier;
    sound(g,'release',t,.09,'clang',.46);
    sound(g,'left',t,1.45,'quake',.8);
    sound(g,'right',t,1.75,'smash',.72);
    // 西桥座伸向王宫台阶。墓园在分区墙以南，跨得过镜头的桥脚不能再压到墓园上。
    if(CAM.y>0&&g.player.y>0)return;
    c.save();c.translate(x,y);c.scale(z,z);
    c.beginPath();c.rect(-512,-1800,w+1024,1800-d.y*KY);c.clip();
    for(const s of [1,-1]){
      c.save();if(s<0){c.translate(w,0);c.scale(-1,1)}
      const since=t-(s<0?.28:0),p=ease(since/1.48),theta=(1-p)*1.37;
      // 两扇从对岸分别放下，以桥座为轴；吊链的末端跟着桥板转动。
      landing(c,g,pier,h,s>0);
      c.translate(pier,0);
      leaf(c,span+.7,h,theta);
      const a=Math.cos(theta),b=Math.sin(theta);
      for(const side of [-1,1]){
        const Y=(h+10)*side;
        const top=Y+(side<0?-129:71);
        const hookX=span*.74*a,hookY=Y-span*.74*b;
        chain(c,-18,top,hookX,hookY,7);
        path(c,'#764525',11,hookX,hookY,hookX,hookY-17*side);
        nail(c,hookX,hookY,9);
        // 绳索留在甲板边缘，怪物、队友和地面预警均由战斗层绘在其上。
        if(side<0)rqShaftSprite(c,g,0,-158,Y-266,238,314);
        path(c,'#14121d',29,-25,Y,-25,top);path(c,'#905a36',10,-25,Y,-25,top);
        wheel(c,-25,top,26,p*7.8);
        wheel(c,0,Y,29,p*4.6);
        lamp(c,g,-58,top-10,1.13,g.t);
        if(since>1.43&&since<1.97)rqGlow(c,span,Y,75,'#f9be69',.57*(1-ease((since-1.43)/.54)))
      }
      c.restore()
    }
    c.restore()
  }
  // 黑铁门从镜头前合拢再打开，门扇占满画面时完成一次切换，避免半透明两队重影。
  function gate(c,g,w,f){
    if(f<=0)return;
    const dx=(1-f)*(w+38);
    for(const s of [-1,1]){
      c.save();c.scale(s,1);c.translate(dx,0);
      c.fillStyle='#191321';c.fillRect(-2,-200,w+6,400);
      c.save();c.rotate(PI/2);boards(c,-201,-w-2,402,w+2,Math.ceil(w/32),true);c.restore();
      for(const y of [-136,136,0]){
        c.fillStyle=grad(c,y-13,y+13,'#b18655','#463243','#271a24');
        c.fillRect(0,y-13,w,26);
        for(let j=27;j<w;j+=54)nail(c,j,y,6)
      }
      path(c,'#17111d',18,7,-209,7,216);path(c,'#a97543',6,7,-209,7,216);
      c.beginPath();c.rect(0,-160,135,320);c.clip();
      rqShaftSprite(c,g,1,-115,-115,230,230);
      c.restore()
    }
  }
  function draw(c,g,al){
    const q=g.crownTransfer;
    sound(q,'latch',q.t,.44,'clang',.43);
    sound(q,'lock',q.t,q.duration-.54,'hit',.37);
    if(q.lift){
      const j=Math.floor((q.t-1.08)/.38);
      if(j>=0&&j<12)sound(q,'chain'+j,q.t,1.08+j*.38,j%3?'clang':'hit',.17);
      sound(q,'engage',q.t,1,'quake',.51);
      sound(q,'brake',q.t,5.62,'quake',.63)
    }else{
      const j=Math.floor((q.t-1.36)/1.19);
      if(j>=0&&j<7)sound(q,'wake'+j,q.t,1.36+j*1.19,'rush',.18);
      sound(q,'dock',q.t,8.68,'hit',.5)
    }
    const t=clamp(q.t+((al??1)-1)*TICK,0,q.duration),rem=q.duration-t;
    const s=LH/400,w=LW/s*.5;
    c.save();c.translate(LW*.5,LH*.5);c.scale(s,s);
    const edge=Math.min(t,rem);
    if(edge>=.51){
      const p=ease((t-1.06)/(q.duration-2.12));
      if(q.lift)shaft(c,g,t,p,w);
      else canal(c,g,t,q.dir,p,w)
    }else{
      // 预热图集，第一次经过码头时不会等待高清贴图。
      khVistaPic(g,q.lift?'crypt':'canal01');khVistaPic(g,'shaft');khVistaPic(g,'course')
    }
    gate(c,g,w,ease(edge/.43)*ease((.97-edge)/.37));
    c.restore()
  }
  function map(c,g,m){
    const tr=g.crownTransfer,p=ease((tr.t-1.06)/(tr.duration-2.12));
    const w=m.w+6,h=m.h+6,b=h-21;
    c.save();c.translate(m.x-3,m.y-3);
    c.beginPath();c.roundRect(0,0,w,h,6);c.fillStyle='#101828';c.fill();
    c.strokeStyle='#c5ac71';c.lineWidth=1.2;c.stroke();c.clip();
    c.fillStyle=tr.lift?'#35263c':'#184860';c.fillRect(1,1,w-2,b);
    const x=tr.lift?w*.5:11+(w-22)*(tr.dir===1?p:1-p),y=tr.lift?b-9-(b-18)*p:b*.5;
    for(const d of [0,1]){
      if(tr.lift)path(c,'#926a46',6,9,9+d*(b-18),w-9,9+d*(b-18));
      else path(c,'#926a46',8,10+d*(w-20),8,10+d*(w-20),b-8)
    }
    c.setLineDash([3,3]);
    if(tr.lift)path(c,'#e9c784',1.7,x,9,x,b-9);
    else path(c,'#e9c784',1.7,11,y,w-11,y);
    c.setLineDash([]);disc(c,x,y,6,'#ffd179');disc(c,x,y,4,'#152338');disc(c,x,y,2.3,'#7ef1ff');
    txt(c,tr.lift?'王宫升降台':tr.dir===1?'东翼渡船':'西翼渡船',w/2,h-10,'700 11px '+FONTS,'#f1e6cd','center',2);
    c.restore()
  }
  return {draw,bridge,map}
})();
function crownBridgeDraw(c,g){crownTransitArt.bridge(c,g)}
function crownTransitDraw(c,g,al){crownTransitArt.draw(c,g,al)}
function crownTransitMap(c,g,m){crownTransitArt.map(c,g,m)}
