  const style=`<style>
    #s-pop .pop:has(.khCraft){width:100%;max-width:736px;padding:9px 13px 10px}
    #s-pop .pop:has(.khCraft) #pbtns{margin-top:0}
    .khCraft{font:13px/1.34 "Microsoft YaHei",sans-serif;text-align:left;display:flex;flex-direction:column;gap:6px}
    .khCraft header,.khCraft footer,.khCraft .kcFlex{display:flex;align-items:center;gap:7px}
    .khCraft header{border-bottom:1px solid #5a4a33;padding-bottom:5px}
    .khCraft h3{margin:0 auto 0 0;font:700 18px var(--serif);letter-spacing:2px;color:#efdbab}
    .khCraft b{font:600 15px var(--serif);color:#f1ddaf}
    .khCraft small{display:block;color:#c1b299;font-size:12px}
    .khCraft button{white-space:nowrap;border-radius:3px;min-height:34px;font-size:14px;padding:4px 10px;letter-spacing:0}
    .khCraft .btn.on{color:#ffdfa0;border-color:#bf954c;background:linear-gradient(100deg,#54371f,#30271a)}
    .khCraft .btn:disabled{opacity:.52}
    .khCraft .kcFlex>*{flex:1}
    .khCraft .kcFlex button{padding:4px 3px}
    .khCraft .kcSheet{display:grid;grid-template-columns:28% 1fr;gap:12px}
    .khCraft .kcList{display:grid;gap:5px}
    .khCraft .kcList button,.khCraft .kcPart{display:flex;align-items:center;gap:7px;text-align:left;min-width:0}
    .khCraft svg,.khCraft canvas{flex:none}
    .khCraft .kcList button{padding:3px 6px;min-height:47px}
    .khCraft .kcList small{margin-top:2px}
    .khCraft .kcDetail{background:#14110e80;border:1px solid #493929;padding:7px 9px;display:flex;flex-direction:column;justify-content:space-between;gap:4px}
    .khCraft .kcDetail p{margin:0;min-height:34px;line-height:1.36;color:#e2cfaf}
    .khCraft .kcDetail .kcCount{float:right;color:#bcad95;font-size:12px}
    .khCraft .kcDetail .kcPart{border-bottom:1px solid #382e23;gap:5px;min-height:33px;padding:2px 0;width:100%;font-size:13px}
    .khCraft .kcPart strong{margin-left:auto;font-family:var(--num);font-weight:500;font-size:14px}
    .khCraft .kcPart svg,.khCraft .kcPart canvas{width:26px;height:26px}
    .khCraft .kcNote{font-size:12px;flex:1;line-height:1.45;color:#c4b79e}
    .khCraft footer{border-top:1px solid #4b3d2b;padding-top:6px;min-height:41px}
    .khCraft footer .big{min-width:90px}
    .khCraft footer button{padding:3px 7px;font-size:13px}
    .khCraft .kcNote{min-width:100px}
    .khCraft .kcScroll{height:217px;overflow-y:auto;touch-action:pan-y}
    .khCraft .kcLine{display:flex;align-items:center;gap:9px;border-bottom:1px solid #3d3326;min-height:53px;padding:4px}
    .khCraft .kcLine span{flex:1;min-width:0}
    .khCraft .kcLine strong{font-family:var(--num);color:#e6c68c}
    .khCraft .kcEmpty{padding:30px 10px;color:#ccbea3;text-align:center;line-height:1.9}
    .khCraft .kcBar{display:flex;align-items:center;gap:9px;color:#d8bf93;font-size:12px}
    .khCraft .kcBar i{flex:1;height:5px;background:#4c4134;border-radius:3px;overflow:hidden}
    .khCraft .kcBar u{display:block;height:100%;background:#c3a25f}
  </style>`;
  function open(back,opts={}){
    const ch=CH,scene=G,portable=!!opts.bag;
    if(!ch||!back||(!portable&&khTownBusy(scene)))return;
    const matches=jobsList.filter(j=>jobs[j].raw.includes(opts.raw));
    let job=opts.job||jobsList.find(j=>jobs[j].raw[0]===opts.raw)||matches[0]||'forge';
    let t=opts.t||1,key=jobs[job].items[0],tab=portable?'stock':'make',batch=1,previous=null;
    let version=0;
    const btn=(id,name,on=false,disabled=false,main=false)=>`<button class="btn${main?' big':''}${on?' on':''}" data-k="${id}" ${disabled?'disabled':''}>${name}</button>`;
    const period=r=>r.minutes?r.minutes+' 分钟':'永久 · 只取最高档';
    const ico=k=>recipes[k]?icon(recipes[k]):`<canvas width="56" height="56" data-kc-mat="${k}"></canvas>`;
    const title=k=>recipes[k]?jobs[recipes[k].job].name+' · '+recipes[k].name:khEco.catalog[k].name;
    function draw(message='',failed=false,scroll=0){
      const v=++version,active=()=>v===version&&ch===CH&&scene===G&&SCREEN==='pop';
      const d=khEco.read(ch),w=d.gather.work,seq=w?.seq||0,at=clock(ch,w),skill=jobs[job],p=xp(w,job);
      const rank=tier(job,p),next=skill.need[rank]||limit,r=recipes[key+t],max=available(d,r);
      const inTown=!khTownBusy(scene),learned=trained(d,job),teacher=khEco.get('profession').find(job);
      const total=d.gather.trades?.length||0,plans=khEco.get('plans');
      let content='',actions='',hint='';
      if(tab==='make'){
        const nav=jobsList.map(j=>btn('job-'+j,jobs[j].name+(trained(d,j)?' ✓':''),j===job)).join('');
        const tabs=grades.map((s,i)=>btn('tier-'+(i+1),s+(i>=rank?' · '+skill.need[i]:''),i+1===t)).join('');
        const list=skill.items.map(k=>{
          const row=recipes[k+t],n=available(d,row);
          const book=t>1&&!d.gather.plans?.known['plan-'+row.id];
          const info=book?'未学 · 图纸 '+plans.count(d,'plan-'+row.id)+' 张':'持有 '+stock(w,row.id)+' · 可做 '+Math.min(99,n);
          return btn('item-'+k,icon(row)+'<span>'+row.name+'<small>'+info+'</small></span>',k===key)
        }).join('');
        const needs=r.input.map(([k,n])=>{
          const have=recipes[k]?stock(w,k):d.mats[k]||0,required=n*batch;
          const body=ico(k)+title(k)+(recipes[k]?' ›':'')+`<strong class="${have<required?'bad':'ok'}">${have} / ${required}</strong>`;
          return recipes[k]?`<button class="btn kcPart" data-k="part-${k}">${body}</button>`:`<div class="kcPart">${body}</div>`
        }).join('');
        const cost=`<div class="kcBar"><span>生产 ${total}/2　${learned?grades[rank-1]:'未学'}${skill.name}　熟练度 ${p} / ${limit}</span><i><u style="width:${p*100/next}%"></u></i>${rank<4?'距'+grades[rank]+'还差 '+(next-p):'特级熟练度达标'}</div>`;
        content=`<div class="kcFlex">${nav}</div>${cost}<div class="kcFlex">${tabs}</div>
          <div class="kcSheet"><div class="kcList">${list}</div>
          <div class="kcDetail"><p><span class="kcCount">持有 / 所需</span><b style="color:${hue[t-1]}">${label(r)}</b>　${r.slot} · ${period(r)}<br>${describe(r)}</p><div>${needs}</div></div></div>`;
        const sheet=t>1?plans.inspect(ch,'plan-'+r.id):null;
        const lock=!qualified(d,r),part=r.input.find(([k])=>recipes[k]&&stock(w,k)<batch);
        const missing=part||r.input.find(([k,n])=>!recipes[k]&&(d.mats[k]||0)<n*batch);
        const external=part&&!trained(d,recipes[part[0]].job);
        hint=!learned?(teacher?teacher.area+' · '+teacher.who+' 可传授'+skill.name:'回主城拜师后可制作'):
          sheet&&!sheet.learnedPlan?(sheet.canLearn?'图纸已持有，学习后才能制作。':sheet.learnReason+' · '+sheet.source):
          external?'缺少'+title(part[0])+'，可向其他工匠购买。':lock?'需'+skill.name+'熟练度 '+r.need:part?'还缺 '+(batch-stock(w,part[0]))+' 件，点选「'+title(part[0])+'」制作。':
          max<batch?(stock(w,r.id)+batch>stockLimit?'成品已达存放上限。':'原料不足，可在拍卖行补齐。'):
          (p<limit?'每件熟练度 +'+Math.min(limit-p,r.xp)+'。':'熟练度已满。')+(r.usedBy?'还可用于制作'+title(r.usedBy)+'。':'制品收入成品包。');
        const shop=khEco.get('market')?.open;
        actions=(previous?btn('previous','返回原配方'):'')+
          (sheet?btn('plan',sheet.learnedPlan?'已学图纸':sheet.canLearn?'学习图纸':'查看图纸',false,false,sheet.canLearn):
            teacher?btn('tutor',learned?'导师':'前往拜师'):'')+
          (shop?(!learned?btn('buy-'+r.id,'购买制品'):missing?btn('buy-'+missing[0],'买'+title(missing[0]).split(' · ').pop()):btn('market','拍卖行')):'')+
          (learned&&(!sheet||sheet.learnedPlan)?btn('batch',batch+' 件 ▾',false,max<2)+btn('make','制作 × '+batch,false,lock||max<batch,true):'')
      }else if(tab==='stock'){
        const rows=all.filter(row=>stock(w,row.id)).sort((a,b)=>b.t-a.t);
        content='<div class="kcScroll scroll">'+(rows.map(row=>{
          const packed=row.key==='pack'&&w.bag>=row.t;
          return `<div class="kcLine">${icon(row)}<span><b style="color:${hue[row.t-1]}">${label(row)}</b>　× ${stock(w,row.id)}<small>${describe(row)} · ${period(row)}${row.usedBy?' · 可制'+recipes[row.usedBy].name:''}</small></span>${!portable?btn('part-'+row.id,'配方')+btn('sell-'+row.id,'出售'):''}${btn('use-'+row.id,packed?'已装备':'使用',false,packed||!usable(ch))}</div>`
        }).join('')||'<div class="kcEmpty">还没有制品<br>在主城生产工坊用材料制作第一件商品。</div>')+'</div>';
        hint='同类效果只保留一种。战场和竞技场不生效。脱战后可在行囊整理中使用。';
      }else if(tab==='buff'){
        const rows=Object.values(w?.buffs||{}).filter(f=>left(f,at));
        content='<div class="kcScroll scroll">'+(rows.map(f=>{
          const row=recipes[f.id];
          return `<div class="kcLine">${icon(row)}<span><b>${label(row)}</b> · ${row.slot}<small>${describe(row)}</small></span><strong>余 ${Math.ceil(left(f,at)/60000)} 分钟</strong></div>`
        }).join('')+(w?.bag?`<div class="kcLine">${icon(recipes['pack'+w.bag])}<span>皮革背包 · 行囊 +${w.bag*2} 格</span><strong>永久</strong></div>`:'')||
          '<div class="kcEmpty">暂无生效制品<br>使用成品后，在此查看效果和剩余时间。</div>')+'</div>';
        hint='时长按现实时间计算。重新打开可刷新剩余时间。';
      }else{
        const tabs=grades.map((s,i)=>btn('tier-'+(i+1),s,i+1===t)).join('');
        const rows=jobsList.filter(j=>trained(d,j)).map(j=>{
          const q=order(j,t,at),row=recipes[q.id],n=stock(w,q.id),done=w?.orders[j]===q.day;
          return `<div class="kcLine">${icon(row)}<span><b>${label(row)}</b>　× 1<small>${jobs[j].buyer} · 持有 ${n}</small></span>
            <strong>${q.pay} 金</strong>${btn('part-'+q.id,'配方')}${btn('order-'+q.id,done?'已交付':'交付',false,done||!n)}</div>`
        }).join('');
        content=`<div class="kcFlex">${tabs}</div><div class="kcScroll scroll">${rows||'<div class="kcEmpty">向主城导师学习生产职业后，即可接取该门委托。</div>'}</div>`;
        hint='已学职业每天各一单，任选一档交付 1 件。每日零点（东八区）更换委托。'
      }
      const tabs=(portable?'':btn('makeTab','配方',tab==='make'))+btn('stock','成品包',tab==='stock')+
        btn('buff','生效中',tab==='buff')+(portable?'':btn('orders','委托',tab==='orders'));
      popup('',style+`<section class="khCraft"><header><h3>${portable?'随身制品':'生产工坊'}</h3>${tabs}${btn('back','返回')}</header>
        ${content}<footer><span class="kcNote" role="status"><span class="${message?(failed?'bad':'ok'):''}">${message||khEco.clockHint(at)||hint}</span></span>${actions}</footer></section>`,[]);
      const root=$('#pbody'),list=root.querySelector('.kcScroll');
      if(list)list.scrollTop=scroll;
      for(const cv of root.querySelectorAll('[data-kc-mat]'))khEco.get('art')?.icon?.(cv.getContext('2d'),cv.dataset.kcMat,28,28,54);
      function submit(a,text){
        if(!active())return;
        const ok=act(ch,{...a,seq});
        batch=1;
        draw(ok?text:khEco.clockHint(at)||'操作未完成，请核对库存、等级和存档。',!ok,list?.scrollTop||0)
      }
      for(const b of root.querySelectorAll('.btn'))b.onclick=()=>{
        if(!active()||!b.isConnected||b.disabled)return;
        const [op,k]=b.dataset.k.split('-');
        if(op==='back'){version++;return back()}
        if(op==='use'){
          const row=recipes[k],old=w.buffs[row.slot],replace=old&&left(old,at)?old.id:null;
          const use=()=>submit({kind:'use',id:k,replace},label(row)+'已生效 · '+period(row));
          if(!replace)return use();
          const top=list?.scrollTop||0;
          let asked=true;
          popup('替换'+row.slot+'效果？','<div class="note">'+label(recipes[replace])+'的剩余时间将清除。<br>使用'+label(row)+'后，'+describe(row)+'，持续 '+row.minutes+' 分钟。</div>',[
            {t:'取消',fn:()=>{if(active()&&asked){asked=false;draw('',false,top)}}},
            {t:'确认替换',big:true,fn:()=>{if(asked){asked=false;use()}}}
          ]);
          return
        }
        if(!portable&&inTown){
          if(op==='tutor')return khEco.get('profession').visit(job);
          if(op==='plan'){
            batch=1;version++;
            return plans.open(ch,'plan-'+r.id,id=>{
              if(CH!==ch||G!==scene)return;
              key=recipes[plans.catalog[id].recipe].key;draw()
            })
          }
          if(['market','buy','sell'].includes(op)){
            batch=1;version++;
            const top=list?.scrollTop||0;
            return khEco.get('market').open(()=>{if(CH===ch&&G===scene)draw('',false,top)},{mat:k,sell:op==='sell'})
          }
          if(op==='make')return submit({kind:op,id:r.id,count:batch},label(r)+' × '+batch+' 已收入成品包');
          if(op==='order'){
            const q=order(recipes[k].job,t,at);
            return submit({kind:'deliver',id:k,day:q.day},'已交付'+label(recipes[k])+'，获得 '+q.pay+' 金')
          }
        }
        if(op==='batch'){
          const n=Math.min(max,99);
          batch=batch===1?Math.min(n,5):batch<n?n:1;
          return draw()
        }
        batch=1;
        if(op==='part'){
          if(tab==='make')previous={job,t,key};
          const row=recipes[k];
          job=row.job;t=row.t;key=row.key;tab='make'
        }else if(op==='previous'&&previous){
          ({job,t,key}=previous);previous=null
        }else{
          previous=null;
          if(op==='job'){job=k;key=jobs[k].items[0]}
          if(op==='tier')t=+k;
          if(op==='item')key=k;
          if(['stock','buff','orders','makeTab'].includes(op))tab=op==='makeTab'?'make':op
        }
        draw()
      }
    }
    draw()
  }
