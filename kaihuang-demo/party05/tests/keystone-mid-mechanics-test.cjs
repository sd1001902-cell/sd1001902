'use strict';
// node tests/keystone-mid-mechanics-test.cjs [index.html]
// 在已构建的内核中定点验证二号首领机制。角色和存档只保留在本次 VM 的内存中。
const {readFileSync}=require('node:fs'),{Script}=require('node:vm');
const assert=require('node:assert/strict');
const file=process.argv[2]||require('node:path').resolve(__dirname,'../index.html');
const js=require('./linear-trail.cjs')(file).match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(js,'未找到 05 程序');
function exercise(){
  loadGame();
  CH=newChar('star','zhong','hunter','二号机制');CH.lv=LV_CAP;CH.qd.q11=1;
  SAVE.chars=[CH];SAVE.cur=0;
  const ps=charStats(CH);
  // 从前一区载入二号，覆盖自然进图时的初始化路径。重试另走 setupStage。
  function spawn(id){
    const g=G=newDungeon(ps,id,45119,{auto:true,ks:{lv:8,aff:[],trail:[5,10]}});
    const q=g.tw,i=groups.findIndex(r=>rooms[r[0]].zone===12);
    check(i>0);q.next=i-1;q.beaten=groups.map((r,j)=>j<i-1);
    g.ks.sup=groups.slice(0,i-1).filter(s=>!s.extra).reduce((sum,p)=>sum+p[3],0);
    setupStage(g,0);g.ev.length=0;
    check(twAimRoom(g,7));check.equal(q.next,i);
    const s=DUNGEON[id].stages[3],a=g.tw.arena;
    check.equal(g.boss.mob,s.boss);check.equal(g.stage.boss,s.boss);check.equal(a.id,g.boss.id);
    const enemies=g.units.filter(e=>e.twIdx===i);
    check.equal(enemies.length,s.mobs.length);
    for(const [m,x,y] of s.mobs){
      const e=enemies.find(e=>e.mob===m);
      check(e&&e.alive&&!e.combat&&e.kind==='boss');check(onPlate(e));
      check(Math.hypot(e.x-a.x-x,e.y-a.y-y)<.01,'二号出生位置 '+m);
    }
    if(g.twins)check.equal(mech2Target(g,g.player,null,[]),null,'待战双禽不能吸走其他分区的目标');
    const entry=unproj(...rooms[7].at);
    for(const p of g.party){p.x=p.px=entry.x;p.y=p.py=entry.y}
    twVisit(g,7);g.ev.length=0;engage(g,g.boss,g.tank);
    return g
  }
  const onPlate=p=>twIn(rooms[7].gate,...plane(p));
  const fire=(table,k)=>table.find(a=>a.k===k);
  for(const id of KS_DG){
    const g=spawn(id),e=g.boss,a=g.tw.arena,s=DUNGEON[id].stages[3];
    if(id==='ruins'){
      check.equal(g.pillars.length,4);
      g.pillars.forEach((p,i)=>{
        check(onPlate(p));check(Math.hypot(p.x-a.x-s.pillars[i][0],p.y-a.y-s.pillars[i][1])<.01);
        const dx=p.x-e.x,dy=p.y-e.y,d=Math.hypot(dx,dy);
        const target={x:p.x+dx/d*56,y:p.y+dy/d*56};
        check(onPlate(target),'柱后躲避点需在兽栏内');
        const c={id:'pcharge',ab:fire(e.def.abil,'pcharge'),ang:datan2(dy,dx)};
        aimCharge(g,e,c);check.equal(c.pil,i);
        if(i===3){mobCastDone(g,e,c);check(p.t>0&&e.stun>0&&e.vulnK===c.ab.vuln)}
      })
    }else if(id==='xiong'){
      const [first,other]=g.twins;
      check(first===e&&other.combat&&other.mob==='gu');
      mech2Tick(g,TICK);check.equal(g.twinG,other.id);
      kill(g,first,g.player);check(first.alive&&first.down>0);
      twTick(g,TICK);check(g.pull&&!g.tw.beaten[first.twIdx]&&!g.ev.some(v=>v.k==='clear'));
      mech2Tick(g,first.down+.01);check(first.alive&&!first.down&&first.hp>1);
      kill(g,other,g.player);check(other.down>0);
      g.ks.has.kunhua=1;g.ks.kunT=30;ksTick(g,TICK);
      check.equal(g.ev.find(v=>v.k==='ksKun')?.u,first.id,'垂死的鸟不应触发鲲化');
      kill(g,first,g.player);check(!first.alive&&!other.alive);
      twTick(g,TICK);check.equal(g.ev.filter(v=>v.k==='clear'&&v.boss==='qinpi').length,1);
      check(g.tw.beaten[groups.findIndex(r=>r[0]===7)]);
      check(!g.twins&&!g.twinG&&!g.twinT&&!g.stage.bn&&!g.tw.arena);
      twVisit(g,8);check(!g.twins&&!g.twinG&&!g.twinT);
      console.log(id,'换羽、起身、同命、鲲化、单次结算通过');continue
    }else if(id==='xuangong'){
      check(m4Fire(g,e,fire(e.def.m4,'mirror')));
      const fakes=g.m4.mir.fakes.map(uid=>g.byId[uid]);
      check.equal(fakes.length,3);
      const spots=new Set();
      for(const u of [e,...fakes]){
        check(onPlate(u));const x=u.x-a.x,y=u.y-a.y;
        const i=s.foxAt.findIndex(([X,Y])=>Math.hypot(x-X,y-Y)<.01);
        check(i>=0);spots.add(i);check(Math.abs(angDiff(u.face,datan2(160-y,-x)))<.001);
      }
      check.equal(spots.size,4);
      g.ks.has.kunhua=1;g.ks.kunT=30;ksTick(g,TICK);
      check.equal(g.ev.find(v=>v.k==='ksKun')?.u,e.id,'幻身不能触发鲲化');
      e.hp-=Math.ceil(g.m4.mir.need);m4Mirror(g,TICK);
      check(!g.m4.mir&&fakes.every(f=>!f.alive));
      check(m4Fire(g,e,fire(e.def.m4,'charm'))&&g.m4.cc);
    }else if(id==='liubo'){
      check(m5Fire(g,e,fire(e.def.m5,'shell'))&&e.m5k>0);
      m5Shell(g,g.m5.shell.t+.01);check(e.vulnT>0&&!e.m5k);
      check(m5Fire(g,e,fire(e.def.m5,'foam')));
      const bubbles=g.m5.foam.map(f=>g.byId[f.id]);
      check.equal(bubbles.length,3);check(bubbles.every(b=>b.combat&&b.sumBy===e.id&&onPlate(b)));
      const p={x:a.x,y:a.y};m5Away(g,p,a.x,a.y-100);check.equal(p.my,1);
      kill(g,e,g.player);check(bubbles.every(b=>!b.alive));
    }else if(id==='tiangui'){
      check(e.m6fl);m6Flank(g,e.m6fl.t+.01);check(e.m6fl.dir!==PI);
      const slot=e.m6t.find(q=>q.a.k==='seal'),t=g.tank;
      // 在台上不同方位引导，符圈以及坦克应该站的另一侧都不能越界或落到入口桥上。
      for(const x of [-370,-285,-150,0,150,285,370])for(const y of [-245,-130,0,130,245])for(let i=0;i<12;i++){
        e.x=a.x+x;e.y=a.y+y;t.x=e.x+65*dcos(i*PI/6);t.y=e.y+65*dsin(i*PI/6);
        check(onPlate(e)&&onPlate(t));
        g.m6.seal=null;check(m6Fire(g,e,slot));
        const q=g.m6.seal,k=(e.r+26)/dist(q,e);
        check(onPlate(q)&&onPlate({x:q.x+k*(q.x-e.x),y:q.y+k*(q.y-e.y)}));
      }
      const seal=g.m6.seal;
      e.x=seal.x;e.y=seal.y;m6Seal(g,TICK);check(e.stun>0&&!g.m6.seal)
    }
    const before=g.boss;retryStage(g);
    check(g.boss!==before&&g.boss.mob===s.boss&&g.boss.hp===g.boss.hpMax);
    check(!g.pillars.some(p=>p.t>0)&&!g.m4?.cc&&!g.m4?.mir&&!g.m5?.foam.length&&!g.m6?.seal);
    check(!g.units.some(u=>u.m4of||u.sumBy));
    twUnload(g,7);check(!g.pillars.length&&!g.stage.foxAt&&!g.tw.arena&&!g.m4&&!g.m5&&!g.m6);
    console.log(id,'二号场地、机制、重试和卸载通过')
  }
}
const disk=new Map(),localStorage={getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)};
const env={check:assert,console,localStorage,performance:{now:()=>0},window:{addEventListener(){}},
  setInterval(){},document:{hidden:true,querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}};
new Script(js.replace('/* party05-end */',()=>'('+exercise.toString()+')();'),{filename:file}).runInNewContext(env,{timeout:30000});
