// 长线：同一个存档连着推很多天，每天一两小时真打。要接在 raid.js 后面。ARG={days,seed,cls,ti,gear,tries,keys,field,repair,style,ticks}
const TQ=[];setTimeout=(f,ms)=>{TQ.push(f);return TQ.length};clearTimeout=()=>{};
const flush=()=>{let n=0;while(TQ.length&&n++<20000){try{TQ.shift()()}catch(e){}}return n};
const C={days:60,seed:1,cls:'mage',ti:1,gear:'T1',tries:3,keys:2,field:6,repair:1,alt:1,dumpEvery:1,start:'2027-01-04T19:30',skip:[],...JSON.parse(ARG)};
loadGame();SND_ON=false;disk.clear();disk.set('kh_party05_tut_raid','1');
reseed(9001+C.seed*7919);clock.now=new Date(C.start).getTime();loadGame();SAVE.chars.length=0;G=null;
const errs={};const guard=(k,f)=>{try{return f()}catch(e){const s=k+' '+String(e&&e.stack||e).split('\n').slice(0,3).join('|').slice(0,300);errs[s]=(errs[s]||0)+1;return undefined}};
const D0=socDayN(clock.now);
function mk(c,t,gear,name){const ch=outfit(gear,c,t);ch.name=name;ch.gold=3000;ch.qd.q11=1;addChar(ch);return ch}
const main=mk(C.cls,C.ti,C.gear,'检查员');const alt=mk('priest',1,'T0','检查小号');pickChar(0);
socWorld();ksEnsure(CH);guard('公会',()=>guildNew(CH,'试剑阁',0,0));
saveGame();khEco.get('market').prepare();flush();
// 每个居民、每个角色的数字按「去掉编号的路径」归并：个数、和、最小、最大、零的个数
const KEY=k=>/^\d+$/.test(k)||/[^\x00-\x7f]/.test(k)||/^(g-|c\d|nt_|tq_|yd_|t_|b_|k\d)/.test(k)||Object.hasOwn(ITEM,k)||Object.hasOwn(MOB,k)||/\d/.test(k)&&k.length>3||khEco.catalog[k]||Object.hasOwn(khEco.get('craft').recipes||{},k)?'*':k;
function flat(root){const M=new Map();const add=(p,v)=>{let a=M.get(p);if(!a)M.set(p,a=[0,0,Infinity,-Infinity,0]);a[0]++;a[1]+=v;if(v<a[2])a[2]=v;if(v>a[3])a[3]=v;if(!v)a[4]++};
  const walk=(v,p,d)=>{if(d>9)return;if(typeof v==='number')return add(p,v);if(typeof v==='boolean')return add(p,+v);if(!v||typeof v!=='object')return;
    if(Array.isArray(v)){add(p+'#',v.length);for(const x of v)walk(x,p+'[]',d+1);return}
    const ks=Object.keys(v);if(ks.some(k=>KEY(k)==='*'))add(p+'#',ks.length);for(const k of ks)walk(v[k],p+'.'+KEY(k),d+1)};
  walk(root,'',0);const o={};for(const [k,a] of M)o[k]=a.map(x=>Math.round(x*100)/100);return o}
const SZ=o=>{const r={};for(const k in o){const n=JSON.stringify(o[k])?.length||0;if(n>300)r[k]=n}return r};
const q05=a=>{a=a.slice().sort((x,y)=>x-y);const at=f=>a.length?a[Math.min(a.length-1,Math.floor(f*a.length))]:null;return [at(0),at(.1),at(.5),at(.9),a.at(-1)]};
function pop(){const W=SAVE.soc,b=SAVE.khMarket,cap=W.P.filter(p=>p.L>=LV_CAP),P=b?.people||[];
  const wear=[];for(const p of W.P)if(p.khWear)wear.push(Math.min(...Object.values(p.khWear).map(a=>a.dur)));
  return {n:W.P.length,cap:cap.length,lv:q05(W.P.map(p=>Math.floor(p.L))),gold:q05(P.map(p=>p.gold)),poor:P.filter(p=>p.gold<50).length,goldSum:P.reduce((s,p)=>s+p.gold,0),
   wearN:wear.length,wear:q05(wear),wear0:wear.filter(v=>!v).length,goal:q05(P.map(p=>p.goal)),capIl:q05(cap.map(p=>{try{return Math.round(socIl(p,LV_CAP)*10)/10}catch{return 0}})),
   orders:b?.orders.length,tick:b?.tick,turn:b?.turn,volume:b?.volume,on20:W.P.filter(p=>socOnline(W,p,socNow())).length,ev:W.ev.length,guildN:CH.guild?.mem.length,pts:CH.guild?.pts}}
