'use strict';
// 放在 party05/tests，或在 party05 目录调用本脚本。仅在内存中通过正式连战入口组队。
// QA_PARTS=4 QA_HTML=index.html node tests/ks-same-team.cjs
// node tests/ks-same-team.cjs --probe       检验五个席位和起手，输出 probe，不能记成通关。
// 可传 ks-real-route.cjs 同格式 JSON 数组，四种主控均为输出。每组内固定地图、词缀、路线与种子。
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const dir=fs.existsSync(path.join(__dirname,'ks-real-route.cjs'))?__dirname:path.resolve('tests');
const probe=process.argv[2]==='--probe';
const selectors={mage:0,hunter:0,warrior:1,rogue:1};
const ids=['ruins','xiong','xuangong','liubo','tiangui'];
const grid=ids.flatMap((id,wk)=>Object.entries(selectors).map(([cls,ti])=>({id,wk,cls,ti,gear:'T3c',lv:20,xp:11})));
const runs=probe?grid.slice(0,4):process.argv[2]?JSON.parse(process.argv[2]):grid;
assert(Array.isArray(runs)&&runs.length);
for(const t of runs){
  assert(ids.includes(t.id)&&Object.hasOwn(selectors,t.cls)&&selectors[t.cls]===t.ti,'主控需为炎法、精准猎人、破阵战士或淬毒刺客');
  assert(t.gear==='T3c'&&t.lv===20&&t.xp===11&&Number.isInteger(t.wk)&&t.wk>=0&&t.wk<=7&&!t.tank&&!t.mode,'固定 T3 普通一橙、20 层、熟练 11');
}
for(const key of ['QA_PILOT','QA_OBSERVE','QA_OBSERVE_LAG'])assert(process.env[key]!=='1','固定队只测常规自动路线');
if(probe)process.env.QA_PARTS='1';
process.argv[2]=JSON.stringify(runs);
function group(g,r){
  // 旅人由正式姓名和人物生成器建立。抽取阵营合法且姓名不重的成员，独立随机流不消耗战斗随机数。
  const rnd=mkRng(90351),used=new Set([CH.name,...(SAVE.soc?.P||[]).map(p=>p.n)]);
  const plan=[['warrior',0,0],['priest',1,RAID_SLOT.range[0]],null,
    ['hunter',2,RAID_SLOT.range[2]],['mage',2,RAID_SLOT.range[3]]].map(def=>{
      if(!def)return null;
      const [c,sp,slot]=def;
      for(let i=0;i<120;i++){
        const m=crewPerson(crewName(rnd,used),c);
        if(m.x>=.65)return {...m,sp,slot};
      }
      throw Error('候选不足 '+c);
    });
  assert(meetApply(g,plan),'正式组队入口拒绝固定队');
  assert(g.meetTeam.temporary&&g.ks.own&&g.player===g.party[2]&&g.tank===g.party[0]);
  r.sameTeam=plan;
  r.style=ksTankStyle(g.tank);
}
function audit(g,r){
  r.seats=g.party.map((u,i)=>{
    const m=r.sameTeam[i],me=u===g.player,c=me?r.cls:m.c,t=me?r.ti:m.sp;
    assert.equal(me,i===2);assert.equal(u.cls,c);assert.equal(u.flags.khBranch,t+1);
    assert.equal(roleOf(u),['tank','heal','dps','dps','dps'][i]);
    assert.equal(u.flags.khOrange,c+t);
    if(!me){
      assert.equal(u.kind,'bot');assert.equal(u.tree,t);
      assert.equal(u.name,m.n);assert.equal(u.race,m.r);assert.equal(u.skill,m.x);
      assert.equal(u.meetSpec,TREE[c][t].n);assert.equal(u.ai.slot,m.slot);
      assert.equal(ksExperience(g,u),r.xp);
    }
    const bar=me?charStats(CH).sk:charStats(khPartyChar(u,t,{eq:u.gear.guildBase.eq,path:{core:1,common:0}},40)).sk;
    assert.deepEqual(u.sk,bar,'技能栏与对应配装、主修不符 '+c+t);
    assert(u.sk.filter(Boolean).every(k=>SK[k]),'无效技能');
    return {seat:i,lead:me,name:u.name,race:u.race,cls:c,main:t,spec:TREE[c][t].n,role:roleOf(u),slot:u.ai.slot,
      start:[u.x,u.y],skills:u.sk.slice(),skill:u.skill,hpMax:u.hpMax,power:u.pow,armor:u.armor,crit:u.crit};
  });
}
// 保留原脚本的全程断言、正式装备来源与角色绑定。组队在默认职业配装之前，校验在配装完成之后。
const real=fs.readFileSync(path.join(dir,'ks-real-route.cjs'),'utf8');
const hook="new Function('require','process','__dirname','__filename',src)";
assert(real.split(hook).length===2,'检查本版 ks-real-route.cjs');
const setup=[
  ["g.bar=CH.bar;","g.bar=CH.bar;("+group+")(g,r);"],
  ["r.name=ksDgN(id);","("+audit+")(g,r);r.name=ksDgN(id);"]
];
if(probe){
  setup.push(["tickG(g);","tickG(g);if(tick===449){assert(g.pull&&g.party.every(u=>u.dmg||u.heal),'15 秒内应已接战');r.status='probe';r.openAt=g.t;return}"]);
  setup.push(["r.status!=='win'||r.build!==build","r.status!=='probe'||r.build!==build"]);
}
const insert=setup.map(([before,after])=>'change('+JSON.stringify(before)+','+JSON.stringify(after)+');').join('\n');
new Function('require','process','__dirname','__filename',real.replace(hook,()=>insert+'\n'+hook))(require,process,dir,__filename);
