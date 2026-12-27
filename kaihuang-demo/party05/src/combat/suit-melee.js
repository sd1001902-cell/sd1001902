/* 战士、刺客的团本套装。每名角色独立计数，伤口、裂隙、满毒时间另外按目标分开。
   同一击的追加沿用该击结算值。借用另一技能时按当前目标算一次非暴击伤害，
   不施放技能，不消耗强化，也不会因风刃、横扫、无影的副目标重复记次。 */
const KH_V2_MELEE=(()=>{
  const eps=1e-7;
  const ready=(g,at)=>!(at>g.t+eps);
  const has=(s,tier,n)=>s.c[tier]>=n;
  const up=khSuUp;
  const add=(s,key,n=1)=>s[key]=(s[key]||0)+n;
  function count(s,key,need){
    if(add(s,key)<need)return false;
    s[key]-=need;return true
  }
  const valid=t=>khOrFoe(t)&&t.combat&&!t.m7down;
  const isAuto=o=>o.khFrom==='auto'||o.khAuto;
  const full=u=>u.stk?.id==='fury'&&u.stk.n>=t2fury(u);
  const isCut=k=>k==='r_cut'||k==='r_stab';
  function cost(g,u,s,id,base){
    if(!has(s,1,2))return base;
    let less=0;
    switch(s.key){
      case 'warrior1':if(id==='w_rend'||id==='w_tear')less=5;break;
      case 'warrior2':if(id==='w_bloodblade')less=4;break;
      case 'rogue0':if(isCut(id)&&g.byId[u.target]&&behind(u,g.byId[u.target]))less=4;break;
      case 'rogue1':if(id==='r_poison')less=4;break;
    }
    return Math.max(0,base-less)
  }
  function speed(g,u,s){
    if(s.key==='warrior2'&&!ready(g,s.until))return up(s,3,.3);
    return (s.key==='warrior2'||s.key==='rogue2')&&has(s,1,2)?up(s,1,.1):1
  }
  function crit(g,u,s,t,o,k){
    return s.key==='warrior2'&&has(s,3,2)&&(isAuto(o)||o.khFrom==='w_slash'||(s.skill||k)==='w_bloodblade')?.05*khSuitK(s.key,3):0
  }
  function poisonMul(s){
    return (has(s,1,2)?up(s,1,.12):1)*(has(s,2,2)?up(s,2,.16):1)*(has(s,3,2)?up(s,3,.2):1)
  }
  function mul(g,u,s,t,o,k){
    k=s.skill||k;
    const a=has(s,1,2),b=has(s,2,2),c=has(s,3,2);
    switch(s.key){
      case 'warrior0':
        if(o.khFrom==='w_slash')o.thr=(o.thr||1)*(a?1.25:1)*(b?1.35:1);
        break;
      case 'warrior1':
        if(o.khShatter)return up(s,3,.85*(s.swords||0));
        if(o.khFrom==='w_slash')return (a?up(s,1,.12):1)*(c?up(s,3,.18):1);
        if(k==='w_cleave')return (b?up(s,2,(hasBuff(t,'sunder',u.id)?.n||0)>=3?.28:.2):1)*(c?up(s,3,.18):1);
        if(c&&(k==='w_rend'||k==='w_execute'))return up(s,3,.18);
        break;
      case 'warrior2':
        if(k==='w_bloodblade'){
          const charge=has(s,3,4)?(s.furyCrit||0)*.2+(full(u)?.35:0):0;
          return (b?up(s,2,.22):1)*(c?up(s,3,.16):1)*up(s,3,charge)
        }
        if(c&&(isAuto(o)||o.khFrom==='w_slash'))return up(s,3,.16);
        break;
      case 'rogue0':
        if(isCut(k)&&o.melee)return (a?up(s,1,.12):1)*(b?up(s,2,.18):1)*(c?up(s,3,.18):1);
        if(k==='r_exec'&&o.melee&&c)return up(s,3,.18);
        break;
      case 'rogue1':
        if(o.khPoison)return poisonMul(s);
        if(o.khPeriodic==='cloud'||k==='r_cloud')return (b?up(s,2,.16):1)*(c?up(s,3,.2):1);
        if(k==='r_exec'&&o.melee&&c)return up(s,3,.2);
        if(k==='r_cut'&&o.melee&&has(s,1,4)&&hasBuff(t,'poison',u.id))return up(s,1,.18);
        break;
      case 'rogue2':
        if(k==='r_cut'&&o.melee)return (a?up(s,1,.12):1)*(b?up(s,2,.18):1)*(c?up(s,3,.18):1);
        if(k==='r_exec'&&o.melee)return (b?up(s,2,.04*(s.spent||0)):1)*(c?up(s,3,.18):1);
        if(isAuto(o)&&c)return up(s,3,.18);
    }
    return 1
  }

  // 与内核同一套强度、天赋、绿字和目标系数。毒伤的 dps 已含强度。
  function ref(g,u,s,t,id,base){
    const poison=id==='r_poison',o=poison?{khPoison:1,khExtra:1}:{melee:1,phys:1,khExtra:1};
    let d;
    if(poison)d=base*poisonMul(s);
    else{
      if(id==='w_cleave'){
        // 裂隙借用普通断岳的伤害，保留命中前真实破甲、斩杀与套装增伤，不重复复制破绽或暴击。
        const layers=hasBuff(t,'sunder',u.id)?.n||0;
        base=270*(1+.2*layers)*(t.hp<t.hpMax*.3?1.15:1)
      }else if(id==='w_bloodblade')base=WAR_K.blade*(1+WAR_K.bladeN*(u.stk?.id==='fury'?u.stk.n:0));
      else base=(id==='r_stab'?235:98)*(1+.04*(u.flags.t_cutpower||0));
      d=base*u.pow*u.dmgK*(1+skb(u,id,'dmg'))*(1-(t.armor||0));
      d*=mul(g,u,{...s,skill:id,furyCrit:0},t,o,id)
    }
    d*=heroMul(g,u,t,o)*(1+(g.pb.w_shout>0?.05:0)+(g.pb.h_horn>0?.02:0));
    if(t.kind==='boss')d*=(t.guardK>0?t.guardK:1)*(t.vulnT>0?t.vulnK:1);
    if(t.m7k>0)d*=t.m7k;
    if(t.m6fl)d*=m6FlankK(t,u);
    if(g.ks)d*=ksFoeK(g,u,t,{});
    return hasBuff(t,'wall')?d*.5:d
  }
  function area(g,u,t,d,ratio=.5,n=6){
    khSuQueue(g,u,t,d,n);
    for(const e of khOrFoes(g,t.x,t.y,130,t))khSuQueue(g,u,e,d*ratio,n)
  }
  function front(g,u,t,d,ratio){
    if(t)khSuQueue(g,u,t,d,6);
    const face=t?datan2(t.y-u.y,t.x-u.x):u.face;
    for(const e of t2cone(g,u,face,165,1.04))if(e!==t&&valid(e))khSuQueue(g,u,e,d*ratio,6)
  }
  function line(g,u,t,d,reps,cross=false){
    for(let i=0;i<reps;i++){
      khSuQueue(g,u,t,d,6);
      let from=u;
      if(cross){
        const a=datan2(t.y-u.y,t.x-u.x)+(i?1:-1)*.76;
        from={x:t.x-125*dcos(a),y:t.y-125*dsin(a)}
      }
      for(const e of khOrLine(g,from,t,265,35,t))khSuQueue(g,u,e,d*.5,6)
    }
  }
  // 只结算尚未跳出的整跳。重复挂伤、处决收尾与自然到期共用同一余额。
  function settle(g,u,s,t){
    const w=s.wounds?.[t.id];
    if(!w)return;
    khSuQueue(g,u,t,w.tick*w.left,4);
    delete s.wounds[t.id]
  }
  function wound(g,u,s,t,d,n){
    settle(g,u,s,t);
    (s.wounds||(s.wounds={}))[t.id]={left:n,tick:d,next:g.t+1}
  }
  function tickWounds(g,u,s){
    if(!s.wounds)return;
    for(const id in s.wounds){
      const t=g.byId[id],w=s.wounds[id];
      if(!t?.alive||t.reset){delete s.wounds[id];continue}
      while(w.left&&ready(g,w.next)){
        khSuQueue(g,u,t,w.tick,4);w.left--;w.next++
      }
      if(!w.left)delete s.wounds[id]
    }
  }

  // 防护。石甲每片独立保留余额，第三片被耗尽的那一击不能再吃石壁减伤。
  function arm(g,s){
    if(!has(s,1,4)||!ready(g,s.healAt)||s.healReady)return;
    s.healReady=true;s.lost=0
  }
  function attacked(g,s){
    if(has(s,1,6)&&ready(g,s.nextAttack)){
      s.gate=Math.min(4,(s.gate||0)+1);s.nextAttack=g.t+1
    }
  }
  function blocked(g,u,s){
    if(s.key==='warrior0'){arm(g,s);attacked(g,s)}
  }
  function wallEnd(g,u,s){
    const d=Math.min(u.hpMax*.12,(s.saved||0)*.6);
    if(d>0)front(g,u,null,d,1);
    s.wall=0;s.saved=0
  }
  function stone(g,u,s,d){
    if(!s.plates?.length||d<=0)return d;
    const abs=Math.min(d,s.plates[0]);
    s.plates[0]-=abs;
    u.heal+=abs;
    ev(g,{k:'heal',s:u.id,t:u.id,v:abs,khAbsorb:1,khWeapon:'khsu4'});
    if(s.plates[0]===0){
      s.plates.shift();
      if(has(s,2,6)&&count(s,'broken',3)){
        if(s.wall)wallEnd(g,u,s);
        s.wall=g.t+6;khV2Proc(g,u,u)
      }
    }
    return d-abs
  }
  function guard(g,u,s,t,d,o,src){
    if(s.key!=='warrior0'||d<=0)return d;
    const mountain=!ready(g,s.mountain);
    if(t!==u){
      // 同时站在两个山神范围内只取一层，同伴不能再给正受自身山神庇护的坦克减伤。
      if(!mountain||dist(u,t)>200)return d;
      if(t.khSu?.mountain>g.t+eps&&khSuOn(g,t))return d;
      for(const v of g.party){
        if(v===u)break;
        if(v.khSu?.mountain>g.t+eps&&dist(v,t)<=200&&khSuOn(g,v))return d
      }
      return Math.round(d*up(s,3,-.1))
    }
    attacked(g,s);
    if(has(s,2,2))d*=up(s,2,-.05);
    if(has(s,3,2))d*=up(s,3,-.08);
    if(mountain)d*=up(s,3,-.2);
    if(s.charms&&src?.team===1&&!o.khPeriodic&&!o.khDot&&!o.ksAff&&!o.t2r){
      if(add(s,'strikes')>=4||d>u.hpMax*.1){
        s.charms--;s.strikes=0;d*=up(s,3,-.35);khSuPulse(g,u,u,'guard')
      }
    }
    d=Math.round(d);
    if(!ready(g,s.wall)){
      const net=Math.round(d*up(s,2,-.16));add(s,'saved',d-net);d=net
    }
    return stone(g,u,s,d)
  }
  function hurt(g,u,s,t,d){
    if(s.key==='warrior0'&&t!==u&&!ready(g,s.mountain)&&!s.rescued&&dist(u,t)<=200&&
       t.hp>=t.hpMax*.5&&t.hp-d<t.hpMax*.5){
      s.rescued=true;
      khSuVeil(g,u,t,t.hpMax*.15,6,'mountain');
      if(t.khSuVeils?.length)d=khSuAbsorb(g,t,d)
    }
    return d
  }
  function wounded(g,u,s,t,d){
    if(s.key==='warrior0'&&t===u&&has(s,1,4)&&d>0&&!s.healReady&&add(s,'lost',d)>=u.hpMax*.12)arm(g,s)
  }
  function tankHit(g,u,s,t,d,o,k){
    const slash=o.khFrom==='w_slash';
    if(s.healReady&&(slash||k==='w_quake')){
      s.healReady=false;s.healAt=g.t+3;khSuHealTo(g,u,u,u.hpMax*.03,4)
    }
    if(!slash)return;
    if(has(s,1,2))gainRes(u,4);
    if(has(s,1,6)){
      if(s.gate>=4){
        s.gate=0;
        area(g,u,t,d*.85,1);
        khSuVeil(g,u,u,u.hpMax*.06,5,'gate');
        khV2Proc(g,u,t)
      }
      add(s,'gate')
    }
    if(has(s,2,4)){
      const plates=s.plates||(s.plates=[]);
      if(plates.length<3)plates.push(Math.round(u.hpMax*.04*khSuitK(s.key,2)*(has(s,3,2)?up(s,3,.12):1)))
    }
    if(has(s,3,4)&&count(s,'charmN',2))s.charms=Math.min(2,(s.charms||0)+1);
    if(has(s,3,6)&&count(s,'mountN',5)){
      s.mountain=g.t+8;s.rescued=false;khV2Proc(g,u,u,{dur:8})
    }
  }

  // 断岳先记录主目标实伤，崩甲无论打在横扫里的第几个敌人上都只结算一次。
  function armsHit(g,u,s,t,d,o,k){
    if(o.khShatter){
      if(has(s,1,6)){
        khSuQueue(g,u,t,s.slash*1.5,6);
        if(!count(s,'echo',2))add(s,'restore');
        khV2Proc(g,u,t)
      }
      if(has(s,2,4))s.riftReady=g.t+10;
      if(has(s,3,4))s.swords=1;
    }else if(o.khFrom==='w_slash'||k==='w_execute'){
      // 斩杀能引爆原目标的裂隙和已蓄好的巨剑，但不能代替重斩收取破阵连斩的返怒。
      if(o.khFrom==='w_slash'){
        s.slash=d;
        if(s.follow){gainRes(u,6);s.follow=false;add(s,'restore')}
      }
      const r=s.rifts?.[t.id];
      if(has(s,2,6)&&r&&!ready(g,r.until)){
        area(g,u,t,r.hit*1.2);delete s.rifts[t.id];khV2Proc(g,u,t)
      }
      if(s.giant){
        front(g,u,t,s.giant*2.35,.5);
        if(s.lowTarget)khSuQueue(g,u,t,s.giant*.6,6);
        s.giant=0;khV2Proc(g,u,t)
      }
    }else if(k==='w_cleave'&&s.primary===t.id){
      if(has(s,1,4))s.follow=true;
      if(!ready(g,s.riftReady)){
        s.riftReady=0;khSuQueue(g,u,t,s.column*1.05,4);
        (s.rifts||(s.rifts={}))[t.id]={until:g.t+6,hit:s.column}
      }
      if(has(s,3,4))s.swords=Math.min(3,(s.swords||0)+1);
      if(has(s,3,6)&&(add(s,'cleaves')-1)%3===0)s.giant=d
    }
  }
  function furyHit(g,u,s,t,d,crit,o,k){
    const auto=isAuto(o),slash=o.khFrom==='w_slash',execute=k==='w_execute';
    if(auto){
      if(s.twin&&!ready(g,s.twinEnd)){s.twin--;khSuQueue(g,u,t,d*.3,4)}
      if(has(s,1,6)&&count(s,'swings',5))add(s,'extraBlade');
    }
    if(auto||execute){
      const w=s.wounds?.[t.id];
      if(w&&has(s,2,6)){
        khSuQueue(g,u,t,w.tick,6);
        if(count(s,'torn',4)){area(g,u,t,w.tick*10);khV2Proc(g,u,t)}
      }
    }
    if((slash||execute)&&has(s,1,4)){s.twin=2;s.twinEnd=g.t+4}
    if(crit&&has(s,3,4)&&(auto||slash||k==='w_rend'||execute))s.furyCrit=Math.min(3,(s.furyCrit||0)+1);
    if(k==='w_bloodblade'){
      s.furyCrit=0;
      if(s.extraBlade){
        s.extraBlade--;khSuQueue(g,u,t,d*.65,6);gainRes(u,8);khV2Proc(g,u,t)
      }
      if(crit&&has(s,2,2))gainRes(u,5);
      if(has(s,2,4))wound(g,u,s,t,d*.1,6)
    }
    if(!has(s,3,6))return;
    if(!ready(g,s.until)){
      if(auto)front(g,u,t,d*.45,1);
      return
    }
    if(add(s,'blood',(auto?1:0)+(crit&&o.phys&&!o.raw?1:0))>=12){
      s.blood=0;s.until=g.t+8;s.demonTarget=t.id;
      if(u.autoT>0)u.autoT/=speed(g,u,s);
      khV2Proc(g,u,t,{dur:8})
    }
  }

  function seal(g,u,s,t,stab){
    khSuQueue(g,u,t,stab*.9,6);
    if(count(s,'open',3)){area(g,u,t,stab*2.6);khV2Proc(g,u,t)}
  }
  function shadowHit(g,u,s,t,d,k){
    if(isCut(k)){
      if(has(s,1,4))wound(g,u,s,t,(k==='r_cut'?d:ref(g,u,s,t,'r_cut'))*.15,4);
      if(has(s,2,4))s.cross=true;
      if(has(s,3,4)&&behind(u,t))s.crow=true;
      return
    }
    if(k==='r_phantom'){
      if(s.phantom)return;
      s.phantom=true;
      if(has(s,2,4))s.cross=true;
      if(has(s,3,4)){
        const stab=ref(g,u,s,t,'r_stab');
        for(let i=0;i<2;i++)khSuQueue(g,u,t,stab*.6,4);
        if(has(s,3,6))seal(g,u,s,t,stab)
      }
      return
    }
    if(k!=='r_exec')return;
    const n=s.spent;
    if(s.wounds?.[t.id]&&has(s,1,6)){
      settle(g,u,s,t);khSuQueue(g,u,t,ref(g,u,s,t,'r_cut')*.32*n,6);
      gainRes(u,n*2);khV2Proc(g,u,t)
    }
    if(has(s,2,2))gainRes(u,n*2);
    if(has(s,3,2)&&behind(u,t))gainRes(u,8);
    if(!has(s,2,4)&&!has(s,3,4))return;
    const stab=ref(g,u,s,t,'r_stab');
    if(s.cross){s.cross=false;khSuQueue(g,u,t,stab*.1*n,4)}
    if(has(s,2,6)&&add(s,'spent8',n)>=8){
      s.spent8-=8;line(g,u,t,stab*.95,2,true);khV2Proc(g,u,t)
    }
    if(s.crow){s.crow=false;khSuQueue(g,u,t,stab*.6,4)}
    if(has(s,3,6)){
      add(s,'spent4',n);
      while(s.spent4>=4){s.spent4-=4;seal(g,u,s,t,stab)}
    }
  }

  // 仅“主动淬毒”检查施放前的毒。毒雾、影步、扩散不能提前占用该目标的第一次。
  function toxicStrike(g,u,s,t,b){
    if(!b||!has(s,1,4))return;
    gainRes(u,3);
    if(has(s,1,6)&&count(s,'stings',3)){
      khSuQueue(g,u,t,ref(g,u,s,t,'r_poison',b.dps)*3,6);
      khV2Proc(g,u,t)
    }
  }
  function poisonCast(g,u,s,t){
    let b=hasBuff(t,'poison',u.id);
    if(!b)return;
    if(has(s,3,4)){
      const seen=s.seen||(s.seen={});
      if(!seen[t.id]){
        seen[t.id]=true;
        t2poison(g,u,t,t2pcap(u));
        b=hasBuff(t,'poison',u.id)
      }
      b.t=Math.max(b.t,s.oldPoison||0)
    }
    if(s.oldPoison>0)toxicStrike(g,u,s,t,b)
  }
  function peck(g,u,s,all){
    const q=s.raven;
    if(!q)return;
    const t=g.byId[q.id];
    if(!t?.alive||t.reset){s.raven=null;return}
    while(q.left&&(all||ready(g,q.next))){
      if(valid(t))area(g,u,t,q.d);
      q.left--;q.next+=2
    }
    if(!q.left)s.raven=null
  }
  function ravenTick(g,u,s){
    peck(g,u,s,false);
    const t=g.byId[u.target];
    const dt=Math.max(0,g.t-(s.lastPoison??g.t));
    s.lastPoison=g.t;
    if(!valid(t))return;
    const b=hasBuff(t,'poison',u.id);
    if(!b||(b.n||1)<t2pcap(u))return;
    const timer=s.fullPoison||(s.fullPoison={});
    timer[t.id]=Math.min(6,(timer[t.id]||0)+dt);
    if(timer[t.id]<6-eps||!ready(g,s.hatchAt))return;
    timer[t.id]=0;s.hatchAt=g.t+8;
    peck(g,u,s,true);
    s.raven={id:t.id,next:g.t+2,left:4,d:ref(g,u,s,t,'r_poison',b.dps)*2};
    khV2Proc(g,u,t)
  }
  function venomHit(g,u,s,t,o,k){
    const b=hasBuff(t,'poison',u.id);
    if(o.khPoison){
      if(o.khPeriodic==='poison'&&has(s,3,4)&&b&&(b.n||1)>=t2pcap(u)&&count(s,'ticks',2)){
        s.fangs=Math.min(2,(s.fangs||0)+1)
      }
      return
    }
    if(k==='r_cut'){toxicStrike(g,u,s,t,b);return}
    if(k!=='r_exec')return;
    const n=s.spent;
    if(b){
      if(has(s,2,4))khSuQueue(g,u,t,ref(g,u,s,t,'r_poison',b.dps)*.6*n,4);
      if(s.fangs){
        khSuQueue(g,u,t,ref(g,u,s,t,'r_poison',b.dps)*2*s.fangs,4);
        s.fangs=0
      }
    }
    if(!ready(g,s.spring)){
      const d=ref(g,u,s,t,'r_cut')*.45;
      for(let i=0;i<n;i++){area(g,u,t,d,1);khSuQueue(g,u,t,d,6)}
      khV2Proc(g,u,t,{pts:n})
    }
    if(s.raven?.id===t.id)peck(g,u,s,true)
  }

  function feathers(g,u,s,t,n){
    if(!valid(t))return;
    line(g,u,t,ref(g,u,s,t,'r_cut')*1.65,n);
    s.feathers-=n;khV2Proc(g,u,t,{pts:n})
  }
  function gainFeathers(g,u,s,t,n){
    add(s,'feathers',n);
    if(s.feathers>=4)feathers(g,u,s,t,4)
  }
  function windHit(g,u,s,t,d,k){
    if(k==='r_cut'){
      if(s.wind){
        s.wind--;khSuQueue(g,u,t,d*.25,4);
        if(has(s,1,6)&&count(s,'windN',3))add(s,'storm')
      }
      if(s.discs){s.discs--;khSuQueue(g,u,t,d*.45,4)}
      if(s.double){
        s.double--;khSuQueue(g,u,t,d*.8,4);
        khComboAdd(g,u,1)
      }
      if(s.feathers>=4)feathers(g,u,s,t,4);
      return
    }
    if(k!=='r_exec')return;
    const n=s.spent;
    if(has(s,1,4))s.wind=3;
    if(s.storm){
      s.storm--;front(g,u,t,ref(g,u,s,t,'r_cut')*.28*n,.5);khV2Proc(g,u,t)
    }
    if(has(s,2,4))s.discs=2;
    if(has(s,2,6)&&add(s,'spent8',n)>=8){
      s.spent8-=8;line(g,u,t,ref(g,u,s,t,'r_cut')*1.8,2);khV2Proc(g,u,t)
    }
    if(has(s,3,4)){
      add(s,'spent4',n);
      while(s.spent4>=4){s.spent4-=4;add(s,'double')}
    }
    if(has(s,3,6)){
      const cells=add(s,'cells',n*(hasBuff(u,'flurry')?2:1));
      s.cells=cells%4;gainFeathers(g,u,s,t,Math.floor(cells/4))
    }
  }

  function before(g,u,s,id,t){
    s.skill=id;s.primary=t?.id;
    if(s.giant&&(id==='w_slash'||id==='w_execute'))s.lowTarget=!!t&&t.hp<t.hpMax*.3;
    if(id==='w_cleave'&&t&&!ready(g,s.riftReady))s.column=ref(g,u,s,t,id);
    if(id==='r_exec')s.spent=Math.min(5,Math.max(1,u.cp||0));
    if(id==='r_phantom')s.phantom=false;
    if(id==='r_poison'&&t)s.oldPoison=hasBuff(t,'poison',u.id)?.t||0
  }
  function after(g,u,s,id,t,a){
    if(s.key==='warrior1'&&id==='w_slash'&&s.restore){
      // 等原重斩补完破甲或崩甲留下半层后再补。破军期间额外的一层也只算一层。
      if(t?.alive&&u.flags.sunder){
        const cap=t2cap(u),n=hasBuff(t,'sunder',u.id)?.n||0;
        if(n+s.restore>=cap)khFrontSunder(g,u,t,s.restore,cap);
        else addBuff(t,'sunder',12,{by:u.id,n:n+s.restore})
      }
      s.restore=0
    }
    if(s.key==='rogue1'){
      if(id==='r_poison'&&t?.alive)poisonCast(g,u,s,t);
      if(id==='r_cloud'&&has(s,2,2)){
        u.cds.r_cloud=Math.max(0,(u.cds.r_cloud||0)-2);
        if(has(s,2,6))s.spring=g.t+8
      }
    }
    if(s.key==='rogue2'){
      if(id==='r_step'&&!a?.self&&has(s,1,4))s.wind=3;
      if(id==='r_flurry'&&has(s,3,6)){
        s.flurry=true;gainFeathers(g,u,s,g.byId[u.target],2)
      }
    }
    s.skill='';s.primary=0
  }
  function hit(g,u,s,t,d,crit,o,k){
    if(!(d>0))return;
    k=s.skill||k;
    if(s.key==='rogue1'&&o.khPoison)return venomHit(g,u,s,t,o,k);
    if(o.khPeriodic||o.khPoison||o.raw)return;
    switch(s.key){
      case 'warrior0':return tankHit(g,u,s,t,d,o,k);
      case 'warrior1':return armsHit(g,u,s,t,d,o,k);
      case 'warrior2':return furyHit(g,u,s,t,d,crit,o,k)
    }
    if(s.primary!==t.id||!o.melee)return;
    switch(s.key){
      case 'rogue0':return shadowHit(g,u,s,t,d,k);
      case 'rogue1':return venomHit(g,u,s,t,o,k);
      case 'rogue2':return windHit(g,u,s,t,d,k)
    }
  }
  function gauge(g,u,s){
    if(u!==g.player||!u.flags.khSu6)return;
    const tier=u.flags.khSu6;
    function show(value,max,label){khV2Gauge(u,value||0,max,label)}
    switch(s.key){
      case 'warrior0':
        if(tier===1)show(s.gate,4,'反震');
        if(tier===2)show(s.broken,3,'石甲');
        if(tier===3)show(s.mountN,5,'山神');
        break;
      case 'warrior1':
        if(tier===1)show(hasBuff(g.byId[u.target]||u,'sunder',u.id)?.n,t2cap(u),'刀影');      // 破甲叠满崩开，刀影就出
        if(tier===2)show(!ready(g,s.rifts?.[u.target]?.until)?2:!ready(g,s.riftReady)?1:0,2,'裂隙');
        if(tier===3)show(s.giant?3:((s.cleaves||0)+2)%3,3,'巨剑');
        break;
      case 'warrior2':
        if(tier===1)show(s.extraBlade?5:s.swings,5,'双刃');
        if(tier===2)show(s.torn,4,'裂潮');
        if(tier===3)show(!ready(g,s.until)?12:s.blood,12,'魔血');
        break;
      case 'rogue0':
        if(tier===1)show(s.wounds?.[u.target]?.left,4,'割伤');
        if(tier===2)show(s.spent8,8,'双刃');
        if(tier===3)show(3-(s.open||0),3,'鸦印');
        break;
      case 'rogue1':
        if(tier===1)show(s.stings,3,'毒刺');
        if(tier===2)show(Math.ceil(Math.max(0,(s.spring||0)-g.t)),8,'毒泉');
        if(tier===3)show(Math.floor((s.fullPoison?.[u.target]||0)+eps),6,'毒鸦');
        break;
      case 'rogue2':
        if(tier===1)show(s.storm?3:s.windN,3,'残风');
        if(tier===2)show(s.spent8,8,'飞环');
        if(tier===3)show(s.feathers,4,'夜羽')
    }
  }
  function tick(g,u,s){
    tickWounds(g,u,s);
    if(s.key==='warrior0'&&s.wall&&ready(g,s.wall))wallEnd(g,u,s);
    if(s.key==='warrior2'&&s.until&&ready(g,s.until)){
      const t=valid(g.byId[u.target])?g.byId[u.target]:g.byId[s.demonTarget];
      if(valid(t))khSuQueue(g,u,t,ref(g,u,s,t,'w_bloodblade')*1.8,6);
      s.until=0
    }
    if(s.key==='rogue1'&&has(s,3,6))ravenTick(g,u,s);
    if(s.key==='rogue2'&&s.flurry&&!hasBuff(u,'flurry')){
      s.flurry=false;
      if(s.feathers){
        feathers(g,u,s,g.byId[u.target],s.feathers);
        s.feathers=0
      }
    }
    gauge(g,u,s)
  }
  return {cost,speed,crit,mul,hit,before,after,blocked,guard,hurt,wounded,tick}
})();
