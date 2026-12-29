'use strict';
// node tests/keystone-boss-hp-test.cjs [index.html]。内存角色，真实刷怪、召唤与重开。
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const file=process.argv[2]||'index.html';
const js=require('./linear-trail.cjs')(file).match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(js);

function run(){
  const ch=newChar('seal','human','mage','镇石校验');ch.lv=40;
  const ps=charStats(ch),cap={ruins:18,xiong:17,xuangong:12,liubo:12,tiangui:16};
  const extra={ruins:[1,1],xiong:[1.05,1.10],xuangong:[1.05,1.10],liubo:[1,1.05],tiangui:[1.05,1.08]};
  const bonus=ksBossHpK;
  function sample(dg,lv,boost){
    ksBossHpK=boost?bonus:()=>1;
    const g=newDungeon(ps,dg,1234,lv?{ks:{lv,aff:[]}}:{});
    const list=[];
    assert.ok(g.tw);assert.equal(!!g.ks,!!lv);
    const n=g.ks?rooms.length:g.dg.stages.length;
    for(let i=0;i<n;i++){
      // 新秘境是一个连续关卡。跳至下一分区的集结点，以正式刷新流程比对各组。
      if(g.ks&&i){
        const q=g.tw;
        q.next=groups.findIndex(s=>s[0]===i);
        assert.ok(q.next>=0);
        for(let j=0;j<q.next;j++)q.beaten[j]=true;
        if(i===n-1)g.ks.sup=KS_NEED;
        q.where=i;retryStage(g);
      }else if(i){g.five.done=i;nextStage(g)}
      const zone=rooms[g.ks?i:groups[i][0]].zone;
      const original=DUNGEON[dg].stages[({7:1,12:3,15:4})[zone]];
      assert.equal(g.boss?.mob,original?.boss,dg+' 第 '+zone+' 区首领');
      function verify(e,boss){
        if(lv){
          const d=lv>=15&&boss?extra[dg][1]:1;
          const deep=lv>15&&boss&&dg==='liubo'&&['daxie','kun'].includes(e.mob);
          assert.equal(ksHitK(g,e,g.player,{}),g.ks.dmgK*d*(deep?1-.022*(lv-15):1),dg+' '+lv+' '+e.mob+' 伤害');
          assert.equal(ksHitK(g,e,g.player,{ksAff:1}),1,'词缀不加成');
          assert.equal(ksHitK(g,e,e,{}),1,'对怪物不加成');
        }
        return [e.mob,e.hpMax,e.pow];
      }
      const mobs=()=>g.units.filter(u=>u.team===1).map(e=>verify(e,!!MOB[e.mob].boss));
      const spawned=mobs();assert.ok(spawned.length,dg+' 未刷怪 '+i);
      retryStage(g);assert.deepEqual(mobs(),spawned,'重开不叠加');
      list.push(...spawned);
      if(!g.boss)continue;
      // 额外生成一只以首领为模板的召唤物，确认本体加成没有泄漏。
      const b=g.boss,m=mkMob(g,b.mob,b.lv,0,0,{sumBy:b.id,hpK:.5});
      verify(m,false);
      list.push(['召唤',m.hpMax,m.pow]);
      if(lv){
        const bodies=g.units.filter(e=>e.team===1&&!e.sumBy);
        assert.deepEqual(bodies.map(e=>e.mob),original.mobs.map(([id])=>id),dg+' 首领阵容');
        for(const body of bodies){
          const base=MOB[body.mob].hp*lvK(body.lv)*(original.hpK||1)*ksNorm(dg)[1]*g.hpT*(KH_BOSS_HP[dg]||1);
          assert.equal(body.hpMax,Math.round(base*(boost?bonus(dg,lv):1)),dg+' '+lv+' '+body.mob+' 原关卡生命');
          assert.equal(body.pow,lvK(body.lv)*(original.dmgK||1),dg+' '+lv+' '+body.mob+' 原关卡攻击');
          if(dg==='xuangong')assert.ok(Math.abs(body.hpMax*ksNeedK(g)-base/Math.sqrt(g.ks.sc))<1,'限时伤害要求不变');
        }
      }
    }
    if(g.ks){
      assert.equal(g.ks.limit,720);
      assert.deepEqual(list.filter(([id])=>MOB[id]?.boss).map(([id])=>id),[1,3,4].flatMap(i=>DUNGEON[dg].stages[i].mobs.map(([id])=>id)));
    }
    return {list,clock:g.ks?.limit,power:g.ks?.dmgK};
  }
  let bosses=0,ordinary=0;
  for(const dg of KS_DG){
    let last=0,baseMobs;
    const base=sample(dg,0,false);assert.deepEqual(sample(dg,0,true),base);
    for(let lv=2;lv<=20;lv++){
      const k=bonus(dg,lv);
      const growth=1.069**(Math.min(lv,5)-2)*1.05**Math.max(0,lv-5);
      assert.equal(twLevelHp(lv),growth);
      const factor=growth*k;
      const before=lv<=5?lv+3:lv<=15?8+(cap[dg]-8)*(lv-5)/10:cap[dg]+(6-cap[dg])*(lv-15)/5;
      assert.equal(k,(1+before/100)*(lv>=15?extra[dg][0]:1));
      assert.ok(factor>last&&k>1&&k<=1.23);last=factor;
      assert.ok(Math.abs(ksBossHpRatio(dg,lv)-factor/1.05)<1e-10);
      if(lv===2)assert.equal(k,1.05);
      if(lv===5)assert.equal(k,1.08);
      if(lv===15)assert.equal(k,(1+cap[dg]/100)*extra[dg][0]);
      if(lv===20)assert.equal(k,1.06*extra[dg][0]);
      const a=sample(dg,lv,false),b=sample(dg,lv,true);
      assert.equal(a.clock,b.clock);assert.equal(a.power,b.power);assert.equal(a.list.length,b.list.length);
      if(lv===2)baseMobs=b.list;
      a.list.forEach(([id,hp,pow],i)=>{
        const [other,health,power]=b.list[i];
        assert.equal(other,id);assert.equal(power,pow);
        if(MOB[id]?.boss){
          assert.ok(Math.abs(health-hp*k)<1.2,dg+' '+id+' '+lv);
          // 两端生命分别取整，二层的半点舍入误差也会随预览倍率放大。
          const ratio=ksBossHpRatio(dg,lv);
          assert.ok(Math.abs(health-baseMobs[i][1]*ratio)<=.5*(1+ratio)+1e-8,dg+' 实战与预览倍率');
          bosses++;
        }else{assert.equal(health,hp);ordinary++}
      });
    }
  }
  assert.equal(bosses,16*19);assert.ok(ordinary>0);
  ksBossHpK=bonus;
  // 诸怀：高层分摊时坦克补位、刺客留在圈内，点燃不带回人群。
  for(const lv of [14,15,20]){
    const g=newDungeon(ps,'ruins',1234,{ks:{lv,aff:['bifang']}}),q=g.tw;
    q.where=7;q.next=groups.findIndex(s=>s[0]===q.where);
    assert.ok(q.next>=0);
    q.beaten=groups.map((s,i)=>i<q.next&&!s.extra);
    g.ks.sup=groups.reduce((n,s,i)=>n+(q.beaten[i]?s[3]:0),0);
    retryStage(g);
    assert.equal(g.ks.sup,7400);
    assert.equal(g.boss.mob,'tusk');
    const tank=g.tank,rogue=g.party.find(u=>u.cls==='rogue');
    const {x,y}=g.boss;
    g.zones.push({s:g.boss.id,kind:'soak',x,y,r:95,t:3});
    tank.x=x+300;tank.y=y;tank.mx=0;
    rogue.x=x+20;rogue.y=y;rogue.cds.r_step=0;
    assert.equal(mechDuty(g,tank),lv>=15?1:0);
    assert.equal(tank.mx<0,lv>=15);
    assert.equal(mechDuty(g,rogue),2);
    assert.equal(rogue.cds.r_step,0,'保留技能真实冷却');
    if(lv>=15){
      rogue.target=g.boss.id;
      assert.equal(castSk(g,rogue,'r_step'),'moving');
      assert.equal(ksTuskLeap(g,rogue,'r_phantom'),true);
      assert.equal(ksTuskLeap(g,tank,'w_army'),true);
      assert.ok(!ksTuskLeap(g,tank,'w_wall'));
      g.ks.fire={u:tank.id,end:g.t+2};tank.ksRun=g.t;tank.mx=0;
      assert.equal(mechDuty(g,tank),2);assert.equal(tank.mx,0);
      g.zones.length=0;
      assert.ok(!ksTuskLeap(g,rogue,'r_step'));
    }
  }
  for (const phase of ['warning','high','low']) {
    const g=newDungeon(ps,'liubo',1234,{ks:{lv:20,aff:['kunhua']}}),q=g.tw;
    q.where=10;q.next=groups.findIndex(s=>s[0]===q.where);
    q.beaten=groups.map((s,i)=>i<q.next&&!s.extra);g.ks.sup=KS_NEED;
    retryStage(g);
    const b=g.boss,m=g.m5;
    assert.equal(b.mob,'kun');
    b.combat=true;b.face=.27;
    b.x=m.cx;b.y=m.cy;
    b.m5t.find(v=>v.a.k==='tide').t=phase==='warning'?6:22;
    if(phase==='high')m.tide={R:220,R1:m.ta.min};
    ksKun(g,30,b);
    const adds=g.units.filter(e=>e.ksKun&&e.alive);
    assert.equal(adds.length,2);
    assert(dist(...adds)>200,'两条小鲲须分开站位，保留转火');
    for(const ad of adds){
      const d=len2(ad.x-m.cx,ad.y-m.cy);
      if(phase==='low')assert(Math.abs(d-(b.r+190))<.1,'正常退潮不改变距离');
      else assert(d<=m.ta.min-31,'涨潮前后小鲲应在近战可及处');
    }
  }
  return {bosses,ordinary};
}
const env={assert,window:{addEventListener(){}},setInterval(){},
  document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}};
vm.runInNewContext(js.replace('/* party05-end */',()=> 'globalThis.result=('+run+')()'),env,{timeout:30000});
console.log('通过 · 秘境 2–20 层十五场首领（十六个本体）生命与伤害、召唤、门槛、重开及诸怀分摊，普通五人本不变',env.result);
