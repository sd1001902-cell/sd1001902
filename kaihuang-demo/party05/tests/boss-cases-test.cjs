'use strict';
// node tests/boss-cases-test.cjs [index.html]
// 把 tests/boss 下每个首领的单测在普通和英雄各跑一遍。boss-run.cjs 不带难度时只跑英雄，普通的断言会没人看。
const {spawnSync}=require('node:child_process'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const html=path.resolve(process.argv[2]||'index.html'),bad=[];
const ids=fs.readdirSync(path.join(__dirname,'boss')).filter(f=>f.endsWith('.cjs')).map(f=>f.slice(0,-4));
assert.equal(ids.length,23,'十人首领单测少了');
for(const boss of ids)for(const heroic of [false,true]){
  const p=spawnSync(process.execPath,[path.join(__dirname,'boss-run.cjs'),'--html='+html,'--arg='+JSON.stringify({jobs:[{boss,unit:true,heroic}]})],{encoding:'utf8',timeout:60000});
  let r={};try{r=JSON.parse(p.stdout.trim().split('\n').at(-1))}catch{}
  if(p.status||r.id!==boss||!r.unit||r.heroic!==heroic)bad.push((heroic?'英雄 ':'普通 ')+boss+'\n'+(r.err||p.stderr||'没有结果').slice(0,420));
}
assert(!bad.length,'\n'+bad.join('\n\n'));
console.log('通过 ·',ids.length,'个首领单测，普通和英雄各一遍');
