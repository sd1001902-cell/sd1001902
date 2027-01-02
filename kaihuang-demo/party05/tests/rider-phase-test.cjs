'use strict';
// node tests/rider-phase-test.cjs index.html [--heroic]
// 临时内存角色。沿用 crown-runs 的实际集合石阵容、装备、主动开怪与按键。
// 每档跑三颗种子：转场次序、血线、预告这些规矩每一场都查，打不打得过只看三场里过半。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const meetOpen=require('./meet-fill.cjs');
const src=fs.readFileSync(__dirname+'/heroic-gear-sim.cjs','utf8');
const kit=src.slice(src.indexOf('  function outfit('),src.indexOf('  function fight('));
function riderRoster(ch,key,heroic){
  loadGame();SAVE.chars.length=0;addChar(ch);socWorld();
  const q={drafts:{},preferred:{},faces:new Map(),heroic};
  MEET.roster(q,'night',0);MEET.fill(q);
  for(const m of q.B)if(!m.self){
    m.x=.82;
    const p=khBotProfile(CH,m.id,m.n,m.c,m.r,40),gear={eq:outfit(key,m.c,m.sp).eq,lv:40,log:[],seen:[]};
    if(p.key)(CH.khCrewGear||={})[p.key]=gear;else p.p.kit=gear
  }
  CH.meetStone={'10_0':q.B,pick10:0};CH.crewMem={};
}
function riderTeam(g){
  assert(meetApply(g));
  assert(g.tanks.length===2&&g.heals.length===2&&g.party.length===10);
  for(const u of g.party)if(u!==g.player)u.khCrewXP.nt_rider=11;
}
function run(raw,fn,...args){
  const disk=new Map(),node={querySelectorAll(){return []},classList:{add(){},remove(){}}};
  let seed=455;const math=Object.create(Math);math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const env={assert,console,Math:math,reseed:s=>{seed=s>>>0},Date:class extends Date{static now(){return Date.parse('2026-12-18T12:00:00+07:00')}},
    Path2D:class{},window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},performance:{now:()=>0},
    document:{head:{insertAdjacentHTML(){}},querySelector(){return node},querySelectorAll(){return []}},
    localStorage:{getItem:k=>disk.get(k)??null,removeItem:k=>disk.delete(k),setItem:(k,v)=>disk.set(k,v)}};
  const body=raw.replace('return {open,apply,replace,chatSlots};',()=>meetOpen('roster,fill'))
    .replace('/* party05-end */',()=>kit+';'+riderRoster+';'+riderTeam+';globalThis.run='+fn+';');
  vm.runInNewContext(body,env);env.run(...args);
}
module.exports=run;

