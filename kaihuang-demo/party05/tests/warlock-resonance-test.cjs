'use strict';
// node tests/warlock-resonance-test.cjs [index.html]。用实际施法、逐拍合击和伤害结算检验异兽共鸣。
const {readFileSync}=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const file=process.argv[2]||'index.html';
const raw=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw,'找不到 05 版程序');
function run(){
  const {ok,equal:eq}=assert, Z='wl_zheng',B='wl_bifang',P='wl_pounce',O='wl_order',K='wl_king';
  function hero(ti=1,lv=40){
    const c=newChar('seal','human','warlock','试合击');c.lv=lv;
    ok(khTalTop(c,ti));return c;
  }
  function scene(n=1,lv=40){
    CH=hero(1,lv);
    const g=G=newDungeon(charStats(CH),'ruins',37,{}),p=g.player;
    g.auto=false;g.khBasic=false;g.zones.length=0;g.rnd=()=>.99;
    for(const u of g.units)if(u!==p)u.alive=false;
    const es=[];
    for(let i=0;i<=n;i++){
      const e=mkMob(g,'wolf',40,p.x+i*25,p.y-150,{});
      e.hp=e.hpMax=1e9;e.aggro=e.pow=e.spd=0;e.abil=[];e.pack=-1;e.combat=i<n;
      es.push(e);
    }
    const idle=es.pop();p.crit=0;p.target=es[0].id;
    return {g,p,es,idle};
  }
  function step({g,p},sec,draw=false){
    for(let i=0;i<Math.round(sec/TICK);i++){
      khTickPaths(g,TICK);unitUpdate(g,p,TICK);g.t+=TICK;g.tick++;
      if(draw){
        const rows=[];khWlCanvas.list(g,rows,1,()=>true);
        eq(rows.length,3);
        for(const [,,a] of rows)ok([a.x,a.y,a.z,a.ph].every(Number.isFinite),'追击动作位置与相位有效');
      }
    }
  }
  const cast=({g,p},id)=>eq(castSk(g,p,id,true),'ok',id+' 施放失败');
  const lit=({g,p},id)=>khReady(g,id,p);
  function pair(o,want){
    for(const id of [Z,B])eq(!!lit(o,id)?.data.wlEcho,want,id+' 共鸣应为 '+want);
  }
  function both(o){
    for(const id of [Z,B]){cast(o,id);step(o,1.1)}
  }
  function order(o){
    o.p.res=7;cast(o,O);step(o,1.3);
  }
  // 只旁听结算，逐项核对受击者、出手异兽、技能归属和伤害。
  function hits(o,fn){
    const old=dealDmg,rows=[];
    dealDmg=function(g,u,e,d,q){
      const before=e.hp,r=old.apply(this,arguments);
      if(u===o.p&&q?.khBeast&&q.khFrom!=='wl_beast'&&before>e.hp)
        rows.push({id:q.khFrom,k:q.khBeast,e,d});
      return r;
    };
    try{fn()}finally{dealDmg=old}
    return rows;
  }
  { // 有三只才算，在穷奇落地后判定。概率边界和连空两次后的保底。
    const o=scene();o.g.rnd=()=>.39;
    order(o);pair(o,false);cast(o,Z);step(o,1.1);order(o);pair(o,false);
    cast(o,B);step(o,1.1);o.p.res=7;cast(o,O);step(o,.95);pair(o,false);step(o,.35);pair(o,true);
    const a=scene();a.g.rnd=()=>.41;both(a);
    order(a);pair(a,false);step(a,5);order(a);pair(a,false);step(a,5);order(a);pair(a,true);
    step(a,7.7);pair(a,true);step(a,.4);pair(a,false);
    eq(castSk(a.g,a.p,Z,true),'cd','过期后恢复原召唤冷却');
  }
  for(const id of [Z,B]){
    const o=scene(2),{g,p,es,idle}=o;
    const normal=hits(o,()=>cast(o,P)).find(h=>h.k==='qi').d;
    step(o,1.1);both(o);cast(o,K);cast(o,O);step(o,1.3);pair(o,true);
    ok(p.cds[P]>0,'普通突袭原本处于冷却');
    const cd=p.cds[id],left=khWlHas(p,id===Z?'zheng':'bi').left;
    ok(cd>20);p.res=0;
    const seq=hits(o,()=>{
      cast(o,id);pair(o,false);
      eq(p.res,0);eq(p.cds[id],cd,'共鸣不能重置召唤冷却');
      eq(khWlHas(p,id===Z?'zheng':'bi').left,left,'共鸣不能续召或换兽');
      eq(p.wl.beasts.length,3);
      eq(p.cds[P],0);ok(lit(o,P)?.data.wlRush);
      step(o,1.3,true);
    });
    eq(castSk(g,p,id===Z?B:Z,true),'cd','二选一后另一键不能继续追击');
    ok(seq.every(h=>h.id===id),'不计入号令或另一只兽的召唤');
    for(const e of es){
      const want=id===B?'bi,qi':e===es[0]?'zheng,zheng,zheng,zheng,zheng,qi':'';
      eq(seq.filter(h=>h.e===e).map(h=>h.k).join(),want,'追击次序和范围');
    }
    eq(idle.hp,idle.hpMax);ok(!idle.combat,'群攻不拉旁观怪');
    p.target=es[1].id;p.res=0;
    const rush=hits(o,()=>{cast(o,P);eq(p.res,2);eq(p.cds[P],12);ok(!lit(o,P));step(o,.5)});
    eq(rush.map(h=>h.k).sort().join(),'bi,qi,zheng','各兽跟进一次');
    ok(rush.every(h=>h.id===P&&h.e===es[1]),'强化突袭同步转火');
    eq(rush.find(h=>h.k==='qi').d,normal*2,'主兽双倍突袭');
    g.rnd=()=>0;step(o,.6);order(o);pair(o,false); // 距首次触发不足 6 秒
    step(o,3);order(o);pair(o,true);
  }
  { // 万兽之王只保首轮。前一次共鸣刚用掉，仍可首轮必出。
    const o=scene();both(o);o.g.rnd=()=>0;order(o);pair(o,true);
    cast(o,Z);step(o,1.1);o.g.rnd=()=>.99;cast(o,K);cast(o,O);step(o,1.3);pair(o,true);
    cast(o,B);step(o,6.1);ok(khBurstLeft(o.g)>0);order(o);pair(o,false);
  }
  { // 无长契时，先到时的副兽熄灯，另一只在场仍可出手。
    const o=scene(1,6);both(o);step(o,15.5);o.g.rnd=()=>0;order(o);pair(o,true);
    step(o,1.2);ok(!lit(o,Z)&&lit(o,B));eq(castSk(o.g,o.p,Z,true),'cd');
    cast(o,B);pair(o,false);ok(!khWlHas(o.p,'zheng'));
  }
  { // 失败不吞共鸣。强化过期后，正常突袭不能带出追击或回魄。
    const o=scene(),{g,p,es}=o;cast(o,K);cast(o,O);step(o,1.3);
    es[0].x+=700;eq(castSk(g,p,B,true),'range');pair(o,true);
    es[0].x-=700;cast(o,Z);step(o,8.1);ok(!lit(o,P));
    p.res=0;const normal=hits(o,()=>cast(o,P));
    eq(normal.map(h=>h.k).join(),'qi');eq(p.res,0);
  }
  { // 没学突袭也能用副兽，不凭空获得突袭。对战不启用共鸣。
    const o=scene(1,6);o.g.rnd=()=>0;both(o);order(o);pair(o,true);
    cast(o,B);ok(!lit(o,P));ok(!o.p.sk.includes(P));
    const a=scene();a.g.mode='pvp';a.g.rnd=()=>0;both(a);order(a);pair(a,false);
  }
  { // 基础自动保留二选一，手动按键可以接管摄魂弹。死亡、换系后不残留。
    const o=scene(),{g,p}=o;cast(o,K);cast(o,O);step(o,1.3);pair(o,true);
    g.khBasic=true;applyInput(g,p,g.input);
    ok(p.cast?.khBasic&&p.cast.id==='wl_bolt');pair(o,true);
    step(o,1.1);g.input.press.push(p.sk.indexOf(Z));applyInput(g,p,g.input);pair(o,false);
    ok(lit(o,P));kill(g,p,null);ok(!lit(o,P));eq(p.wl.combo.length,0);
    const a=scene();cast(a,K);cast(a,O);step(a,1.3);pair(a,true);
    refreshHero(a.g,charStats(hero(0)));refreshHero(a.g,charStats(hero(1)));pair(a,false);
  }
  { // 两位术士同目标，只有本人使用后续强化。
    const o=scene(),{g,p}=o,m=mkHero(g,charStats(hero()),p.x+20,p.y,false);
    m.target=p.target;
    const mate={g,p:m};
    for(const a of [o,mate]){cast(a,K);cast(a,O);step(a,1.3);pair(a,true)}
    cast(mate,B);pair(mate,false);pair(o,true);ok(lit(mate,P)&&!lit(o,P));
  }
  for(const n of [1,2]){
    const o=scene(n),{g,p,es}=o;both(o);cast(o,K);cast(o,O);step(o,1.3);pair(o,true);
    g.auto=true;
    const ai=()=>khWlAI(g,p,es[0],es,true);
    const seq=hits(o,()=>{ai();step(o,1.3)});
    eq(seq[0]?.id,n===1?Z:B,'自动按周围已交战敌人数量选招');
    ok(lit(o,P));ai();ok(!lit(o,P)&&p.cds[P]>0,'自动接强化突袭');
  }
  for(const [urgent,full,mark] of [[false,true],[true,true],[false,false],[false,true,'快结束'],[false,true,'另一只'],[false,true,'充足']]){
    const o=scene(),{g,p,es}=o;both(o);cast(o,K);cast(o,O);step(o,1.3);pair(o,true);
    g.auto=true;
    const ai=()=>khWlAI(g,p,es[0],es,true);
    ai();step(o,1.3);
    const ready=lit(o,P);ok(ready?.data.wlRush);
    p.res=p.resMax-(full?0:1);
    if(mark){
      p.wl.prey=mark==='另一只'?o.idle.id:es[0].id;
      p.wl.preyT=g.t+(mark==='充足'?3:.3);
    }
    if(urgent)ready.until=g.t+1.8;
    ai();
    if(full&&!urgent&&mark!=='快结束'){
      ok(p.res<p.resMax&&lit(o,P),'满魄且来得及追击时先用号令');
      step(o,1.3);ai();
    }
    if(mark==='快结束')ok(!lit(o,P)&&p.cds[P]>0,'凶威会在下一招前失效，先用突袭');
    else ok(!lit(o,P)&&p.cds[P]>0,urgent?'临期立即追击':full?'号令后补追击':'未满魄不推迟追击');
  }
  console.log('异兽共鸣专项通过，涵盖三兽合击、概率和保底、爆发、二选一、突袭回魄、时限、转火、同队隔离与自动。');
}
vm.runInNewContext(require('./field-fixture.cjs')(raw).replace('/* party05-end */',()=>';('+run.toString()+')();'),{
  assert,console,document:{head:{insertAdjacentHTML(){}},querySelectorAll(){return []},querySelector(){return null}},window:{addEventListener(){}},setInterval(){}
},{filename:file,timeout:60000});