function me(ch){return {n:ch.name,il:charStats(ch).il,gold:ch.gold,pot:ch.pot,bag:ch.bag.length,cap:khBagCap(ch),last:ch.last,xp:ch.xp,ess:ch.khEssence,sh:ch.khShards,ks:ch.keystone?.lv,best:ksScore(ch),wear:(()=>{const e=khGearTrade.equipped(ch);return e.length?Math.min(...e.map(p=>p.dur)):null})(),loot:ch.khLoot?.length||0,hold:ch.khHeld?.length,el:JSON.stringify(ch).length}}
let teamRows=[];
function crew(){const g=G;return g.party.filter(u=>u.kind==='bot').map(u=>{const p=SAVE.soc.P[u.soc],m=CH.crewMem?.[u.name];return {n:u.name,c:u.cls,soc:u.soc??-1,il:u.il||u.gear?.il,crit:+(u.crit||0).toFixed(3),pow:Math.round(u.pow),wear:khGearRepair.crewWear(u).min,gold:p&&SAVE.khMarket?.people[p.i]?.gold,xp:m?.master?Object.values(m.master).reduce((a,b)=>a+b,0):0,sk:+(u.skill||0).toFixed(2)}})}
const adv=s=>{clock.now+=s*1000};
// 脚本代打：和队友同一套脑子
drivePlayer=function(g,b,o){const p=g.player;if(!p.alive||!b.combat)return;if(['wolf','stone'].includes(g.night?.cast?.kind))dutyHold(p);botAI(g,p,TICK);if(g.tick%30===0&&g.khDuty)khRaidActive(g);
  const n=g.night;if(g.t-b.combatT>1&&!(p.cds[p.sk[SK_SLOTS]]>0)&&(b.mob!=='nt_dragon'||roleOf(p)==='tank'||n?.stage===1&&b.hp>b.hpMax*.86||n?.stage===4))g.input.press.push(SK_SLOTS);g.input.mx=p.mx;g.input.my=p.my};
function plan(dg,h,keep){if(C.fixed&&CH.meetStone?.['10_0']&&CH.meetStone['10_0'].filter(Boolean).length===9)return {seat:CH.meetStone['10_0'].filter(m=>m&&m.id!==undefined).length,pool:0,live:0};
  const q={drafts:{},preferred:{},faces:new Map(),heroic:h};MEET.roster(q,dg,0);
  const L0=q.pool.filter(m=>m.id!==undefined);const rest=q.pool.filter(m=>m.id===undefined);
  // 固定队：先用上次的人；空位先挑世界居民，再挑旅人
  q.B=q.B.map(m=>m);const old=(CH.meetStone?.['10_0']||[]);
  const jobs=m=>TREE[m.c].findIndex((t,j)=>(t.role||'dps')===m.need);
  for(const r of ['tank','heal','dps'])for(let i=0;i<q.S.length;i++){if(q.B[i]||q.S[i].r!==r)continue;
    const used=m=>q.B.some(b=>b&&(b.n===m.n||b.id!==undefined&&b.id===m.id));
    const ok=l=>l.filter(m=>!used(m)).map(m=>{const sp=(TREE[m.c][m.sp]?.role||'dps')===r?m.sp:TREE[m.c].findIndex(t=>(t.role||'dps')===r);return sp<0?null:{...m,sp}}).filter(Boolean);
    const L=ok(L0),R=ok(rest),same=m=>q.B.filter(b=>b&&b.c===m.c).length*1.5,use=L.length?L:R;if(!use.length)continue;q.B[i]=use.sort((a,b)=>(b.il-same(b))-(a.il-same(a)))[0]}
  if(q.B.some(m=>!m))guard('补位',()=>MEET.fill(q));
  CH.meetStone={...CH.meetStone,'10_0':q.B.map(m=>m?.self?null:m),pick10:0,pick5:0,pickKS:0};return {seat:q.B.filter(m=>m&&m.id!==undefined).length,pool:q.pool.length,live:L0.length}
}
function lootAll(){let guardN=0;const got=[];while(CH.khLoot?.length&&guardN++<40){const k=CH.khLoot[0];
  for(const r of k.rolls){if(!r.decided){khRecheckNeeds(CH,k,r);const it=ITEM[r.id],need=it&&khCanNeed(CH,it)&&(isUp(CH,r.id)||it.setTier&&!hasItem(CH,r.id));khDecideRoll(CH,r,need?'need':it&&khCanNeed(CH,it)?'greed':'pass')}
    if(r.won){const w=CH.bag.length<khBagCap(CH)?'bag':'hold';khClaimRoll(CH,r,w);got.push(r.id)}else if(r.win>=0&&khRollUpgrade(CH,k,r,r.rolls[r.win]))khGuildGrant(CH,k,r,r.rolls[r.win],false);k.index++}
  if(k.rolls[0]?.teamMount)khAwardWing(CH,k.rolls[0].teamMount,'pass');CH.khLoot.shift();if(!CH.khLoot.length)delete CH.khLoot}return got}
