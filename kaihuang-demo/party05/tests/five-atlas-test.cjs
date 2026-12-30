'use strict';
// node tests/five-atlas-test.cjs [index.html]
// 普通五人本和秘境同一张图：进本、站位、等级和血量、尾王门、重整、掉落经验、界面字样、青岚泽接着打、和秘境互不相干。
// 真实入口，临时角色，内存存档。击杀用结算函数加速，走路和战斗另由 five-atlas-sim.cjs 实打。
const fs=require('node:fs'),path=require('node:path'),{webcrypto}=require('node:crypto');
const head=fs.readFileSync(path.join(__dirname,'world-journey.cjs'),'utf8');
async function check(){
  const settle=async()=>{for(let j=0;j<40;j++)await Promise.resolve()};
  let click=null,pages=[];
  Math.random=MRND=mkRng(77);boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  KhPlate.page=(t,o,h,btns)=>{pages.push(t+'\n'+h);click=btns};popup=(t,h,btns)=>{pages.push(t+'\n'+h);click=btns};
  const ids=['ruins','xiong','xuangong','liubo','tiangui'],bad=/镇压|镇石|词缀|限时|计时|倒计时|超时|\d+ ?层|秘境/;
  const make=(lv,cls='mage')=>{const c=newChar('seal','human',cls,'新人'+lv);c.lv=lv;c.qd.q11=1;for(const s of SLOTS){const g=greenFor(cls,s,tierOf(lv));if(ITEM[g]&&mayEquip(c,ITEM[g]))c.eq[s]=g}lvLearn(c);addChar(c);CH=c;return c};
  const step=(n=1)=>{for(let i=0;i<n&&G;i++){const g=G;NOW+=TICK;tickG(g);metaEvents();if(G===g){drainEvents(g);g.ev.length=0}if(!(i%6))slowTick()}};
  // 画一遍界面，收下所有写出来的字
  function words(big){
    const got=[],c=CV.getContext('2d'),old=txt;txt=(c,s,...a)=>{got.push(String(s));return old(c,s,...a)};
    HUD.mapBig=!!big;FX.banner=null;try{hudLayout();drawFiveMap(c,G,!!big);if(!big){ksHud(c,G,HUD.map);fiveHint(c,G)}}finally{txt=old;HUD.mapBig=false}
    return got
  }
  const seat=(g,zone)=>{const b=twLevelBosses(g).find(b=>b.zone===zone);g.tw.retryRoom=rooms.findIndex(r=>r.zone===zone);setupStage(g,0,false);g.ev.length=0;return g.tw.packs[b.i]};
  const beat=(g,zone)=>{
    const pack=seat(g,zone);engage(g,pack[0],g.player);assert(pack[0].combat,'首领没开打 '+zone);
    for(let k=0;k<9&&pack.some(e=>e.alive);k++){for(const e of pack)if(e.alive)kill(g,e,g.player);if(g.twins)for(const e of g.twins)if(e.alive)kill(g,e,g.player);for(const e of g.units)if(e.team===1&&e.alive&&e.combat)kill(g,e,g.player)}
    NOW+=TICK;tickG(g);const ev=g.ev.filter(e=>e.k==='clear');metaEvents();g.ev.length=0;return ev
  };
  const plain=JSON.stringify([!!khActiveAtlas,String(twTick),String(ksHud),String(twContext)]);

  // 秘境里三个首领的站位，普通本要一模一样
  const top=make(LV_CAP,'hunter');const spots={},all={};
  for(const id of ids){
    ksLaunch(id,2,{aff:[],own:true,pre:true},null);
    assert(G.ks&&G.tk===G.ks&&!G.tk.lite,'秘境账本');all[id]=groups.length;
    spots[id]=[7,12,15].map(z=>{const i=groups.findIndex(s=>rooms[s[0]].zone===z);return groups[i].slice(1,3).map(Math.round).join()});
    assert(G.units.filter(e=>e.team===1).every(e=>e.lv===LV_CAP));
    G=null;resetPlay()
  }
  assert.equal(JSON.stringify([!!khActiveAtlas,String(twTick),String(ksHud),String(twContext)]),plain,'离开后没有还原');

  for(const id of ids){
    const D=DUNGEON[id],ch=make(D.min),gold0=ch.gold;pages=[];click=null;
    localStorage.removeItem('kh_party05_tut_dg');
    enterDungeon(id);await settle();
    const g=G,q=g.tw;
    assert(g.dgId===id&&khAtlas(g)&&g.tk.lite&&!g.ks&&g.dg===D,'普通本没进新图 '+id);
    assert.equal(pages.length,0,'第一次进本弹了整页说明');
    assert.deepEqual(JSON.parse(JSON.stringify([7,12,15].map(z=>{const i=groups.findIndex(s=>rooms[s[0]].zone===z);return groups[i].slice(1,3).map(Math.round).join()}))),JSON.parse(JSON.stringify(spots[id])),'首领位置和秘境不一样 '+id);
    assert(groups.length<=all[id]&&groups.length>=14,id+' 怪群数 '+groups.length);
    // 等级、血量、伤害按本副本
    for(const e of g.units.filter(e=>e.team===1)){
      assert.equal(e.lv,D.lv,id+' '+e.mob+' 等级');assert(!e.twGuard&&!e.twHigh,'混进了头领或高层招');
      if(e.kind==='boss')assert.equal(e.hpMax,Math.round(MOB[e.mob].hp*lvK(D.lv)*(TW_LEVEL[id].bossHp[rooms[groups[e.twIdx][0]].zone]??1)*dgTalK(id)*KH_BOSS_HP[id]),id+' '+e.mob+' 血量')
    }
    // 第一次有一句话教走路，第二次没有
    step(3);const first=words();assert(first.some(s=>s.includes('点小地图或地面')),'没有说明怎么走 '+first);
    assert(first.includes('首领 0/3'),'牌子 '+first.join('|'));
    for(const s of [...first,...words(true)])assert(!bad.test(s),id+' 界面残留「'+s+'」');
    khAtlasGuide();assert(!bad.test(pages.at(-1)),'路线说明残留 '+pages.at(-1).replace(/<[^>]+>/g,''));PAUSED=false;click=null;SCREEN='play';
    khSetMode(1);slowTick();assert.equal(HUD.ctxOn?.s,'自动寻路');HUD.ctxOn.fn();step(8);assert(q.aim||g.player.cast||g.pull,'点了自动寻路没动');
    // 尾王在前两个首领之后
    const [a,b,last]=twLevelBosses(g),tail=()=>g.tw.packs[last.i][0];
    seat(g,15);engage(g,tail(),g.player);assert(!tail().combat,'没打前两个就能开尾王 '+id);
    // 打死的小怪重整后不再站起来，首领血量不叠加
    const mob=g.units.find(e=>e.team===1&&e.kind!=='boss'),key=mob.ksKey,hp=g.tw.packs[a.i][0].hpMax;
    engage(g,mob,g.player);kill(g,mob,g.player);assert(g.tk.dead[key]);
    retryStage(g);assert(!g.units.some(e=>e.ksKey===key),'打死的小怪又站起来了');assert.equal(g.tw.packs[a.i][0].hpMax,hp);
    // 三个首领：先东后西也行，每个掉一次、给一次经验
    const xp=()=>{let n=ch.xp;for(let i=D.min;i<ch.lv;i++)n+=xpNeed(i);return n},want=[],x0=xp(),drops=[];
    const L=D.lv,at=()=>ch.lv<Math.ceil(L/10)*10?Math.min(ch.lv,L):ch.lv;
    for(const z of [12,7]){want.push(Math.round(mobXp(L,at())*(L>10?14:3)));const ev=beat(g,z);assert.equal(ev.length,1);assert(!ev[0].last);assert(ch.khLoot?.length,'没有掉落 '+ev[0].boss);drops.push(ch.khLoot[0].title);ch.khLoot=[];PEND=null}
    assert.equal(g.state,'play');
    want.push(Math.round(mobXp(L,at())*(L>10?22:6)));
    const pack=seat(g,15);g.player.target=pack[0].id;engage(g,pack[0],g.player);assert(pack[0].combat);
    for(let k=0;k<9&&pack[0].alive;k++)kill(g,pack[0],g.player);
    for(const e of g.units)if(e.team===1&&e.alive&&e.combat)kill(g,e,g.player);
    step(1);assert.equal(g.result,'win',id+' 打掉三个首领没有通关');assert.equal(ch.khLoot.length,1);drops.push(ch.khLoot[0].title);
    const seen=JSON.stringify(ch.khLoot);
    assert(Math.abs(xp()-x0-want.reduce((a,b)=>a+b))<=3,id+' 首领经验 '+(xp()-x0)+' 应为 '+want);
    assert.deepEqual(D.stages.filter(s=>s.boss).map(s=>s.bn||MOB[s.boss].n.split(' · ').pop()).sort().join(),drops.sort().join());
    for(let n=0;n<400&&g.state!=='done';n++)step(1);
    assert.equal(g.state,'done');assert.equal(g.stage.boss,D.stages.at(-1).boss,'结算认不出尾王');
    assert.equal(JSON.stringify(ch.khLoot),seen,'尾王掉落发了两次');
    ch.khLoot=[];pages=[];showResult();assert(pages[0].includes('打通了')&&!bad.test(pages[0].replace(/<[^>]+>/g,'')),'结算页');
    for(const k of ['keystone','ksBest','ksWeekBest','ksChest','ksScore'])assert(!ch[k],'普通本写了秘境记录 '+k);
    assert(!ksRunBook().run,'普通本占了秘境局记录');
    enterCity();await settle();assert(!khActiveAtlas,'回城后地图没收');
    enterDungeon(id);await settle();step(2);assert(!words().some(s=>s.includes('点小地图或地面')),'第二次还在教');
    enterCity();await settle();click=null;PAUSED=false
  }
  // 满级打通普通本照旧给第一块镇石，不算秘境成绩
  {const c=make(LV_CAP);enterDungeon('tiangui');await settle();const g=G;for(const z of [7,12,15])if(z<15){beat(g,z);c.khLoot=[];PEND=null}else{const p=seat(g,15);g.player.target=p[0].id;engage(g,p[0],g.player);for(let k=0;k<9&&p[0].alive;k++)kill(g,p[0],g.player);step(1)}
    assert.equal(g.result,'win');assert(!c.keystone);ksAfterNormal(c,g);assert(c.keystone&&c.keystone.lv===2&&!c.ksBest);c.khLoot=[];enterCity();await settle()}

  // 青岚泽进凶水泽：中途离开接着打，老存档的 1–4 都认
  const marsh=make(20,'hunter');
  for(const [ferry,ferryAt,done] of [[0,0,''],[1,0,''],[2,0,'7'],[3,0,'7'],[2,12,'12'],[4,0,'7,12']]){
    await QL.enter('bridge');await settle();click=null;PAUSED=false;
    Object.assign(QL.state,{ferry,ferryAt,ferryTime:ferry?90:0});
    QFerry.enter();await settle();
    assert(QFerry.active()&&khAtlas(G)&&!G.ks,'渡口进本');
    assert.equal(twLevelBosses(G).filter(b=>b.done).map(b=>b.zone).join(),done,'存档 '+ferry+'/'+ferryAt);
    assert(G.units.filter(e=>e.kind==='boss'&&e.team===1).length===[1,0,0,0,0,0].length-2-(done.includes('7')?1:0)-(done.includes('12')?2:0),'首领数量');
    khSetMode(1);
    if(!done){beat(G,12);assert.deepEqual([QL.state.ferry,QL.state.ferryAt],[2,12]);marsh.khLoot=[];PEND=null;beat(G,7);assert.deepEqual([QL.state.ferry,QL.state.ferryAt],[4,0]);marsh.khLoot=[];PEND=null}
    QFerry.leave();await settle();
    assert(!khActiveAtlas&&G?.ql,'没回到青岚泽')
  }
  console.log('通过 · 五个普通本走秘境同一张图，等级血量按本副本，尾王门、重整、逐王掉落经验、通关结算、第一次一句话说明、界面无秘境字样，青岚泽进度可接续，秘境记录一样没动')
}
(async()=>{
  const {src,env,vm}=new Function('require','__dirname','process',head.slice(0,head.indexOf('async function run(){'))+'\nreturn {src,env,vm}')(require,__dirname,{argv:['node',__filename,process.argv[2]||path.join(__dirname,'../index.html')]});
  Object.assign(env,{crypto:webcrypto,TextEncoder,TextDecoder,atob,btoa,Blob,Response,CompressionStream,DecompressionStream,sessionStorage:{setItem(){},getItem:()=>null}});
  env.location.reload=()=>{};
  vm.runInNewContext(src.replace('/* party05-end */',()=>';globalThis.job=('+check.toString()+');'),env,{timeout:60000});
  await env.job()
})().catch(e=>{console.error(e.stack||e);process.exitCode=1});
