'use strict';
process.env.TZ='UTC'; // 固定虚拟世界的本地日期，让不同设备的模拟队员保持一致。
// RAID=youdu|tianqing|night BAND=0|1|2|3 SEED=45119 node tests/parity-route.cjs index.html
// 复用全程行军、首领、存档、周进度与一键指挥的实战输入。只改出发前穿的装备；限次内不能通关则保留实际卡点。
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const band=Number(process.env.BAND),raid=process.env.RAID;
assert([0,1,2,3].includes(band));assert(['youdu','tianqing','night'].includes(raid));
assert(['0','1'].includes(process.env.ZERO_ORANGE||'0'));
assert(process.env.ZERO_ORANGE!=='1'||(raid!=='night'&&band===0),'ZERO_ORANGE 仅用于幽都狱和天倾墟 BAND=0');
if(raid==='night'){
  const first=process.env.FIRST_ORANGE||'0';
  assert(first==='0'||first==='1');
  process.env.PROFILE=['t2h'+first,'t3n1','t3h1','t3max'][band];
  process.env.GRADE='0';
}else{
  // 两本共用普通单橙、英雄单橙、下一代英雄单橙和 T3 英雄双三阶。最后两档在天倾墟同属 T3。
  process.env.GRADE=String(band===3?(raid==='youdu'?2:1):Math.max(0,band-1));
  process.env.GEAR_MODE=['normal','','','max'][band];
}
process.env.PLAN='tap';
if(!process.argv.includes('--heroic'))process.argv.push('--heroic');
const attemptsCap=Number(process.env.CAP||6);
assert(Number.isSafeInteger(attemptsCap)&&attemptsCap>=1);
const route=fs.readFileSync(path.join(__dirname,'tactic-route.cjs'),'utf8');
const probe=route.split('const probe=`')[1].split('`;')[0].replaceAll("${plan}",'tap');
const extra=process.env.SINGLE||'';
assert(!extra||/^[a-z_0-9]+$/.test(extra));
function measure(){
  const seen=trial;
  if(!seen.b){
    const b=g.bossU.find(x=>x.combat&&x.alive);
    if(!b)return;
    Object.assign(seen,{b,start:b.combatT,hp:100,tank:100,danger:0,low:0,downs:0,dead:[],flags:[],chip:[],cast:{},frame:g.t,team:g.party.map(u=>[u.il||u.gear?.il,u.pow])});
  }
  const b=seen.b;
  const pct=u=>u.alive?100*u.hp/u.hpMax:0;
  const alive=g.party.filter(v=>v.alive);
  const clear=g.ev.some(e=>e.k==='clear'&&e.boss===b.mob),lost=g.state==='wipe';
  const sec=+(g.t-seen.start).toFixed(2);
  // 三祝共战一场，按任意两祝实际触发同源的时长累计，不按三条血条重复累加。
  if(g.bp?.id==='tq_chen'&&!lost&&!clear){
    const v=seen.council??={bond:0,split:0,combos:0,firstTank:null};
    if(g.bp.all.some(u=>m7Live(u)&&u.m7link))v.bond+=g.t-seen.frame;
    const record=g.bp.landPlan?.stats;
    v.split=record?.split||0;v.combos=record?.combos||0;
  }
  for(const e of g.ev){
    if(e.k==='die'){
      const v=g.byId[e.u];
      if(v?.team===0&&g.party.includes(v)){
        const tank=g.tanks.includes(v);
        if(tank)seen.downs++;
        seen.dead.push([sec,tank?'坦克':roleOf(v)==='heal'?'治疗':'输出',v.cls]);
      }
    }
    if(e.k==='khShockWarning'||e.k==='khHeroTimeout'||e.k==='bpWipe'||e.k==='enrage'||e.k==='khUnstopped'||e.k==='khDuty'&&e.bad)
      seen.flags.push([sec,e.k,e.reason||e.why||e.task||e.n||'']);
  }
  // 强制清场的最后一帧会把所有存活队员置零，不计为倒坦或正常掉血。另存完整死亡顺序。
  if(!lost){
    seen.hp=Math.min(seen.hp,g.party.reduce((a,u)=>a+pct(u),0)/g.party.length);
    seen.low=Math.max(seen.low,g.party.filter(u=>pct(u)<50).length);
    seen.tank=Math.min(seen.tank,...g.tanks.map(pct));
    if(g.tanks.some(u=>u.alive&&pct(u)<30))seen.danger+=g.t-seen.frame;
    seen.preDown=seen.downs;
    seen.preDead=seen.dead.length;
  }
  seen.frame=g.t;
  if(clear||lost){
    const diary=lost&&g.khWipe?.id===b.mob?g.khWipe:null;
    const why=g.khDuty?.rage?.expired||seen.flags.some(e=>e[1]==='khHeroTimeout')?'英雄狂暴超时':g.bpWhy||g.night?.reason||g.night?.failure||'';
    const o={id:b.mob,name:b.name,at:+g.t.toFixed(2),seconds:sec,kill:clear,hp:+seen.hp.toFixed(1),low:seen.low,tank:+seen.tank.toFixed(1),danger:+seen.danger.toFixed(2),downs:lost?seen.preDown||0:seen.downs,deaths:lost?seen.preDead||0:seen.dead.length,dead:seen.dead,why:clear?'':why,flags:seen.flags.slice(-8),left:+(b.hp/b.hpMax*100).toFixed(1),rows:diary?.rows||[],team:seen.team};
    if(seen.council){
      const down=seen.dead.slice(0,o.deaths).find(row=>row[1]==='坦克');
      o.council={...seen.council,bond:+seen.council.bond.toFixed(2),firstTank:down?.[0]??null}
    }
    console.log('FIGHT '+JSON.stringify(o));trial={};singleDone=true;
  }
}
function inspect(){
  console.log('GROUP '+JSON.stringify({party:team,order,names:order.map(id=>MOB[id].n),seed}));
}
let src=fs.readFileSync(path.join(__dirname,raid==='night'?'court-route.cjs':'land-route.cjs'),'utf8');
// ROSTER=mage|warrior|rogue|guard|healer 使用同一存档入口，按职责从实际集合石候选池组队。
// 未传 ROSTER 保留原猎人及原选人逻辑，便于复核早期战报。测试不进入客户端。
const lists={
  guard:['warrior0','paladin0','paladin1','priest1','rogue1','warrior1','hunter0','mage0','mage2','priest2'],
  healer:['warrior0','paladin0','paladin1','priest1','warrior1','rogue0','rogue1','mage0','hunter0','paladin2'],
  mage:['warrior0','paladin0','priest0','priest1','mage0','hunter0','hunter2','mage1','rogue1','priest2'],
  warrior:['paladin0','warrior0','paladin1','priest0','warrior1','rogue0','rogue1','mage0','hunter0','paladin2'],
  rogue:['warrior0','paladin0','priest1','paladin1','rogue1','warrior2','mage2','hunter1','hunter0','mage0']
};
const roster=process.env.ROSTER||'';
if(roster){
  assert(Object.hasOwn(lists,roster),'未知阵容');
  const slots=lists[roster].map(entry=>[entry.slice(0,-1),+entry.slice(-1)]);
  // 集合石按主角职责选择第一个对应位置，主坦 0、坦疗 2、输出 4。
  const lead=roster==='guard'?0:roster==='healer'?2:4;
  const [cls,spec]=slots[lead];
  function form(q,list){
    for(let i=0;i<q.S.length;i++){
      const [c,sp]=list[i],s=q.S[i];
      assert.equal(TREE[c][sp].role||'dps',s.r,'职责错位');
      if(s.self){assert(q.B[i].c===c&&q.B[i].sp===sp);continue}
      const m=q.pool.find(m=>m.c===c&&!q.B.some(t=>t&&(t.n===m.n||m.id!==undefined&&t.id===m.id)));
      assert(m,'本次集合石候选不足 '+c);
      q.B[i]={...m,sp}
    }
  }
  function audit(list,lead){
    assert.equal(q.S.findIndex(s=>s.self),lead);
    assert.equal(g.party.indexOf(p),lead);
    if(lead===0){
      assert.equal(g.tank,p);
      assert(p.sk.includes('w_taunt')&&p.sk.includes('w_wall'));
    }
    if(lead===2){
      assert.equal(g.heals[0],p);assert.equal(p.ai.heal,'tank');
      assert(p.sk.includes('pl_light')&&p.sk.includes('pl_dawn'));
    }
    for(const [i,u] of g.party.entries()){
      const [c,sp]=list[i],me=u===p;
      assert.equal(u.cls,c);assert.equal(me,i===lead);assert.equal(me?khSpec(ch).ti:u.tree,sp);
      assert.equal(roleOf(u),q.S[i].r);
      if(lead!==4)assert.equal(u.flags.khBranch,sp+1);
      if(!me){
        assert.equal(u.skill,.82);
        assert.equal(u.name,q.B[i].n);
        assert(order.every(id=>u.khCrewXP[id]===11))
      }
    }
    console.log('ROSTER '+JSON.stringify({lead:p.cls,slots:list.map(([c,sp],i)=>({cls:c,ti:sp,spec:TREE[c][sp].n,role:q.S[i].r,lead:i===lead}))}));
  }
  // 王庭新阵容也用幽都、天倾的入场配装绑定，防止集合石的备用装备混入测试。
  let fixed='';
  if(raid==='night'){
    const land=fs.readFileSync(path.join(__dirname,'land-route.cjs'),'utf8');
    const start=land.indexOf('for(const u of g.party)if(u!==p){');
    const end=land.indexOf('const baseline=new Map();',start);
    assert(start>=0&&end>start);
    fixed=land.slice(start,end);
    assert(fixed.includes('khPartyBind'));
  }
  src=src.replace("equip('hunter',0)","equip('"+cls+"',"+spec+")")
    .replace('khPartyEquip(ch,0,','khPartyEquip(ch,'+spec+',')
    .replace('ti=me?0:u.tree','ti=me?'+spec+':u.tree')
    .replace('MEET.fill(q);','('+form+')(q,'+JSON.stringify(slots)+');')
    .replace('const baseline=new Map();',fixed+'('+audit+')('+JSON.stringify(slots)+','+lead+'); const baseline=new Map();');
  assert(!src.includes("equip('hunter',0)")&&!src.includes('MEET.fill(q);')&&src.includes('function audit('))
}

