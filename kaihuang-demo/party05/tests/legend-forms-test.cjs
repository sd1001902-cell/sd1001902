'use strict';
// node tests/legend-forms-test.cjs [index.html]。模拟角色与存档仅存在于进程内。
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
const check=require('node:assert/strict');

function trial(){
  loadGame();SND_ON=false;
  const defs={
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
  for(const cls in defs){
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
  const saved=khCheckImport(JSON.parse(khReadDisk()));
  loadGame();check.equal(SAVE.chars.length,3);
  for(const [i,c] of SAVE.chars.entries()){
    check.equal(c.eq.weapon,saved.chars[i].eq.weapon);
    check.equal(c.eq.weapon,khHeroItemId(KH_LEGEND[c.cls]+'_57'));
    check.equal(charStats(c).flags.khForm,c.cls+'0');
    check.ok(khMainSet(c,2));check.equal(charStats(c).flags.khForm,c.cls+'2');
    check.equal(c.eq.weapon,saved.chars[i].eq.weapon);check.equal(c.khShards,0);
  }
  for(const cls of ['mage','hunter','rogue']){
    const c=make(cls,1),it=ITEM[c.eq.weapon];
    check.equal(khLegendView(it,c).n,it.n);check.equal(charStats(c).flags.khLegend,cls);
  }

  function fight(cls,ti){
    const ch=make(cls,ti),g=baseG('field',45119,{auto:false});
    const p=mkHero(g,charStats(ch),0,0,true),b=mkMob(g,'t_fei',40,48,0,{face:0});
    const a=mkHero(g,botSheet('warrior',40,'seal','QA'+(++seq)),10,0,false);
    a.hp=a.hpMax=100000;
    g.led=ledNew();g.calm=0;g.pull=true;g.boss=b;b.combat=true;b.hp=b.hpMax=1e8;p.target=b.id;
    g.rnd=()=>.99;
    appearance(p,cls,ti);
    check.ok(khLegendReady(g,p));check.ok(!khLegendReady(g,a));
    for(const kind of ['arena','bg']){g.kind=kind;check.ok(!khLegendReady(g,p))}
    g.kind='field';
    const act=(id,target=b)=>doSkill(g,p,id,target);
    const count=kind=>g.ev.filter(e=>e.k==='khLegend'&&e.kind===kind&&e.key===cls+ti).length;
    const hits=()=>g.ev.filter(e=>e.k==='dmg'&&e.s===p.id&&e.t===b.id).map(e=>e.v);
    const amount=(type='d')=>g.led.m[p.id]?.[type][ch.eq.weapon]||0;
    return {p,g,b,a,act,count,hits,amount};
  }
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
    check.equal(amount()-before,Math.round(hits().at(-2)*.3),'斩杀期追加伤害翻倍');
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
}
const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
check.ok(js,'未找到游戏入口');
const disk=new Map(),context={
  check,window:{addEventListener(){}},document:{head:{insertAdjacentHTML(){}},querySelectorAll:()=>[]},setInterval(){},
  localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)}
};
new Script(js.replace('/* party05-end */',()=>'('+trial.toString()+')();'),{filename:file}).runInNewContext(context,{timeout:12000});
console.log('通过 · 九种传说武器形态、普通与英雄六版本、切换与升阶、面板、造型、实战触发和重载');
