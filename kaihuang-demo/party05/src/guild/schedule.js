// 每个公会独立记出勤、战报和周进度。旧档从本版第一次上线起计时，不补写改版前的战绩。
const KH_AUTO_TITLES={vice:'副会长',captain:'开荒团长',mentor:'二团团长',recruit:'招募官',elite:'精英',member:'会员',trial:'见习'};
const KH_AUTO_RAIDS=DG_LIST.filter(id=>DUNGEON[id].raid);
const KH_AUTO_RULES=['fair','roll','dkp','lead'];
function khAutoState(g){
  return g.auto||(g.auto={from:socNow(),five:true,raid:true,heroic:true,first:false,legend:false,recruit:true,
    rule:'fair',pending:[],reports:[],cleared:[],read:0});
}
function khAutoUnread(g){
  const a=g?.auto;
  return !!(a&&(KH_LEGEND_ON&&a.pending.length||a.reports[0]?.t>a.read));
}
function khAutoKnown(ch,b){
  return !!(ch.dg?.[b]>0||ch.khBook?.[b]?.wins>0||ch.raid?.done?.includes(b)||ch.guild.auto?.cleared.includes(b));
}
function khAutoHeroKnown(ch,b){
  return !!(ch.khHeroBook?.[b]?.wins||ch.khHeroWeek?.done?.includes(b)||ch.guild.auto?.heroCleared?.includes(b));
}
function khAutoDone(a,t,heroic=false){
  const r=heroic?a.heroWeek:a.week;
  return r?.wk===weekKey(t)?r.done:[];
}
function khAutoProgress(g){
  const done=khAutoDone(khAutoState(g),socNow()),hero=khAutoDone(g.auto,socNow(),true);
  return KH_AUTO_RAIDS.map(dg=>{
    const list=socBosses(dg);
    return {dg,n:list.length,hero:list.filter(b=>hero.includes(b)).length,known:list.filter(b=>khAutoKnown(CH,b)).length,done:list.filter(b=>done.includes(b)).length};
  });
}
function khAutoPlan(W,g,t,onlyRaid=false){
  const a=khAutoState(g),d=socDayN(t);
  const empty=why=>({dg:'',why,team:[],lead:null});
  if(a.day>=d)return empty('今天已经出团，明天再约。');
  if(t<a.from)return empty('出团时间尚未到。');
  if(!a.raid&&!a.five)return empty('自主出团已关闭。');
  const avail=khAutoAvailable(W,g,t);
  const plan=dg=>({dg,...khAutoTeam(W,g,dg,t,socR(W.seed,g.d0,d,DG_LIST.indexOf(dg),24001))});
  const done=khAutoDone(a,t);
  let stop='',short=null;
  if(a.raid){
    for(const dg of KH_AUTO_RAIDS){
      const boss=socBosses(dg).find(b=>!done.includes(b));
      if(!boss)continue;
      if(!a.first&&!khAutoKnown(CH,boss)){stop=stop||'会长保留了新首领的首杀。';continue}
      const q=plan(dg);
      if(q.why){short=q;break}
      const need=DUNGEON[dg].need;
      if(need&&!khAutoKnown(CH,socBosses(need.dg).slice(-1)[0])){
        const avg=q.team.reduce((s,u)=>s+(u.eq?khGuildIl(u.eq):u.p.kit?khGuildIl(u.p.kit.eq):u.lv),0)/q.team.length;
        if(avg<need.il){stop='需先通关'+DUNGEON[need.dg].n+'或团队装等达到 '+need.il+'。';continue}
      }
      return q;
    }
    // 优先普通进度。旧会长可自行开启英雄出团，不改旧档的周锁习惯。
    if(a.heroic){
      const hd=khAutoDone(a,t,true);
      for(const dg of KH_AUTO_RAIDS){
        const bosses=socBosses(dg),boss=bosses.find(b=>!hd.includes(b));
        if(!boss||!bosses.every(b=>khAutoKnown(CH,b))||!a.first&&!khAutoHeroKnown(CH,boss))continue;
        const q=plan(dg);
        if(!q.why&&q.team.every(u=>u.lv>=LV_CAP)&&q.team.reduce((s,u)=>s+khGuildIl(u.eq||u.p.kit?.eq||{}),0)>=57*q.team.length)
          return {...q,heroic:true};
      }
    }
    if(!stop&&!short)stop='本周可挑战的团本已经打完。';
  }
  if(a.five&&!onlyRaid){
    let small;
    for(const dg of KH_TRAIN_DG.slice().reverse()){
      const min=DUNGEON[dg].min||DUNGEON[dg].lv;
      if(avail.filter(r=>r.lv>=min).length<5&&dg!==KH_TRAIN_DG[0])continue;
      const q=plan(dg);
      if(!q.why)return {...q,fallback:a.raid?(short?.why||stop):''};
      if(!small||small.team.length<q.team.length)small=q;
    }
    if(small)return {...small,why:(a.raid?'团本'+(short?.why||stop)+'　':'')+'五人本'+small.why};
  }
  return short||empty(stop||'没有合适的副本。');
}
function khAutoPreview(W,g){
  if(G||W.d!==socDayN(socNow()))return {dg:'',why:'回主城后可以召集。',team:[],lead:null};
  return khAutoPlan(W,g,socNow());
}
function khAutoReport(g,r){
  const a=g.auto,d=socDayN(r.t);
  // 只摘取本次集合前实际发生过的事件，避免出现未来的训练或升等。
  const entries=g.mem.map(m=>SAVE.soc.P[m.i]?.train).filter(v=>v?.d===d&&v.t<=r.t);
  const geared=entries.filter(v=>v.gear?.some(x=>x.t>=v.t&&x.t<=r.t)).length;
  const notices=(g.chronicle||[]).filter(x=>x.t<=r.t&&socDayN(x.t)===d&&/固定组队|成了好友|想离会|升到 40 级|有点失落/.test(x.x));
  r.highlights=['集合前有 '+entries.length+' 位会员完成训练，'+geared+' 人在训练中换装。',...notices.slice(0,3).map(x=>x.x)];
  a.reports=[r,...a.reports.filter(x=>socDayN(x.t)!==d)].slice(0,7);
  const ids=r.team.map(u=>u.i),prefix=r.fights.length?(r.heroic?'英雄 · ':'')+DUNGEON[r.dg].n+' · ':'未成团 · ';
  khLifeLog(g,prefix+r.why,ids,r.t);
  khSagaExpedition(SAVE.soc,r);
}
function khAutoRun(W,g,t,q,manual=false){
  const a=khAutoState(g),d=socDayN(t),{team,lead,dg}=q;
  if(a.day>=d||CH.guild!==g||t<a.from)return false;
  const r={t,dg,manual,lead:lead?.p.i??null,rule:a.rule,team:[],fights:[],chat:[],why:q.why};
  if(q.why){
    if(manual)return false;
    const note='今晚没组起来。'+q.why;
    r.chat=[socGSay(g,r.lead??-2,note,t)];
    khAutoReport(g,r);return true;
  }
  const raid=!!DUNGEON[dg].raid,heroic=!!q.heroic;
  if(heroic){
    if(!raid||!a.raid||!a.heroic||!socBosses(dg).every(b=>khAutoKnown(CH,b))||
      team.some(u=>u.lv<LV_CAP)||team.reduce((s,u)=>s+khGuildIl(u.eq||u.p.kit?.eq||{}),0)<57*team.length)return false;
    r.heroic=true;
  }
  const guests=team.filter(u=>u.guest),members=team.filter(u=>!u.guest).map(u=>u.p);
  if(team.length!==(raid?10:5)||new Set(team.map(u=>u.p.i)).size!==team.length||!members.includes(lead.p)||
    !members.every(p=>khGuildOwn(CH,p))||guests.length>(raid?2:0)||guests.some(({p})=>W.P[p.i]!==p||
      p.f!==CH.fac||socInMyGuilds(p.i)||guildCooling(g,p.i,t)||!socOnline(W,p,t)||socLv(W,p,t)<LV_CAP))return false;
  const oldLog=new Set(g.log),say=(p,x)=>socGSay(g,p.i,x,t);
  const R=socR(W.seed,g.d0,d,DG_LIST.indexOf(dg),lead.p.i,24002);
  const done=khAutoDone(a,t,heroic);
  if(raid)a[heroic?'heroWeek':'week']={wk:weekKey(t),done};
  a.day=d;
  const captain=lead.p;
  const partners=team.reduce((n,u)=>n+khBondBonus(g,u.p,members),0)/team.length;
  const bossLead={...lead,teamwork:partners};
  const eager=khLifeTrait(captain)==='vet';
  const fragile=team.find(u=>khLifeTrait(u.p)==='moan'&&u.p!==captain);
  const patience=raid?Math.min(8,3+Math.floor(lead.duty/30)+(eager?1:0)):3;
  const budget=raid?Math.round(2100+12*lead.duty):1450;
  let cost=0,wipes=0,end='';
  r.team=team.map(({p,m,lv,role,tree,guest,eq})=>{
    const kit=guest?{eq}:khGuildKit(p,lv);
    m.autoRuns=(m.autoRuns||0)+1;
    if(p===captain)m.autoLed=(m.autoLed||0)+1;
    return {i:p.i,role,tree,lv,...(guest?{guest:true}:{}),tier:khGuildIl(kit.eq),dmg:0,heal:0,dead:0};
  });
  say(captain,(q.fallback?'团本'+q.fallback.replace(/。$/,'')+'。改约':'开组')+(heroic?'英雄 · ':'')+DUNGEON[dg].n+'，'+team.length+' 人到齐。'+(guests.length?'外援：'+guests.map(u=>u.p.n).join('、')+'。':''));
  const healer=team.find(u=>u.role==='heal'&&u.p!==captain),tank=team.find(u=>u.role==='tank'&&u.p!==captain);
  if(healer)say(healer.p,(healer.tree===botTree(healer.p.c,healer.p.n)?'我来治疗':'我切治疗')+(tank?'，先盯着'+tank.p.n+'。':'，看好血条。'));
  for(const boss of socBosses(dg)){
    if(raid&&done.includes(boss))continue;
    const name=socShort(MOB[boss].n),first=raid&&!(heroic?khAutoHeroKnown(CH,boss):khAutoKnown(CH,boss));
    if(first&&!a.first){end=name+'留给会长首杀。';break}
    if(cost>=budget){end='时间到了，下次继续。';break}
    const f={boss,win:false,left:100,first:false,tries:[],loot:[]};
    r.fights.push(f);
    for(let n=0;n<patience;n++){
      for(const u of team)u.practice=u.m.practice?.[boss]||0;
      const x=khAutoFight(W,team,dg,boss,bossLead,R,heroic);
      cost+=x.seconds+45;
      f.tries.push({left:x.left,seconds:x.seconds,why:x.why});
      f.left=Math.min(f.left,x.left);
      for(const stat of x.stats){
        const row=r.team.find(v=>v.i===stat.i);
        row.dmg+=Math.round(stat.dmg);row.heal+=Math.round(stat.heal);row.dead+=stat.dead?1:0;
      }
      for(const {m,practice} of team){
        const table=m.practice||(m.practice={});
        table[boss]=Math.min(8,practice+1);
      }
      if(x.win){
        f.win=true;f.first=first;
        if(raid){
          done.push(boss);
          const history=heroic?(a.heroCleared??=[]):a.cleared;
          if(!history.includes(boss))history.push(boss);
        }
        khBondConnect(g,members,t,2,'击败'+name);
        const eligible=team.filter(({p,guest})=>!guest&&(!raid||!khAutoDone(p.autoLoot||{},t,heroic).includes(boss)));
        f.loot=khAutoLoot(W,g,eligible,boss,t,lead,socR(W.seed,g.d0,d,DG_LIST.indexOf(dg),socBosses(dg).indexOf(boss),24004),heroic);
        for(const {p,role,tree,lv} of eligible){
          if(raid)khAutoLock(p,boss,t,heroic);
          if(lv!==LV_CAP||!p.kit)continue;
          const kit=p.kit;
          p.kit=khCrewAdvance(p,kit,{boss,heroic,t,role,ti:tree});
          if(p.kit.log!==kit.log){
            const {id,old,stored}=p.kit.log[0];
            f.loot.push({i:p.i,id,old:stored?'':old,why:'本周套装补缺'});
          }
        }
        if(first||n>=2)say(captain,name+'倒了！'+(first?'公会自主首杀。':'第 '+(n+1)+' 次总算过了。'));
        break;
      }
      wipes++;
      if(n<2)khBondConnect(g,members,t,1,'挑战'+name,true);
      if(!n)say(captain,name+'还剩 '+x.left+'%，'+x.why+'。');
      if(fragile&&n>=2&&R()<.16){
        say(fragile.p,'这几次都没挺过去，我先休息了。');
        end=fragile.p.n+'先走了，散团。';break;
      }
      if(cost>=budget){end='时间到了，先散团。';break}
    }
    if(!f.win){
      end=name+'最低剩 '+f.left+'%。'+(end||'先散团。');
      break;
    }
  }
  const n=r.fights.filter(f=>f.win).length;
  r.why='击杀 '+n+' 个首领，团灭 '+wipes+' 次。'+(end||'全通。');
  say(captain,r.why);
  r.chat=g.log.filter(m=>!oldLog.has(m)&&m.t===t).slice(-20);
  khAutoReport(g,r);
  return true;
}
function khAutoLock(p,boss,t,heroic=false){
  // 玩家带团和自主出团共用会员周锁。普通与英雄分别记账。
  const old=p.autoLoot||{week:{wk:weekKey(t),done:[]}}, done=khAutoDone(old,t,heroic).slice();
  if(!done.includes(boss))done.push(boss);
  p.autoLoot={...old,[heroic?'heroWeek':'week']:{wk:weekKey(t),done}};
}
// 先把一天的训练按时间排序，到集合点再出团。相同的随机种子和时间表用于离线与在线。
const KH_AUTO_DIRTY=new WeakSet();
function khAutoSlot(W,ch,t,last){
  const g=ch.guild,a=khAutoState(g),d=socDayN(t);
  if(t<a.from||a.day>=d||a.check>=t||(!a.raid&&!a.five))return;
  const owner=CH;
  try{
    CH=ch;
    const q=khAutoPlan(W,g,t,!last&&a.raid);
    a.check=t;
    if(q.why&&!last)return;
    if(khAutoRun(W,g,t,q))KH_AUTO_DIRTY.add(W);
  }finally{CH=owner}
}
function khAutoFlush(W){
  if(!KH_AUTO_DIRTY.has(W)||KH_AUTO_BUSY)return;
  if(khWriteDisk()){
    KH_AUTO_DIRTY.delete(W);
    if(SCREEN==='soc'&&SOCU.gv==='auto')buildSoc();
  }else toast('公会进度尚未写入，请检查存储空间。');
}
function khAutoOrder(W,ch,d,now,list){
  const g=ch.guild,a=khAutoState(g);
  if(a.day<d||a.day==null){
    for(const h of [21.5,22]){
      const t=socT(d,h);
      if(t>=a.from&&t<=(now??Infinity)&&!(a.check>=t))list.push({t,last:h===22});
    }
  }
  list.sort((a,b)=>a.t-b.t||Number(!a.p)-Number(!b.p)||(a.p?.i||0)-(b.p?.i||0));
  for(const {p,t,last} of list){
    if(p)khTrainDay(W,p,d,Math.floor(Math.min(socCap(),p.L+p.g)),g,now);
    else khAutoSlot(W,ch,t,last);
  }
}
// 到点若会长正在带队，本次占用该队员。即使随后回城补算，他也不会同时出现在两趟活动中。
function khAutoOccupied(g,now){
  if(!g||G?.kind!=='dungeon'||!G.party||!G.khPartyAt)return;
  const d=socDayN(now),a=khAutoState(g);
  if(a.day>=d||socHour(now)<21.5)return;
  for(const hour of [21.5,22]){
    const at=socT(d,hour);
    if(now<at||at<G.khPartyAt||a.check>=at||a.busy?.[at])continue;
    if(a.busy?.d!==d)a.busy={d};
    a.busy[at]=G.party.filter(u=>u.kind==='bot'&&Number.isInteger(u.soc)).map(u=>u.soc);
  }
}
// 旧版会友拉人事件改走申请列表。优先推荐能补当前阵容空缺的同阵营玩家。
function khAutoSuggest(W,g,f,d,R,by){
  const a=khAutoState(g);
  if(!a.recruit||a.suggested===d||g.app?.d!==d)return false;
  const recruiter=g.mem.find(m=>m.office==='recruit');
  const sender=W.P[recruiter?.i??by];
  if(!sender||!khLifeMember(g,sender))return false;
  const roster=guildMem(W,g);
  const weight=r=>roster.filter(p=>khChatSpec(p,r)>=0).length;
  const need=weight('tank')<weight('heal')?'tank':'heal';
  const pool=guildPool(W,g,f,d).filter(p=>p.u<0);
  if(!pool.length)return false;
  const rank=p=>(khChatSpec(p,need)>=0?25:0)+(p.L>=40?12:0)+p.act*10+p.L*.3+R()*8;
  const p=pool.map(p=>({p,v:rank(p)})).sort((a,b)=>b.v-a.v)[0].p;
  const role=khChatSpec(p,need)>=0?need:TREE[p.c][botTree(p.c,p.n)].role||'dps';
  g.app.list.unshift({i:p.i,m:sender.n+' 推荐 · 能打'+ROLE_N[role]+'，等会长批准。'});
  a.suggested=d;
  socGSay(g,sender.i,'我问过'+p.n+'了，能打'+ROLE_N[role]+'，入会申请交给你啦。');
  return true;
}
// 手动操作按一次存档提交，存储失败则还原会内记录和成员装备。保留角色与世界对象的身份。
function khAutoAction(kind,key,value){
  const g=CH?.guild,W=SAVE.soc,now=socNow();
  if(!g||!W||khOtherSave()||KH_AUTO_BUSY)return false;
  if((kind==='award'||kind==='run')&&G){toast('请先回主城');return false}
  if(W.d!==socDayN(now)){toast('日期已变，请重新打开公会');return false}
  const a=khAutoState(g),q=kind==='run'?khAutoPreview(W,g):null;
  if(q?.why){toast(q.why);return false}
  if(kind==='read'&&!(a.reports[0]?.t>a.read))return true;
  const oldRel=CH.khRel,prev={...g},orig=g.mem.map(m=>W.P[m.i]).filter(Boolean).map(p=>[p,p.kit,p.autoLoot]);
  const undoSaga=kind==='run'||kind==='award'?khSagaUndo(W,orig.map(a=>a[0]).concat(q?.team.filter(u=>u.guest).map(u=>u.p)||[])):null;
  const rollback=()=>{
    undoSaga?.();
    for(const k of Object.keys(g))if(!(k in prev))delete g[k];
    Object.assign(g,prev);
    if(oldRel)CH.khRel=oldRel;else delete CH.khRel;
    for(const [p,kit,loot] of orig){
      if(kit)p.kit=kit;else delete p.kit;
      if(loot)p.autoLoot=loot;else delete p.autoLoot;
    }
  };
  let msg='';
  try{
    if(kind==='run'||kind==='award'){
      Object.assign(g,JSON.parse(JSON.stringify(g)));
      for(const [p,,loot] of orig)if(loot)p.autoLoot=JSON.parse(JSON.stringify(loot));
      if(kind==='run'){
        const plan=khAutoPlan(W,g,now);
        if(plan.why||!khAutoRun(W,g,now,plan,true)){rollback();return false}
        g.auto.read=now;msg='今日出团已结束，战报已记录。';
      }else{
        if(oldRel)CH.khRel=JSON.parse(JSON.stringify(oldRel));
        const row=khAutoAward(W,g,key,value);
        if(!row){rollback();toast('这件装备或可分配名单已更新。');return false}
        for(const r of g.auto.reports)for(const f of r.fights){
          const j=f.loot.findIndex(v=>v.key===key);
          if(j!==-1)f.loot[j]=row;
        }
        if(row.i!=null)khSagaGear(W,W.P[row.i],now,row.id);
        msg=row.i==null?'分配已结束':W.P[row.i].n+' 已换上'+ITEM[row.id].n;
      }
    }else if(kind==='set'){
      if(!(key==='rule'?KH_AUTO_RULES.includes(value):['five','raid','heroic','first','legend','recruit'].includes(key)&&typeof value==='boolean'))return false;
      g.auto={...a,[key]:value};
    }else if(kind==='office'){
      if(!Object.hasOwn(KH_AUTO_TITLES,value)||!g.mem.some(m=>m.i===key)||!W.P[key])return false;
      const unique=['captain','mentor','vice','recruit'].includes(value);
      g.mem=g.mem.map(m=>m.i===key?{...m,office:value}:unique&&m.office===value?{...m,office:'member'}:m);
      g.chronicle=(g.chronicle||[]).slice();g.log=g.log.slice();
      msg=W.P[key].n+' 的职位调整为'+KH_AUTO_TITLES[value]+'。';
      khLifeLog(g,msg,[key],now);socGSay(g,-2,msg,now);
    }else if(kind==='read')g.auto={...a,read:a.reports[0].t};
    else return false;
    if(!khWriteDisk())throw Error('save');
  }catch(e){
    rollback();
    if(e.message!=='save')console.warn('公会操作取消',e);
    toast('未能保存，本次操作已撤回。');return false;
  }
  if(msg)toast(msg);
  return true;
}
function khAutoReply({target:p,x,chn}){
  const g=CH.guild;
  if(!p||!g||!khLifeMember(g,p)||!/(昨晚|今晚|公会团|自主出团|出团|离线团|团本进度|分到什么|拿到什么|公会战报)/.test(x))return false;
  if(chn!=='g')return khTalkReply(chn,p,'公会团的战报咱们回公会频道聊。',{topic:'life'});
  const say=msg=>khTalkReply(chn,p,msg,{topic:'life'});
  const a=khAutoState(g);
  if(/今晚|几点|什么时候/.test(x))return say(!a.five&&!a.raid?'现在没安排自主出团。':a.day===socDayN(socNow())?'今天公会队已经打完了，明天再约。':'晚上九点半先集合，缺人就十点再试。');
  const day=socDayN(socNow()),last=g.auto.reports.find(r=>(!x.includes('昨晚')||socDayN(r.t)===day-1)&&r.team.some(u=>u.i===p.i));
  if(!last)return say(x.includes('昨晚')?'昨晚我没跟公会团出发。':'最近我没跟过公会团，等下次集合。');
  const loot=last.fights.flatMap(f=>f.loot).filter(a=>a.i===p.i).map(a=>'【'+ITEM[a.id].n+'】');
  if(/分到|拿到/.test(x))return say(loot.length?'上次出团我拿到了'+loot.join('、')+'。':'那次我没拿到装备。');
  return say('我跟团去了'+DUNGEON[last.dg].n+'，'+last.why);
}
// 跨很多天时分段结算。每次只推进完整日，暂停或离开时也可从已完成的日期接续。
let KH_AUTO_BUSY=false;
function khAutoCatch(resume){
  if(KH_AUTO_BUSY)return true;
  const W=SAVE.soc,today=socDayN(socNow());
  if(!CH||!W||today-W.d<2||typeof window?.requestAnimationFrame!=='function')return false;
  const owner=CH;
  KH_AUTO_BUSY=true;
  const panel=document.createElement('div');
  panel.style.cssText='position:absolute;inset:0;display:grid;place-items:center;background:#100e0be8;color:#efdaaf;font:600 17px var(--serif);z-index:9990';
  panel.textContent='整理离线进度…';$('#app').appendChild(panel);
  const finish=()=>{KH_AUTO_BUSY=false;panel.remove()};
  function step(){
    if(owner!==CH||SAVE.soc!==W||khOtherSave()){finish();return}
    try{
      const start=performance.now();
      do{socDays(W,today,Math.min(W.d+1,today))}while(W.d<today&&performance.now()-start<7);
      if(W.d<today){
        panel.textContent='整理离线进度　还剩 '+(today-W.d)+' 天';
        requestAnimationFrame(step);return;
      }
    }catch(e){finish();console.error(e);toast('离线进度和公会日报未能结算，请重新进入。');return}
    finish();resume();
  }
  requestAnimationFrame(step);return true;
}


