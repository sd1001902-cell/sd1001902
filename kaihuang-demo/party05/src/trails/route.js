/* @include trails/difficulty.js */
/* @include trails/guardians.js */
/* @include trails/high-boss.js */
// 五座秘境共用投影坐标，进入内核时做一次反投影。
const SX=3298,SY=-8900;
const unproj=(x,y)=>({x:x-SX,y:(y-SY)/KY});
const plane=u=>[u.x+SX,u.y*KY+SY];
const rightRibbon=[
 // 沿凸多边形顺序连接。画面中高出的灯、护栏和悬崖均不可走。
 [[179,363],[257,290],[1080,269],[1270,295],[1285,488],[1132,615],[912,673],[580,668],[344,595],[176,471]],
 [[1040,318],[1101,225],[1290,213],[1380,288],[1190,415]],
 [[1110,255],[1215,152],[1338,86],[1404,157],[1272,259],[1163,329]],
 [[1288,121],[1482,29],[1545,15],[1570,99],[1372,177]],
 [[1451,50],[1665,-46],[1769,33],[1600,96],[1458,141]],
 [[1608,-11],[1798,-106],[1842,19],[1736,75],[1650,53]],
 [[1674,-165],[1786,-276],[2071,-291],[2215,-253],[2336,-144],[2266,3],[2128,56],[1772,51],[1687,-64]],
 [[2204,-222],[2690,-298],[2780,-237],[2710,-204],[2263,-146]],
 [[2688,-299],[2803,-450],[3152,-487],[3289,-432],[3321,-349],[3198,-222],[3021,-184],[2835,-190],[2710,-235]],
 [[3064,-435],[3171,-490],[3260,-494],[3332,-480],[3320,-403],[3162,-354]],
 [[3227,-494],[3196,-690],[3395,-690],[3357,-473],[3236,-448]],
 [[3206,-665],[3211,-822],[3384,-822],[3382,-660]],
 [[3182,-916],[3425,-916],[3392,-775],[3202,-775]],
 [[2950,-919],[2966,-1222],[3113,-1312],[3495,-1312],[3660,-1192],[3662,-944],[3434,-835],[3173,-835]],
 [[3150,-1210],[3189,-1438],[3416,-1438],[3452,-1210]],
 [[3208,-1398],[3225,-1677],[3372,-1677],[3394,-1398]],
 [[3075,-1917],[3512,-1917],[3500,-1725],[3396,-1647],[3189,-1647],[3070,-1744]],
 [[2630,-1963],[2720,-2080],[2990,-2114],[3512,-2108],[3776,-2041],[3948,-1950],[3871,-1841],[3592,-1756],[3000,-1762],[2778,-1814]]
];
const rightWay=[[730,575],[918,398],[1145,310],[1212,263],[1350,142],[1482,85],[1655,10],[1788,-29],[1970,-107],[2180,-162],[2292,-195],[2545,-236],[2721,-246],[2944,-312],[3135,-394],[3263,-473],[3300,-571],[3298,-692],[3298,-886],[3298,-1120],[3298,-1349],[3298,-1560],[3298,-1770],[3298,-1973]];
const rightRooms=[
 {name:'破碎广场',art:[0,0,1488,710],at:[744,569],gate:1},
 {name:'悬崖栈道',art:[1632,-630,1743,831],at:[1756,-11],gate:8},
 {name:'残破山门',art:[2798,-1630,1000,1000],at:[3298,-787],gate:14},
 {name:'朱厌巢穴',art:[2510,-2382,1576,752],at:[3298,-1750],gate:17}
];
const rightGroups=[
 [0,515,397,500,'zealot zealot zealot acolyte'],
 [0,991,364,500,'shard shard shard zealot'],
 [1,1990,-152,700,'greymane zealot zealot'],
 [1,2960,-320,800,'hook acolyte acolyte'],
 [2,3090,-975,500,'zealot zealot acolyte acolyte'],
 [2,3466,-1192,500,'hook zealot zealot zealot acolyte'],
 [3,3298,-2011,0,'badger']
];
const twFootprints=ribbon=>ribbon.map(v=>({v,l:Math.min(...v.map(t=>t[0])),r:Math.max(...v.map(t=>t[0])),a:Math.min(...v.map(t=>t[1])),b:Math.max(...v.map(t=>t[1]))}));
function twIn(i,x,y){
 const p=footprints[i];
 if(x<p.l-.01||x>p.r+.01||y<p.a-.01||y>p.b+.01)return false;
 const v=p.v;
 for(let k=0,j=v.length-1;k<v.length;j=k++)if((v[k][0]-v[j][0])*(y-v[j][1])-(v[k][1]-v[j][1])*(x-v[j][0])<-.1)return false;
 return true
}
function twFind(g,x,y){for(let i=g.tw.last;i>=0;i--)if(twIn(i,x,y))return i;return -1}
function twFree(g,x,y,X,Y){
 // 桥面与平台都是凸多边形。只走相互覆盖的线段，不能隔着桥边的窄缝“看见”目标。
 // 每次从已走到的点向前延伸到最远的出边。通常一个面就能走完，无需按距离逐点采样。
 const dx=X-x,dy=Y-y;
 let t=0;
 for(let step=0;step<=g.tw.last;step++){
   const px=x+dx*t,py=y+dy*t;
   let far=t;
   for(let i=g.tw.last;i>=0;i--){
     const p=footprints[i];
     if(px<p.l-.01||px>p.r+.01||py<p.a-.01||py>p.b+.01)continue;
     const v=p.v;
     let exit=1;
     for(let k=0,j=v.length-1;k<v.length;j=k++){
       const ax=v[j][0],ay=v[j][1],ex=v[k][0]-ax,ey=v[k][1]-ay;
       const a=ex*(py-ay)-ey*(px-ax)+.1;
       if(a<0){exit=t;break}
       const b=ex*(Y-ay)-ey*(X-ax)+.1;
       if(b<0){
         exit=Math.min(exit,t+(1-t)*a/(a-b));
         if(exit<=far)break
       }
     }
     if(exit>=1)return true;
     if(exit>far)far=exit
   }
   if(far<=t)return false;
   t=far
 }
 return false
}
function twNear(g,x,y,first=0,last=g.tw.last){
 // 先确认目标是否已在路面上。每块地的任一顶点都能给出最近距离的上界。
 let bound=Infinity;
 for(let i=last;i>=first;i--){
   if(twIn(i,x,y))return [x,y];
   const a=footprints[i].v[0],q=(x-a[0])**2+(y-a[1])**2;
   if(q<bound)bound=q
 }
 // 包围盒到目标的最短距离仍超过上界时，整块地都不用投影。保留原遍历次序处理等距接缝。
 let d=Infinity,rx=x,ry=y;
 for(let i=last;i>=first;i--){
   const p=footprints[i],dx=x<p.l?p.l-x:x>p.r?x-p.r:0,dy=y<p.a?p.a-y:y>p.b?y-p.b:0;
   if(dx*dx+dy*dy>bound+1e-7)continue;
   const v=p.v;
   for(let k=0,j=v.length-1;k<v.length;j=k++){
     const a=v[j][0],b=v[j][1],u=v[k][0]-a,w=v[k][1]-b;
     const f=clamp(((x-a)*u+(y-b)*w)/(u*u+w*w),0,1),X=a+f*u,Y=b+f*w,d2=(x-X)**2+(y-Y)**2;
     if(d2<d){d=bound=d2;rx=X;ry=Y}
   }
 }
 return [rx,ry]
}
function twClamp(g,u){
 let [X,Y]=plane(u),x=u.px+SX,y=u.py*KY+SY;
 if(!Number.isFinite(x+y)||twFind(g,x,y)<0){[x,y]=twNear(g,X,Y)}
 // 普通本开战后封住当前场地。还在桥上的队员仍可进场。
 const floor=g.tw.floor;
 if(g.pull&&floor>=0&&twIn(floor,x,y)&&!twIn(floor,X,Y)){
   [X,Y]=twNear(g,X,Y,floor,floor)
 }
 const n=Math.max(1,Math.ceil(Math.hypot(X-x,Y-y)/8)),vx=(X-x)/n,vy=(Y-y)/n;
 for(let j=0;j<n;j++){
  if(twFind(g,x+vx,y+vy)>=0){x+=vx;y+=vy;continue}
  const [a,b]=twNear(g,x+vx,y+vy);
  if((a-x)**2+(b-y)**2<115){x=a;y=b}
 }
 u.x=x-SX;u.y=(y-SY)/KY
}
function twNearestWaypoint(g,x,y){
 let d=Infinity,j=0;
 // 最近的路点通常就在当前桥段，只在隔墙时才逐个试线。
 for(let k=0;k<way.length;k++){
   const p=way[k],q=(x-p[0])**2+(y-p[1])**2;
   if(q<d){j=k;d=q}
 }
 if(way.length&&twFree(g,x,y,way[j][0],way[j][1]))return j;
 d=Infinity;j=0;
 for(let k=0;k<way.length;k++){
 const [a,b]=way[k],q=(x-a)**2+(y-b)**2;
 if(q<d&&twFree(g,x,y,a,b)){j=k;d=q}
 }
 return j
}
// 所有指路标记都使用角色实际要走的这一段。plane 已含纵向投影。
function twStep(g,x,y,X,Y,stop){
 [X,Y]=twNear(g,X,Y);
 if(!twFree(g,x,y,X,Y)){
 let i=twNearestWaypoint(g,x,y),j=twNearestWaypoint(g,X,Y),dir=Math.sign(j-i);
 if(dir)while(i!==j&&twFree(g,x,y,...way[i+dir]))i+=dir;
 [X,Y]=way[i];stop=4
 }
 return {tx:X,ty:Y,stop}
}
function twMove(g,u,X,Y,stop=12){
 khShun=khShunFor(g,u);
 const step=twStep(g,...plane(u),X,Y,stop);
 khShun=null;
 return moveTo(u,step.tx-SX,(step.ty-SY)/KY,step.stop)
}
// 二号场地保留原来的站位。自动开怪和箭头都指向第一只真身，避免停在空场中心。
function twPackPoint(g,i){
 const [room,x,y]=groups[i];
 if(rooms[room].zone!==12)return [x,y];
 const [,dx,dy]=DUNGEON[g.dgId].stages[3].mobs[0];
 return [x+dx,y+dy*KY]
}
function twHeading(g){
 const q=g.tw,s=groups[q.next];
 if(!s||q.beaten[q.next]||g.pull||g.state!=='play'||!g.player.alive||twBlast(g))return null;
 const [x,y]=plane(g.player),[gx,gy]=twPackPoint(g,q.next);
 const {tx,ty}=twStep(g,x,y,gx,gy);
 return {x,y,tx,ty,gx,gy,angle:Math.atan2(ty-y,tx-x),distance:Math.hypot(tx-x,ty-y)}
}
function twMob(g,u){
 if(!u.alive||u.combat||u.reset||HUD.mapBig&&!g.pull)return;
 const p=g.player,t=g.tank?.alive?g.tank:p,q=g.tw;
 if(ksPullGathering(g)){
   const c=q.chain;
   if(c.count<c.ids.length&&c.ids[c.count]===u.twIdx&&dist(t,u)<=127&&twFree(g,...plane(t),...plane(u))){
     if(twPullRisk(g,c))return twPullStop(g,c);
     engage(g,u,t);if(u.combat)twPullJoin(g,u.twIdx)
   }
   return
 }
 const active=(g.ks&&g.five.walk)||g.five.order||g.auto&&!g.manual;
 const who=active?t:p;
 if(!who.alive||active&&q.next!==u.twIdx||dist(who,u)>(active?127:106))return;
 if(twFree(g,...plane(who),...plane(u))){
   const start=active&&!g.pull&&who===t;
   if(start)twPlanPull(g);
   engage(g,u,who);
   if(start&&u.combat)twPullJoin(g,u.twIdx)
 }
}
function twMarch(g,u){
 if(HUD.mapBig)return;
 const p=g.player,t=g.tank?.alive?g.tank:p,q=g.tw,lead=g.five.walk||g.five.order||g.auto&&!g.manual;
 // 普通本的寻路停在入口，只有开怪指令或全自动才会让坦克接敌。
 const approach=!g.ks&&g.five.walk&&!g.five.order;
 if(approach&&u===p){
   const at=rooms[q.front].at;
   if(dist(p,unproj(...at))<15)g.five.walk=false;
   else twMove(g,p,...at,8);
   return
 }
 const order=!g.ks&&g.five.order;
 if(order&&u===p&&t!==p)return;
 if(lead&&!approach&&(g.ks||order||g.t>=g.five.readyAt)&&q.next!=null&&!twBlast(g)){
   const [dx,dy]=twPackPoint(g,q.next),target=unproj(dx,dy);
   if(u===t&&!q.chain&&dist(t,target)<480)twPlanPull(g);
   if(u===t||!t.alive){
     if(!order&&dist(t,p)>190&&u!==p&&dist(t,target)<dist(p,target))return;
     twMove(g,u,dx,dy,6);return
   }
   if(u===p){twMove(g,u,dx,dy,137);return}
 }
 if(u===p)return;
 const k=g.party.indexOf(u),[X,Y]=plane(p),gap=dist(p,u);
 let dx=([0,-62,59,-104,97][k]||-43),dy=k<3?36:52;
 if(gap>180||twFind(g,X+dx,Y+dy)<0||!twFree(g,X,Y,X+dx,Y+dy)){dx*=.2;dy=6}
 twMove(g,u,X+dx,Y+dy,14)
}
function twResetAI(u){
 u.ai.goal=u.ai.walkIn=u.ai.out=null;
 u.ai.dz=0;u.pick=0
}
// 狭桥、拐角不能沿用上个目标的环形站位。躲避和首领机制在 botPos 之前处理。
function twRangedPos(g,u,t,A,front){
 const range=CLS[u.cls].rng-30,from=plane(u),to=plane(t);
 u.ai.goal=null;
 if(dist(u,t)-t.r>range||!twFree(g,...from,...to)){
   twMove(g,u,...to,18);return false
 }
 if(front&&A.alive&&!u.cast){
   const angle=A.face+PI+u.ai.slot;
   const side={x:A.x+dcos(angle)*265,y:A.y+dsin(angle)*265};
   const at=plane(side);
   if(dist(side,t)-t.r<range&&twFree(g,...from,...at)&&twFree(g,...at,...to)){
     return moveTo(u,side.x,side.y,12)
   }
 }
 return true
}
function twGuide(g,u){
 if(u.team===0&&ksPullGathering(g)){
   if(u===g.player&&g.manual&&g.tw.chain.follow&&!u.cast&&!u.dash&&!u.stun)
     twMove(g,u,...plane(g.tank),106);
   return
 }
 if(!g.pull||u.stun>0||u.dash||u.ai?.dz||u===g.player&&g.manual&&!u.chase)return;
 if(g.boss?.mob==='badger'&&g.boss.fix?.id===u.id)return;
 const t=g.byId[u.target];
 if(!t?.alive||!t.combat&&t.team===1||dist(u,t)<65)return;
 const [x,y]=plane(u),[X,Y]=plane(t);
 if(!twFree(g,x,y,X,Y)&&(!u.cast||dist(u,t)>300))twMove(g,u,X,Y,15);
}
function twSpawn(g,i){
 const s=groups[i],k=g.tk,zone=rooms[s[0]].zone,slot=TW_BOSS_STAGE[zone],boss=!!slot;
 const id=g.dgId,stage=DUNGEON[id].stages[slot??(s[0]>=4?2:0)];
 const ids=zone===12?stage.mobs.map(m=>m[0]):s[4].split(' '),n=ids.length;
 // 普通本按本副本等级和原来的血量伤害刷，秘境按满级和层数刷。
 const tune=k.lite&&twLevelSpec(id),lv=k.lite?g.dg.lv:LV_CAP;
 const hp=tune?(stage.hpK||1)*(boss?tune.bossHp[zone]??1:tune.mobHp):(stage.hpK||1)*ksNorm(id)[boss?1:0]*(boss?ksBossHpK(id,k.lv):1.13*(id==='tiangui'?1.35:id==='ruins'?1:1.25));
 for(let j=0;j<n;j++){
 const m=ids[j],dx=(j-(n-1)/2)*62;
 const P=zone===12?unproj(s[1],s[2]):unproj(s[1]+dx,s[2]+(n===1?0:j%2?21:-16));
 if(zone===12){P.x+=stage.mobs[j][1];P.y+=stage.mobs[j][2]}
 const key='trail:'+zone+':'+s.pack+':'+j;
 if(!boss&&k.dead[key])continue;
 const e=mkMob(g,m,lv,P.x,P.y,{hpK:hp,dmgK:(stage.dmgK||1)*(tune?boss?tune.bossDmg[zone]??1:tune.mobDmg:1),pack:4800+i});
 e.twIdx=i;e.ksKey=key;e.ksOpt=boss?0:1;ksMark(g,e,stage);if(MOB[m].elite)e.ksBig=1;
 if(boss&&m===stage.boss){g.boss=e;g.stage.boss=m}
 twClamp(g,e);e.hx=e.px=e.x;e.hy=e.py=e.y;if(id==='ruins'&&zone!==12)twEncounterSpawn(g,e,zone,s.pack);else if(boss)twRealmSpawn(g,e,zone,s.pack);else twRealmMob(g,e,zone,s.pack);
 if(boss)twHighSpawn(g,e,zone);
 else {twTuneMob(g,e);twGuardSpawn(g,e,i,j)}
 }}
