  const stockMax=9999;
  const empty=()=>({stock:{},known:{},bought:{},done:{}});
  const dict=v=>!!v&&typeof v==='object'&&!Array.isArray(v)&&
    (!Object.getPrototypeOf(v)||Object.getPrototypeOf(Object.getPrototypeOf(v))===null);
  const table=(v,test)=>dict(v)&&Object.entries(v).every(([id,n])=>validId(id)&&test(catalog[id],n));
  const flag=(item,n)=>item.tier===2&&n===1;
  function valid(p,w){
    return dict(p)&&Object.keys(p).length===4&&
      table(p.stock,(_,n)=>Number.isSafeInteger(n)&&n>0&&n<=stockMax)&&
      table(p.known,(item,n)=>n===1&&(w?.xp?.[item.job]||0)>=craft.recipes[item.recipe].need)&&
      table(p.bought,flag)&&table(p.done,flag)
  }
  function count(d,id){
    return validId(id)?d?.gather?.plans?.stock?.[id]||0:0
  }
  // 领取方先把本次凭据移出队列，再与背包、装备一起提交。其他待领项仍要留位。
  function pending(ch,id){
    if(!validId(id))return 0;
    let due=0;
    for(const queue of [ch?.khCorpses?.rows,ch?.khLoot]){
      if(Array.isArray(queue))for(const row of queue)if(row?.plan===id)due++
    }
    return due
  }
  function change(d,id,n,ch=CH){
    if(!validId(id)||!Number.isSafeInteger(n)||!n||!d?.gather)return false;
    const sum=count(d,id)+n;
    if(sum<0||sum>stockMax||n>0&&sum+pending(ch,id)>stockMax)return false;
    const p=d.gather.plans??=empty();
    if(sum)p.stock[id]=sum;
    else delete p.stock[id];
    return true
  }
  function reason(ch,d,item){
    const b=d.gather,job=craft.jobs[item.job],r=craft.recipes[item.recipe];
    if(b.plans?.known[item.id])return '已学会此配方';
    if(!b.trades?.includes(item.job))return '需先拜师学习'+job.name;
    if((b.work?.xp?.[item.job]||0)<r.need)return '需'+job.name+'熟练度 '+r.need;
    if(!count(d,item.id))return '还缺 1 张图纸';
    if(ch!==CH||!ch)return '请切回当前角色';
    if(G&&!khTownField(G)){
      if(!['field','dungeon'].includes(G.kind)||G.state!=='play'||!G.player?.alive||G.player.combat||
        G.pine?.voyage||G.pine?.loadingHollow||(G.pine?G.pine.fight?.battle?.():khGearLocked(ch)))return '脱战后再学习'
    }else if(khTownBusy(G))return '脱战后再学习';
    return ''
  }
  function inspect(ch,id){
    if(!ch||!validId(id))return null;
    const d=khEco.read(ch),p=d.gather.plans,item=catalog[id],learnReason=reason(ch,d,item);
    return {planId:id,planCount:count(d,id),learnedPlan:!!p?.known[id],canLearn:!learnReason,learnReason,
      source:item.source,bought:!!p?.bought[id],done:!!p?.done[id]}
  }
  function learn(ch,id){
    if(!validId(id))return false;
    return khEco.tx(ch,d=>{
      if(reason(ch,d,catalog[id])||!change(d,id,-1,ch)||!craft.consumed(ch,d,id,1))return false;
      d.gather.plans.known[id]=1;
      d.gather.work.seq++;
      return true
    })
  }
  // 每个角色每张中级图纸可从导师购买一次、做一次职业任务。转行与换城均不刷新。
  function obtain(ch,id,kind){
    const item=validId(id)&&catalog[id];
    if(!item?.quest||!['buy','quest'].includes(kind))return false;
    const mentors=khEco.get('profession'),n=mentors.find(item.job);
    if(!mentors.nearby(n,G))return false;
    return khEco.tx(ch,(d,wallet)=>{
      const b=d.gather,field=kind==='buy'?'bought':'done',q=item.quest;
      if(item.legacy&&!craft.priorTrades(b).includes(item.job))return false;
      if(!b.trades?.includes(item.job)||b.plans?.[field][id])return false;
      if(kind==='buy'){
        if(wallet.gold<item.price)return false;
        wallet.gold-=item.price
      }else if(craft.freeStock(ch,d,q.item)<q.qty||!craft.changeStock(d,q.item,-q.qty))return false;
      if(!change(d,id,1))return false;
      b.plans[field][id]=1;
      return true
    })
  }
