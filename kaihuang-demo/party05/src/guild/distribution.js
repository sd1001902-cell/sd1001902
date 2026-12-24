// 自主队伍只结算出勤会员的装备。副本进度和本次出勤由调度器核实，
// 这里复用正式掉落池，不进入会长的战利品、经验、坐骑或碎片流程。
function khAutoNeed(u,it){
  const {p,m,lv,role}=u;
  if(!it||lv<(it.minLv||it.lv||1)||!canUse(p.c,it))return null;
  const up=khBotImprovement({p,kit:p.kit,lv},it,role,u.tree);
  return up?{p,m,lv,role,old:up.old,slot:up.slot,eq:up.eq,gain:up.value,stored:up.stored}:null;
}
function khAutoWear(g,u,it,boss,t,why){
  const {p,m,eq,old,slot}=u;
  p.kit=khNextKit(p,p.kit,eq,{id:it.id,slot,old,boss,t,by:'auto'});
  if(u.stored)return {id:it.id,i:p.i,old:'',why:'无人需求 · 转存备用'};
  m.lootMiss=0;
  if(g.auto.rule==='fair'&&why.startsWith('综合优先'))delete m.khWait;
  const gain=it.legend?6:['show','trade'].includes(khLifeTrait(p))?3:1;
  khLifeChange(g,m,p,gain,'公会分装',t);
  return {id:it.id,i:p.i,old,why};
}
// 确实需要但落选才算一次失意。一天最多影响一次心情，不会因此触发离会。
function khAutoMiss(g,u,t,it){
  const {m,p}=u,d=socDayN(t);
  m.lootMiss=Math.min(99,(m.lootMiss||0)+1);
  if(m.lootMiss<3||m.lootGrumble===d||!['trade','moan','show'].includes(khLifeTrait(p)))return;
  m.lootGrumble=d;
  if(it)khAffCase(g,p,it,'wait',t);
  const lost=Math.min(2,khLifeTrust(m)-36);
  if(lost>0)khLifeChange(g,m,p,-lost,'接连错过装备',t);
  const text='连续 '+m.lootMiss+' 次没分到想要的装备，下次能轮到我吗？';
  khLifeLog(g,p.n+' 连续 '+m.lootMiss+' 次没分到想要的装备，有点失落。',[p.i],t);
  socGSay(g,p.i,text,t);
}
function khAutoPick(g,candidates,lead,t,R){
  const rule=g.auto.rule;
  const best=Math.max(...candidates.map(c=>c.gain));
  const fair=clamp(lead?.fair??70,0,100)/100;
  for(const u of candidates){
    const {p,m}=u,rel=u.gain/best;
    const recent=p.kit.log.filter(v=>v.t<=t&&v.t>t-3*864e5).length;
    const wait=Math.min(3,m.lootMiss||0),points=m.dkp||0;
    u.die=1+Math.floor(100*R());
    if(rule==='roll'){
      u.score=u.die;
    }else if(rule==='dkp'){
      // 密封竞价。提升越大、越看重装备，越愿意花掉手里的积分。
      const zeal=['show','trade'].includes(khLifeTrait(p))?.18:0;
      u.score=Math.ceil(points*clamp(.15+rel*.5+zeal+R()*.25,0,1));
    }else if(rule==='lead'){
      const friends=lead?.p?khBondBonus(g,p,[lead.p]):0;
      const support=u.role==='dps'?0:7;
      u.score=rel*60+support+fair*(Math.min(points,40)*.35+wait*5-recent*10)+(1-fair)*friends*45;
    }else{
      u.score=rel*55+Math.min(points,40)*.4+u.die*.18+wait*5-recent*14+(m.khWait>=socDayN(t)?20:0);
    }
  }
  // 同分时再掷，极端情况下（测试用固定随机数）也不能无限循环。
  const top=Math.max(...candidates.map(v=>v.score));
  let tied=candidates.filter(u=>u.score===top);
  let extra=0;
  while(tied.length>1&&extra<8){
    extra++;
    let high=0;
    for(const u of tied)high=Math.max(high,u.tie=1+Math.floor(100*R()));
    tied=tied.filter(u=>u.tie===high);
  }
  const winner=tied[Math.floor(R()*tied.length)];
  if(rule==='dkp')winner.m.dkp-=winner.score;
  const why=rule==='dkp'?'出勤积分优先':
    rule==='roll'?'需求 '+winner.die+' 点':
    rule==='lead'?'团长指定':'综合优先';
  return {winner,why:why+(extra?' · 加掷 '+winner.tie+' 点':'')};
}
function khAutoLoot(W,g,team,boss,t,lead,R,heroic=false){
  const rule=KH_LOOT_RULE[boss],dg=rule&&DUNGEON[rule.place];
  if(!dg||!g?.auto||SAVE.soc!==W||CH?.guild!==g||!team.length||!Number.isFinite(t))return [];
  const seen=new Set();
  for(const {p,m,lv} of team){
    if(!p||!m||seen.has(p.i)||W.P[p.i]!==p||p.f!==CH.fac||khLifeMember(g,p)!==m||
       m.t>t||m.j>socDayN(t)||!(lv>=(dg.min||dg.lv)))return [];
    seen.add(p.i);
  }
  const slots=team.map(u=>({cls:u.p.c}));
  const {picks}=khDrawLoot(boss,slots,slots[Math.floor(R()*slots.length)].cls,R,heroic);
  for(const {p,m,lv} of team){
    khGuildKit(p,lv);
    m.dkp=Math.min(999,(m.dkp||0)+(dg.raid?5:2));
  }
  const rows=[],won=new Set(),missed=new Map(),filled=new Set();
  // 同一箱先看高品质装备，避免一人连续为同一栏位付两次积分。
  picks.sort((a,b)=>b.q-a.q||b.il-a.il);
  for(const it of picks){
    let candidates=team.map(u=>khAutoNeed(u,it)).filter(u=>u&&!filled.has(u.p.i+'|'+u.slot));
    if(candidates.some(u=>!u.stored))candidates=candidates.filter(u=>!u.stored);
    if(!candidates.length){
      rows.push({id:it.id,i:null,old:'',why:'无人可提升'});
      continue;
    }
    if(it.legend&&!g.auto.legend){
      const seq=g.auto.escrow=(g.auto.escrow||0)+1;
      const key=t.toString(36)+'-'+seq.toString(36);
      const ids=candidates.map(u=>u.p.i),roles=ids.map(i=>team.find(u=>u.p.i===i).role);
      g.auto.pending.push({key,id:it.id,boss,t,ids,roles});
      rows.push({id:it.id,i:null,old:'',why:'待会长分配',key});
      khLifeLog(g,'【'+it.n+'】等待会长分配。',ids,t);
      continue;
    }
    if(candidates[0].stored){
      // 备装不和即穿奖励竞争、不占积分，也不打断连续落选记录。
      rows.push(khAutoWear(g,candidates[Math.floor(R()*candidates.length)],it,boss,t,''));
      continue;
    }
    const {winner,why}=khAutoPick(g,candidates,lead,t,R);
    rows.push(khAutoWear(g,winner,it,boss,t,why));
    filled.add(winner.p.i+'|'+winner.slot);
    won.add(winner.p.i);
    for(const u of candidates)if(u!==winner)missed.set(u.p.i,it);
    if(it.legend||['trade','show'].includes(khLifeTrait(winner.p))&&winner.m.lootThanks!==socDayN(t)){
      winner.m.lootThanks=socDayN(t);
      socGSay(g,winner.p.i,'【'+it.n+'】到手了，已经换上！',t);
    }
  }
  for(const u of team)if(!won.has(u.p.i)&&missed.has(u.p.i))khAutoMiss(g,u,t,missed.get(u.p.i));
  return rows;
}
// 会长只能从当场有提升的出勤名单中分配。延后处理需复核入会时间、身份和当前装备。
function khAutoHeld(W,g,key){
  if(!g?.auto?.pending||g!==CH?.guild||W!==SAVE.soc)return null;
  const q=g.auto.pending.find(x=>x.key===key),it=ITEM[q?.id];
  if(!q||!it?.legend||khSealed(it)||!KH_LOOT_RULE[q.boss]?.legend)return null;      // 封存期间不分也不结束，原样留在待分名单里
  const choices=[];
  q.ids.forEach((i,n)=>{
    const p=W.P[i],m=khLifeMember(g,p);
    if(p?.i!==i||!p.kit||p.f!==CH.fac||!m||m.t>q.t||m.j>socDayN(q.t))return;
    const u=khAutoNeed({p,m,lv:socLv(W,p,socNow()),role:q.roles[n]},it);
    if(u)choices.push(u);
  });
  return {q,it,choices};
}
function khAutoChoices(W,g,key){
  const pending=khAutoHeld(W,g,key);
  return pending?pending.choices.map(({p,old,lv})=>({i:p.i,old,lv})):[];
}
function khAutoAward(W,g,key,i){
  const pending=khAutoHeld(W,g,key);
  if(!pending)return false;
  const {q,it,choices}=pending,u=choices.find(x=>x.p.i===i),t=socNow();
  if(!u&&(i!==null||choices.length))return false;
  const row=u?khAutoWear(g,u,it,q.boss,t,'会长分配'):{id:q.id,i:null,old:'',why:'已无合适成员'};
  if(u){
    u.p.kit.log[0].chair=true;
    khAffAward(CH,g,u.p,it,u.gain,choices,t);
    khRelChange(CH,u.p,[3,4,2],'award','你把【'+it.n+'】分给了我。',t);
  }
  g.auto.pending.splice(g.auto.pending.indexOf(q),1);
  const note='【'+it.n+'】'+(u?'已由会长分给'+u.p.n+'。':'已无合适的出勤会员，分配结束。');
  khLifeLog(g,note,u?[i]:[],t);
  socGSay(g,-2,note,t);
  return {...row,key};
}

