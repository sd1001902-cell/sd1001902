'use strict';
// node tests/wyrm-relay-test.cjs [index.html]
// 用正式王庭的队员、拉怪和技能结算。高额盾仅隔离阵亡，便于依次检查连击各分支。
const fs=require('node:fs'),path=require('node:path');
const file=path.join(__dirname,'crown-breach-test.cjs');
const template=fs.readFileSync(file,'utf8');
function cases(){
  function scene(){
    const a=CROWN_BROKEN;
    const {g,p,b}=setup(a.x,a.y+110);
    g.input.pull=1;g.input.ntPullId=b.id;
    for(let i=0;i<200&&!g.night;i++)tickG(g);
    const n=g.night,d=n.drake,[tank,other]=g.tanks;
    for(const u of g.party){u.hp=u.hpMax;u.shield=u.hpMax*30}
    b.target=tank.id;g.ev.length=0;
    addBuff(tank,'gnaw',20,{n:1,drake:true});
    ntFangHit(g,b,n,tank);
    return {g,b,n,d,tank,other};
  }
  const hits=(g,name)=>g.ev.filter(e=>e.k==='dmg'&&e.n===name);
  if(!heroic){
    const {g,b,n,d}=scene();assert(!d.relay);
    ntFangSettle(g,b,n);assert(!d.loose);return
  }
  for(const rescue of ['接手','补嘲','失守']){
    const {g,b,n,d,tank,other}=scene(),v=d.relay;
    assert.equal(v.from,tank.id);g.t=v.cut;ntFangSettle(g,b,n);
    assert.equal(hits(g,'碎甲剥落')[0].t,tank.id);
    if(rescue==='接手')b.target=other.id;
    g.t=v.at;ntFangSettle(g,b,n);
    if(rescue==='接手'){
      assert.equal(d.stats.taken,1);assert.equal(hits(g,'接牙')[0].t,other.id);assert(!d.relay);continue
    }
    assert.equal(v.damage,1);
    if(rescue==='补嘲'){
      b.target=other.id;ntFangSettle(g,b,n);assert.equal(d.stats.salvaged,1);assert(!d.relay);continue
    }
    for(let i=0;i<2;i++){g.t=v.next;ntFangSettle(g,b,n)}
    assert.equal(hits(g,'碎甲追咬').length,3);assert.equal(hits(g,'龙牙震裂').length,10);
    assert.equal(d.stats.missedFang,1);assert(!d.relay)
  }
  {
    const {g,b,n,d,tank,other}=scene(),v=d.relay;
    kill(g,other,b);
    const helpers=liveP(g).filter(p=>!isTank(g,p));
    helpers.forEach((u,i)=>{u.x=tank.x+(i<2?60:150);u.y=tank.y});
    g.t=v.at;ntFangSettle(g,b,n);assert.equal(v.damage,1);
    helpers[2].x=tank.x+85;ntFangSettle(g,b,n);assert(v.circle);
    g.t+=.5;ntFangSettle(g,b,n);assert(d.relay);
    g.t+=.12;ntFangSettle(g,b,n);assert(!d.relay);
    assert.equal(hits(g,'合挡龙牙').length,3);assert.equal(d.stats.cover,1);
    assert(!hasBuff(tank,'gnaw')&&!d.wounds[tank.id]);assert(!n.marks.includes(v.circle));
    kill(g,tank,b);ntFangSettle(g,b,n);assert(d.loose);
    g.t+=3.9;ntFangSettle(g,b,n);assert(!hits(g,'失控龙爪').length);
    g.t+=.2;ntFangSettle(g,b,n);assert.equal(hits(g,'失控龙爪').length,8)
  }
  {
    const {g,b,n,d}=scene();
    ntAdvance(g,b,n,2);ntFangSettle(g,b,n);
    assert(n.split&&!d.relay);
    raidRespawn(g);assert(!g.night)
  }
}
const s=template.slice(0,template.indexOf('  const a=CROWN_BROKEN,'))+cases.toString().split('\n').slice(1).join('\n')+'\n'+template.slice(template.indexOf('const disk=new Map()'));
for(const hero of [false,true]){
  const code=s.replace("heroic:args.includes('--heroic')",'heroic:'+hero);
  new Function('require','__dirname',code)(require,__dirname)
}
console.log('英雄黑龙接牙、补嘲、三次失守、贴坦合挡、双坦失控、断桥清理与普通隔离通过');
