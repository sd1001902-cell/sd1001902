// 一晚连打：同一个存档、真的世界居民，从进门走到尾王，团灭真走复活，掉落真掷点，修理真扣钱。接在 raid.js 后面。
// ARG={seed,cls,ti,gear,crewIl:[lo,hi]|'outfit:T2',err,plan:[[dg,heroic],...],maxTry,weeks,sweep,verbose}
setTimeout=(f,ms)=>{if(!ms)queueMicrotask(f);return 1};loadGame();SND_ON=false;const A=Object.assign({seed:1,cls:'mage',ti:1,gear:'T1',err:.1,plan:[['youdu',false]],maxTry:12,weeks:1,hours:5},JSON.parse(ARG||'{}'));
let ERR=0,RR=()=>0,MIS=new WeakMap();
if(A.npow)KH_NIGHT_POW.normal=A.npow;
{const m0=mechDuty;mechDuty=function(g,u){
  if(u!==g.player||!ERR||!g.raid)return m0.apply(this,arguments);
  const t=raidCrewTask(g,u);if(t&&typeof t==='object'){if(!MIS.has(t))MIS.set(t,RR()<ERR);if(MIS.get(t))return 0}
  return m0.apply(this,arguments)};
 const r0=ntReacts;ntReacts=function(g,u,e){const d=r0.apply(this,arguments);if(u===g.player&&ERR&&!d.h8){d.h8=1;if(RR()<ERR){d.forgot=true;d.late=9}}return d}}
const rd=(v,k=1)=>+(+v).toFixed(k),mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
sceneRaidMap=()=>{};const LOG=[];const toasts={};{const t0=toast;toast=function(m){toasts[m]=(toasts[m]||0)+1;try{return t0.apply(this,arguments)}catch(e){}}}
const feeds={};{const f0=feed;feed=function(m){const k=String(m).replace(/\d+/g,'#').slice(0,40);feeds[k]=(feeds[k]||0)+1;try{return f0.apply(this,arguments)}catch(e){}}}
const residents=(lo,hi)=>{const w=SAVE.soc,t=socNow(),L=[];for(const z of w.P){if(z.f!==CH.fac||socLv(w,z,t)<LV_CAP)continue;const il=khGuildIl(socEq(z,LV_CAP));if(il<lo||il>hi)continue;L.push({id:z.i,c:z.c,r:z.r,n:z.n,x:socSkill(z),o:0,src:'world',il,job:ksRoleP(z)})}return L};
function pickTeam(dg,h){
  const q={drafts:{},preferred:{},faces:new Map(),heroic:h};MEET.roster(q,dg,0);
  const [lo,hi]=A.crewIl||[0,99],P=residents(lo,hi),R=mkRng(A.seed*77+5),cnt={};
  q.B=q.B.map(m=>m?.self?m:null);
  for(let i=0;i<q.S.length;i++){if(q.B[i])continue;const r=q.S[i].r;
    const L=P.filter(m=>!q.B.some(b=>b&&b.id===m.id)&&TREE[m.c].some(t=>(t.role||'dps')===r)&&(r!=='dps'||(CREW_ROLE[m.c]||'dps')==='dps'||m.job==='dps')).map(m=>({...m,w:R()+(m.job===r?1:0)-(cnt[m.c]||0)*.5+(A.best?m.il*.1:0)})).sort((a,b)=>b.w-a.w);
    if(!L.length)throw Error('没人 '+r);const m=L[0];cnt[m.c]=(cnt[m.c]||0)+1;let sp=TREE[m.c].findIndex(t=>(t.role||'dps')===r);if(r==='dps'){const S=TREE[m.c].map((t,j)=>[t,j]).filter(([t])=>(t.role||'dps')==='dps').map(x=>x[1]);sp=S[Math.floor(R()*S.length)]}
    q.B[i]={...m,sp}}
  CH.meetStone=Object.assign(CH.meetStone||{}, {'10_0':q.B.map(m=>m.self?null:m),pick10:0});return q.B;
}
const who=u=>u.soc===undefined?null:khGuildPerson(u.soc,u.name,u.cls);
function crewState(g){
  const r=khGearRepair,mk=khEco.get('market'),B=g.party.filter(u=>u!==g.player),out={};
  const ps=B.map(who);
  out.res=ps.filter(Boolean).length;
  const w=B.map(u=>r.crewWear(u));out.wear=rd(mean(w.map(x=>x.min)),0);out.off=w.filter(x=>x.off).length;
  const gold=ps.map(p=>p?mk.resident(p.i,SAVE)?.gold:undefined).filter(v=>v!==undefined);out.gold=rd(mean(gold),0);out.gmin=gold.length?Math.min(...gold):null;
  const stock=ps.map(p=>p?mk.resident(p.i,SAVE)?.stock:null).filter(Boolean);out.stk={};for(const s of stock)for(const k of ['heal1','dry1','wake2','banquet4','pot4','repairbot4','sashimi2','cold4','steam3','roast3'])if(s[k])out.stk[k]=(out.stk[k]||0)+s[k];
  const rel=ps.map(p=>p&&CH.khRel?.people[p.i]).filter(Boolean);out.close=rd(mean(rel.map(x=>x.close)));out.trust=rd(mean(rel.map(x=>x.trust)));out.resp=rd(mean(rel.map(x=>x.respect)));
  out.rep=B.map(u=>crewRep({n:u.name,x:u.skill,id:u.soc,rep:u.rep})).reduce((a,k)=>(a[k]=(a[k]||0)+1,a),{});
  out.mine=Math.min(...(khEco.get('gearTrade')?.equipped(CH)??[]).map(x=>x.dur));out.mygold=CH.gold;
  out.brk=B.filter(u=>u.khBreak).length;
  return out;
}
const mast=(g,b)=>rd(mean(g.party.filter(u=>u!==g.player).map(u=>khCrewLevel(u.khCrewXP?.[raidCrewId(b)]))));
function lootAll(){
  const got=[];let guard=0;
  while(CH.khLoot?.length&&guard++<9){const k=CH.khLoot[0];
    for(const r of k.rolls){
      if(r.wing){continue}
      if(!r.decided){try{khRecheckNeeds(CH,k,r)}catch(e){}const it=ITEM[r.id],need=khCanNeed(CH,it)&&(isUp(CH,r.id)||it.setTier&&!hasItem(CH,r.id));khDecideRoll(CH,r,need?'need':khCanNeed(CH,it)?'greed':'pass')}
      const it=ITEM[r.id];got.push([it.n,it.il,r.won?'我':r.win>=0?'队友':'无',khCanNeed(CH,it)?1:0,isUp(CH,r.id)?1:0]);
      if(r.won){if(!khClaimRoll(CH,r,CH.bag.length<khBagCap(CH)?'bag':'hold'))got.push(['领不了 '+it.n])}
      else if(r.win>=0&&r.rolls[r.win]&&khRollUpgrade(CH,k,r,r.rolls[r.win]))khGuildGrant(CH,k,r,r.rolls[r.win],false);
      k.index++}
    if(k.rolls[0]?.teamMount)khAwardWing(CH,k.rolls[0].teamMount,'pass');
    CH.khLoot.shift();if(!CH.khLoot.length)delete CH.khLoot}
  return got}
