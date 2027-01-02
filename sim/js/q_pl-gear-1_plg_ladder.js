const STEPS=[['G',0,0],['T0',0,0],['T1_2',0,0],['T1_4',0,0],['T1',0,0],['T1',1,0],['T2',1,0],['T2',2,1],['T3',2,1],['H3',2,1],['H3',3,3]];
for(const k of A.specs){const [c,t]=pick(k),row=[];
 for(const [g,a,b] of STEPS){const ch=gearUp(c,t,g,a,b),st=charStats(ch);
  const x=dpsOf(c,t,st,{seeds:A.seeds||6,drive:A.drive||'best',n:A.n||1});row.push([g+'/'+a+b,st.il,Math.round(x.m),Math.round(x.se),+(st.crit*100).toFixed(0),+(st.sec.haste*100).toFixed(0),+(st.sec.mastery*100).toFixed(0),+(st.sec.vers*100).toFixed(0),+(st.sec.pen*100).toFixed(0),st.power])}
 out(JSON.stringify({k,drive:A.drive||'best',n:A.n||1,row}))}
