'use strict';
// node music-test.cjs。只读源码，声音设备、网络和角色都在内存中模拟。
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=__dirname;
function expand(file){
  return fs.readFileSync(path.join(root,'src',file),'utf8')
    .replace(/\/\*\s*@include\s+(audio\/[\w./-]+)\s*\*\//g,(_,part)=>expand(part));
}
const audio=new vm.Script(expand('audio/sound.js')+
  '\nAC=device;khInitMix();({KHS,KH_BEDS,KH_TRACKS,khSceneKey,khSoundTick,khChange,khChime,sfx})',
  {filename:'src/audio/sound.js'});

function rig(cue=90){
  const requests=[],starts=[];
  // 单独控制网络响应与解码完成次序，模拟取消请求后仍晚到的解码回调。
  class XHR {
    open(method,url){this.id=path.basename(url.split('?')[0],'.mp3')}
    send(){requests.push(this)}
    abort(){this.aborted=true;this.onabort?.()}
  }
  function request(id){
    const req=requests.find(r=>r.id===id&&!r.aborted&&!r.finished);
    assert.ok(req,'缺少请求 '+id+'，已请求 '+requests.map(r=>r.id).join(', '));
    req.finished=true;
    return req;
  }
  function receive(id){
    const req=request(id);
    req.status=200;
    req.response=new ArrayBuffer(16);
    req.response.id=id;
    req.onload();
    return req.response.finish;
  }
  function play(id){receive(id)()}
  function fail(id){request(id).onerror()}
  function param(){
    const set=function(v){this.value=v};
    return {value:1,setTargetAtTime:set,setValueAtTime:set,linearRampToValueAtTime:set,
      exponentialRampToValueAtTime:set,cancelAndHoldAtTime(){},cancelScheduledValues(){}};
  }
  function node(){
    return {gain:param(),frequency:param(),playbackRate:param(),Q:param(),connect(){},disconnect(){},
      start(time,offset=0){
        if(this.buffer?.id)starts.push({id:this.buffer.id,time,offset,loopStart:this.loopStart});
      },stop(time){this.stopAt=time}};
  }
  const device={currentTime:1,state:'running',sampleRate:32000,destination:node(),
    createGain:node,createBufferSource:node,createOscillator:node,createBiquadFilter:node,
    createBuffer:(ch,n,sr)=>{
      const data=new Float32Array(n);
      return {duration:n/sr,length:n,sampleRate:sr,getChannelData:()=>data};
    },
    decodeAudioData(bytes,done){bytes.finish=()=>done({id:bytes.id,duration:60})}};
  const world={device,XMLHttpRequest:XHR,window:{},document:{hidden:false},PAUSED:false,
    SAVE:{set:{cue,fx:0,wind:0}},CH:null,ZONE:{id:'wastes'},G:null};
  const api=audio.runInNewContext(world);
  function tick(dt=.2){device.currentTime+=dt;api.khSoundTick(dt)}
  return {...api,world,tick,starts,receive,play,fail,ids:()=>requests.map(r=>r.id)};
}

test('南境和野外按正式地图选曲，井下只保留环境声',()=>{
  const r=rig();
  r.world.SAVE.set.wind=48;
  const zones={bell:'seal',pine:'seal',sun:'star',peach:'star',waste:'wastes',hollow:'',
    marsh:'marsh',youshan:'youshan',zhuolu:'zhuolu'};
  for(const [id,track] of Object.entries(zones)){
    r.world.G={kind:'field',zone:{id},player:{}};
    r.tick();
    assert.equal(r.KHS.desired,track,id);
    if(['pine','peach','hollow'].includes(id))assert.equal(r.KHS.ambKey,id);
  }
  for(const id of ['pine','peach','hollow'])assert.ok(r.KH_BEDS[id],id);
});

test('曲库仍为 53 首，试听优先，王庭独奏与厅堂分工不变',()=>{
  const r=rig();
  assert.equal(Object.keys(r.KH_TRACKS).length,53);
  const g=r.world.G={kind:'dungeon',dgId:'night',state:'play',big:true,boss:{alive:true,combat:true}};
  for(const id of ['nt_wolf','nt_siren','nt_king','nt_dragon','nt_count']){
    g.boss.mob=id;
    assert.equal(r.khSceneKey(),id==='nt_count'?'nt_hall':id);
  }
  r.KHS.demo='marsh';
  assert.equal(r.khSceneKey(),'marsh');
  r.KHS.demo='';g.state='wipe';
  assert.equal(r.khSceneKey(),'night');
});

for(const [name,trigger] of [['职责',r=>r.khChime('duty')],['警报',r=>r.sfx('alarm')]]){
  test(name+'预警静音时不压音乐，开启后压低并恢复',()=>{
    for(const cue of [90,0]){
      const r=rig(cue),gain=r.KHS.music.gain,original=gain.value;
      trigger(r);
      if(cue)assert.ok(gain.value<original);
      else assert.equal(gain.value,original);
      assert.equal(r.KHS.route,null);
      r.tick(2);
      assert.equal(gain.value,original);
    }
  });
}

for(const id of ['marsh','liubo']){
  test(id+' 默认 B 版，曲名和重复选曲不变',()=>{
    const r=rig();
    r.khChange(id);
    r.play(id+'_b');
    r.khChange(id);
    assert.equal(r.KHS.key,id);
    assert.equal(r.KHS.desired,id);
    assert.deepEqual(r.ids(),[id+'_b']);
    assert.deepEqual(r.starts.map(s=>s.id),[id+'_b']);
  });
  test(id+' B 版失败仅回退一次，原曲播出后不再循环请求',()=>{
    const r=rig();
    r.world.G=id==='marsh'?{kind:'field',zone:{id}}:{kind:'dungeon',dgId:id};
    r.tick();r.fail(id+'_b');r.play(id);
    r.tick(20);r.tick(20);
    assert.deepEqual(r.ids(),[id+'_b',id]);
    assert.equal(r.KHS.key,id);
    assert.equal(r.KHS.desired,id);
    assert.deepEqual(r.starts.map(s=>s.id),[id]);
  });
}

test('B 版与原曲同时加载失败时避免每帧重试',()=>{
  const r=rig();
  r.world.G={kind:'field',zone:{id:'marsh'}};
  r.tick();r.fail('marsh_b');r.fail('marsh');
  for(let i=0;i<10;i++)r.tick();
  assert.deepEqual(r.ids(),['marsh_b','marsh']);
  assert.equal(r.starts.length,0);
});

test('回退原曲期间结束播放，解码回调不会恢复旧曲',()=>{
  const r=rig();
  r.khChange('liubo');r.fail('liubo_b');
  const late=r.receive('liubo');
  r.khChange('');
  late();
  assert.equal(r.KHS.key,'');
  assert.equal(r.KHS.desired,'');
  assert.equal(r.starts.length,0);
});

test('快速切曲时，后到的旧解码结果和已取消的加载都不能接管',()=>{
  const r=rig();
  r.khChange('marsh');
  const late=r.receive('marsh_b');
  r.khChange('liubo');
  r.khChange('seal');r.play('seal');
  late();
  assert.equal(r.KHS.key,'seal');
  assert.equal(r.KHS.desired,'seal');
  assert.deepEqual(r.ids(),['marsh_b','liubo_b','seal']);
  assert.deepEqual(r.starts.map(s=>s.id),['seal']);
});

test('同一场景随原版开关切换音源，保持曲库编号',()=>{
  const r=rig();
  r.world.G={kind:'field',zone:{id:'marsh'}};
  r.tick();r.play('marsh_b');
  r.KHS.original=true;r.tick();r.play('marsh');
  r.KHS.original=false;r.tick();r.play('marsh_b');
  assert.deepEqual(r.starts.map(s=>s.id),['marsh_b','marsh','marsh_b']);
  assert.equal(r.KHS.key,'marsh');
  assert.equal(r.KHS.desired,'marsh');
});

test('同曲试听从头播放，结束后回到现场原有小节',()=>{
  const r=rig();
  r.world.G={kind:'field',zone:{id:'marsh'}};
  r.tick();r.play('marsh_b');
  r.KHS.demo='marsh';r.tick(17);r.play('marsh_b');
  assert.equal(r.starts[1].offset,0);
  r.KHS.demo='';r.tick(4);r.play('marsh_b');
  const [,tempo,meter]=r.KH_TRACKS.marsh,bar=60*meter/tempo;
  assert.equal(r.starts[2].offset,Math.floor((17-.03)/bar)*bar);
});

test('黑龙首次保留引子，短时重试跳过，超过三分钟后恢复',()=>{
  const r=rig();
  // 预填合成缓存。这里验证调度策略，合成波形和接缝由乐曲测试覆盖。
  r.KHS.bridgeMusic={id:'bridge',duration:57.6};
  r.KHS.nightMusic=new Map([['night',{id:'night',duration:60}]]);
  const g=r.world.G={kind:'dungeon',dgId:'night',big:true,state:'play',
    boss:{mob:'nt_dragon',alive:true,combat:true}};
  r.tick();
  g.state='wipe';r.tick(25);
  g.state='play';r.tick(7);
  g.state='wipe';r.tick(30);
  g.state='play';r.tick(181);
  const bridge=r.starts.filter(s=>s.id==='bridge');
  assert.deepEqual(bridge.map(s=>s.offset),[0,6.4,0]);
  assert.deepEqual(bridge.map(s=>s.loopStart),[6.4,6.4,6.4]);
});

test('短时打断后回到星陨遗迹，底曲从非零位置续播',()=>{
  const r=rig(),g=r.world.G={kind:'dungeon',dgId:'ruins',stage:{boss:'golem'},state:'play',
    boss:{mob:'golem',alive:true,combat:false}};
  r.tick();r.play('ruins');
  g.boss.combat=true;r.tick(16);r.play('golem');
  g.state='wipe';r.tick(5);
  if(r.KHS.key!=='ruins')r.play('ruins');
  assert.equal(r.KHS.key,'ruins');
  const last=r.starts.at(-1);
  assert.equal(last.id,'ruins');
  assert.ok(last.offset>0&&last.offset<60,'续播位置 '+last.offset);
});

test('饕餮吟唱声部加载失败不连续重发，15 秒后能恢复',()=>{
  const r=rig(),id='t_taotie',layer=id+'_chant';
  r.world.G={kind:'dungeon',dgId:'youdu',big:true,state:'play',
    boss:{mob:id,alive:true,combat:true,hp:60,hpMax:100}};
  r.tick();r.play(id);r.tick();r.fail(layer);
  for(let i=0;i<10;i++)r.tick();
  assert.deepEqual(r.ids(),[id,layer]);
  r.tick(13.2);r.play(layer);r.tick();
  assert.deepEqual(r.ids(),[id,layer,layer]);
  assert.deepEqual(r.starts.map(s=>s.id),[id,layer]);
  assert.equal(r.KHS.key,id);
});

// 05 会将所有源码合进同一个闭包。防止试听专用测试通过，整包却覆盖收藏等系统的同名函数。
test('构建后的音乐扩展函数在整包只声明一次',()=>{
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
 for(const file of ['score','dragon']){
  const code=fs.readFileSync(path.join(root,'src/audio',file+'.js'),'utf8');
  for(const [,name] of code.matchAll(/^function (\w+)\(/gm)){
   const matches=html.match(new RegExp('\\bfunction\\s+'+name+'\\s*\\(','g'));
   assert.equal(matches?.length,1,name+' 新旧声明冲突或未构建')
  }
 }
 assert.match(html,/function khRemember\(ch,id,info=/);
});

test('退战不等海墟网络恢复，立即淡出夔的战斗曲',()=>{
  const r=rig(),g=r.world.G={kind:'dungeon',dgId:'liubo',state:'play',
    boss:{mob:'kui',alive:true,combat:true}};
  r.tick();r.play('kui');
  const prior=r.KHS.voice.parts[0].src;
  g.boss.alive=false;r.tick();
  assert.equal(r.KHS.voice,null);
  assert.ok(prior.stopAt>r.world.device.currentTime&&prior.stopAt<r.world.device.currentTime+1);
  r.fail('liubo_b');r.tick(12);r.play('liubo');
  assert.equal(r.KHS.key,'liubo');assert.equal(r.KHS.voice.fallback,true);
});

test('同曲试听退出，网络双失败也不遗留试听声部',()=>{
  const r=rig();
  r.world.G={kind:'field',zone:{id:'marsh'}};
  r.KHS.demo='marsh';r.tick();r.play('marsh_b');
  r.KHS.demo='';r.tick();assert.equal(r.KHS.voice,null);
  r.fail('marsh_b');r.fail('marsh');r.tick(10);
  assert.equal(r.KHS.key,'');assert.equal(r.KHS.err,1);
});

test('加载中切回原场景，现场声源不停、不重拨，也不受迟到的解码影响',()=>{
  const r=rig();
  r.world.G={kind:'field',zone:{id:'marsh'}};
  r.tick();r.play('marsh_b');
  const v=r.KHS.voice;
  r.KHS.demo='liubo';r.tick(18);
  const late=r.receive('liubo_b');
  r.KHS.demo='';r.tick();late();
  assert.deepEqual(r.ids(),['marsh_b','liubo_b']);
  assert.equal(r.KHS.voice,v);assert.equal(r.starts.length,1);
  assert.equal(v.parts[0].src.stopAt,undefined);
});

test('共工撞柱中、饕餮转阶段时，声部跟随实战，试听独立',()=>{
  for(const [id,dg,k] of [['tq_gonggong','tianqing','ph'],['t_taotie','youdu','phase']]){
    const r=rig(),g=r.world.G={kind:'dungeon',dgId:dg,state:'play',big:true,
      bp:{id,[k]:1},boss:{mob:id,alive:true,combat:true,hp:9,hpMax:100}};
    r.tick();r.play(id);r.tick();assert.equal(r.KHS.voice.stage,0);
    g.bp[k]=2;r.tick();assert.equal(r.KHS.voice.stage,1);r.play(id+'_chant');
    g.bp[k]=3;r.tick();assert.equal(r.KHS.voice.stage,3);r.play(id+'_surge');r.tick();
    assert.equal(r.KHS.voice.speed,1.065);
    r.KHS.demo=id;r.KHS.demoPhase=0;r.tick();r.play(id);r.tick();
    assert.equal(r.KHS.voice.stage,0);assert.equal(r.KHS.voice.speed,1);
  }
});

test('黑龙新编合成首遇与实战循环，接缝无跳变、无削波',()=>{
  const r=rig();
  r.khChange('nt_dragon');
  const src=r.KHS.voice.parts[0].src,b=src.buffer,x=b.getChannelData(0);
  assert.equal(b.duration,57.6);assert.equal(src.loopStart,6.4);
  assert.ok(Math.abs(x.at(-1)-x[Math.round(src.loopStart*b.sampleRate)])<.001);
  let peak=0,sum=0;
  for(const y of x){peak=Math.max(peak,Math.abs(y));sum+=y*y}
  assert.ok(peak<1&&sum/x.length>.001);
});


test('用整包的区域和首领表逐一选曲，53 首均能触发，文件指纹和离线清单一致',()=>{
  const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
  const raw=html.match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
  const env={window:{addEventListener(){}},setInterval(){},document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}};
  const probe=`globalThis.maps={DZONE,ZONES,DUNGEON,KH_TRACKS,scene(g,ch){G=g;CH=ch;return khSceneKey()}}`;
  vm.runInNewContext(raw.replace('/* party05-end */',()=>probe),env,{timeout:30000});
  const {DZONE,ZONES,DUNGEON,KH_TRACKS,scene}=env.maps,seen=new Set();
  function check(want,g,ch){
    const id=scene(g,ch);
    assert.equal(id,want);
    if(id)seen.add(id);
  }
  check('title',null,null);
  for(const fac of ['seal','star'])check(fac,null,{fac});
  for(const kind of ['arena','bg'])check(kind,{kind});
  for(const id of Object.keys(ZONES))check(id,{kind:'field',zone:{id}});
  for(const [id,zone] of Object.entries(DZONE)){
    check(id==='hollow'?'':zone[2]||'wastes',{kind:'field',zone:{id}});
  }
  for(const [dgId,dg] of Object.entries(DUNGEON)){
    const g={kind:'dungeon',dgId,big:!!dg.raid,state:'play'};
    check(dgId,g);
    for(const stage of dg.stages.filter(s=>s.boss)){
      const mob=stage.boss;
      g.boss={mob,alive:true,combat:true};g.stage=stage;
      const hall=['nt_gargoyle','nt_count','nt_witch','nt_rider'].includes(mob);
      check(hall?'nt_hall':mob,g);
      g.boss.alive=false;check(dgId,g);
    }
  }
  assert.deepEqual([...seen].sort(),Object.keys(KH_TRACKS).sort());
  const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
  const files=JSON.parse(sw.match(/AUDIO = (\{.*?\});/)[1]);
  const {createHash}=require('node:crypto');
  for(const id of [...seen,'marsh_b','liubo_b','foley','tq_gonggong_chant','tq_gonggong_surge','t_taotie_chant','t_taotie_surge']){
    if(id==='night'||id.startsWith('nt_'))continue;
    const file=id+'.mp3';
    const hash=createHash('sha256').update(fs.readFileSync(path.join(root,'audio',file))).digest('hex').slice(0,12);
    assert.equal(files[file],hash,file);
  }
});

test('二十次探索与首领战交替，底曲按小节续播，低音量村庄往返不重启',()=>{
  const r=rig(),g=r.world.G={kind:'dungeon',dgId:'liubo',state:'play',boss:{mob:'kui',alive:true,combat:false}};
  r.tick();r.play('liubo_b');
  for(let i=0;i<20;i++){
    g.boss.combat=true;r.tick(15.5);r.play('kui');
    g.boss.combat=false;r.tick(45);r.play('liubo_b');
    const v=r.KHS.voice;
    assert.equal(v.id,'liubo');assert.ok(v.offset>=0&&v.offset<v.duration);
    assert.equal(v.offset%1.875,0);
  }
  assert.equal(r.KHS.requests.size,0);assert.equal(r.starts.length,41);
  g.kind='field';g.zone={id:'bell'};r.tick();r.play('seal');
  const city=r.KHS.music.gain.value,voice=r.KHS.voice;
  g.zone.id='pine';r.tick();assert.ok(r.KHS.music.gain.value<city);
  g.zone.id='bell';r.tick();assert.equal(r.KHS.music.gain.value,city);
  assert.equal(r.KHS.voice,voice);
});
