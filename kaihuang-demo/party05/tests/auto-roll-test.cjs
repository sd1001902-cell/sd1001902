'use strict';
// node tests/auto-roll-test.cjs [index.html]。仅加载可信的本地构建，使用临时角色与隔离内存存档。
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
const assert=require('node:assert/strict');

function run(mode){
  loadGame();
  const ch=newChar('seal','human','mage','拾遗');
  const dungeon=mode.startsWith('run-')?mode.slice(4):'';
  if(dungeon){
    ch.qd.q11=1;
    ch.lv=LV_CAP; // 正常满级角色使用合法主副系，避免用零点天赋测自动分装。
    for(const ti of botTrees(ch.cls,0))for(const t of TREE[ch.cls][ti].t)for(let n=0;n<t.max;n++)if(!talAdd(ch,t.id))break;
    ch.eq={weapon:KH_LEGEND.mage};
    for(const part of KH_WEAVE_PARTS.filter(Boolean))ch.eq[part]='set'+KH_TIERS.at(-1)+'_mage_'+part;
  }
  ch.lv=LV_CAP;addChar(ch);
  const raid=mode==='raid', guild=mode==='guild', id=raid?'youdu':guild?'tiangui':dungeon||'ruins';
  const g=G=newDungeon(charStats(CH),id,991,{auto:true,done:[]});
  g.bar=CH.bar;
  let buttons=[],panels=0,done=0;
  popup=(_,html,b)=>{buttons=b;panels++};
  sfx=khChime=syncHero=()=>{};
  const show=boss=>showRoll(boss,()=>{done++;PAUSED=false});
  const saved=()=>{
    const data=JSON.parse(khReadDisk());
    khCheckImport(data);
    return data.chars[data.cur];
  };
  // 以真实帧循环走完全本，含中途延迟分装和尾王结算。只允许打开一次通关弹窗。
  if(dungeon){
    let title='',summary='';
    popup=(t,html)=>{panels++;title=t;summary=html};
    render=drawHud=drawChatHud=keyInput=hudMeta=uiShow=()=>{};
    drainEvents=g=>{g.ev.length=0};
    CV={width:864,height:400};SCREEN='play';PAUSED=false;LAST=0;
    for(let i=1;i<=50000 && !panels;i++)frame(i*20);
    check.deepEqual(khFaults(),[]);check.equal(panels,1);check.equal(title,g.dg.n+' · 打通了');check.equal(g.result,'win');
    check.match(summary,/自动掷点/);
    const bosses=g.dg.stages.filter(s=>s.boss);
    check.equal(g.five.receipts.length,bosses.length);
    // 前两个首领不限先后，尾王一定在最后
    const names=bosses.map(s=>s.bn||MOB[s.boss].n.split(' · ').pop()),got=g.five.receipts.map(r=>r.title);
    check.equal(got.at(-1),names.at(-1));check.equal(got.slice().sort().join('/'),names.sort().join('/'));
    const end=saved();
    check.ok(!end.khLoot);
    for(const s of bosses)check.equal(end.dg[s.boss],1);
    return;
  }
  // 固定掉落和队友意向，投骰、同点加掷、领取、会员发装及存盘均走游戏代码。
  function queue(boss,last=false){
    g.stageI=g.dg.stages.findIndex(s=>s.boss===boss);
    g.stage=g.dg.stages[g.stageI];
    g.cleared=true;g.state=last?'done':'play';
    if(g.five)g.five.done=g.stageI+1;
    MRND=()=>.99;
    khQueueLoot(boss,last);khQueueLoot(boss,last);
    check.equal(CH.dg[boss],1);check.equal(CH.khLoot.length,1);
    const q=CH.khLoot[0];
    for(const r of q.rolls)for(const x of r.rolls)if(!x.me)x.choice='pass';
    return q;
  }
  if(['manual','basic','switched','raid','restored','mismatch'].includes(mode)){
    if(mode==='manual'||mode==='basic'){g.auto=false;g.khBasic=mode==='basic'}
    const boss=raid?'t_fei':'badger',q=queue(boss);
    if(mode==='switched')g.auto=false;
    // 能用的一定停下来问。前面垫一件职业不符的，只有它自动贪婪
    const odd=JSON.parse(JSON.stringify(q.rolls[0]));odd.id='d3_bow';
    for(const r of q.rolls)r.id='d3_staff';
    q.rolls.unshift(odd);check.ok(khMayGreed(CH,odd)&&!khMayGreed(CH,q.rolls[1]));
    // 同一首领、同一内容，旧箱属于上次存档，不能接管其选择。
    if(mode==='restored')CH.khLoot=JSON.parse(JSON.stringify(CH.khLoot));
    show(mode==='mismatch'?'golem':boss);
    check.equal(done,0);check.deepEqual(khFaults(),[]);check.equal(panels,1);check.ok(PAUSED);
    check.equal(buttons.map(b=>b.t).join('/'),'需求/贪婪/放弃');
    const box=CH.khLoot[0],[first,next]=box.rolls;
    check.equal(box.index,1);check.equal(first.rolls.find(x=>x.me).choice,'greed');check.equal(first.claim,'bag');
    check.ok(!next.decided&&CH.bag.join()==='d3_bow');
    // 有队友想要的别人的套装照样问，默认是放弃；没人要才自动贪婪。剩下用不上的一下带过
    const suit={...next,id:'set1_warrior_head'};check.ok(khMayGreed(CH,suit));
    suit.rolls=suit.rolls.map(x=>x.me?x:{...x,choice:'greed'});check.ok(!khMayGreed(CH,suit)&&khMayPass(CH,suit));
    return;
  }
  if(guild){
    const W=socWorld(),club=guildNew(CH,'拾遗会',0,0);
    const p=W.P.find(p=>p.f===CH.fac&&p.c==='warrior');
    // 用入会旅人验证低级蓝装分配，满级世界居民已按实绩补回镇石装。
    p.khHost=CH.id;p.L=40;p.g=0;p.kit={eq:khGuildStarter(p,40),log:[]};
    club.mem.push({i:p.i,j:socDayN(socNow()),t:socNow()-1000});
    Object.assign(g.party[0],{soc:p.i,name:p.n,race:p.r});
    const q=queue('tg_dashe'),r=q.rolls[0],winner=r.rolls[0];
    r.id='tg1_chest3';winner.choice='need';
    check.ok(khGuildUpgrade(CH,r,winner));
    show(q.boss);
    check.equal(done,1);check.equal(panels,0);
    check.ok(!r.won&&r.guildAward.i===p.i);
    check.equal(r.rolls.find(x=>x.me).choice,'greed');
    check.ok(khFiveLootSummary(g.five).includes(esc(winner.n)+' 需求 '+winner.v+' 点获得'));
    check.equal(p.kit.log.filter(row=>row.id===r.id).length,1);
    saved();return;
  }
  const q=queue('badger'),[r,s]=q.rolls,me=row=>row.rolls.find(x=>x.me);
  check.equal(q.rolls.length,2);
  r.id='d1_hands';s.id='d1_feet';
  r.rolls[1].choice='need';
  const dice=[.725,.725,.295,.995,.525];
  let n=0;
  MRND=()=>dice[n++]??.15;
  const eq=JSON.stringify(CH.eq),gold=CH.gold;
  const retrying=mode==='retry'||mode==='retryEnd';
  if(retrying)localStorage.fail=()=>mode==='retry'||!CH.khLoot;
  show(q.boss);
  if(retrying){
    check.equal(done,0);check.equal(buttons.length,1);check.equal(buttons[0].t,'重试保存');
    check.equal(CH.bag.length,mode==='retry'?0:2);
    check.ok(!g.five.receipts?.length);
    const rolled=JSON.stringify(r.rolls);
    buttons[0].fn();
    check.equal(JSON.stringify(r.rolls),rolled,'存储失败不得重掷');
    delete localStorage.fail;
    const retry=buttons[0].fn;retry();retry();
  }else check.equal(panels,0,'全自动出现了分装弹窗');
  check.equal(done,1);check.ok(!CH.khLoot);
  check.equal(me(r).choice,'need');check.equal(me(s).choice,'greed');
  check.equal(me(r).dice.join(','),'73,100');
  check.equal(r.rolls[1].dice.join(','),'73,30');
  check.equal(n,5);
  check.equal(g.five.receipts.length,1);
  check.equal(g.five.receipts[0].rows.map(x=>x.choice+'/'+x.points).join(','),'need/100,greed/53');
  check.ok(!g.five.loot);
  check.equal(saved().bag.join(','),[r.id,s.id].join(','));
  check.equal(CH.gold,gold);check.equal(JSON.stringify(CH.eq),eq);
  khQueueLoot(q.boss,false);check.ok(!CH.khLoot);check.equal(CH.dg.badger,1);
  if(retrying)return;
  // 只剩一格时第一件入包，后续物品转待领取。尾王金币也只发一次。
  while(CH.bag.length<BAG_MAX-1)CH.bag.push(r.id);
  const last=queue('golem',true);
  last.rolls[0].id='d3_staff';last.rolls[1].id='d3_bow';
  show(last.boss);
  check.equal(done,2);check.equal(panels,0);
  check.equal(last.rolls[0].claim,'bag');check.equal(last.rolls[1].claim,'hold');
  check.equal(g.five.receipts.length,2);
  check.match(khFiveLootSummary(g.five),/入包 3 件.*待领取 1 件/);
  const end=saved();
  check.equal(end.bag.length,BAG_MAX);check.equal(end.bag.at(-1),'d3_staff');
  check.equal(end.khStash.length,1);check.equal(end.khStash[0].id,'d3_bow');
  check.equal(end.gold,gold+40);check.equal(JSON.stringify(end.eq),eq);
  check.ok(!end.khLoot);
}

const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert.ok(js,'未找到 05 主程序');
const script=new Script(js.replace('/* party05-end */',()=>'('+run.toString()+')(mode);'),{filename:file});
for(const mode of ['manual','basic','switched','raid','restored','mismatch','auto','retry','retryEnd','guild',
  'run-ruins','run-xiong','run-xuangong','run-liubo','run-tiangui']){
  const disk=new Map(),node={querySelectorAll(){return []},classList:{add(){},remove(){}}};
  let seed=455;
  const math=Object.create(Math);
  math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const env={mode,check:assert,Math:math,Date:class extends Date{static now(){return 1797408000000}},
    window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},performance:{now:()=>0},
    document:{head:{insertAdjacentHTML(){}},querySelector(){return node},querySelectorAll(){return []}},
    localStorage:{getItem:k=>disk.get(k)??null,removeItem:k=>disk.delete(k),
      setItem(k,v){if(this.fail?.())throw Error('模拟写入失败');disk.set(k,v)}}};
  try{script.runInNewContext(env,{timeout:20000})}catch(e){console.error('分装用例',mode);throw e}
}
console.log('通过 · 五本全程自动掷点、同点加掷、满包暂存、尾王、重试、防重领、会员分配和手动分流');
