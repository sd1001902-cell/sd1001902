'use strict';
// node tests/skills-test.cjs [index.html]。仅对可信本地构建执行。使用原技能表、天赋规则和战斗时钟。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const file=process.argv[2]||'index.html';
const raw=fs.readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw,'找不到 05 版程序');
const math=Object.create(Math);
let seed=151;
math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const env={Math:math,Date:class extends Date{static now(){return 1788015100000}},
  document:{head:{insertAdjacentHTML(){}},querySelectorAll(){return []}},
  window:{addEventListener(){}},setInterval(){},ok:assert.ok,eq:assert.equal};

function run(){
  const counts={skills:0,builds:0,directions:0,interrupted:0,invalid:0,boosts:0,raid:0};
  const seen=new Set(),errors=[];
  function test(label,body){
    try{body()}catch(err){errors.push(label+' · '+err.message)}
  }
  // 固定敌我站位，无队友代打。读条、天赋、投射物和命中都由游戏自身处理。
  mobAI=botAI=()=>{};
  SAVE={chars:[],set:{khBasic:0},cur:0};
  function build(cls,tree){
    const ch=newChar('seal','human',cls,'试炼');
    ch.lv=LV_CAP;lvLearn(ch);
    if(tree>=0){
      for(const t of Object.values(TAL))if(t.cls===cls&&t.tree===tree){
        while(talCan(ch,t.id))ok(talAdd(ch,t.id))
      }
      ok(khMainSet(ch,tree));eq(khSpec(ch).ti,tree)
    }
    return ch
  }
  function scene(cls,tree,id){
    CH=build(cls,tree);
    const sk=SK[id],path=KH_PATHS[cls][tree];
    const key=id==='w_execute'?'w_rend':id;
    if(!sk.buff&&!CH.bar.includes(key))CH.bar[0]=key;
    if(path&&!CH.bar.includes(path.id))CH.bar[1]=path.id;
    const g=G=newDungeon(charStats(CH),'ruins',991,{}),u=g.player;
    g.bar=CH.bar;g.khBasic=false;g.manual=true;
    const enemies=g.units.filter(e=>e.team===1),[enemy,other]=enemies;
    const ally=g.party.find(a=>a!==u);
    u.x=enemy.x;u.y=enemy.y+150;u.res=u.resMax;u.cp=5;
    u.target=enemy.id;u.ftarget=ally.id;
    for(const a of g.party){a.hp=a.hpMax*.37;a.autoT=90;a.x=u.x;a.y=u.y}
    for(const e of enemies){e.hp=e.hpMax=1e7;e.combat=true;e.stun=90}
    if(id==='w_execute')enemy.hp=enemy.hpMax*.29;
    if(id==='wl_plague')addBuff(enemy,'wl_rot',18,{by:u.id,dur:18,acc:0,g:0,cnt:0});
    if(id==='p_purify')addBuff(ally,'dot',12,{pct:.01,acc:0});
    if(id===INTR_SK[cls]){
      enemy.bc={intr:true,n:'敌读条',t:0,dur:99};
      g.intr={eid:enemy.id,done:0}
    }
    const target=sk.tg==='ally'?ally:enemy;
    function place(angle){
      const len=sk.range==='melee'?44:Math.min(256,sk.range||110);
      target.x=u.x+len*Math.cos(angle);target.y=u.y+len*Math.sin(angle);
      other.x=enemy.x+43;other.y=enemy.y+6
    }
    place(0);
    g.ev.length=0;
    const events=k=>g.ev.filter(e=>e.k===k&&e.u===u.id);
    const begin=()=>eq(castSk(g,u,key,true),'ok','技能未发动');
    const step=()=>{g.t+=TICK;g.tick++;unitUpdate(g,u,TICK)};
    function finish(){
      for(let n=0;u.cast&&n<250;n++)step();
      ok(!u.cast,'读条超时')
    }
    return {g,u,enemy,other,ally,target,sk,place,begin,finish,step,events}
  }

  function direction(cls,tree,id,a){
    const s=scene(cls,tree,id),{g,u,enemy,other,ally,target,sk,events}=s;
    const aimed=sk.tg==='ally'||sk.tg==='enemy';
    s.place(a);u.face=a+1.9;
    s.begin();
    if(aimed)ok(Math.abs(angDiff(datan2(target.y-u.y,target.x-u.x),u.face))<.075,'初始朝向错误');
    const cast=!!u.cast;
    if(cast){
      eq(events('cast').length,1);eq(events('sk').length,0);
      eq(g.proj.length,0,'未完成读条就发射');
      u.target=other.id;u.ftarget=g.party.find(e=>e!==u&&e!==ally).id;
      if(aimed)s.place(a+Math.PI);
      s.finish()
    }
    const fired=events(sk.burst?'khBurst':'sk');
    eq(fired.length,1,'技能结算次数');eq(fired[0].id,id);
    if(aimed)eq(fired[0].t,target.id,'结算时丢失原目标');
    if(id===INTR_SK[cls]){
      ok(g.intr?.done&&!enemy.bc,'未打断敌人');
      eq(g.ev.filter(e=>e.k==='intr').length,1,'打断次数')
    }
    if(id==='w_charge')eq(u.dash?.tid,enemy.id);
    if(id==='h_bite')eq(u.pet?.tid,enemy.id);
    if(id==='h_trap')eq(g.traps.length,1);
    const shots=g.proj.filter(p=>p.s===u.id);
    for(const z of [...shots,...g.fz,...g.traps,...(u.t2z||[])]){
      ok(Number.isFinite(z.x)&&Number.isFinite(z.y),'技能落点无效')
    }
    for(const pr of shots){
      if(pr.k==='meteor')ok(dist(pr,target)<1,'陨石落点偏移');
      else{
        ok(dist(pr,u)<1,'发射起点偏移');
        if(id!=='h_quick')eq(pr.tid,target.id,'弹道目标错误')
      }
    }
    for(const z of g.fz){
      if(z.k==='ground')ok(dist(z,u)<1);
      if(z.k==='rain'||(z.k==='cloud'&&!z.follow))ok(dist(z,target)<1)
    }
    if(a===0){
      for(let n=0;n<65;n++)tickG(g);
      eq(events(sk.burst?'khBurst':'sk').length,1,'命中后重复释放');
      ok(Number.isFinite(u.dmg)&&Number.isFinite(u.res));
      for(const pr of shots)if(pr.k!=='meteor')ok(g.ev.some(e=>e.k==='hit'&&e.t===pr.tid),'弹道未抵达');
      if(shots.some(pr=>pr.k==='meteor'))ok(g.ev.some(e=>e.k==='boom'),'陨石未落地')
    }
    counts.directions++;
    return cast
  }
  function interrupt(cls,tree,id){
    const s=scene(cls,tree,id);
    s.begin();s.u.mx=1;s.step();
    ok(!s.u.cast&&!s.events('sk').length&&!s.g.proj.length,'移动未中断');
    eq(s.events('cancel').length,1);counts.interrupted++
  }
  function invalid(cls,tree,id,why){
    const s=scene(cls,tree,id),{g,u,target,events}=s;
    s.begin();ok(u.cast);
    const before=u.res;
    if(why==='gone')delete g.byId[target.id];
    else if(why==='dead')target.alive=false;
    else if(why==='reset'){target.combat=false;target.reset=true}
    else if(why==='sunk')target.def=MOB.xg_sunk;
    else target[why]=1;
    s.finish();
    eq(events('cancel').length,1,'没有取消读条');eq(events('sk').length,0,'错误释放');
    eq(u.res,before,'目标失效仍消耗资源');ok(!u.cds[id]&&!u.act&&!g.proj.length,'目标失效后遗留冷却、动作或弹道');
    counts.invalid++
  }
  for(const cls of CLS_ALL)for(const tree of [-1,...TREE[cls].keys()]){
    const ch=build(cls,tree);
    const passive=CLS[cls].buff;
    test(cls+'/'+tree+' 被动续期',()=>{
      const {g,u}=scene(cls,tree,passive);
      ok(!u.sk.includes(passive));
      eq(castSk(g,u,passive),'unknown');
      khBurstTick(g,true);eq(g.pb[passive],PB_DUR);seen.add(passive);
      g.pb[passive]=1;khBurstTick(g,true);eq(g.pb[passive],PB_DUR)
    });
    const skills=new Set([...knownSkills(ch),khBurstId(ch)]);
    if(cls==='warrior'&&tree>0)skills.add('w_execute');
    for(const id of skills){
      const label=cls+'/'+tree+'/'+id;seen.add(id);
      if(SK[id].chan)continue;      // 抽魂是持续引导，没有读完的一刻，在 warlock-test 里单独测
      let cast=false;
      for(const a of [0,Math.PI/2,Math.PI,-Math.PI/2])test(label+' @'+a,()=>{
        if(direction(cls,tree,id,a))cast=true
      });
      if(cast){
        test(label+' 移动取消',()=>interrupt(cls,tree,id));
        const states=SK[id].tg==='enemy'?['gone','dead','reset','fly','down','m7down','sunk']:SK[id].tg==='ally'?['gone','dead']:[];
        for(const state of states)test(label+' '+state,()=>invalid(cls,tree,id,state))
      }
      counts.builds++
    }
    // 每个主修预置一次可消费机会，检查实际按键只触发一次。允许技能命中另行生成新机会。
    if(tree>=0&&cls!=='warlock')test(cls+'/'+tree+' 主修强化',()=>{
      const id=KH_PATHS[cls][tree].id,s=scene(cls,tree,id);
      const offer=khOffer(s.g,s.u,{id,reset:true});ok(offer);
      s.begin();s.finish();eq(s.events('sk').length,1);eq(s.g.ev.filter(e=>e.k==='khProcUse').length,1);
      ok(khReady(s.g,id)!==offer,'已消耗的强化仍可重复使用');counts.boosts++
    })
  }
  // 未交战不是失效条件。首发能够合法开怪，封场后则不能再向场外发射。
  for(const blocked of [false,true])test('团本开怪 '+blocked,()=>{
    CH=build('mage',-1);CH.bar[0]='m_bolt';
    const g=G=newDungeon(charStats(CH),'youdu',82,{from:0,done:[]}),p=g.player,b=g.bossU[0];
    p.x=b.x;p.y=b.y+120;p.target=b.id;g.r3.pullT=b.id;g.khBasic=false;
    ok(raidCanPull(g,b,p));eq(castSk(g,p,'m_bolt',true),'ok');
    if(blocked)g.seal={b:b.id+1};
    p.cast.t=p.cast.dur;finishCast(g,p);
    eq(g.proj.length,blocked?0:1);counts.raid++
  });
  // 读条途中把资源花在别的技能上，读满时不够：不出手、不进冷却，要报一声不够。电脑代按的、基础自动的不吭声。
  for(const [cls,tree,id] of [['hunter',0,'h_aim'],['paladin',1,'pl_light'],['mage',0,'m_bolt']])
    for(const who of ['手按','全自动','基础自动'])test(id+' 读满不够 '+who,()=>{
      const {g,u,finish,events}=scene(cls,tree,id),hand=who==='手按';
      g.auto=who==='全自动';eq(castSk(g,u,id,hand),'ok');
      if(who==='基础自动')u.cast.khBasic=true;
      ok(u.cast&&u.cast.cost>0);u.res=0;u.resRegen=0;
      if(who==='基础自动')finishCast(g,u);else finish();
      eq(events('sk').length,0);eq(g.proj.length,0);ok(!(u.cds[id]>0));
      const fail=g.ev.filter(e=>e.k==='fail');
      eq(fail.length,hand?1:0,'提示次数');if(hand){eq(fail[0].why,'res');eq(fail[0].id,id)}
      counts.short=(counts.short||0)+1
    });
  // 给玩家看的名字和说明不和别的游戏的技能撞名。斩杀、撕裂、重伤、猝死、神圣风暴是玩家点名要的，不在此列。
  test('技能名不撞',()=>{
    const text=JSON.stringify([Object.values(SK).map(s=>[s.n,s.d]),Object.values(TAL).map(t=>[t.n,t.d]),Object.values(KH_PATHS).flat().map(p=>[p.name,p.steps]),
      Object.values(ITEM).map(i=>[i.n,i.effect,i.legendText]),KH_ORANGE_UP]);
    for(const n of ['寒冰指','嗜血','复仇','盾牌猛击','毁灭打击','乘胜追击','最终审判','灵魂收割','野性呼唤'])ok(!text.includes(n),'又出现了旧名 '+n);
    ok(!Object.values(SK).some(s=>s.n==='点燃'));
  });
  counts.skills=seen.size;
  for(const id in SK)ok(SK[id].hidden||seen.has(id),'未覆盖 '+id);
  return {counts,errors}
}
vm.runInNewContext(raw.replace('/* party05-end */',()=> 'globalThis.runSkills='+run.toString()+';'),env,{filename:file,timeout:30000});
const {counts,errors}=vm.runInNewContext('runSkills()',env,{timeout:30000});
console.log(file,counts,'failed',errors.length);
for(const error of errors.slice(0,12))console.error(error);
if(errors.length)process.exitCode=1;
