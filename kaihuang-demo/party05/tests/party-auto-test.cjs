'use strict';
// node tests/party-auto-test.cjs [index.html]
// 默认秘境 8 层 T1 双橙，45 秒单种子。QA_KS=0 跑普通五人本，QA_GEAR=T3，QA_SECONDS=90，QA_ROUNDS=3。
// QA_RAID=1 用十人团本和逐首领熟练度。仅在靶场给玩家席位送全自动输入，正式服保持手动。
// QA_ONLY=mage2 单测雷法，QA_DETAIL=1 保留逐场明细，默认要求技能事件、伤害、治疗、承伤和仇恨完全相同。
// 各指标按 [玩家全自动, 满熟练队友] 输出。pct 为队友相对玩家的伤害百分比，治疗专精比较有效治疗。
// first 是首个不同技能事件的 [种子, 玩家, 队友]。靶场保留副本战斗，移除走图和原有敌人，不用于估计通关时间。
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const file=process.argv[2]||path.join(__dirname,'../index.html');
const js=fs.readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
const gear=fs.readFileSync(path.join(__dirname,'heroic-gear-sim.cjs'),'utf8');
const suit=gear.slice(gear.indexOf('  function outfit('),gear.indexOf('  function fight('));
const disk=new Map(),now=Date.UTC(2027,0,6,5),math=Object.create(Math),env=process.env;
const out={raid:env.QA_RAID==='1',ks:env.QA_RAID!=='1'&&env.QA_KS!=='0',tier:env.QA_GEAR==='T3'?3:1,seconds:Number(env.QA_SECONDS||45),
  rounds:Number(env.QA_ROUNDS||1),only:env.QA_ONLY||'',detail:env.QA_DETAIL==='1'};
let seed=45119;
math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const code=suit+';('+run.toString()+')()';
const script=new vm.Script('(function({Math,window,localStorage,document,setInterval,Date,performance,assert,out}){const globalThis=window;'+
  js.replace('/* party05-end */',()=>';(function(){'+code+'})();')+'})',{filename:file}).runInNewContext({});
script({assert,out,Math:math,performance:{now:()=>0},window:{addEventListener(){}},setInterval(){},
  Date:class extends Date{constructor(...a){super(...(a.length?a:[now]))}static now(){return now}},
  document:{hidden:true,querySelectorAll(){return []},head:{insertAdjacentHTML(){}}},
  localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)}});
console.log(JSON.stringify(out));
if(env.QA_STRICT!=='0')assert.equal(out.different,0,'自动战斗存在差异');

