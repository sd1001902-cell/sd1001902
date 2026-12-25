'use strict';
// node tests/rotation-hunter-test.cjs [index.html]，只创建内存角色。
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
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
    assert.ok(g.khPathState && !g.khProc);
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
    // 全自动咬满五口同样亮扑咬，强化的那一口照样返专注
    u.res=40;const cost=khSkillCost(g,u,'h_bite');
    assert.equal(castSk(g,u,'h_bite'),'ok');
    assert.equal(u.res,40-cost);
    u.cds.h_bite=9;for(let i=0;i<5;i++)khArcBite(g,u,b);
    assert.ok(khReady(g,'h_bite'));assert.equal(u.cds.h_bite,0);
    const left=u.res;assert.equal(castSk(g,u,'h_bite'),'ok');
    assert.ok(!khReady(g,'h_bite'));assert.ok(u.res>left-cost);
  }
  // 退射：跑动时翻滚一下，同一拍接瞬发瞄射。落点或路上有圈、贴墙、没点退射、专注不够都不滚。
  {
    const roll=(set,ti=0)=>{
      const s=scene(ti),{g,u,b}=s;
      if(ti===0)assert.ok(u.flags.t_rollshot && u.sk.includes('h_roll'),'精准的推荐加点带退射');
      g.boss=null;u.my=1;u.togo=400;u.cds.h_rain=9;
      const hold=set?.(g,u,b);
      const x=u.x,y=u.y;
      botAct(g,u,b,[b],false,!!hold);
      return {...s,x,y,n:s.used('h_roll')};
    };
    const zone=(g,x,y,r,o)=>addZone(g,{kind:'circle',x,y,r,t:1,dmg:1,...o});
    {
      const {u,used,n,x,y}=roll();
      assert.equal(n,1);
      assert.equal(used('h_aim'),1);
      assert.equal(u.cast,null);
      assert.ok(!u.t2s.rollshot,'瞬发当场用掉，没有空滚');
      assert.ok(Math.abs(len2(u.x-x,u.y-y)-KH_ROLL)<1e-6);
      assert.ok(u.cds.h_roll>0);
    }
    const no=(why,set,ti)=>{const {n,used}=roll(set,ti);assert.equal(n,0,why);return used};
    no('落点有圈',(g,u)=>{zone(g,u.x,u.y+KH_ROLL,40)});
    no('路上有圈',(g,u)=>{zone(g,u.x,u.y+75,30)});
    assert.equal(roll((g,u)=>{zone(g,u.x,u.y+KH_ROLL,40,{team:1})}).n,1,'自己人的圈不碍事');
    no('墙边',(g,u,b)=>{g.bounds={t:'r',w:900,h:600};u.y=b.y=200});
    no('圆场边上',(g,u,b)=>{g.bounds={t:'c',r:500};u.x=0;u.y=400;b.y=60});
    no('秘境毒池',(g,u)=>{g.ks={pools:[{x:u.x,y:u.y+KH_ROLL,r:70,t:5}]}});
    no('太靠近目标',(g,u)=>{u.mx=1;u.my=0});
    no('翻出射程',(g,u)=>{u.x=-420;u.mx=-1;u.my=0});
    no('落在首领正面',(g,u,b)=>{b.x-=40;b.face=datan2(u.y+KH_ROLL-b.y,u.x-b.x)});
    no('没开打的怪旁边',(g,u,b)=>{mkMob(g,'t_fei',40,u.x-60,u.y+KH_ROLL+60)});
    no('没点退射',(g,u)=>{u.flags.t_rollshot=0});
    no('没带翻滚',(g,u)=>{u.sk=u.sk.map(id=>id==='h_roll'?null:id)});
    no('专注不够',(g,u)=>{u.res=khSkillCost(g,u,'h_aim')-1});
    no('公共冷却',(g,u)=>{u.gcd=.5});
    no('翻滚没好',(g,u)=>{u.cds.h_roll=2});
    no('站着',(g,u)=>{u.my=0});
    no('正在读条',(g,u)=>{u.my=0;assert.equal(castSk(g,u,'h_aim'),'ok');u.my=1});
    // 做机制时剩的路不到一个翻滚就走过去。躲圈翻得出去才翻
    no('机制快到位了',(g,u)=>{g.night={zones:[]};u.togo=120;return true});
    assert.equal(roll((g,u)=>{g.night={zones:[]};return true}).n,1);
    no('别的机制老实走',()=>true);
    const flee=r=>(g,u)=>{g.kind='dungeon';zone(g,u.x,u.y-20,r);u.togo=0;u.ai.dz=1;return true};
    assert.equal(roll(flee(100)).n,1,'一下就离开圈');
    no('滚完还在圈里',flee(190));
    // 走位的终点不到一个翻滚远，落点站得住就停在那里
    {
      const {u,n}=roll((g,u)=>{u.togo=60;u.ai.goal={x:u.x,y:u.y+60}});
      assert.equal(n,1);
      assert.equal(u.ai.goal,null);
      assert.equal(u.my,0);
    }
  }
  // 翻滚只替全自动的玩家按。电脑队友、基础自动、纯手动都不替。
  {
    const {g,u,b}=scene(0,true);
    const npc=mkHero(g,charStats(newChar('seal','human','hunter','同伴')),-280,60,false);
    npc.kind='bot';npc.flags={...u.flags};npc.sk=u.sk.slice();npc.t2=u.t2;npc.t2s={};npc.target=b.id;npc.res=npc.resMax=100;
    npc.my=1;npc.togo=400;
    botAct(g,npc,b,[b],false);
    assert.equal(g.ev.filter(e=>e.id==='h_roll').length,0);
    assert.ok(g.ev.some(e=>e.u===npc.id && e.id==='h_quick'));
  }
  for(const basic of [true,false]){
    const {g,u,used}=scene(0);
    g.khBasic=basic;
    for(let i=0;i<90;i++){g.input.my=i<60?1:-1;tickG(g)}
    assert.equal(used('h_roll'),0);
    assert.ok(u.sk.includes('h_roll') && !(u.cds.h_roll>0));
  }
  // 全自动追目标时会用上
  {
    const {g,u,b,used}=scene(0,true);
    g.bounds={t:'c',r:900};u.x=u.px=-760;
    for(let i=0;i<120&&!used('h_roll');i++)tickG(g);
    assert.equal(used('h_roll'),1);
    assert.ok(used('h_aim')>=1);
    assert.ok(dist(u,b)>=215);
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
const file=process.argv[2]||join(__dirname,'..','index.html');
const src=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
new Script(src.replace('/* party05-end */',()=>';('+exercise.toString()+')()')).runInNewContext({
  assert,console,window:{addEventListener(){}},document:{head:{insertAdjacentHTML(){}}},setInterval(){}
});
