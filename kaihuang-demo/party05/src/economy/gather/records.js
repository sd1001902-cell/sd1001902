  const timeMax=8640000000000000,skinLimit=1024,nodeLimit=256;
  const whole=(v,a,b)=>Number.isSafeInteger(v)&&v>=a&&v<=b;
  const record=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&
    (!Object.getPrototypeOf(v)||Object.getPrototypeOf(Object.getPrototypeOf(v))===null);
  const identifier=s=>typeof s==='string'&&/^[a-zA-Z0-9_.:/#@|-]{1,96}$/.test(s);
  const nodeID=s=>identifier(s)&&/^field(?:14|23)./.test(s);
  const delay=tier=>(60+30*tier)*1000;
  const now=book=>Math.max(khEco.now(),book.at||0);
  function valid(b){
    if(!record(b)||!Object.keys(b).every(k=>['skills','xp','at','ready','skins'].includes(k)))return false;
    if('skills' in b&&(!Array.isArray(b.skills)||b.skills.length>2||new Set(b.skills).size!==b.skills.length||
      ![...b.skills].every(key=>skills.includes(key))))return false;
    if('xp' in b&&(!record(b.xp)||!Object.entries(b.xp).every(([k,x])=>skills.includes(k)&&whole(x,1,maxXP))))return false;
    if('at' in b&&!whole(b.at,0,timeMax))return false;
    if('ready' in b&&(!record(b.ready)||!('at' in b)||Object.keys(b.ready).length>nodeLimit||
      !Object.entries(b.ready).every(([id,t])=>nodeID(id)&&whole(t,b.at+1,Math.min(timeMax,b.at+delay(4))))))return false;
    if('skins' in b&&(!Array.isArray(b.skins)||b.skins.length>skinLimit||new Set(b.skins).size!==b.skins.length||
      ![...b.skins].every(identifier)))return false;
    return true
  }
  // 两城军需官共用，回到旧弹窗也要复查当前角色和库存。
  function study(ch,key,leave){
    if(!skills.includes(key)||khTownBusy(G))return false;
    return khEco.tx(ch,d=>{
      const b=d.gather,list=b.skills??=[];
      if(leave){
        if(!known(b,key))return false;
        b.skills=list.filter(k=>k!==key)
      }else{
        if(known(b,key)||list.length>=2)return false;
        list.push(key)
      }
      return true
    })
  }
  // 只补药，不折现。按整份交付，不允许满瓶后继续扣料。
  const cost=[4,2,1,1],bottles=[1,1,1,2];
  function supply(ch,id){
    const m=khEco.catalog[id];
    if(!m||khTownBusy(G))return false;
    return khEco.tx(ch,(d,w)=>{
      const i=m.tier-1;
      if(w.pot+bottles[i]>POT_MAX||!khEco.change(d,id,-cost[i]))return false;
      w.pot+=bottles[i];
      return true
    })
  }
  function reason(b,n,t){
    const {skill,tier,id}=n;
    if(!known(b,skill))return '到主城找军需官或货郎学习'+names[skill];
    if(xpOf(b,skill)<need[tier-1])return names[skill]+'熟练度达到 '+need[tier-1]+' 才能采集';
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
      const x=xpOf(b,skill),y=Math.min(maxXP,x+1);
      (b.xp??={})[skill]=y;
      note=m.name+' +1';
      if(rank(y)>rank(x))note+='　可采集'+khEco.catalog[skill+rank(y)].name;
      else if(y>x)note+='　'+names[skill]+'熟练度 '+y+'/'+maxXP;
      return true
    });
    if(ok)khEco.get('sound')?.play?.(skill==='skin'||skill==='fish'?skill:'gather');
    toast(ok?note:problem);
    return ok
  }
