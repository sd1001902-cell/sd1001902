  // 固定 30 拍。每拍按等级加 0/25/50/75/100 个三分之一毫秒。
  // 25/3 毫秒的整数倍向下取整后，除以 25 的余数只可能是 0、8、16，
  // 分别代表余 0、1、2 个三分之一毫秒。换装、修理和读档后都可原样续计。
  function fighting(g){
    if(g.pine)return !!g.pine.fight?.battle?.();
    return g.units.some(e=>e.team===1&&e.alive&&e.combat&&!e.reset)
  }
  function personal(g){
    return typeof CH!=='undefined'&&CH&&typeof G!=='undefined'&&g===G&&current(CH)&&
      (g.kind==='field'||g.kind==='dungeon')&&g.state==='play'
  }
  // 仅跨越零点时重算绿字关联属性，不调用换装、重置技能、回填药水或生命。
  function refresh(g,ch){
    if(!g?.player)return;
    const u=g.player,ps=charStats(ch),cls=CLS[ps.cls];
    u.sec=ps.sec;u.crit=ps.crit;u.dmgP=ps.dmgP;u.healP=ps.healP;
    u.thr=(ps.role==='tank'?cls.thr:1)*(1+(ps.thrK||0));
    u.resRegen=cls.res.regen*(1+(ps.regenK||0))
  }
  function wear(g,amount,loss){
    let broken=false;
    for(const p of equipped(CH)){
      if(p.dur<=0)continue;
      let points=loss;
      if(amount){
        const tail=p.wearMs%25;
        const elapsed=amount+(tail===8?1:tail===16?2:0);
        p.wearMs+=Math.floor(elapsed/3);
        if(p.wearMs>=120000){p.wearMs-=120000;points++}
      }
      if(points){
        p.dur=Math.max(0,p.dur-points);
        if(!p.dur)broken=true
      }
    }
    if(broken)refresh(g,CH)
  }
  function tick(g){
    if(!personal(g)||!g.player?.alive||CH.lv<10||!fighting(g))return;
    wear(g,25*Math.min(4,Math.floor(CH.lv/10)),0)
  }
  function death(g){
    if(personal(g))wear(g,0,6)
  }
