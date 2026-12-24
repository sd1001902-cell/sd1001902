'use strict';
// 橙色武器总开关 KH_LEGEND_ON 在 src/player/mounts.js。回归要看封存和打开两种状态，这里把载入的页面源码切到指定的一种。
// 没有这个开关的旧版页面等同打开。
const line=/const KH_LEGEND_ON=(?:true|false);/g;
module.exports=(js,on)=>{
  const n=js.match(line)?.length||0;
  if(n>1||!n&&!on)throw Error('页面里应有一处 KH_LEGEND_ON，实际 '+n);
  return js.replace(line,'const KH_LEGEND_ON='+!!on+';');
};
