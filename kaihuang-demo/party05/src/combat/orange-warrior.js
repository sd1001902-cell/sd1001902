/* 战士的三件核心橙装和一件通用橙装。方法表的说明在 combat/orange.js 开头。
   数字集中写在 KH_OR_WAR，和 gear/orange.js 的文字一一对应，按阶位取的写成 [一阶, 二阶, 三阶]。
   s.now 是正在放的技能，s.aim 是它的主目标，s.done 记这次出手结过账没有：盾击震一圈、断岳横扫，打中几个都只算一次。
   「直接命中」用 khWarDirectHit（warrior-rogue.js），流血、崩甲、反射、装备追击和橙装自己的伤害都不算。 */
const KH_OR_WAR={
  bash:{cut:[3,3,4],wall:[0,0,1],stack:[0,3,3],dmg:.2,rage:4},      // 玄武背甲：盾击缩短铁壁几秒、铁壁多几秒、重斩叠几层、每层盾击增伤和回怒
  axe:{need:[14,14,12],keep:8,cleave:[0,8,8],mate:.6,shade:[0,.15,.15],late:.24},      // 刑天战纹：几下亮一次猝死、亮几秒、断岳回怒、旧循环使用的斩杀倍率、斧影打断岳的几成、晚几秒劈下
  blood:{crit:6,mul:[2.4,2.4,2.8],side:.6,reach:190,half:1.05,rage:[0,40,40],spin:[0,.2,.2],late:.3},  // 蚩尤血环：血刃暴击回怒、强化血刃倍数、旁边的人受几成、扇形长和半角、开狂暴回怒、血环多转一圈打几成、晚几秒转
  heart:{rage:10,revenge:10,heal:.01,low:.35,more:[1,2,2],shield:[0,0,.08],keep:10}        // 战神之心：每几点怒气、复仇折算、回几成生命、低血线、低血倍数、护盾上限、护盾几秒
};
const khOrWarN=(s,v)=>v[s.tier-1];
// 晚一点再打的那一下：斧影、多转一圈的血环。存在 s.late，到点由每一拍打出，不暴击也不再触发
function khOrWarLate(g,u,s){
  if(!s.late?.length)return;
  const due=s.late.filter(q=>q.at<=g.t);
  if(!due.length)return;
  s.late=s.late.filter(q=>q.at>g.t);
  for(const q of due)q.go()
}
function khOrWarMark(s,id,tg){s.now=id;s.aim=tg?.id||0;s.done=false}
// 自动出招时能不能砍到当前目标
const khOrWarNear=(u,tg)=>tg.id===u.target&&!u.kb&&khWarTarget(u,tg)&&dist(u,tg)-tg.r<=u.r+MELEE_R;

/* 玄武背甲：盾击打中就缩短铁壁。二阶起重斩给下一次盾击蓄劲，打中才用掉。 */
khOrDefine('warrior0',{
  before(g,u,s,id,tg){
    khOrWarMark(s,id,tg);
    if(id==='w_bash'&&s.n)return 1+KH_OR_WAR.bash.dmg*s.n
  },
  hit(g,u,s,t,v,crit,o){
    const K=KH_OR_WAR.bash;
    if(s.done||!khWarDirectHit(o))return;
    if(s.now==='w_slash'){s.done=true;s.n=Math.min(khOrWarN(s,K.stack),s.n+1);return}
    if(s.now!=='w_bash')return;
    s.done=true;
    if(s.n){gainRes(u,K.rage*s.n);s.n=0}
    const cut=Math.min(Math.max(0,u.cds.w_wall||0),khOrWarN(s,K.cut));
    if(cut>0){u.cds.w_wall-=cut;khOrPulse(g,u,u,'guardcd',Math.round(cut*10)/10)}
  },
  after(g,u,s,id){
    s.now='';
    const b=id==='w_wall'&&hasBuff(u,'wall');
    if(b)b.t+=khOrWarN(s,KH_OR_WAR.bash.wall)
  },
  // 冷却短了，挨着打掉到七成以下也开。身上已有别的减伤就先留着
  want(g,u,s,tg,foes){
    if(u.hp<u.hpMax*.7&&!(u.cds.w_wall>0)&&khBurstKey(g,u)!=='w_fort'&&
       !['wall','reflect','mount'].some(id=>hasBuff(u,id))&&foes.some(e=>e.target===u.id))castSk(g,u,'w_wall')
  },
  hud(g,u,s){
    const K=KH_OR_WAR.bash,hue='#7fd1b0',cap=khOrWarN(s,K.stack);
    if(!u.sk.includes('w_wall'))return {label:'铁壁',value:'没带',fraction:0,hue,tip:'技能栏上没有铁壁，这件橙装用不出来。'};
    const cd=Math.max(0,u.cds.w_wall||0),b=hasBuff(u,'wall'),hot=[];
    if(cd>0||s.n&&s.n===cap)hot.push('w_bash');
    if(!cd&&!b&&u.hp<u.hpMax*.7)hot.push('w_wall');
    return {label:'铁壁',value:b?'生效':cd?Math.ceil(cd)+'秒':'就绪',hue,hot,
      steps:cap||1,fraction:cap?s.n/cap:b?Math.min(1,b.t/6):1-Math.min(1,cd/(khOrCd(g,u,'w_wall')||1)),
      tip:(cd?'铁壁还要 '+Math.ceil(cd)+' 秒，盾击打中再快 '+khOrWarN(s,K.cut)+' 秒。':'铁壁好了。')+
        (cap?'下一次盾击已蓄 '+s.n+' 层，最多 '+cap+' 层。':'')}
  }
});

