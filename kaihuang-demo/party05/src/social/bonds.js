// 故交。世界编号标识伙伴，关系归角色，战斗对象不进存档。没有互动的旧档不做批量迁移。
const KH_REL_STAGES=['陌生人','认识','熟人','好友','固定队友','挚友','生死之交'];
const KH_REL_STYLES={
  义气:'讲义气，越是难打，越愿意陪熟人再试一回。',
  功利:'看重收益和分配，答应的事最好说到做到。',
  话痨:'碰上熟面孔，总有说不完的话。',
  高冷:'话少，记得一起熬过的难关。',
  暴躁:'没耐心干等，碰上失误容易急。',
  佛系:'不抢进度，陪朋友逛逛也好。',
  指挥:'喜欢排兵布阵，佩服能扛住场面的人。',
  依赖:'进陌生的本，想找个熟人一起。',
  好胜:'在意首杀和战绩，越难越想赢。',
  热心:'看到新人落单，总想顺路带一程。'
};
const KH_REL_TRAITS=Object.keys(KH_REL_STYLES);
const KH_REL_ROLES={chat:['话痨','话痨','义气'],help:['热心','热心','义气'],show:['好胜','功利'],new:['依赖','依赖','热心'],vet:['指挥','好胜','义气'],lurk:['高冷','高冷','佛系'],trade:['功利','功利','高冷'],moan:['暴躁','暴躁','指挥'],chill:['佛系','义气']};
const KH_REL_CACHE=new WeakMap(),KH_REL_CLOCK=new WeakMap();
function khRelTraits(p){
  let a=KH_REL_CACHE.get(p);
  if(!a){
    const R=socR(SAVE.soc?.seed||0,p.i,p.p,8197),k=SOC_PERS[p.p]?.k;
    const group=KH_REL_ROLES[k]||KH_REL_TRAITS;
    a=[group[Math.floor(R()*group.length)]];
    while(a.length<3){
      const pool=KH_REL_TRAITS.filter(x=>!a.includes(x));
      a.push(pool[Math.floor(R()*pool.length)]);
    }
    KH_REL_CACHE.set(p,a);
  }
  return a;
}
function khRel(ch=CH,create=false){
  if(!ch)return null;
  if(!ch.khRel&&create)ch.khRel={v:1,people:{},news:[],mail:[]};
  return ch.khRel||null;
}
function khRelPerson(ch,p,create=false){
  if(!p||!ch||p.f!==ch.fac||!Number.isInteger(p.i))return null;
  const rel=khRel(ch,create);
  if(!rel)return null;
  let r=rel.people[p.i];
  if(!r&&create){
    const t=socNow();
    r=rel.people[p.i]={i:p.i,t,last:t,close:2,trust:44,respect:30,teams:0,wins:0,wipes:0,first:0,gifts:0,mem:[]};
  }
  return r||null;
}
// 交情、守信和本事彼此独立。久别只影响当前生疏程度，不清除旧交或扣信任。
function khRelRank(r,now=socNow()){
  if(!r)return 0;
  const days=Math.max(0,Math.floor((now-r.last)/86400000)-14);
  const close=r.close-Math.min(12,Math.floor(days/4));
  if(close>=88&&r.trust>=80&&r.respect>=72&&r.teams>=8&&r.first>=1&&r.wipes>=1)return 6;
  if(close>=68&&r.trust>=68&&r.teams>=5)return 5;
  if(close>=44&&r.trust>=56&&r.teams>=3)return 4;
  if(close>=23&&r.trust>=42)return 3;
  return close>=9||r.teams>=2?2:1;
}
function khRelProfile(p,ch=CH){
  const r=khRelPerson(ch,p),traits=khRelTraits(p),style=traits[0],rank=khRelRank(r);
  return {traits,style,desc:KH_REL_STYLES[style],rank,stage:KH_REL_STAGES[rank],r};
}
function khRelRemember(r,k,x,t){
  if(!x)return;
  const mem=r.mem,prev=mem[0];
  if(prev&&prev.x===x&&Math.abs(t-prev.t)<60000)return;
  const line={k,x:String(x).slice(0,168),t};
  const idx=mem.findIndex(e=>e.t<t);
  mem.splice(idx<0?mem.length:idx,0,line);
  // 不用战斗流水挤掉初识、出师、赠礼和首杀。长历史只保留精选片段和累计次数。
  khTrimMem(r);
}
function khTrimMem(r){
  const mem=r.mem,cap=Math.min(24,(r.teams>=3||r.gifts||r.close>=30?24:10)+r.first);
  while(mem.length>cap){
    let victim=mem.length-1,score=100;
    for(let i=mem.length-1;i>=0;i--){
      const a=mem[i],priority=({meet:10,graduate:9,mentor:7,home:6,first:9,gift:4,stage:3,wipe:2})[a.k]||1;
      if(priority<score){score=priority;victim=i}
    }
    mem.splice(victim,1);
  }
}
function khRelChange(ch,p,delta,k='event',x='',t=socNow()){
  const r=khRelPerson(ch,p,true);
  if(!r)return null;
  const old=khRelRank(r,t);
  r.t=Math.min(r.t,t);r.last=Math.max(r.last,t);
  if(!r.mem.length&&k!=='meet')khRelRemember(r,'meet','在山海间相识。',r.t);
  for(const [i,key] of ['close','trust','respect'].entries())r[key]=clamp(r[key]+Math.round(delta[i]||0),0,100);
  khRelRemember(r,k,x,t);
  const rank=khRelRank(r,t);
  if(rank>=3&&rank>old&&rank>(r.peak||0)){
    r.peak=rank;
    khRelRemember(r,'stage','从今天起，你们是'+KH_REL_STAGES[rank]+'了。',t);
    khRelNews(ch,p,p.n+'与你成为'+KH_REL_STAGES[rank]+'。',t);
    if(rank===5&&ch===CH&&G)feed(p.n+' 成了你的挚友。想要的散件加进心愿单，他会让给你','#ffd9a0');
  }
  return r;
}
function khRelNews(ch,p,x,t=socNow(),j=-1){
  if(!ch||!p||p.f!==ch.fac||!x)return;
  const rows=khRel(ch,true).news;
  if(rows.some(m=>m.i===p.i&&m.x===x&&Math.abs(m.t-t)<60000))return;
  rows.push({t,i:p.i,j:j??-1,x:String(x).slice(0,180)});
  rows.sort((a,b)=>b.t-a.t);
  if(rows.length>24)rows.length=24;
}
function khRelTxn(fn){
  if(!CH||khOtherSave())return false;
  const who=CH,old=who.khRel?JSON.parse(JSON.stringify(who.khRel)):null,at=who.last,stamp=SAVE.t;
  const {khPals,khPalAsk,gold}=who;
  let ok=false;
  try{
    if(fn()===false)return false;
    if(saveGame()){ok=true;return true}
    toast('本机没有保存成功，这次操作已撤回');
    return false;
  }finally{
    if(!ok){
      if(old)who.khRel=old;else delete who.khRel;
      Object.assign(who,{khPals,khPalAsk,gold});who.last=at;SAVE.t=stamp;
    }
  }
}
function khRelList(){
  const W=SAVE.soc;if(!W||!CH)return [];
  const now=socNow(),g=new Set(CH.guild?.mem?.map(m=>m.i)),friends=CH.khRel?.people||{};
  const rows=[];
  for(const p of W.P)if(p.f===CH.fac){
    const r=friends[p.i],on=socOnline(W,p,now),member=g.has(p.i);
    if(!on&&!r&&!member)continue;
    const value=(r?1000+khRelRank(r,now)*60:0)+(on?80:0)+(member?25:0)+(r?.close||0);
    rows.push({p,value,last:r?.last||0});
  }
  rows.sort((a,b)=>b.value-a.value||b.last-a.last||a.p.i-b.p.i);
  return rows.map(row=>row.p);
}
function khRelAffinity(p){
  const r=CH?.khRel?.people[p?.i];if(!r)return 0;
  // 这里仅调整同等条件下的组队意愿。
  return (r.close*.6+(r.trust-44)*.7+(r.respect-30)*.32)/68;
}
function khRelMention(ch,p,now){
  if(!p||p.f!==ch.fac)return;
  const r=khRelPerson(ch,p,true),d=socDayN(now);
  if(r.talkDay===d)return;
  r.talkDay=d;
  khRelChange(ch,p,[khRelTraits(p).includes('话痨')?3:1,0,0],'talk','在频道里打了个招呼。',now);
}
function khRelGreet(p){
  const W=SAVE.soc,now=socNow();
  if(!CH||!W||!p||W.P[p.i]!==p||p.f!==CH.fac||!socOnline(W,p,now)){toast('这位伙伴暂时不在线');return false}
  const prior=khRelPerson(CH,p);
  if(prior?.greetAt&&now-prior.greetAt<60000){toast('刚聊过，过一会儿再来吧');return false}
  const {style,rank}=khRelProfile(p);
  const replies={
    义气:'来了！要是碰到难打的，喊我一声。',功利:'正收拾背包呢。你最近缺哪件？',话痨:'你也在！城门口今天真热闹，刚想找个人说话。',高冷:'嗯，在。组队叫我。',暴躁:'在呢，等我把手头的事忙完。',佛系:'刚好在歇脚。慢慢玩，别急着赶路。',指挥:'要开组吗？先看看还少哪个位置。',依赖:'你在就好。下次进本能叫上我吗？',好胜:'今天也来练手？有机会比一比。',热心:'在呢！不认识路，或者缺人，尽管来问。'
  };
  const passed=prior?.mem.find(m=>m.k==='gift'),story=prior?.mem.find(m=>m.k==='first');
  const options=[replies[style]];
  if(passed&&passed.x.includes('【'))options.push('还记得你让我的那件'+passed.x.slice(passed.x.indexOf('【'),passed.x.indexOf('】')+1)+'，多谢啦！');
  if(story&&rank>=3)options.push('一起拿下'+story.x.split(' · ').pop().replace(/。$/,'')+'那回我还记得。下次再约。');
  if(rank===6)options.push('从一次次灭团到一起过关，你喊一声，我就来。');
  const storyNow=khReunionStory(W,p,prior,style,now,true);
  const reply=storyNow?.x||options[(prior?.greetings||0)%options.length];
  return khRelTxn(()=>{
    const r=khRelPerson(CH,p,true),gain=r.talkDay!==socDayN(now);
    r.greetings=(r.greetings||0)+1;r.greetAt=now;r.talkDay=socDayN(now);
    khRelChange(CH,p,[gain?3:0,0,0],'talk',gain?'你捎去问候，对方回了信。':'',now);
    return !!khLetterSend(CH,p,reply,'chat','',now,storyNow?.topic);
  });
}

