// 秘境新图整趟。ARG={runs:[{tag,dg,lv,gear,bg,cls,ti,wk|aff,mas,mode,ride,n,from,ign,team,plan}]}
// gear: T0..T3 普通无橙；后面加 c=一件核心一阶橙，x=核心通用各三阶；H 开头为英雄。mode: auto 全自动；guide 自己点怪选路、战斗交给全自动；key 脚本按键（手动模式）
loadGame();
const A=JSON.parse(ARG),DSK=[...disk.entries()];
const WK0=Date.UTC(2027,0,6,5);
SND_ON=false;LW=CSSW=880;LH=CSSH=420;sceneFiveMap=buildCity=paintLook=()=>{};
const clean=()=>{khLeaveAtlas();disk.clear();for(const [k,v] of DSK)disk.set(k,v);reseed(4111);loadGame();G=null};
if(A.pre)eval(A.pre);
function kitK(gear,cls,ti){      // 全身秘境装：K15 = 15 层掉的那档
  const m=/^K(\d+)([cx]?)$/.exec(gear),il=44+ +m[1],ch=outfit('T1',cls,ti);
  for(const s of SLOTS){let best=null;for(const id in ITEM){const it=ITEM[id];if(!it.ks||it.il!==il||!khCanSlot(ch,it,s))continue;if(s.endsWith('2')&&ch.eq[s.slice(0,-1)]===id)continue;const v=itemScore(it,ch);if(!best||v>best[1])best=[id,v]}if(best)ch.eq[s]=best[0]}
  ch.khOrT={};if(m[2]){const x=khOrangeId(cls,ti);ch.eq[ITEM[x].slot]=x;ch.khOrT[x]=m[2]==='x'?3:1}return ch;
}
function kit(gear,cls,ti){
  if(gear[0]==='K')return kitK(gear,cls,ti);
  const ch=outfit('T'+gear[1],cls,ti);
  if(gear[0]==='H')for(const s of SLOTS){const id=khHeroItemId(ch.eq[s]);if(id&&ITEM[id])ch.eq[s]=id}
  const o=gear[2],or=o==='c'?[1,0]:o==='x'?[3,3]:o==='d'?[1,1]:[0,0];ch.khOrT={};
  if(or[0]){const x=khOrangeId(cls,ti);ch.eq[ITEM[x].slot]=x;ch.khOrT[x]=or[0]}
  if(or[1]){const y=khOrangeComId(cls);ch.eq[ITEM[y].slot]=y;ch.khOrT[y]=or[1]}
  return ch;
}
const PATH=gear=>gear[0]==='K'?{core:/x$/.test(gear)?3:/c$/.test(gear)?1:0,common:0}:({core:gear[2]==='x'?3:/[cd]/.test(gear[2]||'')?1:0,common:gear[2]==='x'?3:gear[2]==='d'?1:0});
let IGN=null,CNT=null,MAS=6;
{const f=ksExperience;ksExperience=(g,u)=>g.ks.aff.length?f(g,u):(u===g.player&&khPartyAuto(g,u)?KH_MASTERY_CAP:MAS)}
      // IGN={aff,who}
