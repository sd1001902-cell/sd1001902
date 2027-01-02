  // 一单只有一个真人最高价。相同报价先到者得，冻结额不会作为第二高价抬自己的价。
  function quote(o,t){
    if(o.shared)return o;
    const bids=o.bids.filter(b=>b.at<=t);
    if(o.limit&&o.placed<=t)bids.push({by:'',cap:o.limit,at:o.placed});
    bids.sort((a,b)=>b.cap-a.cap||a.at-b.at);
    const best=bids[0];
    return {start:o.start,by:best?.by??null,top:best?.cap||0,second:bids[1]?.cap||0,at:best?.at};
  }

  function record(m,o,kind,at,by='',amount=0,refund=0){
    m.log.unshift({id:o.id,mat:o.mat,qty:o.qty,kind,at,by,amount,refund});
    m.log.sort((a,b)=>b.at-a.at);
    if(m.log.length>HISTORY)m.log.length=HISTORY;
  }

  // 封版的报价与担保只兑现一次。无权属的旧摊位到期自然退出，绝不继续生成。
  function settleOld(c,now,events){
    const d=c.khEco,m=d.market,w=c;
    delete m.legacyAt;
    m.at=now;
    m.orders=m.orders.filter(o=>{
      const q=quote(o,now),end=o.from+OLD_LIFE,instant=q.top===o.buy;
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
        w.gold+=total-fee(total,{tax:5});
        record(m,o,'sold',at,q.by,total);
        events.push('sold');
      }else if(!o.seller||o.hold){
        // 退货/拍中时材料可能已采满。保留整单与担保，腾出空间再一次性交付。
        if(!change(d,o.mat,o.qty,c))return true;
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
  const canRelist=(o,t)=>o?.id<0&&!o.seller&&!(o.shared?o.top:o.bids.length)&&!o.hold&&endOf(o)<=t;
  function operate(x,a){
    const {me:c,now,b,events}=x,d=c.khEco,m=d.market;
    if(a.kind==='refresh')return '';
    const old=m.orders.find(v=>v.id===a.id);
    const o=b.orders.find(v=>(v.owner===c.id?-v.seq:v.id)===a.id);
    if(o?.gear)return '请在装备交易中操作';
    if(a.kind==='sell'||a.kind==='relist'){
      const again=a.kind==='relist',source=again&&(o||old);
      if(again&&!(o?o.owner===c.id&&endOf(o)<=now&&o.leader===null:canRelist(old,now)))
        return '只能按原数量重新上架尚未退回的流拍商品';
      if((!again||a.seq!==undefined)&&m.seq!==a.seq)return '挂单已更新，请重新核对';
      if(!int(a.start,1,MAX_PRICE-1)||!int(a.buy,a.start+1,MAX_PRICE))return '请填写有效的整组报价';
      const qty=again?source.qty:a.qty,mat=again?source.mat:a.mat;
      if(!int(qty,1,MAX_QTY)||!good(mat)||a.gear!==undefined)return '请选择商品和数量';
      if(again){
        if(a.mat!==undefined&&a.mat!==mat||a.qty!==undefined&&a.qty!==qty)return '重挂不能改变原物原量';
        if(o){
          entry(x,o,c.id,'relist',now,'');popOrder(b,o)
        }else{m.orders.splice(m.orders.indexOf(old),1);record(m,old,'relist',now)}
      }else{
        if(slots(x,c.id,false)>=SLOTS)return '卖单已满，请先等挂单结清或重新上架流拍商品';
        if(available(c,mat)<qty||!change(d,mat,-qty,c))return '持有或可交易数量不足'
      }
      startOrder(x,c.id,++m.seq,now,mat,qty,a.start,a.buy);
      events.push('bid');return ''
    }
    if(!o)return old?operateOld(c,a,now,events,x):'这组货刚被买走或拆卖了，请看最新货架';
    if(endOf(o)<=now)return '拍卖已结束，腾出空间后再试';
    if(a.kind==='cancel'){
      if(o.owner!==c.id||o.leader!==null)return '只有无人出价的自有挂单可撤回';
      if(!receive(x,o,c.id))return '存放空间不足，订单仍为你保留';
      popOrder(b,o);entry(x,o,c.id,'cancel',now,'');return ''
    }
    if(o.owner===c.id)return '不能购买自己的商品';
    if(a.kind==='buy')return settle(x,o,now,c.id,true);
    if(a.kind==='bid')return placeBid(x,o,c.id,a.limit,now);
    return '请选择交易方式'
  }
  function operateOld(c,a,now,events,x){
    const d=c.khEco,w=c,m=d.market;
    const o=m.orders.find(x=>x.id===a.id);
    if(!o||o.from+OLD_LIFE<=now)return '这笔拍卖已结束，请核对挂单和记录';
    const q=quote(o,now);
    const remove=()=>m.orders.splice(m.orders.indexOf(o),1);
    if(a.kind==='cancel'){
      if(o.seller||q.top)return '只有无人出价的自有挂单可撤回';
      if(!change(d,o.mat,o.qty,c))return '存放空间不足，腾出空间后再撤回';
      remove();
      record(m,o,'cancel',now);
      events.push('return');
      return '';
    }
    if(!o.seller)return '不能购买自己的商品';
    if(a.kind==='buy'){
      const due=o.buy-o.hold;
      if(w.gold<due)return '金币不足';
      if(!change(d,o.mat,o.qty,c))return '存放空间不足，腾出空间后再买';
      w.gold-=due;
      remove();
      record(m,o,'buy',now,o.seller,o.buy);
      events.push('buy');
      return '';
    }
    if(a.kind!=='bid')return '请选择交易方式';
    if(o.hold)return '你已领先，无需重复竞价';
    if(slots(x,c.id,true)>=SLOTS)return '竞拍已满，请先等竞拍结清';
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
    const result=transact(ch,x=>operate(x,a));
    if(result.pending)prepare();
    if(result.ok&&result.events.length)khEco.get('sound')?.play?.(result.events.at(-1));
    return result
  }
  function aid(from,to,id,qty,ch=CH){
    if(!good(id)||!int(qty,1,9999)||from===to)return false;
    return transact(ch,x=>{
      const a=x.b.people[from],b=x.b.people[to];
      if(!a||!b||!int(from,0,9999)||!int(to,0,9999))return '物品不足或无法接收';
      const basis=takeStock(a,id,qty);
      if(!basis||!alter(b,id,qty,basis))return '物品不足或无法接收';
      return ''
    }).ok
  }
  // 同一存档的非拍卖转移。仅允许当前角色主动转出，不收手续费，不影响外部成交价格。
  function transfer(ch,to,request){
    return transact(ch,x=>{
      const c=x.me,other=x.chars.find(k=>k.id===to);
      if(!other||c===other||!recordLike(request))return '请选择本档其他角色';
      const {gold=0,mat,qty,gear}=request;
      if(!funds(gold)||gold>c.gold||!funds(other.gold+gold)||(!gold&&mat===undefined&&gear===undefined))return '划转数额无效';
      if(mat!==undefined){
        if(!good(mat)||!int(qty,1,999999)||available(c,mat)<qty||!change(c.khEco,mat,-qty,c)||!change(other.khEco,mat,qty,other))
          return '可用份额或收货空间不足'
      }else if(qty!==undefined)return '缺少商品';
      if(gear!==undefined){
        if(khGearLocked(ch))return '请脱战后再划转装备';
        const api=gearApi(),token=typeof gear==='string'&&api?.take(c,gear);
        if(!token||!api.valid(token)||api.info(token).uid!==gear||!api.put(other,token))return '装备无法划转'
      }
      c.gold-=gold;other.gold+=gold;return ''
    })
  }
