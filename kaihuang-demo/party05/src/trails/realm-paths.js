// 从南向北的实景坐标。房间横坐标相对 SX，尺寸与桥宽都取 plane 投影后的值。
// 每个分岔有两个落脚点，中间桥宽随所选支路变化。回到主路后与其他选择共用场地。
const twRealmTerrain={
 xiong:{
   // 焦林穿山，火巢后沿河岸向东迂回。
   cut:.31,
   entry:[-555,1580,922,414],
   first:[
     [[-1200,600,830,418,202],[-1030,-185,784,394,176]],
     [[-490,664,948,446,202],[-250,-112,918,438,285]],
     [[80,615,774,418,202],[382,-190,800,390,160]]
   ],
   pass:[-165,-998,864,444,216],fire:[0,-1930,1140,550,242],
   crossing:[-430,-2880,866,418,232],
   second:[
     [[-955,-3800,902,380,224],[-505,-4570,786,406,194]],
     [[162,-3870,800,430,224],[478,-4640,920,430,262]]
   ],
   watch:[200,-5385,848,434,202],
   ascent:[[805,-6140,1130,548,176],[555,-6940,924,430,228],[-180,-7800,942,454,212]],
   crown:260
 },
 xuangong:{
   // 宫门、方庭与回字水廊。两翼绕过中轴，临药台前再归正。
   cut:.11,
   entry:[0,1680,934,410],
   first:[
     [[-640,730,832,394,250],[-640,-115,878,422,182]],
     [[0,714,956,424,250],[0,-145,898,456,296]],
     [[650,690,788,408,250],[470,-182,816,418,170]]
   ],
   pass:[0,-960,936,400,238],fire:[0,-1960,1140,540,288],
   crossing:[0,-2910,936,424,256],
   second:[
     [[-645,-3880,836,446,230],[-645,-4650,848,408,226]],
     [[645,-3880,784,408,230],[645,-4650,924,440,166]]
   ],
   watch:[0,-5490,936,428,235],
   ascent:[[-495,-6330,1130,548,196],[-495,-7100,858,406,256],[0,-7900,950,446,196]],
   crown:290
 },
 liubo:{
   // 从西岸入海，沿弧形礁带向东。退潮后的小岛之间是窄道。
   cut:.39,
   entry:[-815,1720,946,438],
   first:[
     [[-1420,732,784,368,192],[-980,-132,876,402,198]],
     [[-650,676,946,408,192],[-275,-210,942,436,284]],
     [[-198,688,816,438,192],[195,-158,786,380,172]]
   ],
   pass:[-356,-991,864,454,228],fire:[0,-1920,1140,546,218],
   crossing:[554,-2800,916,448,258],
   second:[
     [[-102,-3850,840,440,190],[-394,-4510,900,394,208]],
     [[1145,-3795,820,386,190],[938,-4525,784,408,158]]
   ],
   watch:[298,-5360,926,444,222],
   ascent:[[-350,-6200,1130,548,168],[-815,-7015,922,438,216],[-658,-7810,950,456,240]],
   crown:214
 },
 tiangui:{
   // 北注海之后是折返山脊。悬链收窄，最后一段长阶直上峰顶。
   cut:.23,
   entry:[-112,1790,888,436],
   first:[
     [[-845,760,792,404,186],[-609,-30,820,428,180]],
     [[-175,730,910,404,186],[260,-74,910,432,258]],
     [[574,742,790,406,186],[938,-43,832,402,174]]
   ],
   pass:[285,-895,844,432,176],fire:[0,-1905,1140,562,206],
   crossing:[-638,-2810,842,408,188],
   second:[
     [[-1280,-3770,778,390,176],[-820,-4535,794,396,154]],
     [[60,-3760,864,416,176],[525,-4540,862,424,210]]
   ],
   watch:[-155,-5310,870,414,180],
   ascent:[[552,-6060,1130,548,174],[821,-6850,916,436,172],[0,-7660,934,456,196]],
   crown:220
 }
};

