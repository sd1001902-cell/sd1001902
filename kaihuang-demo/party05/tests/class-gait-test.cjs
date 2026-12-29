'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
// 从本轮生成的入口直接提取正式画笔和姿态，复核脚底在匀速支撑段的世界坐标。
const entry=process.argv[2]||path.resolve(__dirname,'../index.html');
const source=fs.readFileSync(entry,'utf8');
const start=source.indexOf('const strides05='),end=source.indexOf('function gesture(A,hit)',start);
assert(start>0&&end>start);
const art=source.slice(start,end);
const {strides05,heroGait,heroFoot,heroPose,plateKnee,turnJoint}=new Function('clamp',art+';return {strides05,heroGait,heroFoot,heroPose,plateKnee,turnJoint}')(v=>Math.max(0,Math.min(1,v)));
assert.equal(Object.keys(strides05).length,6);
const noPaint={translate(){},scale(){},rotate(){}};
let maxSlip=0,count=0;
for(const east of [true,false])for(const female of [true,false])for(const role of Object.keys(strides05))for(const pace of [0,1]){
 const armor=role==='warrior'||role==='paladin',leather=role==='hunter'||role==='rogue';
 const sx=(east?.201:.204)*(female?(armor?.97:.956):armor?1.04:1.015),sy=east?.206:.205;
 const width=armor?1.06:1,height=armor?.875:1;
 const length=heroGait({role},{travel:0,pace},1).length;
 let maxStep=0,prior=[];
 for(let i=0;i<=720;i++){
   const travel=i*length/360;
   const g=heroGait({role},{travel,pace},1);
   const city=heroGait({role},{stepCycle:i/360,pace},1);
   assert(Math.abs(Math.sin(city.phase)-Math.sin(g.phase))<1e-9,'主城环形图块相位不连贯');
   const A={gait:g,role,sx,sy,act:'',skill:'',move:1,p:0,time:i/600,c:noPaint,heroFace:{female},
     stride:g.stride,phase:g.phase};
   heroPose(A,'',0,false);
   const q=A.pose,co=Math.cos(q.lean),si=Math.sin(q.lean);
   for(const side of [1,-1]){
     const sh=heroFoot(A,side);
     if(armor){
       const knee=plateKnee(A,side,side*8,-104,sh);
       assert(Number.isFinite(knee.angle)&&Math.abs(knee.angle)<1.72,'护胫弯折超限');
     }
     const phase=(g.cycle+(side===1?0:.5))%1;
     const joint={transform(a,b,c,d,x,y){return Object.assign(this,{a,b,c,d,x,y})}};
     turnJoint(joint,sh.x,sh.y,sh.angle,sh.ratio);
     const X=joint.x*width*sx,Y=(joint.y*height+q.pivot)*sy;
     const world=travel+1.14*(X*co-Y*si+q.x*sx);
     if(prior[side]!==undefined)maxStep=Math.max(maxStep,Math.abs(world-prior[side]));
     prior[side]=world;
     if(phase>g.stance)continue;
     const toe=sh.angle+q.lean>=0;
     const u=leather?(toe?28:-14):(toe?(armor?26:22):-10)*sh.scale;
     const v=leather?14:(armor?-2:toe?-3:-1)*sh.scale;
     const px=X+(joint.a*u+joint.c*v)*width*sx,py=Y+(joint.b*u+joint.d*v)*height*sy;
     const ground=travel+1.14*(px*co-py*si+q.x*sx);
     const anchor=travel+length*(g.stance*.5-phase)+1.14*width*sx*((armor||leather?0:1)+side*(armor||leather?3:1.5)+u);
     const groundY=px*si+py*co+(q.y-q.pivot)*sy;
     const anchorY=((leather?(side>0?-17:-14):(side>0?-3.6:-.35))+v)*height*sy;
     maxSlip=Math.max(maxSlip,Math.abs(ground-anchor),Math.abs(groundY-anchorY));
     count++
   }
 }
 assert(maxStep<.85,'步态跨周期发生跳变')
}
assert(count>33500&&maxSlip<1e-8,'稳态支撑脚偏移过大');
console.log('步态回归通过，两阵营男女六职业走跑 48 组共 '+count+' 个支撑脚位置，最大理论偏差 '+maxSlip.toExponential(3));

