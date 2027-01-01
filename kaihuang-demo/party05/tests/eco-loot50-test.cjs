'use strict';
// node tests/eco-loot50-test.cjs index.html [旧版 index.html]
// 可选旧入口在另一个内存环境中正式击杀并排队，游戏间仅传递临时角色的存档字符串。
const sandbox=require('./world-sandbox.cjs');
async function cross(a){
  Date.now=()=>1798500000000;Math.random=MRND=mkRng(1651);
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  const p=khEco.get('plans'),craft=khEco.get('craft'),loot=khEco.get('loot');
  const old='plan-stone3',roll=p.roll,modern=!!p.catalog[old].legacy;
  const first=roll(3,0,'elite'),last=roll(4,0,'world');
  const view=()=>{G.bar=CH.bar;SCREEN='play';PAUSED=false;PEND=null;hudLayout()};
  function field(){G=newField(charStats(CH),CH.fac,177,{zone:'wastes'});view()}
  function kill(){
    G.ev.length=0;
    G.ev.push({k:'kill',mob:'greymane',x:G.player.x+50,y:G.player.y,lv:4,elite:1});
    metaEvents();G.ev.length=0
  }
  function queue(){
    G=newDungeon(charStats(CH),'ruins',991,{auto:false,done:[]});view();
    G.stageI=G.dg.stages.findIndex(s=>s.boss==='badger');G.stage=G.dg.stages[G.stageI];G.cleared=true;
    if(G.five)G.five.done=G.stageI+1;
    khQueueLoot('badger',false);khQueueLoot('badger',false);
    return CH.khLoot[0]
  }
  if(!a.raw){
    const ch=newChar('seal','human','hunter','拾卷');ch.lv=40;ch.khCorpses={};
    assert(addChar(ch));p.roll=(t,v,s)=>roll(t,0,s);
    field();kill();const box=queue();
    const body=CH.khCorpses.rows[0];
    assert.equal(body.plan,first);assert.equal(box.plan,first);
    // 没有传入旧入口时，复用正式战斗生成的有效记录，仅将图号还原成发布前旧图。
    if(modern)body.plan=box.plan=old;
    assert.equal(box.plan,old);assert(saveGame());a.raw=khReadDisk();
    if(a.prepare)return
  }
  G=null;assert(khCheckImport(JSON.parse(a.raw)));
  localStorage.setItem(SAVE_KEY,a.raw);loadGame();loadGame();
  const stock=id=>p.count(khEco.read(CH),id);
  const fail=fn=>{
    const write=localStorage.setItem;
    localStorage.setItem=()=>{throw Error('空间不足')};
    try{fn()}finally{localStorage.setItem=write}
  };
  assert.equal(p.pending(CH,old),2);
  assert(loot.bossPlan(CH.khLoot[0]).includes(p.catalog[old].name));
  if(modern)assert(loot.bossPlan(CH.khLoot[0]).includes('旧'));
  p.roll=()=>{throw Error('旧凭据不得重抽')};
  fail(()=>assert(!loot.recover(CH)));assert.equal(p.pending(CH,old),2);assert.equal(stock(old),0);
  assert(loot.recover(CH));loot.recover(CH);assert.equal(stock(old),1);
  let buttons=[],done=0;
  popup=(_,h,b)=>buttons=b;
  khRunLoot(()=>done++);
  const press=t=>buttons.find(b=>b.t===t).fn;
  for(let k=0;k<10&&buttons.some(b=>b.t==='放弃');k++)press('放弃')();
  fail(press('继续'));assert.equal(p.pending(CH,old),1);assert.equal(stock(old),1);
  const retry=press('重试保存');retry();retry();assert.equal(done,1);
  loadGame();loadGame();assert.equal(p.pending(CH,old),0);assert.equal(stock(old),2);
  assert(khCheckImport(JSON.parse(khReadDisk())));
  // 每个来源覆盖整个掉落表，命中边界与不匹配档位都不发图。
  for(const [source,chance] of Object.entries(p.chances)){
    const tier=['normal','elite'].includes(source)?3:4;
    const pool=Object.values(p.catalog).filter(row=>row.tier===tier&&!row.legacy);
    const got=pool.map((_,i)=>roll(tier,chance*(i+.5)/pool.length,source));
    assert.deepEqual(got,pool.map(row=>row.id));assert.equal(roll(tier,chance,source),'');
    assert.equal(roll(7-tier,0,source),'')
  }
  if(modern){
    assert.notEqual(first,old);assert.equal(stock(first),0);
    const tools=['repairkit3','repairbot4'].filter(id=>craft.recipes[id]);
    if(tools.length)assert.equal(tools.length,2);
    for(const id of tools)assert.equal(p.catalog['plan-'+id].recipe,id);
    assert.equal(craft.modern.length,50+tools.length);assert.equal(craft.modern.filter(r=>r.part).length,10);
    assert.equal(Object.values(p.catalog).filter(r=>!r.legacy).length,40+tools.length);
    assert.equal(Object.values(p.catalog).filter(r=>r.legacy).length,45);
    field();CH.khCorpses.auto=false;p.roll=()=>old;kill();
    assert(!CH.khCorpses.rows[0].plan);assert(loot.recover(CH));assert.equal(stock(old),2);
    p.roll=()=>first;CH.khCorpses.auto=true;kill();assert.equal(stock(first),1);
    assert.equal(stock(old),2);assert(!p.catalog[last].legacy);
    assert.equal(queue().plan,first);assert.equal(p.pending(CH,first),1)
  }
  console.log('通过 · 同档旧尸体与首领箱、两次写盘失败恢复、重复领取、各掉落池及来源 · '+(modern?'百工新旧目录':'旧版目录'))
}
(async()=>{
  const a={};
  if(process.argv[3]){a.prepare=true;await sandbox(cross,a,process.argv[3]);a.prepare=false}
  await sandbox(cross,a)
})().catch(e=>{console.error(e.stack);process.exitCode=1});