// 支路的原有怪组、两处守卫和首领直接用副本配置，其余各区按当地怪种组队。
const twRealmPatrols={
 xiong:{
   gate:['bibi bibi shengyu bibi','bibi qitu bibi shengyu','shengyu bibi yonghe shengyu'],
   river:['d_heluo xuangui d_heluo d_ranyi','d_heluo d_shuima d_heluo d_heluo','xuangui d_ranyi d_heluo d_ranyi','xuangui d_heluo d_heluo xuangui'],
   ascent:['xuangui d_heluo d_ranyi d_heluo','d_shuima d_heluo d_ranyi d_heluo','d_ranyi xuangui d_heluo d_ranyi','d_heluo d_shuima xuangui d_shuima d_heluo'],
   flank:['d_heluo d_ranyi d_heluo','xuangui d_heluo xuangui','d_heluo d_shuima d_heluo','d_heluo d_ranyi d_ranyi']
 },
 xuangong:{
   gate:['xg_she xg_huashe xg_she xg_she','xg_youyan xg_she xg_huashe xg_she','xg_tuo xg_she xg_huashe xg_she'],
   river:['xg_hu xg_hu xg_huashe xg_hu','xg_hu xg_fei xg_hu xg_huashe','xg_hu xg_hu xg_huashe xg_hu','xg_hu xg_hu xg_hu xg_hu'],
   ascent:['xg_hu xg_hu xg_huashe xg_hu','xg_fei xg_huashe xg_hu xg_hu','xg_hu xg_yong xg_huashe xg_hu','xg_hu xg_fei xg_yong xg_hu xg_hu'],
   flank:['xg_hu xg_hu xg_huashe','xg_fei xg_hu xg_hu','xg_hu xg_hu xg_hu','xg_hu xg_yong xg_hu']
 },
 liubo:{
   gate:['lb_zhu lb_zhu lb_jiao lb_zhu','lb_luo lb_zhu lb_luo lb_zhu','lb_gui lb_zhu lb_zhu lb_jiao'],
   river:['lb_chi lb_ran lb_chi lb_luo','lb_ge lb_chi lb_luo lb_chi','lb_chi lb_luo lb_chi lb_chi','lb_luo lb_luo lb_chi lb_luo'],
   ascent:['lb_luo lb_chi lb_ran lb_chi','lb_chi lb_ge lb_chi lb_luo','lb_ran lb_chi lb_luo lb_chi','lb_ge lb_ran lb_luo lb_chi lb_ge'],
   flank:['lb_chi lb_luo lb_chi','lb_ran lb_chi lb_chi','lb_luo lb_ge lb_luo','lb_chi lb_ran lb_chi']
 },
 tiangui:{
   gate:['tg_lingyu tg_luoyu tg_lingyu tg_lingyu','tg_luoyu tg_chiru tg_lingyu tg_luoyu','tg_changshe tg_lingyu tg_luoyu tg_chiru'],
   river:['tg_mingshe tg_shengyu tg_mingshe tg_qitu','tg_mingshe tg_feiyi tg_shengyu tg_mingshe','tg_shengyu tg_qitu tg_mingshe tg_mingshe','tg_mingshe tg_qitu tg_mingshe tg_mingshe'],
   ascent:['tg_mingshe tg_feiyi tg_shengyu tg_mingshe','tg_qitu tg_mingshe tg_shengyu tg_qitu','tg_mingshe tg_feiyi tg_mingshe tg_shengyu','tg_qitu tg_suanyu tg_feiyi tg_mingshe tg_shengyu'],
   flank:['tg_qitu tg_mingshe tg_qitu','tg_mingshe tg_shengyu tg_mingshe','tg_mingshe tg_feiyi tg_mingshe','tg_shengyu tg_qitu tg_mingshe']
 }
};

// 桥面和可走区共用折线。每段一块凸四边形，内外弯用圆角补齐。
function twRealmBridge(start,end,width,fork){
 const points=[start],r=width/2;
 let [x,y]=start;
 if(fork){y-=290;points.push([x,y])}
 const dx=end[0]-x,dy=end[1]-y,side=dx<0?-1:1;
 const via=(u,v,offset=0)=>points.push([x+dx*u+offset,y+dy*v]);
 if(twRealm==='xuangong'&&Math.abs(dx)>280){
   via(0,.35);via(1,.63)
 }else if(twRealm==='xiong'){
   via(.35,.48,side*64);via(.82,.71,side*46)
 }else if(twRealm==='liubo'){
   const bend=side*Math.min(128,Math.abs(dy)*.22);
   via(.25,.25,-bend*.69);via(.5,.5,-bend);via(.75,.75,-bend*.69)
 }else if(twRealm==='tiangui'){
   via(.5,.5,side*56)
 }
 points.push(end);
 twRoads.push({points,width});
 for(let i=1;i<points.length;i++){
   const [a,b]=points[i-1],[c,d]=points[i],k=r/Math.hypot(c-a,d-b);
   const u=(d-b)*k,v=(a-c)*k;
   ribbon.push([[a+u,b+v],[c+u,d+v],[c-u,d-v],[a-u,b-v]]);
   if(i+1<points.length)ribbon.push(Array.from({length:16},(_,j)=>[c+r*Math.cos(TAU*j/16),d+r*Math.sin(TAU*j/16)]))
 }
 way.push(...points)
}

