'use strict';
// node tests/crown-runs-test.cjs [index.html] [--heroic] [--full]
// 测试由独立进程运行。装备、集合石、首领状态、伤害和裁剪均调用游戏代码，不写存档。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const meetOpen=require('./meet-fill.cjs');
const opts=process.argv.slice(2),file=opts.find(v=>!v.startsWith('--'));
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
function expand(name){return read('src/'+name).replace(/^\/\* @include ([a-z0-9._/-]+) \*\/$/gm,(_,sub)=>expand(sub))}
const raw=file?fs.readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1]:expand('game.js');
const src=read('tests/heroic-gear-sim.cjs'),kit=src.slice(src.indexOf('  function outfit('),src.indexOf('  function fight('));
function run(){
  loadGame();
  const key=heroic?'H3':'T3',ch=outfit(key,'hunter',0),order=raidBosses('night');
  SAVE.chars.length=0;addChar(ch);socWorld();
  const q={drafts:{},preferred:{},faces:new Map(),heroic};
  MEET.roster(q,'night',0);MEET.fill(q);
  for(const m of q.B)if(!m.self){
    m.x=.82;
    const p=khBotProfile(CH,m.id,m.n,m.c,m.r,40),gear={eq:outfit(key,m.c,m.sp).eq,lv:40,log:[],seen:[]};
    if(p.key)(CH.khCrewGear||={})[p.key]=gear;else p.p.kit=gear
  }
  CH.meetStone={'10_0':q.B,pick10:0};
  let runs=0,won=0,seconds=0;
  const court={
    nt_gargoyle:['stone',165],nt_wolf:['wolf',180],nt_count:['blood',195],nt_witch:['mirror',210],
    nt_rider:['ride',210],nt_siren:['song',225],nt_king:['seal',255]
  };
  for(const boss of ['nt_rider','nt_dragon',...order.filter(id=>!['nt_rider','nt_dragon'].includes(id))]){
    const seed=45119,options={heroic,from:0,done:order.slice(0,order.indexOf(boss))};
    CH.crewMem={};delete CH.khReview;reseed(seed);
    const standard=newDungeon(charStats(ch),'night',seed,{...options,crown:false}),old=standard.bossU.find(u=>u.mob===boss);
    const baseline=old.hpMax,original=JSON.stringify(old.arena.rim);
    reseed(seed);
    const g=newDungeon(charStats(ch),'night',seed,options);
    assert(g.crown&&g.rideDemo&&!standard.crown&&!standard.rideDemo);assert(meetApply(g));
    const b=g.bossU.find(u=>u.mob===boss),a=b.arena,p=g.player;
    if(!runs){
      const team=g.party.map(u=>u===p?'猎人·精准·'+charStats(ch).gear.il:CLS[u.cls].n+'·'+TREE[u.cls][u.tree].n+'·'+u.il);
      console.log('种子',seed,key,'队友熟练11、个人水平0.82',team.join(' / '));
      assert(g.tanks.length===2&&g.heals.length===2&&g.party.length===10);
    }
    assert(a.concave&&g.map.arenas.includes(a));assert.equal(JSON.stringify(old.arena.rim),original);
    assert.equal(b.hpMax,baseline,boss+' 非正式血量');
    const [cx,cy]=a.navPivot||[-146,53];
    const room=Math.min(...a.edges.map(e=>e.h-cx*e.nx-cy*e.ny));
    assert(room>=55,boss+' 凹角寻路中转点半径不足 '+room);
    for(let k=0;k<120;k++){
      const angle=TAU*k/120,pad=k%2?18:52;
      const d=ntRoomRay(a,a.x,a.y,angle,pad);
      assert(Number.isFinite(d)&&d>110&&d<1400,boss+' 异常边界射线 '+d);
      const pos=ntRoomClip(a,{x:a.x+1450*Math.cos(angle),y:a.y+1450*Math.sin(angle)},pad);
      assert(ntRoomHas(a,pos.x,pos.y,pad-.001),boss+' 场外目标没有裁入');
      assert(ntRiderClear(a,pos.x,pos.y,a.x+cx,a.y+cy,pad-.05),boss+' 凹角无法走回中转点');
    }
    for(const u of g.units)if(u.team===1&&u.kind!=='boss')u.alive=false;
    g.party.forEach((u,i)=>{
      u.x=u.px=b.x+(i%5-2)*52;u.y=u.py=(boss==='nt_king'?a.y:b.y)+117+Math.floor(i/5)*43;
      if(u!==p)u.khCrewXP[boss]=11;
      if(u.pet){u.pet.x=u.pet.px=u.x;u.pet.y=u.pet.py=u.y}
    });
    g.region=regionAt(g.map,p.x,p.y);ntDistrictTick(g,0,true);
    p.target=b.id;assert.equal(raidPullTarget(g)?.id,b.id,'不能开怪 '+boss);g.input.pull=1;
    const phases=[],stages=[],limit=full||boss==='nt_rider'||boss==='nt_dragon'?480:39;
    let minGap=Infinity,n,bridge=false,minTank=1,minParty=1;
    const beats=new Set();
    while(g.t<limit&&g.state==='play'&&(b.alive||g.rideQuest&&g.rideQuest.phase!=='crypt')){
      if(p.alive&&b.alive&&b.combat){
        if(['wolf','stone'].includes(g.night?.cast?.kind))dutyHold(p);
        botAI(g,p,TICK);
        if(n?.drake&&n.cast?.kind==='bell'&&!n.cast.pick&&g.t-n.cast.t0>1.36)assert(ntDawnPick(g,n.lights?'pierce':'ward'));
        if(g.night&&g.tick%30===0)g.input.press.push(0);
        if(g.t-b.combatT>1&&!(p.cds[p.sk[SK_SLOTS]]>0)&&(boss!=='nt_dragon'||n?.stage===1&&b.hp>b.hpMax*.86||n?.stage===4))
          g.input.press.push(SK_SLOTS);
        const chase=g.rideQuest?.phase==='run';g.input.mx=chase?0:p.mx;g.input.my=chase?0:p.my
      }
      tickG(g);
      if(g.ev.length&&g.state==='play'&&b.alive)crewEvents(g);g.ev.length=0;
      assert.equal(b.hpMax,baseline,boss+' 战斗中血量偏离正式值');
      if(g.night){
        n=g.night;
        if(stages.at(-1)!==n.stage)stages.push(n.stage);
        if(n.court){
          beats.add(n.court.phase);
          minTank=Math.min(minTank,...g.tanks.map(u=>u.alive?u.hp/u.hpMax:0));
          minParty=Math.min(minParty,g.party.reduce((sum,u)=>sum+(u.alive?u.hp/u.hpMax:0),0)/g.party.length);
        }
        if(boss==='nt_rider')assert(!n.chase,'旧骑手追马与新墓园追击重叠');
      }
      if(g.rideQuest&&phases.at(-1)!==g.rideQuest.phase)phases.push(g.rideQuest.phase);
      {
        for(const u of [...g.party,b]){
          assert(Number.isFinite(u.x+u.y+u.hp),'非有限数 '+boss);
          if(g.seal?.court===a&&g.seal.closed&&!g.seal.rqOpen&&u.alive&&(u===b||u.sealIn)){
            minGap=Math.min(minGap,ntRiderGap(a,u.x,u.y)-u.r)
          }
          if(g.rideQuest?.phase==='run'&&u.alive&&u.x>3800&&u.x<4160){
            minGap=Math.min(minGap,165-u.r-Math.abs(u.y-745));
            if(u===p)bridge=true
          }
        }
      }
    }
    console.log(heroic?'英雄':'普通',boss,b.hpMax,'秒',+g.t.toFixed(2),'剩余%',+(Math.max(0,b.hp)*100/b.hpMax).toFixed(2),
      b.alive?g.state:'击杀','阶段',stages.join('/'),phases.join('/'),'最小边距',minGap.toFixed(3));
    assert(b.combatT>0&&n?.type===boss&&b.hp<baseline,'开战或伤害异常 '+boss);
    assert(Number.isFinite(minGap)&&minGap>-.1,'穿出实景或未触发场景 '+boss);
    assert(g.t<479.99,'卡战 '+boss);
    if(boss==='nt_rider'){
      const expected=['yard','run','grave','break','fall','crypt'];
      assert.deepEqual(phases,expected.slice(0,phases.length));assert(phases.includes('grave')&&bridge,'骑手未完整过桥');
      if(!b.alive)assert.equal(phases.at(-1),'crypt');
    }
    if(boss==='nt_dragon'&&!b.alive)assert(stages.includes(4));
    if(full)assert(!b.alive,'全程回归未击杀 '+boss);
    if(full&&court[boss]){
      const [key,goal]=court[boss],stats=n.court.stats;
      assert.deepEqual([...beats],[1,2,3],boss+' 未走完三段节奏');
      assert(stats[key]>=2&&stats.crush>=4,boss+' 未重复触发交错机制或坦克重击');
      if(boss==='nt_witch')assert(n.tally.full>=2&&n.tally.veil>=1,'照镜或认真身没走到');
      assert(minTank<.75&&minParty<.92,boss+' 坦克或全团缺少承伤压力');
      if(!heroic)assert(Math.abs(g.t-goal)<goal*.16,boss+' 时长明显偏离 '+goal+' 秒');
      seconds+=g.t;
      console.log('交错机制',key,stats[key],'次，坦克重击',stats.crush,'次，最低坦血/平均团血',Math.round(minTank*100),Math.round(minParty*100));
    }
    if(boss==='nt_dragon')assert(!n.court,'黑龙不应执行前七王的战斗调度');
    runs++;won+=!b.alive
  }
  if(full){
    console.log('七王总计',seconds.toFixed(2),'秒（包含下阶和落井）');
    if(!heroic)assert(Math.abs(seconds-1440)<90,'全程时长偏离 24 分钟');
  }
  assert.equal(runs,8);console.log('外城至龙巢八场进战与裁剪通过，本次击杀',won,'场');
}
const disk=new Map(),node={querySelectorAll(){return []},classList:{add(){},remove(){}}};
let seed=455;const math=Object.create(Math);math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const env={assert,console,Math:math,reseed:s=>{seed=s>>>0},Date:class extends Date{static now(){return Date.parse('2026-12-18T12:00:00+07:00')}},
  heroic:opts.includes('--heroic'),full:opts.includes('--full'),window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},performance:{now:()=>0},
  document:{head:{insertAdjacentHTML(){}},querySelector(){return node},querySelectorAll(){return []}},
  localStorage:{getItem:k=>disk.get(k)??null,removeItem:k=>disk.delete(k),setItem:(k,v)=>disk.set(k,v)}};
const body=raw.replace('return {open,apply,replace,chatSlots};',()=>meetOpen('roster,fill'))
  .replace('/* party05-end */',()=>kit+';globalThis.run='+run+';');
vm.runInNewContext(body,env);env.run();
