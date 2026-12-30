'use strict';
// node tests/orange2-gear-test.cjs [index.html]。双橙的装备规则：核心、通用各穿一件，替换、双槽、换装方案、换主修，
// 通用橙装自动发放，27 件升阶与回滚，两件同时推进试炼，非法存档拒收，旧存档照读，界面文字。只用内存存档和临时角色，不测战斗效果。
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
const check=require('node:assert/strict');
const {webcrypto}=require('node:crypto');

async function run(){
  loadGame();SND_ON=false;sfx=khChime=()=>{};
  const told=[];toast=s=>{told.push(s)};feed=s=>{told.push(s)};
  const copy=v=>JSON.parse(JSON.stringify(v)),clean=copy(SAVE);
  const cores=cls=>TREE[cls].map((_,ti)=>khOrangeId(cls,ti)),stat=ch=>charStats(ch).flags;
  // 三系各点五点，主修随时能换
  function hero(cls,ti=0,lv=40){
    const ch=newChar('seal','human',cls,'双橙'+cls);ch.lv=lv;ch.khFinds={};
    for(const [i,tree] of TREE[cls].entries())for(const t of tree.t){
      if(talSpent(ch,i)>=5)break;
      while(talSpent(ch,i)<5&&talAdd(ch,t.id));
    }
    check.ok(khMainSet(ch,ti),cls+' 换主修 '+ti);
    return ch;
  }
  function fresh(ch){SAVE=copy(clean);SAVE.chars=[ch];SAVE.cur=0;CH=ch;G=null;SCREEN='city';return ch}
  const reload=()=>{check.ok(saveGame());khCheckImport(JSON.parse(khReadDisk()));loadGame();return CH};
  const good=()=>khCheckImport(JSON.parse(khSerialize(SAVE)));

  // 一、27 件：每个职业三件核心加一件通用，部位互不相撞，都有三阶，条件一样
  check.equal(Object.keys(KH_ORANGE_UP).length,27);
  for(const cls of CLS_ALL){
    const com=ITEM[khOrangeComId(cls)];
    check.deepEqual(com.khOrange,{cls,common:1});check.equal(com.setCls,cls);
    check.ok(!cores(cls).some(id=>ITEM[id].slot===com.slot),cls+' 通用和核心的部位相撞');
    for(const id of [...cores(cls),com.id]){
      check.deepEqual(KH_ORANGE_UP[id].map(r=>[r.cost,r.lv,r.boss||0]),[[0,0,0],[10,8,0],[24,10,1]]);
      check.ok(KH_ORANGE_UP[id].every(r=>r.n&&r.d));
    }
  }

  // 二、两件同穿，都生效；通用不挑主修，竞技属性照旧走 charStats
  for(const cls of CLS_ALL)for(let ti=0;ti<TREE[cls].length;ti++){
    const ch=hero(cls,ti),core=khOrangeId(cls,ti),com=khOrangeComId(cls);
    ch.bag=[com,core];
    check.ok(equip(ch,1)&&equip(ch,0),cls+ti+' 应能同时穿两件');
    check.equal(khOrangeWorn(ch).id,core);check.equal(khOrangeWorn(ch,true).id,com);
    const f=stat(ch);
    check.equal(f.khOrange,cls+ti);check.equal(f.khOrT,1);check.equal(f.khOrCom,cls);check.equal(f.khOrComT,1);
    check.equal(khOrActive(ch),core);check.equal(khOrActive(ch,true),com);
    check.ok(khMainSet(ch,(ti+1)%TREE[cls].length));
    check.equal(stat(ch).khOrange,undefined);check.equal(stat(ch).khOrCom,cls,'换主修不影响通用');
    ch.lv=39;check.equal(stat(ch).khOrCom,undefined,'39 级都不生效');ch.lv=40;
    fresh(ch);good();
  }

  // 三、换上另一件核心：旧的回背包，空格用背包里最好的补，通用和同格替换不受影响
  {
    const ch=hero('rogue',1);      // 核心：饰品、戒指、披风。通用：护腕
    ch.eq={ring:'khor_rogue_1',ring2:'rare6_nt_king',trinket:'nt_dragon_trinket',trinket2:'nt_king_trinket',wrist:'khor_common_rogue'};
    ch.bag=['g_ring2_19','khor_rogue_0','set3_rogue_ring','khor_rogue_2'];
    check.ok(!khCanSlot(ch,ITEM.khor_rogue_0,'trinket'),'直接叠穿不行，要走替换');
    const before=[...Object.values(ch.eq),...ch.bag].sort();
    check.ok(equip(ch,1));
    check.equal(khOrangeWorn(ch).id,'khor_rogue_0');check.equal(khOrangeWorn(ch,true).id,'khor_common_rogue');
    check.equal(ch.eq.ring,'set3_rogue_ring','空出来的戒指格补上背包里最好的');
    check.ok(ch.bag.includes('khor_rogue_1')&&ch.bag.includes('g_ring2_19'));
    check.deepEqual([...Object.values(ch.eq),...ch.bag].sort(),before,'替换不增减物品');
    // 没有能补的就空着
    ch.bag=['khor_rogue_2'];ch.eq={trinket:'khor_rogue_0',wrist:'khor_common_rogue'};
    check.ok(equip(ch,0));check.deepEqual(ch.eq,{wrist:'khor_common_rogue',back:'khor_rogue_2'});check.deepEqual(ch.bag,['khor_rogue_0']);
    fresh(ch);good();
  }
  // 背包满：放不下就什么都不动，有东西能补上空格就不占新格子
  {
    const ch=hero('rogue',1),cap=khBagCap(ch);
    ch.eq={ring:'khor_rogue_1',trinket:'nt_dragon_trinket',trinket2:'nt_king_trinket'};
    ch.bag=['khor_rogue_0',...Array(cap-1).fill('w_sword')];
    const was=JSON.stringify(ch);
    check.equal(khOrangePlan(ch,'khor_rogue_0','trinket'),null);
    check.ok(!equip(ch,0));check.equal(JSON.stringify(ch),was);
    check.ok(!isUp(ch,'khor_rogue_0'));
    ch.bag[1]='rare6_nt_king';check.ok(equip(ch,0));
    check.equal(ch.bag.length,cap);check.equal(ch.eq.ring,'rare6_nt_king');check.equal(khOrangeWorn(ch).id,'khor_rogue_0');
  }

  // 四、双槽：两件核心不能一格一件，穿哪一格都只剩新的那件
  for(const [cls,a,b,slot] of [['paladin',1,2,'trinket'],['paladin',2,1,'trinket2']]){
    const ch=hero(cls,a),old=khOrangeId(cls,a),next=khOrangeId(cls,b),other=slot==='trinket'?'trinket2':'trinket';
    ch.eq={[slot]:old,[other]:'nt_dragon_trinket'};ch.bag=[next];
    check.equal(khEquipSlot(ch,ITEM[next]),slot,'同类已穿的那一格优先');
    check.ok(!khCanSlot(ch,ITEM[next],other));
    check.ok(equip(ch,0,other));
    check.equal(ch.eq[other],next);check.equal(ch.eq[slot],'nt_dragon_trinket','换下的饰品补进空出来的格子');
    check.equal(SLOTS.filter(s=>ITEM[ch.eq[s]]?.khOrange).length,1);check.deepEqual(ch.bag,[old]);
    fresh(ch);good();
    const bad=JSON.parse(khSerialize(SAVE));bad.chars[0].eq={trinket:old,trinket2:next};
    check.throws(()=>khCheckImport(bad),/栏位|单件/);
  }
  // 同一格直接替换
  {
    const ch=hero('priest',0);ch.eq={neck:'khor_priest_0',wrist:'khor_common_priest'};ch.bag=['khor_priest_2'];
    check.ok(equip(ch,0));check.equal(ch.eq.neck,'khor_priest_2');check.deepEqual(ch.bag,['khor_priest_0']);
    check.equal(ch.eq.wrist,'khor_common_priest');
  }

  // 五、一键换装：身上的核心对不上主修、背包里有对的才换，对的不会被别系换下
  {
    const ch=hero('hunter',0);ch.eq={wrist:'khor_hunter_0'};ch.bag=['khor_hunter_1','khor_hunter_2','khor_common_hunter'];
    check.ok(!isUp(ch,'khor_hunter_1')&&!isUp(ch,'khor_hunter_2'));
    check.ok(isUp(ch,'khor_common_hunter'));
    check.equal(equipBest(ch),1);check.equal(khOrangeWorn(ch).id,'khor_hunter_0');check.equal(khOrangeWorn(ch,true).id,'khor_common_hunter');
    check.ok(khMainSet(ch,2));check.ok(isUp(ch,'khor_hunter_2')&&!isUp(ch,'khor_hunter_1'));
    equipBest(ch);check.equal(khOrangeWorn(ch).id,'khor_hunter_2');check.equal(khOrangeWorn(ch,true).id,'khor_common_hunter');
    check.ok(!isUp(ch,'khor_hunter_0'));
  }

  // 六、换主修：核心跟着换，通用留着。没有对应的、没穿核心的、背包放不下的都不动
  for(const cls of CLS_ALL){
    const ch=hero(cls,0),com=khOrangeComId(cls);
    ch.eq={[ITEM[cores(cls)[0]].slot]:cores(cls)[0],[ITEM[com].slot]:com};ch.bag=cores(cls).slice(1);
    for(const ti of cores(cls).length>2?[1,2,0,2]:[1,0,1]){
      check.ok(khMainSet(ch,ti));
      check.deepEqual(khOrangeFollow(ch),{id:khOrangeId(cls,ti)});
      check.equal(khOrActive(ch),khOrangeId(cls,ti));check.equal(khOrActive(ch,true),com);
      check.equal(ch.bag.length,cores(cls).length-1);check.equal(khOrangeFollow(ch),null,'已经对上就不再动');
    }
    fresh(ch);good();
    ch.bag=[];check.ok(khMainSet(ch,cores(cls).length>2?1:0));const was=JSON.stringify(ch);
    check.equal(khOrangeFollow(ch),null);check.equal(JSON.stringify(ch),was,'背包里没有对应的那件');
    ch.bag=[khOrangeWorn(ch).id,khOrangeId(cls,khSpec(ch).ti)];delete ch.eq[khOrangeWorn(ch).slot];
    check.equal(khOrangeFollow(ch),null,'没穿核心的不代穿');
  }
  {
    const ch=hero('warrior',1);      // 护腕换戒指，两个戒指都满、背包也满
    ch.eq={wrist:'khor_warrior_1',ring:'rare6_nt_king',ring2:'set3_warrior_ring',neck:'khor_common_warrior'};
    ch.bag=['khor_warrior_2',...Array(khBagCap(ch)-1).fill('w_sword')];
    check.ok(khMainSet(ch,2));const was=JSON.stringify(ch);
    check.deepEqual(khOrangeFollow(ch),{id:'khor_warrior_2',full:1});check.equal(JSON.stringify(ch),was);
    fresh(ch);told.length=0;khFollowOrange();check.match(told.at(-1),/背包满了.*蚩尤血环/);
    ch.bag.pop();khFollowOrange();check.match(told.at(-1),/核心橙装换成「蚩尤血环」/);
    check.equal(ch.eq.neck,'khor_common_warrior');
    // 战斗中不换
    ch.bag.push('khor_warrior_1');ch.bag.splice(ch.bag.indexOf('khor_warrior_1'),1);
    check.ok(khMainSet(ch,1));G={kind:'field',player:{combat:true}};check.equal(khOrangeFollow(ch),null);G=null;
    check.deepEqual(khOrangeFollow(ch),{id:'khor_warrior_1'});
  }

  // 七、换装方案：两件一起存、一起换。方案里没通用就照方案，另外提醒。主修预设只换核心，通用留着
  {
    const ch=fresh(hero('mage',0));
    ch.eq={back:'khor_mage_0',wrist:'khor_common_mage',neck:'nt_dragon_neck',ring:'rare6_nt_king'};
    check.ok(khFitSave(ch,0,'炎'));
    ch.bag=['khor_mage_1','nt_dragon_back'];
    check.ok(equip(ch,0));check.equal(ch.eq.back,'nt_dragon_back');check.equal(ch.eq.wrist,'khor_common_mage');
    check.ok(khFitSave(ch,1,'冰'));
    const all=()=>[...Object.values(ch.eq),...ch.bag].sort(),stock=all();
    for(const i of [0,1,0]){
      const r=khFitApply(ch,i);check.ok(r.ok&&!r.off,r.reason);
      check.equal(khOrangeWorn(ch).id,khOrangeId('mage',i));check.equal(khOrangeWorn(ch,true).id,'khor_common_mage');
      check.ok(khFitMatch(ch,ch.khFits[i]));check.deepEqual(all(),stock);good();
    }
    ch.khFits[2]={name:'旧方案',eq:{back:'khor_mage_0',ring:'rare6_nt_king'}};
    const r=khFitApply(ch,2);check.ok(r.ok);check.equal(r.off,'khor_common_mage');check.equal(khOrangeWorn(ch,true),null);
    check.deepEqual(all(),stock);check.ok(khFitMatch(ch,ch.khFits[2]));
    // 一套方案里不能有两件核心
    ch.khFits[2].eq={back:'khor_mage_0',neck:'khor_mage_1'};const was=JSON.stringify(ch);
    check.ok(!khFitApply(ch,2).ok);check.equal(JSON.stringify(ch),was);
    check.throws(good,/栏位|单件/);
  }
  for(const make of [khMidWarriorPreset,khHunterPreset,khPaladinPreset,khLowPaladinPreset,khRoguePreset]){
    SAVE=copy(clean);CH=null;G=null;
    const ch=make('seal'),com=khOrangeComId(ch.cls),linked=Object.values(ch.khFits[0]).find(v=>v===1)&&true;
    check.ok(linked);fresh(ch);
    check.equal(khOrangeGrant(ch),com);check.equal(khOrangeGrant(ch),'');
    check.ok(equip(ch,ch.bag.indexOf(com)));
    const all=()=>[...Object.values(ch.eq),...ch.bag].sort(),stock=all();
    for(const i of [0,1,2,0]){
      if(khSpec(ch).ti!==i){const r=khFitApply(ch,i);check.ok(r.ok&&!r.off,r.reason)}
      check.equal(khSpec(ch).ti,i);check.equal(khOrActive(ch),khOrangeId(ch.cls,i));check.equal(khOrActive(ch,true),com,'主修预设留着通用');
      check.ok(khFitMatch(ch,ch.khFits[i]),'穿着通用也认得是这套预设');check.deepEqual(all(),stock);
    }
  }

  // 八、通用橙装自动给：读档、刚拿到核心都检查，手上有就不再给
  for(const cls of CLS_ALL){
    const com=khOrangeComId(cls),ch=fresh(hero(cls,0));
    reload();check.ok(!hasItem(CH,com)&&!CH.khOrNew,'没有核心就没有');check.equal(khOrangeNews(CH),'');
    CH.bag.push(cores(cls).at(-1));
    for(let i=0;i<3;i++){reload();check.equal(CH.bag.filter(id=>id===com).length,1);check.equal(CH.khOrNew,1)}
    check.equal(CH.khFinds[com].source,'拥有核心橙装后自动获得');
    check.ok(khOrangeNews(CH).includes(ITEM[com].n));check.equal(khOrangeNews(CH),'','只提示一次');
    // 以前卖掉过的，首获记录还在，补发一件；卖掉的核心也能再掉
    CH.bag.splice(CH.bag.indexOf(com),1);
    for(let i=0;i<2;i++){reload();check.equal(CH.bag.filter(id=>id===com).length,1)}
    khOrangeNews(CH);const sold=cores(cls).at(-1);CH.bag.splice(CH.bag.indexOf(sold),1);CH.khFinds[sold]={at:1};
    for(const id of cores(cls))if(id!==sold&&!hasItem(CH,id))CH.bag.push(id);
    check.equal(khOrangePick(CH),sold);CH.bag.push(sold);check.equal(khOrangePick(CH),'','三件都在手上才换碎片');
    // 核心早就不在手里，首获记录还在，也算拥有过
    const late=fresh(hero(cls,0));late.khFinds={[cores(cls)[1]]:{at:1}};
    reload();check.ok(CH.bag.includes(com));
    // 穿在身上、在待领取里也算；39 级先不给，满级再给
    const worn=fresh(hero(cls,0,39));worn.khStash=[{id:cores(cls)[0],boss:'nt_dragon',kills:1}];
    reload();check.ok(!hasItem(CH,com));CH.lv=40;reload();check.ok(hasItem(CH,com));
    // 别的职业的核心不算
    const wrong=fresh(hero(cls,0)),alien=CLS_LIST.find(c=>c!==cls);
    wrong.bag=[khOrangeId(alien,0)];reload();check.ok(!hasItem(CH,com)&&!hasItem(CH,khOrangeComId(alien)));
  }
  // 背包满：进待领取，领走以后仍然只有一件
  {
    const com='khor_common_priest';
    fresh(hero('priest',0));CH.bag=['khor_priest_0',...Array(khBagCap(CH)-1).fill('w_sword')];
    reload();reload();
    check.equal(CH.khStash.filter(r=>r.id===com).length,1);check.equal(CH.bag.length,khBagCap(CH));
    check.match(khOrangeNews(CH),/待领取/);
    CH.bag.pop();check.ok(khStashTake(CH,CH.khStash[0]));reload();
    check.ok(!CH.khStash);check.equal(CH.bag.filter(id=>id===com).length,1);
  }
  // 掉落表里没有通用：三件核心都有才给碎片，跟通用在不在无关
  {
    const ch=hero('mage',2),hit=()=>0,out=[];
    for(let i=0;i<3;i++){const r=khOrangeRoll(ch,'nt_dragon',false,hit);out.push(r.id);ch.bag.push(r.id)}
    check.deepEqual(out,['khor_mage_2','khor_mage_0','khor_mage_1']);
    check.deepEqual(khOrangeRoll(ch,'nt_dragon',false,hit),{shards:KH_ORANGE_SHARDS});
    check.ok(!hasItem(ch,'khor_common_mage'));
  }
  // 秘境首领掉核心时一起到手，提示两句
  {
    fresh(hero('hunter',1));told.length=0;
    check.equal(khOrangeKsClear(CH,{ks:{}},'qinpi',()=>0).id,'khor_hunter_1');
    check.deepEqual(CH.bag,['khor_hunter_1','khor_common_hunter']);
    check.deepEqual(told,['核心橙装 · 兽王项圈 · 已放进背包','通用橙装 · 追风猎氅 · 已放进背包']);
    khOrangeKsClear(CH,{ks:{}},'qinpi',()=>0);
    check.equal(CH.bag.filter(id=>id==='khor_common_hunter').length,1);good();
  }
  // 橙装不能卖也不能分解：背包、满包时的战利品页、整理页都一样，按钮灰着并写明原因。卖了就再也不掉，所以一件都不放行
  for(const cls of CLS_ALL)for(const id of [...cores(cls),khOrangeComId(cls)]){
    const ch=fresh(hero(cls,0));ch.bag=[id,id];ch.gold=7;
    check.equal(sellAt(ch,0,true),0);check.equal(sellAt(ch,0),0);sellJunk(ch);
    check.ok(!isJunk(ch,id)&&!khSpareRows(ch).length);
    for(const sell of [true,false])check.equal(khSalvage(ch,[{id,i:0,value:5}],sell),false);
    check.ok(!khClaimRoll(ch,khOrangeRow(ch,id,'nt_dragon',1),'sell',true));
    check.deepEqual(ch.bag,[id,id]);check.equal(ch.gold,7);check.ok(!ch.khEssence);
    ITEM_SEL='b:0';const side=khFitBagDetails();ITEM_SEL=null;
    check.ok(/data-khf="sell" disabled>橙装不能卖</.test(side)&&side.includes('不能卖也不能分解'),cls+' 背包里没写原因');
    check.ok(!side.includes('卖 '+ITEM[id].price));
  }
  {
    const ch=fresh(hero('mage',1)),id=khOrangeId('mage',1),real=popup;let view;
    ch.bag=[khOrangeId('mage',0),...Array(khBagCap(ch)-1).fill('w_sword')];
    ch.khLoot=[{boss:'nt_dragon',title:'永夜黑龙',last:true,index:0,rolls:[khOrangeRow(ch,id,'nt_dragon',1)],xp:0}];
    popup=(_,html,b)=>{view={html,b}};khRunLoot(()=>{});
    const press=t=>view.b.find(b=>b.t===t);
    check.ok(press('橙装不能卖').disabled&&!press('出售掉落'));
    press('橙装不能卖').fn();check.ok(ch.khLoot.length&&press('稍后领取'),'灰按钮点了没有反应');
    press('整理背包').fn();
    check.equal(view.html.match(/disabled>橙装不能卖</g)?.length,1);check.equal(view.html.match(/data-sell="/g)?.length,khBagCap(ch)-1);
    press('返回战利品').fn();press('稍后领取').fn();check.equal(ch.khStash[0].id,id);popup=real;
  }
  // 团本个人掉落：收下、换上、待领取，哪种处理都算拿到过核心
  for(const how of ['bag','wear','hold']){
    const ch=fresh(hero('warrior',1));
    if(how==='hold')ch.bag=Array(khBagCap(ch)).fill('w_sword');
    const r=khOrangeRow(ch,'khor_warrior_1','nt_dragon',1);
    check.ok(khClaimRoll(ch,r,how,true),how);
    const com='khor_common_warrior',held=ch.khStash?.some(x=>x.id===com);
    check.equal(ch.bag.includes(com),how!=='hold');check.equal(!!held,how==='hold');
    // 分配结果页把一起到手的通用橙装列在核心下面
    check.equal(r.orGift,com);
    check.ok(khLootRecap({title:'永夜黑龙',index:1,rolls:[r]}).includes('通用橙装，一起到手'));
    check.ok(!khClaimRoll(ch,r,how,true));reload();
    check.equal(CH.bag.filter(id=>id===com).length+(CH.khStash||[]).filter(x=>x.id===com).length,1);
  }
  // 战利品直接换上另一件核心：旧的回背包，放不下就换不了
  {
    const ch=fresh(hero('warrior',2));ch.eq={wrist:'khor_warrior_1',neck:'khor_common_warrior'};
    const full=copy(ch);full.bag=Array(khBagCap(ch)).fill('w_sword');
    check.ok(!khClaimRoll(full,khOrangeRow(full,'khor_warrior_2','nt_dragon',1),'wear'));
    const r=khOrangeRow(ch,'khor_warrior_2','nt_dragon',1);
    check.ok(khClaimRoll(ch,r,'wear'));check.ok(r.worn);
    check.deepEqual(ch.eq,{neck:'khor_common_warrior',ring:'khor_warrior_2'});check.deepEqual(ch.bag,['khor_warrior_1']);good();
  }

  // 九、27 件都能升到三阶。没穿、条件不够、碎片不够、写盘失败都不扣东西
  for(const cls of CLS_ALL){
    const com=khOrangeComId(cls);
    for(const id of [...cores(cls),com]){
      const it=ITEM[id],common=!!it.khOrange.common,ch=fresh(hero(cls,common?1:it.khOrange.ti));
      const flags=()=>stat(ch),rank=()=>common?flags().khOrComT:flags().khOrT;
      ch.eq={[it.slot]:id};ch.khShards=9;
      check.equal(khOrTier(ch,id),1);check.ok(!khOrAscend(ch,id,1,saveGame),'没试炼');
      check.match(khOrTrial(ch,8,false,flags()),/二阶试炼完成/);check.equal(khOrTrial(ch,8,false,flags()),'');
      check.ok(!khOrAscend(ch,id,1,saveGame),'碎片不够');
      ch.khShards=34;
      check.ok(!khOrAscend(ch,id,1,()=>false));check.ok(!khOrAscend(ch,id,1,()=>{throw Error('写入失败')}));
      check.equal(ch.khShards,34);check.ok(!ch.khOrT);
      const eq=ch.eq;ch.eq={};check.ok(!khOrAscend(ch,id,1,saveGame),'没穿着');ch.eq=eq;
      if(!common){check.ok(khMainSet(ch,(it.khOrange.ti+1)%TREE[cls].length));check.ok(!khOrAscend(ch,id,1,saveGame),'主修不对');check.ok(khMainSet(ch,it.khOrange.ti))}
      check.ok(khOrAscend(ch,id,1,saveGame));check.equal(ch.khShards,24);check.equal(rank(),2);
      check.ok(!khOrAscend(ch,id,1,saveGame)&&!khOrAscend(ch,id,2,saveGame));
      khOrTrial(ch,10,false,flags());check.ok(!khOrAscend(ch,id,2,saveGame),'还差英雄尾王');
      check.match(khOrTrial(ch,0,true,flags()),/三阶试炼完成/);
      check.ok(!khOrAscend(ch,id,2,()=>false));check.deepEqual(ch.khOrT,{[id]:2});check.equal(ch.khShards,24);
      check.ok(khOrAscend(ch,id,2,saveGame));check.equal(ch.khShards,0);check.equal(rank(),3);
      check.ok(!khOrAscend(ch,id,3,saveGame));check.equal(khOrTrial(ch,20,true,flags()),'');
      reload();check.deepEqual(CH.khOrT,{[id]:3});check.deepEqual(CH.khOrTry,{[id]:{lv:10,boss:1}});
    }
  }

  // 十、两件一起推进：同一趟各记各的，中途换过的那件不算，每周碎片只给一份
  {
    const ch=fresh(hero('mage',0)),wk=weekKey(Date.now());
    ch.eq={back:'khor_mage_0',wrist:'khor_common_mage'};
    const start=lv=>{const g=newDungeon(charStats(ch),'ruins',7,{ks:{lv,aff:['taotie']}});G=g;g.ks.go=true;g.ks.orKey=g.player.flags.khOrange;g.ks.orCom=g.player.flags.khOrCom;return g};
    const end=(g,lv,inTime=true)=>{const out={lv,inTime};khOrKeystone(ch,g,out,wk);G=null;return out};
    let out=end(start(8),8);
    check.equal(out.orTrial,'朱雀翎羽、时空行者护腕 · 二阶试炼完成，去衣橱升阶');check.equal(out.weekShards,1);
    check.deepEqual(ch.khOrTry,{khor_mage_0:{lv:8,boss:0},khor_common_mage:{lv:8,boss:0}});
    check.equal(end(start(9),9,false).orTrial,undefined,'超时不算');
    // 中途摘掉通用再戴回来，这趟只算核心
    let g=start(9);const bare={...charStats(ch)};bare.flags={...bare.flags};delete bare.flags.khOrCom;delete bare.flags.khOrComT;
    refreshHero(g,bare);refreshHero(g,charStats(ch));
    check.equal(g.ks.orKey,'mage0');check.equal(g.ks.orCom,'');
    out=end(g,9);check.equal(out.orTrial,'朱雀翎羽 · 已限时完成 9 层');check.ok(!out.weekShards);
    check.equal(ch.khOrTry.khor_mage_0.lv,9);check.equal(ch.khOrTry.khor_common_mage.lv,8);
    // 中途换过主修，这趟只算通用
    g=start(10);const swap={...charStats(ch)};swap.flags={...swap.flags,khOrange:'mage1'};refreshHero(g,swap);refreshHero(g,charStats(ch));
    out=end(g,10);check.equal(out.orTrial,'时空行者护腕 · 已限时完成 10 层');check.equal(out.weekShards,1);
    check.equal(ch.khOrTry.khor_mage_0.lv,9);
    // 计时从第一次开怪开始记下两件
    g=newDungeon(charStats(ch),'ruins',7,{ks:{lv:2,aff:['taotie']}});
    const e=g.units.find(u=>u.team===1&&u.alive);e.combat=true;ksTick(g,TICK);
    check.ok(g.ks.go);check.equal(g.ks.orKey,'mage0');check.equal(g.ks.orCom,'mage');
    // 英雄尾王一次推进两件，普通难度不算
    for(const heroic of [false,true]){
      G=newDungeon(charStats(ch),'youdu',7,{heroic,from:0,done:[]});khQueueLoot('t_taotie',true);
      check.equal(ch.khOrTry.khor_mage_0.boss,+heroic);check.equal(ch.khOrTry.khor_common_mage.boss,+heroic);
      if(heroic)check.equal(ch.khLoot.at(-1).orTrial,'朱雀翎羽 · 已击败英雄尾王；时空行者护腕 · 三阶试炼完成，去衣橱升阶');
      G=null;
    }
    // 两件分别升，互不影响
    ch.khShards=44;check.ok(khOrAscend(ch,'khor_common_mage',1,saveGame)&&khOrAscend(ch,'khor_common_mage',2,saveGame));
    check.ok(khOrAscend(ch,'khor_mage_0',1,saveGame));check.equal(ch.khShards,0);
    check.deepEqual(ch.khOrT,{khor_common_mage:3,khor_mage_0:2});
    const f=stat(ch);check.equal(f.khOrT,2);check.equal(f.khOrComT,3);reload();
  }

  // 十一、存档校验：合法的双橙都能过，非法组合逐条拒收
  {
    const ch=fresh(hero('paladin',2));
    ch.eq={trinket:'khor_paladin_2',back:'khor_common_paladin',wrist:'nt_dragon_wristplate'};
    ch.bag=['khor_paladin_0','khor_paladin_1'];ch.khFits=[{name:'双橙',eq:{...ch.eq}},null,null];
    ch.khOrT=Object.fromEntries([...cores('paladin'),'khor_common_paladin'].map((id,i)=>[id,1+i%3]));
    ch.khOrTry=Object.fromEntries(Object.keys(ch.khOrT).map(id=>[id,{lv:20,boss:1}]));
    ch.khFinds={khor_common_paladin:{at:0}};ch.khWish=['khor_common_paladin'];ch.khOrNew=1;
    const base=khSerialize(SAVE);khCheckImport(JSON.parse(base));
    const bad=(fn,why)=>{const s=JSON.parse(base);fn(s.chars[0]);check.throws(()=>khCheckImport(s),why)};
    bad(c=>{c.eq.wrist='khor_paladin_0'},/栏位|单件/);                      // 两件核心，不同部位
    bad(c=>{c.eq.trinket2='khor_paladin_1'},/栏位|单件/);                   // 两件核心，双槽
    bad(c=>{c.eq.trinket2='khor_paladin_2'},/栏位|单件/);                   // 同一件穿两格
    bad(c=>{c.khFits[0].eq.wrist='khor_paladin_0'},/栏位|单件/);            // 换装方案里两件核心
    bad(c=>{c.eq.back='khor_common_hunter'},/栏位|职业/);              // 别的职业的通用
    bad(c=>{c.eq.back='khor_warrior_0'},/栏位|职业/);                  // 别的职业的核心
    bad(c=>{c.eq.neck='khor_common_paladin'},/栏位|单件/);                  // 部位不对
    bad(c=>{c.lv=39;c.tal={}},/./);                                    // 不满级不能穿
    bad(c=>{c.khOrT.khor_common_paladin=4},/阶位/);bad(c=>{c.khOrT.khor_paladin_0=0},/阶位/);bad(c=>{c.khOrT.khor_paladin_0=1.5},/阶位/);
    bad(c=>{c.khOrT.khor_common_mage=2},/阶位/);bad(c=>{c.khOrT.khor_mage_0=2},/阶位/);bad(c=>{c.khOrT.nt_dragon_neck=2},/阶位/);
    bad(c=>{c.khOrTry.khor_common_paladin.lv=KS_TOP+1},/试炼/);bad(c=>{c.khOrTry.khor_common_paladin.boss=2},/试炼/);
    bad(c=>{c.khOrTry.khor_common_rogue={lv:8,boss:0}},/试炼/);bad(c=>{c.khOrNew=2},/提示/);bad(c=>{c.khOrPity=KH_ORANGE_PITY+1},/核心橙装计数/);
    bad(c=>{c.bag.push('khor_common_nobody')},/背包/);
    // 导出、导入、换机走同一份格式，来回一趟内容不变
    const packed=await khUnpackSave(await khPackSave(SAVE));
    check.deepEqual(copy(packed.chars),JSON.parse(base).chars);
    const keys=await khKeys(khNewCode()),moved=await khUnpackSave(await khOpenBox(await khSealSave(await khPackSave(SAVE),keys),keys));
    check.deepEqual(copy(moved.chars),JSON.parse(base).chars);
    await khInstallSave(moved);loadGame();
    check.deepEqual(CH.khOrT,ch.khOrT);check.equal(khOrActive(CH),'khor_paladin_2');check.equal(khOrActive(CH,true),'khor_common_paladin');
    check.equal(CH.bag.filter(id=>id==='khor_common_paladin').length,0,'身上有就不再补发');
  }

  // 十二、旧存档一字不改能读：法师的阶位、试炼、碎片、每周记录、保底都在，只多一件通用
  {
    const ch=fresh(hero('mage',1));
    ch.eq={neck:'khor_mage_1',weapon:'khlegend_mage_57'};ch.bag=['khor_mage_0','khor_mage_2','w_sword'];
    Object.assign(ch,{khShards:17,khOrPity:88,khOrT:{khor_mage_1:3,khor_mage_0:2},khOrTry:{khor_mage_1:{lv:12,boss:1},khor_mage_0:{lv:8,boss:0}},khOrWeek:{wk:weekKey(Date.now()),n:1}});
    ch.khFinds=Object.fromEntries(['khor_mage_0','khor_mage_1','khor_mage_2'].map(id=>[id,{at:5,source:'旧收藏'}]));
    check.ok(saveGame());
    const raw=khReadDisk(),old=JSON.parse(raw).chars[0];
    khCheckImport(JSON.parse(raw));check.equal(khReadDisk(),raw,'校验不改原文');
    loadGame();
    for(const k of ['eq','khShards','khOrPity','khOrT','khOrTry','khOrWeek','tal','khMain'])check.deepEqual(copy(CH[k]),old[k],k);
    check.deepEqual(CH.bag,[...old.bag,'khor_common_mage']);
    for(const id of cores('mage'))check.deepEqual(copy(CH.khFinds[id]),old.khFinds[id]);
    check.equal(stat(CH).khOrT,3);check.equal(stat(CH).khOrCom,undefined,'只放进背包，不代穿');
  }
  // 礼码送的核心：和通用橙装同一次写盘，失败一起撤回，不重复给
  {
    fresh(hero('mage',0));const was=JSON.stringify(SAVE),real=saveGame;
    saveGame=()=>false;check.ok(khEquipmentGift(SAVE,CH,KH_ICE_GIFT).error);check.equal(JSON.stringify(SAVE),was);saveGame=real;
    check.match(khEquipmentGift(SAVE,CH,KH_ICE_GIFT).message,/时空行者护腕.*各穿一件/);
    check.deepEqual(CH.bag,['khor_mage_1','khor_common_mage']);
    check.ok(!/时空行者护腕/.test(khEquipmentGift(SAVE,CH,KH_FIRE_GIFT).message));
    check.equal(CH.bag.filter(id=>id==='khor_common_mage').length,1);
  }

  // 十三、界面：图鉴本职业三件核心加一件通用，三阶文字、当前阶位、怎么拿、怎么升。旧称呼不再出现
  {
    let html='';const seen=[];
    const list={querySelector:()=>null},root={isConnected:true,querySelectorAll:()=>[],querySelector:q=>q==='.jList'?list:null};
    const query=document.querySelector;document.querySelector=q=>q==='#pbody .khJ'?root:query.call(document,q);
    popup=(_,body)=>{html=body;seen.push(body)};
    for(const cls of CLS_ALL){
      const ch=fresh(hero(cls,1)),com=khOrangeComId(cls),core=khOrangeId(cls,1);
      ch.eq={[ITEM[core].slot]:core,[ITEM[com].slot]:com};khCollectSync(ch);ch.khOrT={[core]:2};ch.khShards=12;
      for(const id of [...cores(cls),com]){
        khCollectionPage(()=>{},'legend',id,false);
        for(const own of [...cores(cls),com])check.ok(html.includes('data-jitem="'+own+'"'),cls+' 图鉴少了 '+own);
        for(const [i,row] of KH_ORANGE_UP[id].entries())check.ok(html.includes(KH_ORANGE_STEP[i]+(i?' · '+row.n:''))&&html.includes(row.d));
        check.ok(html.includes('怎么拿')&&html.includes(khOrangeKind(ITEM[id])));
        // 没到的阶写明条件，已经升到的不再写
        check.equal(html.includes('限时 8 层'),id!==core);check.ok(html.includes('限时 10 层')&&html.includes('英雄尾王'));
      }
      khCollectionPage(()=>{},'legend',core,false);check.ok(html.includes(ITEM[core].n+' · 二阶'));
      // 衣橱：说明写清哪一类、第几阶，角色面板一行两件
      const info=khGearInfo(ch,ITEM[core]),line=khOrangeSummary(ch);
      check.ok(info.includes('核心橙装')&&info.includes(' · 二阶')&&info.includes(KH_ORANGE_UP[core][2].d)&&info.includes('升三阶'));
      check.ok(khGearInfo(ch,ITEM[com]).includes('通用橙装'));
      check.ok(line.includes(ITEM[core].n)&&line.includes(ITEM[com].n)&&!line.includes('未生效'));
      check.ok(khMainSet(ch,TREE[cls].length>2?2:0));check.ok(khOrangeSummary(ch).includes('未生效'));check.ok(khMainSet(ch,1));
      // 集合石里自己的一行
      const tag=khBotOrangeTag({self:true,c:cls},40);check.ok(tag.includes(ITEM[core].n)&&tag.includes(ITEM[com].n));
      // 替换说明和提醒
      const other=khOrangeId(cls,0);ch.bag=[other];
      const slot=khEquipSlot(ch,ITEM[other]),from=khOrangeClash(ch,ITEM[other],slot);
      if(from)check.ok(khOrangeSwapLine(ch,ITEM[other],slot,0).includes(ITEM[core].n));
      check.match(khOrangeCaution(ch,ITEM[other]),/正在生效/);
      ITEM_SEL='b:0';seen.push(khFitBagDetails());ITEM_SEL=null;seen.push(khFitStats(charStats(ch)));
      seen.push(info,line,tag,khOrangeGot(ch,core),khLootRoster({id:core,personal:true}));
      for(const foe of ['tg_dashe','nt_dragon'])khCollectionPage(()=>{},'boss',foe,false);
    }
    check.ok(!seen.some(s=>s.includes('天赋橙装')),'界面还有旧称呼');
    document.querySelector=query;
  }
  // 六职业三阶都有小像，没穿的通用橙不显示
  for(const cls of CLS_ALL){
    const ch=hero(cls,1),id=khOrangeId(cls,1);ch.eq={[ITEM[id].slot]:id};ch.khOrT={[id]:3,[khOrangeComId(cls)]:3};
    let drawn=0;const real=khOrCompanion;khOrCompanion=()=>{drawn++};
    khOrCity(null,ch,0,0,1,0,1,false);khOrCompanion=real;
    check.equal(drawn,1,cls);
  }
}
const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
check.ok(js,'未找到游戏入口');
const disk=new Map([['kh_party05_tut_raid','3']]);
const node=()=>({querySelectorAll(){return []},classList:{add(){},remove(){},toggle(){}},style:{},dataset:{}});
const context={check,console,crypto:webcrypto,TextEncoder,TextDecoder,btoa,atob,CompressionStream,DecompressionStream,Blob,Response,
  Date:class extends Date{constructor(...a){super(...(a.length?a:[1797408000000]))}static now(){return 1797408000000}},
  window:{addEventListener(){}},performance:{now:()=>0},setInterval(){},requestAnimationFrame(){},
  document:{head:{insertAdjacentHTML(){}},querySelector:node,querySelectorAll:()=>[],getElementById:()=>null},
  localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)}};
new Script(js.replace('/* party05-end */',()=>'globalThis.result=('+run.toString()+')();'),{filename:file})
  .runInNewContext(context,{timeout:120000});
context.result.then(()=>console.log('通过 · 双橙装备：两件同穿、替换与补格、双槽、换装方案与主修预设、换主修、通用橙装自动发放、27 件升阶与回滚、两件同时推进试炼、非法存档拒收、旧存档照读、图鉴与衣橱文字'))
  .catch(e=>{console.error(e);process.exitCode=1});
