// 木桩：每个输出主修，逐样制品，同种子对照。ARG={specs:[..],secs,s,gear}
const A4=JSON.parse(ARG),T0=clock.now;{const k0=khCraftBonus;khCraftBonus=function(g,u,k){return k0(g,u,k)+(k==='haste'&&u?(u.khDrum?.06:0)+(u.khDawn?.10:0):0)}}
const CONDS={none:[],none2:[],dawn4:['dawn4'],dawn90:[],drum4:[],crit_oil:['sun4','sashimi2'],still_oil:['sun4','cold4'],back_oil:['sun4','roast3'],banq_oil:['sun4','banquet4'],guard:['guard4','scale4']};
for(const sp of SPEC){
  const key=sp.cls+sp.ti;if(A4.specs&&!A4.specs.includes(key))continue;if(sp.role!=='dps')continue;
  const row={};let ch;
  const fresh=()=>{SAVE.chars.length=0;ch=makeChar(sp.cls,{tree:sp.ti,gear:A4.gear||'T3'});
  if(!A4.noor){const a=khOrangeId(sp.cls,sp.ti),b=khOrangeComId(sp.cls);ch.eq[ITEM[a].slot]=a;ch.eq[ITEM[b].slot]=b;ch.khOrT={[a]:1,[b]:1}}};
  for(const c in CONDS){
    let sum=0,sq=0;fresh();
    for(let i=0;i<(A4.s||10);i++){
      clock.now=T0;CH=ch;
      const w={xp:{},stock:{},buffs:{},orders:{},bag:0,seq:0,at:T0};for(const id of CONDS[c])w.buffs[khEco.get('craft').recipes[id].slot]={id,start:T0};
      ch.khEco={v:1,mats:{},market:{},gather:{work:w}};
      const r=sim(ch,{secs:A4.secs||180,n:1,seed:88001+i*3571,mode:c==='auto_basic'?'basic':'manual',onTick:(g,p,b,k)=>{G=g;clock.now=T0+Math.round(g.t*1000);
        p.khDrum=c==='drum4'&&g.t<12;p.khDawn=c==='dawn90'&&g.t%90<15
      }});
      if(r.err)throw r.err;sum+=r.M.dps;sq+=r.M.dps**2;
    }
    const n=A4.s||10,m=sum/n;row[c]=[Math.round(m),Math.round(Math.sqrt(Math.max(0,sq/n-m*m)/Math.max(1,n-1)))];
  }
  out(JSON.stringify({spec:key,n:sp.n,row}));
}