function wearUp(){const keep=G;G=null;equipBest(CH);sellJunk(CH);for(let i=CH.bag.length-1;i>=0&&CH.bag.length>32;i--){const it=ITEM[CH.bag[i]];if(it&&!it.setTier&&it.q<4&&!isUp(CH,it.id))sellAt(CH,i,true)}G=keep}
function fixMe(){if(!C.repair)return;G=null;const q=khGearRepair.quote('city',CH);if(q?.cost&&CH.gold>=q.cost)khGearRepair.repair('city',q,CH)}
const fights=[];
function fight(g,boss,k){
  const b=toBoss(g,boss);if(!b||!b.alive)return null;for(const u of g.party){u.alive=true;u.hp=u.hpMax}
  for(let i=0;i<400&&!b.combat;i++){if(i%20===0)pull(g,b);tickG(g);crewEvents(g);guard('meta',metaEvents);g.ev.length=0}
  const base=g.party.reduce((s,u)=>s+u.dmg,0),t0=g.t;let n=0;
  while(g.t-t0<(C.cap||420)&&g.state==='play'&&b.alive){guard('tick',()=>{drivePlayer(g,b,{});tickG(g);crewEvents(g);metaEvents()});g.ev.length=0;clock.now+=1000/30;n++}
  for(let i=0;i<6&&g.state!=='play';i++){}
  const t=Math.max(1,g.t-t0),win=!b.alive;return {boss,k,win,t:Math.round(t),hp:Math.round(Math.max(0,b.hp)*100/b.hpMax),dps:Math.round((g.party.reduce((s,u)=>s+u.dmg,0)-base)/t),dead:g.party.filter(u=>!u.alive).length,mend:g.khMend?{n:g.khMend.n,cost:g.khMend.cost,off:g.khMend.off}:null}
}
function raidNight(dg,h){
  G=null;if(dgWhy(dg,h)||raidFrom(CH,dg,h)<0)return 'no';const seat=plan(dg,h);
  const g=G=newDungeon(charStats(CH),dg,(C.seed*977+socDayN(clock.now)*131)&0xfffffff,{heroic:h,from:raidFrom(CH,dg,h),done:raidWeek(CH,h).done.slice()});g.bar=CH.bar;
  if(!meetApply(g))return 'meet';g.khPartyAt=socNow();guard('入队',()=>khRelEnter(g));khGearRepair.mendParty(g);const c0=crew(),res=[];
  for(const boss of raidBosses(dg)){if(raidWeek(CH,h).done.includes(boss))continue;let ok=false;
    for(let k=1;k<=C.tries&&!ok;k++){const r=fight(g,boss,k);if(!r)break;res.push(r);ok=r.win;PEND=null;
      if(!ok){if(g.state==='play'){for(const u of g.party)if(u.alive)kill(g,u,null);guard('wipe',()=>{g.state='wipe';g.ev.push({k:'wipe'});crewEvents(g);metaEvents();g.ev.length=0});PEND=null}guard('重来',()=>raidRespawn(g));g.state='play';for(const u of g.party){u.alive=true;u.hp=u.hpMax}adv(40)}
      else{lootAll();const s=G;G=null;wearUp();G=s;guard('换装',syncHero);adv(25)}}
    if(!ok)break;g.state='play';if(g.result)break;g.cleared=false}
  const c1=crew();G=null;return {dg,h,seat,res,c0,c1}
}
function keyRun(n){G=null;ksSync(CH);ksEnsure(CH);const K0=CH.keystone;if(!K0)return null;const q={drafts:{},preferred:{},faces:new Map(),heroic:false};
  const B=CH.meetStone?.['10_0']?.filter(Boolean)||[],mine=roleOfChar(CH),S=['tank','heal','dps','dps','dps'],mi=S.indexOf(mine),used=new Set();
  const team=S.map((r,j)=>{if(j===mi)return null;const L=B.filter(m=>(TREE[m.c][m.sp].role||'dps')===r&&!used.has(m));const m=L[n%Math.max(1,L.length)];if(m)used.add(m);return m});if(team.filter(Boolean).length!==4)return null;
  CH.meetStone.ks_0=team;const g=G=newDungeon(charStats(CH),K0.dg,(C.seed*31+socDayN(clock.now)*17+n)&0xffffff,{auto:true,ks:{lv:K0.lv,own:true}});g.bar=CH.bar;if(!meetApply(g))return null;guard('入队',()=>khRelEnter(g));khGearRepair.mendParty(g);
  const K=g.ks,c0=crew();let w=0;for(let i=0;i<45000&&!g.result;i++){guard('kstick',()=>{tickG(g);crewEvents(g);for(const e of g.ev)if(e.k==='clear'&&e.boss)khOrangeKsClear(CH,g,e.boss)});clock.now+=1000/30;if(g.state==='wipe'){khGearRepair.mendParty(g);if(++w>4)break;retryStage(g)}g.ev.length=0;if(ksTime(g)>K.limit*2)break}
  let res=null;if(K.res){res=guard('结算',()=>ksApply(CH,g))}else guard('放弃',()=>ksAbandon(CH,g));const c1=crew();G=null;wearUp();return {lv:K.lv,done:K.res?1:0,inT:res?.inTime?1:0,w,t:Math.round(ksTime(g)),c0:c0.filter(c=>c.soc>=0).length,wear:Math.min(...c1.map(c=>c.wear))}
}
function fieldRun(min){G=null;const r=guard('野外',()=>{const zs=Object.keys(ZONES).filter(z=>ZONES[z].areas?.length&&ZONES[z].lv[0]<=CH.lv),z=zs.at(-1),A=ZONES[z].areas,a=A.slice().sort((p,q)=>Math.abs(p.lv[1]-CH.lv)-Math.abs(q.lv[1]-CH.lv))[0];const g=G=newField(charStats(CH),CH.fac,(clock.now&0xfffffff),{auto:true,zone:z,at:[a.x,a.y]});g.bar=CH.bar;g.autoOpt={ax:a.x,ay:a.y,r:AUTO_R,mobs:null,hold:false};g.auto=true;const x0=CH.xp,m0=CH.gold;let die=0,kills=0;
  for(let i=0;i<min*1800;i++){tickG(g);for(const e of g.ev){if(e.k==='kill')kills++;if(e.k==='die'&&e.u===g.player.id)die++}metaEvents();g.ev.length=0;clock.now+=1000/30}return {z,kills,die,gold:CH.gold-m0}});G=null;return r}
