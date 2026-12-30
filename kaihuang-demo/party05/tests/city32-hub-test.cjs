'use strict';
// node tests/city32-hub-test.cjs index.html。取实际岗位、路网和服务页，走到后才能办理。
const sandbox=require('./world-sandbox.cjs');
async function run(){
  Math.random=MRND=mkRng(77);boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  localStorage.setItem('kh_party05_tut_field','1');
  const ch=Object.assign(newChar('seal','human','hunter','回风'),{lv:40,gold:20000});
  eachSkillBar(ch,lvLearn);assert(addChar(ch));
  // 内存 DOM 不解析预览中的双人画布，保留正式匹配和进出页面。
  arenaPaint=()=>{};
  const services={market:'market',quarter:'quarter',style:'vanity dress style',shop:'pot1 pot5 junk shop',
    smith:'repair smith',reforge:'reforge',keystone:'rifts keystone'};
  function step(){
    NOW+=TICK;khEcoScene.tick(G,TICK);tickG(G);metaEvents();drainEvents(G);G.ev.length=0;
    if(G.tick%6===0)slowTick();
    assert(!KH_FAULT.open&&DT.free(G.pine.zone,G.pine.p.x,G.pine.p.y))
  }
  for(const z of ['bell','sun']){
    await South.enter(z);for(let i=0;i<42;i++)await Promise.resolve();
    const d=G.pine,layout=SouthLayouts.get(z,DT.maps[z].points),rows=[...Capital.locals(z),...Capital.tutors(z)];
    assert.equal(rows.length,20);assert.equal(new Set(rows.map(n=>n.kind)).size,20);
    for(const n of rows){
      const a=Capital.approach(n.kind,z);
      assert(rows.every(k=>k===n||dDist(k,n)>90),z+n.name+' 岗位过近');
      assert(!layout.wet(n.x,n.y,8)&&!layout.wet(a.x,a.y,8),z+n.name+' 岸边脚点');
      assert(DT.clear(z,n,a)&&DT.free(z,a.x,a.y)&&dDist(a,n)>36&&dDist(a,n)<=45,z+n.name+' 来客位置');
      for(const w of d.quest.residents().filter(p=>p.path)){
        for(let i=1;i<w.path.length;i++){
          const p=w.path[i-1],q=w.path[i],steps=Math.ceil(dDist(p,q)/3);
          for(let j=0;j<=steps;j++){
            const u={x:p.x+(q.x-p.x)*j/steps,y:p.y+(q.y-p.y)*j/steps};
            assert(dDist(u,n)>24&&dDist(u,a)>18,z+n.name+' 路人穿过岗位')
          }
        }
      }
    }
    for(const [kind,want] of Object.entries(services)){
      const n=rows.find(w=>w.kind===kind),tap=()=>Capital.tap(n.x,n.y-12);
      assert(dDist(n,d.p)>45);assert(tap());assert.equal(SCREEN,'play');assert.equal(d.trip?.desk,kind);
      JOY.on=true;step();JOY.on=false;assert(!d.trip);assert.equal(SCREEN,'play');
      assert(tap());for(let i=0;i<2400&&d.trip;i++)step();
      assert(!d.trip&&dDist(d.p,Capital.approach(kind,z))<1,z+n.name+' 未到岗');
      assert.equal(SCREEN,'npc');assert.equal(NPC_ON.station.kind,kind);
      const keys=[...$('#nbody').innerHTML.matchAll(/data-kheco="([^"]+)"/g)].map(r=>r[1]);
      assert.equal(keys.join(' '),want,z+n.name);closeNpc();assert.equal(SCREEN,'play')
    }
    // 到站时战斗循环还需要主城对象来分发本帧事件，竞技不能在 tick 中拆场。
    const arena=rows.find(w=>w.kind==='arena');
    assert(Capital.tap(arena.x,arena.y-12));assert(d.trip);
    for(let i=0;i<2400&&d.trip;i++)step();
    assert(!d.trip&&G?.pine===d,'当前帧派发结束前释放了主城');
    await Promise.resolve();assert(!G&&SCREEN==='arena','远点竞技场未进入预览');
    assert.equal(ch.gold,20000);console.log('通过 · '+z+' 二十岗分散、干地落客、路人避让、远点寻路与中断、七岗办理范围')
  }
}
sandbox(run).catch(e=>{console.error(e);process.exitCode=1});
