// 同种子逐项对照：五人本、秘境、竞技场、战场、野外。每 15 拍把全场坐标血量资源揉成一个指纹。ARG={five:[],ks:[],pvp:n,field:n}
loadGame();const A=JSON.parse(ARG),D0K=[...disk.entries()];
const clean=()=>{disk.clear();for(const [k,v] of D0K)disk.set(k,v);reseed(4111);loadGame();G=null};
const mixer=()=>{let h=7,first=0;const L=[];return {add(g){h=Math.imul(h^fightHash(g),0x9E3779B1)+0x7F4A7C15|0;L.push(h>>>0)},get v(){return h>>>0},L}};
const setup=(cls,ti,gear,seed)=>{clean();reseed(seed);const ch=makeChar(cls,{tree:ti,gear});SAVE.chars.length=0;addChar(ch);CH=ch;socWorld();const a=khOrangeId(cls,ti);CH.khOrT={};if(gear!=='T0'){CH.eq[ITEM[a].slot]=a;CH.khOrT[a]=1}return ch};
const emit=(tag,g,m,x={})=>out(JSON.stringify({tag,h:m.v,n:m.L.length,k:m.L.filter((_,i)=>i%200===0),t:+g.t.toFixed(2),d:g.party.map(u=>Math.round(u.dmg)),st:g.state+g.result,...x}));
const run=(tag,f)=>{try{f()}catch(e){out(JSON.stringify({tag,fail:String(e.stack||e).slice(0,400)}))}};
for(const o of A.five||[])run('五人本 '+o.dg+' '+o.cls+o.ti+' '+o.i,()=>{
  setup(o.cls,o.ti,o.gear,2000+o.i*41);const g=G=newDungeon(charStats(CH),o.dg,777+o.i*31,{auto:!o.manual});if(o.crew)crewDress?.(g);reseed(5);const m=mixer();let w=0;
  for(let k=0;k<30*1500&&!g.result;k++){if(o.manual&&g.player.alive&&g.units.some(e=>e.team===1&&e.alive&&e.combat)){botAI(g,g.player,TICK);g.input.mx=g.player.mx;g.input.my=g.player.my}tickG(g);if(k%15===0)m.add(g);g.ev.length=0;if(g.state==='wipe'){if(++w>5)break;retryStage(g)}}
  emit('五人本 '+o.dg+' '+o.cls+o.ti+' '+o.i,g,m,{w})});
const WK=Date.UTC(2027,0,4,12);
for(const o of A.ks||[])run('秘境 '+o.dg+' '+o.lv+' '+o.cls+o.ti+' '+o.i,()=>{
  const ch=setup(o.cls,o.ti,o.gear,2000+o.i*41);CH.crewMem={};CH.khCrewGear={};CH.crew=[];CH.meetStone={};
  const role=roleOfChar(CH),S=['tank','heal','dps','dps','dps'],mine=S.indexOf(role),used=new Set([CH.name]),plan=[];
  const want=[role==='tank'?null:['warrior',0],role==='heal'?null:['priest',0],...(role==='dps'?['hunter','rogue']:['mage','hunter','rogue']).map(c=>[c,c==='mage'?0:1])].filter(Boolean);
  S.forEach((r,j)=>{if(j===mine){plan.push(null);return}const [c,sp]=want.shift(),m=crewPerson(crewName(Math.random,used),c);m.sp=sp;plan.push(m);const k={eq:outfit(o.gear,c,sp).eq,lv:LV_CAP,log:[],seen:[]},pr=khBotProfile(CH,m.id,m.n,m.c,m.r,LV_CAP);if(pr.key)CH.khCrewGear[pr.key]=k;else pr.p.kit=k});
  const seed=51001+o.i*1777,g=G=newDungeon(charStats(CH),o.dg,seed,{auto:true,ks:{lv:o.lv,aff:ksAffixes(o.lv,WK+o.i%8*6048e5)}});if(!meetApply(g,plan))throw Error('没组上');
  reseed(seed);const m=mixer();let w=0;const lim=ksLimit(o.dg,o.lv);
  for(let k=0;k<30*lim*3&&!g.result&&ksTime(g)<lim*2.2;k++){tickG(g);if(k%15===0)m.add(g);g.ev.length=0;if(g.state==='wipe'){if(++w>=8)break;retryStage(g)}}
  emit('秘境 '+o.dg+' '+o.lv+' '+o.cls+o.ti+' '+o.i,g,m,{w})});
const SP=[];for(const c of Object.keys(TREE))for(let t=0;t<3;t++)SP.push([c,t]);
for(let i=0;i<(A.arena||0);i++){const [c,t]=SP[i%18];run('竞技场 '+c+t+' '+i,()=>{
  const ch=setup(c,t,['T0','T1','T3'][i%3],3000+i*13),[c2,t2]=SP[(i*7+5)%18];const g=G=newArena(arenaStats(ch),arenaFoe(ch,mkRng(9+i),{cls:c2,tree:t2,tier:i%4}).ps,33+i,{lvl:i%4,lvlP:1});g.auto=true;reseed(9);const m=mixer();
  for(let k=0;k<30*200&&g.state!=='done'&&!g.result;k++){tickG(g);if(k%15===0)m.add(g);g.ev.length=0}emit('竞技场 '+c+t+' '+i,g,m)})}
for(let i=0;i<(A.bg||0);i++){const [c,t]=SP[(i*5)%18];run('战场 '+c+t+' '+i,()=>{
  const ch=setup(c,t,['T1','T3'][i%2],4000+i*13),T=bgTeams(ch,mkRng(8+i)),g=G=newBg(T.a,T.b,71+i,{});g.auto=true;reseed(9);const m=mixer();
  for(let k=0;k<30*240&&g.state!=='done'&&!g.result;k++){tickG(g);if(k%15===0)m.add(g);g.ev.length=0}emit('战场 '+c+t+' '+i,g,m)})}
for(let i=0;i<(A.field||0);i++){const [c,t]=SP[i%18];run('野外 '+c+t+' '+i,()=>{
  const ch=setup(c,t,['T0','T1','T2','T3'][i%4],5000+i*13);const g=G=newField(charStats(ch),ch.fac,91+i,{auto:true});reseed(9);
  const s=g.spawns[(i*17)%g.spawns.length];g.autoMob=null;g.player.x=g.player.px=s.x+120;g.player.y=g.player.py=s.y;g.autoOpt={ax:s.x,ay:s.y,r:500};const m=mixer();
  for(let k=0;k<30*120;k++){tickG(g);if(k%15===0)m.add(g);g.ev.length=0}emit('野外 '+c+t+' '+i,g,m)})}
