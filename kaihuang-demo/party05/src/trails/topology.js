// 只装载本局实际走的两条支路。地图坐标与角色世界坐标始终通过 plane/unproj 互换。
let ribbon,way,rooms,groups,footprints,twPlates,twRoads,twA=5,twB=10;
const twBranch={3:'古树祭坛',4:'星陨大道',5:'悬崖栈道',9:'水晶矿洞',10:'矿坑吊桥'};
const twArtSize=[[1488,710],[1743,831],[1000,1000],[1576,752],[1258,710],[1290,740],[1310,768],[1230,690],[1180,660],[1346,790],[1330,746],[1320,806],[1390,736],[1890,1010],[1140,734],[1140,734],[1140,734]];
function twConfigure(a,b,level){
 if(twRealm!=='ruins')return twRealmConfigure(a,b);
 twA=a;twB=b;
 const left=a!==5,ox=left?SX-(a===3?230:744):0,oy=left?1490:0;
 const shift=([x,y])=>[x+ox,y+oy];
 const hall=(y,h,w=440,x=SX)=>[[x-w,y-h*.47],[x-w*.65,y-h],[x+w*.65,y-h],[x+w,y-h*.46],[x+w,y+h*.49],[x+w*.61,y+h],[x-w*.63,y+h],[x-w,y+h*.48]];
 const lane=(n,s,r=106,x=SX)=>[[x-r,n],[x+r,n],[x+r,s],[x-r,s]];
 const plate=(tex,y,x=SX)=>{let [w,h]=twArtSize[tex];return {tex,art:[x-w/2,y-h*(tex===13?.51:.53),w,h]}};
 const road=(top,bot,kind=0,width=229,x=SX)=>twRoads.push({x,top,bot,kind,width});
 twPlates=[];twRoads=[];
 ribbon=rightRibbon.slice();way=rightWay.slice();
 rooms=rightRooms.map((r,i)=>({...r,zone:[2,a,6,7][i],tex:i}));
 groups=rightGroups.map(s=>s.slice());
 if(left){
   rooms[0]={...rooms[0],art:[ox,oy,1488,710],at:shift(rooms[0].at),gate:0};
   groups=groups.slice(0,2).map(([r,x,y,...s])=>[r,x+ox,y+oy,...s]);
   ribbon=[rightRibbon[0].map(shift),lane(1150,oy+390,a===3?71:136),hall(1030,188,384),lane(375,905,a===3?84:174),hall(238,216,402),lane(-240,130,a===3?92:173),hall(-334,190,388),...rightRibbon.slice(10)];
   way=[shift([730,575]),shift([561,418]),[SX,oy+351],[SX,oy+194],[SX,1180],[SX,1020],[SX,860],[SX,560],[SX,370],[SX,181],[SX,80],[SX,-160],[SX,-328],[SX,-476],...rightWay.slice(16)];
   rooms[1]={name:twBranch[a],zone:a,at:[SX,1230],gate:6,...plate(a===3?4:5,1030)};
   twPlates.push({...plate(a===3?5:4,238),flip:true},plate(a===3?4:5,-356));
   road(1110,oy+371,0,a===3?160:299);road(324,923,0,a===3?184:370);road(-235,104,0,a===3?199:367);
   rooms[2].gate=11;rooms[3].gate=14;
   const mobs=a===3?['acolyte acolyte zealot zealot','hpriest zealot zealot','hpriest acolyte zealot zealot']:['zealot zealot zealot zealot zealot acolyte','zealot zealot zealot zealot shard shard','zealot zealot zealot zealot acolyte acolyte'];
   // 20 层星陨大道三波各少一名近战信徒。组号和镇压不变，改路也从原配置重建。
   if(level===20&&a===4)for(let i=0;i<mobs.length;i++)mobs[i]=mobs[i].replace(/^zealot /,'');
   groups.push([1,SX-58,1015,500,mobs[0]],[1,SX+59,245,500,mobs[1]],[1,SX,-357,500,mobs[2]],...rightGroups.slice(4).map(s=>s.slice()))
 }
 const zone=(id,name,y,tex,entry,polys,steps,packs)=>{
   const n=rooms.length;
   ribbon.push(...polys);way.push(...steps.map(v=>typeof v==='number'?[SX,v]:[SX+v[0],v[1]]));
   rooms.push({zone:id,name,at:[SX,entry],gate:ribbon.length-1,...plate(tex,y)});
   for(const [dx,cy,pct,m] of packs)groups.push([n,SX+dx,cy,pct*100,m]);
 };
 zone(8,'地下矿道',-2790,6,-2520,[lane(-2590,-2010,92),hall(-2770,247,454)],[-2070,-2340,-2570,[-86,-2660],[86,-2880],-2955],[[-98,-2650,5,'shard shard shard acolyte'],[119,-2895,5,'zealot zealot shard shard']]);
 road(-2605,-2090,1,208);
 const cave=b===9;
 zone(b,twBranch[b],-3500,cave?7:8,-3275,[lane(-3360,-2930,87),hall(-3488,207,379),lane(-4030,-3631,cave?119:65),hall(-4154,208,393)],[-3190,-3360,-3510,-3650,-3830,-4010,-4160,-4330],cave?
 [[-75,-3510,7,'shardmom shard shard shard'],[0,-4158,8,'zealot cboar zealot']]:
 [[-65,-3510,5,'zealot zealot zealot acolyte'],[0,-3830,5,'zealot greymane zealot zealot'],[76,-4168,5,'zealot zealot acolyte acolyte']]);
 twPlates.push(plate(cave?7:8,-4160));road(-3345,-2970,cave?1:2,196);road(-4000,-3653,cave?1:2,cave?251:156);
 zone(11,'地下暗河',-4880,9,-4636,[lane(-4705,-4255,98),hall(-4876,246,470)],[-4520,-4690,[-81,-4765],[114,-4970],-5050],[[-93,-4770,7,'shard shard shard acolyte'],[132,-4986,7,(a===4?'':'zealot ')+'zealot zealot acolyte shard']]);
 road(-4696,-4320,cave?1:2,219);
 zone(12,'诸怀兽栏',-5650,12,-5442,[lane(-5500,-5000,109),hall(-5650,258,455)],[-5330,-5490,-5650,-5810],[[0,-5650,0,'tusk']]);road(-5480,-5088,0,237);
 zone(13,'登星长阶',-6500,10,-6269,[lane(-6390,-5755,100),hall(-6490,223,425)],[-6060,-6350,[-78,-6420],[103,-6588],-6660],[[-98,-6410,7,'zealot zealot acolyte acolyte'],[124,-6600,8,'shard shard shard hpriest']]);road(-6320,-5820,0,220);
 zone(14,'观星殿',-7790,11,-7520,[lane(-7640,-6610,130),hall(-7773,252,474)],[-7020,-7410,-7600,[-100,-7670],[100,-7890],-7980],[[-126,-7660,5,'hook zealot zealot acolyte'],[126,-7900,6,'shardmom shard shard hpriest']]);road(-7580,-6675,0,276);
 zone(15,'封印星台',SY,13,SY+208,[lane(SY+222,-7918,116),Array.from({length:40},(_,i)=>[SX+500*Math.cos(TAU*i/40),SY+500*KY*Math.sin(TAU*i/40)])],[-8260,SY+266,SY+147,SY-70*KY],[[0,SY-70*KY,0,'golem']]);road(SY+304,-7990,0,251);
 // 正常主路正好 100%。侧翼守卫可替换被绕开的小怪，不计入默认清怪路线。
 for(const [room,dx,y,mobs] of [
   [8,-302,-6540,'zealot zealot acolyte'],
   [8,320,-6430,'shard shard shard acolyte'],
   [9,-308,-7850,'zealot zealot hpriest'],
   [9,304,-7640,'acolyte zealot zealot shard']
 ]){
   const group=[room,SX+dx,y,500,mobs];group.extra=true;
   groups.splice(groups.findIndex(p=>p[0]>room),0,group)
 }
 let count={};for(const s of groups){s.pack=count[s[0]]||0;count[s[0]]=s.pack+1}
 footprints=twFootprints(ribbon);
 twPlates.push(...rooms);
}
twConfigure(5,10);
function twRoom(p){
 if(twRealm!=='ruins')return twRealmRoom(p);
 const [x,y]=plane(p);
 if(y<-2180){for(let j=rooms.length-1;j>=4;j--)if(y<rooms[j].at[1]+95)return j;return 3}
 return y< -1640?3:y< -661?2:(twA===5?x>1546:y<1550)?1:0
}
function twLocked(g,which){
 const q=g.tw,idx=which==='a'?1:5;
 return g.state!=='play'||Math.max(q.where,q.reached||0)>=idx||q.next>groups.findIndex(s=>s[0]===idx)||q.beaten.some((v,i)=>v&&groups[i][0]===idx)
}
function twChoose(g,a,b){
 const q=g.tw;
 if(![3,4,5].includes(a)||![9,10].includes(b)||g.pull||g.state!=='play'||(a!==q.a&&twLocked(g,'a'))||(b!==q.b&&twLocked(g,'b')))return false;
 if(q.a===a&&q.b===b)return true;
 twDropChain(g);
 const n=groups[q.next][0],old=rooms[0].at,refresh=(n===1&&a!==q.a)||(n===5&&b!==q.b);
 if(refresh){twUnload(g,n);if(n===5)q.wall=null}
 const saved=new Map(groups.map((s,i)=>[rooms[s[0]].zone+'/'+s.pack,[q.beaten[i],q.skipped[i]]]));
 twConfigure(a,b,g.ks?.lv);
 const dx=rooms[0].at[0]-old[0],dy=(rooms[0].at[1]-old[1])/KY;
 q.a=a;q.b=b;q.selectedRoom=null;
 const kept=groups.map(s=>saved.get(rooms[s[0]].zone+'/'+s.pack));
 q.beaten=kept.map(v=>!!v?.[0]);q.skipped=kept.map(v=>!!v?.[1]);
 twOpenRoad(g);
 if(dx||dy){
   CAM.x+=dx;CAM.y+=dy;
   for(const u of new Set([...g.units,...g.party.map(u=>u.pet).filter(Boolean)])){
    u.x+=dx;u.y+=dy;u.px+=dx;u.py+=dy;if(u.hx!=null){u.hx+=dx;u.hy+=dy}
    twClamp(g,u)
   }
 }
 twLoad(g);
 g.five.walk=g.five.order=false;twContext(g);return true
}
