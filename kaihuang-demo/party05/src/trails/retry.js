// 长图只有一个引擎关卡。保留镇石、计时、逐个击杀记录、路线和已获得的镇压，
// 从玩家所在分区的集结点重建当前遭遇。主动撤退与团灭走同一条路径。
function twRetryStage(g){
  const k=g.tk;
  if(k.done || k.paid)return;
  const q=g.tw;
  khLeadWipe(g);
  twPullFinish(g,true);
  q.retryRoom=q.where;
  if(g.state==='wipe')q.wipes=(q.wipes||0)+1;
  g.result='';g.endIn=0;
  g.five.done=0;
  // 重置旧首领的召唤计时。其余词缀沿用原版脱战时的上限。
  k.kunT=0;
  k.fireT=Math.min(k.fireT,15);
  k.castT=Math.min(k.castT,4);
  setupStage(g,0,false);
}
