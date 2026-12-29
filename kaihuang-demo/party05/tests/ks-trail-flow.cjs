'use strict';
// node tests/ks-trail-flow.cjs [index.html]。仅用内存假页、内存存档与临时角色。
// 这里构造首领房快照来精确检查重试；全程实战另见 keystone-flow-test.cjs。
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
const assert=require('node:assert/strict');

function exercise(){
  loadGame();
  const ch=newChar('star','zhong','hunter','长图试跑');
  ch.lv=LV_CAP;ch.qd.q11=1;lvLearn(ch);addChar(ch);
  SND_ON=false;LW=CSSW=640;LH=CSSH=400;
  sceneFiveMap=buildCity=paintLook=()=>{};
  let modal;
  popup=(title,html,btns)=>{modal={title,html,btns};uiShow('pop')};
  const button=label=>{
    const b=modal.btns.find(o=>o.t.startsWith(label));
    check.ok(b,modal.title+' 缺少 '+label);return b.fn;
  };
  const step=g=>{tickG(g);metaEvents();g.ev.length=0};
  // 观察实际掉落判定，保留真实概率、保底和背包逻辑。
  const roll=khOrangeRoll,rolls=[];
  khOrangeRoll=(who,boss,ks,random)=>{
    if(ks){check.ok(khOrangeEligible(who,boss,ks),boss+' 缺少秘境橙装资格');rolls.push(boss)}
    return roll(who,boss,ks,random)
  };
  const loaded=(g,i)=>g.units.filter(e=>e.team===1&&e.alive&&e.twIdx===i);
  const fresh=(g,where)=>{
    check.ok(G===g);check.equal(g.state,'play');check.equal(g.tw.where,where);
    check.equal(g.stage.n,rooms[where].name);check.equal(twRoom(g.player),where);
    check.ok(g.party.every(u=>u.alive&&u.hp===u.hpMax&&twFind(g,...plane(u))>=0));
    check.ok(g.party.every(u=>!u.pet||(u.pet.x===u.x&&u.pet.y===u.y&&!u.pet.tid)));
    check.ok(!g.pull&&!g.five.walk&&!g.five.order&&!PEND&&!HUD.mapBig&&!PAUSED);
    check.ok(!g.zones.length&&!g.proj.length&&!g.ks.pools.length&&!g.ks.fire);
    check.ok(!g.ks.done&&!g.ks.paid&&!g.ks.res);
  };
  const wipe=g=>{
    const q=g.tw,k=g.ks,t0=k.t0,previous=k.deaths,w=q.where,s=k.sup;
    for(const u of g.party)if(u.alive)kill(g,u,null);
    check.equal(g.state,'wipe');check.equal(k.deaths,previous+g.party.length);
    metaEvents();g.ev.length=0;
    check.equal(PEND.fn,showWipe);const act=PEND.fn;PEND=null;act();
    check.equal(modal.title,'团灭');
    // 自己的 6 层镇石进本已预扣到 5 层，放弃提示和按钮都应写明去向。
    check.equal(CH.keystone.lv,5);
    check.match(modal.html,/镇石从 6 层掉到 5 层/);
    check.deepEqual(modal.btns.map(b=>b.t),['本区重来','放弃 · 掉到 5 层']);
    const [{fn:resume},{fn:leave}]=modal.btns;
    resume();fresh(g,w);check.equal(k.sup,s);check.equal(k.t0,t0);
    const id=g.nid;
    resume();leave();
    check.ok(G===g,'旧放弃按钮不应带走新进度');check.equal(g.nid,id,'只重试一次');
    check.equal(CH.keystone.lv,5,'重试和旧按钮均不应重复扣层');
  };
  for(const id of KS_DG){
    rolls.length=0;
    CH.keystone={dg:id,lv:6,wk:weekKey(Date.now())};
    check.ok(ksStart());
    const g=G,k=g.ks,q=g.tw;
    check.equal(CH.keystone.lv,5);check.ok(twChoose(g,4,10));
    // 绕开第一组，在第二组杀掉一只后撤退。按组给镇压，按个体保留已击杀进度。
    check.ok(twSkip(g));check.ok(q.skipped[0]);check.equal(q.next,1);
    setAuto(true);
    const pack=loaded(g,1);check.ok(pack.length>1);
    engage(g,pack[0],g.tank);step(g);kill(g,pack[0],g.player);step(g);
    check.ok(k.go&&k.dead[pack[0].ksKey]);check.equal(k.sup,0);
    const elapsed=ksTime(g);
    khRetreatPrompt();check.match(modal.html,/基础自动/);
    button('继续战斗')();check.ok(g.pull&&g.auto&&!PAUSED);
    khRetreatPrompt();const stale=button('放弃回城');
    button('撤回重整')();stale();
    fresh(g,0);check.ok(!g.auto&&g.khBasic);check.ok(q.skipped[0]);
    check.equal(loaded(g,1).length,pack.length-1);check.equal(k.deaths,0);
    check.ok(ksTime(g)>=elapsed);check.equal(q.wipes||0,0);
    check.deepEqual([q.a,q.b],[4,10]);check.equal(CH.keystone.lv,5);
    const remaining=loaded(g,1);engage(g,remaining[0],g.tank);
    for(const u of remaining)kill(g,u,g.player);
    step(g);check.equal(k.sup,groups[1][3]);check.ok(q.beaten[1]);
    check.ok(twSelectRoom(g,0));check.equal(q.next,0,'绕过的怪仍能回补');
    g.khBasic=false;
    engage(g,loaded(g,0)[0],g.tank);step(g);khRetreatPrompt();
    button('撤回重整')();fresh(g,0);check.ok(!g.khBasic&&!g.auto,'手动玩家撤退后仍为手动');
    check.equal(k.sup,groups[1][3]);check.ok(!loaded(g,1).length);
    // 三处首领战分别团灭。保留路线、计时和已打进度，首领与机制回到开战前。
    const cleared=[];
    for(const [room,stage] of [[3,1],[7,3],[10,4]]){
      const i=groups.findIndex(s=>s[0]===room),boss=DUNGEON[id].stages[stage].boss;
      q.where=q.reached=room;q.next=i;q.beaten=groups.map((s,j)=>j>0&&j<i);q.skipped[0]=true;
      k.sup=room===10?KS_NEED:groups.slice(1,i).reduce((sum,s)=>sum+s[3],0);
      khRegroup();fresh(g,room);
      check.equal(g.stage.boss,boss);
      const old=g.boss;engage(g,old,g.tank);step(g);
      if(boss==='qinpi'){
        kill(g,old,g.player);step(g);
        check.ok(old.down>0&&!q.beaten[i]&&!k.khOr?.[boss],'双禽垂死不能提前结算');
      }else old.hp=1;
      g.zones.push({});k.pools.push({});k.fire={};
      setAuto(true);wipe(g);
      check.ok(q.skipped[0]&&!q.beaten[0]);check.equal(q.next,i);
      check.ok(g.auto);check.ok(!g.byId[old.id]);check.notEqual(g.boss,old);
      check.equal(g.boss.hp,g.boss.hpMax);check.equal(g.boss.hp,old.hpMax);
      check.ok(!k.khOr?.[boss],'团灭不应触发橙装判定');
      check.deepEqual(rolls,cleared,'重试时不能重复判定之前的首领');
      check.ok(loaded(g,i).every(e=>e.hp===e.hpMax&&!e.down),'重试要重置所有首领');
      const enemy=g.boss;engage(g,enemy,g.tank);kill(g,enemy,g.player);
      step(g);
      if(boss==='qinpi'){
        check.ok(enemy.down>0&&enemy.alive&&!q.beaten[i]&&!k.done&&!k.khOr?.[boss]);
        const other=loaded(g,i).find(e=>e!==enemy);
        check.ok(other&&other.combat);kill(g,other,g.player);step(g);
        check.ok(!enemy.alive&&!other.alive);
      }
      if(boss==='tg_jiufeng'){
        check.ok(enemy.m6egg&&enemy.alive&&!q.beaten[i]&&!k.done&&!k.khOr?.[boss],'涅槃化茧时不能提前结算');
        kill(g,enemy,g.player);step(g);
      }
      check.ok(q.beaten[i]);check.equal(k.khOr?.[boss],1,'每个首领都应进入正式橙装判定');
      cleared.push(boss);check.deepEqual(rolls,cleared);
      check.equal(khOrangeKsClear(CH,g,boss),null,'同一首领重复上报必须无效');
      check.deepEqual(rolls,cleared);
      check.ok(!CH.khLoot?.length,'不发普通本战利品');
      if(room!==10)check.ok(!k.done&&!k.paid);
    }
    check.equal(q.wipes,3);check.equal(k.deaths,15);
    check.equal(g.result,'win');check.ok(k.done&&k.paid&&k.out&&k.saved);
    check.equal(k.res.deaths,15);check.equal(CH.ksBest[id].lv,6);
    check.deepEqual(Object.keys(k.khOr),cleared);
    const bag=CH.bag.length,score=CH.ksScore,key={...CH.keystone};
    retryStage(g);khRegroup();check.equal(g.result,'win');
    check.equal(ksPayNow(g),k.out);check.equal(CH.bag.length,bag);check.equal(CH.ksScore,score);
    for(let j=0;j<300&&g.state!=='done';j++)step(g);
    check.equal(g.state,'done');check.deepEqual(rolls,cleared);ksShowResult();
    const again=button('下一把'),home=button('回城');
    again();if(modal.title==='临时补位')button('继续出发')();
    home();again();
    check.ok(G&&G!==g&&G.tw);check.equal(G.dgId,key.dg);check.equal(G.ks.lv,key.lv);
    check.equal(G.ks.sup,0);check.equal(G.ks.deaths,0);check.ok(!G.ks.go&&!G.tw.beaten.some(Boolean));
    const drop=Math.max(KS_MIN,key.lv-1);check.equal(CH.keystone.lv,drop);
    enterCity();loadGame();check.equal(CH.keystone.lv,drop);
    check.equal(CH.ksBest[id].lv,6);check.equal(CH.bag.length,bag);
    console.log(id,'重整、三次首领团灭、逐场橙装判定、正式结算与下一把通过');
  }
  // 分区快照只测重生位置。分支按 3×2 切换，避免只测默认路线。
  let stations=0;
  for(const id of KS_DG)for(const a of [3,4,5])for(const b of [9,10]){
    CH.keystone={dg:id,lv:6,wk:weekKey(Date.now())};
    check.ok(ksStart());
    const g=G,k=g.ks,q=g.tw;
    check.ok(twChoose(g,a,b));k.go=true;
    for(let r=0;r<rooms.length;r++){
      const i=groups.findIndex(s=>s[0]===r);
      q.where=q.reached=r;q.next=i;q.beaten=groups.map((s,j)=>j<i);
      k.sup=r===10?KS_NEED:r*500;
      khRegroup();fresh(g,r);
      check.ok(g.party.every(u=>twRoom(u)===r),[id,a,b,r]+' 队员重生在其他分区');
      check.ok(loaded(g,i).length,[id,a,b,r]+' 未恢复当前怪组');
      stations++;
    }
    enterCity();
  }
  check.equal(stations,KS_DG.length*6*11);
  console.log('分支重整位置检查通过',stations);
}

const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert.ok(js,'未找到 05 程序');
const disk=new Map(),localStorage={getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)};
const math=Object.create(Math);let seed=371;
math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const el=()=>({style:{setProperty(){}},classList:{toggle(){},add(){},remove(){},contains(){return false}},dataset:{},
  insertBefore(){},appendChild(){},replaceChildren(){},remove(){},querySelector(){return null},querySelectorAll(){return []},
  insertAdjacentHTML(){},getContext(){return null},addEventListener(){}});
const document={hidden:true,head:el(),createElement:el,querySelector:el,querySelectorAll(){return []}};
const env={check:assert,console,Math:math,localStorage,performance:{now:()=>0},
  // 回城进入区域场景会预加载地图，沿用秘境界面测试的内存图片。
  setTimeout,clearTimeout,Image:class{set src(v){this.naturalWidth=this.naturalHeight=64;this.complete=true;this.onload?.()}},
  window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},document};
new Script(js.replace('/* party05-end */',()=>'('+exercise.toString()+')();'),{filename:file}).runInNewContext(env,{timeout:60000});
