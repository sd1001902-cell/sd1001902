'use strict';
// node tests/night-route-sim.cjs index.html
// 火法和集合石九人连续跑两条路线，不重置资源。小怪实战，首领实测开场 3.4 秒与封场后模拟击杀。
// 普通先西，英雄先东。各另跑一次强制团灭，检查原路返回、重开及支线奖励。
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const meetOpen=require('./meet-fill.cjs');
const file=process.argv[2]||'index.html',root=path.resolve(__dirname,'..');
let js=fs.readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
const src=fs.readFileSync(path.join(root,'tests/heroic-gear-sim.cjs'),'utf8');
const suit=src.slice(src.indexOf('  function outfit('),src.indexOf('  function fight('));
function run(cfg){
  const {dg,heroic,gears,cls,ti,master,skill,seeds,only}=cfg;
  function kit(key,c,sp){
    if(key!=='T3h')return outfit(key,c,sp);
    const a=outfit('T2',c,sp),b=outfit('T3',c,sp);
    for(const s of ['head','chest','legs'])a.eq[s]=b.eq[s];
    return a;
  }
  loadGame();
  const rows=[];
  for(const key of gears){
    const ch=kit(key,cls,ti);
    // 每档新建角色，集合石阵容只与职业、阵营有关，固定种子下逐档一致。
    SAVE.chars.length=0;addChar(ch);socWorld();
    const q={drafts:{},preferred:{},faces:new Map(),heroic};
    MEET.roster(q,dg,0);MEET.fill(q);
    for(const m of q.B)if(!m.self){
      m.x=skill;
      const profile=khBotProfile(CH,m.id,m.n,m.c,m.r,40);
      const k={eq:kit(key,m.c,m.sp).eq,lv:40,log:[],seen:[]};
      if(profile.key)(CH.khCrewGear||={})[profile.key]=k;else profile.p.kit=k;
    }
    CH.meetStone={'10_0':q.B,pick10:0};
    const order=raidBosses(dg),tests=[];
    let team=null;

    for(const seed of seeds){
      CH.crewMem={};delete CH.khReview;reseed(seed);
      const g=newDungeon(charStats(ch),dg,seed,{heroic,from:0,done:[]});
      assert(g.crown&&g.rideDemo);assert(meetApply(g));const p=g.player;
      for(const u of g.party)if(u!==p)for(const k of order)u.khCrewXP[k]=master;
      team=g.party.filter(u=>u!==p).map(u=>u.il);
      console.log('TEAM',p.cls,p.flags.khBranch,p.tree,p.sk.map(k=>k&&SK[k].n),team);
      const info={withdrawn:[],seed,heroic,branch:p.flags.khBranch,master,skill,casts:{},packKills:{},fight:0,bossclear:0,driftPeak:0,driftFrames:0,driftSpan:0,threat:0,healBlue:1,lowBlue:1,lowManas:0,lowHP:1,tickMinAt:'',deaths:0,manual:0,events:[],lost:[]};
      let phase='start',trail=0,startAt=g.t,seen=new Set(),warned=false;
      const pct=v=>Math.round(v*1000)/10;
      function frame(skipMove=false,ai=true){
        if(g.state!=='play')throw Error('Unexpected '+g.state+' during '+phase);
        if(!skipMove)g.input.mx=g.input.my=0;
        if(raidFighting(g)&&p.alive&&ai){
          botAI(g,p,TICK);
          g.input.mx=p.mx;g.input.my=p.my;
          info.fight+=TICK;
          if(g.tick%30===0&&!(p.cds[p.sk[SK_SLOTS]]>0))g.input.press.push(SK_SLOTS);
        }
        tickG(g);
        if(g.ev.length&&g.state==='play')crewEvents(g);
        for(const e of g.ev){
          if(e.k==='die'&&g.byId[e.u]?.team===0)console.log('DEATH',phase,g.t,g.byId[e.u].name,g.ev.filter(v=>v.k==='dmg'&&v.t===e.u).map(v=>[v.v,g.byId[v.s]?.mob]));if(e.k==='sk'&&e.u===p.id)info.casts[e.id]=(info.casts[e.id]||0)+1;
          if(e.k==='kill'&&!e.boss&&!e.sum)info.packKills[e.mob]=(info.packKills[e.mob]||0)+1;
          if(e.k==='khDuty'&&e.task==='ntLife')info.events.push(e.text);
          if(e.k==='clear')info.bossclear++;
        }
        g.ev.length=0;
        let worst=0, lagger='';
        for(const u of g.party){
          const d=dist(p,u);if(d>worst){worst=d;lagger=u.name}
          info.lowHP=Math.min(info.lowHP,u.hp/u.hpMax);
          if(g.heals.includes(u))info.healBlue=Math.min(info.healBlue,u.res/u.resMax);
        }
        if(worst>info.driftPeak){info.driftPeak=Math.round(worst);info.lagAt=phase+':'+lagger;}
        if(worst>770){info.driftFrames++;trail++;info.driftSpan=Math.max(info.driftSpan,trail)}
        else trail=0;
        if(trail===120)console.log('LOST',JSON.stringify({t:+g.t.toFixed(1),phase,pp:[p.x,p.y],lag:g.party.map(m=>({n:m.name,xy:[Math.round(m.x),Math.round(m.y)],goal:m.ai.goal?[Math.round(m.ai.goal.x),Math.round(m.ai.goal.y)]:null,h:m.alive,w:m.moving,target:g.byId[m.target]?.mob}))}));
        if(trail===120)info.lost.push([phase,g.t.toFixed(1),lagger,Math.round(worst)]);
        if(p.res<info.lowBlue*p.resMax){info.lowBlue=p.res/p.resMax;info.tickMinAt=phase+' '+g.t.toFixed(1)}
        if(raidFighting(g)&&p.res<khSkillCost(g,p,'m_bolt'))info.lowManas+=TICK;
        info.deaths=g.st.deaths;
      }
      function where(){
        return {phase,sec:+g.t.toFixed(1),dist:g.district,xy:[Math.round(p.x),Math.round(p.y)],hp:pct(p.hp/p.hpMax),mana:pct(p.res/p.resMax),healMana:pct(Math.min(...g.heals.map(u=>u.res/u.resMax))),
          maxDist:Math.round(Math.max(...g.party.map(u=>dist(u,p)))),battle:g.units.filter(u=>u.team===1&&u.combat&&u.alive).map(u=>u.mob),foe:raidPullTarget(g)?.mob,teams:g.party.map(u=>[Math.round(u.x),Math.round(u.y)])}
      }
      function clear(){
        const mark=g.t;const combat=g.units.filter(e=>e.alive&&e.combat&&e.team===1);
        if(!combat.length)return;
        if(only==='wipe' && ['nt_dragon','nest','nt_gargoyle','workshop','nt_count','nt_rider','nt_king'].includes(phase)&&!info['wiped_'+phase]){
          for(let i=0;i<20;i++)frame();
          info['wiped_'+phase]=true;
          for(const m of g.party.filter(u=>u.alive))kill(g,m,combat[0]);assert.equal(g.state,'wipe');
          g.ev.length=0;retryStage(g);for(let i=0;i<45;i++)frame();assert(!raidFighting(g));assert(g.party.every(u=>u.alive));console.log('RETRIED',phase,g.t,g.district);return;
        }
        let boss=combat.find(e=>e.arena);
        if(boss){
          for(let j=0;j<102;j++)frame();
          assert(g.seal?.closed,'Seal did not close '+phase);
          assert(g.party.every(u=>!u.alive||u.sealIn),'EXCLUDED '+phase);
          // 演武场锁血，墓园才允许击杀。省略庭院输出，实际跑完追击与塌陷。
          if(boss.mob==='nt_rider'){
            assert.equal(g.rideQuest.phase,'yard');
            rqLaunch(g,boss,g.night);
            for(let j=0;j<900&&g.rideQuest.phase==='run';j++)frame(false,false);
            assert.equal(g.rideQuest.phase,'grave');
            assert(g.rideQuest.gateAt&&g.rideQuest.cartAt&&g.rideQuest.dismountAt);
            for(let j=0;j<60&&!g.rideQuest.burstAt;j++)frame();
            assert(g.rideQuest.burstAt);
          }
          kill(g,boss,p);frame(false,false);
          if(boss.mob==='nt_rider'){
            assert.equal(g.rideQuest.phase,'break');
            for(let j=0;j<120&&g.rideQuest.phase!=='crypt';j++)frame();
            assert(g.rideQuest.fallAt&&g.rideQuest.cryptAt);
          }
          if(g.state==='ending'){assert.equal(g.result,'win');return}
        }else{
          while(raidFighting(g)&&g.t-mark<110)frame();
          if(raidFighting(g)){console.log('STUCK',JSON.stringify(where()));throw Error('Combat timeout '+phase)}
        }
        const d=where();console.log('BATTLE',phase,combat.map(e=>e.pk?.life||e.mob).join(','),(g.t-mark).toFixed(1),d.sec,d.mana,d.healMana,d.maxDist,d.teams.filter(q=>Math.hypot(q[0]-p.x,q[1]-p.y)>760));
      }
      function advance(x,y,stop=110,allowed=null){
        const mark=g.t;let t0=mark,ox=p.x,oy=p.y;
        while(g.t-mark<170){
          if(raidFighting(g)){clear();if(g.state==='ending')return;t0=g.t;ox=p.x;oy=p.y;continue;}
          if(g.t-t0>=3){if(Math.hypot(p.x-ox,p.y-oy)<10){console.log('STUCK',x,y,JSON.stringify(where()));throw Error('Nav blocked '+phase)}t0=g.t;ox=p.x;oy=p.y}
          if(allowed){const foe=raidPullTarget(g);
            if(foe?.pk&&allowed===foe.pk.life&&dist(p,foe)<315){info.manual++;g.input.pull=1;frame();continue;}}
          p.mx=p.my=0;if(navTo(g,p,x,y,stop)){g.input.mx=g.input.my=0;return}
          g.input.mx=p.mx;g.input.my=p.my;frame(true);
        }
        throw Error('Walk timeout '+phase);
      }
      function encounter(id){
        phase=id;
        const pk=g.map.packs.find(m=>m.life===id),team=g.ntLife.groups[id];
        if(!pk.side&&!team?.some(e=>e.alive)){info.withdrawn.push(id);return}
        if(pk.side){advance(...pk.at,145);const act=ntLifeAction(g);assert(act?.run(),'No side action '+id);clear();assert(ntLifeFlags(g)[id]);return}
        for(let k=0;k<7&&team.some(e=>e.alive);k++){
          const target=team.filter(u=>u.alive).sort((u,v)=>dist(u,p)-dist(v,p))[0];
          advance(target.x,target.y,81,id);if(raidFighting(g))clear();
          if(target.alive&&raidPullTarget(g)?.pk?.life===id){g.input.pull=1;info.manual++;frame();clear()}
        }
        if(team.some(e=>e.alive))throw Error('Uncleared '+id+JSON.stringify(where()));
      }
      function boss(i){
        const b=g.bossU.find(e=>e.mob===order[i]);phase=b.mob;
        const zone=g.map.zones[b.arena.zone-1];
        g.input.mx=g.input.my=0;
        let tries=0;
        while(b.alive&&tries++<8){
          if(raidFighting(g)){clear();continue;}
          if(dist(p,i>=6?b.arena:b)<=455&&raidPullTarget(g)===b){
            g.input.pull=1;g.input.ntPullId=b.id;info.manual++;frame();
            // 伪王下阶、黑龙攀城期间还未开战，等同一条开怪指令完成。
            for(let j=0;j<180&&(g.crownKing?.phase==='walk'||g.crownClimb?.phase==='climb');j++)frame();
            assert(b.combat,'开怪失败 '+b.mob);clear();continue
          }
          const lock=ntAtlasLock(g,zone);assert(!lock,lock);
          if(ntAtlasStart(g,zone)){
            let until=g.t+85;while(g.ntRoute&&g.t<until)frame();assert(!g.ntRoute);
          }else advance(...zone.nav,120);
          if(raidPullTarget(g)?.pk){g.input.pull=1;info.manual++;frame();clear()}
        }
        assert(!b.alive,'Boss unreachable '+b.mob);
      }
      function west(){
        for(const id of ['winery','cellar'])encounter(id);
        boss(2);phase='stele';advance(-3950,-1650,130);assert(ntWardAction(g)?.run());
        encounter('garden');encounter('workshop');boss(3);
      }
      function east(){
        for(const id of ['barracks','patrol','undead'])encounter(id);
        boss(4);assert.equal(g.rideQuest.phase,'crypt');
        // 先走出地下祭坛，再折返清理重新出现的三名安息堂守卫。
        phase='cemetery';advance(5710,1090,60);
        assert(!g.rideQuest);assert.equal(g.units.filter(v=>v.pk?.life==='crypt').length,3);
        encounter('crypt');boss(5);
      }
      encounter('checkpoint');encounter('tower');boss(0);
      encounter('camp');encounter('hunt');boss(1);encounter('tax');
      if(heroic){east();west()}else{west();east()}
      encounter('palace');encounter('vault');boss(6);encounter('bridge');encounter('nest');boss(7);
      assert.equal(g.result,'win');assert.equal(info.bossclear,8);
      info.t=g.t;info.healing=g.heals.map(u=>Math.round(u.heal));info.flags=ntLifeFlags(g);
      tests.push(info);
    }
    rows.push({key,il:charStats(ch).gear.il,crewIl:team,tests});
  }
  return rows;
}
const body=js.replace('return {open,apply,replace,chatSlots};',()=>meetOpen('roster,fill'))
  .replace('/* party05-end */',()=>suit+';globalThis.run='+run+';');
