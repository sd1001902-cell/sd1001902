for(const k of A.specs){const [c,t]=pick(k);for(const [dr,n] of [['best',1],['best',3],['glow',1],['auto',1]]){
 const R=[0,1,2,3].map(tier=>{const ch=gearUp(c,t,'T3',tier,1);return dpsOf(c,t,charStats(ch),{seeds:A.seeds||16,drive:dr,n})});
 out(JSON.stringify({k,dr,n,m:R.map(r=>+r.m.toFixed(2)),d:[cmp(R[0],R[1]),cmp(R[1],R[2]),cmp(R[2],R[3])]}))}}
