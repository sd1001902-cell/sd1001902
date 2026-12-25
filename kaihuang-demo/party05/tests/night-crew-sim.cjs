'use strict';
// node tests/night-crew-sim.cjs index.html [--normal] [--raid=tianqing] [--gear=T0,T1,T2,T3h,T3,H3] [--sky=1.2]
//   [--class=mage] [--spec=0] [--master=8] [--skill=.62] [--seeds=45119,47030,48941] [--boss=nt_king] [--details]
// --hunterPreset --class=hunter --spec=0 --gear=T3 复现中配猎人带普通 T3 团队。
// 全队同档装备：玩家和九名集合石队友都穿所选档位的套装与散件，队友熟练度和个人水平统一设置。
// T3h 为 T2 底子换上三件 T3 套装（头、胸、腿），介于 T2 满身与 T3 满身之间。
// 每王满状态单独开战，跳过行进和杂兵，不写玩家存档。结果只用于比较版本和装备档，不代表真人胜率。
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const meetOpen=require('./meet-fill.cjs');
const {parseArgs}=require('node:util');
const root=path.resolve(__dirname,'..');
const {values:opt,positionals}=parseArgs({allowPositionals:true,options:{
  hunterPreset:{type:'boolean'},normal:{type:'boolean'},sky:{type:'string'},raid:{type:'string'},gear:{type:'string'},class:{type:'string'},spec:{type:'string'},
  master:{type:'string'},skill:{type:'string'},pow:{type:'string'},seeds:{type:'string'},boss:{type:'string'},details:{type:'boolean'}
}});
const file=positionals[0]||'index.html';
const js=fs.readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
const src=fs.readFileSync(path.join(root,'tests/heroic-gear-sim.cjs'),'utf8');
const suit=src.slice(src.indexOf('  function outfit('),src.indexOf('  function fight('));
function run(cfg){
  const {dg,heroic,gears,cls,ti,master,skill,seeds,only}=cfg;
  function kit(key,c,sp){
    if(key!=='T3h')return outfit(key,c,sp);
    const a=outfit('T2',c,sp),b=outfit('T3',c,sp);
    for(const s of ['head','chest','legs'])a.eq[s]=b.eq[s];
    return a;
  }
  if(cfg.sky) KH_SKY_NORMAL.boss=cfg.sky;
  loadGame();
  const rows=[];
  let roster;
  for(const key of gears){
    const ch=cfg.hunterPreset?khHunterPreset('seal'):kit(key,cls,ti);
    if(cfg.hunterPreset){
      assert(khHunterTrain(ch,ti));ch.eq={...ch.khFits[ti].eq};
      assert.equal(charStats(ch).flags.khOrange,'hunter'+ti);
    }
    // 只招募一次。装备档位切换不能重抽同伴姓名、职业和主修。
    SAVE.chars.length=0;addChar(ch);socWorld();
    const q={drafts:{},preferred:{},faces:new Map(),heroic};
    MEET.roster(q,dg,0);
    if(!rows.length)MEET.fill(q);
    else q.B=rows[0].crew.map((m,i)=>m?{...m}:q.B[i]);
    const crew=q.B.map(m=>m.self?null:{...m});
    for(const m of q.B)if(!m.self){
      m.x=skill;
      const profile=khBotProfile(CH,m.id,m.n,m.c,m.r,40);
      const k={eq:kit(key,m.c,m.sp).eq,lv:40,log:[],seen:[]};
      if(profile.key)(CH.khCrewGear||={})[profile.key]=k;else profile.p.kit=k;
    }
    CH.meetStone={'10_0':q.B,pick10:0};
    const order=raidBosses(dg),bosses=only?[only]:order,tests=[];
    let team=null;
    for(const boss of bosses)for(const seed of seeds){
      // 每场重设全局随机数，结果只取决于首领、种子和装备档，不受前面场次影响。
      CH.crewMem={};delete CH.khReview;reseed(seed);
      const g=newDungeon(charStats(ch),dg,seed,{heroic,from:0,done:order.slice(0,order.indexOf(boss))});
      assert(meetApply(g));
      const p=g.player,b=g.bossU.find(u=>u.mob===boss);
      for(const u of g.units)if(u.team===1&&u.kind!=='boss')u.alive=false;
      g.party.forEach((u,i)=>{
        u.x=u.px=b.x+(i%5-2)*60;u.y=u.py=b.y+120+Math.floor(i/5)*45;
        if(u!==p)u.khCrewXP[boss]=master;
      });
      if(!team){
        const bots=g.party.filter(u=>u!==p);
        team=bots.map(u=>u.il);
        const identity=JSON.stringify(bots.map(u=>[u.name,u.cls,u.tree,roleOf(u)]));
        if(roster)assert.equal(identity,roster,'换装时队伍发生变化');
        roster=identity;
      }
      p.target=b.id;g.input.pull=1;
      let n=null,shocks=0;const faults=[],bad=[],terror=[];
      while(g.t<540&&g.state==='play'&&b.alive){
        if(p.alive&&b.combat){
          if(['wolf','stone'].includes(g.night?.cast?.kind))dutyHold(p);
          botAI(g,p,TICK);
          if(g.night&&g.tick%30===0)g.input.press.push(0);
          if(g.t-b.combatT>1&&!(p.cds[p.sk[SK_SLOTS]]>0)&&(boss!=='nt_dragon'||n?.stage===1&&b.hp>b.hpMax*.86||n?.stage===4))
            g.input.press.push(SK_SLOTS);
          g.input.mx=p.mx;g.input.my=p.my;
        }
        tickG(g);
        if(g.ev.length&&g.state==='play'&&b.alive)crewEvents(g);
        for(const e of g.ev){if(e.k==='khShockWarning')shocks++;if(e.k==='ntTerrorEnd')terror.push(e.key+':'+e.hits+(e.bad?'!':''));if(e.k==='ntBrand')faults.push(e.key+'@'+Math.round(g.t-b.combatT));if(e.k==='khDuty'&&e.bad&&/^night/.test(e.task))bad.push(e.text.split(' · ')[0]+'@'+Math.round(g.t-b.combatT))}
        if(g.night)n=g.night;
        g.ev.length=0;
      }
      assert(b.combatT>0&&g.t<540,'未正常结算 '+boss+' '+seed);
      const win=!b.alive,timed=!!g.khDuty?.rage?.expired;
      tests.push({boss,seed,win,timed,enraged:!!b.enr,sec:+(g.t-b.combatT).toFixed(1),hp:+(Math.max(0,b.hp)*100/b.hpMax).toFixed(1),
        reason:win?'':timed?'狂暴超时':n?.reason||(b.enr?'狂暴后团灭':'团灭'),miss:n?.miss||0,shocks,botMis:g.party.filter(u=>u!==p).reduce((a,m)=>a+(m.mis?.hit||0),0),faults:faults.join(' '),bad:bad.join(' '),terror:terror.join(' '),alive:g.party.filter(u=>u.alive).length});
    }
    rows.push({key,il:charStats(ch).gear.il,crewIl:team,crew,tests});
  }
  return rows;
}
const dg=opt.raid||'night',heroic=!opt.normal,cls=opt.class||'mage',ti=opt.spec===undefined?0:+opt.spec;
if(opt.sky)assert(opt.normal&&dg==='tianqing'&&+opt.sky>=.5&&+opt.sky<=2,'仅用于普通天倾墟');
if(opt.hunterPreset)assert(cls==='hunter'&&[0,1,2].includes(ti),'中配模板要指定 --class=hunter --spec=0、1 或 2，--gear 指队友装备');
const cfg={dg,heroic,cls,ti,hunterPreset:opt.hunterPreset,sky:+opt.sky,gears:(opt.gear||'T2,T3h,T3,H3').split(','),master:+(opt.master??8),skill:+(opt.skill??.62),
  seeds:(opt.seeds||'45119,47030,48941').split(',').map(Number),only:opt.boss||''};
