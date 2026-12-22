// 公会生活。每条归属都以本角色的公会、成员编号为准，社交世界本身仍由所有角色共用。
const khLifeTrait=p=>SOC_PERS[p.p]?.k||'chill';
const KH_LIFE_STYLE={
  chat: ['爱热闹，喜欢结伴练级','跟熟人打才有意思，语音里也热闹。'],
  help: ['热心，愿意带等级低的队友','有新人就喊我，我能陪他跑一趟。'],
  show: ['喜欢追装备，分到好装备更高兴','我想把这套装备凑齐，有掉落记得喊我！'],
  new:  ['还在熟悉副本，偏爱有人带的队伍','我还在认路，最好有个熟手带一趟。'],
  vet:  ['看重开荒进度，偏爱高难度战斗','开荒可以多试几次，先把分工定好。'],
  lurk: ['话少，喜欢跟熟人一起行动','老队友喊一声就来。'],
  trade:['讲究收益，会认真挑选装备','碰到能提升的装备就喊我。'],
  moan: ['容易受挫，很在意被请离队伍','要换人先打个招呼，别直接踢我呀。'],
  chill:['按自己的节奏玩，换队时比较看得开','慢慢来就好，跟大家一起打就挺开心。']
};
function khLifeLog(g,text,ids=[],t=socNow()){
  if(!g||!text)return;
  const row={t,x:String(text).slice(0,130),ids:ids.slice(0,10)};
  const log=g.chronicle||(g.chronicle=[]);
  let i=0;while(i<log.length&&log[i].t>t)i++;
  if(i<60){log.splice(i,0,row);if(log.length>60)log.length=60}
}
function khLifeMember(g,p){return p&&g?.mem.find(m=>m.i===p.i)}
function khLifeTrust(m){return Number.isFinite(m?.trust)?clamp(m.trust,0,100):60}
function khLifeMood(m){
  const x=khLifeTrust(m);
  return x<36?'想离开':x<50?'有些失落':x<70?'安心':x<85?'信赖':'坚定';
}
function khLifeChange(g,m,p,n,why,now=socNow()){
  const old=khLifeTrust(m),next=clamp(old+n,0,100);
  if(next===old)return;
  m.trust=next;
  m.feeling=why+' '+(n>0?'+':'')+(next-old);
  if(next>=36)delete m.warnedAt;
  if(next<36&&m.warnedAt==null){
    m.warnedAt=now;
    const note=p.n+' 想离会。留意好友私信，也可以一起通关挽留。';
    khLifeLog(g,note,[m.i],now);socGSay(g,-2,note,now);
  }
}
// 会长主动请离。历史战报和分装记录保留，当前编制与待处理申请一起提交。
function khGuildDismiss(g,p,now=socNow()){
  if(!g||g!==CH?.guild||G||KH_AUTO_BUSY||SAVE.soc?.P[p?.i]!==p||!khGuildOwn(CH,p)||khOtherSave())return false;
  const old={...g},last=CH.last,stamp=SAVE.t;
  let ok=false;
  try{
    g.mem=g.mem.filter(m=>m.i!==p.i);
    g.rej={...g.rej,[p.i]:socDayN(now)};
    g.depart={...g.depart,[p.i]:now};
    g.ev=g.ev.filter(e=>e.i!==p.i&&e.by!==p.i);
    if(g.app)g.app={...g.app,list:g.app.list.filter(a=>a.i!==p.i)};
    if(g.khBonds)g.khBonds={...g.khBonds};
    if(g.khTrips)g.khTrips={...g.khTrips};
    khBondClean(g);
    g.log=g.log.slice();g.chronicle=(g.chronicle||[]).slice();
    khLifeLog(g,'会长请 '+p.n+' 离开了公会。',[p.i],now);
    socGSay(g,-2,p.n+' 已离会',now);
    if(saveGame()){ok=true;KH_LIFE_POLL.delete(SAVE.soc);return true}
    toast('本机存档失败，已取消离会');return false;
  }finally{
    if(!ok){
      for(const k of Object.keys(g))if(!Object.hasOwn(old,k))delete g[k];
      Object.assign(g,old);CH.last=last;SAVE.t=stamp;
    }
  }
}
function khLifeKick(g,p,now){
  const m=khLifeMember(g,p);if(!m)return;
  const warned=m.warnedAt;
  const loss=({moan:23,chill:13,help:15,lurk:16})[khLifeTrait(p)]||18;
  khLifeChange(g,m,p,-loss,'被请离队伍',now);
  // 不因离线、团灭或过期的随机事件退会。警告后最少有一天可以挽留，只有再次踢人才会离开。
  if(warned!=null&&now-warned>=864e5&&khLifeTrust(m)<36){
    guildDo(g,{k:'left',i:p.i,t:now,deliberate:true},false);
    (g.depart||={})[p.i]=now;
    g.rej[p.i]=socDayN(now);
    khLifeLog(g,p.n+' 再次被请离队伍，决定退出公会。',[p.i],now);
  }
}
function khLifeTalk(g,p,viaMail=false){
  if(!g||g!==CH.guild||!khGuildOwn(CH,p))return false;
  const m=khLifeMember(g,p),now=socNow();
  if(khLifeTrust(m)>=50||!viaMail&&!socOnline(SAVE.soc,p,now)||now-(m.talkedAt||0)<864e5)return false;
  const oldLast=CH.last,oldT=SAVE.t;
  const tmp={...m,talkedAt:now},i=g.mem.indexOf(m),before=g.chronicle,log=g.log;
  g.mem[i]=tmp;g.chronicle=(before||[]).slice();g.log=log.slice();
  khLifeChange(g,tmp,p,10,'会长挽留');
  khLifeLog(g,'你找'+p.n+'谈了谈，心情好多了。',[p.i]);
  const still=tmp.trust<36;
  socGSay(g,p.i,still?'我还得想想，咱们下次再一起打一场吧。':'谢谢你来找我聊，下次有空位再喊我。');
  if(!saveGame()){
    CH.last=oldLast;SAVE.t=oldT;g.mem[i]=m;g.log=log;if(before)g.chronicle=before;else delete g.chronicle;
    toast('存档失败，这次谈话没有生效');return false;
  }
  return true;
}
// 领取装备时与原来的装备、掉落游标一起保存或回退，避免离线或刷新多次获益。
function khLifeGrant(ch,p,it,gift,gain=0){
  const g=ch.guild,m=khLifeMember(g,p);
  if(!m)return ()=>{};
  const copy={...m},idx=g.mem.indexOf(m),old=g.chronicle;
  g.mem[idx]=copy;g.chronicle=(old||[]).slice();
  const n=(gift?8:3)+(['show','trade'].includes(khLifeTrait(p))?2:0);
  khLifeChange(g,copy,p,n,gift?'获赠合适装备':'掷点获得提升');
  khLifeLog(g,p.n+(gift?' 穿上了你分给他的':' 掷点赢得')+'【'+it.n+'】。',[p.i]);
  const undo=khAffGrant(ch,p,it,gift,gain,socNow());
  return ()=>{undo();g.mem[idx]=m;if(old)g.chronicle=old;else delete g.chronicle};
}
function khLifeFight(G,bots,boss,win){
  const g=CH?.guild;
  if(!g||G.kind!=='dungeon'||G.khRetreat||!DUNGEON[G.dgId]||!bots.length)return;
  if(!G.raid&&G.result!=='win')return;
  const key=[G.tick,G.dgId,boss,win].join('.');
  if(G.khLifeResult===key)return;
  G.khLifeResult=key;
  const members=bots.map(u=>khGuildPerson(u.soc,u.name,u.cls)).filter(p=>khGuildOwn(CH,p));
  if(!members.length)return;
  khBondRun(CH,bots,boss,win);
  if(!win)return;
  const d=socDayN(socNow()),k=boss||G.dgId;
  const place=boss?khTalkName(boss):DUNGEON[G.dgId].n;
  for(const p of members){
    const m=khLifeMember(g,p);
    if(m.expedition?.d!==d)m.expedition={d,done:[]};
    const done=m.expedition.done;
    if(done.includes(k)||done.length>=4)continue;
    done.push(k);
    const gain=(G.raid?3:2)+(khLifeTrait(p)==='vet'&&G.raid?2:khLifeTrait(p)==='help'&&!G.raid?1:0);
    khLifeChange(g,m,p,gain,'共同攻克'+place);
  }
  const names=members.slice(0,2).map(p=>p.n).join('、')+(members.length>2?'等 '+members.length+' 人':'');
  khLifeLog(g,names+' 和你一起'+(boss?'击败了':'通关了')+place+'。',members.map(p=>p.i));
}
// 跨天结算在所有角色的作息切换前执行。当前日也按相同顺序，在训练时间到达后才结算。
function khLifeDay(W,d,now){
  for(const ch of SAVE.chars){
    const g=ch.guild;if(!g?.mem.length)continue;
    const list=[];
    for(const m of g.mem){
      const p=W.P[m.i];
      if(!p?.a||p.f!==ch.fac||m.j>d||p.j>d||p.train?.d>=d)continue;
      const t=khTrainAt(W,p,d,m);
      if(!Number.isFinite(t)||t>(now??Infinity))continue;
      list.push({p,t});
    }
    khAutoOrder(W,ch,d,now,list);
  }
}
const KH_LIFE_POLL=new WeakMap();
function khLifeTick(W,now){
  if(!W||!CH||!SAVE.chars.some(ch=>ch.guild?.mem.length)||typeof G!=='undefined'&&G?.kind==='dungeon')return;
  const d=socDayN(now);
  if(d!==W.d||KH_LIFE_POLL.get(W)===Math.floor(now/60000))return;
  KH_LIFE_POLL.set(W,Math.floor(now/60000));
  khLifeDay(W,d,now);
  khAutoFlush(W);
}
function khLifeWeight(p,others,raid){
  const g=CH?.guild,m=khLifeMember(g,p);
  const ties=khKinAffinity(SAVE.soc,p,others);
  if(!m)return khRelAffinity(p)+ties;
  const k=khLifeTrait(p);
  const style=(k==='help'&&!raid||k==='vet'&&raid) ? .34 : k==='new'&&others.some(x=>khLifeTrait(x)==='help') ? .24 : 0;
  return (khLifeTrust(m)-60)*.012+style+khBondBonus(g,p,others)+khRelAffinity(p)+ties;
}
function khLifeReply({target:p,x,chn,W}){
  if(!p)return false;
  const mine=khGuildOwn(CH,p),g=CH.guild,m=mine&&khLifeMember(g,p);
  const say=msg=>khTalkReply(chn,p,msg,{topic:'life'});
  if(/复盘|上次怎么灭|怎么又灭|上次怎么团灭|下次怎么改|下把怎么打|下把怎么改|上把哪里/.test(x)){
    const last=CH.khReview,id=khReviewId({soc:p.i,name:p.n,cls:p.c});
    if(!last?.ids?.includes(id))return say('最近那场团灭我没记到，问我具体首领的打法吧。');
    if(last.ready?.includes(id)&&KH_REVIEW[last.key]){
      const [why,action]=KH_REVIEW[last.key];
      return say('打'+khTalkName(last.boss)+'时，连续两次'+why+'。下把'+action+'。');
    }
    const issue=KH_REVIEW[last.keys[0]];
    return say(issue?'上次打'+khTalkName(last.boss)+'，最后'+issue[0]+'。':'没看清最后哪步出了问题。');
  }
  if(/性格|什么脾气|喜欢怎么玩|喜欢干嘛|什么打算/.test(x))return say(KH_LIFE_STYLE[khLifeTrait(p)][1]);
  if(!mine)return false;
  // 分装异议和转会只在会内回应；不因发问重复改变关系。
  if(chn==='g'){
    const issue=g.aff?.cases.find(r=>r.i===p.i);
    if(issue&&/装备|心情|生气|意见|分配|分装|分给|公平|失落/.test(x)){
      const item='【'+ITEM[issue.item].n+'】';
      return say(issue.kind==='wait'?'这几回都没拿到提升，尤其是'+item+'。能帮我看看吗？':
        '上次分'+item+'的时候我也能用，能私下跟我说说吗？');
    }
    if(g.aff?.offer?.i===p.i&&/走吗|转会|退会|想走|挽留/.test(x))
      return say('「'+SOC_GUILDS[p.f][g.aff.offer.u]+'」来问我了。没说定，想先听听你的意见。');
    if(m.khDrill&&/指挥|培养|研习|战术课/.test(x)){
      const [lead,tactic,fair]=m.khDrill;
      return say('指挥练了 '+lead+' 次，战术 '+tactic+' 次，分装 '+fair+' 次。带队时正好能用上。');
    }
  }
  if(/跟谁|和谁|固定队|搭档|队友关系|好朋友|好友|常跟哪/.test(x)&&!(/怎么打|技巧|怎么躲/.test(x))){
    const best=khBondList(g,p)[0];
    if(!best)return say('还没跟会里的伙伴打熟，一起通几次本就认识了。');
    const q=best.p;
    return say((best.score>=10?'我和'+q.n+'是固定队。':best.score>=4?'我和'+q.n+'挺熟了。':'最近跟'+q.n+'一起打过，还在磨合。')+(socOnline(W,q,socNow())?'现在也在线。':'下次上线再约他。'));
  }
  if(/忠诚|想走|要走吗|还想留|心情|退会|待得|开心吗|生气|愿意留/.test(x)){
    const v=khLifeTrust(m);
    if(v<36)return say('好几次都被请出队，我在想还要不要留下。能找我聊聊吗？');
    if(v<50&&m.lootMiss>=3)return say('有几件特别想要的装备都错过了。希望下次能轮上。');
    if(v<50)return say('被换下来的时候有点失落。下次留个位置给我吧。');
    if(v>=85)return say('咱们这儿我待定了，下次开荒算我一个！');
    return say(v>=70?'跟大家配合得挺好，我想继续留在这儿。':'我在会里待得挺安心。'+KH_LIFE_STYLE[khLifeTrait(p)][1]);
  }
  if(/最近在(忙|干|做|刷)|最近刷|今天(练|干|在忙|在刷|刷|做)|自主|练级进度|你在忙|这两天在|自己刷|训练|在干嘛/.test(x))
    return say(khTrainStatus(W,p));
  return false;
}
// 闲聊只提真实经历，成员本人一天最多主动提起一次，不往世界频道发送公会内部事件。
function khLifeChatter(W,g,p,others){
  const m=khLifeMember(g,p),now=socNow(),d=socDayN(now);
  if(!m||m.chatted===d)return false;
  const friend=khBondList(g,p).find(b=>b.score>=4&&others.includes(b.p));
  const item=p.train?.d===d&&p.train?.gear.find(a=>a.t>=p.train.t);
  let msg='';
  if(khLifeTrust(m)<36)msg='之前总是被换下来，下次开打前能跟我说说分工吗？';
  else if(item&&ITEM[item.id]&&p.kit?.eq[item.slot]===item.id)msg='刚换上了【'+ITEM[item.id].n+'】，下次进本试试。';
  else if(friend)msg=friend.p.n+'，今天还一起吗？上回配合得挺顺。';
  else if(p.train?.d===d)msg=khTrainStatus(W,p);
  else{
    const last=g.auto?.reports?.find(r=>socDayN(r.t)===d-1&&r.fights.length&&r.team.some(a=>a.i===p.i));
    if(last){
      const f=last.fights.at(-1),name=socBossName(f.boss);
      msg='昨天打到'+name+(f.win?'，拿下了！':'，最低还剩 '+f.left+'%，下次再来');
    }
  }
  if(!msg)return false;
  m.chatted=d;socGSay(g,p.i,msg,now);return true;
}

