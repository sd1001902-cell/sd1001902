  // 一单只有一个真人最高价。相同报价先到者得，冻结额不会作为第二高价抬自己的价。
  function quote(o,t){
    const bids=o.bids.filter(b=>b.at<=t);
    if(o.limit&&o.placed<=t)bids.push({by:'',cap:o.limit,at:o.placed});
    bids.sort((a,b)=>b.cap-a.cap||a.at-b.at);
    const best=bids[0];
    return {start:o.start,by:best?.by??null,top:best?.cap||0,second:bids[1]?.cap||0,at:best?.at};
  }

  // 每批和每个报价时段只查一次本档在线名单。只存成交所需的名字快照，跨日后不追问旧作息。
  function traders(world){
    const cache=new Map();
    return t=>{
      if(!cache.has(t))cache.set(t,world.P.filter(p=>socOnline(world,p,t)));
      return cache.get(t);
    };
  }
  function listing(world,pool,id,from,mat,qty,start,buy,seller,stock){
    const bids=[],item=goods[mat],index=items.indexOf(item);
    const base=item.price*qty;
    for(let i=0;i<3;i++){
      // 同批同货的行情不因撤单、刷新或改价重掷。在线人数、偏好和同期供应影响需求。
      const at=from+[3,13,26][i]*60000,people=pool(at);
      const R=socR(world.seed,Math.floor(from/STEP),index,i,415);
      const p=people[Math.floor(R()*people.length)];
      if(!p||p.n===seller||bids.some(b=>b.by===p.n))continue;
      const likes=SOC_PERS[p.p].k==='trade'||(p.i+index)%5===0;
      const demand=Math.min(.78,.28+people.length/200)+(likes ? .12 : 0);
      if(R()>demand/(1+stock*.18+qty*.006))continue;
      let cap=Math.max(1,Math.round(base*(.72+R()*.42+(likes ? .09 : 0))/(1+.05*stock)));
      // 中级图纸可直接找导师购买，模拟买家不为同一张图纸支付更高的价钱。
      if(isPlan(item)&&item.tier===2)cap=Math.min(cap,base);
      if(cap<start)continue;
      bids.push({at,by:p.n,cap:Math.min(buy,cap)});
      if(cap>=buy)break;
    }
    return {id,from,mat,qty,start,buy,seller,bids,limit:0,placed:0,hold:0};
  }

  function supply(m,world,pool,slot){
    const from=slot*STEP,people=pool(from);
    if(!people.length)return;
    const R=socR(world.seed,slot,416);
    const n=Math.min(BATCH,people.length,6+Math.floor(people.length/6));
    for(let i=0;i<n;i++){
      const p=people[(i+slot)%people.length];
      const item=materials[(slot*9+i*7+world.seed%materials.length)%materials.length];
      const qty=1+Math.floor(R()*(SOC_PERS[p.p].k==='trade'?12:6));
      const base=item.price*qty;
      const start=Math.max(1,Math.floor(base*(.84+R()*.16)));
      const buy=Math.ceil(base*(1.17+R()*.29));
      // 正号对应固定批次/摊位，负号为角色独立流水。售罄的摊位在下一批前不会补货。
      m.orders.push(listing(world,pool,slot*BATCH+i+1,from,item.id,qty,start,buy,p.n,0));
    }
    // 保留摊位号。每批最多 30 件，百工 50 种在相邻两批轮完，旧库存不会重新生成。
    for(let i=0;i<Math.min(CRAFT_BATCH,supplyGoods.length);i++){
      const ix=slot*CRAFT_BATCH+i,item=supplyGoods[(ix+world.seed%supplyGoods.length)%supplyGoods.length];
      const seller=people[(slot+i*7)%people.length];
      const start=Math.max(1,Math.floor(item.price*(.84+R()*.16)));
      const buy=Math.ceil(item.price*(1.17+R()*.29));
      m.orders.push(listing(world,pool,OFFSET+ix+1,from,item.id,1,start,buy,seller.n,0))
    }
    if(supplySheets.length)supplyPlans(m,world,pool,slot,people);
  }
  function supplyPlans(m,world,pool,slot,people){
    // 两个中级摊位，高级和特级分别有机会出现。只按时段抽一次，不因刷新、售罄或读档补货。
    const R=socR(world.seed,slot,417),from=slot*STEP;
    const tiers=[2,2,R()<.7?3:0,R()<.2?4:0],picked=new Set();
    for(let i=0;i<Math.min(people.length,PLAN_BATCH);i++){
      const tier=tiers[i];
      if(!tier)continue;
      const poolItems=supplySheets.filter(it=>it.tier===tier&&!picked.has(it.id));
      if(!poolItems.length)continue;
      const item=poolItems[Math.floor(R()*poolItems.length)];
      picked.add(item.id);
      const start=Math.max(1,Math.floor(item.price*(tier===2 ? .68+R()*.15 : .84+R()*.16)));
      const buy=Math.ceil(item.price*(tier===2 ? .86+R()*.14 : 1.17+R()*.29));
      const seller=people[(slot+i)%people.length];
      m.orders.push(listing(world,pool,PLAN_OFFSET+slot*PLAN_BATCH+i+1,from,item.id,1,start,buy,seller.n,0));
    }
  }
  function record(m,o,kind,at,by='',amount=0,refund=0){
    m.log.unshift({id:o.id,mat:o.mat,qty:o.qty,kind,at,by,amount,refund});
    m.log.sort((a,b)=>b.at-a.at);
    if(m.log.length>HISTORY)m.log.length=HISTORY;
  }
  function advance(d,w,now,world,pool,events){
    const m=d.market,prev=m.at;
    if(prev===undefined)Object.assign(m,{seq:0,orders:[],log:[]});
    // 无论离线多久，只补两批仍可能成交的货。已在册的长离线订单直接按各自时限结清。
    const slot=Math.floor(now/STEP);
    for(let s=Math.max(0,slot-1);s<=slot;s++){
      if(prev===undefined||s*STEP>prev)supply(m,world,pool,s);
    }
    m.at=now;
    m.orders=m.orders.filter(o=>{
      const q=quote(o,now),end=o.from+LIFE,instant=q.top===o.buy;
      if(o.hold&&q.by!==''){
        const over=o.bids.find(b=>b.at>o.placed&&b.cap>o.hold);
        w.gold+=o.hold;
        record(m,o,'out',over.at,over.by,0,o.hold);
        events.push('return');
        o.hold=0;
      }
      if(now<end&&!instant)return true;
      const at=instant?q.at:end,total=instant?o.buy:price(q);
      if(!o.seller&&q.by){
        w.gold+=total-fee(total);
        record(m,o,'sold',at,q.by,total);
        events.push('sold');
      }else if(!o.seller||o.hold){
        // 退货/拍中时材料可能已采满。保留整单与担保，腾出空间再一次性交付。
        if(!change(d,o.mat,o.qty))return true;
        if(o.hold){
          w.gold+=o.hold-total;
          record(m,o,'won',at,o.seller,total,o.hold-total);
          events.push('buy');
        }else{
          record(m,o,'expire',at);
          events.push('return');
        }
      }
      return false;
    });
  }

  // advance 已先尝试退回。此时仍在账上的无人出价自有过期单，实物仍由原单保管。
  const canRelist=(o,t)=>o?.id<0&&!o.seller&&!o.bids.length&&!o.hold&&o.from+LIFE<=t;
  function operate(d,w,a,world,pool,events){
    const m=d.market,now=m.at;
    if(a.kind==='refresh')return '';
    if(a.kind==='sell'||a.kind==='relist'){
      const again=a.kind==='relist',old=again&&m.orders.find(o=>o.id===a.id);
      if(again&&(!canRelist(old,now)||a.mat!==undefined&&a.mat!==old.mat||a.qty!==undefined&&a.qty!==old.qty))
        return '只能按原数量重新上架尚未退回的流拍商品';
      if((!again||a.seq!==undefined)&&a.seq!==m.seq)return '挂单已更新，请核对后再上架';
      const {mat,qty}=old||a;
      if(!good(mat)||!int(qty,1,MAX_QTY))return '请选择商品，每组最多 99 件';
      if(!int(a.start,1,MAX_PRICE)||!int(a.buy,a.start+1,MAX_PRICE))return '请填整组总价，一口价须高于起拍价';
      if(again){
        m.orders.splice(m.orders.indexOf(old),1);
        record(m,old,'relist',now);
      }else{
        if(m.orders.filter(o=>!o.seller).length+(CH.khGearMarket?.orders?.length||0)>=SLOTS)return m.orders.some(o=>canRelist(o,now))?
          '卖单已满，可在我的挂单中重新上架流拍商品':'卖单已满，请先等挂单结清';
        if(!change(d,mat,-qty))return '持有数量不足';
      }
      const stock=m.orders.filter(o=>o.mat===mat&&o.from+LIFE>now).length;
      m.orders.push(listing(world,pool,-(++m.seq),now,mat,qty,a.start,a.buy,'',stock));
      events.push('bid');
      return '';
    }
    const o=m.orders.find(x=>x.id===a.id);
    if(!o||o.from+LIFE<=now)return '这笔拍卖已结束，请核对挂单和记录';
    const q=quote(o,now);
    const remove=()=>m.orders.splice(m.orders.indexOf(o),1);
    if(a.kind==='cancel'){
      if(o.seller||q.top)return '只有无人出价的自有挂单可撤回';
      if(!change(d,o.mat,o.qty))return '存放空间不足，腾出空间后再撤回';
      remove();
      record(m,o,'cancel',now);
      events.push('return');
      return '';
    }
    if(!o.seller)return '不能购买自己的商品';
    if(a.kind==='buy'){
      const due=o.buy-o.hold;
      if(w.gold<due)return '金币不足';
      if(!change(d,o.mat,o.qty))return '存放空间不足，腾出空间后再买';
      w.gold-=due;
      remove();
      record(m,o,'buy',now,o.seller,o.buy);
      events.push('buy');
      return '';
    }
    if(a.kind!=='bid')return '请选择交易方式';
    if(o.hold)return '你已领先，无需重复竞价';
    if(m.orders.filter(x=>x.hold).length>=SLOTS)return '竞拍已满，请先等竞拍结清';
    if(!int(a.limit,minimum(q),o.buy-1))return '请核对最新竞价，最高出价须低于一口价';
    if(w.gold<a.limit)return '金币不足，无法冻结最高出价';
    o.limit=a.limit;
    o.placed=now;
    const best=quote(o,now);
    if(best.by){
      // 对方已先设更高（或相同）的上限，整笔竞价立即原路退还。
      record(m,o,'out',now,best.by,0,o.limit);
      events.push('return');
    }else{
      w.gold-=o.limit;
      o.hold=o.limit;
      events.push('bid');
    }
    return '';
  }

  function trade(ch,a={kind:'refresh'}){
    const events=[],world=SAVE.soc;
    let error='';
    if(!world?.P?.length)return {ok:false,error:'市集尚未开张，请稍后再来'};
    const ok=khEco.tx(ch,(d,w)=>{
      const now=Math.max(d.market.at||0,khEco.now()),pool=traders(world);
      if(!int(now,0,MAX_TIME-LIFE))return false;
      advance(d,w,now,world,pool,events);
      // 先验证离线到账，再接受下一单，避免越过安全整数上限后扣款抹掉精度误差。
      if(!Number.isSafeInteger(w.gold)){
        error='金币将超过上限，请先在商铺消费再来结算。订单已保留';
        return false
      }
      error=operate(d,w,a,world,pool,events);
      return !error;
    });
    if(!ok)return {ok:false,rejected:!!error,error:error||'交易未保存，请核对存档与金币余额后重试'};
    if(events.length)khEco.get('sound')?.play?.(events.at(-1));
    return {ok:true,events};
  }
