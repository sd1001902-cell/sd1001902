// 一张地图的四个区，坐标和原版 W2S、战斗场地、地图导航完全共用。
const ydRooms=[
 {key:'gate',x:-1590,y:1160,n:'押解狱门',box:[-870,-285,780,366],w:2040},
 {key:'plague',x:-1590,y:-1210,n:'枯疫牢',box:[-842,-433,842,459],w:2070},
 {key:'court',x:1550,y:1160,n:'断枷刑场',box:[-850,-348,576,370],w:1910},
 {key:'hall',x:1550,y:-1210,n:'镇狱铁殿',box:[-845,-440,845,451],w:2180},
 ...[
 ['pen','妖兽栏',-1450,-3640,730,370],['pool','青泥鼓池',-1680,-6050,838,470],
 ['winch','风眼绞盘',1530,-3860,710,365],['nest','穷奇风巢',1520,-6100,852,485],
 ['post','黑羽驿',4810,-6100,710,365],['raven','双首鸦台',8060,-6570,850,458],
 ['workshop','无面工坊',5000,-3540,725,365],['dance','浑沌舞殿',8230,-3850,855,480],
 ['store','供膳仓',8230,-1030,728,355],['dry','四目旱庭',4710,-1100,832,465],
 ['caravan','运鼎长廊',5920,1080,920,374],['banquet','饕餮大宴',8590,1670,898,522]
 ].map(([key,n,x,y,a,b])=>({key,n,x,y,w:2*a+354,box:[-a,-b,a,b]}))
];
for(const [i,h] of ydRooms.entries()){
 h.reg=1+(i>>2);
 if(i%2)h.boss=RAID_BOSS[i>>1]
}
const ydLocks=[
 {reg:1,x:0,y:-1530,a:'lock',b:'wind'},
 {reg:2,x:3340,y:-6100,a:'gale',b:'post'},
 {reg:3,x:8230,y:-2360,a:'feastDoor',b:'store'}
];
function ydRegion(x,y){return x<3340?(y< -2360?2:1):(y< -2360?3:4)}
function ydUnlocked(g,reg){
 for(let i=1;i<reg;i++)if(!g.gates[i])return false;
 return true
}
function ydLockedMob(g,e){
 // 猎犬虽站在狱门分区内，却在第一道闸后。首领召唤物不另设门禁。
 const reg=e.pk?.o===8?2:e.pk?.reg||e.arena?.reg;
 return !!reg&&!ydUnlocked(g,reg)
}
const ydNodes={
 ...Object.fromEntries(ydRooms.map(h=>[h.key,[h.x,h.y,h.n]])),
 entry:[-2170,2100,'黑山入口'],bridge:[-2170,1440,'押送石桥'],gate:[-1900,1050,'押解狱门'],
 tunnel:[-1900,380,'狱门暗道'],t1:[-2000,-200,'北牢入口'],
 bypass:[-780,1420,'外墙栈道'],cross:[0,1300,'地下囚廊'],
 outer:[2390,940,'外廊'],east:[2700,120,'悬笼栈道'],side:[2610,-851,'铁殿侧门'],
 mid:[0,100,'下层牢笼'],fork:[0,-1120,'双印岔口'],
 lock:[0,-1590,'镇狱闸门'],dogs:[0,-2030,'猎犬哨'],wind:[0,-2670,'风穴入口'],
 // 西线通往鼓池，东线穿过绞盘，中道是可以绕过守卫的迂回路。
 kennel:[-756,-3070,'拴兽坡'],ridge:[-2140,-4620,'石鼓岭'],drain:[-2390,-5480,'青泥水道'],
 gust:[620,-3210,'回风阶'],eye:[60,-4670,'悬索风眼'],flank:[2350,-4640,'翼骨栈道'],
 lung:[-140,-5650,'听风台'],gale:[3040,-6100,'断风闸'],
 // 黑羽驿、鸦台与工坊、舞殿围绕镜井，两路均可先走。
 quill:[3690,-6100,'黑羽驿口'],perch:[6230,-6790,'悬羽梁'],ink:[6030,-5440,'墨池边'],
 blind:[4420,-4710,'无面窄巷'],mirror:[6690,-4780,'镜井'],rope:[8750,-5240,'双索回廊'],
 veil:[6510,-3280,'幕后台'],feastDoor:[8230,-2600,'宴门'],
 // 供膳仓分出两条送膳道。西行至旱庭，东侧远道可以避开粮车。
 pantry:[8230,-2030,'供膳仓门'],ladle:[6530,-1600,'运粮坡'],basin:[4510,350,'枯泉'],
 kiln:[7220,20,'炭窑岔路'],chain:[7430,1260,'鼎桥'],eastCart:[9470,-620,'仓外悬道'],
 rib:[9840,780,'巨牙弯']
};
const ydWays=[
 ['entry','bridge',206],['bridge','gate',166,1],['gate','tunnel',164],['tunnel','t1',164],['t1','plague',168],
 ['bridge','bypass',144,1],['bypass','cross',146],['cross','court',176],['court','outer',160],['outer','east',157],
 ['east','side',155],['side','hall',163],['cross','mid',159],['mid','fork',159],['fork','plague',170],
 ['fork','hall',170],['fork','lock',175],['lock','dogs',175],['dogs','wind',175],
 ['wind','kennel',175],['kennel','pen',184],['pen','ridge',172],['ridge','drain',162],['drain','pool',162],
 ['wind','gust',164],['gust','winch',164],['winch','flank',164],['flank','nest',185],
 ['gust','eye',146],['pen','eye',154],['eye','lung',151],['lung','pool',182],['lung','nest',181],
 ['nest','gale',180],['gale','quill',180],['quill','post',180],
 ['post','perch',175],['perch','raven',182],['raven','rope',158],['rope','dance',166],
 ['post','blind',153],['blind','workshop',165],['workshop','veil',160],['veil','dance',168],
 ['post','ink',165],['ink','mirror',160],['mirror','dance',167],['mirror','raven',158],['mirror','workshop',160],
 ['dance','feastDoor',175],['feastDoor','pantry',175],['pantry','store',175],
 ['store','ladle',184],['ladle','dry',180],['dry','basin',155],['basin','caravan',176],['caravan','chain',187],
 ['chain','banquet',185],['store','kiln',160],['kiln','chain',164],['kiln','ladle',152],
 ['store','eastCart',157],['eastCart','rib',152],['rib','banquet',164]
].map(([a,b,r,hide])=>{const [x,y]=ydNodes[a],[X,Y]=ydNodes[b];return {a,b,x,y,X,Y,r,hide,dx:X-x,dy:Y-y,l:Math.hypot(X-x,Y-y)}});
const ydKeys=Object.keys(ydNodes);
const ydEntry=ydNodes.entry.slice(0,2),ydStarts=['entry','wind','quill','pantry'];
// 哨队按真实路口和桥段布防。阵型垂直于路面，巡逻两端与每名守卫的偏移都落在石栏内。
// 每行：独立队号、起点、终点、沿路的比例（两个值表示巡逻）、队长和两翼。
function ydOutposts(){
 const layout=[
  // 风穴：兽栏路有猎群，绞盘后有角兽。走回风阶、悬索风眼绕行可避开这两支。
  [8.5,'kennel','pen',[0],'nafu','jiao','jiao'],
  [9.5,'pen','ridge',[.58,.99],'jiao','jiao','jiao'],
  [10.5,'lung','pool',[.21],'mafu','qiuyu','tulou'],
  [11.5,'flank','nest',[.03,.29],'tulou','haozhi','haozhi'],
  // 无面廊：北线远射，双索回廊有人守桥；工坊后路绕过镜井的施法者。
  [14.2,'perch','raven',[0,.25],'haozhi','qiuyu','qiuyu'],
  [14.4,'mirror','dance',[0],'heyu','menghuai','menghuai'],
  [15.2,'rope','dance',[0],'nafu','haozhi','qiuyu'],
  [15.4,'blind','workshop',[0,.26],'menghuai','haozhi','haozhi'],
  [16.5,'veil','dance',[0],'tulou','jiao','heyu'],
  // 饕餮宴：西线押粮，正门炭窑有重兵。仓外悬道、巨牙弯保留为更长的空路。
  [19.4,'ladle','dry',[.02,.27],'nafu','yihuai','yihuai'],
  [19.6,'kiln','chain',[0],'nafu','mafu','jiao'],
  [20.5,'basin','caravan',[0,.32],'jiao','jiao','jiao'],
  [21.7,'chain','banquet',[0],'tulou','heyu','haozhi']
 ];
 return layout.map(([o,key,to,ts,chief,left,right])=>{
  const [x,y]=ydNodes[key],[X,Y]=ydNodes[to],a=datan2(Y-y,X-x);
  const dx=dcos(a),dy=dsin(a);
  const points=ts.map(t=>[x+t*(X-x),y+t*(Y-y)]);
  const slot=(id,w,h)=>['t_'+id,Math.round(dx*h-dy*w),Math.round(dy*h+dx*w)];
  return {reg:ydRegion(x,y),o,march:key,aggro:175,
   ...(ts.length===2?{pat:points}:{at:points[0]}),
   mobs:[slot(chief,0,0),slot(left,-58,-42),slot(right,58,-42)]}
 })
}
function ydCreateMap(){
 const at={1:[-1900,1050],3:[-1900,74],5:[938,1175],6:[1700,1130],8:[0,-2070],
  9:[-1520,-3680],13:[4530,-6090],14:[5200,-6240],16:[4800,-3510],18:[5410,-3690],
  19:[8270,-1100],21.5:[6420,1050]};
 const patrols={2:[[-1470,990],[-910,990]],11:[[1410,-3600],[1530,-4100]],21:[[5290,920],[6020,1250]]};
 const packs=RAID_MAP.youdu.packs.map(p=>{
  const k=p.o,data={reg:k===8?1:p.reg,o:k,aggro:k===8?248:k===6?240:190,mobs:p.mobs};
  if(patrols[k])data.pat=patrols[k];else data.at=at[k];
  if(k===8)data.mobs=data.mobs.slice(0,2);
  return data;
 });
 packs.push(...ydOutposts());
 const regions=[[-3360,-2360,3340,3000],[-3360,-8000,3340,-2360],[3340,-8000,10800,-2360],[3340,-2360,10800,3000]]
  .map(([x0,y0,x1,y1],i)=>({id:i+1,n:RAID_MAP.youdu.regions[i].n,x0,y0,x1,y1,scene:'jitan',cp:ydNodes[ydStarts[i]].slice(0,2)}));
 const arenas=RAID_MAP.youdu.arenas.map(({boss,reg,r,o})=>{
  const {x,y,key,n,box:[x0,y0,x1,y1]}=ydRooms.find(h=>h.boss===boss);
  // 整间屋子都是战场，四边就是石栏。r 只给羽岛、泉眼这类落点当远近的尺子。
  return {boss,reg,x,y,r,o,key,n,rim:[[x0,y0],[x1,y0],[x1,y1],[x0,y1]],
   edges:[{nx:0,ny:-1,h:-y0},{nx:1,ny:0,h:x1},{nx:0,ny:1,h:y1},{nx:-1,ny:0,h:-x0}]}
 });
 return {w:22000,h:16200,hpK:4.5,dmgK:1.5,entry:ydEntry,regions,walls:[],islands:[],packs,arenas}
}
// 正式版保留 RAID_MAP.youdu 的地标与周进度键，旧档和其他团本沿用原校验。
const YD_MAP=ydCreateMap();
const ydVisitFlags={freed:'ydFreed',winch:'ydWinch',mask:'ydMask',supply:'ydSupply'};
function ydRecord(g,ch){
 if(!ch||!g.ydDirty)return false;
 const week=raidWeek(ch,g.heroic),v={};
 for(const [key,flag] of Object.entries(ydVisitFlags))if(g[flag])v[key]=true;
 week.khLandVisit={...week.khLandVisit,[g.dgId]:v};
 g.ydDirty=false;
 return true
}
function ydFace(g,x,y){
 const reg=g.region.id;
 const next=g.bossU.find(e=>e.alive&&e.arena.reg===reg)||ydLocks.find(l=>l.reg===reg);
 g.r3.head=g.ydCP==='entry'||!next?-PI/2:datan2(next.y-y,next.x-x);
 for(const u of g.party)u.face=g.r3.head
}
function ydInit(g,done=[],visit){
 const first=g.map.regions.find(r=>!g.gates[r.id])||g.map.regions[3],reg=first.id;
 const down=g.map.arenas.find(a=>a.reg===reg&&done.includes(a.boss));
 g.ydRaid=true;g.ydStartReg=1;g.ydCP=down?.key||ydStarts[reg-1];
 // 普通、英雄各自续打，过滤本周其他团本的首领。已清分区仍可回看。
 g.ydKills=[...new Set(done.filter(id=>g.map.arenas.some(a=>a.boss===id)))];
 for(const [key,flag] of Object.entries(ydVisitFlags))g[flag]=visit?.[key]===true;
 g.ydPath=null;g.ydDest=null;g.ydStop=0;g.ydDirty=false;
 g.ydCPxy=ydNodes[g.ydCP].slice(0,2);g.region=first;
 g.stage.n=ydNodes[g.ydCP][2];g.ydWipes=0;g.ydBrief=null;g.ydVisited=reg;g.ydDoorTimes={};
 const [x,y]=g.ydCPxy;g.door={x,y};
 ydFace(g,x,y);
 let j=0;
 for(const u of g.party){
  const a=u===g.player?[0,-96]:[((j%3)-1)*96,Math.floor(j++/3)*70-23];
  u.x=u.px=x+a[0];u.y=u.py=y+a[1];ydClamp(g,u);
  u.px=u.x;u.py=u.y;if(u.pet)Object.assign(u.pet,{x:u.x,px:u.x,y:u.y,py:u.y});
 }
 ydElitesInit(g)
}
function ydNote(g,s){g.ydBrief={s,end:g.t+3.6}}
function ydInside(x,y,m=0){
 for(const h of ydRooms){
  if(x>=h.x+h.box[0]+m&&x<=h.x+h.box[2]-m&&y>=h.y+h.box[1]+m&&y<=h.y+h.box[3]-m)return true;
 }
 for(const w of ydWays){
  const dx=x-w.x,dy=y-w.y,k=clamp((dx*w.dx+dy*w.dy)/(w.l*w.l),0,1);
  if((dx-k*w.dx)**2+(dy-k*w.dy)**2<=(w.r-m)**2)return true;
 }
 return false
}
function ydFree(x,y,X,Y,m=6){
 const d=Math.hypot(X-x,Y-y),n=Math.ceil(d/41);
 // 从房间边缘斜上桥时，首个常规采样可能已经越过栏杆，先检查角色的起步脚点。
 if(m>0&&d>4&&!ydInside(x+4*(X-x)/d,y+4*(Y-y)/d,m))return false;
 for(let i=1;i<n;i++)if(!ydInside(x+(X-x)*i/n,y+(Y-y)*i/n,m))return false;
 return true
}
// 瞬步、翻滚、冲锋先沿原射线找第一处崖沿。直接将落点投到最近的地面会把人吸到对岸。
// 平走和骑乘单帧都不到 20；重整和首领收队会同步 px/py，均不走这条分支。
// 三道闸分别朝北、东、南；闸外的守军留在原区，不随队员的移动限制被挤入前区。
function ydBlocked(g,x,y,m){
 if(!g.gates[1]&&Math.abs(x)<360&&y< -1530+m&&y> -2670)return 1;
 if(!g.gates[2]&&x>3340-m&&x<4040&&Math.abs(y+6100)<370)return 2;
 if(!g.gates[3]&&y> -2360-m&&y< -1630&&Math.abs(x-8230)<350)return 3;
 return 0
}
function ydStopAtDoor(g,u,m){
 const gate=ydBlocked(g,u.x,u.y,m);
 if(gate===1)u.y=-1530+m;
 if(gate===2)u.x=3340-m;
 if(gate===3)u.y=-2360-m
}
function ydClipMove(g,u,m){
 const dx=u.x-u.px,dy=u.y-u.py,d2=dx*dx+dy*dy;
 if(d2<=400||!ydInside(u.px,u.py,m))return false;
 const clear=t=>{
  const x=u.px+dx*t,y=u.py+dy*t;
  return !ydBlocked(g,x,y,m)&&ydInside(x,y,m)
 };
 const n=Math.ceil(Math.sqrt(d2)/6);
 for(let i=1;i<=n;i++)if(!clear(i/n)){
  let a=(i-1)/n,b=i/n;
  for(let j=0;j<10;j++){
   const t=(a+b)/2;if(clear(t))a=t;else b=t
  }
  u.x=u.px+dx*a;u.y=u.py+dy*a;u.dash=null;
  return true
 }
 return false
}
function ydClamp(g,u,m=Math.min(u.r||0,44)){
 if(u.team===0&&u.px!=null&&ydClipMove(g,u,m))return;
 if(u.team!==1)ydStopAtDoor(g,u,m);
 const x=u.x,y=u.y;
 if(ydInside(x,y,m))return;
 let best=Infinity;
 const near=(X,Y)=>{const d=(X-x)**2+(Y-y)**2;if(d<best){best=d;u.x=X;u.y=Y}};
 for(const h of ydRooms)near(clamp(x,h.x+h.box[0]+m,h.x+h.box[2]-m),clamp(y,h.y+h.box[1]+m,h.y+h.box[3]-m));
 for(const w of ydWays){
  const k=clamp(((x-w.x)*w.dx+(y-w.y)*w.dy)/(w.l*w.l),0,1),X=w.x+k*w.dx,Y=w.y+k*w.dy;
  const f=Math.min(1,(w.r-m-.01)/(Math.hypot(x-X,y-Y)||1));near(X+f*(x-X),Y+f*(y-Y))
 }
 if(u.team!==1)ydStopAtDoor(g,u,m);
}
function ydNearest(x,y){
 let best=Infinity,key;for(const k of ydKeys){const [X,Y]=ydNodes[k],d=(x-X)**2+(y-Y)**2;if(d<best){key=k;best=d}}
 return key
}
function ydRoomName(p){
 for(const h of ydRooms)if(p.x>=h.x+h.box[0]&&p.x<=h.x+h.box[2]&&p.y>=h.y+h.box[1]&&p.y<=h.y+h.box[3])return h.n;
 return ydNodes[ydNearest(p.x,p.y)][2]
}
// 寻路端点可以落在任意桥段上。先建立通视边，再按各段实际长度择路。
function ydRoute(p,dest,avoid=false){
 const nodes=ydNodes,cost={},prev={},left=new Set(ydKeys);
 for(const id of ydKeys){
  const [x,y]=nodes[id];let d=Math.hypot(x-p.x,y-p.y);
  // 最长一段桥长 2254。队友重算路线时需看得到前端节点，免得回头找来路。
  cost[id]=d<2560&&ydFree(p.x,p.y,x,y,Math.min(p.r||8,44))?d:Infinity;
  if(avoid&&id==='gate')cost[id]=Infinity;
  if(avoid&&p.y>800&&p.x< -1100&&id==='bypass'&&p.y>1540)cost[id]=Infinity
 }
 while(left.size){
  let k;for(const id of left)if(!k||cost[id]<cost[k])k=id;
  if(cost[k]===Infinity||k===dest)break;left.delete(k);
  for(const w of ydWays){
   const q=w.a===k?w.b:w.b===k?w.a:null;
   if(!q||!left.has(q)||avoid&&q==='gate')continue;
   const d=cost[k]+w.l;if(d<cost[q]){cost[q]=d;prev[q]=k}
  }
 }
 if(!Number.isFinite(cost[dest]))return avoid?ydRoute(p,dest):[];
 const path=[];for(let k=dest;k;k=prev[k])path.unshift(k);
 return path
}
function ydStartPath(g,key,via){
 const p=g.player;
 if(!via&&key==='hall'&&p.y>1280&&p.x< -1210)via='bypass';
 if(!ydNodes[key]||via&&!ydNodes[via])return;
 for(const id of [key,via])if(id){
  const reg=ydRegion(...ydNodes[id]);
  if(!ydUnlocked(g,reg)||(id==='dogs'||id==='lock')&&!g.gates[1])return ydNote(g,'先击败本区两位首领，解开封印')
 }
 let path=ydRoute(p,via||key,via==='bypass');
 if(via&&via!==key)path.push(...ydRoute({x:ydNodes[via][0],y:ydNodes[via][1]},key,via==='bypass').filter(k=>k!==via));
 if(!path.length)return;
 g.ydDest=key;g.ydPath=path;g.khRegrouping=false;g.ydStop=0;
}
function ydStep(g){
 const p=g.player,I=g.input;
 if(!p.alive||g.state!=='play')return;
 if(Math.abs(I.mx)+Math.abs(I.my)>.05){
   g.ydPath=null;g.ydDest=null;g.ydStop=g.t+1.35;return
 }
 if(raidFighting(g)||g.seal)return;
 if(g.auto){
  if(g.t<g.ydStop||g.calm<2.0){p.mx=p.my=0;return}
  if(!g.ydDest){
   const a=g.bossU.find(e=>e.alive&&ydUnlocked(g,e.arena.reg));
   if(a)ydStartPath(g,a.arena.key)
  }
 }
 if(!g.ydPath?.length||p.stun>0||p.dash||p.kb||p.cast)return;
 const key=g.ydPath[0],last=g.ydPath.length===1,[x,y]=ydNodes[key];
 const boss=last&&g.bossU.find(e=>e.alive&&e.arena.x===x&&e.arena.y===y);
 const d=Math.hypot(p.x-x,p.y-y);
 if(d<=(boss?285:last?44:65)){
  p.mx=p.my=0;g.ydPath.shift();
  if(!last)return;
  g.ydDest=null;g.ydPath=null;
  if(boss&&g.auto){I.pull=1;I.ntPullId=boss.id}
  else if(!g.auto)ydNote(g,boss?'抵达'+ydNodes[key][2]+'，点「开打」接战':'抵达'+ydNodes[key][2]);
  return
 }
 if(!ydFree(p.x,p.y,x,y,1)&&(!g.ydNextFix||g.t>=g.ydNextFix)){
  g.ydNextFix=g.t+1;const path=ydRoute(p,key);
  if(path.length>1){g.ydPath.unshift(...path.slice(0,-1));return}
 }
 moveTo(p,x,y,5);
}
function ydRaidTick(g,dt){
 ydElitesTick(g,dt);
 // 首领与队员的碰撞推离晚于移动限位。在封场边缘再收住被推出去的脚点。
 const seal=g.seal;
 if(seal?.closed)for(const u of g.party)if(u.alive&&u.sealIn&&dist(u,seal)>seal.r-u.r)clampMap(g,u);
 // 宠物不在 units 内，原版的 petTick 不调用 clampMap。召回或扑咬时同步插值起点。
 for(const u of g.party)if(u.alive&&u.pet){
  const pet=u.pet;
  ydClamp(g,pet,12);
  if((pet.x-pet.px)**2+(pet.y-pet.py)**2>400||!ydInside(pet.px,pet.py)){
   pet.px=pet.x;pet.py=pet.y
  }
 }
 const p=g.player;
 for(const e of g.bossU)if(!e.alive&&!g.ydKills.includes(e.mob)){
  g.ydKills.push(e.mob);
  g.ydCP=e.arena.key;g.ydCPxy=[e.arena.x,e.arena.y];g.door={x:e.arena.x,y:e.arena.y};
  g.ydPath=null;g.ydDest=null;
  const r=e.arena.reg,next=g.map.regions[r];
  if(g.gates[r])g.ydDoorTimes[r]=g.t;
  ydNote(g,g.gates[r]?(next?'双印已解，前往'+next.n:'幽都狱已破'):'一道封印已解，本区还剩一位首领')
 }
 if(!g.seal&&!raidFighting(g)){
  // 脱战后丢弃上一场的战斗站位，避免下一组开打时仍然折回旧战场。
  for(const u of g.party)if(u.ai){u.ai.goal=null;u.ai.dz=0}
  const area=ydRoomName(p);
  if(g.stage.n!==area)g.stage.n=area;
  const reg=ydRegion(p.x,p.y);
  if(reg>g.ydVisited&&ydUnlocked(g,reg)){
   if(reg===g.ydVisited+1&&g.gates[reg-1])raidTripStart(g,'prison',g.map.regions[reg-1]);
   g.ydVisited=reg;g.ydCP=ydStarts[reg-1];g.ydCPxy=ydNodes[g.ydCP].slice(0,2);
   g.door={x:g.ydCPxy[0],y:g.ydCPxy[1]}
  }
 }
}
function ydFollow(g,u,x,y,stop){
 const m=Math.min(u.r||0,44);
 if(ydFree(u.x,u.y,x,y,m))return moveTo(u,x,y,stop);
 // 队员刚离开战斗时可能还站在房间角落。寻找双方都看得见的桥面转折点，
 // 不必绕回房间正中。移动仍经过原有的悬崖、门禁与碰撞判定。
 const d=Math.hypot(x-u.x,y-u.y);
 if(d<1300){
  let best=d+770,next;
  for(const w of ydWays){
   if(Math.min(w.x,w.X)-1100>u.x||Math.max(w.x,w.X)+1100<u.x||
      Math.min(w.y,w.Y)-1100>u.y||Math.max(w.y,w.Y)+1100<u.y)continue;
   for(let i=0,n=Math.ceil(w.l/100);i<=n;i++){
    const a=w.x+w.dx*i/n,b=w.y+w.dy*i/n,k=Math.hypot(a-u.x,b-u.y);
    if(k<30||k>1100)continue;
    const len=k+Math.hypot(x-a,y-b);
    if(len<best&&ydFree(u.x,u.y,a,b,m)&&ydFree(a,b,x,y,m)){next=[a,b];best=len}
   }
  }
  if(next)return moveTo(u,...next,7)
 }
 const end=ydNearest(x,y);
 if(!u.ydTrail||u.ydTrail.end!==end||u.ydTrail.t<g.t){
  u.ydTrail={end,t:g.t+.6,path:ydRoute(u,end)}
 }
 const a=u.ydTrail.path;
 while(a.length&&Math.hypot(u.x-ydNodes[a[0]][0],u.y-ydNodes[a[0]][1])<55)a.shift();
 return a.length?moveTo(u,ydNodes[a[0]][0],ydNodes[a[0]][1],7):moveTo(u,x,y,stop)
}
