// 05 临时换机和文件备份。长期云存档独立使用 save/cloud.js。
const KH_RELAY='https://kaihuang-05-transfer.exactbow2048.chatgpt.site/v1/transfer';
// 临时码由玩家主动申请。每次发送都先说明中转服务和范围，无法确认时保留本机文件选项。
function khConfirmTransfer(){
  const el=!document.getElementById?.('kh-send-ask')&&kcCover('kh-send-ask',khPlateBox('发送加密存档',{bg:'boat',cap:'中转一程',seal:'换机'},
    '生成临时换机码需要把全部角色的加密存档发送到中转站。<small class="kcUrl">'+esc(KH_RELAY)+'</small>仅本次发送。请保管好换机码。取消后可选择本机文件备份。',['同意发送','取消']));
  if(!el)return Promise.resolve(false);
  return new Promise(resolve=>{
    const [yes,no]=el.querySelectorAll('button'),done=ok=>{el.remove();resolve(ok)};
    yes.onclick=()=>done(true);no.onclick=()=>done(false);
  });
}
const KH_PRIOR=SAVE_KEY+'_previous',KH_CODEBOOK='0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const KH_RAW_MAX=8*1024*1024, KH_FILE_MAX=12*1024*1024;
function khBytes(text){return new TextEncoder().encode(text)}
function khText(bytes){return new TextDecoder('utf-8',{fatal:true}).decode(bytes)}
function kh64(bytes){
  let s=''; for(let n=0;n<bytes.length;n+=16384)s+=String.fromCharCode(...bytes.subarray(n,n+16384));
  return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
function khBin(s){
  if(!s||s.length>KH_FILE_MAX||/[^A-Za-z0-9_-]/.test(s))throw Error('数据格式不完整');
  const raw=atob(s.replace(/-/g,'+').replace(/_/g,'/')),bytes=new Uint8Array(raw.length);
  for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
  if(kh64(bytes)!==s)throw Error('文件尾部已损坏');
  return bytes;
}
async function khDigest(bytes){
  if(typeof crypto==='undefined'||!crypto.subtle)throw Error('请用系统浏览器打开游戏的 HTTPS 链接');
  return new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
}
async function khCompressed(bytes,unzip){
  const pipe=unzip?new DecompressionStream('gzip'):new CompressionStream('gzip');
  const reader=new Blob([bytes]).stream().pipeThrough(pipe).getReader(),chunks=[];
  let size=0;
  try {
    for(;;){
      const part=await reader.read();
      if(part.done)break;
      if((size+=part.value.byteLength)>KH_RAW_MAX){await reader.cancel();throw Error('存档过大')}
      chunks.push(part.value);
    }
  }finally{reader.releaseLock()}
  const out=new Uint8Array(size);let pos=0;
  for(const c of chunks){out.set(c,pos);pos+=c.length}
  return out;
}
function khPackText(save){
  // 只检查导出副本。版本迁移期间即使有个别历史字段过期，也能先把原始数据救出来。
  const copy=JSON.parse(khSerialize(save));
  try{khRepair(copy);khCheckImport(copy)}
  catch(e){if(typeof console!=='undefined')console.warn('存档兼容性提示',e.message)}
  return khSerialize(copy);
}
const khCanZip=()=>typeof CompressionStream==='function'&&typeof DecompressionStream==='function';
async function khPackSave(save){
  const raw=khBytes(khPackText(save));
  if(raw.length>KH_RAW_MAX)throw Error('存档过大，无法打包');
  const zip=khCanZip();
  const payload=zip?await khCompressed(raw,false):raw;
  return ['KH05','1',zip?'G':'J',kh64(await khDigest(raw)),kh64(payload)].join('.');
}
// 云端包的无损瘦身。几百名居民各有一套同名字段，同名的排在一起再压缩。
// 每行原有哪些字段、什么次序另记一份，读回后与原文逐字相同。
const KH_FOLD='\u0001';
function khFold(v){
  if(Array.isArray(v)){
    if(v.length<8||!v.every(x=>x&&typeof x==='object'&&!Array.isArray(x)))return v.map(khFold);
    const shapes=new Map(),rows=[],cols=new Map();
    for(const row of v){
      const names=Object.keys(row),key=JSON.stringify(names);
      if(!shapes.has(key))shapes.set(key,[shapes.size,names]);
      rows.push(shapes.get(key)[0]);
      for(const k of names){if(!cols.has(k))cols.set(k,[]);cols.get(k).push(row[k])}
    }
    return {[KH_FOLD]:[[...shapes.values()].map(x=>x[1]),rows,[...cols].map(([k,list])=>[k,khFold(list)])]};
  }
  if(!v||typeof v!=='object')return v;
  return Object.fromEntries(Object.entries(v).map(([k,x])=>[k,khFold(x)]));
}
function khUnfold(v){
  if(Array.isArray(v))return v.map(khUnfold);
  if(!v||typeof v!=='object')return v;
  const fold=v[KH_FOLD];
  if(!fold)return Object.fromEntries(Object.entries(v).map(([k,x])=>[k,khUnfold(x)]));
  const [shapes,rows,list]=fold,cols=new Map(list.map(([k,c])=>[k,{at:0,c:khUnfold(c)}]));
  return rows.map(n=>Object.fromEntries(shapes[n].map(k=>{const q=cols.get(k);return [k,q.c[q.at++]]})));
}
// 每件实物的随机编号在存档里会写两三遍，又压不动。首次出现收进一张表，之后只写序号。
// JSON 原文里不会有裸露的控制字符，用来做记号不会和内容混淆。
const KH_UID=/g-([0-9a-f]{8})-([0-9a-f]{4})-([0-9a-f]{4})-([0-9a-f]{4})-([0-9a-f]{12})/g;
function khExpand(str){
  const cut=str.indexOf('\n'),hex=str.slice(0,cut),list=[];
  if(hex==='-')return str.slice(cut+1);
  const text=str.slice(cut+1).replace(/\u0002|\u0003([0-9a-z]+)\u0003/g,(_,n)=>{
    if(n!==undefined)return list[parseInt(n,36)];
    const h=hex.substr(list.length*32,32);
    list.push('g-'+[h.slice(0,8),h.slice(8,12),h.slice(12,16),h.slice(16,20),h.slice(20)].join('-'));
    return list[list.length-1];
  });
  return JSON.stringify(khUnfold(JSON.parse(text)));
}
function khShrink(json){
  const ids=new Map();let hex='';
  const text=JSON.stringify(khFold(JSON.parse(json))).replace(KH_UID,(id,...part)=>{
    if(ids.has(id))return '\u0003'+ids.get(id).toString(36)+'\u0003';
    ids.set(id,ids.size);hex+=part.slice(0,5).join('');return '\u0002';
  });
  return hex+'\n'+text;
}
async function khUnpackSave(str){
  if(typeof str!=='string'||str.length>KH_FILE_MAX)throw Error('文件过大或无法读取');
  const parts=str.trim().split('.');
  if(parts.length!==5||parts[0]!=='KH05'||parts[1]!=='1'||!['J','G'].includes(parts[2]))throw Error('请使用开荒 05 导出的 .kh05 文件');
  if(parts[2]==='G'&&typeof DecompressionStream!=='function')throw Error('请升级系统浏览器后重试');
  let data;
  try{
    let raw=khBin(parts[4]);
    if(parts[2]==='G')raw=await khCompressed(raw,true);
    if(raw.length>KH_RAW_MAX||kh64(await khDigest(raw))!==parts[3])throw Error();
    data=JSON.parse(khText(raw));
  }catch(e){throw Error('备份不完整或已损坏，请重新导出')}
  return khCheckImport(data,true);
}
// 备份与主档分开存放。只有不提供 IndexedDB 的旧浏览器才沿用本机键。
const KH_ARCHIVE_TTL=7*86400000,KH_ARCHIVE_PREFIX=SAVE_KEY+'_archive:';
const khArchiveKeys=()=>[KH_PRIOR,KC_MANUAL,KC_ORIG,SAVE_KEY+'_before14'];
const khArchiveExpired=r=>/^(deleted|cloud):/.test(r.k)&&Date.now()-r.t>=KH_ARCHIVE_TTL;
let khArchiveDb=null,khMigrating=null;
function khUseArchive(){return typeof indexedDB!=='undefined'&&!!indexedDB}
function khArchiveOpen(){
  if(!khArchiveDb)khArchiveDb=new Promise((resolve,reject)=>{
    const request=indexedDB.open('kh05-backup',1);
    let failed=false;
    const fail=msg=>{failed=true;clearTimeout(timer);reject(Error(msg))};
    // 手机切后台太久，备份库可能一直不回话。等 6 秒算打不开，别把云同步一起拖住。
    const timer=setTimeout(()=>fail('备份库没有回应，请关掉这一页重新打开'),6000);
    request.onupgradeneeded=()=>request.result.createObjectStore('copies',{keyPath:'k'});
    request.onerror=request.onblocked=()=>fail('备份库暂不可用，请关闭其他游戏页面后重试');
    request.onsuccess=()=>{
      const db=request.result;
      if(failed)return db.close();
      clearTimeout(timer);
      db.onversionchange=()=>{db.close();khArchiveDb=null};
      db.onclose=()=>{khArchiveDb=null}; // 系统在后台掐断了连接，下次用时重开。
      resolve(db);
    };
  }).catch(e=>{khArchiveDb=null;throw e});
  return khArchiveDb;
}
async function khArchiveTx(action,write=false,again=false){
  const db=await khArchiveOpen();
  let tx;
  try{tx=db.transaction('copies',write?'readwrite':'readonly')}
  catch(e){
    // 连接断了没通知，旧连接一用就报这个错。这时还没动过数据，重连一次再做。
    if(again||e?.name!=='InvalidStateError')throw e;
    khArchiveDb=null;return khArchiveTx(action,write,true);
  }
  return new Promise((resolve,reject)=>{
    // oncomplete 才表示提交成功，request.onsuccess 之后仍可能因配额不足回滚。
    const request=action(tx.objectStore('copies'));
    tx.oncomplete=()=>resolve(request?.result);
    tx.onabort=()=>reject(Error('本机备份未写入，请腾出空间后重试'));
  });
}
async function khArchiveText(r){
  if(!r||khArchiveExpired(r))throw Error('没有找到这份备份或已过期');
  if(typeof r.gz==='string')return r.gz;
  return khText(r.gz[0]===31&&r.gz[1]===139?await khCompressed(r.gz,true):r.gz);
}
async function khArchivePut(k,value,original=false){
  const raw=original?value:JSON.stringify(value),t=Date.now();
  if(!khUseArchive()){
    const name=KH_ARCHIVE_PREFIX+k,entry=JSON.stringify({k,t,gz:raw});
    localStorage.setItem(name,entry);
    if(localStorage.getItem(name)!==entry)throw Error('无法确认备份，请重试');
  }else{
    const data=khBytes(raw);
    if(data.length>KH_RAW_MAX)throw Error('文件过大，未改动原档');
    const gz=typeof CompressionStream==='function'&&typeof DecompressionStream==='function'?await khCompressed(data,false):data;
    await khArchiveTx(s=>s.put({k,t,gz}),true);
    const read=await khArchiveTx(s=>s.get(k));
    if(await khArchiveText(read)!==raw)throw Error('备份校验失败，未改动原档');
  }
  return {k,t};
}
async function khArchiveRemove(k){
  if(khUseArchive())return khArchiveTx(s=>s.delete(k),true);
  localStorage.removeItem(KH_ARCHIVE_PREFIX+k);
}
async function khArchiveRead(k){
  if(khArchiveKeys().includes(k)){
    const old=localStorage.getItem(k);
    if(old)return JSON.parse(old);
  }
  const r=khUseArchive()?await khArchiveTx(s=>s.get(k)):JSON.parse(localStorage.getItem(KH_ARCHIVE_PREFIX+k)||'null');
  return JSON.parse(await khArchiveText(r));
}
async function khArchiveList(prefix=''){
  const rows=[];
  if(khUseArchive()){
    // 游标只把小结留在内存中；同一事务按时间删除已过期备份，避免误删刚更新的角色。
    await khArchiveTx(s=>{
      const q=s.openCursor();
      q.onsuccess=()=>{
        const c=q.result;if(!c)return;
        const r=c.value;
        if(khArchiveExpired(r))c.delete();
        else if(r.k.startsWith(prefix))rows.push({k:r.k,t:r.t});
        c.continue();
      };
    },true);
  }else{
    for(let i=localStorage.length-1;i>=0;i--){
      const name=localStorage.key(i);
      if(!name?.startsWith(KH_ARCHIVE_PREFIX))continue;
      try{
        const r=JSON.parse(localStorage.getItem(name));
        if(khArchiveExpired(r))localStorage.removeItem(name);
        else if(r.k.startsWith(prefix))rows.push({k:r.k,t:r.t});
      }catch{}
    }
  }
  return rows.sort((a,b)=>b.t-a.t);
}
function khMigrateArchives(){
  if(!khUseArchive())return Promise.resolve();
  if(!khMigrating)khMigrating=(async()=>{
    for(const k of khArchiveKeys())try{
      const raw=localStorage.getItem(k);
      if(!raw)continue;
      const saved=await khArchiveTx(s=>s.get(k));
      if(!saved)await khArchivePut(k,raw,true);
      else if(await khArchiveText(saved)!==raw)await khArchivePut('legacy:'+Date.now()+':'+k,raw,true);
      if(localStorage.getItem(k)===raw)localStorage.removeItem(k);
    }catch{} // 保留未能迁移的原件，下一次启动或配额告急时再试。
  })().finally(()=>{khMigrating=null});
  return khMigrating;
}
async function khOriginal(k,raw){
  if(!raw||localStorage.getItem(k))return;
  if(!khUseArchive()){localStorage.setItem(k,raw);return}
  if(!await khArchiveTx(s=>s.get(k)))await khArchivePut(k,raw,true);
}
// 保护副本最后才腾位置。写盘前已核对过主档是最新一份，副本只会相同或更旧，都可以删。
function khGuardSpace(){
  if(khDiskRaw&&localStorage.getItem(SAVE_KEY)===khDiskRaw&&localStorage.getItem(KH_GUARD_KEY)&&khReadDisk()===khDiskRaw){
    localStorage.removeItem(KH_GUARD_KEY);return true;
  }
  return false;
}
// 苹果浏览器一个网址约给 5MB。存档里只要有一个汉字，整份就按双倍占地方（实测 261 万字对 523 万字）。
// 写本机前把汉字换成 JSON 的编码写法，读回内容不变，旧版页面也照常能读。
function khDiskText(save){
  return khSerialize(save).replace(/[^\x00-\xff]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'))
}
function khStoreMain(raw,allowGuard){
  try{localStorage.setItem(SAVE_KEY,raw)}
  catch(e){
    if(!allowGuard||!khGuardSpace())throw e;
    try{localStorage.setItem(SAVE_KEY,raw)}
    catch(err){try{localStorage.setItem(KH_GUARD_KEY,khDiskRaw)}catch{}throw err}
  }
  try{localStorage.setItem(KH_GUARD_KEY,raw)}catch{} // 主档已落盘，副本不足不撤销进度。
}
// 中转站可能没收到删除请求。本机只保留最近 32 份已接收密文的摘要，不存码或密钥。
const KH_RECEIVED=SAVE_KEY+'_received05';
function khReceived(){
  const rows=JSON.parse(localStorage.getItem(KH_RECEIVED)||'[]');
  if(!Array.isArray(rows))throw Error('换机接收记录异常，请改用本地备份文件');
  return rows;
}
// 同步校验原始结构，异步写备份后再校对本机主档、云绑定和内存快照。
function khInstallSave(save,cloudMeta=null,automatic=false,receipt=null){
  const next=khCheckImport(JSON.parse(JSON.stringify(save)),true);
  if(khOtherSave())throw Error('另一页有新进度，请刷新后再导入');
  const old=khReadDisk(),bound=localStorage.getItem(KC_META),start=khSerialize(SAVE);
  const prior=old?JSON.parse(old):null;
  const rev=Math.max(next.khRev||0,prior?.khRev||0);
  if(!Number.isSafeInteger(rev+1))throw Error('版本号异常，未导入');
  next.khRev=rev+1;
  const raw=khDiskText(next),undo=[];
  function write(k,v){
    const previous=localStorage.getItem(k);
    localStorage.setItem(k,v);undo.push([k,previous]);
  }
  const backup=khDiskFailed&&SAVE.chars.length?khDiskText(SAVE):prior?.chars?.length?old:null;
  function commit(){
    if(khOtherSave()||old!==khDiskRaw||start!==khSerialize(SAVE)||localStorage.getItem(KC_META)!==bound||
      automatic&&(kcScene()||document.hidden||khWorking||KC.review||KH_AUTO_BUSY||khDraft||khOffering))throw Error('进度刚刚有变化，请重新核对');
    const received=receipt&&khReceived();
    if(received&&received.includes(receipt))throw Error('本机已取回这份存档，请在原设备重新生成换机码');
    try{
      if(received)write(KH_RECEIVED,JSON.stringify([receipt,...received.slice(0,31)]));
      if(backup&&!khUseArchive()){
        write(KH_PRIOR,backup);
        if(!automatic)write(KC_MANUAL,backup);
      }
      if(bound&&backup)write(KC_META+'_previous',bound);
      if(cloudMeta)write(KC_META,JSON.stringify(cloudMeta));
      else if(bound){localStorage.removeItem(KC_META);undo.push([KC_META,bound])}
      khStoreMain(raw,true);
    }catch(e){
      for(const [k,v] of undo.reverse()){
        if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);
      }
      throw Error('本机存储不可用或空间不足，未导入。请腾出空间后重试');
    }
    CH=null;G=null;SAVE=next;khDiskRaw=raw;khLostFocus=false;khDiskStatus(false);
    return true;
  }
  if(!khUseArchive()||!backup)return commit();
  return (async()=>{
    await khMigrateArchives();
    // 先追加，避免在导入失败时挤掉上一个恢复点。手动替换和自动接档分别保留。
    const prefix=automatic?'auto:':'manual:',k=prefix+'r'+next.khRev+':'+Date.now()+':'+Math.random().toString(36).slice(2);
    // 只轮换操作开始时已存在的备份。以本机递增的安装版本排序，保留真实时间供玩家核对。
    const previous=await khArchiveList(prefix);
    const version=r=>Number(/^[a-z]+:r(\d+):/.exec(r.k)?.[1]||0);
    previous.sort((a,b)=>version(b)-version(a)||b.t-a.t);
    await khArchivePut(k,backup,true);
    let result;
    try{result=commit()}
    catch(e){await khArchiveRemove(k).catch(()=>{});throw e}
    Promise.all(previous.slice(1).map(r=>khArchiveRemove(r.k))).catch(()=>{});
    return result;
  })();
}
