  const style=`
  #s-pop .pop:has(#khMarket){width:100%;max-width:810px;min-width:0;height:calc(100% - 18px);max-height:492px;padding:0}
  #s-pop #pbody:has(#khMarket){height:100%;overflow:hidden}
  #s-pop #pbody:has(#khMarket)+#pbtns{display:none}
  #khMarket{display:flex;flex-direction:column;height:100%;background:linear-gradient(120deg,#2b251de8,#171511 60%);color:#decfb0}
  #khMarket header,#khMarket nav,#khMarket .mkLine{display:flex;align-items:center;gap:8px}
  #khMarket header{padding:6px 12px;border-bottom:1px solid #5b4b35;background:linear-gradient(100deg,#42231a,#201c19 56%)}
  #khMarket h3{font:700 19px var(--serif);letter-spacing:4px;color:#ffdfa4;margin:0}
  #khMarket .mkRight{margin-left:auto}
  #khMarket nav{gap:2px;padding:2px 9px 0;border-bottom:1px solid #574a35}
  #khMarket .btn,#khMarket .big{min-height:34px;font-size:14px;letter-spacing:1px;padding:5px 11px}
  #khMarket .tab{min-height:34px;justify-content:center;padding:5px 13px;font-weight:bold;color:#bca98a}
  #khMarket .tab.on{color:#ffe3a5;background:linear-gradient(transparent,#49361f99)}
  #khMarket .mkBody{display:grid;grid-template-columns:1.35fr 1fr;min-height:0;flex:1}
  #khMarket .mkList{display:flex;min-width:0;min-height:0;flex-direction:column;background:#100e0b80}
  #khMarket .mkFilters{padding:6px 9px;border-bottom:1px solid #51432d}
  #khMarket select{font:inherit;min-height:30px;background:#211c16;border:1px solid #61533c;border-radius:3px;color:#efdcaf;padding:3px 6px;min-width:0}
  #khMarket .scroll{overscroll-behavior:contain;scrollbar-color:#695339 #15130f;scrollbar-width:thin}
  #khMarket .mkLot{width:100%;padding:7px 11px;border-bottom:1px solid #393025;text-align:left;line-height:1.5}
  #khMarket .mkLot[aria-pressed=true]{background:linear-gradient(92deg,#513c24,#2b241c);box-shadow:inset 3px 0 #dcac62}
  #khMarket .mkLot:active{background:#47341f}
  #khMarket .mkIcon{width:36px;height:36px;border-radius:4px;border:1px solid #705738;background:radial-gradient(#4d4231,#181511);display:grid;place-items:center;flex:none;color:#f6ce79;font:700 19px var(--serif)}
  #khMarket .mkWide{min-width:0;flex:1}
  #khMarket .mkEnd{text-align:right}
  #khMarket b{color:#f4e4c3;font-size:14px}
  #khMarket small{display:block;color:#bcae97;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  #khMarket aside{border-left:1px solid #625138;padding:12px 15px;line-height:1.55;min-width:0;overflow-wrap:anywhere;box-shadow:inset 3px 0 12px #0d0b0966}
  #khMarket aside .mkLine{margin-bottom:7px}
  #khMarket aside .mkWide small{white-space:normal;line-height:1.3}
  #khMarket p{margin:6px 0;font-size:12px;color:#c9baa1}
  #khMarket .mkEmpty{padding:22px;text-align:center;align-self:center;font:14px/1.8 var(--serif)}
  #khMarket label{display:flex;align-items:center;justify-content:space-between;gap:6px;margin:5px 0}
  #khMarket input{width:46%;height:32px;font-size:16px;min-width:0;text-align:right}
  #khMarket input:focus{border-color:#d4ac63}
  #khMarket .mkActions{display:flex;gap:7px;margin:9px 0}
  #khMarket .mkActions>*{flex:1}
  #khMarket footer{border-top:1px solid #53462f;background:#13110e;padding:5px 12px;font-size:12px;color:#cdbc9d}
  #khMarket footer.mkNotice{color:#f3d18d}
  #khMarket .mkLedger{padding:0 10px}
  #khMarket .mkLedger>div{border-bottom:1px solid #493b29;padding:7px 3px}
  @media(max-height:430px){
    #khMarket header{padding:3px 10px}
    #khMarket aside{padding:7px 10px}
    #khMarket .mkLot{padding:5px 9px}
    #khMarket .mkActions,#khMarket p{margin:4px 0}
    #khMarket aside .mkLine{margin-bottom:4px}
  }
  @media(max-width:690px){
    #khMarket .tab{padding:5px 7px;letter-spacing:0}
    #khMarket .mkBody{grid-template-columns:1.12fr 1fr}
    #khMarket .mkFilters{gap:4px;padding:5px}
    #khMarket .mkFilters select{padding:3px}
    #khMarket .btn,#khMarket .big{padding:4px 8px}
  }
  `;