const ignOn=(g,u,a)=>IGN&&(IGN.aff===a||IGN.aff==='*')&&(IGN.who==='all'||IGN.who==='me'&&u===g.player||IGN.who==='bots'&&u!==g.player);
{const f=ksRate;ksRate=(g,u,a)=>ignOn(g,u,a)?1:f(g,u,a)}
{const f=ksMove;ksMove=(g,u,dt,foes)=>{if(!IGN||!g.ks)return f(g,u,dt,foes);const F=g.ks.fire,P=g.ks.pools;if(ignOn(g,u,'bifang'))g.ks.fire=null;if(ignOn(g,u,'xiangliu'))g.ks.pools=[];
  const hi=ignOn(g,u,'high'),h=hi&&g.boss?.twHigh?.cast;if(h)g.boss.twHigh.cast=null;try{return f(g,u,dt,foes)}finally{g.ks.fire=F;g.ks.pools=P;if(h)g.boss.twHigh.cast=h}}}
{const f=ksTarget;ksTarget=(g,u,tg,foes)=>{if(!IGN||!g.ks)return f(g,u,tg,foes);const H=g.ks.has,s={...H};for(const a of ['taotie','xiangliu','xingtian','kunhua'])if(ignOn(g,u,a))delete H[a];
  try{if(ignOn(g,u,'kunhua')&&tg?.ksKun)return foes.find(q=>q.kind==='boss'&&!q.sumBy)||null;return f(g,u,tg,foes)}finally{Object.assign(H,s)}}}
{const f=ksBurstPlan;ksBurstPlan=(g,u,t)=>ignOn(g,u,'xingtian')?0:f(g,u,t)}
{const f=wantIntr;wantIntr=(g,u)=>{const e=g.ks&&g.intr&&g.byId[g.intr.eid];if(e?.bc?.ks&&(e.bc.twGuard?ignOn(g,u,'guard'):ignOn(g,u,'jiuying')))return null;return f(g,u)}}
{const f=ksIntr;ksIntr=(g,u,I,e,fr)=>e?.bc&&(e.bc.twGuard?ignOn(g,u,'guard'):ignOn(g,u,'jiuying'))?null:f(g,u,I,e,fr)}
const NAMES=['tank','heal','dps','dps','dps'];
const TEAM0={dps:[['warrior',0],['priest',0],['hunter',1],['rogue',1]],tank:[['priest',0],['mage',0],['hunter',1],['rogue',1]],heal:[['warrior',0],['mage',0],['hunter',1],['rogue',1]]};
function build(o,i){
  clean();const cls=o.cls||'mage',ti=o.ti||0,gear=o.gear||'T3',lv=o.lv,dg=o.dg,wk=(o.wk??i)%8;
  clock.now=WK0+wk*6048e5;reseed(2000+i*41+wk*7);
  const ch=kit(gear,cls,ti);ch.name='检查员';ch.lv=LV_CAP;ch.sex=i%2?'female':'male';SAVE.chars.length=0;addChar(ch);CH=ch;SAVE.cur=0;
  khPartyEquip(CH,ti,{eq:{...CH.eq},path:PATH(gear)},40);
  try{lvLearn(CH)}catch(e){}khMainBarRefresh(CH);CH.pot=3;socWorld();CH.crewMem={};CH.khCrewGear={};CH.crew=[];CH.meetStone={};
  CH.keystone={dg,lv,wk:weekKey(Date.now())};if(o.ride){CH.mounts={horse:{time:1}};CH.khSaddle='horse';CH.khMounted=1}
  const role=roleOfChar(CH),mine=NAMES.indexOf(role);let plan=[];
  const want=(o.team||TEAM0[role]).map(x=>x.slice()),used=new Set([CH.name]);
  if(role==='dps'&&!o.team){const alt=[['mage',0],['hunter',0]];for(const w of want.slice(2))if(w[0]===cls){const r=alt.find(a=>a[0]!==cls&&!want.some(z=>z[0]===a[0]));if(r){w[0]=r[0];w[1]=r[1]}}}
  NAMES.forEach((r,j)=>{if(j===mine){plan.push(null);return}const [c,sp]=want.shift();let m;for(let k=0;k<40;k++){m=crewPerson(crewName(Math.random,used),c);if(m.x>=(o.skill??.45))break}m.sp=sp;plan.push(m);
    if(o.real||o.crew)return;const K7=kit(o.bg||gear,c,sp),k={eq:K7.eq,path:PATH(o.bg||gear),khOrT:K7.khOrT,lv:LV_CAP,log:[],seen:[]},pr=khBotProfile(CH,m.id,m.n,m.c,m.r,LV_CAP);if(pr.key)CH.khCrewGear[pr.key]=k;else pr.p.kit=k});
  const seed=51001+i*1777+wk*97,aff=o.aff||ksAffixes(lv,Date.now());MAS=o.mas??6;
  const g=G=newDungeon(charStats(CH),dg,seed,{auto:o.mode!=='key',ks:{lv,aff}});g.bar=CH.bar;if(o.ride)khMountSync(g,CH);hudLayout();afterStage();hudMeta();
  if(o.crew==='apply'){const ap=ksApplicants(),need=ksNeedRoles(),ids=[];for(const r of need){const c=ap.filter(a=>a.r===r&&!ids.includes(a.i)).sort((x,y)=>o.pickLow?x.il-y.il:y.il-x.il)[0];if(c)ids.push(c.i)}g.crewIds=ids.length;if(ids.length<4)throw Error('申请的人不够 '+ids.length);if(ksTeamApply(g,ids)!==4)throw Error('没组上')}
  else if(o.crew==='visit'){const p2=[];NAMES.forEach((r,j)=>{if(j===mine){p2.push(null);return}const m=plan[j];p2.push({...m})});if(!meetApply(g,p2))throw Error('没组上')}
  else if(!meetApply(g,plan))throw Error('没组上');
  if(!o.keep)for(const u of g.party)if(u.kind==='bot'){const m=crewMem(u.name).ksm={};for(const d of KS_DG)for(const x of Object.keys(KS_AFF))m[d+'_'+x]=o.mas??6;u.ksName=null}
  if(o.mode==='key'){khSetMode(0);g.khBasic=false}
  reseed(seed);return {g,wk,aff,seed};
}
const r1=x=>Math.round(x*10)/10;
function trip(o,i){
  const {g,wk,aff,seed}=build(o,i),k=g.ks,q=g.tw,b=q.bossGroups,lim=k.limit;IGN=o.ign?{aff:o.ign[0],who:o.ign[1]||'all'}:null;
  const team=g.party,E={},W=[],D={},Z={},kb=[],route=[],seen=new Set();let tail=null,still=0,maxStill=0,maxStillAt='',px=0,py=0,fightT=0,bossT=0,walk=0,lag=0,maxLag=0,lagN='',noD=0,maxNo=0,noAt='',ld=0,multi=0,maxMulti=0,pets=0,tank0=0,minT=1,err='',jump=0,mix=[0,0,0];
  const nav=o.mode==='guide'||o.mode==='key'?navigator2(g,o):null,P=o.mode==='key'?keys(g,o):null;
  for(let t=0;t<30*lim*3&&g.state!=='done'&&ksTime(g)<lim*(o.cap||2.2);t++){
    if(nav&&(!g.pull||nav.chain()))nav.act();if(P)P.act();
    tickG(g);twContext(g);
    const z=rooms[q.where].name,bs=g.boss?.alive&&g.boss.combat;Z[bs?g.boss.mob:z]=(Z[bs?g.boss.mob:z]||0)+1/30;
    for(const e of g.ev){if(P)P.event?.(e);
      if(e.k==='die'){const u=g.byId[e.u];if(u?.team===0&&team.includes(u)){const w=(bs?g.boss.mob:z)+':'+(u===g.player?'我':roleOf(u));D[w]=(D[w]||0)+1}}
      if(e.k==='clear'){kb.push(e.boss+':'+Math.round(ksTime(g))+':'+k.sup/100);if(e.last)tail={t:Math.round(ksTime(g)),sup:k.sup/100}}
      if(e.k==='twBreach')E['wall_'+e.by]=1;if(e.k==='enrage')E['enrage_'+(g.byId[e.u]?.mob||'')]=(E['enrage_'+(g.byId[e.u]?.mob||'')]||0)+1;
      if(e.k.startsWith('ks')&&e.k!=='ksSup'&&e.k!=='ksHeal'){const n=e.k==='ksBoom'&&!e.n?'boomSafe':e.k==='ksBroken'?(g.byId[e.u]?.twGuard?'gBroken':'jBroken'):e.k==='ksHighResult'?(e.ok?'highOk':'highBad'):e.k;E[n]=(E[n]||0)+1;if(n==='highBad')E.highFail=(E.highFail||0)+e.fail}
    }
    metaEvents();g.ev.length=0;
    for(let j=0;j<q.beaten.length;j++)if(q.beaten[j]&&!seen.has(j)){seen.add(j);route.push(j)}
    if(g.state==='wipe'){W.push((bs||g.boss?g.boss?.mob:z)+'');if(W.length>=(o.wipes||6))break;if(q.autoRetryAt)q.autoRetryAt=0;khRegroup();if(o.mode!=='key'){g.auto=true;g.manual=false}continue}
    const f=g.units.some(e=>e.team===1&&e.alive&&e.combat);if(f){fightT+=1/30;if(bs)bossT+=1/30}else if(k.go)walk+=1/30;
    if(t%30===0){
      const p=team.find(u=>u.alive)||g.player,mv=Math.abs(g.player.x-px)+Math.abs(g.player.y-py),dd=team.reduce((s,u)=>s+u.dmg,0);
      if(mv<3&&!f&&g.state==='play'&&!g.cleared)still++;else still=0;if(still>maxStill){maxStill=still;maxStillAt=z}
      if(f&&dd-ld<1)noD++;else noD=0;if(noD>maxNo){maxNo=noD;noAt=bs?g.boss.mob:z}ld=dd;px=g.player.x;py=g.player.y;
      const al=team.filter(u=>u.alive),L=al.length>2&&al.find(u=>al.every(v=>v===u||dist(u,v)>750));if(L){lag++;if(lag>maxLag){maxLag=lag;lagN=(L===g.player?'我':L.cls+roleOf(L))+'@'+z}}else lag=0;
      if(f){const s=new Set();for(const e of g.units)if(e.team===1&&e.alive&&e.combat&&e.twIdx!=null)s.add(e.twIdx);maxMulti=Math.max(maxMulti,s.size);mix[Math.min(2,Math.max(0,s.size-1))]++;minT=Math.min(minT,g.tank.hp/g.tank.hpMax)}
      for(const u of team){if(!Number.isFinite(u.hp+u.x+u.y))throw Error('坐标血量不是数 '+u.cls);if(u.alive&&khAtlas(g).solid(...plane(u)))jump++}
    }
    if(maxStill>45||maxNo>60)break;
  }
  const R=v=>Object.fromEntries(Object.entries(v).map(([k,x])=>[k,Math.round(x)])),dm=team.reduce((s,u)=>s+u.dmg,0),rv=k.review||{};
  const out={dg:o.dg,lv:o.lv,gear:o.gear,cls:o.cls||'mage',ti:o.ti||0,wk,i,m:o.mode||'auto',ride:o.ride?1:0,aff:aff.join('+'),done:k.res?1:0,t:Math.round(ksTime(g)),raw:Math.round(k.go?g.t-k.t0:0),in:k.res?.inTime?1:0,up:k.res?.up??null,dead:k.deaths,W,D,sup:k.sup/100,tail,kb,packs:route.filter(j=>groups[j][3]).length,route,
    fight:Math.round(fightT),boss:Math.round(bossT),walk:Math.round(walk),still:maxStill,stillAt:maxStillAt,noD:maxNo,noAt,lag:maxLag,lagN,multi:maxMulti,mix,minT:+minT.toFixed(2),jump,E,Z:R(Z),me:+(g.player.dmg/Math.max(1,dm)).toFixed(3),dps:Math.round(dm/Math.max(1,fightT)),
    kick:rv.kick||0,miss:rv.miss||0,leaks:rv.leaks||{},pool:Math.round(rv.pool||0),fire:Math.round(rv.fire||0),area:Math.round(rv.area||0),pay:k.out?[k.out.item,ITEM[k.out.item]?.il,k.out.got,k.out.shard|0,k.out.weekShards|0,k.out.key?.lv]:null,st:g.state,at:rooms[q.where].name};
  if(o.dg==='ruins')out.relay=q.relay;
  if(o.gearlog)out.eq=team.map(u=>[u.cls,u.tree,khGuildIl(u===g.player?CH.eq:u.gear.eq),u.hpMax,u.flags.khOrT||0,u.flags.khOrComT||0]);
  IGN=null;return out;
}
// 选路：plan 给怪组顺序；没给就挑「离得近又顺路」的。只用点怪这一个入口，和手指点怪等价
function navigator2(g,o){
  const q=g.tw,a=khAtlas(g),b=q.bossGroups,p=g.player,k=g.ks,plan=(o.plan||[]).slice();let next=0,last=0;
  const alive=j=>q.loaded.has(j)&&!q.beaten[j]&&q.packs[j].some(e=>a.canPull(g,e)&&!e.combat);
  const near=j=>q.packs[j].filter(e=>a.canPull(g,e)&&!e.combat).sort((x,y)=>dist(p,x)-dist(p,y))[0];
  function pick(){
    for(const j of plan){if(q.beaten[j])continue;if(groups[j][3]&&k.sup>=KS_NEED)continue;if(alive(j))return near(j)}
    if(k.sup<KS_NEED){const L=[...q.loaded].filter(j=>groups[j][3]&&alive(j)).map(near).filter(Boolean).sort((x,y)=>dist(p,x)-dist(p,y));if(L[0])return L[0]}
    for(const z of [7,12,15])if(alive(b[z]))return near(b[z]);
    return null;
  }
  return {
    chain(){      // 眼前这批剩不多、坦克和治疗都稳，就先点下一批（会玩的人的连拉）
      if(!o.chain||!g.pull||q.activeBoss!=null)return false;
      const foes=g.units.filter(e=>e.team===1&&e.alive&&e.combat&&e.twIdx!=null);if(!foes.length||foes.some(e=>e.twGuard))return false;
      const hp=foes.reduce((s,e)=>s+e.hp,0)/foes.reduce((s,e)=>s+e.hpMax,0),h=g.party.find(u=>roleOf(u)==='heal');
      return foes.length<=2&&hp<.45&&g.tank.hp>g.tank.hpMax*.65&&h?.alive&&h.res>h.resMax*.35&&g.party.every(u=>u.alive&&u.hp>u.hpMax*.5);
    },
    act(){
      if(g.state!=='play'||!p.alive||p.cast||g.t<next)return;
      if((q.aim||q.destination)&&q.aim!==q.autoAim&&g.t-last<12)return;
      const e=pick();next=g.t+.4;if(!e)return;
      if(g.pull&&e.kind==='boss')return;
      last=g.t;a.target(e);
      if(g.pull&&dist(p,e)>300)a.walk?.(g,...plane(e));
    }};
}
