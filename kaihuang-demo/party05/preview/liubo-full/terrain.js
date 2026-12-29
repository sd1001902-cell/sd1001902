// 一张连续海图。分区只决定地名、复起点和原副本的小怪模板，不负责开路。
const XSCALE=3.2,XW=LIUBO_W*XSCALE,XH=LIUBO_H*XSCALE,XL=SX-XW/2,XT=SY-XH/2;
const xiongXY=(x,y)=>[XL+x*XSCALE,XT+y*XSCALE];
const xiongUV=(x,y)=>[(x-XL)/XSCALE,(y-XT)/XSCALE];
function xiongSolid(x,y){return jadeBlocked(...xiongUV(x,y))}
const jadeSites=[
 [2,'残帆滩',187,904,187,904],
 [3,'断桅港',246,727,228,744],
 [4,'珠贝滩',605,945,554,965],
 [5,'龟背礁',222,521,257,491],
 [6,'听雷礁',507,403,410,393],
 [7,'夔鼓台',...seaSites.kui,292,347],
 [9,'海螺窟',707,208,716,294],
 [13,'断龙骨',699,545,752,616],
 [8,'珊瑚浅海',915,867,964,891],
 [10,'沉船舱',967,602,975,495],
 [12,'千里蟹渊',...seaSites.daxie,1158,854],
 [11,'暗流隘口',1333,554,1316,585],
 [14,'蓝渊石阶',961,313,1033,298],
 [15,'鲲游深渊',...seaSites.kun,1198,365]
];
twRoom=function(p){
 const [x,y]=plane(p);
 let best=Infinity,idx=0;
 for(const [i,r] of rooms.entries()){
   const d=(x-r.center[0])**2+(y-r.center[1])**2;
   if(d<best){idx=i;best=d}
 }
 return idx
};
twBind=function(g){
 twRealm='liubo';twMapButtons=[];xiongInitNav();
 rooms=jadeSites.map(([zone,name,x,y,a,b])=>({zone,name,center:xiongXY(x,y),at:xiongXY(a,b),gate:0}));
 groups=[];
 function pack(zone,x,y,percent,mobs,watch,via){
   const room=rooms.findIndex(r=>r.zone===zone),pt=xiongXY(x,y);
   // 岸上可展成五人一队，巡游保持四列，原槽位和潮汐端点不变。
   // 海路与陆路都留有可绕的头领。重整按原始编号恢复，不能再补选。
   const high=percent>0&&g.ks.lv>=10;
   if(high){
     if(mobs.split(' ').length===3)mobs+=' '+watch[1];
     if(!via&&g.ks.lv>=15)mobs+=' '+watch[2];
     percent=watch[0]
   }
   const row=[room,...pt,percent*100,mobs];
   if(high){row.guard=watch[3];row.gold=!!via&&percent===19}
   row.pack=groups.filter(s=>s[0]===room).length;
   if(via)row.patrol=[pt,xiongXY(...via)];
   groups.push(row)
 }
 // 高层配置为镇压、第四位、岸上第五位和头领槽位。已有四人的队伍不重复增援。
 // 舷上鲛人是可从两头拉回的固定远程。六群巡游写低、高水位两个端点。
 pack(13,699,507-21/XSCALE,20,'lb_zhu lb_jiao lb_zhu',[16,'lb_gui','lb_zhu']);
 pack(3,479,748,22,'lb_chi lb_ge lb_chi',[19,'lb_chi',null,1],[354,779]);
 pack(10,1033,547,20,'lb_zhu lb_gui lb_zhu',[16,'lb_zhu',null,1],[865,603]);
 pack(2,273,879,18,'lb_zhu lb_gui lb_zhu',[14,'lb_zhu','lb_zhu']);
 pack(3,153,653,18,'lb_zhu lb_luo lb_zhu',[16,'lb_gui','lb_zhu',3]);
 pack(5,288,562,22,'lb_chi lb_ran lb_ge lb_chi',[19,null,null,2],[389,516]);
 pack(6,497,365,20,'lb_zhu lb_jiao lb_zhu',[16,'lb_gui','lb_zhu']);
 pack(6,143,333,18,'lb_zhu lb_gui lb_zhu',[16,'lb_zhu','lb_chi',1]);
 pack(9,588,218,22,'lb_chi lb_luo lb_chi lb_ge',[17,null,null],[682,165]);
 pack(4,591,911,18,'lb_zhu lb_gui lb_zhu',[16,'lb_zhu','lb_chi',1]);
 // 珠贝滩的高层巡队用旋龟护住鲛人。仍是四个原槽、16% 镇压，不缩短清队要求。
 pack(4,747,827,20,g.ks.lv>=15?'lb_gui lb_jiao lb_gui':'lb_zhu lb_jiao lb_zhu',[16,'lb_gui',null],[839,911]);
 pack(8,g.ks.lv>=15?1039:1054,852,20,'lb_zhu lb_gui lb_zhu',[15,'lb_zhu','lb_chi']);
 pack(11,1431,755,18,'lb_chi lb_luo lb_chi',[17,'lb_ge','lb_chi',3]);
 // 低层蓝渊外缘共 82%，珊瑚北缘可补一群 22%。
 pack(14,937,329,20,'lb_zhu lb_luo lb_zhu',[16,'lb_gui','lb_zhu',3]);
 pack(14,1030,155,22,'lb_chi lb_ge lb_ran lb_chi',[17,null,'lb_chi']);
 pack(11,1392,314,18,'lb_chi lb_luo lb_chi',[15,'lb_ge','lb_chi']);
 // 低潮巡线向东收，珊瑚北缘游往鲲时可从巡队西侧绕过。
 pack(11,g.ks.lv>=10?1265:1249,474,22,'lb_chi lb_ran lb_chi lb_ge',[19,null,null,3],[1339,523]);
 pack(8,1206,661,22,'lb_zhu lb_gui lb_jiao lb_zhu',[17,null,'lb_zhu',1]);
 pack(7,...seaSites.kui,0,'kui');
 pack(12,...seaSites.daxie,0,'daxie');
 pack(15,...seaSites.kun,0,'kun');
 g.tw={jade:true,a:3,b:9,last:0,where:0,next:0,beaten:groups.map(()=>false),
   skipped:groups.map(()=>false),discovered:new Set([0])}
};
const jadePartyPlacement=twPlaceParty;
twPlaceParty=function(g,i){
 xiongStop(g);g.tw.cover=g.tw.autoAim=null;
 jadePartyPlacement(g,i)
};

const seaGuard=twGuardIndex,seaTune=twTuneMob;
twGuardIndex=function(g,i){
 if(g.dgId!=='liubo'||!g.tw?.jade||!(g.ks?.lv>=10))return seaGuard(g,i);
 return groups[i]?.guard??-1
};
twTuneMob=function(g,e){
 seaTune(g,e);
 if(g.dgId!=='liubo'||!g.tw?.jade||!g.ks||g.raid||e.kind==='boss'||!e.ksKey||e.sumBy||g.ks.lv<=10)return;
 // 高层只加强本图驻军，流波三王、召唤物及普通难度沿用原曲线。
 // 金环巡队的镇压收益高，增援也更强。与地图标记共用同一个判定。
 const growth=(groups[e.twIdx]?.gold?1.40:1.12)*clamp((g.ks.lv-10)/10,0,1);
 e.hp=e.hpMax=Math.round(e.hpMax*(1+growth))
};
