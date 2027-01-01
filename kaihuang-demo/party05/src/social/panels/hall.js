// 频道与公会。界面里的画按当前阵营选取，频道里的名字、装备和会徽都从消息和公会实取。
const khSocHall=(()=>{
  const scene=bg=>'<span aria-hidden="true" class="sc-art plPic pl-'+KhPlate.side(bg)+'"></span>';
  const log=local=>'<div class="sc-river">'+scene(local?'hall':'arch')+
    '<div class="slog" id="slog" role="log" aria-label="'+(local?'公会频道':'世界频道')+'"></div></div>';
  const empty=(g,full)=>'<div class="sc-empty">'+scene('hall')+'<div>'+
    cvs('data-emb="'+g.e+'|'+g.c+'|'+guildLv(g)+'"',72)+
    '<strong>'+(full?'公会已满':'今天的申请都处理完了')+'</strong><span>'+
    (full?'当前 '+(g.mem.length+1)+'/'+guildLimit(g)+' 人，空出位置后再收人':'明天还有人来')+'</span></div></div>';
  // 复用看装备、邀请和点名的原按钮，保留事件与状态。
  function card(e){
    const pc=e.querySelector('.pc');
    for(const b of pc.querySelectorAll('.kh-invite-actions button')){
      const k=b.classList.contains('join')?'mine':({'看装备':'gear','发消息':'quest','＋加好友':'char'})[b.textContent];
      if(k)b.insertAdjacentHTML('afterbegin',khMenuArt.icon(k));
      b.classList.add(b.textContent==='发消息'?'ktRed':'ktPlank')
    }
  }
  function kitIcon(id){
    const it=ITEM[id];
    return it?'<span class="sc-worn" style="--tone:'+QCOL[it.q]+'">'+cvs('data-it="'+esc(id)+'"',27)+'</span>':'';
  }
  function wardrobe(p,lv,il,summary,suit,journey,row,log){
    return '<div class="pc ktFrame sc-kit"><button class="x" aria-label="关闭装备">×</button>'+
      '<div class="sc-top"><button class="ktPlank" data-goback>‹ 返回成员资料</button><h3>'+esc(p.n)+' · 装备</h3></div>'+
      '<div class="sc-sheet"><div class="sc-hero plPic pl-wear">'+cvs('data-look="'+khLookOf(p,lv)+'"',158,192)+
        '<b>装等 '+il+'</b></div><div class="sc-list ktSilk scroll">'+
        '<div class="sc-current">'+row+'</div><div class="sc-record">相对同级绿装　'+summary+
        (suit?'<div class="gold">套装　'+suit+'　按上场主修生效</div>':'')+journey+
        '<h4>'+khMenuArt.icon('book')+' 近期换装</h4>'+(log||'<div class="dim">尚未从副本换装</div>')+'</div></div></div></div>'
  }
  const style=`
#s-soc .kaGlyph,#soc-card .kaGlyph{width:18px;height:18px;flex:none;vertical-align:middle}
#stabs{background:linear-gradient(100deg,#19130cbd,#251b10ab);border-color:#80633d}
#stabs .tab{display:inline-flex;align-items:center;justify-content:center;gap:5px;min-height:36px;font:600 15px var(--serif);color:#cbb897}
#stabs .tab.on{background:linear-gradient(0deg,#a06f343d,transparent);color:#ffe3a6;border-color:#edbc66}
#stabs .tab.dot:after{top:4px;right:2px}
#stabs .on2{color:#ccbb9e}
#sx{color:#ead0a5;z-index:1;top:0}
#sbody{background:var(--kt-silk)}
#sbody .sc-art{position:absolute;inset:0;pointer-events:none;background-size:cover;background-position:50% 50%;z-index:-2}
#sbody :is(.sc-river,.gnew,.ghead,.gapp,.sc-empty){isolation:isolate;position:relative}
#sbody :is(.sc-river,.gnew,.ghead,.gapp,.sc-empty):before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none}
#sbody .sc-river{flex:1;display:flex;min-height:0;background:#19130d;overflow:hidden;border-radius:3px}
#sbody .sc-river .sc-art{mask-image:linear-gradient(90deg,transparent,#000 35%);left:auto;width:min(100%,390px);background-position:50% 53%}
#sbody .sc-river:before{background:linear-gradient(90deg,#19130d 0%,#19130def max(18%,100% - 337px),#150d08a1 80%,#100b09b3),linear-gradient(0deg,#17100bd9,transparent 48%,#17100b30)}
#sbody #slog{padding:3px 6px;min-width:0;gap:0;overscroll-behavior:contain}
#slog .sm{gap:9px;align-items:center;padding:4px 3px;min-height:36px;font-size:14px;text-shadow:0 1px 2px #000;border-bottom:1px solid #e4b46a18}
#slog .sm[data-who]:active{background:#bd843744}
#slog .sm canvas[data-sf]{margin:0;box-shadow:0 0 0 1px #aa8148,0 1px 4px #000;background:radial-gradient(#74573a,#21180f)}
#slog .sm.sys canvas[data-sf]{box-shadow:none;background:transparent}
#slog .sm .tx{color:#ffefd5}
#slog .sm .tx b{font:700 14px var(--serif);color:#ffda90}
#slog .sm.gm .tx b{color:#a5e6bc}
#slog .sm.me{background:linear-gradient(90deg,#78622f59,transparent)}
#slog .sm.me .tx b{color:#fff0aa}
#slog .sm.sys .tx{color:#efc678}
#slog .sm .tx em{margin:0 8px 0 0;font:600 11px var(--num);color:#c7aa7f}
#slog .sm .tm{margin:0;color:#d5c3a5;line-height:1.3}
#slog .sit canvas{background:#180f0b;border-radius:3px;vertical-align:middle;box-shadow:0 0 0 1px currentColor;margin:0 1px 0 3px}
#sbody .sq{gap:3px;padding:4px 0 1px}
#sbody .sq button{display:flex;align-items:center;min-height:31px;padding:2px 10px;border-color:transparent;background:transparent;border-radius:0;border-right:1px solid #785b3e80;color:#f3d9ac;font-size:13px}
#sbody .sq button:last-child{border-right:0}
#sbody .sq button .kaGlyph{margin-right:4px}
#sbody .sq button:active{color:#fff4dc;background:#764624}
#sbody .sin{padding-top:4px}
#sbody #sin{border-color:#85623c;color:#fff0d3;background:#130f0b}
#sbody #sin::placeholder{color:#b8aa95}
#ui #sbody #ssend{display:flex;align-items:center;gap:4px;padding:3px 17px;min-height:36px}
#sbody .slfg{background:linear-gradient(90deg,#3f2d17,#281f18);border-color:#947241}
#sbody .ghead{padding:5px 12px;gap:9px;border-bottom:1px solid #977142;min-height:58px}
#sbody .ghead .sc-art{background-size:cover;background-position:50% 59%;mask-image:linear-gradient(90deg,transparent 5%,#000 56%)}
#sbody .ghead:before{background:linear-gradient(90deg,#140d07ee,#1a1007c9 26%,#180c0328 65%,#1a1009cc)}
#sbody .ghead h3{color:#ffe2a3;text-shadow:0 1px 3px #000}
#sbody .ghead>div:first-of-type{flex:1;max-width:50%}
#sbody .ghead .rws{gap:5px;flex-wrap:nowrap}
#sbody .ghead .gl{white-space:nowrap}
#sbody .ghead .gm{color:#f6e8c9;text-shadow:0 1px 2px #000}
#sbody .ghead .gp{max-width:96px}
#sbody .ghead button#gauto{margin-left:auto}
#sbody .ghead #gapp{background:var(--kt-plank);color:#ffe6bc;border-color:#a48355}
#sbody .gmr{background:linear-gradient(90deg,#261c13c9,transparent);border:0;border-bottom:1px solid #99764a4f;border-radius:0;min-height:38px;flex-shrink:0}
#sbody .gmr.me{background:linear-gradient(90deg,#60411eab,transparent)}
#sbody .gmr.off{opacity:.8}
#sbody .gmr .st:not(.on){color:#d5c7b0}
#sbody .gmr canvas{box-shadow:0 0 0 1px #98774c}
#sbody .gmr{display:grid;grid-template-columns:26px minmax(0,1fr) 20px 20px;grid-template-rows:auto auto;column-gap:5px;line-height:1.15}
#sbody button.gmr{row-gap:0}
#sbody .gmr canvas{grid-area:1/1/3/2}
#sbody .gmr b{grid-area:1/2;white-space:normal;overflow-wrap:anywhere}
#sbody .gmr.me b{grid-column:2/4}
#sbody .gmr em{grid-area:2/2}
#sbody .gmr .rp{grid-area:1/3;justify-self:end;margin:0}
#sbody .gmr u{grid-area:1/4}
#sbody .gmr .st{grid-area:2/3/3/5;justify-self:end}
#sbody .gapp .il span{display:inline-block;white-space:nowrap}
#sbody .gmem{gap:0}
#sbody .gnew{justify-content:space-evenly;gap:6px;padding:10px 3%;border:1px solid #82613c;border-radius:4px;overflow:auto}
#sbody .gnew .sc-art{right:34%}
#sbody .gnew:before{background:linear-gradient(90deg,#10090312,#10090330 21%,#1a120bfb 54%,#130d09),linear-gradient(0deg,#10080496,transparent 70%)}
#sbody .gpre{justify-content:center;flex:1;min-width:0;gap:10px}
#sbody #gpv{filter:drop-shadow(0 4px 5px #130904f0)}
#sbody #gpn{font-size:21px;letter-spacing:2px;text-shadow:0 1px 3px #000,0 0 6px #000;color:#ffe8af;max-width:100%;overflow-wrap:anywhere;text-align:center}
#sbody .gnew .gr{gap:12px;flex:0 0 55%;min-width:0}
#sbody .gnew .gr>.rws{flex-wrap:nowrap;gap:10px}
#sbody #gname{flex:1;width:0;min-width:0;font-size:16px}
#sbody .gnew .gr label{font:700 15px var(--serif);color:#f2cf8f;white-space:nowrap}
#sbody .gembs button{background:#24190b96;border-color:#705332;min-height:40px}
#sbody .gcols button{min-height:30px;flex:1;border-color:#927554}
#sbody .gnew button.on{border-color:#ffda7b;box-shadow:0 0 0 1px #ffda7b,inset 0 0 10px #e4a54044}
#sbody .gnew .gr span{color:#d7c9ae}
#ui #sbody #gmk{white-space:nowrap;min-height:36px;padding:5px 16px}
#sbody .sc-return{display:flex;align-items:center;gap:12px;flex:none;color:#ebd3a6;font-size:13px}
#ui #sbody #gback{padding:2px 12px;min-height:31px}
#sbody .sc-empty{flex:1;display:grid;place-items:center;margin-top:6px;min-height:0;text-align:center;color:#f1dfbc;text-shadow:0 1px 3px #000}
#sbody .sc-empty:before{background:radial-gradient(#1a0d04b8,#130b0488 40%,#1e130bb3)}
#sbody .sc-empty strong{display:block;font:700 19px var(--serif);letter-spacing:2px;color:#ffe3a2;margin:2px auto 7px}
#sbody .sc-empty span{font-size:13px}
#sbody .gapp{padding:0 0 7px;overflow:hidden;background:#1b140e;gap:3px;border-color:#906c3c}
#sbody .gapp .sc-art{bottom:auto;height:46%}
#sbody .gapp:before{height:46%;background:linear-gradient(0deg,#1b140e 1%,transparent 70%)}
#sbody .gapp .sc-app-desc{display:flex;flex-direction:column;gap:3px;width:100%;flex:1;min-height:0;overflow:auto;overflow-wrap:anywhere;touch-action:pan-x pan-y}
#sbody .gapp canvas{height:min(130px,42%)!important;max-width:100%;background:transparent;object-fit:contain;flex-shrink:0}
#sbody .gapp b{font-size:16px;color:#ffe0a0}
#sbody .gapp .cl{color:#ebd9bc}
#sbody .gapp p{padding:0 5px;margin:3px 0;color:#dfd2bc;font-size:13px}
#sbody .gapp .row2{gap:4px;flex:none;margin-top:0;width:100%;padding:0 4px}
#ui #sbody .row2 button{flex:1;min-width:0;min-height:32px;white-space:nowrap;padding:2px 1px;font-size:13px;letter-spacing:0}
#soc-card .pc.ktFrame{padding:6px;gap:0;min-width:0;width:500px;overflow:visible;align-items:stretch;border-color:#b58c54;background:var(--kt-wood);box-shadow:var(--kt-rim)}
#soc-card .sc-info{flex:1;min-width:0;padding:12px 18px 12px 14px;background:var(--kt-silk);max-height:82vh;overflow:auto;touch-action:pan-x pan-y}
#soc-card .pc .sc-hero{position:relative;display:flex;align-items:center;justify-content:center;flex:0 0 35%;margin:0;border:1px solid #87663b;border-radius:4px;background-position:center;background-size:cover}
#soc-card .sc-hero canvas{max-width:100%;object-fit:contain;filter:drop-shadow(0 3px 4px #130902)}
#soc-card .pc canvas{background:transparent}
#soc-card .pc.ktFrame .x{z-index:1;top:5px;right:6px;width:36px;height:34px;color:#ffdda3;text-shadow:0 2px 3px #000}
#soc-card .pc h3{font-size:22px;color:#ffe0a1}
#soc-card .pc .rws{gap:4px 9px;font-size:13px}
#soc-card .pc .kh-invite-actions{gap:6px;flex-wrap:wrap}
#ui #soc-card .kh-invite-actions .btn{display:inline-flex;align-items:center;justify-content:center;gap:4px;min-height:34px;letter-spacing:0;padding:3px 9px;font-size:13px;white-space:nowrap}
@media(max-width:720px),(max-height:360px){
 #sbody{padding:5px 8px}
 #stabs .tab{min-height:32px;padding:3px 12px;font-size:14px}
 #sx{height:32px}
 #sbody #slog{padding:1px 4px}
 #slog .sm{min-height:29px;font-size:12.5px;gap:6px;padding:2px}
 #slog .sm .tx b{font-size:13px}
 #slog .sm canvas[data-sf]{width:23px!important;height:23px!important}
 #sbody .sq button{min-height:28px;padding:2px 7px;font-size:12px}
 #sbody .sq .kaGlyph{width:16px;height:16px}
 #sbody .sin input{padding:3px 6px}
 #ui #sbody #ssend{min-height:32px;padding:2px 9px;font-size:14px;letter-spacing:1px}
 #sbody .ghead{padding:2px 8px;gap:6px;min-height:46px}
 #sbody .ghead canvas[data-emb]{width:41px!important;height:41px!important}
 #sbody .ghead .gp{max-width:58px}
 #sbody .ghead h3{font-size:16px}
 #sbody .gmr{min-height:33px;column-gap:4px;padding:2px 4px}
 #sbody .gmr .rp{margin:0}
 #sbody .gmr .st{flex-basis:auto}
 #sbody .gchat .sq button{padding:2px 6px}
 #sbody .gnew{padding:4px 2%}
 #sbody .gnew .gr{gap:7px;flex-basis:57%}
 #sbody .gembs button{min-height:34px}
 #sbody .gembs button canvas{width:32px!important;height:32px!important}
 #sbody .gpre #gpn{font-size:17px}
 #sbody .gapps{gap:5px}
 #sbody .gapp{gap:2px;padding-bottom:4px}
 #sbody .gapp .sc-app-desc{gap:2px}
 #sbody .gapp b{font-size:14px}
 #sbody .gapp p{font-size:11.5px;margin:1px 0}
 #sbody .gapp .cl{font-size:11px}
 #ui #sbody .row2 button{min-height:30px;font-size:12.5px}
 #soc-card .pc.ktFrame{width:474px}
 #soc-card .pc .sc-info{padding:10px 8px 10px 12px}
 #soc-card .pc .sc-hero{flex-basis:34%}
 #ui #soc-card .kh-invite-actions .btn{padding:3px 8px}
}
#soc-card .pc.sc-kit{width:min(704px,94%);height:min(364px,94%);display:flex;flex-direction:column;padding:8px;gap:7px}
#soc-card .sc-top{display:flex;align-items:center;gap:12px;min-width:0;padding-right:34px}
#soc-card .sc-top h3{white-space:nowrap;text-overflow:ellipsis;min-width:0;overflow:hidden;font-size:18px;letter-spacing:1px}
#ui #soc-card [data-goback]{flex:none;font-size:13px;padding:3px 10px;min-height:33px}
#soc-card .sc-sheet{display:flex;gap:8px;flex:1;min-height:0}
#soc-card .sc-sheet .sc-hero{flex-basis:26%;flex-direction:column}
#soc-card .sc-sheet .sc-hero b{display:block;position:absolute;left:0;right:0;bottom:0;text-align:center;padding:18px 0 8px;background:linear-gradient(transparent,#1d120b);color:#ffdf9c;text-shadow:0 1px 2px #000}
#soc-card .sc-list{min-width:0;flex:1;overflow:auto;touch-action:pan-x pan-y;padding:0 8px}
#soc-card .sc-current{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:10px}
#soc-card .sc-current>div{display:flex;align-items:center;gap:6px;min-height:38px;line-height:1.25;font-size:13px;border-bottom:1px solid #91643766}
#soc-card .sc-current small{font-size:12px;width:2.2em;flex-shrink:0;color:#cab99d}
#soc-card .sc-current em{margin-left:auto;font:12px var(--num);color:#dabc87}
#soc-card .sc-worn{display:inline-grid;place-items:center;vertical-align:middle;border:1px solid var(--tone);background:#130f0b;border-radius:3px;flex:none}
#soc-card .sc-record{font-size:13px;line-height:1.6;padding:6px 0}
#soc-card .sc-record h4,#soc-card .sc-record summary{margin:6px 0;color:#ffdf9c}
#soc-card .sc-record summary{cursor:pointer}
#soc-card .sc-record .sc-worn{margin:2px 6px 2px 0}
@media(max-width:720px),(max-height:360px){
 #soc-card .sc-sheet .sc-hero{flex-basis:23%}
 #soc-card .sc-current>div{font-size:12px;gap:4px;min-height:36px}
 #soc-card .sc-list{padding:0 6px}
 #soc-card .sc-current small{font-size:11px}
 #soc-card .sc-current{column-gap:7px}
}
`;
  return {scene,log,empty,card,style,kitIcon,wardrobe};
})();
