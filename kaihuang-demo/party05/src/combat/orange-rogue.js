/* 刺客的三件核心橙装和一件通用橙装。方法表的说明在 combat/orange.js 开头。
   四件都只给处决或毒伤加倍数，不另打伤害。数值按 [一阶, 二阶, 三阶] 排，改数时同步改 gear/orange.js 里的文字。 */
const KH_ROG={
  shade:{fill:3,wait:6,exec:[.5,.6,.7],res:10},       // 影步后几秒内攒满、几秒内处决加成；处决加成；二阶攒满时回的能量
  venom:{low:.35,add:[.7,.7,.8],per:100,cut:1},       // 目标血线；毒伤加成；二阶每花几点能量，爆发缩几秒
  night:{exec:[.35,.42,.5],sec:.2},                   // 疾风里处决的加成；每个连击点续几秒
  knife:{room:[1,2,2],dur:[10,14,14],exec:[.06,.06,.1],range:[220,220,320]}      // 多存几点；飞刃留几秒、加多少、射多远
};
/* ---------- 连击点 ---------- */
// 加点都走 khComboAdd：最多 5 点，带着青丘藏锋时溢出的先存着（khOrC.extra），处决花掉以后补回来。
const khComboRoom=(g,u)=>u.flags?.khOrCom==='rogue'&&khOrReady(g,u)?KH_ROG.knife.room[(u.flags.khOrComT||1)-1]:0;
const khComboSpare=(g,u)=>khComboRoom(g,u)?u.khOrC?.extra||0:0;
function khComboAdd(g,u,n){
  const all=(u.cp||0)+n,room=all>5?khComboRoom(g,u):0;
  u.cp=Math.min(5,all);
  if(room){const s=khOrCState(u);s.extra=Math.min(room,(s.extra||0)+all-5)}
}
const khComboFill=(g,u)=>khComboAdd(g,u,9);      // 攒满：能多存的也一起存满
/* ---------- 飞刃 ---------- */
const khRogNear=(u,t)=>dist(u,t)-t.r<=u.r+MELEE_R;
// 够不着近战、靠飞刃放出的那一下处决。不算近战，也不算背后，不把人带到目标身边
const khKnifeFar=u=>!!u.khOrC?.far;

// 奇袭·三影无踪
khOrDefine('rogue0',{
  before(g,u,s,id,t){
    if(id!=='r_exec'||!(s.wait>g.t))return;
    s.wait=0;khOrPulse(g,u,t,'shadow',u.cp||1);
    return 1+KH_ROG.shade.exec[s.tier-1]
  },
  after(g,u,s,id){
    if(id==='r_step'){s.fill=g.t+KH_ROG.shade.fill;s.wait=g.t+KH_ROG.shade.wait;return}      // 影返再用一次也走这里
    if(id!=='r_cut'&&id!=='r_stab'||!(s.fill>g.t))return;
    s.fill=0;khComboFill(g,u);
    if(s.tier>=2)gainRes(u,KH_ROG.shade.res)
  },
  hud(g,u,s){
    const K=KH_ROG.shade,fill=s.fill-g.t,wait=s.wait-g.t;
    if(fill>0&&(u.cp||0)<5)return {label:'攒满',value:Math.ceil(fill)+'秒',fraction:fill/K.fill,steps:3,hue:'#d9b8ff',
      hot:['r_cut','r_stab'],tip:'下一次撕裂或背刺直接攒满连击点'+(s.tier>=2?'，并回 '+K.res+' 点能量。':'。')};
    if(wait>0)return {label:'三影',value:Math.ceil(wait)+'秒',fraction:wait/K.wait,steps:3,hue:'#b58cf0',
      hot:(u.cp||0)>=4?['r_exec']:[],tip:'下一次处决伤害提高 '+Math.round(K.exec[s.tier-1]*100)+'%。'};
    return khOrIdle(g,u,'r_step','影步','#b58cf0')
  }
});

// 淬毒·金蚕蛊。毒伤：淬毒每跳、毒发、处决引出的那一口（都带 khPoison）和毒雾
const khRogVenom=o=>!!o.khPoison||o.khPeriodic==='cloud';
const khRogLow=t=>t.hp<t.hpMax*KH_ROG.venom.low;
khOrDefine('rogue1',{
  mul(g,u,s,x,t,o){
    if(!khRogVenom(o)||!khRogLow(t))return;
    s.on=t.id;return x*(1+KH_ROG.venom.add[s.tier-1])
  },
  hit(g,u,s,t,v,crit,o){
    if(s.on!==t.id||!khRogVenom(o))return;
    s.on=0;
    if(!(s.next>g.t)){s.next=g.t+3;khOrPulse(g,u,t,'venom',v)}      // 画面每 3 秒最多一次
  },
  spend(g,u,s,id,cost){
    if(s.tier<2)return;
    const n=Math.floor((s.sum+=cost)/KH_ROG.venom.per);
    s.sum-=n*KH_ROG.venom.per;
    if(n&&u.cds.r_venom>0)u.cds.r_venom=Math.max(0,u.cds.r_venom-n*KH_ROG.venom.cut)
  },
  hud(g,u,s){
    const t=g.byId[u.target],low=khOrFoe(t)&&khRogLow(t),two=s.tier>=2,per=KH_ROG.venom.per;
    if(!low&&!two)return {label:'蛊发',value:'等残血',fraction:0,steps:1,hue:'#90d060',tip:''};
    const r={label:low?'蛊发':'养蛊',value:low?'+'+Math.round(KH_ROG.venom.add[s.tier-1]*100)+'%':s.sum+'/'+per,
      fraction:two?s.sum/per:1,steps:two?5:1,hue:low?'#c8f07a':'#90d060',hot:[],
      tip:(low?'目标残血，毒伤正在加成。':'')+(two?'再花 '+(per-s.sum)+' 点能量，万毒噬心早 '+KH_ROG.venom.cut+' 秒好。':'')};
    if(low){      // 残血时最该放的：没好的毒先补上，爆发好了就开
      const b=hasBuff(t,'poison',u.id);
      if(!(b?.t>2))r.hot.push('r_poison');
      if(!(u.cds.r_venom>0))r.hot.push('r_venom')
    }
    return r
  }
});

