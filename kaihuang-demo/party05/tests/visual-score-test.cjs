'use strict';
// 在内存中完整合成王庭循环，不需要声卡、音频文件或网络。
const {readFileSync}=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const file=process.argv[2]||'index.html';
const raw=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
function run(){
  AC={createBuffer(ch,n,sr){
    assert.equal(ch,1);const pcm=new Float32Array(n);
    return {duration:n/sr,sampleRate:sr,getChannelData:()=>pcm};
  }};
  const g=G={kind:'dungeon',dgId:'night',state:'play',big:true,boss:{alive:true,combat:false}};
  const unique=['nt_wolf','nt_siren','nt_king','nt_dragon'];
  assert.equal(khSceneKey(),'night');g.boss.combat=true;
  for(const id of Object.keys(NT_CLOCK)){
    g.boss.mob=id;g.khFight={id};
    assert.equal(khSceneKey(),unique.includes(id)?id:'nt_hall');
  }
  g.boss.alive=false;assert.equal(khSceneKey(),'night');
  const seen=new Set();
  for(const id of ['night','nt_hall',...unique]){
    KHS.demo=id;assert.equal(khSceneKey(),id);
    let result;khRead(id,()=>true,b=>{result=b});
    assert.ok(result,id+' 应由本地合成');
    khRead(id,()=>true,b=>assert.equal(b,result));
    const [label,bpm,meter]=KH_TRACKS[id],pcm=result.getChannelData(0);
    const bars=result.duration*bpm/(60*meter);
    assert.ok(Math.abs(bars-Math.round(bars))<.0001);
    let peak=0,ss=0;
    for(const x of pcm){peak=Math.max(peak,Math.abs(x));ss+=x*x}
    const rms=Math.sqrt(ss/pcm.length);
    assert.ok(peak<1&&rms>.04&&rms<.3,label+' 电平异常 '+peak+' / '+rms);
    assert.ok(Math.abs(pcm.at(-1)-pcm[0])<.08,label+' 循环接缝有跳变');
    console.log(label,Math.round(bars)+' 小节','峰值',peak.toFixed(3),'均方根',rms.toFixed(3));
    seen.add(pcm.slice(511,530).join(','))
  }
  assert.equal(seen.size,6);
}
new vm.Script(raw.replace('/* party05-end */',()=>'('+run.toString()+')();'),{filename:file}).runInNewContext({assert,console,setInterval(){},window:{addEventListener(){}},navigator:{},document:{head:{insertAdjacentHTML(){}},querySelectorAll(){return []}}},{timeout:60000});
