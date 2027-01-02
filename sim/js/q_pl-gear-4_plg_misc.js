for(const k of A.specs){const [c,t]=pick(k),o={seeds:16};
 if(A.what==='roll'){const ch=gearUp(c,t,'T3',2,1);khGearEnsure(ch);const L=[];for(const v of [60,80,90,100]){for(const p of Object.values(ch.khGear.eq))if(p)p.roll=[v,v];L.push(dpsOf(c,t,charStats(ch),o))}
   out(JSON.stringify({k,roll:1,base80:Math.round(L[1].m),r60:cmp(L[1],L[0]),r90:cmp(L[1],L[2]),r100:cmp(L[1],L[3]),n:Object.values(ch.khGear.eq).filter(Boolean).length}))}
 if(A.what==='side'){const ch=gearUp(c,t,'T3',2,1),B=dpsOf(c,t,charStats(ch),o),cc={...ch,tal:{...ch.tal}};let n=0;for(const id in cc.tal)if(TAL[id].tree!==t){n+=cc.tal[id];delete cc.tal[id]}const X=dpsOf(c,t,charStats(cc),o);
   const B3=dpsOf(c,t,charStats(ch),{...o,n:3}),X3=dpsOf(c,t,charStats(cc),{...o,n:3});
   const hp=charStats(ch),hx=charStats(cc);out(JSON.stringify({k,side:n,one:cmp(X,B),three:cmp(X3,B3),hp:[hx.hpMax,hp.hpMax],arm:[hx.armor,hp.armor],names:Object.keys(ch.tal).filter(id=>TAL[id].tree!==t).map(id=>TAL[id].n+ch.tal[id]).join(' ')}))}
 if(A.what==='fit'){for(const x of A.rows){const ch=gearUp(c,t,x.g,x.g==='T2'?1:0,0),it=Object.values(ITEM).find(i=>i.n===x.it&&i.il===x.il&&khSlotBase(i.slot)===khSlotBase(x.slot));if(!it)continue;const s=khFitDamage(ch,{...ch.eq,[x.slot]:it.id});const m=/约 ([+-]?[\d.]+)%/.exec(s);out(JSON.stringify({k,g:x.g,it:x.it,slot:x.slot,lab:x.lab,score:x.score,real:x.d,say:m?+m[1]:null}))}}
}
