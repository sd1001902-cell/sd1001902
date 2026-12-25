'use strict';
// Node.js 22+。node tests/rewards-test.cjs [index.html]
// 仅加载可信本地构建。内存存储跨页面保留，每次重进实际重建游戏闭包并读档。
// 会长分橙武按打开开关验证，封存时待分的装备原样冻结。
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
const {join}=require('node:path');
const legend=require('./legend-switch.cjs');

function fixtures(){
  const boss='nt_dragon',ride='emberwing';
  let buttons=[],content='',closed=0,tosses=0;
  // 这组只测整箱掉落、坐骑和公会分装。固定 MRND 为 0 时核心橙装必出，另由 orange-test、orange2-gear-test 覆盖，这里不判定。
  khOrangeRoll=()=>null;
  // 仅接管弹窗输出和声音。决策、奖励、保存、结算游标均使用正式代码。
  popup=(_,html,b)=>{buttons=b;content=html};
  sfx=khChime=()=>{};
  function seed(){
    const ch=newChar('seal','human','warrior','分装回归');
    ch.lv=LV_CAP;addChar(ch);socWorld();
  }
  function queue(owned=false,eligible=9,withGuild=false){
    const members=SAVE.soc.P.filter(p=>p.f===CH.fac);
    if(withGuild){
      const g=guildNew(CH,'同队公会',0,0),p=members.find(p=>p.c===CH.cls);
      // 用已登记旅人测试会员收取战利品，其绿装不会按居民秘境分回补。
      p.khHost=CH.id;p.L=LV_CAP;p.g=0;p.kit={eq:khGuildStarter(p,LV_CAP),log:[]};
      g.mem.push({i:p.i,j:socDayN(socNow()),t:socNow()-1000});
      members.splice(members.indexOf(p),1);members.unshift(p);
    }
    if(owned)khMountGrant(CH,ride,{boss,kills:1,roll:80});
    const party=[{...CH,kind:'pc'},...members.slice(0,9).map((p,i)=>{
      if(i>=eligible)p.wing=1;
      return {kind:'bot',soc:p.i,name:p.n,cls:p.c,race:p.r,fac:p.f,lv:LV_CAP};
    })];
    const dg=DUNGEON.night;
    G={kind:'dungeon',raid:true,dg,dgId:'night',stage:dg.stages.at(-1),party,player:party[0]};
    MRND=()=>0; // 只在生成整箱掉落时固定命中独立坐骑池。
    khQueueLoot(boss,true);khQueueLoot(boss,true);
    G=null;
  }
  function dice(...seq){
    tosses=0;
    MRND=()=>{const i=tosses++;return seq[i]??(.99-.07*(i%10))};
  }
  function guild(rule='fair',legend=false){
    const W=SAVE.soc,g=guildNew(CH,'离线公会',0,0),t=socNow();
    const party=W.P.filter(p=>p.f===CH.fac).slice(0,10);
    const team=party.map(p=>{
      p.L=LV_CAP;p.g=0;
      p.kit={eq:khGuildStarter(p,LV_CAP),log:[]};
      const m={i:p.i,j:socDayN(t),t:t-1000,dkp:40};
      g.mem.push(m);
      return {p,m,lv:LV_CAP,role:CLS[p.c].role};
    });
    g.auto.rule=rule;g.auto.legend=legend;
    const bad=khAutoLoot(W,g,[team[0],team[0]],boss,t,null,()=>0);
    if(bad.length||team[0].m.dkp!==40)throw Error('重复出勤未被拒绝');
    const rows=khAutoLoot(W,g,team,boss,t,null,()=>0);
    const q=g.auto.pending[0];
    return {rows,key:q?.key,id:q?.id};
  }
  return {
    seed,queue,dice,guild,saveGame,loadGame,
    show(){khRunLoot(()=>{closed++})},
    check(){khCheckImport(JSON.parse(khReadDisk()))},
    award:(key,i)=>khAutoAction('award',key,i),
    choices:key=>khAutoChoices(SAVE.soc,CH.guild,key),
    unread:()=>khAutoUnread(CH.guild),
    guildAgain(){
      const g=CH.guild,t=socNow(),team=g.mem.map(m=>({p:SAVE.soc.P[m.i],m,lv:LV_CAP,role:CLS[SAVE.soc.P[m.i].c].role}));
      return khAutoLoot(SAVE.soc,g,team,boss,t,null,()=>0);
    },
    replay:()=>khAwardWing(CH,CH.khLoot[0].rolls[0].teamMount,'need',MRND),
    get ch(){return CH},get people(){return SAVE.soc.P},usable:id=>canUse(CH.cls,ITEM[id]),
    get buttons(){return buttons},get html(){return content},
    get closed(){return closed},get tosses(){return tosses},
    get wing(){return CH.khLoot[0].rolls[0].teamMount}
  };
}
function compile(file,on){
  const html=readFileSync(file,'utf8');
  const js=html.match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
  assert.ok(js,'未找到游戏程序');
  return new Script(legend(js,on).replace('/* party05-end */',()=> 'globalThis.api=('+fixtures.toString()+')();'),{filename:file});
}
function start(script){
  const data=new Map();
  const disk={
    fail:false,
    getItem:k=>data.get(k)??null,
    setItem(k,v){if(this.fail)throw Error('模拟存储空间不足');data.set(k,v)},
    removeItem:k=>data.delete(k)
  };
  function open(){
    const node={querySelectorAll(){return []},classList:{add(){},remove(){}}};
    const env={localStorage:disk,Date:class extends Date{static now(){return 1797408000000}},
      window:{addEventListener(){}},setInterval(){},document:{head:{insertAdjacentHTML(){}},querySelector(){return node},querySelectorAll(){return []}}};
    script.runInNewContext(env,{timeout:10000});
    const page=env.api;page.loadGame();
    page.button=text=>{
      const button=page.buttons.find(b=>b.t===text);
      assert.ok(button,text+' 按钮缺失，当前为 '+page.buttons.map(b=>b.t));
      return button;
    };
    page.click=text=>page.button(text).fn();
    return page;
  }
  const page=open();page.seed();
  return {page,disk,open};
}
function skipGear(page){
  page.dice();page.show();
  const q=page.ch.khLoot[0];
  // 能用的逐件问，点了放弃直接翻到下一件，不停在结果页。职业不符的自动贪婪，不出页面
  let asked=0;
  while(q.index<q.rolls.length){
    const row=q.rolls[q.index];
    assert.ok(!row.decided&&(page.usable(row.id)||page.button('放弃').big),'职业不符的不该再问');
    page.click('放弃');asked++;
    assert.ok(row.decided&&!row.won);
  }
  assert.ok(asked<=q.rolls.length);
  for(const r of q.rolls){
    const me=r.rolls.find(x=>x.me);
    assert.ok(r.decided);if(page.usable(r.id))assert.equal(me.choice,'pass');
  }
}
function blocked(p){
  assert.equal(p.buttons.length,1);
  assert.equal(p.buttons[0].t,'重试保存','保存失败后只能重试同一个结果');
  assert.doesNotMatch(p.html,/获得|[0-9]+ 点|需求|放弃|继续/,'保存失败泄露结果');
}
function wingRoll(script){
  const {page,disk,open}=start(script);
  page.queue(false,1);
  assert.equal(page.ch.khLoot.length,1);assert.equal(page.ch.dg.nt_dragon,1);
  assert.equal(page.wing.rolls.length,10);
  assert.equal(page.wing.rolls.filter(v=>v.choice==='pass').length,8);
  page.check();skipGear(page);
  const p=open();p.dice(.725,.725,.995,.295);p.show();
  const need=p.button('需求');
  disk.fail=true;need.fn();blocked(p);
  const result=JSON.stringify(p.wing);
  need.fn();p.click('重试保存');blocked(p);
  assert.equal(p.tosses,4);assert.equal(JSON.stringify(p.wing),result);
  disk.fail=false;p.click('重试保存');p.check();
  assert.equal(p.tosses,4);
  const won=open();won.dice();won.show();
  assert.equal(JSON.stringify(won.wing),result);
  assert.equal(won.wing.win,0);assert.ok(won.wing.won);
  assert.equal(won.wing.rolls[0].dice.join(','),'73,100');
  assert.equal(won.wing.rolls[1].dice.join(','),'73,30');
  assert.equal(won.ch.mounts.emberwing.partySize,10);
  assert.equal(won.ch.mounts.emberwing.contestants,1);
  assert.equal(won.ch.khFinds.emberwing.roll,undefined);
  assert.equal(won.ch.khFinds.emberwing.boss,"nt_dragon");
  assert.equal(won.ch.mounts.emberwing.roll,100);
  assert.ok(won.ch.bag.every(id=>!won.usable(id)),'放弃的没有进包，进包的都是自动贪婪来的');
  assert.ok(!won.replay());assert.equal(won.tosses,0);
  disk.fail=true;won.click('继续');blocked(won);
  assert.equal(won.closed,0);assert.equal(won.ch.khLoot.length,1);
  disk.fail=false;const retry=won.button('重试保存');retry.fn();retry.fn();
  assert.equal(won.closed,1);won.check();
  const end=open();
  assert.equal(end.ch.khLoot,undefined);
  assert.equal(end.ch.mounts.emberwing.roll,100);
  assert.equal(end.ch.dg.nt_dragon,1);
}
function pass(script,owned,eligible){
  const {page,open}=start(script);
  page.queue(owned,eligible);skipGear(page);
  const old=JSON.stringify(page.ch.mounts);
  if(owned){
    assert.ok(page.button('需求').disabled);
    page.click('需求');assert.ok(!page.wing.decided);
    assert.ok(!page.replay());
  }
  page.dice();page.click('放弃');page.check();
  const p=open();p.show();
  assert.equal(JSON.stringify(p.ch.mounts),old);
  assert.equal(p.wing.win,eligible?1:-1);
  assert.ok(p.wing.decided&&!p.wing.won);
  assert.equal(p.wing.rolls[0].dice.length,0);
  if(eligible)assert.equal(p.people[p.wing.rolls[1].soc].wing,1);
  assert.equal(page.tosses,eligible);
  p.click('继续');assert.equal(open().ch.khLoot,undefined);
}
function gear(script){
  const {page:p,open,disk}=start(script);
  disk.fail=true;p.queue();p.show();blocked(p);
  disk.fail=false;p.click('重试保存');p.dice();
  const r=p.ch.khLoot[0].rolls[0];
  assert.ok(!p.button('需求').disabled);
  disk.fail=true;p.click('需求');blocked(p);
  const before=JSON.stringify(r),n=p.tosses;
  disk.fail=false;p.click('重试保存');
  assert.ok(r.won);assert.equal(JSON.stringify(r),before);assert.equal(p.tosses,n);
  const q=open();q.show();disk.fail=true;
  const take=q.button('收下');take.fn();take.fn();blocked(q);
  assert.equal(q.ch.bag.length,1);
  disk.fail=false;q.click('重试保存');q.check();
  const end=open();
  assert.equal(end.ch.khLoot[0].index,1);
  assert.equal(end.ch.bag.join(','),r.id);
  assert.equal(end.ch.khLoot[0].rolls[0].claim,'bag');
}
function guildRoll(script,background=false){
  const {page:p,disk,open}=start(script);
  p.queue(false,9,true);p.dice();p.show();
  const r=p.ch.khLoot[0].rolls[0],i=r.rolls[1].guildId;
  assert.ok(Number.isInteger(i)&&r.rolls[1].choice==='need');
  disk.fail=true;p.click('放弃');blocked(p);
  const n=p.tosses;
  assert.ok(!r.guildAward&&!p.people[i].kit.log.length,'会员装备未回滚');
  disk.fail=false;
  if(background){
    // 失败后切后台，自动保存可能先于「重试保存」成功。继续时仍需补完这一笔分配。
    assert.ok(p.saveGame());p.check();
    const resumed=open();resumed.show();
    assert.equal(resumed.ch.khLoot[0].rolls[0].guildAward?.i,i,'重进后遗失会员奖励');
    assert.equal(resumed.tosses,0);
  }else{
    p.click('重试保存');
    assert.equal(p.tosses,n);
    assert.equal(r.guildAward.i,i);p.check();
  }
  const end=open();end.show();
  assert.equal(end.ch.khLoot[0].index,1,'放弃以后直接到下一件');
  assert.equal(end.people[i].kit.log.filter(item=>item.id===r.id).length,1);
}
function guild(script){
  const {page,disk,open}=start(script);
  const {rows,key,id}=page.guild();
  assert.ok(key&&id&&rows.some(r=>r.key===key),'未生成传说待分配记录');
  assert.ok(rows.some(r=>r.i!==null),'普通装备没有分配');
  assert.ok(page.saveGame());page.check();
  const p=open(),choices=p.choices(key);assert.ok(choices.length);
  const i=choices[0].i;
  assert.ok(!p.award(key,-1));
  const before=JSON.stringify(p.people[i].kit);
  disk.fail=true;assert.ok(!p.award(key,i));
  assert.equal(JSON.stringify(p.people[i].kit),before,'会长分配未回滚');
  assert.equal(p.ch.guild.auto.pending.length,1);
  disk.fail=false;assert.ok(p.award(key,i));
  assert.ok(!p.award(key,i));p.check();
  const end=open();
  assert.equal(end.ch.guild.auto.pending.length,0);
  assert.ok(!end.award(key,i));
  assert.equal(end.people[i].kit.eq.weapon,id);
  assert.equal(end.people[i].kit.log.filter(r=>r.id===id&&r.chair).length,1);
  assert.ok(!end.ch.mounts&&!end.ch.khLoot&&!end.ch.khShards&&!end.ch.dg.nt_dragon);
  for(const rule of ['dkp','roll','lead']){
    const {page:p}=start(script),out=p.guild(rule,true);
    assert.ok(!out.key&&out.rows.some(r=>r.i!==null));
    if(rule==='dkp')assert.ok(p.ch.guild.mem.some(m=>m.dkp<40));
    assert.ok(!p.ch.mounts&&!p.ch.khLoot&&!p.ch.khShards&&!p.ch.dg.nt_dragon);
    assert.ok(p.saveGame());p.check();
  }
}
// 打开时留下的待分橙武，封存后读档还在，不能分也不能结束，没有红点。再打开仍可正常分配。
function guildSealed(script,sealed){
  const {page,disk}=start(script),{key,id}=page.guild();
  assert.ok(page.saveGame());
  const enter=code=>{
    const env={localStorage:disk,Date:class extends Date{static now(){return 1797408000000}},
      window:{addEventListener(){}},setInterval(){},document:{head:{insertAdjacentHTML(){}},querySelector(){return {querySelectorAll(){return []},classList:{add(){},remove(){}}}},querySelectorAll(){return []}}};
    code.runInNewContext(env,{timeout:10000});env.api.loadGame();return env.api;
  };
  const p=enter(sealed),held=JSON.stringify(p.ch.guild.auto.pending),i=p.ch.guild.auto.pending[0].ids[0];
  assert.equal(p.ch.guild.auto.pending[0].id,id);
  assert.equal(p.choices(key).length,0);assert.ok(!p.award(key,i));assert.ok(!p.award(key,null));
  assert.equal(p.unread(),false,'封存的待分装备不亮红点');
  assert.ok(!p.guildAgain().some(r=>r.key),'封存期间不再产生待分橙武');
  assert.equal(JSON.stringify(p.ch.guild.auto.pending),held);
  assert.ok(p.saveGame());p.check();
  const q=enter(script),choices=q.choices(key);
  assert.ok(choices.length&&q.unread());assert.ok(q.award(key,choices[0].i));
  assert.equal(q.people[choices[0].i].kit.eq.weapon,id);
}
const entry=process.argv[2]||join(__dirname,'..','index.html'),script=compile(entry,false),opened=compile(entry,true);
guild(opened);guildSealed(opened,script);pass(script,true,9);pass(script,false,0);pass(script,false,9);gear(script);guildRoll(script);guildRoll(script,true);wingRoll(script);
console.log('PASS 烬翼幼龙十人掷点、同点加掷、已拥有和全员放弃、断线重进、写入失败重试、装备防重领与四种公会分装规则');
