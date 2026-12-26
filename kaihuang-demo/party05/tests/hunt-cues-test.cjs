'use strict';
// node tests/hunt-cues-test.cjs index.html。内存猎人验证游猎强化陷阱、蛇瞳和目标切换。
const {readFileSync}=require('node:fs'),{Script}=require('node:vm'),assert=require('node:assert/strict');
const {createCanvas,Path2D}=require('@napi-rs/canvas');
function checkHunt(){
  initGlow();SND_ON=false;mobAI=()=>{};SCREEN='play';NOW=1;FDT=0;
  const ctx=canvas(870,400).getContext('2d'),slots=KH_WEAVE_PARTS.filter(Boolean);
  LW=CSSW=870;LH=CSSH=400;SAFE.l=SAFE.r=54;SAFE.b=0;PXS=2;
  const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' 应约为 '+b);
  const ch=newChar('seal','human','hunter','游猎');ch.lv=40;lvLearn(ch);
  for(const ti of botTrees('hunter',2))for(const t of TREE.hunter[ti].t)while(talCan(ch,t.id))talAdd(ch,t.id);
  assert.ok(khMainSet(ch,2));
  function scene(tier,suit=0,n=0,common=false){
    CH=JSON.parse(JSON.stringify(ch));SAVE.chars=[CH];SAVE.cur=0;CH.khOrT={};
    for(const slot of slots.slice(0,n))CH.eq[slot]='set'+suit+'_hunter_'+slot;
    if(tier)for(const id of [khOrangeId('hunter',2),common&&khOrangeComId('hunter')]){
      if(id){CH.eq[ITEM[id].slot]=id;CH.khOrT[id]=tier}
    }
    const stats=charStats(CH),g=G=baseG('field',410,{auto:false});
    g.rnd=()=>.99;g.pull=true;g.calm=0;g.khBasic=false;g.bar=CH.bar;
    const p=mkHero(g,stats,-265,0,true);
    if(tier)assert.equal(p.flags.khOrT,tier);
    if(suit)assert.equal(p.flags['khSu'+n],suit);
    assert.ok(p.sk.includes('h_bomb')&&p.sk.includes('h_quick'));
    p.autoT=999;p.pet=null;
    const enemy=x=>Object.assign(mkMob(g,'t_fei',40,x,0,{}),{combat:true,hp:1e8,hpMax:1e8});
    const a=g.boss=enemy(0),b=enemy(190);p.target=a.id;
    const read=()=>khHuntCues(g,p),pass=sec=>{for(let i=Math.round(sec/TICK);i-->0;)tickG(g)};
    hudLayout();HUD.stTip=null;
    return {p,g,a,b,read,pass}
  }
  function row(){
    NOW+=.05;
    const v=HUD.vitals;
    stRowMe(ctx,G,G.player,v.x,v.y-2,v.w);
    const cells=HUD.stHit.filter(h=>h.half),icons=HUD.stHit.filter(h=>!h.half).flatMap(h=>h.list||[h.e]);
    assert.ok(cells.length<=3&&cells.every(h=>h.y===cells[0].y));
    assert.ok(!icons.some(e=>e.k.startsWith('khHunt:')||['khOr:hunter2','khOr:hunterC','khProc:h_bomb'].includes(e.k)),'重复小圆标');
    return cells
  }
  for(const tier of [0,1,2,3]){
    const {p,g,a,b,read,pass}=scene(tier);
    const trap=()=>read()[0],eye=()=>read()[1],keys=()=>read().map(x=>x.k);
    const stable=tier>1?['khHunt:trap','khHunt:eye']:['khHunt:trap'];
    assert.deepEqual(keys(),stable);
    assert.deepEqual(row().map(h=>h.e.k),stable);
    assert.ok(!g.khPathState&&!p.khOr,'读条不得创建战斗进度');
    a.combat=false;assert.equal(trap().value,'—');a.combat=true;
    assert.equal(khHuntCues({...g,kind:'dungeon',pull:false},p)[0].value,'—');
    assert.equal(trap().value,'待毒');
    g.khBasic=true;assert.deepEqual(keys(),stable);g.khBasic=false;
    // 玩家开全自动仍可触发狩猎本能。主修提示和已解锁的蛇瞳格都应留在原位。
    g.auto=true;
    assert.deepEqual(keys(),stable);assert.equal(trap().value,'待毒');
    assert.deepEqual(row().map(h=>h.e.k),stable);
    assert.ok(!g.khPathState&&!p.khOr,'切换自动只读状态');
    g.auto=false;
    for(const kind of ['arena','bg'])assert.deepEqual(khHuntCues({...g,kind},p),[]);
    assert.deepEqual(khHuntCues({...g,mode:'pvp'},p),[]);
    p.flags.khBranch=2;assert.deepEqual(keys(),[]);p.flags.khBranch=3;
    const rank=p.flags.khInvest;p.flags.khInvest=4;assert.deepEqual(keys(),stable.slice(1));p.flags.khInvest=rank;
    const bar=p.sk;p.sk=bar.filter(k=>k!=='h_quick');assert.deepEqual(keys(),stable.slice(1));
    p.sk=bar.filter(k=>k!=='h_bomb');assert.deepEqual(keys(),[]);p.sk=bar;
    // 队友的毒也满足狩猎本能。箭出手时检验移动和毒，命中前还没拿到强化。
    g.khBasic=tier===1||tier===3;
    addBuff(a,'poison',12,{by:999,dps:1,acc:0});
    assert.equal(trap().value,'走射');p.mx=1;assert.equal(trap().value,'速射');
    p.cds.h_quick=2;assert.equal(trap().value,'待射');p.cds.h_quick=0;
    const focus=p.res;p.res=0;assert.equal(trap().value,'待射');p.res=focus;
    assert.ok(!g.khPathState&&!p.khOr);
    p.flags.khSu2=1;read();assert.ok(!p.khSu,'绘制时不初始化套装状态');delete p.flags.khSu2;
    releaseSkill(g,p,'h_quick',a,false);assert.equal(trap().t,0);
    pass(.55);const proc=khReady(g,'h_bomb');assert.ok(proc?.data.trap);
    assert.ok(stKeyShown(g,'h_bomb')&&khProcView(g,'h_bomb'));
    assert.deepEqual(row().map(h=>h.e.k),stable);
    assert.ok(trap().hot);near(trap().t,proc.until-g.t);near(trap().fraction,trap().t/proc.dur);
    p.target=b.id;near(trap().t,proc.until-g.t);p.target=a.id;
    const cast=castSk(g,p,'h_bomb',true);
    if(g.khBasic&&cast==='queued'){
      assert.ok(trap().hot,'基础自动预按不能提前消耗强化');
      for(let i=0;i<3/TICK&&trap().hot;i++)tickG(g)
    }else assert.equal(cast,'ok');
    assert.equal(trap().t,0);
    assert.deepEqual(keys(),stable);
    if(tier<2){assert.equal(eye(),undefined);continue}
    near(eye().t,8);assert.equal(eye().value,'8秒');
    const cells=row();assert.deepEqual(cells.map(h=>h.e.k),stable);
    for(const h of cells){assert.ok(statusTap(h));assert.equal(HUD.stTip.k,h.e.k);drawStatusTip(ctx,g);assert.ok(HUD.stTipBox)}
    pass(1);near(eye().t,7);near(eye().fraction,7/8);
    p.target=b.id;assert.equal(eye().t,0);p.target=a.id;near(eye().t,7);
    a.alive=false;assert.equal(eye().t,0);a.alive=true;
    const before=JSON.stringify([p.khOr,p.cds,p.res,g.khPathState?.active]);
    read();assert.equal(JSON.stringify([p.khOr,p.cds,p.res,g.khPathState?.active]),before);
    pass(7.1);assert.equal(eye().t,0);assert.deepEqual(keys(),stable)
  }
  const {g,p,a,read,pass}=scene(2,0,0,true);
  p.mx=1;releaseSkill(g,p,'h_quick',a,false);pass(.55);
  assert.equal(read()[0].t,0,'本次速射刚挂上的毒不能立即触发');
  assert.equal(khOrKeys(g,p).swap.h_quick.n,'折返箭');
  assert.ok(stKeyShown(g,'h_quick'));assert.deepEqual(row().map(h=>h.e.label),['瞬爆','蛇瞳']);
  assert.equal(read()[0].value,'待射','速射键处于折返窗口时不催打速射');
  pass(1.35);
  p.cds.h_bomb=12;p.mx=1;releaseSkill(g,p,'h_quick',a,false);pass(.55);
  assert.ok(read()[0].T>8,'强化时长随原技能冷却延长');
  pass(read()[0].t+.1);assert.equal(read()[0].t,0);assert.ok(!read()[0].hot);
  for(const suit of [1,2,3])for(const n of [4,6])for(const tier of [0,2]){
    const {p,a,pass}=scene(tier,suit,n,true);pass(.1);
    const label=suit===1?'蛇牙':suit===2?'猎雷':n===4?'毒箭':'猎矛';
    const cells=row();
    assert.deepEqual(cells.map(h=>h.e.label),tier?['瞬爆','蛇瞳',label]:['瞬爆',label]);
    addBuff(a,'poison',12,{by:p.id,dps:1,acc:0});p.mx=1;
    const next=row();assert.equal(next[0].e.value,'速射');
    assert.deepEqual(next.map(h=>h.x),cells.map(h=>h.x));
  }
  console.log('通过 · 游猎瞬爆、蛇瞳，命中、消耗、转火、过期、手动与自动、装备阶位、三档四六件、技能键、核心格和小圆标去重、详情、只读')
}
const src=readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
const env={canvas:createCanvas,Path2D,assert,console,window:{addEventListener(){}},setInterval(){},navigator:{connection:{saveData:false}},document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}},createElement(){return createCanvas(1,1)}}};
new Script(src.replace('/* party05-end */',()=>';('+checkHunt.toString()+')();'),{filename:'hunt-cues'}).runInNewContext(env,{timeout:60000});
