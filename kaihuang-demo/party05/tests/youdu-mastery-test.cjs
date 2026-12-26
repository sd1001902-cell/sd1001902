'use strict';
// 用发布页的队友决策、逐拍移动和首领原判定验证。全部角色只在内存里存在。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const raw=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw);
function test(){
  const ch=newChar('seal','human','mage','练习');ch.lv=40;
  function prepare(heroic,id){
    const g=newDungeon(charStats(ch),'youdu',308,{from:0,done:[],heroic});
    const b=g.boss=g.bossU.find(e=>e.mob===id),u=g.party.find(p=>p.kind==='bot'&&p.cls==='mage');
    b.combat=true;b.target=g.tank.id;g.t=20;g.rnd=()=>.99;
    khDutyStart(g,b);
    u.skill=.62;u.khCrewXP={[id]:12};u.target=b.id;
    u.x=u.px=b.x+200;u.y=u.py=b.y;u.face=PI;u.sk=['m_ice'];u.gcd=2;
    for(const p of g.party)if(p!==u)p.face=datan2(p.y-b.y,p.x-b.x);
    return {g,b,u};
  }
  for(const heroic of [false,true]){
    const echo=MOB.t_taotie.abil.some(a=>a.k==='gaze');
    for(const id of echo?['t_yong','t_taotie']:['t_yong']){
      const {g,b,u}=prepare(heroic,id),ab=b.abil.find(a=>a.a.k==='gaze');
      assert(ydAbil(g,b,ab,u,false));
      const end=g.yd.gaze.end;
      assert.equal(ydTurnWindow(g,g.player),1.15);
      u.khCrewXP[id]=5;assert.equal(ydTurnWindow(g,u),1.15);
      u.khCrewXP[id]=8;const early=ydTurnWindow(g,u);assert(early>1.15);
      u.khCrewXP[id]=12;assert(ydTurnWindow(g,u)>early);
      g.t=end-1.5;assert.equal(raidCrewTask(g,u),g.yd.gaze);
      botAI(g,u,TICK);g.t=end-.6;botAI(g,u,TICK);
      assert.equal(u.mx,0);assert.equal(u.my,0);
      // 正常走一小步背身。结算前一拍瞬发已就绪也不能为了贪刀回头。
      g.t=end-.2;botAI(g,u,TICK);assert(u.mx>0);unitUpdate(g,u,TICK);
      g.t=end;u.gcd=0;botAI(g,u,TICK);
      assert(!u.cds.m_ice);assert(Math.abs(u.face)<.05);
      ydCastDone(g,b,b.bc);
      assert(!g.ev.some(e=>e.k==='ydGazeHit'&&e.t===u.id));
      assert(!ydGuard(g,u));
      // 受到控制没能背身时，仍然会被首领定身和扣血。
      const q=prepare(heroic,id);q.u.stun=3;
      ydAbil(q.g,q.b,ab,q.u,false);q.g.t=q.g.yd.gaze.end;botAI(q.g,q.u,TICK);
      ydCastDone(q.g,q.b,q.b.bc);assert(q.u.hp<q.u.hpMax);
      assert(q.g.ev.some(e=>e.k==='ydGazeHit'&&e.t===q.u.id));
    }
    const {g,b,u}=prepare(heroic,'t_yong');
    assert(ydAbil(g,b,b.abil.find(a=>a.a.k==='scream'),u,false));
    const end=g.yd.scream.end;
    assert.equal(ydStopWindow(g,g.player),1);
    g.t=end-1.3;assert.equal(raidCrewTask(g,u),g.yd.scream);botAI(g,u,TICK);
    // 倒数前仍可施法。临近结算取消未完成的读条，不得重新开始。
    u.sk=['m_bolt'];u.gcd=0;g.t=end-.6;botAI(g,u,TICK);assert(u.cast);
    g.t=end-.15;botAI(g,u,TICK);assert(!u.cast);assert(ydGuard(g,u));
    ydCastDone(g,b,b.bc);assert(!g.ev.some(e=>e.k==='ydScreamHit'&&e.t===u.id));
    assert(!ydGuard(g,u));
    const P=g.player,other=g.party.at(-1);
    if(!b.abil.some(a=>a.a.k==='drought')){
      bpBegin(g,b);const s=g.bp;
      s.wave={at:g.t,done:{}};s.wells=[{x:0,y:0,left:1},{x:100,y:0,left:1}];
      P.x=P.y=0;P.thirst=3;u.thirst=5;other.thirst=9;other.khCrewXP={t_yong:8};
      ydWaterSeats(g,s);assert(!s.wave.seats[u.id]);
      assert.equal(s.wave.seats[P.id],s.wells[0]);assert.equal(s.wave.seats[other.id],s.wells[1]);
      other.thirst=0;ydWaterSeats(g,s);assert.equal(s.wave.seats[u.id],s.wells[1]);
      assert.equal(s.wells[0].left+s.wells[1].left,2);assert.equal(P.thirst,3);
      continue
    }
    const spring=(x,sips)=>({x,y:0,t:12,dur:20,res:{},sips});
    const near=spring(0,1),far=spring(100,1);
    g.yd.dr={a:b.abil.find(a=>a.a.k==='drought').a};g.yd.springs=[near,far];
    P.x=P.y=0;P.thirst=3;u.thirst=5;other.thirst=9;other.khCrewXP={t_yong:8};
    assert.equal(ydSpringSeat(g,u),null);
    assert.equal(ydSpringSeat(g,other),far);
    far.res[other.id]=1;
    assert.equal(ydSpringSeat(g,u),null);
    assert.equal(ydSpringSeat(g,P),near);
    other.thirst=0;assert.equal(ydSpringSeat(g,u),far);
    assert.equal(near.sips+far.sips,2);
    assert.equal(P.thirst,3);
  }
}
const env={assert,window:{addEventListener(){}},setInterval(){},
  document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}};
vm.runInNewContext(raw.replace('/* party05-end */',()=> '('+test+')()'),env,{timeout:15000});
console.log('普通与英雄幽都背身、停读条、受控中招和高层队友优先饮水通过');
