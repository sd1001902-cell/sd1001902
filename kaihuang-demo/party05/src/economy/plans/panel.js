  const style=`<style>
    #s-pop .pop:has(.khPlans){width:100%;max-width:720px;padding:10px 14px}
    .khPlans{font:14px/1.4 "Microsoft YaHei",sans-serif;text-align:left;color:#e7d6b5}
    .khPlans header,.khPlans footer,.khPlans button,.khPlans .kpRow{display:flex;align-items:center;gap:7px}
    .khPlans h3{font:700 18px var(--serif);color:#f2dcaa;margin:0 auto 0 0}
    .khPlans header,.khPlans .kpRow{border-bottom:1px solid #514331;padding-bottom:6px}
    .khPlans footer{border-top:1px solid #514331;padding-top:7px}
    .khPlans button{min-height:34px;padding:4px 8px;font-size:13px;border-radius:3px;letter-spacing:0;white-space:nowrap}
    .khPlans button:disabled{opacity:.52}
    .khPlans .kpGrid{display:grid;grid-template-columns:29% 1fr;gap:10px;margin:9px 0}
    .khPlans .kpList{display:grid;gap:5px}
    .khPlans .kpList button{min-height:56px;text-align:left}
    .khPlans button.on{border-color:#ca9d57;background:#4b321d}
    .khPlans .kpBox{background:#17130f9c;border:1px solid #52432f;padding:9px 11px;display:flex;flex-direction:column;gap:8px;justify-content:space-between}
    .khPlans b{font:600 16px var(--serif);color:#efd598}
    .khPlans .kpRow span{margin-left:auto}
    .khPlans small{display:block;color:#c9b995;font-size:12px}
    .khPlans footer small{flex:1;min-width:90px}
    .khPlans .kpTask{display:flex;align-items:center;gap:8px}
    .khPlans .kpTask div{flex:1}
  </style>`;
  function open(ch,id,back){
    if(ch!==CH||!validId(id)||typeof back!=='function'||khTownBusy(G))return;
    const g=G,m=khEco.get('market'),mentor=khEco.get('profession');
    let rev=0;
    const btn=(k,text,disabled=false,cls='')=>'<button class="btn '+cls+'" data-k="'+k+'" '+(disabled?'disabled':'')+'>'+text+'</button>';
    function draw(note='',fail=false){
      const v=++rev,active=()=>rev===v&&G===g&&CH===ch&&SCREEN==='pop'&&!khTownBusy(g);
      const d=khEco.read(ch),item=catalog[id],r=craft.recipes[item.recipe],job=craft.jobs[r.job];
      const q=inspect(ch,id),jobXP=d.gather.work?.xp?.[r.job]||0,tutor=mentor.find(r.job);
      const near=mentor.nearby(tutor,g),taught=d.gather.trades?.includes(item.job);
      const list=craft.atTier(r.job,r.t,r.legacy).map(row=>{
        const key='plan-'+row.id,a=catalog[key],s=inspect(ch,key);
        const title=craft.recipes[a.recipe].name;
        return btn(key,a.icon()+'<span>'+title+'<small>'+(s.learnedPlan?'已学':'未学')+' · '+s.planCount+' 张</small></span>',false,key===id?'on':'')
      }).join('');
      const task=!r.legacy||craft.priorTrades(d.gather).includes(r.job)?item.quest:null;
      const offer=(kind,desc,button,disabled)=>'<div class="kpTask"><div>'+desc+'</div>'+btn(kind,button,disabled)+'</div>';
      const place=tutor?tutor.area+' · '+tutor.who:'本职业导师';
      let body='';
      if(task){
        const basic=craft.recipes[task.item],have=d.gather.work?.stock[task.item]||0;
        body=offer('buy','导师售图 · '+item.price+' 金<small>'+place+'　每张限购一次</small>',q.bought?'已购买':'购买一张',!near||!taught||q.bought||ch.gold<item.price)+
          offer('quest','职业任务 · '+task.name+'<small>交付初级'+basic.name+' '+have+' / '+task.qty+'，奖励本图纸 1 张</small>',q.done?'已完成':'交付成品',!near||!taught||q.done||have<task.qty)
      }else{
        body='<div>图纸来源<small>'+(r.legacy?'旧版留存 · 也可向其他玩家购买':item.source)+'</small></div><div>使用后学会制作'+craft.grades[r.t-1]+r.name+'<small>'+craft.inspect(ch,r.id).description+'</small></div>'
      }
      const canTrade=!!m?.open&&!!m?.addPlans;
      const hint=note||(task&&!near?'前往'+place+'处购买或交任务。':q.learnedPlan?'配方已掌握，多余的图纸可出售。':q.canLearn?'学习将消耗 1 张图纸，永久掌握。':q.learnReason);
      const actions=(tutor&&(!taught||task&&!near)?btn('tutor','前往导师'):'')+
        (canTrade?(q.planCount?btn('sell','上架图纸'):btn('market','查拍卖行')):'')+
        btn('learn',q.learnedPlan?'已学会':'学习图纸',!q.canLearn,'big');
      popup('',style+'<section class="khPlans"><header><h3>'+job.name+' · '+craft.grades[r.t-1]+'图纸</h3>'+
        '<small>熟练度 '+jobXP+' / '+r.need+'　持有 '+num(ch.gold)+' 金</small>'+btn('back','返回')+'</header>'+
        '<div class="kpGrid"><div class="kpList">'+list+'</div><div class="kpBox"><div class="kpRow"><b>'+item.name+
        '</b><span>持有 '+q.planCount+' 张</span></div>'+body+'</div></div><footer><small role="status" class="'+(fail?'bad':note?'ok':'')+'">'+hint+'</small>'+actions+'</footer></section>',[]);
      for(const b of $('#pbody').querySelectorAll('.btn'))b.onclick=()=>{
        if(!active()||b.disabled||!b.isConnected)return;
        const k=b.dataset.k;
        if(k==='back'){rev++;return back(id)}
        if(validId(k)){id=k;return draw()}
        if(k==='tutor'){rev++;return mentor.visit(r.job)}
        if(k==='market'||k==='sell'){
          rev++;
          return m.open(()=>{if(G===g&&ch===CH)draw()},{mat:id,sell:k==='sell'})
        }
        if(!['buy','quest','learn'].includes(k))return;
        const msg=k==='learn'?'消耗 1 张'+item.name+'，永久掌握本配方。':
          k==='buy'?'花费 '+item.price+' 金购买 1 张'+item.name+'？':
          '交付初级'+craft.recipes[task.item].name+' × '+task.qty+'，领取 1 张'+item.name+'？';
        let confirm=true;
        popup(k==='learn'?'学习配方':k==='buy'?'购买图纸':'完成职业任务','<div class="note">'+msg+'</div>',[
          {t:'取消',fn:()=>{if(confirm&&active()){confirm=false;draw()}}},
          {t:k==='learn'?'确认学习':k==='buy'?'确认购买':'确认交付',big:true,fn:()=>{
            if(!confirm||!active())return;
            confirm=false;
            const ok=k==='learn'?learn(ch,id):obtain(ch,id,k);
            draw(ok?(k==='learn'?'已学会'+craft.grades[r.t-1]+r.name:'获得'+item.name+' × 1'):'操作未完成，请核对资格、库存和存档。',!ok)
          }}
        ])
      }
    }
    draw()
  }
