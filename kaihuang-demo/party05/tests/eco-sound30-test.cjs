'use strict';
// 只在回归中指定声卡时刻，检验混音边界。实际挂机录听使用正常浏览器和真实时钟。
const sandbox=require('./world-sandbox.cjs');
sandbox(async function(){
  boot();
  const ch=newChar('seal','human','hunter','听澜');
  assert(addChar(ch));
  G={kind:'field',zone:{id:'marsh'},ql:{sub:false},auto:true,manual:false,
    player:{alive:true,moving:false,combat:false}};
  const bus=()=>({
    connect(){},gain:{value:0,calls:[],setTargetAtTime(value,time,fade){
      this.value=value;this.calls.push([value,time,fade])
    }}
  });
  AC={state:'running',currentTime:0,createGain:bus};
  SND_ON=true;SAVE.set.snd=1;PAUSED=false;
  khInitMix();
  const settings=JSON.stringify(SAVE.set),s=KHS;
  const wind=KH_BEDS.marsh[2];
  const init=()=>{
    s.ambKey=s.key=s.desired='marsh';
    // 现场曲目已加载，播音版别和试听状态与当前选择同步。
    s.revised=khRevised(s.key);s.preview=!!s.demo;s.sprite={};
    s.voice={id:'marsh',revised:s.revised,preview:s.preview,parts:[{g:bus(),amp:1}]};
    s.bed={g:bus()};
    return [s.voice.parts[0].g.gain,s.bed.g.gain]
  };
  const tick=t=>{AC.currentTime=t;khSoundTick(.2)};
  const [m,w]=init(),mix=()=>[s.music,s.wind,s.fx,s.cue].map(n=>n.gain.value);
  tick(0);const normal=mix();
  tick(89.999);assert.equal(m.calls.length+w.calls.length,0);
  tick(90);
  assert.deepEqual(m.calls,[[.63,90,8]]);
  assert.deepEqual(w.calls,[[wind*.5,90,8]]);
  assert.deepEqual(mix(),normal);
  G.player.combat=true;tick(107);
  assert.equal(s.music.gain.value,normal[0]*.74);
  G.player.combat=false;tick(112);
  khDuck(.7);assert.equal(s.music.gain.value,normal[0]*.44);
  tick(113);assert.deepEqual(mix(),normal);
  for(let i=114;i<=1800;i++)tick(i);
  assert.equal(m.calls.length+w.calls.length,2,'稳定时不重复安排淡变');
  assert.equal(JSON.stringify(SAVE.set),settings);
  G.manual=true;tick(1801);
  assert.deepEqual(m.calls.at(-1),[1,1801,1.2]);
  assert.deepEqual(w.calls.at(-1),[wind,1801,1.2]);
  G.manual=false;tick(1802);tick(1891);assert.equal(m.value,1);
  tick(1892);assert.equal(m.value,.63);
  G.auto=false;tick(1893);assert.equal(m.value,1);assert.equal(w.value,wind);
  console.log('通过 · 开头保留原声，长驻渐轻，战斗、预警、手动接管和退出全自动独立');

  G.auto=true;
  const [music,air]=init();
  tick(1900);tick(1991);assert.equal(music.value,.63);
  G.ql.sub=true;tick(1992);tick(2100);
  assert.equal(music.value,1);assert.equal(air.value,wind);
  G.ql.sub=false;tick(2101);tick(2192);
  assert.equal(music.value,.63);
  // 试听同曲时播放器可以复用原声源，不能沿用挂机衰减。
  s.demo='marsh';s.preview=true;s.voice.preview=true;s.ambKey='';s.bed=null;tick(2193);tick(2400);
  assert.deepEqual(music.calls.at(-1),[1,2193,.2]);
  assert.equal(s.wind.gain.value,0);
  s.demo='';const [back,bed]=init();tick(2401);
  assert.equal(back.calls.length+bed.calls.length,0);
  s.ambKey=s.key=s.desired=G.zone.id='wastes';s.revised=khRevised(s.key);delete G.ql;
  tick(2600);
  assert.equal(back.calls.length+bed.calls.length,0);
  assert.deepEqual(mix(),normal);
  console.log('通过 · 水下、试听、换场与新声源均不继承上次的衰减');

  G.ql={sub:false};G.zone.id='marsh';
  const [tune,breeze]=init();tick(2700);tick(2790);
  SAVE.set.music=0;SAVE.set.wind=0;khUpdateGain();
  assert.deepEqual(mix(),[0,0,normal[2],normal[3]]);
  SND_ON=false;khUpdateGain();tick(2900);
  assert.deepEqual(mix(),[0,0,0,0]);
  assert.equal(tune.calls.length+breeze.calls.length,2);
  console.log('通过 · 音量归零和总静音不被淡变绕过');
}).catch(e=>{console.error(e.stack);process.exitCode=1});
