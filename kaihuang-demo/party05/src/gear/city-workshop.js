// 从角色和背包只发起寻路。回到岗位后由主城入口带着实物编号打开服务。
function khWorkshopGuide(kind,uid){
  if(typeof khCityGuide==='function')return khCityGuide(kind,uid);
  const place={smith:'铁匠',reforge:'铸造大师',quarter:'军需官',shop:'杂货商',style:'幻化师',keystone:'秘境使者'};
  toast('请在主城找'+place[kind]+'办理');
  return false
}
function khWorkshop(tab='tidy'){
  if(tab==='tidy')return khWorkPanel('sale',khFitBack);
  const kind={buy:'shop',set:'quarter',hero:'quarter',reforge:'reforge',smith:'smith',dawn:'style',stone:'keystone'}[tab];
  return kind?khWorkshopGuide(kind):false
}
function khCityWorkshop(kind,back,uid){
  if(!CH||typeof back!=='function')return false;
  if(kind==='reforge')return khReforgeOpen(CH,uid,back);
  if(!['smith','quarter','shop','style','keystone'].includes(kind))return false;
  return khWorkPanel(kind,back)
}

// 回执属于刚刷新的服务页。切换或关闭页面时和标题一起移除，避免挡住下一个动作。
function khWorkReceipt(text){
  const title=$('#ptitle');
  if(!title?.appendChild)return;
  const note=document.createElement('small');
  note.setAttribute?.('role','status');note.textContent=text;title.appendChild(note)
}

const KH_WORK_STYLE=`<style>
#s-pop .pop:has(.kwRoom){width:600px;max-width:100%;padding:12px 15px 13px}
#s-pop .pop:has(.kwRoom) h2 small{letter-spacing:0;font:600 14px var(--serif);color:#a4db9a}
#s-pop .pop:has(.kwRoom) #pbtns{gap:8px;margin-top:10px}
.kwRoom{font-variant-numeric:tabular-nums;text-align:left;font-size:13px;color:#e2d4b6}
.kwRoom .kwLine,.kwRoom .kwCard,.kwRoom .kwTab,.kwRoom .kwFlow{display:flex;gap:9px;align-items:center}
.kwRoom .kwLine{justify-content:space-between;padding:6px 11px;border:1px solid #7a5c38;border-radius:4px;background:var(--kt-silk);font:600 15px/1.4 var(--serif);color:#f0dfba}
.kwRoom .kwHint{color:#d2c19f;font-size:13px;padding:6px 3px;line-height:1.45}
.kwRoom .kwCard{padding:5px 9px;width:100%;min-height:52px;text-align:left;border:1px solid #7a5c38;border-radius:4px;background:var(--kt-silk)}
.kwRoom .kwCard:has(:checked){border-color:#f0cc82;background:linear-gradient(100deg,#5e371e,#2c1d14)}
.kwRoom .kwCard input{accent-color:#ebc272;width:19px;height:19px;margin:0 3px 0 0;flex:none}
.kwRoom .kwIcon{display:inline-flex;border:1px solid var(--tone);background:radial-gradient(color-mix(in srgb,var(--tone) 32%,#17110d),#120d0a);border-radius:4px;box-shadow:inset 0 0 6px #0008}
.kwRoom .kwName{flex:1;min-width:0;line-height:1.4}
.kwRoom .kwName b{display:block;overflow-wrap:anywhere;font:600 15px/1.35 var(--serif)}
.kwRoom:not(.khRf) small{display:block;font-size:13px;color:#cdbb96}
.kwRoom .kwAction{text-align:right;flex:none;color:#f0cc82}
.kwRoom .kwEmpty{padding:34px 5px;text-align:center;border:1px solid #7a5c38;border-radius:4px;background:var(--kt-silk);color:#e0cda3;font:600 16px var(--serif)}
.kwRoom .kwEmpty svg{display:block;width:44px;height:44px;margin:0 auto 8px}
.kwRoom .kwLine svg{width:21px;height:21px;vertical-align:middle;margin-right:5px}
.kwRoom .kwList{display:grid;gap:5px;max-height:182px;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#876840 #211b14}
.kwRoom .kwSets{grid-template-columns:1fr 1fr;gap:5px}
.kwRoom .kwSets .kwCard{padding:4px 8px 4px 5px;gap:8px;min-height:52px}
.kwRoom .kwCard:disabled .kwAction,.kwRoom .kwCard:disabled .kwName small{color:#b6a68a}
.kwRoom button.kwCard:not(:disabled):active{background:#4a3825;border-color:#dcb86c}
.kwRoom .kwTab{gap:6px;margin-bottom:7px}
#ui .kwRoom .kwTab .btn{flex:1;padding:4px 3px;letter-spacing:0;min-height:36px;font:600 14px/1.2 var(--serif);color:#ebdab9;border:1px solid #796044;border-radius:4px;background:var(--kt-plank)}
#ui .kwRoom .kwTab [aria-pressed=true]{color:#ffe7af;border-color:#dea85b;background:var(--kt-lacquer)}
.kwRoom .kwFlow{--pic:150px;position:relative;gap:16px;align-items:stretch}
.kwRoom .kwFlow>.ktPic{position:relative;inset:auto;flex:none;width:var(--pic);height:176px}
.kwRoom .kwFlow>.plGood{left:0;top:0;bottom:0;zoom:1;width:var(--pic)}
.kwRoom .kwFlow>div{flex:1;min-width:0;padding:12px 16px;display:grid;align-content:center;font:600 15px/1.65 var(--serif);color:var(--kt-ink);background:var(--kt-paper);border-radius:3px;box-shadow:inset 0 9px 12px -9px #7a4e1f,inset 0 -10px 13px -10px #7a4e1f}
.kwRoom .kwFlow h3{font:700 20px/1.35 var(--serif);margin:0 0 4px;color:var(--kt-title);letter-spacing:1px}
.kwRoom .kwFlow p{margin:4px 0 0;font:600 13px/1.6 var(--serif);color:var(--kt-soft)}
.kwRoom .kwFlow strong{color:#8f5a08;font:700 21px var(--num)}
.kwRoom .kwTone{display:inline-flex;width:60px;height:13px;transform:skewX(-18deg);border:1px solid #b88c52;vertical-align:middle;margin-left:10px}
.kwRoom .kwPay{margin-top:8px;padding:7px 11px;border:1px solid #7a5c38;border-radius:4px;background:var(--kt-silk);justify-content:space-between;display:flex;align-items:center;gap:6px;font:600 15px/1.4 var(--serif)}
.kwRoom .kwPay canvas{vertical-align:middle}
.kwRoom .bad{color:#ff907e}
</style>`;

