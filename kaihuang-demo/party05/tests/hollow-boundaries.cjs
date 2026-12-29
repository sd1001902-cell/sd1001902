'use strict';
// node tests/hollow-boundaries.cjs index.html
// 点位由实机近景选取，不读取岸线或护栏的实现数据。只操作内存地图，不创建角色。
const sandbox=require('./world-sandbox.cjs');
function suite(){
  const z='hollow',point=(x,y)=>({x,y}),free=p=>DT.free(z,p.x,p.y);
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const names='埠庭 埠林 庭台 台滩 滩湾 湾船 船井 井台 台林'.split(' ');
  // 每段都测一条贯通中心线和左右两处栏脚，包括在岸上与可走地面重合的部分。
  const crossings=[
    [473,259,560,154,473,220,511,252],
    [226,344,226,524,199,365,252,512],
    [977,153,1145,251,974,184,1008,138],
    [1145,251,1181,368,1152,362,1208,342],
    [1236,470,1236,701,1208,489,1264,696],
    [1368,814,1210,927,1312,810,1351,864],
    [1210,927,974,919,1008,889,994,949],
    [556,920,421,879,530,885,511,932],
    [421,879,313,651,339,643,290,671]
  ];
  const hazards=[
    [1019,355,'骨桥东端水面'],[509,601,'骨桥西端水面'],[519,517,'西桥背面'],
    [139,517,'倒骨林北滩'],[117,535,'倒骨林西北角'],[275,511,'倒骨林北侧肋骨'],
    [152,344,'千灯埠灯座'],[1164,818,'缺尾湾灯座']
  ];
  const posts=[[973,424],[1071,390],[1060,437],[991,375],[428,569],[462,616],[517,525],[551,576]];
  function cross(a,b,label){
    assert(free(a)&&free(b)&&DT.clear(z,a,b),label+' 中断');
    const count=Math.ceil(dist(a,b)/1.8);
    let p=a;
    for(let i=0;i<count;i++){
      p=DT.move(z,p,(b.x-a.x)/count,(b.y-a.y)/count);
      assert(free(p),label+' 离开通道')
    }
    assert(dist(p,b)<1e-5,label+' 没有到达')
  }
  function blocked(x,y,label){
    const p=point(x,y),q=DT.snap(z,x,y);
    assert(!free(p)&&free(q)&&dist(p,q)>0,label+' 错误落脚 '+x+','+y)
  }
  function bay(a,b){
    assert(!DT.clear(z,a,b),'缺尾湾穿栏');
    const dash=DT.move(z,a,b.x-a.x,b.y-a.y);
    assert(free(dash)&&DT.clear(z,a,dash)&&dist(a,dash)<dist(a,b)*.55,'冲锋穿过码头栏杆');
    const path=DT.path(z,a,b);
    assert(path.some(q=>q.x>1350),'缺尾湾未绕过桥头');
    let p=a;
    for(const q of path){cross(p,q,'缺尾湾绕行');p=q}
    assert(dist(p,b)<1e-5,'缺尾湾绕行终点不符')
  }
  for(const open of [false,true,false]){
    DT.hollowBridge(open);
    crossings.forEach(([x,y,u,v,l,t,r,b],i)=>{
      const a=point(x,y),q=point(u,v);
      cross(a,q,names[i]);cross(q,a,names[i]);
      blocked(l,t,names[i]);blocked(r,b,names[i])
    });
    for(const [x,y,label]of hazards)blocked(x,y,label);
    for(const [x,y]of [[510,556],[995,397],[1019,404],[525,560],[975,398]])
      assert.equal(free(point(x,y)),open,'升降桥脚点 '+x+','+y);
    for(const [x,y]of [[1071,390],[1060,437],[428,569],[462,616]])
      assert.equal(free(point(x,y)),!open,'收回桥后未恢复岸线 '+x+','+y);
    if(open)for(const [x,y]of posts)blocked(x,y,'骨桥立柱');
    const a=point(1312,772),b=point(1312,852);
    bay(a,b);bay(b,a);
    // 持续按下会沿斜栏滑动。检查每一步在栏杆的同一侧，不能只比较最终纵坐标。
    let p=a;
    for(let i=0;i<55;i++){
      p=DT.move(z,p,0,1.6);
      assert(free(p)&&p.y+(p.x-a.x)*113/158<810,'手动移动穿过缺尾湾护栏')
    }
    assert(p.y>a.y+10,'手动移动没有接近护栏')
  }
  console.log('倒悬星河通过，九段通道、两岸立柱、水面、灯座、升降切换和缺尾湾行走、绕行、冲锋均正常');
}
sandbox(suite).catch(e=>{console.error(e.stack);process.exitCode=1});
