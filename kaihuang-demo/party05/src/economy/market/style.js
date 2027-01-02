  const style=`
  #s-pop .pop:has(#khMarket){width:100%;max-width:810px;min-width:0;height:calc(100% - 18px);max-height:492px;padding:0}
  #s-pop #pbody:has(#khMarket){height:100%;overflow:hidden}
  #s-pop #pbody:has(#khMarket)+#pbtns{display:none}
  #khMarket{display:flex;flex-direction:column;height:100%;background:var(--ka-back);border-radius:5px;overflow:hidden;container:market / size}
  #khMarket header,#khMarket nav,#khMarket .mkLine{display:flex;align-items:center;gap:8px}
  #khMarket header{padding:4px 12px;border-bottom:1px solid #a47b47;background:var(--ka-silk),linear-gradient(100deg,#63432a,#31241b 35%,#1d1a18)}
  #khMarket h3{display:flex;align-items:center;gap:6px;font:700 19px var(--serif);letter-spacing:3px;color:#ffdfa4;margin:0;text-shadow:0 2px 1px #120e09;white-space:nowrap}
  #khMarket h3 .kaGlyph{width:24px;height:24px}
  #khMarket .mkRight{margin-left:auto;font-variant-numeric:tabular-nums}
  #khMarket header .mkRight{text-align:right}
  #khMarket .gold{font-weight:700;color:#ffda83;font-variant-numeric:tabular-nums}
  #khMarket nav{gap:2px;padding:1px 9px 0;background:#1614139e;border-bottom:1px solid #8b693f}
  #khMarket .btn,#khMarket .big{min-height:40px;font-size:14px;letter-spacing:1px;padding:5px 11px}
  #khMarket .tab{min-height:40px;justify-content:center;padding:5px 13px;font-weight:bold;color:#d2bd9c;white-space:nowrap;border-inline:1px solid #ad99652b}
  #khMarket .tab.on{color:#ffe3a5;background:var(--ka-mark);border-color:#967143;border-bottom-color:#f1c473;box-shadow:var(--ka-rim)}
  #khMarket .tab.on:before{content:"";position:absolute;bottom:-5px;border:1px solid #925921;width:7px;height:7px;background:#ffdb90;transform:rotate(45deg)}
  #khMarket .mkBody{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);min-height:0;flex:1}
  #khMarket .mkList{display:flex;min-width:0;min-height:0;flex-direction:column;background:#0c0d0d88}
  #khMarket .mkFilters{padding:4px 9px;border-bottom:1px solid #655137;background:#32271c7a}
  #khMarket .mkTools{display:flex;align-items:center;gap:5px}
  #khMarket .mkFilters [data-act=clear]{color:#ffdb97}
  #khMarket .mkSearch{position:relative;flex:1;min-width:0}
  #khMarket .mkSearch:before,#khMarket .mkSearch:after{content:"";position:absolute;pointer-events:none}
  #khMarket .mkSearch:before{width:10px;height:10px;border:2px solid #d4af73;border-radius:50%;left:9px;top:12px}
  #khMarket .mkSearch:after{width:8px;height:2px;background:#d4af73;left:19px;top:25px;transform:rotate(45deg)}
  #khMarket #mkQuery{display:block;width:100%;height:40px;padding:3px 31px 3px 31px;text-align:left;font:14px var(--serif);letter-spacing:0;background:linear-gradient(#100f0d,#1e1e19);border-radius:4px;color:#ffedcc}
  #khMarket #mkQuery::placeholder{color:#d4c09e}
  #khMarket [data-act=erase]{position:absolute;right:0;top:0;width:40px;height:40px;font:20px/1 var(--serif);color:#ffda93}
  #khMarket [data-act=erase][hidden]{display:none}
  #khMarket{position:relative}
  #khMarket .mkTools .mkFilterBtn{display:flex;align-items:center;gap:5px;padding-inline:10px;color:#ffe2a1}
  #khMarket .mkFilterBtn:has(b){background:var(--ka-mark);border-color:#7ab09d;color:#cdffe7}
  #khMarket .mkFilterBtn b{min-width:18px;padding:0 3px;background:#d1e5c5;color:#1a392e;border-radius:10px;font-size:12px}
  #khMarket .mkTools .mkWear{display:flex;align-items:center;gap:6px;padding:0 8px;font-size:12px;line-height:1.3;letter-spacing:0;text-align:left;color:#d9c8a8}
  #khMarket .mkWear i{position:relative;width:15px;height:15px;border:1px solid #ab8a58;border-radius:3px;background:#0e0e0d;flex:none}
  #khMarket .mkWear[aria-pressed=true]{color:#cdffe7;border-color:#7ab09d;background:var(--ka-mark)}
  #khMarket .mkWear[aria-pressed=true] i{border-color:#bfe8cf;background:#123a30}
  #khMarket .mkWear[aria-pressed=true] i:after{content:"";position:absolute;left:4px;top:1px;width:4px;height:8px;border:solid #ffe19a;border-width:0 2px 2px 0;transform:rotate(42deg)}
  #khMarket .mkSummary{position:relative;min-height:28px;padding:0 2px;text-align:left;color:#a4e9cd;font-size:13px;line-height:1.5}
  #khMarket .mkSummary:before{content:"";position:absolute;inset:-9px -6px -4px}
  #khMarket .mkShade{position:absolute;inset:0;display:grid;place-items:center;background:#070907bc;z-index:8}
  #khMarket .mkShade[hidden]{display:none}
  #khMarket .mkPicker{width:min(94%,574px);max-height:96%;display:flex;flex-direction:column;border:1px solid #b68b52;border-radius:7px;
    background:radial-gradient(ellipse at top,#362d23,#191715 87%);box-shadow:0 10px 40px #000d,inset 0 0 0 3px #1a1511,inset 0 0 0 4px #84664078;overflow:hidden}
  #khMarket .mkHeading{display:flex;align-items:center;gap:8px;color:#ffe1a0;padding:3px 6px 3px 17px;border-bottom:1px solid #7c603e;
    font:bold 18px var(--serif);letter-spacing:2px;background:var(--ka-silk),linear-gradient(105deg,#65442c,#2c231b 64%)}
  #khMarket .mkHeading span{font:14px var(--serif);color:#ddc9a3;letter-spacing:0;border-left:1px solid #c9a86d82;padding-left:10px}
  #khMarket .mkHeading button{margin-left:auto;color:#e8cfaa;width:48px;height:40px;font:26px/1 var(--serif)}
  #khMarket .mkFields{padding:7px 17px 8px;min-height:0}
  #khMarket .mkGroup{display:flex;gap:10px;align-items:center;padding:3px 0}
  #khMarket .mkGroup+.mkGroup{border-top:1px solid #b8915133}
  #khMarket .mkGroup strong{font:600 15px var(--serif);color:#edcb8c;letter-spacing:2px;white-space:nowrap}
  #khMarket .mkGroup>div{flex:1;display:grid;gap:5px;grid-template-columns:repeat(var(--cols),minmax(0,1fr))}
  #khMarket .mkGroup button{position:relative;display:flex;align-items:center;justify-content:center;gap:5px;white-space:nowrap;
    border-radius:4px;color:#f0dfc6;background:linear-gradient(#393128,#29241f);border:1px solid #6f5c45;min-height:40px;
    font:15px/1.25 var(--serif);padding:2px}
  #khMarket .mkGroup button i{width:9px;height:9px;border-radius:2px;box-shadow:0 0 0 1px #ffefc766;transform:rotate(45deg)}
  #khMarket .mkGroup button[aria-pressed=true]{background:linear-gradient(#30564b,#1b3d35);border-color:#8ac3a7;color:#d2ffec;font-weight:bold}
  #khMarket .mkGroup button[aria-pressed=true]:after{content:"";position:absolute;bottom:2px;right:2px;
    border:4px solid transparent;border-bottom-color:#fedb95;border-right-color:#fedb95}
  #khMarket .mkConfirm{border-top:1px solid #785d3a;display:flex;gap:12px;align-items:center;justify-content:space-between;padding:8px 16px 11px;background:#130e0b55}
  #khMarket .mkConfirm button{min-height:40px;min-width:105px}
  #khMarket .mkConfirm .big{min-width:150px}
  #khMarket .mkFields button,#khMarket .mkLot,#khMarket .scroll{touch-action:pan-x pan-y;-webkit-touch-callout:none}
  #khMarket .mkLot>*{pointer-events:none}
  @container market (max-width:620px){
    #khMarket .mkTools .mkFilterBtn{padding-inline:7px;gap:3px}
    #khMarket .mkFields{padding-inline:12px}
    #khMarket .mkGroup button{font-size:14px}
    #khMarket .mkGroup>div{gap:4px}
    #khMarket .mkGroup{gap:6px}
  }
  #khMarket .mkFilters.mkLine b{flex:1;overflow-wrap:anywhere}
  #khMarket .mkFilters.mkLine button{flex:none}
  #khMarket .scroll{overscroll-behavior:contain;scrollbar-color:#8c7048 #15130f;scrollbar-width:thin}
  #khMarket #mkRows{position:relative;flex:1}
  #khMarket .mkRest{display:block}
  #khMarket .mkLot{width:100%;height:54px;padding:0 11px;border-bottom:1px solid #946e3e47;text-align:left;line-height:1.45}
  #khMarket #mkRows>:nth-child(even),#khMarket .mkLedger>div:nth-child(even){background-color:#ffda9c08}
  #khMarket .mkLot b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  #khMarket .mkLot .mkEnd{flex:none;max-width:52%}
  /* 点开的一种货：本行粘在顶上，往下看几十家时随时能收起来。 */
  #khMarket .mkArrow{width:8px;height:8px;margin:0 3px 0 2px;border:solid #d9b376;border-width:0 2px 2px 0;transform:translateY(-2px) rotate(45deg);flex:none}
  #khMarket .mkArrow.none{visibility:hidden}
  #khMarket [aria-expanded=true] .mkArrow{transform:translateY(2px) rotate(225deg)}
  #khMarket .mkPile [aria-expanded=true]{position:sticky;top:0;z-index:1;background:linear-gradient(100deg,#47351f,#2c2219 83%);border-color:#a07c46}
  #khMarket .mkSubs{border-left:3px solid #a07c46;background:#0b0f0e}
  #khMarket .mkSub{height:45px;padding:0 24px 0 14px}
  #khMarket .mkSub b{color:#e9dcc0;font-weight:600}
  #khMarket .mkSub .mkLotQty{color:#dccbab;font-size:13px}
  #khMarket .mkSub .mkEnd:last-child{min-width:82px}
  #khMarket .mkLot[aria-pressed=true]{background:linear-gradient(100deg,#28504a,#192e2a 83%);border-color:#769980;box-shadow:inset 3px 0 #ffd884,inset 0 1px #8acab060}
  #khMarket .mkLot:active{background:#47341f}
  #khMarket .mkLine{--tone:#eee0c3}
  #khMarket .mkLine:has([data-grade="2"]){--tone:#8cd392}
  #khMarket .mkLine:has([data-grade="3"]){--tone:#80bafa}
  #khMarket .mkLine:has([data-grade="4"]){--tone:#d89bf8}
  #khMarket .mkIcon{width:37px;height:37px;border-radius:4px;border:1px solid var(--tone);box-shadow:inset 0 1px #fff1ba44,0 1px 3px #0009;background:radial-gradient(color-mix(in srgb,var(--tone) 32%,#141619),#181511);display:grid;place-items:center;flex:none;color:#f6ce79;font:700 19px var(--serif)}
  #khMarket .mkIcon :is(svg,canvas){filter:drop-shadow(0 1px 1px #0e0d0b)}
  #khMarket .mkWide{min-width:0;flex:1;overflow-wrap:anywhere}
  #khMarket .mkEnd{text-align:right;font-variant-numeric:tabular-nums}
  #khMarket b{color:var(--tone);font-size:14px}
  #khMarket small{display:block;color:#c7b79d;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  #khMarket [aria-pressed=true] small{color:#d1dcca}
  #khMarket aside{border-left:1px solid #87673e;padding:12px 15px;line-height:1.55;min-width:0;overflow-wrap:anywhere;box-shadow:inset 3px 0 12px #0d0b0966;background:radial-gradient(ellipse at 25% 0,#33403888,transparent 70%),#191817}
  #khMarket aside .mkLine{margin-bottom:7px}
  #khMarket aside .mkLine:first-child{padding-bottom:5px;border-bottom:1px solid #92784d88}
  #khMarket aside .mkWide b{font:700 16px var(--serif)}
  #khMarket aside .mkWide small{white-space:normal;line-height:1.4}
  #khMarket aside .mkIcon{width:41px;height:41px}
  #khMarket .mkPrice small{flex-basis:100%;white-space:normal;color:#d8c6a2}
  #khMarket .mkPrice strong{color:#ffe3ab;font-variant-numeric:tabular-nums}
  #khMarket aside .mkPrice{padding:3px 6px;background:linear-gradient(100deg,#47361f,#30251888);border-block:1px solid #9c7a4345;flex-wrap:wrap;gap:2px 6px;color:#edd9b1}
  #khMarket .mkPrice .gold{font-size:15px}
  #khMarket p{margin:6px 0;font-size:12px;color:#cfbea3}
  #khMarket .mkLack{display:flex;align-items:center;gap:8px;padding:5px 9px;border-bottom:1px solid #6b533566}
  #khMarket .mkLack span{flex:1;color:#e9cfa0;font:600 14px var(--serif)}
  #khMarket .mkLack .btn{min-height:36px;padding:3px 12px}
  #khMarket .mkEmpty{padding:22px;text-align:center;align-self:center;font:14px/1.8 var(--serif)}
  #khMarket .mkWait{flex:1;align-self:stretch;display:grid;place-content:center}
  #khMarket label{display:flex;align-items:center;justify-content:space-between;gap:6px;margin:5px 0}
  #khMarket input{width:46%;height:40px;font-size:16px;min-width:0;text-align:right;background:#0e0e0e;border:1px solid #987545;color:#ffe5af;box-shadow:inset 0 2px 3px #090606}
  #khMarket input:focus{border-color:#ffdc78;outline:1px solid #977958}
  #khMarket #mkEstimate{color:var(--ka-gilt);font-size:13px;font-variant-numeric:tabular-nums}
  #khMarket .mkActions{display:flex;gap:7px;margin:9px 0}
  #khMarket .mkActions>*{flex:1}
  #khMarket [data-act=bid]:enabled{background:var(--ka-mark);border-color:#83bfa5;color:#b4f4d9}
  #khMarket [data-confirm="1"]{box-shadow:inset 0 0 0 1px #ffd188}
  #khMarket [data-act=cancel]:enabled{color:#f9be9d;border-color:#b26d47}
  #khMarket .mkAgain{color:#ffcb80}
  #khMarket aside .mkAgain{border-left:2px solid #faaf64;background:#472f1d;padding:3px 6px}
  #khMarket footer{border-top:1px solid #87683f;background:#191611;padding:5px 12px;font-size:12px;color:#cfbea2}
  #khMarket footer.mkNotice{color:#ffe2a5;background:linear-gradient(100deg,#4e361f,#211a14)}
  #khMarket .mkLedger{padding:0 10px;flex:1}
  #khMarket .mkLedger>div{border-bottom:1px solid #493b29;padding:7px 5px}
  /* 看的是窗口自己的高矮，平板上整窗放大、手机竖拿时也照样收紧。 */
  @container market (max-height:470px){
    #khMarket header{padding:1px 10px}
    #khMarket aside{padding:5px 10px}
    #khMarket aside label{margin:2px 0}
    #khMarket .mkLot{height:50px;padding-inline:9px}
    #khMarket .mkSub{height:43px;padding:0 20px 0 12px}
    #khMarket .mkFilters{padding-block:3px}
    #khMarket footer{padding-block:3px}
    #khMarket .mkActions,#khMarket p{margin:3px 0}
    #khMarket aside .mkLine{margin-bottom:3px}
  }
  @container market (max-width:690px){
    #khMarket .tab{gap:4px;padding:5px 7px;letter-spacing:0}
    #khMarket .tab .kaGlyph{width:17px}
    #khMarket .mkBody{grid-template-columns:minmax(0,1.12fr) minmax(0,1fr)}
    #khMarket .mkFilters{gap:4px;padding:5px}
    #khMarket .mkTools{gap:3px}
    #khMarket #mkQuery{font-size:13px;padding-inline:28px}
    #khMarket .mkFilters [data-act=clear]{padding-inline:6px}
    #khMarket .btn,#khMarket .big{padding:4px 8px;letter-spacing:0}
    #khMarket .mkLot{gap:6px;padding-inline:7px}
    #khMarket aside{padding:6px 8px;line-height:1.45}
    #khMarket aside .mkLine:first-child{padding-bottom:4px}
  }
  @container market (max-width:555px){
    #khMarket .tab .kaGlyph{display:none}
    #khMarket header .mkTag{white-space:normal}
    #khMarket .mkActions{flex-wrap:wrap}
  }
  `;
