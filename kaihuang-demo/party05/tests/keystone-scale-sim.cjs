'use strict';
// node tests/keystone-scale-sim.cjs [index.html] [配装=T2,T3,H3] [层数=2,5,10,15] [每本次数=2] [本=全部] [职责=dps/tank/heal]（用 all 指所有副本）
// 文档里的平衡表用每本 5 次：node tests/keystone-scale-sim.cjs index.html T1,T2,T3,H3 2,5,10,15 5（四档分开跑可以并行）。
// 环境变量 KS_TUNE='{"hpGrow":1.05}' 临时改 KH_KEYSTONE 试数值，KS_DIAG=1 打出每一趟的词缀、团灭在哪一区、每区用时。
// 高层对照：KS_PROFILE=marks KS_DIAG=1 node tests/keystone-scale-sim.cjs index.html T3 20,15 4 all dps
// 再以 KS_PROFILE=fire 重跑。各地图、层数、主修使用相同的四组种子和词缀；不传 KS_PROFILE 沿用旧版。
// G:A 是刚满级绿装、未练熟的申请人，按分优先。其余档沿用满熟练标尺。
// 山海秘境层数平衡：玩家（默认法师）和四个电脑队友穿同一档配装（T1、T2、T3 团本套，H3 英雄团本），队友在五个本所有词缀上熟练度满级，
// 全程托管（玩家位也让电脑打），团灭了就本区重来。每个本每层跑几次（每次换随机种子和本周词缀），输出平均用时、限时率、团灭。
// 用时超过限时三倍还没打完算没打通（相当于放弃）。只用内存存档和临时角色。
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const [file='index.html',gearArg='T2,T3,H3',lvArg='2,5,10,15',runsArg='2',dgArg='',roleArg='dps']=process.argv.slice(2);
assert(['dps','tank','heal'].includes(roleArg));
const profile=process.env.KS_PROFILE||'';
assert(!profile||roleArg==='dps'&&['marks','fire'].includes(profile),'KS_PROFILE 仅支持 dps 的 marks / fire');
const gears=gearArg.split(','), levels=lvArg.split(',').map(Number), runs=+runsArg;
// 配装写「玩家:队友」可以分开配，队友写 G 是招来时的原装（绿装起步）；只写一个就是五个人同一档。
assert(gears.every(g=>{const [a,b=a]=g.split(':');return ['G','T0','T1','T2','T3','H3'].includes(a)&&['T0','T1','T2','T3','H3','G','A'].includes(b)}),'配装 G 绿装起步、T0、T1、T2、T3、H3，队友可选 A 从申请人按分优先');
assert(levels.every(l=>Number.isInteger(l)&&l>=2&&l<=20)&&Number.isInteger(runs)&&runs>0);
const js=fs.readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(js,'未找到 05 程序');
const src=fs.readFileSync(path.join(root,'tests/heroic-gear-sim.cjs'),'utf8');
const suit=src.slice(src.indexOf('  function outfit('),src.indexOf('  function fight('));
assert(suit.includes('function outfit('),'heroic-gear-sim.cjs 里找不到 outfit');

