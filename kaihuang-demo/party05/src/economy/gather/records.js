  const timeMax=8640000000000000,skinLimit=1024,nodeLimit=256;
  const whole=(v,a,b)=>Number.isSafeInteger(v)&&v>=a&&v<=b;
  const record=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&
    (!Object.getPrototypeOf(v)||Object.getPrototypeOf(Object.getPrototypeOf(v))===null);
  const identifier=s=>typeof s==='string'&&/^[a-zA-Z0-9_.:/#@|-]{1,96}$/.test(s);
  const nodeID=s=>identifier(s)&&/^field(?:14|23)./.test(s);
  const delay=tier=>(60+30*tier)*1000;
  const now=book=>Math.max(khEco.now(),book.at||0);
  function valid(b){
    if(!record(b)||!Object.keys(b).every(k=>['skills','xp','at','ready','skins','work','legacy','trades','changed','plans','oldTrades'].includes(k)))return false;
    if('trades' in b&&(!Array.isArray(b.trades)||b.trades.length>2||new Set(b.trades).size!==b.trades.length||
      ![...b.trades].every(k=>typeof k==='string'&&Object.hasOwn(craft.jobs,k))))return false;
    if('oldTrades' in b&&(!Array.isArray(b.oldTrades)||b.oldTrades.length>5||
      new Set(b.oldTrades).size!==b.oldTrades.length||!b.oldTrades.every(k=>typeof k==='string'&&Object.hasOwn(craft.jobs,k))))return false;
    if('changed' in b&&!whole(b.changed,0,timeMax-86400000))return false;
    if('legacy' in b&&(!record(b.legacy)||!Object.entries(b.legacy).every(([k,v])=>
      skills.includes(k)&&whole(v,2,4)&&xpOf(b,k)>=prior[k][v-1])))return false;
    if('work' in b&&!craft.valid(b.work))return false;
    if('plans' in b&&!khEco.get('plans').valid(b.plans,b.work))return false;
    if('skills' in b&&(!Array.isArray(b.skills)||b.skills.length>2||new Set(b.skills).size!==b.skills.length||
      ![...b.skills].every(key=>skills.includes(key))))return false;
    if('xp' in b&&(!record(b.xp)||!Object.entries(b.xp).every(([k,x])=>skills.includes(k)&&whole(x,1,b.legacy?maxXP:50))))return false;
    if('at' in b&&!whole(b.at,0,timeMax))return false;
    if('ready' in b&&(!record(b.ready)||!('at' in b)||Object.keys(b.ready).length>nodeLimit||
      !Object.entries(b.ready).every(([id,t])=>nodeID(id)&&whole(t,b.at+1,Math.min(timeMax,b.at+delay(4))))))return false;
    if('skins' in b&&(!Array.isArray(b.skins)||b.skins.length>skinLimit||new Set(b.skins).size!==b.skins.length||
      ![...b.skins].every(identifier)))return false;
    return true
  }
  function reason(b,n,t){
    const {skill,tier,id}=n;
    if(!known(b,skill))return '到主城找'+names[skill]+'导师拜师';
    if(rank(b,skill)<tier)return grades[tier-1]+names[skill]+'需要'+gap(b,skill,tier-1);
    if(skill==='skin')return b.skins?.includes(id)?'这只野兽已经剥过皮了':'';
    const left=(b.ready?.[id]||0)-t;
    return left>0?'还需 '+Math.ceil(left/1000)+' 秒恢复':''
  }
  // 成果、成长、刷新与防重同一笔写盘。地图冷却只留下尚未到期的项。
  function harvest(ch,n){
    const {skill,tier,id}=n,m=itemOf(n);
    let note='',problem='没有保存成功，请重试';
    const ok=khEco.tx(ch,d=>{
      const b=d.gather,t=now(b),why=reason(b,n,t);
      if(why){problem=why;return false}
      if(!khEco.change(d,m.id,1)){problem=m.name+'已达存放上限';return false}
      const extra=craft.harvestExtra(d,n,t);
      if(!extra){problem='额外收获没有空间，请先整理库存';return false}
      b.at=t;
      if(b.ready)for(const key of Object.keys(b.ready))if(b.ready[key]<=t)delete b.ready[key];
      if(skill==='skin'){
        // 战利品组先校验尸体和拾取状态。留存远超可同时在场的尸体数量，跨读档仍能识别旧标记。
        const ids=b.skins??=[];
        if(ids.length===skinLimit)ids.shift();
        ids.push(id)
      }else{
        (b.ready??={})[id]=t+delay(tier)
      }
      b.legacy??=Object.fromEntries(skills.map(k=>[k,floor(b,k)]).filter(([,v])=>v>1));
      const before=rank(b,skill),x=xpOf(b,skill),y=Math.min(maxXP,x+1);
      (b.xp??={})[skill]=y;
      note=[m.name+' +1',...extra].join(' · ');
      if(rank(b,skill)>before)note+='　晋升'+grades[rank(b,skill)-1]+names[skill];
      else if(y>x)note+='　'+names[skill]+'熟练度 '+y+'/'+maxXP;
      return true
    });
    // 钓鱼的水声在咬钩时响，提竿入包不重复播放。
    if(ok&&skill!=='fish')khEco.get('sound')?.play?.(skill==='skin'?skill:'gather');
    toast(ok?note:problem);
    return ok
  }
