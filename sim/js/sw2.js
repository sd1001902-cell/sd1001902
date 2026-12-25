/* 每一点绿字值多少伤害：在饰品上多加 ADD 点某一项，看秒伤涨多少，换算成「一点主属性」的几倍。ARG={gear:[档],specs:[主修]} */
const A=JSON.parse(ARG||'{}'),ADD=A.add||40,ST=['pow','crit','haste','mastery','vers','pen','il'];
for(const gear of A.gear)for(const key of A.specs){const cls=key.slice(0,-1),ti=+key.slice(-1),o1=A.core??(gear==='T1'?0:1);
  const mk=stat=>{const ch=dress(cls,ti,{gear,core:o1,com:o1}),slot=SLOTS.find(s=>/trinket/.test(s)&&ch.eq[s]&&!ITEM[ch.eq[s]].khOrange)||SLOTS.find(s=>/ring|neck|belt|waist/.test(s)&&ch.eq[s]&&!ITEM[ch.eq[s]].khOrange);
    const it=ITEM[ch.eq[slot]],id='zz_'+stat;const c={...it,id,il:stat==='il'?it.il+10:it.il,green:{...(it.green||{})}};if(stat==='il'){}else if(stat==='pow')c.pow=(it.pow||0)+ADD;else if(stat!=='none')c.green[stat]=(c.green[stat]||0)+ADD;
    ITEM[id]=c;ch.eq[slot]=id;const s=charStats(ch);return s};
  const base={},r={key,gear,add:ADD};
  for(const stat of ['none',...ST]){const st=mk(stat);r[stat]=[];
    for(const n of [1,3]){let d=0;for(let s=0;s<(A.seeds||6);s++)d+=feel({cls},{secs:A.secs||120,seed:45119+1911*s,stats:st,drive:'best',n}).dps/(A.seeds||6);r[stat].push(Math.round(d))}}
  const w=ST.map(k=>[k,[0,1].map(i=>+((r[k][i]-r.none[i])/Math.max(1,r.pow[i]-r.none[i])).toFixed(2))]);r.w=Object.fromEntries(w);out(JSON.stringify(r))}
