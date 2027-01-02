// 箭头抽查：真实能掉到的散件，箭头亮的和不亮的各抽几件，换上打木桩
const NAME=id=>ITEM[id].n;
for(const k of A.specs){const [c,t]=pick(k);for(const [g,a,b] of A.gear){const ch=gearUp(c,t,g,a,b),base=charStats(ch),o={seeds:A.seeds||24,secs:150};
 const avgIl=base.il,cand=Object.values(ITEM).filter(it=>!it.setTier&&!it.khOrange&&!it.legend&&!khSealed(it)&&it.q>=2&&it.il>=avgIl-7&&it.il<=avgIl+5&&mayEquip(ch,it)&&khCanSlot(ch,it,khEquipSlot(ch,it))&&!SLOTS.some(s=>ch.eq[s]===it.id));
 reseed(77+t);const shuffled=cand.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]);
 const up=[],dn=[];for(const it of shuffled){ch.bag=[it.id];const u=isUp(ch,it.id);const slot=khEquipSlot(ch,it),d=itemScore(it,ch)-itemScore(khWornItem(ch,slot),ch);if(u&&up.length<(A.up||8))up.push([it,slot,d]);else if(!u&&d>-15&&dn.length<(A.dn||4))dn.push([it,slot,d])}
 ch.bag=[];const B=dpsOf(c,t,base,o);
 for(const [lab,L] of [['亮',up],['不亮',dn]])for(const [it,slot,d] of L){const old=ch.eq[slot],nx={...ch,eq:{...ch.eq,[slot]:it.id}};delete nx.khGear;const x=dpsOf(c,t,charStats(nx),o);
  out(JSON.stringify({k,g,lab,slot,old:NAME(old),oil:ITEM[old].il,it:NAME(it.id),il:it.il,score:+d.toFixed(1),d:cmp(B,x),dp:[it.pow-ITEM[old].pow,it.sta-ITEM[old].sta],gr:it.green,og:khGearView(ITEM[old],ch).green}))}}}
