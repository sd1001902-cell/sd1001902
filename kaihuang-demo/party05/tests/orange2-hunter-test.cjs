'use strict';
// node tests/orange2-hunter-test.cjs [index.html]
// 猎人的鹰羽臂鞲、兽王项圈、蛇母毒囊和通用的追风猎氅：文字里的数字、一二三阶、计次、清进度、队友、竞技场、折返箭的窗口和间隔。只用临时角色。
const {readFileSync}=require('node:fs'),{Script}=require('node:vm');
const assert=require('node:assert/strict');
function exercise(){
  SND_ON=false;
  const near=(a,b,why,e=1e-6)=>assert.ok(Math.abs(a-b)<=e,why+'：'+a+' 应为 '+b);
  const words=(key,tier)=>KH_ORANGE_UP[khOrKeyId(key)][tier-1].d;
  // 期望的数都从物品文字里取，文字和代码对不上就会失败
  const num=(key,tier,re)=>{const m=words(key,tier).match(re);assert.ok(m,key+' '+tier+' 阶的文字里没有 '+re);return +m[1]};
  const run=(g,sec)=>{for(let i=Math.round(sec/TICK);i-->0;)tickG(g)};
  const count=(g,kind,u)=>g.ev.filter(e=>e.k==='khOr'&&e.kind===kind&&(!u||e.u===u.id)).length;
  const realMob=mobAI,realBot=botAI;
  mobAI=()=>{};

  function hunter(ti){
    const ch=newChar('seal','human','hunter','猎手'+ti);ch.lv=40;lvLearn(ch);
    for(const tree of botTrees('hunter',ti))for(const t of TREE.hunter[tree].t)for(let i=0;i<t.max;i++)if(!talAdd(ch,t.id))break;
    assert.ok(khMainSet(ch,ti));
    return ch
  }
  const sheets=[0,1,2].map(ti=>charStats(hunter(ti)));
  const flagged=(ti,core,com,flags)=>{
    const f={...sheets[ti].flags,...flags};
    if(core){f.khOrange='hunter'+ti;f.khOrT=core}
    if(com){f.khOrCom='hunter';f.khOrComT=com}
    return {...sheets[ti],flags:f}
  };
  // 野外木桩：不暴击、不回专注、普攻和契兽都停手，只看要量的那一下。n 个敌人排成一条线
  function scene(ti,core=0,com=0,{n=1,flags,auto=false,quiet=true}={}){
    const g=baseG('field',45119,{auto});g.khBasic=false;g.calm=0;g.pull=true;g.rnd=()=>.999;
    const u=mkHero(g,flagged(ti,core,com,flags),-280,0,true),es=[];
    for(let i=0;i<n;i++){const e=mkMob(g,'t_fei',40,i*32,0,{face:0});e.combat=true;e.hp=e.hpMax=1e9;e.kind=i?'mob':'boss';es.push(e)}
    const b=es[0];g.boss=b;u.target=b.id;
    const hush=()=>{if(quiet){u.autoT=99;if(u.pet)u.pet.t=99}};
    if(quiet)u.resRegen=0;
    hush();G=g;
    return {g,u,b,es,hush,
      go(sec){for(let i=Math.round(sec/TICK);i-->0;){hush();tickG(g)}},
      free(){u.gcd=0;u.cast=null;u.queue=null;for(const id of u.sk)if(id&&!SK[id].burst)u.cds[id]=0},
      fire(id,tg=b){releaseSkill(g,u,id,tg,false)}}
  }
  // 一个动作打掉目标多少血
  const loss=(e,fn)=>{const was=e.hp;fn();return was-e.hp};

  /* ---------- 穿在身上就有标记，面板照旧由文字和阶位决定 ---------- */
  {
    const ch=hunter(0),core=ITEM[khOrangeId('hunter',0)],com=ITEM[khOrangeComId('hunter')];
    assert.notEqual(core.slot,com.slot);
    ch.eq[core.slot]=core.id;ch.eq[com.slot]=com.id;
    const f=charStats(ch).flags;
    assert.deepEqual([f.khOrange,f.khOrT,f.khOrCom,f.khOrComT],['hunter0',1,'hunter',1]);
    for(const key of ['hunter0','hunter1','hunter2','hunterC'])assert.equal(typeof KH_ORX[key].hud,'function',key+' 没有状态条');
  }

  /* ---------- 精准 · 鹰羽臂鞲 ---------- */
  const more=1+num('hunter0',1,/再提高 ([\d.]+)%/)/100,plume=num('hunter0',2,/提高 ([\d.]+)%/)/100,top=num('hunter0',2,/最多 ([\d.]+)%/)/100;
  for(const tier of [1,2,3]){
    const cut=num('hunter0',tier>2?3:1,/缩短 ([\d.]+) 秒/);
    // 箭飞到了才算，一发只算一次
    let S=scene(0,tier),{g,u,b}=S,t0=g.t;
    u.cds.h_focus=40;S.fire('h_aim');
    near(u.cds.h_focus,40,'出手时不该先扣');
    S.go(.8);
    near(u.cds.h_focus,40-(g.t-t0)-cut,tier+' 阶瞄射命中缩短贯日冷却');
    // 穿杨是直接伤害，贯穿一排也只按主目标算一次
    S=scene(0,tier,0,{n:3});({g,u,b}=S);
    u.t2s.aimN=2;u.cds.h_focus=40;const hp=S.es.map(e=>e.hp);S.fire('h_aim');
    assert.ok(S.es.every((e,i)=>e.hp<hp[i]),'穿杨应打穿一排');
    near(u.cds.h_focus,40-cut,tier+' 阶穿杨缩短贯日冷却');
    u.cds.h_focus=1;u.t2s.aimN=2;S.fire('h_aim');assert.equal(u.cds.h_focus,0,'冷却不能扣成负数');
    // 目标先倒下，飞在路上的箭落空，不算命中
    u.cds.h_focus=40;t0=g.t;S.fire('h_aim',S.es[1]);kill(g,S.es[1],u);S.go(.8);
    near(u.cds.h_focus,40-(g.t-t0),'落空的箭不该缩短冷却');
    // 别的招不缩短
    u.cds.h_focus=40;t0=g.t;S.fire('h_quick');S.go(.8);near(u.cds.h_focus,40-(g.t-t0),'速射不该缩短贯日冷却');
  }
  {
    // 爆发期间瞄射再加一截，爆发外和别的招不加。穿杨的副目标也算瞄射
    const shoot=(core,burst,id='h_aim')=>{
      const S=scene(0,core,0,{n:2});if(burst)assert.equal(castSk(S.g,S.u,'h_focus'),'ok');
      S.u.t2s.aimN=2;return S.es.map((e,i)=>i?loss(e,()=>{}):0)&&(()=>{const was=S.es.map(e=>e.hp);S.fire(id);S.go(.8);return S.es.map((e,i)=>was[i]-e.hp)})()
    };
    const on=shoot(1,1),off=shoot(0,1);
    on.forEach((v,i)=>near(v/off[i],more,'爆发里瞄射加成',2e-3));
    shoot(1,0).forEach((v,i)=>near(v/shoot(0,0)[i],1,'爆发外瞄射不加',1e-9));
    near(shoot(1,1,'h_pierce')[0]/shoot(0,1,'h_pierce')[0],1,'爆发里穿云箭不加',1e-9)
  }
  {
    // 连羽：穿云箭打中几个敌人就加几成，有上限，下一发瞄射用掉
    const plain=(()=>{const S=scene(0,0,0,{n:7});return loss(S.b,()=>{S.fire('h_aim');S.go(.8)})})();
    for(const n of [1,3,7]){
      const S=scene(0,2,0,{n}),s=()=>khOrState(S.u);
      S.fire('h_pierce');
      const want=Math.min(top,n*plume);near(s().n*plume,want,'穿云箭打中 '+n+' 个');
      assert.ok(khOrStatus(S.g,S.u).value.includes(String(Math.round(want*100))),'状态条应写出加成');
      assert.ok(khOrHot(S.g,S.u).has('h_aim'));
      near(loss(S.b,()=>{S.fire('h_aim');S.go(.8)})/plain,1+want,'连羽加成',2e-3);
      assert.equal(s().n,0,'用掉就清零');
      near(loss(S.b,()=>{S.fire('h_aim');S.go(.8)})/plain,1,'第二发不再加成',2e-3)
    }
    const S=scene(0,1,0,{n:3});S.fire('h_pierce');assert.ok(!khOrState(S.u).n,'一阶没有连羽');
    // 穿杨也吃连羽
    const A=scene(0,3,0,{n:3}),B=scene(0,0);A.fire('h_pierce');A.u.t2s.aimN=B.u.t2s.aimN=2;
    near(loss(A.b,()=>A.fire('h_aim'))/loss(B.b,()=>B.fire('h_aim')),1+3*plume,'穿杨吃连羽',2e-3)
  }

  /* ---------- 驭兽 · 兽王项圈 ---------- */
  const hold=num('hunter1',1,/持续 ([\d.]+) 秒/),cap=num('hunter1',1,/最多 (\d+) 层/);
  for(const tier of [1,2,3]){
    const per=num('hunter1',tier>2?3:1,/(?:伤害|改为)提高 ([\d.]+)%/)/100;
    const S=scene(1,tier),{g,u,b}=S,s=()=>khOrState(u),n=()=>khHunRoar(g,s());
    const kinds=[{raw:1,nocrit:1},{phys:1,nocrit:1,khFang:1},{raw:1,nocrit:1,khPeriodic:'bleed'},{raw:1,nocrit:1,khAuto:1}];
    // 同一个局面里先收起兽鸣打一下，再放回来打一下
    const ratio=o=>{const r=s(),keep=r.until;r.until=-1;const flat=dealDmg(g,u,b,1e6,{...o});r.until=keep;return dealDmg(g,u,b,1e6,{...o})/flat};
    for(let i=1;i<=cap+2;i++){
      S.free();S.fire('h_quick');S.go(.5);
      assert.equal(n(),Math.min(i,cap),'第 '+i+' 发速射后的层数');
      for(const o of kinds)near(ratio(o),1+per*n(),tier+' 阶兽鸣 '+n()+' 层，人和契兽的伤害',1e-5);
    }
    assert.equal(count(g,'howl',u),1,'叠满只报一次画面');
    const st=khOrStatus(g,u);assert.equal(st.steps,cap);near(st.fraction,1,'状态条满格');assert.ok(st.d.includes('兽鸣 '+cap+' 层'));
    // 持续时间从最后一次命中算起
    const left=s().until-g.t;S.go(left-.1);assert.equal(n(),cap);S.go(.2);assert.equal(n(),0,'兽鸣到时散掉');
    assert.ok(left<=hold&&left>hold-1);
    near(ratio(kinds[0]),1,'散掉以后没有加成',1e-5);
  }
  {
    // 一次出手两支箭只叠一层，打在两个敌人身上也一样。毒每跳、呼应都不叠
    for(const n of [1,2]){
      const S=scene(1,1,0,{n,flags:{t_twinshot:1}});
      S.fire('h_quick');
      assert.equal(S.g.proj.filter(p=>p.s===S.u.id).length,2);
      S.go(.8);assert.equal(khHunRoar(S.g,khOrState(S.u)),1,'双箭只叠一层');
      S.go(5);assert.equal(khHunRoar(S.g,khOrState(S.u)),1,'毒每跳不叠层');
      S.free();S.fire('h_quick');S.go(.8);assert.equal(khHunRoar(S.g,khOrState(S.u)),2)
    }
    // 瞄射、普攻不叠
    const S=scene(1,1);S.fire('h_aim');S.go(.8);S.u.autoT=0;tickG(S.g);S.go(.8);assert.equal(khHunRoar(S.g,khOrState(S.u)),0)
  }
  for(const tier of [1,2,3]){
    // 二阶：兽群奔袭期间扑咬不耗专注
    const S=scene(1,tier),{g,u}=S,full=khSkillCost(g,u,'h_bite');assert.ok(full>0);
    u.res=60;assert.equal(castSk(g,u,'h_pack'),'ok');
    assert.equal(khSkillCost(g,u,'h_bite'),tier>1?0:full);
    assert.equal(castSk(g,u,'h_bite'),'ok');assert.equal(u.res,60-(tier>1?0:full),tier+' 阶爆发里的扑咬');
    assert.ok(khSkillCost(g,u,'h_quick')>0,'别的招照常耗专注');
    S.free();assert.equal(khOrHot(g,u).has('h_bite'),tier>1);
    S.go(SK.h_pack.dur);assert.equal(khSkillCost(g,u,'h_bite'),full,'爆发结束恢复')
  }

  /* ---------- 游猎 · 蛇母毒囊 ---------- */
  assert.match(words('hunter2',1),/冷却减半/);
  const extra=num('hunter2',1,/多 ([\d.]+) 秒/),eyeT=num('hunter2',2,/([\d.]+) 秒内/),eye=num('hunter2',2,/提高 ([\d.]+) 个百分点/)/100,back=num('hunter2',3,/回 ([\d.]+) 点/);
  for(const tier of [0,1,2,3]){
    const S=scene(2,tier),{g,u}=S,dur=SK.h_gale.dur+(tier?extra:0);
    assert.equal(castSk(g,u,'h_gale'),'ok');
    near(u.cds.h_gale,SK.h_gale.cd*(tier?.5:1),tier+' 阶游击冷却');near(khBurstLeft(g),dur,tier+' 阶游击时长');
    near(khOrCd(g,u,'h_bomb'),skv(u,'h_bomb','cd'),'别的招冷却不变');
    S.go(SK.h_gale.dur-.1);assert.equal(count(g,'gale'),0);
    S.go(.3);assert.equal(count(g,'gale'),tier?1:0,'进到多出来的那一段报一次画面');
    if(!tier){assert.equal(khBurstKey(g,u),'');continue}
    S.go(extra-.4);assert.equal(khBurstKey(g,u),'h_gale');S.go(.3);assert.equal(khBurstKey(g,u),'');assert.equal(count(g,'gale'),1);
    S.go(SK.h_gale.cd*.5-dur);assert.equal(castSk(g,u,'h_gale'),'ok','冷却减半后能接着开')
  }
  for(const tier of [1,2,3]){
    // 蛇瞳按目标和主人分开记。陷阱落地即爆的那种也算
    for(const now of [0,1]){
      const S=scene(2,tier,0,{n:3}),{g,u,es}=S,far=mkMob(g,'t_fei',40,900,0,{});far.combat=true;far.hp=far.hpMax=1e9;
      botAI=()=>{};
      const mate=mkHero(g,flagged(2,tier,0),-300,40,false),ch=e=>critChance(g,u,e,{}),was=ch(es[0]);
      u.res=10;
      if(now)khArcTrap(g,u,es[0],1,{data:{}});else{S.fire('h_bomb');S.go(1.1)}
      for(const e of es)near(ch(e)-was,tier>1?eye:0,tier+' 阶蛇瞳');
      near(ch(far),was,'没炸到的没有蛇瞳');near(critChance(g,mate,es[0],{}),critChance(g,mate,far,{}),'别人的蛇瞳不借给队友');
      assert.equal(u.res,10+(tier>2?back:0),tier+' 阶一次陷阱只回一次专注');
      S.go(eyeT-.2);near(ch(es[0])-was,tier>1?eye:0,'蛇瞳还在');S.go(.4);near(ch(es[0]),was,'蛇瞳到时散掉');
      botAI=realBot
    }
    // 主目标走开了，炸到旁边的不回专注
    const S=scene(2,tier,0,{n:2}),{g,u,es}=S;u.res=10;S.fire('h_bomb');es[0].x=700;S.go(1.1);
    assert.ok(es[1].hp<es[1].hpMax);assert.equal(u.res,10,'没炸中主目标不回专注')
  }

  /* ---------- 通用 · 追风猎氅。走手机按键那条路：press → 按键列表 → 下一拍 castSk ---------- */
  const edge=num('hunterC',1,/后 ([\d.]+) 秒内/),every=num('hunterC',1,/每 ([\d.]+) 秒一次/),refund=num('hunterC',2,/回 ([\d.]+) 点/),stay=num('hunterC',3,/翻滚后 ([\d.]+) 秒/);
  const power=[1,1,3].map(t=>num('hunterC',t,/([\d.]+)%/)/100);
  SCREEN='play';PAUSED=false;
  const hand=S=>{S.g.bar=S.u.sk;return id=>{G=S.g;S.hush();press(S.u.sk.indexOf(id));tickG(S.g)}};
  // 放一发速射，隔 ticks 拍再按，看有没有射出折返箭
  function second(com,ticks,prep,opt){
    const S=scene(0,0,com,opt),tap=hand(S);
    tap('h_quick');assert.ok(S.u.cds.h_quick>0,'第一下是普通速射');assert.equal(count(S.g,'return'),0);
    prep?.(S);
    for(let i=1;i<ticks;i++){S.hush();tickG(S.g)}
    tap('h_quick');return {...S,shot:count(S.g,'return')}
  }
  const T=sec=>Math.round(sec/TICK);
  for(const com of [1,2,3]){
    assert.equal(second(com,1).shot,0,'手抖连点不算');assert.equal(second(com,T(.2)-1).shot,0);
    assert.equal(second(com,T(.2)).shot,1,'0.2 秒起能按');assert.equal(second(com,T(edge)).shot,1,edge+' 秒整还能按');assert.equal(second(com,T(edge)+1).shot,0,'过了窗口');
  }
  assert.equal(second(0,T(1)).shot,0,'没穿就没有折返箭');
  for(const com of [1,2,3]){
    // 不占公共冷却、不耗专注、冷却中照样射、读条不断，伤害是普通速射的几成
    const S=scene(0,0,com),{g,u,b}=S,tap=hand(S);u.pet&&(u.pet=null);
    const plain=(()=>{const Q=scene(0);Q.u.pet=null;return loss(Q.b,()=>{Q.fire('h_quick');Q.go(.5)})})();
    tap('h_quick');S.go(1.1);u.res=50;assert.equal(castSk(g,u,'h_aim',true),'ok');
    const cast=u.cast,gcd=u.gcd,cds=u.cds.h_quick,k=TICK;assert.ok(cast&&cds>0);u.res=50;g.ev.length=0;
    b.buffs.length=0;const lost=loss(b,()=>tap('h_quick')),e=g.ev.find(e=>e.k==='khOr'&&e.kind==='return');
    assert.ok(e,com+' 阶读条中能射折返箭');assert.equal(u.cast,cast,'读条不断');near(u.gcd,gcd-k,'公共冷却不变');near(u.cds.h_quick,cds-k,'速射冷却不变');
    assert.equal(u.res,50+(com>1?refund:0),com+' 阶专注');assert.ok(!g.ev.some(e=>e.k==='fail'),'不该报冷却中');
    near(lost/plain,power[com-1],com+' 阶折返箭伤害',2e-3);
    assert.deepEqual([e.x,e.y,e.fx,e.fy,e.t,e.u],[b.x,b.y,u.x,u.y,b.id,u.id]);
    near(ledOf(g.led,u.id).d.khor_common_hunter,lost,'伤害统计记在这件名下');
    S.go(1);assert.equal(u.cast,null);assert.ok(g.ev.some(e=>e.k==='sk'&&e.id==='h_aim'),'瞄射照常放出')
  }
  {
    // 间隔：从射出那一下算起
    for(const [wait,want] of [[T(every)-1,0],[T(every),1]]){
      const S=scene(0,0,1),tap=hand(S);
      tap('h_quick');S.go(.5);tap('h_quick');assert.equal(count(S.g,'return'),1);
      for(let i=0;i<wait-T(1)-1;i++){S.hush();tickG(S.g)}
      S.free();tap('h_quick');assert.equal(count(S.g,'return'),1,'间隔里按的是普通速射');assert.ok(S.u.cds.h_quick>0);
      S.go(1-TICK);tap('h_quick');
      assert.equal(count(S.g,'return'),1+want,'折返箭间隔第 '+wait+' 拍')
    }
    // 一次机会只射一箭
    const S=second(1,T(.5));for(let i=0;i<20;i++){press(S.u.sk.indexOf('h_quick'));S.hush();tickG(S.g)}assert.equal(count(S.g,'return'),1)
  }
  {
    // 二阶：原目标倒下就近找交战中的敌人。不碰没开打的、射程外的。原目标还在就不换
    const crowd=S=>{
      const add=(x,y,combat)=>{const e=mkMob(S.g,'t_fei',40,x,y,{face:0});e.kind='mob';e.combat=combat;e.hp=e.hpMax=1e9;return e};
      S.idle=add(-200,0,false);S.close=add(-150,30,true);S.other=add(-60,-30,true);S.away=add(900,0,true);
    };
    const hit=S=>S.g.ev.find(e=>e.k==='khOr'&&e.kind==='return')?.t;
    let S;assert.equal(hit(second(2,T(1),crowd)),2,'原目标还站着就打它');
    for(const com of [1,2,3]){
      S=second(com,T(1),S=>{crowd(S);kill(S.g,S.b,S.u)});
      assert.equal(hit(S),com>1?S.close.id:undefined,com+' 阶原目标倒下');
    }
    S=second(2,T(1),S=>{crowd(S);kill(S.g,S.b,S.u);S.close.combat=S.other.combat=false});assert.equal(S.shot,0,'射程外和没开打的不找')
  }
  for(const com of [2,3]){
    // 三阶：窗口内翻滚，机会留到翻滚后几秒。窗口过了再翻不算
    const roll=(at,after)=>{const S=scene(0,0,com),tap=hand(S);tap('h_quick');S.go(at-TICK);tap('h_roll');for(let i=1;i<after;i++){S.hush();tickG(S.g)}tap('h_quick');return count(S.g,'return')};
    assert.equal(roll(1,T(stay)),com>2?1:0,com+' 阶翻滚续窗口');assert.equal(roll(edge,T(stay)),com>2?1:0);
    assert.equal(roll(1,T(stay)+1),0);assert.equal(roll(edge+.1,2),0,'窗口过了再翻不续')
  }
  {
    // 只有全自动替玩家补。基础自动、手动、推着摇杆接管时都不替
    const watch=(auto,basic,push)=>{
      const S=scene(0,0,1,{auto,quiet:false});S.g.khBasic=basic;let n=0,q=0;
      if(!auto){S.g.bar=S.u.sk;press(S.u.sk.indexOf('h_quick'))}
      for(let i=0;i<T(12);i++){if(push)S.g.input.mx=.01+(i%2?.5:-.5);tickG(S.g);for(const e of S.g.ev){if(e.k==='khOr'&&e.kind==='return')n++;if(e.k==='sk'&&e.id==='h_quick')q++}S.g.ev.length=0}
      assert.ok(auto&&!push?q>1:q===(push&&auto?0:1),'速射出手 '+q);return n
    };
    assert.equal(watch(true,false,false),2,'全自动 12 秒补两箭');assert.equal(watch(false,true,false),0);assert.equal(watch(false,false,false),0);assert.equal(watch(true,false,true),0);
    // 自己排队的速射、按住连放都不算手按
    const S=scene(0,0,1);hand(S)('h_quick');S.go(.5);assert.equal(castSk(S.g,S.u,'h_quick',false),'cd');assert.equal(count(S.g,'return'),0);
    // 晕住时不射，机会还留着
    S.u.khFocus={n:4};S.u.stun=.2;hand(S)('h_quick');assert.equal(count(S.g,'return'),0);assert.ok(S.u.khFocus);
    S.go(.3);hand(S)('h_quick');assert.equal(count(S.g,'return'),1);assert.ok(!S.u.khFocus,'手动折返箭成功也要重计基础自动')
  }
  for(const ti of [0,1,2]){
    // 折返箭自己不再触发核心橙、套装和主修强化
    const S=scene(ti,3,3,{flags:{khSu2:3,khSu4:3,khSu6:3,khSuC:[0,0,0,6]}}),{g,u}=S,tap=hand(S);
    tap('h_quick');S.go(.8);u.cds.h_focus=30;
    const state=()=>JSON.stringify([u.khOr.n,u.khOr.until,u.khOr.eyes,u.khSu?.shoot,u.khSu?.fangs,u.khSu?.strong,u.khSu?.field,u.khSu?.follow,u.khSu?.moon,g.khPathState?.s,!!g.khProc,g.proj.length,u.steady]);
    const calls=[],core=KH_ORX['hunter'+ti],keep=core.hit,mul=core.mul;core.hit=(...a)=>{calls.push('hit');return keep?.(...a)};core.mul=(...a)=>{calls.push('mul');return mul?.(...a)};
    const was=state(),cd=u.cds.h_focus;
    try{tap('h_quick')}finally{core.hit=keep;if(mul)core.mul=mul;else delete core.mul}
    assert.equal(count(g,'return'),1);assert.deepEqual(calls,[]);assert.equal(state(),was,TREE.hunter[ti].n+' 的进度被折返箭动了');near(u.cds.h_focus,cd-TICK,'折返箭不缩短贯日冷却');
  }
  {
    // 状态条和按键：窗口里亮速射、换名字，其余时间不亮。看状态不改进度
    const S=scene(0,1,1),{g,u}=S,tap=hand(S),h=()=>KH_ORX.hunterC.hud(g,u,khOrCState(u)),frozen=()=>JSON.stringify([u.khOr,u.khOrC]);
    assert.equal(h().value,'就绪');assert.ok(!h().hot);tap('h_quick');assert.ok(!h().swap,'0.2 秒前不亮');S.go(.3);
    const was=frozen();
    assert.deepEqual([h().hot,h().swap],[['h_quick'],{h_quick:{n:'折返箭'}}]);assert.ok(khOrHot(g,u).has('h_quick'));
    for(const common of [false,true]){const st=khOrStatus(g,u,common);assert.ok(st&&typeof st.value==='string'&&st.fraction>=0&&st.fraction<=1&&st.hue)}
    assert.equal(frozen(),was);tap('h_quick');assert.ok(!h().swap&&!h().hot);assert.equal(h().value,every+'秒');
    for(const key of ['hunter0','hunter1','hunter2','hunterC'])for(const tier of [1,2,3])assert.ok(KH_ORX[key].hud(g,u,khOrFresh(key,tier)).label.length<=3,key+' 空进度也能画')
  }

  /* ---------- 清进度：换主修、倒下、重打 ---------- */
  {
    const fill=()=>{const S=scene(1,3,3),{g,u}=S;S.fire('h_quick');S.go(.5);assert.ok(u.khOr.n&&u.khOrC.until>g.t);return S};
    let S=fill();refreshHero(S.g,flagged(0,3,3));assert.ok(!S.u.khOr&&!S.u.khOrC,'换主修');tickG(S.g);assert.equal(khOrState(S.u).key,'hunter0');assert.equal(khOrState(S.u).n,0);
    S=fill();refreshHero(S.g,flagged(1,2,3));assert.ok(!S.u.khOr&&!S.u.khOrC,'换阶位');
    S=fill();refreshHero(S.g,flagged(1,0,0));tickG(S.g);assert.ok(!S.u.khOr&&!S.u.khOrC,'脱下');
    S=fill();kill(S.g,S.u,S.b);tickG(S.g);assert.ok(!S.u.khOr&&!S.u.khOrC,'倒下');assert.equal(khOrStatus(S.g,S.u),undefined);
    S=fill();ev(S.g,{k:'wipe'});assert.ok(!S.u.khOr&&!S.u.khOrC,'团灭重打')
  }

  /* ---------- 两个同主修互不影响 ---------- */
  {
    botAI=()=>{};
    const pair=ti=>{const S=scene(ti,3),m=mkHero(S.g,flagged(ti,1,0),-300,60,false);m.target=S.b.id;m.autoT=99;m.resRegen=0;if(m.pet)m.pet.t=99;
      S.mate=m;S.wait=sec=>{for(let i=T(sec);i-->0;){S.hush();m.autoT=99;if(m.pet)m.pet.t=99;tickG(S.g)}};S.wait(TICK);return S};
    let S=pair(0);S.u.cds.h_focus=S.mate.cds.h_focus=40;const t0=S.g.t;releaseSkill(S.g,S.mate,'h_aim',S.b,false);S.wait(.8);
    near(S.u.cds.h_focus,40-(S.g.t-t0),'队友的瞄射不缩短玩家的贯日');near(S.mate.cds.h_focus,40-(S.g.t-t0)-num('hunter0',1,/缩短 ([\d.]+) 秒/),'队友按自己的一阶算');
    S=pair(1);for(let i=0;i<3;i++){releaseSkill(S.g,S.mate,'h_quick',S.b,false);S.wait(.5)}releaseSkill(S.g,S.u,'h_quick',S.b,false);S.wait(.5);
    assert.deepEqual([khHunRoar(S.g,S.u.khOr),khHunRoar(S.g,S.mate.khOr)],[1,3]);
    S=pair(2);releaseSkill(S.g,S.u,'h_bomb',S.b,false);S.wait(1.1);assert.ok(S.u.khOr.eyes[S.b.id]>S.g.t);assert.ok(!S.mate.khOr?.eyes);
    assert.ok(!S.mate.khOrC,'仅核心橙的队友没有折返箭');
    // 解锁通用橙的队友自动补箭。玩家的手动与基础自动不代射，双方不共享窗口。
    for(const basic of [false,true])for(const tier of [1,2,3]){
      S=pair(1);S.g.khBasic=basic;S.g.manual=true;
      for(const u of [S.u,S.mate]){
        u.flags={...u.flags,khOrCom:'hunter',khOrComT:tier};u.res=50;u.gcd=5;
        releaseSkill(S.g,u,'h_quick',S.b,false)
      }
      S.wait(.1);assert.equal(count(S.g,'return'),0);S.wait(.5);
      assert.equal(count(S.g,'return',S.u),0);assert.equal(count(S.g,'return',S.mate),1);
      assert.ok(S.u.khOrC.until>S.g.t&&S.mate.khOrC.rest>S.g.t);
      releaseSkill(S.g,S.mate,'h_quick',S.b,false);S.wait(.6);
      assert.equal(count(S.g,'return',S.mate),1,'队友受折返箭内置冷却限制')
    }
    botAI=realBot
  }

  /* ---------- 电脑队友：真的打五人本首领，一阶核心三件都起作用 ---------- */
  {
    const name=BOT_NAME.hunter,me=newChar('seal','human','priest','领队');me.lv=40;lvLearn(me);
    const fight=(ti,orange)=>{
      let k=0;while(botTree('hunter','猎'+k)!==ti)k++;BOT_NAME.hunter='猎'+k;
      const g=G=newDungeon(charStats(me),'tiangui',4111,{});const at=(g,zone)=>{const b=twLevelBosses(g);for(const x of b)g.tw.beaten[x.i]=x.zone<zone;g.tw.retryRoom=rooms.findIndex(r=>r.zone===zone);setupStage(g,0,false);const e=g.tw.packs[b.find(x=>x.zone===zone).i][0];g.player.target=e.id;return e};const foe=at(g,15);engage(g,foe,g.player);g.khBasic=false;
      const u=g.party.find(v=>v.cls==='hunter'),b=g.boss;assert.equal(u.kind,'bot');
      u.flags={...u.flags};delete u.flags.khOrange;if(orange){u.flags.khOrange='hunter'+ti;u.flags.khOrT=1}
      b.hp=b.hpMax=1e9;b.combat=true;b.combatT=g.t;g.pull=true;g.pullT=g.t;
      const seen={},burst=[];
      for(let i=0;i<T(75);i++){
        tickG(g);
        for(const e of g.ev)if(e.u===u.id){if(e.k==='khOr')seen[e.kind]=(seen[e.kind]||0)+1;if(e.k==='khBurst')burst.push(g.t)}
        g.ev.length=0
      }
      return {g,u,b,seen,burst,dmg:u.dmg}
    };
    try{
      for(const ti of [0,1,2]){
        const on=fight(ti,1),off=fight(ti,0);
        // 游猎的爆发靠走位出伤害，首领不出招时人站着不动，这里只看爆发的次数和时长
        if(ti<2)assert.ok(on.dmg>off.dmg*1.04,TREE.hunter[ti].n+' 队友带上核心橙应更疼 '+(on.dmg/off.dmg).toFixed(3));
        if(ti===1){assert.equal(khHunRoar(G,off.u.khOr||{}),0);assert.ok(on.seen.howl>=1);assert.equal(on.burst.length,off.burst.length)}
        else{assert.ok(on.burst.length>off.burst.length,TREE.hunter[ti].n+' 爆发应更勤');assert.ok(on.burst[1]-on.burst[0]<45)}
        if(ti===2){near(on.burst[1]-on.burst[0],SK.h_gale.cd*.5,'队友游击间隔',.5);assert.ok(on.seen.gale>=2)}
        assert.ok(!on.seen.return,'仅穿核心的队友没有折返箭')
      }
      // 游击期间队友被迫走位：速射和瞬发的瞄射轮着放，不停手
      const {g,u,b}=fight(2,1),cast=[];
      g.proj.length=0;u.khBurst={id:'h_gale',owner:u.id,until:g.t+15,next:0,hits:0,sum:0};u.steady=0;
      for(let i=0;i<6;i++){
        u.gcd=0;u.cast=null;u.res=100;u.mx=1;u.my=0;u.target=b.id;for(const id of u.sk)if(id&&id!=='h_gale')u.cds[id]=id==='h_quick'?0:9;u.cds.h_aim=0;
        g.ev.length=0;assert.equal(khOrWant(g,u,b,[b],false),false,'五人本不走旧队友分支');
        assert.equal(khHunterAI(g,u,b,[b],false),true);assert.equal(u.cast,null,'走位时不读条');cast.push(...g.ev.filter(e=>e.k==='sk'&&e.u===u.id).map(e=>e.id))
      }
      assert.deepEqual(cast,['h_quick','h_aim','h_quick','h_aim','h_quick','h_aim']);u.gcd=0;assert.equal(khOrWant(g,u,b,[b],true),false,'站定时照原来的顺序')
    }finally{BOT_NAME.hunter=name}
  }

  /* ---------- 竞技场、战场：带不带橙装，局面一位不差 ---------- */
  mobAI=realMob;
  for(const ti of [0,1,2]){
    const mark=(orange,make)=>{
      const ps=flagged(ti,orange?3:0,orange?3:0);ps.atw=[22,9,8];
      const g=make(ps,flagged(0,0,0));g.auto=true;G=g;
      for(let i=0;i<T(25);i++){if(i%20===7)g.input.press.push(1);tickG(g);assert.ok(!g.ev.some(e=>e.k==='khOr'));g.ev.length=0}
      const u=g.player;assert.ok(!khOrReady(g,u)&&!u.khOr&&!u.khOrC);assert.equal(khOrStatus(g,u),undefined);
      near(khOrFold(g,u,'cd',60,'h_gale'),60,'冷却不变');return fightHash(g)
    };
    const duel=(a,b)=>newArena(a,{...b,atw:[22,9,8]},42,{}),field=(a,b)=>newBg([a],[b],42,{});
    assert.equal(mark(1,duel),mark(0,duel),'竞技场');assert.equal(mark(1,field),mark(0,field),'战场')
  }
  console.log('通过 · 鹰羽臂鞲、兽王项圈、蛇母毒囊、追风猎氅：文字和数字一致，一二三阶、一次出手算一次、窗口边界和间隔、清进度、同主修互不影响、队友触发、对战不生效')
}
const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert.ok(js,'没找到游戏入口');
const disk=new Map(),env={assert,console,window:{addEventListener(){}},setInterval(){},navigator:{connection:{saveData:false}},
  document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}}},
  localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)}};
new Script(js.replace('/* party05-end */',()=>';('+exercise.toString()+')();'),{filename:file}).runInNewContext(env,{timeout:60000});
