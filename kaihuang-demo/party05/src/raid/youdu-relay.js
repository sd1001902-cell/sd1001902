// 破甲的第一刀仍然锁定原坦，第二刀看真实仇恨。按首领决定由谁接后续。
// 预告时记录人，不写仇恨，不代替真人施法。仅在幽都狱英雄战中实例化。
const YD_HANDOFF={
  t_fei:    ['腐蹄','swap',.26,.29,.63],    // 最后一轮教学
  t_taowu:  ['断骨','stay',.68,.65,.46],   // 已有碎骨换坦
  t_tuo:    ['鼓槌回扫','swap',.46,.61,.74],
  t_qiongqi:['狩猎反扑','swap',.68,.65,.78],
  t_lei:    ['交剪','pair',.67,.68,.79],
  t_hundun: ['裂窍','swap',.68,.66,.81],
  t_yong:   ['烙印','stay',.29,.22,.29],
  t_taotie: ['咀嚼','stay',.33,.24,.29]
};
function ydRelayValid(v){return !!v?.alive&&!(v.swal>0)&&!v.belly}
function ydRelayArm(g,b,s,a,q){
  if(!g.heroic||g.dgId!=='youdu'||!g.r3||!g.seal||s.id==='t_fei'&&q.phase<2||s.id==='t_taotie'&&q.phase===2)return;
  const [name,mode,open,bleed,back]=YD_HANDOFF[s.id];
  const other=g.tanks.find(v=>v!==q.tank&&ydRelayValid(v));
  const swap=mode==='swap';
  const blind=s.id==='t_hundun'&&!s.open.eye;
  const r=q.relay={name,mode,open,bleed,back,other,swap,blind,at:q.strike+2.75};
  r.note=!other&&mode!=='stay'?(s.id==='t_tuo'?'四人含治疗靠坦':'三人靠坦'):blind?'副坦贴近，原坦退':swap?'副坦嘲讽':mode==='pair'?'双坦靠拢':'原坦减伤';
  if(swap&&!blind&&other&&!g.r3.swap){
    const cd=TANK_TAUNT[other.cls];
    const ready=g.t+Math.max(.6,(other.cds?.[cd]||0)-.05);
    // 重击前约一秒换，避免提前消耗嘲讽的强制仇恨时间。
    r.request=g.r3.swap={from:q.tank.id,by:other.id,at:Math.max(ready,q.strike-1.15),n:1,ydRelay:true,relay:name};
    ev(g,{k:'swapNeed',u:other.id,from:q.tank.id,n:1,relay:name});
  }
  a.stats.relay=(a.stats.relay||0)+1;
}
function ydRelayAI(g,u){
  const s=g.bp,a=s?.landPlan,q=a?.cadence?.job,r=q?.relay||a?.rupture?.r;
  if(!r||!ydRelayValid(u)||u.stun>0||u.dash||u.kb||!isTank(g,u))return;
  const b=s.boss,t=g.t;
  if(q&&u===q.tank&&t>=q.strike-1.4&&t<q.strike+.45&&!r.defended){
    const old=u.ftarget;
    u.ftarget=u.id;
    if(castSk(g,u,u.cls==='warrior'?'w_wall':'pl_ward')==='ok')r.defended=true;
    u.ftarget=old;
  }
  const ask=g.r3.swap;
  if(!r.swap||u!==r.other||!ask?.ydRelay||ask!==r.request||t<ask.at||!b.alive||b.target===u.id)return;
  const skill=TANK_TAUNT[u.cls];
  if(!skill||u.cds[skill]>0||dist(u,b)-b.r>SK[skill].range)return;
  const target=u.target;u.target=b.id;
  const ok=castSk(g,u,skill)==='ok';u.target=target;
  if(ok&&b.target===u.id)ev(g,{k:'taunt3',u:u.id})
}
function ydRelayClose(g,r){
  if(r?.request&&g.r3?.swap===r.request)g.r3.swap=null;
}
function ydRelayTick(g,b,s,a,q,hurt){
  const r=q.relay;
  if(!r||r.done)return;
  const t=g.t,u=q.tank,other=r.other,valid=ydRelayValid;
  r.at=q.strike+2.75;
  if(!r.opened&&t>=q.strike-.55){
    r.opened=true;
    if(valid(u))hurt(g,b,u,r.open,r.name+'破甲')
  }
  if(!q.struck||g.state!=='play')return;
  if(!r.cut&&t>=q.strike+.85){
    r.cut=true;
    if(valid(u)){
      const k=(s.id==='t_taowu'&&s.bones>t||s.id==='t_yong'&&!(u.thirst>1))?.65:1;
      hurt(g,b,u,r.bleed*k,r.name+'裂伤')
    }
  }
  if(!r.severed&&t>=q.strike+1.75&&['t_taowu','t_qiongqi','t_lei','t_hundun'].includes(s.id)){
    r.severed=true;
    if(valid(u)){
      const protectedNow=s.id==='t_taowu'&&s.bones>t||s.id==='t_lei'&&s.feather[u.id]>t||
        s.id==='t_qiongqi'&&s.fed[u.id]>t||s.id==='t_hundun'&&s.burstEnd>t;
      hurt(g,b,u,protectedNow?.36:.73,r.name+'迸裂')
    }
  }
  if(t<r.at||g.state!=='play')return;
  r.done=true;
  const team=g.tanks.filter(valid);
  const target=team.find(x=>x.id===b.target);
  const paired=r.mode==='pair';
  const ok=r.swap?valid(other)&&target===other:paired?valid(u)&&valid(other)&&dist(u,other)<=115:valid(u)&&u.hp>=.4*u.hpMax;
  const victim=r.swap?target||team[0]:valid(u)?u:team[0];
  if(r.swap||paired){
    if(ok){
      if(paired){
        for(const v of [u,other])hurt(g,b,v,r.back*.56,r.name+'合接')
      }else hurt(g,b,other,r.back,r.name+'接手');
    }else if(victim){
      hurt(g,b,victim,.94,r.name+'失守');
      if(valid(victim))hurt(g,b,victim,.51,r.name+'崩甲')
    }
  }else if(!ok&&valid(u))hurt(g,b,u,r.back,r.name+'失守');
  const key=ok?'covered':'breach';
  a.stats[key]=(a.stats[key]||0)+1;
  ev(g,{k:'ydRelay',u:victim?.id||0,n:r.name+(ok?'接稳':'失守'),t:u.id,ok:+ok});
  if(ok||g.state!=='play')ydRelayClose(g,r);
  if(!ok&&g.state==='play'){
    const drum=s.id==='t_tuo';
    const rescue=(paired||r.swap)&&g.tanks.filter(valid).length===1?(drum?'四人含治疗靠坦':'三人靠坦'):r.blind?'贴身换位':r.swap?'副坦补嘲':paired?'双坦靠拢':'抬过七成';
    khCall(g,'ydBreach',r.name+'失守 · '+rescue+(drum?(a.stats.drumBreaches?'，再破鼓灭团':'，阻止三震破鼓'):'，阻止连震'),-1);
    a.rupture={at:t+4.2,next:t+1.1,pulses:0,shock:0,name:r.name+'冲击',u:victim,from:u,r,rescue}
  }
}
function ydRelayFallout(g,b,s,a,hurt){
  const f=a.rupture;
  if(!f)return;
  const t=g.t,u=f.from,r=f.r;
  const fixed=r.swap?ydRelayValid(r.other)&&b.target===r.other.id:
    r.mode==='pair'?ydRelayValid(u)&&ydRelayValid(r.other)&&dist(u,r.other)<=115:
    ydRelayValid(u)&&u.hp>=u.hpMax*.70;
  // 合接或换坦只剩一坦时，三名队友贴进存活坦克的救援圈可以代接。保留集合救人的空间。
  const drum=s.id==='t_tuo',need=drum?4:3;
  const last=(r.mode==='pair'||r.swap)&&g.tanks.filter(ydRelayValid);
  if(last?.length===1&&!f.solo){
    f.solo=true;const text=drum?'四人含治疗靠坦':'三人靠坦';
    if(f.rescue!==text){f.rescue=text;khCall(g,'ydReserve',r.name+' · '+text,-1)}
  }
  const backups=last?.length===1?g.party.filter(v=>!isTank(g,v)&&ydRelayValid(v)&&dist(v,last[0])<=65):[];
  const ready=backups.length>=need&&(!drum||backups.some(u=>g.heals.includes(u)));
  if(!ready)delete f.hold;
  else if(drum&&f.hold==null)f.hold=t;
  if(fixed||(ready&&(!drum||t-f.hold>=1.2))){
    if(!fixed){
      for(const v of backups)hurt(g,b,v,.90*need/backups.length,drum?'护鼓替挡':r.name+'替挡');
      a.stats.backups=(a.stats.backups||0)+1;
    }
    a.stats.saved=(a.stats.saved||0)+1;
    khCall(g,'ydSave',r.name+'守住 · 连震解除',1);
    ydRelayClose(g,r);delete a.rupture;return
  }
  // 首次漏接允许治疗救场，三震合计约七成血量。第二次仍有完整补位窗口。
  const firstDrum=drum&&!a.stats.drumBreaches;
  // 被击穿后治疗只能争取时间。补位才会让持续攻击停下，最多三次。
  if(t>=f.next&&f.pulses<3&&r.mode!=='stay'){
    if(ydRelayValid(u))hurt(g,b,u,firstDrum?.21+.03*f.pulses:.7+f.pulses*.115,r.name+'追创');
    f.pulses++;f.next+=1.2;
  }
  if(t<f.at||g.state!=='play')return;
  for(const v of g.party)if(ydRelayValid(v)){
    hurt(g,b,v,firstDrum?(isTank(g,v)?.16:.24):(isTank(g,v)?.52:.74),f.name);
    if(g.state!=='play')break
  }
  f.at+=1.55;
  if(++f.shock>=(r.mode==='stay'?1:3)){
    ydRelayClose(g,r);delete a.rupture;
    if(g.state!=='play')return;
    a.stats.unresolved=(a.stats.unresolved||0)+1;
    if(drum){
      a.stats.drumBreaches=(a.stats.drumBreaches||0)+1;
      s.hard=false;khReviewFault(g,s.id);
      if(a.stats.drumBreaches>=2)bpWipe(g,b,'回扫三震无人护鼓 · 第二次破鼓');
      else khCall(g,'ydDrumBreach','回扫三震无人护鼓 · 再破一次灭团',-1);
      return
    }
    if(s.id==='t_hundun')bpStrike(g,'裂窍未换位');
    if(s.id==='t_lei')ydWingFault(g,b,s,'交剪未补位')
  }
}
function ydRelayHealing(g,s,v,amt){
  const a=s.landPlan,q=a?.cadence?.job,r=q?.relay;
  // 碎骨未换：前两跳可正常抢救，第三跳起每跳少受 20% 治疗，补嘲或层数消失立刻恢复。
  const j=s.id==='t_taowu'&&s.pass;
  if(j?.from===v&&j.pulses>=3&&g.byId?.[s.boss.target]===v&&hasBuff(v,'gnaw')?.n>=3){
    amt*=1-Math.min(.8,.2*(j.pulses-2))
  }
  if(!r||q.tank!==v||s.id==='t_fei'||s.id==='t_taotie'||s.id==='t_yong')return amt;
  if(g.t<q.at-1.1||g.t>=q.strike+1.25)return amt;
  // 破甲期间压低治疗，铁壁、圣佑和事先铺好的护盾仍正常生效。
  return amt*(s.id==='t_tuo'?.5:.24)
}

// 双坦都阵亡才会失去牵制。吞坦、入腹或暂时失控不算倒坦。重整会重建 landPlan。
function ydUnguarded(g,b,s,a,hurt){
  if(!g.heroic||g.dgId!=='youdu'||!g.seal||g.tanks?.length!==2)return;
  if(g.tanks.some(u=>u.alive)){delete a.loose;return}
  if(!a.loose){
    a.loose={next:g.t+4.2,n:0};
    khCall(g,'ydLoose','双坦阵亡 · 首领失控，准备团减',-1)
  }
  const w=a.loose;
  if(g.t<w.next)return;
  w.next+=1.6;w.n++;
  a.stats.loose=w.n;
  // 走现有伤害和减伤结算，允许残血收尾，避免无坦队伍长时间硬磨。
  for(const u of g.party)if(ydRelayValid(u)){
    hurt(g,b,u,Math.min(.42+.19*w.n,1.55),'失控横扫');
    if(g.state!=='play')break
  }
}
