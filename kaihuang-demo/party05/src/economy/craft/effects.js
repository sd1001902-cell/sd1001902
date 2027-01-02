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
  // 血条上方的小圆圈：自己身上打架用得着的餐和药。采集、骑乘那几样不占地方，战鼓在核心那一条。
  const worn=['爆发','雷引','宴席','餐食','兵刃','护具','药力','急救包'];
  function badges(g,u){
    const w=read(CH),rows=[];
    if(!w||g!==G||u!==g?.player)return rows;
    const t=khEco.now();
    for(const slot of worn){
      const f=w.buffs[slot],r=f&&recipes[f.id],rest=f&&!f.n?left(f,t):0;
      if(rest>0)rows.push({id:f.id,n:r.name,t:rest/1000,T:(end(f)-f.start)/1000,d:describe(r)+'。'})
    }
    return rows
  }
  // 一帧内队员共用相同结果。现场之外的模拟、竞技场、战场均不使用生活增益。
  // 真人和队友同一套：自己吃的只管自己，大宴、暖锅、火盆管全队。队友吃的记在 khMeal（craft50/crew.js）。
  let lastWork,lastTime,bars;
  const sums=new WeakMap();
  function tally(buffs,t){
    const out={};
    for(const slot in buffs){
      const f=buffs[slot];
      if(!left(f,t))continue;
      const effects=recipes[f.id].effect;
      for(const k in effects)out[k]=(out[k]||0)+effects[k]
    }
    return out
  }
  function bonus(g,u,key){
    if(!g||g!==G||!u||u.team!==0||(g.kind!=='field'&&g.kind!=='dungeon')||g.player?.pineActor?.duel||u.pineActor?.duel)return 0;
    const me=u===g.player;
    if(!me&&!g.party?.includes(u))return 0;
    const w=read(CH),t=khEco.now();
    let team=null;
    if(w&&Math.max(w.at,CH.khEco.gather.at||0,CH.khEco.market.at||0)<=t+60000){
      if(w!==lastWork||t!==lastTime){bars=tally(w.buffs,t);lastWork=w;lastTime=t}
      team=bars
    }
    if(key==='welcome')return (team?.welcome||0)/100;
    let own=me?team:null;
    if(!me&&u.khMeal){
      let q=sums.get(u.khMeal);
      if(!q||q.t!==t||q.u!==u)sums.set(u.khMeal,q={t,u,v:tally(u.khMeal,t)});
      own=q.v
    }
    return ((own?.[key]||0)+(team&&key==='power'?team.party||0:team&&key==='regen'?team.rest||0:0))/100
  }