// 使用游戏的真实画布路径，逐项检查穿戴、卸下、同职业旁人和预警时的绘制。
const {createCanvas,Path2D}=require('@napi-rs/canvas');
const {createHash}=require('node:crypto');
const sandbox=require('./world-sandbox.cjs');
function render({canvas,PathClass,digest}){
 globalThis.Path2D=PathClass;
 const cv=canvas(256,244),ctx=cv.getContext('2d');
 const frame=draw=>{
   ctx.clearRect(0,0,256,244);draw();
   const data=ctx.getImageData(0,0,256,244).data;
   return data.some(x=>x)?digest(data):'';
 };
 let roles=0;
 for(const cls of CLS_LIST)for(const fac of ['seal','star'])for(const sex of ['male','female']){
   const ch=newChar(fac,khBodyRace(fac),cls,'试装');ch.sex=sex;ch.lv=40;
   const weapon='set3_'+cls+'_weapon';
   const suit=tier=>({weapon,...Object.fromEntries(KH_WEAVE_PARTS.filter(Boolean).map(slot=>[slot,'set'+tier+'_'+cls+'_'+slot]))});
   ch.eq=suit(3);
   CH=ch;SAVE.chars=[ch];SAVE.cur=0;SAVE.khDresses={1:1,2:1,3:1};
   const base=heroLook(ch),before=JSON.stringify(base),equipment=JSON.stringify(ch.eq);
   const opt={s:1.9,t:1.25,dir:fac==='seal'?-1:1,portrait:true,noShadow:true,mv:1,ph:1.4};
   const draw=look=>frame(()=>FIG.draw(ctx,128,204,look,opt));
   const first=draw(base),images=new Set([first]);
   // 同一武器、同一动作。试穿和穿戴时只换底下的防具，整幅画的像素都应相同。
   const under=eq=>khVanityLook({...ch,eq});
   const plain=under({weapon}),hat=under({weapon,head:'r0_head'});
   const layers=[['散件头饰',hat],['T1',under(suit(1))],['T2',under(suit(2))],
     ['幻化染色',khVanityLook(ch,{head:{dye:'iris'},chest:{dye:'jade'}})]];
   assert.notEqual(first,draw(plain),'未穿时装时应显示原套装');
   assert.equal(hat.G.head.id,'r0_head');
   const glow=(look,g)=>frame(()=>KH_FUSION.dressGlow(ctx,128,204,look,opt,1,g));
   assert(first&& !glow(base)&& !glow({...base,dress:4}));
   for(const n of [1,2,3]){
     ch.khDress=n;
     const look=heroLook(ch);
     assert.equal(look.dress,n);
     assert.equal(look.G,base.G);
     assert.equal(heroLook({...ch}).dress||0,0);
     const shot=draw(look);
     assert(shot&&!images.has(shot),[cls,fac,sex,n].join('/')+' 缺少独立立绘');
     images.add(shot);
     const label=[cls,fac,sex,n].join('/'),preview=raw=>draw(khDressPreview(ch,raw,n));
     const expected=preview(plain);
     assert.equal(shot,expected,label+' 穿戴时仍绘制了 T3 防具');
     for(const [name,raw] of layers)assert.equal(preview(raw),expected,label+' 试穿时仍绘制了'+name);
     assert.notEqual(preview(under({weapon:'set2_'+cls+'_weapon'})),expected,label+' 时装覆盖了职业武器');
     assert.deepEqual(KH_FUSION.progress(look),{tier:3,pieces:6,rank:6},label+' 实穿套装计数异常');
     if(roles===0){
       const normal=glow(look),warning=glow(look,{player:{x:0,y:0},zones:[{kind:'circle',x:0,y:0,r:8}]});
       assert(normal&&warning&&normal!==warning,'预警内未收敛时装光效');
     }
   }
   delete ch.khDress;
   assert.equal(draw(heroLook(ch)),first);
   assert.equal(JSON.stringify(base),before);
   assert.equal(JSON.stringify(ch.eq),equipment);
   roles++;
 }
 assert.equal(roles,24);
}
sandbox(render,{canvas:createCanvas,PathClass:Path2D,digest:bytes=>createHash('sha256').update(bytes).digest('hex')},entry)
 .then(()=>console.log('立绘回归通过，24 组角色原装及三套时装独立，卸下复原、同职业旁人、预警绘制与装备保留通过'))
 .catch(e=>{console.error(e.stack.slice(0,1000));process.exitCode=1});
