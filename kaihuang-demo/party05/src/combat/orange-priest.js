/* 牧师的三件核心橙装和一件通用橙装。方法表的说明在 combat/orange.js 开头。
   数值按 [一阶, 二阶, 三阶] 排，改数时同步改 gear/orange.js 里的文字。 */
const KH_PRI={
  spirit:{sec:10,need:[1,1,.6],rise:[.4,.4,.6],hot:4},      // 灵体几秒；要攒自己的几条命；站起来带几成；二阶抚慰多几秒
  atone:{sec:15,back:[.4,.4,.6],bell:2,safe:.55,mana:.6},      // 标记几秒；回这一击的几成；二阶每次庇护让金钟早几秒；安全血线和预留法力比例
  lamp:{cap:2,burn:2,back:[20,20,17],step:.02,max:10,left:3},      // 存几次；烧出双灼剩余伤害的几倍；几秒回一次；二阶每跳加多少、最多几层；自动出招要求双灼至少还剩几秒
  calm:{need:5,sec:[15,20,20],res:10}      // 读完几次条得一次静心；留几秒；二阶用掉时回的法力
};
// 自动出招：把技能放给指定的队友，不改玩家自己选的人
function khPriCast(g,u,id,t){
  if(!u.sk.includes(id)||u.cds[id]>0)return false;
  const was=u.ftarget;if(t)u.ftarget=t.id;
  const r=castSk(g,u,id);u.ftarget=was;
  return r==='ok'
}

/* 祈愈·青莲坠：倒下时先化成灵体，把自己的命攒回来。直接判死的（团灭机制、狂暴超时）不走 dealDmg，不会触发。
   s.until 灵体到几时，s.sum 期间奶出去的有效治疗，s.used 这场战斗用过了，s.by 谁打倒的。 */
const khSpirit=(g,s)=>s.until>g.t;
// 攒了几成：奶出去的治疗和自己的生命条，哪个多算哪个。奶自己、被队友奶上来都算
const khSpiritGot=(u,s)=>clamp(Math.max(s.sum,u.hp)/(u.hpMax*KH_PRI.spirit.need[s.tier-1]),0,1);
const khPriWar=g=>g.units.some(e=>e.team===1&&e.alive&&e.combat);
// 首领先找别人打，只剩他一个时才留着
function khSpiritFade(g,u){
  const other=g.party.some(p=>p!==u&&p.alive);
  for(const e of g.units)if(e.team===1&&e.threat){
    if(e.threat[u.id]>0)e.threat[u.id]=0;
    if(other&&e.target===u.id)e.target=0
  }
}
khOrDefine('priest0',{
  lethal(g,u,s,src){
    if(khSpirit(g,s)){u.hp=1;return true}
    if(s.used)return;
    s.used=1;s.until=g.t+KH_PRI.spirit.sec;s.sum=0;s.by=src?.id||0;s.res=u.res;
    u.hp=1;u.stun=0;rmBuff(u,'root');
    if(u.cast)u.cast.cost=0;
    khSpiritFade(g,u);
    khOrPulse(g,u,u,'spirit',KH_PRI.spirit.sec);
    return true
  },
  taken(g,u,s){if(khSpirit(g,s))return 0},
  cost(g,u,s){if(khSpirit(g,s))return 0},
  heal(g,u,s,t,v){if(khSpirit(g,s))s.sum+=v},
  after(g,u,s,id,t){      // 二阶：抚慰多几秒，群愈顺手挂上的那一层也算
    if(s.tier<2||id!=='p_hot'&&id!=='p_prayer')return;
    const full=8+skb(u,'p_hot','dur');      // 时间正好是整份的，才是这一下刚挂上的
    for(const p of id==='p_hot'?[t]:g.party){
      const b=p?.alive&&hasBuff(p,'hot',u.id);
      if(b&&!b.khRain&&b.t===full)b.t+=KH_PRI.spirit.hot
    }
  },
  tick(g,u,s){
    const war=khPriWar(g);
    if(!s.until){if(s.used&&!war)s.used=0;return}
    const c=KH_PRI.spirit,i=s.tier-1;
    if(!war||!khSpirit(g,s)&&khSpiritGot(u,s)>=1){      // 灵体散去时攒够了，或者仗先打完了
      s.until=0;u.hp=Math.max(u.hp,Math.round(u.hpMax*c.rise[i]));
      khOrPulse(g,u,u,'rise',Math.round(c.rise[i]*100));return
    }
    if(!khSpirit(g,s)){s.until=0;kill(g,u,g.byId[s.by]||null);return}
    s.res=u.res=Math.max(u.res,s.res);
    khSpiritFade(g,u)
  },
  want(g,u,s,tg,foes,still){
    if(!khSpirit(g,s))return;
    let low=null,hurt=0;
    for(const p of g.party)if(p.alive&&dist(u,p)<=HEAL_RANGE&&p.hp<p.hpMax*.9){
      hurt++;if(p!==u&&(!low||p.hp/p.hpMax<low.hp/low.hpMax))low=p
    }
    const t=low||u;
    return khPriCast(g,u,'p_bloom')||hurt>1&&khPriCast(g,u,'p_prayer')||still&&khPriCast(g,u,'p_mend',t)||
      !hasBuff(t,'hot')&&khPriCast(g,u,'p_hot',t)||undefined
  },
  hud(g,u,s){
    const c=KH_PRI.spirit,i=s.tier-1,left=s.until-g.t;
    if(!(left>0))return {label:'青莲',value:s.used?'已用':'就绪',fraction:s.used?0:1,steps:1,hue:'#7fe0b0',tip:s.used?'这场战斗已经用过，打完才恢复。':''};
    const k=khSpiritGot(u,s);
    return {label:'灵体',value:Math.ceil(left)+'秒',fraction:k,steps:5,t:left,hue:'#8ff0cc',hot:['p_mend','p_prayer','p_hot','p_bloom'].filter(id=>u.sk.includes(id)),
      tip:(k<1?'已攒 '+Math.floor(k*100)+'%，攒满了，':'已经攒够，')+'灵体散去时至少带 '+Math.round(c.rise[i]*100)+'% 生命站起来。'}
  }
});

