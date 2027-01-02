  // 每一刻钟来一批在线的居民。先逛货架买东西，再把自己的余货摆上去，所以新货至少会留给真人看一刻钟。
  const calls=new WeakMap();
  // 一个时段只排一次谁在哪一刻来。同一份存档无论分几次推进，排出来的都一样。
  function callersFor(b,w,tick){
    const known=calls.get(w);
    if(known&&known.tick===tick&&known.seed===b.seed&&known.n===b.people.length&&known.d===w.d)return known.slots;
    const stamp=(tick+1)*PERIOD,day=socDayN(stamp-1),hour=socHour(stamp-1)+1/3600;
    const slots=Array.from({length:24},()=>[]);
    for(const person of w.P){
      const p=b.people[person.i];
      if(person.j>day||p?.who!==person.n)continue;
      const plan=hoursFor(w,person,day);
      if(!plan.length)continue;
      const R=socR(b.seed,person.i,tick,8811),open=[];
      for(let n=0;n<24;n++){
        // 跨午夜的夜班算在前一天，和六小时结算用同一份排班。
        const at=hour-6+n/4;
        if(plan.some(([shift,wins])=>wins.some(([a,e])=>at+shift>=a&&at+shift<e)))open.push(n)
      }
      if(!open.length)continue;
      // 在线时大约每四十分钟来一趟，每个时段至少来一次。第一趟和其后一半的趟数会带货来卖，其中一趟看装备。
      const times=open.filter(()=>R()<.4);
      if(!times.length)times.push(socPick(open,R));
      const look=times[Math.floor(R()*times.length)];
      for(const n of times)slots[n].push({i:person.i,gear:n===look,sell:n===times[0]||R()<.5,order:R()})
    }
    for(const row of slots)row.sort((x,y)=>x.order-y.order);
    calls.set(w,{tick,seed:b.seed,n:b.people.length,d:w.d,slots});
    return slots
  }
  // 走一刻钟：先结清到点的单，满六小时结一次生活和行情，再放这一批人进来。
  function marketStep(x,s){
    const {b,w}=x,T=s*STEP;
    closeDue(x,T,T%PERIOD===0);
    if(T%PERIOD===0&&b.tick<T/PERIOD){workPeriod(b,w,T,x.chars);b.tick++}
    const R=socR(b.seed,s,8812),row=callersFor(b,w,Math.floor(s/24))[s%24];
    for(const {i,gear} of row){
      shop(x,i,T);
      // 真人摆着装备时，来逛的每个人都会看一眼；居民的装备每个时段只细看一趟。
      if(gear||!x.quiet&&b.orders.some(o=>o.gear&&hero(o.owner)))tryGear(x,i,T,!gear)
    }
    for(const {i,sell} of row)if(sell)offerGoods(x,i,T,R);
    b.slot=s
  }
  function friendsOf(w,day,i){
    const set=new Set();
    for(const e of w.life?.kin?.edges||[])if(e.d<=day&&['friend','school','grad'].includes(e.k)){
      if(e.a===i)set.add(e.b);else if(e.b===i)set.add(e.a)
    }
    return set
  }
  // 照着上次定下的缺口和最高单价，从最便宜的买起。真人的单也在同一排里。
  function shop(x,i,T){
    const {b}=x,p=b.people[i],caps=p.plan?.c;
    if(!caps)return;
    const r=rackFor(b);
    let peers;
    for(const id in caps){
      const cap=caps[id],list=r.goods.get(id);
      const room=9999-countStock(p,id)-ownLots(r,i).reduce((n,o)=>n+(o.mat===id?o.qty:0),0);
      let need=(p.wish[id]||0)-countStock(p,id);
      if(need<=0){delete caps[id];continue}
      need-=incoming(r,i,id);
      if(!list?.length||need<=0)continue;
      const spare=()=>p.gold-Math.floor(p.reserve*.25);
      // 真人的单还能还价。起拍价比架上别家的一口价便宜就先出价，最多出到别家的价。一口价已经最便宜的留给下面直接买。
      const real=x.quiet?[]:list.filter(o=>hero(o.owner)||hero(o.leader));
      const haggle=(top,sale)=>{
        for(const o of real){
          if(need<=0)return;
          if(o.owner===i||o.leader===i||!b.orders.includes(o)||endOf(o)<=T||o.qty>need*2||sale&&unitOf(o)<=top)continue;
          const value=Math.min(o.buy-1,Math.floor(top*o.qty),spare());
          if(value<minimum(o))continue;
          placeBid(x,o,i,value,T);
          if(o.leader===i)need-=o.qty
        }
      };
      const rival=real.length&&list.find(o=>!real.includes(o)&&o.owner!==i);
      if(rival)haggle(Math.min(cap,unitOf(rival)),true);
      for(let j=0;need>0&&j<list.length;){
        if(unitOf(list[j])>cap)break;
        if(j+1<list.length&&unitOf(list[j+1])===unitOf(list[j]))preferPeer(list,j,peers??=friendsOf(x.w,socDayN(T),i));
        const o=list[j],money=spare();
        if(o.owner===i||o.leader===i||endOf(o)<=T){j++;continue}
        // 真人的单和有人出价的单按整组买，缺一半以上才肯。居民的单可以拆着买。
        const whole=hero(o.owner)||o.leader!==null;
        const n=whole?o.qty:Math.min(need,o.qty,Math.floor(money/unitOf(o)),room);
        if(n<1)break;
        if(whole&&(n>need*2||o.buy>money||n>room)){j++;continue}
        if(n===o.qty?settle(x,o,T,i,true):takePart(x,o,n,i,T)){j++;continue}
        need-=n
      }
      // 别家都卖完了或买不起一口价，再按自己的上限出价。
      haggle(cap,false);
      if(p.wish[id]<=countStock(p,id))delete caps[id]
    }
    if(!Object.keys(caps).length){delete p.plan.c;if(!Object.keys(p.plan).length)delete p.plan}
  }
  // 从居民的一组里拆走几件，剩下的换一个单号继续摆，免得玩家照着旧数量点下去。
  function takePart(x,o,n,i,T){
    const {b}=x,r=rackFor(b),total=bounded(Math.round(unitOf(o)*n),1,o.buy-1),left=o.qty-n;
    const [known,cost]=o.basis,used=Math.max(0,n-(o.qty-known)),paid=used?splitCost(cost,used,known):0;
    const error=settle(x,{...o,id:FIRST_SHARED+(++b.seq),qty:n,start:total,buy:total,basis:[used,paid]},T,i,true);
    if(error)return error;
    unshelve(r,o);
    const rest=Math.max(2,o.buy-total);
    o.qty=left;o.buy=rest;o.start=openingBid(rest);o.basis=[known-used,cost-paid];
    o.id=FIRST_SHARED+(++b.seq);
    shelve(r,o);
    return ''
  }
  // 余货每种挂一组，先补货架上少的。同款已经摆满时，只有更便宜的才能换下最贵的那组。
  function offerGoods(x,i,T,R){
    const {b}=x,p=b.people[i],r=rackFor(b);
    offerPiece(x,i,T,R);
    const own=ownLots(r,i);
    let free=SLOTS-own.length;
    if(free<=0)return;
    const rows=[],listed=new Set(own.map(o=>o.mat));
    for(const id in p.stock){
      const n=p.stock[id]-(p.wish[id]||0);
      if(n<=0||listed.has(id)||goods[id].legacy)continue;
      const [count,size]=rackOf(goods[id]);
      rows.push({id,n:Math.min(n,size),count,fill:(r.goods.get(id)?.length||0)/count})
    }
    rows.sort((a,c)=>a.fill-c.fill);
    for(const {id,n,count} of rows){
      const unit=reference(id,b)*(.84+R()*.30+(p.role===4?.06:0)-(p.gold<p.reserve?.07:0));
      const buy=bounded(Math.round(unit*n),2,MAX_PRICE);
      let shown=0,dear=null;
      for(const o of r.goods.get(id)||[])if(!hero(o.owner)){shown++;if(o.leader===null)dear=o}
      if(shown>=count||r.count>=SHELF){
        if(!dear||unitOf(dear)<=buy/n*1.03||!receive(x,dear,dear.owner))continue;
        popOrder(b,dear)
      }
      startOrder(x,i,0,T,id,n,openingBid(buy),buy);
      if(--free<=0)break
    }
  }
  const pieceRank=v=>ITEM[v.id].q*1000+(ITEM[v.id].il||0);
  // 装备先摆手里最好的一件。绿装另有上限，货架满了让位给蓝紫。
  function offerPiece(x,i,T,R){
    const {b}=x,p=b.people[i],r=rackFor(b);
    if(!p.pieces.length||!gearService()||ownLots(r,i).length>=SLOTS||ownLots(r,i).some(o=>o.gear))return;
    let j=0;
    for(let k=1;k<p.pieces.length;k++)if(pieceRank(p.pieces[k])>pieceRank(p.pieces[j]))j=k;
    const gear=p.pieces[j],rare=ITEM[gear.id].q>1,list=(r.goods.get(gearKey)||[]).filter(o=>!hero(o.owner));
    const green=list.filter(o=>ITEM[o.gear.id].q<2);
    if(!rare&&green.length>=GREEN_LOTS||list.length>=GEAR_LOTS||r.count>=SHELF){
      const o=green.sort((a,c)=>pieceRank(a.gear)-pieceRank(c.gear))[0];
      if(!o||pieceRank(o.gear)>=pieceRank(gear)||!receive(x,o,o.owner))return;
      popOrder(b,o)
    }
    p.pieces.splice(p.pieces.indexOf(gear),1);
    const ask=bounded(Math.ceil(piecePrice(gear,b)*(1.15+.5*R())),1,MAX_PRICE);
    startOrder(x,i,0,T,gearKey,1,ask,ask,gear)
  }
  // 看一遍自己能穿的，挑买得起里提升最大的一件。商人另按税后差价收便宜货。
  function tryGear(x,i,T,only=false){
    const {b,w}=x,p=b.people[i],person=w.P[i],list=rackFor(b).goods.get(gearKey)?.filter(o=>!only||hero(o.owner));
    if(!list?.length||!gearService()||p.pieces.length>=6||p.gold<=p.reserve)return;
    const R=socR(b.seed,i,b.tick,8814),pref=taste(person,b.seed),lv=Math.max(p.out?.lv||1,outfitLevel(w,person,socDayN(T),p.out?.days||0)),look={};
    const eager=khGuildIl(p.out?.eq||natural(person,lv))<(lv===LV_CAP?46:lv+1)?.52:.25;
    const eq=look.eq=wearing(p,person,p.out?.eq||natural(person,lv),lv),free=p.gold-p.reserve;
    const keen=R()<bounded(eager+[.07,0,.04,.02,.19][p.role]+.03*pref.style,.05,.91);
    const selling=ownLots(rackFor(b),i).find(o=>o.gear)?.gear.id;
    let best=null;
    for(const o of list){
      const it=ITEM[o.gear.id];
      if(free<o.buy||o.owner===i||!keen&&p.role!==4&&!hero(o.owner)||endOf(o)<=T||it.il>lv+8||!mayEquip({cls:person.c,lv},it)||
        selling===it.id||p.pieces.some(g=>g.id===it.id))continue;
      const worth=piecePrice(o.gear,b);
      if(o.buy>worth*5)continue;
      // 转售留在货包，须有税后余量；自用成交则当场绑定，退出可售库存。
      const deal=p.pieces.length<5&&p.role===4&&o.buy<worth-fee(worth)&&o.buy<=.15*free&&experienceOf(p,gearKey,T).risk<=0;
      const poor=o.buy>free*.72||keySlot(khSlotBase(it.slot)).every(s=>{const old=ITEM[eq[s]];return old&&old.il>it.il+8&&it.q<=old.q});
      const offer=deal||poor||!keen&&!hero(o.owner)?null:offerGear(person,p,o.gear,worth,b.seed,lv,look);
      if(!deal&&(!offer||offer.cap<o.buy))continue;
      const gain=deal?0:offer.gain*(offer.lasting?1.5:1);
      if(!best||gain>best.gain)best={o,offer,gain}
    }
    if(!best||settle(x,best.o,T,i,true)||!best.offer)return;
    bindPurchase(p,best.o.gear,best.offer.slot);
    outfitCache.delete(p);
    if(best.offer.lasting)p.fresh=best.o.gear.uid
  }
