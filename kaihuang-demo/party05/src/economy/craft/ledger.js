  const maxTime=8640000000000000,dayMs=86400000,stockLimit=9999;
  const int=(n,max,min=0)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
  const map=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&
    (!Object.getPrototypeOf(v)||Object.getPrototypeOf(Object.getPrototypeOf(v))===null);
  const table=(v,test)=>map(v)&&Object.entries(v).every(([k,n])=>test(k,n));
  const empty=()=>({xp:{},stock:{},buffs:{},orders:{},bag:0,seq:0,at:0});
  // 单日每个工种只有一个收货名额，交付任一阶即完成。全角色各自记账。
  const day=t=>Math.floor((t+8*3600000)/dayMs);
  const clock=(ch,w)=>Math.max(khEco.now(),w?.at||0,ch?.khEco?.gather?.at||0,ch?.khEco?.market?.at||0);
  function valid(w){
    return map(w)&&Object.keys(w).length===('kit' in w?8:7)&&(!('kit' in w)||validKit(w.kit,w.at))&&int(w.at,maxTime)&&int(w.seq,Number.MAX_SAFE_INTEGER)&&
      int(w.bag,4)&&table(w.xp,(k,v)=>jobsList.includes(k)&&int(v,limit,1))&&
      table(w.stock,(k,v)=>recipes[k]&&int(v,stockLimit,1))&&
      table(w.orders,(k,v)=>jobsList.includes(k)&&int(v,day(w.at)))&&
      table(w.buffs,(slot,f)=>validBuff(f,slot,w.at))
  }
  // 大件（背包、战鼓、药匣、食盒、工台）和维修工具不收：委托只给材料钱，收走一个亏几千金。
  const keepOut=['维修','常备','背包'];
  function order(job,t,at){
    const i=jobsList.indexOf(job),rows=atTier(job,t).filter(r=>!keepOut.includes(r.slot));
    const r=rows[(day(at)+i)%rows.length];
    return {id:r.id,pay:Math.ceil(r.cost*1.15),day:day(at)}
  }
  const trained=(d,job)=>!!d.gather.trades?.includes(job);
  // 第四参数可传收货人。制品无待领队列，只读写其经济草稿，图纸由 plans.change 单独预留。
  function changeStock(d,id,n){
    if(!recipes[id]||!Number.isSafeInteger(n)||!n)return false;
    const w=d.gather.work,sum=stock(w,id)+n;
    if(!int(sum,stockLimit))return false;
    const book=d.gather.work??=empty();
    if(sum)book.stock[id]=sum;else delete book.stock[id];
    book.seq++;
    return true
  }
  const qualified=(d,r)=>trained(d,r.job)&&xp(d.gather.work,r.job)>=r.need&&
    (r.legacy?inherited(d.gather,r):r.t===1||!!d.gather.plans?.known['plan-'+r.id]);
  // 只有实际消耗才冲销受助标记。上架、委托与划转只取可自由支配的数量。
  function freeStock(ch,d,id){
    const held=stock(d.gather.work,id),locked=khEco.get('aid')?.restricted?.(ch,id,d)??d.aidBound?.[id]??0;
    return int(locked,held)?held-locked:0
  }
  function consumed(ch,d,id,n){
    const aid=khEco.get('aid');
    return aid?aid.consume?.(ch,id,n,d)===true:!d.aidBound?.[id]
  }
  const workFee=r=>(r.workFee||0)*r.out;
  function available(d,r,gold){
    const w=d.gather.work;
    if(!qualified(d,r))return 0;
    let n=Math.floor((stockLimit-stock(w,r.id))/r.out);
    if(workFee(r))n=Math.min(n,int(gold,Number.MAX_SAFE_INTEGER)?Math.floor(gold/workFee(r)):0);
    for(const [k,c] of r.input)n=Math.min(n,Math.floor((recipes[k]?stock(w,k):d.mats[k]||0)/c));
    return n
  }
  function spend(w,k,count){
    if(stock(w,k)<count)return false;
    w.stock[k]-=count;
    if(!w.stock[k])delete w.stock[k];
    return true
  }
  function usable(ch){
    if(ch!==CH||!ch)return false;
    if(!G||khTownField(G))return !khTownBusy(G);
    return (G.kind==='field'||G.kind==='dungeon')&&G.player?.alive&&G.state==='play'&&!G.pine?.voyage&&
      !G.pine?.loadingHollow&&!G.player.combat&&!(G.pine?G.pine.fight?.battle?.():khGearLocked(ch))
  }
  function clean(w,at){
    for(const [slot,f] of Object.entries(w.buffs))if(!left(f,at))delete w.buffs[slot];
    w.at=at
  }
  function act(ch,a){
    const r=typeof a?.id==='string'&&recipes[a.id];
    if(!r||!ch||ch!==CH||!['use','make','deliver'].includes(a.kind)||!int(a.seq,Number.MAX_SAFE_INTEGER))return false;
    // 维修服务拥有修复、付款、扣工具及受助标记的整笔事务，不能由普通使用入口预扣。
    if(a.kind==='use'&&r.repairMode)return false;
    if(a.kind==='use'?!usable(ch):a.kind==='make'?!canMakeHere(ch,r):khTownBusy(G))return false;
    const after=[],ok=khEco.tx(ch,(d,wallet)=>{
      const w=d.gather.work??=empty(),at=clock(ch,w);
      if(a.seq!==w.seq||!int(at,maxTime))return false;
      clean(w,at);
      if(a.kind==='make'){
        const n=a.count;
        if(!int(n,batchLimit(ch),1)||n>available(d,r,wallet.gold))return false;
        wallet.gold-=n*workFee(r);
        for(const [k,c] of r.input){
          if(recipes[k]?!spend(w,k,n*c):!khEco.change(d,k,-n*c))return false;
          if(!consumed(ch,d,k,n*c))return false
        }
        w.stock[r.id]=stock(w,r.id)+n*r.out;
        if(khTownBusy(G))after.push(()=>{tableSite.count-=n});
        w.xp[r.job]=Math.min(limit,xp(w,r.job)+n*r.xp)
      }else if(a.kind==='deliver'){
        const quote=order(r.job,r.t,at);
        if(!trained(d,r.job)||quote.id!==r.id||a.day!==quote.day||w.orders[r.job]===quote.day||!freeStock(ch,d,r.id)||!spend(w,r.id,1))return false;
        w.orders[r.job]=quote.day;
        wallet.gold+=quote.pay
      }else if(a.kind==='use'){
        if(!use(ch,w,r,a,at,after)||!consumed(ch,d,r.id,1))return false
      }else return false;
      w.seq++;
      return true
    });
    if(ok)for(const apply of after)apply();
    return ok
  }
