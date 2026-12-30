'use strict';
// node tests/eco-art-test.cjs index.html。用正式构建、原生 Canvas 和内存环境检查，不启动游戏或读写存档。
// --measure 在末帧画稿变更时列出待复核的外框。只输出到终端，不改源码。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {createHash}=require('node:crypto'),C=require('@napi-rs/canvas');
const {fileURLToPath,pathToFileURL}=require('node:url');
const entry=path.resolve(process.argv.slice(2).find(a=>!a.startsWith('--'))||path.join(__dirname,'../index.html'));
const html=fs.readFileSync(entry,'utf8'),mark='/* party05-end */';
const raw=html.match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw?.includes(mark),'缺少 05 构建');
const layer=raw.indexOf('khEcoScene.draw(c,G)');
assert(layer>raw.indexOf('function render(G, al)')&&raw.indexOf('zonePath(c, z, 1)',layer)>layer,'经济画笔须位于预警之前');
const queue=[],src=Object.getOwnPropertyDescriptor(C.Image.prototype,'src');
function Picture(){
  const img=new C.Image();
  Object.defineProperty(img,'src',{set(value){
    if(!value)return;
    const u=new URL(value,pathToFileURL(entry));
    if(u.protocol==='data:'&&u.href.startsWith('data:image/'))src.set.call(img,u.href);
    else{
      assert.equal(u.protocol,'file:');
      const local=fileURLToPath(u),rel=path.relative(path.dirname(entry),local);
      assert(!path.isAbsolute(rel)&&!rel.startsWith('..'));
      src.set.call(img,fs.readFileSync(local))
    }
    queue.push(img.decode())
  }});
  return img
}
Picture.prototype=C.Image.prototype;
let allocated=0;
const doc={querySelectorAll(){return []},head:{insertAdjacentHTML(){}},createElement(tag){
  if(tag==='img')return new Picture();
  assert.equal(tag,'canvas');allocated++;return C.createCanvas(1,1)
}};
const math=Object.create(Math);
const env={Image:Picture,HTMLImageElement:Picture,document:doc,Path2D:C.Path2D,DOMMatrix:C.DOMMatrix,ImageData:C.ImageData,
  console,Math:math,performance:{now:()=>0},window:{document:doc,Image:Picture,addEventListener(){}},setInterval(){},URL,atob,btoa};
new vm.Script(raw.replace(mark,()=>';globalThis.test={khEco,khEcoScene,FX,khBeastArt,MOB,khBeastMotion,VIEW,mkLook,khPeach};'+mark),{filename:'party05.js'})
  .runInNewContext(env,{timeout:35000});
