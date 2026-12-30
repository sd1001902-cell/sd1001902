  const recordLike=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
  const keys=(x,fields)=>recordLike(x)&&Object.keys(x).length===fields.length&&fields.every(k=>Object.hasOwn(x,k));
  const name=n=>typeof n==='string'&&n.length<=64&&!!n.trim();
  const list=(a,n)=>Array.isArray(a)&&a.length<=n;
  const bidFields=['at','by','cap'];
  const orderFields=['id','from','mat','qty','start','buy','seller','bids','limit','placed','hold'];
  const logFields=['id','mat','qty','kind','at','by','amount','refund'];

  function validOrder(o,t){
    const end=o.from+LIFE;
    if(!int(o.from,0,t)||!int(o.start,1,MAX_PRICE-1)||!int(o.buy,o.start+1,MAX_PRICE)||
       !list(o.bids,3)||!int(o.hold,0,o.buy-1))return false;
    if(o.id>0){
      const made=!!goods[o.mat].job;
      const slot=made?Math.floor((o.id-OFFSET-1)/CRAFT_BATCH):Math.floor((o.id-1)/BATCH);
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
    if(!keys(m,['seq','at','orders','log'])||!int(m.seq,0,Number.MAX_SAFE_INTEGER)||
       !int(m.at,0,MAX_TIME-LIFE)||!list(m.orders,(BATCH+CRAFT_BATCH)*2+SLOTS*2)||!list(m.log,HISTORY))return false;
    const ids=new Set();
    const base=row=>good(row.mat)&&int(row.qty,1,MAX_QTY)&&row.id!==0&&
      (row.id<0?int(row.id,-m.seq,-1):goods[row.mat].job?
        int(row.id,OFFSET+1,OFFSET+(Math.floor(m.at/STEP)+1)*CRAFT_BATCH):
        int(row.id,1,(Math.floor(m.at/STEP)+1)*BATCH));
    let selling=0,held=0;
    for(const o of m.orders){
      if(!keys(o,orderFields)||!base(o)||ids.has(o.id)||!validOrder(o,m.at))return false;
      if(!o.seller&&++selling>SLOTS||o.hold&&++held>SLOTS)return false;
      ids.add(o.id);
    }
    let last=m.at;
    for(const row of m.log){
      if(!keys(row,logFields)||!base(row)||!int(row.at,0,last)||
         !int(row.amount,0,MAX_PRICE)||!int(row.refund,0,MAX_PRICE-row.amount))return false;
      const {id,kind,by,amount,refund}=row;
      if(!['out','buy','won','sold','cancel','expire'].includes(kind))return false;
      if((id<0)!==['sold','cancel','expire'].includes(kind))return false;
      if(kind==='cancel'||kind==='expire'){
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
