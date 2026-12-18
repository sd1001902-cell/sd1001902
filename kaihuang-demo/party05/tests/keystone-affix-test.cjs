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
  // 刑天：首领、大怪三成血以下狂怒，伤害加三成、攻速加两成；脱战或回血解除
  {
    const g=fresh(['xingtian'],5,'xiong');
    while(!g.boss)nextStage(g);
    const B=g.boss;fight(g);check.equal(B.ksBig,1);
    B.hp=Math.round(B.hpMax*.25);ksRage(g);
    check.equal(B.ksRage,1);check.ok(B.atkK>=1.2);
    const tg=g.party.find(p=>p!==g.tank);
    const k1=ksHitK(g,B,tg,{});B.ksRage=0;const k0=ksHitK(g,B,tg,{});
    check.ok(Math.abs(k1/k0-1.3)<1e-9);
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
    while(!g.boss)nextStage(g);fight(g);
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