function phase(heroic,slow){
  const label=(heroic?'英雄':'普通')+' '+(slow?'T1':heroic?'H3':'T3'),seeds=[45119,47030,48941];
  const list=seeds.map(seed=>one(seed)),won=list.filter(r=>r.win).length,grave=list.filter(r=>r.grave).length;
  if(!slow)assert(won>=2,label+' 正常阵容三场只赢 '+won+' 场：'+list.map(r=>r.note).join('；'));
  else if(!heroic)assert(grave>=2,label+' 慢队三场只有 '+grave+' 场打到墓园：'+list.map(r=>r.note).join('；'));
  console.log(label,list.map(r=>r.note).join('；'));
  function one(seed){
  const key=slow?'T1':heroic?'H3':'T3';
  const ch=outfit(key,'hunter',0);
  riderRoster(ch,key,heroic);
  const id='nt_rider',order=raidBosses('night');
  reseed(seed);
  const g=newDungeon(charStats(ch),'night',seed,{heroic,from:0,done:order.slice(0,order.indexOf(id))});
  assert(g.crown&&g.rideDemo);riderTeam(g);
  const b=g.bossU.find(u=>u.mob===id),p=g.player,full=b.hpMax;
  // 从第一场地开始。不改首领、队友、受伤倍率或团本时钟。
  for(const u of g.units)if(u.team===1&&u.kind!=='boss')u.alive=false;
  g.party.forEach((u,i)=>{
    u.x=u.px=b.x+(i%5-2)*52;u.y=u.py=b.y+117+Math.floor(i/5)*43;
    if(u.pet){u.pet.x=u.pet.px=u.x;u.pet.y=u.pet.py=u.y}
  });
  g.region=regionAt(g.map,p.x,p.y);ntDistrictTick(g,0,true);
  p.target=b.id;assert.equal(raidPullTarget(g),b);g.input.pull=1;
  const log=[],calls=[],draw=new Proxy({
    measureText:s=>({width:s.length*12}),fillText:(s,x,y,w)=>calls.push({s,x,y,w})
  },{get:(a,k)=>a[k]??(()=>{})});
  let start=0,warn=0,run=0,hp=0,waves=0,hit=0,n,shown=0,threshold=0,yardTrials=0;
  while(g.t<360&&g.state==='play'&&b.alive){
    if(p.alive&&b.combat){
      botAI(g,p,TICK);
      if(g.night&&g.tick%30===0)g.input.press.push(0);
      if(g.t-b.combatT>1&&!(p.cds[p.sk[SK_SLOTS]]>0))g.input.press.push(SK_SLOTS);
      const follow=g.rideQuest?.phase==='run';
      g.input.mx=follow?0:p.mx;g.input.my=follow?0:p.my;
    }
    tickG(g);
    if(g.ev.length&&g.state==='play'&&b.alive)crewEvents(g);
    for(const e of g.ev)if(e.k==='ntTerrorEnd'&&e.key==='rideVolley'){waves++;hit+=e.hits}
    g.ev.length=0;
    const q=g.rideQuest;
    if(!q||!b.alive||g.state!=='play')continue;
    n=g.night;
    assert.equal(b.hpMax,full);
    if(q.phase!==log.at(-1))log.push(q.phase);
    if(q.phase!=='grave')yardTrials=n.court.stats.trials||0;
    if(q.phase==='yard'){
      if(!start)start=g.t;
      assert(!b.ntHorse&&!n.chase&&!n.head&&!n.cast?.pillar);
      assert(b.hp>=Math.ceil(full*.51));
      if(heroic)assert(g.khDuty.rage.holdAt==null,'庭院不暂停狂暴');
      if(b.hp<=full*.65&&!threshold)threshold=g.t;
      if(q.warn){
        if(!warn)warn=g.t;
        assert(waves>=1&&waves===n.sweep&&threshold,'首轮骑阵必须结算，且到达转场血线');
        assert(!n.cast&&!n.tr?.list.length&&!n.court.trial&&!n.court.crush&&!b.bc);
        assert(n.goal.includes('破门')&&n.until===q.warn);
        // 真正执行战斗 HUD，核对小屏和宽屏写入的提示、倒计时。
        for(const width of [710,866]){
          LW=width;HUD.map={x:width-75};calls.length=0;drawNightHud(draw,g,g.t);
          assert(calls.some(v=>v.s.includes('破门')&&v.s.includes('跟骑')&&v.x>0&&v.x<width&&v.w>100));
          assert(calls.some(v=>v.s.endsWith('秒')&&parseFloat(v.s)>0));
        }
        shown++;
      }
    }else if(q.phase==='run'&&!run){
      run=g.t;hp=b.hp/full;
      assert(warn&&Math.abs(run-warn-2)<1e-5&&shown===Math.round(2/TICK),'预告时长');
      assert(threshold&&run-threshold<12,'血线后不等下一次骑阵');
      assert(hp<=.65&&hp>=.51&&run-start>30,'过早或不按血量破门');
    }
    if(q.phase==='grave'&&q.burstAt){
      assert.equal(q.deadmen.length,4);assert.equal(q.checks,3);
      if(slow)break;
    }
  }
  const win=!b.alive,grave=log.includes('grave'),left=Math.round(b.hp*100/full)+'%';
  // 慢队倒在城门外：没压到血线就不该破门。
  if(!log.includes('run'))assert(!warn||hp===0&&threshold,'没到血线就预告破门');
  else assert.deepEqual(log.slice(0,2),['yard','run']);
  if(grave)assert.deepEqual(log.slice(0,3),['yard','run','grave']);
  // 亡骑回斩只留在城门外，墓园里两个坦克忙着拉开头和身子。
  if(heroic&&grave)assert.equal(n.court.stats.trials,yardTrials,'墓园里又来了亡骑回斩');
  if(g.state==='wipe'){raidRespawn(g);assert(!g.rideQuest&&!g.night&&!g.seal&&b.hp===full,'团灭重整没收干净')}
  return {win,grave,note:(win?'击败':'剩 '+left)+(run?' 破门 '+(run-start).toFixed(0)+' 秒剩 '+(hp*100).toFixed(0)+'%':'')+' 骑阵 '+waves+' 命中 '+hit}
  }
}
if(require.main===module){
  const raw=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
  assert(raw);
  const flags=process.argv.slice(3);
  for(const heroic of flags.includes('--heroic')?[true]:flags.includes('--normal')?[false]:[false,true])
    for(const slow of [false,true])run(raw,phase,heroic,slow);
}
