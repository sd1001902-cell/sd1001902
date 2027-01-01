  // 居民装备决策。所有资产仅在市场草稿上变化，缓存只存可重新计算的偏好和配装参照。
  const tastes=new WeakMap(),naturalSets=new WeakMap();
  const temper=[[85,93],[86,94],[92,98],[75,85],[90,97],[82,95],[78,90],[83,94],[72,86]];
  const thrift=[.4,.7,1,1.4,1.8,2],extraShare=[.03,.08,.15,.25,.4,.6];
  const restorePrice=[40,80,170,230,320];
  function taste(person,seed){
    const known=tastes.get(person);
    if(known&&known.seed===seed&&known.kind===person.p)return known;
    const R=socR(seed,person.i,8850),t=R(),kind=person.p;
    const style=t<.1?0:t<.3?1:t<.65?2:t<.85?3:t<.95?4:5;
    const [lo,hi]=temper[kind]||temper[0],ti=botTree(person.c,person.n);
    const info={seed,kind,style,ti,role:TREE[person.c]?.[ti]?.role||'dps',
      base:lo+Math.floor(R()*(hi-lo+1)),ideal:R()<.022?100:style===4?99:Math.min(98,hi+Math.floor(R()*6)),
      favorite:Math.floor(R()*5),envy:R(),risk:R()};
    tastes.set(person,info);
    return info
  }
  function purse(p){return p.gold+p.held}
  // 用可用金加担保的差值作日结。成交与实际生活开销只记一次，洗练和外部转移在发生时调整起点。
  function beginDay(p,day){
    let a=p.intent;
    if(!a){
      a=p.intent={cash:purse(p),days:[],review:day,limit:null,wait:day};
      if(p.washDay!==day)p.spent=0;
      else a.limit=p.spent;
      p.washDay=day;
    }else if(day>p.washDay){
      const gap=day-p.washDay;
      a.days.push(purse(p)-a.cash);
      for(let n=1;n<Math.min(8,gap);n++)a.days.push(0);
      if(a.days.length>7)a.days.splice(0,a.days.length-7);
      a.cash=purse(p);a.limit=null;p.washDay=day;p.spent=0
    }
    return a
  }
  function income(a){
    let total=0;
    for(const x of a.days)total+=x;
    return Math.floor(total/7)
  }
  function reviewGoal(p,person,b,w,day,raid,peers,feeling){
    const a=p.intent;
    if(day<a.review)return;
    const pref=taste(person,b.seed),net=income(a),bank=p.gold-p.reserve;
    const money=bank<0?-8:bank<5000?-5:bank<15000?-3:bank<30000?0:bank<60000?1:bank<100000?2:bank<200000?3:bank<500000?4:5;
    const trend=net< -3000?-3:net<0?-2:net<2000?0:net<5000?1:net<10000?2:3;
    const path=person.kit?.path;
    const experience=path?.heroic?3:path?.normal||path?.runs?2:person.fk?1:0;
    // 只向共同活动的伙伴看齐，不读对方的钱包，也不因陌生人装备变化抬升目标。
    let team=0;
    if(peers?.size&&pref.envy>.3)for(const group of w.life?.kin?.groups||[]){
      if(!group.ids?.includes(person.i))continue;
      for(const j of group.ids)if(peers.has(j)&&b.people[j]?.tuned){
        const pairs=Object.values(b.people[j].tuned);
        if(pairs.length)team=Math.max(team,Math.min(3,Math.floor((pairs.reduce((s,r)=>s+Math.min(...r),0)/pairs.length-pref.base)/4)))
      }
    }
    const rich=Math.round(money*(pref.kind===8?.4:pref.kind===2?1.25:1));
    const goal=bounded(pref.base+rich+trend+experience+team+(raid?1:0)+(pref.kind===7?feeling:0),65,pref.ideal);
    p.goal+=bounded(goal-p.goal,-2,2);
    a.review=day+7
  }
  function outfitValid(p,person){
    const a=p.intent;
    if(a!==undefined&&(!keys(a,['cash','days','review','limit','wait'])||!Number.isSafeInteger(a.cash)||
      !list(a.days,7)||!a.days.every(Number.isSafeInteger)||!int(a.review,-200000000,p.washDay+7)||
      !int(a.wait,-200000000,p.washDay+4)||(a.limit===null?p.spent!==0:!funds(a.limit)||a.limit<p.spent)))return false;
    if(!a&&p.spent>10000)return false;
    if(p.tuned!==undefined&&(!recordLike(p.tuned)||Object.keys(p.tuned).length>14||
      !Object.entries(p.tuned).every(([id,r])=>Object.hasOwn(ITEM,id)&&ITEM[id].q>=2&&khGearDual(ITEM[id])&&
        list(r,2)&&r.length===2&&int(r[0],60,100)&&int(r[1],60,100))))return false;
    if(p.fresh!==undefined&&(!p.worn||!Object.values(p.worn).some(v=>v.uid===p.fresh)))return false;
    if(p.worn===undefined)return true;
    if(!recordLike(p.worn))return false;
    const eq={};
    for(const [slot,v] of Object.entries(p.worn)){
      if(!v||v.bound!==true||khSlotBase(slot)!==ITEM[v.id].slot||
         person.n===p.who&&!khCanSlot({cls:person.c,lv:LV_CAP,eq},ITEM[v.id],slot))return false;
      eq[slot]=v.id
    }
    return true
  }
  const attributeKeys=['crit','haste','mastery','vers','pen'];
  function preference(pref,cls,key,points){
    const n=attributeKeys.indexOf(key);
    let weight=KH_STAT_W[cls+pref.ti]?.[n];
    if(weight===undefined)weight=n>=0?(key==='pen'&&pref.role==='heal'?.06:.5):
      key==='mana'?(pref.role==='heal'?.56:.12):key==='leech'?.33:pref.role==='tank'?.57:.14;
    // 沿用实战分段收益，偏爱只在相近属性之间起作用。
    const gain=KH_GAINS[key]||0;
    const marginal=gain?((marginals[key]??=[])[points]??=(khRatingGain(key,points+1)-khRatingGain(key,points))/gain):1;
    return weight*marginal*(n===pref.favorite?1.12:1)
  }
  function scoreFor(it,piece,pref,cls,totals){
    if(!it)return 0;
    const view=khGearView(it,null,pref.ti);
    const ch={cls,role:pref.role};
    const plain=itemScore({...view,green:{},khRolledGreen:{}},ch);
    const values=khGearGreens(view,piece);
    let score=plain;
    for(const k in values)score+=values[k]*preference(pref,cls,k,totals?.[k]||0);
    return score
  }
  function natural(person,lv){
    // 纯读居民已有个人装和世界装；不登记新身份，不以真人装备或本次借装作为永久装备。
    const last=naturalSets.get(person),kit=person.kit,week=ksWeekN(socNow());
    if(last&&last.lv===lv&&last.kit===kit?.eq&&last.path===kit?.path&&last.reserve===kit?.reserve&&last.week===week&&last.log===kit?.log?.[0])return last.eq;
    let eq=socEq(person,lv);
    if(lv===LV_CAP&&kit){
      const pref=taste(person,SAVE.soc.seed);
      eq=khCrewDress(person,{...kit,eq},pref.role,pref.ti);
      const ranks=khCrewProgress(kit);
      if(ranks.core||ranks.common){
        const u={cls:person.c,lv,race:person.r,fac:person.f,name:person.n};
        eq=khPartyChar(u,pref.ti,{...kit,eq}).eq
      }
    }
    naturalSets.set(person,{lv,path:kit?.path,reserve:kit?.reserve,kit:kit?.eq,week,log:kit?.log?.[0],eq});
    return eq
  }
  function canReplace(eq,slot,it,person,lv){
    const old=ITEM[eq[slot]];
    if(old&&old.id!==it.id&&(old.setTier||old.legend||old.khOrange||old.q===4))return false;
    return khCanSlot({cls:person.c,lv,eq},it,slot)
  }
  function wearing(p,person,eq,lv){
    if(p.out)return actualSet(p,person,lv,person.kit?.eq);
    if(!p.worn)return eq;
    const next={...eq};
    for(const slot in p.worn){
      const v=p.worn[slot],it=ITEM[v.id],other=ITEM[next[slot]];
      if(!canReplace(next,slot,it,person,lv))continue;
      if(other&&other.id!==v.id){
        const pref=taste(person,SAVE.soc.seed);
        if(scoreFor(other,{roll:p.tuned?.[other.id]},pref,person.c)>=scoreFor(it,v,pref,person.c))continue
      }
      next[slot]=v.id
    }
    return next
  }
  function dress(person,eq,lv){
    if(!person||!eq||SAVE?.soc?.P?.[person.i]!==person)return null;
    const p=SAVE.khMarket?.people?.[person.i];
    if(!p||p.who!==person.n||(!p.tuned&&!p.worn&&!p.out))return null;
    const next=p.out?actualSet(p,person,lv,eq):wearing(p,person,eq,lv),pieces={};
    for(const slot in next){
      const id=next[slot],v=p.worn?.[slot],roll=p.tuned?.[id];
      if(v&&v.id===id)pieces[slot]={...v,roll:v.roll.slice()};
      else if(roll)pieces[slot]={id,roll:roll.slice(),dur:100,wearMs:0,bound:true}
      const real=person.khWear?.[slot];
      if(real&&real.id===id)pieces[slot]={...pieces[slot],...real}
    }
    return {eq:{...next},pieces}
  }
  function fullStats(person,p,eq,pref){
    const points={};
    for(const s in eq){
      const id=eq[s];
      if(!id)continue;
      const v=p.worn?.[s],roll=v?.id===id?v.roll:p.tuned?.[id];
      const it=khGearView(ITEM[id],null,pref.ti),green=roll?khGearGreens(it,{roll}):it.green;
      for(const k in green)points[k]=(points[k]||0)+green[k]
    }
    return points
  }
  // 一口价的上限只约束本人。先保留必需支出，再比较实际穿戴提升和可替代的洗练开销。
  function offerGear(person,p,piece,worth,seed,lv){
    const it=ITEM[piece.id],pref=taste(person,seed),free=p.gold-p.reserve;
    if(free<=0||!mayEquip({cls:person.c,lv},it))return null;
    const eq=wearing(p,person,p.out?.eq||natural(person,lv),lv),totals=fullStats(person,p,eq,pref);
    const current=scoreFor(it,piece,pref,person.c,totals);
    const name=khSlotBase(it.slot);
    let best=null;
    for(const slot of name==='ring'||name==='trinket'?[name,name+'2']:[name]){
      if(!canReplace(eq,slot,it,person,lv))continue;
      const old=ITEM[eq[slot]],v=p.worn?.[slot];
      const previous=old?scoreFor(old,v?.id===old.id?v:{roll:p.tuned?.[old.id]},pref,person.c,totals):0;
      if(current<=previous+.001)continue;
      const gain=previous?(current-previous)/previous:1;
      const rate=gain<.03?.60:gain<.08?.85:gain<.15?1.05:gain<.25?1.25:1.50;
      const lasting=lv===LV_CAP&&it.q>=3&&it.il>=lv;
      const share=lv<LV_CAP?.08:lasting?.55:gain>=.15?.32:gain>=.08?.2:.10;
      const budget=free*share*Math.min(1.3,.7+thrift[pref.style]*.3);
      const fix=Math.ceil(restorePrice[it.q]*(100-piece.dur)/100);
      const wash=khGearCanRoll(null,piece)?khReforgePrice(it.q,-1):0;
      // 只为本人真正在意且确有点数提升的高绿字付有限溢价。
      let premium=0;
      if(wash&&p.goal>=88){
        const ordinary=scoreFor(it,{roll:[90,90]},pref,person.c,totals);
        if(current>ordinary+.001){
          const min=Math.min(...piece.roll),max=Math.max(...piece.roll);
          premium=Math.min(worth*2,wash*(min>=p.goal?4:max>=p.goal?1:0))
        }
      }
      const reserveWash=wash&&Math.min(...piece.roll)<p.goal?Math.min(wash,budget*.2):0;
      const willing=worth*rate*(.8+.36*pref.risk+.08*pref.style)+premium;
      const cap=Math.floor(Math.min(budget-reserveWash,willing)-fix);
      if(cap>0&&(!best||gain>best.gain))best={slot,cap,gain,lasting}
    }
    return best
  }
  function bindPurchase(p,piece,slot){
    const i=p.pieces.findIndex(v=>v.uid===piece.uid);
    if(i<0)throw Error('购入实物未交割');
    const [v]=p.pieces.splice(i,1);
    if(p.pieceCost)delete p.pieceCost[v.uid];
    // 首次实穿绑定，换下的旧绑定件退出流通，不返金，也不还原成未绑定模板。
    v.bound=true;
    if(p.worn?.[slot]?.uid===p.fresh)delete p.fresh;
    if(p.out){
      if(p.tuned)delete p.tuned[p.out.eq[slot]];
      p.out.eq[slot]=v.id;
      p.out.lv=Math.max(p.out.lv,ITEM[v.id].minLv||ITEM[v.id].lv||1);
      kitCache.delete(p);outfitCache.delete(p)
    }
    (p.worn??={})[slot]=v
  }
  const outfitCache=new WeakMap();
  // 单独的确定性随机流。去掉不能整分成 41 份的尾段，断写重试不改变结果。
  function rollStat(R){
    let x;
    do{x=Math.floor(R()*4294967296)}while(x>=4294967296-4294967296%41);
    return 60+x%41
  }
  // 模板和属性边际收益可复用。个人库存、金币与装备品质不进全局缓存。
  const traits=new WeakMap(),marginals={};
  function dualStats(item,ti){
    let forms=traits.get(item);
    if(!forms)traits.set(item,forms=[]);
    if(forms[ti]!==undefined)return forms[ti];
    if(item.q<2||!khGearDual(item))return forms[ti]=null;
    const g=khGearView(item,null,ti).green,[a,b]=Object.keys(g);
    return forms[ti]={a,b,x:g[a],y:g[b]}
  }
  function taskList(p,person,lv,b,day){
    let memo=outfitCache.get(p);
    const pref=taste(person,b.seed);
    if(!memo||memo.lv!==lv||memo.kit!==person.kit?.eq||memo.path!==person.kit?.path||memo.log!==person.kit?.log?.[0]){
      const eq=wearing(p,person,p.out?.eq||natural(person,lv),lv),parts=[],live={};
      for(const slot in eq){
        const id=eq[slot],it=ITEM[id],stats=it&&dualStats(it,pref.ti);
        if(!stats)continue;
        const v=p.worn?.[slot],piece=v?.id===id?v:null;
        let roll=piece?.roll||p.tuned?.[id];
        // v1 的旧记录只有两个数值，按稳定槽序一次迁入，不重掷旧品质。
        if(!roll){
          const R=socR(b.seed,person.i,skHash(id),8852);
          roll=p.gear.shift()||[rollStat(R),rollStat(R)]
        }
        if(!piece)live[id]=roll;
        const main=slot==='weapon'||it.q===4;
        const rank=lv<LV_CAP?.25:it.q===4?2:it.q===3?(main||it.il>=55?1.6:it.setTier?1.3:1):.7;
        const offset=(it.q===4?5:main?2:0)-(lv<LV_CAP?8:it.q===2?3:0);
        parts.push({id,roll,rank,offset,uid:piece?.uid,piece,stats,target:[0,0],weight:[0,0]})
      }
      p.tuned=live;
      memo={parts,tasks:[],lv,path:person.kit?.path,kit:person.kit?.eq,log:person.kit?.log?.[0]};
      outfitCache.set(p,memo)
    }
    if(memo.goal===p.goal&&!memo.changed)return memo.tasks;
    memo.goal=p.goal;memo.changed=false;
    const tasks=memo.tasks,totals={};
    tasks.length=0;
    for(const job of memo.parts){
      const {a,b:k,x,y}=job.stats,r=job.roll;
      totals[a]=(totals[a]||0)+Math.round(x*r[0]/90);
      totals[k]=(totals[k]||0)+Math.round(y*r[1]/90);
      const goal=bounded(p.goal+job.offset,65,pref.ideal);
      if(r[0]>=goal&&r[1]>=goal||job.piece?.dur===0)continue;
      job.goal=goal;tasks.push(job)
    }
    for(const job of tasks){
      const {a,b:k,x,y}=job.stats;
      const l=preference(pref,person.c,a,totals[a]),r=preference(pref,person.c,k,totals[k]);
      const bias=bounded(Math.round((l-r)*4),-3,3);
      job.target[0]=job.goal+Math.min(0,bias);job.target[1]=job.goal-Math.max(0,bias);
      job.weight[0]=l*x;job.weight[1]=r*y;
      job.priority=job.rank*(Math.max(0,job.target[0]-job.roll[0])*l+Math.max(0,job.target[1]-job.roll[1])*r)
    }
    return tasks.sort((a,c)=>c.priority-a.priority)
  }
  function washLimit(p,pref,task,raid,feeling){
    const free=Math.max(0,p.gold-p.reserve),net=income(p.intent);
    if(!free||net<0&&task.rank<1)return 0;
    const base=.5*Math.max(0,net)+.02*free;
    const daily=base*thrift[pref.style]*task.rank*(raid?1.15:1)*(1+feeling*.06);
    // 只有新购入且确实装上的主力单件才有一次动用积蓄的机会。重登和重新评分不重发。
    const extra=task.uid&&task.uid===p.fresh?free*extraShare[pref.style]*(.5+.5*pref.risk):0;
    return Math.floor(Math.min(free,daily+extra))
  }
  function tuneResident(p,person,lv,b,day,raid,feeling,report){
    const a=p.intent;
    if(a.limit!==null&&a.limit-p.spent<200||day<a.wait||p.gold<p.reserve+200||lv<LV_CAP&&!p.worn&&!person.kit)return;
    const pref=taste(person,b.seed),tasks=taskList(p,person,lv,b,day);
    const first=tasks.find(z=>z.priority>0&&z.piece?.dur!==0);
    if(!first){if(p.fresh)delete p.fresh;return}
    if(a.limit===null){
      const fresh=p.fresh&&tasks.find(z=>z.uid===p.fresh&&z.priority>0);
      if(fresh)tasks.unshift(...tasks.splice(tasks.indexOf(fresh),1));
      a.limit=washLimit(p,pref,fresh||first,raid,feeling);
      if(p.fresh)delete p.fresh
    }
    if(p.spent+200>a.limit)return;
    const R=socR(b.seed,person.i,b.tick,8853);
    // 极端财富也不能让一轮补算无限洗练。触顶后留到下一时段，不扣未执行的费用。
    let misses=0,attempts=0;
    for(const job of tasks){
      if(job.priority<=0||job.piece?.dur===0)continue;
      const {roll,target,weight}=job;
      while(roll[0]<target[0]||roll[1]<target[1]){
        const lock=roll[0]>=target[0]?0:roll[1]>=target[1]?1:-1;
        const price=khReforgePrice(ITEM[job.id].q,lock);
        if(++attempts>128||!price||p.spent+price>a.limit||p.gold-price<p.reserve)return;
        p.spent+=price;p.gold-=price;report.wash+=price;a.cash-=price;
        const x=lock===0?roll[0]:rollStat(R),y=lock===1?roll[1]:rollStat(R);
        const gain=(Math.min(x,target[0])-Math.min(roll[0],target[0]))*weight[0]+
          (Math.min(y,target[1])-Math.min(roll[1],target[1]))*weight[1];
        if(gain>0||gain===0&&(x-roll[0])*weight[0]+(y-roll[1])*weight[1]>0){
          roll[0]=x;roll[1]=y;misses=0;outfitCache.get(p).changed=true
        }else if(++misses>=10&&pref.style<=2){
          a.wait=day+3-pref.style;return
        }
      }
    }
  }
  function wearResidentGear(p,person,battle,lv,death,tier,report){
    // 普通世界套装沿用原有累计余量。购入实物逐件保留剩余毫秒、损耗与维修费。
    const amount=battle*15000*Math.min(4,Math.floor(lv/10));
    const rate=restorePrice[tier-1];
    let full=lv===LV_CAP?2500+Math.min(Object.keys(p.tuned||{}).length||p.gear.length,12)*60:14*rate;
    p.wear=Math.min(12000,p.wear+Math.round(battle*24*Math.floor(lv/10)/4)+(death?720:0));
    let cost=0;
    const eq=p.worn&&wearing(p,person,p.out?.eq||natural(person,lv),lv);
    if(p.worn)for(const slot in p.worn){
      const v=p.worn[slot];
      if(eq[slot]!==v.id)continue;
      full-=lv===LV_CAP?230:rate;
      if(v.dur){
        const t=v.wearMs+amount;
        v.wearMs=t%120000;
        v.dur=Math.max(0,v.dur-Math.floor(t/120000)-(death?6:0))
      }
      cost+=(100-v.dur)*restorePrice[v.q]
    }
    const due=Math.ceil((cost+Math.floor(p.wear/120)*Math.max(0,full))/100);
    if(payNpc(p,due)){
      report.repair+=due;p.wear%=120;
      if(p.worn)for(const slot in p.worn){
        const v=p.worn[slot];
        if(eq[slot]!==v.id)continue;
        if(!v.dur)outfitCache.delete(p);
        v.dur=100
      }
    }
  }
  // 居民与真人共用同一个订单簿。每名居民只保存未托管的实物和可用金币。
  const family=['mine','herb','skin','wood','fish'];
  const jobs31=['forge','alchemy','leather','joinery','cook'];
  const fixedTools=new Set(['case3','bench3','box3','satchel3','drum4']);
  const copy=v=>JSON.parse(JSON.stringify(v));
  const countStock=(p,id)=>p.stock[id]||0;
  // 实物仍只记 stock。basis 是其中有凭据的 [件数, 实付总成本]，缺省代表旧货成本未知。
  // 分批转出先用旧货，再用移动加权平均；尾差留给剩余库存，最后一件结清。
  function splitCost(total,n,qty){
    if(n===qty)return total;
    return Number.isSafeInteger(total*n)?Math.floor(total*n/qty):Number(BigInt(total)*BigInt(n)/BigInt(qty))
  }
  function takeStock(p,id,n){
    const stock=countStock(p,id);
    if(!good(id)||!int(n,1,stock))return null;
    const [known,total]=p.basis?.[id]||[0,0];
    const qty=Math.max(0,n-(stock-known)),cost=qty?splitCost(total,qty,known):0;
    if(qty){
      if(qty===known)delete p.basis[id];
      else p.basis[id]=[known-qty,total-cost]
    }
    if(stock===n)delete p.stock[id];else p.stock[id]=stock-n;
    return [qty,cost]
  }
  function alter(p,id,n,basis=[n,0]){
    if(n<0)return !!takeStock(p,id,-n);
    if(!good(id)||!int(n,0,9999-countStock(p,id)))return false;
    if(!n)return true;
    const [qty,cost]=basis;
    if(qty){
      const [known,total]=p.basis?.[id]||[0,0];
      if(!funds(total+cost)||qty>n)return false;
      (p.basis??={})[id]=[known+qty,total+cost]
    }
    p.stock[id]=countStock(p,id)+n;
    return true
  }
  function takePieceCost(p,piece){
    const cost=p.pieceCost?.[piece.uid];
    if(cost===undefined)return [0,0];
    delete p.pieceCost[piece.uid];
    return [1,cost]
  }
  const MAX_RECENT=10;
  // 负数为购入，正数为售出，零为流拍。实付、实收、已知盈亏分开记录，不再动钱包。
  function remember(p,at,id,n,amount,margin=null){
    const log=p.recent??=[];
    log.unshift([at,id,n,amount,margin]);
    if(log.length>MAX_RECENT)log.pop()
  }
  function soldStock(p,at,id,n,net,basis){
    const [known,cost]=basis||[0,0];
    const margin=known?splitCost(net,known,n)-cost:null;
    if(margin!==null)p.profit=bounded(p.profit+margin,-100000,100000);
    remember(p,at,id,n,net,margin)
  }
  function experienceOf(p,id,at){
    let risk=0,lastNet=0,lastBuy=0;
    for(const [t,mat,n,amount,margin] of p.recent||[]){
      if(t>at||at-t>=28*PERIOD||mat!==id)continue;
      if(n>0&&!lastNet)lastNet=amount/n;
      if(n<0&&!lastBuy)lastBuy=t;
      if(n===0||margin<0)risk++;
      else if(margin>0)risk--;
    }
    // 货款已垫付且连续一天仍有压货，减少同款追加采购，不对库存再扣费。
    if(lastBuy&&at-lastBuy>=4*PERIOD&&!lastNet&&p.basis?.[id]?.[1])risk++;
    return {risk:bounded(risk,-1,3),lastNet}
  }
  // 自用、生产、转售按本轮计划顺序分配同一钱包。最高限价占用预算，实际成交才扣钱。
  function budgetOrder(budget,cap,want,room){
    const n=Math.max(0,Math.min(want,room,Math.floor(budget.left/cap)));
    budget.left-=cap*n;
    return n
  }
  function socialSignals(w,chars,stamp,day){
    const mood=new Map(),friends=new Map();
    for(const ch of chars)for(const member of ch.guild?.mem||[]){
      const trust=khLifeTrust(member);
      mood.set(member.i,trust<50?-1:trust>=70?1:0)
    }
    for(const row of w.life?.events||[]){
      if(row.t>stamp||stamp-row.t>=4*PERIOD||!['win','loss'].includes(row.kind))continue;
      mood.set(row.i,row.kind==='win'?1:-1)
    }
    for(const e of w.life?.kin?.edges||[]){
      if(e.d>day||!['friend','school','grad'].includes(e.k))continue;
      for(const [i,j] of [[e.a,e.b],[e.b,e.a]]){
        if(!friends.has(i))friends.set(i,new Set());
        friends.get(i).add(j)
      }
    }
    return {mood,friends}
  }
  // 熟人只在同一最低价中优先，不能抢更早的竞价、突破最高价或改变税费。
  function preferPeer(asks,j,peers){
    if(!peers||peers.has(asks[j].i))return;
    for(let i=j+1;i<asks.length&&asks[i].price===asks[j].price;i++){
      if(!peers.has(asks[i].i))continue;
      [asks[i],asks[j]]=[asks[j],asks[i]];
      return
    }
  }
  // 被托管的存货不能挪作生产，同时为未卖出的退货保留位置。
  function consigned(b){
    const holds=new Map();
    for(const o of b.orders){
      if(o.gear||hero(o.owner))continue;
      if(!holds.has(o.owner))holds.set(o.owner,{});
      const row=holds.get(o.owner);
      row[o.mat]=(row[o.mat]||0)+o.qty
    }
    return holds
  }
  function resident(i,save=SAVE){
    const b=save?.khMarket,r=b?.people?.[i];
    if(!int(i,0,9999)||!r||r.who!==save.soc?.P[i]?.n)return null;
    return {i,gold:r.gold,held:r.held,stock:{...r.stock},role:r.role,origin:r.origin,job:r.job,reserve:r.reserve}
  }
  // 供团队道具及互助的外层事务调用。只替换传入草稿中的账本，外层负责保存或还原旧引用。
  function adjustResident(save,i,delta){
    const b=save?.khMarket,p=b?.people?.[i];
    if(!int(i,0,9999)||!p||p.who!==save.soc?.P[i]?.n||!recordLike(delta)||!Object.keys(delta).every(k=>k==='gold'||k==='stock'))return false;
    const {gold=0,stock={}}=delta;
    if(!recordLike(stock)||!Number.isSafeInteger(gold)||!int(p.gold+gold,0,Number.MAX_SAFE_INTEGER-p.held))return false;
    const next={...p,gold:p.gold+gold,stock:{...p.stock},basis:{...p.basis}};
    for(const [k,v] of Object.entries(stock))if(!Number.isSafeInteger(v)||!good(k)||!alter(next,k,v))return false;
    const held=consigned(b).get(i)||{};
    for(const id of Object.keys(stock))if(countStock(next,id)+(held[id]||0)>9999)return false;
    if(gold&&p.intent)next.intent={...p.intent,cash:p.intent.cash+gold};
    const people=b.people.slice();
    people[i]=next;
    save.khMarket={...b,people};
    return true
  }
  // 战斗模块已按装备实例核算的时段，绝不重复发战斗收入或再收维修费。
  function markCombat(save,i,timeMs){
    const b=save?.khMarket;
    if(!b||!int(i,0,b.people.length-1)||b.people[i].who!==save.soc?.P[i]?.n||!int(timeMs,0,MAX_TIME-LIFE))return false;
    const key=Math.floor(timeMs/PERIOD);
    if(key<b.tick)return true;
    if(b.people[i].actual?.includes(key))return true;
    const people=b.people.slice(),p=people[i];
    people[i]={...p,actual:[...(p.actual||[]),key].filter(k=>k>=b.tick).slice(-16)};
    save.khMarket={...b,people};
    return true
  }
  function makeBook(w,now){
    const b={v:1,seed:w.seed,at:0,slot:-1,tick:Math.max(0,Math.floor(now/PERIOD)-120),seq:0,orders:[],people:[],
      prices:{},sales:{},gearSales:[],journal:[],turn:0,tax:0,volume:0};
    ensurePeople(b,w);
    return b
  }
  function ensurePeople(b,w){
    // 只在新建时分配原始倾向。新人不会改动已有居民的职业和资产。
    if(w.P.length===b.people.length&&b.people.every((p,i)=>p.who===w.P[i].n)){
      if(b.people.some(p=>!p.out))historyGear(b,w);
      return
    }
    const ranked=w.P.slice(0,230).map(p=>[p.i,socR(w.seed,p.i,8801)()]).sort((a,c)=>a[1]-c[1]);
    const rank=new Map(ranked.map(([id],n)=>[id,n]));
    for(let i=0;i<w.P.length;i++){
      if(b.people[i]&&(b.people[i].who===w.P[i].n||b.orders.some(o=>o.owner===i||o.leader===i)))continue;
      const R=socR(w.seed,i,8802),z=rank.get(i)??Math.floor(R()*230);
      const role=z<74?0:z<154?1:z<188?2:z<216?3:4;
      const job=jobs31[Math.floor(R()*jobs31.length)];
      const pref=SOC_PERS[w.P[i].p]?.k;
      const goal=bounded(Math.round([94,88,78,84,81][role]+R()*9-4+(pref==='trade'?-3:0)),72,99);
      const lanes=family.map(k=>[k,R()]).sort((a,c)=>a[1]-c[1]).slice(0,2).map(x=>x[0]);
      b.people[i]={who:w.P[i].n,pieces:[],gold:0,held:0,stock:{},origin:role,quest:false,role,job,lanes,goal,reserve:2000+Math.floor(11000*R()),
        upgrades:0,dye:0,wear:0,xp:0,learned:[],kits:[],gear:[],wish:{},profit:0,spent:0,washDay:-1}
    }
    historyGear(b,w)
  }
  const payNpc=(p,cost)=>{
    if(!Number.isSafeInteger(cost)||cost<0||p.gold<cost)return false;
    p.gold-=cost;return true
  };
  const USAGE_PERIODS=28;
  function currentProduct(id){
    const item=goods[id];
    return !!item&&!item.legacy&&(item.kind==='part'||item.kind==='made')
  }
  const dayPlans=new WeakMap();
  function hoursFor(w,person,day){
    const prev=dayPlans.get(person);
    if(prev?.day===day&&prev.d===w.d&&prev.a===person.a&&prev.ya===person.ya&&
       prev.s===person.s&&prev.act===person.act&&prev.early===person.khEarly&&prev.seed===w.seed)return prev.plan;
    const plan=[];
    for(const d of [day-1,day]){
      if(person.j>d)continue;
      const roll=socR(w.seed,person.i,d);
      const works=d===w.d?person.a:d===w.d-1?person.ya:
        roll()>=.035&&roll()<person.act+(socWeekend(d)?.1:0);
      if(!works)continue;
      const wins=socWin(w,person,d),len=wins.reduce((s,[a,e])=>s+e-a,0),shift=24*(day-d);
      plan.push([shift,wins,len])
    }
    dayPlans.set(person,{day,d:w.d,a:person.a,ya:person.ya,s:person.s,act:person.act,early:person.khEarly,seed:w.seed,plan});
    return plan
  }
  function workPeriod(b,w,stamp,chars){
    const day=socDayN(stamp-1),hour=socHour(stamp-1)+1/3600;
    const holds=consigned(b),room=(i,id)=>9999-countStock(b.people[i],id)-(holds.get(i)?.[id]||0);
    const group=new Set((w.life?.kin?.plans||[]).filter(z=>z.d<=day&&z.end>=day).map(z=>z.i));
    const {mood,friends}=socialSignals(w,chars,stamp,day);
    const committed=new Map();
    for(const o of b.orders)if(Number.isInteger(o.leader)){
      if(!committed.has(o.leader))committed.set(o.leader,{});
      const row=committed.get(o.leader);
      row[o.mat]=(row[o.mat]||0)+o.qty
    }
    const crew=[],active=[],needs=new Map(),offers=new Map(),pressure=new Map();
    // 同一期只在尾部调价。居民共用当期只读报价，避免反复逐笔扫描同一目录。
    const rates=Object.create(null);
    for(const row of items)rates[row.id]=reference(row.id,b);
    const recipes=khEco.get('craft')?.modern||[],costs=new Map(),byJob={};
    const report={at:stamp,active:0,earned:0,repair:0,wash:0,kit:0,other:0,turn:0,tax:0,trades:0,consumed:{}};
    for(const r of recipes){
      (byJob[r.job]??=[]).push(r);
      costs.set(r.id,r.input.reduce((n,[k,q])=>n+rates[k]*q,0))
    }
    // 开工前统一看上一轮尚未满足的餐食及原料需求，避免排在前面的居民先写入本轮计划。
    const kitchen=byJob.cook||[],intermediate=kitchen.find(r=>r.t===2)?.need;
    // 仅统计实际使用和继续加工。成交、撤单、转卖和托管都不会重复制造需求。
    const recent={},unfilled={},spare={},capacity={};
    let periods=0;
    for(const row of b.journal.slice(-USAGE_PERIODS))if(row.consumed){
      periods++;
      for(const [id,n] of Object.entries(row.consumed))recent[id]=(recent[id]||0)+n
    }
    for(const [i,p] of b.people.entries()){
      for(const id of Object.keys(p.wish)){
        const gap=p.wish[id]-countStock(p,id)-(committed.get(i)?.[id]||0);
        if(gap<=0||!costs.has(id))continue;
        if(fixedTools.has(id)&&(p.kits.includes(id)||p.gold<p.reserve+rates[id]))continue;
        unfilled[id]=(unfilled[id]||0)+gap
      }
      for(const id in p.stock){
        const n=p.stock[id];
        if(!costs.has(id))continue;
        const free=n-(p.wish[id]||0);
        if(free>0)spare[id]=(spare[id]||0)+free
      }
    }
    for(const o of b.orders)if(o.leader===null&&costs.has(o.mat))spare[o.mat]=(spare[o.mat]||0)+o.qty;
    for(const r of recipes){
      const id=r.id,open=unfilled[id]||0,free=spare[id]||0;
      // 已安装者不复购。维修用品按实际用量备三天货。
      if(fixedTools.has(id))capacity[id]=Math.max(0,open-free);
      else if(r.repairMode){
        // 有实际缺口或近期用过才留周转量。小批量至少留三批，部分历史不外推整周。
        const buffer=Math.ceil((recent[id]||0)*12/USAGE_PERIODS);
        capacity[id]=Math.max(0,open+(open||buffer?Math.max(3*r.out,buffer):0)-free)
      }else if(periods===USAGE_PERIODS){
        // 半成品看下游投料，保留一周，其他货留四分之三周。超量减产，翻倍暂停。
        const target=Math.max(r.out*2,open+Math.ceil((recent[id]||0)*(r.part?1:.75)));
        if(free>=target*2)capacity[id]=0;
        else if(free>=target)capacity[id]=Math.max(1,Math.ceil(open/4))
      }
    }
    const place=(map,id,row)=>{
      if(!map.has(id))map.set(id,[]);
      map.get(id).push(row)
    };
    for(const person of w.P){
      if(person.j>day)continue;
      const i=person.i,p=b.people[i];
      if(p.who!==person.n)continue;
      if(p.recent?.length&&stamp-p.recent.at(-1)[0]>=28*PERIOD)p.recent=p.recent.filter(r=>stamp-r[0]<28*PERIOD);
      // 同一居民一天至多计算一次作息，凌晨仍按昨天的出勤认定夜班。
      const plan=hoursFor(w,person,day);
      let hours=0,duration=0;
      for(const [shift,wins,len] of plan){
        const to=hour+shift;
        let h=0;
        for(const [a,e] of wins)h+=Math.max(0,Math.min(to,e)-Math.max(to-6,a));
        if(h){hours+=h;duration+=len}
      }
      if(p.intent?p.washDay<day:hours)beginDay(p,day);
      if(!hours||p.actual?.includes(b.tick))continue;
      const R=socR(b.seed,i,b.tick,8804);
      const lv=Math.max(p.out.lv,outfitLevel(w,person,day,p.out.days));
      const tier=Math.min(4,1+Math.floor(lv/10));
      const minutes=Math.max(1,Math.round(Math.min(hours*60,(60+100*R())*hours/duration)));
      const poor=p.gold<p.reserve,raid=group.has(i),experience=w.life?.actors?.[i]?.x||0;
      // 开市后按近况重估营生。转行不重发资产，也不重置图纸、熟练度或装备。
      if(b.at&&b.tick%28===i%28){
        if(poor&&p.profit<0)p.role=2;
        else if(p.xp>=120&&p.profit>1000)p.role=3;
        else if(p.gold>p.reserve*4&&p.profit>3000)p.role=4;
        else p.role=p.origin;
        p.profit=Math.trunc(p.profit*.7)
      }
      const role=p.role,feeling=mood.get(i)||0;
      const lucrative=p.lanes.some(k=>rates[k+tier]>base(k+tier)*1.18);
      const share=bounded([.8,.58,.19,.30,.24][role]+(R()-.5)*.3+(poor?.12:0)+(raid?.14:0)-(lucrative?.08:0),0,1);
      const battle=Math.round(minutes*share);
      const gather=Math.min(minutes-battle,Math.round(minutes*([.09,.23,.72,.31,.25][role]+(lucrative?.08:0))));
      crew.push(attend(b,w,person,p,lv,battle,day,hour,stamp,raid));
      const scale=battle/120*(lv/40)**1.6;
      // 击杀金已按原样本的 45% 计入。通关、杂物和低级任务分开核算。
      const gross=Math.round(scale*(7852+160+3134+(lv<40&&R()<.58?512:0))*(.91+.18*R()));
      report.earned+=gross;p.gold+=gross;
      const death=battle>0&&R()<battle/400*(role===0?1:.55);
      wearResidentGear(p,person,battle,lv,death,tier,report);
      const cost=p.upgrades===0?20000:80000;
      if(lv>=25&&p.upgrades<2&&p.gold>p.reserve+cost*1.5&&R()<(role===2||role===3?.24:.08)){
        payNpc(p,cost);p.upgrades++;report.other+=cost
      }
      if(!p.dye&&lv>=30&&p.gold>p.reserve+35000&&socR(w.seed,i,8805)()<.6&&R()<.1){
        payNpc(p,30000);p.dye=1;report.other+=30000
      }
      reviewGoal(p,person,b,w,day,raid,friends.get(i),feeling);
      tuneResident(p,person,lv,b,day,raid,feeling,report);
      kitCache.delete(p);
      // 各采集方向使用同一段可支配时间，不接入地图节点。
      for(const skill of p.lanes){
        const count=Math.round(gather*(skill==='fish'?.67:1.1));
        const weights=Array.from({length:tier},(_,x)=>{
          const id=skill+(x+1);return (1+.18*x)*bounded(rates[id]/base(id),.6,2.5)
        });
        const all=weights.reduce((x,y)=>x+y,0);
        for(let j=0;j<count;j++){
          let n=R()*all;
          for(let l=0;l<tier;l++)if((n-=weights[l])<=0){const id=skill+(l+1);if(room(i,id))alter(p,id,1);break}
        }
      }
      for(const rank of [3,4]){
        const pool=supplySheets.filter(g=>g.tier===rank);
        if(pool.length&&lv>=(rank===3?25:40)&&R()<battle/35*(rank===3?.3:.13)){
          const id=socPick(pool,R).id;if(room(i,id))alter(p,id,1)
        }
      }
      // 每人仅一次本职中级职业任务奖励。已经学会时多余的图纸仍可售卖。
      if(!p.quest&&lv>=10&&p.xp>=40&&battle&&R()<.2){
        const pool=supplySheets.filter(g=>g.tier===2&&g.jobKey===p.job);
        if(pool.length){const id=socPick(pool,R).id;if(room(i,id)&&alter(p,id,1))p.quest=true}
      }
      // 有限预算先留自用量，持货不足才挂真实买单，学习与生产实扣。
      const want={},uses={},make=[];
      function need(id,n,use=0){
        if(!n||!good(id))return;
        want[id]=(want[id]||0)+n+use;
        if(use)uses[id]=use
      }
      const units=Math.ceil(battle/20);
      if(battle&&lv>=10&&R()<.15)need('spike2',1,1);
      if(lv>=25&&battle&&!poor){
        for(const g of portableGoods){
          if(g.tier>tier)continue;
          if(countStock(p,g.id)){
            if(battle>=30&&R()<(g.tier===3?.17:raid?.2:.045))uses[g.id]=1;
            need(g.id,1)
          }else if(R()<(g.tier===3?.12:raid?.12:.025))need(g.id,1)
        }
      }
      if(lv<25||p.gold<3*p.reserve||role!==0&&R()<.52){
        for(const id of ['heal1','edge1',lv<10?'dry1':'sashimi2'])need(id,units,units);
        if(lv>=10&&R()<.45)need('wake2',units,units)
      }else if(lv<40){
        for(const id of ['roast3','calm3','wax3','heal1'])need(id,units,units)
      }else{
        const meal=socPick(['cold4','soup4','banquet4','roast3','steam3'],R);
        for(const id of [meal,'sun4','aid4','dawn4']){const n=id==='dawn4'?units*2:units;need(id,n,n)}
        if(p.goal>=90){need('bolt4',units*2,units*2);need(socPick(['scale4','guard4'],R),units,units)}
        if(R()<.25)need(socPick(['pot4','brazier4','membrane4'],R),1,1)
      }
      if(gather>=10)need(socPick(['glove1','torch1',...(tier>=2?['basket2','pad2']:[]),
        ...(tier>=3?['wheel3','pick3','light3','hook3','pouch3','peg3','wrap3']:[]),
        ...(tier===4?['pole4','compass4']:[])],R),1,1);
      for(const id of fixedTools)if(goods[id]?.tier<=tier&&!p.kits.includes(id)&&p.gold>base(id)+p.reserve&&R()<.17)need(id,1);
      const cooking=p.job==='cook',apprentice=cooking&&p.xp<intermediate;
      const supplier=cooking&&(!apprentice||role===3);
      // 保留初中级学徒原来的起步安排，避免积压导致高级工种无法成长。
      const training=p.xp<(byJob[p.job]?.find(x=>x.t===3)?.need||0);
      const list=[];
      for(const r of byJob[p.job]||[]){
        const id=r.id,paper='plan-'+id;
        if(r.t>tier||r.need>p.xp)continue;
        if(r.t>1&&!p.learned.includes(id)){
          if(countStock(p,paper)){alter(p,paper,-1);p.learned.push(id)}
          else if(r.t===2&&p.gold>100&&R()<.35){payNpc(p,100);report.other+=100;p.learned.push(id)}
          else {if(R()<(role===3?.8:.3))need(paper,1);continue}
        }
        const tool=fixedTools.has(id),extra=tool?base(id)/2:0;
        const gross=Math.max(1,Math.round(rates[id]*r.out));
        const profit=(gross-fee(gross)-extra)/Math.max(1,costs.get(id));
        // 业余学徒只做自用量或一批。专职厨师在入门期按批数判断何时停止备货。
        let limit=tool?1:18;
        if(apprentice)limit=supplier?18*r.out:Math.max(r.out,want[id]||0);
        if(countStock(p,id)>=limit)continue;
        const covered=profit<1&&!want[id];
        if(covered){
          // 半成品断货时按一批实际进货成本复核，有现料且税后不亏才承接，未知成本按参考价。
          if(!r.part||!(unfilled[id]>(spare[id]||0)))continue;
          let cost=0;
          for(const [k,q] of r.input){
            const have=countStock(p,k),[known,paid]=p.basis?.[k]||[0,0];
            if(have<q){cost=Infinity;break}
            const n=Math.max(0,q-(have-known));
            cost+=(q-n)*rates[k]+(n?splitCost(paid,n,known):0)
          }
          if(cost>gross-fee(gross))continue;
          capacity[id]??=unfilled[id]-(spare[id]||0)
        }
        const {risk}=experienceOf(p,id,stamp);
        const caution=want[id]?0:risk*.20-feeling*.12*Math.min(1,costs.get(id)/100);
        const shortage=supplier&&unfilled[id]?.7:0;
        if((tool||r.repairMode)&&p.gold<extra+r.input.reduce((v,[k,q])=>v+Math.max(0,q-countStock(p,k))*rates[k],0))continue;
        if((covered||!training)&&capacity[id]===0&&(tool||r.repairMode||!(want[id]>countStock(p,id))))continue;
        list.push({r,extra,covered,score:(want[id]?1:0)+R()*.8+Math.min(2,profit)-caution+shortage})
      }
      let left=minutes-gather-battle;
      for(const {r,extra,covered} of list.sort((x,y)=>y.score-x.score).slice(0,role===3?4:2)){
        let batches=role===3?6:3;
        if(cooking)batches=!supplier?1:r.t===1?6:10;
        const quota=training&&!covered?undefined:capacity[r.id];
        if(covered)batches=1;
        if(quota!==undefined)batches=Math.min(batches,Math.max(1,Math.ceil(quota/r.out)));
        const n=Math.min(extra?1:batches,Math.floor(left/1.5));
        if(!n)break;
        make.push([r,extra,n]);left-=n*1.5;
        // 同期共用一份剩余计划，未买齐材料不发货，下期根据实际库存重新计算。
        if(quota!==undefined)capacity[r.id]=Math.max(0,quota-n*r.out);
        for(const [id,q] of r.input)need(id,q*n)
      }
      const resale=new Map();
      if(role===4&&p.gold>1.5*p.reserve){
        const deals=materials.map(x=>{
          const id=x.id,{risk,lastNet}=experienceOf(p,id,stamp);
          const price=Math.max(1,Math.round(rates[id]*8));
          const net=lastNet||(price-fee(price))/8;
          const target=bounded(8-risk*2+feeling,1,8);
          return {id,net,target,score:R()+net/rates[id]-risk*.22}
        });
        for(const {id,net,target} of deals.sort((x,y)=>y.score-x.score).slice(0,3)){
          if(want[id])continue;
          const cap=Math.floor(net);
          if(cap<1||(p.basis?.[id]?.[1]||0)>net*(p.basis?.[id]?.[0]||0))continue;
          need(id,target);resale.set(id,cap)
        }
      }
      const reserve=Math.floor(p.reserve*.25);
      const budget={left:Math.max(0,p.gold-reserve)},pending=committed.get(i)||{};
      const means=bounded(Math.log((p.gold+1000)/(p.reserve+1000)),-1,2);
      p.wish={};
      for(const id in want){
        const q=want[id];
        const have=countStock(p,id),held=pending[id]||0;
        const available=Math.max(0,q-have-held);
        if(!available){p.wish[id]=q;continue}
        const rate=.79+.29*R()+.1*means+(uses[id]?.07:0)+bounded(p.profit/100000,-.07,.07);
        const bid=Math.max(1,Math.round(rates[id]*(rate+(raid&&uses[id]?.06:0)+bounded(experience*.0005,0,.04))));
        const cap=Math.min(bid,resale.get(id)??bid);
        const n=budgetOrder(budget,cap,available,room(i,id)-held);
        if(n)place(needs,id,{i,p,n,cap,reserve});
        if(have+held+n)p.wish[id]=have+held+n
      }
      for(const id in p.stock){
        if(p.stock[id]<=(want[id]||0)||goods[id].legacy)continue;
        const n=p.stock[id]-(want[id]||0);
        const price=Math.max(1,Math.round(rates[id]*(.84+R()*.30+(role===4?.06:0)-(poor?.07:0))));
        place(offers,id,{p,i,price,n})
      }
      active.push({p,i,make,uses})
    }
    const stalled=new Map();
    // 按同一时段撮合全部居民。对手方的真实可用钱货始终是成交上限。
    for(const id of new Set([...offers.keys(),...needs.keys()])){
      const asks=offers.get(id)||[],bids=needs.get(id)||[];
      const sum=rows=>rows.reduce((s,x)=>s+x.n,0);
      pressure.set(id,[sum(bids),sum(asks)]);
      if(!asks.length)continue;
      asks.sort((x,y)=>x.price-y.price);
      let j=0;
      for(const buyer of bids.sort((x,y)=>y.cap-x.cap)){
        while(buyer.n&&j<asks.length){
          preferPeer(asks,j,friends.get(buyer.i));
          const seller=asks[j],unit=seller.price;
          if(unit>buyer.cap||seller.i===buyer.i)break;
          const n=Math.min(buyer.n,seller.n,room(buyer.i,id),Math.floor((buyer.p.gold-buyer.reserve)/unit));
          if(n<=0)break;
          const total=n*unit,tax=fee(total);
          const basis=takeStock(seller.p,id,n);
          if(!basis||!alter(buyer.p,id,n,[n,total]))throw Error('市场交割库存异常');
          seller.p.gold+=total-tax;buyer.p.gold-=total;
          soldStock(seller.p,stamp,id,n,total-tax,basis);
          remember(buyer.p,stamp,id,-n,total);
          seller.n-=n;buyer.n-=n;if(!seller.n)j++;
          fill(b,id,total,n,buyer.i,seller.i,stamp);
          report.tax+=tax;report.turn+=total;report.trades++
        }
      }
      // 每时段最多记一次未售出风险，优先记录占用本钱最多的商品，避免逐笔写入所有滞销库存。
      for(const seller of asks)if(seller.n>0){
        const p=seller.p,[held,paid]=p.basis?.[id]||[0,0];
        const qty=Math.max(0,seller.n-(countStock(p,id)-held));
        const value=qty?splitCost(paid,qty,held):0;
        if(value>(stalled.get(p)?.value||0))stalled.set(p,{id,value})
      }
    }
    for(const [p,{id}] of stalled)remember(p,stamp,id,0,0);
    // 只在本时段实际用掉库存时记账。托管、赠送、转售和外部草稿减库存都不走这里。
    function consume(p,id,n){
      const basis=takeStock(p,id,n);
      if(!basis)throw Error('耗用库存不足');
      if(currentProduct(id))report.consumed[id]=(report.consumed[id]||0)+n;
      return basis
    }
    for(const {p,i,make,uses} of active){
      for(const [r,extra,n] of make){
        const batch=Math.min(n,Math.floor(room(i,r.id)/r.out),extra?Math.floor(p.gold/extra):n,
          ...r.input.map(([id,q])=>Math.floor(countStock(p,id)/q)));
        if(!batch)continue;
        let cost=extra*batch,known=true;
        for(const [id,q] of r.input){
          const [count,paid]=consume(p,id,q*batch);
          cost+=paid;if(count!==q*batch)known=false
        }
        payNpc(p,extra*batch);report.kit+=extra*batch;
        const out=r.out*batch;
        if(!alter(p,r.id,out,known?[out,cost]:[0,0]))throw Error('生产成本超出上限');
        p.xp=Math.min(1000,p.xp+batch*r.xp)
      }
      for(const [id,n] of Object.entries(uses)){
        const used=Math.min(n,countStock(p,id));
        if(used)consume(p,id,used)
      }
      for(const id of fixedTools)if(countStock(p,id)&&!p.kits.includes(id)){
        consume(p,id,1);p.kits.push(id)
      }
    }
    groupRuns(w,b,crew);
    for(const r of crew)fieldFinds(r);
    gearExchange(b,w,crew,chars,stamp,report);
    report.active=active.length;
    b.turn+=report.turn;b.tax+=report.tax;b.volume+=report.trades;
    b.journal.push(report);if(b.journal.length>120)b.journal.shift();
    if(b.journal.length>USAGE_PERIODS)delete b.journal.at(-USAGE_PERIODS-1).consumed;
    reprice(b,stamp,pressure,costs)
  }
