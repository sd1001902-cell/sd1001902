'use strict';
// 逐层核对增援与巡逻脚点，重整不得移动头领或额外增员。
const run=require('./engine.cjs');
run(function checkGarrison(){
 const create=jadeCharacter;
 let level=3;
 jadeCharacter=function(cls){create(cls);CH.keystone.lv=level};
 for(level of [3,5,10,15,20]){
  const g=start(),q=g.tw;
  check.equal(g.ks.lv,level);
  const guard=()=>q.packs.map((pack,i)=>pack.some(m=>m.twGuard)?i:-1).filter(i=>i>=0);
  const roster=()=>q.packs.map(pack=>pack.map(m=>[m.mob,m.hpMax,!!m.twGuard]));
  const before=roster();
  const bad=[];
  for(const [i,pack] of q.packs.entries())for(const [j,e] of pack.entries()){
    const [,x,y]=groups[i];
    const at=plane(e);
    const pt=e.mob==='jiuweihu'?[x,y-140*KY]:[x+(j-(pack.length-1)/2)*62,y+(pack.length===1?0:j%2?21:-16)];
    if(Math.hypot(pt[0]-at[0],pt[1]-at[1])>=.05||twFind(g,...at)<0)bad.push('驻军'+i+'/'+j);
    if(e.xgPath)for(let n=1;n<e.xgPath.length;n++){
      const from=plane(e.xgPath[n-1]),to=plane(e.xgPath[n]);
      if(!twFree(g,...from,...to)||twFind(g,...to)<0)bad.push('巡逻'+i+'/'+j+'/'+n)
    }
  }
  console.log(level,'层 驻军',q.packs.flat().length-3,'头领组',guard().join(','),'异常',bad.join(',')||'无');
  check.deepEqual(guard(),level<5?[]:[1,3,6,8,11,13,16]);
  for(let i=0;i<rooms.length;i++){
    q.where=i;twRetryStage(g);step();
    if(g.pull)bad.push('重整入战'+rooms[i].name);
    check.deepEqual(roster(),before);
  }
  check.deepEqual(bad,[])
 }
},{timeout:240000});
