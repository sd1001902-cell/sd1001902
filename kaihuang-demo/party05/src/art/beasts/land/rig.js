/* Mountain fauna • independent right-facing canvas skeletons, 4 actions.
   Space is local to the point on the ground halfway between the feet.
   All swatches run from deep contact shade to a warm upper-left edge. */
;(()=>{
'use strict'
const C={};
for (const [k,s] of Object.entries({
 root:'241a32 392336 613844 91544a d98962 ffd194',
 red:'2f162d 6a1d2f ac2731 e03d29 ff7140 ffc579',
 tang:'39182b 7f2824 c24324 ef6829 ff9b4a ffe096',
 lion:'392037 7c352d c36c30 f0a234 ffc44c fff89e',
 bark:'2a1b2d 452738 764335 a86140 dc9060 ffcb8d',
 dust:'291e30 493344 715451 a58168 d3b18b ffe3b0',
 coffee:'21192c 352438 543544 78504c b27d5d fac881',
 straw:'392737 5f4b4a 957655 ceac6f e7d295 fff2c9',
 peat:'201d2e 343044 525049 827961 b4a486 f3dda5',
 gold:'4e252b 884134 ce7726 f3ae39 ffdb73 fffecd',
 pearl:'453047 745469 a68a91 decac0 fff1d8 fffff7',
 snow:'31233f 564160 9a869e d9d2d2 fff8ed ffffff',
 dark:'161329 251d36 3b2f49 56435c 89667a d3a0a6',
 ash:'141427 24213b 403854 68617e 9993a4 e4cbbf',
 steel:'12172a 1b263e 31415e 4d6383 8cacca d7ebee',
 tide:'122032 16354c 215678 3487a6 72c6cf ccffff',
 frost:'18203c 303959 536f99 80add1 b4e2f7 f5fffc',
 night:'111125 192040 2e3157 493e78 7366a5 c4a4df',
 mist:'28203c 3d385c 55537d 8388b4 c4c9e3 fff1dc',
 scale:'142033 233445 295266 367783 69bcb4 c8f0d5',
 jade:'131a2b 1a3640 28574e 407c5c 7dcc84 d8ffc0',
 venom:'222037 314033 47613a 799741 bddb4b f7f7b4',
 iris:'2f163d 621e58 a44373 dc7491 ffafbb ffebdc',
 petals:'4d2351 863859 c47588 f9c1c3 fff5ec fffff1',
 cyan:'0e2240 184166 197991 2ebfcd 73efea e9ffff'
}))C[k]=s.split(' ').map(q=>'#'+q);
const ink='#261a2f',iv=C.pearl,au=C.gold,sea=C.cyan,fl=C.red;
const S=Math.sin,K=Math.cos,PI=Math.PI,T=2*PI,{abs,min,max,hypot,atan2}=Math;
const mix=(a,b,k)=>a+(b-a)*k,cl=t=>max(0,min(1,t)),smooth=t=>(t=cl(t),t*t*(3-2*t)),wave=(t,a,b,c)=>smooth((t-a)/(b-a))*smooth((c-t)/(c-b));
let g;
function part(x,y,a,sx,sy,fn){g.save();g.translate(x,y);if(a)g.rotate(a);g.scale(sx,sy);fn();g.restore()}
function at(x,y,a,fn){part(x,y,a,1,1,fn)}
const memo=new Map();
function path(d){
 let ops=memo.get(d);if(!ops){
  const w=d.match(/[MLQCZ]|-?\d*\.?\d+/g);ops=[];let t;for(let i=0;i<w.length;){
   if(/[MLQCZ]/.test(w[i]))t=w[i++];
   let n=t==='C'?6:t==='Q'?4:t==='Z'?0:2;
   if(!n&&i<w.length&&!/[MLQCZ]/.test(w[i]))throw Error('bad path '+d);
   ops.push([t,...w.slice(i,i+=n).map(Number)]); if(t==='M')t='L'
  }memo.set(d,ops)
 }
 g.beginPath();for(let [t,x,y,a,b,c,d] of ops){
  if(t==='M')g.moveTo(x,y);else if(t==='L')g.lineTo(x,y);else if(t==='Q')g.quadraticCurveTo(x,y,a,b);else if(t==='C')g.bezierCurveTo(x,y,a,b,c,d);else g.closePath()
 }
}
function paint(col,p=0,w=2.8){if(p){g.lineWidth=w;g.strokeStyle=p;g.stroke()}if(col){g.fillStyle=col;g.fill()}}
function f(col,d,p=0,w){path(d);paint(col,p,w)}
function o(col,d,w=5.8,p=ink){path(d);paint(col,p,w)}
function oval(col,x,y,rx,ry,r=0,p=0,w=2.8){g.beginPath();g.ellipse(x,y,rx,ry,r,0,T);paint(col,p,w)}
function layer(x,y,a,sz,fn){part(x,y,a,sz,sz,fn)}
// id, anatomy, fur, ruff, undercoat, motion, action, build, tail, outline
const list=[
['cboar','并封','coffee','root','tang','charge','冲撞','pig','both','double'],
['juru','狙如','coffee','bark','pearl','bite','噬咬','mouse','rat','bigear'],
['zhuru','朱獳','tang','tide','pearl','charge','冲撞','fox','sweep','fin'],
['bibi','獙獙','tang','red','pearl','pounce','翼扑','fox','fox','plume'],
['d_shuima','水马','tide','cyan','snow','charge','踏浪','horse','wave','wave'],
['lushu','鹿蜀','bark','pearl','red','rear','扬蹄','horse','horse','stripes'],
['xianyang','羬羊','peat','dust','pearl','butt','顶角','goat','horse','ram'],
['lei','类','bark','root','pearl','swipe','探爪','cat','curl','spot'],
['zhujian','诸犍','lion','bark','pearl','roar','咤','cat','lash','one'],
['shuima','水马','tide','frost','snow','charge','踏浪','horse','wave','river'],
['baisuo','白蓑','snow','pearl','dark','butt','顶撞','ox','lash','white'],
['xg_hu','青丘赤狐','red','tide','pearl','pounce','扑咬','fox','fox','scarlet'],
['xg_fei','蜚','venom','peat','pearl','spit','疫气','ox','adder','scourge'],
['jiuweihu','九尾狐','petals','iris','snow','sweep','狐尾扫','fox','nine','nine'],
['xg_huan','九尾幻身','petals','mist','snow','sweep','狐尾扫','fox','nine','mirror'],
['yayu','猰貐','red','dark','tang','bite','龙首噬','tiger','dart','dragon'],
['ershu','耳鼠','dust','coffee','pearl','bite','窜咬','mouse','sweep','ear'],
['xuanhu','玄狐','dark','night','mist','sweep','蓬尾','fox','fox','dark'],
['huan','讙','dust','coffee','pearl','roar','百声','cat','three','one'],
['yiji','㺔即','tang','red','snow','spit','吐火','wolf','sweep','flame'],
['chishu','蚩鼠','dust','red','pearl','peck','啄击','bird','feather','rooster'],
['xuanbao','玄豹','ash','dark','mist','pounce','扑击','cat','curl','leopard'],
['wulie','乌鬣','steel','dark','frost','pounce','猛扑','tiger','curl','ink'],
['t_haozhi','豪彘','coffee','bark','pearl','butt','挑牙','pig','stub','spike'],
['t_tulou','土蝼','bark','red','pearl','butt','抵角','goat','stub','four'],
['t_jiao','狡','lion','bark','pearl','bite','扑咬','wolf','rat','horn'],
['t_menghuai','孟槐','coffee','red','pearl','bristle','竖毛','wolf','stub','mane'],
['t_nafu','那父','coffee','bark','pearl','sweep','甩尾','ox','lash','bull'],
['t_heyu','合窳','lion','red','pearl','spit','水咒','pig','rat','water'],
['t_qiuyu','犰狳','peat','straw','gold','bite','啄目','mouse','adder','bird'],
['t_mafu','马腹','lion','bark','pearl','roar','虎啸','tiger','curl','tiger'],
['t_yihuai','疫孟槐','coffee','venom','pearl','bristle','疫刺','wolf','stub','pest'],
['t_fei','疫主蜚','jade','scale','pearl','butt','疫角','ox','adder','plague'],
['t_taowu','梼杌','steel','root','pearl','swipe','獠牙横扫','tiger','dart','fang'],
['t_qiongqi','穷奇','scale','tide','frost','pounce','翼扑爪击','tiger','dart','wing'],
['kui','夔','steel','tide','gold','stomp','震蹄','ox','horse','drum'],
['kuju','枯骨猲狙','ash','red','pearl','bite','撕咬','wolf','sweep','bone'],
['yejuru','夜行狙如','coffee','night','mist','pounce','突袭','mouse','rat','night'],
['chebing','战车并封','coffee','bark','gold','charge','冲阵','pig','both','chariot'],
['haozhu','号角诸犍','lion','coffee','gold','roar','长号','cat','lash','trumpet'],
['cihao','刺鬃豪彘','coffee','dust','pearl','bristle','炸鬃','pig','stub','quill'],
['silou','四角土蝼','bark','red','snow','butt','顶冲','goat','stub','crown'],
['chimeng','赤鬣孟槐','coffee','tang','red','pounce','扑击','wolf','stub','fire'],
['jiajiao','披甲狡','lion','steel','pearl','butt','甩角','wolf','rat','guard'],
['kuhe','小猲狙','ash','red','pearl','bite','咬击','wolf','sweep','pup'],
['e_heyu','洪彘','root','lion','tang','rear','践踏','pig','lash','stamp'],
['e_mafu','啼虎','tang','dark','pearl','swipe','扑噬','tiger','curl','cry'],
['tq_bingfeng','撞林并封','root','red','pearl','charge','顶撞','pig','both','crest'],
['tq_xiqu','犀渠','steel','scale','gold','butt','顶角','rhino','lash','shield'],
['tq_yiji','燎原㺔即','red','tang','pearl','spit','吐火','wolf','fox','blaze'],
['nt_wolf','蚀月狼王','mist','steel','snow','charge','追迹','wolf','fox','moon'],
['nt_whelp','蚀月幼狼','dust','ash','pearl','pounce','追猎','wolf','sweep','lunar'],
['huier','灰耳','ash','red','snow','pounce','飞扑','wolf','sweep','grey'],
['leisi','雷兕','scale','steel','gold','charge','奔雷冲','rhino','lash','volt'],
['zheng','狰','red','dark','pearl','pounce','扑咬','cat','five','zheng']];      // 术士的副兽。状如赤豹，五尾一角
const db={},meta={};
for(const [i,[id,type,coat,ruff,patch,act,attack,kind,tail,mark]] of list.entries()){
 const boss=['nine','mirror','plague','drum','wing','dragon','fang','shield','moon'].includes(mark);
 const elite=['white','ink','stamp','cry','grey','volt'].includes(mark);
 const hoof=['ox','horse','goat','pig','rhino'].includes(kind);
 const light=['fox','mouse','cat','bird'].includes(kind);
 const tall=['goat','horse'].includes(kind),double=tail==='both',drum=mark==='drum',fox=kind==='fox',cat=kind==='cat'||kind==='tiger';
 const h=({pig:69,horse:100,ox:83,rhino:77,goat:93,tiger:81,wolf:82,fox:80,mouse:60,cat:79,bird:64})[kind];
 const rise=tall?44:fox?23:kind==='mouse'?4:kind==='ox'?13:kind==='pig'?5:kind==='wolf'?15:9;
 const a=drum?-5:double?0:tail==='nine'?14:kind==='rhino'?-16:-3;
 const spread=kind==='mouse'?39:drum?47:double?44:kind==='wolf'&&mark!=='pup'?65:kind==='tiger'?63:kind==='rhino'?60:kind==='bird'?15:55;
 const scale=({pig:1.08,horse:.96,ox:1.16,rhino:1.22,goat:.94,tiger:1.05,wolf:.94,fox:.84,mouse:.86,cat:.87,bird:1})[kind];
 const hdX=spread+(kind==='bird'?21:kind==='mouse'?30:33)+a;
 const hdY=-h-rise,range=act==='roar'||act==='spit'||mark==='pest';
 const dh=kind==='bird'?37:kind==='rhino'?101:mark==='dragon'||mark==='fang'?94:kind==='horse'?53:56;
 const stride=drum?.29:kind==='bird'?.4:kind==='horse'?.55:kind==='mouse'?.34:hoof?.385:light?.44:.47;
 const sizes=kind==='bird'?221:tail==='nine'?335:tail==='sweep'||tail==='fox'?322:tail==='both'?299:282;
 const speed=drum?.75:tall?.59:light?.485:hoof?.706:.57;
 meta[id]={type,attack,idle:+((boss?2.6:light?1.85:2.2)+(i%7)*.07).toFixed(3),move:+(speed+(i%5)*.013).toFixed(3),death:+((boss?1.56:light?1.01:1.23)+(i%5)*.041).toFixed(3),fly:0,ranged:range?1:0,stride,head:[hdX,hdY],hit:[hdX+dh+(range?11:act==='sweep'?6:43),hdY+(tall?21:8)]};
 db[id]={id,i,kind,mark,tail,act,boss,elite,hoof,light,tall,double,drum,fox,cat,h,rise,a,spread,scale,hdX,hdY,stride:stride*sizes,B:C[coat],R:C[ruff],P:C[patch]}
}

// Pose channels. Feet are solved to ground targets; spine, jaw, ears and tail
// have different response times. No camera or collision displacement here.
function pose(d,key,p){
 const atk=key==='attack',die=key==='death',run=key==='move',idle=key==='idle';
 const q=run||idle?p*T:0,period=d.i*.73;
 const {kind,act,mark,h}=d;
 const bite=act==='bite'||act==='peck',slam=act==='rear'||act==='stomp',rush=act==='charge'||act==='butt',leap=act==='pounce'||act==='swipe',sweep=act==='sweep',bark=act==='roar'||act==='spit';
 let t=atk?p:-1,r=die?p:-1;
 const seq=wave(t,.025,.455,.595),strike=wave(t,.46,.598,.85),snap=wave(t,.53,.625,.76),release=wave(t,.615,.77,.99);
 const wide=wave(t,.24,.54,.67),rattle=wave(r,0,.14,.32),trip=smooth((r-.18)/.49),kneel=smooth((r-.13)/.35),collapse=smooth((r-.34)/.44),thump=wave(r,.57,.7,.825),wobble=wave(r,.75,.825,.96);
 const swing=wave(t,.32,.595,.94),pre=leap||slam,runbob=run?S(q*2-.7):0;
 const drumAir=run&&d.drum?Math.pow(max(0,S((p-.24)*PI/.76)),1.05):0;
 const breath=idle?S(q):0;
 const locomotion=run?S(q):0;
 const prance=run?(d.drum?-37*drumAir:-(d.tall?8:d.light?4:5)*runbob):0;
 const raise=slam?seq*34:0,land=slam?strike*17:0;
 const spring=leap?wave(t,.392,.54,.68):0;
 const dx=-(bite?16:bark?9:13)*seq+(rush?33:leap?36:bark?9:sweep?0:22)*strike-(rush?9:5)*release-14*rattle-8*trip;
 const dy=prance+breath*2.1+seq*(slam?-16:bark?3:leap?14:9)+(rush?6:0)*strike+land-spring*25-7*rattle+(h-33)*trip+4*thump-3*wobble;
 const angle=seq*(slam?-.29:bark?-.07:leap?.115:.064)+strike*(slam?.215:rush?.063:leap?-.1:0)-.105*rattle+.095*kneel-.06*trip+runbob*.045-breath*.012;
 const bx=d.a+dx,by=-h+dy-(d.drum?30:d.kind==='rhino'?16:d.scale>1?12:7)*trip;
 const hx=bx+d.hdX-d.a+(bark?7:12)*strike+(rush?9:0)*seq-7*collapse+3*locomotion;
 const neck=(d.tall?20:9);
 let hy=-h-d.rise+dy+angle*d.spread+(rush?neck:slam?-13:bark?-14:5)*seq+(rush?6:slam?7:leap?-6:bark?-11:2)*strike-17*rattle+(idle?2*S(2*q):run?3*S(2*q-.45):0);
 const ha=seq*(rush?.43:bark?-.32:slam?-.24:.19)+strike*(rush?.105:bark?-.13:slam?.29:.025)+.10*release-.31*rattle+.33*kneel-.12*collapse+.11*thump-.07*wobble+(idle?.047*S(q):run?.084*S(2*q+.05):0);
 hy=mix(hy,-(kind==='rhino'?54:kind==='bird'?26:d.boss&&kind!=='fox'?51:d.boss?47:d.elite?51:kind==='pig'?40:38)+1.5*thump-4*wobble,collapse);
 const jaw=cl(.06+(idle?.055*(1-K(q)):run?.14+.09*S(q*2):0)+(bark?.97*wave(t,.315,.58,.814):rush?.27*wide:bite||leap?.98*wide-.31*snap:.56*strike)+.75*rattle-.04*trip);
 const blink=cl((idle?wave(p,.39+(d.i%5)*.077,.425+(d.i%5)*.077,.46+(d.i%5)*.077):0)+smooth((r-.21)/.19)+.58*seq*(rush?1:.1));
 const twitch=(idle?.23*wave(p,.14,.22,.37)-.19*wave(p,.22,.28,.36):0)+.12*locomotion+.30*seq-.27*strike-.12*kneel;
 const tailq=idle?q:run?q:atk?T*p:3.5*(1-(1-p)**1.6);
 const tailAng=.18*S(tailq)+.17*seq-.36*strike+.14*release+.23*rattle-.23*collapse+.15*wobble;
 return {phase:p,q,key,period,atk,die,run,idle,bite,slam,rush,leap,sweep,bark,seq,strike,snap,wide,release,rattle,trip,kneel,collapse,thump,wobble,swing,runbob,drumAir,breath,locomotion,spring,raise,dx,dy,angle,bx,by,hx,hy,ha,jaw,blink,twitch,tailq,tailAng}
}
function joint(v,x,y){return [v.bx+x*K(v.angle)-y*S(v.angle),v.by+x*S(v.angle)+y*K(v.angle)]}
function location(d,v,front,near){
 const side=front?1:-1,out=near?1:-1;
 const agile=d.kind==='wolf'||d.kind==='tiger'||d.kind==='fox';const x=side*d.spread*.88,y=side*1.2;
 const [X,Y]=joint(v,x,y);
 let fx=d.a+x+side*(near?9:-16)+(front?6:-8);
 if(agile&&d.mark!=='pup'&&!v.run)fx+=front?(near?16:6):near?-10:3;
 if(d.tall&&!v.run)fx+=front?(near?-19:26):near?-16:0;
 let fy=near?(front||d.mark==='lunar'?0:-3):-11;
 if(!v.run&&!v.die&&d.mark==='lunar'&&front&&near){fx+=15;fy-=16}
 if(!v.run&&!v.die&&d.mark==='horn'&&front&&!near){fx+=28;fy-=19}
 const lean=front?1:-1,cat=d.cat||d.fox;
 if(v.run){
  const u=(v.phase+(front?0:d.tall?.31:.45)+(near?0:.5))%1,contact=d.tall?.47:.54;
  if(u<contact)fx+=(.5*contact-u)*d.stride;
  else{
   const z=(u-contact)/(1-contact);
   fx+=d.stride*(.5*contact*(-K(PI*z))-.055*S(z*T));
   fy-=(front?(d.tall?40:cat?31:26):d.tall?34:22)*S(PI*z)**1.35
  }
 }else if(v.atk){
  if(front){
   let swipe=v.leap&&near,slash=v.leap&&!near;
   fx+=v.seq*(swipe?9:7)+(swipe?116:slash?38:v.slam?21:v.rush?47:25)*v.strike+(v.slam?20:0)*v.seq+14*v.release;
   fy-=(swipe?22:v.slam?58:v.leap?10:0)*v.seq+(swipe?35:slash?19:v.rush?4:0)*v.strike+v.spring*(near?29:18)
  }else{
   fx+=v.strike*(v.leap?14:5)-9*v.seq;
   fy-=v.spring*(near?5:13)
  }
 }else if(v.die){
  fx+=side*(near?38:29)*v.kneel+(near?-9:9)*v.trip;
  fy-=(front?14:5)*v.rattle+6*v.wobble+(front?11:5)*v.kneel
 }
 let mx=mix(X,fx,.51)+(front?-1:1)*(d.hoof?6:12);
 let my=mix(Y,fy,.44);
 if(!front){
  mx+=8*(v.kneel+v.seq)+6*(near?1:-1)*v.locomotion
 }else{mx-=13*v.kneel;my-=6*v.slam*v.seq}
 const ex=mix(mx,fx,.62)+(front?(agile?-8:-2):agile?-17:-10)*(d.tall?1.5:1);
 const ey=mix(my,fy,.57);
 const result={X,Y,fx,fy,mx,my,ex,ey,front,near};
 if(v.start){const base=location(d,v.start,front,near);for(let prop of ['X','Y','fx','fy','mx','my','ex','ey'])result[prop]=mix(base[prop],result[prop],v.gain)}
 return result
}
// Tapered unbroken silhouette from shoulder through hock and wrist.
function leg(d,v,L){
 const {X,Y,fx,fy,mx,my,ex,ey,front,near}=L,{B,P,R,kind,mark}=d;
 const heavy=d.boss||d.elite,hoof=d.hoof;
 const sc=d.scale*(near?1:.88)*(d.tall?.8:kind==='mouse'?.87:1);
 const p=near?B:[B[0],B[0],B[1],B[2],B[3],B[4]];
 const a=(front?24:28)*sc,b=(front?15:17)*sc,h=(hoof?10:11)*sc,l=(hoof?11:10)*sc;
 const F=fy-(hoof?14:12)*sc;
 if(front&&near&&v.leap&&v.atk&&v.strike>.16){
  const alpha=atan2(fy-Y,fx-X)-PI/2,L=hypot(fx-X,fy-Y);
  at(X,Y,alpha,()=>{
   const cx=L*.51;
   g.beginPath();g.moveTo(-a*.89,2);g.bezierCurveTo(-a,-23,a*.25,-29,a*.91,-7);
   g.bezierCurveTo(a*1.24,7,a*1.14,cx-8,b,cx+8);
   g.quadraticCurveTo(b*.6,cx+23,l,L);g.lineTo(-l,L-2);g.quadraticCurveTo(-b*.93,cx+6,-b,cx-6);g.quadraticCurveTo(-a,11,-a*.89,2);paint(p[2],p[0],5.7);
   g.beginPath();g.moveTo(a*.63,-7);g.quadraticCurveTo(a*1.7,cx*.51,b*.74,cx);g.quadraticCurveTo(a*.2,cx-6,-6,cx+5);g.lineTo(2,cx*.35);g.quadraticCurveTo(-9,cx*.5,-16,cx*.46);g.quadraticCurveTo(-12,-28,a*.63,-7);paint(p[3]);
   f(p[4],'M-10 9 Q-12 -20 14 -13 Q10 -13 6 -8 L17 -10 Q-3 -4 -10 9');
   g.beginPath();g.moveTo(5,cx+6);g.quadraticCurveTo(-4,cx+17,-3,L);g.lineTo(l,L-3);g.quadraticCurveTo(l-3,L-12,5,cx+6);paint(p[3]);
   if(['ink','wing','leopard','zheng','lunar','cry','grey'].includes(mark)){
    const j=mark==='grey'||mark==='ink'||mark==='lunar'||mark==='wing'?P[3]:B[0];
    f(j,'M-20 0 L-15 8 1 14 -18 12 -17 16 -24 11Z M-20 19 Q-11 25 -1 25 L-15 27 -19 23Z')
   }
   if(d.boss||d.elite)at(0,L-18,0,()=>{
    o(au[3],'M-15 -3 L14 -4 15 6 Q2 8 -15 4Z',3);
    f(au[5],'M-10 -3 L5 -2 2 6 -4 5Z')
   });
  })
 }else{
 const drawBody=full=>{
  g.beginPath();g.moveTo(X-a*.84,Y-10);
  g.bezierCurveTo(X-a*1.17,Y+9,mx-b,my-6,mx-b,my);
  g.quadraticCurveTo(ex-h-1,ey-5,fx-l,F+5);
  g.lineTo(fx+l,F+5);
  g.quadraticCurveTo(ex+h-2,ey+1,mx+b,my+3);
  g.bezierCurveTo(mx+b*1.2,my-3,X+a*1.25,Y+10,X+a*.86,Y-15);
  if(full)g.quadraticCurveTo(X,Y-34,X-a*.84,Y-10)
 };
 drawBody(!near);paint(p[2],p[0],6);
 g.save();drawBody(true);g.clip();
 g.beginPath();g.moveTo(X-a,Y+26);g.quadraticCurveTo(X+3,Y+16,X+8,Y-25);
 g.lineTo(X+a+19,Y-22);g.lineTo(mx+b+4,my+2);g.quadraticCurveTo(mx+b-4,my-5,mx-b,my+5);
 g.closePath();paint(p[3]);
 g.beginPath();g.moveTo(X-a-5,Y-18);g.quadraticCurveTo(X-a*.1,Y-22,X+a*.53,Y-10);
 g.quadraticCurveTo(X-a*.4,Y-7,X-a*.6,Y+14);g.lineTo(X-a*.6,Y+5);
 g.lineTo(X-a*1.1,Y+18);g.closePath();paint(p[4]);
 g.beginPath();g.moveTo(mx-b+5,my-8);g.quadraticCurveTo(mx,my+4,mx+b,my);
 g.lineTo(ex+h+3,ey);g.lineTo(fx+l+5,F+8);g.lineTo(fx+1,F+2);g.quadraticCurveTo(ex-h*.4,ey+2,mx-b+5,my-8);paint(p[1]);
 g.beginPath();g.moveTo(mx-b-4,my+3);g.lineTo(mx+4,my);g.quadraticCurveTo(ex-h,ey,fx-3,F+2);g.lineTo(fx-l-3,F+2);paint(p[3]);
 if(near){
  at(X,Y,front?.12:-.13,()=>{
   if(['tiger','cry','stripes','ink','lunar','moon','leopard','zheng','dragon'].includes(mark)){
    const c=['moon','ink','lunar'].includes(mark)?P[3]:p[0];
    f(c,'M-28 -6 Q-12 -4 2 3 Q-15 1 -26 5ZM-25 6 Q-10 8 1 15 Q-14 10 -24 17Z')
   }else if(mark==='grey'||mark==='volt'||mark==='plague'){
    f(mark==='plague'?C.venom[4]:P[4],'M-24 -3 L-4 8 -17 7 5 15 -7 14 4 23 -30 8Z')
   }
  })
 }
 g.restore();
 if(near){
  g.beginPath();g.moveTo(X-a*.86,Y-10);g.quadraticCurveTo(X-a*.7,Y-22,X+3,Y-25);g.quadraticCurveTo(X-a*.7,Y-17,X-a*.64,Y-3);paint(B[0])
 }
 }
 const rot=(v.die?.58*v.kneel*(front?-1:1):0)+(v.leap&&front&&near?-.42*v.strike-.49*v.seq:v.slam&&front?.55*v.seq:0);
 layer(fx,fy,rot,sc,()=>{
  if(hoof){
   o(near?C.ash[2]:C.ash[1],'M-12 -16 Q-16 -10 -17 -2 Q-3 1 17 -2 L13 -10 Q9 -16 3 -17 Z',5);
   f(near?C.ash[4]:C.ash[2],'M-11 -15 Q-15 -9 -14 -5 Q-12 -11 -3 -14 L6 -14 Q3 -17 -11 -15');
   if(kind!=='horse')f(ink,'M2 -16 Q6 -10 5 -1 L10 -2 Q8 -13 2 -16');
   f(near?p[3]:p[2],'M-16 -10 Q-13 -19 -13 -23 Q4 -30 10 -18 L14 -12 Q1 -17 -16 -10',p[0],2.3)
  }else{
   o(p[2],'M-11 -16 Q-10 -13 -15 -9 Q-18 -2 -12 -2 L21 -2 Q23 -12 12 -14 Q8 -20 3 -17 Z',5);
   f(p[3],'M-8 -16 Q-13 -12 -13 -6 Q-5 -14 8 -13 L2 -18Z');
   if(near)f(p[4],'M-10 -12 Q-7 -19 5 -17 Q-3 -16 -10 -12');
   for(let i=2;i>=0;i--){
    const x=(d.boss?1:-1)+i*7.7;layer(x,-5,i*.09-.18,heavy?1.06:.78,()=>{
     o(near?iv[3]:iv[2],'M0 -4 Q-3 -1 -1 4 Q4 2 7 6 Q7 -4 0 -4Z',3.2);
     if(near)f(iv[5],'M0 -3 Q2 -2 1 1 L6 3 Q3 -3 0 -3')
    })
   }
  }
  if((d.elite||d.boss||['guard','bone','chariot'].includes(mark))&&!(front&&near&&v.leap&&v.atk&&v.strike>.16)){
   const c=mark==='fang'||mark==='grey'?fl:d.boss||mark==='white'?au:C.steel;
   o(near?c[3]:c[2],'M-13 -24 Q0 -28 13 -23 L12 -16 Q0 -20 -13 -15Z',3.6);
   f(c[1],'M4 -24 L12 -22 11 -17 5 -18Z');
   if(near)f(c[5],'M-12 -22 Q-5 -27 9 -23 L-4 -22 -12 -18Z')
  }
 })
}


// Tail root pinned to pelvis. Multi-tailed breeds fan around separate caudal joints.
function plume(B,R,k,mark){
 o(B[3],'M3 -8 C-31 -3 -23 -33 -66 -35 Q-56 -31 -54 -22 Q-74 -35 -104 -17 Q-88 -18 -83 -12 Q-106 -3 -106 16 Q-93 6 -72 19 Q-55 29 -45 22 L-51 28 Q-24 28 -12 12 Q-7 6 4 7Z',5);
 f(B[2],'M-3 4 Q-38 28 -61 -3 L-52 8 Q-63 -4 -82 -6 Q-100 -6 -104 12 Q-92 5 -73 17 Q-57 28 -43 20 L-49 26 Q-32 26 -21 15 L-28 17Z');
 f(B[4],'M-20 -11 Q-37 -31 -59 -31 Q-45 -25 -42 -16 L-59 -20 Q-42 -11 -36 -4 L-43 -14 Q-34 -8 -20 -11');
 f(R[3],'M-57 -22 Q-77 -31 -98 -18 Q-85 -19 -80 -11 Q-99 -5 -103 11 Q-97 2 -73 17 Q-63 24 -50 22 L-65 12  -51 11 Q-61 7 -64 0 Q-41 5 -35 -2 Q-55 -2 -57 -22');
 f(R[4],'M-63 -22 Q-77 -27 -92 -20 Q-78 -20 -76 -11 Q-89 -8 -95 -2 Q-77 -7 -65 3 L-72 -6 Q-63 -2 -55 -4 Q-64 -8 -63 -22');
 f(R[5],'M-79 -21 Q-72 -24 -66 -21 L-65 -12 Q-68 -18 -79 -21');
 if(mark==='nine'||mark==='mirror'){
  f(C.iris[2],'M-103 11 Q-101 1 -87 -1 L-98 0 Q-101 4 -103 11 M-79 12 L-54 18 -63 12 -47 14 -63 6 -54 5 -70 -2 -66 8Z');
  f(mark==='mirror'?C.mist[3]:fl[3],'M-87 -2 L-64 -3 -72 1 -60 4 -80 3Z');
  f(sea[4],'M-103 11 L-96 -2 -94 3Z')
 }
}
function whip(d,v,curl,adder,tuft){
 const col=adder?(d.mark==='plague'?C.scale:C.jade):d.B, P=d.P;
 const n=adder?10:curl?12:10;
 const wave=[{x:0,y:0,a:0,w:adder?10:7.6}];
 let x=0,y=0,a=0;
 for(let j=1;j<=n;j++){
  const u=j/n;
  const mag=adder?1.87:curl?4.45:1.64;
  a=(.07+u*mag+.44*S(v.tailq-u*3.6)+(adder?.19*S(u*8+v.tailq):0))*(1-v.collapse)+(.49*S(u*6.5)-.09)*v.collapse;
  if(v.sweep)a+=v.strike*(3.03-1.62*u);
  let size=(adder?10.8:curl?10.3:9.6)*(v.sweep?1+1.54*v.strike**3:1);
  x-=K(a)*size;y-=S(a)*size;
  wave.push({x,y,a,w:(adder?10.1:curl?7.8:6.5)-(adder?5:3.9)*u})
 }
 function pt(i,h){const z=wave[i];return [z.x+S(z.a)*h*z.w,z.y-K(z.a)*h*z.w]}
 function ribbon(lo,hi,col,l=0,r=n,stroke=0,w=0){
  g.beginPath();g.moveTo(...pt(l,lo));
  function arc(a,b,h,k){
   for(let j=a+k;j!==b;j+=k){
    const v=pt(j,h),q=pt(j+k,h);g.quadraticCurveTo(...v,(v[0]+q[0])*.5,(v[1]+q[1])*.5)
   }
   g.lineTo(...pt(b,h))
  }
  if(r-l>1)arc(l,r,lo,1);else g.lineTo(...pt(r,lo));
  g.lineTo(...pt(r,hi));if(r-l>1)arc(r,l,hi,-1);else g.lineTo(...pt(l,hi));
  g.closePath();paint(col,stroke,w)
 }
 ribbon(1,-1,col[2],0,n,ink,5.1);
 ribbon(.97,-.18,col[3]);
 ribbon(.82,.39,col[4],1,n-1);
 for(let j=1;j<n;j+=adder?2:3){
  if(adder||['tiger','cry','ink','leopard','stripes'].includes(d.mark)){
   ribbon(.99,-.99,adder?col[1]:col[0],j,j+1);
   ribbon(.87,.48,adder?C.venom[3]:col[3],j,j+1)
  }
 }
 at(x,y,a,()=>{
  if(adder){
   o(col[3],'M3 -4 C-8 -17 -19 -9 -23 2 L-15 10 Q-5 11 2 6Z',4);
   f(col[4],'M-20 1 Q-13 -11 -5 -7 Q-12 -5 -15 2Z');
   oval(au[4],-9,1,3,3,0,ink,2);
   f('#d83a3c','M-19 2 Q-28 0 -36 6 L-34 1 -40 -2 -32 -1 -29 1 -20 0')
  }else if(tuft){
   o(P[3],'M4 1 Q0 -10 -14 -10 L-24 -15 -20 -6 Q-27 -7 -33 -4 Q-26 -2 -21 4 Q-24 9 -29 11 Q-7 14 4 1Z',4);
   f(P[4],'M-24 -3 L-8 -4 -18 -8 -2 -3 -13 0 -17 5Z')
  }else oval(col[2],0,0,4,3,0,col[0],2)
 })
}
function tail(d,v,top=false){
 let {tail:k,B,R,P,mark:m}=d;
 const [tx,ty]=joint(v,-d.spread-10,-6);
 at(tx,ty,0,()=>{
  if(k==='both'||k==='feather')return;
  if(k==='five'){
   // 五条细尾各自摆动，扑出去时并拢
   for(let j=4;j>=0;j--){
    if(top)continue;
    const u=j/4;
    let angle=mix(-.36+1.72*u+.085*S(v.tailq+.8*j),-.1+.3*u,v.collapse)+.2*v.seq+v.rattle*.3-(v.leap?.5*v.strike*u:0);
    part(-4-5*S(u*PI),-9*u,angle,.8+.12*S(u*PI),.4,()=>plume(B,P,u,m))
   }
  }else if(k==='nine'||k==='three'){
   const n=k==='nine'?9:3;
   // nine independently phased plumes, root order follows the arc through a sweep.
   for(let j=n-1;j>=0;j--){
    if(top!==(v.sweep&&v.strike>.53&&j<2))continue;
    const u=j/(n-1),a=-.42+(n===9?2.31:1.21)*u;
    let angle=mix(a+.068*S(v.tailq+.58*j),-.12+.385*u,v.collapse)+.22*v.seq+v.rattle*.3;
    const hit=v.strike;
    angle+=v.sweep?(3.69-2.13*u)*hit:0;
    const len=(n===9?1.14:.84)*(.87+S(PI*u)*.21)*(1+(v.sweep?(1.3-.53*u)*hit**4:0));
    part(-5-9*S(u*PI),-17*u,angle,len*(1-.28*v.collapse),n===9?.5:.68,()=>plume(n===9?R:B,n===9?B:P,u,m))
   }
  }else if(['fox','sweep','horse','wave','stub'].includes(k)){
   const w=k==='fox'?1.14*(v.sweep?1+1.24*v.strike**3:.99):k==='sweep'?.92:k==='stub'?.49:k==='wave'?.82:.99;
   let a=(k==='horse'?-.39:k==='wave'?.64:k==='fox'?.43:.17)+v.tailAng;
   if(v.sweep)a+=3.34*v.strike;
   a=mix(a,-.17,v.collapse);
   part(0,0,a,w,k==='horse'?.58:k==='wave'?.55:k==='stub'?.57:1,()=>plume(m==='moon'?C.frost:m==='blaze'?R:B,m==='dark'?C.ash:m==='blaze'||m==='scarlet'?fl:P,0,m))
  }else if(k==='dart'){
   at(-3,0,v.tailAng+.15,()=>{
    o(B[2],'M8 -18 Q-15 4 -45 1 Q-73 2 -86 -24 L-88 -13 -100 -36 -83 -29 -87 -26 Q-67 9 -33 -27 L-33 -15 -17 -28Z',5);
    f(R[4],'M-91 -28 Q-69 9 -37 -20 L-58 2 Q-78 -1 -91 -28Z');
    f(au[3],'M-60 -5 L-57 5 -52 6 -55 -5Z')
   })
  }else{
   at(0,0,0,()=>whip(d,v,k==='curl',k==='adder',k==='lash'))
  }
 })
}
function torso(d,v){
 const {B,R,P,kind,mark:m}=d;
 part(v.bx,v.by,v.angle,d.spread/55,d.scale*(1-v.breath*.022),()=>{
  o(B[2],'M-85 -7 Q-82 -36 -58 -41 C-41 -48 -18 -43 2 -46 Q31 -57 48 -53 C65 -51 83 -35 84 -8 Q85 23 68 36 L71 29 Q56 45 41 44 L44 38 Q22 40 8 32 Q-16 23 -43 25 C-66 29 -87 13 -85 -7Z',6,B[0]);
  f(B[1],'M-80 3 Q-54 21 -22 11 Q-10 6 4 7 L-3 3 Q27 17 54 5 L50 15 Q69 12 79 5 Q73 37 49 36 L42 41 42 36 Q21 36 10 30 Q-17 19 -42 23 Q-72 26 -80 3');
  f(B[3],'M-81 -14 C-66 -55 -35 -34 5 -45 Q61 -64 77 -17 Q61 -31 41 -25 L54 -27 Q29 -25 19 -12 L25 -21 Q3 -18 -6 0 L-4 -8 Q-40 -6 -69 9Z');
  f(B[4],'M-79 -14 Q-72 -44 -39 -40 L-13 -40 Q-43 -38 -53 -29 L-45 -29 Q-68 -28 -79 -14 M-6 -41 Q36 -57 54 -47 Q42 -46 19 -31 L26 -40 Q1 -33 -21 -26Z');
  f(B[5],'M-72 -29 Q-60 -42 -41 -39 L-56 -36 -54 -34Z');
  if(d.tall||d.fox||m==='stamp'||m==='cry'||m==='wing'||m==='lunar')f(m==='wing'?iv[4]:P[3],'M-47 17 Q-23 7 -7 14 L-16 10 Q21 21 45 15 L34 24 Q42 26 54 22 Q46 36 25 31 L31 34 Q3 29 -2 24 Q-19 18 -47 17');
  if(['cry','ink','wing','tiger','stripes','moon','lunar','dragon'].includes(m)){
   const c=['ink','wing','moon','lunar'].includes(m)?P[3]:B[0];
   f(c,'M-57 -40 Q-29 -34 -41 -13 Q-42 -28 -62 -37 Z M-37 -40 L-21 -40 Q-3 -22 -24 5 Q-17 -14 -37 -40 M-11 -42 L6 -45 Q-6 -33 -1 -18 Q-13 -28 -11 -42 M15 -48 L37 -52 Q20 -41 10 -15 L13 -29 6 -21Z')
  }
  if(['one','spot','leopard','zheng','trumpet','guard','horn'].includes(m)){
   for(let [x,y,r] of [[-53,-26,7],[-36,-21,5],[-27,-34,6],[-11,-24,8],[-33,-6,4],[6,-36,8],[9,-14,5],[31,-27,10]]){
    oval(B[1],x,y,r,r*.73,-.3);oval(B[3],x+.3,y,r*.5,r*.35,-.3)
   }
  }
  if(['plague','scourge'].includes(m)){
   for(let [x,y] of [[-54,-21],[-22,-12],[7,-34],[-3,6]])layer(x,y,-.25,.69,()=>eye(d,v,C.venom,true))
  }
  if(m==='pest'||m==='fire'||m==='volt'){
   f(R[4],'M-61 -39 L-33 -18 -33 -27 -12 -9 -19 -11 -5 6 -39 -15 -32 -9Z');
   f(R[5],'M-45 -27 L-31 -19 -31 -24 -15 -11 -31 -15Z')
  }
 })
}
function plate(x,y,a,s,c,gem){
 layer(x,y,a,s,()=>{
  o(c[2],'M-30 -14 L-12 -29 14 -26 32 -6 25 17 -7 26 -33 9Z',5);
  f(c[3],'M-30 -11 L-10 -26 12 -23 25 -9 5 -10 -11 1 -30 3Z');
  f(c[4],'M-27 -15 L-11 -26 13 -24 19 -18 -9 -21 -13 -12 -14 -18Z');
  o(au[3],'M-29 4 L-7 16 24 7 27 14 -8 23 -31 10Z',2.8);
  if(gem)diamond(0,-4,12,gem)
 })
}
function diamond(x,y,s,c){layer(x,y,0,s/10,()=>{
 o(c[2],'M-9 0 L0 -12 10 0 0 11Z',4);f(c[4],'M-8 0 L0 -11 4 -2 0 0 -1 6Z');f(c[5],'M-7 0 L0 -9 -1 -3Z')
})}
function ridge(d,v){
 const {B,R,P,mark:m}=d;
 if(d.drum)return;
 at(v.bx,v.by,v.angle,()=>{
  if(['spike','quill','mane','pest','crest','wing','fang','dragon','shield','volt','guard','bone','chariot','fire','fin','stamp','ink'].includes(m)){
   for(let j=0;j<6;j++){
    let c=['spike','quill'].includes(m)?iv:['guard','bone','shield','chariot','fang','volt'].includes(m)?C.steel:m==='wing'?C.tide:R;
    const len=(m==='quill'?1.65:m==='spike'||m==='mane'||m==='pest'?1.19:m==='fire'?1.02:.67)*(1+.29*S(j));
    part(-57+j*17,-31-S(j*.48)*7,-.46-.18*S(j)+v.seq*(d.act==='bristle'?-.46:.21)+(v.strike*.58+v.breath*.035)*(d.act==='bristle'?1:.1),.9,len,()=>{
     o(c[2],'M-9 8 Q-13 -7 -13 -36 Q-6 -27 2 -24 Q12 -15 12 5 L-2 11Z',4);
     f(c[3],'M-11 -30 Q7 -19 6 -10 L-2 -14 Q1 -8 -1 4 Q-10 -3 -11 -30');
     f(c[5],'M-11 -31 L-4 -19 -7 -21 -5 -10Z')
    })
   }
  }
  if(m==='wing'||m==='plume')wing(d,v);
  if(m==='wave'||m==='river'){
   at(-12,-15,-.32+.08*v.breath,()=>{
    o(R[3],'M27 -18 Q-18 -42 -49 -19 L-40 -21 Q-55 -12 -52 8 L-46 0 Q-39 9 -16 1 L-20 9 Q-2 8 23 -3 Z',3.3);
    f(P[4],'M21 -16 Q-18 -33 -43 -20 L-32 -22 Q-45 -12 -45 -3 Q-32 2 -15 -4 L-18 5 Q-3 3 17 -11 L-2 -7 Q-27 1 -28 -10 Q-30 -19 -11 -17 Q2 -15 -7 -10 Q0 -11 -16 -13 Q0 -4 21 -16');
    if(m==='wave')f(C.tide[2],'M-31 -15 Q-40 -8 -34 -1 L-41 -4 -40 -10Z')
   })
  }
  if(m==='fire'||m==='blaze'||m==='flame'||m==='pest'){
   const j=m==='pest'?C.venom:m==='flame'?iv:fl;
   part(-8,-22,.12+v.twitch*.4,m==='flame'?.56:.89,m==='flame'?.5:.92,()=>{
    o(j[2],'M19 -21 C-20 -10 -45 -55 -84 -36 L-74 -32 Q-99 -23 -112 -53 Q-107 -18 -78 -9 L-90 -6 Q-57 14 -35 0 L-48 14 Q-15 11 19 -21Z',4.1);
    f(j[4],'M-98 -28 Q-82 -15 -55 -28 Q-41 -32 -17 -20 Q-35 -27 -57 -16 L-49 -14 Q-62 -3 -71 -7 Q-46 5 -27 -14 Q-26 1 -42 4 Q-15 0 -8 -15 Q-27 -10 -37 -20 Q-78 -8 -98 -28');
    f(j[5],'M-95 -26 Q-74 -13 -59 -25 Q-72 -20 -83 -23Z')
   })
  }
  if(m==='crown'){
   o(fl[3],'M17 -26 Q-22 -54 -24 -88 Q-9 -69 4 -68 L0 -80 Q20 -76 32 -49Z',4.3);
   f(au[4],'M-17 -76 L8 -55 L7 -67 Q25 -54 15 -39Z')
  }
  if(m==='quill'){
   o(iv[3],'M-72 -15 L-69 -40 -52 -28 -44 -47 -39 -21 -56 -12Z',4);
   f(iv[5],'M-67 -32 L-56 -25 -46 -38 -48 -19Z')
  }
  if(m==='pest')diamond(-49,-31,17,C.venom);
  if(['guard','chariot','shield','bone','fang','stamp'].includes(m)){
   const c=m==='stamp'||m==='chariot'?C.bark:C.steel;
   for(let i=0;i<(m==='stamp'||m==='shield'?1:2);i++)plate(-24+i*36,-25,.14-i*.23,m==='stamp'?1.04:.87,c,i===1||m==='stamp'?m==='stamp'?fl:au:null)
  }
  if(m==='shield')plate(-3,-9,-.32,1.18,C.bark,au);
  if(m==='moon'){
   o(au[3],'M-39 -31 Q-92 -59 -49 -117 Q-61 -75 -25 -72 Q-6 -66 3 -84 Q4 -44 -39 -31Z',4);
   f(au[5],'M-59 -59 Q-73 -77 -52 -108 Q-63 -89 -50 -75 Q-61 -81 -59 -59');
   diamond(-19,-42,12,sea)
  }
 })
}
function wing(d,v){
 const big=d.mark==='wing',B=big?d.R:C.tang,P=big?C.frost:au;
 part(17,-26,.16*v.breath+.37*v.locomotion+.35*v.seq-.68*v.strike-.68*v.collapse,big?1.01:.62,big?1:.6,()=>{
  for(let i=0;i<4;i++)part(0,0,i*.22-.25,1-.045*i,1,()=>{
   o(B[i===3?3:2],'M6 3 Q-26 -3 -52 -28 C-76 -52 -84 -53 -112 -84 Q-102 -52 -66 -28 L-84 -34 Q-49 4 6 8Z',4.4);
   f(P[3],'M-102 -70 Q-70 -38 -43 -25 L-56 -27 Q-39 -10 -21 -8 Q-52 -10 -72 -28 L-61 -25 Q-90 -49 -102 -70');
   f(P[5],'M-97 -63 Q-78 -48 -74 -40Z')
  });
  plate(0,0,-.24,.68,big?C.steel:C.bark,au)
 })
}


function eye(d,v,c,round){
 if(v.blink>.9){
  f(ink,'M-15 -7 Q-5 4 16 -2 Q-2 7 -15 -7');return
 }
 part(0,0,0,1,1-.91*v.blink,()=>{
  if(round){
   o(c[3],'M-15 0 Q-13 -13 0 -13 Q13 -13 15 0 Q13 11 0 11 Q-12 11 -15 0Z',5);
   f(c[4],'M-13 -3 Q-5 -17 8 -9 Q-2 -8 2 9 Q-11 10 -13 -3');oval(ink,3,0,5,10);oval('#fffce0',-3,-6,3.9,3)
  }else{
   f(ink,'M-23 -17 Q-8 -7 16 -3 Q10 7 -1 7 Q-14 7 -18 -6 L-22 -9 -15 -8Z');
   f(c[3],'M-12 -9 Q-7 -4 12 -2 Q4 7 -6 3 Q-12 0 -12 -9');
   f(c[4],'M-10 -6 L-3 -3 3 2 Q-8 6 -10 -6');
   f(ink,'M0 -4 L6 -2 5 4 Q1 3 0 -4');oval('#fff9d9',-6,-2,2.5,1.9)
  }
 })
}
function ear(x,y,a,scale,M,P,shape){
 layer(x,y,a,scale,()=>{
  if(shape==='round'){
   o(M[3],'M-10 17 C-30 3 -25 -26 -3 -25 C24 -27 27 13 9 18Z',5);
   o(P[2],'M-8 10 Q-22 -4 -7 -17 Q11 -22 13 -6 Q17 2 8 12 L9 5 Q4 9 -2 8Z',3.5);
   f(P[4],'M-13 -5 Q0 -25 10 -8 Q-4 -14 -6 -1 L-6 -6Z')
  }else{
   o(M[2],'M-9 5 Q-23 -13 -20 -44 C-7 -35 18 -31 14 0 L1 11Z',5.5);
   f(M[4],'M-18 -37 Q-7 -34 4 -21 L10 -5 -6 -11Z');
   f(P[3],'M-14 -34 Q-14 -10 -3 -4 L-3 -10 4 -5 Q3 -19 -14 -34');
   f(P[5],'M-13 -29 L-10 -15 -6 -13 -7 -18Z')
  }
 })
}
function horn(x,y,a,s,side,c=iv){
 part(x,y,a,s*side,s,()=>{
  o(c[2],'M-12 0 C-34 -23 -5 -47 -15 -69 Q-2 -60 3 -44 Q8 -35 4 -26 Q4 -13 12 -5 Q5 5 -12 0Z',5);
  f(c[3],'M-9 -55 C-6 -39 -22 -29 -14 -8 Q-11 -3 1 -2 Q-9 -15 -6 -27 Q-2 -47 -9 -55');
  f(c[4],'M-12 -63 Q-2 -52 -2 -43 Q-17 -25 -13 -17 Q-3 -24 -5 -34 Q-4 -20 -2 -17 Q-18 -17 -10 -8 Q-23 -18 -12 -39 Q-7 -55 -12 -63');
  f(c[5],'M-12 -61 Q-5 -53 -7 -43 L-13 -31 Q-6 -49 -12 -61');
  f(c[1],'M-14 -9 Q-10 -6 5 -10 Q1 -6 -14 -9')
 })
}
function neck(d,v){
 const {kind,B,R,mark:m}=d;
 const [cx,cy]=joint(v,d.spread-6,-4);
 const dx=v.hx-cx-11,dy=v.hy-cy;
 const tall=d.tall||m==='drum',s=hypot(dx,dy)/60;
 part(cx,cy,atan2(dy,dx)+PI/2,d.scale,s,()=>{
  o(B[3],'M-32 -3 Q-27 -41 -33 -61 Q-9 -87 21 -58 Q31 -29 30 -5 Q2 9 -32 -3Z',4.6);
  f(B[2],'M-27 -12 Q-6 -25 -5 -49 L13 -63 Q25 -29 28 -6Z');
  if(tall){
   f(B[4],'M-30 -14 Q-12 -35 -21 -54 L-27 -55Z');
   o(R[3],'M-16 -62 Q-31 -79 -61 -64 L-51 -62 Q-63 -54 -70 -35 Q-63 -45 -48 -42 L-57 -31 Q-43 -40 -28 -10 Q-13 -29 -16 -62Z',5);
   f(R[4],'M-24 -63 Q-36 -70 -50 -65 L-42 -62 Q-54 -58 -61 -45 Q-43 -60 -37 -51 L-44 -48 Q-27 -46 -24 -63')
  }
 })
}
function mane(d,v){
 const {R,B,P,mark:m,kind}=d;
 const b=m==='grey'?C.mist:m==='moon'?C.frost:m==='white'?C.snow:m==='plague'?C.straw:m==='blaze'?fl:m==='ink'?C.steel:m==='pup'?fl:m==='cry'?fl:m==='bone'?iv:R;
 const power=d.boss||d.elite;
 let size=power?1.15:d.fox?1:d.tall?.64:.83;
 if(m==='moon')size=1.18;
 if(m==='pup'||m==='lunar'||m==='horn')size=.69;
 if(m==='dragon')size=1.14;
 part(-12,4,v.twitch*.26,size,size,()=>{
  o(b[2],'M15 -31 Q-10 -56 -61 -48 Q-45 -45 -39 -33 C-58 -40 -73 -30 -83 -39 Q-70 -16 -49 -14 Q-62 -9 -77 -13 Q-62 5 -40 5 Q-52 10 -56 21 Q-46 13 -32 19 L-37 22 Q-20 24 -10 41 L-12 33 Q0 34 10 41 Q27 35 25 19 L34 27 Q38 -2 15 -31Z',5.1);
  f(b[3],'M11 -28 Q-15 -51 -49 -46 Q-36 -42 -32 -28 Q-61 -34 -74 -34 Q-57 -19 -36 -18 L-43 -15 -21 -13 Q-37 -1 -68 -10 Q-59 1 -35 0 L-40 3 Q-16 -1 -5 9 Q-17 4 -37 11 Q-21 16 -17 24 L-17 16 Q9 19 15 31Z');
  f(b[4],'M7 -26 Q-27 -53 -47 -45 L-34 -40 -23 -26 -40 -30 Q-17 -11 -4 -21 L-9 -23Z M-71 -33 Q-55 -23 -38 -22 L-43 -26 -33 -22 -40 -32Z M-50 -7 L-31 -5 -13 -9 -28 -1Z');
  f(b[5],'M-47 -46 Q-28 -45 -23 -40 L-30 -39Z M-66 -32 L-52 -31 -47 -27Z');
  if(['dragon','wing','ink','grey','moon','fang','nine','mirror','white','stamp','cry','shield','volt'].includes(m)){
   const j=m==='dragon'||m==='ink'||m==='wing'?P:m==='stamp'||m==='cry'?au:m==='nine'||m==='mirror'?C.petals:m==='shield'||m==='volt'?C.tide:b;
   o(j[3],'M-27 -5 Q-40 9 -55 7 L-47 13 Q-43 18 -31 18 L-44 26 Q-29 25 -19 30 L-23 34 Q-4 37 3 48 L7 33 Q21 42 26 38 Q16 26 31 12Z',4);
   f(j[4],'M-33 4 L-46 9 Q-35 16 -24 11 L-31 20 Q-16 12 -18 24 L-13 21 0 34 -2 23 Q12 32 19 28 L15 20Z');
   if(m==='moon'||m==='nine'||m==='mirror'||m==='dragon')diamond(-13,29,10,sea)
  }
 })
}
function jaw(d,v,c,P=iv){
 const m=d.mark,fang=m==='fang'||m==='ink'||m==='dragon'||m==='grey'||m==='wing';
 const maxOpen=d.hoof?.31:d.fox?.41:.53;
 at(4,7,-.13+v.jaw*maxOpen,()=>{
  o(c[2],'M-15 -2 Q14 -15 44 -4 L53 2 Q42 14 30 17 L4 22 Q-8 16 -15 -2Z',5);
  f('#581e31','M-7 -2 Q15 -8 51 0 L44 8 25 12 4 10Z');
  f('#e66865','M4 9 Q20 2 41 6 L36 10 17 12Z');
  f(P[3],'M-3 12 Q26 15 51 2 Q43 14 20 17 L9 18Z');
  if(fang||v.jaw>.28){
   for(const x of [17,29,42])
    layer(x,12-x*.108,0,fang?1:.62,()=>o(iv[4],'M-4 0 L-2 -10 4 -1Z',2.8))
  }
 })
}
function upperTeeth(d,c=iv){
 const {mark:m}=d;
 const fang=m==='fang',doubled=fang||m==='dragon'||m==='ink'||m==='wing'||m==='grey'||m==='moon'||m==='cry';
 for(let j=0;j<(doubled?2:1);j++)part(48-j*19,10,-.10-j*.03,fang?1.4:j===0?.97:1.09,fang?1.9:j===0?1:1.28,()=>{
  o(c[3],'M-6 -2 Q-5 8 -10 18 Q2 12 5 -3Z',3.5);
  f(c[5],'M-4 0 L1 0 Q-1 9 -7 15Z')
 })
}
function dog(d,v){
 const {B,R,P,mark:m,kind}=d;
 const tiger=kind==='tiger',puma=d.cat,cat=kind==='cat',mouse=kind==='mouse',dragon=m==='dragon',wolf=kind==='wolf';
 const J=['grey','bone','pup','flame'].includes(m)?R:m==='lunar'?C.ash:m==='fan'?C.steel:B;
 const M=J,cheek=m==='dragon'||m==='blaze'||m==='lunar'||m==='cry'?iv:m==='dark'?C.ash:P;
 const fox=d.fox,spirit=m==='nine'||m==='mirror',one=m==='one'||m==='trumpet';
 const bent=mouse?.8:fox?1.13:tiger?.74:1;
 if(!mouse&&!cat) mane(d,v);
 if(m==='fang'){
  at(-42,16,-.28*v.locomotion+.36*v.rattle-.32*v.seq+.23*v.strike-.07*v.breath,()=>{
   for(let j=4;j>=0;j--){
    oval(C.steel[3],0,j*7,5.4-j%2*2,7.2,0,ink,3);
    oval(ink,0,j*7,2.2-j%2,4,0);
    f(C.steel[5],'M-4 -4 Q-2 -7 2 -5 L-3 -2Z')
   }
   diamond(0,35,7,fl)
  })
 }
 if(mouse||puma&&m!=='wing'&&m!=='dragon'&&m!=='fang'){
  ear(15,-23,.18,.54,B,C.bark,'round')
 }else if(!dragon){ear(18,-23,.58+v.twitch*.7,.76*bent,M,C.bark)}
 if(dragon||m==='fang'||m==='wing'){
  horn(2,-18,-.58,.87,1,dragon?au:m==='wing'?C.tide:iv);
  horn(24,-18,.11,.72,-1,dragon?au:m==='wing'?C.tide:iv)
 }
 part(0,0,0,mouse?.87:cat?.91:puma?.98:1,1,()=>{
  if(m==='bird'){
   o(au[3],'M17 -8 L63 -5 Q67 8 55 18 L51 8 20 15Z',5);
   f(au[5],'M23 -4 L57 -4 34 0Z')
  }else jaw(d,v,M,cheek);
  o(M[3],'M-35 -5 Q-30 -35 -4 -39 Q20 -45 36 -20 L38 -12 Q43 -4 56 -4 L61 5 50 12 Q42 16 30 12 Q15 9 7 19 L13 25 Q-5 22 -15 31 Q-17 24 -27 22 L-43 23 -33 14 -49 9 Q-37 6 -35 -5Z',5.7);
  f(M[2],'M-36 -4 L-18 -26 Q-8 -15 10 -13 L13 1 49 6 48 11 Q14 6 5 17 L8 22 -17 26 -10 15 -34 18 -27 11 -42 9Z');
  f(M[4],'M-30 -14 Q-21 -32 -8 -36 Q17 -41 31 -20 L15 -30 18 -23 Q1 -30 -11 -27 L-3 -31Z');
  f(M[5],'M-14 -34 Q2 -42 17 -32 L4 -34 7 -32Z');
  f(cheek[3],'M-25 3 Q-7 7 2 -1 L13 0 Q25 5 32 1 Q44 -6 54 -1 L52 8 Q42 14 31 8 Q12 8 4 17 L8 21 Q-4 20 -14 26 L-10 17 -32 18 -22 13 -40 10Z');
  f(cheek[4],'M-26 7 Q-10 8 -1 4 L-5 8 Q13 0 26 7 Q3 4 -5 17 L-4 13 -21 15 -14 12Z M28 4 Q38 -5 55 -1 L51 5 46 7 38 4Z');
  if(m==='bird'){
   o(au[3],'M22 0 L56 -3 Q67 0 62 10 L52 7 28 9Z',3.5);
   f(au[5],'M30 3 L55 -2 46 3Z')
  }else{
   o(ink,'M48 -6 Q56 -8 64 -3 Q61 7 53 8 L47 2Z',3);
   f('#a06e6e','M49 -4 Q58 -7 61 -3 L54 -2Z')
  }
  if(!mouse&&m!=='bird'&&m!=='nine'&&m!=='mirror')upperTeeth(d);
  if(dragon||tiger||m==='grey'||m==='trumpet'||m==='moon'||m==='lunar'||spirit||m==='flame'||m==='blaze'){
   const color=m==='wing'?sea[3]:spirit?fl[3]:m==='grey'?C.snow[4]:m==='moon'?iv[4]:R[1];
   f(color,'M-23 -25 L4 -21 -4 -34 12 -24 14 -30 23 -17 31 -19 36 -10 14 -8 -12 -12 1 -13Z M-20 -7 L9 -6 -12 -2 -7 -5Z');
   if(['lunar','moon','cry','wing','dragon','fang','mirror','nine'].includes(m)){
    diamond(19,-25,spirit?5.9:8,m==='fang'?fl:sea)
   }
  }
  const col=m==='dark'||m==='leopard'||m==='lunar'||mouse||one?fl:spirit||m==='dragon'||m==='moon'||m==='ink'?sea:au;
  layer(mouse?19:one?17:19,mouse?-10:one?-9:-6,.05,mouse?.82:one?.93:1.07,()=>eye(d,v,col,mouse||one));
  if(spirit){
   f(C.iris[2],'M23 -7 Q25 3 10 9 L16 4 7 5 17 1Z');
   f(C.petals[4],'M-6 -2 Q3 -6 11 -3 Q12 -3 8 0 L12 0Z')
  }
  if(!one&&!mouse){
   f(M[1],'M-9 -26 Q8 -20 19 -13 L13 -22 32 -11 Q22 -6 15 -10Z');
   f(M[4],'M-8 -27 Q4 -24 17 -14 L6 -19 8 -16Z')
  }
  if(mouse){o(iv[4],'M43 12 L52 12 50 22 43 21Z',2.8);f(ink,'M31 7 Q12 6 1 8 Q9 5 31 7 M33 11 Q17 10 3 16 Q17 8 33 11')}
 });
 if(m==='horn'||m==='guard'||m==='trumpet')horn(11,-25,m==='trumpet'?.53:.15,m==='trumpet'?.9:.65,-1,au);
 if(m==='zheng')horn(15,-24,.42,.98,-1,iv);
 const round=mouse||puma&&m!=='wing'&&m!=='fang'&&!dragon;
 const earcol=m==='grey'?C.mist:J;
 let le=round?(mouse?(m==='ear'?1.12:1):kind==='cat'?.66:.58):bent;
 if(m==='night'){le=.86;diamond(-15,-1,7,C.mist)}
 ear(mouse?-15:-17,mouse?-18:-16,-.3-v.twitch,le,earcol,m==='grey'?C.snow:C.bark,round?'round':'point');
 if(m==='grey'||m==='ink')f(iv[4],'M-18 12 L2 -8 -4 4 3 1 -11 19 -9 7Z');
 if(dragon){
  at(30,6,-.09*v.breath-.13*v.locomotion+.25*v.seq-.26*v.strike,()=>{
   o(au[3],'M15 4 C-28 -17 -53 37 -85 21 Q-99 15 -104 3 C-99 30 -66 42 -38 20 Q-18 3 15 4Z',2.7);
   f(au[5],'M11 3 Q-11 -4 -32 10 Q-12 0 11 3')
  })
  o(C.red[3],'M-8 -22 Q-21 -41 -37 -56 L-22 -49 -19 -61 Q-12 -49 2 -43 L-1 -51 17 -35Z',4);
  f(au[4],'M-29 -50 L-18 -42 -18 -53 -4 -36Z')
 }
 if(m==='ear'||m==='night'){
  f(m==='night'?C.mist[3]:iv[3],'M-47 0 Q-22 -2 -20 -24 Q-23 -8 -9 1 L-20 -1 -36 7 -30 0Z');
  if(m==='night')diamond(-22,-3,8,C.mist)
 }
 if(m==='grey'){
  f(C.mist[4],'M-38 -54 Q-28 -52 -19 -43 L-25 -44 -21 -31 Q-32 -35 -38 -54');
  f(C.mist[5],'M-36 -51 Q-31 -50 -28 -46Z')
 }
 if(m==='moon'||m==='lunar'){
  o(au[3],'M-40 17 L-21 23 -18 33 -44 24Z',3.3);
  diamond(-31,29,6.2,sea)
 }
 if(m==='fang'){
  o(iv[3],'M34 20 Q54 15 66 -8 Q64 21 34 26Z',4);
  f(iv[5],'M40 21 Q59 13 65 -4 Q63 13 40 21')
 }
}


function cattle(d,v){
 const {B,R,P,kind,mark:m}=d;
 const boar=kind==='pig',ram=kind==='goat',rhino=kind==='rhino',horse=kind==='horse',ox=kind==='ox',plague=m==='scourge'||m==='plague',four=m==='four'||m==='crown';
 const C1=plague?iv:m==='stripes'?iv:B;
 const nose=boar?C.iris:plague||rhino?C.steel:m==='drum'?C.bark:m==='white'?C.coffee:C1;
 if(!horse&&!d.drum) mane(d,v);else if(d.drum)part(0,0,.18,.79,.75,()=>mane(d,v));
 if((ox&&!d.drum)||four){
  horn(25,-27,four?.76:.43,m==='white'||m==='plague'?.87:.63,-1,m==='white'?C.dark:iv)
 }
 if(four)horn(11,-33,.05,.95,-1);
 if(m==='crest'||m==='crown'||m==='water'||m==='blaze'){
  o(R[3],'M-12 -31 Q-31 -57 -10 -71 L-9 -62 1 -70 Q16 -64 8 -30Z',4);
  f(R[4],'M-7 -39 Q-18 -54 -10 -61 L-7 -54 1 -63 Q6 -53 -7 -39')
 }
 if(!rhino)ear(19,-23,.64+v.twitch,.64,plague?B:C1,C.bark);
 const muzzle=horse?.21:ram?.15:boar?.07:0;
 at(0,2,muzzle,()=>{
  jaw(d,v,nose,boar?iv:nose);
  o(C1[3],'M-38 -4 Q-38 -31 -15 -40 C7 -47 34 -40 39 -14 L49 -5 Q65 0 61 10 Q54 18 42 14 L21 9 Q5 10 6 26 L12 31 Q-12 25 -28 15 L-29 21 -46 -1Z',6);
  f(C1[2],'M-37 -13 Q-19 -18 -9 -7 Q4 6 23 4 L53 8 38 11 Q10 0 4 17 L4 26 Q-19 18 -24 9 L-26 14 -35 3Z');
  f(C1[4],'M-34 -18 Q-28 -40 2 -39 Q26 -37 32 -22 L9 -32 14 -27 -8 -32 -3 -27Z');
  f(C1[5],'M-23 -33 Q-8 -44 14 -35 L-8 -36 -3 -34Z');
  if(plague){
   o(B[1],'M-26 -26 L4 -36 31 -30 33 -8 12 8 -9 2Z',4);
   layer(8,-15,.07,1.32,()=>eye(d,v,C.venom,true));
   f(B[2],'M-36 -14 L-24 -6 -17 14 -28 9 -29 17 -38 3Z')
  }else{
   if(m==='drum'||m==='volt'||m==='shield'||m==='white'||m==='stamp'){
    f(m==='white'?C.dark[2]:m==='stamp'?au[3]:B[4],'M-38 -24 L-10 -46 2 -35 13 -45 32 -21 22 -22 32 -11 -1 -19 -22 -3 -15 -17Z');
    if(m!=='white')diamond(24,-25,7.5,m==='stamp'?fl:au)
   }
   f(C1[1],'M-24 -29 Q-2 -25 23 -14 L22 -20 34 -10 Q13 6 -10 -13 L-3 -13Z');
   layer(16,-11,.10,1.04,()=>eye(d,v,m==='water'||m==='crest'||d.double?fl:au,false));
   f(C1[4],'M-9 -26 L8 -23 18 -17 10 -19 13 -15Z');
   f(C1[1],'M-17 2 L8 5 -13 10 -4 14 -24 8Z')
  }
  const broad=boar||ox||rhino;
  part(broad?47:49,broad?8:9,.08,broad?1:horse?.79:.67,broad?1:.72,()=>{
   o(nose[3],'M-19 -5 Q-16 -17 2 -15 Q16 -15 22 -4 Q26 9 15 15 Q3 19 -14 14 Q-23 12 -19 -5Z',5.2);
   f(nose[2],'M-18 3 Q-7 12 1 8 Q18 11 21 1 Q21 17 2 15 Q-18 15 -18 3');
   f(nose[4],'M-17 -5 Q-12 -17 6 -13 Q16 -12 19 -6 L7 -9 10 -6 Q-3 -11 -17 -5');
   oval(ink,-5,1,4,7,.44);oval(ink,13,1,3.5,6,-.21);
   if(m==='drum'||m==='shield'||m==='white'){
    g.beginPath();g.arc(4,15,10,-1.17,4.32);paint(0,ink,8);paint(0,au[3],4.4)
   }
  });
  if(rhino){
   horn(34,-6,.50,m==='shield'?1.18:.95,-1);
   f(B[4],'M-11 6 L16 0 8 7 23 6 9 14 4 11 -4 17Z');
   if(m==='volt')f(au[4],'M-32 -21 L-1 -14 -14 -12 10 -6 -27 -7 -18 -11Z')
  }
  if(ram){
   o(P[3],'M2 12 Q8 34 -11 43 Q3 40 8 36 L6 48 Q29 41 29 16Z',4);
   f(P[4],'M9 18 Q14 27 4 38 Q10 36 14 29 L14 38 Q24 31 19 17Z')
  }
  if(boar){
   part(28,17,-.37,m==='stamp'?1:.75,m==='stamp'?.95:.64,()=>{
    o(iv[3],'M5 4 Q-27 -8 -13 -44 Q-14 -18 9 -8Z',5.5);
    f(iv[5],'M-14 -31 Q-13 -18 4 -8 L3 -4 Q-12 -8 -14 -31')
   })
  }
 });
 ear(-15,-15,horse?-.16:-.6-v.twitch,horse?.76:.64,plague?B:C1,C.bark);
 if(horse){
  o(R[3],'M-17 -23 Q-28 -46 -45 -43 Q-31 -61 -13 -54 L-27 -63 Q-11 -66 10 -55 Q31 -50 34 -26 Q21 -38 8 -30 L16 -29 Q-5 -19 -28 -8Z',4.5);
  f(R[4],'M-35 -46 Q-8 -58 13 -39 L5 -41 Q-7 -42 -17 -30 L-15 -41Z');
  f(R[5],'M-18 -56 Q3 -57 22 -41L7 -45Z')
 }
 if(ox&&!d.drum||four)horn(-18,-24,four?-.84:-.27,m==='white'||m==='plague'?.9:.68,1,m==='white'?C.dark:iv);
 if(four)horn(-6,-30,-.16,.94,1);
 if(m==='ram'){
  o(iv[2],'M-10 -30 C-58 -75 -78 4 -33 8 Q-19 10 -10 -9 Q-34 6 -37 -14 Q-41 -32 -17 -13Z',5.1);
  f(iv[4],'M-15 -29 Q-47 -59 -54 -16 Q-51 -4 -39 -1 Q-46 -10 -40 -23 Q-26 -33 -18 -19Z');
  f(iv[1],'M-26 -37 L-28 -27 -31 -38Z M-40 -35 L-36 -27 -44 -32Z M-53 -25 L-44 -21 -54 -20Z')
 }
}
function thunder(d,v){
 const B=d.B,cy=v.by+8;
 const ang=v.locomotion*.3-v.seq*.6+.35*v.strike+v.kneel*.55;
 const fy=v.run?-29*v.drumAir:v.atk?-56*v.seq:v.die?-6*v.rattle:0;
 const fx=v.run?(v.gain??1)*(v.phase<.24?(.12-v.phase)*d.stride:-.12*d.stride*K((v.phase-.24)*PI/.76)):v.atk?-22*v.seq+16*v.strike:v.die?-44*v.trip:0;
 at(fx,fy,ang*.31,()=>{
  const s=cl((cy-fy+88)/80);
  part(0,0,0,1,1-s*.46,()=>{
   o(B[2],'M-14 -87 Q-34 -62 -21 -36 L-22 -10 21 -12 16 -50 Q28 -70 16 -84Z',5);
   f(B[4],'M-19 -58 L-13 -38 -20 -27 -7 -25 -3 -64Z')
  });
  o(C.steel[2],'M-29 -17 L-14 -25 15 -23 30 -3 9 -1 -21 -2 -33 -4Z',5);
  f(B[4],'M-27 -7 L-15 -22 3 -21 -9 -18 -7 -8Z');f(ink,'M1 -20 L14 -3 7 -2Z');
  o(au[3],'M-28 -26 Q-7 -32 21 -28 L19 -19 Q-9 -22 -28 -16Z',4)
 });
 at(v.bx-7,v.by+1,.064*v.locomotion+.086*v.breath-.58*v.seq+.58*v.strike+.46*v.trip,()=>{
  oval(au[3],0,0,59,58,0,ink,6);oval(B[1],0,0,51,50,0,iv[3],2);
  f(B[3],'M-46 -8 Q-39 -45 3 -46 Q37 -46 44 -18 Q34 -24 24 -27 Q-19 -39 -46 -8');
  for(let j=0;j<14;j++)oval(au[4],54*K(j*T/14),53*S(j*T/14),2.1,2.3,0,au[0],1.3);
  o(au[3],'M-1 -39 L23 -39 -4 -4 18 -8 -26 40 -7 6 -26 11Z',4);
  f(au[5],'M2 -37 L16 -37 -12 0 -4 -3 -17 0Z')
 })
}
function rooster(d,v){
 const B=d.B,P=d.P,R=d.R;
 for(const near of [false,true]){
  const u=(v.phase+(near?0:.5))%1;
  const dx=v.run?(v.gain??1)*d.stride*(u<.5?.25-u:-.25*K((u-.5)*T)-.03*S(u*2*T)):0;
  const dy=v.run?(v.gain??1)*min(0,22*S(u*T)):0;
  at(v.bx+(near?-10:12),v.by,.6*v.kneel,()=>{
   const fx=dx,fy=dy-v.by-(near?1:6);
   g.beginPath();g.moveTo(0,0);g.lineTo(fx-7,fy*.6);g.lineTo(fx,fy-6);paint(0,ink,12);paint(0,au[3],7);
   at(fx,fy,0,()=>o(au[3],'M-9 -7 Q0 -14 15 -8 L20 -2 6 -4 10 0 -15 -1Z',4))
  })
 }
 at(v.bx,v.by,v.angle,()=>{
  for(let j=0;j<4;j++)layer(-44,1,.4*j-.37+v.tailAng,.58,()=>plume(B,C.straw,0,''));
  o(B[3],'M-64 -10 Q-41 -27 -7 -31 Q7 -62 44 -41 C63 -14 50 29 16 40 Q-32 48 -64 -10Z',5.4);
  f(P[3],'M-48 -4 Q-4 33 21 10 L23 17 46 -2 Q40 41 8 39 Q-24 35 -48 -4');
  f(B[2],'M-42 -14 Q-10 -43 22 -29 L32 8 8 13 10 5 Q-4 27 -13 15 L-26 23Z');
  f(P[4],'M-14 28 Q2 37 28 21 L25 25 39 16 Q16 47 -14 28');
  f(B[4],'M-53 -9 Q-34 -26 -9 -27 L-19 -24 -9 -21 Q-27 -19 -35 -11 L-34 -15Z');
  at(-4,0,.12*v.breath+.55*v.locomotion+.67*v.seq-.7*v.strike,()=>{
   for(let j=0;j<3;j++)part(0,0,j*.28-.18,.85,.38,()=>plume(B,C.straw,0,''))
  })
 });
 at(v.hx,v.hy-17,v.ha,()=>{
  o(B[3],'M-36 9 Q-44 -30 -14 -40 Q19 -47 34 -11 L33 4 Q11 15 -12 22 L-28 20Z',5);
  f(B[2],'M-33 8 Q-37 -25 -10 -31 L11 -21 -9 -7 1 0 -17 6 -11 15Z');
  f(P[4],'M-29 -15 Q-33 -29 -9 -36 L10 -31 27 -17 Q-1 -29 -8 -20 L-9 -27Z');
  f(B[4],'M0 9 L-17 13 13 5 8 11 21 3Z');
  o(R[3],'M-8 -23 Q-43 -29 -49 -55 L-32 -49 -35 -67 Q-18 -63 -10 -45 L-5 -57 Q14 -49 11 -25Z',5);
  f(R[1],'M-39 -40 L-19 -33 -26 -43 -14 -39 -8 -29 7 -36 8 -26 -13 -25Z');
  f(au[4],'M-40 -42 L-27 -39 -28 -51 -14 -32Z');
  at(20,0,v.jaw*.45,()=>o(au[2],'M0 -1 L52 -4 11 13Z',4));
  o(au[3],'M15 -9 L56 -6 21 4Z',4);f(au[5],'M24 -8 L46 -6 26 -4Z');
  eye(d,v,fl,false)
 })
}
function draw(ctx,id,action,p,weight=1){
 const d=db[id];if(!d)return;
 g=ctx;g.save();g.lineJoin='round';g.lineCap='round';
 if((action==='idle'||action==='move')&&p===1)p=0;
 const v=pose(d,action,p);
  if(action==='move'&&weight<1){
   let start=pose(d,'idle',0);v.start=start;v.gain=weight;
   for(const prop of ['bx','by','angle','hx','hy','ha','drumAir','runbob','locomotion','prance'])if(Number.isFinite(v[prop]))v[prop]=mix(start[prop],v[prop],weight)
  }
 if(d.kind==='bird')rooster(d,v);
 else{
  if(!(v.sweep&&v.strike>.53&&d.tail!=='nine'))tail(d,v);
  if(!d.drum)for(const side of [false,true])leg(d,v,location(d,v,side,false));
  torso(d,v);
  neck(d,v);
  if(d.double){
   const ax=v.bx-d.spread-30;
   part(ax,v.hy+4,-v.ha*.53,-.91,.94,()=>cattle(d,{...v,twitch:-v.twitch,jaw:v.jaw*.56}))
  }
  if(!d.drum)for(const side of [false,true])if(!(v.leap&&side&&v.atk&&v.strike>.16))leg(d,v,location(d,v,side,true));
  ridge(d,v);
  if(d.drum)thunder(d,v);
  let sc=d.boss&&d.kind!=='fox'?1.05:d.tall?.91:d.kind==='mouse'?1.07:d.double?.94:1;
  if(d.double&&v.die)sc-=.1*v.collapse;
  layer(v.hx,v.hy,v.ha,sc,()=>{
   if(d.hoof)cattle(d,v);else dog(d,v)
  })
  if(v.leap&&v.atk&&v.strike>.16)leg(d,v,location(d,v,true,true));
  if(v.sweep&&v.strike>.53)tail(d,v,true);
 }
 g.restore()
}
// Local hit on strike at .60, stride relative to measured neutral silhouette.
for (const [id,[x,y,steps]] of Object.entries({"cboar":[186,-39,0.406],"juru":[160,-61,0.389],"zhuru":[194,-83,0.4434],"bibi":[209,-63,0.421],"d_shuima":[186,-101,0.5358],"lushu":[75,-3,0.4939],"xianyang":[185,-100,0.3474],"lei":[193,-70,0.4934],"zhujian":[158,-89,0.4431],"shuima":[186,-101,0.5358],"baisuo":[200,-90,0.3705],"xg_hu":[209,-63,0.421],"xg_fei":[158,-97,0.3625],"jiuweihu":[209,-63,0.4158],"xg_huan":[209,-63,0.4158],"yayu":[193,-87,0.3951],"ershu":[160,-61,0.391],"xuanhu":[207,-56,0.4192],"huan":[158,-89,0.3818],"yiji":[168,-98,0.4458],"chishu":[140,-82,0.4074],"xuanbao":[193,-70,0.4934],"wulie":[221,-63,0.4873],"t_haozhi":[198,-37,0.3898],"t_tulou":[191,-163,0.4097],"t_jiao":[193,-94,0.4331],"t_menghuai":[25,-135,0.4531],"t_nafu":[200,-35,0.3705],"t_heyu":[158,-75,0.3718],"t_qiuyu":[161,-59,0.3775],"t_mafu":[166,-91,0.4873],"t_yihuai":[34,-133,0.4531],"t_fei":[204,-90,0.3583],"t_taowu":[223,-63,0.3904],"t_qiongqi":[223,-63,0.3951],"kui":[20,-4,0.26],"kuju":[193,-94,0.4458],"yejuru":[177,-62,0.389],"chebing":[186,-39,0.406],"haozhu":[158,-89,0.4431],"cihao":[25,-122,0.3898],"silou":[191,-163,0.4097],"chimeng":[220,-64,0.4531],"jiajiao":[204,-76,0.4331],"kuhe":[183,-94,0.4737],"e_heyu":[94,-3,0.3718],"e_mafu":[221,-63,0.4873],"tq_bingfeng":[186,-39,0.406],"tq_xiqu":[224,-131,0.3325],"tq_yiji":[168,-98,0.4245],"nt_wolf":[207,-76,0.421],"nt_whelp":[235,-80,0.4458],"huier":[221,-62,0.4458],"leisi":[206,-117,0.3491]})) {
 meta[id].hit=[x,y];meta[id].stride=steps;
}
khRigBank.land={draw,meta};
})();
;