assert(['night','tianqing','youdu'].includes(dg));
assert(cfg.gears.every(k=>['T0','T1','T2','T3h','T3','H3'].includes(k)),'未知装备档');
assert(Number.isInteger(cfg.master)&&cfg.master>=0&&cfg.master<=12);
assert(cfg.seeds.every(s=>Number.isInteger(s)&&s>0));
const body=js.replace('return {open,apply,replace,chatSlots};',()=>meetOpen('roster,fill'))
  .replace('/* party05-end */',()=>suit+';globalThis.run='+run+';');
assert(body.includes('roster,fill}'),'集合石接口已变化');
// 调参用：--pow='{"normal":2.8,"heroic":2.3,"boss":{...}}' 临时替换王庭首领攻击倍率，不改游戏文件。
const powBody=opt.pow?body.replace(/const KH_NIGHT_POW = \{[\s\S]*?\} \};/,()=>'const KH_NIGHT_POW = '+JSON.stringify(JSON.parse(opt.pow))+';'):body;
assert(!opt.pow||powBody!==body,'未找到 KH_NIGHT_POW');
const disk=new Map(),node={querySelectorAll(){return []},classList:{add(){},remove(){}}};
let seed=455;const math=Object.create(Math);math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const env={assert,console,Math:math,reseed:s=>{seed=s>>>0},Date:class extends Date{static now(){return Date.parse('2026-12-18T12:00:00+07:00')}},
  window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},performance:{now:()=>0},
  document:{head:{insertAdjacentHTML(){}},querySelector(){return node},querySelectorAll(){return []}},
  localStorage:{getItem:k=>disk.get(k)??null,removeItem:k=>disk.delete(k),setItem:(k,v)=>disk.set(k,v)}};
vm.runInNewContext(powBody,env);
const rows=env.run(cfg);
for(const r of rows){
  const w=r.tests.filter(t=>t.win).length,by={};
  for(const t of r.tests){const o=by[t.boss]??={w:0,n:0};o.n++;if(t.win)o.w++}
  // 每王按「失败场数 ÷ 胜场」估算首杀前团灭次数，八王相加。某王全败记为无穷。
  const wipes=Object.values(by).reduce((a,o)=>a+(o.w?(o.n-o.w)/o.w:Infinity),0);
  const crew=r.crewIl.length?(r.crewIl.reduce((a,b)=>a+b,0)/r.crewIl.length).toFixed(1):'-';
  console.log(dg+(cfg.sky?' ×'+cfg.sky:''),heroic?'英雄':'普通',cls,ti,r.key,'玩家装等',r.il,'队友均',crew,'熟练',cfg.master,
    '击败',w+'/'+r.tests.length,'队友每场中招',(r.tests.reduce((a,t)=>a+t.botMis,0)/r.tests.length).toFixed(2),'关键失误',(r.tests.reduce((a,t)=>a+t.miss,0)/r.tests.length).toFixed(2),'超时',r.tests.filter(t=>t.timed).length,'估计团灭',Number.isFinite(wipes)?wipes.toFixed(1):'∞',
    Object.entries(by).map(([k,o])=>k.replace(/^(nt|tq|t)_/,'')+' '+o.w+'/'+o.n).join(' '));
  if(opt.details)for(const t of r.tests)console.log(' ',JSON.stringify(t));
}
