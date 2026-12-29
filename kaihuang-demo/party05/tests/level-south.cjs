'use strict';
// node tests/level-south.cjs index.html hunter 结果.json 5019
// 真实任务入口、正式路线和战斗时钟，屏蔽动画帧渲染、网络与写盘。模拟选择对话和点击追踪。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'world-journey.cjs'),'utf8');
const start=source.indexOf('async function run(){');
const [file,cls='hunter',out,seedStr='5019',fac='seal']=process.argv.slice(2);
const {src,env}=new Function('require','__dirname','process',source.slice(0,start)+'\nreturn {src,env}')(require,__dirname,{argv:[process.execPath,__filename,file]});
const seed=+seedStr,tree=cls==='warrior'?1:0;
async function test({cls,tree,seed,fac}){
  let frame=0,clock=()=>Math.round(frame*TICK);
  Date.now=()=>1798500000000+Math.round(frame*TICK*1000);Math.random=MRND=mkRng(seed);
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  localStorage.setItem('kh_party05_tut_field','1');
  const ch=newChar(fac,FAC[fac].races[0],cls,'初行');
  assert.equal(ch.lv,1);assert(addChar(ch));
  const home=fac==='seal'?'pine':'peach';
  South.enter(home);khSetMode(2);
  const log=(...args)=>console.log(clock(),ch.lv,ch.kills,...args);
  let last='',changed=0,prev=1,downs=0,choices=0,progress=0,currentKills=0,interactions=0;
  let lastAction=-10;
  const milestones=[],tried=new Map();
  popup=(title,body,buttons)=>{
    const opts=buttons.map(b=>b.t);
    const code=String(body).replace(/<[^>]+>/g,'').match(/灯纹\s*([麦舟日月 ›]+)\s*已对\s*(\d+)/);
    const known=buttons.find(b=>['立起缠绳的支柱','压下木杆','打开支渠','翻开湿草','拨开落花','先减速再拉开','留出冲锋距离','先淬毒再撕裂','西 · 盗墓坑','继续主线'].includes(b.t));
    let btn=known||buttons[(tried.get(title+opts)||0)%buttons.length];
    if(code)btn=buttons.find(b=>b.t===code[1].replace(/[^麦舟日月]/g,'')[+code[2]])||btn;
    tried.set(title+opts,(tried.get(title+opts)||0)+1);
    choices++;btn.fn()
  };
  const improve=()=>{
    let alter=0;
    for(const j of botTrees(cls,tree))for(const t of TREE[cls][j].t)for(let i=0;i<t.max;i++){
      if(!talAdd(ch,t.id))break;
      alter++;
    }
    if(ch.lv>=6&&!khSpec(ch))khMainSet(ch,tree);
    alter+=equipBest(ch);
    if(ch.bag.length>10)sellJunk(ch);
    if(alter){eachSkillBar(ch,lvLearn);G.pine.fight.stats()}
  };
  const plan=[[7,'tools'],[8,'millHunt'],[9,'teeth'],[10,'boatBed'],[12,'tithe'],[13,'pitHunt'],[15,'shards'],[18,'archHunt'],[21,'fordHunt']];
  const planned=new Set();
  for(;frame<4*3600/TICK&&ch.lv<10;frame++){
    let d=G.pine,s=d.state.story;
    if(frame%15===0){
      if(prev!==ch.lv){
        milestones.push({lv:ch.lv,seconds:clock(),kills:ch.kills});prev=ch.lv;log('升级',ch.xp,JSON.stringify(s.book8))
      }
      if(!d.fight.info().battle&&frame%90===0&&G.player.alive)improve();
      if(!s.track&&d.zone==='waste'&&!d.trip&&!d.fight.battle()){
        const side=plan.find(([at,id])=>s.i>=at&&!planned.has(id)&&d.story.log().some(q=>q.id===id&&!q.done));
        if(side){planned.add(side[1]);d.story.track(side[1])}
      }
      const q=d.story.info(),key=[d.zone,s.i,s.part,s.track,q.title,q.label,q.desc].join('/');
      if(key!==last){last=key;log(key);changed=clock();if(d.trip)d.stop()}
      if(ch.kills!==currentKills){currentKills=ch.kills;progress=clock()}
      const target=d.zone===q.zone?dFocus(d.zone,q.at):null;
      const gap=target?dDist(d.p,target):1e5;
      const nearby=q.id==='teeth'&&!q.label&&gap<65;if(nearby&&d.trip)d.stop();
      const action=d.controls().find(a=>a.id===(q.gate8?'gate8':['east','west'].includes(q.id)?'main':q.id));
      if(action&&clock()-lastAction>=1&&G.player.alive){
        lastAction=clock();interactions++;action.act()
      }else if(!nearby&&!d.trip&&G.player.alive&&q.at&&gap>5&&(!d.fight.battle()||q.label||q.gate8)){
        d.track()
      }
      if(clock()-changed>130&&!q.practice||clock()-Math.max(progress,changed)>155){
        throw Error('卡住 '+key+' '+JSON.stringify([d.p.x,d.p.y,target?.x,target?.y,gap,ch.kills,s.track,d.trip?.zone,!!d.fight.battle(),G.auto,SCREEN]))
      }
      if(!G.auto)khSetMode(2)
    }
    const g=G;NOW+=TICK;tickG(g);
    for(const e of g.ev)if(e.k==='die'&&e.u===g.player.id)downs++;
    metaEvents();drainEvents(g);g.ev.length=0;
    if(!(g.tick%6))slowTick();
    if(g.pine?.pendingExit)PineField.finishRoute(g.pine);
    if(frame%120===0){for(let j=0;j<6;j++)await Promise.resolve();assert(!KH_FAULT.open)}
  }
  assert.equal(ch.lv,10);
  South.sync();const book=ch.southV1.story.book8;
  const row={from:1,to:10,seconds:clock(),kills:ch.kills,deaths:downs,choices,interactions,main:ch.southV1.story.i,book,milestones};
  console.log(JSON.stringify(row));
  return JSON.stringify({cls,tree,seed,fac,ch,segments:[row]});
}
env.Math=Object.create(Math);env.Date=class extends Date{};
const box={};
vm.compileFunction(src.replace('/* party05-end */',()=>';box.test='+test.toString()+';'),[...Object.keys(env),'box'])(...Object.values(env),box);
box.test({cls,tree,seed,fac}).then(s=>{if(out)fs.writeFileSync(out,s)}).catch(e=>{console.error(e.stack);process.exitCode=1});
