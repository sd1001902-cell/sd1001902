// 复用外场导航接口，所有模型点从俯视图坐标唯一映射至战斗平面。
const XSCALE=3.2,XW=960*XSCALE,XH=640*XSCALE,XL=SX-XW/2,XT=SY-XH/2;
const xiongXY=(x,y)=>[XL+x*XSCALE,XT+y*XSCALE];
const xiongUV=(x,y)=>[(x-XL)/XSCALE,(y-XT)/XSCALE];
function xiongSolid(x,y){return jadeBlocked(...xiongUV(x,y))}
const jadeSites=[
 [2,'漆玉石庭',338,369,362,390],
 [3,'幽灯西廊',201,248,211,323],
 [4,'镇水殿前',423,102,376,107],
 [5,'青鳞浅渠',713,314,761,385],
 [6,'落枫石阶',486,503,466,516]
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
 twRealm='xuangong';twMapButtons=[];xiongInitNav();
 rooms=jadeSites.map(([zone,name,x,y,a,b])=>({zone,name,center:xiongXY(x,y),at:xiongXY(a,b),gate:0}));
 groups=[];
 function pack(zone,x,y,percent,mobs,...via){
   const room=rooms.findIndex(r=>r.zone===zone),pt=xiongXY(x,y);
   const row=[room,...pt,percent*100,mobs];
   row.pack=groups.filter(s=>s[0]===room).length;
   if(via.length)row.patrol=[pt,...via.map(p=>xiongXY(...p))];
   groups.push(row)
 }

 // 左侧的长墙下端留出回拉空间。水渠队和南阶巡逻均会折返。
 pack(2,497,340,20,'xg_she xg_huashe xg_she');
 pack(5,715,153,20,'xg_she xg_tuo xg_she',[687,282],[637,375],[557,408]);
 pack(3,201,224,20,'xg_she xg_youyan xg_she');
 pack(4,550,128,20,'xg_hu xg_fei xg_hu');
 pack(6,564,519,20,'xg_hu xg_huashe xg_hu',[426,503],[306,526],[190,461]);
 g.tw={jade:true,a:3,b:9,last:0,where:0,next:0,beaten:groups.map(()=>false),
   skipped:groups.map(()=>false),discovered:new Set([0])}
};
const jadePartyPlacement=twPlaceParty;
twPlaceParty=function(g,i){
 xiongStop(g);g.tw.cover=g.tw.autoAim=null;
 jadePartyPlacement(g,i)
};
