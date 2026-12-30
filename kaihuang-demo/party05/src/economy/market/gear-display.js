  // 价格、物品及单双绿字取当次实物。浏览信息不写入背包，也不重新抽取属性。
  function gearGold(n){
    return '<span class="gold geMoney"><i aria-hidden="true"></i>'+num(n)+' 金</span>'
  }
  function gearSheet(ch,row,api){
    const g=row.info,p=row.piece||api.find(ch,g.uid),it=api.view(ch,p);
    const usable=canUse(ch.cls,it),kind=SLOT_N[it.slot]||'装备';
    const primary=usable?khMainName(ch.cls,roleOfChar(ch)):it.at==='plate'?'力量':it.at==='leather'?'敏捷':it.at==='cloth'?'智力':'主属性';
    const stat=(k,v)=>'<span>'+k+' <strong>'+v+'</strong></span>';
    const main=[[primary,it.pow],['耐力',it.sta],['护甲',it.arm]].filter(a=>a[1]).map(([k,v])=>stat(k,'+'+v));
    const green=Object.entries(it.khRolledGreen).map(([k,v],i)=>stat(KH_GREEN_N[k],'+'+v+(khGearDual(it)?' · '+p.roll[i]+'%':'')));
    return '<div class="gePiece mkLine" data-grade="'+g.tier+'">'+khMarketPieceArt(g.id,64)+
      '<span class="mkWide" data-grade="'+g.tier+'"><b>'+esc(g.name)+'</b>'+
      '<small>'+QN[it.q]+' · '+kind+' · 装等 '+it.il+'</small><small class="'+(usable?'':'geWarn')+'">'+
      (usable?'':'本职业不可用 · ')+(p.bound?'已绑定':'装备后绑定')+'</small></span></div>'+
      '<div class="geStats">'+
      (it.wspd?'<div class="geWeapon">'+stat('伤害',it.wmin+'–'+it.wmax)+stat('速度',it.wspd.toFixed(2))+'</div>':'')+
      (main.length?'<div>'+main.join('')+'</div>':'')+
      (green.length?'<div class="'+(p.dur?'geGreen':'geWarn')+'">'+green.join('')+(p.dur?'':'<span>绿字暂停</span>')+'</div>':'')+
      '<div class="geWear'+(p.dur<20?' geWarn':'')+'">耐久<i><i style="width:'+p.dur+'%"></i></i><span>'+p.dur+'/100</span></div></div>'
  }
  // 与材料共用一个窗口和筛选状态，行标使用单件 UID，绝不按模板号操作。
  function openGear(back){return open(back,{gear:true})}
  function gearRows(ch,tab,query,api){
    const m=ch.khGearMarket;
    if(!m||tab==='log')return [];
    const lots=tab==='sell'?api.list(ch).map(info=>({info,price:info.price})):
      (tab==='mine'?m.orders:m.offers).map(o=>({...o,info:api.info(o.piece)}));
    return lots.filter(o=>{
      if(tab==='mine')return true;
      const it=ITEM[o.info.id];
      return (!query.skill||query.skill==='gear')&&!query.job&&!query.tier&&!query.legacy&&
        (!query.slot||query.slot===it.slot)&&(!query.grade||+query.grade===it.q)&&
        (!query.text||it.n.toLowerCase().includes(query.text))
    }).map(o=>({...o,id:o.info.uid,gear:true,from:o.at,buy:o.price,qty:1}))
  }
  function gearLine(o,tab,t){
    const due=o.at+LIFE<=t?'满仓待退':stamp(o.at+LIFE)+' 截止';
    return khMarketPieceArt(o.info.id,40)+'<span class="mkWide" data-grade="'+o.info.tier+'"><b>'+esc(o.info.name)+'</b><small>'+
      (tab==='sell'?'背包 · 未绑定':(tab==='browse'?esc(o.who)+' · ':'')+due)+'</small></span>'+
      '<span class="mkEnd">'+(tab==='sell'?'参考 ':'')+gearGold(o.price)+'</span>'
  }
  function gearDetail(ch,row,tab,t){
    let h=gearSheet(ch,row,gearService())+'<div class="geDeal">';
    if(tab==='sell')h+='<label>一口价（金币）<input id="khGearAsk" data-field="price" value="'+Math.min(MAX_PRICE,Math.max(1,row.info.price))+'" inputmode="numeric" maxlength="6"></label><small id="khGearNet"></small>';
    else h+='<div class="geQuote">一口价 '+gearGold(row.price)+'</div>';
    if(tab==='mine'&&t>=row.at+LIFE)h+='<p>装备已保留。腾出一个背包格后刷新领取。</p>';
    else h+='<button type="button" class="big" data-act="piece">'+(tab==='browse'?'购买此件':tab==='sell'?'上架 30 分钟':'撤回此件')+'</button>';
    return '<div class="geSheet">'+h+'</div></div>'
  }
  function gearRecord(r){
    return '<div class="mkLine">'+khMarketPieceArt(r.id,36)+'<span class="mkWide" data-grade="'+(ITEM[r.id].q+1)+'"><b>'+
      esc(ITEM[r.id].n)+'</b>　'+gearKinds[r.kind]+'<small>'+stamp(r.at,true)+' '+esc(r.who)+'</small></span><span class="mkEnd">'+
      (r.kind==='sold'?'实收 '+gearGold(r.price-fee(r.price)):r.kind==='buy'?'支出 '+gearGold(r.price):'已退回背包')+'</span></div>'
  }
  const khGearDisplayCSS=`
  #khMarket.khGE .mkBody{grid-template-columns:minmax(0,1.14fr) minmax(0,1fr)}
  #khMarket.khGE .mkLot[data-piece]{gap:11px;padding:8px 13px;position:relative}
  #khMarket.khGE .mkLot[data-piece][aria-pressed=true]{background:linear-gradient(106deg,#204b43,#163730 65%,#284139);border-color:#7bb495}
  #khMarket.khGE .mkLot[data-piece][aria-pressed=true]::after{content:"";position:absolute;right:0;top:calc(50% - 5px);border:5px solid transparent;border-right-color:#edbc73}
  #khMarket.khGE .mkLot[data-piece] b{font:700 16px/1.4 var(--serif);letter-spacing:.5px}
  #khMarket.khGE .mkLot[data-piece] small{margin-top:2px}
  #khMarket .geMoney{display:inline-flex;align-items:center;gap:5px;white-space:nowrap;vertical-align:middle}
  #khMarket .geMoney i{position:relative;width:14px;height:14px;border-radius:100%;border:1px solid #ffe39a;box-shadow:inset 0 0 0 1px #ab6429,0 1px 2px #0009;background:linear-gradient(135deg,#ffe8a3,#e89932)}
  #khMarket .geMoney i::after{content:"";position:absolute;inset:4px;background:#844616;box-shadow:0 1px #fdecad}
  #khMarket.khGE aside:has(.geSheet){padding:0;background:radial-gradient(ellipse at 10% 0,#45504388,transparent 73%),#1b1a18}
  #khMarket .geSheet{display:flex;flex-direction:column;min-height:100%}
  #khMarket.khGE .gePiece.mkLine{padding:13px 16px;gap:14px;margin:0;background:var(--ka-silk),linear-gradient(105deg,#4f683f22,#0e181693);border-bottom:1px solid #b1995a77;position:relative}
  #khMarket .gePiece::after{position:absolute;content:"";width:6px;height:6px;left:50%;bottom:-4px;background:#c0a66f;border:1px solid #241b12;transform:rotate(45deg)}
  #khMarket.khGE .gePiece b{font:700 20px/1.4 var(--serif);letter-spacing:1px;text-shadow:0 1px 2px #0b0907}
  #khMarket.khGE .gePiece small{font-size:13px;color:#dcd1bb}
  #khMarket .geStats{display:flex;flex:1;flex-direction:column;justify-content:space-evenly;gap:4px;padding:8px 16px;line-height:1.5;color:#e2d6bb;font-variant-numeric:tabular-nums}
  #khMarket .geStats>div{display:flex;gap:2px 14px;flex-wrap:wrap;align-items:center}
  #khMarket .geStats strong{color:#fff0cc}
  #khMarket .geGreen,#khMarket .geGreen strong{color:#98ddb0}
  #khMarket.khGE .geWarn,#khMarket.khGE .geWarn strong{color:#ff9978}
  #khMarket .geWear{font-size:13px;color:#d0c4ad}
  #khMarket .geWear>i{height:7px;flex:1;background:#0c100e;border:1px solid #ab915555;border-radius:4px;overflow:hidden}
  #khMarket .geWear i i{height:100%;display:block;background:linear-gradient(#86d2b2,#489578)}
  #khMarket .geWarn i i{background:#dd7341}
  #khMarket .geDeal{border-top:1px solid #99753f77;background:linear-gradient(105deg,#49371e66,#30251c88);padding:7px 16px 11px}
  #khMarket .geDeal :is(.geQuote,label){display:flex;align-items:center;justify-content:space-between;color:#e4cfaa}
  #khMarket .geQuote .gold{font-size:19px}
  #khMarket .geDeal .big{width:100%;margin-top:5px;font-weight:bold;font-size:16px;letter-spacing:2px}
  #khMarket #khGearNet{color:#e4cfaa;text-align:right;margin-top:2px;white-space:normal}
  body:has(#khMarket.khGE) #khToast{bottom:max(10px,50% - 244px);left:auto;right:max(20px,50% - 395px);transform:none;padding:3px 12px;font-size:12px}
  @media(max-height:365px),(max-width:700px){
    #khMarket.khGE .mkLot[data-piece]{gap:7px;padding:5px 10px}
    #khMarket.khGE .mkLot[data-piece] b{font-size:15px}
    #khMarket.khGE .mkLot[data-piece] small{margin-top:0}
    #khMarket.khGE .gePiece.mkLine{padding:6px 10px;gap:9px}
    #khMarket.khGE .gePiece b{font-size:16px}
    #khMarket.khGE .gePiece small{font-size:12px;line-height:1.32}
    #khMarket .gePiece .khMarketPiece{zoom:.8125}
    #khMarket .geStats{font-size:14px;gap:2px;padding:5px 10px;line-height:1.35}
    #khMarket .geStats>div{column-gap:9px}
    #khMarket .geDeal{padding:3px 10px 6px}
    #khMarket .geDeal .big{margin-top:3px;font-size:14px;min-height:32px}
    #khMarket .geDeal input{height:26px}
    #khMarket .geQuote .gold{font-size:16px}
    #khMarket.khGE .tab .kaGlyph{display:inline-block;width:16px;height:16px}
  }
  @media(max-height:430px){
    #khMarket.khGE .mkLot[data-piece]{padding-block:2px}
    #khMarket.khGE .mkLot[data-piece] b{font-size:15px;line-height:1.32}
    #khMarket.khGE .mkLot[data-piece] small{margin-top:1px}
    #khMarket.khGE .geSheet:has(#khGearAsk) .gePiece{padding-block:6px}
    #khMarket .geSheet:has(#khGearAsk) .khMarketPiece{zoom:.8125}
    #khMarket .geSheet:has(#khGearAsk) .geStats,#khMarket .geSheet:has(.geWeapon) .geStats{gap:2px;line-height:1.3;padding-block:5px}
    #khMarket .geSheet:has(#khGearAsk) .geDeal{padding-block:4px 7px}
    #khMarket .geSheet:has(#khGearAsk) .big{margin-top:3px}
    #khMarket .geSheet:has(#khGearAsk) .geDeal label{line-height:1.3;margin:0}
    #khMarket #khGearNet{line-height:1.3}
  }
  #khMarket .mkKinds{display:flex;align-items:stretch;gap:1px;border-bottom:1px solid #92734377;background:#251f19}
  #khMarket .mkKinds button{flex:auto;white-space:nowrap;color:#d3c4ab;min-height:32px;font-size:14px;padding:2px 3px}
  #khMarket .mkKinds button[aria-pressed=true]{box-shadow:inset 0 -2px #f4c677;background:linear-gradient(#a67c3108,#b98b4338);color:#ffe1a0;font-weight:bold}
  #khMarket .mkJump{width:25px;position:relative;display:grid;place-items:center;font-size:13px;color:#d5b377;border-left:1px solid #b3936333}
  #khMarket .mkJump select{position:absolute;inset:0;opacity:0;width:100%;height:100%;padding:0}
  #khMarket .mkJump:focus-within{outline:1px solid #d5b377}
  #khMarket.khGE aside:has(.geSheet) .gePiece{margin:0}
  #khMarket.khGE .mkFilters{padding:4px 7px}
  #khMarket.khGE .mkTools+.mkTools{margin-top:3px}
  #khMarket.khGE .mkLot:not([data-piece]) .mkEnd .geMoney i{display:none}
  #khMarket.khGE .tab .kaGlyph{display:inline-block}
  #khMarket.khGE .tab{gap:5px}
  @container market (max-width:690px){
    #khMarket.khGE .mkKinds button{font-size:13px}
    #khMarket.khGE .tab{gap:3px;letter-spacing:0;padding-inline:6px}
  }
  `;
