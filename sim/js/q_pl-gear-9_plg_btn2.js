// 攒套装过程：现在的按键、队友那套算法、实测最优三种穿法的秒伤
const PT=['hands','feet','shoulder','legs','head','chest'];
for(const k of A.specs){const [c,t]=pick(k),o={seeds:A.seeds||8},memo=new Map();
 const fresh=(eq,bag)=>{const x=makeChar(c,{tree:t,gear:'T1'});x.eq={...eq};x.bag=bag.slice();delete x.khGear;CH=x;return x};
 const val=x=>{const q=JSON.stringify(x.eq);if(!memo.has(q))memo.set(q,dpsOf(c,t,charStats(x),o));return memo.get(q)};
 for(const [lo,hi] of [['T1','T2'],['T2','T3'],['T1','T3']])for(const n of [1,2,3,4,5,6]){const ch=gearUp(c,t,lo,1,0),H=outfit(hi,c,t).eq,ids=PT.slice(0,n).map(s=>H[s]);
  const a=fresh(ch.eq,ids);equipBest(a);const b=fresh(ch.eq,ids);smartWear(b);const d=fresh(ch.eq,ids);crewWear(d);const cs=x=>khSuitCounts(x).slice(1).join('/');
  out(JSON.stringify({k,tr:lo+'→'+hi,n,btn:cs(a),sm:cs(b),crew:cs(d),sm_d:cmp(val(a),val(b)),crew_d:cmp(val(a),val(d))}))}
 // 散件挡路
 const b1=gearUp(c,t,'T1',1,0),T3=outfit('T3',c,t).eq;for(const s of PT){const pool=Object.values(ITEM).filter(x=>x.slot===s&&!x.setTier&&!x.khOrange&&!x.legend&&!khSealed(x)&&!x.khRare&&x.q>=2&&x.il<=60&&mayEquip(b1,x)&&!x.legacyWeave&&itemScore(x,b1)>=itemScore(ITEM[T3[s]],b1)).sort((a,d)=>itemScore(a,b1)-itemScore(d,b1));if(!pool.length)continue;
  const q=fresh({...b1.eq,[s]:pool[0].id},PT.map(z=>T3[z]));const e=fresh(q.eq,q.bag);equipBest(q);crewWear(e);out(JSON.stringify({k,a:'挡',s,btn:khSuitCounts(q).slice(1).join('/'),crew:khSuitCounts(e).slice(1).join('/'),crew_d:cmp(val(q),val(e))}))}
}
