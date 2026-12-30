'use strict';
// 复用正式事件分流、混音限额及内存角色，只记录最后送入合成器的参数。
const sandbox=require('./world-sandbox.cjs');
sandbox(async function(){
  boot();
  const ch=newChar('seal','human','hunter','听雨');
  assert(addChar(ch));
  G=newField(charStats(ch),ch.fac,5081,{zone:'wastes'});
  G.bar=ch.bar;SCREEN='play';PAUSED=false;hudLayout();
  const p=G.player,mob=mkMob(G,'wolf',2,p.x+45,p.y);
  assert(mob.kind==='mob'&&!mob.elite&&!mob.sumBy);
  const log=[];
  AC={currentTime:0,state:'running',createGain(){return {gain:{setTargetAtTime(){}},connect(){}}}};
  SND_ON=true;SAVE.set.fx=84;
  khInitMix();
  tone=(...args)=>log.push([KHS.route||KHS.fx,...args]);
  noise=()=>{};
  function fall(t,u=mob){
    AC.currentTime=t;
    G.ev.length=0;G.ev.push({k:'die',u:u.id});
    const before=log.length;
    drainEvents(G);G.ev.length=0;
    return log.slice(before)
  }
  const normal=[KHS.fx,300,90,.5,'sawtooth',.1*.45];
  const quiet=[KHS.fx,245,95,.22,'triangle',.065*.45];
  const friend=[KHS.fx,300,90,.5,'sawtooth',.1];
  assert.deepEqual(fall(0),[normal]);
  let cost=KHS.cost;
  for(let i=1;i<=54;i++)assert.equal(fall(i*.01).length,0);
  assert.equal(KHS.cost,cost,'合并音不能挤掉别的音效');
  assert.deepEqual(fall(.55),[quiet]);
  assert.deepEqual(fall(.55,p),[friend]);
  assert.deepEqual(fall(.70),[]);
  sfx('warn');
  assert.equal(log.at(-1)[0],KHS.cue);assert.equal(log.at(-1)[1],520);
  assert(KHS.duck>AC.currentTime);
  assert.deepEqual(fall(1.3),[quiet]);
  assert.deepEqual(fall(4.6),[normal]);
  const other={...mob,id:9957};
  G.byId[other.id]=other;
  other.elite=1;assert.deepEqual(fall(4.61,other),[normal]);
  other.elite=0;other.sumBy=1;assert.deepEqual(fall(4.72,other),[normal]);
  other.sumBy=0;other.def={...mob.def,art:['shard']};
  assert.equal(fall(4.8,other)[0][1],1500);
  other.def=mob.def;other.kind='boss';
  assert.equal(fall(4.91,other)[0][1],110);
  other.kind='mob';other.team=0;other.cls=p.cls;other.fac=p.fac;
  assert.deepEqual(fall(5,other),[friend]);
  other.team=1;
  G.kind='arena';assert.deepEqual(fall(5.1,other),[normal]);G.kind='field';
  assert.deepEqual(fall(5.2),[quiet]);
  AC.state='suspended';assert.deepEqual(fall(10),[]);AC.state='running';
  SND_ON=false;assert.deepEqual(fall(10),[]);SND_ON=true;
  SAVE.set.fx=0;assert.deepEqual(fall(10),[]);SAVE.set.fx=84;
  assert.deepEqual(fall(10),[normal]);
  assert.deepEqual(fall(.1),[normal],'新声音设备从低时刻开始不应永久静音');
  console.log('PASS 野外小怪群击合声、连杀减弱、恢复与静音，精英、召唤物、冰碎片、首领、角色、队友、其他模式和预警分流');
}).catch(e=>{console.error(e.stack);process.exitCode=1});
