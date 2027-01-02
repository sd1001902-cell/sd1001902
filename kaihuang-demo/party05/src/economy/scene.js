// 世界坐标由各章提供。共用画布的屏幕像素和预警层级，不接管场景时钟。
khEco.add('mendbot',khMendBotLayer);
khEco.add('camp',khCampLayer);
const khEcoScene=(()=>{
  const layers=['field14','field23','sea','north','places','raidmap','gather','camp','mendbot','loot','corpse'];
  function draw(c,g){
    for(const key of layers){
      const m=khEco.get(key);
      if(!m?.draw)continue;
      c.save();
      try{m.draw(c,g)}finally{c.restore()}
    }
  }
  function tap(g,x,y){
    return !!(khEco.get('corpse')?.tap(g,x,y)||khEco.get('loot')?.tap?.(g,x,y)||khEco.get('mendbot')?.tap(g,x,y)||khEco.get('gather')?.tap?.(g,x,y))
  }
  function tick(g,dt){
    khEco.get('loot')?.tick?.(g,dt);
    khEco.get('corpse')?.tick(g,dt);
    khEco.get('gather')?.tick?.(g,dt);
  }
  return {draw,tap,tick}
})();
