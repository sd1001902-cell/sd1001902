'use strict';
// node tests/keystone-high-boss-test.cjs [index.html]
// 使用正式刷怪、站位、读条、伤害、重整逻辑，定点推进到各首领，存档保留在 VM 内。
const {readFileSync}=require('node:fs'),{Script}=require('node:vm');
const assert=require('node:assert/strict');
const file=process.argv[2]||require('node:path').resolve(__dirname,'../index.html');
const js=require('./linear-trail.cjs')(file).match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(js,'未找到 05 程序');
function exercise(){
  loadGame();CH=newChar('seal','human','mage','高层机制');CH.lv=LV_CAP;SAVE.chars=[CH];SAVE.cur=0;
  const ps=charStats(CH);
  const put=(p,x,y)=>{p.x=p.px=x;p.y=p.py=y};
  const skill={tusk:'soak',bifang:'los',jiuweihu:'mirror',daxie:'shell',tg_dashe:'trail',tg_longchi:'seal'};
  const untouched=JSON.stringify(MOB);
  function spawn(id,room,lv){
    const g=G=newDungeon(ps,id,45119,{auto:true,ks:{lv,aff:[],trail:[5,10]}});
    const q=g.tw;q.where=room;q.next=groups.findIndex(s=>s[0]===room);
    q.beaten=groups.map((s,i)=>i<q.next);
    if(room===10)g.ks.sup=KS_NEED;
    retryStage(g);
    const e=g.boss;
    check.equal(e.mob,DUNGEON[id].stages[TW_BOSS_STAGE[rooms[room].zone]].boss);
    for(const p of g.party)put(p,e.x+30,e.y+40);
    g.ev.length=0;engage(g,e,g.tank);g.t=e.combatT+2;
    return g
  }
  const events=(g,k)=>g.ev.filter(v=>v.k===k);
  function finish(g){
    const e=g.boss,a=e.twHigh.cast;
    for(const b of g.twins||[e]){check.equal(b.bc.id,'twHigh');b.bc=null}
    g.t=a.end+.01;twHighTick(g,TICK);
    check(!e.twHigh.cast)
  }
  {
    const g=spawn('ruins',3,20);
    twHighTick(g,TICK);check(g.boss.twHigh.cast);
    ksFire(g,25,true);check(!g.ks.fire,'聚星不能同时要求点燃离队');
    finish(g);ksFire(g,TICK,true);check(g.ks.fire,'走位结束应补放点燃')
  }
  for(const lv of [2,12,15,20]){
    const g=spawn('xuangong',10,lv),e=g.boss;
    const cone=e.abil.find(s=>s.a.k==='cone');cone.t=0;
    g.m4.beam={t:3};twHighTick(g,TICK);
    check(cone.t>=4.5&&!e.twHigh?.cast,'挡药期间错开龙首噬和镜裂');
    g.m4.beam=null;cone.t=0;twHighTick(g,TICK);
    check.equal(cone.t,0,'挡药结束不继续推迟龙首噬')
  }
  const fast=new Set();
  for(const id of KS_DG)for(const room of [3,7,10])for(const lv of [14,15,17,18,20]){
    const g=spawn(id,room,lv),e=g.boss,h=e.twHigh,what=id+' '+room+' +'+lv;
    if(e.mob==='yayu'){
      const b=e.m4t.find(s=>s.a.k==='elixir').a,old=MOB.yayu.m4.find(a=>a.k==='elixir');
      check.equal(b.heal,old.heal);
      check(Math.abs(g.ks.dmgK*b.burn-old.burn)<1e-8,what+' 挡药保留基础灼伤，漏挡回血不变')
    }
    const name=skill[e.mob];
    if(name){
      const key=['abil','m4','m5','m6'].find(k=>MOB[e.mob][k]?.some(a=>a.k===name));
      const base=MOB[e.mob][key].find(a=>a.k===name);
      const slot=e[key==='abil'?key:key+'t'].find(s=>s.a.k===name);
      check.equal(slot.t,base.first-(lv>=15?5:0),what+' 首次出招');
      check.equal(slot.a.cd,base.cd*(lv>=15?.65:1),what+' 冷却');
      if(name==='mirror')check(Math.abs(slot.a.pop*(lv>=15?g.ks.dmgK:1)-base.pop)<1e-7,'幻身误击不得额外叠层数');
      fast.add(e.mob)
    }
    if(lv<15){twHighTick(g,TICK);check(!h&&!events(g,'ksHigh').length,what);continue}
    e.bc={id:'busy'};twHighTick(g,TICK);
    check(!h.cast,what+' 不覆盖原读条');e.bc=null;
    twHighTick(g,TICK);const a=h.cast;check(a,what+' 缺少首轮');
    check.equal(a.round,1);check.equal(a.dur,3.2);check.equal(a.key,id);
    g.t=a.end-.2;g.manual=true;check(!twHighMove(g,g.player,[e]),'不抢手操');g.manual=false;
    check(twHighMove(g,g.player,[e]),'自动玩家响应');
    for(const p of g.party){
      const goal=twHighSpot(g,p,a);
      if(goal){check(twFree(g,...plane(p),...plane(goal)),what+' 落点可达');put(p,goal.x,goal.y)}
      check(twHighSafe(p,a),what+' 预警与判定一致');
    }
    twHighTick(g,TICK);check(!events(g,'ksHighResult').length,what+' 不提前结算');
    finish(g);
    check.equal(events(g,'ksHighResult').length,1,what+' 双禽不得重复结算');
    check(events(g,'ksHighResult')[0].ok,what+' 化解');
    if(!g.twins)check(e.vulnT===5&&e.vulnK===1.12,what+' 易伤');
    g.t+=9;e.hp=e.hpMax*.5;twHighTick(g,TICK);
    const again=(lv>=20&&e.mob!=='tg_dashe')||(lv>=18&&room===10);
    check.equal(!!h.cast,again,what+' 追加走位轮次');
    if(again){
      check.equal(h.cast.dur,2.8);check.equal(h.cast.round,2);
      if(id==='xiong')check.equal(h.cast.points.length,3);
      e.vulnK=1.6;e.vulnT=6;
      for(const p of g.party){const pos=twHighSpot(g,p,h.cast);if(pos)put(p,pos.x,pos.y)}
      finish(g);check.equal(e.vulnK,1.6,'保留原易伤');
      g.t+=9;twHighTick(g,TICK);check(!h.cast,'同一首领不能反复释放');
    }
    retryStage(g);check.equal(g.boss.twHigh.round,0);check(!g.boss.twHigh.cast,what+' 重整');
  }
  for(const id of KS_DG)for(const room of [3,7]){
    const g=spawn(id,room,20),e=g.boss;
    twHighTick(g,TICK);finish(g);
    e.hp=.5*e.hpMax;g.t+=6;
    twHighTick(g,TICK);check(!e.twHigh.cast,'前一轮结束不足八秒不能再起手');
    g.ks.fire={u:g.player.id};g.t+=3;
    twHighTick(g,TICK);check(!e.twHigh.cast,'躲火期间不能追加走位');
    g.ks.fire=null;e.hp=.30*e.hpMax;
    twHighTick(g,TICK);check(!e.twHigh.cast,'进入斩杀阶段不补放前两场追加走位');
  }
  check.equal(fast.size,6);
  check.equal(JSON.stringify(MOB),untouched,'冷却不得写回公共模板');
  console.log('五图三位首领 × 14/15/17/18/20 层，原技能、手操和重整通过');

  for(const [lv,first] of [[15,.33],[17,.33],[18,.39],[19,.45],[20,.51]]){
    const g=spawn('liubo',10,lv),e=g.boss,u=g.player;
    put(u,e.x+300,e.y);
    for(let i=0;i<(lv>=18?2:1);i++){
      u.hp=u.hpMax;
      twHighTick(g,TICK);finish(g);
      check(Math.abs(u.hpMax-u.hp-Math.round((first+.10*i)*u.hpMax))<=1,'走位失误实际损血 '+lv+' 层第 '+(i+1)+'轮');
      check(g.party.every(p=>p===u||p.hp===p.hpMax),'只惩罚圈外队员');
      e.hp=e.hpMax*.5;g.t+=9;
    }
  }
  for(const lv of [15,20]){
    const g=spawn('liubo',10,lv),e=g.boss,u=g.player;
    const skill=k=>e.def.m5.find(a=>a.k===k);
    put(u,e.x+300,e.y);
    twHighTick(g,TICK);finish(g);
    check(!events(g,'ksHighResult')[0].ok&&u.hp<u.hpMax&&u.hp>=u.hpMax*(lv===20?.49:.67)-1,'回潮失误只罚圈外');
    check(g.party.every(p=>p===u||p.hp===p.hpMax));
    e.hp=e.hpMax*.5;g.t+=9;
    check(m5Fire(g,e,skill('mark')));
    twHighTick(g,TICK);check(!e.twHigh.cast,'回潮不能压潮印');
    check(!m5Fire(g,e,skill('tail')),'潮印不能压摆尾');
    g.m5.mark=null;
    check(m5Fire(g,e,skill('tide')));e.bc=null;
    twHighTick(g,TICK);check(!e.twHigh.cast,'回潮不能压涨潮');
    g.m5.tide=null;
    e.face=0;check(m5Fire(g,e,skill('tail')));
    check(!m5Fire(g,e,skill('mark')),'摆尾不能压潮印');
    const z=g.zones.find(z=>z.twTail);check(z);
    put(u,e.x-100,e.y);u.hp=u.hpMax;addBuff(u,'scar',60,{n:99,at:0});
    z.t=TICK;mech5Tick(g,TICK);
    check(!g.zones.includes(z)&&events(g,'boom').length===1,'原摆尾只能爆一次');
    check(u.hp<u.hpMax&&u.hp>=u.hpMax*(lv===20?.30:.42)-1,'摆尾单次伤害上限');
    check(g.party.every(p=>p===u||p.hp===p.hpMax),'扇形外不受伤');
    const r=spawn('liubo',3,lv),b=r.boss,p=r.player,a=b.def.m5.find(o=>o.k==='ring');
    r.m5.ring={e:b.id,x:b.x,y:b.y,waves:[{at:0,R:-1,hit:{},n:0,g:PI}],t:0,a,hits:0};
    put(p,b.x+b.r*.6+a.spd*TICK,b.y);addBuff(p,'scar',60,{n:99,at:0});
    m5Ring(r,TICK);
    check(events(r,'m5ringHit').some(e=>e.t===p.id));
    check(p.hp<p.hpMax&&p.hp>=p.hpMax*(lv===20?.30:.42)-1,'雷环单次伤害上限');
  }
  {
    const g=spawn('tiangui',3,20),e=g.boss,u=g.player;
    const still=e.m6t.find(ab=>ab.a.k==='still');
    g.ks.fire={u:u.id};check(!m6Fire(g,e,still),'点燃期间不得要求站定');
    g.ks.fire=null;check(m6Fire(g,e,still));ksFire(g,25,true);
    check(!g.ks.fire,'伏听期间不得要求离队');
    g.m6.still=null;ksFire(g,TICK,true);check(g.ks.fire,'伏听结束应补放点燃');
    g.ks.fire=null;e.bc=null;
    const hit={};put(u,e.x+75,e.y);
    for(let j=0;j<2;j++){
      const z=addZone(g,{kind:'line',x:e.x+50*j,y:e.y,a:0,len:100,w:45,t:TICK,dmg:1000000,s:e.id,m6tr:1});
      z.twTrailHits=hit
    }
    twHighTrail(g,TICK);
    check(!g.zones.some(z=>z.m6tr));
    check.equal(events(g,'m6trailHit').filter(v=>v.t===u.id).length,1);
    check(u.hp<u.hpMax&&u.hp>=u.hpMax*.3-1,'循迹接缝只结算一次');
    console.log('天柜伏听与点燃互斥，循迹一次冲锋命中接缝只扣一次血');
  }
  console.log('流波回潮与潮印、涨潮互斥，摆尾与潮印互斥，摆尾和雷环伤害上限通过');
}
const disk=new Map(),localStorage={getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)};
const env={check:assert,console,localStorage,performance:{now:()=>0},window:{addEventListener(){}},
  setInterval(){},document:{hidden:true,querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}};
new Script(js.replace('/* party05-end */',()=>'('+exercise.toString()+')();'),{filename:file}).runInNewContext(env,{timeout:30000});
