// 生活工坊。原料沿用采集与拍卖账本，成品、委托和使用记录随本角色一同写盘。
function khCraftBonus(g,u,k){
  return typeof CH!=='undefined'&&g===G&&(CH?.khEco?.gather?.work||u?.khMeal)?khEco.get('craft').bonus(g,u,k):0
}
function khCraftTrigger(g,u,id){
  return typeof CH!=='undefined'&&g===G&&(u?.khMeal||CH?.khEco?.gather?.work)&&khEco.get('craft').consume(g,u,id)
}
function khCraftTick(g,u,dt){
  if(typeof CH==='undefined'||g!==G||!CH?.khEco?.gather?.work)return;
  u.khCraftStill=u.moving?0:Math.min(3,(u.khCraftStill||0)+dt);
  khEco.get('craft').tick(g,u,dt)
}
// 队友喝红药、吃饭、敲鼓。每拍由 tick.js 叫一次，见 craft50/crew.js。
function khCrewCare(g,dt){khEco.get('craft').crewTick(g,dt)}
khEco.add('craft',(()=>{
  const grades=['初级','中级','高级','特级'],limit=200;
  const jobs={
    forge:{name:'锻造',raw:['mine','wood'],need:[0,25,75,150],buyer:'守关军士'},
    alchemy:{name:'炼金',raw:['herb','fish'],need:[0,30,80,160],buyer:'行医药师'},
    leather:{name:'制皮',raw:['skin','herb'],need:[0,20,60,120],buyer:'驿站马倌'},
    joinery:{name:'木工',raw:['wood','mine'],need:[0,25,70,140],buyer:'营造匠人'},
    cook:{name:'烹饪',raw:['fish','herb'],need:[0,35,90,175],buyer:'随军伙夫'}
  };
  const jobsList=Object.keys(jobs),recipes=Object.create(null);
  // 主料、副料均取当前品阶。零件是其他工种的独立成品，无循环依赖。
  function product(job,key,name,a,b,part,slot,minutes,stats){
    for(let t=1;t<=4;t++){
      const {raw,need}=jobs[job],id=key+t;
      const input=[[raw[0]+t,a+t-1],[raw[1]+t,b+Math.floor((t-1)/2)]];
      if(part){input.push([part+t,1]);recipes[part+t].usedBy=id}
      const cost=input.reduce((s,[k,n])=>s+n*(khEco.catalog[k]?.price??recipes[k].cost),0);
      const effect=stats(t);
      recipes[id]={id,job,key,name,t,input,need:need[t-1],xp:part?3:a>=3?2:1,cost,slot,minutes,effect}
    }
  }
  product('forge','stone','磨刀石',2,1,'','兵刃',15,t=>({power:1+t}));
  product('forge','plate','护甲片',3,1,'','护具',20,t=>({guard:1+t}));
  product('alchemy','tonic','药剂',2,1,'','药力',12,t=>({power:t}));
  product('alchemy','flask','合剂',4,2,'','药力',30,t=>({power:t,guard:t}));
  product('leather','patch','护甲补片',2,1,'','护具',20,t=>({guard:t,regen:1}));
  product('joinery','grip','武器柄',2,1,'','兵刃',20,t=>({power:t,guard:1}));
  product('joinery','tool','工具',3,2,'','工具',20,t=>({speed:5+t*5}));
  product('cook','ration','恢复食物',1,1,'','餐食',10,t=>({regen:t+1}));
  product('cook','dish','增益料理',2,2,'','餐食',15,t=>({power:t}));
  product('forge','fitting','武器配件',4,2,'grip','兵刃',30,t=>({power:t+2}));
  product('alchemy','draught','战斗药水',3,1,'ration','爆发',1,t=>({power:4+t}));
  product('leather','pack','皮革背包',5,2,'tool','背包',0,t=>({space:t*2}));
  product('leather','tack','马具',4,1,'plate','马具',30,t=>({ride:2*t+2}));
  product('joinery','camp','营地用品',4,2,'patch','营地',20,t=>({rest:t+1}));
  product('cook','feast','团队宴席',4,3,'tonic','餐食',20,t=>({party:t}));
/* @include economy/craft50/catalog.js */
/* @include economy/craft50/prices.js */
  const all=Object.values(recipes);
  for(const job of jobsList)jobs[job].items=atTier(job,1,true).map(r=>r.key);
  // 旧配方按原职业传承，不因新拜师赠送旧配方。图纸、成品和挂单始终可按原编号查询。
  const priorTrades=b=>b.oldTrades??jobsList.filter(j=>b.trades?.includes(j)||b.work?.xp?.[j]);
  const inherited=(b,r)=>r.t===1?priorTrades(b).includes(r.job):!!b.plans?.known['plan-'+r.id];
  function list(ch){
    const b=khEco.read(ch).gather;
    return modern.concat(legacy.filter(r=>inherited(b,r)||b.work?.stock[r.id]||b.plans?.stock['plan-'+r.id]))
  }
  const tier=(job,xp)=>jobs[job].need.filter(v=>xp>=v).length;
  const label=r=>grades[r.t-1]+r.name;
  const read=ch=>ch?.khEco?.gather?.work;
  const xp=(w,k)=>w?.xp[k]||0;
  const stock=(w,k)=>w?.stock[k]||0;
/* @include economy/craft/ledger.js */
/* @include economy/craft50/kit.js */
/* @include economy/craft50/runtime.js */
/* @include economy/craft50/crew.js */
/* @include economy/craft/effects.js */
/* @include economy/craft/icons.js */
/* @include economy/craft/panel.js */
  // 共享制品编号。拍卖行不另建一份物品库存。
  khEco.get('market')?.addCraft?.(all.map(r=>({
    id:r.id,name:label(r),tier:r.t,price:r.cost,...(!r.legacy?{marketPrice:r.marketPrice}:{}),skill:r.job,job:jobs[r.job].name,legacy:r.legacy,out:r.out,part:r.part||!!r.usedBy,
    detail:describe(r)+(r.charges?' · '+period(r):'')+(r.usedBy?' · 可制'+recipes[r.usedBy].name:''),icon:()=>icon(r)
  })));
  // 背包和工坊共用同一份资格、材料、库存和使用规则。查询不补档。
  function inspect(ch,id){
    const r=typeof id==='string'&&recipes[id];
    if(!ch||!r)return null;
    const d=khEco.read(ch),w=d.gather.work,skill=xp(w,r.job),learned=trained(d,r.job);
    const input=r.input.map(([k,need])=>{
      const have=recipes[k]?stock(w,k):d.mats[k]||0;
      return {id:k,need,have,missing:Math.max(0,need-have)}
    });
    const count=stock(w,id),at=clock(ch,w),current=w?.buffs[r.slot],max=Math.min(canMakeHere(ch,r)?batchLimit(ch):0,available(d,r,ch.gold));
    const why=useReason(ch,w,r,at),canUse=!why;
    const plan=r.t===1?{planId:null,planCount:0,learnedPlan:learned&&(!r.legacy||inherited(d.gather,r)),canLearn:false,
      learnReason:r.legacy&&!inherited(d.gather,r)?'此旧配方仅原学徒保留':learned?'已由导师传授':'拜师后由导师传授',source:'导师亲授'}:khEco.get('plans').inspect(ch,'plan-'+id);
    return {id,name:label(r),job:r.job,learned,xp:skill,need:r.need,unlocked:qualified(d,r),...plan,
      input,count,max,repairMode:r.repairMode,workFee:r.workFee||0,marketPrice:r.marketPrice??r.cost,canMake:!!(max&&canMakeHere(ch,r)),canUse,seq:w?.seq||0,
      ...kitInfo(ch,r,w,at),period:period(r),part:r.part,out:r.out,legacy:r.legacy,useReason:why,
      replace:left(current,at)?current.id:null,description:describe(r),minutes:r.minutes,slot:r.slot}
  }
  return {valid,open,act,bonus,recipes,jobs,order,grades,changeStock,canShare,prepareShare,serve,freeStock,consumed,inspect,limit,atTier,list,modern,priorTrades,icon,paint,badges,camped,crewTick,mealOf,beat,drumWhy,drumWait,drumSkins,hasKit,configure,consume,tick,toolBonus,harvestExtra}
})());
/* @include economy/plans.js */
