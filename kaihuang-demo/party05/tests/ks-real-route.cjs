'use strict';
// QA_PARTS=3 node tests/ks-real-route.cjs check
// 读取同版本的连续 11 区全程测试，保留正式入场、装备绑定、首领、重开、限时和掉落。
// QA_HTML 可指定候选入口。check 按 5 图和装备带跑，all-weeks 对照八周。
// 只接受已有物品。Tn 为普通，Hn 为英雄，c 为一阶核心，x 为双三阶。
process.env.TZ='UTC';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const mode=process.argv[2]||'check';
const ids=['ruins','xiong','xuangong','liubo','tiangui'];
const bands=[['T0',2],['T0',5],['T1',10],['H1',12],['T2c',15],['H2c',15],['T3c',18],['T3c',20],['H3c',20],['H3x',20]];
const sweep=(gear,lv,wk)=>ids.map(id=>({id,gear,lv,wk,cls:'mage',ti:0,xp:lv===2?0:11}));
if(['check','all-weeks','top','weekly','weekly-top'].includes(mode)){
  // weekly 固定 T3 普通一橙，weekly-top 固定双满阶，按八周轮流检查不同地图。
  const high=mode==='weekly'?'T3c':'H3x';
  const weeks=mode==='check'?[2]:[0,1,2,3,4,5,6,7];
  const options=mode.startsWith('weekly')
    ?weeks.map(wk=>sweep(high,20,wk)[wk%ids.length])
    :weeks.flatMap(wk=>(mode==='top'?bands.slice(-1):bands).flatMap(([gear,lv])=>sweep(gear,lv,wk)));
  process.argv[2]=JSON.stringify(options);
}
let src=fs.readFileSync(path.join(__dirname,'ks-trail-runs.cjs'),'utf8');
function change(from,to){assert(src.includes(from),'检查本版全程脚本 '+from);src=src.replace(from,()=>to)}
change("CH=outfit(gear,cls,ti);",`
  assert(/^(T0|[TH][123][cx]?)$/.test(gear),'无此配装 '+gear);
  const path={core:gear.endsWith('x')?3:gear.endsWith('c')?1:0,common:gear.endsWith('x')?3:0};
  function actual(c,t){
    const unit=outfit('T'+gear[1],c,t);
    if(gear==='T0')unit.eq=khWorldEq({c},40,{eq:unit.eq},null,true);
    if(gear[0]==='H')for(const s of SLOTS){
      const base=unit.eq[s],id=khHeroItemId(base);
      assert(id!==base&&ITEM[id]&&khCanSlot(unit,ITEM[id],s),id);
      unit.eq[s]=id;
    }
    return unit;
  }
  CH=actual(cls,ti);
  khPartyEquip(CH,ti,{eq:{...CH.eq},path:{...path}},40);`);
change('eq:outfit(gear,u.cls,u.tree|0).eq','eq:actual(u.cls,u.tree|0).eq,path:{...path}');
change('assert.equal(team.length,5);',`
  assert.equal(team.length,5);
  assert.equal(g.player.cls,cls);
  assert.equal(g.player.flags.khBranch,ti+1);
  assert.equal(roleOf(g.player),TREE[cls][ti].role||CLS[cls].role);
  r.lead=team.indexOf(g.player);
  r.gearList=team.map(u=>{
    const main=u===g.player?ti:u.tree;
    const eq=u===g.player?CH.eq:u.gear.eq;
    const expected=actual(u.cls,main).eq;
    const items=SLOTS.map(s=>eq[s]);
    assert.equal(items.length,14);
    for(const slot of SLOTS){
      const id=eq[slot];
      assert(ITEM[id]&&!id.includes('_trial')&&!khSealed(ITEM[id]),id);
      if(slot==='weapon'&&gear[1]==='3'){
        const base='set3_'+u.cls+'_weapon',heroic=gear[0]==='H';
        assert.equal(id,heroic?khHeroItemId(base):base);
        const info=khLootInfo(ITEM[base].from,team,u.cls,heroic);
        assert(info.base.some(row=>row.id===id&&row.p>0),'武器未进入对应职业的实际掉落池 '+id)
      }
      if(!ITEM[id].khOrange)assert.equal(id,expected[slot]);
    }
    assert.equal(items.filter(id=>ITEM[id].khOrange).length,+!!path.core + +!!path.common);
    assert.equal(u.flags.khOrT||0,path.core);
    assert.equal(u.flags.khOrComT||0,path.common);
    return {cls:u.cls,main,core:path.core,common:path.common,items,il:khGuildIl(eq)};
  });
  r.name=ksDgN(id);r.limit=k.limit;r.minTank=100;r.minTeam=100;r.tankDown=0;`);
change('const ch=q.chain;',`
      if(g.state==='play'&&g.pull){
        r.minTank=Math.min(r.minTank,round(100*g.tank.hp/g.tank.hpMax));
        r.minTeam=Math.min(r.minTeam,round(20*team.reduce((a,u)=>a+(u.alive?u.hp/u.hpMax:0),0)));
      }
      for(const e of g.ev)if(e.k==='ksDeath'&&e.u===g.tank.id)r.tankDown++;
      const ch=q.chain;`);
change("const program=new vm.Script(js.replace", "const code=js.replace");
change("'),{filename:file});", "');const program=new vm.Script('(function(Math,Date,performance){'+code+'\\n})(Math,Date,performance);',{filename:file});");
// 只在回看旧版本单阶段超过 270 秒的记录时延长观察窗口，游戏计时、超时判定与狂暴均不变。
if(process.env.QA_OBSERVE==='1'&&process.env.QA_HTML!=='index.html')change("assert(g.t-phaseAt<270,'同一阶段持续 270 秒仍未完成')","assert(g.t-phaseAt<540,'同一阶段持续 540 秒仍未完成')");
// 仅用于旧版失败诊断。每次超出正式保护仍保留警告和最长脱节秒数，检查脱节何时自行结束。
if(process.env.QA_OBSERVE_LAG==='1'&&process.env.QA_HTML&&process.env.QA_HTML!=='index.html')
  change("assert(x.lag<12&&x.petLag<5,'队员或宠物持续掉队 '+m.name);",
         "if(x.lag>=12)warn('队员离队超 12 秒 '+m.name);assert(x.lag<60&&x.petLag<5,'队员或宠物持续掉队 '+m.name);");
// 相同进程复用已编译代码。每局重新执行游戏闭包，独立存档、时钟和随机数。
change('for(const [i,t] of tests.entries()){','const realm=vm.createContext({});for(const [i,t] of tests.entries()){');
change('program.runInNewContext(env,{timeout:150000})','Object.assign(realm,env);program.runInContext(realm,{timeout:150000})');
new Function('require','process','__dirname','__filename',src)(require,process,__dirname,__filename);
