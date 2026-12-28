'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
function expand(file){
  return fs.readFileSync(path.join(__dirname,'../src',file),'utf8')
    .replace(/^\/\* @include ([a-z0-9._/-]+) \*\/$/gm,(_,sub)=>expand(sub));
}
function probe(){
  const ch=newChar('seal','human','mage','试阵');ch.lv=40;
  const ps=charStats(ch),put=(u,x,y)=>{u.x=u.px=x;u.y=u.py=y};
  let opened=0,guards=0,escort=0,intros=0;
  function room(g,b){
    const a=b.arena;
    g.party.forEach((u,i)=>put(u,a.x+(i-4)*26,a.y+120+i*4));
    put(g.player,a.x,a.y+120);
    g.region=regionAt(g.map,g.player.x,g.player.y);
  }
  function outside(g){
    const p=g.player,[x,y]=g.map.entry;put(p,x,y);
  }
  function click(g,b){
    G=g;HUD.ctxOn=null;raidCtx();
    assert.match(HUD.ctxOn?.s||'',/^开打 · /,b.mob+' 应可开打');
    HUD.ctxOn.fn();
    assert.equal(g.input.ntPullId,b.id,b.mob);
    assert.equal(g.input.pull,1,b.mob);
  }
  function first(g,b){
    const guard=g.units.find(e=>e.alive&&e.pk&&(e.pk.forceEnd===b.mob||'nt_'+e.pk.end===b.mob)&&!e.courtReserve&&!e.landElite&&!e.courtElite);
    assert(guard,b.mob+' 缺少普通守军');
    const p=g.player;
    put(p,guard.x,guard.y);g.region=regionAt(g.map,p.x,p.y);
    engage(g,guard,p);
    assert(guard.combat,b.mob+' 进入小怪战');
    guard.hp-=97;
    const pack=g.units.filter(e=>e.team===1&&e.combat&&e.alive);
    assert(pack.length>1);
    room(g,b);
    return {guard,pack};
  }
  for(const id of ['youdu','tianqing','night'])for(const heroic of [false,true]){
    const bosses=raidBosses(id);
    for(const [idx,mob] of bosses.entries()){
      const g=newDungeon(ps,id,517,{heroic,done:bosses.slice(0,idx)}),b=g.bossU.find(e=>e.mob===mob),p=g.player;
      if(g.dg.m7&&!g.m7)m7Init(g);
      const intro=g.crown&&(mob==='nt_king'||mob==='nt_dragon');
      room(g,b);p.target=b.id;
      const guard=khRaidGatekeeper(g,b);
      if(['t_taotie','tq_gonggong','nt_king'].includes(mob)){
        assert(guard,mob);
        assert.notEqual(raidPullTarget(g)?.id,b.id);
        assert(!raidCanPull(g,b,p));
        G=g;HUD.ctxOn=null;raidCtx();
        assert(HUD.ctxOn?.s.includes(guard.name),mob+' 缺少守门提示 '+HUD.ctxOn?.s);
        const old=HUD.ctxOn.fn;
        SCREEN='play';old();assert.equal(g.input.target,guard.id,mob+' 选择守门者');
        g.input.target=g.input.pull=g.input.ntPullId=0;
        kill(g,guard,p);
        old();assert(!g.input.pull,'守门精英死亡后旧按钮不能误拉');
        assert(!khRaidGatekeeper(g,b));
        guards++;
      }else assert(!guard,mob);
      assert.equal(raidPullTarget(g)?.id,b.id,mob+' 普通怪不拦首领');
      assert.equal(raidCanPull(g,b,p),!intro,mob);
      click(g,b);
      raidMapTick(g,TICK);
      if(intro){
        assert(!b.combat&&!g.seal,mob);
        for(let t=0;t<6.1&&!b.combat;t+=TICK){g.t+=TICK;raidMapTick(g,TICK)}
      }
      assert(b.combat,mob+' 接战');
      assert(!raidPullTarget(g),mob+' 封场前禁连开');
      raidMapTick(g,TICK);assert.equal(g.seal?.b,b.id,mob+' 封场');
      assert(!g.units.some(e=>e.pk&&e.alive&&e.combat),mob+' 不自动带入旁观怪');
      opened++;
    }
    for(const mode of ['hud','skill','cast']){
      const g=newDungeon(ps,id,1517,{heroic}),b=g.bossU[0],p=g.player;
      if(g.dg.m7&&!g.m7)m7Init(g);
      const {guard,pack}=first(g,b);
      const hp=guard.hp,hx=guard.hx,hy=guard.hy;
      assert.equal(raidPullTarget(g)?.id,b.id);
      p.target=0;
      assert(!raidCanPull(g,b,p));
      assert(!raidCanPull(g,b,g.tank));
      engage(g,b,g.tank);assert(!b.combat);
      p.target=b.id;
      g.khBasic=true;
      assert(!khBasicReady(g,p,'m_bolt',b.id));
      engage(g,b,p);assert(!b.combat,'选中后自动追击不拉首领');
      assert.equal(dealDmg(g,p,b,80,{raw:1}),0);assert(!b.combat);
      click(g,b);outside(g);raidMapTick(g,TICK);
      assert(!b.combat&&!g.seal&&!g.input.pull&&!g.input.ntPullId);
      assert(!raidCanPull(g,b,p));room(g,b);
      g.input.pull=1;g.input.ntPullId=guard.id;
      raidMapTick(g,TICK);
      assert(!b.combat&&!g.seal,'不替换已确认目标');
      p.target=b.id;
      if(mode==='hud'){
        click(g,b);raidMapTick(g,TICK);
        assert.equal(b.khPull,g.tank.id);
      }else{
        const skill=mode==='cast'?'m_bolt':'m_ice';
        assert.equal(castSk(g,p,skill,true),'ok',id+' '+skill);
        if(mode==='cast'){assert(!b.combat);finishCast(g,p)}
        assert(b.threat[p.id]>0);
      }
      assert(b.combat&&!g.seal);
      const other=g.bossU[1];room(g,other);p.target=other.id;
      assert(!raidCanPull(g,other,p));engage(g,other,p);assert(!other.combat);
      room(g,b);p.target=b.id;
      raidMapTick(g,TICK);assert.equal(g.seal?.b,b.id);
      assert.equal(guard.hp,hp);assert.equal(guard.hx,hx);assert.equal(guard.hy,hy);
      for(const e of pack){
        assert(e.alive&&e.combat&&raidInsideSeal(g.seal,e),id+' 追兵随行');
        assert(inBox(fightBox(g),e.x,e.y,e.r-1e-5),id+' 场内落点');
        assert(e.threat[p.id]>0);
      }
      assert(dealDmg(g,p,guard,47,{raw:1,nocrit:1})>0,id+' 可伤害追兵');
      const free=g.units.find(e=>e.pk&&e.alive&&!e.combat);
      assert.equal(dealDmg(g,p,free,99,{raw:1}),0);engage(g,free,p);assert(!free.combat);
      for(let k=0;k<6;k++)tickG(g);
      assert(guard.alive&&guard.combat&&!guard.reset,id+' 远距不瞬间脱战');
      if(mode==='hud'){
        for(const u of g.party)kill(g,u,b);
        assert.equal(g.state,'wipe');
        raidRespawn(g);
        assert(g.state==='play'&&!g.seal&&!g.boss&&!raidFighting(g));
        assert(guard.alive&&guard.x===hx&&guard.y===hy&&guard.hp===guard.hpMax);
        assert(b.alive&&!b.combat&&b.hp===b.hpMax);
      }else{
        kill(g,b,p);raidMapTick(g,TICK);
        assert(!g.seal&&!g.boss&&b.r3done&&guard.alive&&guard.combat,id+' 首领死后追兵仍在');
        for(const e of pack)kill(g,e,p);
        raidMapTick(g,TICK);
        assert.equal(g.ev.filter(e=>e.k==='clear'&&e.boss===b.mob).length,1);
        assert(!raidFighting(g)&&!g.seal&&g.state==='play');
      }
      escort++;
    }
    const g=newDungeon(ps,id,1517,{heroic}),b=g.bossU[0];
    const further=g.bossU.find(v=>v.arena.reg!==b.arena.reg);
    room(g,further);g.player.target=further.id;
    assert(!raidCanPull(g,further,g.player)&&raidPullTarget(g)!==further,id+' 未解锁区域');
    room(g,b);g.player.target=b.id;
    for(const key of ['dead','swallowed','reset']){
      if(key==='dead')g.player.alive=false;
      if(key==='swallowed')g.player.swal=1;
      if(key==='reset')b.reset=true;
      assert(!raidCanPull(g,b,g.player)&&raidPullTarget(g)!==b,id+' '+key);
      g.player.alive=true;g.player.swal=0;b.reset=false;
    }
  }
  for(const mob of ['nt_king','nt_dragon'])for(const stop of ['ok','leave','wipe']){
    const list=raidBosses('night'),g=newDungeon(ps,'night',717,{heroic:true,done:list.slice(0,list.indexOf(mob))}),b=g.bossU.find(e=>e.mob===mob);
    const key=mob==='nt_king'?'crownKing':'crownClimb',intro=g[key],p=g.player;
    const guard=khRaidGatekeeper(g,b);
    if(guard)kill(g,guard,p);
    const e=g.ntLife.groups[mob==='nt_king'?'palace':'nest'].find(u=>u.alive);
    put(p,e.x,e.y);g.region=regionAt(g.map,e.x,e.y);engage(g,e,p);assert(e.combat,mob+' 随行怪');
    room(g,b);click(g,b);raidMapTick(g,TICK);
    assert(!b.combat&&!g.seal&&!raidCanPull(g,b,p));
    if(stop==='wipe'){
      for(const u of g.party)kill(g,u,e);
      raidRespawn(g);
      assert(!g.seal&&!b.combat&&!e.combat&&!intro.order);
      assert.equal(intro.phase,key==='crownKing'?'throne':'waiting');
    }else{
      if(stop==='leave')outside(g);
      for(let i=0;i<Math.ceil(6.1/TICK)&&!g.seal;i++){g.t+=TICK;raidMapTick(g,TICK)}
      assert.equal(intro.phase,'ready');
      if(stop==='leave')assert(!b.combat&&!g.seal,mob+' 离场自动取消');
      else assert(g.seal?.b===b.id&&e.combat&&raidInsideSeal(g.seal,e),mob+' 剧情后接战');
    }
    intros++;
  }
  // 随行化蛇死亡后没有踩蜕，残体应能接战，不能变为不可攻击的站桩单位。
  for(const heroic of [true,false]){
    const g=newDungeon(ps,'tianqing',517,{heroic,done:raidBosses('tianqing').slice(0,2)});
    if(!g.m7)m7Init(g);
    const v=g.landForces.post.find(pk=>pk.forceId==='elite2').team[0],b=g.bossU.find(b=>b.mob===v.pk.forceEnd);
    put(g.player,v.x,v.y);engage(g,v,g.player);assert(v.combat);
    room(g,b);click(g,b);raidMapTick(g,TICK);raidMapTick(g,TICK);
    assert.equal(g.seal.b,b.id);
    kill(g,v,g.tank);m7Died(g,v);m7Stumps(g,TICK);
    const s=g.m7.stumps[0];
    assert.equal(s.origin,v.id);
    m7Stumps(g,s.dur+.01);
    const add=g.units.find(e=>e.sumBy===v.id);
    assert(add?.alive&&add.combat&&raidInsideSeal(g.seal,add));
    assert(dealDmg(g,g.player,add,47,{raw:1,nocrit:1})>0);
  }
  console.log(JSON.stringify({opened,guards,escort,intros,slough:2}));
}
const env={assert,console,window:{addEventListener(){}},setInterval(){},document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}};
vm.runInNewContext(expand('game.js').replace('/* party05-end */',()=> '('+probe+')()'),env,{timeout:60000});
