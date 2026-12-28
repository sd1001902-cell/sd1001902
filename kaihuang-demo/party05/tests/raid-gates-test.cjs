'use strict';
// node tests/raid-gates-test.cjs [--source | path-to-index.html]
// Exercise raidCtx + raidMapTick from the candidate, with isolated in-memory characters.
// Test placement, initial weekly progress and forced outcomes are fixtures, not a playthrough.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..');
function expand(name){return fs.readFileSync(path.join(root,'src',name),'utf8').replace(/^\/\* @include ([a-z0-9._/-]+) \*\/$/gm,(_,sub)=>expand(sub))}
const infile=process.argv[2]||path.join(root,'index.html');
const raw=infile==='--source'?expand('game.js'):fs.readFileSync(infile,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert.ok(raw?.includes('function khRaidGatekeeper('),'expected build with gatekeepers');
function test(){
  const ch=newChar('seal','human','mage','门禁测试');ch.lv=40;
  const ps=charStats(ch);
  const counts={idle:0,pursuit:0,gated:0,guardsWithFollowers:0,climbs:0,progress:0,locked:0,stale:0,rejoins:0};
  const guarded={t_taotie:'守门·监火官·那父',tq_gonggong:'守门·天门将·玄戈',nt_king:'守门·王冠执刑官'};
  function pos(g,x,y){
    const p=g.player; p.x=p.px=x;p.y=p.py=y;
    const r=regionAt(g.map,x,y);if(r)g.region=r;
  }
  function room(g,b){
    pos(g,b.arena.x,b.arena.y+55);
    assert(raidInRoom(b.arena,g.player),b.mob+' room');
  }
  function button(g){G=g;HUD.ctxOn=null;raidCtx();return HUD.ctxOn;}
  function advance(g,n=1){
    while(n--){g.tick++;g.t+=TICK;raidMapTick(g,TICK)}
  }
  function newRun(id,heroic,done){return newDungeon(ps,id,517,{heroic,done,from:done.length})}
  function packs(g,b){
    return g.units.filter(u=>u.team===1&&u.alive&&u.pk&&(u.pk.forceEnd===b.mob||u.pk.end===b.mob.slice(3)));
  }
  function blocked(g,b,label){
    const p=g.player;p.target=b.id;
    assert.notEqual(raidPullTarget(g)?.id,b.id,label+' menu');
    assert(!raidCanPull(g,b,p),label+' skill');
    assert(!button(g)?.s?.startsWith('开打 · '),label+' button');
    engage(g,b,p);assert(!b.combat,label+' engage');
  }
  for(const heroic of [false,true])for(const id of ['youdu','tianqing','night']){
    const order=raidBosses(id);assert.equal(order.length,8);
    // Killing one gatekeeper must survive same-week reload while the two difficulties stay isolated.
    const owner=newChar('seal','human','hunter','续进');owner.lv=40;
    const last=order.findIndex(mob=>guarded[mob]);
    assert(last>0);
    const open=(c,mode)=>newDungeon(charStats(c),id,517,{heroic:mode,done:raidWeek(c,mode).done.slice(),
      ...(id==='night'?{courtOwner:c}:{landOwner:c})});
    for(const boss of order.slice(0,last))for(const h of [false,true])raidMark(owner,boss,h);
    const pre=open(owner,heroic),gate=khRaidGatekeeper(pre,order[last]);
    assert.equal(gate?.name,guarded[order[last]]);
    kill(pre,gate,pre.player);
    if(pre.crown)ntCourtRecord(pre);else khLandSaveMarch(pre);
    const copy=JSON.parse(JSON.stringify(owner)),resumed=open(copy,heroic),other=open(copy,!heroic);
    const roomBoss=resumed.bossU.find(u=>u.mob===order[last]);
    assert(!khRaidGatekeeper(resumed,roomBoss));
    assert.equal(khRaidGatekeeper(other,order[last])?.name,gate.name);
    assert(packs(resumed,roomBoss).some(e=>e.alive&&(e.pk.life==='warden'||e.pk.forceId==='elite6')));
    room(resumed,roomBoss);
    assert.equal(raidPullTarget(resumed)?.id,roomBoss.id);
    counts.rejoins++;
    const initial=newRun(id,heroic,[]);
    for(const b of initial.bossU){
      if(b.arena.reg===1&&(id!=='night'||b.mob===order[0]))continue;
      room(initial,b);
      const keeper=khRaidGatekeeper(initial,b);if(keeper)kill(initial,keeper,initial.player);
      blocked(initial,b,b.mob+' progression');counts.locked++;
    }
    for(const [i,mob] of order.entries())for(const pursuit of [false,true]){
      const done=order.slice(0,i),g=newRun(id,heroic,done),p=g.player,b=g.bossU.find(e=>e.mob===mob);
      G=g;
      const label=[id,mob,heroic?'H':'N',pursuit?'chase':'idle'].join('/');
      assert(b&&b.alive,label);assert.equal(g.bossU.length,8-i);
      const remaining=packs(g,b);assert(remaining.length>0,label+' live trash');
      const keeper=khRaidGatekeeper(g,b);
      assert.equal(keeper?.name,guarded[mob],label+' gatekeeper');
      room(g,b);
      if(keeper){
        const info={};raidPullTarget(g,info);assert.equal(info.guard?.id,keeper.id,label);
        assert.equal(button(g)?.s,'先击败 · '+keeper.name,label);
        blocked(g,b,label+' guard alive');
        const followers=remaining.filter(e=>e.pk===keeper.pk&&e!==keeper);
        assert(followers.length>0,label+' companions');
        g.input.pull=1;g.input.ntPullId=b.id;advance(g);
        assert(!b.combat&&!g.seal,label+' guard bypass');
        counts.gated++;
      }
      if(pursuit){
        const lead=keeper||remaining.find(e=>!e.courtReserve&&!e.reset);
        pos(g,lead.x,lead.y);p.target=lead.id;
        engage(g,lead,p);assert(lead.combat,label+' pack engage '+lead.name);
        room(g,b);
      }
      if(keeper){
        const followers=remaining.filter(e=>e.pk===keeper.pk&&e!==keeper);
        kill(g,keeper,p);
        assert(!keeper.alive&&followers.every(e=>e.alive),label+' only the named leader dies');
        assert.equal(khRaidGatekeeper(g,b),null,label);
        if(pursuit)assert(followers.some(e=>e.combat),label+' guards still fighting');
        assert(!g.ev.some(e=>e.k==='clear'),label+' no boss progress on guard');
        counts.guardsWithFollowers++;
      }
      const engaged=remaining.filter(e=>e.alive&&e.combat);
      assert.equal(engaged.length>0,pursuit,label+' pursuit');
      assert.equal(raidPullTarget(g)?.id,b.id,label+' select');
      let btn=button(g);assert.equal(btn?.s,'开打 · '+b.name.split(' · ').pop(),label+' HUD');
      const bx=p.x,by=p.y;
      pos(g,b.arena.x+1500,b.arena.y+1500);
      btn.fn();assert(!g.input.pull,label+' stale button');counts.stale++;
      assert.notEqual(raidPullTarget(g)?.id,b.id,label+' outside room');
      pos(g,bx,by);
      p.alive=false;blocked(g,b,label+' dead');p.alive=true;
      p.swal=2;blocked(g,b,label+' swallowed');p.swal=0;
      g.crownTransfer={};blocked(g,b,label+' transfer');g.crownTransfer=null;
      p.target=b.id;p.khBasicAct=true;
      assert(!raidCanPull(g,b,p),label+' basic/autopull');p.khBasicAct=false;
      assert(!raidCanPull(g,b,g.tank),label+' tank/autopull');
      const staged=mob==='nt_king'||mob==='nt_dragon';
      assert.equal(raidCanPull(g,b,p),!staged,label+' skill before staged entry');
      const hp=b.hp;
      assert.equal(dealDmg(g,p,b,50,{raw:1}),0,label+' incidental hit');assert.equal(b.hp,hp);
      btn=button(g);btn.fn();
      assert.equal(g.input.ntPullId,b.id,label+' HUD target');assert(g.input.pull);
      advance(g);
      if(staged){
        assert(!b.combat,label+' staged arrival');
        assert(!raidPullTarget(g)?.arena,label+' no duplicate pull');
        for(let j=0;j<Math.ceil(6/TICK)&&!b.combat;j++)advance(g);
        counts.climbs++;
      }
      assert(b.combat,label+' combat');
      assert(!raidPullTarget(g)?.arena,label+' second boss');
      advance(g);
      assert.equal(g.seal?.b,b.id,label+' seal');
      assert(g.seal.closed,label+' seal closed');
      for(const u of engaged){
        assert(u.alive&&u.combat,label+' active follower retained');
        if(!g.seal.rqOpen)assert(raidInsideSeal(g.seal,u),label+' escort stays inside');
      }
      assert(remaining.some(e=>e.alive),label+' optional trash still alive');
      const idle=remaining.find(e=>e.alive&&!e.combat);
      if(idle){engage(g,idle,p);assert(!idle.combat,label+' no new pack after seal')}
      counts[pursuit?'pursuit':'idle']++;
      // Deliberately inject boss death to isolate map progress from any DPS, phase or HP tuning.
      b.alive=false;b.hp=0;advance(g);
      const clear=g.ev.filter(e=>e.k==='clear');
      assert.equal(clear.length,1,label+' progress');assert.equal(clear[0].boss,mob);
      assert.equal(!!clear[0].last,i===7,label+' final clear');
      assert.equal(!!g.gates[b.arena.reg],!g.bossU.some(u=>u.alive&&u.arena.reg===b.arena.reg),label+' section gate');
      assert(!g.seal,label+' unseal');
      if(i===7)assert.equal(g.result,'win',label+' last boss');
      counts.progress++;
    }
    console.log('PASS',id,heroic?'heroic':'normal','8 bosses, with and without pursuit');
  }
  console.log(counts);
}
const env={assert,console,window:{addEventListener(){}},setInterval(){},document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}};
vm.runInNewContext(raw.replace('/* party05-end */',()=> '('+test+')()'),env,{timeout:60000});
