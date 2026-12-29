'use strict';
// node tests/live-wipe-test.cjs index.html
// 在正式战斗中构造同拍死亡和写盘失败。临时角色、内存存档，不记为计时实战。
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
// 复用跨章回归的隔离环境。把数学库传进闭包，避免全图导航采样反复跨越 VM 边界。
const source=fs.readFileSync(path.join(__dirname,'world-journey.cjs'),'utf8');
const stop=source.indexOf('async function run(){');
assert(stop>0);
const {src,env,vm}=new Function('require','__dirname','process',
  source.slice(0,stop)+'\nreturn {src,env,vm}')(require,__dirname,process);
const hook='/* party05-end */';
assert.equal(src.split(hook).length,2);
const game=src.replace(hook,()=>';('+exercise.toString()+')();'+hook);
vm.runInNewContext('((Math,Number,Array,Set,Map,Object,Date)=>{'+game+'\n})(Math,Number,Array,Set,Map,Object,Date);',
  env,{timeout:240000,filename:'live-wipe'});

function exercise(){
  let seed=371;
  Date.now=()=>Date.UTC(2026,11,29,8);
  Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  loadGame();LW=CSSW=880;LH=CSSH=420;SAVE.set.snd=0;SND_ON=false;SAVE.set.khBasic=1;
  function make(name,cls){
    const c=newChar('star','zhong',cls,name);
    c.lv=LV_CAP;c.qd.q11=1;lvLearn(c);assert(addChar(c));return c
  }
  const mine=make('潮影','mage'),alt=make('晚山','warrior');pickChar(0);
  const rolls=[],roll=khOrangeRoll,apply=ksApply;
  let paid=0,done=0,modal;
  // 记录每次橙装判定和整趟支付，仍由正式函数实际执行。
  khOrangeRoll=(ch,boss,ks,...args)=>{
    if(ks){assert.equal(ch,mine);assert(khOrangeEligible(ch,boss,ks));rolls.push(boss)}
    return roll(ch,boss,ks,...args)
  };
  ksApply=(ch,g,...args)=>{
    if(!g.ks.paid){assert.equal(ch,mine);paid++}
    return apply(ch,g,...args)
  };
  popup=(title,body,buttons)=>{modal={title,body,buttons};uiShow('pop')};
  const button=label=>{
    const btn=modal.buttons.find(b=>b.t.startsWith(label));
    assert(btn,modal.title+' 缺少按钮 '+label);return btn.fn
  };
  const events=()=>{
    metaEvents();
    for(const e of G.ev)if(e.k==='ksDone')done++;
    G.ev.length=0
  };
  const tick=()=>{G.t+=TICK;twTick(G,TICK);events()};
  function wake(i){
    const pack=G.tw.packs[i],e=pack[0];
    for(const u of G.party){u.x=u.px=e.x;u.y=u.py=e.y+12}
    G.player.target=e.id;engage(G,e,G.player);tick();assert(e.combat,e.mob);
    return pack
  }
  function launch(id){
    const stamp=Date.now();
    mine.keystone={dg:id,lv:7,wk:weekKey(stamp-7*86400000)};
    rolls.length=0;paid=done=0;modal=null;
    assert(ksStart());assert.equal(G.dgId,id);
    assert.equal(G.ks.lv,6);assert.equal(mine.keystone.lv,5);
    assert.equal(mine.keystone.wk,weekKey(stamp));
    assert(khAtlas(G)&&G.tw.packs&&G.tw.bossGroups);
    return G
  }
  const snap=ch=>JSON.stringify([ch.id,ch.bag,ch.eq,ch.keystone,ch.ksWeekBest,ch.khShards,ch.khOrPity,ch.ksBest]);
  const ids=['xiong','tiangui','ruins','xuangong','liubo'];
  for(const id of ids)for(const abandon of [true,false]){
    const g=launch(id),k=g.ks,q=g.tw,b=q.bossGroups,p=g.player,zlog=[];
    // 在战斗中主动撤退，已按过的旧按钮与切换角色都不能放弃本局。
    wake(b[7]);khRetreatPrompt();
    const back=button('撤回重整'),exit=button('放弃回城');
    pickChar(1);back();exit();assert(G===g&&g.pull&&CH===alt);
    pickChar(0);back();exit();
    assert(G===g&&g.state==='play'&&!g.pull&&!k.done&&!k.paid&&!k.deaths);
    assert(!q.beaten[b[7]]&&!rolls.length);
    for(const z of [7,12,15]){
      const i=b[z],pack=wake(i),tag=DUNGEON[id].stages[TW_BOSS_STAGE[z]].boss;
      if(z===15)k.sup=KS_NEED;
      for(const e of pack)if(e.alive){
        kill(g,e,p);
        if(e.alive&&e.m6egg){
          assert(!q.beaten[i]&&!k.khOr?.[tag]);kill(g,e,p)
        }
      }
      assert(pack.every(e=>!e.alive));
      // 末击与团灭之间不能经过 twTick，否则会绕开同拍漏发的路径。
      for(const u of g.party)if(u.alive)kill(g,u,null);
      assert.equal(g.state,'wipe');events();
      zlog.push(tag);
      assert(q.beaten[i]&&!q.loaded.has(i),id+' '+tag+' 团灭前未保留击杀');
      assert.deepEqual(rolls,zlog);assert.equal(k.khOr[tag],1);
      assert(!k.done&&!k.paid&&!done&&!paid);
      const show=PEND.fn;PEND=null;show();assert.equal(modal.title,'团灭');
      const retry=button('本区重来'),leave=button('放弃');
      if(abandon){
        leave();retry();leave();
        assert(!G?.ks&&k.done&&k.paid&&!k.out&&!paid&&!done);
        assert.equal(mine.keystone.lv,5);assert.deepEqual(rolls,zlog);
        assert.equal(snap(JSON.parse(khReadDisk()).chars[0]),snap(mine));
        break
      }
      retry();leave();retry();khRegroup();
      assert.equal(G,g);assert(!q.packs[i].some(e=>e.alive));
      // 最后一王后模拟存储写满，解除后重试。支付与写盘必须分开。
      const set=localStorage.setItem;
      if(z===15)localStorage.setItem=()=>{throw Error('模拟空间不足')};
      try{tick();khRegroup();tick()}finally{localStorage.setItem=set}
      assert(q.beaten[i]&&!q.packs[i].some(e=>e.alive));
      assert.deepEqual(rolls,zlog);assert.equal(paid,z===15?1:0);assert.equal(done,paid)
    }
    if(abandon)continue;
    assert(k.done&&k.paid&&k.out&&k.out.key&&!k.saved);
    assert.equal(k.deaths,15);assert(Math.abs(k.res.time-(g.t-k.t0+15*KS_DEATH_S-TICK))<1e-6);
    const before=snap(mine);
    ksShowResult();const save=button('重试保存');
    pickChar(1);save();assert(!k.saved);pickChar(0);save();assert(k.saved);save();
    assert.equal(snap(mine),before);
    const stale=button('回城');ksShowResult();const current=button('回城');
    stale();assert(G===g);
    pickChar(1);current();assert(G===g&&CH===alt);
    pickChar(0);current();assert(!G?.ks);
    assert.equal(snap(mine),before);assert.equal(snap(JSON.parse(khReadDisk()).chars[0]),before);
    assert.deepEqual(rolls,zlog);assert.equal(paid,1);assert.equal(done,1);
    console.log(id,'三王同拍团灭各判一次，重整、放弃、换周镇石、切号和保存重试通过')
  }
  // 只阻断中断记录的写入，主档仍然可写。主动离开和真实断线必须分开处理。
  function rejectWrite(fn,blocked=KS_RUN){
    const set=localStorage.setItem;
    let failed=0;
    localStorage.setItem=(key,value)=>{
      if(key===blocked){failed++;throw Error('模拟单键写入失败')}
      return set(key,value)
    };
    try{fn()}finally{localStorage.setItem=set}
    assert(failed>0,'没有尝试持久化 '+blocked)
  }
  const wk=weekKey(Date.now());
  ksRunNote(wk,1);
  mine.keystone={dg:'xiong',lv:6,wk};assert(saveGame());
  for(const key of [KS_RUN,SAVE_KEY]){
    rejectWrite(()=>assert.equal(ksStart(),false),key);
    assert(!G?.ks&&!ksRunBook().run&&ksRunBook().n===1);
    assert.equal(mine.keystone.lv,6);assert.equal(JSON.parse(khReadDisk()).chars[0].keystone.lv,6)
  }
  const own=launch('xiong');
  wake(own.tw.bossGroups[7]);khRetreatPrompt();
  rejectWrite(button('放弃回城'));
  assert(!G?.ks);
  assert.equal(mine.keystone.lv,5,'主动放弃不可触发断线退款');
  assert.equal(JSON.parse(khReadDisk()).chars[0].keystone.lv,5);
  ksRunBack(mine);
  assert.equal(mine.keystone.lv,5,'恢复写入也不可为已放弃的场次退层');
  assert.equal(ksRunBook().n,1,'清理主动放弃记录不能丢掉本周已退次数');
  launch('liubo');
  const interrupted=ksRunBook();
  assert(interrupted.run&&interrupted.n===1);
  // 丢弃内存局面，模拟系统关闭页面后重新读档，不能调用放弃逻辑。
  G=null;resetPlay();loadGame();const reopened=pickChar(0);
  assert.equal(reopened.keystone.lv,5);
  rejectWrite(()=>ksRunBack(reopened));
  assert.equal(reopened.keystone.lv,5,'退层次数未写入时不能先退款');
  assert.deepEqual(ksRunBook(),interrupted,'补偿失败须保留中断记录和已退次数');
  const disk=khReadDisk(),rev=SAVE.khRev;
  rejectWrite(()=>ksRunBack(reopened),SAVE_KEY);
  assert.equal(reopened.keystone.lv,5,'主档未写成，不得消耗补偿次数');
  assert(khReadDisk()===disk,'主档写入失败不得改变磁盘进度');assert.equal(SAVE.khRev,rev);
  assert.deepEqual(ksRunBook(),interrupted,'恢复写入前须保留一次可补偿的中断');
  // 只有保护副本失败时，修订较新的主档已经落盘。不能回滚或再退一次。
  rejectWrite(()=>ksRunBack(reopened),KH_GUARD_KEY);
  assert(SAVE.khRev>rev);assert(khReadDisk()===localStorage.getItem(SAVE_KEY));
  assert.equal(JSON.parse(khReadDisk()).chars[0].keystone.lv,6);
  assert(localStorage.getItem(KH_GUARD_KEY)===disk,'保护副本不可假装写入成功');
  ksRunBack(reopened);
  assert.equal(reopened.keystone.lv,6);assert.equal(ksRunBook().n,2);assert(!ksRunBook().run);
  assert(ksStart());G=null;resetPlay();loadGame();const third=pickChar(0);
  ksRunBack(third);assert.equal(third.keystone.lv,5);assert.equal(ksRunBook().n,2);
  console.log('开局登记失败不扣层，主动放弃不退款，补偿恢复后仅退一次并保留周上限')

  // 让中断记录和主档成功，唯独最后确认次数失败。重登应仅完成记账。
  ksRunNote(wk,0);third.keystone={dg:'tiangui',lv:6,wk};assert(ksStart());
  G=null;resetPlay();loadGame();const beforeAck=pickChar(0);
  assert.equal(beforeAck.keystone.lv,5);
  const set=localStorage.setItem;
  let refused=0;
  localStorage.setItem=(key,value)=>{
    if(key===KS_RUN&&!JSON.parse(value).run){refused++;throw Error('确认补偿次数失败')}
    return set(key,value)
  };
  try{ksRunBack(beforeAck)}finally{localStorage.setItem=set}
  assert(refused>0);
  assert.equal(beforeAck.keystone.lv,6);
  const restored=khReadDisk();
  assert.equal(JSON.parse(restored).chars[0].keystone.lv,6);
  loadGame();const afterAck=pickChar(0);
  ksRunBack(afterAck);ksRunBack(afterAck);
  assert.equal(afterAck.keystone.lv,6);
  assert.equal(ksRunBook().n,1);assert(!ksRunBook().run);
  assert(khReadDisk()===restored,'只记补偿次数，不要重复写角色');
  console.log('退层成功后确认次数失败，重登仅补记一次');

  // 选角页可以先上小号。小号开自己的本再主动离开，不能覆盖大号的断线补偿。
  ksRunNote(wk,0);
  afterAck.keystone={dg:'tiangui',lv:6,wk};
  SAVE.chars[1].keystone={dg:'ruins',lv:8,wk};
  assert(saveGame());assert(ksStart());
  G=null;resetPlay();loadGame();
  const other=pickChar(1);
  ksRunBack(other);assert.equal(other.keystone.lv,8);
  assert(ksStart(),'同账号另一角色仍应能用自己的镇石开本');
  assert.equal(G.dgId,'ruins');assert.equal(other.keystone.lv,7);
  enterCity();assert.equal(other.keystone.lv,7,'第二角色主动离开不能退款');
  G=null;resetPlay();loadGame();
  const first=pickChar(0);
  ksRunBack(first);ksRunBack(first);
  assert.equal(first.keystone.lv,6,'另一角色开本不能覆盖首个角色的断线补偿');
  assert.equal(ksRunBook().n,1,'两个角色共用周次数，只有真实中断的一局消耗一次');
  const both=JSON.parse(khReadDisk()).chars;
  assert.equal(both[0].keystone.lv,6);assert.equal(both[1].keystone.lv,7);
  // 旧记录所属角色已经不在当前存档，既不能卡死开本，也不能挪用本周的次数。
  ksRunNote(wk,1,{id:'removed-role',dg:'tiangui',lv:7,wk});
  assert(ksStart());enterCity();
  assert.equal(first.keystone.lv,5);assert.equal(ksRunBook().n,1);
  assert(!ksRunBook().run,'旧档已删除的角色不能留下待补局');
  console.log('跨角色断线、切号开本和清理旧档已删角色通过')
}
