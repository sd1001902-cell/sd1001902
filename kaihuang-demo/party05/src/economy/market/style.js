  const style=`
  #s-pop .pop:has(#khMarket){width:100%;max-width:810px;min-width:0;height:calc(100% - 18px);max-height:492px;padding:0}
  #s-pop #pbody:has(#khMarket){height:100%;overflow:hidden}
  #s-pop #pbody:has(#khMarket)+#pbtns{display:none}
  #khMarket{display:flex;flex-direction:column;height:100%;background:var(--ka-back);border-radius:5px;overflow:hidden;container:market / inline-size}
  #khMarket header,#khMarket nav,#khMarket .mkLine{display:flex;align-items:center;gap:8px}
  #khMarket header{padding:5px 12px;border-bottom:1px solid #a47b47;background:var(--ka-silk),linear-gradient(100deg,#63432a,#31241b 35%,#1d1a18)}
  #khMarket h3{display:flex;align-items:center;gap:6px;font:700 19px var(--serif);letter-spacing:3px;color:#ffdfa4;margin:0;text-shadow:0 2px 1px #120e09;white-space:nowrap}
  #khMarket h3 .kaGlyph{width:24px;height:24px}
  #khMarket .mkRight{margin-left:auto;font-variant-numeric:tabular-nums}
  #khMarket header .mkRight{text-align:right}
  #khMarket .gold{font-weight:700;color:#ffda83;font-variant-numeric:tabular-nums}
  #khMarket nav{gap:2px;padding:1px 9px 0;background:#1614139e;border-bottom:1px solid #8b693f}
  #khMarket .btn,#khMarket .big{min-height:34px;font-size:14px;letter-spacing:1px;padding:5px 11px}
  #khMarket .tab{min-height:36px;justify-content:center;padding:5px 13px;font-weight:bold;color:#d2bd9c;white-space:nowrap;border-inline:1px solid #ad99652b}
  #khMarket .tab.on{color:#ffe3a5;background:var(--ka-mark);border-color:#967143;border-bottom-color:#f1c473;box-shadow:var(--ka-rim)}
  #khMarket .tab.on:before{content:"";position:absolute;bottom:-5px;border:1px solid #925921;width:7px;height:7px;background:#ffdb90;transform:rotate(45deg)}
  #khMarket .mkBody{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);min-height:0;flex:1}
  #khMarket .mkList{display:flex;min-width:0;min-height:0;flex-direction:column;background:#0c0d0d88}
  #khMarket .mkFilters{padding:6px 9px;border-bottom:1px solid #655137;background:#32271c7a}
  #khMarket select{font:inherit;min-height:30px;background:var(--ka-wood);border:1px solid var(--ka-line);border-radius:4px;color:#efdcaf;padding:3px 6px;min-width:0;box-shadow:var(--ka-rim)}
  #khMarket option{background:#261e17}
  #khMarket .mkTools{display:flex;align-items:center;gap:5px}
  #khMarket .mkTools+.mkTools{margin-top:5px}
  #khMarket .mkTools select{flex:1;width:0}
  #khMarket .mkTools [data-filter=sort]{flex:0 0 111px}
  #khMarket .mkFilters [data-act=clear]{min-height:32px;color:#ffdb97}
  #khMarket .mkSearch{position:relative;flex:1;min-width:0}
  #khMarket .mkSearch:before,#khMarket .mkSearch:after{content:"";position:absolute;pointer-events:none}
  #khMarket .mkSearch:before{width:10px;height:10px;border:2px solid #d4af73;border-radius:50%;left:9px;top:7px}
  #khMarket .mkSearch:after{width:8px;height:2px;background:#d4af73;left:19px;top:22px;transform:rotate(45deg)}
  #khMarket #mkQuery{display:block;width:100%;padding:3px 31px 3px 31px;text-align:left;font:14px var(--serif);letter-spacing:0;background:linear-gradient(#100f0d,#1e1e19);border-radius:4px;color:#ffedcc}
  #khMarket #mkQuery::placeholder{color:#d4c09e}
  #khMarket [data-act=erase]{position:absolute;right:0;top:0;width:32px;height:32px;font:20px/1 var(--serif);color:#ffda93}
  #khMarket [data-act=erase][hidden]{display:none}
  #khMarket select:has(option:checked:not([value=""])){border-color:#83b6a7;color:#bcf5df;background:var(--ka-mark)}
  #khMarket .mkFilters.mkLine b{flex:1;overflow-wrap:anywhere}
  #khMarket .mkFilters.mkLine button{flex:none}
  #khMarket .scroll{overscroll-behavior:contain;scrollbar-color:#8c7048 #15130f;scrollbar-width:thin;touch-action:pan-y}
  #khMarket .mkLot{width:100%;padding:7px 11px;border-bottom:1px solid #946e3e47;text-align:left;line-height:1.45;touch-action:pan-y}
  #khMarket :is(.mkLot,.mkLedger>div):nth-child(even){background-color:#ffda9c08}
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
  #khMarket aside .mkPrice{padding:3px 6px;background:linear-gradient(100deg,#47361f,#30251888);border-block:1px solid #9c7a4345;flex-wrap:wrap;gap:2px 6px;color:#edd9b1}
  #khMarket .mkPrice .gold{font-size:15px}
  #khMarket p{margin:6px 0;font-size:12px;color:#cfbea3}
  #khMarket .mkEmpty{padding:22px;text-align:center;align-self:center;font:14px/1.8 var(--serif)}
  #khMarket label{display:flex;align-items:center;justify-content:space-between;gap:6px;margin:5px 0}
  #khMarket input{width:46%;height:32px;font-size:16px;min-width:0;text-align:right;background:#0e0e0e;border:1px solid #987545;color:#ffe5af;box-shadow:inset 0 2px 3px #090606}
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
  @media(max-height:430px){
    #khMarket header{padding:3px 10px}
    #khMarket aside{padding:7px 10px}
    #khMarket .mkLot{padding:5px 9px}
    #khMarket .mkActions,#khMarket p{margin:4px 0}
    #khMarket aside .mkLine{margin-bottom:4px}
  }
  @container market (max-width:690px){
    #khMarket .tab{gap:4px;padding:5px 7px;letter-spacing:0}
    #khMarket .tab .kaGlyph{width:17px}
    #khMarket .mkBody{grid-template-columns:minmax(0,1.12fr) minmax(0,1fr)}
    #khMarket .mkFilters{gap:4px;padding:5px}
    #khMarket .mkFilters select{padding:3px}
    #khMarket .mkTools{gap:3px}
    #khMarket .mkTools [data-filter=sort]{flex-basis:96px}
    #khMarket .mkTools select{font-size:12px;padding-inline:2px}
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
