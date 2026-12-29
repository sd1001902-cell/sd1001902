'use strict';
// 在 05 目录执行 node tests/zhuolu-escort-test.cjs index.html
// 内存角色从 m38 第一步开始，模拟先按旧图钉赶路，再跟随巡逻中的指定狼。
// 不改追击距离、碰撞、伤害或战斗时钟。关卡设置之后全程按游戏帧行走和交战。
const sandbox=require('./world-sandbox.cjs');
async function escort(){
  Math.random=MRND=mkRng(5019);boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  localStorage.setItem('kh_party05_tut_field','1');
  const ch=newChar('seal','human','warrior','护鹿人');ch.lv=38;
  for(const slot of SLOTS){
    const item=greenFor(ch.cls,slot,tierOf(ch.lv));
    if(ITEM[item]&&mayEquip(ch,ITEM[item]))ch.eq[slot]=item;
  }
  eachSkillBar(ch,lvLearn);
  assert(addChar(ch));assert(await Ridge.QL.enter('zhuolu'));
  const {Journey:J,QL:L,QGeo:geo}=Ridge,s=L.state;
  const gap=t=>Math.hypot(G.player.x-t.x,G.player.y-t.y);
  function tick(){
    NOW+=TICK;tickG(G);metaEvents();drainEvents(G);G.ev.length=0;
    if(G.tick%6===0)slowTick();
    assert(G.player.alive&&G.state==='play'&&!KH_FAULT.open,'角色或场景异常');
  }
  J.track('');s.hunts.m38=16;s.main=38;s.journey.parts={};
  const first=J.target();
  assert(first.key==='m38'&&first.part===0&&first.kind==='go');
  L.setup('g17',first);khSetMode(1);tick();
  const post=G.ridge.wild.posts.find(p=>p.id==='g17'&&p.type==='wolf'&&!p.road);
  const wolf=G.byId[post.uid];
  assert(wolf.alive);
  for(let i=0;i<54;i++)tick();
  const old=J.target();
  assert(old.key==='m38'&&old.part===1&&old.kind==='battle');
  L.nav(old,'赶路',26);
  for(let i=0;i<300&&gap(old)>=50;i++)tick();
  L.cancel();khSetMode(2);
  const now=J.target(),rejected=gap(now);
  assert(gap(old)<50&&rejected>now.r+3,'应先走到已失效的图钉');
  assert(geo.clear(G.player.x,G.player.y,now.x,now.y),'本用例必须只受距离限制');
  assert(!J.activate()&&!wolf.combat&&J.target().part===1&&!s.rewards.m38,'不能隔空迎战或领奖');

  khSetMode(1);L.nav(J.target(),'重新引路',38);
  let ticks=0;
  while(!J.inReach(J.target())&&ticks<240){tick();ticks++}
  assert(ticks>0&&J.inReach(J.target()),'重新引路未接近巡逻目标');
  const accepted=gap(J.target());
  L.cancel();khSetMode(2);
  assert(J.activate()&&G.player.target===wolf.id&&wolf.combat,'没有锁定原来的狼');
  for(let i=0;i<30*120&&wolf.alive;i++)tick();
  assert(!wolf.alive&&wolf.hp<=0&&J.target().part===2&&!s.rewards.m38,'击败后应仍需让路');
  khSetMode(1);
  const end=J.target(),gold=CH.gold;
  assert(end.key==='m38'&&end.kind==='go');
  L.nav(end,'给鹿群让路',26);
  for(let i=0;i<600&&!J.has('m38');i++)tick();
  assert(J.has('m38')&&s.main===39&&s.rewards.m38===1&&CH.gold>gold,'让路后应结算 m38');
  const snapshot=()=>JSON.stringify([CH.lv,CH.xp,CH.gold,CH.bag,s.rewards,s.main]);
  const paid=snapshot();
  assert(!J.kill(wolf));L.done(end);
  assert.equal(snapshot(),paid,'重复击杀或重复结算发了第二份奖励');
  const save=JSON.parse(localStorage.getItem('kh_party05_save_v2'));
  assert.equal(save.chars[save.cur].ridgeV1.rewards.m38,1);
  console.log('护鹿主线通过',rejected.toFixed(2),'超出迎战距离，重新引路',ticks,'帧后距离',accepted.toFixed(2),'，击败指定狼、让路、只结算一次');
}
sandbox(escort).catch(e=>{console.error(e.stack);process.exitCode=1});
