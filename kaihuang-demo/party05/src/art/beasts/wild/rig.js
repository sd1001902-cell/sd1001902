/* 陨星荒原晶兽、黑水玄宫和幽都狱。抽取旧版图鉴的独立矢量部件，在原关节绘制。 */
(()=>{
'use strict';
const {sin,cos,max,min,PI,abs}=Math;
const actors={},meta={
 shard:{type:'三棱星晶 · 裂片',head:[0,-61],hit:[113,-204],stride:.292,fly:0,ranged:1},
 shardmom:{type:'五棱金心 · 晶母',head:[8,-88],hit:[123,-197],stride:.306,fly:0,ranged:1},
 xg_tuo:{type:'青背黑水鼍',head:[85,-95],hit:[210,-57],stride:.271,fly:0,ranged:0},
 t_tuozi:{type:'褐背幼鼍',head:[85,-95],hit:[218,-66],stride:.242,fly:0,ranged:0},
 xg_fei:{type:'蛇尾独目蜚',head:[115,-123],hit:[195,-89],stride:.235,fly:0,ranged:1}
};
const curve=(a,b,f)=>{let u=min(1,max(0,(f-a)/(b-a)));return u*u*(3-2*u)};
const pul=(a,b,d,e,f)=>curve(a,b,f)-curve(d,e,f);
function state(id,act,f,gain) {
 const walk=act==='move',die=act==='death',loop=walk||act==='idle',atk=act==='attack',q=loop&&f!==1?f:0,
   theta=2*PI*q,mv=walk?gain:0,m=sin(theta)*mv,h=cos(theta)*mv,
   wave=sin(theta)*(walk?gain:1),roll=sin(2*theta)*mv,gait=sin(theta-.71)*mv,up=Math.abs(m),
   cast=atk?pul(.02,.383,.422,.577,f):0,bite=atk?pul(.438,.60,.62,.849,f):0,
   gape=atk?pul(.24,.505,.513,.635,f):0,ease=atk?pul(.61,.715,.739,.993,f):0,
   stun=die?pul(.005,.152,.184,.393,f):0,fall=die?curve(.18,.608,f):0,
   land=die?pul(.606,.696,.706,.84,f):0,tip=die?curve(.36,.76,f):0,late=die?curve(.53,.925,f):0,
   close=die?curve(.31,.553,f):loop?pul(.645,.684,.71,.759,q)*(walk?gain:1):0,
   clock=loop?.47*wave:sin(2*PI*f)*.23*(1-fall);
 return {id,act,f,q,mv,walk:theta,m,h,wave,roll,gait,up,cast,bite,gape,ease,stun,fall,land,tip,late,close,clock,
         st:'idle',brood:id==='t_tuozi',mouth:0,low:false};
}
function step(shift,stride){
 const q=(R.q+shift)%1,h=q<.5?0:sin((q-.5)*2*PI);
 return {x:(q<.5?.25-q:curve(.5,1,q)*.5-.25)*stride*R.mv,up:h*h*R.mv,lift:h*cos(q*2*PI)*R.mv};
}
let c,R;
function draw(ctx,id,action,phase,weight=1){
 c=ctx;R=state(id,action,phase,weight);
 ctx.save();ctx.lineJoin=ctx.lineCap='round';
 try {actors[id]()}finally{ctx.restore();c=null;R=null}
}

(()=>{
const GOL = { K: '#17110d', st: '#63616f', stL: '#8c8a98', stD: '#413f4c', far: '#4a4856', farL: '#63616f', farD: '#33313c', cr: '#4f44b0', crM: '#6f8cf0', crL: '#a8e8ff', gold: '#dcae4c', goldD: '#9a7430', verm: '#b8392b', vermD: '#86281f' };
function drawShard(c, x, y, o) {
  const detail=true;
  const S=1,t=1+R.clock,id=1,K=GOL.K,hop=2.23*R.up+Math.sin(3*t+id)+2.4*R.cast-1.27*R.bite+3*R.stun-1.85*R.fall+.63*R.land,st=1-.76*R.fall;
  c.save(); c.translate(x, y); c.scale(S, S); c.lineJoin = 'round'; c.lineCap = 'round';
  const pth = a => { c.beginPath(); c.moveTo(a[0], a[1]); for (let i = 2; i < a.length; i += 2) c.lineTo(a[i], a[i + 1]) };
  const P = (a, fill, lw) => { pth(a); c.closePath(); if (fill) { c.fillStyle = fill; c.fill() } if (lw !== 0) { c.strokeStyle = K; c.lineWidth = lw || 1.5; c.stroke() } };
  const by = -9 - hop;
  /* 腿：两节，尖脚，走起来前后划 */
  for(let i=0;i<4;i++){
    const sx=i<2?-1:1,k=i%2,F=step(.5*((k+Number(sx>0))%2),13.6),
      kx=sx*(11+k*3.4)+.5*F.x+1.63*R.bite,kY=by-3+k*3.6,ky=kY-2.2*F.up+3*R.fall,
      fx=sx*(14.5+k*5.4)+F.x+sx*(2*R.cast+5*R.fall),fy=(k?1:-1.6)-F.up*3.1-R.stun*2.1;
    if (detail) {
      P([sx*6,by, kx,ky-1.6, kx+sx*2,ky, fx+sx,fy+1, fx-sx,fy, kx-sx,ky+1.8, sx*6,by+3], k ? GOL.st : GOL.stD, 1.5);
      if (k) P([sx*9,by+1, kx,ky-.8, kx+sx,ky, kx-sx,ky+1.2], GOL.stL, 0);
    } else { pth([sx * 6, by + 1.5, kx, ky, fx, fy]); c.strokeStyle = K; c.lineWidth = 4.4; c.stroke(); c.strokeStyle = k ? '#565462' : '#413f4c'; c.lineWidth = 2.2; c.stroke() }
  }
  /* 晶簇 */
  const cry=(bx,tx,ty,w)=>{
    const yy=by-4,h=yy-(yy-ty)*.3,d=bx<0?-1:1,
      collapse=R.act==='death'?curve(.2+(bx?bx<0?.13:.06:0),.688+(bx?.14:0),R.f):0;
    c.save();c.translate(bx+2*d*collapse,yy+4*collapse);
    c.rotate(.132*R.wave+.176*R.gait+(bx?d*.19:-.21)*R.cast+(bx?-d*.23:.63)*R.bite-.19*R.stun+
      (bx?d*1.07:1.39)*collapse-.09*R.land);
    c.scale(1,1+.14*R.cast);c.translate(-bx,-yy);
    const edge = [bx - w, yy, bx - w * .8, h, tx, ty, bx + w * .8, h, bx + w, yy];
    P(edge, GOL.cr, 0);
    if (detail) {
      P([bx-w,yy, bx-w*.8,h, tx,ty, bx+w*.8,h, bx-w*.12,h-1.8, bx,yy], GOL.crM, 0);
      c.globalAlpha = st;
      P([bx-w*.8,h, tx,ty, bx-w*.12,h-1.8, bx,yy], GOL.crL, 0);
      c.globalAlpha = 1;
    } else {
      c.globalAlpha = st; P([bx - w, yy, bx - w * .8, h, tx, ty, bx, yy], GOL.crL, 0); c.globalAlpha = 1; P([bx + w * .8, h, tx, ty, bx + w, yy, bx + w * .3, yy], GOL.crM, 0);
    }
    P(edge,null,1.4);c.restore();
  };
  if(detail){
    cry(-6,-13,by-18,3.76);cry(6,13,by-17,3.46);cry(0,.6,by-26.55,5.1);
    if(o.mother){cry(-4,-6.4,by-24,2.6);cry(5,7.4,by-21,2.27)}
    for(const s of [-1,1]){
      c.save();c.translate(s*12+R.bite,by);c.scale(s,1);c.rotate(-.08+Math.sin(t*4+id)*.071+
        .235*s*R.m-.46*R.cast+.57*R.bite-.31*R.stun+.78*R.tip);
      P([-2,3,0,-3,5,-8,8,-7,11,-3,8,2,7,-2,4,1,4,5,2,7,-1,6],GOL.far,1.43);
      P([.27,-2,5,-7,8,-6,2,0],GOL.stL,0);
      P([1,.3,5,-2,2.2,4],o.mother?'#efba53':GOL.crM,0);c.restore()
    }
  }else{cry(-6, -9.4, by - 19, 3); cry(6.4, 10, by - 16, 2.8); cry(0, .6, by - 27, 3.8)}
  c.translate(1.32*R.bite-1.94*R.stun,by);c.rotate(.056*R.m+.09*R.bite-.13*R.stun+.145*R.fall);c.translate(0,-by);
  P([-11, by + 3, -9.4, by - 5, -3, by - 8, 5, by - 7.4, 11, by - 2.4, 10, by + 5, 3, by + 8, -6, by + 7.4], GOL.st, 0); P([-11, by + 3, -9.4, by - 5, -3, by - 8, 5, by - 7.4, 2, by - 2.6, -6, by - 1], GOL.stL, 0); P([11, by - 2.4, 10, by + 5, 3, by + 8, -6, by + 7.4, -2, by + 4, 6, by + 2], GOL.stD, 0);
  P([-11, by + 3, -9.4, by - 5, -3, by - 8, 5, by - 7.4, 11, by - 2.4, 10, by + 5, 3, by + 8, -6, by + 7.4], null, 1.6);
  /* 眼：两道发光的缝；晕了就暗下去 */
  if (detail) {
    c.translate(0,by);
    P([-10,3, -6,-1, -4,3, 2,5, -5,6.6], GOL.far, 0);
    P([5,-6.5, 10,-2, 9.3,4, 7,2, 2,-2.6], GOL.far, 0);
    P([-5,-5.5, -1,-5.8, 2,-4, -.5,-4.4, -2,-2], GOL.stD, 0);
    P([-10,-1,-7,-7,-1,-8.5,8,-6,11,-2,5,-2,0,1],GOL.st,1.22);
    P([-9,-2,-6,-6,0,-7,5,-5,-1,-5,-3,-3],GOL.stL,0);
    P([-3,-5,0,-9,3,-5,.2,-1],o.mother?'#ffc666':GOL.crM,1.11);
    P([-1,-5,.1,-7.5,1,-4.9,-.3,-4],GOL.crL,0);
    P([-7,-1.4, 0,0, 7,-1.4, 6,3, 2,4.4, 0,3.3, -2,4.4, -6,3], '#15121a', 0);
    c.globalAlpha=1-R.close;P([-5.6,.2,-1.7,1,-2.7,2.9,-5,2],'#c4f0ff',0);
    P([-5.6,.2, -1.7,1, -2.7,2.9, -5,2], '#c4f0ff', 0);
    P([5.6,.2, 1.7,1, 2.7,2.9, 5,2], '#c4f0ff', 0);
    c.globalAlpha = 1;
  } else {
    c.fillStyle = '#15121a'; c.beginPath(); c.ellipse(-3.6, by + 1.6, 2.5, 2, 0, 0, TAU); c.ellipse(3.8, by + 1.6, 2.5, 2, 0, 0, TAU); c.fill(); c.globalAlpha = st; c.fillStyle = '#c4f0ff'; c.beginPath(); c.ellipse(-3.6, by + 1.6, 1.5, 1.1, 0, 0, TAU); c.ellipse(3.8, by + 1.6, 1.5, 1.1, 0, 0, TAU); c.fill(); c.globalAlpha = 1;
  }
  c.restore();

}
actors.shard=()=>{c.scale(7.08,7.08);drawShard(c,0,0,R)};
})();
(()=>{const paths=new Map(),tile=(k,x,y,w,h,fn)=>fn();
  const ink='#161421',gold='#ebb866',ivory='#ffedc2',white='#fffaf0',pairs=[-1,1];
  function p(d,fill,width=0,col=ink){
    let path=paths.get(d);
    if(!path){
      path=new Path2D(d);
      if(paths.size>=1750)paths.delete(paths.keys().next().value);
      paths.set(d,path)
    }
    if(fill){c.fillStyle=fill;c.fill(path)}
    if(width){c.lineWidth=width;c.strokeStyle=col;c.stroke(path)}
  }
  function oval(x,y,rx,ry,f,w=0,col=ink){
    c.beginPath();c.ellipse(x,y,rx,ry,0,0,PI*2);
    if(f){c.fillStyle=f;c.fill()}
    if(w){c.lineWidth=w;c.strokeStyle=col;c.stroke()}
  }
  function at(x,y,a=0,w=1,h=w){c.save();c.translate(x,y);if(a)c.rotate(a);if(w!==1||h!==1)c.scale(w,h)}
  function end(){c.restore()}
  function line(x,y,u,v,w,col=ink){
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=w;c.strokeStyle=col;c.stroke();
  }
  function gem(x,y,r,col,light=ivory){
    at(x,y,0,r*.1);
    p('M0 -13L9 0L0 13L-9 0Z',col,2.8);
    p('M0 -12L8 0L0 -3L-8 0Z',light);p('M0 12L8 0L0 -3Z','#1f16365c');end();
  }
  function shine(x,y,r,col=ivory){
    at(x,y,0,r*.1);p('M0 -12Q1 -1 9 0Q1 1 0 12Q-1 1 -9 0Q-1 -1 0 -12Z',col);end()
  }
  function glow(x,y,r,col,alpha=.5){
    if(!(r>0&&alpha>0))return;
    const grad=c.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,col);grad.addColorStop(1,'transparent');
    c.save();c.globalAlpha*=min(1,alpha);c.fillStyle=grad;c.fillRect(x-r,y-r,2*r,2*r);c.restore()
  }
 const night='#25243b',deep='#111322',grey='#485170',ice='#a9d4e7',scarlet='#b83036',fire='#ff6c37',amber='#ffba32',brass='#aa5730',plum='#79323f',blue='#53d5fc';
 // 晶母的主晶、侧晶与四条步足独立。
 actors.shardmom=()=>{c.scale(2.1,2.1);const o=R,t=1.18+R.clock;
   const {bite,cast}=o,d=sin(t*3);
   for(const s of pairs)for(let k=0;k<2;k++){
     const F=step(.5*((k+Number(s>0))%2),47);
     at(s*22+.5*F.x+6*s*R.fall,-30-k*8-6*F.up-9*R.stun+9*R.fall,-.014*F.x+s*(-.27*R.gape+.26*R.cast-.49*R.fall)+.175*F.lift,s*(k?.73:1),1);
     tile('step',-8,-27,68,68,()=>{
       p('M-6 -7L30 -23L46 -17L56 33L35 8L34 -4L6 16Z',grey,3);
       p('M0 -5L31 -20L43 -15L32 -11L3 2ZM43 -9L49 17L41 6Z',ice);
       gem(35,-11,9,blue)
     });end()
   }
   at(8*bite-5*cast-9*R.stun,-42+3*d-9*cast-5*R.up+4*bite-13*R.stun+13*R.fall-4*R.land,.037*R.m-.06*cast+.11*bite-.175*R.stun+.12*R.fall);
   for(const j of [-2,2,-1,1,0]){
     const i=abs(j);
     const lop=j===0?-1:Math.sign(j),lag=R.act==='death'?curve(.25+.073*i,.741+.086*i,R.f):0;
     at(j*12+lop*lag*10,-5+9*lag-6*cast,
        j*(.4+.105*cast+.025*sin(t*2))+(j?-.15*j:.53)*bite+.136*R.mv*sin(R.walk+j*.81)+.085*R.wave+
        lop*(1.65-i*.47)*lag-.21*R.stun,1-.14*i,1-i*.15+.09*cast);
     tile('ice',-27,-85,56,96,()=>{
       p('M0 -81L24 -53L18 -9L0 6L-19 -8L-24 -55Z','#3146ad',3);
       p('M0 -81L11 -48L0 -50L-23 -55Z',ice);
       p('M0 -81L23 -53L10 -48Z','#757fec');
       p('M-22 -53L-9 -46L-4 -6L-17 -15Z','#6bd8ff');
       p('M1 -50L11 -47L12 -20L0 -1Z','#567bf9');
       p('M-22 -55L-1 -77L-12 -54L-11 -27Z',white);
       p('M-7 -30L4 -39L-1 -26L-4 -19Z','#b4f9ff')
     });end()
   }
   tile('rock',-55,-40,112,74,()=>{
     p('M-51 -19L-32 -9L-21 -33L0 -23L23 -33L34 -7L51 -20L43 11L21 25L-8 29L-42 15Z',night,3);
     for(const s of pairs){at(0,0,0,s,1);p('M21 -30L31 -5L46 -15L37 1L17 10L12 -2Z',grey);p('M21 -28L26 -8L18 -13ZM29 4L42 -1L30 11L17 14Z',ice);end()}
     at(4,1,.35*R.m+.26*cast-.19*bite-.44*R.tip,1+.17*cast-.26*R.tip);
     gem(0,0,20,R.close>.86?'#612e37':fire);gem(0,0,12,R.close>.86?brass:amber);end()
   });
   glow(4,2,32+6*d,fire,(.6+.29*cast)*(1-R.tip));
   shine(4,0,(8+5*cast+4*bite)*(1-R.tip));
   for(const s of pairs){
     at(37*s,-4+6*R.tip,.17*s*sin(t*4)+.56*s*bite-.51*s*cast+.285*R.m-.69*s*R.tip,s,1);
     tile('claw',-5,-26,50,54,()=>{
       p('M-3 -3L15 -20L32 -17L39 4L25 -3L22 -8L13 1L24 20L4 15Z',grey,3);
       p('M0 -3L15 -19L30 -16L13 -13Z',ice);gem(8,2,7,amber)
     });end()
   }end()
 };
})();
(()=>{const part=(k,x,y,w,h,fn)=>fn();
 const cache=new Map(), ink='#20161a', plum='#3c2328', bone='#fff0ce', ochre='#b56c38',
   snow='#fff9de',red='#c33a25',fire='#ff7733',gold='#ffc359', sky='#8decdf',sin=Math.sin,cos=Math.cos;
 function p(d,col,w=0,line=ink){
   let a=cache.get(d);if(!a){a=new Path2D(d);cache.set(d,a)}
   if(col){c.fillStyle=col;c.fill(a)}
   if(w){c.strokeStyle=line;c.lineWidth=w;c.stroke(a)}
 }
 function at(x=0,y=0,a=0,w=1,h=w){
   c.save();c.translate(x,y);if(a)c.rotate(a);if(w!==1||h!==1)c.scale(w,h)
 }
 function out(){c.restore()}
 function start(s,w=1,h=w){at(0,0,0,(s.face||1)*w,h);c.lineJoin=c.lineCap='round'}
 function o(x,y,w,h,col,l=0,a=0){
   c.beginPath();c.ellipse(x,y,w,h,a,0,6.2831854);if(col){c.fillStyle=col;c.fill()}
   if(l){c.strokeStyle=ink;c.lineWidth=l;c.stroke()}
 }
 function horn(x,y,a,w,h,col='#caae7c'){
   at(x,y,a,w,h);
   p('M-5 1Q-4 -16 6 -25Q1 -15 5 0L0 3Z',col,1.8);
   p('M-3 -1Q-2 -14 4 -22Q-1 -9 0 -4Z',bone);
   p('M-5 0L0 -3L4 -2M-4 -6L0 -9L4 -8',null,1,'#63412a');out()
 }
 function pad(x,y,a,w,coat,dark,hoof=false){
   at(x,y,a,w,w);
   if(hoof){
     p('M-5 -9L4 -8L7 -3L8 0L-6 0L-7 -3Z',dark,1.7);
     p('M-5 -6L4 -6L6 -2L1 -3L-1 -1L-5 -2Z',coat);
     p('M2 -5L4 0',null,1.55);
   }else{
     p('M-6 -9L3 -9L4 -7Q11 -7 12 -2Q10 1 1 0L-6 -1Q-8 -3 -6 -9Z',coat,1.9);
     p('M-6 -6L-2 -3L6 -4L10 -1L-6 -1Z',dark);
     p('M1 -5L5 0L0 -1Z M6 -5L10 -1L6 0Z M10 -5L14 -2L11 -1Z',bone,.72)
   }out()
 }
 function paw(x,y,xx,yy,w,coat,dark,hi,hoof=false){
   const F=step(((x>0)=== (w>1.4))?.5:0,38),d=x>0?1:-1;
   x+=R.dx; y+=.74*R.dy;xx+=F.x+3*d*R.cast+(x>0?9:0)*R.bite+d*21*R.fall;
   yy-=11*F.up+9*R.stun*(x>0?1:0)+6*R.gape*(x>0?1:0)+9*R.fall;
   const a=Math.atan2(x-xx,yy-y-6),l=Math.hypot(x-xx,yy-y-6);
   at(x,y,a,w,l/25);
   p('M-7 -6Q4 -15 8 -5L9 5L6 4L6 13L4 11L5 25L-5 25L-4 16L-10 8L-8 8Q-13 0 -7 -6Z',coat,2.1);
   p('M-7 -7Q3 -11 7 -5L2 -5L5 -3L-4 0L-6 8Q-11 1 -7 -7Z',hi);
   p('M-8 4L-5 7L-1 4L-2 7L6 3L4 9L0 13L2 22L-4 24L-4 15Z',dark);out();
   pad(xx,yy,.22*F.lift-d*1.12*R.fall,w,coat,dark,hoof)
 }
 function pest(s,t){
   const st=s.st,run=st==='run'||st==='charge'||s.move,tail=st==='tail',dead=st==='dead';
   const k=0,bob=1.5*sin(t*2.9),D='#222821',M='#4b5639',H='#91a268',toxic='#d8ed60';
   const dx=R.dx=-5*R.cast+5*R.bite-8*R.stun-2*R.ease,
         dy=R.dy=4*R.cast-4*R.bite-7*R.stun+17*R.fall-4*R.land-3.7*R.up;
   start(s);
   at(-40+dx,-6+dy*.78,.085*sin(t*2.4)+.31*R.gait+.34*R.cast-.22*R.bite+.24*R.stun-.98*R.late+.14*R.land);
   p('M1 11Q-45 8 -41 -31L-35 -52L-27 -50Q-42 -7 4 -5Z',M,2.9);
   p('M-30 -42L-35 -40L-38 -48M-35 -36L-38 -36L-41 -40M-33 -27L-36 -25L-40 -26M-29 -17L-33 -14L-40 -14M-21 -12L-29 -6L-34 -5M-14 -8L-22 4M-8 -6L-14 8',null,1.9,H);
   at(-32,-48,.32+.17*sin(t*4)-.43*R.cast+.59*R.bite+.18*R.m-.58*R.tip);
   p('M-3 4L-8 -6L-3 -16L6 -20L11 -15L10 -9L3 -4L3 2Z',M,2.6);
   o(1,-12,2.3,max(.1,2.3*(1-.95*R.close)),toxic,1.1);
   at(9,-13,.22*R.wave+.23*R.gape,1+.48*R.wave+.18*R.cast-.94*R.tip,1);c.translate(-9,13);
   p('M9 -13L12 -16L19 -18L23 -23M19 -18L24 -19',null,1.7,red);out();out();out();
   paw(-21,-1,-17+k,40,1.3,D,ink,M,true);
   paw(23,-4,30-k,40,1.3,D,ink,M,true);
   at(dx,bob+dy,.047*R.m-.062*R.cast+.062*R.bite-.12*R.stun+.055*R.tip);
   part('pestBack'+M,-55,-46,103,76,()=>{
   p('M-52 -1Q-47 -30 -28 -31L-25 -36L-18 -31L-11 -39L-2 -36L5 -41L15 -34L26 -39L42 -23L37 10L24 21L11 21L1 25L-11 18L-18 22L-32 17L-48 15Z',M,3);
   p('M-43 -19L-21 -27L-11 -23L-1 -30L4 -25L14 -28L28 -32L32 -21L14 -12L11 -17L1 -13L-11 -15L-20 -11L-24 -17Z',H);
   p('M-45 -8L-27 -19L-15 -13L2 -20L13 -10L28 -21L24 3L-5 16L-12 11L-34 14Z',D);
   });
   for(let i=0;i<6;i++){
     at(-27+(i%3)*17+(i>2?6:0),i>2?5:-6,.025*sin(i+t*4),1,(1-.91*R.close)*(1+.27*R.cast));
     p('M-8 1Q-1 -10 8 -1Q0 7 -8 1Z',M,1.4);
     p('M-6 0Q0 -6 6 -1Q0 3 -6 0Z',R.gape>.26?fire:toxic);
     o(0,-1,1.55,2.2,D);out()
   }out();
   paw(-41,-4,-39-k,40,1.56,M,D,H,true);
   paw(16,-4,11+k,40,1.67,M,D,H,true);
   at(45+dx-3*R.cast+7*R.bite+5*R.tip,-12+bob+.83*dy-7*R.cast+4*R.bite+6*R.tip,
      .04*sin(t*2)+.065*R.roll-.23*R.cast+.16*R.bite-.24*R.stun+1.09*R.tip);
   part('pest'+H+(st==='breath'?1:dead?2:0),-48,-44,83,81,()=>{
   horn(-12,-14,-.48,1.24,1.18,'#a59778');horn(3,-14,.05,1.07,1.08,'#a59778');
   p('M-24 -24L-41 -22L-35 -12L-44 -12L-34 8L-37 15L-29 15L-24 25L-17 22L-10 33L0 21L7 20L11 5L9 -24Z',D,3.1);
   p('M-35 -19L-23 -18L-28 -14L-20 -8L-28 -8L-25 4L-36 -6L-29 -6Z M-32 4L-19 10L-21 17L-12 21L-11 27L-22 21L-26 13Z',H);
   p('M-24 -12L-20 -24L2 -27L15 -21L23 -3L22 5L31 13L27 23L18 26L7 22L1 14L-9 14L-19 5Z',bone,2.95);
   p('M-20 -20L-8 -23L-12 -16L-5 -13L-18 -9L-10 -5L-10 2L2 9L-1 12L-12 7L-19 -2Z M15 -17L21 -3L17 -3L17 5L9 7L12 0Z','#b7ad86');
   p('M-15 -8Q-4 -22 16 -11Q15 0 6 5Q-7 7 -15 -8Z',D,2);
   if(!dead){at(4,-7,0,1,(1-.973*R.close)*(1+.12*R.gape));c.translate(-4,7);
     o(4,-7,8.7,8.5,H);o(4,-7,7,6.9,R.gape>.16?fire:toxic);o(5,-7,2.15,7,D);o(.8,-10,2.5,2.1,snow);out();
   }
   p('M-1 8L6 6L12 16L5 12Z M14 6L19 7L17 14Z M-8 -17L-3 -22L6 -21L1 -19Z',M);
   p('M10 17L19 12L27 13L28 21L19 23L14 22Z','#837b60',1.6);
   o(18,17,2.15,3,D);o(25,16,1.55,2.3,D);
   });
   if(R.gape+R.bite>0){c.globalAlpha*=min(1,(R.gape+R.bite)*4);
     at(8,20,.28+.39*(R.gape+R.bite));
     p('M-3 -3L17 -8L20 -5L16 2L5 3Z',D,2);p('M5 -1L16 -5L13 -1Z',toxic);out()
   }
   out();out()
 }
actors.xg_fei=()=>{c.scale(3.25,3.25);c.translate(4,-26);c.scale(.62,.62);pest(R,1.2+R.clock)};
})();
(()=>{const tile=(k,x,y,w,h,fn)=>fn();
 const ink='#20151a',night='#170f16',cream='#fff1cf',ivory='#fff9ea',bone='#deb879',gold='#f5ad31',sun='#ffdd79',hot='#ff652c',blood='#b32126',rust='#7b2121',tongue='#f45b54';
 const paths=new Map(),tiles=new Map();
 let closeup=false,hit=false;
 const {min,max,sin,cos,PI,abs}=Math;
 function p(d,f,l=0,color=ink) {
   let k=paths.get(d); if(!k){k=new Path2D(d);paths.set(d,k)}
   if(f){c.fillStyle=hit&&(f===hot||f===gold||f===sun||f===tongue||f===blood||f===bone)?ivory:f;c.fill(k)}
   if(l){c.lineWidth=l;c.strokeStyle=color;c.stroke(k)}
 }
 const line=(d,f=ink,l=1.3)=>p(d,null,l,f);
 function e(x,y,w,h,f,l=0,a=0,col=ink){
   c.beginPath();c.ellipse(x,y,w,h,a,0,PI*2);
   if(f){c.fillStyle=hit&&(f===hot||f===gold||f===sun||f===tongue||f===blood||f===bone)?ivory:f;c.fill()}
   if(l){c.lineWidth=l;c.strokeStyle=col;c.stroke()}
 }
 function pin(x=0,y=0,r=0,w=1,h=w){
   c.save();c.translate(x,y);if(r)c.rotate(r);if(w!==1||h!==1)c.scale(w,h)
 }
 function un(){c.restore()}
 function eye(x,y,r,a=0,flame=false){
   pin(x,y,a,r,r*(1-.94*R.close));
   tile(flame?'irisSun':'irisEmber',-8,-5,16,11,()=>{
   p('M-6.3 -3Q-1 -3 5.2 -.6L6.4 -1Q4.8 2.9 .3 3.5Q-4 3.3 -6.3 -3Z',ink,.85);
   p('M-4.6 -1.9Q-.5 -1.7 4.7 -.1Q3.2 3 .3 2.5Q-3.6 2.4 -4.6 -1.9Z',flame?gold:'#f34522');
   p('M-2.7 -.95Q.1 -.8 3.25 -.05Q2.55 2.4 .5 2.1Q-2 1.6 -2.7 -.95Z',flame?cream:sun);
   p('M.6 -1.7L2.2 .2L1 2.5L.1 .1Z',night);
   e(-.46,-.38,.95,.76,ivory);});un()
 }
 function saber(x,y,a=0,w=1,h=1){
   pin(x,y,a,w,h);tile('saber',-5,-3,10,13,()=>{p('M-3 -1Q-1.5 6 2 8Q3 2.8 3 -1Z',cream,1.3);p('M-2.2 .1L1.8 .7L1.6 6Z',bone)});un()
 }
 function toe(x,y,k,a=0,w=1){
   pin(x,y,a,w);
   tile('toe'+k,-11,-9,26,17,()=>{
   p('M-7 -4L.7 -7L7 -3L11 3L6 3L5 5L.4 4L-2 5L-8 4Z',k,2);
   p('M-2 -3L.8 -5L2 -2L6 -2L5 1L1 .1L-1 .5L-5 2Z','#fff4af5c');
   p('M-7 4L-5 1L-2 1L0 5ZM1 4L3 .6L5 .7L7 5ZM6 .3L7 -2L9 -1L12 3Z',cream,1.2)});un()
 }
 function dragonFoot(x,y,back,phase,k,scale=1){
   const croc=k==='tuo', h=back?'#70211d':'#cb4230',dark=croc?'#273322':'#5a1b21',top=croc?back?'#34432d':'#688044':h;
   const F=step((x>0)===back?.5:0,R.brood?27:30),sgn=x>0?1:-1;
   const fold=sgn*R.fall,drift=(x>0?6:1)*R.bite+2*R.cast*sgn;
   const a=phase*.38+(back?-.17:.14)-F.x/16+.26*F.lift-1.16*fold-.48*R.gape*sgn;
   const toeAngle=.23*F.lift-.52*fold;
   // The planted toe and moving knee share an ankle. Solve backwards from its target.
   let rest=phase*.38+(back?-.17:.14),dx=x+F.x+drift+8*fold+scale*(-2.8*cos(rest)-14.5*sin(rest)),
       dy=y-6*F.up-(x>0?7:0)*R.gape-(back?3:4)*R.fall+scale*(-2.8*sin(rest)+14.5*cos(rest));
   pin(dx-scale*(-2.8*cos(a)-14.5*sin(a)),dy-scale*(-2.8*sin(a)+14.5*cos(a)),a,scale);
   tile('knee'+top,-14,-11,25,30,()=>{
   p('M-7 -7L4 -8Q8 -4 5 2L-.7 8L1 13L-6 15L-10 4L-8 1L-11 -3Z',top,2);
   p('M-8 3L-.4 -2L-3 7L.7 12L-4 15Z',dark);
   p('M-9 -.8L-5 -5L1 -5L-4 -2L-6 1Z',croc?'#92a65b':'#ef8652');
   });toe(-2.8,14.5,top,-a+toeAngle,.87);un()
 }
 function tuo(s,t){
   const brood=!!s.brood,a=sin(t*3),o=(brood?1.3:1.06)*R.gape+.2*R.bite+.18*R.tip;
   const dx=-3.6*R.cast+3.3*R.bite-4.5*R.stun-2*R.ease,
         dy=2.4*R.cast-(brood?2:5.8)*R.gape-4.6*R.stun+8*R.fall-1.6*R.land-1.7*R.up;
   pin();
   dragonFoot(-14,11,true,-a,'tuo',.76);dragonFoot(23,9,true,a,'tuo',.73);
   pin(-11+dx,7+.78*dy,a*.17+.32*R.gait+.22*R.cast-.33*R.bite+.35*R.stun-.45*R.late+.096*R.land);
   p('M6 -8L-6 -9L-13 -15L-13 -8L-22 -11L-20 -6L-34 -11Q-23 7 7 9Z',brood?'#503327':'#31482b',2.1);
   p('M-28 -7L-16 -3L-17 -6L-8 -3L-10 -11L-1 -5L1 -8L4 2L-10 3Z',brood?'#af834c':'#7d9253');un();
   pin(3+dx,5+.73*a+dy,.038*R.m+.06*R.cast+.09*R.bite-.097*R.stun+.055*R.tip,1,.86);
   pin(0,-2,-.116*R.gape-.155*R.tip,1,1+.17*R.cast-.22*R.tip);c.translate(0,2);
   p('M-26 -3L-27 -13L-21 -9L-20 -17L-11 -11L-12 -22L-3 -16L4 -25L9 -16L16 -22L23 -9L21 1Z',brood?'#493125':'#33402a',2.1);
   p('M-25 -9L-20 -.6L-18 -12L-14 -4L-9 -17L-2 -10L4 -21L7 -10L15 -18L16 -10L-.3 -6L-9 -.6Z',brood?'#a36d3c':'#717e43');un();
   p('M-27 3Q-13 -17 10 -14Q30 -14 39 4L29 11Q8 19 -12 12Z',brood?'#80592f':'#516337',2.2);
   p('M-20 5L-11 1L-5 -7L1 -1L9 -8L17 -2L23 -7L31 1Q11 11 -20 5Z',brood?'#3e261f':'#2c3524');
   p('M-19 -2Q-9 -14 13 -11L-1 -10L-9 -7L-5 -6L-13 -.5L-14 -5Z',brood?'#c49258':'#94a05c');
   p('M-15 7Q7 12 26 5L22 11Q3 16 -15 7Z',brood?'#d9ab6a':'#a69f5f');un();
   dragonFoot(-12,9,false,a,'tuo',.98);dragonFoot(16,9,false,-a,'tuo',1);
   pin(28+dx+R.bite*(brood?8:5)-3*R.cast+4*R.tip,.6-.7*a-o*4+dy+(brood?0:3)*R.bite+3*R.tip,
     -.04+.04*a+.055*R.m-.245*R.gape+(brood?.023:.13)*R.bite-.24*R.stun+.09*R.tip);
   if(o>.04){pin(-5,3,0,1,.2+.8*o);p('M-6 0L17 -2L20 14Q10 16 4 14L1 11L-3 12Z','#631c21',1.9);un()}
   pin(-2,7,.09+o*.46-.077*R.tip);
   p('M0 -4L30 -3Q38 1 27 7Q8 10 -3 5Z',brood?'#916139':'#747848',2.05);
   p('M2 -2L31 -2Q23 8 3 4Z','#501d20');p('M1 0L24 1L15 4Z',tongue);
   for(let j=0;j<4;j++) saber(9+j*5.6,4.3,3.15,.67,.69); un();
   tile(brood?'broodHead':'crocHead',-15,-21,55,42,()=>{
   p('M-9 -6L-11 -14L-4 -12L1 -17L6 -13L11 -14L16 -8L22 -6L27 -9L33 -6L36 .6L32 5L17 4L11 7L3 5L-7 11L-5 4L-12 2Z',brood?'#694328':'#45562d',2.25);
   p('M-9 -11L-.8 -7L4 -13L12 -11L16 -7L22 -4L15 -4L13 -2L3 -4L-1 1L-4 -5Z',brood?'#b17c49':'#849654');
   p('M-6 -9L9 -6L14 -3L19 -2L13 .1L5 3L-2 4L.1 1Z',brood?'#2d1e1b':'#232d22');
   p('M13 .5L22 -4L26 -4L29 -7L33 -5L34 0L27 -1L23 2Z',brood?'#b37b44':'#81994d');
   p('M4 3L11 4L15 2L32 1L30 4L17 4L11 6Z',brood?'#dab574':'#b6ac6e');
   e(30,-3,2,1.5,ink);eye(7,-4.4,1.25,-.02,true);
   line('M-.5 -10L6 -9L12 -6','#cebf68',1.72);
   saber(9,5,.15,.68,.78);saber(15,4,.2,.63,.52);saber(21,4,.17,.63,.68);saber(28,3,.1,.77,.93)});
   un();un()
 }
actors.xg_tuo=actors.t_tuozi=()=>{c.scale(3.06,3.06);c.translate(-8,-30);tuo(R,1.2+.21*R.wave+.054*R.clock)};
})();
khRigBank.wild={draw,meta};
})();
;
