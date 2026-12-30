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
    return map(w)&&Object.keys(w).length===7&&int(w.at,maxTime)&&int(w.seq,Number.MAX_SAFE_INTEGER)&&
      int(w.bag,4)&&table(w.xp,(k,v)=>jobsList.includes(k)&&int(v,limit,1))&&
      table(w.stock,(k,v)=>recipes[k]&&int(v,stockLimit,1))&&
      table(w.orders,(k,v)=>jobsList.includes(k)&&int(v,day(w.at)))&&
      table(w.buffs,(k,v)=>{
        if(!map(v)||Object.keys(v).length!==2||typeof v.id!=='string'||!int(v.start,w.at))return false;
        const r=recipes[v.id];
        return r&&r.slot===k&&r.minutes>0&&v.start+r.minutes*60000>w.at&&v.start+r.minutes*60000<=maxTime
      })
  }
  function order(job,t,at){
    const i=jobsList.indexOf(job),keys=jobs[job].items;
    const r=recipes[keys[(day(at)+i)%keys.length]+t];
    return {id:r.id,pay:Math.ceil(r.cost*1.15),day:day(at)}
  }
  const trained=(d,job)=>!!d.gather.trades?.includes(job);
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
    (r.t===1||!!d.gather.plans?.known['plan-'+r.id]);
  function available(d,r){
    const w=d.gather.work;
    if(!qualified(d,r))return 0;
    let n=stockLimit-stock(w,r.id);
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
  function act(ch,a){
    const r=typeof a?.id==='string'&&recipes[a.id];
    if(!r||!ch||ch!==CH||!int(a.seq,Number.MAX_SAFE_INTEGER))return false;
    if(a.kind==='use'?!usable(ch):khTownBusy(G))return false;
    return khEco.tx(ch,(d,wallet)=>{
      const w=d.gather.work??=empty(),at=clock(ch,w);
      if(a.seq!==w.seq||!int(at,maxTime))return false;
      for(const [slot,f] of Object.entries(w.buffs))if(f.start+recipes[f.id].minutes*60000<=at)delete w.buffs[slot];
      if(a.kind==='make'){
        const n=a.count;
        if(!int(n,99,1)||n>available(d,r))return false;
        for(const [k,c] of r.input){
          if(recipes[k]?!spend(w,k,n*c):!khEco.change(d,k,-n*c))return false
        }
        w.stock[r.id]=stock(w,r.id)+n;
        w.xp[r.job]=Math.min(limit,xp(w,r.job)+n*r.xp)
      }else if(a.kind==='deliver'){
        const quote=order(r.job,r.t,at);
        if(!trained(d,r.job)||quote.id!==r.id||a.day!==quote.day||w.orders[r.job]===quote.day||!spend(w,r.id,1))return false;
        w.orders[r.job]=quote.day;
        wallet.gold+=quote.pay
      }else if(a.kind==='use'){
        if(!spend(w,r.id,1))return false;
        if(r.key==='pack'){
          if(w.bag>=r.t)return false;
          w.bag=r.t
        }else{
          if(at>khEco.now()+60000||w.buffs[r.slot]&&a.replace!==w.buffs[r.slot].id)return false;
          w.buffs[r.slot]={id:r.id,start:at}
        }
      }else return false;
      w.at=at;w.seq++;
      return true
    })
  }
