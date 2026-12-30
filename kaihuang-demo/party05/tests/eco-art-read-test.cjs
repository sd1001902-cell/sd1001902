'use strict';
// node tests/eco-art-read-test.cjs index.html
const assert=require('node:assert/strict'),fs=require('fs');
const src=fs.readFileSync(process.argv[2]||'index.html','utf8');
assert(src.indexOf('khArtRead.prepare(G,')>0,'缺少当前帧的三境遮挡布局');
assert(src.indexOf('khArtRead.prepare(G,')<src.indexOf('if (G.kind === \'dungeon\') drawMechTop(c, G, t);'),'血条布局晚于机制绘制');
require('./world-sandbox.cjs')(({check})=>{
  LW=710;LH=400;
  const R=khArtRead;
  const g={kind:'dungeon',dgId:'xiong'};
  for(const id of ['xiong','liubo','xuangong'])check(R.active({...g,dgId:id}));
  for(const id of ['ruins','tiangui','night','youdu','tianqing','pine'])check(!R.active({...g,dgId:id}));
  check(!R.active({...g,kind:'field'}));
  const a=[1,1,{id:1}],pet=[2,6,{id:2}],arrow=[3,2,{}],boss1=[4,1,{id:3}],boss2=[5,1,{id:4}],near=[6,1,{id:5}];
  const list=[a,pet,arrow,boss1,boss2,near],old=list.slice(),moves=new Map([[a,4],[pet,4]]);
  const paint=R.defer(list,moves);
  check(paint.length===list.length&&new Set(paint).size===list.length);
  check(old.every((x,i)=>list[i]===x),'原判定队列不变');
  check(paint[0]===arrow&&paint[2]===boss2&&paint[3]===a&&paint[4]===pet&&paint[5]===near,'宠物和同伴只画一次');
  check(R.defer(list,new Map())===list);
  const face={x:240,top:160,bottom:195,half:15},box={x:245,y:183,w:75,h:7,boss:true,u:{combat:true}};
  const seat=R.bar(box,[],[face]);
  check(seat<=150&&seat>=62,'近战头顶让位');
  check(R.bar({...box,y:105},[],[face])===105,'无碰撞血条不动');
  check(R.bar({...box,y:105},[{x:245,w:75,h:7,top:105}],[face])<=94,'双条不得相压');
  const l=R.name(240,173,13,[face],[],[],null);
  check(l&&l<154,'姓名避开人脸');
  // 用正式镇石第 3 层的首领与队友验证同屏、后景、契兽离开主人及当前帧小血条。
  Date.now=()=>1798614600000;Math.random=mkRng(640);
  loadGame();LW=CSSW=710;LH=CSSH=400;SND_ON=false;SAVE.set.snd=0;
  const ch=newChar('seal','human','hunter','云岚');ch.lv=LV_CAP;lvLearn(ch);check(addChar(ch));
  ch.keystone={dg:'xiong',lv:3,wk:weekKey(Date.now())};check(ksStart());
  const birds=G.units.filter(u=>u.kind==='boss'&&u.def.twin);
  check(birds.length===2,'缺双禽');
  const ally=G.party.find(u=>u.kind==='bot'),owner=G.player;
  const at=(u,x,y)=>{u.x=u.px=x;u.y=u.py=y};
  VIEW.z=1;CAM.x=CAM.y=CAM.sx=CAM.sy=0;
  at(owner,-300,-80);at(ally,5,0);owner.pet={};at(owner.pet,-20,1);
  for(const [i,u] of birds.entries()){u.combat=true;u.alive=true;at(u,i*20,14+i*5)}
  const queue=[[0,1,ally],[1,6,owner],[14,1,birds[0]],[19,1,birds[1]]];
  const orig=JSON.stringify(queue.map(([,k,u])=>[k,u.id,u.x,u.y,u.hp,u.pet?.x]));
  const z=R.prepare(G,queue,1,1);
  check(z.bars===khFoeLast&&z.bars.size===2&&z.front.has(owner.pet)&&z.front.has(ally)&&!z.front.has(owner));
  check(z.order[0][2]===birds[0]&&z.order[1][2]===birds[1]);
  check(orig===JSON.stringify(queue.map(([,k,u])=>[k,u.id,u.x,u.y,u.hp,u.pet?.x])));
  const bb=[...khFoeLast.values()];check(Math.abs(bb[0].top-bb[1].top)>=10);
  at(owner.pet,-289,-16);check(!R.prepare(G,queue,1,1).front.has(owner.pet));
  console.log('通过 · 三境作用域、前后景、契兽、单次绘制、双血条、姓名与原列表')
},{check:assert}).catch(e=>{console.error(e.stack.slice(0,510));process.exitCode=1});
