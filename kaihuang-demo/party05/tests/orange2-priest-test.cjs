'use strict';
// node tests/orange2-priest-test.cjs [index.html]。牧师四件橙装：文字和数字、一二三阶、触发和清空、自动出招、电脑队友、竞技场隔离。
// 只用内存里的临时角色，不写真实存档。
const {readFileSync}=require('node:fs'),{Script}=require('node:vm');
const assert=require('node:assert/strict');
function exercise(){
  const realBot=botAI;
  mobAI=()=>{};
  // 两件橙装都穿在身上，只切换效果开关，面板完全一样
  function hero(ti,core,com){
    const ch=Object.assign(newChar('seal','human','priest','检查'+ti),{lv:40});
    for(const branch of botTrees('priest',ti))for(const t of TREE.priest[branch].t)
      for(let i=0;i<t.max;i++)if(!talAdd(ch,t.id))break;
    assert.ok(khMainSet(ch,ti));
    const a=khOrangeId('priest',ti),b=khOrangeComId('priest');
    ch.eq[ITEM[a].slot]=a;ch.eq[ITEM[b].slot]=b;ch.khOrT={[a]:core||1,[b]:com||1};
    const st=charStats(ch);
    assert.equal(st.flags.khOrange,'priest'+ti);assert.equal(st.flags.khOrCom,'priest');
    assert.equal(st.flags.khOrT,core||1);assert.equal(st.flags.khOrComT,com||1);
    if(!core){delete st.flags.khOrange;delete st.flags.khOrT}
    if(!com){delete st.flags.khOrCom;delete st.flags.khOrComT}
    return st
  }
  function scene(ti,{core=1,com=0,mates=0,mateCore=0,auto=false,ai=false}={}){
    botAI=ai?realBot:()=>{};
    const g=baseG('field',777,{auto}),p=mkHero(g,hero(ti,core,com),0,0,true),m=[],log=[];
    for(let i=0;i<mates;i++)m.push(mkHero(g,{...hero(ti,mateCore,0),name:'队友'+i},30+i*12,40,false));
    const b=mkMob(g,'t_fei',40,120,0);
    b.hp=b.hpMax=1e9;b.combat=true;b.combatT=0;b.target=p.id;p.target=b.id;
    g.boss=b;g.pull=true;g.calm=0;g.manual=!auto;
    for(const u of g.party)u.crit=-9;      // 不暴击，数字才对得上
    const step=(sec,hook)=>{for(let i=Math.round(sec/TICK);i-->0;){hook?.();tickG(g);log.push(...g.ev);g.ev.length=0}};
    const take=()=>{log.push(...g.ev);g.ev.length=0;return log};
    return {g,p,m,b,log,step,s:()=>khOrState(p),c:()=>khOrCState(p),
      kinds:k=>take().filter(e=>e.k==='khOr'&&e.kind===k),
      casts:id=>take().filter(e=>e.k==='sk'&&e.u===p.id&&e.id===id).length,
      read(id){assert.equal(castSk(g,p,id,true),'ok');assert.ok(p.cast,id+' 应该读条');step(2.4,()=>{if(!p.cast)p.gcd=0});assert.ok(!p.cast)}}
  }
  const doom=(g,b,p)=>dealDmg(g,b,p,1e9,{raw:1});
  const near=(a,b,e,why)=>assert.ok(Math.abs(a-b)<=e,(why||'')+' '+a+' ≠ '+b);

  // —— 文字里的数字和代码里的一致 ——
  {
    const T=[0,1,2].map(ti=>KH_ORANGE_UP[khOrangeId('priest',ti)].map(x=>x.d)),C=KH_ORANGE_UP[khOrangeComId('priest')].map(x=>x.d);
    const has=(s,...a)=>{for(const x of a)assert.ok(s.includes(x),s+' 缺 '+x)};
    const {spirit,atone,lamp,calm}=KH_PRI,pc=v=>Math.round(v*100)+'%',cn='零一两三四五六七八九';
    has(T[0][0],'灵体 '+spirit.sec+' 秒',pc(spirit.rise[0])+' 生命','自己一条命','每场战斗一次');
    has(T[0][1],'抚慰多持续 '+spirit.hot+' 秒');has(T[0][2],cn[spirit.need[2]*10]+'成',pc(spirit.rise[2])+' 生命');
    has(T[1][0],atone.sec+' 秒',pc(atone.back[0]));has(T[1][1],'缩短 '+atone.bell+' 秒');has(T[1][2],pc(atone.back[2]));
    has(T[2][0],'存 '+lamp.cap+' 次',cn[lamp.burn]+'倍','不会消失');
    has(T[2][1],'提高 '+pc(lamp.step),'最多 '+lamp.max+' 层');has(T[2][2],'每 '+lamp.back[2]+' 秒回 1 次');
    has(C[0],'读完 '+calm.need+' 次',calm.sec[0]+' 秒');has(C[1],calm.sec[1]+' 秒','回 '+calm.res+' 点法力');has(C[2],'多算 1 次');
    assert.deepEqual([spirit.need[1],spirit.rise[1],atone.back[1],lamp.back[1]],[spirit.need[0],spirit.rise[0],atone.back[0],lamp.back[0]]);
    assert.equal(lamp.back[0],SK.p_soulburn.cd);assert.equal(calm.sec[2],calm.sec[1]);
  }

  // —— 青莲坠：进灵体、打不死、不耗蓝、攒够站起来、没攒够倒下、每场一次 ——
  for(const tier of [1,2,3])for(const enough of [true,false]){
    const {g,p,m,b,step,s,kinds,log}=scene(0,{core:tier,mates:2}),C=KH_PRI.spirit;
    step(.1);
    b.threat[p.id]=9e5;b.threat[m[0].id]=100;m[0].hpMax=1e8;m[0].hp=1;p.res=400;p.stun=2;
    doom(g,b,p);
    assert.ok(p.alive);assert.equal(p.hp,1);assert.equal(p.stun,0);assert.equal(kinds('spirit').length,1);
    near(s().until-g.t,C.sec,1e-6,'灵体时长');
    assert.equal(b.threat[p.id],0);assert.equal(pickTarget(g,b),m[0],'首领改打别人');
    // 普攻、比例伤害、地面招、反弹、持续伤害都打不死
    addBuff(p,'dot',4,{pct:.9,acc:0});
    addZone(g,{kind:'circle',x:p.x,y:p.y,r:20,t:.2,dmg:1e9,s:b.id,n:'地面招'});
    step(2,()=>{doom(g,b,p);dealDmg(g,b,p,1e9,{phys:1,melee:1});raidHit(g,b,p,4);dealDmg(g,b,p,1e6,{raw:1,khEcho:1})});
    assert.ok(p.alive,'灵体期间打不死');
    // 照常移动、施法，不耗法力
    const x=p.x,res=p.res;g.input.mx=1;step(.4);g.input.mx=0;step(.05);assert.ok(p.x>x+20);
    p.ftarget=m[1].id;p.gcd=0;
    assert.equal(khSkillCost(g,p,'p_mend'),0);
    assert.equal(castSk(g,p,'p_hot',true),'ok');assert.ok(hasBuff(m[1],'hot',p.id));
    p.gcd=0;assert.equal(castSk(g,p,'p_mend',true),'ok');step(2);assert.ok(!p.cast);assert.ok(p.res>=res);
    // 别的橙装补的治疗不算进来
    const before=s().sum;khOrHealTo(g,p,m[0],777,s());assert.equal(s().sum,before);
    const need=p.hpMax*C.need[tier-1];
    s().sum=0;healU(g,p,m[0],need*(enough?1:.9),1);
    near(s().sum,need*(enough?1:.9),1);
    assert.match(khOrStatus(g,p).value,/秒$/);assert.ok(khOrHot(g,p).has('p_mend'));
    const left=s().until-g.t;p.hp=1;step(left-.1);assert.ok(p.alive);assert.ok(khSpirit(g,s()));
    s().sum=enough?need:need*.9;p.hp=1;step(.2);
    assert.equal(p.alive,enough,tier+' 阶攒'+(enough?'够':'不够'));
    assert.equal(kinds('rise').length,enough?1:0);
    if(!enough){assert.ok(log.some(e=>e.k==='die'&&e.u===p.id));step(.1);assert.equal(p.khOr,null,'倒下清进度');continue}
    near(p.hp,p.hpMax*C.rise[tier-1],p.hpMax*.02,'站起来的生命');
    doom(g,b,p);assert.equal(p.alive,false,'每场战斗只有一次')
  }
  {
    // 队友把他奶满也能站起来，奶上来的生命留着
    const {g,p,m,b,step,s}=scene(0,{mates:1});step(.1);doom(g,b,p);
    healU(g,m[0],p,p.hpMax,1);assert.equal(s().sum,0);step(10.1);
    assert.ok(p.alive);assert.ok(p.hp>p.hpMax*.99)
  }
  {
    // 仗打完了直接站起来，下一场又能用。换场景也重新算
    const {g,p,b,step,s}=scene(0);step(.1);doom(g,b,p);step(1);
    b.combat=false;step(.1);assert.ok(!khSpirit(g,s()));assert.ok(p.alive&&p.hp>=Math.round(p.hpMax*.4));
    b.combat=true;doom(g,b,p);assert.ok(p.alive,'脱战重置');
    khOrReset(g);assert.equal(p.khOr,null);doom(g,b,p);assert.ok(p.alive&&khSpirit(g,s()),'换场景重置')
  }
  {
    // 团灭机制直接判死，不化灵体。灵体里碰上团灭也一样
    const {g,p,b,step,kinds}=scene(0);step(.1);
    g.night={b:b.id,type:'nt_wolf',marks:[],lines:[],zones:[]};ntWipe(g,'测试');
    assert.equal(p.alive,false);assert.equal(kinds('spirit').length,0);
    const q=scene(0);q.step(.1);doom(q.g,q.b,q.p);kill(q.g,q.p,q.b);assert.equal(q.p.alive,false)
  }
  for(const tier of [1,2]){
    // 二阶：抚慰、群愈挂上的抚慰都多 4 秒，还没到期的不被误加
    const {g,p,m}=scene(0,{core:tier,mates:2}),full=8+skb(p,'p_hot','dur'),add=tier>1?KH_PRI.spirit.hot:0;
    p.ftarget=m[0].id;assert.equal(castSk(g,p,'p_hot',true),'ok');
    assert.equal(hasBuff(m[0],'hot').t,full+add);
    hasBuff(m[0],'hot').t=full+1;p.gcd=0;p.stk=null;
    releaseSkill(g,p,'p_prayer',p);assert.equal(hasBuff(m[0],'hot').t,full+1);assert.ok(!hasBuff(m[1],'hot'));
    p.stk={id:'spring',n:10,t:30};releaseSkill(g,p,'p_prayer',p);
    for(const u of g.party)assert.equal(hasBuff(u,'hot').t,full+add)
  }
  {
    // 灵体里的自动出招：不费法力，先奶伤得最重的队友，攒够站起来
    const {g,p,m,b,step,kinds}=scene(0,{auto:true,mates:2,ai:true});
    step(.1);for(const u of m)u.hp=u.hpMax*.4;p.res=0;doom(g,b,p);const was=m.map(u=>u.hp);
    step(10.2);assert.ok(p.alive);assert.equal(kinds('rise').length,1);
    assert.ok(m.some((u,i)=>u.hp>was[i]))
  }

  // —— 金钟残片：标记、回血、二三阶 ——
  for(const tier of [1,2,3]){
    const {g,p,m,b,step,s,kinds}=scene(1,{core:tier,mates:3});step(.1);
    for(const u of g.party)u.hp=Math.round(u.hpMax*.3);
    const cast=u=>{p.ftarget=u.id;p.gcd=0;p.cds.p_ward=0;p.res=p.resMax;assert.equal(castSk(g,p,'p_ward',true),'ok')};
    const smite=()=>{const hp=g.party.map(u=>u.hp),d=dealDmg(g,p,b,500,{raw:1,khSkill:'p_smite'});return [d,g.party.map((u,i)=>u.hp-hp[i])]};
    assert.deepEqual(smite()[1],[0,0,0,0],'没有标记不回血');
    p.cds.p_bell=20;cast(m[0]);
    near(p.cds.p_bell,tier>1?18:20,1e-6,'金钟冷却');
    assert.deepEqual(Object.keys(s().marks).map(Number),[m[0].id]);
    const [d,got]=smite(),want=Math.floor(d*KH_PRI.atone.back[tier-1]+.5);
    assert.ok(d>400);assert.deepEqual(got,[0,want,0,0]);
    const fx=kinds('atone');assert.equal(fx.length,1);assert.equal(fx[0].t,m[0].id);assert.deepEqual([fx[0].fx,fx[0].fy,fx[0].pts],[b.x,b.y,want]);
    assert.equal(g.led.m[p.id].h[khOrangeId('priest',1)],want,'记在橙装名下');
    assert.ok(khOrHot(g,p).has('p_smite'));assert.equal(khOrStatus(g,p).value,'1人');
    // 普攻、灼痕跳伤不算圣击
    const hp=m[0].hp;dealDmg(g,p,b,500,{raw:1,khAuto:1,khFrom:'auto'});dealDmg(g,p,b,500,{raw:1,khSkill:'p_smite',khPeriodic:'sear'});assert.equal(m[0].hp,hp);
    // 第五次普护套全队，全队都有标记
    for(const u of [m[1],m[1],m[1],m[1]])cast(u);
    assert.equal(Object.keys(s().marks).length,4);assert.ok(smite()[1].every(v=>v===want));
    // 真打一发圣击，走弹道也认
    for(const u of g.party)u.hp=Math.round(u.hpMax*.3);
    p.gcd=0;assert.equal(castSk(g,p,'p_smite',true),'ok');const n=kinds('atone').length;step(2);assert.ok(kinds('atone').length>=n+4);
    step(KH_PRI.atone.sec);g.pb.p_pray=0;assert.deepEqual(smite()[1],[0,0,0,0],'标记到期');assert.equal(khOrStatus(g,p).value,'无')
  }
  {
    // 自动出招：庇护先给没标记的伤员，没人危险就打圣击，有人掉到五成五以下照常救人
    const {g,p,m,b,casts,s}=scene(1,{auto:true,mates:3});tickG(g);g.khBurst=null;for(const u of g.party)u.shield=0;
    const act=()=>{cancelCast(g,p);p.gcd=0;botAct(g,p,b,[b],true)};
    m[0].hp=m[0].hpMax*.6;m[1].hp=m[1].hpMax*.7;p.ftarget=m[2].id;
    act();assert.equal(casts('p_ward'),1);assert.ok(m[0].shield>0);assert.equal(p.ftarget,m[2].id,'不改玩家选的人');
    m[0].shield=0;p.cds.p_ward=0;act();assert.ok(m[1].shield>0,'换一个没标记的');
    act();assert.equal(p.cast?.id,'p_smite');cancelCast(g,p);
    m[0].hp=m[0].hpMax*.4;act();assert.ok(p.cast?.id!=='p_smite');cancelCast(g,p);
    assert.equal(Object.keys(s().marks).length,2)
  }

  // 有人濒危、多人受伤、缺蓝时让常规治疗先行动，不能为了铺标记先抢走公共冷却。
  for(const reason of ['critical','many','lowMana']){
    const {g,p,m,b}=scene(1,{auto:true,mates:3});
    tickG(g);cancelCast(g,p);p.gcd=p.cds.p_ward=0;g.khBurst=null;
    p.res=p.resMax*(reason==='lowMana'?.5:1);
    for(const u of m){u.shield=0;u.hp=u.hpMax*(reason==='many'?.7:1)}
    m[0].hp=m[0].hpMax*(reason==='critical'?.3:.65);
    assert.equal(khOrWant(g,p,b,[b],true),false,reason);
    assert.equal(p.gcd,0);assert.ok(!p.cast&&!m[0].shield)
  }

  // 大雾里护佑队友跟车时先给瞬发盾，普通英雄一样。玩家和雾外仍走原有救急逻辑。
  for(const mode of ['hero','normal','clear','player','cooldown','noMana']){
    const {g,p,m,b,step}=scene(1,{auto:true,mates:3,mateCore:1});
    step(.1);
    const q=mode==='player'?p:m[0];
    cancelCast(g,q);q.gcd=0;q.res=mode==='noMana'?0:q.resMax;
    q.cds.p_ward=mode==='cooldown'?3:0;
    g.heroic=mode!=='normal';g.m7={fog:mode==='clear'?null:{s:b.id}};
    for(const a of g.party){a.hp=a.hpMax*.7;a.shield=0}
    m[2].hp=m[2].hpMax*.3;
    const target=q.ftarget;
    assert.equal(khOrWant(g,q,b,[b],false),mode==='hero'||mode==='normal',mode);
    assert.equal(m[2].shield>0,mode==='hero'||mode==='normal',mode);
    assert.equal(q.ftarget,target);
    if(mode==='hero')assert(q.cds.p_ward>0&&q.res<q.resMax);
  }

  // —— 魂灯：两次存量、回充、双灼不消失、倍数 ——
  const burn=(core,sum=0)=>{
    const t=scene(2,{core}),{g,p,b,step}=t;step(.1);
    addBuff(b,'sear',8,{by:p.id,dps:100,acc:.5});addBuff(b,'drain',6,{by:p.id,dps:300,acc:.4,leech:.5});
    const S=core?t.s():null;if(S)S.sum=sum;
    p.res=p.resMax;g.ev.length=0;assert.equal(castSk(g,p,'p_soulburn',true),'ok');
    const d=g.ev.filter(e=>e.k==='dmg'&&e.s===p.id).reduce((a,e)=>a+e.v,0);
    return {...t,d,S}
  };
  const plain=burn(0);
  assert.ok(!(hasBuff(plain.b,'drain',plain.p.id)?.t>0),'不穿时灼魂烧光');assert.equal(plain.p.cds.p_soulburn,20);
  for(const tier of [1,2,3]){
    const {g,p,b,step,d,S,kinds}=burn(tier),c=KH_PRI.lamp,flat=200*p.pow,tot=100*8+300*6;
    near(d/plain.d,(tot*2+flat)/(tot*2.5+flat),.002,'两倍');
    const sear=hasBuff(b,'sear',p.id),drain=hasBuff(b,'drain',p.id);
    assert.equal(drain.t,6);assert.equal(drain.acc,.4);assert.ok(sear.t>=8);assert.equal(kinds('lamp').length,1);
    // 连放第二次，第三次要等回充
    assert.equal(S.n,1);assert.equal(p.cds.p_soulburn,0);p.gcd=0;
    assert.equal(castSk(g,p,'p_soulburn',true),'ok');assert.equal(S.n,0);p.gcd=0;p.res=p.resMax;
    assert.equal(castSk(g,p,'p_soulburn',true),'cd');near(p.cds.p_soulburn,c.back[tier-1],1e-6);
    step(c.back[tier-1]-.2);assert.equal(S.n,0);step(.4);assert.equal(S.n,1,'到点回一次');assert.ok(!(p.cds.p_soulburn>0));
    // 放掉再等，存满两次就停
    step(c.back[tier-1]+1);assert.equal(S.n,2);step(3);assert.equal(S.n,2);assert.equal(khOrStatus(g,p).value,'2/2');
    // 没有存量时，套装缩短冷却照样算数
    S.n=0;p.cds.p_soulburn=3;step(.1);p.cds.p_soulburn-=2;step(1.1);assert.equal(S.n,1)
  }
  {
    // 二阶：双灼每跳一次加一层，最多十层，放出后清零
    const {g,p,b,step,s,S}=burn(2);p.gcd=9e9;assert.equal(S.sum,0);
    const keep=()=>{addBuff(b,'sear',8,{by:p.id,dps:100});addBuff(b,'drain',6,{by:p.id,dps:300,leech:.5})};
    step(2.05,keep);assert.equal(S.sum,4);step(6,keep);assert.equal(S.sum,KH_PRI.lamp.max);
    assert.match(khOrStatus(g,p).tip,/提高 20%/);
    near(burn(2,10).d/burn(2,0).d,1+KH_PRI.lamp.max*KH_PRI.lamp.step,.002,'层数加成');
    p.gcd=0;p.res=p.resMax;castSk(g,p,'p_soulburn',true);assert.equal(s().sum,0);
    const one=burn(1);one.p.gcd=9e9;one.step(2);assert.equal(one.S.sum,0,'一阶不攒层')
  }
  {
    // 目标当场烧倒不报错，存量照扣
    const {g,p,b,step}=scene(2);step(.1);addBuff(b,'sear',8,{by:p.id,dps:100,acc:0});addBuff(b,'drain',6,{by:p.id,dps:300,acc:0,leech:.5});
    const other=mkMob(g,'t_fei',40,150,20);other.hp=other.hpMax=1e9;other.combat=true;b.hp=5;
    hasBuff(b,'drain',p.id).khShatter=khPath(g,p).s;
    b.hp=5;assert.equal(castSk(g,p,'p_soulburn',true),'ok');assert.equal(b.alive,false);assert.equal(khOrState(p).n,1);
    near(hasBuff(other,'drain',p.id).t,6,1e-6,'余火转给旁边的人')
  }
  {
    // 自动出招：双灼都超过 3 秒才放，差一点法力就等，玩家预按的不拦
    const {g,p,b,casts}=scene(2,{auto:true});tickG(g);
    const dots=(a,c)=>{addBuff(b,'sear',a,{by:p.id,dps:100,acc:0});addBuff(b,'drain',c,{by:p.id,dps:300,acc:0,leech:.5})};
    const act=()=>{cancelCast(g,p);p.gcd=0;botAct(g,p,b,[b],true)};
    dots(8,2.5);act();assert.equal(casts('p_soulburn'),0);cancelCast(g,p);p.gcd=0;
    assert.equal(castSk(g,p,'p_soulburn',false),'cd');
    p.queue={id:'p_soulburn',t:.5};assert.equal(castSk(g,p,'p_soulburn',false),'ok');p.queue=null;
    khOrReset(g);p.cds.p_soulburn=0;dots(8,6);act();assert.equal(casts('p_soulburn'),2);
    dots(8,6);act();assert.equal(casts('p_soulburn'),3,'有存量连着放');
    khOrReset(g);p.cds.p_soulburn=0;dots(8,6);p.res=khSkillCost(g,p,'p_soulburn')-5;act();assert.ok(!p.cast,'等法力');assert.equal(casts('p_soulburn'),3);
    p.res+=5;act();assert.equal(casts('p_soulburn'),4)
  }

  // —— 白泽祷腕：数读条、静心瞬发、只在放出时消费 ——
  for(const tier of [1,2,3]){
    const {g,p,b,step,c,read,kinds}=scene(2,{core:0,com:tier}),C=KH_PRI.calm;step(.1);
    p.flags.t_searproc=0;      // 不让燎魂的瞬发混进来
    const fill=()=>{p.res=p.resMax;p.gcd=0};
    fill();read('p_smite');assert.equal(c().n,1);
    fill();assert.equal(castSk(g,p,'p_drain',true),'ok');assert.equal(c().n,1,'瞬发不算');
    fill();castSk(g,p,'p_smite',true);step(.3);cancelCast(g,p);step(.1);assert.equal(c().n,1,'没读完不算');
    for(let i=2;i<=4;i++){fill();read('p_smite');assert.equal(c().n,i)}
    assert.equal(khOrStatus(g,p,true).value,'4/5');assert.ok(!khOrHot(g,p).has('p_smite'));
    fill();read('p_smite');assert.equal(c().n,0);assert.equal(kinds('calm').length,1);
    near(c().until-g.t,C.sec[tier-1],2.5,'留多久');assert.ok(khOrHot(g,p).has('p_smite'));
    // 存着的时候不再数，查询和放不出来都不消费
    fill();p.khOrC.until=g.t+C.sec[tier-1];
    for(let i=0;i<3;i++)khOrFold(g,p,'ct',1.5,'p_smite',b);
    const at=b.x;b.x=5000;assert.equal(castSk(g,p,'p_smite',true),'range');b.x=at;
    p.res=0;assert.equal(castSk(g,p,'p_smite',true),'res');
    assert.ok(c().until>g.t);g.tick++;
    // 自动基础技不吃静心，照常读条
    p.res=500;assert.equal(castSk(g,p,'p_smite',false,true),'ok');assert.ok(p.cast);assert.ok(c().until>g.t);
    // 手动一按，自动基础技让位，立刻放出
    p.gcd=0;g.tick++;const proj=g.proj.length,res=p.res,cost=khSkillCost(g,p,'p_smite');
    assert.equal(castSk(g,p,'p_smite',true),'ok');assert.ok(!p.cast);assert.equal(g.proj.length,proj+1);
    assert.ok(!(c().until>g.t),'用掉');near(p.res,res-cost+(tier>1?C.res:0),1e-6,'法力');
    g.tick++;fill();assert.equal(castSk(g,p,'p_smite',true),'ok');assert.ok(p.cast,'只有一次');step(2);
    assert.equal(c().n,tier>2?2:1,'三阶下一次多算一次');fill();read('p_smite');assert.equal(c().n,tier>2?3:2);
    // 到时间没用就没了
    c().n=0;c().until=g.t+1;step(1.1);assert.ok(!c().until);
    // 本来就瞬发的不动它
    c().until=g.t+9;p.flags.t_searproc=3;p.t2s.fast=1;fill();assert.equal(castSk(g,p,'p_smite',true),'ok');assert.ok(!p.cast);assert.ok(c().until>g.t);
    p.flags.t_searproc=0
  }
  {
    // 全自动会用，走着的时候也拿它补一发
    const {g,p,b,c}=scene(2,{core:0,com:1,auto:true});tickG(g);cancelCast(g,p);c().until=g.t+9;p.gcd=0;p.mx=1;
    addBuff(b,'drain',6,{by:p.id,dps:300,acc:0,leech:.5});p.cds.p_drain=6;
    botAct(g,p,b,[b],false);assert.ok(!p.cast);assert.ok(!(c().until>g.t))
  }

  // —— 换主修、两个同主修、电脑队友、竞技场 ——
  {
    const {g,p,step,s}=scene(2);step(.1);s().n=0;s().sum=5;
    refreshHero(g,hero(1,1,0));assert.equal(p.khOr,null,'换主修清进度');step(.1);assert.equal(p.khOr.key,'priest1');assert.equal(p.khOr.n,0);
    const f={...p.flags};delete f.khOrange;delete f.khOrT;p.flags=f;step(.1);assert.equal(p.khOr,null,'脱下清进度')
  }
  for(const ti of [0,1,2]){
    // 队友带的是同一件，各记各的
    const {g,p,m,b,step,log}=scene(ti,{mates:2,mateCore:1}),q=m[0];step(.1);
    assert.ok(khOrReady(g,q));assert.equal(khOrState(q).tier,1);
    if(ti===0){
      doom(g,b,q);assert.ok(q.alive&&khSpirit(g,khOrState(q)));assert.ok(!khOrState(p).used&&!khOrState(m[1]).used);
      m[1].hpMax=1e8;m[1].hp=1;healU(g,p,m[1],p.hpMax*2,1);assert.equal(khOrState(q).sum,0);
      healU(g,q,m[1],q.hpMax,1);near(khOrState(q).sum,q.hpMax,1);step(10.1);assert.ok(q.alive,'队友也能站起来')
    }
    if(ti===1){
      q.ftarget=m[1].id;assert.equal(castSk(g,q,'p_ward'),'ok');assert.ok(khOrState(q).marks[m[1].id]);assert.ok(!khOrState(p).marks);
      m[1].hp=m[1].hpMax*.5;const hp=m[1].hp;g.led.at(p.id,'p_smite');dealDmg(g,p,b,900,{raw:1});assert.equal(m[1].hp,hp,'不吃别人的标记');
      g.led.at(q.id,'p_smite');dealDmg(g,q,b,900,{raw:1});assert.ok(m[1].hp>hp)
    }
    if(ti===2){
      const dot=u=>{addBuff(b,'sear',8,{by:u.id,dps:100,acc:0});addBuff(b,'drain',6,{by:u.id,dps:300,acc:0,leech:.5})};
      dot(p);dot(q);q.target=b.id;q.gcd=0;botAct(g,q,b,[b],true);
      assert.ok(g.ev.some(e=>e.k==='sk'&&e.u===q.id&&e.id==='p_soulburn'));
      assert.equal(khOrState(q).n,1);khLampStock(p,khOrState(p));assert.equal(khOrState(p).n,2);
      assert.equal(hasBuff(b,'drain',q.id).t,6);assert.equal(hasBuff(b,'drain',p.id).t,6)
    }
  }
  for(const kind of ['arena','bg']){
    const {g,p,b,step}=scene(0,{com:3});step(.1);g.kind=kind;
    assert.ok(!khOrReady(g,p));assert.equal(khOrFold(g,p,'taken',100,b,{}),100);assert.equal(khOrCall(g,p,'lethal',b,9,{}),undefined);
    assert.equal(khOrFold(g,p,'ct',1.5,'p_mend',p),1.5);assert.equal(khOrStatus(g,p),undefined);assert.equal(khOrHot(g,p).size,0);
    p.flags.khOrange='priest2';assert.equal(khOrCd(g,p,'p_soulburn'),20)
  }
  botAI=realBot;
  console.log('通过 · 牧师四件橙装：文字与数字、一二三阶、灵体进出与免伤、标记回血、存两次与双灼不灭、静心只在放出时消费、自动出招、电脑队友、同主修互不影响、对战隔离')
}
const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert.ok(js);
const env={assert,console,window:{addEventListener(){}},setInterval(){},
  document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}};
new Script(js.replace('/* party05-end */',()=> '('+exercise.toString()+')();'),{filename:file}).runInNewContext(env,{timeout:60000});
