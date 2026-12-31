// 五人本、秘境的地图手册。内容在 data/book/five.js，这里只补本层的高层规则和词缀。
function khMapFiveGuide(g,id){
  if(id==='gu')id='qinpi';
  const k=g?.ks,notes=[],book=khBossBook(id,false);if(!book)return null;
  if(k?.lv>=15&&TW_HIGH_RULES[g.dgId]){
    const [name,action]=TW_HIGH_RULES[g.dgId];
    const twice=k.lv>=18&&DUNGEON[g.dgId].stages[TW_BOSS_STAGE[15]].boss===id;
    notes.push('「'+name+'」'+action+'。'+(twice?'首领血量降至 55% 后还会再来一次。':''));
    const faster={tusk:'震地',bifang:'焚天',jiuweihu:'九尾幻身',daxie:'缩壳',tg_dashe:'循迹',tg_longchi:'镇龙符'}[id];
    if(faster)notes.push('「'+faster+'」会更早、更频繁地出现。');
  }
  for(const aff of ['xingtian','bifang','kunhua']){
    if(k?.has?.[aff])notes.push('词缀「'+KS_AFF[aff].n+'」'+KS_AFF[aff].d);
  }
  book.extra=notes.join('');
  return book
}
