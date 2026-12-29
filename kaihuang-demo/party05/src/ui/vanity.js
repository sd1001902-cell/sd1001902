/* 时装图鉴和幻化共用同一张试衣页。收藏跨角色，进度只数当前角色。 */
const khDressCards=[
  ['原装','显示原有幻化和染色',0,'#dfbf81'],
  ['青篁行客','击败 5 种野外精英',5,'#8ed8b6'],
  ['赤帝余烬','完成祝融「赤帝火鞍」挑战',1,'#ff9164'],
  ['星河司命','五座秘境合计 1700 分',1700,'#a8bbff'],
  ['桃夭照月','女法师专属',0,'#ffaec7']
];
function khDressPreview(ch,look,n=khDressId(ch)){
  // 不写 WEAR 的共享外观。临时试衣只对本次人像有效，原武器、染色及披风设置仍在。
  if(!n)return look;
  return {...look,dress:n,ksCape:false};
}
// 解码完成前允许显示底衣。切角色、退出弹窗或在同一画布试穿别套时作废旧请求。
const khDressPending=new WeakMap();
function khDressRepaint(cv,look,draw){
  khDressPending.delete(cv);
  if(look?.dress!==4||typeof khPeach==='undefined'||khPeach.ready())return false;
  khDressPending.set(cv,draw);
  khPeach.load().then(ok=>{
    if(khDressPending.get(cv)!==draw)return;
    khDressPending.delete(cv);
    if(ok&&cv.isConnected!==false)draw();
  });
  return true;
}
// 两个页签共用本次打开的试衣状态。切换时只保留草稿，穿戴或应用才保存。
function khStyleTabs(active){
  const tab=(key,title)=>'<button role="tab" id="khTab-'+key+'" aria-controls="khStylePanel" aria-selected="'+
    (active===key)+'" tabindex="'+(active===key?0:-1)+'" data-'+(active==='dress'?'khd':'khv')+'="'+key+'">'+title+'</button>';
  return '<div class="khStyleTabs" role="tablist" aria-label="角色外观">'+tab('vanity','幻化')+tab('dress','时装')+'</div>';
}
function khStyleKeys(e){
  if(!e.target.matches('[role="tab"]'))return;
  const tabs=e.target.parentElement.children;
  const next=e.key==='Home'?tabs[0]:e.key==='End'?tabs[1]:
    e.key==='ArrowLeft'||e.key==='ArrowRight'?tabs[+(e.target===tabs[0])]:null;
  if(!next)return;
  e.preventDefault();
  if(next!==e.target)next.click();
  $('#pbody .khStyleTabs [aria-selected="true"]')?.focus();
}
function khDressScreen(back,book=false,pick=0,session={}){
  const ch=CH;
  if(!ch)return;
  const owned=n=>n===0||khDressOwned(n);
  const fits=n=>n!==4||ch.cls==='mage'&&ch.sex==='female';
  const ids=owned(4)?[1,2,3,4]:[1,2,3];
  let chosen=ids.includes(pick)?pick:khDressId(ch)||1,compare=!!session.compare;
  const rows=()=>{
    const worn=khDressId(ch);
    return ids.map(n=>{
      const [name,rule,max,color]=khDressCards[n],have=owned(n);
      const progress=max?Math.min(max,khDressProgress(ch,n)):0;
      const value=have?'已解锁':progress+' / '+max;
      return '<button data-khdress="'+n+'" aria-pressed="'+(chosen===n)+'" style="--silk:'+color+'">'+
        '<b>'+name+'</b><span>'+(n===worn?'已穿戴':value)+'</span><small>'+rule+'</small>'+
        '<i style="width:'+(have?100:100*progress/max)+'%"></i></button>';
    }).join('')
  };
  popup('','<section class="khV khDress">'+
    '<div class="khVStage"><div class="khVCompare"><button data-khd="current">当前</button><button data-khd="try">试穿</button></div>'+
    '<div class="khVModel"><canvas width="520" height="520" aria-label="时装全身预览"></canvas></div>'+
    '<div class="khVLabel" aria-live="polite"></div></div>'+
    '<div class="khDressTools"><header>'+(book?'<strong>山海志 · 时装</strong>':khStyleTabs('dress'))+'<span>同档共享　'+ids.filter(owned).length+' / '+ids.length+'</span></header>'+
    (book?'':'<div class="khStylePanel" role="tabpanel" id="khStylePanel" aria-labelledby="khTab-dress">')+
    '<div class="khDressList"></div><div class="khDressNote">任一角色独立达成，所有角色共享收藏。穿戴只改本角色外观。</div>'+
    '<footer><button data-khd="back" class="btn">返回</button>'+
    (book?'':'<button data-khd="remove" class="btn">脱下</button>')+
    '<button data-khd="wear" class="big"></button></footer>'+
    '<div role="status"></div>'+(book?'':'</div>')+'</div></section>',[]);
  const root=$('#pbody .khDress'),get=s=>root.querySelector(s);
  if(!book)root.onkeydown=khStyleKeys;
  function show(message=''){
    const worn=khDressId(ch),n=compare?worn:chosen,can=fits(chosen);
    const base=fits(n)?ksRegalia(khVanityLook(ch),ch):
      WEAR.look('mage',khBodyRace(ch.fac),ch.fac,WEAR.setEq('mage',0),{sex:'female'});
    get('.khDressList').innerHTML=rows();
    get('[data-khd="current"]').setAttribute('aria-pressed',compare);
    get('[data-khd="try"]').setAttribute('aria-pressed',!compare);
    get('.khVLabel').innerHTML='<b>'+khDressCards[n][0]+'</b><small>'+
      (!fits(n)?'女法师展示':compare?'当前外观':worn===n?'已穿戴':'试穿 · 不改变装备')+'</small>';
    khFitPortrait(get('canvas'),khDressPreview(ch,base,n));
    const action=get('[data-khd="wear"]');
    const available=can&&owned(chosen)&&(book||chosen!==worn);
    action.disabled=!available||compare;
    action.textContent=!can?'仅女法师':!owned(chosen)?'未解锁':book?'前往幻化':chosen===worn?'已穿戴':'穿上';
    if(!book)get('[data-khd="remove"]').disabled=!worn;
    get('[role="status"]').textContent=message||(!can?'请用女法师穿戴':owned(chosen)?'脱下时装后恢复原幻化与染色':'图中进度只计算当前角色');
  }
  root.onclick=e=>{
    const button=e.target.closest('button');
    if(!button||button.disabled||ch!==CH||!root.isConnected)return;
    const {khd:cmd,khdress:id}=button.dataset;
    if(cmd==='dress')return;
    sfx('click');
    if(!book&&(cmd==='vanity'||cmd==='back'&&session.draft)){
      session.chosen=chosen;session.compare=compare;
      return khVanityPage(back,session);
    }
    if(cmd==='back')return back();
    if(cmd==='current'||cmd==='try'){compare=cmd==='current';return show()}
    if(ids.includes(+id)){chosen=+id;compare=false;return show()}
    if(cmd!=='wear'&&cmd!=='remove')return;
    const n=cmd==='remove'?0:chosen;
    if(!fits(n)||!owned(n))return;
    if(book)return khDressScreen(()=>khDressScreen(back,true,chosen),false,chosen);
    if(!khDressWear(ch,n)){sfx('fail');return show('保存失败，原有外观已保留，请重试')}
    compare=!n;
    sfx('loot');
    show(n?'已穿上'+khDressCards[n][0]:'已脱下时装，恢复原有外观');
  };
  show();
}

