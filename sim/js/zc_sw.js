/* 接 h.js。绿字价值、套装价值。ARG={gear:[..],specs:[..],add,seeds,secs,n:[1,3]} */
const A=JSON.parse(ARG||'{}'),ADD=A.add||80,ST=['pow','crit','haste','mastery','vers','pen'];
const av=a=>a.reduce((x,y)=>x+y,0)/a.length;const SC0=khSuitCounts;let NOSET=0;khSuitCounts=function(ch,cls){return NOSET?[0,0,0,0]:SC0(ch,cls)};
function wear(cls,ti,gear,core,com){const ch=dress(cls,ti,{gear,core,com});if(gear==='T3'||gear==='H3'){const id='set3_'+cls+'_weapon';ch.eq.weapon=gear==='H3'?khHeroItemId(id):id}return ch}
for(const gear of A.gear)for(const key of A.specs){const cls=key.slice(0,-1),ti=+key.slice(-1),o1=gear==='T0'||gear==='T1'?0:1;
  const mkS=stat=>{const ch=wear(cls,ti,gear,o1,o1);if(stat==='noset'){NOSET=1;const s=charStats(ch);NOSET=0;return s}
    if(stat==='none')return charStats(ch);
    const slot=SLOTS.find(s=>/neck|wrist|back/.test(s)&&ch.eq[s]&&!ITEM[ch.eq[s]].khOrange&&!ITEM[ch.eq[s]].setTier),it=ITEM[ch.eq[slot]],id='zz_'+stat,c={...it,id,green:{...(it.green||{})}};
    if(stat==='pow')c.pow=(it.pow||0)+ADD;else c.green[stat]=(c.green[stat]||0)+ADD;ITEM[id]=c;ch.eq[slot]=id;return charStats(ch)};
  const r={key,gear,add:ADD,power:mkS('none').power,rating:mkS('none').sec.rating,d:{},hp:mkS('none').hpMax};
  for(const stat of ['none','noset',...ST]){const st=mkS(stat);r.d[stat]=[];
    for(const n of A.n||[1,3]){const v=[];for(let s=0;s<(A.seeds||12);s++)v.push(feel({cls},{secs:A.secs||120,seed:45119+1911*s,stats:st,drive:'best',n}).dps);r.d[stat].push(Math.round(av(v)))}}
  out(JSON.stringify(r))}
