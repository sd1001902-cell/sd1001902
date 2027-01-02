// 旧存档中的 khRepair 是另一项迁移。此服务由经济核心统一注册。
const khGearRepair=(()=>{
  const prices=[40,80,170,230,320];
  const current=ch=>!!ch&&ch===CH&&ch===SAVE.chars[SAVE.cur];
  const equipped=ch=>khEco.get('gearTrade')?.equipped(ch)??[];
  const box='repairkit3',bot='repairbot4';
/* @include gear/durability.js */

  // 按分累加，入口加成计入同一笔，最后且仅最后向上取整。
  function price(mode,items){
    let sum=0,min=100;
    const rows=[];
    for(const p of items){
      const {id,uid,dur}=p,q=p.q??ITEM[id]?.q;
      if(!Number.isInteger(q)||!prices[q]||!Number.isInteger(dur)||dur<0||dur>100)return null;
      if(dur===100)continue;
      min=Math.min(min,dur);
      sum+=(100-dur)*prices[q];
      rows.push({id,uid,dur,q})
    }
    return {mode,cost:Math.ceil(sum*(mode==='entry'?6:5)/500),min,count:rows.length,rows}
  }
  function quote(mode='city',ch=CH){
    if(!ch||!['city','entry','box','robot'].includes(mode))return null;
    const q=price(mode,equipped(ch));
    if(q&&mode==='robot')q.until=robot()?.until;
    return q
  }
  function quoteResident(i,g=G){
    const a=member(i,g);
    if(!a)return null;
    const q=price('robot',Object.values(residentSlots(a.u,a.p)));
    return q?{cost:q.cost,min:q.min,count:q.count}:null
  }
  function ready(g){
    return personal(g)&&g.player?.alive&&!g.player.combat&&!g.pine?.voyage&&!g.pine?.loadingHollow&&
      !g.ks?.done&&!fighting(g)&&!khGearLocked(CH)
  }
  function canOpen(mode,g=G){
    if(mode==='box')return !g||ready(g);
    if(mode==='robot')return ready(g)&&g.party.some(u=>u.kind==='bot'&&u.team===0);
    return (mode==='city'||mode==='entry')&&!khTownBusy(g)
  }
  function stock(mode,ch=CH){
    const id=mode==='box'?box:bot;
    return khEco.read(ch).gather.work?.stock[id]||0
  }
  function spend(ch,d,id){
    if(!khEco.get('craft')?.changeStock(d,id,-1,ch))return false;
    const aid=khEco.get('aid');
    return aid?aid.consume(ch,id,1,d)===true:!d.aidBound?.[id]
  }

  // 机器人属于当局队伍，不是角色增益。退队、重进或切角色后不能带去另一局。
  const machines=new WeakMap();
  const scene=g=>g.kind==='dungeon'?g.dgId:g.pine?.zone??g.zone?.id;
  function robot(g=G){
    if(!g||g!==G)return null;
    const r=machines.get(g);
    if(!r)return null;
    const now=khEco.now();
    if(r.ch!==CH||r.kind!==g.kind||r.scene!==scene(g)||r.party!==g.party||!current(CH)||!g.party.includes(g.player)||
      !g.party.some(u=>u.kind==='bot'&&u.team===0)||g.state==='done'||g.ks?.done||
      r.owner!=='player'&&!g.party.some(u=>resident(u)===r.person)||now<r.at||now>=r.until){
      machines.delete(g);return null
    }
    return {owner:r.owner,until:r.until,left:Math.ceil((r.until-now)/1000),x:r.x,y:r.y}
  }
  function needRobot(g){
    if(!canOpen('robot',g)||robot(g))return false;
    if(quote('robot')?.cost)return true;
    return g.party.some(u=>{const p=resident(u);return p&&quoteResident(p.i,g)?.cost})
  }
  function place(g,owner,person){
    const at=khEco.now(),u=person?g.party.find(v=>resident(v)===person):g.player;
    machines.set(g,{ch:CH,kind:g.kind,scene:scene(g),party:g.party,owner,person,at,until:at+300000,x:(u||g.player).x+82,y:(u||g.player).y+14});
    g.khMendPlaced=crewUse(g,true);
    return true
  }
  // 机器人在场时，脱战的队友谁坏了谁去修，不用真人一个个点（用户 2027-01-02：放了机器人队友也不去修）。
  function crewUse(g,quiet){
    if(!ready(g)||!robot(g))return null;
    const sum=mendParty(g,u=>u.alive&&!u.combat);
    if(sum&&!quiet)ev(g,{k:'khMendBot',n:sum.n,cost:sum.cost,ids:sum.ids});
    return sum
  }
  function placeRobot(g=G){
    const ch=CH;
    return needRobot(g)&&khEco.tx(ch,d=>spend(ch,d,bot))&&place(g,'player',null)
  }

  function repair(mode,expected,ch=CH){
    if(!current(ch)||!canOpen(mode))return false;
    const q=quote(mode,ch);
    if(!q?.cost||ch.gold<q.cost||mode==='robot'&&!q.until||
      expected&&(expected.mode!==mode||expected.cost!==q.cost||expected.until!==q.until||
      expected.rows.length!==q.count||q.rows.some((p,i)=>p.uid!==expected.rows[i].uid||p.dur!==expected.rows[i].dur)))return false;
    // tx 管理钱包与生活草稿。装备实例在草稿之外，失败时恢复原实例的耐久。
    const items=equipped(ch).filter(p=>p.dur<100);
    let ok=false;
    try{
      ok=khEco.tx(ch,(d,w)=>{
        if(w.gold<q.cost||mode==='box'&&!spend(ch,d,box))return false;
        w.gold-=q.cost;
        for(const p of items)p.dur=100;
        return true
      })
    }finally{
      if(!ok)items.forEach((p,i)=>{p.dur=q.rows[i].dur})
    }
    if(ok&&q.min===0)refresh(G?.player,ch);
    return ok
  }

  // 市场只修改传入的草稿，居民扣费或扣工具、参战标记、修好后的耐久仅提交一次。
  function settle(p,delta,slots){
    const m=khEco.get('market');
    if(!m?.adjustResident||!m.markCombat)return false;
    const draft={...SAVE},ledger=SAVE.khMarket,old=p.khWear;
    if(!m.adjustResident(draft,p.i,delta)||!m.markCombat(draft,p.i,khEco.now()))return false;
    let ok=false;
    try{
      SAVE.khMarket=draft.khMarket;
      if(slots){
        if(ledger?.people?.[p.i]?.worn||Object.values(slots).some(a=>a.wearMs))p.khWear=slots;
        else delete p.khWear
      }
      ok=!!saveGame();
      return ok
    }finally{
      if(!ok){
        if(ledger===undefined)delete SAVE.khMarket;else SAVE.khMarket=ledger;
        if(old===undefined)delete p.khWear;else p.khWear=old
      }
    }
  }
  function placeResident(i,g=G){
    const a=member(i,g);
    return !!a&&!!a.u.alive&&!a.u.combat&&needRobot(g)&&settle(a.p,{stock:{[bot]:-1}})&&place(g,i,a.p)
  }
  function repairResident(i,g=G){
    const a=member(i,g);
    if(!a?.u.alive||a.u.combat||!canOpen('robot',g)||!robot(g))return false;
    const slots=residentSlots(a.u,a.p),q=price('robot',Object.values(slots));
    if(!q?.cost)return false;
    for(const k in slots)slots[k]={...slots[k],dur:100};
    if(!settle(a.p,{gold:-q.cost},slots))return false;
    if(!q.min)refreshResident(a.u,a.p);
    return true
  }
  // 队友进本前、团灭后各自花自己的钱修满（用户 2027-01-02：电脑从来不修，连灭十几次绿字全失效）。
  // 钱不够的先修好再说，不让真人替看不见的坏装备买单。只改内存，随这一刻的正常存档一起落盘。
  function mendParty(g=G,pick){
    if(!g?.party||g!==G||!CH||!current(CH))return null;
    const m=khEco.get('market'),sum={n:0,cost:0,low:100,off:0,ids:[]};
    for(const u of g.party){
      const p=(!pick||pick(u))&&resident(u);
      if(!p)continue;
      const slots=residentSlots(u,p),q=price('robot',Object.values(slots));
      if(!q?.cost)continue;
      const pay=Math.min(q.cost,m?.resident?.(p.i,SAVE)?.gold||0);
      if(pay>0&&m?.adjustResident?.(SAVE,p.i,{gold:-pay}))sum.cost+=pay;
      for(const k in slots)slots[k]={...slots[k],dur:100};
      if(SAVE.khMarket?.people?.[p.i]?.worn||Object.values(slots).some(a=>a.wearMs))p.khWear=slots;
      else delete p.khWear;
      sum.n++;sum.ids.push(u.id);sum.low=Math.min(sum.low,q.min);if(!q.min)sum.off++;
      refreshResident(u,p)
    }
    return sum.n?sum:null
  }
  // 队友身上每件还剩多少耐久。没有档案的临时补位不磨损，按满算。
  function crewWear(u){
    const p=resident(u),rows={};
    if(p)for(const [k,a] of Object.entries(residentSlots(u,p)))rows[k]=a.dur;
    else for(const k of SLOTS)if(u.gear?.eq?.[k])rows[k]=100;
    const all=Object.values(rows);
    return {rows,min:all.length?Math.min(...all):100,off:all.filter(v=>!v).length}
  }
  function open(mode='city',back){
    if((mode==='robot'||mode==='box')&&!canOpen(mode)){
      toast(mode==='robot'?'请与队友同场，脱战后再使用机器人':'请脱战后再使用修理箱');return false
    }
    return typeof mode==='function'?khRepairPanel('city',mode):khRepairPanel(mode,back)
  }
  // 战斗时沿用 khWear。市场草稿只接同一居民同槽同物，交易并发遇到磨损立即取消旧草稿。
  function marketWear(b,w){
    const tracked=[];
    for(let i=0;i<b.people.length;i++){
      const person=w.P[i],p=b.people[i],wear=person.khWear;
      if(!wear||p.who!==person.n)continue;
      tracked.push([person,p,JSON.stringify(wear)]);
      for(const slot in p.worn){
        const v=p.worn[slot],real=wear[slot];
        if(real?.id===v.id){v.dur=real.dur;v.wearMs=real.wearMs}
      }
    }
    return set=>{
      for(const [person,p,before] of tracked){
        if(JSON.stringify(person.khWear)!==before)return false;
        let wear;
        for(const slot in p.worn){
          const v=p.worn[slot],live=person.khWear[slot];
          if(v.id!==live?.id||v.dur===live.dur&&v.wearMs===live.wearMs)continue;
          (wear??={...person.khWear})[slot]={id:v.id,dur:v.dur,wearMs:v.wearMs}
        }
        if(wear)set(person,'khWear',wear)
      }
      return true
    }
  }
  return {marketWear,tick,death,quote,repair,open,canOpen,stock,robot,needRobot,placeRobot,quoteResident,placeResident,repairResident,mendParty,crewWear,validWorld}
})();
