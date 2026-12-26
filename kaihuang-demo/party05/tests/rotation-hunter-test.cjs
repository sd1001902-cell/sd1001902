'use strict';
// node tests/rotation-hunter-test.cjs [index.html]，只创建内存角色。
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join,dirname}=require('node:path');
const {Script}=require('node:vm');

function exercise(){
  function scene(ti,auto=false){
    const ch=newChar('seal','human','hunter','猎场');
    ch.lv=40;
    for(const tree of botTrees('hunter',ti))for(const t of TREE.hunter[tree].t)
      for(let i=0;i<t.max;i++)if(!talAdd(ch,t.id))break;
    assert.ok(khMainSet(ch,ti));
    const g=baseG('field',45119,{auto});
    const u=mkHero(g,charStats(ch),-280,0,true),b=mkMob(g,'t_fei',40,0,0,{face:0});
    g.boss=b;u.target=b.id;b.combat=true;b.hp=b.hpMax=1e7;
    const act=still=>botAct(g,u,b,[b],still);
    const used=id=>g.ev.filter(e=>e.k==='sk' && e.id===id && e.u===u.id).length;
    return {g,u,b,act,used};
  }
  // 读条结束才扣专注。既不漏掉强化扑咬，也不抢走瞄射资源。
  {
    const {g,u,b,act,used}=scene(1);
    assert.equal(castSk(g,u,'h_aim'),'ok');
    const cost=u.cast.cost, bite=khSkillCost(g,u,'h_bite');
    u.res=cost+bite-1;
    act(true);
    assert.equal(used('h_bite'),0);
    u.res++;
    act(true);
    assert.equal(used('h_bite'),1);
    assert.equal(u.res,cost);
    assert.equal(u.pet.tid,b.id);
    finishCast(g,u);
    assert.equal(used('h_aim'),1);
  }
  // 毒爆就绪时，先等一次专注回复，不能被重复瞄射耗尽。
  {
    const {g,u,b,act,used}=scene(2,true);
    u.cds.h_quick=u.cds.h_locust=2;
    assert.ok(!u.sk.includes('h_bite'));
    u.res=khSkillCost(g,u,'h_bomb')-1;
    addBuff(b,'poison',5,{dps:90,by:u.id,acc:0});
    act(true);
    assert.equal(u.cast,null);
    assert.equal(used('h_bomb'),0);
    u.res++;
    act(true);
    assert.equal(used('h_bomb'),1);
    assert.equal(u.res,0);
    // 全自动仍保留游猎主修。一次普通毒爆不会凭空触发移动速射的强化。
    assert.equal(g.khPathState.owner,u.id);assert.equal(g.khPathState.ti,2);
    assert.ok(!g.khProc&&!khReady(g,'h_bomb'));
  }
  // 穿云箭强化是瞬发，移动中也能接。没强化时保留移动和打断。
  {
    const {g,u,act,used}=scene(0);
    u.mx=1;
    assert.ok(khOffer(g,u,{id:'h_pierce',data:{lethal:true}}));
    act(false);
    assert.equal(used('h_pierce'),1);
    assert.ok(!khReady(g,'h_pierce'));
    assert.equal(u.cast,null);
    assert.equal(u.mx,1);
    u.gcd=u.cds.h_pierce=0;
    act(false);
    assert.equal(used('h_quick'),1);
    assert.equal(used('h_conc'),0);
    assert.equal(u.cast,null);
    u.mx=u.gcd=0;
    act(true);
    assert.equal(u.cast?.id,'h_aim');
  }
  // 逐风游击时遵循已有走位。手动移除技能时不调用该技能，也不自动翻滚。
  {
    const {g,u,b,act,used}=scene(2);
    assert.equal(castSk(g,u,'h_gale'),'ok');
    u.sk=u.sk.map(id=>['h_bomb','h_locust','h_quick'].includes(id)?null:id);
    u.my=-1;
    act(false);
    assert.equal(used('h_aim'),1);
    assert.equal(used('h_roll'),0);
    assert.equal(used('h_locust')+used('h_quick')+used('h_bomb'),0);
    assert.equal(u.my,-1);
    assert.equal(u.target,b.id);
    assert.equal(u.cast,null);
  }
  {
    const {g,u,b,act,used}=scene(2);
    u.mx=1;
    assert.ok(khOffer(g,u,{id:'h_bomb',data:{trap:true}}));
    act(false);
    assert.equal(used('h_bomb'),1);
    assert.ok(!khReady(g,'h_bomb'));
    assert.equal(u.mx,1);
    assert.equal(u.target,b.id);
  }
  // 心灵相通以实际命中为准。对比普通扑咬、未达三阶、没有命中、专注已接近上限等情况。
  for(const [rank,empowered,start,miss,refund] of [
    [2,true,40,false,0],[3,true,40,false,30],[4,true,100,false,30],
    [4,false,40,false,0],[4,true,40,true,0]
  ]){
    const {g,u,b}=scene(1);u.flags.khInvest=rank*5;
    const path=khPath(g,u);
    assert.equal(path.rank,rank);
    u.res=start;
    if(empowered)for(let i=0;i<5;i++)khArcBite(g,u,b);
    assert.equal(!!khReady(g,'h_bite'),empowered);
    const paid=khSkillCost(g,u,'h_bite');
    if(miss)b.fly=true;
    assert.equal(castSk(g,u,'h_bite'),miss?'notarget':'ok');
    assert.equal(u.res,miss?start:Math.min(u.resMax,start-paid+refund));
    assert.equal(!!path.s.bondUntil,!!refund);
    if(miss){assert.ok(khReady(g,'h_bite'));continue}
    const remaining=u.res;
    for(let i=0;i<33;i++)unitUpdate(g,b,TICK);
    assert.equal(u.res,remaining,'流血不能再给一次专注');
  }
  {
    const {g,u,b}=scene(1,true);
    for(let i=0;i<4;i++)khArcBite(g,u,b);
    assert.ok(!khReady(g,'h_bite'));
    khArcBite(g,u,b);
    assert.ok(khReady(g,'h_bite')?.data.bite);
    u.res=40;const cost=khSkillCost(g,u,'h_bite');
    assert.equal(castSk(g,u,'h_bite'),'ok');
    assert.ok(!khReady(g,'h_bite'));
    assert.equal(u.res,Math.min(u.resMax,40-cost+30),'全自动也按心灵相通返还专注');
  }
  // 玩家手动模式不自动接管，使用未干预的 tickG 推进。
  {
    const {g,u,used}=scene(1);
    g.khBasic=false;
    tickG(g);
    assert.equal(used('h_quick')+used('h_bite')+used('h_bomb'),0);
    assert.equal(u.cast,null);
  }
  // 对战与 NPC 沿用原流程。
  {
    const {g,u,b}=scene(1);
    for(const mode of ['arena','bg','pvp']){
      g.mode=mode;
      assert.equal(khHunterAI(g,u,b,[b],true),false);
    }
    g.mode='';
    const npc=mkHero(g,botSheet('hunter',40,'seal'),10,0,false);
    assert.equal(khHunterAI(g,npc,b,[b],true),false);
    g.kind='arena';
    assert.equal(khHunterAI(g,u,b,[b],true),false);
    assert.equal(u.res,u.resMax);
    assert.equal(u.cast,null);
  }
  console.log('rotation-hunter-test OK');
}
const file=process.argv[2]||join(dirname(process.argv[1]),'..','index.html');
const src=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
new Script(src.replace('/* party05-end */',()=>';('+exercise.toString()+')()')).runInNewContext({
  assert,console,window:{addEventListener(){}},document:{head:{insertAdjacentHTML(){}}},setInterval(){}
});
