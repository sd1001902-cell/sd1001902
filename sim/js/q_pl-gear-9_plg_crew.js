// 玩家按键照搬队友那套配装：khCrewDress。只换六个套装部位，散件仍走原来的单件规则
const crewPlan=ch=>khCrewDress({c:ch.cls,r:ch.race,n:ch.name||'我'},{eq:ch.eq,reserve:ch.bag.filter(id=>{const it=ITEM[id];return it&&SP.includes(it.slot)&&!it.khOrange&&!khSealed(it)&&mayEquip(ch,it)})},roleOfChar(ch),khSpec(ch).ti);
function crewWear(ch){let n=equipBest(ch);const eq=crewPlan(ch);for(const s of SP)if(eq[s]!==ch.eq[s]){const at=ch.bag.indexOf(eq[s]);if(at>=0&&khGearSwap(ch,at,s))n++}return n}
