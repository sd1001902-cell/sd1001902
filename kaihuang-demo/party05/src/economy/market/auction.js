  // 同档共用一张订单簿，真人用 ch.id、居民用数字 i，名字只作展示。
  function startOrder(x,owner,seq,from,mat,qty,start,buy,gear=null){
    const b=x.b;
    const o={id:FIRST_SHARED+(++b.seq),seq,mat,qty,start,buy,from,owner,leader:null,top:0,second:0,checked:0,gear};
    if(!hero(owner)){
      const p=b.people[owner];
      o.basis=gear?takePieceCost(p,gear):takeStock(p,mat,qty);
      if(!o.basis)throw Error('寄售库存不足')
    }
    b.orders.push(o);shelve(rackFor(b),o);
    return o
  }
  function popOrder(b,o){
    const j=b.orders.indexOf(o);
    if(j<0)return;
    unshelve(rackFor(b),o);b.orders.splice(j,1)
  }
  function nameFor(x,key){return actorName(x.w,x.chars,key,x.b)}
  function wallet(x,key){return account(x.b,x.w,x.chars,key)}
  function entry(x,o,k,kind,at,by,amount=0,refund=0){
    if(!hero(k))return;
    if(o.gear){
      const m=gearBook(wallet(x,k),x.now);
      gearLog(m,{piece:o.gear,who:by,price:amount},kind,at,true);
      if(k===x.me.id)x.events.push(kind==='expire'||kind==='cancel'?'return':kind);
      return
    }
    const m=wallet(x,k).khEco.market;
    const row={id:o.owner===k?-o.seq:o.id,mat:o.mat,qty:o.qty,kind,at,by,amount,refund,tax:10};
    m.log.unshift(row);m.log.sort((a,b)=>b.at-a.at);
    if(m.log.length>HISTORY)m.log.length=HISTORY;
    if(k===x.me.id)x.events.push(kind==='out'||kind==='expire'||kind==='cancel'?'return':kind)
  }
  function receive(x,o,k,paid){
    const c=wallet(x,k);
    if(!hero(k)){
      const basis=paid===undefined?o.basis||[0,0]:[o.qty,paid];
      if(!o.gear)return alter(c,o.mat,o.qty,basis);
      if(c.pieces.length>=6)return false;
      if(basis[0])(c.pieceCost??={})[o.gear.uid]=basis[1];
      c.pieces.push(o.gear);return true
    }
    if(o.gear)return gearApi()?.put(c,copy(o.gear))===true;
    return change(c.khEco,o.mat,o.qty,c)
  }
  function frozen(x,k,n){
    const p=wallet(x,k);
    if(!hero(k))p.held+=n;
    p.gold-=n
  }
  function refund(x,o,t){
    const k=o.leader;
    if(k===null)return;
    frozen(x,k,-o.top);
    entry(x,o,k,'out',t,nameFor(x,o.owner),0,o.top)
  }
  function slots(x,k,bidding){
    const old=hero(k)?wallet(x,k).khEco.market.orders.filter(v=>bidding?v.hold:!v.seller).length:0;
    return old+(hero(k)&&!bidding?wallet(x,k).khGearMarket?.orders.length||0:0)+(bidding?x.b.orders.filter(v=>v.leader===k):ownLots(rackFor(x.b),k)).length
  }
  function placeBid(x,o,k,value,t){
    const buyer=wallet(x,k);
    if(k===o.owner||k===o.leader||!int(value,minimum(o),o.buy-1))return '请核对竞价和领先者';
    if(slots(x,k,true)>=SLOTS)return '竞拍已满，请先等竞拍结清';
    if(buyer.gold<value)return '金币不足，无法冻结最高出价';
    if(value<=o.top){
      o.second=Math.max(o.second,value);
      entry(x,o,k,'out',t,nameFor(x,o.leader),0,value);
      return ''
    }
    refund(x,o,t);
    o.second=o.top;o.top=value;o.leader=k;
    // 有人出价后，最多再等半小时就落槌，不让竞拍人的金币冻上大半天。后来的加价不再延长。
    if(o.second===0&&endOf(o)>t+OLD_LIFE){o.end=t+OLD_LIFE;expect(rackFor(x.b),o)}
    frozen(x,k,value);
    if(k===x.me.id)x.events.push('bid');
    return ''
  }
  function settle(x,o,t,k=o.leader,instant=false){
    const {b}=x,owner=o.owner,seller=wallet(x,owner);
    if(k===null){
      if(!receive(x,o,owner))return '存放空间不足，原单仍然保留';
      // 只记占着本钱的货没卖掉。白采来的流拍不算吃亏，也不冲掉真正的买卖记录。
      if(!hero(owner)&&o.basis?.[1])remember(seller,t,o.mat,0,0);
      entry(x,o,owner,'expire',t,'');
    }else{
      const total=instant?o.buy:price(o),cost=fee(total),paid=o.leader===k?o.top:0;
      const buyer=wallet(x,k);
      if(buyer.gold<total-paid)return '金币不足';
      if(!funds(seller.gold+total-cost))return '卖家金币已达上限，订单保留';
      if(!receive(x,o,k,total))return '存放空间不足，腾出空间后再买';
      if(paid)frozen(x,k,-paid);else refund(x,o,t);
      buyer.gold-=total;seller.gold+=total-cost;
      if(!hero(owner))soldStock(seller,t,o.mat,o.qty,total-cost,o.basis);
      if(!hero(k))remember(buyer,t,o.mat,-o.qty,total);
      entry(x,o,owner,'sold',t,nameFor(x,k),total);
      entry(x,o,k,instant?'buy':'won',t,nameFor(x,owner),total,Math.max(0,paid-total));
      b.tax+=cost;b.turn+=total;
      if(!hero(k)||!hero(owner)){
        b.volume++;b.flow.trades++;b.flow.turn+=total;b.flow.tax+=cost;
        if(!o.gear){
          const r=b.flow.sold[o.mat]??=[0,0,0];
          r[0]+=o.qty;if(hero(k))r[1]+=o.qty;if(hero(owner))r[2]+=o.qty
        }
        if(o.gear){
          b.gearSales.push([t,o.gear.id,hero(k)?owner:k,total/pieceValue(o.gear)]);
          if(b.gearSales.length>HISTORY)b.gearSales.shift()
        }else fill(b,o.mat,total,o.qty,hero(k)?-1:k,hero(owner)?-1:owner,t)
      }
    }
    popOrder(b,o);
    return ''
  }
  // 到点的单按截止时刻结清：有人出价就成交，没人要就原物退回。真人存放不下的留在账上，腾出位置再交。
  function closeDue(x,T,all=false){
    const {b}=x,r=rackFor(b),key=Math.floor(T/STEP);
    const due=(all?b.orders:r.ends.get(key)||[]).filter(o=>endOf(o)<=T&&!(x.quiet&&(hero(o.owner)||hero(o.leader))));
    r.ends.delete(key);
    for(const o of due.sort((p,q)=>endOf(p)-endOf(q)||p.id-q.id))if(all||ownLots(r,o.owner).includes(o))settle(x,o,endOf(o))
  }
  // 把市场推进到 to。离线、在线、界面刷新都走这一条路，同一刻钟只走一次。
  function advance(x,to){
    const {b}=x,last=Math.floor(to/STEP);
    while(b.slot<last)marketStep(x,b.slot+1);
    closeDue(x,to,true)
  }
