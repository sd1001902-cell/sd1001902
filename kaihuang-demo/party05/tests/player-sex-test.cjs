'use strict';
// node tests/player-sex-test.cjs [index.html]。正式入口、模拟横屏 DOM、独立内存档。
const sandbox=require('./world-sandbox.cjs');
async function run(){
 let now=1798500000000;
 Date.now=()=>now;
 boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
 const flush=async()=>{for(let i=0;i<32;i++)await Promise.resolve()};
 const disk=()=>JSON.parse(localStorage.getItem(SAVE_KEY));
 async function create(fac,sex,name){
  toTitle();
  Object.assign(NEW,{fac,sex,cls:'hunter'});
  $('#cname').value=name;
  $('#cok').onclick();await flush();
  assert.equal(CH.name,name);assert.equal(CH.cls,'hunter');assert.equal(CH.fac,fac);
  assert.equal(CH.sex,sex);assert.equal(disk().chars[SAVE.cur].sex,sex);
  return CH;
 }
 const male=await create('seal','male','西川'),female=await create('star','female','东川');
 assert(khCheckImport(disk()));
 // 外观字段不参与数值比较。保留整套技能、资源恢复、移动、天赋与装备。
 function stats(ch,pvp=false){
  const {fac,race,sex,name,gear,...panel}=charStats(ch,pvp);
  assert.equal(sex,ch.sex);assert.equal(gear.sex,ch.sex);
  const {sex:look,...equipment}=gear;
  return {...panel,gear:equipment};
 }
 assert.deepEqual(male.eq,female.eq);
 assert.deepEqual(stats(male),stats(female));
 for(const cls of Object.keys(CLS)){
  const ref=Object.assign(newChar('seal','human',cls,'长风'),{sex:'male'});
  for(const pvp of [false,true]){
   const base=stats(ref,pvp);
   for(const fac of ['seal','star'])for(const race of FAC[fac].races)for(const sex of ['male','female']){
    assert.deepEqual(stats({...ref,fac,race,sex},pvp),base,cls+' 同装备下不受性别、阵营及旧种族影响');
   }
  }
 }
 console.log('通过 · 男女建角、落盘和导入，各职业同装备的战斗与对战属性一致');
 // 两个不同旧角色同时保留，补选时不能误写当前角色或其他存档。
 toTitle(); // 先退出前一个角色的地图，再往角色列表加旧档。
 // 沿用真实战斗单位和正式换装刷新逻辑，比较同职业的缓存隔离。
 for(const fac of ['seal','star'])for(const cls of CLS_LIST){
  const ch=newChar(fac,khBodyRace(fac),cls,'行者'),npc=heroLook(ch);
  ch.lv=LV_CAP;
  if(cls==='mage')ch.bar[1]='m_pyro';
  const views=[];
  for(const sex of ['male','female']){
   const hero={...ch,sex},base=heroLook(hero);
   assert.equal(base.sex,sex);
   assert.notEqual(base,npc);
   const game=newDungeon(charStats(hero),'ruins',991,{}),p=game.player;
   assert.equal(p.sex,sex);
   assert.equal(heroLook(p),base);
   const eq=WEAR.setEq(cls,2,24);
   refreshHero(game,charStats({...hero,eq}));
   assert.equal(heroLook(p).sex,sex);
   assert.notEqual(heroLook(p),base);
   assert.equal(heroLook(hero),base);
   views.push(base);
   if(cls==='mage'){
    const enemy=game.units.find(u=>u.team===1);
    p.target=enemy.id;p.x=enemy.x;p.y=enemy.y+170;
    game.input.press.push(1);
    for(let i=0;i<111;i++)tickG(game);
    assert(p.dmg>0&&p.cds.m_pyro>0,'炎爆命中并进入冷却');
   }
  }
  assert.notEqual(views[0],views[1]);
  assert.equal(heroLook(ch),npc);
 }
 console.log('通过 · 双阵营六职业男女与旧外观缓存隔离、副本换装、男女法师实战');
 const first=newChar('seal','dwarf','hunter','归途'),second=newChar('star','qingqiu','mage','清风');
 first.lv=15;first.gold=419;first.xp=23;
 delete first.sex;delete second.sex;
 assert(addChar(first));assert(addChar(second));
 assert(khCheckImport(disk()),'允许旧档缺少性别');
 for(const sex of [null,false,0,'','other','Female',['male'],{}]){
  const bad=disk();bad.chars[2].sex=sex;
  assert.throws(()=>khCheckImport(bad),/性别/);
 }
 const login=async i=>{
  $('#slots').children[i].onclick();
  $('#tgo').onclick();await flush();
 };
 const reload=()=>{toTitle();loadGame();toTitle()};
 const choose=async i=>{
  await login(i);
  assert.equal(SCREEN,'pop');assert.equal(CH,null);assert.equal(G,null);
  const buttons=$('#pbtns').children;
  assert.deepEqual(Array.from(buttons,b=>b.textContent),['返回','选男性','选女性']);
  return buttons;
 };
 now+=8*3600e3;
 reload();
 const before=localStorage.getItem(SAVE_KEY),memory=JSON.stringify(SAVE);
 (await choose(2))[0].onclick();await flush();
 assert.equal(SCREEN,'title');assert.equal(CH,null);
 assert.equal(JSON.stringify(SAVE),memory,'返回不改角色及选中记录');
 assert.equal(localStorage.getItem(SAVE_KEY),before,'返回不写盘');
 // 第一次确认模拟存储已满，失败后应能留在原弹窗改选，不得串到上个角色。
 const buttons=await choose(2),write=localStorage.setItem;
 try{
  localStorage.setItem=()=>{throw Error('空间不足')};
  buttons[1].onclick();await flush();
 }finally{localStorage.setItem=write}
 assert.equal(SCREEN,'pop');assert.equal(CH,null);assert.equal(G,null);
 assert.equal(JSON.stringify(SAVE),memory,'写入失败应回滚补选结果，保留原先角色和时间');
 assert.equal(localStorage.getItem(SAVE_KEY),before,'写入失败不覆盖磁盘档');
 $('#pbtns').children[2].onclick();await flush();
 assert.equal(CH.id,first.id);assert.equal(CH.sex,'female');
 assert.equal(CH.lv,15);assert.equal(CH.gold,419);assert.equal(CH.xp,23);
 assert.equal(CH.cls,first.cls);assert.equal(CH.fac,first.fac);assert.equal(CH.name,first.name);
 assert.deepEqual(CH.eq,first.eq);assert.deepEqual(CH.bag,first.bag);
 const rest=Math.round(xpNeed(15)/2);
 assert.equal(khRestLeft(CH),rest,'补选不丢失登录前的离线时间');
 const saved=disk();
 assert(khCheckImport(saved));assert.equal(saved.cur,2);
 assert.equal(saved.chars[2].sex,'female');assert.equal(saved.chars[3].sex,undefined);
 reload();await login(2);
 assert.equal(CH.id,first.id);assert.equal(CH.sex,'female');assert.notEqual(SCREEN,'pop');
 assert.equal(khRestLeft(CH),rest,'再次登录不重复结算');
 reload();(await choose(3))[1].onclick();await flush();
 assert.equal(CH.id,second.id);assert.equal(CH.sex,'male');
 assert.deepEqual(Array.from(disk().chars,c=>c.sex),['male','female','female','male']);
 console.log('通过 · 旧档和异常档、返回、写入失败回滚与重试、补选男女、离线结算、重读免选与跨角色隔离');
}
// 追加 --motion 时用独立原生画布读正式入口，避免模拟 DOM 的空画布掩盖错位。
function renderMotion({pathClass,createCanvas,fingerprint}){
 globalThis.Path2D=pathClass;
 const cv=createCanvas(288,256),c=cv.getContext('2d');
 const skill={warrior:'w_slash',paladin:'pl_strike',hunter:'h_aim',rogue:'r_exec',priest:'p_prayer',mage:'m_pyro'};
 let frames=0;
 for(const cls of CLS_LIST)for(const fac of ['seal','star'])for(const sex of ['male','female']){
  const ch=newChar(fac,khBodyRace(fac),cls,'星河');ch.sex=sex;
  const L=heroLook(ch),stamp=JSON.stringify(L),label=[fac,cls,sex].join('/');
  function shot(pose={},feet=false){
   c.clearRect(0,0,288,256);
   const opt={s:1.88,t:1.2,dir:1,portrait:true,noShadow:true,...pose};
   if(opt.riding)khDrawRider(c,144,193,L,opt,'horse');
   else FIG.draw(c,144,193,L,opt);
   const {a,d,e,f}=c.getTransform();
   assert(Math.abs(a-1)+Math.abs(d-1)+Math.abs(e)+Math.abs(f)<.001,label+' 绘制后应恢复画布');
   const data=c.getImageData(0,0,288,256).data;
   let last=-1;
   for(let i=data.length-1;i>0;i-=4)if(data[i]>40){last=Math.floor((i>>2)/288);break}
   assert(last>0&&last<255,label+' 空白或下缘越界');
   if(feet)assert(Math.abs(last-193)<=3,label+' 跑动脚底偏离地线 '+(last-193));
   frames++;return fingerprint(data);
  }
  const rest=shot();
  assert.notEqual(rest,shot({t:.4}),label+' 缺少待机变化');
  for(let i=0;i<8;i++)assert.notEqual(rest,shot({mv:1,ph:i*Math.PI/4,dir:i%2?1:-1},true),label+' 缺少跑动变化');
  const id=skill[cls],k=khGestureKind(cls,id);
  const pose=p=>({act:{k,p,skill:id}});
  assert.notEqual(shot(pose(.3)),shot(pose(k==='cast'?.62:.5)),label+' 蓄力与出手相同');
  shot({...pose(.69),battle:true,portrait:false});
  shot({riding:true,mv:1,ph:1.7});
  for(const sub of [true,false]){
   const wet=()=>({swim:true,sub,move:1,phase:2.1,a:.2,delta:.03,seed:1});
   assert.notEqual(shot({qsw:wet()}),shot({...pose(.55),qsw:wet()}),label+' 水中缺少出手变化');
  }
  assert.equal(JSON.stringify(L),stamp,label+' 绘制改写外观');
  assert.equal(rest,shot(),label+' 收势后待机图应可复现');
 }
 console.log('通过 · 两阵营男女六职业待机、脚底、出手、低画质、骑乘、游泳与水下出招，共 '+frames+' 帧');
}
async function main(){
 await sandbox(run);
 if(!process.argv.includes('--motion'))return;
 const {Path2D,createCanvas}=require('@napi-rs/canvas'),{createHash}=require('node:crypto');
 await sandbox(renderMotion,{pathClass:Path2D,createCanvas,fingerprint:data=>createHash('sha256').update(data).digest('hex')});
}
main().catch(e=>{console.error(e.stack);process.exitCode=1});
