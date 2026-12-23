/* 团本套装的 4 件、6 件效果。文字、件数、数值都在 gear/suits.js。
   按玩家和每位同伴各自的实际装备与主修天赋生效；手动、基础自动、全自动都生效，竞技场和战场不生效。
   追加的伤害走橙装那条队伍（khOrQueue 的写法）：带 khOr，不再触发橙装、传说武器、主修强化和套装自己；统计里单独记两行。 */
const khSuKey=u=>u.cls+(u.flags?.khBranch?u.flags.khBranch-1:u.tree??0);
// 队友的冰法没有寒冰指，用自己那份数
const khSuVal=(u,key)=>u.kind==='bot'&&KH_SU_V[key].bot||KH_SU_V[key];
const khSu4=u=>KH_SU_K[u.flags?.khSu4||0], khSu6=u=>KH_SU_K[u.flags?.khSu6||0];
function khSuOn(g,u){
  return !!u&&(u===g.player||u.kind==='bot'&&u.team===0&&g.byId?.[u.id]===u)&&u.alive&&(u.flags?.khSu4>0||u.flags?.khSu6>0)&&g.state==='play'&&(g.kind==='field'||g.kind==='dungeon')&&!/^(arena|bg|pvp)$/i.test(g.mode)
}
function khSuState(u){
  const key=khSuKey(u);
  if(!u.khSu||u.khSu.key!==key)u.khSu={key,n:0,avg:{},late:[]};
  return u.khSu
}
function khSuPulse(g,u,t,kind,extra){
  if(u.flags?.khSu6>=2)khSuRise(g,u,t,kind);
  ev(g,Object.assign({k:'khSu',kind,key:khSuKey(u),u:u.id,t:t?.id||u.id,x:t?.x??u.x,y:t?.y??u.y},extra||null))
}
function khSuQueue(g,u,t,amt,n,thr){
  if(!(amt>=1)||!khOrFoe(t))return;
  (g.khOrQ||(g.khOrQ=[])).push({u,t,amt:Math.round(amt),thr:thr||1,led:'khsu'+n})
}
function khSuHealTo(g,u,v,amt,n){
  if(!v?.alive||!(amt>=1))return 0;
  g.khOrBusy=(g.khOrBusy||0)+1;
  try{return g.led?ledRun(g,u,'khsu'+n,healU,null,[g,u,v,amt,1],0):healU(g,u,v,amt,1)}
  finally{g.khOrBusy--}
}
const khSuAvg=(s,k,v)=>{s.avg[k]=s.avg[k]?s.avg[k]*.75+v*.25:v};
// 攒够次数就开，返回真的时候刚好攒满
function khSuCount(s,need){if(++s.n<need)return false;s.n=0;return true}

/* ---------- 读条、伤害倍率、挨打 ---------- */
function khSuCast(g,u,id,ct){
  const s=khSuState(u),v=khSuVal(u,s.key),a=khSu4(u),b=khSu6(u);
  switch(s.key){
    case 'mage0':if(id==='m_bolt'){s.fast=a&&s.quick>0;if(s.fast)return ct*(1-v.cast*a)}break;
    case 'mage2':if(id==='m_bolt'&&s.inst)return ct*(1-a);break;
    case 'paladin1':if(id==='pl_light'&&b&&s.until>g.t)return ct*(1-v.cast*b);break;
  }
  return ct
}
function khSuMul(g,u,t,o){
  if(o.khOr||o.khEcho||!khSuOn(g,u))return 1;
  const s=khSuState(u),v=khSuVal(u,s.key),a=khSu4(u),b=khSu6(u);
  switch(s.key){
    case 'warrior1':if(a&&s.slash===1&&o.khFrom==='w_slash')return 1+v.slash*a;break;
    case 'paladin2':if(a&&s.next&&o.khFrom==='pl_strike'){o.crit=1;return 1+v.hit*a}break;
    case 'mage1':if(a&&s.chain&&(o.khFrom==='m_ice'||o.khFrom==='m_shatter'))return 1+v.chain*a*s.chain;break;
    case 'priest2':if(a&&s.armed&&!o.khPeriodic&&khOrSrc(g,u)==='p_smite')return 1+v.soul*a*s.armed;break;
    case 'rogue0':
      if(o.melee&&!o.khExtra&&khOrSrc(g,u)==='r_exec')return (s.stepT>g.t?1+v.step*a:1)*(s.kill?1+v.kill*b:1);
      break;
    case 'rogue2':if(a&&s.marks&&s.markT===t.id&&o.melee&&!o.khExtra&&khOrSrc(g,u)==='r_exec')return 1+v.mark*a*s.marks;break;
  }
  return 1
}
// 坦克两套：狱门、重泉灯开着的时候少挨打。t 是挨打的人
function khSuTaken(g,t){
  // 多个狱门覆盖同一点时只取最强减伤，不能把减伤相乘或反向削弱自己。
  let best=0;
  for(const u of g.party||[]){
    const s=u.khSu;
    if(!(s?.until>g.t)||!khSuOn(g,u))continue;
    const v=KH_SU_V[s.key],b=khSu6(u);
    if(s.key==='warrior0')best=Math.max(best,(t===u?v.taken:dist(u,t)<=200?v.ally:0)*b);
    if(s.key==='paladin0'&&t===u)best=Math.max(best,v.taken*b)
  }
  return 1-best
}
const khSuSure=(g,t)=>t.khSu?.block>g.t&&khSuOn(g,t);
function khSuBlocked(g,u){
  if(!khSuOn(g,u)||khSuKey(u)!=='warrior0'||!khSu6(u))return;
  const s=khSuState(u),v=KH_SU_V.warrior0;
  if(!s.hold&&khSuCount(s,v.need))khSuHold(g,u,'gate');
}

