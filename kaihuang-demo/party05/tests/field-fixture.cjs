'use strict';
// 将构建后的正式青岚泽布怪函数只在 VM 内开放给隔离的输入测试。
// 触控和爆发测试只保留一只真实野怪，避免相邻怪物干扰；实战另走完整的地图入口。
function fieldSample(stats,fac,seed,auto=false,all=false){
  const at=QL.spawn('snake');
  const g=newField(stats,fac,seed,{auto,zone:'marsh',at:[at.x,at.y]});
  g.ql={id:'snake',sub:false};
  // 布怪要看当前角色的据点进度。没有角色的用例临时借一个。
  const old=CH;if(!CH){CH=newChar(fac,FAC[fac].races[0],'warrior','布怪');CH.lv=stats.lv||18}
  try{QL.testSpawn(g)}finally{CH=old}
  if(!all){
    const e=g.units.find(u=>u.team===1&&g.spawns[u.spawnI]?.id==='snake');
    if(!e)throw Error('蛇谷没有可交战的怪物');
    g.units=g.units.filter(u=>u.team!==1||u===e);
    delete g.ql;
  }
  return g
}
module.exports=src=>{
  const marker='return {save,sync,setup,jump,enter,clip,';
  if(src.split(marker).length!==2)throw Error('缺失青岚泽入口');
  return src.replace(marker,marker+'testSpawn:spawnField,').replace('/* party05-end */',()=>fieldSample.toString()+'\n/* party05-end */')
};