function run(){
  loadGame();socWorld();
  const seconds=out.seconds??45,rounds=out.rounds??1,tier=out.tier??1;
  const rows=out.rows=[];
  assert([1,3].includes(tier)&&Number.isInteger(rounds)&&rounds>0&&Number.isFinite(seconds)&&seconds>=15);
  const rate=(p,b)=>[p,b].map(x=>Math.round(x/(seconds*rounds)));
  function hero(cls,ti){
    const ch=outfit('T'+tier,cls,ti);
    ch.race=['human','elf','dwarf'][ti];
    lvLearn(ch);khMainBarRefresh(ch);
    ch.crewMem={};ch.khCrewGear={};ch.keystone={dg:'ruins',lv:8,wk:weekKey(Date.now())};
    return ch;
  }
  function trial(cls,ti,n,bot,seed){
    const ch=hero(cls,ti),m={n:'同行'+cls+ti,c:cls,r:ch.race,sp:ti,x:1};
    const kit={eq:{...ch.eq},lv:LV_CAP,path:{core:tier,common:tier},log:[],seen:[]};
    for(const id of [khOrangeId(cls,ti),khOrangeComId(cls)]){
      ch.eq[khEquipSlot(ch,ITEM[id])]=id;(ch.khOrT||={})[id]=tier;
    }
    const ps=charStats(ch),role=ps.role;
    CH=bot?hero('mage',2):ch;SAVE.chars=[CH];SAVE.cur=0;
    CH.khCrewGear[khCrewKey(m.n,m.c,m.r)]=kit;
    const opts={auto:true};
    if(out.ks)opts.ks={lv:8,aff:['xingtian'],trail:[5,10]};
    const g=G=newDungeon(charStats(CH),out.raid?'youdu':out.ks?'ruins':'tiangui',seed,opts);
    g.bar=CH.bar;
    let u=g.player;
    if(bot){
      const slots=out.raid?['warrior','paladin','priest','priest','mage','hunter','rogue','mage','hunter','rogue']:['warrior','priest','mage','hunter','rogue'];
      const team=slots.map((c,i)=>({c,n:'候补'+c+i,r:'human',sp:0,x:1}));
      team[(out.raid?{tank:0,heal:2,dps:5}:{tank:0,heal:1,dps:3})[role]]=m;
      assert(meetApply(g,team),'集合石 '+m.n);
      u=g.party.find(v=>v.name===m.n);
      assert(u&&u.tree===ti&&u.kind==='bot',m.n);
      u.skill={k:1};u.skp=null;
      if(g.ks){
        crewMem(u.name).ksm={ruins_xingtian:12};u.ksName=null;
        assert.equal(ksExperience(g,u),12);
      }
    }
    if(out.raid){
      assert(g.raid&&g.big&&!g.auto&&g.manual);
      // 靶场不改正式引擎。团本锁定手动，仅此处让玩家席位像五人本一样接受全自动决策。
      Object.defineProperties(g,{auto:{get:()=>true,set:()=>{}},manual:{get:()=>false,set:()=>{}}});
      g.big=false;g.manual=false;g.ydRaid=null;g.khSwingUntil=seconds+10;
      if(bot)u.khCrewXP={[raidCrewId('t_taowu')]:12};
      for(const k of ['hpMax','armor','crit','sec','mods','flags','sk'])assert.deepEqual(u[k],ps[k],cls+ti+' '+k);
      const growth=khRaidGrowth(g.dgId,ps.il,ps.flags.khSuC,ps.flags.khOrT,ps.flags.khOrComT);
      assert.equal(u.pow,ps.pow*khGearK(ps.il)*growth.power);
      assert.equal(u.khRaidTaken,growth.taken);
      if(bot){
        const base=JSON.stringify(kit),before=u.pow;
        khGuildBind(u,true);assert.equal(u.pow,before);
        assert.equal(JSON.stringify(kit),base);
        assert.deepEqual(heroEq(u),ch.eq);
      }
    }
    const others=g.party.filter(v=>v!==u);
    const index={tank:0,heal:1,dps:2}[role];
    g.party=others.slice();g.party.splice(index,0,u);
    // 保留真实副本战斗循环。清掉地图和原怪，用不移动的靶子，其他位置只作为承伤/受治疗目标。
    g.tw=g.five=null;g.bounds={t:'c',r:500};g.stage={mobs:[]};g.stageI=0;
    g.units=g.party.slice();g.byId={};g.nid=g.party.length+1;g.rnd=mkRng(seed);
    g.party.forEach((v,i)=>{v.id=i+1});
    g.pull=true;g.pullT=g.t;g.calm=0;g.boss=null;g.cleared=false;
    g.tank=role==='tank'?u:others[0];
    for(const [i,v] of [u,...others].entries()){
      g.byId[v.id]=v;v.target=0;v.ai.slot=0;v.pot=0;
      v.x=v.px=0;v.y=v.py=v===g.tank?-45:v===u&&CLS[v.cls].auto?.melee?45:245;
      v.face=v===g.tank?PI/2:-PI/2;
      if(v===u){
        if(v.pet){v.pet.x=v.pet.px=v.x-30;v.pet.y=v.pet.py=v.y+20}
        if(v.wl)khWlRecall(v);      // 术士的异兽同样归位
        continue;
      }
      v.stun=seconds+2;v.hp=v.hpMax=20000;v.sk=[];v.flags={};v.pet=null;v.t2=false;
      v.khSu=v.khOr=v.khOrC=null;
    }
    const enemies=[];
    for(let i=0;i<n;i++){
      const e=mkMob(g,'zealot',LV_CAP,[0,-22,22][i],0);
      e.stun=seconds+2;e.hp=e.hpMax=1e9;e.pow=1;e.combat=true;e.combatT=g.t;
      e.target=g.tank.id;e.face=-PI/2;e.threat[g.tank.id]=1;
      if(n===1){e.kind='boss';g.boss=e}
      enemies.push(e);
    }
    if(out.raid){
      enemies[0].mob='t_taowu';g.boss=enemies[0];
      assert.equal(khPartyFamiliarity(g,u),12);
    }
    u.target=g.tank.target=enemies[0].id;
    g.ev.length=0;g.rnd=mkRng(seed);
    const casts={},events=[];let burst=0;
    const pulse=Math.round(2/TICK);
    for(let i=0;i<Math.round(seconds/TICK);i++){
      for(const e of enemies)e.stun=seconds+2;
      for(const p of others)p.stun=seconds+2;
      if(i%pulse===0){
        // 治疗单体场只伤主坦，群体场伤其余队员。坦克每个目标每两秒打一次，测试期间补到半血避免提前结束。
        if(role==='heal')for(const [j,p] of others.entries()){
          const loss=n===1?(j?0:10000):(j?2300:4500);
          p.hp=Math.max(1,p.hp-loss);
        }
        if(role==='tank'){
          u.hp=Math.max(u.hp,Math.floor(.5*u.hpMax));
          for(const e of enemies)dealDmg(g,e,u,600,{phys:1,melee:1});
        }
      }
      tickG(g);
      for(const e of g.ev)if(e.u===u.id){
        if(e.k==='sk')casts[e.id]=(casts[e.id]||0)+1;
        if(e.k==='khBurst')burst++;
        if(e.k==='sk'||e.k==='khBurst')events.push(i+':'+e.k+':'+(e.id||u.sk[SK_SLOTS]));
      }
      g.ev.length=0;
      assert(u.alive&&g.state==='play'&&enemies.every(e=>e.alive),m.n+' 离场');
    }
    const threat=Math.round(enemies.reduce((total,e)=>total+(e.threat[u.id]||0),0));
    assert(role==='heal'?u.heal>0:u.dmg>0,m.n+' 无有效动作');
    assert(role!=='tank'||threat>n,m.n+' 没有新增仇恨');
    assert(events.length>0,m.n+' 无技能事件');
    return {role,dmg:u.dmg,heal:u.heal,taken:u.taken,threat,casts,burst,events};
  }
  for(const cls in TREE)for(const ti of TREE[cls].keys()){
    if(out.only&&out.only!==cls+ti)continue;
    for(const n of [1,3]){
      const player=[],bot=[];
      let exact=true,first=null;
      for(let i=0;i<rounds;i++){
        const seed=45119+i*997;
        const p=trial(cls,ti,n,false,seed),b=trial(cls,ti,n,true,seed);
        assert.equal(p.role,b.role);
        const eventsEqual=p.events.join('|')===b.events.join('|');
        if(!eventsEqual&&!first){
          let j=0;while(p.events[j]===b.events[j])j++;
          first=[seed,p.events[j]||'-',b.events[j]||'-'];
        }
        if(!eventsEqual||['dmg','heal','taken','threat','burst'].some(k=>p[k]!==b[k]))exact=false;
        delete p.events;delete b.events;
        player.push(p);bot.push(b);
      }
      const role=player[0].role;
      const sum=k=>[player,bot].map(trials=>trials.reduce((total,t)=>total+t[k],0));
      const [p,b]=sum(role==='heal'?'heal':'dmg');
      const row={id:cls+ti,n,role,dps:rate(...sum('dmg')),pct:Math.round(1000*b/p)/10,burst:sum('burst'),exact};
      if(role==='heal')row.hps=rate(...sum('heal'));
      if(role==='tank'){row.tps=rate(...sum('threat'));row.taken=rate(...sum('taken'))}
      if(first)row.first=first;
      if(out.detail){row.player=player;row.bot=bot}
      rows.push(row);
    }
  }
  assert.equal(rows.length,out.only?2:Object.values(TREE).reduce((n,t)=>n+t.length,0)*2);
  out.different=rows.filter(r=>!r.exact).length;
}