/* 护佑·金钟残片：套过庇护的队友留标记，圣击打中敌人时一起回血。s.marks 是队友编号到标记到期的时刻。 */
const khAtoneOn=(g,s,p)=>p.alive&&s.marks?.[p.id]>g.t;
khOrDefine('priest1',{
  before(g,u,s,id){if(id==='p_ward')s.was=g.party.map(p=>p.shU===u.id&&p.shK===id?p.shieldT:0)},
  after(g,u,s,id,t){
    if(id!=='p_ward')return;
    // 普护一次套全队，双重庇护多套一个，这一下新挂上庇护的都记
    const m=s.marks||(s.marks={}),until=g.t+KH_PRI.atone.sec;
    g.party.forEach((p,i)=>{if(p.alive&&(p===t||p.shU===u.id&&p.shK===id&&p.shield>0&&p.shieldT>(s.was?.[i]||0)))m[p.id]=until});
    if(s.tier>1&&u.cds.p_bell>0)u.cds.p_bell=Math.max(0,u.cds.p_bell-KH_PRI.atone.bell)
  },
  hit(g,u,s,t,v,crit,o,k){
    if(k!=='p_smite'||o.khPeriodic)return;
    let fx=u===g.player?7:3;      // 画面最多连这么多条线，血照样都回
    for(const p of g.party)if(khAtoneOn(g,s,p)){
      const got=khOrHealTo(g,u,p,v*KH_PRI.atone.back[s.tier-1],s);
      if(got>0&&fx-->0)khOrPulse(g,u,p,'atone',got,{fx:t.x,fy:t.y,from:t.id})
    }
  },
  want(g,u,s,tg,foes,still){
    if(roleOf(u)!=='heal')return;
    let low=1,bare=null,n=0,wounded=0;
    for(const p of g.party)if(p.alive&&dist(u,p)<=HEAL_RANGE){
      const h=p.hp/p.hpMax;low=Math.min(low,h);if(h<.8)wounded++;
      if(khAtoneOn(g,s,p))n+=h<1;
      else if((!(p.shield>0)||p.shK==='p_prayer')&&h<.95&&(!bare||h<bare.hp/bare.hpMax))bare=p
    }
    // 通常先群疗、救急或省蓝。英雄蚩尤的大雾会频繁打断读条，跟车的护佑队友先用瞬发庇护。
    const urgent=wounded>=3||low<KH_PRI.atone.safe||u.res<u.resMax*KH_PRI.atone.mana||
       u.sk.includes('p_purify')&&!(u.cds.p_purify>0)&&g.party.some(p=>p.alive&&hasBuff(p,'dot'));
    const escort=g.heroic&&g.m7?.fog&&u.kind==='bot'&&u!==g.player;
    if(bare&&(!urgent||escort)&&khPriCast(g,u,'p_ward',bare))return true;
    if(urgent||!n||!still)return;
    return khPriCast(g,u,'p_smite')||undefined
  },
  hud(g,u,s){
    let n=0,left=0;
    for(const p of g.party)if(khAtoneOn(g,s,p)){n++;left=Math.max(left,s.marks[p.id]-g.t)}
    return {label:'钟声',value:n?n+'人':'无',fraction:left/KH_PRI.atone.sec,steps:5,hue:'#ffd766',hot:n?['p_smite']:[],
      tip:n?n+' 名队友带着标记，圣击打中敌人时一起回血。':'先给队友套庇护，再用圣击打敌人。'}
  }
});

