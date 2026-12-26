// 秘境：自己写的一趟。全自动，T2/T3 队，队友水平按 .63，词缀熟练 6。ARG={runs:[{dg,lv,gear,n,wk,ev}]}
loadGame();const A=JSON.parse(ARG),DSK=[...disk.entries()];
const clean=()=>{disk.clear();for(const [k,v] of DSK)disk.set(k,v);reseed(4111);loadGame();G=null};
if(A.pre)eval(A.pre);
const WK0=Date.UTC(2027,0,4,12);
function one(o,i){
  clean();const {dg,lv,gear='T2',cls='mage',ti=0}=o;reseed(2000+i*41);
  const ch=makeChar(cls,{tree:ti,gear});SAVE.chars.length=0;addChar(ch);CH=ch;socWorld();CH.crewMem={};CH.khCrewGear={};CH.crew=[];CH.meetStone={};
  const a=khOrangeId(cls,ti),b=khOrangeComId(cls);CH.khOrT={};ch.eq[ITEM[a].slot]=a;ch.khOrT[a]=1;if(gear!=='T2'){ch.eq[ITEM[b].slot]=b;ch.khOrT[b]=1}
  const role=roleOfChar(CH),S=['tank','heal','dps','dps','dps'],mine=S.indexOf(role);
  const want=[role==='tank'?null:['warrior',0],role==='heal'?null:['priest',0],...(role==='dps'?['hunter','rogue']:['mage','hunter','rogue']).map(c=>[c,c==='mage'?0:1])].filter(Boolean),used=new Set([CH.name]),plan=[];
  S.forEach((r,j)=>{if(j===mine){plan.push(null);return}const [c,sp]=want.shift();let m;for(let k=0;k<40;k++){m=crewPerson(crewName(Math.random,used),c);if(m.x>=.45)break}m.sp=sp;plan.push(m);
    const k={eq:outfit(gear,c,sp).eq,lv:LV_CAP,log:[],seen:[]},pr=khBotProfile(CH,m.id,m.n,m.c,m.r,LV_CAP);if(pr.key)CH.khCrewGear[pr.key]=k;else pr.p.kit=k});
  const seed=51001+i*1777,g=G=newDungeon(charStats(CH),dg,seed,{auto:true,ks:{lv,aff:o.aff||ksAffixes(lv,WK0+(((o.wk??i)%8))*6048e5)}});
  if(!meetApply(g,plan))throw Error('没组上');
  for(const u of g.party)if(u.kind==='bot'){const m=crewMem(u.name).ksm={};for(const d of KS_DG)for(const x of Object.keys(KS_AFF))m[d+'_'+x]=o.mas??6;u.ksName=null}
  reseed(seed);let dead=0,wipe=0,still=0,maxStill=0,px=0,py=0;const lim=ksLimit(dg,lv);
  for(let k=0;k<30*lim*3&&!g.result&&ksTime(g)<lim*2.2;k++){tickG(g);for(const e of g.ev){if(e.k==='die'&&g.byId[e.u]?.team===0)dead++;}g.ev.length=0;
    if(g.state==='wipe'){wipe++;if(wipe>=8)break;retryStage(g)}
    if(k%30===0){const p=g.party.find(u=>u.alive)||g.player,mv=Math.abs(p.x-px)+Math.abs(p.y-py);const fight=g.units.some(e=>e.team===1&&e.alive&&e.combat);if(mv<3&&!fight&&g.state==='play'&&!g.cleared)still++;else still=0;maxStill=Math.max(maxStill,still);px=p.x;py=p.y}
    if(maxStill>60)break}
  return {dg,lv,gear,i,done:g.result?1:0,t:Math.round(ksTime(g)),lim:g.ks.limit,in:g.ks.res?.inTime?1:0,dead,wipe,still:maxStill,st:g.state,stage:g.stageI,aff:ksAffixes(lv,WK0+(((o.wk??i)%8))*6048e5).join('+')};
}
if(!A.big)for(const o of A.runs)for(let i=o.from||0;i<(o.from||0)+(o.n||2);i++){try{out(JSON.stringify({tag:o.tag||'',...one(o,i)}))}catch(e){out('报错',o.dg,o.lv,i,String(e.stack||e).slice(0,300))}}
