/* 开荒·山海行 — 水族、羽族与游鳞
 * Standalone articulated drawings, using local canvas coordinates. Positive x faces the target.
 * Landmarks are approximate face and strike anchors in intrinsic drawing units. */
(()=>{
'use strict';
const PI=Math.PI, TAU=PI*2, {sin,cos,abs,max,min,atan2}=Math;
const line='#291b2e',cream='#fff0cd',bone='#ffd698',tusk='#fff6e2',gold='#ffa735',saffron='#ffdf63',red='#de3929',deep='#58223a',black='#181528',aqua='#82f9f1',royal='#ec5736';
const pigments={
 verm:['692138','b22c28','ef5128','ff8446','ffd382'],
 honey:['67302c','ac4c26','ec8723','ffbc47','ffeb98'],
 jade:['20363f','136555','14a785','62d4a3','d3ffb8'],
 moss:['30303b','38513c','7e9d44','adc955','ffe582'],
 ice:['263b62','2374a3','55b5dc','99e4fb','f0ffed'],
 sky:['22214a','254485','2e7ab5','48c5e3','c0fff9'],
 cobalt:['1b1a39','20366c','1663a6','239ada','96f1ff'],
 pink:['592441','9a375a','d85a7d','ff9d9c','ffdcad'],
 cyan:['192542','194265','1e7f97','55bcd0','d2fbf1'],
 ink:['21182d','392c4e','584568','84769a','d5b9bc'],
 indigo:['1b1837','373566','5653a8','9787df','e1bafe'],
 night:['17162f','29284e','3a4971','586ea0','99c8e4'],
 sienna:['371f2e','67333a','9f4829','e2853e','ffc973'],
 soil:['372331','604139','906338','c4905d','ffd48e'],
 flax:['4f3141','9b6a57','dfaf6e','ffd291','ffebbc'],
 pale:['5f4b69','9a8ca5','d5bdb4','ffeccb','fffadf'],
 pearl:['3c355f','77678d','bbaacf','f1ddeb','fffae2'],
 ash:['292338','47435d','777089','b2a8ad','ffeac8'],
 scales:['301a32','502338','813630','c66042','ffa75b'],
 steel:['252037','453c57','71627b','a1939c','ffe1bf'],
 lime:['164248','247657','58964f','97d456','fff980'],
 peacock:['1f213b','005175','008caf','3cd9d5','c4fff3'],
 wine:['290f29','631937','ad1e39','ec3f3f','ffaf63'],
 cloud:['2b3f5d','677ea8','aecde7','e6fbfd','fffae4'],
 sea:['151932','174451','146f76','21b5af','a0fff1'],
 saff:['723324','bf6328','f8ab2b','ffe76e','fff3c4']
};
for(const k in pigments)pigments[k]=pigments[k].map(v=>'#'+v);
const book={},meta={},ranges={
 fish:[1,0,1.02],whale:[1,0,.94],wing:[1,0,1.32],flier:[1,0,1.51],coil:[0,0,.67],crawl:[0,0,.55],arm:[0,0,.16]
};
function add(kind,id,label,palette,accent,species,attack,options={}){
 const [fly,ranged,stride]=ranges[kind],q=options.v||'';
 const m=meta[id]={type:label,attack,fly,ranged:options.r||ranged,stride:options.step||stride,
 idle:options.rest||+(1.86+.07*((id.charCodeAt(2%id.length)+id.length)%11)).toFixed(2),
 move:options.beat||(.66+.03*(id.charCodeAt(1)%9)),death:options.fall||1.22,
 head:options.head||[90,-107],hit:options.hit||[169,-93]};
 book[id]={id,kind,seq:Object.keys(book).length,k:species,v:q,a:pigments[palette],b:pigments[accent],m,...options};
}
// Free-swimming beasts. A separate rig is used for the fixed anchor target.
function fish(id,label,a,b,k,attack,v='',r=0,extra={}){add('fish',id,label,a,b,k,attack,{v,r,...extra})}
fish('d_heluo','裂鳍十尾','cyan','ice','heluo','裂尾鞭','shard');
fish('d_ranyi','翡翠六足','jade','moss','ranyi','水箭','bronze',1);
fish('wisp','火婴','verm','saff','wisp','追火','flame',0,{beat:.52});
fish('chiru','赤鱬','verm','honey','chiru','咬击');
fish('luoyu','翼鳍','ice','sky','luoyu','掠翼');
fish('geyu','金鳞六足','honey','saff','geyu','甩尾','',0,{hit:[158,-100]});
fish('ranyi','蛇首六足','jade','ice','ranyi','蛇吻');
fish('zhubie','珠甲','pink','pearl','zhu','吐珠','',1);
fish('heluo','十尾单首','cyan','sea','heluo','分身','',1);
fish('heluo_s','幼鱼','cyan','ice','small','冲咬','',0,{beat:.55});
fish('lingyu','珠佩陵鱼','sky','cloud','ling','吐沫','',1);
fish('xixi','十翼鳛鳛','indigo','pearl','xixi','扬翅','',0,{beat:.58});
fish('lb_zhu','赤珠甲','pink','verm','zhu','赤珠','scarlet',1);
fish('lb_jiao','潮冠鲛人','cyan','saff','ling','鲛歌','crown',1);
fish('lb_luo','雷翼','sky','saff','luoyu','掣电','thunder',1);
fish('lb_chi','雷纹鱬','verm','saff','chiru','雷撞','thunder');
fish('lb_ge','潮音六足','honey','ice','geyu','撞潮','wave');
fish('lb_ran','潮音蛇首','sea','ice','ranyi','潮音','wave',1);
add('whale','kun','星背巨鲲','cobalt','peacock','kun','吞浪',{rest:3.1,beat:1.3,fall:1.7,head:[85,-72],hit:[174,-74]});
fish('tg_lingyu','倒海陵鱼','sky','ice','ling','倒海','surge',1);
fish('tg_luoyu','浪羽','ice','cloud','luoyu','鸣浪','crest',1);
fish('tg_chiru','绯甲赤鱬','verm','pink','chiru','吐沫','plated',1);
fish('yaling','崖影陵鱼','cyan','saff','ling','浪涌','coral',1);
fish('leibie','雷珠甲','pink','saff','zhu','雷珠','thunder',1);
fish('langge','浪头六足','honey','peacock','geyu','拍浪','spray',1);
fish('tq_xixi','双翎鳛鳛','indigo','saff','xixi','翔击','pearl');
fish('tq_shuijing','白冠水精','sea','cloud','xixi','回流','foam',1);
add('whale','ks_kunmiao','幼鲲','peacock','sky','calf','掠水',{rest:1.86,beat:.78,head:[88,-86],hit:[173,-85]});
fish('ql_rescue','芦根赤鱬','verm','flax','chiru','翻鳞','reed');
fish('ql_wreck','铁角十尾','cyan','steel','heluo','凿击','ram');
fish('ql_pearl','水巷珠甲','pink','sky','zhu','珍珠弹','drop',1);
fish('ql_bell','守钟陵鱼','cyan','honey','ling','回音','bell',1);
fish('ql_escort','伏泉鳞兽','jade','cloud','ranyi','泉涌','horn',1);
fish('ql_anchor','锈锚十腕','cyan','honey','heluo','抛锚','anchor',1,{rest:2.65,beat:1.07,fall:1.56});
fish('ql_nibbler','灯牙鱼','sea','lime','small','吞光','lamp',0,{beat:.49});
add('arm','ql_arm','定点锚腕','cyan','steel','arm','锚砸',{rest:2.25,beat:1.2,head:[48,-157],hit:[180,-55]});
// Birds. Landing, lift and raking talons use different phase functions.
function bird(id,label,a,b,k,attack,v='',r=0,extra={}){add('wing',id,label,a,b,k,attack,{v,r,head:[85,-147],hit:[164,-91],...extra})}
bird('shengyu','赤翎','verm','saff','crest','赤羽','',1);
bird('qitu','三首夜鸦','night','indigo','tri','怪笑','',1,{rest:2.48,beat:.72});
bird('qinpi','霜颈大鹗','ink','pale','osprey','裂爪','',0,{rest:2.8,beat:1.05,fall:1.45,hit:[126,-34]});
bird('gu','焰尾鵕鸟','honey','verm','sun','坠羽','',1,{rest:2.5,beat:.85,fall:1.44});
bird('guanguan','褐翼','soil','pale','sparrow','啄击','small');
bird('jiegou','长嘴鹞','moss','pale','spear','穿刺','blade');
bird('xg_yong','棕羽四目','soil','flax','owl','旱啼','hill',1);
bird('gudiao','独角凶雕','ink','sienna','horn','角啄','',0,{rest:2.58,beat:.92,fall:1.5});
bird('min','翠羽','peacock','jade','crest','翠羽','lance',1);
bird('qique','虎爪鬿雀','ink','ash','kite','虎爪','',0,{hit:[117,-34]});
bird('baishou','白首虎爪','night','cloud','kite','虎爪','white',0,{hit:[128,-34],beat:.92});
bird('t_lei','赤墨双首','ink','wine','twin','双首齐啄','',0,{beat:.72,fall:1.55});
bird('t_yong','四目旱枭','sienna','honey','owl','四目','solar',1,{beat:.94,fall:1.47});
bird('tg_shengyu','赤羽冠','verm','honey','crest','赤羽','sun',1);
bird('tg_qitu','三首冠鸦','night','saff','tri','怪笑','star',1);
bird('tg_jiufeng','人面九首','cobalt','honey','nine','九首啄','',0,{head:[26,-167],hit:[175,-99],rest:3.24,beat:1.32,fall:1.82});
bird('zhongqi','冢羽虎爪','ash','sienna','kite','啄尸','bone');
bird('tq_min','寒羽','sky','ice','crest','寒羽','frost',1);
bird('tq_manman','缚羽','ink','wine','spear','飞斩','bound');
bird('tq_kunpeng','垂天之翼','cobalt','ice','peng','垂天之翼','',1,{rest:3.25,beat:1.16,fall:1.7,head:[86,-100]});
// Jointed bodies use a spline for the spine and a second line for the ventral scales.
function snake(id,label,a,b,k,attack,v='',r=0,extra={}){add('coil',id,label,a,b,k,attack,{v,r,head:[77,-89],hit:[189,-71],...extra})}
snake('mingshe','四翼鸣蛇','ink','ash','ming','振鸣','',1,{fly:1});
snake('suanyu','六眼蛇鸟','pink','ink','suan','啄目','',0,{fly:1});
snake('changshe','棘背','steel','flax','long','扫尾');
snake('feiyi','六足四翼','moss','lime','fei','飞扑','',0,{fly:1});
snake('xuanshe','紫鳞','ink','indigo','dark','噬咬');
snake('xg_she','幽都紫鳞','ink','wine','dark','绞身','coil');
snake('tg_changshe','伏波棘背','soil','pale','long','摆尾','tide');
snake('tg_mingshe','云中四翼','ink','cloud','ming','振鸣','cloud',1,{fly:1});
snake('tg_feiyi','翻鳞肥遗','moss','honey','fei','翻鳞','bronze',0,{fly:1});
snake('tg_suanyu','惊鸣蛇鸟','pink','wine','suan','惊鸣','shriek',1,{fly:1});
snake('tg_dashe','红斑巴蛇','pale','wine','ba','吞象','',0,{rest:3.32,beat:1.26,fall:1.72,head:[72,-153],hit:[199,-90]});
snake('zhuisuan','啄尸蛇鸟','pink','sienna','suan','啄尸','bone',0,{fly:1});
snake('mingdi','鸣镝四翼','indigo','saff','ming','鸣镝','dart',1,{fly:1});
snake('hanfei','旱魃肥遗','moss','verm','fei','灼息','fire',1,{fly:1});
snake('tq_shou','相柳分首','scales','honey','dark','噬咬','sickle',0,{step:.28});
snake('ql_eel','缠灯鳗','indigo','saff','eel','缠灯','lamp',1,{fly:1,rest:2.85,beat:1.05,fall:1.47});
add('crawl','huashe','翅足化蛇','moss','flax','hua','蛇咬');
add('crawl','xg_huashe','水翼化蛇','jade','moss','hua','唤水',{v:'wave',r:1});
add('crawl','tq_hui','断尾化蛇','jade','steel','hua','肩撞',{v:'short'});
add('crawl','yu','含沙虫','soil','sienna','bug','含沙',{r:1});
add('crawl','zhongyu','墓壳蜮','soil','saff','bug','含沙',{r:1,v:'bone'});
add('crawl','tg_longchi','甲鳞龙螭','scales','steel','chi','螭爪',{rest:3.1,beat:1.08,fall:1.52,hit:[155,-44]});
let c,b,m;
const paths=new Map();
function path(d){let q=paths.get(d);if(!q){q=new Path2D(d);if(paths.size<1500)paths.set(d,q)}return q}
function paint(q,fill,w=0,stroke=line){if(fill){c.fillStyle=fill;c.fill(q)}if(w){c.lineWidth=w;c.strokeStyle=stroke;c.stroke(q)}}
function P(fill,d,w=0,stroke=line){paint(path(d),fill,w,stroke)}
function D(fill,d,w=0,stroke=line){paint(new Path2D(d),fill,w,stroke)}
function L(color,d,w=3){P(null,d,w,color)}
function dot(x,y,r,fill,ry=r,w=0,str=line){c.beginPath();c.ellipse(x,y,r,ry,0,0,TAU);c.fillStyle=fill;c.fill();if(w){c.lineWidth=w;c.strokeStyle=str;c.stroke()}}
function at(x,y,a=0,s=1,h=s){c.save();c.translate(x,y);if(a)c.rotate(a);if(s!==1||h!==1)c.scale(s,h)}
function end(){c.restore()}
function clip(d){c.save();c.clip(path(d))}
function dark(A){return [A[0],A[0],A[1],A[2],A[3]]}
const S=x=>max(0,min(1,x)),smooth=x=>(x=S(x),x*x*(3-2*x)),ramp=(x,l,r)=>smooth((x-l)/(r-l)),pulse=(x,l,m,r)=>ramp(x,l,m)-ramp(x,m,r);
function phase(act,p,weight=1){
 const swim=weight*+(act==='move'),hit=act==='attack',dead=act==='death',t=p*TAU,
  fold=dead?ramp(p,.12,.71):0,limp=dead?ramp(p,.16,.87):0,shock=dead?pulse(p,0,.15,.48):0,
  breath=(act==='idle'||swim)?sin(t):0,
  wind=hit?pulse(p,0,.445,.595):0,thrust=hit?pulse(p,.452,.60,.92):0,jaw=hit?pulse(p,.34,.56,.77):0,
  shut=dead?ramp(p,.19,.45):act==='idle'?pulse(p,.702,.738,.774):0,
  recoil=hit?pulse(p,.62,.776,1):0,soft=dead?pulse(p,.60,.685,.82):0;
 const idle=act==='idle',wave=(a,n=1)=>idle||swim?sin(t*n+a)-sin(a):0;
 return {swim,hit,dead,t,fold,limp,shock,breath,wind,thrust,jaw,shut,recoil,soft,idle,wave,p};
}
function eye(x,y,s=1,colour=saffron,r=0,angry=.5){
 at(x,y,r,s,s*(1-.93*m.shut));
 P(line,'M-24 -16 Q-15 -8 -10 -10 Q3 -12 18 -4 Q21 11 6 13 Q-14 14 -15 -1Z');
 if(m.shut<.94){
 P(colour,'M-11 -7 Q7 -6 14 -1 Q14 8 5 9 Q-7 10 -11 -7');
 P('#fff9cd','M-8 -3 Q-1 3 12 2 Q7 10 0 7 Q-6 4 -8 -3');
 dot(5,0,3.6,black,7);dot(2,-3,2.7,'white');
 }
 end();
}
function jewel(x,y,s,col=red,r=0){at(x,y,r,s);P(gold,'M0 -15 Q3 -8 12 -1 L0 15 L-12 -1Z',3);P(cream,'M0 -14 L11 -1 H-11Z');P(deep,'M0 -10 L7 0 L0 10 L-7 0Z');P(col,'M0 -8 L6 -1 L0 5 L-6 0Z');P(tusk,'M0 -8 L0 -2 L-5 0Z');end()}
function pearl(x,y,s,col=pigments.pearl){at(x,y,0,s);dot(0,0,10,col[1],10,3);dot(-1,-2,8,col[3],7);dot(-3,-4,3,tusk);end()}
function horn(x,y,r,s,flip=1,A=pigments.pale){at(x,y,r,s*flip,s);P(A[1],'M-12 0 Q-13 -17 -5 -25 Q5 -38 0 -53 C17 -41 2 -19 13 -5 Q6 8 -12 0Z',3.8);
P(A[3],'M-10 -4 Q-10 -16 0 -29 Q6 -38 3 -47 C11 -32 -7 -19 4 -1Z');
P(A[4],'M-8 -7 Q-6 -20 2 -28 L-3 -13Z');P(A[0],'M-8 -9 Q2 -7 8 -14 Q3 -6 -8 -9');end()}
function plume(x,y,r,s,sy,A,tip=true,w=2.75){
 at(x,y,r,s,sy);
 P(A[1],'M9 -1 C-4 -18 -30 -8 -64 -25 Q-59 -13 -47 -7 L-53 -8 Q-33 13 -9 7 Q0 6 9 -1Z',w);
 P(A[2],'M6 -3 Q-2 -11 -23 -11 Q-46 -14 -59 -21 Q-46 -5 -29 -6 Q-35 -5 -39 -5 Q-20 5 6 -3');
 P(A[3],'M4 -5 Q-18 -11 -27 -9 Q-52 -14 -59 -21 C-28 -9 -21 -17 4 -5');
 if(tip)P(A[4],'M-60 -22 Q-48 -16 -37 -15 L-50 -16 L-44 -13 Q-49 -13 -60 -22');end()
}


// A fin folds around the leading ray. Secondary rays twist with a delay.
function fin(x,y,r,s,h,A,glow=false){
 at(x,y,r,s,h);
 P(A[1],'M8 1 Q-7 -26 -35 -29 C-60 -32 -70 -32 -86 -49 Q-83 -27 -72 -21 L-79 -25 Q-70 -8 -54 -6 L-63 -7 Q-41 13 -15 7Z',4);
 P(A[2],'M5 0 Q-9 -23 -37 -26 Q-67 -27 -81 -42 C-63 -12 -48 -10 -27 -9 Q-43 -7 -60 -14 Q-47 -3 -30 -3 L-44 -2 Q-24 6 5 0');
 P(A[3],'M3 -2 Q-17 -24 -42 -22 Q-69 -28 -80 -41 Q-70 -25 -44 -18 Q-29 -12 -22 -10 Q-26 -14 -35 -18Z');
 P(glow?aqua:A[4],'M-79 -42 Q-65 -30 -40 -28 Q-33 -28 -28 -24 Q-62 -27 -79 -42');
 P(A[0],'M-2 1 Q-21 -11 -47 -14 Q-19 -6 -10 2Z');end()
}
function trident(x,y,r,s,A){
 at(x,y,r,s);
 P(A[1],'M9 -5 C-13 -5 -21 -47 -80 -46 Q-67 -38 -69 -13 L-63 -20 Q-67 -6 -48 1 Q-58 5 -64 16 L-59 13 Q-70 22 -71 43 C-33 41 -19 5 8 7Z',4);
 P(A[2],'M4 -3 C-11 -5 -39 -45 -73 -44 Q-50 -27 -48 -23 L-59 -29 Q-42 -8 -17 -6 Q-36 -3 -49 -10 Q-41 -1 -15 -1 C-44 4 -62 23 -66 39 L-47 28 L-54 30 Q-25 9 0 5Z');
 P(A[3],'M0 -3 Q-16 -12 -32 -24 Q-56 -43 -73 -44 L-56 -40 Q-42 -29 -39 -21 L-47 -27 L-25 -10Z M-19 4 Q-38 10 -56 35 L-37 19 L-44 20Z');
 P(A[4],'M-73 -44 Q-47 -42 -32 -26 Q-57 -40 -61 -39Z M-66 38 L-55 22 L-58 31Z');
 P(A[0],'M-39 -22 L-4 -4 Q-21 -8 -39 -22 M-28 15 L-5 5 L-16 5Z');end()
}
function featherWing(x,y,r,s,h,A,B,q=0){
 at(x,y,r,s,h);
 P(A[1],'M6 6 Q-35 27 -74 6 Q-97 -3 -127 -45 Q-114 -35 -106 -34 Q-132 -49 -149 -92 Q-126 -73 -83 -72 L-44 -72 Q-34 -69 -24 -40Z',4);
 for(let i=0;i<5;i++)plume(-31-i*5,-10-i*8,.04+.093*i+q*(i-2)*.025,1.25+.083*i+i*i*.016,1.24,B,true);
 for(let i=0;i<4;i++)plume(-8-i*4,-5-i*6,-.36+i*.19+q*.08,.94+i*.1,1.17,A,i!==0);
 P(A[1],'M2 9 C-42 16 -36 -5 -62 -17 Q-49 -17 -47 -14 Q-60 -23 -64 -36 Q-45 -24 -45 -25 Q-58 -39 -51 -53 C-30 -21 11 -35 7 1Z',3.1);
 P(A[2],'M2 1 Q-29 4 -51 -28 L-27 -19 Q-44 -29 -51 -45 Q-41 -32 -12 -25 Q5 -20 2 1');P(A[3],'M0 -10 Q-18 -23 -32 -26 Q-48 -32 -50 -44 Q-35 -29 -15 -26 Q4 -21 1 -11');end()
}
function crown(x,y,r,s,A,crest=red){
 at(x,y,r,s);
 P(A[0],'M-29 3 L-40 -24 L-19 -15 L-18 -37 L-5 -26 L3 -52 L14 -24 L28 -37 L22 -9 L9 2Z',4);
 P(A[2],'M-27 -3 L-36 -21 L-15 -11 L-16 -32 L-4 -21 L3 -45 L12 -20 L24 -31 L16 -7 L3 -6Z');P(A[4],'M-27 -2 L-2 -13 L17 -8 L-1 -9Z M-4 -21 L3 -45 L3 -29Z');
 jewel(1,-13,.91,crest);end()
}
function scaleRow(x,y,r,s,A,n=3){
 at(x,y,r,s);
 for(let i=0;i<n;i++){at(-i*18,0,0,1-i*.08);P(A[1],'M0 -15 Q-18 -3 -3 9 Q-11 -5 0 -15');P(A[3],'M-2 -14 Q-21 -8 -14 6 Q-17 -4 -2 -14');end()}end()
}
function barb(x,y,r,s,A){
 at(x,y,r,s);P(A[0],'M0 1 Q-13 -14 -40 -7 C-69 -1 -65 14 -97 15 Q-79 19 -67 10 Q-29 -12 -4 8Z',2);P(A[3],'M-2 0 Q-15 -13 -46 -4 Q-29 -8 -4 5Z');end()
}
function pincer(x,y,r,s,A){
 at(x,y,r,s);P(A[1],'M-9 -7 Q-28 14 -16 20 Q-7 27 -10 38 Q10 37 4 21 Q-4 13 10 0Z',4);P(A[3],'M-12 -2 Q-22 13 -9 16 Q-2 20 -3 27 Q0 18 -5 15 Q-9 8 -3 2Z');
 P(A[1],'M-8 30 Q-1 27 10 34 L14 49 L-10 47Z',3);
 P(cream,'M4 39 Q21 41 20 53 L9 49 Q11 51 10 55 L-2 49 L-11 53 L-9 44Z',3);
 P(A[3],'M-7 32 L9 37 L-6 38Z');end()
}
function fishLegs(near){
 const {k,a:A,b:B,v}=b,{swim,limp,wind,thrust,breath,wave}=m;
 if(!['ranyi','geyu','zhu'].includes(k))return;
 const n=k==='zhu'?3:3;
 for(let i=0;i<n;i++){
 const f=near?i:n-1-i,off=(near?0:PI)+f*1.57;
 if(k==='zhu'){
 const l=.5*m.wave(off+.5)*(swim?.65:.22);
 at(-29+41*f,38-6*(f%2),l-.1+limp*1.3);
 if(near){P(B[1],'M-4 -3 L1 29 L8 28 L4 -8Z',2);pearl(3,30,.85+f*.13,v==='scarlet'?pigments.verm:B)}
 else fin(5,3,-1.5,.53,.65,dark(A));end();
 }else pincer(-42+48*f+(near?0:23),near?34:27,(.3-.24*f)+(swim?.35:.11)*wave(off)+.16*breath-.4*wind+.46*thrust+limp*1.41+(near?0:-.4),near?.94:.72,near?A:dark(A));
 }
}
function heluoFan(near,A,B,v){
 const {wave,wind,swim,thrust,limp,breath}=m;
 for(let i=0;i<5;i++){
 const t=i-2,r=(near?.34:.32)*t+(near?-.21:.08)-.07+wave(t*1.12+(near?0:1))*(swim?.23:.065)+t*.13*wind-.13*t*thrust+limp*(-.61*t+.86);
 let C=near?(i%2?B:A):dark(A);
 const q=.87+.04*abs(t)+(near?-.18:.12);
 at(-65+abs(t)*6,(near?-2:4)-t*9,r,q,q*.93);P(C[1],'M12 0 C-28 -23 -62 17 -97 -11 Q-107 -6 -113 -8 C-78 36 -39 0 8 11Z',3.6);
 P(C[2],'M9 -1 Q-10 -9 -49 0 Q-86 8 -98 -9 C-83 25 -33 -1 7 6Z');
 P(C[3],'M6 0 Q-18 -4 -46 3 Q-82 8 -98 -9 Q-82 17 -47 8Z');
 P(C[4],'M-94 -4 Q-84 5 -69 5 Q-83 9 -94 -4');
 if(v==='anchor'&&i===0&&near){at(-103,1,-.15,.60);anchor();end()}
 if(v==='shard'||v==='ram'){P(B[3],'M-83 -1 L-104 -19 L-105 -6 L-116 -5 L-95 5Z',2)}
 end()
 }
}
function fishHead(A,B){
 const {k,v}=b,{limp,shock,wind,thrust,breath,jaw,recoil,dead,shut,swim}=m;
 const bug=k==='small'||k==='wisp',sting=k==='heluo'||k==='ranyi'||v==='lamp',neck=k==='ranyi'||k==='geyu';
 at(44+9*thrust-5*wind,-1+limp*6-4*shock+breath*2,.04*breath-.21*wind+.06*thrust+limp*.12-.15*shock,neck?1.05:1);
 const open=jaw*(b.r?.51:.54)+.08*(1+breath)*(1-limp)+.19*thrust-.07*limp;
 P(deep,'M10 3 Q56 -7 99 4 Q77 19 43 22 L9 17Z',4);
 if(open>.03){D(deep,'M29 13 L87 3 Q71 '+(12+37*open)+' '+(80-open*17)+' '+(14+48*open)+' L38 '+(14+17*open)+'Z',2.8);D('#cd4150','M36 15 Q66 '+(12+17*open)+' '+(70-open*17)+' '+(14+38*open)+' L39 '+(15+9*open)+'Z')}
 at(31,15,open);
 P(A[1],'M-19 5 Q3 9 29 4 L72 -7 Q73 13 54 18 Q23 37 -6 29Z',4);
 P(cream,'M-12 10 Q33 8 69 -4 Q55 17 20 19 L-8 23Z');
 if(sting)P(tusk,'M43 5 L49 -11 L56 0 L62 -8 L62 1Z',2.1);
 end();
 P(A[2],'M-13 -51 Q16 -57 42 -44 Q78 -35 87 -15 L103 1 Q99 10 83 8 Q56 6 41 16 Q21 40 8 46 Q-23 59 -37 44 Q-22 44 -17 33 Q-48 14 -13 -51Z',4.5);
 P(A[1],'M-33 42 Q-18 39 -17 26 Q-31 12 -19 -24 Q-13 -52 25 -48 C0 -40 -6 -7 11 3 Q18 -5 23 -17 Q20 15 43 15 L21 41 Q-13 53 -33 42');
 P(A[3],'M-12 -49 Q57 -53 82 -17 L63 -26 L74 -16 Q33 -33 15 -24 Q-4 -16 -7 4 Q-20 -20 -3 -37 L-15 -31Z');
 P(A[4],'M6 -48 Q29 -47 49 -37 L36 -36 Q16 -44 -3 -40Z');
 P(A[0],'M-22 -7 Q-19 13 11 15 Q1 22 -14 21 Q6 34 34 16 Q20 46 -5 45 L-24 42 Q-18 37 -15 32 Q-27 20 -22 -7');
 const lip=(k==='zhu'||k==='ling'||k==='chiru'||k==='luoyu')?cream:B[3];
 P(lip,'M-11 26 Q21 28 21 -7 Q51 16 89 -7 L100 0 Q100 5 80 4 Q49 4 37 18 L26 28 L27 24 Q0 50 -27 41 Q7 39 4 31Z');
 P(A[0],'M-26 -12 Q-39 12 -17 30 Q-31 4 -13 -31Z');
 if(sting)P(cream,'M38 13 L55 8 L54 22 L45 12 L40 18Z M75 6 L83 20 L88 4Z',2.5);
 P(line,'M21 25 Q41 8 66 5 Q86 5 100 0 Q89 10 76 9 Q46 9 21 25');
 dot(84,-7,2.6,A[0],1.8);
 const sharp=sting||k==='geyu'||v==='thunder'||k==='luoyu'||k==='wisp';
 if(!sharp){
 at(43,-15,.09,1,1-.94*shut);
 P(line,'M-32 -23 Q-19 -15 -9 -20 C18 -30 32 6 13 19 C-9 31 -30 13 -23 -6Z');
 dot(1,0,18,v==='foam'?aqua:gold,18);dot(-2,-2,13,saffron,13);dot(6,1,11,black,15);dot(0,-8,5.4,tusk);dot(13,8,2,tusk);end()
 }else{
 P(A[0],'M7 -34 Q37 -22 75 -23 L66 -15 Q79 -4 66 7 Q23 17 14 -16Z');
 eye(47,-10,1.18,v==='wave'?aqua:saffron,.08);
 P(A[3],'M3 -39 Q28 -32 63 -22 Q30 -23 3 -39');
 }
 if(v==='crown'){crown(23,-42,.07,1.11,B,aqua);at(-4,-20,-.2,.8);P(B[2],'M-11 -9 L-2 -12 L-12 8 L3 25 L13 0 L15 -18 L5 -9 L1 -21Z',3);pearl(3,30,.77);end()}
 if(v==='flame'){
  at(9,-39,-.1+.09*breath+.30*thrust-.71*limp,1);
  P(A[2],'M-6 18 Q-65 10 -59 -43 Q-41 -19 -23 -24 Q-39 -58 -32 -70 Q-13 -36 22 -36 Q42 -35 48 -58 Q66 -37 39 -22 Q53 -16 56 -35 Q67 -11 48 -6 L21 18Z',4);
  P(B[2],'M-17 8 Q-27 -3 -47 -22 Q-13 -7 -19 -32 Q5 -23 11 -15 Q39 -26 46 -36 Q37 -16 23 -11 L41 -15 L28 0Z');
  P(B[4],'M-17 3 L-9 -5 L-12 -16 L5 -6 L20 -14 L15 -4 L25 2Z');end()
 }
 if(v==='coral'||v==='horn'||v==='reed'){horn(21,-45,-.55,.91,1,B);horn(-1,-42,-.94,.7,1,B)}
 if(v==='bell'){crown(12,-39,-.12,.65,B,aqua);at(1,28,-.29+.23*breath+limp,1.12);P(B[1],'M-3 0 L6 0 Q16 9 15 26 L22 32 Q0 39 -21 32 Q-11 24 -13 12Z',3.6);P(B[3],'M-12 29 Q-9 25 -10 12 Q-6 1 0 2 L-2 24 L13 26Z');pearl(0,36,.57);end()}
 if(v==='lamp'){
 const u=wind-.4*thrust-.8*limp;at(16,-48,u*.65,.9);
 P(A[1],'M-7 4 Q-8 -59 36 -56 Q75 -54 76 -18 L71 -17 C68 -58 5 -63 5 4Z',3);
 pearl(72,-17,1.41,pigments.saff);dot(72,-19,7,cream);end()
 }
 if(v==='thunder')P(saffron,'M5 -31 L-5 -5 L7 -8 L-19 27 L-10 2 L-21 6Z',2,A[0]);
 if(v==='ram'){P(B[1],'M62 -26 L88 -13 L121 -10 L90 3 L79 -4Z',3);P(B[3],'M68 -23 L91 -11 L115 -9 L86 -7Z')}
 if(v==='crest'){plume(24,-39,.44+.14*breath,1.15,.89,B)}
 if(v==='crest'||v==='bronze'||v==='plated'||v==='surge'){jewel(3,-30,.8,B[3])}
 if(k==='heluo'||neck){at(86,6,.24-.22*breath-.25*thrust-limp*.81,.61,-.61);P(A[1],'M0 -4 C54 -9 44 -56 87 -52 C51 -53 54 -3 0 1Z',3);end()}
 end()
}
function drawFish(){
 const {a:A,b:B,k,v}=b,{breath,swim,limp,fold,shock,soft,wind,thrust,recoil,wave}=m;
 const heluo=k==='heluo',small=k==='small',wing=k==='luoyu',xixi=k==='xixi',harsh=k==='wisp';
 const z=heluo?.87:small?1.05:1,stretch=small?1.03:heluo?.96:1;
 const y=k==='zhu'||k==='ranyi'||k==='geyu'?-95:heluo?-84:wing||xixi?-75:-78;
 const flank=.14*breath+.065*swim*wave(-.9)+.18*wind-.21*thrust;
 at(heluo?13:1,y+5*breath-20*shock+((heluo?-51:-63)-y)*fold+soft*6+wind*8-thrust*6,flank*.29+limp*.016-.22*shock,z,z*stretch);
 if(heluo)heluoFan(false,A,B,v);
 else if(harsh){
  for(let i=0;i<3;i++)plume(-45,10-21*i,-.91+i*.58+.14*wave(-i),1.72-.18*limp,1.7,A);
 }
 else{
 const phase=m.wave(-.81)*(swim?.47:.21)+.61*wind-(k==='geyu'?1.14:.53)*thrust+.09*limp;
 at(-64,-1,phase,1);trident(-4,2,.18*m.wave(-2.64)-limp*.26,(k==='ling'?1.2:1.09)*(1-(k==='geyu'&&v!=='wave'?.94:0)*thrust),A);
 if(v==='spray'||v==='wave'||xixi||k==='zhu')plume(-13,1,.12*wave(-2.15)-.4,1.38,1.1,B);
 end()
 }
 if(xixi||wing){
 for(let i=0;i<(xixi?5:1);i++)fin(7-i*9,-27,i*.21+.62+wave(-.18*i+.13)*(swim?.46:.17)-.42*limp+.14*wind,.88+i*.04,1.2,dark(B));
 }
 if(harsh){
 plume(58,-30,.72-.54*limp+flank,1.40,1.19,A);plume(5,-43,.82-.54*limp+flank,.98,1.23,B);
 }else if(!small){
 at(3,-29,flank-.21*limp,k==='chiru'?1.06:.86,.84);
 P(A[1],'M48 -3 Q37 -41 14 -70 L6 -54 Q-13 -65 -26 -69 L-25 -52 Q-42 -62 -61 -61 L-55 -45 L-86 -48 Q-63 -23 -84 6Z',4.6);
 P(A[3],'M41 -12 L14 -62 L9 -43 L-20 -63 Q-10 -43 -9 -24 L-53 -57 L-34 -28 L-78 -45 L-46 -8Z');
 P(A[4],'M14 -64 L18 -38 L24 -48Z M-54 -56 L-37 -36 L-39 -46Z');
 P(A[0],'M13 -32 L15 -52 L5 -37 L-11 -45 L-9 -24Z');end();
 }
 fishLegs(false);
 fin(-9,29,-.60+flank+.48*limp,.57,-.56,dark(A));
 if(heluo)heluoFan(true,A,B,v);
 const profile=wing||heluo||k==='ling'?'M-78 -15 C-52 -5 -33 -48 -2 -47 Q41 -57 90 -42 Q125 -24 124 1 Q123 38 47 53 Q-8 58 -48 27 L-80 22 L-72 3Z':k==='zhu'||k==='geyu'?'M-85 -18 C-55 -78 19 -89 90 -42 Q125 -24 124 1 Q123 38 47 53 Q-23 91 -80 22 L-72 2Z':k==='ranyi'||small?'M-85 -18 Q-55 -5 -26 -33 Q19 -63 90 -42 Q125 -24 124 1 Q123 38 47 53 Q8 62 -58 25 L-80 22 L-72 2Z':'M-85 -18 C-36 -73 30 -85 90 -42 Q125 -24 124 1 Q123 38 47 53 Q-9 68 -80 22 L-72 2Z';
 P(A[2],profile,5.2);clip(profile);
 P(A[1],'M-80 -13 Q-2 6 30 -22 Q5 0 -18 7 L38 3 L76 -16 L68 45 C-1 83 -58 25 -76 19 Q-51 19 -41 14Z');
 P(A[0],'M-67 22 Q-38 24 -23 30 L24 22 L22 17 Q39 27 65 14 L56 47 C16 55 1 58 -12 52Z');
 P(A[3],'M-75 -22 Q-3 -82 65 -51 Q43 -51 15 -35 Q-25 -13 -49 -21 L-28 -36Z');
 P(A[4],'M-45 -37 Q-6 -62 35 -58 L2 -50 L15 -51 Q1 -47 -20 -43 L-7 -51Z');
 P(cream,'M-48 28 Q12 50 51 25 L84 23 Q35 77 -48 28');P(B[1],'M-38 33 Q-9 48 43 45 L24 51 Q11 55 -38 33');
 if(wing||v==='thunder'||v==='foam'||v==='tide')P(v==='thunder'?saffron:B[4],'M-57 -17 L-6 -46 L-14 -29 L13 -38 L-24 2 L-12 -18Z',2,A[0]);
 else if(!small)scaleRow(5,-19,-.12,.87,A);
 end();
 if(k==='zhu'){
 P(A[1],'M-51 -18 Q-20 -48 28 -38 Q39 -7 2 31 Q-33 34 -58 13Z',4);P(A[3],'M-51 -17 Q-20 -46 26 -36 L10 -26 L3 -19 L-25 -16 L-42 4Z');pearl(-10,-17,1.08,v==='scarlet'?pigments.verm:B);
 }
 if(v==='anchor'||v==='ram'||v==='bronze'||v==='plated'){
 at(-10,-21,-.28,1);P(B[1],'M-48 -3 L-23 -28 L30 -32 L37 -16 L12 14 L-4 27Z',3.7);P(B[3],'M-43 -5 L-22 -24 L28 -28 L8 -13 L-23 -12 L-4 17Z');jewel(5,-7,.91,red);end();
 }
 fishHead(A,B);
 fishLegs(true);
 if(xixi)for(let i=0;i<5;i++)fin(13-i*8,5-i*4,-.56+i*.26+.11*wind+wave(-.24*i)*(swim?.56:.20)+limp*(.86-.12*i),1.02-.077*i,.86,A);
 else if(wing)featherWing(2,-2,.3-.14*wind-.6*thrust+wave(.34)*(swim?.61:.24)-.38*limp,.79,1.03,A,v==='thunder'?B:pigments.sky);
 else if(!small)fin(26,6,-.99+flank+.19*swim*wave(.24)+.40*wind-.28*thrust+limp*.87,.83,.74,k==='wisp'?B:A);
 else fin(8,10,-.68+.44*swim*wave(.1)+.24*wave(.38)+.34*limp,.61,.63,A);
 if(k==='ling'){for(let i=0;i<3;i++)pearl(-18+18*i,50+abs(i-1)*5-21*limp+.7*(i+1)*breath,.87,pigments.cloud)}
 if(v==='pearl'||v==='drop'||v==='surge'){pearl(11,5,.9,B);pearl(3,20,.54,B)}
 if(v==='anchor'){
  at(25,-13,-.80*wind+.35*thrust+.18*breath+.08*wave(.82)+.24*limp,.91);
  for(let i=0;i<6;i++){
   at(-14-i*14,-7+i*4+sin(i*1.31)*3,1.3+.23*i,.68);
   dot(0,0,9,'#784538',15,3);dot(0,-1,6,bone,12);dot(0,0,4,line,7);end()
  }
  at(-109,55,.26+.5*limp-.35*wind,.93);anchor();end();end();
  at(26,-14,-.22,.86);P('#774133','M-29 -12 L-34 -41 L-6 -26 L20 -66 L22 -29 L45 -41 L24 3 L5 21Z',4.5);P('#ffae4f','M-20 -16 L-30 -35 L-12 -22 L13 -49 L-1 -19 L31 -27 L17 -11 L5 11Z');jewel(0,-1,1.14,aqua);end()
 }
 if(k==='geyu'&&v!=='wave'&&thrust>.02){
  const t=thrust,x=-75+203*t,y=-2+28*sin(t*PI)+5*t;
  ribbon([[-74,-3,18],[-48,20*t,15],[-36+70*t,43*t,19],[x,y,14]],A);
  fin(x+3,y,-2.2*t-.31,.85+.24*t,.81,B)
 }
 if(v==='spray'||v==='foam')plume(60,-45,.59+.09*breath,.92,1.28,B);
 end()
}

// The tail stock acts independently of the jaw and the two pectoral fins.
function whale(){
 const {a:A,b:B,k}=b,{breath,swim,wind,thrust,limp,shock,fold,wave,soft,jaw}=m,calf=k==='calf';
 at(0,-86+4*breath+32*fold-12*shock+6*soft-18*thrust-15*swim,.023*breath-.1*wind-.045*thrust+.06*limp);
 at(-81,-7,-.21+wave(-.2)*(swim?.33:.1)+wind*.73-.26*thrust+.24*limp,1);
 trident(-8,1,wave(-1.21)*(swim?.35:.1)-.2-.24*limp,.98,B);
 P(A[1],'M-13 -16 Q20 -11 52 -34 L41 37 Q13 20 -14 12Z',4);P(A[3],'M-11 -14 Q5 -9 35 -25 L20 -4 L-7 -6Z');end();
 fin(33,6,-1.04+breath*.25+.89*limp,.72,-.66,dark(B));
 at(11,-36,-.21+wave(-.68)*.09-.41*limp);P(A[1],'M-35 7 Q-28 -9 -41 -43 Q-9 -50 27 4Z',4);P(A[3],'M-30 -20 L-38 -40 Q-12 -39 5 -16 L-12 -23 L1 -7Z');end();
 if(jaw>0)D(deep,'M40 -9 L136 -9 Q110 2 117 '+(17+42*jaw)+' L34 18Z',4);
 at(22,12,.05+.05*breath+.45*jaw+.095*thrust-.02*limp);
 P(A[1],'M-44 -20 Q54 -55 127 -15 Q125 26 43 36 Q-26 39 -53 22Z',5);
 P(deep,'M8 6 Q67 -28 127 -16 Q101 14 42 23Z',3.3);P('#e84a58','M21 8 Q58 -3 79 -2 L106 -6 L78 8 L34 18Z');
 if(!calf)for(let i=0;i<8;i++){at(23+12.2*i,18-i*3,-.2,.82);P(cream,'M-6 0 Q-3 -3 -1 -15 L5 1Z',2.6);end()}
 P('#ddf2ee','M-30 9 Q40 39 122 -9 Q89 47 1 31Z');
 for(let i=0;i<6;i++){at(7+i*15,25-i*1.8,0,1);P(A[1],'M-4 -3 Q5 4 9 5 Q1 6 -4 -3');end()}
 end();
 P(A[1],'M-78 -27 C-29 -62 44 -82 99 -55 Q135 -42 150 -15 Q160 -6 149 -1 Q134 2 87 5 C23 9 -11 56 -89 8 Q-79 -1 -78 -27Z',4.8);
 P(A[2],'M-75 -26 Q-13 -59 57 -62 Q118 -62 144 -17 Q61 -32 42 1 L53 -13 Q-15 30 -78 6Z');
 P(A[3],'M-66 -28 Q-14 -52 27 -57 C-26 -42 0 -31 -46 -17 Q-34 -27 -34 -31Z M12 -45 Q94 -78 133 -29 L97 -43 L115 -31 Q75 -48 65 -44Z');
 P(A[4],'M34 -53 Q62 -61 88 -52 L73 -54 L82 -49 L57 -54Z');
 if(!calf){P(B[3],'M4 -31 Q17 -46 38 -45 Q54 -45 52 -33 Q48 -20 34 -30 L42 -30 Q47 -35 38 -38 Q17 -37 9 -27 L-15 -24Z');P(A[4],'M14 -42 Q26 -48 37 -45 L25 -45Z')}
 P('#c1eafa','M-61 12 Q-18 29 47 5 Q72 -7 80 -13 Q92 -5 142 -6 Q90 -2 63 5 Q8 37 -61 12');
 P(A[0],'M-27 11 L-9 4 Q-25 9 -27 -3 Q-37 13 -54 4 Q-46 16 -27 11');
 if(!calf){
 for(let i=0;i<3;i++){at(44+i*12,-14-2*i,-.22);P(A[0],'M-11 -16 L5 -2 L-6 11 L-3 -1Z');P(aqua,'M-9 -14 L3 -2 L-5 8 L-1 -2Z');end()}
 for(let i=0;i<4;i++){at(-4-14*i,-30+i*4,0,1-.13*i);P(A[4],'M0 -9 Q1 0 7 0 Q1 1 0 7 Q-1 1 -7 0 Q-1 0 0 -9');end()}
 P(A[0],'M73 -39 Q97 -23 124 -25 Q114 -9 102 -8 Q84 -8 73 -39');eye(103,-20,.88,saffron,-.1);
 P(gold,'M61 -44 L92 -38 L122 -26 L85 -31Z');P(cream,'M61 -44 L93 -39 L112 -29Z');
 barb(130,-4,-.09+wave(.3)*.11+limp*.25,1.28,A);
 }else eye(98,-25,1.6,aqua,.28);
 fin(46,4,-.91+.19*breath+.27*swim*wave(.2)+.45*wind-.34*thrust+.65*limp,calf?.86:1.34,.97,B,true);end()
}
function anchor(){
 P('#615663','M-8 -42 L8 -42 L7 -23 L24 -26 L25 -13 L6 -12 L8 23 Q23 20 31 5 L21 4 L45 -16 L50 13 L42 6 Q35 32 0 49 Q-33 32 -42 6 L-50 13 L-45 -16 L-21 4 L-30 5 Q-23 21 -7 23 L-6 -12 L-25 -13 L-24 -26 L-7 -23Z',5);
 P('#b2b1be','M-5 -40 L1 -39 L0 40 L-16 29 L-4 27 L-3 -12 L-14 -19 L-22 -18 L-22 -23 L-5 -21Z M10 30 L31 13 L27 24Z M-39 1 L-43 -10 L-29 3 L-35 2 L-23 23Z M31 2 L44 -11 L43 0Z');
 dot(0,-47,13,gold,13,4);dot(0,-47,7,line);jewel(0,-17,.77,aqua);
}
function anchorArm(){
 const {wave,thrust,limp,wind,breath,fold,shock}=m,A=b.a,B=b.b;
 const reach=53+104*thrust-60*wind+27*fold;
 const x=-24+22*wave(.15)-42*wind+32*thrust,y=-137+91*fold+35*thrust-8*breath;
 const u=reach,v=-160+9*breath-16*shock+98*fold+99*thrust+28*wind;
 const d='M-108 -8 C-175 -74 '+(x-44)+' '+(y-54)+' '+u+' '+(v-9)+' L'+u+' '+(v+10)+' C'+(x+48)+' '+(y-13)+' -117 -68 -24 -5 Q-67 7 -108 -8Z';
 D(A[1],d,5);c.save();c.clip(new Path2D(d));
 D(A[2],'M-119 -7 Q-96 -177 '+u+' '+(v-13)+' L'+u+' '+(v+4)+' Q-67 -122 -103 -1Z');
 D(B[3],'M-97 -3 C-95 -62 '+x+' '+(y-19)+' '+u+' '+(v+3)+' L'+u+' '+(v+13)+' L-42 4Z');end();
 for(let i=0;i<5;i++){at(-84+i*1.85,-20-i*11+.8*fold*i*i,.42-.09*i,1-i*.07);pearl(0,0,.78,pigments.honey);end()}
 at(u,v,-.56+.21*breath+.78*thrust-.6*limp,1.12);anchor();end();
 for(let i=0;i<4;i++){
   const t=.25+.15*i,a=1-t,px=-108*a*a*a-525*t*a*a+3*(x-44)*a*t*t+u*t*t*t,py=-8*a*a*a-222*t*a*a+3*(y-54)*a*t*t+(v-9)*t*t*t;
   at(px+9*(1-t),py+13,.88-t+.24*thrust,.85-.09*i);
   P(B[0],'M-19 -26 L2 -26 L14 -14 L18 6 L-2 18 L-22 -4Z',3.5);
   P(B[2],'M-17 -23 L-2 -23 L9 -16 L-4 -13 L-13 0 L-18 -5Z');
   P(B[4],'M-16 -21 L-4 -21 L4 -16 L-8 -16 L-15 -9Z');end()
 }
 at(-77,-15,0,1);P(B[1],'M-52 9 L-56 -10 L-22 -16 L14 -12 L51 -15 L46 10Z',4);P(B[3],'M-52 -8 L-38 -11 L-35 7 L-50 6Z M-28 -13 L4 -10 L-11 -5 L-26 6Z');jewel(16,-4,.94,aqua);end();
}


// The feather tips trail the wrist. Fold rotates the secondaries into the back.
function mantle(x,y,r,s,A,B,far=false,style='eagle'){
 const {breath,wave,swim,wind,thrust,limp,p}=m;
 const q=swim?sin(TAU*p-.51)+.49:breath*.20+.6*wind-.83*thrust;
 const strong=style==='peng'||style==='nine'||style==='sun'||style==='osprey';
 at(x,y,r*(1-limp)+q*.51-.21*limp+(far?.11:0),s*(1-.17*limp),s*(1-.60*limp));
 // Inner vanes and secondaries articulate around the same humerus.
 const length=strong?1.16:1;
 at(-33,-18,-.10+q*.22+.18*limp,length);
 P(A[0],'M13 6 Q-31 27 -78 -5 Q-112 -39 -126 -93 L-33 -58 L-11 -31Z',3);
 for(let i=0;i<6;i++){
 const tip=i/5,al=i<2?A:B,len=(1.18+.28*tip+.12*sin(tip*PI))*(1-.13*limp);
 at(-13-i*5,-5-i*6,-.36+.158*i+.064*wave(-i*.21)+.07*q*(tip-.5),len,.91+.08*i);
 P(al[1],'M5 -4 Q-17 -15 -37 -10 Q-65 -8 -77 -22 Q-66 -5 -51 0 L-61 -3 Q-41 15 -22 11 L-28 14 Q-3 15 5 -4Z',3.1);
 P(al[2],'M2 -4 Q-11 -10 -40 -8 Q-58 -9 -71 -17 Q-63 -5 -29 0 L-40 1 Q-20 7 -7 2Z');
 P(al[3],'M0 -5 Q-16 -12 -38 -8 Q-64 -9 -72 -19 Q-62 -7 -35 -5 L-40 -4Z');
 P(al[4],'M-73 -19 Q-68 -13 -53 -10 Q-64 -9 -73 -19');
 if(strong)P(i%2===0?cream:gold,'M-69 -15 Q-58 -9 -50 -8 L-45 -4 L-56 -6Z');
 end()
 }
 end();
 P(A[0],'M-72 -88 Q-56 -67 -21 -56 Q-6 -43 -2 -33 L15 6 Q-22 22 -50 -1 Q-72 -10 -82 -46 L-62 -40Z',4);
 for(let i=0;i<4;i++)plume(-11-i*5,-4-i*7,-.38+i*.28+q*.04,1+i*.035,1.05,A,true);
 P(A[1],'M6 11 Q-21 16 -33 -2 L-24 0 Q-45 -4 -50 -30 L-45 -28 Q-55 -39 -53 -52 Q-35 -31 -16 -32 L-19 -37 Q15 -21 10 3Z',3);
 P(A[2],'M5 4 Q-21 4 -37 -26 L-29 -19 Q-47 -32 -51 -46 Q-42 -32 -12 -28 Q4 -20 5 4');
 P(A[3],'M1 0 Q-3 -14 -30 -29 Q-45 -33 -49 -43 Q-36 -32 -13 -28 Q2 -21 1 0');
 P(A[4],'M-42 -36 Q-34 -30 -20 -29 Q-28 -27 -42 -36');
 if(strong||b.k==='horn'){
 P(B[3],'M-29 -24 Q-20 -16 -20 -11 L-8 -6 L-12 -17 L-16 -15Z',2.2);
 jewel(0,-9,.68,['sun','nine'].includes(b.k)?red:B[4],-.53);
 }
 if(b.v==='bound'){P(royal,'M-66 -64 Q-23 -47 -13 -21 Q-33 -34 -74 -42Z',3);pearl(-35,-33,.81,pigments.saff)}
 end()
}
function talons(x,y,r,s,A,far=false){
 const {thrust,limp,swim,wind,breath,shock,soft}=m;
 const rake=['horn','osprey','kite','peng'].includes(b.k);
 const l=rake?thrust:thrust*.25,a=swim*.54+limp*(far?-1.33:1.67)-1.14*l;
 at(x+(far?6:-11)*limp+l*(far?24:30),y-11*limp+9*l,r+.38*swim-.15*wind+a+.06*breath+.23*shock,s, s*(1-.33*limp));
 P(A[1],'M-17 -7 Q-18 11 -7 24 L-12 22 L-2 34 L11 23 L9 25 Q24 1 10 -8Z',3);
 P(A[3],'M-11 -6 Q-6 11 2 19 L0 12 L11 14 L11 0Z');P(A[0],'M-8 3 Q-4 14 7 11 L-4 18Z');
 at(-3,25,-.37-.63*swim+.26*wind+.45*limp+.11*l);
 P('#c77535','M-6 -4 L-1 17 L-9 23 L1 23 L4 21 L17 26 L18 20 L8 14 L5 -4Z',3.5);P(saffron,'M0 0 L3 14 L1 19 L6 17 L2 1Z');
 for(let i=0;i<3;i++){at(-5+11*i,19+i*.8,(i-1)*(.43+.47*l)-.29+.20*limp,.86+i*.04);
 P(far?A[1]:cream,'M-4 0 Q4 -5 10 6 Q12 11 9 20 Q7 8 -2 8 L-4 1Z',2.9);end()}
 end();end()
}
function beak(x,y,r,s,k,color=gold){
 const {jaw,limp,thrust,breath}=m,sharp=k==='spear'||k==='sun'||k==='crest',hook=['horn','osprey','peng','kite'].includes(k);
 at(x,y,r,s);
 const opening=jaw*(b.r?.71:.51)+.07*thrust+.025*(1+breath)+.07*limp;
 D(deep,'M-4 -4 L38 -2 Q25 '+(1+opening*21)+' 33 '+(9+opening*27)+' L4 20Z',2.8);
 at(4,9,opening);
 P('#c46632',sharp?'M-5 -4 L54 -4 Q11 18 -4 11Z':'M-5 -5 L34 -5 Q29 15 -4 13Z',3.4);P(bone,'M-2 -1 Q14 8 28 0 L3 2Z');end();
 if(sharp){
 P(color,'M-10 6 L7 -11 L22 -10 L65 5 Q25 11 -10 6Z',3.7);
 P(saffron,'M-5 4 L10 -9 L25 -7 L55 3 Q14 -2 -5 4');P(cream,'M2 0 L9 -9 L29 -5 L12 -5Z');
 }else{
 const q=hook?'M-11 10 Q-5 2 5 -11 Q52 -16 46 23 Q38 8 29 8 L-7 12Z':'M-10 7 Q-1 -12 16 -10 L41 3 L6 10Z';
 P(color,q,4.1);
 if(hook){P('#b85425','M-4 9 Q28 -7 44 17 Q35 5 28 5Z');P(bone,'M-2 1 L9 -9 C35 -12 37 0 41 6 Q24 -6 -2 1');P(cream,'M6 -6 Q17 -11 24 -7 L13 -6Z')}
 else P(bone,'M-4 4 Q7 -14 30 -1 Q11 -4 -4 4');
 }
 dot(10,-3,2.8,line,1.3);end()
}
function birdHead(x,y,r,s,A,B,k,index=0){
 const {wave,swim,wind,thrust,limp,breath,shock,jaw,shut}=m;
 const raptor=['horn','osprey','kite','peng','tri','twin'].includes(k),
 spiky=['sun','crest','twin','tri','spear'].includes(k),white=b.v==='white'||k==='osprey';
 at(x,y,r,s);
 if(spiky||k==='horn'||k==='peng'){
 at(-3,-30,-.6+.07*breath-.16*swim-.26*limp,1);
 for(let i=0;i<3;i++)plume(-7-i*5,4-i*5,.16+.29*i+.09*wave(i+1),.66+.20*i,.88,i===2||k==='twin'?B:A);
 end()
 }
 if(b.v==='star'||b.v==='sun'||b.v==='crown'||k==='sun')crown(8,-27,-.38,k==='sun'?.94:.67,k==='sun'?pigments.saff:B);
 if(b.v==='frost'){horn(1,-25,-1.12,.86,1,B);horn(19,-26,-.67,.82,1,B)}
 const T=white?pigments.cloud:A;
 P(T[1],'M41 -5 Q27 -39 -4 -41 Q-31 -42 -57 -61 Q-55 -39 -40 -31 L-64 -36 Q-54 -12 -36 -14 L-58 -10 Q-43 -1 -28 -4 L-44 6 L-32 4 L-47 29 L-24 20 L-31 38 Q-17 36 -7 29 L-9 42 Q18 38 26 15 L43 7Z',4);
 P(T[2],'M39 -8 Q19 -40 -7 -38 Q-33 -40 -51 -54 Q-44 -32 -25 -27 Q-44 -27 -58 -32 Q-48 -14 -19 -19 L-42 -8 Q-22 5 9 6 L-15 28 L21 17Z');
 P(T[3],'M39 -9 Q8 -27 -14 -26 Q-29 -27 -46 -45 Q-27 -36 -2 -37 Q20 -34 39 -9');
 P(T[4],'M31 -18 Q20 -27 4 -31 L-22 -33 Q8 -35 19 -27Z');
 P(k==='twin'?B[2]:white?T[3]:B[3],'M10 -5 Q8 14 -28 9 L-18 15 L-40 25 L-19 21 L-24 31 Q-11 25 -6 22 L-4 33 Q22 26 23 4Z');
 P(T[0],'M-32 -20 Q-13 -11 -5 -15 L29 -12 L34 -3 Q17 7 2 7 L-24 -2 L-7 -2Z');
 beak(23,0,-.02,k==='spear'?1.2:k==='peng'?1.07:k==='tri'?.78:1,k,b.v==='white'||k==='sparrow'?royal:gold);
 eye(11,-8,raptor?1:1.16,k==='sun'||b.v==='frost'?aqua:saffron,.055);
 P(B[3],'M-24 -26 Q-11 -27 30 -18 L14 -14 Q-14 -15 -24 -26');
 if(k==='horn')horn(13,-30,.22+.71*thrust,1.27,1,pigments.flax);
 if(k==='sun'||b.v==='bound'||b.v==='bone')jewel(22,-25,.65,k==='sun'?red:aqua);
 if(k==='twin'&&index===1)jewel(-13,-2,.42,gold);
 end()
}
function owlHead(x,y,r,s,A,B){
 at(x,y,r,s);
 const rare=b.v==='solar';
 P(A[1],'M0 -56 Q25 -55 74 -78 L71 -44 L99 -55 Q96 -22 68 0 L79 -2 Q65 22 58 26 L66 25 Q41 59 0 72 Q-41 59 -65 25 L-55 26 Q-86 3 -89 -19 L-77 -14 L-97 -50 L-65 -37 L-71 -79 Q-28 -54 0 -56Z',5);
 for(let i of [-1,1]){
 at(0,0,0,i,1);
 P(A[2],'M0 -47 Q33 -45 70 -71 L64 -28 L88 -42 L61 2 L74 -3 L43 33 L0 64Z');
 P(B[3],'M-1 -9 Q20 -32 49 -19 L38 -14 L64 -22 Q49 12 36 16 L46 13 L-1 53Z');
 P(B[1],'M0 -4 Q32 -41 64 -44 L40 -24 Q6 10 2 32Z');
 P(A[0],'M1 -8 Q22 -28 64 -33 Q56 5 21 4 L5 14Z');
 eye(32,-11,1.09,rare?royal:saffron,-.51);
 eye(18,15,.76,rare?saffron:gold,-.37);
 P(B[4],'M0 -9 Q16 -39 70 -39 Q47 -34 0 -9');
 end()
 }
 P(gold,'M-16 25 L0 9 L16 26 L0 45Z',3.5);P(cream,'M-13 25 L0 12 L-5 23 L0 42Z');P(line,'M-11 28 L0 31 L12 26 L0 36Z');
 if(rare){crown(0,-47,0,.94,pigments.honey,red);jewel(0,-29,1.1,red)}
 end()
}
function birdTail(A,B,k){
 const {swim,wind,breath,wave,thrust,limp}=m;
 at(-45,2,-.24+.15*breath-.21*wind+.34*thrust+.20*limp,1);
 if(k==='sun'||k==='peng'||k==='horn'){
 for(let i=0;i<3;i++){
 at(-8,i*3,-.41+i*.24+.13*wave(i*1.21)+limp*(-.12*i+.12),1-i*.09);
 const Q=i===1?A:B;
 P(Q[1],'M9 -8 C-46 -43 -76 28 -142 -5 Q-108 29 -67 18 Q-38 13 -27 13 L-34 21 Q-19 17 9 5Z',4);
 P(Q[2],'M-2 -8 C-29 -27 -95 24 -129 2 Q-101 21 -57 9 L-69 13 Q-43 11 -2 -8');
 P(Q[3],'M-6 -10 Q-35 -19 -85 7 Q-38 -9 -44 -4Z');P(Q[4],'M-128 3 Q-115 10 -95 12 L-111 12Z');
 if(k==='sun')jewel(-86,8,.61,cream,1.5);
 end()
 }
 }else for(let i=0;i<4;i++)plume(-14-i*4,11-i*5,-.7+.22*i+.12*wave(i*.78)+.1*limp,.99+.08*i,1.19,i%2?A:B);
 end()
}
function throat(A,B,k){
 const {wind,thrust,breath,limp}=m;
 at(0,2,0,k==='sparrow'?.92:1,(1+breath*.033)*(k==='peng'||k==='horn'?.81:1));
 P(A[1],'M-80 -25 C-37 -44 25 -65 62 -49 C80 -25 86 24 51 44 Q37 55 15 61 L22 52 Q2 63 -28 57 L-19 53 Q-43 52 -68 32 L-56 36 Q-72 21 -84 20 L-70 11Z',5);
 P(A[2],'M-62 -11 C-13 -45 36 -51 64 -34 Q80 -17 67 9 Q54 44 8 44 L18 36 Q-3 47 -33 40 L-13 34 Q-49 33 -62 -11');
 P(B[2],'M38 -44 Q48 -12 17 8 L31 4 L1 24 L20 22 Q7 38 -22 43 Q2 47 32 39 L22 48 Q68 37 72 -5 L61 -37Z');
 P(B[3],'M48 -30 Q59 -8 35 12 L45 9 L20 32 Q46 23 50 17 L47 23 Q70 8 68 -22Z');
 P(B[4],'M62 -13 Q63 7 51 18 Q69 9 62 -13');
 for(let i=0;i<3;i++){at(12-i*16,22+i*4,.03*i,.41);P(B[4],'M-21 10 Q10 -4 19 -28 Q25 5 -21 10');end()}
 if(k==='peng'||k==='sun'||k==='twin')jewel(48,21,.85,red,.38);
 end()
}
function drawBird(){
 if(b.k==='nine')return phoenix();
 const {a:A,b:B,k,v}=b,{breath,swim,wave,wind,thrust,jaw,recoil,fold,limp,shock,soft}=m;
 const owl=k==='owl',many=k==='tri'||k==='twin',peng=k==='peng',small=['crest','sparrow','spear'].includes(k),soar=swim?sin(TAU*m.p):0;
 const claw=['kite','osprey','horn'].includes(k),lift=swim*11;
 const f=peng?.87:k==='sun'?.91:owl?.86:1;
 const tx=peng?20:k==='sun'?20:owl?-2:0;
 at(tx+5*thrust,(-111-lift+breath*2+8*soar+wind*10-15*shock+thrust*(claw?-6:0)+fold*47+soft*4)*f,
 -.14*wind+.08*thrust-.24*shock+.07*limp,f,f*(peng?.83:1));
 const wingAngle={crest:-.07,sun:.36,sparrow:-.31,osprey:.61,horn:.18,kite:-.19,tri:.07,twin:.34,spear:.08,peng:-.24,owl:-.42}[k];
 const swing=(many?.84:1)*(small?.71:1),span=owl?.94:peng?1.16:k==='kite'?.76:k==='sparrow'?.57:swing;
 if(owl||peng||k==='sun'||k==='osprey'){
 at(owl?23:5,-7,0,-1,1);mantle(0,-15,owl?-.33:peng?.30:.61,span*.83,dark(A),B,true,k);end()
 }else mantle(2,-23,(many?.25:k==='horn'?.57:k==='kite'?.25:k==='sparrow'?.64:1.02)+.11*breath,span*.84,dark(A),dark(B),true,k);
 birdTail(A,B,k);
 talons(28,36,-.26,claw?1.12:.87,dark(A),true);
 throat(A,B,k);
 talons(-9,38,-.08,claw?1.22:.98,A);
 if(owl){
 at(23,-26,.1,.92);owlHead(4+27*thrust,-22+38*limp+.27*breath,-.1*wind+.31*limp,1,A,B);end()
 }else{
 const heads=many?(k==='tri'?3:2):1;
 for(let i=0;i<heads;i++){
 const hi=i===heads-1;
 let u=many?i==0?12:i===1&&heads===3?74:38:k==='horn'?74:peng?77:k==='sun'?52:46;
 const dy=many?(i===0?-119:i===1&&heads===3?-67:2):(k==='sun'?-62:peng?-21:k==='kite'?-49:k==='osprey'?-67:-32);
 const nx=u+(k==='spear'?9:0)+26*thrust-(claw?9:17)*wind+wave(.25+i)*3+(many?(i===0?28:i===1?35:15):14)*limp-6*shock;
 const ny=dy+5*breath+(claw?5:19)*thrust-18*wind+wave(.7+i)*2+((many?i===0?-37:i===1&&heads===3?-9:15:11)-dy)*fold+5*recoil;
 const cc=many?i===0?B:A:A,dd=many?i===0?A:B:B;
 const d='M12 -20 Q'+(nx-42)+' '+(ny+29)+' '+(nx-17)+' '+(ny-22)+' L'+(nx+13)+' '+ny+' Q'+(nx+21)+' '+(ny+42)+' 56 4';
 D(cc[1],d,4.6);D(dd[3],'M39 -2 Q'+(nx+1)+' '+(ny+14)+' '+(nx+10)+' '+(ny-2)+' Q'+(nx+7)+' '+(ny+28)+' 55 4');
 birdHead(nx,ny,-.12*wind+.20*thrust+.07*wave(1+i*.67)+.45*limp+(k==='osprey'?.09:many?(i===0?-.26:i===1?.13:.22):peng?-.14:0),heads===1?(k==='horn'||k==='osprey'?1.12:peng?1.14:k==='sparrow'?.86:1):.82,cc,dd,k,i);
 }
 }
 mantle(many?-34:-22,-3,wingAngle,span,A,B,false,k);end()
}


function phoenix(){
 const {a:A,b:B}=b,{wave,breath,swim,wind,thrust,jaw,shock,limp,fold,soft}=m;
 at(2,-90+6*breath+26*fold-13*shock+4*soft+.18*thrust,0,.87);
 // Arched neck fan laid out from roots at the shoulder, left four and right four.
 const fan=[];
 for(let side of [-1,1])for(let i=0;i<4;i++){
 let reach=(1-.36*thrust),j=side*(1+i),k=wave(j*.61),q=(i+1)/4;
 const x=side*(43+32*i)*reach+thrust*(77+11*i)+k*(3+4*swim)+.12*wind*side*i*26+limp*side*(20+4*i),
 y=(-185+12*i+7*i*i)*(1-.79*fold)+7*k+28*wind+thrust*(40-5*i+23*side)+sin(i/4*PI)*8*breath-shock*13;
 const start=side*(20+i*9);
 const d='M'+(start-16)+' -26 Q'+(6+x*.3)+' '+(y*.62)+' '+(x-12)+' '+(y-4)+' L'+(x+12)+' '+(y-5)+' Q'+(16+x*.47)+' '+(y*.60)+' '+(start+18)+' -11Z';
 D(A[0],d,4);c.save();c.clip(new Path2D(d));
 D(A[2],'M'+start+' -20 Q'+(x*.47)+' '+(y*.48)+' '+x+' '+(y-3)+' L'+(x+23)+' '+y+' L'+start+' -20');end();
 fan.push([x,y,.13*k+.10*i*side+.36*limp,side,i])
 }
 for(let [x,y,r,side,i] of fan){
 at(x,y,r+thrust*side*.13,side*.53,.53);P(A[1],'M-43 -43 Q-12 -25 10 -28 L32 -38 L30 0 L10 34 L-14 44 L-15 27 L-35 20 L-24 11 L-46 5 L-34 -6Z',6);
 P(A[3],'M-39 -34 Q-24 -24 -14 -23 L13 -23 L27 -32 L20 -12 L-8 -12Z');
 P(cream,'M-18 5 Q4 17 20 7 L15 15 L-10 31 L-8 20Z');
 eye(8,-2,1.22,saffron);beak(21,7,.11,.82,'crest');end()
 }
 for(let side of [-1,1]){
 at(0,0,0,side,1);
 for(let i=0;i<4;i++){
 const aa=-.45-i*.29+.32*limp-.12*wind+.13*wave(.4*i);
 plume(-4,8,aa,1.81-.11*i,1.61,A,true);
 at(-4,8,aa);jewel(-86+6*i,-7,.58,saffron,1.75);end()
 }
 end()
 }
 P(A[0],'M0 -119 Q-68 -99 -69 -38 Q-67 26 0 75 Q58 32 69 -38 Q62 -104 0 -119Z',5);
 for(let i of [-1,1]){
 at(0,0,0,i,1);
 mantle(-40,-5,-.47-.30*thrust+.05*wave(i),.82,A,pigments.ice);
 for(let j=0;j<3;j++)plume(-1,38-j*17,.04+j*.08,.84,1.03,j===1?B:A);
 end()
 }
 at(thrust*37,-70+13*wind+36*thrust+34*fold+.7*breath,.12*thrust+.11*limp);
 P(A[0],'M-52 -7 Q-42 -51 0 -48 Q42 -51 52 -7 L42 41 L24 20 L0 50 L-26 20 L-42 41Z',4.5);
 P('#be7259','M-37 -18 Q-18 -38 0 -17 Q22 -38 37 -18 Q32 16 0 37 Q-32 16 -37 -18Z',4.3);
 P(cream,'M-33 -12 Q-17 -27 -4 -9 L3 -6 Q15 -26 29 -18 Q24 8 8 27 L-7 28 Q-28 13 -33 -12');
 for(let h of [-1,1]){at(0,0,0,h,1);eye(16,-3,.67,red,-.36);end()}
 P('#9b2b39','M-7 19 L0 15 L9 19 L0 22Z');
 at(0,-27,0,1.74,1.4);crown(0,0,0,1,pigments.honey,red);end();
 jewel(0,-23,.74,red);
 jewel(0,59,1.25,aqua);
 end();end()
}


// Smooth variable-width spine. Fore and aft body waves move out of phase.
function ribbon(pts,A,skin='snake'){
 const rec=[],u=pts.length;
 for(let i=0;i<u-1;i++)for(let j=0;j<8;j++){
  const t=j/8,f=pts[max(0,i-1)],a=pts[i],z=pts[i+1],s=pts[min(u-1,i+2)];
  rec.push(a.map((x,k)=>x+.5*t*(z[k]-f[k]+t*(2*f[k]-5*x+4*z[k]-s[k]+t*(3*x-3*z[k]+s[k]-f[k])))));
 }
 rec.push(pts[u-1]);
 const S=rec.map(([x,y,w],i)=>{const a=rec[max(i-1,0)],z=rec[min(rec.length-1,i+1)],r=atan2(z[1]-a[1],z[0]-a[0]);return {x,y,w,r,dx:-sin(r)*w,dy:cos(r)*w}});
 function section(l,h,fill,stroke=0,first=0,last=S.length){
 const node=new Path2D();for(let i=first;i<last;i++){const n=S[i];node[i===first?'moveTo':'lineTo'](n.x+l*n.dx,n.y+l*n.dy)}
 for(let i=last-1;i>=first;i--){const n=S[i];node.lineTo(n.x+h*n.dx,n.y+h*n.dy)}node.closePath();paint(node,fill,stroke)
 }
 section(-1,1,A[1],4.5);section(-.96,.26,A[2]);section(-.91,-.64,A[3]);section(-.84,-.73,A[4],0,6,16);
 section(.69,.93,skin==='armor'?A[0]:skin==='ba'?bone:skin==='eel'?saffron:A[3]);
 for(let i=10;i<S.length-3;i+=skin==='ba'?7:5){
 const {x,y,r,w}=S[i];at(x,y,r,w/23);
 if(skin==='ba'){P('#933144','M-13 -6 L-4 -18 L13 -12 L16 -2 L5 8 L-6 8Z',1.8);P(royal,'M-9 -5 L-3 -15 L11 -11 L-1 -10 L-6 3Z')}
 else if(skin==='eel'){P(aqua,'M-10 -7 L3 -4 L9 -11 L5 3 L0 -1Z');dot(9,1,2,cream)}
 else{P(A[1],'M-12 -11 L7 -19 L-2 -9 L10 -11 L2 6 L-2 -3 L-12 0 L-5 -9Z');P(A[3],'M-8 -12 L4 -18 L-2 -12 L8 -12 L0 -6 L-6 -6 L-3 -10Z');if(i%2===0)P(A[4],'M-8 -12 L4 -18 L-2 -13Z')}
 end()
 }
 return S
}
function serpentHead(x,y,r,s,A,B,k){
 const {v}=b,{jaw,thrust,wind,limp,breath,swim}=m;
 const ba=k==='ba',eel=k==='eel',suan=k==='suan',mouth=.08+.74*jaw+.13*thrust+.03*breath;
 at(x,y,r,s*(eel?1.24:1),s);
 if(k==='ming'||k==='dark'||ba||suan){
 horn(-18,-26,-.69,v==='sickle'?1.39:.77,-1,ba||v==='sickle'?pigments.flax:B);
 horn(6,-24,-.24,v==='sickle'?1.18:.54,1,ba||v==='sickle'?pigments.flax:B)
 }
 D(deep,'M-7 10 L44 1 Q15 '+(18+19*mouth)+' 31 '+(22+30*mouth)+' L-19 25Z',3);
 if(!limp&&!suan&&!ba&&k!=='eel'&&b.kind!=='crawl'&&!(k==='long'&&thrust>.1)){
 const l=38+24*breath+25*thrust-20*wind,d=2*breath+6*m.wave(.66,3),y=13+mouth*11;
 at(37,y,-.09-.12*thrust);D(red,'M-22 -3 Q-7 2 '+l+' '+d+' l11 -7 l-4 9 l6 5 l-16 -4 L-22 2Z',1.4);end()
 }
 at(0,15,mouth);
 P(A[1],'M-34 -11 Q-6 -1 27 -6 L61 -7 Q64 20 25 21 Q-25 22 -34 -11Z',4);
 P(cream,'M-19 5 Q9 14 56 -4 Q58 14 26 16 Q-8 16 -19 5');
 if(!suan)P(tusk,'M24 4 L31 -10 L36 1 L42 -7 L46 1Z',2.6);end();
 P(A[1],'M-44 5 Q-55 -9 -37 -17 L-45 -24 Q-20 -44 10 -37 Q40 -29 47 -13 L58 -16 Q73 -7 64 7 Q12 8 4 16 L-41 29 L-26 16Z',4.3);
 P(A[2],'M-41 1 L-25 -16 L-38 -24 Q-4 -45 17 -30 Q39 -18 45 -9 L51 -10 L63 -6 Q50 -1 19 -7 L-4 10 L-32 17 L-18 4Z');
 P(A[3],'M-35 -23 Q5 -45 42 -10 L19 -17 L26 -10 L-2 -22 L-22 -14Z');
 P(A[4],'M-34 -23 Q-13 -36 11 -30 L2 -28 Q-20 -28 -23 -22Z');
 P(B[3],'M-23 -11 L-8 -6 L-37 1 L-17 -2 L-23 5 L2 -7Z');
 P(line,'M-15 -23 L2 -18 Q25 -13 40 -11 Q29 8 7 3 Q-10 -3 -15 -23Z');
 eye(18,-7,1.09,ba?red:v==='lamp'?aqua:saffron,.12);
 dot(55,-5,2.8,line,1.9);
 if(suan){eye(-13,-19,.6,gold,-.06);eye(-22,0,.65,gold);beak(40,1,-.1,.73,'crest')}
 else P(tusk,'M39 8 L50 7 L46 25Z M17 9 L28 9 L22 19Z',2.5);
 if(ba){crown(-6,-31,-.23,.62,pigments.flax,red);P(B[1],'M-38 -13 L-9 -26 L20 -21 L-9 -17 L-33 -5Z',2);jewel(-16,-18,.81,red)}
 if(v==='cloud'||v==='dart'||v==='shriek'||v==='bone'||v==='fire')plume(-4,-18,.29-.11*wind,.92,.83,B);
 if(v==='tide'||v==='bronze'||v==='sickle'){
 P(B[0],'M-14 -36 L-29 -10 L-23 9 L-47 24 L-53 -9 L-39 -32Z',3.4);
 P(B[3],'M-19 -32 L-31 -10 L-32 7 L-49 -5 L-38 -29Z');jewel(-38,-6,.82,red)
 }
 if(eel){barb(46,23,-.29-.13*breath,.87,B);at(8,-37,-.12-.08*breath-.23*wind,.94);P(B[2],'M-4 5 C-23 -64 53 -75 58 -29 L52 -24 C41 -64 -15 -45 4 3Z',3);pearl(55,-18,1.38,B);dot(53,-20,5,cream);end()}
 end()
}
function serpent(){
 const {a:A,b:B,k,v}=b,{swim,wind,thrust,breath,wave,fold,shock,limp,soft}=m;
 const ba=k==='ba',fei=k==='fei',suan=k==='suan',ming=k==='ming',spike=k==='long',coil=v==='coil',eel=k==='eel',wig=7+21*swim;
 if(ba){
 at(0,-31+soft*5,0,.99);
 const drift=5+13*swim,sw=wave(-1.31)*drift;
 ribbon([[-157+sw,-68+14*wave(.45),1],[-119-sin(m.t)*swim*23,-22,14],[-53+sw,-55,30],[87-sw,-56,34],[124-sw,-27,29],[69+sw,-3,28],[-87+sw,-3,28],[-106,-44,29],[-53,-71,31]],A,'ba');
 const x=56+67*thrust-47*wind+4*breath+swim*14*wave(.42),y=-131+68*fold-12*shock+46*thrust+18*wind+6*breath;
 at(x-30,y+24,-.37+.32*wind,1);
 for(let i=0;i<5;i++)plume(-3,i*9,-.12*i+.11*breath+i*.07*wind,1.12+.41*wind,1.26,B);
 end();
 ribbon([[-50,-70,33],[-65-12*wind+(29*thrust+12*breath),-104+32*fold,38],[x-49,y+4,34],[x,y,37]],A,'ba');
 serpentHead(x,y,-.24*wind+.15*thrust+.065*breath+.18*limp,1.36,B,pigments.honey,k);
 end();return
 }
 const up=fei||ming||suan,tx=v==='sickle'?-96:v==='coil'?-133:-161;
 const ly=up?-79:eel?-73:-48;
 const x=78+(spike?-5:59)*thrust-47*wind-26*shock+.12*wig*breath,y=ly+(spike?-7:-18)+4*breath-(up||eel?-11:spike?51:14)*thrust-19*wind+((spike?-47:-39)-ly+(spike?7:18))*fold;
 const pts=[];
 for(let i=0;i<6;i++){
 const r=i/6,baseX=tx+(x-31-tx)*r,alt=wave(i*.9,1)*wig*.61+sin(4*r-.2)*wig*.43;
 const yy=ly+((i===0?-61:i===1?2:i===2?15:i===3?-5:-23)+alt)*(1-fold)+(i<2?-9:8)*wind;
 pts.push([baseX+9*wave(.5*i)*r+(k==='long'&&i<2?thrust*(i===0?89:47):0),yy*(1-fold)+(-27-12*(i%2))*fold,[1,11,16,19,22,24][i]*(k==='long'&&i<2?1-.96*thrust:1)]);
 }
 pts.push([x-24,y+4,26],[x,y,23]);
 if(coil)ribbon([[-131,-8,2],[-88,-23,17],[7,-28,23],[46,-16,14],[-28,-14,13],[-81,-25,17]],A);
 if(eel||v==='dart'||v==='bone')fin(pts[1][0],pts[1][1],.25*breath-.12,.75,.73,B);
 if(up)for(let i=0;i<2;i++)fin(pts[4][0]+i*24,pts[4][1]-6,.47+.31*i+.23*swim*wave(i*.84)-.46*limp,.98-i*.13,1.34,dark(B));
 if(fei)for(let i=0;i<3;i++)pincer(pts[i+3][0]+12,pts[i+3][1]+6,.38*wave(i*1.97)-.43+limp*.94,.85,dark(B));
 if(spike||v==='sickle'||v==='coil'){
 for(let i=1;i<6;i++)horn(pts[i][0],pts[i][1]-10,-.66+.06*wave(i*.95)-.53*limp,.46+.086*i,-1,B)
 }
 const r=ribbon(pts,A,eel?'eel':'snake');
 if(k==='long'&&thrust>.01){
  const cast=thrust,fade=smooth(cast*2);
  const q=ribbon([[pts[2][0],pts[2][1],14*fade],[-65+98*cast,-34+6*wind,18*fade],[-120+253*cast,-40+17*cast,11*fade],[-139+351*cast,-70-19*cast,1]],A);
  for(let i=11;i<23;i+=4){const z=q[i];horn(z.x,z.y,z.r-.4,.42*fade,-1,B)}
 }
 if(v==='coil'){
  for(let i=0;i<3;i++){const z=r[19+i*6];at(z.x,z.y,z.r,.94);P(B[2],'M-3 -20 L4 -15 L0 -11 L7 9 L-8 0 L-3 -8Z');end()}
 }
 if(up)for(let i=0;i<2;i++){
 const j=24+i*10;let a=r[j];if(suan||ming)featherWing(a.x,a.y,.15+.25*i+(.11+.31*swim)*wave(i*.63)-.59*limp+.15*wind,.51,i===0?.73:.62,B,A);
 else fin(a.x,a.y,.45+.27*i+(.14+.37*swim)*wave(i*.62)-.7*limp,.77,1.18,B)
 }
 if(fei)for(let i=0;i<3;i++)pincer(pts[i+3][0],pts[i+3][1]+8,.47*wave(i*1.98+PI)+.18+.96*limp,.88,B);
 serpentHead(x,y,-.22*wind+.08*thrust+.13*limp+.04*breath,1.12,A,B,k);
}
function scalePlate(x,y,r,s,A,tall){
 at(x,y,r,s);P(A[0],'M-28 4 Q-36 -18 -10 -31 L13 -52 L29 -11 L10 21 L-20 20Z',4);
 P(A[2],'M-26 0 L-22 -13 L6 -29 L13 -42 L21 -13 L2 14 L-14 10Z');
 P(A[3],'M-25 0 L-21 -14 L6 -29 L13 -42 L8 -21 L-14 -8Z');P(A[4],'M-22 -11 L10 -33 L-2 -18Z');
 if(tall)jewel(5,-9,.73,red);end()
}
function padLeg(x,y,i,s,A,far){
 const {swim,fold,limp,breath,wind,thrust,shock,soft}=m;
 let r=(m.t/TAU+.5*i)%1,f=r<.5?1-4*r:-1+4*(r-.5),raise=swim*max(0,-sin(TAU*r));
 let dx=swim*39*f+i*1.5+(x>0?48*thrust:0)+15*limp,dy=-raise*27-(x>0?19*thrust:0);
 const px=x+dx,py=-12+dy-(far?6:0),bend=(x<0?-14:15)*(1+limp),cx=x+bend+dx*.37,cy=(y+py)/2-3;
 D(A[0],'M'+(x-21)+' '+y+' Q'+(cx-26)+' '+cy+' '+(px-16)+' '+py+' L'+(px+15)+' '+py+' Q'+(cx+15)+' '+cy+' '+(x+20)+' '+y+'Z',5);
 D(A[2],'M'+(x-16)+' '+y+' Q'+(cx-21)+' '+cy+' '+(px-11)+' '+(py-8)+' L'+(px+6)+' '+(py-7)+' Q'+(cx+6)+' '+cy+' '+(x+11)+' '+y+'Z');
 // The elbow plate bridges the lower bone, overlapping the torso on the near side.
 if(!far){
  const angle=-atan2(dx,max(10,py-y))*.65;
  at(x,y-3,angle,s,1-.23*fold);
  P(A[1],'M-26 -12 Q-35 2 -21 18 L-15 34 L5 42 Q4 27 19 19 Q28 8 25 -8 L14 -19 L14 -11 Q0 -25 -17 -22 L-6 -14Z',3.7);
  P(A[2],'M-25 -3 Q-29 9 -14 23 L-16 13 L0 34 Q-3 13 15 9 L10 18 Q28 1 16 -9 Q3 -19 -10 -20 L-3 -10 L-16 -12Z');
  P(A[3],'M-20 -7 Q-17 -9 -6 -12 L-11 -18 Q8 -13 13 -1 Q0 -10 -8 -5 L-17 10Z');
  P(A[4],'M-16 -8 L-6 -12 L-10 -7 L-4 -6 L-16 -5Z');
  end();
 }
 at(px,py,-.3*raise,s);P(A[1],'M-20 0 Q-8 -20 15 -8 L23 8 L-22 7Z',4);
 for(let i=0;i<3;i++){at(13*i-13,2,-.26);P(far?A[3]:cream,'M-6 5 Q-8 -13 4 -6 L11 8Z',2.7);end()}
 end();
 if(!far&&b.k==='chi')scalePlate(cx,cy-18,-.37,.71,A,true);
}
function beast(){
 const {a:A,b:B,k,v}=b,{swim,wind,thrust,breath,wave,fold,limp,shock,soft}=m;
 const bug=k==='bug',chi=k==='chi',n=bug?3:2,yy=-87+fold*42+9*wind-12*shock+3*breath+soft*3;
 for(let far of [1,0]){
 for(let i=0;i<n;i++)padLeg((i/(n-1)-.5)*117-16+far*15,yy+14,(i+far)%2,chi?1.07:bug?.76:.9,far?dark(A):A,far);
 if(!far)break;
 at(-17,yy,.06*wind+.05*thrust+.08*limp);
 if(!bug&&v!=='short'){
 const tailLift=limp*26;
 ribbon([[-145,-53+tailLift+13*wave(.04),2],[-120,-52+tailLift+23*wave(1),9],[-93,-8+8*wave(2),18],[-58,6,24]],A,'armor');
 }
 if(!bug&&!chi)fin(5,-27,.7+.34*swim*wave(.68)-.42*limp,.83,1.22,B);
 P(A[1],'M-109 -2 Q-94 -76 -16 -70 Q74 -78 88 -19 Q108 27 53 34 Q-13 53 -61 32 L-82 41 L-80 25Z',5);
 P(A[2],'M-101 -7 Q-88 -65 -10 -67 Q69 -80 86 -18 L66 9 L-52 14 L-76 6Z');
 P(A[3],'M-95 -22 Q-33 -89 42 -54 Q-4 -60 -27 -33 L-44 -40Z');P(B[2],'M-73 17 Q-8 43 58 9 L49 34 Q3 39 -73 17');
 if(chi||bug){
 for(let i=0;i<4;i++)scalePlate(-80+41*i,-20-15*sin(PI*i/4)-4*wave(.81*i)*(1+swim),-.52+.11*wave(i)+.2*wind,chi?1.22:1.03,chi?B:A,i===3&&chi);
 if(bug)for(let i=0;i<3;i++)scaleRow(21-29*i,-3,0,.88,B,2);
 if(chi){P(A[0],'M-11 2 L4 -32 L43 -48 L49 -36 L73 -57 L82 -33 L54 9 L22 26Z',4);
 P(A[2],'M-3 3 L14 -28 L37 -40 L24 -17 L64 -38 L44 -9 L54 -12 L21 18Z');
 P(A[3],'M-1 3 L16 -27 L30 -33 L16 -17 L21 -11 L41 -20 L30 -7 L11 3Z');jewel(22,1,.85,gold)}
 }
 if(k==='hua'){
 P(A[0],'M-2 -13 Q11 -43 33 -53 L24 -65 L62 -59 L82 -35 L52 -2 L18 3 L29 -9 Z');
 P(A[3],'M14 -31 Q35 -47 52 -36 L35 -32 L49 -24 L25 -19 L27 -25Z');
 scaleRow(-22,-4,.13,1.19,A,4);P(B[3],'M-13 -23 Q1 -35 38 -36 L11 -25 L30 -28 L11 -16 Q2 -13 -2 0 Q-4 -12 13 -23Z');featherWing(14,-14,.31+.21*swim*wave(.21)-.38*limp,.64,.87,B,A);if(v==='short')scalePlate(-63,1,-.64,.91,B,true)}
 const hx=93+26*thrust-25*wind+9*limp+wave(-.48)*3,hy=-24-17*wind+8*thrust+13*fold+5*breath;
 if(bug){
 at(hx,hy,.15*breath+.12*thrust);
 P(A[1],'M-47 -3 Q-26 -55 9 -45 Q53 -40 61 2 L66 22 L22 25 L-31 18Z',5);P(A[2],'M-41 -4 Q-18 -58 18 -37 Q41 -28 45 -4 L14 12Z');
 horn(-21,-30,-.46,.73,1,B);horn(6,-41,.56,.86,1,B);
 eye(15,-8,1.34,gold);beak(29,4,.21,.86,'crest');
 if(v==='bone'){jewel(-11,-26,.92,cream);
 P(B[3],'M-29 -32 Q-13 -47 6 -47 L21 -35 L3 -41 L-5 -35 L-29 -19Z',2)}
 end()
 }else{
 serpentHead(hx,hy,.13*limp-.12*wind,1.05,A,B,chi?'dark':'ming');
 if(chi){at(hx+53,hy-1,.17,1);P('#944c42','M-19 -6 Q-13 -23 13 -19 Q28 -13 18 9 L-4 10Z',4);P('#e48b64','M-15 -8 Q-8 -21 13 -17 L4 -12 L-6 -13Z');dot(-5,-4,4,line,7);dot(11,-6,4,line,7);end();horn(hx-29,hy-12,-.69,1.43,1,pigments.flax)}
 }
 end()
 }
}

// Registration marks refer to the idle head and the attacking joint at phase .60.
for(const d of Object.values(book)){
 const {k,v,m:spec}=d;
 if(d.kind==='coil'&&k!=='ba'){
 const y=['suan','ming','fei','eel'].includes(k)?-98:-67;
 spec.head=[94,y];spec.hit=[k==='long'?205:207,k==='long'?-80:y+(y<-80?15:-9)]
 }
 if(d.kind==='fish'){
 const s=['geyu','zhu','ranyi'].includes(k)?-93:-78;
 spec.head=[87,s-13];spec.hit=[k==='heluo'?147:k==='geyu'||k==='ranyi'?161:151,s];
 }
 if(d.kind==='crawl')spec.hit=k==='chi'?[167,-37]:k==='bug'?[171,-95]:[161,-112];
 if(d.kind==='wing'){
   if(k==='nine'){spec.hit=[188,-91]}
   if(k==='twin'||k==='tri'){spec.head=[33,-236];spec.hit=[k==='twin'?116:146,k==='twin'?-74:-133]}
   if(k==='owl'){spec.head=[23,-130];spec.hit=[48,-110]}
   if(k==='osprey'||k==='kite'){spec.hit=[122,-55]}
   if(k==='horn'){spec.hit=[172,-96]}
   if(k==='peng'){spec.hit=[186,-96]}
   if(k==='sun'){spec.hit=[167,-103]}
 }
 if(d.id==='ql_arm')spec.stride=0.001;
}
function draw(ctx,id,action='idle',p=0,weight=1){
 let def=book[id];if(!def)throw Error('tide: '+id);
 c=ctx;b=def;m=phase(action,p,weight);c.save();c.lineJoin='round';c.lineCap='round';
 try{
 switch(b.kind){
 case 'fish':drawFish();break;case 'whale':whale();break;case 'arm':anchorArm();break;
 case 'wing':drawBird();break;case 'coil':serpent();break;case 'crawl':beast();break;
 }
 }finally{c.restore()}
}
khRigBank.tide={draw,meta};
})();
;