function twGenerate(g){
 twDropChain(g);
 const q=g.tw,where=q.retryRoom??groups[q.next][0];
 if(q.retryRoom==null){q.skipped=groups.map(()=>false);q.reached=0}
 q.where=where;q.retryRoom=null;q.loaded=new Set();q.selectedRoom=null;
 twOpenRoad(g);
 g.stage.n=rooms[where].name;g.stage.boss='';g.tk.wvT=g.stageT;
 twPlaceParty(g,where);
 twRealmClear(g);
 twLoad(g)
}
function twPlaceParty(g,where){
 g.party.forEach((u,i)=>{twResetAI(u);let [x,y]=rooms[where].at;
 const a=unproj(x+[-26,0,31,-67,66][i],y+[-32,21,2,14,23][i]);u.x=u.px=a.x;u.y=u.py=a.y;twClamp(g,u);u.px=u.x;u.py=u.y;u.ai.walkIn=null;
 if(u.pet)Object.assign(u.pet,{x:u.x,y:u.y,px:u.x,py:u.y,tid:0})});
}
function twClampUnits(g){
 for(const u of g.units)if(u.alive){
   if(twFind(g,...plane(u))<0)twClamp(g,u);
   const pet=u.pet;
   if(pet){
     // petTick 在主人移动前召回宠物。同步上帧位置，避免把传送当作穿墙移动拦下。
     const recalled=(pet.x===u.x&&pet.y===u.y)||(pet.x===u.px&&pet.y===u.py);
     if(recalled&&(pet.x-pet.px)**2+(pet.y-pet.py)**2>200*200){pet.px=pet.x;pet.py=pet.y}
     twClamp(g,pet)
   }
 }
}
function twTick(g,dt){
 const q=g.tw,k=g.tk;
 twGuardTick(g,dt);twHighTick(g,dt);
 if(g.state!=='play')return;
 ksTick(g,dt);
 if(g.state!=='play')return;
 const waiting=g.dgId==='ruins'&&twEncounterTick(g,dt);
 const left=g.units.filter(e=>e.team===1&&e.alive);
 const fighting=left.some(e=>e.combat);
 twPullTick(g,fighting);
 if(!fighting){
   if(g.pull){
     g.five.walk=g.five.order=false;
     g.proj.length=g.zones.length=g.fz.length=g.traps.length=0;
     for(const u of g.party){twResetAI(u);rmBuff(u,'dot');u.stun=0}
   }
   // 同一拍阵亡者仍按原秘境规则起身，保留死亡罚时。
   for(const u of g.party)if(!u.alive&&(g.pull||u.deadT>=3)){
     twResetAI(u);u.target=0;u.ai.flee=null;u.stun=0;
     u.alive=true;u.hp=Math.round(u.hpMax*.5);u.buffs.length=0;u.act='';
     twClamp(g,u);u.px=u.x;u.py=u.y
   }
   g.pull=false
 }
 if(waiting){g.five.order=g.five.walk=false;return}
 // 只在该组确实刷新并被击败后计一次分。未进入的区域和绕开的组不会获得镇压。
 if(left.some(u=>u.twIdx==null&&u.combat))return;
 let changed=false;
 for(const i of q.loaded){
   if(q.beaten[i]||left.some(u=>u.twIdx===i))continue;
   q.beaten[i]=true;q.skipped[i]=false;changed=true;
   // 与原五人本共用首领奖励事件。按区域确认击败，不在击杀回调里处理召唤物和假死。
   const zone=rooms[groups[i][0]].zone;
   const slot=TW_BOSS_STAGE[zone];
   if(slot)ev(g,{k:'clear',i:slot,boss:DUNGEON[g.dgId].stages[slot].boss,last:zone===15?1:0});
   const earned=Math.min(10000-k.sup,groups[i][3]);
   if(earned>0){k.sup+=earned;ev(g,{k:'ksSup',v:earned});if(k.sup===10000)ev(g,{k:'ksFull'})}
 }
 if(fighting)return;
 if(q.beaten[groups.length-1]&&k.sup===10000&&[3,7].every(r=>q.beaten[groups.findIndex(s=>s[0]===r)])){
   g.result='win';g.state='ending';g.endIn=2.5;g.cleared=true;ksFinish(g);return
 }
 if(changed||q.beaten[q.next]){
   const stage=groups[q.next][0];
   twOpenRoad(g);
   if(q.beaten[q.next]||k.sup===10000&&!twRequired(q.next)){
     const j=twNextPack(g);
     if(j>=0){
       twSetGoal(g,j);
       if(stage!==groups[j][0])g.five.readyAt=g.t+.7
     }
   }
 }
 const where=twRoom(g.player);
 if(q.where!==where)twVisit(g,where);
}
function twBlast(g){return !!g.tw.wall?.fuse&&!g.tw.wall.open&&!g.pull}
function twAct(){
 if(!G||G.pull||twBlast(G)||G.state!=='play')return;
 const f=G.five;f.walk=true;f.order=!!G.ks||G.tw.where===G.tw.front;G.player.chase=null;G.player.pick=G.player.target=0;
}
function twContext(g){
 HUD.ctxOn=null;
 if(g.pull||twBlast(g)||g.auto||g.state!=='play'||!g.player.alive||PEND||g.five.walk)return;
 const n=g.tw.next;
 HUD.ctxOn={s:groups[n].extra||g.tw.skipped[n]?'补足镇压':twRoom(g.player)!==groups[n][0]?'自动寻路':(g.tank===g.player?'上前开怪':'坦克开怪'),fn:twAct}
}

