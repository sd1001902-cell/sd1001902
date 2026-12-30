'use strict';
// node tests/heroic-gear-sim.cjs index.html [--full] [--night] [--normal] [--details]
// --night --full --normal --class=warrior,priest,rogue,mage --gear=T2,T3 --seeds=45119
// --boss=nt_dragon --class=mage --spec=0 --gear=H3 --details
// --night --full --basic 比较只做通用战斗的玩家。--raid=tianqing 单测天倾墟。
// 每场满状态单独接敌，不写档。默认仍为淬毒刺客。主修序号为 0、1、2。结果不能直接推算玩家胜率。
const {readFileSync}=require('node:fs');
const vm=require('node:vm'), assert=require('node:assert/strict');
const {parseArgs}=require('node:util');
function simulate(opt){
  const {full,night,normal}=opt;
  // 只在独立模拟器内改变玩家的输入策略。队友、首领、基础走位和职业打断始终按原逻辑运行。
  const reaction=Number(opt.reaction??0);
  assert(Number.isFinite(reaction)&&reaction>=0,'--reaction 仅接受非负秒数');
  assert(!opt.basic||!reaction,'--basic 不参与机制反应对照');
  function pending(g){
    const j=g.night?.cast;
    if(opt.basic)return true;
    if(!reaction)return false;
    const m=g.night?.manor;
    const burn=m?.burn.find(a=>a.u===g.player);
    // 两场内庭战独立调度点名和转火，不用王庭其余六战的 cast 时钟。
    const since=Math.max(j?.t0??-Infinity,(burn?.end??-Infinity)-4.5,
      (m?.beam?.lock??-Infinity)-4.0,...(m?.adds||[]).map(a=>(a.feed??-Infinity)-4.5));
    return g.t-since<reaction-1e-6;
  }
  if(opt.basic||reaction){
    assert(night,'--basic、--reaction 需要同时传 --night');
    const duty=ntDuty,target=ntTarget;
    ntDuty=(g,u)=>u===g.player&&pending(g)?0:duty(g,u);
    ntTarget=(g,u,tg)=>u===g.player&&pending(g)?null:target(g,u,tg);
  }

  function outfit(key,cls,ti){
    const ch=newChar('seal','human',cls,'试炼');
    ch.lv=40;
    for(const branch of botTrees(cls,ti))for(const talent of TREE[cls][branch].t){
      for(let n=0;n<talent.max;n++)if(!talAdd(ch,talent.id))break;
    }
    assert(khMainSet(ch,ti));
    const tier=+key[1],at=CLS[cls].at,armor={cloth:0,leather:1,plate:2}[at],suffix=['','2','3'][armor];
    const weapon={warrior:'sword',paladin:'mace',hunter:'bow',rogue:'dagger',mage:'staff',priest:'staff',warlock:'staff'}[cls];
    const pieces=[
      {weapon:'tg3_'+weapon,head:'tg3_head'+suffix,shoulder:'k6_tg_jiufeng_shoulder_'+armor,chest:'tg1_chest'+suffix,
        hands:'tg2_hands'+suffix,legs:'tg2_legs'+suffix,feet:'tg1_feet'+suffix,neck:'k6_tg_dashe_neck_0',back:'k6_tg_longchi_back_0',
        wrist:'k6_tg_dashe_wrist_'+armor,ring:'tg1_ring',ring2:'rare6_tg_longchi',trinket:'tg2_trk',trinket2:'rare6_tg_jiufeng'},
      {wrist:'k6_t_yong_wrist_'+armor,neck:'k6_t_taotie_neck_0',back:'k6_t_yong_back_0',ring2:'r4_ring',trinket2:'r4_trk'},
      {wrist:'k6_tq_chiyou_wrist_'+armor,neck:'k6_tq_gonggong_neck_0',back:'k6_tq_chiyou_back_0',ring2:'q8_ring',trinket2:'q8_trk'},
      // 本赛季只用职业掉落武器。封存橙武留在旧存档，不作毕业装基准。
      {weapon:'set3_'+cls+'_weapon',trinket:'nt_dragon_trinket',trinket2:'nt_rider_trinket',ring2:'rare6_nt_king',
        back:'nt_dragon_back',neck:'nt_dragon_neck',wrist:'nt_dragon_wrist'+at}
    ][tier];
    ch.eq={};
    for(const slot of SLOTS){
      const base=pieces[slot]||'set'+tier+'_'+cls+'_'+slot;
      // 混装不预支英雄黑龙的掉落。
      const id=key==='H3'&&ITEM[base].from!=='nt_dragon'?khHeroItemId(base):base;
      assert(khCanSlot(ch,ITEM[id],slot)&&!khSealed(ITEM[id]),id);
      ch.eq[slot]=id;
    }
    if(tier)assert.equal(khSetCount(ch,tier),6);
    return ch;
  }
  function fight(ch,dg,boss,seed){
    const order=raidBosses(dg);
    const g=newDungeon(charStats(ch),dg,seed,{heroic:!normal,from:0,done:order.slice(0,order.indexOf(boss))});
    const p=g.player,b=g.bossU.find(u=>u.mob===boss);
    // 跳过进场路上的小怪，保留首领召唤、转阶段和强制移动。
    for(const u of g.units)if(u.team===1&&u.kind!=='boss')u.alive=false;
    g.party.forEach((u,i)=>{
      u.x=u.px=b.x+(i%5-2)*60;
      u.y=u.py=b.y+120+Math.floor(i/5)*45;
    });
    p.target=b.id;g.input.pull=1;
    const stages=[],bursts=[],casts=new Set(),targets=new Set();
    const elapsed=()=>+(g.t-b.combatT).toFixed(1);
    let n,downAt=null,skills=0,backlash=0;
    const waves=[];
    while(g.t<540 && g.state==='play' && b.alive){
      if(p.alive && b.combat){
        // botAI 通过 mechDuty 调 ntDuty，空闲时用 ntTarget 选目标，再走位、施法、打断。
        // 不重复调用机制函数，不改首领状态。引狼和对线时避免自动影步跳回首领脚下。
        if(!pending(g)&&['wolf','stone'].includes(g.night?.cast?.kind))dutyHold(p);
        botAI(g,p,TICK);
        const target=g.byId[p.target];
        if(target?.alive && target!==b)targets.add(target.mob);
        if(g.night && g.tick%30===0)g.input.press.push(0);
        // 使用实际技能键，黑龙进入分队后预留末段爆发。
        if(g.t-b.combatT>1 && !(p.cds[p.sk[SK_SLOTS]]>0) &&
           (opt.basic||boss!=='nt_dragon'||n?.stage===1&&b.hp>b.hpMax*.86||n?.stage===4))
          g.input.press.push(SK_SLOTS);
        g.input.mx=p.mx;g.input.my=p.my;
      }
      const stage=n?.stage;
      tickG(g);
      // 按出手时的阶段记账。首领的反噬也可能计入个人伤害，额外检查真实技能施放。
      for(const e of g.ev){
        if(e.k==='khShockWarning')waves.push({at:elapsed(),reason:e.reason});
        if(e.k==='dmg'&&e.s===0&&e.t===b.id)backlash+=e.v;
        if(e.u!==p.id)continue;
        if(e.k==='khBurst')bursts.push({at:elapsed(),stage});
        if(e.k==='sk'){skills++;if(stage)stages.at(-1).skills++}
      }
      // 击杀时战斗对象可能被清除，保留最后的引用以区分首个失误和最终灭团原因。
      if(g.night){
        n=g.night;
        if(n.cast?.kind)casts.add(n.cast.kind);
        if(n.stage!==stages.at(-1)?.stage)stages.push({stage:n.stage,at:elapsed(),skills:0});
      }
      if(!p.alive && downAt===null)downAt=elapsed();
      g.ev.length=0;
    }
    assert(b.combatT>0 && skills>0 && (p.dmg>0||p.heal>0) && g.t<540 && Number.isFinite(b.hp),'未正常接战或未结算 '+boss+' '+ch.cls+' '+seed);
    if(dg==='night')assert.equal(n?.type,boss,'未进入首领战 '+boss);
    // 普通永夜的末次团灭由 ntTick 执行，不经过英雄限时器。
    const win=!b.alive,expired=normal?!!(n?.reason&&b.enr&&g.t-b.combatT>b.def.enrage+8):!!g.khDuty?.rage?.expired;
    const reason=win?'':!normal&&expired?'英雄狂暴超时':n?.reason||(b.enr?'狂暴后团灭':'团灭');
    if(boss==='nt_dragon'){
      if(n.stage>=2)assert.equal(n.shards,2,'颚鳞未破即升空');
      if(n.stage>=3)assert(n.wing>0,'双翼未断即落地');
      if(n.stage===4)assert.equal(n.lights,4,'四钟未齐即露出龙心');
      if(win)assert.deepEqual(stages.map(s=>s.stage),[1,2,3,4],'未按顺序击败黑龙');
      if(!opt.basic)assert(bursts.every(s=>s.stage===1||s.stage===4),'未为龙心预留爆发');
    }
    return {boss,seed,win,seconds:elapsed(),remaining:+(Math.max(0,b.hp)*100/b.hpMax).toFixed(2),
      expired,reason,firstWarning:n?.failure||'',tries:n?.won||0,miss:n?.miss||0,stages,casts:[...casts],
      targets:[...targets],downAt,waves,enraged:!!b.enr,opens:bursts.length,bursts,skills,damage:p.dmg,healing:p.heal,
      backlashPct:+(100*backlash/b.hpMax).toFixed(2),survivors:g.party.filter(u=>u.alive).length};
  }
  const report=[];
  const groups=night?{night:normal?['T2','T3']:['T2','T3','H3']}:{youdu:['T0','T1'],tianqing:['T1','T2'],night:['T2','T3','H3']};
  if(opt.raid){
    assert(Object.hasOwn(groups,opt.raid),'未知团本或与 --night 冲突');
    for(const id of Object.keys(groups))if(id!==opt.raid)delete groups[id];
  }
  const seeds=opt.seeds?.split(',').map(Number) || (full?[45119,47030,48941]:[45119]);
  assert(seeds.every(s=>Number.isInteger(s)&&s>0&&s<=0xffffffff),'种子必须为正的 32 位整数');
  if(opt.boss)assert(Object.keys(groups).some(dg=>raidBosses(dg).includes(opt.boss)),'未知首领 '+opt.boss);
  for(const cls of (opt.class||'rogue').split(',')){
    assert(CLS_LIST.includes(cls),'未知职业 '+cls);
    const ti=opt.spec===undefined?+(cls==='rogue'):+opt.spec;
    assert([0,1,2].includes(ti),'主修序号应为 0、1、2');
    for(const [dg,keys] of Object.entries(groups)){
      const order=raidBosses(dg);
      if(opt.boss&&!order.includes(opt.boss))continue;
      const bosses=opt.boss?[opt.boss]:full?order:order.slice(-1);
      for(const key of opt.gear?.split(',')||keys){
        assert(['T0','T1','T2','T3','H3'].includes(key),'未知装备档 '+key);
        const ch=outfit(key,cls,ti),tests=[];
        for(const seed of seeds)for(const b of bosses)tests.push(fight(ch,dg,b,seed));
        report.push({dg,heroic:!normal,basic:!!opt.basic,reaction,key,il:charStats(ch).gear.il,cls,spec:TREE[cls][ti].n,role:roleOfChar(ch),tests});
      }
    }
  }
  return report;
}
const {values:opt,positionals}=parseArgs({allowPositionals:true,options:{
  full:{type:'boolean'},night:{type:'boolean'},normal:{type:'boolean'},details:{type:'boolean'},
  basic:{type:'boolean'},reaction:{type:'string'},raid:{type:'string'},
  class:{type:'string'},spec:{type:'string'},boss:{type:'string'},gear:{type:'string'},seeds:{type:'string'}
}});
const raw=readFileSync(positionals[0]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw);
let seed=151;
const math=Object.create(Math);
math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const env={assert,Math:math,Date:class extends Date{static now(){return 1788015100000}},
  window:{addEventListener(){}},setInterval(){},document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}};
vm.runInNewContext(raw.replace('/* party05-end */',()=> 'globalThis.simulate='+simulate),env,{timeout:30000});
const rows=env.simulate(opt);
for(const r of rows){
  console.log(r.dg,r.heroic?'英雄':'普通',r.cls,r.spec,r.key,r.il,'击败',r.tests.filter(t=>t.win).length+'/'+r.tests.length,'超时',r.tests.filter(t=>t.expired).length);
  if(opt.details)console.log(JSON.stringify(r));
}
