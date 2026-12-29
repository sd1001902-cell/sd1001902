// 图上的像素只用来编辑位置。运行时统一转换到 05 的投影平面，九婴所在浅潭为世界原点。
const XSCALE=3.7,XW=1536*XSCALE,XH=1024*XSCALE,XL=SX-766*XSCALE,XT=SY-192*XSCALE;
const xiongXY=(x,y)=>[XL+x*XSCALE,XT+y*XSCALE];
const xiongUV=(x,y)=>[(x-XL)/XSCALE,(y-XT)/XSCALE];
const xiongArt=new Image();
xiongArt.src='data:image/webp;base64,@@XIONG_MAP@@';
// 外围依林缘、山脚与石岸围合。中央河汊和芦苇均可涉过。
function xiongSolid(X,Y){
 const x=(X-XL)/XSCALE,y=(Y-XT)/XSCALE;
 let inside=false;
 for(let j=xiongEdge.length-1,i=0;i<xiongEdge.length;j=i++){
   const a=xiongEdge[i],b=xiongEdge[j];
   if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])inside=!inside
 }
 if(!inside)return true;
 // 两侧栏杆在桥头截止，能从岸边的浅水绕到桥背。
 if(y>=765&&y<816&&Math.abs(x-699)>15.8&&Math.abs(x-699)<22.8)return true;
 for(const a of xiongRocks)if(Math.abs(a[0]-x)<a[2]&&((a[0]-x)/a[2])**2+((a[1]-y)/a[3])**2<1)return true;
 return false
}
// 发现地名和就近重整共用地标，重整点避开巢穴、怪群和巡逻线。
const xiongSites=[
 [2,'沉灯渡',699,833,691,832],[3,'鸣羽林',288,600,223,561],
 [4,'雾汀',462,810,438,822],[5,'赤猿岩',492,419,472,425],
 [6,'余烬坡',355,197,337,218],[7,'赤羽岭',281,357,283,432],
 [8,'镜泽渡口',767,463,739,472],[9,'芦苇湾',1187,802,1150,852],
 [10,'奔流渡',1382,582,1405,544],[11,'沉木滩',1105,561,1064,581],
 [12,'双禽崖',1224,354,1216,438],[13,'飞瀑潭',561,193,542,168],
 [14,'九曲汀洲',1030,232,1000,262],[15,'九婴深泽',766,192,765,295]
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
 twRealm='xiong';twMapButtons=[];xiongInitNav();
 rooms=xiongSites.map(([zone,name,x,y,a,b])=>({zone,name,center:xiongXY(x,y),at:xiongXY(a,b),gate:0}));
 groups=[];
 function pack(zone,x,y,percent,mobs,...via){
   const room=rooms.findIndex(r=>r.zone===zone),pt=xiongXY(x,y);
   const row=[room,...pt,percent*100,mobs];
   row.pack=groups.filter(s=>s[0]===room).length;
   if(via.length)row.patrol=[pt,...via.map(p=>xiongXY(...p))];
   groups.push(row);return row
 }
 // 两条进泽路线和中部浅滩各有五只一组的驻军（8%），边岸小群三只（4.8%）。
 // 6、11 区第二组和 14 区第一组沿用高层头领。标有 bank 的渡口守卫错列分布。
 pack(2,625,708,8,'xuangui bibi shengyu qitu bibi');
 pack(2,820,755,8,'shengyu qitu xuangui shengyu bibi');
 // 东岸沿用三人小队的树根折返线，避免将五人驻军带进树丛。
 pack(2,827,869,4.8,'bibi shengyu qitu',[918,823],[977,800]);
 pack(3,182,612,4.8,'xuangui d_ranyi d_shuima',[259,604],[336,572]);
 pack(3,298,528,4.8,'bibi shengyu qitu');
 pack(4,543,630,8,'shengyu qitu xuangui shengyu bibi');
 pack(4,470,553,8,'xuangui bibi shengyu qitu bibi');
 pack(4,359,777,4.8,'bibi shengyu qitu',[425,753],[462,714]);
 pack(4,516,876,4.8,'shengyu shengyu bibi');
 pack(5,400,478,8,'yonghe bibi shengyu bibi yonghe');
 pack(5,582,439,4.8,'shengyu shengyu bibi',[625,468]);
 pack(6,255,188,4.8,'bibi shengyu qitu',[320,152]);
 pack(6,458,365,8,'yonghe bibi shengyu bibi yonghe').bank=true;
 pack(6,131,222,4.8,'shengyu shengyu bibi');
 pack(7,281,357,0,'bifang');
 pack(8,585,360,8,'xuangui d_ranyi d_heluo xuangui d_shuima').bank=true;
 pack(8,710,362,8,'d_heluo d_shuima d_heluo xuangui xuangui').bank=true;
 pack(8,840,315,8,'xuangui d_ranyi d_heluo xuangui d_shuima').bank=true;
 pack(8,705,627,4.8,'xuangui d_ranyi d_shuima',[765,572]);
 pack(9,898,681,8,'bibi shengyu qitu bibi shengyu');
 pack(9,1173,745,4.8,'xuangui d_ranyi d_shuima',[1234,696],[1304,678]);
 pack(9,1024,894,4.8,'xuangui d_ranyi d_shuima');
 pack(10,1393,627,4.8,'xuangui d_ranyi d_shuima');
 pack(10,1300,512,4.8,'xuangui d_ranyi d_shuima',[1250,513]);
 pack(11,970,610,8,'bibi shengyu qitu bibi shengyu');
 // 沉木滩树根的导航格向东多占半格，驻地中心给整个脚点留出通行宽度。
 pack(11,1046,541,8,'bibi shengyu qitu bibi shengyu');
 pack(11,1110,473,8,'bibi shengyu qitu bibi shengyu');
 pack(12,1224,354,0,'qinpi gu');
 pack(13,467,302,8,'d_heluo d_ranyi xuangui d_ranyi bibi');
 pack(13,584,262,8,'d_shuima d_ranyi xuangui d_shuima xuangui');
 pack(13,453,189,4.8,'xuangui d_ranyi d_shuima');
 pack(14,976,357,8,'xuangui bibi shengyu qitu bibi').bank=true;
 pack(11,1076,348,8,'shengyu qitu xuangui shengyu bibi').bank=true;
 pack(14,1076,276,8,'shengyu qitu xuangui shengyu bibi');
 pack(14,917,231,8,'bibi qitu shengyu bibi xuangui').lookout=true;
 pack(14,1167,162,4.8,'bibi shengyu qitu',[1255,174]);
 pack(15,766,192,0,'jiuying');
 g.tw={a:3,b:9,last:0,where:0,next:0,beaten:groups.map(()=>false),skipped:groups.map(()=>false),discovered:new Set([0])};
};
// 重整时保留已发现的地标，清掉上次点击的追击和移动指令。
const xiongPlace=twPlaceParty;
twPlaceParty=function(g,i){
 const q=g.tw;
 q.destination=null;q.aim=null;q.interest=null;g.five.walk=g.five.order=false;
 xiongPlace(g,i)
};

// 中段的渡口守卫沿浅滩前后错开，给岸边留绕路。按组内的原始位置站位，重整不挪动存活成员。
function xiongFormation(g,s,e){
  if(!s.bank&&!s.lookout)return;
  const j=Number(e.ksKey.split(':').at(-1));
  // 九曲汀洲西端留一只哨兵靠北岸，沿岸返潭可以遇见，仍可从两侧绕过。
  if(s.lookout&&j!==0)return;
  const [x,y]=s.lookout?twNear(g,s[1]-124,s[2]-72):
    twNear(g,s[1]+(j-2)*38,s[2]+(j-2)*52);
  const p=unproj(x,y);
  e.px=e.x=e.hx=p.x;e.py=e.y=e.hy=p.y;
}