/* ---------- 打中、治疗 ---------- */
function khSuHit(g,src,tg,d,crit,o){
  if(o.khOr||g.khOrBusy)return;
  const P=src;if(!P||!(d>0)||tg.team===P.team||!khSuOn(g,P))return;
  const s=khSuState(P),v=khSuVal(P,s.key),a=khSu4(P),b=khSu6(P),k=khOrSrc(g,P);
  if(s.key==='hunter2'&&a&&k==='h_bomb'&&!o.khPeriodic&&!o.khPoison){
    const q=s.boom;
    if(q&&q.tick===g.tick){if(d*v.again*a>q.hit){q.hit=d*v.again*a;q.tid=tg.id}}
    else s.late.push(s.boom={at:g.t+1.5,tick:g.tick,tid:tg.id,x:tg.x,y:tg.y,hit:d*v.again*a,n:4,area:95,fx:'boom2'})
  }
  if(b)khSuRankHit(g,P,tg,d,crit,o);
  if(o.khPeriodic||o.khEcho||o.khExtra){
    if(s.key==='priest2'&&a&&o.khPeriodic==='drain')s.soul=Math.min(v.max,(s.soul||0)+1);
    if(s.key==='rogue1'&&o.khPoison)s.tick=d;
    if(s.key==='rogue2'&&b&&hasBuff(P,'flurry')){s.debt=(s.debt||0)+d*v.store*b;s.debtT=tg.id}
    return
  }
  switch(s.key){
    case 'warrior1':if(k==='w_slash')khSuAvg(s,'hit',d);break;
    case 'warrior2':
      if(!o.melee)break;
      if(a&&crit&&k==='w_bloodblade'){khSuQueue(g,P,tg,d*v.again*a,4);khSuPulse(g,P,tg,'second')}
      if(!b)break;
      if(s.until>g.t)khSuQueue(g,P,tg,d*v.add*b,6);
      else if(crit&&P.stk?.id==='fury'&&P.stk.n>=t2fury(P)&&khSuCount(s,v.need)){s.until=g.t+v.dur;khSuPulse(g,P,P,'demon',{dur:v.dur})}
      break;
    case 'paladin2':
      if(k==='pl_strike'&&o.khFrom==='pl_strike'&&b&&s.until>g.t){
        khSuQueue(g,P,tg,d*v.add*b,6);
        for(const e of khOrFoes(g,P.x,P.y,150,tg)){
          const x=Math.abs(((datan2(e.y-P.y,e.x-P.x)-P.face+PI*3)%(PI*2))-PI);
          if(x<1.2)khSuQueue(g,P,e,d*(.5+v.add*b*.5),6)
        }
        khSuPulse(g,P,tg,'halo')
      }
      break;
    case 'hunter0':
      if(k==='h_aim'&&tg.id===P.target){
        khSuAvg(s,'hit',d);
        if(a&&s.dbl>g.t){khSuQueue(g,P,tg,d*v.second*a,4);khSuPulse(g,P,tg,'twin',{fx:P.x,fy:P.y})}
      }
      if(k==='h_pierce'&&a&&tg.id===P.target)s.dbl=g.t+v.win;
      break;
    case 'hunter1':
      if(k==='h_aim')khSuAvg(s,'hit',d);
      if(k==='pet')khSuAvg(s,'bite',d);
      break;
    case 'hunter2':
      if(k==='h_quick'&&b&&s.until>g.t)khSuQueue(g,P,tg,d*v.add*b,6);
      break;
    case 'rogue1':if(o.khPoison)s.tick=d;break;
    case 'rogue2':if(b&&hasBuff(P,'flurry')){s.debt=(s.debt||0)+d*v.store*b;s.debtT=tg.id}break;
    case 'priest2':if(k==='p_smite')khSuAvg(s,'hit',d);break;
    case 'mage0':
      if(k==='m_pyro'&&o.khFrom==='m_pyro'&&a){s.quick=v.shots;s.refunds=v.shots}
      else if(k==='m_bolt'&&o.khFrom==='m_bolt'&&b&&s.until>g.t){
        const near=P.flags.khSu6<2?[]:khOrFoes(g,tg.x,tg.y,220,tg).sort((x,y)=>dist(x,tg)-dist(y,tg)).slice(0,2),ids=[];
        for(let i=0;i<2;i++){const e=near[i]||tg;ids.push(e.id);khSuQueue(g,P,e,d*v.spark*b,6)}
        khSuPulse(g,P,tg,'spark',{ids})
      }
      break;
    case 'mage1':if(b&&(o.khFrom==='m_ice'||o.khFrom==='m_shatter'||o.khFrom==='m_frostbolt'||o.khFrom==='m_bolt')){if(P.kind==='bot'?k==='m_bolt':o.khFrom==='m_shatter'||g.auto&&o.khFrom==='m_ice')khSuAvg(s,'hit',d);if(khSuCount(s,v.need))s.dragon=g.t+.1}break;
    case 'mage2':if(k==='m_bolt'&&o.khFrom)khSuAvg(s,'hit',d);break;
  }
}
// 主修的直接治疗
function khSuHeal(g,P,t,got,raw,periodic){
  if(raw||periodic||g.khOrBusy||!(got>0)||!khSuOn(g,P))return;
  const s=khSuState(P),v=khSuVal(P,s.key),a=khSu4(P),b=khSu6(P),k=khOrSrc(g,P);
  if(s.key==='paladin1'&&k==='pl_light'){
    if(s.healT===g.tick)return;s.healT=g.tick;
    if(a)s.late.push({at:g.t+2,id:t.id,amt:got*v.echo*a,n:4});
    if(b&&s.until>g.t)for(const x of khOrLow(g,3,P,HEAL_RANGE).filter(x=>x!==t).slice(0,2))s.late.push({at:g.t,id:x.id,amt:got*v.splash*b,n:6})
  }
  if(s.key==='priest0'&&k==='p_mend'&&a){
    if(s.healT===g.tick)return;s.healT=g.tick;
    for(const x of khOrLow(g,3,P,HEAL_RANGE).filter(x=>x!==t&&x.hp<x.hpMax).slice(0,2))s.late.push({at:g.t+.15,id:x.id,amt:got*v.hop*a,n:4})
  }
}
function khSuWardBroken(g,P,t){
  if(!khSuOn(g,P)||khSuKey(P)!=='priest1'||!khSu4(P)||!t?.alive)return;
  khSuState(P).late.push({at:g.t,id:t.id,amt:t.hpMax*KH_SU_V.priest1.heal*khSu4(P),n:4})
}

