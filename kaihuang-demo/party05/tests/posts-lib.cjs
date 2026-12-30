'use strict';
// 不开浏览器跑整个游戏：假的 DOM、内存存档。const {run}=require('./posts-lib.cjs')(index.html 路径)；run(函数, 参数) 把函数放进游戏里执行，能用 CH、G、KhPosts 这些内部变量。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
module.exports=function(file){
const html=fs.readFileSync(file||path.join(__dirname,'../index.html'),'utf8');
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
   if(!sub.has(q))sub.set(q,dom(['#cv','#mport','#rg-you','#sworld','canvas','.pt','.khTitleArt'].includes(q)?'canvas':'div'));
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
   if(q==='button'&&this===document.querySelector('#s-region').querySelector('.ra-tools'))return buttons;
   return []
  },
  getElementById(q){return this.querySelector('#'+q)},addEventListener:noop,removeEventListener:noop,insertAdjacentHTML:noop,
  setAttribute:noop,remove:noop,before:noop,appendChild(x){children.push(x);x.parentNode=this;return x},insertBefore(x){return this.appendChild(x)},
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
  get firstChild(){return children[0]||this.querySelector('first')},get lastChild(){return children.at(-1)||this.querySelector('last')},
  get childElementCount(){return children.length}
 };
 if(tag==='canvas'){
  o.width=64;o.height=64;
  const grad=()=>({addColorStop:noop});
  const ctx=new Proxy({canvas:o,globalAlpha:1,measureText:s=>({width:String(s).length*10}),
      createRadialGradient:grad,createLinearGradient:grad,createPattern:grad,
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
const env={window,document,Image:Picture,Path2D:class{constructor(){return new Proxy({},{get:()=>noop})}},noop,console,performance,URLSearchParams,assert,getComputedStyle:()=>style,
 navigator:{maxTouchPoints:5,userAgent:'Local test'},requestAnimationFrame:()=>1,cancelAnimationFrame:noop,
 queueMicrotask,setTimeout:(f,ms)=>{if(ms<=350)queueMicrotask(f);return 1},clearTimeout:noop,setInterval:noop,clearInterval:noop,
 location:{search:'',protocol:'file:'},localStorage:{getItem:k=>mem.get(k)||null,setItem:(k,v)=>mem.set(k,v),removeItem:k=>mem.delete(k)}};

return {run(fn,...args){
  const box={};
  vm.compileFunction(src.replace('/* party05-end */',()=>';box.fn='+fn.toString()+';'),[...Object.keys(env),'box'])(...Object.values(env),box);
  return box.fn(...args)
}}
};
