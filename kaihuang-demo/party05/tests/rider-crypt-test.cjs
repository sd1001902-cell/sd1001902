'use strict';
// node tests/rider-crypt-test.cjs index.html
// 内存存档。以各个可能的脚点布置墓园收尾，走真实击杀、转场、重进和主动开战。
// 从马厩追击、墓园机制、荣誉与团灭另见 rider-pursuit-test.cjs。
const {run}=require('./posts-lib.cjs')(process.argv[2]);
run(()=>{
  loadGame();
  const copy=v=>JSON.parse(JSON.stringify(v));
  const order=raidBosses('night'),boss='nt_rider',before=order.slice(0,4);
  assert.equal(order[4],boss);
  const elapsed=(a,b)=>+((b-a).toFixed(3));
  function open(ch,heroic){
    const w=raidWeek(ch,heroic);
    return newDungeon(charStats(ch),'night',45119,{heroic,courtOwner:ch,from:raidFrom(ch,'night',heroic),done:w.done.slice(),ntVisit:w.ntVisit});
  }
  function fixture(heroic,basic,slot){
    const ch=newChar('star','zhong','hunter','听弦');
    ch.lv=40;ch.qd.q11=1;ch.eq=khGuildStarter({c:'hunter'},40);
    G=null;SAVE.chars.length=0;assert(addChar(ch));
    const w=raidWeek(ch,heroic);
    w.done.push(...before);w.ntVisit={rescued:true};
    w.ntCourt={reg:3,dead:[],elite:[],clear:[]};
    const g=G=open(ch,heroic),p=g.player,b=g.bossU.find(u=>u.mob===boss);
    g.bar=ch.bar;g.khBasic=basic;
    assert(g.crown&&g.rideDemo&&b&&g.party.length===10);
    const gs=g.ntLife.groups.crypt.slice();
    const loc=gs.map(e=>[e.x,e.y,e.id,e.hp,e.courtKey]);
    assert.equal(gs.length,3);assert.equal(gs[0].name,'招魂院长');
    assert(gs.every(e=>e.alive&&!e.combat&&g.units.includes(e)));
    for(const [i,u] of g.party.entries()){
      const [x,y]=RQ_LANDINGS[(i-g.party.indexOf(p)+slot+10)%10];
      u.x=u.px=4720+x;u.y=u.py=1000+y;
      if(u.pet){u.pet.x=u.pet.px=u.x;u.pet.y=u.pet.py=u.y}
    }
    g.region=regionAt(g.map,p.x,p.y);ntDistrictTick(g,0,true);
    ntStart(g,b);rqPhase(g,'grave');
    const q=g.rideQuest;
    assert(gs.every(e=>!g.units.includes(e)));
    if(!slot){
      const real=q.reserved;
      for(const invalid of [[],undefined,[null],[{alive:true,x:4720,y:1000,aggro:1000}]]){
        q.reserved=invalid;
        assert.equal(new Set(rqPlaceParty(g).map(s=>s.x+','+s.y)).size,10);
      }
      q.reserved=real;
    }
    kill(g,b,p);
    let clear=0,hit=0,ready=null,notices=0;
    function step(){
      tickG(g);
      for(const e of g.ev.slice()){
        if(e.k==='khDuty'&&e.text==='安息堂守卫在东侧 →')notices++;
        if(e.k==='clear'){
          assert.equal(e.boss,boss);clear++;
          khQueueLoot(boss,false);khQueueLoot(boss,false);
        }
        if(e.k==='dmg'&&e.v>0&&g.byId[e.s]?.team===0&&gs.includes(g.byId[e.t]))hit++;
      }
      g.ev.length=0;
    }
    step();
    assert.equal(q.phase,'break');assert.equal(clear,1);
    assert.equal(ch.khLoot.length,1);assert.equal(ch.khLoot[0].boss,boss);assert.equal(!!ch.khLoot[0].heroic,heroic);
    assert.deepEqual(w.done,order.slice(0,5));assert.equal(raidWeek(ch,!heroic).done.length,0);
    const transitions=Math.round(3.6/TICK);
    for(let i=1;i<=transitions;i++){
      step();
      assert(gs.every(e=>!g.units.includes(e)&&!e.combat),'开裂或下坠时隔层拉到守卫');
      if(i===Math.round(2.4/TICK))assert.equal(q.phase,'fall');
    }
    assert.equal(q.phase,'crypt');assert.equal(elapsed(q.breakAt,q.fallAt),2.4);assert.equal(elapsed(q.fallAt,q.cryptAt),1.2);
    assert(!g.seal&&!b.alive);assert.equal(g.stage.n,'地下安息堂');
    assert(g.party.every((u,i)=>dist(u,q.landing[i])<.05));
    const at={x:p.x,y:p.y};
    assert(gs.every(e=>dist(e,p)>=e.aggro),'领队站进了守军警戒范围');
    for(let i=1;i<=Math.round(2/TICK);i++){
      step();
      if(i<=9)assert(g.party.every(u=>u.x===u.px&&u.y===u.py));
      for(const u of g.party)for(const v of g.party)if(u!==v)assert(len2(u.x-v.x,(u.y-v.y)*KY)>66,'落地散开交叉');
      if(!ready&&g.party.every((u,k)=>u===p||len2(u.x-q.landing[k].outX,u.y-q.landing[k].outY)<2))ready=g.t;
      assert(gs.every(e=>g.units.includes(e)&&!e.combat),'守卫落地就该在场，落尘散尽前又拉不动');
      assert(!raidFighting(g));
    }
    assert(ready&&elapsed(q.cryptAt,ready)<1.1);
    assert(!g.rideQuest,'领队停在原地，落尘结束后安息堂仍未接回');
    assert.equal(notices,1,'窄屏西侧落点也需能知道守卫方向');
    assert(gs.every(e=>g.units.filter(u=>u===e).length===1&&g.byId[e.id]===e));
    for(const e of gs)assert.equal(ntLifeCanEngage(g,e,true),!ntTerrainPath(g,e,p.x,p.y),'保留安息堂障碍遮挡');
    assert.deepEqual(gs.map(e=>[e.x,e.y,e.id,e.hp,e.courtKey]),loc);
    for(let i=0;i<(slot===0?30*32:20);i++){
      step();
      assert(!raidFighting(g)&&!hit&&dist(at,p)<.01,'原地等待自动拉怪');
    }
    assert.equal(clear,1);assert.equal(ch.khLoot.length,1);
    if(!slot){
      const disk=JSON.parse(khReadDisk());
      for(const old of [false,true]){
        const saved=copy(disk.chars[disk.cur]),s=raidWeek(saved,heroic);
        if(old){delete s.ntCourt;delete s.ntVisit}
        const again=open(saved,heroic);
        assert(!again.rideQuest&&again.ntLife.flags.rider&&!again.ntLife.flags.siren);
        assert.equal(again.bossU[0].mob,'nt_siren');assert.equal(saved.khLoot.length,1);
        assert.equal(again.ntLife.groups.crypt.filter(e=>again.units.includes(e)&&e.alive).length,3);
      }
    }
    // 有些落点背后的亡兵更近。走向正厅再按开打，不能把打到亡兵算作命中安息堂守军。
    const start=g.t;
    let press=0;
    for(let i=0;i<30*9&&!hit;i++){
      if(!raidFighting(g)){
        const tgt=raidPullTarget(g);
        if(basic&&gs.includes(tgt)){g.input.pull=1;g.input.ntPullId=tgt.id;press++}
        else g.input.mx=1;
      }else g.input.mx=g.input.my=0;
      step();
    }
    assert(hit&&gs.some(e=>e.combat),'向前接战或「开打」没有实际命中守军');
    if(basic)assert.equal(press,1);
    if(!slot){
      console.log(heroic?'英雄':'普通',basic?'基础自动开打':'手动向前','十人落地',elapsed(q.breakAt,q.cryptAt),'散开',elapsed(q.cryptAt,ready),'停留32秒后首伤',elapsed(start,g.t));
      for(const e of gs)if(e.alive)kill(g,e,p);
      ntCourtRecord(g);
      const again=open(copy(ch),heroic);
      assert(again.courtProgress.clear.has('crypt'));
      assert(!again.units.some(e=>e.pk?.life==='crypt'&&e.alive),'已清守卫重进复活');
      assert.equal(ch.khLoot.length,1);
    }
  }
  for(const heroic of [false,true])for(const basic of [false,true])for(let slot=0;slot<10;slot++)fixture(heroic,basic,slot);
  console.log('通过 · 普通与英雄 × 手动与基础自动 × 10 处落位，原地守卫回场、主动接战、未清与已清重进、原箱及周锁');
});
