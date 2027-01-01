'use strict';
// node tests/city-view-test.cjs [index.html]。用临时角色和画布调用记录验证两座主城，不测实机帧率。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
function expand(name){return fs.readFileSync(path.join(__dirname,'../src',name),'utf8').replace(/^\/\* @include ([a-z0-9._/-]+) \*\/$/gm,(_,sub)=>expand(sub))}
const raw=process.argv[2]?fs.readFileSync(process.argv[2],'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1]:expand('game.js');
const rows={},counts={backs:0,canvases:0,buttons:0};
class Picture{set src(v){this.width=1881;this.height=836;this.onload?.()}}
function canvas(){
  const ctx=new Proxy({globalAlpha:1,measureText(s){return {width:String(s).length*11}},
    drawImage(img,...a){if(img instanceof Picture)counts.backs++;assert(a.every(Number.isFinite))},
    fillRect(...a){assert(a.every(Number.isFinite))},ellipse(...a){assert(a.slice(0,7).every(Number.isFinite))},
    createRadialGradient(){return {addColorStop(){}}},createLinearGradient(){return {addColorStop(){}}}
  },{get(t,k){return k in t?t[k]:()=>{}}});
  return ctx
}
function make(){
 const listeners={},classes=new Set();
 return {style:{setProperty(k,v){this[k]=v}},classList:{toggle(k,on){if(on)classes.add(k);else classes.delete(k)},contains:k=>classes.has(k)},
  dataset:{},setPointerCapture(){},appendChild(v){v.parentNode=this; rows['#'+v.id]=v},
  addEventListener(k,fn){(listeners[k]??=[]).push(fn)},send(k,e){for(const fn of listeners[k]||[])fn({...e,type:k,target:this,pointerId:1})},
  getContext(){return this.ctx??=canvas()},onclick(){counts.buttons++}}
}
const doc={querySelector:k=>rows[k]??=make(),querySelectorAll:()=>[],createElement(k){if(k==='canvas')counts.canvases++;return make()},head:{insertAdjacentHTML(){}}};
function test(){
 SCREEN='city';FDT=1/30;const sc=$('#s-city'),c=canvas();
 khAtmosphere.set(12,'clear');
 let cases=0,touches=0;
 for(const fac of ['seal','star'])for(const [w,h,safe,bottom,portrait] of [[852,393,48,21,0],[844,390,0,0,1],[667,375,0,0,0],[640,400,54,34,1],[1180,820,0,20,0],[930,393,54,20,1]]){
   CSSW=w;CSSH=h;ROT=!!portrait;window.innerWidth=ROT?h:w;
   const scale=Math.min(h/400,w/640);LW=w/scale;LH=h/scale;
   Object.assign(SAFE,{l:safe,r:safe,b:bottom});
   CH=newChar(fac,fac==='seal'?'human':'elf','mage','行者');
   const V=cityView(),{w:W,h:H,z}=V;
   let prev=0,panorama;
   for(const choice of ['wide','standard','close']){
     khSampleSet(choice);PXS=scale*2;FX.low=false;
     khCityArt.bind(sc,W,H);
     function paint(){NOW+=FDT;assert(khCityArt.draw(c,fac,NOW,CH,V))}
     paint();
     const S=khPlaza.state,r=S.frame;
     assert(r.k>prev);
     if(prev)assert(Math.abs(r.k/prev-(choice==='standard'?.68/.60:.85/.68))<1e-6,'街景档距错误');
     prev=r.k;
     assert.equal(S.left,267);assert.equal(S.right,1640);
     assert(r.y+694*r.k<=H-89+1e-6);
     assert(r.x+S.left*r.k>=SAFE.l/z+35.9&&r.x+S.right*r.k<=W-SAFE.r/z-35.9);
     const snap=counts.backs;paint();assert.equal(counts.backs,snap);
     const pos=({x,y})=>ROT?{clientX:h-y*z*scale,clientY:x*z*scale}:{clientX:x*z*scale,clientY:y*z*scale};
     for(const m of S.marks.slice()){
       const xy=pos({x:m.x,y:m.bottom-14});
       S.near=null;
       sc.send('pointerdown',xy);sc.send('pointerup',xy);
       assert.equal(S.aim,m.n,fac+' '+m.n.id+' tap');
       for(let i=0;S.route.length&&i<220;i++)khPlaza.view(CH,W,H);
       assert(!S.route.length);assert.equal(S.near,m.n,fac+' '+m.n.id+' arrival');
       const count=counts.buttons;sc.send('pointerdown',xy);sc.send('pointerup',xy);
       assert.equal(counts.buttons,count+1);touches++;
     }
     const ground=pos({x:r.x+893*r.k,y:r.y+661*r.k});
     sc.send('pointerdown',ground);sc.send('pointerup',ground);
     const q=S.route.at(-1);assert(Math.abs(q.x-893)<1e-6&&Math.abs(q.y-661)<1e-6);
     sc.send('pointerdown',ground);sc.send('pointermove',pos({x:r.x+893*r.k+56,y:r.y+661*r.k}));
     assert(S.stick.move);sc.send('pointercancel',ground);assert(!S.stick);
     KEYS.a=1;
     for(let i=0;i<40;i++)paint();
     KEYS.a=0;KEYS.d=1;
     const saved=S.me.stamps.filter(Boolean).map(a=>a.cv);
     for(let i=0;i<40;i++)paint();
     KEYS.d=0;
     assert(saved.length>3);assert(saved.every(cv=>S.me.stamps.some(a=>a.cv===cv)));
     assert.deepEqual(S.frame,r);assert.equal(counts.backs,snap);
     const before=counts.backs;
     PXS=scale*1.35;FX.low=true;paint();
     assert(counts.backs>before);assert.deepEqual(S.frame,r);
     const quiet=counts.backs;paint();assert.equal(counts.backs,quiet);
     CH.mounts={horse:true,jukun:true};CH.khMounted=true;
     for(const id of ['horse','jukun']){CH.khSaddle=id;paint();assert.equal(S.me.mounted,id);assert.equal(S.frame.k,r.k)}
     CH.khMounted=false;
     khCityArt.tour.on=true;khCityArt.tour.zoom=1;
     const view=khCityArt.frame(W,H,true);if(panorama)assert.deepEqual(view,panorama);
     panorama=view;khCityArt.tour.zoom=1.5;
     assert(khCityArt.frame(W,H,true).k>view.k);khCityArt.tour.on=false;
     cases++
   }
 }
 console.log({cases,touches});
}
const env={assert,console,window:{addEventListener(){}},performance:{now:()=>10},setInterval(){},canvas,counts,Image:Picture,Path2D:class{},document:doc};
try{vm.runInNewContext(raw.replace('/* party05-end */',()=> '('+test+')()'),env,{timeout:45000})}catch(e){console.error(e.stack.split('\n').map(t=>t.slice(0,195)).join('\n'));process.exitCode=1}
