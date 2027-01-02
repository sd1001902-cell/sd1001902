  // 限次增益触发前先提交扣除。失败不产生攻击、治疗或补餐收益。
  function consume(g,u,id){
    if(g!==G||!CH||!u?.alive||u.pineActor?.duel||
       !['field','dungeon'].includes(g.kind))return false;
    // 队友的记在自己那本上，库存开吃时就扣过了
    if(u!==g.player){const r=recipes[id],f=u.khMeal?.[r.slot];if(f?.id!==id||!left(f,khEco.now()))return false;delete u.khMeal[r.slot];return true}
    const w=read(CH),r=recipes[id],f=w?.buffs[r.slot];
    if(!f||f.id!==id)return false;
    const at=clock(CH,w);
    if(paused(at)||!left(f,at))return false;
    return khEco.tx(CH,d=>{
      const b=d.gather.work;
      if(b.buffs[r.slot]?.id!==id)return false;
      delete b.buffs[r.slot];clean(b,at);b.seq++;return true
    })
  }
  function autoUse(ch,id,at){
    const r=recipes[id],hp=id==='heal1',mp=id==='wake2';
    const ok=khEco.tx(ch,d=>{
      const w=d.gather.work;
      clean(w,at);
      if(!spend(w,id,1)||!consumed(ch,d,id,1))return false;
      if(hp||mp){
        if(wait(w.kit,r.key,at))return false;
        w.kit[r.key]=at+90000
      }else{
        if(w.buffs['餐食']||!foods.includes(id))return false;
        w.buffs['餐食']={id,start:at}
      }
      w.seq++;return true
    });
    if(ok){if(hp||mp)restore(G.player,hp);toast('自动使用'+r.name+' × 1')}
    return ok
  }
  // 角色每帧只走时间与进食检查，药匣、药鼎和食盒每半秒复查一次。
  let nextCheck=0,owner=null,scene=null;
  function tick(g,u,dt){
    if(g!==G||!CH||!u?.alive||g.state!=='play'||u.pineActor?.duel||
       !['field','dungeon'].includes(g.kind)||u!==g.player)return;
    const w=read(CH);
    if(!w)return;
    if(owner!==CH||scene!==g){owner=CH;scene=g;nextCheck=0}
    if(meal){
      if(!present(meal)||u.combat||!usable(CH)||u.hp<meal.hp||u.moving||Math.hypot(u.x-meal.x,u.y-meal.y)>1)meal=null;
      else{
        u.hp=Math.min(u.hpMax,u.hp+Math.min(dt,meal.t)*.08*u.hpMax);
        meal.hp=u.hp;meal.t-=dt;if(meal.t<=0)meal=null
      }
    }
    const k=w.kit;
    if(!k&&!w.buffs['急救包']&&!medicine)return;
    if((nextCheck-=dt)>0)return;
    nextCheck=.5;
    const at=clock(CH,w);
    if(paused(at))return;
    if(medicine){
      if(!present(medicine)||at>=medicine.until)medicine=null;
      else for(const m of medicine.users){
        if(!m?.alive||m.hp>=m.hpMax*.25||m!==u&&!g.party?.includes(m))continue;
        restore(m,true);medicine.users.delete(m);
        if(m===u){toast('百草药鼎 · 已急救');return}
      }
    }
    if(u.hp<u.hpMax*.25&&!wait(k,'heal',at)&&left(w.buffs['急救包'],at)){
      if(khEco.tx(CH,d=>{
        const b=d.gather.work;
        delete b.buffs['急救包'];(b.kit??={}).heal=at+90000;clean(b,at);b.seq++;return true
      })){restore(u,true);toast('急救药囊 · 已急救')}
      return
    }
    if(k?.case3){
      if(k.hp&&u.hp*100<=u.hpMax*k.hp&&!wait(k,'heal',at)&&stock(w,'heal1'))return autoUse(CH,'heal1',at);
      if(k.mp&&energy(u)&&u.res*100<=u.resMax*k.mp&&!wait(k,'wake',at)&&stock(w,'wake2'))return autoUse(CH,'wake2',at)
    }
    if(k?.box3&&g.kind==='dungeon'&&g.calm>4&&usable(CH)&&!left(w.buffs['餐食'],at)){
      const id=[k.first,k.second].find(key=>key&&stock(w,key));
      if(id)autoUse(CH,id,at)
    }
  }
  // 采集方只在读条成功的同一份草稿中加产、扣工具次数；不取战斗随机数。
  const toolSlots={mine:['采矿'],wood:['伐木','护腕'],fish:['钓具','钓钩','鱼竿'],herb:['采药','护腕']};
  function toolBonus(slot){
    const w=read(CH),f=w?.buffs[slot];
    if(!f)return '';
    const at=clock(CH,w);
    return !paused(at)&&left(f,at)?f.id:''
  }
  function harvestExtra(d,n,t){
    const w=d.gather.work,slots=toolSlots[n.skill],notes=[];
    if(!w||!slots||!slots.some(s=>w.buffs[s]))return notes;
    const at=Math.max(t,clock(CH,w));
    if(paused(at))return notes;
    for(const slot of slots){
      const f=w.buffs[slot];
      if(!f?.n)continue;
      const extra=f.id==='hook3'&&Math.random()<.25||f.id==='basket2'&&Math.random()<.15||
        f.id==='wheel3'&&f.n%3===1||f.id==='pouch3'&&f.n%2===1;
      if(extra){
        const id=f.id==='pouch3'?'herb1':n.skill+n.tier;
        if(!khEco.change(d,id,1))return false;
        notes.push(khEco.catalog[id].name+' +1')
      }
      if(!--f.n){delete w.buffs[slot];notes.push(recipes[f.id].name+'用完')}
    }
    clean(w,at);w.seq++;return notes
  }