/* 咒·魂灯：焚魄存两次，引爆后双灼照烧。
   s.n 存着几次，s.back 离回下一次还有几秒，s.sum 二阶的层数，s.list 引爆前记下的双灼。一次都不剩时以技能冷却为准，套装缩短的冷却照样算数。 */
function khLampStock(u,s){
  if(s.lit)return;
  s.lit=1;s.back=Math.max(0,u.cds.p_soulburn||0);s.n=s.back>0?0:KH_PRI.lamp.cap
}
// 引爆会把双灼抽空，这里把剩余时间还回去。伤害结算前就还，目标当场倒下也能转移余火
function khLampKeep(s){
  for(const [b,t,acc] of s.list){b.t=Math.max(b.t,t);b.acc=Math.max(b.acc||0,acc)}
  s.list.length=0
}
const khLampDots=(u,t)=>t?['sear','drain'].map(k=>hasBuff(t,k,u.id)).filter(b=>b?.t>0):[];
function khLampReady(u,s,t){
  khLampStock(u,s);
  const d=khLampDots(u,t);
  return s.n>0&&d.length===2&&d.every(b=>b.t>KH_PRI.lamp.left)
}
khOrDefine('priest2',{
  tick(g,u,s){
    khLampStock(u,s);
    const c=KH_PRI.lamp;
    if(s.n>=c.cap)return;
    if(s.n)s.back-=TICK;else s.back=u.cds.p_soulburn||0;
    if(s.back>1e-7)return;
    s.n++;u.cds.p_soulburn=0;s.back=s.n<c.cap?c.back[s.tier-1]:0
  },
  cd(g,u,s,x,id){
    if(id!=='p_soulburn')return;
    khLampStock(u,s);
    return s.n>1?0:s.back||KH_PRI.lamp.back[s.tier-1]
  },
  before(g,u,s,id,t){
    if(id!=='p_soulburn')return;
    khLampStock(u,s);
    const c=KH_PRI.lamp,d=khLampDots(u,t),tot=d.reduce((v,b)=>v+b.dps*b.t,0),flat=200*(1+skb(u,id,'dmg'))*u.pow;
    s.back||=c.back[s.tier-1];s.n=Math.max(0,s.n-1);
    s.list=d.map(b=>[b,b.t,b.acc||0]);
    const k=(tot*c.burn+flat)/(tot*T2K.soulburn+flat)*(1+c.step*s.sum);s.sum=0;
    return k
  },
  mul(g,u,s,x,t,o,k){if(k==='p_soulburn')khLampKeep(s)},
  after(g,u,s,id,t){
    if(id!=='p_soulburn')return;
    khLampKeep(s);khOrPulse(g,u,t,'lamp',s.n)
  },
  hit(g,u,s,t,v,crit,o){
    if(s.tier>1&&['sear','drain','khEmber'].includes(o.khPeriodic))s.sum=Math.min(KH_PRI.lamp.max,s.sum+1)
  },
  // 双灼都新鲜才引爆。玩家自己预按的不拦
  skip(g,u,s,id){if(id==='p_soulburn'&&u.queue?.id!==id&&!khLampReady(u,s,g.byId[u.target]))return true},
  want(g,u,s,tg){
    if(!khLampReady(u,s,tg))return;
    const r=castSk(g,u,'p_soulburn');
    if(r==='ok')return true;
    if(r!=='res'||u.hp<u.hpMax*.5||g.party.some(p=>p.alive&&p.hp<p.hpMax*.35))return;
    // 只差一点法力：双灼还够烧就等一等，不拿圣击把自己放空
    const wait=(khSkillCost(g,u,'p_soulburn')-u.res)/Math.max(1,u.resRegen);
    if(khLampDots(u,tg).every(b=>b.t-wait>KH_PRI.lamp.left))return true
  },
  hud(g,u,s){
    khLampStock(u,s);
    const c=KH_PRI.lamp,add=Math.round(c.step*s.sum*100);
    return {label:'焚魄',value:s.n+'/'+c.cap,fraction:(s.n+(s.n<c.cap?clamp(1-s.back/c.back[s.tier-1],0,1):0))/c.cap,steps:c.cap,hue:'#c090ff',
      hot:khLampReady(u,s,g.byId[u.target])?['p_soulburn']:[],
      tip:(s.n<c.cap?'再过 '+Math.ceil(s.back)+' 秒回一次。':'')+(add?'下一次焚魄伤害提高 '+add+'%。':'')}
  }
});

