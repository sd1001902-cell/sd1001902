// 悬链栈中央是试玩出生点。换算后始终使用 05 的投影比例和战斗单位。
const XSCALE=3.7,XW=1536*XSCALE,XH=1024*XSCALE,XL=SX-768*XSCALE,XT=SY-700*XSCALE;
const tgXY=(x,y)=>[XL+x*XSCALE,XT+y*XSCALE];
const tgUV=(x,y)=>[(x-XL)/XSCALE,(y-XT)/XSCALE];
const tgArt=new Image();
tgArt.src='data:image/webp;base64,@@TG_MAP@@';
function tgSolid(X,Y){
  const x=(X-XL)/XSCALE,y=(Y-XT)/XSCALE;
  if(tgField(x,y)>0)return true;
  for(const [a,b,w,h] of tgRocks)
    if(Math.abs(x-a)<w&&Math.abs(y-b)<h&&((x-a)/w)**2+((y-b)/h)**2<1)return true;
  return false
}

// 分区号与原天柜一致。地标中心用于地图和区域判断，最后两列是避开巡逻全程的重整点。
const tgSites=[
  [9,'悬链栈',768,700,768,700],
  [6,'冰脊关',456,675,415,790],
  [7,'巴蛇冰窟',267,445,302,556],
  [8,'云巅雪道',768,190,771,224],
  [10,'风鸣台',1080,675,1113,751],
  [12,'螭蟠台',1269,445,1231,556]
];
twRoom=function(p){
  const [x,y]=tgUV(...plane(p));
  const east=x>768,u=east?1536-x:x;
  // 两岸的等候湾归悬链栈，纵向换路时仍能辨认同高的东、西侧地标。
  if(u>=480&&y>=607&&y<=766)return 0;
  if(y<306&&(u>348||y<278))return 3;
  if(y<600&&(u<362||y<513))return east?5:2;
  return east?4:1
};
twBind=function(g){
  twRealm='tiangui';twMapButtons=[];tgInitNav();
  rooms=tgSites.map(([zone,name,x,y,a,b],gate)=>({zone,name,center:tgXY(x,y),at:tgXY(a,b),gate}));
  groups=[];
  function pack(zone,x,y,percent,mobs,...via){
    const room=rooms.findIndex(r=>r.zone===zone),pt=tgXY(x,y);
    const row=[room,...pt,percent*100,mobs];
    row.pack=groups.filter(s=>s[0]===room).length;
    if(via.length)row.patrol=[pt,...via.map(p=>tgXY(...p))];
    groups.push(row)
  }
  // 两支巡逻都在桥头横穿，轮流退入北侧与南侧肩台。桥面和等候处能站稳五人。
  pack(9,541,627,16,'tg_mingshe tg_suanyu tg_shengyu',[546,698],[494,737]);
  pack(9,990,740,10,'tg_shengyu tg_mingshe',[985,694],[1008,642]);
  // 伏波长蛇和翻鳞肥遗各示范一场首领机制，不进首领的作战区域。
  pack(6,362,706,10,'tg_mingshe tg_shengyu',[414,666],[390,620]);
  pack(6,405,565,14,'tg_mingshe tg_changshe tg_qitu');
  pack(7,267,445,0,'tg_dashe');
  // 北坡沿线分成三片，中央的巡逻不到左右两队的警戒位置。
  pack(8,496,284,10,'tg_mingshe tg_shengyu tg_mingshe');
  pack(8,725,142,10,'tg_qitu tg_mingshe',[774,153],[823,171]);
  pack(8,1037,284,10,'tg_shengyu tg_suanyu tg_mingshe');
  pack(10,1164,679,10,'tg_shengyu tg_mingshe',[1113,664],[1138,614]);
  pack(10,1136,547,14,'tg_mingshe tg_feiyi tg_shengyu');
  pack(12,1269,445,0,'tg_longchi');
  g.tw={a:3,b:9,last:0,where:0,next:0,beaten:groups.map(()=>false),skipped:groups.map(()=>false),discovered:new Set([0])};
};
const tgPlace=twPlaceParty;
twPlaceParty=function(g,i){
  const q=g.tw;
  q.destination=null;q.aim=null;q.interest=null;g.five.walk=g.five.order=false;
  tgPlace(g,i)
};
