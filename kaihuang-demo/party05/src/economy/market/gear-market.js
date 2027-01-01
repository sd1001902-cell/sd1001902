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
        if(!name(o.who)||o.deal!==0||o.at!==Math.floor(m.at/LIFE)*LIFE||o.piece.source!=='wild')return false
      }else if(o.deal===0?o.who!=='':!name(o.who)||!int(o.deal,m.at+1,o.at+LIFE-1))return false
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
    return !b||b.people.every(p=>p.pieces.every(check))&&b.orders.every(o=>!o.gear||check(o.gear))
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
    m.offers=m.offers.filter(o=>o.at+LIFE>now);
    m.orders=m.orders.filter(o=>{
      if(o.deal&&o.deal<=now){
        c.gold+=o.price-fee(o.price,o);
        gearLog(m,o,'sold',o.deal);
        return false
      }
      if(now>=o.at+LIFE&&gearService().put(c,o.piece)){
        gearLog(m,o,'expire',o.at+LIFE);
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
    for(const o of b.orders)if(o.gear){
      const mine=o.owner===ch.id;
      if(!mine&&o.from+LIFE<=b.at)continue;
      (mine?m.orders:m.offers).push({piece:copy(o.gear),price:o.buy,at:o.from,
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
  function pieceValue(p){
    return Math.max(1,gearService().info(p).price*(.75+.25*p.dur/100))
  }
  function piecePrice(p,b=SAVE?.khMarket){
    const sample=new Map();
    for(const [at,id,i,rate] of b?.gearSales||[]){
      if(p.id===id&&b.at-at<28*PERIOD)sample.set(i,rate)
    }
    const factor=sample.size<3?1:.6+.4*bounded(median([...sample.values()]),.5,2);
    return bounded(Math.round(pieceValue(p)*factor),1,MAX_PRICE)
  }
  function gearStalls(x,s,people,R){
    if(s%2||!gearService())return;
    let n=0;
    for(const [i] of people.map(i=>[i,R()]).sort((a,b)=>a[1]-b[1])){
      const p=x.b.people[i];
      if(!p.pieces.length||slots(x,i,false)>=SLOTS||x.b.orders.some(o=>o.owner===i&&o.gear))continue;
      const gear=p.pieces.shift(),value=piecePrice(gear,x.b);
      const ask=bounded(Math.ceil(value*(1.15+.5*R())),1,MAX_PRICE);
      startOrder(x,i,0,s*STEP,gearKey,1,ask,ask,gear);
      if(++n===6)break
    }
  }
  function gearDemand(x,o,t,phase){
    const it=ITEM[o.gear.id],worth=piecePrice(o.gear,x.b);
    const R=socR(x.b.seed,Math.floor(o.from/LIFE),phase,740),start=Math.floor(R()*x.b.people.length);
    for(let k=0;k<x.b.people.length;k++){
      const i=(start+k)%x.b.people.length,p=x.b.people[i],person=x.w.P[i];
      if(!socOnline(x.w,person,t)||!canUse(person.c,it)||p.gold-o.buy<p.reserve*.3||
        p.pieces.length>=5||p.pieces.some(g=>g.id===o.gear.id)||x.b.orders.some(v=>v.owner===i&&v.gear?.id===o.gear.id))continue;
      if(o.buy>Math.ceil(worth*(.76+.5*R())*bounded((it.il+6)/person.L,.55,1.1)))continue;
      if(!settle(x,o,t,i,true))return
    }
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
          if(x.now>=o.at+LIFE||buy&&c.gold<o.price)return '订单已结束或金币不足';
          if(!api.put(c,o.piece))return '背包已满或无法接收，装备仍保留';
          if(buy)c.gold-=o.price;
          arr.splice(idx,1);gearLog(m,o,a.kind,x.now)
        }else{
          const o=x.b.orders.find(v=>v.gear?.uid===a.uid);
          if(!o||x.now>=o.from+LIFE||buy===(o.owner===c.id))return '订单已结束或归属已变，请刷新';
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
