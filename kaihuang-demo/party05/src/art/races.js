/* 青丘巫祝 · 织锦。两束尾毛从腰后发端，狐耳和鹿角分处内外。 */
const trialFox=(()=>{
 const ink='#251619', deep='#441f30', red='#ac3543', plum='#772338', coral='#e25b48', vermilion='#c33227',gold='#edbe5e',honey='#b86732', ivory='#fff7e6', white='#fffdf5', pearl='#e6ded6', grey='#b4a6ad',blush='#e89479', peach='#ffe5cd', jade='#82dcc6', pool='#328983';
 const path=new Map(),twopi=2*Math.PI;
 const ease=p=>p<=0?0:p>=1?1:p*p*(3-2*p);
 let c;
 function P(d,f,l=.92,s=ink){
  let p=path.get(d);if(!p){p=new Path2D(d);path.set(d,p)}
  if(f){c.fillStyle=f;c.fill(p)}
  if(l){c.strokeStyle=s;c.lineWidth=l;c.stroke(p)}
 }
 const T=(d,s,l=.54)=>P(d,null,l,s);
 function E(x,y,w,h,f,l=0,r=0,s=ink){
  c.beginPath();c.ellipse(x,y,w,h,r,0,twopi);
  if(f){c.fillStyle=f;c.fill()}if(l){c.strokeStyle=s;c.lineWidth=l;c.stroke()}
 }
 function start(x,y,a=0,sx=1,sy=sx){c.save();c.translate(x,y);if(a)c.rotate(a);c.scale(sx,sy)}
 function bell(x,y,r,a=0){
  start(x,y,a,r);
  E(0,0,1,1,gold,.35);P('M-.89 .15Q.3 .84 .94 -.38Q.85 .94 .02 .95Q-.68 .89 -.89 .15Z',honey,0);
  T('M-.76 .54Q0 .23 .82 .54M.06 .47L.06 .88',deep,.18);E(-.36,-.5,.37,.2,ivory,0,-.5);c.restore()
 }
 function tail(i,t,run,chant,ph){
  const w=Math.sin(t*2.1-i*.94)*.104, sw=Math.sin(ph-i*.62)*run;
  start(-4,-14.3,i===0?-.42+w+sw*.11+chant*.31:.28+w+sw*.11+chant*.21,i===0?.86:1,i===0?.88:1);
  P('M2 1Q-12 6 -21.5 1.5L-20.4 1C-30 -2 -30 -13.5 -25 -18.4Q-25.7 -13 -20.8 -14.9Q-14 -17.4 -9.8 -9L-13 -10C-8 -7 -11 -.4 2 1Z',i?ivory:pearl,1.04);
  P('M-26 -12Q-26 -4 -14 -.7L-15.4 -2Q-10.4 .9 -3 .9Q-13 1.7 -17.6 2.4L-17 1Q-27 -.4 -26 -12Z',i?'#d7c6c2':grey,0);
  P('M-25.5 -17.1Q-25.4 -12.6 -20.5 -14.5Q-16.4 -15.8 -13.2 -12.8L-17.7 -12.5L-15 -11.4Q-21 -11.3 -24.1 -6.8L-23.7 -10.2L-26.6 -8.5Q-27.7 -13 -25.5 -17.1Z',coral,0);
  P('M-25 -13.6Q-22.4 -11.9 -19.8 -13.3L-21 -12L-24 -11.4Z',ivory,0);
  T('M-17.6 -8.7Q-14.6 -8.6 -13.6 -5.4L-15.2 -6.4Q-15.4 -4 -13.7 -3',i?'#d8ab95':'#ba918b',.55);
  c.restore()
 }
 function ear(side,t,f){
  const tilt=(side===1?-.04:.08)*Math.sin(t*3.8)+Math.pow(Math.max(0,Math.sin(t*2.6+.48*side)),28)*.18;
  start(side===1?5.6:-6,-5.4,side*(.01+tilt-.08*f),side*.89,side===1?.87:1);
  P('M-3.7 1C-2.2 -5.8 2.6 -9.2 7.4 -12.9Q9.6 -3.4 4 3.2Z',white,1.12);
  P('M-1 -1.3Q1 -7 6 -10.1Q7.3 -4.8 3.7 -.6L3.7 -3.1L2.6 -.8L1.8 -2.7L.5 .5Z','#e78972',0);
  P('M5.8 -9.5L5.2 -6.2L1.4 -3.9Z',vermilion,0);c.restore()
 }
 function antler(side){
  start(side*3.05,-7.7,.025*side,side*.87,.89);
  const d='M0 1Q2 -2 1.1 -6.6L-.6 -12.2Q.1 -13.2 2.6 -9.3L2.8 -13.3L5.3 -18.1Q6.4 -18.2 5.9 -16.7L4.7 -12.2L4.7 -10.9Q7.8 -13.5 8 -12.7Q8.7 -11.3 4.1 -7.8L3.6 -3.6Q6.1 -5.9 7.2 -6Q8.9 -5.7 6.8 -4.1Q3.5 -1.5 2 2.3Z';
  P(d,'#e8ba70',1.03);
  P('M1.27 .08Q3.3 -5.8 .7 -10.3L2.98 -7.4L3.18 -11.9L4.98 -15.6Q3.7 -11.9 4.2 -10L6.7 -11.7L3.72 -8L3.1 -3.1Z',ivory,0);
  c.restore()
 }
 function eye(x,y,side,blink,cast){
  start(x,y,side===1?-.04:.025,side===1?-.76:1,1);
  if(blink){T('M-2.6 -.55Q-.2 1.65 2 .1',ink,.78);c.restore();return}
  c.scale(1,1-cast*.13);
  P('M-2.27 -1.15Q.57 -2.56 2 -1.26Q2.7 2.2 .2 2.6Q-2.76 2.57 -2.27 -1.15Z',white,0);
  const dx=side===1?-.51:.43;
  E(dx,0,1.94,2.7,ink);
  E(dx,.16,1.47,2.13,'#b63120');E(dx,1.02,1.27,1.06,'#f89033');
  E(dx,-.39,.81,1.95,ink);
  E(dx+.58*side,-1.29,.61,.67,white);
  E(dx-.62*side,1.17,.28,.33,ivory);
  P('M-3.72 -2.42L-2.21 -1.95L-2.68 -2.88Q-1.5 -2.19 -.18 -2.66Q1.1 -2.87 2.41 -1.41Q-.12 -2.53 -2.18 -.38Z',ink,0);
  T('M-2.6 -3.68Q-.5 -4.7 1.84 -3.71','#7b4d46',.72);c.restore()
 }
 function head(t,beat,run,ph,chant,blink){
  start(.75+chant*.96,-40.05+beat*.16,.045*Math.sin(t*1.9)+.029*run*Math.cos(ph)-chant*.052);
  ear(1,t,chant);ear(-1,t,chant);
  P('M-10 -2Q-9 -10 .1 -10.1C7 -10.7 11 -7.6 11.2 -.2C11.5 6.3 7.8 9.5 3.4 10.25C-1.5 10.2 -8.9 6.8 -9.4 1.3Z',peach,1.06);
  P('M-7 -5L8 -6.1L10 -1.9L8.5 -2.2L6.1 -5.1L.75 -3.6L1.85 -5.2L-3.5 -1.4Q-4 6 .79 9.2Q-3.1 8.27 -6.7 4Z','#ebb08f',0);
  eye(.05,1.35,-1,blink,chant);eye(7.64,1.01,1,blink,chant);
  E(-2.19,4.59,1.45,.77,'#f0a080',0,.2);E(9.05,4.06,.85,.52,'#efa07e');
  P('M-4.4 1.2L-1.9 3L-4.26 2.38ZM-4.8 2.9L-2.3 3.79L-4.07 3.91ZM10.54 1.27L9.09 2.79L10.39 2.44Z',vermilion,0);
  P('M3.67 -4.92L4.69 -2.5L3.69 -.64L2.72 -2.44Z',vermilion,0);
  T('M4.87 3.24L5.32 3.83L4.76 3.94','#bf704c',.38);
  if(chant>.68)E(4.51,6.04,1.1,.94,'#a63b32',.45);else T('M2.91 5.72Q4.73 7.03 6.27 5.42','#622f2c',.64);
  P('M-10 -4.15Q-8.34 -11 .58 -10.8Q8.8 -10.4 10.73 -4.58L9.98 -1.55L7.27 -4.89L7.83 -3.6L3.15 -6.01Q1.27 -4.78 -1.98 -4.12L-.56 -5.66Q-6.19 -1.47 -4.03 3.02L-5.78 1.66Q-7.79 6.2 -4.48 9.18Q-12 6 -10 -4.15Z',white,.82);
  P('M-8.93 -4L-.6 -7.2L-5.52 -3.58L-7 .26L-7.56 -1.1L-7.5 5.3Q-10 1.97 -8.93 -4Z',pearl,0);
  antler(-1);antler(1);
  P('M-10.68 -7.9Q-.46 -11.7 9.4 -8.7L10.2 -6.28Q.2 -8.22 -10.5 -5.1Z',plum,.89);
  T('M-9.64 -7.19Q-.16 -10.2 9.3 -7.68',gold,.7);
  P('M.04 -8.17L3.15 -11.9L6.12 -8.7L3.65 -4.81Z',gold,.7);
  P('M1.41 -8.45L3.24 -10.43L4.8 -8.55L3.6 -6.22Z','#c23135',0);
  P('M-2.92 -7.26L-5.17 -10.98L-7.06 -7.82L-9 -6.8L-7.06 -4.72Z',vermilion,.68);
  E(-7.56,-5.7,2.1,2.01,gold,.79);E(-7.57,-5.7,1.12,1.12,jade,.34);
  start(-7.64,-4.4,.1+Math.sin(t*3.1)*.13-.48*run-.36*chant);
  T('M0 0V6.1',ink,1.27);T('M0 0V6.1',red,.65);
  E(0,2.1,.98,1.08,jade,.43);bell(0,5.71,1.34);
  P('M0 6.7Q-1.43 8.96 -1.45 12L.5 10.84L1.74 11.3L.52 6.7Z',red,.57);c.restore();
  c.restore()
 }
 function boot(x,y,a,far) {
  start(x,y,a);
  P('M-1.8 -11L2.1 -11L2.3 -4.8L-1.5 -4Z',pearl,.94);
  P('M-2 -6.1L2.33 -6.4Q2.23 -3.12 4.12 -2.98Q6.28 -2.35 5 -.42Q1.62 .64 -2.28 -.28Z',far?deep:plum,.96);
  T('M-1.53 -4.7L1.74 -4.94M-1.46 -1.74L1 -1.72Q4.31 -1.44 4.02 -2.47',gold,.67);c.restore()
 }
 function robe(t,run,ph,chant){
  const flap=.08*Math.sin(t*2.1)+.07*run*Math.sin(ph+1)-.25*run-.12*chant;
  start(-5,-19,flap-.05);
  P('M2 -4Q1 9 -12.8 10.6L-9.5 11.6L-10 15.2Q.58 12.37 3.47 -1Z',red,.99);
  T('M-11 10.82Q-3.42 10.15 .07 2',gold,.74);
  c.restore();
  start(-.72,-18,.57*flap);
  P('M-5.51 -2Q-7.2 4 -11.45 10.28Q-5 12.54 -2.88 11.29Q5.44 14.69 12.72 11.45Q7.77 5.7 5.42 -2Z',red,1.11);
  P('M-2.77 -1.3Q-4.48 7.44 -8.26 10.77L-2.96 10.8Q-1.51 6.56 -1.71 4.47L-.86 10.71L3.93 11.84L2.81 -1.79Z',plum,0);
  P('M1.23 .11L-.31 10.54L8.14 11.5L4.62 -.75Z',ivory,.77);
  P('M2.7 2.11L.36 10.3L3.9 10.44Z',grey,0);
  P('M5.6 3.6L5.9 10.28L8.04 10.66Z',red,0);
  T('M-10.17 9.35Q-4.43 11.24 -1.62 10.05M7.93 10.51L10.55 10.07',gold,1);
  P('M-6.41 5.4L-5.22 7.19L-6.93 8.54L-7.46 6.88Z',gold,0);c.restore();
  P('M-6.4 -30.66L5.87 -32.2Q9 -28.49 5.89 -20.6L5.48 -18.59L-6.3 -18.17Q-4.53 -23.72 -7.97 -26.36Z',red,1);
  P('M-6.4 -30.13L3.09 -23.1L.37 -20.42L-6.6 -26.74Z',ivory,.52);
  P('M6.17 -30.23L7.67 -27.4L1.88 -20.32L-3 -20.72Z',ivory,.61);
  T('M6.32 -28.52L.78 -21.58',honey,.71);
  P('M-6.95 -21.67Q1.11 -20.91 6.29 -22.46L6.45 -18.36Q.04 -17 -6.92 -18.19Z',deep,.87);
  T('M-6.02 -19.61Q.12 -19.04 5.83 -20.21',gold,.92);
  start(3.62,-19.67,-.23+.13*Math.sin(t*3.1+run));
  T('M0 0L-.28 5.6',ink,1.27);T('M0 0L-.28 5.57',red,.64);E(-.18,5.79,1.65,1.59,jade,.74);E(-.25,5.86,.56,.48,deep);
  c.restore();E(3.11,-19.96,1.7,1.7,gold,.72);E(3.18,-19.94,.78,.82,vermilion);
 }
 function sleeve(x,y,u,v,near,chant){
  const len=Math.hypot(u-x,v-y), rot=Math.atan2(v-y,u-x);
  start(x,y,rot,len/14,1);
  P('M-2.8 .4Q-2.54 -4.27 2 -3.53L13 -2.6Q14 2.27 11.66 7.84Q6.48 9.4 2.03 4.77Q-2.94 3.47 -2.8 .4Z',near?red:plum,1.03);
  P('M-1.75 2Q.35 3.14 4.38 .28L3.4 2.7L8.7 1.58L6.87 5.2L10.1 3.67L10.64 7.23Q5.24 8.56 2.13 4.24Z',near?plum:deep,0);
  P('M9.7 -2.9L13.07 -3.19Q14.87 2.26 11.91 8.33L8.44 8Q10.81 2.47 9.7 -2.9Z',ivory,.79);
  T('M8.02 -2.3Q9.04 2.32 7.03 6.69',gold,.85);
  if(near){P('M2.36 -2.54L4.67 -.48L2.17 1.11L.29 -.76Z',gold,0);E(2.37,-.58,.67,.66,plum)}
  c.restore(); E(u,v,2.76,2.36,near?deep:plum,.88,rot);
  E(u+.44,v-.26,1.29,1.09,near?vermilion:gold,0,rot);
  if(near)E(u+.17,v-.57,.51,.31,ivory)
 }
 return function drawFox(ctx,x,y,L,o){
  const prev=c;c=ctx;
  const s=o.s||1,t=o.t||0,dir=o.dir||1,m=o.mv||0,ph=o.ph||0,p=o.act?.k==='cast'?o.act.p:0;
  const chant=ease(p/.22)*(1-ease((p-.8)/.2)),release=ease((p-.62)/.2),orb=p&&p<.62?ease(p/.6):0, burst=p>.62?Math.sin(release*Math.PI):0;
  const beat=Math.sin(t*2.1+8)*.49*(1-m)-Math.abs(Math.sin(ph))*1.22*m;
  const stride=Math.sin(ph)*m, blink=!o.portrait&&(t*.37+1.625)%1>.955;
  const last=FIG.h.swapBrush(ctx);
  start(x,y,0,s*dir,s);c.lineJoin=c.lineCap='round';
  try{
   if(!o.noShadow)E(0,.86,11.3,2.53,'rgba(0,0,0,.38)');
   if(chant>.02)FIG.h.castRing('talisman',chant,t,6.9,o.riding);
   if(!o.riding)boot(-4.43-7.2*stride,-3.55*Math.max(0,-Math.cos(ph))*m,-.19*stride,true);
   boot(3.86+7.2*stride,(o.riding?-3:0)-3.55*Math.max(0,Math.cos(ph))*m,.22*stride,false);
   start(.4+burst*1.3,-15+beat,.067*m-.06*chant+.175*burst-(o.hit||0)*.21);
   c.translate(0,15);
   tail(0,t,m,chant,ph);tail(1,t,m,chant,ph);
   start(-5.23,-37,.18*Math.sin(t*2.6)-.41*m-.16*chant);
   P('M-4 -8C-12 -5 -3 4 -12 15L-8 14Q-10.3 20 -12 21Q-1 20.32 1.91 9L4.03 -4Z',white,1.17);
   P('M-6 -2Q-2.62 10 -9.21 13.56L-6.1 12.21L-9.9 19.69Q-4.27 17.28 .63 7.8L-2.09 -3Z',pearl,0);T('M-3.4 5.9Q-3.8 12.6 -6.89 15.1',grey,.49);c.restore();
   const handX=14+Math.sin(ph)*m*1.31+chant*2.5+burst*1.3,handY=-22.4-Math.cos(ph)*m-chant*6.9+beat;
   const sig=[-6.04-3.42*m+2.76*stride+chant*12.6+burst*3.07,-15.92-chant*10.95-2.51*m];
   start(handX,handY,.125+.031*Math.sin(t*2.4)+.17*chant+.22*burst+.07*m*Math.sin(ph));
   WEAR.weaponOnly(c,0,0,L.G.wp.id,'priest','star',.94,0,t,chant);c.restore();
   sleeve(4.31,-28.62,handX,handY,false,chant);
   robe(t,m,ph,chant);head(t,beat,m,ph,chant,blink);
   sleeve(-5,-27.56,sig[0],sig[1],true,chant);
   if(p)FIG.h.castFx('talisman',sig,orb,release,t,1);
   c.restore()
  }finally{c.restore();FIG.h.swapBrush(last);c=prev}
 };
})();