let now0=0;
function pilot(g){ // 玩家：打的时候用熟练走位，没打就往下一个首领走，遇怪就开
  const p=g.player;if(!p.alive)return;
  if(raidFighting(g)){
    const n=g.night;if(['wolf','stone'].includes(n?.cast?.kind))dutyHold(p);
    botAI(g,p,TICK);if(g.tick%30===0&&g.khDuty)khRaidActive(g);
    const b=g.boss;if(b&&b.combat&&g.t-b.combatT>1&&!(p.cds[p.sk[SK_SLOTS]]>0))g.input.press.push(SK_SLOTS);
    g.input.mx=p.mx;g.input.my=p.my;return}
  p.ai.goal=null;g.input.mx=g.input.my=0;
  if(g.party.some(u=>!u.alive)||g.party.some(u=>u.hp<u.hpMax*.9)||g.calm<2)return;
  const e=raidPullTarget(g);
  if(NAVTO&&!NAVTO.alive)NAVTO=null;if(e&&(e.arena?dist(p,e)<600:dist(p,e)<(NAVTO?460:300))){if(e.arena)BOSSREADY=e;else{g.input.ntPullId=e.id;g.input.pull=1}return}
  if(g.tick%6===0){HUD.ctxOn=null;try{raidCtx()}catch(x){}const c=HUD.ctxOn;if(c&&!/开怪|开打|先击败/.test(c.s)){CTX[c.s]=(CTX[c.s]||0)+1;if(CTX[c.s]<4){c.fn();return}}
    if(c&&/先击败/.test(c.s)){const info={};raidPullTarget(g,info);const gd=info.guard;if(gd)NAVTO=gd}}
  const b=NAVTO||NEXT(g);if(!b)return;
  p.mx=p.my=0;navTo(g,p,b.x,b.y,NAVTO?150:205);g.input.mx=p.mx;g.input.my=p.my}
