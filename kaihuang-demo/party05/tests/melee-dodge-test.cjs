'use strict';
// node tests/melee-dodge-test.cjs [index.html]。近战躲圆圈：从够得着首领的一侧出圈，其余情况照旧。
const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const raw=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw);
function dodge(){
  const ch=newChar('seal','human','rogue','临时队长');
  ch.lv=40;
  const g=newRaid(charStats(ch),'youdu',41,{heroic:true});
  const b=g.boss=g.bossU.find(p=>p.mob==='t_hundun');
  b.combat=true;b.face=0;
  khDutyStart(g,b);
  const rogue=g.party.find(p=>p.kind==='bot'&&p.cls==='rogue'), mage=g.party.find(p=>p.cls==='mage');
  const gap=u=>dist(u,b)-b.r-u.r, front=u=>Math.abs(angDiff(b.face,datan2(u.y-b.y,u.x-b.x)))<1.05;
  // 贴在首领背后，圈正好落在脚下。
  const reset=(u,o={})=>{
    g.zones.length=0;u.ai.out=null;u.target=b.id;u.buffs.length=0;u.mx=u.my=0;b.face=0;
    u.x=u.px=b.x-(b.r+u.r+10);u.y=u.py=b.y;
    return addZone(g,{kind:'circle',x:u.x,y:u.y,r:70,t:2.6,dmg:0,s:b.id,n:'测试',...o});
  };
  const rnd=g.rnd,none=()=>{throw Error('躲圈不该多抽随机数')};
  const near=(u,z)=>{g.rnd=none;const r=escapeNear(g,u,z);g.rnd=rnd;return r};
  const step=(u,z)=>{const r=near(u,z);u.px=u.x;u.py=u.y;unitUpdate(g,u,TICK);z.t-=TICK;g.t+=TICK;return r};
  // 走到圈外，一路不回头，出来后仍够得着，也不在首领脸前。
  const walk=(u,z)=>{
    let n=0,mx=0,my=0;
    while(inZone(z,u.x,u.y,16)){
      assert(n<200&&z.t>0,'没有及时出圈');
      assert(step(u,z),'半路换回了老办法');
      if(n++)assert(u.mx*mx+u.my*my>.9,'来回抖');
      mx=u.mx;my=u.my;
    }
    assert(gap(u)<=MELEE_R,'出圈后够不着首领');
    assert(!front(u),'躲到了首领脸前');
  };
  for(const u of [rogue,g.player]){
    const z=reset(u);
    walk(u,z);
    // 老办法背着首领往外跑，出圈时已经够不着。
    const q=reset(u);
    while(inZone(q,u.x,u.y,16)){escapeZone(g,u,q);unitUpdate(g,u,TICK)}
    assert(gap(u)>MELEE_R);
  }
  // 站在首领侧面、离脸前那一侧的出口更近时，也从背后那一侧出去。
  { const d=b.r+rogue.r+10,z=reset(rogue,{x:b.x,y:b.y+d});rogue.x=rogue.px=b.x+20;rogue.y=rogue.py=b.y+d;
    walk(rogue,z);assert(rogue.x<b.x) }
  // 首领半路转身不换边。
  { const z=reset(rogue);step(rogue,z);const {x,y}=rogue.ai.out;
    for(let i=0;i<6;i++){b.face+=.5;assert(step(rogue,z));assert(rogue.ai.out.x===x&&rogue.ai.out.y===y)} }
  // 半路上又落一个圈压住出口：换一个干净的出口，或退回老办法后不再反悔。
  { const z=reset(rogue);step(rogue,z);const {x,y}=rogue.ai.out;
    addZone(g,{kind:'circle',x,y,r:30,t:2.5,dmg:0,s:b.id});
    let lost=0;
    for(let i=0;i<20&&inZone(z,rogue.x,rogue.y,16);i++){
      const r=step(rogue,z);assert(!(lost&&r),'退回老办法后又反悔');if(!r)lost=1;
      else assert(!g.zones.some(q=>inZone(q,rogue.ai.out.x,rogue.ai.out.y,16)),'出口在别的圈里');
    } }
  const old=(u,z,why)=>{
    assert.equal(near(u,z),false,why);
    assert.equal(u.mx,0,why);assert.equal(u.my,0,why);
  };
  // 近侧出口都被别的圈压住；首领自己脚下的大圈。
  { const z=reset(rogue);addZone(g,{kind:'circle',x:b.x,y:b.y,r:150,t:3,dmg:0,s:b.id});old(rogue,z,'出口全堵');
    g.zones.pop();old(rogue,z,'同一个圈里定了老办法就不再改') }
  { const z=reset(rogue,{x:b.x,y:b.y,r:200});old(rogue,z,'首领脚下的大圈') }
  // 来不及绕时走最近的出口。
  { const z=reset(rogue,{t:.45});rogue.x-=30;old(rogue,z,'来不及');
    escapeZone(g,rogue,z);assert(rogue.mx<-.99,'应从最近的一侧出去') }
  // 减速后同一段路赶不及。
  { const z=reset(rogue,{t:.8});assert(near(rogue,z));
    const s=reset(rogue,{t:.8});addBuff(rogue,'slow',5);old(rogue,s,'减速') }
  // 分散圈、连排圈、扇形、长条、远程、两名坦克、非首领目标都不变。
  old(rogue,reset(rogue,{kh:'spread'}),'分散圈');
  old(rogue,reset(rogue,{side:0,ox:b.x,oy:b.y}),'连排圈');
  old(rogue,reset(rogue,{kind:'cone',a:0,half:1}),'扇形');
  old(rogue,reset(rogue,{kind:'line',a:0,len:200,w:80}),'长条');
  old(mage,reset(mage),'远程');
  assert(g.tanks.length===2);
  for(const t of g.tanks)old(t,reset(t),'坦克');
  { const z=reset(rogue);rogue.target=g.units.find(e=>e.team===1&&e.kind==='mob').id;old(rogue,z,'小怪') }
  { const z=reset(rogue);b.alive=false;old(rogue,z,'首领已倒');b.alive=true }
}
const env={assert,window:{addEventListener(){}},setInterval(){},
  document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}};
vm.runInNewContext(raw.replace('/* party05-end */',()=> '('+dodge+')()'),env,{timeout:10000});
console.log('近战贴着首领出圈、出口被堵和来不及时照旧、分散圈与远程坦克不变通过');
