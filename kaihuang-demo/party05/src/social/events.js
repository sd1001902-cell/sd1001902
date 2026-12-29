// 入场时识别世界玩家。原来的固定队旅人只在实际参战后建立社交身份，不修改旧队伍、装备、职业与战斗属性。
function khRelFighter(g,u,register=false){
  if(!CH||u.kind!=='bot'||!SAVE.soc)return null;
  const W=SAVE.soc;
  if(u.soc!==undefined)return khGuildPerson(u.soc,u.name,u.cls);
  if(!CH.id||u.name===CH.name||!FAC[CH.fac].races.includes(u.race))return null;
  const local=khCrewHost(CH,u.name,u.cls,u.race);
  if(local||!register)return local||null;
  // 不按重名推断老关系，也不把一次性演练/随机路人塞进持久世界。
  if(W.P.length>=512||W.P.some(p=>p.n===u.name&&p.f===CH.fac))return null;
  const mate=khInviteRows().find(m=>m.id===undefined&&m.n===u.name&&m.c===u.cls&&m.r===u.race);
  if(!mate)return null;
  const p=khInviteCreate(W,{...mate,lv:g.dg.lv});
  const key=khCrewKey(u.name,u.cls,u.race);
  if(CH.khCrewGear?.[key]){
    p.kit=CH.khCrewGear[key];delete CH.khCrewGear[key];
  }
  return p;
}
function khRelJoin(g,p,t){
  const ids=g.khTogether||(g.khTogether=new Set());
  if(ids.has(p.i))return false;
  ids.add(p.i);
  const r=khRelPerson(CH,p,true);
  r.teams++;
  const label=DUNGEON[g.dgId].n;
  if(!r.mem.length)khRelChange(CH,p,[2,0,0],'meet','在'+label+'初识，第一次并肩作战。',t);
  else if(r.teams===1)khRelChange(CH,p,[2,0,0],'team','第一次组队前往'+label+'。',t);
  return khLettersAttend(CH,p,g.dgId,t);
}
function khRelEnter(g){
  if(!CH||g?.kind!=='dungeon'||!DUNGEON[g.dgId]||!SAVE.soc)return;
  let met=false;
  for(const u of g.party){
    const p=khRelFighter(g,u);
    if(p)met=khRelJoin(g,p,socNow())||met;
  }
  // 如约赴会时立即存一次，普通入场随原游戏的存盘周期。
  if(met)saveGame();
}
function khRelBattle(g,boss,win,first=false,left=null){
  if(!CH||g?.kind!=='dungeon'||!DUNGEON[g.dgId]||!SAVE.soc||g.khRetreat)return;
  if(!win&&g.t<8)return;
  const k=[g.tick,win,boss].join('/');
  if(g.khRelEvent===k)return;
  g.khRelEvent=k;
  const t=socNow(),seen=new Set(),place=MOB[boss]?khTalkName(boss):g.dg.n;
  for(const u of g.party){
    const p=khRelFighter(g,u,true);
    if(!p||seen.has(p.i))continue;
    seen.add(p.i);
    khRelJoin(g,p,t);
    const r=khRelPerson(CH,p,true),traits=khRelTraits(p);
    const likes=s=>traits[0]===s?2:traits.includes(s)?1:0;
    const day=socDayN(t);
    if(r.day!==day){r.day=day;r.daily=0}
    // 同一首领反复重试保留真实次数，但感情增益有每日上限。
    const gain=r.daily<12||first;
    r.daily++;
    if(win){
      r.wins++;
      if(first)r.first++;
      const extra=likes('好胜')+likes('指挥');
      const dx=first?[5+likes('义气'),3,4+extra]:[2+(likes('依赖')?1:0),1,1+(extra?1:0)];
      const x=first?'并肩拿下你的首次击杀 · '+place+'。':
        r.retry?.boss===boss?'再战'+place+'，这回赢了。':r.wins===1?'第一次一起击败了'+place+'。':'';
      khRelChange(CH,p,gain?dx:[0,0,0],first?'first':'win',x,t);
      if(r.retry?.boss===boss)delete r.retry;
    }else{
      r.wipes++;
      const pct=Number.isFinite(left)&&left>0&&left<=100?Math.ceil(left*10)/10:0;
      const again=r.retry&&r.retry.boss===boss?r.retry.n+1:1;
      r.retry={t,dg:g.dgId,boss:boss||'',n:again,left:pct};
      const lost=likes('暴躁')+likes('功利');
      const dx=[1+likes('义气')-lost,likes('佛系')||likes('热心')?1:0,lost&&again>=3?-1:0];
      const x=again===1||again===3||again%10===0?'一起挑战'+place+'未能过关'+(pct?'，还剩 '+pct+'% 血量。':'。'):'';
      khRelChange(CH,p,gain?dx:[0,0,0],'wipe',x,t);
    }
    khJourneyFight(CH,p,g.dgId,boss,win,t);
    khSagaResult(SAVE.soc,p,t,win?'win':'loss',boss);
  }
}
function khRelTick(W,now){
  if(!CH||!W||G&&khTownBusy(G)||KH_AUTO_BUSY||khLostFocus||typeof document!=='undefined'&&document.hidden)return;
  const last=KH_REL_CLOCK.get(CH);
  if(last&&now>=last&&now-last<30000)return;
  KH_REL_CLOCK.set(CH,now);
  // 仅主城低频推进。动作只在一轮结束后合并保存，同一账号的其他角色不产生代答。
  const migrate=!CH.khPals;khPals();
  const saga=khSagaTick(W,now);
  const journey=khJourneyTick(W,now);
  const affairs=khAffTick(W,now);
  const letters=khLettersTick(W,now);
  const daily=khPalGuildDaily(W,now);
  if(migrate||saga||journey||affairs||letters||daily){
    if(!khWriteDisk()&&!khLostFocus)toast('好友消息未保存，请检查本机空间');
  }
}
function khRelValid(ch,W){
  const a=ch.khRel;
  if(a===undefined)return true;
  const map=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
  const n=x=>Number.isSafeInteger(x)&&x>=0;
  const time=x=>Number.isFinite(x)&&x>=0&&x<864e13;
  const text=(x,l)=>typeof x==='string'&&x.length<=l;
  const person=i=>n(i)&&W.P[i]?.f===ch.fac;
  if(!W||!map(a)||a.v!==1||!map(a.people)||!Array.isArray(a.news)||a.news.length>24||!Array.isArray(a.mail))return false;
  for(const [key,r] of Object.entries(a.people)){
    if(!map(r)||!person(r.i)||key!==String(r.i)||!time(r.t)||!time(r.last))return false;
    if(![r.close,r.trust,r.respect].every(v=>n(v)&&v<=100)||![r.teams,r.first,r.wins,r.wipes,r.gifts].every(n))return false;
    if(![r.peak,r.day,r.daily,r.talkDay,r.greetings].every(v=>v===undefined||n(v))||r.greetAt!==undefined&&!time(r.greetAt))return false;
    if(!Array.isArray(r.mem)||r.mem.length>80||!r.mem.every(m=>map(m)&&time(m.t)&&text(m.x,170)&&text(m.k,32)))return false;
    const z=r.retry;
    if(z!==undefined&&(!map(z)||!time(z.t)||!n(z.n)||!DG_LIST.includes(z.dg)||z.boss!==''&&!Object.hasOwn(MOB,z.boss)||!Number.isFinite(z.left)||z.left<0||z.left>100))return false;
  }
  if(a.askDay!==undefined&&(!n(a.askDay)||!n(a.askCount)||a.askCount>2))return false;
  if(a.offerDay!==undefined&&!n(a.offerDay))return false;
  if(!a.news.every(m=>map(m)&&person(m.i)&&(m.j===-1||person(m.j))&&time(m.t)&&text(m.x,180)))return false;
  return khLettersValid(a,W)&&a.mail.every(m=>person(m.i))&&khJourneyValid(a,W);
}

