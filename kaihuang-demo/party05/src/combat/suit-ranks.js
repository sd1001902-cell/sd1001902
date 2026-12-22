/* 每档只看六件中最低一件。所有进阶跟随施法者，伤害/治疗经过套装的单次结算。
   狱门、日出、还魂、天幕可短暂留招。人物死亡、换装、重开不保留充能。 */
const KH_SU_STORE={
 gate:['w_bash','w_wall'],dawn:['pl_light','pl_dawn'],baize:['p_prayer','p_bloom','p_mend'],veil:['p_ward','p_prayer','p_mend']
};
function khSuHold(g,u,kind){
  const s=khSuState(u);
  if(s.hold)return;
  if(u.flags.khSu6>=2&&g.kind==='dungeon'){
    s.hold=kind;s.release=g.t+6;
    khSuRelease(g,u);
  }else khSuOpen(g,u,kind)
}
function khSuRelease(g,u,skill){
  const s=u.khSu,kind=s?.hold;
  if(!kind)return;
  const auto=u!==g.player||g.auto;
  if(g.t<s.release){
    if(!auto){
      if(!KH_SU_STORE[kind].includes(skill))return;
    }else{
      const b=g.boss?.alive&&g.boss.combat?g.boss:g.byId[u.target];
      const xp=u===g.player?12:g.ks?ksExperience(g,u):g.raid?khCrewMastery(g,u):4;
      const warning=xp>=7&&b?.combat&&(b.bc||b.enr||b.ksRage);
      let wounded=0,low=false;
      for(const v of g.party)if(v.alive&&dist(u,v)<=HEAL_RANGE){
        if(v.hp<v.hpMax*.84)wounded++;
        if(v.hp<v.hpMax*(.46+xp*.016))low=true;
      }
      if(!low&&!warning&&wounded<2&&(kind!=='gate'||u.hp/u.hpMax>.78))return
    }
  }
  s.hold=null;
  khSuOpen(g,u,kind)
}
function khSuOpen(g,u,kind){
  const s=khSuState(u),v=KH_SU_V[s.key],b=khSu6(u),dur=v.dur||8;
  s.until=g.t+dur;
  if(kind==='baize')s.next=g.t+.2;
  if(kind==='veil')for(const t of g.party)if(t.alive&&dist(u,t)<=HEAL_RANGE)khSuVeil(g,u,t,Math.round(t.hpMax*v.veil*b),dur);
  khSuPulse(g,u,u,kind,{dur})
}
function khSuCut(u,id,seconds){
  if(u.cds[id]>0)u.cds[id]=Math.max(0,u.cds[id]-seconds)
}
// 只有套装的主事件会走到这里。不会重新调用原技能和装备判定。
function khSuRise(g,u,t,kind){
  const rank=u.flags?.khSu6;
  if(!(rank>=2))return;
  const top=rank===3,s=khSuState(u);
  const mend=(v,k)=>{if(v?.alive&&v.hp<v.hpMax)khSuHealTo(g,u,v,v.hpMax*k,6)};
  switch(kind){
    case 'gate':
      if(top){khSuCut(u,'w_wall',3);gainRes(u,10)}
      break;
    case 'pillar':
      gainRes(u,6);
      if(top&&t)s.late.push({at:g.t+1,tid:t.id,x:t.x,y:t.y,hit:(s.avg.hit||0)*.24,n:6,area:130,fx:'boom2'});
      break;
    case 'demon':
      gainRes(u,10);s.extra=0;
      break;
    case 'lamp':
      mend(khHolyLow(g,u),.05);
      if(top)khSuCut(u,'pl_ward',4);
      break;
    case 'dawn':
      if(top)gainRes(u,u.resMax*.035);
      break;
    case 'sunwheel':
      khSuCut(u,'pl_judge',1.5);
      if(top)mend(khHolyLow(g,u),.06);
      break;
    case 'sun':
      gainRes(u,12);
      if(top&&t&&dist(u,t)>=240)khSuQueue(g,u,t,(s.avg.hit||0)*.36,6);
      break;
    case 'herd':
      if(s.herdLock>g.t)break;
      s.herdLock=g.t+1.3;khSuCut(u,'h_bite',1.5);
      if(top)gainRes(u,12);
      break;
    case 'miasma':
      gainRes(u,12);
      if(top)khSuCut(u,'h_roll',6);
      break;
    case 'kill':
      khSuCut(u,'r_step',2);
      if(top)s.comboReturn=1;
      break;
    case 'hydra':
      gainRes(u,15);
      if(top)s.comboReturn=1;
      break;
    case 'debt':
      khSuCut(u,'r_step',3);
      if(top)gainRes(u,20);
      break;
    case 'baize':
      if(top)mend(khOrLow(g,1,u,HEAL_RANGE)[0],.07);
      break;
    case 'veil':
      if(top)khSuCut(u,'p_ward',2);
      break;
    case 'banner':
      gainRes(u,u.resMax*.02);
      if(top)s.soul=Math.min(6,(s.soul||0)+2);
      break;
    case 'wings':
      s.embers=0;s.extra=0;s.emberId=0;
      break;
    case 'dragons':
      gainRes(u,u.resMax*.01);
      if(top)khSuCut(u,'m_blink',2);
      break;
    case 'drum':
      if(!s.drum){
        gainRes(u,u.resMax*.02);
        if(top)khSuCut(u,'m_chain',2);
      }
      break;
  }
}
function khSuRankHit(g,u,t,d,crit,o){
  const s=u.khSu,rank=u.flags.khSu6;
  if(!(rank>=2)||!s||o.khPeriodic||o.khExtra||o.khEcho)return;
  if(s.key==='warrior2'&&rank===3&&o.melee&&crit&&s.until>g.t&&s.extra<2){s.until+=.5;s.extra++}
  if(s.key!=='mage0'||o.khFrom!=='m_bolt')return;
  // 返蓝只给炎爆之后的两发命中，不能用同一发火星重复触发。
  if(s.refunds>0){s.refunds--;if(crit)gainRes(u,u.resMax*.012)}
  if(rank===3&&s.until>g.t){
    s.embers=(s.embers||0)+d*.075;s.emberId=t.id;
    if(crit&&s.extra<2){s.until+=.5;s.extra++}
  }
}
function khSuRankTick(g,u,s,foe){
  if(s.hold)khSuRelease(g,u);
  if(s.comboReturn){s.comboReturn=0;u.cp=Math.min(5,(u.cp||0)+1)}
  if(s.embers>0&&g.t>=s.until){
    const last=g.byId[s.emberId],target=khOrFoe(last)&&last.combat?last:foe;
    if(target){khSuQueue(g,u,target,s.embers,6);khSuPulse(g,u,target,'embers')}
    s.embers=0;s.emberId=0;
  }
}
