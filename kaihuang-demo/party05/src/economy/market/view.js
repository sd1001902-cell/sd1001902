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
    const price=item.price*n;
    return isPlan(item)&&item.tier===2?[Math.floor(price*.8),price]:[price,Math.ceil(price*1.25)];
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
  function ledger(log){
    const kinds={out:'被超价',sold:'售出',buy:'一口价购入',won:'拍得',cancel:'已撤回',expire:'流拍退回',relist:'流拍后重新上架'};
    return '<div class="scroll mkLedger">'+(log.map(r=>{
      let money='商品已退回';
      if(r.kind==='relist')money='原物转新单';
      else if(r.kind==='sold')money='实收 '+num(r.amount-fee(r.amount))+' 金 · 手续费 '+num(fee(r.amount))+' 金';
      else if(r.kind==='out')money='已退 '+num(r.refund)+' 金';
      else if(r.amount)money='支出 '+num(r.amount)+' 金'+(r.refund?' · 退差价 '+num(r.refund)+' 金':'');
      return '<div class="mkLine">'+icon(r.mat)+'<span class="mkWide"><b>'+titleOf(goods[r.mat])+' × '+r.qty+'</b>　'+kinds[r.kind]+
        '<small>'+stamp(r.at,true)+'　'+(r.by?esc(r.by)+' · ':'')+'单号 '+(r.id<0?'售'+(-r.id):'拍'+r.id)+'</small></span>'+
        '<span class="mkEnd gold">'+money+'</span></div>';
    }).join('')||'<p class="mkEmpty">还没有交易记录</p>')+'</div>';
  }
  function open(back,opts={}){
    const ch=CH,scene=G;
    if(!ch||typeof back!=='function')return;
    popup('','<style>'+style+'</style><section id="khMarket"></section>',[]);
    const root=$('#khMarket');
    let target=good(opts.mat)?goods[opts.mat]:null;
    let tab=opts.sell?'sell':'browse',selected=opts.sell?target?.id:null,notice='',ready=false;
    const jobs={},raw={},hasOld=items.some(i=>i.legacy);
    for(const i of items){
      const key=jobOf(i);
      jobs[key]=i.jobName||skills[key]||i.job;
      if(kindOf(i)==='raw')raw[key]=skills[key]
    }
    const blank=()=>({skill:'',job:'',tier:'',legacy:'',sort:'',text:''});
    let query=blank(),word='',composing=false;
    const active=()=>CH===ch&&G===scene&&SCREEN==='pop'&&root.isConnected&&$('#khMarket')===root;
    const button=(key,title,main=false,disabled=false)=>'<button type="button" class="'+(main?'big':'btn')+'" data-act="'+key+'"'+(disabled?' disabled':'')+'>'+title+'</button>';
    const money=x=>'<span class="gold">'+num(x)+' 金</span>';
    const field=(key,label,value)=>'<label>'+label+'<input data-field="'+key+'" inputmode="numeric" maxlength="6" value="'+value+'"></label>';
    const input=k=>root.querySelector('[data-field="'+k+'"]');
    const read=k=>/^[0-9]{1,6}$/.test(input(k).value)?Number(input(k).value):0;
    function filter(key,label,opts,shortcuts=''){
      return '<select aria-label="'+label+'" data-filter="'+key+'">'+Object.entries(opts).map(([k,title])=>
        '<option value="'+k+'"'+(query[key]===k?' selected':'')+'>'+title+'</option>').join('')+shortcuts+'</select>';
    }
    function filters(){
      if(target)return '<div class="mkFilters mkLine"><b>'+titleOf(target)+'</b>'+button('clear','全部商品')+'</div>';
      // 保留按矿石、鱼获等直接查原料的快捷项，选中后展开为两个可分别修改的条件。
      const shortcuts='<optgroup label="原材料直达">'+Object.entries(raw).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')+'</optgroup>';
      return '<div class="mkFilters"><div class="mkTools"><div class="mkSearch">'+
        '<input id="mkQuery" type="text" aria-label="搜索商品名称" placeholder="搜索商品名称" autocomplete="off" enterkeyhint="search" maxlength="48">'+
        '<button type="button" data-act="erase" aria-label="清空关键词">×</button></div>'+
        (tab==='browse'?filter('sort','排序',{'':'即将结束',unit:'一口单价低',bid:'竞价总价低'}):'')+
        button('clear','重置')+'</div><div class="mkTools">'+
        filter('skill','商品类型',{'':'全部类型',raw:'原材料',part:'半成品',made:'成品',...(plans.length?{plan:'图纸'}:{})},shortcuts)+
        filter('job','职业或原料分类',{'':'全部分类',...jobs})+filter('tier','品阶',{'':'全部品阶',1:'初级',2:'中级',3:'高级',4:'特级'})+
        (hasOld?filter('legacy','新旧物品',{'':'新旧不限',old:'旧物',new:'非旧物'}):'')+'</div></div>';
    }
    const due=(o,t)=>canRelist(o,t)?'<span class="mkAgain">流拍 · 可重新上架</span>':o.from+LIFE<=t?'待入包':'余 '+Math.ceil((o.from+LIFE-t)/60000)+' 分';
    function lot(o,t){
      if(tab==='sell')return '<span class="mkWide"><b>'+titleOf(goods[o.mat])+'</b><small>'+category(goods[o.mat])+' · '+goods[o.mat].tier+' 阶</small></span>'+
        '<span class="mkEnd">持有 '+num(o.qty)+'<small>参考 '+goods[o.mat].price+' 金 / '+unit(goods[o.mat])+'</small></span>';
      const q=quote(o,t);
      return '<span class="mkWide"><b>'+titleOf(goods[o.mat])+' × '+o.qty+'</b><small>'+
        (o.hold?'你领先':o.seller?esc(o.seller):q.by?'有人竞价':'我的寄售')+' · '+due(o,t)+'</small></span>'+
        '<span class="mkEnd">'+(q.top?'现价 ':'起拍 ')+money(price(q))+'<small>一口价 '+num(o.buy)+' 金</small></span>';
    }
    function detail(o,t){
      const item=goods[o.mat];
      let h='<div class="mkLine">'+icon(o.mat)+'<span class="mkWide"><b>'+titleOf(item)+(tab==='sell'?'':' × '+o.qty)+'</b><small>'+
        category(item)+' · '+item.tier+' 阶 · 参考 '+item.price+' 金 / '+unit(item)+(item.job?'<br>'+item.detail:'')+'</small></span></div>';
      if(isPlan(item)){
        const p=khEco.get('plans'),reserved=p?.pending?.(ch,item.id)||0;
        if(tab==='browse')h+='<p>持有 '+num(quantity(khEco.read(ch),item.id))+' 张 · '+
          (p?.inspect?.(ch,item.id)?.learnedPlan?'已学会，可转卖多余图纸':'购入后需另行学习')+'</p>';
        if(reserved)h+='<p class="gold">另有 '+reserved+' 张待领取，已预留空间。</p>';
      }
      const again=canRelist(o,t);
      if(tab==='sell'||again){
        const [start,buy]=suggested(item,again?o.qty:1);
        h+=again?'<p class="mkAgain">流拍后空间不足。腾出位置再刷新可退回，也可将原货整组改价再卖。</p>':
          field('qty','数量（持有 '+num(o.qty)+' '+unit(item)+'）',1);
        return h+field('start','整组起拍价',start)+
          field('buy','整组一口价',buy)+'<p id="mkEstimate"></p>'+
          '<div class="mkActions">'+button(again?'relist':'sell',again?'重新上架 · 30 分钟':'确认上架 · 30 分钟',true)+'</div>'+
          (again?'<p>沿用原卖位，不再扣货。仅成交收取 5% 手续费。</p>':'<p>上架后暂扣商品。无人竞价可撤单，流拍原量退回。</p>');
      }
      const q=quote(o,t),min=minimum(q);
      if(o.from+LIFE<=t)return h+'<p>存放空间不足，'+(o.hold?'已拍得':'流拍的')+'商品仍为你保留。腾出 '+o.qty+' '+unit(item)+'空间后刷新即可入包。</p>';
      h+='<p>卖家　'+(o.seller?esc(o.seller):'你')+'　·　'+stamp(o.from+LIFE)+' 截拍</p>'+
        '<div class="mkLine mkPrice"><span>整组'+(q.top?'现价':'起拍')+' '+money(price(q))+'</span><span class="mkRight">一口价 '+money(o.buy)+'</span></div>'+
        '<p>'+(q.by===null?'暂无出价':'领先者　'+(o.hold?'你':esc(q.by)))+'　·　一口单价 '+(o.buy/o.qty).toFixed(2)+' 金</p>';
      if(!o.seller)return h+'<p>按当前价格成交，扣 '+fee(price(q))+' 金手续费，实收 '+num(price(q)-fee(price(q)))+' 金。</p>'+
        (q.top?'<p>已有出价，不能撤回。</p>':'<div class="mkActions">'+button('cancel','撤回商品')+'</div>');
      if(o.hold)h+='<p class="gold">已冻结 '+num(o.hold)+' 金。一口价还需支付 '+num(o.buy-o.hold)+' 金。</p>';
      else if(min<o.buy)h+=field('limit','最高出价（金）',min);
      const bid=!o.hold&&min<o.buy;
      return h+'<div class="mkActions">'+(bid?button('bid','确认竞价',false,ch.gold<min):'')+
        button('buy','一口价买下',true,ch.gold+o.hold<o.buy)+'</div>'+
        (ch.gold<(bid?min:o.buy-o.hold)?'<p>可用金币不足</p>':'')+
        '<p>冻结最高出价，自动加价 1 金，同价先到者得。被超过退全款，拍得退差价。</p>';
    }

    function update(a){
      if(!active())return;
      const result=trade(ch,a);
      ready=result.ok;
      if(!result.ok){
        notice=result.error;
        // 报价过时也要把最新成交显示出来。保存失败则停在重试页，避免基于旧账继续操作。
        if(a&&result.rejected)ready=trade(ch).ok;
      }else{
        const events=result.events;
        notice={sell:'已上架，商品已冻结',relist:'已按原数量重新上架，未再扣货',bid:events.at(-1)==='return'?'对方先出价且上限不低于你，金币已退回':'竞价成功，最高出价已冻结',
          cancel:'已撤单，商品已退回',buy:'已买下，商品已入包'}[a?.kind]||
          (events.length?'结算了 '+events.length+' 笔交易，详情见记录':'');
        if(a?.kind==='sell'||a?.kind==='relist'||a?.kind==='bid'&&events.at(-1)==='bid'){
          target=null;tab='mine';selected=a.kind==='bid'?a.id:-khEco.read(ch).market.seq;
        }
      }
      draw();
    }

    function narrow(typing=false){
      selected=null;notice='';draw(typing)
    }
    function draw(typing=false){
      const d=khEco.read(ch),m=d.market,t=m.at,clock=khEco.clockHint(t);
      const {sort}=query;
      const orders=ready?m.orders:[],mine=orders.filter(o=>!o.seller||o.hold);
      const held=mine.reduce((s,o)=>s+o.hold,0);
      let rows=[];
      if(tab==='sell')rows=items.filter(i=>quantity(d,i.id)).map(i=>({id:i.id,mat:i.id,qty:quantity(d,i.id)}));
      if(tab==='mine')rows=mine;
      if(tab==='browse')rows=orders.filter(o=>o.seller&&o.from+LIFE>t).sort((a,b)=>
        sort==='unit'?a.buy/a.qty-b.buy/b.qty:sort==='bid'?price(quote(a,t))-price(quote(b,t)):a.from-b.from);
      if(tab==='browse'||tab==='sell')rows=rows.filter(o=>target?o.mat===target.id:matches(goods[o.mat],query));
      const o=rows.find(x=>x.id===selected)||rows[0];
      selected=o?.id;
      const tabs={browse:'逛市',sell:'出售',mine:'我的挂单 '+mine.length,log:'记录'};
      const empty=tab==='mine'?'暂无寄售或领先的竞拍':tab==='sell'?'暂时没有可出售的商品。':'暂无在售商品，稍后再来看看。';
      const filtered=tab!=='mine'&&(query.text||query.skill||query.job||query.tier||query.legacy);
      const message=filtered?'没有匹配的商品，试试更换关键词或重置筛选。':empty;
      const lots=rows.map((r,i)=>'<button class="mkLine mkLot" data-lot="'+i+'" aria-pressed="'+(o===r)+'">'+icon(r.mat)+lot(r,t)+'</button>').join('')||
        '<div class="mkEmpty">'+message+'</div>';
      const side=o?detail(o,t):'<p class="mkEmpty">'+(filtered?'更改条件后再选择商品':'每 15 分钟到货一批<br>离线期间也会成交')+'</p>';
      const tips={browse:'整组计价 · 每 15 分钟补货 · 刷新查看最新报价，离线也可成交',sell:'每组 1–99 件 · 成交收 5% 手续费，向上取整，卖家至少得 1 金',
        mine:'寄售、竞拍各限 8 单 · 结算后自动入账，明细见记录',log:'保留最近 48 笔成交、退回与撤单记录'};
      const hint=notice||clock||tips[tab];
      // 输入时保留正在组词的节点、光标和软键盘。商品与操作区整体换新，旧确认不可复用。
      if(typing){
        const list=root.querySelector('#mkRows'),aside=root.querySelector('aside'),footer=root.querySelector('footer');
        list.innerHTML=lots;aside.innerHTML=side;list.scrollTop=aside.scrollTop=0;
        footer.textContent=hint;footer.classList.toggle('mkNotice',!!clock)
      }else{
        let html='<header><h3>'+khMenuArt.icon('auction')+'拍卖行</h3>'+(gearService()?button('equipment','装备'):'<small class="mkTag">本档模拟玩家</small>')+'<span class="mkRight">可用 '+money(ch.gold)+
          (held?'　冻结 '+money(held):'')+'</span>'+button('back','返回')+'</header><nav>'+
          Object.entries(tabs).map(([k,v])=>'<button class="tab'+(k===tab?' on':'')+'" data-tab="'+k+'" aria-pressed="'+(k===tab)+'">'+khMenuArt.icon(k==='log'?'book':k)+v+'</button>').join('')+
          '<small class="mkRight">'+(clock?'计时暂停':ready?stamp(t)+' 行情':'')+'</small>'+button('refresh','刷新')+'</nav>';
        if(!ready)html+='<div class="mkEmpty">暂时无法读取行情，请刷新重试。</div>';
        else if(tab==='log')html+=ledger(m.log);
        else html+='<section class="mkBody"><div class="mkList">'+(tab==='mine'?'':filters())+'<div class="scroll" id="mkRows">'+
          lots+'</div></div><aside class="scroll">'+side+'</aside></section>';
        html+='<footer role="status" class="'+(notice||clock?'mkNotice':'')+'">'+hint+'</footer>';
        root.innerHTML=html;
        composing=false;
      }
      const search=root.querySelector('#mkQuery');
      if(search){
        if(!typing)search.value=word;
        root.querySelector('[data-act=erase]').hidden=!word;
        const submit=()=>{
          if(!active()||!search.isConnected)return;
          word=search.value;query.text=word.trim().toLowerCase();narrow(true)
        };
        if(!typing){
          search.addEventListener('compositionstart',()=>{composing=true});
          search.addEventListener('compositionend',()=>{composing=false;submit()})
        }
        search.oninput=e=>{if(!composing&&!e.isComposing&&word!==search.value)submit()};
        search.onkeydown=e=>{if(e.key==='Enter'&&!composing&&!e.isComposing){e.preventDefault();search.blur()}};
      }
      const art=khEco.get('art');
      for(const cv of root.querySelectorAll('canvas[data-mat]'))art?.icon?.(cv.getContext('2d'),cv.dataset.mat,34,34,60);
      const list=root.querySelector('#mkRows'),row=list?.querySelector('[aria-pressed=true]');
      if(row&&row.offsetTop+row.offsetHeight>list.offsetTop+list.clientHeight)list.scrollTop=row.offsetTop-list.offsetTop;
      const again=canRelist(o,t);
      if(ready&&o&&(tab==='sell'||again)){
        const estimate=()=>{
          const lo=read('start'),hi=read('buy'),n=again?o.qty:read('qty'),ok=int(n,1,Math.min(o.qty,MAX_QTY))&&int(lo,1,hi-1)&&hi<=MAX_PRICE;
          root.querySelector('#mkEstimate').textContent=ok?'成交实收 '+num(lo-fee(lo))+' – '+num(hi-fee(hi))+' 金':'请核对数量，一口价须高于起拍价';
          root.querySelector(again?'[data-act=relist]':'[data-act=sell]').disabled=!ok;
        };
        if(!again)input('qty').oninput=()=>{
          const n=read('qty');
          if(n&&n<=MAX_QTY){
            const [start,buy]=suggested(goods[o.mat],n);
            input('start').value=start;
            input('buy').value=buy;
          }
          estimate();
        };
        input('start').oninput=input('buy').oninput=estimate;
        estimate();
      }
      for(const select of root.querySelectorAll('[data-filter]'))select.onchange=()=>{
        if(!active()||!select.isConnected)return;
        const k=select.dataset.filter;
        if(k==='skill'&&Object.hasOwn(raw,select.value)){query.skill='raw';query.job=select.value}
        else query[k]=select.value;
        narrow();
      };
      for(const b of root.querySelectorAll('button'))b.onclick=()=>{
        if(!active()||!b.isConnected)return;
        const {act,lot,tab:next}=b.dataset;
        if(act==='back')return back();
        if(act==='equipment')return openGear(()=>open(back));
        if(act==='refresh')return update();
        if(act==='erase'){word=query.text=search.value='';composing=false;narrow(true);search.focus();return}
        if(act==='clear'||next){
          if(next)tab=next;
          const order=query.sort;
          target=null;word='';query=blank();
          if(next)query.sort=order;
          return narrow()
        }
        if(composing)return;
        if(lot!==undefined){
          const top=list.scrollTop;
          selected=rows[+lot].id;notice='';draw();root.querySelector('#mkRows').scrollTop=top;
          return;
        }
        if(!ready||!o)return;
        if(act==='relist'&&again)return update({kind:act,seq:m.seq,id:o.id,mat:o.mat,qty:o.qty,start:read('start'),buy:read('buy')});
        if(act==='sell')return update({kind:act,seq:m.seq,mat:o.mat,qty:read('qty'),start:read('start'),buy:read('buy')});
        // 确认只跟随本行。成交后即使连点，下一件也必须重新核价。
        if(act==='buy'&&!b.dataset.confirm){
          b.dataset.confirm='1';
          b.textContent='确认付 '+num(o.buy-o.hold)+' 金';
          return;
        }
        update({kind:act,id:o.id,limit:act==='bid'?read('limit'):0});
      };
    }
    update();
  }
