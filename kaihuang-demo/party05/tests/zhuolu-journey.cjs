'use strict';
// node tests/zhuolu-journey.cjs index.html
// 临时内存角色，按故障发生的步骤设起点。这里的瞬间击杀仅查目标归属和结算。
// 30→40 级连续行走、正常伤害与 42 项结算另用 node tests/level-ridge.cjs index.html --zhuolu。
const sandbox=require('./world-sandbox.cjs');
async function suite(){
  Math.random=MRND=mkRng(5019);boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  localStorage.setItem('kh_party05_tut_field','1');
  const ch=newChar('star','zhong','hunter','逐鹿行记');ch.lv=30;
  assert(addChar(ch));assert(await Ridge.QL.enter('zhuolu'));
  const {Journey:J,QL:L,Beast:B,QPts:sites,QGeo:geo,QFerry}=Ridge;
  const s=L.state,gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const flush=()=>{metaEvents();drainEvents(G);G.ev.length=0};
  const tick=()=>{NOW+=TICK;tickG(G);flush()};
  const slay=e=>{dealDmg(G,G.player,e,1e7,{phys:1,melee:1,khFrom:'auto'});assert(!e.alive);flush()};
  const start=(n,id,part=0)=>{
    J.track('');s.main=n;s.journey.parts=part?{['m'+n]:part}:{};
    L.setup(id);khSetMode(0);
  };
  const at=()=>{const t=J.target();L.setup(t.id,t);L.status();assert(J.inReach(J.target()));return t};
  const talk=()=>{assert(J.activate());$('#answer').onclick()};
  // 每站有可战怪，且其实际刷新点、巡逻路段都在可走地面。副本入口和等级仍按原设计。
  const levels=[30,30,31,31,32,33,33,34,34,35,35,36,36,37,37,38,39,40];
  for(const [i,lv] of levels.entries()){
    const id='g'+String(i+1).padStart(2,'0'),origin=L.spawn(id);
    assert.equal(sites[id].lv,lv);
    const posts=G.ridge.wild.posts.filter(p=>p.id===id&&!p.road);
    assert(posts.length,id+' 缺少本地怪');
    for(const post of posts){
      const u=G.byId[post.uid];
      assert(u?.alive&&u.lv===lv&&u.zoneId===id&&u.team===1&&u.mtype===post.type,id+' 怪物等级或归属');
      assert(geo.path(origin.x,origin.y,u.x,u.y).length,id+' 无法接近 '+post.type);
      let p=post.home;
      for(const q of [...post.route,post.home]){assert(geo.clear(p.x,p.y,q.x,q.y),id+' 巡游穿墙');p=q}
    }
  }
  assert.equal(QFerry.gates.g12,'liubo');assert.equal(QFerry.gates.g16,'tiangui');
  for(const [n,lv] of [[28,34],[36,38]]){
    ch.lv=lv-1;start(n,n===28?'g08':'g16');
    const t=J.target();assert.equal(t.kind,'train');assert.equal(t.lv,lv);
    assert(t.desc.includes(sites[t.id].n)&&sites[t.id].lv===ch.lv);
    assert(J.practice().includes('支线'));L.panel('journal');assert($('#s-ql').innerHTML.includes(J.practice()));L.close();
    assert(!s.track&&s.main===n);ch.lv=lv;
    assert.notEqual(J.target().kind,'train');assert.equal(J.practice(),'');
  }
  ch.lv=39;start(40,'g18');assert(J.practice().includes('40'));ch.lv=40;assert.equal(J.practice(),'');
  for(const [n,id,part,form] of [[22,'g03',1,'rhino'],[29,'g09',0,'tiger'],[34,'g14',1,'ape']]){
    start(n,id,part);assert(!J.unlocked(form),form+' 提前解锁');at();talk();
    assert(J.unlocked(form)&&B.form===form,form+' 没有随触摸解锁');
    assert(J.track('g01')&&J.unlocked(form)&&J.track('')&&J.unlocked(form));
  }
  for(const [n,id,form] of [[23,'g04','rhino'],[35,'g15','ape']]){
    s.hunts.m23=16;start(n,id);const t=at();assert.equal(t.kind,'power');
    assert(B.enter(form));assert(!J.power(form)&&!J.power(form,{},new Set()));
    L.setup('g01');assert(!J.power(form,G.player,new Set()));assert.equal(s.main,n);
  }
  // 两只同种同区的狼不能互相代交。主线图钉、迎战、虎扑和职业击杀确认同一只。
  s.hunts.m30=16;start(30,'g10');const mark=at();assert(J.activate());
  const wolf=G.byId[G.player.target];assert(wolf?.alive&&wolf.mtype==='wolf'&&gap(wolf,mark)<1);
  const other=G.units.find(e=>e.zoneId==='g10'&&e.mtype==='wolf'&&e!==wolf&&!e.wildPoint?.road);
  assert(other,'金穗海缺少第二只狼');
  assert(B.enter('tiger'));assert(!J.power('tiger',G.player,new Set([other.id]))&&!J.has('m30'));
  assert(!J.kill({...wolf,alive:false,hp:0}),'非本场击杀');
  slay(other);assert(!J.has('m30'));slay(wolf);assert(J.has('m30')&&!J.kill(wolf));
  // 隔障碍的近距离猎物必须先寻路。选取当前实际地形，兼容后续地块重制。
  let across=null;
  for(const post of G.ridge.wild.posts.filter(z=>!z.road)){
    for(let a=0;a<32&&!across;a++){
      const q={x:post.home.x+132*Math.cos(a*.2),y:post.home.y+132*Math.sin(a*.2)};
      if(geo.free(q.x,q.y)&&!geo.clear(q.x,q.y,post.home.x,post.home.y))across=[post,q];
    }
    if(across)break;
  }
  assert(across);const [post,foot]=across;
  for(const kind of ['hunt','train','talk']){
    const t={...post.home,id:post.id,kind,r:140};
    assert(!J.inReach(t,{player:foot})&&J.inReach(t,{player:post.home}),kind+' 隔障碍交互');
  }
  // 切支线清走引怪演员和预警。留在主线则按原时序冲过空地，自行离场，不能结算精英。
  for(const [n,id,key,name] of [[26,'g07','g03','huier'],[37,'g17','g09','leisi']]){
    for(const cancel of [true,false]){
      start(n,id);at();talk();
      const actor=G.units.find(e=>e.journeyActor),line=G.zones.find(z=>z.kind==='line');
      assert(actor?.mtype===name&&line&&inZone(line,G.player.x,G.player.y,0));
      const kills=CH.kills;
      dealDmg(G,G.player,actor,1e7,{phys:1});flush();assert(actor.alive&&!actor.combat);
      if(cancel){assert(J.track(key));assert(!G.zones.includes(line));assert(J.track(''))}
      else for(let i=0;i<75;i++){
        tick();if(actor.retreating)break;
        assert(geo.free(actor.x,actor.y),'剧情冲锋穿墙');
      }
      assert(actor.retreating&&!G.byId[actor.id]&&!G.zones.includes(line));
      assert(!J.has(key)&&CH.kills===kills&&J.target().part===1);
    }
  }
  // 复现精英包号碰撞。前一只尸体正常清理后，第二只精英入场时单位总数与第一只相同。
  start(39,'g17');assert(J.track('g09'));at();
  const first=L.enemy('g01','wolf',432,208),remote=L.enemy('g07','huier',624,245);
  slay(first);for(let i=0;i<255;i++)tick();assert(!G.byId[first.id]);
  assert(J.activate());
  const elite=G.byId[G.player.target];
  assert(elite?.mob==='leisi'&&elite.combat);
  assert(!remote.combat&&!G.units.some(e=>e.team===1&&e.zoneId!=='g17'&&e.combat),'伏雷原误拉远方精英');
  const far=G.ridge.wild.posts.find(z=>z.id==='g17'&&gap(z.home,G.player)>250);
  assert(far);Object.assign(elite,far.home);
  assert(gap(J.target(),elite)<1&&!J.activate(),'精英远离出生点后重复召唤');
  console.log('涿鹿 18 区等级与巡游、练级提示、三化身、伏兵归属、隔墙交互、冲锋清理和精英跨区串怪通过');
}
sandbox(suite).catch(e=>{console.error(e.stack);process.exitCode=1});
