/* 驿站 · 骑乘只影响赶路；与首领交战时保留骑手姿态。只有自己的坐骑发出蹄声。 */
function khMountSync(g,ch) {
  if(!g)return;
  g.khRide=g.kind==='arena'?'':khRideOf(ch);
  g.khHideMates=!!SAVE.set.muteRiders;
  if(g.kind==='field'&&ch?.khDress===4&&khDressId(ch)===4)khPeach.load();
  g.khRideReady=true
}
function khMountEvents(g,ch) {
  if(!g||!ch)return;
  if(!g.khRideReady)khMountSync(g,ch);
  if(g.kind==='bg'){
    const id=g.player.id;
    for(const e of g.ev)if(e.k==='dmg'&&(e.s===id||e.t===id)||e.k==='heal'&&e.s===id&&e.t!==id||e.k==='sk'&&e.u===id){
      g.khRideLock=g.t+4;break
    }
    return
  }
  if(g.kind!=='field'||g.khPassed===ch.lv)return;
  const z=g.zone?.id;
  g.khPassed=ch.lv;
  if(z&&ZONE_LIST.includes(z)&&!ch.khTrail?.[z]){
    if(!ch.khTrail)ch.khTrail={};
    ch.khTrail[z]=1;
    if(khMountClaimable(ch,'deer')){
      khMountGrant(ch,'deer',{source:'山泽行迹 · 四野尽览'});
      feed('山泽行迹达成　获得坐骑 · 灵角鹿','#8bc5ff');
      khChime('talent')
    }else{
      feed('山泽行迹　'+ZONES[z].n+'　'+ZONE_LIST.filter(k=>ch.khTrail[k]).length+'/'+ZONE_LIST.length,'#bdb899')
    }
    saveGame()
  }
  if(ch.lv>=8&&!ch.khHorseNote&&!khMountOwned(ch,'horse')){
    ch.khHorseNote=1;
    feed('驿站来信　点左下角「坐骑」领取青骢马','#e2c37e')
  }
}
function khMountAvailable(g) {
  return !!(g?.player?.alive&&!rqOnFoot(g)&&g.kind!=='arena'&&g.state==='play'&&CH&&(khSelectedRide(CH)||CH.lv>=8))
}
function khMountTap(g,p) {
  const b=HUD.mount;
  if(!b||!khMountAvailable(g)||(p.x-b.x)**2+(p.y-b.y)**2>(b.r+5)**2)return false;
  khMountToggle(g);
  return true
}
// 马蹄快捷键与坐骑页共用保存逻辑。保存失败时不切换画面或写入共享收藏。
function khSaveRide(g,id,claim=false){
  const ch=CH,before={};
  for(const k of ['khMounted','khSaddle','ksDress','mounts','khFinds'])before[k]=ch[k];
  if(claim){
    if(!khMountClaimable(ch,id))return false;
    ch.mounts={...ch.mounts};ch.khFinds={...ch.khFinds};
    if(ch.khFinds[id])ch.khFinds[id]={...ch.khFinds[id]};
    khMountGrant(ch,id,{source:KH_MOUNTS[id].source});
  }
  if(khRideOf(ch)===id)ch.khMounted=0;
  else if(!khMountChoose(ch,id))return false;
  if(!saveGame()){
    for(const [k,v] of Object.entries(before))if(v===undefined)delete ch[k];else ch[k]=v;
    toast('未能保存，坐骑未变更');return false
  }
  khMountSync(g,ch);return true
}
function khMountToggle(g) {
  if(!khMountAvailable(g))return;
  if(g.kind==='bg'&&khRideInFight(g)){toast('战场交锋中，脱战后才能骑乘','mount');return}
  if(!khMountOwned(CH,khSelectedRide(CH))){
    if(g.kind==='bg'){toast('先回主城领取坐骑','mount');return}
    PAUSED=true;JOY.on=false;g.input.mx=g.input.my=0;g.input.hold.fill(0);
    khMountPage(()=>{PAUSED=false;ACC=0;uiShow('')},'horse');
    return
  }
  if(!khSaveRide(g,khSelectedRide(CH)))return;
  if(g.kind==='field'&&khEco.get('gather')?.motion?.(g)){
    sfx('click');toast(CH.khMounted?'采集后自动上马':'采集后保持步行','ride-plan');return
  }
  if(CH.khMounted){
    sfx('open',.75);
    toast(KH_MOUNTS[khSelectedRide(CH)].n+(khRideInFight(g)?' · 战斗中保持原速':g.kind==='field'?' · 移速 +60%':' · 移速 +35%'),'ride-on')
  }else{sfx('click');toast('已下马','ride-off')}
}
function khGiftDialog(){
  const back=()=>openMenu('set');
  if(G)return popup('兑换码','<div class="note">请回到主城，在「设置」中使用兑换码。</div>',
    [{t:'返回设置',big:1,fn:back}]);
  const ch=CH,save=SAVE;
  let pending=false,scope=null;
  const success=message=>{
    khChime('talent');
    popup('兑换成功','<div class="khGift"><b class="gold">'+esc(ch.name)+'</b>'+esc(message)+'</div>',
      [{t:'返回设置',big:1,fn:back},{t:'继续兑换',fn:khGiftDialog}]);
  };
  const preview=({options,confirm})=>{
    let selected=options.length===1?options[0].key:'';
    const choose=()=>{
      if(!active())return;
      const result=confirm(selected);
      if(result.error){$('#khResetNote').textContent=result.error;return}
      success(result.message);
    };
    popup('重置团本进度',
      '<div class="khGift khReset"><div>当前角色　<b class="gold">'+esc(ch.name)+'</b></div>'+
      '<div id="khResetScope" role="group" aria-label="重置范围">'+
        options.map(o=>'<button type="button" data-reset-scope="'+esc(o.key)+'" aria-pressed="'+(o.key===selected)+'">'+esc(o.label)+'</button>').join('')+'</div>'+
      '<div>所选团本本周从头再打，可重新获得掉落。已有装备和累计击杀保留。<br>本存档限用一次，确认后消耗。</div>'+
      '<div id="khResetNote" role="status"></div></div>',
      [{t:'确认重置',big:1,fn:choose},{t:'取消',fn:back}]);
    scope=$('#khResetScope');
    const choices=scope.querySelectorAll('[data-reset-scope]');
    for(const b of choices)b.onclick=()=>{
      if(!active())return;
      selected=b.dataset.resetScope;
      for(const item of choices)item.setAttribute('aria-pressed',String(item===b));
      $('#khResetNote').textContent='';
    };
  };
  const submit=async()=>{
    if(pending||!active())return;
    pending=true;
    input.readOnly=true;
    let result;
    try{result=await khRedeemGift(input.value,()=>active()&&CH===ch&&SAVE===save&&!G)}
    catch{result={error:'未能完成兑换，请检查存档后重试。'}}
    if(!active())return;
    if(result.error){
      note.textContent=result.error;
      input.readOnly=false;pending=false;
      return
    }
    input.value='';input.blur();
    const added=result.warrior||result.hunter||result.paladin||result.rogue||result.priest;
    if(added){
      khChime('talent');
      popup('兑换成功','<div class="khGift">'+esc(result.message)+'</div>',[
        {t:result.priest?'去选牧师':result.rogue?'去选刺客':result.paladin?'去选骑士':result.hunter?'去选猎人':'去选战士',big:1,fn:()=>{
          const i=save.chars.indexOf(added);
          if(i<0||save!==SAVE||CH!==ch||G||khOtherSave()||KC.leaving)return;
          SEL=i;toTitle()
        }},
        {t:'返回设置',fn:back}
      ]);
    }else if(result.options)preview(result);
    else success(result.message);
  };
  popup('兑换码',
    '<div class="khGift"><label for="khGiftCode">领取角色　<b class="gold">'+esc(ch.name)+'</b></label>'+
    '<input id="khGiftCode" type="text" maxlength="128" aria-label="兑换码" placeholder="输入或粘贴兑换码" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" enterkeyhint="done">'+
    '<div id="khGiftNote" role="status">坐骑全角色共享，金币发给当前角色。团本重置需另行确认。</div></div>',
    [{t:'立即兑换',big:1,fn:submit},{t:'返回设置',fn:()=>{input.value='';input.blur();back()}}]);
  const input=$('#khGiftCode'),note=$('#khGiftNote');
  const active=()=>SCREEN==='pop'&&(scope?scope.isConnected&&$('#khResetScope')===scope:input.isConnected&&$('#khGiftCode')===input);
  input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();submit()}};
}
function khKunRoute(ch){
  if(khMountOwned(ch,'jukun'))return '<section class="khKunMap">已收藏巨鲲，不再掉落碎片。<br>天倾墟内击败鲲鹏、共工并完成「北冥回响」可收集碎片，集齐 '+KH_KUN_COST+' 枚兑换。也可通过驿站赠礼获得。</section>';
  const ready=khKunReady(ch),wk=weekKey(Date.now());
  const progress=(week,id)=>week?.wk===wk&&week.done?.includes(id)?'本周已击杀':ready?'碎片已满':'周首杀 +1';
  const row=(id,name)=>'<tr><th scope="row">'+name+'</th><td>'+progress(ch.raid,id)+'</td><td>'+progress(ch.khHeroWeek,id)+'</td></tr>';
  return '<section class="khKunMap"><div class="khKunRow"><b class="q5">巨鲲碎片　'+esc(ch.khKunScales||0)+' / '+KH_KUN_COST+'</b>天倾墟 · 十人</div>'+
    '<table class="khKunWeek"><thead><tr><th>首领</th><th>普通</th><th>英雄</th></tr></thead><tbody>'+
    row('tq_kunpeng','鲲鹏')+row('tq_gonggong','共工')+'</tbody></table>'+
    '<div class="khKunHint"><b>北冥回响 · 隐藏挑战</b><br>'+(KH_PLANS.tq_kunpeng?bpHonorTip('tq_kunpeng'):'同一场战斗亲自躲过两次「坠海」')+'，击杀鲲鹏时存活，该难度本周首杀额外获得 1 枚。</div>'+
    (ready?'已集齐，可在主城「坐骑」兑换。':'两种难度的首杀分别在周一重置。碎片按角色累积，集齐 '+KH_KUN_COST+' 枚回主城「坐骑」兑换。')+'</section>';
}
function khKunDialog(back){
  const save=SAVE,ch=CH,btn=[],ready=khKunReady(ch)&&!khTownBusy(G);
  if(ready)btn.push({t:'兑换并骑乘',big:1,fn:()=>{
    const error=khTradeKun(save,ch);
    if(error){$('#khTradeNote').textContent=error;return}
    if(G)khMountSync(G,ch);
    khChime('talent');back()
  }});
  btn.push({t:'返回',fn:back});
  popup('巨鲲 · 北冥回响',khKunRoute(ch)+'<div id="khTradeNote" role="status">'+
    (ready?'为「'+esc(ch.name)+'」消耗 '+KH_KUN_COST+' 枚巨鲲碎片，兑换后自动骑乘。':'')+'</div>',btn)
}
/* 图鉴使用同一张原画。缩略图静态绘制，只有选中的大像在界面可见时刷新。 */
function khMountPage(back,selected) {
  if(!CH)return;
  if(typeof back!=='function')back=()=>{buildCity();uiShow('city')};
  let id=Object.hasOwn(KH_MOUNTS,selected)?selected:khKunReady(CH)?'jukun':khSelectedRide(CH)||'horse';
  if(!Object.hasOwn(KH_MOUNTS,id))id='horse';
  const previews=new Map();
  const portrait=(cv,k,t,large)=>{
    if(!cv||!cv.getContext||typeof khMountPortrait!=='function')return;
    const c=cv.getContext('2d'),w=cv.width,h=cv.height;
    if(!large&&previews.has(k)){c.drawImage(previews.get(k),0,0);return}
    c.clearRect(0,0,w,h);c.save();
    const size=k==='jukun'?Math.min(w*.97,h*2.12):Math.min(w*.92,h*1.18);
    c.fillStyle='#08060375';c.beginPath();c.ellipse(w/2,h*.82,size*.36,size*.061,0,0,Math.PI*2);c.fill();
    khMountPortrait(c,k,w/2,h*.49,size,t,large?{dir:1}:undefined);
    c.restore();if(!large)previews.set(k,cv)
  };
  const draw=(top=0)=>{
    const M=KH_MOUNTS[id],n=KH_MOUNT_IDS.filter(k=>khMountOwned(CH,k)).length;
    const active=khRideOf(CH),owned=khMountOwned(CH,id),meta=khMountRecord(SAVE,id)||{};
    const w=Math.max(430,Math.min(640,LW-SAFE.l-SAFE.r-80));
    const title='坐骑　'+n+' / '+KH_MOUNT_IDS.length+'　·　全角色共享';
    const cells=KH_MOUNT_IDS.map(k=>{
      const m=KH_MOUNTS[k],have=khMountOwned(CH,k);
      return '<button type="button" class="khHorseTile'+(id===k?' focus':'')+(have?' have':'')+'" data-stable="'+k+'" style="--mt:'+QCOL[m.q]+'" aria-label="'+m.n+(active===k?' · 骑乘中':have?' · 已收藏':' · 未获得')+'" aria-pressed="'+(id===k)+'">'+
       '<canvas width="126" height="88" data-stable-icon="'+k+'"></canvas><span>'+m.n+'</span>'+(have?'<b>'+(active===k?'骑':'✓')+'</b>':'')+'</button>'
    }).join('');
    const chances=new Set();
    for(const boss in KH_LOOT_RULE)if(khMountDrop(boss)===id){
      const type=DROP_N[boss]?'团本':MOB[boss]?.elite?'野外':'五人本';
      chances.add(type+' '+ +(100*khMountChance(boss)).toFixed(2)+'%')
    }
    const raid=KH_MOUNT_RAID.find(b=>khMountDrop(b)===id),beat=raid&&CH.dg?.[raid]||0;
    let info='<span>'+M.source+(chances.size?(M.team?'<br>全团掉率　':'<br>个人掉率　')+[...chances].join('　'):'')+
      (raid?'<br>已打倒 '+beat+' 次，'+(beat<KH_MOUNT_PITY?'满 '+KH_MOUNT_PITY+' 次没出，':'')+'下次必给':'')+'</span>';
    if(owned)info='<span>'+esc(meta.source||M.source)+(meta.time?'　'+new Date(meta.time).toLocaleDateString('zh-CN'):'')+'</span>';
    else if(id==='horse')info='<span>驿站来信 · '+(CH.lv>=8?'「好马认主，把缰绳交给你了。」':'升到 8 级，来这里领取第一匹马。')+'</span>';
    else if(id==='deer')info='<span>踏遍四野 · '+ZONE_LIST.map(k=>(CH.khTrail?.[k]?'✓':'○')+ZONES[k].n).join('　')+'</span>';
    const kun=id==='jukun',ready=kun&&khKunReady(CH);
    if(kun&&!owned)info='<span class="khTide">巨鲲碎片　'+esc(CH.khKunScales||0)+' / '+KH_KUN_COST+
      '<br>天倾墟 · 鲲鹏、共工周首杀</span>';
    const state=active===id?'骑乘中':owned?'已收藏':ready?'可兑换':khMountClaimable(CH,id)?'待领取':'未获得';
    const gift=KH_STABLE_GIFTS[id];
    const hint=gift&&!owned&&!SAVE[gift.flag]?'赠礼请到主城「设置 → 兑换码」领取。':'战场交锋时自动下马，竞技场禁骑。'+(typeof navigator!=='undefined'&&navigator.maxTouchPoints?'':'按 V 或')+'点摇杆左侧的马蹄切换。';
    const body='<div class="khHorse" style="width:'+w+'px">'+
      '<div class="khHerd">'+cells+'</div>'+
      '<div class="khSaddle'+(kun?' khKunArt':'')+'"><div class="khHorseTitle"><b style="color:'+QCOL[M.q]+'">'+M.n+(kun?'<em>神话</em>':'')+'</b><small>'+state+'</small></div>'+
      '<canvas id="khHorseCanvas" width="482" height="268"></canvas><div class="khBridle">'+M.d+'</div>'+info+'</div></div>'+
      '<div class="khHorseNote" style="width:'+w+'px">野外脱战 +60%　副本脱战 +35%　副本可骑战，战斗中恢复原速。<br>'+hint+'</div>';
    const btn=[];
    const canClaim=khMountClaimable(CH,id);
    const equip=()=>{
      if(!khSaveRide(G,id,canClaim))return;
      if(canClaim)khChime('talent');
      draw()
    };
    const locked=G?.kind==='arena'||G?.kind==='bg'&&khRideInFight(G);
    if(kun&&!owned)btn.push({t:ready&&!khTownBusy(G)?'碎片兑换':'碎片来源',big:ready&&!khTownBusy(G),fn:()=>khKunDialog(draw)});
    if((owned||canClaim)&&!locked)btn.push({t:canClaim?'领取并骑乘':active===id?'下马':'骑乘',big:1,fn:equip});
    btn.push({t:SAVE.set.muteRiders?'显示队友坐骑':'隐藏队友坐骑',fn:()=>{
      SAVE.set.muteRiders=SAVE.set.muteRiders?0:1;khMountSync(G,CH);saveGame();draw()
    }});
    btn.push({t:'团本挑战',fn:()=>bpHonorBook(draw)});
    btn.push({t:'返回',fn:back});
    popup(title,body,btn);
    if(top>0)$('#pbody').scrollTop=top;
    for(const tile of $$('#pbody [data-stable]'))tile.onclick=()=>{if(id===tile.dataset.stable)return;sfx('click',.7);id=tile.dataset.stable;draw($('#pbody').scrollTop)};
    for(const el of $$('#pbody [data-stable-icon]'))portrait(el,el.dataset.stableIcon,0,false);
    const cv=$('#khHorseCanvas'),key=id;
    portrait(cv,key,0,true);
    if(!SAVE.set.low&&cv?.isConnected){
      let last=0;
      const tick=(stamp)=>{
        if(!cv.isConnected||SCREEN!=='pop'||id!==key)return;
        if(!document.hidden&&stamp-last>=82){portrait(cv,key,stamp*.001,true);last=stamp}
        requestAnimationFrame(tick)
      };
      requestAnimationFrame(tick)
    }
  };
  draw()
}
if(typeof document!=='undefined')document.head.insertAdjacentHTML('beforeend',`<style>
#khGiftMenu{color:#f9d589;font-weight:700;background:linear-gradient(#543e22,#2e2114);border-color:#b58d53}
.khGift{width:min(360px,100%);margin:auto;display:grid;gap:12px;color:#e9d6ad;text-align:center;font-size:14px}
.khGift input{width:100%;box-sizing:border-box;padding:10px 6px;border-radius:5px;border:1px solid #94744b;background:#15120e;color:#ffebba;text-align:center;font:16px monospace;user-select:text;-webkit-user-select:text;-webkit-touch-callout:default}
.khGift input:focus{outline:1px solid #e5c47f}
.khGift.khReset{gap:7px;font-size:13px;line-height:1.45;width:min(432px,100%)}
#khResetNote:empty{display:none}
#khResetScope{display:grid;gap:5px;grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr))}
#khResetScope button{touch-action:pan-x pan-y;min-height:37px;padding:4px;border:1px solid #846744;border-radius:4px;background:linear-gradient(#382f25,#201a15);color:#f3dfba;font:600 13px var(--serif)}
#khResetScope button[data-reset-scope="all"],#khResetScope button:only-child{grid-column:1/-1}
#khResetScope button[aria-pressed=true]{color:#bbf9df;background:linear-gradient(#2e5347,#142b26);border-color:#87d5ac}
#khResetScope button[aria-pressed=true]::before{content:'✓ ';color:#9af1c4}
.khGift [role=status]{font-size:13px;line-height:1.5;color:#dfba82}
.khHorse{display:grid;grid-template-columns:minmax(0,1.02fr) minmax(0,1fr);gap:10px;max-width:100%;margin:auto}
.khHerd{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-template-rows:repeat(4,52px);gap:4px}
.khHorseTile{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;border-radius:3px;border:1px solid #514437;background:linear-gradient(#2d2721,#171612);padding:0;min-width:0;overflow:hidden;cursor:pointer}
.khHorseTile.have{border-color:#726041}
.khHorseTile.focus{border-color:#e3c584;box-shadow:inset 0 0 0 1px #ab8a5066;background:radial-gradient(ellipse at 50% 30%,#605037,#2b231a)}
.khHorseTile canvas{display:block;width:51px;height:35.6px}
.khHorseTile:not(.have):not(.focus) canvas{opacity:.57}
.khHorseTile span{color:var(--mt);font:11px var(--serif);white-space:nowrap;line-height:12px}
.khHorseTile b{position:absolute;right:4px;top:2px;font:600 10px var(--serif);color:#d8bc7f}
.khSaddle{position:relative;display:flex;min-width:0;flex-direction:column;align-items:center;justify-content:space-between;box-sizing:border-box;border-top:1px solid #70573c88;border-bottom:1px solid #70573c88;padding:6px 8px;background:radial-gradient(ellipse at 50% 40%,#735e3d55,#26232122 74%)}
.khHorseTitle{display:flex;justify-content:space-between;align-items:center;gap:4px;width:100%}
.khHorseTitle b{font:700 17px var(--serif);letter-spacing:2px}.khHorseTitle small{font-size:11px;color:#d2be93}
#khHorseCanvas{display:block;max-width:100%;height:auto;width:218px;margin:auto;aspect-ratio:482 / 268}
.khBridle,.khSaddle>span,.khHorseNote{color:#ad9d83;font:11px/1.45 var(--serif);text-align:center}
.khSaddle>span{color:#dac598;overflow-wrap:anywhere}.khBridle{margin:3px 0}
.khHorseNote{margin:6px auto 0;max-width:100%}
.khHorseTitle em{font:12px var(--serif);letter-spacing:1px;margin-left:9px;color:#ffdc8e}
.khHerd [data-stable="jukun"]{grid-column:span 3;background:radial-gradient(ellipse at 50% 0%,#254651,#112227);flex-direction:row;gap:3px;border-color:#4e827f}
.khHerd [data-stable="jukun"].focus{border-color:#ffe1a4;box-shadow:inset 0 0 0 1px #bd9459}
.khHerd [data-stable="jukun"] canvas{width:65px;height:45px}
.khHerd [data-stable="jukun"] span{font-size:13px;letter-spacing:2px}
.khKunArt{background:radial-gradient(ellipse at 50% 46%,#17425788,transparent 78%),linear-gradient(#0d1b2444,#12313b33);border-color:#427777}
.khKunArt #khHorseCanvas{width:236px}
.khSaddle .khTide{color:#94e8dd;font-size:12px}
.khKunMap{width:min(372px,100%);margin:auto;color:#d4c19b;line-height:1.55;font-size:13px;text-align:left}
.khKunRow{display:flex;justify-content:space-between;align-items:center;padding:5px 0;border-bottom:1px solid #675b4566}
.khKunWeek{width:100%;border-collapse:collapse;text-align:center}
.khKunWeek :is(td,th){padding:4px;border-bottom:1px solid #675b4566}
.khKunWeek tr>:first-child{text-align:left}
.khKunWeek td{color:#b1cfbb}
.khKunHint{margin:9px 0;padding:7px 10px;background:#17475244;border-left:2px solid #81bcb3;color:#e1dac1}
.khKunHint b{color:#92e3d8}
#khTradeNote{font-size:13px;color:#edd094;margin-top:8px;text-align:center}
#khTradeNote:empty{display:none}
.pop:has(.khHorse) #pbtns:has(button:nth-child(4)) button{padding:8px 11px;letter-spacing:1px;font-size:14px}
</style>`);

