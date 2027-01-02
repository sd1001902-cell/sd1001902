// 平权：玩家和同职业、同主修、同装备的队友站在同一支队里打同一个首领
loadGame();SND_ON=false;const DSK9=[...disk.entries()];
function team9(dg,cls,ti,gear,core,com,hero,skill){
  disk.clear();for(const [k,v] of DSK9)disk.set(k,v);loadGame();G=null;SAVE.chars.length=0;
  const ch=gearUp(cls,ti,gear,core,com);ch.name='检查员';addChar(ch);CH=ch;socWorld();
  const q={drafts:{},preferred:{},faces:new Map(),heroic:hero};MEET.roster(q,dg,0);MEET.fill(q);
  const used=m=>q.B.some(b=>b&&b.n===m.n);
  const k=q.B.findIndex((m,i)=>m&&!m.self&&q.S[i].r==='dps');const role=TREE[cls][ti].role||'dps';
  const twinSlot=role==='dps'?k:q.B.findIndex((m,i)=>m&&!m.self&&q.S[i].r===role);
  let tw=q.pool.find(m=>m.c===cls&&!used(m)&&m.id!==undefined)||q.pool.find(m=>m.c===cls&&!used(m))||q.B.find(m=>m&&!m.self&&m.c===cls);
  if(!tw)throw Error('没有同职业的人');
  const ex=q.B.findIndex(b=>b&&b.n===tw.n);if(ex>=0&&ex!==twinSlot)q.B[ex]=q.B[twinSlot];
  q.B[twinSlot]={...tw,sp:ti};
  for(const m of q.B)if(!m.self){if(skill!=null)m.x=skill;const profile=khBotProfile(CH,m.id,m.n,m.c,m.r,40);
    const mine=m===q.B[twinSlot],e=mine?{...ch.eq}:outfit(gear,m.c,m.sp).eq;
    const kk={eq:e,lv:40,log:[],seen:[],path:{core,common:com}};if(profile.key)(CH.khCrewGear||={})[profile.key]=kk;else profile.p.kit=kk}
  CH.meetStone={'10_0':q.B,pick10:0};CH.crewMem={};delete CH.khReview;return tw.n}
const snapU=u=>({pow:+(u.pow||0).toFixed(3),crit:+(u.crit||0).toFixed(3),hp:u.hpMax,arm:+(u.armor||0).toFixed(3),dmgP:+(u.dmgP||0).toFixed(3),has:+(u.sec?.haste||0).toFixed(3),mas:+(u.sec?.mastery||0).toFixed(3),ver:+(u.sec?.vers||0).toFixed(3),pen:+(u.sec?.pen||0).toFixed(3),w:u.sec?.weapon&&[u.sec.weapon.min,u.sec.weapon.max,u.sec.weapon.iv],sk:(u.sk||[]).join(','),regenK:u.regenK,dmgK:u.dmgK,fl:JSON.stringify(Object.fromEntries(Object.entries(u.flags||{}).sort())),mods:JSON.stringify(Object.fromEntries(Object.entries(u.mods||{}).sort()))});
function press9(g,p,b,st,i){ // 像真人：基础自动开着，键亮了 0.3 秒后按，好了的也按
  const now=glowMap(g,p);for(const id of now.keys())if(!(id in st.seen))st.seen[id]=g.t;for(const id in st.seen)if(!now.has(id)&&id[0]!=='~')delete st.seen[id];
  if(g.t<st.next)return;const bid=p.sk[SK_SLOTS];const L=[...now.keys()].filter(id=>g.t-st.seen[id]>=.3&&canPress(g,p,id)&&!(p.queue&&p.queue.id===id));const id=L.find(x=>x===bid)||L[0];
  if(id){g.input.press.push(p.sk.indexOf(id));st.next=g.t+.25}}
