// 队友身上带着什么、肯不肯拿出来：真实世界居民组成的团，进本后逐个问一遍
const AA=JSON.parse(ARG);loadGame();SND_ON=false;const tot={teams:0,mates:0,res:0,banquet4:0,pot4:0,robot:0,mend:0,anyB:0,anyP:0,holdB:0,holdP:0,holdFood:0,holdOil:0,holdDawn:0,drum:0,case3:0,reasons:{}};
// 只挑有社交编号、有钱包的世界居民
function teamR(dg,i){const ch=outfit('T1','mage',1);ch.name='检查员';SAVE.chars.length=0;addChar(ch);CH=ch;socWorld();const q={drafts:{},preferred:{},faces:new Map(),heroic:false};MEET.roster(q,dg,0);const P0=q.pool;q.pool=P0.filter(m=>m.id!==undefined);tot.pool=(tot.pool||0)+P0.length;tot.real=(tot.real||0)+q.pool.length;MEET.fill(q);if(q.B.some(m=>!m)){q.pool=P0;MEET.fill(q)}CH.meetStone={'10_0':q.B,pick10:0};CH.crewMem={};delete CH.khReview}
for(let i=AA.from;i<AA.to;i++){
  reseed(1000+i*37);clock.now=new Date('2027-01-04T20:30').getTime()+i%7*864e5;teamR(AA.dg,i);socTick();
  const M=khEco.get('market');let r=M.trade(CH);for(let k=0;k<40&&!r.ok;k++){clock.now+=3000;r=M.trade(CH)}
  const g=startRaid(AA.dg,raidBosses(AA.dg)[0],45119+i,{heroic:false});tickG(g);g.ev.length=0;let b=0,p=0;tot.teams++;
  for(const u of g.party)if(u!==g.player){tot.mates++;const w=khRelFighter(g,u,false),a=w&&M.resident(w.i);if(a){tot.res++;const s=a.stock;tot.holdB+=!!s.banquet4;tot.holdP+=!!s.pot4;tot.holdFood+=!!(s.cold4||s.roast3||s.steam3||s.sashimi2);tot.holdOil+=!!(s.sun4||s.edge1);tot.holdDawn+=!!s.dawn4;const k=SAVE.khMarket.people[w.i].kits;tot.drum+=k.includes('drum4');tot.case3+=k.includes('case3')}
    const t=khAid.team(CH,g,u);for(const x of t.items)tot[x]=(tot[x]||0)+1;if(t.items.includes('banquet4'))b=1;if(t.items.includes('pot4'))p=1;if(!t.items.length)tot.reasons[t.reason.slice(0,14)]=(tot.reasons[t.reason.slice(0,14)]||0)+1}
  tot.anyB+=b;tot.anyP+=p;
}
out(JSON.stringify(tot));