// 只有新产生的心愿散件可主动相让。离线分装、已结算/未分配的旧箱、套装、传说、坐骑不参与。
function khRelOffer(ch,g,rows){
  if(!ch.khWish?.length||!ch.khRel||!SAVE.soc)return;
  const t=socNow(),d=socDayN(t);
  if(ch.khRel.offerDay===d)return;
  for(const row of rows){
    const it=ITEM[row.id];
    if(!it||row.decided||it.legend||it.setTier||!khWished(ch,row.id)||khHeldState(ch,row.id)||!khCanNeed(ch,it))continue;
    for(const [i,v] of row.rolls.entries()){
      if(v.me||v.khLocked||v.choice==='pass')continue;
      const p=khRelFighter(g,g.party[i]),r=khRelPerson(ch,p);
      if(!r||p.n!==v.n||p.c!==v.cls||khRelRank(r,t)<5)continue;
      const friendly=khRelTraits(p).some(k=>k==='义气'||k==='热心'||k==='佛系');
      if(!friendly&&r.trust<90)continue;
      if(v.choice==='need'&&(r.trust<85||!friendly))continue;
      v.choice='pass';v.khYield=true;ch.khRel.offerDay=d;
      khRelChange(ch,p,[1,0,0],'yield','知道你想要【'+it.n+'】，这回我就不掷点了。',t);
      khRelNews(ch,p,p.n+' 记得你的心愿，主动放弃【'+it.n+'】的掷点。',t);
      return;
    }
  }
}
