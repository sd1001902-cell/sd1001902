'use strict';
// node tests/crew-parity-test.cjs index.html。普通和英雄的队友同一套打法：同一局面给出同样的走位、反应和失误率。不访问玩家存档。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const raw=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw);
function parity(){
  function scene(dg,boss,heroic,seed){
    const ch=newChar('seal','human','mage','平权');ch.lv=40;
    const order=raidBosses(dg),g=newDungeon(charStats(ch),dg,seed,{heroic,from:0,done:order.slice(0,order.indexOf(boss))});
    for(const u of g.units)if(u.team===1&&u.pk)u.alive=false;
    const b=g.bossU.find(u=>u.mob===boss),p=g.player;
    g.party.forEach((u,i)=>{u.x=u.px=b.x+(i%5-2)*60;u.y=u.py=b.y+120+(i/5|0)*45});
    g.t=1;p.target=b.id;g.input.pull=1;return {g,b,p}
  }
  let n=0;
  // 一样的随机数，一样的熟练度，漏招和反应时刻逐人相同。
  for(const [dg,boss] of [['night','nt_king'],['night','nt_rider'],['youdu','t_tuo'],['tianqing','tq_gonggong']]){
    const rows=[false,true].map(heroic=>{
      const {g}=scene(dg,boss,heroic,4711);for(let k=0;k<30;k++)tickG(g);
      const out=[];
      for(const xp of [0,6,12])for(const u of g.party){
        if(u.kind!=='bot')continue;
        (u.khCrewXP??={})[boss]=xp;let seed=97;g.rnd=()=>((seed=Math.imul(seed,48271)%2147483647)>>>0)/4294967296;
        g.khCrewUntil=0;u.skill??=.5;u.ai.sk=null;
        for(let k=0;k<12;k++){const d={task:{kind:'t'}};raidCrewDecision(g,u,d);out.push([d.late.toFixed(4),d.wrong,d.forgot].join());n++}
      }
      return out
    });
    assert.deepEqual(rows[0],rows[1],boss+' 两种难度的反应不一样')
  }
  // 王庭点名走位：普通难度的队友收到就走，不再慢半拍、不再故意走反。
  for(const boss of ['nt_gargoyle','nt_wolf','nt_count','nt_king'])for(const heroic of [false,true]){
    const {g,b}=scene('night',boss,heroic,45119);for(let k=0;k<400&&!g.night;k++)tickG(g);
    const nt=g.night;assert(nt,boss);NT_TERROR.mute(nt);
    nt.cast={kind:'probe',t0:g.t,until:g.t+6,orders:{},marks:[]};
    for(const u of g.party){
      if(u.kind!=='bot'||isTank(g,u))continue;
      u.ai.sk=null;u.mx=u.my=0;u.dash=null;u.stun=0;
      const to={x:u.x+150,y:u.y};nt.cast.orders[u.id]={...to,r:20};
      assert.equal(mechDuty(g,u),1,boss+(heroic?' 英雄 ':' 普通 ')+u.name+' 没有马上动');
      assert(u.mx>.9&&Math.abs(u.my)<.3,boss+' 走反了');n++
    }
  }
  return n
}
const env={assert,console,window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},performance:{now:()=>0},
  document:{head:{insertAdjacentHTML(){}},querySelector(){return {querySelectorAll(){return []},classList:{add(){},remove(){}}}},querySelectorAll(){return []}},
  localStorage:{getItem:()=>null,setItem(){},removeItem(){}}};
vm.runInNewContext(raw.replace('/* party05-end */',()=>';globalThis.result=('+parity+')();'),env,{timeout:240000});
// 队友行为里不许再按难度分叉。首领招式、数值和界面文字不在此列。
const path=require('node:path'),root=path.resolve(__dirname,'..');
for(const f of ['src/raid/companion-ai.js','src/combat/party-ai.js'])if(fs.existsSync(path.join(root,f)))
  assert(!/heroic/.test(fs.readFileSync(path.join(root,f),'utf8')),f+' 不许按难度分叉');
console.log('通过 · 普通和英雄的队友反应、失误和点名走位一致，共 '+env.result+' 次判断');
