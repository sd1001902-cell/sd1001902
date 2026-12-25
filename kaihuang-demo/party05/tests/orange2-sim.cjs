'use strict';
/* 双橙改版的对照脚本。只断言装备和模拟条件，不对输出或胜率设通过线。只读本地入口，全部用内存里的临时角色。在 kaihuang-demo/party05 目录下运行：

   一、毕业整号的总输出（T3 整套、核心橙和通用橙各一阶），13 个输出主修，单体 180 秒、单体 60 秒、三目标 120 秒，后面跟着改版前的数：
     node tests/orange2-sim.cjs dps                 全部，约 2 分钟
     node tests/orange2-sim.cjs dps mage0,priest2   只量几个（职业加第几系，从 0 数）

   同面板套装：node tests/orange2-sim.cjs suits mage2,priest2 --n=16
   可省略主修列表跑全部输出。每档保持六件实装，只变更激活效果，单体 180 秒。T3 使用旧号武器的静态面板，橙武特效封存。
   “四到六”按总秒伤比计算，“六件占比”只统计六件独立来源，不含连带的额外施法。

   按首领血量分段：node tests/orange2-sim.cjs phases warrior1,warrior2 --gear=H3x --n=16 --seconds=180
   T0 五人装、T1/T2/T3 普通六件、H3 英雄六件都不带橙装，H3x 另配双三阶橙。用 --html=旧入口 对照同种子。

   二、团本胜率。每一场都是全新的浏览器环境、全新的一队集合石路人，玩家由电脑代打冰法，和改版前的基线同一套名单和种子：
     node tests/orange2-sim.cjs raid nt_rider --n=24              用当前代码里的数值打 24 场，约 1 分半
     node tests/orange2-sim.cjs raid nt_rider --n=24 --from=24    接着打后面 24 场，换一批队伍
     node tests/orange2-sim.cjs raid nt_rider --n=24 --row=1.63,1.26,1.40 [--enrage=172]
                                                                  试算：临时换掉 KH_RAID_BALANCE 里英雄难度的 [生命,普攻,机制]，不改文件
     --gear=T1|T2|T3|H3 全队装备，不写就是幽都 T1、天倾墟 T2、王庭 T3。--normal 打普通难度。--html= 换别的构建。
   两个核的机器可以开两个终端，用 --from 错开。胜率的抽样误差不小：24 场约正负十个百分点，定稿前每个首领至少看 48 场。 */
process.env.TZ=process.env.TZ||'Asia/Ho_Chi_Minh';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const meetOpen=require('./meet-fill.cjs');
const opt={},pos=[];
for(const a of process.argv.slice(2)){const m=/^--([a-z]+)(?:=(.*))?$/.exec(a);if(m)opt[m[1]]=m[2]??'1';else pos.push(a)}
const file=path.resolve(opt.html||'index.html'),html=fs.readFileSync(file,'utf8');
const found=/<script>([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/.exec(html);
if(!found)throw Error('未找到游戏入口');
const wear=fs.readFileSync(path.join(__dirname,'heroic-gear-sim.cjs'),'utf8');
const outfit=wear.slice(wear.indexOf('  function outfit('),wear.indexOf('  function fight('));
// 集合石的选人函数在它自己的闭包里，跑之前露出来
const source=found[1].replace('return {open,apply,replace,chatSlots};',()=>meetOpen('roster,fill'));

// 一个全新的环境，在游戏私有作用域里跑 body，返回它的结果
function play(body,arg,timeout=600000){
  const disk=new Map([['kh_party05_tut_raid','1'],['kh_party05_tut_night','4']]);let seed=4111;
  const math=Object.create(Math);math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const now=new Date('2026-12-22T20:30').getTime();
  const el=()=>({style:{setProperty(){},removeProperty(){}},classList:{toggle(){},add(){},remove(){},contains(){return false}},dataset:{},
    textContent:'',innerHTML:'',value:'',children:[],childNodes:[],insertBefore(){},appendChild(){},append(){},remove(){},replaceChildren(){},
    querySelector(){return null},querySelectorAll(){return []},closest(){return null},setAttribute(){},getAttribute(){return null},
    removeAttribute(){},insertAdjacentHTML(){},getContext(){return null},getBoundingClientRect(){return {left:0,top:0,width:0,height:0}},addEventListener(){},focus(){},blur(){},click(){}});
  const env={assert:require('node:assert/strict'),console,Math:math,ARG:arg,reseed:s=>{seed=s>>>0},result:null,performance:{now:()=>0},
    localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,String(v)),removeItem:k=>disk.delete(k),key:i=>[...disk.keys()][i]??null,get length(){return disk.size}},
    Date:class extends Date{constructor(...a){super(...(a.length?a:[now]))}static now(){return now}},
    window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){}})},setInterval(){},clearInterval(){},setTimeout(){},clearTimeout(){},requestAnimationFrame(){},
    document:{hidden:true,head:{appendChild(){},insertAdjacentHTML(){}},body:el(),documentElement:el(),createElement:()=>el(),getElementById:()=>el(),querySelector:()=>el(),querySelectorAll(){return []},addEventListener(){}},
    navigator:{userAgent:'test',onLine:true},location:{search:'',href:'',origin:'',pathname:'/'},crypto:globalThis.crypto,TextEncoder,TextDecoder,URL,URLSearchParams,Blob:globalThis.Blob,atob,btoa,structuredClone};
  new vm.Script(source.replace('/* party05-end */',()=>'globalThis.result=(()=>{'+outfit+'\nreturn ('+body.toString()+')(ARG)})();'),{filename:path.basename(file)}).runInNewContext(env,{timeout});
  return env.result
}

