'use strict';
// 测试与页面通过同一份构建接入战斗。跳过画布、地表解码和开屏，只拿内存角色。
const vm=require('node:vm'),check=require('node:assert/strict');
module.exports=(fn,{seed=371,timeout=120000}={},build=require('./build.cjs'))=>{
  const el=()=>({style:{setProperty(){}},classList:{toggle(){},add(){},remove(){},contains(){return false}},dataset:{},
  insertBefore(){},appendChild(){},replaceChildren(){},remove(){},querySelector(){return null},querySelectorAll(){return []},
  insertAdjacentHTML(){},getContext(){return null},addEventListener(){}});
const disk=new Map();
const env={console,check,seed,performance:{now:()=>0},setTimeout,clearTimeout,
  localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)},
  Image:class{set src(v){this.naturalWidth=this.naturalHeight=64;this.complete=true;this.onload?.()}},
  document:{hidden:true,head:el(),createElement:el,querySelector:el,querySelectorAll(){return []}},
  window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){}};

  const init='Date.now=()=>Date.UTC(2026,11,29,8);Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);\n';
  const source=build('const start=(...a)=>window.startImpl(...a),step=(...a)=>window.stepImpl(...a);('+run.toString()+')(('+fn.toString()+'));',true).split('<script>')[1].split('</script>')[0];
  new vm.Script(init+source,{filename:'jade-engine.js'}).runInNewContext(env,{timeout});
  return env.window.result
};
function run(fn){
  loadGame();LW=CSSW=880;LH=CSSH=420;
  sceneFiveMap=buildCity=paintLook=()=>{};
  window.startImpl=(cls='mage')=>{
    // 每个机制用例独立开局。先正常退出上一局，以免覆盖仍在进行的镇石记录。
    if(G?.ks)enterCity();
    jadeCharacter(cls);check.ok(ksStart());return G
  };
  window.stepImpl=(n=1)=>{while(n--){tickG(G);metaEvents();G.ev.length=0}};
  window.result=fn()
}
