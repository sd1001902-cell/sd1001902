// 一份存档共用一座世界。经历以原世界编号为准，私人回忆和已读位置归当前角色。
// 系统只消费已经发生的动作，不消耗战斗随机数、不调用角色掉落或周进度结算。
const KH_SAGA_CAP=144,KH_SAGA_KEEP=96,KH_SAGA_DAYS=14;
const KH_SAGA_KINDS=new Set(['ride','teach','recover','return','lead','guild','duel','goal','loss','cap','win','gear','meet']);
const KH_SAGA_CLOCK=new WeakMap(), KH_SAGA_PLAN=new WeakMap();
function khSagaStart(W,now){
  if(W.life)return W.life;
  const life=W.life={v:1,start:now,until:now,serial:0,actors:{},kin:{},events:[],keeps:[]};
  // 第一次见到这个世界时只记录此刻在线的人透露的打算，不倒推玩家不曾见过的故事。
  for(const fac of ['seal','star']){
    const live=socOnlineList(W,fac,now),picked=new Set();
    for(const p of live){
      const a=khAimProfile(W,p,now);
      if(picked.has(a.type))continue;
      picked.add(a.type);
      khSagaEvent(W,p,now,'goal',p.n+' 眼下的打算是「'+a.goal+'」。');
      if(picked.size===2)break;
    }
  }
  return life
}
function khSagaEvent(W,p,t,kind,text,j=-1){
  const life=W?.life;
  if(!life||!p||W.P[p.i]!==p||!Number.isFinite(t)||t<life.start||!text)return false;
  if(j===p.i||W.P[j]?.f!==p.f)j=-1;
  const rows=life.events;
  text=String(text).slice(0,128);
  let pos=rows.length;
  while(pos&&rows[pos-1].t>t)pos--;
  for(let k=pos-1;k>=0&&rows[k].t===t;k--){
    const r=rows[k];
    if(r.i===p.i&&r.j===j&&r.kind===kind&&r.text===text)return false;
  }
  const e={t,i:p.i,j,kind,text,n:++life.serial};
  rows.splice(pos,0,e);
  if(rows.length>KH_SAGA_CAP){
    const old=rows.shift();
    // 另留一些转折，避免人气角色和同一场出团挤掉其他人的生平。
    if(['ride','teach','recover','return','lead','guild','duel','goal','loss','cap','win'].includes(old.kind)){
      const keep=life.keeps,k=keep.findIndex(r=>r.i===old.i&&r.kind===old.kind);
      if(k>=0)keep.splice(k,1);
      keep.push(old);
      if(keep.length>KH_SAGA_KEEP)keep.shift()
    }
  }
  return true
}
function khSagaNews(W,ch,mode='all',i=-1){
  if(!W?.P||!ch)return [];
  const known=ch.khRel?.people||{},life=W.life,now=socNow(),person=mode==='person';
  const team=mode==='guild'?new Set((ch.guild?.mem||[]).map(m=>m.i)):null;
  const show=k=>k>=0&&(person?k===i:team?team.has(k):mode==='known'?!!known[k]:true);
  const rows=life?(mode==='all'?life.events:life.events.concat(life.keeps)).filter(e=>
    e.t<=now&&W.P[e.i]?.f===ch.fac&&(show(e.i)||show(e.j))):[];
  if(person&&W.P[i]?.f===ch.fac){
    for(const m of known[i]?.mem||[])if(m.t<=now&&m.x)
      rows.push({i,j:-1,t:m.t,kind:'memory',text:m.x});
  }
  return rows.sort((a,b)=>b.t-a.t||(b.n||0)-(a.n||0));
}
function khSagaBrief(W,ch){
  if(!W?.life||!ch)return '';
  let n=0;
  const now=socNow();
  for(const e of W.life.events)if(e.n>(ch.khSagaSeen||0)&&e.t<=now&&W.P[e.i]?.f===ch.fac)n++;
  return n?'山海见闻 · '+(n>99?'99+':n)+' 条新事':'';
}
function khSagaRead(W,ch){
  if(W?.life&&ch&&SAVE.soc===W&&CH===ch)ch.khSagaSeen=W.life.serial;
}
// 将每人一次的独立行动排进当天实际在线时段，午夜不使用次日作息。
// 排程仅驻内存；读档时同一人同一天仍得到相同时刻，已做过的行动由 d 去重。
function khSagaPlan(W,d){
  const rows=[];
  for(const p of W.P){
    if(!p.a||p.j>d)continue;
    const R=socR(W.seed,p.i,d,43107),spans=socWin(W,p,d);
    const [s,e]=socPick(spans,R),lo=Math.max(0,s),hi=Math.min(24,e);
    if(hi<=lo)continue;
    const t=Math.floor(socT(d,lo+(hi-lo)*(.08+R()*.79)));
    if(t>W.life.start)rows.push({p,t});
  }
  rows.sort((a,b)=>a.t-b.t||a.p.i-b.p.i);
  const plan={d,rows,k:0};
  KH_SAGA_PLAN.set(W.life,plan);
  return plan
}
function khSagaAdvance(W,d,until,close){
  const life=W.life;
  if(!life||until<life.start||until<life.until)return;
  let a=KH_SAGA_PLAN.get(life);
  if(!a||a.d!==d)a=khSagaPlan(W,d);
  while(a.k<a.rows.length&&a.rows[a.k].t<=until){
    const {p,t}=a.rows[a.k++];
    if(t>life.until&&p.a&&W.P[p.i]===p)khAimDay(W,p,d,t);
  }
  if(close&&!(life.day>=d)){
    khKinDay(W,d,until);
    life.day=d;
  }
  life.until=until;
}
function khSagaTick(W,now){
  if(!W||W!==SAVE.soc||!CH||G&&khTownBusy(G)||khLostFocus||KH_AUTO_BUSY||W.d!==socDayN(now))return false;
  const fresh=!W.life,life=khSagaStart(W,now);
  const last=KH_SAGA_CLOCK.get(life);
  if(last&&now>=last&&now-last<29000||now<life.until)return false;
  KH_SAGA_CLOCK.set(life,now);
  const was=life.serial;
  khSagaAdvance(W,W.d,now,false);
  khKinVisit(W,now);
  return fresh||was!==life.serial
}
function khSagaResult(W,p,t,kind,boss){
  if(!W?.life||!p||t<W.life.start||!Object.hasOwn(MOB,boss))return;
  khAimObserve(W,p,kind,t,boss);
}
function khSagaMilestone(W,e){
  const p=W.P[e.i];
  if(!p||!W.life||e.t<W.life.start||e.t>socNow())return;
  if(e.k==='cap'){
    if(khSagaEvent(W,p,e.t,'cap',p.n+' 升到了 '+e.lv+' 级。'))khAimObserve(W,p,'cap',e.t);
  }else if(e.k==='fk'&&MOB[e.b]&&!socInMyGuilds(p.i)){
    if(khSagaEvent(W,p,e.t,'win',p.n+' 第一次击败了'+socBossName(e.b)+'。'))khSagaResult(W,p,e.t,'win',e.b);
  }
}
function khSagaGear(W,p,t,id){
  if(W?.life&&ITEM[id]&&khSagaEvent(W,p,t,'gear',p.n+' 换上了「'+ITEM[id].n+'」。'))
    khAimObserve(W,p,'gear',t,id);
}
// 自主团只摘录战报中的真实成员、战果和获奖者，不把会长记为同行。
function khSagaExpedition(W,r){
  if(!W?.life||r.t<W.life.start||!r.fights.length)return;
  const t=r.t,lead=W.P[r.lead],last=r.fights[r.fights.length-1];
  if(lead){
    const result=last.win?'击败了'+socBossName(last.boss):'挑战'+socBossName(last.boss)+'，最接近的一次还剩 '+last.left+'%';
    khSagaEvent(W,lead,t,last.win?'lead':'loss',lead.n+' 带队前往'+DUNGEON[r.dg].n+'，'+result+'。');
    khAimObserve(W,lead,'lead',t,last.boss);
  }
  for(const f of r.fights){
    for(const u of r.team)khSagaResult(W,W.P[u.i],t,f.win?'win':'loss',f.boss);
    for(const x of f.loot)if(x.i!=null&&W.P[x.i])khSagaGear(W,W.P[x.i],t,x.id);
  }
}
function khSagaValid(W){
  const l=W.life,stamp=t=>Number.isFinite(t)&&t>=0&&t<=864e13;
  if(l===undefined)return true;
  if(!l||l.v!==1||!stamp(l.start)||!stamp(l.until)||l.until<l.start||
    !Number.isSafeInteger(l.serial)||l.serial<0||l.serial>1e12||
    l.day!=null&&(!Number.isInteger(l.day)||l.day<0||l.day>W.d))return false;
  const nums=new Set();
  for(const [rows,cap] of [[l.events,KH_SAGA_CAP],[l.keeps,KH_SAGA_KEEP]]){
    if(!Array.isArray(rows)||rows.length>cap)return false;
    let prev=0;
    for(const r of rows){
      if(!r||!stamp(r.t)||r.t<l.start||rows===l.events&&r.t<prev||
        !Number.isInteger(r.n)||r.n<1||r.n>l.serial||nums.has(r.n)||
        !Number.isInteger(r.i)||!W.P[r.i]||!Number.isInteger(r.j)||r.j===r.i||
        r.j!==-1&&W.P[r.j]?.f!==W.P[r.i].f||!KH_SAGA_KINDS.has(r.kind)||
        typeof r.text!=='string'||!r.text||r.text.length>128)return false;
      nums.add(r.n);prev=r.t;
    }
  }
  return khAimValid(W)&&khKinValid(W)
}
// 手动公会分配/出团与原存档一起回滚。只拷贝会变动的记录，不复制完整世界。
function khSagaUndo(W,people){
  const l=W?.life;if(!l)return ()=>{};
  const old=people.filter(Boolean).map(p=>[p.i,l.actors[p.i]?{...l.actors[p.i]}:null]);
  const {serial}=l,events=l.events.slice(),keeps=l.keeps.slice();
  return ()=>{
    Object.assign(l,{serial,events,keeps});
    for(const [i,a] of old)if(a)l.actors[i]=a;else delete l.actors[i];
  }
}
