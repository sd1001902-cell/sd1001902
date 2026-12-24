'use strict';
// node tests/rotation-sim.cjs index.html --mode=auto --runs=100
// node tests/rotation-sim.cjs index.html --mode=manual --solo --seconds=300
// node tests/rotation-sim.cjs index.html --mode=raid --class=mage,hunter --spec=0 --runs=50 --details
// node tests/rotation-sim.cjs index.html --mode=raid --class=rogue --seeds=102449,136847 --details
// node tests/rotation-sim.cjs index.html --mode=manual --seconds=120 --class=paladin,hunter,priest --spec=2 --runs=10 --suits
// --ret=low|mid|t2|high 低配与中配实装、同中配替换 T2 六件、英雄毕业。--targets=1|3。
// --war=1|2|3 --spec=1|2 战士试用角色固定散件与橙武橙装，替换英雄套装六件。木桩分血线统计。
// --suits 固定装等 58.7、面板与技能配置，仅替换 T2 / T3 计件，逐项输出单体和正面紧密三目标数据。
// 每主修一行 JSON。dps、hps 是场均，次数均为总数，offers 含刷新，--details 另给逐场数据。
// hps 是直接及持续治疗，absorbPS 单列实际护盾吸收。只有 auto 是游戏全自动。manual 和 raid 仅在模拟器中代操作手动角色，不改变游戏控制模式。
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {parseArgs}=require('node:util');
const vm=require('node:vm');

