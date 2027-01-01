  const recordLike=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
  const keys=(x,fields)=>recordLike(x)&&Object.keys(x).length===fields.length&&fields.every(k=>Object.hasOwn(x,k));
  const name=n=>typeof n==='string'&&n.length<=64&&!!n.trim();
  const list=(a,n)=>Array.isArray(a)&&a.length<=n;
  const bidFields=['at','by','cap'];
  const orderFields=['id','from','mat','qty','start','buy','seller','bids','limit','placed','hold'];
  const logFields=['id','mat','qty','kind','at','by','amount','refund'];

  function batchOf(item,id){
    if(isPlan(item))return Math.floor((id-PLAN_OFFSET-1)/PLAN_BATCH);
    return item.job?Math.floor((id-OFFSET-1)/CRAFT_BATCH):Math.floor((id-1)/BATCH);
  }

  function validOrder(o,t){
    const end=o.from+LIFE;
    if(!int(o.from,0,t)||!int(o.start,1,MAX_PRICE-1)||!int(o.buy,o.start+1,MAX_PRICE)||
       !list(o.bids,3)||!int(o.hold,0,o.buy-1))return false;
    if(o.id>0){
      const slot=batchOf(goods[o.mat],o.id);
      if(!name(o.seller)||o.from!==slot*STEP)return false;
    }else if(o.seller!==''||o.limit!==0)return false;
    let last=o.from;
    const names=new Set([o.seller]);
    for(const b of o.bids){
      if(!keys(b,bidFields)||!int(b.at,last+1,end-1)||!name(b.by)||names.has(b.by)||
         !int(b.cap,o.start,o.buy))return false;
      names.add(b.by);
      last=b.cap===o.buy?end:b.at;
    }
    if(o.limit!==0){
      if(!int(o.placed,o.from,Math.min(t,end-1))||!int(o.limit,o.start,o.buy-1))return false;
      const before=quote({...o,limit:0},o.placed);
      if(o.limit<minimum(before))return false;
    }else if(o.placed!==0)return false;
    const q=quote(o,t);
    // 一口价当场撤单。到期后只能暂存待交付的中标单或流拍单，不可留待第二次收款。
    return q.top<o.buy&&o.hold===(q.by===''?o.limit:0)&&
      (end>t||(o.seller?o.hold>0:q.by===null));
  }
  function valid(m){
    if(!recordLike(m))return false;
    if(!Object.keys(m).length)return true;
    const archived=Object.hasOwn(m,'legacyAt');
    if(archived&&!int(m.legacyAt,0,m.at-1))return false;
    if(!keys(m,archived?['seq','at','orders','log','legacyAt']:['seq','at','orders','log'])||!int(m.seq,0,Number.MAX_SAFE_INTEGER)||
       !int(m.at,0,MAX_TIME-LIFE)||!list(m.orders,(BATCH+CRAFT_BATCH+PLAN_BATCH)*4+SLOTS*20)||!list(m.log,HISTORY))return false;
    const ids=new Set();
    function base(row){
      if(!good(row.mat)||!int(row.qty,1,MAX_QTY)||!Number.isSafeInteger(row.id))return false;
      if(row.id<0)return row.id>=-m.seq;
      const item=goods[row.mat];
      if(isPlan(item)&&row.qty!==1)return false;
      return int(batchOf(item,row.id),0,Math.floor(m.at/STEP));
    }
    let selling=0,held=0;
    for(const o of m.orders){
      if(!recordLike(o)||ids.has(o.id))return false;
      if(o.shared!==undefined){
        if(!viewValid(o,m))return false
      }else if(!keys(o,orderFields)||!base(o)||!validOrder(o,m.legacyAt??m.at))return false;
      if(!o.seller&&++selling>SLOTS||o.hold&&++held>SLOTS)return false;
      ids.add(o.id);
    }
    if(archived&&!m.orders.some(o=>!o.shared&&!validOrder(o,m.at)))return false;
    let last=m.at;
    for(const row of m.log){
      if(!recordLike(row))return false;
      if(row.tax===10){
        if(!keys(row,[...logFields,'tax'])||!good(row.mat)||!int(row.qty,1,MAX_QTY)||
           !Number.isSafeInteger(row.id)||!(row.id<0?row.id>=-m.seq:row.id>FIRST_SHARED))return false
      }else if(!keys(row,logFields)||!base(row))return false;
      if(!int(row.at,0,last)||
         !int(row.amount,0,MAX_PRICE)||!int(row.refund,0,MAX_PRICE-row.amount))return false;
      const {id,kind,by,amount,refund}=row;
      const returned=kind==='cancel'||kind==='expire'||kind==='relist';
      if(!returned&&!['out','buy','won','sold'].includes(kind))return false;
      if((id<0)!==(kind==='sold'||returned))return false;
      if(returned){
        if(by!==''||amount||refund)return false;
      }else if(!name(by)||(kind==='out'?amount||!refund:!amount||kind!=='won'&&refund))return false;
      if(kind!=='out'){
        if(ids.has(id))return false;
        ids.add(id);
      }
      last=row.at;
    }
    return true;
  }
