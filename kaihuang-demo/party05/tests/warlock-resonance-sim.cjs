'use strict';
// 从正式 05 目录运行 node tests/warlock-resonance-sim.cjs [基线提交哈希]。只读候选和本地 Git 对象。
const fs=require('fs'),vm=require('vm'),fixture=require('./field-fixture.cjs');
// 用相同五组随机种子对照 60 秒总伤害。只加套装效果和橙装词条，不更换实际装备。
function run(){
 for (const tier of [0,3]) for(const n of [1,4]){
  let dmg=0,orders=0,follow=0,rush=0;
  for(let seed=1;seed<=5;seed++){
   const c=newChar('seal','human','warlock','试召');c.lv=40;khTalTop(c,1);CH=c;
   const s=charStats(c);if(tier){khApplySets(s,c,[0,0,0,6]);Object.assign(s.flags,{khOrange:'warlock1',khOrT:3})}
   const g=G=newDungeon(s,'ruins',seed,{}),p=g.player;g.auto=true;g.khBasic=false;g.zones.length=0;
   for(const b of g.party)if(b!==p){b.alive=false;b.hp=0}
   for(const e of g.units)if(e.team===1)e.alive=false;
   const es=[];for(let i=0;i<n;i++){const e=mkMob(g,'wolf',40,p.x+i*29,p.y-150,{});e.hp=e.hpMax=1e9;e.pow=0;e.spd=0;e.combat=true;e.abil=[];es.push(e)}
   p.target=es[0].id;p.res=0;
   castSk(g,p,'wl_king',true);
   for(let i=0;i<1800;i++){
     for(const e of es){e.combat=true;e.stun=9}
     khTickPaths(g,TICK);unitUpdate(g,p,TICK);for(const e of es)unitUpdate(g,e,TICK);khSuTick(g,p);khOrTick(g);
     for(let k=g.proj.length-1;k>=0;k--){const q=g.proj[k],t=g.byId[q.tid];g.proj.splice(k,1);if(t?.alive)khProjectileDamage(g,p,t,q)}
     g.t+=TICK;g.tick++;p.mx=p.my=0;khWlAI(g,p,es[0],es,true);
     for(const a of g.ev)if(a.u===p.id){if(a.k==='wlOrder')orders++;if(a.k==='khProcUse')a.id==='wl_pounce'?rush++:follow++}
     g.ev.length=0;
   }
   for(const e of es)dmg+=e.hpMax-e.hp;
  }
  console.log({tier,n,dps:Math.round(dmg/300),orders,follow,rush})
 }
}
const ref=process.argv[2];
if(ref&&!/^[0-9a-f]{7,40}$/i.test(ref))throw Error('基线参数应为本地提交哈希');
if(ref)simulate(ref,require('node:child_process').execFileSync('git',['show',ref+':kaihuang-demo/party05/index.html'],{encoding:'utf8',maxBuffer:24e6}));
simulate('local',fs.readFileSync('index.html','utf8'));
function simulate(label,src){
console.log(label);
const script=src.match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
vm.runInNewContext(fixture(script).replace('/* party05-end */',()=>';('+run.toString()+')();'),{console,document:{head:{insertAdjacentHTML(){}},querySelectorAll(){return []}},window:{addEventListener(){}},setInterval(){}},{timeout:90000})}
