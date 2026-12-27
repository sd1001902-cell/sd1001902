'use strict';
// node tests/crown-transit-test.cjs index.html。只在内存中走发布包的真实路线。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const raw=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw);
function test(){
const ch=newChar('star','zhong','hunter','听弦');ch.lv=40;ch.qd.q11=1;ch.eq=khGuildStarter({c:'hunter'},40);khTalTop(ch,2);khMountGrant(ch,'jukun');khMountChoose(ch,'jukun');
function setup(r,done,crown=true){
  const g=newDungeon(charStats(ch),'night',517,{heroic:false,crown,done:done.map(i=>raidBosses('night')[i])});
  g.bar=ch.bar;assert.equal(!!g.crown,crown);g.khBasic=true;khMountSync(g,ch);
  const reg=g.map.regions[r-1];ntMoveParty(g,reg,reg.mid);ntDistrictTick(g,0,true);
  g.ev.length=0;
  return g;
}
for(const [r,next,done] of [[2,3,[0,1,2,3]],[3,2,[0,1,4,5]],[2,3,[0,1,2,3,4]],[3,4,[0,1,2,3,4,5]],[2,4,[0,1,2,3,4,5]],[1,4,[0,1,2,3,4,5]]]){
  const g=setup(r,done),dest=ntShortcut(g);
  assert.equal(dest?.id,next);
  const hp=g.party.map(u=>u.hp),time=g.t,progress=JSON.stringify(g.gates);
  g.party[1].alive=false;assert(!ntTravel(g,dest));g.party[1].alive=true;
  g.seal={};assert(!ntTravel(g,dest));g.seal=null;
  assert(ntTravel(g,dest));assert(!ntTravel(g,dest));
  const tr=g.crownTransfer;
  let frames=0;
  while(g.crownTransfer&&++frames<500){
    g.input.mx=g.input.pot=g.input.pull=1;g.input.press.push(1);
    tickG(g);
    assert.equal(ntShortcut(g),null);
    assert.equal(g.region.id,tr.arrived?next:r);
    assert.equal(g.t,time);
  }
  assert.equal(g.crownTransfer,null);
  assert(Math.abs(frames*TICK-tr.duration)<TICK);
  assert.deepEqual(g.party.map(u=>u.hp),hp);
  assert.equal(g.input.pull+g.input.mx+g.input.press.length+g.input.pot,0);
  assert.equal(JSON.stringify(g.gates),progress);
  assert.deepEqual([g.door.x,g.door.y],ntCheckPoint(g,dest));
  assert(g.party.every(u=>u.px===u.x&&u.py===u.y&&(!u.pet||u.pet.x===u.x&&u.pet.y===u.y)));
  assert.equal(g.ev.filter(e=>e.k==='region').length,1);
  tickG(g);
  assert(!g.seal&&!raidFighting(g)&&g.manual);
  const cp=ntCheckPoint(g,dest);
  raidRespawn(g);
  assert.equal(g.region.id,next);
  assert(g.party.every(u=>u.alive&&Math.abs(u.x-cp[0])<=110&&Math.abs(u.y-cp[1])<=28));
  assert(!g.ev.some(e=>e.k==='clear'));
  console.log('crown transport',r,'→',next,'ticks',frames);
}
const old=setup(2,[0,1,2,3],false);
assert(ntTravel(old,ntShortcut(old)));assert(!old.crownTransfer);assert.equal(old.region.id,3);
const g=setup(4,[0,1,2,3,4,5,6]),p=g.player;
assert(crownBridgeOpen(g)); // 断点回来桥已经落好，不需要再次触发。
g.ntLower=g.t;
const d=g.map.decks[1];
p.px=d.x0-10;p.x=d.x0+165;p.y=p.py=d.y;ntDeckBound(g,p);assert(p.x<=d.x0+90-p.r);
g.t+=2;p.x=d.x0+165;ntDeckBound(g,p);assert.equal(p.x,d.x0+165);
assert(crownBridgeFollow(g,g.party.find(u=>u!==p),p));
g.seal={};assert(!crownBridgeFollow(g,g.party.find(u=>u!==p),p));
// 在王座东侧收尾，确认王死只结算一次，放下吊桥时没有自动开怪或瞬移。
const run=setup(4,[0,1,2,3,4,5]);
ntMoveParty(run,run.region,[3370,-960]);
const king=run.bossU.find(b=>b.mob==='nt_king');
king.alive=false;king.hp=0;
raidMapTick(run,TICK);
assert.equal(run.ntLower,run.t);
assert(!crownBridgeOpen(run));
for(let i=0;i<Math.round(3.8/TICK);i++){
  // 保留桥头守卫。在进入巡守警戒范围前停步，单独验证桥上点按开怪。
  run.input.mx=run.player.x<d.x0+420?1:0;
  const before=run.player.x;
  tickG(run);
  assert(Math.abs(run.player.x-before)<20);
  if(!crownBridgeOpen(run))assert(run.player.x<d.x0+90&&!raidFighting(run));
  for(const u of run.party){
    if(u.x>d.x0+d.ramp&&u.x<d.x1)assert(Math.abs(u.y-d.y)+u.r<=d.half+.01);
  }
}
assert(run.player.x>d.x0+350);
assert.equal(run.ev.filter(e=>e.k==='clear'&&e.boss==='nt_king').length,1);
assert(!raidFighting(run),'点按之前不能已自动开怪');
assert.equal(raidPullTarget(run)?.pk?.life,'bridge');
run.input.pull=1;run.input.mx=0;
tickG(run);
assert(raidFighting(run));
const target=run.ntLife.groups.bridge[0],startHP=target.hp;
for(let i=0;i<90;i++)tickG(run);
assert(target.hp<startHP);
console.log('crown bridge OK');
}
const env={console,assert,window:{addEventListener(){}},setInterval(){},document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}};
vm.runInNewContext(raw.replace('/* party05-end */',()=> '('+test+')()'),env,{timeout:90000});