// 城内分解与背包出售复用保护、编号核对和确认流程，两个界面各自只有一种去向。
function khWorkPanel(kind,back){
  const ch=CH,scene=G,sale=kind==='sale',cap=khBagCap(ch),gear=khGearEnsure(ch);
  const active=()=>CH===ch&&scene===G;
  if(khGearLocked(ch)){khFitNotice('请先脱离战斗。',back);return false}
  const icon=(id,size=34)=>'<span class="kwIcon" style="--tone:'+QCOL[ITEM[id].q]+'">'+cvs('data-it="'+id+'"',size)+'</span>';
  const box=(title,body,actions)=>popup(title,KH_WORK_STYLE+'<section class="kwRoom" data-work="'+kind+'">'+body+'</section>',actions);
  const exit={t:sale?'返回背包':'返回',fn:()=>{if(active())back()}};
  const again=()=>{if(active())khWorkPanel(kind,back)};
  const bind=(selector,fn)=>{
    for(const b of $$('#pbody '+selector))b.onclick=()=>{
      if(b.disabled||!active()||!b.isConnected)return;
      sfx('click');fn(b)
    }
  };
  const line=(name,value)=>'<div class="plLine">'+name+'<em>'+value+'</em></div>';
  function confirm(title,plate,msg,write,done,refresh=again,cancel=refresh){
    let pending=true;
    KhPlate.page(title,plate,msg,[
      {t:'确认'+title,big:true,fn:()=>{
        if(!pending||!active())return;
        pending=false;
        if(!khShopWrite(ch,write))return khFitNotice('操作未完成。请检查物品、费用与本机存储空间。',refresh);
        ITEM_SEL=null;
        const note=typeof done==='function'?done():done;
        refresh();khWorkReceipt(note)
      }},
      {t:'取消',fn:()=>{if(pending&&active()){pending=false;cancel()}}}
    ])
  }
  function spares(){
    const rows=khSpareRows(ch),verb=sale?'出售':'分解';
    const amount=x=>sale?ITEM[x.id].price:x.value,unit=sale?' 金':' 精粹';
    const chosen=new Set(rows.filter(x=>!x.own).map(x=>x.uid));
    const selected=()=>rows.filter(x=>chosen.has(x.uid));
    const summary=parts=>parts.length+' 件 · +'+num(parts.reduce((s,x)=>s+amount(x),0))+unit;
    function show(top=0){
      const title=sale?'批卖紫装':'紫装分解';
      const owned=sale?'金币 '+num(ch.gold):'山海精粹 '+num(ch.khEssence||0);
      const head='<div class="kwLine"><span>'+khMenuArt.icon(sale?'sell':'raw')+owned+'</span><b data-work-total class="gold">'+summary(selected())+'</b></div>';
      const hint='<div class="kwHint">只列闲置紫装。方案、心愿和待选洗练受保护。自用旧套装、未绑定或损坏的装备需手选。</div>';
      const list=rows.map(x=>'<label class="kwCard"><input type="checkbox" data-scrap="'+x.i+'"'+(chosen.has(x.uid)?' checked':'')+'>'+
        icon(x.id)+'<span class="kwName"><b>'+itName(x.id)+'</b><small>背包 '+(x.i+1)+' · 装等 '+ITEM[x.id].il+' · '+khWorkPieceText(gear.bag[x.i],ch)+'</small></span>'+
        '<span class="kwAction">+'+num(amount(x))+unit+'</span></label>').join('');
      const empty='<div class="kwEmpty">'+khMenuArt.icon('gear')+'暂无可'+verb+'的闲置紫装</div>';
      const actions=[];
      if(sale&&ch.khEco?.gather?.work)actions.push({t:'随身制品',fn:()=>{if(active())khEco.get('craft').open(again,{bag:true})}});
      if(sale)actions.push({t:'去分解 ›',fn:()=>{if(active())khWorkshopGuide('smith')}});
      if(rows.length)actions.unshift({t:verb+'所选',big:true,fn:()=>{
        if(!active())return;
        const parts=selected();
        if(!parts.length)return toast('先选择装备');
        const scroll=$('#pbody .kwList')?.scrollTop||0,gain=summary(parts);
        confirm(verb,{bg:sale?'shop':'furnace',it:parts.map(x=>x.id),cap:sale?'一并卖掉':'投入炉火',seal:verb},
          '<div class="note">'+verb+' '+parts.length+' 件紫装。'+verb+'后无法找回这些装备。</div>'+line('获得',gain.split(' · ')[1]),()=>khSalvage(ch,parts,sale),
          '已'+verb+' '+gain,again,()=>show(scroll))
      }});
      actions.push(exit);
      box(title,head+hint+'<div class="kwList scroll">'+(list||empty)+'</div>',actions);
      const listEl=$('#pbody .kwList');
      if(listEl)listEl.scrollTop=top;
      if(!rows.length)return;
      const toggle=()=>{
        const button=$('#pbtns .big'),total=$('#pbody [data-work-total]');
        if(button)button.disabled=!chosen.size;
        if(total)total.textContent=summary(selected())
      };
      const byIndex=new Map(rows.map(x=>[x.i,x.uid]));
      for(const el of $$('#pbody [data-scrap]'))el.onchange=()=>{
        if(!active()||!el.isConnected)return;
        const uid=byIndex.get(+el.dataset.scrap);
        if(el.checked)chosen.add(uid);else chosen.delete(uid);
        toggle()
      };
      toggle()
    }
    show()
  }
  function quarter(tab=1){
    const hero=tab==='hero',tier=hero?3:tab,cost=hero?KH_HERO_UP_COST:tier*30+30;
    const stock=hero?ch.khShards||0:ch.khEssence||0,material=hero?'晨星碎片':'山海精粹';
    const missing=ch.lv<LV_CAP?LV_CAP+' 级可兑换':ch.bag.length>=cap?'背包已满':stock<cost?'还差 '+(cost-stock)+' 精粹':'';
    const head='<nav class="kwTab">'+[...KH_TIERS,'hero'].map(t=>
      '<button class="btn" aria-pressed="'+(tab===t)+'" data-work-tier="'+t+'">'+(t==='hero'?'T3 升英雄':'T'+t+' 兑换')+'</button>').join('')+'</nav>'+
      '<div class="kwLine"><span>'+khMenuArt.icon(hero?'raw':'gear')+material+' <b class="gold">'+num(stock)+'</b>　每件 '+cost+'</span>'+
      (hero?'<small>每周限升一件 · 保留绿字、绑定和耐久</small>':missing?'<b class="bad">'+missing+'</b>':'<small>背包余 '+(cap-ch.bag.length)+' 格 · 选部位兑换</small>')+'</div>';
    const cards=[];
    for(const s of KH_WEAVE_PARTS.filter(Boolean)){
      const id='set'+tier+'_'+ch.cls+'_'+s,it=ITEM[id];
      if(!hero){
        cards.push({id,why:missing||!mayEquip(ch,it),label:SLOT_N[s]+' · 装等 '+it.il+' · '+khDropBindLabel(it,'reward'),action:hasItem(ch,id)?'已有':'兑换'});
      }else{
        const copies=khHeroCopies(ch,id),next=ITEM[khHeroItemId(id)];
        if(!copies.length)cards.push({id,why:khHeroUpWhy(ch,id),label:SLOT_N[s]+' · 装等 '+it.il+' → '+next.il+' · '+khDropBindLabel(next,'reward')});
        for(const {p,i} of copies){
          const label=(i===undefined?'已穿戴':'背包 '+(i+1))+' · '+khWorkPieceText(p,ch);
          cards.push({id,uid:p.uid,why:khHeroUpWhy(ch,id,p.uid),label,action:'装等 '+it.il+' → '+next.il})
        }
      }
    }
    if(hero)cards.sort((a,b)=>Number(!!b.uid)-Number(!!a.uid));
    const list=cards.map(({id,label,why,action},i)=>
      '<button class="kwCard" data-work-set="'+i+'"'+(why?' disabled':'')+'>'+icon(id)+
      '<span class="kwName"><b>'+itName(id)+'</b><small>'+esc(label)+'</small></span>'+
      '<span class="kwAction">'+esc(hero&&why?why:action)+(why?'':' ›')+'</span></button>').join('');
    box('军需官 · 套装',head+'<div class="kwList scroll'+(hero?'':' kwSets')+'" style="margin-top:6px">'+list+'</div>',[exit]);
    bind('[data-work-tier]',b=>quarter(b.dataset.workTier==='hero'?'hero':+b.dataset.workTier));
    bind('[data-work-set]',b=>{
      const {id,uid,why,label}=cards[+b.dataset.workSet],againTab=()=>quarter(tab);
      if(why)return;
      const price=cost+' '+material;
      if(hero){
        const next=ITEM[khHeroItemId(id)];
        confirm('升英雄',{bg:'altar',it:next.id,cap:'晨星入炉',seal:'升阶'},'<div class="note">'+itName(id)+' 升为 '+itName(next.id)+'，用去本周名额。<small>'+esc(label)+'</small></div>'+
          line('装等',ITEM[id].il+' → '+next.il)+line('消耗',price),
          ()=>khHeroUp(ch,id,uid),()=>{khChime('relic',4);if(G)syncHero();return '已升成 '+next.n},againTab)
      }else{
        confirm('兑换',{bg:'hall',it:id,cap:SLOT_N[ITEM[id].slot],seal:'兑换'},'<div class="note">换一件 '+itName(id)+'，收入背包。<small>'+esc(label)+'</small>'+(hasItem(ch,id)?'<span class="bad">已有同款，仍要再换一件吗？</span>':'')+'</div>'+line('消耗',price),
          ()=>khForge(ch,id),'已收入背包',againTab)
      }
    })
  }
  function service(){
    let title,verb,plate,on='',body,why='',cost,question,write,done;
    if(kind==='shop'){
      const base=khBaseBag(ch),full=base>=96;
      title='背包扩容';verb='扩容';cost=base===48?20000:80000;
      plate={bg:'stone',cap:'行囊',seal:'扩容'};on=khPlateOn(khMenuArt.icon('bag'));
      body='<h3>装备格 <strong>'+cap+(full?'':' → '+(cap+24))+'</strong></h3>'+
        '已用 '+ch.bag.length+' 格 · 基础 '+base+' 格'+(base===cap?'':' · 制品加成 +'+(cap-base)+' 格')+
        '<p>每次增加 24 格。基础容量最高 96 格，制品加成另计。</p>';
      if(full)why='基础容量已满级';
      question='将装备容量永久扩至 '+(cap+24)+' 格';
      write=()=>khUtility(ch,'bag',cap);done='已扩到 '+(cap+24)+' 格'
    }else if(kind==='style'){
      const dye=KH_DYES.dawn;
      title='曙金染色';verb='解锁';cost=30000;
      plate={bg:'mirror',cap:'曙金',seal:'染色'};on=khPlateOn(cvs('data-work-dye aria-label="曙金试色"',150,176),'plHost');
      body='<h3>曙金<span class="kwTone" style="background:linear-gradient(90deg,'+dye.dark+' 30%,'+dye.c+' 30% 82%,'+dye.trim+' 82%)"></span></h3>'+
        '本角色永久可用<p>在「角色 · 幻化」中为装备染色。<br>专属配色保留原貌，装备属性不变。</p>';
      if(ch.khDawn)why='已解锁曙金';
      question='永久解锁曙金染色';write=()=>khUtility(ch,'dawn');done='已解锁曙金染色'
    }else{
      const key=ch.keystone,dg=key?.dg;
      title='镇石换本';verb='换本';cost=5000;
      plate={bg:'gate',ui:'dg',col:'#9fd8e0',cap:key?ksDgN(dg):'镇石',seal:'换本'};
      body='<h3>'+(key?esc(ksDgN(dg))+' · '+key.lv+' 层':'暂无镇石')+'</h3>'+
        '随机改为另一座秘境，层数保持不变。'+
        (key?'<p>可换至　'+KS_DG.filter(k=>k!==dg).map(k=>esc(ksDgN(k))).join('、')+'</p>':'');
      if(!ksOpen(ch))why='满级开放';else if(!key)why='需要先获得镇石';else if(khTownBusy(G))why='请回主城再换本';
      question=key?'将 '+esc(ksDgN(dg))+' '+key.lv+' 层镇石随机换到另一秘境':'';
      write=()=>ch.keystone===key&&khUtility(ch,'stone',dg);done=()=>'已换成 '+ksDgN(ch.keystone.dg)
    }
    const price=num(cost)+' 金',ready=!why&&ch.gold>=cost;
    const flow='<div class="kwFlow">'+KhPlate.pic(plate)+on+'<div>'+body+'</div></div><div class="kwPay"><span>'+cvs('data-ui="gold"',18)+' 持有 '+num(ch.gold)+' 金</span>'+
      (why?'<b>'+why+'</b>':'<span class="gold">花费 '+price+'</span>'+(ready?'':'<b class="bad">还差 '+num(cost-ch.gold)+' 金</b>'))+'</div>';
    const actions=[];
    if(ready)actions.push({t:verb+' · '+price,big:true,fn:()=>{if(active()){confirm(verb,plate,on+'<div class="note">'+question+'？</div>'+line('花费',price),write,done);dawn()}}});
    actions.push(exit);
    box(title,flow,actions);dawn();
    function dawn(){
      if(kind!=='style')return;
      const cv=$('#pbody [data-work-dye]');
      if(!cv?.getContext?.('2d'))return;
      const preview={...ch,khDawn:1},draft={...khVanityClean(ch)};
      for(const s of KH_VANITY_SLOTS)if(khVanityDyeable(preview,s,draft))draft[s]={...draft[s],dye:'dawn'};
      khFitPortrait(cv,khVanityLook(preview,draft))
    }
  }
  if(sale||kind==='smith')spares();
  else if(kind==='quarter')quarter();
  else service();
  return true
}
