// 只有已经注册的十人首领使用本表。每次拉怪创建一份状态，不存储战斗中的引用。
const KH_PLANS=Object.create(null);
function khPlan(id,plan){
  if(id==='nt_dragon'||!MOB[id]||KH_PLANS[id])throw Error('首领方案重复或未知 '+id);
  KH_PLANS[id]=plan;
  if(plan.notes){
    KH_DUTIES[id]=plan.notes;
    if(id.startsWith('nt_'))NT_HERO_DUTIES[id]=plan.heroNotes||plan.notes;
    const label=plan.name, n=plan.notes, boss=MOB[id].n.split('·').pop().trim();
    const qa=[[boss+'的'+label+'怎么打',plan.tip||n[2],label+'|机制|走位'],
      ['坦克要做什么',n[0],'坦克|主坦|副坦|拉怪|换坦'],
      ['治疗怎么看',n[1],'奶|治疗|加血'],['没做好怎么办',plan.fault?.[1]||n[2],'躲|失误|失败']];
    SOC_MECH[id]={qa,moves:qa,c:[n[2],n[0],n[1]]};
  }
  if(plan.fault)KH_REVIEW[id]=plan.fault;
}
function bpLeader(g){
  const p=g.player;
  if(p.alive&&!p.swal)return p;
  let best=null;
  for(const u of g.party)if(u!==p&&u.alive&&!u.swal&&(!best||khCrewMastery(g,u)>khCrewMastery(g,best)))best=u;
  return best;
}
function bpChoice(g){
  const s=g.bp,u=s&&g.byId[s.choice];
  return g.player.alive&&!g.player.swal&&u?.alive&&!u.reset&&!u.m7down&&u.combat?u:null;
}
function bpSelect(g,tg){
  const s=g.bp;
  if(!s||!tg||!tg.alive||tg.team!==1||tg.reset||tg.m7down||s.focus===tg.id)return;
  s.focus=tg.id;s.since=g.t;
}
function bpRound(g){
  const s=g.bp;if(!s)return;
  if(!s.rounds)s.first=g.t-s.start;
  s.rounds++;
}
function bpFail(g,u){
  const s=g.bp;if(!s)return;
  s.hard=false;
  if(!u||u===g.player)khReviewFault(g,s.id);
}
function bpBegin(g,b){
  const plan=KH_PLANS[b.mob];
  if(!plan||!g.big||!g.raid||!b.arena||g.bp?.boss===b)return;
  if(g.bp)bpEnd(g,false);
  const s=g.bp={id:b.mob,boss:b,start:g.t,plan,rounds:0,first:null,hard:true,focus:0,choice:0,since:g.t};
  plan.init?.(g,b,s);
}
function bpEnd(g,won){
  const s=g.bp;if(!s)return;
  s.plan.reset?.(g,s.boss,s,won);
  if(won&&s.hard&&s.rounds>=3&&g.player.alive&&s.plan.title){
    ev(g,{k:'bpHonor',boss:s.id});
  }
  for(const u of g.party){
    delete u.bpHaste;
    if(u.ai?.sk?.d?.bpJob)delete u.ai.sk.d;
  }
  g.bp=null;
}
function bpTick(g,dt){
  const s=g.bp,b=s.boss,p=g.player;
  if(!b.combat||!b.alive||b.reset||g.state!=='play'){bpEnd(g,!b.alive);return}
  if(!p.alive){s.focus=s.choice=0;s.hard=false}
  else{
    const i=g.input;
    if(i.target)bpSelect(g,g.byId[i.target]);
    if(s.focus&&g.t-s.since>=3-1e-7)s.choice=s.focus;
  }
  s.plan.tick?.(g,b,s,dt);
  if(s.plan.haste&&g.bp===s)for(const u of g.party)u.bpHaste=s.plan.haste(g,b,s,u)||1;
}
function bpTarget(g,u,tg,foes){
  const s=g.bp;
  const pick=s.plan.target?.(g,s.boss,s,u,tg,foes);
  if(pick?.alive)return pick;
  const a=bpChoice(g);
  return a&&a!==s.boss&&u!==g.player&&!isTank(g,u)&&foes.includes(a)?a:tg;
}
function bpAngle(g){
  const s=g?.bp;
  return s?.plan.angle?.(g,s.boss,s)||0;
}
function bpTurn(x,y,a){
  const c=dcos(a),d=dsin(a);
  return [c*x-d*y,d*x+c*y];
}
function bpHonor(ch,id){
  const plan=KH_PLANS[id];
  if(!ch||!plan?.title||ch.khBossHonors?.[id])return;
  (ch.khBossHonors??={})[id]=1;
  SAVET=Math.min(SAVET,1);toast('挑战达成 · '+(BP_TRIM[id]||plan.title));
}
function bpLatestTitle(ch){
  if(!ch?.khBossHonors||ch.khBossTitle==='')return '';
  if(ch.khBossHonors[ch.khBossTitle])return KH_PLANS[ch.khBossTitle]?.title||'';
  const ids=Object.keys(ch.khBossHonors).filter(id=>!BP_TRIM[id]||id==='tq_xiqu');
  for(let i=ids.length-1;i>=0;i--)if(ch.khBossHonors[ids[i]]===1&&KH_PLANS[ids[i]]?.title)return KH_PLANS[ids[i]].title;
  return '';
}
// 数组保留为副本默认值，只有本次注册的首领写入单独的普通和英雄倍率。
function bpTune(id,normal,heroic){
  if(!KH_PLANS[id])throw Error('未注册首领 '+id);
  const rows=KH_RAID_BALANCE[id.startsWith('nt_')?'night':id.startsWith('tq_')?'tianqing':'youdu'];
  [normal,heroic].forEach((v,i)=>{
    if(!v)return;
    if(Array.isArray(rows[i]))rows[i]={_:rows[i]};
    rows[i][id]=v;
  });
}
