'use strict';
// node tests/land-forces-test.cjs [index.html]，默认直接对当前源码回归，不覆盖发布包。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
function expand(name){return fs.readFileSync('src/'+name,'utf8').replace(/^\/\* @include ([a-z0-9._/-]+) \*\/$/gm,(_,sub)=>expand(sub))}
const raw=process.argv[2]?fs.readFileSync(process.argv[2],'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1]:expand('game.js');
function test(){
  const ch=newChar('seal','human','mage','巡使');ch.lv=40;
  const ps=charStats(ch);
  const put=(p,x,y)=>{p.x=p.px=x;p.y=p.py=y};
  for(const heroic of [false,true]){
    for(const id of ['youdu','tianqing']){
      const g=newDungeon(ps,id,517,{heroic}),post=g.landForces.post,all=post.flatMap(pk=>pk.team);
      assert.equal(post.length,id==='youdu'?29:25);
      for(const [prefix,count] of [['guard',16],['elite',6],['event',3]]){
        assert.equal(post.filter(pk=>pk.forceId.startsWith(prefix)).length,count)
      }
      assert.equal(new Set(all.map(e=>e.landKey)).size,all.length);
      assert.equal(new Set(post.map(pk=>pk.forceEnd)).size,8);
      assert.deepEqual(all.filter(e=>e.landElite).map(e=>e.name),KH_FORCE_CAPTAINS[id]);
      for(const pk of post){
        for(const p of g.party){p.alive=true;p.hp=p.hpMax}
        for(const e of pk.team){assert(e.alive&&e.pk===pk);e.combat=true;e.combatT=g.t;e.target=g.tank.id}
        khForceDrill(g,pk);g.t+=9;khForceDrill(g,pk);
        const d=pk.drill;
        assert(d.cast?.s&&d.cast.at>g.t,id+' '+pk.forceId);
        g.t=d.cast.at+.1;khForceDrill(g,pk);assert(!d.cast);
        for(const e of pk.team)e.combat=false;
      }
      const again=newDungeon(ps,id,103,{heroic,landPace:'bold'});
      assert.deepEqual(again.landForces.post.flatMap(pk=>pk.team.map(e=>e.landKey)),all.map(e=>e.landKey));
    }
    function river(){
      const g=newDungeon(ps,'tianqing',517,{heroic,done:raidBosses('tianqing').slice(0,2)});
      const group=id=>g.landForces.post.find(pk=>pk.forceId===id).team;
      const z=g.map.zones[4];
      for(const p of g.party)put(p,z.x,z.y);
      if(!g.m7)m7Init(g);
      return {g,z,group}
    }
    {
      const {g,group,z}=river(),fish=group('guard06');
      assert.equal(fish.length,2);
      const a=fish[0].def.m7.find(a=>a.k==='bond');
      assert.equal(MOB.tq_xixi.m7[0].heal,.012);
      for(const [i,e] of fish.entries()){
        put(e,z.x+i*5,z.y);
        e.hp-=1000;e.combat=true;e.target=g.tanks[i].id;e.combatT=g.t;
      }
      m7Bond(g,fish,a,0);
      for(const [i,e] of fish.entries()){
        assert.equal(e.m7k,.8);
        assert(e.hp-(e.hpMax-1000)<=1150*TICK+.001);
        const u=g.tanks[i];assert(khForceBond(g,u,fish));assert.equal(u.target,e.id);
        assert(i?u.mx>0:u.mx<0);
      }
      // 同点起步时弹射挑衅会把两尾一起带走，实际跑到拆开且解除减伤为止。
      for(const pk of g.landForces.post)for(const e of pk.team)if(!fish.includes(e))m7Gone(e);
      for(let t=0;t<20/TICK&&fish[0].m7link;t++)tickG(g);
      assert(dist(...fish)>=a.near);
      assert(fish.every(e=>!e.m7link&&!e.m7k));
    }
    for(const success of [false,true]){
      const {g,z,group}=river(),v=group('elite2')[0];
      put(v,z.x+175,z.y);kill(g,v,g.tank);m7Died(g,v);m7Stumps(g,TICK);
      const s=g.m7.stumps[0];assert(s.by&&s.origin===v.id);
      const mover=g.byId[s.by];assert.equal(khSloughDuty(g,mover),1);
      if(success){
        // 场上已无敌人，分配给该成员的任务仍应优先于跟随。
        for(const pk of g.landForces.post)for(const e of pk.team)if(e.alive)m7Gone(e);
        for(let t=0;t<7/TICK&&g.m7.stumps.length;t++)tickG(g);
        assert(dist(mover,s)<s.r);
        assert(!g.units.some(e=>e.sumBy===v.id));
      }else{
        m7Stumps(g,s.dur+.01);
        const left=g.units.find(e=>e.sumBy===v.id);
        assert(left?.alive&&!left.landKey&&v.pk.team.includes(left));
        kill(g,left,g.tank);m7Died(g,left);
      }
      assert(!g.m7.stumps.length);
    }
  }
}
const env={assert,window:{addEventListener(){}},setInterval(){},
  document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}};
vm.runInNewContext(raw.replace('/* party05-end */',()=> '('+test+')()'),env,{timeout:180000});
console.log('幽都狱、天倾墟普通及英雄 108 组预警与结算、跨种子编号、双坦分拉、踩蜕及失败后只复生一次通过。');
