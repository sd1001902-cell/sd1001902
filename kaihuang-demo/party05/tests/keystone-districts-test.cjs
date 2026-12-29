'use strict';
// node tests/keystone-districts-test.cjs [index.html] [--auto] [副本 ID]
// 默认验证每条分支、联动、复活、折返、补怪、碰撞、嘲讽和镇压度，沿导航逐段行走、手动结算击杀。
// --auto 额外让同装等五人队从入口打到结算，走每一种路线组合。
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
const page=process.argv[2]||'index.html';
const js=require('./linear-trail.cjs')(page).match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(js);
const fixture=readFileSync(require('node:path').join(__dirname,'heroic-gear-sim.cjs'),'utf8');
const suit=fixture.slice(fixture.indexOf('  function outfit('),fixture.indexOf('  function fight('));
assert(suit.includes('function outfit('));
function tests(){
  loadGame();socWorld();
  const hero=outfit('T2','mage',0);
  addChar(hero);CH=hero;
  const make=(id,auto=false,aff=['taotie'])=>{
    CH.crewMem={};CH.khCrewGear={};
    return G=newDungeon(charStats(hero),id,991,{auto,ks:{lv:2,aff}});
  };
  const patrol=g=>g.units.filter(e=>e.team===1&&e.alive);
  const step=g=>{tickG(g);g.ev.length=0};
  // 通过实地下一步来验证指路。每步最多走 42 码，导航不能隔着深渊直接指向远端。
  function walk(g){
    const q=g.tw,p=g.player,index=q.next,room=groups[index][0];
    const msg=g.dgId+' '+q.a+'/'+q.b+' → '+room+' 组 '+index;
    for(let n=0;n<900;n++){
      const h=twHeading(g);
      assert(h,msg+' 缺少指路');
      const [dx,dy]=twRadarProject(h.tx,h.ty,h.x,h.y,96,74);
      assert(Math.abs(Math.atan2(dy,dx)-h.angle)<1e-6,msg+' 雷达箭头反向');
      if(Math.hypot(h.x-h.gx,h.y-h.gy)<14){
        assert.equal(q.where,room,msg+' 位置错误');
        assert.equal(g.stage.n,rooms[room].name);
        return
      }
      const probe={x:p.x,y:p.y};
      assert(!twMove(g,probe,h.gx,h.gy,3),msg+' 卡在路点 '+JSON.stringify(h));
      const a=Math.atan2(probe.my*KY,probe.mx);
      assert(Math.abs(angDiff(a,h.angle))<1e-5,msg+' 行走和导航相反');
      const step=Math.min(42,probe.togo);
      p.px=p.x;p.py=p.y;p.x+=probe.mx*step;p.y+=probe.my*step;
      twClamp(g,p);
      assert(twFind(g,...plane(p))>=0,msg+' 越出地形');
      g.t+=.25;dungeonTick(g,TICK);
      assert.equal(q.next,index,msg+' 未开怪意外切换目标');
    }
    assert.fail(msg+' 到不了目标 '+JSON.stringify(twHeading(g)))
  }
  function defeat(g){
    const q=g.tw,index=q.next,s=groups[index],before=g.ks.sup;
    const list=patrol(g).filter(e=>e.twIdx===index);
    if(s[0]===7)assert.deepEqual(list.map(e=>e.mob),DUNGEON[g.dgId].stages[3].mobs.map(m=>m[0]));
    else assert.equal(list.length,s[4].split(' ').length);
    engage(g,list[0],g.tank);
    assert(!twCanSkip(g)&&!twHeading(g));
    assert(patrol(g).every(e=>!!e.combat===(e.twIdx===index)),'误拉旁边的怪');
    const ram=list.find(e=>e.twRam);
    if(ram){
      twRamCrash(g,ram,{ab:{len:495,w:90},ang:PI/2});assert(!q.wall.open);
      twRamCrash(g,ram,{ab:{len:495,w:90},ang:-PI/2});assert(q.wall.open);
    }
    for(const e of list){kill(g,e,g.tank);if(e.alive&&e.m6egg)kill(g,e,g.tank)}
    dungeonTick(g,TICK);
    assert(q.beaten[index]);
    assert.equal(g.ks.sup,Math.min(KS_NEED,before+s[3]));
  }
  function inspect(g){
    const q=g.tw;
    assert.equal(rooms.length,11);assert.equal(new Set(rooms.map(r=>r.name)).size,11);
    assert.deepEqual(rooms.map(r=>r.zone),[2,q.a,6,7,8,q.b,11,12,13,14,15]);
    assert.equal(groups.filter(s=>!s.extra).reduce((acc,s)=>acc+s[3],0),KS_NEED);
    assert.equal(groups.filter(s=>s.extra).reduce((acc,s)=>acc+s[3],0),2000);
    assert.deepEqual(groups.filter(s=>s.extra).map(s=>s[0]),[8,8,9,9],'四组替代怪只能在二王后');
    assert(patrol(g).every(e=>twFind(g,...plane(e))>=0),'出生点越界');
    const p=g.player,probe={px:p.x,py:p.y,x:p.x+2400,y:p.y};
    twClamp(g,probe);
    assert(twFind(g,...plane(probe))>=0&&probe.x<p.x+2300,'位移穿墙');
  }
  function gates(g){
    const q=g.tw,k=g.ks;
    const cleared=room=>q.beaten[groups.findIndex(s=>s[0]===room)];
    const wall=g.dgId==='ruins'&&q.b===9&&!q.beaten[groups.findIndex(s=>s[0]===5&&s.pack===1)];
    const locked=!cleared(3)?3:wall?5:!cleared(7)?7:0;
    const last=locked||(k.sup<KS_NEED?9:10);
    assert.equal(q.front,last,g.dgId+' 实际通行边界不符');
    for(const room of [3,7,10]){
      const i=groups.findIndex(s=>s[0]===room);
      assert(twRequired(i),'首领不可跳过');
      assert.equal(twRoomGoal(g,room),room<=last&&!cleared(room)?i:-1,'不能跨首领选路');
    }
    if(last<10)assert(!twSelectRoom(g,last+1),'不能绕过前置门槛');
    // 独立验证满镇压也不能代替击杀首领或破墙，随后恢复真实进度。
    const earned=k.sup;
    k.sup=KS_NEED;assert.equal(twFrontier(g),locked||10);
    k.sup=earned;
  }
  function taunt(g){
    const t=g.tank,target=patrol(g).find(e=>e.twIdx===0),idle=patrol(g).find(e=>e.twIdx===1);
    Object.assign(t,{x:target.x,y:target.y});
    Object.assign(idle,{x:target.x+16,y:target.y});
    engage(g,target,t);
    const hp=idle.hp;
    for(const [skill,flag] of [['w_bash','t_bashaoe'],['w_taunt','t_throwtaunt'],['pl_taunt','t_masstaunt']]){
      t.flags[flag]=1;assert(tal2Do(g,t,skill,target,1));
      assert(!idle.combat&&idle.hp===hp&&!hasBuff(idle,'taunt'),skill+' 误拉相邻分区');
      assert(hasBuff(target,'taunt'),skill+' 未嘲讽守卫');
      assert.equal(hasBuff(target,'taunt').t,skill==='pl_taunt'?8:5);
    }
  }
  function verifyLink(g,id,a){
    const link=KS_RELAY[id][a-3];
    const live=patrol(g).filter(e=>groups[e.twIdx][0]===6&&groups[e.twIdx].pack===1);
    const guards=id==='ruins'?['zealot','zealot','zealot','acolyte','shard']:KS_FORKS[id][2].guards;
    const expected=guards.slice(id==='ruins'&&link.cut?1:0,id!=='ruins'&&link.cut?-1:undefined);
    assert.deepEqual(live.map(e=>e.mob),expected.map(m=>m===link.mob&&link.swap||m),id+' 联动守卫名单');
    for(const e of live){
      if(e.mob==='tg_feiyi')assert(e.m6fl,'援军翻鳞未初始化');
      if(e.mob!==link.mob)continue;
      if(link.burst)assert(MOB[e.mob].burst&&!e.def.burst);
      if(link.stop){
        const match=s=>s.k===link.stop||s.eff===link.stop;
        assert(MOB[e.mob].abil.some(match)&&!e.abil.some(s=>match(s.a)));
      }
      assert(!e.def.noauto||e.abil.length,'联动清空了怪物的全部攻击')
    }
  }
  function backfill(id,a,b){
    // 跳掉前两区共25%，侧翼只有20%，需自行找回一组并能重新从远端走到尾王。
    const g=make(id),q=g.tw;
    assert(twChoose(g,a,b));
    while(groups[q.next][0]<2)assert(twSkip(g));
    let extras=0,back=0;
    for(let n=0;n<=groups.length&&g.state==='play';n++){
      const s=groups[q.next];
      if(s.extra)extras++;
      if(s[0]<2){
        assert.equal(extras,4);
        assert.equal(g.ks.sup,9500);
        assert(q.skipped[q.next]);
        back++
      }
      walk(g);defeat(g)
    }
    assert.equal(back,1);
    assert.equal(g.result,'win');
    assert.equal(g.ks.sup,KS_NEED)
  }
  function directBoss(id){
    // 一王房内远点二王，切换回沿路小怪后再次选择二王。离开一王房不能误卸预载的二王。
    const g=make(id),q=g.tw,boss=DUNGEON[id].stages[3].boss;
    assert(twChoose(g,4,10)&&twSelectRoom(g,3));walk(g);defeat(g);
    assert.equal(g.ks.sup,0);assert.equal(q.where,3);assert.equal(q.front,7);
    assert(twSelectRoom(g,7));assert.equal(g.boss?.mob,boss);
    assert(twSelectRoom(g,4));assert(!g.boss&&!g.twins&&!g.tw.arena,'改选小怪时应卸载二王');
    assert(twSelectRoom(g,7));
    const ready=g.boss;
    walk(g);
    assert(ready&&g.boss===ready&&g.stage.boss===boss,id+' 跨区误卸首领');
    if(boss==='qinpi')assert.equal(g.twins?.length,2,'双禽同命丢失');
    defeat(g);
    assert.equal(g.ks.sup,0);assert.equal(q.front,9);assert(!twSelectRoom(g,10));
  }
  function simulated(id,a,b){
    const g=make(id,true,[KS_WEEK[(a*2+b)%KS_WEEK.length]]);
    for(const u of g.party)if(u.kind==='bot'){
      const profile=khBotProfile(CH,u.soc,u.name,u.cls,u.race,LV_CAP);
      const kit={eq:outfit('T2',u.cls,u.tree|0).eq,lv:LV_CAP,log:[],seen:[]};
      if(profile.key)CH.khCrewGear[profile.key]=kit;else profile.p.kit=kit;
      khGuildBind(u,true);
      const m=crewMem(u.name).ksm={};
      for(const aff of Object.keys(KS_AFF))m[id+'_'+aff]=KH_MASTERY_CAP;
      u.ksName=null;
    }
    assert(twChoose(g,a,b));
    for(let n=0;n<60000&&!g.result;n++){step(g);if(g.state==='wipe')retryStage(g)}
    const msg=id+' '+a+'→'+b;
    assert.equal(g.result,'win',msg);
    assert.equal(g.ks.sup,10000,msg+' 误拉或漏怪');
    assert(g.tw.a===a&&g.tw.b===b&&groups.every((s,i)=>s.extra||g.tw.beaten[i]),msg);
    assert.equal(g.ks.res.inTime,g.ks.res.time<=g.ks.limit);
    console.log(msg,g.ks.aff.join(','),Math.round(g.ks.res.time)+'/'+g.ks.limit+'s');
  }
  let cases=0;
  for(const id of KS_DG){
    if(only&&id!==only)continue;
    const normal=DUNGEON[id],dg=ksDungeonDef(id);
    assert(!normal.star&&!normal.stages.some(s=>s.fork));
    assert(dg.trail&&dg.stages.length===1);
    taunt(make(id));
    directBoss(id);
    for(const a of [3,4,5])for(const b of [9,10]){
      const g=make(id),q=g.tw,k=g.ks;
      assert(twChoose(g,a,b));inspect(g);
      gates(g);
      // 广场两队都能跳，进支路后折返补一队，另一队用后半程侧翼替代。
      assert(twSkip(g)&&twSkip(g));assert.equal(k.sup,0);assert(q.skipped[0]&&q.skipped[1]);
      walk(g);assert(k.go&&twLocked(g,'a'));assert(!twChoose(g,a===5?4:5,b));
      defeat(g);
      const score=k.sup;
      assert(twSelectRoom(g,0));walk(g);assert.equal(k.sup,score);assert.equal(q.next,0);
      defeat(g);assert.equal(k.sup,score+500);
      let extra=0,verified=false;
      for(let n=0;n<=groups.length&&g.state==='play';n++){
        const i=q.next,s=groups[i],r=s[0];
        gates(g);
        if(twRequired(i))assert(!twSkip(g),'不能跳过首领或破墙守卫');
        if(s.extra)extra++;
        walk(g);inspect(g);
        if(r===6&&!verified){
          verifyLink(g,id,a);
          const before=k.sup,dead=JSON.stringify(k.dead),start=k.t0;
          engage(g,patrol(g).find(e=>e.twIdx===i),g.tank);
          for(const p of g.party)kill(g,p,g.boss);
          assert.equal(g.state,'wipe');retryStage(g);
          assert.equal(q.where,6);assert.equal(q.next,i);assert.equal(k.sup,before);
          assert.equal(k.t0,start);assert.equal(k.deaths,5);assert.equal(JSON.stringify(k.dead),dead);
          assert(twLocked(g,'a')&&twLocked(g,'b'));verifyLink(g,id,a);walk(g);
          verified=true
        }
        defeat(g);
      }
      assert.equal(g.result,'win');assert.equal(k.res.sup,KS_NEED);assert(verified);
      assert.equal(extra,1,'侧翼组替代广场');assert(!q.beaten[1]&&q.skipped[1]);
      backfill(id,a,b);
      if(run)simulated(id,a,b);
      cases++;
    }
  }
  assert(cases>0);
  console.log('通过 · 秘境三王门禁、跨区联动、群嘲隔离、双向指路、团灭、折返与侧翼补怪',cases,'组');
}
const disk=new Map(),math=Object.create(Math);
let seed=4091;
math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const env={run:process.argv[3]==='--auto',only:process.argv[4],assert,console,Math:math,
  localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)},
  performance:{now:()=>0},window:{addEventListener(){}},setInterval(){},
  document:{hidden:true,querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}};
new Script(js.replace('/* party05-end */',()=>'(()=>{'+suit+'('+tests.toString()+')()})()'),{filename:page}).runInNewContext(env,{timeout:env.run?1200000:300000});
