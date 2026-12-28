'use strict';
/* 英雄首领跨档对照。每个编号重新招募一队，所有档位复用该阵容和战斗种子。
   node tests/raid-progression-sim.cjs tq_chiyou --n=12
   node tests/raid-progression-sim.cjs nt_dragon --gear=T3,H3,H3x,H3x/T2 --from=12 --n=4 --details
   --gear 的每项为 玩家/队友，省略后半表示同档。T1~T3 普通，H1~H3 英雄，均六件、配同档散件。
   S1~S3 只升六个套装部位，其他部位保持同档普通。基础档玩家和队友均无橙。后缀 c 表示一阶专精核心。
   T3x、S3x、H3x 在各自装备上加入双三阶橙，玩家实穿两件，队友靠通关履历激活。
   默认冰法、熟练代打。--role=hunter0 换主修，--normal 改普通首领。
   --basic 玩家只开基础自动且无手动输入。触发闲置撤退时单列，避免误判为团灭。
   --check 只核对进战配置，--details 输出每人实穿及橙装，--html=文件 指定构建。
   自制满级角色、固定时钟、内存存档。单独接敌，跳过小怪，结果只用于同口径比较。 */
process.env.TZ='Asia/Ho_Chi_Minh';
const {readFileSync}=require('node:fs'),{Script}=require('node:vm'),assert=require('node:assert/strict');
const meetOpen=require('./meet-fill.cjs');
const {values:opt,positionals}=require('node:util').parseArgs({allowPositionals:true,options:{
  n:{type:'string',default:'1'},from:{type:'string',default:'0'},html:{type:'string',default:'index.html'},
  role:{type:'string',default:'mage1'},gear:{type:'string',default:'T1,H1,T2,H2,T3,H3,T3x,H3x'},
  details:{type:'boolean'},check:{type:'boolean'},basic:{type:'boolean'},normal:{type:'boolean'}
}});
const [boss]=positionals,n=Number(opt.n),start=Number(opt.from),groups=opt.gear.split(',');
assert(positionals.length===1,'用法见文件开头。需要首领编号，例如 tq_chiyou');
assert(Number.isSafeInteger(start)&&start>=0&&Number.isSafeInteger(n)&&n>0&&Number.isSafeInteger(start+n));
assert(groups.every(k=>/^(?:[TSH][123]c?|[TSH]3x)(?:\/(?:[TSH][123]c?|[TSH]3x))?$/.test(k))&&new Set(groups).size===groups.length,'请检查 --gear');
const game=readFileSync(opt.html,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(game?.includes('return {open,apply,replace,chatSlots}'),'未找到游戏或集合石入口');
const script=new Script(game.replace('return {open,apply,replace,chatSlots};',()=>meetOpen('roster,fill'))
  .replace('/* party05-end */',()=> 'globalThis.result=('+simulate.toString()+')(ARG);'),{filename:opt.html});

function play(arg){
  const disk=new Map([['kh_party05_tut_raid','1'],['kh_party05_tut_night','4']]);
  const math=Object.create(Math),now=new Date('2026-12-25T20:30').getTime();
  let seed=4111;
  math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const el=()=>({style:{setProperty(){},removeProperty(){}},classList:{toggle(){},add(){},remove(){},contains(){return false}},
    dataset:{},textContent:'',innerHTML:'',children:[],appendChild(){},remove(){},querySelector(){return null},querySelectorAll(){return []},
    insertAdjacentHTML(){},getContext(){return null},addEventListener(){}});
  const env={assert,console,Math:math,ARG:arg,reseed:s=>{seed=s>>>0},performance:{now:()=>0},
    localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,String(v)),removeItem:k=>disk.delete(k)},
    Date:class extends Date{constructor(...a){super(...(a.length?a:[now]))}static now(){return now}},
    window:{addEventListener(){}},setInterval(){},clearInterval(){},setTimeout(){},clearTimeout(){},requestAnimationFrame(){},
    document:{hidden:true,head:el(),body:el(),documentElement:el(),createElement:el,getElementById:el,querySelector:el,querySelectorAll(){return []},addEventListener(){}},
    navigator:{userAgent:'test'},location:{search:'',href:'',origin:'',pathname:'/'},structuredClone,URLSearchParams,URL,TextEncoder,TextDecoder,atob,btoa};
  script.runInNewContext(env,{timeout:300000});
  return env.result;
}

