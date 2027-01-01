// 只在存档页预览、比较和替换。战斗中接到其他设备的新进度只提示，不换角色。
function kcReset(){
  KC.review=null;
  $('#kcSecret').hidden=true;$('#kcCode').value='';$('#kcInput').value='';
  $('#kcReview').hidden=true;$('#kcGrid').hidden=false;
  if(KC.active&&KC.pending&&!KC.busy)kcQueue();
}
function kcTab(temp){
  kcReset();
  $('#kcCloudTab').setAttribute('aria-pressed',String(!temp));
  $('#kcTempTab').setAttribute('aria-pressed',String(temp));
  $('#kcPanel').hidden=temp;$('#kcTemp').hidden=!temp;
  $('#khPing').hidden=!temp;khVaultNotice('');
}
function kcRender(){
  if(typeof document==='undefined'||!document.querySelector||!$('#kcState'))return;
  const status=KC.notice||(khDiskFailed?'手机存不下了，请导出备份':'本机存档');
  const badge=$('#kcBadge');
  badge.textContent=khDiskFailed?'本机未保存':KC.block?'查看云端进度':KC.mode==='ok'?'云端已同步':KC.mode==='warn'?'仅本机 · 查看详情':!KC.meta?'云存档':'同步中…';
  badge.dataset.state=$('#kcState').dataset.state=khDiskFailed?'warn':KC.mode;
  $('#kcState').textContent=status;
  if($('#kcMenu'))$('#kcMenu').textContent=status+' · 请保存好云存档码';
  if(SCREEN!=='transfer'||khWorking)return;
  const c=SAVE.chars[khLastSlot()];
  $('#kcHero').textContent=c?khHeroLine(c)+' · 共 '+SAVE.chars.length+' 人':'本机还没有角色';
  $('#kcUpgrade').hidden=!KC.upgrade;
  $('#kcCompare').hidden=!KC.block||!KC.meta;
  $('#kcNow').hidden=KC.block;
  $('#kcNow').disabled=!KC.active||!c||!!KC.review;
  $('#kcLink').disabled=!KC.active;
  $('#kcReveal').disabled=!KC.meta;
  $('#kcReveal').hidden=!$('#kcSecret').hidden;
  $('#kcHint').textContent=!KC.meta?'已有云档可在右侧绑定。':KC.meta.base?'请私下保存，凭码可读写全部角色。':'等到显示「已同步」后再换设备。';
  $('#kcTabs').hidden=!!KC.review;
  $('.kh-local').hidden=!!KC.review;
  $('.kc-line').hidden=!!KC.review;
}
// 不走 popup() 的一页纸小窗，返回整块 HTML。按钮自己接，第一颗是朱漆的，只有一颗时用木牌。
function khPlateBox(title,p,html,btns){
  return '<div class="ktBox">'+KhPlate.pic(p)+KhPlate.seal(p.seal)+'<div class="ktTitle">'+esc(title)+'</div><div class="ktBody scroll"><div class="note">'+html+'</div></div><div class="ktRow">'+
    btns.map((t,i)=>'<button type="button" class="'+(!i&&btns.length>1?'ktRed':'ktPlank')+'">'+esc(t)+'</button>').join('')+'</div></div>';
}
// 盖在当前界面上，不换页。放进 #ui 里，竖拿手机时跟着游戏一起转。
function kcCover(id,content){
  if(!document.body||!document.createElement)return;
  const cover=document.createElement('div');
  cover.id=id;cover.className='kc-cover';
  cover.setAttribute('role','dialog');cover.setAttribute('aria-modal','true');
  cover.innerHTML=content;
  (document.getElementById?.('ui')||document.body).appendChild(cover);return cover;
}
function kcPrompt(){
  if(!KC.prompt||document.hidden||kcScene()||KH_AUTO_BUSY||khWorking||KC.review||KC.checking||KC.leaving||
     document.getElementById?.('kh-cloud-conflict'))return;
  const old=KC.upgrade&&!KC.block;
  if(!old&&!KC.block){KC.prompt=false;return}
  const el=kcCover('kh-cloud-conflict',old?
    khPlateBox('这一页是旧版',{bg:'mirror',cap:'换上新版',seal:'新版'},'另一台设备用新版存过进度，这一页读不了，云同步已暂停。接着玩的进度只留在这台设备。',['换上新版','先接着玩']):
    khPlateBox('云存档需要核对',{bg:'mirror',cap:'两处进度',seal:'核对'},'同步已暂停。云端可能保留了旧进度，请核对角色和装备后再选。',['比较进度','先接着玩']));
  if(!el)return;
  KC.prompt=false;
  const [main,stay]=el.querySelectorAll('button');
  main.onclick=()=>{
    if(old){
      el.remove();
      if(!kcRenew())toast('本机进度没存上，请先重新保存或导出备份');
      return;
    }
    if(khTownField(G))Capital.vault();else khPortalOpen();
    if(SCREEN!=='transfer')return;
    el.remove();kcCompare();
  };
  stay.onclick=()=>el.remove();
}
// 刚换页 0.14 秒内的点击会被挡掉，不能替玩家去点「对比进度」，直接开始核对。
function kcCompare(){return khVaultRun('正在核对两端进度…',()=>kcPreview(KC.meta.code))}
// 重开前先把眼前的进度写进本机，写不进就留在这一页。
function kcRenew(){
  if(khOtherSave()||khWorking||KH_AUTO_BUSY||CH&&!saveGame()||khDiskFailed)return false;
  khOfflineCheck(true);location.reload();return true;
}
async function kcBeforeResume(resume,wait=3000){
  if(!KC.active||!KC.meta||KC.block||KC.review||khWorking){kcPrompt();resume();return}
  // 锁屏、亮屏可能在同一轮请求中再次发生。只恢复最后一次要求的页面。
  KC.onResume=resume;
  if(KC.checking)return;
  KC.checking=true;
  const el=kcCover('kh-cloud-check','<div class="ktFrame kcWait">正在看另一台有没有新进度…</div>');
  let timer;
  try{
    const check=async()=>{
      if(KC.busy)await KC.busy;
      if(!KC.leaving&&!document.hidden)await khCloudSync(false,true);
    };
    await Promise.race([check(),new Promise(resolve=>{timer=setTimeout(resolve,wait)})]);
    // 远端已核对、备份写入中时，等安装提交或回滚后再解锁，避免结算和导入互相覆盖。
    if(KC.applying&&KC.busy)await KC.busy;
  }finally{
    clearTimeout(timer);el?.remove();KC.checking=false;
    const next=KC.onResume;KC.onResume=null;
    if(!KC.leaving&&!khOtherSave()){next();kcPrompt()}
  }
}
function kcProfile(s,stamp,baseline,changed){
  if(!s?.chars?.length)return '暂无角色';
  const names={lv:' 级',gold:' 金币',il:' 装等',bosses:' 个首领',items:' 件收藏',score:' 秘境分',stone:' 层镇石',week:' 个本周首领',shards:' 晨星碎片'};
  const lines=s.chars.map(c=>khHeroLine(c)+' · '+(c.gold||0)+' 金');
  if(baseline){
    const mark=kcMark(s),deltas=[];
    for(const [i,m] of mark.entries()){
      const prev=baseline.find(x=>x.id===m.id);
      if(!prev){deltas.push('新增角色 '+s.chars[i].name);continue}
      const diff=[];
      for(const [k,label] of Object.entries(names)){
        const n=Math.round((m[k]-prev[k])*10)/10;
        if(n)diff.push((n>0?'+':'')+n+label);
      }
      if(diff.length)deltas.push(s.chars[i].name+'　'+diff.join('、'));
    }
    const gone=baseline.filter(p=>!mark.some(m=>m.id===p.id)).length;
    if(gone)deltas.push('少了 '+gone+' 名角色');
    lines.push('比上次同步',...deltas.length?deltas:[changed?'装备或其他角色进度有变化':'没有新进度']);
  }
  return khStamp(stamp)+'\n'+lines.join('\n');
}
async function kcPreview(code,idx=0){
  if(KC.busy)await KC.busy;
  kcValid();
  const keys=await kcKeys(code),list=await kcList(keys);
  if(!list.heads.length)throw Error('未找到这份云档，请核对云存档码及原设备同步状态');
  const same=KC.meta?.code===code;
  // 保持云端写入序号倒序。上次同步的快照也可能是最新一份。
  const i=idx%list.heads.length,row=list.heads[i],save=await kcRead(keys,row);
  kcValid();
  if(SCREEN!=='transfer')return;
  const multi=list.heads.length>1;
  const base=same&&!khBadEconomy.has(SAVE)&&KC.meta?.mark,raw=kcCurrent();
  const current=base&&await kcStateOf(SAVE),rescue=current&&kcRescueConflict(current);
  const here=base&&kcChanged(current,KC.meta),there=base&&kcChanged(await kcStateOf(save),KC.meta);
  const previous=same&&row.id<KC.meta.base,confirmed=same&&row.id===KC.meta.base;
  const recommend=base&&!rescue&&kcContinues(list,KC.meta.base)&&!!here!==!!there;
  KC.review={code,keys,list,row,save,i,same,raw};
  $('#kcInput').value='';$('#kcCode').value='';$('#kcSecret').hidden=true;
  $('#kcGrid').hidden=true;$('#kcReview').hidden=false;
  $('#kcHere').textContent=kcProfile(SAVE,SAVE.t||KC.meta?.at,base,here);
  $('#kcThere').textContent=kcProfile(save,row.stamp,base,there);
  $('#kcHereTitle').textContent='本机进度'+(recommend&&here?' · 推荐':'');
  $('#kcWhich').textContent='云端进度'+(multi?' '+(i+1)+' / '+list.heads.length:'')+
    (previous?' · 较早上传':confirmed?' · 上次同步':recommend&&there?' · 推荐':'');
  $('#kcLocal').classList.toggle('kh-relic',!!(recommend&&here));
  $('#kcUse').classList.toggle('kh-relic',!same&&!multi&&!SAVE.chars.length||!!(recommend&&there));
  $('#kcWarning').textContent=(rescue?'本机曾未能保存，重开后又有新操作。请核对两端进度再选择。':'')+
    (previous?'这份云档早于本机上次同步，恢复后可能丢失后续进度。':
    multi?'云端有多份进度，请逐份核对。选择后各设备沿用所选进度。':
    same&&!confirmed&&!kcContinues(list,KC.meta.base)?'无法确认哪份进度更新，请仔细核对。':'')+
    (SAVE.chars.length?'使用云端会替换本机全部角色，先自动保留本机备份。':'')+
    (!same&&!multi?'确认后自动同步，原云档不会被覆盖。':'');
  $('#kcNext').hidden=!multi;
  $('#kcLocal').hidden=!same||!SAVE.chars.length||khBadEconomy.has(SAVE);
  $('#kcUse').textContent=previous?'恢复较早云档':same?'使用云端':SAVE.chars.length?'替换并绑定':'确认绑定';
  khVaultNotice('');$('.kh-vault').scrollTop=0;
}
async function kcChoose(local){
  const d=KC.review;if(!d||local&&!d.same)return;
  if(local&&khBadEconomy.has(SAVE))throw Error('本机交易或物品记录异常，请先导出备份，再恢复正常存档');
  const save=local?JSON.parse(d.raw):d.save;
  const state=await kcStateOf(save);
  const latest=await kcList(d.keys);
  kcValid();
  if(d.raw!==kcCurrent()||latest.key!==d.list.key){
    kcReset();throw Error('进度刚刚有变化，请重新预览');
  }
  let meta=d.same?KC.meta:kcNew(d.code);
  if(local||latest.heads.length>1){
    // 保留所有分支，追加一次显式选择。目标可能是新绑定的另一个云档。
    for(const row of latest.heads){
      if(!local&&row.id===d.row.id)continue;
      const archive=row.id===d.row.id?d.save:await kcRead(d.keys,row);
      await khArchivePut('cloud:'+row.id+':'+row.op,archive);
    }
    const op=kcRandom(),parents=kcParents(latest),pack=await khPackSave(save);
    const data=KC_TAG+await khSealSave(JSON.stringify({op,parents,pack}),d.keys);
    if(data.length>600000)throw Error('存档过大，请先导出本地文件');
    kcValid();
    const again=await kcList(d.keys);
    kcValid();
    if(again.key!==latest.key||d.raw!==kcCurrent()||KC.review!==d){kcReset();throw Error('云端刚刚更新，请重新预览')}
    await kcRpc('cs_put',{p_code:d.keys.addr,p_dev:meta.dev,p_data:data,p_meta:{game:'kh05',ver:khVer(),op,parents,t:Date.now(),sz:data.length}});
    const after=await kcList(d.keys);
    kcValid();
    if(after.heads.length!==1||after.heads[0].op!==op){
      kcReset();throw Error('云端同时发生变化，已保留本机，请重新预览');
    }
    meta={...meta,base:after.heads[0].id};
  }else meta={...meta,base:d.row.id};
  const stale=local&&khDiskFailed&&khDiskRaw?await kcSig(JSON.parse(khDiskRaw)):null;
  meta={...meta,...state,at:Date.now(),sending:null,stale};
  if(!local)return kcApply(save,meta);
  KC.liveRescue=stale?state.sig:null;
  KC.putAt=Date.now();kcSave(meta);kcReset();kcClean();khVaultNotice('已同步本机进度。原云档可在「本地备份」中找回，保留 7 天。');
}
function kcInit(){
  const bind=(id,fn)=>{$('#'+id).onclick=fn};
  bind('kcBadge',khPortalOpen);
  bind('kcUpgrade',()=>{if(!kcRenew())khVaultNotice('请先保存或导出本机进度。',true)});
  bind('kcCloudTab',()=>kcTab(false));bind('kcTempTab',()=>kcTab(true));
  bind('kcReveal',()=>{
    if(!KC.meta)return;
    $('#kcSecret').hidden=false;$('#kcCode').value=kcFormat(KC.meta.code);kcRender();
  });
  bind('kcCopy',async()=>{
    const input=$('#kcCode');
    try{await navigator.clipboard.writeText(input.value);khVaultNotice('已复制，请只在自己的设备输入。')}
    catch{input.focus();input.select();khVaultNotice('请长按复制云存档码。')}
  });
  bind('kcNow',async()=>{
    khVaultNotice('');
    if(KC.busy)await KC.busy;
    if(!KC.block)await khCloudSync();
  });
  bind('kcLink',()=>khVaultRun('正在读取云档…',()=>kcPreview(kcParse($('#kcInput').value))));
  $('#kcInput').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('#kcLink').click()}};
  bind('kcCompare',kcCompare);
  bind('kcNext',()=>khVaultRun('正在读取另一份云档…',()=>kcPreview(KC.review.code,KC.review.i+1)));
  bind('kcUse',()=>khVaultRun('正在保护本机进度…',()=>kcChoose(false)));
  bind('kcLocal',()=>khVaultRun('正在确认云端版本…',()=>kcChoose(true)));
  bind('kcCancel',()=>{kcReset();kcRender();khVaultNotice('本机存档保持不变。')});
  if(!globalThis.crypto?.subtle||location.protocol!=='https:'){
    kcMessage('仅本机 · 请使用 HTTPS 游戏链接','warn');kcRender();return;
  }
  KC.source=localStorage.getItem(KC_META);
  if(KC.source){
    const m=JSON.parse(KC.source);
    if(kcParse(m.code)!==m.code||!/^d[A-HJ-NP-Z2-9]{10}$/.test(m.dev)||!Number.isSafeInteger(m.base)||m.base<0)
      throw Error('同步信息异常');
    KC.meta=m;
  }
  // 仅给升级前已有的 05 本机角色留一份不轮换的原始备份，不写主档或旧版存储区。
  if(!KC.meta&&khDiskRaw&&SAVE.chars.length){
    khOriginal(KC_ORIG,khDiskRaw).catch(()=>{});
  }
  KC.active=true;
  // 保留云端预览和取回。未核对通过的本机副本不能在首页或切后台时上传。
  if(khBadEconomy.has(SAVE)){
    KC.block=true;kcMessage('本机交易或物品记录异常，已暂停同步','warn');kcRender();return;
  }
  const wake=()=>{
    kcPrompt();
    if(document.hidden||KC.checking||KC.leaving||KC.block||KC.review||khWorking||!KC.meta)return;
    kcQueue(50,true);
  };
  const flush=()=>{if(KC.meta)khCloudSync(true)};
  window.addEventListener('online',wake);
  window.addEventListener('pageshow',e=>{if(e.persisted)wake()});
  window.addEventListener('pagehide',flush);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)flush();else wake()});
  window.addEventListener('storage',e=>{
    if(e.key===KC_META&&e.newValue!==KC.source&&!KC.leaving){
      KC.active=false;clearTimeout(KC.timer);
      kcMessage('同步信息已在另一页更新，请刷新','warn');kcRender();
    }
  });
  setInterval(()=>{if(!document.hidden){kcPrompt();if(!KC.busy&&KC.meta&&!KC.delay)khCloudSync(false,true)}},20000);
  // 已绑定用户先在首页核对一次。网络慢时仍能进入离线模式，写入前会重新检查。
  if(KC.meta?.base&&SAVE.chars.length){
    const buttons=[$('#khGo'),$('#khSelect')];
    const label=buttons[0].textContent;
    for(const b of buttons)b.disabled=true;
    buttons[0].textContent='正在核对云存档…';
    const start=()=>{
      for(const b of buttons)b.disabled=false;
      if(buttons[0].textContent==='正在核对云存档…')buttons[0].textContent=label;
    };
    const timer=setTimeout(start,6000);
    Promise.resolve(khCloudSync()).finally(()=>{clearTimeout(timer);if(!KC.leaving)start()});
  }else khCloudSync();
}