/* ---------- 一、总输出 ---------- */
// 改版前（main 7320569，T3 套装 + 橙武 + 旧橙装）的同口径结果
const BEFORE={warrior1:[23251,23198,34447],warrior2:[25093,24662,37602],paladin2:[20068,23796,34495],hunter0:[17720,17106,27717],hunter1:[19616,18887,23874],hunter2:[16557,17543,26776],
  rogue0:[17323,16969,23260],rogue1:[17689,17770,31964],rogue2:[16181,15812,25656],priest2:[15125,17821,22143],mage0:[20485,21379,29279],mage1:[20722,22848,29637],mage2:[16533,20373,31714]};
function dpsOne(arg){
  loadGame();mobAI=()=>{};
  const ch=outfit('T'+(arg.tier??3),arg.cls,arg.ti);ch.name='检查员';ch.lv=40;addChar(ch);CH=ch;
  if(arg.phases){
    if(arg.tier)ch.eq.weapon='set'+arg.tier+'_'+arg.cls+'_weapon';
    if(arg.heroic)for(const slot of SLOTS)ch.eq[slot]=khHeroItemId(ch.eq[slot]);
    if(arg.dual)for(const id of [khOrangeId(arg.cls,arg.ti),khOrangeComId(arg.cls)]){
      ch.eq[ITEM[id].slot]=id;(ch.khOrT||={})[id]=3;
    }
    for(const slot of SLOTS)assert(khCanSlot(ch,ITEM[ch.eq[slot]],slot),ch.eq[slot]);
  }else if(!arg.tier||arg.dual){
    const core=khOrangeId(arg.cls,arg.ti);ch.eq[ITEM[core].slot]=core;
    if(typeof khOrangeComId==='function'){const com=khOrangeComId(arg.cls);ch.eq[ITEM[com].slot]=com}
  }
  let stats=charStats(ch),six=0;
  const bands=[0,0,0,0];
  function run(secs,n,seed){
    const g=baseG('field',seed,{auto:false});g.khBasic=false;g.calm=0;g.pull=true;g.manual=true;
    if(arg.tier||arg.phases)g.led=ledNew();
    const p=mkHero(g,stats,0,0,true),es=[];
    for(let i=0;i<n;i++){
      const e=mkMob(g,i?'tq_panzu':'t_fei',40,i?Math.cos(i*2.1)*45:0,i?Math.sin(i*2.1)*45:0,{face:0});
      e.kind=i?'mob':'boss';e.combat=true;e.hp=e.hpMax=1e10;e.def=Object.assign({},e.def,{prio:undefined});es.push(e)
    }
    const b=es[0];g.boss=b;p.target=b.id;
    p.x=p.px=CLS[p.cls].auto?.melee?-(b.r+p.r+8):p.cls==='hunter'?-280:-140;if(p.pet)p.pet.x=p.pet.px=p.x-30;
    for(const c of CLS_LIST)g.pb[CLS[c].buff]=secs+30;
    const frames=Math.round(secs/TICK);
    for(let i=0;i<frames&&p.alive;i++){
      const hp=1-(arg.phases?i+.5:i)/frames,prev=p.dmg;
      for(const e of es)e.hp=Math.round(e.hpMax*hp);      // 血量匀着往下掉，斩杀线和残血加成都走得到
      soloAI(g,p,TICK);if(g.t>1&&!(p.cds[p.sk[SK_SLOTS]]>0))g.input.press.push(SK_SLOTS);
      g.input.mx=p.mx;g.input.my=p.my;tickG(g);g.ev.length=0;
      if(arg.phases)bands[hp>=.30?0:hp>=.20?1:hp>=.10?2:3]+=p.dmg-prev;
    }
    if(arg.phases)assert(p.alive&&Math.abs(g.t-secs)<.001);
    if(arg.tier||arg.phases){
      const d=g.led.m[p.id]?.d||{};
      assert(Math.abs(p.dmg-Object.values(d).reduce((a,b)=>a+b,0))<.001);
      six+=(d.khsu6||0)/g.t;
    }
    return p.dmg/g.t
  }
  if(arg.phases){
    const f=stats.flags;
    assert.equal(f.khSu6||0,arg.tier);assert(!f.khLegend);
    assert.equal(f.khOrT||0,arg.dual?3:0);assert.equal(f.khOrComT||0,arg.dual?3:0);
    for(let i=0;i<arg.n;i++)run(arg.seconds,1,45119+1911*i);
    const [a,b,c,d]=bands.map(v=>v/(arg.seconds*arg.n));
    return [a+b+c+d,a/.7,(b+c+d)/.3,b/.1,c/.1,d/.1].map(Math.round)
  }
  if(arg.tier){
    const full=stats;
    assert.equal(full.flags.khSu6,arg.tier);
    assert(!full.flags.khLegend);
    assert.equal(full.flags.khOrT||0,arg.dual?1:0);
    assert.equal(full.flags.khOrComT||0,arg.dual?1:0);
    const mean=[0,2,4,6].map(n=>{
      const counts=[0,0,0,0];counts[arg.tier]=n;
      stats=charStats(ch,true);khApplySets(stats,ch,counts);
      assert.equal(stats.flags.khSuC?.[arg.tier]||0,n);
      assert.equal(stats.power,full.power);assert.equal(stats.crit,full.crit);
      let total=0;
      for(let i=0;i<arg.n;i++)total+=run(180,1,45119+1911*i);
      if(n!==6)assert.equal(six,0);
      return total/arg.n
    });
    return {mean,share:six/arg.n/mean[3]}
  }
  const row=[[180,1],[60,1],[120,3]].map(([secs,n])=>{let d=0;for(let i=0;i<4;i++)d+=run(secs,n,45119+1911*i)/4;return Math.round(d)});
  return {n:TREE[arg.cls][arg.ti].n,row:row.join(',')}
}

