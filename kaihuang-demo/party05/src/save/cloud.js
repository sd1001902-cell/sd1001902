// 05 云存档。复用旧版公开 RPC，设备号、配对码与玩家数据分别保存。
// 旧 KH 的 kh_cloud、kh_dev 和 JY2.KH1 记录都不参与读写。
const KC_URL = 'https://ttmvtftgncavnocfvwrk.supabase.co/rest/v1/rpc/', KC_PUBLIC = 'sb_publishable_Nbnc5vsX9YwHxRucF5Xo0A_sZxe7XvD';
const KC_META=SAVE_KEY+'_cloud05',KC_ALPH='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',KC_TAG='JY2.KH05.';
const KC_ORIG=SAVE_KEY+'_before_cloud05',KC_MANUAL=SAVE_KEY+'_before_binding05';
const KC={active:false,meta:null,source:null,busy:null,pending:false,leaving:false,delay:0,
  timer:0,flush:false,review:null,block:false,notice:'',mode:''};
function kcRandom(n=16){
  return Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>KC_ALPH[b&31]).join('');
}
function kcFormat(c){return 'KH05-'+khPrintCode(c)}
function kcParse(v){
  const s=String(v).toUpperCase().replace(/[\s‐‑–—-]/g,'').replace(/^KH05/,'');
  if(!/^[A-HJ-NP-Z2-9]{16}$/.test(s))throw Error('请输入 KH05 开头的云存档码，临时换机码不能绑定');
  return s;
}
async function kcKeys(code){
  // 云端查询码不能用来解密角色。使用与临时换机码不同的密钥域。
  const keys=await khKeys('cloud/05/'+code);
  const addr=await khDigest(khBytes('cloud/05/address/'+code));
  keys.addr=Array.from(addr.slice(0,16),x=>KC_ALPH[x&31]).join('');
  return keys;
}
async function kcSig(save){
  // 仅忽略本地修订号和保存时钟。装备、公会结算、任务、坐骑、周进度等都参与比较。
  const {khRev,t,chars,...rest}=save;
  return kh64(await khDigest(khBytes(JSON.stringify({...rest,chars:chars.map(({last,...x})=>x)}))));
}
function kcValid(){
  if(KC.leaving||khOtherSave()||localStorage.getItem(KC_META)!==KC.source)
    throw Error('其他页面已更新，请刷新后继续');
}
function kcSave(meta){
  kcValid();
  const data=JSON.stringify(meta);
  try{localStorage.setItem(KC_META,data)}catch{throw Error('无法保存同步信息，请腾出本机空间')}
  KC.meta=meta;KC.source=data;
}
function kcNew(code){return {code,dev:'d'+kcRandom(10),base:0,sig:'',at:0}}
async function kcRpc(fn,body,keep=false){
  const data=JSON.stringify(body),ctl=new AbortController();
  const timer=setTimeout(()=>ctl.abort(),fn==='cs_list'?10500:24000);
  try{
    const r=await fetch(KC_URL+fn,{method:'POST',credentials:'omit',cache:'no-store',
      referrerPolicy:'no-referrer',headers:{apikey:KC_PUBLIC,'Content-Type':'application/json'},
      body:data,signal:ctl.signal,keepalive:!!keep&&data.length<62000});
    if(!r.ok)throw Error(r.status===429?'服务繁忙，稍后自动重试':'云端暂时不可用，将自动重试');
    return await r.json();
  }finally{clearTimeout(timer)}
}
function kcHistory(list){
  if(!Array.isArray(list))throw Error('云端列表异常，已停止上传');
  const rows=list.map(row=>{
    const id=Number(row?.id),m=row?.meta;
    if(!Number.isSafeInteger(id)||id<1||m?.game!=='kh05'||!Array.isArray(m.parents)||
       !m.parents.every(p=>Number.isSafeInteger(p)&&p>0&&p<id)||!/^[A-HJ-NP-Z2-9]{16}$/.test(m.op))
      throw Error('这份云档不兼容，未改动进度');
    return {id,op:m.op,parents:m.parents,stamp:row.t};
  }).sort((a,b)=>b.id-a.id);
  // RPC 只追加快照，不提供条件更新。父列表记录写前见过的版本，两个同时写入者会留下两个分支。
  const parents=new Set(rows.flatMap(v=>v.parents));
  const heads=rows.filter(r=>!parents.has(r.id));
  return {rows,heads,ids:rows.map(v=>v.id),key:heads.map(x=>x.id).join(',')};
}
async function kcList(keys,keep){
  return kcHistory(await kcRpc('cs_list',{p_code:keys.addr},keep));
}
async function kcRead(keys,row){
  const d=await kcRpc('cs_get',{p_code:keys.addr,p_id:row.id});
  const packet=typeof d==='string'?d:d?.data||d?.p_data;
  if(typeof packet!=='string'||!packet.startsWith(KC_TAG)||packet.length>600000)
    throw Error('云端版本已变化或损坏，请重新查看');
  try{
    const v=JSON.parse(await khOpenBox(packet.slice(KC_TAG.length),keys));
    if(v.op!==row.op||JSON.stringify(v.parents)!==JSON.stringify(row.parents))throw Error();
    return await khUnpackSave(v.pack);
  }catch{throw Error('云档校验失败，已保留本机存档')}
}
function kcMessage(s,mode=''){
  KC.notice=s;KC.mode=mode;
  if(KC.active)kcRender();
}
function kcAlert(msg='两边进度不同，已暂停同步'){
  const first=!KC.block;
  KC.block=true;clearTimeout(KC.timer);KC.timer=0;
  kcMessage(msg,'warn');
  if(first&&CH&&typeof toast==='function')toast('云端有新进度，请在存档与换机中查看',6);
}
function kcClean(){
  KC.block=false;KC.delay=0;
  kcMessage('已同步 · '+khStamp(KC.meta.at),'ok');
}
function kcQueue(wait=1600,now=false){
  if(!KC.active||KC.leaving||KC.block||KC.review||khLostFocus)return;
  if(KC.busy){KC.pending=true;return}
  if(KC.timer&&!now)return;
  clearTimeout(KC.timer);
  KC.timer=setTimeout(()=>{KC.timer=0;khCloudSync()},wait);
}
function kcWritten(){
  if(!KC.active||KC.leaving||KC.block||KC.review)return;
  if(!SAVE.chars.length){
    kcAlert('本机暂无角色，原云档已保留');return;
  }
  if(!KC.meta)kcSave(kcNew(kcRandom()));
  if(!KC.busy&&!KC.delay)kcMessage('本机已保存 · 等待同步');
  kcQueue();
}
async function kcPut(keys,list,save,sig,raw,keep){
  const op=kcRandom(),parents=list.ids;
  const pack=await khPackSave(save);
  const data=KC_TAG+await khSealSave(JSON.stringify({op,parents,pack}),keys);
  if(data.length>600000)throw Error('存档过大，请先导出本地文件');
  kcValid();
  if(raw!==khDiskRaw||KC.review||khWorking){KC.pending=true;return}
  // 写前持久化操作号。断网丢失回执时，下一次可在列表中确认已经写入，避免重复。
  kcSave({...KC.meta,sending:{op,sig}});
  const response=await kcRpc('cs_put',{p_code:keys.addr,p_dev:KC.meta.dev,p_data:data,
    p_meta:{game:'kh05',op,parents,t:Date.now(),sz:data.length}},keep);
  const after=await kcList(keys,keep);
  kcValid();
  const mine=after.rows.find(x=>x.op===op);
  if(!mine||response?.id&&mine.id!==Number(response.id))throw Error('尚未确认写入，稍后自动复查');
  kcSave({...KC.meta,base:mine.id,sig,at:Date.now(),sending:null});
  if(after.heads.length!==1||after.heads[0].id!==mine.id)return kcAlert();
  if(raw!==khDiskRaw){KC.pending=true;kcMessage('本机有新进度 · 继续同步');return}
  kcClean();
}
function kcCanPull(unchanged){
  if(!unchanged||khDiskFailed||CH||G||KH_AUTO_BUSY||khWorking||KC.review||khLostFocus||
    (SCREEN!=='home'&&SCREEN!=='title')){
    kcAlert('云端有其他进度，请查看后选择');return false;
  }
  // 后台不重载。干净的首页等 visibilitychange / pageshow 唤醒后再核对。
  if(document.hidden){kcMessage('云端有新进度 · 回到前台后继续核对');return false}
  return true;
}
function kcApply(save,meta,automatic=false){
  kcValid();
  khInstallSave(save,meta,automatic);
  KC.leaving=true;
  try{sessionStorage.setItem(SAVE_KEY+'_receipt','云端进度已同步')}catch{}
  location.reload();
}
async function kcSyncRound(keep){
  kcValid();
  if(khDiskFailed){kcMessage('本机尚未保存，重新保存后再同步','warn');return}
  let raw=khDiskRaw;
  if(!raw||!SAVE.chars.length){
    if(KC.meta)kcAlert('本机暂无角色，原云档已保留');
    else kcMessage('创建角色后自动开启云存档');
    return;
  }
  if(!KC.meta)kcSave(kcNew(kcRandom()));
  const save=JSON.parse(raw),keys=await kcKeys(KC.meta.code);
  const sig=await kcSig(save);
  kcMessage('正在核对云端进度…');
  const list=await kcList(keys,keep);
  kcValid();
  if(raw!==khDiskRaw&&keep&&khDiskRaw){
    // iOS 后台与离开页可能连续两次存盘。仅保存时间变化时允许第一份继续提交。
    const last=khDiskRaw;
    if(sig===await kcSig(JSON.parse(last)))raw=last;
  }
  if(raw!==khDiskRaw||khWorking||KC.review){KC.pending=true;return}
  if(KC.meta.sending){
    const mine=list.rows.find(v=>v.op===KC.meta.sending.op);
    if(mine)kcSave({...KC.meta,sig:KC.meta.sending.sig,base:mine.id,sending:null,at:Date.now()});
  }
  const {base,sig:prior}=KC.meta;
  const head=list.heads[0];
  if(list.heads.length>1)return kcAlert('发现同时写入，请选择要继续的进度');
  if(!head&&base)return kcAlert('未找到原云档，已暂停上传');
  if(head&&head.id!==base){
    if(!base||head.id<base||sig!==prior)return kcAlert('云端有其他进度，请查看后选择');
    // 只有一个末端，且父版本号严格递减，列表内各行都在该末端的历史中。
    // 即使旧行已被裁掉，任一行的父列表提到本机基准即可证明延续；序号较大本身不够。
    if(!list.rows.some(r=>r.parents.includes(base)))return kcAlert('无法确认云端延续了本机进度，请查看后选择');
    if(!kcCanPull(true))return;
    const incoming=await kcRead(keys,head);
    const stamp=await kcSig(incoming);
    kcValid();
    if(!kcCanPull(raw===khDiskRaw))return;
    const updated={...KC.meta,base:head.id,sig:stamp,sending:null,at:Date.now()};
    if(stamp!==sig)return kcApply(incoming,updated,true);
    kcSave(updated);kcClean();return;
  }
  if(head&&sig===prior){
    if(KC.meta.sending)kcSave({...KC.meta,sending:null});
    kcClean();return;
  }
  kcMessage('正在加密上传…');
  await kcPut(keys,list,save,sig,raw,keep);
}
function kcFail(e){
  let msg=/[\u3400-\u9fff]/.test(e?.message||'')?e.message:'网络未连接，将自动重试';
  KC.delay=Math.min(120000,KC.delay?KC.delay*2:6000);
  kcMessage('仅本机 · '+msg,'warn');
}
function khCloudSync(keep=false){
  if(!KC.active||KC.leaving||KC.block||KC.review||khLostFocus)return;
  if(khWorking){KC.pending=true;return}
  if(KC.busy){KC.pending=true;KC.flush=KC.flush||keep;return KC.busy}
  clearTimeout(KC.timer);KC.timer=0;KC.pending=false;
  KC.busy=kcSyncRound(keep).catch(kcFail).finally(()=>{
    KC.busy=null;
    const flush=KC.flush;KC.flush=false;
    if(flush&&!KC.delay)khCloudSync(true);
    else if(KC.delay||KC.pending)kcQueue(KC.delay||1000);
    kcRender();
  });
  return KC.busy;
}
