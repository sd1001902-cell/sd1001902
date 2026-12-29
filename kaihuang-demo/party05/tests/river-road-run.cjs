'use strict';
// node tests/river-road-run.cjs index.html seal [报告.json] [职业] [dry|retry]
// retry 在主线机关首战触发一次倒地，验证复活、返场、取证后仍能正常过桥。
// 独立内存角色从一级出村，使用正式战斗时钟、寻路、交互、装备掉落和角色经验。
const sandbox=require('./world-sandbox.cjs'),fs=require('node:fs');
const [, ,file,fac='seal',out,cls=fac==='seal'?'warrior':'hunter',mode]=process.argv;
async function run({fac,cls,dry,retry,report}){
  let fallAt=null,rejoined=false;
  let frame=0,downs=0,free=0,first=null,seenCaptain=false;
  const clock=()=>Math.round(frame*TICK),seal=fac==='seal',tree=cls==='warrior'?1:0;
  Date.now=()=>1798500000000+Math.round(frame*TICK*1000);Math.random=MRND=mkRng(5019);
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  localStorage.setItem('kh_party05_tut_field','1');
  const ch=newChar(fac,FAC[fac].races[0],cls,'渡口试行');
  assert.equal(ch.lv,1);assert(addChar(ch));South.enter(seal?'pine':'peach');khSetMode(2);
  const log=(...args)=>console.log(clock(),ch.lv,ch.kills,...args);
  const tried=new Map(),answers=['立起缠绳的支柱','压下木杆','打开支渠','翻开湿草','拨开落花','先减速再拉开','留出冲锋距离',
    '先淬毒再撕裂',seal?'西 · 盗墓坑':'东 · 晶簇地','继续主线','帮忙复航',seal?'举灯走滩头':'熄灯走浅水','两长一短','停在下刻痕','向左搓麻','沿钩背带动'];
  popup=(title,body,buttons)=>{
    const opts=buttons.map(b=>b.t);
    const code=String(body).replace(/<[^>]+>/g,'').match(/灯纹\s*([麦舟日月 ›]+)\s*已对\s*(\d+)/);
    const idx=tried.get(title+opts)||0;
    const known=buttons.find(b=>answers.includes(b.t));
    let btn=known||buttons[idx%buttons.length];
    if(code)btn=buttons.find(b=>b.t===code[1].replace(/[^麦舟日月]/g,'')[+code[2]])||btn;
    tried.set(title+opts,idx+1);btn.fn()
  };
  function improve(){
    let changed=0;
    for(const j of botTrees(cls,tree))for(const t of TREE[cls][j].t)for(let i=0;i<t.max;i++){
      if(!talAdd(ch,t.id))break;
      changed++
    }
    if(ch.lv>=6&&!khSpec(ch))khMainSet(ch,tree);
    changed+=equipBest(ch);
    if(ch.bag.length>10)sellJunk(ch);
    if(changed){eachSkillBar(ch,lvLearn);G.pine.fight.stats()}
  }
  const plan=[[7,'tools'],[8,'millHunt'],[9,'teeth'],[10,'boatBed'],[12,'fishLamp'],[12,'tithe'],[13,'pitHunt'],
    [15,'starShell'],[15,'shards'],[18,'archHunt'],[21,'northRun'],[21,'fordHunt'],[21,'other'],[21,'penitent'],[21,'bones'],[21,'lastWater']];
  const planned=new Set(),targets=new Set(),visited=new Set(),milestones=[],falls=[];
  let last='',prev=1,lastAction=-10,progress=0,kills=0,lastLevel=0,atLetter=0;
  for(;frame<3*3600/TICK;frame++){
    const d=G.pine,s=d.state.story;
    if(frame%12===0){
      if(prev!==ch.lv){
        milestones.push({level:ch.lv,seconds:clock(),kills:ch.kills});prev=ch.lv;log('升级',ch.xp)
      }
      const alive=G.player.alive,battle=d.fight.battle();
      if(!battle&&frame%96===0&&alive)improve();
      if(s.i===21&&!atLetter){atLetter=clock();log('收到家书',JSON.stringify(s.book8))}
      if(s.steps.firstSail===2&&ch.lv>=10)break;
      if(!s.track&&d.zone==='waste'&&!d.trip&&!battle&&alive){
        const rows=d.story.log();
        const next=plan.find(([at,id])=>s.i>=at&&!planned.has(id)&&!(dry&&['fishLamp','starShell'].includes(id))&&rows.some(q=>q.id===id&&!q.done));
        if(next){planned.add(next[1]);assert(d.story.track(next[1]),next[1])}
      }
      const q=d.story.info(),key=[d.zone,s.i,s.part,s.track,q.title,q.label,q.desc].join('/');
      if(key!==last){last=key;log(key);if(d.trip)d.stop();if(!q.practice)progress=clock()}
      if(kills!==ch.kills||lastLevel!==ch.lv){kills=ch.kills;lastLevel=ch.lv;progress=clock()}
      if(d.zone==='hollow'&&d.fight.info().battle)for(const u of G.units)if(u.pineActor?.event&&u.combat)targets.add(u.pineActor.event);
      if(!seenCaptain&&G.units.some(u=>u.alive&&u.name==='截船人 · 沉钩'))seenCaptain=true;
      if(q.practice&&battle&&!s.track)free++;
      if(!first&&s.steps.firstSail===2)first={time:clock(),level:ch.lv,xp:ch.xp,kills:ch.kills};
      const target=d.zone===q.zone&&q.at?dFocus(d.zone,q.at):null,gap=target?dDist(d.p,target):1e5;
      if(target){assert(DT.free(q.zone,target.x,target.y),key);visited.add(q.title)}
      const nearby=q.id==='teeth'&&!q.label&&gap<65;if(nearby&&d.trip)d.stop();
      const what=q.action||(q.gate8?'gate8':['east','west'].includes(q.id)?'main':['fishLamp','starShell'].includes(q.id)&&!q.label?'descend':q.id);
      const action=d.controls().find(a=>a.id===what);
      if(action&&clock()-lastAction>=1&&alive){
        lastAction=clock();action.act();for(let i=0;i<8;i++)await Promise.resolve()
      }else if(!nearby&&!d.trip&&alive&&q.at&&gap>4&&(!battle||q.label||q.gate8)){
        d.track()
      }
      if(retry&&s.i===12&&!rejoined){
        const boss=G.units.find(u=>u.alive&&u.pineActor?.story&&u.mob===(seal?'hook':'shardmom'));
        if(alive&&boss?.combat){
          if(fallAt===null){
            log('首战倒地',boss.name);G.player.hp=0;kill(G,G.player,boss);fallAt=clock();
          }else if(downs&&clock()>fallAt+6){
            rejoined=true;log('复活后重新接战',boss.name,Math.round(dDist(d.p,boss.pineActor)))
          }
        }
      }
      if(clock()-progress>165)throw Error('无进展 '+key+' '+JSON.stringify([d.p.x,d.p.y,target,gap,d.controls().map(a=>a.id),!!d.trip,!!battle,SCREEN]));
      if(!G.auto)khSetMode(2)
    }
    const g=G;NOW+=TICK;tickG(g);
    for(const e of g.ev)if(e.k==='die'&&e.u===g.player.id){
      downs++;falls.push({seconds:clock(),level:ch.lv,goal:last});log('倒地',last)
    }
    metaEvents();drainEvents(g);g.ev.length=0;
    if(!(g.tick%6))slowTick();
    if(g.pine?.pendingExit)PineField.finishRoute(g.pine);
    if(frame%120===0){for(let j=0;j<6;j++)await Promise.resolve();assert(!KH_FAULT.open)}
  }
  South.sync();const s=ch.southV1.story,h=ch.southV1.hollow;
  if(retry)assert(fallAt!==null&&rejoined&&downs>0,'未能完成复活返场');
  assert.equal(s.i,21);assert(ch.lv>=10);assert.equal(s.book8.main,12728);
  assert.equal(s.branch,seal?'pit':'crystal');assert.equal(s.beacon,seal?1:2);
  assert.equal(s.steps.rope,4);assert.equal(s.steps.pillar,4);assert.equal(s.steps.northBoat,4);
  assert.equal(s.steps.beacon,2);assert.equal(s.steps.firstSail,2);assert(!s.convoy);assert(seenCaptain);
  if(!dry){
    assert(h.boat&&h.basket&&h.mirror&&h.boss&&h.chart&&h.gift&&h.hunts===3);
    assert.equal(s.steps.fishLamp,1);assert.equal(s.steps.starShell,1);
    assert.equal(targets.size,3)
  }else assert(!h?.seen);
  const result={cls,fac,dry,retry,rejoined,seconds:clock(),level:ch.lv,kills:ch.kills,downs,falls,atLetter,freeFrames:free,first,
    book:s.book8,steps:s.steps,visited:visited.size,targets:[...targets],milestones};
  // 原班人马继续走到出口。使用本章真实的过桥按钮，确认没有因为支线而锁住下一章。
  const d=G.pine;assert.equal(d.zone,'waste');assert(d.story.track('main'));
  const end=DT.maps.waste.points.toMarsh;
  for(let j=0;j<180/TICK&&(!G.player.alive||dDist(d.p,end)>8||d.fight.battle());j++){
    if(!d.trip&&!d.fight.battle()&&G.player.alive)d.track();
    const g=G;NOW+=TICK;tickG(g);metaEvents();drainEvents(g);g.ev.length=0;
    if(!(g.tick%6))slowTick()
  }
  const cross=d.controls().find(a=>a.id==='toMarsh');assert(cross,'没有过北桥入口');
  const before=[ch.id,ch.xp,ch.gold,ch.lv];cross.act();
  for(let j=0;j<32;j++)await Promise.resolve();
  assert.equal(G.ql?.id,'bridge');assert.equal(QL.state.main,0);
  assert.deepEqual([CH.id,CH.xp,CH.gold,CH.lv],before);
  result.next=G.ql.id;
  log('通关',JSON.stringify(result));report(result)
}
sandbox(run,{fac,cls,dry:mode==='dry',retry:mode==='retry',report:x=>{if(out)fs.writeFileSync(out,JSON.stringify(x))}},file)
  .catch(e=>{console.error(e.stack);process.exitCode=1});