/* 通用·白泽祷腕：读完几次条换一次瞬发。s.n 读了几次，s.until 静心留到几时，s.cast 正在读的那一发，s.more 三阶下一次多算几次。 */
// 这一招现在要不要读条。本来就瞬发的（燎魂、春意攒满、主修强化）不动静心
function khCalmRead(g,u,id){
  let c=SK[id]&&!SK[id].burst?skv(u,id,'cast'):0;
  if(c>0&&u.t2)c=tal2Cast(g,u,id,c);
  if(c>0&&khSuOn(g,u))c=khSuCast(g,u,id,c);
  return c>0&&!(u===g.player&&khReady(g,id))
}
khOrDefine('priestC',{
  tick(g,u,s){s.cast=u.cast;if(s.until&&s.until<=g.t)s.until=0},
  // 自动基础技不问这里，所以不会吃掉静心
  use(g,u,s,id,loud){
    if(!(s.until>g.t)||!khCalmRead(g,u,id))return;
    // 全自动的咒系站着时先留着，走动再用。一阶不回蓝，站着多打的圣击会抢掉灼魂和焚魄的法力
    if(!loud&&u.queue?.id!==id&&s.tier<2&&roleOf(u)==='dps'&&!u.mx&&!u.my)return;
    s.id=id;s.ask=g.tick;
    // 手动按下时，自动基础技正在读的那一发让位
    const c=u.cast;
    if(loud&&c?.khBasic&&!(u.gcd>0)&&c.dur-c.t>KH_LET_FINISH&&u.res>=khSkillCost(g,u,id))cancelCast(g,u)
  },
  ct(g,u,s,x,id){if(s.until>g.t&&s.id===id&&s.ask===g.tick){s.free=g.tick;return 0}},
  before(g,u,s,id){
    const c=KH_PRI.calm,i=s.tier-1;
    if(s.free===g.tick&&s.id===id){      // 真的放出来才用掉
      s.free=s.ask=s.until=0;s.more=s.tier>2?1:0;
      if(s.tier>1)gainRes(u,c.res);
      return
    }
    const q=s.cast,read=!u.cast&&(u.act==='cast'&&u.actId===id||q?.id===id&&q.t>=q.dur);
    if(!read||s.until>g.t)return;
    s.cast=null;s.n+=1+(s.more||0);s.more=0;
    if(s.n<c.need)return;
    s.n=0;s.until=g.t+c.sec[i];khOrPulse(g,u,u,'calm',c.sec[i])
  },
  want(g,u,s,tg,foes,still){      // 走着的时候拿静心补一发
    if(still||!(s.until>g.t))return;
    if(roleOf(u)!=='heal')return castSk(g,u,'p_smite')==='ok'||undefined;
    const t=khHolyLow(g,u);
    if(t&&t.hp<t.hpMax*.85)return khPriCast(g,u,'p_mend',t)||undefined
  },
  hud(g,u,s){
    const c=KH_PRI.calm,left=s.until-g.t;
    if(left>0)return {label:'静心',value:Math.ceil(left)+'秒',fraction:left/c.sec[s.tier-1],steps:5,t:left,hue:'#c0f0e0',
      hot:u.sk.filter(id=>id&&khCalmRead(g,u,id)&&(roleOf(u)==='heal'||id==='p_smite'||id==='p_prayer'&&u.flags.t_hexflame)),tip:'下一个读条技能瞬发。'};
    return {label:'静心',value:s.n+'/'+c.need,fraction:s.n/c.need,steps:c.need,hue:'#a8c8bc',tip:'再读完 '+Math.max(1,c.need-s.n-(s.more||0))+' 次条得到静心。'}
  }
});
