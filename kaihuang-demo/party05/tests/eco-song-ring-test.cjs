'use strict';
// node tests/eco-song-ring-test.cjs index.html。用正式图层、地图树和旋龟技能，在内存角色上复验。
const sandbox=require('./world-sandbox.cjs');
async function suite(){
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  localStorage.setItem('kh_party05_tut_field','1');
  const ch=Object.assign(newChar('seal','human','hunter','听松'),{lv:8});
  eachSkillBar(ch,lvLearn);assert(addChar(ch));enterCity();
  for(let i=0;i<42;i++)await Promise.resolve();
  assert(await Journey.warp('pine'));khSetMode(0);
  const g=G,d=g.pine,p=g.player;
  CX.getTransform=()=>({a:1,d:1,e:0,f:0});
  d.stop();d.p.x=1065;d.p.y=579;
  CAM.x=p.x=p.px=d.p.x*d.K;CAM.y=p.y=p.py=d.p.y*d.KY;
  const turtle=g.units.find(u=>u.name.includes('青苔旋龟'));
  const skill=MOB.xuangui.abil.find(a=>a.k==='pbaoe');
  const z={kind:'circle',n:skill.n,r:skill.r,t:skill.wind,dur:skill.wind,s:turtle.id,
    x:1070.15*d.K,y:592.8*d.KY};
  const tree=PineLayout.objects.find(o=>o.t==='tree'&&o.x===1129&&o.y===615);
  assert(tree&&tree.mirror,'复现点须为河岸镜像松树');
  assert.equal(z.n,'甩尾');assert.equal(z.r,110);assert.equal(z.t,1.3);
  assert(inZone(z,z.x+109,z.y,0)&&!inZone(z,z.x+111,z.y,0));
  const original=PineView.paint,painted=new Map();
  PineView.paint=(c,o,m,a)=>{painted.set(o,a);original(c,o,m,a)};
  const saved=()=>JSON.stringify([tree,ch.khEco,p.x,p.y,p.hp,turtle.hp,g.tick,g.zones,DT.free('pine',tree.x,tree.y)]);
  function frame(dt=0){
    d.t+=dt;painted.clear();
    CAM.x=p.x;CAM.y=p.y; // 固定每次测试的镜头起点，避免视口边缘的树被裁出。
    const old=saved();render(g,1);
    assert.equal(saved(),old,'绘制不可改变伤害、判定、角色或物件');
    assert(!KH_FAULT.open&&painted.has(tree));return painted.get(tree)
  }
  for(const low of [true,false]){
    FX.low=low;
    assert.equal(frame(),1);
    const base=new Map(painted);
    g.zones.push(z);
    const first=frame();
    assert(first>0&&first<=.24,'甩尾预警出现时右弧仍被松树挡住');
    for(const [o,a] of base)if(o.t!=='tree'||o.id>3||o.x>1170)
      assert.equal(painted.get(o),a,'无关景物不应淡出');
    z.t=.23;assert.equal(frame(1.07),first,'预警外边界不跟随填充动画变化');
    const away={...z,x:z.x+800};
    g.zones.unshift(away);assert.equal(frame(.01),first,'同时存在其他预警');
    g.zones.pop();
    const mid=frame(.1);assert(mid>first&&mid<1,'预警结束后应渐显');
    assert.equal(frame(.3),1,'离开范围后应恢复');
    g.zones.length=0;z.t=z.dur;
    // 预警擦过树框透明角。真实树冠未压线时不能让整棵树闪烁。
    g.zones.push({...z,x:(tree.x-tree.w/2)*d.K-z.r+1,y:(tree.y-tree.h)*d.KY});
    assert.equal(frame(),1);
    g.zones.length=0;
    g.zones.push({...z,x:(tree.x+12)*d.K,y:(tree.y-tree.h/2)*d.KY,r:370});
    assert.equal(frame(),1,'在圈内但没挡边界');
    g.zones.length=0;
    const opacity=(scene,alpha)=>{
      painted.clear();PineRender.prop(CX,scene,{o:tree,opacity:alpha});return painted.get(tree)
    };
    g.zones.push(z);
    assert.equal(opacity(g,.08),.08,'不加深已有透明树冠');
    assert.equal(opacity({...g,pine:{...d,zone:'peach'}},1),1,'不干预其他场景');
    g.zones.length=0;
    assert.equal(frame(.4),1)
  }
  console.log('松风村旋龟甩尾通过 · 双画质、预警起止、多圈、透明边角、原淡化、场景隔离、判定与状态不变');
}
sandbox(suite).catch(e=>{console.error(e.stack?.slice(-1400)||e);process.exitCode=1});