function twThin(){
 const drop={2:1,6:0,8:1,11:0,13:0,14:0},seen={};
 groups=groups.filter(q=>{
  if(q.extra||!q[3])return true;
  const z=rooms[q[0]].zone,k=seen[z]=(seen[z]??-1)+1;
  return drop[z]!==k
 });
 const main=groups.filter(q=>!q.extra&&q[3]>0),each=Math.floor(10000/main.length);
 main.forEach((q,i)=>q[3]=i===main.length-1?10000-each*i:each)
}
function twRealmConfigure(a,b){
 twA=a;twB=b;twPlates=[];twRoads=[];ribbon=[];way=[];rooms=[];groups=[];
 const map=twRealmTerrain[twRealm],troops=twRealmPatrols[twRealm],fork=KS_FORKS[twRealm];
 const rules=KS_RELAY[twRealm][a-3],stages=DUNGEON[twRealm].stages;
 const first=fork[0].lanes[a-3].packs,second=fork[2].lanes[b-9].packs;
 const guards=fork[2].guards.slice(0,rules.cut?-1:undefined).map(id=>rules.swap&&id===rules.mob?rules.swap:id);
 let prev;
 function plate(zone,[dx,y,w,h,width],continuation=false){
   const x=SX+dx,boss=!!TW_BOSS_STAGE[zone];
   const forkIn=!continuation&&(zone===a||zone===b);
   const entry=[x,y+h/2-(boss?108:70)];
   if(prev)twRealmBridge([prev.x,prev.y-prev.h/2+70],entry,width,forkIn);
   // 首段共用 290 的直道，人物到分流处以前，各条支路的脚下都相同。
   const top=prev?prev.y-prev.h/2:Infinity;
   const line=forkIn?top-34:(top+y+h/2)/2;
   const l=x-w/2,r=x+w/2,n=y-h/2,s=y+h/2;
   const corner=boss?52:w*map.cut/2,edge=boss?44:h*map.cut*.76;
   const rim=[[l+corner,n],[r-corner,n],[r,n+edge],[r,s-edge],[r-corner,s],[l+corner,s],[l,s-edge],[l,n+edge]];
   ribbon.push(rim);
   prev={zone,x,y,w,h,rim};twPlates.push(prev);
   if(!continuation){
     // 复活点靠近南沿，身后仍能容纳队友，避免刚重试就进入前哨的仇恨范围。
     rooms.push({zone,name:twRealmDefs[twRealm].names[zone],at:boss||zone===2?entry:[x,s-30],line});
     if(rooms.length===1)way.push(entry)
   }
   rooms[rooms.length-1].gate=ribbon.length-1;
   way.push([x,y]);
   let count=0;
   return (ox,oy,score,mobs,extra=false)=>{
     const group=[rooms.length-1,x+ox,y+oy,score*100,Array.isArray(mobs)?mobs.join(' '):mobs];
     group.pack=(continuation?1:0)+count++;
     if(extra)group.extra=true;
     groups.push(group)
   }
 }
 // 广场中线留给摇杆绕行。支路各两处营地，原先合并驻防的一路先遇一组哨兵。
 let pack=plate(2,map.entry);
 pack(-256,-38,5,troops.gate[0]);pack(256,-72,5,troops.gate[1]);
 pack=plate(a,map.first[a-3][0]);pack(-68,-35,7,first[0]);
 pack=plate(a,map.first[a-3][1],true);pack(80,-42,8,first[1]);
 pack=plate(6,map.pass);pack(-176,18,5,troops.gate[2]);pack(144,-96,5,fork[0].guards);
 pack=plate(7,map.fire);pack(0,0,0,stages[1].boss);
 pack=plate(8,map.crossing);pack(150,48,5,troops.river[0]);pack(-147,-95,5,troops.river[1]);
 pack=plate(b,map.second[b-9][0]);pack(72,-32,7,second.length>1?second[0]:troops.river[2]);
 pack=plate(b,map.second[b-9][1],true);pack(-82,-38,8,second[second.length-1]);
 pack=plate(11,map.watch);pack(-166,20,7,troops.river[3]);pack(130,-95,8,guards);
 // 主路 100%，山脚到终点前另有四组侧翼，供玩家替换之前跳过的镇压。
 const {ascent,flank}=troops;
 pack=plate(12,map.ascent[0]);pack(0,0,0,stages[3].boss);
 pack=plate(13,map.ascent[1]);pack(-177,23,7,ascent[0]);pack(84,-98,8,ascent[1]);
 pack(-310,-70,5,flank[0],true);pack(313,65,5,flank[1],true);
 pack=plate(14,map.ascent[2]);pack(-133,28,5,ascent[2]);pack(92,-108,5,ascent[3]);
 pack(-316,-91,5,flank[2],true);pack(318,73,5,flank[3],true);
 pack=plate(15,[0,SY,1360,820,map.crown]);pack(0,0,0,stages[4].boss);
 twThin();
 footprints=twFootprints(ribbon)
}

function twRealmRoom(p){
 const y=plane(p)[1];
 for(let i=rooms.length-1;i>0;i--)if(y<rooms[i].line)return i;
 return 0
}

function twRealmMob(g,e,zone,pack){
 if(zone!==11||pack!==1)return;
 const rule=KS_RELAY[twRealm][g.tw.a-3];
 if(rule.stop&&e.mob===rule.mob)e.abil=e.abil.filter(t=>t.a.k!==rule.stop&&t.a.eff!==rule.stop)
}
