/* 六个远程主修。计次按出手保存到弹道，命中以后才发放命中奖励。
   同一次速射的副箭、贯穿的副目标、契兽溅射和追焰都不额外计次。 */
const KH_V2_FIRE_ICD=7;
function khV2Fire4(g,u){
  return !!u?.flags?.khSu4 && u.cls==='mage' && khSuKey(u)==='mage0' && khSuOn(g,u) && khV2(u,3,4);
}
const KH_V2_RANGED=(()=>{
  const shot=id=>id==='h_aim'||id==='h_quick';
  const shooting=id=>shot(id)||id==='h_pierce'||id==='h_conc'||id==='h_rain'||id==='h_locust';
  const frost=(u,id)=>id==='m_bolt'&&u.flags.t_frostbolt;
  const use=(s,k)=>{if(s[k]>0){s[k]--;return true}return false};
  const up=khSuUp;
  const advance=(s,k,n)=>{s[k]=((s[k]||0)+1)%n;return !s[k]};
  const pick=(g,u,id)=>khOrFoe(g.byId[id])?g.byId[id]:g.byId[u.target];
  const target=(g,u,j)=>khOrFoe(j)&&j.combat?j:null;
  const crystals=(g,s)=>s.crystalEnd>g.t?s.crystal||0:0;
  function moon(s){return s.moon??(s.c[3]>=6?3:0)}
  // 未指定“该次”的追加按普通技能非暴击值算。按“该次”则直接取已结算的 d。
  // 交给 khSuQueue 的数值已含进攻属性，队列不再过英雄倍率、暴击和命中触发。
  const raw={h_quick:170,h_aim:360,h_bite:220,h_bomb:520,m_pyro:1300,m_bolt:560,m_ice:190,m_chain:285};
  function base(g,u,t,id){
    const phys=id==='h_aim'||id==='h_bite'||id==='h_quick';
    const o={khV2Base:true,khFrom:id,khSkill:id,phys,khThunder:id==='m_chain'};
    let dmg=raw[id]*u.pow*(1+skb(u,id,'dmg'));
    if(id==='h_bite')dmg*=(u.pet?.k||1)*(u.dmgK||1);
    if(id==='m_chain')dmg*=(u.dmgK||1)*(1+.08*(u.flags.t_conduct||0));
    if(phys)dmg*=1-(t.armor||0);
    dmg*=heroMul(g,u,t,o)*(1+(g.pb.w_shout>0?.05:0)+(g.pb.h_horn>0?.02:0));
    if(t.kind==='boss')dmg*=(t.guardK>0?t.guardK:1)*(t.vulnT>0?t.vulnK:1);
    if(t.m7k>0)dmg*=t.m7k;
    if(t.m6fl)dmg*=m6FlankK(t,u);
    return hasBuff(t,'wall')?dmg*.5:dmg;
  }
  function burst(g,u,t,d,side=.5,count=1,line=false){
    const cross=line&&count===2;
    for(let j=0;j<count;j++){
      let from=u;
      if(cross){
        const a=datan2(t.y-u.y,t.x-u.x)+(j?.62:-.62);
        from={x:t.x-160*dcos(a),y:t.y-160*dsin(a)};
      }
      const others=line?khOrLine(g,from,t,cross?320:600,30,t):khOrFoes(g,t.x,t.y,125,t);
      khSuQueue(g,u,t,d,6);
      for(const v of others)khSuQueue(g,u,v,d*side,6);
    }
    khV2Proc(g,u,t,{fx:u.x,fy:u.y,pts:count});
  }
  function cost(g,u,s,id,v){
    const [,a,b,c]=s.c;
    if(s.key==='hunter0'&&b>=2&&id==='h_pierce')return v-15;
    if(s.key==='hunter1'&&a>=2&&id==='h_bite')return v-5;
    if(s.key==='hunter2'&&a>=2&&id==='h_quick')return v-4;
    if(s.key==='mage0'&&(id==='m_bolt'||id==='m_pyro')){
      if(id==='m_bolt'?a>=2:b>=2)v*=.85;
      if(c>=2)v*=.85;
    }else if((s.key==='mage1'&&frost(u,id)||s.key==='mage2'&&id==='m_bolt')&&a>=2)v*=.85;
    return v;
  }
  function cast(g,u,s,id,ct){
    if(s.key==='mage1'&&frost(u,id)){
      s.instantCast=s.instant>0;
      if(s.instantCast)return 0;
    }
    return ct;
  }
  function guard(g,u,s,t,d){
    return s.key==='mage1'&&t===u?Math.round(d*up(s,1,-.02*crystals(g,s))):d;
  }
  function before(g,u,s,id,t,a){
    const [,one,two,three]=s.c;
    const x=s.shoot={id,tid:t?.id,first:g.nid};
    if(s.key==='hunter0'){
      if(id==='h_quick'){
        s.follow=true;
        x.precise=use(s,'precise');
      }
      if(id==='h_aim'){
        x.steady=!!u.steady;
        x.wind=use(s,'wind');
      }
      if(id==='h_pierce')x.execute=t&&t.hp<t.hpMax*.3;
    }
    if(s.key==='hunter1'&&id==='h_bite'&&two>=2&&t){
      // 扑咬在直伤后覆盖流血，故这里先记下本人旧流血的数值。
      const z=hasBuff(t,'bleed',u.id);
      if(z?.t>0)x.bleed=.4*Math.min(4,z.t)*z.dps*heroMul(g,u,t,{khPeriodic:'bleed',khSkill:id});
    }
    if(s.key==='hunter2'&&id==='h_quick'){
      x.hook=use(s,'hook');x.venom=use(s,'venom');
    }
    if(s.key==='mage0'){
      if(id==='m_bolt')x.candle=use(s,'candles');
      if(id==='m_pyro'){
        x.flames=use(s,'flames');
        x.chain=a?.data?.chain||(a?.legacy?1:s.hotId===id?s.hotChain||1:0);
        if(x.chain&&three>=6)x.giant=advance(s,'pyros',3);
      }
      s.hotId=null;
    }
    if(s.key==='mage1'&&frost(u,id)){
      x.instant=s.instantCast&&use(s,'instant');s.instantCast=false;
    }
    if(s.key==='mage2'){
      if(id==='m_bolt'){x.rebound=use(s,'rebound');x.spike=use(s,'spike')}
      if(id==='m_bolt'||id==='m_chain')x.fill=use(s,'fill');
      if(id==='m_chain')x.full=u.stk?.id==='charge'&&u.stk.n>=t2charge(u);
    }
  }
  function after(g,u,s,id,t,a){
    const x=s.shoot;
    if(!x||x.id!==id)return;
    s.shoot=null;
    for(let i=g.proj.length-1;i>=0;i--){
      const p=g.proj[i];if(p.id<x.first)break;
      if(p.s===u.id&&!p.khExtra&&!p.t2sub)p.khV2Shot=x;
    }
    const [,one,two,three]=s.c;
    if(s.key==='hunter0'&&id==='h_aim'&&one>=6&&s.follow){
      s.follow=false;
      if(advance(s,'pairs',4)){
        khSuQueue(g,u,t,base(g,u,t,'h_aim')*1.4,6);
        gainRes(u,20);khV2Proc(g,u,t);
      }
    }
    if(s.key==='hunter1')beastCast(g,u,s,id,t);
    if(s.key==='hunter2')huntCast(g,u,s,id,t);
    if(s.key==='mage0'&&id==='m_pyro'&&one>=4)s.candles=2;
    if(s.key==='mage2'&&u.flags.charge){
      // 原生 tal2After 会先清空充能。不提前塞入返还层数，避免被本次放电抹掉。
      if(x.restore)u.stk={id:'charge',n:x.restore,t:u.flags.t_stormheart?8:4};
      if(x.fill){
        const cap=t2charge(u),full=u.stk?.id==='charge'&&u.stk.n>=cap;
        u.stk={id:'charge',n:cap,t:u.flags.t_stormheart?8:4};
        if(u.flags.t_discharge)u.t2s.dis=1;
        // 这时技能已经放完，来源清掉了。引出的雷暴照旧记在连环电名下
        if(!full){
          const p=khPath(g,u);
          if(g.led)ledRun(g,u,'m_chain',khArcOverload,null,[g,u,t,p],0);else khArcOverload(g,u,t,p);
        }
      }
    }
  }
  function mul(g,u,s,t,o,k){
    const [,a,b,c]=s.c;
    const x=o.khV2Base?null:o.khV2Shot||s.shoot;
    const id=o.khFang?'pet':o.khSkill||o.khV2Shot?.id||o.khFrom||k;
    let v=1;
    switch(s.key){
      case 'hunter0':
        if(o.khPeriodic)break;
        if(a>=2&&(id==='h_quick'||id==='h_aim'&&x?.steady))v*=up(s,1,.1);
        if(id==='h_quick'&&x?.precise)v*=up(s,1,.5);
        if(b>=2&&id==='h_pierce')v*=up(s,2,.25);
        if(c>=2&&(id==='h_aim'||id==='h_pierce'))v*=up(s,3,dist(u,t)>240?.25:.15);
        if(c>=4&&shot(id))v*=up(s,3,.05*moon(s));
        break;
      case 'hunter1': {
        const bite=id==='h_bite'||o.khPeriodic==='bleed';
        if(o.khFang&&a>=2)v*=up(s,1,.15);
        if(a>=4&&s.bond>g.t&&u.pet?.tid===t.id)v*=up(s,1,.1);
        if(b>=2&&bite)v*=up(s,2,.2);
        if(c>=2){
          if(o.khFang||id==='pet_splash'||bite)v*=up(s,3,.2);
          else if(!o.khPeriodic&&(shooting(id)||id==='auto'))v*=up(s,3,.12);
        }
        break;
      }
      case 'hunter2':
        if(o.khPeriodic){if(a>=2&&o.khPeriodic==='poison')v*=up(s,1,.12);break}
        // 猎雷借用陷阱的面板值，只有陷阱本体获得直接伤害加成。
        if(b>=2&&id==='h_bomb'&&!o.khV2Base)v*=up(s,2,.2);
        if(b>=2&&id==='h_tox')v*=up(s,2,.25);
        if(c>=2&&(id==='h_quick'||id==='h_bomb'||id==='h_locust'))v*=up(s,3,.18);
        break;
      case 'mage0': {
        const fire=o.khFrom==='m_bolt',pyro=o.khFrom==='m_pyro'||o.khPeriodic==='pyro';
        if(a>=2&&o.khFrom==='m_pyro')v*=up(s,1,.1);
        if(fire&&x?.candle)v*=up(s,1,.2);
        if(b>=2&&pyro)v*=up(s,2,.18);
        if(c>=2&&(fire||pyro))v*=up(s,3,.18);
        // 队友的瞬发炎爆本身就有的倍数，不算套装增伤，不乘力度。
        if(c>=4&&u!==g.player&&o.khFrom==='m_pyro'&&x?.chain)v*=KH_PYRO_PROC_DMG;
        break;
      }
      case 'mage1': {
        const ice=o.khFrom==='m_ice'||o.khFrom==='m_shatter';
        if(ice||o.khFrom==='m_frostbolt'){
          if(ice&&a>=2)v*=up(s,1,.12);
          if(a>=4)v*=up(s,1,.04*crystals(g,s));
          if(b>=2)v*=up(s,2,.15);
          if(c>=2)v*=up(s,3,.2);
        }else if(c>=2&&o.khPeriodic==='abyss')v*=up(s,3,.2);
        break;
      }
      case 'mage2': {
        const bolt=o.khFrom==='m_bolt',chain=o.khThunder!==undefined,dis=o.khSkill==='m_discharge';
        if(chain&&a>=2)v*=up(s,1,.12);
        if(bolt&&x?.rebound)v*=up(s,1,.25);
        if((o.khThunder||dis)&&b>=2)v*=up(s,2,.18);
        if(bolt&&x?.spike)v*=up(s,2,.7);
        if((bolt||chain||dis)&&c>=2)v*=up(s,3,.18);
        if(o.khThunder&&c>=4&&!o.khV2Base)v*=up(s,3,x?.full?.5:.2);
        break;
      }
    }
    return v;
  }
  // 精准。穿杨以主目标的同步直伤认定，满月只重置冷却，不改写弱点洞察。
  function precision(g,u,s,t,d,crit,o,id,x){
    if(!x||x.tid!==t.id||x.hit||x.id!==id)return;
    x.hit=true;
    const [,a,b,c]=s.c;
    if(id==='h_aim'){
      if(a>=4&&crit)s.precise=1;
      if(x.wind){
        khSuQueue(g,u,t,d*.4,4);
        if(b>=6&&advance(s,'winds',3))burst(g,u,t,base(g,u,t,id)*2.5,.5,1,true);
      }
      if(c>=4&&o.khFrom==='h_aim'&&!o.raw&&u.flags.t_hundred){
        const n=moon(s);
        s.moon=Math.min(5,n+1);
        if(c>=6&&(n===4||n===5&&advance(s,'moons',5))){
          s.star=(s.star||0)+1;
          u.cds.h_pierce=0;
          khSuPulse(g,u,t,'sunready');
        }
      }
    }else if(id==='h_pierce'){
      if(b>=4)s.wind=(s.wind||0)+3;
      if(use(s,'star')){
        const power=base(g,u,t,'h_aim');
        burst(g,u,t,power*5,1,1,true);
        if(x.execute)khSuQueue(g,u,t,power*2.5,6);
      }
    }
  }
  // 驭兽。扑咬并非契兽普攻，呼应才算。交接、自然到期都先让旧狼王长啸。
  function howl(g,u,s){
    const t=target(g,u,pick(g,u,s.wolf.tid));
    s.wolf=null;
    if(t)burst(g,u,t,base(g,u,t,'h_bite')*1.5,1);
  }
  function beastCast(g,u,s,id,t){
    const [,a,b,c]=s.c;
    if(s.wolf?.end<=g.t)howl(g,u,s);
    if(!khOrFoe(t))return;
    if(id==='h_bite'){
      if(a>=4)s.bond=g.t+6;
      if(c>=4){
        s.joint=(s.joint||0)+3;
        while(s.joint>6){
          s.joint--;khSuQueue(g,u,t,base(g,u,t,'h_bite')*.45,4);
        }
      }
      if(c>=6&&!advance(s,'bites',2)){
        if(s.wolf)howl(g,u,s);
        s.wolf={end:g.t+8,n:0,tid:t.id};
        khV2Proc(g,u,t,{dur:8});
      }
    }
    if(shot(id)){
      if(use(s,'rip')){
        khSuQueue(g,u,t,base(g,u,t,'h_bite')*.8,6);gainRes(u,12);khV2Proc(g,u,t);
      }
      if(use(s,'joint'))khSuQueue(g,u,t,base(g,u,t,'h_bite')*.45,4);
    }
    if(s.wolf&&s.wolf.n<5&&shooting(id)){
      s.wolf.n++;s.wolf.tid=t.id;
      khSuQueue(g,u,t,base(g,u,t,'h_bite')*.8,6);
      khSuPulse(g,u,t,'bite');
    }
  }
  function beast(g,u,s,t,d,o,id,x){
    const [,a,b]=s.c;
    if(o.khFang){
      if(a>=6&&advance(s,'fangs',4))s.rip=(s.rip||0)+1;
      if(use(s,'strong')){
        khSuQueue(g,u,t,d*.35,4);
        if(b>=6&&advance(s,'wolves',4))burst(g,u,t,base(g,u,t,'h_bite')*.9,.5,2,true);
      }
      return;
    }
    if(!x||x.tid!==t.id||x.hit||x.id!==id)return;
    x.hit=true;
    if(b>=4&&shot(id))s.strong=2;
    if(id==='h_bite'&&x.bleed)khSuQueue(g,u,t,x.bleed,2,1,2);
  }
  // 游猎。蛇毒是独立的四跳，不占天赋毒箭的位置，不参与百毒、毒爆。
  function snake(g,u,s,t){
    const l=s.snakes||(s.snakes={});
    const old=l[t.id];
    if(old)khSuQueue(g,u,t,old.dmg*old.left,6);
    l[t.id]={tid:t.id,next:g.t+1,left:4,dmg:base(g,u,t,'h_quick')*2.1/4};
    khV2Proc(g,u,t);
  }
  function mine(g,u,s,t){
    const dmg=base(g,u,t,'h_bomb');
    khSuQueue(g,u,t,dmg*.45,4);
    if(!--s.mines&&s.c[2]>=6)burst(g,u,t,dmg*1.5);
  }
  function detonate(g,u,s){
    const z=s.field,t=target(g,u,g.byId[z.tid]);
    s.field=null;
    if(t)burst(g,u,t,base(g,u,t,'h_quick')*1.45*z.n);
  }
  function spear(g,u,s){
    if(s.field&&(g.t>=s.field.end||++s.field.n>=6))detonate(g,u,s);
  }
  function huntCast(g,u,s,id,t){
    if(!khOrFoe(t))return;
    const [,a,b,c]=s.c;
    if(id==='h_quick'&&a>=6&&advance(s,'snakesFired',3))snake(g,u,s,t);
    if(id==='h_bomb'&&b>=4){
      while(s.mines>0)mine(g,u,s,t);
      s.mines=2;
    }
    if(shot(id)||id==='h_locust'){
      if(s.mines>0)mine(g,u,s,t);
      if(shot(id))spear(g,u,s);
      else if(c>=6)s.locNext=g.t+1;
    }
  }
  function hunt(g,u,s,t,d,o,id,x){
    const [,a,b,c]=s.c;
    if(o.khV2Trap){
      const trap=o.khV2Trap;
      if(trap.counted)return;
      trap.counted=true;
      if(a>=4)s.hook=2;
      if(c>=4)s.venom=(s.venom||0)+1;
      if(c>=6&&!advance(s,'traps',2)){
        if(s.field)detonate(g,u,s);
        const main=g.byId[trap.tid];
        s.field={tid:khOrFoe(main)&&dist(t,main)<=95+t.r+main.r?main.id:t.id,n:2,end:g.t+8};
        khV2Proc(g,u,g.byId[s.field.tid],{dur:8});
      }
      return;
    }
    // 双飞两箭落在同一首领时，合起来才是一发速射的伤害；出手时只扣过一次次数。
    if(id==='h_quick'&&x?.id===id&&x.tid===t.id){
      if(x.hook)khSuQueue(g,u,t,d*.6,4);
      if(x.venom)khSuQueue(g,u,t,d*2,4);
    }
  }
  // 火法。连爆刷新热浪持续时间，已命中的炎弹数和下一次追加系数保留。
  function waves(g,u,s,t){
    const w=s.wave;
    if(!w)return;
    if(w.end>g.t&&t){
      khSuQueue(g,u,t,base(g,u,t,'m_bolt')*(.25+.2*w.n),4);
      w.n++;
    }
    if(w.end>g.t&&w.n<3)return;
    s.wave=null;
    const main=target(g,u,g.byId[w.tid]);
    if(main&&s.c[2]>=6)burst(g,u,main,base(g,u,main,'m_pyro')*(.7+.35*w.n));
  }
  function fire(g,u,s,t,d,crit,o,x){
    const [,a,b,c]=s.c;
    if(o.khFrom==='m_bolt'){
      if(x?.candle){
        gainRes(u,8);
        if(a>=6&&advance(s,'lit',2))s.flames=1;
      }
      waves(g,u,s,t);
    }
    if(o.khFrom!=='m_pyro')return;
    if(x?.flames){
      for(let i=0;i<2;i++)khSuQueue(g,u,t,base(g,u,t,'m_bolt')*.7,6);
      khV2Proc(g,u,t);
    }
    if(b>=4){
      waves(g,u,s);
      s.wave={tid:t.id,n:s.wave?.n||0,end:g.t+6};
    }
    if(x?.giant)burst(g,u,t,d*1.4,.5,2);
    // 手动主修的连爆在 mage-hunter.js；全自动无主修对象，使用同一轮上限。
    if(crit&&g.auto&&u===g.player&&c>=4&&x?.chain>0&&x.chain<4&&!khReady(g,'m_pyro')&&g.rnd()<.7)
      khArcFire(g,u,x.chain+1);
  }
  function ice(g,u,s,t,o,x){
    const [,a,b,c]=s.c;
    const lance=o.khFrom==='m_ice'||o.khFrom==='m_shatter';
    if(!lance&&o.khFrom!=='m_frostbolt')return;
    const ordinary=base(g,u,t,'m_ice');
    if(a>=6&&crystals(g,s)===3){
      s.crystal=0;
      for(let i=0;i<3;i++)khSuQueue(g,u,t,ordinary*.45,6);
      gainRes(u,20);khV2Proc(g,u,t);
    }
    if(b>=4){s.eye=t.id;s.eyeEnd=g.t+8}
    if(x?.instant)khSuQueue(g,u,t,ordinary*.75,4);
    if(!lance)return;
    if(a>=4){s.crystal=Math.min(3,crystals(g,s)+1);s.crystalEnd=g.t+10}
    if(b>=4){
      khSuQueue(g,u,t,ordinary*.45,4);
      if(b>=6&&advance(s,'tide',3))burst(g,u,t,ordinary*2.1);
    }
    if(c>=4&&advance(s,'lances',2)){
      if(s.instant>=3)khSuQueue(g,u,t,ordinary*.75,4);
      else s.instant=(s.instant||0)+1;
    }
    if(c>=6){
      s.breath=(s.breath||0)+(u.t2z?.some(z=>z.k==='abyss'&&z.t>0)?2:1);
      if(s.breath>=6){
        s.breath-=6;
        burst(g,u,t,ordinary*3.2,.5,2,true);
      }
    }
  }
  // 雷法。第一跳先存钉，同次施法的放电再取。天雷引沿用放电画面，不走本事件。
  function discharge(g,u,s,o){
    const x=s.shoot,t=g.byId[o.t];
    if(!x||!t||!o.n)return;
    const [,a,b,c]=s.c;
    if(a>=4){
      x.restore=1;s.rebound=1;
      if(a>=6&&advance(s,'returning',2)){
        khSuQueue(g,u,t,base(g,u,t,'m_chain')*1.25,6);
        khV2Proc(g,u,t);gainRes(u,25);
      }
    }
    if(b>=4){
      if(b>=6)burst(g,u,t,base(g,u,t,'m_chain')*1.4,.5,1+(s.nails||0)+(x.overflow||0));
      s.nails=0;
    }
    // 四件就能进入三次放电一轮的节奏，第三响的追加伤害仍需六件。
    if(c>=4){
      s.drum=((s.drum||0)+1)%3;
      if(s.drum===1)x.restore=Math.ceil(t2charge(u)/2);
      else if(s.drum===2)s.fill=1;
      else if(c>=6){
        const dmg=x.discharge||T2K.discharge*o.n*u.pow*(u.dmgK||1)*heroMul(g,u,t,{khSkill:'m_discharge'});
        burst(g,u,t,dmg*3.2);
      }
      if(s.drum)khV2Proc(g,u,t,{pts:s.drum});
    }
  }
  function hit(g,u,s,t,d,crit,o,k){
    if(o.khPeriodic||o.khPoison||!(d>0))return;
    const x=o.khV2Shot||s.shoot;
    const id=o.khFang?'pet':o.khSkill||o.khV2Shot?.id||o.khFrom||k;
    switch(s.key){
      case 'hunter0':precision(g,u,s,t,d,crit,o,id,x);break;
      case 'hunter1':beast(g,u,s,t,d,o,id,x);break;
      case 'hunter2':hunt(g,u,s,t,d,o,id,x);break;
      case 'mage0':fire(g,u,s,t,d,crit,o,x);break;
      case 'mage1':ice(g,u,s,t,o,x);break;
      case 'mage2':
        if(!x)break;
        if(o.khThunder&&x.id==='m_chain'&&!x.full&&s.c[3]>=4&&u.flags.charge){
          // 首击落地时再加一层。此处在原连环电取过满充状态之后、天赋判定放电之前。
          addStk(u,'charge',t2charge(u),u.flags.t_stormheart?8:4);
          if(u.stk.n>=t2charge(u)&&!khPath(g,u))khArcOverload(g,u,t,null);
        }
        if(o.khThunder&&x.id==='m_chain'&&s.c[2]>=4){
          if(s.nails===3)x.overflow=1;
          else s.nails=(s.nails||0)+1;
          s.spike=1;
        }
        if(o.khSkill==='m_discharge'&&x.tid===t.id)x.discharge=d;
        break;
    }
  }
  function act(g,u,s,o){
    if(o.k!=='t2')return;
    if(s.key==='mage2'&&o.e==='discharge')discharge(g,u,s,o);
    if(s.key==='hunter2'){
      if(o.e==='tox'&&o.n>0&&s.c[3]>=4)s.venom=(s.venom||0)+1;
      if(o.e==='volley'&&g.t+1e-6>=s.locNext){
        s.locNext+=1;
        spear(g,u,s);
      }
    }
  }
  function tick(g,u,s){
    if(s.wolf?.end<=g.t)howl(g,u,s);
    if(s.wave)waves(g,u,s);
    if(s.field?.end<=g.t)detonate(g,u,s);
    if(s.snakes)for(const key in s.snakes){
      const v=s.snakes[key],t=g.byId[v.tid];
      if(!khOrFoe(t)||!t.combat){delete s.snakes[key];continue}
      while(v.next<=g.t&&v.left>0){v.next++;v.left--;khSuQueue(g,u,t,v.dmg,6)}
      if(!v.left)delete s.snakes[key];
    }
    if(s.eyeEnd<=g.t)s.eye=0;
    const n=u.flags.khSu6;
    if(!n)return;
    let info;
    switch(s.key){
      case 'hunter0':
        info=n===1?[s.pairs,4,'扑猎']:n===2?[s.winds,3,'风矢']:[s.star?5:moon(s)<5?moon(s):s.moons,5,'天狼'];
        break;
      case 'hunter1':
        info=n===1?[s.rip?4:s.fangs,4,'撕咬']:n===2?[s.wolves,4,'群狼']:[s.wolf?.n,5,'狼王'];
        break;
      case 'hunter2':
        info=n===1?[s.snakesFired,3,'蛇毒']:n===2?[s.mines,2,'猎雷']:[s.field?.n,6,'猎矛'];
        break;
      case 'mage0':
        info=n===1?[s.flames?2:s.lit,2,'双烛']:n===2?[s.wave?.n,3,'热浪']:[s.pyros,3,'焚天'];
        break;
      case 'mage1':
        info=n===1?[crystals(g,s),3,'霜晶']:n===2?[s.tide,3,'潮眼']:[s.breath,6,'龙息'];
        break;
      case 'mage2':
        info=n===1?[s.returning,2,'回雷']:n===2?[s.nails,3,'雷钉']:[s.drum,3,'夔鼓'];
        break;
    }
    if(info)khV2Gauge(u,info[0]||0,info[1],info[2]);
  }
  return {cost,cast,before,after,guard,mul,hit,act,tick};
})();
