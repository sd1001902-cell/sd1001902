let FORCE=-1,FT=0;const oAS=khApplySets;khApplySets=function(o,ch,c){if(FORCE<0)return oAS(o,ch,c);const q=[0,0,0,0];q[FT]=FORCE;return oAS(o,ch,q)};
for(const k of A.specs){const [c,t]=pick(k);for(const K of A.ks){const row=[];
 for(const tier of ['T0','T1','T2','T3','H3']){const ch=gearUp(c,t,tier,1,0);const q=n=>{FORCE=n;FT=tier==='H3'?3:+tier[1];const s=charStats(ch);FORCE=-1;const x=dpsOf(c,t,s,{seeds:A.seeds||3,secs:120,drive:'best',extra:{party:K}});return Math.round(x.h)};
  row.push(tier+(tier==='T0'?' '+q(0):' 无套'+q(0)+' 二'+q(2)+' 四'+q(4)+' 六'+q(6)))}
 out(k+' 压力'+K+'：'+row.join(' | '))}}
