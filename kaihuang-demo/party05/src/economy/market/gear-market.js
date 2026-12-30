  // 精简版：沿用角色本地市场。每个装备订单托管一件实物，绝不按模板重新生成退货。
  const gearService=()=>khEco.get('gearTrade')||(typeof khGearTrade!=='undefined'?khGearTrade:null);
  const gearCopy=v=>JSON.parse(JSON.stringify(v));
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
      if(!keys(r,['id','kind','at','who','price'])||typeof r.id!=='string'||!Object.hasOwn(ITEM,r.id)||
         !Object.hasOwn(gearKinds,r.kind)||!int(r.at,0,last)||
         (r.kind==='buy'||r.kind==='sold'?!name(r.who)||!int(r.price,1,MAX_PRICE):r.price!==0||r.who!==''))return false;
      last=r.at
    }
    return true
  }
  function validGearSave(save){
    const uids=new Set();
    try{return Array.isArray(save?.chars)&&save.chars.every(c=>validGear(c,uids))}catch{return false}
  }
  function gearLog(m,o,kind,at){
    const paid=kind==='sold'||kind==='buy';
    m.log.unshift({id:o.piece.id,kind,at,who:paid?o.who:'',price:paid?o.price:0});
    m.log.sort((a,b)=>b.at-a.at);
    if(m.log.length>HISTORY)m.log.length=HISTORY
  }
  // 按角色职业从本版本的野外绿装掉落表选品。每半小时只建一批，卖空后刷新不补。
  function gearOffers(c,m,w,at,api){
    const pool=w.P.filter(p=>socOnline(w,p,at));
    if(!pool.length)return;
    const R=socR(w.seed,at/LIFE,739),tier=tierOf(c.lv);
    const slots=['weapon','head','chest','legs','feet','hands','neck','back','ring','trinket'].map(slot=>[slot,R()]).sort((a,b)=>a[1]-b[1]);
    const ids=new Set();
    for(const [slot] of slots){
      const id=greenFor(c.cls,slot,tier);
      if(!Object.hasOwn(ITEM,id)||ids.has(id))continue;
      const piece=api.create(c,id,{gearSource:'wild'});
      if(!piece||!api.valid(piece))continue;
      ids.add(id);
      const price=Math.max(2,Math.ceil(api.info(piece).price*(1.35+.4*R())));
      const who=pool[Math.floor(R()*pool.length)].n;
      m.offers.push({piece,price,at,who,deal:0});
      if(m.offers.length>=6)break
    }
  }
  // 模拟买家只在当次寄售时定下购买意愿，撤单重挂不能无限重掷同款出价。
  function gearBuyer(w,o,api){
    const code=Array.from(o.piece.id).reduce((v,c)=>Math.imul(v,31)+c.charCodeAt(0),0);
    const R=socR(w.seed,Math.floor(o.at/LIFE),code,740);
    const time=o.at+(4+Math.floor(R()*23))*60000;
    const buyers=w.P.filter(p=>socOnline(w,p,time)&&canUse(p.c,ITEM[o.piece.id]));
    if(!buyers.length||o.price>Math.ceil(api.info(o.piece).price*(.8+.5*R())))return;
    o.who=buyers[Math.floor(R()*buyers.length)].n;
    o.deal=time
  }
  function gearAction(c,a,w,api,now){
    const m=c.khGearMarket??={v:1,at:-1,seq:0,offers:[],orders:[],log:[]};
    if(a.kind!=='refresh'&&a.seq!==m.seq)return '订单已更新，请刷新';
    const slot=Math.floor(now/LIFE);
    if(Math.floor(m.at/LIFE)!==slot){
      m.offers=[];gearOffers(c,m,w,slot*LIFE,api)
    }
    m.at=now;
    m.orders=m.orders.filter(o=>{
      if(o.deal&&o.deal<=now){
        c.gold+=o.price-fee(o.price);
        gearLog(m,o,'sold',o.deal);
        return false
      }
      if(now>=o.at+LIFE&&api.put(c,o.piece)){
        gearLog(m,o,'expire',o.at+LIFE);
        return false
      }
      return true
    });
    if(a.kind==='refresh')return '';
    if(typeof a.uid!=='string'||!a.uid)return '请选择一件装备';
    if(a.kind==='sell'){
      if(m.orders.length+(c.khEco?.market?.orders||[]).filter(o=>!o.seller).length>=SLOTS)return '寄售栏已满';
      if(!int(a.price,1,MAX_PRICE))return '请填写 1 至 999999 的整数售价';
      const piece=api.take(c,a.uid);
      if(!piece||piece.uid!==a.uid||!api.valid(piece))return '此装备已绑定、受保护或不可交易';
      const o={piece,price:a.price,at:now,who:'',deal:0};
      gearBuyer(w,o,api);m.orders.push(o)
    }else{
      const buy=a.kind==='buy',arr=buy?m.offers:m.orders;
      if(!buy&&a.kind!=='cancel')return '无效交易';
      const i=arr.findIndex(o=>o.piece.uid===a.uid),o=arr[i];
      if(!o||now>=o.at+LIFE)return '订单已结束，请刷新';
      if(buy&&c.gold<o.price)return '金币不足';
      if(!api.put(c,o.piece))return '背包已满或无法接收，装备仍保留';
      if(buy)c.gold-=o.price;
      arr.splice(i,1);
      gearLog(m,o,a.kind,now)
    }
    m.seq++;
    return ''
  }
  let gearBusy=false;
  function gearTrade(ch,a={kind:'refresh'}){
    const api=gearService(),w=SAVE.soc;
    if(!ch||ch!==CH||!SAVE.chars.includes(ch)||gearBusy||!api||!w?.P?.length||khGearLocked(ch))return {ok:false,error:'请脱战后再进入装备交易'};
    const fields=['gold','bag','khGear','khGearMarket'],original=fields.map(k=>ch[k]);
    gearBusy=true;
    let written=false,ok=false;
    try{
      if(!validGearSave(SAVE)||!api.validChar(ch))return {ok:false,error:'装备记录异常，未扣款'};
      const c={...ch,eq:{...ch.eq},bag:ch.bag.slice()};
      if(ch.khGear)c.khGear=gearCopy(ch.khGear);
      if(ch.khGearMarket)c.khGearMarket=gearCopy(ch.khGearMarket);
      api.ensure(c);
      const now=Math.max(khEco.now(),ch.khGearMarket?.at||0,ch.khEco?.market?.at||0);
      if(!int(now,0,MAX_TIME-LIFE))return {ok:false,error:'交易时间异常'};
      const error=gearAction(c,a,w,api,now);
      if(error)return {ok:false,error};
      if(ch!==CH||!int(c.gold,0,Number.MAX_SAFE_INTEGER)||!api.validChar(c)||
         !validGearSave({chars:SAVE.chars.map(r=>r===ch?c:r)}))return {ok:false,error:'装备或金币超出上限，原单保留'};
      written=true;
      for(const k of fields)ch[k]=c[k];
      ok=!!saveGame();
      return ok?{ok:true}:{ok:false,error:'保存失败，钱物已还原'}
    }catch{return {ok:false,error:'装备交易未完成，钱物已还原'}}
    finally{
      if(written&&!ok)fields.forEach((k,i)=>{if(original[i]===undefined)delete ch[k];else ch[k]=original[i]});
      gearBusy=false
    }
  }
/* @include economy/market-art.js */
/* @include economy/market/gear-display.js */