/* 矮人圣骑士 · 银翼套装试样。角色坐标的原点在两脚之间。 */
const trialDwarf = (() => {
  const ink='#201513', shadow='#324369', blue='#5772aa', steel='#91acd8', sky='#d5edff', milk='#fff8e3', sun='#f2be53', darkGold='#aa602d', pearl='#fff4a8', frost='#94e4ff', orange='#bc5022', toast='#83331d', copper='#ef8735', blush='#e0855d',skin='#f4be8d';
  const paths = new Map(), TAU=Math.PI*2;
  let c;
  function block(d,fill,lw=1.08,line=ink){
    let a=paths.get(d);if(!a){a=new Path2D(d);paths.set(d,a)}
    if(fill){c.fillStyle=fill;c.fill(a)}
    if(lw){c.strokeStyle=line;c.lineWidth=lw;c.stroke(a)}
  }
  function egg(x,y,w,h,f,lw=0,rot=0,line=ink){
    c.beginPath();c.ellipse(x,y,w,h,rot,0,TAU);
    if(f){c.fillStyle=f;c.fill()}
    if(lw){c.strokeStyle=line;c.lineWidth=lw;c.stroke()}
  }
  function pin(x,y,ang=0,w=1,h=w){c.save();c.translate(x,y);if(ang)c.rotate(ang);if(w!==1||h!==1)c.scale(w,h)}
  function bar(pts,col,w){
    c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
    c.strokeStyle=col;c.lineWidth=w;c.stroke()
  }
  function wing(x,y,a,flip,sc){
    pin(x,y,a,flip*sc,sc);
    block('M0 2C-3.8 2 -7 0 -9 -3L-6.7 -2.8Q-10 -5 -11 -8L-6 -6Q-8 -9 -8.5 -12Q-1.4 -9.6 1 .2Z',milk,1.12);
    block('M.4 1.5L-7.2 -9.3L-4 -3.9L-8 -6Q-4.5 -2.1 -2.2 -1.5L-6.6 -2.1Q-4.4 .5 .4 1.5Z','#b7c5d7',0);
    block('M-2.3 -.7Q-4.2 -2.2 -5.5 -4.9',null,.52,'#7f91b4');
    c.restore()
  }
  function braid(x,y,a,flip,sc){
    pin(x,y,a,flip*sc,sc);
    block('M-2.6 -2Q-3 0 -2.2 1.2Q-3.5 3 -1.4 4.9L-1 6Q-2.3 7.5 -.8 9.7L-.1 8.8L.5 10.6Q3.2 8.9 1.1 5.6Q2.8 3 2 1Q3.6 -.2 2.6 -2Z',orange,1);
    block('M-2.4 .1L1.7 2.6M1.7 .8L-1.9 3.5M-1.9 2.8L.7 4.8',null,.8,toast);
    block('M-.6 3L1.7 1.4L1.7 2.6ZM-.6 7L.9 7.4L.6 9ZM-1.8 .6L-2.1 -.4L.2 1.2Z',copper,0);
    block('M-2 4L1.8 4.1L1.5 6.4L-1.8 6.2Z',sun,.82);
    block('M-1.6 4.5L-.2 4.5L.2 5.9L-1 5.9Z',pearl,0);
    c.restore()
  }
  function eye(x,y,far,blink,mood){
    pin(x,y,0,far?.79:1,1);
    if(blink){block('M-2 .5Q-.4 -.6 1.8 .4',null,.87);c.restore();return}
    c.translate(0,.38*mood);c.scale(1,1-.12*mood);
    block('M-2.3 -1.4Q-.2 -2.1 2 -1Q2.7 2.9 .1 3Q-2.3 3 -2.3 -1.4Z',milk,0);
    egg(.43,.53,1.68,2.41,ink);egg(.48,.84,1.2,1.77,'#9f5325');egg(.54,.14,1.14,1.6,'#27110e');
    egg(.93,2.02,.49,.22,'#ffd369',0,-.51);egg(.24,-.6,.5,.62,'#fff');
    block('M-3.05 -1.82Q-.4 -2.42 2.1 -1.19L2.22 -.21Q.54 -1.3 -1.84 -.85Z',ink,0);
    c.restore();
  }
  function head(t,blink,mood,q,wind,hit){
    pin(.72,-41.15+hit*.35,.012-mood*.082+q*.05);
    wing(10,-6.4,.04,-1,.71);
    block('M-9 -7C-4 -12 8 -10 10.4 -6Q14 -3 12.1 4.8L6 10.1L-6 8.6L-11 1Z',skin,1.36);
    block('M-10 -4L10 -5L11 -3L6 -3.4L7 -1.4L1 -3L-4 -.9L-4.2 3.3L-7 5.5L-10 1Z','#ce7d51',0);
    block('M-9.8 3Q-13.5 -2 -16.1 1Q-16.5 5 -11.7 6.2L-7.7 7.2Z',skin,1.1);
    block('M-14 2.1Q-11.2 .9 -11.1 4.5L-12.9 3.7Z',blush,0);
    egg(-13.4,5.8,1.27,1.46,sun,.7);
    block('M-11.9 .6Q-14.2 -2.1 -13.5 -6.8L-15 -7.4L-11.8 -7.9Q-10.1 -10 -6.8 -10.4L-7.3 -12.2Q-2.9 -12.3 .2 -11L-.3 -12.5Q7.7 -12.2 9.6 -8.5L12.4 -8.1L11.3 -7L13.5 -5.6L9.9 -4.4L7.2 -4.7L9.6 -2.8Q5.9 -2.8 .2 -5Q-.4 -3 -4.8 -2.4L-4.1 -4.8Q-6.7 -3.7 -7.9 2.6L-9 .6L-9.6 5L-12.3 3.3Z',orange,1.14);
    block('M-11 -6Q-8.7 -10.7 -2.9 -10.3L-4.9 -11L1.4 -10L1 -11L6.7 -9.5L-3.2 -8.1ZM-11.5 -.5L-9 -4.2L-11.8 -3.8Z',copper,0);
    block('M-7 3.3L-3.5 -1.8L-6.9 -.1Z',toast,0);
    // 颊红在眼睛下缘，鼻子稍向前探。
    egg(-3.4,3.45,2.59,1.12,'#e78757');
    block('M-5.04 3.89L-4.08 2.84M-3.58 4.09L-2.58 2.91',null,.41,'#c96745');
    eye(1.48,.72,0,blink,mood);eye(9.3,.62,1,blink,mood);
    pin(0,-.32+.33*mood,.036*mood);
    block('M-4 -1.4Q-1.8 -4.1 1 -2.8L4.9 -1.1L4.35 .5L.5 -.95L-3.2 -.79L-1.95 -1.63Z',toast,.68);
    block('M7 -1.1L10 -3.34Q11.2 -3.56 12.7 -1.77L11.3 -1.8L12.2 -1.05L10 -1.11L7.45 .45Z',toast,.68);
    block('M-1.7 -2.56Q-.1 -3.28 2.8 -1.4L-.37 -2Z M8.4 -1.7L10.7 -2.96L11.2 -2.47Z',copper,0);
    c.restore();
    // 胡须分成两束，摇摆由步态和转身带动。
    braid(8.36,10.4,-.12+wind*.07,-1,.86);
    braid(-1.89,11.8,.15+wind*.1,1,.97);
    block('M-10.7 .9Q-5 7 2 5L10 5L12.3 3.8Q13.8 8.5 10.4 13L8.7 11.5L5 16.6L3 14.5L1 16L-1.6 13L-4.1 14.7L-5.7 11.7L-9.8 12.2L-8.4 10Q-11.9 7.6 -10.7 .9Z',orange,1.18);
    block('M-9.7 3Q-6.6 8 -3.4 9.1L-5.7 8.2L-2.4 11.8L-6.3 10.2L-5.1 12.2L-8.2 9.1Z M4.2 8.3L4.7 15L1.2 11.6Z M9.3 7.3L10.6 11L8.6 10.2Z',toast,0);
    block('M-2.9 10.4L2.4 12.2L1.6 14.35Z M6.3 10.1L8.7 10.3L6.05 13.28Z',copper,0);
    if(mood>.62){egg(5.8,8.7,2.73,1.97,ink);egg(5.47,9.5,1.78,.84,blush)}
    else block('M2.1 8.3Q5.3 9.6 8.5 7.47Q7.52 10.47 4.5 10L3.4 9.6Z',ink,0);
    block('M6.2 5.75Q8.4 2.67 12.4 6.62Q14.5 7.9 15.1 5.62Q15.5 11 10.7 9L6 7.15Q4.8 9.4 1.4 9.61Q-3.57 9.92 -6 5.2Q-3.4 7.38 -1.4 5.9Q2.5 3 6.2 5.75Z',orange,.9);
    block('M-3.2 7.15Q-1.33 7.8 1.6 5.67L3 5.98L1.21 7.2L2.83 6.7Q-.88 9 -3.2 7.15Z M9.35 5.6Q11.87 7.36 13.29 7.58Q12.4 8.61 9.35 5.6Z',copper,0);
    block('M3.74 4.3Q3.7 2.2 6.99 2.2Q10.65 2.17 10.1 4.77Q9.57 7.15 6 6.69Q3 6.29 3.74 4.3Z','#ef8f5c',.89);
    block('M3.9 4.44Q4.4 2.1 8.1 2.72L9.22 3.54L6.26 3.6Z','#ffca90',0);egg(7.67,3.23,.78,.43,'#fff5ce');
    wing(-10.65,-6.25,-.12+.04*wind,1,.92);
    block('M-12 -7Q-3 -10.1 3.7 -8.9L2.5 -12.5L5.8 -10.2L7.2 -14.4L9 -10.5L11.2 -12.1L11.1 -8.3L12.9 -7.7L12.6 -4.9Q1.1 -7.45 -12.8 -3.3Z',steel,1.15);
    block('M-11.3 -6.39Q-4 -8.56 2.6 -8L2 -7.42L-11.76 -5.65Z M6.4 -8.5L7.25 -12L8.1 -8.8Z M11.67 -7L12.54 -6.95L12.25 -6.1Z',sky,0);
    block('M-11.82 -5L-3.5 -6.63L3.17 -6.95L-12.15 -4.21Z',blue,0);
    egg(-11.8,-5.65,2.52,2.52,sun,.91);egg(-11.6,-5.48,1.06,1.2,blue,.56);
    block('M6.8 -11L9.93 -7.74L7.14 -3.9L3.91 -7.15Z',sun,.86);
    block('M6.78 -9.72L8.67 -7.68L7 -5.18L5.35 -7.27Z',frost,.48);
    block('M5.5 -7.33L6.63 -9.32L7 -7.72Z','#fff',0);
    c.restore()
  }
  function shoe(xx,yy,ang,far){
    const a=far?blue:steel,b=far?steel:sky;
    pin(xx,yy,ang);
    block('M-4.55 -9.85L2.33 -9.63L2.95 -5.54Q6.92 -5.75 7.74 -2.75L7.32 -.54Q4.61 .74 2.24 .32L-3.72 .09L-4.97 -.68L-5.61 -3.16Z',shadow,1.28);
    block('M-4.37 -5.33L2.73 -7L3.91 -5.19Q7.14 -5.06 7.29 -2.44Q4.22 -1.03 1.13 -1.83L-5.27 -2.57Z',a,.83);
    block('M1 -2.2L1.7 -4.7L3.1 -4.97L2.8 -4.27L1.95 -2.3Z M3.19 -4.66Q5.9 -4.97 6.42 -3.3L4.01 -3.82Z',b,0);
    block('M-5.77 -9.24L1.7 -10.87L3.1 -8.32L2.39 -6.64L.37 -4.65L-4.85 -5.52Z',a,.99);
    block('M-4.68 -9.49L-2 -8.16L-2.32 -6.1L-4.41 -6.32Z',blue,0);
    block('M-4.23 -9.01L1.32 -10L2.04 -9.1L.22 -8.31Z',b,0);
    egg(.69,-7.14,.84,.84,sun,.46);
    block('M-4.21 -5.13L.67 -4.26L.43 -3.5L-4.31 -4.16Z',frost,0);
    c.restore()
  }
  function shoulder(x,y,far=0){
    pin(x,y,far?.31:-.31,far?-.93:1.13,far?.93:1.15);
    block('M-8.41 1.2Q-6.98 -6.56 .01 -6.38Q6.04 -6.07 6.89 -.93L1.2 3.9L-5.22 4.51Z',steel,1.29);
    block('M-7.53 .86Q-5.72 -2.28 -.56 -2.27L2.48 -.24L.27 2.48L-4.95 3.36Z',blue,0);
    block('M-5.97 -1.85Q-3.3 -6.9 2 -5.29L4.31 -3.78L.51 -4.51L1.4 -3.76Q-2.55 -4.14 -5.97 -1.85Z',sky,0);
    block('M-8.31 1.1L-4.51 2.56Q.04 2.5 6.56 -1.53L7.08 .14Q.28 5.31 -5 4.9L-8.37 2.95Z',sun,.86);
    egg(-4.2,.12,.85,.81,frost,.43);egg(3.11,-2.19,.77,.71,frost,.43);
    c.restore()
  }
  function cuirass(){
    block('M-10.77 -29.44Q-1.84 -34.05 11.29 -30.43L13.11 -23L10.11 -13.34L-9.25 -12.85L-13.66 -20.95Z',blue,1.43);
    block('M-11.07 -27L-7.97 -30.87L12 -28.25Q13.14 -19.82 4.21 -16.47L-8.93 -20.42Z',steel,1.11);
    block('M-7.56 -23.06L4.49 -19.98L11.58 -24.62L11 -21.73L4.11 -17.5L-8.33 -21.41Z',shadow,0);
    block('M-11.21 -13.53L-10.65 -17.51L10.25 -17.16L10.55 -13.56L-2.01 -11.75Z','#503034',1.16);
    block('M-11.43 -14.21L-4.09 -13.38L-6.56 -7.18L-14 -9Z M7.48 -13.64L11.54 -14.81L14.37 -9.2L9.27 -7Z',blue,.95);
    block('M-11.46 -10.85L-6.71 -9.09M9.63 -8.64L13.15 -10.34',null,.9,frost);
    block('M-5.47 -14.49L8.3 -13.45L8.25 -8.86L3.15 -6.15L-4.66 -8.47Z',shadow,1);
    block('M-4 -14L7.24 -13.54L6.88 -9.51L3.02 -7.72L-3 -9.47Z',steel,.52);
    block('M-2.88 -13.61L2.61 -12.17L2.81 -8.42L-2.75 -9.91Z',blue,0);
    block('M-3.41 -10.77L3.33 -8.97L6.93 -10.8',null,.93,frost);
    block('M-8 -20L-7.61 -18.31L-.01 -17.53Z M6.71 -18.42L9.95 -21.31L9.81 -19.84Z',sky,0);
    block('M-1.44 -24.39L4.27 -22.14L6.9 -24.48L4.17 -20.97Z',frost,0);
    block('M1.38 -14.63L3.05 -18.42L6.3 -14.15L4 -10.77Z',sun,.86);
    block('M2.72 -14.58L3.3 -16.43L4.93 -14.16L3.94 -12.8Z',frost,.5);
  }
  function disc(xx,yy,ang){
    pin(xx,yy,ang,.87,1);
    egg(0,0,11.76,11.66,shadow,1.43);
    egg(.86,-.21,10.86,11.17,sun,1.14);
    block('M-9.36 -1.5Q-7.62 -10.53 1.95 -10.91L6.45 -9.38Q-.06 -9.89 -5.98 -4.84Z',pearl,0);
    block('M-6.45 7.15Q.61 11.12 10.71 4.22Q4.16 15.47 -6.45 7.15Z',darkGold,0);
    egg(1.01,-.19,8.35,8.55,blue,.95);
    egg(1.31,-.25,7.09,7.29,shadow,.56,0,sky);
    pin(1.47,-.26,.06);
    for(let i=0;i<4;i++){
      block('M.6 -1.82L4.77 -4.91L2.17 -.28Z',pearl,.52);
      block('M0 -7.78L2.22 -1.32L-2.12 -1.37Z',sun,.68);
      block('M0 -6.61L.02 -3.39L1 -2.32Z',pearl,0);
      c.rotate(Math.PI/2)
    }
    egg(0,0,3.61,3.68,sun,.85);egg(.21,.09,2.5,2.65,'#59acdc',.7);egg(.53,-.54,1.55,1.9,frost);egg(-.18,-1.1,.77,.8,milk);
    c.restore();
    for(let i=0;i<4;i++){const a=(i+.5)*Math.PI*.5;egg(.96+9.61*Math.cos(a),-.18+9.77*Math.sin(a),.67,.7,milk,.47)}
    c.restore()
  }
  function mitten(x,y,a){
    pin(x,y,a);
    block('M-4.28 -2.8Q-1.43 -5.36 2.13 -3.7L3.98 -1.55L3.27 2.68L.17 3.82L-4.91 .65Z',steel,1.15);
    block('M-4.24 -.14L-.37 1.12L3.21 -.13L2.61 2.03L-.29 3.2Z',blue,0);
    block('M-.21 -2.47L2.26 -2.74L2.68 -1.4Z',sky,0);
    block('M-3.31 -2.47Q-1.35 -5.56 .07 -3.29L.9 -.84L-2 .1Z',steel,.89);
    c.restore()
  }
  function halo(t,wind){
    pin(1,-58.65+.58*Math.sin(2.1*t+1.3),-.122+wind*.045);
    egg(0,0,9.72,2.15,null,2.46,0,ink);egg(0,0,9.72,2.15,null,1.36,0,pearl);
    block('M7.42 -2.13L8 -.78L9.6 -.18L7.85 .32L7.36 1.76L6.88 .34L5.33 -.12L6.86 -.67Z',milk,0);
    c.restore()
  }
  function ease(k){k=Math.max(0,Math.min(1,k));return k*k*(3-2*k)}
  function fx(name,...args){if(FIG.h[name]){const old=FIG.h.swapBrush(c);try{FIG.h[name](...args)}finally{FIG.h.swapBrush(old)}}}
  return function trialDwarf(ctx,x,y,L,o){
    const old=c;c=ctx;
    const t=o.t||0,mv=o.mv||0,ph=o.ph||0,act=o.act?.k||'',p=o.act?.p||0,dir=o.dir||1,S=o.s||1,hit=o.hit||0;
    const slash=act==='slash',cast=act==='cast'?ease(p/.22)*(1-ease((p-.8)/.2)):0;
    const windup=slash?ease(p/.32)*(1-ease((p-.32)/.2)):0,drop=slash?ease((p-.32)/.2)*(1-ease((p-.52)/.48)):0;
    const stride=Math.sin(ph)*mv,step=Math.cos(ph)*mv,bob=Math.sin(t*2.1+(L.seed||0))*.37*(1-mv)-Math.abs(step)*1.16+windup*.5+drop*1.17;
    const lean=.05*mv+drop*.14-windup*.11-hit*.22-cast*.042,wind=mv*.42+windup+drop*.5+cast*.6;
    const swing=Math.sin(t*2.18)*.55,dx=drop*3.88;
    const guardX=-17.44+stride*2.4-2*windup+drop*4+cast*2,guardY=-15.68+swing-2.1*windup-1.9*drop-4*cast;
    const handX=17.4+stride*.85+2.49*windup+drop*4.2+cast*1.6+4.28*windup*(1-windup),
          handY=-20.53+.6*swing-17.42*windup-drop*4.82-13*cast-8*windup*(1-windup);
    const ang=.365+.022*swing+.104*stride-windup*.72+drop*1.64-cast*.24;
    pin(x,y,0,dir*S,S);c.lineJoin=c.lineCap='round';
    try{
      if(!o.noShadow)egg(.54,.46,19.1,4.18,'rgba(0,0,0,.38)');
      if(cast>.02)fx('castRing','holy',cast,t,12,o.riding);
      // 重心从后脚移到前脚，持盾手随步态反向摆动。
      pin(dx,bob); c.translate(0,-13);c.rotate(lean);c.translate(0,13);
      pin(-5,-27,.21+wind*.18+swing*.053);
      block('M-6 -2Q-19 3 -26 16L-21 15.1L-24 19.6Q-10 17.8 4 18L14 .11Z',milk,1.2);
      block('M-5 -1L-22 17L-17.6 16L-20 18.8L-5.6 16L2.81 10L.06 17.5L5 17Z','#afafc6',0);
      block('M-22.51 12.84Q-12.82 7.16 -.5 -.25',null,1.13,sun);c.restore();
      c.restore();
      for(const f of [1,-1]){
        if(o.riding&&f===-1)continue;
        const xx=o.riding?5:f===1?9.15:-9.85,run=f*stride,up=Math.max(0,step*f);
        const d=xx+6.32*run+f*drop*1.75,yy=(o.riding?-2:0)-3.97*up,hip=xx*.73+dx;
        bar([hip,-14+bob,d+1.52,-8+yy,d,-5+yy],ink,8.84);
        bar([hip,-14+bob,d+1.52,-8+yy,d,-5+yy],shadow,6.57);
        shoe(d,yy,up*.34*(-.1-run),f===1);
      }
      pin(dx,bob);c.translate(0,-13);c.rotate(lean);c.translate(0,13);
      const elbowX=13.38+windup*4.69+drop*1.97+8*windup*(1-windup)+3.5*cast,elbowY=-19.28-10.32*windup-3.13*drop-6.52*cast;
      bar([9,-28,elbowX,elbowY,handX,handY],ink,8.17);
      bar([9,-28,elbowX,elbowY,handX,handY],blue,5.92);
      egg(elbowX,elbowY,2.98,2.74,steel,.72);
      shoulder(10.81,-27.96,1);
      WEAR.weaponOnly(c,handX,handY,L.G.wp.id,'paladin','seal',.97,ang);
      mitten(handX,handY,ang*.5);
      cuirass();shoulder(-11.04,-28.79);
      bar([-10,-25,guardX-.54,guardY],ink,7.31);
      bar([-10,-25,guardX-.54,guardY],blue,5.26);
      pin(-10,-25,Math.atan2(guardY+25,guardX+9.46)-2.24);
      block('M-1.36 .8L2.68 2.6L1.59 4.88L-2.18 3.07Z',steel,.82);c.restore()
      head(t,!o.portrait&&((t*.37+1.105)%1>.955),Math.max(windup,drop,cast),drop,wind,hit);
      halo(t,wind);
      disc(guardX,guardY,-.18+stride*.05+drop*.28);
      if(slash){const trail=p<=.52?drop:1-ease((p-.52)/.48)*2.2;if(trail>.02)fx('slashFx','holy',[8,-28],12.5,trail,p,2)}
      if(act==='cast')fx('castFx','holy',[handX+1.5,handY-9.2],p<.62?ease(p/.6):0,ease((p-.62)/.2),t,2);
      c.restore()
    }finally{c.restore();c=old}
  }
})();

