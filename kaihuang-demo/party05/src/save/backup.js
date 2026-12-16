// 05 临时换机和文件备份。长期云存档独立使用 save/cloud.js。
const KH_RELAY='https://kaihuang-05-transfer.exactbow2048.chatgpt.site/v1/transfer';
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
async function khPackSave(save){
  const json=JSON.stringify(save);
  khCheckImport(JSON.parse(json));
  const raw=khBytes(json);
  if(raw.length>KH_RAW_MAX)throw Error('存档过大，无法打包');
  const zip=typeof CompressionStream==='function'&&typeof DecompressionStream==='function';
  const payload=zip?await khCompressed(raw,false):raw;
  return ['KH05','1',zip?'G':'J',kh64(await khDigest(raw)),kh64(payload)].join('.');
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
  return khCheckImport(data);
}
// 先备份当前有效存档，再写入主档和防覆盖副本。任一步失败都逆序恢复。
function khInstallSave(save,cloudMeta=null,automatic=false){
  const next=khCheckImport(JSON.parse(JSON.stringify(save)));
  if(khOtherSave())throw Error('另一页有新进度，请刷新后再导入');
  const old=khReadDisk();
  if(old!==khDiskRaw)throw Error('本机进度有变动，请刷新后再导入');
  const prior=old?JSON.parse(old):null;
  const rev=Math.max(next.khRev||0,prior?.khRev||0);
  if(!Number.isSafeInteger(rev+1))throw Error('版本号异常，未导入');
  next.khRev=rev+1;
  const raw=JSON.stringify(next),undo=[];
  function write(k,v){
    const previous=localStorage.getItem(k);
    localStorage.setItem(k,v);undo.push([k,previous]);
  }
  try{
    if(old&&prior?.chars?.length)write(KH_PRIOR,old);
    // 切换绑定与角色替换使用同一回滚记录。临时码和文件导入不得覆盖原云档。
    const bound=localStorage.getItem(KC_META);
    if(bound&&old&&prior?.chars?.length)write(KC_META+'_previous',bound);
    // 滚动备份之外，保留最近一次手动替换前的角色。自动拉取不能挤掉这个恢复点。
    if(!automatic&&old&&prior?.chars?.length)write(KC_MANUAL,old);
    if(cloudMeta)write(KC_META,JSON.stringify(cloudMeta));
    else if(bound){localStorage.removeItem(KC_META);undo.push([KC_META,bound])}
    write(SAVE_KEY,raw);write(KH_GUARD_KEY,raw);
  }catch(e){
    for(const [k,v] of undo.reverse()){
      if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);
    }
    throw Error('本机存储不可用或空间不足，未导入。请腾出空间后重试');
  }
  CH=null;G=null;SAVE=next;khDiskRaw=raw;khLostFocus=false;khDiskStatus(false);
  return true;
}
