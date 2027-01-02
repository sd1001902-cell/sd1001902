  // 旧装备接口负责人物、货包与订单。有居民实穿时也把绑定编号并入同一个去重集合。
  function validOutfits(save){
    if(!save?.khMarket?.people?.some?.(p=>p?.worn))return validGearSave(save);
    try{
      const seen=new Set();
      for(const p of save.khMarket.people){
        if(!p.worn)continue;
        for(const v of Object.values(p.worn)){
          if(v?.bound!==true||seen.has(v.uid)||!gearService()?.valid({...v,bound:false}))return false;
          seen.add(v.uid)
        }
      }
      return Array.isArray(save.chars)&&save.chars.every(c=>validGear(c,seen))&&uniqueGear(save.khMarket,seen)
    }catch{return false}
  }
  const FIRST_SHARED=2000000000000;
  const gearApi=()=>gearService();
  const hero=k=>typeof k==='string';
  function available(ch,id,d=khEco.read(ch)){
    if(!good(id))return 0;
    const held=khEco.get('aid')?.restricted?.(ch,id,d)??d.aidBound?.[id]??0;
    return int(held,0,999999)?Math.max(0,quantity(d,id)-held):0
  }
  const viewFields=['id','shared','from','mat','qty','start','buy','seller','by','top','second','hold'];
  function viewValid(o,m){
    // 旧档里的公开报价没有 end，照样能读，下一次开市时换掉。
    return (keys(o,viewFields)||keys(o,viewFields.concat('end'))&&int(o.end,o.from+1,o.from+LIFE))&&int(o.shared,FIRST_SHARED+1,Number.MAX_SAFE_INTEGER)&&
      (o.seller?name(o.seller)&&o.id===o.shared:int(o.id,-m.seq,-1))&&
      good(o.mat)&&int(o.qty,1,MAX_QTY)&&int(o.from,0,m.at)&&
      int(o.start,1,MAX_PRICE-1)&&int(o.buy,o.start+1,MAX_PRICE)&&
      (o.top?int(o.top,o.start,o.buy-1)&&name(o.by):o.top===0&&o.by===null)&&
      (o.second===0||int(o.second,o.start,o.top))&&
      (o.hold===0||o.hold===o.top&&!!o.seller)
  }
  function account(b,w,chars,k){
    return hero(k)?chars.find(c=>c.id===k):b.people[k]
  }
  function actorName(w,chars,k,b){
    return hero(k)?chars.find(c=>c.id===k)?.name:b?.people[k]?.who??w.P[k]?.n
  }
  function project(o,ch,chars,w,b){
    const mine=o.owner===ch.id;
    return {id:mine?-o.seq:o.id,shared:o.id,from:o.from,mat:o.mat,qty:o.qty,start:o.start,buy:o.buy,
      seller:mine?'':actorName(w,chars,o.owner,b),by:o.leader===null?null:actorName(w,chars,o.leader,b),
      top:o.top,second:o.second,hold:o.leader===ch.id?o.top:0,end:endOf(o)}
  }
  // 每次从总账现拼。没开过市的角色沿用空表。
  function snapshot(ch,save=SAVE){
    const m=khEco.read(ch).market,b=save?.khMarket;
    if(m.at===undefined)return {seq:0,at:0,orders:[],log:[]};
    const rows=b?shelfView(ch,save.chars,save.soc,b):m.orders.filter(o=>o.shared);
    return {...copy({...m,orders:m.orders.filter(o=>!o.shared)}),orders:copy(m.orders.filter(o=>!o.shared)).concat(rows)}
  }
  function shelfView(ch,chars,w,b){
    const rows=[];
    for(const o of lots(b))if(!o.gear)rows.push(project(o,ch,chars,w,b));
    return rows
  }
  // 只重建找回草稿的公开列表，不推进时钟、交割或保存。允许在加入草稿角色数组的前后调用。
  function restoreView(ch,save){
    try{
      if(!recordLike(ch)||!ch.id||!Array.isArray(save?.chars)||save.chars.some(c=>c!==ch&&c.id===ch.id)||
         (typeof SAVE!=='undefined'&&SAVE?.chars?.includes(ch)))return false;
      const b=save.khMarket,m=ch.khEco?.market;
      if(ch.khEco!==undefined&&!valid(m))return false;
      if(!m?.orders)return true;
      const chars=save.chars.includes(ch)?save.chars:save.chars.concat(ch);
      const publicRows=b?shelfView(ch,chars,save.soc,b):[];
      // 公开报价可以过时，个人托管、担保不能被伪造或默默抹掉。
      const personal=o=>o.shared&&(!o.seller||o.hold);
      const owned=m.orders.filter(personal),current=publicRows.filter(personal);
      if(owned.length!==current.length||owned.some(o=>!current.some(v=>v.shared===o.shared&&
         v.id===o.id&&v.mat===o.mat&&v.qty===o.qty&&v.hold===o.hold)))return false;
      const legacy=m.orders.filter(o=>!o.shared);
      const next={...m,at:b?.at??m.at,orders:legacy.concat(publicRows)};
      // 已到期的旧单仍以原时刻校验，交给下一次正式交易在同一事务内退回或结算。
      if(legacy.some(o=>!validOrder(o,next.at)))next.legacyAt=m.legacyAt??m.at;
      else delete next.legacyAt;
      if(!valid(next))return false;
      showShelf(next,next.orders);
      const candidate={...ch,khEco:{...ch.khEco,market:next}};
      if(!validWorld({...save,chars:chars.map(c=>c===ch?candidate:c)}))return false;
      ch.khEco=candidate.khEco;
      return true
    }catch{return false}
  }
  function protectedResidents(save=SAVE){
    // 只有和真人有牵连、或有人出了价的单才要留住双方。普通余货最多再摆 12 小时，人走了旧账会留到货结清。
    return [...new Set(lots(save?.khMarket).filter(o=>hero(o.owner)||o.leader!==null).flatMap(o=>[o.owner,o.leader]).filter(Number.isInteger))]
  }
  function canDelete(ch,save=SAVE){
    return !ch.khGearMarket?.orders?.length&&!lots(save?.khMarket).some(o=>o.owner===ch.id||o.leader===ch.id)&&
      !khEco.read(ch).market.orders?.some(o=>!o.shared&&(!o.seller||o.hold))
  }
  const funds=n=>int(n,0,Number.MAX_SAFE_INTEGER);
  function basisValid(row,n){
    return list(row,2)&&row.length===2&&int(row[0],0,n)&&funds(row[1])&&(row[0]>0||row[1]===0)
  }
  function booksValid(p,at){
    if(p.basis!==undefined&&(!recordLike(p.basis)||!Object.entries(p.basis).every(([id,row])=>
      good(id)&&p.stock[id]&&basisValid(row,p.stock[id])&&row[0]>0)))return false;
    if(p.pieceCost!==undefined&&(!recordLike(p.pieceCost)||!Object.entries(p.pieceCost).every(([uid,n])=>
      p.pieces.some(g=>g.uid===uid)&&funds(n))))return false;
    return p.recent===undefined||list(p.recent,MAX_RECENT)&&p.recent.every(r=>
      list(r,5)&&r.length===5&&int(r[0],0,at)&&(good(r[1])||r[1]===gearKey)&&int(r[2],-9999,9999)&&
      funds(r[3])&&(r[2]?r[3]>0:r[3]===0)&&(r[4]===null||r[2]>0&&int(r[4],-Number.MAX_SAFE_INTEGER,r[3])))
  }
  function planValid(p){
    if(p===undefined)return true;
    const fields=Object.keys(p??{});
    return recordLike(p)&&fields.length>0&&fields.every(k=>['m','u','c'].includes(k))&&
      (p.m===undefined||list(p.m,4)&&p.m.length>0&&p.m.every(r=>list(r,2)&&r.length===2&&currentProduct(r[0])&&int(r[1],1,99)))&&
      [[p.u,9999],[p.c,MAX_PRICE*10]].every(([v,max])=>v===undefined||recordLike(v)&&Object.entries(v).every(([id,n])=>good(id)&&int(n,1,max)))
  }
  function flowValid(f){
    return keys(f,['turn','tax','trades','sold'])&&funds(f.turn)&&funds(f.tax)&&funds(f.trades)&&recordLike(f.sold)&&
      Object.entries(f.sold).every(([id,r])=>good(id)&&list(r,3)&&r.length===3&&r.every(funds)&&r[1]<=r[0]&&r[2]<=r[0])
  }
  // 压成一行的居民单。逐项核对后再展开，和普通单走同一套检查。
  function rowValid(r,b){
    return Array.isArray(r)&&[6,8,9].includes(r.length)&&r.slice(0,2).concat(r.slice(3,8)).every(n=>int(n,0,Number.MAX_SAFE_INTEGER))&&
      r[0]>0&&typeof r[2]==='string'&&int(r[5],0,Math.floor(b.at/STEP))&&(r.length===9)===(r[2]===gearKey)&&(r.length<9||recordLike(r[8]))
  }
  function memberValid(p,at){
    const stock=x=>recordLike(x)&&Object.entries(x).every(([id,n])=>good(id)&&int(n,1,9999));
    return recordLike(p)&&name(p.who)&&list(p.pieces,6)&&(p.actual===undefined||list(p.actual,16)&&p.actual.every(funds))&&funds(p.gold)&&funds(p.held)&&funds(p.gold+p.held)&&stock(p.stock)&&stock(p.wish)&&
      booksValid(p,at)&&planValid(p.plan)&&int(p.origin,0,4)&&int(p.role,0,4)&&typeof p.quest==='boolean'&&jobs31.includes(p.job)&&list(p.lanes,2)&&p.lanes.length===2&&p.lanes.every(v=>family.includes(v))&&
      int(p.goal,60,100)&&int(p.reserve,0,100000)&&int(p.upgrades,0,2)&&int(p.dye,0,1)&&int(p.wear,0,12000)&&
      int(p.xp,0,1000)&&list(p.learned,120)&&p.learned.every(id=>good(id)&&!!goods[id].job)&&
      list(p.kits,5)&&p.kits.every(id=>fixedTools.has(id))&&int(p.profit,-100000,100000)&&
      funds(p.spent)&&int(p.washDay,-200000000,200000000)&&
      list(p.gear,14)&&p.gear.every(g=>list(g,2)&&g.length===2&&g.every(n=>int(n,60,100))&&g[0]>=g[1])
  }
  const periodFields=['at','active','earned','repair','wash','kit','other','turn','tax','trades'];
  const observedFields=periodFields.concat('consumed');
  function validPeriod(b,r,i){
    // v1 旧行没有 consumed，不能当成已经观测到的零耗用。
    if(!recordLike(r)||r.at!==(b.tick-b.journal.length+i+1)*PERIOD||r.at>b.at)return false;
    const seen=Object.hasOwn(r,'consumed');
    if(!keys(r,seen?observedFields:periodFields)||!periodFields.every(k=>funds(r[k])))return false;
    if(!seen)return true;
    return i>=b.journal.length-USAGE_PERIODS&&recordLike(r.consumed)&&
      Object.entries(r.consumed).every(([id,n])=>currentProduct(id)&&int(n,1,9999*Math.min(r.active,b.people.length)))
  }
  function validWorld(save){
    try{
      const b=save?.khMarket,w=save?.soc,chars=save?.chars;
      if(!Array.isArray(chars)||!validOutfits(save))return false;
      if(b===undefined)return chars.every(c=>!(c.khEco?.market?.orders||[]).some(o=>o.shared));
      const modern=b?.shelf!==undefined,fields=['v','seed','at','tick','seq','orders','people','prices','sales','gearSales','journal','turn','tax','volume','slot'];
      if(!keys(b,modern?fields.concat('shelf','flow'):fields)||modern&&(!list(b.shelf,SHELF)||!b.shelf.every(r=>rowValid(r,b))||!flowValid(b.flow))||
         b.v!==1||!Array.isArray(w?.P)||w.seed!==b.seed||!int(b.at,0,MAX_TIME-LIFE)||
         b.tick!==Math.floor(b.at/PERIOD)||!int(b.slot,-1,Math.floor(b.at/STEP))||
         !list(b.people,w.P.length)||!b.people.length||!b.people.every((p,i)=>w.P[i].i===i&&memberValid(p,b.at)&&outfitValid(p,w.P[i])&&kitValid(p,w.P[i],w.P.length))||
         !funds(b.turn)||!funds(b.tax)||b.tax>b.turn||!funds(b.volume)||!int(b.seq,0,Number.MAX_SAFE_INTEGER-FIRST_SHARED)||
         !list(b.orders,modern?SLOTS*3*chars.length+SHELF:2*(BATCH+CRAFT_BATCH+PLAN_BATCH)+6+SLOTS*2*chars.length)||
         !recordLike(b.prices)||!recordLike(b.sales)||!list(b.journal,120)||b.journal.length!==Math.min(b.tick,120))return false;
      for(const [id,v] of Object.entries(b.prices))if(!good(id)||!Number.isFinite(v)||v<1||v>=MAX_PRICE)return false;
      const idOk=k=>hero(k)?chars.some(c=>c.id===k):int(k,0,b.people.length-1);
      if(!list(b.gearSales,HISTORY)||!b.gearSales.every(r=>list(r,4)&&r.length===4&&int(r[0],0,b.at)&&
        typeof r[1]==='string'&&Object.hasOwn(ITEM,r[1])&&int(r[2],0,b.people.length-1)&&
        Number.isFinite(r[3])&&r[3]>0&&r[3]<=MAX_PRICE))return false;
      for(const [id,s] of Object.entries(b.sales)){
        if(!good(id)||!list(s,48)||!s.every(q=>list(q,4)&&q.length===4&&int(q[0],0,b.at)&&
          [q[1],q[2]].every(n=>int(n,-1,b.people.length-1))&&q[1]!==q[2]&&Number.isFinite(q[3])&&q[3]>=0&&q[3]<=MAX_PRICE))return false
      }
      if(!b.journal.every((r,i)=>validPeriod(b,r,i)))return false;
      const held=new Map(),ids=new Set(),sold=new Map(),bids=new Map(),all=modern?lots(b):b.orders;
      for(const o of all){
        const fields=['id','seq','mat','qty','start','buy','from','owner','leader','top','second','checked','gear'];
        if(Object.hasOwn(o,'basis')){
          if(hero(o.owner)||!basisValid(o.basis,o.qty))return false;
          fields.push('basis')
        }
        if(modern&&Object.hasOwn(o,'end')){
          if(!int(o.end,o.from+1,o.from+LIFE))return false;
          fields.push('end')
        }
        if(!keys(o,fields)||
          !int(o.id,FIRST_SHARED+1,FIRST_SHARED+b.seq)||ids.has(o.id)||!int(o.from,0,b.at)||
          !int(o.start,1,MAX_PRICE)||!(o.gear?o.start===o.buy&&o.leader===null:int(o.buy,o.start+1,MAX_PRICE))||!int(o.checked,0,3)||
          !idOk(o.owner)||(hero(o.owner)?!int(o.seq,1,Number.MAX_SAFE_INTEGER):o.seq!==0)||
          (o.leader===null?o.top!==0:!idOk(o.leader)||o.leader===o.owner||!int(o.top,o.start,o.buy-1))||
          (o.second!==0&&!int(o.second,o.start,o.top)))return false;
        if(o.mat===gearKey){
          if(!o.gear||o.qty!==1)return false;
        }else if(o.gear!==null||!good(o.mat)||!int(o.qty,1,MAX_QTY))return false;
        sold.set(o.owner,(sold.get(o.owner)||0)+1);
        if(o.leader!==null)bids.set(o.leader,(bids.get(o.leader)||0)+1);
        if(sold.get(o.owner)>SLOTS||bids.get(o.leader)>SLOTS)return false;
        if(o.leader!==null)held.set(o.leader,(held.get(o.leader)||0)+o.top);
        ids.add(o.id)
      }
      if(!b.people.every((p,i)=>p.held===(held.get(i)||0)))return false;
      for(const [i,held] of consigned(b)){
        const p=b.people[i];
        for(const [id,n] of Object.entries(held))if(countStock(p,id)+n>9999)return false
      }
      const publicOrders=all.filter(o=>!o.gear);
      for(const ch of chars){
        const m=ch.khEco?.market;
        if(!m?.orders){
          if(all.some(o=>o.owner===ch.id||o.leader===ch.id))return false;
          continue
        }
        if(!valid(m)||(ch.khGearMarket?.orders.length||0)+(sold.get(ch.id)||0)+m.orders.filter(o=>!o.shared&&!o.seller).length>SLOTS)return false;
        const own=all.filter(o=>o.owner===ch.id);
        if(own.some(o=>o.seq>m.seq)||new Set(own.map(o=>o.seq)).size!==own.length)return false;
        // 新档每个角色只存自己的寄售和领先的竞拍，旧档还存着全部公开报价。两种都要和总账逐项一致。
        const seen=m.orders.filter(o=>o.shared&&(!modern||isPersonal(o))),
          rows=modern?publicOrders.filter(o=>o.owner===ch.id||o.leader===ch.id):publicOrders;
        if(seen.length!==rows.length||m.at!==b.at)return false;
        for(const [i,o] of rows.entries()){
          const row=project(o,ch,chars,w,b);
          if((modern?viewFields.concat('end'):viewFields).some(k=>seen[i][k]!==row[k]))return false
        }
      }
      return true
    }catch{return false}
  }
  // 草稿只含经济及会移动的装备字段。提交前不切换 CH，也不动任何原始对象。
  // 维修模块仅在草稿建立和提交时同步实战耐久。提交检查失败时和钱物一起撤销。
  const wearChecks=new WeakMap();
  function watchWear(b,w){
    const check=khEco.get('repair')?.marketWear?.(b,w);
    if(check)wearChecks.set(b,check)
  }
  let writing=false,job=null;
  function transact(ch,action,prepared,until){
    const save=SAVE,w=save?.soc;
    if(writing||!ch||ch!==CH||!save?.chars?.includes(ch)||!w?.P?.length)return {ok:false,error:'市集尚未开张，请稍后再来'};
    if(!prepared&&preparing(save,ch))return {ok:false,error:'市集正在核账，请稍后刷新'};
    writing=true;
    const restore=[],events=[];
    let ok=false;
    const set=(obj,key,v)=>{
      const old=obj[key],had=Object.hasOwn(obj,key);
      restore.push(()=>{if(had)obj[key]=old;else delete obj[key]});
      obj[key]=v
    };
    try{
      if(!validWorld(save)||!save.chars.every(c=>khEco.valid(c.khEco)))return {ok:false,error:'市集账目不一致，已保留原档'};
      const now=Math.max(until??khEco.now(),save.khMarket?.at||0,...save.chars.map(c=>Math.max(c.khEco?.market?.at||0,c.khGearMarket?.at||0)));
      if(!int(now,0,MAX_TIME-LIFE))return {ok:false,error:'市集时间异常'};
      if(!prepared&&save.khMarket&&Math.floor(now/PERIOD)-save.khMarket.tick>120){
        return {ok:false,error:'长时间离线，正在分批核账，请稍后刷新',pending:true}
      }
      const b=prepared||(save.khMarket?openBook(save.khMarket):makeBook(w,now));
      ensurePeople(b,w);
      if(!prepared)watchWear(b,w);
      const fields=[...(gearApi()?.fields||[]),'khGearMarket'],draft=save.chars.map(c=>{
        const d={...c,khEco:copy(khEco.read(c))};
        for(const k of fields)if(c[k]!==undefined)d[k]=copy(c[k]);
        return d
      });
      const me=draft[save.chars.indexOf(ch)],x={b,w,chars:draft,me,now,events};
      for(const c of draft){
        settleLegacyGear(c,now);
        const m=c.khEco.market;
        if(!m.orders&&c!==me)continue;
        if(!m.orders)Object.assign(m,{seq:0,at:now,orders:[],log:[]});
        m.orders=m.orders.filter(o=>!o.shared);
        settleOld(c,now,events);
        m.at=now
      }
      // 未预热时 API 仍可同步首访。日常历史分帧，交易只补走还没走过的那几刻钟。
      advance(x,now);
      b.at=now;
      const error=action(x);
      if(error)return {ok:false,rejected:true,error};
      closeBook(b);
      for(const c of draft)if(c.khEco.market.orders){
        // 界面只看当前角色，完整货架只给他留在内存里。别的角色带着自己的单就够了。
        const m=c.khEco.market,rows=shelfView(c,draft,w,b);
        showShelf(m,m.orders.concat(c===me?rows:rows.filter(isPersonal)))
      }
      const next={...save,chars:draft,khMarket:b};
      if(!validWorld(next)||!draft.every(c=>funds(c.gold)&&khEco.valid(c.khEco)&&(!c.khGear||gearApi()?.validChar(c)))){
        return {ok:false,error:'市集结算超过上限或记录不一致，已保留原单'}
      }
      if(CH!==ch||SAVE!==save)return {ok:false,error:'角色已切换，交易取消'};
      for(const [i,c] of draft.entries()){
        const original=save.chars[i];
        if(c.gold!==original.gold)set(original,'gold',c.gold);
        if(c.khEco.market.orders||original.khEco||Object.keys(c.khEco.mats).length||Object.keys(c.khEco.gather).length)set(original,'khEco',c.khEco);
        for(const key of fields)if(JSON.stringify(c[key])!==JSON.stringify(original[key]))set(original,key,c[key])
      }
      if(wearChecks.has(b)&&!wearChecks.get(b)(set))return {ok:false,error:'装备耐久有变化，请重新结算'};
      set(save,'khMarket',b);
      ok=!!saveGame();
      return ok?{ok:true,events}:{ok:false,error:'交易未保存，钱物已还原'}
    }catch(e){return {ok:false,error:'交易未保存，请核对存档与余额后重试'}}
    finally{
      if(!ok)for(const undo of restore.reverse())undo();
      writing=false
    }
  }
  // 到期后，只有收货人已有空间且整笔钱物可交割才需重试。试算使用独立库存副本。
  function hasRoom(c,mat,qty){
    if(!c)return false;
    if(mat===gearKey)return Array.isArray(c.bag)&&c.bag.length<khBagCap(c);
    if(!good(mat))return false;
    const d=copy(khEco.read(c));
    return change(d,mat,qty,{...c,khEco:d})
  }
  function canRetry(save,o){
    const key=o.leader??o.owner;
    const actor=k=>account(save.khMarket,save.soc,save.chars,k);
    const receiver=actor(key);
    if(!receiver)return false;
    if(o.leader!==null){
      const total=price(o),seller=actor(o.owner);
      if(!seller||!funds(seller.gold+total-fee(total))||!funds(receiver.gold+(o.top-total)))return false
    }
    if(hero(key))return hasRoom(receiver,o.mat,o.qty);
    return o.gear?receiver.pieces.length<6:countStock(receiver,o.mat)+o.qty<=9999
  }
  function oldDue(c,now){
    const m=c.khEco?.market,g=c.khGearMarket;
    if(g?.orders.some(o=>o.deal&&o.deal<=now||o.at+OLD_LIFE<=now&&(o.at+OLD_LIFE>g.at||hasRoom(c,gearKey,1))))return true;
    if(m?.legacyAt!==undefined)return true;
    return m?.orders?.some(o=>!o.shared&&o.from+OLD_LIFE<=now&&
      (o.from+OLD_LIFE>m.at||(!o.seller||o.hold&&funds(c.gold+(o.hold-price(quote(o,now)))))&&hasRoom(c,o.mat,o.qty)))
  }
  // 首次 30 天及长离线只推进私有副本；并发写入或换档会令旧任务失效。
  function preparing(save=SAVE,ch=CH){
    return !!job&&job.save===save&&job.old===save.khMarket&&job.ch===ch
  }
  function prepare(){
    const save=SAVE,w=save?.soc,ch=CH,old=save?.khMarket;
    if(!w?.P?.length||!ch||writing||!save.chars.includes(ch))return Promise.resolve(false);
    if(preparing(save,ch))return job.ready;
    const now=Math.max(khEco.now(),old?.at||0,...save.chars.map(c=>Math.max(c.khEco?.market?.at||0,c.khGearMarket?.at||0)));
    const target=Math.floor(now/PERIOD),last=Math.floor(now/STEP);
    // 平时不必在后台一刻一结，打开拍卖行时会补齐。真人有单在架上时每小时跟一次，到点或能交货时马上结。
    const rows=lots(old),due=rows.some(o=>(hero(o.owner)||hero(o.leader))&&
      (endOf(o)>old.at?endOf(o)<=now||last-old.slot>=4:canRetry(save,o)));
    // 离开的居民还有货没结清时先留着旧账，不必反复重算。
    const leaving=i=>rows.some(o=>o.owner===i||o.leader===i);
    const legacy=save.chars.some(c=>oldDue(c,now));
    if(old&&old.tick>=target&&old.people?.length===w.P.length&&!due&&!legacy&&
      old.people.every((p,i)=>p.out&&(p.who===w.P[i].n||leaving(i))))return Promise.resolve(true);
    if(!validWorld(save))return Promise.resolve(false);
    let b=old?openBook(old):makeBook(w,now);
    ensurePeople(b,w);
    watchWear(b,w);
    const task=job={save,old,ch};
    task.ready=new Promise(done=>{
      const finish=v=>{if(job===task)job=null;done(v)};
      const checkpoint=at=>{
        if(!transact(ch,()=>'',b,at).ok)return false;
        task.old=save.khMarket;b=openBook(task.old);watchWear(b,w);return true
      };
      const step=()=>{
        if(job!==task||save!==SAVE||CH!==ch||save.khMarket!==task.old||w!==save.soc)return finish(false);
        try{
          // 真人还在架上的单会动到真人的钱包，必须在一次交易里走完，最多 12 小时。其余时间再分帧补算。
          const live=Math.max(0,...b.orders.filter(o=>hero(o.owner)||hero(o.leader)).map(endOf));
          if(live>b.slot*STEP&&b.slot<last){
            const to=Math.ceil(live/STEP)*STEP;
            if(to>=now)return finish(transact(ch,()=>'',b).ok);
            if(!checkpoint(to))return finish(false);
            return setTimeout(step,0)
          }
          const stop=performance.now()+4,x={b,w,chars:save.chars,me:ch,now,events:[],quiet:true};
          while(b.slot<last){
            marketStep(x,b.slot+1);
            if(task.old&&b.tick-task.old.tick>=28&&b.tick<target){
              if(!checkpoint(b.slot*STEP))return finish(false);
              return setTimeout(step,0)
            }
            if(performance.now()>=stop)return setTimeout(step,0)
          }
          finish(transact(ch,()=>'',b).ok)
        }catch{finish(false)}
      };
      setTimeout(step,0)
    });
    return task.ready
  }
