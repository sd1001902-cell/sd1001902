'use strict';
// node tests/star-scenes-test.cjs index.html
// 从原画独立选取脚点，避免用碰撞多边形反过来证明自己。只读正式入口，不创建角色。
const sandbox=require('./world-sandbox.cjs');
function suite(){
  const sand='waste',river='hollow',scale=512/1774;
  const at=(x,y)=>({x:970+x*scale,y:780+y*scale});
  const plank=(x,y)=>({x:512+x*scale,y:350+y*scale});
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const free=(z,p)=>DT.free(z,p.x,p.y);

  // 分段推进角色，除了视线还要验证实际位移和每一步落点。
  function traverse(z,a,b,label){
    assert(free(z,a)&&free(z,b),label+' 端点不可达');
    assert(DT.clear(z,a,b)&&DT.clear(z,b,a),label+' 视线不通');
    const steps=Math.ceil(dist(a,b)/2);
    let p=a;
    for(let i=1;i<=steps;i++){
      const q=DT.move(z,p,(b.x-a.x)/steps,(b.y-a.y)/steps);
      assert(free(z,q),label+' 第 '+i+' 步穿模');
      p=q;
    }
    assert(dist(p,b)<1e-6,label+' 行走中断');
  }
  function route(z,a,b,label){
    const path=DT.path(z,a,b);
    assert(path.length&&dist(path.at(-1),b)<1e-6,label+' 未到目标');
    let p=a;
    for(const q of path){traverse(z,p,q,label);p=q}
    return path;
  }
  function blocked(z,points){
    const start=z===sand?at(780,500):plank(860,410);
    for(const [x,y,name] of points){
      const p=(z===sand?at:plank)(x,y);
      assert(!free(z,p),name+' 允许落脚');
      assert(!DT.clear(z,start,p),name+' 未阻挡视线');
      const q=DT.snap(z,p.x,p.y);
      assert(free(z,q)&&dist(q,p)>0,name+' 纠正落点无效');
      const hit=DT.move(z,start,p.x-start.x,p.y-start.y);
      assert(free(z,hit)&&dist(hit,p)>0&&DT.clear(z,start,hit),name+' 冲锋穿模');
    }
  }
  const m=DT.maps[river],P=m.points;
  assert.equal(m.w,1536);assert.equal(m.h,1024);
  assert.equal(Object.keys(P).length,6);
  assert(dist(DT.snap(river,NaN,NaN),P.well)<2,'异常坐标未回到井下平台');
  assert(dist(Hollow.rim(),at(1070,505))<1e-6,'井梯与原画错位');
  for(const p of [at(780,500),DT.maps[sand].points.river]){
    route(sand,p,Hollow.rim(),'到井口');route(sand,Hollow.rim(),p,'离开井口')
  }
  blocked(sand,[
    [126,150,'龙首'],[590,160,'龙肋'],[1080,355,'井心'],[1130,317,'井梯'],
    [1070,271,'井沿'],[1675,176,'北岩台'],[1552,401,'东岩台'],[1556,722,'南岩台'],
    [115,475,'西岩壁'],[1490,514,'东岩壁'],[504,501,'栈台前立灯'],[332,615,'盐滩碎岩']
  ]);
  // 井两岸都能落脚，但不能穿井或跨井冲锋。左右两条绕行线都要走通。
  const north=at(1070,165),south=Hollow.rim();
  for(const [a,b] of [[north,south],[south,north]]){
    assert(!DT.clear(sand,a,b),'井口没有阻断视线');
    const hit=DT.move(sand,a,b.x-a.x,b.y-a.y);
    assert(free(sand,hit)&&DT.clear(sand,a,hit)&&dist(a,hit)<dist(a,b)/2,'冲锋越过井心');
    assert(route(sand,a,b,'绕井寻路').length>1,'路径直穿井口');
  }
  for(const [x,label] of [[785,'井西'],[1365,'井东']]){
    const via=at(x,350);
    const points=[...route(sand,north,via,label+' 北段'),...route(sand,via,south,label+' 南段')];
    assert(points.every(p=>x<1070?p.x<970+1170*scale:p.x>970+970*scale),label+' 借另一侧绕路');
  }
  const length=path=>path.slice(1).reduce((a,p,i)=>a+dist(p,path[i]),0);
  let detour;
  for(const open of [false,true,false,true]){
    DT.hollowBridge(open);
    assert.equal(free(river,plank(860,410)),open,'桥面碰撞未刷新');
    const path=[P.bones,...route(river,P.bones,P.salt,'骨桥与外环')];
    if(!open)detour=length(path);
    else assert(length(path)<detour*.75,'放桥后没有缩短路线');
    for(const p of Object.values(P))for(const q of Object.values(P))if(p!==q)route(river,p,q,p.n+' 到 '+q.n);
    for(const [x,y] of [[770,590],[771,643],[904,361],[1302,555],[260,402],[322,810],[1402,906],[333,457],[912,315],[1291,341],[591,812]])assert(!free(river,{x,y}),x+','+y+' 越界');
  }
  blocked(river,[
    [308,146,'对岸码头'],[670,235,'北侧航道'],[1125,743,'南侧星河'],
    [544,365,'桥头灯柱'],[1096,185,'远侧渔灯'],[973,583,'近侧渔灯'],
    [912,240,'远端栏柱'],[973,502,'近端栏柱'],[252,761,'桥西木桩'],[1578,285,'桥东木桩'],
    [842,258,'远侧护栏'],[846,583,'近侧护绳'],[1270,522,'桥下龙骨']
  ]);
  // 桥面两侧也应连续可走，不能只留桥心一条窄路。
  traverse(river,plank(150,602),plank(1630,83),'远侧木板');
  traverse(river,plank(1630,211),plank(150,740),'近侧木板');
  const left=plank(135,680),right=plank(1640,137);
  for(const [a,b] of [[left,right],[right,left]]){
    traverse(river,a,b,'桥面连续行走');
    route(river,a,b,'桥面全程寻路');
  }
  console.log('陨星荒原与倒悬星河通过，井口绕行、桥面与桥柱、两态切换及六地标全部双向行走');
}
sandbox(suite).catch(e=>{console.error(e.stack);process.exitCode=1});
