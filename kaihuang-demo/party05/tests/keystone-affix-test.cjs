'use strict';
// node tests/keystone-affix-test.cjs [index.html]。山海秘境六个词缀的机制，和电脑队友按熟练度少犯错（不归零）。只用内存存档和临时角色。
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
const assert=require('node:assert/strict');

function exercise(){
  loadGame();
  KS_ON=true;
  CH=newChar('star','zhong','mage','词缀试跑');
  CH.lv=LV_CAP; CH.qd.q11=1; CH.eq={weapon:'set3_mage_weapon'};
  for(const part of KH_WEAVE_PARTS.filter(Boolean)) CH.eq[part]='set'+KH_TIERS.at(-1)+'_mage_'+part;
  SAVE.chars=[CH];SAVE.cur=0;
  const ps=charStats(CH);
  const fresh=(aff,lv=5,id='ruins',seed=17)=>{const g=G=newDungeon(ps,id,seed,{auto:true,ks:{lv,aff}});return g};
  // 首领在第4区加载。进入首领区时卸载广场，训练用坐标通过实际场地投影得到。
  const firstBoss=g=>{
    twSetGoal(g,groups.findIndex(s=>s[0]===3));twVisit(g,3);
    check.ok(g.boss&&g.boss.mob===DUNGEON[g.dgId].stages[1].boss)
  };
  const foes=g=>g.units.filter(u=>u.team===1&&u.alive);
  const fight=g=>{for(const e of foes(g)){e.combat=true;e.combatT=g.t}g.pull=true};

  const near=(a,b,eps,why)=>check.ok(Math.abs(a-b)<=eps,why+' '+a+' 对 '+b);
  const know=(g,a,xp)=>{for(const u of g.party)if(u.kind==='bot'){ksBot(u);u.ksXP={};for(const k of [].concat(a))u.ksXP[g.dgId+'_'+k]=xp}};
  const take=(g,e,u=g.player,o={})=>{e.hp=e.hpMax;return dealDmg(g,u,e,1000,{raw:1,nocrit:1,...o})};
  const roll=(g,s,fn)=>{for(let k=0;k<Math.round(s*30)&&g.state==='play';k++){fn?.();tickG(g)}};
  const events=(g,k)=>g.ev.filter(e=>e.k===k);

  // 数值随层数：四个档位照表，中间逐层过渡，不处理的代价只升不降（饕餮高层不再加，见 KS_BITE 注释）
  {
    const g=fresh(['bifang']),at=(lv,a,k)=>{g.ks.lv=lv;return ksBite(g,a,k)};
    for(const a in KS_BITE)for(const k in KS_BITE[a]){
      const v=KS_BITE[a][k],all=[];
      KS_BITE_LV.forEach((lv,i)=>near(at(lv,a,k),v[i],1e-9,a+'.'+k+' '+lv+' 层'));
      for(let lv=2;lv<=20;lv++)all.push(at(lv,a,k));
      check.equal(at(1,a,k),v[0]);check.equal(at(25,a,k),v[3]);
      check.ok(v.every(x=>x>0));
      if(a==='taotie')continue;
      const up=k==='gap'?-1:1;
      for(let i=1;i<all.length;i++)check.ok((all[i]-all[i-1])*up>=0,a+'.'+k+' 第 '+(i+2)+' 层反而更松');
      check.ok((all.at(-1)-all[0])*up>0,a+'.'+k+' 高低层没有差别');
    }
  }

  // 饕餮：小怪死时八码内正在打的同伴回血，比例随层数；首领、远处的、没开打的、小鲲都不算
  for(const lv of [2,15]){
    const g=fresh(['taotie'],lv);fight(g);const heal=ksBite(g,'taotie','heal');
    const [a,b]=foes(g);b.x=a.x+60;b.y=a.y;b.hp=Math.round(b.hpMax*.5);
    const far=foes(g).find(e=>e!==a&&e!==b&&len2(e.x-a.x,e.y-a.y)>200);if(far)far.hp=Math.round(far.hpMax*.5);
    const idle=foes(g).find(e=>![a,b,far].includes(e));idle.x=a.x+30;idle.y=a.y;idle.combat=false;idle.hp=Math.round(idle.hpMax*.5);
    kill(g,a,g.player);
    check.equal(b.hp,Math.round(b.hpMax*.5)+Math.round(b.hpMax*heal));
    if(far)check.equal(far.hp,Math.round(far.hpMax*.5),'离得远的不该回血');
    check.equal(idle.hp,Math.round(idle.hpMax*.5),'没开打的不该回血');
    check.ok(g.ev.some(e=>e.k==='ksFeast'));
    // 首领不吃饕餮的血；鲲化召出来的小鲲倒下也不算（不然鲲化周首领越打越满）
    const c=foes(g).find(e=>e!==b);if(c){c.x=b.x+40;c.y=b.y;c.kind='boss';c.combat=true;c.hp=Math.round(c.hpMax*.5);kill(g,b,g.player);check.equal(c.hp,Math.round(c.hpMax*.5),'首领不该回血')}
    const g2=fresh(['taotie','kunhua'],lv);fight(g2);
    const [k,m]=foes(g2);k.ksKun=1;m.x=k.x+50;m.y=k.y;m.hp=Math.round(m.hpMax*.5);
    kill(g2,k,g2.player);check.equal(m.hp,Math.round(m.hpMax*.5),'小鲲倒下不该给同伴回血');
  }
  // 同一个目标只有 20 层才限制饕餮连吃。满血不占用机会，两秒后可再回一次。
  for(const lv of [19,20]){
    const g=fresh(['taotie','kunhua'],lv);fight(g);
    const [a,b,c,d,e]=foes(g);for(const v of [a,c,d,e]){v.x=b.x;v.y=b.y}
    const heal=Math.round(ksBite(g,'taotie','heal')*b.hpMax);
    kill(g,a,g.player);check.equal(b.ksFedUntil,undefined);
    const hp=b.hp=Math.round(.4*b.hpMax);
    kill(g,c,g.player);check.equal(b.hp,hp+heal);
    const t=g.t;g.t=t+1.99;kill(g,d,g.player);check.equal(b.hp,hp+(lv===20?1:2)*heal);
    g.t=t+2;kill(g,e,g.player);check.equal(b.hp,hp+(lv===20?2:3)*heal);
  }
  for(const lv of [19,20]){
    const g=fresh(['xiangliu','kunhua'],lv);fight(g);kill(g,foes(g)[0],g.player);
    check.equal(g.ks.pools[0].t,ksBite(g,'xiangliu','t'));
    const n=fresh(['xiangliu','jiuying'],lv);fight(n);kill(n,foes(n)[0],n.player);
    check.equal(n.ks.pools[0].t,lv===20?7:ksBite(n,'xiangliu','t'));
    const x=fresh(['xingtian','kunhua'],lv);firstBoss(x);fight(x);
    const B=x.boss;B.hp=B.hpMax*.29;ksRage(x);
    check.equal(B.ksRage,1);
    check.equal(ksFoeK(x,x.player,B,{}),lv===20?1:1-ksBite(x,'xingtian','shell'));
    B.hp=B.hpMax*.25;check.equal(ksFoeK(x,x.player,B,{}),1-ksBite(x,'xingtian','shell'));
    for(const aff of ['taotie','xiangliu','bifang','xingtian']){
      const t=fresh([aff,'kunhua'],lv);firstBoss(t);fight(t);
      ksKun(t,30,t.boss);const adds=foes(t).filter(m=>m.ksKun);
      check.equal(adds.length,2);
      const limit=t.boss.r+(lv===20&&aff==='taotie'?140:190);
      check.ok(adds.every(m=>dist(m,t.boss)<=limit+1),'转火位置 '+aff+' '+lv);
    }
  }
  // 饕餮周队友应对：先打血厚的，把血线压平
  {
    const g=fresh(['taotie'],15);know(g,'taotie',12);fight(g);
    const pack=foes(g).filter(e=>e.twIdx===0),u=g.party.find(p=>p.kind==='bot'&&roleOf(p)==='dps');
    pack.forEach((e,i)=>e.hp=Math.round(e.hpMax*(.4+.1*i)));u.ksFeastMiss=false;u.ksFeastT=g.t+9;
    check.equal(ksTarget(g,u,pack[0],pack),pack.at(-1),'先打血最多的');
    // 旁边的还满血，死一只没有代价；只有打残了又没一起收掉的才回血
    pack.forEach((e,i)=>{e.hp=e.hpMax;e.x=u.x+i;e.y=u.y});pack[1].hp=Math.round(pack[1].hpMax*.1);
    const [,low,...rest]=pack,hp=low.hp;kill(g,pack[0],g.player);
    check.ok(rest.length&&rest.every(e=>e.hp===e.hpMax),'不会回过上限');check.ok(low.hp>hp,'打残的那只要回血');
  }

  // 相柳：怪死留毒池，时长随层数；人站里面每秒掉 4%；怪泡在里面少受伤，首领、召唤物不算
  for(const lv of [2,10,18]){
    const g=fresh(['xiangliu'],lv);const [a,b,c]=foes(g),t=ksBite(g,'xiangliu','t'),shell=ksBite(g,'xiangliu','shell');
    fight(g);kill(g,a,g.player);
    check.equal(g.ks.pools.length,1);near(g.ks.pools[0].t,t,1e-9,'毒池时长');
    const u=g.party.find(p=>p!==g.tank&&p!==g.player);u.x=a.x;u.y=a.y;
    const hp0=u.hp;ksPools(g,.5);
    check.ok(hp0-u.hp>=u.hpMax*.015 && hp0-u.hp<=u.hpMax*.025,'毒池半秒应掉 2%');
    c.x=c.px=a.x+400;b.x=a.x+400;b.y=a.y;const dry=take(g,b);
    b.x=a.x+20;near(take(g,b)/dry,1-shell,.01,'泡在毒池里的减伤');
    check.equal(ksFoeK(g,g.player,b,{khEcho:1}),1,'回声已经减过，不再减一次');
    b.sumBy=77;near(take(g,b)/dry,1,.01,'召唤物不算');b.sumBy=0;
    b.kind='boss';near(ksFoeK(g,g.player,b,{}),1,1e-9,'首领不算');b.kind='mob';
    b.x=a.x+400;near(take(g,b)/dry,1,.01,'拉出毒圈就没有减伤');
    ksPools(g,t);check.equal(g.ks.pools.length,0);
    b.x=a.x+20;near(take(g,b)/dry,1,.01,'毒池散了就没有减伤');
  }
  // 相柳周队友应对：坦克几秒内把怪拉出毒圈、自己也不泡着；输出先打干净的
  for(const id of KS_DG){
    const g=fresh(['xiangliu'],15,id,23),T=g.tank;know(g,'xiangliu',12);
    engage(g,foes(g).find(e=>e.twIdx===0),T);g.pull=true;g.ks.go=true;
    for(const e of foes(g))if(e.twIdx===0){e.abil=[];addThreat(e,T,1e7);e.dmgK=.01}
    const melee=foes(g).filter(e=>e.twIdx===0&&!e.def.ranged&&!e.fly);
    const calm=()=>{twDropChain(g);for(const u of g.party)u.hp=u.hpMax;for(const e of melee)e.hp=e.hpMax};
    roll(g,6,calm);
    const m=melee[0],spot={x:m.x,y:m.y};g.ks.pools.length=0;
    g.ks.pools.push({...spot,id:91,r:70,t:20,acc:0});
    check.ok(melee.some(e=>ksWet(g,e)),id+' 开局要有泡着的');
    let wet=0,n=0,off=0;
    roll(g,9,()=>{calm();if(twFind(g,...plane(T))<0)off++;if(g.t-g.stageT>0){n++;if(n>30*4.5)wet+=melee.filter(e=>e.alive&&e.target===T.id&&ksWet(g,e)).length}});
    check.equal(off,0,id+' 坦克不能走出平台');
    check.ok(wet<=30*4.5*melee.length*.15,id+' 四秒半后还泡着 '+wet);
    check.ok(!ksInPool(g,T),id+' 坦克自己不能泡在毒里');
  }
  {
    const g=fresh(['xiangliu'],15);know(g,'xiangliu',12);fight(g);
    const pack=foes(g).filter(e=>e.twIdx===0&&!e.twGuard),u=g.party.find(p=>p.kind==='bot'&&roleOf(p)==='dps');
    pack.forEach((e,i)=>{e.x=u.x+60+i*5;e.y=u.y});const [a,b]=pack;b.x=u.x-150;
    g.ks.pools.push({x:a.x+5,y:a.y,r:70,t:5,acc:0,id:1});u.ksWetMiss=false;u.ksWetT=g.t+9;
    check.equal(ksTarget(g,u,a,pack),b,'手里这只泡着就先打干净的');
    check.equal(ksTarget(g,u,b,pack),null,'干净的照打');
  }

  // 刑天：首领、大怪三成血以下狂怒，普攻加三成、攻速加两成；没人开爆发就减伤、越拖越凶；脱战或回血解除
  for(const lv of [5,18]){
    const g=fresh(['xingtian'],lv,'xiong');
    firstBoss(g);
    const B=g.boss;fight(g);check.equal(B.ksBig,1);
    for(const e of foes(g))if(e!==B)e.combat=false;
    const baseSpeed=B.atkK;B.guardK=0;B.vulnT=0;const full=take(g,B);
    B.hp=Math.round(B.hpMax*.25);ksRage(g);
    check.equal(B.ksRage,1);check.ok(B.atkK>=1.2);
    const tg=g.party.find(p=>p!==g.tank);
    const rage=o=>{B.ksRage=1;const k1=ksHitK(g,B,tg,o);B.ksRage=0;const k=k1/ksHitK(g,B,tg,o);B.ksRage=1;return k};
    for(const o of [{phys:1,melee:1},{phys:1,raw:1,khAuto:true}])near(rage(o),1.3,1e-9,'近战、远程普攻都加三成');
    // 点名、读条、机制按血量百分比扣，地面招带 av：狂怒不再乘一遍，否则高层坦克也一下倒
    for(const o of [{raw:1},{raw:1,av:1},{raw:1,av:1,phys:1},{raw:1,phys:0}])check.equal(rage(o),1,'狂怒只加普攻');
    // 没人开爆发：少受伤，每三秒再凶一截，有上限
    const shell=ksBite(g,'xingtian','shell'),grow=ksBite(g,'xingtian','grow');
    near(take(g,B)/full,1-shell,.01,'狂怒减伤');
    B.hp=Math.round(B.hpMax*.25);
    g.t+=6.1;ksRage(g);near(rage({melee:1}),Math.min(2.2,1.3+grow*2),1e-9,'拖六秒');
    g.t+=300;ksRage(g);near(rage({melee:1}),2.2,1e-9,'越拖越凶有上限');
    // 任何一个人（输出、坦克、治疗、玩家）开着爆发就压住：不减伤，凶劲从头攒
    for(const u of g.party){
      u.cds={};u.stun=0;u.kb=null;(u===g.player?g:u).khBurst=null;
      check.equal(castSk(g,u,u.sk[SK_SLOTS]),'ok',u.cls+' 开爆发');
      const by=g.party.find(p=>p!==u&&p.cls!=='warrior')||g.player;
      check.equal(ksFoeK(g,by,B,{}),1,u.cls+' 的爆发没压住');
      ksRage(g);near(rage({melee:1}),1.3,1e-9,'压住后凶劲清零');
      (u===g.player?g:u).khBurst=null;
      near(ksFoeK(g,by,B,{}),1-shell,1e-9,'爆发一停又变硬');
    }
    B.ksRage=1;B.hp=B.hpMax;ksRage(g);check.equal(B.ksRage,0);
    check.equal(B.atkK,baseSpeed,'刑天解除恢复攻速');check.equal(ksFoeK(g,g.player,B,{}),1);
    B.hp=B.hpMax*.2;ksRage(g);near(rage({melee:1}),1.3,1e-9,'重新狂怒从头攒');B.atkK=1.5;B.hp=B.hpMax;ksRage(g);
    check.equal(B.atkK,1.5,'保留自带发狂');
  }
  // 刑天周队友应对：留一个输出的爆发给首领狂怒，别人先开着就排队接上
  {
    const g=fresh(['xingtian'],15,'xiong');firstBoss(g);fight(g);know(g,'xingtian',12);
    const b=g.boss,dps=g.party.filter(u=>u.kind==='bot'&&roleOf(u)==='dps');
    b.hp=b.hpMax*.8;b.ksRage=0;
    const held=dps.filter(u=>ksBurstPlan(g,u,b)<0);check.equal(held.length,1,'只留一个人');
    const [S]=held,other=dps.find(u=>u!==S);
    // 首领召出来的小怪、小鲲也不能把留着的爆发用掉
    const add=mkMob(g,'ks_kunmiao',b.lv,b.x+60,b.y,{sumBy:b.id});add.combat=true;
    check.equal(ksBurstPlan(g,S,add),-1,'转去打召唤物时也要留着');
    check.ok(ksBurstPlan(g,other,add)>=0,'没轮到留的人照常开');
    b.hp=b.hpMax*.25;ksRage(g);check.equal(b.ksRage,1);
    check.equal(ksBurstPlan(g,S,b),1,'狂怒了就开');
    S.cds={};S.stun=0;check.equal(castSk(g,S,S.sk[SK_SLOTS]),'ok');
    check.equal(ksBurstPlan(g,other,b),-1,'有人压着就先留着');
    b.hp=b.hpMax*.05;check.ok(ksBurstPlan(g,other,b)>=0,'快打死了不用留');
    b.hp=b.hpMax*.25;S.khBurst=null;check.equal(ksBurstPlan(g,other,b),1,'前一个结束接上');
    // 没练熟的想不到要留
    know(g,'xingtian',0);g.ks.saver=null;b.ksRage=0;b.hp=b.hpMax*.8;check.ok(dps.every(u=>ksBurstPlan(g,u,b)>=0));
  }

  // 毕方：战斗里隔一阵点燃一个不是坦克的人，四秒后爆开。身边的人掉血、晕住，坦克晕得短；火传给最近的人
  for(const lv of [2,18]){
    const g=fresh(['bifang'],lv);fight(g);g.ks.go=true;
    const gap=ksBite(g,'bifang','gap'),hit=ksBite(g,'bifang','hit'),stun=ksBite(g,'bifang','stun');
    ksFire(g,gap-1,true);check.equal(g.ks.fire,null);
    ksFire(g,1.1,true);check.ok(g.ks.fire);
    const seen=new Set();
    for(let i=0;i<60;i++){g.ks.fire=null;g.ks.fireT=gap;ksFire(g,.1,true);seen.add(g.ks.fire.u)}
    check.equal(seen.size,4);check.ok(!seen.has(g.tank.id),'不点坦克');
    const u=g.party.find(p=>p.kind==='bot'&&roleOf(p)==='dps'),mate=g.party.find(p=>p!==u&&p!==g.tank),far=g.party.find(p=>![u,mate,g.tank].includes(p));
    const X=u.x,away=()=>{for(const p of g.party){p.hp=p.hpMax;p.x=X+(p===u?0:400);p.y=u.y;p.shield=0;p.stun=0}};
    away();mate.x=X+40;g.tank.x=X+30;
    g.ks.fire=null;ksIgnite(g,u,0,0);near(g.ks.fire.end-g.t,4,1e-9,'引信四秒');
    const hp=new Map(g.party.map(p=>[p,p.hp]));
    ksFire(g,.5,true);check.equal(mate.hp,hp.get(mate),'没爆之前不烧队友');check.ok(u.hp<hp.get(u),'自己一直在烧');
    g.ev.length=0;g.t+=4;const own=u.hp;ksFire(g,.1,true);
    near((hp.get(mate)-mate.hp)/mate.hpMax,hit,hit*.12,'炸到的人掉血');      // 职业、天赋减伤照算
    near(mate.stun,stun,1e-9,'炸晕');near(g.tank.stun,stun*.4,1e-9,'坦克少晕');
    check.ok(g.tank.hp<hp.get(g.tank));check.equal(far.hp,hp.get(far),'一百码外没事');check.equal(far.stun,0);
    check.equal(u.hp,own,'自己不吃爆炸');check.equal(events(g,'ksBoom')[0].n,2);
    // 账本只记被别人炸到的血，数目和实际掉血一致
    near(g.ks.review.fire,hp.get(mate)-mate.hp+hp.get(g.tank)-g.tank.hp,1,'毕方误伤记账');
    check.equal(ksDebrief(g).losses.find(q=>q[0]==='毕方误伤')[1],g.ks.review.fire);
    // 传给最近的那个（坦克更近也不传给坦克），等他醒了引信才走
    check.equal(g.ks.fire.u,mate.id);check.equal(g.ks.fire.pass,1);near(g.ks.fire.end-g.t,stun+4,1e-9,'醒来才算引信');
    // 一直不离队，最多连着传三次
    let guard=0;while(g.ks.fire&&guard++<9){for(const p of g.party){p.hp=p.hpMax;p.stun=0;p.x=u.x}g.t=g.ks.fire.end;ksFire(g,.1,true)}
    check.equal(events(g,'ksBoom').length,4,'最多连传三次');check.equal(g.ks.fire,null);
    // 处理好：离队了就没有代价，火也断了
    away();
    ksIgnite(g,u,0,0);g.t=g.ks.fire.end;const before=g.party.map(p=>p.hp);g.ev.length=0;ksFire(g,.1,true);
    check.deepEqual(g.party.map(p=>p.hp),before);check.ok(g.party.every(p=>!(p.stun>0)));
    check.equal(g.ks.fire,null);check.equal(events(g,'ksBoom')[0].n,0);
    // 点燃的人倒了火就灭；脱战不攒满；只剩一个不是坦克的人就不点
    ksIgnite(g,u,0,0);u.alive=false;ksFire(g,.1,true);check.equal(g.ks.fire,null);u.alive=true;
    ksFire(g,40,false);check.ok(g.ks.fireT<=gap-10,'脱战时不该攒满');
    for(const p of g.party)p.alive=p===u||p===g.tank;g.ks.fireT=gap;ksFire(g,.1,true);check.equal(g.ks.fire,null);
    for(const p of g.party)p.alive=true;
  }
  // 引信对动不了的人要公平：被叼走、被震晕时停着
  {
    const g=fresh(['bifang'],18);fight(g);const u=g.player;
    ksIgnite(g,u,0,0);u.stun=2;
    for(let k=0;k<60;k++){g.t+=TICK;ksFire(g,TICK,true)}
    near(g.ks.fire.end-g.t,4,.05,'晕着的时候引信不走');
    u.stun=0;for(let k=0;k<30;k++){g.t+=TICK;ksFire(g,TICK,true)}
    near(g.ks.fire.end-g.t,3,.05,'醒了照常走');
  }
  // 眩晕不弄坏手动玩家的目标、自动开关和按键
  {
    const g=fresh(['bifang'],18);g.auto=false;fight(g);const p=g.player,t=foes(g)[0],m=g.party.find(u=>u!==p&&u!==g.tank);
    for(const e of foes(g))e.dmgK=0;
    p.x=p.px=t.x-150;p.y=p.py=t.y;twClamp(g,p);p.target=t.id;m.x=p.x+30;m.y=p.y;
    g.ks.fire={u:m.id,end:g.t,acc:0,pass:3};m.stun=0;ksFire(g,TICK,true);
    check.ok(p.stun>0&&p.alive);check.equal(p.target,t.id);check.equal(p.queue,null);check.equal(g.auto,false);
    p.stun=0;p.gcd=0;p.res=p.resMax;g.input.press.push(0);tickG(g);
    check.ok(p.cast||p.gcd>0,'醒来马上能出招');
  }
  // 毕方周队友应对：点着就离队。熟练的十次里至少九次不炸到人，也不会跑出去又影步、冲锋跳回来
  for(const id of ['ruins','xuangong']){
    const g=fresh(['bifang'],15,id,31);know(g,'bifang',12);
    engage(g,foes(g)[0],g.tank);g.pull=true;g.ks.go=true;
    const safe=()=>{twDropChain(g);for(const u of g.party){u.hp=u.hpMax;u.alive=true}for(const e of foes(g))if(e.twIdx===0){e.hp=e.hpMax;e.abil=[];e.dmgK=.01}};
    roll(g,5,safe);
    const rogue=g.party.find(u=>u.kind==='bot'&&u.cls==='rogue'),who=g.party.filter(u=>u.kind==='bot'&&u!==g.tank);
    let n=0,bad=0;
    for(let k=0;k<24;k++){
      const u=k%2&&rogue?rogue:who[k%who.length];g.ks.fire=null;g.ks.fireT=0;ksIgnite(g,u,0,0);
      if(u.ksRun>g.t+1){roll(g,1,safe);continue}      // 这次判定是失误，单独不算
      g.ev.length=0;roll(g,4.3,()=>{safe();if(rogue)rogue.cds.r_step=0});
      const e=events(g,'ksBoom')[0];n++;if(!e||e.n)bad++;g.ks.fire=null;roll(g,1.5,safe);
    }
    check.ok(n>=16&&bad<=n*.1,id+' 熟练队友离队 '+n+' 次炸到 '+bad+' 次');
  }
  // 全自动的玩家：点燃那一拍手正推着摇杆，松手后也要自己离队；手动时不代劳
  for(const hand of [false,true]){
    const g=fresh(['bifang'],15,'ruins',31);know(g,'bifang',12);const p=g.player;
    engage(g,foes(g)[0],g.tank);g.pull=true;g.ks.go=true;
    const safe=()=>{twDropChain(g);for(const u of g.party){u.hp=u.hpMax;u.alive=true}for(const e of foes(g))if(e.twIdx===0){e.hp=e.hpMax;e.abil=[];e.dmgK=.01}};
    roll(g,5,safe);const c=g.party.find(u=>roleOf(u)==='heal');
    if(hand)g.auto=false;
    p.x=p.px=c.x+20;p.y=p.py=c.y;g.input.mx=1;tickG(g);ksIgnite(g,p,0,0);g.input.mx=p.mx=p.my=0;g.ev.length=0;
    let moved=0;roll(g,3.8,()=>{safe();if(p.mx||p.my)moved++});
    const close=g.party.some(q=>q!==p&&dist(p,q)<=100);
    if(hand)check.equal(moved,0,'手动时不替玩家走');
    else check.ok(!close,'松开摇杆后自动离队');
  }

  // 鲲化：首领在打时每 30 秒召两条小鲲，血量随层数，离得远、游得慢；十秒没杀就回到首领身上回血
  for(const lv of [5,18]){
    const g=fresh(['bifang','kunhua'],lv,'xiong');
    firstBoss(g);fight(g);const B=g.boss,heal=ksBite(g,'kunhua','heal');
    const n0=foes(g).length;ksKun(g,29.9,B);check.equal(foes(g).length,n0);ksKun(g,.1,B);
    const kun=foes(g).filter(e=>e.ksKun);
    check.equal(kun.length,2);check.equal(foes(g).length,n0+2);
    check.ok(kun.every(e=>e.sumBy===B.id&&e.combat&&twFind(g,...plane(e))>=0));
    const plain=mkMob(g,'ks_kunmiao',B.lv,B.x,B.y,{sumBy:B.id});
    near(kun[0].hpMax/plain.hpMax,ksBite(g,'kunhua','hp'),.01,'小鲲血量');check.ok(kun[0].spd<plain.spd*.5,'游得慢');
    check.ok(kun.some(e=>dist(e,B)>B.r+120),'离首领要远');plain.alive=false;
    const tg=g.party.find(p=>p!==g.tank);
    const a=ksHitK(g,kun[0],tg,{});g.t+=9.5;check.ok(ksHitK(g,kun[0],tg,{})>a,'活得越久打人越疼');
    // 杀掉的那只没有代价，漏掉的那只回血
    B.hp=Math.round(B.hpMax*.5);const hp=B.hp;kill(g,kun[0],g.player);ksKun(g,.1,B);check.equal(B.hp,hp,'及时杀掉不回血');
    g.ev.length=0;g.t+=.5;ksKun(g,.1,B);
    check.equal(B.hp,hp+Math.round(B.hpMax*heal));check.ok(!kun[1].alive&&!kun[1].combat);
    check.equal(events(g,'ksKunBack').length,1);check.equal(events(g,'kill').length,0,'回海不算击杀');
    B.hp=B.hpMax-5;ksKun(g,30,B);g.t+=10;ksKun(g,.1,B);check.equal(B.hp,B.hpMax,'不会超过上限');
    // 首领倒下，小鲲跟着没，也不再回血
    ksKun(g,30,B);g.t+=10;kill(g,B,g.player);if(B.alive){B.down=0;kill(g,B,g.player)}ksTick(g,.1);
    if(!B.alive)check.ok(!foes(g).some(e=>e.ksKun)&&B.hp===0);
    ksKun(g,10,null);check.equal(g.ks.kunT,0);
  }
  // 掠食要在时限内打掉一截血才松口。小鲲这时回血，不能把已经打出的伤害抵掉
  {
    const g=fresh(['bifang','kunhua'],18,'xuangong');firstBoss(g);fight(g);const B=g.boss,M=g.m4;
    const v=g.party.find(p=>p!==g.tank);B.hp=Math.round(B.hpMax*.6);
    check.ok(m4Fire(g,B,B.def.m4.find(a=>a.k==='snatch')),'应能叼人');
    const need=M.grab.need;B.hp-=Math.round(need*.9);ksKun(g,30,B);for(const e of foes(g))if(e.ksKun)e.ksBorn=g.t-10;
    const hp=B.hp;ksKun(g,TICK,B);check.ok(B.hp>hp+need,'小鲲回的血比门槛还多');
    B.hp-=Math.ceil(need*.11);g.ev.length=0;m4Grab(g,TICK);
    check.equal(M.grab,null);check.ok(events(g,'m4free').length===1,'打够了就该松口');
  }
  // 鲲化周队友应对：练熟的先转火小鲲
  {
    const g=fresh(['bifang','kunhua'],15,'xiong');firstBoss(g);fight(g);know(g,'kunhua',12);
    ksKun(g,30,g.boss);const kun=foes(g).filter(e=>e.ksKun),u=g.party.find(p=>p.kind==='bot'&&roleOf(p)==='dps');
    ksTarget(g,u,g.boss,foes(g));u.ksKunAt=g.t;check.ok(kun.includes(ksTarget(g,u,g.boss,foes(g))));
  }

  // 只有两种鲲化搭配能靠整波转火推迟召唤。时限、镇压、敌人血量与双方属性保持不变。
  for(const aff of ['xiangliu','xingtian','taotie','bifang'])for(const lv of [19,20]){
    const g=fresh([aff,'kunhua'],lv),k=g.ks;
    firstBoss(g);fight(g);const b=g.boss;
    const adds=()=>foes(g).filter(e=>e.ksKun);
    const advance=t=>{g.t+=t;ksKun(g,t,b)};
    const wait=lv===20&&['xiangliu','xingtian'].includes(aff)?15:0;
    const team=()=>g.party.map(p=>[p.hpMax,p.pow,p.armor,p.hp,p.dmg]);
    const state=()=>[k.limit,k.deaths,k.sup,k.affDamage,b.hp,b.hpMax,team()];
    const before=state();
    advance(30);const [x,y]=adds();check.equal(adds().length,2);
    advance(3);kill(g,x,g.player);
    check.equal(k.kunT,3,'只杀一只不延后');
    advance(6);kill(g,y,g.tank);
    check.equal(k.kunT,9-wait);
    check.equal(events(g,'ksKunDelay').length,wait?1:0);
    check.deepEqual(state(),before,'转火不改血量、镇压、角色属性和限时');
    advance(20.5+wait);check.equal(adds().length,0);
    advance(.5);check.equal(adds().length,2);
    advance(9);kill(g,adds()[0],g.tank);advance(1);
    check.equal(events(g,'ksKunBack').length,1,'漏杀仍回流');
    check.equal(k.kunT,10);advance(20);check.equal(adds().length,2);
    kill(g,adds()[0],g.player);check.equal(k.kunT,0,'上轮杀一只不能算到下一轮');
    kill(g,adds()[0],g.player);check.equal(k.kunT,0-wait);
    ksKun(g,.1,null);check.equal(k.kunT,0,'脱战清空延迟');
  }
  // 首领退场时召唤物一并阵亡不能误判提前双杀。
  {
    const g=fresh(['xiangliu','kunhua'],20);firstBoss(g);fight(g);
    const b=g.boss;ksKun(g,30,b);kill(g,b,g.player);
    check.equal(events(g,'ksKunDelay').length,0);
  }
  // 只在 20 层四组配对生效，按实际读条与 420 码范围判定。打断直接解除，不产生额外易伤。
  for(const [aff,lv,pct] of [['bifang',20,.35],['xingtian',20,.45],['xiangliu',20,.20],['taotie',20,.45],['taotie',19,0],['bifang',19,0],['xingtian',18,0],['xiangliu',5,0]]){
    const g=fresh([aff,'jiuying'],lv);fight(g);ksJiuying(g,10,true);
    const c=foes(g).find(u=>u.bc?.id==='ks_jy'),a=foes(g).find(u=>u!==c);
    check(c&&a&&c.bc.dur===3&&c.bc.intr===1);
    const rate=(v,u=g.player,opts={})=>ksFoeK(g,u,v,opts);
    near(rate(c),1-pct,1e-9,'施法者减伤');
    check.equal(g.ev.find(v=>v.k==='ksCast').ward,pct);
    a.x=c.x+420;a.y=c.y;
    near(rate(a),1-pct,1e-9,'范围内有效');
    near(rate(a,g.tank),1-pct,1e-9,'队友共用保护判定');
    for(const [hero,level] of [[g.tank,1],[g.player,99]]){
      const tag=hero.il;hero.il=level;near(rate(a,hero),1-pct,1e-9,'护体不看装等');hero.il=tag;
    }
    check.equal(rate(a,g.player,{khEcho:1}),1,'回声不能重复结算');
    a.x=c.x+421;check.equal(rate(a),1,'圈外无保护');
    a.x=c.x+30;
    for(const [key,value] of [['kind','boss'],['sumBy',1],['combat',false],['reset',1],['twGuard',true]]){
      const prior=a[key];a[key]=value;check.equal(rate(a),1,key+'不受保护');a[key]=prior;
    }
    if(aff==='xiangliu'){
      g.ks.pools.push({x:a.x,y:a.y,r:70});
      near(rate(a),1-Math.max(pct,ksBite(g,aff,'shell')),1e-9,'毒池不叠加');
      g.ks.pools=[];
    }
    if(aff==='xingtian'){
      a.hp=Math.floor(a.hpMax*.25);a.ksRage=1;
      near(rate(a),1-Math.max(pct,ksBite(g,aff,'shell')),1e-9,'狂怒不叠加');
      a.ksRage=0;
    }
    c.bc.twGuard=1;check.equal(rate(a),1,'怒号不触发');c.bc.twGuard=0;
    c.alive=false;check.equal(rate(a),1,'击杀立即解除');c.alive=true;
    c.reset=1;check.equal(rate(a),1,'脱战立即解除');c.reset=0;
    check.ok(tryIntr(g,g.player,c));check.equal(rate(a),1,'打断后不能残留保护');check.equal(c.stun,1.3);
    check.ok(!c.ksSoftUntil,'不能送额外易伤')
  }
  // 九婴：小怪读三秒九婴啼。断了没事，也不再送易伤；漏了全队掉血、附近的怪回血
  for(const lv of [5,18]){
    const g=fresh(['bifang','jiuying'],lv);fight(g);const hit=ksBite(g,'jiuying','hit'),heal=ksBite(g,'jiuying','heal');
    ksJiuying(g,10,true);
    const caster=foes(g).find(e=>e.bc&&e.bc.ks);
    check.ok(caster && caster.bc.id==='ks_jy' && caster.bc.intr===1 && caster.bc.dur===3);
    check.ok(g.intr && g.intr.eid===caster.id);
    const pals=foes(g).filter(e=>e!==caster),[a,b,c]=pals;
    a.x=caster.x+200;a.y=caster.y;b.x=caster.x+900;b.y=caster.y;c.x=caster.x+50;c.y=caster.y;c.combat=false;
    for(const e of [caster,a,b,c])e.hp=Math.round(e.hpMax*.3);
    for(const u of g.party){u.hp=u.hpMax;u.shield=0}
    ksCastDone(g,caster,caster.bc);
    for(const u of g.party)near((u.hpMax-u.hp)/u.hpMax,hit,hit*.35+.01,'全队掉血');
    for(const e of [caster,a])check.equal(e.hp,Math.round(e.hpMax*.3)+Math.round(e.hpMax*heal),'附近的怪回血');
    for(const e of [b,c])check.equal(e.hp,Math.round(e.hpMax*.3),'太远的、没开打的不回');
    check.deepEqual(g.ks.reviewCasts,{kick:0,miss:1});
    // 首领、小鲲不回
    a.kind='boss';c.combat=true;c.sumBy=9;const s=[a.hp,c.hp];ksCastDone(g,caster,{});check.deepEqual([a.hp,c.hp],s);
  }
  // 刑天周：战士斩杀打中狂怒的怪能压四秒，只认斩杀、只认狂怒。队里有输出战士，别人不用替他留爆发
  {
    const g=fresh(['xingtian'],15);firstBoss(g);fight(g);const b=g.boss,w=g.party.find(u=>u.kind==='bot'&&roleOf(u)==='dps');
    for(const u of g.party)u.khBurst=null;g.khBurst=null;
    Object.assign(w,{cls:'warrior',khSpent:40});b.hp=Math.round(b.hpMax*.25);ksRage(g);check.ok(b.ksRage&&!ksCalmed(g));
    const hard=ksFoeK(g,g.player,b,{});check.ok(hard<1);
    khWarStrike(g,w,'w_tear',b,1);check.ok(!ksCalmed(g),'撕裂压不住');
    khWarStrike(g,w,'w_execute',b,1);check.ok(Math.abs(ksHeld(g)-KS_SLAY)<1e-6);check.equal(ksFoeK(g,g.player,b,{}),1,'压住时不再更硬');
    g.t+=KS_SLAY+.01;check.ok(!ksCalmed(g));check.equal(ksFoeK(g,g.player,b,{}),hard);
    check.equal(ksSlayer(g),w);check.equal(ksSaver(g,b),0,'有输出战士就不另外留爆发');
    b.ksRage=0;b.hp=b.hpMax;g.ks.slayT=0;khWarStrike(g,w,'w_execute',b,1);check.ok(!ksCalmed(g),'没狂怒时斩杀不攒压制')
  }
  // 输出全倒、只剩坦克和治疗，又断不过来：回血要有个头，不然打不死也灭不了，一直耗着
  {
    const g=fresh(['jiuying'],18);fight(g);const e=foes(g)[0],gain=[];
    for(let i=0;i<8;i++){e.hp=1;for(const u of g.party)u.hp=u.hpMax;ksCastDone(g,e,{});gain.push(e.hp-1)}
    check.equal(gain.filter(v=>v>0).length,KS_FED,'前两次照样回血');check.ok(gain.slice(4).every(v=>v===0),'不能无限回血 '+gain);
  }

  // 每个词缀只留一个主要应对动作：不送加速、不送易伤，也不能靠地面伤害绕过首领和清组
  {
    const g=fresh(['taotie']);fight(g);
    for(const e of foes(g).slice(0,3))kill(g,e,g.player);
    check.equal(ksSwift(g),1);check.ok(!g.ev.some(e=>e.k==='ksHaste'));
    const u=g.player,t=foes(g)[0];
    u.x=t.x;u.y=t.y;u.target=t.id;
    check.equal(castSk(g,u,'m_bolt'),'ok');
    check.ok(Math.abs(u.gcd-GCD*(u.sec?.speed||1))<1e-7);
    check.ok(Math.abs(u.cast.dur-skv(u,'m_bolt','cast')*(u.sec?.speed||1))<1e-7);
    retryStage(g);check.equal(g.ks.feast.length,0);check.equal(g.ks.feastUntil,0);
  }
  {
    const g=fresh(['xiangliu']);const [a,t,other]=foes(g);
    a.combat=t.combat=true;
    other.x=t.x=g.player.x=a.x;other.y=t.y=g.player.y=a.y;
    const hp=t.hp,before=g.player.hp;
    kill(g,a,g.player);g.ks.pools.push({...g.ks.pools[0],id:9});
    ksPools(g,.5);
    check.equal(t.hp,hp,'毒池不能帮玩家杀怪');
    check.ok(before-g.player.hp>=g.player.hpMax*.015&&before-g.player.hp<=g.player.hpMax*.025,'重叠毒池只伤一次');
    check.equal(ksFoeK(g,g.player,t,{}),1-ksBite(g,'xiangliu','shell'),'重叠毒池只减一次伤');
    check.equal(other.hp,other.hpMax);check.equal(other.combat,false);
    check.equal(g.ks.affDamage,0);
    retryStage(g);check.equal(g.ks.pools.length,0);
  }
  {
    const g=fresh(['xingtian']);firstBoss(g);fight(g);
    const b=g.boss,u=g.player;b.hp=Math.floor(b.hpMax*.25);ksRage(g);
    const hp=b.hp,base=u.dmg,v=dealDmg(g,u,b,1000,{raw:1,nocrit:1});
    check.equal(hp-b.hp,v);check.equal(g.ks.affDamage,0);
    check.equal(u.dmg-base,v,'狂怒不送额外易伤');
  }
  {
    const g=fresh(['bifang']);fight(g);
    const p=g.player,m=g.tank,t=foes(g)[0];
    g.party.forEach(u=>{u.x=580;u.y=250});p.x=m.x=t.x=0;p.y=m.y=t.y=0;
    g.ks.fire={u:p.id,end:g.t,acc:0,pass:3};
    const hp=t.hp;ksFire(g,.5,true);check.equal(hp,t.hp,'爆炸不伤怪');
    const u=g.party.find(q=>q.kind==='bot'&&roleOf(q)==='dps'),center=unproj(740,452);
    for(const hero of [...g.party,t]){hero.x+=center.x;hero.y+=center.y}
    u.x=p.x=center.x;u.y=center.y+42;p.y=center.y-145;
    for(const q of g.party)if(q!==u&&q!==p&&dist(q,u)<200)q.x+=400;
    g.ks.fire={u:u.id,end:g.t+4,acc:0,pass:0};
    ksBot(u);u.ksXP={ruins_bifang:6};u.ksRun=0;
    check.equal(ksPost(g,u,[t]),false);
    u.ksXP.ruins_bifang=7;
    check.equal(ksPost(g,u,[t]),true,'已安全可站稳输出');
    check.equal(ksSafeStep(g,u,{x:center.x+640,y:center.y+140},true),false,'不能穿墙');
    addZone(g,{kind:'circle',x:u.x,y:u.y,r:50,t:1});
    check.equal(ksPost(g,u,[t]),false,'危险时原地站位让位给躲圈');
    retryStage(g);check.equal(g.ks.fire,null);check.equal(u.ksPost,null);
  }
  {
    const g=fresh(['kunhua']);firstBoss(g);fight(g);
    const b=g.boss;ksKun(g,30,b);const kun=foes(g).filter(m=>m.ksKun);
    const hp=b.hp;kill(g,kun[0],g.player);check.equal(hp,b.hp);
    b.hp=5;kill(g,kun[1],g.player);check.ok(b.alive&&b.hp===5,'小鲲不再反伤首领');
    check.equal(g.ks.affDamage,0);
  }
  {
    // 九婴啼断了只晕 1.3 秒、不送易伤；头领的怒号还是晕三秒加五秒易伤，队友会转火
    const g=fresh(['jiuying']);fight(g);
    ksJiuying(g,10,true);
    const es=foes(g),t=es.find(e=>e.bc?.ks),u=g.player;
    const bot=g.party.find(p=>p.kind==='bot'&&roleOf(p)==='dps');
    ksBot(bot);bot.ksXP={ruins_jiuying:12};
    check.ok(tryIntr(g,u,t));check.equal(tryIntr(g,u,t),false);
    check.equal(g.ks.reviewCasts.kick,1);check.equal(t.stun,1.3);check.ok(!(t.ksSoftUntil>g.t));
    let hp=t.hp,v=dealDmg(g,u,t,1000,{raw:1,nocrit:1});
    check.equal(hp-t.hp,v,'断九婴啼不再易伤');check.equal(g.ks.affDamage,0);
    t.twGuard=1;t.bc={id:'ks_jy',n:'怒号',t:0,dur:3,intr:1,ks:1,twGuard:1};
    check.ok(tryIntr(g,u,t));check.equal(t.stun,3);
    check.equal(ksTarget(g,bot,es.find(e=>e!==t),es),t,'熟练队友主动转火');
    hp=t.hp;v=dealDmg(g,u,t,1000,{raw:1,nocrit:1});check.equal(hp-t.hp,v+Math.round(v*.3));
    const stat=g.ks.affDamage;check.ok(stat>0);
    g.t+=5;dealDmg(g,u,t,1000,{raw:1,nocrit:1});check.equal(g.ks.affDamage,stat);
  }
  {
    const g=fresh(['xiangliu']),u=g.tank, t=foes(g).find(e=>!e.def.ranged);
    const center=unproj(740,452);
    u.x=t.x=center.x;u.y=center.y+180;t.y=center.y-110;t.target=u.id;t.combat=true;
    const p={...center,r:70,t:5,acc:0,id:1};g.ks.pools.push(p);g.ks.poolN=1;
    ksBot(u);u.ksXP={ruins_xiangliu:12};
    check.equal(ksPost(g,u,[t]),false,'不主动把怪引向毒池');
  }
  // 拉怪出毒的坦克：手里那只死了要换身边的打，玩家点的不换；伏听的时候一步不动
  {
    const g=fresh(['xiangliu'],15),T=g.tank;fight(g);know(g,'xiangliu',12);
    const pack=foes(g).filter(e=>e.twIdx===0&&!e.def.ranged),[a,b]=pack;
    pack.forEach((e,i)=>{e.target=T.id;e.x=T.x+30+i;e.y=T.y});
    g.ks.pools.push({x:T.x+150,y:T.y,r:70,t:9,acc:0,id:5});
    a.alive=false;T.target=a.id;check.equal(ksMove(g,T,TICK,foes(g)),true,'守在毒池边上');
    check.ok(g.byId[T.target].alive&&dist(T,g.byId[T.target])<120,'不能一直对着尸体');
    b.x=T.x+500;T.target=T.pick=b.id;ksMove(g,T,TICK,foes(g));check.equal(T.target,b.id,'玩家点的不换');T.pick=0;
    pack.forEach(e=>{e.x=T.x+25});g.ks.pools[0].x=T.x+25;T.ksDrag={at:g.t,until:0};
    g.m6={still:{warn:0,t:2},fire:[],us:[]};T.mx=T.my=0;T.ksPoolAt=g.t+9;T.ksPool=5;
    check.equal(ksMove(g,T,TICK,foes(g)),false);check.ok(!T.mx&&!T.my,'伏听时不拖怪');
    g.m6=null;check.equal(ksMove(g,T,TICK,foes(g)),true);check.ok(T.mx||T.my,'听完再拖');
    g.ks.pools.length=0;ksMove(g,T,TICK,foes(g));check.equal(T.ksDrag,null,'毒散了就忘掉上一次');
  }
  // 重试：毒池、点燃、狂怒、小鲲、留爆发的人都不带到下一次
  {
    const g=fresh(Object.keys(KS_AFF),18,'xiong');firstBoss(g);fight(g);know(g,Object.keys(KS_AFF),12);
    const b=g.boss;b.hp=b.hpMax*.2;ksRage(g);ksKun(g,30,b);ksIgnite(g,g.player,0,0);ksBurstPlan(g,g.party.find(u=>roleOf(u)==='dps'&&u.kind==='bot'),b);
    g.ks.pools.push({x:g.tank.x,y:g.tank.y,r:70,t:9,acc:0,id:1});g.tank.ksDrag={at:g.t,until:g.t+2,x:0,y:0};g.ks.fireT=99;g.ks.castT=9;
    for(const u of g.party)kill(g,u,b);check.equal(g.state,'wipe');
    g.t+=3;retryStage(g);
    check.ok(!g.ks.pools.length&&!g.ks.fire&&g.ks.kunT===0&&!foes(g).some(e=>e.ksKun||e.ksRage));
    check.ok(g.party.every(u=>u.alive&&!(u.stun>0)&&!(u.ksRun>g.t)&&!(u.ksGuardT>g.t)));
    tickG(g);check.ok(g.ks.fireT<ksBite(g,'bifang','gap')-5,'重来不会一开打就点燃');
    fight(g);const fresh2=g.boss;check.ok(fresh2.id!==b.id);fresh2.hp=fresh2.hpMax*.25;ksRage(g);
    near(ksHitK(g,fresh2,g.player,{melee:1})/ksHitK(g,fresh2,g.player,{raw:1}),1.3,1e-9,'凶劲从头攒');
    ksMove(g,g.tank,TICK,foes(g));check.equal(g.tank.ksDrag,null);
    ksBurstPlan(g,g.party.find(u=>roleOf(u)==='dps'&&u.kind==='bot'),g.boss);
    if(g.ks.saver)check.notEqual(g.ks.saver.b,b.id,'留爆发的人按这一场重挑');
  }
  // 减伤对谁都一样：普攻、技能、持续伤害、契兽、套装和橙装的附加伤害，合计都按同一个比例少
  {
    const {wet,dry}=(()=>{
      const run=on=>{
        const c=newChar('star','zhong','hunter','木桩');c.lv=LV_CAP;c.qd.q11=1;khMainSet(c,0);
        for(const t of TREE.hunter[0].t)for(let i=0;i<t.max;i++)if(!talAdd(c,t.id))break;
        c.eq={weapon:KH_LEGEND.hunter};for(const part of KH_WEAVE_PARTS.filter(Boolean))c.eq[part]='set'+KH_TIERS.at(-1)+'_hunter_'+part;
        const was=[mobAI,dungeonTick,KS_BITE.xiangliu.shell];mobAI=()=>{};dungeonTick=()=>{};if(!on)KS_BITE.xiangliu.shell=[0,0,0,0];      // 两趟都有毒池，走位和手法才一样
        const g=G=newDungeon(charStats(c),'ruins',41,{auto:true,ks:{lv:20,aff:['xiangliu']}}),p=g.player,by={};
        const led=dealDmg;dealDmg=(G,s,t,a,o)=>{const d=led(G,s,t,a,o);if(s===p&&t.team===1){const k=o.khEcho?'套装追加':o.khPeriodic?'持续':o.khFrom||'别的';by[k]=(by[k]||0)+(d<0?-d-1:d)}return d};
        try{
          const e=foes(g)[0];for(const x of foes(g))if(x!==e){x.alive=false}
          for(const u of g.party)if(u!==p){u.x=p.x-900;u.stun=1e9}
          e.combat=true;e.hp=e.hpMax=1e10;e.x=p.x+250;e.y=p.y;g.pull=true;p.target=e.id;
          for(let k=0;k<30*50;k++){e.hp=Math.round(e.hpMax*(1-k/1500));e.stun=1;p.hp=p.hpMax;for(const u of g.party)if(u!==p)u.stun=1e9;
            g.ks.pools.length=0;g.ks.pools.push({x:e.x,y:e.y,r:70,t:9,acc:0,id:1});tickG(g);g.ev.length=0}
        }finally{[mobAI,dungeonTick,KS_BITE.xiangliu.shell]=was;dealDmg=led}
        return by};
      return {wet:run(true),dry:run(false)};
    })();
    const k=1-KS_BITE.xiangliu.shell[3];
    check.ok(dry['套装追加']>0,'要测到套装追加');
    for(const src in dry)near(wet[src]/dry[src],k,.02,'毒池减伤 · '+src);
  }
  // 毒池、点燃不会代打残血怪，最后一击后立即清理且镇压只计一次。
  for(const a of ['xiangliu','bifang']){
    const g=fresh([a]);
    const list=foes(g).filter(e=>e.twIdx===0),t=list.pop();
    for(const m of list)kill(g,m,g.player);
    g.ks.pools.length=0;
    g.pull=true;g.pullT=0;g.t=2;t.combat=true;t.hp=1;
    if(a==='xiangliu')g.ks.pools.push({id:1,x:t.x,y:t.y,t:5,r:70,acc:.48});
    else{g.player.x=t.x;g.player.y=t.y;g.ks.fire={u:g.player.id,end:g.t,acc:.48,pass:0}}
    dungeonTick(g,TICK);
    check.ok(t.alive&&g.pull&&!g.tw.beaten[0]);
    kill(g,t,g.player);dungeonTick(g,TICK);
    check.ok(!t.alive&&!g.cleared&&!g.pull&&g.tw.beaten[0]&&g.tw.next===1,'最后击杀应自动推进目标');
    check.ok(!g.ks.pools.length&&!g.ks.fire);
    check.ok(foes(g).some(e=>e.twIdx===1&&!e.combat),'下一组需保留，不能被牵连开怪');
    dungeonTick(g,TICK);
    check.equal(g.ks.sup,groups[0][3]);
    check.equal(g.ev.filter(e=>e.k==='ksSup').length,1);
    check.ok(!g.units.some(e=>e.ksWave),'长图不能叠加旧波次');
  }

  // 熟练度：沿用团本新规则，满熟练大幅少错但不归零
  {
    const g=fresh(['bifang']);const bot=g.party.find(u=>u.kind==='bot');
    ksBot(bot);
    const rates=[];
    for(let lv=0;lv<=12;lv++){bot.ksXP={['ruins_bifang']:lv};rates.push(ksRate(g,bot,'bifang'))}
    for(let i=1;i<rates.length;i++)check.ok(rates[i]<=rates[i-1]);
    check.ok(rates[12]>0,'满熟练也不能零失误');
    check.ok(rates[12]<=rates[0]*.3,'满熟练应少犯七成以上');
    check.ok(rates[12]>=KH_CREW_MISS_FLOOR);
    // 别的本、别的词缀的熟练不通用
    bot.ksXP={xiong_bifang:12,ruins_taotie:12};check.equal(ksRate(g,bot,'bifang'),rates[0]);
    // 自己玩家手动时不算失误，挂机时按最低失误
    check.equal(ksRate(g,g.player,'bifang'),KH_CREW_MISS_FLOOR);
    g.manual=true;check.equal(ksRate(g,g.player,'bifang'),0);
  }
  // 首领机制也吃熟练：忘了躲、漏打断都跟着少，不归零。普通五人本没有词缀熟练，还是原来的几率。
  {
    const duty=mechDuty,rate=(xp,ks)=>{
      const g=G=ks?fresh(['xiangliu','jiuying'],15,'xuangong'):newDungeon(ps,'xuangong',17,{auto:true}),bots=g.party.filter(u=>u.kind==='bot');
      for(const u of bots){u.skill=.62;if(ks){ksBot(u);u.ksXP={xuangong_xiangliu:xp,xuangong_jiuying:xp}}}
      let forgot=0,miss=0,n=0,m=0;
      mechDuty=()=>1;
      try{for(let k=0;k<1500;k++)for(const u of bots){skState(u).d=null;skillDuty(g,u);forgot+=u.ai.sk.d.forgot;n++}}finally{mechDuty=duty}
      const e=foes(g)[0],kick=bots.filter(u=>INTR_SK[u.cls]);for(const u of kick)if(!u.sk.includes(INTR_SK[u.cls]))u.sk.push(INTR_SK[u.cls]);
      for(let k=0;k<3000;k++){const I={who:'bots',at:.4};for(const u of kick)u.cds={};skillIntr(g,kick[0],I,e,.5);miss+=I.skMiss?1:0;m++}
      return [forgot/n,miss/m];
    };
    const raw=rate(0,true),half=rate(6,true),full=rate(12,true),plain=rate(0,false);
    for(const j of [0,1])check.ok(raw[j]>half[j]&&half[j]>full[j]&&full[j]>0&&full[j]<raw[j]*.45,'首领机制失误要随熟练下降：'+[raw[j],half[j],full[j]]);
    for(const j of [0,1])check.ok(Math.abs(plain[j]-raw[j])<.03,'普通五人本不变');
  }
  // 整趟对比：同一队人零熟练和满熟练各打一趟五层，满熟练的失误明显少
  {
    const runs={};
    for(const xp of [0,12]){
      let n=0,bad=0;
      for(const [id,aff] of [['ruins',['bifang','jiuying']],['tiangui',['xiangliu','kunhua']],['xiong',['taotie','jiuying']]]){
        const g=fresh(aff,4,id,401);
        for(const u of g.party)if(u.kind==='bot'){ksBot(u);u.ksXP={};for(const a of aff)u.ksXP[id+'_'+a]=xp}
        for(let k=0;k<30000&&!g.result;k++){tickG(g);if(g.state==='wipe')retryStage(g);g.ev.length=0}
        for(const a in g.ks.miss){n+=g.ks.miss[a].n;bad+=g.ks.miss[a].bad}
      }
      runs[xp]={n,bad,rate:bad/Math.max(1,n)};
    }
    console.log('零熟练失误',runs[0].bad+'/'+runs[0].n,'满熟练失误',runs[12].bad+'/'+runs[12].n);
    check.ok(runs[0].n>=30 && runs[12].n>=30,'词缀判定次数太少');
    check.ok(runs[12].rate<runs[0].rate*.6,'满熟练没有明显少犯错');
  }

  // 结算后每个队友在这个本这几个词缀上涨熟练，存进 crewMem，换周、换队也带着
  {
    const g=fresh(['bifang','jiuying']);
    const bots=g.party.filter(u=>u.kind==='bot');
    g.ks.done=true;g.ks.res={time:100,inTime:true,up:3,limit:g.ks.limit,deaths:0,sup:KS_NEED};
    ksApply(CH,g);
    for(const u of bots)check.deepEqual(CH.crewMem[u.name].ksm,{ruins_bifang:2,ruins_jiuying:2});
    for(let i=0;i<10;i++)ksLearn(g,2);
    for(const u of bots)check.equal(CH.crewMem[u.name].ksm.ruins_bifang,KH_MASTERY_CAP);
    const g2=fresh(['bifang']);const u2=g2.party.find(u=>u.name===bots[0].name);
    if(u2){ksRate(g2,u2,'bifang');check.equal(u2.ksXP.ruins_bifang,KH_MASTERY_CAP)}
  }
}

const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert.ok(js,'未找到 05 程序');
const disk=new Map(), localStorage={getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)};
const math=Object.create(Math);
let seed=733;
math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const env={check:assert,console,Math:math,localStorage,performance:{now:()=>0},
  window:{addEventListener(){}},setInterval(){},document:{hidden:true,querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}};
new Script(js.replace('/* party05-end */',()=>'('+exercise.toString()+')();'),{filename:file}).runInNewContext(env,{timeout:300000});
console.log('通过 · 山海秘境六个词缀机制、队友按本按词缀记熟练、满熟练大幅少错不归零');
