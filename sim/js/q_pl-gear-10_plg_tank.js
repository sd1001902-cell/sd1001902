// 坦克逐阶：同样的重击，橙装固定一阶，套装件数逐档放开
let FORCE=-1,FT=0;const oAS=khApplySets;khApplySets=function(o,ch,c){if(FORCE<0)return oAS(o,ch,c);const q=[0,0,0,0];q[FT]=FORCE;return oAS(o,ch,q)};
for(const k of A.specs){const [c,t]=pick(k);for(const [hit,iv] of A.hits){const row=[];
 for(const tier of ['T0','T1','T2','T3','H3']){const ch=gearUp(c,t,tier,1,0),st0=charStats(ch);const q=n=>{FORCE=n;FT=tier==='H3'?3:+tier[1];const s=charStats(ch);FORCE=-1;const x=dpsOf(c,t,s,{seeds:A.seeds||4,secs:100,extra:{hurt:hit,hurtIv:iv,hook:(g,p)=>{p.hp=p.hpMax}}});return +(s.hpMax/x.t).toFixed(1)};
  row.push(tier+' 血'+st0.hpMax+(tier==='T0'?' 撑'+q(0):' 无套'+q(0)+' 二'+q(2)+' 四'+q(4)+' 六'+q(6)))}
 out(k+' 每'+iv+'秒打'+hit+'：'+row.join(' | '))}}
