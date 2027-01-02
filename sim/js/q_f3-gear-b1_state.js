// 混搭状态复核：2T2+4T3、1T2+5T3、2T1+4T3 和 T3 六件比，谁强。ARG={specs,seeds}
const PT=['hands','feet','shoulder','legs','head','chest'];
for(const k of A.specs){const [c,t]=pick(k),o={seeds:A.seeds||8};
 const at=m=>{const ch=gearUp(c,t,'T3',1,0);PT.forEach((s,i)=>ch.eq[s]='set'+m[i]+'_'+c+'_'+s);delete ch.khGear;CH=ch;return dpsOf(c,t,charStats(ch),o)};
 const B=at('333333'),r={};for(const m of ['333322','223333','333332','333311','222222','111111'])r[m]=cmp(B,at(m));out(JSON.stringify({k,r}))}
