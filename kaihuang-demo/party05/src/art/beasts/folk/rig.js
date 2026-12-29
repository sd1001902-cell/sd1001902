/* 开荒·人物与神怪动作原画。脚点原点，右向；武器、手、肘、肩、头、布料、髋膝踝分层。 */
(() => {
'use strict';
const ink='#20182b',deep='#151324',cream='#fff2ce',white='#fffdf4',fire='#ffbf55',tau=Math.PI*2,
 {sin,cos,atan2,hypot,max,min,abs,sqrt}=Math, cache=new Map(),meta=Object.create(null),cast=Object.create(null);
let g;
function path(d){let p=cache.get(d);if(!p){p=new Path2D(d);cache.set(d,p)}return p}
function D(d,f,o=ink,w=4.6){let p=path(d);if(f){g.fillStyle=f;g.fill(p)}if(o&&w){g.lineWidth=w;g.strokeStyle=o;g.stroke(p)}}
const F=(d,f)=>D(d,f,null),L=(d,f=ink,w=3)=>D(d,null,f,w);
function E(x,y,w,h,f,o=ink,n=4,r=0){g.beginPath();g.ellipse(x,y,w,h,r,0,tau);if(f){g.fillStyle=f;g.fill()}if(o&&n){g.lineWidth=n;g.strokeStyle=o;g.stroke()}}
function at(x,y,a=0,w=1,h=w){g.save();g.translate(x,y);if(a)g.rotate(a);g.scale(w,h)}
const end=()=>g.restore();
function seg(x,y,X,Y,w,c,o=ink,k=4.5){g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);if(o){g.strokeStyle=o;g.lineWidth=w+k*2;g.stroke()}g.strokeStyle=c;g.lineWidth=w;g.stroke()}
function beam(x,y,X,Y,wei,c){seg(x,y,X,Y,wei,c[0]);seg(x-1,y-1,X-1,Y-1,wei*.45,c[2],null)}
const smooth=t=>(t=max(0,min(1,t)),t*t*(3-2*t)),S=(p,a,b)=>smooth((p-a)/(b-a)),mix=(a,b,t)=>a+(b-a)*t;
const colors={
 coal:'18172a 303044 535670 898aa6 c3cadc',iron:'1d203b 383d60 595f88 899ac5 d2e1f7',mist:'273553 476389 7198b5 aac9d5 ebffff',
 night:'14152b 1f2b4f 324567 526c95 8eabd1',steel:'342943 655b73 9698b6 c8d3e2 fff8ea',
 bronze:'4c2731 87503a bc7a43 e8ad60 ffe293',gold:'653432 a35633 e59943 ffcb67 fff3be',
 earth:'35202c 613132 99553b c4804d f6b06a',bark:'2e1a27 4e2b30 734434 a56240 d99658',
 clay:'4c2330 8c3936 be5232 f0783a ffa44e',blood:'39132b 6a1932 ab2639 d9463b ff7847',
 red:'55122b 9f1d32 da343c ff6142 ffad56',flame:'8f152b d33422 f96623 ffa129 ffe462',
 wine:'30172e 58213e 8c2c55 c14264 ed7478',rose:'531b38 92274c d7446a f16c87 ffa3a4',
 lilac:'312040 543476 8957ae b880da f4c2ef',plum:'201731 392149 66367b 8c509e ca81e0',
 moss:'1c2431 264938 497045 88ab55 c4e883',jade:'112635 124846 157266 46b596 96f2bc',
 teal:'152037 153857 17657c 2b9baf 7ed8d5',ice:'233262 27608b 3b9bc6 79e3f5 d3ffff',
 blue:'182747 283d7c 315da6 4695e0 9ecaff',aqua:'093742 086e75 0db6b3 53f1df defff4',
 cloud:'55405a 89778a baa19b e1c4a2 fff1cd',sand:'643039 985040 b77147 de9f67 ffce87',
 skin:'752f3b a45142 d88255 f3b171 ffdb9f',pale:'934750 c57366 e4957f ffc591 ffe7bd',
 ghost:'392047 79507a af8db7 dbbcdb ffe7da',dusk:'2a2644 414376 5f81a3 8bc4d7 d7ffff'
};
for(let k in colors)colors[k]=colors[k].split(' ').map(v=>'#'+v);
const {gold:G,steel:M,bronze:B,iron:I,coal:K,aqua:A,red:R,flame:H,ice:C,cloud:U,bark:W}=colors;
function jewel(x,y,w,a,t=G){at(x,y,0,w/10);D('M0-15L12 0 0 15-12 0Z',t[3],ink,2.9);D('M0-10L8 0 0 11-8 0Z',a[2],ink,1.4);F('M0-9L-7 0 0-2 4-5Z',a[4]);F('M7 0L0 10 0 2Z',a[0]);end()}
function keel(x,y,r,p,bezel=G){at(x,y,0,r/18);E(0,0,19,19,bezel[2],ink,3);E(0,0,14,14,p[0],ink,2);F('M-14-1Q-9-19 5-12Q15-7 13 5Q-3 18-14-1',p[2]);F('M-10 0Q-8-13 3-11L0-5Z',p[4]);E(-6,-7,3,2,white,null);L('M-15-10Q-10-18 0-18',bezel[4],2);end()}
function lay(d,p,s,l,h,w=4.5){D(d,p[2],ink,w);if(s)F(s,p[0]);if(l)F(l,p[3]);if(h)F(h,p[4]);L(d,ink,w)}
// 武将的刃口、法师的法器、兽类獠牙均有独立的光面。
function fang(x,y,a,sc,h=1,P=U){at(x,y,a,sc,sc*h);lay('M-14 3Q-11-13 0-47Q0-20 12 0Q3 11-14 3Z',P,'M2-23L12 0Q5 8 1 5Z','M0-43L-3-5-12 0Z',null,3.4);end()}

function add(id,kind,body,accent,trim,skin,face,weapon,side,detail,type,attack,motion='',s=1){
 const v=cast[id]={id,kind,c:colors[body],a:colors[accent],t:colors[trim],f:colors[skin],face,weapon,side,detail,type,attack,motion,s};
 const mage=kind==='mage'||kind==='wraith',monkey=kind==='ape',tank=kind==='brute',rider=kind==='horse',stone=kind==='garg',serp=kind==='serpent',dragon=kind==='lion';
 const ranged=+(motion.includes('r')||['wand','staff','bow','glass','bless','brew','stone','log','mirror'].includes(weapon)),fly=+(motion.includes('f')||kind==='wraith'||stone),heavy=+(motion.includes('h')||tank);
 const j=(Object.keys(cast).length*13)%11, mv=fly?1.14:heavy?1.02:monkey?.69:rider?.68:mage?.93:.77;
 meta[id]={type,attack,idle:+((mage?2.7:heavy?2.55:rider?1.9:2.15)+j*.054).toFixed(2),move:+(mv+j*.014).toFixed(2),death:+((fly?1.44:heavy?1.36:mage?1.19:1.01)+j*.021).toFixed(2),fly,ranged,stride:fly?.95:serp?.79:rider?.71:monkey||tank?.55:mage?.51:.73,head:[13,-205],hit:[146,-134]};
 if(!v.c||!v.a||!v.t||!v.f)throw Error(id);
}
add('robber','man','bark','teal','bronze','sand','wrap','saber','fist','satchel','覆面盗匪','劈砍');
add('xbow','man','earth','blood','bronze','skin','bun','bow','brace','bolts','山寨弩手','劲射');
add('zealot','man','plum','lilac','bronze','ghost','hood','knife','book','cult','星袍狂信者','祭刃');
add('acolyte','mage','night','ice','steel','pale','hood','staff','orb','star','引星术士','星火');
add('hpriest','mage','plum','lilac','gold','pale','priest','wand','book','ritual','星骸大祭司','星火');
add('hook','man','bark','red','gold','sand','pirate','hook','fist','corsair','独眼铁钩客','飞钩','hr',1.13);
add('badger','brute','earth','red','gold','clay','zhuyan','punch','fist','shackle','白鬃赤足神猿','横臂','h');
add('golem','brute','iron','ice','gold','night','star','smash','fist','core','陨星石傀儡','星骸震荡','h');
add('zaochi','man','bark','red','bronze','clay','fang','spear','round','tribe','巨牙戈手','刺戈');
add('xingxing','ape','earth','sand','bronze','sand','white','punch','fist','mane','白耳山猿','扑爪');
add('yonghe','ape','bronze','red','gold','clay','angry','punch','fist','roar','赤目金猿','惊吼','r');
add('youyan','ape','plum','wine','bronze','wine','bat','punch','fist','veil','幽山怪猿','抓挠');
add('jufu','ape','bark','earth','bronze','sand','tiger','stone','fist','scarf','虎纹猿','掷石');
add('xg_youyan','ape','wine','lilac','steel','rose','bat','stone','fist','ring','黑水幽猿','掷石');
add('shuzao','man','night','teal','bronze','clay','fang','spear','round','plate','山口戍卒','盾撞');
add('toujufu','ape','bark','clay','bronze','sand','tiger','stone','fist','sling','负石山猿','投石');
add('jiaxing','ape','earth','mist','steel','sand','white','smash','fist','mail','披甲猿','捶击');
add('e_shukui','man','blood','clay','gold','clay','fangking','spear','kite','crown','凿齿戍魁','盾冲','h',1.18);
add('tq_jufu','ape','earth','moss','bronze','sand','tiger','log','fist','leaf','林中巨猿','掷木');
add('tq_cong','mage','night','teal','steel','ghost','hood','wand','orb','hood','沉渊巫祝','逆流咒');
add('tq_chen','mage','jade','aqua','gold','dusk','reef','staff','chain','reef','覆面沉祝','渊咒','fh',1.06);
add('tq_xing','mage','blood','rose','gold','pale','umbrella','knife','orb','petal','血伞腥祝','血咒','rf',1.04);
add('tq_chao','mage','blue','ice','gold','dusk','wave','bless','orb','moon','踏浪潮祝','潮咒','rf',1.06);
add('tq_panzu','man','coal','clay','bronze','skin','wrap','saber','fist','belt','蒙面叛卒','横刀');
add('tq_panshe','man','earth','red','bronze','skin','band','bow','brace','bolts','红巾弩手','连射');
add('tq_qinwei','man','blood','clay','gold','skin','visor','saber','round','lamellar','赤甲亲卫','斩击');
add('tq_tongtou','man','earth','red','bronze','sand','bronze','spear','round','scale','铜首长枪兵','长矛');
add('tq_fuyue','man','earth','flame','bronze','sand','band','axe','round','pelt','部族钺兵','大钺');
add('tq_zhurong','lion','red','flame','gold','clay','flame','punch','fist','pyre','双龙火帝','火鞭','hr');
add('tq_ge','man','iron','red','gold','sand','marshal','halberd','round','flag','负旗烬甲将','断戟','h',1.23);
add('tq_chiyou','man','bronze','aqua','gold','bark','ox','axe','axe','war','六臂铜首战神','兵主斩','h',1.37);
add('tq_gonggong','serpent','teal','aqua','gold','night','flood','trident','fist','tide','赤髯水神','怒首','h',1.25);
add('nt_gargoyle','garg','jade','aqua','mist','teal','onyx','punch','fist','spire','石翼恶魔','裂岩翼','h');
add('nt_count','mage','coal','blood','gold','ghost','lord','claw','claw','blood','血族伯爵','血蔷薇','rf',1.10);
add('nt_witch','wraith','plum','lilac','gold','ghost','mirror','claw','claw','mirror','镜后女巫','碎镜','r',1.07);
add('nt_rider','horse','coal','aqua','gold','night','none','great','rein','ghost','无头骑士','折马斩','h');
add('nt_siren','wraith','night','ice','steel','dusk','veil','claw','claw','echo','三身唱诗妖','失声回音','r');
add('nt_king','man','iron','plum','gold','coal','king','great','orb','royal','窃星王座','王权裁断','h',1.22);
add('nt_twin','garg','iron','lilac','steel','plum','onyx','punch','fist','twin','紫晶石翼','俯冲');
add('nt_head','helm','coal','aqua','steel','night','mask','none','none','visor','落首之盔','撞击','f');
add('nt_guard','man','coal','aqua','gold','night','mask','great','kite','thorn','黑盔铁卫','盾锋','h',1.15);
add('nt_choir','wraith','blue','ice','steel','dusk','veil','bless','book','choir','幽灵修女','无声祷词','r');
add('nt_inspector','man','bronze','flame','gold','skin','band','mace','round','tickets','巡关铜甲','断路斩','h',1.11);
add('nt_crossbow','man','night','red','steel','skin','visor','bow','brace','bolts','城塔弩兵','穿甲弩矢');
add('nt_tamer','man','earth','steel','bronze','sand','bun','whip','fist','pelt','兽皮鞭师','驯兽鞭','h',1.10);
add('nt_stalker','man','bark','moss','bronze','sand','hood','bow','brace','net','猎网斥候','猎网夹击');
add('nt_taxman','mage','plum','gold','bronze','skin','cleric','wand','book','ledger','王庭税吏','追缴印记');
add('nt_bruiser','man','coal','teal','bronze','sand','band','saber','fist','chain','当铺刀客','横刀','h',1.08);
add('nt_vintner','mage','moss','wine','gold','pale','priest','brew','orb','wine','血酒炼金师','血酒泼溅');
add('nt_noble','man','wine','rose','gold','pale','lord','rapier','rose','petal','蔷薇贵胄','蔷薇剑舞');
add('nt_duelist','man','plum','rose','steel','pale','duel','rapier','fist','duel','面具剑客','决斗突刺');
add('nt_mirrorer','mage','night','ice','steel','pale','duel','glass','orb','craft','水银镜匠','镜光');
add('nt_reflector','man','iron','ice','steel','night','mask','great','broken','mirror','碎镜骑士','碎镜盾击','h',1.14);
add('nt_copy','mage','teal','ice','steel','dusk','hood','glass','orb','shard','镜面幻身','折射');
add('nt_drill','man','earth','red','gold','sand','marshal','saber','round','lamellar','重甲教官','训诫斩','h',1.14);
add('nt_cavalry','horse','iron','blood','gold','night','mask','spear','rein','cavalry','王庭骑枪手','骑枪突进');
add('nt_fallen','man','iron','plum','steel','dusk','skull','saber','broken','tattered','不死军士','亡者挥斩');
add('nt_sister','wraith','night','teal','steel','dusk','veil','bless','orb','rest','低歌修女','安息祷言','r');
add('nt_reviver','wraith','plum','ice','steel','dusk','veil','staff','claw','spirit','引魂修女','招魂','r');
add('nt_sentinel','man','iron','blood','gold','night','guard','halberd','kite','thorn','王宫执戟卫','禁卫盾墙','h',1.18);
add('nt_shade','man','coal','plum','steel','ghost','wrap','knife','knife','veil','影刃暗哨','穿影');
add('nt_chaplain','mage','plum','wine','gold','pale','priest','staff','book','chalice','宫廷主祭','圣裁');
add('nt_vault','man','bronze','lilac','gold','night','guard','axe','round','vault','鎏金库卫','斩金','h',1.14);
add('nt_image','wraith','iron','lilac','steel','ghost','mirror','claw','claw','mirror','银镜化身','碎镜','r',1.07);
add('nt_star_guard','man','night','lilac','gold','night','mask','great','kite','star','窃星影卫','护星','h',1.14);
add('nt_rider_foot','man','coal','aqua','gold','night','none','great','fist','ghost','无头步战','断魂斩','h',1.14);
for(const [src,state] of [['nt_gargoyle','stone'],['nt_gargoyle','broken'],['nt_twin','stone']]){
 const k=src+'_'+state;cast[k]={...cast[src],id:k,state};meta[k]={...meta[src],type:state==='stone'?'石化守像':'破损石像鬼'};
}


// 姿态控制。在世界空间解膝、肘的折角，落脚相位独立于身体起伏。
function pose(v,act,p){
 const x=act==='move',a=act==='attack'?p:0,d=act==='death'?p:0,m=meta[v.id],t=p*tau;
 const breath=x?cos(2*t):act==='idle'?sin(t):0;
 return {p,t,x,a,d,m,breath,sway:act==='idle'?sin(t+.65):x?sin(t):.605,
  blink:d>.32||((act==='idle'||x)&&abs(p-(.73+v.id.length%3*.046))<.019),
  recoil:S(d,0,.20)*(1-S(d,.20,.60)),fall:S(d,.20,.81),bend:S(d,.12,.54),settle:S(d,.73,1),dead:S(d,.29,.85),
  rebound:S(d,.70,.81)*(1-S(d,.81,.98)),prep:S(a,.025,.43)*(1-S(a,.43,.59)),push:S(a,.425,.60)*(1-S(a,.63,.98)),
  drag:S(a,.54,.72)*(1-S(a,.72,1)),release:S(a,.53,.61)*(1-S(a,.63,.94)),lift:S(a,.06,.28)*(1-S(a,.35,.64)),
  wave:x?sin(t):0,trail:sin(t-.6),swing:sin(t+.25),flying:m.fly};
}
function step(z,which,span,height,offset=.0){
 if(!z.x)return [0,0,0];
 let q=(z.p+.5*which+offset)%1,u=q*2-1;
 return (u<=0?[span*(-1-2*u),0,0]:[span*(2*smooth(u)-1),-height*sin(u*Math.PI),.42*sin(u*tau)]).map(v=>v*z.x)
}
function elbow(x,y,X,Y,l,m,side){
 let dx=X-x,dy=Y-y,h=max(.01,hypot(dx,dy)),k=(l*l-m*m+h*h)/(2*h),r=sqrt(max(0,l*l-k*k))*side;
 if(h<abs(l-m))k=h*.5;
 return [x+(dx*k-dy*r)/h,y+(dy*k+dx*r)/h]
}
function along(x,y,X,Y,w){at(x,y,atan2(y-Y,x-X)+Math.PI/2,w,max(.4,hypot(X-x,Y-y)/50))}
function plate(p,a,t,detail,raised=1){
 if(raised>1)fang(-28,-14,-.78,.67,1.1,t);
 lay('M-40 7L-45-3Q-30-35 3-32Q29-29 35-4L25 20Q-14 8-36 24Z',p,'M-41-1Q-13-17 31-6L25 20Q-9 11-36 23Z','M-41-1Q-27-34 7-30L19-24Q-10-27-41-1','M-34-11Q-18-30 6-27Q-17-22-34-11',4.3);
 D('M-39 7Q-15-10 33-1L30 7Q-10 1-36 16Z',t[2],ink,2.5);
 F('M-34 8Q-13-5 22 0Q-7 1-34 11',t[4]);
 if(raised>1){jewel(-3,-9,8.4,a,t);L('M-27-3L-17-15M10-17L20-10',t[3],2.5)}
 else E(-26,-6,4,4,t[3],ink,1.9);
}
function arm(v,x,y,X,Y,side,armor=true){
 const {c,a,t,detail}=v,P=side?c:K,elite=v.s>=1.1;
 const [j,k]=elbow(x,y,X,Y,44*v.s,48*v.s,X<x-8?-1:1);
 along(x,y,j,k,v.s);lay('M-18-8Q0-23 18-6L20 48Q3 67-19 47Z',P,'M-16-5L-3 13L-8 10Q-8 34 17 41L19 52L-19 49Z','M1 4L14 0L16 32Z');end();
 along(j,k,X,Y,v.s);
 lay('M-20-3Q-8-13 20-6L16 46Q-4 57-15 49L-22 10Z',elite?c:W,'M-21 4L-11-6L-4 39L15 37L16 46L-15 49Z','M0-5L10-7L13 33Z');
 D('M-19 5L18-4L19 6L-18 16Z',t[2],ink,2.7);F('M-13 6L16-2L8 3L-6 8Z',t[4]);
 D('M-17 33L16 25L17 38L-16 46Z',elite?t[3]:a[2],ink,2.5);end();
 at(x,y,.1,v.s);if(armor)plate(c,a,t,detail,elite?2:1);
 else {lay('M-30-6Q-16-26 5-22L23-13L25 6Q-2 7-24 28Z',a,'M-29-8L-12 15L-24 28Z','M-27-4Q-16-24 5-21L19-14Q-8-20-27-4');L('M-22 18Q-12 3 24 0',t[3],3)}end()
}
function glove(x,y,p,t=G,s=1){
 at(x,y,.16,s);lay('M-14-12Q1-19 18-13Q26 2 15 14L-7 16L-20 5Z',p,'M-20-5L-7 6L18 4L13 15L-11 16L-19 7Z','M-9-10L6-14L12-10L-9-6Z',null,3.8);
 D('M-14-10Q-7-22 6-18Q17-11 6-3L-7 1L-15 0',p[2],ink,3.2);F('M-10-11Q-3-18 8-14L-7-7Z',p[4]);L('M-5 3L-3 12M6 1L8 10',ink,2.2);end()
}
function leg(v,hipX,hipY,footX,footY,turn,near,boot=true,mass=1){
 let {c,a,t}=v;const p=near?c:K;
 let [jx,jy]=elbow(hipX,hipY,footX,footY-18,43,42.5,-1);
 const w=v.s*mass;
 along(hipX,hipY,jx,jy,w);
 lay('M-21 0Q0-17 19-6L23 13L18 54L-18 55L-25 32Z',p,'M-22-2L-9 16L-14 34L3 24L-6 45L20 38L17 54L-17 56L-25 32Z','M-2 14L17 8L17 19Z');end();
 along(jx,jy,footX,footY-14,w);
 lay('M-18 0L19 2L16 52L-15 52L-21 21Z',boot?W:p,'M-17 0L-5 5L-8 28L15 40L13 52L-14 52L-21 18Z','M8 12L17 16L12 37Z');
 if(boot){D('M-20 3L5-13L21-2L18 17L4 24L-20 13Z',c[2],ink,3.4);F('M-19 3L5-10L15-4L3-5L-16 7Z',c[4]);L('M-14 12L4 18L15 14',t[2],3);D('M-17 30L17 26L16 35L-16 40Z',t[2],ink,2.7)}
 end();at(footX,footY-13,turn,w,1);
 lay('M-17-8L12-12L22-3Q40 0 36 12L-19 12Z',boot?W:p,'M-17-6L-2-5L2 5L34 4L36 12L-19 12Z','M8-6Q23-7 28 1L15-1Z',null,3.8);
 if(!boot)L('M15 10Q17 4 14 1M25 10L24 5',ink,2.8);end()
}
function cloak(v,z,mag=1){
 const {a,c,t}=v;let q=mag>1?c:a;
 at(-3,-66,.065*z.breath+.14*z.wave+.15*z.lift-.34*z.fall,mag*(1-.62*z.fall),mag*(1-.46*z.fall));
 lay('M-25-9Q-57 16-57 53Q-77 99-105 109Q-83 119-57 109L-63 118Q-33 110-24 125Q8 111 38 125L32 113L66 119Q42 82 35 9L17-13Z',q,
 'M-31 12Q-29 63-65 108L-45 100L-52 111L-24 125Q7 112 37 125L32 113L64 119Q35 77 26 19Z',
 'M-37 10Q-48 79-90 104Q-60 92-55 79L-60 95Q-35 69-37 10');
 L('M-93 108L-51 99L-53 108Q-32 103-23 116Q4 100 40 116L32 105L56 111',t[3],3);end()
}
function humanTorso(v,z){
 const {a,c,t,detail}=v;const heavy=v.s>=1.10||v.kind==='horse',mail=heavy||['scale','plate','lamellar','pelt','tribe','tattered'].includes(detail);
 lay('M-36-77L-65-61L-44-20L-44 23L-6 34L19 18L52 27L43-8L55-62L19-83Z',c,
 'M-56-57L-45-21L-44 23L-6 34L19 18L38 24L34 16L27-8L-21-16L-30-36L4-23L-12-64Z',
 'M-36-67L37-67L22-36L14-55L-13-47Z','M-25-60L11-65L-6-58Z');
 if(mail){
   D('M-44-64L-12-76L14-58L39-75L53-62L40-37L11-20L-29-34Z',c[1],ink,4);
   F('M-42-63L-13-72L13-54L39-72L50-60L16-36L4-38Z',c[3]);
   F('M-40-62L-15-68L-4-61L-15-64Z',c[4]);
   D('M-38-54L10-33L44-56L43-47L11-24L-35-44Z',t[2],ink,3);
   F('M-31-49L9-32L-2-34Z',t[4]);
   D('M-34-10L-49 23L-21 30L-10 7L6 40L34 30L25 3L47 21L53 10L35-12Z',c[2],ink,4);
   L('M-39 17L-25 21L-10-3L10 31L26 26L14 2M27-1L43 13',t[3],3.5);
   if(heavy)jewel(13,-42,12,a,t);else keel(12,-43,8,a,t);
 }else{
   D('M-41-62L-29-74L43-20L38-8Z',W[3],ink,3.4);D('M-32-27L39-69L42-57L-27-12Z',a[2],ink,3.2);
   if(detail==='chain')for(let i=0;i<5;i++)E(-22+i*12,-27-i*7,9,5,null,M[3],3.5,-.56);
 }
 D('M-43-16Q4-9 44-20L47-5Q9 5-42-1Z',W[1],ink,3.4);
 D('M-5-16L20-18L22 0L-3 0Z',t[2],ink,3);D('M1-12L13-13L14-5L1-5Z',a[1],ink,2.5);F('M-4-14L4-16L0-4Z',t[4]);
 if(detail==='satchel'||detail==='belt'){at(-45,4,.1);D('M-15-12L16-9L18 15L-14 18Z',W[2]);D('M-18-14L17-13L16-1L0 7L-17 0Z',W[3],ink,3);E(-1,-1,3.5,4,G[3],ink,2);end()}
 if(detail==='tribe'||detail==='pelt')for(let i=0;i<5;i++)fang(-22+14*i,-61+sin(i*.7)*9,Math.PI,.42,1.13);
 if(!heavy||detail==='lamellar'){
  D('M-41-83Q-19-67 45-73L41-61L10-48L-23-56Z',a[2],ink,4);F('M-28-74Q7-64 34-69L-3-62Z',a[4]);
 }
}


// 眼睑与视线相互独立。头盔遮住面部时露出发光的瞳缝。
function eyes(z,p,masked=false,beautiful=false){
 for(let j=0;j<2;j++){
  at(j?38:4,j?-1:1,j?-.08:.045,j?-.76:1,1);
  if(z.blink)L('M-12-2Q0 6 12 1',ink,3.6);
  else {
   D('M-14-5Q-6-8 12 0Q-3 16-14-5Z',masked?p[3]:white,ink,3.2);
   if(masked)F('M-8-5L9 0L-3 3Z',p[4]);
   else {E(1,1,5,5.1,p[0],ink,1.3);E(2,2,2.45,3.3,ink,null);E(0,-1,1.85,1.85,white,null)}
   F(beautiful?'M-20-12Q-17-5-9-8L13 0Q-11-4-14-1Z':'M-18-14Q-4-14 14-2Q0-5-13-7Z',ink);
  }
  end()
 }
}
function plume(p,t,z){
 at(-5,-49,.2*z.wave+.08*z.sway-.2*z.prep,1,1-z.fall*.6);
 lay('M7 5Q20-43-37-44Q-66-43-94-11L-71-18L-82-3Q-52-31-25-24Q-11-17-10 4Z',p,'M-87-17Q-26-54 2-11L6 5L-7 5Q-17-36-50-19L-80-4L-69-18Z','M-74-24Q-45-51-13-36Q-38-43-74-24Z');
 D('M-14-7L5-12L10 4L-10 11Z',t[3],ink,3);end()
}
function crown(v,z,high=false){
 const {c,a,t,face}=v;let tall=high?1.2:1;
 at(0,-28,.018,1,tall);
 let base=face==='reef'?a:face==='mirror'?G:t;
 lay('M-55-44L-23-25L-26-48L-5-31L10-66L26-32L49-50L43-25L63-42L51-3L19 6L-39 1Z',base,
 'M-51-40L-26-14L-17-16L10-59L17-17L26-27L42-23L61-39L51-4L19 6L-39 1Z',
 'M-50-38L-39-5L-19-9L-9-28L11-60L-5-31L-23-43L-21-17Z',
 'M-49-36L-41-13L-40-23ZM7-51L-12-19L-11-27Z',4.5);
 D('M-42-12Q-3-22 48-11L51-2Q1-10-40 2Z',t[2],ink,3.5);
 F('M-39-11Q-10-19 29-12L-10-11L-37-7Z',t[4]);jewel(12,-13,12,high?R:a,t);end()
}
function oxhorn(x,y,q,t){
 at(x,y,.21*q,q,1);
 lay('M-4 17C26 11 53-19 47-68C36-40 24-27-3-20L-14-6Z',t,
 'M-2 14Q45 3 47-60Q38-18-8-9Z','M-3-17Q28-26 43-55Q35-18 4-11Z',
 'M16-25L41-49L23-26Z');
 D('M-11-20L3-25L13 9L-1 18L-17-2Z',t[3],ink,4);F('M-11-19L3-21L6-13L-6-8Z',t[4]);end()
}
function helm(v,z){
 const {c,t,a,face,detail}=v,ox=face==='ox',royal=face==='king',P=ox?G:c;
 if(face==='guard'||face==='marshal')plume(a,t,z);
 if(royal||ox||face==='flood'){
  for(let q of [-1,1]){at(q*35,-20,0,q,1);
   D('M-5 4L44-32L30-5L46-10L26 13L34 18L3 27Z',a[2],ink,4);
   F('M4 0L38-26L15 2L34-4L7 11Z',a[4]);end()}
 }
 if(ox){oxhorn(-37,-22,-1,G);oxhorn(34,-27,1,G)}
 lay('M-51-24Q-43-58-11-55L11-68L44-44L53-17L49 23L20 48L-30 38L-52 16Z',P,
 'M-50-27L-27-23L20-14L51-25L48 22L20 48L-31 35L-50 14Z',
 'M-44-31L-9-50L10-59L20-22L12-31L-8-40Z','M-31-41L7-59L-5-46Z');
 D('M-28-18L15-5L49-20L45 12L20 25L-15 14Z',deep,ink,4);
 if(!z.blink){
   let glint=royal?H:a;
   F('M-18-10L10-2L9 7L-7 4ZM27-3L43-12L39 2L28 7Z',glint[3]);
   F('M-14-8L6-2L-2 0ZM29-2L40-8L34-1Z',glint[4])
 }
 at(0,(face==='mask'?6:3)*z.push+1.3*z.breath-2*z.prep,0,1,1-.18*z.fall);
 D('M-36-14L-12 10L17 19L41 8L48-12L45 20L20 45L-19 32Z',P[2],ink,4);
 F('M-28-5L-11 16L15 24L19 41L-16 30Z',P[1]);
 L('M-7 17L1 29M10 21L15 36M26 22L24 35M36 16L33 29',ink,3.5);
 end();
 D('M-26-29L-52-44L-46-7L-34 5L-39 22L-18 16L-13 4Z',P[2],ink,4);
 F('M-45-39L-29-25L-21-3L-43-19Z',P[4]);
 if(ox||royal||face==='flood'){
   if(face==='flood'){
    D('M16 16Q-9 4-32 16L-59 10Q-51 33-20 30L-30 38L0 32L-6 54L32 35L54 41L45 28L71 23L44 9Z',R[2],ink,4);
    F('M-43 19Q-22 25 13 14L-5 28L22 20L4 41L0 29L-17 33L-12 25Z',H[3]);
   }
   if(royal)crown(v,z,true);else jewel(11,-31,14,ox?R:a,t)
 }else {
   D('M-13-47L11-62L24-48L18-6L7-17Z',P[2],ink,3.8);
   F('M-8-47L9-56L12-18Z',P[4]);if(detail==='star'||detail==='vault')jewel(11,-38,12,a,t)
 }
}

// 阵营与个体识别。发饰、兵符、肩灯和冠翎随头身各自摆动。
function detailHead(v,z){
 const {id,face,detail:d,c,a,t}=v;
 if(face==='mask'||face==='guard'){
  if(id==='nt_reflector'){L('M-28-32L-18-27L-22-18L-12-9M-34-32L-18-27L-15-38',C[3],3)}
  if(id==='nt_star_guard'||id==='nt_sentinel'||id==='nt_vault'){
   if(id==='nt_vault'){for(const q of [-1,1])fang(34*q,-45,q*.52,.67,1.05,t)}
   else{
    at(-16,-52,-.42+.21*z.sway,1,.95-.54*z.fall);
    lay('M-7 8Q-18-31-73-39L-58-21L-78-25Q-49-15-39 5L-27-3L-13 12Z',a,'M-68-33L-11 4L-19 9L-52-8L-44-8L-75-24L-48-17Z','M-60-37L-21-25L-14-14Z',null,3.7);end()
   }
  }
 }
 if(d==='petal'||d==='ritual'||d==='wine'||d==='craft'){
  at(-39,-19,.13*z.sway,.9);
  for(let i=0;i<5;i++){at(0,0,i*tau/5);D('M-1 1Q-18-9-6-21Q12-22 0 2Z',a[3],ink,2.8);F('M-4-6Q-14-16-6-18Z',a[4]);end()}keel(0,0,7,a,t);
  end()
 }
 if(id==='nt_witch'||id==='nt_image'||id==='tq_chao'||id==='tq_chen'){
  for(let q of [-1,1]){at(q*53,-4,q*(.14+.09*z.sway),q,1);D('M-16 10Q-6 36-23 51Q1 47 6 29L12 40Q30 9 8-9Z',a[1],ink,4);
   F('M-7 17L9 1Q18 19 12 30L8 19L1 31Z',a[3]);jewel(1,-3,8,a,t);end()}
 }
 if(id==='hook'||id==='nt_drill'||id==='nt_tamer'||id==='nt_stalker'){
  L('M28-12L24 1L12 14',v.f[0],3);L('M25-5L31-3M17 6L23 8',v.f[3],1.8)
 }
 if(id==='nt_noble'||id==='nt_count'||id==='nt_duelist'){
  at(-24,-3,0,1,.86);D('M0-8L-41-19Q-31 9-2 14Z',v.f[2],ink,3);F('M-5-2L-32-13Q-13 4-6 6Z',v.f[0]);E(-16,11,5,9,null,t[3],3.8);end()
 }
 if(id==='nt_taxman'||id==='nt_inspector'){
  at(2,-35,-.12);
  D('M-39 0L-42-15L-32-27L34-22L46 4L29 22L15 0L-29 16Z',c[2],ink,4);
  L('M-34-9L31-11',t[3],5);jewel(7,-7,10,a,t);end()
 }
 if(face==='wrap'||face==='hood'&&d!=='cult'){
  if(id==='nt_shade'){for(let i=0;i<3;i++)fang(-37,-6+i*13,-1.22,.42,1.1,t)}
  if(id==='robber'||id==='tq_panzu'||id==='nt_stalker'){
   at(-41,-2,.09*z.sway+.15*z.wave,1-.49*z.fall,.85);
   D('M5 0Q-16-15-29-5L-65-25L-55-11L-73-12Q-55 1-27 5L-61 20L-38 26L2 11Z',a[2],ink,3.5);
   F('M-53-10L-27-1L-15-5L-25 2Z',a[4]);end()
  }
 }
 if(d==='echo'||d==='spirit'||d==='rest'||d==='choir'){
  if(d==='spirit'){at(-26,-38,-.22);D('M-19 0L-51-43L-20-28L-23-48L0-26L14 5Z',a[2]);F('M-16-18L-36-32L-19-6Z',a[4]);end()}
  if(d==='choir'||d==='rest'){D('M-18 14L25 19L46 12L43 40L18 55L-18 37Z',c[1],ink,3.2);L('M-8 21L25 28L40 19',d==='choir'?t[3]:a[3],3);if(d==='rest')jewel(19,36,8,a,t)}
  if(d==='echo'){L('M-8 11L-4 23M5 12L7 19M38 8L34 20',A[3],2.6)}
 }
 if(d==='tribe'||d==='plate'||d==='crown'){
  for(let i=0;i<2;i++){at(-26,-15,.12*i);D('M1 20Q-14-5-48-9Q-23 14-31 37Z',c[1]);F('M-13 14L-34-2L-20 19Z',a[3]);end()}
 }
}
function detailBody(v,z){
 const {id,face,detail:d,c,a,t}=v;
 if(d==='wine'||d==='ledger'||d==='tickets'||d==='satchel'||d==='belt'){
  at(-33,0,.17*z.sway-.21*z.wave,.9);
  if(d==='wine'){for(let j=0;j<2;j++){at(10*j,8+j*13,j*.25-.11);D('M0-4L-1-10H10V-3Q25 17 7 24Q-12 23 0-4Z',a[2],ink,3);L('M0 7L4 3',a[4],3);end()}}
  if(d==='satchel'||d==='belt'){L('M0 0Q-1 21 23 30',t[3],4);keel(22,26,8,c,t)}
  if(d==='ledger'||d==='tickets'){D('M-10-11L13-10L18 33L-10 29Z',U[3],ink,3);L('M-4-4L9-2M-4 4L9 6M-3 12L6 14',R[2],3)}
  end()
 }
 if(d==='red'||d==='corsair'||d==='scarf'||d==='pelt'){
  at(25,0,.13*z.wave,1,.96-.3*z.fall);
  D('M-10 0L13 1L28 31L15 29L19 52L-6 28Z',a[2],ink,3.5);F('M-3 2L10 4L18 22Z',a[4]);end()
 }
 if(d==='star'||d==='ritual'||d==='spirit'||d==='petal'||d==='echo'||d==='chalice'){
  at(7,40+.7*z.sway,.05*z.wave,.75,.67);
  if(d==='echo')L('M-20 1Q-16-14-11 1T0 1T11 1T22 1',C[3],3);
  else jewel(0,0,d==='ritual'?17:11,d==='chalice'?R:a,t);end()
 }
 if(d==='blood'||d==='royal'){
  at(6,-34,.16*z.sway);D('M-12-5L-39-15L-30 14L-6 7L20 41L17 10L39 21L38-12L11-4Z',a[2],ink,4);
  F('M-33-10L-17 1L-30 9ZM35-8L13 0L34 14Z',a[4]);jewel(0,0,10,R,t);end()
 }
}


function head(v,z){
 const {face:f,c,a,t,detail:d,f:s}=v,ench=['veil','reef','wave','mirror'].includes(f),
  lady=['veil','mirror','wave','reef','priest','cleric','umbrella','duel'].includes(f)||v.kind==='mage'&&f!=='lord',
  tusk=f==='fang'||f==='fangking',hair=ench?c:(f==='lord'?K:lady?colors.plum:W);
 if(f==='none'){
   at(1,39,0,1,1);
   lay('M-20 3Q-39-22-19-52Q-22-30-11-32Q-4-50-14-74Q10-63 8-29Q25-43 17-58Q47-19 22 3Z',A,'M-19 0Q-28-17-10-32Q-13-24-7-20L6-43L9-20L22-36L19 2Z','M-16-1Q-17-14-11-17L-7-10Q10-20 4-36Q19-21 12 0Z');
   E(0,2,32,9,c[0],t[3],5);end();return
 }
 if(['mask','king','ox','flood','guard'].includes(f)){helm(v,z);return}
 if(lady||ench){
  at(-8,-10,.08*z.sway-.25*z.fall,1,1-.33*z.fall);
  lay('M-50-12Q-37-72 18-50Q54-42 53 12L57 54L68 85L24 69L-10 80L-53 102L-45 78L-76 83L-62 57L-79 64Q-54 35-50-12Z',hair,
  'M-23-18L26-10L55 42L67 81L14 67L-15 75L-51 99L-40 67L-70 81Q-32 33-23-18Z','M-48-6L-27-18Q-45 41-64 53L-49 20Z');end();
 }
 if(f==='bun'||f==='band'){at(-29,-57,-.18);E(0,-4,29,22,hair[2],ink,4);F('M-23-7Q-14-27 11-18Q-12-14-23-7',hair[4]);D('M-17 3L17 1L23 15L-22 14Z',a[2],ink,3.5);end()}
 let fs=f==='skull'?U:s;
 lay('M-42-11Q-35-49 9-46Q42-47 47-17L48 1L54 10L48 14L46 27Q30 47 6 43L-25 31L-40 12Z',fs,
 'M-40-14L-12-14L-17 11Q4 36 43 28L25 43L6 44L-31 31Z',
 'M-21-32L31-40L43-14L18-18L-14 10L-23-5Z','M-11 5Q-3 12 11 8L-3 13ZM24-11L32-14L30-3Z');
 E(-35,8,12,15,fs[2],ink,3.4);F('M-41 12Q-46 1-38 0L-32 9L-37 6Z',fs[0]);if(lady||tusk||f==='pirate')E(-37,24,5,9,null,t[3],4.5);
 if(f==='skull'||ench){F('M-24-18L14-7L51-17L43 11L21 5L12 13L-14 8Z',c[0])}
 eyes(z,ench?A:(f==='lord'||tusk||f==='skull'?R:a),ench||f==='skull',lady);
 F('M24 4L30 14L21 13Z',fs[1]);
 if(f==='pirate'){E(3,1,13,10,ink,ink,3);L('M-31-11L5-1L38-32',ink,6)}
 if(f==='wrap'||f==='hood'&&!lady||f==='duel'||d==='net'){
  lay('M-32 2L3 14L34 4L51 11L44 39L7 48L-31 34Z',c,'M-28 16L29 23L42 15L44 38L6 47L-26 33Z','M-15 11L3 14L34 6L37 14L5 20Z');L('M-21 27L8 35L32 26',a[2],3)
 }else if(tusk||f==='lord'||f==='skull'){
  D('M-2 19L28 23L45 17Q31 43 5 32Z',ink,ink,2.8);F('M6 22L28 25L40 20L34 27L12 28Z',cream);
  for(let i=0;i<2;i++)fang(i?41:4,tusk?31:25,tusk?(i?.24:-.2):Math.PI,tusk?.49:.27,tusk?1.36:1.1)
 }else if(['bun','marshal','band','pirate','bronze'].includes(f)){
  D('M-27 11L-6 24L14 15L42 16L46 27L54 25L36 41L37 51L13 46L-3 52L-28 30Z',hair[1],ink,3.6);
  F('M-17 21L5 33L-6 31L4 43L-12 32Z',hair[3]);L('M10 28L24 24L37 25',cream,3)
 }else if(d==='echo'&&z.push>.24)E(24,25,5,8,ink,R[2],1.8);
 else F('M11 21Q25 22 36 19Q27 28 11 21Z',lady?R[1]:ink);
 if(f==='hood'||f==='veil'||f==='wrap'){
  lay('M-58 27Q-70-36-38-58Q0-89 47-42L61-12L39-27Q0-30-29-9L-29 38L-51 47Z',c,
   'M-53 31Q-58-18-19-27Q22-46 48-31L60-13L42-25Q1-32-28-8L-29 35L-51 45Z',
   'M-55-11Q-48-66 10-58L-12-47L-3-44Q-35-35-55-11Z','M-37-44Q-22-60-9-56Z');
  L('M-32 25L-34-10Q13-44 47-29',a[3],5);
  if(f==='veil'){D('M-57-18L-45 0L-26-10L8-21L38-24L55-17L44-35L8-46L-21-32Z',t[2],ink,3.5);jewel(8,-32,11,a,t)}
 }else if(f==='visor'||f==='marshal'||f==='bronze'){
  if(f==='marshal')plume(a,t,z);
  lay('M-49 22L-55-17Q-49-59 3-57Q46-53 51-24L62-16L24-18L-19-11L-20 12Z',c,'M-50 14L-41-26L-15-33L-4-22L48-31L62-17L17-19L-21-10L-20 10Z','M-42-28Q-30-60 13-49L-3-42L-6-36Z');
  D('M-37-22L-4-38L12-28L41-35L57-20L19-23L-5-17L-36-12Z',t[2],ink,3.1);jewel(9,-27,10,a,t);
 }else if(f==='pirate'){
  lay('M-47-7Q-54-57-2-61Q43-67 53-24L9-22L-36-6Z',a,'M-44-32L-31-26L44-44L51-25L6-20L-45-6Z','M-32-46Q-8-64 24-53Z');
  at(-44,-15,.15*z.wave);D('M5-9Q-22-24-60-21L-39-6L-54 12L-10 1L-26 21L9 8Z',a[2]);F('M-46-18L-9-14L-24-11Z',a[4]);end();jewel(10,-26,9,G,G)
 }else{
  lay('M-36 18L-59-5L-48-8L-66-30L-45-28L-53-57L-36-48Q-28-72 12-59L9-70L38-51L63-43L46-36L57-26L35-22L9-32L-6-17L-5-31L-24-12L-23 11Z',hair,
   'M-59-25L-32-14L-18-38L6-50L-11-28L18-49L48-33L34-24L10-31L-7-16L-5-30L-24-12L-22 11L-36 18Z',
   'M-43-42L-22-50L-33-40L-5-55L-26-36L-42-25Z','M-15-54Q4-62 13-52L-7-50Z');
  if(f==='band'||f==='duel'||f==='cleric'){
   D('M-44-28Q-13-54 42-44L49-29Q-4-39-38-14Z',a[2],ink,3);
   L('M-39-25Q-6-45 39-40',t[3],3);
  }
  if(f==='wave'||f==='reef'||f==='mirror'||f==='fangking'||f==='priest')crown(v,z);
  if(f==='umbrella'){
   at(-3,-52,-.09+.05*z.sway,1.04,1);
   lay('M-96 35Q-85-6-3-27L15-40L21-25Q76-9 91 26Q73 16 42 19L4 17Q-42 10-96 35Z',a,'M-91 29L12-26L7 13L44 6L20-26L89 25L45 18L1 15L-55 19Z','M-77 7Q-54-11-25-15L-76 11Z');
   L('M-80 24L11-27L-19 14M14-25L56 17',t[3],3);jewel(11,-26,10,t);for(let i of [-77,-62,74]){seg(i,19,i,47,2,t[3],null);jewel(i,49,5,R)}end()
  }
 }
}


function shield(v,z,x,y){
 const {t,c,a,side,detail}=v;
 at(x,y,.17*z.wave-.24*z.prep+.13*z.push-.7*z.fall,v.s*(1+.08*z.push),v.s);
 if(side==='round'){
  E(0,0,46,49,t[1],ink,5);E(1,-2,43,45,t[3],null);E(2,0,37,38,c[1],ink,3);E(1,0,32,33,c[2],null);
  F('M-30 5Q-32-30 12-34Q-10-25-30 5Z',c[4]);F('M-24 24Q30 23 30-11Q39 31 6 34Z',c[0]);
  for(let i=0;i<4;i++){at(0,0,i*Math.PI*.5);
   if(detail==='lamellar'||detail==='flag'||detail==='tickets')F('M7-29Q24-22 20-6Q14-19 3-21L1-26Z',t[3]);
   else D('M-5-9L0-30L7-11Z',t[2],ink,2.7);
   E(0,-41,3,3,t[4],ink,1.6);end()}
  keel(0,0,14,a,t);L('M-43-5Q-39-34-10-44',t[4],3.5)
 }else{
  const broken=side==='broken';
  lay('M-44-33L-9-56L33-44L46-15L39 18L12 58L-24 39L-44 7Z',t,
   'M-43-27L-28 5L12 40L34 11L45-15L39 18L12 57L-24 39L-44 7Z','M-40-31L-9-53L24-43L-10-40Z','M-41-31L-9-51L-27-33Z');
  D('M-33-28L-8-44L26-34L36-12L29 16L9 44L-18 29L-34 4Z',c[1],ink,3.7);
  F('M-30-25L-6-41L7 36L-16 22L-31 3Z',c[3]);
  D('M-23-17L-3-32L23-18L3 29Z',t[2],ink,3);jewel(0,-3,14,a,t);
  if(broken){D('M-44-9L-13 4L-26 6L-31 14L-45 11Z',ink,ink,2);L('M30-43L16-23L20-20L12-8M-30 4L-8 8L-4 25L10 42',ink,3.5)}
 }
 end()
}
function blade(v,z,kind,x,y,angle,side=1,scale=1){
 const {a,c,t}=v,P=kind==='great'&&v.detail!=='thorn'?a:M;
 at(x,y,angle,scale*side,scale);
 switch(kind){
 case 'claw':case 'bless':
  at(0,0,.44,.97);
  lay('M-12 12L-28-19Q-28-29-21-23L-11-14L-16-35Q-14-41-10-37L-3-17L0-41Q3-45 6-40L7-18L16-36Q24-39 22-29L16-4L31-11Q40-11 36-5L11 16Z',v.f,
  'M-23-20L-10-8L-4 3L9 1L17 9L9 15L-11 10Z','M-6-14L11-11L0-4Z',null,3.6);
  if(kind==='claw')for(let i=0;i<4;i++)fang(-25+i*14,[-21,-34,-37,-31][i],(i-1.6)*.34,.22,1.3,t);end();break;
 case 'bow':{
  beam(-8,17,0,-100,15,W);
  D('M-14 18L-10-78L7-84L9 6L-5 24Z',W[2],ink,3);
  F('M-7-69L4-77L0-24L-8-10Z',W[4]);
  D('M-63-36Q-38-78 0-73Q40-83 58-41L25-62L0-56L-27-60Z',t[2]);
  F('M-52-47L-30-65L12-70L-31-59Z',t[4]);
  let n=-16+z.prep*15-z.release*46;seg(-58,-39,0,n,3,M[3],ink,1.3);seg(0,n,54,-44,3,M[3],ink,1.3);
  if((z.a<.55||z.a>.89)&&z.d<.38){beam(0,n,0,n-84,5,t);at(0,n-85);D('M0-20L9 7L0 2L-9 7Z',M[2],ink,3);F('M0-15L0 0L-7 3Z',M[4]);end()}break}
 case 'whip':case 'hook':{
  beam(0,15,1,-34,14,B);let extend=kind==='whip'?154:117;
  let dx=sin(z.a*4)*.4;
  if(kind==='whip'){
    at(0,-25,.5-.6*z.push,1-.6*z.push,.6+.6*z.push);
    L('M0 0C18-68-47-100 16-156Q-8-113 53-122',ink,12);L('M0 0C18-68-47-100 16-156Q-8-113 53-122',W[3],6);end()
  }else{
    const l=z.push*extend;
    if(l>0)for(let i=0;i<max(2,l/6);i++)E(0,-27-i*6,4,7,null,i%2?M[3]:I[1],3);
    at(0,-l-25,.12+.5*z.push);
    lay('M-8 10C-48-72 56-102 50-37Q49-12 21-10L31-28Q40-58 11-51Q-10-49 9 5Z',M,
     'M-6 7C-27-62 42-78 32-26Q35-53 10-49Q-6-42 8 4Z','M-21-34Q-14-73 28-66Q-5-61-21-34','M-17-33Q-13-56 6-60Z');end()
  }break}
 case 'staff':case 'glass':case 'wand':case 'mace':case 'spear':case 'trident':case 'halberd':case 'axe':{
  const pole=kind==='staff'||kind==='trident'||kind==='halberd'||kind==='spear',h=pole?110:73;
  beam(0,pole?69:30,0,-h,11,W);
  at(0,-h);
  D('M-10 29L10 24L11 36L-10 41Z',t[2],ink,3);L('M-9 30L8 27',t[4],2.4);
  if(kind==='spear'||kind==='trident'||kind==='halberd'){
   lay('M-15 1L-17-19L-1-76L18-17L6-2L5 12L-5 14Z',M,'M-1-69L17-17L4-7L-1-5Z','M-3-61L-14-18L-5-12Z','M-2-63L-3-16L-9-13Z',3.7);
   if(kind!=='spear')for(let q of [-1,1]){at(0,0,0,q,1);D('M6-4L21-19L31-44L37-14L23-1L8 4Z',P[2]);F('M13-4L25-17L31-35L31-14Z',P[4]);end()}
   at(1,8,-z.wave*.16+.4*z.push);D('M6 0Q-25 0-39 35L-25 30L-31 51L9 18Z',a[2],ink,3);F('M-23 26L-2 7L-18 13Z',a[4]);end();jewel(0,0,10,a,t)
  }else if(kind==='axe'){
   lay('M-15-26L14-17L40-43Q36-16 57 14L32 48L27 24L5 9L-11 13L-32-10Z',M,'M-23-10L-1-3L30-4L41 18L34 40L30 22L3 8L-14 11Z','M14-13L37-38L38-18L17-4Z','M38-32Q38-6 52 14L38 36L45 9Z');jewel(1,-4,13,a,t)
  }else{
   if(kind!=='mace')for(let q of [-1,1]){at(0,-6,0,q,1);
    D('M3 14Q27 2 23-30L31-24L35-42Q46 2 7 22Z',t[2],ink,3);F('M15 8Q35-4 28-26L31-25L35-32Q38-1 15 8Z',t[4]);end()}
   keel(0,-16,kind==='glass'||kind==='mace'?26:19,kind==='mace'?M:a,t);jewel(0,15,9,a,t)
  }end();break}
 case 'brew':case 'orb':case 'rose':
  if(kind==='brew'){beam(0,0,0,-42,14,U);D('M-18-47L11-47L13-38L-15-34Z',B[2],ink,3)}
  else if(kind==='rose'){beam(0,14,0,-44,5,colors.moss)}
  keel(0,kind==='rose'?-43:-21,kind==='rose'?17:23,a,t);break;
 case 'book':
  at(0,-11,-.38);D('M-30-35L18-39L34-31L34 31L-23 38L-32 29Z',t[3]);D('M-20-28L33-32L31 28L-21 35Z',a[1]);L('M-28-32L-20-27L25-34',cream,4);jewel(4,0,11,a,t);end();break;
 case 'chain':
  for(let i=0;i<7;i++)E(-1-i*2,8+i*8,i%2?4:6,9,null,t[i%2?3:1],4);
  at(-18,68);D('M-2-12L17 3L7 22L-14 12Z',a[2]);F('M-2-8L12 4L1 11Z',a[4]);end();break;
 case 'fist':case 'rein':case 'brace':break;
 default:{
  beam(0,18,0,-37,12,W);
  if(kind==='knife')g.scale(.72,.67);
  if(kind==='great')g.scale(1.31,1.06);
  if(kind==='rapier')g.scale(.54,1.24);
  if(kind==='saber'||kind==='knife')lay('M-12-25Q12-65 9-136Q32-112 24-73L8-28Z',M,'M-11-29Q11-74 10-130Q22-75 3-29Z','M13-123Q34-84 6-31L1-30Q22-81 13-123',null,4);
  else lay('M-16-35L-13-99L0-149L17-98L16-34L0-23Z',P,'M1-143L16-96L12-42L0-30Z','M-1-133L-10-96L-12-43L-5-54Z','M-2-128L-1-48L-6-60Z',3.7);
  D('M-29-44L-4-35L26-46L21-27L6-21L-17-25Z',t[2],ink,3.8);F('M-24-40L0-32L19-41L14-35L-3-30Z',t[4]);jewel(0,-30,8,a,t)
 }
 }
 if(kind!=='claw'&&kind!=='bless')glove(0,0,v.kind==='mage'?c:K,t,1);
 end()
}
function robe(v,z){
 const {c,a,t,detail:d}=v,ghost=v.kind==='wraith';
 const r=z.wave*.12+z.breath*.04;
 at(0,-8,r+.21*z.fall,1-z.fall*.22,1-z.bend*.54+(.05*z.x*cos(z.t*2)));
 const skirt=ghost?'M-38-9Q-46 34-79 84L-44 73L-26 113L-5 82L21 104L39 72L64 92L55 62L78 69Q46 33 42-10Z':'M-38-9Q-47 39-78 74Q-52 97-9 87L12 72L27 88L68 76Q48 48 41-10Z';
 lay(skirt,c,'M-35-6L-58 58L-25 41L-26 80L-2 61L16 76L36 41L53 61L34-7Z','M-31 0L-66 71L-43 56L-26 21L-29 41L-3 3Z');
 D('M-15-7L22-7L37 47L8 76L-20 54L-4 19Z',a[2],ink,4);F('M-9-4L15 0L4 40L-11 51Z',a[3]);L('M-16 46L9 69L31 46',t[3],4);
 if(!ghost)L('M-66 74Q-31 84-12 77L11 60L30 78L58 70',t[3],4);
 if(d==='moon'){D('M-103 83Q-74 90-64 63Q-84 75-92 49Q-75 56-49 42L-36 76Q44 91 71 60Q91 46 66 32Q124 45 80 85Z',a[2],ink,4);F('M-86 79L-50 69Q36 96 83 61Q75 94-86 79',a[4])}
 end();
 lay('M-18-82L-60-61L-36-19L-45 6L48 0L43-24L58-66L27-79Z',c,
 'M-50-64L-35-19L-44 3L17-9L-20-30L43-68L-12-47Z','M-27-70L-18-72L-2-53L-31-39Z');
 D('M-47-79L11-60L62-93L51-56L9-25L-30-42Z',a[1],ink,4);
 F('M-43-75L9-53L56-86L12-38Z',a[3]);L('M-36-57L10-33L49-63',t[3],4);
 D('M-41-21L10-12L44-25L46-7L11 1L-40-6Z',t[2],ink,4);jewel(11,-13,10,a,t);jewel(11,-48,13,a,t)
}
function regalia(v,z){
 let {c,a,t,detail:d}=v;
 if(d==='flag'){at(-38,-40,-.5+.06*z.sway);beam(0,56,0,-116,8,t);
 D('M-4-102Q-34-80-83-116L-71-72L-86-43Q-53-31-5-53Z',a[2]);F('M-70-100L-64-80L-12-90Z',a[4]);L('M-62-77L-24-60M-30-81L-52-59',t[3],5);jewel(0,-113,10,a,t);end()}
 if(d==='bolts'||d==='net')for(let i=0;i<3;i++){at(-41,-18,-.55-i*.16);beam(0,4,0,-98,5,W);D('M0-75L-10-87V-112L0-105L10-115V-90Z',a[2],ink,3);L('M0-77V-107',cream,2);end()}
 if(d==='blood'||d==='royal')for(let q of [-1,1]){
  at(q*22,-34,0,q,1);
  D('M8 22Q21-44 12-78L112-114Q62-70 66-20L48-34L40 16Z',c[0]);F('M27-69L98-106L59-51L46-35Z',a[2]);L('M40-68L83-96',a[4],3);end()
 }
 if(d==='mirror'&&v.kind==='wraith'||d==='moon'){
  E(0,-74,121,125,null,ink,17);E(0,-74,121,125,null,t[3],9);E(0,-74,111,114,null,a[2],4);
  for(let i=0;i<8;i++){at(0,-74,i*Math.PI/4+z.sway*.07+.18*z.prep);jewel(0,-129-z.push*19,14,d==='moon'?C:M,t);end()}
 }
 if(d==='echo'){
  for(let i of [-1,1]){
   at(i*(85+10*z.push),-54+9*z.sway*i,i*.32,.65*i,.65);
   D('M-28-44L-60 11L-90 55L-49 47L-75 89L-17 65L-10 108L57 68L43-22Z',c[2]);
   F('M-79 49L-18-30L-52 36L-9 10L-56 70L-42 40Z',a[2]);
   at(0,-41);head(v,z);end();end()
  }
 }
 if(d==='war'){
  for(let q of [-1,1])for(let j=0;j<2;j++){
   at(q*37,-36,q*(.04+.34*z.prep),q*.75,.75);
   let Y=j===0?-54-z.lift*45:37+z.push*14;
   arm(v,6,0,86,Y,true,true);
   blade(v,z,j===0?'spear':'axe',86,Y,j===0?.69+.45*z.push:2.03-.56*z.push);end()
  }
 }
}


function human(v,z,mounted=false){
 const {c,a,t,s,detail:d,weapon:w,face:f,side:l,kind:k}=v;
 const mage=k==='mage'||k==='wraith',sn=k==='serpent',shielded=['round','kite','broken'].includes(l),bow=w==='bow',thrust=['spear','rapier','hook'].includes(w),magic=mage&&w!=='knife',slam=v.attack.includes('盾');
 if(k==='helm'){
  at(0,-89-8*z.breath+5*z.push+33*z.fall,-.35*z.prep+.32*z.push-.97*z.fall,1.42);
  if(z.fall<.8){at(-26,-36,.45+.05*z.sway,.68,.7+z.breath*.08-.54*z.fall);fireMane(a,-4,0,.12*z.sway+.2*z.push,.75);end()}
  for(let q of [-1,1]){at(39*q,-9,q*(z.breath*.11-.46*z.prep+.44*z.push),q,1-z.fall*.43);
    D('M-12 13L3-14L34-35L23-7L31-13L11 13Z',c[2],ink,4);F('M13-12L29-29L21-8L8 4Z',a[3]);end()}
  helm(v,z);end();return
 }
 const drop=z.fall,stun=z.recoil,prep=z.prep,hit=z.push,late=z.drag,mz=z.wave;
 const shift=(!sn?3:9)*mz-12*prep+18*hit-12*stun+8*drop,
  hip=mounted?0:-99+3*z.breath+6*prep+6*hit+20*z.bend+29*drop-7*stun-5*z.rebound;
 let rot=mounted?.03+.07*mz+.19*hit-.36*stun-.88*drop:.05+.045*mz-(bow?.02:.19)*prep+(thrust?.25:.20)*hit-.27*stun-1.57*drop+.08*z.rebound;
 const extent=(s-1)*25,gy=-61,far=33+extent,near=-37-extent;
 function torso(){at(shift,hip,rot)}
 function jXY(x,y){return [shift+cos(rot)*x-sin(rot)*y,hip+sin(rot)*x+cos(rot)*y]}
 const [fx,fy]=jXY(far,gy),[nx,ny]=jXY(near,gy);
 let rightX=83+extent-8*mz-(magic?12:22)*prep+(magic?36:thrust?62:42)*hit, rightY=-34+9*mz-(magic?49:thrust?15:61)*prep+(magic?-13:thrust?-20:-6)*hit+18*late;
 let angle=(w==='saber'?.57:w==='hook'?.45:w==='rapier'?.76:.22)+.09*z.sway+.15*mz-.98*prep+(thrust?.99:magic?.41:1.55)*hit+.30*late;
 if(w==='bow'){rightX=80+24*prep+29*hit;rightY=-44-25*prep-18*hit;angle=1.11+.48*prep+.36*hit+.065*mz}
 if(w==='staff'||w==='wand'||w==='glass'){angle=.09-.44*prep+.77*hit+.07*mz}
 if(w==='hook')angle=.30+.15*mz-.65*prep+1.21*hit;
 if(slam){angle=.26+.04*z.sway-.24*prep+.06*hit;rightX=93-22*hit;rightY=-21-41*prep}
 if(w==='saber'||w==='rapier'||w==='great'||w==='trident'||w==='halberd')angle-=.46*hit;
 let leftX=near-17-6*z.sway+14*mz+(slam?185:shielded?32:-36)*hit-21*prep,leftY=-17+8*mz+(-25*prep)-(slam?51:22)*hit;
 if(l==='brace'){leftX=39+18*prep+19*hit;leftY=-37-29*prep-18*hit}
 if(l==='rein'){leftX=60;leftY=-28}
 if(l==='claw'||l==='orb'||l==='axe'){leftX=-92+15*mz-12*prep+15*hit;leftY=-39+5*z.breath-49*prep-22*hit}
 if(l==='chain'){leftX=-85-12*hit;leftY=-39-38*prep}
 if(l==='book'){leftX=-39;leftY=-25+z.breath*5-24*prep}
 let [rx,ry]=jXY(rightX,rightY),[lx,ly]=jXY(leftX,leftY);
 if(!mounted){
  const land=S(z.d,.2,.72);
  rx=mix(rx,42,land);ry=mix(ry,bow?-60:-31,land);angle=mix(angle,w==='whip'?.98:1.53,land);
  lx=mix(lx,-46,drop);ly=mix(ly,l==='chain'?-91:shielded?-25:-33,drop)
 }
 if(mounted){angle=mix(angle,1.54,drop);ry=mix(ry-37,-39,drop);rx=mix(rx+28,77,drop)}
 if(sn){
  for(let i=0;i<2;i++){
   at(-40+i*76,-111+8*z.breath+18*hit+49*drop,0,i?1:-1,1-drop*.5);
   lay('M25 20C83 12 97-42 52-60Q74-67 91-50Q74-85 48-92C151-107 169 69 34 90Z',c,
   'M28 23Q107-8 59-59Q132-11 65 39L112 28Q91 77 35 86Z','M62-90Q140-88 130-15Q110-56 94-60L109-59Z','M90-77L114-61L100-77Z');end()
  }
 }
 torso();
 if(!mage&&(s>=1.1||['satchel','chain','petal','veil','bolts','duel','tattered'].includes(d))||d==='blood')cloak(v,z,mage?1.24:1);
 at(0,-10*drop,0,1-drop*.78,1-.4*drop);regalia(v,z);end();end();
 if(!mounted&&!sn&&!z.m.fly){
  for(let q of [1,0]){
   let [dx,dy,tr]=step(z,q,34,29),e=q?1:-1;
   let xx=(34*(1-z.x))*e+dx+e*11*prep+e*9*hit+((q?52:60)+46*drop)*z.bend;
   leg(v,shift+19*e,hip,xx,dy-(q?7*(1-z.x):0)-19*drop,tr+.85*drop,!q)
  }
 }
 if(mounted)leg(v,shift+10,hip,42+47*drop,79-43*drop,.8*drop,0);
 arm(v,fx,fy,rx,ry,false,!mage&&d!=='belt');
 if(!slam)blade(v,z,w,rx,ry,angle,1,mounted?.89:1);
 torso();
 if(mage)robe(v,z);else humanTorso(v,z);detailBody(v,z);
 if(sn){
  at(-4,37-7*drop,-.07*z.wave+1.50*drop,1,.93-.28*drop);
  lay('M-117 19Q-87-5-18-6Q64-2 136-39Q144-12 107 13L125 13Q78 55-26 56Q-144 61-149 6Q-153-24-121-48Q-141-13-117 19Z',c,
   'M-147-2Q-103 49-12 30Q74 31 132-31Q134-15 108 13L125 13Q78 55-26 56Q-144 61-149 6Z',
   'M-114 15Q-42 2 74-20Q53-7 36-4L48-3Q-53 19-114 15Z','M-77 3L-26-1L-58 7Z');
  for(let i=0;i<6;i++){at(-80+30*i,28-sin(i)*3,-.02*i,.8,.45);jewel(0,0,12,a,t);end()}end()
 }
 at(7+13*drop,-112-2*z.breath+4*prep+4*hit,-.04+.041*z.sway-.23*prep+.15*hit+.19*drop,1.03+extent*.014);
 head(v,z);detailHead(v,z);end();end();
 if(slam)blade(v,z,w,rx,ry,angle);
 if(mounted)leg(v,shift-22,hip,-13+41*drop,83-41*drop,-.1+.87*drop,1);
 arm(v,nx,ny,lx,ly,true,!mage&&d!=='chain'&&d!=='belt');
 if(shielded){
  if(drop>.01){at(lx,ly,-1.49*drop,1-.62*drop,1);shield(v,z,0,0);end()}else shield(v,z,lx,ly)
 }else blade(v,z,l,lx,ly,l==='knife'?-.84-.90*hit-.41*drop:l==='axe'?-.75-1.20*hit-1.04*drop:l==='orb'?-.27:0,-1,.96)
}
function horse(v,z){
 const {c,a,t,detail:d}=v,D=z.fall;
 at(-15,0,0,.88);
 const by=-113+5*z.breath-18*z.prep+13*z.push+60*D;
 function horseLeg(x,q){
  const fore=x>0, [dx,dy,turn]=step(z,q,53,39,fore?.24:0);
  const base=x+(q?14:-16),xx=base+dx+(fore?40*z.prep+39*z.push:0)-(fore?-45:58)*D,yy=dy-(1-z.x)*12*q-(fore?48*z.prep:0)-14*D;
  let [kx,ky]=elbow(x,by,xx,yy-16,53,55,fore?-1:1);
  along(x,by,kx,ky,1);lay('M-24-10L23 0L17 52L-15 57Q-35 25-24-10Z',q?K:c,'M-22-6L-8 17L-11 35L8 51L-15 55Q-35 25-22-6Z','M12-1L19 2L13 31Z');end();
  along(kx,ky,xx,yy-19,.9);lay('M-20-8L21-7L13 54L-12 52Z',c,'M-18-1L9 15L4 42L-9 43Z','M4 1L18-4L12 21Z');
  Dp('M-14 24L13 17L17 26L-15 36Z',t[2]);end();
  at(xx,yy-12,turn+D*.84);Dp('M-15-11L12-17L22 10L-19 11Z',K[0]);F('M-10-5L10-10L12-3L-13 3Z',a[3]);end()
 }
 function Dp(x,p){g.beginPath();g.fillStyle=p;g.fill(path(x));g.strokeStyle=ink;g.lineWidth=4;g.stroke(path(x))}
 horseLeg(-84,1);horseLeg(72,1);
 at(-100,by-26,.15*z.sway-.34*z.prep+.08*D);
 lay('M11-8C-65-63-114-21-112 67L-86 42L-94 73L-63 53L-61 66L-46 17L4 25Z',c,
 'M-88 39Q-54-41-3-2L-46 13L-63 54L-67 43L-85 59Z','M-102 26Q-78-42-29-21Q-83-21-102 26Z');F('M-104 55L-82 21L-84 43L-63 29L-82 60L-87 39Z',a[3]);end();
 at(0,by,-.11*z.prep+.09*z.push);
 lay('M-119-32C-102-76-22-42 13-48L76-62Q130-16 90 16Q36 50-80 29Q-143 19-119-32Z',c,'M-120-30Q-60 8-17 1L26 20L108-20Q100 50-84 30Z','M-115-35Q-78-72-35-37L-99-41Z');
 at(73,-33,-.26*z.prep+.32*z.push+.91*D,1,1-.18*D);
 lay('M-19 29L-37-21L-67-36L-38-46L-55-73L-22-64L-42-89L17-102L44-84L45-122L71-93L103-99L95-81L122-43L114-13L93-10L58-33L34 32Z',c,
 'M-32-62L4-43L29-63L33-36L64-56L82-25L110-29L116-13L93-10L57-33L35 27L-19 29L-34-20L-65-36L-37-46Z',
 'M-35-89L17-98L34-84L6-90L-12-76Z');
 Dp('M35-83L82-105L100-61L70-38L49-47Z',t[2]);F('M53-72L94-70L71-50L54-52Z',ink);if(!z.blink)F('M57-67L85-65L72-58Z',a[3]);
 L('M57-22L84-51L105-63',t[3],6);L('M97-28L112-34',ink,4);L('M95-20Q66 13-44-8',t[1],7);end();end();
 at(-9,by-69+59*D,.03*z.wave+.14*z.push-.15*D,.86);human(v,z,true);end();
 horseLeg(-84,0);horseLeg(72,0);
 at(-78,by-26);plate(c,a,t,d,2);end();at(80,by-30);plate(c,a,t,d,1);end();
 end()
}


function wing(v,z,q){
 const {c,a,t}=v,b=v.state==='broken'&&q<0,p=v.state==='stone'?I:c;
 at(q*54,-28,q*(-.24+.12*z.breath+.45*z.wave-.55*z.prep+.6*z.push+.74*z.fall),q*(b?.53:.92)*(1-.5*z.fall),.96-z.fall*.49);
 lay('M-2 34Q28-88 75-88Q130-66 159-6L133-16Q99-17 94 38Q59 21 19 62Z',p,
 'M15 37Q37-45 74-68L109 6L94 35Q65 19 18 59Z',
 'M23 8Q52-86 74-81L129-42Q87-57 76-45L69-21L68-53L49-25Z');
 D('M1 26Q20-80 69-84L85-121L85-87L143-82L114-68Q160-34 164 0L124-31L84-58L103 32L80 13L68-56Q37-29 13 52Z',p[1],ink,4);
 F('M11 24Q36-58 76-80Q51-46 35-21L18 17Z',p[4]);
 F('M79-78L126-77L102-70L141-31L100-58L77-68L96 6L86-12Z',p[3]);
 jewel(74,-73,13,a,t);if(b)L('M53-68L61-41L74-28L59-24L67 16',ink,6);
 end()
}
function apeFace(v,z){
 const {c,a,t,face:f}=v,divine=f==='zhuyan',demon=f==='onyx',p=divine?U:c,s=divine?R:v.f;
 const growl=z.push+.5*z.prep;
 if(f==='bat'||demon)for(let q of [-1,1]){
  at(q*38,-14,.14*q,q,1);
  if(demon){
   if(v.state!=='broken'||q===1)lay('M-10 6L28-52L17 0L3 21Z',c,'M9 8L27-48L17 0Z','M-5 6L20-36L-1 6Z');
   else D('M-10 6L4-16L9-8L22-16L17 0L3 19Z',c[3])
  }else{D('M-15 5Q-11-29 43-37Q31-28 27 0L4 14Z',a[3]);F('M-4 1L30-28L19-4Z',a[0])}
  end()
 }
 const outer='M-51-9L-71-38L-48-32L-62-65L-26-48L-34-70L-11-57L16-78L19-57L57-67L44-37L64-32L50-10L54 30L32 52L-25 51L-44 62L-43 39L-67 42L-52 14L-72 7Z';
 if(!demon)lay(outer,p,'M-56-54L-31-27L-31-39L-16-25L13-48L36-48L36 29L10 52L-24 51L-43 60L-40 35L-62 38L-48 14L-65 6L-47-8L-62-32L-40-14L-52 1L-29-15L-31-28Z',
 'M-48-52L-24-40L-28-63L-11-48L12-69L8-54L36-58L16-42L0-41L-25-29Z',
 'M-44-51L-32-46L-26-37L-39-44ZM-23-58L-10-47L-18-48Z');
 else lay('M-52-29L-12-58L39-51L62-9L45 36L13 49L-27 41L-55 11Z',c,'M-45-10L-16-32L48-16L40 26L11 48L-26 39Z','M-44-26L-12-54L25-48L-7-36Z');
 for(let i=0;i<2;i++){
  let q=i?-1:1;
  if(!demon){
   at(q*46,3,.15*q,q,1);E(0,0,17,21,f==='white'?U[3]:p[2],ink,4.4);E(2,0,9,13,s[1],ink,2.4);
   F('M-3-4Q7-15 6-2L2 3Z',s[3]);if(divine||f==='bat'||v.detail==='ring')E(4,17,7,10,null,t[3],4.7);end()
  }
 }
 let face=demon?c:s;
 lay('M-28-29L-8-36L13-30L36-41L55-24L53 13L26 30L-29 16Z',face,'M-23-19L11-4L50-26L52 15L21 27L-28 13Z','M-24-26L-10-33L13-30L36-39L30-27L18-22Z');
 F('M-30-23L11-8L21-3L49-22L59-20L44-2L43 13L22 8L10 15L-9 10Z',ink);
 at(-1,-6,0,1.1,1.22);eyes(z,demon?a:divine||f==='angry'?H:G,true);end();
 if(demon)jewel(9,-34,10,a,t);
 const muzzle=demon?c:divine?U:f==='tiger'?colors.sand:colors.cloud;
 at(11,15,-.08);
 at(-8,1,growl*.36);
 lay('M-28-3L41 3L51 15Q48 42 13 39L-11 33L-16 39L-29 23Z',muzzle,
 'M-26 13L-4 25Q22 37 46 23L37 37L15 40L-13 32L-17 37L-27 23Z','M-11 22L9 28L24 24L15 33Z');
 end();at(4,4,.1*growl,1,.74+.86*growl);
 if(z.d<.48){
  D('M-33-4Q4 12 42 2L39 13Q9 36-24 17Z',deep,ink,3.1);
  if(growl>.2)F('M-8 20Q13 9 27 17Q12 23-8 20Z',R[2]);
  for(let i=0;i<2;i++)fang(i?30:-17,3,Math.PI+(i?.12:-.08),divine?.39:.32);
 }end();
 lay('M-36-4L-23-16L2-16L27-11L47-12L52 1L30 10L3 5L-24 5Z',muzzle,'M-32-3L-12 1L12-2L27 6L48-3L51 2L32 11L7 6L-24 5Z',
 'M-17-11L8-15L28-8L6-9L-10-5Z',null,3.5);
 D('M-1-10L11-18L30-16L38-6L22 4L3 0Z',ink,ink,3);
 F('M2-10L13-15L29-14L33-9L17-11Z',K[3]);end()
}
function paw(v,z,x,y,rot,far,sc=1){
 const {c,a,t,face:f,detail:d}=v,rock=f==='star',P=f==='zhuyan'?R:far?c:(rock?c:f==='onyx'?c:W);
 at(x,y,rot,sc);
 lay('M-34-13Q-18-40 17-29L39-5L32 24L12 33L-29 26L-42 7Z',P,'M-40 7L-16-4L25 9L33 24L9 33L-29 27Z','M-31-15L-7-29L19-26L17-20Z');
 for(let i=0;i<3;i++){
  at(-22+i*21,11+sin(i*1.6)*4,-.10+i*.03,.92,1);
  lay('M-10-11L7-15L13 10L7 21L-6 21L-13 9Z',P,'M-13-4L3 4L11 14L6 22L-6 21L-13 9Z','M-6-10L5-12L8-5L-1-4Z',null,3.1);
  if(f==='onyx')fang(0,14,Math.PI-.3,.34,1,U);
  end()
 }
 at(24,-11,-.19);D('M-16-3L3-12L18-6L15 16L0 14Z',P[2],ink,3.6);F('M-12-2L6-10L11-3Z',P[4]);end();
 end()
}
function beast(v,z){
 const {c,a,t,face:f,detail:d,weapon:w}=v,divine=f==='zhuyan',rock=f==='star',demon=f==='onyx',big=rock||divine,mail=d==='mail'||d==='ring',projectile=w==='stone'||w==='log',
 A=z.push,P=z.prep,fall=z.fall,Upright=v.state==='stone',m=big?1.14:demon?.88:.89;
 const X=-5+28*A-13*P+3*z.wave-13*z.recoil+19*fall,Y=-87+z.breath*4+6*P+8*A+16*fall-5*z.rebound;
 const angle=.04-.14*P+.21*A-.23*z.recoil-1.24*fall;
 function torso(){at(X,Y,angle,m)}
 function local(x,y){return [X+m*(x*cos(angle)-y*sin(angle)),Y+m*(x*sin(angle)+y*cos(angle))]}
 if(demon){torso();at(0,-12-25*fall,0,1-.53*fall,1);wing(v,z,-1);wing(v,z,1);end();end()}
 if(!big&&!demon){
  at(X-27,Y+2,.16*z.sway-.19*z.lift+.6*fall,.84);
  lay('M11 11C-110 29-140-53-109-94Q-80-128-57-91Q-46-58-77-54Q-103-56-88-78Q-74-90-77-70Q-60-82-86-91C-123-82-110 5 10-5Z',c,'M8 10Q-84 24-108-55Q-80-5 6-4Z','M-113-77Q-107-111-82-104L-101-92Z');end()
 }
 for(let q of [1,0]){
  const [dx,dy,r]=step(z,q,big?34:32,30);
  const e=q?1:-1,xx=X+e*((1-z.x)*42)+dx+e*13*P+47*fall;
  leg(v,X+e*22,Y,xx,dy-q*((1-z.x)*6)-15*fall,r+fall*.65,!q,rock,1.14*m);
  if(divine||demon){at(xx,dy-q*6-18*fall,r*.54+fall*.37,1,1);D('M-20 0L-21-17L5-25L19-19L35 0Z',divine?R[2]:c[1]);L('M-13-1L-14-9M-2-2L-4-12M12-3L9-14',ink,3);if(divine)D('M-25-15L-24-25L18-32L22-20Z',U[3],ink,3);end()}
 }
 function limb(q){
  let bx=q*65,by=-55,near=q===-1,attacks=near?(!projectile||rock):projectile||rock||demon;
  if(d==='roar')attacks=true;
  const [sx,sy]=local(bx,by);
  let [xx,yy]=local(q*(big?116:104)-20*z.wave*q,21+4*z.breath+23*q*z.wave);
  if(attacks){
   xx+=(near?-9:39)*P+((projectile?91:near?247:68)*A)-18*z.drag;yy-=126*P+(projectile?74:rock?50:27)*A-18*z.drag;
   if(d==='roar'){xx-=A*58;yy-=53*A}
  }else{xx-=q*39*P;yy-=32*A}
  xx=mix(xx,near?-102:78,fall);yy=min(yy,-(big?46:37)*m);yy=mix(yy,near?-41*m:-37*m,fall);
  if(v.state==='broken'&&near){xx+=13;yy-=14}
  const [jx,jy]=elbow(sx,sy,xx,yy,61*m,73*m,-q);
  along(sx,sy,jx,min(jy,-34*m),m);
  lay('M-33 0Q-25-17 20-12L34 2L42 29L33 25L26 54L-27 57L-38 31Z',c,'M-34 3L-9 28L9 19L-4 39L24 33L21 53L-25 59L-38 28Z','M-20-6L20-8L26 5L19 1L28 16Z');end();
  along(jx,min(jy,-34*m),xx,yy,m);
  lay('M-30-4Q12-24 34-6L42 26L36 45L-36 51L-45 19Z',c,'M-42 10L-3 29L34 15L35 44L-36 51L-45 19Z','M-19 0Q14-14 27-1L-2 7Z');
  if(big||mail){
   D('M-39-4Q-2-20 36-6L41 33Q13 27-39 44Z',t[2]);F('M-34-3L-11-9L-1 35L-27 39Z',t[4]);
   D('M-37 8L38-1L40 13L-36 23Z',rock?c[2]:I[1],ink,3);
   jewel(0,11,10,a,t)
  }else if(f==='tiger')F('M-36-3L9 10L-39 7ZM-37 23L5 28L-37 36Z',ink);end();
  at(sx,sy,.25*q,m*q*1.44,m*1.35);
  if(rock||mail)plate(c,a,t,d,2);
  else{lay('M-37-13Q-6-49 23-26L53 0L35-2L47 22L30 17L34 32L0 19L-32 28L-28 14L-44 18Z',c,'M-41 17L-24 1L-10 7L7-5L18 11L32 9L44 20L31 17L33 31L1 17L-32 26Z','M-24-20Q2-41 26-21L11-24L17-15L-4-21L-21-8Z','M-13-23L1-31L11-26Z',3.5);
  if(f==='white'){D('M-15-23L17-32L12-8L3-15L-9-4Z',U[2],ink,2.7);F('M-11-20L14-29L3-18Z',U[4])}
  if(f==='tiger')F('M-12-22L-1-25L-1 0ZM0-27L12-23L19-5Z',ink)}
  end();
  if(projectile&&!near&&(z.a<.58||z.a>.90)&&z.d<.34){
   at(xx+15,yy-28,-.42+P*1.04+A*.91);
   if(w==='stone')lay('M-38-13L-18-40L22-42L49-12L35 26L-23 25Z',I,'M-33-17L-1 1L23-7L43-14L35 26L-23 25Z','M-31-15L-16-39L17-39L1-17Z');
   else{D('M-47-36L57-20L53 21L-57 5Z',W[2]);E(56,1,11,21,B[3],ink,4);L('M-38-21L27-12M-27-2L16 3',W[4],4);D('M8-32Q22-63 41-55Q36-32 8-32Z',colors.moss[3])}
   end()
  }
  paw(v,z,xx,yy,-q*.14-.96*A*(attacks?1:0)+P*q*.38,near,m*(big?1.2:.94))
 }
 limb(1);torso();
 lay('M-87-59Q-37-108 27-98Q80-94 90-45L50 0L25 26L-47 13L-68-20Z',c,
 'M-85-60L-29-29L13-13L44-29L79-31L53 6L21 24L-45 10L-64-18Z',
 'M-57-69Q-10-86 16-54L47-70L66-50L26-44L15-30L-9-52L-37-47Z');
 if(d==='sling'){D('M-44-65L51-9L41 12L-54-48Z',a[2],ink,3);L('M-41-53L32-8',G[3],4)}
 if(big||mail||demon){
   D('M-80-64L-46-66L9-40L65-71L70-54L9-12L-54-35Z',t[2],ink,4);
   F('M-58-57L11-35L49-57L12-29Z',t[4]);
   if(rock){
    D('M-44-40L-12-49L1-77L12-50L51-44L13-31L3 5L-12-28Z',a[2],ink,4);F('M-32-41L-9-45L2-64L11-41L27-42L6-35L3-11L-5-34Z',a[4]);E(3,-40,6,8,white,null)
   }else jewel(10,-31,17,a,t);
   L('M-42-7L11 4L45-7',t[2],6)
 }else{
  D('M-50-65Q-22-5 2-16L21-5Q66-39 48-69Z',a[1],ink,3.4);
  F('M-25-42L13-23L30-41L21-12Z',a[3]);if(d==='leaf')D('M-39-21Q-42-50-81-59Q-64-23-39-21Z',colors.moss[3])
 }
 at(16,-105+4*z.breath+7*P+10*A,-.08+.055*z.sway-.14*P+.23*A+.24*fall,rock?.87:.95);
 if(rock){helm(v,z);jewel(11,-29,12,C,t)}else apeFace(v,z);end();end();limb(-1);
}


// 祝融。主兽的肩背与双龙的颈部独立，尾炎沿三节脊线追随。
function fireMane(p,x,y,r,sz){
 at(x,y,r,sz);
 lay('M18 7Q-2-22-38-24L-25-13Q-64-27-91-14Q-65-10-59-5L-85 6L-52 9L-63 27L-23 18L-30 33Q7 29 18 7Z',p,
 'M14 10L-30 32L-21 18L-60 28L-52 8L-78 6L-50-1L-29 6L-21-4Z',
 'M10 5L-24-11L-60-15L-43-6L-65 4L-28-1L-39 11L-14 5L-18 18Z',
 'M-14 2L-27-5L-45-8L-30-1L-37 6Z');end()
}
function lionHead(z,primary,dir=1){
 const c=primary?H:R;
 fireMane(c,-7,-23,.24,1.07);fireMane(c,-17,4,-.18,1.16);fireMane(c,4,25,-.54,.97);
 at(0,1);
 lay('M-59 0L-36-32L16-43L39-31L49-14L77-8L83 8L66 16L39 14L14 31L-25 28Z',c,
 'M-59 0L-29-5L-23-19L1 3L24 0L38 12L70 11L24 22L0 30Z',
 'M-47-12L-32-30L11-37L28-27L-14-25Z','M-14-27L16-37L27-29Z');
 D('M-28-16L-60-53L-25-43L2-17L12-7L-17-9Z',R[2]);F('M-47-44L-28-35L-17-20Z',H[3]);
 D('M-17-12L12-20L43-20L49-9L33-8L37 0L10 2Z',ink);
 if(!z.blink){F('M0-13L33-14L29-5L12-4Z',G[3]);E(24,-10,3,5,ink,null);E(20,-11,3,2,cream,null)}
 at(6,17,.37*z.push+.14*z.prep-.04);
 lay('M-21-5L13 0L54-3L72-8L62 14L39 27L0 19L-23 9Z',R,'M-11 8L35 12L65 2L57 20L35 26Z','M-8 12L38 17L24 23Z');
 D('M0-3L56-6L68 0L48 11L7 8Z',ink,ink,2.5);F('M13 4Q30-4 49 5L20 8Z',R[2]);
 for(let i=0;i<3;i++)fang(16+17*i,8,.1,.24);end();
 D('M-22-8L-8 7L21 4L38-7L59-7L81-3L80 8L66 14L36 10L13 21L-9 18L-24 27L-18 12L-41 7Z',U[3],ink,3.6);
 F('M-23 0L-5 10L22 9L6 17L-11 13L-18 20L-17 10Z',G[2]);
 for(let i=0;i<3;i++)fang(32+i*18,11,Math.PI+.17,i===0?.44:.28);
 D('M56-8L78-15L88-9L81 3L71 6Z',ink,ink,3);F('M61-8L77-13L84-9L74-8Z',K[4]);
 if(primary){
  at(-6,-34,-.2);D('M-58-41Q-33-13 10-24L35-13L45 5L20 11L0 4L-39 9L-66-8L-33-8Z',G[2]);
  F('M-51-31L-26-17L10-22L29-13L-18-11Z',G[4]);jewel(14,-7,10,R);end()
 }else fang(-23,-25,-.6,.85);
 end()
}
function lion(v,z){
 const {a,c,t}=v,fall=z.fall,hit=z.push,prep=z.prep;
 const x=24*hit-20*prep,y=-83+4*z.breath+10*prep+42*fall,rot=-.17*prep+.14*hit+.13*fall;
 at(x-72,y-12,.23*z.wave+.05*z.sway+.34*prep,1);
 for(let i=0;i<3;i++){
  at(-18*i,-13*i,.28*i+.16*z.sway,.85-.08*i);
  fireMane(i===2?H:R,0,-4,0,1);end()
 }
 end();
 function limb(fore,q){
  let [dx,dy,ang]=step(z,q,41,28,fore?.28:0),a=(fore?62:-73);
  const ex=a+dx+(q?15:-18)+(fore?30:4)*hit+(fore?38:-16)*fall,ey=dy-q*6-(fore&&!q?44*prep:0)-9*fall;
  const [kx,ky]=elbow(x+a,y,ex,ey-21,44,40,fore?-1:1);
  along(x+a,y,kx,ky,1.12);lay('M-28-6Q-5-34 27-5L18 56L-25 52L-31 17Z',R,'M-23-12L-9-18L-7 16L15 34L15 56L-22 46Z','M0-13Q17-12 25-5L15 18Z');end();
  along(kx,ky,ex,ey-16,1);lay('M-20-3Q-14-21 20-6L22 41L-24 46Z',R,'M-19 0L-5 4L2 40L-22 40Z','M-10-4L10-9L17 13Z');end();
  at(ex,ey-20,ang+.54*fall);D('M-22-7L16-11L32 11L24 20L-18 20L-24 10Z',R[2]);
  D('M-25 0L-24-16L18-20L22-6Z',G[2],ink,3);F('M-21-14L17-18L6-15L-18-10Z',G[4]);
  for(let i=0;i<3;i++)fang(-7+13*i,9,2.66,.28);end()
 }
 limb(0,1);limb(1,1);
 at(x,y,rot,1,1-.36*fall);
 lay('M-99-25C-61-81 40-35 78-54L116-2Q103 37 55 40L-45 28L-90 35L-110 10Z',R,
 'M-95-20Q-66 10-43 3L-24-7L-15 17L47-19L104 0Q83 33 56 38L-42 26L-86 34L-107 9Z',
 'M-87-32Q-41-71 8-37L-43-38L-32-27L-77-30Z');
 for(let q of [1,-1]){
  const yy=q===1?-103:-67,xx=q===1?-45:-103;
  at(xx-35*prep+33*hit,yy+z.wave*6*q+15*fall,.17*q+.4*hit-.17*prep+.36*fall,.55*q,.55);lionHead(z,false);end()
 }
 fireMane(H,11,-52,.49+.08*z.sway,1.29);
 D('M-22-47L-49 14L-26 40L18 21L35-55Z',G[2]);F('M-39 4L-20-43L-11-30L-23 31Z',G[4]);jewel(-9,-16,15,R);
 at(83+22*hit,-64-15*prep+5*hit+52*fall,-.07-.24*prep+.11*hit+.7*fall,.96);
 lionHead(z,true);end();
 end();
 limb(0,0);limb(1,0);
 at(62+x,y+8,rot,.92);plate(H,R,G,'',2);end()
}
// 初始头部锚点、命中或出射点、一个步态周期的前进距离（按静态宽度折算）
const markers={"robber":[[20,-209],[275,-57],0.479],"xbow":[[20,-209],[244,-136],0.424],"zealot":[[20,-209],[229,-62],0.636],"acolyte":[[20,-209],[282,-181],0.533],"hpriest":[[20,-209],[255,-157],0.607],"hook":[[20,-209],[354,-76],0.493],"badger":[[28,-208],[218,-124],0.354],"golem":[[28,-208],[262,-83],0.354],"zaochi":[[20,-209],[349,-141],0.564],"xingxing":[[14,-180],[201,-107],0.44],"yonghe":[[14,-180],[107,-118],0.44],"youyan":[[14,-180],[201,-107],0.44],"jufu":[[14,-180],[224,-116],0.434],"xg_youyan":[[14,-180],[224,-116],0.431],"shuzao":[[20,-209],[206,-121],0.538],"toujufu":[[14,-180],[224,-116],0.434],"jiaxing":[[14,-180],[201,-107],0.437],"e_shukui":[[20,-209],[213,-133],0.513],"tq_jufu":[[14,-180],[224,-116],0.404],"tq_cong":[[20,-209],[255,-157],0.54],"tq_chen":[[20,-209],[284,-181],0.95],"tq_xing":[[20,-209],[229,-60],0.95],"tq_chao":[[20,-209],[194,-117],0.95],"tq_panzu":[[20,-209],[275,-57],0.491],"tq_panshe":[[20,-209],[244,-136],0.424],"tq_qinwei":[[20,-209],[275,-57],0.491],"tq_tongtou":[[20,-209],[349,-141],0.564],"tq_fuyue":[[20,-209],[243,-79],0.519],"tq_zhurong":[[111,-151],[217,-119],0.509],"tq_ge":[[20,-209],[334,-121],0.422],"tq_chiyou":[[20,-209],[253,-151],0.34],"tq_gonggong":[[20,-209],[316,-112],0.79],"nt_gargoyle":[[17,-177],[208,-91],0.95],"nt_count":[[20,-209],[187,-100],0.95],"nt_witch":[[20,-209],[194,-117],0.95],"nt_rider":[[-17,-213],[215,-162],0.51],"nt_siren":[[20,-209],[118,-185],0.95],"nt_king":[[20,-209],[306,-116],0.504],"nt_twin":[[17,-177],[208,-91],0.95],"nt_head":[[13,-89],[124,-81],0.95],"nt_guard":[[20,-209],[212,-138],0.525],"nt_choir":[[20,-209],[180,-102],0.95],"nt_inspector":[[20,-209],[258,-67],0.535],"nt_crossbow":[[20,-209],[244,-136],0.424],"nt_tamer":[[20,-209],[356,-38],0.456],"nt_stalker":[[20,-209],[244,-136],0.424],"nt_taxman":[[20,-209],[255,-157],0.607],"nt_bruiser":[[20,-209],[277,-57],0.476],"nt_vintner":[[20,-209],[180,-131],0.574],"nt_noble":[[20,-209],[351,-126],0.411],"nt_duelist":[[20,-209],[351,-126],0.411],"nt_mirrorer":[[20,-209],[255,-157],0.54],"nt_reflector":[[20,-209],[212,-138],0.525],"nt_copy":[[20,-209],[255,-157],0.54],"nt_drill":[[20,-209],[279,-57],0.466],"nt_cavalry":[[-9,-215],[251,-179],0.51],"nt_fallen":[[20,-209],[275,-57],0.479],"nt_sister":[[20,-209],[180,-102],0.95],"nt_reviver":[[20,-209],[282,-181],0.95],"nt_sentinel":[[20,-209],[212,-140],0.479],"nt_shade":[[20,-209],[229,-62],0.546],"nt_chaplain":[[20,-209],[282,-181],0.599],"nt_vault":[[20,-209],[246,-78],0.493],"nt_image":[[20,-209],[194,-117],0.95],"nt_star_guard":[[20,-209],[305,-116],0.535],"nt_rider_foot":[[20,-209],[305,-116],0.54],"nt_gargoyle_stone":[[17,-177],[208,-91],0.95],"nt_gargoyle_broken":[[17,-177],[218,-114],0.95],"nt_twin_stone":[[17,-177],[208,-91],0.95]};
for(const key in markers){const [head,hit,stride]=markers[key];Object.assign(meta[key],{head,hit,stride})}
// 逐姿势测得的接地修正。死亡关节动画按局部姿势解算后再对齐地面。
const contacts={"robber":[0,0,0,0,0,0,2,3,3,5,12,26,26,24,26,24,22],"xbow":[0,0,0,0,0,0,2,3,3,5,9,17,24,24,26,24,22],"zealot":[0,0,0,0,0,0,2,3,3,5,14,26,26,24,26,24,22],"acolyte":[0,0,0,0,0,0,2,3,3,7,14,28,26,24,26,24,22],"hpriest":[0,0,0,0,0,0,2,3,3,7,14,26,26,24,26,24,22],"hook":[0,0,0,0,0,2,3,5,5,7,22,36,34,33,33,29,29],"badger":[0,0,1,2,2,2,3,5,7,9,10,26,33,33,34,38,38],"golem":[0,0,1,2,2,2,3,5,7,9,10,10,12,12,14,17,17],"zaochi":[0,0,0,0,0,0,2,3,10,12,12,28,33,29,33,33,33],"xingxing":[0,0,0,0,0,0,2,2,3,3,3,5,9,9,10,14,14],"yonghe":[0,0,0,0,0,0,2,2,3,3,3,5,9,9,10,14,14],"youyan":[0,0,0,0,0,0,2,2,3,3,3,5,9,9,10,14,14],"jufu":[0,0,0,0,0,0,2,2,3,3,3,5,9,9,10,14,14],"xg_youyan":[0,0,0,0,0,0,2,2,3,3,3,5,3,5,5,5,5],"shuzao":[0,0,0,0,0,0,2,3,10,12,12,28,33,29,33,33,33],"toujufu":[0,0,0,0,0,0,2,2,3,3,3,5,9,9,10,14,14],"jiaxing":[0,0,0,0,0,0,2,2,3,3,3,5,3,5,5,5,5],"e_shukui":[0,0,0,0,0,2,3,9,16,17,26,41,45,43,43,43,43],"tq_jufu":[0,0,0,0,0,0,2,2,3,3,3,5,9,9,10,14,14],"tq_cong":[0,0,0,0,0,0,2,3,3,7,14,28,26,24,26,24,22],"tq_chen":[0,0,0,0,0,0,2,16,24,24,17,17,16,14,14,17,17],"tq_xing":[0,0,0,0,0,0,0,0,0,7,14,29,29,28,28,26,26],"tq_chao":[0,0,0,0,0,0,0,3,16,26,33,36,34,33,34,36,36],"tq_panzu":[0,0,0,0,0,0,2,3,3,5,12,26,26,24,26,24,22],"tq_panshe":[0,0,0,0,0,0,2,3,3,5,9,17,24,24,26,24,22],"tq_qinwei":[0,0,0,0,0,0,2,3,10,12,12,28,33,29,33,33,33],"tq_tongtou":[0,0,0,0,0,0,2,3,10,12,12,28,33,29,33,33,33],"tq_fuyue":[0,0,0,0,0,0,2,3,10,12,12,28,33,29,33,33,33],"tq_zhurong":[0,0,0,0,2,2,2,2,2,2,2,2,5,9,9,9,9],"tq_ge":[0,0,0,0,0,2,3,14,22,22,29,47,47,47,47,47,45],"tq_chiyou":[0,0,0,0,0,9,22,33,34,29,34,53,48,47,45,41,40],"tq_gonggong":[0,0,0,1,2,7,9,9,7,9,33,43,41,40,40,34,34],"nt_gargoyle":[0,0,0,0,0,0,2,2,3,3,3,5,9,9,10,12,14],"nt_count":[0,0,0,0,0,10,21,26,24,14,14,34,33,31,31,28,28],"nt_witch":[0,0,2,0,0,0,0,0,2,12,17,33,31,29,29,26,26],"nt_rider":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"nt_siren":[0,0,2,0,0,0,0,0,2,12,17,28,26,24,26,24,22],"nt_king":[0,0,0,0,0,2,3,5,7,9,22,43,40,38,38,34,33],"nt_twin":[0,0,0,0,0,0,2,2,3,3,3,5,9,9,10,12,14],"nt_head":[0,0,0,0,0,0,0,0,0,3,7,14,19,19,19,19,19],"nt_guard":[0,0,0,0,0,2,3,7,14,16,24,40,41,41,41,43,41],"nt_choir":[0,0,2,0,0,0,0,0,2,12,17,26,26,24,26,24,22],"nt_inspector":[0,0,0,0,0,2,2,7,16,17,21,36,40,38,40,40,40],"nt_crossbow":[0,0,0,0,0,0,2,3,3,5,9,17,24,24,26,24,22],"nt_tamer":[0,0,0,0,0,2,2,3,5,7,21,33,33,31,31,28,28],"nt_stalker":[0,0,0,0,0,0,2,3,3,5,9,17,24,24,26,24,22],"nt_taxman":[0,0,0,0,0,0,2,3,3,7,14,26,26,24,26,24,22],"nt_bruiser":[0,0,0,0,0,2,2,3,5,7,19,33,31,29,29,28,26],"nt_vintner":[0,0,0,0,0,0,2,3,3,7,14,28,26,24,26,24,22],"nt_noble":[0,0,0,0,0,0,2,3,3,5,12,26,26,24,26,24,22],"nt_duelist":[0,0,0,0,0,0,2,3,3,5,12,26,26,24,26,24,22],"nt_mirrorer":[0,0,0,0,0,0,2,3,3,7,14,28,26,24,26,24,22],"nt_reflector":[0,0,0,0,0,2,3,5,14,16,22,40,41,40,41,41,41],"nt_copy":[0,0,0,0,0,0,2,3,3,7,14,28,26,24,26,24,22],"nt_drill":[0,0,0,0,0,2,3,9,17,17,22,40,41,40,41,41,41],"nt_cavalry":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"nt_fallen":[0,0,0,0,0,0,2,3,7,10,12,28,33,29,33,33,33],"nt_sister":[0,0,2,0,0,0,0,0,2,12,17,28,26,24,26,24,22],"nt_reviver":[0,0,2,0,0,0,0,0,2,12,17,28,26,24,26,24,22],"nt_sentinel":[0,0,0,0,0,2,3,9,16,17,26,41,45,43,43,43,43],"nt_shade":[0,0,0,0,0,0,2,3,3,5,12,26,26,24,26,24,22],"nt_chaplain":[0,0,0,0,0,0,2,3,3,7,14,26,26,24,26,24,22],"nt_vault":[0,0,0,0,0,2,3,9,17,17,22,40,41,40,41,41,41],"nt_image":[0,0,2,0,0,0,0,0,2,12,17,33,31,29,29,26,26],"nt_star_guard":[0,0,0,0,0,2,3,5,14,16,22,40,41,40,41,41,41],"nt_rider_foot":[0,0,0,0,0,2,3,5,5,7,24,36,34,33,33,31,29],"nt_gargoyle_stone":[0,0,0,0,0,0,2,2,3,3,3,5,9,9,10,12,14],"nt_gargoyle_broken":[0,0,0,0,0,0,2,2,3,3,3,5,9,9,10,12,14],"nt_twin_stone":[0,0,0,0,0,0,2,2,3,3,3,5,9,9,10,12,14]};
function draw(ctx,id,action,p,weight=1){
 let v=cast[id];if(!v)throw Error('unknown folk '+id);g=ctx;g.save();
 try{
 g.lineJoin=g.lineCap='round';
 const z=pose(v,action,p);if(z.x){z.x=weight;z.breath*=weight;z.wave*=weight;z.sway=mix(.605,z.sway,weight)}
 if(v.state==='stone'){z.blink=true;z.breath*=.42;z.sway*=.28;v={...v,c:v.detail==='twin'?K:I,a:M,t:U}}
 if(action==='death'&&contacts[id]){const arr=contacts[id],t=p*(arr.length-1),i=Math.floor(t);g.translate(0,-mix(arr[i],arr[i+1]??arr[i],t-i))}
 if(v.kind==='horse')horse(v,z);
 else if(['ape','brute','garg'].includes(v.kind))beast(v,z);
 else if(v.kind==='lion')lion(v,z);
 else human(v,z);
 }finally{g.restore()}
}
khRigBank.folk={meta,draw};
})();
;
