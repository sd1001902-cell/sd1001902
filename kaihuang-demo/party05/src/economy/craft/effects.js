  const descriptions={
    power:v=>'伤害和治疗 +'+v+'%',guard:v=>'受到的普通攻击伤害 −'+v+'%',
    regen:v=>'脱战每秒额外恢复 '+v+'% 生命',rest:v=>'全队脱战每秒额外恢复 '+v+'% 生命',
    speed:v=>'采集读条缩短 '+v+'%',space:v=>'永久增加 '+v+' 格行囊容量',
    ride:v=>'野外骑乘速度 +'+v+'%',party:v=>'全队伤害和治疗 +'+v+'%'
  };
  const describe=r=>r.description||Object.entries(r.effect).map(([k,v])=>descriptions[k](v)).join('，');
  const end=f=>f.start+(recipes[f.id].minutes+(f.wax?8:0))*60000;
  function left(f,t){
    if(!f||t<f.start)return 0;
    return f.n?Infinity:Math.max(0,end(f)-t)
  }
  // 一帧内队员共用相同结果。现场之外的模拟、竞技场、战场均不使用生活增益。
  let lastWork,lastTime,bars;
  function bonus(g,u,key){
    if(!g||g!==G||!u||u.team!==0||(g.kind!=='field'&&g.kind!=='dungeon')||g.player?.pineActor?.duel||u.pineActor?.duel)return 0;
    const w=read(CH);
    if(!w)return 0;
    const me=u===g.player;
    if(!me&&!g.party?.includes(u))return 0;
    const t=khEco.now();
    if(Math.max(w.at,CH.khEco.gather.at||0,CH.khEco.market.at||0)>t+60000)return 0;
    if(w!==lastWork||t!==lastTime){
      bars={};
      for(const slot in w.buffs){
        const f=w.buffs[slot];
        if(!left(f,t))continue;
        const effects=recipes[f.id].effect;
        for(const k in effects)bars[k]=(bars[k]||0)+effects[k]
      }
      lastWork=w;lastTime=t
    }
    if(key==='welcome')return (bars.welcome||0)/100;
    const shared=key==='power'?bars.party:key==='regen'?bars.rest:key==='haste'&&drums&&t<drums.until&&present(drums)?6:0;
    return ((me?bars[key]||0:0)+(shared||0))/100
  }
