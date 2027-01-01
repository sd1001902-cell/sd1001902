  // 只用于开市报价。配方核算、旧物与委托仍用原成本，导师授图价保持不变。
  // 每行依次为制品单价、中级及以上图纸单价。维修工具增加用料后，图纸沿用原单价。
  const openings={
    rivet1:[4],hoop2:[9,45],dew1:[5],oil2:[13,45],cord1:[4],
    strap2:[10,50],haft1:[5],frame2:[10,50],fat1:[5],glue2:[12,45],
    edge1:[5],spike2:[28,35],pick3:[42,130],hook3:[15,70],wax3:[34,750],
    bolt4:[75,1300],guard4:[165,1550],sun4:[125,1700],heal1:[5],wake2:[13,35],
    light3:[46,140],calm3:[64,420],case3:[2600,5200],dawn4:[90,2700],aid4:[135,950],
    pot4:[210,2400],glove1:[10],pad2:[31,50],pouch3:[40,80],satchel3:[4800,9600],
    wrap3:[32,120],scale4:[140,1000],membrane4:[60,1600],drum4:[6800,13600],torch1:[6],
    basket2:[31,40],wheel3:[45,200],bench3:[1800,3600],peg3:[20,200],compass4:[140,450],
    pole4:[155,500],brazier4:[165,1100],dry1:[4],sashimi2:[18,40],roast3:[74,440],
    steam3:[80,550],box3:[2200,4400],cold4:[90,2150],soup4:[210,2650],banquet4:[230,4900],
    repairkit3:[150,1140],repairbot4:[900,3355]
  };
  for(const r of modern){
    const [price,plan]=openings[r.id];
    r.marketPrice=price;
    if(r.t>1)r.planPrice=plan;
    r.workFee=r.slot==='常备'||r.id==='satchel3'?price/2:0
  }
