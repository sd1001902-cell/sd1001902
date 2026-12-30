'use strict';
// 无画面驱动：node h.cjs 脚本.js… --html=网页 --arg=JSON --now=2026-12-22T20:30 。内存存档，时间可调，定时器可手动推。
process.env.TZ=process.env.TZ||'Asia/Ho_Chi_Minh';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const opt={},pos=[];for(const a of process.argv.slice(2)){const m=a.match(/^--([a-z]+)=([\s\S]*)$/);if(m)opt[m[1]]=m[2];else pos.push(a)}
const html=fs.readFileSync(opt.html||'index.html','utf8');
const src=html.match(/<script>([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
const noop=()=>{},mem=new Map(),style={paddingLeft:17,paddingRight:17,paddingBottom:0,paddingTop:0};
function dom(tag='div'){
 const sub=new Map(),children=[],classes=new Set();
 let markup='',buttons=[];
 const o={tagName:tag.toUpperCase(),children,isConnected:true,hidden:false,style:{setProperty:noop,removeProperty:noop},dataset:{},
  classList:{toggle(k,b){if(b)classes.add(k);else classes.delete(k)},add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k)},
  clientWidth:864,clientHeight:400,offsetWidth:184,offsetHeight:55,
  querySelector(q){
   if(q.startsWith('#cbar '))return this.querySelector('#cbar').querySelector(q.slice(6));
   if(q.startsWith('[data-k="'))return this.querySelectorAll(q)[0]||null;
   if(!sub.has(q))sub.set(q,dom(['#cv','#mport','#sworld','canvas','.pt','.khTitleArt'].includes(q)?'canvas':'div'));
   return sub.get(q)
  },
  querySelectorAll(q){
   if(q==='#mtabs .tab')return this.querySelector('#mtabs').querySelectorAll('.tab');
   if(q==='#cbar .btn')return this.querySelector('#cbar').querySelectorAll('.btn');
   const key=q.match(/^\[data-k="([^"]+)"\]$/)?.[1];
   if(key)return buttons.concat(children).filter(b=>b.dataset.k===key);
   if(['.tab','.btn','.qc'].includes(q))return buttons.filter(b=>b.classList.contains(q.slice(1)));
   if(q==='[data-warp]')return buttons.filter(b=>b.dataset.warp);
   if(q==='[data-site]')return buttons.filter(b=>b.dataset.site!==undefined);
   if(q==='[data-fast]')return buttons.filter(b=>b.dataset.fast!==undefined);
   if(q==='[data-qing-key]')return buttons.filter(b=>b.dataset.qingKey!==undefined);
   if(q==='[data-qing-tab]')return buttons.filter(b=>b.dataset.qingTab);
   if(/canvas\.apt/.test(q))return Array.from({length:14},()=>dom('canvas'));
   if(q==='button'&&this===document.querySelector('#s-region').querySelector('.ra-tools'))return buttons;
   return []
  },
  getElementById(q){return this.querySelector('#'+q)},addEventListener:noop,removeEventListener:noop,insertAdjacentHTML:noop,
  setAttribute:noop,remove(){if(this.__host){this.__host();this.__host=null}const c=this.parentNode?.children;if(c){const i=c.indexOf(this);if(i>=0)c.splice(i,1)}this.parentNode=null;this.isConnected=false},before:noop,appendChild(x){x.remove?.();children.push(x);x.parentNode=this;x.isConnected=true;return x},insertBefore(x){return this.appendChild(x)},
  replaceChildren(){children.length=0;sub.clear()},getBoundingClientRect(){return {x:0,y:0,left:0,top:0,width:864,height:400}},
  hasPointerCapture:()=>true,setPointerCapture:noop,releasePointerCapture:noop,
  get innerHTML(){return markup},set innerHTML(v){
   markup=String(v);this.replaceChildren();
   buttons=[...markup.matchAll(/<button\b([^>]*)>/g)].map(([,attrs])=>{
    const b=dom('button');
    for(const k of (attrs.match(/class="([^"]+)"/)?.[1]||'').split(/\s+/))if(k)b.classList.add(k);
    for(const [,k,v]of attrs.matchAll(/data-([\w-]+)="([^"]*)"/g))b.dataset[k.replace(/-(\w)/g,(_,l)=>l.toUpperCase())]=v;
    return b
   });
   const tools=markup.match(/<div class="ra-tools"[^>]*>([\s\S]*?)<\/div>/);
   if(tools)this.querySelector('.ra-tools').innerHTML=tools[1];
   const sites=markup.match(/<div class="ra-sites[^"]*">([\s\S]*?)<\/div>\s*<div class="ra-tools"/);
   if(sites)this.querySelector('.ra-sites').innerHTML=sites[1];
  },
  get firstChild(){if(children[0])return children[0];if(!markup)return null;const f=this.querySelector('first');f.__host=()=>{markup='';sub.delete('first')};return f},get lastChild(){return children.at(-1)||this.querySelector('last')},
  get childElementCount(){return children.length}
 };
 {
  o.width=64;o.height=64;
  const grad=()=>({addColorStop:noop});
  const ctx=new Proxy({canvas:o,globalAlpha:1,measureText:s=>({width:String(s).length*10}),getTransform:()=>({a:1,b:0,c:0,d:1,e:0,f:0}),
      createRadialGradient:grad,createLinearGradient:grad,createPattern:()=>({setTransform:noop}),
      getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
      createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)})},{get:(t,k)=>k in t?t[k]:noop});
  o.getContext=()=>ctx
 }
 return o
}
function Picture(){
 const o=dom('canvas');o.naturalWidth=o.naturalHeight=64;o.complete=true;
 return Object.defineProperty(o,'src',{set(){this.onload?.()}})
}
const document=Object.assign(dom(),{createElement:dom,readyState:'loading',head:dom(),body:dom(),documentElement:dom()});
const window=Object.assign(dom(),{document,devicePixelRatio:1,innerWidth:864,innerHeight:400});

