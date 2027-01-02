let FORCE=-1,FT=0;const oAS=khApplySets;khApplySets=function(o,ch,c){if(FORCE<0)return oAS(o,ch,c);const q=[0,0,0,0];q[FT]=FORCE;return oAS(o,ch,q)};
for(const k of A.specs){const [c,t]=pick(k);for(const tier of [1,2,3]){const ch=gearUp(c,t,'T'+tier,tier>1?1:0,tier>2?1:0),L=[];
 for(const n of [0,2,4,6]){FORCE=n;FT=tier;L.push(dpsOf(c,t,charStats(ch),{seeds:A.seeds||8}))}FORCE=-1;
 out(JSON.stringify({k,tier,base:Math.round(L[0].m),p2:cmp(L[0],L[1]),p4:cmp(L[1],L[2]),p6:cmp(L[2],L[3]),all:cmp(L[0],L[3])}))}
 // 橙装单独的分量
 const X=[[0,0],[1,0],[2,0],[3,0],[3,1],[3,3]].map(([a,b])=>{const ch=gearUp(c,t,'T3',0,0),eq0={...ch.eq};or(ch,c,t,a,b);const st=charStats(ch);return dpsOf(c,t,st,{seeds:A.seeds||8})});
 out(JSON.stringify({k,or:1,base:Math.round(X[0].m),core1:cmp(X[0],X[1]),core2:cmp(X[1],X[2]),core3:cmp(X[2],X[3]),com1:cmp(X[3],X[4]),com3:cmp(X[4],X[5])}))}
