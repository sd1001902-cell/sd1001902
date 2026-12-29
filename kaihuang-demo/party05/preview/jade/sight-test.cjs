'use strict';
// node preview/jade/sight-test.cjs。第一段完整实走，后续为可重复构造的单项边界场景。
const run=require('./engine.cjs');
run(function retreat(){
  const g=start('mage'),q=g.tw,p=g.player,e=q.packs[0].find(m=>m.mob==='xg_huashe');
  xiongWalkTo(g,...xiongXY(455,390));
  for(let i=0;i<130&&q.destination;i++)step();
  check.ok(!g.pull&&!q.destination&&jadeSight(g,p,e));
  xiongTarget(e);
  const shot=()=>g.proj.find(a=>a.s===p.id&&a.tid===e.id);
  for(let i=0;i<150&&!shot();i++)step();
  check.ok(shot()?.jadePull===e.id&&!g.pull,'首发炎弹离手，尚未命中');
  xiongWalkTo(g,...xiongXY(395,350));
  let hit=0,chase=0,hold=0,returned=false;
  for(let i=0;i<1300&&!q.beaten[0]&&g.state==='play';i++){
    const from=plane(e);
    step();
    check.ok(!g.jadeOpening,'首弹许可不能外泄');
    check.ok(!q.packs.slice(1).flat().some(m=>m.combat),'撤退中误拉旁组');
    if(!hit&&e.combat){
      hit=e.hpMax-e.hp;
      check.ok(hit>0&&!jadeSight(g,p,e),'玩家已退到断墙后，离手的首弹仍应命中');
    }
    if(!hit||!e.alive)continue;
    check.ok(e.combat&&!e.reset&&e.threat[p.id]>0,'失视不能清仇恨');
    const to=plane(e);
    check.ok(twFree(g,...from,...to),'追击穿墙');
    if(!jadeSight(g,p,e))chase+=Math.hypot(to[0]-from[0],(to[1]-from[1])/KY);
    else if(chase>100)returned=true;
    if(!q.destination&&q.cover){
      hold++;
      for(const ally of g.party)check.ok(dist(ally,p)<150&&jadeSight(g,p,ally),'同伴提前穿回墙另一侧');
    }
  }
  check.ok(hold>=75&&chase>250&&returned,'队友守角且化蛇绕行后再次获得视线');
  check.ok(q.beaten[0]&&q.packs[0].every(m=>!m.alive)&&!g.pull);
  check.equal(g.ks.deaths,0);check.equal(g.ks.sup,2000);
  console.log('法师实走首组，首弹伤害',hit,'失视绕行',Math.round(chase),'同侧等待帧',hold,'秒',g.t.toFixed(2),'倒地',g.ks.deaths);
});

