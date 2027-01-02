/* @include ui/menu-art/scenery.js */
// 分类背包只保存当前查看的页签与格子。库存及交易始终由对应系统负责。
const khBag=(()=>{
  const tabs={gear:'装备',raw:'原材料',goods:'生活制品',book:'图纸·配方'};
  const gatherNames={mine:'采矿',herb:'采药',skin:'剥皮',wood:'伐木',fish:'钓鱼'};
  const sorted=new WeakSet();
  const colors=['#d2c9b1','#8cd392','#80bafa','#d89bf8'];
  const recipeName=(c,r)=>(r.legacy?'旧 · ':'')+c.grades[r.t-1]+r.name;
  const material=r=>!!r.part&&!r.legacy;
  const repairTool=id=>id==='repairkit3'?'box':id==='repairbot4'?'robot':'';
  const activeRobot=()=>!!(G&&khEco.get('repair')?.robot?.(G));
  function repairReason(mode){
    const service=khEco.get('repair');
    if(!service?.open)return '维修服务暂不可用';
    if(service.canOpen?.(mode,G)!==false)return '';
    return khGearLocked(CH)?'脱战后维修':mode==='robot'?'组队后在场景内使用':'当前无法维修'
  }
  const restricted=(v,id)=>khEco.get('aid')?.restricted?.(v.ch,id,v.data)||0;
  const selection=(tab,id='',filter='')=>tab==='gear'?null:['life',tab,id,filter].join(':');
  function selected(){
    const [kind,tab,id,filter]=(ITEM_SEL||'').split(':');
    return kind==='life'&&Object.hasOwn(tabs,tab)?{tab,id,filter}:{tab:'gear'}
  }
  function view(ch){
    const craft=khEco.get('craft'),data=khEco.read(ch),w=data.gather.work;
    // 只显示这一角色的传承与库存，不能把为旧档保留的整份历史目录当作新手配方。
    const all=craft.list?.(ch)??Object.values(craft.recipes);
    const count=id=>Object.hasOwn(craft.recipes,id)?w?.stock[id]||0:data.mats[id]||0;
    const now=Math.max(khEco.now(),w?.at||0,data.gather.at||0,data.market.at||0);
    const raw=Object.keys(khEco.catalog).filter(id=>count(id)>0);
    const goods=all.filter(r=>count(r.id)>0).sort((a,b)=>b.t-a.t);
    const plans=khEco.get('plans');
    const stock=r=>plans?.count(data,'plan-'+r.id)||0;
    const sheets=plans?all.reduce((n,r)=>n+stock(r),0):0;
    return {ch,craft,data,w,all,count,now,raw,goods,plans,stock,sheets}
  }
  // 新工坊统一提供职业、熟练度和配料的只读查询。旧工坊没有拜师限制。
  function status(v,r){
    const {w,craft,count,ch}=v;
    const q=craft.inspect?.(ch,r.id),level=q?.xp??w?.xp[r.job]??0;
    const missing=q?q.input.some(k=>k.missing):r.input.some(([id,n])=>count(id)<n);
    const locked=q?.planId&&!q.learnedPlan,fee=(q?.workFee||0)*(r.out||1);
    const why=q&&!q.learned?'未学'+craft.jobs[r.job].name:level<r.need?'需熟练度 '+r.need:
      locked?(q.canLearn?'可学习':q.planCount?'未学习':'缺图纸'):
      r.legacy&&q?.learnedPlan===false?'未传承':missing?'缺料':count(r.id)+(r.out||1)>9999?'存放已满':fee>ch.gold?'工费不足':'';
    const make=q?q.canMake:!why&&!khTownBusy(G);
    return {q,locked,level,fee,why:why||(!make?'回城制作':''),make,ready:make}
  }
  function useState(v,r){
    const {ch,w,now}=v,bag=r.key==='pack';
    // 便携维修打开报价，不走普通制品的使用交易。
    if(repairTool(r.id))return {why:repairReason(repairTool(r.id))};
    const q=v.craft.inspect?.(ch,r.id);
    if(material(r))return {why:q?.useReason||'生产材料，可加工或上架'};
    if(q)return {bound:q.bound,replace:v.craft.recipes[q.replace],why:q.canUse?'':q.useReason||
      (bag&&w?.bag>=r.t?'已有同档或更大背包':khGearLocked(ch)?'脱战后使用':'当前不可用')};
    const effect=w?.buffs[r.slot],old=effect&&v.craft.recipes[effect.id];
    const replace=old&&effect.start+old.minutes*60000>now?old:null;
    const allowed=!G||khTownField(G)?!khTownBusy(G):
      (G.kind==='field'||G.kind==='dungeon')&&G.player?.alive&&G.state==='play'&&!G.pine?.voyage&&
      !G.pine?.loadingHollow&&!G.player.combat&&!(G.pine?G.pine.fight?.battle?.():khGearLocked(ch));
    const why=bag&&w?.bag>=r.t?'已有同档或更大背包':!allowed?(khGearLocked(ch)?'脱战后使用':'当前不可用'):
      !bag&&now>khEco.now()+60000?'请检查时间':'';
    return {why,replace}
  }
  const effects={
    power:n=>'伤害和治疗 +'+n+'%',guard:n=>'受到的普通攻击伤害 −'+n+'%',
    regen:n=>'脱战每秒额外恢复 '+n+'% 生命',rest:n=>'全队脱战每秒额外恢复 '+n+'% 生命',
    speed:n=>'采集读条缩短 '+n+'%',space:n=>'永久增加 '+n+' 格装备容量',
    ride:n=>'野外骑乘速度 +'+n+'%',party:n=>'全队伤害和治疗 +'+n+'%'
  };
  function describe(r){
    const q=khEco.get('craft').inspect?.(CH,r.id),words=q?.description;
    if(q?.period)return esc(words||r.name)+' · '+esc(q.period);
    return (words||Object.entries(r.effect).map(([key,n])=>effects[key](n)).join('，'))+
      (r.minutes?'，持续 '+r.minutes+' 分钟。':'，只取最高档。')
  }
/* @include ui/bag/icons.js */
  function nav(v,tab){
    const {ch,all,raw,goods}=v,stash=ch.khStash?.length||0;
    const counts={gear:ch.bag.length+'/'+khBagCap(ch),raw:raw.length,goods:goods.length,book:v.plans?v.sheets+'张':all.length};
    const labels=Object.entries(tabs).map(([key,title])=>
      '<button data-bin="'+key+'" aria-pressed="'+(tab===key)+'">'+khMenuArt.icon(key)+title+' <b>'+counts[key]+'</b></button>').join('');
    return '<nav class="kbTabs">'+labels+'<i></i>'+
      (stash?'<button class="kbStash" data-khf="stash">'+khMenuArt.icon('stash')+'待领取 '+stash+(khUps(ch).stash.size?'<u>↑</u>':'')+'</button>':'')+
      '<span class="gold">'+cvs('data-ui="gold"',16)+num(ch.gold)+'</span><span>'+cvs('data-ui="pot"',16)+ch.pot+'</span></nav>'
  }
  function gear(ch,up){
    const {i:sel}=khFitSelected(),lock=khGearLocked(ch),sort=sorted.has(ch);
    const hasJunk=ch.bag.some(x=>isJunk(ch,x));
    const btn=(k,s,disable)=>'<button class="btn sm" data-khf="'+k+'"'+(disable?' disabled':'')+'>'+s+'</button>';
    const tools='<div class="khFBTop kbTools"><button class="btn sm" data-sort-bag aria-pressed="'+sort+'">'+(sort?'原序':'按品质')+'</button>'+
      btn('tidy','批卖紫装',lock)+btn('expand','去扩容 ›',lock)+
      btn('best',lock?'脱战再换装':'换上更好的',!up||lock)+btn('junk','卖掉杂物',!hasJunk)+'</div>';
    const order=ch.bag.map((_,i)=>i);
    if(sort)order.sort((a,b)=>ITEM[ch.bag[b]].q-ITEM[ch.bag[a]].q||ITEM[ch.bag[b]].il-ITEM[ch.bag[a]].il||a-b);
    const pieces=khGearEnsure(ch).bag,ups=khUps(ch).bag;
    const tiles=order.map(j=>{
      const x=ch.bag[j],item=khGearView(ITEM[x],ch),p=pieces[j],protect=khFitProtected(ch,x)&&!khFitSpares(ch,x,j);
      const bind=khGearBindLabel(p,protect),title=esc(item.n+(bind?' · '+bind:''));
      const tag=p.pending?'待':protect?'藏':!p.bound?'拍':p.source==='legacy'||p.template===p.id?'绑':'拾';
      return '<button class="khFItem'+(j===sel?' active':'')+'" aria-label="'+title+'" title="'+title+'" data-khbag="'+j+'" data-gear-id="'+x+'" style="--tone:'+QCOL[item.q]+';border-color:'+QCOL[item.q]+'">'+
        cvs('data-it="'+x+'"',46)+(bind?'<span class="kbBind" data-bind="'+tag+'">'+tag+'</span>':'')+(ups.has(j)?'<u>↑</u>':'')+'<em>'+item.il+'</em></button>'
    }).join('')+'<div class="khFItem e"></div>'.repeat(Math.max(0,khBagCap(ch)-order.length));
    return body(tools,tiles,khFitBagDetails(),'gear')
  }
  function body(tools,tiles,detail,tab){
    return '<div class="khFTop khFBWrap kbBody"><section class="kbLeft">'+tools+
      '<div class="khFGrid scroll kbGrid '+tab+'">'+tiles+'</div></section><section class="khFSide">'+detail+'</section></div>'
  }
  function link(v,r,label){
    if(!v.all.includes(r))return '';
    return '<button class="kbLink" data-recipe="'+r.id+'">'+icon(r)+'<span>'+label+esc(recipeName(v.craft,r))+'</span><small>'+
      (status(v,r).why||'可制作')+' ›</small></button>'
  }
  function detail(v,tab,id){
    const {craft:c,count,all}=v,m=khEco.catalog[id],r=c.recipes[id],book=tab==='book';
    const name=m?m.name:recipeName(c,r),tier=m?m.tier:r.t;
    const state=book?status(v,r):null,q=state?.q||(!m&&c.inspect?.(v.ch,id)),plan=book&&v.plans?.catalog[q?.planId];
    const kind=plan?(q.learnedPlan?'已学会':'未学习'):r?.legacy?(q?.learnedPlan?'已传承':'未传承'):v.plans?'导师亲授':'制作配方';
    const sub=m?c.grades[tier-1]+' · '+gatherNames[m.skill]:c.jobs[r.job].name+' · '+(book?kind:r.usedBy?'半成品 · '+r.slot:r.slot);
    const amount=plan?'图纸 '+q.planCount+' 张':(book?'成品 ':'持有 ')+count(id);
    const personal=restricted(v,plan?plan.id:id);
    let html='<div class="scroll kbDetail"><div class="kbHero" style="--tone:'+colors[tier-1]+'">'+(m?rawIcon(id):plan?scrollIcon(plan,r):icon(r))+
      '<div><b style="color:'+colors[tier-1]+'">'+esc(name)+'</b><small>'+sub+'</small></div><strong>'+amount+'</strong></div>';
    let foot='';
    if(personal){
      const free=Math.max(0,(plan?q.planCount:count(id))-personal);
      html+='<div class="kbPlan">受助自用 '+personal+' · 可转让 '+free+'<br>受助部分不可出售或转赠。</div>'
    }
    if(m){
      const skill=khEco.get('gather')?.progress?.(v.ch,m.skill);
      const source=skill?(skill.learned?skill.grade+skill.name+' · 熟练度 '+skill.xp:'未学'+skill.name)+'。':'';
      html+='<div class="kbHint">'+source+(personal?'可用于制作。':'可在主城拍卖行交易。')+'</div><div class="kbSection">相关配方</div>'+
        all.filter(row=>row.input.some(([k])=>k===id)).map(row=>link(v,row,'')).join('');
    }else{
      if(plan){
        html+='<div class="kbHint">来源 · '+esc(q.source)+'</div>'+
          '<div class="kbPlan '+(q.canLearn?'ok':'')+'">'+(q.learnedPlan?
            (q.planCount&&!personal?'多余图纸可在主城拍卖行交易。':'已掌握配方，无需再次学习。'):
            q.canLearn?'学习消耗 1 张，学会后可反复制作。':esc(q.learnReason))+'</div>'
      }
      html+='<p>'+(plan?(material(r)?'半成品 · ':'成品 · '):'')+describe(r)+'</p>';
      const installed=q?.bound&&r.slot==='常备'&&c.hasKit?.(v.ch);
      if(q?.kitNote)html+='<div class="kbPlan ok">'+(installed?'已安装 · ':'')+esc(q.kitNote)+'</div>';
      if(book){
        const town=!khTownBusy(G)||state.make;
        if(state.fee)html+='<div class="kbPlan">每批工费 '+num(state.fee)+' 金'+
          (state.fee>v.ch.gold?' · 还差 '+num(state.fee-v.ch.gold)+' 金':' · 制作成功时支付')+'</div>';
        html+='<div class="kbHint">'+(r.out?'每批 '+r.out+' 件 · ':'')+c.jobs[r.job].name+'熟练度 '+state.level+(r.need?' · 需要 '+r.need:'')+
          '　<span class="'+(state.ready||q?.canLearn?'ok':'bad')+'">'+(state.why||'可制作')+'</span></div>';
        for(const [k,n] of r.input){
          const part=c.recipes[k],q=count(k),show=part&&all.includes(part),tag=show?'button':'div',aid=restricted(v,k);
          html+='<'+tag+' class="kbLink"'+(show?' data-recipe="'+k+'"':'')+'>'+(part?icon(part):rawIcon(k))+
            '<span>'+esc(part?recipeName(c,part)+(show?' ›':''):khEco.catalog[k].name)+(aid?' · 受助 '+aid:'')+'</span><strong class="'+(q<n?'bad':'ok')+'">'+q+' / '+n+'</strong></'+tag+'>'
        }
        if(!v.plans)html+='<div class="kbInfo">配方目录 · 暂无实体图纸'+(c.inspect?'':'<br>当前工坊按熟练度开放配方')+'</div>';
        if(state.locked)foot='<button class="btn sm" data-learn-plan="'+plan.id+'"'+(q.canLearn?'':' disabled')+'>'+
          (q.canLearn?'学习图纸 · 消耗 1 张':state.why)+'</button>';
        else foot='<button class="btn sm" data-supply="make" data-stock-id="'+id+'"'+(!town||!state.make?' disabled':'')+'>'+
          (!town?'回主城制作':state.why||(r.out>1?'制作 1 批 · '+r.out+' 件':'制作 1 件'))+'</button>';
      }else{
        const {why,replace}=useState(v,r);
        const hint=why||(replace?'将替换 '+recipeName(c,replace):r.slot==='背包'?'已扩充 '+(v.w.bag*2)+' 格':
          r.slot==='常备'?'安装后在随身工坊的常备栏操作。':!q?.period&&r.minutes?'同类效果不叠加，战场和竞技场不生效。':'');
        if(hint&&!installed)html+='<div class="kbHint">'+esc(hint)+'</div>';
        const uses=r.uses||(r.usedBy?[r.usedBy]:[]);
        html+=link(v,r,'配方 · ')+uses.map(k=>link(v,c.recipes[k],'可制 · ')).join('');
        const tool=repairTool(id);
        if(tool){
          const deployed=tool==='robot'&&activeRobot();
          html+='<div class="kbHint">'+(tool==='box'?'修复成功才消耗 1 箱。':
            deployed?'队内机器人已就位，不再消耗库存。':'放置消耗 1 台，队友可自行维修。')+'</div>';
          foot='<button class="btn sm" data-repair-stock="'+(deployed?'active':id)+'"'+(why?' disabled':'')+'>'+
            (tool==='box'?'个人维修':deployed?'使用队内机器人':'放置机器人')+'</button>'
        }else if(installed)foot='<button class="btn sm" data-open-kit>管理常备品</button>';
        else if(!material(r))foot='<button class="btn sm" data-supply="use" data-stock-id="'+id+'"'+(why?' disabled':'')+'>'+
          (why?(why.length>11?'暂不可用':esc(why)):r.slot==='常备'?'安装 1 件':'使用 1 件')+'</button>'
      }
    }
    return html+'</div>'+(foot?'<div class="khFActions">'+foot+'</div>':'')
  }
  function life(v,{tab,id,filter}){
    const {craft:c,count,all}=v,book=tab==='book',raw=tab==='raw';
    let rows,tools;
    if(book){
      const jobs={...(v.plans?{plans:'持有'}:{}),all:'全部',ready:'可制',...Object.fromEntries(Object.entries(c.jobs).map(([k,o])=>[k,o.name])),
        ...(all.some(r=>r.legacy)?{old:'旧物'}:{})};
      filter=Object.hasOwn(jobs,filter)?filter:'all';
      rows=all.filter(r=>filter==='all'||(filter==='plans'?v.stock(r)>0:filter==='old'?r.legacy:
        filter==='ready'?status(v,r).ready:r.job===filter)).sort((a,b)=>a.t-b.t);
      tools='<div class="kbTools kbJobs">'+Object.entries(jobs).map(([k,title])=>'<button data-bjob="'+k+'" aria-pressed="'+(k===filter)+'">'+title+'</button>').join('')+'</div>';
    }else{
      rows=raw?v.raw.map(k=>khEco.catalog[k]):v.goods;
      const old=!raw&&rows.some(r=>r.legacy),kit=!raw&&(v.w||c.hasKit?.(v.ch));
      if(old&&filter==='old')rows=rows.filter(r=>r.legacy);
      const total=rows.reduce((n,r)=>n+count(r.id),0);
      const robot=!raw&&activeRobot();
      tools='<div class="kbTools kbSummary">'+(raw?'原料':'制品')+' '+rows.length+' 种 · 共 '+total+' 件<i></i>'+
        (old?'<button class="btn sm" data-old-goods aria-pressed="'+(filter==='old')+'">旧物</button>':'')+
        (robot?'<button class="btn sm" data-repair-stock="active"'+(repairReason('robot')?' disabled':'')+'>队内维修</button>':'')+
        (kit?'<button class="btn sm" data-open-kit>随身工坊</button>':'')+
        (raw?'不占装备格':!old&&!kit&&!robot?'含半成品与消耗品':'')+'</div>'
    }
    id=rows.some(r=>r.id===id)?id:rows[0]?.id;
    const held=book&&filter==='plans';
    const empty=held?'暂无图纸':book?'暂时没有可制作的配方':raw?'暂无原材料':'暂无生活制品';
    const tiles=rows.map(row=>{
      const k=row.id,t=raw?row.tier:row.t;
      const state=book?status(v,row):null,n=book?v.stock(row):count(k);
      const supply=raw||book?null:useState(v,row);
      const text=raw?'':book?(held&&state.q.learnedPlan?'已学会':state.why||'可制作'):
        material(row)?'半成品':supply.bound&&row.slot==='常备'?'已安装':supply.why?'受限':'可用';
      const art=raw?rawIcon(k):held?scrollIcon(v.plans.catalog[state.q.planId],row):icon(row);
      const qty=n?String(n)+(book?'张':''):'';
      const grade=row.legacy?(qty.length>2?'旧':'旧'+c.grades[t-1]):c.grades[t-1];
      return '<button data-bitem="'+k+'" class="kbTile" aria-pressed="'+(k===id)+'" style="--tone:'+colors[t-1]+'">'+
        art+'<small>'+grade+'</small>'+(n?'<strong'+(qty.length>4?' class="kaCount"':'')+'>'+qty+'</strong>':'')+
        '<span>'+esc(row.name)+'</span>'+(text?'<em class="'+(['可学习','已学会','可制作','可用','已安装'].includes(text)?'ok':text==='缺料'?'bad':'')+'">'+text+'</em>':'')+'</button>'
    }).join('');
    const hint=book?(v.plans?'点「全部」查看配方和图纸来源。':'这里只列制作配方，暂无实体图纸。'):raw?'在主城「工坊」的「采集」页找导师，也可在拍卖行购买材料。':'到主城「工坊」的「生产」页制作。';
    const blank='<div class="kbBlank"><b>'+empty+'</b></div>';
    const desc=id?detail(v,tab,id):'<div class="kbBlank"><b>'+tabs[tab]+'</b>'+hint+'</div>';
    return body(tools,tiles||blank,desc,tab)
  }
  function page(up){
    const v=view(CH),sel=selected();
    return nav(v,sel.tab)+(sel.tab==='gear'?gear(CH,up):life(v,sel))
  }
  function paint(root){
    const art=khEco.get('art');
    for(const cv of root.querySelectorAll('[data-braw]'))art?.icon?.(cv.getContext('2d'),cv.dataset.braw,32,32,60)
  }
  function bind(root){
    const owner=CH,scene=G;
    const same=()=>CH===owner&&G===scene;
    const current=b=>same()&&MENU_TAB==='bag'&&SCREEN==='menu'&&b.isConnected&&!b.disabled;
    const redraw=(value,keep=false)=>{
      const top=keep?root.querySelector('.kbGrid').scrollTop:0;
      ITEM_SEL=value;buildMenu();
      const grid=root.querySelector('.kbGrid');grid.scrollTop=top;
      if(!keep){
        const focus=grid.querySelector('[aria-pressed="true"],.active');
        if(focus&&focus.offsetTop+focus.offsetHeight>grid.clientHeight)grid.scrollTop=focus.offsetTop-grid.clientHeight*.35
      }
    };
    function wire(box,query,fn){
      for(const b of box.querySelectorAll(query))b.onclick=()=>{
        if(!current(b))return;
        sfx('click');fn(b)
      }
    }
    function actions(box){
      const snap=view(owner),seq=snap.w?.seq||0;
      function serviceBack(){
        const value=ITEM_SEL,top=root.querySelector('.kbGrid').scrollTop;
        return ()=>{
          if(!same()||MENU_TAB!=='bag')return;
          ITEM_SEL=value;buildMenu();uiShow('menu');
          root.querySelector('.kbGrid').scrollTop=top
        }
      }
      wire(box,'[data-open-kit]',()=>{
        const c=khEco.get('craft');
        if(!snap.w&&!c.hasKit?.(owner))return redraw(ITEM_SEL,true);
        c.open(serviceBack(),{bag:true})
      });
      wire(box,'[data-repair-stock]',b=>{
        const id=b.dataset.repairStock,shared=id==='active',mode=shared?'robot':repairTool(id);
        const service=khEco.get('repair');
        // 机器人到期不能把“使用”变成“放置”。已部署时也无需再扣自己的库存。
        if(shared&&!activeRobot()){
          redraw(ITEM_SEL,true);return toast('队内机器人已到期')
        }
        if(!mode||!service?.open||!shared&&!view(owner).count(id))return redraw(ITEM_SEL,true);
        const why=repairReason(mode);
        if(why){redraw(ITEM_SEL,true);return toast(why)}
        if(service.open(mode,serviceBack())===false){redraw(ITEM_SEL,true);toast('请核对当前维修条件')}
      });
      wire(box,'[data-recipe]',b=>redraw(selection('book',b.dataset.recipe)));
      wire(box,'[data-learn-plan]',b=>{
        const p=snap.plans,id=b.dataset.learnPlan,item=p.catalog[id],value=ITEM_SEL;
        if(!item||!snap.craft.inspect(owner,item.recipe)?.canLearn)return redraw(value,true);
        let once=true;
        function finish(yes){
          if(!once||!same()||MENU_TAB!=='bag'||ITEM_SEL!==value)return;
          once=false;
          const ok=yes&&p.learn(owner,id);
          const showRecipe=ok&&selected().filter==='plans'&&!p.count(khEco.read(owner),id);
          redraw(showRecipe?selection('book',item.recipe):value,!showRecipe);uiShow('menu');
          if(yes)toast(ok?'已学会 '+recipeName(snap.craft,snap.craft.recipes[item.recipe]):'学习未完成，请检查库存和存储空间。')
        }
        const made=snap.craft.recipes[item.recipe];
        KhPlate.page('学习图纸？',{bg:'scroll',cap:'图纸',seal:'学艺'},khPlateOn(item.icon()+icon(made),'plScroll')+
          '<div class="note">学会制作'+recipeName(snap.craft,made)+'。用掉的图纸无法再交易。</div><div class="plLine">消耗<em>1 张'+esc(item.name)+'</em></div>',[
          {t:'确认学习',big:true,fn:()=>finish(true)},{t:'取消',fn:()=>finish(false)}
        ])
      });
      wire(box,'[data-supply]',b=>{
        const {supply:kind,stockId:id}=b.dataset;
        const {craft:c}=snap,r=c.recipes[id],value=ITEM_SEL;
        const use=kind==='use',replace=use&&useState(snap,r).replace;
        const state=use?null:status(snap,r);
        if(use?repairTool(id)||useState(snap,r).why:!state.make)return;
        let once=true;
        function submit(){
          if(!once||!same()||MENU_TAB!=='bag'||ITEM_SEL!==value)return;
          once=false;
          const ok=c.act(owner,{kind,id,seq,count:1,replace:replace?.id});
          redraw(value,true);uiShow('menu');
          // 消耗最后一件导致选中下一格时，抑制双击落到另一件制品上。
          const next=root.querySelector('[data-supply]');
          if(ok&&next&&!next.disabled){
            next.disabled=true;
            setTimeout(()=>{if(next.isConnected)next.disabled=false},360)
          }
          toast(ok?(use?'已使用 ':'已制作 ')+recipeName(c,r)+(!use&&r.out>1?' × '+r.out:''):'未完成，请核对条件和库存。')
        }
        if(state?.fee){
          const fee=state.fee;
          return KhPlate.page('确认制作',{bg:'bench',cap:c.jobs[r.job].name,seal:'制作'},khPlateOn(icon(r))+
            '<div class="note">'+esc(recipeName(c,r))+' × '+(r.out||1)+' · 成功才收工费</div>'+
            '<div class="plLine">工费<em>'+num(fee)+' 金</em></div><div class="plLine">制作后余款<em>'+num(owner.gold-fee)+' 金</em></div>',[
            {t:'支付并制作',big:true,fn:submit},
            {t:'取消',fn:()=>{if(once&&same()){once=false;uiShow('menu')}}}
          ])
        }
        if(!replace)return submit();
        KhPlate.page('替换'+r.slot+'效果？',{bg:khReplaceBg(r.slot),cap:r.slot,seal:'替换'},khPlateSwap(icon(replace),icon(r))+
          '<div class="note">'+recipeName(c,replace)+'的剩余时间将清除。</div><div class="plLine"><b>'+recipeName(c,r)+'</b><em>'+describe(r)+'</em></div>',[
          {t:'确认替换',big:true,fn:submit},
          {t:'取消',fn:()=>{if(once&&same()){once=false;uiShow('menu')}}}
        ])
      })
    }
    paint(root);
    wire(root,'[data-bin]',b=>{
      const tab=b.dataset.bin;
      redraw(selection(tab,'',tab==='book'&&view(owner).sheets?'plans':''))
    });
    wire(root,'[data-sort-bag]',()=>{if(sorted.has(owner))sorted.delete(owner);else sorted.add(owner);redraw(ITEM_SEL)});
    wire(root,'[data-old-goods]',()=>redraw(selection('goods','',selected().filter==='old'?'':'old')));
    wire(root,'[data-bjob]',b=>redraw(selection('book','',b.dataset.bjob)));
    wire(root,'[data-bitem]',b=>{
      const {tab,filter}=selected(),id=b.dataset.bitem;
      const v=view(owner);
      if(tab!=='book'&&!v.count(id))return redraw(selection(tab));
      ITEM_SEL=selection(tab,id,filter);
      for(const t of root.querySelectorAll('[data-bitem]'))t.setAttribute('aria-pressed',String(t===b));
      const side=root.querySelector('.khFSide');
      side.innerHTML=detail(v,tab,id);paint(side);actions(side)
    });
    actions(root)
  }
  return {page,bind}
})();
/* @include ui/bag/style.js */