const M0=mobAI;
function run9(cls,ti,gear,core,com,play,seed,real){
  reseed(1000+seed*37);const dg=real?.dg||'youdu',boss=real?.boss||raidBosses('youdu')[0];const nm=team9(dg,cls,ti,gear,core,com,!!real?.h,real?.x);
  mobAI=real?M0:()=>{};const sd=45119+seed*1911;reseed(sd);const g=startRaid(dg,boss,sd,{heroic:!!real?.h,master:real?.master??12}),b=toBoss(g,boss),p=g.player;
  const tw=g.party.find(u=>u!==p&&u.name===nm);if(!tw)throw Error('双胞胎不在队里 '+nm+'/'+g.party.map(u=>u.name));
  const s0=[snapU(p),snapU(tw)];if(!real){b.hp=b.hpMax=1e10;b.combat=true;b.combatT=g.t;g.boss=b}
  if(play==='auto'){g.auto=true;g.manual=false}else{g.auto=false;g.manual=true}if(play==='glow'||play==='none')g.khBasic=true;
  pull(g,b);const st={seen:{},next:0};
  const step=()=>{if(!p.alive)return;
    if(play==='botice'){const pc=g.khProc&&khReady(g,'m_pyro');if(!p.cast&&!(p.gcd>0)&&!(p.cds.m_ice>0)&&p.res>=khSkillCost(g,p,'m_ice')&&!pc&&dist(p,b)-b.r<=CLS.mage.rng&&!(khReady(g,'m_chain',p))&&!khOrKeys(g,p).hot.has('m_chain')){p.mx=p.my=0;g.input.press.push(p.sk.indexOf('m_ice'))}else botAI(g,p,TICK);if(g.t>1&&!(p.cds[p.sk[SK_SLOTS]]>0))g.input.press.push(SK_SLOTS);g.input.mx=p.mx;g.input.my=p.my}
    else if(play==='bot'){botAI(g,p,TICK);if(g.t>1&&!(p.cds[p.sk[SK_SLOTS]]>0))g.input.press.push(SK_SLOTS);g.input.mx=p.mx;g.input.my=p.my}
    else if(play==='solo'){soloAI(g,p,TICK);if(g.t>1&&!(p.cds[p.sk[SK_SLOTS]]>0))g.input.press.push(SK_SLOTS);g.input.mx=p.mx;g.input.my=p.my}
    else if(play==='glow'){const R=CLS[p.cls].auto?.melee?p.r+MELEE_R-6:CLS[p.cls].rng-30,d=dist(p,b)-b.r;if(d>R&&!p.cast){moveTo(p,b.x,b.y,b.r+R-6);g.input.mx=p.mx;g.input.my=p.my}else g.input.mx=g.input.my=0;press9(g,p,b,st)}};
  let sec=150,cast=[{},{}],err='';
  if(!real){const F=Math.round(sec/TICK);for(let i=0;i<F;i++){b.hp=Math.round(b.hpMax*(1-i/F*.98));for(const u of g.party){u.hp=Math.max(u.hp,u.hpMax*.9);}step();try{tickG(g)}catch(e){err=String(e.stack).slice(0,300);break}
    for(const e of g.ev)if(e.k==='sk'){if(e.u===p.id)cast[0][e.id]=(cast[0][e.id]||0)+1;if(e.u===tw.id)cast[1][e.id]=(cast[1][e.id]||0)+1}g.ev.length=0}
    return {k:cls+ti,play,seed,p:Math.round(p.dmg/sec),t:Math.round(tw.dmg/sec),hp:Math.round(p.heal/sec),ht:Math.round(tw.heal/sec),s0,cast,err,alive:[p.alive,tw.alive],oth:g.party.filter(u=>u!==p&&u!==tw&&roleOf(u)==='dps').map(u=>[u.cls+(u.flags.khBranch-1),Math.round(u.dmg/sec)])}}
  for(let i=0;i<60&&!b.combat;i++){tickG(g);crewEvents(g);g.ev.length=0}
  const drive0=drivePlayer;drivePlayer=step;const r=battle(g,b,{});drivePlayer=drive0;const T=Math.max(1,r.t);
  return {k:cls+ti,play,seed,boss,win:r.win?1:0,T,p:Math.round(p.dmg/T),t:Math.round(tw.dmg/T),pd:p.alive,td:tw.alive,mis:tw.mis}}
let n=0;
for(const k of A.specs){const [c,t]=pick(k);for(const play of A.plays)for(let s=0;s<(A.seeds||3);s++){let r;try{r=run9(c,t,A.gear||'T3',A.core??2,A.com??1,play,s,A.real)}catch(e){out(JSON.stringify({k,play,s,fail:String(e.stack||e).slice(0,400)}));continue}
  if(r.s0){const [x,y]=r.s0,df={};for(const q in x)if(JSON.stringify(x[q])!==JSON.stringify(y[q]))df[q]=[x[q],y[q]];r.df=s===0&&play===A.plays[0]?df:undefined;delete r.s0}
  if(s)delete r.cast;out(JSON.stringify(r))}}
