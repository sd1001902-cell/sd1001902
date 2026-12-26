'use strict';
// node tests/keystone-affix-test.cjs [index.html]。山海秘境六个词缀的机制，和电脑队友按熟练度少犯错（不归零）。只用内存存档和临时角色。
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
const assert=require('node:assert/strict');

function exercise(){
  loadGame();
  KS_ON=true;
  CH=newChar('star','zhong','mage','词缀试跑');
  CH.lv=LV_CAP; CH.qd.q11=1; CH.eq={weapon:KH_LEGEND.mage};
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

  // 饕餮：小怪死时八码内正在打的同伴回 15% 血；首领死不触发
  {
    const g=fresh(['taotie']);fight(g);
    const [a,b]=foes(g);b.x=a.x+60;b.y=a.y;b.hp=Math.round(b.hpMax*.5);
    const far=foes(g).find(e=>e!==a&&e!==b&&len2(e.x-a.x,e.y-a.y)>200);if(far)far.hp=Math.round(far.hpMax*.5);
    kill(g,a,g.player);
    check.equal(b.hp,Math.round(b.hpMax*.5)+Math.round(b.hpMax*.15));
    if(far)check.equal(far.hp,Math.round(far.hpMax*.5),'离得远的不该回血');
    check.ok(g.ev.some(e=>e.k==='ksFeast'));
    // 首领不吃饕餮的血；鲲化召出来的小鲲倒下也不算（不然鲲化周首领越打越满）
    const c=foes(g).find(e=>e!==b);if(c){c.x=b.x+40;c.y=b.y;c.kind='boss';c.hp=Math.round(c.hpMax*.5);kill(g,b,g.player);check.equal(c.hp,Math.round(c.hpMax*.5),'首领不该回血')}
    const g2=fresh(['taotie','kunhua']);fight(g2);
    const [k,m]=foes(g2);k.ksKun=1;m.x=k.x+50;m.y=k.y;m.hp=Math.round(m.hpMax*.5);
    kill(g2,k,g2.player);check.equal(m.hp,Math.round(m.hpMax*.5),'小鲲倒下不该给同伴回血');
  }
  // 相柳：怪死留六秒毒池，站在里面每秒掉 4% 最大生命；首领不留
  {
    const g=fresh(['xiangliu']);const [a]=foes(g);
    kill(g,a,g.player);
    check.equal(g.ks.pools.length,1);
    const u=g.party.find(p=>p!==g.tank&&p!==g.player);u.x=a.x;u.y=a.y;
    const hp0=u.hp;ksPools(g,.5);
    check.ok(hp0-u.hp>=u.hpMax*.015 && hp0-u.hp<=u.hpMax*.025,'毒池半秒应掉 2%');
    ksPools(g,6);check.equal(g.ks.pools.length,0);
  }
  // 刑天：首领、大怪三成血以下狂怒，普攻加三成、攻速加两成；脱战或回血解除
  {
    const g=fresh(['xingtian'],5,'xiong');
    firstBoss(g);
    const B=g.boss;fight(g);check.equal(B.ksBig,1);
    B.hp=Math.round(B.hpMax*.25);ksRage(g);
    check.equal(B.ksRage,1);check.ok(B.atkK>=1.2);
    const tg=g.party.find(p=>p!==g.tank);
    const rage=o=>{B.ksRage=1;const k1=ksHitK(g,B,tg,o);B.ksRage=0;return k1/ksHitK(g,B,tg,o)};
    for(const o of [{phys:1,melee:1},{phys:1,raw:1,khAuto:true}])check.ok(Math.abs(rage(o)-1.3)<1e-9,'近战、远程普攻都加三成');
    // 点名、读条、机制按血量百分比扣，地面招带 av：狂怒不再乘一遍，否则高层坦克也一下倒
    for(const o of [{raw:1},{raw:1,av:1},{raw:1,av:1,phys:1},{raw:1,phys:0}])check.equal(rage(o),1,'狂怒只加普攻');
    B.ksRage=1;B.hp=B.hpMax;ksRage(g);check.equal(B.ksRage,0);
  }
  // 毕方：战斗中每 25 秒点燃一人六秒，五码内队友每半秒掉 2%
  {
    const g=fresh(['bifang']);fight(g);
    ksFire(g,24,true);check.equal(g.ks.fire,null);
    ksFire(g,1.1,true);check.ok(g.ks.fire);
    const u=g.byId[g.ks.fire.u],mate=g.party.find(p=>p!==u);mate.x=u.x+40;mate.y=u.y;
    const h=mate.hp;ksFire(g,.5,true);check.ok(mate.hp<h,'点燃没烧到旁边的队友');
    check.ok(g.ks.fire.hit>=1);
    g.t+=7;ksFire(g,.5,true);check.equal(g.ks.fire,null);
    ksFire(g,40,false);check.ok(g.ks.fireT<=15,'脱战时不该攒满');
  }
  // 鲲化：首领在打时每 30 秒召两条小鲲，活得越久打人越疼
  {
    const g=fresh(['bifang','kunhua'],5,'xiong');
    firstBoss(g);fight(g);
    const n0=foes(g).length;ksKun(g,30,g.boss);
    const kun=foes(g).filter(e=>e.ksKun);
    check.equal(kun.length,2);check.equal(foes(g).length,n0+2);
    check.ok(kun.every(e=>e.sumBy===g.boss.id&&e.combat));
    const tg=g.party.find(p=>p!==g.tank);
    const a=ksHitK(g,kun[0],tg,{});g.t+=20;const b=ksHitK(g,kun[0],tg,{});
    check.ok(b>a);
    ksKun(g,10,null);check.equal(g.ks.kunT,0);
  }
  // 九婴：小怪读三秒九婴啼，没打断全队掉两成；有能断的电脑队友就派他去断
  {
    const g=fresh(['bifang','jiuying']);fight(g);
    ksJiuying(g,10,true);
    const caster=foes(g).find(e=>e.bc&&e.bc.ks);
    check.ok(caster && caster.bc.id==='ks_jy' && caster.bc.intr===1);
    check.ok(g.intr && g.intr.eid===caster.id);
    const before=g.party.map(u=>u.hp);
    ksCastDone(g,caster,caster.bc);
    g.party.forEach((u,i)=>check.ok(before[i]-u.hp>=u.hpMax*.15||!u.alive,'九婴啼应全队掉两成'));
  }

  // 反制收益与原有惩罚同时生效。六个词缀不挂到角色属性或永久存档。
  {
    const g=fresh(['taotie']);fight(g);
    const [a,b,c,d,e,f]=foes(g);
    kill(g,a,g.player);g.t=2.51;
    kill(g,b,g.player);kill(g,c,g.player);
    check.equal(ksSwift(g),1,'窗口前的击杀不重用');
    kill(g,d,g.player);
    check.ok(Math.abs(ksSwift(g)*1.2-1)<1e-8);
    const until=g.ks.feastUntil;
    g.t++;kill(g,e,g.player);kill(g,f,g.player);
    check.equal(g.ks.feastUntil,until,'每三次新击杀才刷新一次');
    const u=g.player,t=foes(g)[0];
    u.x=t.x;u.y=t.y;u.target=t.id;
    check.equal(castSk(g,u,'m_bolt'),'ok');
    check.ok(Math.abs(u.gcd-GCD*(u.sec?.speed||1)/1.2)<1e-7);
    check.ok(Math.abs(u.cast.dur-skv(u,'m_bolt','cast')*(u.sec?.speed||1)/1.2)<1e-7);
    g.t=until;check.equal(ksSwift(g),1);
    retryStage(g);check.equal(g.ks.feast.length,0);check.equal(g.ks.feastUntil,0);
  }
  {
    const g=fresh(['xiangliu']);const [a,t,other]=foes(g);
    a.combat=t.combat=true;
    other.x=t.x=a.x;other.y=t.y=a.y;
    const hp=t.hp,base=g.player.dmg;
    kill(g,a,g.player);g.ks.pools.push({...g.ks.pools[0],id:9});
    ksPools(g,.5);
    check.equal(t.hp,hp-Math.round(t.hpMax*.015),'重叠毒池只对怪物生效一次');
    check.equal(other.hp,other.hpMax,'未开怪不吃毒池');check.equal(other.combat,false);
    check.equal(g.player.dmg,base);check.equal(g.ks.affDamage,hp-t.hp);
    check.equal(g.ks.affBy.xiangliu,g.ks.affDamage);
    retryStage(g);check.equal(g.ks.pools.length,0);check.ok(g.ks.affDamage>0);
  }
  {
    const g=fresh(['xingtian']);firstBoss(g);fight(g);
    const b=g.boss,u=g.player;b.hp=Math.floor(b.hpMax*.25);ksRage(g);
    const hp=b.hp,base=u.dmg,v=dealDmg(g,u,b,1000,{raw:1,nocrit:1});
    check.equal(hp-b.hp,v+Math.round(v*.2));check.equal(g.ks.affDamage,Math.round(v*.2));
    check.equal(u.dmg-base,v,'易伤增量在独立的词缀统计内');
    b.hp=9;ksExploit(g,b,1000);
    check.ok(b.alive&&b.hp===1,'词缀不能越过首领最后一击');
    check.equal(ksBacklash(g,b,'bifang',1000),0);
    check.equal(ksBacklash(g,b,'xiangliu',1000),0);
    check.equal(ksBacklash(g,b,'kunhua',1000),0);
    const to=g.party.find(p=>p.kind==='bot'&&roleOf(p)==='dps');
    ksBot(to);to.ksXP={ruins_xingtian:12};b.ksRage=0;b.hp=b.hpMax*.34;
    check.equal(ksBurstPlan(g,to,b),-1,'熟练队员为斩杀留爆发');
    g.t+=4;check.equal(ksBurstPlan(g,to,b),0,'过了短窗口不再空等');
    b.ksRage=1;check.equal(ksBurstPlan(g,to,b),1);
  }
  {
    const g=fresh(['bifang']);fight(g);
    const p=g.player, m=g.tank,t=foes(g)[0];
    g.party.forEach(u=>{u.x=580;u.y=250});p.x=m.x=t.x=0;p.y=m.y=t.y=0;
    g.ks.fire={u:p.id,end:g.t+6,acc:0};
    const hp=t.hp;ksFire(g,.5,true);check.equal(hp,t.hp,'误伤队友没有收益');
    m.x=300;ksFire(g,.5,true);check.equal(hp-t.hp,Math.round(t.hpMax*.01));
    check.equal(g.ks.affBy.bifang,hp-t.hp);
    // 寻找不穿队友且贴近目标的安全点。墙和预警区域不可穿。
    const u=g.party.find(q=>q.kind==='bot'&&roleOf(q)==='dps');
    const center=unproj(740,452);
    for(const hero of [...g.party,t]){hero.x+=center.x;hero.y+=center.y}
    u.x=p.x=center.x;u.y=center.y+140;p.y=center.y-145;
    ksBot(u);u.ksXP={ruins_bifang:6};g.ks.fire.u=u.id;u.ksRun=0;
    check.equal(ksPost(g,u,[t]),false);
    u.ksXP.ruins_bifang=7;
    check.equal(ksPost(g,u,[t]),true);
    const pos=u.ksPost.p;
    check.ok(dist(t,pos)<100&&dist(p,pos)>100&&ksSafeStep(g,u,pos,true));
    check.equal(ksSafeStep(g,u,{x:center.x+640,y:center.y+140},true),false,'不能穿墙');
    addZone(g,{kind:'circle',x:pos.x,y:pos.y,r:50,t:1});
    check.equal(ksSafeStep(g,u,pos,true),false,'不能抢危险位置');
    retryStage(g);check.equal(g.ks.fire,null);check.equal(u.ksPost,null);
  }
  {
    const g=fresh(['kunhua']);firstBoss(g);fight(g);
    const b=g.boss;
    ksKun(g,30,b);const kun=foes(g).filter(m=>m.ksKun);
    const hp=b.hp;kill(g,kun[0],g.player);check.equal(hp-b.hp,Math.round(b.hpMax*.015));
    b.hp=5;kill(g,kun[1],g.player);check.ok(b.alive&&b.hp===1);
    check.equal(g.ks.affBy.kunhua,Math.round(b.hpMax*.015)+4);
  }
  {
    const g=fresh(['jiuying']);fight(g);
    ksJiuying(g,10,true);
    const es=foes(g),t=es.find(e=>e.bc?.ks),u=g.player;
    const bot=g.party.find(p=>p.kind==='bot'&&roleOf(p)==='dps');
    ksBot(bot);bot.ksXP={ruins_jiuying:12};
    check.ok(tryIntr(g,u,t));check.equal(tryIntr(g,u,t),false);
    check.equal(g.ks.reviewCasts.kick,1);check.equal(t.stun,3);
    check.equal(ksTarget(g,bot,es[0],es),t,'熟练队友主动转火');
    const hp=t.hp,v=dealDmg(g,u,t,1000,{raw:1,nocrit:1});
    check.equal(hp-t.hp,v+Math.round(v*.3));
    const stat=g.ks.affDamage;
    g.t+=5;dealDmg(g,u,t,1000,{raw:1,nocrit:1});
    check.equal(g.ks.affDamage,stat);
    ksCastDone(g,t,{});check.deepEqual(g.ks.reviewCasts,{kick:1,miss:1});
  }
  {
    const g=fresh(['xiangliu']),u=g.tank, t=foes(g).find(e=>!e.def.ranged);
    const center=unproj(740,452);
    u.x=t.x=center.x;u.y=center.y+180;t.y=center.y-110;t.target=u.id;t.combat=true;
    const p={...center,r:70,t:5,acc:0,id:1};g.ks.pools.push(p);g.ks.poolN=1;
    ksBot(u);u.ksXP={ruins_xiangliu:12};
    check.equal(ksPost(g,u,[t]),true);
    check.ok(u.my<0&&dist(u.ksPost.p,p)>p.r+u.r*.4,'坦克牵引但停在毒池外');
  }
  // 词缀在 dungeonTick 当拍击杀最后一只小怪，镇压只结一次，不漏刷下一队守卫。
  for(const a of ['xiangliu','bifang']){
    const g=fresh([a]);
    const list=foes(g).filter(e=>e.twIdx===0),t=list.pop();
    for(const m of list)kill(g,m,g.player);
    g.ks.pools.length=0;
    g.pull=true;g.pullT=0;g.t=2;t.combat=true;t.hp=1;
    if(a==='xiangliu')g.ks.pools.push({id:1,x:t.x,y:t.y,t:5,r:70,acc:.48});
    else{g.player.x=t.x;g.player.y=t.y;g.ks.fire={u:g.player.id,end:6,acc:.48}}
    dungeonTick(g,TICK);
    check.ok(!t.alive&&!g.cleared&&!g.pull&&g.tw.beaten[0]&&g.tw.next===1,'末次词缀击杀应自动推进目标');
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
