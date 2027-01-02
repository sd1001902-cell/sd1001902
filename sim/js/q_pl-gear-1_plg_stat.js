// 每点绿字顶几分（主属性 1 点 = 1.5 分）
for(const k of A.specs){const [c,t]=pick(k);for(const [g,a,b] of A.gear||[['T0',0,0],['T1',0,0],['T2',1,0],['T3',2,1]]){const ch=gearUp(c,t,g,a,b);
 const it=ITEM[ch.eq.chest],mkS=(key,v)=>{const o=ITEM[ch.eq.chest],cp={...o,green:{...o.green}};if(key==='pow')cp.pow+=v;else if(key==='sta')cp.sta+=v;else if(key==='arm')cp.arm+=v;else if(key)cp.green[key]=(cp.green[key]||0)+v;
   const keep=khWornItem;khWornItem=(q,s)=>s==='chest'?(()=>{const w=keep(q,s);const z={...w,green:{...w.green}};if(key==='pow')z.pow+=v;else if(key==='sta')z.sta+=v;else if(key==='arm')z.arm+=v;else if(key)z.green[key]=(z.green[key]||0)+v;return z})():keep(q,s);
   const st=charStats(ch);khWornItem=keep;return st};
 const o={seeds:A.seeds||16,secs:180},B=dpsOf(c,t,mkS('',0),o),r={};
 for(const key of ['pow','crit','haste','mastery','vers','pen'])r[key]=cmp(B,dpsOf(c,t,mkS(key,80),o));
 const st=charStats(ch);
 out(JSON.stringify({k,g,a,b,base:Math.round(B.m),rating:st.sec.rating,power:st.power,r,w:KH_STAT_W[k]}))}}
