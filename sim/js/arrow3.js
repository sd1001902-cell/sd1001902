// build-1：自己写的提升箭头检查。不看他们的脚本
loadGame();
const SP=[['warrior',1,'破阵'],['warrior',2,'狂澜'],['paladin',2,'惩戒'],['hunter',0,'精准'],['hunter',1,'驭兽'],['hunter',2,'游猎'],['rogue',0,'奇袭'],['rogue',1,'淬毒'],['rogue',2,'影遁'],['priest',2,'咒'],['mage',0,'炎'],['mage',1,'冰'],['mage',2,'雷'],['warrior',0,'铁壁'],['paladin',1,'守誓'],['priest',0,'祈愈']];
let tot={};const add=(k,n,d)=>{(tot[k]||=[0,0]);tot[k][0]+=n;tot[k][1]+=d};
for(const [c,t,n] of SP)for(const [lo,hi] of [['T1','T2'],['T2','T3'],['T3','H3']]){
  const ch=makeChar(c,{tree:t,gear:lo}),want=outfit(hi,c,t);const P=SLOTS.filter(s=>ITEM[want.eq[s]]?.setTier&&want.eq[s]!==ch.eq[s]);
  ch.bag=P.map(s=>want.eq[s]);add(lo+'→'+hi+' 六件都在包里，亮的箭头',ch.bag.filter(id=>isUp(ch,id)).length,ch.bag.length);
  ch.bag=[want.eq[P[0]]];add(lo+'→'+hi+' 只有一件，亮的箭头',ch.bag.filter(id=>isUp(ch,id)).length,1);
}
for(const [k,v] of Object.entries(tot))out(k,v.join('/'));
// 存过换装方案以后，明显更高的散件还亮不亮
{const names=Object.keys(globalThis).length;let a=0,b=0,all=0;
 for(const [c,t,n] of SP){const ch=makeChar(c,{tree:t,gear:'T0'});
  const better=Object.values(ITEM).filter(it=>!it.setTier&&!it.khOrange&&!it.legend&&!it.effect&&it.il>=50&&it.il<=56&&mayEquip(ch,it)).slice(0,40);
  for(const it of better){all++;ch.bag=[it.id];if(isUp(ch,it.id))a++}
  // 存一套方案（用游戏自己的存法）
  const fn=typeof khFitSave==='function'?khFitSave:null;ch.khFits=undefined;
  if(fn)fn(ch,0);else ch.__nofit=1;
  for(const it of better){if(isUp(ch,it.id))b++}
 }
 out('没存方案时，高装等散件亮',a+'/'+all,'存了一套方案以后亮',b+'/'+all)}
