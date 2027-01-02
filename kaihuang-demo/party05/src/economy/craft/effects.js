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
  // 血条上方的小圆圈：自己身上打架用得着的餐和药，加上正在响的战鼓。采集、骑乘那几样不占地方。
  const worn=['爆发','雷引','餐食','兵刃','护具','药力','急救包'];
  function badges(g,u){
    const w=read(CH),rows=[];
    if(!w||g!==G||u!==g?.player)return rows;
    const t=khEco.now();
    if(drums&&t<drums.until&&present(drums))rows.push({id:'drum4',n:'战鼓',t:(drums.until-t)/1000,T:12,d:'全队急速 +6%。'});
    for(const slot of worn){
      const f=w.buffs[slot],r=f&&recipes[f.id],rest=f&&!f.n?left(f,t):0;
      if(rest>0)rows.push({id:f.id,n:r.name,t:rest/1000,T:(end(f)-f.start)/1000,d:describe(r)+'。'})
    }
    return rows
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
