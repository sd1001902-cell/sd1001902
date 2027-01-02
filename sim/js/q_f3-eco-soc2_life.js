(async()=>{
born();
const SET=(t,s)=>'set'+t+'_'+CH.cls+'_'+s;
drivePlayer=function(g,b,o){
  const p=g.player;if(!p.alive||!b.combat)return;
  if(['wolf','stone'].includes(g.night?.cast?.kind))dutyHold(p);
  botAI(g,p,TICK);if(g.tick%30===0&&g.khDuty)khRaidActive(g);const n=g.night;
  if(g.t-b.combatT>1&&!(p.cds[p.sk[SK_SLOTS]]>0)&&(b.mob!=='nt_dragon'||roleOf(p)==='tank'||n?.stage===1&&b.hp>b.hpMax*.86||n?.stage===4))g.input.press.push(SK_SLOTS);
  g.input.mx=p.mx;g.input.my=p.my;
};
function wear(){G=null;equipBest(CH);for(const id of [khOrangeId(CH.cls,A.ti),khOrangeComId(CH.cls)]){const bi=CH.bag.indexOf(id);if(bi>=0)equip(CH,bi)}
  const rows=khSpareRows(CH);if(rows.length){const gone=new Set(rows.map(r=>r.i));for(const r of rows)CH.khEssence=(CH.khEssence||0)+r.value;CH.bag=CH.bag.filter((_,i)=>!gone.has(i))}
  sellJunk(CH);for(let i=CH.bag.length-1;i>=0&&CH.bag.length>34;i--){const it=ITEM[CH.bag[i]];if(!it.setTier&&it.q<4&&!isUp(CH,it.id))sellAt(CH,i,true)}}
// 挑人：真的世界居民优先，装等不比自己高 3 点以上的里面挑好的
function pick(id,key){
  const q={drafts:{},preferred:{},faces:new Map(),heroic:false};MEET.roster(q,id,0);const mine=charStats(CH).il;
  for(const r of ['tank','heal','dps'])for(let i=0;i<q.S.length;i++){if(q.B[i]||q.S[i].r!==r)continue;
    const L=q.pool.filter(m=>!q.B.some(b=>b&&(b.n===m.n||b.id!==undefined&&b.id===m.id))).map(m=>{const sp=(TREE[m.c][m.sp]?.role||'dps')===r?m.sp:TREE[m.c].findIndex(t=>(t.role||'dps')===r);return sp<0?null:{...m,sp,il:khGuildOutfit(m,LV_CAP).il}}).filter(Boolean);
    const same=m=>q.B.filter(b=>b&&b.c===m.c).length*1.2,ok=L.filter(m=>m.il<=mine+(real(m)?(A.up??14):4)),use=ok.length?ok:[L.slice().sort((a,b)=>a.il-b.il)[0]];
    q.B[i]=use.sort((a,b)=>(real(b)?6:0)+b.il-same(b)-((real(a)?6:0)+a.il-same(a)))[0]}
  return q}
await pump(4000);const q=pick('youdu');const mates=q.B.filter(m=>!m.self);
CH.meetStone={'10_0':q.B.map(m=>m.self?null:m),pick10:0,pick5:0,pickKS:0};
const P=()=>SAVE.soc.P,res=m=>khBotProfile(CH,m.id,m.n,m.c,m.r,LV_CAP)?.p;
out('固定班底 '+mates.map(m=>m.n+'/'+m.c+'/'+(real(m)?'居民':'旅人')+'/'+khGuildOutfit(m,LV_CAP).il).join(' '));
if(A.guild){guildNew(CH,'青岚会',1,1);saveGame()}
const RUN={ks:0,ksok:0,raid:0,kill:0,wipe:0,firstk:[]},day=[];
function byRole(r){return mates.filter(m=>(TREE[m.c][m.sp].role||'dps')===r)}
function key(n){
  const mine=roleOfChar(CH),S=['tank','heal','dps','dps','dps'],me=S.indexOf(mine),used=new Set(),team=S.map((r,j)=>{if(j===me)return null;const L=byRole(r).filter(m=>!used.has(m));const m=L[n%L.length];used.add(m);return m});
  if(team.filter(Boolean).length!==4)return 0;CH.meetStone.ks_0=team;ksSync(CH);ksEnsure(CH);const K0=CH.keystone;
  const g=G=newDungeon(charStats(CH),K0.dg,A.w+dayN()*97+n,{auto:true,ks:{lv:K0.lv,own:true}});g.bar=CH.bar;g.khPartyAt=socNow();if(!meetApply(g))return 0;khRelEnter(g);const K=g.ks;let w=0;
  for(let i=0;i<300000&&!g.result;i++){tickG(g);beat(TICK);for(const e of g.ev)if(e.k==='clear'&&e.boss)khOrangeKsClear(CH,g,e.boss);if(g.state==='wipe'){khRelBattle(g,g.khWipe?.id||g.stage?.boss||'',false,false,g.khWipe?.left);if(++w>5)break;retryStage(g)}g.ev.length=0;if(ksTime(g)>K.limit*2)break}
  RUN.ks++;if(K.res){ksPayNow(g);if(K.res.inTime)RUN.ksok++}else ksAbandon(CH,g);SOC.run=null;const lv=K.lv,ok=K.res?.inTime?1:0;wear();return lv+(ok?'√':'×')}
function loot(boss,last){khQueueLoot(boss,last);const k=CH.khLoot?.[0];if(!k)return;let yld='';
  for(const r of k.rolls){for(const v of r.rolls)if(v.khYield)yld=v.n+' 让 '+ITEM[r.id].n;
    if(!r.decided){khRecheckNeeds(CH,k,r);const it=ITEM[r.id],need=khCanNeed(CH,it)&&(isUp(CH,r.id)||it.setTier&&!hasItem(CH,r.id));khDecideRoll(CH,r,need?'need':khCanNeed(CH,it)?'greed':'pass')}
    if(r.won)khClaimRoll(CH,r,CH.bag.length<khBagCap(CH)?'bag':'hold');else if(r.win>=0&&khRollUpgrade(CH,k,r,r.rolls[r.win]))khGuildGrant(CH,k,r,r.rolls[r.win],false);k.index++}
  if(k.rolls[0]?.teamMount)khAwardWing(CH,k.rolls[0].teamMount,'pass');try{socialLoot(k.rolls,boss)}catch(e){}CH.khLoot.shift();if(!CH.khLoot.length)delete CH.khLoot;if(yld)out('让装 第'+dayN()+'天 '+yld)}
let att=0;
function raid(dg,h,tries){
  let txt='';const seen=new Set();let lastg=null;
  for(let guard=0;guard<8;guard++){const f=raidFrom(CH,dg,h);if(f<0)break;const boss=DUNGEON[dg].stages[f].boss||DUNGEON[dg].stages.slice(f).find(s=>s.boss)?.boss;let ok=false,g;
    for(let k=1;k<=tries&&!ok;k++){const seed=45119+A.w*977+(att++)*1911;reseed(seed);g=startRaid(dg,boss,seed,{heroic:h});g.khPartyAt=socNow();g.khTogether=seen;lastg=g;const b=toBoss(g,boss);pull(g,b);khRelEnter(g);
      for(let i=0;i<60&&!b.combat;i++){tickG(g);crewEvents(g);g.ev.length=0}
      const r=battle(g,b,{onTick:()=>beat(TICK)});RUN.raid++;crewRaidFinish(g,r.win,boss);ok=r.win;
      if(ok){RUN.kill++;if(!CH.dg[boss])RUN.firstk.push([dayN(),boss]);loot(boss,raidBosses(dg).at(-1)===boss);if(raidBosses(dg).at(-1)===boss){g.result='win';khPalFinish(g);crewAfterRun(g)}}else{RUN.wipe++;khRelBattle(g,boss,false,false,+(b.hp/b.hpMax*100).toFixed(1))}
      for(let s=0;s<25;s++)beat(1);}
    txt+=boss.replace(/^.*_/,'')+(ok?'√':'×')+' ';SOC.run=null;wear();if(!ok)break}
  return txt}
const RAIDS=A.light?[['youdu',0],,['tianqing',0],,['night',0]]:[['youdu',0],['tianqing',0],['night',0],['youdu',1],['tianqing',1],['night',1]];
for(let d=0;d<A.days;d++){
  const t0=new Date(D00);t0.setDate(t0.getDate()+d);clock.now=Math.max(clock.now,t0.getTime());secA=0;G=null;SCREEN='city';
  const was=Object.fromEntries(['w','g','mail','news','gl','saga','toast'].map(k=>[k,LOGS[k].length]));const rt=realNow();
  socEnsure();await pump(3000);
  if(CH.guild)for(const a of (CH.guild.app?.list||[]).slice()){guildAccept(CH,a.i);CH.guild.app.list=CH.guild.app.list.filter(x=>x!==a)}
  await city(3);
  for(const a of (CH.khPalAsk||[]).slice())khPalEdit(P()[a.i]);
  ksSync(CH);if(CH.ksChest){const slot=KS_CHEST_SLOTS.slice().sort((a,b)=>(ITEM[CH.eq[a]]?.il||0)-(ITEM[CH.eq[b]]?.il||0))[0];ksChestOpen(CH,slot);wear()}
  const ks=key(0);await city(3);
  const [dg,h]=RAIDS[d%7]||[];let rr='';
  if(dg&&!dgWhy(dg,!!h)&&!(h&&!(CH.dg[raidBosses(dg).at(-1)]>0)))rr=raid(dg,!!h,A.tries||3);
  await city(3);const ks2=A.light?0:key(1);await city(5);
  for(const m of khRel()?.mail||[])m.read=m.read;
  saveGame();
  const rel=mates.map(m=>{const p=res(m),r=p&&khRelPerson(CH,p);return [m.n,r?khRelRank(r):0,r?.close||0,r?.trust||0,khGuildOutfit(m,LV_CAP).il,r?.teams||0,(a=>a?Math.round(a.gold)+'金':'无账')(SAVE.khMarket?.people?.[p?.i]),'熟练'+Object.values(CH.crewMem?.[m.n]?.master||{}).reduce((x,y)=>x+y,0)]});
  const g=CH.guild,rep=g?.auto?.reports?.find(x=>socDayN(x.t)===socDayN(clock.now)-1);
  out('第'+d+'天 下线'+new Date(clock.now).toTimeString().slice(0,5)+' 我'+charStats(CH).il+' 秘境'+ks+' '+ks2+' 团 '+rr+'| 世界话'+(LOGS.w.length-was.w)+'(副本里'+LOGS.w.slice(was.w).filter(x=>x[1]==='dg').length+') 公会话'+(LOGS.g.length-was.g)+' 信'+(LOGS.mail.length-was.mail)+' 近况'+(LOGS.news.length-was.news)+' 公会日志'+(LOGS.gl.length-was.gl)+' 世界事件'+(LOGS.saga.length-was.saga)+' 提示'+(LOGS.toast.length-was.toast)+' | 好友'+(CH.khPals||[]).length+' 会员'+(g?.mem.length||0)+' 会级'+(g?guildLv(g):0)+' 居民'+P().length+' 满级'+P().filter(p=>p.L>=40).length+' | 耗时'+((realNow()-rt)/1000|0)+'s 存档'+(JSON.stringify(SAVE).length/1e4|0)+'万');
  if(rep)out('   昨晚公会团 '+(rep.dg?DUNGEON[rep.dg].n:'没成团')+(rep.heroic?'英雄':'')+' '+rep.why+' 掉落'+rep.fights.reduce((n,f)=>n+f.loot.filter(x=>x.i!=null).length,0)+' 队均'+(rep.team.reduce((s,u)=>s+u.tier,0)/Math.max(1,rep.team.length)|0));
  if(d%5===4||d===A.days-1)out('   班底 '+rel.map(r=>r.join('/')).join(' '));
}
if(A.save)out('SAVE '+JSON.stringify(SAVE));
out('RUN '+JSON.stringify(RUN));
out('LOG '+JSON.stringify({mail:LOGS.mail,news:LOGS.news,gl:LOGS.gl.slice(0,400),toast:LOGS.toast,aid:SAVE.khAid,saga:LOGS.saga.reduce((o,x)=>{o[x[2]]=(o[x[2]]||0)+1;return o},{}),sagaEx:LOGS.saga.filter((_,i)=>i%Math.ceil(LOGS.saga.length/60)===0),rep:CH.guild?.auto?.reports,guildMem:CH.guild?.mem.map(m=>[P()[m.i].n,P()[m.i].L|0,m.trust,khGuildIl(P()[m.i].kit?.eq||{}),m.autoRuns||0,m.dkp||0]),rel:Object.values(CH.khRel?.people||{}).map(r=>[P()[r.i].n,khRelRank(r),r.close,r.trust,r.respect,r.teams,r.wins,r.wipes,r.mem.length])}));
out('G '+JSON.stringify(LOGS.g));
out('W '+JSON.stringify(LOGS.w.filter((_,i)=>i%5===0)));
for(const e of A.extra||[]){try{out('X '+JSON.stringify(eval(e)))}catch(x){out('X ERR '+x)}}
})().catch(e=>{out('ERR '+e.stack)});
