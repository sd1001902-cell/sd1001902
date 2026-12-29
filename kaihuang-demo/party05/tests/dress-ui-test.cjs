'use strict';
// 正式入口、隔离内存档。记录试穿传给画布的外观，不以模拟 DOM 判定实际像素。
const sandbox=require('./world-sandbox.cjs');
sandbox(async function dressUI(){
  boot();SND_ON=false;SAVE.set.snd=0;
  const ch=Object.assign(newChar('seal',khBodyRace('seal'),'mage','南枝'),{sex:'female'});
  assert(addChar(ch));assert.equal(CH,ch);
  ch.khEliteKills=Object.fromEntries(Object.keys(MOB).filter(id=>MOB[id]?.elite).slice(0,3).map(id=>[id,1]));
  ch.khBossHonors={tq_zhurong:1};
  assert(khVanityApply(ch,{chest:{dye:'jade'}}));khDressSync();assert(saveGame());
  const belongings=()=>JSON.stringify([ch.eq,ch.bag,ch.khBossHonors,ch.vanity]),before=belongings();
  let preview;
  khFitPortrait=(_cv,look)=>{preview=look.dress||0};
  const tap=(page,dataset)=>$('#pbody .'+page).onclick({target:{closest:()=>({dataset})}});
  const select=n=>tap('khDress',{khdress:String(n)}),cmd=khd=>tap('khDress',{khd});
  const field=s=>$('#pbody .khDress').querySelector(s);
  const list=()=>field('.khDressList').innerHTML,wear=()=>field('[data-khd="wear"]');
  const checkTabs=active=>{
    const html=$('#pbody').innerHTML;
    assert.match(html,/role="tablist"/);
    const tabs=[...html.matchAll(/<button ([^>]*role="tab"[^>]*)>(幻化|时装)<\/button>/g)];
    assert.deepEqual(tabs.map(t=>t[2]),['幻化','时装']);
    for(const [,attrs,title] of tabs)assert(attrs.includes('aria-selected="'+(title===active)+'"'));
  };
  const rolePage=khFitCharPage(charStats(ch));
  assert.match(rolePage,/data-khf="vanity"[^>]*>幻化<\/button>.*data-khf="dress"[^>]*>时装<\/button>/);

  khCollectionPage(noop,'mount');
  assert.match($('#pbody').innerHTML,/data-jtab="dress"/);
  tap('khJ',{jtab:'dress'});
  assert.doesNotMatch($('#pbody').innerHTML,/role="tablist"/);
  assert.match(list(),/青篁行客.*3 \/ 5.*赤帝余烬.*已解锁.*星河司命.*0 \/ 1700/);
  assert.doesNotMatch(list(),/桃夭照月/);
  assert.equal(preview,1);assert(wear().disabled);
  cmd('wear');assert.equal(khDressId(ch),0);
  select(3);assert.equal(preview,3);assert(wear().disabled);
  select(4);assert.equal(preview,3);
  cmd('current');assert.equal(preview,0);
  select(2);assert.equal(preview,2);assert.equal(wear().textContent,'前往幻化');
  cmd('wear');assert.equal(khDressId(ch),0);assert.equal(wear().textContent,'穿上');
  checkTabs('时装');
  cmd('vanity');checkTabs('幻化');
  tap('khV',{khv:'dress'});checkTabs('时装');assert.equal(preview,2);
  cmd('wear');assert.equal(khDressId(ch),2);assert.equal(heroLook(ch).dress,2);
  assert(!heroLook({...ch,kind:'bot',name:'同行'}).dress);
  const save=saveGame;
  try{saveGame=()=>false;cmd('remove')}finally{saveGame=save}
  assert.equal(khDressId(ch),2);assert.match(field('[role="status"]').textContent,/保存失败/);
  cmd('remove');assert.equal(khDressId(ch),0);assert.equal(preview,0);
  assert.equal(belongings(),before);

  // 已兑换的临时测试档。进入时装页前尚未应用的染色需要在返回后仍然可编辑。
  assert(khDressGrantLimited());khVanityPage(noop);
  checkTabs('幻化');
  tap('khV',{khvdye:'iris'});tap('khV',{khv:'dress'});
  checkTabs('时装');
  assert.match(list(),/桃夭照月/);
  select(4);assert.equal(preview,4);assert(!wear().disabled);
  cmd('vanity');checkTabs('幻化');assert.equal(belongings(),before);
  tap('khV',{khv:'dress'});checkTabs('时装');assert.equal(preview,4);assert.equal(khDressId(ch),0);
  cmd('wear');assert.equal(khDressId(ch),4);assert.equal(heroLook(ch).dress,4);
  cmd('back');assert.equal(belongings(),before);
  tap('khV',{khv:'apply'});assert.equal(ch.vanity.chest.dye,'iris');
  assert.equal(khDressId(ch),4);
  khDressScreen(noop);cmd('remove');assert.equal(ch.vanity.chest.dye,'iris');
  for(const [cls,sex] of [['mage','male'],['hunter','female']]){
    const other=Object.assign(newChar('seal',khBodyRace('seal'),cls,'山雨'),{sex});
    assert(addChar(other));khDressScreen(noop,false,4);
    assert(wear().disabled);assert.equal(wear().textContent,'仅女法师');
    cmd('wear');assert.equal(khDressId(other),0);
  }
  // 异步解码仅重画仍在使用同一外观的画布。
  const current={isConnected:true},switched={isConnected:true},closed={isConnected:true},hits=[];
  khPeach.ready=()=>false;khPeach.load=async()=>true;
  for(const cv of [current,switched,closed])assert(khDressRepaint(cv,{dress:4},()=>hits.push(cv)));
  khDressRepaint(switched,{dress:1},noop);closed.isConnected=false;
  await Promise.resolve();
  assert.equal(hits.length,1);assert.equal(hits[0],current);
  console.log('PASS 角色双入口、幻化与时装双向切换、图鉴、共享解锁与限制、穿脱回滚、染色草稿、异步重绘');
}).catch(e=>{console.error(e);process.exitCode=1});