function simulate({i,boss,gear,role,normal,basic,check,details}){
  loadGame();
  const dg=['youdu','tianqing','night'].find(d=>raidBosses(d).includes(boss));
  assert(dg,'无此团本首领 '+boss);
  const [player,crew=player]=gear.split('/'),cls=role.slice(0,-1),ti=+role.slice(-1);
  assert(TREE[cls]?.[ti],'无此主修 '+role);
  // 与 heroic-gear-sim 用同档饰品，武器从职业散件掉落池选取，英雄档每个部位都校验英雄标记。
  function equipment(code,cls,ti,self){
    const tier=+code[1],at=CLS[cls].at,a={cloth:0,leather:1,plate:2}[at];
    const extra=[null,
      {wrist:'k6_t_yong_wrist_'+a,neck:'k6_t_taotie_neck_0',back:'k6_t_yong_back_0',ring2:'r4_ring',trinket2:'r4_trk'},
      {wrist:'k6_tq_chiyou_wrist_'+a,neck:'k6_tq_gonggong_neck_0',back:'k6_tq_chiyou_back_0',ring2:'q8_ring',trinket2:'q8_trk'},
      {wrist:'nt_dragon_wrist'+at,neck:'nt_dragon_neck',back:'nt_dragon_back',ring2:'rare6_nt_king',trinket:'nt_dragon_trinket',trinket2:'nt_rider_trinket'}
    ][tier];
    const eq={},who={cls,eq,lv:40};

    for(const slot of SLOTS){
      const base=extra[slot]||'set'+tier+'_'+cls+'_'+slot;
      const hero=code[0]==='H'||code[0]==='S'&&ITEM[base].setTier===tier;
      const id=hero&&!ITEM[base].khOrange?khHeroItemId(base):base,it=ITEM[id];
      assert(!it.legend&&khCanSlot(who,it,slot),id);
      if(!it.khOrange)assert.equal(!!it.heroic,hero,id);
      if(slot==='weapon')assert(DROP[it.from].some(x=>x.id===base),'武器无掉落 '+id);
      eq[slot]=id;
    }
    assert.equal(khSetCount(who,tier),6);
    return eq;
  }
  const rseed=1000+i*37,seed=45119+i*1911;
  reseed(rseed);
  const ch=newChar('seal','human',cls,'检查员');
  ch.lv=40;
  for(const branch of botTrees(cls,ti))for(const talent of TREE[cls][branch].t){
    for(let n=0;n<talent.max;n++)if(!talAdd(ch,talent.id))break;
  }
  assert(khMainSet(ch,ti));
  // 先用同一套装备组队，避免玩家装等影响集合石的候选名单。
  ch.eq=equipment('T2',cls,ti,true);
  reseed(rseed);addChar(ch);CH=ch;socWorld();
  const q={drafts:{},preferred:{},faces:new Map(),heroic:!normal};
  reseed(rseed);MEET.roster(q,dg,0);MEET.fill(q);
  assert(q.B.length===10&&q.B.every(Boolean),'集合石未组满');
  ch.eq=equipment(player,cls,ti,true);
  if(player.endsWith('x')||player.endsWith('c'))khPartyEquip(ch,ti,{eq:ch.eq,path:player.endsWith('x')?{core:3,common:3}:{core:1}},40);
  const expected=new Map();
  for(const m of q.B)if(!m.self){
    const who=khBotProfile(CH,m.id,m.n,m.c,m.r,40),kit={eq:equipment(crew,m.c,m.sp,false),lv:40,log:[],seen:[]};
    if(crew.endsWith('c'))kit.path={core:1};
    if(crew.endsWith('x'))kit.path={runs:15,best:15,normal:0xffffff,heroic:0xffffff};
    if(who.key)(CH.khCrewGear||={})[who.key]=kit;
    else{
      who.p.kit=kit;
      const record=ksPeep(SAVE.soc,who.p);
      if(record)record.practice=null; // 防止秘境借装顶掉指定的装备。
    }
    expected.set(m.n,{eq:{...kit.eq},sp:m.sp});
  }
  assert.equal(expected.size,9);
  CH.meetStone={'10_0':q.B,pick10:0};CH.crewMem={};delete CH.khReview;
  reseed(seed);
  const order=raidBosses(dg),st=charStats(ch),g=G=newDungeon(st,dg,seed,{heroic:!normal,from:0,done:order.slice(0,order.indexOf(boss))});
  assert(meetApply(g)&&g.party.length===10,'没有正确套用集合石名单');
  const b=g.bossU.find(u=>u.mob===boss),p=g.player;
  const team=g.party.map(u=>{
    const self=u===p,code=self?player:crew,f=u.flags,eq=self?CH.eq:heroEq(u);
    const want=self?equipment(code,cls,ti,true):expected.get(u.name).eq;
    const spec=self?ti:expected.get(u.name).sp;
    const orIds=code.endsWith('x')?[khOrangeId(u.cls,spec),khOrangeComId(u.cls)]:
        code.endsWith('c')?[khOrangeId(u.cls,spec)]:[];
    assert.deepEqual(SLOTS.map(k=>eq[k]).filter(id=>ITEM[id]?.khOrange).sort(),orIds.sort(),u.name+' 实穿橙装');
    for(const slot of SLOTS){
      const id=eq[slot];
      if(orIds.includes(id)){
        assert(khCanSlot({cls:u.cls,eq,lv:40},ITEM[id],slot),u.name+' '+slot);
        want[slot]=id;
      }
      assert.equal(id,want[slot],u.name+' '+slot);
    }
    const il=self?u.gear.il:u.il;
    assert.equal(il,self?st.il:khGuildIl(want),u.name+' 装等');
    assert.equal(f.khSu6,+code[1],u.name+' 套装');
    assert(!f.khLegend);
    const core=f.khOrT||0,common=f.khOrComT||0,sp=f.khBranch?f.khBranch-1:u.tree;
    assert.equal(sp,self?ti:expected.get(u.name).sp,u.name+' 实战主修');
    assert.equal(f.khOrange||'',core?u.cls+sp:'',u.name+' 核心主修');
    assert.equal(f.khOrCom||'',common?u.cls:'',u.name+' 通用职业');
    if(code.endsWith('x'))assert(core===3&&common===3,u.name+' 双三阶未激活');
    else assert(core===(code.endsWith('c')?1:0)&&!common,u.name+' 橙装必须与设定一致');
    assert.equal(u.khRaidPower,undefined);assert.equal(u.khRaidTaken,undefined);
    if(!self)(u.khCrewXP||={})[raidCrewId(boss)]=6;
    return {self,name:u.name,cls:u.cls,sp,skill:u.skill,race:u.race,il,core,common,
      pow:u.pow,eq:details?{...eq}:undefined};
  });
  if(check)return {team};
  for(const u of g.units)if(u.team===1&&u.kind!=='boss')u.alive=false;
  g.party.forEach((u,j)=>{u.x=u.px=b.x+(j%5-2)*60;u.y=u.py=b.y+120+Math.floor(j/5)*45});
  g.region=g.map.regions.find(r=>r.id===b.arena.reg)||g.region;
  p.target=b.id;g.input.pull=1;
  for(let j=0;j<60&&!b.combat;j++){tickG(g);crewEvents(g);g.ev.length=0}
  assert(b.combat&&b.combatT>0,'未接敌');
  if(basic)g.khBasic=true;
  let deaths=0;
  const from=g.party.reduce((d,u)=>d+u.dmg,0);
  while(g.t-b.combatT<540&&g.state==='play'&&b.alive){
    if(!basic&&p.alive&&b.combat){
      if(['wolf','stone'].includes(g.night?.cast?.kind))dutyHold(p);
      botAI(g,p,TICK);
      if(g.night&&g.tick%30===0)g.input.press.push(0);
      if(g.t-b.combatT>1&&!(p.cds[p.sk[SK_SLOTS]]>0)&&(boss!=='nt_dragon'||g.night?.stage===1&&b.hp>b.hpMax*.86||g.night?.stage===4))g.input.press.push(SK_SLOTS);
      g.input.mx=p.mx;g.input.my=p.my;
    }
    tickG(g);if(g.ev.length&&g.state==='play'&&b.alive)crewEvents(g);
    for(const e of g.ev)if(e.k==='die'&&g.party.includes(g.byId[e.u]))deaths++;
    g.ev.length=0;
  }
  const t=g.t-b.combatT,win=!b.alive;
  assert(t>0&&t<540,'战斗超时');
  return {team,win,t:Math.round(t),deaths,retreat:!!g.khRetreat,enrage:!win&&!!g.khDuty?.rage?.expired,
    dps:Math.round((g.party.reduce((d,u)=>d+u.dmg,0)-from)/t)};
}

