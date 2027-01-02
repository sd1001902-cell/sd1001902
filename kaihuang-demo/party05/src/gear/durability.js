  // 固定 30 拍。每拍按等级加 0/25/50/75/100 个三分之一毫秒。
  // 25/3 毫秒的整数倍向下取整后，除以 25 的余数只可能是 0、8、16，
  // 分别代表余 0、1、2 个三分之一毫秒。换装、修理和读档后都可原样续计。
  function fighting(g){
    if(g.pine)return !!g.pine.fight?.battle?.();
    return g.units.some(e=>e.team===1&&e.alive&&e.combat&&!e.reset)
  }
  function personal(g){
    return typeof CH!=='undefined'&&CH&&typeof G!=='undefined'&&g===G&&current(CH)&&
      (g?.kind==='field'||g?.kind==='dungeon')&&g.state==='play'
  }
  // 仅跨越零点时重算绿字关联属性，不调用换装、重置技能、回填药水或生命。
  function refresh(u,ch){
    if(!u)return;
    const ps=charStats(ch),cls=CLS[ps.cls];
    u.sec=ps.sec;u.crit=ps.crit;u.dmgP=ps.dmgP;u.healP=ps.healP;
    u.thr=(ps.role==='tank'?cls.thr:1)*(1+(ps.thrK||0));
    u.resRegen=cls.res.regen*(1+(ps.regenK||0))
  }
  function wear(items,amount,loss){
    let broken=false;
    for(const p of items){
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
    return broken
  }
  // 同一社交编号可能由新人接替。只认当场队员的身份与实穿，不能借用同名者的装备和钱包。
  const hosts=new WeakMap();
  function resident(u){
    if(u?.kind!=='bot'||u.team!==0||!u.gear?.eq||!SAVE.soc?.P)return null;
    if(u.soc===undefined){
      // 少数固定队员已注册到这个角色名下，却还保留旧席位。按原身份找一次，普通随机补位不建档。
      const recruit=hosts.get(u),people=SAVE.soc.P;
      if(recruit&&recruit.ch===CH&&recruit.gear===u.gear&&recruit.people===people&&
        recruit.n===people.length&&(!recruit.p||people[recruit.p.i]===recruit.p))return recruit.p;
      const p=khCrewHost(CH,u.name,u.cls,u.race)||null;
      hosts.set(u,{ch:CH,gear:u.gear,people,n:people.length,p});
      return p
    }
    const p=khGuildPerson(u.soc,u.name,u.cls);
    return p&&u.race===p.r?p:null
  }
  function member(i,g){
    if(!personal(g)||!Number.isInteger(i)||i<0)return null;
    const p=SAVE.soc?.P?.[i],u=p&&g.party.find(x=>resident(x)===p);
    return u?{p,u}:null
  }
  function validWorld(save){
    if(save?.soc===undefined)return true;
    const people=save.soc?.P;
    return Array.isArray(people)&&people.every(p=>{
      if(!p)return false;
      const w=p.khWear;
      if(w===undefined)return true;
      return !!w&&typeof w==='object'&&!Array.isArray(w)&&Object.entries(w).every(([slot,a])=>
        SLOTS.includes(slot)&&a&&typeof a==='object'&&!Array.isArray(a)&&Object.keys(a).length===3&&
        typeof a.id==='string'&&Object.hasOwn(ITEM,a.id)&&ITEM[a.id].slot===khSlotBase(slot)&&
        Number.isInteger(a.dur)&&a.dur>=0&&a.dur<=100&&
        Number.isInteger(a.wearMs)&&a.wearMs>=0&&a.wearMs<120000)
    })
  }
  function residentSlots(u,p){
    const slots={},own=khEco.get('market')?.dress?.(p,u.gear.eq,u.lv)?.pieces;
    for(const slot of SLOTS){
      const id=u.gear.eq[slot];
      if(!id||ITEM[id]?.slot!==khSlotBase(slot))continue;
      const fit=own?.[slot];
      const real=p.khWear?.[slot];
      const was=real?.id===id?real:fit?.id===id?{id,dur:fit.dur,wearMs:fit.wearMs}:null;
      slots[slot]=was?.id===id?was:{id,dur:100,wearMs:0}
    }
    return slots
  }
  function refreshResident(u,p){
    // 实穿已经包括临时借装及橙装。只重算角色表，不再选装或重新初始化队员。
    const ch=khPartyChar(u,u.tree,{eq:u.gear.eq});
    const fit=khEco.get('market')?.dress?.(p,u.gear.eq,u.lv);
    ch.khGear={eq:fit?{...p.khWear,...fit.pieces}:p.khWear};
    refresh(u,ch)
  }
  // 缓存跟随本次出战的装备引用。标记和损耗一起留在当前 SAVE，随游戏正常存档，不逐帧写盘。
  const battleWear=new WeakMap();
  function residentWear(u,p,amount,loss,now){
    const m=khEco.get('market');
    if(!m?.markCombat)return;
    const epoch=Math.floor(now/21600000);
    let b=battleWear.get(u);
    if(!b||b.person!==p||b.eq!==u.gear.eq||b.saved!==p.khWear){
      const slots=residentSlots(u,p),items=Object.values(slots);
      if(!items.length)return;
      b={person:p,eq:u.gear.eq,saved:p.khWear,slots,items,epoch:null};
      if(items.some(x=>!x.dur))refreshResident(u,p);
      battleWear.set(u,b)
    }
    if(b.epoch!==epoch){
      if(m.resident&&!m.resident(p.i,SAVE))return;
      if(!m.markCombat(SAVE,p.i,now))return;
      b.epoch=epoch;
    }
    if(!amount&&!loss)return;
    if(b.saved!==b.slots)p.khWear=b.saved=b.slots;
    if(wear(b.items,amount,loss))refreshResident(u,p)
  }
  const rate=lv=>25*Math.min(4,Math.floor(lv/10));
  function tick(g){
    if(!personal(g))return;
    if(!fighting(g)){if(machines.has(g)&&!(g.khMendAt>g.t)){g.khMendAt=g.t+1;crewUse(g)}return}
    if(g.player?.alive&&CH.lv>=10&&wear(equipped(CH),rate(CH.lv),0))refresh(g.player,CH);
    if(!g.party||g.party.length<2)return;
    const now=khEco.now();
    for(const u of g.party){
      const p=u.alive&&resident(u);
      if(p)residentWear(u,p,rate(u.lv),0,now)
    }
  }
  function death(g,u=g.player){
    if(!personal(g))return;
    if(u===g.player){
      if(wear(equipped(CH),0,6))refresh(u,CH)
    }else{
      const p=g.party.includes(u)&&resident(u);
      if(p)residentWear(u,p,0,6,khEco.now())
    }
  }