const {khEco,khEcoScene,FX,khBeastArt}=env.test;
const art=khEco.get('art');
assert(art&&['icon','node','action','corpse'].every(n=>typeof art[n]==='function'));
const skills=['mine','herb','skin','wood','fish'],ranks=['normal','elite','boss'];
const cv=C.createCanvas(144,144),ctx=cv.getContext('2d');
const pos=[72,72,100];
const hash=data=>createHash('sha256').update(data).digest('hex');
function bounds(c,threshold){
  const {width:w,height:h}=c.canvas,p=c.getImageData(0,0,w,h).data;
  let l=w,r=-1,t=h,b=-1,count=0;
  for(let k=3;k<p.length;k+=4)if(p[k]>threshold){
    const n=k>>2,x=n%w,y=n/w|0;
    if(x<l)l=x;if(x>r)r=x;if(y<t)t=y;b=y;count++
  }
  return {l,r,t,b,count,p}
}
function shot(label,fn,min=70){
  ctx.clearRect(0,0,144,144);assert.notEqual(fn(),false,label+' 未绘制');
  const {l,r,t,b,count,p}=bounds(ctx,16);
  assert(count>=min,label+' 空帧');
  assert(l>=21&&r<=122&&t>=21&&b<=122,label+' 超出尺寸 '+[l,r,t,b]);
  return hash(p)
}
function state(){
  const m=ctx.getTransform();
  // 部分 @napi-rs/canvas 版本的样式 getter 只保留最后一次赋值。以 restore 后真正绘出的颜色为准。
  ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.setLineDash([]);ctx.globalAlpha=1;
  ctx.globalCompositeOperation='source-over';ctx.lineWidth=2;
  ctx.fillRect(0,0,3,3);ctx.strokeRect(5,1,6,4);
  const color=hash(ctx.getImageData(0,0,12,6).data);ctx.clearRect(0,0,12,6);ctx.restore();
  return [m.a,m.b,m.c,m.d,m.e,m.f,ctx.getLineDash(),ctx.lineCap,ctx.lineJoin,
    ctx.lineWidth,ctx.globalAlpha,ctx.globalCompositeOperation,color]
}
function verifyState(){
  ctx.save();ctx.translate(4,-7);ctx.rotate(.23);ctx.setLineDash([2,4]);ctx.globalAlpha=.62;
  ctx.fillStyle='#ccccee';ctx.strokeStyle='#912599';ctx.lineWidth=6;ctx.globalCompositeOperation='source-atop';
  const before=state();
  for(const fn of [()=>art.icon(ctx,'skin2',...pos),()=>art.node(ctx,'mine',1,...pos,.08),
    ()=>art.corpse(ctx,'boss',...pos,.28,true,'bifang'),()=>art.action(ctx,'fish',...pos,.18)]){
    assert(fn());assert.deepEqual(state(),before,'画笔影响后续渲染')
  }
  ctx.restore();ctx.clearRect(0,0,144,144);
  for(const fn of [()=>art.icon(ctx,'constructor',...pos),()=>art.node(ctx,'wood',6,...pos,0),
    ()=>art.action(ctx,'unknown',...pos,0),()=>art.corpse(ctx,'toString',...pos,0,true),
    ()=>art.icon(ctx,'mine1',0,0,NaN),()=>art.action(ctx,'wood',0,0,-1,4),()=>art.node(ctx,'fish',1,NaN,3,12)]){
    assert.equal(fn(),false)
  }
  assert.equal(bounds(ctx,0).count,0);
  const fail={save(){this.active=true},restore(){this.active=false},translate(){throw Error('test')}};
  assert.throws(()=>art.icon(fail,'mine1',...pos),/test/);assert.equal(fail.active,false)
}
function verifyArt(){
  const icons=new Set(),patches=new Set(),tools=new Set(),lights=new Set();
  const catalog=JSON.stringify(khEco.catalog);FX.low=false;FX.impact=true;
  for(const m of Object.values(khEco.catalog)){
    const k=m.skill,n=m.tier;
    const draw=()=>art.icon(ctx,m.id,...pos);
    const key=shot(m.id,draw,600);
    assert.equal(key,shot(m.id,draw));icons.add(key);
    for(const s of [16,24,36]){
      shot(m.id+' 小图',()=>art.icon(ctx,m.id,72,72,s),s*s*.095)
    }
    patches.add(shot('点位 '+m.id,()=>art.node(ctx,k,n,...pos,.53),340))
  }
  assert.equal(icons.size,20);assert.equal(patches.size,20);
  for(const k of skills){
    const work=new Set();
    for(let i=0;i<120;i++)work.add(shot(k+' 动作 '+i,()=>art.action(ctx,k,...pos,i/60)));
    assert(work.size>=20,k+' 动作没有明显分帧');
    tools.add([...work][0]);
    const draw=t=>shot(k,()=>art.node(ctx,k,1,...pos,t));
    assert.notEqual(draw(.19),draw(.98));
    FX.low=true;assert.equal(draw(.19),draw(.98));FX.low=false;
    FX.impact=false;assert.equal(draw(.19),draw(.98));FX.impact=true
  }
  assert.equal(tools.size,5);
  for(const rank of ranks){
    const draw=(t,glow)=>shot(rank,()=>art.corpse(ctx,rank,...pos,t,glow));
    const empty=draw(.11,false),lit=draw(.11,true);
    assert.equal(empty,draw(.73,0));assert.notEqual(empty,lit);
    assert.notEqual(lit,draw(.88,true));lights.add(lit);
    FX.low=true;
    assert.notEqual(empty,draw(.11,true));assert.equal(draw(.11,true),draw(.88,true));
    FX.low=false;FX.impact=false;assert.equal(draw(.11,true),draw(.88,true));FX.impact=true
  }
  assert.equal(lights.size,3);
  assert.equal(catalog,JSON.stringify(khEco.catalog));
  const start=allocated;
  for(let n=0;n<30;n++)for(const m of Object.values(khEco.catalog)){
    art.icon(ctx,m.id,30,45,n+10);art.node(ctx,m.skill,m.tier,77,65,n+15,n*.25)
  }
  assert.equal(allocated,start,'换尺寸或动效重复建图');
  console.log('20 物料、20 点位、五种工具 600 帧、三档掉落及低画质通过')
}
function checkSpecies(){
  const from=raw.indexOf('const roster = {',raw.indexOf('const khBeastMotion ='));
  assert(from>=0,'未找到正式形态表');
  const roster=vm.runInNewContext('('+raw.slice(raw.indexOf('{',from),raw.indexOf('};',from)+1)+')',{});
  const fits=vm.runInNewContext('('+raw.match(/const restFit=(\{[\s\S]*?\n\});/)[1]+')',{});
  const dim=768,g=C.createCanvas(dim,dim).getContext('2d'),marks=[],unique=new Set();
  for(const [id,v] of Object.entries(roster)){
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,dim,dim);
    g.translate(dim/2,dim/2);g.lineCap=g.lineJoin='round';
    assert(khBeastArt.draw(g,v,'death',1),id);
    const {l,r,t,b,count}=bounds(g,9);
    assert(count>300&&l>0&&r<dim-1&&t>0&&b<dim-1,id+' 原画末帧不完整');
    const fit=[Math.round((l+r+1-dim)/2),Math.round((t+b+1-dim)/2),r-l+1,b-t+1];
    if(process.argv.includes('--measure'))console.log(JSON.stringify(id)+':['+fit+'],');
    // 不同系统光栅化可能产生微小边界差异。
    if(!fits[id]||fit.some((n,j)=>Math.abs(n-fits[id][j])>3))marks.push(id);
    const actual=shot(id,()=>art.corpse(ctx,'normal',...pos,.17,false,id));
    unique.add(actual);
    if(id==='wolf'||id==='bifang'){
      assert.notEqual(actual,shot(id,()=>art.corpse(ctx,'normal',...pos,.17,false,{mob:id,dir:-1})));
      assert.equal(actual,shot(id,()=>art.corpse(ctx,'normal',...pos,.22,{mob:id,glow:false})))
    }
  }
  assert.deepEqual(marks,[],'请检查死亡末帧边界 '+marks.join(' '));
  assert.equal(Object.keys(fits).length,Object.keys(roster).length);
  assert(unique.size>150,'物种画稿未接入');
  console.log('正式死亡末帧 '+Object.keys(roster).length+' 个形态，含猲狙、毕方和王庭特殊形态，逐幅外框复核通过')
}
function checkScene(){
  const calls=[],g=Object.freeze({t:1.25});
  for(const key of ['gather','loot']){
    if(!khEco.get(key))khEco.add(key,{});
    khEco.get(key).draw=(c,world)=>{
      calls.push(key);assert.equal(world,g);
      if(key==='gather')art.action(c,'mine',30,32,33,g.t);
      else art.corpse(c,'elite',80,60,60,g.t,true,'baisuo')
    }
  }
  // 本测试只检查示例消费者和图层调用，不触发任何组的真实存档或玩法。
  const drawModules=['field14','field23','sea','north','places','raidmap'];
  for(const k of drawModules)if(khEco.get(k))khEco.get(k).draw=undefined;
  ctx.clearRect(0,0,144,144);const before=state();
  khEcoScene.draw(ctx,g);assert.deepEqual(state(),before);
  assert.deepEqual(calls,['gather','loot']);assert(bounds(ctx,16).count>150)
}
function checkLanding(){
  const {MOB,khBeastMotion,VIEW}=env.test;
  const mechanism=new Set(['xg_sunk','lb_pao','nt_head','nt_coffin','yd_link','yd_stomach']);
  const dim=512,brush=C.createCanvas(dim,dim).getContext('2d');
  const z=VIEW.z;VIEW.z=.92;
  const still=(shape,t=2)=>{
    brush.clearRect(0,0,dim,dim);
    art.corpse(brush,'normal',256,318,39,t,false,shape);
    return bounds(brush,14)
  };
  let normal=0,old=0;
  const distinct=new Set();
  for(const [mob,def] of Object.entries(MOB)){
    if(mechanism.has(mob))continue;
    const e=Object.freeze({x:19,y:21,mob});
    const u=Object.freeze({...e,team:1,alive:false,face:Math.PI});
    const pose=art.fall(e,{units:[{...u,alive:true,face:0},u]});
    assert.equal(pose.mob,mob);assert.equal(pose.dir,-1);
    assert.equal(art.falling(u,{dead:.4,dir:-1}),true);
    assert.equal(still(pose,.08).count,0,mob+' 重叠死亡姿态');
    assert.equal(art.falling(u,{dead:.89,dir:1}),true);
    assert.equal(pose.dir,1);assert.equal(pose.done,true);
    const pic=still(pose,.11);
    assert.equal(art.falling(u,{dead:.94,dir:-1}),'ground',mob+' 地面接手后前景仍在重画');
    assert.equal(pose.dir,1,mob+' 落地点朝向不应继续变化');
    assert(pic.count>30&&pic.l>1&&pic.r<dim-2&&pic.t>1&&pic.b<dim-2,mob+' 空帧或裁切');
    distinct.add(hash(pic.p));
    if(khBeastMotion.pick(u))normal++;
    else{
      old++;
      assert(def.art[0]==='dy'||def.art[0]==='dyb',mob+' 旧画笔未覆盖');
      assert.notEqual(hash(pic.p),hash(still({...pose,dir:-1}).p),mob+' 朝向未保留')
    }
  }
  assert(distinct.size>180);
  for(const [mob,info,key] of [['nt_rider',{rqFoot:true},'nt_rider_foot'],['nt_gargoyle',{ntPose:'stone'},'nt_gargoyle_stone'],
      ['nt_gargoyle',{ntBroken:{leg:true,wing:true}},'nt_gargoyle_broken'],['nt_twin',{ntPose:'stone'},'nt_twin_stone']]){
    const frozen=art.fall({mob,...info});
    if(info.ntBroken)info.ntBroken.wing=false;
    assert.equal(khBeastMotion.pick(frozen)?.id,key);assert(still(frozen).count>110)
  }
  const w=art.fall({mob:'wolf',dir:1});
  assert.equal(still(w,.01).count,0);assert(still(w,.22).count>90);
  VIEW.z=z;
  console.log('地面末帧 '+normal+' 个图册编号与 '+old+' 个原画编号，另验特殊形态、离屏、镜像和交接')
}
function checkWorkers(){
  const joined=raw.includes('A.work=o.work;');
  const {mkLook}=env.test;
  const gc=C.createCanvas(304,224).getContext('2d');
  let sample=0,slip=0;
  assert.equal(art.activity(null),null);
  for(const skill of skills)for(const total of [.8,1.8])for(const dir of [-1,1]){
    const m={skill,x:dir*54,y:8,elapsed:0,total};
    for(let i=0;i<60;i++){
      m.elapsed=i*total/60;
      const frame=art.action(gc,skill,0,0,58,m.elapsed,m);
      assert.equal(frame.skill,skill);assert.equal(frame.x,m.x);assert.equal(frame.y,m.y);
      const w=art.activity(frame,0,0,1,1);
      assert(w&&w.dir===dir&&w.p<1);
      gc.save();gc.setTransform(1,0,0,1,0,0);
      const A={work:w,c:gc,sx:.193,sy:.204};
      w.spine(A);
      for(const side of [-1,1]){
        const [x,y]=A.pose.foot(28*side,-5),q=gc.getTransform();
        slip=Math.max(slip,Math.abs(q.a*x+q.c*y+q.e-28*side*A.sx),Math.abs(q.b*x+q.d*y+q.f+5*A.sy))
      }
      gc.restore();sample++
    }
    m.elapsed=total;assert.equal(art.activity(m,0,0,1,1),null)
  }
  assert(slip<.0001,'支撑脚不稳');
  console.log('五门动作双向与不同时长 '+sample+' 帧，双脚最大偏移 '+slip.toFixed(6));
  if(!joined){console.log('独立模板未接入人物调用，整合后另验完整画笔');return}
  const all=['warrior','paladin','rogue','hunter','priest','mage'];
  let runs=0;
  for(const role of all)for(const sex of ['female','male'])for(const fac of ['star','seal']){
    const L={...mkLook(role,fac==='seal'?'human':'zhong',fac,0),sex};
    const before=JSON.stringify(L);
    for(const skill of skills){
      const unique=new Set();
      for(let i=0;i<12;i++){
        const w=art.activity({x:152+(fac==='seal'?1:-1)*88,y:173,skill,elapsed:i,total:12},152,176,-1,1.85);
        gc.clearRect(0,0,304,224);
        art.worker(gc,152,176,L,1.85,2.1,w);
        const b=bounds(gc,20);
        assert(b.count>360&&b.l>0&&b.r<303&&b.t>0&&b.b<223,[role,sex,fac,skill,i,'绘制或边界异常'].join(' '));
        unique.add(hash(b.p));runs++
      }
      assert(unique.size>=7,role+'/'+skill+' 动作不足')
    }
    assert.equal(JSON.stringify(L),before,'不应改写外观')
  }
  console.log('两阵营男女六职业，五门共 '+runs+' 帧，装备外观不回写')
}
async function checkPeachFishing(){
  const {khPeach,mkLook}=env.test;
  assert(await khPeach.load(),'桃夭图集未加载');
  const L={...mkLook('mage','human','seal',0),sex:'female',dress:4};
  const g=C.createCanvas(520,300).getContext('2d'),x=260,y=225,z=3;
  for(const dir of [-1,1])for(const low of [false,true]){
    const tx=x+dir*186,ty=low?244:210;
    const draw=p=>{
      g.clearRect(0,0,520,300);
      const w=art.activity({skill:'fish',x:tx,y:ty,elapsed:p,total:1},x,y,-dir,z);
      w.low=low;
      art.worker(g,x,y,L,z,1,w);
      // 水圈附近应有红漂，岸上不应残留月杖。取人物前方竿身最高点比较弯曲。
      const red=g.getImageData(tx-18,ty-17,36,32).data;
      let n=0;
      for(let i=0;i<red.length;i+=4)if(red[i]>210&&red[i+1]<120&&red[i+2]<100&&red[i+3]>135)n++;
      assert(n>=5,'桃夭浮漂未落在鱼点 '+[dir,low,p]);
      const strip=g.getImageData(x+(dir>0?90:-117),y-180,27,180).data;
      const top=strip.findIndex((v,i)=>i%4===3&&v>120);
      assert(top>=0,'桃夭竿线中断');
      return Math.floor(top/108)
    };
    const wait=draw(.48),bite=draw(.706);
    assert(bite>wait+10,'咬钩后竿梢应明显下弯');
    assert.equal(g.getImageData(x+dir*87-12,y-151-12,24,24).data.some((v,i)=>i%4===3&&v>90),false,'月杖仍在手中')
  }
  console.log('桃夭钓鱼双向、两种画质与不同水位的落漂、弯竿、收杖通过')
}
async function run(){
  await Promise.all(queue);assert(await khBeastArt.loaded);
  math.random=()=>{throw Error('画笔不得消耗战斗随机数')};
  await checkPeachFishing();
  verifyState();verifyArt();checkSpecies();checkLanding();checkWorkers();checkScene();
  console.log('画布状态、非法输入、同图复用、随机数隔离与正式经济图层调用通过')
}
run().catch(e=>{console.error(e.stack.split('\n').map(s=>s.slice(0,240)).join('\n'));process.exitCode=1})
