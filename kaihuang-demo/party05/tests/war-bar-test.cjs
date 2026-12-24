'use strict';
// node tests/war-bar-test.cjs index.html [旧版入口]。两个版本只共用进程内的独立虚拟存档。
const {readFileSync}=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
function previous(){
  const {hero}=khWarriorFromFits(khWarriorPreset(),{fac:'seal'});
  assert.ok(khFitApply(hero,1).ok);
  for(const b of [hero,hero.otherBar]){
    b.bar[4]='w_quake';delete b.tearSlot;
  }
  const save={v:1,cur:0,chars:[hero],khWardrobe:1,khOldSupply:1,khWarriorImported:1};
  khCheckImport(save);
  localStorage.setItem(SAVE_KEY,JSON.stringify(save));
}
function exercise(){
  const {ok,equal:eq,deepEqual:same,throws}=assert,tear='w_tear',exec='w_execute',rend='w_rend',quake='w_quake';
  const original=['w_slash','w_charge','w_bash',rend,quake,'w_army','w_cleave'];
  const arms=original.slice();arms[4]=tear;
  const fresh=()=>Object.assign(newChar('seal','human','warrior','试炼'),{lv:40,gold:1000});
  const save=c=>({v:1,cur:0,chars:[c],khWardrobe:1,khOldSupply:1,...(c.khWarriorTrial?{khWarriorImported:1}:{})});
  function reload(c){
    khCheckImport(save(c));
    localStorage.clear();localStorage.setItem(SAVE_KEY,JSON.stringify(save(c)));
    const loaded=loadGame().chars[0];khCheckImport(SAVE);
    eq(loaded.id,c.id);same(loaded.tal,c.tal);same(loaded.eq,c.eq);
    // 有核心橙装、还没有通用橙装的角色，读档时自动补一件进背包
    const gift=khOrangeComId('warrior'),lack=[0,1,2].some(ti=>khOrangeHave(c,khOrangeId('warrior',ti)))&&!khOrangeHave(c,gift);
    same(loaded.bag,lack?[...c.bag,gift]:c.bag);
    return loaded;
  }
  function inspect(c){
    same(c.bar,arms);same(c.otherBar.bar,arms);
    same(charStats(c).sk,[...arms,'w_break']);same(khMainBarPlan(c),[]);
    ok(!barSwap(c,4,exec));ok(!knownSkills(c).includes(exec));
    ok(skpSkillText(rend,charStats(c)).includes('斩杀'));
  }
  function barred(c){
    ok(!knownSkills(c).includes(tear)&&!barSwap(c,4,tear));
    for(const id of [tear,exec]){
      ok(!c.bar.includes(id)&&!c.otherBar?.bar.includes(id));
      const bad={...c,bar:c.bar.slice()};bad.bar[4]=id;
      ok(!charStats(bad).sk.includes(id));
      throws(()=>khCheckImport(save(bad)),/未学会/);
      throws(()=>khCheckImport(save({...c,otherBar:{bar:bad.bar}})),/未学会/);
    }
  }
  // 两栏分别识别旧默认，副本栏在前台或后台均生效。上版日常/副本栏裂锋差异可一同迁移。
  const old=JSON.parse(localStorage.getItem(SAVE_KEY)).chars[0];
  for(const i of [0,1]){
    const c=JSON.parse(JSON.stringify(old));if(i)ok(selectSkillBar(c,1));
    inspect(reload(c));
    delete c.khWarriorBarV;
    const backup=i?c:c.otherBar;backup.bar[3]='w_wall';backup.lvOff={w_rend:1};
    inspect(reload(c));
  }
  let c=JSON.parse(JSON.stringify(old));
  [c.otherBar.bar[0],c.otherBar.bar[1]]=['w_charge','w_slash'];
  const custom=c.otherBar.bar.slice();
  c=reload(c);same(c.bar,arms);same(c.otherBar.bar,custom);
  ok(selectSkillBar(c,1));CH=c;
  ok(skpLists().spare.includes(tear));
  same(khMainBarPlan(c),[{slot:4,id:tear}]);
  for(const {id,slot} of khMainBarPlan(c))ok(barSwap(c,slot,id));
  same(c.bar,[...custom.slice(0,4),tear,...custom.slice(5)]);
  ok(selectSkillBar(c,0));ok(barSwap(c,4,quake));
  const untouched=c.otherBar.bar.slice();
  c=reload(c);same(c.bar,original);same(c.otherBar.bar,untouched);
  throws(()=>khCheckImport(save({...c,tearSlot:7})),/撕裂栏位/);
  throws(()=>khCheckImport(save({...c,otherBar:{bar:arms,tearSlot:-2}})),/撕裂栏位/);

  // 浅层双主修切系和洗点。换系前的自定义位置、取下标记分栏保存。
  c=CH=fresh();ok(selectSkillBar(c,1));
  for(const id of ['w21','w21','w21','w22'])ok(talAdd(c,id));
  barred(c);ok(skpLists().no.includes(tear));ok(skpNotYet(tear).l.includes('破阵'));
  ok(talAdd(c,'w22'));ok(khMainSet(c,1));ok(skpLists().onBar.includes(tear));
  ok(barSwap(c,1,tear));ok(selectSkillBar(c,0));ok(barSwap(c,4,quake));
  const day=c.bar.slice(),raid=c.otherBar.bar.slice();
  for(const id of ['w31','w31','w31','w32','w32'])ok(talAdd(c,id));
  ok(khMainSet(c,2));barred(c);c=reload(c);barred(c);
  ok(khMainSet(c,1));c=reload(c);same(c.bar,day);same(c.otherBar.bar,raid);
  ok(khMainSet(c,2));ok(selectSkillBar(c,1));ok(barSwap(c,1,'w_bash'));
  const edited=c.bar.slice();ok(khMainSet(c,1));same(c.bar,edited);same(c.otherBar.bar,day);
  ok(talReset(c));barred(reload(c));
  // 先点铁壁再点破阵，切主修时两栏都应立即可用，无需等下次读档。
  c=fresh();ok(selectSkillBar(c,1));
  for(const id of ['w11','w11','w11','w12','w12','w21','w21','w21','w22','w22'])ok(talAdd(c,id));
  eq(khSpec(c).ti,0);ok(khMainSet(c,1));
  for(const b of [c,c.otherBar])ok(b.bar.includes(tear)&&b.bar.includes(rend));
  const switched=c.bar.slice();same(reload(c).bar,switched);
  // 普通角色 6 级可用，满级默认栏和模板一致。战士的斩杀只能通过裂锋变招。
  c=fresh();c.lv=6;
  for(const id of ['w21','w21','w21','w22','w22'])ok(talAdd(c,id));
  ok(c.bar.includes(tear)&&c.bar.includes(rend));c.lv=40;
  for(const t of TREE.warrior[1].t)while(talAdd(c,t.id)){}
  same(c.bar,arms);
  eq(TAL.w25.n,'重伤');eq(TAL.w2a.n,'猝死');eq(TAL.w3a.n,'猝死');
  eq(charStats(c).flags.t_sunder5,3);eq(charStats(c).flags.t_warpath,3);
  for(const fac of ['seal','star']){
    let p=khWarriorFromFits(khWarriorPreset(),{fac}).hero;
    for(const ti of [0,1,2,1]){
      ok(khFitApply(p,ti).ok);eq(khSpec(p).ti,ti);p=reload(p);
      if(ti===1)inspect(p);else barred(p);
      if(ti===2){
        eq(charStats(p).flags.t_critdmg,3);
        ok(p.bar.includes(rend)&&p.bar.includes(quake));
        ok(skpSkillText(rend,charStats(p)).includes('30%'));
      }
    }
  }
  const bot=botTalOf('warrior',40,1).sk;
  ok(bot.includes(quake)&&!bot.includes(tear)&&!bot.includes(exec));
  console.log('通过 · 破阵撕裂、两系斩杀入口、原天赋保留、旧存档迁移、手调双栏、换系洗点和战士三系模板');
}
const disk=new Map();
function run(path,fn){
  const raw=readFileSync(path,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
  vm.runInNewContext(raw.replace('/* party05-end */',()=>';('+fn.toString()+')();'),{
    window:{addEventListener(){}},document:{head:{insertAdjacentHTML(){}},querySelectorAll(){return []}},
    localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k),clear:()=>disk.clear()},
    setInterval(){},assert,console
  },{timeout:15000});
}
const target=process.argv[2]||'index.html';
run(process.argv[3]||target,previous);run(target,exercise);
