  // 按出勤窗口撮合真实余货。历史单在本期结束前全部成交或退回，不占用玩家单号。
  function postTime(r){
    let n=r.R()*r.spans.reduce((sum,[s,e])=>sum+e-s,0);
    for(const [s,e] of r.spans){
      if(n<=e-s)return s+n;
      n-=e-s
    }
    return r.spans.at(-1)[0]
  }
  function gearExchange(b,w,crew,chars,stamp,report){
    if(!gearService()||!crew.length)return;
    const book={people:b.people,at:stamp,gearSales:b.gearSales,seq:0,orders:[],tax:0,turn:0,volume:0};
    const x={b:book,w,chars,now:stamp,events:[]};
    const R=socR(b.seed,b.tick,19003),count=new Map(),posted=[];
    const selling=new Set(b.orders.filter(o=>o.gear).map(o=>o.owner));
    for(const {r:s} of crew.map(r=>({r,key:R()})).sort((a,c)=>a.key-c.key)){
      const {p}=s;
      if(!p.pieces.length||p.pieces.length>5||selling.has(s.i)||!s.spans.length)continue;
      const time=postTime(s),segment=Math.floor(time*2);
      if((count.get(segment)||0)>=6)continue;
      count.set(segment,(count.get(segment)||0)+1);
      const at=Math.floor(stamp-PERIOD+time*3600000);
      let j=0;
      for(let k=1;k<p.pieces.length;k++)if(p.pieces[k].q>p.pieces[j].q)j=k;
      const gear=p.pieces.splice(j,1)[0],worth=piecePrice(gear,book);
      const ask=bounded(Math.ceil(worth*(1.15+.5*R())),1,MAX_PRICE);
      const o=startOrder(x,s.i,0,at,gearKey,1,ask,ask,gear);
      s.ownOnMarket=gear.id;
      posted.push({o,s,time,worth,seen:new Set()})
    }
    const visitors=crew.filter(r=>{
      const {lv,p}=r,gap=khGuildIl(r.eq)<(lv===40?46:lv+1);
      return p.gold>p.reserve&&r.R()<bounded((gap?.52:.25)+[.07,0,.04,.02,.19][p.role]+.03*r.pref.style,.05,.91)
    });
    const rounds=[];
    for(const lot of posted)for(const minute of [3,13,26]){
      const t=lot.time+minute/60;
      if(t<6)rounds.push({lot,t,minute})
    }
    for(const {lot,t,minute} of rounds.sort((a,c)=>a.t-c.t)){
      if(lot.sold)continue;
      const {o,s,seen,worth}=lot,gear=o.gear,it=ITEM[gear.id];
      const from=Math.floor(R()*visitors.length);
      for(let k=0;k<visitors.length;k++){
        const r=visitors[(k+from)%visitors.length],{p,z,lv}=r;
        if(s===r||seen.has(r.i)||!presentAt(r,t,0)||p.pieces.length>=6||it.il>lv+8||
            p.gold-p.reserve<o.buy||!mayEquip({cls:z.c,lv},it))continue;
        seen.add(r.i);
        if(r.ownOnMarket===it.id||p.pieces.some(g=>g.id===it.id)||!betterSlot(r,it,gear.roll))continue;
        const offer=offerGear(z,p,gear,worth,b.seed,lv);
        if(!offer||offer.cap<o.buy||settle(x,o,o.from+minute*60000,r.i,true))continue;
        bindPurchase(p,gear,offer.slot);
        if(offer.lasting)p.fresh=gear.uid;
        lot.sold=true;s.ownOnMarket=null;break
      }
    }
    for(const {o,sold} of posted)if(!sold&&settle(x,o,Math.min(stamp,o.from+LIFE)))throw Error('寄售装备退回失败');
    report.tax+=book.tax;report.turn+=book.turn;report.trades+=book.volume
  }
