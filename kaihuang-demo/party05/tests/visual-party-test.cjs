'use strict';
// 内存十人团，模拟队友并肩施法、转身、受击和换装，查看缓存和名牌。不读写用户存档。
const {createCanvas,Path2D}=require('@napi-rs/canvas'),fs=require('node:fs'),{Script}=require('node:vm'),assert=require('node:assert/strict');
function run(){
  initGlow();SAVE.set.impact=1;SCREEN='play';SND_ON=false;
  CH=khRoguePreset('seal');SAVE.chars=[CH];SAVE.cur=0;
  G=newDungeon(charStats(CH),'tianqing',45119,{heroic:true});
  G.bar=CH.bar.slice();G.khRide='';G.khHideMates=false;G.ev.length=0;G.t=5;
  const p=G.player,others=G.party.filter(u=>u!==p);
  assert.equal(others.length,9);
  LW=844;LH=390;CSSW=LW;CSSH=LH;PXS=2;NOW=1;FDT=1/60;FX.low=false;
  CV=canvas(LW*PXS,LH*PXS);CX=CV.getContext('2d');bakeVignette();hudLayout();afterStage();hudMeta();
  CAM.x=p.x;CAM.y=p.y-16;
  const names=[],draw=CX.fillText;
  CX.fillText=function(s,x,y,...rest){if(/^队员/.test(s)||s==='中毒')names.push(s);return draw.call(this,s,x,y,...rest)};
  for(const [i,u] of others.entries()){
    u.x=u.px=p.x-90;u.y=u.py=p.y;u.name='队员'+i;u.act='atk';u.actT=.15
  }
  render(G,1);
  assert.equal(names.filter(s=>s.startsWith('队员')).length,1,'重叠只留一位队友的头顶名');
  others[0].buffs.push({id:'dot',t:1});names.length=0;render(G,1);
  assert.ok(names.includes('中毒'),'不能隐掉减益');
  assert.ok(!rs(p).mateTile);assert.equal(others.filter(u=>rs(u).mateTile).length,9);
  assert.equal(new Set(others.map(u=>rs(u).mateTile.im)).size,9);
  const a=others[0],r=rs(a),tile=r.mateTile,L=heroLook(a);
  const drawPose=(t,act,dir=1,hit=0,look=L)=>drawHuman(CX,100,150,look,{passive:true,s:.9,raidPose:r,raidId:a.id,raidLite:tile.scale===1.5,t,dir,hit,cue:act});
  let updates=0;const clear=tile.g.clearRect;
  tile.g.clearRect=function(...args){updates++;return clear.apply(this,args)};
  for(let i=0;i<60;i++)drawPose(5+i/60,{k:'cast',skill:'m_bolt',p:i/60});
  assert.ok(updates>10&&updates<=20,'施法应隔帧重绘且保留出手帧 '+updates);
  const slash={k:'slash',skill:'r_cut',p:.12};
  const n=updates;
  drawPose(6,slash);drawPose(6,slash,-1);drawPose(6,slash,-1,1);
  drawPose(6,slash,-1,1,heroLook(others[1]));assert.equal(updates,n+4,'动作、朝向、受击、换装在当前帧更新');
  const exec=G.bar.indexOf('r_exec');assert.ok(exec>=0);
  const original=JSON.stringify(HUD.btn),rings=[],dial=khComboDial;
  khComboDial=(c,x,y,r,points)=>{rings.push([x,y,r,points]);return dial(c,x,y,r,points)};
  for(const n of [0,3,5]){
    NOW+=.01;p.cp=n;drawHud(CX,G);
    const b=HUD.btn[exec];assert.deepEqual(rings.pop(),[b.x,b.y,b.r,n]);assert.equal(p.cp,n)
  }
  assert.equal(JSON.stringify(HUD.btn),original);
  // 轮廓取自队友当前姿态。不同帧只刷新内容，镜头与位置不参加缓存键。
  const point=[tile.px,tile.py,180,105],remote=rs(others[1]).mateTile;
  const stamp=khStampMate,seen=[];
  khStampMate=(c,v,x,y,s,image)=>{seen.push([v,x,y,s,image]);stamp(c,v,x,y,s,image)};
  khRaidCover.mates(CX,[remote],tile.px+500,tile.py,180,105);
  assert.equal(seen.length,0,'远处队友不重贴');
  khRaidCover.mates(CX,[tile],...point);
  const rim=tile.rim.cv,rev=tile.rim.rev;
  assert.deepEqual(seen.pop(),[tile,tile.px,tile.py,tile.poseScale,rim]);
  assert.ok(rim.getContext('2d').getImageData(0,0,rim.width,rim.height).data.some((v,i)=>i%4===3&&v>0));
  drawPose(7,slash);khRaidCover.mates(CX,[tile],tile.px,tile.py,180,105);
  assert.ok(tile.rim.rev>rev&&tile.rev===tile.rim.rev&&tile.rim.cv===rim,'跟随最新姿态且复用画布');
  khStampMate=stamp;
  fxReset();assert.ok(!rs(a).mateTile);assert.equal(rim.width,1);
  console.log('通过 · 十人队角色复用、动作刷新、名字避让、处决键连击点')
}
const src=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
const env={canvas:createCanvas,Path2D,console,assert,window:{addEventListener(){}},setInterval(){},navigator:{connection:{saveData:false}},document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}},createElement(){return createCanvas(1,1)}}};
new Script(src.replace('/* party05-end */',()=> 'globalThis.preview=('+run.toString()+')();'),{filename:'visual-party'}).runInNewContext(env,{timeout:60000});
