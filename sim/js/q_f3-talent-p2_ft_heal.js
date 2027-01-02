// 治疗 T2 力度试算：同一套阶、同一件橙装，T1 六件对 T2 六件（KH_SUIT_K 第二档试几个数）
if(!A.raw){const f=dealDmg;dealDmg=function(g,a,t,v,o){if(o&&o.raw===1&&g.dummyParty&&Object.keys(o).length===1)return f.call(this,g,a,t,v,{});return f.apply(this,arguments)}}
for(const k of A.specs){const [c,t]=pick(k);for(const K of A.ks){
 const go=(tier,q)=>{KH_SUIT_K[k]=[.5,q,.5];const ch=gearUp(c,t,tier,1,0);const H=[],D=[],B=[];for(let s=0;s<A.seeds;s++){const R=feel({cls:c},{secs:120,seed:45119+1911*s,stats:charStats(ch),drive:'best',party:K});H.push(R.heal);D.push(R.dead);B.push(R.hpSum/(120/TICK))}return {H,d:MEAN(D),b:MEAN(B)}};
 const a=go('T1',.5),L=A.q.map(q=>{const x=go('T2',q),d=x.H.map((v,i)=>v/a.H[i]-1),m=MEAN(d);return {q,pct:+(m*100).toFixed(1),se:+(Math.sqrt(MEAN(d.map(v=>(v-m)**2))/Math.max(1,d.length-1))*100).toFixed(1),d:+x.d.toFixed(1),b:+(x.b*100).toFixed(1)}}),z=go('T3',.5);
 out(JSON.stringify({k,K,raw:!!A.raw,t1:Math.round(MEAN(a.H)),d1:+a.d.toFixed(1),b1:+(a.b*100).toFixed(1),L,t3:+((MEAN(z.H)/MEAN(a.H)-1)*100).toFixed(1)}))}}
