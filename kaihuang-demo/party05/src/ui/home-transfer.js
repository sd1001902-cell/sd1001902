// 状态和密钥只留在换机窗口的内存中。确认导入前，绝不调用 saveGame 或替换 SAVE。
let khDraft=null,khOffering=null,khWorking=false;
function khStamp(t){
  if(!t)return '时间未知';
  const d=new Date(t),p=n=>String(n).padStart(2,'0');
  return d.getFullYear()+'/'+p(d.getMonth()+1)+'/'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes());
}
function khLastSlot(){
  if(SAVE.chars[SAVE.cur])return SAVE.cur;
  let i=0;
  SAVE.chars.forEach((c,j)=>{if((c.last||0)>(SAVE.chars[i].last||0))i=j});
  return i;
}
function khHeroLine(c){return c.name+'　'+c.lv+' 级 '+clsN(c.cls,c.fac)}
function khPortalHome(){
  kcReset();khDraft=khOffering=null;
  const c=SAVE.chars[khLastSlot()];
  $('#khGo').textContent=c?'继续游戏':'开始游戏';
  $('#khWho').textContent=c?khHeroLine(c):'';
  $('#khSelect').hidden=!c;
  $('#khOutput').value='';$('#khInput').value='';
  const tip=$('#khAddHome');
  if(tip&&typeof navigator!=='undefined'){
    const ua=navigator.userAgent||'';
    tip.hidden=!!navigator.standalone||!(/iPhone|iPad|iPod/.test(ua)||/Macintosh/.test(ua)&&navigator.maxTouchPoints>1)||!/Safari/.test(ua)||/CriOS|FxiOS|EdgiOS/.test(ua);
  }
  uiShow('home');
}
function khVaultNotice(msg,bad=false){
  const node=$('#khStatus');
  node.textContent=msg||'';
  node.classList.toggle('kh-alert',bad);
}
function khVaultPage(id,msg){
  for(const key of ['Actions','Review','Offer'])$('#kh'+key).hidden=key!==id;
  $('#khPing').hidden=id!=='Actions'||$('#kcTemp').hidden;
  if(id!=='Review')khDraft=null;
  $('#khArchivesList').hidden=true;
  if(id!=='Offer'){khOffering=null;$('#khOutput').value=''}
  if(id!=='Actions')$('#khInput').value='';
  $('#khInput').blur?.();
  khVaultNotice(msg);
  $('.kh-vault').scrollTop=0;
}
async function khArchiveMenu(){
  // 换档后不能把上个存档的角色并进来。末位删除前的整档走原有预览、二次确认与替换前备份。
  const list=$('#khArchivesList'),rows=(await khArchiveList()).filter(r=>
    !r.k.startsWith('deleted:')||khLastArchive(r.k)&&!khRestoreMatches(r));
  $('#khArchives').hidden=!rows.length;
  if(!list.replaceChildren)return;
  list.replaceChildren();
  for(const {k,t} of rows){
    const button=document.createElement('button');
    const title=khLastArchive(k)?'末位角色删除前 · 整档 · 保留 7 天':
      k.startsWith('cloud:')?'原云档 · 保留 7 天':k.startsWith('manual:')?'替换前':
      k.startsWith('auto:')?'自动接档前':k===KC_ORIG?'启用云存档前':k.endsWith('_before14')?'装备升级前':'旧备份';
    button.textContent=title+'　'+khStamp(t);
    button.onclick=()=>khVaultRun('正在读取备份…',async()=>{
      khPreviewSave(await khArchiveRead(k),title);
      if(khLastArchive(k)&&khDraft)$('#khWarnings').textContent='只能恢复删除前的完整存档，角色不会合并。'+$('#khWarnings').textContent;
    });
    list.appendChild(button);
  }
}
function khVaultRefresh(){
  khArchiveMenu().catch(()=>khVaultNotice('暂时无法打开备份库，请稍后再试。',true));
  const c=SAVE.chars[khLastSlot()];
  $('#khHere').textContent=c?khHeroLine(c)+'　等 '+SAVE.chars.length+' 人\n'+khStamp(SAVE.t):'本机暂无角色';
  $('#khSend').disabled=$('#khExport').disabled=!c;
  let prev=false;
  try{prev=!!localStorage.getItem(KH_PRIOR)}catch(e){}
  $('#khUndo').hidden=!prev;
  try{
    const saved=localStorage.getItem(KC_MANUAL);
    $('#kcReturn').hidden=!saved||saved===localStorage.getItem(KH_PRIOR);
    $('#kcOrigin').hidden=!localStorage.getItem(KC_ORIG);
  }catch{}
}
function khPortalOpen(){
  if(khWorking||G||KH_AUTO_BUSY||khOtherSave())return;
  if(!CH&&khDiskFailed)khWriteDisk();
  if(CH){
    if(!saveGame()&&khOtherSave())return;
    CH=null;
  }
  $('#khInput').value='';
  kcReset();kcTab(false);khVaultRefresh();khVaultPage('Actions');uiShow('transfer');kcRender();khPackLook();
}
function khProfile(s){
  if(!s.chars.length)return '暂无角色';
  return khStamp(s.t)+'\n'+s.chars.map(khHeroLine).join('\n');
}
function khPreviewSave(save,kind,keys,packet){
  khCheckImport(save,true);
  if(khOtherSave())return;
  khDraft={save,keys,packet,local:khSerialize(SAVE)};
  $('#khReviewTitle').textContent=kind+' · '+save.chars.length+' 个角色';
  $('#khLocalDetail').textContent=khProfile(SAVE);
  $('#khIncoming').textContent=khProfile(save);
  const older=SAVE.chars.length&&SAVE.t>save.t;
  $('#khWarnings').textContent=(older?'注意，导入的存档较旧。':'')+(SAVE.chars.length?'将替换全部角色和公会，自动保留当前存档供恢复。':'将导入全部角色、装备和公会进度。');
  if(KC.meta)$('#khWarnings').textContent+=' 导入后将使用新的云存档码，原云档仍可用旧码取回。';
  $('#khAccept').textContent=SAVE.chars.length?'确认替换':'确认导入';
  khVaultPage('Review',keys?'确认后会请求删除中转存档。取消可保留换机码。':'只导入自己的备份文件。');
}
async function khVaultRun(msg,fn){
  if(khWorking||SCREEN!=='transfer')return;
  khWorking=true;khVaultNotice(msg);
  const btns=Array.from($$('#s-transfer button')).filter(b=>!b.disabled);
  for(const b of btns)b.disabled=true;
  $('#khInput').readOnly=true;
  try{await fn()}
  catch(e){
    khVaultNotice(/[\u3400-\u9fff]/.test(e?.message||'')?e.message:'操作未完成，请重试或更换浏览器',true);
  }finally{
    khWorking=false;$('#khInput').readOnly=false;
    for(const b of btns)b.disabled=false;
    khVaultRefresh();kcRender();
    if(KC.pending&&!KC.busy)kcQueue();
  }
}
async function khCreateOffer(){
  if(khOtherSave())return;
  if(!await khConfirmTransfer()){khVaultNotice('已取消发送，可选择本机文件备份。');return}
  if(khOtherSave())return; // 等确认的时候，另一页可能存过新进度
  const packed=await khPackSave(SAVE),code=khNewCode(),keys=await khKeys(code);
  const reply=await khPost('put',keys,await khSealSave(packed,keys));
  khOffering=keys;
  $('#khOutput').value=khPrintCode(code);
  $('#khUntil').textContent='有效至 '+khStamp(reply.expires)+'　·　共 '+SAVE.chars.length+' 个角色';
  khVaultPage('Offer','请先记下换机码。离开此页后不再显示。');
}
async function khReceiveOffer(){
  const code=khNormCode($('#khInput').value),keys=await khKeys(code);
  const packet=await khPost('get',keys);
  const save=await khUnpackSave(await khOpenBox(packet.box,keys));
  const receipt=kh64(await khDigest(khBytes(packet.box)));
  if(khReceived().includes(receipt))throw Error('本机已取回这份存档，请在原设备重新生成换机码');
  khPreviewSave(save,'换机存档',keys,{box:packet.box,receipt});
}
async function khConnectionTest(){
  // 不访问真实存档，使用随机内容检查跨域读、写、撤销与加密。
  const key=await khKeys(khNewCode()),text='05 检测 '+khNewCode();
  await khPost('put',key,await khSealSave(text,key));
  try{
    const packet=await khPost('get',key);
    if(await khOpenBox(packet.box,key)!==text)throw Error('测试未通过，请改用文件');
  }finally{await khPost('remove',key)}
  khVaultNotice('连接正常，测试数据已加密、取回并请求删除。没有上传角色。');
}
async function khConfirmSave(){
  if(!khDraft)return;
  if(khDraft.warrior)return khConfirmWarriorCard(khDraft);
  const draft=khDraft,{save,keys,packet}=draft;
  if(KC.busy)await KC.busy;
  // 预览不是领取。重试时仍使用原预览，先核实换机码尚未撤销且中转内容未变。
  if(keys){
    const current=await khPost('get',keys);
    if(current.box!==packet.box)throw Error('换机存档已变化，请重新取回并核对');
  }
  if(KC.active)kcValid();
  if(khDraft!==draft||draft.local!==khSerialize(SAVE))throw Error('本机进度已变化，请取消后重新预览');
  await khInstallSave(save,null,false,packet?.receipt);
  KC.leaving=true;
  khDraft=null;
  let msg='已导入全部角色，正在返回首页…';
  if(keys){
    khVaultNotice('已保存到本机，正在清理中转存档…');
    try{await khPost('remove',keys)}
    catch(e){msg='已导入。未确认云端删除，换机码到期前请妥善保管。'}
  }
  // 保持 CH 为空，避免 pagehide 在重载前把刚导入的存档覆盖。
  khVaultPage('Actions',msg);
  try{sessionStorage.setItem(SAVE_KEY+'_receipt',msg)}catch(e){}
  location.reload();
}
async function khBackupFile(snapshot=SAVE){
  if(khOtherSave())return;
  const packed=await khPackSave(snapshot);
  const blob=new Blob([packed],{type:'application/octet-stream'});
  const url=URL.createObjectURL(blob),link=document.createElement('a');
  link.download='开荒05-'+khStamp(snapshot.t).replace(/[^0-9]/g,'')+'.kh05';
  link.href=url;
  document.body.appendChild(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
  khVaultNotice('请将 .kh05 文件保存到「文件」或下载目录。备份未加密，请妥善保管。');
}
function csInit(){
  const bind=(id,fn)=>{$('#'+id).onclick=fn};
  bind('khArchives',()=>{
    const list=$('#khArchivesList');list.hidden=!list.hidden;
    if(!list.hidden)list.scrollIntoView?.({block:'nearest'});
  });
  bind('khCleanOld',async()=>{
    if(!khDiskFailed||khOtherSave()||KH_AUTO_BUSY)return;
    const tip=$('#khDiskTip');
    try{
      await khMigrateArchives();
      if(khOtherSave())return;
      // 先迁移再腾出本机槽位，绝不一键清除七日找回或唯一的历史副本。
      if(!khWriteDisk(true))tip.textContent='旧备份已尽量移出。请导出备份，先别清浏览器数据。';
    }catch{tip.textContent='旧备份仍在，请先导出文件。'}
  });
  bind('khSaveAgain',()=>{
    if(!khDiskFailed||khOtherSave())return;
    if(KH_AUTO_BUSY){$('#khDiskTip').textContent='公会正在结算，请稍后重试';return}
    if(!saveGame())$('#khDiskTip').textContent='仍无法保存，请检查可用空间'
  });
  bind('khRescueFile',async()=>{
    if(!khDiskFailed||khOtherSave()||!SAVE.chars.length)return;
    const tip=$('#khDiskTip'),btn=$('#khRescueFile');
    if(KH_AUTO_BUSY){tip.textContent='公会正在结算，请稍后导出';return}
    btn.disabled=true;
    try{
      // 本机主档可能落后。只给导出的内存快照标记时间，不改游戏时钟或在线进度。
      const copy=JSON.parse(JSON.stringify(SAVE));
      khStampOnline(copy,CH&&copy.chars[copy.cur]);
      await khBackupFile(copy);
      tip.textContent='请收好下载的未加密备份'
    }catch{tip.textContent='备份未导出，请保留页面并重试'}
    finally{btn.disabled=false}
  });
  bind('khGo',()=>{if(khOtherSave())return;SEL=khLastSlot();$('#tgo').onclick()});
  bind('khSelect',()=>{SEL=khLastSlot();buildTitle();uiShow('title')});
  bind('khMain',khPortalHome);
  bind('khMigrate',khPortalOpen);bind('khVaultTab',khPortalOpen);
  bind('khExit',()=>{if(!khWorking)khPortalHome()});
  bind('khSend',()=>khVaultRun('正在本机加密存档…',khCreateOffer));
  bind('khFetch',()=>khVaultRun('正在取回并校验存档…',khReceiveOffer));
  bind('khPing',()=>khVaultRun('正在用随机数据检测连接…',khConnectionTest));
  bind('khAccept',()=>khVaultRun('正在保护本机进度…',khConfirmSave));
  bind('khDecline',()=>khVaultPage('Actions','已取消，本机存档保持不变。'));
  bind('khCopy',async()=>{
    const input=$('#khOutput');
    try{await navigator.clipboard.writeText(input.value);khVaultNotice('换机码已复制，请在另一台设备上打开 05 版。')}
    catch(e){input.focus();input.select();input.setSelectionRange(0,input.value.length);khVaultNotice('请长按选中的换机码，选择「复制」。')}
  });
  bind('khCancelCode',()=>khVaultRun('正在撤销换机码…',async()=>{
    if(!khOffering)return;
    await khPost('remove',khOffering);
    khVaultPage('Actions','换机码已撤销，本机进度已保留。');
  }));
  bind('khDone',()=>khVaultPage('Actions','换机码到期前仍可在另一台设备上使用。'));
  bind('khExport',()=>khVaultRun('正在打包全部角色…',khBackupFile));
  bind('khImport',()=>{$('#khFile').value='';$('#khFile').click()});
  $('#khFile').onchange=()=>{
    const file=$('#khFile').files?.[0];
    if(!file||SCREEN!=='transfer'||$('#khActions').hidden)return;
    return khVaultRun('正在校验本地文件…',async()=>{
      if(file.size>KH_FILE_MAX)throw Error('文件太大，请使用 .kh05 备份');
      const raw=(await file.text()).trim();
      if(raw.startsWith('{'))return khPreviewWarriorCard(raw);
      khPreviewSave(await khUnpackSave(raw),'本地备份');
    });
  };
  for(const [id,key,name] of [['kcReturn',KC_MANUAL,'手动替换前的进度'],['kcOrigin',KC_ORIG,'云存档升级前的进度']])
    bind(id,()=>khVaultRun('正在读取备份…',async()=>khPreviewSave(await khArchiveRead(key),name)));
  bind('khUndo',()=>khVaultRun('正在读取导入前的存档…',async()=>{
    khPreviewSave(await khArchiveRead(KH_PRIOR),'恢复上次存档');
  }));
  $('#khInput').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('#khFetch').onclick()}};
  khPortalHome();
  try{
    const id=SAVE_KEY+'_receipt',msg=sessionStorage.getItem(id);
    if(msg){sessionStorage.removeItem(id);$('#khWho').textContent=msg==='云端进度已同步'?'云端已更新 · '+khHeroLine(SAVE.chars[khLastSlot()]):msg.startsWith('已导入。')?'导入成功，换机码到期前请保密':'导入成功　·　'+khHeroLine(SAVE.chars[khLastSlot()])}
  }catch(e){}
}

