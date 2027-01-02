// 木桩：破晓药水、战鼓改前改后各主修多打多少。ARG={specs:[..],secs,s}
const A4=JSON.parse(ARG),T0=clock.now;{const k0=khCraftBonus;khCraftBonus=function(g,u,k){return k0(g,u,k)+(k==='haste'&&u?(u.khDrum?.06:0)+(u.khDawn?.10:0):0)}}
const CONDS={none:()=>[0,0],dawn90:t=>[t%90<15,0],drum90:t=>[0,t%90<12],dawn:()=>[1,0],drum:()=>[0,1]};
for(const t of [0,1,2])if(TREE.warlock?.[t]&&!SPEC.some(x=>x.cls==='warlock'&&x.ti===t))SPEC.push({cls:'warlock',ti:t,n:'术士·'+TREE.warlock[t].n,role:'dps'});
for(const sp of SPEC){
  const key=sp.cls+sp.ti;if(A4.specs&&!A4.specs.includes(key))continue;if(sp.role!=='dps')continue;
  const row={};let ch;
  const fresh=()=>{SAVE.chars.length=0;ch=makeChar(sp.cls,{tree:sp.ti,gear:A4.gear||'T3'});
   const a=khOrangeId(sp.cls,sp.ti),b=khOrangeComId(sp.cls);ch.eq[ITEM[a].slot]=a;ch.eq[ITEM[b].slot]=b;ch.khOrT={[a]:1,[b]:1}};
  for(const c in CONDS){
    let sum=0,sq=0;fresh();
    for(let i=0;i<(A4.s||10);i++){
      clock.now=T0;CH=ch;const r=sim(ch,{secs:A4.secs||180,n:1,seed:88001+i*3571,mode:'manual',onTick:(g,p)=>{G=g;const [a,b]=CONDS[c](g.t);p.khDawn=a;p.khDrum=b}});
      if(r.err)throw r.err;sum+=r.M.dps;sq+=r.M.dps**2
    }
    const n=A4.s||10,m=sum/n;row[c]=[Math.round(m),Math.round(Math.sqrt(Math.max(0,sq/n-m*m)/Math.max(1,n-1)))];
  }
  out(JSON.stringify({spec:key,n:sp.n,row}));
}
