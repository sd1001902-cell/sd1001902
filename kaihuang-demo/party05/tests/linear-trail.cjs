'use strict';
// 原长图的逐房载入、11 区、固定支路等断言仍用于维护共用战斗引擎。
// 只在 Node 测试内固定布局。发布的 05 没有旧秘境开关，正式五图由 live-*-test.cjs 验收。
module.exports=function linearTrial(page,quiet=false){
  const text=require('node:fs').readFileSync(page,'utf8');
  const point='if(G.ks&&DG.trail)khEnterAtlas(G);else if(!G.ks&&twRealmDefs[id])twBind(G);';
  if(text.split(point).length!==2)throw Error('请复核旧布局测试挂接位置');
  if(!quiet)console.log('兼容性测试 · 固定旧 11 区布局，使用本次正式包内的组队、战斗和结算逻辑');
  return text.replace(point,'if(G.ks?DG.trail:twRealmDefs[id])twBind(G,opts?.ks?.trail);')
};
