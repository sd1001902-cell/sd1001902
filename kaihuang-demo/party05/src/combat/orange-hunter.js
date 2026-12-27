/* 猎人的三件核心橙装和一件通用橙装。方法表的说明在 combat/orange.js 开头。
   鹰羽臂鞲：瞄射打中主目标，鹰眼贯日就早几秒好，爆发里瞄射更疼。二阶的穿云箭给下一发瞄射攒力。
   兽王项圈：速射命中攒兽鸣，人和契兽一起变强。二阶在兽群奔袭里扑咬不耗专注。
   蛇母毒囊：逐风游击好得快、开得久。二阶的爆裂陷阱留下蛇瞳，三阶炸中主目标回专注。
   追风猎氅：放完速射再按一次速射，射出一支折返箭。
   数组按一阶、二阶、三阶排。文字在 gear/orange.js，改数两边一起改。 */
const KH_OR_HUN={
  focus:[2,2,3],aim:.12,plume:.1,plumes:5,               // 贯日提前几秒，爆发里瞄射加几成，连羽每层几成、最多几层
  roar:[.035,.035,.04],roars:4,roarT:8,                  // 兽鸣每层几成、最多几层、留几秒
  gale:.5,more:6,eye:.05,eyeT:8,trap:3,                  // 游击冷却倍数、多几秒，蛇瞳加多少暴击、留几秒，陷阱回几点专注
  back:[.7,.7,.9],from:.2,to:1.8,roll:2,rest:8,refund:5  // 折返箭是速射的几成，窗口从几秒到几秒，翻滚后留几秒，间隔几秒，回几点专注
};
const khHunSec=t=>Math.ceil(t-1e-6)+'秒';
const khHunBurst=(g,u,id)=>khBurstKey(g,u)===id?khBurstLeft(g,u):0;
const khHunFight=(g,u)=>{const t=g.byId[u.target];return khOrFoe(t)&&!!t.combat};
// 状态条上爆发的一行：生效剩几秒、冷却剩几秒、就绪。hot 是生效时要亮的键，好了就亮爆发键
function khHunDial(g,u,id,name,dur,cd,hot){
  const left=khHunBurst(g,u,id),wait=Math.max(0,u.cds[id]||0);
  return left?{label:'爆发',value:khHunSec(left),fraction:Math.min(1,left/dur),steps:1,t:left,hot}:
    {label:name,value:wait?khHunSec(wait):'就绪',fraction:wait?Math.max(0,1-wait/cd):1,steps:1,t:wait,hot:!wait&&khHunFight(g,u)?[id]:[]}
}
/* —— 精准 · 鹰羽臂鞲。穿杨是直接伤害，只有主目标那一下带 khFrom，和瞄射的箭一样算一次。 —— */
khOrDefine('hunter0',{
  before(g,u,s,id){
    if(id!=='h_aim'||!s.n)return;
    const k=1+KH_OR_HUN.plume*s.n;s.n=0;return k
  },
  mul(g,u,s,x,t,o,k){
    if(k==='h_aim'&&!o.khPeriodic&&khHunBurst(g,u,'h_focus'))return x*(1+KH_OR_HUN.aim)
  },
  hit(g,u,s,t,v,crit,o,k){
    if(o.khPeriodic||o.khPoison)return;
    if(o.khFrom==='h_aim'){
      if(u.cds.h_focus>0)u.cds.h_focus=Math.max(0,u.cds.h_focus-KH_OR_HUN.focus[s.tier-1])
    }else if(s.tier>1&&k==='h_pierce')s.n=Math.min(KH_OR_HUN.plumes,s.n+1)
  },
  hud(g,u,s){
    const hue='#9fd8ff',add=Math.round(s.n*KH_OR_HUN.plume*100);
    if(s.n)return {label:'连羽',value:'+'+add+'%',fraction:s.n/KH_OR_HUN.plumes,steps:KH_OR_HUN.plumes,tip:'下一发瞄射伤害提高 '+add+'%。',hue,hot:['h_aim']};
    return {...khHunDial(g,u,'h_focus','贯日',SK.h_focus.dur,SK.h_focus.cd,['h_aim']),hue}
  }
});
/* —— 驭兽 · 兽王项圈。一次速射射出几支箭都只叠一层。再叠会把时间续满，叠满那一下报一次画面。 —— */
const khHunRoar=(g,s)=>s.until>g.t?s.n:0;
khOrDefine('hunter1',{
  before(g,u,s,id){if(id==='h_quick')s.first=g.nid},
  after(g,u,s,id){
    if(id!=='h_quick')return;
    const shot={};      // 同一次出手的箭共用一张条子
    for(let i=g.proj.length-1;i>=0&&g.proj[i].id>=s.first;i--)if(g.proj[i].s===u.id)g.proj[i].khOrShot=shot
  },
  mul(g,u,s,x){
    const n=khHunRoar(g,s);if(n)return x*(1+n*KH_OR_HUN.roar[s.tier-1])
  },
  hit(g,u,s,t,v,crit,o,k){
    if(k!=='h_quick'||o.khPeriodic||o.khPoison)return;
    const shot=u.t2p?.khOrShot;
    if(shot){if(shot.hit)return;shot.hit=1}
    const n=khHunRoar(g,s);
    s.n=Math.min(KH_OR_HUN.roars,n+1);s.until=g.t+KH_OR_HUN.roarT;
    if(s.n===KH_OR_HUN.roars&&n<s.n)khOrPulse(g,u,u,'howl',s.n)
  },
  cost(g,u,s,x,id){if(s.tier>1&&id==='h_bite'&&khHunBurst(g,u,'h_pack'))return 0},
  hud(g,u,s){
    const n=khHunRoar(g,s),left=n?s.until-g.t:0,on=khHunFight(g,u),hot=[];
    if(on&&(n<KH_OR_HUN.roars||left<3)&&!(u.cds.h_quick>0))hot.push('h_quick');
    if(on&&s.tier>1&&khHunBurst(g,u,'h_pack')&&!(u.cds.h_bite>0))hot.push('h_bite');
    return {label:'兽鸣',value:n?khHunSec(left):'0/'+KH_OR_HUN.roars,fraction:n/KH_OR_HUN.roars,steps:KH_OR_HUN.roars,t:left,
      tip:n?'兽鸣 '+n+' 层，你和契兽的伤害提高 '+ +(n*KH_OR_HUN.roar[s.tier-1]*100).toFixed(1)+'%。':'',hue:'#ffb040',hot}
  }
});
/* —— 游猎 · 蛇母毒囊。蛇瞳记在主人自己的进度里，按目标编号分开。 —— */
khOrDefine('hunter2',{
  cd(g,u,s,x,id){if(id==='h_gale')return x*KH_OR_HUN.gale},
  dur(g,u,s,x,id){if(id==='h_gale')return x+KH_OR_HUN.more},
  crit(g,u,s,x,t){if(s.eyes?.[t.id]>g.t)return x+KH_OR_HUN.eye},
  hit(g,u,s,t,v,crit,o){
    const trap=o.khSkill==='h_bomb'&&o.khV2Trap;if(!trap)return;
    if(s.tier>1)(s.eyes||(s.eyes={}))[t.id]=g.t+KH_OR_HUN.eyeT;
    if(s.tier>2&&trap.tid===t.id)gainRes(u,KH_OR_HUN.trap)
  },
  // 五人队友与玩家一起走猎人循环，只给旧循环补移动施法。
  want(g,u,s,t,foes,still){
    if(!khOrLegacyBot(g,u)||still||!khHunBurst(g,u,'h_gale'))return;
    for(const id of ['h_bomb','h_locust',...u.steady?['h_aim','h_quick']:['h_quick','h_aim']])
      if(u.sk.includes(id)&&castSk(g,u,id)==='ok')return true
  },
  tick(g,u,s){
    // 过了原来的时长、开始多出来的那一段时报一次画面
    const a=khBurstState(g,u),left=khHunBurst(g,u,'h_gale');
    if(left&&left<=KH_OR_HUN.more&&s.gale!==a){s.gale=a;khOrPulse(g,u,u,'gale',KH_OR_HUN.more)}
    if(s.eyes)for(const id in s.eyes)if(!(s.eyes[id]>g.t))delete s.eyes[id]
  },
  hud(g,u,s){
    const eye=s.tier>1?Math.max(0,(s.eyes?.[u.target]||0)-g.t):0,
      h=khHunDial(g,u,'h_gale','游击',SK.h_gale.dur+KH_OR_HUN.more,SK.h_gale.cd*KH_OR_HUN.gale,['h_quick']);
    if(s.tier>1&&eye<1.5&&!(u.cds.h_bomb>0)&&khHunFight(g,u))h.hot=[...h.hot,'h_bomb'];
    return {...h,tip:eye?'蛇瞳盯着目标，还剩 '+Math.ceil(eye)+' 秒。':'',hue:'#b0e060'}
  }
});
/* —— 通用 · 追风猎氅。玩家放出速射就留下一次机会，窗口内手按速射由这里接走，不碰公共冷却、专注和正在读的条。
   全自动替玩家补这一箭，基础自动和手动不替。电脑队友只补自己的箭。 —— */
