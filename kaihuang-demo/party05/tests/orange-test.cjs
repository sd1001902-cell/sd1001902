'use strict';
// node tests/orange-test.cjs [index.html]。橙装：18 件核心加 6 件通用的数据、同类只穿一件、掉落和保底、个人掉落存档、18 种效果各自生效、竞技场不生效。
// 只用内存里的临时角色，不写真实存档。
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
const check=require('node:assert/strict');

function run(){
  loadGame();SND_ON=false;
  const fired=[],samples=new Map();
  // —— 数据 ——
  const ids=Object.values(KH_ORANGE);
  check.equal(ids.length,24,'每个主修一件核心，每个职业一件通用');
  check.equal(ids.filter(id=>ITEM[id].khOrange.common).length,6);
  const setSlots=new Set(['head','shoulder','chest','hands','legs','feet','weapon']);
  for(const cls of CLS_LIST)for(let ti=0;ti<3;ti++){
    const it=ITEM[khOrangeId(cls,ti)];
    check.ok(it&&it.q===4&&it.il===KH_ORANGE_IL&&it.lv===40&&it.setCls===cls,'物品 '+cls+ti);
    check.ok(!setSlots.has(it.slot)&&['neck','back','wrist','ring','trinket'].includes(it.slot),'部位不占套装和武器 '+it.n);
    check.deepEqual(it.khOrange,{cls,ti});
    check.ok(it.effect.includes(TREE[cls][ti].n)&&it.effect.includes('仅野外及副本'),'说明写明主修和场合 '+it.n);
    check.ok(it.pow>0&&it.sta>0&&Object.keys(it.green).length===2,'有属性 '+it.n);
  }
  for(const cls of CLS_LIST){
    const it=ITEM[khOrangeComId(cls)];
    check.ok(it&&it.q===4&&it.il===KH_ORANGE_IL&&it.lv===40&&it.setCls===cls&&it.effect.includes('三系通用')&&it.effect.includes('仅野外及副本'),'通用橙装 '+cls);
    check.ok(![0,1,2].some(ti=>ITEM[khOrangeId(cls,ti)].slot===it.slot),'通用和本职业核心不同部位 '+it.n);
  }
  // —— 角色：点天赋、定主修 ——
  function hero(cls,ti,lv=40){
    const ch=newChar('seal','human',cls,'橙装'+cls+ti);ch.lv=lv;
    for(const branch of botTrees(cls,ti))for(const t of TREE[cls][branch].t)for(let i=0;i<t.max;i++)if(!talAdd(ch,t.id))break;
    check.ok(khMainSet(ch,ti));
    return ch;
  }
  // —— 核心只穿一件、通用另占一格、主修对上才生效、40 级才能穿 ——
  {
    const ch=hero('rogue',1), mine=ITEM.khor_rogue_1, other=ITEM.khor_rogue_0;      // 金蚕蛊（戒指）、三影无踪（饰品）
    check.ok(khCanSlot(ch,mine,'ring'));ch.eq.ring=mine.id;
    check.equal(charStats(ch).flags.khOrange,'rogue1');
    check.ok(!khCanSlot(ch,other,'trinket'),'已穿一件核心就不能再叠第二件');
    check.ok(khCanSlot(ch,ITEM.khor_rogue_2,'back')===false,'披风那件也不行');
    check.ok(khCanSlot(ch,ITEM.khor_common_rogue,'wrist'),'通用橙装另占一个名额');ch.eq.wrist='khor_common_rogue';
    ch.bag=[other.id];check.ok(equip(ch,0),'换上另一件核心，旧的自动换下');
    check.equal(khOrangeWorn(ch).id,other.id);check.ok(!ch.eq.ring&&ch.bag.includes(mine.id));check.equal(ch.eq.wrist,'khor_common_rogue');
    check.equal(charStats(ch).flags.khOrange,undefined);check.ok(equip(ch,ch.bag.indexOf(mine.id)));
    check.equal(charStats(ch).flags.khOrange,'rogue1');check.equal(charStats(ch).flags.khOrCom,'rogue');
    const otherTree=botSub('rogue',1);
    check.ok(!khMainSet(ch,otherTree));
    ch.gold=respecCost(ch);check.ok(talReset(ch));
    for(const t of TREE.rogue[otherTree].t)while(talCan(ch,t.id))check.ok(talAdd(ch,t.id));
    check.ok(khMainSet(ch,otherTree));
    check.equal(charStats(ch).flags.khOrange,undefined,'换了主修，核心只剩属性');
    check.equal(charStats(ch).flags.khOrCom,'rogue','通用不看主修');
    check.ok(!mayEquip(hero('rogue',1,39),mine),'39 级穿不上');
    check.ok(!canUse('mage',mine),'别的职业用不了');
  }
  // —— 掉落：资格、1%、150 次保底、重复换另外两系、三件齐了给碎片 ——
  {
    const ch=hero('mage',1),miss=()=>.99,hit=()=>0;
    check.equal(khOrangeRoll(hero('mage',1,39),'tg_dashe',false,hit),null,'没满级不掉');
    check.equal(khOrangeRoll(ch,'golem',false,hit),null,'低级五人本不算');
    check.equal(khOrangeRoll(ch,'golem',true,hit)?.id,'khor_mage_1','秘境里的五人本首领算');
    delete ch.khOrPity;
    for(let i=1;i<=KH_ORANGE_PITY;i++){check.equal(khOrangeRoll(ch,'t_taotie',false,miss),null);check.equal(ch.khOrPity,i)}
    check.equal(khOrangeRoll(ch,'t_taotie',false,miss)?.id,'khor_mage_1','第 151 次必出');
    check.equal(ch.khOrPity,undefined,'出了计数清零');
    ch.bag.push('khor_mage_1');
    check.equal(khOrangeRoll(ch,'tq_chiyou',false,hit)?.id,'khor_mage_0','已有主修那件就给另外一系');
    ch.bag.push('khor_mage_0','khor_mage_2');
    const shards=ch.khShards||0;
    check.deepEqual(khOrangeRoll(ch,'nt_dragon',false,hit),{shards:KH_ORANGE_SHARDS});
    check.equal(ch.khShards,shards+KH_ORANGE_SHARDS,'三件都有给晨星碎片');
    check.ok(!khOrangeEligible(ch,'greymane',false),'野外精英不算');
    // 秘境：每个首领只判定一次，直接进背包
    const k=hero('hunter',2),g={ks:{}};
    check.equal(khOrangeKsClear(k,g,'qinpi',hit)?.id,'khor_hunter_2');
    check.ok(k.bag.includes('khor_hunter_2')&&k.khFinds.khor_hunter_2);
    check.ok(k.bag.includes('khor_common_hunter')&&k.khFinds.khor_common_hunter,'第一件核心连着给通用');
    check.equal(khOrangeKsClear(k,g,'qinpi',hit),null,'同一趟同一个首领不重复判定');
    check.equal(khOrangeKsClear(k,g,'jiuying',hit)?.id,'khor_hunter_0');
    check.equal(k.bag.filter(id=>id==='khor_common_hunter').length,1,'通用只给一件');
  }
  // —— 首领结算里的个人掉落，英雄团本也能存档 ——
  {
    const ch=hero('priest',2);addChar(ch);
    const party=[{kind:'pc',name:ch.name,cls:ch.cls,race:ch.race,fac:ch.fac}];
    let n=0;const rnd=()=>(n++%7)/7*.002;
    const rows=rollLoot(ch,'nt_dragon',party,rnd,true);
    const r=rows.at(-1);
    check.ok(r.personal&&r.khOrange&&r.decided&&r.won&&r.id==='khor_priest_2','最后一行是个人掉落的核心橙装');
    check.ok(rows.slice(0,-1).every(x=>ITEM[x.id].heroic),'英雄团本别的掉落照旧是英雄版');
    CH.khLoot=[{boss:'nt_dragon',title:'英雄 · 永夜黑龙',first:true,last:true,index:0,rolls:rows,heroic:true,xp:0}];
    CH.khOrPity=37;
    check.ok(saveGame());
    const disk=JSON.parse(khReadDisk());khCheckImport(disk);
    // 战利品弹窗：个人掉落一页，不用掷点，可以直接收下
    let view=null;popup=(_,html,b)=>{view={html,b}};sfx=khChime=()=>{};
    CH.khLoot=[{boss:'nt_dragon',title:'英雄 · 永夜黑龙',first:false,last:true,index:0,rolls:[r],heroic:true,xp:0}];
    khRunLoot(()=>{});
    check.ok(view&&view.html.includes('核心橙装只为你掉落')&&view.html.includes(ITEM.khor_priest_2.n),'弹窗写明个人掉落');
    check.ok(!view.b.some(b=>b.t==='需求'||b.t==='贪婪'),'不用掷点');
    const take=view.b.find(b=>b.t==='收下');check.ok(take,'能收下：'+view.b.map(b=>b.t));take.fn();
    check.ok(CH.bag.includes('khor_priest_2'),'收进背包');
    check.ok(CH.bag.includes('khor_common_priest'),'收下第一件核心，通用一起到手');
    // 山海志：传说页列出核心、通用橙装和保底，首领页写掉率
    {
      let html='';const list={querySelector:()=>null},root={isConnected:true,querySelectorAll:()=>[],querySelector:q=>q==='.jList'?list:null};
      const doc=document.querySelector;document.querySelector=q=>q==='#pbody .khJ'?root:q==='#pbody [data-khsetmode]'?{}:null;
      popup=(_,body)=>{html=body};CH.khOrPity=40;
      khCollectionPage(()=>{},'legend','khor_priest_2',false);
      check.ok(html.includes(ITEM.khor_priest_2.n)&&html.includes('怎么拿')&&html.includes('还差 '+(KH_ORANGE_PITY+1-40)+' 次必出'),'传说页有核心橙装');
      check.ok(html.includes('data-jitem="khor_priest_0"')&&html.includes('data-jitem="khor_priest_1"')&&html.includes('data-jitem="khor_common_priest"'),'同职业三件核心加一件通用都列出来');
      khCollectionPage(()=>{},'boss','tg_dashe',false);
      check.ok(html.includes('核心橙装 <b class="q4">'),'北极天柜首领页写了掉率');
      document.querySelector=doc;delete CH.khOrPity;
    }
    delete CH.khLoot;CH.khOrPity=999;check.ok(saveGame());
    check.throws(()=>khCheckImport(JSON.parse(khReadDisk())),/核心橙装计数异常/);
    delete CH.khOrPity;check.ok(saveGame());
  }
  // —— 战斗：每个天赋的效果都打得出来 ——
  const realMob=mobAI,realBot=botAI;
  function fight(cls,ti,o={}){
    const ch=hero(cls,ti);
    const id=khOrangeId(cls,ti);ch.eq[ITEM[id].slot]=id;
    const stats=charStats(ch);check.equal(stats.flags.khOrange,cls+ti);
    const g=baseG('field',o.seed||45119,{auto:false});
    g.khBasic=false;g.calm=0;g.pull=true;g.manual=true;
    const p=mkHero(g,stats,0,0,true),b=mkMob(g,'t_fei',40,0,0,{face:0});
    g.boss=b;b.combat=true;b.hp=b.hpMax=1e10;p.target=b.id;b.threat[p.id]=1;
    p.x=p.px=CLS[p.cls].auto?.melee?-(b.r+p.r+8):p.cls==='hunter'?-280:-140;
    if(p.pet)p.pet.x=p.pet.px=p.x-30;
    if(o.tough){p.hp=p.hpMax=1e8}
    return {ch,g,p,b,id};
  }
  function step(g,seconds,act){
    const end=g.tick+Math.round(seconds/TICK),p=g.player;
    while(g.tick<end&&g.state==='play'){
      if(act&&p.alive){soloAI(g,p,TICK);if(!(p.cds[p.sk[SK_SLOTS]]>0))g.input.press.push(SK_SLOTS);g.input.mx=p.mx;g.input.my=p.my}
      tickG(g);
      for(const e of g.ev)if(e.k==='khOr'){fired.push(e.key+':'+e.kind);if(!samples.has(e.kind))samples.set(e.kind,[g,e])}
      g.ev.length=0;
    }
  }
  const share=(g,p,id,heal)=>{const A=g.led?.m[p.id];if(!A)return 0;const t=heal?A.sh+A.ab:A.sd;return t?(heal?A.h:A.d)[id]/t||0:0};
  const dps={warrior:[1,2],paladin:[2],hunter:[0,1,2],rogue:[0,1,2],priest:[2],mage:[0,1,2]};
  mobAI=()=>{};
  for(const cls in dps)for(const ti of dps[cls]){
    const {g,p,id}=fight(cls,ti);step(g,90,true);
    const k=share(g,p,id);
    check.ok(k>.03&&k<.16,cls+ti+' 橙装伤害占比 '+(k*100).toFixed(1)+'%');
  }
  // 竞技场、战场不生效
  {
    const {g,p}=fight('mage',1);
    check.ok(khOrReady(g,p));g.kind='arena';check.ok(!khOrReady(g,p));g.kind='bg';check.ok(!khOrReady(g,p));
  }
  // 三系升阶。用同样的 T3 装备与木桩核对来源占比，真正的火、冰、雷事件都须命中。
  const results=[];
  for(const ti of [0,1,2]){
    const shares=[];
    for(const rank of [1,2,3]){
      const sample=[];
      for(let seed=45119;seed<45124;seed++){
        const {ch,g,p,id}=fight('mage',ti,{seed});
        const gear={weapon:'khlegend_mage_57',trinket:'nt_dragon_trinket',trinket2:'nt_rider_trinket',
          ring2:'rare6_nt_king',back:'nt_dragon_back',neck:'nt_dragon_neck',wrist:'nt_dragon_wrist'+CLS.mage.at};
        for(const slot of SLOTS)ch.eq[slot]=gear[slot]||'set3_mage_'+slot;
        ch.eq[ITEM[id].slot]=id;
        if(rank>1)ch.khOrT={[id]:rank};
        // 只量橙装自己的占比，团本套装的 2、4、6 件先关掉
        const bare=charStats(ch);delete bare.flags.khSuC;delete bare.flags.khSu2;delete bare.flags.khSu4;delete bare.flags.khSu6;
        refreshHero(g,bare);
        check.equal(p.flags.khOrT,rank);
        const from=fired.length;
        step(g,120,true);
        sample.push(share(g,p,id)*100);
        const effects=fired.slice(from);
        if(rank===3)for(const k of [['dive'],['echo'],['stake','awake','spark']][ti])check.ok(effects.includes('mage'+ti+':'+k),'三阶事件 '+k);
        else for(const k of ['dive','echo','awake'])check.ok(!effects.includes('mage'+ti+':'+k));
      }
      const mean=sample.reduce((x,y)=>x+y,0)/sample.length;
      shares.push(+mean.toFixed(2));
      check.ok(mean>=[6,9.5,13][rank-1]&&mean<=[10,12,15][rank-1],ti+' 系 '+rank+' 阶占比 '+mean);
    }
    results.push(shares);
  }
  for(const i of [1,2]){
    const v=results.map(r=>r[i]);check.ok(Math.max(...v)-Math.min(...v)<2);
  }
  console.log('五种子 120 秒 T3 单体木桩，橙装占比 %（炎、冰、雷）',JSON.stringify(results));
  // 炎爆只能引爆有蓄能的凤火。追加伤害不递归、不多生成朱雀。
  {
    const {g,p,b}=fight('mage',0);
    p.flags.khOrT=3;g.led=ledNew();
    const impact=(id,ex={})=>{
      g.led.at(p.id,id);
      khOrHit(g,p,b,100,true,{khFrom:id,...ex});
      khOrFlush(g);
    };
    impact('m_pyro');const first=p.khOr.fire;
    impact('m_pyro');check.equal(p.khOr.fire,first);
    for(let i=0;i<8;i++)impact('m_bolt');
    check.equal(p.khOr.fire.until,10);
    const old=first.sum;
    impact('m_bolt',{khOr:1});check.equal(first.sum,old);
    impact('m_pyro');check.notEqual(p.khOr.fire,first);check.equal(p.khOr.fire.sum,0);
    check.ok(p.khOr.bird.until===8);
    const bird=p.khOr.bird;impact('m_pyro');check.equal(p.khOr.bird,bird);
    const enemy=mkMob(g,'t_fei',40,30,10,{face:0});enemy.combat=true;p.target=enemy.id;b.alive=false;
    khOrTick(g,p);check.equal(bird.tid,enemy.id);
    ev(g,{k:'wipe'});check.equal(p.khOr,null);
  }
  // 进入冰面后移动读条，短暂擦边容错，持续走出后中断。竞技场和战场不保留效果。
  {
    const {g,p,b}=fight('mage',1);
    p.flags.khOrT=3;khOrState(p);khOrIce(g,p,b,200);
    p.mx=.1;p.my=0;
    check.equal(castSk(g,p,'m_bolt',true),'ok');
    check.ok(p.cast&&p.cast.dur<skv(p,'m_bolt','cast'));
    for(let i=0;i<60;i++){g.t+=TICK;unitUpdate(g,p,TICK)}
    check.ok(!p.cast&&g.proj.some(o=>o.s===p.id));
    check.equal(castSk(g,p,'m_bolt',true),'ok');
    p.y=57;g.t+=.1;unitUpdate(g,p,TICK);check.ok(p.cast);
    g.t+=.1;unitUpdate(g,p,TICK);check.ok(!p.cast);
    p.y=0;g.kind='arena';check.ok(!khOrSkate(g,p));
    g.kind='bg';check.ok(!khOrSkate(g,p));
    g.kind='field';khOrReset(g);check.ok(!khOrSkate(g,p));
  }
  {
    const {g,p,b}=fight('mage',2);
    p.flags.khOrT=3;g.led=ledNew();
    p.stk=null;doSkill(g,p,'m_chain',b);check.ok(!p.khOr?.list.length);
    p.stk={id:'charge',n:t2charge(p),t:4};doSkill(g,p,'m_chain',b);
    check.equal(p.khOr.list.length,1);
    doSkill(g,p,'m_blink',null);
    check.equal(p.khOr.list[0].x,p.x);check.equal(p.khOr.list[0].y,p.y);
    for(let i=0;i<4;i++)khOrStake(g,p,b);
    check.equal(p.khOr.list.length,2);
    const s=p.khOr;s.dragons=0;
    for(let i=0;i<3;i++)khOrLightning(g,p,b,s,50);
    check.equal(s.awake.free,3);
    for(let i=0;i<3;i++){
      p.gcd=0;p.cds.m_bolt=0;p.res=p.resMax;
      check.equal(castSk(g,p,'m_bolt',true),'ok');check.equal(s.awake.free,2-i);check.ok(!p.cast);
    }
    for(let i=1;i<=6;i++){g.t=i;khOrTick(g,p)}
    check.ok(!s.awake);g.t=9;khOrTick(g,p);check.equal(s.list.length,0);
  }
  // 试炼按阶位和穿戴判断。高层向下兼得，搭车同样算。跨周回拨和连点不能多发。
  {
    const {ch,g,p,id}=fight('mage',0);
    addChar(ch);const wk=weekKey(Date.now());
    const run=(lv,inTime=true,week=wk,key=p.flags.khOrange)=>{
      const out={lv,inTime};
      khOrKeystone(ch,{ks:{own:false,orKey:key},player:p},out,week);return out;
    };
    check.ok(!run(12,false).weekShards&&!ch.khOrTry);
    check.equal(run(8).weekShards,1);check.equal(ch.khOrTry[id].lv,8);
    check.equal(run(9,true,wk,'').orTrial,undefined);check.equal(ch.khOrTry[id].lv,8);
    check.equal(run(10).weekShards,1);check.equal(run(10).weekShards,undefined);
    check.equal(run(11,true,weekKey(Date.now()+7*864e5)).weekShards,2);
    check.ok(!run(12).weekShards);check.equal(ch.khShards,4);
    check.ok(!khOrAscend(ch,id,1,saveGame));ch.khShards=34;
    check.ok(!khOrAscend(ch,id,1,()=>false));check.equal(ch.khShards,34);check.ok(!ch.khOrT);
    check.ok(!khOrAscend(ch,id,1,()=>{throw Error('模拟写入失败')}));
    check.ok(khOrAscend(ch,id,1,saveGame));check.equal(ch.khShards,24);
    check.ok(!khOrAscend(ch,id,1,saveGame));check.ok(!khOrAscend(ch,id,2,saveGame));
    check.equal(khOrTrial(ch,0,true,{khOrange:'mage1'}),'');check.equal(ch.khOrTry[id].boss,0);
    const globalG=G;
    G=newDungeon(charStats(ch),'youdu',45119,{heroic:true,from:0,done:[]});
    khQueueLoot('t_taotie',true);check.equal(ch.khOrTry[id].boss,1);
    check.ok(ch.khLoot[0].orTrial.includes('三阶'));G=globalG;
    check.ok(khOrAscend(ch,id,2,saveGame));check.equal(ch.khShards,0);check.equal(ch.khOrT[id],3);
    check.ok(!khOrAscend(ch,id,2,saveGame));
    const disk=JSON.parse(khReadDisk());khCheckImport(disk);
    const saved=disk.chars[disk.cur];check.equal(saved.khOrT[id],3);
    saved.khOrT[id]=4;check.throws(()=>khCheckImport(disk),/阶位/);
    saved.khOrT[id]=3;saved.khOrTry[id].boss=5;check.throws(()=>khCheckImport(disk),/试炼/);
    saved.khOrTry[id].boss=1;saved.khOrWeek.n=3;check.throws(()=>khCheckImport(disk),/每周碎片/);
  }
  // 守誓：灼地烧满 30 次套盾
  {
    const {g,p}=fight('paladin',0,{tough:true});
    for(let i=0;i<8&&!(p.khOrSh>0);i++){p.cds.pl_ground=0;doSkill(g,p,'pl_ground',null);step(g,8,false)}
    check.ok(fired.includes('paladin0:oath'),'圣誓护盾套上了');
  }
  mobAI=realMob;
  // 铁壁：挨打叠龟甲，盾击压进盾里减伤
  {
    const {g,p,b}=fight('warrior',0,{tough:true});
    b.target=p.id;step(g,12,false);
    check.ok(p.khOr?.n>0,'挨打叠了龟甲 '+(p.khOr?.n||0));
    const n=p.khOr.n;doSkill(g,p,'w_bash',b);step(g,TICK,false);
    check.ok(p.khOrDrT>g.t&&Math.abs(p.khOrDr-.015*n)<1e-9,'盾击后减伤 '+(p.khOrDr*100).toFixed(1)+'%');
    check.ok(fired.includes('warrior0:turtle'));
  }
  // 治疗：带两个受伤的队友
  botAI=()=>{};mobAI=()=>{};
  function healers(cls,ti){
    const f=fight(cls,ti),{g}=f;
    const mate=c=>{const ch=hero(c,c==='warrior'?0:1);const u=mkHero(g,charStats(ch),40,60,false);u.hp=Math.round(u.hpMax*.25);return u};
    f.a=mate('warrior');f.c=mate('rogue');
    step(g,TICK,false);
    return f;
  }
  {
    const {g,p,a,id}=healers('paladin',1);
    for(let i=0;i<40&&!fired.includes('paladin1:sun');i++){p.res=p.resMax;doSkill(g,p,'pl_light',p);step(g,.1,false)}
    check.ok(fired.includes('paladin1:sun'),'金乌存满飞起');
    const before=a.hp;step(g,3.5,false);
    check.ok(a.hp>before&&share(g,p,id,true)>0,'金乌把溢出的治疗分给了受伤的队友');
  }
  {
    const {g,p,a,id}=healers('priest',0);
    doSkill(g,p,'p_hot',a);step(g,hasBuff(a,'hot').t+2,false);
    check.ok(fired.includes('priest0:lotus')&&share(g,p,id,true)>0,'抚慰跳完开了青莲');
  }
  {
    const {g,p,a,c,b}=healers('priest',1);
    a.hp=a.hpMax;c.hp=Math.round(c.hpMax*.2);
    doSkill(g,p,'p_ward',a);check.ok(a.khOrW0>0);
    dealDmg(g,b,a,a.shield*3,{raw:1});step(g,TICK,false);
    check.ok(fired.includes('priest1:lotusShield')&&c.khOrSh>0,'庇护碎了，金莲护盾给了血最少的人');
    const sh=c.khOrSh,hp=c.hp;dealDmg(g,b,c,sh/2,{raw:1});
    check.ok(c.hp===hp&&c.khOrSh<sh,'金莲护盾挡下了伤害');
  }
  mobAI=realMob;botAI=realBot;
  // 画面：每种事件都画得出来（只往特效队列里放东西，不碰内核）
  for(const [kind,[g,e]] of samples){FX.low=false;khOrFX(g,e)}
  check.ok(FX.rings.length+FX.beams.length>0&&FX.texts.length>0,'橙装特效进了画面队列');
  const kinds=new Set(fired);
  for(const k of ['warrior1:axe','warrior2:wave','paladin2:guard','paladin2:hammer','hunter0:feather','hunter1:cubcall','hunter2:swamp','rogue0:shadow','rogue1:egg','rogue2:clone','priest2:lamp','mage0:phoenix','mage1:spike','mage2:dragon'])
    check.ok(kinds.has(k),'没看到效果 '+k);
  return kinds.size;
}
const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
check.ok(js,'未找到游戏入口');
const disk=new Map();
let seed=151;
const math=Object.create(Math);
math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const context={check,console,Math:math,Date:class extends Date{static now(){return 1797408000000}},
  window:{addEventListener(){}},performance:{now:()=>0},setInterval(){},requestAnimationFrame(){},
  document:{head:{insertAdjacentHTML(){}},querySelector:()=>({querySelectorAll(){return []},classList:{add(){},remove(){},toggle(){}}}),querySelectorAll:()=>[]},
  localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)}};
new Script(js.replace('/* party05-end */',()=>'globalThis.result=('+run.toString()+')();'),{filename:file})
  .runInNewContext(context,{timeout:120000});
console.log('通过 · 橙装：24 件数据、核心通用各穿一件、主修生效、掉落与 150 次保底、个人掉落存档、'+context.result+' 种效果画面事件、竞技场不生效');
