'use strict';
// 用临时角色从发布页启动真实团本。只跳过两次检查点之间的战斗，不改变首领配置。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const raw=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw);
function run(){
  const ch=newChar('seal','human','mage','试钟');
  ch.lv=40;
  const ps=charStats(ch);
  const count=(g,k)=>g.ev.filter(e=>e.k===k).length;
  const raids=['youdu','tianqing','night'];
  const limits=KH_HEROIC.enrage;
  // 这些时限独立于线上表，避免一次整体放宽仍通过计时器测试。
  for(const [id,seconds] of Object.entries({tq_chiyou:230,nt_rider:172,nt_king:173,nt_dragon:235})){
    assert.equal(limits[id],seconds,id+' 狂暴时限');
  }
  assert.equal(KH_HEROIC.grace,8);
  assert.deepEqual(Object.keys(limits).sort(),raids.flatMap(raidBosses).sort());
  function scene(dg,id,heroic=true){
    const done=raidBosses(dg).slice(0,raidBosses(dg).indexOf(id));
    const g=newDungeon(ps,dg,45119,{heroic,from:0,done});
    if(g.dg.m7 && !g.m7)m7Init(g);
    for(const u of g.units)if(u.team===1 && u.pk)u.alive=false;
    g.t=73.4;
    assert(!g.khDuty);
    const b=g.bossU.find(u=>u.mob===id);
    pull(g,b);
    return {g,b};
  }
  function pull(g,b){
    g.party.forEach((p,i)=>{
      p.x=p.px=b.x+(i-5)*16;p.y=p.py=b.y+100+i*4;
    });
    g.player.target=b.id;
    engage(g,b,g.player);
    raidMapTick(g,TICK);
    assert.equal(g.seal?.b,b.id,b.mob);
  }
  function at(g,b,offset){
    g.t=b.combatT+limits[b.mob]+offset;
    khHeroRageTick(g);
  }
  let checks=0;
  for(const dg of raids)for(const id of raidBosses(dg)){
    const normal=scene(dg,id,false);
    assert(!normal.g.khDuty.rage);
    const {g,b}=scene(dg,id);
    if(id==='tq_chiyou')for(const h of [false,true]){
      const fight=scene(dg,id,h),fog=fight.b.def.m7.find(a=>a.k==='fog');
      assert(m7Fire(fight.g,fight.b,fog));
      assert.equal(fight.g.m7.fog.r,140,'指南车实际安全半径');
    }
    const d=g.khDuty.rage,initial=b.dmgK;
    assert(d && d.start===b.combatT && d.limit===limits[id],id);
    assert(d.limit>30 && d.limit<=normal.b.def.enrage,id);
    assert.equal(MOB[id].enrage,normal.b.def.enrage);
    for(const t of [-30-TICK,-30,-30+TICK,-10,-10+TICK,-TICK])at(g,b,t);
    assert.deepEqual(g.ev.filter(e=>e.k==='khRageWarn').map(e=>e.left),[30,10]);
    assert(!b.enr && !d.active);
    assert.equal(b.dmgK,initial);
    at(g,b,0);
    assert(b.enr && d.active);
    at(g,b,TICK);
    at(g,b,8-TICK);
    assert.equal(count(g,'enrage'),1);
    assert.equal(b.dmgK,initial*2.5);
    assert.equal(g.state,'play');
    // 最后一拍优先判定时限。吞坦、护盾、免疫都不能拖延，不能重复结算。
    g.tank.swal=12;g.player.shield=1e9;
    addBuff(g.player,'immune',12);
    tickG(g);tickG(g);
    assert.equal(g.state,'wipe',id);
    assert(g.party.every(p=>!p.alive) && b.alive && d.expired && !g.khRetreat);
    assert.equal(count(g,'khHeroTimeout'),1);
    assert.equal(count(g,'wipe'),1);
    assert.equal(count(g,'clear'),0);
    khRecordsTick(g,ch);khRecordsTick(g,ch);
    const rec=ch.khHeroBook[id];
    assert(rec.wipes===1 && rec.tries===1 && !rec.wins && !rec.retreats);
    assert(rec.last.rows.some(row=>row[1].includes('全团覆灭')));
    assert(!ch.khBook?.[id] && !ch.dg[id]);
    retryStage(g);
    assert(!g.khDuty && !g.seal && !b.enr && b.dmgK===initial);
    pull(g,b);
    assert(!g.khDuty.rage.active && g.khDuty.rage.start>d.start+d.limit);
    assert.equal(g.khDuty.rage.limit,d.limit);
    checks++;
  }
  assert.equal(checks,24);
  // 普通首领保留自身狂暴秒数，不提前触发英雄倒计时。
  {
    const {g,b}=scene('youdu','t_fei',false);
    for(const t of [limits[b.mob],b.def.enrage-TICK,b.def.enrage]){
      g.t=b.combatT+t;
      mobAI(g,b,TICK);
      assert.equal(!!b.enr,t===b.def.enrage);
    }
    assert.equal(count(g,'enrage'),1);
    assert.equal(count(g,'khRageWarn'),0);
  }
  // 允许在硬截止前最后一拍击杀。时间到时不能再伤害队伍或重发掉落。
  {
    const {g,b}=scene('youdu','t_fei');
    at(g,b,0);
    at(g,b,8-TICK);
    dealDmg(g,g.player,b,b.hpMax*10,{raw:1});
    assert(!b.alive);
    tickG(g);tickG(g);
    assert.equal(count(g,'clear'),1);
    assert.equal(count(g,'wipe'),0);
    assert(!g.khDuty && !g.seal);
  }
  // 沉祝先入水，屏幕切换至另一个目标，仍共用主身时间。
  {
    const {g,b}=scene('tianqing','tq_chen');
    kill(g,b,g.player);
    assert(b.m7down && g.boss!==b);
    const others=m7Council(g,b).filter(m7Live),powers=others.map(u=>u.dmgK);
    assert.equal(others.length,2);
    at(g,b,0);at(g,b,1);
    assert.deepEqual(others.map(u=>u.dmgK),powers.map(v=>v*2.5));
    assert.equal(count(g,'enrage'),1);
    at(g,b,8);
    assert.equal(g.state,'wipe');
  }
  {
    const {g,b}=scene('tianqing','tq_ge');
    g.m7.duel={s:b.id,dk0:b.dmgK};
    b.dmgK*=.5;
    at(g,b,0);at(g,b,1);
    assert.equal(g.m7.duel.dk0,2.5);
    assert.equal(b.dmgK,1.25);
  }
  {
    const {g,b}=scene('night','nt_dragon');
    ntStart(g,b);
    const d=g.khDuty.rage,n=g.night;
    ntAdvance(g,b,n,3);
    at(g,b,0);
    n.count=n.lights=4;
    ntAdvance(g,b,n,4);
    assert.equal(g.khDuty.rage,d);
    assert(d.active && n.perfect);
    at(g,b,8);
    assert.equal(g.state,'wipe');
  }
  // 幽都两种难度下玩家换装、换人都不联动。
  for(const heroic of [false,true]){
    const {g}=scene('youdu','t_fei',heroic);
    const bot=g.party.find(u=>u!==g.player);
    function scale(il){
      refreshHero(g,{...ps,gear:{...ps.gear,il}});
      return [bot.pow,bot.hpMax];
    }
    const low=scale(42),high=scale(52);
    assert.deepEqual(scale(52),high);
    assert.deepEqual(scale(42),low);
    assert.deepEqual(high,low);
    // 系统组队和集合石都会复用位置。换人后保留新队员基准，旧加成不继承。
    const replacement=raidSheet(bot.cls,40,'seal',1);
    const swap=()=>{
      crewSet(g,bot,replacement);
      return [bot.pow,bot.hpMax];
    };
    const replaced=swap();
    assert.deepEqual(swap(),replaced);
    assert.deepEqual(scale(42),replaced);
    assert.deepEqual(scale(52),replaced);
  }
  return checks;
}
const env={assert,window:{addEventListener(){}},setInterval(){},
  document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}};
vm.runInNewContext(raw.replace('/* party05-end */',()=> 'globalThis.result=('+run+')()'),env,{timeout:15000});
console.log('通过 · '+env.result+' 名英雄首领狂暴、抢杀、团灭重整、三祝换身、决斗、龙心与队友独立装备');
