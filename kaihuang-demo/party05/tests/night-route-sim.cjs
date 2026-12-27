'use strict';
// node tests/night-route-sim.cjs [index.html]，省略路径时直接测试源码。
// 可用 NIGHT_CASE=normal、normal-wipe、heroic 或 heroic-wipe 隔离其中一条。
// 火法和集合石九人连续跑两条路线，不重置资源。小怪实战，首领实测开场 3.4 秒与封场后模拟击杀。
// 普通先西，英雄先东。各另跑一次强制团灭，检查原路返回、重开及支线奖励。
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const meetOpen=require('./meet-fill.cjs');
const file=process.argv[2],root=path.resolve(__dirname,'..');
function expand(name){return fs.readFileSync(path.join(root,'src',name),'utf8').replace(/^\/\* @include ([a-z0-9._/-]+) \*\/$/gm,(_,sub)=>expand(sub))}
let js=file?fs.readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1]:expand('game.js');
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
      const info={withdrawn:[],seed,heroic,branch:p.flags.khBranch,master,skill,casts:{},packKills:{},fight:0,bossclear:0,driftPeak:0,driftFrames:0,driftSpan:0,threat:0,healBlue:1,lowBlue:1,lowManas:0,lowBy:{},lowHP:1,tickMinAt:'',deaths:0,manual:0,events:[]};
      const withdrawn=heroic?'winery':'patrol';
      const expected=new Set(g.map.packs.filter(pk=>pk.life!==withdrawn).flatMap(pk=>pk.mobs.map((_,i)=>pk.life+'-'+i)));
      assert.equal(expected.size,76);
      const defeated=new Set();
      let phase='start',trail=0,starved=0;
      const detached=new Map();
      info.travelDrift=info.fightDrift=info.maxDetached=info.manaBlocked=info.manaStreak=0;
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
          if(e.k==='kill'&&e.courtKey){
            assert(expected.has(e.courtKey)&&!defeated.has(e.courtKey),'重复击杀或不应出动 '+e.courtKey);
            defeated.add(e.courtKey);
          }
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
        // 脱战时严格检查跟随距离。战斗中远程可能在同一目标两侧，仍逐帧记录间距，
        // 并独立判定每名队员是否连续四秒离群，既够不到敌人也没有友军可支援。
        if(worst>770){
          const combat=raidFighting(g);
          if(!trail)console.log('LAG',phase,g.t,lagger,worst,JSON.stringify(where()));
          info.driftFrames++;trail++;info.driftSpan=Math.max(info.driftSpan,trail);
          if(!combat){info.travelDrift++;detached.clear()}
          else{
            info.fightDrift++;
            for(const u of g.party){
              const far=dist(p,u)>770;
              const fighting=far&&g.units.some(e=>e.team===1&&e.alive&&e.combat&&dist(e,u)<=Math.max(440,CLS[u.cls].rng||0)+e.r);
              const supported=far&&g.party.some(v=>v!==u&&v.alive&&dist(v,u)<=440);
              const n=far&&!fighting&&!supported?(detached.get(u.id)||0)+1:0;
              detached.set(u.id,n);info.maxDetached=Math.max(info.maxDetached,n);
              if(n>=120)throw Error('战斗中持续离群 '+u.name+JSON.stringify(where()));
            }
          }
        }else{trail=0;detached.clear()}
        if(trail===120)console.log('SPREAD',JSON.stringify({t:+g.t.toFixed(1),phase,pp:[p.x,p.y],lag:g.party.map(m=>({n:m.name,xy:[Math.round(m.x),Math.round(m.y)],goal:m.ai.goal?[Math.round(m.ai.goal.x),Math.round(m.ai.goal.y)]:null,h:m.alive,w:m.moving,target:g.byId[m.target]?.mob}))}));
        if(p.res<info.lowBlue*p.resMax){info.lowBlue=p.res/p.resMax;info.tickMinAt=phase+' '+g.t.toFixed(1)}
        // 低于一发炎弹与实际停手分开计量。公共冷却、已有读条和无可攻击目标期间不算断档。
        let blocked=false;
        if(raidFighting(g)&&p.res<khSkillCost(g,p,'m_bolt')){
          info.lowManas+=TICK;
          const short=g.seal?'首领':phase;
          info.lowBy[short]=(info.lowBy[short]||0)+TICK;
          const range=p.flags.t_firering?T2_FIRE_RING.range:SK.m_bolt.range;
          blocked=p.alive&&!p.cast&&!p.dash&&!(p.stun>0||p.gcd>0||p.cds.m_bolt>0||p.ntMuteUntil>g.t)
            &&g.units.some(e=>e.team===1&&e.alive&&e.combat&&!e.reset&&dist(p,e)-e.r<=range);
        }
        if(blocked){
          info.manaBlocked+=TICK;
          info.manaStreak=Math.max(info.manaStreak,++starved*TICK);
        }else starved=0;
        info.deaths=g.st.deaths;
      }
      function where(){
        return {phase,sec:+g.t.toFixed(1),dist:g.district,xy:[Math.round(p.x),Math.round(p.y)],hp:pct(p.hp/p.hpMax),mana:pct(p.res/p.resMax),healMana:pct(Math.min(...g.heals.map(u=>u.res/u.resMax))),
          maxDist:Math.round(Math.max(...g.party.map(u=>dist(u,p)))),battle:g.units.filter(u=>u.team===1&&u.combat&&u.alive).map(u=>u.mob),foe:raidPullTarget(g)?.mob,teams:g.party.map(u=>[Math.round(u.x),Math.round(u.y)])}
      }
      function clear(){
        const mark=g.t;const combat=g.units.filter(e=>e.alive&&e.combat&&e.team===1);
        if(!combat.length)return;
        function retreat(){
          if(only!=='wipe')return false;
          const target=g.units.find(e=>e.alive&&e.combat&&e.team===1&&['nt_dragon','nest','nt_gargoyle','workshop','nt_count','nt_rider','nt_king'].includes(e.pk?.life||e.mob)&&!info['wiped_'+(e.pk?.life||e.mob)]);
          if(!target)return false;
          const key=target.pk?.life||target.mob;
          for(let i=0;i<20;i++)frame();
          info['wiped_'+key]=true;
          for(const m of g.party.filter(u=>u.alive))kill(g,m,combat[0]);assert.equal(g.state,'wipe');
          g.ev.length=0;retryStage(g);for(let i=0;i<45;i++)frame();assert(!raidFighting(g));assert(g.party.every(u=>u.alive));console.log('RETRIED',key,g.t,g.district);return true;
        }
        if(retreat())return;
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
          // 同一路段可能连续迎战多组。每次击杀重新计时，卡住一个目标也会独立失败。
          let count=defeated.size,last=g.t;
          while(raidFighting(g)&&g.t-mark<520&&g.t-last<200){
            if(retreat())return;
            frame();
            if(defeated.size!==count){count=defeated.size;last=g.t}
          }
          if(raidFighting(g)){console.log('STUCK',JSON.stringify(where()));throw Error('Combat timeout '+phase)}
        }
        const d=where();console.log('BATTLE',phase,combat.map(e=>e.pk?.life||e.mob).join(','),(g.t-mark).toFixed(1),d.sec,d.mana,d.healMana,d.maxDist,d.teams.filter(q=>Math.hypot(q[0]-p.x,q[1]-p.y)>760));
      }
      function advance(x,y,stop=110,allowed=null){
        const mark=g.t;let t0=mark,ox=p.x,oy=p.y;
        for(let walk=0;walk<170/TICK;walk++){
          if(raidFighting(g)){clear();if(g.state==='ending')return;t0=g.t;ox=p.x;oy=p.y;continue;}
          if(allowed&&!g.ntLife.groups[allowed]?.some(e=>e.alive))return;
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
        if(!pk.side&&!team?.some(e=>e.alive)){if(!defeated.has(id+'-0'))info.withdrawn.push(id);return}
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
        for(const id of ['winery','cellar','vicar'])encounter(id);
        boss(2);phase='stele';advance(-3950,-1650,130);assert(ntWardAction(g)?.run());
        for(const id of ['garden','hedge','workshop','optics'])encounter(id);
        boss(3);
      }
      function east(){
        for(const id of ['barracks','patrol','squire'])encounter(id);
        boss(4);assert.equal(g.rideQuest.phase,'crypt');
        // 走出地下祭坛时守卫重新现身。若与唱诗班连续接战，已阵亡者也计入同一份名册。
        encounter('undead');phase='cemetery';advance(5710,1090,60);
        assert(!g.rideQuest);
        const returned=new Set([...defeated,...g.units.filter(e=>e.alive).map(e=>e.courtKey)]
          .filter(id=>id?.startsWith('crypt-')));
        assert.deepEqual([...returned].sort(),['crypt-0','crypt-1','crypt-2']);
        encounter('crypt');encounter('choir');boss(5);
      }
      for(const id of ['checkpoint','tower','watch','marshal'])encounter(id);
      boss(0);
      encounter('camp');encounter('hunt');encounter('snare');boss(1);encounter('tax');
      if(heroic){east();west()}else{west();east()}
      encounter('portcullis');encounter('palace');encounter('vault');encounter('warden');boss(6);encounter('bridge');encounter('nest');boss(7);
      console.log('ROUTE',JSON.stringify({kills:info.packKills,defeated:defeated.size,lagAt:info.lagAt,peak:info.driftPeak,lowBy:info.lowBy,drift:info.driftFrames,driftSpan:info.driftSpan,lowMana:info.lowManas,fight:info.fight,deaths:g.st.deaths,withdrawn:info.withdrawn}));
      assert.deepEqual([...defeated].sort(),[...expected].sort(),'主路、两翼和支线每名固定成员恰好一次');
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

const route=process.env.NIGHT_CASE;
if(route)assert(['normal','heroic','normal-wipe','heroic-wipe'].includes(route),'未知的测试路线');
for(const heroic of [false,true])for(const wipe of [false,true]){
 if(route&&route!==(heroic?'heroic':'normal')+(wipe?'-wipe':''))continue;
 const cfg={dg:'night',heroic,cls:'mage',ti:0,gears:[heroic?'H3':'T3'],master:8,skill:.62,seeds:[heroic?47030:45119],only:wipe?'wipe':''};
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
 assert.equal(r.bossclear,8);assert.equal(kills,76);
 assert.equal(r.travelDrift,0,'脱战追随出现超距');
 assert.equal(r.driftFrames,r.travelDrift+r.fightDrift);
 assert(r.maxDetached<120);
 assert(r.manaBlocked<=r.lowManas+1e-7);
 assert(r.manaStreak<=2+1e-7,'连续断蓝超过2秒 '+JSON.stringify(r.lowBy));
 assert(r.flags.tax&&r.flags.stele&&r.flags.vault);
 assert(r.flags.dragon);assert.equal(r.withdrawn.join(','),heroic?'winery':'patrol');
 console.log(heroic?'英雄东翼先行':'普通西翼先行',{seconds:Math.round(r.t),kills,restarts:n,maxDistance:r.driftPeak,
  travelDriftFrames:r.travelDrift,combatDriftFrames:r.fightDrift,longestDriftFrames:r.driftSpan,
  detachedFrames:r.maxDetached,lowManaSeconds:+r.lowManas.toFixed(2),
  manaBlockedSeconds:+r.manaBlocked.toFixed(2),longestManaBlock:+r.manaStreak.toFixed(2)});
}
