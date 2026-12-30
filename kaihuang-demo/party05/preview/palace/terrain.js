// 全宫只映射一次脚点。zone 只索引原版怪物与首领数据，不控制通路。
const XSCALE=3.2,XW=1920*XSCALE,XH=1280*XSCALE,XL=SX-XW/2,XT=SY-XH/2;
const xiongXY=(x,y)=>[XL+x*XSCALE,XT+y*XSCALE];
const xiongUV=(x,y)=>[(x-XL)/XSCALE,(y-XT)/XSCALE];
function xiongSolid(x,y){return jadeBlocked(...xiongUV(x,y))}
const jadeSites=[
 [2,'玄水宫门',286,1078,286,1078],
 [6,'漆玉石庭',298,742,265,811],
 [3,'青鳞浅渠',545,703,520,603],
 [4,'雕鸣井',327,449,195,480],
 [7,'蛊雕殿',...palaceSites.bird,237,319],
 [8,'幽灯回廊',795,220,822,279],
 [14,'长明殿',1440,232,1330,261],
 [13,'照影水榭',1584,535,1698,605],
 [12,'青丘幻殿',...palaceSites.fox,1665,1004],
 [9,'南浅滩',870,1070,894,1080],
 [11,'守药台',1086,455,1031,420],
 [15,'不死药坛',...palaceSites.altar,1065,735]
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
   // 增援排在原编组末尾，重整时的原始槽位不变。巡逻队维持窄队形通过墙口。
   if(percent&&g.tk.lv>=10){
     // 高层按驻守与巡逻的实际风险结算。特意绕行仍能在尾王后回来清组。
     // 南浅滩两队、东岸水榭外侧和井东岸口构成可从两面打的短线。
     // 短线四队值 82%，走北廊或穿宫心仍能另找驻军，自由补足。
     const bank=zone===9||zone===13&&groups.some(s=>s[0]===room)||zone===4&&groups.some(s=>s[0]===room);
     if(!bank)percent-=via.length?5:3;
     const west=[2,3,4,6].includes(zone);
     const count=via.length?Math.min(4,mobs.split(' ').length+1):g.tk.lv>=15?5:4;
     const reinforcement=zone===3||zone===4?'xg_tuo':zone===11&&!via.length?'xg_fei':west?'xg_she':'xg_hu';
     for(let n=mobs.split(' ').length;n<count;n++)mobs+=' '+(n===count-1?reinforcement:west?'xg_she':'xg_hu')
   }
   const row=[room,...pt,percent*100,mobs];
   row.pack=groups.filter(s=>s[0]===room).length;
   if(zone===9&&row.pack===1&&g.tk.lv>=10)row.alert=205;
   if(via.length)row.patrol=[pt,...via.map(p=>xiongXY(...p))];
   groups.push(row)
 }
 // 每行第一对坐标是驻地或巡逻起点。故意让折返段横过几个墙口，不在门口强制接战。
 pack(2,333,966,20,'xg_she xg_huashe xg_she');
 pack(6,414,757,20,'xg_she xg_huashe xg_she');
 pack(3,616,718,19,'xg_she xg_tuo xg_she',[565,754],[540,808],[467,836]);
 pack(4,322,472,22,'xg_she xg_tuo xg_huashe xg_she');
 pack(8,639,252,19,'xg_hu xg_huashe xg_hu',[782,177],[902,187]);
 pack(8,1055,225,21,'xg_hu xg_hu xg_youyan xg_hu');
 pack(14,1444,232,23,'xg_hu xg_yong xg_fei xg_hu');
 pack(14,1665,342,19,'xg_hu xg_huashe xg_hu',[1722,421],[1700,480]);
 pack(13,1576,556,18,'xg_hu xg_hu xg_hu');
 pack(13,1316,823,22,'xg_hu xg_yong xg_hu xg_hu');
 pack(9,701,1001,20,'xg_tuo xg_she',[597,1020],[496,1030]);
 pack(9,1141,g.tk.lv>=10?937:967,20,'xg_hu xg_huashe xg_hu');
 pack(11,698,551,20,'xg_hu xg_fei xg_hu');
 pack(11,1216,502,22,'xg_hu xg_yong xg_she xg_hu');
 pack(11,936,874,20,'xg_tuo xg_she xg_hu',[1050,876],[1156,810]);
 // 井东水源和药坛东南两处岸口能从两面拉，也能贴树背或走桥绕过。
 pack(4,562,368,20,'xg_she xg_huashe xg_she');
 pack(11,g.tk.lv>=15?1269:1248,730,20,'xg_hu xg_huashe xg_hu');
 pack(7,...palaceSites.bird,0,'gudiao');
 pack(12,...palaceSites.fox,0,'jiuweihu');
 pack(15,...palaceSites.altar,0,'yayu');
 g.tw={jade:true,a:3,b:9,last:0,where:0,next:0,beaten:groups.map(()=>false),
   skipped:groups.map(()=>false),discovered:new Set([0])}
};
const jadePartyPlacement=twPlaceParty;
twPlaceParty=function(g,i){
 xiongStop(g);g.tw.cover=g.tw.autoAim=null;
 jadePartyPlacement(g,i)
};

// 让宫门两线、北廊和宫心都能遇到头领。按原生槽位选择，绕过或重整都不补选。
const palaceBaseGuard=twGuardIndex;
twGuardIndex=function(g,i){
 const s=groups[i];
 if(g.dgId!=='xuangong'||!g.tw?.jade||!g.tk||g.tk.lv<5||!s||!s[3])return palaceBaseGuard(g,i);
 const z=rooms[s[0]].zone;
 if(!((z===6||z===4||z===13)&&s.pack===0||z===9&&s.pack===1||z===11&&s.pack===3))
   return palaceBaseGuard(g,i);
 return s[4].split(' ').findIndex(id=>MOB[id].elite||!MOB[id].ranged)
};
const palaceTune=twTuneMob;
twTuneMob=function(g,e){
 palaceTune(g,e);
 if(g.dgId!=='xuangong'||!g.tw?.jade||!g.tk||g.raid||e.kind==='boss'||!e.ksKey||e.sumBy)return;
 // 增援按层数成长，近战和远程、手动和自动共用同一驻军。
 const extra=1.18*clamp((g.tk.lv-10)/10,0,1);
 e.hp=e.hpMax=Math.round(e.hpMax*(1+extra))
};
