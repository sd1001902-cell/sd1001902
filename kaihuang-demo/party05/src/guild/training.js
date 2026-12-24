// 公会成员沿用世界原来的作息与日经验。只在成员自己的时段结算一次，
// 离线时用同一时刻的等级、同一份掉落池和独立种子，绝不调用玩家战利品结算。
const KH_TRAIN_TEMPO = {chat:.89,help:.97,show:1.12,new:.96,vet:1.18,lurk:1.03,trade:.92,moan:.95,chill:.78};
const KH_TRAIN_DG = DG_LIST.filter(id=>!DUNGEON[id].raid && (DUNGEON[id].size||5)===5);
const KH_TRAIN_POOL = new Map();
function khTrainRate(W,p,d,member=socInMyGuilds(p.i)){
  const tempo=KH_TRAIN_TEMPO[SOC_PERS[p.p]?.k]||1;
  if(!member)return tempo;
  // 活跃时长和性格改变原本的练级速度。刚入会不追溯改写当天已经开始的进度。
  const hours=socWin(W,p,d).reduce((n,[s,e])=>n+e-s,0);
  const boost=p.L<10?1.9:p.L<20?3.3:p.L<30?4.4:5.6;
  return tempo*boost*clamp(.72+hours*.06,.8,1.3);
}
function khTrainAt(W,p,d,member){
  if(!member||!p.a||d<p.j||d<member.j)return Infinity;
  const last=socT(d+1,0)-1;
  for(const [start,end] of socWin(W,p,d)){
    const t=Math.max(member.t||0,socT(d,start))+20*60e3;
    if(t<=last&&t<socT(d,end))return t;
  }
  return Infinity;
}
function khTrainDungeon(lv){
  for(let k=KH_TRAIN_DG.length-1;k>=0;k--){
    const id=KH_TRAIN_DG[k],D=DUNGEON[id];
    if(lv>=(D.min||D.lv))return id;
  }
  return '';
}
function khTrainPool(dg,cls){
  const key=dg+'|'+cls;
  if(!KH_TRAIN_POOL.has(key)){
    const items=[];
    if(KH_TRAIN_DG.includes(dg))for(const boss of socBosses(dg))for(const row of DROP[boss]||[]){
      const it=ITEM[row.id];
      if(it&&it.q===2&&!it.setTier&&!it.legend&&!it.khRare&&!it.legacyWeave&&!it.effect&&canUse(cls,it))
        items.push({it,boss});
    }
    KH_TRAIN_POOL.set(key,items);
  }
  return KH_TRAIN_POOL.get(key);
}
// 同时核对主修职责、当前部位、实际战斗提升和玩家分配的装备。换装记录单独保存。
function khTrainUpgrade(p,who,choices,R,t){
  const candidates=[];
  for(const {it,boss} of choices){
    if(!it||it.q>(it.ks?3:2)||khKitKnown(p,p.kit,it.id)||who.lv<(it.minLv||it.lv||1))continue;
    const slot=khEquipSlot(who,it),old=ITEM[who.eq[slot]];
    if(!khCanSlot(who,it,slot)||old&&(old.id===it.id||it.il<old.il||khProtectedPiece(who,old)))continue;
    const gain=itemScore(it,who)-itemScore(old,who);
    if(gain<=0)continue;
    candidates.push({it,slot,old,boss,gain:gain*(.65+R()*.7)});
  }
  if(!candidates.length)return null;
  const before=khGuildEffect(p,who.lv,who.eq,who.role).score;
  candidates.sort((a,b)=>b.gain-a.gain);
  for(const {it,slot,old,boss} of candidates){
    const next={...who.eq,[slot]:it.id};
    if(khGuildEffect(p,who.lv,next,who.role).score<=before+.00001)continue;
    const record={id:it.id,slot,old:old?.id||'',boss,t};
    p.kit=khNextKit(p,p.kit,next,{...record,by:'solo'});
    who.eq=next;
    return record;
  }
  return null;
}
// 沿用每日个人训练的轻量结算。分档是可尝试的上限，不能凭装等直接领到该层奖励。
function khTrainRun(il,best,skill,kind,R){
  const [floor,cap]=il<45?[2,2]:il<49?[2,5]:il<53?[5,9]:il<57?[9,13]:[13,16];
  const active=KH_TRAIN_TEMPO[kind]||1;
  const target=clamp(Math.max(floor,Math.min(cap,best||0))+1, floor, cap);
  const push=clamp(.34+.36*skill+(active-1)*.85,.18,.90);
  const layer=R()<push?target:Math.max(floor,target-1-Math.floor(R()*2));
  const strain=Math.max(0,ksIl(Math.min(KS_LOOT_TOP,layer))-il);
  const clear=clamp(.95+.13*skill-.043*strain-.01*(layer-2),.50,.98);
  const win=R()<clear,timed=win&&R()<clamp(.57+.33*skill-.046*strain+(best>=layer?.08:0),.18,.94);
  return {layer,win,timed};
}
function khTrainDay(W,p,d,lv,g,now){
  if(!p?.a||p.train?.d>=d||!CLS[p.c]||SAVE.soc!==W||W.P[p.i]!==p)return false;
  g=g||socGuildOf(p)?.ch?.guild;
  if(!g||!SAVE.chars.some(ch=>ch.guild===g&&ch.fac===p.f))return false;
  const member=g.mem.find(m=>m.i===p.i),t=khTrainAt(W,p,d,member);
  if(!Number.isFinite(t)||now!=null&&t>now)return false;
  // 白天结算时不能提前使用当晚才会到达的等级。离线补算也按这 20 分钟结束时的等级。
  lv=Math.min(lv,socLv(W,p,t));
  const kit=khGuildKit(p,lv);
  if(!kit)return false;
  const R=socR(W.seed,p.i,d,95327),kind=SOC_PERS[p.p].k;
  const role=TREE[p.c]?.[botTree(p.c,p.n)]?.role||'dps',who={cls:p.c,lv,role,eq:kit.eq};
  const best=khTrainDungeon(lv);
  const chance=({show:.95,vet:.93,help:.9,chat:.8,trade:.65,chill:.55,new:.7})[kind]||.78;
  // 按个人历史与实装选层。每天最多一趟训练，地图轮换，失败不发副本装备。
  const turn=(p.train?.runs||0)+p.i;
  const run=g.auto?.five!==false&&KS_ON&&lv===LV_CAP?
    khTrainRun(khGuildIl(kit.eq),kit.path?.best||0,socSkill(p),kind,R):null;
  const ks=run?.layer||0;
  const dg=ks?KS_DG[turn%KS_DG.length]:g.auto?.five!==false&&best&&R()<chance?best:'';
  const friends=khBondTrip(g,p,d,lv,dg,t)||[];
  const changes=[];
  if(dg&&(!run||run.win)){
    const level=ks?ksLootLv(ks,!run.timed):0;
    const pool=ks?KS_BASE[dg].filter(id=>canUse(p.c,ITEM[id])).map(id=>({it:ITEM[ksItemId(id,level)],boss:ksLastBoss(dg)})):khTrainPool(dg,p.c);
    // 每趟从普通掉落中随机遇到少数适用散件，最多拿走一件。
    if(pool.length&&R()<.66+.18*socSkill(p)){
      const draws=Array.from({length:3},()=>socPick(pool,R));
      const upgrade=khTrainUpgrade(p,who,draws,R,t);
      if(upgrade)changes.push(upgrade);
    }
  }
  if(run?.win)p.kit=khCrewAdvance(p,p.kit,{layer:ks,timed:run.timed,improved:changes.length>0,t,role,solo:true});
  // 旧档和快速升级后落后较多的部位逐件补绿装，不能一夜换全套。
  const stale=SLOTS.filter(slot=>(ITEM[who.eq[slot]]?.il||0)<lv-5).length;
  const pieces=stale>=5?2:(stale||!dg?1:0);
  const field=pieces?SLOTS.map(slot=>({it:ITEM[greenFor(p.c,slot,tierOf(lv))],boss:''})):[];
  for(let n=0;n<pieces;n++){
    const upgrade=khTrainUpgrade(p,who,field,R,t+n+1);
    if(!upgrade)break;
    changes.push(upgrade);
  }
  const gear=changes.slice().reverse().concat(p.train?.gear||[]).slice(0,4);
  const place=ks?'+'+ks+' '+ksDgN(dg):dg?DUNGEON[dg].n:ZONES[socZoneFor(lv)].n;
  const names=p.n+(friends.length?'和'+friends.map(q=>q.n).join('、'):'');
  const last=p.train?.lv??Math.floor(p.L);
  const report=[];
  if(lv>last)report.push('升到 '+lv+' 级');
  if(changes.length)report.push('换上了'+changes.map(a=>ITEM[a.id].n).join('、'));
  const result=report.length?(friends.length?'。'+p.n:'，')+report.join('，'):'';
  p.train={d,t,lv,dg,gear,days:(p.train?.days||0)+1,runs:(p.train?.runs||0)+(dg?1:0)};
  if(ks){
    p.train.ks=ks;
    p.train.result=run.timed?'限时':run.win?'超时':'未通过';
  }
  if(changes.length)khSagaGear(W,p,t,changes[0].id);
  const action=dg?'挑战了'+place+(ks?'（'+p.train.result+'）':''):'在'+place+'练级';
  khLifeLog(g,names+action+result+'。',[p.i,...friends.map(q=>q.i)],t);
  return true;
}
function khTrainStatus(W,p){
  const now=socNow(),lv=socLv(W,p,now),train=p.train;
  if(train){
    const when=socDayN(now)-train.d,where=train.ks?'+'+train.ks+' '+ksDgN(train.dg):DUNGEON[train.dg]?.n||ZONES[socZoneFor(train.lv)].n;
    const action=train.dg?'挑战了'+where+(train.result?'（'+esc(train.result)+'）':''):'在'+where+'练级';
    const it=ITEM[(train.gear?.find(a=>a.t>=train.t&&a.boss)||train.gear?.find(a=>a.t>=train.t))?.id];
    return (when<=0?'今天':when===1?'昨天':'上次')+action+(it?'，换上了'+it.n:lv>train.lv?'，现在 '+lv+' 级':'')+'。';
  }
  const dg=khTrainDungeon(lv);
  return dg?'打算去'+DUNGEON[dg].n+'刷装备。':'先练到 '+(DUNGEON[KH_TRAIN_DG[0]].min||8)+' 级，再去'+DUNGEON[KH_TRAIN_DG[0]].n+'。';
}

