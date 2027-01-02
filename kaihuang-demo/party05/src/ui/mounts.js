/* 驿站 · 骑乘只影响赶路，打怪必须下马。只有自己的坐骑发出蹄声。 */
function khMountSync(g,ch) {
  if(!g)return;
  g.khRide=g.kind==='arena'?'':khRideOf(ch);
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
/* 眼下骑不了的地方按钮照样在，变灰写明原因，免得人以为没了。各图往前面补自己的情形，返回按钮上的两个字。 */
const KH_MOUNT_HALT={交战:'正在交手，脱战后才能骑',水中:'水里骑不了，上岸就能骑',井下:'井下只能步行，回到地面就能骑'};
function khMountHalt(g) {
  return khAfoot(g)||g.kind==='field'&&!g.khRide&&g.khRideHit>g.t?'交战':''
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
  const halt=khMountHalt(g);
  if(halt){toast(halt==='交战'&&CH.khMounted?'打怪必须下马，打完自动骑回去':KH_MOUNT_HALT[halt],'mount');return}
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
    toast(KH_MOUNTS[khSelectedRide(CH)].n+(g.kind==='field'?' · 移速 +60%':g.kind==='dungeon'?' · 全队上马 · 移速 +35%':' · 移速 +35%'),'ride-on')
  }else{sfx('click');toast(g.kind==='dungeon'?'全队下马':'已下马','ride-off')}
}
function khGiftDialog(){
  const back=()=>openMenu('set');
  if(G)return KhPlate.page('兑换码',{bg:'arch',cap:'回到主城',seal:'提醒'},'请回到主城，在「设置」中使用兑换码。',
    [{t:'返回设置',big:1,fn:back}]);
  const ch=CH,save=SAVE,ride=khRideOf(ch);
  let pending=false,scope=null;
  const success=(message,dress)=>{
    khChime('talent');
    if(dress){      // 时装：画上直接穿给他看
      KhPlate.page('兑换成功',{bg:'castle',look:KhPlate.me(),cap:khDressCards[dress][0],seal:'相赠'},
        '<div class="khGift"><b class="gold">'+esc(ch.name)+'</b><p>'+esc(message)+'</p></div>',
        [{t:'返回设置',big:1,fn:back},{t:'继续兑换',fn:khGiftDialog}]);
      const cv=$('#pbody .plHero canvas');
      if(cv?.getContext)paintLook(cv,khDressPreview(ch,heroLook(ch),dress));
      return
    }
    const now=khRideOf(ch),mount=now&&now!==ride;
    KhPlate.page('兑换成功',{bg:'scroll',...(/金币/.test(message)?{coin:1}:{look:KhPlate.me()}),cap:mount?KH_MOUNTS[now].n:'驿站赠礼',seal:'收讫'},
      '<div class="khGift"><b class="gold">'+esc(ch.name)+'</b><p>'+esc(message)+'</p></div>',
      [{t:'返回设置',big:1,fn:back},{t:'继续兑换',fn:khGiftDialog}]);
    if(mount)khGiftRide(now);
  };
  const preview=({options,confirm})=>{
    let selected=options.length===1?options[0].key:'';
    const choose=()=>{
      if(!active())return;
      const result=confirm(selected);
      if(result.error){$('#khResetNote').textContent=result.error;return}
      success(result.message);
    };
    KhPlate.page('重置团本进度',{bg:'gate',look:KhPlate.me(),cap:'本周重来',seal:'重置'},
      '<div class="khGift khReset"><div>当前角色　<b class="gold">'+esc(ch.name)+'</b></div>'+
      '<div id="khResetScope" role="group" aria-label="重置范围">'+
        options.map(o=>'<button type="button" class="plPic pl-dg-'+esc(o.key.split(':')[0])+'" data-reset-scope="'+esc(o.key)+'" aria-pressed="'+(o.key===selected)+'"><span>'+esc(o.label)+'</span></button>').join('')+'</div>'+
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
      KhPlate.page('兑换成功',{bg:'arch',look:added.cls+'|'+added.race+'|'+added.fac,cap:added.name,seal:'入列'},'<div class="khGift"><p>'+esc(result.message)+'</p></div>',[
        {t:result.priest?'去选牧师':result.rogue?'去选刺客':result.paladin?'去选骑士':result.hunter?'去选猎人':'去选战士',big:1,fn:()=>{
          const i=save.chars.indexOf(added);
          if(i<0||save!==SAVE||CH!==ch||G||khOtherSave()||KC.leaving)return;
          SEL=i;toTitle()
        }},
        {t:'返回设置',fn:back}
      ]);
      khPlateHero(added);
    }else if(result.options)preview(result);
    else success(result.message,result.dress);
  };
  KhPlate.page('兑换码',{bg:'scroll',look:KhPlate.me(),cap:'驿站赠礼',seal:'兑换'},
    '<div class="khGift"><label for="khGiftCode">领取角色　<b class="gold">'+esc(ch.name)+'</b></label>'+
    '<input id="khGiftCode" type="text" maxlength="128" aria-label="兑换码" placeholder="输入或粘贴兑换码" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" enterkeyhint="done">'+
    '<div id="khGiftNote" role="status">坐骑全角色共享，金币发给当前角色。团本重置需另行确认。</div></div>',
    [{t:'立即兑换',big:1,fn:submit},{t:'返回设置',fn:()=>{input.value='';input.blur();back()}}]);
  const input=$('#khGiftCode'),note=$('#khGiftNote');
  const active=()=>SCREEN==='pop'&&(scope?scope.isConnected&&$('#khResetScope')===scope:input.isConnected&&$('#khGiftCode')===input);
  input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();submit()}};
}
// 刚领到的坐骑画进纸页左边那幅画。
function khGiftRide(id){
  const cv=$('#pbody')?.querySelector?.('.plHero canvas'),c=cv?.getContext?.('2d');
  if(!c||typeof khMountPortrait!=='function')return;
  c.clearRect(0,0,cv.width,cv.height);
  khMountPortrait(c,id,cv.width/2,cv.height*.62,cv.width*(id==='jukun'?.98:.92),0,undefined);
}
function khKunRoute(ch){
  if(khMountOwned(ch,'jukun'))return '<section class="khKunMap"><div class="khKunHint">已收藏巨鲲，不再掉落碎片。<br>天倾墟内击败鲲鹏、共工并完成「北冥回响」可收集碎片，集齐 '+KH_KUN_COST+' 枚兑换。也可通过驿站赠礼获得。</div></section>';
  const ready=khKunReady(ch),wk=weekKey(Date.now());
  const progress=(week,id)=>week?.wk===wk&&week.done?.includes(id)?'本周已击杀':ready?'碎片已满':'周首杀 +1';
  const row=(id,name)=>'<tr><th scope="row">'+cvs('data-mob="'+id+'"',46,34)+name+'</th><td>'+progress(ch.raid,id)+'</td><td>'+progress(ch.khHeroWeek,id)+'</td></tr>';
  const have=Math.min(KH_KUN_COST,+ch.khKunScales||0);
  const scales='<span class="khKunScales" aria-hidden="true">'+Array.from({length:KH_KUN_COST},(_,i)=>'<svg viewBox="0 0 24 24" class="'+(i<have?'on':'')+'"><path d="M12 2C19 6 21 12 19 17Q16 22 12 22Q8 22 5 17C3 12 5 6 12 2Z"/><path d="M12 5V20M8 10Q12 13 16 10M7 15Q12 18 17 15"/></svg>').join('')+'</span>';
  return '<section class="khKunMap"><div class="khKunRow"><b class="q5">巨鲲碎片　'+esc(ch.khKunScales||0)+' / '+KH_KUN_COST+'</b>'+scales+'天倾墟 · 十人</div>'+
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
  popup('巨鲲 · 北冥回响',khPlateBeside(khPlateFig('clouds',cvs('id="khKunPic"',300,170),'鲲入北冥'),khKunRoute(ch)+'<div id="khTradeNote" role="status">'+
    (ready?'为「'+esc(ch.name)+'」消耗 '+KH_KUN_COST+' 枚巨鲲碎片，兑换后自动骑乘。':'')+'</div>','khKunPage'),btn);
  const cv=$('#khKunPic');
  if(cv?.getContext&&typeof khMountPortrait==='function')khMountPortrait(cv.getContext('2d'),'jukun',cv.width/2,cv.height*.5,cv.width*.97,1)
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
      (raid?'<br>已打倒 '+beat+' 次，'+(beat<KH_MOUNT_PITY?'满 '+KH_MOUNT_PITY+' 次没出，':'')+'下次必给':'')+
      (id==='wolf'?'<br>野外精英累计击倒 <b class="gold">'+Math.min(KH_WOLF_PITY,khEliteTotal(CH))+' / '+KH_WOLF_PITY+'</b>，满了必给':'')+'</span>';
    if(owned)info='<span>'+esc(meta.source||M.source)+(meta.time?'　'+new Date(meta.time).toLocaleDateString('zh-CN'):'')+'</span>';
    else if(id==='horse')info='<span>驿站来信 · '+(CH.lv>=8?'「好马认主，把缰绳交给你了。」':'升到 8 级，来这里领取第一匹马。')+'</span>';
    else if(id==='deer')info='<span>踏遍四野 · '+ZONE_LIST.map(k=>(CH.khTrail?.[k]?'✓':'○')+ZONES[k].n).join('　')+'</span>';
    const kun=id==='jukun',ready=kun&&khKunReady(CH);
    if(kun&&!owned)info='<span class="khTide">巨鲲碎片　'+esc(CH.khKunScales||0)+' / '+KH_KUN_COST+
      '<br>天倾墟 · 鲲鹏、共工周首杀</span>';
    const state=active===id?'骑乘中':owned?'已收藏':ready?'可兑换':khMountClaimable(CH,id)?'待领取':'未获得';
    const gift=KH_STABLE_GIFTS[id];
    const hint=gift&&!owned&&!SAVE[gift.flag]?'赠礼请到主城「设置 → 兑换码」领取。':'打怪必须下马，打完自动骑回去。竞技场禁骑。'+(typeof navigator!=='undefined'&&navigator.maxTouchPoints?'':'按 V 或')+'点摇杆左侧的马蹄切换。';
    const body='<div class="khHorse" style="width:'+w+'px">'+
      '<div class="khHerd">'+cells+'</div>'+
      '<div class="khSaddle'+(kun?' khKunArt':'')+'"><div class="khHorseTitle"><b style="color:'+QCOL[M.q]+'">'+M.n+(kun?'<em>神话</em>':'')+'</b><small>'+state+'</small></div>'+
      '<canvas id="khHorseCanvas" width="482" height="268"></canvas><div class="khBridle">'+M.d+'</div>'+info+'</div></div>'+
      '<div class="khHorseNote" style="width:'+w+'px">野外 +60%，被打中时恢复原速。副本里全队一起上马，+35%。<br>'+hint+'</div>';
    const btn=[];
    const canClaim=khMountClaimable(CH,id);
    const equip=()=>{
      if(!khSaveRide(G,id,canClaim))return;
      if(canClaim)khChime('talent');
      draw()
    };
    const locked=G?.kind==='arena'||!!G&&khMountHalt(G)==='交战';
    if(kun&&!owned)btn.push({t:ready&&!khTownBusy(G)?'碎片兑换':'碎片来源',big:ready&&!khTownBusy(G),fn:()=>khKunDialog(draw)});
    if((owned||canClaim)&&!locked)btn.push({t:canClaim?'领取并骑乘':active===id?'下马':'骑乘',big:1,fn:equip});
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
/* 兑换码写在纸上：一道墨线，字落在线上 */
.khGift{display:grid;gap:9px;color:var(--kt-ink);font:600 14.5px/1.6 var(--serif)}
.khGift p{margin:0}
.khGift input{width:100%;box-sizing:border-box;height:40px;padding:6px 4px 2px;border:0;border-bottom:2px solid #7a4e28;border-radius:0;background:linear-gradient(transparent 60%,#c98a3a2e);color:#5b1a10;text-align:left;letter-spacing:.5px;font:600 17px ui-monospace,monospace;user-select:text;-webkit-user-select:text;-webkit-touch-callout:default}
.khGift input::placeholder{color:#8d6f48;font:600 15px var(--serif);letter-spacing:1px}
.khGift input:focus{outline:0;border-bottom-color:#b0301e;background:linear-gradient(transparent 50%,#c98a3a47)}
.khGift.khReset{gap:7px;font-size:13.5px;line-height:1.5}
#khResetNote:empty{display:none}
#khResetScope{display:grid;gap:6px;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr))}
#khResetScope button{position:relative;touch-action:pan-x pan-y;min-height:44px;padding:0;overflow:hidden;border:1px solid #6b431f;border-radius:4px;background-color:#4a3320;background-position:50% 30%;background-size:cover;color:#fff0cc;font:600 13px/1.3 var(--serif);text-shadow:0 1px 3px #000,0 0 2px #000}
#khResetScope button span{display:grid;place-items:center;min-height:44px;padding:3px 6px;background:linear-gradient(90deg,#120a0666,#120a06a8 50%,#120a0666)}
#khResetScope button[data-reset-scope="all"]:nth-child(odd),#khResetScope button:only-child{grid-column:1/-1}
#khResetScope button[aria-pressed=true]{border-color:#ffd27c;box-shadow:0 0 0 2px #b0301e}
#khResetScope button[aria-pressed=true]::after{content:'✓';position:absolute;right:4px;top:3px;width:17px;height:17px;border-radius:50%;background:#b0301e;color:#fff0cc;font:700 12px/17px var(--serif);text-align:center;text-shadow:none}
.khGift [role=status]{font-size:13px;line-height:1.55;color:var(--kt-soft)}
#khResetNote{color:#b0301e}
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
.pop:has(.khKunPage){max-width:700px}
.khKunPage{--pic:216px}
.khKunPage>.ktPic{background-position:50% 0;background-size:130%}
.khKunPage .plOn{align-items:center;padding:34px 0 0;overflow:hidden}
.khKunPage .plOn canvas{flex:none;margin:0 -50px;transform:rotate(-9deg);filter:drop-shadow(0 14px 12px #060d1ab0)}
.khKunMap{color:#d9c9a6;line-height:1.5;font-size:13px;text-align:left}
.khKunRow{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:0 2px 5px}
.khKunRow b{font:700 16px var(--serif)}
.khKunScales{display:flex;gap:2px;margin-right:auto}
.khKunScales svg{width:20px;height:20px;fill:#1a2422;stroke:#4e6c68;stroke-width:1.4}
.khKunScales .on{fill:#3fa79b;stroke:#b6f7ea;filter:drop-shadow(0 0 4px #64e3d2aa)}
.khKunWeek{width:100%;border-collapse:collapse;text-align:center;border:1px solid #7a5c38;background:var(--kt-silk)}
.khKunWeek :is(td,th){padding:2px 8px;border-bottom:1px solid #5b452c80}
.khKunWeek thead th{padding:4px 8px;font:600 13px var(--serif);color:#c9ad79}
.khKunWeek tbody th{font:600 15px var(--serif);color:#f3dcae;white-space:nowrap}
.khKunWeek th canvas{vertical-align:middle;margin-right:7px}
.khKunWeek tr>:first-child{text-align:left}
.khKunWeek td{color:#b1cfbb}
.khKunHint{margin:8px 0 6px;padding:7px 10px;border-radius:3px;background:linear-gradient(90deg,#17475288,#17475222);border-left:2px solid #81bcb3;color:#e1dac1}
.khKunHint b{color:#92e3d8}
#khTradeNote{font-size:13px;color:#edd094;margin-top:6px}
.khKunRow b,.khKunRow{white-space:nowrap}
@container (max-width:580px){.khKunPage{--pic:176px}.khKunRow{font-size:12px;gap:7px}.khKunRow b{font-size:15px}.khKunScales svg{width:16px;height:16px}}
#khTradeNote:empty{display:none}
.pop:has(.khHorse) #pbtns:has(button:nth-child(4)) button{padding:8px 11px;letter-spacing:1px;font-size:14px}
</style>`);

