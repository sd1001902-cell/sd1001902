  // 全服唯一的货架。居民和真人的单都在这里，居民之间也只能上架、来买，没有私下成交。
  // 草稿里 b.orders 是全部订单。存盘时居民的普通单压成 b.shelf 的一行数组，其余照原样留在 b.orders。
  const SHELF=600,RACK={raw:[9,20],part:[6,10],made:[5,5],daily:[6,10],tool:[3,1],plan:[2,1]},GEAR_LOTS=100,GREEN_LOTS=50;
  const gearKey='@gear';
  const newFlow=()=>({turn:0,tax:0,trades:0,sold:{}});
  // 订单截止时刻。有人出价或旧版在途的单单独写 end，其余新单挂 12 小时，个人旧凭据仍是 30 分钟。
  const endOf=o=>o.end??o.from+(o.shared||o.id>FIRST_SHARED?LIFE:OLD_LIFE);
  const unitOf=o=>o.buy/o.qty;
  // 贵重的一组只放一件，便宜的成品和零件多放几件。
  function rackOf(item){
    if(item.kind!=='made')return RACK[item.kind];
    return base(item.id)>=1000?RACK.tool:base(item.id)<=20?RACK.daily:RACK.made
  }
  // 居民的起拍价固定比一口价低一成四，存盘时不必另记。
  const openingBid=buy=>bounded(Math.floor(buy*.86),1,buy-1);
  function rowOf(o){
    if(hero(o.owner)||o.leader!==null||o.end!==undefined||o.second||o.checked||o.seq||o.from%STEP||!o.basis||
      o.start!==(o.gear?o.buy:openingBid(o.buy)))return null;
    const row=[o.id-FIRST_SHARED,o.owner,o.mat,o.qty,o.buy,o.from/STEP];
    if(o.gear)row.push(...o.basis,o.gear);
    else if(o.basis[0])row.push(...o.basis);
    return row
  }
  const fromRow=([id,owner,mat,qty,buy,slot,known=0,cost=0,gear=null])=>({id:FIRST_SHARED+id,seq:0,mat,qty,start:gear?buy:openingBid(buy),buy,
    from:slot*STEP,owner,leader:null,top:0,second:0,checked:0,gear,basis:[known,cost]});
  const unpacked=new WeakMap();
  // 任何一版账本的全部订单，只供读取。旧账本的单补上原来的 30 分钟截止时刻。
  function lots(b){
    if(!b?.orders)return [];
    if(!b.shelf)return b.orders.map(o=>({...o,end:o.end??o.from+OLD_LIFE}));
    if(!b.shelf.length)return b.orders;
    let rows=unpacked.get(b.shelf);
    if(!rows||rows.length!==b.shelf.length)unpacked.set(b.shelf,rows=b.shelf.map(fromRow));
    return rows.concat(b.orders)
  }
  // 从存档取一份可改的草稿。旧账本在这里换成单一市场，原单、库存、钱包都不动。
  function openBook(old){
    const {shelf,...rest}=old,b=copy(rest),fresh=!shelf;
    b.orders=copy(shelf||[]).map(fromRow).concat(b.orders);
    b.shelf=[];
    if(fresh){
      b.flow=newFlow();
      for(const o of b.orders)o.end=o.from+OLD_LIFE;
      // 补走最近六小时的人来人往，更新后第一次打开就有货。已经结过的收入和生产不重算。
      b.slot=Math.max(0,Math.floor(b.at/STEP)-24);
      for(const [i,p] of b.people.entries()){
        const R=socR(b.seed,i,b.tick,8813),caps={};
        for(const id in p.wish)if(p.wish[id]>countStock(p,id)&&!goods[id].legacy)
          caps[id]=Math.max(1,Math.round(reference(id,b)*(.79+.29*R())));
        if(Object.keys(caps).length)p.plan={c:caps}
      }
    }
    return b
  }
  function closeBook(b){
    const rows=[],rest=[];
    for(const o of b.orders){const row=rowOf(o);if(row)rows.push(row);else rest.push(o)}
    b.shelf=rows;b.orders=rest;
    return b
  }
  // 草稿上的货架索引：同款按单价从低到高，另记每人的单，以及每一刻钟有哪些单到点。
  const racks=new WeakMap();
  function rackFor(b){
    let r=racks.get(b);
    if(!r){
      racks.set(b,r={goods:new Map(),own:new Map(),ends:new Map(),count:0});
      for(const o of b.orders)shelve(r,o)
    }
    return r
  }
  function shelve(r,o){
    let list=r.goods.get(o.mat);
    if(!list)r.goods.set(o.mat,list=[]);
    // 同价按单号先后排，读档重建的次序和一直开着时一样。
    let j=list.length;
    while(j&&(unitOf(list[j-1])-unitOf(o)||list[j-1].id-o.id)>0)j--;
    list.splice(j,0,o);
    if(!r.own.has(o.owner))r.own.set(o.owner,[]);
    r.own.get(o.owner).push(o);
    expect(r,o);
    if(!hero(o.owner))r.count++
  }
  function expect(r,o){
    const key=Math.ceil(endOf(o)/STEP);
    if(!r.ends.has(key))r.ends.set(key,[]);
    r.ends.get(key).push(o)
  }
  function unshelve(r,o){
    for(const list of [r.goods.get(o.mat),r.own.get(o.owner)]){
      const j=list?.indexOf(o)??-1;
      if(j>=0)list.splice(j,1)
    }
    if(!hero(o.owner))r.count--
  }
  const ownLots=(r,i)=>r.own.get(i)||[];
  // 本人领先的竞拍算已经在路上的货，不重复买。
  const incoming=(r,i,id)=>(r.goods.get(id)||[]).reduce((n,o)=>n+(o.leader===i?o.qty:0),0);

  // 界面直接从 khEco.read(ch).market 读货架。完整货架只放在内存里，存盘时每个角色只写自己的单和旧凭据。
  const isPersonal=o=>!o.shared||!o.seller||!!o.hold;
  function showShelf(m,rows){
    Object.defineProperty(rows,'toJSON',{value(){return this.filter(isPersonal)},enumerable:false});
    m.orders=rows
  }