assert(body.includes('roster,fill}'),'集合石接口已变化');

for(const heroic of [false,true])for(const wipe of [false,true]){
 const cfg={dg:'night',heroic,cls:'mage',ti:0,gears:['T2'],master:8,skill:.62,seeds:[heroic?47030:45119],only:wipe?'wipe':''};
const disk=new Map(),node={querySelectorAll(){return []},classList:{add(){},remove(){}}};
let seed=455;const math=Object.create(Math);math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const env={assert,console:{log:(...args)=>{if(process.env.VERBOSE)console.log(...args)}},Math:math,reseed:s=>{seed=s>>>0},Date:class extends Date{static now(){return Date.parse('2026-12-18T12:00:00+07:00')}},
  window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},performance:{now:()=>0},
  document:{head:{insertAdjacentHTML(){}},querySelector(){return node},querySelectorAll(){return []}},
  localStorage:{getItem:k=>disk.get(k)??null,removeItem:k=>disk.delete(k),setItem:(k,v)=>disk.set(k,v)}};
vm.runInNewContext(body,env);
const rows=env.run(cfg);

 const r=rows[0].tests[0],kills=Object.values(r.packKills).reduce((a,b)=>a+b,0);
 const n=Object.keys(r).filter(k=>k.startsWith('wiped_')).length;
 assert.equal(n,wipe?7:0);assert.equal(r.deaths,n*10);
 assert.equal(r.bossclear,8);assert.equal(kills,41);
 assert.equal(r.driftFrames,0);assert.equal(r.lowManas,0);
 assert(r.flags.tax&&r.flags.stele&&r.flags.vault);
 assert(r.flags.dragon&&r.withdrawn.includes(heroic?'winery':'patrol'));
 console.log(heroic?'英雄东翼先行':'普通西翼先行',{seconds:Math.round(r.t),kills,restarts:n,maxDistance:r.driftPeak});
}