function sim(){
  loadGame();socWorld();
  if(TUNE)Object.assign(KH_KEYSTONE,JSON.parse(TUNE));
  const dgs=dgArg&&dgArg!=='all'?dgArg.split(','):KS_DG.slice(), out=[];
  for(const gear of gears){
    const [pg,bg=pg]=gear.split(':');
    const cls={tank:'warrior',heal:'priest',dps:profile==='marks'?'hunter':'mage'}[roleArg],ch=outfit(pg==='G'?'T0':pg,cls,0);
    if(pg==='G')ch.eq=khGuildStarter({c:cls},LV_CAP);
    addChar(ch);CH=ch;assert.equal(roleOfChar(ch),roleArg);
    const il=charStats(ch).gear.il;
    for(const lv of levels){
      const row={gear,role:roleArg,il:+il.toFixed(1),bil:0,lv,runs:0,win:0,inTime:0,time:0,wipes:0,wipeRuns:0,deaths:0,up:0,per:{}};
      for(const dg of dgs){
        const per=row.per[dg]={runs:0,win:0,inTime:0,time:0,wipes:0,limit:ksLimit(dg,lv)};
        for(let j=0;j<runs;j++){
          const wk=(j+(profile?0:lv))%8, t=Date.UTC(2027,0,4)+wk*6048e5;
          const seed=profile?45119+j*1911:7001+j*131+lv*17+dg.length;
          const r=once(ch,bg,dg,lv,ksAffixes(lv,t),seed);
          row.bil=r.bil;
          for(const o of [row,per]){o.runs++;o.wipes+=r.wipes;if(r.win){o.win++;o.time+=r.time;if(r.inTime)o.inTime++}}
          if(r.wipes)row.wipeRuns++;row.deaths+=r.deaths;row.up+=r.up;
        }
      }
      if(profile)row.profile=profile;
      out.push(row);
      const pct=(a,b)=>b?Math.round(100*a/b)+'%':'-';
      console.log(roleArg,gear,'装等',row.il,'队友',row.bil,'·',lv,'层','· 通关',pct(row.win,row.runs),'限时',pct(row.inTime,row.runs),
        '· 平均用时',row.win?Math.round(row.time/row.win):'-','秒 · 团灭',(row.wipes/row.runs).toFixed(2),'次/趟',
        '有团灭的趟数',pct(row.wipeRuns,row.runs),'· 倒地',(row.deaths/row.runs).toFixed(1),'次/趟');
      console.log('   '+Object.entries(row.per).map(([d,p])=>d+' '+(p.win?Math.round(p.time/p.win):'-')+'/'+p.limit+'s 限时'+p.inTime+'/'+p.runs+' 灭'+p.wipes).join(' · '));
    }
  }
  console.log('JSON '+JSON.stringify(out.map(({per,...r})=>({...r,per:Object.fromEntries(Object.entries(per).map(([d,p])=>[d,{...p,avg:p.win?Math.round(p.time/p.win):null}]))}))));

  function once(ch,gear,dg,lv,aff,seed){
    CH.crewMem={};CH.khCrewGear={};
    const g=G=newDungeon(charStats(ch),dg,seed,{auto:true,ks:{lv,aff}}), K=g.ks;
    if(gear==='A'){
      ch.keystone={dg,lv,wk:weekKey(clock.now)};
      const apps=ksApplicants().slice().sort((a,b)=>b.score-a.score);
      const team=[];
      for(const r of ksNeedRoles()){
        const a=apps.find(x=>x.r===r&&!team.includes(x.i));
        if(a)team.push(a.i);
      }
      ksTeamApply(g,team);
    }
    for(const u of g.party)if(u.kind==='bot'&&gear!=='A'){
      const profile=khBotProfile(CH,u.soc,u.name,u.cls,u.race,LV_CAP);
      if(gear!=='G'){
        const kit={eq:outfit(gear,u.cls,u.tree|0).eq,lv:LV_CAP,log:[],seen:[]};
        if(profile.key)CH.khCrewGear[profile.key]=kit;else profile.p.kit=kit;
      }
      khGuildBind(u,true);
      const m=crewMem(u.name).ksm={};
      for(const d of KS_DG)for(const a of Object.keys(KS_AFF))m[d+'_'+a]=KH_MASTERY_CAP;
      u.ksName=null;
    }
    let wipes=0,deaths=0,enr=0,st=g.t;const at=[],segs=[];
    const cap=K.limit*3;
    for(let n=0;n<400000&&!g.result;n++){
      tickG(g);
      if(DIAG)for(const e of g.ev){
        if(e.k==='enrage')enr++;
        if(e.k==='clear')segs.push(g.stageI+':'+Math.round(g.t-st));
        if(e.k==='stage')st=g.t;
        if(e.k==='soaked')console.log('震地分摊',seed,lv,Math.round(g.t),'秒',e.n,'人');
      }
      if(g.state==='wipe'){wipes++;at.push(g.stageI+'@'+Math.round(g.t-st));retryStage(g)}
      g.ev.length=0;
      if(ksTime(g)>cap)break;
    }
    deaths=K.deaths;const bots=g.party.filter(u=>u.kind==='bot'),bil=+(bots.reduce((a,u)=>a+(u.il||0),0)/bots.length).toFixed(1);
    if(DIAG)console.log('  ',gear,dg,lv,aff.join('+'),Math.round(ksTime(g)),g.result||'没打完','灭',wipes,'在',at.join(','),'倒地',K.deaths,'狂暴',enr,'分段',segs.join(' '));
    if(g.result!=='win'||!K.res)return {win:false,wipes,deaths,time:ksTime(g),inTime:false,up:-1,bil};
    return {win:true,wipes,deaths,time:K.res.time,inTime:K.res.inTime,up:K.res.up,bil};
  }
}

