// 定向赠礼沿用既有签发端的公钥，以独立用途和角色 ID 验签。签名只用于这次领取。
async function khRedeemPeach(code,stillOpen){
  const save=SAVE,ch=CH,id=ch?.id;
  const active=()=>ch&&stillOpen()&&SCREEN==='pop'&&!G&&save===SAVE&&ch===CH&&save.chars[save.cur]===ch&&ch.id===id;
  const stale={error:'请使用对应角色回到主城，重新打开兑换码页面。'};
  if(!active()||typeof id!=='string'||!id)return stale;
  if(ch.cls!=='mage'||ch.sex!=='female')return {error:'请使用获赠的女法师领取。'};
  if(khDressOwned(4))return {error:'本存档已经收藏「桃夭照月」。'};
  if(!/^TY1-[A-Za-z0-9_-]{86}$/.test(code))return {error:'赠礼码不完整，请复制整行并保留大小写。'};
  if(typeof crypto==='undefined'||!crypto.subtle)return {error:'请从 HTTPS 入口打开游戏。'};
  try{
    const key=await crypto.subtle.importKey('jwk',KH_WARRIOR_VOUCHER.publicKey,{name:'ECDSA',namedCurve:'P-256'},false,['verify']);
    const ok=await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},key,khBin(code.slice(4)),khBytes('kh05/peach-moon/v1/'+id));
    if(!ok)return {error:'赠礼码与当前角色不匹配。'}
  }catch{return {error:'无法验证赠礼码，请检查原码。'}}
  try{
    if(KC.busy)await KC.busy;
    if(!active()||ch.cls!=='mage'||ch.sex!=='female')return stale;
    if(KC.active)kcValid();
    if(khOtherSave()||KC.block||KC.review||KC.leaving||KC.checking||KC.meta&&!KC.active)throw Error()
  }catch{return {error:'请先处理存档同步提示，暂未领取。'}}
  const old=save.khDresses;
  if(!khDressGrantLimited(save))return {error:'本存档已经收藏「桃夭照月」。'};
  let written=false;
  try{written=saveGame()}catch{}
  if(!written){
    khDressRestore(old);
    return {error:'保存失败，已恢复原收藏，请稍后重试。'}
  }
  return {message:'已收藏「桃夭照月」。同一存档的女法师可在幻化中穿戴。'}
}
