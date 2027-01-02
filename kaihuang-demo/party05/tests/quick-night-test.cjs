'use strict';
// node tests/quick-night-test.cjs [index.html]
// 快进到已公开的机制，核对推荐所指的实体、圈人数、优先职责以及过期边界。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const expand=f=>fs.readFileSync(path.join(__dirname,'../src',f),'utf8')
  .replace(/^\/\* @include ([a-z0-9._/-]+) \*\/$/gm,(_,sub)=>expand(sub));
const script=process.argv[2]?fs.readFileSync(process.argv[2],'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1]:expand('game.js');
function verify(){
  const scene=(id,heroic)=>{
    const ch=newChar('seal','human','hunter','战术');ch.lv=40;lvLearn(ch);
    const bosses=raidBosses('night'),done=bosses.slice(0,bosses.indexOf(id));
    const g=G=newDungeon(charStats(ch),'night',45119,{from:0,done,heroic,crown:true});
    const b=g.bossU.find(o=>o.mob===id);
    g.t=9;b.combat=true;b.combatT=g.t;b.target=g.tanks[0].id;g.player.target=b.id;
    g.party.forEach((u,i)=>{u.x=b.x+12*i;u.y=b.y+138});
    g.bp={id,boss:b,plan:NT_PLANS[id]||{},rounds:0,start:g.t};khDutyStart(g,b);ntStart(g,b);
    const n=g.night;
    function scan(){
      const orders=[];
      const block=khQuickNight(g,b,id,o=>orders.push(o));
      for(const o of orders){
        assert(o.label.length<=5&&o.hint.length<=6&&o.priority<=100);
        assert(o.end==null||o.end>g.t);
        if(o.target)assert(khOrderFoe(g,o.target),o.key);
        if(o.fill)assert(o.fill.players.every(u=>u!==g.player&&khOrderBot(g,u)&&!isTank(g,u)))
      }
      return {block,orders}
    }
    function pick(key){return scan().orders.find(o=>o.key===key)}
    return {g,b,n,s:n.court,scan,pick}
  };
  // 伯爵换坦不抢回，不刷新冷却。镜心排除拾片者。
  {
    const {g,b,n,s}=scene('nt_count',true);
    const [a,f]=g.tanks,cd=TANK_TAUNT[f.cls];
    g.t=40;b.hp=b.hpMax*.75;g.khDuty.wave=null;
    f.cds[cd]=10;n.manor.boil=g.t+2.2;
    ntCourtSetup(g,b,n,s);
    assert(!s.trial&&s.clock.queue[0]===0&&s.clock.swapWait===43);
    g.t=43;ntCourtSetup(g,b,n,s);
    assert(s.trial.u===a&&s.trial.off===f&&s.trial.mode==='swap');
    assert.equal(n.manor.boil,50.5);
    assert.equal(f.cds[cd],10);assert.equal(s.clock.queue.length,0);
    b.target=f.id;n.manor.bleeds[f.id]={level:2};
    const orig=castSk;let uses=0;
    castSk=function(g,u,k){if(k===TANK_TAUNT[a.cls])uses++};
    NT_MANOR.duty(g,b,n,a);
    assert.equal(uses,0);ntCourtFinish(g,s);NT_MANOR.duty(g,b,n,a);
    assert.equal(uses,1);castSk=orig;
    const x=scene('nt_witch',true),m=x.g.party.filter(v=>!isTank(x.g,v)),z={x:x.b.x,y:x.b.y};
    const owner=m[0].id;
    const mirror=()=>{
      const hits=[];x.s.support={kind:'mirror',j:{owner},z,r:80,t:9,at:9};
      ntCourtSupport(x.g,x.b,x.n,x.s,(g,b,u,k,name)=>hits.push([u.id,k,name]));
      return hits
    };
    m[0].x=m[1].x=z.x;m[0].y=m[1].y=z.y;
    const failed=mirror();assert(failed.length===10&&failed.every(v=>v[1]===.46));
    m[2].x=z.x;m[2].y=z.y;
    const passed=mirror();assert(passed.length===2&&passed.every(v=>v[1]===.41&&v[0]!==owner));
  }
  for(const heroic of [false,true]){
    {
      const {g,b,n,s,scan,pick}=scene('nt_gargoyle',heroic);
      s.event={k:'stone',z:{x:b.x,y:b.y},r:94,need:4,t:g.t,at:g.t+4};
      g.tanks[0].y=b.y;
      assert(scan().block);assert(!pick('stone'));g.t+=1.2;
      const fill=pick('stone').fill;assert.equal(fill.have,heroic?0:1);
      assert.equal(fill.players.length,7);
      for(const u of fill.players.slice(0,4)){u.x=b.x;u.y=b.y}
      assert.equal(pick('stone').fill.have,heroic?4:5);
      n.shell={id:b.id,until:g.t+8};assert.equal(pick('shell').target,b);
      g.t+=8;assert(!pick('stone')&&!pick('shell'));
      if(heroic){
        s.event=null;g.tanks[1].alive=false;
        s.trial={at:g.t,failed:g.t,strikes:0,mode:'split',next:g.t+1.3,wide:true};
        assert.equal(pick('last').fill.anchor,g.tanks[0]);
      }
    }
    {
      const {g,b,n,scan,pick}=scene('nt_wolf',heroic);
      bridgeCallPack(g,b,n,1);assert.equal(pick('pack').target.mob,'nt_whelp');
      ntJob(g,b,'ring',12);assert(scan().block&&!pick('pack'));
      ntDrop(g);g.byId[n.pack[0]].alive=false;n.weak=g.t+6;
      assert.equal(pick('expose').end,n.weak)
    }
    {
      const {g,n,pick}=scene('nt_count',heroic);
      n.manor.moon=g.t+2;n.manor.energy=100;assert(pick('feast'));
      n.manor.energy=99;assert(!pick('feast'))
    }
    {
      const {g,b,n,scan,pick}=scene('nt_witch',heroic);
      // 轮到自己拾镜只管走路，不催着打银镜；轮到队友才催。
      g.t=n.next+.01;ntArea(n.type).tick(g,b,n,TICK);assert.equal(n.cast.owner,g.player.id);
      assert(scan().block&&!pick('glass'));
      ntDrop(g);n.next=g.t;ntArea(n.type).tick(g,b,n,TICK);assert.notEqual(n.cast.owner,g.player.id);
      assert.equal(pick('glass').target.name,'银镜');
      // 三个女巫：真身没认出来之前不给按钮，认出来才给。
      ntDrop(g);b.hp=b.hpMax*.4;n.next=Infinity;n.stage=2;n.veilAt=g.t;ntArea(n.type).tick(g,b,n,TICK);
      assert.equal(n.cast.kind,'veil');assert(scan().block&&!pick('veil'));
      n.cast.found=g.t;g.player.target=0;assert.equal(pick('veil').target,b);
    }
    {
      const {g,b,n,pick}=scene('nt_rider',heroic);
      rqPhase(g,'grave');g.t+=1.2;rqGrave(g,b,n,TICK);
      assert.equal(pick('fallen').target.mob,'nt_fallen')
    }
    {
      const {g,b,n,pick}=scene('nt_siren',heroic);
      n.choir=g.t;n.next=g.t+20;ntArea(n.type).tick(g,b,n,TICK);
      assert.equal(pick('nun').target.mob,'nt_choir');
      g.t=Math.max(n.next,n.posts[0].ready)+.01;ntArea(n.type).tick(g,b,n,TICK);
      assert.equal(n.cast.kind,'dirge');assert(!pick('nun')&&!pick('dirge'));
      g.t=n.cast.at-2;assert.equal(pick('dirge').kind,'guard')
    }
    {
      const {g,b,n,s,pick}=scene('nt_king',heroic);
      g.t=n.next+.01;ntArea(n.type).tick(g,b,n,TICK);
      const shadow=pick('shadow');assert.equal(shadow.kind,'select');
      assert(!n.cast.mine&&shadow.target.bc.intr&&g.player.target===b.id);
      g.player.target=shadow.target.id;
      ntArea(n.type).tick(g,b,n,TICK);assert(n.cast.mine&&!pick('shadow'));
      if(heroic){
        s.support={kind:'seal',t:g.t,z:{x:b.x,y:b.y},r:94,at:g.t+3.2};
        g.t+=.6;assert.equal(pick('seal').fill.need,3);
        g.tanks[0].y=b.y;assert(!pick('seal'))
      }
    }
    {
      const {g,b,n,pick,scan}=scene('nt_dragon',heroic);
      ntScaleBegin(g,b,n);assert.equal(pick('scale').target.mob,'nt_jaw_scale');
      ntDrop(g);ntAdvance(g,b,n,2);n.breach.breakAt=g.t;ntBreachWings(g,b,n);
      g.player.x=b.x-370;const wing=pick('wing');assert(scan().block&&wing.target.ntSide===1);
      wing.target.alive=false;assert(!pick('wing'));
      g.player.x=b.x+370;assert.equal(pick('wing').target.ntSide,2);
      ntDrop(g);n.split=null;n.breach.landAt=g.t;
      ntDawnClutch(g,b,n);assert(!pick('claw'));g.t+=1.3;ntDawnRescue(g,b,n);
      assert.equal(pick('claw').target.mob,'nt_clutch');n.drake.grip=null;
      if(heroic){
        g.tanks[1].alive=false;ntFangRelay(g,b,n,g.tanks[0],2);
        ntFangSettle(g,b,n);assert.equal(pick('fang').fill.need,3);
        ntFangClose(n)
      }
      ntAdvance(g,b,n,3);n.final=g.t+51;n.lights=2;assert(!pick('reserve'));
      g.t+=26;assert(pick('reserve'));
      ntJob(g,b,'bell',6.7);assert(scan().block&&!pick('reserve'));assert(!n.cast.pick);
      ntAdvance(g,b,n,4);assert.equal(pick('heart').end,g.t+23);
      g.t+=23;assert(!pick('heart'));
    }
    console.log(heroic?'英雄':'普通','王庭八王战术与补位通过')
  }
}
const env={assert:require('node:assert/strict'),console,window:{addEventListener(){}},setInterval(){},document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}};
vm.runInNewContext(script.replace('/* party05-end */',()=> '('+verify+')()'),env,{timeout:30000});
