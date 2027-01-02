for(const k of A.specs){const [c,t]=pick(k),ch=gearUp(c,t,'T3',1,1),o={seeds:A.seeds||8,secs:180};
 const extra=A.hurt?{hurt:charStats(ch).hpMax*.05}:{};
 const B1=dpsOf(c,t,charStats(ch),{...o,extra}),B3=dpsOf(c,t,charStats(ch),{...o,n:3,extra}),G1=dpsOf(c,t,charStats(ch),{...o,drive:'glow',extra});
 out(JSON.stringify({k,base:[Math.round(B1.m),Math.round(B3.m),Math.round(G1.m)],heal:Math.round(B1.h)}));
 for(const id of Object.keys(ch.tal)){const n=ch.tal[id];if(!n)continue;const T=TAL[id],cc={...ch,tal:{...ch.tal}};delete cc.tal[id];
  const s=charStats(cc);const a=dpsOf(c,t,s,{...o,extra}),b=dpsOf(c,t,s,{...o,n:3,extra}),g=dpsOf(c,t,s,{...o,drive:'glow',extra});
  out(JSON.stringify({k,id,tree:T.tree,row:T.row,n,nm:T.n,d:T.d||T.desc||T.txt,one:cmp(a,B1),three:cmp(b,B3),glow:cmp(g,G1),hp:+(charStats(ch).hpMax/s.hpMax*100-100).toFixed(1),heal:+((B1.h/(a.h||1)-1)*100).toFixed(1)}))}}