/* ---------- 放技能、处决、天赋的事件 ---------- */
function khSuAct(g,P,o){
  if(!khSuOn(g,P)||g.khOrBusy)return;
  const s=khSuState(P),v=khSuVal(P,s.key),a=khSu4(P),b=khSu6(P),tg=g.byId[o.t];
  if(o.k==='finish'){
    if(s.key==='rogue0'){if(s.kill){s.kill=0;s.n=0;khSuPulse(g,P,g.byId[P.target],'kill')}s.stepT=0}
    if(s.key==='rogue2'&&s.marks){khSuPulse(g,P,g.byId[s.markT],'marks',{pts:s.marks});s.marks=0}
    if(s.key==='rogue1'){
      const t=g.byId[P.target],p=t&&hasBuff(t,'poison',P.id);
      if(a&&p&&(p.n||1)>=t2pcap(P)&&g.rnd()<v.back*a)s.give=1;
      if(b&&!(s.until>g.t)&&khSuCount(s,v.need)){s.until=g.t+v.dur;s.next=g.t+.5;khSuPulse(g,P,t,'hydra',{dur:v.dur})}
    }
    return
  }
  if(o.k==='t2'){
    if(s.key==='warrior1'&&o.e==='shatter'){
      const t=g.byId[o.t];
      if(a)s.slash=2;
      if(b&&khSuCount(s,v.need)){
        const amt=(s.avg.hit||0)*v.pillar*b;khSuQueue(g,P,t,amt,6);if(t)stunMob(t,2);
        for(const e of khOrFoes(g,t.x,t.y,130,t)){khSuQueue(g,P,e,amt*v.side,6);stunMob(e,2)}
        khSuPulse(g,P,t,'pillar')
      }
    }
    if(s.key==='mage2'&&o.e==='discharge'){
      if(a)s.inst=1;
      if(b&&!s.drum&&khSuCount(s,v.need))s.drum={n:v.beats,next:g.t+.3}
    }
    if(s.key==='paladin2'&&o.e==='sealburst'){
      if(a)s.next=1;
      if(b&&!(s.until>g.t)&&khSuCount(s,v.need)){s.until=g.t+v.dur;khSuPulse(g,P,P,'sunwheel',{dur:v.dur})}
    }
    if(s.key==='hunter0'&&o.e==='hundred'&&b&&khSuCount(s,v.need)){s.sun=1;khSuPulse(g,P,P,'sunready')}
    return
  }
  const id=o.id;
  if(s.hold)khSuRelease(g,P,id);
  switch(s.key){
    case 'warrior0':if(id==='w_bash'&&a){s.block=g.t+v.block*a;khSuPulse(g,P,P,'guard')}break;
    case 'warrior1':if(id==='w_slash'&&s.slash){if(--s.slash===1)P.cds.w_slash=0}break;
    case 'paladin0':
      if(id==='pl_ground'&&b&&khSuCount(s,v.need)){
        s.until=g.t+v.dur;for(const z of g.fz)if(z.k==='holy'&&z.by===P.id&&!z.khSu){z.khSu=1;z.dmg*=1+v.fire*b}
        khSuPulse(g,P,P,'lamp',{dur:v.dur})
      }
      break;
    case 'paladin1':if(id==='pl_light'&&b&&!(s.until>g.t)&&!s.hold&&khSuCount(s,v.need))khSuHold(g,P,'dawn');break;
    case 'paladin2':
      if(id==='pl_strike')s.next=0;
      break;
    case 'hunter0':
      if(id==='h_quick'&&s.sun&&khOrFoe(tg)){
        s.sun=0;const amt=(s.avg.hit||0)*v.sun*b;khSuQueue(g,P,tg,amt,6);
        for(const e of khOrLine(g,P,tg,640,34,tg))khSuQueue(g,P,e,amt*.5,6);
        khSuPulse(g,P,tg,'sun',{fx:P.x,fy:P.y});khOrFlush(g)
      }
      break;
    case 'hunter1':
      if(id!=='h_bite')break;
      if(a)for(const w of [.3,.6])s.late.push({at:g.t+w,tid:tg?.id,hit:(s.avg.bite||0)*v.bite*a,n:4,fx:'bite'});
      if(b&&khSuCount(s,v.need))for(let i=0;i<3;i++)s.late.push({at:g.t+.35*(i+1),tid:tg?.id,hit:(s.avg.hit||0)*v.herd*b,line:1,n:6,fx:'herd'});
      break;
    case 'hunter2':
      if(id==='h_bomb'){s.bombs=(s.bombs||0)+1;if(b&&!(s.until>g.t)&&khSuCount(s,v.need)){s.until=g.t+v.dur;khSuPulse(g,P,P,'miasma',{dur:v.dur})}}
      if(id==='h_quick'&&s.until>g.t)P.cds.h_quick=0;
      break;
    case 'rogue0':if((id==='r_step'||id==='r_phantom')&&a)s.stepT=g.t+4;break;
    case 'rogue2':
      if(id==='r_step'&&a&&tg&&tg!==P){if(s.markT!==tg.id){s.markT=tg.id;s.marks=0}s.marks=Math.min(v.max,(s.marks||0)+1)}
      break;
    case 'priest0':if((id==='p_prayer'||id==='p_bloom')&&b&&!(s.until>g.t)&&!s.hold&&khSuCount(s,v.need))khSuHold(g,P,'baize');break;
    case 'priest1':
      if(id==='p_ward'&&b&&!s.hold&&khSuCount(s,v.need))khSuHold(g,P,'veil');
      break;
    case 'priest2':
      if(id==='p_smite'){s.armed=s.soul||0;s.soul=0}
      if(id==='p_drain'&&b&&khSuCount(s,v.need)){s.until=g.t+v.dur;s.next=g.t+1;khSuPulse(g,P,P,'banner',{dur:v.dur})}
      break;
    case 'mage0':
      if(id==='m_bolt'&&s.fast){s.fast=false;s.quick--}
      if(id==='m_pyro'&&b&&!(s.until>g.t)&&khSuCount(s,v.need)){s.until=g.t+v.dur;khSuPulse(g,P,P,'wings',{dur:v.dur})}
      break;
    case 'mage1':
      if(id!=='m_ice')break;
      if(a)s.chain=g.t-(s.last??-9)<=3?Math.min(v.max,(s.chain||0)+1):0;s.last=g.t;
      break;
    case 'mage2':if(id==='m_bolt')s.inst=0;break;
  }
}

