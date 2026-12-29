// 旧版首领原画，保留 05 矢量关节与层次。独立采样器仅改变局部姿态，没有角色状态或游戏时钟依赖。
(()=>{
'use strict';
const PI=Math.PI,T=2*PI,{sin,cos,max,min,abs}=Math;
const fade=(a,b,v)=>{const t=max(0,min(1,(v-a)/(b-a)));return t*t*(3-2*t)};
const blend=(x,y,t)=>x+(y-x)*t;
let A;
const metrics={
 badger:[1.79,0,-2,[14,-108],[132,-49],.256,'赤腕白鬃神猿'],
 golem:[1.78,0,0,[7,-150],[96,-20],.245,'星骸巨像'],
 qinpi:[1.70,0,0,[51,-88],[93,-11],1.1,'灰翎钩喙巨鹗'],
 gu:[1.62,0,0,[50,-88],[103,-105],1.1,'金翅赤冠鵕鸟'],
 jiuying:[1.16,0,-2,[-9,-158],[177,-64],.348,'九首水火蛇'],
 yayu:[1.32,0,-1,[74,-88],[152,-60],.338,'赤鬃龙首兽'],
 kui:[1.77,0,-1,[54,-96],[27,-8],.302,'独足雷鼓兽'],
 daxie:[1.18,0,-2,[0,-110],[181,-56],.206,'八足巨螯蟹'],
 kun:[1.20,0,0,[104,-100],[157,-58],.895,'玄鳍巨鲲'],
 tg_longchi:[1.36,0,0,[85,-80],[134,-23],.31,'鳞甲龙螭'],
 tg_jiufeng:[1.38,0,0,[0,-88],[165,-76],1.08,'九首人面凤']
};
const meta=Object.fromEntries(Object.entries(metrics).map(([id,[k,x,y,h,b,stride,type]])=>[id,{head:h.map((v,i)=>+(k*(v+(i?y:x))).toFixed(2)),hit:b.map((v,i)=>+(k*(v+(i?y:x))).toFixed(2)),stride,type}]));
function frame(id,action,p,g){
 const idle=action==='idle',moving=action==='move',mv=moving?g:0,hit=action==='attack',down=action==='death',phi=p===1?0:T*p;
 const wave=(start,rise,hold,end)=>fade(start,rise,p)-fade(hold,end,p);
 const wind=hit?wave(.01,.36,.4,.575):0,lunge=hit?wave(.4,.6,.625,.93):0,snap=hit?wave(.485,.601,.64,.813):0;
 const hurt=down?wave(0,.13,.15,.4):0,drop=down?fade(.145,.62,p):0;
 const slump=(offset=0)=>down?fade(.22+offset,.695+offset,p):0;
 const lag=slump(.096),flex=slump(-.07),balance=down?wave(.565,.625,.63,.746):0;
 const follow=down?wave(.665,.744,.756,.9):0;
 const tuck=down?wave(.145,.385,.42,.629):0;
 const t=1.18+(down?min(.79,p)*1.035:hit?.54*sin(phi):0);
 const value=(rate,offset=0,cycles=1)=>rate*t+offset+cycles*phi*(idle||moving?1:0);
 const rhythm=(rate,offset=0,cycles=1)=>moving?blend(sin(1.18*rate+offset),sin(value(rate,offset,cycles)),mv):sin(value(rate,offset,cycles));
 const theta=moving?phi:0;
 return {id,p,g,idle,moving,hit,down,mv,theta,walk:theta,t,wind,lunge,snap,drop,hurt,slump,lag,flex,follow,balance,tuck,wave,rhythm,
  thrust:hit?wave(.345,.535,.6,.836):0,headDrop:slump(.045),
  sink:drop+.115*balance-.064*follow,
  breath:rhythm(2.9),stroke:mv*sin(theta),beat:mv*cos(theta),rise:mv*sin(theta)**2};
}
function draw(c,id,action,p,weight=1){
 const [k,x,y]=metrics[id];p=min(1,max(0,p));A=frame(id,action,p,min(1,max(0,weight)));
 c.save();
 try{
  c.scale(k,k);c.translate(x,y);c.lineJoin=c.lineCap='round';
  const {t,mv,theta,wind,lunge,snap,drop,hurt,flex,follow,tuck,lag,hit}=A;
  // 共用动作分期。脚步、身体和末端关节由各自的绘制函数分开驱动。
  c.translate(-9*hurt-4*tuck,0);
  khBestiary.run(c,id,{t,walk:theta,mv,bite:lunge,cast:wind,actor:null,bs:{},hit:0,rage:0,dead:drop,low:false});
 }finally{c.restore();A=null}
}

const khBestiary=(()=>{
  const book={},paths=new Map();
  const ink='#161421',gold='#ebb866',ivory='#ffedc2',white='#fffaf0',pairs=[-1,1];
  let c,owner;
  const {sin,cos,min,max,PI}=Math;
  const add=(id,w,h,painter)=>{book[id]={id,w,h,painter}};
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
function tile(key,x,y,w,h,draw){if(owner==="badger"||owner==="golem")draw=twBossArt[owner][key]||draw;c.save();draw();c.restore()}
 function run(g,id,o){c=g;owner=id;try{book[id].painter(o)}finally{c=owner=null}}
 return {run,add,p,oval,line,at,end,gem,shine,glow,tile,ink,gold,ivory,white,pairs,get ctx(){return c}};
})();
const twBossArt=(()=>{
 const {p,at,end,oval,glow,shine}=khBestiary;
 const ink='#151529',line='#28263c',steel='#657096',lit='#cdd6f3',cream='#ffefbc',aqua='#8dfcff';
 const side=[-1,1],sin=Math.sin;
 function grad(x,y,X,Y,...colors){
   const g=khBestiary.ctx.createLinearGradient(x,y,X,Y);
   colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g
 }
 const gold=(w=22)=>grad(-w,-10,w,7,'#ab7443','#f2c970','#fff2bc','#bb8458','#6b4840');
 const rock=(y=-24,h=35)=>grad(-6,y,6,y+h,'#858fb8','#555d83','#393e61','#20223c');
 function edge(d,c='#c3cbf1',w=.83){p(d,null,w,c)}
 function gem(x,y,k=1,a=0){
   at(x,y,a,k);
   p('M0 -10L7 0L0 10L-7 0Z',gold(8),1.4);
   p('M0 -7L4.6 0L0 7.4L-4.7 0Z','#126896',1.2);
   p('M0 -6L3.9 0L0 5L-3.8 0Z','#59dffb');p('M0 -6L.8 -.5L-3.8 0Z M.8 -.5L0 5L3 0Z','#edffff');end()
 }
 function brass(x,y,r=1.7){
   oval(x,y,r,r,'#b88551',.7,'#30232c');oval(x-r*.24,y-r*.36,r*.56,r*.43,cream)
 }
 function pulse(o,color){
   const a=(1+A.rhythm(3.4))*.5,b=o.cast;if(A.lag>.66)return;
   glow(3,-16,23+a*4+16*b,color,.21+.09*a+.48*b);
   if(!o.low&&b>.05)glow(3,-16,10+b*8,'#8ffbff',b*.63);
   shine(3,-16,4.4+a*2+9*b,o.rage?'#ffde8b':'#f1ffff')
 }
 function eyes(o){
   if(o.low||o.dead||o.rage)return;
   for(const [x,y] of [[3,-6],[19,-5]])glow(x,y,6+o.cast*5,'#43f1ff',.45+.33*o.cast)
 }
 function gaze(o){
   if(o.low||o.dead)return;
   if(o.cast||o.bite)glow(3,-4,10,'#ff9624',.16+.26*o.cast);
   if(o.cast>.68)shine(-1,-4,2.7,'#ffefae')
 }
 const golem={
   mask(){
    // 细长双角、三面切削的玄铁面甲，亮面与星台上方天光一致。
    p('M-24 -27L-18 -19L-10 -28L4 -33L13 -29L21 -21L29 -33L27 -9L23 0L20 11L10 24L-7 16L-20 4L-25 -7Z',rock(-31,47),2.5);
    p('M-24 -20L-11 -10L4 -23L12 -28L22 -14L24 -3L19 10L10 22L-3 13L-11 0Z',ink);
    p('M-23 -13L-18 -18L-6 -11L-1 3L-2 9L8 20L-5 15L-19 5Z',rock(-20,37),1.2);
    p('M-16 -16L-11 -26L4 -32L-2 -20L0 -11Z','#616b96');
    p('M-16 -16L-11 -26L4 -32L-8 -24L-10 -17Z',lit);
    p('M-7 -16L-1 -24L4 -32L10 -29L7 -18L0 -11Z','#3a4266');
    p('M-23 -3L-24 -22L-14 -12L-5 4L-12 -4L-10 8Z','#252640');
    p('M-20 -8L-20 2L-7 12L-13 4L-16 -4Z','#8d94ba');
    p('M-18 -5L-13 5L-7 12L-14 7Z',gold(13));
    p('M-14 -13L2 -12L11 -4L21 -14L24 -13L19 -3L13 0L9 -1L-2 -6Z','#10283b');
    p('M-3 -10L8 -5L6 -2L1 -4Z M15 -4L22 -10L19 -4L15 -2Z','#39c5ea',.7,'#92faff');
    p('M-1 -9L7 -5L5 -4Z M16 -4L21 -9L18 -5Z','#edffff');
    p('M3 1L10 -5L12 0L18 1L16 10L10 19L0 8Z',rock(-5,20),1.2);
    p('M10 -4L11 14L15 8L17 1Z','#232441');
    p('M4 3L8 2L9 15L2 7Z','#707ba7');edge('M1 6L8 15L8 6 M15 4L15 7L11 14');
    p('M-13 -14L-5 -26L4 -31L-3 -23L-6 -17L3 -12L-3 -12Z',gold(20),1.1);
    p('M-27 -35L-18 -22L-8 -18L2 -15L12 -5L7 -6L-15 -14L-23 -13Z',rock(-35,26),1.5);
    p('M-27 -35L-24 -18L-11 -16L5 -9L10 -6L2 -8L-18 -13L-23 -11Z',gold(17),1);
    p('M-26 -32L-23 -20L-19 -19Z M-12 -16L0 -11L-9 -13Z',cream);
    p('M12 -6L16 -18L23 -21L29 -33L26 -14L21 -13Z',gold(),1.1);
    edge('M17 -16L23 -19L28 -28',cream);
    p('M2 -19L10 -35L16 -23L12 -8Z',gold(15),1.5);
    gem(10,-22,.78,-.08);edge('M-12 -18L-10 -20M-6 -16L-5 -17M-16 1L-14 0',lit,.69)
   },
   spines(){
    // 肩甲由叠片、金箍和破损铆钉组成，避免把尖刺误读成技能预警。
    p('M-21 -10L-15 -30L-5 -22L13 -31L22 -38L26 -25L31 -30L32 -15L38 -9L30 0L29 12L15 22L-8 19L-18 8Z','#22243b',2.5);
    p('M8 -18L20 -35L24 -22L28 -25L31 -14L26 -5Z','#626c92');
    edge('M10 -21L20 -35L24 -25M28 -24L30 -20');
    p('M-19 -3L-4 -24L23 -17L32 5L25 13L11 22L-10 16Z',rock(-26,43),2);
    p('M-10 0L4 12L30 1L26 12L8 21L-10 12Z','#262940');
    p('M-10 12L6 17L23 12L30 4L29 10L21 17L6 23L-6 17Z',gold(30),1.35);
    edge('M-8 13L6 18L14 16 M21 13L27 9',cream,.95);
    p('M-23 -4L-15 -28L-1 -35L14 -29L29 -18L37 -2L28 -3L13 4L-6 10L-17 3Z',rock(-34,40),2.55);
    p('M-21 -6L-14 -27L-2 -34L13 -28L22 -21L12 -23L0 -25L-9 -21L-16 -5Z','#727da1');
    p('M-20 -7L-17 -21L-15 -28L-2 -34L8 -30L-1 -31L-10 -26L-14 -19Z',lit);
    p('M-13 -9L-5 -24L3 -24L20 -20L26 -12L6 -20L4 -16L-3 -18Z','#a1accc');
    p('M-25 -3L-17 -24L-2 -31L14 -27L30 -17L38 -1L27 -8L12 -14L-4 -14L-14 -6L-21 8Z',gold(29),1.48);
    p('M-19 -13L-13 -22L-2 -27L18 -21L29 -14L34 -6L19 -13L6 -18L-5 -18L-11 -15Z','#66483e');
    p('M-16 -15L-11 -22L-1 -26L18 -20L26 -14L10 -20L-4 -21Z','#343a5a');
    edge('M-19 -14L-15 -23L-2 -29L9 -27L20 -22 M-12 -10L-4 -15L6 -15',cream,1.05);
    p('M-17 -5L-6 -15L13 -14L26 -9L30 -1L16 3L-6 12L-20 5Z',rock(-17,27),1.7);
    p('M-16 -4L-6 -14L7 -13L-5 -10L-11 0Z','#8e99bc');
    p('M-15 4L-5 8L20 -1L29 -1L20 4L-5 14L-18 9Z',gold(27),1.3);
    edge('M-14 5L-5 9L9 4',cream,1);
    p('M3 -13L16 -8L15 1L7 6L-2 2L-5 -5Z',line,1);
    gem(6,-4,.78,.22);
    brass(-13,-4);brass(22,-5,1.3);
    edge('M-9 -28L-12 -22M-8 -25L-10 -19M26 -19L24 -15L26 -16M11 -10L13 -11','#3c3347',.85)
   },
   core(){
    p('M-39 -35L-20 -48L5 -43L24 -45L40 -27L30 3L13 20L-11 23L-31 9L-40 -9Z',rock(-50,69),2.7);
    p('M-36 -33L-20 -46L-7 -39L-13 -36L-22 -38L-32 -28Z',lit);
    p('M-22 -35L-13 -35L4 -23L18 -31L28 -29L24 -4L8 12L-13 5Z','#223150',2);
    for(const d of side){
      at(3,-1,0,d,1);
      p('M4 18L20 9L31 -9L27 9L9 21Z',rock(0,20),1.45);
      p('M8 16L21 8L28 0L24 7L12 15Z','#8797bc');
      p('M5 10L26 -9L33 -21L28 -4L16 9L6 15Z',gold(28),1.35);
      edge('M8 9L18 2L27 -10',cream,.94);
      p('M3 -18L21 -40L35 -41L30 -27L15 -21L7 0Z',gold(35),1.5);
      p('M12 -20L23 -36L32 -39L25 -30Z',rock(-39,22));
      p('M8 -20L20 -37L29 -40L21 -35Z',cream);
      end()
    }
    p('M3 -37L12 -25L24 -16L11 -6L4 6L-6 -6L-19 -16L-5 -25Z','#112139',1.6);
    p('M3 -36L10 -23L24 -16L10 -9L3 5L-4 -9L-18 -16L-4 -23Z',gold(),1.2);
    p('M3 -32L8 -21L20 -16L8 -11L3 1L-3 -11L-14 -16L-3 -21Z','#2d70c1',1,'#1c5d87');
    p('M3 -32L3 -16L-14 -16L-3 -21Z M20 -16L3 -16L3 1L8 -11Z',aqua);
    p('M3 -16L8 -21L20 -16Z M3 -16L-3 -11L3 1Z','#38cfe4');
    p('M3 -26L6 -19L13 -16L6 -13L3 -6L0 -13L-7 -16L0 -19Z','#f5ffff');
    edge('M-14 -16L3 -16L3 -30M3 -16L14 -16',aqua,1.3)
   },
   fist(){
    p('M-18 -19L-8 -26L15 -25L23 -11L20 -5L22 10L15 22L4 28L-14 25L-25 13L-23 -6Z','#292941',2.5);
    p('M-22 -6L-17 -17L-4 -23L18 -20L22 -6L9 -6L-10 2Z',rock(-22,26),1.5);
    p('M-20 -9L-15 -18L-6 -23L12 -22L-5 -19Z',lit);
    p('M-23 -4L-12 -11L4 -13L17 -16L22 -12L20 -6L1 -5L-18 2L-23 6Z',gold(17),1.7);
    p('M-21 -1L-12 -9L4 -12L14 -13L0 -9L-11 -6Z',cream);
    p('M-20 1L3 -7L19 -8L17 -3L4 -2L-19 5Z',rock(-7,12),1.1);
    edge('M-19 3L2 -5L15 -6',aqua);
    for(let i=-1;i<2;i++){
      at(i*12-4,14-4*i,-.12);
      p('M-7 -7L-1 -11L6 -10L8 -5L6 7L2 11L-5 9L-8 4Z',rock(-12,22),1.6);
      p('M-6 -7L-1 -10L5 -9L2 -6L-3 -4L-5 4Z','#b2badb');
      p('M0 -4L6 -8L6 1L2 8L-3 6Z','#464869');
      edge('M-6 -6L0 -10L4 -9M-5 1L-5 4',lit);
      edge('M1 2L4 -1L1 -1','#25273b',.8);
      end()
    }
    p('M17 -5L26 0L25 14L17 18L8 13L7 6Z',rock(-7,22),1.8);
    p('M10 5L17 -3L24 0L17 1L13 7Z','#a2b3da');
    edge('M11 6L17 -3L22 -1 M11 10L12 13L16 15');
    edge('M-10 -7L-7 -10M-9 -4L-4 -11M15 -12L12 -10','#594347',.9);
    brass(17,-11);brass(-15,-5,1.25)
   },
   boot(){
    p('M-17 -40L-8 -51L10 -49L15 -36L12 -21L21 -14L28 -5L26 0L-14 0L-20 -8L-17 -23Z',rock(-47,46),2.3);
    p('M-17 -40L-9 -47L10 -43L7 -29L-4 -20L-14 -29Z','#42476e',1.35);
    edge('M-16 -38L-13 -30L-4 -24L11 -37',lit,1);
    p('M-16 -28L-4 -20L12 -33L13 -25L-3 -15L-18 -22Z',gold(),1.45);
    gem(-4,-30,.62);
    p('M-17 -17L-7 -20L14 -18L22 -13L27 -5L-11 -4L-19 -9Z',rock(-20,18),1.8);
    edge('M-15 -15L-7 -18L14 -16L21 -12 M-14 -9L-11 -6L8 -7',lit);
    edge('M5 -17L13 -10L13 -6M-2 -17L4 -10L4 -6',ink,1.2)
   },
   hip(){
    p('M-32 -18L-5 -29L32 -20L34 -4L20 13L1 21L-25 13L-34 -1Z',rock(-22,40),2);
    p('M-33 -17L3 -10L33 -19L33 -12L7 -3L-33 -9Z',gold(28),1.5);
    edge('M-29 -15L1 -10L27 -16',cream,.9);
    p('M-11 -9L3 -15L15 -10L11 8L4 21L-5 12Z',rock(-14,36),1.6);
    gem(3,1,.95);brass(-22,-7);brass(22,-8)
   }
 };
 const fur=(y=-24,h=48)=>grad(-5,y,9,y+h,'#d08751','#955037','#632e2b','#371f29','#281925');
 const frost=(y=-30,h=44)=>grad(-3,y,6,y+h,'#fff7d4','#eddbbc','#c6a28b','#86605d');
 const flame=(y=-10,h=26)=>grad(0,y,5,y+h,'#ffa259','#e54c27','#a72b28','#5b1b28');
 const badger={
   jaw(){
     p('M-7 -4Q5 -10 23 -5L29 4L27 13L20 21L7 21L-5 16L-10 6Z','#461c2c',1.65);
     p('M-5 2L4 5L20 8L27 3L20 14L3 16L-4 12Z','#220f1c');
     p('M0 11Q7 6 19 14Q5 17 0 11Z','#ce514d');
     p('M-8 5L4 14L16 15L24 10L29 4L29 12L19 23L8 20L4 23L-3 17L-8 12Z',frost(7,19),1.6);
     p('M-5 7L8 16L18 16L28 8L23 15L13 19L8 17L8 21Z','#b35838');
     p('M1 11L5 6L7 15L3 13Z M19 14L25 12L24 5Z',cream,1.15)
   },
   face(){
     p('M-18 -11Q-31 -14 -40 -29L-36 -14L-47 -18Q-45 -9 -36 -5L-47 2Q-39 5 -33 3L-38 13L-27 11L-29 22L-20 16L-18 27L-11 23L-5 31L1 26L15 26L21 17L28 9L25 -4L33 -9L24 -17L29 -25L14 -24L10 -34L-3 -27L-13 -32L-11 -26Q-18 -31 -30 -33Z',frost(-30,52),2.3);
     p('M-45 -15L-31 -9L-37 -23L-26 -14L-22 -17L-26 -28L-8 -21L-11 -26L0 -22L9 -32L8 -24L15 -21L26 -23L17 -11L-9 -2L-30 5L-29 -1L-39 1L-33 -7Z','#fff3cf');
     p('M-41 -12L-29 -7L-33 -17L-24 -11L-21 -14L-20 -12L-10 -18L-17 -18L-25 -25L-3 -17L5 -22L2 -16L18 -21L14 -14L4 -8L-19 -4L-28 -5L-33 -1L-31 -5Z','#ac7a6a');
     p('M-46 1L-32 -4L-37 0L-26 -3L-33 10L-21 5L-26 16L-19 10L-13 15L-15 22L-10 18L-3 25L-3 21L9 25L5 18L16 22L8 4L-17 1L-29 -7L-26 -2L-35 -3Z','#e1c4a2');
     p('M-23 7L-34 11L-29 6L-38 7L-31 2L-28 -7L-19 1L-16 11L-7 15L-10 9L-2 15L-5 10L12 15L7 21L1 20L-3 26L-7 19L-12 22L-14 15L-22 20Z',frost(-9,32),1.12,'#6a443e');
     p('M-13 2L-12 9L-9 7L-10 13L-5 10L-6 15L0 12L1 7L-2 1L-7 -3Z','#fff5d9');
     edge('M-27 -27L-14 -21L-19 -23L-14 -23 M-29 -14L-20 -10L-18 -16 M-29 2L-37 4M-16 13L-16 17L-12 13 M-6 -25L-1 -24L7 -30M14 -19L19 -21','#fffcec',1.07);
     p('M-15 -9Q-5 -20 10 -17L21 -19L27 -9L23 -2L29 5L20 14L8 18L0 14L-11 8L-14 1Z',grad(-10,-15,7,13,'#bc6542','#8b3528','#42232c'),1.6);
     p('M-14 -7L-9 -14L2 -16L10 -11L13 -15L21 -18L19 -11L14 -6L10 -2L7 -7L-2 -9Z',flame(-16,17));
     p('M-13 -8L-3 -10L8 -6L11 -1L14 -4L23 -11L24 -6L20 3L12 7L1 4L-7 -1Z',ink,1.16);
     p('M-5 -7L6 -4L3 -1L-1 -2Z M16 -4L22 -8L20 -4L16 -2Z','#ffc846',.56,'#f5932b');
     p('M-4 -6L2 -4L-1 -3Z M17 -4L20 -6L19 -4Z','#fffcbe');
     p('M-16 -14Q-4 -14 3 -11L9 -3L3 -7L-8 -9Z M12 -4L17 -14L26 -17L21 -11Z','#bb3425',1.05);
     p('M-13 -13L0 -11L5 -7L-3 -10Z M15 -9L17 -14L23 -15Z','#ff9956');
     p('M-10 -3L-6 1L2 4L4 7L-4 5L-9 1Z M17 2L21 -3L22 1L19 4Z','#d28659');
     p('M-5 7L1 4L7 5L15 1L24 1L31 5L29 10L23 10L19 15L9 11L2 13Z',grad(10,2,11,14,'#ffb777','#d7774c','#8d4538'),1.35);
     p('M10 6L14 2L23 1L28 4L25 8L19 10L14 8Z',ink,1);
     p('M13 4L19 2L23 2L26 4L21 4L19 7L17 4Z','#805953');
     p('M-2 9L4 10L4 20Q-2 16 -2 9Z M23 10L28 9L26 17L24 14Z',cream,1.2);
     p('M-13 -5Q-22 -16 -28 -7Q-31 3 -19 7L-14 3Z','#924031',1.7);
     p('M-25 -6Q-22 -10 -16 -3L-21 -4L-20 3Q-27 -1 -25 -6Z','#472333');
     edge('M-27 -5Q-24 -12 -17 -5M-4 7L2 6L8 7M7 1L13 -1','#f6a369',1.15);
     oval(-21,8,3.5,5.5,null,3.45,ink);oval(-21,8,3.5,5.5,null,2,gold(27));edge('M-24 7L-23 5M-21 13L-19 12',cream,1.14);
   },
   arm(){
     p('M-23 -9L-13 -23L0 -25L13 -22L26 -13L24 -8L30 9L25 5L29 19L23 16L24 29L14 41L-4 44L-18 27L-15 20L-21 25L-18 12L-24 14L-20 1L-25 4Z',fur(-23,58),2.35);
     p('M-21 -9L-13 -22L1 -24L14 -21L24 -13L22 -12L25 0L16 -6L16 -1L9 -9L6 -6L-4 -11L-6 -7L-12 -10L-16 -5Z','#b86742');
     p('M-19 -13L-10 -22L0 -24L14 -20L22 -13L10 -17L12 -14L2 -17L-3 -13L-2 -18L-12 -13L-9 -17Z','#e3a56a');
     p('M-20 -2L-11 -10L-6 -3L-3 -7L6 5L4 1L16 10L14 4L25 11L20 1L27 9L25 -5L28 6L29 18L23 13L23 21L14 17L15 21L5 15L4 23L-5 16L-10 20L-9 13L-17 16L-14 7L-22 10Z','#6c312e');
     p('M-15 1L-9 -6L-11 -2L-4 -6L-6 -2L2 5L-1 -2L8 4L19 8L18 12L13 10L13 14L6 10L4 15L-2 8L-4 12L-10 5L-16 8L-11 1Z','#a55433');
     p('M-14 14L-5 19L-5 16L5 23L6 17L13 22L10 17L21 21L19 27L7 35L-7 34Z','#38202d');
     edge('M-17 -13L-9 -20L0 -21M3 -19L12 -17L10 -18L17 -15 M-12 -9L-7 -12 M-5 -1L-2 4M1 6L5 10M11 3L13 5','#f3b275',1.07);
     edge('M14 -12L21 -6L22 0M17 -7L20 -2M-12 2L-12 6L-10 4M-5 13L1 19L1 14L6 19','#51282b',1)
   },
   wrist(){
     p('M-22 -16L-13 -24L12 -25L22 -14L20 -6L26 7L20 19L9 25L-11 29L-23 20L-26 9Z','#4e2027',2.3);
     p('M-24 -14L-18 -21L3 -26L15 -23L22 -12L18 0L-6 9L-22 7Z',rock(-21,27),1.8);
     p('M-24 -14L-20 -21L-2 -26L11 -25L15 -22L-10 -17L-21 -12Z',gold(16),1.32);
     p('M-21 -12L3 -19L19 -17L18 -8L-4 -3L-20 2Z','#34344a');
     p('M-22 -9L-12 -13L6 -18L20 -17L21 -11L10 -10L-6 -5L-22 1Z',gold(),1.15);
     edge('M-20 -8L-5 -13L7 -16M-17 -20L-4 -24L5 -24',cream,1.1);
     edge('M-15 -11L-14 -7L-12 -9 M-10 -13L-9 -10 M8 -14L11 -11 M1 -22L0 -20','#63392c',.95);
     for(let i=0;i<3;i++)brass(-16+14*i,-6-3.1*i,1.36);
     p('M-22 1L-4 -4L17 -9L19 -3L-1 3L-21 8Z',gold(29),1.2);
     at(-2,-9,.14,.86);
     p('M0 -10L7 0L0 10L-7 0Z',gold(8),1.65);
     p('M0 -7L4.5 0L0 7L-4.5 0Z','#a22821',1.4);
     p('M0 -6L4 0L0 5L-4 0Z','#ff7528');p('M0 -6L1 0L-3 0Z','#ffefa7');end();
     for(let j=0;j<3;j++){
       at(-11+j*11,16-j*2,.14);
       p('M-7 -7L-4 -11L3 -12L7 -6L6 7L1 11L-5 8L-8 1Z',flame(-10,21),1.65);
       p('M-6 -5L-3 -10L2 -11L5 -7L1 -7L-3 -4L-5 1Z','#ff9d65');
       p('M-5 3L1 4L4 2L5 5L2 8L-4 7Z','#741f28');
       edge('M-3 0L0 1L4 0M-2 3L3 3','#a73623',.7);end()
     }
     p('M11 5L19 -2L25 4L24 15L15 20L9 17L8 10Z',flame(2,18),1.65);
     edge('M10 9L18 1L22 4','#feac76',1.35)
   },
   chest(){
     p('M-45 -24L-36 -26L-42 -41L-22 -33L-21 -46L-6 -38L5 -46L16 -36L29 -43L29 -35L42 -36L40 -23L45 -16L36 9L24 38L15 34L9 46L-7 41L-16 46L-26 33L-38 26L-42 5L-34 -5Z',fur(-29,68),2.1);
     p('M-32 -15Q-3 -2 3 -1L16 -7L33 -13L23 13L19 31L1 38L-17 26Z',grad(-12,-10,6,41,'#71402d','#be7248','#74352d','#381f2a'),1.2);
     p('M-24 1L-5 4L10 11L27 3L20 12L3 16L-15 12Z M-10 20L6 21L20 18L7 25L-5 24Z','#e39259');
     p('M-29 5L-17 13L-2 17L10 17L22 13L14 21L2 21L-17 16Z M-20 20L-9 27L8 29L18 25L13 30L-3 34L-14 28Z','#602c27');
     p('M-38 -13L-41 -21L-35 -23L-42 -41L-21 -32L-21 -46L-6 -37L6 -46L20 -35L29 -42L30 -33L42 -36L35 -18L40 -15L29 -5L24 -10L7 6L2 1L-6 8L-16 -1L-18 3L-32 -10L-35 -6Z',frost(-40,42),1.72);
     p('M-34 -21L-39 -37L-18 -27L-20 -42L-5 -31L0 -35L-2 -24L18 -27L12 -13L28 -12L17 -4L22 -12L6 -4L1 -9L-9 -3L-7 -10L-20 -11L-14 -9Z','#fff2cf');
     p('M-37 -20L-26 -16L-34 -30L-21 -20L-20 -26L-10 -12L-18 -16L-11 -9L-23 -15L-22 -11Z','#aa7f69');
     p('M-36 -13L0 6L33 -11L29 -2L4 16L-13 10L-36 -6Z',gold(28),1.7);
     edge('M-27 -7L-17 -2L-4 5L2 7L14 0M18 -2L26 -6',cream,1.36);
     at(3,11,0,1.2);p('M-11 -3L0 -11L10 -4L1 12Z',ink,1);
     p('M-9 -3L0 -10L8 -4L1 10Z',gold(9));p('M-6 -2L0 -8L5 -3L1 7Z',flame(-10,18),1.23);
     p('M-5 -2L0 -6L-1 1Z',cream);end()
   },
   foot(){
     p('M-17 -10L-17 -27L-10 -43L12 -41L17 -28L11 -14L24 -8L26 0L-13 2Z',fur(),2);
     p('M-15 -28L-8 -34L6 -28L-3 -23L-3 -27L-12 -21Z','#9c4d35');
     p('M-15 -17L-6 -20L10 -18L13 -12L2 -12L-15 -10Z',gold(),1.5);
     p('M-14 -10L-5 -14L11 -13L24 -7L25 0L-12 1Z',flame(-14,19),1.5);
     edge('M-9 -10L-3 -12L11 -10L19 -7','#ffa573',1.1);
     edge('M-1 -9L4 -6L4 0M7 -10L13 -7L14 0M16 -7L20 -5L21 -1','#51202b',1.3)
   }
 };
 return {badger,golem,pulse,eyes,gaze}
})();

// 星陨遗迹、凶水泽。从脚底起画，保留动作骨架的出手时机与特效锚点。
(()=>{
 const {p,oval,at,end,tile,gem,shine,line,glow}=khBestiary;
 const {sin,cos,max,min,abs,PI}=Math, signs=[-1,1];
 const ink='#171323',shade='#262237',night='#3e3548',auburn='#6b3033',rust='#96322c',red='#df3c23',flame='#ff8730',sun='#ffe271',cream='#fff3cb',snow='#fffff5',gold='#df9d38',copper='#91552d',pearl='#c5bec5',sea='#24758e',ice='#87fff0';
 // 碎星巨像。星骸托住几块浮岩，落拳先抬肩，较重的拳甲随后转动。
 function stoneCore(){
   p('M-31 -38L-9 -48L11 -46L36 -33L32 -11L25 10L9 22L-19 17L-33 -3L-39 -24Z',shade,3);
   p('M-32 -36L-17 -46L-7 -40L3 -43L19 -43L31 -32L22 -18L-17 7L-35 -14Z','#495370');
   p('M-28 -35L-35 -17L-17 -6L-21 -20L-2 -33Z','#8187a1');
   p('M-34 -30L-27 -38L-10 -35L-18 -32Z M-34 -24L-32 -15L-27 -14Z',pearl);
   for(const d of signs){
     at(0,0,0,d,1);
     p('M4 7L18 1L30 -14L24 4L6 14Z M5 16L23 8L18 18L6 21Z','#747591',2);
     p('M5 9L19 2L25 -4L20 4L5 11Z M6 17L20 11L17 14L6 19Z','#aad0ea');
     p('M11 -9L29 -28L40 -26L31 -14L31 -19L14 -4Z',copper,2);
     p('M13 -10L30 -26L37 -25L31 -23Z',sun);
     end()
   }
   p('M-18 -15L0 -35L17 -26L24 -12L11 2L-3 6Z',ink,2);
   p('M-12 -18L2 -30L18 -16L9 -4L0 2L-10 -8Z','#324c9f');
   p('M3 -34L9 -22L22 -16L10 -10L4 4L-3 -9L-16 -14L-3 -20Z',gold,2);
   p('M3 -30L7 -20L19 -16L8 -11L4 0L-1 -11L-12 -14L-1 -18Z','#528cf8',1.5);
   p('M3 -30L1 -14L-12 -14L-1 -18ZM19 -16L1 -14L4 0L8 -11Z',ice);
   p('M3 -24L6 -18L13 -16L6 -13L4 -7L1 -12L-6 -15L1 -17Z',snow)
 }
 function basalt(){
   p('M-25 -10L-25 -20L-12 -31L8 -32L21 -21L25 -7L16 7L12 19L-3 24L-14 14L-21 10Z','#373854',3);
   p('M-24 -17L-12 -29L8 -30L19 -20L3 -15L-10 -8Z','#a1a6bc');
   p('M-18 -21L-10 -29L6 -30L-8 -26Z M4 -16L13 -23L18 -20Z',snow);
   p('M-23 -16L-12 -8L-16 7L-21 3Z M-9 -7L3 -13L5 12L-12 9Z','#666d88');
   p('M5 -13L18 -18L24 -5L13 5Z',shade);
   p('M-2 -17L2 -6L14 -15L25 -13L25 -6L13 2L-8 -5Z',ink,1.4);
   p('M-3 -10L9 -5L10 -1L0 -4Z M22 -10L15 -4L16 -1L22 -6Z',ice);
   p('M-2 -11L8 -6L1 -7Z M18 -6L23 -11L20 -6Z',snow);
   p('M11 -32L17 -24L15 -16L10 -11L6 -21Z',gold,2);
   p('M11 -28L13 -21L10 -16L9 -21Z',ice);
   p('M8 -3L13 -8L16 5L13 10L6 6Z',pearl,1.5);
   p('M-9 0L2 9L9 11L19 5L16 15L5 21L-8 13Z','#63657c',2);
   p('M-8 2L5 13L14 10L9 15L4 16L-6 9Z',gold);
   p('M-20 -13L-11 -16L-8 -24L-3 -22L-2 -26L-2 -19L-6 -20L-8 -14L-18 -9Z','#27304d');
   p('M-15 -13L-9 -15L-7 -20L-8 -13Z',ice)
 }
 function quartz(x,y,k,a){
   at(x,y,a,k);
   p('M-6 -3L-5 -23L0 -35L6 -17L7 0L-2 3Z','#4e56b6',2);
   p('M-5 -22L0 -35L2 -12L-2 -4L-4 -17Z','#79c4ff');
   p('M-4 -14L0 -33L-5 -23Z M2 -15L3 -27L5 -17Z',snow);end()
 }
 function pauldron(){
   quartz(-8,-8,.87,-.11);quartz(6,-8,1.17,.32);quartz(17,-1,.84,.88);
   p('M-24 4L-19 -11L-6 -22L12 -20L28 -9L33 8L24 20L15 16L5 24L-19 15Z',shade,3);
   p('M-18 -9L-5 -20L12 -18L26 -8L6 -7Z','#aaaec5');
   p('M-20 -4L-19 -9L6 -6L24 -7L30 6L14 13L-5 13Z','#676c8a');
   p('M-23 3L-17 9L4 13L23 8L32 1L30 10L9 20L-15 17Z',copper,2);
   p('M-18 9L1 13L25 7L5 16L-12 13Z',sun);
   p('M-13 -11L-5 -19L6 -18L-3 -16Z M19 -7L25 -8L29 2Z','#ebf0fa');
   p('M-9 -14L3 -14L15 -1L7 12L-6 11L-15 0Z',shade,2);gem(0,-1,7,ice);
 }
 function gauntlet(){
   p('M-17 -21L-5 -24L14 -22L23 -11L21 20L9 28L-13 25L-24 16L-24 1Z','#3e3e5a',3);
   p('M-16 -19L-6 -23L9 -22L19 -16L-4 -11L-21 -1Z','#9fa8c6');
   p('M-22 1L-3 -9L17 -12L20 -7L0 -4L-24 9Z',gold,2);
   p('M-20 1L-2 -8L14 -11L0 -7Z',cream);
   p('M-17 -14L-1 -19L17 -16L-3 -14Z',ice);
   for(let i=-1;i<2;i++){
     at(i*11-3,14-4*i,-.08);
     p('M-6 -6L-1 -10L6 -9L6 5L3 10L-5 8Z','#636786',2);
     p('M-5 -6L-2 -9L5 -8L1 -5L-3 -1Z','#c6cfef');end()
   }
   p('M17 -3L26 1L25 14L15 19L8 12L8 5Z','#8584a1',2.3);
   p('M17 -1L23 1L14 7L11 6Z',pearl)
 }
 function boot(){
   p('M-14 -49L11 -53L16 -40L12 -18L23 -14L28 -2L-16 -2L-20 -14L-16 -27Z',shade,3);
   p('M-19 -16L-9 -24L7 -19L13 -27L14 -37L-13 -36Z','#696d83');
   p('M-15 -22L-11 -32L6 -29L14 -35L10 -26L1 -23Z','#b7c2ea');
   p('M-12 -13L5 -17L22 -13L25 -6L-9 -5Z','#555976',2);
   p('M-17 -14L3 -18L17 -15L8 -12L-8 -10Z','#a5a6c0');
   gem(-3,-31,5,ice)
 }
 khBestiary.add('golem',206,193,o=>{
   const {t,mv,walk,bite,cast,actor:u,dead,rage}=o,pulse=A.rhythm(2.5),sw=A.stroke,q=u?.bc?.id;
   const charge=q==='summon'||q==='beam'?0:cast, color=rage?'#ff5125':'#57deff';
   for(const d of signs){
     at(21*d+sw*d*12+d*19*A.flex,(d>0?-5:0)-max(0,A.beat*d)*11-9*A.drop-2*abs(sw),d*sw*.09+d*.55*A.flex,1,(d>0?.94:1)-.35*A.drop);
     tile('boot',-24,-57,56,59,boot);end()
   }
   at(-5*charge+9*bite-10*A.drop,-60+29*A.sink-5*A.rise+8*charge+7*A.snap,-.095*charge+.15*bite-.15*A.hurt-.14*A.drop+.06*cast*(q==='beam'));
   tile('hip',-37,-30,74,54,()=>{
     p('M-30 -17L-3 -27L34 -19L31 3L12 19L-21 14L-33 4Z','#474967',3);
     p('M-33 -15L1 -12L33 -19L32 -8L4 -1L-30 -6Z',gold,2);
     p('M-33 -14L-11 -11L5 -11L-16 -9Z',cream);
     p('M-11 -9L6 -13L17 -8L10 13L1 22L-7 11Z',night,2);gem(3,2,8,ice)
   });
   at(0,-35+pulse*2+17*A.sink+(q==='summon'?10:0));
   const sweep=u?.act==='cleave'?Math.max(0,sin(PI*min(1,(u.actT||0)/1.4))):0;
   const fist=(d,behind)=>{
     const lift=max(charge*(.88-.12*d),d<0?bite:0,.9*sweep);
     const angle=d*(-.1-.14*charge+.14*A.rhythm(2))-.30*sw-d*(.38*A.tuck+.72*A.drop);
     const forward=d<0&&bite>charge?bite:0;
     at(d*(47+7*charge+18*A.drop),-18+pulse*d*2+5*A.drop,angle,d,1);
     if(behind){tile('upper',-20,-14,45,55,()=>{
       p('M-17 9L2 -10L18 0L21 29L4 38L-14 30Z','#393b53',3);
       p('M-11 27L10 23L19 18L20 24L4 32Z','#97bde8')
     });
     end();return}
     at(11+22*charge+7*bite+14*A.drop,50+3*A.rhythm(3,d)-charge*82+(d>0?10:14)*bite-42*A.lag+7*A.follow,
        .11+charge*2.4-bite*.74+.84*A.drop);

     tile('fist',-29,-29,61,62,gauntlet);end();end()
   };
   for(const d of signs)fist(d,true);
   tile('core',-46,-54,88,83,stoneCore);
   for(const d of signs){
     at(d*42,-25+A.rhythm(2.8,d)*2-charge*3+21*A.lag,d*(.09*pulse+.61*A.drop),d,1);
     tile('spines',-30,-57,72,85,pauldron);end()
   }
   at(5+3*bite+23*A.headDrop,-57+A.rhythm(2)*1.5+28*A.lag,.05*pulse+.13*bite-.13*charge+.56*A.headDrop);
   tile('mask',-29,-38,60,66,basalt);
   twBossArt.eyes(o);if(A.headDrop>.58)p("M-4 -11L9 -5L6 -1L0 -3Z M13 -4L23 -11L20 -3L14 -1Z",ink);
   if(rage)p('M-3 -10L9 -5L10 -1L0 -4Z M22 -10L15 -4L16 -1L22 -6Z',flame);end();
   twBossArt.pulse(o,color);if(A.lag>.45){khBestiary.ctx.save();khBestiary.ctx.globalAlpha*=.9*fade(.45,.97,A.lag);p("M3 -32L8 -21L20 -16L8 -11L3 1L-3 -11L-14 -16L-3 -21Z","#1a2c43");p("M-4 -22L4 -17L0 -15L5 -11L-3 -15L2 -17Z","#0f1221");khBestiary.ctx.restore()}
   fist(1);fist(-1);
   if(charge>.05)for(const d of signs)glow(d*70,-40,22,color,charge*.28);
   if(!o.low)for(let i=0;i<4;i++){const a=t*(.74+cast)+1.57*i+.41*(A.idle?sin(A.p===1?0:T*A.p):sw);at(89*sin(a),blend(-30+33*cos(a),37+15*sin(a),A.lag),a,.25+.055*i);quartz(0,0,1,.4);end()}
   end();end()
 });
 // 朱厌。霜鬃、缠铜、赤掌。前后手跟随抡臂角，吼叫时下颚打开。
 function bracer(){
   p('M-16 -23L11 -25L18 -9L25 8L17 27L-13 28L-23 12L-18 4L-25 0Z','#682127',3);
   p('M-22 -15L-9 -25L13 -23L18 -7L8 -1L-18 3L-20 -5L-14 -13Z',shade,2);
   p('M-20 -13L-18 -19L-5 -22L8 -19L-8 -16L-11 -9Z',copper);
   p('M-20 -10L9 -18L15 -17L17 -9L-20 1Z',gold,2);
   p('M-19 -9L12 -17L-15 -6Z',cream);
   for(let j=0;j<3;j++){
     at(-11+11*j,16-2*j,.11);
     p('M-6 -8L1 -13L7 -10L7 8L-1 11L-6 7Z','#ae2f2b',1.8);
     p('M-5 -7L1 -11L6 -9L5 0L0 2L-5 1Z',red);
     p('M-5 -6L1 -10L5 -7L0 -7L-4 -4Z','#ff9263');end()
   }
   p('M18 -1L25 6L22 15L12 20L7 14L9 6Z',red,2);
   p('M10 7L18 0L21 6L16 4Z',flame)
 }
 function mane(){
   p('M-18 -12L-39 -27L-34 -12L-46 -16L-35 -5L-43 1L-29 4L-32 14L-21 11L-16 24L-10 19L-3 28L19 16L29 6L23 -4L32 -8L21 -19L24 -26L10 -23L8 -32L-4 -26L-26 -32Z','#c99875',3);
   p('M-23 -27L-7 -18L9 -29L8 -22L21 -24L12 -14L-5 3L-14 2L-9 12L-20 7L-23 10L-29 -1L-37 0L-30 -7L-37 -20L-19 -9Z',cream);
   p('M-26 -25L-2 -17L7 -27L4 -19L14 -22L11 -14L-8 -1L-18 -4L-27 -12L-15 -10Z',snow);
   p('M-19 2L-14 19L-9 11L-5 18L-2 14L8 21L2 27L-9 22L-14 25L-20 14L-26 22L-27 10L-33 12L-31 -3Z',cream,1.5);
   p('M-18 6L-17 15L-26 14L-23 9Z M-13 14L-3 19L-6 23L-14 19Z',snow);
   p('M-27 -29L-9 -21L-13 -26L1 -20L-9 -16Z',red);
   p('M-15 -11Q4 -24 17 -17L28 -7L23 2L30 6L25 10L15 8L5 17L-8 7L-19 3Z','#73362e',2.5);
   p('M-18 -14L1 -10L6 2L18 -14L26 -11L21 -6L24 2L7 14L-7 6L-8 -1Z',ink);
   p('M-8 -6L5 -2L2 2L-5 0Z M17 -4L22 -8L21 -3L16 0Z',sun);
   p('M-15 -15L3 -12L10 -2L-7 -8Z M10 -3L16 -15L23 -16L20 -11Z',red,1.5);
   p('M-15 -15L2 -12L5 -8L-5 -12Z M16 -13L23 -16L19 -12Z',flame);
   p('M-6 7L4 4L13 3L20 0L31 3L30 10L23 10L21 15L16 11L4 11L0 16Z','#f5985b',2);
   p('M10 6L16 2L23 1L29 5L25 9L14 10Z',ink);
   p('M-3 8L4 10L3 19Z M22 10L28 8L26 18Z',cream,1.3);
   p('M-14 -3Q-27 -14 -28 -3Q-26 6 -16 6Z',rust,2);
   p('M-22 1L-20 -3L-26 -4Z',flame);
   oval(-20,7,3.3,5,null,2,gold)
 }
 khBestiary.add('badger',202,154,o=>{
   const {t,bite,mv,walk,cast,bs}=o,s=A.rhythm(3.3),step=A.stroke;
   for(const d of signs){
     at(d*(21+step*12+22*A.flex),-3-(1+d)*2-max(0,A.beat*d*16),.12*step*d-d*.75*A.flex);
     tile('foot',-21,-48,50,52,()=>{
       p('M-15 -9L-16 -29L-12 -42L11 -41L17 -26L9 -12L23 -6L22 1L-11 2Z','#452433',2.5);
       p('M-14 -31L-1 -37L12 -26L-1 -26L-6 -19Z','#854532');
       p('M-13 -6L-2 -14L23 -9L26 -2L24 0L-10 1Z',red,2);
       p('M8 -11L13 -6L13 1L10 -5L4 -9Z M19 -8L21 1L16 -7Z',auburn)
     });end()
   }
   at(-5+step*3-7*cast+13*bite,-68+1.8*s-A.rise*6+9*cast+32*A.sink,.025*A.rhythm(2.1)+.21*bite-.13*cast+.13*A.drop-.14*A.hurt);
   const arm=d=>{
     const front=d<0,q=front?bs.arm:bs.arm2;
     let ang=d*(.29+.05*A.rhythm(3,d)+cast*(front?.94:.52))-.53*step*d;ang=blend(ang,front?1.66:1.38,bite);ang=blend(ang,d*1.28+.17,A.flex);
     if(q){const theta=PI*.5-q[0]-ang;ang+=Math.atan2(sin(theta),cos(theta))*(q[2]??1)}
     if(bs.gesture==='捶胸')ang=-d*(1.3+.6*sin(22*t+d));
     at(d*39+(front?40:9)*bite,-7+(front?3:-8)*bite-6*A.flex-26*bite*(1-bite),-ang,d,1+(front?.26:.09)*bite);
     tile('arm',-26,-28,59,77,()=>{
       p('M-20 -9L-9 -22L11 -22L26 -9L29 14L23 13L27 25L18 24L22 34L-2 44L-16 27L-14 21L-21 23L-17 7L-24 6Z','#532838',3);
       p('M-20 -9L-8 -20L13 -17L20 -9L23 7L9 1L12 9L-4 4L-12 14L-11 4Z','#894333');
       p('M-18 -11L-9 -20L8 -20L19 -10L7 -14L1 -8L-5 -12L-7 -9Z','#cf7350');
       p('M20 -3L27 7L23 6L23 15L10 8L17 9Z',rust);
       p('M-9 -6L-7 1L-2 -3L-4 6L5 -1L4 4L15 -2L22 4L14 1L8 6L-1 12L-3 9L-12 12L-9 5L-15 6Z','#b95932');
     p('M-15 23L-1 15L-5 24L11 16L6 30L-4 34Z','#371f2a')
     });
     at(8,43-4*cast+1.7*s+6*bite,.08+.39*bite+.21*A.lag);
     tile('wrist',-29,-28,60,61,bracer);end();end()
   };
   arm(1);
   tile('chest',-47,-49,95,97,()=>{
     p('M-35 -19L-40 -36L-22 -34L-13 -46L10 -39L25 -45L23 -34L42 -33L37 -16L32 21L22 43L-17 45L-34 20L-42 5Z','#442033',3);
     p('M-27 -16L-7 -30L15 -25L35 -8L27 19L12 35L-12 30L-20 8Z','#894838',2);
     p('M-20 -11L2 -12L9 3L20 -5L31 -3L26 10L12 9L9 16L-12 8Z','#d67847');
     p('M-18 11L-10 18L-15 16L-11 22L-22 18Z M27 12L18 22L23 22L18 26L27 21Z',copper);
     p('M-21 3L-8 8L2 6L4 -1L5 -5L11 7L17 4L29 -2L24 7L8 13L4 16L-1 11L-15 9Z','#bc613b');
     p('M-15 13L8 19L25 12L13 23L4 23Z','#48212c');
     p('M-34 -24L1 -1L31 -19L12 7L1 9Z',gold,2);gem(4,9,7,red)
   });
   arm(-1);
   at(18+16*A.lag,-40+1.9*A.rhythm(2.4)+26*A.headDrop,-.12*cast-.09*bite+.04*s+.38*A.headDrop);
   at(4,6+7*bite,.42*bite);
   tile('jaw',-12,-9,44,33,()=>{
     p('M-6 -5L23 -3L25 12L18 20L4 21L-8 11Z','#3d1221',2);
     p('M-5 9L9 16L22 10L29 2L28 15L18 21L2 20Z','#e88658',2);
     p('M0 10L10 9L19 14L7 14Z','#e05451');
     p('M3 15L8 17L3 5Z M19 14L25 13L24 4Z',cream,1)
   });end();
   tile('face',-51,-37,89,70,mane);
   twBossArt.gaze(o);if(A.headDrop>.58)p("M-9 -9L9 -4L5 1L-4 0Z M13 -5L23 -11L21 -3L15 -1Z",ink);
   if(o.rage)glow(6,-5,20,red,.46);end();end()
 });

 function quill(x,y,a,k,f,m,l,spots=false){
   at(x,y,a,k);
   p('M-2 -3Q14 -12 37 -1L29 0L34 2Q13 11 0 4Z',f,1.75);
   p('M0 -1Q13 -9 32 -2L18 -1L12 2L3 3Z',m);
   p('M3 -1L15 -4L29 -2L14 -2Z',l);
   if(spots){
     p('M15 1L23 -4L28 0L22 4Z',ink);
     p('M19 1L23 -2L26 0L22 2Z',red)
   }
   end()
 }
 const fireWing=['#125573','#30bbbf','#b7ffe9'],ashWing=['#3a2c45','#89666a','#ead4b4'],goldWing=['#9f3b21','#ee9a24','#ffef99'];
 function nearWing(k){
   const col=[fireWing,ashWing,goldWing][k];
   if(!k){
     p('M0 7Q-24 21 -55 15Q-38 9 -38 5L-75 0L-62 -4Q-85 -18 -85 -33L-71 -27Q-89 -40 -89 -57L-65 -41L-69 -58L-38 -43L-32 -50L-10 -31Q7 -22 0 7Z',red,3);
     p('M-48 9L-23 3L-65 -1L-52 -6L-80 -25L-60 -19L-85 -49L-57 -34L-66 -53L-27 -29L-7 -2Z',flame);
     p('M-30 4L-45 8L-19 5L-39 -5L-52 -6L-42 -10L-65 -24L-46 -19L-69 -38L-43 -26L-54 -39L-19 -24Z',sun);
     for(let j=0;j<5;j++)quill(-6,-1-j*4,PI+.28*j-.23,1.25+.3*sin(j*.83),...col);
     p('M-7 10L-36 11L-21 -1L-46 -8L-30 -13L-50 -31L-21 -22L-33 -36Q2 -29 5 1Z',col[0],2);
     p('M-3 2L-28 5L-18 -2L-35 -10L-20 -10L-43 -28L-15 -15L-22 -25L-8 -19L0 -12Z',col[1]);
     p('M-14 -20L-4 -10L-23 -18L-6 -4L-19 1L-2 0L-1 -11Z',col[2])
   }else{
     p('M0 5L-20 10L-51 -3L-75 -28L-59 -28L-74 -55L-52 -42L-51 -58L-40 -45L-20 -56L0 -24Z',col[0],3);
     if(k===1)for(let i=0;i<6;i++)quill(-15+2.9*i,-1-6*i,PI+.08+.22*i,1.72-.086*i,...col);
     else for(let i=0;i<5;i++)quill(-17+3*i,-2-5*i,PI+.14+.26*i,1.14+.67*sin(i*.87),...col,true);
     for(let i=0;i<4;i++)quill(-7+2*i,1-6*i,PI+.19+.29*i,1.03,...(k===1?['#694348','#b9a39a',cream]:goldWing));
     p('M3 6Q-20 13 -34 -4L-22 -4L-39 -19L-22 -16L-26 -33L-11 -26L-10 -40Q12 -27 6 -7Z',col[0],2.5);
     p('M5 1L-17 3L-27 -2L-12 -2L-27 -15L-15 -11L-20 -25L-8 -16L-6 -34L3 -18Z',col[1]);
     p('M-3 -25L1 -11L-15 -18L-5 -7L-15 -6L2 -3L3 -15Z',col[2]);
     if(k===1)p('M-11 -10L-3 -7L-8 -18L1 -14L-2 -20L5 -16L1 1L-16 0Z',red,1.5);
     else gem(-7,-9,7,red)
   }
 }
 function avianFace(k){
   if(!k){
     p('M-10 9Q-24 6 -35 -2L-27 -3Q-42 -10 -48 -29L-22 -16L-25 -27L-10 -22L-4 -31L9 -18L1 -10Z',rust,2.3);
     p('M-21 0L-37 -13L-28 -10L-44 -25L-13 -13L-19 -21L-8 -16L-4 -24L3 -13Z',flame);
     p('M-13 -4L-31 -15L-11 -10L-16 -15L-6 -12L-3 -20L-1 -6Z',sun);
     p('M-24 3Q-11 -18 2 -15L16 -9L17 2L24 8L10 10L4 19L-17 22L-9 15L-22 14L-14 6Z','#106477',2.5);
     p('M-19 2L-6 -11L11 -11L-4 -2L-14 3L-6 5L-16 11L-3 10L-8 17L7 10L9 -4Z','#85ffcb');
     p('M-13 -9L3 -12L12 -6L8 5Z',red,1.4);
     p('M8 1L14 -5L45 11L11 8Z',cream,2);
     p('M12 4L18 1L37 9Z',snow)
   }else if(k===1){
     p('M-9 -16L-28 -20L-20 -11L-36 -9L-26 0L-37 5L-25 10L-31 19L-15 19L-16 30L5 22L16 25L20 6L26 -3L13 -16L3 -21Z',pearl,3);
     p('M-29 -7L-16 -9L-21 -15L-6 -12L5 -17L14 -13L22 -3L10 -7L7 5L11 20L5 14L-10 23L-7 12L-25 16L-17 7L-30 5L-19 1Z',cream);
     p('M-22 -6L-8 -8L11 -12L16 -10L3 -6L3 3L-8 3L-19 10L-13 2Z',shade,1.5);
     p('M-24 -5L-7 -10L9 -7L14 -2L-3 -4L-12 -3Z',rust,1.5);
     p('M11 1Q42 -1 36 24Q28 15 22 16L11 12L6 7Z',rust,2.6);
     p('M10 5Q34 0 35 19L27 12L13 11Z',flame);
     p('M12 4L26 5L30 9L23 7L10 7Z',sun)
   }else{
     p('M-14 -4Q-32 -12 -35 -27L-16 -17L-20 -35L-6 -24L-2 -36L6 -16L14 -20L12 -7Z',red,2.5);
     p('M-12 -11L-27 -21L-10 -15L-16 -27L-4 -18L-2 -28L2 -9Z',sun);
     p('M-10 -11L6 -16L16 -11L23 -2L15 7L11 22L4 15L-4 26L-6 15L-25 16L-20 9L-32 3Z',copper,2);
     p('M-20 4L-9 -10L7 -13L18 -4L2 -5L10 13L3 10L-4 19L-4 12L-15 14L-10 5Z',cream);
     p('M-20 3L-8 -3L-13 -10L12 -5L7 3L-11 4Z',red,2);gem(4,-11,5,sun);
     p('M12 0L18 -4L40 5L17 8L11 12L6 7Z',ink,2);
     p('M15 1L18 -2L35 4L17 3Z',gold)
   }
   p('M-10 -5L9 -1L4 5L-4 4Z',ink,1.8);
   p('M-5 -2L6 0L2 3L-1 2Z',sun);
   oval(2,.6,1,1.65,ink);
   shine(0,0,1.5,snow)
 }
 function bird(k,o){
   const {t,cast,bs,bite,actor:u}=o,down=u?.down>0,armour=u?.guardK>0,flap=A.rhythm(6.3,0,A.idle?2:1),sw=A.breath,dive=bs.st==='dive'||bs.st==='peck',col=[fireWing,ashWing,goldWing][k];
   const up=blend(cast*.72+flap*(.43+.52*A.mv)-.94*bite+.5*A.hurt,-1.23,A.flex),y=-67+5*flap-10*A.mv-17*cast+(k===1?0:-11)*bite+26*A.sink-6*A.tuck;
   at(10+14*bite,y,-.2*cast+(k===1?.28:-.11)*bite+.087*A.mv+.25*A.drop);
   at(8,-10,-up*.58-.08,-.86+.35*A.drop,.87-.39*A.drop);tile('wing',-96,-91,110,114,()=>nearWing(k));end();
   if(!k) {
     at(-9,8,.05*sw-.08*bite);
     tile('leg',-20,-3,56,58,()=>{
       p('M-7 0L5 0L-4 24L3 41L17 41L26 48L4 46L-6 50L-4 45L-15 46L-9 42L-3 41L-11 23Z',gold,2);
       p('M-4 2L1 3L-7 21Z M-7 26L1 41L-2 40Z',cream)
     });end()
   }else for(const d of signs){
     at(5+d*13+(k===1?23:7)*bite,11+A.rhythm(3.4,d)*2-18*A.mv-12*cast-14*A.flex+(k===1?7-d*3:0)*bite,-.23-(k===1?.74+d*.19:.32)*bite+.69*A.mv+.81*A.flex,(d===1?.8:.96)+(k===1?.26:0)*bite);
     tile('claw',-17,-6,49,49,()=>{
       p('M-11 -3L6 0L7 14L18 16L27 24L26 31L16 24L10 24L15 31L12 36L7 29L0 26L-7 29L-11 36L-12 23L-6 16Z',gold,2);
       p('M-10 24L-5 21L-9 33Z M8 28L13 29L12 34Z M19 21L25 23L25 28Z',snow,1.2);if(bite>0&&k===1){khBestiary.ctx.save();khBestiary.ctx.globalAlpha*=bite;p("M-7 1L5 4L1 9L0 15L-6 20L2 19L7 14L1 18L-4 16L-4 10Z M6 18L15 18L23 22L17 22L13 21L10 26L8 23L3 22Z","#8c431f");p("M-8 6L6 9 M-7 11L6 13 M-4 18L6 17",null,1.25,"#764024");khBestiary.ctx.restore()}
     });end()
   }
   at(-21,3,.1*sw+(k===2?-.13:0)-.14*A.stroke-.24*cast-(k===2?.17:.52)*A.lag);
   tile('tail',-92,-29,100,76,()=>{
     if(k===2) {
       for(let i=0;i<3;i++){
         at(-6,1,.28-i*.27);
         p('M5 -7Q-58 -10 -81 22Q-41 17 -15 8L7 6Z',rust,2);
         p('M-2 -5Q-41 -6 -76 20L-31 9L2 1Z',flame);
         p('M-10 -2L-29 3L-69 18L-36 3Z',sun);gem(-57,13,5,red);end()
       }
     }else for(let i=0;i<4;i++)quill(-i*2,0,PI-.53+.26*i,1.35+.69*sin(i*.9),...(k?col:[red,flame,sun]),k===1)
   });end();
   tile('body',-46,-40,98,84,()=>{
     p('M-41 8Q-14 -24 14 -28L36 -35L46 -3L28 24L6 37L7 28L-13 30L-9 25Z',col[0],3);
     p('M-19 4L3 -20L34 -30L41 -2L29 18L12 30L14 21L-4 26L2 20Z',col[1]);
     p('M-5 -8L28 -15L30 5L18 22L18 12L5 16L9 8Z',col[2]);
     if(!k)p('M10 -13L25 -32L17 -9L8 -4L14 10L-12 -3Z',red,1.3);
     else p('M-2 2L9 4L26 -5L38 -14L29 6L17 17L10 11L0 12Z',cream,1.4);
     gem(10,16,6,k===1?red:ice)
   });
   at(40+8*bite,-24+sw*2+(k===1?-3:8)*bite+16*A.headDrop,-.25*cast+.15*bite+.07*sw+.48*A.lag);
   at(12,8,.43*bite);
   tile('beak',-8,-8,49,26,()=>p(k===1?'M-6 -4L17 4L9 11L-3 5Z':k===2?'M-4 -2L25 -3L11 5L0 5Z':'M-4 -4L26 2L2 4Z',k?gold:cream,1.6));end();
   tile('face',-52,-41,104,77,()=>avianFace(k));if(A.headDrop>.5)p("M-10 -5L9 -1L4 6L-4 6Z",ink);end();
   at(-9,-4,(k===2?-.08:.07)+up*.75,1-.43*A.lag,1-.36*A.lag);
   tile('wing',-96,-91,110,114,()=>nearWing(k));
   if(!o.low&&k!==1&&A.drop<.6)for(let i=0;i<3;i++)shine(-49-i*12,-29+12*A.rhythm(4,i*2),2+cast*2+A.rhythm(6,i),k?cream:sun);
   end();end()
 }
 khBestiary.add('qinpi',220,159,o=>bird(1,o));
 khBestiary.add('gu',224,161,o=>bird(2,o));
 // 九婴。水首和火首分色，颈部各有相位。九首连啼时向中央汇拢，水幕升起后收颈护心。
 const rivers=[['#142844','#24698a','#4bbebd','#94fffc'],['#5b1b36','#b32d29','#ff6d22','#ffdc6a'],['#302039','#7c5143','#dea744','#fff6a1']];
 function dragonHead(k){
   const [d,m,f,g]=rivers[k];
   p('M-13 10L-24 4L-16 1L-27 -7L-16 -8L-24 -20L-8 -14L-2 -24L4 -15L14 -16L13 -9L23 -4L24 2L17 6L9 4L-1 9L-6 15Z',m,2.4);
   p('M-14 5L-20 4L-9 1L-19 -5L-8 -6L-18 -16L-2 -11L4 -14L7 -6L18 -4L12 2L-4 4L-8 10Z',f);
   if(!k){
     p('M-12 -7L-26 -23L-12 -18L-6 -10L-9 -15L-2 -24L-2 -9Z',g,1.6);
     p('M-24 -21L-10 -14L-13 -14Z M-5 -16L-2 -21L-2 -13Z',snow)
   }else{
     p('M-9 -10Q-20 -12 -21 -27L-15 -20L-14 -24L-6 -17Q-8 -24 -4 -28L0 -21L-1 -14Z',k===2?gold:red,1.7);
     p('M-9 -12L-18 -22L-13 -19L-13 -21L-6 -14L-4 -23L-2 -18Z',g)
   }
   p('M-16 -4L-3 -10L6 -5L16 -6L10 0L3 -1L-6 4Z',ink,1.3);
   p('M-7 -7L4 -4L-1 -2L-4 -2Z',g);
   p('M-4 -6L3 -4L-1 -3Z',snow);
   p('M-18 -9L-3 -13L7 -6L-3 -9Z M10 -9L16 -8L23 -3L14 -5Z',g);
   p('M10 1L17 3L14 9Z M2 3L8 3L6 8Z M19 2L24 1L22 6Z',cream,1.1);
   oval(19,-2,1.7,1.2,ink);
   if(k===2)gem(5,-12,4,red)
 }
 function coil(k){
   const [d,m,f,g]=rivers[k];
   p('M-17 -1Q30 -24 -4 -54Q-22 -75 1 -98L14 -95Q-5 -70 11 -61Q51 -24 11 8L-9 14Z',d,3);
   p('M-8 3Q23 -19 7 -47L-2 -57L-9 -72L1 -91L10 -95Q-9 -73 7 -57L22 -46L26 -26L15 -2Z',m);
   p('M-4 -74L0 -87L-8 -72L-6 -57L-15 -65L-13 -52L-4 -39L-13 -44L-6 -29L6 -19L-4 -17L-15 -2L5 5L10 -21Z',d,1.75);
   p('M-7 -69L-9 -57L-2 -46L-11 -58L-4 -42L3 -37L-4 -34L4 -25L-4 -29L-2 -23L10 -15L5 -33Z',f);
   p('M6 -87L0 -76L2 -64L9 -59L15 -53L6 -59L-1 -64L-3 -74Z M11 -51L18 -49L24 -40L21 -30L18 -34Z M17 -31L21 -25L15 -14L15 -20Z M13 -20L11 -12L1 -6L4 -9Z',g);
   for(let i=0;i<3;i++){
     at(6+sin(i*1.5)*7,-58+i*18,-.65+i*.5);
     p('M-10 -5L0 1L11 -3L8 0L2 4L-6 2Z',d,1.5);p('M-8 -5L0 -1L7 -3L1 1Z',f);end()
   }
 }
 function brood(){
   p('M-85 2Q-89 -29 -54 -25L-13 -21L16 -24L70 -28Q94 -16 88 -3L67 7L28 9L0 7L-47 9L-66 8Z',shade,3);
   for(const d of signs){
     at(0,0,0,d,1);
     const col=rivers[d>0?1:0];
     p('M-8 -6L34 -17L67 -22L81 -16L50 -12L85 -8L74 3L50 7L18 2Z',col[1],2);
     p('M1 -11L29 -14L44 -21L66 -20L32 -10L75 -6L35 1L25 -6Z',col[2]);
     p('M7 -10L29 -15L43 -16L27 -11Z M50 3L72 -6L66 1Z',col[3]);
     p('M6 -40L26 -46L28 -34L49 -38L39 -23L50 -25L39 -11L8 3Z',col[0],2.5);
     p('M11 -35L26 -40L21 -26L43 -34L27 -15L40 -19L22 -7L7 -4Z',col[2]);
     p('M24 -35L17 -22L20 -32Z M19 -16L34 -28L25 -17Z',col[3]);end()
   }
   p('M-27 -35L-11 -32L0 -43L11 -32L28 -37L16 -8L0 8L-17 -6Z',shade,3);
   p('M-26 -33L-13 -28L0 -37L12 -28L25 -33L14 -15L11 -23L0 -31L-11 -23L-15 -15Z',gold);
   p('M0 -32L11 -15L0 1L-12 -15Z',copper,2);gem(0,-16,11,sun,snow)
 }
 khBestiary.add('jiuying',308,195,o=>{
   const {t,actor:u,cast,bite,bs}=o,wrap=u?.veil?1:0,roar=max(cast,bite,bs.st==='spit'?1:0);
   const heads=[];
   for(let i=0;i<9;i++){
     const d=i===8?1:i%2?1:-1,k=i===8?2:d===1?1:0,m=i===8?0:4-(i>>1),phase=t*2.6+i*1.77,pulse=A.rhythm(2.6,i*1.77),q=A.mv?blend(sin(phase+.9),sin(phase+.9+A.theta),A.mv):sin(phase+.9+(A.idle&&A.p!==1?T*A.p:0)),fall=A.slump(.041*(4-m)),wave=A.mv*sin(A.theta-1.1*m);
     const x=blend(([-9,48,81,108,119][m]+pulse*4-7*cast+6*bite)*d+wave*18+(d===1?23:13)*bite+(m===0?100:0)*A.snap,d*(17+33*m)-6*wave,fall);
     const y=blend(-[158,127,105,75,40][m]+q*4-10*cast+9*wave*d+(.67-m*.2)*bite*50,-35+4*m+4*A.balance,fall);
     const a=13*m*d,b=-25-(4-m)*1.3,dx=x-a,dy=y-b,h=Math.hypot(dx,dy);
     at(a,b,Math.atan2(dx,-dy)-.05*d,d*(.84+.05*pulse),h*.0103);
     tile('neck'+k,-23,-104,63,125,()=>coil(k));end();
     heads.push([x,y,d,k,q,pulse]);
   }
   at(0,-11-4*A.rise+7*A.sink,0,1,1-.01*A.mv*(1-cos(A.theta))-.31*A.drop);
   tile('heart',-98,-49,198,64,brood);
   if(!o.low)glow(0,-17,15+12*cast,wrap?ice:sun,.27+.09*A.rhythm(3)+cast*.24);end();
   for(const [x,y,d,k,q,pulse]of heads){
     const scale=k===2?1.19:.89,open=min(1,.18+.13*pulse+roar*(.85+.12*q)-.42*A.lag);
     at(x,y,d*(q*.12-.17*cast+.34*bite+.44*A.headDrop),d*scale,scale);
     at(-3,3,.06+.59*open);
     tile('jaw'+k,-12,-6,42,23,()=>{
       p('M-6 -3L25 -1L24 8L6 11L-8 5Z',rivers[k][1],2);
       p('M-3 -2L22 1L19 5L3 5Z',ink);
       p('M4 6L7 1L10 7Z M14 5L18 -2L19 6Z',cream,1);
       p('M4 8L22 6L15 8Z',rivers[k][3])
     });end();
     tile('snout'+k,-31,-32,63,54,()=>dragonHead(k));if(A.headDrop>.7)p("M-8 -8L5 -5L0 0L-4 -1Z",ink);
     if(roar>.2&&!o.low)shine(21,6,open*6,rivers[k][3]);end()
   }
 });
})();
// 黑水玄宫与流波海墟。狐尾、雕翼、龙颌、独蹄、两螯与鲸鳍各自绕关节运动。
(()=>{
 const {p,oval,at,end,tile,gem,shine,line,glow,ink,gold,ivory,white,pairs}=khBestiary;
 const {sin,cos,PI,max,min,abs}=Math;
 const coal='#252037',plum='#652d51',wine='#992c4b',red='#e64542',coral='#ff8051',fire='#ffb341',sun='#ffec79',egg='#ffeee3',bronze='#a36039';
 const aqua='#58e8d3',foam='#cefff7',sky='#5cceff',deep='#162641',sea='#194877',lake='#267fb0',shell='#c3e2e1',gray='#786379';
 function stare(x,y,r,tint,blink){
   at(x,y,0,r,r*(1-.88*blink));
   p('M-9 -4Q0 -4 9 0Q-1 10 -9 -4Z',tint,2);
   p('M0 -2L4 -1L2 3Z',ink);oval(-3,-1,1.5,1.1,white);end()
 }
 const wink=t=>max(A.headDrop,Math.pow(max(0,A.rhythm(1.62,PI*.5)),330));
 function paws(x,y,k,step,back){
   at(x,y,step,k);
   tile(back?'pawsB':'paws',-15,-11,41,27,()=>{
    p('M-11 -8L9 -7L12 -3Q20 -3 22 9L11 8L4 12L-4 8L-11 10Z',back?coal:deep,2.6);
    for(let i=0;i<3;i++){at(i*10-7,i===1?4:2,-.29);p('M-4 0L1 -3Q7 1 7 9L-3 5Z',back?'#b1959b':ivory,1.7);end()}
   });end()
 }
 khBestiary.add('kun',308,175,({t,mv,cast,bite,bs,actor,dead,low})=>{
   const wave=A.rhythm(2.1,mv), surge=actor?.m5deep?1:0, flap=A.rhythm(2.1,.52), mouth=max(bite,cast*.72)+.09*A.lag;
   at(1+10*bite-9*cast,-81+4*wave+9*A.stroke-6*cast+23*A.sink,.025*flap-.15*cast+.063*bite-.13*A.hurt+.065*A.beat+.084*A.drop);
   at(-66,-2,-.18*wave+.06*A.rhythm(4)-.16*bite-.39*A.stroke+.36*cast-.35*A.lag-.38*A.tuck);
   tile('flukes',-75,-68,95,124,()=>{
      p('M18 -10L-6 -14Q-24 -56 -65 -63L-51 -42L-64 -47L-55 -34L-68 -35Q-51 -6 -31 -5L-19 0L-26 7Q-53 12 -69 40L-57 38L-61 49L-44 44L-49 50Q-26 47 -13 28L-4 15L17 7Z',deep,3);
      p('M13 -8L-11 -10Q-19 -44 -59 -58L-40 -34L-59 -43L-42 -24L-60 -31Q-40 -8 -24 -8L-12 -1L-18 9Q-40 11 -63 38L-46 32L-55 43Q-28 41 -12 19L-1 11L14 5Z',lake);
      p('M-55 -55Q-25 -41 -15 -18L-43 -42L-37 -42ZM-54 -25L-25 -11L-39 -13ZM-55 34Q-32 13 -14 13L-31 21L-28 23L-41 30L-34 23ZM-50 39L-25 27L-33 34Z',aqua);
      p('M-19 -14L-10 -6L8 1L-12 2L-36 -18L-18 -9L-33 -31ZM-43 29L-11 6L-4 7L-18 14L-27 24L-24 19Z',sea);
      p('M-9 -9L6 -5L-1 5L-9 8L-4 2Z',ivory)
   });end();
   at(-13,-35,-.09*flap+.31*cast-.6*A.headDrop);
   tile('dorsal',-72,-47,105,58,()=>{
     p('M30 -2L4 -28L-15 -35L-10 -29L-34 -40L-30 -32L-68 -42Q-43 -24 -41 -6L-51 -8L-43 9Z',deep,3);
     p('M16 -11L-6 -25L-5 -19L-29 -34L-21 -24L-59 -38Q-39 -27 -35 -6L-23 -10L-26 -4Z',lake);
     p('M-33 -26L-9 -17L-13 -12L-20 -13ZM-51 -35L-23 -19L-34 -15Z',sky)
   });end();
   at(29,14,-.62+flap*.11+.37*A.stroke-.5*cast+.42*A.drop,.56,.49);
   fin();end();
   at(42,0,0,1,.62+mouth);
   p('M-18 2L52 -2L39 14L45 18L19 17L-9 20Z','#612742',2.5);end();
   at(43,0,.04+.405*mouth);
   tile('jaw',-47,-8,146,55,()=>{
     p('M-45 0L75 -5L94 0Q76 41 19 42L-27 31Z','#6386a4',3.1);
     p('M-21 6L86 1Q68 24 28 27L-26 25Z',plum,2);
     p('M0 23L26 12L61 15L76 9L67 17L24 25Z','#d46174');
     p('M-16 28Q46 40 84 11Q69 32 18 39L30 35L2 36Z',shell);
     for(let j=0;j<5;j++){at(27+j*11,25-j*2.5,.15);p('M-3 1L0 -8L5 -1Z',ivory,1.55);end()}
   });end();
   tile('whale',-83,-64,230,107,()=>{
     p('M-81 9L-73 -17Q-38 -26 -24 -42L-10 -40Q18 -55 48 -55L45 -60L71 -55L81 -59Q124 -53 141 -16L139 -6L143 -3L125 5L92 7L57 21L45 33L8 39L-28 27L-24 32L-54 18Z','#19335a',3.3);
     p('M-77 4Q-43 -9 -23 -30L-8 -29Q8 -44 36 -47L27 -40L54 -48L71 -47L81 -54Q123 -47 135 -17L128 -14L87 -17L65 -8L57 -17L47 -10L53 -1L26 16L-2 16L-12 14L-8 21L-31 16L-42 11Z',sea);
     p('M-74 -8Q-51 -18 -25 -38L-6 -36L7 -42L1 -35L28 -44L9 -31L-3 -30L-20 -15L-18 -29L-40 -17L-38 -11L-51 -13L-58 -5Z M26 -40L55 -54L76 -51L65 -45L41 -45L43 -41L32 -37Z M85 -53L104 -44L89 -39L76 -41Z',lake);
     p('M-68 11L-50 9L-33 16L-36 11Q-3 24 27 14L36 8L53 8L74 0L103 0L127 -7L139 -4L118 2L93 4L51 23L43 31L13 37L-21 25L-13 25L-32 21Z','#78aac3');
     p('M-23 20Q-3 27 18 21L48 15L36 23L14 26L21 29L9 31L18 35L-7 28ZM75 5L90 4L68 11L50 19L53 13Z',shell);
     p('M-41 -22L-23 -37L-8 -35L-15 -33L-21 -35ZM1 -40L34 -50L14 -41L9 -42ZM51 -56L70 -52L54 -52Z',sky);
     for(let j=0;j<3;j++){at(68-j*13,-30+j*3,.055*j,1-.07*j);p('M-8 -8L6 6L-5 27L-3 11L-7 8L-3 4Z',deep,1.6);p('M-4 -2L3 6L-3 18L-1 7Z',aqua);end()}
     p('M67 -34L78 -45L92 -35L115 -36L130 -22L116 -21L84 -8L88 -15L73 -16L82 -20Z',deep,2);
     p('M60 -42L73 -46L91 -35L107 -32L102 -26L87 -22L82 -31L70 -31L75 -36Z',gold,2.2);
     p('M65 -42L74 -43L90 -33L104 -31L86 -31L79 -37L83 -36Z',ivory);
     p('M116 -7L127 -16L133 -11Z',ink);
     p('M113 -23L126 -22L102 -10L93 -11Z',aqua);
     gem(81,-34,5.6,sky);gem(119,-32,3.8,aqua)
   });
   stare(103,-21,1.25,sun,wink(t));
   at(22,11,-.2+A.rhythm(2.1,1.5)*.18+.37*cast-.28*A.beat-.34*bite+.45*A.lag);fin();end();
   function fin(){
      tile('fin',-90,-6,101,61,()=>{
       p('M7 -1Q-12 -4 -29 7L-58 16L-50 17L-83 32L-75 34L-87 48L-49 45L-53 50L-26 41L-9 25L-8 32Q5 18 7 -1Z',deep,2.9);
       p('M4 1L-26 10L-48 17L-32 14L-74 30L-54 26L-80 44L-46 40L-23 31L-34 40L-8 20Z',lake);
       p('M-10 9L-46 17L-34 13L-11 5ZM-17 13L-63 27L-48 25ZM-9 11L-59 38L-74 43L-51 31ZM-9 14L-36 36L-27 33Z',aqua);
       p('M1 4L-8 18L-14 16L-10 14L-19 13L-9 9L-16 9Z',ivory)
      });
   }
   if(!low&&!dead){
     for(let j=0;j<8;j++){const x=29-j*13,y=-29+3.62*j+8*sin(j*3.98),l=A.rhythm(2,j+.4);shine(x,y,2+l+surge,foam);if(surge)glow(x,y,9,aqua,.3)}
     at(98,3,-.11+.08*flap);
     p('M-8 1C5 9 31 -7 48 3C33 -1 8 14 -8 5Z',gold,1.5);end();
     for(let i=0;i<3;i++){at(-12-13*i,1+A.rhythm(3,i)*3,-.38,.85-.12*i);p('M-9 -8L0 -4L8 -14L5 -3L-2 2Z',sky);end()}
     glow(79,-33,10+cast*10,aqua,.42)
   }
   end()
 });
 khBestiary.add('yayu',290,154,({t,bite,cast,mv,walk,bs,actor})=>{
   const step=sin(walk)*mv,sw=A.rhythm(3,PI*.5),gasp=max(bite,cast*.63),toss=bs.gesture==='潜入';
   at(-54,-37-6*A.rise+14*A.sink,.12*sw-.24*cast+.24*A.beat-.16*A.lag,.85);
   tile('barb',-92,-65,108,79,()=>{
      p('M13 -15Q-38 -5 -48 -24L-45 -37L-65 -30L-66 -36L-55 -41L-83 -63L-85 -29L-77 -33Q-66 18 -1 9Z',coal,3.4);
      p('M7 -9Q-38 0 -54 -25L-55 -16Q-65 -21 -71 -35L-61 -41L-80 -57L-80 -34L-75 -38Q-55 13 -25 3L2 6Z','#ba3233');
      p('M-74 -49L-64 -42L-71 -41ZM-57 -15Q-50 -6 -34 -4L-47 -4Z',coral);
      p('M-44 -14L-35 -19L-20 -1L-29 7Z',bronze,2);
      p('M-41 -13L-34 -16L-29 -10L-38 -8Z',gold);
      gem(-32,-7,4,aqua)
   });end();
   function leg(x,y,a,far,front){
     const h=(far?-1:1)*(front?1:-1);at(x,y-max(0,A.beat*h)*11+12*A.flex+2*cast-4*A.thrust,a+(front?-.93:1.07)*A.flex+(front?-.35:.25)*cast,far?.87:1);
     tile(far?'distant':'close',-23,-25,46,66,()=>{
       p('M-19 -14Q-2 -33 16 -15L14 1L19 9L9 15L5 26L14 32L-8 37L-16 19L-13 13L-20 17L-15 2Z',far?'#5c2940':'#af3032',3);
       p('M-18 -6L-4 -17L-8 -11L10 -15L1 4L6 -9L-6 -6L-7 3L-12 4Z',far?wine:coral);
       p('M-14 17L9 14L10 22L-11 26Z',bronze,2);p('M-12 18L6 16L1 19L-10 22Z',gold)
     });
     at(-4,31,-a*.4,1,1);paws(front?4:0,0,1.04,0,far);end();end()
   }
   leg(-33,-45,.14-.43*step,true,false);leg(44,-47,-.31+.45*step,true,true);
   at(-10-6*cast+8*bite,-54+sw*2-7*A.rise+8*cast-5*A.thrust+24*A.sink,-.055*sw-.1*cast+.16*A.drop);
   tile('spines',-63,-68,136,99,()=>{
     p('M-61 18L-57 -2L-55 -27L-43 -19L-41 -43L-28 -33L-23 -57L-9 -41L-3 -61L12 -44L17 -65L34 -46L67 -34L69 -3L57 13L31 25L13 20L5 28L-17 15L-34 25L-49 19Z',coal,3.4);
     p('M-52 -23L-40 -12L-39 -35L-25 -18L-22 -47L-7 -30L-6 -43L5 -30L2 -17L-19 -11Z',wine);
     p('M-56 9L-31 -19L-29 -14L-8 -30L5 -20L20 -34L55 -38L58 10L32 21L25 11L10 17L-4 10L-23 14L-19 6L-45 13Z','#c02e28');
     p('M-54 5L-33 -14L-30 -10L-12 -24L-4 -22L-19 -11L-14 -12L-32 2L-33 -5ZM-1 4L15 -17L39 -28L30 -15L26 -17L11 -5L15 -6L8 4Z',coral);
     p('M-29 -19L-11 -37L-3 -36L6 -14L1 -5L4 5L-5 13L-13 10L-12 -6Z',bronze,2.6);
     p('M-25 -18L-10 -34L-5 -32L-11 -26L-9 -25L-22 -15ZM1 -14L-5 -25L-5 -14Z',gold);
     gem(-10,-13,8,aqua);p('M10 -45L23 -33L18 -54L28 -43L25 -32L37 -29L13 -13L21 -34Z',red)
   });
   glow(-10,-13,11+5*cast,aqua,.47);end();
   leg(-51,-43,.36+.42*step,false,false);
   leg(16,-42,-.33-.42*step-bite*.59,false,true);
   at(49+25*bite-11*cast+5*A.drop,-80+sw*2+7*cast-7*A.rise+14*bite+44*A.headDrop,-.06-.26*cast+.185*bite+.23*A.lag-.09*A.hurt);
   tile('manes',-62,-53,92,93,()=>{
      p('M24 -37L-20 -51L-4 -36L-51 -51L-28 -30L-59 -34L-40 -16L-59 -10L-35 -2L-55 14L-35 13L-42 26L-16 23L-20 37L8 24L22 6Z',coal,3);
      p('M-43 -46L-20 -35L-7 -23L-18 -29L-16 -22L-29 -25ZM-44 -25L-24 -24L-5 -10L-19 -13L-22 -9ZM-45 7L-12 -5L-31 10L-30 5ZM-29 22L-11 13L-18 20L-8 17L-14 29Z','#833245');
      p('M-42 -11L-13 -8L-24 0ZM-29 14L-6 -3L-13 9Z',coral)
   });
   at(3,3,0,1,.4+gasp);
   p('M-5 -2L59 -4Q14 4 37 17L0 17Z','#602235',2.5);end();
   at(5,5,.05+.48*gasp);
   tile('shark',-11,-9,76,43,()=>{
      p('M-8 1L61 -6L56 15L35 26L9 30L11 23L-3 27Z',wine,2.8);
      p('M7 7L57 -1L44 15L15 19Z','#58203b');
      p('M-1 15L25 24L54 14L35 24L15 25Z',coral);
      p('M43 12L55 -6L53 13ZM33 17L38 4L41 13ZM23 17L28 8L31 17Z',ivory,1.7)
   });end();
   tile('visage',-46,-66,122,93,()=>{
     p('M-1 -21L-23 -41L-42 -49L-24 -47L-30 -63L-10 -44L-3 -59L-2 -40L15 -25Z',bronze,2.8);
     p('M-25 -56L-9 -42L-5 -46L-4 -38L6 -27L-16 -39Z',ivory);
     p('M-26 -30L2 -32L16 -46L30 -29L45 -16L65 -17L72 -8L61 4L42 5L34 8L15 6L-3 21L-1 11L-22 16L-13 5L-43 8L-24 -4L-40 -9L-24 -13L-38 -23L-13 -20Z','#aa3435',3.2);
     p('M-32 -5L-10 -11L-21 -17L-10 -17L-12 -25L3 -25L16 -42L24 -28L33 -23L11 -20L5 -7L-5 3L-26 6L-11 -4Z',coral);
     p('M-19 -17L17 -22L39 -13L40 -2L17 -3L7 0L-5 10L4 -4Z',ink);
     p('M-11 -25L9 -26L5 -24L25 -20L31 -14L9 -18L0 -16Z',gold,1.8);
     p('M35 -13L59 -15L67 -9L50 -9L42 -4ZM-33 5L3 -7L-13 3Z',ivory);
     p('M33 5L50 2L45 20L42 13ZM21 5L33 4L31 15Z',ivory,2);
     p('M63 -13L69 -10L62 -7L55 -9Z',ink)
   });
   stare(19,-10,1.32,aqua,wink(t));at(56,0,-.09+.08*A.rhythm(4));
   p('M-6 0Q0 9 25 1Q8 13 -6 4Z',ivory,1.4);end();
   end()
 });
 // 夔。独蹄承重，鼓钉与雷骨交错发亮。
 khBestiary.add('kui',208,162,({t,bite,cast,walk,mv,rage,dead,low})=>{
   const step=(1-cos(walk))*.5*mv,whirl=A.rhythm(4.35),lift=-25*step+3*whirl-21*cast+10*A.snap+22*A.sink;
   at(12*A.stroke+14*bite-21*A.drop,-34+1.5*whirl*(1-A.flex)-30*step-28*cast-9*A.sink,-.31*A.stroke+.28*cast-.33*bite+1.36*A.flex);
   tile('hoof',-29,-27,70,63,()=>{
     p('M-26 -23L26 -19L16 12L30 17L36 29L13 32L8 27L3 32L-24 30L-20 17L-13 13Z',coal,3.4);
     p('M-20 -17L20 -13L16 -2L-5 2L-12 -2L-9 9L-14 12Z M-16 18L2 17L9 24L-20 26ZM13 17L27 19L30 26L15 24Z','#6895ac');
     p('M-18 6L20 2L22 10L-18 16Z',gold,2.8);
     p('M-15 9L8 6L-13 13Z',ivory)
   });end();
   at(0,-72+lift,-.04*whirl-.18*cast+.13*bite+.24*A.drop-.17*A.hurt);
   at(-51,-1,.1*whirl-.25*A.stroke+.13*cast-.27*A.lag);
   p('M-11 -8Q-36 -14 -32 6L-43 17L-35 13L-34 31L-22 13L-20 21L-14 8L-20 1L4 3Z',coal,3.2);
   p('M-30 5L-23 1L-22 11L-25 9L-32 22Z',sky);end();
   tile('pelt',-83,-72,142,114,()=>{
     p('M-72 18L-78 -1L-71 -9L-79 -11L-65 -26L-74 -39L-52 -35L-59 -51L-37 -41L-48 -59L-16 -53L-26 -65L1 -56L6 -68L24 -54L47 -54L38 -46L55 -31L37 22L15 34L-10 33L-16 37L-55 27L-49 32Z','#263453',3.6);
     p('M-74 -32L-56 -29L-60 -37L-47 -31L-52 -44L-37 -36L-18 -40L-36 -54L-1 -47L-11 -54L14 -44L26 -34L-41 11L-58 2L-51 10L-68 3L-60 -15Z','#4c7699');
     p('M-64 -34L-53 -30L-48 -23L-53 -26ZM-40 -52L-20 -50L-10 -40L-25 -43ZM-18 -62L1 -54L9 -48L-7 -53Z',shell);
     p('M-61 -3L-49 20L-59 17L-52 22L-26 27L-43 17L-44 3Z',lake);
     p('M-57 -51L-39 -39L-52 -43ZM-29 -54L-11 -51L-20 -55Z',sky)
   });
   at(50+4*bite,-13+3*whirl+.9*A.rise+7*A.lag,.06+.15*bite-.14*cast+.19*A.lag);
   at(22,14,bite*.52);
   p('M-15 -3L22 -1L17 13L-5 15L-11 9L-22 7Z',coal,2.8);
   p('M-4 3L19 2L11 9L-5 10Z',red);end();
   tile('ox',-56,-61,103,108,()=>{
     p('M-14 28L-16 43L-29 34L-32 39L-42 16L-51 18L-42 -10L-53 -15L-39 -34L-54 -47L-27 -46L-35 -57L-4 -50L8 -58L25 -44L20 -39L29 -31L28 -15L42 -6L42 12L32 21L7 20L-5 29Z','#293751',3.4);
     p('M-44 -41L-15 -40L-23 -52L-5 -42L12 -51L18 -40L7 -36L26 -23L23 -16L35 -5L13 11L-11 5L-9 19L-23 17L-22 31L-35 10L-31 -5L-41 7L-34 -17L-21 -25Z','#6286a2');
     p('M-33 -36L-8 -36L4 -31L-6 -25L-25 -24L-18 -29ZM-30 1L-21 15L-24 5L-10 7L-12 3Z',shell);
     p('M-47 -35L-19 -27L-13 -14L-36 -17Z',deep,2.4);
     p('M-42 -31L-23 -24L-20 -20L-33 -21Z','#c5786b');
     p('M-4 -7L11 -14L33 -11L44 -1L44 11L28 16L10 14L-3 8Z','#c48879',2.8);
     p('M0 4L2 -5L15 -10L35 -7L42 0L21 -3Z','#f5c198');
     p('M9 4L14 -3L18 -2L19 6L13 8ZM32 -1L37 1L39 6L34 7Z',ink);
     p('M-14 -26L13 -20L25 -23L18 -14L7 -10L-3 -11Z',ink);
     p('M-17 -32L14 -30L24 -26L13 -19L1 -21Z',gold,2);
     p('M-9 -29L11 -28L16 -25L10 -24Z',ivory);
     gem(20,-34,5,sky)
   });
   stare(4,-17,1.07,sun,wink(t));
   at(28,12,.22*whirl);oval(0,3,5,8,null,3.8,ink);oval(0,3,5,8,null,2.3,gold);end();end();
   at(-23,-4,-.12+.06*whirl-.15*A.stroke+.43*cast-.33*bite-.86*A.lag,1,.94);
   tile('drum',-52,-49,105,98,()=>{
     oval(0,0,49,46,bronze,3.5);oval(0,-1,46,44,gold,2);
     oval(0,0,36,34,deep,3.5);
     for(let i=0;i<12;i++){
       at(0,0,i*PI/6);oval(0,-39,3,3,bronze,1.2);oval(-1,-40,1.3,1.3,ivory);
       p('M-4 -32L0 -24L4 -32Z',lake);end()
     }
     p('M4 -31L24 -28L4 -4L18 -6L-19 32L-9 6L-26 10Z',gold,2.8);
     p('M5 -29L18 -27L-2 -2L8 -3L-13 19L-5 1L-21 6Z',sun)
   });
   glow(-2,-2,32,sky,.22+.33*cast+.08*whirl);
   if(!low&&!dead){
     for(const i of pairs){
       at(0,0,t*i*.59+PI*.5*i);
       p('M17 -41L-13 -47L-6 -52L-31 -51L-14 -55L2 -54L-3 -50Z',sky);
       shine(-6,-51,3+A.rhythm(3),white);end()
     }
   }end();end()
 });
 // 大蟹。八足横行，两螯错拍开合，缩壳时折到甲前并藏起眼柄。
 khBestiary.add('daxie',316,173,({t,bite,cast,mv,walk,actor,dead})=>{
   const closed=actor?.m5k>0?1:0,sw=A.rhythm(3.5),drum=A.rhythm(5,PI*.5),swing=sin(walk)*mv;
   at(-5*cast+6*bite,-55+2*sw+closed*13-6*A.rise+13*A.sink,.022*swing-.092*cast+.091*bite+.05*A.drop);
   for(const i of pairs){
     at(0,0,0,i,1);
     for(let j=0;j<4;j++){
       const s=(j&1?-1:1)*i*mv;
       at(55-5*j,-4+j*10,-.20+j*.09+.13*s*sin(walk)-.19*A.flex-.14*max(0,-s*cos(walk)),1.05-j*.071-closed*.25,.9-j*.018-closed*.29);
       tile('shank',-15,-22,87,41,()=>{
          p('M-12 0L17 -10L29 -19L31 -15L49 -18L66 -10L57 9L24 8L18 14L-5 11Z','#832237',3);
          p('M0 1L24 -9L20 -3L46 -16L60 -11L41 -8L43 -3L30 -5L24 3Z',red);
          p('M18 3L41 1L26 6Z',coral)
       });
       at(56,-5,-.34+j*.33+cos(walk)*s*.31+.74*A.lag,1,.77-j*.038);
       tile('toe',-12,-8,44,65,()=>{
          p('M-8 -4L8 -5L30 20L23 18L23 33L13 52L10 32L2 16Z','#a62e2e',3);
          p('M-2 -2L5 -2L25 17L12 12L12 19Z',red);
          p('M11 30L23 23L14 50Z',ivory,1.8)
       });end();end()
     }
     end()
   }
   if(!closed){
     for(const i of pairs){
       at(i*19,-26+10*A.headDrop,-i*(.18+.08*drum+.62*A.headDrop),i,1-.76*A.flex);
       tile('orb',-23,-50,46,61,()=>{
         p('M-2 8L-10 -34L3 -34L12 1Z','#932a29',3);
         oval(0,-27,16,17,sun,3);oval(-3,-27,4.7,11,ink,1);oval(-7,-26,3,3,white);
         p('M-19 -32L-10 -43L8 -47L19 -38L19 -32L9 -34L-9 -27L-17 -22Z','#d44726',3);
         p('M-12 -34L-8 -40L9 -43L15 -37L5 -39Z',ivory)
       });
       end()
     }
   }
   tile('plate',-79,-42,158,87,()=>{
      p('M-63 15L-75 -1L-65 0L-75 -23L-56 -19L-53 -38L-38 -26L-13 -30L0 -22L15 -30L39 -26L51 -38L55 -20L76 -25L68 -1L76 -2L65 14L35 33L22 30L0 42L-18 30L-36 33Z','#8f2133',3.3);
      p('M-68 -17L-56 -14L-51 -29L-39 -19L-13 -27L0 -18L14 -27L39 -21L49 -30L55 -15L71 -20L61 -1L67 2L46 13L15 19L-3 33L-29 19L-50 19L-62 8Z','#d53d24');
      p('M-67 -19L-58 -6L-45 -3L-53 0L-25 8L-35 -1L-3 3L-18 -18L-37 -11L-38 -18L-48 -22L-49 -14L-39 -8Z',coral);
      p('M2 0L13 -20L24 -24L21 -18L44 -13L48 -20L45 -10L69 -17L56 -4L44 -3L50 -5L28 0L31 -7Z',coral);
      p('M-56 6L-40 4L-29 10L-4 10L0 21L12 8L38 5L61 6L42 13L46 16L19 22L0 36L-13 20L-33 22L-30 18Z','#80182b');
      p('M-41 -9L-19 -18L-9 -12L-23 -12ZM10 0L29 -10L22 -3Z',ivory);
      for(const i of pairs){
        at(0,0,0,i,1);
        p('M20 11L38 9L48 14L28 14L23 19Z',gold);
        gem(49,-5,4.6,sun);gem(36,2,3,ivory);
        end()
      }
      p('M-19 -8L0 -30L19 -8L0 15Z',gold,3);gem(0,-7,13,red,sun)
   });
   for(const i of pairs){
     at(0,0,0,i,1);
     at(10,19,.68*bite+sw*.09+.12);
     p('M-10 -6L5 -11L20 -1L14 12L1 16L6 7L-4 4Z','#b92628',2.5);
     p('M1 14L7 7L14 5L9 12Z',ivory,1.3);end();
     at(63-closed*25+(i>0?16:-11)*bite,-13-14*cast+14*A.flex,-.33+(i>0?.25:-.38)*bite-.38*cast+.07*sw*i+.36*A.drop,1,1);
     p('M-9 -4L15 -21L28 -17L37 1L17 20L2 14Z',wine,3.4);
     p('M-6 -3L16 -16L21 -7L-3 7Z',red);
     at(30,-11,closed?-1.58:.475+sw*i*.1-.12*cast+(i>0?1.05:-.25)*bite+1.1*A.headDrop,1,1);
     tile('pincer',-37,-69,75,86,()=>{
       p('M-12 12L-32 2L-35 -16L-23 -11L-25 -28L-5 -37L3 -30L8 -48L14 -44L25 -65L33 -45L29 -28L34 -20L27 -1L14 11Z','#ab2433',3);
       p('M-27 -2L-23 4L-17 -19L-2 -27L3 -18L16 -31L24 -29L30 -19L25 -13L27 -18L16 -1L18 1L5 7L-12 7L-4 -2Z',red);
       p('M1 -6L14 -22L18 -15L22 -18L16 -5L11 -7L6 0L-3 2Z',coral);
       p('M-17 -19L-4 -28L1 -21L-5 -13L-7 -20Z',fire);
       p('M22 -28L25 -22L20 -20ZM-8 -17L-2 -14L-7 -10Z',ivory);
       p('M-16 3L-10 -3L14 4L0 7Z',plum);
       p('M12 -40L25 -63L31 -46L25 -32Z',ivory,2.2);
       p('M-13 -5L-7 -12L-2 -8L-9 -4Z',gold)
     });
     at(-15,-11,-.69-.13*drum+.82*bite-.27*cast+.68*A.lag);
     tile('thumb',-26,-51,33,58,()=>{
       p('M-10 3L-22 -9L-18 -14L-23 -28L-14 -49L-1 -34L-5 -25L4 -18L-4 -15L3 -8Z',red,3);
       p('M-20 -26L-14 -46L-3 -33L-5 -28L-11 -31Z',ivory,1.6);
       p('M-14 -11L-7 -7L-12 -2Z',coral)
     });end();end();end();end()
   }
   if(!dead){shine(1,-10,3.2+cast*2+sw,ivory);if(closed)glow(0,-7,27,fire,.65)}
   end()
 });
})();
// 北极天柜、天倾墟。角、羽和鳞片的支点都落在各自的躯干上。
(()=>{
 const {p,oval,at,end,tile,gem,shine,line,glow,ink,gold,ivory,white,pairs}=khBestiary;
 const {sin,cos,PI,max,min,abs}=Math, copper='#a15839', ember='#ff5239',sun='#ffcc59',jade='#87ff8c',ice='#adffff';
 function eye(x,y,k,hue,blink=0){
   at(x,y,.06,k,k*(1-.89*blink));
   p('M-12 -5L-5 -4L10 -6Q7 6 0 6Q-5 6 -12 -5Z',hue,2.1);
   p('M0 -4L3 -4L1 4L-1 1Z',ink);oval(-2,-1,2.7,1.7,white);end()
 }
 function fang(x,y,ang,k){
   at(x,y,ang,k);
   p('M-5 0L5 -1Q3 10 -5 16Q0 8 -5 0Z',ivory,1.65);
   p('M-5 0L3 0L-1 2L-1 7Z','#c48965');end()
 }
 const flick=(t,f=1)=>max(A.headDrop,(A.rhythm(f*1.61,PI*.5+f*1.61+t-A.t)-.994)*166);
 function feet(x,y,q,back,hoof,far,strike=0){
   const pale=hoof?'#7cb9bc':'#c18a80', skin=hoof?'#345066':'#744452',golden=hoof?'#d1a468':'#e86d46';
   const up=max(0,(back?1:-1)*(far?-1:1)*A.beat); at(x+33*strike,y-13*up+15*strike-40*strike*(1-strike)+13*A.flex+2*A.wind,-.59*q+(back?.04:-.08)-1.08*strike-(far?.22:0)+(back?.95:-.97)*A.flex,back?.93:1,far?.89:1);
   at(back?-6:1,23+17*strike,.45*q-.31*strike+(back?.34:-.29)*A.lag);
   tile('ankle',-26,-22,59,56,()=>{
     p('M-12 -13L10 -16L16 -6L12 4L22 18L25 29L-13 29L-16 11L-21 8Z',far?'#312f42':'#322738',3);
     p('M-12 -15L13 -15L19 0L11 7L-2 3L-22 1Z',skin,2.5);
     p('M-15 -8L1 -13L13 -11L17 -3L1 -7L-6 0Z',pale);
     p('M-16 7L-6 10L13 6L15 12L-6 15L-14 12Z',golden,1.7);
     if(hoof){
       p('M-12 16L2 16L7 27L2 30L-14 28Z M5 15L17 13L28 24L26 29L11 29Z','#1e1c2e',2);
       p('M-8 18L-2 18L1 24L-6 23Z M9 17L17 15L24 22L16 20Z',pale)
     }else for(let j=0;j<3;j++) fang(0+j*9,21,-.86,.77);
   });end();
   tile('leg',-32,-29,64,62,()=>{
     p('M-26 -12L-10 -26L10 -22L21 -11L26 2L21 5L22 15L7 26L-10 24L-15 15L-23 17L-20 8L-29 1Z',skin,3);
     p('M-22 -9L0 -21L17 -10L18 1L5 -4L-14 6L-11 -4Z',pale);
     p('M-24 -6L-8 -17L6 -16L-7 -12L-15 -6Z',ivory);
     p('M-20 10L-3 13L15 2L16 14L3 22L-11 19Z','#302738');
     p('M-10 11L1 -1L14 1L19 13L9 18L0 14Z',golden,2);p('M0 7L7 1L12 5L10 12Z',skin)
   });
   end()
 }
 khBestiary.add('tg_longchi',256,152,({t,actor,walk,mv,cast,bite,bs,low})=>{
   const flare=actor?.m6fl?.nd!=null?1:0, q=sin(walk)*mv,breath=A.rhythm(2.92),f=flare+cast;
   feet(-23,-52,-q,true,false,true);feet(55,-51,q,false,false,true);
   at(-63,-69+25*A.sink-5*A.rise,.16*A.rhythm(3)+.28*A.stroke+.24*cast-.41*A.lag);
   tile('tail',-63,-34,83,69,()=>{
     p('M18 19Q-30 41 -41 -6L-34 -10L-46 -13L-57 -29L-34 -23L-21 -31L-16 -23L-28 -8Q-14 8 9 -7Z','#68364b',3);
     p('M-46 -21L-35 -19L-26 -24L-24 -21L-29 -15L-37 -15Z M-32 -5Q-21 18 0 6L-13 17Z','#ff854a');
   });end();
   at(-11+7*bite-6*cast,-70+2.2*breath-6*A.rise+8*cast+26*A.sink,.035*breath+.053*bite+.12*A.drop-.08*A.hurt);
   // 脊背是一整列逆向嵌叠的甲片，翻鳞时依次翘起。
   tile('belly',-78,-39,147,83,()=>{
     p('M-73 7Q-81 -35 -19 -33Q44 -42 64 -8L58 15Q15 58 -42 27Z','#37233e',3.4);
     p('M-57 6L-21 4L-6 15L44 -3L36 21L18 30L-27 24Z','#e94e3c');
     p('M-56 3L-31 5L-17 -1L9 3L-8 12L-34 10Z M-22 19L-6 15L20 12L12 21L-4 24Z','#a25c65',2)
   });
   for(let i=0;i<5;i++){
     at(-54+22*i,-7-10*sin(i*.72),-.51+.19*i+.09*breath+.36*f+.025*A.rhythm(4,-i)-.38*A.lag);
     tile(i%2?'plate1':'plate2',-35,-62,58,91,()=>{
       p('M-9 -12L-26 -46L-17 -44L-12 -57L-2 -31L6 -40L10 -12Z',i%2?'#a26162':'#734652',3);
       p('M-21 -41L-14 -35L-12 -50L-7 -32L-12 -28Z','#db9177');
       p('M-25 -10L-12 -32L10 -24L18 -2L8 18L-4 23L-19 9L-28 5Z','#37263e',3);
       p('M-22 -9L-12 -27L6 -22L-3 -13L-14 -3Z','#a76b73');
       p('M-13 -11L-4 -17L7 -20L12 -6L7 12L-3 16Z','#71455b');
       p('M-15 5L-3 17L1 11L6 18L-4 21Z','#ed744e');
       p('M-16 -22L-12 -27L1 -23L-9 -23L-16 -16Z',ivory);
       gem(0,-3,5,'#ed6533')
     });
     if(f>.2)shine(0,-4,4+3*f,sun);
     end()
   }
   end();
   feet(-52,-53,q,true,false,false);feet(32,-51,-q,false,false,false,bite);
   at(66+10*bite-10*cast,-73+breath*2-6*A.rise-bite*9+42*A.headDrop,.045*breath-.22*cast+.07*bite+.23*A.lag);
   tile('hornFar',-12,-60,60,62,()=>{
     p('M2 -13Q24 -20 31 -53Q42 -28 20 -8L9 -5Z','#bc8c6e',3)
   });
   at(-6,12,.37*bite+.15*cast);
   tile('jaw',-18,-18,77,50,()=>{
     p('M-14 -5L44 -7L49 16L22 25L-4 18Z','#6d3b4a',3);
     p('M-2 8L39 8L42 16L20 18Z','#5a172b');p('M5 22L38 18L34 23L20 24Z','#cd9180')
   });end();
   tile('snout',-48,-67,108,112,()=>{
     p('M-36 -19L-44 -41L-12 -34L2 -39L29 -21L35 -6L53 -3L51 16L36 21L20 15L4 20L-14 39L-17 26L-31 28L-29 19L-40 16L-33 6L-44 -6Z','#6d3a53',3.6);
     p('M-34 -33L-11 -28L-2 -35L17 -24L20 -16L4 -22L-15 -14Z','#d28771');
     p('M-33 -11L-19 -14L-22 0L-7 -5L-15 12L-8 22L-25 19L-21 11L-36 12L-31 3Z','#3a2339');
     p('M-5 -4L8 -18L30 -13L29 -1L19 6L-1 12Z',ink);
     p('M-6 -9L3 -26L27 -18L34 -6L12 -15Z','#ed7343',2);
     p('M4 -21L22 -17L26 -12L10 -17Z',sun);
     p('M26 7L37 -5L51 -1L55 11L47 17L34 16Z','#bf8073',2.7);
     oval(47,7,3,4,ink);oval(36,9,4,5,ink);
     p('M-18 -6Q-40 -20 -34 -62Q-20 -29 -4 -22L-5 -8Z',ivory,3.4);
     p('M-29 -44L-14 -22L-4 -21L-14 -9Z','#b0785f');
     p('M3 14Q11 20 23 17Q12 12 8 -4L-1 2Z',ivory,2.6);
     p('M18 24Q47 38 54 9Q50 40 19 32L10 33Z','#ffca70',2);
   });
   eye(19,-6,.78,f>0?ember:sun,flick(t,1.4));if(!low)glow(18,-6,14,'#ff5f22',.2+.3*cast);end()
 });
 const fjBlue='#225996',fjInk='#182a59',fjCyan='#62c9e7';
 function veil(x,y,a,k,t,u,main){
   at(x,y,a,k,k);
   tile(main?'empress':'court',-24,-34,48,56,()=>{
     p('M-16 5L-22 -18L-9 -14L0 -30L9 -14L22 -18L16 5L22 12L7 12L0 18L-8 12L-21 12Z',main?copper:fjBlue,2.5);
     p('M-18 -13L-7 -10L0 -24L7 -10L18 -13L10 0L-9 -1Z',main?sun:gold);
     p('M-12 -2L0 -15L12 -2L10 9L0 17L-10 9Z',main?white:'#fff0cd',1.9);
     p('M-13 -5L-4 -8L0 -4L4 -8L13 -5L9 3L5 5L0 1L-6 5L-10 3Z',fjInk,1.55);
     p('M-9 5L-2 8L0 14L-7 9Z M9 5L1 8L5 11Z','#d09871');
     p('M-3 10L0 8L4 10L0 12Z','#a03044');
     if(main){gem(0,-9,4,'#d13738');p('M-12 -7L-17 -10L-14 4L-8 7Z M12 -7L17 -10L14 4L8 7Z',gold,1.4)}
   });
   for(const j of pairs){
     at(j*6,0,.15*-j,j,.95-.8*flick(t,1.12)*(1-u));
     p('M-4 1Q1 4 5 -3L0 -1Z',u>.5?sun:ice);
     end()
   }
   if(u>.5)shine(-6,0,3,ivory);
   end()
 }
 function jiufengWing(j,t,up){
   at(j*20,-57,j*(.115*A.breath-.32*up+.47*A.stroke+.45*A.flex),j*(1-.34*A.drop),1-.39*A.lag);
   tile('mantle',-14,-56,130,118,()=>{
     for(let i=5;i>=0;i--){
       at(3,1,.18*i-.46,1-i*.048,1);
       p('M-1 -2Q53 -1 98 -7Q77 14 39 13L2 6Z',fjInk,3);
       p('M28 1Q63 3 91 -4Q74 8 50 9Z',i<2?gold:fjCyan);
       p('M49 3L86 -2L72 4Z',i<3?ivory:ice);
       end()
     }
     p('M-10 -5L8 -16L33 -18L49 -24L45 -17L68 -18L55 -9L65 -7L51 1L51 6L31 10L37 14L26 17L16 22L4 16Z',fjBlue,2.8);
     p('M-5 -4L8 -16L30 -17L44 -21L37 -14L59 -17L37 -9L24 -11L8 -6L11 -1Z',fjCyan);
     p('M4 -3Q41 -14 56 -5Q26 6 7 3L30 10L19 12L11 8Z',fjInk);
     p('M17 -4L33 -7L45 -5L34 -3L36 -1L22 0Z',gold);
     p('M-8 3L10 -9L23 -4L12 1L15 7L7 10Z','#e9a745',1.6)
   });
   end()
 }
 khBestiary.add('tg_jiufeng',261,180,({t,walk,mv,bite,cast,actor,low})=>{
   const still=actor?.bc?.id==='still'?1:0,flame=max(cast,bite,still),bob=2.3*A.breath-14*A.mv-11*A.stroke-16*cast-3*bite+9*A.sink;
   // 尾翎与胸羽。
   for(const j of pairs){
     at(j*6,-42+bob-2.3*A.breath,(-.1+.18*A.rhythm(2,j)+.14*bite-.24*A.stroke-.16*A.lag)*j,j,1-.46*A.flex);
     tile('tail',-7,-11,101,59,()=>{
       p('M-2 4L6 -6Q48 30 89 14Q66 40 33 27L60 36Q18 46 -2 4Z',fjInk,2.7);
       p('M1 2Q42 30 81 19Q48 35 20 19L38 33Q13 23 1 2Z',fjBlue);
       p('M44 22Q62 23 78 21Q54 29 44 22Z M3 4Q14 18 47 36Q9 32 3 4Z',gold)
     });end()
   }
   at(-13*cast+21*bite,bob,-.14*cast+.32*bite-.22*A.hurt+.23*A.drop);
   // 17.5 度间隔的八张小面具，九首环顾时转正、睁眼。
   at(0,0,0,1,1-.47*A.drop);tile('aureole',-63,-162,126,110,()=>{
     oval(0,-105,49,50,'#823348',3);
     oval(0,-105,45,46,'#e97d3e',3,gold);
     for(let i=0;i<13;i++){
       at(0,-105,PI*i/6.5);
       p('M0 -46L5 -34L1 -11L-5 -25Z','#ffb947');end()
     }
     oval(0,-105,25,26,sun,2,ivory)
   });
   if(!low)glow(0,-112,56,'#ffd479',.25+.33*cast);
   for(let i=0;i<4;i++)for(const j of pairs){
     const f=t*2.35+i*1.19+j*.9, a=(i+.5)*.392+.031*A.rhythm(2.35,i*1.19+j*.9)*(1-still)+.15*flame+.18*A.stroke+.34*A.headDrop;
     const x=j*79*sin(a),y=-83-66*cos(a)-3*flame;
     at(0,-74,j*a,j,.98);
     tile('neck',-11,-81,22,86,()=>{
       p('M-4 2Q-2 -40 -9 -75L7 -74L9 2Z',fjInk,2.7);
       p('M-5 -71L3 -67L5 -22Z',fjCyan);p('M-3 -55L4 -46L-2 -38Z',gold)
     });end();
     veil(x,y,(1-still)*j*(a*.42+.055*A.rhythm(2.35,i*1.19+j*.9+PI*.5)),.61,f,flame,false)
   }
   end();for(const j of pairs)jiufengWing(j,t,bite+cast);
   tile('robe',-40,-104,80,102,()=>{
     p('M-31 -79L-9 -96L11 -94L34 -80L29 -52L30 -41L15 -31L19 -26L2 -8L-9 -17L-11 -25L-16 -24L-23 -42L-29 -44Z',fjInk,3.3);
     for(let i=0;i<3;i++){
       at(0,-36-14*i,0,.68+i*.19);
       p('M-26 -17L-8 -11L1 1L10 -10L26 -16L19 -3L7 4L-1 16L-11 3L-20 -4Z',fjBlue,2);
       p('M-20 -11L-7 -3L1 9L11 -5L21 -10L2 11Z',i===1?ivory:fjCyan);end()
     }
     for(const j of pairs){
       at(j*12,-32,0,j,1);
       p('M-6 0L1 3L13 2L19 9L11 7L12 13L5 9L4 16L-1 10Z',gold,1.8);end()
     }
     gem(0,-58,9,'#ff8352')
   });
   if(bite>.01){at(0,-73,.96,1,1.05*bite);p("M-14 9L-16 -55L-8 -84L13 -77L17 -42L11 7Z",fjInk,2);p("M-11 3L-9 -71L9 -72L11 -47L5 1Z",fjBlue,1);for(let i=1;i<5;i++){at(0,-13*i);p("M-13 -6L1 2L11 -5L0 9Z",fjCyan,1.5);end()}end()} at(68*bite,-87-bite*18+40*A.lag,.048*A.rhythm(1.6)+.69*A.snap+.2*A.lag);
   tile('crown',-49,-65,98,76,()=>{
     p('M-18 -4L-46 -32L-27 -28L-35 -45L-14 -36L0 -61L15 -36L35 -45L27 -28L46 -32L17 -4Z',gold,3);
     p('M-35 -27L-17 -20L-26 -37L-6 -27L0 -53L7 -26L28 -37L17 -19L34 -27L9 -1L-10 -1Z','#9d492e');
     gem(0,-38,7,'#ec3444');
   });
   veil(0,-2+5*bite,0,1.14,t,flame,true);
   for(const j of pairs){
     at(j*21,-2,.12*A.rhythm(3,j));
     line(0,0,0,12,1.7,gold);gem(0,14,3.1,'#ff8556');end()
   }
   end();
   if(!low)shine(0,-60,3+2*flame);
   end()
 });
})();
khRigBank.early={draw,meta};
})();
;
