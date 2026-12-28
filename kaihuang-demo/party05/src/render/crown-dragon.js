// 穹顶。浮城按远景运动，齿轮石台和两侧断口用世界坐标，颚鳞、翼根、掩体按首领脚本坐标。
// 火团的渐变与半径无关。样板用按颜色缓存的局部光斑，避免一次吐焰重复创建数百个渐变。
const khSampleFireTiles=new Map();
function crownFire(c,x,y,r,col){
  if(r>0&&r<=180&&typeof G!=='undefined'&&G&&khSampleMode(G)==='dragon'){
    let tile=khSampleFireTiles.get(col);
    const layer=tile?null:khTryLayer(112,112);
    if(layer){
      if(khSampleFireTiles.size>=32){
        const oldest=khSampleFireTiles.keys().next().value,old=khSampleFireTiles.get(oldest);
        old.width=old.height=1;khSampleFireTiles.delete(oldest)
      }
      tile=layer.cv;
      const g=layer.ctx,grad=g.createRadialGradient(56,56,0,56,56,56);
      grad.addColorStop(0,col);grad.addColorStop(1,col.slice(0,7)+'00');
      g.fillStyle=grad;g.fillRect(0,0,112,112);khSampleFireTiles.set(col,tile)
    }
    if(tile){c.drawImage(tile,x-r,y-r,2*r,2*r);return}
  }
  const light=c.createRadialGradient(x,y,0,x,y,r);
  light.addColorStop(0,col);light.addColorStop(1,col.slice(0,7)+'00');
  c.fillStyle=light;c.fillRect(x-r,y-r,r*2,r*2)
}
// 视野固定时复用天幕和城台的可见部分。镜头缩放、翻转或转场时直接画原图。
// 活动龙身、火星、预警和光源全部留在原绘制顺序。
const khPilotSheets=[{},{}];
function khPilotPan(c,slot,src,x,y,w,h){
  if(!c.getTransform||typeof document==='undefined')return false;
  const m=c.getTransform();
  if(m.b||m.c||m.a<=0||m.d<=0)return false;
  const W=w*m.a,H=h*m.d,L=x*m.a+m.e,T=y*m.d+m.f;
  const pad=76,sw=c.canvas.width+pad*2,sh=c.canvas.height+pad*2;
  let r=khPilotSheets[slot];
  const tooBig=sw*sh>2000000;
  if(r.cv&&(tooBig||r.cv.width!==sw||r.cv.height!==sh||!r.buf||r.buf.isContextLost?.())){
    r.cv.width=r.cv.height=1;
    r=khPilotSheets[slot]={}
  }
  if(tooBig||W*H<sw*sh*.32)return false;
  const stable=r.src===src&&r.sw===sw&&r.sh===sh&&Math.abs(r.w-W)<.25&&Math.abs(r.h-H)<.25;
  if(!stable){
    Object.assign(r,{src,sw,sh,w:W,h:H,turn:null,ready:false});return false
  }
  let dx=Math.round(L-r.x),dy=Math.round(T-r.y);
  if(!r.ready||Math.abs(dx)>pad-2||Math.abs(dy)>pad-2){
    if(!r.cv){
      const layer=khTryLayer(sw,sh);
      if(!layer)return false;
      r.cv=layer.cv;r.buf=layer.ctx
    }
    r.buf.clearRect(0,0,sw,sh);
    r.buf.drawImage(src,pad+L,pad+T,W,H);
    Object.assign(r,{w:W,h:H,x:L,y:T,ready:true});dx=dy=0
  }
  c.save();c.setTransform(1,0,0,1,0,0);
  c.drawImage(r.cv,dx-pad,dy-pad);c.restore();return true
}
function crownHorizon(c,g,x0,y0,x1,y1){
  const sky=khVistaPic(g,'sky'),dome=khVistaPic(g,'dome');
  const n=g.night?.type==='nt_dragon'?g.night:null;
  const dawn=g.ntMorning==null?0:rqSoft((g.t-g.ntMorning)/2.25);
  c.save();c.beginPath();c.rect(3470,y0-10,x1-3455,Math.min(y1+10,0)-y0+10);c.clip();
  const w=(x1-x0)*1.24,h=(y1-y0)*1.27;
  const l=CAM.x-w*.5-(CAM.x-4940)*.106,top=CAM.y-h*.514-(CAM.y+960)*.15;
  if(sky&&!(khSampleMode(g)==='dragon'&&khPilotPan(c,0,sky,l,top,w,h)))c.drawImage(sky,l,top,w,h);
  c.fillStyle='rgba(8,11,41,'+(.46-dawn*.41)+')';c.fillRect(x0,y0,x1-x0,y1-y0);
  if(dawn>0){
    c.save();c.globalAlpha=dawn;c.globalCompositeOperation='screen';
    crownFire(c,CAM.x+395,CAM.y-520,1290,'#ff9736cc');
    crownFire(c,CAM.x+395,CAM.y-520,415,'#fffbd6ff');c.restore()
  }
  if(x1>4700&&crownAerie.active(g)){
    const story=g.crownFallen||n;
    crownAerie.light(c,g,story,x0,y0,x1,y1);
    crownChasm(c,g,g.byId[g.crownClimb.id],story);
  }else if(x1>4700&&crownSiege.active(g)&&khVistaPic(g,'citadel')){
    crownSiege.ground(c,g)
  }else if(dome&&x1>4870){
    c.save();c.translate(5850,-960);
    const split=n?.split?rqSoft((g.t-n.splitAt)/.8):n?.grounded?rqSoft((n.grounded-g.t-4.36)/.64):0;
    const draw=()=>c.drawImage(dome,-944,-718,1738,1810);
    if(!split)draw();
    else for(const side of [-1,1]){
      c.save();c.translate(side*split*22,12*split*side);
      c.beginPath();c.moveTo(1100*side,-750);
      for(let i=0;i<46;i++)c.lineTo(10*Math.sin(i*2.61)+5*Math.cos(i*1.7),-750+i*43);
      c.lineTo(1100*side,1200);c.closePath();c.clip();draw();
      c.strokeStyle='#231127';c.lineWidth=15;c.stroke();
      c.strokeStyle='#fabc6f';c.lineWidth=3.6;c.stroke();c.restore()
    }
    c.restore();
  }
  c.restore()
}
function crownBell(c,x,y,lit,t){
  c.save();c.translate(x,y);
  if(lit)crownFire(c,0,-29,87,'#ffbf38d9');
  c.beginPath();c.ellipse(0,1,32,14,0,0,TAU);c.fillStyle='#131526';c.fill();
  c.strokeStyle=lit?'#ffeb9a':'#a37c59';c.lineWidth=4;c.stroke();
  const fill=c.createLinearGradient(-23,0,26,0);
  fill.addColorStop(0,'#694125');fill.addColorStop(.39,lit?'#ffffcb':'#cc9d68');fill.addColorStop(1,'#53311f');
  c.fillStyle=fill;c.translate(0,-67);if(lit)c.rotate(.16*Math.sin(t*9));
  c.beginPath();c.moveTo(-27,47);c.bezierCurveTo(-12,38,-23,10,-5,7);
  c.lineTo(0,-4);c.lineTo(6,7);c.bezierCurveTo(24,12,13,38,27,47);c.closePath();
  c.fill();c.strokeStyle='#321e22';c.stroke();ntThroneGem(c,0,48,10,lit?'#fffac4':'#cf9954');
  c.restore()
}
function crownWyrm(c,g){
  if(CAM.y>10||CAM.x<3970)return;
  const b=g.bossU.find(u=>u.mob==='nt_dragon');
  if(!b)return;
  if(crownAerie.active(g)){crownAerie.paint(c,g,b,g.crownFallen||g.night,false);return}
  if(crownSiege.active(g)){crownSiege.paint(c,g,b,false);return}
  const [X,Y]=W2S(b.x,b.y),z=VIEW.z,t=g.t;
  if(X>LW+770*z||X<-770*z)return;
  const sprite=khVistaPic(g,'wyrm');if(!sprite)return;
  const n=g.night?.type==='nt_dragon'?g.night:null,j=n?.cast;
  const phase=n?.stage||1;
  const death=b.alive?0:g.ntMorning==null?1:rqSoft((t-g.ntMorning)/1.55);
  const fly=n?.split?rqSoft((t-n.splitAt)/.84):0;
  const fire=j?.kind==='breath'?clamp((t-j.t0)/4.6,0,1):0;
  const heart=phase===4,breath=Math.sin(t*2.55),pulse=(.5+.5*Math.sin(t*8.8))**3;
  const down=n?.grounded?rqSoft((n.grounded-t)/1.25):0;
  c.save();c.translate(X,Y);c.scale(z,z);
  const tile=(i,x,y,w,h)=>{
    const s=sprite.naturalWidth/2;
    c.drawImage(sprite,(i%2)*s+8,(i>>1)*s+8,s-16,s-16,x,y,w,h)
  };
  if(death<1){
    c.save();c.globalAlpha=1-death;c.translate(0,death*135);
    c.fillStyle='#16112a90';c.beginPath();c.ellipse(0,-4,309,57,0,0,TAU);c.fill();
    // 翼根锁在颈侧，起飞时两翼抬升、收拢。关节露出后连到左右两队分别攻击的部位。
    for(const s of [-1,1]){
      c.save();c.scale(-s,1);c.translate(-70,-95-fly*23+down*39);
      c.rotate(.04+.044*Math.sin(t*1.7)+fly*(.16+.14*Math.sin(t*4.4))-down*.22);
      tile(1,-560,-234,575,313+fly*30);c.restore()
    }
    c.save();c.translate(0,-105-62*fly+down*38);
    tile(3,-186,-147+6*breath,372,302);
    c.restore();
    for(const s of [-1,1]){
      const arm=270+Math.sin(t*2+s)*5+fly*53;
      c.save();c.scale(-s,1);c.translate(-arm,-6-55*fly+8*down);
      c.rotate(-.11+fly*.13+.025*Math.sin(t*2+s));
      tile(2,-78,-183,226,241);c.restore()
    }
    if(heart){
      tile(3,-185,-145,370,248);
      crownFire(c,0,-55,105+44*pulse,'#ff5f0ecb');
      crownFire(c,0,-55,46+pulse*21,'#fff5a2cf')
    }
    c.save();
    const bite=fire?Math.pow(fire,3)*44:0;
    c.translate(9*Math.sin(t*1.35),-112+breath*6-fly*60+down*47+bite-(heart?162:0));
    c.rotate(.032*Math.sin(t*1.61)+(n?.cast?.side||0)*.048);
    const size=(heart?190:270)+down*15+fire*27;
    tile(0,-size*.5,-size*.48,size,size);
    if(fire){
      crownFire(c,0,size*.19,48+88*fire,'#ff7820f2');
      crownFire(c,0,size*.19,18+35*fire,'#fff5a5ed')
    }
    c.restore();
    for(let i=0;i<27;i++){
      const f=(t*(.36+.085*(i%4))+i*.39)%1;
      const x=(i%2?-1:1)*(41+(i*77)%268+12*Math.sin(f*5+i));
      c.fillStyle=i%3?'#ff9737':'#fff7a3';c.globalAlpha=(1-death)*Math.sin(f*PI)*.88;
      c.fillRect(x,50-236*f,3+i%3,5+i%5)
    }
    c.restore()
  }
  if(phase>=3)for(let i=0;i<4;i++)crownBell(c,(i%2?1:-1)*221,(i<2?-1:1)*179*KY,i<n.lights,t);
  // 破鳞与折翼时，攻击宝石直接落在世界单位锚点。折翼连接处随两边的实际击破状态撤掉。
  if(j?.kind==='scale'||j?.kind==='wing'){
    for(const id of j.scale?[j.scale]:Object.values(j.parts)){
      const u=g.byId[id];if(!u?.alive)continue;
      const x=u.x-b.x,y=(u.y-b.y)*KY,s=Math.sign(x);
      c.save();c.beginPath();c.moveTo(x,y-20);
      c.quadraticCurveTo(x*1.25,y-55,s*(j.scale?79:254),j.scale?-87:-153);
      c.strokeStyle='#21121d';c.lineWidth=j.scale?31:46;c.stroke();
      c.strokeStyle='#895347';c.lineWidth=j.scale?21:33;c.stroke();c.strokeStyle='#ed9c43';c.lineWidth=5;c.stroke();
      c.translate(x,y-9);c.rotate(.19*s);
      crownFire(c,0,0,67,'#ffb53dcf');ntThroneGem(c,0,0,37+3*Math.sin(t*6),'#ffa638');ntThroneGem(c,0,1,22,'#fa4416');c.restore()
    }
  }
  c.restore()
}
