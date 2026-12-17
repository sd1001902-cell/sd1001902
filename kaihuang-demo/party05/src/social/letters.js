// 私信独立于频道，随当前角色保存。只在主城、回信或实际到场时处理，不在战斗帧内抽取伙伴。
const KH_MAIL_WAIT=30*60e3, KH_MAIL_DAY=86400e3;
const KH_MAIL_KINDS=['hello','invite','raid','help','share','wish','return','apprentice','journey','chat'];
const khLetterPact=m=>m.state==='later'||m.state==='go'||m.state==='ask';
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
function khLettersRead(){
  const mail=khRel()?.mail;
  if(!mail?.some(m=>!m.read))return true;
  return khRelTxn(()=>{for(const m of mail)m.read=true});
}
function khLettersValid(rel,W){
  if(!rel.mail)return rel.mail===undefined;
  const states=['go','ask','later','met','cancel','expired','decline','reply'];
  const time=t=>Number.isFinite(t)&&t>=0&&t<864e13;
  return Array.isArray(rel.mail)&&rel.mail.length<=24&&rel.mail.every(m=>
    m&&Number.isInteger(m.i)&&m.i>=0&&W?.P?.[m.i]&&time(m.t)&&typeof m.read==='boolean'&&
    typeof m.x==='string'&&m.x.length<=200&&KH_MAIL_KINDS.includes(m.kind)&&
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
  for(let k=0;k<2;k++){
    const {ix,S,B}=k?MEET.chatSlots(dg,1-first.ix):first;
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
    return {letter:true,book:true,owner:CH,guild:CH.guild,chn:'w',dg,ix,ids,roles};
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
  const story=khReunionReply(m);
  if(khLetterPact(m)&&now>m.until)return [];
  if(m.dg&&(khLetterPact(m)||now-m.t<KH_MAIL_DAY)){
    const a=[btn('go','现在开组',true),btn('ask','帮我喊人')];
    if(khLetterPact(m))return [...a,btn('cancel','取消约定')];
    const greet=story?btn('reply',story.label):m.kind==='return'?btn('reply','当然记得'):m.kind==='apprentice'?btn('reply','做得好'):null;
    return [...a,btn('later','等我半小时'),greet||btn('decline','下次再约')];
  }
  const options=[btn('reply',story?.label||({share:'恭喜啊！',return:'当然记得',apprentice:'做得好'})[m.kind]||'打个招呼',true)];
  if(m.kind==='chat'&&dgOpen()&&now-m.t<KH_MAIL_DAY&&socOnline(SAVE.soc,p,now))
    options.push(btn('go','一起打本'),btn('ask','帮我喊人'));
  return options;
}
function khLetterAct(m,key,back){
  if(!khLetterActions(m).some(a=>a.key===key)){back();return}
  const W=SAVE.soc,p=W.P[m.i],now=socNow(),kind=khRelProfile(p).style;
  const quick=key==='reply'||key==='decline',open=key==='go'||key==='ask',again=khLetterPact(m);
  const say=x=>{toast(x);return false};
  let plan=null;
  if(!quick&&key!=='cancel'){
    if(G)return say('回到主城再约队。');
    if(khRel().mail.some(a=>a!==m&&khLetterPact(a)&&a.until>=now))return say('先赴之前的约，或在私信里取消约定。');
    if(!dgOpen())return say('先完成「遗迹的门」。');
    const target=m.dg||khLetterTarget(p,now);
    if(!target)return say('暂无双方都能进入且有空位的队伍。');
    if(!khLetterAllowed(target,now))return say('暂时进不了这个副本，请核对等级和本周进度。');
    if(!khChatAvailable(W,p,'w',target,now))return say(p.n+' 现在不能来，等对方上线再约。');
    plan=khLetterPlan(p,target,key==='ask',now);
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
      const extra=plan.ids.filter(i=>i!==p.i).map(i=>W.P[i].n);
      const note=extra.length?'我还约到了'+extra.slice(0,2).join('、')+(extra.length>2?'等 '+extra.length+' 人':'')+'。':
        key==='ask'?'暂时没多约到人，咱们先集合。':kind==='高冷'?'好。':'行，我给你留着时间。';
      m.reply=note+socClock(m.until)+' 前一起进'+n+'，集合石见。';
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
    const hp=Number.isFinite(f.left)&&f.left>0&&f.left<100?'，最好一把还剩 '+(f.left<.1?'不到 0.1':+f.left.toFixed(1))+'%':'';
    return {p,dg:r.dg,x:'会长，我们打了 '+f.tries.length+' 次'+khTalkName(f.boss)+hp+'。你带一趟'+DUNGEON[r.dg].n+'，怎么样？'};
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
function khLetterExpire(mail,now){
  let dirty=false;
  for(const m of mail)if(khLetterPact(m)&&m.until<now){
    // 到点后和平改期。玩家只在主动毁约时轻微失信，断网或不在线不会被惩罚。
    m.state='expired';m.reply='没能碰上，咱们下回再约。';dirty=true;
  }
  return dirty;
}
function khLettersTick(W,now=socNow()){
  if(!CH||G||!W||W!==SAVE.soc||!W.P?.length)return false;
  const mail=khRel()?.mail||[],day=socDayN(now),dirty=khLetterExpire(mail,now);
  const last=KH_LETTER_POLL.get(CH);
  if(last!=null&&now>=last&&now-last<60000&&socDayN(last)===day)return dirty;
  KH_LETTER_POLL.set(CH,now);
  // 只限主动私信，玩家主动聊天的回应不占额度。离线数天也不回放过期邀请。
  const proactive=mail.filter(m=>m.kind!=='chat');
  if(proactive.filter(m=>socDayN(m.t)===day).length>=2||
     proactive.some(m=>now-m.t<75*60000)||mail.some(khLetterPact))return dirty;
  const sent=p=>mail.some(m=>m.i===p.i&&socDayN(m.t)===day);
  const post=(p,x,kind,dg='',topic='')=>{
    if(!khLetterSend(CH,p,x,kind,dg,now,topic))return dirty;
    if(!khRelPerson(CH,p))khRelChange(CH,p,[0,0,0],'meet','在主城收到了第一封来信。',now);
    return true;
  };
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
    if(!newcomers.length||Object.keys(khRel()?.people||{}).length)return dirty;
    const p=newcomers.find(q=>khRelProfile(q).style==='热心')||
      newcomers.find(q=>['help','chat'].includes(khLifeTrait(q)))||newcomers[0];
    const text=dgOpen()?'你好！我是'+p.n+'。有空一起打本？进集合石可以先看看阵容。':
      '你好，我是'+p.n+'。有空找我聊聊呀。跟着队长的任务找到遗迹入口，咱们就能约队了。';
    return post(p,text,'hello',khLetterTarget(p,now));
  }
  known.sort((a,b)=>b.score-a.score);
  // 每天至多用一次原有发信机会分享近况。先看徒弟，再看少数在线熟人。
  if(W.life&&!proactive.some(m=>m.topic&&socDayN(m.t)===day)){
    const school=khRel()?.journey?.school||[];
    const students=school.filter(s=>s.teach&&!s.done).map(s=>known.find(a=>a.p.i===s.i)).filter(Boolean);
    for(const a of new Set([...students,...known.slice(0,5)])){
      if(!a.r||a.r.retry)continue;
      const story=khReunionStory(W,a.p,a.r,a.style,now);
      if(story)return post(a.p,story.x,story.kind,story.dg,story.topic);
    }
  }
  const wish=proactive.some(m=>m.kind==='wish'&&now-m.t<2*KH_MAIL_DAY)?null:khLetterWish(now);
  for(const {p,old,style,r,mine} of known.slice(0,5)){
    const loss=r?.retry||(old?.last&&!old.last.win&&{boss:old.last.id,dg:old.dg});
    if(loss&&MOB[loss.boss]&&khLetterAllowed(loss.dg,now,loss.boss)&&
      khLetterPlan(p,loss.dg,false,now)&&!recent.some(m=>m.i===p.i&&m.kind==='raid')){
      const tip=CH.khReview?.boss===loss.boss&&CH.khReview.ready?.includes(khReviewId({soc:p.i,name:p.n,cls:p.c}))&&KH_REVIEW[CH.khReview.key]?.[1];
      const health=loss.left>0&&loss.left<100?'，还剩 '+loss.left+'% 血':'没过';
      return post(p,'上回一起打'+khTalkName(loss.boss)+health+'。'+(tip?'这次'+tip+'。':'')+'再去试试？','raid',loss.dg);
    }
    if(wish&&khLetterPlan(p,wish.dg,false,now))
      return post(p,wish.scales?'还在攒巨鲲碎片吗？这周一起去天倾墟打'+khTalkName(wish.boss)+'吧。':'你想要的【'+wish.item.n+'】，'+khTalkName(wish.boss)+'有机会掉。去'+DUNGEON[wish.dg].n+'碰碰运气？','wish',wish.dg);
    const gear=mine&&p.train?.gear?.find(a=>ITEM[a.id]&&a.t<=now&&now-a.t<KH_MAIL_DAY&&p.kit?.eq[a.slot]===a.id);
    if(gear&&!recent.some(m=>m.i===p.i&&m.kind==='share'))
      return post(p,'我换上了【'+ITEM[gear.id].n+'】！'+(style==='高冷'?'还不错。':'下次一起打本，看看这件好不好用。'),'share');
    const dg=khLetterTarget(p,now);
    if(dg){
      const place=DUNGEON[dg].n,help=CH.lv>=socLv(W,p,now)+3;
      const intro=style==='高冷'?place+'，走？':style==='指挥'?place+'开组吗？职责咱俩先分好。':
        (r?.teams>2?'老搭档，':'')+'要不要一起去'+place+'？';
      const story=help?'我想打'+place+'，你方便带我一趟吗？':intro;
      if(!recent.some(m=>m.i===p.i&&m.x===story))return post(p,story,help?'help':'invite',dg);
    }
    const text=KH_LETTER_HELLO[style]||'来了呀，今天想去哪里？';
    if(!recent.some(m=>m.i===p.i&&m.x===text))return post(p,text,'hello');
  }
  return dirty;
}