/* ---------- 二、团本 ---------- */
// 改版前全队同档装备的英雄胜率，2026-12-24 量的
const RAID_BEFORE={nt_gargoyle:83,nt_wolf:100,nt_count:96,nt_witch:38,nt_rider:47,nt_siren:100,nt_king:56,tq_chiyou:31};
function raidOne(arg){
  loadGame();
  const {boss,dg,gear,heroic,seed,rseed}=arg;
  if(arg.row){const row=arg.row.split(',').map(Number),was=khRaidBalance;khRaidBalance=(id,h)=>h===heroic&&id===boss?row:was(id,h)}
  if(arg.enrage)KH_HEROIC.enrage[boss]=+arg.enrage;
  // 组队：玩家冰法，其余九人从集合石里按空位招，全队同一档装备、对这个首领熟练
  reseed(rseed);
  const ch=outfit(gear,'mage',1);ch.name='检查员';SAVE.chars.length=0;addChar(ch);CH=ch;socWorld();
  const q={drafts:{},preferred:{},faces:new Map(),heroic};
  MEET.roster(q,dg,0);MEET.fill(q);
  if(q.B.some(m=>!m))throw Error('没组满');
  for(const m of q.B)if(!m.self){
    const who=khBotProfile(CH,m.id,m.n,m.c,m.r,40),kit={eq:outfit(gear,m.c,m.sp).eq,lv:40,log:[],seen:[]};
    if(who.key)(CH.khCrewGear||={})[who.key]=kit;else who.p.kit=kit
  }
  CH.meetStone={'10_0':q.B,pick10:0};CH.crewMem={};delete CH.khReview;
  reseed(seed);
  const order=raidBosses(dg),g=G=newDungeon(charStats(CH),dg,seed,{heroic,from:0,done:order.slice(0,order.indexOf(boss))});
  if(!meetApply(g))throw Error('集合石阵容没用上');
  for(const u of g.party)if(u!==g.player)(u.khCrewXP||(u.khCrewXP={}))[raidCrewId(boss)]=6;
  // 跳过路上的小怪，全队放到首领脚下
  const b=g.bossU.find(u=>u.mob===boss),p=g.player;
  for(const u of g.units)if(u.team===1&&u.kind!=='boss')u.alive=false;
  g.party.forEach((u,i)=>{u.x=u.px=b.x+(i%5-2)*60;u.y=u.py=b.y+120+Math.floor(i/5)*45});
  g.region=g.map.regions.find(r=>r.id===b.arena.reg)||g.region;
  p.target=b.id;g.input.pull=1;
  for(let i=0;i<60&&!b.combat;i++){tickG(g);crewEvents(g);g.ev.length=0}
  let deaths=0,n=null;const from=new Map(g.party.map(u=>[u.id,u.dmg]));
  while(g.t-(b.combatT||g.t)<600&&g.state==='play'&&b.alive){
    if(p.alive&&b.combat){      // 玩家用队友那套走位和出手，相当于操作熟练
      if(['wolf','stone'].includes(g.night?.cast?.kind))dutyHold(p);
      botAI(g,p,TICK);
      if(g.night&&g.tick%30===0)g.input.press.push(0);
      if(g.t-b.combatT>1&&!(p.cds[p.sk[SK_SLOTS]]>0)&&(b.mob!=='nt_dragon'||g.night?.stage===1&&b.hp>b.hpMax*.86||g.night?.stage===4))g.input.press.push(SK_SLOTS);
      g.input.mx=p.mx;g.input.my=p.my
    }
    tickG(g);if(g.ev.length&&g.state==='play'&&b.alive)crewEvents(g);
    if(g.night)n=g.night;
    for(const e of g.ev)if(e.k==='die'&&g.byId[e.u]?.team===0)deaths++;
    g.ev.length=0
  }
  const t=g.t-(b.combatT||g.t),win=!b.alive;let dmg=0;for(const u of g.party)dmg+=u.dmg-from.get(u.id);
  return {win,t:Math.round(t),hp:Math.round(Math.max(0,b.hp)*100/b.hpMax),deaths,dps:Math.round(dmg/Math.max(1,t)),
    why:win?'':g.state==='play'?'没打完':g.khDuty?.rage?.expired?'狂暴超时':(n?.reason||'团灭').slice(0,8)}
}

