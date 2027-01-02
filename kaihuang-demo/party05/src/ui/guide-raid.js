// 团本地图手册。内容在 data/book，一个首领一份。这里只看配置，不读取或推进战斗状态。
function khMapRaidGuide(g,id){
  if(id==='tq_chao'||id==='tq_xing')id='tq_chen';
  const hero=!!g?.heroic,book=khBossBook(id,hero);if(!book)return null;
  // 时限和还能错几次，直接读战斗用的那份配置，改了数值这里跟着变
  const limit=hero?KH_HEROIC.enrage[id]:MOB[id].enrage,time=s=>Math.floor(s/60)+' 分'+(s%60?' '+s%60+' 秒':'钟');
  const cap=!hero?KH_PLANS[id]?.cap?.[0]||0:id.startsWith('nt_')?ntFaultCap(g,{type:id}):id==='t_tuo'?BP_STRIKE.cap:KH_PLANS[id]?.deadly?bpCap(hero,KH_PLANS[id]):0;
  book.extra=(limit?'开打 '+time(limit)+'还没打完，首领狂暴，全团很快倒光。':hero?'没有总时限，稳着打。':'')+
    (cap?'血条左边的格子记关键失误，记满'+(cap===2?'两':'三')+'次直接团灭。':'');
  return book
}