// 公会的同伴关系。两人共用一条边 [默契, 最后同行日, 当日团灭计数]，仅在结算时写入。
// 招募只读取现有关系，不改变通行条件、队员职责或战斗属性。
const khBondKey=(i,j)=>i<j?i+','+j:j+','+i;
const khBondLabel=n=>n>=10?'固定队':n>=4?'好友':'相识';
function khBondList(g,p){
  const P=SAVE.soc?.P;
  if(!g?.khBonds||!p||P?.[p.i]!==p||!g.mem.some(m=>m.i===p.i))return [];
  const list=[];
  for(const m of g.mem){
    const q=P[m.i],link=g.khBonds[khBondKey(p.i,m.i)];
    if(!link||!q||q===p||q.f!==p.f)continue;
    list.push({p:q,score:link[0],label:khBondLabel(link[0]),day:link[1]});
  }
  return list.sort((a,b)=>b.score-a.score||b.day-a.day||a.p.i-b.p.i);
}
function khBondClean(g){
  if(!g)return;
  const members=new Set(g.mem.map(m=>m.i).filter(i=>SAVE.soc?.P?.[i]));
  if(g.khTrips)g.khTrips.ids=g.khTrips.ids.filter(i=>members.has(i));
  if(!g.khBonds)return;
  for(const key of Object.keys(g.khBonds)){
    const [i,j]=key.split(',').map(Number);
    if(!members.has(i)||!members.has(j)||i===j)delete g.khBonds[key];
  }
}
function khBondBonus(g,p,others){
  const P=SAVE.soc?.P;
  if(!g?.khBonds||!p||P?.[p.i]!==p||!others?.length)return 0;
  // 只取最熟的一位，以免十人团的候选分数随人数失控。
  let best=0;
  for(const q of others){
    if(!q||P[q.i]!==q||q.f!==p.f||q===p)continue;
    const v=g.khBonds[khBondKey(p.i,q.i)];
    if(v)best=Math.max(best,v[0]);
  }
  return best>=10?.9:best>=4?.52:best*.08;
}
function khBondDay(g,d){
  if(!g.khTrips||g.khTrips.d<d)g.khTrips={d,ids:[],notes:0};
  return g.khTrips;
}
function khBondConnect(g,team,t,points,where,failed=false){
  if(team.length<2)return;
  const d=socDayN(t),daily=khBondDay(g,d);
  const links=g.khBonds||(g.khBonds={});
  let note=null;
  for(let i=0;i<team.length;i++)for(let j=i+1;j<team.length;j++){
    const a=team[i],b=team[j],key=khBondKey(a.i,b.i);
    const edge=links[key]||(links[key]=[0,d,0]);
    if(edge[1]>d)continue;
    if(edge[1]!==d)edge[2]=0;
    if(failed&&edge[2]>=2)continue;
    if(failed)edge[2]++;
    const before=edge[0],now=Math.min(20,before+points);
    edge[0]=now;edge[1]=d;
    if((before<4&&now>=4||before<10&&now>=10)&&(!note||note.now<now))note={a,b,now};
  }
  // 高频换队的公会保留近期和熟悉的组合，给新搭档留出位置。
  const keys=Object.keys(links),limit=Math.max(40,4*g.mem.length);
  if(keys.length>limit){
    const rank=k=>Math.min(12,links[k][0])+Math.min(0,(links[k][1]-d)/2);
    keys.sort((a,b)=>rank(b)-rank(a)||links[b][1]-links[a][1]);
    for(const k of keys.slice(Math.floor(limit*.9)))delete links[k];
  }
  if(note&&daily.d===d&&daily.notes<2&&links[khBondKey(note.a.i,note.b.i)]){
    const {a,b,now}=note;
    const end=now>=10?'约好以后固定组队。':'成了好友。';
    khLifeLog(g,a.n+'和'+b.n+'一起'+where+'，'+end,[a.i,b.i],t);
    daily.notes++;
  }
}
// 调用方已剔除秒退和无效首领尝试。只记当场出勤、身份相符的本会成员。
function khBondRun(ch,bots,boss,win){
  const g=ch?.guild,P=SAVE.soc?.P;
  if(!g||!P||!bots?.length||g.mem.length<2)return;
  const crew=[];
  for(const u of bots){
    if(u?.kind!=='bot'||!Number.isInteger(u.soc))continue;
    const p=P[u.soc];
    if(!p||p.n!==u.name||p.c!==u.cls||!khGuildOwn(ch,p)||crew.includes(p))continue;
    crew.push(p);
  }
  const name=MOB[boss]?.n;
  const what=name?(win?'击败':'挑战')+socShort(name):'下本';
  khBondConnect(g,crew,socNow(),win?2:1,what,!win);
}
// 热心的人找新人，老手更看重配合，潜水的人偏爱熟悉的搭档。
function khBondPreference(p,q,known){
  const trait=khLifeTrait(p),other=khLifeTrait(q);
  switch(trait){
    case 'help':return other==='new'||q.L+4<p.L?.92:.05;
    case 'new':return other==='help'||other==='vet'?.82:.05;
    case 'vet':return .6*socRepV(q);
    case 'chat':return !known?.55:other==='chat'?.24:0;
    case 'lurk':return known?.6:0;
    case 'show':return other==='vet'||other==='show'?.42:0;
    case 'trade':return other==='trade'||other==='chat'?.35:0;
    case 'moan':return other==='chill'||other==='help'?.48:0;
    case 'chill':return other==='chill'||other==='new'?.36:0;
    default:return 0;
  }
}
// 每人每天最多结伴训练一次。按实际训练时刻判断同服、在线、等级与入会时间。
// 只模拟一到两位公会同伴，其他空位由旅人补齐，不发玩家的经验、掉落或首杀。
function khBondTrip(g,p,d,lv,dg,t){
  const W=SAVE.soc,D=dg?DUNGEON[dg]:null;
  if(!W||!g||!p?.a||W.P[p.i]!==p||g.mem.length<2||dg&&(!D||D.raid))return [];
  const min=D?(D.min||D.lv):1;
  if(lv<min||p.j>d)return [];
  const me=g.mem.find(m=>m.i===p.i);
  if(!me||me.j>d)return [];
  const daily=khBondDay(g,d);
  if(daily.d!==d||daily.ids.includes(p.i))return [];
  const used=new Set(daily.ids),candidates=[];
  const seed=socR(W.seed,d,p.i,773);
  const fresh=seed()<(khLifeTrait(p)==='chat'?.5:.22);
  const times=Number.isFinite(t)?[t]:socWin(W,p,d).map(([a,b])=>socT(d,Math.min(23.99,(a+b)/2)));
  for(const at of times){
    if(socDayN(at)!==d||me.t>at||!socOnline(W,p,at))continue;
    for(const m of g.mem){
      if(m.i===p.i||m.j>d||m.t>at||used.has(m.i))continue;
      const q=W.P[m.i];
      if(!q?.a||q.j>d||p.f!==q.f||!socOnline(W,q,at))continue;
      const level=socLv(W,q,at);
      if(level<min||!D&&Math.abs(level-lv)>5)continue;
      const score=g.khBonds?.[khBondKey(p.i,q.i)]?.[0]||0;
      const trust=fresh?(score?0:.9):Math.min(1.15,score*.15);
      const affinity=khBondPreference(p,q,score)+.35*khBondPreference(q,p,score);
      const fit=BOT_ROLE[p.c]!==BOT_ROLE[q.c]?.38:0;
      candidates.push({q,value:trust+affinity+fit+seed()});
    }
    if(!candidates.length)continue;
    candidates.sort((a,b)=>b.value-a.value||a.q.i-b.q.i);
    const group=[p],count=seed()<.5?2:3;
    for(const {q} of candidates){
      if(group.includes(q))continue;
      if(D&&BOT_ROLE[q.c]!=='dps'&&group.some(x=>BOT_ROLE[x.c]===BOT_ROLE[q.c]))continue;
      group.push(q);
      if(group.length===count)break;
    }
    if(group.length===1)return [];
    daily.ids.push(...group.map(x=>x.i));
    khBondConnect(g,group,at,D?2:1,D?'跑了'+D.n:'在野外练级');
    return group.slice(1);
  }
  return [];
}