/* 幻化间。预览只修改局部草稿，应用时才将外观与旧角色的补录一起落盘。 */
function khVanityPage(back=khFitBack,session={}){
  const ch=CH,slots=KH_VANITY_SLOTS,eq=ch.eq,initial=khVanityClean(ch)||{};
  let draft=session.draft||{...initial},slot=session.slot||(eq.chest?'chest':slots.find(s=>eq[s])||'chest');
  let base=!!session.base,options=[],page=0;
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
      '<header>'+khStyleTabs('vanity')+'<span>'+(khDressId(ch)?'编辑内搭':'属性不变')+'</span><button class="khVLink" data-khv="reset">全部还原</button></header>'+
      '<div class="khStylePanel" role="tabpanel" id="khStylePanel" aria-labelledby="khTab-vanity">'+
      '<div class="khVParts"></div>'+
      '<div class="khVCloset"></div>'+
      '<div class="khVPaint"></div>'+
      '<footer><span role="status"></span><button class="btn" data-khv="cancel">取消</button><button class="big" data-khv="apply">应用</button></footer>'+
    '</div></div></section>';
  popup('',shell,[]);
  const root=$('#pbody .khV'),get=q=>root.querySelector(q),cv=get('.khVModel canvas');
  root.onkeydown=khStyleKeys;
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
    if(!b||b.disabled||CH!==ch||!root.isConnected)return;
    const {khv:act,khvslot:s,khvid:id,khvdye:dye}=b.dataset;
    if(act==='vanity')return;
    sfx('click');
    if(act==='cancel')return back();
    if(act==='dress'){
      Object.assign(session,{draft,slot,base,page});
      return khDressScreen(back,false,session.chosen,session);
    }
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
  select(slot);
  if(session.page!=null)page=Math.min(session.page,Math.max(0,Math.ceil(options.length/4)-1));
  update();
}

