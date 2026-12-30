'use strict';
// node tests/live-water-test.cjs index.html
// 在正式入口使用同一名临时角色连续换图。构造站位与击杀，用于检查判定和结算边界，不计为全程实战。
const sandbox=require('./world-sandbox.cjs');
sandbox(function exercise(){
  let seed=371;
  Date.now=()=>Date.UTC(2026,11,29,8);
  Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  loadGame();LW=CSSW=880;LH=CSSH=420;
  SAVE.set.snd=0;SND_ON=false;SAVE.set.khBasic=1;
  let ch=newChar('star','zhong','mage','潮影');
  ch.lv=LV_CAP;ch.qd.q11=1;lvLearn(ch);
  assert(addChar(ch));
  const rolls=[],roll=khOrangeRoll;
  khOrangeRoll=(who,boss,ks,...args)=>{
    if(ks&&who===ch){
      assert(khOrangeEligible(who,boss,ks));rolls.push(boss)
    }
    return roll(who,boss,ks,...args)
  };
  const at=(u,v,x=0,y=0)=>{u.x=u.px=v.x+x;u.y=u.py=v.y+y};
  const place=e=>G.party.forEach((u,i)=>at(u,e,(i-2)*29,106));
  const events=()=>{metaEvents();G.ev.length=0};
  const step=n=>{while(n--){tickG(G);events()}};
  const boss=z=>G.tw.packs[G.tw.bossGroups[z]][0];
  const wake=z=>{
    const e=boss(z);place(e);G.player.target=e.id;engage(G,e,G.player);
    assert(e.combat&&G.boss===e&&G.tw.activeBoss===e.twIdx);
    return e
  };
  const fire=(e,key)=>{
    const a=(e.def.m4||e.def.m5).find(s=>s.k===key);
    assert((e.def.m4?m4Fire:m5Fire)(G,e,a),e.mob+' '+key);
    return a
  };
  const finish=e=>{
    kill(G,e,G.player);twTick(G,TICK);events();
    assert(G.tw.beaten[e.twIdx]&&!G.boss&&!G.m4&&!G.m5);
  };
  function start(id){
    rolls.length=0;
    ch.keystone={dg:id,lv:3,wk:weekKey(Date.now())};
    assert(ksStart());
    assert.equal(G.dgId,id);assert.equal(CH,ch);assert.equal(ch.keystone.lv,2);
    assert.equal(G.ks.limit,720);
    assert(G.tw.jade&&khWaterMap(G)===khAtlas(G));
    assert.equal(!!khSeaMap(G),id==='liubo');
    assert.equal(!!khPalaceMap(G),id==='xuangong');
    assert(!G.boss&&!G.m4&&!G.m5);
    assert.equal(G.stage.n,id==='liubo'?'残帆滩':'玄水宫门');
    assert.deepEqual(Object.keys(G.tw.bossGroups),['7','12','15']);
    assert(!khWaterMap({dgId:id,tw:{jade:true}}));
    return G
  }
  // 真实墙体的两侧。起手、判伤、预警三条路径应同时受阻。
  function wall(g){
    const map=khAtlas(g),liubo=g.dgId==='liubo';
    const mark=(x,y)=>unproj(...map.xy(x,y));
    const above=liubo?mark(704,512):mark(488,433);
    const below=liubo?mark(704,602):mark(488,498);
    assert(twFind(g,...plane(above))>=0&&twFind(g,...plane(below))>=0);
    assert(!map.jadeSight(g,above,below));
    const p=g.player,e=g.tw.packs[0][0],hp=e.hp;
    const pos={x:e.x,y:e.y};at(e,above);at(p,below);p.target=e.id;
    assert.equal(castSk(g,p,'m_bolt',false),'notarget');
    assert.equal(dealDmg(g,p,e,999,{raw:1}),0);
    t2taunt(g,p,e,3);engage(g,e,p);
    assert(!g.pull&&!e.combat&&e.hp===hp);
    const z=addZone(g,{s:e.id,kind:'circle',x:e.x,y:e.y,r:680});
    assert(z.jadeMask&&!inZone(z,p.x,p.y,0)&&inZone(z,e.x,e.y,0));
    g.zones.length=0;at(e,pos);
    return [above,below]
  }
  for(const id of ['xuangong','liubo']){
    const g=start(id),q=g.tw,p=g.player,k=g.ks,sea=id==='liubo',map=khAtlas(g);
    const [above,below]=wall(g);
    const tail=boss(15);place(tail);p.target=tail.id;engage(g,tail,p);
    assert(!g.pull&&!map.xiongCanPull(g,tail));
    const first=wake(7);
    if(sea){
      const a=fire(first,'bone'),b=g.m5.bone,h=g.byId[b.h];
      m5Bone(g,b.fly);
      at(first,above);at(h,below);
      const hp=h.hp;m5Bone(g,1);
      assert(h.hp<hp,'已附身的雷骨不能靠退到掩体后解除');
      at(first,{x:first.hx,y:first.hy});place(first)
    }else{
      const quill=fire(first,'quill');assert.equal(g.m4.fall.length,quill.cnt);
      for(const spot of g.m4.fall)assert(map.jadeSight(g,first,spot));
      fire(first,'snatch');const grab=g.m4.grab;
      assert(map.jadeSight(g,first,{x:grab.hx,y:grab.hy}));
      first.hp-=grab.need+1;m4Grab(g,TICK);assert(!g.m4.grab)
    }
    // 专项构造保底前一刻，仍由正式掉落、入包、保存处理。
    const core=khOrangePick(ch);ch.khOrPity=KH_ORANGE_PITY;
    finish(first);
    if(core)assert(ch.bag.includes(core)&&khOrangeHold(ch,khOrangeComId(ch.cls)));
    const second=wake(12);
    if(sea){
      const line=second.abil.find(v=>v.a.k==='line');
      at(p,second,300);assert(mobAbil(g,second,line,g.tank,true));
      const z=g.zones.at(-1);assert(z.jadeMask&&z.a===second.bc.ang&&z.len===second.bc.ab.len);
      assert(inZone(z,p.x,p.y,0)&&!inZone(z,g.tank.x,g.tank.y,0));
      second.bc=null;
      const foam=fire(second,'foam'),f=g.m5.foam[0],bubble=g.byId[f.id],v=g.byId[f.v];
      at(bubble,above);at(v,below);assert(!map.jadeSight(g,bubble,v));
      for(let i=0;i<1000&&dist(v,bubble)>10;i++){
        const past=plane(bubble);bubble.px=bubble.x;bubble.py=bubble.y;
        map.seaFoamStep(g,bubble,v,foam.spd,TICK);
        assert(twFree(g,...past,...plane(bubble)))
      }
      assert(dist(v,bubble)<=10);
      place(second)
    }else{
      fire(second,'charm');
      const target=g.byId[second.bc.tid];at(second,above);at(target,below);
      assert(!map.jadeRead(g,second,second.bc)&&!second.bc);
      m4Charm(g,TICK);assert(!g.m4.charm&&!g.m4.cc);
      at(second,{x:second.hx,y:second.hy});place(second);
      fire(second,'mirror');assert.equal(g.m4.mir.fakes.length,3);
      m4MirEnd(g,0)
    }
    finish(second);assert(map.xiongCanPull(g,tail));
    wake(15);
    if(sea){
      const m=g.m5,center={x:m.cx,y:m.cy},a=fire(tail,'tide');
      assert.deepEqual(g.stage.tideAt,[tail.hx,tail.hy+80]);
      m5Tide(g,a.warm);
      for(let i=0;i<240&&m.tide.ph<2;i++)m5Tide(g,TICK);
      const r=m5Water(g);assert.equal(r,a.r);
      at(p,center,r+2);const hp=p.hp;m.wacc=0;m5Tide(g,a.tick);
      assert(p.hp===hp&&!hasBuff(p,'slow')&&!khFiveViewTask(g,p));
      at(p,center,r+3);m5Tide(g,a.tick);
      assert(p.hp<hp&&hasBuff(p,'slow',tail.id));
      assert.deepEqual(khFiveViewTask(g,p)[0],center);
      const labels=[],draw=new Proxy({fillText:s=>labels.push(s)},{get:(obj,key)=>obj[key]??(()=>{})});
      drawMech5(draw,g,g.t);drawMechTop5(draw,g,g.t);
      assert(labels.includes('潮墙外，回圈！'));
    }else{
      assert.equal(g.stage.wu.length,6);
      for(const [x,y] of g.stage.wu)assert(map.jadeSight(g,tail,{x,y}));
      fire(tail,'elixir');assert(g.m4.beam)
    }
    finish(tail);
    assert.equal(k.sup,0);assert(!k.paid&&!k.done);
    assert.deepEqual(q.runLog.map(a=>a.zone),[7,12,15]);
    for(const pack of q.packs){
      if(k.done)break;
      if(pack[0].kind==='boss')continue;
      place(pack[0]);p.target=pack[0].id;engage(g,pack[0],p);assert(g.pull);
      for(const e of pack)if(e.alive)kill(g,e,p);
      twTick(g,TICK);events()
    }
    assert(k.done&&k.paid&&k.saved&&k.res.inTime&&k.sup===KS_NEED);
    assert.equal(Object.keys(k.khOr).length,3);
    const snap=()=>JSON.stringify([ch.id,ch.eq,ch.bag,ch.keystone,ch.qd,ch.xp,ch.khOrPity]);
    const paid=snap();
    retryStage(g);ksPayNow(g);enterCity();
    assert.equal(snap(),paid);
    assert.deepEqual(rolls,[first.mob,second.mob,tail.mob]);
    loadGame();ch=pickChar(0);assert.equal(snap(),paid,'重新读档后奖励和镇石不可丢失或重复');
    const regular=G=newDungeon(charStats(ch),id,173,{});
    assert(!regular.ks&&regular.tk.lite&&regular.tw.jade&&khWaterMap(regular),'普通本和秘境同一片水');
    const origin=regular.units.find(u=>u.team===1);
    assert(origin&&addZone(regular,{s:origin.id,kind:'circle',x:origin.x,y:origin.y,r:70}).jadeMask,'红圈隔墙判定');
    enterCity();
    console.log(id,'正式三王、墙两侧判定、橙装与补分结算去重、回城读档及同名普通本隔离通过')
  }
  for(const id of ['liubo','xuangong']){
    const g=start(id),q=g.tw;
    khSetMode(2);const e=wake(7);step(1);kill(g,e,g.player);
    for(let j=0;j<3;j++){
      for(const u of g.party)kill(g,u,null);
      events();assert(q.beaten[e.twIdx]);step(95);
      assert.deepEqual(rolls,[e.mob]);assert.equal(g.ks.khOr[e.mob],1);
      assert.equal(g.ks.deaths,(j+1)*5);
      if(j<2)assert(g.auto&&g.state==='play'&&q.autoRetries===j+1&&!q.packs[e.twIdx].length);
      else assert(g.state==='wipe'&&PEND?.fn===showWipe)
    }
    const original=popup;let modal;
    popup=(title,html,buttons)=>{modal={title,html,buttons}};
    PEND.fn();popup=original;
    assert.equal(modal.title,'团灭');
    assert.deepEqual(modal.buttons.map(b=>b.t),['本区重来','放弃 · 掉到 2 层']);
    modal.buttons[0].fn();modal.buttons[1].fn();
    assert(g===G&&g.state==='play'&&q.wipes===3&&!q.packs[e.twIdx].length);
    enterCity();assert.equal(ch.keystone.lv,2);
    console.log(id,'击杀与团灭同拍、两次自动重整、正式面板重试和放弃互斥通过')
  }
}).catch(error=>{console.error(error);process.exitCode=1});
