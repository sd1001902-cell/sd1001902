// 图纸可在背包、战利品、导师和拍卖行流转。图纸库存与已学配方是两份不同的记录。
khEco.add('plans',(()=>{
  const craft=khEco.get('craft'),catalog=Object.create(null),byTier=[[],[],[],[],[]];
  const sources=['','导师亲授','导师出售或职业任务','野外精英、普通副本首领','英雄团本、普通团本或伏雷原雷兕'];
  const names={forge:'军营备战',alchemy:'药师的嘱托',leather:'修补行装',joinery:'备齐木器',cook:'远行干粮'};
  const chances={elite:.04,normal:.18,heroic:.30,raid:.22,world:.35};
  const kind={elite:3,normal:3,heroic:4,raid:4,world:4};
  const validId=id=>typeof id==='string'&&Object.hasOwn(catalog,id);
  function scroll(t){
    const ink=['','','#96da7a','#78b8ff','#de9eff'][t];
    return '<svg viewBox="0 0 36 36" width="32" height="32" aria-hidden="true"><g stroke="#603b1a" stroke-width="1.6" stroke-linejoin="round">'+
      '<path fill="#ecc990" d="M7 4H29Q34 4 32 11H27L25 29Q25 32 21 32H6L10 9Z"/>'+
      '<path fill="#be8743" d="M9 4Q4 4 5 10H9M29 4Q26 4 27 11H32M6 32Q2 32 3 26H20Q19 31 23 32Z"/>'+
      '<path fill="none" d="M13 10H23M12 14H21M11 18H16"/><path fill="'+ink+'" d="M24 17L31 23 24 30 17 23Z"/>'+
      '<path fill="none" stroke="#fff0bc" d="M20 23L24 20 28 23"/></g></svg>'
  }
  for(const r of Object.values(craft.recipes)){
    if(r.t===1)continue;
    const job=craft.jobs[r.job],id='plan-'+r.id,index=craft.atTier(r.job,r.t,r.legacy).indexOf(r);
    const item={id,legacy:r.legacy,recipe:r.id,job:r.job,tier:r.t,name:craft.grades[r.t-1]+r.name+'图纸',
      skill:'plan',...(!r.legacy?{marketPrice:r.planPrice}:{}),price:[0,0,100,500,1500][r.t],source:r.legacy?'旧版留存或拍卖行':sources[r.t],
      detail:job.name+'熟练度 '+r.need+' · 学习消耗 1 张',icon:()=>scroll(r.t)};
    if(r.t===2)item.quest=Object.freeze({name:names[r.job],item:craft.atTier(r.job,1,r.legacy)[index].id,qty:r.legacy?[4,3,1][index]:[6,3][index]});
    catalog[id]=Object.freeze(item);if(!r.legacy)byTier[r.t].push(id)
  }
  Object.freeze(catalog);
  // 由击杀方传入专属的一次随机值，掉落、补领和读档不能二次抽取。
  // 掉不掉照原来的机会。掉了先给自己两门手艺里还没有的，都齐了才是别的（用户 2027-01-02 定：别人的图纸拿着没用也卖不掉）。
  function roll(t,v,source=t===3?'elite':'heroic',ch=null){
    if(!Object.hasOwn(chances,source)||kind[source]!==t||!Number.isFinite(v)||v<0||v>=chances[source])return '';
    const d=ch&&khEco.read(ch),trades=d?.gather?.trades||[];
    const own=trades.length?byTier[t].filter(id=>trades.includes(catalog[id].job)&&!d.gather.plans?.known?.[id]&&!count(d,id)&&!pending(ch,id)):[];
    const list=own.length?own:byTier[t];
    return list[Math.min(list.length-1,Math.floor(v/chances[source]*list.length))]
  }
/* @include economy/plans/ledger.js */
/* @include economy/plans/panel.js */
  return {catalog,stockMax,count,pending,change,valid,roll,chances:Object.freeze(chances),learn,inspect,open,obtain}
})());
khEco.get('market')?.addPlans?.(Object.values(khEco.get('plans').catalog));
