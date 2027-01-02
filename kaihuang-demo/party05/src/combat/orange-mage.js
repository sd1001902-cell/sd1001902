/* 法师的三件核心橙装和一件通用橙装。方法表的说明在 combat/orange.js 开头，文字在 gear/orange.js，数字两边一起改。
   变招共用一套记号：read 给读条秒数，start 记下这一条读条，放出时看它读完没有（khMgDone），成功放出才扣进度。 */
const KH_MG={
  // 朱雀翎羽：几发瞬发炎爆攒一根凤羽（按阶位）、凤羽留几秒、焚天炎爆读几秒、是瞬发炎爆的几倍、三阶溅射几成、朱雀跟几秒、每秒啄焚天炎爆的几成
  need:[8,7,7],keep:[16,24,24],read:2,times:4,splash:.2,bird:8,peck:.01,
  // 玄冥寒髓：玄霜存几层留几秒、连放每发多几成最多叠几次、几发冰刺亮一根（三阶凛冬期间几发）、读几秒、是普通冰刺的几倍、长、半宽、副目标几成
  cap:5,hold:15,chain:.1,links:4,lances:15,winter:9,spikeRead:1.6,spike:8,len:640,wide:34,side:.4,
  // 刚亮起时基础自动先等几秒。冰面留几秒、最多几条、读条打几折、到时间炸开打巨型冰刺的几成。小鲲晚几秒、补几成
  wait:2,field:6,fields:2,slick:.9,crack:.25,echo:.4,kun:.2,
  // 时空行者护腕：落地后几秒（按阶位）、刚推摇杆先让几秒、放出后回几点法力、三阶第二次留几秒
  land:[3,5,5],grace:.4,back:12,again:6
};
const khMgDone=c=>!!c&&c.t>=c.dur;                                                    // 读完放出去的
const khMgFire=(g,u)=>khOrLegacyBot(g,u)?!!u.hot:!!khReady(g,'m_pyro',u);                     // 焰心瞬发在手
const khMgIce=(g,u)=>khOrReady(g,u)&&u.flags.khOrange==='mage1';
// 玄霜最多存几层、留几秒。凛冬期间取大的那个。
function khIceCap(g,u){
  const n=khMgIce(g,u)?KH_MG.cap:KH_ICE.cap;
  return khBurstKey(g,u)==='m_winter'?Math.max(KH_ICE.burst,n):n;
}
const khIceKeep=(g,u)=>khMgIce(g,u)?KH_MG.hold:8;
/* 直线穿透：从出手的位置沿锁定的方向走，走到谁打谁，每人一次。锁定的目标挪开一点也算打中。
   o.hit(敌人,是不是锁定的目标) 返回打了多少，记在 done 里。o.at 是晚一点再出发，出发时叫 o.go。 */
