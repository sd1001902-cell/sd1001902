'use strict';
// node tests/ui35-quick-test.cjs [index.html]
// 横屏和旋转竖屏各两档。只用沙盘内存角色，指针经过正式坐标换算和游戏输入处理。
const sandbox=require('./world-sandbox.cjs');

async function suite({width,height}){
  let now=1800000000000;
  Date.now=()=>now;Math.random=mkRng(351);
  window.innerWidth=width;window.innerHeight=height;
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  const ch=Object.assign(newChar('seal','human','mage','试药'),{lv:40,pot:6});
  eachSkillBar(ch,lvLearn);assert(addChar(ch));enterCity();
  for(let i=0;i<42;i++)await Promise.resolve();
  // 快捷栏默认是大宴和刃油。这里换成战鼓、破晓，把有次数、有冷却的两样都走一遍
  ch.khQuick=['drum4','dawn4'];
  const c=khEco.get('craft'),work=()=>ch.khEco.gather.work;
  assert(khEco.tx(ch,d=>['drum4','membrane4','dawn4'].every(id=>c.changeStock(d,id,3))));
  resetPlay();
  G=newDungeon(charStats(ch),'ruins',991,{auto:false,done:[]});
  G.bar=ch.bar;G.calm=8;G.ev.length=0;SCREEN='play';PAUSED=false;
  resize();hudMeta();khBeginControls();
  assert.equal(ROT,height>width);
  const p=G.player,mate=G.party.find(u=>u!==p);
  p.combat=false;p.hp=Math.round(p.hpMax*.3);
  const use=id=>c.act(ch,{kind:'use',id,seq:work().seq});
  assert(use('drum4'));assert(use('membrane4'));
  const faces=()=>work().kit.faces,doses=()=>work().stock.dawn4||0;
  // 急速合成一个数：战鼓 +25% 全队，破晓 +10% 只给自己
  const base=new Map(G.party.map(u=>[u,khPace(G,u)])),haste=u=>+(base.get(u)/khPace(G,u)-1).toFixed(6);
  const wear=s=>{for(const u of G.party)for(const b of u.buffs)if(b.id==='khDrum'&&(b.t-=s)<=0)b.t=0;for(const u of G.party)u.buffs=u.buffs.filter(b=>b.id!=='khDrum'||b.t>0)};
  assert(mate);assert.equal(faces(),2);assert.equal(doses(),3);
  // 沙盘画布缺少变换矩阵查询。使用正式 resize 后的绘制比例。
  CX.getTransform=()=>({a:PXS,b:0,c:0,d:PXS,e:0,f:0});
  const create=document.createElement;
  document.createElement=tag=>{
    const el=create(tag);
    if(tag==='canvas')el.getContext('2d').getTransform=CX.getTransform;
    return el
  };
  const draw=()=>drawHud(CX,G);
  const state=()=>JSON.stringify([p.hp,p.pot,p.potCd,ch.pot,ch.gold,ch.khEco,haste(p),haste(mate)]);
  function event(q,type='pointerdown'){
    const x=(q.x+(q.w||0)/2)*CSSH/LH,y=(q.y+(q.h||0)/2)*CSSH/LH;
    return {type,pointerId:37,pointerType:'touch',button:0,preventDefault(){},
      clientX:ROT?width-y:x,clientY:ROT?x:y};
  }
  // 仅结算本次输入，避免副本单位、回血和施法推进影响药量断言。
  function settle(){
    inputPick(G,p,G.input,false);metaEvents();G.ev.length=0;
    assert(live(),'快捷栏不应暂停或离开战斗');
    assert(!G.input.press.length&&!JOY.on,'快捷栏操作不应触发技能或摇杆');
  }
  function tap(q){
    NOW+=.25;onDown(event(q));onUp(event(q,'pointerup'));settle();
  }
  function open(){
    const before=state();
    draw();
    if(!khQuickUse.isOpen())tap(HUD.pot);
    assert(khQuickUse.isOpen(),'点红药键应展开快捷栏');
    assert.equal(state(),before,'展开不应消耗物品');
    draw();
    const {rows,edit}=khQuickUse.layout();
    assert.equal(rows.length,3);
    for(const b of [...rows,edit]){
      assert(b.w>0&&b.h>0&&b.x>=0&&b.y>=0&&b.x+b.w<=LW+.01&&b.y+b.h<=LH+.01,'快捷栏越界');
    }
    return rows;
  }
  const click=i=>tap(open()[i]);
  function unchanged(fn,label){
    const before=state();
    fn();
    assert.equal(state(),before,label);
  }
  function interrupted(i,reason){
    const row=open()[i];
    unchanged(()=>{
      onDown(event(row));
      if(reason==='drag')onMove(event({x:row.x-40,y:row.y},'pointermove'));
      if(reason==='blur')khReleaseControls();
      onUp(event(row,reason==='drag'||reason==='blur'?'pointerup':reason));
      settle();
    },reason+' 不得消耗第 '+(i+1)+' 格');
    if(reason==='blur')assert(!khQuickUse.isOpen(),'失焦应收起快捷栏');
  }
  function confirm(row,label){
    const before=state(),slot=open()[row];
    onDown(event(slot));onUp(event(slot,'pointerup'));
    assert.equal(SCREEN,'pop');assert(PAUSED);
    assert.equal(state(),before,'仅弹确认框不能扣库存');
    const button=Array.from($('#pbtns').children).find(b=>b.textContent===label);
    assert(button,'缺少确认按钮 '+label);
    button.onclick();assert(live(),'关闭确认框应回到战斗');
  }
  function failWrite(i){
    const row=open()[i],before=khReadDisk(),write=khWriteDisk;
    let attempted=0;
    try{
      khWriteDisk=()=>{attempted++;return false};
      unchanged(()=>tap(row),'写盘失败不应扣物、记冷却或生效');
    }finally{khWriteDisk=write}
    assert(attempted>0,'应真实走到写盘失败分支');
    assert.equal(khReadDisk(),before,'失败应保留旧档');
  }

  assert(!khQuickUse.isOpen());
  for(const i of [0,1,2])for(const type of ['drag','pointercancel','lostpointercapture','blur'])interrupted(i,type);

  // 满血不喝。交战时红药和战鼓可用，别的制品仍按脱战规则。
  const hp=p.hp;p.hp=p.hpMax;
  unchanged(()=>click(0),'满血不应扣红药');
  p.hp=hp;p.combat=true;
  unchanged(()=>click(2),'战中不能喝破晓');
  click(0);
  assert.equal(p.pot,5);assert.equal(ch.pot,5);assert.equal(p.potCd,45);
  assert.equal(p.hp,hp+Math.round(p.hpMax*.35));
  unchanged(()=>click(0),'红药冷却中不得重复消耗');
  failWrite(1);
  click(1);p.combat=false;      // 打着就敲
  failWrite(2);
  assert.equal(faces(),1);assert.equal(work().stock.drum4,2,'敲鼓只扣鼓面');
  assert.equal(work().kit.beat,now+90000);
  assert.equal(haste(p),.25);assert.equal(haste(mate),.25);
  unchanged(()=>click(1),'战鼓冷却中不能再扣一面');
  click(2);
  assert.equal(doses(),2);assert.equal(work().kit.dawn,now+90000);
  assert.equal(haste(p),.35);assert.equal(haste(mate),.25);
  unchanged(()=>click(2),'破晓冷却中不能重复消耗');
  now+=14999;wear(14.999);assert.equal(haste(p),.35);now++;wear(.001);assert.equal(haste(p),.25);
  wear(15);assert.equal(haste(p),0);assert.equal(haste(mate),0);
  now+=74999;
  unchanged(()=>click(2),'破晓冷却还差 1 毫秒');
  now++;click(2);assert.equal(doses(),1);assert.equal(haste(p),.1);
  // 一支队伍十分钟一次
  now+=509999;
  unchanged(()=>click(1),'战鼓还差 1 毫秒');
  now++;
  click(1);assert.equal(faces(),0);assert.equal(haste(p),.25);wear(30);
  // 鼓面用完，身上的蒙皮直接顶上，不用再确认一次
  now+=600000;
  click(1);assert.equal(faces(),0);assert.equal(work().stock.membrane4,1);assert.equal(haste(p),.25);wear(30);
  assert.equal(work().stock.drum4,2);
  click(2);assert.equal(doses(),0);
  now+=90000;
  unchanged(()=>click(2),'破晓耗尽不可再喝');
  const data=JSON.parse(khReadDisk());khCheckImport(data);
  assert.equal(JSON.stringify(data.chars[data.cur].khEco),JSON.stringify(ch.khEco));
  console.log('通过 · '+width+'×'+height+' · 红药和战鼓战中可用、破晓脱战、取消与失焦、写盘回滚、冷却边界、耗尽与读档');
}

(async()=>{
  for(const [width,height] of [[568,320],[320,568],[844,390],[390,844]]){
    await sandbox(suite,{width,height});
  }
})().catch(e=>{console.error(e.stack);process.exitCode=1});
