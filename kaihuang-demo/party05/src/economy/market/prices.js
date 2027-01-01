  // 经济核准价按商品编号绑定。旧货不重估，r.cost 仍给工匠委托和原料成本使用。
  const opening=Object.freeze({
    'mine1':2,'mine2':5,'mine3':11,'mine4':32,'herb1':3,
    'herb2':6,'herb3':14,'herb4':40,'skin1':2,'skin2':6,
    'skin3':9,'skin4':28,'wood1':2,'wood2':6,'wood3':10,
    'wood4':32,'fish1':3,'fish2':7,'fish3':16,'fish4':40,
    'rivet1':4,'hoop2':9,'dew1':5,'oil2':13,'cord1':4,
    'strap2':10,'haft1':5,'frame2':10,'fat1':5,'glue2':12,
    'edge1':5,'spike2':28,'pick3':42,'hook3':15,'wax3':34,
    'bolt4':75,'guard4':165,'sun4':125,'heal1':5,'wake2':13,
    'light3':46,'calm3':64,'case3':2600,'dawn4':90,'aid4':135,
    'pot4':210,'glove1':10,'pad2':31,'pouch3':40,'satchel3':4800,
    'wrap3':32,'scale4':140,'membrane4':60,'drum4':6800,'torch1':6,
    'basket2':31,'wheel3':45,'bench3':1800,'peg3':20,'compass4':140,
    'pole4':155,'brazier4':165,'dry1':4,'sashimi2':18,'roast3':74,
    'steam3':80,'box3':2200,'cold4':90,'soup4':210,'banquet4':230,
    'plan-hoop2':45,'plan-oil2':45,'plan-strap2':50,'plan-frame2':50,'plan-glue2':45,
    'plan-spike2':35,'plan-pick3':130,'plan-hook3':70,'plan-wax3':750,'plan-bolt4':1300,
    'plan-guard4':1550,'plan-sun4':1700,'plan-wake2':35,'plan-light3':140,'plan-calm3':420,
    'plan-case3':5200,'plan-dawn4':2700,'plan-aid4':950,'plan-pot4':2400,'plan-pad2':50,
    'plan-pouch3':80,'plan-satchel3':9600,'plan-wrap3':120,'plan-scale4':1000,'plan-membrane4':1600,
    'plan-drum4':13600,'plan-basket2':40,'plan-wheel3':200,'plan-bench3':3600,'plan-peg3':200,
    'plan-compass4':450,'plan-pole4':500,'plan-brazier4':1100,'plan-sashimi2':40,'plan-roast3':440,
    'plan-steam3':550,'plan-box3':4400,'plan-cold4':2150,'plan-soup4':2650,'plan-banquet4':4900
  });
  function base(id){return goods[id]?.marketPrice||goods[id]?.price||0}
  function reference(id,book=SAVE?.khMarket){
    return good(id)?book?.prices?.[id]||base(id):0
  }
  // 所有成交只在卖方扣一次，旧单及其日志使用原费率。
  const fee=(amount,row)=>amount>0?Math.min(amount-1,Math.ceil(amount/(row&&!row.shared&&row.tax!==10?20:10))):0;
  const median=series=>{
    series.sort((a,b)=>a-b);
    const m=series.length>>1;
    return series.length%2?series[m]:(series[m-1]+series[m])/2
  };
  const bounded=(n,lo,hi)=>Math.max(lo,Math.min(n,hi));
  const PERIOD=STEP*24;
  // 只记已交割的独立成交，每个品种限制样本。重复买卖对合并，单人反复交易不能独自定价。
  function fill(b,mat,value,qty,buyer,seller,stamp){
    const item=goods[mat];
    if(!item||item.legacy)return;
    const hist=b.sales[mat]??=[];
    hist.push([stamp,buyer,seller,value/qty]);
    if(hist.length>48)hist.shift()
  }
  function reprice(b,stamp,pressure,costs){
    for(const [id,hist] of Object.entries(b.sales)){
      const item=goods[id],plan=isPlan(item),min=plan?3:6;
      const rows=hist.filter(x=>stamp-x[0]<(plan?28:4)*PERIOD);
      if(!rows.length){delete b.sales[id];continue}
      b.sales[id]=rows;
      const bids=new Set(),asks=new Set(),pairs=new Map();
      for(const [,x,y,v] of rows){
        bids.add(x);asks.add(y);
        const k=x+':'+y;
        if(!pairs.has(k))pairs.set(k,[]);
        pairs.get(k).push(v)
      }
      if(pairs.size<min||bids.size<3||asks.size<3)continue;
      const ref=median(Array.from(pairs.values(),median)),prev=reference(id,b);
      const raw=item.kind==='raw',part=item.kind==='part';
      const limit=plan?.25:raw?.06:.15;
      // 工匠按实时原料和批产分摊估算补货成本。只影响估值，不能限制真人报价。
      const extra=fixedTools.has(id)?base(id)/2:0;
      const replacement=costs.has(id)?(costs.get(id)/item.out+extra)/.9:base(id);
      const estimate=plan?.15*base(id)+.85*ref:raw?.55*base(id)+.45*ref:
        part?.2*base(id)+.45*replacement+.35*ref:.25*base(id)+.25*replacement+.5*ref;
      const [want,offer]=pressure.get(id)||[0,0];
      const adjustment=bounded(((5+want)/(5+offer))**.12,.87,1.16);
      const next=bounded(estimate*adjustment,prev*(1-limit),prev*(1+limit));
      b.prices[id]=bounded(Math.round(next*100)/100,1,MAX_PRICE-1)
    }
  }
