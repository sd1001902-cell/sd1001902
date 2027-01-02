const PT=['hands','feet','shoulder','legs','head','chest'];
const wear=(ch,eq)=>{const x={...ch,eq:{...eq}};delete x.khGear;return x};
for(const k of A.specs){const [c,t]=pick(k),o={seeds:16};
 for(const [lo,hi] of [['T1','T2'],['T2','T3']]){const ch=gearUp(c,t,lo,1,0),H=outfit(hi,c,t).eq,B=dpsOf(c,t,charStats(ch),o),row=[];
  for(const n of [1,2,3,4,5]){const ids=PT.slice(0,n).map(s=>H[s]),eq={...ch.eq};PT.slice(0,n).forEach(s=>eq[s]=H[s]);
   const t0={...ch,bag:ids.slice(),eq:{...ch.eq}};delete t0.khGear;const lit=ids.filter((id,i)=>isUp(t0,id)).length;CH=t0;const ch0=equipBest(t0);CH=ch;
   const x=dpsOf(c,t,charStats(wear(ch,eq)),o);row.push([n,lit,ch0,cmp(B,x)])}
  out(JSON.stringify({k,tr:lo+'→'+hi,row}))}
 // 身上孤零零一件套装（没凑出效果）和稀有紫装：包里有明显更好的散件亮不亮
 for(const [lab,slot,mk] of [['孤件T1','hands',ch=>{ch.eq.hands=outfit('T1',c,t).eq.hands}],['稀有戒指','ring2',ch=>{ch.eq.ring2='rare6_tg_longchi'}],['稀有饰品','trinket2',ch=>{ch.eq.trinket2='rare6_tg_jiufeng'}]]){
  const ch=gearUp(c,t,'T0',0,0);mk(ch);const s=khSlotBase(slot);if(s!==slot){ // 双格都放稀有以外的那格已经是好东西
    const good=Object.values(ITEM).filter(x=>khSlotBase(x.slot)===s&&!x.khRare&&!x.khOrange&&!x.legend&&!khSealed(x)&&!x.setTier&&x.il>=55&&x.il<=57&&mayEquip(ch,x)).sort((a,b)=>itemScore(b,ch)-itemScore(a,ch));ch.eq[s]=good[0].id;
    var cand=good[1]}else{var cand=Object.values(ITEM).filter(x=>x.slot===s&&!x.khRare&&!x.khOrange&&!x.legend&&!khSealed(x)&&!x.setTier&&x.il>=55&&x.il<=57&&mayEquip(ch,x)).sort((a,b)=>itemScore(b,ch)-itemScore(a,ch))[0]}
  if(!cand||!ITEM[ch.eq[slot]])continue;const t0={...ch,bag:[cand.id],eq:{...ch.eq}};delete t0.khGear;const lit=isUp(t0,cand.id);const old=ITEM[ch.eq[slot]];
  const B=dpsOf(c,t,charStats(ch),o),eq={...ch.eq,[slot]:cand.id};out(JSON.stringify({k,lab,old:[old.n,old.il],it:[cand.n,cand.il],score:+(itemScore(cand,ch)-itemScore(old,ch)).toFixed(0),lit,d:cmp(B,dpsOf(c,t,charStats(wear(ch,eq)),o))}))}}