const khHunBackOn=(g,s)=>s.until>=g.t-1e-6&&g.t>=s.at+KH_OR_HUN.from-1e-6&&!(s.rest>g.t+1e-6);
// 折返箭找原来的目标。二阶起，原目标倒下或打不到时改找射程内最近的交战敌人
function khHunBackAim(g,u,s){
  const was=g.byId[s.tid];
  if(khOrFoe(was)&&(was.combat||!was.arena))return was;
  if(s.tier<2)return null;
  let best=null,far=SK.h_quick.range;
  for(const e of g.units){
    if(!e.combat||!khOrFoe(e))continue;
    const d=dist(u,e)-e.r;if(d<=far){far=d;best=e}
  }
  return best
}
// 一发不暴击的普通速射（170 是 skills.js 里速射的数）打在这个目标身上是多少。主修、爆发、套装的常驻加成和目标的减伤都算进去
function khHunQuick(g,u,t){
  let d=170*(1+skb(u,'h_quick','dmg'))*u.pow*(1-(t.armor||0))*
    heroMul(g,u,t,{khV2Base:true,khFrom:'h_quick',khSkill:'h_quick',phys:1})*(1+(g.pb.w_shout>0?.05:0)+(g.pb.h_horn>0?.02:0));
  if(t.kind==='boss')d*=(t.guardK>0?t.guardK:1)*(t.vulnT>0?t.vulnK:1);
  if(t.m7k>0)d*=t.m7k;
  if(t.m6fl)d*=m6FlankK(t,u);
  if(g.ks)d*=ksFoeK(g,u,t,{});
  return hasBuff(t,'wall')?d*.5:d
}
function khHunBack(g,u,s){
  if(!khHunBackOn(g,s)||u.stun>0||u.dash||u.kb||u.swal>0)return false;
  const t=khHunBackAim(g,u,s);if(!t)return false;
  const amt=khHunQuick(g,u,t)*KH_OR_HUN.back[s.tier-1],was=u.dmg;
  s.until=-1;s.rest=g.t+KH_OR_HUN.rest;
  if(!u.cast){u.act='shoot';u.actT=0;if(!u.mx&&!u.my)u.face=datan2(t.y-u.y,t.x-u.x)}
  khOrPulse(g,u,t,'return',Math.round(amt),{fx:u.x,fy:u.y});
  khOrQueue(g,u,t,amt,{s});khOrFlush(g);
  if(s.tier>1&&u.dmg>was)gainRes(u,KH_OR_HUN.refund);
  return true
}
khOrDefine('hunterC',{
  use(g,u,s,id,loud){if(loud&&id==='h_quick'&&khHunBack(g,u,s))return 'ok'},
  after(g,u,s,id,tg){
    if(id==='h_quick'&&tg){s.at=g.t;s.until=g.t+KH_OR_HUN.to;s.tid=tg.id}
    else if(id==='h_roll'&&s.tier>2&&s.until>=g.t-1e-6)s.until=g.t+KH_OR_HUN.roll
  },
  tick(g,u,s){
    if(u===g.player ? g.auto&&!g.manual : u.kind==='bot'&&u.team===0&&!/^(arena|bg|pvp)$/i.test(g.mode))khHunBack(g,u,s)
  },
  hud(g,u,s){
    const rest=Math.max(0,(s.rest||0)-g.t),hue='#a8d8c0';
    if(khHunBackOn(g,s)&&khHunBackAim(g,u,s)){
      const left=Math.max(0,s.until-g.t);
      return {label:'折返',value:left.toFixed(1)+'秒',fraction:Math.min(1,left/KH_OR_HUN.to),steps:1,t:left,tip:'再按一次速射，射出折返箭。',hue,
        hot:['h_quick'],swap:{h_quick:{n:'折返箭'}}}
    }
    return {label:'折返',value:rest?khHunSec(rest):'就绪',fraction:rest?1-rest/KH_OR_HUN.rest:1,steps:1,t:rest,tip:'',hue}
  }
});
