/* 炎：不同装备、有没有核心橙，补冰刺值不值。用「khChillDue 关 / 开」对照 */
const D0=khChillDue;
for(const ti of [0,2])for(const [gear,core] of [['T0',0],['T1',0],['T1',1],['T2',0],['T2',1],['T3',0],['T3',1]]){const st=charStats(dress('mage',ti,{gear,core,com:core})),r=[];
  for(const n of [1,3])for(const on of [0,1]){khChillDue=on?D0:()=>false;let d=0;for(let s=0;s<8;s++)d+=feel({cls:'mage'},{secs:150,seed:45119+1911*s,stats:st,drive:'best',n}).dps/8;r.push(d)}
  out(['炎','','雷'][ti],gear,core?'带橙':'没橙','单体',Math.round(r[0]),(100*(r[1]/r[0]-1)).toFixed(1)+'%','三目标',Math.round(r[2]),(100*(r[3]/r[2]-1)).toFixed(1)+'%')}
