// 天倾墟英雄。场景机制先行，血量阈值仅排队。每次锁定主坦后，按实际仇恨、脚点和血量验收。
const TQ_RELAY={
  // 主震、接手方式、团伤、破甲、坦克裂伤、受治疗比例
  tq_xiqu:    ['林海震荡','swap',.76,.49,.53,.45],
  tq_kunpeng: ['断翼冰潮','apart',.80,.59,.61,.32],
  tq_xiangliu:['万毒齐发','stay',.82,.63,.66,.25],
  tq_chen:    ['三坛共鸣','apart',.79,.61,.64,.31],
  tq_zhurong: ['熔炉沸腾','stay',.82,.66,.65,.27],
  tq_ge:      ['裂阵斩','pair',.83,.69,.69,.23],
  tq_chiyou:  ['百兵归阵','swap',.84,.69,.67,.23],
  tq_gonggong:['倒卷天河','pair',.79,.66,.65,.27]
};
const tqRelayNote={swap:'副坦嘲讽',apart:'两坦分开',pair:'两坦合接',stay:'抬稳主坦'};
function tqRelayBusy(g,b,s){
  if(g.khDuty?.bolt||g.khDuty?.wave||s.ram||s.fall||s.jump||s.wave||s.roar||s.dive||s.shake||s.chain||
     s.song||s.duel||s.fog||s.cart||s.back||b.m7arm||s.armor>0||b.stun>0&&!b.m7down)return true;
  if(s.id==='tq_chen')return s.immune>0||s.clocks.tq_chao<7.4||s.clocks.tq_xing<6.5||s.red?.t>2;
  if(s.id==='tq_zhurong')return !!s.next;
  if(s.id==='tq_kunpeng')return s.flying?Math.min(s.linkCd,s.shakeCd??Infinity)<6:s.cd<6&&!s.beach;
  if(s.id==='tq_xiqu')return s.cd*(b.hp<.3*b.hpMax?.65:1)<7.4;
  // 洪荒每五秒一次。中间留出决堤和双坦维持接力的位置，洪荒本身不推迟。
  if(s.id==='tq_gonggong'&&s.ph===3&&(s.ramp<2.95||s.ramp>3.78))return true;
  return s.cd<7.1
}
// 保留每个首领的特殊解法，判断的是进入连段时已经取得的优势。
function tqRelayWard(g,b,s,q){
  switch(s.id){
    case 'tq_xiqu':return s.streak>0;
    case 'tq_kunpeng':return s.flying?s.threaded:s.ride[q.tank.id]>g.t;
    case 'tq_xiangliu':return s.silenced>g.t||!s.necks.length&&s.heads.length<3;
    case 'tq_chen':return s.lost.has('tq_chen')||s.dryUntil>g.t;
    case 'tq_zhurong':return (!g.m7.cores.length&&s.quenched>g.t)||s.shieldUntil>g.t;
    case 'tq_ge':return s.bannerUntil>g.t;
    case 'tq_chiyou':return s.taken.has('yue');
    case 'tq_gonggong':return !s.pressure&&s.blocked>0||s.drained>g.t
  }
}
// 三祝水锤隔坛分担：存活两坦先分开，能走的两祝仍在时需各有仇恨且没有同源。
// 只读命中时的实际位置，回流、沉水或仇恨改变都可能破坏站位。
function tqCouncilSplit(g,s,q){
  if(s.id!=='tq_chen'||!g.heroic||q.mode!=='apart'||!tqRelayReady(g,q)||!s.all)return false;
  const live=s.all.filter(m7Live),moving=live.filter(v=>v.def.spd>0);
  if(!moving.length||moving.some(v=>!v.combat||v.reset)||live.some((v,i)=>live.slice(i+1).some(w=>dist(v,w)<s.all[0].m7c.c.near)))return false;
  if(moving.length===1)return moving[0].target===q.tank.id||moving[0].target===q.off.id;
  return moving.some(v=>v.target===q.tank.id)&&moving.some(v=>v.target===q.off.id)
}
function tqRelayReady(g,q){
  const u=q.tank,v=q.off;
  if(q.mode==='stay')return u.alive&&u.hp>=u.hpMax*(q.broken?.7:.4);
  if(!v?.alive)return false;
  if(q.mode==='swap')return q.boss.target===v.id;
  if(!u.alive)return false;
  return q.mode==='pair'?dist(u,v)<=119:dist(u,v)>=145
}
function tqRelayAid(g,q){
  if(q.mode==='stay'||g.tanks.filter(v=>v.alive).length!==1)return [];
  const u=g.tanks.find(v=>v.alive);
  return g.party.filter(p=>p.alive&&!isTank(g,p)&&dist(u,p)<=76)
}
function tqRelayAI(g,b,s,u){
  const q=s.landPlan?.sky?.job;
  if(!q||!u.alive||u.stun>0||u.kb||u.dash)return 0;
  const {walk,pt,angle}=tqPlanKit;
  const t=g.t;
  if(u===q.tank&&!q.defended&&t>=q.strike-1.45&&t<q.strike+.45){
    const old=u.ftarget;u.ftarget=u.id;
    if(castSk(g,u,u.cls==='warrior'?'w_wall':'pl_ward')==='ok')q.defended=true;
    u.ftarget=old
  }
  if(q.broken&&q.mode!=='stay'&&g.tanks.filter(v=>v.alive).length===1){
    const tank=g.tanks.find(v=>v.alive);
    if(!isTank(g,u)&&q.help?.includes(u)&&!s.wave&&!s.duel&&!s.dive&&!s.ram&&!s.fog)
      return dist(u,tank)<68?dutyStand(g,u):walk(g,u,tank,50)
  }
  if(u!==q.off||s.ram||s.wave||s.dive||s.chain||s.duel||s.fog||s.back||s.jump)return 0;
  if(q.mode==='swap'&&t>=q.strike-1.1&&q.boss.target!==u.id){
    const sk=TANK_TAUNT[u.cls];
    if(sk&&dist(u,q.boss)-q.boss.r>SK[sk].range)return walk(g,u,q.boss,120);
    if(sk&&!(u.cds[sk]>0)){
      const old=u.target;u.target=q.boss.id;
      const ok=castSk(g,u,sk)==='ok';u.target=old;
      if(ok)ev(g,{k:'taunt3',u:u.id})
    }
  }
  if(!q.tank.alive||t<q.strike-1.55)return 0;
  if(q.mode==='pair'){
    if(s.eddy&&dist(s.eddy,q.tank)<s.eddy.r+15)return 0;
    return dist(q.tank,u)<91?dutyStand(g,u):walk(g,u,q.tank,62)
  }
  if(q.mode==='apart'){
    if(dist(q.tank,u)>165)return dutyStand(g,u);
    const dir=angle(q.tank,b.arena);
    const dst=[0,.7,-.7,1.4,-1.4].map(k=>pt(q.tank,dir+k,198)).filter(p=>
      dist(p,b.arena)<b.arena.r-u.r-6&&!(s.ice&&m7InSea(g.m7,p.x,p.y,u.r+4)))
      .sort((v,w)=>dist(v,u)-dist(w,u))[0];
    return dst?walk(g,u,dst,8):0
  }
  return 0
}
function tqRelayHeal(g,s,v,n){
  const q=s.landPlan.sky.job;
  if(!q||q.tank!==v)return n;
  if(q.broken&&q.mode!=='stay')return n*.42;
  // 两坦提前到位才能把水压引走，离开合挡范围则立即恢复原减疗。
  if(s.id==='tq_gonggong'&&q.safe&&tqRelayReady(g,q))return n;
  return g.t>=q.strike-1.6&&g.t<q.strike+1.3?n*q.rate:n
}
function tqRelayTick(g,b,s,a,fraction,hurt){
  const c=a.sky,t=g.t;
  const front=g.tanks.filter(u=>u.alive);
  if(front.length===0){
    if(!a.loose){a.loose={next:t+4.2,n:0};khCall(g,'tqLoose','双坦阵亡 · 首领失控，准备团减',-1)}
    if(t>=a.loose.next){
      a.loose.next+=1.6;a.stats.loose=++a.loose.n;
      for(const u of g.party)hurt(g,b,u,Math.min(1.55,.42+.19*a.loose.n),'失控横扫')
    }
    c.job=null;return true
  }
  delete a.loose;
  const due=khRaidSequenceDue(g,c,fraction);
  if(!c.job&&due&&!a.event&&!a.echo&&!a.heavy&&!tqRelayBusy(g,b,s)){
    const main=s.all?.find(m7Live)||b;
    const tank=front.find(u=>u.id===main.target)||front[0],off=front.find(u=>u!==tank);
    const [name,mode,pulse,open,bleed,rate]=TQ_RELAY[s.id];
    const q=c.job={boss:main,tank,off,name,mode,pulse,open,bleed,rate,at:t+3.8,strike:t+4.7,check:t+7.35,phase:c.queue.shift(),i:0};
    q.safe=tqRelayWard(g,b,s,q);
    q.note=mode==='swap'&&!off?'三人靠坦替挡':s.id==='tq_chen'?'双坦145 · 各祝300':tqRelayNote[mode];
    if(s.id==='tq_gonggong'&&q.safe)q.note='双坦靠近解减疗';
    c.notBefore=t+c.gap;a.stats.combos++;a.stats.relay++;
    if(q.safe)a.stats.ward++;
    // 共工的合接与触柱会抢同一位坦克。倒卷天河先起手时，给双坦留出归队的时间。
    if(s.id==='tq_gonggong')s.cd=Math.max(s.cd,q.check-t+1.25);
    if(g.khDuty)g.khDuty.nextBolt=Math.max(g.khDuty.nextBolt||0,q.check+2);
    khCall(g,'tqCombo',name+' · '+q.note+(q.safe?' · 已削弱':''));
    ev(g,{k:'tqCombo',n:name,t:tank.id,phase:q.phase+1})
  }
  const q=c.job;if(!q)return false;
  if(q.mode==='swap'&&!q.off?.alive)q.note='三人靠坦替挡';
  const done=()=>{c.job=null;c.cool=t+4;a.swing=Math.max(a.swing,t+7)};
  const u=q.tank;
  // 前震消耗护盾，然后是主震、锁坦重击、两次余波及接手。连段不中断原有仇恨。
  const times=[-1.93,-.6,-.21,0,.65,1.08,1.65,2.56];
  while(q.i<times.length&&t>=q.strike+times[q.i]&&g.state==='play'){
    const i=q.i++;
    if([0,2,5,7].includes(i)){
      const base=i===0?.23:i===2?q.pulse+.02*q.phase:.35;
      for(const v of g.party){
        const factor=!isTank(g,v)?1:v===u?.60:.36;
        hurt(g,b,v,base*factor*(q.safe?.92:1),q.name+(i===0?'前震':i===2?'':'余波'))
      }
    }else if(i===1)hurt(g,b,u,q.open,q.name+'破甲');
    else if(i===3){
      // 共工的重击先于合接验收。副坦提前进圈能分走一部分，重击仍锁原坦。
      const split=s.id==='tq_chen'&&tqCouncilSplit(g,s,q);
      const share=split?.475:s.id==='tq_gonggong'&&tqRelayReady(g,q) ? (q.safe?.40:.20) : 0;
      hurt(g,b,u,.95-share,KH_LAND_BEATS[s.id][2]);
      if(share)hurt(g,b,q.off,share,split?'水锤分担':'决堤合挡');
      if(s.id==='tq_gonggong'){
        q.hold=!!share&&q.safe;
        if(q.hold)q.note='两坦靠紧分担裂伤'
      }
      if(s.id==='tq_chen'){
        q.split=split;q.note=split?'站稳分担迸裂':'两坦分开';
        if(split)a.stats.split=(a.stats.split||0)+1
      }
      a.stats.crush++
    }
    else if(i===4){
      // 两坦已合挡决堤且完成拦柱或泄压，裂伤命中时继续核验双坦是否靠拢。
      const n=q.bleed+.07*q.phase+(q.safe?0:.12);
      if(q.hold&&!tqRelayReady(g,q))q.hold=false;
      hurt(g,b,u,q.hold?n*.5:n,q.name+'裂伤');
      if(q.hold)hurt(g,b,q.off,n*.5,'裂伤分担')
    }
    else if(i===6){
      const n=(q.safe?.51+.05*q.phase:.86+.06*q.phase)*(s.id==='tq_xiqu'?.70:1);
      const share=(q.split&&tqCouncilSplit(g,s,q)||q.hold&&tqRelayReady(g,q))?n*.5:0;
      hurt(g,b,u,n-share,q.name+'迸裂');
      if(share)hurt(g,b,q.off,share,'迸裂分担');
      if(q.split)q.note='两坦分开'
    }
  }
  if(t<q.check||g.state!=='play')return true;
  // 原坦在裂伤或追击中倒下时，金圈与替挡任务一起交给活着的坦克。
  if(q.mode==='stay'&&!q.tank.alive)q.mode='pair';
  if(q.broken&&q.mode!=='stay'&&front.length===1&&q.reserve!==front[0]){
    q.reserve=front[0];q.note='三人靠坦替挡';
    q.help=g.party.filter(v=>v.alive&&roleOf(v)==='dps').sort((j,k)=>dist(j,q.reserve)-dist(k,q.reserve)).slice(0,s.id==='tq_gonggong'?5:3);
    khCall(g,'tqReserve',q.name+' · '+q.note,-1)
  }
  const ok=tqRelayReady(g,q);
  if(!q.broken){
    if(ok){
      a.stats.covered++;
      if(q.mode==='pair')for(const v of front)hurt(g,b,v,.43,q.name+'合接');
      if(q.mode==='swap'||q.mode==='apart')hurt(g,b,q.off,.72,q.name+'接手');
      ev(g,{k:'tqRelay',n:q.name+'接稳',u:q.off?.id||u.id});
      done();return true
    }
    a.stats.breach++;q.broken=true;q.until=t+4.3;q.next=t+.75;q.ticks=0;
    // 交接失败还能补位，触柱也要等到这一轮救场结束。
    if(s.id==='tq_gonggong')s.cd=Math.max(s.cd,q.until-t+1.25);
    q.note=q.mode==='stay'?'抬过七成':front.length===1?'三人靠坦替挡':q.mode==='swap'?'立即补嘲':q.note;

    khCall(g,'tqSave',q.name+'失守 · '+q.note,-1);
    ev(g,{k:'tqRelay',n:q.name+'失守',u:u.id});
    hurt(g,b,u.alive?u:front[0],.83,q.name+'失守');return true
  }
  const help=tqRelayAid(g,q);
  // 共工的替挡与洪荒同场。保留三人门槛、站稳和三震，避免刚完成站位就被首震击倒。
  const cover=!ok&&q.mode!=='stay'&&front.length===1?khLastTankCover(g,q,front[0],help,
    (p,k,n)=>hurt(g,b,p,s.id==='tq_gonggong'&&p!==front[0]?k*.55:k,n)):0;
  if(cover===1||g.state!=='play')return true;
  if(cover===-1)q.until=t;
  if(ok||cover===2){
    if(!ok)a.stats.backups++;
    a.stats.saved++;khCall(g,'tqCovered',q.name+' · 解除追击',1);done();return true
  }
  if(cover!==-1&&t>=q.next&&q.ticks<3){
    hurt(g,b,u.alive?u:front[0],.57+.16*q.ticks,q.name+'追击');q.next+=1.22;q.ticks++
  }
  if(t<q.until)return true;
  a.stats.unresolved++;
  for(const v of g.party)hurt(g,b,v,isTank(g,v)?.62:.87,q.name+'崩解');
  if(g.state==='play'){
    if(s.plan.deadly)bpStrike(g,q.name+'未补位');
    else khAftershock(g,b,q.name+'未补位',.88,3)
  }
  done();return true
}
function tqRelayPaint(c,g,b,s,a,ground){
  const q=a?.sky?.job;if(!q)return;
  const {label,circle}=tqPlanKit;
  const f=g.tanks.filter(u=>u.alive),v=q.tank.alive?q.tank:f[0];
  if(!v)return;
  if(ground){
    if(q.broken&&f.length===1&&q.mode!=='stay')circle(c,v,76,'#ffe18d','#ffc8724a',3);
    else if(q.mode==='apart')circle(c,v,145,'#ff998b','#ed5b4221',2);
    else if(q.mode==='pair')circle(c,v,119,'#ffe18d','#ffc87223',2);
    if(g.t<q.strike)bpFootRing(c,v,24,'#ff6862',4,clamp((g.t-q.strike+4.7)/4.7,0,1));
    return
  }
  const countdown=t=>Math.max(0,t-g.t).toFixed(1);
  if(q.cover){
    label(c,v,khLastTankHint(q,g.t),'#ffce76',-62);
    label(c,q.boss,q.name+' · 单坦救场','#ffdf99',-91);
    return
  }
  label(c,q.boss,q.name+(q.broken?'失守':q.safe?' · 已削弱':'')+' '+countdown(q.until||q.check),'#ffdf99',-91);
  label(c,v,g.t<q.strike?KH_LAND_BEATS[s.id][2]+' '+countdown(q.strike):q.note+' '+countdown(q.until||q.check),'#ffa187',-62);
  if(!q.broken&&g.t<q.strike)label(c,v,s.id==='tq_chen'&&tqCouncilSplit(g,s,q)?'可平分水锤':q.note,'#a1e5fb',28)
}
