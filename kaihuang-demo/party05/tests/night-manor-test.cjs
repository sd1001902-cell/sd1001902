'use strict';
// 仅供临时战斗驱动。记下开场亮心的投影，追踪到它停下；转动使光线射偏的最后一面镜。
function ntManorGuide(g,b,n,j){
  if(!j||j.winAt||j.busted||g.t<j.wait)return;
  let node;
  if(j.kind==='coffin'){
    if(!j.still||g.t<j.ready+.37)return;
    node=j.cards[j.heart];
  }else if(j.kind==='witch'){
    if(j.lit||g.t<j.t0+.7||g.t<(j.nextGuide||0))return;
    node=j.ray[j.ray.length-2];
    j.nextGuide=g.t+.47;
  }else return;
  const o=ntManorCenter();
  return ntManorTap(g,b,n,j,0,0,{x:o.x+node.x,y:o.y+node.y});
}
module.exports=ntManorGuide;

function testManor(){
  function prepare(cls,heroic,key,seed,phase){
    const ch=newChar('seal','human',cls,'内庭演练');
    ch.lv=40;
    const list=raidBosses('night');
    const g=newDungeon(charStats(ch),'night',seed,{from:0,done:list.slice(0,list.indexOf(key)),heroic});
    const b=g.boss=g.bossU.find(u=>u.mob===key);
    b.combat=true;g.t=12;
    khDutyStart(g,b);
    g.player.x=b.x+b.arena.r-28;g.player.y=b.y;
    ntStart(g,b);
    const n=g.night;
    n.cycle=phase>0?1:0;
    if(phase===2)b.hp=Math.floor(b.hpMax*.45);
    ntBegin(g,b);
    return {g,b,n,j:n.cast};
  }
  function tap(s,m,world=false){
    const {g,b,n,j}=s,o=ntManorCenter(),p={x:o.x+m.x,y:o.y+m.y};
    if(world)return ntManorTap(g,b,n,j,CAM.x+(p.x-LW/2-CAM.sx)/VIEW.z,CAM.y+(p.y-LH/2-CAM.sy)/(VIEW.z*KY));
    return ntManorTap(g,b,n,j,0,0,p);
  }
  function step(s){
    s.g.t+=TICK;
    if(s.n.cast)ntTickCast(s.g,s.b,s.n,s.j,TICK);
  }
  // 断言绘制没有非有限坐标，无需依赖真实角色或画布。
  let draws=0;
  const c=new Proxy({},{get(){return (...args)=>{
    draws++;for(const a of args)if(typeof a==='number')assert(Number.isFinite(a));
  }}});
  let total=0;
  const depths=new Set(),states=new Set();
  for(const cls of ['rogue','warrior','priest'])for(const heroic of [true,false])
    for(const key of ['nt_count','nt_witch'])for(const phase of [0,1,2])for(let seed=10;seed<=17;seed++){
      const s=prepare(cls,heroic,key,seed,phase),{g,b,n,j}=s;
      const isCount=key==='nt_count';
      assert.equal(j.kind,isCount?'coffin':'witch');
      LW=seed%2?710:866;LH=400;FX.low=seed%2===0;
      if(isCount){
        assert.equal(ntDamage(g,g.player,b,500,{}),0);
        assert(tap(s,j.cards[j.heart]));
        assert(!j.winAt);
        assert.equal(j.pairs.length,phase===2?4:phase||heroic?3:2);
      }else{
        assert(!j.lit);
        depths.add(j.mirrors.length);
        assert(j.mirrors.length=== (phase===2?3:phase||heroic?2:1));
      }
      assert(!tap(s,{x:140,y:75}));
      while(n.cast && g.t<j.until+1){
        if(isCount){
          for(const a of j.cards)for(const d of j.cards)if(a!==d)assert(dist(a,d)>60);
        }
        ntManorGuide(g,b,n,j);
        if(seed===10 || seed===11)ntManorDraw(c,g,n,j,b);
        step(s);
      }
      assert(!n.cast);assert.equal(n.won,1);assert.equal(n.miss,0);
      assert(n.weak>g.t);
      if(isCount){
        states.add(j.cards[j.heart].x);
        assert.equal(j.step,j.pairs.length);
        assert(!tap(s,j.cards[j.heart]));
      }else assert(j.lit&&j.ray.at(-1)===j.eye);
      total++;
    }
  assert.equal(depths.size,3);assert.equal(states.size,3);
  for(const recover of [false,true]){
    const s=prepare('mage',false,'nt_count',47,2),{g,n,j}=s;
    g.t=j.until-.02;ntManorTick(g,s.b,n,j,TICK);
    const fake=j.cards.filter(m=>m.id!==j.heart);
    assert(j.still);
    const hp=g.player.hp;
    assert(tap(s,fake[0],true));
    assert(g.player.hp<hp);
    assert(j.until-g.t>1.6);
    assert(tap(s,fake[1]));assert(!j.busted);
    g.t+=.43;
    assert(tap(s,fake[0]));assert(!j.busted);
    assert(tap(s,recover?j.cards[j.heart]:fake[1]));
    for(let i=0;i<18;i++)step(s);
    assert.equal(n.won,+recover);assert.equal(n.miss,+!recover);
  }
  for(const key of ['nt_count','nt_witch']){
    const s=prepare('rogue',true,key,47,2),{g,b,n,j}=s;
    const hp=b.hp;
    while(n.cast && g.t<j.until+.1)step(s);
    assert.equal(n.miss,1);assert.equal(n.won,0);
    if(key==='nt_count')assert(b.hp>hp);
    else assert(j.burn&&n.zones.length===1);
    ntReset(g);assert(!g.night);
    assert(!g.units.some(u=>u.alive&&u.ntOwner===b.id));
    const rescue=prepare('mage',true,key,21,1);
    rescue.g.player.alive=false;
    while(rescue.n.cast && rescue.g.t<rescue.j.until+.1)step(rescue);
    assert.equal(rescue.n.won,1);
  }
  assert(draws>1000);
  return total;
}
if(require.main===module){
  const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
  const raw=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
  assert(raw);
  const env={assert,window:{addEventListener(){}},setInterval(){},document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}};
  vm.runInNewContext(raw.replace('/* party05-end */',()=>ntManorGuide+'\nglobalThis.testManor='+testManor),env,{timeout:30000});
  console.log('蔷薇内庭通过',env.testManor(),'场三职业双难度模拟，另测误点补救、超时、接力及清场');
}
