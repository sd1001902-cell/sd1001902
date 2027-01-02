// 从刚满级开始逐周打：真实选人、真实战斗、真实掉落和掷点、队友自己换装、熟练自己涨。要和 raid.js 一起用。
// ARG={worlds:[{w,cls,ti}],weeks:4,keys:8,tries:4,style:'near'|'best'}。每次开打输出一行，每周末输出一行小结。
loadGame();SND_ON=false;
const AC={worlds:[],...JSON.parse(ARG)},DSKC=[...disk.entries()];
drivePlayer=function(g,b,o){
  const p=g.player;if(!p.alive||!b.combat)return;
  if(['wolf','stone'].includes(g.night?.cast?.kind))dutyHold(p);
  botAI(g,p,TICK);
  if(g.tick%30===0&&g.khDuty)khRaidActive(g);
  const n=g.night;
  if(g.t-b.combatT>1&&!(p.cds[p.sk[SK_SLOTS]]>0)&&(b.mob!=='nt_dragon'||roleOf(p)==='tank'||n?.stage===1&&b.hp>b.hpMax*.86||n?.stage===4))g.input.press.push(SK_SLOTS);
  g.input.mx=p.mx;g.input.my=p.my;
};
const SETSC=KH_WEAVE_PARTS.filter(Boolean);
function campDps(ch){const ti=khSpec(ch).ti;if((TREE[ch.cls][ti].role||'dps')!=='dps')return 0;const ai=mobAI,g=G;try{return dpsOf(ch.cls,ti,charStats(ch),{seeds:4}).m}finally{mobAI=ai;G=g}}
function campWorld(o){
  disk.clear();for(const [k,v] of DSKC)disk.set(k,v);reseed(9001+o.w*7919);clock.now=new Date('2027-01-04T19:30').getTime();loadGame();G=null;
  SAVE.chars.length=0;
  // 刚满级：一半部位是满级五人本的装备，一半还是练级绿装
  const ch=outfit('T0',o.cls,o.ti),green=khGuildStarter({c:o.cls},LV_CAP);ch.name='检查员';ch.lv=LV_CAP;ch.qd.q11=1;ch.gold=500;
  SLOTS.forEach((s,i)=>{if((i+o.w)%2&&green[s])ch.eq[s]=green[s]});
  addChar(ch);CH=ch;socWorld();ksEnsure(CH);
  const CORE=khOrangeId(o.cls,o.ti),COM=khOrangeComId(o.cls),setOf=(t,s)=>'set'+t+'_'+o.cls+'_'+s;
  const q={drafts:{},preferred:{},faces:new Map(),heroic:false};
  MEET.roster(q,'youdu',0);if(MEET.fits)q.pool=q.pool.filter(m=>MEET.fits(q,m));
  // 手动挑人。near：装等不比自己高 3 点以上的里面挑好的，没有就挑最低的；best：谁装备好挑谁。先坦克治疗，后输出，尽量不重职业
  const mine0=charStats(CH).il;
  for(const r of ['tank','heal','dps'])for(let i=0;i<q.S.length;i++){
    if(q.B[i]||q.S[i].r!==r)continue;
    const L=q.pool.filter(m=>!q.B.some(b=>b&&(b.n===m.n||b.id!==undefined&&b.id===m.id))).map(m=>{const sp=(TREE[m.c][m.sp]?.role||'dps')===r?m.sp:TREE[m.c].findIndex(t=>(t.role||'dps')===r);return sp<0?null:{...m,sp}}).filter(Boolean);
    if(!L.length)throw Error('没人可挑 '+r);
    const same=m=>q.B.filter(b=>b&&b.c===m.c).length*1.2,ok=AC.style==='best'?L:L.filter(m=>m.il<=mine0+3),use=ok.length?ok:[L.slice().sort((a,b)=>a.il-b.il)[0]];
    q.B[i]=use.sort((a,b)=>(b.il-same(b))-(a.il-same(a)))[0];
  }
  if(q.B.some(m=>!m))throw Error('没组满');
  let mates=q.B.filter(m=>!m.self);const byRole=r=>mates.filter(m=>(TREE[m.c][m.sp].role||'dps')===r);
  CH.meetStone={'10_0':q.B.map(m=>m.self?null:m),pick10:0,pick5:0,pickKS:0};
  // repick：每开一个新团都翻一遍集合石，有明显更好的（装等高 1.5 以上）就换人
  function repick(dg,h){
    const p={drafts:{},preferred:{},faces:new Map(),heroic:h};MEET.roster(p,dg,0);
    const L=p.pool.filter(m=>!MEET.fits||MEET.fits(p,m)),il=m=>khGuildOutfit(m,LV_CAP).il;let n=0;
    q.B=q.B.map((old,i)=>{
      if(old.self)return old;const r=q.S[i].r,was=il(old);let best=null,top=was+1.5;
      for(const m0 of L){if(q.B.some(b=>b&&(b.n===m0.n||b.id!==undefined&&b.id===m0.id)))continue;
        const sp=(TREE[m0.c][m0.sp]?.role||'dps')===r?m0.sp:TREE[m0.c].findIndex(t=>(t.role||'dps')===r);if(sp<0)continue;
        const v=il(m0)-q.B.filter(b=>b&&b!==old&&b.c===m0.c).length*.4;if(v>top){top=v;best={...m0,sp}}}
      if(best){n++;return q.B[i]=best}return old});
    mates=q.B.filter(m=>!m.self);CH.meetStone['10_0']=q.B.map(m=>m.self?null:m);return n
  }
  let att=0,week=0,day=0;const L={won:0,use:0,sold:0,rollN:0,mine:0,ups:0,repair:0,mendN:0,mendCost:0,pulls:0,wipes:0,fight:0,ess:0,forgeN:0,shardGot:0,ksN:0,ksT:0,orGot:[],firstBoss:{},scrap:0,orUp:[]};let g0=0;
  function wear(){
    G=null;const was={...CH.eq};L.ups+=AC.smart===2?crewWear(CH):AC.smart?smartWear(CH):equipBest(CH);L.chg=(L.chg||0)+SLOTS.filter(s=>was[s]!==CH.eq[s]).length;
    for(const id of CH.bag)if(ITEM[id]?.khOrange&&!L.orGot.some(x=>x[0]===id))L.orGot.push([id,week,day]);
    for(const id of [CORE,COM]){const bi=CH.bag.indexOf(id);if(bi>=0)equip(CH,bi)}
    // 多余的分解成精粹，够了就换一件还没有的普通 T3（会这么玩的人才换，按每周最多两件算）
    const rows=khSpareRows(CH);if(rows.length){const gone=new Set(rows.map(r=>r.i));for(const r of rows){CH.khEssence=(CH.khEssence||0)+r.value;L.ess+=r.value;L.scrap++}CH.bag=CH.bag.filter((_,i)=>!gone.has(i))}
    sellJunk(CH);
    while(CH.dg.nt_gargoyle>0&&(CH.khEssence||0)>=120&&forged<2){const s=SETSC.find(s=>!hasItem(CH,setOf(3,s))&&!hasItem(CH,setOf(3,s)+'_hero')&&!CH.khFinds?.[setOf(3,s)]);if(!s)break;CH.khEssence-=120;forged++;L.forgeN++;khRemember(CH,setOf(3,s),{source:'兑换'});addItem2(CH,setOf(3,s),{source:'兑换'});AC.smart===2?crewWear(CH):AC.smart?smartWear(CH):equipBest(CH)}
    for(const id of [CORE,COM])if(khOrangeHave(CH,id)){const t=khOrTier(CH,id);if(t<3){const step=KH_ORANGE_UP[id][t];if(khOrPassed(CH,id,step)&&(CH.khShards||0)>=step.cost){CH.khShards-=step.cost;(CH.khOrT||={})[id]=t+1;L.orUp.push([id,t+1,week,day])}}}
    if(khOrTier(CH,CORE)>=3)for(const s of SETSC){const id=setOf(3,s);if(hasItem(CH,id)&&!khHeroUpWhy(CH,id)&&khHeroUp(CH,id)){L.heroUp=(L.heroUp||0)+1;AC.smart===2?crewWear(CH):AC.smart?smartWear(CH):equipBest(CH);break}}
    for(let i=CH.bag.length-1;i>=0&&CH.bag.length>34;i--){const it=ITEM[CH.bag[i]];if(!it.setTier&&it.q<4&&!isUp(CH,it.id))sellAt(CH,i,true)}
  }
  let forged=0;
  function loot(boss,last){
    khQueueLoot(boss,last);const k=CH.khLoot?.[0];if(!k)return;
    for(const r of k.rolls){
      if(!r.decided){khRecheckNeeds(CH,k,r);const it=ITEM[r.id],need=khCanNeed(CH,it)&&(isUp(CH,r.id)||it.setTier&&!hasItem(CH,r.id));khDecideRoll(CH,r,need?'need':khCanNeed(CH,it)?'greed':'pass')}
      L.rollN++;if(r.won)L.mine++;if(r.won)khClaimRoll(CH,r,CH.bag.length<khBagCap(CH)?'bag':'hold');
      else if(r.win>=0&&khRollUpgrade(CH,k,r,r.rolls[r.win]))khGuildGrant(CH,k,r,r.rolls[r.win],false);
      k.index++;
    }
    if(k.rolls[0]?.teamMount)khAwardWing(CH,k.rolls[0].teamMount,'pass');
    CH.khLoot.shift();if(!CH.khLoot.length)delete CH.khLoot;
  }
  function key(n){
    const mine=roleOfChar(CH),S=['tank','heal','dps','dps','dps'],me=S.indexOf(mine),used=new Set(),team=S.map((r,j)=>{if(j===me)return null;const L=byRole(r).filter(m=>!used.has(m));const m=L[n%L.length];used.add(m);return m});
    if(team.filter(Boolean).length!==4)return;
    CH.meetStone.ks_0=team;ksSync(CH);ksEnsure(CH);const K0=CH.keystone;
    const g=G=newDungeon(charStats(CH),K0.dg,o.w+week*977+day*97+n,{auto:true,ks:{lv:K0.lv,own:true}});g.bar=CH.bar;if(!meetApply(g))return;const K=g.ks;let w=0;
    const gt0=g.t;for(let i=0;i<400000&&!g.result;i++){tickG(g);for(const e of g.ev)if(e.k==='clear'&&e.boss)khOrangeKsClear(CH,g,e.boss);if(g.state==='wipe'){if(++w>5)break;retryStage(g)}g.ev.length=0;if(ksTime(g)>K.limit*2.5)break}
    L.ksN++;L.ksT+=ksTime(g);let res=null;if(K.res){res=ksApply(CH,g)}else ksAbandon(CH,g);
    out(JSON.stringify({x:'k',w:o.w,wk:week,d:day,lv:K.lv,in:res?.inTime?1:0,done:K.res?1:0,pil:charStats(CH).il}));wear();
  }
  const counts=eq=>{const c=khSuitCounts({cls:o.cls,lv:LV_CAP,eq});return [c[1]||0,c[2]||0,c[3]||0]};
  function mend(){const q=khGearRepair.quote('city',CH);if(q?.cost){L.repair+=q.cost;CH.gold-=Math.min(CH.gold,q.cost);for(const p of Object.values(khGearEnsure(CH).eq))if(p)p.dur=100}}
  function attempt(dg,h,boss,k){
    mend();
    const pil=charStats(CH).il,ps=counts(CH.eq),seed=45119+o.w*977+(att++)*1911;reseed(seed);
    const g=startRaid(dg,boss,seed,{heroic:h}),b=toBoss(g,boss);pull(g,b);
    if(AC.mend!==0){const s=khGearRepair.mendParty(g);if(s){L.mendN+=s.n;L.mendCost+=s.cost}}
    for(let i=0;i<60&&!b.combat;i++){tickG(g);crewEvents(g);g.ev.length=0}
    // 第一次面对这个首领时的真实家底，留给 replay.js 反复试数值
    if(0){const gear={},mem={};for(const m of mates){const p=khBotProfile(CH,m.id,m.n,m.c,m.r,LV_CAP);if(p?.kit){const {eq,lv,path}=p.kit;gear[khCrewKey(m.n,m.c,m.r)]={eq,lv:lv||LV_CAP,path}}if(CH.crewMem?.[m.n]?.master)mem[m.n]=CH.crewMem[m.n].master}
      out(JSON.stringify({x:'s',w:o.w,wk:week,cls:o.cls,ti:o.ti,dg,h:h?1:0,b:boss,eq:CH.eq,orT:CH.khOrT,team:CH.meetStone['10_0'].map(m=>m&&{n:m.n,c:m.c,r:m.r,sp:m.sp,x:m.x,src:m.src,raidTier:m.raidTier}),gear,mem}))}
    const bots=g.party.filter(u=>u!==g.player),cil=avg(bots.map(u=>u.il||u.gear?.il||0)),xp=avg(bots.map(u=>khCrewLevel(u.khCrewXP?.[raidCrewId(boss)]))),d0=g.party.reduce((s,u)=>s+u.dmg,0);
    const r=battle(g,b,{});L.pulls++;L.fight+=r.t;if(!r.win)L.wipes++;else L.firstBoss[dg+(h?'H':'')+boss]??=[week,day,att];crewRaidFinish(g,r.win,boss);
    out(JSON.stringify({x:'b',w:o.w,c:o.cls+o.ti,wk:week,d:day,dg,h:h?1:0,b:boss,k,win:r.win?1:0,t:r.t,hp:r.hp,dead:r.deaths,why:r.reason,pil,cil:+cil.toFixed(1),ps,xp:+xp.toFixed(1),team:Math.round((g.party.reduce((s,u)=>s+u.dmg,0)-d0)/Math.max(1,r.t)),dps:Math.round(g.player.dmg/Math.max(1,r.pdead||r.t)),err:r.err||undefined}));
    if(r.win){loot(boss,raidBosses(dg).at(-1)===boss);wear()}else G=null;
    return r.win;
  }
  const RAIDS=[['youdu',false],['tianqing',false],['night',false],['youdu',true],['tianqing',true],['night',true]];
  for(week=0;week<AC.weeks;week++){
    forged=0;const stop=new Set();
    for(day=0;day<7;day++){
      ksSync(CH);if(CH.ksChest){const slot=KS_CHEST_SLOTS.slice().sort((a,b)=>(ITEM[CH.eq[a]]?.il||0)-(ITEM[CH.eq[b]]?.il||0))[0];ksChestOpen(CH,slot);wear()}
      if(day<(AC.keys??8)-7||day<(AC.keys??8))key(day);
      if(day===0&&(AC.keys??8)>7)key(7);
      // 每天打一个团本难度，从易到难。一个首领最多试 tries 次，过不去这周就不打它后面的
      const [dg,h]=RAIDS[day]||[],go=dg&&!dgWhy(dg,h)&&!(h&&!(CH.dg[raidBosses(dg).at(-1)]>0));      // 先通关普通再打英雄
      if(go&&AC.repick)repick(dg,h);
      for(let guard=0;go&&guard<8;guard++){
        const f=raidFrom(CH,dg,h);if(f<0)break;const boss=DUNGEON[dg].stages[f].boss||DUNGEON[dg].stages.slice(f).find(s=>s.boss)?.boss;let ok=false;
        for(let k=1;k<=(AC.tries||4)&&!ok;k++)ok=attempt(dg,h,boss,k);
        if(!ok)break;
      }
      saveGame();clock.now+=864e5;
    }

    {const pg=m=>{const p=khBotProfile(CH,m.id,m.n,m.c,m.r,LV_CAP);return p?.kit};
     const row=mates.map(m=>{const k=pg(m)||{},h=k.path||{},q=khCrewProgress(k);return [khCrewKey(m.n,m.c,m.r),m.src||'',(TREE[m.c][m.sp].role||'dps')[0],h.runs||0,h.best||0,khCrewCount(h.normal),khCrewCount(h.heroic),khCrewCount((h.normal|h.heroic)>>8&255),khCrewCount((h.normal|h.heroic)>>16&255),q.core,q.common,m.id??-1]});
     const W=SAVE.soc,P=W.P.filter(p=>!p.khHost&&socLv(W,p,socNow())>=LV_CAP),M=SAVE.khMarket?.people||{};
     const d=(f)=>{const a=P.map(f).filter(x=>x!=null).sort((a,b)=>a-b);return a.length?[a.length,a[a.length>>2],a[a.length>>1],a[a.length*.75|0],a[a.length*.95|0]]:[0]};
     const tier=f=>P.reduce((c,p)=>{const k=f(p);c[k]=(c[k]||0)+1;return c},{});
     const q2={drafts:{},preferred:{},faces:new Map(),heroic:true};let pool=[];try{MEET.roster(q2,'night',0);pool=q2.pool}catch{}
     out(JSON.stringify({x:'m',w:o.w,c:o.cls+o.ti,wk:week,row,
      world:{n:P.length,kit:tier(p=>p.kit?khCrewProgress(p.kit).core:'-'),outc:tier(p=>M[p.i]?.out?(M[p.i].out.path.core||0)+'/'+(M[p.i].out.path.common||0):'-'),outruns:d(p=>M[p.i]?.out?.path?.runs),eqor:tier(p=>{const e=socEq(p,LV_CAP);return SLOTS.filter(s=>ITEM[e[s]]?.khOrange).length})},
      pool:pool.map(m=>{const k=khGuildOutfit(m,LV_CAP,false,true);return [m.src||'',k.il,k.ranks.core,k.ranks.common,SLOTS.filter(s=>ITEM[k.eq[s]]?.khOrange).length]})}));
     if(AC.snap){const gear={},mem={};for(const m of mates){const k=pg(m);if(k)gear[khCrewKey(m.n,m.c,m.r)]={eq:khGuildOutfit(m,LV_CAP,false,false).eq,base:k.eq,lv:LV_CAP,path:k.path,reserve:k.reserve};if(CH.crewMem?.[m.n]?.master)mem[m.n]=CH.crewMem[m.n].master}
      out(JSON.stringify({x:'s',w:o.w,wk:week,cls:o.cls,ti:o.ti,eq:CH.eq,orT:CH.khOrT,team:CH.meetStone['10_0'].map(m=>m&&{n:m.n,c:m.c,r:m.r,sp:m.sp,x:m.x}),gear,mem}))}}
    const kits=mates.map(m=>khGuildOutfit(m,LV_CAP));
    out(JSON.stringify({x:'w',w:o.w,c:o.cls+o.ti,wk:week,pil:charStats(CH).il,ps:counts(CH.eq),cil:+avg(kits.map(k=>k.il)).toFixed(1),lo:Math.min(...kits.map(k=>k.il)),hi:Math.max(...kits.map(k=>k.il)),cs:[1,2,3].map(t=>+avg(kits.map((k,i)=>khSuitCounts({cls:mates[i].c,lv:LV_CAP,eq:k.eq})[t]||0)).toFixed(1)),core:!!khOrActive(CH),com:!!khOrActive(CH,true),cores:kits.filter(k=>khCrewProgress(k).core).length,ctier:kits.map(k=>{const q=khCrewProgress(k);return q.core+'/'+q.common}).join(' '),gold:CH.gold,ess:CH.khEssence||0,shard:CH.khShards||0,pity:CH.khOrPity||0,orT:CH.khOrT,own3:SETSC.filter(s=>[...CH.bag,CH.eq[s]].some(i=>ITEM[i]?.setTier===3&&ITEM[i].slot===s&&ITEM[i].setCls===o.cls)).length,own2:SETSC.filter(s=>[...CH.bag,CH.eq[s]].some(i=>ITEM[i]?.setTier===2&&ITEM[i].slot===s&&ITEM[i].setCls===o.cls)).length,eqs:SLOTS.map(s=>{const i=ITEM[CH.eq[s]];return s+':'+(i?(i.setTier?'T'+i.setTier:i.khOrange?'橙':i.khRare?'稀':'散')+i.il+(i.heroic?'H':''):'空')}).join(' '),lit:CH.bag.filter((id,i)=>isUp(CH,id,i)).length,bag:CH.bag.length,stash:CH.khStash?.length||0,ks:CH.keystone?.lv,score:ksScore(CH),stag:khMountOwned(CH,'starstag'),mounts:Object.keys(CH.mounts||{}),finds:Object.keys(CH.khFinds||{}).length,bagq:CH.bag.reduce((a,id)=>{const q=ITEM[id].q;a[q]=(a[q]||0)+1;return a},{}),dps:Math.round(campDps(CH)),L:JSON.parse(JSON.stringify(L))}));
  }
}
for(const o of AC.worlds){try{campWorld(o)}catch(e){out(JSON.stringify({x:'e',w:o.w,err:String(e.stack||e).slice(0,500)}))}}
