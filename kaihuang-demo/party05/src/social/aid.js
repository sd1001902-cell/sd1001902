// 市场独占居民资产。受助数量附在原有库存，同档只记事件，无额外背包和钱包。
// 早于经济核心展开，装配和读档校验由核心统一调用。
const khAid=(()=>{
  const hour=3600000,cap=48,limit=8640000000000000;
  // 本地试用。物品与团队服务分开计时，换人、换好友、过零点均不重置。
  const wait={item:24*hour,team:6*hour,peer:6*hour},maxGift=1,maxGold=20;
  const goods=['heal1','dry1','wake2'],services=['banquet4','pot4'];
  const dict=x=>!!x&&typeof x==='object'&&!Array.isArray(x)&&
    (!Object.getPrototypeOf(x)||Object.getPrototypeOf(Object.getPrototypeOf(x))===null);
  const integer=(v,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
  const own=(o,k)=>!!o&&typeof k==='string'&&Object.hasOwn(o,k);
  function count(d,id){
    if(own(khEco.catalog,id))return d?.mats?.[id]??0;
    if(own(khEco.get('craft')?.recipes,id))return d?.gather?.work?.stock?.[id]??0;
    const plans=khEco.get('plans');
    return own(plans?.catalog,id)?plans.count(d,id):0
  }
  function restricted(ch,id,d=ch?.khEco){
    return own(d?.aidBound,id)?d.aidBound[id]:0
  }
  function validChar(ch){
    const d=ch?.khEco,b=d?.aidBound;
    if(b===undefined)return true;
    if(!dict(b)||!Object.keys(b).length)return false;
    return Object.entries(b).every(([id,n])=>{
      const stock=count(d,id);
      return integer(stock,1,999999)&&integer(n,1,stock)
    })
  }
  // 使用方在同一草稿扣货后调用一次。寄售、划转、委托交货不走这个入口。
  function consume(ch,id,qty,d){
    if(!ch||!dict(d)||typeof id!=='string'||!integer(qty,1))return false;
    const b=d.aidBound;
    if(!own(b,id))return true;
    if(!integer(b[id],1))return false;
    const left=Math.max(0,b[id]-qty);
    if(left>count(d,id))return false;
    if(left)b[id]=left;
    else{
      delete b[id];
      if(!Object.keys(b).length)delete d.aidBound
    }
    return true
  }
  // 允许删角后保留旧求助记录。事件按时间递增，数量上限足以覆盖所有冷却。
  function validWorld(save){
    const h=save?.khAid;
    if(h===undefined)return true;
    if(!dict(h)||h.v!==1||Object.keys(h).length!==3||!integer(h.seq,1)||!Array.isArray(h.rows)||
       h.rows.length!==Math.min(cap,h.seq))return false;
    const person=i=>integer(i,0,511)&&save.soc?.P?.[i]?.i===i;
    let last=0;
    const times={};
    for(const r of h.rows){
      if(!dict(r)||Object.keys(r).length!==7||!own(wait,r.k)||!integer(r.t,last,limit)||!person(r.i)||
         !integer(r.n,1)||typeof r.ch!=='string'||r.t-(times[r.k]??-Infinity)<wait[r.k])return false;
      if(r.k==='peer'){
        if(r.ch!==''||!person(r.j)||r.j===r.i||
           !(r.id==='gold'?r.n<=maxGold:goods.includes(r.id)&&r.n===1))return false
      }else if(r.j!==null||!r.ch||r.ch.length>128||
         !(r.k==='item'?goods.includes(r.id)&&r.n===maxGift:services.includes(r.id)&&r.n===1))return false;
      last=times[r.k]=r.t
    }
    return true
  }
  const rows=()=>SAVE.khAid?.rows||[];
  function remaining(k,t){
    const log=rows(),last=log.at(-1)?.t||0;
    if(t<last)return last-t+wait[k];
    for(let i=log.length-1;i>=0;i--)if(log[i].k===k)return Math.max(0,log[i].t+wait[k]-t);
    return 0
  }
  function duration(ms){
    const min=Math.ceil(ms/60000),h=Math.floor(min/60);
    return (h?h+' 小时':'')+(min%60?(h?' ':'')+min%60+' 分钟':'')
  }
  const market=()=>khEco.get('market');
  function ledger(i){
    const m=market();
    if(!m?.resident||!m.adjustResident)return null;
    const a=m.resident(i,SAVE);
    return a?.i===i?a:null
  }
  // 市场以复制替换的方式写草稿。历史、收支、玩家库存只共用一次写盘。
  let busy=false;
  function commit(ch,event,change,apply){
    const save=SAVE,m=market(),prior=save.khMarket,prev=save.khAid;
    if(busy||!prior||!m?.adjustResident||ch!==CH||!ch||!save.chars.includes(ch)||
       !validChar(ch)||!validWorld(save)||remaining(event.k,event.t))return false;
    const draft={...save,khAid:{v:1,seq:(prev?.seq||0)+1,rows:[...rows().slice(1-cap),event]}};
    if(!validWorld(draft))return false;
    busy=true;
    let ok=false,staged=false;
    try{
      if(!change(m,draft)||draft.khMarket===prior)return false;
      ok=khEco.tx(ch,d=>{
        if(save!==SAVE||CH!==ch||save.khMarket!==prior||save.khAid!==prev||
           !apply(d)||!validChar({khEco:d}))return false;
        staged=true;save.khMarket=draft.khMarket;save.khAid=draft.khAid;
        return true
      });
      return ok
    }catch{return false}
    finally{
      if(staged&&!ok){
        save.khMarket=prior;
        if(prev===undefined)delete save.khAid;else save.khAid=prev
      }
      busy=false
    }
  }
  const willing=p=>khRelTraits(p).slice(0,2).some(k=>['义气','热心','佛系'].includes(k));
  const reserve=a=>Number.isFinite(a.reserve)?Math.max(0,a.reserve):0;
  const spare=(a,id)=>a?.stock?.[id]||0;
  const ready=(ch,p)=>ch&&ch===CH&&ch.id&&p&&SAVE.soc?.P[p.i]===p&&p.f===ch.fac&&p.n!==ch.name;
  function contact(ch,p){
    return !!(ready(ch,p)&&!G&&ch.khPals?.includes(p.i)&&socOnline(SAVE.soc,p,socNow()))
  }
  function offer(ch,p){
    const denied=reason=>({reason,items:[]});
    if(!contact(ch,p))return denied('等好友上线再约吧。');
    const t=khEco.now(),left=remaining('item',t);
    if(left)return denied('这个存档领过补给，还需 '+duration(left)+'。');
    const {rank,r}=khRelProfile(p,ch);
    if(!r||r.trust<40||rank<(willing(p)?2:3))return denied('先一起打几次本，熟悉以后再问问吧。');
    const a=ledger(p.i);
    if(!a)return denied('集市还在清点物资，请稍后再来。');
    if(a.gold<reserve(a))return denied('我这阵子也缺钱，得给自己留点补给。');
    const items=goods.filter(id=>spare(a,id)>maxGift&&count(ch.khEco,id)<9999);
    return items.length?{items,reason:''}:denied('眼下没有多余的补给，或者你的背包已经满了。')
  }
  function request(ch,p,id){
    if(!goods.includes(id)||!offer(ch,p).items.includes(id))return false;
    const n=maxGift,event={k:'item',i:p.i,j:null,ch:ch.id,id,n,t:khEco.now()};
    return commit(ch,event,(m,s)=>m.adjustResident(s,p.i,{stock:{[id]:-n}}),d=>{
      if(!khEco.get('craft').changeStock(d,id,n))return false;
      (d.aidBound??={})[id]=(d.aidBound[id]||0)+n;
      return true
    })
  }
/* @include social/aid/peers.js */
/* @include social/aid/team.js */
/* @include social/aid/route.js */
  function tick(W){
    if(W!==SAVE.soc||!CH||busy)return;
    if(outing)guide(W);
    // 市场分帧补算时不让后台互赠替换账本。等下一次空闲再检查，保留玩家主动操作。
    if((!G||khTownField(G)&&!khTownBusy(G))&&SAVE.khMarket){
      const m=market();
      if(m?.resident&&!m.preparing?.())neighbors(W)
    }
  }
  return Object.freeze({validChar,validWorld,restricted,consume,offer,request,team,serve,arrange,guiding,tick})
})();
