'use strict';
/* 无画面跑游戏内部代码：node run.cjs 脚本1.js 脚本2.js --html=网页 --arg=参数或@文件。只用内存存档，不联网。 */
process.env.TZ='Asia/Ho_Chi_Minh';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const opt={},pos=[];for(const a of process.argv.slice(2)){const m=a.match(/^--([a-z]+)=([\s\S]*)$/);if(m)opt[m[1]]=m[2];else pos.push(a)}
const file=path.resolve(opt.html||'index.html');
const h=fs.readFileSync(file,'utf8'),mm=/<script>([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/.exec(h);
const ss=fs.readFileSync(opt.gear||path.join(__dirname,'heroic-gear-sim.cjs'),'utf8'),suit=ss.slice(ss.indexOf('  function outfit('),ss.indexOf('  function fight('));
const disk=new Map([['kh_party05_tut_raid','1'],['kh_party05_tut_night','4']]);
const localStorage={getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,String(v)),removeItem:k=>disk.delete(k),key:i=>[...disk.keys()][i]??null,get length(){return disk.size},clear:()=>disk.clear()};
let seed=4111;const math={};for(const k of Object.getOwnPropertyNames(Math))math[k]=Math[k];math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const clock={now:new Date('2026-12-22T20:30').getTime()};
const el=()=>({style:{setProperty(){},removeProperty(){}},classList:{toggle(){},add(){},remove(){},contains(){return false}},dataset:{},textContent:'',innerHTML:'',value:'',children:[],childNodes:[],insertBefore(){},appendChild(){},append(){},remove(){},replaceChildren(){},querySelector(){return null},querySelectorAll(){return []},closest(){return null},setAttribute(){},getAttribute(){return null},removeAttribute(){},insertAdjacentHTML(){},getContext(){return null},addEventListener(){},removeEventListener(){},getBoundingClientRect(){return {left:0,top:0,width:844,height:390,right:844,bottom:390}},focus(){},blur(){},click(){}});
const document={hidden:true,head:{appendChild(){},insertAdjacentHTML(){}},body:el(),documentElement:el(),createElement:()=>el(),getElementById:()=>el(),querySelector:()=>el(),querySelectorAll(){return []},addEventListener(){}};
const D0=Date;
const env={console,Math:math,clock,disk,localStorage,reseed:s=>{seed=s>>>0},ARG:opt.arg?(opt.arg[0]==='@'?fs.readFileSync(opt.arg.slice(1),'utf8'):opt.arg):'',fs,out:(...a)=>console.log(...a),performance:{now:()=>0},assert:require('node:assert/strict'),
 Date:class extends D0{constructor(...a){super(...(a.length?a:[clock.now]))}static now(){return clock.now}},
 window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){}})},setInterval(){},clearInterval(){},setTimeout(){},clearTimeout(){},requestAnimationFrame(){},document,navigator:{userAgent:'test',onLine:true},location:{search:'',href:'',origin:''},
 crypto:globalThis.crypto,TextEncoder,TextDecoder,URL,URLSearchParams,Blob:globalThis.Blob,atob,btoa,structuredClone,realNow:()=>D0.now()};
const meetOpen=require('./meet-fill.cjs');
mm[1]=mm[1].replace('return {open,apply,replace,chatSlots};',()=>meetOpen('roster,fill'));
const helpers=suit+`
const cases={};
function makeChar(cls,{lv=LV_CAP,tree=0,gear='T3',name='检查员'}={}){ const ch=outfit(gear,cls,tree); ch.name=name; ch.lv=lv; addChar(ch); CH=ch; return ch }
`;
const user=fs.readdirSync(path.join(__dirname,'boss')).filter(f=>f.endsWith('.cjs')).map(f=>'cases['+JSON.stringify(f.slice(0,-4))+']=('+require('./boss/'+f).toString()+');').join('\n');
const runner=fs.readFileSync(path.join(__dirname,'boss-sim.js'),'utf8');
const code=mm[1].replace('/* party05-end */',()=>'(function(){'+helpers+'\n'+user+'\n'+runner+'\n})();');
vm.compileFunction(code,Object.keys(env),{filename:'index.html',lineOffset:h.slice(0,mm.index).split('\n').length-1})(...Object.values(env));