let BOSSREADY=null,CTX={},NAVTO=null;
const NEXT=g=>{const L=raidBosses(g.dgId).map(m=>g.bossU.find(u=>u.mob===m)).filter(u=>u&&u.alive);if(g.dgId==='night')return L.find(u=>{try{return ntUnlocked(g,u)}catch(e){return true}})||L[0];return L[0]};
const stepT={n:0};
function step(g){ // 一帧：走真实的结算
  clock.now+=(++stepT.n%3)?33:34;
  tickG(g);if(g.ev.length&&g.state==='play')crewEvents(g);
  if(g.ev.length||g.khMendAt)metaEvents();
  for(const e of g.ev)if(ONEV)ONEV(e,g);
  g.ev.length=0}
let ONEV=null;
async function raidNight(dg,h,wk){
  const why=dgWhy(dg,h);if(why){out(JSON.stringify({x:'skip',dg,h:h?1:0,why}));return}
  G=null;if(!CH.meetStone?.['10_0']||A.repick)pickTeam(dg,h);
  enterDungeon(dg,h);const g=G;if(!g)return out(JSON.stringify({x:'no',dg}));
  PAUSED=false;RR=mkRng(A.seed*31+7);ERR=A.err;CTX={};
  const t00=g.t,s0=crewState(g);let trash=0,tw=0,stuck=0,kills=0;
  out(JSON.stringify({x:'in',dg,h:h?1:0,wk,meet:!!g.meetTeam,team:g.party.map(u=>u.cls+u.tree+'/'+rd(u.il||u.gear?.il||0,0)+(u.soc!==undefined?'#':'')),pil:rd(charStats(CH).il),...s0}));
  let tries={},last=null,cur=null,hit={},deaths=[],lastX=g.player.x,lastY=g.player.y,lastMove=g.t,limit=g.t+3600*(A.hours||5);
  ONEV=(e,g)=>{if(e.k==='die'){const u=g.byId[e.u];if(u?.team===0&&cur)deaths.push((u===g.player?'我':roleOf(u)[0])+Math.round(g.t-cur.t0)+(e.n?':'+e.n:''))}
    if(e.k==='khShockWarning'&&cur)cur.str.push((e.reason||'').split(' · ')[0]);if(e.k==='khMendBot')out(JSON.stringify({x:'bot',n:e.n,cost:e.cost}))};
  while(g.t<limit){
    if(g.state==='done'||g.result==='win'&&g.state!=='play'&&g.state!=='ending')break;
    if(g.state==='ending'){step(g);if(PEND&&!PEND.boss)PEND=null;if(PEND?.boss){lootNow();PEND=null}continue}
    BOSSREADY=null;
    if(g.state==='play')pilot(g);
    const b=BOSSREADY;
    if(b&&!cur){
      if(A.before)await A.before;
      tries[b.mob]=(tries[b.mob]||0)+1;if(HOOK.pre)await HOOK.pre(g,b,tries[b.mob]);
      g.input.pull=1;g.input.ntPullId=b.id;
      cur={b,t0:g.t,str:[],m0:mast(g,b.mob),d0:new Map(g.party.map(u=>[u.id,u.dmg])),st:crewState(g)};deaths=[]}
    step(g);
    if(cur&&!cur.b.combat&&g.t-cur.t0>3&&cur.b.alive&&g.state==='play'&&!raidFighting(g)){out(JSON.stringify({x:'reset',b:cur.b.mob,t:rd(g.t-cur.t0)}));cur=null}
    if(cur&&(!cur.b.alive||g.state==='wipe')){
      const win=!cur.b.alive,T=Math.max(1,g.t-cur.t0),st=crewState(g);let note='';
      if(!win){try{note=khWipeHTML(g)}catch(e){note='ERR '+e.message}}
      const line={x:'b',dg,h:h?1:0,wk,b:cur.b.mob,k:tries[cur.b.mob],w:win?1:0,t:rd(T,0),hp:win?0:rd(cur.b.hp*100/cur.b.hpMax,0),d:deaths.length,why:win?undefined:(g.bpWhy||g.night?.reason||g.night?.failure||(g.khDuty?.rage?.expired?'狂暴':'团灭')),str:cur.str.slice(0,5),dl:deaths.slice(0,5),xp:cur.m0,team:rd(g.party.reduce((s,u)=>s+u.dmg-cur.d0.get(u.id),0)/T,0),me:rd((g.player.dmg-cur.d0.get(g.player.id))/T,0),wear0:cur.st.wear,off0:cur.st.off,mend:g.khMend?[g.khMend.n,g.khMend.cost,g.khMend.low]:null,gold:st.gold,gmin:st.gmin,close:st.close,trust:st.trust,mine:st.mine,mg:CH.gold,ask:st.brk,save:khSerialize(SAVE).length,at:rd((g.t-t00)/60,0),note:A.verbose?String(note).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').slice(0,260):undefined};
      if(win){kills++;if(PEND?.boss||CH.khLoot?.length){line.loot=lootNow()}PEND=null}else line.ask=crewState(g).brk;
      out(JSON.stringify(line));last=cur;cur=null;
      if(!win){PEND=null;g.khMend=null;if(HOOK.wipe)await HOOK.wipe(g,last.b,tries[last.b.mob]);
        if(tries[last.b.mob]>=(A.maxTry||12)){if(A.giveUp==='skip'){ // 打不过去：直接算过，继续看后面的
            khRegroup();PAUSED=false;out(JSON.stringify({x:'giveup',b:last.b.mob}));kill(g,last.b,g.player);for(const e of g.units.filter(u=>u.alive&&u.m7main===last.b.id))kill(g,e,g.player);step(g);lootNow();PEND=null;continue}break}
        khRegroup();PAUSED=false;selfFix(g)}
      await khEco.get('market').prepare();
      lastMove=g.t}
    if(g.state==='wipe'&&!cur){trash++;PEND=null;khRegroup();PAUSED=false;lastMove=g.t;if(trash>12){out(JSON.stringify({x:'trashwipe'}));break}}
    if(len2(g.player.x-lastX,g.player.y-lastY)>25||raidFighting(g)){lastX=g.player.x;lastY=g.player.y;lastMove=g.t}
    if(g.t-lastMove>25&&g.state==='play'){const nb=NEXT(g);stuck++;if(!nb)break;out(JSON.stringify({x:'stuck',at:[rd(g.player.x,0),rd(g.player.y,0)],to:nb.mob,ctx:HUD.ctxOn?.s}));
      g.party.forEach((u,i)=>{u.x=u.px=nb.x+(i%5-2)*55;u.y=u.py=nb.y+230+Math.floor(i/5)*45});for(const e of g.units)if(e.team===1&&e.alive&&e.pk&&dist(e,nb)<900)e.alive=false;lastMove=g.t;if(stuck>14)break}
  }
  if(g.state==='done'||g.result==='win'){try{khPalFinish(g);crewAfterRun(g)}catch(e){out('!! 结算 '+e.message)}}
  const st=crewState(g);
  out(JSON.stringify({x:'end',dg,h:h?1:0,wk,kills,min:rd((g.t-t00)/60,0),trash,stuck,tries,...st,pil:rd(charStats(CH).il),bag:CH.bag.length,wkdone:raidWeek(CH,h).done.length,save:khSerialize(SAVE).length,ctx:CTX}));
  saveGame();G=null;PEND=null;
  function lootNow(){const L=lootAll();equipBest(CH);try{syncHero()}catch(e){}return L}
}
const HOOK={};let FIX={n:0,cost:0};
function selfFix(g){if(A.fix===0)return;const r=khGearRepair,eq=khEco.get('gearTrade').equipped(CH),min=Math.min(...eq.map(x=>x.dur));if(min>=50)return;const q=r.quote('city',CH);if(!q?.cost)return;const pay=Math.min(CH.gold,q.cost);CH.gold-=pay;for(const p of eq)p.dur=100;FIX.n++;FIX.cost+=q.cost;syncHero();out(JSON.stringify({x:'selffix',min,cost:q.cost,left:CH.gold}))}
async function main(){
  disk.clear();reseed(4000+A.seed*7919);clock.now=new Date(A.day||'2027-01-04T19:30').getTime();loadGame();G=null;SAVE.chars.length=0;
  const ch=kit(A.gear,A.cls,A.ti);ch.name='检查员';ch.lv=LV_CAP;ch.gold=A.gold??2000;addChar(ch);CH=ch;SAVE.cur=0;socWorld();
  CH.dg={...(CH.dg||{})};if(A.open)for(const d of ['youdu','tianqing','night'])for(const b of raidBosses(d))CH.dg[b]=1;
  await khEco.get('market').prepare();khEco.read(CH);
  if(HOOK.start)await HOOK.start();
  for(let w=0;w<A.weeks;w++){for(const [dg,h] of A.plan)await raidNight(dg,!!h,w);clock.now+=7*864e5}
  out(JSON.stringify({x:'fin',toasts:Object.entries(toasts).sort((a,b)=>b[1]-a[1]).slice(0,14),feeds:Object.entries(feeds).sort((a,b)=>b[1]-a[1]).slice(0,16)}));
}
