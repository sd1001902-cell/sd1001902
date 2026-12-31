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
      const one=post[0].team[0],two=post[1].team[0],basePace=g.landPace;
      const beforeSeal=g.seal;
      one.combat=true;g.landPace='bold';assert(!khMarchRisk(g,one));
      two.combat=true;assert.equal(khMarchRisk(g,one),heroic);
      assert.equal(khGuardSwing(g,one),one.def.dmg*(heroic?1.1:1));
      g.seal={};assert(!khMarchRisk(g,one));g.seal=beforeSeal;
      g.landPace='standard';assert(!khMarchRisk(g,one));
      g.landPace=basePace;one.combat=two.combat=false;
      for(const [prefix,count] of [['guard',16],['elite',6],['event',3]]){
        assert.equal(post.filter(pk=>pk.forceId.startsWith(prefix)).length,count)
      }
      assert.equal(new Set(all.map(e=>e.landKey)).size,all.length);
      assert.equal(new Set(post.map(pk=>pk.forceEnd)).size,8);
      // 通用 engage 按 pack 整组进战。不能让不同编队误用同一 pack 绕过拉怪规则。
      assert.equal(new Set(post.map(pk=>pk.team[0].pack)).size,post.length);
      for(const pk of post)assert(pk.team.every(v=>v.pack===pk.team[0].pack));
      // 合窳、水精的治疗只能落在本组，读条完成也不能援护更残血的其他小队。
      const caster=all.find(e=>e.abil.some(a=>a.a.eff==='heal')&&e.pk.forceKind==='elite');
      const spell=caster.abil.find(a=>a.a.eff==='heal');
      assert.equal(spell.a.pct,.06);assert.equal(MOB[caster.mob].abil.find(a=>a.eff==='heal').pct,.25);
      const friend=caster.pk.team.find(v=>v!==caster),outside=all.find(v=>v.pk!==caster.pk);
      outside.hp=1;
      assert.equal(mobAbil(g,caster,spell,g.player,true),false);
      friend.hp=Math.round(friend.hpMax*.55);
      const before=friend.hp;
      mobAbil(g,caster,spell,g.player,true);
      assert(caster.bc?.intr);
      mobCastDone(g,caster,caster.bc);caster.bc=null;
      assert.equal(friend.hp-before,Math.round(friend.hpMax*.06));
      assert.equal(outside.hp,1);outside.hp=outside.hpMax;friend.hp=friend.hpMax;
      for(const [first,second] of [['guard01','elite1'],['elite1','guard01'],['guard01',id==='youdu'?'event1':'guard02']]){
        const sim=newDungeon(ps,id,519,{heroic}),find=k=>sim.landForces.post.find(v=>v.forceId===k).team;
        const [a]=find(first),[b]=find(second),p=sim.player;
        put(p,a.x,a.y);engage(sim,a,p);assert(find(first).every(v=>v.combat));
        const elite=first==='elite1'||second==='elite1';
        put(p,b.x,b.y);
        for(const pace of ['careful','standard','bold']){
          sim.landPace=pace;p.target=a.id;
          const allowed=pace==='bold'||pace==='standard'&&!elite;
          const hp=b.hp;
          if(!allowed){
            engage(sim,b,p);
            assert(!find(second).some(v=>v.combat));
            assert.equal(dealDmg(sim,p,b,50,{raw:1,nocrit:1}),0);
            assert.equal(b.hp,hp);assert(!b.combat)
          }else{
            engage(sim,b,p);
            assert(find(second).every(v=>v.combat),id+' '+first+' '+second+' '+pace);
            break
          }
        }
      }
      assert.deepEqual(all.filter(e=>e.landElite).map(e=>e.name),KH_FORCE_CAPTAINS[id].map((n,i)=>i===5?'守门·'+n:n));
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
    // 断羽渡副坦的群嘲范围会覆盖桥边的另一队。只给交战目标加仇恨和嘲讽。
    {
      const g=newDungeon(ps,'tianqing',45119,{heroic});
      const [guard,ally]=g.khLand.groups[4],idle=g.khLand.groups[5.5][0];
      const tank=g.tanks[1],p=g.player;
      put(p,guard.x,guard.y);put(tank,guard.x,guard.y);
      put(idle,guard.x+100,guard.y);
      engage(g,guard,p);tank.target=guard.id;
      tank.flags={...tank.flags,t_masstaunt:1};
      assert(tal2Do(g,tank,'pl_taunt',guard,1));
      for(const e of [guard,ally])assert(e.combat&&e.target===tank.id&&hasBuff(e,'taunt'));
      assert(!idle.pk.team.some(e=>e.combat),'副坦群嘲误拉断羽渡事件组');
      assert(!hasBuff(idle,'taunt')&&!idle.threat[tank.id]);
      p.target=idle.id;
      t2taunt(g,p,idle,5);
      assert(idle.combat&&idle.target===p.id&&hasBuff(idle,'taunt'),'主动选中仍能开怪');
    }
    // 第一前哨同位置控场。两名守卫与一名精英走同一逻辑，不把远处首领卷入。
    for(const pace of ['bold','standard','careful']){
      const g=newDungeon(ps,'tianqing',45119,{heroic,landPace:pace});
      const posts=g.landForces.post,first=posts.find(k=>k.forceId==='guard01');
      const p=g.player,start=first.team[0];
      put(p,start.x,start.y);
      const live=()=>posts.filter(k=>k.team.some(e=>e.alive&&e.combat));
      for(const u of g.party){u.hp=u.hpMax;u.res=u.resMax}
      for(const pk of posts.filter(x=>x.forceEnd===first.forceEnd))
        for(const e of pk.team)put(e,p.x,p.y);
      engage(g,start,g.tank);assert.equal(live().length,1);
      g.heals[0].res=g.heals[0].resMax*.2;
      khForceTick(g);assert.equal(live().length,1,'治疗缺蓝时不主动合拉');
      g.heals[0].res=g.heals[0].resMax;
      g.tank.hp=g.tank.hpMax*.45;
      khForceTick(g);assert.equal(live().length,1,'主坦濒危时不主动合拉');
      g.tank.hp=g.tank.hpMax;
      for(let i=0;i<4;i++)khForceTick(g);
      assert(live().every(k=>k.forceEnd===first.forceEnd));
      assert.equal(live().length,pace==='bold'?3:pace==='standard'?2:1,pace);
      assert.equal(live().filter(k=>k.forceKind==='elite').length,pace==='bold'?1:0);
      assert(!g.seal&&!g.bossU.some(u=>u.combat));
    }
    {
      // 45119 首次试剑官的第四轮冲林。外侧副坦离并封不到 560，但已越过整组追击线。
      const g=newDungeon(ps,'tianqing',45119,{heroic});
      const e=g.landForces.post.find(pk=>pk.forceId==='elite1').team[0];
      const a=e.def.m7.find(v=>v.k==='gore'),[near,far]=g.tanks;
      if(!g.m7)m7Init(g);
      put(e,1283,2138);
      for(const p of g.party)put(p,e.x,e.y);
      put(near,1550,2090);put(far,960,1905);
      assert(dist(far,e)<a.max&&len2(far.x-e.hx,far.y-e.hy)>1100);
      assert.equal(m7Far(g,{...e,landKey:null},a),far);
      assert.equal(m7Far(g,e,a),near);
      engage(g,e,near);e.target=near.id;
      assert(e.combat&&m7Fire(g,e,a));
      assert.equal(g.m7.gore.id,near.id);
      assert.equal(g.m7.gore.tx,near.x);
      assert.equal(g.m7.gore.ty,near.y);
      m7Gore(g,a.warn+.01);
      const hit=g.ev.find(v=>v.k==='m7goreHit');
      assert(hit&&hit.t===near.id&&hit.x1===near.x&&hit.y1===near.y);
      m7Gore(g,1);
      assert(dist(e,near)<=e.r&&len2(e.x-e.hx,e.y-e.hy)<960);
      assert(!e.reset&&e.combat);
      // 预警中全队跑出范围则取消该次冲锋。手动拖怪越界仍应自然脱战。
      assert(m7Fire(g,e,a));
      for(const p of g.party)put(p,far.x,far.y);
      m7Gore(g,TICK);assert(!g.m7.gore&&!e.bc);
      put(e,far.x,far.y);mobAI(g,e,TICK);
      assert(e.reset&&!e.combat)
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
console.log('幽都狱、天倾墟普通及英雄 108 组预警与结算、跨种子编号、三档开怪、治疗范围和上限、双坦分拉、冲林预警与追击边界、踩蜕及失败后只复生一次通过。');
