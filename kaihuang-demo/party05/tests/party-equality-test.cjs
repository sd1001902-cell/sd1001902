'use strict';
// node tests/party-equality-test.cjs [index.html]
// QA_RAID=1 覆盖三座团本的普通和英雄难度，同时检查橙装占槽、成长和换人重置。
// QA_BASE=1 仅输出旧包差异。默认追加进战前各技能的实际资源消耗、冷却和基础读条。
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const file=process.argv[2]||path.join(__dirname,'../index.html');
const js=fs.readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
const gear=fs.readFileSync(path.join(__dirname,'heroic-gear-sim.cjs'),'utf8');
const suit=gear.slice(gear.indexOf('  function outfit('),gear.indexOf('  function fight('));
const disk=new Map(),now=Date.UTC(2027,0,6,5),math=Object.create(Math),out={raid:process.env.QA_RAID==='1',cast:process.env.QA_CAST!=='0'};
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
if(process.env.QA_BASE!=='1')assert.equal(out.failed,0,out.examples.join('\n'));

function run(){
  loadGame();socWorld();
  const cases=[],issues={},examples=[],counts={};
  let sample,stage,checks=0;
  function check(key,actual,want){
    const encode=v=>JSON.stringify(v,(_,x)=>{
      if(typeof x==='number')return Number.isFinite(x)?Math.round(x*1e9)/1e9:String(x);
      if(x&&typeof x==='object'&&!Array.isArray(x))
        return Object.fromEntries(Object.keys(x).sort().map(k=>[k,x[k]]));
      return x;
    });
    if(encode(actual)===encode(want))return;
    const label=sample+' '+stage;
    if(!issues[key]){
      const brief=x=>String(encode(x)).slice(0,135);
      examples.push(label+' '+key+' 队友 '+brief(actual)+' 玩家 '+brief(want));
    }
    issues[key]=(issues[key]||0)+1;
    counts[label]=1;
  }
  function outfitPair(cls,ti,tier,ks){
    const ch=outfit('T'+tier,cls,ti);
    ch.race=['human','elf','dwarf'][ti];
    lvLearn(ch);khMainBarRefresh(ch);
    const m={n:'同行'+cls+ti,c:cls,r:ch.race,sp:ti,x:1};
    const kit={eq:{...ch.eq},lv:LV_CAP,path:{core:tier,common:tier},log:[],seen:[]};
    // 旅人进秘境按部位借装。参照角色也穿借来的装备，橙装按玩家的双戒/双饰品规则占槽。
    ch.eq={...khWorldEq(m,LV_CAP,kit,null,ks)};
    if(tier)for(const id of [khOrangeId(cls,ti),khOrangeComId(cls)]){
      const slot=khEquipSlot(ch,ITEM[id]);assert(khCanSlot(ch,ITEM[id],slot),id);
      ch.eq[slot]=id;(ch.khOrT||={})[id]=tier;
    }
    ch.crewMem={};ch.khCrewGear={};
    ch.keystone={dg:'ruins',lv:8,wk:weekKey(Date.now())};
    const ps=charStats(ch);
    assert.equal(ps.flags.khBranch,ti+1);
    assert.equal(ps.flags.khOrT||0,tier);
    assert.equal(ps.flags.khOrComT||0,tier);
    assert.equal(ps.flags.khSu6||0,tier);
    return {ch,m,kit,ps};
  }
  let raid,heroic;
  function enter(ch,ks){
    CH=ch;SAVE.chars=[ch];SAVE.cur=0;
    G=newDungeon(charStats(ch),raid||(ks?'ruins':'tiangui'),45119,raid?{heroic}:ks?{auto:true,ks:{lv:8,trail:[5,10]}}:{auto:true});
    G.bar=ch.bar;assert.equal(G.party.length,raid?10:5);
    return G;
  }
  function seat(g,m,role){
    // 坦克和治疗各只有一个位置，另开一队由法师领队。用集合石选定同一主修，顺序换人复用座位。
    const slots=raid?['warrior','paladin','priest','priest','mage','hunter','rogue','mage','hunter','rogue']:['warrior','priest','mage','hunter','rogue'];
    const team=slots.map((c,i)=>({c,n:'候补'+c+i,r:'human',sp:0,x:1}));
    team[(raid?{tank:0,heal:2,dps:5}:{tank:0,heal:1,dps:3})[role]]=m;
    assert(meetApply(g,team),'集合石 '+m.n);
    const u=g.party.find(u=>u.name===m.n);
    assert(u&&u.kind==='bot'&&u.tree===m.sp,m.n);
    return u;
  }
  function spells(g,u){
    return Object.fromEntries(u.sk.filter(id=>id&&!SK[id].burst&&!SK[id].buff).map(id=>[
      id,[khSkillCost(g,u,id),khOrCd(g,u,id),skv(u,id,'cast')]
    ]));
  }
  function compare(g,u,p,ch,kit,saved,expectedSpells){
    checks++;
    for(const slot of SLOTS)check('装备.'+slot,u.gear.eq[slot],ch.eq[slot]);
    check('装等',u.il,p.gear.il);
    if(raid){
      for(const k of ['khRaidId','khRaidPower','khRaidTaken'])check(k,u[k],p[k]);
      check('团本身份',khPartyUnit(g,u),true);
      check('原装',u.gear.guildBase.eq,saved.eq);
      const m={c:u.cls,n:u.name,r:u.race,sp:u.tree};
      check('集合石预览',khGuildOutfit(m,LV_CAP,false,true).eq,u.gear.eq);
    }
    check('队友存档',kit,saved);
    for(const k of ['cls','lv','race','fac','role','sk','mods','flags','hpMax','armor','crit','pow','dmgK','dmgP','healP','resMax','resRegen','rageK','thr','spd','t2'])
      check(k,u[k],p[k]);
    check('宠物',u.pet?.k,p.pet?.k);
    for(const k of new Set([...Object.keys(p.sec),...Object.keys(u.sec||{})]))
      check('sec.'+k,u.sec?.[k],p.sec[k]);
    if(expectedSpells){
      const actual=spells(g,u);
      for(const id of Object.keys(expectedSpells))check('消耗/冷却/读条.'+id,actual[id],expectedSpells[id]);
    }
  }
  const modes=out.raid?['youdu','tianqing','night'].flatMap(id=>[false,true].map(h=>[id,h,false])):[[null,false,false],[null,false,true]];
  for(const mode of modes){
    const ks=mode[2];[raid,heroic]=mode;
    const host=outfitPair('mage',2,1,ks).ch,g=enter(host,ks);
    for(const cls in TREE)for(const ti of TREE[cls].keys()){
      sample=(raid?raid+(heroic?'英雄':'普通'):ks?'秘境':'五人本')+' '+cls+ti;cases.push(sample);
      let u;
      for(const tier of [1,0,3]){
        stage='T'+tier;
        const {ch,m,kit,ps}=outfitPair(cls,ti,tier,ks),solo=enter(ch,ks),p=solo.player;
        const expectedSpells=out.cast?spells(solo,p):null;
        CH=host;SAVE.chars=[host];G=g;
        const key=khCrewKey(m.n,m.c,m.r);
        const saved=JSON.parse(JSON.stringify(kit));
        host.khCrewGear[key]=kit;
        if(!u){
          u=seat(g,m,ps.role);
          check('入场生命',u.hp,p.hp);check('入场资源',u.res,p.res);
        }else{
          u.hp=Math.floor(u.hpMax*.42);
          const ratio=u.hp/u.hpMax;
          khGuildBind(u,true);
          check('换装生命',u.hp,Math.round(p.hpMax*ratio));
        }
        compare(g,u,p,ch,host.khCrewGear[key],saved,expectedSpells);
        stage+=' 重绑';
        const hp=u.hp;
        khGuildBind(u,true);
        check('重绑生命',u.hp,hp);
        compare(g,u,p,ch,host.khCrewGear[key],saved,expectedSpells);
      }
      if(raid){
        const id=raidCrewId(raidBosses(raid)[0]);
        g.khDuty={mob:raidBosses(raid)[0]};u.khCrewXP={[id]:12};
        assert.equal(khPartyFamiliarity(g,u),12);
        g.khDuty.mob=raidBosses(raid)[1];assert.equal(khPartyFamiliarity(g,u),0);
        g.khDuty=null;
        u.khBurst=u.khProc=u.khPathState=u.queue={owner:u.id};u.cp=5;
        g.state='wipe';retryStage(g);
        assert(!u.khProc&&!u.khPathState&&!u.khBurst&&!u.queue&&!u.cp);
        assert.equal(g.auto,false);assert.equal(g.manual,true);
      }
    }
  }
  assert.equal(cases.length,Object.values(TREE).reduce((n,t)=>n+t.length,0)*(out.raid?6:2));
  assert.equal(checks,cases.length*6);
  Object.assign(out,{cases:cases.length,checks,failed:Object.keys(counts).length,issues,examples});
}
