// 故交 · 师门和旅途。每个角色只记录本人见证的关系，世界等级、上线时段仍来自同一份 SAVE.soc。
// 同一天的讲解、并肩作战各记一次。师徒不改等级、技能、装备和奖励，只影响来信、默契与共同记忆。
function khJourneyBook(ch) {
  const rel=khRel(ch,true);
  return rel.journey||(rel.journey={school:[],net:[]});
}
function khJourneyLesson(ch,p) {
  return khRel(ch)?.journey?.school.find(s=>s.i===p.i);
}
function khJourneyRank(s) {
  return s.done?(s.teach?'已出师的徒弟':'恩师'):(s.teach?'徒弟':'师父');
}
function khJourneyMate(ch,p) {
  const W=SAVE.soc;
  if(!p||W?.P[p.i]!==p||p.f!==ch.fac)return null;
  // 会员外出时也可以和别的公会、散人结交。公会内部默契仍取现有的真实出勤记录。
  let buddy=null,score=0;
  function consider(i,n) {
    const q=W.P[i];
    if(q&&q!==p&&p.f===q.f&&n>score){buddy=q;score=n}
  }
  const g=ch.guild;
  if(g?.khBonds&&khLifeMember(g,p)) {
    for(const m of g.mem){
      const v=g.khBonds[khBondKey(p.i,m.i)];
      if(v)consider(m.i,v[0]);
    }
  }
  for(const [a,b,n] of khRel(ch)?.journey?.net||[]) {
    if(a===p.i||b===p.i)consider(a===p.i?b:a,n);
  }
  return buddy;
}
function khJourneyCard(p) {
  const W=SAVE.soc,actions=[],base={label:'',text:'',actions};
  if(!p||!CH||W?.P[p.i]!==p||p.f!==CH.fac||p.n===CH.name)return base;
  const now=socNow(),d=socDayN(now),lv=socLv(W,p,now),on=socOnline(W,p,now);
  const rel=khRel(CH),r=rel?.people[p.i],book=rel?.journey,school=book?.school||[];
  const s=khJourneyLesson(CH,p),parts=[];
  if(s){
    base.label=khJourneyRank(s);
    const sl=s.teach?lv:CH.lv;
    if(s.done)parts.push('已出师 · '+s.classes+' 课 / '+s.runs+' 次实战');
    else{
      parts.push('课业 '+Math.min(2,s.classes+s.runs)+'/2 · '+(s.teach?'徒弟':'你')+' '+sl+'/'+LV_CAP+' 级出师');
      if(on&&!(s.day>=d))actions.push({key:'lesson',label:s.teach?'传艺':'请教'});
      if(s.day===d)parts.push('今日已授课');
      if(!on)parts.push('上线后可'+(s.teach?'传艺':'请教'));
    }
  }else if(Math.abs(lv-CH.lv)>=5){
    const teach=lv<CH.lv;
    const can=school.filter(v=>v.teach===teach&&!v.done).length<(teach?2:1);
    if(!can)parts.push(teach?'已有两名在学徒弟':'已有师父');
    else if(on)actions.push({key:teach?'teach':'study',label:teach?'收徒':'拜师'});
    else parts.push('上线后可'+(teach?'收徒':'拜师'));
  }
  if(r?.awayDay!=null)parts.push('已暂别数日');
  else if(r?.homeDay!=null&&r.homeDay>=d-2)parts.push('近日归来');
  const mate=khJourneyMate(CH,p);
  if(mate)parts.push('搭档 · '+mate.n);
  if(!parts.length&&!actions.length)parts.push('相差 5 级，可趁彼此在线时结为师徒');
  base.text=parts.join(' · ');
  return base;
}
function khJourneyTip(ch,p,s) {
  const who=s.teach?p.c:ch.cls;
  const tips={
    warrior:'接怪后把首领背对队友，给近战留出身位。',
    paladin:'先看队友的位置，再决定往哪边走，别把正面招式带回人群。',
    priest:'先看首领读条，团伤到来前给全队留出抬血的时间。',
    mage:'先走出脚下的危险区，站稳再读条。',
    hunter:'提前找好退路，跑位时注意别引来另一群怪。',
    rogue:'别只盯着伤害，看到关键读条记得留打断。',
    warlock:'先把该挂的咒挂齐，要躲就放心走。看到关键读条，记得按禁咒。'
  };
  const advanced=['看预警先找安全落点，下一招来了再走就晚了。','分摊时朝队友靠，散开时给身旁的人留路。','进本前先定分工，出了岔子喊队友补位。'];
  return s.classes%2===1?tips[who]:advanced[(s.classes/2-1)%advanced.length];
}
function khJourneyGraduate(ch,p,s,t) {
  if(s.done||s.classes+s.runs<2||(s.teach?socLv(SAVE.soc,p,t):ch.lv)<LV_CAP)return false;
  s.done=t;
  const x=s.teach?p.n+' 出师了。从 '+s.start+' 级一路走到 '+LV_CAP+' 级。':'你在 '+p.n+' 门下出师了。';
  khRelChange(ch,p,[6,4,5],'graduate',x,t);
  khRelNews(ch,p,x,t);
  return true;
}
function khJourneyAct(p,key,back) {
  const now=socNow();
  if(!khJourneyCard(p).actions.some(a=>a.key===key)){
    toast('师门或在线状态有变，请再看看。');back();return;
  }
  let msg='';
  const ok=khRelTxn(()=>{
    if(key==='lesson'){
      const s=khJourneyLesson(CH,p);
      s.classes++;s.day=socDayN(now);
      msg=khJourneyTip(CH,p,s);
      khRelChange(CH,p,[2,1,2],'mentor',(s.teach?'你传给 '+p.n+' 一招。':p.n+' 指点了你。')+msg,now);
      if(khJourneyGraduate(CH,p,s,now))msg=s.teach?'徒弟已出师，以后可以一起开荒了。':'恭喜出师！';
      return true;
    }
    const teach=key==='teach',b=khJourneyBook(CH);
    b.school.unshift({i:p.i,teach,t:now,start:teach?socLv(SAVE.soc,p,now):CH.lv,classes:0,runs:0});
    msg=teach?'你收 '+p.n+' 为徒。':'你拜 '+p.n+' 为师。';
    khRelChange(CH,p,[3,2,3],'mentor',msg,now);
    khRelNews(CH,p,msg,now);
    return true;
  });
  if(ok)toast(msg);back();
}
function khJourneyFight(ch,p,dg,boss,win,t) {
  const s=khJourneyLesson(ch,p);
  if(!win||!s||!DUNGEON[dg]||s.t>t)return;
  const place=MOB[boss]?khTalkName(boss):DUNGEON[dg].n;
  if(s.done){
    if(!s.reunion&&t>s.done){
      s.reunion=t;
      khRelChange(ch,p,[3,3,3],'graduate','出师后首次携手取胜，一同攻克了'+place+'。',t);
    }
    return;
  }
  const d=socDayN(t);
  if(s.practice>=d)return;
  s.practice=d;s.runs++;
  khRelChange(ch,p,[2,2,2],'mentor','师徒并肩攻克'+place+'，记一次实战。',t);
  khJourneyGraduate(ch,p,s,t);
}

