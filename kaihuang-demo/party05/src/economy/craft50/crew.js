  /* ===== 战鼓、队友的补给（用户 2027-01-02 定） =====
     战鼓打着的时候敲，全队一起加速。一支队伍十分钟只吃一次，谁敲都算。数值在 combat/engine.js 的 KH_DRUM。
     队友开打前吃自己身上的饭、抹油、贴护具、带药囊，有大宴、暖锅、药鼎的摆出来。效果和真人走同一个 bonus。
     从自己的库存里扣，没有就没有，不白送。 */
  let roll={ch:null,until:0};
  // 存档里记的是敲完 90 秒，旧版读得懂；真正要歇多久多加 510 秒。
  const drumWait=ch=>{const t=khEco.now(),k=read(ch)?.kit;return Math.max(0,roll.ch===ch?roll.until-t:0,k?.beat?k.beat+(KH_DRUM.rest-90)*1000-t:0)};
  const drumSkins=ch=>{const w=read(ch);return w?.kit?.drum4?(w.kit.faces||0)+stock(w,'membrane4'):0};
  function drumWhy(ch,g=G){
    if(!read(ch)?.kit?.drum4)return '先安装夔牛战鼓';
    if(!g?.player?.alive||g.state!=='play'||!['field','dungeon'].includes(g.kind)||khTownField(g)||g.pine?.voyage)return '这里不能敲鼓';
    const rest=drumWait(ch);
    if(rest)return '刚敲过，这支队伍还要歇 '+Math.ceil(rest/60000)+' 分钟';
    return drumSkins(ch)?paused(clock(ch,read(ch)))?'请检查设备时间':'':'鼓面用完了，要战鼓蒙皮'
  }
  // 先用装着的鼓面，用完了直接拿蒙皮顶上，不用再点一次补。
  function beat(ch,seq=read(ch)?.seq){
    if(ch!==CH||drumWhy(ch))return false;
    const ok=khEco.tx(ch,d=>{
      const w=d.gather.work,k=w.kit,at=clock(ch,w);
      if(seq!==w.seq)return false;
      if(k.faces)k.faces--;
      else if(!spend(w,'membrane4',1)||!consumed(ch,d,'membrane4',1))return false;
      k.beat=at+90000;clean(w,at);w.seq++;return true
    });
    if(ok)drumRoll(G,G.player);
    return ok
  }
  function drumRoll(g,by){
    roll={ch:CH,until:khEco.now()+KH_DRUM.rest*1000};
    let n=0;
    for(const u of new Set([g.player,...g.party]))if(u?.alive){addBuff(u,'khDrum',KH_DRUM.sec,{by:by.id});n++}
    ev(g,{k:'khDrum',u:by.id,n})
  }

  const mate=(g,u)=>(u.khMate??=khRelFighter(g,u,false)||0)||null;
  const packOf=p=>p&&khEco.get('market')?.resident?.(p.i,SAVE);
  const pay=(p,delta)=>!!khEco.get('market')?.adjustResident?.(SAVE,p.i,delta);
  // 队友敲鼓：喊了爆发，或者首领只剩三成血。真人自己的鼓能敲就先让着，拖到两成还没敲才替上。
  function crewDrum(g){
    if(drumWait(CH))return;
    const call=g.khOrder?.offense?.key;
    if(call==='hold')return;
    const b=g.units.find(e=>e.kind==='boss'&&e.team===1&&e.alive&&e.combat&&!e.reset&&!e.fly&&!(e.guardK>0&&e.guardK<.5));
    if(!b||call!=='burst'&&b.hp>b.hpMax*(drumWhy(CH)?.3:.2))return;
    for(const u of g.party){
      if(u===g.player||!u.alive||u.stun>0)continue;
      const p=mate(g,u),a=packOf(p);
      if(a?.kits.includes('drum4')&&a.stock.membrane4>0&&pay(p,{stock:{membrane4:-1}}))return drumRoll(g,u)
    }
  }

  // 每人吃什么看位置。同一格只占一样，前面的没有才换后面的。
  const books=new WeakMap();
  const diet=u=>{
    const role=roleOf(u),near=!!CLS[u.cls].auto?.melee;
    return [role==='heal'?['steam3','sashimi2']:role==='tank'?['sashimi2','roast3']:near?['roast3','sashimi2']:['cold4','sashimi2'],
      role==='heal'?[]:['sun4','edge1'],role==='tank'?['guard4','scale4']:[],['aid4']]
  };
  function crewEat(g,t){
    const fed=[];
    for(const u of g.party){
      if(u===g.player||!u.alive)continue;
      const p=mate(g,u),a=packOf(p);
      if(!a)continue;
      const book=books.get(p)||{},used={};
      for(const list of diet(u)){
        const id=list.find(id=>a.stock[id]>0);
        if(!id||left(book[recipes[id].slot],t))continue;
        // 手里差一点的不去换身上好的，只补空着的格子
        used[id]=-1;book[recipes[id].slot]={id,start:t}
      }
      if(Object.keys(used).length&&pay(p,{stock:used})){books.set(p,book);fed.push(u.id)}
    }
    return fed
  }
  // 桌上没席就看谁带了，一次只摆一样。药鼎另算。
  function crewLay(g,t){
    const w=read(CH),want=[];
    if(!left(w?.buffs['宴席'],t)&&!feasts.includes(w?.buffs['餐食']?.id))want.push(...feasts);
    if(g.raid&&!(present(medicine)&&medicine.until>t&&medicine.users.size))want.push('pot4');
    let table=false;
    for(const id of want){
      if(id!=='pot4'&&table)continue;
      const u=g.party.find(u=>u!==g.player&&u.alive&&packOf(mate(g,u))?.stock[id]>0);
      if(!u)continue;
      const ok=khEco.tx(CH,d=>{
        const w=d.gather.work??=empty(),at=clock(CH,w);
        clean(w,at);
        if(id!=='pot4')w.buffs['宴席']={id,start:at};
        w.seq++;return true
      });
      if(!ok||!pay(mate(g,u),{stock:{[id]:-1}}))continue;
      if(id==='pot4')placePot(CH,t,u);else{table=true;camp(CH,id,u)}
      ev(g,{k:'khLaid',u:u.id,id})
    }
  }
  // 附近还有没打的首领，又没人在打架，才算开打前。
  const ahead=g=>!!g.ks&&g.t<25||g.units.some(e=>e.team===1&&e.alive&&e.kind==='boss'&&!e.combat&&dist(e,g.player)<1300);
  // 队伍这边没有「在战斗」的标记，看有没有怪正打着。
  const brawl=g=>g.units.some(e=>e.team===1&&e.alive&&e.combat&&!e.reset);
  const care=new WeakMap();
  function crewTick(g,dt){
    if(g.kind!=='dungeon'||g.state!=='play'||!g.party||g.opts?.pvp)return;
    let s=care.get(g);
    if(!s)care.set(g,s={t:0,calm:0,ate:-99,bill:new Map()});
    const own=g===G&&CH;
    for(const u of g.party){
      if(u.kind!=='bot'||u.team!==0)continue;
      // 红药：跟真人一样最多带二十瓶，45 秒一瓶，血低于三成半就喝。有档案的八金一瓶从自己兜里出。
      if(u.khPots===undefined){const a=own&&packOf(mate(g,u));u.khPots=u.pot=a?Math.min(POT_MAX,Math.floor(a.gold/POT_PRICE)):POT_MAX}
      const book=own&&u.khMate?books.get(u.khMate):null;
      u.khMeal=book||null;
      if(book)u.khCraftStill=u.moving?0:Math.min(3,(u.khCraftStill||0)+dt)
    }
    if((s.t-=dt)>0)return;
    s.t=.4;
    const hot=brawl(g);
    if(hot)for(const u of g.party){
      if(u.kind!=='bot'||!u.alive)continue;
      if(own&&u.khMeal&&u.hp<u.hpMax*.25&&left(u.khMeal['急救包'],khEco.now())){delete u.khMeal['急救包'];restore(u,true)}
      if(u.hp<u.hpMax*.35&&usePotion(g,u)&&own&&u.khMate)s.bill.set(u.khMate,(s.bill.get(u.khMate)||0)+1)
    }
    if(!own)return;
    if(hot){s.calm=0;crewDrum(g);return}
    if((s.calm+=.4)<1.6)return;
    for(const [p,n] of s.bill)pay(p,{gold:-Math.min(n*POT_PRICE,packOf(p)?.gold||0)});
    s.bill.clear();
    if(g.t-s.ate<8||khEco.get('market')?.preparing?.()||!ahead(g))return;
    s.ate=g.t;
    const t=khEco.now();
    if(paused(clock(CH,read(CH))))return;
    crewLay(g,t);
    const ids=crewEat(g,t);
    if(ids.length)ev(g,{k:'khFed',ids})
  }
  const mealOf=p=>{const b=books.get(p),t=khEco.now();return b?Object.values(b).filter(f=>left(f,t)).map(f=>recipes[f.id]):[]};
