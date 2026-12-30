// 队友水平（口碑）和真打出来的失误、倒地、用时对不对得上。ARG={dg,lv,gear,xs:[.3,.5,.7,.95],n,from}
loadGame();const A=JSON.parse(ARG),DSK=[...disk.entries()];
const clean=()=>{disk.clear();for(const [k,v] of DSK)disk.set(k,v);reseed(4111);loadGame();G=null};
const WK0=Date.UTC(2027,0,4,12);
function one(o,i,x){
  clean();const {dg,lv,gear='T2',cls='mage',ti=0}=o;reseed(2000+i*41);
  const ch=makeChar(cls,{tree:ti,gear});SAVE.chars.length=0;addChar(ch);CH=ch;socWorld();CH.crewMem={};CH.khCrewGear={};CH.crew=[];CH.meetStone={};
  const role=roleOfChar(CH),S=['tank','heal','dps','dps','dps'],mine=S.indexOf(role);
  const want=[['warrior',0],['priest',0],['mage',0],['hunter',1],['rogue',1]].slice(0,2).concat([['hunter',1],['rogue',1]]),used=new Set([CH.name]),plan=[];
  S.forEach((r,j)=>{if(j===mine){plan.push(null);return}const [c,sp]=want.shift();const m=crewPerson(crewName(Math.random,used),c);m.x=x;m.sp=sp;plan.push(m);
    const k={eq:outfit(gear,c,sp).eq,lv:LV_CAP,log:[],seen:[]},pr=khBotProfile(CH,m.id,m.n,m.c,m.r,LV_CAP);if(pr.key)CH.khCrewGear[pr.key]=k;else pr.p.kit=k});
  const seed=51001+i*1777,g=G=newDungeon(charStats(CH),dg,seed,{auto:true,ks:{lv,aff:ksAffixes(lv,WK0+(i%8)*6048e5)}});
  if(!meetApply(g,plan))throw Error('没组上');
  for(const u of g.party)if(u.kind==='bot'){crewMem(u.name).ksm={};u.ksName=null}
  reseed(seed);let dead=0,bd=0,wipe=0;const lim=ksLimit(dg,lv);
  for(let k=0;k<30*lim*2.4&&!g.result&&ksTime(g)<lim*2;k++){tickG(g);for(const e of g.ev){if(e.k==='die'&&g.byId[e.u]?.team===0){dead++;if(g.byId[e.u].kind==='bot')bd++}}g.ev.length=0;if(g.state==='wipe'){wipe++;if(wipe>=8)break;retryStage(g)}}
  const mis={hit:0,intr:0,die:0,gap:0,pull:0};for(const u of g.party)if(u.kind==='bot')for(const q in mis)mis[q]+=(u.mis?.[q]||0);
  const ver=g.party.filter(u=>u.kind==='bot').map(u=>crewVerdict(u,g).n);
  return {x,rep:crewRep({n:'z',x}),dg,lv,i,done:g.result||'',t:Math.round(ksTime(g)),lim,dead,bd,wipe,mis,ver};
}
for(const x of A.xs)for(let i=A.from||0;i<(A.from||0)+(A.n||3);i++){try{out(JSON.stringify(one(A,i,x)))}catch(e){out('报错',x,i,String(e.stack||e).slice(0,400))}}
