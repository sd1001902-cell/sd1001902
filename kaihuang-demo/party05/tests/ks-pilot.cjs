'use strict';
// 本函数由 ks-trail-runs 序列化到游戏 VM。只走手动模式、原有开怪键和玩家输入。
// 复用游戏的场地几何与机制站位算法。它衡量固定策略的上限，不能当作真人手操数据。
module.exports=function ksPilot(g,r){
  const p=g.player,I=g.input,interval=4;
  assert(!g.auto&&!g.khBasic&&khPlayerControl(g)&&p.cls==='mage'&&[1,3].includes(p.flags.khBranch));
  const info=r.inputs={open:0,select:0,press:0,potion:0,kicks:0,bursts:0,movingTicks:0,casts:{},bar:p.sk.slice()};
  let stepAt=0,chooseAt=0,selected=0,orbit,trail,run;
  const near=e=>dist(p,e)-e.r;
  const reach=e=>near(e)<=SK.m_bolt.range&&twFree(g,...plane(p),...plane(e));
  const ready=id=>p.sk.includes(id)&&!(p.cds[id]>0)&&p.res>=khSkillCost(g,p,id);
  function press(id){
    assert(ready(id));I.press.push(p.sk.indexOf(id));info.press++;
  }
  function aim(e){
    if(e.id!==p.target){I.target=e.id;info.select++}
  }
  function target(foes){
    const curr=g.byId[selected],boss=g.boss;
    // 当前画面能识别的点名、护羽、幻身、大泡和小鲲优先。
    const priority=mech4Target(g,p,null,foes)||mech5Target(g,p,null,foes)||mech2Target(g,p,null,foes);
    if(priority&&foes.includes(priority))return priority;
    if(boss?.m6egg)return boss;
    const kun=foes.filter(f=>f.ksKun).sort((a,b)=>a.hp-b.hp)[0];
    if(kun)return kun;
    if(g.t<chooseAt&&foes.includes(curr)&&reach(curr))return curr;
    let best=null,score=-Infinity;
    for(const e of foes){
      const pack=foes.filter(m=>dist(m,e)-m.r<=140).length;
      const v=(reach(e)?40:0)+(e.ksSoftUntil>g.t?12:0)+(e.ksRage?10:0)+
        (e.abil?.some(s=>s.a.eff==='heal')?5:0)+(e.twGuard?6:e.elite?4:0)+
        (e===curr?2:0)+pack*1.3+e.hp/e.hpMax;
      if(v>score){score=v;best=e}
    }
    chooseAt=g.t+.8;
    return best;
  }
  // 手动走到未开怪的侧翼 106 码内会引怪。按这次摇杆推进的距离，优先向侧面绕开。
  function steer(u){
    I.mx=u.mx;I.my=u.my;
    if(!I.mx&&!I.my)return;
    const step=p.spd*TICK*interval*1.1;
    const idle=g.units.filter(e=>e.team===1&&e.alive&&!e.combat&&!e.reset&&dist(p,e)<step+115);
    if(!idle.length)return;
    const heading=datan2(u.my,u.mx);
    for(const turn of [0,1,-1,2,-2,3,-3,4,-4]){
      const a=heading+turn*PI/6,dx=dcos(a),dy=dsin(a),q={x:p.x+dx*step,y:p.y+dy*step};
      if(idle.every(e=>dist(q,e)>115)&&twFree(g,...plane(p),...plane(q))){
        I.mx=dx;I.my=dy;return;
      }
    }
    I.mx=I.my=0;
  }
  function movement(t){
    // 在独立副本上运行站位建议，仅将方向传给真实摇杆。机制函数对冷却和目标的
    // 临时修改不会作用于玩家，朱厌的绕行方向也只保存在这条测试脚本里。
    const u={...p,ai:{...p.ai,...run},cds:{...p.cds},pet:p.pet&&{...p.pet},mx:0,my:0};
    if(!g.m6?.trail||trail!==g.m6.trail){trail=g.m6?.trail;u.ai.m6flee=null}
    const boss=g.boss;
    const view=Object.create(g);
    view.player=u;view.party=g.party.map(q=>q===p?u:q);
    view.byId=Object.create(g.byId);view.byId[p.id]=u;
    view.rnd=()=>{throw Error('走位模拟不得读取战斗随机数')};
    // 留给手动玩家的水晶只有 me 标记，原本的站位算法只认 by。
    if(g.pads.length)view.pads=g.pads.map(a=>a.me&&a.on>0?{...a,by:p.id}:a);
    // 潮印手动模式以玩家当前位置为集结点。取自动模式的安全落点作为摇杆方向。
    if(g.m5?.mark){view.auto=true;view.manual=false}
    if(boss?.mob==='badger'&&boss.fix?.id===p.id){
      if(orbit?.fix!==boss.fix)orbit={fix:boss.fix,shadow:{...boss.fix}};
      view.boss={...boss,fix:orbit.shadow};view.units=g.units.map(e=>e===boss?view.boss:e);
    }
    const high=boss?.twHigh?.cast;
    if(high){
      const spot=twHighSpot(g,p,high);
      if(spot)twMove(g,u,...plane(spot),8);
    }else if(g.m4?.dive)dutyStand(view,u);
    else if(!mechDuty(view,u)){
      const pool=ksInPool(g,p),fire=g.ks.fire?.u===p.id&&g.party.some(q=>q!==p&&q.alive&&dist(q,p)<120);
      const z=g.zones.find(z=>z.team===0&&z.kind!=='soak'&&inZone(z,p.x,p.y,13));
      if(z)escapeZone(view,u,z);
      else if(pool){
        const d=dist(p,pool)||1;
        ksEvade(g,u,pool,(p.x-pool.x)/d,(p.y-pool.y)/d,pool.r+p.r+25,3);
      }
      else if(fire){const spot=fleeSpot(view,u,155);twMove(g,u,...plane(spot),6)}
      else if(g.m6?.fire?.length&&m6InFire(g.m6,p.x,p.y,p.r)){
        const spot=m6FireOut(view,u);if(spot)twMove(g,u,...plane(spot),6);
      }else if(t&&(near(t)>414||!reach(t)))twMove(g,u,...plane(t),370);
      else if(t?.kind==='boss'&&near(t)<215&&Math.abs(angDiff(t.face,datan2(p.y-t.y,p.x-t.x)))<1.05&&!p.cast){
        const a=t.face+PI/2+1;
        twMove(g,u,...plane({x:t.x+210*dcos(a),y:t.y+210*dsin(a)}),12);
      }
    }
    run=u.ai;
    steer(u);
  }
  function act(){
    if(g.state!=='play'||!p.alive){I.mx=I.my=0;return}
    if(!g.pull){
      I.mx=I.my=0;run=null;selected=0;
      if(!g.five.walk&&!twBlast(g)){twAct();info.open++}
      return;
    }
    if(I.mx||I.my)info.movingTicks++;
    if(g.tick<stepAt)return;
    stepAt=g.tick+interval; // 约 133ms 采样，按键走原版公共冷却与预输入。
    if(p.stun>0||p.dash||p.kb||p.swal>0)return;
    if(p.hp<p.hpMax*.48&&p.pot>0&&!(p.potCd>0)){I.pot=1;info.potion++}
    if(ksPullGathering(g)){I.mx=I.my=0;return}
    const foes=g.units.filter(e=>e.team===1&&e.combat&&khOrFoe(e)&&!e.m4of&&!e.def?.sunk);
    const t=target(foes);selected=t?.id||0;
    movement(t);
    if(!t||g.m5?.shell)return;
    const intr=foes.find(e=>e.bc?.intr&&e.bc.t>.32&&reach(e)&&
      (e.bc.ks||e.bc.ab?.eff==='heal'||(g.intr?.eid===e.id&&g.intr.who==='player')||e.bc.t>=e.bc.dur*.72));
    if(intr&&ready('m_counter')){aim(intr);press('m_counter');return}
    if(!reach(t))return;
    aim(t);
    const boss=t.kind==='boss',pack=foes.length>1,active=boss||pack||t.elite||t.twGuard;
    const thunder=p.flags.khBranch===3,burst=thunder?'m_overload':'m_ignite';
    if(active&&ready(burst)&&!khBurstLeft(g)&&!(boss&&t.hp<t.hpMax*.08&&!t.m6egg))return press(burst);
    if(p.queue||Math.max(p.gcd,p.cast?p.cast.dur-p.cast.t:0)>.18)return;
    const moving=I.mx||I.my;
    if(thunder){
      if(active&&ready('m_storm'))press('m_storm');
      if(ready('m_chain'))return press('m_chain');
      if(moving){if(ready('m_ice'))press('m_ice');return}
      if(ready('m_bolt'))press('m_bolt');
      return;
    }
    const proc=khReady(g,'m_pyro');
    if(proc){if(ready('m_pyro'))press('m_pyro');return}
    if(active&&ready('m_phoenix'))return press('m_phoenix');
    if(p.flags.t_firering&&ready('m_ring')&&!g.m4?.mir)return press('m_ring');
    if(moving){if(ready('m_ice'))press('m_ice');return}
    if(pack&&foes.filter(m=>dist(t,m)-m.r<=95).length>=3&&!g.m4?.mir&&ready('m_meteor'))return press('m_meteor');
    if(ready('m_pyro')&&p.res>p.resMax*.45&&p.cast?.id!=='m_pyro')return press('m_pyro');
    if(ready('m_bolt'))press('m_bolt');
  }
  function event(e){
    if(e.k==='intr'&&e.by===p.id)info.kicks++;
    if(e.u!==p.id)return;
    if(e.k==='khBurst')info.bursts++;
    if(e.k==='sk')info.casts[e.id]=(info.casts[e.id]||0)+1;
  }
  return {act,event};
};