const clock={now:new Date(opt.now||'2026-12-22T20:30').getTime()};
const D0=Date;class FakeDate extends D0{constructor(...a){super(...(a.length?a:[clock.now]))}static now(){return clock.now}}
let seed=(+opt.seed||4111)>>>0;const math={};for(const k of Object.getOwnPropertyNames(Math))math[k]=Math[k];
math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const io={n:0,bytes:0,max:0,keys:{}};
const timers=[],later=[];
const net={fail:false,hang:false,made:0};
function Pic2(){const o=dom('canvas');o.naturalWidth=o.naturalHeight=64;o.complete=true;o.decode=()=>Promise.resolve();net.made++;
 return Object.defineProperty(o,'src',{get(){return this._s},set(v){this._s=v;if(net.hang&&/art\//.test(v)){this.complete=false;this.naturalWidth=0;return}if(net.fail&&/art\//.test(v)){this.naturalWidth=0;this.onerror?.();return}this.onload?.()}})}
class HTMLCanvasElement{}
const env={window,document,HTMLCanvasElement,DOMMatrix:class{},Image:Pic2,Path2D:class{constructor(){return new Proxy({},{get:()=>noop})}},noop,console,performance:{now:()=>clock.now-1.7e12},URLSearchParams,assert,getComputedStyle:()=>style,
 gc:globalThis.gc,macro:()=>new Promise(r=>setImmediate(r)),mem_use:()=>process.memoryUsage(),Math:math,Date:FakeDate,clock,io,timers,later,net,mem,realNow:()=>D0.now(),reseed:s=>{seed=s>>>0},ARG:opt.arg?(opt.arg[0]==='@'?fs.readFileSync(opt.arg.slice(1),'utf8'):opt.arg):'',fs,
 navigator:{maxTouchPoints:5,userAgent:'Local test',onLine:true},requestAnimationFrame:()=>1,cancelAnimationFrame:noop,
 crypto:globalThis.crypto,TextEncoder,TextDecoder,URL,Blob:globalThis.Blob,atob,btoa,structuredClone,
 queueMicrotask,setTimeout:(f,ms)=>{if(!(ms>350))queueMicrotask(f);else later.push([clock.now+ms,f]);return later.length+1000},clearTimeout:noop,
 setInterval:(f,ms)=>{const t={f,ms,on:true};timers.push(t);return timers.length},clearInterval:i=>{if(timers[i-1])timers[i-1].on=false},
 location:{search:'',protocol:'file:',reload(){}},sessionStorage:{getItem:()=>null,setItem:noop,removeItem:noop},
 localStorage:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>{v=String(v);io.n++;io.bytes+=v.length;io.max=Math.max(io.max,v.length);io.keys[k]=(io.keys[k]||0)+1;mem.set(k,v)},removeItem:k=>mem.delete(k),key:i=>[...mem.keys()][i]??null,get length(){return mem.size}}};
const lib=fs.readFileSync(path.join(__dirname,path.basename(__filename).replace('h.cjs','h_lib.js')),'utf8');
const PF=path.basename(__filename).replace('h.cjs','');const user=pos.map(f=>fs.readFileSync(fs.existsSync(f)?f:path.join(__dirname,PF+f),'utf8')).join('\n');
const gf=path.join(path.dirname(opt.html||'index.html'),'tests/heroic-gear-sim.cjs'),gt=fs.readFileSync(gf,'utf8'),OUTF=gt.slice(gt.indexOf('  function outfit('),gt.indexOf('  function fight('));
const marker='/* party05-end */';
const run='(async()=>{'+OUTF+'\n'+lib+'\n'+user+'\n})()';
const program=src.replace(marker,()=>';globalThis.done='+run+';'+marker);
vm.runInNewContext(program,env,{filename:'index.html',lineOffset:html.slice(0,html.indexOf('<script>')).split('\n').length-1});
env.done.then(()=>process.exit(process.exitCode||0)).catch(e=>{console.error(e.stack);process.exit(1)});