console.log(opt.normal?'普通':'英雄',boss,opt.role,opt.basic?'基础自动':'熟练代打','编号',start,'至',start+n-1);
const results=new Map(groups.map(k=>[k,[]]));
for(let i=start;i<start+n;i++){
  let roster;
  for(const gear of groups){
    const r=play({...opt,i,boss,gear}),me=r.team.find(u=>u.self),bots=r.team.filter(u=>!u.self);
    const key=JSON.stringify(r.team.map(u=>[u.name,u.cls,u.sp,u.skill,u.race]));
    roster??=key;assert.equal(key,roster,'同编号阵容不同 '+i+' '+gear);
    const il=bots.map(u=>u.il),ranks=[...new Set(bots.map(u=>u.core+'/'+u.common))];
    console.log(i,gear,'玩家装等',me.il,'核心/通用',me.core+'/'+me.common,'队友装等',Math.min(...il)+'~'+Math.max(...il),'核心/通用',ranks.join(','),
      opt.check?'核对通过':(r.win?'胜':r.retreat?'闲置撤退':r.enrage?'狂暴超时':'负')+' '+r.t+'秒 倒'+r.deaths+'人 秒伤'+r.dps);
    if(opt.details)console.log(JSON.stringify(r.team));
    delete r.team;results.get(gear).push(r);
  }
}
if(!opt.check)for(const [gear,all] of results){
  const rows=all.filter(r=>!r.retreat);
  if(all.length>rows.length)console.log(gear,'闲置撤退',all.length-rows.length,'场，不计入战斗统计');
  if(!rows.length)continue;
  const wins=rows.filter(r=>r.win),mean=(key,a=rows)=>a.reduce((v,r)=>v+r[key],0)/a.length;
  console.log('合计',gear,'胜 '+wins.length+'/'+rows.length,Math.round(100*wins.length/rows.length)+'%','狂暴超时',rows.filter(r=>r.enrage).length,
    '平均击杀',wins.length?Math.round(mean('t',wins))+'秒':'—','平均倒地',mean('deaths').toFixed(1),'平均团队秒伤',Math.round(mean('dps')));
}
