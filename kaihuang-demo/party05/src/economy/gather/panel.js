  const tips={
    mine:'留意山脚和崖边的矿脉。',herb:'草木茂盛的路边常有药草。',
    skin:'先拾完野兽的战利品，再靠近剥皮。',wood:'在林间寻找可伐的树木。',fish:'在岸边停步，留意水面的鱼群。'
  };
  const style=`<style>
    #s-pop .pop:has(.khGather){width:100%;max-width:660px;padding:10px 14px 12px}
    #s-pop .pop:has(.khGather) #ptitle{margin-bottom:4px}
    #s-pop .pop:has(.khGather) #pbtns{margin-top:9px}
    .khGather{display:grid;grid-template-columns:26% minmax(0,1fr);gap:12px;text-align:left}
    .khGather header{display:flex;align-items:center;justify-content:space-between;min-height:29px;border-bottom:1px solid #524633;color:#e6d2a9;font:600 15px var(--serif)}
    .khGather header small{font:12px var(--num);color:#d0ba8c}
    .khGather .btn{font-size:14px;min-height:36px;padding:5px 10px}
    .khGather nav .btn{width:100%;margin-top:4px;display:flex;align-items:center;justify-content:space-between;gap:4px;min-height:40px}
    .khGather nav .btn[aria-pressed=true]{border-color:#c8a86a;background:linear-gradient(90deg,#513825,#33281d);color:#ffe7ae}
    .khGather nav span{font:12px var(--num);letter-spacing:0}
    .khGather .kgStock{display:grid;grid-template-columns:34px minmax(0,1fr) minmax(68px,auto) 110px;gap:6px;align-items:center;border-bottom:1px solid #393126;min-height:46px}
    .khGather .kgStock canvas{width:32px;height:32px}
    .khGather .kgStock small{display:block;font-size:11px;color:#c8bca9}
    .khGather .kgStock b{font:600 15px var(--serif)}
    .khGather .kgStock span{text-align:right;font:14px var(--num);padding-right:5px}
    .khGather .kgStock .btn{letter-spacing:0;padding:4px;font-size:13px;color:#f2dbab}
    .khGather .kgTip{margin-top:6px;color:#d3c4aa;font-size:12px;line-height:1.42}
    .khGather .kgTip strong{font-weight:normal;color:#e8c860}
    .khGatherAsk{padding:10px 14px;text-align:center;font-size:14px}
  </style>`;
  function open(back){
    const ch=CH;
    if(!ch||khTownBusy(G))return;
    let key=khEco.read(ch).gather.skills?.[0]||skills[0];
    const active=()=>CH===ch&&SCREEN==='pop'&&!khTownBusy(G);
    function leave(){
      if(!active())return;
      popup('放弃'+names[key]+'？',`<div class="khGatherAsk">放弃后腾出一门名额，暂时不能再${names[key]}。<br>材料和熟练度保留，重新学习后可继续。</div>`,[
        {t:'取消',fn:()=>{if(active())show()}},
        {t:'确认放弃',big:true,fn:()=>{if(active())finish(study(ch,key,true),'已放弃'+names[key])}}
      ])
    }
    function finish(ok,text){
      show(ok?text:'未能保存，请检查存档后再试',!ok)
    }
    function show(message='',error=false){
      const {mats,gather:b}=khEco.read(ch),count=b.skills?.length||0,have=known(b,key),x=xpOf(b,key);
      const nav=skills.map(k=>`<button class="btn" data-k="pick-${k}" aria-pressed="${k===key}">
        ${names[k]}<span class="${known(b,k)?'ok':'dim'}">${known(b,k)?'已学':'未学'}</span></button>`).join('');
      const rows=need.map((min,i)=>{
        const id=key+(i+1),n=mats[id]||0,room=ch.pot+bottles[i]<=POT_MAX;
        return `<div class="kgStock">
          <canvas width="64" height="64" data-gather-icon="${id}"></canvas>
          <div><b style="color:${ink[key]}">${khEco.catalog[id].name}</b><small>${min?'熟练度 '+min:'入门'}${have&&x>=min?' · 可采':''}</small></div>
          <span>× ${num(n)}</span>
          <button class="btn" data-k="give-${id}" ${n<cost[i]||!room?'disabled':''}>${cost[i]} 份换 ${bottles[i]} 瓶</button>
        </div>`
      }).join('');
      const hint=!have&&count===2?'已学满两门。选中已学副职，放弃一门后可改学。':
        ch.pot===POT_MAX?'药水已满，使用后可再换。':'材料不占行囊。交给商铺可换药水，装不下整份时无法兑换。';
      const body=style+`<div class="khGather">
        <nav><header>副职<small>已学 ${count} / 2</small></header>${nav}</nav>
        <section><header>材料包 · ${names[key]}<small>治疗药水　${ch.pot} / ${POT_MAX}</small></header>
          ${rows}
          <div class="kgTip"><strong>熟练度 ${x} / ${maxXP}</strong>　${tips[key]}<br>
            <span role="status" class="${message?(error?'bad':'ok'):''}">${message||khEco.clockHint(b.at)||hint}</span></div>
        </section>
      </div>`;
      const buttons=[{t:'返回商铺',fn:()=>{if(active())back()}}];
      if(have)buttons.push({t:'放弃'+names[key],fn:leave});
      else if(count<2)buttons.push({t:'学习'+names[key],big:true,fn:()=>{
        if(active())finish(study(ch,key,false),'已学会'+names[key])
      }});
      popup('生活副职',body,buttons);
      const root=$('#pbody'),art=khEco.get('art');
      for(const cv of root.querySelectorAll('canvas[data-gather-icon]')){
        const c=cv.getContext('2d');
        if(art?.icon)art.icon(c,cv.dataset.gatherIcon,32,32,60);
        else seal(c,key,32,32,55)
      }
      for(const btn of root.querySelectorAll('.btn'))btn.onclick=()=>{
        if(!active()||!btn.isConnected||btn.disabled)return;
        const [op,k]=btn.dataset.k.split('-');
        if(op==='pick'){key=k;show()}
        else if(op==='give')finish(supply(ch,k),'治疗药水 +'+bottles[khEco.catalog[k].tier-1])
      }
    }
    show()
  }
