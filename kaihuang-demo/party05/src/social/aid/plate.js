// 好友补给和队友服务共用原有的一页纸。看物品不动库存，只有朱漆主按钮可以确认。
function khAidPlate(p,lv,o){
  const craft=khEco.get('craft'),team=!!o.u,ids=o.items;
  const goods=id=>craft.recipes[id==='robot'||id==='mend'?'repairbot4':id];
  const name=id=>id==='robot'?'修理机器人':id==='mend'?'修理装备':goods(id).name;
  const prompts={
    robot:'机器人能用 5 分钟，修理费各自付。',
    mend:'我去修自己的装备，费用由我付。',
    banquet4:'全队伤害和治疗提高 3%，持续 30 分钟。',
    pot4:'药鼎持续 20 分钟，前五人各有一次急救。',
    heal1:'受伤了就用，能恢复 12% 的生命。',
    wake2:'缺法力或能量时喝一口，能恢复 20%。',
    dry1:'脱战后歇脚吃，5 秒恢复 40% 的生命。'
  };
  const submit=id=>({robot:'请放置机器人',mend:'提醒修理',banquet4:'请摆宴席',pot4:'请架药鼎'})[id]||'收下'+name(id);
  const style=`<style>
  #ui:has(#s-pop.on .khAidSheet) #khToast{bottom:2px;padding:4px 10px;max-width:92%;font-size:12px;line-height:1.3}
  #s-pop:has(.khAidSheet) .kaSupply{display:flex;gap:10px;justify-content:center;margin:3px auto 9px}
  .kaSupply button{flex:0 1 102px;position:relative;isolation:isolate;display:flex;flex-direction:column;align-items:center;gap:4px;padding:0 1px;background:none;border:0;border-radius:0;color:var(--kt-ink);font:700 14px/1.25 var(--serif);letter-spacing:1px;white-space:nowrap}
  .kaSupply .kaStill{position:relative;width:100%;height:64px;border-radius:4px;overflow:hidden;display:grid;place-items:center;background-position:center;background-size:cover;box-shadow:0 1px 3px #29130476,inset 0 0 0 2px #674529,inset 0 0 0 3px #d6b075}
  .kaSupply .kaStill:before{content:'';position:absolute;inset:3px;background:radial-gradient(ellipse,#241a1260,#0e0907aa)}
  .kaStill>svg{position:relative;width:48px;height:48px;filter:drop-shadow(0 2px 2px #110702)}
  .kaStill .kaHerb{position:absolute;width:27px!important;height:27px!important;bottom:4px;right:10px;filter:drop-shadow(0 1px 2px #21150c)}
  .kaStill em{position:absolute;right:4px;bottom:2px;font:700 13px var(--num);letter-spacing:0;color:#fff0c8;text-shadow:0 1px 3px black,1px 0 1px black}
  .kaSupply [aria-pressed=true] .kaStill svg{filter:drop-shadow(0 2px 2px #110702) brightness(1.1)}
  .kaSupply [aria-pressed=true] .kaStill{box-shadow:0 0 0 2px #912c19,inset 0 0 0 3px #ffe09b,0 2px 4px #642e16a1}
  .kaSupply [aria-pressed=true] .kaStill:after{content:'✓';position:absolute;left:2px;top:2px;display:grid;place-items:center;width:19px;height:19px;color:#ffe9af;background:var(--kt-title);border-radius:1px 1px 7px 1px}
  .kaSupply button:active{transform:translateY(1px)}
  #s-pop:has(.khAidSheet) .kaSay{color:var(--kt-ink);font:600 14px/1.5 var(--serif);min-height:21px}
  #s-pop:has(.khAidSheet) .kaPolicy{border-top:1px solid #85572b45;color:var(--kt-soft);margin-top:6px;padding-top:5px;font:600 12px/1.45 var(--serif)}
  .kaReceived{display:flex;align-items:center;gap:10px;margin:0 0 6px;color:var(--kt-title);font:700 16px var(--serif)}
  .kaReceived svg{width:44px;height:44px}
  #ui #s-pop:has(.khAidSheet) #pbtns .btn{display:flex;align-items:center;justify-content:center;gap:3px;min-width:66px;padding:5px 10px}
  #s-pop:has(.khAidSheet) #pbtns svg{width:21px;height:21px}
  @media(max-height:340px),(max-width:700px){
    #s-pop:has(.khAidSheet) .kaSupply{gap:8px;margin:2px auto 6px}
    .kaSupply .kaStill{height:50px}.kaStill>svg{width:39px;height:39px}.kaStill .kaHerb{width:23px!important;height:23px!important}
    #s-pop:has(.khAidSheet) .kaSay{font-size:13px}
    #ui #s-pop:has(.khAidSheet) #pbtns .big{padding:4px 6px;font-size:14px;letter-spacing:1px}
  }
  </style>`;
  const backdrops={robot:'forge',mend:'forge',banquet4:'feast',pot4:'furnace',heal1:'bench',dry1:'boat',wake2:'scroll'};
  let current=ids[0];
  const art=id=>'<span class="kaStill plPic pl-'+KhPlate.side(backdrops[id])+'">'+craft.icon(goods(id))+
    (id==='pot4'&&goods(id).art==='feast'?cvs('data-ka-herb',27,27,'kaHerb'):!team?'<em>×1</em>':'')+'</span>';
  const choices=ids.map(id=>{
    const q=goods(id).t-1;
    return '<button type="button" data-ka-id="'+id+'" aria-pressed="'+(id===current)+'" aria-label="'+
      esc(craft.grades[q]+name(id))+'">'+art(id)+'<span class="q'+q+'">'+name(id)+'</span></button>'
  }).join('');
  const picked=o.last;
  const recent=picked?'<div class="kaReceived">'+craft.icon(goods(picked))+'已收下'+esc(name(picked))+' × 1</div>':'';
  const buttons=[];
  if(current)buttons.push({t:submit(current),big:1,fn:()=>o.confirm(current)});
  if(o.route)buttons.push({t:o.routeTitle,fn:o.route});
  buttons.push({t:'返回',fn:o.back});
  const msg=choices?'<div class="kaSupply">'+choices+'</div>':recent;
  const sub=team?(choices?(ids.includes('mend')?'各人支付自己的修理费，补给由队友提供。':'由'+p.n+'提供，消耗一件随身物品。'):'脱战后可向有余力的队友求助。'):
    (choices?'同档 24 小时限领一件，仅供自用。':'')+(o.route?'好友探路持续 15 分钟。':'');
  KhPlate.page(team?'团队互助':'好友补给',{bg:team?'camp':'hall',look:khLookOf(p,lv),cap:p.n,seal:team?'同袍':'相助'},
    style+msg+'<div class="kaSay" aria-live="polite">'+esc(prompts[current]||o.reason)+'</div>'+
    (sub?'<div class="kaPolicy">'+esc(sub)+'</div>':''),buttons,'khAidSheet');
  const body=$('#pbody'),bar=$('#pbtns');
  if(o.u)paintLook(body.querySelector('canvas[data-look]'),heroLook(o.u),false);
  const herb=body.querySelector('[data-ka-herb]');
  if(herb)khEco.get('art')?.icon(herb.getContext('2d'),'herb1',27,27,52);
  const all=body.querySelectorAll('[data-ka-id]');
  for(const el of all)el.onclick=()=>{
    if(SCREEN!=='pop'||!body.contains(el))return;
    sfx('click');current=el.dataset.kaId;
    for(const b of all)b.setAttribute('aria-pressed',String(b===el));
    body.querySelector('.kaSay').textContent=prompts[current];
    bar.querySelector('.big').textContent=submit(current)
  };
  if(o.route)bar.children[current?1:0].insertAdjacentHTML('afterbegin',khMenuArt.icon('book'))
}
