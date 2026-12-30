  const style=`<style>
    #s-pop .pop:has(.khPlans){width:100%;max-width:720px;padding:11px 14px 12px}
    .khPlans{font-size:13px;line-height:1.45;text-align:left;color:#e2d4b8}
    .khPlans header,.khPlans footer{display:flex;align-items:center;gap:8px}
    .khPlans h3{font:700 19px var(--serif);letter-spacing:2px;color:#ffdf9c;margin:0 auto 0 0}
    .khPlans header{padding-bottom:7px;border-bottom:1px solid #8a673c}
    .khPlans footer{padding-top:8px}
    #ui .khPlans .btn{min-height:36px;padding:4px 12px;font:600 14px/1.25 var(--serif);letter-spacing:0;white-space:nowrap;color:#ebdab9;border:1px solid #796044;border-radius:4px;background:var(--kt-plank);box-shadow:0 2px 0 #0f0a07,inset 0 1px #fff1be29}
    #ui .khPlans .btn.big{color:#ffe9b8;border-color:#d9a45a;background:var(--kt-lacquer);box-shadow:0 2px 0 #1a0a08,inset 0 1px #ffe0a04d}
    #ui .khPlans button:disabled{opacity:.52}
    .khPlans .kpGrid{display:grid;grid-template-columns:29% minmax(0,1fr);gap:10px;margin:9px 0 0}
    .khPlans .kpList{display:grid;gap:6px;align-content:start}
    #ui .khPlans .kpList .btn{display:flex;align-items:center;gap:9px;min-height:62px;padding:6px 9px;text-align:left;font-size:15px;white-space:normal;border-color:#7a5c38;background:var(--kt-silk)}
    #ui .khPlans .kpList .btn.on{border-color:#f0cc82;color:#ffe9b8;background:linear-gradient(100deg,#6a3a1d,#3a2215);box-shadow:0 0 0 1px #a8763a}
    .khPlans .kpList svg{flex:none;width:40px;height:40px}
    .khPlans .kpBox{padding:9px 11px;display:grid;gap:8px;align-content:start}
    .khPlans b{font:600 17px var(--serif);color:#ffe2a4}
    .khPlans .kpRow{display:flex;align-items:center;gap:10px;padding-bottom:7px;border-bottom:1px solid #5b452c}
    .khPlans .kpRow span{margin-left:auto}
    .khPlans .kpRow svg{width:34px;height:34px}
    .khPlans small{display:block;color:#cbb88f;font-size:13px}
    .khPlans footer small{flex:1;min-width:90px}
    .khPlans .kpTask{display:flex;align-items:center;gap:11px;font:600 15px/1.4 var(--serif);color:#f3e2bd}
    .khPlans .kpTask small{font-weight:400}
    .khPlans .kpTask div{flex:1;min-width:0}
    .khPlans .kpFace{position:relative;flex:none;width:52px;height:52px;overflow:hidden;display:grid;place-items:center;border:1px solid #b58c54;border-radius:4px;background:radial-gradient(circle at 50% 40%,#6b4a2a,#1b120c);box-shadow:inset 0 0 10px #0008}
    .khPlans .kpFace svg{width:40px;height:40px}
    .khPlans .kpFace canvas{position:absolute;left:-39px;top:-34px;width:130px;height:136px}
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
      const offer=(kind,face,desc,button,disabled)=>'<div class="kpTask"><span class="kpFace'+(face?'':' khEffigy')+'" aria-hidden="true">'+(face||'<canvas width="352" height="368"></canvas>')+'</span><div>'+desc+'</div>'+btn(kind,button,disabled)+'</div>';
      const place=tutor?tutor.area+' · '+tutor.who:'本职业导师';
      let body='';
      if(task){
        const basic=craft.recipes[task.item],have=d.gather.work?.stock[task.item]||0;
        body=offer('buy',tutor&&G?.pine?'':item.icon(),'导师售图 · '+item.price+' 金<small>'+place+'　每张限购一次</small>',q.bought?'已购买':'购买一张',!near||!taught||q.bought||ch.gold<item.price)+
          offer('quest',craft.icon(basic),'职业任务 · '+task.name+'<small>交付初级'+basic.name+' '+have+' / '+task.qty+'，奖励本图纸 1 张</small>',q.done?'已完成':'交付成品',!near||!taught||q.done||have<task.qty)
      }else{
        body='<div class="kpTask"><span class="kpFace" aria-hidden="true">'+item.icon()+'</span><div>图纸来源<small>'+(r.legacy?'旧版留存 · 也可向其他玩家购买':item.source)+'</small></div></div><div class="kpTask"><span class="kpFace" aria-hidden="true">'+craft.icon(r)+'</span><div>使用后学会制作'+craft.grades[r.t-1]+r.name+'<small>'+craft.inspect(ch,r.id).description+'</small></div></div>'
      }
      const canTrade=!!m?.open&&!!m?.addPlans;
      const hint=note||(task&&!near?'前往'+place+'处购买或交任务。':q.learnedPlan?'配方已掌握，多余的图纸可出售。':q.canLearn?'学习将消耗 1 张图纸，永久掌握。':q.learnReason);
      const actions=(tutor&&(!taught||task&&!near)?btn('tutor','前往导师'):'')+
        (canTrade?(q.planCount?btn('sell','上架图纸'):btn('market','查拍卖行')):'')+
        btn('learn',q.learnedPlan?'已学会':'学习图纸',!q.canLearn,'big');
      popup('',style+'<section class="khPlans"><header><h3>'+job.name+' · '+craft.grades[r.t-1]+'图纸</h3>'+
        '<small>熟练度 '+jobXP+' / '+r.need+'　持有 '+num(ch.gold)+' 金</small>'+btn('back','返回')+'</header>'+
        '<div class="kpGrid"><div class="kpList">'+list+'</div><div class="ktSilk kpBox"><div class="kpRow">'+craft.icon(r)+'<b>'+item.name+
        '</b><span>持有 '+q.planCount+' 张</span></div>'+body+'</div></div><footer><small role="status" class="'+(fail?'bad':note?'ok':'')+'">'+hint+'</small>'+actions+'</footer></section>',[]);
      if(task&&tutor&&G?.pine)khHostPaint($('#pbody'),tutor);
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
        const line=(name,value)=>'<div class="plLine">'+name+'<em>'+value+'</em></div>',made=craft.grades[r.t-1]+r.name;
        const [head,plate,art,msg]=k==='learn'?['学习配方',{bg:'bench',cap:'新配方',seal:'学艺'},khPlateOn(item.icon()+craft.icon(r),'plScroll'),
            '<div class="note">永久掌握'+made+'的配方。</div>'+line('消耗','1 张'+item.name)]:
          k==='buy'?['购买图纸',{bg:'scroll',cap:'导师售图',seal:'购入'},khPlateOn(item.icon()+craft.icon(r),'plScroll'),
            '<div class="note">购买 1 张'+item.name+'？</div>'+line('花费',item.price+' 金')]:
          ['完成职业任务',{bg:'forge',cap:'交付成品',seal:'交差'},khPlateOn(craft.icon(craft.recipes[task.item])),
            '<div class="note">'+task.name+'</div>'+line('交付','初级'+craft.recipes[task.item].name+' × '+task.qty)+line('领取','1 张'+item.name)];
        let confirm=true;
        KhPlate.page(head,plate,art+msg,[
          {t:k==='learn'?'确认学习':k==='buy'?'确认购买':'确认交付',big:true,fn:()=>{
            if(!confirm||!active())return;
            confirm=false;
            const ok=k==='learn'?learn(ch,id):obtain(ch,id,k);
            draw(ok?(k==='learn'?'已学会'+craft.grades[r.t-1]+r.name:'获得'+item.name+' × 1'):'操作未完成，请核对资格、库存和存档。',!ok)
          }},
          {t:'取消',fn:()=>{if(confirm&&active()){confirm=false;draw()}}}
        ])
      }
    }
    draw()
  }
