'use strict';
// 临时角色。离线结算只给经验提速，双阵营新任务按实际掉落和交付流程验收。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
function run(){
  loadGame();MRND=mkRng(4545);
  for(const lv of [1,9,10,16,29,39,40]){
    const ch=newChar('seal','human','mage','夜归');ch.lv=lv;
    const now=ch.last+24*3600e3;
    assert.equal(idleCalc(ch,ch.last+60e3),null);
    const expected=newChar('seal','human','mage','对照');expected.lv=lv;
    const g=gainXp(expected,12*65*mobXp(lv,lv));
    const grant=idleCalc(ch,now);
    assert.equal(grant.h,12);assert.equal(grant.xp,g.v);
    assert.equal(ch.lv,expected.lv);assert.equal(ch.xp,expected.xp);
    assert.equal(grant.gold,Math.round(48*(1+lv*.5)*1.5));assert.equal(grant.items.length,4);
    assert.equal(idleCalc(ch,now),null);assert.equal(ch.last,now);
  }
  for(const fac of ['seal','star'])for(const [lv,id] of [[16,'m15'],[19,'m16'],[29,'y15'],[39,'z16']]){
    const q=QBY[id],z=ZONES[qZone(q)],a=z.areas.find(a=>a.id===q.obj.at);
    assert.equal(q.lv,lv);assert(a&&q.obj.mobs.every(m=>a.mobs.includes(m)));
    const ch=CH=newChar(fac,FAC[fac].races[0],'mage','营地');ch.lv=lv-1;ch.qd[q.pre]=1;
    assert(!qAccept(ch,id));ch.lv++;assert(qAccept(ch,id));
    assert.deepEqual(qWhere(ch,q),[a.x,a.y]);assert(qPic(q,66,66));
    qOnKill(ch,'wolf');assert.equal(ch.q[id].n,0);
    for(let i=0;i<100&&qState(ch,q)!=='ready';i++)qOnKill(ch,q.obj.mobs[i%q.obj.mobs.length]);
    assert.equal(qState(ch,q),'ready');assert(qWhere(ch,q).every(Number.isFinite));
    const xp=khQuestXp(ch,q),r=qTurnIn(ch,id);
    assert(r.xp>0&&r.xp===xp&&r.gold===q.rew.gold);
    assert.equal(qState(ch,q),'done');assert.equal(qTurnIn(ch,id),null);
  }
  // 蛇谷一窝一只。脆的职业穿同级绿装全自动，18、19 级不能打着打着老倒。
  for(const [cls,tree] of [['mage',0],['mage',1],['hunter',0]])for(const lv of [18,19])for(const seed of [11000,22000]){
    const ch=newChar('seal','human',cls,'历练');ch.lv=lv;
    for(const j of botTrees(cls,tree))for(const t of TREE[cls][j].t)for(let i=0;i<t.max;i++)if(!talAdd(ch,t.id))break;
    lvLearn(ch);
    for(const s of SLOTS){const id=greenFor(cls,s,tierOf(lv));if(ITEM[id]&&mayEquip(ch,ITEM[id]))ch.eq[s]=id}
    const a=ZONES.marsh.areas.find(a=>a.id==='snake');
    const g=newField(charStats(ch),ch.fac,seed+lv,{auto:true,zone:'marsh',at:[a.x,a.y]});
    g.autoOpt={ax:a.x,ay:a.y,r:AUTO_R,mobs:null,hold:false};
    let down=0,kills=0;
    for(let i=0;i<45/TICK;i++){
      tickG(g);
      for(const e of g.ev){if(e.k==='kill')kills++;if(e.k==='die'&&e.u===g.player.id)down++}
      g.ev.length=0;
    }
    assert(kills>0);assert.equal(down,0,cls+tree+' '+lv+' 级在蛇谷倒了 '+down+' 次');
  }
  console.log('离线经验、12 小时上限、重复结算、金币和装备数量、双阵营 16/19/29/39 级任务指引与交付、蛇谷挂机不倒通过');
}
const source=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
const node={querySelectorAll(){return []},classList:{add(){},remove(){}}};
vm.runInNewContext(source.replace('/* party05-end */',()=>';('+run+')();'),{
  assert,console,window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},performance:{now:()=>0},
  document:{head:{insertAdjacentHTML(){}},querySelector(){return node},querySelectorAll(){return []}},
  localStorage:{getItem(){return null},removeItem(){},setItem(){}}},{timeout:15000});
