// 成长队用：玩家按一成二的概率整招漏做。接在 raid.js 后、camp.js 前
{const MIS=new WeakMap();let S=12345;const R=()=>((S=Math.imul(S,1664525)+1013904223>>>0)/4294967296),E=.12;
 const m0=mechDuty;mechDuty=function(g,u){if(u===g.player&&g.raid){const t=raidCrewTask(g,u);if(t&&typeof t==='object'){if(!MIS.has(t))MIS.set(t,R()<E*(g.bp?.id==='tq_ge'?2:1));if(MIS.get(t))return 0}}return m0.apply(this,arguments)};
 const r0=ntReacts;ntReacts=function(g,u,e){const d=r0.apply(this,arguments);if(u===g.player&&!d.h8){d.h8=1;if(R()<E){d.forgot=true;d.late=9}}return d};
 const t0=tickG;tickG=function(g){const j=g.night?.cast;if(j?.kind==='king'&&!j.h9){j.h9=1;if(R()<E)Object.defineProperty(j,'mine',{get:()=>false,set(){}})}return t0.apply(this,arguments)}}
