'use strict';
// RAID=youdu|tianqing GRADE=0|1|2 SEED=45119 node tests/land-route.cjs [index.html] [--heroic]
// 同档普通和英雄均为一阶核心，GEAR_MODE=max 为 T3 英雄双三阶，GEAR_MODE=normal 为普通装打英雄本。
// 幽都狱 GRADE 0 至 2，天倾墟 0 至 1。真实穿戴，主角复用职业 AI，每帧用同一输入队列移动、开怪、战斗。
// 计时从出生到第八王死亡，含等待、走路、救人和尝试，不直改位置、生命、冷却或伤害。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const meetOpen=require('./meet-fill.cjs');
const opts=process.argv.slice(2),file=opts.find(v=>!v.startsWith('--'));
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
function expand(name){return read('src/'+name).replace(/^\/\* @include ([a-z0-9._/-]+) \*\/$/gm,(_,sub)=>expand(sub))}
const raw=file?fs.readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1]:expand('game.js');
const src=read('tests/heroic-gear-sim.cjs'),kit=src.slice(src.indexOf('  function outfit('),src.indexOf('  function fight('));
function run(){
  loadGame();
  const [tier,heroGear,core,common]=profileFittings;
  const key='T'+tier,order=raidBosses(dg);
  const upgrades=heroGear?1:0,path={core,common};
  function equip(cls,spec){
    const unit=outfit(key,cls,spec);
    for(const slot of SLOTS){
      const base=unit.eq[slot],id=heroGear?khHeroItemId(base):base;
      assert(ITEM[id]&&!id.includes('_trial')&&khCanSlot(unit,ITEM[id],slot),id);
      if(heroGear)assert.notEqual(id,base,'缺少在服英雄物品 '+base);
      unit.eq[slot]=id;
    }
    assert.equal(khSetCount(unit,tier),6);
    return unit;
  }
  const ch=equip('hunter',0);
  khPartyEquip(ch,0,{eq:{...ch.eq},path:{...path}},40);
  SAVE.chars.length=0;addChar(ch);socWorld();
  const q={drafts:{},preferred:{},faces:new Map(),heroic};
  MEET.roster(q,dg,0);MEET.fill(q);
  for(const m of q.B)if(!m.self){
    m.x=.82;
    const p=khBotProfile(CH,m.id,m.n,m.c,m.r,40),gear={eq:equip(m.c,m.sp).eq,path:{...path},lv:40,log:[],seen:[]};
    if(p.key)(CH.khCrewGear||={})[p.key]=gear;else p.p.kit=gear
  }
  CH.meetStone={'10_0':q.B,pick10:0};
  const seed=seed0;
  const options=c=>({heroic,landOwner:c,landPace:pace,from:raidFrom(c,dg,heroic),done:raidWeek(c,heroic).done.slice(),khLandVisit:raidWeek(c,heroic).khLandVisit?.[dg]});
  const open=c=>newDungeon(charStats(c),dg,seed,options(c));
  reseed(seed);
  const g=G=open(ch),p=g.player;
  assert.equal(g.landPace,pace);
  if(gearOnly)console.log('base',charStats(ch).il);
  assert(g.landForces&&g.landProgress);assert(meetApply(g));
  g.bar=CH.bar;g.khPartyAt=socNow();khRelEnter(g);
  assert(g.party.length===10&&g.tanks.length===2&&g.heals.length===2);
  for(const u of g.party)if(u!==p)for(const id of order)u.khCrewXP[id]=11;
  assert.equal(g.bossU.length,8);
  // 集合石可能给队员添置当前档之外的备用装备。在进入实测前绑定固定实穿清单，所有部位在每场开怪再核对。
  for(const u of g.party)if(u!==p){
    const v=khBotProfile(CH,u.soc,u.name,u.cls,u.race,u.lv);
    const kit={eq:equip(u.cls,u.tree).eq,path:{...path},lv:40,log:[],seen:[]};
    khPartyBind(u,kit,u.tree,u.lv,v.key??v.p.i,v.p);
  }
  const baseline=new Map();
  function checkWear(u){
    const me=u===p,eq=me?ch.eq:u.gear.eq,ti=me?0:u.tree;
    const ids=SLOTS.map(s=>eq[s]);
    const oranges=ids.filter(id=>ITEM[id]?.khOrange);
    assert.equal(oranges.length,Number(!!core)+Number(!!common),u.cls+' 橙装总数');
    if(core)assert(oranges.includes(khOrangeId(u.cls,ti)));
    if(common)assert(oranges.includes(khOrangeComId(u.cls)));
    assert.equal(u.flags.khOrT||0,core,u.cls+' 核心阶数');
    assert.equal(u.flags.khOrComT||0,common,u.cls+' 通用阶数');
    assert.equal(khSetCount({cls:u.cls,lv:40,eq},tier),6);
    if(!baseline.has(u)){
      const expected=equip(u.cls,ti);
      for(const slot of SLOTS){
        const id=eq[slot];
        assert(ITEM[id]&&!id.includes('_trial'));
        if(!ITEM[id].khOrange)assert.equal(id,expected.eq[slot],u.cls+' '+slot);
      }
      baseline.set(u,ids);
    }else assert.deepEqual(ids,baseline.get(u),u.cls+' 装备在测试中发生变化');
    return {cls:u.cls,role:roleOf(u),tree:ti,il:khGuildIl(eq),power:u.pow,core,common,items:ids};
  }
  const team=g.party.map(checkWear);
  console.log('阵容',dg,seed,heroic,profile,pace,team.map(u=>u.cls+':'+u.il).join(' '));
  if(gearOnly){console.log('GEAR '+JSON.stringify({profile,team}));return}
  const warnings={},stats={},timing={},waves=[],attempts=[],seenGroups=new Set(),bosses=[],wiped=[],deaths=[],districtTime={};
  let wave=null,active=null,nextLog=60,clearAt=0;
  const rnd=x=>+x.toFixed(2);

  // 仅观察已进入战斗的单位。先按帧首状态划分本拍，再用 tickG 实际走过的时间累计。
  // 互斥合计用于核对总时间。逐队时间可重叠，不能直接相加。队长死亡后，随从仍算本队。
  const split={boss:0,travel:0,pack:0,event:0,elite:0},elites=new Map(),overlaps=[],recovery=new Map(),anomalies=[];
  for(const pk of g.landForces.post)if(pk.forceKind==='elite'){
    const lead=pk.team.find(e=>e.landElite);
    elites.set(pk.forceId,{id:pk.forceId,name:lead.name,group:0,leader:0,overlap:0,with:new Set(),lowTank:1,lowTeam:1,lowMember:1})
  }
  const groupsNow=new Map(),watched=[];
  let bucket,merge;
  function observe(heavy,fighting){
    groupsNow.clear();watched.length=0;
    let event=false,elite=false;
    if(heavy)groupsNow.set(heavy.mob,null);
    for(const e of fighting){
      const pk=e.pk?.forceId?e.pk:g.byId[e.sumBy]?.pk;
      if(!pk?.forceId)continue;
      const id=pk.forceId;
      if(!groupsNow.has(id)||e.landElite)groupsNow.set(id,e);
      if(pk.forceKind==='event')event=true;
      if(pk.forceKind==='elite')elite=true;
      watched.push({e,id,hp:e.hp,taken:e.taken||0})
    }
    bucket=heavy?'boss':elite?'elite':event?'event':fighting.length?'pack':'travel';
  }
  function countFrame(t,dt){
    if(!(dt>0))return;
    split[bucket]+=dt;
    if(groupsNow.size>1){
      const ids=[...groupsNow.keys()].sort();
      if(!merge||ids.join('+')!==merge.groups.join('+')){
        merge={groups:ids,start:rnd(t),end:0,seconds:0};overlaps.push(merge)
      }
      merge.end=rnd(t+dt);merge.seconds+=dt
    }else merge=null;
    for(const [id,unit] of groupsNow){
      const a=elites.get(id);if(!a)continue;
      a.group+=dt;if(unit.landElite)a.leader+=dt;
      if(merge){
        a.overlap+=dt;
        for(const other of merge.groups)if(other!==id)a.with.add(other)
      }
      a.lowTank=Math.min(a.lowTank,...g.tanks.map(u=>Math.max(0,u.hp/u.hpMax)));
      a.lowTeam=Math.min(a.lowTeam,g.party.reduce((n,u)=>n+Math.max(0,u.hp/u.hpMax),0)/g.party.length);
      a.lowMember=Math.min(a.lowMember,...g.party.map(u=>Math.max(0,u.hp/u.hpMax)))
    }
    // 血量变化加本拍实际扣血，能发现持续挨打时同时发生的回血。脱战复位、复活不计。
    for(const {e,id,hp,taken} of watched){
      if(!e.alive||!e.combat||e.reset||e.taken<taken)continue;
      const gain=e.hp-hp+((e.taken||0)-taken);
      if(gain<=1e-5)continue;
      let row=recovery.get(e.id);
      if(!row){
        row={id,unit:e.landKey||e.id,name:e.name,maxHP:e.hpMax,healed:0,netRise:0,maxFrame:0,seconds:0};
        recovery.set(e.id,row)
      }
      row.healed+=gain;row.netRise+=Math.max(0,e.hp-hp);row.maxFrame=Math.max(row.maxFrame,gain);row.seconds+=dt;
      // 同游有配置的每跳上限。整条血以上是复查标记，保留原始数值供判断。
      const bond=e.def.m7?.find(a=>a.k==='bond');
      const why=e.hp>e.hpMax+.01?'超过血量上限':bond&&gain>bond.heal*e.hpMax*TICK+.01?'同游超出单跳上限':row.healed>row.maxHP?'累计回血超过整条生命':'';
      if(why&&!row.flag){row.flag=why;anomalies.push({id,unit:row.unit,at:rnd(t+dt),why})}
    }
  }
  function separation(){
    const tidy=a=>Object.fromEntries(Object.entries(a).map(([k,v])=>[k,typeof v==='number'?rnd(v):v]));
    return {timing:tidy(split),elites:[...elites.values()].map(a=>({...tidy(a),with:[...a.with]})),
      overlaps:overlaps.map(tidy),recovery:[...recovery.values()].map(tidy),anomalies}
  }
  function startFrame(){
    const heavy=g.bossU.find(v=>v.combat&&v.alive);
    const fighting=g.units.filter(v=>v.team===1&&v.alive&&v.combat),foes=heavy?[]:fighting;
    observe(heavy,fighting);
    let name='转场';
    if(heavy){
      name=heavy.mob;
      if(!active||active.id!==name){
        g.party.forEach(checkWear);
        active={id:name,start:rnd(g.t),phases:[],end:0,kill:false};attempts.push(active)
      }
      const c=g.bp?.landPlan;
      if(c?.stats)stats[name]={...c.stats};
      active.lowTank=Math.min(active.lowTank??1,...g.tanks.map(u=>Math.max(0,rnd(u.hp/u.hpMax))));
      active.lowTeam=Math.min(active.lowTeam??1,rnd(g.party.reduce((v,u)=>v+Math.max(0,u.hp/u.hpMax),0)/g.party.length));
      const stage=g.bp?.phase;
      if(stage&&active.phases.at(-1)?.[0]!==stage)active.phases.push([stage,rnd(g.t)]);
    }else active=null;
    if(foes.length){
      if(!wave){waves.push(wave={start:rnd(g.t),groups:[],mobs:{},hp:1,tank:1});}
      for(const e of foes){
        const key=e.pk?.forceId||e.mob;
        if(e.pk?.drill?.cast&&!jobs.has(e.pk?.drill?.cast)){
          jobs.add(e.pk?.drill?.cast);warnings[key]=(warnings[key]||0)+1
        }
        if(!wave.groups.includes(key))wave.groups.push(key);
        if(e.pk?.forceId)seenGroups.add(key);
        if(!wave.mobs[e.id])wave.mobs[e.id]=e.name;
      }
      name=foes.some(e=>e.pk?.forceKind==='event')?'事件':foes.some(e=>e.pk?.forceKind==='elite')?'精英':'怪群';
      wave.hp=Math.min(wave.hp,...g.party.map(u=>Math.max(0,rnd(u.hp/u.hpMax))));
      wave.tank=Math.min(wave.tank,...g.tanks.map(u=>Math.max(0,rnd(u.hp/u.hpMax))));
      wave.end=rnd(g.t);wave.time=rnd(g.t-wave.start);
    }else if(wave){
      console.log('清场',wave.groups.join('+'),wave.time,'秒',rnd(g.t),'坦最低',wave.tank);
      wave=null;
    }
    return name;
  }
  function dump(){
    console.log('REPORT '+JSON.stringify({dg,key,profile,upgrades,grade,heroic,seed,pace,team,clearAt:rnd(clearAt||g.t),won:drops.length===8,wipes,
      timing:Object.fromEntries(Object.entries(timing).map(([k,v])=>[k,rnd(v)])),districtTime,attempts,bosses,waves,
      deaths,wiped,drops,visited:[...visited],pulls:[...pulls],groups:[...seenGroups],stages:[...stages],vessels,transits,
      separation:separation(),stats,warnings,posts:{elite:[...g.landProgress.elite],clear:[...g.landProgress.clear],dead:g.landProgress.dead.size},interrupts:g.st.intr,elapsedMS:wallNow()-clockStart}));
  }
  const jobs=new WeakSet(),visited=new Set(),pulls=new Set(),drops=[],phases=new Set(),stages=new Set(),groups=new Set();
  let lastBoss=null,tries=0,limit=0,wipes=0;
  function clear(e){
    assert.equal(e.boss,order[drops.length]);assert(!drops.includes(e.boss));
    // 实际调用首领掉落和周锁，重复上报同一击杀也只能生成一箱战利品。
    khQueueLoot(e.boss,!!e.last);khQueueLoot(e.boss,!!e.last);
    drops.push(e.boss);
    assert.deepEqual(raidWeek(ch,heroic).done,drops);
    assert.equal(raidWeek(ch,!heroic).done.length,0);
    assert.equal(ch.dg[e.boss],1);
    // 另起地图检查每个中途存档，不替换正在从头贯通的对象。
    const snapshot=JSON.parse(khReadDisk()),saved=snapshot.chars[snapshot.cur];
    assert.deepEqual(raidWeek(saved,heroic).done,drops);
    assert.equal(saved.khLoot.length,drops.length);
    const rec=raidWeek(saved,heroic).khMarch[dg];
    assert.deepEqual(rec.elite,[...g.landProgress.elite]);
    assert.deepEqual(rec.dead,[...g.landProgress.dead]);
    const chest=saved.khLoot.at(-1);
    assert.equal(chest.boss,e.boss);
    assert.equal(!!chest.heroic,heroic);
    assert.equal(!!chest.last,drops.length===8);
    assert(chest.rolls.length>0);
    const next=raidFrom(saved,dg,heroic);
    if(drops.length<8){
      assert.equal(DUNGEON[dg].stages[next].boss,order[drops.length]);
      const resume=open(saved);
      assert.deepEqual(resume.bossU.map(b=>b.mob),order.slice(drops.length));
      assert.equal(!!resume.gates[1],drops.length>=2);
      assert.equal(!!resume.gates[2],drops.length>=4);
      assert.equal(!!resume.gates[3],drops.length>=6);
      assert.deepEqual([...resume.landProgress.dead],rec.dead);
      assert(!resume.units.some(u=>u.landKey&&u.alive&&resume.landProgress.dead.has(u.landKey)));
    }else assert.equal(next,-1);
    console.log('击杀',e.boss,'用时',+(g.t-lastBoss.combatT).toFixed(2),'总时间',+g.t.toFixed(2),'存活',g.party.filter(v=>v.alive).length,'进度',drops.length+'/8');
    if(active){active.end=rnd(g.t);active.kill=true}
    bosses.push({id:e.boss,seconds:rnd(g.t-lastBoss.combatT),at:rnd(g.t),alive:g.party.filter(v=>v.alive).length});
    if(drops.length===8)clearAt=g.t;
    tries=0;
  }
  const num=n=>Math.round(n);
  function district(){
    if(!g.ydRaid)return g.district;
    const i=ydRooms.findIndex(h=>p.x>=h.x+h.box[0]&&p.x<=h.x+h.box[2]&&p.y>=h.y+h.box[1]&&p.y<=h.y+h.box[3]);
    return i<0?0:i+1;
  }
  function report(reason){
    const tgt=khForceNext(g,g.bossU.find(v=>v.alive));
    return [reason,rnd(g.t),g.state,order[drops.length],num(p.x),num(p.y),district(),g.region.id,g.seal?.closed,p.alive,tgt&&[tgt.landKey,num(tgt.x),num(tgt.y)],g.units.filter(v=>v.combat&&v.alive&&v.team===1).map(v=>[v.mob,num(v.x),num(v.y),num(v.hp/v.hpMax*100)])]
  }
  function step(){
    const clock=g.t,lane=startFrame(),zone=district(),trip=g.crownTransfer;tickG(g);
    if(trip?.kind){
      assert.equal(g.t,clock);
      if(!g.crownTransfer){
        assert.equal(g.region,trip.dest);assert.equal(trip.frame,trip.kind==='cloud'?204:114);
        transits.push([trip.kind,trip.from.id,trip.dest.id,trip.frame]);
        if(trip.kind==='cloud')vessels.push(g.region.id);
      }
    }
    const dt=g.t-clock;countFrame(clock,dt);
    timing[lane]=(timing[lane]||0)+dt;
    districtTime[zone]=(districtTime[zone]||0)+dt;
    for(const ev of g.ev)if(ev.k==='die'&&g.byId[ev.u]?.team===0)deaths.push([rnd(g.t),lane,ev.u,ev.n||'']);
    if(g.t>=nextLog){
      if(trace)console.log('时间',rnd(g.t),lane,zone,g.party.filter(u=>u.alive).length);
      nextLog+=60;
    }
    // 实战 drainEvents 在团灭时也会结算复盘。开局档位只决定初值，重试仍走游戏的学习流程。
    const wipeEvent=g.state==='wipe'&&g.ev.some(e=>e.k==='wipe');
    if(g.ev.length&&(g.state==='play'||wipeEvent)){
      const id=wipeEvent&&!g.khRetreat&&g.khCrew?.target;
      const learn=id&&CREW_RAID_TIPS[id]&&g.t-g.khCrew.start>=12-1e-7;
      const before=learn&&g.party.filter(u=>u.kind==='bot').map(u=>[u,u.khCrewXP[id]||0]);
      crewEvents(g);
      if(learn){
        assert.equal(before.length,9);
        for(const [u,old] of before)assert.equal(u.khCrewXP[id],Math.min(KH_MASTERY_CAP,old+1),id+' 团灭复盘 '+u.id);
        console.log('复盘',id,before.length,'名队友',before[0][1],'→',before[0][0].khCrewXP[id]);
      }
    }
    if(g.ydRaid)ydRecord(g,ch);else khLandRecord(g,ch);
    for(const e of g.ev.slice())if(e.k==='clear')clear(e);
    g.ev.length=0;
    if(zone)visited.add(zone);
    if(g.state==='wipe'){
      wipes++;wiped.push(report('wipe'));if(active)active.end=rnd(g.t);
      console.log('重整',JSON.stringify(report('wipe')));active=null;wave=null;
      if(tries>=4)dump();
      assert(++tries<=4,'重试仍未通过 '+order[drops.length]);
      retryStage(g);
      assert.equal(g.state,'play');
      assert.equal(g.bossU.filter(u=>!u.alive).length,drops.length);
    }
    if(trace&&g.tick%1800===0)console.log('巡检',JSON.stringify(report('')));
    for(const u of g.party)assert(Number.isFinite(u.x+u.y+u.hp));
  }
  const vessels=[],transits=[];
  let waiting=0;
  function instruction(b){
    if(g.crownTransfer)return;
    const i=g.input;
    i.mx=i.my=p.mx=p.my=0;
    if(raidFighting(g)){
      waiting=0;
      if(b.combat){
        if(!pulls.has(b.mob)){console.log('开战',b.mob,num(g.t),num(p.x),num(p.y));pulls.add(b.mob)}
        lastBoss=b;
      }
      if(!p.alive)return;
      botAI(g,p,TICK);
      if(g.tick%30===0)i.press.push(0);
      if(b.combat&&g.t-b.combatT>1&&!(p.cds[p.sk[SK_SLOTS]]>0))i.press.push(SK_SLOTS);
      i.mx=p.mx;i.my=p.my;
      return;
    }
    if(!p.alive||g.seal||g.calm<4.5||g.party.some(v=>!v.alive))return;
    assert(++waiting<30*145,JSON.stringify(report('导航超时')));
    const foe=khForceNext(g,b),a=b.arena;
    if(!g.ydRaid&&g.region.id<a.reg&&g.gates[g.region.id]){
      const action=khLandAction(g);
      if(action&&action.label.includes('云渡')&&action.run())return;
    }
    const target=foe||a,reach=foe?130:155;
    if(dist(p,target)<reach+34){
      const v=raidPullTarget(g);
      if(v){if(v.arena)assert.equal(v,b);i.pull=1;i.ntPullId=v.id;return}
    }
    navTo(g,p,target.x,target.y,18);i.mx=p.mx;i.my=p.my;
  }
  while(g.state==='play'&&++limit<30*8500){
    const b=g.bossU.find(b=>b.alive);
    if(b)instruction(b);
    step();
  }
  dump();
  assert.equal(g.result,'win',JSON.stringify(report('超时')));
  for(let i=0;i<120&&g.state==='ending';i++)step();
  assert.equal(g.state,'done');assert.equal(drops.length,8);
  assert.deepEqual([...pulls],order);assert(g.gates[4]);assert.equal(g.landProgress.elite.size,6);
  for(const post of g.landForces.post)if(post.forceKind!=='pack')assert(seenGroups.has(post.forceId),post.forceId);
  console.log('通过',dg,'八王击杀、八次存档与周进度',wipes,'次重整，参战',seenGroups.size,'组，实到',visited.size,'区');
}
const disk=new Map(),node={querySelectorAll(){return []},classList:{add(){},remove(){}}};
let seed=455;const math=Object.create(Math);math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const grade=Number(process.env.GRADE||0),pace=process.env.PACE||'standard';
assert([0,1,2].includes(grade));assert(['careful','standard','bold'].includes(pace));
const dg=process.env.RAID||'youdu';
assert(['youdu','tianqing'].includes(dg));
const tier=(dg==='youdu'?1:2)+grade;
assert(tier<=3,'天倾墟没有更高两代的装备');
const normal=(process.env.GEAR_MODE||'')==='normal'||!opts.includes('--heroic');
assert(['','normal','max'].includes(process.env.GEAR_MODE||''));
const max=process.env.GEAR_MODE==='max';
assert(!max||(tier===3&&!normal),'双满阶测试仅限 T3 英雄');
const zero=process.env.ZERO_ORANGE==='1';
assert(!zero||(grade===0&&normal),'零橙只接受同级普通装备');
const profile='t'+tier+(max?'max':zero?'n0':normal?'n1':'h1');
const profileFittings=[tier,!normal,max?3:zero?0:1,max?3:0];
const env={dg,profile,profileFittings,assert,grade,pace,gearOnly:!!process.env.GEAR_ONLY,wallNow:()=>Date.now(),clockStart:Date.now(),console,Math:math,reseed:s=>{seed=s>>>0},Date:class extends Date{static now(){return Date.parse('2026-12-18T12:00:00+07:00')}},
  heroic:opts.includes('--heroic'),seed0:Number(process.env.SEED||45119),trace:!!process.env.TRACE,window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},performance:{now:()=>0},
  document:{head:{insertAdjacentHTML(){}},querySelector(){return node},querySelectorAll(){return []}},
  localStorage:{getItem:k=>disk.get(k)??null,removeItem:k=>disk.delete(k),setItem:(k,v)=>disk.set(k,v)}};
const body=raw.replace('return {open,apply,replace,chatSlots};',()=>meetOpen('roster,fill'))
  .replace('/* party05-end */',()=>kit+';globalThis.run='+run+';');
vm.runInNewContext(body,env);env.run();
