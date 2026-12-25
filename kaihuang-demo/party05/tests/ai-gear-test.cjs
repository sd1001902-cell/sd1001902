'use strict';
// node tests/ai-gear-test.cjs [index.html]。仅使用可信构建、独立内存存档和临时角色。
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
const assert=require('node:assert/strict');

function run(mode){
  loadGame();
  const ch=newChar('seal','human','mage','同行');
  ch.lv=LV_CAP;addChar(ch);
  const guild=mode==='guild'||mode==='legacy', social=mode==='world'||guild, raid=mode==='raid';
  const growth=mode.startsWith('growth');
  const boss=raid?'t_taotie':growth?'tusk':'tg_dashe';
  const drop=raid?'set1_warrior_chest':growth?'d2_chest3':'tg1_chest3';
  if(mode==='registered'||growth)socWorld();
  if(mode==='local'||mode==='resume'||mode==='growth-local'){
    // 世界中已有其他同名旅人时，固定队员仍可独立升级，不应借用同名者的社交编号。
    const W=socWorld();
    W.P.find(p=>p.f===CH.fac).n=BOT_NAME.warrior;
  }
  let person,other;
  if(social){
    const W=socWorld();
    [person,other]=W.P.filter(p=>p.f===CH.fac&&p.c==='warrior'&&socEq(p,40).chest!==drop).map(p=>p.i);
    // 用已登记的世界旅人验证蓝装，普通满级居民按当周实绩回补（见秘境存档回归）。
    for(const id of [person,other])Object.assign(W.P[id],{khHost:CH.id,L:40,g:0,kit:{eq:khGuildStarter(W.P[id],40),lv:40,log:[],seen:[]}});
    if(guild){
      const club=guildNew(CH,'同行会',0,0);
      club.mem.push({i:person,j:socDayN(socNow()),t:socNow()-1000});
      if(mode==='legacy'){
        // 旧会员换下过这件，当前穿的较弱，旧档只有最近日志，未记录累计物品表。
        const p=W.P[person],eq=khGuildStarter(p,40);
        p.kit={eq,log:[{id:eq.chest,old:drop,slot:'chest',boss,kills:1,by:'roll',t:socNow()}]};
        check.ok(saveGame());reload();
      }
    }
  }
  let buttons=[],done=0;
  popup=(t,h,b)=>{buttons=b};
  sfx=khChime=syncHero=()=>{};
  function tap(label){
    const btn=buttons.find(x=>x.t===label);
    check.ok(btn&&!btn.disabled,label+' 未开放');
    btn.fn();
  }
  function team(id=person,area=raid?'youdu':growth?'ruins':'tiangui'){
    const g=G=newDungeon(charStats(CH),area,991,{auto:!raid,done:[]});
    const bot=g.party[0];
    check.equal(bot.cls,'warrior');
    if(id!==undefined){
      const p=SAVE.soc.P[id];
      socialApply(bot,socRecruitOne(SAVE.soc,p,socNow(),khGuildOwn(CH,p)));
      botTalUnit(g,bot);khGuildBind(bot);
    }
    crewApply(g);
    check.equal(bot.soc,id);
    return bot;
  }
  function reload(){
    const disk=JSON.parse(khReadDisk());
    khCheckImport(disk);
    check.ok(!disk.chars[disk.cur].khLoot);
    G=null;loadGame();
  }
  const hosted=u=>SAVE.soc?.P.find(p=>p.khHost===CH.id&&(p.khOriginal||p.n)===u.name&&p.c===u.cls&&p.r===u.race&&p.f===CH.fac);
  const local=u=>CH.khCrewGear?.[u.cls+'|'+u.race+'|'+u.name];
  const outfit=u=>u.soc!==undefined?SAVE.soc.P[u.soc].kit:hosted(u)?.kit||local(u);
  function once(u,item){
    const kit=outfit(u);
    check.equal(kit.eq.chest,item);
    check.equal(kit.log.filter(r=>r.id===item).length,1,'获装日志重复或丢失');
    check.equal(kit.seen.filter(id=>id===item).length,1,'历史物品记录重复或丢失');
  }
  function queue(item){
    // 强制掉落，固定低随机值暴露旧版 55% 贪婪。队友的选择和发装均由游戏决定。
    khDrawLoot=()=>({picks:raid?[ITEM[item],ITEM.r4_chest3]:[ITEM[item]]});MRND=()=>.2;
    G.stageI=G.dg.stages.findIndex(s=>s.boss===boss);
    G.stage=G.dg.stages[G.stageI];G.cleared=true;
    if(G.five)G.five.done=G.stageI+1;
    khQueueLoot(boss,raid);
    const row=CH.khLoot[0].rolls[0];
    check.equal(row.id,item);check.equal(row.rolls[0].n,G.party[0].name);
    return row;
  }
  function award(item,retry=false){
    const row=queue(item),n=done;
    check.equal(row.rolls[0].choice,'need',item+' 有提升应需求');
    let rolls=0;
    MRND=()=>rolls++===0 ? .999 : rolls/100;
    if(retry)localStorage.fail=true;
    buttons=[];showRoll(boss,()=>{done++;PAUSED=false});
    if(raid){
      check.equal(buttons.map(x=>x.t).join('/'),'需求/贪婪/放弃');
      // 饕餮可以同时掉战士套装和较弱的散件。即便两件最初都有提升，赢第一件后也不能再拿第二件。
      const next=CH.khLoot[0].rolls[1].rolls[0];
      // 别的职业的套装问一句，默认放弃，不停在结果页。后面那件职业不符的散件自动贪婪，直接到分配结果
      check.ok(buttons.find(x=>x.t==='放弃').big);tap('放弃');
      const disk=JSON.parse(khReadDisk()), box=disk.chars[disk.cur].khLoot[0];
      khCheckImport(disk);check.ok(box.rolls[0].khBotAward);
      const extra=CH.khLoot[0].rolls[1];
      check.equal(CH.khLoot[0].index,2);check.equal(extra.rolls.find(x=>x.me).choice,'greed');tap('继续');
      check.equal(next.choice,'pass','同箱前一件已换上更好的胸甲');
      check.equal(next.dice.length,0);
      check.equal(row.rolls.find(x=>x.me).choice,'pass');
    }
    check.equal(row.win,0);check.equal(row.rolls[0].v,100);
    if(retry){
      check.equal(done,n);
      const before=JSON.stringify(row.rolls);
      tap('重试保存');
      check.equal(JSON.stringify(row.rolls),before);
      check.notEqual(outfit(G.party[0])?.eq.chest,item,'保存失败未撤销发装');
      localStorage.fail=false;
      if(mode==='resume'){
        // 写入恢复后后台保存了未分完的一箱，离开本场重新读取，补发不能依赖战斗对象。
        check.ok(saveGame());
        for(const pending of [true,false]){
          khCheckImport(JSON.parse(khReadDisk()));
          G=null;loadGame();
          const stored=CH.khLoot[0].rolls[0];
          check.equal(!!stored.khGuildPending,pending);
          check.equal(!!stored.khBotAward,!pending);
          khRunLoot(()=>{done++;PAUSED=false});
          check.equal(JSON.stringify(stored.rolls),before);
          once(original,item);
        }
        tap('继续');
        team();
      }else{
        const click=buttons[0].fn;click();click();
        check.equal(JSON.stringify(row.rolls),before);
      }
    }
    check.equal(done,n+1);check.ok(!CH.khLoot);
    check.equal(heroEq(G.party[0]).chest,item,'赢得装备后没有穿上');
    once(G.party[0],item);
    check.ok(!CH.bag.includes(item));
  }
  const stats=u=>[u.pow,u.hpMax,u.armor,u.crit];
  const original=team(), base=stats(original), name=original.name;
  check.notEqual(heroEq(original).chest,drop);
  if(mode==='legacy'){
    const old=queue(drop);
    check.equal(old.rolls[0].choice,'pass','旧会员换下过的装备又被需求');
    showRoll(boss,()=>{done++;PAUSED=false});
    check.equal(old.claim,'bag');check.equal(old.rolls[0].dice.length,0);
    reload();return;
  }
  award(drop,mode==='retry'||mode==='resume');
  if(mode==='local'||mode==='resume'){
    check.ok(!hosted(original));check.ok(local(original));
  }
  const improved=stats(G.party[0]);
  check.ok(improved.some((v,i)=>v>base[i]),'首领奖励没有提高队友战斗属性');
  reload();
  const returning=team();
  check.equal(returning.name,name);
  check.equal(heroEq(returning).chest,drop,'重进后装备消失');
  once(returning,drop);
  check.deepEqual(stats(returning),improved,'重进后战斗属性丢失或重复叠加');
  if(raid)return;
  if(growth){
    // 从星陨遗迹到北极天柜，战利品保持不变，未赢过的普通部位随等级补齐。
    check.equal(!!hosted(returning),mode==='growth');
    const low=heroEq(returning),high=team(undefined,'tiangui'),eq=heroEq(high);
    check.equal(high.name,name);check.ok(high.lv>returning.lv);
    check.equal(eq.chest,drop);
    for(const slot of ['hands','wrist','neck']){
      check.ok(ITEM[eq[slot]].il>ITEM[low[slot]].il,slot+' 没随副本等级提高');
      check.equal(eq[slot],greenFor(high.cls,slot,tierOf(high.lv)));
    }
    once(high,drop);return;
  }
  if(mode==='registered'){
    // 固定队旅人初次作战时由故交系统登记。之后从世界招募或邀请入会均是同一人。
    const p=hosted(returning);
    check.ok(p,'参战后没有登记这名固定队员');
    const guest=team(p.i);
    check.equal(heroEq(guest).chest,drop,'以世界编号重新组队后装备丢失');
    check.ok(!local(returning),'一人保留了两套装备');
    once(guest,drop);
    guildNew(CH,'同行会',0,0);
    const mate=CH.crew.find(m=>m.n===name&&m.c===returning.cls&&m.r===returning.race);
    const invited=khInviteCommit(mate,'invite');
    check.ok(invited.ok,invited.note);check.equal(invited.p.i,p.i);
    check.equal(mate.id,p.i);
    reload();
    const member=team(p.i);
    check.ok(khGuildOwn(CH,SAVE.soc.P[p.i]));
    check.equal(heroEq(member).chest,drop,'邀请入会后装备丢失');
    once(member,drop);
    const duplicate=queue(drop);
    check.equal(duplicate.rolls[0].choice,'pass','同一队友入会后重复需求');
    showRoll(boss,()=>{done++;PAUSED=false});
    check.equal(duplicate.rolls[0].dice.length,0);
    check.equal(duplicate.claim,'bag');once(member,drop);
    reload();return;
  }
  // 相同名字、职业和种族的另一位世界成员不能继承获胜者的装备。
  if(social){
    const p=SAVE.soc.P[other],old={n:p.n,r:p.r};
    Object.assign(p,{n:name,r:returning.race});
    check.notEqual(heroEq(team(other)).chest,drop);
    Object.assign(p,old);
    team();
  }
  while(CH.bag.length<BAG_MAX)CH.bag.push('d1_hands');
  const duplicate=queue(drop);
  check.equal(duplicate.rolls[0].choice,'pass','已穿同款还在掷点');
  check.match(khLootRoster(duplicate),/已有同款/);
  let n=0;MRND=()=>++n/100;
  showRoll(boss,()=>{done++;PAUSED=false});
  check.equal(duplicate.rolls[0].dice.length,0);
  check.equal(duplicate.rolls.find(x=>x.me).choice,'greed');
  check.equal(duplicate.claim,'hold');check.equal(CH.khStash.at(-1).id,drop);
  reload();team();
  award('set2_warrior_chest');
  reload();team();
  check.equal(heroEq(G.party[0]).chest,'set2_warrior_chest');
  khDrawLoot=()=>({picks:[ITEM[drop],ITEM.d2_chest3,ITEM.d3_staff]});
  const rows=rollLoot(CH,boss,G.party,()=>.2);
  check.equal(rows.map(r=>r.rolls[0].choice).join('/'),'pass/pass/pass','换下的同款、低装等或不能用的装备还在掷点');
  check.match(khLootRoster(rows[0]),/已有同款/);
  check.match(khLootRoster(rows[1]),/无提升/);
  if(mode==='crew'){
    // 单独验证累计记录。移除短期日志，换回弱装备，曾经获得的同款仍要让出。
    const kit=outfit(G.party[0]);
    kit.log=[];kit.eq.chest='w_plate_chest';
    check.ok(saveGame());reload();team();
    const former=queue(drop).rolls[0];
    check.equal(former.choice,'pass');check.equal(former.khSkip,'owned');
  }
}

const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert.ok(js,'未找到 05 主程序');
const script=new Script(js.replace('/* party05-end */',()=>'('+run.toString()+')(mode);'),{filename:file});
for(const mode of ['crew','local','world','guild','legacy','retry','resume','raid','registered','growth','growth-local']){
  const disk=new Map(),node={querySelectorAll(){return []},classList:{add(){},remove(){}}};
  let seed=455;
  const math=Object.create(Math);
  math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const env={mode,check:assert,Math:math,Date:class extends Date{static now(){return 1797408000000}},
    window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},performance:{now:()=>0},
    document:{head:{insertAdjacentHTML(){}},querySelector(){return node},querySelectorAll(){return []}},
    localStorage:{getItem:k=>disk.get(k)??null,removeItem:k=>disk.delete(k),
      setItem(k,v){if(this.fail)throw Error('模拟写入失败');disk.set(k,v)}}};
  try{script.runInNewContext(env,{timeout:10000})}catch(e){console.error('队友分装用例',mode);throw e}
}
console.log('通过 · 固定队、世界与公会队友成长、登记入会、升档、旧日志、重进、满包、补发、团本手选与同箱让装');
