'use strict';
process.env.TZ='UTC';
// node tests/world-day-test.cjs [index.html]。跨日推进：带队出过团的公会（busy 里有日期数字）也能换新人；
// 推进中途出错时日期照记、不重复推；旧版重推堆出来的事件和差评读档时清掉。只用内存存档和临时角色。
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
const assert=require('node:assert/strict');
const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert.ok(js,'未找到 05 程序');
const disk=new Map(), localStorage={getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)};
const math=Object.create(Math);let seed=4111;
math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const clock={now:new Date(2027,0,6,20,30).getTime()};      // 周三晚上八点半
const el=()=>({style:{setProperty(){}},classList:{toggle(){},add(){},remove(){},contains(){return false}},dataset:{},textContent:'',innerHTML:'',
  insertBefore(){},appendChild(){},remove(){},querySelector(){return null},querySelectorAll(){return []},
  insertAdjacentHTML(){},getContext(){return null},addEventListener(){}});
const document={hidden:true,head:{appendChild(){},insertAdjacentHTML(){}},createElement:()=>el(),querySelector:()=>el(),querySelectorAll(){return []}};
const env={check:assert,console,Math:math,localStorage,clock,out:(...a)=>console.log(...a),performance:{now:()=>0},
  Date:class extends Date{constructor(...args){super(...(args.length?args:[clock.now]))}static now(){return clock.now}},
  window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},document};
const run=(fn,script=js)=>new Script(script.replace('/* party05-end */',()=>'('+fn.toString()+')();'),{filename:file}).runInNewContext(env,{timeout:300000});
run(function days(){
  loadGame();SND_ON=false;
  addChar(Object.assign(newChar('star','zhong','mage','跨日试跑'),{lv:LV_CAP}));
  const W=socWorld(),used=new Set(W.P.map(p=>p.n));
  guildNew(CH,'跨日试会',1,1);
  while(W.P.length<SOC_MAX)W.P.push(socNew(W,W.P.length,W.d,1,used));
  for(const p of W.P)if(p.f===CH.fac&&CH.guild.mem.length<20&&!CH.guild.mem.some(m=>m.i===p.i))CH.guild.mem.push({i:p.i,j:W.d,t:socNow()});
  const a=khAutoState(CH.guild),d0=W.d;
  a.busy={d:d0,[socT(d0,22)]:CH.guild.mem.slice(0,9).map(m=>m.i)};

  // 人满以后每天换一两个新人，要读 busy；日期数字不能当名单
  socDays(W,d0+1);
  check.equal(W.d,d0+1,'日期走到今天');
  check.equal(W.P.length,SOC_MAX);
  const day=W.ev.length;
  check.ok(day<400,'一天的事件不多：'+day);

  // 清理旧版重推留下的重复事件
  const bad=JSON.parse(JSON.stringify(SAVE)),B=bad.soc;
  B.d=d0+1;
  const real={t:socT(B.d,21),k:'cap',i:1,f:B.P[1].f};
  B.ev=[real];
  for(let n=0;n<900;n++)B.ev.push({t:socT(B.d+1,13),k:'kick',i:2,f:B.P[2].f},{t:socT(B.d+1,20),k:'cap',i:3,f:B.P[3].f});
  B.P[2].wk=1348;B.P[4].wk=1;
  const fixed=khRepair(bad).soc;
  check.equal(JSON.stringify(fixed.ev),JSON.stringify([real]),'只留世界已走到那天的事件');
  check.equal(fixed.P[2].wk,1);check.equal(fixed.P[4].wk,1);
  const good=JSON.parse(JSON.stringify(SAVE)),n=good.soc.ev.length;
  check.equal(khRepair(good).soc.ev.length,n,'正常存档不动');

  // 中途出错：这一天算过去了，再来不会重推
  const keep=socNewFaces;let hits=0;
  socNewFaces=()=>{hits++;throw Error('试错')};
  check.throws(()=>socDays(W,d0+2),/试错/);
  check.equal(W.d,d0+2);check.equal(SOC_AT,-1);
  const after=W.ev.length;
  socDays(W,d0+2);
  check.equal(hits,1);check.equal(W.ev.length,after);
  socNewFaces=keep;
  socDays(W,d0+3);check.equal(W.d,d0+3);
});
console.log('跨日推进：换新人、出错不重推、旧的重复事件清理，通过');