// 影遁·夜行影衣
khOrDefine('rogue2',{
  before(g,u,s,id){
    if(id!=='r_exec')return;
    const on=!!hasBuff(u,'flurry');
    s.n=on?Math.min(5,u.cp||0):0;      // 放出后连击点已经清零，花了几点先记下
    if(on)return 1+KH_ROG.night.exec[s.tier-1]
  },
  after(g,u,s,id){
    const b=hasBuff(u,'flurry');
    if(id==='r_flurry'&&b){s.on=true;s.len=b.t;s.more=0}      // 新开一轮
    if(id!=='r_exec'||!s.n)return;
    const n=s.n,add=KH_ROG.night.sec*n;s.n=0;
    if(b){b.t+=add;s.more=(s.more||0)+add;s.len=Math.max(s.len||0,b.t);khOrPulse(g,u,u,'night',n)}
  },
  tick(g,u,s){
    const on=!!hasBuff(u,'flurry');
    if(s.on&&!on&&s.tier>=2){
      if(u.cds.r_step>0)u.cds.r_step=0;
      s.back=g.t+3      // 状态条提醒几秒
    }
    s.on=on
  },
  hud(g,u,s){
    const b=hasBuff(u,'flurry'),hue='#a797ff';
    if(b)return {label:'疾风',value:Math.ceil(b.t)+'秒',fraction:b.t/Math.max(b.t,s.len||0),steps:5,hue,hot:(u.cp||0)>=4?['r_exec']:[],
      tip:'处决伤害提高 '+Math.round(KH_ROG.night.exec[s.tier-1]*100)+'%。'+(s.more?'这一轮疾风已多续 '+s.more.toFixed(1)+' 秒。':'')};
    if(s.back>g.t&&!(u.cds.r_step>0))return {label:'影步',value:'就绪',fraction:1,steps:1,hue,hot:['r_step'],tip:'疾风结束，影步已就绪。'};
    return khOrIdle(g,u,'r_flurry','疾风',hue)
  }
});

// 通用·青丘藏锋
khOrDefine('rogueC',{
  range(g,u,s,x,id){if(id==='r_exec'&&s.until>g.t)return Math.max(x,KH_ROG.knife.range[s.tier-1])},
  before(g,u,s,id,t){
    if(id!=='r_exec')return;
    s.full=(u.cp||0)>=5;s.far=false;s.aim=0;
    if(!(s.until>g.t))return;
    s.until=0;s.aim=t.id;s.far=!khRogNear(u,t);      // 先用旧的，这一下花满 5 点再得新的
    if(s.far)khOrPulse(g,u,t,'knife',u.cp||1,{fx:u.x,fy:u.y})
  },
  mul(g,u,s,x,t,o){if(s.aim===t.id&&!o.khExtra&&!o.khPoison&&!o.khPeriodic)return x*(1+KH_ROG.knife.exec[s.tier-1])},      // 溅射不加
  after(g,u,s,id){
    if(id!=='r_exec')return;
    s.aim=0;s.far=false;
    if(s.full)s.until=g.t+KH_ROG.knife.dur[s.tier-1];
    s.full=false;
    const n=s.extra||0;
    if(n){s.extra=0;khComboAdd(g,u,n)}
  },
  // 自动出招：离得远、一时回不到近前，攒够了就把飞刃掷出去。站得住、影步也好了就留给影步
  want(g,u,s,t,foes,still){
    if(!(s.until>g.t)||(u.cp||0)<4||u.target!==t.id||dist(u,t)-t.r<=u.r+MELEE_R+60)return;
    if(still&&u.sk.includes('r_step')&&!(u.cds.r_step>0)&&!hasBuff(u,'root'))return;
    return castSk(g,u,'r_exec')==='ok'
  },
  hud(g,u,s){
    const left=s.until-g.t,on=left>0,n=s.extra||0,i=s.tier-1,K=KH_ROG.knife,t=g.byId[u.target];
    const far=on&&khOrFoe(t)&&!khRogNear(u,t)&&dist(u,t)-t.r<=K.range[i];
    return {label:on?'飞刃':'藏锋',value:on?Math.ceil(left)+'秒':n+'/'+K.room[i],fraction:on?left/K.dur[i]:n/K.room[i],steps:on?5:K.room[i],hue:'#e89ab0',
      tip:(on?'下一次处决能在 '+K.range[i]+' 码内放出。':'')+(n?'多存了 '+n+' 个连击点，处决后补回来。':''),
      hot:on&&(far?u.cp>0:u.cp>=5)?['r_exec']:[],swap:far?{r_exec:{n:'飞刃'}}:undefined}
  }
});