/* 刑天战纹：直接命中攒够数就亮一次猝死，玩家手动、全自动和电脑队友都能用出去。
   已经亮着的先留着，数攒满等它用掉再亮。几率触发的猝死照旧，不清这里的数。
   五人队友已能触发主修强化，斩杀使用与玩家相同的倍率。 */
function khOrWarLight(g,u,s){
  const K=KH_OR_WAR.axe;
  if(s.n<khOrWarN(s,K.need)||khWarSudden(g,u)||!u.sk.includes('w_rend'))return;
  s.n=0;u.khSuddenOr=u.khSuddenUntil=s.sud=g.t+K.keep;
  ev(g,{k:'t2',e:'warsudden',u:u.id,x:u.x,y:u.y})
}
khOrDefine('warrior1',{
  before(g,u,s,id,tg){
    khOrWarMark(s,id,tg);
    if(id!=='w_execute'||u.khSpent||!s.sud)return;
    s.sud=0;
    if(khOrLegacyBot(g,u))return KH_OR_WAR.axe.mate
  },
  hit(g,u,s,t,v,crit,o){
    if(!khWarDirectHit(o))return;
    const K=KH_OR_WAR.axe,back=khOrWarN(s,K.cleave);
    s.n=Math.min(khOrWarN(s,K.need),s.n+1);khOrWarLight(g,u,s);
    if(!back||s.now!=='w_cleave')return;
    if(!s.done){s.done=true;gainRes(u,back);s.shade=[]}
    s.shade.push([t,v*khOrWarN(s,K.shade)])
  },
  after(g,u,s){
    s.now='';
    const hits=s.shade;if(!hits?.length)return;
    s.shade=null;
    // 斧影劈在断岳砍中的每个敌人身上，画面只落在主目标那一道
    const main=(hits.find(h=>h[0].id===s.aim)||hits[0])[0];
    (s.late||(s.late=[])).push({at:g.t+KH_OR_WAR.axe.late,go(){
      khOrPulse(g,u,main,'axe',hits.length,{fx:u.x,fy:u.y});
      for(const [e,v] of hits)khOrQueue(g,u,e,v,{s})
    }})
  },
  tick(g,u,s){khOrWarLate(g,u,s)},
  want(g,u,s,tg){
    return khWarSudden(g,u)&&khOrWarNear(u,tg)&&castSk(g,u,'w_rend')==='ok'
  },
  hud(g,u,s){
    const K=KH_OR_WAR.axe,need=khOrWarN(s,K.need),hue='#ff8a4a';
    if(khWarSudden(g,u)){
      const left=u.khSuddenUntil-g.t;
      return {label:'猝死',value:Math.ceil(left)+'秒',fraction:Math.min(1,left/K.keep),hue,hot:['w_rend','w_execute'],
        tip:'斩杀已亮，不花怒气，也不看目标血量。'}
    }
    return {label:'战纹',value:s.n+'/'+need,fraction:s.n/need,steps:need,hue,tip:'再直接命中 '+(need-s.n)+' 下，必定亮起猝死。'}
  }
});

/* 蚩尤血环：斩杀暴击换一记强化血刃，砍主目标，再扫到身前别的敌人。
   s.gift 是攒着的那一记，s.wave 是正在砍的这一记。旁边的人按这一刀的最终伤害算，排队打出，不再暴击也不再触发。 */
