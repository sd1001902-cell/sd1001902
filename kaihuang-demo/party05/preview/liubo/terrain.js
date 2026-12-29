// 一张连续海图。分区只决定地名、复起点和原副本的小怪模板，不负责开路。
const XSCALE=3.2,XW=960*XSCALE,XH=640*XSCALE,XL=SX-XW/2,XT=SY-XH/2;
const xiongXY=(x,y)=>[XL+x*XSCALE,XT+y*XSCALE];
const xiongUV=(x,y)=>[(x-XL)/XSCALE,(y-XT)/XSCALE];
function xiongSolid(x,y){return jadeBlocked(...xiongUV(x,y))}
const jadeSites=[
 [2,'残帆滩',175,455,175,455],
 [3,'断桅港',207,220,144,278],
 [13,'断龙骨',474,270,527,341],
 [8,'珊瑚浅海',735,360,827,315],
 [4,'珠贝滩',517,505,438,496]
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
 function pack(zone,x,y,percent,mobs,high){
   const room=rooms.findIndex(r=>r.zone===zone),pt=xiongXY(x,y);
   const row=[room,...pt,percent*100,mobs];
   row.pack=groups.filter(s=>s[0]===room).length;
   if(high)row.patrol=[pt,xiongXY(...high)];
   groups.push(row)
 }
 // 三只一组时原生阵型中位向南偏21个投影单位，鲛人的脚点落在(474,232)。
 pack(13,474,232-21/XSCALE,20,'lb_zhu lb_jiao lb_zhu');
 // 东西两处潮坪各有一群，随水线推移。高舷东头与舷下回拉处留出单拉空间。
 pack(2,417,443,22,'lb_chi lb_ge lb_chi',[303,393]);
 pack(8,808,272,20,'lb_zhu lb_gui lb_zhu',[640,328]);
 pack(2,217,377,20,'lb_zhu lb_gui lb_zhu');
 // 两侧赤鱬的脚点要在低潮水线以内。中央蠃鱼维持原有飞行姿态。
 pack(3,275,143,20,'lb_chi lb_luo lb_chi');
 pack(8,711,147,22,'lb_zhu lb_ran lb_chi');
 pack(4,623,497,20,'lb_zhu lb_luo lb_zhu');
 g.tw={jade:true,ready:false,a:3,b:9,last:0,where:0,next:0,beaten:groups.map(()=>false),
   skipped:groups.map(()=>false),discovered:new Set([0])}
};