// 在真实重叠的作息中模拟一次结伴练习。只扫有交集的旧识及少数同阵营候选，不做全服两两配对。
function khJourneyPair(ch,W,d,t,known) {
  const book=khRel(ch)?.journey;
  if(book?.paired>=d||!known.length)return false;
  const seed=socR(W.seed,d,ch.fac==='seal'?10871:10872);
  const rows=book?.net||[],start=Math.floor(seed()*known.length);
  for(let k=0;k<Math.min(known.length,8);k++){
    const r=known[(start+k)%known.length],p=W.P[r.i];
    if(!p?.a||p.f!==ch.fac||r.t>=t||p.j>d)continue;
    const candidates=new Set();
    for(const [a,b] of rows)if(a===p.i||b===p.i)candidates.add(a===p.i?b:a);
    for(let j=0;j<20;j++)candidates.add(Math.floor(seed()*W.P.length));
    const windows=socWin(W,p,d),mine=khLifeMember(ch.guild,p);
    let best=null;
    for(const i of candidates){
      const q=W.P[i];
      if(!q?.a||q===p||p.f!==q.f||q.j>d||mine&&khLifeMember(ch.guild,q))continue;
      const edge=rows.find(([a,b])=>a===p.i&&b===i||b===p.i&&a===i);
      const familiar=edge?.[2]||0;
      const val=seed()+khBondPreference(p,q,familiar)+Math.min(1.8,.4*familiar);
      if(best&&val<=best.val)continue;
      const qwin=socWin(W,q,d);
      let at=Infinity;
      for(const [a,b] of windows)for(const [c,e] of qwin){
        const end=Math.min(t,socT(d,Math.min(b,e,24))-1);
        const meet=Math.ceil(Math.max(r.t,socT(d,Math.max(a,c))))+15*60000;
        if(meet<=end)at=Math.min(at,meet);
      }
      if(!Number.isFinite(at)||!socOnline(W,p,at)||!socOnline(W,q,at))continue;
      best={q,at,val,edge};
    }
    if(!best)continue;
    const {q,at}=best,J=khJourneyBook(ch);
    J.paired=d;
    let edge=best.edge;
    if(!edge){
      edge=[p.i,q.i,0,d];J.net.unshift(edge);
      if(J.net.length>24){
        J.net.sort((a,b)=>b[3]-a[3]||b[2]-a[2]);J.net.pop();
      }
    }
    edge[2]=Math.min(20,edge[2]+2);edge[3]=d;
    const lv=socLv(W,p,at),ql=socLv(W,q,at),dg=khTrainDungeon(Math.min(lv,ql));
    const how=Math.abs(lv-ql)>=5?(lv>ql?p:q).n+' 带着 '+(lv>ql?q:p).n+' 练了几轮走位。'
      :dg?p.n+' 和 '+q.n+' 正在琢磨'+DUNGEON[dg].n+'的打法。':p.n+' 和 '+q.n+' 在城外练习拉怪和走位。';
    const what=edge[2]===4?'两人交上了朋友。':edge[2]===10?'他们约好以后固定组队。':'';
    khRelNews(ch,p,how+what,at,q.i);
    return true;
  }
  return false;
}
// 老朋友偶尔淡出：一段低频期后暂歇十来天，再恢复原有作息。
// 只影响已经熟悉的散人。不改变刚建档的服务器，不挪动原有固定队、师徒或正在履约的人。
function khJourneyRest(W,p,d) {
  if(d<W.d0+21)return false;
  const phase=(d-W.d0+W.seed%181+p.i*53)%181;
  if(phase>17||phase<7&&phase%3===0)return false;
  let known=false;
  const fixed=m=>m&&(m.id===p.i||m.n===p.n);
  for(const ch of SAVE.chars) {
    if(p.f!==ch.fac)continue;
    const rel=khRel(ch),r=rel?.people[p.i];
    if(khJourneyLesson(ch,p)||ch.crew?.some(fixed)||
       Object.values(ch.meetStone||{}).some(a=>Array.isArray(a)&&a.some(fixed))||
       rel?.mail.some(m=>m.i===p.i&&khLetterPact(m)&&m.until>=socT(d,0)))return false;
    if(r&&socDayN(r.t)<=d-phase-7&&(r.teams>=2||r.close>=15))known=true;
  }
  return known;
}
// 归来以当日实际首个上线窗口为准，不能在凌晨先预告当晚的上线。
function khJourneyObserve(ch,W,d,t) {
  const rel=khRel(ch);
  if(!rel)return false;
  const known=Object.values(rel.people);
  let dirty=false,notices=0;
  for(const r of known){
    const p=W.P[r.i];
    if(!p||p.f!==ch.fac||p.j>d||r.t>t||!Number.isInteger(p.lo)||r.homeDay>=d)continue;
    // 跟真人同队、说过话就算来过，不看他自己的作息表。一起打过本不满七天，不说「好久不见」
    const met=socDayN(r.last);
    if(r.awayDay!=null&&met>=r.awayDay){delete r.awayDay;dirty=true}
    if(r.awayDay==null&&d-p.lo>=5&&d-met>=7&&socDayN(r.t)<=p.lo&&(r.teams||r.close>=12||khJourneyLesson(ch,p))){
      r.awayDay=p.lo+1;dirty=true;
      if(!p.a&&notices++<1)khRelNews(ch,p,p.n+' 已有好些天没来，名字一直暗着。',t);
    }
    if(r.awayDay==null||!p.a||r.awayDay>=d)continue;
    const start=Math.ceil(socT(d,socWin(W,p,d)[0][0]));
    if(start>t)continue;
    delete r.awayDay;
    r.homeDay=d;dirty=true;
    const x=p.n+' 久别归来，熟悉的名字又亮了起来。';
    khSagaEvent(W,p,start,'return',x);
    if(notices++<2)khRelNews(ch,p,x,start);
    if(start>=r.last)khRelChange(ch,p,[0,0,0],'home',x,start);
  }
  return khJourneyPair(ch,W,d,t,known)||dirty;
}
const KH_JOURNEY_DIRTY=new WeakSet();
// 只引用这个角色确实经历过的事，旧档没有细节就保留简短的问候。
function khJourneyReturn(ch,p) {
  const r=khRelPerson(ch,p),s=khJourneyLesson(ch,p);
  const first=r?.mem.find(m=>m.k==='first'&&m.x.includes(' · '));
  const gift=r?.mem.find(m=>m.k==='gift'&&m.x.includes('【'))?.x.match(/【[^】]+】/);
  const prefix=s?.teach?'师父，':s?'徒弟，':'';
  let story='还记得我吗？';
  if(first)story='还记得咱们一起拿下'+first.x.split(' · ').slice(1).join(' · ').replace(/。$/,'')+'首杀那回吗？';
  else if(gift)story='你那回让给我的'+gift[0]+'，我可一直记着。';
  else if(s?.done)story='一晃，离咱们出师那天也有些日子了。';
  else if(r?.teams>1)story='咱俩以前一起进过 '+r.teams+' 次本呢。';
  return prefix+'好久不见！'+story;
}
function khJourneyDay(W,d) {
  if(!W||SAVE.soc!==W)return;
  const t=socT(d+1,0)-1;
  for(const ch of SAVE.chars)if(ch.khRel&&khJourneyObserve(ch,W,d,t))KH_JOURNEY_DIRTY.add(W);
}
function khJourneyTick(W,now) {
  if(!CH||SAVE.soc!==W||socDayN(now)!==W.d)return false;
  const rel=khRel(CH),d=W.d;
  let dirty=KH_JOURNEY_DIRTY.delete(W);
  if(!rel)return dirty;
  // 只在确认入会后补记真实时间，不在可撤回的邀请流程里改档。
  for(const m of CH.guild?.mem||[]){
    const r=rel.people[m.i];
    if(!r||!Number.isFinite(m.t)||m.t>now||r.joinedAt===m.t)continue;
    r.joinedAt=m.t;
    khRelRemember(r,'guild','加入了你的公会「'+CH.guild.n+'」。',m.t);
    dirty=true;
  }
  dirty=khJourneyObserve(CH,W,d,now)||dirty;
  const book=rel.journey;
  let next=null;
  for(const s of book?.school||[]){
    const p=W.P[s.i];
    if(!p||p.f!==CH.fac||s.t>now)continue;
    if(!s.done&&s.teach){
      const lv=socLv(W,p,now),tier=Math.floor(lv/10);
      if(tier>(s.tier??Math.floor(s.start/10))&&lv<LV_CAP){
        s.tier=tier;dirty=true;
        const x='徒弟 '+p.n+' 已经 '+lv+' 级了。';
        khRelNews(CH,p,x,now);
        khRelChange(CH,p,[0,0,1],'mentor',x,now);
      }
    }
    if(khJourneyGraduate(CH,p,s,now))dirty=true;
    if(s.done&&!s.sent&&socOnline(W,p,now)&&!next)next={p,s};
  }
  const recent=rel.mail.filter(m=>m.kind!=='chat'&&socDayN(m.t)===d);
  if(book?.sentDay>=d||recent.length>=2||rel.mail.some(m=>
     m.kind!=='chat'&&now-m.t<75*60000||khLetterPact(m)&&m.until>=now))return dirty;
  if(!next){
    for(const r of Object.values(rel.people)){
      const p=W.P[r.i];
      if(r.homeDay===d&&p&&p.f===CH.fac&&socOnline(W,p,now)){next={p};break}
    }
  }
  if(next){
    const {p,s}=next,dg=khLetterTarget(p,now);
    const msg=s?(s.teach?'师父，我出师了！这回换我来照应你。':'出师了，往后咱们就是并肩的队友。')
      :khJourneyReturn(CH,p);
    if(!khPalPost(CH,p,msg+(dg?'一起去'+DUNGEON[dg].n+'吗？':''),s?(s.teach?'apprentice':'journey'):'return',dg,now))return dirty;
    khJourneyBook(CH).sentDay=d;
    if(s)s.sent=true;
    dirty=true;
  }
  return dirty;
}
function khJourneyValid(rel,W) {
  const J=rel.journey;
  const int=(x,lo=0,hi=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(x)&&x>=lo&&x<=hi;
  const day=x=>x===undefined||int(x,0,100000000);
  const member=i=>int(i)&&!!W?.P?.[i];
  for(const r of Object.values(rel.people)){
    if(!day(r.awayDay)||!day(r.homeDay)||r.joinedAt!==undefined&&
      (!Number.isFinite(r.joinedAt)||r.joinedAt<0||r.joinedAt>864e13))return false;
  }
  if(J===undefined)return true;
  if(!J||typeof J!=='object'||Array.isArray(J)||!Array.isArray(J.school)||!Array.isArray(J.net)||
    !day(J.sentDay)||!day(J.paired)||J.school.length>W.P.length||J.net.length>24)return false;
  const ids=new Set();let students=0,mentors=0;
  for(const s of J.school){
    if(!s||!member(s.i)||ids.has(s.i)||!rel.people[s.i]||typeof s.teach!=='boolean'||!int(s.t)||
      !int(s.start,1,LV_CAP)||!int(s.classes)||!int(s.runs)||!day(s.day)||!day(s.practice)||
      s.tier!==undefined&&!int(s.tier,1,4)||s.done!==undefined&&!int(s.done,s.t)||
      s.reunion!==undefined&&(!s.done||!int(s.reunion,s.done))||s.sent!==undefined&&typeof s.sent!=='boolean')return false;
    ids.add(s.i);
    if(!s.done){if(s.teach)students++;else mentors++}
  }
  const keys=new Set();
  for(const edge of J.net){
    if(!Array.isArray(edge)||edge.length!==4)return false;
    const [a,b,n,d]=edge,key=khBondKey(a,b);
    if(!member(a)||!member(b)||a===b||keys.has(key)||W.P[a].f!==W.P[b].f||!int(n,1,20)||!int(d))return false;
    keys.add(key);
  }
  return students<=2&&mentors<=1;
}