if(typeof document!=='undefined')document.head.insertAdjacentHTML('beforeend',`<style>
.khStyleGate,.khStyleTabs{display:grid;grid-template-columns:1fr 1fr;gap:4px}
.khStyleGate{position:absolute;top:4px;left:4px;right:4px;height:30px}
.khStyleGate button,.khStyleTabs button{border:1px solid #aa8349;border-radius:4px;font:700 14px var(--serif);letter-spacing:2px;padding:0 0 0 2px;touch-action:manipulation;color:#ffe4ad;background:linear-gradient(#634229,#37251a);box-shadow:inset 0 1px #ffe0a029,0 2px 4px #0004}
.khStyleTabs{height:100%;width:49%;max-width:244px}
.khStyleTabs button{background:linear-gradient(#473425,#2a2018);font-size:17px;letter-spacing:4px;padding-left:4px}
.khStyleTabs button[aria-selected=true]{background:linear-gradient(#ffe4ac,#dcab61);box-shadow:inset 0 0 0 2px #ffe4ab77,0 1px 4px #0006;color:#3b210c;border-color:#ffda8c;text-shadow:0 1px #ffe8b9}
.khStyleTabs button:focus-visible,.khStyleGate button:focus-visible{outline:2px solid #fff2cb;outline-offset:1px}
.khStylePanel{display:contents}
.khFPortrait #mport{top:35px;height:calc(84% - 35px)}
#s-pop .pop:has(.khV){height:calc(100% - 16px);width:100%;max-width:804px;max-height:426px;padding:9px;border-color:#88704f}
#s-pop #pbody:has(.khV){height:100%;overflow:hidden}
#s-pop #pbody:has(.khV)+#pbtns{display:none}
.khV{display:grid;grid-template-columns:39fr 61fr;gap:13px;height:100%;font-size:12px;color:#dccfb4;line-height:1.3}
.khV *{min-width:0;min-height:0}
.khV button{touch-action:manipulation;white-space:nowrap}
.khV button:disabled{opacity:.42}
.khV button:enabled:active,.khStyleGate button:active{filter:brightness(1.35)}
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
.khVTools{display:grid;grid-template-rows:38px 21% minmax(0,1fr) 18% 12%;gap:4px}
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
.khDressList button{border:1px solid #886849;border-radius:4px;background:linear-gradient(110deg,#423226,#221d18);color:#ffdfa6}
.khDressTools{display:grid;grid-template-rows:38px minmax(0,1fr) auto 42px 18px;gap:6px}
.khDressTools header{justify-content:space-between}
.khDressTools header strong{font-size:18px;letter-spacing:2px}
.khDressList{display:grid;grid-auto-rows:1fr;gap:5px}
.khDressList button{display:grid;grid-template-columns:1fr auto;align-content:center;align-items:center;text-align:left;position:relative;padding:4px 14px 5px;gap:3px;background:linear-gradient(105deg,#322a23,#191613);overflow:hidden;border-color:#594834}
.khDressList b{font:700 16px var(--serif);color:var(--silk);letter-spacing:2px}
.khDressList span{font-size:12px;font-variant-numeric:tabular-nums;color:#e1cba4}
.khDressList small{grid-column:1/-1;color:#c6b797;font-size:12px}
.khDressList i{display:block;position:absolute;left:0;bottom:0;height:2px;background:var(--silk)}
.khDressList button[aria-pressed=true]{border-color:var(--silk);background:linear-gradient(105deg,#59412d,#32251b)}
.khDressTools footer{justify-content:flex-end;gap:6px}
.khDressTools footer .btn{margin:0}
.khDressNote,.khDressTools [role=status]{color:#c8b99d}
.khDressTools [role=status]{text-align:right;color:#f3d997}
@media(max-height:370px),(max-width:625px){
 .khDressTools{grid-template-rows:32px minmax(0,1fr) auto 34px 16px;gap:3px}
 .khDressTools header strong{font-size:15px;letter-spacing:1px}
 .khDressList{gap:3px}
 .khDressList button{padding:2px 9px 3px;gap:1px}
 .khDressList b{font-size:14px}
 .khDressNote,.khDressList small{font-size:11px}
 .khStyleTabs button{font-size:15px}
 .khStyleGate button{font-size:13px}
 .khV header{gap:5px}
 .khV header .khVLink{padding:0 3px}
 .khVTools{grid-template-rows:32px 21% minmax(0,1fr) 18% 12%}
}
@media(max-height:300px){.khDressNote{display:none}.khDressTools{grid-template-rows:30px minmax(0,1fr) 32px 16px}}
@media(max-width:670px),(max-height:350px){
 .khV{gap:8px;grid-template-columns:35fr 65fr}
 .khVTools{gap:3px;grid-template-rows:32px 21% minmax(0,1fr) 17% 12%}
 .khVColors i{width:24px}
 .khVPaint{grid-template-rows:21px 1fr}
 .khVParts button,.khVItems button{gap:3px;font-size:12px}
 .khVItems button b{font-size:12px}
 .khVItems button canvas,.khVParts button canvas{width:22px!important;height:22px!important}
 .khV footer button{min-width:66px;padding:0 10px}
 .khV footer .big{min-width:90px}
}
</style>`);
