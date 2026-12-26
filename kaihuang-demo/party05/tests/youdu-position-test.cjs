'use strict';
// 只用发布页的临时团本，检查走位、连携位移和技能消耗。
const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const raw=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw);
function positions(){
  const ch=newChar('seal','human','rogue','临时队长');
  ch.lv=40;
  for(const heroic of [false,true]){
    const g=newRaid(charStats(ch),'youdu',41,{heroic});
    const u=g.party.find(p=>p.kind==='bot'&&p.cls==='rogue');
    const b=g.boss=g.bossU.find(p=>p.mob==='t_hundun');
    b.combat=true; b.face=0;
    u.target=b.id; u.ai.slot=0; u.skill=.62; u.autoT=60;
    u.khCrewXP={[b.mob]:8}; u.sk=['r_step','r_cut','r_phantom'];
    u.flags.t_windshadow=1; addBuff(u,'flurry',15);
    khDutyStart(g,b);
    // 站在正对面。换区时按战斗节拍从碰撞圈旁边绕过，不穿过首领。
    const D=g.r3.dance={s:b.id,x:b.x,y:b.y,q:0,dir:1};
    // 直接定位到战场要同步上一帧，否则位移检测会判定从入口穿越三道闸。
    u.x=u.px=b.x-115; u.y=u.py=b.y;
    for(const q of [0,1,2]){
      D.q=q;
      for(let j=0;j<72;j++){
        u.mx=u.my=0;
        const {x,y}=u;u.px=x;u.py=y;
        mech3Duty(g,u);
        unitUpdate(g,u,TICK);
        assert(dist(u,{x,y})<=u.spd*TICK+.001);
      }
      assert(danceIn(D,u.x,u.y));
      if(q===0){
        const start=[u.x,u.y,u.res,u.gcd];
        for(const id of ['r_cut','r_step','r_phantom'])assert.equal(castSk(g,u,id),'moving');
        assert.deepEqual([u.x,u.y,u.res,u.gcd],start);
      }
    }
    // 现在在背面，普通近战不会带来额外位移。
    assert.equal(castSk(g,u,'r_cut'),'ok');
    g.r3.dance=null;
    const t=g.boss=g.bossU.find(p=>p.mob==='t_taotie');
    t.combat=true; khDutyStart(g,t); u.target=t.id; u.gcd=0;
    const leg=t.def.abil.find(a=>a.k==='inhale');
    if(leg)g.r3.inhale={s:t.id,a:leg};
    else{
      bpBegin(g,t);ydTaoInhale(g,t,g.bp);
      // 未分配入腹的人留在外圈，避免影步误入。
      assert.equal(g.bp.go.crew.length,2);
      g.bp.go.crew=g.bp.go.crew.filter(p=>p!==u);
      assert(!t.def.abil.some(a=>a.k==='gaze'))
    }
    u.x=u.px=t.x+240; u.y=u.py=t.y; u.mx=u.my=0;
    u.khCrewXP[t.mob]=5;
    assert(!ydMeleeHold(g,u,'r_step'));
    khCrewLearn(g,u,'inhale');
    assert.equal(leg?mech3Duty(g,u):g.bp.plan.duty(g,t,g.bp,u),2);
    assert.equal(castSk(g,u,'r_step'),'moving');
    assert(!ydMeleeHold(g,g.player,'r_step'));
    const w=g.tank;
    w.khCrewXP={[t.mob]:12};
    assert(ydMeleeHold(g,w,'w_charge')&&ydMeleeHold(g,w,'w_army'));
    assert(!ydMeleeHold(g,w,'w_taunt'));
    g.r3.inhale=null;if(!leg)g.bp.go=null;
    assert(!ydMeleeHold(g,u,'r_step')&&!ydMeleeHold(g,w,'w_charge'));
  }
}
const env={assert,window:{addEventListener(){}},setInterval(){},
  document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}};
vm.runInNewContext(raw.replace('/* party05-end */',()=> '('+positions+')()'),env,{timeout:10000});
console.log('幽都乱舞换区、吞噬时保留位移、玩家及低熟练度边界通过');
