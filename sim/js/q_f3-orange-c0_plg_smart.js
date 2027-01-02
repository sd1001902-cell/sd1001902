const SETW={"warrior1": [[0, 6.1, 6.1], [1.6, 3.9, 4.3], [6.7, 4.6, 7.3]], "warrior2": [[4.4, 1.8, 4.4], [0.2, 3.7, 8.6], [4.0, 9.6, 9.0]], "paladin2": [[0.3, 1.6, 12.0], [4.8, 3.2, 4.3], [4.8, 10.0, 11]], "hunter0": [[3.7, 4.3, 4.2], [2.3, 7.5, 7.4], [8.8, 9.1, 10.2]], "hunter1": [[3.2, 5, 7.0], [4.7, 1.6, 9.2], [7.0, 5.5, 10.4]], "hunter2": [[4.6, 3.6, 3.1], [2.3, 4.7, 7.4], [3.1, 12.2, 9.6]], "rogue0": [[2.0, 3.4, 5.1], [10.8, 2.2, 6.2], [18.0, 1.5, 10.8]], "rogue1": [[4, 0.8, 6.6], [7.6, 3.2, 3.0], [7.5, 8.2, 6.9]], "rogue2": [[3.2, 3.7, 2.6], [5.9, 4.1, 5.2], [6.7, 10.9, 8.3]], "priest2": [[0.4, 2.1, 2.8], [5.0, 1.2, 4.0], [5.9, 14.0, 10.1]], "mage0": [[2.8, 2.7, 5.6], [7.9, 2.6, 7.3], [7.6, 10.4, 6.9]], "mage1": [[3.4, 5.2, 1.2], [6.0, 3.4, 5.0], [7.6, 6.7, 8.9]], "mage2": [[1.4, 7.9, 6.1], [3.7, 3.6, 25.0], [5.1, 32.1, 6.2]], "warlock0": [[0.3, 2.9, 3.1], [7.0, 1.6, 3.9], [9.6, 6.2, 5.4]], "warlock1": [[2.9, 6.8, 0.9], [2.9, 4.9, 6.0], [8, 7.2, 6.8]]};
const SP=KH_WEAVE_PARTS.filter(Boolean),SETK=7;
const setVal=(key,c)=>{let v=0;const w=SETW[key]||[[4,5,6],[5,5,7],[7,9,9]];for(const t of [1,2,3])[2,4,6].forEach((n,i)=>{if(c[t]>=n)v+=w[t-1][i]});return v*SETK};
// 会配装的人：每格各挑一件最好的散件、T1、T2、T3，六个部位所有搭配都比一遍，套装效果按实测折成分
function smartPlan(ch){
  const key=ch.cls+khSpec(ch).ti,sc=it=>itemScore(it,ch),eq={...ch.eq},own=s=>[ITEM[ch.eq[s]],...ch.bag.map(i=>ITEM[i]).filter(x=>x&&khSlotBase(x.slot)===s&&khCanSlot(ch,x,s))].filter(x=>x&&!khSealed(x));
  const C=SP.map(s=>{const L=own(s),o=[];for(const t of [0,1,2,3]){const b=L.filter(x=>(x.setTier||0)===t&&!x.khOrange).sort((a,b)=>sc(b)-sc(a))[0];if(b)o.push([t,b.id,sc(b)])}return o.length?o:[[0,ch.eq[s],0]]});
  let best=-1,pick=null;const cur=[];
  (function go(i,v,c){if(i===C.length){const z=v+setVal(key,c);if(z>best+.01){best=z;pick=cur.slice()}return}for(const [t,id,s] of C[i]){cur[i]=id;const d=c.slice();if(t)d[t]++;go(i+1,v+s,d)}})(0,0,[0,0,0,0]);
  SP.forEach((s,i)=>eq[s]=pick[i]);return {eq,pick}
}
function smartWear(ch){
  let n=equipBest(ch);
  // 散件格：旧稀有不再护着，分高就换
  for(let g=0;g<20;g++){let b=-1,d=4;ch.bag.forEach((id,i)=>{const it=ITEM[id];if(!it||it.setTier||it.khOrange||khSealed(it)||SP.includes(it.slot)||!mayEquip(ch,it))return;const s=khEquipSlot(ch,it),o=ITEM[ch.eq[s]];if(!khCanSlot(ch,it,s)||o?.khOrange||o?.q===4)return;const x=itemScore(it,ch)-itemScore(o,ch);if(x>d){d=x;b=i}});if(b<0||!khGearSwap(ch,b,khEquipSlot(ch,ITEM[ch.bag[b]])))break;n++}
  const p=smartPlan(ch);
  SP.forEach((s,i)=>{if(p.pick[i]&&p.pick[i]!==ch.eq[s]){const at=ch.bag.indexOf(p.pick[i]);if(at>=0&&khGearSwap(ch,at,s))n++}});
  return n
}
