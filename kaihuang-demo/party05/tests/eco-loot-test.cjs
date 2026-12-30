'use strict';
// node tests/eco-loot-test.cjs index.html。正式入口、内存角色及存储，禁止读写真实档。
const sandbox=require('./world-sandbox.cjs');
async function run(){
  Date.now=()=>1798500000000;
  Math.random=MRND=mkRng(5081);
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  localStorage.setItem('kh_party05_tut_field','1');
  const ch=newChar('seal','human','hunter','拾叶');
  assert(addChar(ch));
  const loot=khEco.get('loot'),drawing=[],sounds=[],skins=[];
  const copy=v=>JSON.parse(JSON.stringify(v)),rows=()=>CH.khCorpses?.rows||[];
  const saved=()=>{const d=JSON.parse(khReadDisk());khCheckImport(d);return d.chars[d.cur]};
  const button=t=>{const el=$('#pbtns').children.find(b=>b.textContent===t);assert(el,'未找到按钮 '+t);return el.onclick};
  const click=t=>button(t)();
  // 只在独立 VM 中替换协作组入口，整合后也不依赖注册次序。
  const modules={},get=khEco.get;
  khEco.get=name=>modules[name]||get(name);
  function mock(name,k,fn){modules[name]={[k]:fn}}
  let allow=false;
  mock('art','corpse',(_,kind,x,y,size,t,glow)=>drawing.push({kind,x,y,size,t,glow}));
  mock('sound','play',key=>sounds.push(key));
  mock('gather','skin',(c,skin)=>{assert.equal(c,CH);skins.push(skin);return allow});
  const view=()=>{
    G.bar=CH.bar;SCREEN='play';PAUSED=false;PEND=null;
    hudLayout();CAM.x=G.player.x;CAM.y=G.player.y;CAM.sx=CAM.sy=0;VIEW.z=1
  };
  const draw=()=>{drawing.length=0;loot.draw(document.createElement('canvas').getContext('2d'),G);return drawing};
  const tap=(x,y)=>khEcoScene.tap(G,...W2S(x,y));
  const field=()=>{G=newField(charStats(CH),CH.fac,177,{zone:'wastes'});view()};
  const at=(mob,dx=50,lv=2,elite=0)=>({k:'kill',mob,x:G.player.x+dx,y:G.player.y,lv,elite});
  const settle=(...events)=>{G.ev.length=0;G.ev.push(...events);metaEvents();G.ev.length=0};
  // 正式南境：走原生战斗的伤害归属、死亡和场景点击，未归属猎物不能留给玩家。
  South.enter('pine');
  for(let i=0;i<20;i++)await Promise.resolve();
  const d=G.pine,p=G.player,pack=G.units.filter(u=>u.team===1&&u.pineActor&&!u.pineActor.story&&!u.elite);
  assert(d&&pack.length>=3);
  const [a,b]=pack;
  p.x=a.x-70;p.y=a.y;
  view();
  for(const u of pack.slice(1))u.x+=4000;
  G.ev.length=0;kill(G,b,p);d.fight.field(TICK);metaEvents();G.ev.length=0;
  assert.equal(rows().length,0);
  const base=ch.kills,credit=d.state.story.kills?.[a.mob]||0;
  G.ev.push({k:'dmg',s:p.id,t:a.id,v:a.hp});
  kill(G,a,p);d.fight.field(TICK);metaEvents();G.ev.length=0;
  assert.equal(ch.kills,base+1);assert.equal(d.state.story.kills[a.mob],credit+1);assert.equal(rows().length,1);
  assert.equal(saved().khCorpses.rows.length,1);
  const [body]=draw(),[sx,sy]=W2S(a.x,a.y);
  assert(body.glow&&body.kind==='normal');assert.equal(body.x,sx);assert.equal(body.y,sy);
  const down=()=>onDown({type:'pointerdown',pointerType:'touch',pointerId:71,preventDefault:noop,
    clientX:sx*CSSH/LH,clientY:sy*CSSH/LH});
  const other=pack[2];
  {
    const x=other.x,y=other.y;other.x=a.x;other.y=a.y;
    down();assert.equal(G.input.target,other.id);assert.equal(SCREEN,'play');
    other.x=x;other.y=y;G.input.target=0
  }
  down();assert.equal(SCREEN,'pop');assert.equal($('#ptitle').textContent,'战利品');
  const first=button('拾取');click('稍后');first();assert.equal(rows().length,1);
  down();click('拾取');first();assert.equal(rows().length,0);
  assert(!draw()[0].glow);assert(!G.pine.trip);
  // 手动击杀、当拍任务和经验、附近批量、远处不领、按钮过期及保存失败回滚。
  field();
  let n=0;MRND=()=>{n++;return 0};
  const one=at('wolf'),two=at('boar',-55),far=at('robber',275);
  const before=[ch.gold,ch.bag.length,ch.kills,ch.xp];
  settle(one,two,far,one);
  assert.equal(ch.kills,before[2]+3);assert(ch.xp>before[3]);
  assert.equal(ch.gold,before[0]);assert.equal(ch.bag.length,before[1]);assert.equal(rows().length,3);
  const dice=n,total=rows()[0].gold+rows()[1].gold;
  assert(saveGame());assert.equal(saved().khCorpses.rows.length,3);
  const snapshot=JSON.stringify([ch.gold,ch.bag,ch.khStash,ch.khFinds,ch.khCorpses]);
  assert(tap(far.x,far.y));assert.equal(SCREEN,'play');
  assert(tap(one.x,one.y));assert.equal(skins.length,0);
  const old=button('拾取附近 · 2'),write=localStorage.setItem;
  localStorage.setItem=()=>{throw Error('模拟磁盘已满')};
  old();assert.match($('#pbody').innerHTML,/保存失败/);
  assert.equal(snapshot,JSON.stringify([ch.gold,ch.bag,ch.khStash,ch.khFinds,ch.khCorpses]));
  localStorage.setItem=write;old();assert.equal(rows().length,3);
  const retry=button('拾取附近 · 2');retry();retry();
  assert.equal(ch.gold,before[0]+total);assert.equal(ch.bag.length,before[1]+2);assert.equal(rows().length,1);
  assert.equal(n,dice);assert.equal(saved().khCorpses.rows.length,1);
  assert(tap(one.x,one.y));allow=true;assert(tap(one.x,one.y));assert(!loot.tap(G,...W2S(one.x,one.y)));
  assert.equal(skins.length,2);assert.equal(skins[0].id,skins[1].id);assert.equal(skins[1].tier,1);
  assert(tap(two.x,two.y));assert.notEqual(skins[2].id,skins[1].id);
  const last=rows()[0];G.player.x=far.x;assert(tap(far.x,far.y));click('拾取');
  assert(!loot.tap(G,...W2S(far.x,far.y)));assert.equal(ch.gold,before[0]+total+last.gold);
  assert(sounds.includes('loot'));
  // 精英首获、独立稀世、坐骑、满包、读回。旧角色没有该字段也可通过校验。
  field();ch.bag=Array(khBagCap(ch)).fill('w_staff');
  const rare=at('greymane',65,4,1);
  settle(rare);assert.equal(draw()[0].kind,'elite');
  const receipt=rows()[0];assert.equal(receipt.ride,'wolf');assert.equal(receipt.items.length,2);
  assert(!khMountOwned(ch,'wolf'));assert.equal(ch.khEliteKills.greymane,1);
  assert(saveGame());const state=saved();assert(loot.valid(state.khCorpses));
  const corrupt=copy(state.khCorpses);
  assert(loot.valid(undefined)&&loot.valid({})&&!loot.valid(null));
  for(const bad of [{n:0},{gold:-1},{gold:2.25},{gold:1e20},{items:['__proto__']},{items:['rare6_hook']},
    {items:['set3_priest_head']},{ride:'dragon'},{mob:'nt_dragon'},{other:1}]){
    const data=copy(corrupt);Object.assign(data.rows[0],bad);assert(!loot.valid(data));
    const save=JSON.parse(khReadDisk());save.chars[save.cur].khCorpses=data;
    assert.throws(()=>khCheckImport(save),/战利品记录异常/)
  }
  corrupt.rows.push(copy(receipt));assert(!loot.valid(corrupt));
  assert(tap(rare.x,rare.y));const pending=button('拾取');
  localStorage.setItem=()=>{throw Error('暂时不可写')};
  pending();assert(!ch.khStash&&!ch.khEpic&&!khMountOwned(ch,'wolf'));assert.equal(rows().length,1);
  localStorage.setItem=write;
  G=null;loadGame();resetPlay();pending();
  assert.equal(CH.gold,state.gold+receipt.gold);assert(khMountOwned(CH,'wolf'));
  assert.equal(CH.khStash.length,2);assert.equal(CH.khStash[1].id,receipt.items[1]);assert.equal(rows().length,0);
  const recovered=CH.gold;
  loadGame();resetPlay();assert.equal(CH.gold,recovered);assert.equal(CH.khStash.length,2);
  CH.bag.pop();const held=CH.khStash[1];assert(khStashTake(CH,held));assert(!khStashTake(CH,held));
  assert.equal(CH.khFinds[held.id].kills,1);
  // 遗失坐标只回收奖励。更换场景、到期和切换全自动都不再随机抽取。
  field();MRND=()=>.75;
  const oldHero=CH;
  const turn=at('wolf');settle(turn);
  const coins=CH.gold,orphan=rows()[0],seq=CH.khCorpses.seq;
  const npc=newChar('seal','human','warrior','路人');
  onKill(npc,at('wolf'),false,G);assert(npc.gold>0&&!npc.khCorpses);
  assert(addChar(npc));resetPlay();assert.equal(oldHero.khCorpses.rows.length,1);
  assert(!loot.tap(G,...W2S(turn.x,turn.y)));pickChar(0);field();
  khEcoScene.tick(G,.3);assert.equal(rows().length,0);assert.equal(CH.gold,coins+orphan.gold);
  assert(!loot.tap(G,...W2S(turn.x,turn.y)));
  settle(at('wolf'));G.auto=true;khEcoScene.tick(G,.3);
  assert.equal(rows().length,0);assert.equal(CH.khCorpses.seq,seq+1);
  const money=CH.gold;
  settle(at('wolf',-90));assert(CH.gold>money&&!rows().length);assert.equal(SCREEN,'play');
  G.auto=false;settle(at('wolf',115));const due=rows()[0],wallet=CH.gold;
  khEcoScene.tick(G,76);assert.equal(CH.gold,wallet+due.gold);assert(!rows().length&&!draw().length);
  const wave=Array.from({length:56},(_,i)=>at('wolf',i+5));
  settle(...wave);assert(loot.valid(CH.khCorpses)&&rows().length<=48&&draw().length<=48);
  const sum=rows().reduce((v,r)=>v+r.gold,CH.gold);resetPlay();resetPlay();
  assert.equal(CH.gold,sum);assert(!rows().length);
  // 空对象旧档读回后在正式青岚泽击杀精英，覆盖专属装备、稀世与坐骑三个分支。
  pickChar(1);CH.lv=11;CH.khCorpses={};delete oldHero.mounts;delete oldHero.khSaddle;
  assert(saveGame());saved();G=null;loadGame();assert.equal(Object.keys(CH.khCorpses).length,0);
  await QL.enter('bridge');assert(G.ql);MRND=()=>0;
  const beast=at('greymane',52,4,1);settle(beast);
  assert.equal(rows().length,1);assert.equal(rows()[0].items.length,2);assert.equal(rows()[0].ride,'wolf');
  assert(saveGame());saved();
  assert(tap(beast.x,beast.y));click('拾取');assert(sounds.includes('rare'));
  assert(tap(beast.x,beast.y));assert.equal(skins.at(-1).tier,2);
  const stash=CH.khStash?.length||0;
  CH.bag=Array(khBagCap(CH)).fill('w_staff');G.auto=true;settle(at('boar'));
  assert.equal(CH.khStash.length,stash+1);assert.equal(rows().length,0);
  // 普通本从首领尸体提前打开现有分装，清除旧定时回调；重放 clear 不得再开箱。
  resetPlay();G=newDungeon(charStats(CH),'ruins',184,{auto:false,done:[]});view();
  const boss='badger';
  G.stageI=G.dg.stages.findIndex(v=>v.boss===boss);G.stage=G.dg.stages[G.stageI];G.cleared=true;
  const end={k:'clear',boss,last:0},dead={...at(boss,105,10),boss:1};
  MRND=mkRng(7031);
  settle(dead,end);assert(PEND&&G.five.loot===CH.khLoot[0]);
  assert.equal(CH.dg[boss],1);assert.equal(CH.khLoot.length,1);
  const bodyBoss=draw().find(b=>b.kind==='boss');assert(bodyBoss?.glow);
  const q=CH.khLoot[0];
  assert(tap(dead.x,dead.y));assert.equal(PEND,null);assert.equal(SCREEN,'pop');
  assert(!draw().find(b=>b.kind==='boss').glow);assert.equal(CH.dg[boss],1);
  khQueueLoot(boss,false);assert.equal(CH.khLoot.length,1);assert.equal(CH.dg[boss],1);
  assert.equal(CH.khLoot[0],q);
  console.log('通过 · 南境归属与点选、即时任务、批量、存储失败、读档、满包、剥皮、换图、自动、空对象精英与首领分装');
}
sandbox(run).catch(e=>{console.error(e);process.exitCode=1});
