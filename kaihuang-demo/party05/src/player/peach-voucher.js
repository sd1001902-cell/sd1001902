// 桃夭照月的两种领取：TY1- 是签发端按角色 ID 签的定向码，ZY 是一张普通礼码，只存摘要。两种都要女法师本人在主城领，每份存档一次。
const KH_PEACH_GIFT={prefix:'ZY',digest:'VSJM_LwFXi6R-rxyE4XQkhW4RXjjW5U9rXB6-X9-3Eo'};
async function khRedeemPeach(code,stillOpen){
  const save=SAVE,ch=CH,id=ch?.id,open=/^ZY/i.test(code);
  const active=()=>ch&&stillOpen()&&SCREEN==='pop'&&!G&&save===SAVE&&ch===CH&&save.chars[save.cur]===ch&&ch.id===id;
  const stale={error:'请使用对应角色回到主城，重新打开兑换码页面。'};
  if(!active()||typeof id!=='string'||!id)return stale;
  if(ch.cls!=='mage'||ch.sex!=='female')return {error:open?'请切换到女法师再领取，兑换码未使用。':'请使用获赠的女法师领取。'};
  if(khDressOwned(4))return {error:'本存档已经收藏「桃夭照月」。'};
  if(open){
    const error=await khGiftCheck(KH_PEACH_GIFT,khNormalizeGift(code));
    if(error)return {error};
  }else{
    const error=await khPeachSigned(code,id);
    if(error)return {error};
  }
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
  return {message:'已收藏「桃夭照月」。打开角色页，点「时装」就能穿上。',dress:4}
}
async function khPeachSigned(code,id){
  if(!/^TY1-[A-Za-z0-9_-]{86}$/.test(code))return '赠礼码不完整，请复制整行并保留大小写。';
  if(typeof crypto==='undefined'||!crypto.subtle)return '请从 HTTPS 入口打开游戏。';
  try{
    const key=await crypto.subtle.importKey('jwk',KH_WARRIOR_VOUCHER.publicKey,{name:'ECDSA',namedCurve:'P-256'},false,['verify']);
    const ok=await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},key,khBin(code.slice(4)),khBytes('kh05/peach-moon/v1/'+id));
    return ok?'':'赠礼码与当前角色不匹配。'
  }catch{return '无法验证赠礼码，请检查原码。'}
}
