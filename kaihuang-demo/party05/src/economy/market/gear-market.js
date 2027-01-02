  // 原装备单按签发条件收尾，新装备单随共享订单簿流转。每件实物只在一处托管。
  const gearService=()=>khEco.get('gearTrade')||(typeof khGearTrade!=='undefined'?khGearTrade:null);
  const gearCopy=copy;
  const gearFields=['piece','price','at','who','deal'];
  const gearKinds={buy:'购入',sold:'售出',cancel:'已撤回',expire:'流拍退回'};
  function validGear(ch,seen=new Set()){
    const m=ch?.khGearMarket;
    for(const p of [...Object.values(ch?.khGear?.eq||{}),...(ch?.khGear?.bag||[])]){
      if(!p)continue;
      if(seen.has(p.uid))return false;
      seen.add(p.uid)
    }
    if(m===undefined)return true;
    const api=gearService();
    if(!api||!keys(m,['v','at','seq','offers','orders','log'])||m.v!==1||!int(m.at,0,MAX_TIME-LIFE)||
       !int(m.seq,0,Number.MAX_SAFE_INTEGER)||!list(m.offers,SLOTS)||!list(m.orders,SLOTS)||!list(m.log,HISTORY)||
       m.orders.length+(ch.khEco?.market?.orders||[]).filter(o=>!o.seller).length>SLOTS)return false;
    for(const group of [m.offers,m.orders])for(const o of group){
      if(!keys(o,gearFields)||!int(o.at,0,m.at)||!int(o.price,1,MAX_PRICE)||!api.valid(o.piece)||seen.has(o.piece.uid))return false;
      seen.add(o.piece.uid);
      if(group===m.offers){
        if(!name(o.who)||o.deal!==0||o.at!==Math.floor(m.at/OLD_LIFE)*OLD_LIFE||o.piece.source!=='wild')return false
      }else if(o.deal===0?o.who!=='':!name(o.who)||!int(o.deal,m.at+1,o.at+OLD_LIFE-1))return false
    }
    let last=m.at;
    for(const r of m.log){
      if(!keys(r,['id','kind','at','who','price',...(r.tax===10?['tax']:[])])||typeof r.id!=='string'||!Object.hasOwn(ITEM,r.id)||
         !Object.hasOwn(gearKinds,r.kind)||!int(r.at,0,last)||
         (r.kind==='buy'||r.kind==='sold'?!name(r.who)||!int(r.price,1,MAX_PRICE):r.price!==0||r.who!==''))return false;
      last=r.at
    }
    return true
  }
  function validGearSave(save){
    const uids=new Set();
    try{return Array.isArray(save?.chars)&&save.chars.every(c=>validGear(c,uids))&&uniqueGear(save.khMarket,uids)}catch{return false}
  }
  function gearLog(m,o,kind,at,current=false){
    const paid=kind==='sold'||kind==='buy';
    m.log.unshift({id:o.piece.id,kind,at,who:paid?o.who:'',price:paid?o.price:0,...(current?{tax:10}:{})});
    m.log.sort((a,b)=>b.at-a.at);
    if(m.log.length>HISTORY)m.log.length=HISTORY
  }
  function uniqueGear(b,uids){
    const check=p=>{
      if(!gearService()?.valid(p)||uids.has(p.uid))return false;
      uids.add(p.uid);return true
    };
    return !b||b.people.every(p=>p.pieces.every(check))&&lots(b).every(o=>!o.gear||check(o.gear))
  }
  function gearBook(c,at){
    const m=c.khGearMarket??={v:1,at,seq:0,offers:[],orders:[],log:[]};
    m.at=at;
    return m
  }
  function settleLegacyGear(c,now){
    const m=c.khGearMarket;
    if(!m)return;
    m.at=now;
    m.offers=m.offers.filter(o=>o.at+OLD_LIFE>now);
    m.orders=m.orders.filter(o=>{
      if(o.deal&&o.deal<=now){
        c.gold+=o.price-fee(o.price,o);
        gearLog(m,o,'sold',o.deal);
        return false
      }
      if(now>=o.at+OLD_LIFE&&gearService().put(c,o.piece)){
        gearLog(m,o,'expire',o.at+OLD_LIFE);
        return false
      }
      return true
    })
  }
  function gearSnapshot(ch,save=SAVE){
    const b=save.khMarket,m=copy(ch.khGearMarket||{seq:0,at:0,orders:[],offers:[],log:[]});
    if(!b)return m;
    m.at=b.at;
    m.seq+=b.seq;
    for(const o of lots(b))if(o.gear){
      const mine=o.owner===ch.id;
      if(!mine&&endOf(o)<=b.at)continue;
      (mine?m.orders:m.offers).push({piece:copy(o.gear),price:o.buy,at:o.from,end:endOf(o),
        who:mine?'':actorName(save.soc,save.chars,o.owner,b),shared:o.id,tax:10})
    }
    return m
  }
  // 只有实际参加过野外战斗的居民有机会获得未绑定掉落。存货和寄售合计至多六件。
  const dropSlots=['weapon','head','chest','legs','feet','hands','neck','back','ring','trinket'];
  function fieldPiece(p,person,lv,battle,R){
    const api=gearService();
    if(!api||!battle||p.pieces.length>=5||R()>Math.min(.65,battle/125))return;
    const id=greenFor(person.c,socPick(dropSlots,R),tierOf(lv));
    if(!Object.hasOwn(ITEM,id))return;
    const piece=api.create(null,id,{gearSource:'wild'});
    if(piece&&api.valid(piece))p.pieces.push(piece)
  }
  // 部位、职业和装等由模板决定，成交价按该件绿字与耐久折算。同档互拍不入样。
  // 同一件实物在架上会被反复看，绿字和耐久没变就不重算。
  const worths=new WeakMap();
  function pieceValue(p){
    const key=p.id+p.roll.join()+','+p.dur;
    let known=worths.get(p);
    if(known?.key!==key)worths.set(p,known={key,value:Math.max(1,gearService().info(p).price*(.75+.25*p.dur/100))});
    return known.value
  }
  function piecePrice(p,b=SAVE?.khMarket){
    let sample=null;
    for(const [at,id,i,rate] of b?.gearSales||[]){
      if(p.id===id&&b.at-at<28*PERIOD)(sample??=new Map()).set(i,rate)
    }
    const factor=!sample||sample.size<3?1:.6+.4*bounded(median([...sample.values()]),.5,2);
    return bounded(Math.round(pieceValue(p)*factor),1,MAX_PRICE)
  }
  function gearTrade(ch,a={kind:'refresh'}){
    const api=gearService();
    if(!api||!ch||CH!==ch||khGearLocked(ch))return {ok:false,error:'请脱战后再进入装备交易'};
    if(a.kind!=='refresh'&&a.seq!==gearSnapshot(ch).seq)return {ok:false,error:'订单已更新，请刷新'};
    return transact(ch,x=>{
      const c=x.me,m=gearBook(c,x.now);
      api.ensure(c);
      if(a.kind==='refresh')return '';
      if(typeof a.uid!=='string'||!a.uid)return '请选择一件装备';
      if(a.kind==='sell'){
        if(!int(a.price,1,MAX_PRICE)||slots(x,c.id,false)>=SLOTS)return '请核对整数售价与寄售栏位';
        const piece=api.take(c,a.uid);
        if(!piece||piece.uid!==a.uid||!api.valid(piece))return '此装备已绑定、受保护或不可交易';
        startOrder(x,c.id,++c.khEco.market.seq,x.now,gearKey,1,a.price,a.price,piece)
      }else{
        const buy=a.kind==='buy',arr=buy?m.offers:m.orders;
        if(!buy&&a.kind!=='cancel')return '无效交易';
        const idx=arr.findIndex(o=>o.piece.uid===a.uid);
        if(idx>=0){
          const o=arr[idx];
          if(x.now>=o.at+OLD_LIFE||buy&&c.gold<o.price)return '订单已结束或金币不足';
          if(!api.put(c,o.piece))return '背包已满或无法接收，装备仍保留';
          if(buy)c.gold-=o.price;
          arr.splice(idx,1);gearLog(m,o,a.kind,x.now)
        }else{
          const o=x.b.orders.find(v=>v.gear?.uid===a.uid);
          if(!o||x.now>=endOf(o)||buy===(o.owner===c.id))return '订单已结束或归属已变，请刷新';
          if(buy){
            const error=settle(x,o,x.now,c.id,true);
            if(error)return error
          }else{
            if(!receive(x,o,c.id))return '背包已满，装备仍保留';
            popOrder(x.b,o);entry(x,o,c.id,'cancel',x.now,'')
          }
        }
      }
      m.seq++;return ''
    })
  }
/* @include economy/market-art.js */
/* @include economy/market/gear-display.js */
