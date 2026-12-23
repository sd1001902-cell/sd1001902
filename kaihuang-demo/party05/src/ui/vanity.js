/* 幻化间。预览只修改局部草稿，应用时才将外观与旧角色的补录一起落盘。 */
function khVanityPage(back=khFitBack){
  const ch=CH,slots=KH_VANITY_SLOTS,eq=ch.eq,initial=khVanityClean(ch)||{};
  let draft={...initial},slot=eq.chest?'chest':slots.find(s=>eq[s])||'chest';
  let base=false,options=[],page=0;
  const differs=s=>draft[s]?.id!==initial[s]?.id||draft[s]?.dye!==initial[s]?.dye;
  const idOf=s=>draft[s]?.id||eq[s];
  const paints=Object.keys(KH_DYES).filter(k=>k!=='dawn'||ch.khDawn);
  const shell='<section class="khV">'+
    '<div class="khVStage">'+
      '<div class="khVCompare"><button data-khv="base">原装</button><button data-khv="preview">试穿</button></div>'+
      '<div class="khVModel"><canvas width="520" height="520" aria-label="幻化全身预览"></canvas></div>'+
      '<div class="khVLabel" aria-live="polite"></div>'+
    '</div>'+
    '<div class="khVTools">'+
      '<header><strong>幻化</strong><span>只改外观，属性不变</span><button class="khVLink" data-khv="reset">全部还原</button></header>'+
      '<div class="khVParts"></div>'+
      '<div class="khVCloset"></div>'+
      '<div class="khVPaint"></div>'+
      '<footer><span role="status"></span><button class="btn" data-khv="cancel">取消</button><button class="big" data-khv="apply">应用</button></footer>'+
    '</div></section>';
  popup('',shell,[]);
  const root=$('#pbody .khV'),get=q=>root.querySelector(q),cv=get('.khVModel canvas');
  function select(s){
    slot=s;
    options=eq[s]?khVanityOptions(ch,s).map(it=>khLegendView(it,ch)):[];
    const worn=options.findIndex(it=>it.id===eq[s]);
    if(worn>0)options.unshift(options.splice(worn,1)[0]);
    page=Math.max(0,Math.floor(options.findIndex(it=>it.id===idOf(s))/4));
  }
  function preview(){
    get('[data-khv="base"]').setAttribute('aria-pressed',base);
    get('[data-khv="preview"]').setAttribute('aria-pressed',!base);
    khFitPortrait(cv,khVanityLook(ch,base?{}:draft));
    const label=get('.khVLabel');
    const item=eq[slot]&&khLegendView(ITEM[base?eq[slot]:idOf(slot)],ch);
    const tone=!base&&khVanityDyeable(ch,slot,draft)&&draft[slot]?.dye;
    label.innerHTML='<b>'+esc(item?.n||SLOT_N[slot]+' · 空位')+'</b><small>'+
      (base?'实穿原貌':item?(tone?KH_DYES[tone].n:'原色')+' · '+SLOT_N[slot]:'未装备')+'</small>';
  }
  function parts(){
    const box=get('.khVParts');
    box.innerHTML=slots.map(s=>{
      const id=idOf(s),d=draft[s];
      return '<button data-khvslot="'+s+'" aria-pressed="'+(s===slot)+'">'+
        (eq[s]?cvs('data-it="'+esc(id)+'"',24):'<i>－</i>')+SLOT_N[s]+
        (d?'<u style="--vink:'+(KH_DYES[d.dye]?.c||'#edc678')+'"></u>':'')+'</button>'
    }).join('');
    paintIcons(box);
  }
  function closet(){
    const box=get('.khVCloset'),n=options.length,last=Math.max(0,Math.ceil(n/4)-1);
    const nav=last?'<button data-khv="prev" aria-label="上一页"'+(!page?' disabled':'')+'>‹</button>'+
      (page+1)+' / '+(last+1)+'<button data-khv="next" aria-label="下一页"'+(page>=last?' disabled':'')+'>›</button>':'';
    const rows=options.slice(page*4,page*4+4).map(it=>
      '<button data-khvid="'+esc(it.id)+'" aria-pressed="'+(it.id===idOf(slot))+'" title="'+esc(it.n)+'">'+
      cvs('data-it="'+esc(it.id)+'"',30)+'<b class="q'+it.q+'">'+esc(it.n)+'</b>'+(it.id===eq[slot]?'<small>实穿</small>':'')+'</button>'
    ).join('');
    box.innerHTML='<div class="khVRow"><b>'+SLOT_N[slot]+'外观</b><span>已收集 '+n+'</span>'+nav+
      '<button class="khVLink" data-khv="clear"'+(draft[slot]?'':' disabled')+'>还原此处</button></div>'+
      (n?'<div class="khVItems">'+rows+(n===1?'<span>收集同部位装备解锁新外观</span>':'')+'</div>':
      '<div class="khVEmpty">'+(draft[slot]?'已保留搭配，装备后生效':'先穿上'+SLOT_N[slot]+'，再来挑选外观')+'</div>');
    paintIcons(box);
  }
  function paint(){
    const dye=draft[slot]?.dye||'',can=khVanityDyeable(ch,slot,draft);
    get('.khVPaint').innerHTML='<div class="khVRow"><b>染色</b><span>'+
      (can?KH_DYES[dye]?.n||'原色':eq[slot]?'这件装备保留专属配色':'空位不可染色')+'</span></div>'+
      '<div class="khVColors">'+['',...paints].map(key=>{
        const d=KH_DYES[key],name=d?.n||'原色';
        return '<button data-khvdye="'+key+'" title="'+name+'" aria-label="'+name+'" aria-pressed="'+(can&&dye===key)+'"'+
          (can?'':' disabled')+'><i style="--vink:'+(d?.c||'transparent')+'"></i></button>';
      }).join('')+'</div>';
  }
  function update(repaint=true){
    const n=slots.filter(differs).length;
    get('[data-khv="apply"]').disabled=!n;
    get('[data-khv="reset"]').disabled=!slots.some(s=>draft[s]);
    get('footer span').textContent=n?'已改 '+n+' 个部位':'选择部位试穿';
    if(repaint){parts();closet()}
    else{
      // 连续试色只替换色点与人像，保留部位图标和外观分页。
      const tab=get('[data-khvslot="'+slot+'"]'),dot=tab.querySelector('u');
      if(dot)dot.remove();
      if(draft[slot])tab.insertAdjacentHTML('beforeend','<u style="--vink:'+(KH_DYES[draft[slot].dye]?.c||'#edc678')+'"></u>');
      get('[data-khv="clear"]').disabled=!draft[slot];
    }
    paint();preview();
  }
  function apply(){
    if(CH!==ch||!slots.some(differs))return;
    const before=ch.vanity,finds=ch.khFinds;
    if(!khVanityApply(ch,draft)){
      get('footer span').textContent='外观已失效，请重选';sfx('fail');return
    }
    if(!saveGame()){
      if(before)ch.vanity=before;else delete ch.vanity;
      if(finds)ch.khFinds=finds;else delete ch.khFinds;
      get('footer span').textContent='保存失败，请重试';sfx('fail');return
    }
    if(G)syncHero();
    sfx('loot');back();
  }
  root.onclick=e=>{
    const b=e.target.closest('button');
    if(!b||b.disabled||CH!==ch)return;
    const {khv:act,khvslot:s,khvid:id,khvdye:dye}=b.dataset;
    sfx('click');
    if(act==='cancel')return back();
    if(act==='apply')return apply();
    if(act==='base'||act==='preview'){base=act==='base';preview();return}
    if(act==='prev'||act==='next'){page+=act==='next'?1:-1;closet();return}
    base=false;
    if(s)select(s);
    else if(act==='reset'||act==='clear'){
      if(act==='reset')draft={};else delete draft[slot];
      select(slot);
    }else if(id||dye!==undefined){
      const part={...draft[slot]};
      if(id){
        if(!options.some(it=>it.id===id))return;
        if(id===eq[slot])delete part.id;else part.id=id;
      }else if(dye)part.dye=dye;else delete part.dye;
      draft[slot]=part;
      if(part.dye&&!khVanityDyeable(ch,slot,draft))delete part.dye;
      if(!part.id&&!part.dye)delete draft[slot];
    }
    update(dye===undefined);
  };
  select(slot);update();
}

