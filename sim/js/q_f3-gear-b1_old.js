// 改前的按钮，原样抄下来做对照（提交 fb33351b）
const OLD=(()=>{
 const single=(ch,id,bi)=>{
  const it=bi==null?ITEM[id]:khBagItem(ch,bi);if(!mayEquip(ch,it))return false;
  const slot=khEquipSlot(ch,it),old=khWornItem(ch,slot);
  if(it.khOrange||!khCanSlot(ch,it,slot))return false;
  if(old?.id===id)return bi!=null&&itemScore(it,ch)>itemScore(old,ch)+.001;
  if(!old)return true;if(old.setTier&&khSetLoss(ch,it))return false;
  if(old.q===4||old.khRare||old.effect&&!khSealed(old))return false;
  if(old.setTier&&(!it.setTier||old.il>=it.il))return false;
  return itemScore(it,ch)>itemScore(old,ch)+.001
 };
 const full=(ch,tier)=>{
  const parts=KH_WEAVE_PARTS.filter(Boolean),best={};if(!parts.some(s=>ITEM[ch.eq[s]]?.setTier<tier))return null;
  for(const s of parts){const old=ITEM[ch.eq[s]];if(old?.setTier>tier)return null;if(old?.setTier===tier)best[s]=old}
  for(const id of ch.bag){const it=ITEM[id];if(it?.setTier!==tier||!khCanSlot(ch,it,it.slot))continue;if(!best[it.slot]||it.il>best[it.slot].il)best[it.slot]=it}
  const c=[];for(const s of parts){const it=best[s],old=ITEM[ch.eq[s]];if(!it)return null;if(it===old)continue;if(old?.setTier?it.il<old.il:!single(ch,it.id))return null;c.push(it.id)}
  return c.length?c:null
 };
 return ch=>{let n=0;const set=full(ch,3)||full(ch,2);if(set){for(const id of set){equip(ch,ch.bag.indexOf(id))}n=set.length}
  for(let p=0;p<14;p++){let b=-1,s=-1;for(let j=0;j<ch.bag.length;j++){if(!single(ch,ch.bag[j],j))continue;const v=itemScore(khBagItem(ch,j),ch);if(v>s){s=v;b=j}}if(b<0||!equip(ch,b))break;n++}return n}
})();
