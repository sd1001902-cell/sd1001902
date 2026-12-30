'use strict';
// node tests/ridge-quests.cjs [index.html] [--alt]
// 使用正式游戏和临时内存 localStorage，不接触真实玩家存档。
// 默认用 gainXp 建立 20 级起点并检查各关键门槛。这里按需补足等级，只验交互；真实升级计时见 level-ridge.cjs。
// --alt 以已有 40 级角色先去草原，再补雪山，选另一落点和绕行路线。
// 目标间逐段验寻路后用 setup 到位。战斗锁定后使用高伤害加速，不测职业平衡。
const fs=require('node:fs'),path=require('node:path');
const books=require('../chapters/ridge/maps.json').BOOK;
const catalog={};
for(const [k,book] of Object.entries(books))for(const [i,chapter] of book.chapters.entries()){
  for(const [j,[title,,id]] of chapter.main.entries())catalog['m'+String((k==='s'?0:20)+4*i+j).padStart(2,'0')]={title,area:id.split('·').map(n=>k+n)};
  for(const [j,[title,,id]] of chapter.side.entries())catalog[k+'0'+(2*i+j)]={title,area:[k+id]};
}
async function suite(book,alt){
  const api=Ridge;
  const pause=async()=>{for(let i=0;i<32;i++)await Promise.resolve()};
  Math.random=mkRng(99541);boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  localStorage.setItem('kh_party05_tut_field','1');
  const ch=alt?newChar('seal','human','hunter','归客'):newChar('star','zhong','hunter','青禾');
  if(alt){
    ch.lv=40;ch.gold=419;ch.zone='zhuolu';ch.khWayBack={id:'zhuolu'};
    ch.qd={q1:1,q11:1};ch.q={q2:{n:1}};
  }
  assert(addChar(ch));
  if(!alt){
    let xp=0;
    for(let i=1;i<20;i++)xp+=xpNeed(i);
    gainXp(CH,xp);assert.equal(CH.lv,20);
  }
  assert(saveGame());loadGame();
  enterCity();await pause();assert(Capital.active());
  if(!alt)assert(Journey.canWarp('zhuolu'),'30 级前不能进入草原');
  assert(await Journey.warp(alt?'zhuolu':'youshan'));
  assert.equal(CH.lv,alt?40:20);assert.equal(CH.xp,0);

  const {Journey:J,QL:L,Beast:B,Flight:F}=api;
  const here=()=>G.ridge,near=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const stage=t=>t?[t.key,t.part,t.id,t.kind,t.desc].join('/'):'—';
  const target=()=>J.target(),history=new Set(),regions=new Set(),pickup=new Set(),spent=new Set();
  const stats={steps:0,paths:0,dialogues:0,flights:0,skills:0,kills:0,elites:0,loot:0};
  const hero=CH.id,lv=CH.lv,initialGold=CH.gold;
  const ok=(v,msg)=>assert(v,msg+' ['+stage(target())+']');
  const disk=()=>{
    ok(saveGame(),'save');
    const d=JSON.parse(localStorage.getItem('kh_party05_save_v2')),h=d.chars[d.cur];
    ok(khCheckImport(d),'import');
    assert.equal(h.id,hero);assert.equal(h.gold,CH.gold);assert.equal(h.lv,CH.lv);
    assert.equal(JSON.stringify(h.ridgeV1),JSON.stringify(L.state));
    assert.equal(JSON.stringify(h.bag),JSON.stringify(CH.bag));assert.equal(h.xp,CH.xp);
    return h;
  };
  const snap=c=>JSON.stringify([c.id,c.fac,c.cls,c.name,c.lv,c.xp,c.gold,c.kills,c.eq,c.bag,c.q,c.qd]);
  const milestones=[];
  let reloads=0;
  async function reload(){
    const prior=CH,saved=disk(),q=stage(target()),zone=G.zone.id,k=J.map();
    const point={x:G.player.x,y:G.player.y},items=J.items().join(),summary=J.summary();
    const journal=JSON.stringify(saved.ridgeV1),wealth=snap(saved);
    assert(Journey.home());await pause();assert(Capital.active());
    toTitle();loadGame();
    assert.notEqual(CH,prior,'未读取新对象');assert.equal(snap(CH),wealth,'读档后角色变化');
    assert.equal(JSON.stringify(CH.ridgeV1),journal,'读档后行记变化');
    enterCity();await pause();assert(Capital.active());
    assert.equal(CH.khWayBack.id,zone);
    assert(await Journey.warp('resume'));await pause();
    assert.equal(G.zone.id,zone);assert.equal(J.map(),k);assert(near(point,G.player)<1,'原位续玩');
    assert.equal(stage(target()),q);assert.equal(J.summary(),summary);assert.equal(J.items().join(),items);
    for(const key of history){
      assert(J.has(key)&&L.state.rewards[key]===1,'读档后缺少奖励记录 '+key);
      L.done({key,side:key[0]!=='m',title:book[key].title});
    }
    assert.equal(snap(CH),wealth,'读档后奖励重复');
    disk();reloads++;
  }
  const checkItem=(name,want=true)=>assert.equal(J.items().includes(name),want,stage(target())+' · '+name);
  const tick=()=>{NOW+=TICK;tickG(G)};
  const flush=()=>{metaEvents();drainEvents(G);G.ev.length=0};
  const stepTick=()=>{tick();flush()};
  const press=()=>{L.status();ok(HUD.ctxOn?.fn,'missing HUD action');HUD.ctxOn.fn()};
  function move(t){
    regions.add(t.id);
    ok(t.id[0]===J.map(),'wrong active region');
    const geo=api.QGeo;
    if(near(G.player,t)>1){
      let p=G.player;
      for(const q of geo.path(p.x,p.y,t.x,t.y)){
        ok(geo.clear(p.x,p.y,q.x,q.y),'path through obstacle');p=q;
      }
      ok(near(p,t)<1,'inaccessible objective');stats.paths++;
    }
    L.setup(t.id,t);L.status();
    ok(geo.free(G.player.x,G.player.y)&&near(G.player,t)<t.r&&here().id===t.id,'bad placement');
  }
  function flight(t){
    press();ok(F.active&&F.data.id===t.id,'takeoff');ok(!F.start(t.id),'double takeoff');
    const second=alt&&(t.id==='s04'||t.id==='s16'),a=F.targets(t.id)[second?1:0],p=G.player;
    for(let i=0;i<680;i++){
      const dx=a.x-p.x,dy=(a.y-p.y)*KY,d=Math.hypot(dx,dy);
      if(d<10&&api.QGeo.free(p.x,p.y,false,4))break;
      const k=second||t.id==='s04'?1/Math.max(d,140):0;
      G.input.mx=dx*k;G.input.my=dy*k;
      tick();
    }
    G.input.mx=G.input.my=0;
    F.touchDown();
    for(let i=0;i<30&&F.active;i++)tick();
    ok(!F.active&&here().id===a.id&&!L.state.airTrip,'landing');
    ok(!J.fly(t.id,a.choice),'duplicate landing');stats.flights++;
  }
  function skill(t){
    ok(J.unlocked(t.form),'locked form');
    if(B.form!==t.form)ok(B.enter(t.form),'transformation');
    ok(B.press(1),'signature action');
    for(let i=0;i<90&&B.busy();i++)stepTick();
    ok(!B.busy(),'signature did not finish');stats.skills++;
  }
  function kill(e){
    ok(e?.alive,'missing enemy');
    ok(!J.kill(e),'crediting living enemy');
    ok(!J.kill({...e,alive:false,retreating:true}),'crediting retreat');
    ok(!J.kill({...e,alive:false,zoneId:'00'}),'crediting foreign kill');
    ok(!J.kill({...e,alive:false,wildPoint:{road:true}}),'crediting road encounter');
    // 野外任务的击杀也会掉装备。用正常背包操作留出收取精英掉落的位置。
    if(CH.bag.length>khBagCap(CH)-5){equipBest(CH);sellJunk(CH)}
    const before={kills:CH.kills,gold:CH.gold,bag:JSON.stringify(CH.bag)};
    dealDmg(G,G.player,e,1e7,{phys:1,melee:1,khFrom:'auto'});
    ok(!e.alive,'damage ignored');flush();stats.kills++;
    assert.equal(CH.kills,before.kills+1);
    // 此路线从任务目标远距离击杀。手动模式先验证唯一待领记录，再让现场计时到期。
    if(!G.auto){
      const rows=CH.khCorpses.rows,prior=CH.gold;
      assert.equal(rows.length,1);assert(rows[0].gold>0);
      const receipt=JSON.parse(localStorage.getItem('kh_party05_save_v2'));
      assert.equal(JSON.stringify(receipt.chars[receipt.cur].khCorpses.rows),JSON.stringify(rows));
      khEcoScene.tick(G,76);
      assert.equal(CH.khCorpses.rows.length,0);
      assert.equal(CH.gold,prior+rows[0].gold,'战利品应原额入账');
      khEcoScene.tick(G,76);
      assert.equal(CH.gold,prior+rows[0].gold,'超时后重复发奖');
    }
    ok(CH.gold>before.gold,'missing combat reward');
    ok(!J.kill(e),'double kill');
    if(MOB[e.mtype].elite){
      stats.elites++;
      const item=MOB[e.mtype].drop;
      if(item){ok(hasItem(CH,item),'missing named drop '+item);stats.loot++}
      else ok(JSON.stringify(CH.bag)!==before.bag,'missing elite loot');
    }
  }
  function atLevel(level){
    const need=xpNeed(CH.lv)-CH.xp;
    while(CH.lv<level){gainXp(CH,xpNeed(CH.lv)-CH.xp);onLevelUp()}
    ok(need>0&&CH.lv>=level,'invalid checkpoint');
    L.save();
  }
  function step(){
    const t=target(),expect=book[t?.key];
    ok(t&&expect,'unlisted task');
    assert.equal(t.title,expect.title);
    if(t.kind==='train'){
      assert(!alt&&CH.lv<t.lv&&[24,28,34,38].includes(t.lv));
      const n=L.state.main;
      assert(!J.fly(t.id,'left'));assert(!J.has(t.key));assert.equal(n,L.state.main);
      atLevel(t.lv);assert.notEqual(target().kind,'train');return;
    }
    if(!t.part)ok(expect.area.includes(t.id),'wrong starting scene');
    ok(!J.has(t.key),'already completed');
    const before=J.items(),lvBefore=CH.lv;
    move(t);
    ok(!J.kill({zoneId:t.id,alive:false}),'empty mob credit');
    ok(!J.fly('s00','right'),'wrong flight credit');
    ok(!J.power('bad'),'invalid form credit');
    if(alt&&(t.key==='m12'||t.key==='m27'&&!t.part)){
      const type=t.key==='m12'?'jiaochong':'wolf';
      kill(G.units.find(e=>e.zoneId===t.id&&e.mtype===type&&!e.wildPoint?.road&&e.alive));
    }else switch(t.kind){
      case 'hunt':{
        const tally=L.state.hunts[t.key]||0;
        const alive=G.units.find(m=>m.alive&&m.wildPoint&&!m.elite&&m.zoneId===t.id&&!m.wildPoint.road);
        ok(alive,'missing local hunting posts');
        kill(alive);
        assert.equal(L.state.hunts[t.key],tally+1);
        assert.equal(disk().ridgeV1.hunts[t.key],tally+1);
        if(tally+1<t.need)assert.equal(target().kind,'hunt');
        break;
      }
      case 'go':stepTick();break;
      case 'talk':{
        press();const reply=$('#answer').onclick;
        ok(typeof reply==='function'&&$('#s-ql').innerHTML.includes('storyTalk'),'dialog');
        ok(stage(target())===stage(t),'dialog auto-accepted');
        reply();const first=stage(target()),gold=CH.gold;
        reply();assert.equal(stage(target()),first);assert.equal(CH.gold,gold);
        stats.dialogues++;break;
      }
      case 'flight':flight(t);break;
      case 'power':{
        if(t.verb==='绕行'){
          const b=L.detourBtn();ok(b&&b.h>=34,'missing alternate action');
          ok(HUD.ctxOn&&HUD.ctxOn.s!=='绕行','default action must be beast');
          if(alt){
            const k=CSSH/LH,x=(b.x+b.w/2)*k,y=(b.y+b.h/2)*k;
            ok(L.tap({clientX:ROT?window.innerWidth-y:x,clientY:ROT?x:y,preventDefault(){}}),'alternate touch');
            ok(L.detourBtn()===null&&target().kind==='go','alternate not selected');
            break;
          }
        }
        skill(t);break
      }
      case 'battle':{
        press();const e=G.byId[G.player.target];
        ok(e&&e.mtype===t.mtype&&e.zoneId===t.id,'wrong combat target');
        if(!alt&&t.form==='tiger'){
          ok(!J.power('tiger',G.player,new Set()),'pounce missed but credited');skill(t);
        }else kill(e);
        break;
      }
      default:throw Error('Unknown step '+t.kind);
    }
    const next=target(),after=J.items();
    ok(stage(next)!==stage(t),'no progress '+stage(t));
    for(const name of after)if(!before.includes(name))pickup.add(name);
    for(const name of before)if(!after.includes(name))spent.add(name);
    if(next?.key!==t.key){
      ok(J.has(t.key)&&!history.has(t.key),'reward duplication '+t.key);
      ok(L.state.rewards[t.key],'reward missing');
      const snapshot=snap(CH);
      L.done(t);assert.equal(snap(CH),snapshot,'重复领取 '+t.key);
      history.add(t.key);
      if(!t.side&&L.state.main%4===0)milestones.push(CH.lv);
    }
    // 先检查交互自身触发的存档，下一次 setup 可能覆盖漏存的阶段。
    const saved=JSON.parse(localStorage.getItem('kh_party05_save_v2'));
    const state=saved.chars[saved.cur].ridgeV1;
    for(const key of ['main','track','journey','sides','rewards','hunts']){
      assert.equal(JSON.stringify(state[key]),JSON.stringify(L.state[key]),'未保存 '+stage(t)+' '+key);
    }
    ok(CH.lv>=lvBefore&&CH.id===hero&&G.player.alive,'character mismatch');
    ok(typeof J.summary()==='string'&&J.summary().length>0,'empty summary');
    stats.steps++;
  }
  function finish(key){
    for(let n=0;!J.has(key)&&n<26;n++){assert.equal(target()?.key,key);step()}
    ok(J.has(key),'unfinished '+key);
  }
  function side(key){
    ok(J.track(key),'track '+key);finish(key);ok(!J.track(key),'repeat '+key);
  }
  async function jump(k){
    const before={id:CH.id,lv:CH.lv,gold:CH.gold,bag:JSON.stringify(CH.bag)};
    disk();
    ok(await Journey.warp(k==='g'?'zhuolu':'youshan'),'production transfer');
    await pause();disk();
    assert.equal(J.map(),k);assert.equal(here().id[0],k);
    assert.deepEqual({id:CH.id,lv:CH.lv,gold:CH.gold,bag:JSON.stringify(CH.bag)},before);
  }
  assert.equal(J.hunts().length,0);
  assert(!J.track(alt?'g01hunt':'s02hunt'),'不能在首轮前接围猎');
  if(alt){
    assert.equal(J.map(),'g');assert.equal(target().key,'m20');ok(!J.has('m00'),'older character inherited snow');
    step();ok(J.track('g00'),'side quest');while(target()?.kind==='hunt')step();step();checkItem('路标彩布');
    await jump('s');assert.equal(target().key,'m00');checkItem('路标彩布',false);
  }
  ok(!J.track('s08')&&!J.track('s09')&&J.blocked('s08')&&J.blocked('s09'),'early snow return');
  step();
  if(alt){
    ok(J.track('s00'),'letter');step();checkItem('落水的信');
    await jump('g');assert.equal(target().key,'g00');assert.equal(target().part,1);checkItem('路标彩布');finish('g00');
    assert.equal(target().key,'m20');assert.equal(target().part,1);
    await jump('s');assert.equal(target().key,'s00');assert.equal(target().part,1);checkItem('落水的信');
    await reload();checkItem('落水的信');finish('s00');
  }else await reload();
  assert.equal(target().key,'m00');assert.equal(target().part,1);
  while(target()){
    const key=target().key;
    if(L.state.main===5)assert.equal(key,alt?'m06':'m05');
    if(L.state.main===6)assert.equal(key,alt?'m05':'m06');
    finish(key);
    if(key==='m03')ok(J.summary().includes('1/6'),'first rescue');
    if(L.state.main===6||key==='m09'||key==='m15')await reload();
    if(key==='m07'){ok(J.summary().includes('4/6'),'fork rescues');checkItem('断铁销');checkItem('油布药包',false)}
    if(key==='m11')ok(J.summary().includes('5/6'),'lake rescue');
    if(key==='m15'){ok(J.summary().includes('6/6'),'leader rescue');checkItem('急用药包');checkItem('岑远的护腕')}
    if(key==='m18')checkItem('急用药包',false);
  }
  await reload();assert.equal(L.state.main,20);if(!alt){
    assert(CH.lv<30,'仅靠主线不应自动满级');
    assert(Journey.canWarp('zhuolu'),'不足 30 级不能提前进入草原');
    atLevel(30);
  }
  if(alt){
    for(let i=1;i<10;i++)side('s0'+i);
    assert.equal(J.items().length,0);
  }else assert.equal(history.size,20,'进入草原不应要求支线');
  await jump('g');
  await reload();
  ok(J.has('m19')&&!J.has('m20'),'foreign map progress');
  if(alt)side('g09');
  while(target()){
    const key=target().key;
    if(key==='m37')assert.equal(target().verb,alt?'查验':'引开');
    finish(key);
    if(key==='m20'||key==='m29'||key==='m35')await reload();
    if(key==='m20')checkItem('南风坡的青草');
    if(key==='m21')checkItem('南风坡的青草',false);
    if(key==='m22')ok(J.unlocked('rhino'),'missing rhino');
    if(key==='m29')ok(J.unlocked('tiger'),'missing tiger');
    if(key==='m34')ok(J.unlocked('ape'),'missing ape');
  }
  await reload();assert.equal(L.state.main,40);assert.equal(J.forms().length,3);
  if(!alt){assert(CH.lv<40,'草原主线应为自选内容留出经验');atLevel(40)}
  if(!alt)assert.equal(history.size,40,'主线没有强制要求支线');
  for(let i=0;i<10;i++)if(!J.has('g0'+i))side('g0'+i);
  ok(J.summary().includes('万蹄归谷'),'ending');
  assert.equal(J.items().join(),'彩布披肩扣');assert.equal(CH.lv,40);
  await jump('s');assert.equal(target(),null);
  if(!alt){
    checkItem('橇犬铜铃');checkItem('岑远的护腕');
    for(let i=0;i<10;i++)side('s0'+i);
  }
  assert.equal(J.items().length,0);
  await jump('g');assert.equal(target(),null);checkItem('彩布披肩扣');disk();
  assert.equal(history.size,60);assert.equal(regions.size,36);assert.equal(pickup.size,17);
  assert.equal(spent.size,16);assert.equal(stats.elites,5);assert.equal(stats.loot,3);
  assert.equal(stats.flights,alt?5:6);assert.equal(stats.skills,alt?2:5);
  for(const key of Object.keys(book))ok(J.has(key)&&history.has(key),'missing '+key);
  ok(CH.gold>=initialGold+40*52+20*24,'rewards');
  await reload();assert.equal(Object.keys(L.state.rewards).length,60);
  // 刚打开旧档时没有围猎计数也能接取。全程不改原有 60 个任务、物品和收取记录。
  const beforeHunts=JSON.stringify(L.state.rewards);
  if(alt){delete L.state.hunts;L.state.hunts={};await reload()}
  assert.equal(J.hunts().length,12);
  const h=J.hunts()[0];
  assert(h.lv===39&&h.need>=20&&h.need<=26);
  L.panel('tasks','hunt');assert($('#s-ql').innerHTML.includes('24 金币'));L.close();
  assert(J.track(h.key));const hunt=target();
  function doKill(){
    const t=target()||hunt;move(t);
    const mob=G.units.find(e=>e.zoneId===h.id&&e.alive&&e.wildPoint&&!e.elite&&!e.wildPoint.road);
    kill(mob);
  }
  doKill();assert.equal(L.state.hunts[h.key],1);await reload();
  assert.equal(target().key,h.key);assert(J.track(''));assert.equal(target(),null);
  doKill();assert.equal(L.state.hunts[h.key],1,'未接取时不得自动推进围猎');
  await jump('s');assert.equal(J.hunts().length,10);assert(!J.track(h.key));await jump('g');
  assert(J.track(h.key));assert.equal(L.state.hunts[h.key],1);
  for(let i=1;i<h.need;i++){
    assert.equal(target().key,h.key);
    assert.equal(JSON.stringify(L.state.rewards),beforeHunts);
    doKill();assert.equal(L.state.hunts[h.key],i+1);
  }
  assert.equal(target(),null);assert(J.has(h.key));assert(!J.track(h.key));
  assert.equal(G.ridge.reward.gold,24);assert.equal(G.ridge.reward.xp,0);
  const afterGold=CH.gold;L.done({...hunt,hunt:true});assert.equal(CH.gold,afterGold);
  await reload();assert(!J.track(h.key));assert.equal(CH.gold,afterGold);
  assert.equal(Object.keys(L.state.rewards).length,61);
  assert.equal(milestones.length,10);
  if(!alt)for(let i=0;i<10;i++)assert(milestones[i]>=[20,20,24,24,28,30,30,34,34,38][i],'章节等级门槛 '+milestones.join());
  console.log('production',alt?'alternate':'regular','reloads='+reloads,'chapterLevels='+milestones.join(','),'OK',lv+'→'+CH.lv,history.size+' quests',regions.size+' areas',pickup.size+' items',JSON.stringify(stats));
}

// 复用正式跨章回归的无浏览器 DOM、图像和内存存储。仅载入模拟环境，不运行它的角色流程。
const args=process.argv.slice(2);
const source=fs.readFileSync(path.join(__dirname,'world-journey.cjs'),'utf8');
const stop=source.indexOf('async function run(){');
if(stop<0)throw Error('world-journey.cjs 模拟环境入口有变更');
const preview=args.find(a=>!a.startsWith('--'));
const {src,env,vm}=new Function('require','__dirname','process',source.slice(0,stop)+'\nreturn {src,env,vm}')(require,__dirname,{argv:[process.execPath,__filename,preview]});
const marker='/* party05-end */';
if(!src.includes(marker))throw Error('未找到正式游戏入口');
const program=src.replace(marker,()=>';globalThis.done=('+suite.toString()+')('+JSON.stringify(catalog)+','+args.includes('--alt')+');'+marker);
vm.runInNewContext(program,env,{timeout:90000,filename:'ridge-quests'});
env.done.catch(e=>{console.error(e.stack);process.exitCode=1});
