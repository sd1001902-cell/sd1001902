  const tips={
    mine:'留意山脚和崖边的矿脉。',herb:'草木茂盛的路边常有药草。',
    skin:'先拾完野兽的战利品，再靠近剥皮。',wood:'在林间寻找可伐的树木。',fish:'点鱼群抛竿，浮漂下沉后 3 秒内提竿。'
  };
  // 导师和底栏共用工坊，返回位置由调用方保留。随身工坊不开放主城服务。
  function open(back,selected){
    return craft.open(back,{gather:true,skill:selected})
  }
  const style=`<style>
    .khGather .kcTrades canvas{width:36px;height:36px;filter:drop-shadow(0 2px 2px #0a0705)}
    .khGather .kcBook{padding:11px;gap:9px}
    .khGather .kcLead{min-height:75px;gap:8px;padding:6px;background:linear-gradient(118deg,#25493e,#1c302a 70%,#323125)}
    .khGather .kcScene{opacity:.65;mask-image:linear-gradient(90deg,transparent 38%,#000)}
    .khGather .kcLead canvas{width:59px;height:59px;filter:drop-shadow(0 2px 3px #08110f)}
    .khGather .kcLead b,.khGather .kcLead small{color:#f7e6bd;text-shadow:0 1px 3px #080805}
    .khGather .kcLead small{color:#b4ebce;margin-top:3px}
    .khGather .kcLevel{margin-bottom:5px}
    .khGather .kgTip{border-top:1px solid #53422e;padding-top:8px;line-height:1.55;color:#d6c8b0}
    .khGather .kgUses{margin-top:auto;color:#cabb9e}
    .khGather .kgUses b{color:#e6c583;font-size:13px;margin-right:7px}
    .khGather .kgLedger{display:grid;grid-template-rows:30px repeat(4,minmax(0,1fr));padding:6px 14px 10px}
    .khGather .kgCap{display:flex;align-items:center;justify-content:space-between;padding:0 3px;color:#ceb682;border-bottom:1px solid #856637}
    .khGather .kgStock{display:grid;grid-template-columns:42px 1fr auto auto;align-items:center;gap:10px;padding:0 4px;border-bottom:1px solid #493c2b;background:linear-gradient(90deg,#edc57c08,transparent)}
    .khGather .kgStock canvas{width:42px;height:42px;padding:1px;background:radial-gradient(#393829,#151310);border:1px solid #726048;border-radius:4px}
    .khGather .kgStock small{margin-top:2px}
    .khGather .kgStock small.ok{color:#98d8b6}
    .khGather .kgStock strong{color:#edd098;font-size:15px;font-weight:500;padding-right:6px}
    .khGather .kgStock .btn{font-size:13px;padding:5px 9px;color:#f3d8a0}
    @container craft (max-width:720px){
      .khGather .kcBook{padding:8px;gap:6px}
      .khGather .kcLead{min-height:63px;gap:5px}
      .khGather .kcLead canvas{width:49px;height:49px}
      .khGather .kgTip{padding-top:6px}
      .khGather .kgLedger{padding:3px 8px 6px}
      .khGather .kgStock{grid-template-columns:36px 1fr auto auto;gap:6px}
      .khGather .kgStock canvas{width:36px;height:36px}
      .khGather .kcTrades canvas{width:32px;height:32px}
    }
  </style>`;
  function panel(d,selected,btn,ico,sceneArt){
    const {mats,gather:b}=d,key=skills.includes(selected)?selected:b.skills?.[0]||skills[0];
    const have=known(b,key),x=xpOf(b,key),level=rank(b,key),tutor=khEco.get('profession').find(key);
    const nav=skills.map(k=>{
      const learned=known(b,k);
      return btn('pick-'+k,ico(k+'1')+'<span>'+names[k]+'<small class="'+(learned?'ok':'')+'">'+
        (learned?grades[rank(b,k)-1]:'未拜师')+'</small></span>',k===key)
    }).join('');
    const next=have?(level<4?'升'+grades[level]+'需'+gap(b,key,level):'已达特级'):
      x?'重学保留'+grades[level-1]+'进度':'拜师后从初级开始';
    const uses=Object.values(craft.jobs).filter(j=>j.raw.includes(key)).map(j=>j.name).join('、');
    const rows=need[key].map((min,i)=>{
      const id=key+(i+1),ready=have&&level>i;
      return `<div class="kgStock">${ico(id)}
        <div><b style="color:${ink[key]}">${khEco.catalog[id].name}</b>
          <small class="${ready?'ok':''}">${grades[i]} · ${ready?'可采':min?levels[i]+' 级 / '+min+' 次':'需拜师'}</small></div>
        <strong>× ${num(mats[id]||0)}</strong>${btn('recipe-'+id,'查看配方 ›')}</div>`
    }).join('');
    const content=`<div class="kcSheet khGather" data-skill="${key}">
      <nav class="kcTrades">${nav}</nav>
      <div class="kcBook">
        <div class="kcLead">${sceneArt}<canvas width="120" height="120" data-kc-node="${key}"></canvas>
          <div><b>${names[key]}</b><small>${have?grades[level-1]:'未拜师'}</small></div></div>
        <div><div class="kcBar">熟练度 ${x} / ${maxXP}</div><i class="kcLevel"><u style="width:${x*100/maxXP}%"></u></i>
          <small>${next}</small></div>
        <div class="kgTip">${tips[key]}</div>
        <div class="kgUses"><b>用途</b>${uses}</div>
      </div>
      <div class="kgLedger"><div class="kgCap"><b>材料包 · ${names[key]}</b><span>采集已学 ${b.skills?.length||0} / 2 门</span></div>${rows}</div>
    </div>`;
    const full=!have&&b.skills?.length===2;
    const hint=khEco.clockHint(b.at)||(tutor?names[key]+'导师 · '+tutor.who+'　'+tutor.area+(full?'　已学满两门，先找原导师转行。':''):'请回主城拜师');
    const actions=tutor?btn('findTutor','找'+names[key]+'导师',false,false,true):'';
    return {key,content,actions,hint,style}
  }
