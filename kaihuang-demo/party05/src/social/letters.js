// 私信独立于频道，随当前角色保存。只在主城、回信或实际到场时处理，不在战斗帧内抽取伙伴。
const KH_MAIL_WAIT=30*60e3, KH_MAIL_DAY=86400e3;
const KH_MAIL_KINDS=['hello','invite','raid','help','share','wish','return','apprentice','journey','chat'];
const khLetterPact=m=>m.state==='later'||m.state==='go'||m.state==='ask';
// 限制作用于所有主动私聊，包括秘境、成长与公会请求。只在当下在线时发送。
function khPalMaySend(ch,p,t,x=''){
  if(!p||!socOnline(SAVE.soc,p,t))return false;
  const prior=(ch.khRel?.mail||[]).filter(m=>m.kind!=='chat'&&m.t<=t),day=socDayN(t);
  const today=prior.filter(m=>socDayN(m.t)===day);
  if(x&&ch.khRel?.phrases?.some(a=>a.h===khPalLine(x)&&t-a.t<7*KH_MAIL_DAY))return false;
  return today.length<4&&today.filter(m=>m.i===p.i).length<2&&
    !prior.some(m=>t-m.t<45*60000||x&&m.x===x&&t-m.t<7*KH_MAIL_DAY);
}
// 七天最多 28 句。只留短指纹，避免 24 封信被玩家主动聊天顶掉后重发。
function khPalLine(x){
  let h=0;
  for(let i=0;i<x.length;i++)h=(Math.imul(h,31)+x.charCodeAt(i))>>>0;
  return h;
}
function khPalPost(ch,p,x,kind,dg,t,topic=''){
  if(x.length>30)x=x.match(/^.{1,29}[。？！]/)?.[0]||x.slice(0,29)+'…';
  if(!khPalMaySend(ch,p,t,x))return false;
  const m=khLetterSend(ch,p,x,kind,dg,t,topic);
  if(m)ch.khRel.phrases=[{h:khPalLine(x),t},...(ch.khRel.phrases||[])].slice(0,28);
  return m;
}
function khLetterSend(ch,p,x,kind='chat',dg='',t=socNow(),topic=''){
  if(!ch||!p||SAVE.soc?.P[p.i]!==p||ch.fac!==p.f||p.n===ch.name||typeof x!=='string'||!x.trim()||!KH_MAIL_KINDS.includes(kind))return false;
  const mail=khRel(ch,true).mail;
  if(kind!=='chat'&&mail.some(m=>m.i===p.i&&m.x===x&&Math.abs(t-m.t)<2*KH_MAIL_DAY))return false;
  const m={i:p.i,t,x:x.slice(0,200),kind,read:false};
  if(DG_LIST.includes(dg))m.dg=dg;
  if(topic&&Object.hasOwn(KH_REUNION_THREADS,topic))m.topic=topic;
  // 约定最多一件。保留它直到赴约、改期或过期，普通来信淘汰最早一封。
  // 主动信的日限额和间隔由信箱计算。玩家连聊时不能挤掉仍参与计数的信。
  if(mail.length>=24){
    let i=mail.length-1;
    while(i>=0&&(khLetterPact(mail[i])||mail[i].kind!=='chat'&&
      (socDayN(mail[i].t)===socDayN(t)||t-mail[i].t<75*60000)))i--;
    if(i<0)return false;
    mail.splice(i,1);
  }
  const j=mail.findIndex(a=>a.t<=t);
  mail.splice(j<0?mail.length:j,0,m);
  return m;
}
function khLettersRead(i){
  const mail=khRel()?.mail;
  if(!mail?.some(m=>m.i===i&&!m.read))return true;
  return khRelTxn(()=>{for(const m of mail)if(m.i===i)m.read=true});
}
function khLettersValid(rel,W){
  if(rel.phrases!==undefined&&(!Array.isArray(rel.phrases)||rel.phrases.length>28||
    !rel.phrases.every(a=>a&&Number.isSafeInteger(a.h)&&a.h>=0&&a.h<=4294967295&&Number.isFinite(a.t)&&a.t>=0)))return false;
  if(!rel.mail)return rel.mail===undefined;
  const states=['go','ask','later','met','cancel','expired','decline','reply'];
  const time=t=>Number.isFinite(t)&&t>=0&&t<864e13;
  return Array.isArray(rel.mail)&&rel.mail.length<=24&&rel.mail.every(m=>
    m&&Number.isInteger(m.i)&&m.i>=0&&W?.P?.[m.i]&&time(m.t)&&typeof m.read==='boolean'&&
    typeof m.x==='string'&&m.x.length<=200&&KH_MAIL_KINDS.includes(m.kind)&&
    (m.ks===undefined||m.ks&&KS_DG.includes(m.ks.dg)&&m.ks.dg===m.dg&&Number.isInteger(m.ks.lv)&&m.ks.lv>=KS_MIN&&m.ks.lv<=KS_TOP&&typeof m.ks.own==='boolean')&&
    (m.item===undefined||typeof m.item==='string'&&Object.hasOwn(ITEM,m.item))&&
    (m.gift===undefined||m.gift===10&&m.kind==='share')&&
    (m.sent===undefined||typeof m.sent==='string'&&m.sent.length<=30)&&
    (m.issue===undefined||typeof m.issue==='string'&&/^(case|offer|mood)\d+$/.test(m.issue))&&
    (m.topic===undefined||typeof m.topic==='string'&&Object.hasOwn(KH_REUNION_THREADS,m.topic))&&
    (m.dg===undefined||DG_LIST.includes(m.dg))&&(m.state===undefined||states.includes(m.state))&&
    [m.answer,m.reply].every(s=>s===undefined||typeof s==='string'&&s.length<=200)&&
    (m.until===undefined||time(m.until))&&(!khLetterPact(m)||m.dg&&m.until>=m.t)
  )&&rel.mail.filter(khLetterPact).length<=1;
}

