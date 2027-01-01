  // 同档共用一张订单簿，真人用 ch.id、居民用数字 i，名字只作展示。
  function startOrder(x,owner,seq,from,mat,qty,start,buy,gear=null){
    const b=x.b;
    const o={id:FIRST_SHARED+(++b.seq),seq,mat,qty,start,buy,from,owner,leader:null,top:0,second:0,checked:0,gear};
    if(!hero(owner)){
      const p=b.people[owner];
      o.basis=gear?takePieceCost(p,gear):takeStock(p,mat,qty);
      if(!o.basis)throw Error('寄售库存不足')
    }
    b.orders.push(o);
    return o
  }
  function popOrder(b,o){b.orders.splice(b.orders.indexOf(o),1)}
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
    return old+(hero(k)&&!bidding?wallet(x,k).khGearMarket?.orders.length||0:0)+x.b.orders.filter(v=>(bidding?v.leader:v.owner)===k).length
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
    frozen(x,k,value);
    if(k===x.me.id)x.events.push('bid');
    return ''
  }
  function settle(x,o,t,k=o.leader,instant=false){
    const {b}=x,owner=o.owner,seller=wallet(x,owner);
    if(k===null){
      if(!receive(x,o,owner))return '存放空间不足，原单仍然保留';
      if(!hero(owner))remember(seller,t,o.mat,0,0);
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
        b.volume++;
        if(o.gear){
          b.gearSales.push([t,o.gear.id,hero(k)?owner:k,total/pieceValue(o.gear)]);
          if(b.gearSales.length>HISTORY)b.gearSales.shift()
        }else fill(b,o.mat,total,o.qty,hero(k)?-1:k,hero(owner)?-1:owner,t)
      }
    }
    popOrder(b,o);
    return ''
  }
  // 摊位出售实体库存，空缺不强制补货。换人或重新打开不重掷已售商品。
  function populate(x){
    const {b,w,now}=x,slot=Math.floor(now/STEP);
    for(let s=Math.max(slot-1,b.slot+1,0);s<=slot;s++){
      const from=s*STEP;
      advanceBook(x,from);
      const people=w.P.filter(p=>socOnline(w,p,from)).map(p=>p.i);
      if(!people.length)continue;
      const R=socR(b.seed,s,8808);
      const stock=new Map();
      for(const i of people){
        const p=b.people[i];
        for(const id of Object.keys(p.stock)){
          if(goods[id].legacy||p.stock[id]<=(p.wish[id]||0))continue;
          if(!stock.has(id))stock.set(id,[]);
          stock.get(id).push(i)
        }
      }
      function group(list,max){
        const rows=list.filter(g=>stock.has(g.id)).map(g=>[g,R()]).sort((x,y)=>x[1]-y[1]);
        for(const [item] of rows){
          if(!max)break;
          const id=item.id,candidates=stock.get(id),i=socPick(candidates,R);
          if(slots(x,i,false)>=SLOTS)continue;
          const p=b.people[i],isMat=item.kind==='raw';
          const qty=Math.min(isMat?1+Math.floor(R()*7):1,countStock(p,id)-(p.wish[id]||0));
          if(qty<1)continue;
          const ref=reference(id,b)*qty;
          const start=bounded(Math.floor(ref*(.81+.16*R())),1,MAX_PRICE-1);
          const buy=bounded(Math.ceil(ref*(1.11+.25*R())),start+1,MAX_PRICE);
          startOrder(x,i,0,from,id,qty,start,buy);max--
        }
      }
      gearStalls(x,s,people,R);
      group(materials,BATCH);group(supplyGoods,CRAFT_BATCH);group(supplySheets,PLAN_BATCH)
    }
    b.slot=slot
  }
  function outfitDemand(x,o,t,phase){
    const it=ITEM[o.gear.id],worth=piecePrice(o.gear,x.b);
    if(o.buy>worth*5)return;
    const R=socR(x.b.seed,Math.floor(o.from/LIFE),phase,740),start=Math.floor(R()*x.b.people.length);
    for(let k=0;k<x.b.people.length;k++){
      const i=(start+k)%x.b.people.length,p=x.b.people[i],person=x.w.P[i];
      if(!canUse(person.c,it)||p.gold-p.reserve<o.buy||!socOnline(x.w,person,t)||
        p.pieces.length>=6||p.pieces.some(g=>g.id===o.gear.id)||x.b.orders.some(v=>v.owner===i&&v.gear?.id===o.gear.id))continue;
      // 转售留在货包，须有税后余量；自用成交则当场绑定，退出可售库存。
      const deal=p.pieces.length<5&&p.role===4&&o.buy<worth-fee(worth)&&o.buy<=.15*(p.gold-p.reserve)&&experienceOf(p,gearKey,t).risk<=0;
      const offer=deal?null:offerGear(person,p,o.gear,worth,x.b.seed,socLv(x.w,person,t));
      if(!deal&&(!offer||offer.cap<o.buy))continue;
      if(!settle(x,o,t,i,true)){
        if(offer){
          bindPurchase(p,o.gear,offer.slot);
          outfitCache.delete(p);
          if(offer.lasting)p.fresh=o.gear.uid
        }
        return
      }
    }
  }
  function solicit(x,o,t,phase){
    const {b,w}=x;
    if(!hero(o.owner)&&!hero(o.leader))return;
    if(o.gear)return outfitDemand(x,o,t,phase);
    const item=goods[o.mat],slot=Math.floor(o.from/STEP),ref=reference(o.mat,b);
    const R=socR(b.seed,slot,items.indexOf(item),phase,8809),start=Math.floor(R()*b.people.length);
    for(let z=0;z<b.people.length;z++){
      const i=(z+start)%b.people.length,p=b.people[i];
      const n=(p.wish[o.mat]||0)-countStock(p,o.mat);
      if(o.owner===i||n<o.qty||!socOnline(w,w.P[i],t)||o.leader===i)continue;
      const onOrder=b.orders.reduce((sum,v)=>sum+(v.leader===i&&v.mat===o.mat?v.qty:0),0);
      if(n-onOrder<o.qty)continue;
      const value=Math.min(o.buy,p.gold-Math.floor(p.reserve*.22),
        Math.round(ref*o.qty*(.78+.35*R()+(p.gold>3*p.reserve?.12:0))));
      if(value<minimum(o))continue;
      if(value===o.buy)settle(x,o,t,i,true);
      else placeBid(x,o,i,value,t);
      return
    }
  }
  function advanceBook(x,now){
    const b=x.b;
    for(const o of b.orders.slice()){
      if(o.from>now)continue;
      const end=o.from+LIFE;
      while(o.checked<3&&b.orders.includes(o)){
        const t=o.from+[3,13,26][o.checked]*60000;
        if(t>now)break;
        solicit(x,o,t,o.checked++)
      }
      if(now>=end&&b.orders.includes(o))settle(x,o,end)
    }
  }