// 好友只代表主动互加。旧交情只在第一次建立名单时读取一次，移除好友保留旧记录。
function khPals(ch=CH){
  if(!ch||!SAVE.soc)return [];
  if(!ch.khPals)ch.khPals=Object.values(ch.khRel?.people||{})
    .filter(r=>khRelRank(r)>=2&&SAVE.soc.P[r.i]?.f===ch.fac&&SAVE.soc.P[r.i].n!==ch.name)
    .sort((a,b)=>b.close-a.close||b.last-a.last||a.i-b.i).slice(0,20).map(r=>r.i);
  ch.khPalAsk ||= [];
  return ch.khPals;
}
function khPalsValid(ch,W){
  const known=i=>Number.isSafeInteger(i)&&i>=0&&W?.P[i]?.f===ch.fac;
  const pals=ch.khPals,ask=ch.khPalAsk;
  return (pals===undefined||Array.isArray(pals)&&pals.length<=50&&new Set(pals).size===pals.length&&pals.every(known))&&
    (ask===undefined||Array.isArray(ask)&&ask.length<=5&&ask.every(a=>a&&known(a.i)&&!pals?.includes(a.i)&&Number.isFinite(a.t)&&a.t>=0&&a.t<864e13)&&new Set(ask.map(a=>a.i)).size===ask.length);
}
function khPalEdit(p,mode='add'){
  if(!p||SAVE.soc?.P[p.i]!==p||p.f!==CH?.fac||p.n===CH.name)return false;
  const pals=khPals(),i=p.i;
  if(mode==='add'&&!pals.includes(i)&&pals.length>=50){toast('已满 50 位好友');return false}
  const ok=khRelTxn(()=>{
    CH.khPalAsk=CH.khPalAsk.filter(a=>a.i!==i);
    if(mode==='remove')CH.khPals=pals.filter(id=>id!==i);
    if(mode==='add'&&!pals.includes(i)){
      CH.khPals=[...pals,i];
      khRelChange(CH,p,[1,0,0],'pal','加为好友。');
    }
  });
  if(ok&&mode==='add')toast('已加 '+p.n+' 为好友');
  return ok;
}
// 只对这次真正一起通关的伙伴发申请。处理过即计入当日限额。
function khPalFinish(g){
  if(!CH||!SAVE.soc||!g||g.khPalDone||g.result!=='win')return;
  g.khPalDone=true;
  const ch=CH,pals=khPals(),t=socNow(),d=socDayN(t),rel=khRel(ch,true);
  if(pals.length>=50||ch.khPalAsk.length>=5||g.ks&&!g.ks.res?.inTime||g.st?.deaths>=g.party.length)return;
  if(rel.askDay!==d){rel.askDay=d;rel.askCount=0}
  for(const u of g.party){
    if(rel.askCount>=2||ch.khPalAsk.length>=5)break;
    const p=khRelFighter(g,u,true);
    if(!p||pals.includes(p.i)||ch.khPalAsk.some(a=>a.i===p.i)||!socOnline(SAVE.soc,p,t))continue;
    const r=khRelPerson(ch,p,true);
    if(r.lastAsk>=d-7)continue;
    r.lastAsk=d;rel.askCount++;
    ch.khPalAsk.unshift({i:p.i,t});
    break;
  }
}
function khPalButton(g,u){
  if(u.kind!=='bot'||!CH||!SAVE.soc)return '';
  const p=khRelFighter(g,u);
  if(p&&khPals().includes(p.i))return '';
  return '<button class="kp-plus" data-kp-add="'+g.party.indexOf(u)+'">＋好友</button>';
}
function khPalWire(g){
  const ch=CH;
  for(const b of $$('#pbody [data-kp-add]'))b.onclick=()=>{
    if(g!==G||CH!==ch||b.disabled||khOtherSave())return;
    const u=g.party[+b.dataset.kpAdd],W=socWorld();
    if(!u||!W)return;
    const before=W.P.length;
    // 临时队员没有编号时只在点击加好友后登记。不能凭同名认作另一位居民。
    let p=khRelFighter(g,u);
    if(!p&&u.soc===undefined&&W.P.length<512&&u.name!==ch.name){
      const alias=W.P.some(q=>q.f===ch.fac&&q.n===u.name)?crewName(MRND,new Set(W.P.map(q=>q.n))):'';
      p=khInviteCreate(W,{n:u.name,c:u.cls,r:u.race,lv:u.lv},alias);
    }
    if(!p){toast('没有找到这位队友');return}
    // 临时替补首次登记为好友时，带走本角色记下的秘境装备。写盘失败连同编号一起回滚。
    const key=khCrewKey(u.name,u.cls,u.race), kit=W.P.length>before&&ch.khCrewGear?.[key];
    if(kit){p.kit=kit;delete ch.khCrewGear[key]}
    if(khPalEdit(p)){b.textContent='已添加';b.disabled=true}
    else if(W.P.length>before){W.P.pop();if(kit)ch.khCrewGear[key]=kit}
  };
}
function khPalQuick(p,k){
  const now=socNow(),W=SAVE.soc;
  if(!socOnline(W,p,now)){toast('对方暂时离线，等上线再聊');return false}
  const dg=k===1?khLetterTarget(p,now):'';
  const lines=['在吗','一起打本？','最近缺什么装备','哈哈哈'];
  const eq=socEq(p,socLv(W,p,now)),slot=SLOTS.slice().sort((a,b)=>(ITEM[eq[a]]?.il||0)-(ITEM[eq[b]]?.il||0))[0];
  const msg=['在呢，你说',dg?ksDgN(dg)+'，一起走？':'暂时没合适的本，晚点约？','想换个'+khFitLabel(slot)+'，有合适的喊我','哈哈，什么事这么开心？'][k];
  return khRelTxn(()=>{
    const m=khLetterSend(CH,p,msg,'chat',dg,now);
    if(!m)return false;
    m.sent=lines[k];m.read=true;
    if(!dg)m.state='reply';
    khRelMention(CH,p,now);
  });
}
