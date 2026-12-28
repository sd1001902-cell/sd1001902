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
  // 两个本各三位整场输出考核，王庭两位加龙心阶段。不设置时限的战斗也走过原狂暴点。
  const want=['t_tuo','t_hundun','t_taotie','tq_chen','tq_zhurong','tq_chiyou','nt_count','nt_rider'];
  assert.equal(KH_HEROIC.grace,8);
  assert.deepEqual(Object.keys(limits).sort(),want.sort());
  for(const t of Object.values(limits))assert(Number.isInteger(t)&&t>=225&&t<=370);
  for(const id of raids)assert.equal(raidBosses(id).filter(m=>limits[m]||m==='nt_dragon').length,3);
  function scene(dg,id,heroic=true,crown){
    const done=raidBosses(dg).slice(0,raidBosses(dg).indexOf(id));
    const g=newDungeon(ps,dg,45119,{heroic,from:0,done,crown});
    if(g.dg.m7 && !g.m7)m7Init(g);
    for(const u of g.units)if(u.team===1 && u.pk)u.alive=false;
    g.t=73.4;
    assert(!g.khDuty);
    const b=g.bossU.find(u=>u.mob===id);
    pull(g,b);
    return {g,b};
  }
  function pull(g,b){
    const king=b.mob==='nt_king',dragon=b.mob==='nt_dragon';
    if(g.crown&&(king||dragon)){
      const intro=king?g.crownKing:g.crownClimb,start=g.t;
      const seconds=king?(intro.phase==='ready'?0:3.6):5.8;
      ntMoveParty(g,g.map.regions[3],[b.arena.x,b.arena.y+125]);
      ntDistrictTick(g,0,true);
      assert.equal(raidPullTarget(g)?.id,b.id);
      g.input.pull=1;g.input.ntPullId=b.id;
      for(let i=0;i<Math.ceil(6/TICK)&&!g.seal;i++){
        tickG(g);
        if(intro.phase!=='ready')assert(!g.khDuty&&!b.combat&&!g.seal,'入场动作未结束就开始计时');
      }
      assert.equal(intro.phase,'ready');
      assert.equal(g.seal?.b,b.id,b.mob);
      tickG(g);
      assert(Math.abs(b.combatT-start-seconds)<=TICK+1e-6,b.mob+' 开战时间');
      return;
    }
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
    // 通用的 8 秒宽限仍适用于旧版黑龙。正式服攀城后的硬截止在下面单独验证。
    const crown=id==='nt_dragon'?false:undefined;
    const normal=scene(dg,id,false,crown);
    assert(!normal.g.khDuty.rage);
    const {g,b}=scene(dg,id,true,crown);
    if(id==='tq_chiyou')for(const h of [false,true]){
      const fight=scene(dg,id,h),fog=fight.b.def.m7.find(a=>a.k==='fog');
      if(typeof KH_PLANS!=='undefined'&&KH_PLANS[id]){
        const {g,b}=fight,s=g.bp;
        s.cd=0;s.plan.tick(g,b,s,TICK);
        const f=s.fog;
        assert(f&&f.by===g.player);
        const near=g.party.find(p=>p!==g.player),far=g.party.find(p=>p!==near&&p!==g.player);
        for(const p of [near,far]){p.x=f.x+(p===near?140:141);p.y=f.y;p.hp=p.hpMax;p.shield=0}
        g.player.x=f.x;g.player.y=f.y;f.pulse=0;
        s.plan.tick(g,b,s,TICK);
        assert.equal(near.hp,near.hpMax,'140 码应安全');
        assert(far.hp<far.hpMax,'141 码已在雾中');
      }else{
        assert(m7Fire(fight.g,fight.b,fog));
        assert.equal(fight.g.m7.fog.r,140,'指南车实际安全半径');
      }
    }
    const d=g.khDuty.rage,initial=b.dmgK;
    if(!limits[id]){
      assert(!d,id+' 不应有全场计时器');
      g.t=b.combatT+680;
      khHeroRageTick(g);
      mobAI(g,b,TICK);
      assert(!b.enr&&!count(g,'enrage')&&!count(g,'khHeroTimeout'),id);
      checks++;continue;
    }
    assert(d && d.start===b.combatT && d.limit===limits[id],id);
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
  // 折翼后无输出也不会停机制。黑焰和龙爪继续找活着的队员，避开当前坦。
  for(const heroic of [false,true]){
    const {g,b}=scene('night','nt_dragon',heroic),n=g.night;
    n.breach={};n.stage=2;
    b.target=g.tanks[0].id;
    for(const p of g.party)if(roleOf(p)==='dps'){p.alive=false;p.hp=0}
    ntDawnBrand(g,b,n);
    assert.equal(new Set(n.drake.fires.map(x=>x.by)).size,2);
    for(const f of n.drake.fires)assert(g.byId[f.by].alive&&f.by!==b.target);
    ntDawnClutch(g,b,n);
    assert(g.byId[n.drake.grip.by].alive&&n.drake.grip.by!==b.target);
  }
  // 交接到位才缓解原坦减疗。站错与缺坦都不能获得同等收益。
  {
    const {g,b}=scene('night','nt_count',true),[u,off]=g.tanks;
    if(!g.night)ntStart(g,b);
    const s=g.night.court;
    assert(s.clock);
    s.trial={u,off,mode:'swap',at:g.t};
    b.target=u.id;assert.equal(ntCourtHeal(g,b,u,100),27);
    b.target=off.id;assert.equal(ntCourtHeal(g,b,u,100),45);
    off.alive=false;assert.equal(ntCourtHeal(g,b,u,100),27);
    g.t+=2;assert.equal(ntCourtHeal(g,b,u,100),100);
  }
  // 正式入口的黑龙在普通难度仍按原来 270 秒灭团，英雄只校验阶段时间。
  for(const heroic of [false,true]){
    const {g,b}=scene('night','nt_dragon',heroic);
    assert(g.crown&&g.night?.drake&&!g.khDuty.rage);
    const started=b.combatT;
    g.t=started+270-2*TICK;g.khDuty.last=g.t;
    tickG(g);assert.equal(g.state,'play');
    assert(!b.enr&&g.party.every(p=>p.alive));
    g.player.shield=1e9;addBuff(g.player,'immune',12);
    tickG(g);
    assert.equal(count(g,'khRageWarn'),0);
    if(heroic){
      assert.equal(g.state,'play');assert(!khDragonDeadline(g,b));
      const n=g.night;n.pillars=null;n.stage=4;n.final=g.t-23;
      ntDawnTick(g,b,n,TICK);
      assert.equal(g.state,'wipe');assert(g.night.reason.includes('龙心'));
    }else{
      assert.equal(g.state,'wipe');
      assert.equal(g.night.reason,'永夜降临 · 黑龙狂暴');
      assert.equal(khEnrageNote(g,false,b),'全团立即倒下');
      const icons=[];
      stCollectFoe(g,{...b,enr:1},x=>icons.push(x));
      assert.equal(icons.find(x=>x.k==='enr').d,'黑龙狂暴，全团立即倒下');
    }
    assert(g.party.every(p=>!p.alive)&&b.alive&&!g.khRetreat);
    tickG(g);
    assert.equal(count(g,'wipe'),1);assert.equal(count(g,'clear'),0);assert.equal(count(g,'khHeroTimeout'),0);
    retryStage(g);assert(!g.khDuty&&!g.seal&&!b.enr);
    assert.equal(g.crownClimb.phase,'waiting');
    pull(g,b);assert(b.combatT>started+270);assert(!g.khDuty.rage);
  }
  // 普通首领保留自身狂暴秒数，不提前触发英雄倒计时。
  {
    const {g,b}=scene('youdu','t_fei',false);
    for(const t of [1,b.def.enrage-TICK,b.def.enrage]){
      g.t=b.combatT+t;
      mobAI(g,b,TICK);
      assert.equal(!!b.enr,t===b.def.enrage);
    }
    assert.equal(count(g,'enrage'),1);
    assert.equal(count(g,'khRageWarn'),0);
  }
  // 普通难度狂暴以后怎么灭团，状态图标和屏幕中间的大字都写明，写的数和规则一致
  {
    const {g,b}=scene('night','nt_gargoyle',false),shown=[];
    const icon=G=>{const L=[];stCollectFoe(G,{...b,enr:1},x=>L.push(x));return L.find(x=>x.k==='enr').d};
    b.enr=1;ntStart(g,b);
    g.t=b.combatT+b.def.enrage+8;ntTick(g,TICK);assert.equal(g.state,'play');
    g.t+=TICK;ntTick(g,TICK);assert.equal(g.state,'wipe','普通王庭狂暴 8 秒后全团倒下');
    const sky=scene('tianqing','tq_xiqu',false),u=sky.g.player;
    sky.b.enr=1;sky.b.m7t=[];for(const p of sky.g.party){p.hp=p.hpMax;p.shield=0}
    for(let t=0;t<1.5+TICK;t+=TICK)mech7Tick(sky.g,TICK);
    // 三成是账面数，跟着这个首领自己的机制倍率走。
    const rageHit=.3*khRaidBalance('tq_xiqu',false)[2];
    assert(Math.abs(u.hp/u.hpMax-(1-rageHit))<.05,'普通天倾墟每 1.5 秒全团掉三成血 '+u.hp/u.hpMax);
    const real=banner;banner=s=>shown.push(s);
    for(const [id,words] of [['night',['8 秒','全团倒下']],['tianqing',['每 1.5 秒','三成血','半分钟后全团倒下']],['youdu',['每两秒','递增']]]){
      const G2={dgId:id,heroic:false,byId:{},ev:[{k:'enrage',u:b.id}],party:g.party,player:g.player,units:[],zones:[]};
      const note=khEnrageNote(G2);assert(words.every(w=>note.includes(w)),id+' '+note);
      assert(icon(G2).includes('×2.5。'+note));drainEvents(G2);const big=shown.pop();assert.equal(big,'首领狂暴！'+khEnrageNote(G2,true));assert(note.endsWith(big.slice(5))&&big.length<=22,'大字要一行写得下 '+big);
    }
    banner=real;
    assert(khEnrageNote({heroic:true,dgId:'youdu'}).startsWith(KH_HEROIC.grace+' 秒'));
    assert.equal(khEnrageNote({dgId:'ruins'}),'');assert(!icon({dgId:'ruins',units:[]}).includes('。'));
  }
  // 允许在硬截止前最后一拍击杀。时间到时不能再伤害队伍或重发掉落。
  {
    const {g,b}=scene('youdu','t_tuo');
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
    g.m7.duel={s:b.id,dk0:b.dmgK};b.dmgK*=.5;
    g.t+=620;khHeroRageTick(g);assert.equal(g.m7.duel.dk0,1);assert.equal(b.dmgK,.5);
  }
  {
    const {g,b}=scene('night','nt_rider');
    const d=g.khDuty.rage;
    g.rideQuest={phase:'run'};at(g,b,-40);at(g,b,30);
    assert(!d.active&&!b.enr);
    g.rideQuest.phase='grave';at(g,b,30);
    assert(Math.abs(d.held-70)<1e-6);
    at(g,b,69.9);assert(!b.enr);
    at(g,b,70);assert(d.active&&b.enr);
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
