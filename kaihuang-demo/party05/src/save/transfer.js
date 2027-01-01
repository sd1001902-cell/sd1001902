function khNewCode(){
  if(typeof crypto==='undefined'||!crypto.subtle)throw Error('请使用系统浏览器打开 HTTPS 试玩链接');
  return Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>KH_CODEBOOK[n&31]).join('');
}
function khNormCode(input){
  const code=input.toUpperCase().replace(/[\s‐‑–—-]/g,'').replace(/O/g,'0').replace(/[IL]/g,'1');
  if(code.length!==16||[...code].some(c=>!KH_CODEBOOK.includes(c)))throw Error('请输入 05 版的 16 位换机码');
  return code;
}
function khPrintCode(code){return code.match(/.{4}/g).join('-')}
async function khKeys(code){
  const derive=purpose=>khDigest(khBytes('KH05/v1/'+purpose+'/'+code));
  const hex=x=>Array.from(x,n=>n.toString(16).padStart(2,'0')).join('');
  const [id,revoke,secret]=await Promise.all(['locator','revoke','encryption'].map(derive));
  const key=await crypto.subtle.importKey('raw',secret,'AES-GCM',false,['encrypt','decrypt']);
  return {id:hex(id),revoke:hex(revoke),key};
}
// 临时换机传文字。云存档传压缩好的字节，少转一次字。
async function khSealSave(packed,keys){
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const data=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:khBytes(keys.id)},keys.key,typeof packed==='string'?khBytes(packed):packed);
  const bytes=new Uint8Array(12+data.byteLength);
  bytes.set(iv);bytes.set(new Uint8Array(data),12);
  return kh64(bytes);
}
async function khOpenBox(box,keys,max=1500000){
  try{
    if(typeof box!=='string'||box.length>max)throw Error();
    const bytes=khBin(box);
    const raw=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12),additionalData:khBytes(keys.id)},keys.key,bytes.slice(12)));
    return khText(raw[0]===31&&raw[1]===139?await khCompressed(raw,true):raw);
  }catch(e){throw Error('解密失败，请重新生成换机码')}
}
async function khPost(op,keys,box){
  if(box&&box.length>1500000)throw Error('这份存档太大，请改用本地备份文件');
  const data={op,id:keys.id};
  if(op!=='get')data.revoke=keys.revoke;
  if(op==='put')data.box=box;
  const ctrl=new AbortController(),tm=setTimeout(()=>ctrl.abort(),op==='remove'?4500:18000);
  let response,v;
  try{
    response=await fetch(KH_RELAY,{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',
      signal:ctrl.signal,body:JSON.stringify(data)});
    v=await response.json();
  }catch(e){throw Error('没有连上中转站，请重试或改用备份文件')}
  finally{clearTimeout(tm)}
  if(v?.error==='missing')throw Error('换机码无效、已取回或已过期，请检查后重试');
  if(!response.ok||v?.ok!==true)throw Error('中转站暂时不可用，请稍后重试或使用备份文件');
  return v;
}