khOrDefine('warrior2',{
  cost(g,u,s,x,id){return id==='w_bloodblade'&&s.gift?0:x},
  before(g,u,s,id,tg){
    khOrWarMark(s,id,tg);s.wave=false;
    if(id!=='w_bloodblade'||!s.gift)return;
    s.gift=false;s.wave=true;return khOrWarN(s,KH_OR_WAR.blood.mul)
  },
  hit(g,u,s,t,v,crit,o){
    const K=KH_OR_WAR.blood;
    if(s.done||t.id!==s.aim||!khWarDirectHit(o))return;
    if(s.now==='w_execute'){
      s.done=true;
      if(crit&&u.sk.includes('w_bloodblade')){s.gift=true;u.cds.w_bloodblade=0}
      return
    }
    if(s.now!=='w_bloodblade')return;
    s.done=true;
    if(crit)gainRes(u,K.crit);
    if(!s.wave)return;
    let n=0;
    for(const e of t2cone(g,u,datan2(t.y-u.y,t.x-u.x),K.reach,K.half))
      if(e!==t&&khOrFoe(e)&&e.combat){khOrQueue(g,u,e,v*K.side,{s});n++}
    khOrPulse(g,u,t,'wave',n,{fx:u.x,fy:u.y});
    const spin=khOrWarN(s,K.spin)*v;
    if(spin)(s.late||(s.late=[])).push({at:g.t+K.late,go(){
      const near=khOrFoes(g,u.x,u.y,K.reach);
      if(khOrFoe(t)&&!near.includes(t))near.push(t);
      khOrPulse(g,u,u,'whirl',near.length);
      for(const e of near)khOrQueue(g,u,e,spin,{s})
    }})
  },
  tick(g,u,s){khOrWarLate(g,u,s)},
  after(g,u,s,id){
    s.now='';s.wave=false;
    const back=khOrWarN(s,KH_OR_WAR.blood.rage);
    if(id!=='w_rage'||!back)return;
    gainRes(u,back);
    if(!u.flags.fury)return;
    // 差一层交给 khFrontFury 补满，和平时叠满一样会刷新血刃
    const max=t2fury(u);
    if(u.stk?.id==='fury'&&u.stk.n>=max)u.stk.t=8;
    else{u.stk={id:'fury',n:max-1,t:8};khFrontFury(g,u,max)}
  },
  // 强化血刃亮了就先砍。五人队友的斩杀顺序由近战循环决定。
  want(g,u,s,tg){
    if(!khOrWarNear(u,tg))return;
    if(s.gift)return castSk(g,u,'w_bloodblade')==='ok';
    return khOrLegacyBot(g,u)&&u.res>=40&&khWarExecute(g,u,tg)&&castSk(g,u,'w_rend')==='ok'
  },
  hud(g,u,s){
    const K=KH_OR_WAR.blood,hue='#ff4d3a',mul=khOrWarN(s,K.mul);
    if(s.gift)return {label:'血刃',value:'×'+mul,fraction:1,hue,hot:['w_bloodblade'],tip:'下一记血刃不花怒气，伤害 '+mul+' 倍，还会扫到身前其他敌人。'};
    return {label:'血刃',value:'等斩杀',fraction:0,hue,tip:'斩杀暴击后，血刃就绪并强化一次。'}
  }
});

/* 战神之心：普通技能按实付怒气回血，零头留到下次。三阶在满血时把多出来的存成护盾。 */
function khHeartHeal(g,u,s,cost){
  const K=KH_OR_WAR.heart;
  s.sum+=cost;
  const n=Math.floor(s.sum/K.rage+1e-7);
  if(n<1)return;
  s.sum=Math.max(0,s.sum-n*K.rage);
  const amt=u.hpMax*K.heal*n*(u.hp<u.hpMax*K.low?khOrWarN(s,K.more):1);
  const v=u.hp<u.hpMax?khOrHealTo(g,u,u,amt,s):0,cap=khOrWarN(s,K.shield)*u.hpMax;
  if(!cap||u.hp<u.hpMax||!(amt-v>=1))return;
  const was=u.khOrShK==='warriorC'&&u.khOrShT>g.t?u.khOrSh:0;
  khOrShield(g,u,u,Math.min(cap,was+amt-v),K.keep,'warriorC',s);
  if(!was)khOrPulse(g,u,u,'bulwark',u.khOrSh)
}
khOrDefine('warriorC',{
  spend(g,u,s,id,cost){khHeartHeal(g,u,s,cost)},
  // 免费还怒只看首波。命中多个敌人只算一次，三叠浪后两波不再触发，怒气不增不减。
  before(g,u,s,id,t,emp){s.revenge=id==='w_quake'&&emp?.free&&u.flags.khBranch===1?1:0},
  hit(g,u,s,t,v,crit,o){
    if(s.revenge===1&&o.khWarDirect&&v>0&&khWarDirectHit(o))s.revenge=2
  },
  after(g,u,s){
    if(s.revenge===2)khHeartHeal(g,u,s,KH_OR_WAR.heart.revenge);
    s.revenge=0
  },
  hud(g,u,s){
    const K=KH_OR_WAR.heart,hue='#ff7a4a',cap=khOrWarN(s,K.shield)*u.hpMax;
    const sh=cap&&u.khOrShK==='warriorC'&&u.khOrShT>g.t?u.khOrSh:0,low=u.hp<u.hpMax*K.low&&khOrWarN(s,K.more)>1;
    if(sh)return {label:'战心',value:'盾'+Math.max(1,Math.round(sh/u.hpMax*100))+'%',fraction:sh/cap,hue,tip:'护盾还能挡 '+sh+' 点伤害，剩 '+Math.ceil(u.khOrShT-g.t)+' 秒。'};
    return {label:'战心',value:low?'翻倍':Math.floor(s.sum)+'/'+K.rage,fraction:s.sum/K.rage,hue,
      tip:(low?'生命低于三成半，回复量翻倍。':'')+'再花 '+Math.ceil(K.rage-s.sum)+' 点怒气回血。'}
  }
});
