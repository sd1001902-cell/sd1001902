'use strict';
// node tests/warrior-card-test.cjs [index.html]。单角色文件和现有角色均为进程内的虚拟测试数据。橙武封存和打开各跑一遍。
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
const check=require('node:assert/strict');
const legend=require('./legend-switch.cjs');

async function trial(){
  loadGame();SND_ON=false;
  toTitle=()=>{CH=G=null;uiShow('title')};
  let seq=0;
  const qa=()=>'QA'+(++seq);
  const mage=newChar('seal','human','mage',qa()),old=newChar('seal','human','warrior',qa());
  mage.lv=40;lvLearn(mage);mage.gold=731;mage.khShards=13;old.gold=87;
  check.ok(addChar(mage));check.ok(addChar(old));
  pickChar(0);check.ok(saveGame());
  const common={
    weapon:'khlegend_warrior_57_hero',neck:'nt_dragon_neck_hero',back:'rare6_nt_dragon_hero',
    wrist:'nt_dragon_wristplate_hero',ring:'rare6_nt_king_hero',ring2:'set3_warrior_ring_hero',
    trinket:'nt_dragon_trinket_hero',trinket2:'nt_king_trinket_hero'
  };
  for(const slot of KH_WEAVE_PARTS)if(slot)common[slot]=khHeroItemId('set3_warrior_'+slot);
  const fits=['back','wrist','ring2'].map((slot,i)=>{
    const eq={...common};if(i===0)eq.wrist='nt_king_wristplate_hero';
    eq[slot]=khOrangeId('warrior',i);return eq;
  });
  const card={type:'kh05.warrior.v1',owner:mage.name,name:qa(),fits};
  const raw=JSON.stringify(card),used=SAVE.chars.length;
  const open=()=>{SCREEN='transfer';CH=null;G=null;khDraft=null};
  const preview=async()=>{
    open();$('#khAccept').textContent='';
    await khPreviewWarriorCard(raw);
    check.ok(khDraft,'应显示角色追加预览');
    check.equal($('#khAccept').textContent,'添加战士');check.match($('#khIncoming').textContent,/铁壁.*破阵.*狂澜/);
  };
  async function unchanged(fn,why){
    const prior=JSON.stringify(SAVE),disk=khReadDisk();
    try{await fn()}catch(e){if(e?.name!=='Error'&&e?.name!=='SyntaxError')throw e}
    check.equal(JSON.stringify(SAVE),prior,why);check.equal(khReadDisk(),disk,why);
  }
  async function reject(text,why){
    open();
    await unchanged(async()=>{await khPreviewWarriorCard(text);if(khDraft)await khConfirmSave()},why);
  }
  await reject('{','无效 JSON');
  await reject(JSON.stringify({...card,gold:1000}),'禁止附带财产和全档数据');
  await reject(JSON.stringify({...card,fits:[fits[0],fits[0],fits[2]]}),'橙装必须和方案对应');
  await reject(JSON.stringify({...card,owner:qa()}),'非本角色文件');
  await reject(JSON.stringify({...card,fits:fits.slice(0,2)}),'少一套不能追加');
  const bad=JSON.parse(raw);bad.fits[2].weapon='khlegend_mage_57_hero';
  await reject(JSON.stringify(bad),'战士不允许跨职业装备');
  while(SAVE.chars.length<CHAR_MAX)SAVE.chars.push(newChar('seal','human','priest',qa()));
  await reject(raw,'满栏不可顶替角色或消耗导入资格');
  SAVE.chars.length=used;
  const before=JSON.stringify(SAVE),disk=khReadDisk();
  await preview();
  check.equal(JSON.stringify(SAVE),before);check.equal(khReadDisk(),disk,'预览不写盘');
  khVaultPage('Actions');check.equal(khDraft,null);
  await unchanged(()=>khConfirmSave(),'取消预览不追加');
  await preview();
  const rev=SAVE.khRev;SAVE.khRev++;
  await unchanged(()=>khConfirmSave(),'预览后版本变更不得使用旧预览');SAVE.khRev=rev;
  await preview();KC.block=true;
  await unchanged(()=>khConfirmSave(),'云端冲突时不得追加');KC.block=false;
  await preview();
  const write=khWriteDisk;let writes=0;
  try{khWriteDisk=()=>{writes++;return false};await unchanged(()=>khConfirmSave(),'写入失败完整回滚')}
  finally{khWriteDisk=write}
  check.ok(writes>0,'应走到实际保存步骤');
  await preview();
  await khConfirmSave();
  check.equal(SEL,used);check.equal(CH,null);check.equal(SCREEN,'title');check.equal(khDraft,null);
  check.equal(SAVE.khWarriorImported,1);check.equal(SAVE.chars.length,used+1);
  check.equal(SAVE.cur,0);check.deepEqual(SAVE.chars.slice(0,used),JSON.parse(before).chars,'原角色保持不变');
  const fresh=SAVE.chars[used];
  check.ok(fresh.id&&SAVE.chars.filter(c=>c.id===fresh.id).length===1);
  check.equal(fresh.cls,'warrior');check.equal(fresh.lv,40);check.equal(fresh.khWarriorTrial,1);
  check.equal(fresh.name,card.name);check.equal(khSpec(fresh)?.ti,0);check.equal(fresh.khFits.length,3);
  for(let i=0;i<3;i++)check.deepEqual(fresh.khFits[i].eq,fits[i]);
  const imported=JSON.parse(khReadDisk());khCheckImport(imported);
  check.equal(imported.khWarriorImported,1);check.equal(imported.chars[used].id,fresh.id);
  check.equal(imported.cur,0);check.deepEqual(imported.chars.slice(0,used),JSON.parse(disk).chars);
  loadGame();check.equal(SAVE.cur,0);check.equal(CH.id,mage.id);
  await reject(raw,'重进后也不重复追加');
  pickChar(used);SCREEN='city';
  const ch=CH;
  const pack=c=>[...SLOTS.map(s=>c.eq[s]),...c.bag].sort();
  const stock=pack(ch);
  // 角色文件仍是十八件，通用橙装读档时自动补一件，不写进三套预设
  const gift=khOrangeComId('warrior');check.equal(pack(fresh).length,18);check.ok(!hasItem(fresh,gift)&&ch.bag.includes(gift));
  check.equal(stock.length,19);check.equal(new Set(stock).size,19);
  for(const id of stock)check.ok(ITEM[id]&&khFitProtected(ch,id)===(id!==gift),'每件换装所需物品都应在方案内 '+id);

  function combat(st,i){
    const g=baseG('field',45119,{auto:false}),p=mkHero(g,st,0,0,true),b=mkMob(g,'t_fei',40,38,0,{face:0});
    g.led=ledNew();g.boss=b;b.combat=true;b.hp=b.hpMax=1e8;p.target=b.id;
    const id=['w_bash','w_cleave','w_bloodblade'][i];
    check.ok(p.sk.includes(id),'实战栏缺少 '+id);
    if(i===0){
      for(let n=0;n<3;n++){khOrHit(g,b,p,100,false,{});khLegendBlock(g,p,b)}
      khLegendAct(g,p,'w_wall',b);check.equal(p.khShell>0,KH_LEGEND_ON,'传说武器打开才触发护盾');
    }
    const act=(sk,n=1,crit=false)=>{      // 出一招、打中 n 下，返回橙装给这一招的倍数
      const k=khOrBefore(g,p,sk,b);g.led.at(p.id,sk);
      for(let j=0;j<n;j++)khOrHit(g,p,b,1000,crit,{melee:1});
      khOrCall(g,p,'after',sk,b);return k
    };
    if(i===0){
      p.cds.w_wall=30;act(id);check.equal(p.cds.w_wall,27,'盾击命中，铁壁早 3 秒好');
      check.ok(g.ev.some(e=>e.k==='khOr'&&e.key==='warrior0'&&e.kind==='guardcd'),'专属战斗事件');
    }
    if(i===1){
      act(id,13);check.ok(!khWarSudden(g,p));act(id);check.ok(khWarSudden(g,p),'直接命中 14 下必亮猝死');
    }
    if(i===2){
      act('w_execute',1,true);check.equal(khSkillCost(g,p,id),0,'斩杀暴击后血刃不花怒气');
      check.equal(act(id),2.4,'强化血刃');check.ok(g.ev.some(e=>e.k==='khOr'&&e.key==='warrior2'&&e.kind==='wave'),'专属战斗事件');
      check.equal(act(id),1,'只强化一次');
    }
  }
  function verify(i){
    check.equal(ch.khFits[i].khWarrior,i+1);check.ok(khFitMatch(ch,ch.khFits[i]));
    check.equal(ch.bag.length,5);check.equal(SLOTS.filter(s=>ITEM[ch.eq[s]]).length,14);
    check.deepEqual(pack(ch),stock,'反复切换不可增减道具');
    check.equal(khSpec(ch)?.ti,i);check.equal(talSpent(ch),39);check.equal(talLeft(ch),0);
    const st=charStats(ch),armor=SLOTS.map(s=>ITEM[ch.eq[s]]);
    check.equal(st.il,60.1);check.equal(st.role,i?'dps':'tank');
    check.equal(st.sk[SK_SLOTS],khBurstId(ch,i));
    for(const bar of [ch.bar,ch.otherBar.bar]){
      check.equal(bar.length,SK_SLOTS);check.ok(!bar.includes(''));check.equal(new Set(bar).size,SK_SLOTS);
      for(const id of ['w_bash',...khMainSkills(ch,khSpec(ch))])check.ok(bar.includes(id),'主修栏缺少 '+id);
    }
    check.ok(ch.otherBar.bar.includes(i?'w_rend':'w_wall'),'副本栏缺少主修技能');
    check.equal(khLegendWorn(ch),'warrior'+i);check.equal(st.flags.khForm,KH_LEGEND_ON?'warrior'+i:undefined);
    if(!i)check.ok(st.sk.includes('w_taunt'));
    check.equal(ch.eq.weapon,'khlegend_warrior_57_hero');check.equal(ITEM[ch.eq.weapon].il,61);
    check.equal(st.flags.khLegend,KH_LEGEND_ON?'warrior':undefined);
    check.equal(armor.filter(t=>t.heroic&&t.setTier===3&&t.setCls==='warrior').length,6);
    check.equal(st.flags.khSu4,3);check.equal(st.flags.khSu6,3);
    check.equal(armor.filter(t=>t.khOrange).length,1);
    check.equal(khOrangeWorn(ch)?.id,khOrangeId('warrior',i));check.equal(st.flags.khOrange,'warrior'+i);
    khCheckImport(JSON.parse(khSerialize(SAVE)));
    return st;
  }
  combat(verify(0),0);
  G={kind:'dungeon',state:'play',player:{combat:false,alive:true,role:'tank'},input:{},calm:9,units:[]};
  const tank=JSON.stringify(ch);
  check.ok(!khFitApply(ch,1).ok);check.equal(JSON.stringify(ch),tank,'副本中不能从坦克切到输出');
  G=null;
  G={kind:'field',player:{combat:true}};
  const locked=JSON.stringify(ch);
  check.ok(!khFitApply(ch,1).ok);check.equal(JSON.stringify(ch),locked);G=null;
  const missing=JSON.parse(locked);missing.bag=missing.bag.filter(id=>id!==khOrangeId('warrior',1));
  const prior=JSON.stringify(missing);
  check.ok(!khFitApply(missing,1).ok);check.equal(JSON.stringify(missing),prior,'缺件不改天赋和物品');
  for(const i of [1,2,0,2,1]){
    const result=khFitApply(ch,i);check.ok(result.ok,result.reason);
    const st=verify(i);if(i)combat(st,i);
  }
  check.ok(saveGame());loadGame();check.equal(CH.id,ch.id);check.equal(khSpec(CH)?.ti,1);
  check.equal(charStats(CH).flags.khOrange,'warrior1');check.deepEqual(pack(CH),stock);
  // 普通角色原有换装只调整装备，不动技能和天赋。
  pickChar(1);
  const plain=CH,skills=JSON.stringify([plain.tal,plain.bar,plain.khMain]);
  check.ok(khFitSave(plain,1,'普通方案'));
  plain.bag.push(plain.eq.chest);delete plain.eq.chest;
  check.ok(khFitApply(plain,1).ok);check.ok(plain.eq.chest);
  check.equal(JSON.stringify([plain.tal,plain.bar,plain.khMain]),skills);
  check.ok(!plain.khFits[1].khWarrior);

  // 复现旧版输出预设。实际写入内存存档再重进，覆盖副本栏在前台和后台两种情况。
  pickChar(used);
  const bars=c=>[c.barSet,skillBarCopy(c),skillBarCopy(c.otherBar)];
  function reload(){
    const prev=CH;
    check.ok(saveGame());loadGame();check.notEqual(CH,prev);check.equal(CH.id,prev.id);
    khCheckImport(JSON.parse(khSerialize(SAVE)));
  }
  for(const ti of [1,2])for(const active of [0,1]){
    check.ok(khFitApply(CH,ti).ok);
    if(active)check.ok(selectSkillBar(CH,1));
    const expected=bars(CH);
    if(!active)check.ok(selectSkillBar(CH,1));
    check.equal(CH.bar[3],'w_rend');check.ok(barSwap(CH,3,'w_wall'));
    check.equal(CH.lvOff.w_rend,1);
    if(!active)check.ok(selectSkillBar(CH,0));
    delete CH.khWarriorBarV;
    // 给普通战士相同的天赋和技能布局，不能仅凭栏位命中就改他的技能。
    const normal=SAVE.chars[1],legacy=bars(CH);
    Object.assign(normal,{lv:CH.lv,tv:CH.tv,tal:{...CH.tal},khMain:ti,barSet:active,
      otherBar:skillBarCopy(CH.otherBar)},skillBarCopy(CH));
    reload();
    check.equal(khSpec(CH)?.ti,ti);check.deepEqual(pack(CH),stock);
    check.deepEqual(bars(CH),expected,'仅修复旧预设的副本栏和裂锋卸下标记');
    check.deepEqual(bars(SAVE.chars[1]),legacy,'普通战士布局必须保留');
    check.equal(SAVE.chars[1].khWarriorBarV,undefined);

    // 已迁移后再次手动选择铁壁，即使布局与旧预设完全相同也不应覆盖。
    if(!active)check.ok(selectSkillBar(CH,1));
    check.ok(barSwap(CH,3,'w_wall'));
    if(!active)check.ok(selectSkillBar(CH,0));
    reload();check.deepEqual(bars(CH),legacy,'迁移只执行一次');
    // 旧版已有手动调位，保留原来的日常栏和副本栏。
    delete CH.khWarriorBarV;
    check.ok(barSwap(CH,0,CH.bar[1]));
    const custom=bars(CH);
    reload();check.deepEqual(bars(CH),custom,'已有手动布局不可覆盖');
  }
}
const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
check.ok(js,'未找到游戏入口');

function play(on){
  const nodes=new Map(),node=s=>{
    if(!nodes.has(s))nodes.set(s,{textContent:'',value:'',hidden:false,dataset:{},style:{},classList:{toggle(){}},setAttribute(){},blur(){}});
    return nodes.get(s);
  };
  const disk=new Map(),context={
    check,crypto,TextEncoder,TextDecoder,btoa,atob,
    window:{addEventListener(){}},performance:{now:()=>0},setInterval(){},
    document:{head:{insertAdjacentHTML(){}},querySelector:node,querySelectorAll:()=>[],getElementById:id=>node('#'+id)},
    localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)}
  };
  new Script(legend(js,on).replace('/* party05-end */',()=>'globalThis.result=('+trial.toString()+')();'),{filename:file})
    .runInNewContext(context,{timeout:12000});
  return context.result;
}
play(false).then(()=>play(true)).then(()=>console.log('通过 · 战士单角色导入预览、取消、满栏与写入回滚、重进防重、三系换装与技能、英雄套装、武器和橙装实战触发、普通方案、旧输出副本栏迁移与手动布局保留'))
  .catch(e=>{console.error(e);process.exitCode=1});