// 自动选目标时只读周记录，集合石在出发时执行原版 dgWhy 校验。
function khLetterAllowed(dg,now,boss=''){
  if(!dgOpen()||!DG_LIST.includes(dg))return false;
  const D=DUNGEON[dg];
  if(CH.lv<(D.min||D.lv)||D.need&&raidNeedWhy(dg))return false;
  if(!D.raid)return true;
  const done=CH.raid?.wk===weekKey(now)?CH.raid.done:[];
  return boss?!done.includes(boss):D.stages.some(s=>s.boss&&!done.includes(s.boss));
}
function khLetterPlan(p,dg,more=false,now=socNow()){
  const W=SAVE.soc;
  if(!p||!khLetterAllowed(dg,now)||!khChatAvailable(W,p,'w',dg,now))return null;
  const first=MEET.chatSlots(dg);
  for(let k=0;k<3;k++){
    const {ix,S,B}=k===1?MEET.chatSlots(dg,1-first.ix):first;
    let swap=-1;
    // 甲乙队都没有合适空位时仅在预览中临时换一个位置。
    if(k===2){
      swap=S.findIndex((s,j)=>!s.self&&B[j]&&khChatSpec(p,s.r)>=0);
      if(swap<0)return null;
      B[swap]=null;
    }
    const seats=S.filter((s,i)=>!s.self&&!B[i]).map(s=>s.r);
    const ids=[],roles=[],names=new Set(B.filter(Boolean).map(m=>m.n));
    const join=q=>{
      if(names.has(q.n)||B.some(m=>m?.id===q.i))return false;
      const usual=TREE[q.c][botTree(q.c,q.n)].role||'dps';
      const job=seats.includes(usual)?usual:seats.find(r=>khChatSpec(q,r)>=0);
      if(!job)return false;
      seats.splice(seats.indexOf(job),1);ids.push(q.i);roles.push(job);names.add(q.n);
      return true;
    };
    if(!B.some(m=>m?.id===p.i&&m.n===p.n&&m.c===p.c)&&!join(p))continue;
    if(more&&seats.length){
      // 玩家明确选择「帮我喊人」才筛选世界名册。搭档、熟人优先，其余按职责补位。
      const mate=khJourneyMate(CH,p),bond=new Set(khBondList(CH.guild,p).map(a=>a.p));
      const pool=W.P.filter(q=>q!==p&&!names.has(q.n)&&khChatAvailable(W,q,'w',dg,now))
        .map(q=>({q,v:(mate===q?10:0)+(bond.has(q)?4:0)+(khGuildOwn(CH,q)?2:0)+
          Math.min(2,(khShared(CH,q)?.runs||0)*.25)+socSkill(q)}))
        .sort((a,b)=>b.v-a.v);
      for(const {q} of pool){if(!seats.length)break;join(q)}
    }
    return {letter:true,swap,complete:more,book:true,owner:CH,guild:CH.guild,chn:'w',dg,ix,ids,roles};
  }
  return null;
}
function khLetterTarget(p,now=socNow()){
  if(!CH||!p||!dgOpen()||!socOnline(SAVE.soc,p,now))return '';
  const lv=socLv(SAVE.soc,p,now);
  // 同规模队伍共享阵容，无需对每个副本重复排队。
  for(const raid of [true,false]){
    const id=DG_LIST.slice().reverse().find(k=>!!DUNGEON[k].raid===raid&&lv>=DUNGEON[k].min&&khLetterAllowed(k,now));
    if(id&&khLetterPlan(p,id,false,now))return id;
  }
  return '';
}

