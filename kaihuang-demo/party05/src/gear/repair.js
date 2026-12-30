// 旧存档中的 khRepair 是另一项迁移。此服务由经济核心统一注册。
const khGearRepair=(()=>{
  const prices=[40,80,170,230,320];
  const current=ch=>!!ch&&ch===CH&&ch===SAVE.chars[SAVE.cur];
  const equipped=ch=>khEco.get('gearTrade')?.equipped(ch)??[];
  /* @include gear/durability.js */

  // 按分累加，入口加成计入同一笔，最后且仅最后向上取整。
  function quote(mode='city',ch=CH){
    if(!ch||mode!=='city'&&mode!=='entry')return null;
    let sum=0,min=100;
    const rows=[];
    for(const p of equipped(ch)){
      const {id,uid,dur,q}=p;
      if(!Number.isInteger(q)||!prices[q]||!Number.isInteger(dur)||dur<0||dur>100)return null;
      if(dur===100)continue;
      min=Math.min(min,dur);
      sum+=(100-dur)*prices[q];
      rows.push({id,uid,dur,q})
    }
    return {mode,cost:Math.ceil(sum*(mode==='entry'?6:5)/500),min,count:rows.length,rows}
  }
  function repair(mode,expected,ch=CH){
    if(!current(ch)||khTownBusy(G))return false;
    const q=quote(mode,ch);
    if(!q?.cost||ch.gold<q.cost||expected&&(expected.mode!==mode||expected.cost!==q.cost||
      expected.rows.length!==q.count||q.rows.some((p,i)=>p.uid!==expected.rows[i].uid||p.dur!==expected.rows[i].dur)))return false;
    // tx 管理钱包与生活草稿。装备实例在草稿之外，失败时恢复原实例的耐久。
    const items=equipped(ch).filter(p=>p.dur<100);
    let ok=false;
    try{
      ok=khEco.tx(ch,(_,w)=>{
        if(w.gold<q.cost)return false;
        w.gold-=q.cost;
        for(const p of items)p.dur=100;
        return true
      })
    }finally{
      if(!ok)items.forEach((p,i)=>{p.dur=q.rows[i].dur})
    }
    if(ok&&q.min===0)refresh(G,ch);
    return ok
  }
  function open(mode='city',back){
    return typeof mode==='function'?khRepairPanel('city',mode):khRepairPanel(mode,back)
  }
  return {tick,death,quote,repair,open}
})();