if(typeof document!=='undefined')document.head.insertAdjacentHTML('beforeend',`<style>
.khVanityGate{position:absolute;top:4px;left:5px;height:30px;padding:0 10px;color:#ffe4ad;border:1px solid #ac874e;border-radius:3px;font:700 13px var(--serif);letter-spacing:1px;background:linear-gradient(#69422c,#372119);box-shadow:inset 0 1px #ffde9329,0 2px 4px #0004}
.khVanityGate:before{content:'✦';color:#ffcc79;margin-right:4px}
.khFPortrait #mport{top:9%;height:75%}
#s-pop .pop:has(.khV){height:calc(100% - 16px);width:100%;max-width:804px;max-height:426px;padding:9px;border-color:#88704f}
#s-pop #pbody:has(.khV){height:100%;overflow:hidden}
#s-pop #pbody:has(.khV)+#pbtns{display:none}
.khV{display:grid;grid-template-columns:39fr 61fr;gap:13px;height:100%;font-size:12px;color:#dccfb4;line-height:1.3}
.khV *{min-width:0;min-height:0}
.khV button{touch-action:manipulation;white-space:nowrap}
.khV button:disabled{opacity:.42}
.khV button:enabled:active,.khVanityGate:active{filter:brightness(1.35)}
.khVStage{position:relative;isolation:isolate;display:grid;grid-template-rows:40px 1fr 49px;overflow:hidden;border-radius:4px;border:1px solid #8c704a;background:radial-gradient(ellipse at 50% 44%,#867055 0,#514235 34%,#31251d 60%,#15120f 90%);box-shadow:inset 0 0 0 3px #191410,inset 0 0 0 4px #d5a55754}
.khVStage:before{content:'';position:absolute;z-index:-1;inset:4px;background:linear-gradient(147deg,transparent 20%,#fffad50c 27%,transparent 38%),linear-gradient(32deg,transparent 42%,#fff9dd08 60%,transparent 76%)}
.khVCompare,.khVLabel{justify-self:center;align-self:end;text-align:center}
.khVCompare{display:flex;gap:2px;padding:2px;border:1px solid #927449;background:#1a1511;border-radius:4px;margin-top:3px}
.khVCompare button{width:68px;height:26px;color:#cbbba1;border-radius:2px;font:600 13px var(--serif)}
.khVCompare button[aria-pressed=true]{background:linear-gradient(#92613a,#60432c);color:#fff1cd;box-shadow:inset 0 0 0 1px #bc9458}
.khVModel{position:relative;display:grid;place-items:center}
.khVModel:before,.khVModel:after{content:'';position:absolute;z-index:-1;width:74%;aspect-ratio:1;border:1px solid #dfb36f66;border-radius:50%;box-shadow:0 0 0 5px #41342944,0 0 0 6px #ecc37940}
.khVModel:after{width:52%;transform:rotate(45deg);border-radius:0;box-shadow:none;border-color:#e8c88e4a}
.khVModel canvas{width:100%;height:100%;position:absolute;inset:0;object-fit:contain}
.khVLabel{width:93%;align-self:start}
.khVLabel b{display:block;text-overflow:ellipsis;overflow:hidden;white-space:nowrap;font:700 16px var(--serif);color:#ffdda2}
.khVLabel small{display:block;color:#cbba98;margin-top:2px;font-size:12px}
.khVTools{display:grid;grid-template-rows:32px 21% minmax(0,1fr) 18% 12%;gap:4px}
.khV header,.khV footer,.khVRow{display:flex;align-items:center;gap:9px}
.khV header strong{font:700 21px var(--serif);letter-spacing:3px;color:#f7dca7}
.khV header span,.khV footer span,.khVRow span,.khVItems span,.khVEmpty{color:#bdae95}
.khVLink,.khV footer .btn{margin-left:auto}
.khVLink{color:#efcb87;font-size:12px;padding:0 7px;height:100%}
.khVParts,.khVItems,.khVColors{display:grid;gap:4px}
.khVParts{grid-template-columns:repeat(4,1fr);grid-template-rows:1fr 1fr}
.khVParts button,.khVItems button,.khVRow button:not(.khVLink){display:flex;gap:6px;align-items:center;justify-content:center;border:1px solid #584832;border-radius:3px;color:#ddceb6;background:linear-gradient(115deg,#2e2722,#191612)}
.khVParts button{position:relative;font:600 13px var(--serif)}
.khVParts button i{width:24px;opacity:.5}
.khVParts button u{position:absolute;right:3px;top:3px;width:8px;height:8px;border:1px solid #fff4d788;background:var(--vink);border-radius:50%}
.khVParts button[aria-pressed=true],.khVItems button[aria-pressed=true]{background:linear-gradient(120deg,#684629,#3d2d1e);color:#ffe4ae;border-color:#dbab63;box-shadow:inset 0 1px 0 #f3d18d33}
.khVCloset,.khVPaint{display:grid;border-top:1px solid #584633;grid-template-rows:30px 1fr}
.khVRow b{font:700 14px var(--serif);color:#ecd4a2}
.khVRow button:not(.khVLink){height:26px;width:34px;font:20px/1 sans-serif}
.khVItems{grid-template-columns:repeat(2,1fr);grid-template-rows:1fr 1fr}
.khVItems button{padding:0 6px;justify-content:start}
.khVItems button b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font:600 13px var(--serif)}
.khVItems button small{margin-left:auto;flex-shrink:0;color:#ecd6ab}
.khVItems span,.khVEmpty{align-self:center;text-align:center}
.khVItems .q0{color:#e0d6c1}.khVItems .q2{color:#8fbeff}.khVItems .q3{color:#deabff}
.khVPaint{grid-template-rows:23px 1fr}
.khVColors{grid-template-columns:repeat(auto-fit,minmax(24px,1fr))}
.khVColors button{display:grid;place-items:center;position:relative}
.khVColors i{display:block;width:30px;aspect-ratio:1;border-radius:50%;border:2px solid #1a1410;box-shadow:0 0 0 1px #77634c,inset 0 2px 2px #ffffff4d,inset 0 -4px 4px #0005;background:var(--vink)}
.khVColors [data-khvdye=""] i{background:linear-gradient(135deg,#d2c9b1 46%,#a43d2a 47% 54%,#d2c9b1 55%)}
.khVColors [aria-pressed=true] i{box-shadow:0 0 0 2px #ffd583,inset 0 2px 3px #fff6}
.khVColors [aria-pressed=true]:after{content:'✓';position:absolute;font:bold 16px sans-serif;color:#fff;text-shadow:0 1px 2px #000,1px 0 2px #000}
.khV footer{border-top:1px solid #584633;padding-top:4px}
.khV footer button{min-width:82px;height:100%;padding:0 16px;font-size:15px}
.khV footer .big{min-width:108px}
@media(max-width:670px),(max-height:350px){
 .khV{gap:8px;grid-template-columns:35fr 65fr}
 .khVTools{gap:3px;grid-template-rows:29px 21% minmax(0,1fr) 17% 12%}
 .khVColors i{width:24px}
 .khVPaint{grid-template-rows:21px 1fr}
 .khVParts button,.khVItems button{gap:3px;font-size:12px}
 .khVItems button b{font-size:12px}
 .khVItems button canvas,.khVParts button canvas{width:22px!important;height:22px!important}
 .khV footer button{min-width:66px;padding:0 10px}
 .khV footer .big{min-width:90px}
}
</style>`);