function khLetterActions(m){
  if(!m||!khRel()?.mail.includes(m)||m.state&&!khLetterPact(m))return [];
  const now=socNow(),p=SAVE.soc?.P[m.i];
  if(!p||p.f!==CH.fac||p.n===CH.name)return [];
  const btn=(key,label,primary=false)=>({key,label,primary});
  if(m.issue?.startsWith('mood')){
    const u=khLifeMember(CH.guild,p);
    return u?.warnedAt!=null&&m.issue==='mood'+u.warnedAt&&khLifeTrust(u)<36&&now-(u.talkedAt||0)>=KH_MAIL_DAY?
      [btn('stay','挽留',true),btn('leave','好走')]:[];
  }
  if(m.issue){
    const card=khAffCards().find(a=>a.i===m.i&&a.id===m.issue);
    return card?card.actions.map(a=>btn(a.key,({explain:'一起复盘',wait:'下次优先',stay:'挽留',review:'好走',leave:'确认转会'})[a.key]||a.label,a.primary)):[];
  }
  // 旧信保留原文和回话。未领的私赠只允许婉拒，旧版收下按钮也不能再入金。
  if(m.gift)return [btn('pass','心意领了，钱留着吧',true)];
  if(m.dg&&!khLetterPact(m)&&now-m.t>=KH_MAIL_DAY)return [];
  if(m.ks||m.dg&&!m.topic&&['invite','raid','help','wish','chat'].includes(m.kind))
    return khLetterPact(m)?now<=m.until?[btn('go','走，现在就打',true),btn('cancel','今天不了')]:[]:
      [btn('go','走，现在就打',true),btn('later','等我半小时'),btn('decline','今天不了')];
  if(!m.dg&&m.kind==='share'&&!m.topic)return [btn('reply','恭喜',true),btn('envy','羡慕'),btn('guide','带带我')];
  const story=khReunionReply(m);
  if(khLetterPact(m)&&now>m.until)return [];
  if(m.dg&&(khLetterPact(m)||now-m.t<KH_MAIL_DAY)){
    const a=[btn('go','现在开组',true),btn('ask','帮我喊人')];
    if(khLetterPact(m))return [...a,btn('cancel','取消约定')];
    const greet=story?btn('reply',story.label):m.kind==='return'?btn('reply','当然记得'):m.kind==='apprentice'?btn('reply','做得好'):null;
    return [btn('go','走，现在就打',true),btn('later','等我半小时'),greet||btn('decline','今天不了')];
  }
  const options=[btn('reply',story?.label||({share:'恭喜啊！',return:'当然记得',apprentice:'做得好'})[m.kind]||'打个招呼',true)];
  if(m.kind==='chat'&&dgOpen()&&now-m.t<KH_MAIL_DAY&&socOnline(SAVE.soc,p,now))
    options.push(btn('go','一起打本'),btn('ask','帮我喊人'));
  return options;
}
function khLetterAct(m,key,back){
  if(!khLetterActions(m).some(a=>a.key===key)){back();return}
  const W=SAVE.soc,p=W.P[m.i],now=socNow(),kind=khRelProfile(p).style;
  if(m.issue?.startsWith('mood')){
    const keep=key==='stay',before={...m};
    m.read=true;m.state='reply';m.answer=keep?'留下吧，下次一起打':'好走，以后有空一起玩';
    m.reply=keep?'好，咱们再试试':'谢谢你，以后再约';
    // 使用原有挽留、离会事务，把两条回话同批写盘。
    if(!(keep?khLifeTalk(CH.guild,p,true):khGuildDismiss(CH.guild,p)))Object.assign(m,{state:undefined,answer:undefined,reply:undefined},before);
    back();return;
  }
  if(m.issue)return khAffAct({id:m.issue,i:m.i},key,back,m);
  if(m.gift||m.kind==='share'&&!m.topic&&!m.dg){
    const a=khLetterActions(m).find(a=>a.key===key);
    khRelTxn(()=>{
      m.state='reply';m.read=true;m.answer=a.label;
      m.reply=({reply:'嘿嘿，多谢！',envy:'下次一起刷！',guide:'行呀，上线喊我',pass:'那我留着买药啦'})[key];
      const r=khRelPerson(CH,p,true),d=socDayN(now);
      if(!m.gift&&r.shareDay!==d){r.shareDay=d;khRelChange(CH,p,[1,0,0],'answer','',now)}
    });back();return;
  }
  if(m.ks)return khPalKeyAction(m,key,back);
  const quick=key==='reply'||key==='decline',open=key==='go'||key==='ask',again=khLetterPact(m);
  const say=x=>{toast(x);return false};
  let plan=null;
  if(!quick&&key!=='cancel'){
    if(G)return say('回到主城再约队。');
    if(khRel().mail.some(a=>a!==m&&khLetterPact(a)&&a.until>=now))return say('先赴之前的约，或在私信里取消约定。');
    if(!dgOpen())return say('副本 8 级开放。');
    const target=m.dg||khLetterTarget(p,now);
    if(!target)return say('暂无双方都能进入且有空位的队伍。');
    if(!khLetterAllowed(target,now))return say('暂时进不了这个副本，请核对等级和本周进度。');
    if(!khChatAvailable(W,p,'w',target,now))return say(p.n+' 现在不能来，等对方上线再约。');
    plan=khLetterPlan(p,target,true,now);
    if(!plan)return say('两队都没有合适的空位，先在集合石调整阵容。');
  }
  const ok=khRelTxn(()=>{
    if(plan)m.dg=plan.dg;
    m.read=true;m.state=key;
    const n=m.dg?DUNGEON[m.dg].n:'';
    if(open||key==='later'){
      if(!again){
        khLetterExpire(khRel().mail,now);
        m.until=now+KH_MAIL_WAIT;
      }
      m.answer=({go:'现在开组。',ask:'帮我喊人吧。',later:'等我半小时，咱们一起去。'})[key];
      m.reply=key==='later'?'好，等你到 '+socClock(m.until):'集合石见，一起去'+n+'！';
      if(!again)khRelChange(CH,p,[0,0,0],'promise','约好一起去'+n+'。',now);
    }else if(key==='cancel'){
      m.answer='抱歉，这趟我来不了了。';
      m.reply=kind==='暴躁'?'下回早点说，我好找别人。':'知道了，我先去忙，改天再约。';
      khRelChange(CH,p,[0,now<=m.until?-1:0,0],'cancel','临时取消了'+n+'之约。',now);
    }else{
      const story=khReunionReply(m,kind);
      m.answer=key==='decline'?'今天就不去了，下次再约。':story?story.answer:
        ({share:'恭喜啊！',return:'当然记得。',apprentice:'做得好！'})[m.kind]||'嗨，今天还顺利吗？';
      m.reply=!socOnline(W,p,now)?'':key==='decline'?'行，改天见。':story?story.x:
        m.kind==='share'?'哈哈，谢啦！':m.kind==='return'?(kind==='高冷'?'嗯。回来看看你。':
          kind==='指挥'?'你还记得就好。下回排队，咱们再一起想办法。':'那就好，见到老朋友真好。'):
        m.kind==='apprentice'?(kind==='好胜'?'师父，下回我想带头试一次。':'嘿嘿，我接着练。'):kind==='高冷'?'嗯，挺好。':
        kind==='话痨'?'好着呢！正想找搭子，来频道里聊聊？':'挺好，有空了一起打本呀。';
      if(!khRel().mail.some(a=>a!==m&&a.i===p.i&&a.state==='reply'&&now-a.t<KH_MAIL_DAY))
        khRelChange(CH,p,[key==='reply'?1:0,0,0],'answer','',now);
    }
  });
  if(ok&&open)MEET.open(m.dg,back,plan);
  else back();
}
function khLettersAttend(ch,p,dg,t=socNow()){
  const m=khRel(ch)?.mail.find(a=>khLetterPact(a)&&a.i===p.i&&a.dg===dg&&a.t<=t&&t<=a.until);
  if(!m)return false;
  m.state='met';m.reply='等到你了！走，一起打。';
  khRelChange(ch,p,[2,3,1],'met','如约在'+DUNGEON[dg].n+'会合。',t);
  return true;
}

