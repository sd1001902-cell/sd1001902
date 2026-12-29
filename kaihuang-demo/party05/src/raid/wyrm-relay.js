// 英雄黑龙的二层交接。计时跟随真正咬击，不触发新咬击，不改变碎甲、仇恨或技能冷却。
function ntFangRelay(g,b,n,u,stacks){
  if(!g.heroic||stacks<2||!isTank(g,u)||n.split||!u.alive||g.state!=='play')return;
  const d=n.drake;
  d.relay={from:u.id,at:g.t+2.65,cut:g.t+1.36,damage:0};
  d.stats.relays=(d.stats.relays||0)+1;
  khCall(g,'fangRelief',g.tanks.some(v=>v!==u&&v.alive)?'碎甲追咬 · 副坦嘲讽，治疗保原坦':'碎甲追咬 · 三人进金圈替挡')
}
function ntFangClose(n){
  const v=n.drake;
  if(v.relay?.circle)n.marks=n.marks.filter(q=>q!==v.relay.circle);
  delete v.relay
}
function ntFangSettle(g,b,n){
  if(!g.heroic)return;
  const d=n.drake,t=g.t,v=d.relay;
  const live=g.tanks.filter(u=>u.alive);
  if(!live.length){
    if(!d.loose){
      d.loose={next:t+4,n:0};
      khCall(g,'dragonLoose','双坦倒下 · 四秒后龙爪失控',-1)
    }
    if(t>=d.loose.next){
      d.loose.next+=1.7;
      const k=Math.min(1.46,.36+.22*++d.loose.n);
      for(const p of liveP(g))ntRend(g,b,p,k,'失控龙爪')
    }
  }else delete d.loose;
  if(!v||g.state!=='play')return;
  // 断桥以后两岸各自拦翼，不能要求隔空嘲讽；晨光和龙心之间原有交接继续。
  if(n.split){ntFangClose(n);return}
  const original=g.byId[v.from];
  const taken=live.find(p=>p.id!==v.from&&p.id===b.target);
  if(!v.torn&&t>=v.cut){
    v.torn=true;
    if(original?.alive)ntRend(g,b,original,n.stage===1?.29:.53,'碎甲剥落',false,n.stage===1?0:.10);
    if(g.state!=='play'||!original?.alive)return
  }
  const victim=live.find(p=>p.id===v.from);
  // 只剩原坦时，允许三名非坦队员站进金圈替挡。接光、引火和破爪者有更高优先级。
  if(live.length===1&&victim){
    const m=v.circle??=ntMark(g,'soak',victim,93,'合挡',6);
    if(!n.marks.includes(m))n.marks.push(m);
    m.x=victim.x;m.y=victim.y;
    v.helpers=liveP(g).filter(p=>!isTank(g,p)&&dist(victim,p)<=m.r);
    m.title='合挡 '+v.helpers.length+'/3';
    v.hold=v.helpers.length>=3?(v.hold??t):null;
    m.hold=v.hold==null?0:clamp((t-v.hold)/.6,0,1)
  }else if(v.circle){
    n.marks=n.marks.filter(q=>q!==v.circle);v.circle=null;v.hold=null
  }
  if(t<v.at)return;
  const stood=v.circle?.hold>=1;
  if(taken||stood){
    if(taken)ntRend(g,b,taken,n.stage===1?.51:.65,'接牙');
    else{
      for(const p of v.helpers)ntRend(g,b,p,1.5/v.helpers.length,'合挡龙牙');
      // 合挡成功等同于一次交接，卸掉持续流血和碎甲。仅靠治疗并不能清除。
      if(victim?.alive){
        rmBuff(victim,'gnaw');delete d.wounds[victim.id]
      }
      d.stats.cover=(d.stats.cover||0)+1
    }
    d.stats[v.damage?'salvaged':'taken']=(d.stats[v.damage?'salvaged':'taken']||0)+1;
    if(v.damage||stood)khCall(g,'fangRelief',stood?'合挡成功 · 追咬结束':'补嘲成功 · 追咬结束',1);
    ntFangClose(n);return
  }
  if(t<(v.next??0))return;
  if(!v.damage)khCall(g,'fangRelief',v.circle?'三人进金圈 · 合挡追咬':'立刻补嘲 · 拦住追咬',-1);
  v.damage++;v.next=t+1.25;
  const mark=victim||g.byId[b.target];
  if(mark?.alive)ntRend(g,b,mark,.81+.11*v.damage,'碎甲追咬',false,.22);
  if(v.damage<3||g.state!=='play')return;
  d.stats.missedFang=(d.stats.missedFang||0)+1;
  ntFangClose(n);
  for(const p of liveP(g))ntRend(g,b,p,.62,'龙牙震裂');
  if(g.state==='play')ntResult(g,false,'三次追咬无人替挡','bite')
}
function ntFangGuard(g,b,n,u){
  const d=n.drake,v=d.relay,q=d.windup;
  if(!g.heroic||n.stage===1||!u.alive||u.stun>0||u.dash||u.kb||u.swal>0)return;
  // 仅嘲讽之前给原坦安排保命，接手者仍保留嘲讽的公共冷却。
  const m=q?.id===u.id&&q.at-g.t<.62&&q.at>=g.t&&hasBuff(u,'gnaw')?.n>=1?q:
    v?.from===u.id&&g.t<v.cut?v:null;
  if(!m||m.guard)return;
  const skill=u.cls==='warrior'?'w_wall':'pl_ward',old=u.ftarget;
  u.ftarget=u.id;
  if(castSk(g,u,skill)==='ok')m.guard=true;
  u.ftarget=old
}
function ntFangAssist(g,b,n,u){
  const d=n.drake,v=d.relay;
  if(!v?.circle||isTank(g,u)||n.split||n.cast?.light?.by===u.id||
    d.fires.some(f=>f.by===u.id)||d.bait?.by===u.id||d.grip||n.cast?.kind==='breath'||n.strike?.zone&&!n.strike.resolved)return 0;
  if(n.zones.some(m=>dist(m,v.circle)<m.r+18))return 0;
  const nearest=liveP(g).filter(p=>!isTank(g,p)&&n.cast?.light?.by!==p.id&&!d.fires.some(f=>f.by===p.id)&&p.id!==d.bait?.by)
    .sort((a,c)=>dist(a,v.circle)-dist(c,v.circle)).slice(0,4);
  if(!nearest.includes(u))return 0;
  return ntWalkTo(g,u,v.circle,68)
}
