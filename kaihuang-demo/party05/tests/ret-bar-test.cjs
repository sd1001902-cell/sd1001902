'use strict';
// node tests/ret-bar-test.cjs [index.html]。临时角色和内存存档，无需兑换码。
const {readFileSync}=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
function exercise(){
  const {ok,equal:eq,deepEqual:same,throws}=assert;
  const old=['pl_strike','pl_light','pl_hammer','pl_ground','pl_judge','pl_ward','pl_ray'];
  const ret=['pl_strike','pl_blade','pl_hammer','pl_ground','pl_judge','pl_storm','pl_ray'];
  const attacks=['pl_blade','pl_storm'];
  const fresh=()=>Object.assign(newChar('seal','human','paladin','惩戒测试'),{lv:40,gold:1000});
  // 正式写盘前会把单件记录对齐背包，这里照做。
  const save=c=>(khGearEnsure(c),{v:1,cur:0,chars:[c],khWardrobe:1,khOldSupply:1,...(c.khPaladinTrial?{[c.khLowPaladinTrial?'khLowPaladinGift':'khPaladinGift']:1}:{})});
  function reload(c){
    khCheckImport(save(c));
    localStorage.clear();
    localStorage.setItem(SAVE_KEY,JSON.stringify(save(c)));
    const loaded=loadGame().chars[0];
    ok(loaded && loaded!==c);eq(loaded.id,c.id);khCheckImport(SAVE);
    return loaded;
  }
  function barred(c){
    for(const id of attacks){
      ok(!knownSkills(c).includes(id));ok(!barSwap(c,1,id));
      ok(!c.bar.includes(id)&&!c.otherBar?.bar.includes(id));
      const bad={...c,bar:c.bar.slice()};bad.bar[1]=id;
      ok(!charStats(bad).sk.includes(id));
      throws(()=>khCheckImport(save(bad)),/未学会/);
      throws(()=>khCheckImport(save({...c,otherBar:{bar:bad.bar}})),/未学会/);
    }
  }
  function inspect(c){
    eq(khSpec(c).ti,2);same(c.bar,ret);
    if(c.otherBar)same(c.otherBar.bar,ret);
    same(charStats(c).sk,[...ret,'pl_verdict']);same(khMainBarPlan(c),[]);
    ok(!barSwap(c,7,'pl_blade')&&!barSwap(c,1,'pl_verdict'));
    for(const id of [...attacks,'pl_light','pl_ward'])ok(knownSkills(c).includes(id));
  }
  // 升级、手动选系、恢复自动、洗点。日常和副本分别处理。
  let c=CH=fresh();barred(c);ok(selectSkillBar(c,1));
  for(const id of ['l31','l31','l31','l32'])ok(talAdd(c,id));
  barred(c);
  for(const id of attacks)ok(skpLists().no.includes(id)&&skpNotYet(id).l.includes('惩戒'));
  ok(talAdd(c,'l32'));eq(khSpec(c).ti,2);
  for(const bar of [c.bar,c.otherBar.bar])same(bar,[...ret.slice(0,4),'pl_taunt','pl_storm','']);
  ok(khMainSet(c,2));
  for(const id of ['l11','l11','l11','l12','l12'])ok(talAdd(c,id));
  ok(khMainSet(c,-1));eq(khSpec(c).ti,0);barred(c);
  ok(khMainSet(c,2));c=reload(c);eq(c.barSet,1);
  for(const id of attacks)ok(c.bar.includes(id)&&c.otherBar.bar.includes(id));
  ok(talReset(c));barred(reload(c));
  // 日常只带风暴，副本只带圣光之刃。切系期间读档，回到惩戒仍保留两套安排。
  c=fresh();
  for(const id of ['l31','l31','l31','l32','l32','l21','l21','l21','l22','l22'])ok(talAdd(c,id));
  ok(khMainSet(c,2));ok(barSwap(c,1,'pl_light'));ok(selectSkillBar(c,1));
  ok(barSwap(c,5,'pl_ward'));ok(barSwap(c,3,'pl_blade'));
  const day=c.otherBar.bar.slice(),raid=c.bar.slice();
  for(let i=0;i<2;i++){
    ok(khMainSet(c,1));barred(c);c=reload(c);
    ok(khMainSet(c,2));c=reload(c);same(c.bar,raid);same(c.otherBar.bar,day);
  }
  ok(khMainSet(c,1));ok(barSwap(c,3,'pl_hammer'));
  const edited=c.bar.slice();ok(khMainSet(c,2));same(c.bar,edited);same(c.otherBar.bar,day);
  // 先固定浅层惩戒，再点守誓或圣疗第三层，旧主修腾出的格子需在学习新技能前恢复。
  for(const ti of [0,1]){
    c=fresh();ok(selectSkillBar(c,1));
    for(const id of ['l31','l31','l31','l32','l32'])ok(talAdd(c,id));
    ok(khMainSet(c,2));
    for(const t of TREE.paladin[ti].t)while(talAdd(c,t.id)){}
    c=reload(c);barred(c);eq(khSpec(c).ti,ti);
    for(const b of [c.bar,c.otherBar.bar]){
      ok(b.includes('pl_light')&&b.includes('pl_ward')&&!b.includes(''));
      ok(b.includes(ti?'pl_dawn':'pl_shield'));
    }
  }
  // 与普通满级角色按同一顺序加点。两个分栏先于天赋解锁。
  c=fresh();ok(selectSkillBar(c,1));
  for(const j of botTrees(c.cls,2))for(const t of TREE.paladin[j].t)while(talAdd(c,t.id)){}
  eq(talSpent(c),39);ok(khMainSet(c,2));inspect(c);inspect(reload(c));
  // 老档只有一栏，或仅将其中一栏换位。
  const single={...c,bar:old.slice()};delete single.otherBar;delete single.barSet;inspect(reload(single));
  c.bar=old.slice();c.otherBar.bar=old.slice();
  [c.otherBar.bar[0],c.otherBar.bar[2]]=[old[2],old[0]];
  const custom=c.otherBar.bar.slice();
  c=reload(c);same(c.bar,ret);same(c.otherBar.bar,custom);
  ok(selectSkillBar(c,0));same(c.bar,custom);same(c.otherBar.bar,ret);
  for(const id of attacks)ok(skpLists().spare.includes(id));
  for(const {slot,id} of khMainBarPlan(c))ok(barSwap(c,slot,id));
  same(c.bar,[ret[2],ret[1],ret[0],...ret.slice(3)]);same(c.otherBar.bar,ret);
  // 精确换回旧默认也属玩家自选，两套标记不互串。切栏、写盘、再读均保留。
  ok(selectSkillBar(c,1));ok(barSwap(c,1,'pl_light'));ok(barSwap(c,5,'pl_ward'));
  const other=c.otherBar.bar.slice();same(c.bar,old);ok(saveGame());loadGame();c=CH;
  same(c.bar,old);same(c.otherBar.bar,other);eq(c.barSet,1);
  ok(selectSkillBar(c,0));c=reload(c);same(c.bar,other);same(c.otherBar.bar,old);
  throws(()=>khCheckImport(save({...c,otherBar:{bar:old,retSlots:[1,1]}})),/标记异常/);
  // 两档试用模板、两阵营、两栏旧默认与三套联动换装。
  for(const fac of ['seal','star'])for(const preset of [khPaladinPreset,khLowPaladinPreset]){
    let p=preset(fac);inspect(p);
    p.bar=old.slice();p.otherBar.bar=old.slice();p=reload(p);inspect(p);
    ok(skpLists().spare.includes('pl_light')&&skpLists().spare.includes('pl_ward'));
    for(const ti of [0,1,2]){
      ok(khFitApply(p,ti).ok);eq(khSpec(p).ti,ti);p=reload(p);
      if(ti===2)inspect(p);else {barred(p);ok(p.bar.includes('pl_light')&&p.bar.includes('pl_ward'))}
    }
  }
  const bot=botTalOf('paladin',40,2).sk;
  ok(bot.includes('pl_light')&&bot.includes('pl_ward')&&!attacks.some(id=>bot.includes(id)));
  console.log('通过 · 惩戒主修解锁、双栏与旧档迁移、换系洗点、手调重载、双阵营试用角色、机器人保留原栏');
}
const raw=readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
const disk=new Map();
vm.runInNewContext(raw.replace('/* party05-end */',()=>';('+exercise.toString()+')();'),{
  window:{addEventListener(){}},document:{head:{insertAdjacentHTML(){}},querySelectorAll(){return []}},
  localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k),clear:()=>disk.clear()},
  setInterval(){},assert,console
},{timeout:15000});