// 有真实出团记录才提失败的首领与进度。会长个人的周进度仍由原有逻辑控制。
function khLetterRetry(W,now){
  const r=CH.guild?.auto?.reports?.[0];
  if(!r||r.t>now||now-r.t>2*KH_MAIL_DAY||!r.fights.length||!r.team.length)return null;
  const f=r.fights.at(-1);
  if(f.win||!f.tries?.length||!MOB[f.boss]||!khLetterAllowed(r.dg,now,f.boss))return null;
  for(const m of r.team.slice().sort((a,b)=>+(b.i===r.lead)-+(a.i===r.lead))){
    const p=W.P[m.i];
    if(!khGuildOwn(CH,p)||!khLetterPlan(p,r.dg,false,now))continue;
    return {p,dg:r.dg,x:'会长，'+khTalkName(f.boss)+'没过，带我们再试试？'};
  }
  return null;
}
function khLetterWish(now){
  const wants=new Set(CH.khWish?.filter(id=>khCatalogItem(id)&&!khHeldState(CH,id)));
  if(!wants.size||!dgOpen())return null;
  for(const id of DG_LIST.slice().reverse()){
    if(!khLetterAllowed(id,now))continue;
    for(const s of DUNGEON[id].stages){
      if(!s.boss||!khLetterAllowed(id,now,s.boss))continue;
      if(wants.has('jukun')&&!khKunReady(CH)&&KH_KUN_BOSSES.includes(s.boss))
        return {dg:id,boss:s.boss,item:KH_MOUNTS.jukun,scales:true};
      const a=khLootInfo(s.boss,[{cls:CH.cls}],CH.cls);
      for(const pool of [a.sets,a.mounts,a.rares,a.base,a.legends]){
        const hit=pool.find(row=>row.p>0&&wants.has(row.id));
        if(hit)return {dg:id,boss:s.boss,item:khCatalogItem(hit.id)};
      }
    }
  }
  return null;
}
const KH_LETTER_HELLO={
  义气:'今天想去哪？有需要我就来。',功利:'我想换件趁手的装备，你有目标吗？',
  话痨:'哎，你来啦！今天打本还是出去逛逛？',高冷:'来了？我在。',
  暴躁:'手痒了，想找个难缠的家伙练练。',佛系:'慢慢逛，今天想看看风景。',
  指挥:'想打本就喊我，我可以帮忙排位置。',依赖:'你在呀，那我先不走了。',
  好胜:'我想再练练，看这次能不能打得更漂亮。',热心:'今天有哪一步卡住了吗？我可以帮忙。'
};
const KH_LETTER_POLL=new WeakMap();
// 旧版把秘境邀请写成普通闲聊。只从有明确本名、层数的邀请还原，缺信息不乱选普通本。
function khPalRestore(m){
  if(m.kind!=='chat'||m.state||m.dg||m.ks||!/(带我|我开|我这|秒拉|秘境分|下次开车)/.test(m.x))return;
  const dg=KS_DG.find(id=>m.x.includes(ksDgN(id))),lv=+(m.x.match(/\+(\d+)/)?.[1]||0);
  if(!dg||lv<KS_MIN||lv>KS_TOP){m.state='expired';return}
  m.dg=dg;m.ks={dg,lv,own:!/我开|我这|秒拉/.test(m.x)};
}
function khLetterExpire(mail,now){
  let dirty=false;
  for(const m of mail)if(khLetterPact(m)&&m.until<now||!m.state&&m.dg&&now-m.t>=KH_MAIL_DAY){
    // 到点后和平改期。玩家只在主动毁约时轻微失信，断网或不在线不会被惩罚。
    m.state='expired';m.reply='没能碰上，咱们下回再约。';dirty=true;
  }
  return dirty;
}
function khLettersTick(W,now=socNow()){
  if(!CH||G&&khTownBusy(G)||!W||W!==SAVE.soc||!W.P?.length)return false;
  const mail=khRel()?.mail||[],day=socDayN(now),dirty=khLetterExpire(mail,now);
  const last=KH_LETTER_POLL.get(CH);
  if(last!=null&&now>=last&&now-last<60000&&socDayN(last)===day)return dirty;
  KH_LETTER_POLL.set(CH,now);
  // 只限主动私信，玩家主动聊天的回应不占额度。离线数天也不回放过期邀请。
  const proactive=mail.filter(m=>m.kind!=='chat');
  if(proactive.filter(m=>socDayN(m.t)===day).length>=2||
     proactive.some(m=>now-m.t<75*60000)||mail.some(khLetterPact))return dirty;
  const sent=p=>mail.some(m=>m.i===p.i&&socDayN(m.t)===day);
  const post=(p,x,kind,dg='',topic='',ks)=>{
    const m=khPalPost(CH,p,x,kind,dg,now,topic);
    if(!m)return dirty;
    if(ks)m.ks=ks;
    if(!khRelPerson(CH,p))khRelChange(CH,p,[0,0,0],'meet','在主城收到了第一封来信。',now);
    return true;
  };
  // 先是急事和谢信，再是约本。晒装备只在当天没人约的时候发（用户 2027-01-02 定：第一封该是约你去打本的）。
  if(khPalUrgent(W,now,mail))return true;
  const asked=proactive.some(m=>m.dg&&socDayN(m.t)===day);
  const retry=khLetterRetry(W,now);
  if(retry&&!sent(retry.p)&&!proactive.some(m=>m.kind==='raid'&&m.t>=CH.guild.auto.reports[0].t))
    return post(retry.p,retry.x,'raid',retry.dg);
  const recent=mail.slice(0,6),known=[],newcomers=[];
  for(const p of W.P){
    if(p.f!==CH.fac||p.n===CH.name||p.kd===day&&p.kick>0||!socOnline(W,p,now)||sent(p))continue;
    const r=khRelPerson(CH,p),old=khShared(CH,p),mine=khGuildOwn(CH,p);
    if(!r&&!old&&!mine){if(!mail.length)newcomers.push(p);continue}
    const who=khRelProfile(p),style=who.style;
    const score=who.rank*4+(mine?2:0)+(r?.retry||old?.last&&!old.last.win?4:0)+
      (style==='话痨'||style==='热心'?2:style==='高冷'?-2:0)+socR(W.seed,day,p.i,922)()*4-
      (recent.some(a=>a.i===p.i)?3:0);
    known.push({p,r,old,style,score,mine});
  }
  if(!known.length){
    if(!newcomers.length||Object.keys(khRel()?.people||{}).length)return !asked&&khPalShows(W,now,mail)||dirty;
    const p=newcomers.find(q=>khRelProfile(q).style==='热心')||
      newcomers.find(q=>['help','chat'].includes(khLifeTrait(q)))||newcomers[0];
    const text=dgOpen()?'你好，我是'+p.n+'，有空一起打本？':'嗨，找到遗迹入口了喊我一起！';
    return post(p,text,'hello',khLetterTarget(p,now));
  }
  known.sort((a,b)=>b.score-a.score);
  const wish=proactive.some(m=>m.kind==='wish'&&now-m.t<2*KH_MAIL_DAY)?null:khLetterWish(now);
  for(const {p,old,style,r,mine} of known.slice(0,5)){
    const loss=r?.retry||(old?.last&&!old.last.win&&{boss:old.last.id,dg:old.dg});
    if(loss&&MOB[loss.boss]&&khLetterAllowed(loss.dg,now,loss.boss)&&
      khLetterPlan(p,loss.dg,false,now)&&!recent.some(m=>m.i===p.i&&m.kind==='raid')){
      const health=loss.left>0&&loss.left<100?'，还剩 '+loss.left+'% 血':'没过';
      return post(p,'上回一起打'+khTalkName(loss.boss)+health+'，再试试？','raid',loss.dg);
    }
    if(wish&&khLetterPlan(p,wish.dg,false,now))
      return post(p,wish.scales?'还在攒巨鲲碎片吗？这周一起去天倾墟打'+khTalkName(wish.boss)+'吧。':'你想要的【'+wish.item.n+'】，'+khTalkName(wish.boss)+'有机会掉。去'+DUNGEON[wish.dg].n+'碰碰运气？','wish',wish.dg);
    const car=khLetterKey(W,p,now,mail);
    if(car)return post(p,car.x,'invite',car.ks.dg,'',car.ks);
    const dg=khLetterTarget(p,now);
    if(dg){
      const place=DUNGEON[dg].n,help=CH.lv>=socLv(W,p,now)+3;
      const intro=style==='高冷'?place+'，走？':style==='指挥'?place+'开组吗？职责咱俩先分好。':
        (r?.teams>2?'老搭档，':'')+'要不要一起去'+place+'？';
      const story=help?'我想打'+place+'，你方便带我一趟吗？':intro;
      const placeName=ksDgN(dg);
      const options=[story,placeName+'走一趟？',placeName+'，你有空吗？','来不来'+placeName+'？','想去'+placeName+'，一起？',
        '今天刷'+placeName+'吗？','组个'+placeName+'？','有空带我去'+placeName+'吗？'];
      const line=options.find(x=>khPalMaySend(CH,p,now,x));
      if(line)return post(p,line,help?'help':'invite',dg);
    }
  }
  if(asked)return dirty;
  // 每天至多用一次原有发信机会分享近况。先看徒弟，再看少数在线熟人。
  if(W.life&&!proactive.some(m=>m.topic&&socDayN(m.t)===day)){
    const school=khRel()?.journey?.school||[];
    const students=school.filter(s=>s.teach&&!s.done).map(s=>known.find(a=>a.p.i===s.i)).filter(Boolean);
    for(const a of new Set([...students,...known.slice(0,5)])){
      if(!a.r||a.r.retry)continue;
      const story=khReunionStory(W,a.p,a.r,a.style,now);
      if(story&&!['study','student'].includes(story.topic)&&!/徒弟|师父/.test(story.x)){      // 师徒没有入口了，信里也不提
        const text=story.topic==='student'?'我 '+socLv(W,a.p,now)+' 级了！':story.topic==='retry'&&story.dg?
          '上回没打过，陪我再去'+ksDgN(story.dg)+'试试？':story.x;
        return post(a.p,text,story.kind,story.dg,story.topic);
      }
    }
  }
  if(khPalShows(W,now,mail))return true;
  for(const {p,style,mine} of known.slice(0,5)){
    const gear=mine&&p.train?.gear?.find(a=>ITEM[a.id]&&a.t<=now&&now-a.t<KH_MAIL_DAY&&p.kit?.eq[a.slot]===a.id);
    if(gear&&!khPalShared(mail,now))
      return post(p,'我换上了【'+ITEM[gear.id].n+'】！'+(style==='高冷'?'还不错。':'下次一起打本，看看这件好不好用。'),'share');
    const text=KH_LETTER_HELLO[style]||'来了呀，今天想去哪里？';
    if(khPalMaySend(CH,p,now,text))return post(p,text,'hello');
  }
  return dirty;
}

