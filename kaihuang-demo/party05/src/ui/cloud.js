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
  const status=khDiskFailed?'本机保存失败，请先重新保存':KC.notice||'本机存档';
  const badge=$('#kcBadge');
  badge.textContent=khDiskFailed?'本机未保存':KC.block?'查看云端进度':KC.mode==='ok'?'云端已同步':KC.mode==='warn'?'仅本机 · 查看详情':!KC.meta?'云存档':'同步中…';
  badge.dataset.state=$('#kcState').dataset.state=khDiskFailed?'warn':KC.mode;
  $('#kcState').textContent=status;
  if($('#kcMenu'))$('#kcMenu').textContent=status+' · 请保存好云存档码';
  if(SCREEN!=='transfer'||khWorking)return;
  const c=SAVE.chars[khLastSlot()];
  $('#kcHero').textContent=c?khHeroLine(c)+' · 共 '+SAVE.chars.length+' 人':'本机还没有角色';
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
function kcProfile(s){
  if(!s?.chars?.length)return '暂无角色';
  return khStamp(s.t)+'\n'+s.chars.map(c=>khHeroLine(c)+' · '+(c.gold||0)+' 金').join('\n');
}
async function kcPreview(code,idx=0){
  if(KC.busy)await KC.busy;
  kcValid();
  const keys=await kcKeys(code),list=await kcList(keys);
  if(!list.heads.length)throw Error('未找到这份云档，请核对云存档码及原设备同步状态');
  const same=KC.meta?.code===code;
  if(same)list.heads.sort((a,b)=>Number(a.id===KC.meta.base)-Number(b.id===KC.meta.base));
  const i=idx%list.heads.length,row=list.heads[i],save=await kcRead(keys,row);
  kcValid();
  if(SCREEN!=='transfer')return;
  const multi=list.heads.length>1;
  KC.review={code,keys,list,row,save,i,same,raw:khDiskRaw};
  $('#kcInput').value='';$('#kcCode').value='';$('#kcSecret').hidden=true;
  $('#kcGrid').hidden=true;$('#kcReview').hidden=false;
  $('#kcHere').textContent=kcProfile(SAVE);$('#kcThere').textContent=kcProfile(save);
  $('#kcWhich').textContent='云端进度'+(multi?' '+(i+1)+' / '+list.heads.length:'');
  $('#kcWarning').textContent=(SAVE.chars.length?'使用云端会替换本机全部角色，先自动保留本机备份。':'')+
    (multi?'存在并行进度，所选版本将同步到两端。':same?'选择后两端沿用同一份进度。':'确认后自动同步，原云档不会被覆盖。');
  $('#kcNext').hidden=!multi;
  $('#kcLocal').hidden=!same||!SAVE.chars.length;
  $('#kcUse').textContent=same?'使用云端':SAVE.chars.length?'替换并绑定':'确认绑定';
  khVaultNotice('');$('.kh-vault').scrollTop=0;
}
async function kcChoose(local){
  const d=KC.review;if(!d||local&&!d.same)return;
  const save=local?JSON.parse(d.raw):d.save;
  const sig=await kcSig(save);
  const latest=await kcList(d.keys);
  kcValid();
  if(d.raw!==khDiskRaw||latest.key!==d.list.key){
    kcReset();throw Error('进度刚刚有变化，请重新预览');
  }
  let meta=d.same?KC.meta:kcNew(d.code);
  if(local||latest.heads.length>1){
    // 保留所有分支，追加一次显式选择。目标可能是新绑定的另一个云档。
    const op=kcRandom(),parents=latest.ids,pack=await khPackSave(save);
    const data=KC_TAG+await khSealSave(JSON.stringify({op,parents,pack}),d.keys);
    if(data.length>600000)throw Error('存档过大，请先导出本地文件');
    kcValid();
    const again=await kcList(d.keys);
    kcValid();
    if(again.key!==latest.key){kcReset();throw Error('云端刚刚更新，请重新预览')}
    await kcRpc('cs_put',{p_code:d.keys.addr,p_dev:meta.dev,p_data:data,p_meta:{game:'kh05',op,parents,t:Date.now(),sz:data.length}});
    const after=await kcList(d.keys);
    kcValid();
    if(after.heads.length!==1||after.heads[0].op!==op){
      kcReset();throw Error('云端同时发生变化，已保留本机，请重新预览');
    }
    meta={...meta,base:after.heads[0].id};
  }else meta={...meta,base:d.row.id};
  meta={...meta,sig,at:Date.now(),sending:null};
  if(!local){kcApply(save,meta);return}
  kcSave(meta);kcReset();kcClean();khVaultNotice('已保留本机进度并同步到云端。');
}
function kcInit(){
  const bind=(id,fn)=>{$('#'+id).onclick=fn};
  bind('kcBadge',khPortalOpen);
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
  bind('kcCompare',()=>khVaultRun('正在核对两端进度…',()=>kcPreview(KC.meta.code)));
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
    try{if(!localStorage.getItem(KC_ORIG))localStorage.setItem(KC_ORIG,khDiskRaw)}catch{}
  }
  KC.active=true;
  const wake=()=>{
    if(document.hidden||KC.leaving||KC.block||KC.review||khWorking||!KC.meta)return;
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
  setInterval(()=>{if(!KC.timer&&!KC.busy&&KC.meta&&!document.hidden)khCloudSync()},20000);
  // 已绑定用户先在首页核对一次。网络慢时仍能进入离线模式，写入前会重新检查。
  if(KC.meta?.base&&SAVE.chars.length){
    const buttons=[$('#khGo'),$('#khSelect')];
    for(const b of buttons)b.disabled=true;
    const start=()=>{for(const b of buttons)b.disabled=false};
    const timer=setTimeout(start,4000);
    Promise.resolve(khCloudSync()).finally(()=>{clearTimeout(timer);if(!KC.leaving)start()});
  }else khCloudSync();
}
