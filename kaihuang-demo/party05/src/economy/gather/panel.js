  const tips={
    mine:'留意山脚和崖边的矿脉。',herb:'草木茂盛的路边常有药草。',
    skin:'先拾完野兽的战利品，再靠近剥皮。',wood:'在林间寻找可伐的树木。',fish:'点鱼群抛竿，浮漂下沉后 3 秒内提竿。'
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
  </style>`;
  function open(back,selected){
    const ch=CH;
    if(!ch||khTownBusy(G))return;
    let key=selected||khEco.read(ch).gather.skills?.[0]||skills[0];
    const active=()=>CH===ch&&SCREEN==='pop'&&!khTownBusy(G);
    function show(){
      const {mats,gather:b}=khEco.read(ch),count=b.skills?.length||0,have=known(b,key),x=xpOf(b,key);
      const nav=skills.map(k=>`<button class="btn" data-k="pick-${k}" aria-pressed="${k===key}">
        ${names[k]}<span class="${known(b,k)?'ok':'dim'}">${known(b,k)?grades[rank(b,k)-1]:'未学'}</span></button>`).join('');
      const level=rank(b,key),next=need[key][level];
      const progress=have?(next?grades[level]+'需'+gap(b,key,level):'已达特级'):x?'重学保留'+grades[level-1]:'学习后从初级开始';
      const uses=Object.values(craft.jobs).filter(j=>j.raw.includes(key)).map(j=>j.name).join('、');
      const rows=need[key].map((min,i)=>{
        const id=key+(i+1),n=mats[id]||0;
        return `<div class="kgStock">
          <canvas width="64" height="64" data-gather-icon="${id}"></canvas>
          <div><b style="color:${ink[key]}">${khEco.catalog[id].name}</b><small>${grades[i]} · ${have&&level>i?'可采':min?levels[i]+' 级 / '+min+' 次':'入门'}</small></div>
          <span>× ${num(n)}</span>
          <button class="btn" data-k="recipe-${id}">查看配方 ›</button>
        </div>`
      }).join('');
      const tutor=khEco.get('profession').find(key);
      const hint='用于'+uses+'。'+(tutor?tutor.area+' · '+tutor.who+(have?'':'，前往拜师'):'请返回主城拜师');
      const body=style+`<div class="khGather">
        <nav><header>副职<small>已学 ${count} / 2</small></header>${nav}</nav>
        <section><header>材料包 · ${names[key]}<small>${progress}</small></header>
          ${rows}
          <div class="kgTip"><strong>熟练度 ${x} / ${maxXP}</strong>　${tips[key]}<br>
            <span role="status">${khEco.clockHint(b.at)||hint}</span></div>
        </section>
      </div>`;
      const buttons=[{t:selected?'返回导师':'返回商铺',fn:()=>{if(active())back()}}];
      if(tutor)buttons.push({t:'找'+names[key]+'导师',fn:()=>{if(active())khEco.get('profession').visit(key)}});
      buttons.push({t:'生产工坊',big:true,fn:()=>{if(active())craft.open(show,{raw:key})}});
      popup('生活副职 · 采集与生产各选两门',body,buttons);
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
        else if(op==='recipe')craft.open(show,{raw:key,t:khEco.catalog[k].tier})
      }
    }
    show()
  }