function khMgFly(g,u,s,t,o){
  const d=dist(u,t),on=d>1;
  const q={x:u.x,y:u.y,dx:on?(t.x-u.x)/d:dcos(u.face),dy:on?(t.y-u.y)/d:dsin(u.face),tid:t.id,d:0,
    v:Math.max(720,Math.min(d,KH_MG.len)/.33),done:{},...o};
  (s.fly||(s.fly=[])).push(q);
  return q;
}
function khMgFlyTick(g,s){
  if(!s.fly?.length)return;
  for(const q of s.fly){
    if(q.at>g.t)continue;
    if(q.go){q.go();q.go=null}
    q.d+=q.v*TICK;
    const end=q.d>=KH_MG.len;
    for(const e of g.units.slice()){
      if(q.done[e.id]!==undefined||!khOrFoe(e)||!e.combat)continue;
      const x=e.x-q.x,y=e.y-q.y,al=x*q.dx+y*q.dy,main=e.id===q.tid;
      if(main?al<=q.d||end:al>0&&al<=q.d&&al<KH_MG.len&&Math.abs(x*q.dy-y*q.dx)<e.r+KH_MG.wide){
        q.done[e.id]=0;q.done[e.id]=q.hit(e,main)||0;
      }
    }
    q.over=end;
  }
  s.fly=s.fly.filter(q=>!q.over);
}
/* ---------- 朱雀翎羽：攒瞬发炎爆换一发焚天炎爆 ---------- */
{
  const need=s=>KH_MG.need[s.tier-1];
  const plume=(g,s)=>s.until>g.t||!!s.big;      // 读到一半凤羽到时间也让它读完
  // 只有旧循环才把三发瞬发炎弹折算为一次进度。
  const counts=(g,u,id)=>id==='m_pyro'||id==='m_bolt'&&khBotStreak(g,u);
  khOrDefine('mage0',{
    tick(g,u,s){
      if(s.big&&u.cast!==s.big)s.big=null;      // 读条被打断，凤羽还在，到时间才散
      if(s.read&&u.cast!==s.read)s.read=null;
      if(plume(g,s)&&u.cds.m_pyro>0)u.cds.m_pyro=0;      // 焚天炎爆不看炎爆本体的冷却
      const b=s.bird;if(!b)return;
      const old=g.byId[b.tid],own=g.byId[u.target],t=khOrFoe(old)?old:khOrFoe(own)&&own.combat?own:null;
      if(t)b.tid=t.id;
      if(g.t>=b.next-1e-6){b.next+=1;if(t)khOrQueue(g,u,t,b.amt,{s})}
      if(g.t>=b.until-1e-6)s.bird=null;
    },
    cost(g,u,s,x,id){if(id==='m_pyro'&&plume(g,s)&&!khMgFire(g,u))return 0},
    read(g,u,s,id){if(id==='m_pyro'&&plume(g,s))return KH_MG.read},
    start(g,u,s,id,c){
      if(!counts(g,u,id))return;
      s.read=c;
      if(id==='m_pyro'&&plume(g,s)){s.big=c;c.sk={...c.sk,n:'焚天炎爆'}}
    },
    // 五人队友与玩家均有焰心的 25% 加成。
    before(g,u,s,id){if(id==='m_pyro'&&khMgDone(s.big))return KH_MG.times*(!khOrLegacyBot(g,u)||khV2Fire4(g,u)?KH_PYRO_PROC_DMG:1)},
    after(g,u,s,id){
      if(!counts(g,u,id))return;
      const c=s.read;s.read=null;
      if(!khMgDone(c)){
        s.n+=id==='m_pyro'?1:1/3;
        if(s.n>=need(s)-1e-6){s.n=0;s.until=g.t+KH_MG.keep[s.tier-1]}
        return;
      }
      if(s.big!==c)return;
      s.big=null;s.until=0;
      for(let i=g.proj.length-1;i>=0;i--){
        const p=g.proj[i];if(p.s!==u.id||p.khFrom!=='m_pyro')continue;
        p.khBoost={khPlume:1,info:{color:'#ffc04a'}};p.lsk=s.id;break;
      }
    },
    hit(g,u,s,t,v,crit,o){
      if(!o.khBoost?.khPlume)return;
      khOrPulse(g,u,t,'phoenix',v);
      if(s.tier<3)return;
      for(const e of khOrFoes(g,t.x,t.y,240,t).sort((a,b)=>dist(t,a)-dist(t,b)).slice(0,2))khOrQueue(g,u,e,v*KH_MG.splash,{s});
      s.bird={tid:t.id,until:g.t+KH_MG.bird,next:g.t+1,amt:v*KH_MG.peck};
    },
    // 有焰心先打瞬发，用完再站住读焚天炎爆
    want(g,u,s,t,foes,still){
      if(plume(g,s)&&!khMgFire(g,u)&&(still||khOrSkate(g,u,'m_pyro')))return castSk(g,u,'m_pyro')==='ok';
    },
    hud(g,u,s){
      const on=plume(g,s),n=need(s),left=Math.max(0,s.until-g.t),mine=on&&!khMgFire(g,u);
      return {label:'凤羽',value:s.big?'读条中':on?Math.ceil(left)+' 秒':s.n+'/'+n,fraction:on?1:s.n/n,steps:on?1:n,hue:'#ff9a55',t:on?left:0,
        tip:on?'炎爆已变成焚天炎爆，站住读完。':'再打 '+(n-s.n)+' 发瞬发炎爆，攒成一根凤羽。',
        hot:mine?['m_pyro']:[],swap:mine?{m_pyro:{n:'焚天炎爆'}}:null};
    }
  });
}
/* ---------- 玄冥寒髓：连放冰刺越来越疼，攒满换一根巨型冰刺 ---------- */
// 冰面到时间（或被第三条挤掉）就炸开，伤到还站在上面的敌人。没挨过那根冰刺的按副目标算
function khMgCrack(g,u,s,f){
  if(!f.q)return;
  const hit=[],main=f.q.done[f.q.tid]||0;let on=0;
  for(const e of g.units){
    if(!khOrFoe(e)||!e.combat)continue;
    const x=e.x-f.x,y=e.y-f.y,al=x*f.dx+y*f.dy;
    if(al>-e.r&&al<KH_MG.len+e.r&&Math.abs(x*f.dy-y*f.dx)<=45+e.r)hit.push([e,(f.q.done[e.id]||main*KH_MG.side)*KH_MG.crack]),on=on||al
  }
  khOrPulse(g,u,hit[0]?.[0]||null,'shatter',hit.length,{fx:f.x,fy:f.y,x:f.x+Math.max(40,on)*f.dx,y:f.y+Math.max(40,on)*f.dy});      // x、y 是冰面上挨打的那一点，出字用
  for(const [e,v] of hit)khOrQueue(g,u,e,v,{s})
}
function khMgOnIce(g,u,s){
  if(s.tier<2)return false;
  for(const f of s.list){
    if(f.until<=g.t)continue;
    const x=u.x-f.x,y=u.y-f.y,al=x*f.dx+y*f.dy;
    if(al>=-5&&al<=KH_MG.len&&Math.abs(x*f.dy-y*f.dx)<=45){s.edge=Math.min(g.t+.18,f.until);return true}
  }
  return s.edge>g.t;      // 擦到边上不立刻断
}
{
  const need=(g,u,s)=>s.tier>2&&khBurstKey(g,u)==='m_winter'?KH_MG.winter:KH_MG.lances;
  const lit=(g,u,s)=>s.n>=need(g,u,s);
  function spike(g,u,s,t){
    engage(g,t,u);
    if(u.flags.charge)addStk(u,'charge',t2charge(u),4);
    // 按普通冰刺算伤害和暴击。它不算放了一发冰刺，不给玄霜，也不触发套装。
    const amt=KH_MG.spike*190*(1+skb(u,'m_ice','dmg'));
    const q=khMgFly(g,u,s,t,{hit:(e,main)=>{
      const was=u.dmg,args=[g,u,e,main?amt:amt*KH_MG.side,{khFrom:'m_ice',khOr:1,khExtra:1}];
      if(g.led)ledRun(g,u,s.id,dealDmg,null,args,0);else dealDmg(...args);
      if(e.alive)addBuff(e,'chill',5);
      return u.dmg-was;
    }});
    khOrPulse(g,u,t,'spike',0,{fx:q.x,fy:q.y});
    if(s.tier<2)return;
    s.list.push({x:q.x,y:q.y,dx:q.dx,dy:q.dy,q,until:g.t+KH_MG.field});
    if(s.list.length>KH_MG.fields)khMgCrack(g,u,s,s.list.shift());
    if(s.tier<3)return;
    khMgFly(g,u,s,t,{v:q.v,at:g.t+KH_MG.echo-1e-6,
      go:()=>khOrPulse(g,u,null,'echo',1,{fx:q.x,fy:q.y,x:q.x+KH_MG.len*q.dx,y:q.y+KH_MG.len*q.dy}),
      hit:e=>khOrQueue(g,u,e,(q.done[e.id]||0)*KH_MG.kun,{s})});
  }
  khOrDefine('mage1',{
    tick(g,u,s){
      if(s.big&&u.cast!==s.big)s.big=null;
      s.litAt=lit(g,u,s)?s.litAt||g.t:0;
      khMgFlyTick(g,s);
      if(s.list[0]?.until<=g.t){
        const over=s.list.filter(f=>f.until<=g.t);s.list=s.list.filter(f=>f.until>g.t);
        for(const f of over)khMgCrack(g,u,s,f)
      }
    },
    // 刚亮起的两秒留给玩家自己按，等不到再由基础自动替他放
    basic(g,u,s,id){if(id==='m_bolt'&&lit(g,u,s)&&g.t-(s.litAt||g.t)<KH_MG.wait)return false},
    read(g,u,s,id){if(id==='m_bolt'&&lit(g,u,s))return KH_MG.spikeRead},
    start(g,u,s,id,c){if(id==='m_bolt'&&lit(g,u,s)){s.big=c;s.take=need(g,u,s);c.sk={...c.sk,n:'巨型冰刺'}}},
    release(g,u,s,id,t){
      if(id!=='m_bolt'||!khMgDone(s.big))return;
      s.big=null;s.n=Math.max(0,s.n-s.take);
      u.act='skill';u.actT=0;u.actId='m_ice';
      spike(g,u,s,t);
      return true;
    },
    ct(g,u,s,x){if(khMgOnIce(g,u,s))return x*KH_MG.slick},
    move(g,u,s){if(khMgOnIce(g,u,s))return true},
    before(g,u,s,id){if(id==='m_ice')return 1+KH_MG.chain*(s.run||0)},
    after(g,u,s,id){
      if(id==='m_ice'){
        s.run=Math.min(KH_MG.links,(s.run||0)+1);
        s.n=Math.min(KH_MG.lances*2-1,s.n+1);      // 亮了以后接着攒，最多差一发到第二根
      }else if(SK[id].gcd)s.run=0;
    },
    // 手里还有玄霜、正在连放就先打完，再读巨型冰刺
    want(g,u,s,t,foes,still){
      if(!lit(g,u,s)||s.run&&khReady(g,'m_ice',u)||!still&&!khOrSkate(g,u,'m_bolt'))return;
      return castSk(g,u,'m_bolt')==='ok';
    },
    hud(g,u,s){
      const n=need(g,u,s),on=lit(g,u,s);
      return {label:'寒髓',value:s.big?'读条中':on?'冰刺已亮':s.n+'/'+n,fraction:Math.min(1,s.n/n),steps:on?1:n,hue:'#8fd8ff',
        tip:on?'寒弹已变成巨型冰刺。':'再放 '+(n-s.n)+' 发冰刺，寒弹变成巨型冰刺。'+(s.run?'下一发冰刺多打 '+Math.round(s.run*KH_MG.chain*100)+'%。':''),
        hot:on?['m_bolt']:[],swap:on?{m_bolt:{n:'巨型冰刺'}}:null};
    }
  });
}
/* ---------- 九霄雷环：放电攒雷球，攒满了连环电就变成雷球，由玩家自己甩 ---------- */
// 几次放电攒满、主目标挨满层放电的几倍（都按阶位）、其他人几成、旧循环的雷球倍率、二阶起甩出后几发炎弹瞬发
const KH_BALL={need:[6,6,5],mul:[4.8,5.4,6],side:.4,mate:1.7,free:2};
const khBallLit=s=>s.n>=KH_BALL.need[s.tier-1];
const khBallOver=(g,u)=>!!khReady(g,'m_chain',u);      // 过载的连环电在手，先打它，雷球留着
khOrDefine('mage2',{
  tick(g,u,s){
    khMgFlyTick(g,s);
    // 雷球不看冷却：亮着的时候，连环电自己的冷却先替它记着，甩出去再还
    if(s.cdWas>0)s.cdWas-=TICK;
    if(khBallLit(s)&&u.cds.m_chain>0){s.cdWas=u.cds.m_chain;u.cds.m_chain=0}
  },
  before(g,u,s,id){
    s.shock=0;
    if(id==='m_bolt'&&s.now){s.now=0;s.free=Math.max(0,s.free-1)}
  },
  // 雷球甩出后的炎弹不读条。读条算成 0 就一定当场放出，扣次数在 before
  ct(g,u,s,x,id){if(id==='m_bolt'&&s.free>0){s.now=1;return 0}},
  cost(g,u,s,x,id){if(id==='m_chain'&&khBallLit(s)&&!khBallOver(g,u))return 0},
  // 一次放电会打中好几个，只算一次
  hit(g,u,s,t,v,crit,o,k){if(k==='m_discharge')s.shock=1},
  release(g,u,s,id,t,emp){
    if(id!=='m_chain'||emp||!khBallLit(s))return;
    s.n=0;s.shot=1;
    engage(g,t,u);u.act='skill';u.actT=0;u.actId=id;
    const amt=KH_BALL.mul[s.tier-1]*(khOrLegacyBot(g,u)?KH_BALL.mate:1)*T2K.discharge*t2charge(u);
    const q=khMgFly(g,u,s,t,{hit:(e,main)=>{
      const was=u.dmg,args=[g,u,e,main?amt:amt*KH_BALL.side,{khFrom:'m_chain',khOr:1,khExtra:1}];
      if(g.led)ledRun(g,u,s.id,dealDmg,null,args,0);else dealDmg(...args);
      return u.dmg-was;
    }});
    khOrPulse(g,u,t,'orb',0,{fx:q.x,fy:q.y});
    if(u.flags.charge)addStk(u,'charge',t2charge(u),u.flags.t_stormheart?8:4);
    if(s.tier>1)s.free=KH_BALL.free;
    return true;
  },
  after(g,u,s){
    if(s.shot){s.shot=0;u.cds.m_chain=Math.max(0,s.cdWas||0);s.cdWas=0}
    else if(s.shock){s.shock=0;s.n=Math.min(KH_BALL.need[s.tier-1],s.n+1)}
  },
  want(g,u,s,t,foes,still){
    if(khBallLit(s)&&!khBallOver(g,u)&&castSk(g,u,'m_chain')==='ok')return true;
    // 走着的时候，连环电在冷却就用瞬发炎弹
    if(!still&&s.free>0&&u.cds.m_chain>0)return castSk(g,u,'m_bolt')==='ok';
  },
  hud(g,u,s){
    const n=KH_BALL.need[s.tier-1],on=khBallLit(s),mine=on&&!khBallOver(g,u);
    return {label:'雷球',value:on?'已亮':s.n+'/'+n,fraction:s.n/n,steps:n,hue:'#c9a8ff',
      tip:(on?'连环电已变成雷球，走着也能甩。':'再放电 '+(n-s.n)+' 次，连环电变成雷球。')+(s.free>0?'接下来 '+s.free+' 发炎弹瞬发。':''),
      hot:mine?['m_chain']:s.free>0?['m_bolt']:[],swap:mine?{m_chain:{n:'雷球'}}:null};
  }
});
/* ---------- 时空行者护腕：瞬步不断读条，落地后一次读条可以边走边放 ---------- */
function khMgDodge(g,u){
  const party=khPveParty(g)&&khProcActor(g,u);
  return (party&&(u.flags?.khOrange==='mage1'||u.flags?.khOrCom==='mage')||
    khOrLegacyBot(g,u)&&u.flags?.khOrCom==='mage')&&
    (u.mx||u.my)&&!hasBuff(u,'root')&&khOrSkate(g,u,u.cast.id);
}
{
  const open=(g,s)=>s.left>0&&s.until>g.t;
  // 这一条读条现在能走：归这次瞬步的，或者刚推摇杆那一小会儿
  const kept=(g,u,s)=>!!u.cast&&(s.cast===u.cast||s.pushed===u.cast&&g.t<s.hold-1e-6);
  khOrDefine('mageC',{
    tick(g,u,s){
      if(s.cast&&u.cast!==s.cast)s.cast=null;
      if(s.left&&!s.cast&&!open(g,s))s.left=0;
    },
    start(g,u,s,id,c){if(open(g,s)){s.cast=c;s.used=0}},
    // 全自动用瞬步保护读条，保持已选定的避险路线。手动瞬步仍按摇杆方向移动。
    release(g,u,s,id){if(id==='m_blink'&&s.guard)return true},
    after(g,u,s,id){
      if(id==='m_blink'){
        s.left=1;s.more=s.tier>2;s.until=g.t+KH_MG.land[s.tier-1];s.cast=u.cast;s.used=0;
        if(u.cast)khOrPulse(g,u,u,'haste',1);
        return;
      }
      const c=s.cast;
      if(!khMgDone(c)||c.id!==id)return;
      s.cast=null;
      // 站着读完不算用掉。自动补的基础技后面排着手按的读条，就让给手按的。
      if(!s.used||c.khBasic&&SK[u.queue?.id]?.cast>0)return;
      s.used=0;
      if(s.tier>1)gainRes(u,KH_MG.back);
      if(s.more){s.more=false;s.until=g.t+KH_MG.again}else s.left=0;
    },
    move(g,u,s,id){
      const c=u.cast,push=u.mx||u.my;
      if(!c){
        // 凤羽在手，走着读的这一次留给焚天炎爆，不让自动炎弹先用掉
        if(open(g,s)&&(id||!(u.khOr?.key==='mage0'&&u.khOr.until>g.t)))return true;
        return;
      }
      if(s.cast===c){if(push)s.used=1;return true}
      if(khOrLegacyBot(g,u)||khPartyAuto(g,u)){
        // 正在移动且这一条确实要被打断才交瞬步。冰面能保住的读条不重复付费。
        if(s.guard||!push||id!==c.id||hasBuff(u,'root')||/^(arena|bg|pvp)$/i.test(g.mode)||
           c.sk.tg==='enemy'&&!khOrFoe(g.byId[c.tid])||
           khMgIce(g,u)&&khMgOnIce(g,u,khOrState(u))||u.res<c.cost+khSkillCost(g,u,'m_blink'))return;
        s.guard=true;
        try{
          if(castSk(g,u,'m_blink')==='ok'){s.used=1;return true}
        }finally{s.guard=false}
        return;
      }
      // 手机上要先推摇杆定方向才能瞬步。瞬步好了，刚推的一小会儿先不打断，每条读条只让一次。
      if(push&&s.pushed!==c&&!(u.cds.m_blink>0)&&u.sk.includes('m_blink')){s.pushed=c;s.hold=g.t+KH_MG.grace}
      if(kept(g,u,s))return true;
    },
    // 闪远了，正在读的这一条也能放完
    range(g,u,s,x,id){if(u.cast?.id===id&&kept(g,u,s))return x+400},
    hud(g,u,s){
      const on=s.cast&&s.cast===u.cast;
      if(!on&&!open(g,s))return khOrIdle(g,u,'m_blink','瞬步','#9fb6ff');
      const w=s.more||s.tier<3?KH_MG.land[s.tier-1]:KH_MG.again,left=Math.max(0,s.until-g.t);
      return {label:'时空',value:on?'可以走':Math.ceil(left)+' 秒',fraction:on?1:Math.min(1,left/w),steps:1,hue:'#9fb6ff',t:left,
        tip:on?'这一条读条可以边走边放完。':'下一条读条可以边走边放。'};
    }
  });
}
