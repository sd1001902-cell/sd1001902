// 坦克：同样的物理重击，每秒掉多少血、能撑多久；治疗：队伍持续掉血时每秒奶多少
const ST=[['G',0,0],['T0',0,0],['T1',0,0],['T2',1,0],['T3',2,1],['H3',3,3]];
for(const k of A.specs){const [c,t]=pick(k),role=TREE[c][t].role,row=[];
 for(const [g,a,b] of ST){const ch=gearUp(c,t,g,a,b),st=charStats(ch);
  if(role==='tank'){const x=dpsOf(c,t,st,{seeds:8,secs:120,extra:{hurt:9000,hurtIv:1.5,hook:(g,p)=>{p.hp=p.hpMax}}});row.push([g,st.hpMax,Math.round(x.t),+(st.hpMax/x.t).toFixed(2),Math.round(x.m),+(st.armor*100).toFixed(0)])}
  else{const x=dpsOf(c,t,st,{seeds:6,secs:120,drive:'best',extra:{party:A.k||5}});row.push([g,Math.round(x.h),Math.round(x.m)])}}
 out(JSON.stringify({k,role,row}));
 // 套装、天赋逐项
 const ch=gearUp(c,t,'T3',1,1),q=s=>role==='tank'?dpsOf(c,t,s,{seeds:10,secs:120,extra:{hurt:9000,hurtIv:1.5,hook:(g,p)=>{p.hp=p.hpMax}}}):dpsOf(c,t,s,{seeds:8,secs:120,drive:'best',extra:{party:A.k||5}});
 const B=q(charStats(ch)),hb=charStats(ch).hpMax,L=[];for(const id of Object.keys(ch.tal)){const cc={...ch,tal:{...ch.tal}};delete cc.tal[id];const s=charStats(cc),x=q(s);L.push([TAL[id].n+ch.tal[id],TAL[id].tree,role==='tank'?+((hb/B.t)/(s.hpMax/x.t)*100-100).toFixed(1):+(B.h/x.h*100-100).toFixed(1),+(B.m/(x.m||1)*100-100).toFixed(1)])}
 out(JSON.stringify({k,tal:L}))}
