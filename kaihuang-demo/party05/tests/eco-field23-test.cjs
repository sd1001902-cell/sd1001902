'use strict';
const fs=require('node:fs'),path=require('node:path');
// node tests/eco-field23-test.cjs [index.html]。正式入口、内存存档和真实章节寻路。
const tests=__dirname;
const fixture=fs.readFileSync(path.join(tests,'world-journey.cjs'),'utf8').split('async function run(){')[0]
 .replace('canvas:o,globalAlpha:1','canvas:o,getTransform:()=>({a:1,d:1}),globalAlpha:1');
const {src,env,vm}=new Function('require','__dirname','process',fixture+'\nreturn {src,env,vm}')(require,tests,process);
env.DOMMatrix=class{};
async function run(){
 Math.random=mkRng(32854);boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
 localStorage.setItem('kh_party05_tut_field','1');$('#answer').after=()=>{};
 const ch=newChar('star','zhong','hunter','云霜');
 ch.lv=27;ch.zone='youshan';lvLearn(ch);
 ch.ridgeV1={main:12,id:'s10',mode:0,visits:{s10:true},last:{s:{id:'s10'}},rewards:{m11:1}};
 assert(addChar(ch));enterCity();assert(await QL.enter('bridge'));

 const field=khEco.get('field23'),ids=new Set(),points=new Map();
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const flush=async()=>{for(let i=0;i<96;i++)await Promise.resolve()};
 // 独立分支仅在内存中用接收端验证公共投影和点按转发，合入采集组后不覆盖实际实现。
 const receiver=!khEco.get('gather')&&!khEco.get('loot');
 let projected,hit;
 if(receiver)khEco.add('gather',{
   draw(c,g){projected=khEco.nodes(g).map(n=>({id:n.id,at:W2S(n.x+n.dx,n.y+n.dy)}))},
   tap(g,x,y){
     hit=khEco.nodes(g).find(n=>{
       const [u,v]=W2S(n.x+n.dx,n.y+n.dy);
       return Math.hypot(u-x,v-y)<1
     });
     return !!hit
   }
 });
 function blocked(g){
   assert.equal(field.nodes(g).length,0);
   field.draw(null,g)
 }
 function stand(geo,from,n){
   const name=n.id;
   assert(geo.free(n.x,n.y,false,10),name+' 脚点过窄');
   for(const [u,v] of [[-9,0],[9,0],[0,-9],[0,9]])assert(geo.free(n.x+u,n.y+v),name+' 脚点贴边');
   const route=geo.path(from.x,from.y,n.x,n.y);
   let p=from;
   for(const at of route){
     assert(geo.clear(p.x,p.y,at.x,at.y),name+' 路段被挡');p=at
   }
   assert(distance(p,n)<1,name+' 寻路终点不符')
 }
 function check(layer,count){
   const list=khEco.nodes(G);
   assert.equal(list.length,count,layer);
   assert.equal(list,field.nodes(G));assert.equal(list,khEco.nodes(G));
   assert(Object.isFrozen(list));
   if(receiver){
     khEcoScene.draw(CX,G);assert.equal(projected.length,count);
     for(const {id,at} of projected){
       assert(khEcoScene.tap(G,...at));assert.equal(hit.id,id)
     }
   }
   const geo=layer==='marsh'?QGeo:layer==='deep'?QDeep:Ridge.QGeo;
   const mat=new Set();
   const tasks=[];
   if(G.ql){
     // 据点里要点的位置：发任务的人、探路的终点、地上捡的东西。水下是六件旧物和首领的记号。
     if(!G.ql.sub){
       for(const post of KhPosts.book('qing').posts)tasks.push({...QL.smooth(...post.npc.at),n:post.npc.name});
       for(const {job} of QPosts.all){
         if(job.k==='look')tasks.push({...QL.smooth(...job.at),n:job.t});
         if(job.k==='pick')for(const p of QPosts.spots(job))tasks.push({...p,n:job.t})
       }
     }
   }
   // 站在采集点上，潜水的按键（捡旧物、挑战首领、下水）不能跳出来抢。
   if(G.ql){
     const p=G.player,x=p.x,y=p.y;
     for(const n of list){p.x=n.x;p.y=n.y;const b=QDive.button(p);assert(G.ql.sub?b[0].startsWith('浮出'):!b,n.id+' '+b)}
     p.x=x;p.y=y
   }
   for(const n of list){
     const {id,skill,tier,x,y,dx,dy}=n;
     const art={x:x+dx,y:y+dy};
     assert(Object.isFrozen(n));assert(!ids.has(id),id);ids.add(id);
     assert(id.startsWith('field23_'+layer+'_')&&/^[a-z0-9_]{1,48}$/.test(id),id);
     assert([x,y,dx,dy].every(Number.isFinite)&&Math.hypot(dx,dy)<128,id);
     assert(['fish','mine','herb','wood'].includes(skill)&&khEco.catalog[skill+tier],id);
     assert(tier===1||tier===(G.ql?2:3),id);mat.add(skill+tier);
     assert(!list.some(o=>o!==n&&distance(n,o)<125),id+' 点位重叠');
     const area=id.split('_')[2];
     if(layer==='marsh'){
       assert.equal(QGeo.water(x,y),0,id);
       assert.equal(!!QGeo.water(art.x,art.y),skill==='fish',id+' 水线');
       stand(geo,QL.spawn(area),n)
     }else if(layer==='deep'){
       assert.equal(QDeep.at(x,y),Number(area));assert(QGeo.free(x,y,true));
       assert.notEqual(skill,'fish');stand(geo,QDeep.point(+area),n)
     }else if(layer==='snow'){
       stand(geo,Summit.QL.spawn(area),n);
       for(const [k,pad] of Object.entries(Summit.Flight.pads)){
         const pt=Summit.QXY(k,...pad);
         assert(Math.min(distance(pt,n),distance(pt,art))>90,id+' 起飞台')
       }
       assert(distance(n,Summit.QXY('s10',678,259))>90,id+' 上行信篮')
     }else{
       assert(G.ridge.cloud);
       assert.equal(geo.zone(x,y),area);stand(geo,Ridge.QPts[area],n);
       for(const gate of Ridge.QL.gates())assert(distance(gate,n)>90,id+' 门口');
       if(skill==='fish')assert(!geo.free(art.x,art.y),id+' 冰孔')
     }
     for(const npc of G.npcs||[])assert(Math.min(distance(npc,n),distance(npc,art))>=80,id+' '+npc.n)
     for(const t of tasks)assert(distance(t,n)>=84&&distance(t,art)>=64,id+' '+t.n);
     for(const e of G.units)if(e.team===1){
       assert(distance(e,n)>=Math.min(e.aggro||100,110)+4&&distance(e,art)>=64,id+' '+e.name)
     }
   }
   if(layer==='marsh'||layer==='snow')for(const k of ['herb','fish','wood','mine']){
     assert(mat.has(k+1)&&mat.has(k+(G.ql?2:3)),layer+' 缺材料 '+k)
   }
   points.set(layer,list);return list
 }
 // 沿同一条投影线分别看树前和树后。只给画笔传入临时观察点，保留角色、碰撞和存档。
 function roots(snow){
   const land=snow?Summit.QLand:QLand,geo=snow?Summit.QGeo:QGeo;
   const props=snow?land.getWorld('s').plants:QProps;
   const p=props.find(o=>snow?Math.round(o.x)===1472&&Math.round(o.y)===3223:o.t===2&&o.x===1551);
   assert(p);assert(!geo.free(p.x,p.y),'树干无碰撞');
   const saved={x:CAM.x,y:CAM.y,sx:CAM.sx,sy:CAM.sy},zoom=VIEW.z,low=FX.low,rng=Math.random;
   const info=JSON.stringify(props),ch=JSON.stringify(CH);
   const c=document.createElement('canvas').getContext('2d'),stack=[];
   const cache=new Set();let opacity;
   c.getTransform=()=>({a:1,b:0,c:0,d:1,e:0,f:0});
   c.save=()=>stack.push(c.globalAlpha);
   c.restore=()=>{assert(stack.length);c.globalAlpha=stack.pop()};
   c.drawImage=(sheet,...rect)=>{
     assert(rect.every(Number.isFinite),'贴图越界');
     if(sheet.width!==(snow?204:256)||sheet.height!==(snow?60:72))return;
     if(Math.abs(rect[2]-p.w*(snow?1.02:1.28))>1e-5)return;
     assert(rect[1]<0&&rect[1]+rect[3]>0,'根脚应跨过图像底边');
     cache.add(sheet);opacity=c.globalAlpha
   };
   try{
     Math.random=()=>{throw Error('地物消耗战斗随机数')};
     VIEW.z=.85;Object.assign(CAM,{x:p.x,y:p.y,sx:0,sy:0});
     for(const behind of [false,true,false]){
       FX.low=behind;opacity=null;
       const player={...G.player,x:p.x,y:p.y+(behind?-82:82)};
       for(let i=0;i<14;i++)land.draw(c,{...G,player});
       assert.equal(stack.length,0);
       assert(opacity!==null&&(behind?opacity<.49:opacity>.9),[snow,behind,opacity].join(' '));
     }
     assert.equal(cache.size,1,'同一棵树重复生成接地画布');
     assert.equal(JSON.stringify(props),info);assert.equal(JSON.stringify(CH),ch)
   }finally{
     Object.assign(CAM,saved);VIEW.z=zoom;FX.low=low;Math.random=rng
   }
 }
 // 沿边镜头会越过原画。截取实际绘制的画布，确保外沿位于视口内、复用缓存，
 // 并且返回内场后不再绘制。普通与低画质都要保留这些地貌。
 function edge(land,p,w,h,off){
   const state={x:CAM.x,y:CAM.y,sx:CAM.sx,sy:CAM.sy},low=FX.low,z=VIEW.z;
   const ch=JSON.stringify(CH),rng=Math.random,cache=new Set();
   const c=document.createElement('canvas').getContext('2d');let hits=0;
   c.getTransform=()=>({a:1,b:0,c:0,d:1,e:0,f:0});
   c.drawImage=(a,...r)=>{
     assert(r.every(Number.isFinite),'边缘坐标无效');
     if(a.width!==w||a.height!==h)return;
     cache.add(a);hits++;
     if(land!==Summit.QLand){
       const [x,y,u,v]=r.slice(-4);
       assert(x<LW&&y<LH&&x+u>0&&y+v>0,'不应绘制出屏的地块')
     }
   };
   try{
     Math.random=()=>{throw Error('边角绘制消耗战斗随机数')};
     for(const mode of [false,true]){
       FX.low=mode;VIEW.z=.85;
       for(const at of [p,off]){
         hits=0;Object.assign(CAM,{x:at.x,y:at.y,sx:0,sy:0});
         land.draw(c,G);assert.equal(hits>0,at===p,'沿边取景 '+[w,h,at.x,at.y])
       }
     }
     assert.equal(cache.size,1,'同一幅地物跨画质重复构建');
     assert.equal(JSON.stringify(CH),ch)
   }finally{Object.assign(CAM,state);VIEW.z=z;FX.low=low;Math.random=rng}
 }
 // 实际相机下校验局部绘制、退化和画布栈。单独检测地图层，避免其它系统耗用随机数。
 function picture(p){
   const before=JSON.stringify(CH),rng=Math.random,old=FX.low;
   const saved={x:CAM.x,y:CAM.y,sx:CAM.sx,sy:CAM.sy,z:VIEW.z};
   const test=(low,far=false,warn=false)=>{
     let stack=0,ops=0;
     const c=new Proxy({globalAlpha:1,save(){stack++},restore(){assert(--stack>=0)}},{
       get:(o,k)=>o[k]||((...args)=>{assert(args.every(Number.isFinite),String(k));ops++})
     });
     FX.low=low;
     CAM.x=far?999999:p.x;CAM.y=p.y;CAM.sx=3;CAM.sy=-4;VIEW.z=.85;
     field.draw(c,warn?{...G,zones:[{}]}:G);assert.equal(stack,0);return ops
   };
   try{
     Math.random=()=>{throw Error('生态绘制使用战斗随机数')};
     const full=test(false),low=test(true),warning=test(false,false,true);
     assert.equal(test(false,true),0);
     assert(full>0&&low<=full&&warning<=full,[G.zone.id,full,low,warning].join(' '));
     assert.equal(JSON.stringify(CH),before)
   }finally{
     Math.random=rng;FX.low=old;VIEW.z=saved.z;CAM.x=saved.x;CAM.y=saved.y;CAM.sx=saved.sx;CAM.sy=saved.sy
   }
 }
 function paint(){
   render(G,1);drawHud(CX,G);drawChatHud(CX,G);assert(!KH_FAULT.open&&!KH_FAULT.n)
 }
 function tick(){NOW+=TICK;tickG(G);metaEvents();drainEvents(G);G.ev.length=0;if(G.tick%6===0)slowTick()}
 async function fly(id){
   const press=k=>Ridge.QL.key(k,{preventDefault(){}});
   press('f');      // 湖边不能起飞，先带到山口
   if(!Ridge.Flight.active){assert(G.ridge.road,'没带去山口');for(let i=0;i<3000&&G.ridge.road;i++)tick();press('f')}
   assert(Ridge.Flight.active);blocked(G);assert(!khEco.nodes(G).length);
   for(let i=0;i<1600&&Ridge.Flight.data?.auto;i++)tick();
   assert(Ridge.QL.inspect().canLand);press(' ');
   for(let i=0;i<60&&Ridge.Flight.active;i++)tick();
   assert(!Ridge.Flight.active);assert.equal(G.ridge.id,id);paint()
 }
 async function visit(gate,id){
   Ridge.QL.walkTo(Ridge.QL.gates().find(a=>a.id===gate));
   for(let i=0;i<1200&&G.ridge.road;i++)tick();
   Ridge.QL.status();assert.equal(Ridge.QL.inspect().offer,gate);
   HUD.ctxOn.fn();assert(G.ridge.passing);blocked(G);await flush();
   assert.equal(G.ridge.id,id);assert(!G.ridge.passing);paint()
 }

 for(const g of [null,{},...['arena','dungeon','bg'].map(kind=>({...G,kind})),{...G,ks:{}},{...G,pine:{zone:'bell'}},{...G,zone:{id:'zhuolu'},ridge:{id:'g01'}}])blocked(g);
 const surface=check('marsh',25);
 const bridge=surface.find(n=>n.id==='field23_marsh_bridge_fish');
 // 长桥北栏灯头在原画 (297,99) 附近，漂心和点按圈应落在水上。
 const buoy=QXY('bridge',297,99);
 assert(Math.hypot((bridge.x+bridge.dx-buoy.x)*.85,(bridge.y+bridge.dy-buoy.y)*.527)>32,'鱼漂擦灯');
 const ore=surface.find(n=>n.id==='field23_marsh_snake_mine');
 assert(QGeo.free(ore.x+ore.dx,ore.y+ore.dy),'矿像应离开蛇骨遮挡');
 roots(false);
 for(const [id,p,w,h] of [['seal',QL.smooth('seal',432,400),1352,116],['seal',{x:-3825,y:4075},680,624],
   ['village',QL.smooth('village',0,200),728,364],['altar',QL.smooth('altar',432,400),728,364],
   ['gate',QL.smooth('gate',432,400),728,364]]){
   assert(await QLand.load(id));edge(QLand,p,w,h,QPts.bridge)
 }
 for(const p of QAll)picture(p);
 paint();
 assert(await QL.jump('sub',QDeep.point(2)));
 const deep=check('deep',9);
 assert(await QDeep.load());
 for(const i of [0,2,3,5])edge(QDeep,QDeep.point(i,i===0||i===5?-665:665),384,576,QDeep.point(1));
 for(const i of [0,1,2])edge(QDeep,QDeep.point(i,0,-470),880,200,QDeep.point(4));
 for(let i=0;i<6;i++)picture(QDeep.point(i));
 paint();
 QL.state.depths[4]=true;
 for(const n of deep)stand(QDeep,QDeep.point(2),n);
 assert.equal(khEco.nodes(G),deep);
 assert(await QL.jump('reed',QPts.reed));assert.equal(khEco.nodes(G),surface);
 assert(await Ridge.QL.enter('youshan'));
 Summit.QL.setup('s10',Summit.QPts.s10);
 const ground=check('snow',27);
 roots(true);
 for(const id of ['s07','s08','s13'])edge(Summit.QLand,Summit.QL.smooth(id,432,0),640,100,Summit.QPts.s01);
 edge(Summit.QLand,Summit.QL.smooth('s15',432,400),1032,196,Summit.QPts.s01);
 for(const p of Summit.QLand.getWorld('s').zones)picture(p);
 paint();
 Summit.QL.setup('s16',Summit.QXY('s16',...Summit.Flight.pads.s16));assert(Summit.Flight.start());blocked(G);Summit.Flight.cancel();
 assert.equal(khEco.nodes(G),ground);
 assert(await Ridge.cross());
 const lake=check('lake',3);
 for(const id of ['s10','s04'])picture(Ridge.QPts[id]);
 assert.equal(field.nodes({...G,ridge:{...G.ridge,id:'s04'}}),lake);
 paint();
 await fly('s13');check('deck',1);picture(Ridge.QPts.s13);
 await visit('gateStreet','street');check('street',1);picture(Ridge.QPts.street);
 await visit('gateSlope','wharf');check('wharf',1);picture(Ridge.QPts.wharf);
 await visit('shortDeck','s13');assert.equal(khEco.nodes(G),points.get('deck'));
 await fly('s10');assert.equal(khEco.nodes(G),lake);
 await visit('gateForge','forge');check('forge',1);picture(Ridge.QPts.forge);
 assert(await Ridge.cross());assert.equal(khEco.nodes(G),ground);paint();
 assert.equal(ids.size,68);assert(!KH_FAULT.open&&!KH_FAULT.n);
 console.log('通过 · 青岚泽 25 + 水下 9、幽都山 27 + 云上 7，68 点寻路和材料、46 个视角的常规与低画质、过门与双向御风、跨层与战斗随机数隔离')
}
const marker='/* party05-end */';
vm.runInNewContext(src.replace(marker,()=>';globalThis.done=('+run.toString()+')();'+marker),env,{timeout:90000,filename:'party05'});
env.done.catch(e=>{console.error(e.stack);process.exitCode=1});
