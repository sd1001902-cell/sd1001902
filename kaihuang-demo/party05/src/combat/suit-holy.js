/* 骑士、牧师套装。所有计数跟随施法者，目标上的盾、印、延时结算按单位 ID 分开。
   套装的追加伤害与治疗只走独立队列，不当成一次新施法。 */
const KH_V2_HOLY=(()=>{
  const live=(t,id,by)=>{
    const b=t&&hasBuff(t,id,by);
    return b?.t>0?b:null
  };
  const up=khSuUp;
  const injured=t=>t?.alive&&t.hp>0&&t.hp<t.hpMax;
  const byHealth=(a,b)=>a.hp/a.hpMax-b.hp/b.hpMax;
  function low(g,prefer){
    let best=null,hot=null;
    for(const t of g.party)if(injured(t)){
      if(!best||byHealth(t,best)<0)best=t;
      if(prefer&&live(t,'hot',prefer.id)&&(!hot||byHealth(t,hot)<0))hot=t
    }
    return hot||best
  }
  const ownGreen=(u,t)=>live(t,'hot',u.id)||live(t,'t_sprout',u.id);
  function count(s,key,limit){
    s[key]=(s[key]||0)+1;
    if(s[key]<limit)return false;
    s[key]=0;return true
  }
  function cut(u,id,seconds){
    if(u.cds[id]>0)u.cds[id]=Math.max(0,u.cds[id]-seconds)
  }
  function cost(g,u,s,id,base){
    switch(s.key){
      case 'paladin1':
        if(id==='pl_light'&&khV2(u,1,2))base*=.85;
        if((id==='pl_light'||id==='pl_dawn')&&khV2(u,3,2))base*=.88;
        break;
      case 'paladin2':
        if(id==='pl_judge'&&khV2(u,1,2))base-=2;
        break;
      case 'priest0':
        if(id==='p_mend'&&khV2(u,1,2))base*=.85;
        if(khV2(u,3,2)&&['p_mend','p_hot','p_ward','p_prayer','p_bloom'].includes(id))base*=.88;
        break;
      case 'priest1':
        if(id==='p_ward'&&khV2(u,1,2))base*=.85;
        break;
      case 'priest2':
        if(id==='p_smite'&&khV2(u,1,2))base*=.85;
        if(id==='p_drain'&&khV2(u,2,2))base*=.8;
        break
    }
    return Math.max(0,Math.round(base))
  }
  function cast(g,u,s,id,ct){
    return s.key==='priest0'&&id==='p_mend'&&s.instant?0:ct
  }
  function wardMul(g,u,s,id){
    if(s.key!=='priest1')return 1;
    return (id==='p_ward'&&khV2(u,1,2)?up(s,1,.12):1)*(khV2(u,2,2)?up(s,2,.16):1)*(khV2(u,3,2)?up(s,3,.22):1)
  }
  const base=(u,id,v)=>v*(1+skb(u,id,'dmg'))*u.pow;
  const standard=(g,u,s)=>base(u,'p_ward',700)*wardMul(g,u,s,'p_ward')*((u===g.player||khPartyUnit(g,u))?khSpecScale(g,u,'ward'):1);
  function healing(u,s,id){
    let m=1;
    if(s.key==='paladin1'){
      if(id==='pl_light'){
        if(khV2(u,1,2))m*=up(s,1,.08);
        if(khV2(u,2,2))m*=up(s,2,.15)
      }
      if((id==='pl_light'||id==='pl_dawn')&&khV2(u,3,2))m*=up(s,3,.18)
    }
    if(s.key==='priest0'){
      if((id==='hot'||id==='t_sprout')&&khV2(u,1,2))m*=up(s,1,.1);
      if(khV2(u,2,2)){
        if(id==='p_mend'||id==='p_prayer')m*=up(s,2,.15);
        if(id==='hot')m*=up(s,2,.12)
      }
      if(khV2(u,3,2)&&['p_mend','hot','t_sprout','sproutPop','p_prayer','grove','p_bloom'].includes(id))m*=up(s,3,.18)
    }
    return m
  }
  function healMul(g,u,s,t,raw,periodic,k){
    if(raw&&!periodic)return 1;
    let m=healing(u,s,k);
    if(k==='pl_light'&&s.key==='paladin1'&&khV2(u,3,4)&&s.direct===t.id&&t.hp<t.hpMax*.5)m*=up(s,3,.25);
    return m
  }
  // 以普通非暴击施法为基准。救急/强化的额外倍率不进入后续整轮召唤。
  function spell(g,u,s,id){
    const hot=id==='hot',n=hot?120:id==='p_mend'?620:520;
    return base(u,hot?'p_hot':id,n)*healing(u,s,id)*(hot?u.sec?.heal||1:u.healP||1)*
      ((u===g.player||khPartyUnit(g,u))?khSpecScale(g,u,'heal'):1)*(khBurstKey(g,u)==='p_tide'?1.35:1)
  }
  function damage(g,u,t,v,periodic){
    const boss=t.kind==='boss'?(t.guardK>0?t.guardK:1)*(t.vulnT>0?t.vulnK:1):1;
    return v*heroMul(g,u,t,{khOr:1,khPeriodic:periodic})*boss*(g.ks?ksFoeK(g,u,t,{}):1)*(1+(g.pb.w_shout>0?.05:0)+(g.pb.h_horn>0?.02:0))
  }
  function splash(g,u,t,amt,side=.5){
    khSuQueue(g,u,t,amt,6);
    for(const e of khOrFoes(g,t.x,t.y,150,t))khSuQueue(g,u,e,amt*side,6);
    khV2Proc(g,u,t)
  }

  // 守护。每笔缓伤各走五跳，新的伤害和再次灼地不会把旧账推迟。
  // 分出去的缓伤已经乘过力度，烧掉的比例和最后一跳减半不再乘，避免折两次。
  function ground(g,u,s){
    if(khV2(u,1,4))s.embers=3;
    if(khV2(u,2,2))cut(u,'pl_ground',2);
    if(khV2(u,2,4)){
      s.share=(s.fire??3)*.1*khSuitK(s.key,2);s.fire=0;s.burnUntil=g.t+6;
      if(khV2(u,2,6)){
        khSuVeil(g,u,u,u.hpMax*.08,6,'ground');
        khV2Proc(g,u,u,{dur:6})
      }
    }
    if(khV2(u,3,4)){
      s.blockUntil=g.t+8;s.first=true
    }
  }
  function tankStrike(g,u,s,d){
    if(khV2(u,1,2))gainRes(u,8);
    if(s.embers>0){
      --s.embers;
      khSuHealTo(g,u,u,u.hpMax*.03,4);
      if(khV2(u,1,6)&&count(s,'wave',3)){
        for(const e of khOrFoes(g,u.x,u.y,150))khSuQueue(g,u,e,d,6,1.6);
        khSuVeil(g,u,u,u.hpMax*.1,6,'wave');
        khV2Proc(g,u,u,{dur:6})
      }
    }
    if(khV2(u,2,4)){
      s.fire=Math.min(3,(s.fire??3)+1);
      if(khV2(u,2,6)&&s.debts)for(const q of s.debts)q.left=Math.round(q.left*.6)
    }
    if(khV2(u,3,2))khSuHealTo(g,u,u,u.hpMax*.02,2);
    if(s.rescue){s.rescue=false;khSuHealTo(g,u,u,u.hpMax*.05,4)}
    if(khV2(u,3,6)&&count(s,'statue',4)){
      s.statueUntil=g.t+8;
      if(!(s.refill>g.t+1e-7)){
        const quota=u.hpMax*khSuitK(s.key,3);
        s.personal=Math.round(quota*.25);s.shared=Math.round(quota*.2);s.refill=g.t+8
      }
      khV2Proc(g,u,u,{dur:8})
    }
  }
  function tankHurt(g,u,s,t,d,src){
    if(u===t&&s.blockUntil>g.t&&!(s.blockNext>g.t+1e-7)){
      const parry=Math.min(d,Math.round(u.hpMax*.05*khSuitK(s.key,3)));
      if(parry){
        d-=parry;s.blockNext=g.t+2;
        if(s.first){s.first=false;s.rescue=true}
      }
    }
    if(d>0&&s.statueUntil>g.t&&(u===t||t.hp-d<t.hpMax*.5)){
      const pool=u===t?'personal':'shared',take=Math.min(s[pool],Math.round(d*(u===t?.3:.5)*khSuitK(s.key,3)));
      s[pool]-=take;d-=take
    }
    if(d>0&&t===u&&s.burnUntil>g.t&&s.share>0){
      const left=Math.round(d*s.share);
      if(left){
        (s.debts||=[]).push({left,n:5,next:g.t+1,src:src?.id});
        d-=left
      }
    }
    return d
  }
  function tankTick(g,u,s){
    if(s.debts?.length){
      for(const q of s.debts){
        while(q.n>0&&q.next<=g.t+1e-7&&u.alive){
          const part=Math.round(q.left/q.n);
          q.left-=part;q.n--;q.next++;
          const d=q.n===0&&khV2(u,2,6)?Math.round(part*.5):part;
          if(d>0)khSuDeferred(g,g.byId[q.src],u,d)
        }
      }
      if(!u.alive)return;
      s.debts=s.debts.filter(q=>q.n&&q.left>0)
    }
    if(khV2(u,1,6))khV2Gauge(u,s.wave||0,3,'回焰');
    if(khV2(u,2,4))khV2Gauge(u,s.fire??3,3,'火印');
    if(khV2(u,3,6))khV2Gauge(u,s.statue||0,4,'圣像')
  }

  // 圣光。主目标每次施法最多记一次，普照即使抬了全队也只计一次。
  function afterglow(g,u,s,q,n){
    const t=g.byId[q.id];
    for(let i=0;i<n;i++){
      const v=injured(t)?t:khV2(u,1,6)?low(g):null;
      if(!v)break;
      khSuHealTo(g,u,v,q.amt,q.double?6:4)
    }
  }
  function summon(g,u,s,dur){
    if(!(s.until>g.t)){
      s.next=g.t+1;s.saved=0
    }
    s.until=g.t+dur;
    khV2Proc(g,u,u,{dur})
  }
  function light(g,u,s,t,full){
    if(khV2(u,1,4)){
      const map=s.glows||={},q=map[t.id];
      if(q)afterglow(g,u,s,q,q.n);
      const double=khV2(u,1,6)&&count(s,'lights',3);
      map[t.id]={id:t.id,amt:(full||spell(g,u,s,'pl_light'))*(double?.12:.06),next:g.t+1,n:4,double};
      if(double)khV2Proc(g,u,t,{dur:4})
    }
    if(khV2(u,3,4)&&s.danger){
      const map=s.marks||={},q=map[t.id];
      if(!q||!(q.ready>g.t))map[t.id]={until:g.t+5,ready:0}
    }
  }
  function paladinHeal(g,u,s,id,t){
    if(!s.effective)return;
    if(id==='pl_light')light(g,u,s,t,s.full);
    if(khV2(u,2,4)&&(id==='pl_dawn'||count(s,'twice',2)))s.lamps=Math.min(3,(s.lamps||0)+1);
    if(khV2(u,3,6)&&count(s,'calls',4))summon(g,u,s,8)
  }
  function wounded(g,u,s,t,d){
    if(s.key!=='paladin1'||!(d>0)||!injured(t))return;
    const hp=t.hp/t.hpMax;
    if(s.lamps>0&&hp<.65&&!(s.lampNext>g.t+1e-7)){
      --s.lamps;s.lampNext=g.t+1;
      const v=spell(g,u,s,'pl_light');
      khSuHealTo(g,u,t,v*.6,4);
      if(khV2(u,2,6)&&count(s,'spent',3)){
        const hurt=g.party.filter(injured).sort(byHealth).slice(0,3);
        for(let i=0;i<hurt.length;i++)khSuHealTo(g,u,hurt[i],v*(i?.5:Math.min(1.2,.5*(4-hurt.length))),6);
        khV2Proc(g,u,hurt[0]||t)
      }
    }
    const q=s.marks?.[t.id];
    if(hp<.5&&q?.until>g.t){
      q.until=0;q.ready=g.t+6;
      khSuHealTo(g,u,t,t.hpMax*.08,4)
    }
    if(hp<.35&&s.until>g.t&&!(s.allNext>g.t+1e-7)){
      s.allNext=g.t+15;
      for(const p of g.party)if(injured(p))khSuHealTo(g,u,p,p.hpMax*.1,6);
      khV2Proc(g,u,t)
    }
  }
  function healTick(g,u,s){
    if(s.glows)for(const id in s.glows){
      const q=s.glows[id];
      while(q.n&&q.next<=g.t+1e-7){
        afterglow(g,u,s,q,1);q.n--;q.next++
      }
      if(!q.n)delete s.glows[id]
    }
    const spring=s.key==='priest0';
    while(s.next<=s.until+1e-7&&s.next<=g.t+1e-7){
      s.next++;
      const v=low(g);
      if(v){
        khSuHealTo(g,u,v,spell(g,u,s,spring?'p_mend':'pl_light')*(spring?.5:.45)*(1+s.saved),6);
        s.saved=0
      }else if(spring)s.saved=Math.min(2,s.saved+1)
    }
    if(khV2(u,1,6))khV2Gauge(u,(spring?s.buds:s.lights)||0,3,spring?'春息':'余晖');
    if(khV2(u,2,4))khV2Gauge(u,(spring?s.drops:s.lamps)||0,3,spring?'甘霖':'灯盏');
    if(khV2(u,3,6))khV2Gauge(u,s.calls||0,spring?5:4,spring?'白泽':'圣像')
  }

  // 惩戒。快照引爆前的层数，强化审判返还的圣印不计入扣减。
  function burnEnd(g,u,q){
    const t=g.byId[q.id];
    if(!khOrFoe(t))return;
    if(q.n>0)khSuQueue(g,u,t,q.v*.1*q.n,4);
    if(khV2(u,2,6))splash(g,u,t,q.v*.55)
  }
  function judge(g,u,s,t,d){
    const n=s.seals;
    if(khV2(u,2,4)&&n>0){
      const map=s.flame||={};
      if(map[t.id])burnEnd(g,u,map[t.id]);
      const v=damage(g,u,t,base(u,'pl_strike',190))*n;
      map[t.id]={id:t.id,v,n:4,next:g.t+1}
    }
    if(n!==3)return;
    if(khV2(u,1,4))s.charged=true;
    if(khV2(u,3,4)){s.sun=g.t+6;khSuQueue(g,u,t,d*.35,4)}
    if(khV2(u,3,6)&&count(s,'wheel',2)){
      khSuQueue(g,u,t,d*1.3,6);
      for(const e of khOrLine(g,u,t,560,34,t))khSuQueue(g,u,e,d*.8,6);
      khV2Proc(g,u,t,{fx:u.x,fy:u.y})
    }
  }
  function strike(g,u,s,t,d){
    if(s.casting==='pl_strike'&&khV2(u,2,2))gainRes(u,6);
    if(s.sun>g.t)khSuQueue(g,u,t,d*.45,4);
    if(!s.charged)return;
    s.charged=false;if(s.casting!=='pl_blade')gainRes(u,4);
    if(khV2(u,1,6)){
      const n=live(t,'seal',u.id)?.n||0;
      if(n<3&&t.alive){
        addBuff(t,'seal',15,{by:u.id,n:n+1});
        if(n===2)khHolyJudge(g,u)
      }
      khSuQueue(g,u,t,d*(n>=3?1.2:.8),6);
      khV2Proc(g,u,t)
    }
  }
  function judgeTick(g,u,s){
    if(s.flame)for(const id in s.flame){
      const q=s.flame[id],t=g.byId[id];
      if(!khOrFoe(t)){delete s.flame[id];continue}
      while(q.n&&q.next<=g.t+1e-7){
        khSuQueue(g,u,t,q.v*.1,4);
        q.next++;q.n--
      }
      if(!q.n){burnEnd(g,u,q);delete s.flame[id]}
    }
    if(khV2(u,1,4))khV2Gauge(u,s.charged?1:0,1,'光锤');
    if(khV2(u,2,4))khV2Gauge(u,s.flame?.[u.target]?.n||0,4,'圣火');      // 圣印几层主修那一排已经有了，这里写火还烧几秒
    if(khV2(u,3,6))khV2Gauge(u,s.wheel||0,2,'日轮')
  }

  // 祈愈。按有效治疗跳数储存，群愈按一次施法计数，群体灵木每秒最多计一跳瞬发。
  function spring(g,u,s){
    if(!khV2(u,1,6)||!count(s,'buds',3))return;
    const v=low(g);
    if(v)khSuHealTo(g,u,v,spell(g,u,s,'p_mend')*(ownGreen(u,v)?1:.65),6);
    khV2Proc(g,u,v||u)
  }
  function heal(g,u,s,t,got,raw,periodic,k,full){
    if(!(got>0))return;
    if(!raw&&!periodic&&k===s.casting&&(k==='pl_dawn'||k==='p_prayer'||t.id===s.direct)){
      s.effective=true;
      if(k==='pl_light')s.full=full
    }
    if(s.key!=='priest0')return;
    if(k==='sproutPop'){spring(g,u,s);return}
    if(k!=='hot'&&k!=='t_sprout'&&k!=='grove')return;
    if(k!=='grove'&&khV2(u,2,4)&&count(s,'dew',4))s.drops=Math.min(3,(s.drops||0)+1);
    if(khV2(u,3,4)&&!s.instant&&!(s.growNext>g.t+1e-7)){
      s.growNext=g.t+1;
      if(count(s,'growth',3))s.instant=true
    }
  }
  function priestHeal(g,u,s,id,t){
    if(id==='p_mend'){
      if(s.instant){
        s.instant=false;
        if(live(t,'hot',u.id))khSuHealTo(g,u,t,2*spell(g,u,s,'hot'),4);
        else{
          // 别人的抚慰仍按原时长跳完，自己的四秒另存，避免顶掉队友的更强治疗。
          const b={id:'hot',t:4,by:u.id,hps:base(u,'p_hot',120),acc:0,lsk:'p_hot'};
          if(live(t,'hot'))t.buffs.push(b);
          else addBuff(t,'hot',4,b)
        }
      }else if(khV2(u,1,4)&&ownGreen(u,t))khSuHealTo(g,u,t,2*spell(g,u,s,'hot'),4);
      if(s.effective){
        spring(g,u,s);
        if(khV2(u,3,6)&&count(s,'calls',5))summon(g,u,s,10)
      }
    }
    if(!s.effective)return;
    if(s.drops>0){
      --s.drops;
      khSuHealTo(g,u,low(g),spell(g,u,s,'p_mend')*.5,4)
    }
    if(khV2(u,2,6)&&(id==='p_prayer'||count(s,'mends',3))){
      const v=spell(g,u,s,'p_mend')*.4;
      let first;
      for(let i=0;i<3;i++){
        const p=low(g,u);if(!p)break;
        first||=p;
        khSuHealTo(g,u,p,v,6)
      }
      khV2Proc(g,u,first||u)
    }
  }

  // 戒律。修补绑定原来那面盾，重放庇护不会把旧修补挪到新盾上。
  function wardBefore(g,s,id){
    s.prior={};
    for(const p of g.party)s.prior[p.id]=id==='p_bell'?live(p,'bell')?.t||0:[p.shield,p.shieldT,p.shU,p.shK]
  }
  function wardAfter(g,u,s,id,t){
    const prior=s.prior;s.prior=null;
    if(id==='p_bell'){
      if(khV2(u,2,2))cut(u,id,2);
      if(khV2(u,2,6)){
        const q=s.bell={until:g.t,amount:0,ids:{}};
        for(const p of g.party){
          const b=live(p,'bell');
          if(!b||(p!==t&&!(b.t>prior[p.id])))continue;
          b.khBellBy=u.id;q.ids[p.id]=g.t+b.t;
          q.until=Math.max(q.until,g.t+b.t)
        }
      }
      if(khV2(u,3,6)&&!(s.bellNext>g.t+1e-7)){
        s.bellNext=g.t+12;
        shelter(g,u,s,standard(g,u,s),t,true)
      }
      return
    }
    if(id==='p_prayer'&&!u.flags.t_prayershield||id==='p_ward'&&u.flags.t_sprout)return;
    for(const p of g.party){
      if(!p.alive||!(p.shield>0))continue;
      const main=id==='p_ward'&&p===t;
      if(p.shU!==u.id||p.shK!==id)continue;
      const old=prior[p.id];
      if(!main&&p.shield===old[0]&&p.shieldT===old[1]&&p.shU===old[2]&&p.shK===old[3])continue;
      const map=s.wards||={};
      map[p.id]={id:p.id,full:p.shield,skill:id,first:main,n:0,by:p.t2ward}
    }
  }
  const owns=(u,t,q)=>q&&t.shU===u.id&&t.shK===q.skill&&q.by===t.t2ward;
  function stitch(g,u,t,q){
    if(q.stitched||!khV2(u,1,6))return;
    q.stitched=true;
    khSuVeil(g,u,t,q.full*.45,5,'stitch');
    khV2Proc(g,u,t,{dur:5})
  }
  function shelter(g,u,s,v,t,bell){
    const k=khSuitK(s.key,3),cap=3*k*standard(g,u,s),prev=s.sky||0;
    s.sky=Math.min(cap,prev+v*k);
    if(s.sky>prev&&(bell||!(s.skyFX>g.t))){
      s.skyFX=g.t+1;
      khV2Proc(g,u,t)
    }
  }
  function absorb(g,u,s,t,abs,broken){
    const q=s.wards?.[t.id];
    if(!(abs>0)||!owns(u,t,q))return;
    if(khV2(u,1,4)&&q.skill==='p_ward'){
      if(q.n<2&&!q.at){
        q.at=g.t+1;
        (s.repairs||=[]).push(q)
      }
      if(broken){
        q.broken=true;stitch(g,u,t,q)
      }
    }
    if(broken){
      delete s.wards[t.id];
      if(khV2(u,2,4)){
        const map=s.safe||={};
        if(!(map[t.id]?.next>g.t))map[t.id]={until:g.t+4,next:g.t+8}
      }
    }
    if(khV2(u,3,4)){
      const threshold=standard(g,u,s);
      s.bank=(s.bank||0)+abs;
      while(threshold>0&&s.bank+1e-7>=threshold){
        s.bank-=threshold;
        const v=low(g)||g.party.find(p=>p.alive&&p.hp>0);
        if(v)khSuVeil(g,u,v,threshold*.65,6,'film',4)
      }
      if(khV2(u,3,6))shelter(g,u,s,abs*.45,t,false)
    }
  }
  function wardTick(g,u,s){
    if(s.repairs)for(let i=s.repairs.length-1;i>=0;i--){
      const q=s.repairs[i],t=g.byId[q.id];
      if(q.at>g.t+1e-7)continue;
      s.repairs.splice(i,1);q.at=0;
      if(!t?.alive)continue;
      if(q.broken)khSuVeil(g,u,t,q.full*.2,4,'repair',4);
      else if(s.wards[q.id]===q&&owns(u,t,q)&&t.shield>0){
        t.shield=Math.min(q.full,t.shield+Math.round(q.full*.2*khSuitK(s.key,1)));
        if(++q.n===2)stitch(g,u,t,q)
      }
    }
    if(s.bell&&s.bell.until<=g.t+1e-7){
      const q=s.bell;s.bell=null;
      if(q.amount>0){
        const v=Math.min(q.amount*.45,2*standard(g,u,s));
        s.chime={next:q.until+2,amt:v/4,n:4};
        khV2Proc(g,u,u,{dur:8})
      }
    }
    const c=s.chime;
    while(c?.n>0&&c.next<=g.t+1e-7){
      khSuHealTo(g,u,low(g),c.amt,6);
      c.n--;c.next+=2
    }
    if(khV2(u,1,6)){
      // 点着谁就看谁的盾，没点人时看补得最多的那一面
      const n=q=>{const t=g.byId[q.id];return t?.alive&&t.shield>0&&owns(u,t,q)?q.n:0},w=s.wards||{},q=w[u.ftarget];
      khV2Gauge(u,q?n(q):Math.max(0,...Object.values(w).map(n)),2,'修补')
    }
    if(khV2(u,2,6))khV2Gauge(u,c?.n||0,4,'钟阵');
    if(khV2(u,3,6))khV2Gauge(u,Math.floor((s.sky||0)/standard(g,u,s)*100),Math.round(300*khSuitK(s.key,3)),'天幕%')
  }
  function guard(g,u,s,t,d,o,src){
    if(s.key==='paladin0'&&u===t){
      if(khV2(u,2,2))d*=up(s,2,-.05);
      if(khV2(u,3,2))d*=up(s,3,-.08)
    }
    if(s.key==='priest1'){
      const q=s.wards?.[t.id];
      if(q?.first&&t.shield>0&&owns(u,t,q)&&khV2(u,3,2)&&src?.team===1&&!o.khPeriodic&&!o.ksAff&&!o.t2r){
        q.first=false;d*=up(s,3,-.15)
      }
      if(s.safe?.[t.id]?.until>g.t)d*=up(s,2,-.12);
      // 内核已乘金钟的 0.4，倒推同一击经护甲、格挡、其他减伤后实际少掉的 0.6。
      if(s.bell?.ids[t.id]>g.t+1e-7&&live(t,'bell')?.khBellBy===u.id)s.bell.amount+=d*1.5
    }
    return Math.round(d)
  }
  function hurt(g,u,s,t,d,o,src){
    if(!(d>0))return d;
    if(s.key==='paladin0')return tankHurt(g,u,s,t,d,src);
    if(s.key==='priest1'&&s.sky>=1){
      const take=Math.min(Math.floor(s.sky),Math.round(d*.5*khSuitK(s.key,3)));
      s.sky-=take;d-=take;u.heal+=take;
      ev(g,{k:'heal',s:u.id,t:t.id,v:take,khAbsorb:1,khWeapon:'khsu6'})
    }
    return d
  }

  // 咒系。圣击的加成绑定本次弹道，先检查命中前自己的旧灼痕、灼魂，再由内核刷新灼痕。
  function shadowMul(u,s,o,k){
    const id=o.khPeriodic||k;
    let m=1;
    if(id==='sear'&&khV2(u,1,2))m*=up(s,1,.12);
    if((id==='drain'||id==='khEmber'||id==='p_smite')&&khV2(u,2,2))m*=up(s,2,.16);
    if(['p_smite','sear','drain','khEmber','p_soulburn'].includes(id)&&khV2(u,3,2))m*=up(s,3,.18);
    if(id==='p_smite'&&o.khV2Shot?.burns)m*=up(s,2,.35*o.khV2Shot.burns);
    return m
  }
  function smiteBase(g,u,s,t){
    return damage(g,u,t,base(u,'p_smite',330))*shadowMul(u,s,{},'p_smite')
  }
  function smite(g,u,s,t,shot){
    const sear=live(t,'sear',u.id),drain=live(t,'drain',u.id);
    if(sear&&khV2(u,1,4)){
      const v=damage(g,u,t,sear.dps,'sear')*shadowMul(u,s,{khPeriodic:'sear'});
      khSuQueue(g,u,t,v,4);
      if(khV2(u,1,6)&&count(s,'kindle',3))s.ignited=(s.ignited||0)+1
    }
    if(shot?.ember){
      if(drain)drain.t+=2;
      else if(t.alive){
        const b=addBuff(t,'drain',6,{by:u.id,dps:base(u,'p_drain',150),acc:0,leech:.5,lsk:'p_drain',
          khShatter:null,khReady:false,khDual:0,khOwner:null});
        const p=(u===g.player||khPartyUnit(g,u))&&khPath(g,u);
        if(p&&p.ti===2)b.khOwner=p.s
      }
      splash(g,u,t,smiteBase(g,u,s,t)*1.8)
    }
    if(sear&&drain&&khV2(u,3,4)&&!(s.twinNext>g.t+1e-7)){
      s.twinNext=g.t+1;
      khSuQueue(g,u,t,smiteBase(g,u,s,t)*.5,4);
      gainRes(u,2);cut(u,'p_soulburn',1)
    }
  }
  function shadowAfter(g,u,s,id,t){
    if(id==='p_smite'){
      for(let i=s.proj;i<g.proj.length;i++){
        const p=g.proj[i];
        if(p.s===u.id&&p.tid===t.id&&p.k==='holy'){
          p.khV2Shot={burns:s.burns||0,ember:s.emberUntil>g.t};
          p.khSkill='p_smite';
          s.burns=0;s.emberUntil=0;break
        }
      }
    }
    if(id==='p_drain'&&s.ignited>0){
      s.ignited--;
      const amt=smiteBase(g,u,s,t)*1.25;
      khSuQueue(g,u,t,amt,6);
      khSuHealTo(g,u,u,amt*.3,6);
      khV2Proc(g,u,t)
    }
    if(id!=='p_soulburn'||!s.directHit)return;
    if(khV2(u,2,4)){
      s.burns=s.dots;
      if(khV2(u,2,6))s.emberUntil=g.t+8
    }
    if(khV2(u,3,6)){
      const n=Math.min(10,(s.souls??4)+s.extra);
      s.souls=0;
      if(s.dual)delete s.dual[t.id];
      gainRes(u,n);
      splash(g,u,t,smiteBase(g,u,s,t)*(2.4+n*.75),.75)
    }
  }
  function shadowTick(g,u,s){
    if(khV2(u,1,6))khV2Gauge(u,s.ignited>0?3:s.kindle||0,3,'催燃');
    if(khV2(u,2,4))khV2Gauge(u,s.burns||0,2,'余咒');
    if(!khV2(u,3,6))return;
    const map=s.dual||={};
    s.souls??=4;
    for(const t of g.units){
      if(t.team===u.team)continue;
      if(!khOrFoe(t)||!live(t,'sear',u.id)||!live(t,'drain',u.id)){
        delete map[t.id];continue
      }
      const elapsed=(map[t.id]||0)+TICK;
      if(elapsed>=1-1e-7){
        s.souls=Math.min(10,s.souls+1);map[t.id]=elapsed-1
      }else map[t.id]=elapsed
    }
    khV2Gauge(u,s.souls,10,'幡魂')
  }

  function before(g,u,s,id,t){
    s.casting=id;s.direct=t?.id;s.directHit=0;s.effective=false;s.full=0;
    switch(s.key){
      case 'paladin1':
        if(id==='pl_light')s.danger=t.hp<t.hpMax*.5;
        break;
      case 'paladin2':
        if(id==='pl_judge')s.seals=live(t,'seal',u.id)?.n||0;
        break;
      case 'priest1':
        if(id==='p_bell'||id==='p_ward'||id==='p_prayer')wardBefore(g,s,id);
        break;
      case 'priest2':
        if(id==='p_smite')s.proj=g.proj.length;
        if(id==='p_soulburn'){
          const a=live(t,'sear',u.id),b=live(t,'drain',u.id);
          s.dots=Number(!!a)+Number(!!b);
          s.extra=a&&b?Math.floor(Math.min(a.t,b.t)+1e-7):0
        }
        break
    }
  }
  function after(g,u,s,id,t){
    switch(s.key){
      case 'paladin0':
        if(id==='pl_ground')ground(g,u,s);
        if(id==='pl_strike'&&s.directHit)tankStrike(g,u,s,s.directHit);
        break;
      case 'paladin1':
        if(id==='pl_dawn'&&khV2(u,2,2))cut(u,id,2);
        if(id==='pl_dawn'||id==='pl_light')paladinHeal(g,u,s,id,t);
        break;
      case 'paladin2':
        if(id==='pl_judge'&&s.directHit)judge(g,u,s,t,s.directHit);
        if((id==='pl_strike'||(id==='pl_blade'&&(s.charged||s.sun>g.t)))&&s.directHit)strike(g,u,s,t,s.directHit);
        break;
      case 'priest0':
        if(id==='p_bloom'&&khV2(u,3,6))summon(g,u,s,10);
        if(id==='p_prayer'||id==='p_mend')priestHeal(g,u,s,id,t);
        break;
      case 'priest1':
        if(s.prior)wardAfter(g,u,s,id,t);
        break;
      case 'priest2':shadowAfter(g,u,s,id,t);break
    }
    s.casting=null;s.direct=null
  }
  function mul(g,u,s,t,o,k){
    let m=1;
    if(s.key==='priest2')return shadowMul(u,s,o,k);
    if(o.khPeriodic)return 1;
    if(s.key==='paladin0'&&o.khFrom==='pl_strike'&&khV2(u,1,2))o.thr=(o.thr||1)*1.3;
    if(s.key==='paladin2'){
      if(o.khFrom==='pl_strike'||(o.khFrom==='pl_blade'&&s.charged)){
        if(khV2(u,1,2))m*=up(s,1,.15);
        if(s.charged)m*=up(s,1,o.khFrom==='pl_blade'?.75:.35)
      }
      if(k==='pl_judge'&&khV2(u,2,2))m*=up(s,2,.2);
      if((k==='pl_judge'||k==='pl_ray'||o.khFrom==='pl_strike')&&khV2(u,3,2))m*=up(s,3,.18)
    }
    return m
  }
  function hit(g,u,s,t,d,crit,o,k){
    if(!(d>0)||o.khPeriodic)return;
    if(s.casting===k&&s.direct===t.id&&!s.directHit)s.directHit=d;
    if(s.key==='priest2'&&k==='p_smite')smite(g,u,s,t,o.khV2Shot)
  }
  function tick(g,u,s){
    switch(s.key){
      case 'paladin0':tankTick(g,u,s);break;
      case 'paladin1':case 'priest0':healTick(g,u,s);break;
      case 'paladin2':judgeTick(g,u,s);break;
      case 'priest1':wardTick(g,u,s);break;
      case 'priest2':shadowTick(g,u,s);break
    }
  }
  return {cost,cast,wardMul,before,after,mul,hit,guard,hurt,wounded,absorb,healMul,heal,tick}
})();