// 公会页内的行踪与同伴簿。只在打开、切页、选择时生成，聊天、战斗和主城帧循环不绘制。
function khLifeButton(g){
  const warning=g.mem.some(m=>khLifeTrust(m)<36);
  return '<button class="btn'+(warning?' dot':'')+'" id="glife">公会动态</button>';
}
function khLifeColor(m){return khLifeTrust(m)<50?'#f19f84':khLifeTrust(m)>=70?'#99d6ac':'#e7ca91'}
function khLifeClock(t){
  const at=new Date(t),pad=n=>String(n).padStart(2,'0');
  return pad(at.getHours())+':'+pad(at.getMinutes());
}
function khLifePlanText(W,g,p,now){
  const d=socDayN(now),m=khLifeMember(g,p);
  if(p.train?.d===d)return khTrainStatus(W,p);
  const t=khTrainAt(W,p,d,m);
  if(Number.isFinite(t))return (now<t?'预计 '+khLifeClock(t)+' 完成训练':'回城后结算训练')+' · '+((g.auto?.five!==false&&DUNGEON[khTrainDungeon(socLv(W,p,now))]?.n)||'野外练级');
  return p.train?khTrainStatus(W,p):'等下次上线再练。';
}
function khLifeCardInfo(p){
  const k=khLifeTrait(p),g=CH.guild,m=khLifeMember(g,p);
  const intro='<div class="gl-person">'+esc(KH_LIFE_STYLE[k][0]);
  if(!m)return intro+'</div>';
  const friend=khBondList(g,p)[0],now=socNow();
  const warning=khLifeTrust(m)<36?'已提出离会。提醒后满一天，再踢出队伍可能离会。':'';
  return intro+'<div>'+KH_AUTO_TITLES[m.office||'member']+' · 出团 '+(m.autoRuns||0)+' 次 · '+(m.dkp||0)+' DKP</div><div style="color:'+khLifeColor(m)+'">忠诚 '+khLifeTrust(m)+' · '+khLifeMood(m)+(m.feeling?'　'+esc(m.feeling):'')+'</div>'+
    (friend?'<div>'+friend.label+' · '+esc(friend.p.n)+'　默契 '+friend.score+'/20</div>':'')+
    '<div>'+esc(khLifePlanText(SAVE.soc,g,p,now))+'</div>'+
    (warning?'<div style="color:#f1a78c">'+warning+'</div>':'')+'</div>';
}
function khLifeCardWire(el,p){
  const row=el.querySelector('.kh-invite-actions'),g=CH.guild,m=khLifeMember(g,p);
  if(!row||!m||khLifeTrust(m)>=50)return;
  const b=document.createElement('button'),now=socNow();
  b.className='btn sm join';
  const off=!socOnline(SAVE.soc,p,now),cool=now-(m.talkedAt||0)<864e5;
  b.textContent=off?'上线后再聊':cool?'已谈过心':'谈谈心 +10';b.disabled=off||cool;
  b.onclick=()=>{
    if(khLifeTalk(g,p)){
      if(SCREEN==='soc'&&SOCU.tab==='g')buildSoc();
      socCard(p.i);
    }else socCard(p.i);
  };row.appendChild(b);
}
function khBookOpen(page='people',pair=null){
  if(!CH.guild)return;
  SOCU.gv='life';SOCU.lifePage=page;SOCU.lifePair=pair;buildSoc();
}
// 不修改原队伍与聊天中已有的组队应约。在集合石只预选空位，最终出发仍由玩家操作。
function khLifePairPlan(a,b,dg){
  const now=socNow(),W=SAVE.soc;
  if(!a||!b||a===b||!khGuildOwn(CH,a)||!khGuildOwn(CH,b))return {why:'成员有变'};
  if(G)return {why:'请先回主城'};
  if(!dgOpen())return {why:'还没找到副本入口'};
  const why=dgWhy(dg);if(why)return {why};
  const {ix,S,B}=MEET.chatSlots(dg),pending=[],ids=[],roles=[];
  for(const p of [a,b]){
    if(!khChatAvailable(W,p,'g',dg,now))return {why:p.n+' 暂时不能来'};
    if(B.some(v=>v?.id===p.i&&v.n===p.n&&v.c===p.c))continue;
    if(B.some(v=>v?.n===p.n||v?.id===p.i))return {why:'队中有同名伙伴'};
    ids.push(p.i);pending.push(p);
  }
  // 完整匹配两人，优先原天赋，避免圣骑士占用唯一的战士坦克位。
  function match(i,spaces){
    if(i===pending.length)return true;
    const p=pending[i],usual=TREE[p.c][botTree(p.c,p.n)].role||'dps';
    for(const r of new Set([usual,...spaces])){
      const j=spaces.indexOf(r);if(j<0||khChatSpec(p,r)<0)continue;
      roles[i]=r;
      if(match(i+1,spaces.filter((s,k)=>k!==j)))return true;
    }
    return false;
  }
  if(!match(0,S.filter((s,i)=>!B[i]).map(v=>v.r)))return {why:'没有合适的空位'};
  return {dg,ix,ids,roles,book:true,chn:'g',owner:CH,guild:CH.guild};
}
function khLifeHtml(W,g){
  const page=SOCU.lifePage||'people',now=socNow(),d=socDayN(now),pair=SOCU.lifePair?.map(i=>W.P[i]);
  const tabs=[['people','成员近况'],['friends','熟人搭档'],['log','公会日志']];
  const header='<div class="gl-bar"><button class="btn" id="gback">返回</button>'+
    tabs.map(([id,n])=>'<button data-book="'+id+'" class="tab'+(id===page?' on':'')+'">'+n+'</button>').join('')+
    '<span class="gl-sign">'+esc(g.n)+'</span></div>';
  const empty=(main,hint)=>'<div class="gl-empty"><canvas data-emb="'+g.e+'|'+g.c+'|'+guildLv(g)+'" width="120" height="120" style="width:56px;height:56px"></canvas><b>'+main+'</b><span>'+hint+'</span></div>';
  const face=(p,n=32)=>socFaceCv(p.i,socLv(W,p,now),n);
  const member=(p,on)=>'<button class="gl-name" data-person="'+p.i+'">'+face(p)+'<span><b>'+esc(p.n)+'</b><small'+(on?' class="gl-online"':'')+'>'+socLv(W,p,now)+' 级'+clsN(p.c)+' · '+(on?'在线':'离线')+'</small></span></button>';
  let h='',hint='';
  if(!g.mem.length&&page!=='log'){
    h=empty('等第一位伙伴入会','可以从聊天头像邀请，也可以回公会查看今天的申请。');
  }else if(pair?.length===2&&pair.every(p=>khLifeMember(g,p))){
    hint=pair.map(p=>p.n).join('、')+'　选副本后在集合石确认分工，保留原队员。';
    h='<div class="gl-places">'+DG_LIST.map(id=>{
      const D=DUNGEON[id],plan=khLifePairPlan(...pair,id);
      const msg=plan.why||(!plan.ids.length?'已在阵容中':(plan.ix?'乙队':'甲队')+' · '+plan.roles.map(r=>ROLE_N[r]).join(' / '));
      return '<button data-together="'+id+'" '+(plan.why?'disabled':'')+'><b>'+esc(D.n)+'<small>　'+(D.raid?'10':'5')+' 人</small></b><span>'+esc(msg)+'</span></button>';
    }).join('')+'</div>';
  }else if(page==='friends'){
    hint='默契 4 点成为好友，10 点成为固定搭档。两人都在线时，点「约两人」选副本。';
    const links=[];
    for(const p of guildMem(W,g))for(const edge of khBondList(g,p))if(p.i<edge.p.i)links.push({...edge,a:p});
    links.sort((a,b)=>b.score-a.score||b.day-a.day||a.a.i-b.a.i);
    if(!links.length)h=empty('伙伴们还没一起冒险','带上两名公会成员通关副本，或等他们上线结伴训练。');
    for(const {a,p,score,label} of links){
      const on=socOnline(W,a,now),both=socOnline(W,p,now);
      h+='<div class="gl-row">'+member(a,on)+'<div class="gl-link"><b>'+label+'</b><span class="gl-meter"><i style="width:'+score*5+'%"></i></span><small>默契 '+score+'/20</small></div>'+
        member(p,both)+'<button class="btn" data-pair="'+a.i+','+p.i+'" '+(on&&both&&!G?'':'disabled')+'>'+(G?'回城再约':on&&both?'约两人':'等上线')+'</button></div>';
    }
  }else if(page==='log'){
    const rows=g.chronicle||[];
    hint='保留最近 60 条记录。训练按各自作息结算，离线最多补记前 14 天。';
    if(!rows.length)h=empty('还没有新的记录','伙伴练级、换装、结交好友，或和你一起通关后，都会记在这里。');
    for(const r of rows){
      const day=d-socDayN(r.t),date=new Date(r.t),p=W.P[r.ids.find(i=>g.mem.some(m=>m.i===i))];
      const when=day===0?'今天':day===1?'昨天':(date.getMonth()+1)+'月'+date.getDate()+'日';
      h+='<button class="gl-line" '+(p?'data-person="'+p.i+'"':'disabled')+'><time>'+when+' '+khLifeClock(r.t)+'</time>'+(p?face(p,25):'<span>◇</span>')+'<span>'+esc(r.x)+'</span></button>';
    }
  }else{
    hint='成员每天上线满 20 分钟可自主训练一次。一起通关、分到合适的装备能提高忠诚度。';
    const rows=guildMem(W,g).map(p=>({p,m:khLifeMember(g,p),on:socOnline(W,p,now)}));
    rows.sort((a,b)=>(khLifeTrust(b.m)<50)-(khLifeTrust(a.m)<50)||b.on-a.on||(b.p.train?.t||0)-(a.p.train?.t||0));
    for(const {p,m,on} of rows){
      const friend=khBondList(g,p)[0];
      h+='<div class="gl-row">'+member(p,on)+
        '<button class="gl-work" data-person="'+p.i+'"><span>'+esc(khLifePlanText(W,g,p,now))+'</span><small>'+esc(SOC_PERS[p.p].n)+(friend?'　'+friend.label+' · '+esc(friend.p.n):'　'+esc(KH_LIFE_STYLE[khLifeTrait(p)][0]))+'</small></button>'+
        '<button data-person="'+p.i+'" class="gl-mood" style="color:'+khLifeColor(m)+'"><b>忠诚 '+khLifeTrust(m)+'</b><small>'+khLifeMood(m)+'  ›</small></button></div>';
    }
  }
  return header+(hint?'<div class="gl-hint">'+esc(hint)+'</div>':'')+'<div class="scroll gl-rows">'+h+'</div>';
}
function khLifeWire(B){
  const bind=(selector,fn)=>{for(const el of B.querySelectorAll(selector))el.onclick=()=>{sfx('click');fn(el.dataset)}};
  bind('#glife',()=>khBookOpen());
  if(SOCU.gv!=='life')return;
  bind('[data-book]',b=>khBookOpen(b.book));
  bind('[data-person]',b=>socCard(+b.person));
  bind('[data-pair]',b=>khBookOpen('friends',b.pair.split(',').map(Number)));
  if(!SOCU.lifePair)return;
  bind('#gback',()=>khBookOpen('friends'));
  bind('[data-together]',b=>{
    const pair=SOCU.lifePair.map(i=>SAVE.soc.P[i]);
    const L=khLifePairPlan(...pair,b.together);
    if(L.why){toast(L.why);khBookOpen('friends');return}
    MEET.open(L.dg,()=>{openSoc('g');khBookOpen('friends')},L);
  });
}
if(typeof document!=='undefined')document.head.insertAdjacentHTML('beforeend',`<style>
#sbody .ghead #glife{margin-left:auto;position:relative;color:#efd698;white-space:nowrap}
#sbody .ghead #gapp{margin-left:0;white-space:nowrap}
#sbody .ghead h3{letter-spacing:1px;white-space:nowrap}
#sbody .ghead .gp{flex:1 1 100px;min-width:20px}
#sbody .ghead .gm{white-space:nowrap}
#sbody .ghead .btn{padding:6px 11px;font-size:13px;min-height:32px}
#soc-card .gl-person{line-height:1.6;max-width:316px;color:#c4b499;font-size:12px;margin-top:6px;border-top:1px solid #4a3b29;padding-top:5px}
#soc-card .pc{align-items:safe center}
#soc-card .kh-invite-actions .btn{font-size:12px;padding:4px 10px}
#sbody .gl-bar,#sbody .gl-row,.gl-line,.gl-name,.gl-meter,.gl-places button{display:flex;align-items:center}
.gl-bar{gap:6px;border-bottom:1px solid #594630;flex:none}
.gl-bar button.tab{font-size:14px;padding:8px 11px;letter-spacing:1px}
.gl-bar .btn,.gl-row>.btn{padding:6px 12px;font-size:12px;min-height:32px}
.gl-sign{margin-left:auto;font:600 14px var(--serif);letter-spacing:2px;color:#c4a775;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gl-rows{flex:1;min-height:0;position:relative;background:linear-gradient(110deg,#7654230d,transparent 51%),#0b0a0955}
.gl-row{gap:12px;min-height:58px;padding:2px 12px;border-bottom:1px solid #86745140}
.gl-row button,.gl-line,.gl-places button{touch-action:pan-x pan-y;text-align:left}
.gl-name{flex:1 0 133px;gap:9px;min-width:0;max-width:27%;padding:6px 0}
.gl-name canvas,.gl-line canvas{background:radial-gradient(#655437,#241d13);border:1px solid #947042;border-radius:50%;flex:none}
.gl-name span{overflow:hidden}.gl-name b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;display:block;font:600 14px var(--serif);color:#f1dbac}
.gl-rows small{display:block;font-size:11.5px;color:#b4a78e;margin-top:2px}
.gl-rows .gl-online{color:#87c59a}
.gl-rows .gl-work{flex:1.8;font-size:13px;color:#e4d7bd;line-height:1.4;padding:6px 0}
.gl-mood{min-width:72px;padding:4px 0;text-align:right!important;font-size:13px}
.gl-rows .gl-mood small{color:inherit}
.gl-link{text-align:center;flex:1;max-width:140px;margin:0 auto;color:#e4c385;font-size:12px}
.gl-meter{width:82%;height:3px;margin:3px auto;background:#453b2b}
.gl-meter i{display:block;height:100%;background:#dfb664}
.gl-empty{min-height:100%;gap:8px;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#c6b699;font-size:13px;padding:8px}
.gl-empty b{font:600 16px var(--serif);color:#e1c286}
.gl-line{gap:10px;font-size:13px;color:#eadbc0;width:100%;line-height:1.55;border-bottom:1px solid #86745140;padding:9px}
.gl-line time{min-width:84px;font-size:11.5px;color:#b9a67f}
.gl-line span{flex:1}.gl-line span:first-of-type:not(:last-child){flex:0 0 26px}
.gl-hint{padding:7px 4px;font-size:12px;color:#c6b699;flex:none}
.gl-places{display:grid;grid-template-columns:1fr 1fr;gap:6px;padding:6px}
.gl-places button{border:1px solid #51432f;justify-content:space-between;background:#30271c80;padding:12px;color:#ebd5a8;font-size:13px}
.gl-places button span{font-size:11px;color:#bda884}
.gl-places button small{display:inline}
.gl-rows button:disabled{opacity:.6}
.gl-rows button:active{background:#76542345}
@media(max-width:660px){
#sbody .ghead{gap:5px}#sbody .ghead h3{font-size:16px}
#sbody .ghead .btn{padding:4px 8px}.gl-sign{display:none}
#sbody .gmain{gap:5px}#sbody .gmem{flex-basis:41%}
#sbody .gmr{gap:4px;padding:3px}
.gl-row{gap:7px;padding:1px 5px}.gl-link{max-width:90px}
.gl-row>.btn,.gl-bar .tab{padding:6px 8px}.gl-row>.btn{white-space:nowrap}
.gl-places button{padding:8px}.gl-places button small{display:none}
}
</style>`);