// 约你去的地方轮着来：上一次约的是普通本或团本，这次就约秘境。用他的镇石，层数按你的秘境分，不高过他自己打到的。
function khLetterKey(W,p,now,mail){
  const last=mail.find(m=>m.dg&&(m.kind==='invite'||m.kind==='help'));
  const peep=ksOpen(CH)&&!last?.ks?ksPeep(W,p,now):null;
  if(!peep||!ksNeedRoles().includes(ksRoleP(p))||ksKickedNow(ksSocOf(CH,now),p.i,ksWeekN(now)))return null;
  const lv=Math.max(KS_MIN,Math.min(Math.max(peep.best,p.kit?.path?.best||0),Math.max(3,Math.round(ksScore(CH)/100)-1)));
  const dg=KS_DG[Math.floor(socR(W.seed,socDayN(now),p.i,924)()*KS_DG.length)],name='+'+lv+' '+ksDgN(dg);
  const x=['我有块 '+name+' 的镇石，来不来？',name+' 走一趟？就差你了','今晚打 '+name+'，算你一个？',name+'，一起冲？',
    '有空吗？陪我打把 '+name,'我开 '+name+'，给你留了位置'].find(x=>khPalMaySend(CH,p,now,x));
  return x?{x,ks:{dg,lv,own:false}}:null;
}
// 晒装备、晒成绩一天最多一封，剩下的留给约队
const khPalShared=(mail,now)=>mail.some(m=>m.kind==='share'&&!m.gift&&now-m.t<22*3600e3);
// 只转发确实发生的事。分享附上当时的装备编号，换装后仍能查看。
function khPalFriends(){
  return new Set([...(CH.khPals||[]),...Object.keys(CH.khRel?.people||{}).map(Number),...(CH.guild?.mem||[]).map(m=>m.i)])
}
// 急事：有人想离会、问分装、被挖。还有带过人的谢信。
function khPalUrgent(W,now,mail){
  for(const u of CH.guild?.mem||[]){
    if(u.warnedAt==null||u.warnedAt>now||khLifeTrust(u)>=36||now-(u.talkedAt||0)<KH_MAIL_DAY)continue;
    const issue='mood'+u.warnedAt;
    if(mail.some(m=>m.i===u.i&&m.issue===issue))continue;
    const m=khPalPost(CH,W.P[u.i],'会长，我有点想离会，能聊聊吗？','hello','',now);
    if(m){m.issue=issue;return true}
  }
  for(const a of khAffCards()){
    if(!/^(case|offer)/.test(a.id)||mail.some(m=>m.issue===a.id&&m.i===a.i))continue;
    const p=W.P[a.i],o=CH.guild.aff;
    const item=ITEM[o.cases.find(c=>'case'+c.key===a.id)?.item];
    const x=item?'会长，能聊聊【'+item.n+'】怎么分的吗？':'会长，'+SOC_GUILDS[p.f][o.offer.u]+'喊我过去，你怎么看？';
    const m=khPalPost(CH,p,x,'hello','',now);
    if(m){m.issue=a.id;return true}
  }
  for(const i of khPalFriends()){
    const p=W.P[i];if(!p||!khPalMaySend(CH,p,now))continue;
    const r=khRelPerson(CH,p),recent=mail.find(m=>m.i===i&&!m.sent)?.t||0;
    const fresh=t=>t>recent&&t<=now&&now-t<=2*KH_MAIL_DAY;
    const carry=r?.mem.find(v=>v.k==='carry'&&fresh(v.t));
    if(carry&&CH.ksSoc?.fav?.[i]===ksWeekN(carry.t)&&r.thanked!==carry.t){
      const m=khPalPost(CH,p,'谢谢带我！下回缺人喊我，一起打。','hello','',now);
      if(m){r.thanked=carry.t;return true}
    }
  }
  return false;
}
// 晒装备、晒满级、晒层数，一天最多一封。
function khPalShows(W,now,mail){
  if(khPalShared(mail,now))return false;
  for(const i of khPalFriends()){
    const p=W.P[i];if(!p||!khPalMaySend(CH,p,now))continue;
    const recent=mail.find(m=>m.i===i&&!m.sent)?.t||0;
    const fresh=t=>t>recent&&t<=now&&now-t<=2*KH_MAIL_DAY;
    const got=[...(p.kit?.log||[]),...(p.train?.gear||[])].filter(x=>ITEM[x.id]&&fresh(x.t)).sort((a,b)=>b.t-a.t);
    const worn=got.length?Object.values(socEq(p,socLv(W,p,now))):[],row=got.find(x=>worn.includes(x.id));      // 换下来的不晒
    if(row){
      const n='【'+ITEM[row.id].n+'】';
      const m=khPalPost(CH,p,['刚换上'+n+'，好看吗？',n+'到手，今晚拿它试试。','看我这件'+n+'，配不配？','换了'+n+'，打起来顺手多了。'][(i+socDayN(now))%4],'share','',now);
      if(m){m.item=row.id;return true}
    }
    const cap=W.life?.events?.find(e=>e.i===i&&e.kind==='cap'&&fresh(e.t));
    if(cap&&socLv(W,p,now)===LV_CAP&&khPalPost(CH,p,'我满级了！','share','',now))return true;
    const run=p.train;
    if(run?.ks&&run.result!=='未通过'&&fresh(run.t)){
      const n=run.ks+' 层'+ksDgN(run.dg);
      if(khPalPost(CH,p,['我过了 '+n+'！',n+'，刚刚打通。',n+'过了，下回一起？'][(i+socDayN(now))%3],'share','',now))return true;
    }
  }
  return false;
}
function khPalKeyTeam(p,ks,now=socNow()){
  if(!ksOpen(CH)||!p||p.f!==CH.fac||!ksPeep(SAVE.soc,p,now))return [];
  const W=SAVE.soc,r=ksRoleP(p),need=ksNeedRoles(),group={lead:p.i,mem:[{i:p.i,r}],lv:ks.lv};
  if(!need.includes(r))return [];
  need.splice(need.indexOf(r),1);
  const apps=ksApplicants(now).slice().sort((a,b)=>b.score-a.score);
  for(const role of need){
    const a=apps.find(x=>x.r===role&&!group.mem.some(m=>m.i===x.i));
    if(a)group.mem.push({i:a.i,r:role});
  }
  return ksGroupTeam(group,now);
}
// 答复和开本分开校验。好友约车只使用临时编号列表，不写甲、乙队。
function khPalKeyAction(m,key,back){
  const ch=CH,W=SAVE.soc,p=W.P[m.i],now=socNow(),ks=m.ks;
  if(!p||!ks||G||!ksOpen(ch)){toast('请回主城后再组队');return}
  if(key==='cancel'||key==='decline'||key==='later'){
    const hold=key==='later';
    if(hold&&khRel()?.mail.some(v=>v!==m&&khLetterPact(v)&&v.until>=now)){toast('还有一场约好没去的副本');return}
    khRelTxn(()=>{
      khLetterExpire(khRel().mail,now);
      m.read=true;m.state=key;m.answer=hold?'等我半小时':'今天不了';
      if(hold)m.until=now+KH_MAIL_WAIT;
      m.reply=hold?'行，我等你到 '+socClock(m.until):'好，下次再约';
    });
    back();return;
  }
  ksSync(ch);
  const error=x=>{toast(x);back();return false};
  const valid=()=>CH===ch&&SAVE.soc===W&&!G&&ksOpen(ch)&&(!ks.own||ch.keystone?.dg===ks.dg&&ch.keystone.lv===ks.lv);
  if(!valid())return error('镇石已经换了，重新约一趟吧');
  const old=ks.own?null:ksGroups().find(g=>g.lead===p.i&&g.lv===ks.lv&&g.dg===ks.dg&&g.miss.includes(roleOfChar(ch)));
  const live=old&&ksApplyTo(old).ok&&ksCanJoin(old);
  const team=live?ksGroupTeam(old):khPalKeyTeam(p,ks,now);
  if(team.length!==4)return error('当前职责或名额不合适，换个主修再试');
  const go=()=>{
    if(G)return;
    ksSync(ch);
    if(!valid()||m.state==='met'||socNow()>(khLetterPact(m)?m.until:m.t+KH_MAIL_DAY))return error('邀请或镇石已变化，重新约一趟吧');
    const before={...m};
    m.read=true;m.state='met';m.answer='走，现在就打';m.reply='来了！';
    if(ks.own?ksStart(team):live&&ksCanJoin(old)?ksJoin(old):
      saveGame()&&(ksLaunch(ks.dg,ks.lv,{aff:ksAffixes(ks.lv),own:false,host:p.n},team),true)){
      if(SOC.lfg?.ks===ks)SOC.lfg=null;
      return true;
    }
    Object.assign(m,{state:undefined,answer:undefined,reply:undefined},before);back();return false;
  };
  if(!ks.own)return go();
  const seat=(i,name,role)=>'<div>'+socFaceCv(i,i<0?CH.lv:socLv(W,W.P[i],now),46)+'<b>'+name+'</b><i class="role r-'+role+'">'+ROLE_N[role]+'</i></div>';
  KhPlate.page(ksDgN(ks.dg)+' · '+ks.lv+' 层',{bg:'dg-'+ks.dg,mob:DUNGEON[ks.dg].stages.filter(s=>s.boss).pop()?.boss,cap:ks.lv+' 层镇石',seal:'出发'},
    '<div class="kp-ready">'+seat(-1,'你',roleOfChar(CH))+team.map(i=>seat(i,esc(W.P[i].n),ksRoleP(W.P[i]))).join('')+'</div>'+
    '<div class="plLine">使用你的镇石<em>限时 '+ksMMSS(ksLimit(ks.dg,ks.lv))+'</em></div>',
    [{t:'开始',big:1,fn:go},{t:'返回',fn:back}]);
  paintFaces($('#pbody'));
}