run(function boundaries(){
  const g=start('mage'),q=g.tw,p=g.player;
  const [snake,e]=q.packs[0],turtle=q.packs[1][1],[far,healer,near]=q.packs[2];
  function place(u,x,y){
    const at=xiongXY(x,y);
    check.ok(twFind(g,...at)>=0,'脚点不可走 '+x+','+y);
    const v=unproj(...at);
    u.x=u.px=v.x;u.y=u.py=v.y;u.mx=u.my=0
  }
  place(p,400,347);p.target=e.id;
  check.ok(dist(p,e)<330&&!jadeSight(g,p,e));
  check.equal(castSk(g,p,'m_bolt',false),'notarget');
  engage(g,e,p);t2taunt(g,p,e,3);
  check.ok(!g.pull&&!e.combat&&!e.threat[p.id]&&!hasBuff(e,'taunt'));
  place(p,470,351);engage(g,e,p);
  check.equal(castSk(g,p,'m_bolt',false),'ok');
  check.ok(p.cast&&mobAbil(g,e,e.abil[0],p,true)&&e.bc);
  place(p,400,347);
  const mana=p.res;
  finishCast(g,p);mobAI(g,e,TICK);twGuide(g,e);
  check.ok(!p.cast&&!e.bc&&!g.proj.length&&p.res===mana,'隔墙取消双方读条');
  check.ok(!mobAbil(g,e,e.abil[0],p,true),'已参战的化蛇不能隔墙起读');
  p.gcd=0;
  check.equal(castSk(g,p,'m_bolt',false),'notarget','已接战的法师不能隔墙起读');
  check.equal(castSk(g,p,'m_counter',false),'notarget','不能隔墙打断');
  const ally=g.party.find(a=>a!==p);
  place(ally,461,347);ally.hp-=100;
  const wounded=ally.hp;
  healU(g,p,ally,50,1);
  check.equal(ally.hp,wounded,'隔墙直接治疗无效');
  place(ally,390,347);healU(g,p,ally,50,1);
  check.ok(ally.hp>wounded,'同侧治疗生效');
  check.equal(dealDmg(g,p,e,100,{raw:1}),0);
  check.equal(dealDmg(g,e,p,100,{melee:1}),0);
  // 两脚贴着同一缺口，直线距离短于旧的 65 码跳过条件。
  place(p,407,374);place(snake,417,384);
  check.ok(dist(p,snake)<65&&!jadeSight(g,p,snake));
  for(let i=0;i<45&&!jadeSight(g,p,snake);i++){
    const at=plane(snake);
    snake.px=snake.x;snake.py=snake.y;
    mobAI(g,snake,TICK);twGuide(g,snake);unitUpdate(g,snake,TICK);
    check.ok(twFree(g,...at,...plane(snake))&&!snake.swing);
  }
  check.ok(jadeSight(g,p,snake)&&snake.combat,'贴墙近战应绕过断角');
  // 幽鴳能看到半血伤员，看不到墙后残血伤员。途中失视不能转奶别人。
  place(healer,395,341);place(far,460,341);place(near,390,354);
  for(const u of [healer,far,near])u.combat=true;
  near.hp*=.48;far.hp*=.1;
  const old=near.hp,other=far.hp;
  check.ok(mobAbil(g,healer,healer.abil[0],p,true));check.equal(healer.bc.tid,near.id);
  place(near,460,354);mobCastDone(g,healer,healer.bc);
  check.equal(near.hp,old);check.equal(far.hp,other);
  place(near,390,354);check.ok(mobAbil(g,healer,healer.abil[0],p,true));
  mobCastDone(g,healer,healer.bc);
  check.ok(near.hp>old&&far.hp===other);
  // 扑水原长 250，从西侧出发冲向墙前玩家。另一侧也在原本射程内。
  place(turtle,384,320);place(p,405,320);
  const line=turtle.abil.find(a=>a.a.k==='line');
  check.ok(mobAbil(g,turtle,line,p,true));
  const z=g.zones.at(-1),back=unproj(...xiongXY(450,320));
  check.ok(z.len<line.a.len&&z.len===turtle.bc.ab.len);
  check.ok(inZone(z,p.x,p.y,0)&&!inZone(z,back.x,back.y,0));
  mobCastDone(g,turtle,turtle.bc);
  check.ok(xiongUV(...plane(turtle))[0]<412,'扑水冲刺不能过墙');
  console.log('未战与已战视线、双方读条、贴墙近战、友军与幽鴳治疗、扑水截断通过');
});

run(function projectile(){
  const g=start('mage'),p=g.player,e=g.tw.packs[0][1];
  // 指向弹已发出，目标随即退至墙后。真实 tick 必须在第一堵墙销毁飞弹。
  const move=(x,y)=>{const at=unproj(...xiongXY(x,y));p.x=p.px=at.x;p.y=p.py=at.y};
  move(459,349);engage(g,e,p);
  addProj(g,e,p,'vbolt',560,{dmg:1000,slow:1});
  const bolt=g.proj.at(-1),hp=p.hp;
  check.ok(bolt);
  move(400,347);
  for(let i=0;i<16&&g.proj.includes(bolt);i++){
    const from=plane(bolt);step();
    check.ok(twFree(g,...from,...plane(bolt)),'弹道穿墙');
  }
  check.ok(!g.proj.includes(bolt)&&p.hp===hp&&!hasBuff(p,'chill'),'墙后不可命中或施加减速');
  console.log('已发弹道逐拍撞墙拦截通过');
});
