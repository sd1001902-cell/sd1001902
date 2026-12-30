'use strict';
// 野外手动和基础自动：锁着一只没动手的怪，另一只贴身咬人时，目标要换到咬人的那只；玩家刚点的三秒内不抢。
const assert=require('node:assert/strict');
const {run}=require('./posts-lib.cjs')(process.argv[2]);
run(async()=>{
  boot();SND_ON=false;
  for(const cls of ['paladin','warrior','mage'])for(const basic of [true,false]){
    const ch=newChar('seal','human',cls,'挨咬');ch.lv=6;eachSkillBar(ch,lvLearn);assert(addChar(ch));CH=ch;SAVE.cur=SAVE.chars.indexOf(ch);
    G=null;South.enter('waste');const g=G,d=g.pine,p=g.player;PAUSED=false;
    g.auto=false;g.khBasic=basic;
    const foes=g.units.filter(u=>u.team===1&&u.alive&&u.pineActor?.mob&&!u.elite).slice(0,2);assert(foes.length===2);
    const [idle,biter]=foes;
    const at=DT.snap('waste',p.x/d.K+140,p.y/d.KY);
    p.x=p.px=at.x*d.K;p.y=p.py=at.y*d.KY;PineField.sync(g);d.state.grace=0;
    const put=(u,dx)=>{u.x=u.px=u.hx=p.x+dx;u.y=u.py=u.hy=p.y;u.combat=false;u.target=0;u.threat={}};
    put(idle,190);put(biter,30);
    biter.combat=true;biter.combatT=g.t;biter.target=p.id;biter.threat={[p.id]:50};
    p.target=idle.id;p.aimed=0;
    applyInput(g,p,g.input);
    assert.equal(p.target,biter.id,cls+' 没换到咬人的那只');
    g.input.target=idle.id;applyInput(g,p,g.input);
    assert.equal(p.target,idle.id,cls+' 刚点的目标被抢走');
    g.t+=3.2;applyInput(g,p,g.input);
    assert.equal(p.target,biter.id,cls+' 三秒后还不还手');
    South.leave();G=null;SAVE.chars.length=0
  }
  // 章末等级差一点：指去门口再打一趟，升到了就走完。
  const ch=newChar('seal','human','warrior','差一点');ch.lv=9;const n=KhPosts.chain('south',ch).length;ch.posts={v:1,south:{i:n,w:0,on:0,n:{}}};CH=ch;
  let v=KhPosts.view('south',ch);assert(v.again&&v.phase==='work'&&v.at.dg==='ruins');assert.equal(KhPosts.lines('south',ch)[1].txt,'再打一趟星陨遗迹');
  KhPosts.clear('ruins');assert.equal(KhPosts.view('south',ch).phase,'work');assert(KhPosts.pageHTML('south',ch).includes('再打一趟星陨遗迹'));
  ch.lv=10;v=KhPosts.view('south',ch);assert.equal(v.phase,'end');assert.equal(v.end.t,KhPosts.book('south').end.t);
}).then(()=>console.log('挨咬还手、章末再打一趟通过')).catch(e=>{console.error(e.stack.slice(0,900));process.exitCode=1});