const disk=new Map([['kh_party05_tut_raid','1'],['kh_party05_tut_night','4']]);
const clock={now:new Date(2027,0,6,20,30).getTime()};
const math=Object.create(Math);let seed=4091;
math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const env={TANKC:process.env.KS_TANK||'warrior',AGGRO:!!process.env.KS_AGGRO,assert,console,Math:math,gears,levels,runs,dgArg,roleArg,profile,clock,DIAG:!!process.env.KS_DIAG,TUNE:process.env.KS_TUNE||'',performance:{now:()=>0},
  Date:class extends Date{constructor(...a){super(...(a.length?a:[clock.now]))}static now(){return clock.now}},
  window:{addEventListener(){}},setInterval(){},document:{hidden:true,querySelectorAll(){return []},head:{insertAdjacentHTML(){}}},
  localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)}};
// KS_TANK=paladin：电脑坦克换成守誓圣骑（默认铁壁战士）；KS_AGGRO=1：另外统计小怪打坦克 / 打别人的时间和伤害、倒地发生在哪种怪身上
const aggro=`
if(TANKC==='paladin'){const _bs=botSheet;botSheet=function(cls,lv,fac,name){return cls==='warrior'?_bs('paladin',lv,fac,name||'铁卫'):_bs(cls,lv,fac,name)}}
const KSP={dmg:{},deaths:{},tgt:{}};
if(AGGRO){
  const kind=e=>e.ksWave?'wave':e.ksOpt?'opt':e.kind==='boss'||e.sumBy?'boss':'main', side=u=>roleOf(u)==='tank'?'_T':'_X', add=(o,k,v)=>{o[k]=(o[k]||0)+v};
  const _dd=dealDmg;dealDmg=function(G,src,tg,amt,o){const r=_dd.apply(this,arguments);if(G.ks&&src&&src.team===1&&tg&&tg.team===0&&r)add(KSP.dmg,kind(src)+side(tg),r<0?-r-1:r);return r};
  const _kk=ksKill;ksKill=function(G,u){if(G.ks&&u.team===0&&G.party.indexOf(u)>=0){const fo=G.units.filter(e=>e.team===1&&e.alive&&e.combat);add(KSP.deaths,(fo.some(e=>e.ksWave)?'wave':fo.some(e=>e.kind==='boss')?'boss':fo.some(e=>e.ksOpt)?'opt':'main')+side(u),1)}return _kk.apply(this,arguments)};
  const _tg=tickG;tickG=function(G){const r=_tg.apply(this,arguments);if(G.ks)for(const e of G.units)if(e.team===1&&e.alive&&e.combat&&e.kind!=='boss'&&!e.sumBy){const t=G.byId[e.target];if(t)add(KSP.tgt,kind(e)+side(t),1)}return r};
}`;
const aggroOut=`;if(AGGRO){const t=KSP.tgt,X=['main','wave','opt'].reduce((a,p)=>a+(t[p+'_X']||0),0),T=['main','wave','opt'].reduce((a,p)=>a+(t[p+'_T']||0),0),d=KSP.deaths,all=Object.values(d).reduce((a,b)=>a+b,0),trash=Object.entries(d).filter(([k])=>!k.startsWith('boss')).reduce((a,[,v])=>a+v,0);console.log('小怪打别人的时间 '+Math.round(100*X/Math.max(1,X+T))+'% · 倒地 '+all+' 次里小怪造成 '+trash+' 次');console.log('KSP '+JSON.stringify(KSP))}`;
const body='KS_ON=true;'+aggro+suit+'('+sim.toString()+')();'+aggroOut;
new vm.Script(js.replace('/* party05-end */',()=>'(function(){'+body+'\n})();'),{filename:file}).runInNewContext(env);
