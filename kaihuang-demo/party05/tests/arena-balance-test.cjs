'use strict';
// node tests/arena-balance-test.cjs index.html 3 另跑 18×17×3 场高手对战，不指定次数时仅测晋级与宗师实战。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
const kit=fs.readFileSync(__dirname+'/heroic-gear-sim.cjs','utf8');
function run(reps){
  loadGame();
  const ch=outfit('T3','mage',0),ps=arenaStats(ch),rec=arenaRec(ch);
  assert.equal(arenaTier(ch),0);
  for(let w=1;w<=20;w++){
    const old=arenaTier(ch),r=arenaDone(ch,'win',old);
    assert.equal(r.up,[3,8,20].includes(w));
    assert.equal(arenaTier(ch),w<3?0:w<8?1:w<20?2:3);
  }
  arenaDone(ch,'lose',3);
  assert.equal(arenaTier(ch),3);
  assert.equal(rec.s,0);assert.equal(ARENA_AI[3].n,'宗师');
  function fight(a,b,rand,tier){
    const g=newArena(a,b,Math.floor(rand()*1e9),{lvl:tier,lvlP:tier});g.auto=true;G=g;
    assert.equal(g.arena.b.aa.d,ARENA_AI[tier]);
    for(let i=0;i<4000&&g.state!=='over';i++){tickG(g);g.ev.length=0}
    assert.equal(g.state,'over');G=null;
    return g.result==='draw'?.5:g.result==='win'?1:0;
  }
  for(const cls of CLS_LIST)for(let tree=0;tree<3;tree++){
    const foe=arenaFoe(ch,mkRng(5656),{cls,tree}),bot=foe.ps,prior=arenaFoe(ch,mkRng(5656),{cls,tree,tier:2}).ps;
    assert.equal(foe.tier,3);assert.equal(bot.atw[tree],22);assert.equal(bot.atw.reduce((a,b)=>a+b),39);
    assert.equal(bot.crit,ps.crit*.9);
    for(const k of ['crit','haste','vers'])assert.equal(bot.sec[k],ps.sec[k]*.9);
    assert.equal(bot.sec.speed,1/(1+bot.sec.haste));assert.equal(bot.sec.taken,1-bot.sec.vers*.5);
    const factor=(1+bot.sec.vers)/(1+prior.sec.vers);
    assert.equal(bot.dmgP,prior.dmgP*factor);assert.equal(bot.healP,prior.healP*factor);
    fight(ps,bot,mkRng(780+tree),3);
  }
  console.log('竞技场 3、8、20 胜晋级，宗师 18 天赋属性和实战通过');
  if(!reps)return;
  const pool=CLS_LIST.flatMap(cls=>[0,1,2].map(tree=>({cls,tree,tier:2})));
  const rand=mkRng(4242),wins=pool.map(()=>0);
  for(let i=0;i<18;i++)for(let j=0;j<18;j++)if(i!==j)for(let k=0;k<reps;k++){
    const a=arenaFoe(ch,rand,pool[i]),b=arenaFoe(ch,rand,pool[j]),v=fight(a.ps,b.ps,rand,2);
    wins[i]+=v;wins[j]+=1-v;
  }
  console.log('高手对战',18*17*reps,'场');
  for(const cls of CLS_LIST){
    const group=wins.filter((w,i)=>pool[i].cls===cls),n=2*17*reps;
    const rate=group.reduce((a,b)=>a+b)/(n*3);
    console.log(cls,(100*rate).toFixed(1)+'%',group.map(w=>Math.round(w/n*100)));
    if(reps===3)assert(rate>=.45&&rate<=.55);
  }
}
const node={querySelectorAll(){return []},classList:{add(){},remove(){}}};
const env={assert,console,window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},performance:{now:()=>0},
  document:{head:{insertAdjacentHTML(){}},querySelector(){return node},querySelectorAll(){return []}},
  localStorage:{getItem(){return null},removeItem(){},setItem(){}}};
vm.runInNewContext(source.replace('/* party05-end */',()=>kit.slice(kit.indexOf('  function outfit('),kit.indexOf('  function fight('))+';globalThis.run='+run+';'),env);
env.run(+(process.argv[3]||0));