const retry=`if(++tries>=${attemptsCap}){dump();console.log('BLOCKED '+order[drops.length]);throw Error('progression-limit')}`;
src=src.replace(/if\(tries>=4\)dump\(\);\s*assert\(\+\+tries<=4,[^;]+;/,retry)
 .replace('30*8500','30*20500')
 .replace('const warnings=',"("+inspect+")(); const warnings=")
 .replace('function step(){',probe+'\nlet trial={},singleDone=false;'+measure+'\nfunction step(){')
 .replace(';tickG(g);',';tickG(g);khRecordsTick(g,ch);measure();checkTactics();')
 .replace('vm.runInNewContext(body,env);',"vm.runInNewContext('(function(Math,Date,performance){'+body+String.fromCharCode(10)+'})(Math,Date,performance)',env);");
assert(src.includes('progression-limit')&&src.includes('measure();checkTactics()'));
if(extra){
 // 单独隔离后续首领。全团在战前集结，清除沿途守军，仍由游戏处理首领入场、转阶段和召唤。
 const id=JSON.stringify(extra);
 src=src.replace('const g=G=open(ch),p=g.player;',`
   const testId=${id},idx=order.indexOf(testId);assert(idx>=0);
   const g=G=newDungeon(charStats(ch),${JSON.stringify(raid)},seed,{...options(ch),from:idx,done:order.slice(0,idx)}),p=g.player;`)
   .replace('assert.equal(g.bossU.length,8);','assert.equal(g.bossU.length,8-idx);')
   .replace('for(const e of g.ev.slice())if(e.k===\'clear\')clear(e);','')
   .replace("if(g.state==='wipe'){","if(singleDone)return;if(g.state==='wipe'){")
   .replace(/  while\(g.state==='play'&&\+\+limit[\s\S]*?(?=\n}\nconst disk=)/,`
   const b=g.bossU.find(u=>u.mob===testId);assert(b);
   for(const e of g.units)if(e.team===1&&e.kind!=='boss'&&!e.sumBy)e.alive=false;
   const a=b.arena,x=a.x+(b.mob==='nt_rider'?-275:0),y=b.mob==='nt_dragon'?-823:b.mob==='nt_rider'?905:a.y+120;
   g.party.forEach((u,i)=>{u.x=u.px=x+(i%5-2)*36;u.y=u.py=y+Math.floor(i/5)*50;});
   g.region=regionAt(g.map,p.x,p.y)||g.region;
   while(g.state==='play'&&!singleDone&&++limit<30*1350){instruction(b);step()}
   assert(singleDone&&limit>60,'未能完成单王 '+testId+' '+JSON.stringify(report('结束')));
   console.log('SINGLE',testId);`);
 assert(src.includes('未能完成单王'));
}
try{new Function('require','__dirname','process',src)(require,__dirname,process)}
catch(e){if(e.message!=='progression-limit')throw e;process.exitCode=2}