if(pos[0]==='dps'){
  const all=Object.keys(BEFORE),who=pos[1]?pos[1].split(','):all;
  console.log('主修　单体180秒　单体60秒　三目标120秒（括号里是比改版前多百分之几）');
  for(const k of who){
    if(!all.includes(k)){console.log(k+' 不是输出主修，可以量的有 '+all.join(' '));continue}
    const r=play(dpsOne,{cls:k.slice(0,-1),ti:+k.slice(-1)}),row=r.row.split(',').map(Number);
    console.log(k.padEnd(9),r.n,row.map((v,i)=>v+'（'+(v>=BEFORE[k][i]?'+':'')+((v/BEFORE[k][i]-1)*100).toFixed(0)+'%）').join('　'))
  }
}else if(pos[0]==='phases'){
  const n=+(opt.n||16),seconds=+(opt.seconds||180),gear=opt.gear||'T3';
  if(![seconds,n].every(x=>Number.isSafeInteger(x)&&x>0)||!/^(T[0-3]|H3x?)$/.test(gear))throw Error('请检查秒数、场次和装备档位');
  console.log('主修 装备 整场 100-30% 30-0% 30-20% 20-10% 10-0%（各段秒伤，'+n+' 场，每场 '+seconds+' 秒）');
  for(const k of pos[1]?pos[1].split(','):Object.keys(BEFORE)){
    if(!Object.hasOwn(BEFORE,k))throw Error('未知输出主修 '+k);
    const row=play(dpsOne,{cls:k.slice(0,-1),ti:+k.slice(-1),phases:true,tier:+gear[1],heroic:gear[0]==='H',dual:gear.endsWith('x'),n,seconds});
    console.log(k,gear,...row)
  }
}else if(pos[0]==='suits'){
  const n=+(opt.n||16),who=pos[1]?pos[1].split(','):Object.keys(BEFORE);
  if(!Number.isSafeInteger(n)||n<1)throw Error('需要正整数场次');
  const pct=x=>(x*100).toFixed(1)+'%';
  console.log('主修 档位 橙装 关闭 二件 四件 六件 整套增幅 四到六 六件占比（每格 '+n+' 场）');
  for(const k of who){
    if(!Object.hasOwn(BEFORE,k))throw Error('未知输出主修 '+k);
    for(const [tier,dual] of [[1,false],[2,false],[3,false],[3,true]]){
      const {mean,share}=play(dpsOne,{cls:k.slice(0,-1),ti:+k.slice(-1),tier,dual,n});
      console.log(k,'T'+tier,dual?'双一阶':'无橙',...mean.map(Math.round),pct(mean[3]/mean[0]-1),pct(mean[3]/mean[2]-1),pct(share))
    }
  }
}else if(pos[0]==='raid'&&pos[1]){
  const boss=pos[1],dg=boss.startsWith('nt_')?'night':boss.startsWith('tq_')?'tianqing':'youdu',gear=opt.gear||{night:'T3',tianqing:'T2',youdu:'T1'}[dg];
  const N=+(opt.n||24),off=+(opt.from||0),rows=[],why={};
  for(let i=off;i<off+N;i++){
    const r=play(raidOne,{boss,dg,gear,heroic:!opt.normal,seed:45119+i*1911,rseed:1000+i*37,row:opt.row,enrage:opt.enrage});
    rows.push(r);if(!r.win)why[r.why]=(why[r.why]||0)+1;
    console.log('第',i,'场',r.win?'胜':'负 '+r.why+' 剩 '+r.hp+'%',r.t+' 秒','倒 '+r.deaths,'全队秒伤 '+r.dps)
  }
  const w=rows.filter(r=>r.win).length,avg=k=>rows.reduce((a,r)=>a+r[k],0)/N;
  console.log('合计',boss,gear,opt.row?'试算 '+opt.row:'当前数值','胜 '+w+'/'+N+'（'+Math.round(w*100/N)+'%）','倒 '+avg('deaths').toFixed(1)+'/场','全队秒伤 '+Math.round(avg('dps')),
    Object.entries(why).map(([k,v])=>k+' '+v).join('、')||'全胜',!opt.normal&&!opt.gear&&RAID_BEFORE[boss]?'｜改版前 '+RAID_BEFORE[boss]+'%':'')
}else console.log('用法见文件开头：node tests/orange2-sim.cjs dps [主修,...] 或 raid 首领 [--n=24] [--from=0] [--row=生命,普攻,机制]');
