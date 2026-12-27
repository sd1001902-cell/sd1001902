'use strict';
// 单独加载外城绘图层。演出必须可以随时跳帧、回退、重试，不能改写战斗数据。
const path=require('node:path'),fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const calls=[],draw=[],stack=[];
const ctx=new Proxy({
  globalAlpha:1,save(){stack.push(this.globalAlpha)},restore(){assert(stack.length);this.globalAlpha=stack.pop()},
  createRadialGradient(){return {addColorStop(){}}}
},{get(obj,p){return obj[p]??((...args)=>{assert(args.flat().every(Number.isFinite),String(p));draw.push(p)})}});
const env={
  PI:Math.PI,TAU:2*Math.PI,KY:.62,LW:870,LH:400,VIEW:{z:.49},FX:{low:false},
  W2S:(x,y)=>[x,y],clamp:(x,a,b)=>Math.max(a,Math.min(b,x)),lerp:(a,b,k)=>a+(b-a)*k,
  rqGlow(){},rqShaftSprite(){return false},khVistaPic(){return null},khBossSize(){return 1},
  ntDrawMonster(c,x,y,id,o){assert([x,y,o.s].every(Number.isFinite));calls.push(id)}
};
vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,'../src/render/crown-outer.js'),'utf8'),env);
for(const low of [false,true]){
  env.FX.low=low;
  const arena={x:-4375,y:960,id:2,w:1750};
  const unit=(mob,id,x,y)=>({mob,id,x,y,px:x,py:y,face:0,alive:true,arena,def:{art:['dyb',mob,1]}});
  const b=unit('nt_gargoyle',1,-4375,960),q=unit('nt_twin',2,-4175,960);
  const player=unit('hero',3,-4320,1050),g={t:0,ntLife:{flags:{}},byId:{1:b,2:q},units:[b,q,player],player,district:2};
  function frame(){
    const before=JSON.stringify(g);
    draw.length=calls.length=0;
    env.crownOuter(ctx,g,arena,-7300,0,-10,1920);
    for(const u of [b,q])env.crownOuterEntry(ctx,g,u,1,g.t);
    env.crownOuterFront(ctx,g);
    assert.equal(before,JSON.stringify(g));assert.equal(stack.length,0);
  }
  frame();assert.deepEqual(calls,['nt_gargoyle','nt_twin']);assert(env.crownOuterShadow(g,b));
  g.night={b:1,twin:2,type:b.mob,t0:0,won:0,stage:1,debris:[]};
  g.t=.42;frame();assert.deepEqual(calls,['nt_gargoyle','nt_twin']);
  g.t=1.03;frame();assert(!calls.length);assert(!env.crownOuterShadow(g,b));
  g.night.cast={kind:'stone',dx:.8,dy:.6};g.t=11;frame();
  g.night.cast=null;g.night.won=1;g.night.success=12;g.t=12.15;frame();assert(draw.includes('rotate'));
  g.night.stage=2;g.t=57;frame();g.t=57.42;frame();
  g.night=null;g.ntLife.flags.gargoyle=true;g.ntCross=59;g.t=59.3;b.alive=q.alive=false;
  frame();assert.deepEqual(calls,['nt_twin']);g.t=63;frame();assert(!calls.length);
  Object.assign(arena,{x:-2625,id:3});g.district=3;
  Object.assign(b,unit('nt_wolf',1,-2625,960));Object.assign(q,unit('nt_whelp',2,-2570,1180));
  g.night={type:b.mob,b:1,t0:64,pack:[2],stage:1};g.t=64.33;frame();assert.deepEqual(calls,['nt_wolf','nt_whelp']);
  g.night.stage=2;g.night.cast={kind:'wolf',gates:[{x:-2700,y:994,dx:0,dy:1}]};
  g.t=79.6;frame();g.t=84;frame();assert(!calls.length);
  Object.assign(arena,{x:-875,id:4});g.district=4;g.night=null;g.ntLife.flags.wolf=true;g.t=111;frame()
}
console.log('OK 外城待战、错峰起跳、破栏、半血、坠落、狼群、猎索、集市。高低画质均未改动战斗状态。');
