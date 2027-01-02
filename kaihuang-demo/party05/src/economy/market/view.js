  const skills={mine:'矿石',herb:'草药',skin:'皮料',wood:'木材',fish:'鱼获'};
  const category=item=>isPlan(item)?(skills[item.job]||item.job)+' · 图纸':
    item.job?item.job+' · '+(item.part?'半成品':'成品'):skills[item.skill];
  const unit=item=>isPlan(item)?'张':'件';
  // 老目录的 skill 对图纸是 plan，对制品是职业。百工目录直接使用归一后的分类。
  const kindOf=item=>item.kind||(isPlan(item)?'plan':!item.job?'raw':item.part?'part':'made');
  const jobOf=item=>item.jobKey||(isPlan(item)?item.job:item.skill);
  const titleOf=item=>(item.legacy?'旧 · ':'')+item.name;
  function matches(item,query){
    return (!query.skill||kindOf(item)===query.skill)&&(!query.job||jobOf(item)===query.job)&&
      (!query.tier||item.tier===+query.tier)&&(!query.legacy||!!item.legacy===(query.legacy==='old'))&&
      (!query.text||item.name.toLowerCase().includes(query.text))
  }
  function suggested(item,n){
    const price=bounded(Math.round(reference(item.id)*n),2,MAX_PRICE-1);
    return isPlan(item)&&item.tier===2?[Math.floor(price*.8),price]:[price,Math.min(MAX_PRICE,Math.ceil(price*1.25))];
  }
  // 一单的截止时刻。规则给了 end 就认 end（有人出价后会提前落槌），没给的是旧凭据，按旧时长算。
  const oldSpan=typeof OLD_LIFE==='undefined'?LIFE:OLD_LIFE;
  const closeAt=o=>o.end??(o.from??o.at)+oldSpan;
  // 时长的字从规则里的 LIFE 来，规则改成几小时，这里跟着变。
  const lasting=ms=>ms>=3600000?+(ms/3600000).toFixed(1)+' 小时':Math.round(ms/60000)+' 分钟';
  function leftOf(o,t){
    const min=Math.ceil((closeAt(o)-t)/60000);
    return min<1?'已截止':min<60?'剩 '+min+' 分':'剩 '+Math.floor(min/60)+' 小时'
  }
  // 单价留到分，末尾的 0 不写。上千的取整，免得一长串。
  const per=o=>o.buy/o.qty;
  const each=n=>n<1000?String(+n.toFixed(2)):num(n);
  const bidPer=(o,t)=>price(quote(o,t))/o.qty;
  // 同一种货收成一堆。堆里从便宜到贵，同价先截止的在前。最低单价、总数、卖家数都从这里取。
  function pileUp(orders,rate=per){
    const piles=new Map();
    for(const o of orders){
      let p=piles.get(o.mat);
      if(!p)piles.set(o.mat,p={pile:o.mat,lots:[],qty:0});
      p.lots.push(o);p.qty+=o.qty
    }
    for(const p of piles.values()){
      p.lots.sort((a,b)=>rate(a)-rate(b)||closeAt(a)-closeAt(b)||a.id-b.id);
      p.low=rate(p.lots[0]);
      p.sellers=new Set(p.lots.map(o=>o.seller)).size;
      p.end=Math.min(...p.lots.map(closeAt))
    }
    return [...piles.values()]
  }
  function icon(id){
    const row=goods[id];
    const body=row.job?row.icon():khEco.get('art')?.icon?
      '<canvas width="68" height="68" style="width:34px;height:34px" data-mat="'+id+'"></canvas>':row.name[0];
    return '<span class="mkIcon" data-grade="'+row.tier+'">'+body+'</span>';
  }
  function stamp(t,date=false){
    const d=new Date(t),pad=x=>String(x).padStart(2,'0');
    return (date?(d.getMonth()+1)+'月'+d.getDate()+'日 ':'')+pad(d.getHours())+':'+pad(d.getMinutes());
  }
  function ledger(log,gear){
    const records=[...log,...gear.map(r=>({...r,gear:true}))].sort((a,b)=>b.at-a.at).slice(0,HISTORY);
    const kinds={out:'被超价',sold:'售出',buy:'一口价购入',won:'拍得',cancel:'已撤回',expire:'流拍退回',relist:'流拍后重新上架'};
    return '<div class="scroll mkLedger">'+(records.map(r=>{
      if(r.gear)return gearRecord(r);
      let money='商品已退回';
      if(r.kind==='relist')money='原物转新单';
      else if(r.kind==='sold')money='实收 '+num(r.amount-fee(r.amount,r))+' 金 · 手续费 '+num(fee(r.amount,r))+' 金';
      else if(r.kind==='out')money='已退 '+num(r.refund)+' 金';
      else if(r.amount)money='支出 '+num(r.amount)+' 金'+(r.refund?' · 退差价 '+num(r.refund)+' 金':'');
      return '<div class="mkLine">'+icon(r.mat)+'<span class="mkWide"><b>'+titleOf(goods[r.mat])+' × '+r.qty+'</b>　'+kinds[r.kind]+
        '<small>'+stamp(r.at,true)+'　'+(r.by?esc(r.by)+' · ':'')+'单号 '+(r.id<0?'售'+(-r.id):'拍'+r.id)+'</small></span>'+
        '<span class="mkEnd gold">'+money+'</span></div>';
    }).join('')||'<p class="mkEmpty">还没有交易记录</p>')+'</div>';
  }
  const recipeOf=id=>{
    const c=khEco.get('craft')?.recipes,p=khEco.get('plans')?.catalog?.[id];
    return c?.[p?p.recipe:id]||null
  };
  // 到货提醒只记在这台设备上，每个角色最多十二样。人在主城时隔一会儿看一眼货架，有就说一声，说完划掉。
  const WANT_KEY='kh_party05_want';
  const wantBook=()=>{try{const a=JSON.parse(localStorage.getItem(WANT_KEY));return a&&typeof a==='object'&&!Array.isArray(a)?a:{}}catch{return {}}};
  const wants=ch=>{const a=wantBook()[ch?.id];return Array.isArray(a)?a.filter(good):[]};
  function wantSet(ch,list){
    const all=wantBook();
    if(list.length)all[ch.id]=list.slice(-12);else delete all[ch.id];
    try{localStorage.setItem(WANT_KEY,JSON.stringify(all));return true}catch{return false}
  }
  const wantAdd=(ch,id)=>!!ch?.id&&good(id)&&wantSet(ch,[...wants(ch).filter(x=>x!==id),id]);
  function wantCheck(ch=CH){
    const list=wants(ch);
    if(!list.length||!SAVE.khMarket||preparing())return '';
    const rows=lots(SAVE.khMarket),hit=list.find(id=>rows.some(o=>o.mat===id&&o.owner!==ch.id));
    if(!hit)return '';
    wantSet(ch,list.filter(x=>x!==hit));
    toast(titleOf(goods[hit])+'到货了，去拍卖行看看');
    return hit
  }
  function open(back,opts={}){
    const ch=CH,scene=G;
    if(!ch||typeof back!=='function')return;
    popup('','<style>'+style+khMarketArtCSS+khGearDisplayCSS+'</style><section id="khMarket" class="khGE"></section>',[]);
    const root=$('#khMarket');
    let target=good(opts.mat)?goods[opts.mat]:null;
    let tab=opts.sell?'sell':'browse',selected=opts.sell?target?.id:null,notice='',ready=false;
    const jobs={},raw={},hasOld=items.some(i=>i.legacy);
    for(const i of items){
      const key=jobOf(i);
      jobs[key]=i.jobName||skills[key]||i.job;
      if(kindOf(i)==='raw')raw[key]=skills[key]
    }
    const blank=()=>({skill:'',job:'',tier:'',legacy:'',sort:'',text:'',slot:'',grade:''});
    let query=blank(),word='',composing=false,gearReady=false,gearError='';
    if(opts.gear&&gearService())query.skill='gear';
    const active=()=>CH===ch&&G===scene&&SCREEN==='pop'&&root.isConnected&&$('#khMarket')===root;
    const button=(key,title,main=false,disabled=false)=>'<button type="button" class="'+(main?'big':'btn')+'" data-act="'+key+'"'+(disabled?' disabled':'')+'>'+title+'</button>';
    const money=gearGold;
    const field=(key,label,value)=>'<label>'+label+'<input data-field="'+key+'" inputmode="numeric" maxlength="6" value="'+value+'"></label>';
    const input=k=>root.querySelector('[data-field="'+k+'"]');
    const read=k=>/^[0-9]{1,6}$/.test(input(k).value)?Number(input(k).value):0;
    const funnel='<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 5h18l-7 8v5l-4 2v-7z"/></svg>';
    const types={'':'全部',...(gearService()?{gear:'装备'}:{}),raw:'原料',part:'半成品',made:'成品',...(plans.length?{plan:'图纸'}:{})};
    const tiers={1:'初级',2:'中级',3:'高级',4:'特级'};
    const editions={old:'旧物',new:'现行'};
    const sorts={'':'默认',soon:'即将结束',unit:'单价低',bid:'竞价低'};
    const gearSorts={'':'强的在前',soon:sorts.soon,unit:'价格低'};
    // most 是自己上架时一单最多几件，规则若按货分上限，只改这一处。FIRST 是首屏行数，往下滑再接着画。
    const most=item=>MAX_QTY,FIRST=12;
    // wearOnly 只看能穿的，默认开。opened 记着哪几种货点开了，成交、刷新后还开着。
    let draft=null,wearOnly=true,hiding=0,waiting=false;
    const opened=new Set(target?[target.id]:[]);
    // 当前这份行情和铺好的行。o 是右边正在看的那一单，买的就是它。
    let d,m,gm,t,shelf,rows=[],lots=[],shown=0,rowH=0,spot=0,seat=0,o=null;
    // 图标画过一次就留着，翻页、换分类直接贴。
    const stamps=new Map();
    function filters(){
      if(target)return '<div class="mkFilters mkLine"><b>'+titleOf(target)+'</b>'+button('clear','全部商品')+'</div>';
      const kinds='<div class="mkKinds">'+Object.entries(types).map(([k,v])=>
        '<button type="button" data-kind="'+k+'" aria-pressed="'+(k===query.skill)+'">'+v+'</button>').join('')+'</div>';
      const parts=[raw[query.job]||jobs[query.job],tiers[query.tier],editions[query.legacy],SLOT_N[query.slot],QN[query.grade],
        tab==='browse'&&query.sort&&(query.skill==='gear'?gearSorts:sorts)[query.sort]].filter(Boolean);
      const wear=tab==='browse'&&gm&&(!query.skill||query.skill==='gear');
      return kinds+'<div class="mkFilters"><div class="mkTools"><div class="mkSearch">'+
        '<input id="mkQuery" type="text" aria-label="搜索商品名称" placeholder="'+(wear?'搜索商品':'搜索商品名称')+'" autocomplete="off" enterkeyhint="search" maxlength="48">'+
        '<button type="button" data-act="erase" aria-label="清空关键词">×</button></div>'+
        (wear?'<button type="button" class="btn mkWear" data-act="wear" aria-pressed="'+wearOnly+'"><i></i><span>只看<br>能穿的</span></button>':'')+
        '<button type="button" class="btn mkFilterBtn" data-act="filter" aria-haspopup="dialog" aria-expanded="false">'+
        funnel+'筛选'+(parts.length?'<b>'+parts.length+'</b>':'')+'</button>'+button('clear','重置')+'</div>'+
        (parts.length?'<button type="button" class="mkSummary" data-act="summary">'+parts.join(' · ')+'</button>':'')+'</div>';
    }
    function picker(){
      const gear=query.skill==='gear',material=query.skill==='raw';
      const line=(key,title,options,cols=Object.keys(options).length)=>'<div class="mkGroup"><strong>'+title+
        '</strong><div role="group" aria-label="'+title+'" style="--cols:'+cols+'">'+Object.entries(options).map(([v,label])=>
        '<button type="button" data-pick="'+key+'" data-value="'+v+'" aria-pressed="'+(query[key]===v)+'">'+
          (key==='grade'?'<i style="background:'+QCOL[v]+'"></i>':'')+label+'</button>').join('')+'</div></div>';
      let fields='';
      if(gear){
        fields=line('slot','部位',SLOT_N,7)+line('grade','品质',QN)
      }else{
        if(!query.skill||material)fields+=line('job','原料',raw);
        if(!material)fields+=line('job','生产',Object.fromEntries(Object.entries(jobs).filter(([k])=>!Object.hasOwn(raw,k))));
        fields+=line('tier','品阶',tiers);
        if(hasOld&&(!material||query.legacy))fields+=line('legacy','版本',{'':'不限',...editions});
      }
      if(tab==='browse')fields+=line('sort','排序',gear?gearSorts:sorts);
      return '<div class="mkShade" hidden><div class="mkPicker" role="dialog" aria-modal="true" aria-label="筛选商品">'+
        '<div class="mkHeading">'+funnel+'筛选商品<span>'+types[query.skill]+'</span>'+
        '<button type="button" data-act="dismiss" aria-label="取消筛选">×</button></div>'+
        '<div class="mkFields scroll">'+fields+'</div><div class="mkConfirm">'+button('resetPicker','重置条件')+
        '<small>再点一次取消选择</small>'+button('apply','查看结果',true)+'</div></div></div>';
    }
    // 草稿只用于预览数量。取消不改变搜索、选择或滚动位置，应用后才换商品。
    function editFilter(act,b,count){
      const mask=root.querySelector('.mkShade'),trigger=root.querySelector('[data-act=filter]');
      if(act==='filter'||act==='summary'){
        draft={...query};mask.hidden=false;trigger.setAttribute('aria-expanded','true');
        for(const el of root.children)if(el!==mask)el.inert=true;
        mask.onclick=e=>{if(e.target===mask)editFilter('dismiss')};
        mask.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();editFilter('dismiss')}};
        mask.querySelector('[data-act=dismiss]').focus({preventScroll:true});
        mask.querySelector('.mkFields').scrollTop=0
      }
      if(!draft)return;
      if(act==='dismiss'||act==='apply'){
        const next=draft;draft=null;mask.hidden=true;
        for(const el of root.children)if(el!==mask)el.inert=false;
        trigger.setAttribute('aria-expanded','false');
        if(act==='apply'){
          query=next;narrow()
        }
        root.querySelector('[data-act=filter]').focus({preventScroll:true});return
      }
      if(act==='resetPicker')draft={...blank(),skill:query.skill,text:query.text};
      if(b?.dataset.pick){
        const {pick,value}=b.dataset;
        draft[pick]=draft[pick]===value?'':value
      }
      for(const opt of mask.querySelectorAll('[data-pick]'))
        opt.setAttribute('aria-pressed',String(draft[opt.dataset.pick]===opt.dataset.value));
      mask.querySelector('[data-act=apply]').textContent='查看结果 · '+count(draft)
    }
    const due=x=>canRelist(x,t)?'<span class="mkAgain">流拍 · 可重新上架</span>':closeAt(x)<=t?'待入包':leftOf(x,t);
    const bidding=()=>query.sort==='bid';
    const rate=x=>bidding()?bidPer(x,t):per(x);
    // 每行都带着自己那一单的号，点哪行就是哪一单。
    const no=x=>lots.indexOf(x);
    const mark=x=>'data-lot="'+no(x)+'" '+(x.gear?'data-piece="'+esc(x.id)+'" ':'data-order="'+x.id+'" ');
    // 一种货一行：最低单价、总数、几个卖家。只有一单的点了直接看，不用再展开。
    function pileHead(r){
      const one=r.lots.length===1,open=opened.has(r.pile)&&!one;
      return '<button type="button" class="mkLine mkLot" '+(one?mark(r.lots[0]):'data-pile="'+r.pile+'" aria-expanded="'+open+'"')+
        ' aria-pressed="'+(!open&&r.lots.includes(o))+'">'+icon(r.pile)+'<span class="mkWide"><b>'+titleOf(goods[r.pile])+'</b><small>共 '+num(r.qty)+' '+unit(goods[r.pile])+
        ' · '+r.sellers+' 个卖家'+(r.lots.some(x=>x.hold)?' · 你在竞拍':'')+'</small></span><span class="mkEnd"><span class="gold">'+each(r.low)+' 金</span><small>'+
        (bidding()?'最低竞价':'最低单价')+'</small></span><i class="mkArrow'+(one?' none':'')+'"></i></button>'
    }
    // 点开以后一家一行。大字是单价，小字是这一单几个、一共多少。
    function offerLine(x){
      const q=quote(x,t);
      return '<button type="button" class="mkLine mkLot mkSub" '+mark(x)+'aria-pressed="'+(x===o)+'"><span class="mkWide"><b>'+esc(x.seller)+'</b><small>'+
        leftOf(x,t)+(x.hold?' · 你领先':q.by?' · 有人竞价':'')+'</small></span><span class="mkEnd mkLotQty">'+x.qty+' '+unit(goods[x.mat])+'</span>'+
        '<span class="mkEnd"><span class="gold">'+each(rate(x))+' 金</span><small>共 '+num(bidding()?price(q):x.buy)+' 金</small></span></button>'
    }
    const pileBody=r=>pileHead(r)+(opened.has(r.pile)&&r.lots.length>1?'<div class="mkSubs">'+r.lots.map(offerLine).join('')+'</div>':'');
    function line(r){
      if(r.pile)return '<div class="mkPile" data-goods="'+r.pile+'">'+pileBody(r)+'</div>';
      return '<button type="button" class="mkLine mkLot" '+mark(r)+'aria-pressed="'+(r===o)+'">'+
        (r.gear?gearLine(r,tab,gm.at):icon(r.mat)+lot(r))+'</button>'
    }
    function lot(x){
      const item=goods[x.mat];
      if(tab==='sell')return '<span class="mkWide"><b>'+titleOf(item)+'</b><small>'+category(item)+' · '+item.tier+' 阶</small></span>'+
        '<span class="mkEnd">可售 '+num(x.qty)+'<small>参考 '+reference(x.mat)+' 金 / '+unit(item)+'</small></span>';
      const q=quote(x,t);
      return '<span class="mkWide"><b>'+titleOf(item)+' × '+x.qty+'</b><small>'+
        (x.hold?'你领先':q.by?'有人竞价':'我的寄售')+' · '+due(x)+'</small></span>'+
        '<span class="mkEnd">'+(q.top?'现价 ':'起拍 ')+money(price(q))+'<small>一口价 '+num(x.buy)+' 金</small></span>';
    }
    function detail(){
      const item=goods[o.mat];
      let h='<div class="mkLine">'+icon(o.mat)+'<span class="mkWide"><b>'+titleOf(item)+(tab==='sell'?'':' × '+o.qty)+'</b><small>'+
        category(item)+' · '+item.tier+' 阶 · 参考 '+reference(item.id)+' 金 / '+unit(item)+(item.job?'<br>'+item.detail:'')+'</small></span></div>';
      if(isPlan(item)){
        const p=khEco.get('plans'),reserved=p?.pending?.(ch,item.id)||0;
        if(tab==='browse')h+='<p>持有 '+num(quantity(khEco.read(ch),item.id))+' 张 · '+
          (p?.inspect?.(ch,item.id)?.learnedPlan?'已学会，可转卖多余图纸':'购入后需另行学习')+'</p>';
        if(reserved)h+='<p class="gold">另有 '+reserved+' 张待领取，已预留空间。</p>';
      }
      const again=canRelist(o,t),hours=lasting(LIFE);
      if(tab==='sell'||again){
        const [start,buy]=suggested(item,again?o.qty:1);
        h+=again?'<p class="mkAgain">流拍后空间不足。腾出位置再刷新可退回，也可将原货整组改价再卖。</p>':
          field('qty','数量（持有 '+num(o.qty)+' '+unit(item)+'）',1);
        return h+field('start','整组起拍价',start)+
          field('buy','整组一口价',buy)+'<p id="mkEstimate"></p>'+
          '<div class="mkActions">'+button(again?'relist':'sell',(again?'重新上架 · ':'确认上架 · ')+hours,true)+'</div>'+
          (again?'<p>沿用原卖位，不再扣货。仅成交收取 10% 手续费。</p>':'<p>上架后暂扣商品。无人竞价可撤单，流拍原量退回。</p>');
      }
      const q=quote(o,t),min=minimum(q),end=closeAt(o);
      if(end<=t)return h+'<p>存放空间不足，'+(o.hold?'已拍得':'流拍的')+'商品仍为你保留。腾出 '+o.qty+' '+unit(item)+'空间后刷新即可入包。</p>';
      // 这一单几个、一共多少金币写在一起，单价和竞价放在下面一行。
      h+='<p>卖家　'+(o.seller?esc(o.seller):'你')+'　·　'+leftOf(o,t)+'，'+stamp(end)+' 截拍</p>'+
        '<div class="mkLine mkPrice"><span>这一单 <strong>'+o.qty+' '+unit(item)+'</strong></span><span class="mkRight">一口价共 '+money(o.buy)+'</span>'+
        '<small>单价 <strong>'+each(per(o))+'</strong> 金　·　'+(q.top?'竞价现价 ':'竞价起拍 ')+'<strong>'+num(price(q))+'</strong> 金，'+
        (q.by===null?'还没人出价':(o.hold?'你':esc(q.by))+'领先')+'</small></div>';
      if(!o.seller)return h+'<p>按当前价格成交，扣 '+fee(price(q),o)+' 金手续费，实收 '+num(price(q)-fee(price(q),o))+' 金。</p>'+
        (q.top?'<p>已有出价，不能撤回。</p>':'<div class="mkActions">'+button('cancel','撤回商品')+'</div>');
      if(o.hold)h+='<p class="gold">已冻结 '+num(o.hold)+' 金。一口价还需支付 '+num(o.buy-o.hold)+' 金。</p>';
      else if(min<o.buy)h+=field('limit','最高出价（金）',min);
      const bid=!o.hold&&min<o.buy;
      return h+'<div class="mkActions">'+(bid?button('bid','确认竞价',false,ch.gold<min):'')+
        button('buy','一口价买下',true,ch.gold+o.hold<o.buy)+'</div>'+
        (ch.gold<(bid?min:o.buy-o.hold)?'<p>可用金币不足</p>':'')+
        '<p>冻结最高出价，自动加价 1 金，同价先到者得。被超过退全款，拍得退差价。</p>';
    }

    // said 是成交后要说的那句，写明买了什么、花了多少。
    function update(a,said=''){
      if(!active())return;
      const was=tab;
      if(!a&&(job?.save===SAVE||SAVE.khMarket&&khEco.now()/PERIOD-SAVE.khMarket.tick>120)){
        ready=false;waiting=true;notice='正在核对离线交易，完成后自动刷新';draw();
        prepare().then(ok=>{
          waiting=false;
          if(!active())return;
          if(ok)update();
          else {notice='核账中断，钱物已保留，请重新刷新';draw()}
        });
        return
      }
      const result=trade(ch,a);
      // 同一入口只在初开和手动刷新时结算两类行情。切分类和搜索只读。
      if(!a&&result.ok&&gearService()){
        gearReady=!khGearLocked(ch);gearError=gearReady?'':'请脱战后再交易装备';
      }
      ready=result.ok;
      if(!result.ok){
        notice=result.error;
        // 报价过时也要把最新成交显示出来。保存失败则停在重试页，避免基于旧账继续操作。
        if(a&&result.rejected)ready=trade(ch).ok;
      }else{
        const events=result.events;
        notice={sell:'已上架，商品已冻结',relist:'已按原数量重新上架，未再扣货',bid:events.at(-1)==='return'?'对方先出价且上限不低于你，金币已退回':'竞价成功，最高出价已冻结',
          cancel:'已撤单，商品已退回',buy:said||'已买下，商品已入包'}[a?.kind]||
          (events.length?'结算了 '+events.length+' 笔交易，详情见记录':'');
        if(a?.kind==='sell'||a?.kind==='relist'||a?.kind==='bid'&&events.at(-1)==='bid'){
          target=null;tab='mine';selected=a.kind==='bid'?a.id:-khEco.read(ch).market.seq;
        }
      }
      draw(tab===was);
    }

    function chooseKind(value){
      if(query.skill==='gear'||value==='gear'||value===''){
        query={...blank(),sort:query.sort,text:query.text}
      }
      if(query.job&&Object.hasOwn(raw,query.job)!==(value==='raw'))query.job='';
      query.skill=value;
      if(value==='gear'&&query.sort==='bid')query.sort='unit';
      narrow()
    }
    function narrow(typing=false){
      selected=null;notice='';
      if(typing){arrange();relist()}else draw()
    }
    // 取一份新行情。装备的名字、身上对比按页各铺一次，搜索和筛选不再重算。
    function load(){
      d=khEco.read(ch);m=snapshot(ch);t=m.at;shelf={};
      gm=ready&&gearReady?gearSnapshot(ch):null
    }
    const gears=()=>gm?shelf[tab]??=gearShelf(ch,tab,gearService(),gm):[];
    const mine=()=>ready?m.orders.filter(x=>!x.seller||x.hold):[];
    function collect(q){
      if(q===query)hiding=0;
      if(tab==='mine')return mine().concat(gears());
      const ok=x=>target?x.mat===target.id:matches(goods[x.mat],q);
      let pieces=target?[]:gears().filter(x=>gearMatch(x,q));
      if(tab==='sell')return items.map(i=>({id:i.id,mat:i.id,qty:available(ch,i.id,d)})).filter(x=>x.qty&&ok(x)).concat(pieces);
      if(tab!=='browse')return [];
      const byBid=q.sort==='bid',piles=pileUp(ready?m.orders.filter(x=>x.seller&&closeAt(x)>t&&ok(x)):[],byBid?x=>bidPer(x,t):per);
      if(wearOnly){
        const fit=pieces.filter(x=>x.fit.rank<2);
        if(q===query)hiding=pieces.length-fit.length;
        pieces=fit
      }
      if(!q.sort){
        // 平时按货品目录排，位置不乱跳。「全部」里只把最值得换的三件装备顶在最前，免得材料被几十件装备压到底下。
        pieces.sort(gearOrder);
        const place=new Map(items.map((x,i)=>[x.id,i])),n=Math.min(3,pieces.filter(x=>!x.fit.rank).length);
        piles.sort((a,b)=>place.get(a.pile)-place.get(b.pile));
        return [...pieces.slice(0,n),...piles,...pieces.slice(n)]
      }
      const key=q.sort==='soon'?closeAt:x=>x.low??x.buy,last=x=>x.fit?.rank===2?1:0;
      return [...piles,...pieces].sort((a,b)=>last(a)-last(b)||key(a)-key(b))
    }
    // 排好行，再定右边看哪一单。原来那单没了，就看同一种货里顶上来的那单，这种货也没了就看原位置的下一行。
    function arrange(){
      const old=o;
      rows=collect(query);
      lots=rows.flatMap(r=>r.pile?r.lots:[r]);
      o=null;
      if(selected!==null){
        const same=rows.find(r=>r.pile&&r.pile===old?.mat),next=rows[Math.min(spot,rows.length-1)];
        o=lots.find(x=>x.id===selected)||(same?same.lots[Math.min(seat,same.lots.length-1)]:next?.pile?next.lots[0]:next)
      }
      o??=lots[0]??null;
      aim()
    }
    function aim(){
      selected=o?.id??null;
      spot=Math.max(0,rows.findIndex(r=>r===o||r.pile&&r.lots.includes(o)));
      seat=Math.max(0,rows[spot]?.lots?.indexOf(o)??0)
    }
    function emptyText(){
      if(tab==='mine')return '暂无寄售或领先的竞拍';
      const more=hiding?'<br>另有 '+hiding+' 件装备你穿不了，关掉「只看能穿的」就能看到。':'';
      if(query.skill==='gear'&&!query.text&&!query.slot&&!query.grade)
        return gearError||(tab==='sell'?'背包里没有可寄售的未绑定装备':hiding?'这会儿没有你能穿的装备。'+more:'装备已售罄，请稍后再来');
      if(lackHtml())return '这会儿没人卖，可以等，也可以自己做。'+more;
      if(filtering())return '没有匹配的商品，试试更换关键词或重置筛选。'+more;
      return (tab==='sell'?'暂时没有可出售的商品。':'暂无在售商品，稍后再来看看。')+more
    }
    // 搜的是真有的东西，只是这会儿架上没有（或者只有图纸）：给两条路，等，或者自己学着做
    function lackHtml(){
      if(tab!=='browse'||!ready||!target&&!query.text)return '';
      const on=new Set(rows.map(r=>r.pile||r.mat)),list=wants(ch);
      const hit=target?[target]:items.filter(i=>!i.legacy&&!isPlan(i)&&matches(i,query));
      if(hit.length>3)return '';      // 搜得太宽就不逐样说
      const lack=hit.filter(i=>!on.has(i.id));
      return lack.map(i=>'<div class="mkLack"><span>'+titleOf(i)+' · 没货</span>'+
        '<button type="button" class="btn" data-act="want" data-want="'+i.id+'"'+(list.includes(i.id)?' disabled':'')+'>'+(list.includes(i.id)?'到货会说':'到货提醒')+'</button>'+
        (recipeOf(i.id)?'<button type="button" class="btn" data-act="learn" data-want="'+i.id+'">自己学</button>':'')+'</div>').join('')
    }
    const filtering=()=>tab!=='mine'&&(query.text||query.skill||query.job||query.tier||query.legacy);
    const listing=()=>{shown=Math.min(rows.length,Math.max(FIRST,shown));return rows.slice(0,shown).map(line).join('')+'<i class="mkRest"></i>'};
    const listed=()=>rows.length?listing():'<div class="mkEmpty">'+emptyText()+'</div>';
    function side(){
      if(o)return o.gear?gearDetail(ch,o,tab,gm.at):detail();
      return '<p class="mkEmpty">'+(tab==='mine'?'出售后可在这里管理挂单<br>也可查看领先的竞拍':
        filtering()?'更改条件后再选择商品':tab==='sell'?'绑定装备不可寄售':'居民随时会来上货<br>点刷新看最新上架')+'</p>'
    }
    function hint(){
      const clock=khEco.clockHint(t),gear=o?.gear||query.skill==='gear';
      if(notice||clock||gearError)return notice||clock||gearError;
      if(tab==='browse'&&query.skill==='gear'&&gears().length){
        const fits=gears().filter(x=>x.fit.rank<2),up=fits.filter(x=>!x.fit.rank).length;
        return '能穿的 '+fits.length+' 件，其中 '+up+' 件比身上强'+(hiding?' · 另有 '+hiding+' 件穿不了，没列出来':' · 装备按件一口价')
      }
      if(tab==='mine'&&o&&!o.shared)return '原有寄售按 5% 结算，新单和重新上架按 10%';
      if(gear)return '装备按件一口价 · 寄售 '+lasting(LIFE)+' · 成交收 10% · 流拍原物退回';
      return {browse:'同一种货合成一行，点开看每家的价 · 点哪单买哪单',sell:'每组 1–'+most()+' 件 · 成交收 10% 手续费，向上取整，卖家至少得 1 金',
        mine:'寄售、竞拍各限 '+SLOTS+' 单 · 结算后自动入账，明细见记录',log:'按时间查看装备与生活物品的成交、退回与撤单'}[tab]
    }
    function foot(){
      const el=root.querySelector('footer');
      el.textContent=hint();el.classList.toggle('mkNotice',!!(notice||khEco.clockHint(t)))
    }
    // 新画出来的部分单独接按钮、贴图标，已经画好的不动。
    function wire(el){
      for(const b of el.matches?.('button')?[el]:el.querySelectorAll('button'))b.onclick=()=>press(b)
    }
    function paint(el){
      const art=khEco.get('art');
      for(const cv of el.querySelectorAll('canvas[data-mat],canvas[data-it]')){
        const {mat,it}=cv.dataset,key=(mat||it)+'@'+cv.width,old=stamps.get(key);
        if(old){cv.getContext('2d').drawImage(old,0,0);continue}
        if(mat)art?.icon?.(cv.getContext('2d'),mat,34,34,60);
        else paintIcons({querySelectorAll:k=>k==='canvas[data-it]'?[cv]:[]});
        stamps.set(key,cv)
      }
    }
    // 快滑到底时接着往下画。没画的按行高垫住，滚动条长短不跳。
    function fill(){
      const list=root.querySelector('#mkRows'),rest=list?.querySelector('.mkRest');
      if(!list?.children?.length||!rest||rest.done)return;
      rowH=list.querySelector('.mkLot').offsetHeight||rowH||50;
      const need=Math.ceil((list.scrollTop+list.clientHeight*3-rest.offsetTop)/rowH);
      if(rest.style.height&&!(need>0))return;
      if(shown<rows.length&&need>0){
        const from=list.children.length-1,to=Math.min(rows.length,shown+Math.max(FIRST/2,need));
        rest.insertAdjacentHTML('beforebegin',rows.slice(shown,to).map(line).join(''));shown=to;
        for(const el of [...list.children].slice(from,-1)){wire(el);paint(el)}
      }
      rest.style.height=(rows.length-shown)*rowH+'px';rest.done=shown>=rows.length
    }
    // 只换列表和右边详情。搜索时保留正在组词的节点、光标和软键盘，旧确认不可复用。
    function relist(){
      const list=root.querySelector('#mkRows');
      shown=0;list.innerHTML=listed();list.dataset.total=rows.length;list.scrollTop=0;
      const lack=root.querySelector('#mkLack');
      if(lack){lack.innerHTML=lackHtml();wire(lack)}
      paint(list);wire(list);panel();fill()
    }
    // 点选只换右边，商品行、惯性滚动和位置都不动。旧确认按钮随详情一起失效。
    function panel(){
      const aside=root.querySelector('aside');
      aside.innerHTML=side();aside.scrollTop=0;
      const erase=root.querySelector('[data-act=erase]');if(erase)erase.hidden=!word;
      foot();paint(aside);wire(aside);forms()
    }
    function choose(x,b){
      o=x;notice='';aim();
      root.querySelector('#mkRows').querySelector('[aria-pressed=true]')?.setAttribute('aria-pressed','false');
      b?.setAttribute('aria-pressed','true');panel()
    }
    // 点开一种货，右边先摆上最便宜的那单。收起来时右边不变。
    function toggle(key){
      const r=rows.find(x=>x.pile===key),list=root.querySelector('#mkRows'),el=list.querySelector('.mkPile[data-goods="'+key+'"]');
      if(!r||!el)return;
      if(opened.has(key))opened.delete(key);else opened.add(key);
      const swap=opened.has(key)&&!r.lots.includes(o);
      if(swap)choose(r.lots[0]);
      el.innerHTML=pileBody(r);wire(el);paint(el);
      // 点的是靠下的一行时往上带一点，让展开的几家露出来。收起时让这一行留在眼前。
      const low=el.offsetTop+Math.min(el.offsetHeight,list.clientHeight)-list.scrollTop-list.clientHeight;
      if(low>0)list.scrollTop+=low;else if(el.offsetTop<list.scrollTop&&!opened.has(key))list.scrollTop=el.offsetTop;
      fill()
    }
    function draw(stay=false){
      const before=root.querySelector('#mkRows'),top=stay&&before?.scrollTop||0;
      load();arrange();
      const clock=khEco.clockHint(t),held=mine().reduce((n,x)=>n+x.hold,0);
      const tabs={browse:'逛市',sell:'出售',mine:'我的挂单 '+(mine().length+(gm?.orders.length||0)),log:'记录'};
      shown=top?Math.ceil(top/(rowH||50))+FIRST:0;
      let html='<header><h3>'+khMenuArt.icon('auction')+'拍卖行</h3><span class="mkRight">可用 '+money(ch.gold)+
        (held?'　冻结 '+money(held):'')+'</span>'+button('back','关闭')+'</header><nav>'+
        Object.entries(tabs).map(([k,v])=>'<button class="tab'+(k===tab?' on':'')+'" data-tab="'+k+'" aria-pressed="'+(k===tab)+'">'+khMenuArt.icon(k==='log'?'book':k)+v+'</button>').join('')+
        '<small class="mkRight">'+(clock?'计时暂停':ready?stamp(t)+' 行情':'')+'</small>'+button('refresh','刷新')+'</nav>';
      if(!ready)html+='<div class="mkEmpty mkWait">'+(waiting?'正在核对你离开这段时间的买卖<br>好了会自动打开，不用点刷新':'暂时无法读取行情，请刷新重试。')+'</div>';
      else if(tab==='log')html+=ledger(m.log,gm?.log||[]);
      else html+='<section class="mkBody"><div class="mkList">'+(tab==='mine'?'':filters())+(tab==='browse'?'<div id="mkLack">'+lackHtml()+'</div>':'')+'<div class="scroll" id="mkRows" data-total="'+rows.length+'">'+
        listed()+'</div></div><aside class="scroll">'+side()+'</aside></section>';
      html+='<footer role="status" class="'+(notice||clock?'mkNotice':'')+'">'+hint()+'</footer>';
      if(ready&&!target&&(tab==='browse'||tab==='sell'))html+=picker();
      root.innerHTML=html;composing=false;
      const search=root.querySelector('#mkQuery');
      if(search){
        search.value=word;
        root.querySelector('[data-act=erase]').hidden=!word;
        const submit=()=>{
          if(!active()||!search.isConnected)return;
          word=search.value;query.text=word.trim().toLowerCase();narrow(true)
        };
        search.addEventListener('compositionstart',()=>{composing=true});
        search.addEventListener('compositionend',()=>{composing=false;submit()});
        search.oninput=e=>{if(!composing&&!e.isComposing&&word!==search.value)submit()};
        search.onkeydown=e=>{if(e.key==='Enter'&&!composing&&!e.isComposing){e.preventDefault();search.blur()}};
      }
      paint(root);wire(root);
      const list=root.querySelector('#mkRows');
      if(list&&ready&&tab!=='log'){
        list.onscroll=fill;fill();
        if(top){list.scrollTop=top;fill()}
        else{
          const row=list.querySelector('[aria-pressed=true]');
          if(row&&row.offsetTop+row.offsetHeight>list.clientHeight)list.scrollTop=row.offsetTop
        }
      }
      forms()
    }
    // 右边要填数的几种：装备寄售、材料寄售、流拍重挂。
    function forms(){
      if(!ready||!o)return;
      const again=!o.gear&&canRelist(o,t);
      if(o.gear&&tab==='sell'){
        const ask=input('price'),go=root.querySelector('[data-act=piece]');
        ask.oninput=()=>{
          const n=read('price');go.disabled=!n;
          root.querySelector('#khGearNet').textContent=n?'手续费 '+num(fee(n))+' 金，实收 '+num(n-fee(n))+' 金':'请输入有效售价'
        };
        ask.oninput()
      }else if(!o.gear&&(tab==='sell'||again)){
        const estimate=()=>{
          const lo=read('start'),hi=read('buy'),n=again?o.qty:read('qty'),ok=int(n,1,again?MAX_QTY:Math.min(o.qty,most(goods[o.mat])))&&int(lo,1,hi-1)&&hi<=MAX_PRICE;
          root.querySelector('#mkEstimate').textContent=ok?'成交实收 '+num(lo-fee(lo))+' – '+num(hi-fee(hi))+' 金':'请核对数量，一口价须高于起拍价';
          root.querySelector(again?'[data-act=relist]':'[data-act=sell]').disabled=!ok;
        };
        if(!again)input('qty').oninput=()=>{
          const n=read('qty');
          if(n&&n<=most(goods[o.mat])){
            const [start,buy]=suggested(goods[o.mat],n);
            input('start').value=start;
            input('buy').value=buy;
          }
          estimate();
        };
        input('start').oninput=input('buy').oninput=estimate;
        estimate();
      }
    }
    function press(b){
      if(!active()||!b.isConnected)return;
      const {act,lot,pile,tab:next}=b.dataset;
      if(draft||act==='filter'||act==='summary'){
        if(draft&&!b.closest('.mkShade'))return;
        return editFilter(act,b,q=>collect(q).length)
      }
      if(act==='back')return back();
      if(b.dataset.kind!==undefined)return chooseKind(b.dataset.kind);
      if(act==='refresh')return update();
      if(act==='wear'){wearOnly=!wearOnly;return narrow()}
      if(act==='erase'){
        const search=root.querySelector('#mkQuery');
        word=query.text=search.value='';composing=false;narrow(true);search.focus();return
      }
      if(act==='clear'||next){
        const keepGear=next&&query.skill==='gear'&&(next==='sell'||next==='browse');
        if(next)tab=next;else wearOnly=true;
        const order=query.sort;
        target=null;word='';query=blank();
        if(next)query.sort=order;
        if(keepGear)query.skill='gear';
        return narrow()
      }
      if(composing)return;
      if(pile!==undefined)return toggle(pile);
      if(lot!==undefined)return choose(lots[+lot],b);
      if(act==='want'){
        if(wantAdd(ch,b.dataset.want)){notice='记下了。你在主城时，一到货就告诉你。';draw(true)}
        return
      }
      if(act==='learn'){
        const r=recipeOf(b.dataset.want);
        return khEco.get('craft').open(()=>{if(CH===ch&&G===scene)open(back,opts)},{job:r.job,t:r.t,key:r.key})
      }
      if(!ready||!o)return;
      if(o.gear){
        if(act!=='piece'||!gm)return;
        const kind=tab==='sell'?'sell':tab==='mine'?'cancel':'buy';
        if(kind==='buy'&&!b.dataset.confirm){
          b.dataset.confirm='1';b.textContent='确认付 '+num(o.price)+' 金';return
        }
        const result=gearTrade(ch,{kind,uid:o.id,seq:gm.seq,price:kind==='sell'?read('price'):0});
        notice=result.ok?{sell:'已上架，装备由拍卖行暂存',buy:'已买下 '+o.info.name+'，付了 '+num(o.price)+' 金',cancel:'装备已退回'}[kind]:result.error;
        if(result.ok&&kind==='sell'){tab='mine';query=blank();word='';return draw()}
        return draw(true)
      }
      if(act==='relist'&&canRelist(o,t))return update({kind:act,seq:m.seq,id:o.id,mat:o.mat,qty:o.qty,start:read('start'),buy:read('buy')});
      if(act==='sell')return update({kind:act,seq:m.seq,mat:o.mat,qty:read('qty'),start:read('start'),buy:read('buy')});
      // 确认只跟随本行。成交后即使连点，下一件也必须重新核价。
      if(act==='buy'&&!b.dataset.confirm){
        b.dataset.confirm='1';
        b.textContent='确认付 '+num(o.buy-o.hold)+' 金';
        return;
      }
      update({kind:act,id:o.id,limit:act==='bid'?read('limit'):0},
        act==='buy'?'已买下 '+titleOf(goods[o.mat])+' '+o.qty+' '+unit(goods[o.mat])+'，共付 '+num(o.buy)+' 金，已入包':'');
    }
    update();
  }