function simulate(opt){
  const raid=opt.mode==='raid',auto=opt.mode==='auto',frames=Math.round(opt.seconds/TICK);
  // 与 heroic-gear-sim 的 H3 一致，不调整默认栏，故可直接对比新旧版本的配栏效果。
  function outfit(cls,ti){
    if(opt.war){
      const ch=newChar('seal','human','warrior','试炼');
      ch.lv=40;ch.khWarriorTrial=1;
      assert(khWarriorTrain(ch,ti));
      ch.eq=khWarriorPreset().fits[ti];
      for(const slot of KH_WEAVE_PARTS)if(slot)ch.eq[slot]=khHeroItemId('set'+opt.war+'_warrior_'+slot);
      const stats=charStats(ch);
      assert.equal(stats.flags.khSu6,+opt.war);
      assert.equal(stats.flags.khOrange,'warrior'+ti);
      return stats;
    }
    if(opt.ret && opt.ret!=='high'){
      const c=opt.ret==='low'?khLowPaladinPreset('seal'):khPaladinPreset('seal');
      if(opt.ret==='t2')for(const slot of KH_WEAVE_PARTS)if(slot)c.eq[slot]='set2_paladin_'+slot;
      const out=charStats(c);
      assert.equal(out.flags.khSu6,{low:1,t2:2,mid:3}[opt.ret]);
      assert.equal(out.flags.khOrange,'paladin2');
      return out;
    }
    const ch=newChar('seal','human',cls,'试炼'),sub=botSub(cls,ti);
    ch.lv=40;
    for(const branch of botTrees(cls,ti))for(const t of TREE[cls][branch].t){
      for(let i=0;i<t.max;i++)if(!talAdd(ch,t.id))break;
    }
    assert(talSpent(ch,ti)===22&&talSpent(ch,sub)===9&&talSpent(ch,3-ti-sub)===8&&khMainSet(ch,ti));
    const gear={weapon:'khlegend_'+cls+'_57',trinket:'nt_dragon_trinket',trinket2:'nt_rider_trinket',
      ring2:'rare6_nt_king',back:'nt_dragon_back',neck:'nt_dragon_neck',wrist:'nt_dragon_wrist'+CLS[cls].at};
    ch.eq={};
    for(const slot of SLOTS){
      const id=gear[slot]||'set3_'+cls+'_'+slot;
      ch.eq[slot]=ITEM[id].from==='nt_dragon'?id:khHeroItemId(id);
      assert(khCanSlot(ch,ITEM[ch.eq[slot]],slot));
    }
    assert.equal(khSetCount(ch,3),6);
    const stats=charStats(ch);
    assert.equal(stats.gear.il,58.7);
    assert.equal(stats.flags.khBranch,ti+1);
    assert.equal(stats.sk[SK_SLOTS],khBurstId(ch));
    assert.equal(new Set(stats.sk).size,SK_SLOTS+1);
    assert(stats.sk.slice(0,SK_SLOTS).every(id=>knownSkills(ch).includes(id)));
    if(opt.suits){
      for(const n of [2,4,6])delete stats.flags['khSu'+n];
      khApplySets(stats,ch,[0,0,6-opt.t3,opt.t3]);
      assert.equal(stats.flags.khSu6||0,opt.t3===6?3:opt.t3===0?2:0);
    }
    return stats;
  }
  function start(stats,seed){
    if(raid){
      const order=raidBosses('youdu'),i=order.indexOf('t_taowu');
      assert(i>=0);
      const g=newDungeon(stats,'youdu',seed,{heroic:true,from:0,done:order.slice(0,i)});
      const b=g.bossU.find(u=>u.mob==='t_taowu');
      assert(g.heroic&&g.raid&&b);
      for(const u of g.units)if(u.team===1&&u.kind!=='boss')u.alive=false;
      g.party.forEach((u,j)=>{
        u.x=u.px=b.x+(j%5-2)*60;
        u.y=u.py=b.y+120+Math.floor(j/5)*45;
      });
      g.player.target=b.id;g.input.pull=1;
      return {g,b};
    }
    const g=baseG('field',seed,{auto});
    g.khBasic=false;g.calm=0;g.pull=true;g.manual=!auto;
    const p=mkHero(g,stats,0,0,true),b=mkMob(g,'t_fei',40,0,0,{face:0});
    g.boss=b;b.combat=true;b.hp=b.hpMax=1e10;p.target=b.id;
    p.x=p.px=CLS[p.cls].auto?.melee?-(b.r+p.r+8):p.cls==='hunter'?-280:-140;
    if(p.pet)p.pet.x=p.pet.px=p.x-30;
    if(!opt.solo)for(const cls of CLS_LIST)g.pb[CLS[cls].buff]=opt.seconds+30;
    const targets=[b];
    if(opt.targets===3)for(const x of [16,32]){
      const t=mkMob(g,'t_fei',40,x,0,{face:0});
      t.combat=true;t.hp=t.hpMax=b.hpMax;targets.push(t);
    }
    return {g,b,targets};
  }
  if(!raid)mobAI=()=>{}; // 仅在木桩 VM 里关闭敌方行动，保留玩家 AI、弹道、回能、宠物和伤害结算。
  function fight(stats,seed){
    const {g,b,targets}=start(stats,seed),p=g.player;
    const casts={},offers={},used={};
    let burst=0,onTarget=0,lowRes=0,tail=0,tailFrames=0,sudden=0;
    if(opt.war&&!raid)g.led=ledNew();
    // 英雄梼杌第 1 帧开怪。按相同的 180 秒窗口记账，提前团灭后余时为零伤害。
    const stop=frames+Number(raid);
    while(g.tick<stop&&g.state==='play'&&b.alive){
      if(!raid)for(const t of targets)t.hp=Math.round(t.hpMax*(1-g.tick/frames));
      const closing=opt.war&&!raid&&b.hp<b.hpMax*.3,prior=p.dmg;
      if(!auto&&p.alive&&b.combat){
        if(raid)botAI(g,p,TICK);
        else soloAI(g,p,TICK);
        if((!raid||g.t-b.combatT>1)&&!(p.cds[p.sk[SK_SLOTS]]>0))g.input.press.push(SK_SLOTS);
        g.input.mx=p.mx;g.input.my=p.my;
      }
      tickG(g);
      if(closing){tail+=p.dmg-prior;tailFrames++}
      // 法力职业低于一成法力的时长，用来看蓝量能否撑住整场。
      if(p.alive&&p.resMax&&CLS[p.cls].res?.n==='法力'&&p.res<p.resMax*.1)lowRes+=TICK;
      if(raid&&g.tick===1)assert.equal(b.combatT,TICK);
      for(const e of g.ev){
        if(e.k==='dmg'&&e.s===p.id&&(raid?e.t===b.id:targets.includes(g.byId[e.t])))onTarget+=e.v+(e.abs||0);
        if(e.u!==p.id)continue;
        if(e.k==='khBurst')burst++;
        if(e.k==='t2'&&e.e==='warsudden')sudden++;
        const dst=e.k==='sk'?casts:e.k==='khProc'?offers:e.k==='khProcUse'?used:null;
        if(dst)dst[e.id]=(dst[e.id]||0)+1;
      }
      g.ev.length=0;
    }
    assert.equal(onTarget,p.dmg,'个人伤害与命中记录不符');
    assert.equal(g.auto,auto);
    assert(p.dmg>0&&burst>0&&Object.keys(casts).every(id=>p.sk.includes(id)||(id==='w_execute'&&p.sk.includes('w_rend'))));
    assert(g.tick===stop||(raid&&!p.alive&&!g.party.some(u=>u.alive)),'未跑满测试窗口');
    if(!raid)assert(p.alive&&g.calm<1&&targets.every(t=>t.alive&&t.combat)&&targets.reduce((d,t)=>d+t.taken,0)===p.dmg);
    return {seed,damage:p.dmg,heal:p.heal,absorb:g.led?.m[p.id]?.ab||0,dps:p.dmg/opt.seconds,alive:p.alive,elapsed:(g.tick-Number(raid))*TICK,
      burst,casts,offers,used,lowRes:+lowRes.toFixed(1),resEnd:Math.round(p.res),
      ...(opt.war?{sudden,tail,tailFrames,bySkill:g.led.m[p.id]?.d}:{})};
  }
  const rows=[];
  for(const cls of opt.class?.split(',')||CLS_LIST){
    assert(CLS_LIST.includes(cls),'未知职业 '+cls);
    for(const ti of opt.spec===undefined?[0,1,2]:[+opt.spec]){
      assert([0,1,2].includes(ti),'主修序号为 0、1、2');
      const stats=outfit(cls,ti),tests=opt.seeds.map(seed=>fight(stats,seed));
      const total=key=>tests.reduce((s,t)=>s+Number(t[key]),0);
      const row={mode:opt.mode,solo:!!opt.solo,seconds:opt.seconds,cls,ti,spec:TREE[cls][ti].n,
        sub:TREE[cls][botSub(cls,ti)].n,role:stats.role,il:stats.gear.il,bar:stats.sk,proc:khPathDef(cls,ti).id,
        runs:tests.length,alive:total('alive'),burst:total('burst'),lowRes:+(total('lowRes')/tests.length).toFixed(1),resEnd:Math.round(total('resEnd')/tests.length),
        dps:total('damage')/(tests.length*opt.seconds),hps:total('heal')/(tests.length*opt.seconds),absorbPS:total('absorb')/(tests.length*opt.seconds)};
      for(const key of ['casts','offers','used']){
        const counts=row[key]={};
        for(const t of tests)for(const [id,n] of Object.entries(t[key]))counts[id]=(counts[id]||0)+n;
      }
      if(opt.ret)Object.assign(row,{ret:opt.ret,targets:opt.targets});
      if(opt.war){
        const detail={};
        for(const t of tests)for(const [id,n] of Object.entries(t.bySkill||{}))detail[id]=(detail[id]||0)+n;
        Object.assign(row,{tier:+opt.war,targets:opt.targets,sudden:total('sudden'),bySkill:detail});
        if(!raid){
          row.below30=total('tail')/(total('tailFrames')*TICK);
          row.above30=(total('damage')-total('tail'))/((frames*tests.length-total('tailFrames'))*TICK);
        }
      }
      if(opt.suits)Object.assign(row,{targets:opt.targets,t2:6-opt.t3,t3:opt.t3});
      if(opt.details)row.tests=tests;
      rows.push(row);
    }
  }
  return rows;
}
const {values:opt,positionals}=parseArgs({allowPositionals:true,options:{
  ret:{type:'string'},war:{type:'string'},targets:{type:'string',default:'1'},
  mode:{type:'string',default:'auto'},class:{type:'string'},spec:{type:'string'},solo:{type:'boolean'},suits:{type:'boolean'},
  seconds:{type:'string',default:'180'},runs:{type:'string'},seeds:{type:'string'},details:{type:'boolean'}
}});
opt.targets=Number(opt.targets);
if(opt.war){
  assert(!opt.suits&&!opt.ret&&['1','2','3'].includes(opt.war)&&['1','2'].includes(opt.spec));
  opt.class='warrior';
}
assert([1,3].includes(opt.targets)&&!(opt.targets===3&&opt.mode==='raid'));
if(opt.ret){
  assert(['low','mid','t2','high'].includes(opt.ret)&&!opt.suits);
  opt.class='paladin';opt.spec='2';
}
assert(['auto','manual','raid'].includes(opt.mode),'--mode=auto|manual|raid');
assert(!opt.suits||opt.mode!=='raid','--suits 仅可用于木桩');
opt.seconds=Number(opt.seconds);
assert(Number.isInteger(opt.seconds)&&opt.seconds>=30&&opt.seconds<=600,'木桩时长为 30 至 600 整秒');
assert(opt.mode!=='raid'||(!opt.solo&&opt.seconds===180),'raid 固定英雄梼杌 180 秒');
assert(opt.seeds===undefined||opt.runs===undefined,'--seeds 和 --runs 选用其一');
const runs=Number(opt.runs??3);
assert(Number.isInteger(runs)&&runs>=1&&runs<=10000);
opt.seeds=opt.seeds?.split(',').map(Number)??Array.from({length:runs},(_,i)=>45119+1911*i);
assert(opt.seeds.every(s=>Number.isInteger(s)&&s>0&&s<=0xffffffff)&&new Set(opt.seeds).size===opt.seeds.length,
  '种子须为不重复的 32 位正整数');
const raw=readFileSync(positionals[0]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw);
let seed=151;
const math=Object.create(Math);
math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const env={assert,Math:math,Date:class extends Date{static now(){return 1788015100000}},
  window:{addEventListener(){}},setInterval(){},document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}};
vm.runInNewContext(raw.replace('/* party05-end */',()=> 'globalThis.simulate='+simulate),env,{timeout:30000});
const run=options=>{for(const row of env.simulate(options))console.log(JSON.stringify(row))};
if(!opt.suits)run(opt);
else for(const targets of [1,3])for(const t3 of [6,0,4,2])run({...opt,targets,t3});
