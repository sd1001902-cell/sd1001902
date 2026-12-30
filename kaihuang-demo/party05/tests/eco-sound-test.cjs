'use strict';
// node tests/eco-sound-test.cjs index.html。运行 05 整包和混音台，只有声卡、弹窗与存储设备是替身。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const file=process.argv[2]||'index.html';
const js=fs.readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(js,'未找到 05 程序');
const disk=new Map(),nodes={};
const env={
  assert,console,nodes,Buffer,window:{addEventListener(){}},performance:{now:()=>0},setInterval(){},setTimeout(){},
  document:{hidden:false,head:{insertAdjacentHTML(){}},querySelector:s=>nodes[s]??={},querySelectorAll:()=>[]},
  localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)}
};
function run(){
  const sound=khEco.get('sound');
  assert.equal(typeof sound?.play,'function','音效模块未注册');
  const keys=['gather','skin','fish','loot','rare','bid','buy','sold','return'];
  const plays=[],buffers=[];
  function card(){
    return {
      state:'running',currentTime:0,destination:{},
      createGain(){return {connect(){},gain:{value:0,setTargetAtTime(v){this.value=v}}}},
      createBuffer(ch,n,sr){
        assert.equal(ch,1);
        const samples=new Float32Array(n);
        const b={length:n,sampleRate:sr,duration:n/sr,getChannelData:()=>samples};
        buffers.push(b);return b
      },
      createBufferSource(){
        return {playbackRate:{value:1},connect(bus){this.bus=bus},disconnect(){this.off=true},
          start(){assert.ok(this.buffer);plays.push(this)}}
      }
    }
  }
  loadGame();
  assert.ok(addChar(newChar('seal','human','mage','听泉')));
  const play=key=>sound.play(key);
  play('loot');assert.equal(AC,null);
  AC=card();khInitMix();
  for(const bad of [null,{},'','__proto__','constructor','toString','sell','mine1'])play(bad);
  SND_ON=false;play('loot');SND_ON=true;
  // 乐谱试听会临时把 SND_ON 打开，但不能绕过玩家已关闭的总开关。
  SAVE.set.snd=0;play('sold');SAVE.set.snd=1;
  document.hidden=true;play('sold');document.hidden=false;
  for(const state of ['suspended','interrupted','closed']){AC.state=state;play('loot')}
  AC.state='running';
  SAVE.set.fx=0;khUpdateGain();play('rare');
  assert.equal(plays.length,0);assert.equal(buffers.length,0);assert.equal(KHS.cost,0);
  console.log('通过 · 未解锁、静音、隐藏、挂起和非法键无分配');

  SAVE.set.fx=84;khUpdateGain();
  const snapshot=JSON.stringify(SAVE),origRandom=Math.random;
  const distinct=new Set();
  Math.random=()=>{throw Error('不得推进全局随机数')};
  KHS.route=KHS.cue;
  for(const key of keys){
    AC.currentTime+=1;
    const count=plays.length;
    play(key);assert.equal(plays.length,count+1,key);
    const src=plays.at(-1);
    assert.equal(src.bus,KHS.fx);assert.ok(!src.loop);
    assert.equal(KHS.route,KHS.cue);assert.equal(KHS.duck,0);
    const b=src.buffer,x=b.getChannelData(0);
    assert.ok(b.duration>=.07&&b.duration<=.45,key);
    assert.ok(Math.abs(x[0])<.00001&&Math.abs(x.at(-1))<.00001,key);
    let peak=0,energy=0;
    for(const y of x){peak=Math.max(peak,Math.abs(y));energy+=y*y}
    assert.ok(peak<=.32&&Math.sqrt(energy/x.length)>.007,key+' 峰值或能量异常');
    distinct.add(Buffer.from(x.buffer).toString('base64'));
    for(let i=0;i<100;i++)play(key);
    assert.equal(plays.length,count+1);assert.equal(KHS.cost,1);
    src.onended();assert.ok(src.off);
    AC.currentTime+=1;play(key);
    assert.equal(plays.at(-1).buffer,b);
    assert.equal(plays.length,count+2);
  }
  KHS.route=null;Math.random=origRandom;
  assert.equal(distinct.size,9);assert.equal(buffers.length,9);
  assert.equal(JSON.stringify(SAVE),snapshot);
  console.log('通过 · 九种独立波形、轻量缓存、尾部归零、重复节流和声源释放');

  // 实际面板事件，检查与配乐、环境、战斗预警的音量独立。
  popup=()=>{};khMixPanel();
  const other=()=>[KHS.music,KHS.wind,KHS.cue].map(g=>g.gain.value);
  const initial=other();
  function slide(n){nodes['#mix-fx'].value=String(n);nodes['#mix-fx'].oninput()}
  slide(50);assert.equal(KHS.fx.gain.value,.32);assert.deepEqual(other(),initial);
  slide(0);AC.currentTime+=1;
  let before=plays.length;play('bid');assert.equal(plays.length,before);
  slide(100);play('bid');assert.equal(plays.length,before+1);
  assert.equal(plays.at(-1).bus.gain.value,.64);
  nodes['#master5'].onclick();assert.equal(KHS.fx.gain.value,0);
  AC.currentTime+=1;play('buy');assert.equal(plays.length,before+1);
  nodes['#master5'].onclick();play('buy');assert.equal(plays.length,before+2);
  SAVE.set.low=1;AC.currentTime+=1;
  for(let i=0;i<4;i++)assert.ok(khFxAllowed());
  before=plays.length;play('sold');assert.equal(plays.length,before);
  AC.currentTime+=.11;play('sold');assert.equal(plays.length,before+1);
  console.log('通过 · 总开关、战斗与操作滑杆、低画质共用音效限额');

  // 成功返回后由消费方调用。保存失败只回滚，不应播放或补播。
  function collect(){
    const ok=khEco.tx(CH,d=>khEco.change(d,'mine1',1));
    if(ok)khEco.get('sound')?.play?.('gather');
    return ok
  }
  AC.currentTime+=1;before=plays.length;
  const save=saveGame;saveGame=()=>false;
  assert.equal(collect(),false);assert.equal(plays.length,before);
  assert.equal(khEco.read(CH).mats.mine1,undefined);
  saveGame=save;
  assert.ok(collect());assert.equal(plays.length,before+1);assert.equal(khEco.read(CH).mats.mine1,1);
  AC=card();khInitMix();before=plays.length;
  const allocate=AC.createBuffer;AC.createBuffer=()=>{throw Error('设备繁忙')};
  assert.ok(collect());assert.equal(khEco.read(CH).mats.mine1,2);assert.equal(plays.length,before);
  AC.createBuffer=allocate;play('gather');assert.equal(plays.length,before+1);
  assert.notEqual(plays.at(-1).buffer,plays.at(-2).buffer);
  // 切换设备后沿用游戏混音预算，下一窗口再测 start 失败与当拍重试。
  AC.currentTime=KHS.lim+.1;
  const source=AC.createBufferSource;
  let failed;
  AC.createBufferSource=()=>{
    failed=source();failed.start=()=>{throw Error('输出被中断')};return failed
  };
  play('fish');assert.ok(failed.off);
  AC.createBufferSource=source;play('fish');assert.equal(plays.length,before+2);
  console.log('通过 · 临时角色事务、保存失败回滚、声卡异常不影响已完成交易、重建设备');

  // report 的第二参数只影响自动拾取的普通物品。逐批计时，手动、稀有与其他交互保持响应。
  function expectAt(t,key,auto,expected){
    AC.currentTime=t;
    const i=plays.length,budget=KHS.cost;
    sound.play(key,auto);
    assert.equal(plays.length-i,expected,key+' @ '+t);
    if(!expected)assert.equal(KHS.cost,budget);
  }
  SAVE.set.low=0;
  expectAt(10,'loot',true,1);
  expectAt(10.4,'loot',true,0);
  expectAt(10.4,'rare',true,1);
  expectAt(10.4,'loot',false,1);
  expectAt(10.8,'loot',undefined,1);
  expectAt(11,'gather',true,1);
  expectAt(11.1,'loot',true,0);
  expectAt(12.9,'loot',true,0);
  expectAt(15,'loot',true,1);
  for(let i=1;i<20;i++)expectAt(15+i*.4,'loot',true,0);
  expectAt(23,'loot',true,1);
  expectAt(25.1,'loot',true,1);
  AC=card();khInitMix();KHS.lim=0;
  expectAt(.2,'loot',true,1);
  // 32 秒高压用例。图纸或坐骑对应的 rare 独立发声，不延后下次普通提示。
  before=plays.length;
  for(let i=0;i<80;i++){
    AC.currentTime=10+i*.4;
    sound.play(i===30?'rare':'loot',true);
  }
  const wave=plays.slice(before).map(src=>src.buffer.duration>.3?'rare':'loot');
  assert.deepEqual(wave,['loot','loot','rare','loot','loot']);
  console.log('通过 · 连续普通自动拾取分批提示、长串提醒、间歇恢复，不挡手动、稀有及采集');
}
new vm.Script(js.replace('/* party05-end */',()=>';('+run.toString()+')();'),{filename:file})
  .runInNewContext(env,{timeout:30000});
