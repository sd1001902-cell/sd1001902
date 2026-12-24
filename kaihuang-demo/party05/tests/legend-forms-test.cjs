'use strict';
// node tests/legend-forms-test.cjs [index.html]。模拟角色与存档仅存在于进程内。
// 按打开橙武开关的状态验证，封存状态见 legend-seal-test.cjs。
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
const check=require('node:assert/strict');
const legend=require('./legend-switch.cjs');

function trial(){
  loadGame();SND_ON=false;
  const defs={
    mage:[['祝融·焚天','crit mastery'],['共工·覆海','haste mastery'],['雷公·列缺','crit haste']],
    hunter:[['后羿·落日','crit haste'],['白泽·同狩','crit mastery'],['毕方·流翎','haste pen']],
    rogue:[['九尾·无相','crit pen','dagger'],['相柳·蚀骨','mastery haste','dagger'],['烛阴·隙影','crit haste','dagger']],
    warrior:[['不周山·镇天','block vers','kite'],['盘古·开天','crit pen'],['蚩尤·双煞','crit haste','dagger']],
    paladin:[['昊天·神御','block mastery','sun'],['扶桑·曙光','haste mastery'],['帝俊·天罚','crit mastery']],
    priest:[['女娲·补天','mastery mana'],['伏羲·八卦','haste mastery'],['冥河·噬魂','crit haste']]
  };
  let seq=0;
  function make(cls,ti){
    const c=newChar('seal','human',cls,'QA'+(++seq));
    c.lv=40;lvLearn(c);
    // 浅层三修用来验证同一件装备即时变形，实战用完整的主、副修天赋。
    for(const branch of (ti==null?[0,1,2]:botTrees(cls,ti))){
      for(const t of TREE[cls][branch].t)while((ti!=null||talSpent(c,branch)<5)&&talAdd(c,t.id)){}
    }
    if(ti!=null)check.ok(khMainSet(c,ti));
    c.eq={weapon:khHeroItemId(KH_LEGEND[cls]+'_57')};
    return c;
  }
  function appearance(actor,cls,ti){
    const weapon=heroLook(actor).G.wp;
    check.equal(weapon.khForm,cls+ti);
    check.equal(weapon.off||null,defs[cls][ti][2]||null,cls+ti+' 副手');
  }
  const points=g=>Object.values(g).reduce((a,b)=>a+b,0);
  // 每批三名角色，分别写盘和读回，避免超过单档四个栏位。
  function inventory(cls){
    const c=make(cls),other=make(cls,1);
    const base=KH_LEGEND[cls],ids=[base,base+'_55',base+'_57'];
    check.ok(addChar(c));
    for(const hero of [false,true])for(const [rank,key] of ids.entries()){
      const id=hero?khHeroItemId(key):key,it=ITEM[id],before=JSON.stringify(it);
      c.eq.weapon=other.eq.weapon=id;
      const effects=new Set();
      for(const ti of [0,1,2,0]){
        const [name,affix]=defs[cls][ti];
        check.ok(khMainSet(c,ti));check.equal(khSpec(c).ti,ti);
        const view=khLegendView(it,c),st=charStats(c);
        check.equal(view.id,id);check.equal(view.il,(hero?57:53)+rank*2);
        check.equal(view.n,(hero?'英雄·':'')+name+['','·晨星','·破晓'][rank]);
        check.equal(view.khForm,cls+ti);check.equal(view.pow,it.pow);
        check.equal(points(view.green),points(it.green));
        check.deepEqual(Object.keys(view.green).sort(),affix.split(' ').sort());
        check.ok(view.legendText&&view.look.pal.length===4);
        effects.add(view.legendText);
        check.equal(st.flags.khLegend,cls);check.equal(st.flags.khForm,cls+ti);check.equal(st.flags.khWeapon,id);
        check.deepEqual(st.sec.rating,view.green,'面板与装备绿字必须一致');
        appearance(c,cls,ti);
        check.equal(khLegendView(it,other).khForm,cls+'1','不能借用当前角色的主修');
        check.equal(JSON.stringify(it),before,'不能修改共用物品表');
        check.equal(c.eq.weapon,id);check.equal(c.bag.length,0);
      }
      check.equal(effects.size,3,'同一武器应有三种特效');
    }
    // 同一件武器被三套配装引用。失败要还原，成功同时更新，主修变化不能重复扣费。
    for(const hero of [false,true]){
      c.eq.weapon=hero?khHeroItemId(base):base;c.khShards=12;
      for(let i=0;i<3;i++)check.ok(khFitSave(c,i));
      for(let i=1;i<=2;i++){
        check.ok(khMainSet(c,i));
        const old=c.eq.weapon,cost=c.khShards,next=hero?khHeroItemId(ids[i]):ids[i];
        check.equal(khAscend(c,old,()=>false),false);
        check.equal(c.eq.weapon,old);check.equal(c.khShards,cost);
        check.ok(c.khFits.every(f=>f.eq.weapon===old));
        check.equal(khAscend(c,old,saveGame),next);
        check.equal(c.khShards,i===1?8:0);check.ok(c.khFits.every(f=>f.eq.weapon===next));
        check.equal(charStats(c).flags.khForm,cls+i);
      }
    }
    check.ok(khMainSet(c,0));check.equal(c.khShards,0);check.equal(c.bag.length,0);
    check.ok(saveGame());
  }
  for(const batch of [['warrior','paladin','priest'],['mage','hunter','rogue']]){
    for(const cls of batch)inventory(cls);
    const saved=khCheckImport(JSON.parse(khReadDisk()));
    loadGame();check.equal(SAVE.chars.length,3);
    for(const [i,c] of SAVE.chars.entries()){
      check.equal(c.cls,batch[i]);
      check.equal(c.eq.weapon,saved.chars[i].eq.weapon);
      check.equal(c.eq.weapon,khHeroItemId(KH_LEGEND[c.cls]+'_57'));
      check.equal(charStats(c).flags.khForm,c.cls+'0');
      check.ok(khMainSet(c,2));check.equal(charStats(c).flags.khForm,c.cls+'2');
      check.equal(c.eq.weapon,saved.chars[i].eq.weapon);check.equal(c.khShards,0);
      check.ok(c.khFits.every(f=>f.eq.weapon===c.eq.weapon));
    }
    while(SAVE.chars.length)check.ok(delChar(SAVE.chars.length-1));
  }

  function fight(cls,ti){
    const ch=make(cls,ti),g=baseG(scene,45119,{auto:false});
    const p=mkHero(g,charStats(ch),0,0,true),b=mkMob(g,'t_fei',40,48,0,{face:0});
    const a=mkHero(g,botSheet('warrior',40,'seal','QA'+(++seq)),10,0,false);
    a.hp=a.hpMax=100000;
    g.led=ledNew();g.calm=0;g.pull=true;g.boss=b;b.combat=true;b.hp=b.hpMax=1e8;p.target=b.id;
    g.rnd=()=>.99;
    appearance(p,cls,ti);
    check.ok(khLegendReady(g,p));check.ok(!khLegendReady(g,a));
    for(const kind of ['arena','bg']){g.kind=kind;check.ok(!khLegendReady(g,p))}
    g.kind=scene;
    for(const mode of ['arena','bg','pvp']){g.mode=mode;check.ok(!khLegendReady(g,p))}
    delete g.mode;
    const act=(id,target=b)=>doSkill(g,p,id,target);
    const count=kind=>g.ev.filter(e=>e.k==='khLegend'&&e.kind===kind&&e.key===cls+ti).length;
    const hits=()=>g.ev.filter(e=>e.k==='dmg'&&e.s===p.id&&e.t===b.id).map(e=>e.v);
    const amount=(type='d')=>g.led.m[p.id]?.[type][ch.eq.weapon]||0;
    const foe=(x,y=0,combat=true)=>{
      const e=mkMob(g,'t_fei',40,x,y,{face:0});
      e.hp=e.hpMax=1e8;e.combat=combat;return e
    };
    const shot=(id,target=b)=>{
      const n=g.proj.length;act(id,target);
      const pr=g.proj.splice(n,1)[0];check.ok(pr&&pr.tid===target.id,id+' 需要命中原目标');
      g.led.at(p.id,pr.lsk);khProjectileDamage(g,p,target,pr);g.led.at(0);
    };
    const event=kind=>g.ev.findLast(e=>e.k==='khLegend'&&e.kind===kind);
    const strike=(e,n,phys=1)=>Math.round(n*heroMul(g,p,e,{phys,khWeapon:1,khOr:1,nocrit:1})*p.pow*p.dmgK*(phys?1-e.armor:1));
    return {p,g,b,a,act,count,hits,amount,foe,shot,event,strike};
  }
  // 先保留原九种场景的所有断言，再对两种 PvE 环境分别验证新形态。
  let scene='field';
  {
    const {p,g,b,a,act,count}=fight('warrior',0);
    for(let i=0;i<3;i++){g.t+=9;act('w_bash')}
    act('w_reflect',p);
    check.equal(count('ward'),1);check.equal(a.khShell,8000);
    refreshHero(g,charStats(make('warrior',1)));
    check.ok(!p.khSoul&&!a.khShell,'切主修后不能残留旧武器状态');
    appearance(p,'warrior',1);
  }
  {
    const {g,b,p,act,count,hits,amount}=fight('warrior',1);
    act('w_cleave');check.equal(count('rift'),0);
    addBuff(b,'sunder',12,{by:p.id,n:3});act('w_cleave');
    check.equal(count('rift'),1);check.ok(!p.khShell);
    check.equal(amount(),Math.round(hits().at(-2)*.15));
    const before=amount();
    b.hp=b.hpMax*.3;act('w_cleave');
    check.equal(amount()-before,Math.round(hits().at(-2)*.15),'断岳裂地不再随血线翻倍');
    const prior=amount();
    p.res=50;check.equal(castSk(g,p,'w_rend',true),'ok');
    check.equal(p.actId,'w_execute');
    check.equal(amount()-prior,Math.round(hits().at(-2)*.30),'斩杀对三层破甲的目标触发强化裂地');
    check.equal(count('rift'),3);
    p.res=50;p.gcd=0;rmBuff(b,'sunder',p.id);
    addBuff(b,'sunder',12,{by:p.id+1,n:6});
    addBuff(b,'sunder',12,{by:p.id,n:2});
    check.equal(castSk(g,p,'w_rend',true),'ok');
    check.equal(hasBuff(b,'sunder',p.id).n,3);
    check.equal(count('rift'),3,'不能借用队友的破甲或预支本次斩杀新叠的一层');
    p.res=50;p.gcd=0;
    check.equal(castSk(g,p,'w_rend',true),'ok');
    check.equal(count('rift'),4);
    check.equal(count('ward'),0);
  }
  {
    const {g,b,p,count,amount,hits}=fight('warrior',2);
    const crit=()=>dealDmg(g,p,b,100,{phys:1,melee:1,crit:1});
    crit();g.t+=5.1;crit();crit();check.equal(count('frenzy'),0);
    crit();
    check.equal(count('frenzy'),1);check.ok(p.khSoul.until>g.t);
    crit();check.equal(amount(),Math.round(hits().at(-2)*.1));
    const before=amount();g.t+=7;crit();crit();crit();check.equal(amount(),before);
    check.equal(count('frenzy'),1,'冷却内不得连触发');
  }
  {
    const {g,b,p,count,amount,hits}=fight('warrior',2);
    b.hp=b.hpMax*.25;p.crit=1;
    for(let i=0;i<3;i++){
      p.res=50;p.gcd=0;g.t+=1;g.tick+=30;
      check.equal(castSk(g,p,'w_rend',true),'ok');check.equal(p.actId,'w_execute');
    }
    check.equal(count('frenzy'),1,'双煞接受斩杀直接暴击积累战意');
    p.res=50;p.gcd=0;g.t+=1;g.tick+=30;
    check.equal(castSk(g,p,'w_rend',true),'ok');
    check.equal(amount(),Math.round(hits().at(-2)*.10),'狂攻期间斩杀不重复触发');
  }
  {
    const {g,b,p,a,count}=fight('paladin',0);
    dealDmg(g,b,p,p.hpMax*.3,{raw:1});check.equal(count('bastion'),0);
    dealDmg(g,b,p,p.hpMax*.25,{raw:1});
    check.equal(count('bastion'),1);
    check.equal(dealDmg(g,b,p,1000,{raw:1}),900);
    check.equal(dealDmg(g,b,a,1000,{raw:1}),950);
    a.x=500;check.equal(dealDmg(g,b,a,1000,{raw:1}),1000,'离开领域不再享受减伤');
  }
  {
    const {a,act,count,amount}=fight('paladin',1);
    a.hp=10000;act('pl_light',a);check.equal(count('dawn'),1);check.ok(a.hp>24000);
    act('pl_light',a);check.equal(count('dawn'),1);check.equal(amount('h'),14000);
  }
  {
    const {g,b,act,count,amount,hits}=fight('paladin',2);
    act('pl_strike');act('pl_judge');check.equal(count('verdict'),0);
    for(let n=0;n<3;n++)act('pl_strike');
    for(let i=0;i<4;i++)mkMob(g,'t_fei',40,b.x,30+i*10,{face:0}).combat=true;
    act('pl_judge');check.equal(count('verdict'),1);check.equal(count('dawn'),0);
    const base=hits().at(-2);
    check.equal(amount(),Math.round(base*.2)+3*Math.round(base*.2*.5),'天罚最多溅射三名敌人');
  }
  {
    const {g,p,a,act,count,amount}=fight('priest',0);
    a.hp=25000;act('p_prayer',p);check.equal(count('spring'),1);
    const hp=a.hp;
    for(let i=0;i<7;i++){g.t++;khLegendTick(g,p)}
    check.equal(a.hp-hp,9000);check.equal(amount('h'),9000);
    act('p_bloom',p);check.equal(count('spring'),1);
  }
  {
    const {g,b,p,a,act,count}=fight('priest',1);
    act('p_ward',a);check.ok(a.shield>p.hpMax*.2);
    dealDmg(g,b,a,p.hpMax*.15,{raw:1});check.equal(count('trigram'),0);
    dealDmg(g,b,a,p.hpMax*.15,{raw:1});check.equal(count('trigram'),1);
    check.equal(p.khSoul.x,a.x);
    check.equal(khLegendTaken(g,p),.92);g.t+=7;check.equal(khLegendTaken(g,p),1);
    check.equal(count('spring'),0);
  }
  {
    const {g,p,b,act,count,hits,amount}=fight('priest',2);
    act('p_prayer');act('p_drain');
    const start=hits().length;
    for(let i=0;i<3;i++){g.t++;unitUpdate(g,b,1)}
    check.equal(count('devour'),0);g.t++;unitUpdate(g,b,1);
    check.equal(count('devour'),1);check.equal(count('spring'),0);check.ok(!p.khShell);
    check.equal(amount(),Math.round(hits().slice(start,start+8).reduce((a,b)=>a+b,0)*.16));
  }
  for(scene of ['field','dungeon'])wild();
  function wild(){
    {
      const {p,g,b,foe,shot,hits,amount,count}=fight('mage',0);
      shot('m_bolt');check.equal(p.khSoul.points,1);
      shot('m_pyro');check.equal(p.khSoul.points,3);
      const sum=hits().reduce((a,b)=>a+b,0);
      g.t++;unitUpdate(g,b,1);check.equal(p.khSoul.points,3,'灼烧不充能');
      check.equal(p.khSoul.sum,sum);
      const idle=foe(70,0,false),far=foe(380),adds=[0,1,2,3].map(i=>foe(80+i*10));
      shot('m_pyro');
      const fire=(sum+hits().at(-2))*.12;
      check.equal(count('firebird'),1);check.equal(p.khSoul.points,0);
      check.equal(amount(),Math.round(fire)+3*Math.round(fire/2),'焚天只溅射三个交战目标');
      check.equal(adds[3].taken+idle.taken+far.taken,0);
      check.ok(!idle.combat);
      for(let i=0;i<3;i++)shot('m_pyro');
      check.equal(count('firebird'),2);check.equal(p.khSoul.sum+p.khSoul.points,0,'超出门槛也重置');
    }
    {
      const {g,b,p,act,shot,count,hits,amount,foe,strike}=fight('mage',1);
      act('m_counter');check.equal(p.khSoul.points,0);
      shot('m_ice');g.t+=5.01;khLegendTick(g,p);check.equal(p.khSoul.points,0);
      for(let i=0;i<4;i++)shot('m_bolt');
      check.equal(count('sea'),0);shot('m_bolt');
      check.equal(count('sea'),1);check.equal(p.khSoul.surge.until,g.t+4);
      const far=foe(399),idle=foe(70,0,false);
      shot('m_ice',far);check.equal(count('icebreak'),0,'洪流外不触发碎浪');
      shot('m_ice');check.equal(count('icebreak'),1);check.equal(amount(),Math.round(hits().at(-2)*.1));
      const extras=Array.from({length:5},(_,i)=>foe(60+i*10)),before=amount();
      const tick=[b,...extras.slice(0,4)].reduce((n,e)=>n+strike(e,45,0),0);
      g.t+=.25;
      for(let n=1;n<=4;n++){
        khLegendTick(g,p);check.equal(amount()-before,n*tick,'每秒最多波及五个交战目标');g.t++
      }
      khLegendTick(g,p);check.ok(!p.khSoul.surge);check.equal(extras[4].taken+idle.taken,0);
      shot('m_ice');check.equal(count('icebreak'),1,'洪流结束没有碎浪');
    }
    {
      const {g,p,b,act,count,hits,amount,event,foe}=fight('mage',2);
      const adds=[0,1,2].map(i=>foe(100+i*30));
      for(const n of [1,2]){
        p.stk=n===1?null:{id:'charge',n:t2charge(p),t:4};
        const old=amount(),start=hits().length;
        act('m_chain');
        check.equal(count('thunder'),n,'每次连环电只触发一次列缺');
        check.equal(event('thunder').pts,n);check.equal(event('thunder').t,b.id);
        check.equal(amount()-old,n*Math.round(hits()[start]*.65));
        check.equal(hits().length-start,n+1);
      }
      check.ok(adds.every(e=>e.taken>0),'连环电弹跳必须命中其他目标');
      check.ok(g.led.m[p.id].d.m_chain>0);
    }
    for(const single of [true,false]){
      const {b,p,foe,act,count,amount,event,strike}=fight('hunter',0);
      act('h_pierce');act('h_aim');act('h_pierce');
      check.equal(p.khSoul.points,3);check.equal(count('sun'),0);
      const idle=foe(120,0,false),off=foe(100,175),behind=foe(-20),far=foe(650);
      const line=single?[]:[0,1,2,3].map(i=>foe(95+40*i));
      act('h_aim');
      check.equal(event('sun').pts,single?1:4);
      check.equal(amount(),single?strike(b,498):[b,...line.slice(0,3)].reduce((n,e)=>n+strike(e,166),0));
      check.equal(idle.taken+off.taken+far.taken+behind.taken+(line[3]?.taken||0),0);
      check.equal(p.khSoul.points,0);
    }
    {
      const {g,b,p,foe,act,count,hits,amount}=fight('hunter',1);
      const other=foe(300);act('h_bite',other);check.equal(p.khSoul.points,2);
      p.pet.x=b.x;p.pet.y=b.y;p.pet.t=0;petTick(g,p,TICK);
      check.equal(p.khSoul.points,1,'普通撕咬换猎物重计');check.equal(p.khSoul.prey,b.id);
      act('h_quick');check.equal(p.khSoul.points,2,'呼应计一层');
      act('h_bite');check.equal(count('fang'),1);check.equal(p.khSoul.points,0);
      check.equal(amount(),Math.round(hits().slice(0,3).reduce((a,b)=>a+b,0)*.35));
      g.t++;unitUpdate(g,b,1);check.equal(p.khSoul.points,0,'流血不积爪痕');
    }
    for(const own of [false,true]){
      const {b,p,a,act,amount,event,strike,count,hits}=fight('hunter',2);
      act('h_quick');act('h_bomb');check.equal(p.khSoul.points,3);check.equal(count('feathers'),0);
      addBuff(b,'poison',5,{by:own?p.id:a.id,dps:10,acc:0});
      const n=hits().length;act('h_bomb');
      check.equal(event('feathers').pts,Number(own));
      check.equal(p.khSoul.points,1,'超过四羽的部分保留');
      check.equal(hits().length-n,3);check.equal(amount(),3*strike(b,own?95:65),'只认自己的毒');
    }
    {
      const {g,b,p,act,hits,amount,count}=fight('rogue',0);
      p.cp=5;g.rnd=()=>.25;act('r_exec');check.equal(count('shade'),0);
      b.shield=20;p.cp=5;g.rnd=()=>.2499;act('r_exec');
      check.equal(count('shade'),1);check.equal(amount(),Math.floor(hits().at(-2)*.6),'残影只按扣血量');
      b.shield=1e7;p.cp=5;act('r_exec');check.equal(count('shade'),1,'完全吸收不出残影');
    }
    {
      const {p,a,g,b,act,foe,hits,count,amount}=fight('rogue',1);
      act('r_poison');for(let i=0;i<5;i++){g.t++;unitUpdate(g,b,1)}
      check.equal(count('viper'),0);check.equal(p.khSoul.points,5);
      const wrong=foe(60),clean=foe(70),far=foe(390),adds=[80,90,100].map(x=>foe(x));
      for(const e of [wrong,far,...adds])addBuff(e,'poison',8,{by:e===wrong?a.id:p.id,dps:22,acc:0});
      g.t++;unitUpdate(g,b,1);
      const poison=hits().slice(0,6).reduce((a,b)=>a+b,0)*.18;
      check.equal(count('viper'),1);check.equal(p.khSoul.points,0);
      check.equal(amount(),Math.round(poison)+2*Math.round(poison/2));
      check.equal(wrong.taken+clean.taken+far.taken+adds[2].taken,0);
      check.equal(adds[0].taken,Math.round(poison/2));check.equal(adds[1].taken,adds[0].taken);
    }
    {
      const {p,g,b,act,hits,count,amount}=fight('rogue',2);
      act('r_step');check.equal(count('eclipse'),1);check.equal(p.khSoul.until,4);check.equal(p.khSoul.cd,8);
      act('r_cut');check.equal(count('wheel'),1);
      const old=amount();check.equal(old,Math.round(hits().at(-2)*.16));
      dealDmg(g,p,b,40,{melee:1,khPeriodic:'bleed'});dealDmg(g,p,b,60,{melee:1,khExtra:1});
      g.t=4;act('r_flurry',p);act('r_cut');check.equal(count('eclipse'),1);check.equal(amount(),old);
      g.t=8;act('r_flurry',p);check.equal(count('eclipse'),2);check.equal(p.khSoul.until,12);
      g.t=16;act('r_phantom',b);check.equal(count('eclipse'),3);
      refreshHero(g,charStats(make('rogue',0)));check.ok(!p.khSoul,'换主修清掉双轮');
    }
  }
}
const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
check.ok(js,'未找到游戏入口');
const disk=new Map(),context={
  check,window:{addEventListener(){}},document:{head:{insertAdjacentHTML(){}},querySelectorAll:()=>[]},setInterval(){},
  localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)}
};
new Script(legend(js,true).replace('/* party05-end */',()=>'('+trial.toString()+')();'),{filename:file}).runInNewContext(context,{timeout:12000});
console.log('通过 · 六职业十八种传说武器形态、普通与英雄六版本、切换与升阶、面板、造型、实战触发和重载');