const RAIDS=C.raids||[['youdu',false],['tianqing',false],['night',false],['youdu',true],['tianqing',true],['night',true],['youdu',false]];
for(let day=0;day<C.days;day++){
  const t0=realNow(),R={x:'d',day};
  const base=new Date(C.start).getTime()+day*864e5;if(clock.now<base)clock.now=base;
  if(C.skip.includes(day))continue;
  // 重开页面：从硬盘读档
  guard('读档',()=>{G=null;loadGame();pickChar(0)});
  R.rest=guard('休息',()=>{const r=idleCalc(CH,Date.now());return r?{h:+r.h.toFixed(1),add:r.added}:null});
  guard('社交',()=>{socDays(SAVE.soc,socDayN(clock.now));socTick()});saveGame();guard('市场',()=>khEco.get('market').prepare());flush();
  guard('箱',()=>{ksSync(CH);if(CH.ksChest){const slot=KS_CHEST_SLOTS.slice().sort((a,b)=>(ITEM[CH.eq[a]]?.il||0)-(ITEM[CH.eq[b]]?.il||0))[0];ksChestOpen(CH,slot);wearUp();R.chest=1}});
  guard('收人',()=>{const g=CH.guild;if(g?.app?.list?.length)for(const a of g.app.list.slice(0,3))if(!guildFull(g))guildAccept(CH,a.i)});
  fixMe();CH.pot=Math.max(CH.pot||0,10);
  R.key=[];for(let n=0;n<C.keys;n++){const k=guard('秘境',()=>keyRun(n));if(k)R.key.push(k);adv(60);guard('社交',()=>socTick())}
  const [dg,h]=RAIDS[day%7];let did=null;for(const [d2,h2] of [[dg,h],['youdu',false],['tianqing',false],['night',false]]){if(dgWhy(d2,h2))continue;did=guard('团本',()=>raidNight(d2,h2));break}
  if(did&&did.res){R.raid={dg:did.dg,h:did.h?1:0,seat:did.seat,f:did.res.map(r=>[r.boss,r.win?1:0,r.t,r.hp,r.dps,r.dead,r.mend?r.mend.cost:-1,r.mend?r.mend.off:0])};R.c0=did.c0;R.c1w=did.c1.map(c=>c.wear)}else R.raid=did;
  for(let m=0;m<12;m++){adv(60);guard('社交',()=>socTick())}
  if(C.field)R.field=fieldRun(C.field);
  G=null;fixMe();guard('市场',()=>khEco.get('market').prepare());flush();
  if(C.alt&&day%3===1){guard('小号',()=>{saveGame();pickChar(1);idleCalc(CH,Date.now());socTick();fixMe();ksEnsure(CH);R.altField=fieldRun(3);saveGame();pickChar(0)})}
  guard('社交',()=>socTick());const ok=saveGame();const raw=disk.get(SAVE_KEY);
  R.save=ok?raw.length:-1;R.real=JSON.stringify(SAVE).length;R.keysDisk=[...disk.entries()].map(([k,v])=>[k,v.length]).filter(a=>a[1]>2000);R.valid=guard('校验',()=>khEco.get('market').validWorld(SAVE));
  R.chk=guard('导入校验',()=>{khCheckImport(JSON.parse(JSON.stringify(SAVE)),true);return 1});if(!R.chk){R.badkit=[];const see=(kit,cls,who)=>{if(!kit?.reserve)return;const slots=new Set();for(const id of kit.reserve){const it=ITEM[id],key=it?.slot+':'+(it?.setTier||0);const w=!it?'没这件':it.q===4?'橙装':!KH_CREW_PIECES.includes(it.slot)?'部位不对':kit.eq[it.slot]===id?'身上已经穿着同一件':!khCanSlot({cls,lv:LV_CAP,eq:kit.eq},it,it.slot)?'穿不上':slots.has(key)?'同阶重复':'';slots.add(key);if(w)R.badkit.push([who,cls,id,w,it?.slot,kit.eq[it?.slot],JSON.stringify((kit.log||[]).slice(0,2)).slice(0,260)])}};for(const p of SAVE.soc.P)see(p.kit,p.c,p.n+'#'+p.i+(CH.guild.mem.some(m=>m.i===p.i)?'·会员':''));for(const k in CH.khCrewGear||{})see(CH.khCrewGear[k],k.split('|')[1]||'mage',k)}
  R.sz=SZ(SAVE.soc);R.szc=SZ(SAVE.chars[0]);R.szm=SZ(SAVE.khMarket||{});R.pop=pop();R.me=me(SAVE.chars[0]);R.alt=me(SAVE.chars[1]);R.sec=+((realNow()-t0)/1000).toFixed(1);{const ids=new Set((SAVE.chars[0].meetStone?.['10_0']||[]).filter(Boolean).map(m=>m.id)),W=SAVE.soc,P=SAVE.khMarket.people,cap=W.P.filter(p=>p.L>=LV_CAP),T=cap.filter(p=>ids.has(p.i)),O=cap.filter(p=>!ids.has(p.i)&&p.a+p.ya>0);const m=(a,f)=>a.length?Math.round(a.reduce((s,p)=>s+f(p),0)/a.length*10)/10:null;R.cmp={tn:T.length,tg:m(T,p=>P[p.i].gold),og:m(O,p=>P[p.i].gold),ti:m(T,p=>socIl(p,LV_CAP)),oi:m(O,p=>socIl(p,LV_CAP)),tgoal:m(T,p=>P[p.i].goal),ogoal:m(O,p=>P[p.i].goal),tr:m(T,p=>P[p.i].reserve),tmin:Math.min(...T.map(p=>P[p.i].gold)),troll:m(T,p=>{const a=Object.values(P[p.i].tuned||{}).flat();return a.length?a.reduce((x,y)=>x+y,0)/a.length:0}),oroll:m(O,p=>{const a=Object.values(P[p.i].tuned||{}).flat();return a.length?a.reduce((x,y)=>x+y,0)/a.length:0})}}
  out(JSON.stringify(R));
  if(day%C.dumpEvery===0||day===C.days-1)out(JSON.stringify({x:'f',day,f:flat(SAVE)}));
}
out(JSON.stringify({x:'err',errs}));
