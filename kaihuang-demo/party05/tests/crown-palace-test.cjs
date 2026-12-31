'use strict';
// node tests/crown-palace-test.cjs。独立检查装饰是否修改战斗数据、误用随机数或污染绘图栈。
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const src=['raid/crown.js','render/crown-palace.js'].map(f=>fs.readFileSync(path.join(__dirname,'../src',f),'utf8')).join('\n');
let called=[],seq=0;
function canvas(log) {
  const stack=[];
  const context=new Proxy({globalAlpha:1,save(){stack.push(this.globalAlpha)},restore(){
    assert.ok(stack.length,'restore without save');this.globalAlpha=stack.pop()
  },balanced(){assert.equal(stack.length,0);assert.equal(this.globalAlpha,1)}},{
    get(target,k){
      if(k in target)return target[k];
      return (...args)=>{
        for(const n of args)if(typeof n==='number')assert.ok(Number.isFinite(n),k+' got '+n);
        if(log)called.push([k,...args]);
        if(k==='createLinearGradient'||k==='createRadialGradient')return {addColorStop(){}}
      }
    }
  });
  return context
}
const c=canvas(true);
const run=vm.runInNewContext(src+'\n;({draw:crownPalace,front:crownPalaceFront,hide:crownWitchHidden})',{
  KY:.62,VIEW:{z:.49},W2S:(x,y)=>[x*.49,y*.49*.62],
  heroLook:u=>u,mkCv:(w,h)=>({index:++seq,getContext:()=>canvas(false)}),
  drawHuman:()=>called.push(['hero']),khHeroStamp:()=>called.push(['hero']),khPilotFree(){},khTryLayer:()=>null,drawDyBoss:()=>called.push(['boss']),rqShaftSprite:()=>called.push(['light']),
  Math:Object.assign(Object.create(Math),{random(){throw Error('visual uses global random')}})
});
function state(type,alive=true){
  const z={boss:type,x:-2100,y:-960},b={x:z.x,y:z.y,mob:type,alive,face:0,hp:80,hpMax:100};
  const p={x:z.x+27,y:z.y+120,id:1,alive:true,face:0};
  return {z,b,g:{crown:true,player:p,party:[p],t:5,byId:{},bossU:[b],night:null,rnd(){throw Error('visual consumes encounter RNG')}}}
}
function frame({z,g}){
  const copy=JSON.stringify(g);
  called=[];run.draw(c,g,z);run.front(c,g);c.balanced();
  assert.equal(JSON.stringify(g),copy);return called
}
const count=(a,key)=>a.filter(v=>v[0]===key).length;
const w=state('nt_witch');
assert.equal(run.hide(w.g,w.b),true);
w.g.crown=false;
assert.equal(run.hide(w.g,w.b),false);assert.equal(frame(w).length,0);
w.g.crown=true;
assert.ok(count(frame(w),'hero')>=2);
w.g.night={type:w.z.boss,t0:4.8};
assert.equal(run.hide(w.g,w.b),false);
const shatter=frame(w);
w.g.t=6.6;const settled=frame(w);
assert.ok(shatter.length>settled.length);
w.g.night.cast={kind:'mirror',shards:[{x:130,y:152,done:true}]};frame(w);
const h=state('nt_siren');h.g.night={type:h.z.boss,cast:{kind:'note',beat:6,t0:4},hush:[{x:-2100,y:-960,r:115},{x:-2092,y:-970,r:115}]};
assert.equal(count(frame(h),'clip'),2);
h.g.night.cast={kind:'hush',go:4};
assert.equal(count(frame(h),'clip'),0);
const v=state('nt_count');
v.g.night={type:v.z.boss,t0:2,stage:1,manor:{energy:40}};
const normal=frame(v);v.g.night.stage=2;frame(v);v.g.t+=2;
assert.ok(count(normal,'createRadialGradient')>count(frame(v),'createRadialGradient'));
v.g.night.stage=3;frame(v);v.g.t+=.5;frame(v);
v.g.night=null;
assert.equal(count(frame(v),'createRadialGradient'),count(normal,'createRadialGradient'));
const k=state('nt_king');
k.g.byId[2]={x:-2200,y:-960};k.g.night={type:k.z.boss,cast:{kind:'king',guard:2,t0:4.6,age:.4},lock:{until:14}};
frame(k);delete k.g.byId[2];k.g.night.cast=null;k.g.t=6;k.g.night.flash={until:7};k.g.night.lock=null;
frame(k);k.b.hp=13;frame(k);
for(const id of ['nt_witch','nt_count','nt_siren','nt_king']){
  const s=state(id,false);frame(s);s.g.bossU=[];frame(s)
}
assert.equal(frame(state('nt_rider')).length,0);
const cached=seq;
for(let i=0;i<10;i++)for(const s of [w,h,v,k]){s.g.t+=.033;frame(s)}
assert.equal(seq,cached);
console.log('内廷四关渲染通过，含静音区重合、灭团重置、已击杀存档、技能夺回与缓存复用。')