/* ---------- 每一拍 ---------- */
function khSuTick(g,P){
  if(!khSuOn(g,P)){if(P?.khSu&&(!P.alive||!(P.flags?.khSu4||P.flags?.khSu6)))P.khSu=null;return}
  if(!g.led&&typeof ledNew==='function')g.led=ledNew();
  const s=khSuState(P),v=khSuVal(P,s.key),a=khSu4(P),b=khSu6(P),t=g.byId[P.target],foe=khOrFoe(t)&&t.combat?t:null;
  if(b)khSuRankTick(g,P,s,foe);
  for(let i=s.late.length-1;i>=0;i--){
    const q=s.late[i];if(g.t<q.at)continue;s.late.splice(i,1);
    if(q.id){khSuHealTo(g,P,g.byId[q.id],q.amt,q.n);continue}
    if(q.area){for(const e of khOrFoes(g,q.x,q.y,q.area))khSuQueue(g,P,e,e.id===q.tid?q.hit:q.hit*.5,q.n);khSuPulse(g,P,null,q.fx,{x:q.x,y:q.y});continue}
    const e=khOrFoe(g.byId[q.tid])?g.byId[q.tid]:foe;if(!e)continue;
    khSuQueue(g,P,e,q.hit,q.n);
    if(q.line)for(const w of khOrLine(g,P,e,640,60,e))khSuQueue(g,P,w,q.hit*.6,q.n);
    khSuPulse(g,P,e,q.fx,{fx:P.x,fy:P.y})
  }
  switch(s.key){
    case 'paladin0':
      if(a&&!(s.beat>g.t)){s.beat=g.t+1;if(P.hp<P.hpMax&&g.fz.some(z=>z.k==='holy'&&z.by===P.id&&len2(P.x-z.x,P.y-z.y)<=z.r))khSuHealTo(g,P,P,P.hpMax*v.heal*a,4)}
      break;
    case 'rogue0':
      if(!b||s.beat>g.t)break;s.beat=g.t+1;
      if(foe&&dist(P,foe)-foe.r<=P.r+MELEE_R+20&&behind(P,foe)){if(s.n<v.need&&++s.n===v.need){s.kill=1;khSuPulse(g,P,P,'intent')}}
      else if(s.n>0){s.n--;s.kill=0}
      break;
    case 'rogue1':
      if(s.give){s.give=0;P.cp=Math.min(5,(P.cp||0)+1)}
      if(b&&s.until>g.t&&g.t>=s.next){
        s.next+=1;const p=foe&&hasBuff(foe,'poison',P.id);
        if(foe){const hit=(p?p.dps:s.tick||0)*v.snake*b;khSuQueue(g,P,foe,hit,6);
          for(const e of khOrFoes(g,foe.x,foe.y,200,foe).slice(0,2))khSuQueue(g,P,e,hit*.5,6);khSuPulse(g,P,foe,'fang')}
      }
      break;
    case 'rogue2':
      if(s.debt>0&&!hasBuff(P,'flurry')){
        const e=khOrFoe(g.byId[s.debtT])?g.byId[s.debtT]:foe,amt=s.debt;s.debt=0;
        if(e){khSuQueue(g,P,e,amt,6);for(const w of khOrFoes(g,e.x,e.y,150,e))khSuQueue(g,P,w,amt*.35,6);khSuPulse(g,P,e,'debt')}
      }
      break;
    case 'priest0':
      if(b&&s.until>g.t&&g.t>=s.next){s.next+=2;for(const w of g.party)if(w.alive&&w.hp<w.hpMax)khSuHealTo(g,P,w,w.hpMax*v.all*b,6);khSuPulse(g,P,P,'baizebeat')}
      break;
    case 'priest2':
      if(b&&s.until>g.t&&g.t>=s.next){
        s.next+=1;const amt=(s.avg.hit||0)*v.flag*b;if(!foe||!(amt>0))break;
        khSuQueue(g,P,foe,amt,6);const w=khOrLow(g,1,P,HEAL_RANGE)[0];if(w&&w.hp<w.hpMax)khSuHealTo(g,P,w,amt,6);khSuPulse(g,P,foe,'soul')
      }
      break;
    case 'mage1':
      if(s.dragon&&g.t>=s.dragon){
        s.dragon=0;const amt=(s.avg.hit||0)*v.dragon*b;if(!foe||!(amt>0))break;
        khSuQueue(g,P,foe,amt,6);khSuQueue(g,P,foe,amt,6);for(const e of khOrFoes(g,foe.x,foe.y,170,foe))khSuQueue(g,P,e,amt*.5,6);
        if(v.gift&&P.sk.includes('m_ice')){P.cds.m_ice=0;s.finger=g.t+8}
        khSuPulse(g,P,foe,'dragons')
      }
      break;
    case 'mage2':{
      const q=s.drum;if(!q||g.t<q.next)break;
      q.next+=.5;if(--q.n<=0)s.drum=null;
      if(!foe)break;const amt=(s.avg.hit||0)*v.drum*b;
      khSuQueue(g,P,foe,amt,6);for(const e of khOrFoes(g,foe.x,foe.y,200,foe))khSuQueue(g,P,e,amt*v.side,6);
      khSuPulse(g,P,foe,'drum');break
    }
  }
  khOrFlush(g)
}
// 天幕、普通盾和橙装盾独立。每个牧师单独刷新，先到期先消耗，实际吸收才记为治疗。
function khSuVeil(g,P,t,amount,seconds=8){
  const left=Math.round(amount);
  if(!(left>0)||!t.alive)return;
  const layers=(t.khSuVeils||[]).filter(q=>q.until>g.t&&q.left>0&&q.by!==P.id);
  layers.push({by:P.id,left,until:g.t+seconds});
  t.khSuVeils=layers.sort((a,b)=>a.until-b.until)
}
function khSuVeilNow(g,t){
  return t?.alive&&t.khSuVeils?t.khSuVeils.reduce((sum,q)=>sum+(q.until>g.t?q.left:0),0):0
}
function khSuAbsorb(g,t,d){
  for(const q of t.khSuVeils){
    if(d<=0)break;
    const owner=g.byId[q.by];
    if(q.until<=g.t||!owner||!(q.left>0))continue;
    const take=Math.min(q.left,d),L=g.led,cu=L?.cu,ck=L?.ck;
    q.left-=take;d-=take;owner.heal+=take;
    if(L)L.at(owner.id,'khsu6');
    try{ev(g,{k:'heal',s:owner.id,t:t.id,v:take,khAbsorb:1})}
    finally{if(L){L.cu=cu;L.ck=ck}}
  }
  t.khSuVeils=t.khSuVeils.filter(q=>q.left>0&&q.until>g.t);
  if(!t.khSuVeils.length)t.khSuVeils=null;
  return d
}
function khSuReset(g,who){
  if(who)who.khSu=null;
  else if(g.player)g.player.khSu=null;
  for(const u of g.party||[]){
    if(!who){u.khSu=null;u.khSuVeils=null}
    else if(u.khSuVeils)u.khSuVeils=u.khSuVeils.filter(q=>q.by!==who.id)
  }
}
