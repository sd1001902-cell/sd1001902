'use strict';
// node tests/field-aggro-test.cjs [index.html]
// 第二到第四章：玩家自己走到怪跟前（80 以内、看得见），每一只都要主动动手。照任务自动赶路时不惹。
const assert=require('node:assert/strict');
require('./world-sandbox.cjs')(async function exercise(){
 const flush=async()=>{for(let j=0;j<60;j++)await Promise.resolve()};
 MRND=mkRng(977);boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;localStorage.setItem('kh_party05_tut_field','1');popup=()=>{};
 const make=async(lv,go)=>{G=null;const ch=newChar('seal','human','mage','路人'+lv);ch.lv=lv;eachSkillBar(ch,lvLearn);SAVE.chars=[];assert(addChar(ch));enterCity();await flush();await go();await flush();khSetMode(0);return ch};
 const bad=[];let total=0;
 const step=(n,hold)=>{for(let i=0;i<n;i++){const p=G.player;p.hp=p.hpMax=9e7;NOW+=TICK;hold?.();tickG(G);G.ev.length=0}};
 async function sweep(name,spots){
  let n=0,ok=0;
  for(const s of spots){
   const p=G.player,put=(x,y)=>{p.x=p.px=x;p.y=p.py=y};
   put(s.x,s.y);step(80);
   for(const e of G.units.filter(e=>e.team===1&&e.alive&&!e.combat&&!e.reset&&!e.elite&&!e.sum&&dist(e,p)<900).slice(0,4)){
    for(const o of G.units)if(o.team===1&&o.combat){o.combat=false;o.reset=false;o.threat={};o.target=0;o.x=o.px=o.hx;o.y=o.py=o.hy;o.stun=0}
    const geo=G.ridge?Ridge.QGeo:QGeo;      // 身边找一处站得住、看得见它的地方
    const beside=()=>{for(let i=0;i<12;i++){const a=i*TAU/12,q={x:e.x+Math.cos(a)*76,y:e.y+Math.sin(a)*76};if(geo.free(q.x,q.y)&&geo.clear(q.x,q.y,e.x,e.y))return q}};
    if(!e.alive||!beside())continue;
    n++;p.lv=e.lv;put(e.x+600,e.y);p.target=0;step(1);
    for(let t=0;t<12*30&&!e.combat;t++){      // 跟着它转悠，不动手。旁边的先扑过来会耽搁几秒
     if(!t||dist(p,e)>84||!geo.clear(p.x,p.y,e.x,e.y)){const q=beside();if(q)put(q.x,q.y)}
     for(const o of G.units)if(o!==e&&o.team===1&&o.combat)o.alive=false;      // 别的先扑过来就算打掉
     p.target=0;step(1);
    }
    if(e.combat)ok++;else bad.push(name+' '+e.name+(globalThis.VERB?JSON.stringify([s.n,Math.round(dist(p,e)),e.wildPoint&&[e.wildPoint.passive,!!e.wildPoint.waitForMove,G.t>e.wildPoint.grace,G.t>G.ridge.wild.quiet,!!G.ridge.road],e.lv,e.alive,e.reset,e.stun]):''))
   }
  }
  total+=n;console.log(name,'主动动手',ok+'/'+n);return [ok,n]
 }
 const pts=(o,k)=>Object.entries(o).filter(([id])=>id[0]===k).map(([,v])=>v);
 await make(14,async()=>assert(await Journey.warp('marsh')));
 await sweep('青岚泽',Object.entries(QPts).filter(([id])=>id!=='sub').map(([,v])=>v));
 await make(26,async()=>assert(await Ridge.QL.enter('youshan')));await sweep('幽都山',pts(Ridge.QPts,'s'));
 // 自动赶路时从旁边过，不惹
 {const p=G.player,e=G.units.find(e=>e.team===1&&e.alive&&!e.elite&&e.wildPoint);p.x=p.px=e.x+60;p.y=p.py=e.y;for(const o of G.units)if(o.team===1){o.combat=false;o.reset=false}
  G.ridge.road=[{x:e.x+60,y:e.y}];p.stun=9;step(60,()=>{G.ridge.road=[{x:p.x+300,y:p.y}];p.stun=9});assert(!e.combat,'自动赶路也被缠上了');G.ridge.road=null;p.stun=0}
 await make(35,async()=>assert(await Ridge.QL.enter('zhuolu')));await sweep('涿鹿之野',pts(Ridge.QPts,'g'));
 assert(total>60,'抽到的怪太少 '+total);assert(!bad.length,'不理人的怪：'+[...new Set(bad)].join('、'));
 console.log('野外怪主动动手 '+total+' 只通过')
}).catch(e=>{console.error(e);process.exit(1)});
